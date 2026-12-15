import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readQuery } from "@/lib/mcp/core/readonly-db";
import { HOUR_MS, MIN_MS, errMessage, nowMs, result } from "./helpers";

type CountRow = { n: number | string };
type IntakeRow = { id: number | string; created_ms: number | string };

export const checkAiIntake: ReadTool = {
  name: "check_ai_intake",
  description: "Kiểm tra hàng chờ AI nhập đơn (ai_intake_orders) còn pending quá 1 giờ.",
  async run() {
    try {
      const now = nowMs();
      // created_at là TIMESTAMP trên MySQL lệch ~7h; quy đổi sang epoch ms để so với mốc Node
      const cutoffMs = now - HOUR_MS;

      // Chỉ SELECT id và mốc thời gian — không chọn note hay created_by
      const [countRowsRaw, listRowsRaw] = await Promise.all([
        readQuery(
          `SELECT COUNT(*) AS n
           FROM ai_intake_orders
           WHERE status = 'pending'
             AND UNIX_TIMESTAMP(created_at) * 1000 < ?`,
          [cutoffMs]
        ) as Promise<unknown>,
        readQuery(
          `SELECT id, UNIX_TIMESTAMP(created_at) * 1000 AS created_ms
           FROM ai_intake_orders
           WHERE status = 'pending'
             AND UNIX_TIMESTAMP(created_at) * 1000 < ?
           ORDER BY created_at ASC
           LIMIT 20`,
          [cutoffMs]
        ) as Promise<unknown>,
      ]);

      const count = Number((countRowsRaw as CountRow[])[0]?.n ?? 0);
      const listRows = listRowsRaw as IntakeRow[];

      const items = listRows.map((r) => ({
        id: Number(r.id),
        age_min: Math.max(0, Math.round((now - Number(r.created_ms)) / MIN_MS)),
      }));

      const status: CheckStatus = count > 3 ? "error" : count >= 1 ? "warn" : "ok";
      const oldestMin = items[0]?.age_min ?? 0;
      const summary =
        count === 0
          ? "Hàng chờ AI nhập đơn sạch (0 đơn chờ quá 1 giờ)"
          : `Hàng chờ AI nhập đơn có ${count} đơn chờ quá 1 giờ (lâu nhất ${oldestMin} phút)`;

      return result(status, summary, items);
    } catch (err) {
      return result("error", `check_ai_intake lỗi: ${errMessage(err)}`, []);
    }
  },
};
