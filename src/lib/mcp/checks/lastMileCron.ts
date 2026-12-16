import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { thr } from "@/lib/mcp/core/thresholds";
import { DAY_MS, MIN_MS, errMessage, nowMs, result, truncate, worst } from "./helpers";

type MaxRow = { max_fetched_at: number | string | null };
type CountRow = { n: number | string };
type LastMileErrRow = {
  falco_code: string | null;
  code: string | null;
  status_code: string | null;
  last_error: string | null;
};

export const checkLastMileCron: ReadTool = {
  name: "check_last_mile_cron",
  description:
    "Kiểm tra độ mới cache last-mile (order_last_mile_tracking) và số dòng lỗi/thất bại trong 7 ngày gần nhất.",
  async run() {
    try {
      const now = nowMs();
      const since7dMs = now - 7 * DAY_MS;
      const warnMin = thr("LM_AGE_WARN_MIN", 120);
      const errMin = thr("LM_AGE_ERR_MIN", 360);

      const [maxRows, countRows, errRows] = await Promise.all([
        readQuery(
          "SELECT MAX(fetched_at) AS max_fetched_at FROM order_last_mile_tracking",
          []
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM order_last_mile_tracking lm
           WHERE ((lm.last_error IS NOT NULL AND lm.last_error <> '') OR lm.failed = 1)
             AND lm.fetched_at >= ?`,
          [since7dMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT o.falco_code, lm.code, lm.status_code, lm.last_error
           FROM order_last_mile_tracking lm
           JOIN orders o ON o.id = lm.order_id
           WHERE ((lm.last_error IS NOT NULL AND lm.last_error <> '') OR lm.failed = 1)
             AND lm.fetched_at >= ?
           ORDER BY lm.fetched_at DESC
           LIMIT 20`,
          [since7dMs]
        ) as Promise<unknown>,
      ]);

      const maxFetchedRaw = (maxRows as MaxRow[])[0]?.max_fetched_at;
      const ageMin =
        maxFetchedRaw != null ? Math.max(0, Math.round((now - Number(maxFetchedRaw)) / MIN_MS)) : null;
      const errCount = Number((countRows as CountRow[])[0]?.n ?? 0);

      // Không có dòng lỗi => cache cũ nhiều khả năng do không có đơn nào cần gọi, không phải cron hỏng.
      // Chỉ cảnh báo khi quá 7 ngày; có lỗi thì giữ ngưỡng chặt.
      const idleMin = 7 * 24 * 60;
      const ageStatus: CheckStatus =
        ageMin === null
          ? "error"
          : errCount === 0
            ? ageMin > idleMin ? "warn" : "ok"
            : ageMin > errMin ? "error" : ageMin > warnMin ? "warn" : "ok";
      const errStatus: CheckStatus = errCount > 3 ? "error" : errCount >= 1 ? "warn" : "ok";
      const status = worst(ageStatus, errStatus);

      const items = (errRows as LastMileErrRow[]).map((r) => ({
        falco_code: String(r.falco_code ?? ""),
        code: String(r.code ?? ""),
        status_code: String(r.status_code ?? ""),
        last_error: r.last_error ? truncate(r.last_error, 120) : null,
      }));

      const summary =
        ageMin === null
          ? `Last-mile chưa có dữ liệu, ${errCount} lỗi/thất bại (7 ngày)`
          : `Last-mile mới nhất cách đây ${ageMin} phút, ${errCount} lỗi/thất bại (7 ngày)`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_last_mile_cron lỗi: ${errMessage(err)}`, []);
    }
  },
};
