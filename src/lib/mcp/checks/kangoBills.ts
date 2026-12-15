import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { DAY_MS, errMessage, nowMs, result } from "./helpers";

type CountRow = { n: number | string };
type IdRow = { id: number | string };

export const checkKangoBills: ReadTool = {
  name: "check_kango_bills",
  description:
    "Kiểm tra bảng kango_bills: bill nháp quá 2 ngày, bill lỗi gửi trong 7 ngày, và bill đã gửi nhưng thiếu kango_bill_id.",
  async run() {
    try {
      const now = nowMs();
      // created_at và updated_at là TIMESTAMP; quy đổi sang epoch ms để so với mốc Node, không dùng NOW()
      const draftCutoffMs = now - 2 * DAY_MS;
      const errSinceMs = now - 7 * DAY_MS;

      const [draftCntRows, errCntRows, missingIdCntRows] = await Promise.all([
        readQuery(
          `SELECT COUNT(*) AS n
           FROM kango_bills
           WHERE status = 'draft'
             AND UNIX_TIMESTAMP(created_at) * 1000 < ?`,
          [draftCutoffMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM kango_bills
           WHERE send_error IS NOT NULL
             AND send_error <> ''
             AND UNIX_TIMESTAMP(updated_at) * 1000 >= ?`,
          [errSinceMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT COUNT(*) AS n
           FROM kango_bills
           WHERE status = 'sent'
             AND (kango_bill_id IS NULL OR TRIM(kango_bill_id) = '')`,
          []
        ) as Promise<unknown>,
      ]);

      const staleDraftCount = Number((draftCntRows as CountRow[])[0]?.n ?? 0);
      const sendErrCount = Number((errCntRows as CountRow[])[0]?.n ?? 0);
      const missingIdCount = Number((missingIdCntRows as CountRow[])[0]?.n ?? 0);

      // Chỉ SELECT cột id — tuyệt đối không chọn receiver_* hay shipment_value
      const [draftIdsRaw, errIdsRaw, missingIdsRaw] = await Promise.all([
        staleDraftCount > 0
          ? (readQuery(
              `SELECT id
               FROM kango_bills
               WHERE status = 'draft'
                 AND UNIX_TIMESTAMP(created_at) * 1000 < ?
               ORDER BY created_at ASC
               LIMIT 5`,
              [draftCutoffMs]
            ) as Promise<unknown>)
          : Promise.resolve([]),
        sendErrCount > 0
          ? (readQuery(
              `SELECT id
               FROM kango_bills
               WHERE send_error IS NOT NULL
                 AND send_error <> ''
                 AND UNIX_TIMESTAMP(updated_at) * 1000 >= ?
               ORDER BY updated_at DESC
               LIMIT 5`,
              [errSinceMs]
            ) as Promise<unknown>)
          : Promise.resolve([]),
        missingIdCount > 0
          ? (readQuery(
              `SELECT id
               FROM kango_bills
               WHERE status = 'sent'
                 AND (kango_bill_id IS NULL OR TRIM(kango_bill_id) = '')
               ORDER BY id DESC
               LIMIT 5`,
              []
            ) as Promise<unknown>)
          : Promise.resolve([]),
      ]);

      const toIds = (rows: unknown): number[] => (rows as IdRow[]).map((r) => Number(r.id));

      let status: CheckStatus = "ok";
      if (sendErrCount >= 3 || missingIdCount > 0) {
        status = "error";
      } else if (staleDraftCount > 0 || sendErrCount >= 1) {
        status = "warn";
      }

      const items: Record<string, unknown>[] = [];
      if (staleDraftCount > 0) {
        items.push({
          group: "stale_draft",
          count: staleDraftCount,
          sample_ids: toIds(draftIdsRaw),
        });
      }
      if (sendErrCount > 0) {
        items.push({
          group: "send_error",
          count: sendErrCount,
          sample_ids: toIds(errIdsRaw),
        });
      }
      if (missingIdCount > 0) {
        items.push({
          group: "sent_missing_bill_id",
          count: missingIdCount,
          sample_ids: toIds(missingIdsRaw),
        });
      }

      const summary =
        staleDraftCount === 0 && sendErrCount === 0 && missingIdCount === 0
          ? "Bill Kango ổn định (0 nháp >2d, 0 lỗi gửi 7d, 0 thiếu mã bill)"
          : `Bill Kango: ${staleDraftCount} nháp >2 ngày, ${sendErrCount} lỗi gửi (7 ngày), ${missingIdCount} đã gửi thiếu mã bill`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_kango_bills lỗi: ${errMessage(err)}`, []);
    }
  },
};
