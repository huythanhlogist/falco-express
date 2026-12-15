import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { thr } from "@/lib/mcp/core/thresholds";
import { getAttentionAlerts } from "@/lib/dashboard";
import { errMessage, result } from "./helpers";

const REASON_PRIORITY: Record<string, number> = {
  failed_or_returned: 0,
  customs_stuck: 1,
  no_update: 2,
};

function priorityOf(reason: string): number {
  return REASON_PRIORITY[reason] ?? 3;
}

export const checkAttentionOrders: ReadTool = {
  name: "check_attention_orders",
  description:
    "Kiểm tra danh sách đơn 'Cần chú ý' (thất bại/hoàn, kẹt hải quan, chưa cập nhật), đã loại các đơn bị ẩn.",
  async run() {
    try {
      const errThreshold = thr("ATTN_ERR_COUNT", 10);
      const data = await getAttentionAlerts(200);

      let failedCount = 0;
      let customsCount = 0;
      let noUpdateCount = 0;

      for (const item of data.items) {
        if (item.reason === "failed_or_returned") failedCount += 1;
        else if (item.reason === "customs_stuck") customsCount += 1;
        else if (item.reason === "no_update") noUpdateCount += 1;
      }

      const total = Math.max(data.count, data.items.length);

      let status: CheckStatus;
      if (total === 0) {
        status = "ok";
      } else if (failedCount > 0 || total > errThreshold) {
        status = "error";
      } else {
        status = "warn";
      }

      // Ưu tiên failed_or_returned lên đầu; tuyệt đối không đưa recipientName/ctvName
      const sorted = [...data.items].sort(
        (a, b) => priorityOf(String(a.reason)) - priorityOf(String(b.reason))
      );

      const items = sorted.slice(0, 20).map((item) => ({
        falco_code: item.falcoCode,
        awb: item.awb,
        reason: item.reason,
        shipment_status: item.shipmentStatus,
      }));

      const summary =
        total === 0
          ? "Không có đơn cần chú ý"
          : `${total} đơn cần chú ý: ${failedCount} thất bại/hoàn, ${customsCount} kẹt hải quan, ${noUpdateCount} chưa cập nhật`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_attention_orders lỗi: ${errMessage(err)}`, []);
    }
  },
};
