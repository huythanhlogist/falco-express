import type { CheckResult, CheckStatus } from "@/lib/mcp/types";

export const MIN_MS = 60_000;
export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;

const MAX_ITEMS = 20;

const STATUS_RANK: Record<CheckStatus, number> = {
  ok: 0,
  warn: 1,
  error: 2,
};

/** Mốc thời gian hiện tại (epoch ms) do Node tạo. */
export function nowMs(): number {
  return Date.now();
}

/** Tạo CheckResult chuẩn: tự gắn checked_at ISO và giới hạn tối đa 20 items. */
export function result(
  status: CheckStatus,
  summary: string,
  items: Record<string, unknown>[] = []
): CheckResult {
  return {
    status,
    summary,
    items: items.slice(0, MAX_ITEMS),
    checked_at: new Date().toISOString(),
  };
}

/** Chọn trạng thái nghiêm trọng nhất trong danh sách (error > warn > ok). */
export function worst(...statuses: CheckStatus[]): CheckStatus {
  let current: CheckStatus = "ok";
  for (const s of statuses) {
    if (STATUS_RANK[s] > STATUS_RANK[current]) {
      current = s;
    }
  }
  return current;
}

/** Cắt chuỗi an toàn về tối đa maxLen ký tự. */
export function truncate(value: unknown, maxLen: number): string {
  const s = String(value ?? "").trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, Math.max(0, maxLen - 1))}…`;
}

/** Trích xuất thông điệp lỗi ngắn gọn (tối đa 150 ký tự) để trả về cho người dùng. */
export function errMessage(err: unknown, maxLen = 150): string {
  if (err instanceof Error) {
    return truncate(err.message || err.name, maxLen);
  }
  return truncate(err, maxLen);
}

/** Đổi epoch ms sang chuỗi ngày YYYY-MM-DD theo giờ Việt Nam (UTC+7). */
export function toVnDateString(ms: number): string {
  return new Date(ms + 7 * HOUR_MS).toISOString().slice(0, 10);
}
