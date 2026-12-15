import type { CheckStatus, ReadTool } from "@/lib/mcp/types";
import { thr } from "@/lib/mcp/core/thresholds";
import { errMessage, nowMs, result, worst } from "./helpers";

const DEFAULT_SITE_URL = "https://falcoexpress.com";
const REQUEST_TIMEOUT_MS = 8_000;
const PATHS = ["/", "/dich-vu", "/tra-cuu-van-don", "/lien-he", "/api/tracking"] as const;

type ProbeResult = {
  status: CheckStatus;
  item: { path: string; http: number; ms: number };
};

export const checkSite: ReadTool = {
  name: "check_site",
  description:
    "Kiểm tra trạng thái HTTP và thời gian phản hồi các trang chính và /api/tracking của website Falco.",
  async run() {
    try {
      const baseUrl = (process.env.FALCO_MCP_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
      const slowMs = thr("SITE_SLOW_MS", 3000);

      const probes = await Promise.all(
        PATHS.map(async (path): Promise<ProbeResult> => {
          const started = nowMs();
          try {
            const res = await fetch(`${baseUrl}${path}`, {
              method: "GET",
              cache: "no-store",
              signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            });
            const ms = Math.max(0, nowMs() - started);
            const httpOk = path === "/api/tracking" ? res.status < 500 : res.status === 200;
            const status: CheckStatus = !httpOk ? "error" : ms > slowMs ? "warn" : "ok";
            return { status, item: { path, http: res.status, ms } };
          } catch {
            const ms = Math.max(0, nowMs() - started);
            return { status: "error", item: { path, http: 0, ms } };
          }
        })
      );

      const overall = worst(...probes.map((p) => p.status));
      const errorCount = probes.filter((p) => p.status === "error").length;
      const slowCount = probes.filter((p) => p.status === "warn").length;
      const maxMs = probes.reduce((m, p) => Math.max(m, p.item.ms), 0);

      let summary: string;
      if (errorCount > 0) {
        summary = `Website lỗi ${errorCount}/${PATHS.length} đường dẫn (chậm nhất ${maxMs}ms)`;
      } else if (slowCount > 0) {
        summary = `Website chậm ${slowCount}/${PATHS.length} đường dẫn (chậm nhất ${maxMs}ms, ngưỡng ${slowMs}ms)`;
      } else {
        summary = `Website ổn định (${PATHS.length}/${PATHS.length} OK, chậm nhất ${maxMs}ms)`;
      }

      return result(
        overall,
        summary,
        probes.map((p) => p.item)
      );
    } catch (err) {
      return result("error", `check_site lỗi: ${errMessage(err)}`, []);
    }
  },
};
