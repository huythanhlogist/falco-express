import type { CheckResult, CheckStatus, ReadTool } from "@/lib/mcp/types";
import { readTools } from "@/lib/mcp/checks";

const PER_TOOL_TIMEOUT_MS = 8_000;
const TOTAL_TIMEOUT_MS = 19_000;
const MAX_RESULT_BYTES = 48_000;

const STATUS_RANK: Record<CheckStatus, number> = {
  error: 0,
  warn: 1,
  ok: 2,
};

type OverviewItem = {
  check: string;
  status: CheckStatus;
  summary: string;
  top?: Record<string, unknown>[];
};

/** Rút gọn thông điệp lỗi 1 dòng, không kèm stack trace. */
function shortErrorMessage(err: unknown): string {
  const raw =
    err instanceof Error ? err.message : String(err ?? "Lỗi không xác định");
  const firstLine = raw.split(/\r?\n/)[0]?.trim() || "Lỗi không xác định";
  return firstLine.length > 160 ? `${firstLine.slice(0, 157)}...` : firstLine;
}

/** Chuẩn hóa giá trị status trả về từ tool con. */
function normalizeStatus(value: unknown): CheckStatus {
  if (value === "ok" || value === "warn" || value === "error") {
    return value;
  }
  return "error";
}

/** Chạy 1 tool đọc với giới hạn 8 giây bằng Promise.race, tránh rò rỉ timer hoặc unhandled rejection. */
async function runWithTimeout(
  tool: ReadTool,
  timeoutMs: number
): Promise<CheckResult> {
  const runPromise = Promise.resolve().then(() => tool.run({}));
  // Chặn unhandledRejection nếu tool ném lỗi sau khi đã quá hạn
  runPromise.catch(() => {});

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<CheckResult>((resolve) => {
    timer = setTimeout(() => {
      resolve({
        status: "error",
        summary: "Quá thời gian",
        items: [],
        checked_at: new Date().toISOString(),
      });
    }, timeoutMs);
  });

  try {
    return await Promise.race([runPromise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

/** Đảm bảo tổng kích thước JSON của health_overview luôn nhỏ hơn 50KB. */
function buildTrimmedOverview(
  status: CheckStatus,
  summary: string,
  sourceItems: OverviewItem[],
  checkedAt: string
): CheckResult {
  const initial: CheckResult = {
    status,
    summary,
    items: sourceItems,
    checked_at: checkedAt,
  };
  if (Buffer.byteLength(JSON.stringify(initial), "utf8") < MAX_RESULT_BYTES) {
    return initial;
  }

  // Bước 1: giảm dần mảng top (3 → 2 → 1 → bỏ top)
  const items: OverviewItem[] = sourceItems.map((item) => ({ ...item }));
  for (const maxTop of [2, 1, 0]) {
    for (const item of items) {
      if (item.top) {
        if (maxTop === 0) {
          delete item.top;
        } else if (item.top.length > maxTop) {
          item.top = item.top.slice(0, maxTop);
        }
      }
    }
    const candidate: CheckResult = {
      status,
      summary,
      items,
      checked_at: checkedAt,
    };
    if (
      Buffer.byteLength(JSON.stringify(candidate), "utf8") < MAX_RESULT_BYTES
    ) {
      return candidate;
    }
  }

  // Bước 2: cắt bớt summary từng check nếu vẫn vượt ngưỡng
  for (const item of items) {
    if (item.summary.length > 120) {
      item.summary = `${item.summary.slice(0, 117)}...`;
    }
  }
  const trimmed: CheckResult = {
    status,
    summary,
    items,
    checked_at: checkedAt,
  };
  while (
    trimmed.items.length > 0 &&
    Buffer.byteLength(JSON.stringify(trimmed), "utf8") >= MAX_RESULT_BYTES
  ) {
    trimmed.items.pop();
  }
  return trimmed;
}

/** Tool tổng hợp chạy song song toàn bộ check đọc và gom báo cáo đỏ/vàng/xanh. */
export const healthOverviewTool: ReadTool = {
  name: "health_overview",
  description:
    "Chạy song song toàn bộ kiểm tra hệ thống Falco và tổng hợp số lượng đỏ, vàng, xanh.",
  async run(): Promise<CheckResult> {
    const deadline = Date.now() + TOTAL_TIMEOUT_MS;

    const settled = await Promise.allSettled(
      readTools.map((tool) => {
        const remaining = Math.max(100, deadline - Date.now());
        return runWithTimeout(tool, Math.min(PER_TOOL_TIMEOUT_MS, remaining));
      })
    );

    let errorCount = 0;
    let warnCount = 0;
    let okCount = 0;

    const overviewItems: OverviewItem[] = readTools.map((tool, idx) => {
      const outcome = settled[idx];
      if (!outcome || outcome.status === "rejected") {
        errorCount += 1;
        return {
          check: tool.name,
          status: "error",
          summary: shortErrorMessage(
            outcome?.status === "rejected" ? outcome.reason : "Lỗi không xác định"
          ),
        };
      }

      const res = outcome.value;
      const status = normalizeStatus(res?.status);
      const summary =
        typeof res?.summary === "string" && res.summary.trim() !== ""
          ? res.summary.trim()
          : status === "ok"
            ? "Bình thường"
            : "Không có mô tả";

      if (status === "error") {
        errorCount += 1;
      } else if (status === "warn") {
        warnCount += 1;
      } else {
        okCount += 1;
      }

      const item: OverviewItem = {
        check: tool.name,
        status,
        summary,
      };
      if (status !== "ok" && Array.isArray(res?.items) && res.items.length > 0) {
        item.top = res.items.slice(0, 3);
      }
      return item;
    });

    // Sắp xếp đỏ → vàng → xanh (giữ thứ tự tương đối trong cùng mức)
    overviewItems.sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);

    const overallStatus: CheckStatus =
      errorCount > 0 ? "error" : warnCount > 0 ? "warn" : "ok";

    return buildTrimmedOverview(
      overallStatus,
      `${errorCount} đỏ, ${warnCount} vàng, ${okCount} xanh`,
      overviewItems,
      new Date().toISOString()
    );
  },
};
