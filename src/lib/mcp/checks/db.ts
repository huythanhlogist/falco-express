import type { ReadTool } from "@/lib/mcp/types";
import { pingDb, readQuery } from "@/lib/mcp/core/readonly-db";
import { thr } from "@/lib/mcp/core/thresholds";
import { errMessage, nowMs, result } from "./helpers";

type CountRow = { n: number | string };

export const checkDb: ReadTool = {
  name: "check_db",
  description: "Kiểm tra kết nối MySQL, độ trễ ping và truy vấn đếm nhanh bảng orders.",
  async run() {
    try {
      const slowMs = thr("DB_SLOW_MS", 1000);

      // Đo pingDb() và hỗ trợ các kiểu trả về khác nhau (number | { ms, ok? } | void)
      const pingStart = nowMs();
      const pingRes: unknown = await pingDb();
      const measuredPingMs = Math.max(0, nowMs() - pingStart);
      if (
        pingRes &&
        typeof pingRes === "object" &&
        "ok" in pingRes &&
        (pingRes as { ok: unknown }).ok === false
      ) {
        return result("error", "check_db lỗi: pingDb trả về thất bại", []);
      }
      const pingMs =
        typeof pingRes === "number"
          ? pingRes
          : pingRes &&
              typeof pingRes === "object" &&
              "ms" in pingRes &&
              typeof (pingRes as { ms: unknown }).ms === "number"
            ? (pingRes as { ms: number }).ms
            : measuredPingMs;

      const queryStart = nowMs();
      const rows = (await readQuery("SELECT COUNT(*) AS n FROM orders", [])) as unknown as CountRow[];
      const queryMs = Math.max(0, nowMs() - queryStart);
      const ordersCount = Number(rows[0]?.n ?? 0);

      const isSlow = pingMs > slowMs || queryMs > slowMs;
      const status = isSlow ? "warn" : "ok";
      const summary = isSlow
        ? `DB phản hồi chậm: ping ${pingMs}ms, đếm orders ${queryMs}ms (tổng ${ordersCount} đơn, ngưỡng ${slowMs}ms)`
        : `DB ổn định: ping ${pingMs}ms, đếm orders ${queryMs}ms (tổng ${ordersCount} đơn)`;

      return result(status, summary, [
        { ping_ms: pingMs, query_ms: queryMs, orders_count: ordersCount },
      ]);
    } catch (err) {
      return result("error", `check_db lỗi: ${errMessage(err)}`, []);
    }
  },
};
