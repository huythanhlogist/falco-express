import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { thr } from "@/lib/mcp/core/thresholds";
import { DAY_MS, MIN_MS, errMessage, nowMs, result, truncate, worst } from "./helpers";

type MaxRow = { max_fetched_at: number | string | null };
type CountRow = { n: number | string };
type ErrOrderRow = {
  falco_code: string | null;
  awb: string | null;
  last_error: string | null;
  fetched_at: number | string;
};

export const checkTrackingCron: ReadTool = {
  name: "check_tracking_cron",
  description:
    "Kiểm tra độ mới cache tracking (order_tracking_cache) và số đơn đang hoạt động gặp lỗi trong 30 ngày gần nhất.",
  async run() {
    try {
      const now = nowMs();
      const since30dMs = now - 30 * DAY_MS;
      const warnMin = thr("TRACK_AGE_WARN_MIN", 60);
      const errMin = thr("TRACK_AGE_ERR_MIN", 180);

      const [maxRows, countRows, errRows] = await Promise.all([
        readQuery(
          "SELECT MAX(fetched_at) AS max_fetched_at FROM order_tracking_cache",
          []
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM order_tracking_cache tc
           JOIN orders o ON o.id = tc.order_id
           WHERE tc.last_error IS NOT NULL
             AND tc.last_error <> ''
             AND tc.shipment_status NOT IN ('delivered', 'returned')
             AND tc.fetched_at >= ?`,
          [since30dMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT o.falco_code, tc.awb, tc.last_error, tc.fetched_at
           FROM order_tracking_cache tc
           JOIN orders o ON o.id = tc.order_id
           WHERE tc.last_error IS NOT NULL
             AND tc.last_error <> ''
             AND tc.shipment_status NOT IN ('delivered', 'returned')
             AND tc.fetched_at >= ?
           ORDER BY tc.fetched_at DESC
           LIMIT 20`,
          [since30dMs]
        ) as Promise<unknown>,
      ]);

      const maxFetchedRaw = (maxRows as MaxRow[])[0]?.max_fetched_at;
      const ageMin =
        maxFetchedRaw != null ? Math.max(0, Math.round((now - Number(maxFetchedRaw)) / MIN_MS)) : null;
      const errCount = Number((countRows as CountRow[])[0]?.n ?? 0);

      const ageStatus: CheckStatus =
        ageMin === null || ageMin > errMin ? "error" : ageMin > warnMin ? "warn" : "ok";
      const errStatus: CheckStatus = errCount > 5 ? "error" : errCount >= 1 ? "warn" : "ok";
      const status = worst(ageStatus, errStatus);

      const items = (errRows as ErrOrderRow[]).map((r) => ({
        falco_code: String(r.falco_code ?? ""),
        awb: String(r.awb ?? ""),
        last_error: truncate(r.last_error, 120),
        age_min: Math.max(0, Math.round((now - Number(r.fetched_at)) / MIN_MS)),
      }));

      const summary =
        ageMin === null
          ? `Cache tracking chưa có dữ liệu, ${errCount} đơn lỗi (30 ngày)`
          : `Cache tracking mới nhất cách đây ${ageMin} phút, ${errCount} đơn lỗi (30 ngày)`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_tracking_cron lỗi: ${errMessage(err)}`, []);
    }
  },
};
