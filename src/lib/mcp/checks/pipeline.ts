import { z } from "zod";
import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { DAY_MS, errMessage, nowMs, result, toVnDateString } from "./helpers";

type CountRow = { n: number | string };
type CodeRow = { falco_code: string | null };

function parseIntArg(raw: unknown, fallback: number, min: number, max: number): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(min, Math.min(max, Math.trunc(raw)));
  }
  return fallback;
}

export const checkOrderPipeline: ReadTool = {
  name: "check_order_pipeline",
  description:
    "Kiểm tra luồng đơn tồn đọng: chờ duyệt quá hạn, thiếu AWB quá 1 ngày, và đã giao nhưng chưa thu tiền quá hạn.",
  input: {
    pending_days: z.number().int().min(1).max(60).optional(),
    unpaid_days: z.number().int().min(1).max(60).optional(),
  },
  async run(args) {
    try {
      const pendingDays = parseIntArg(args.pending_days, 2, 1, 60);
      const unpaidDays = parseIntArg(args.unpaid_days, 7, 1, 60);

      const now = nowMs();
      // Dùng UNIX_TIMESTAMP(created_at)*1000 so với mốc epoch ms từ Node, tránh NOW() MySQL lệch ~7h
      const pendingCutoffMs = now - pendingDays * DAY_MS;
      const missingAwbCutoffMs = now - 1 * DAY_MS;
      // received_date là cột DATE theo giờ VN nên so trực tiếp bằng chuỗi YYYY-MM-DD (UTC+7)
      const unpaidCutoffDate = toVnDateString(now - unpaidDays * DAY_MS);
      // Chỉ tính đơn phát sinh trong cửa sổ 30 ngày trước mốc đó; tồn cũ hơn là nợ lịch sử, không báo mỗi ngày
      const unpaidFloorDate = toVnDateString(now - (unpaidDays + 30) * DAY_MS);

      const [pendingCntRows, missingAwbCntRows, unpaidCntRows] = await Promise.all([
        readQuery(
          `SELECT COUNT(*) AS n
           FROM orders
           WHERE review_status = 'pending'
             AND UNIX_TIMESTAMP(created_at) * 1000 < ?`,
          [pendingCutoffMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM orders
           WHERE (awb IS NULL OR TRIM(awb) = '')
             AND review_status <> 'rejected'
             AND UNIX_TIMESTAMP(created_at) * 1000 < ?`,
          [missingAwbCutoffMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM orders o
           JOIN order_tracking_cache tc ON tc.order_id = o.id
           WHERE tc.shipment_status = 'delivered'
             AND o.payment_status = 'unpaid'
             AND o.review_status <> 'rejected'
             AND COALESCE(o.received_date, DATE(o.created_at)) < ?
             AND COALESCE(o.received_date, DATE(o.created_at)) >= ?`,
          [unpaidCutoffDate, unpaidFloorDate]
        ) as Promise<unknown>,
      ]);

      const pendingCount = Number((pendingCntRows as CountRow[])[0]?.n ?? 0);
      const missingAwbCount = Number((missingAwbCntRows as CountRow[])[0]?.n ?? 0);
      const unpaidCount = Number((unpaidCntRows as CountRow[])[0]?.n ?? 0);

      const [pendingSampleRows, missingAwbSampleRows, unpaidSampleRows] = await Promise.all([
        pendingCount > 0
          ? (readQuery(
              `SELECT falco_code
               FROM orders
               WHERE review_status = 'pending'
                 AND UNIX_TIMESTAMP(created_at) * 1000 < ?
               ORDER BY created_at ASC
               LIMIT 5`,
              [pendingCutoffMs]
            ) as Promise<unknown>)
          : Promise.resolve([]),
        missingAwbCount > 0
          ? (readQuery(
              `SELECT falco_code
               FROM orders
               WHERE (awb IS NULL OR TRIM(awb) = '')
                 AND review_status <> 'rejected'
                 AND UNIX_TIMESTAMP(created_at) * 1000 < ?
               ORDER BY created_at ASC
               LIMIT 5`,
              [missingAwbCutoffMs]
            ) as Promise<unknown>)
          : Promise.resolve([]),
        unpaidCount > 0
          ? (readQuery(
              `SELECT o.falco_code
               FROM orders o
               JOIN order_tracking_cache tc ON tc.order_id = o.id
               WHERE tc.shipment_status = 'delivered'
                 AND o.payment_status = 'unpaid'
                 AND o.review_status <> 'rejected'
                 AND COALESCE(o.received_date, DATE(o.created_at)) < ?
                 AND COALESCE(o.received_date, DATE(o.created_at)) >= ?
               ORDER BY COALESCE(o.received_date, DATE(o.created_at)) ASC
               LIMIT 5`,
              [unpaidCutoffDate, unpaidFloorDate]
            ) as Promise<unknown>)
          : Promise.resolve([]),
      ]);

      const toCodes = (rows: unknown): string[] =>
        (rows as CodeRow[]).map((r) => String(r.falco_code ?? "")).filter(Boolean);

      const total = pendingCount + missingAwbCount + unpaidCount;
      // Công nợ chưa thu là việc thường ngày: chỉ vàng. Chờ duyệt / thiếu AWB mới đỏ khi vượt 5.
      const blocking = pendingCount + missingAwbCount;
      const status: CheckStatus = blocking > 5 ? "error" : total >= 1 ? "warn" : "ok";

      const items: Record<string, unknown>[] = [];
      if (pendingCount > 0) {
        items.push({
          group: "pending_review",
          count: pendingCount,
          sample: toCodes(pendingSampleRows),
        });
      }
      if (missingAwbCount > 0) {
        items.push({
          group: "missing_awb",
          count: missingAwbCount,
          sample: toCodes(missingAwbSampleRows),
        });
      }
      if (unpaidCount > 0) {
        items.push({
          group: "delivered_unpaid",
          count: unpaidCount,
          sample: toCodes(unpaidSampleRows),
        });
      }

      const summary =
        total === 0
          ? `Luồng đơn sạch (0 chờ duyệt >${pendingDays}d, 0 thiếu AWB >1d, 0 đã giao chưa thu >${unpaidDays}d)`
          : `Luồng đơn tồn ${total} mục: ${pendingCount} chờ duyệt (>${pendingDays}d), ${missingAwbCount} thiếu AWB (>1d), ${unpaidCount} đã giao chưa thu (>${unpaidDays}d, trong 30 ngày gần đó)`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_order_pipeline lỗi: ${errMessage(err)}`, []);
    }
  },
};
