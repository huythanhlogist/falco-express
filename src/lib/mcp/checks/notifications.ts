import { z } from "zod";
import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { thr } from "@/lib/mcp/core/thresholds";
import { HOUR_MS, MIN_MS, errMessage, nowMs, result } from "./helpers";

type PendingKindRow = {
  kind: string;
  pending: number | string;
  oldest_ts_ms: number | string | null;
  over_warn: number | string | null;
  over_err: number | string | null;
};

type CountRow = { n: number | string };
type SampleRow = { falco_code: string | null };

function parseHours(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(1, Math.min(168, Math.trunc(raw)));
  }
  return 24;
}

export const checkNotifications: ReadTool = {
  name: "check_notifications",
  description:
    "Kiểm tra hàng đợi thông báo vận đơn (shipment_notify_events): số sự kiện chưa gửi, thời gian chờ và tổng sự kiện gần đây.",
  input: {
    hours: z.number().int().min(1).max(168).optional(),
  },
  async run(args) {
    try {
      const hours = parseHours(args.hours);
      const now = nowMs();
      const warnMin = thr("NOTIFY_WARN_MIN", 30);
      const errMin = thr("NOTIFY_ERR_MIN", 120);

      const warnCutoffMs = now - warnMin * MIN_MS;
      const errCutoffMs = now - errMin * MIN_MS;
      const recentSinceMs = now - hours * HOUR_MS;

      // Ghi chú múi giờ: event_at/created_at là DATETIME trên server MySQL lệch ~7h so với giờ VN;
      // dùng UNIX_TIMESTAMP(COALESCE(event_at, created_at))*1000 so với mốc Node (Date.now()), không dùng NOW().
      const [pendingRowsRaw, recentRowsRaw] = await Promise.all([
        readQuery(
          `SELECT
             kind,
             COUNT(*) AS pending,
             MIN(UNIX_TIMESTAMP(COALESCE(event_at, created_at)) * 1000) AS oldest_ts_ms,
             SUM(CASE WHEN UNIX_TIMESTAMP(COALESCE(event_at, created_at)) * 1000 < ? THEN 1 ELSE 0 END) AS over_warn,
             SUM(CASE WHEN UNIX_TIMESTAMP(COALESCE(event_at, created_at)) * 1000 < ? THEN 1 ELSE 0 END) AS over_err
           FROM shipment_notify_events
           WHERE notified_at IS NULL
           GROUP BY kind
           ORDER BY oldest_ts_ms ASC
           LIMIT 20`,
          [warnCutoffMs, errCutoffMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM shipment_notify_events
           WHERE UNIX_TIMESTAMP(COALESCE(event_at, created_at)) * 1000 >= ?`,
          [recentSinceMs]
        ) as Promise<unknown>,
      ]);

      const pendingRows = pendingRowsRaw as PendingKindRow[];
      const recentCount = Number((recentRowsRaw as CountRow[])[0]?.n ?? 0);

      // Lấy tối đa 3 mã đơn mẫu cho mỗi loại thông báo đang chờ
      const samplesByKind = await Promise.all(
        pendingRows.map(async (row) => {
          const rows = (await readQuery(
            `SELECT o.falco_code
             FROM shipment_notify_events e
             JOIN orders o ON o.id = e.order_id
             WHERE e.notified_at IS NULL
               AND e.kind = ?
             ORDER BY COALESCE(e.event_at, e.created_at) ASC
             LIMIT 3`,
            [row.kind]
          )) as unknown as SampleRow[];
          return rows.map((r) => String(r.falco_code ?? "")).filter(Boolean);
        })
      );

      let totalPending = 0;
      let totalOverWarn = 0;
      let totalOverErr = 0;
      let maxWaitMin = 0;

      const items = pendingRows.map((row, idx) => {
        const pending = Number(row.pending ?? 0);
        const overWarn = Number(row.over_warn ?? 0);
        const overErr = Number(row.over_err ?? 0);
        const oldestWaitMin =
          row.oldest_ts_ms != null
            ? Math.max(0, Math.round((now - Number(row.oldest_ts_ms)) / MIN_MS))
            : 0;

        totalPending += pending;
        totalOverWarn += overWarn;
        totalOverErr += overErr;
        if (oldestWaitMin > maxWaitMin) maxWaitMin = oldestWaitMin;

        return {
          kind: String(row.kind),
          pending,
          oldest_wait_min: oldestWaitMin,
          sample: samplesByKind[idx] ?? [],
        };
      });

      let status: CheckStatus = "ok";
      if (totalOverErr > 0 || maxWaitMin > errMin || totalOverWarn >= 3) {
        status = "error";
      } else if (totalOverWarn > 0 || maxWaitMin > warnMin) {
        status = "warn";
      }

      const summary =
        totalPending === 0
          ? `Không có thông báo chờ gửi (${recentCount} sự kiện trong ${hours}h qua)`
          : `${totalPending} thông báo chưa gửi (${totalOverWarn} quá ${warnMin}p, lâu nhất ${maxWaitMin}p); ${recentCount} sự kiện trong ${hours}h qua`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_notifications lỗi: ${errMessage(err)}`, []);
    }
  },
};
