import type { ZodRawShape } from "zod";

export type CheckStatus = "ok" | "warn" | "error";

/** Kết quả chuẩn của mọi tool đọc. items tối đa 20 phần tử, KHÔNG chứa SĐT/địa chỉ/tên khách/giá. */
export type CheckResult = {
  status: CheckStatus;
  summary: string;
  items: Record<string, unknown>[];
  checked_at: string; // ISO
};

/** Tool chỉ đọc. run() không được ghi DB / gọi API có tác dụng phụ. */
export type ReadTool = {
  name: string;
  description: string;
  input?: ZodRawShape;
  run: (args: Record<string, unknown>) => Promise<CheckResult>;
};

export type WritePreview = {
  summary: string; // 1–2 câu tiếng Việt: sẽ làm gì
  details: Record<string, unknown>; // thông tin hiển thị cho người duyệt (không PII)
  before?: unknown;
};

export type WriteResult = {
  summary: string;
  before?: unknown;
  after?: unknown;
};

/** Tool ghi. Việc xác nhận 2 bước, audit, rate limit do registerWriteTools xử lý — tool chỉ cần preview() + execute(). */
export type WriteTool = {
  name: string;
  description: string;
  input: ZodRawShape; // không gồm confirm_token (được thêm tự động)
  /** Kiểm tra điều kiện; ném Error(message tiếng Việt) nếu không được phép. KHÔNG ghi gì. */
  preview: (args: Record<string, unknown>) => Promise<WritePreview>;
  /** Thực hiện thật. Được gọi lại preview() ngay trước đó để kiểm tra lại điều kiện. */
  execute: (args: Record<string, unknown>) => Promise<WriteResult>;
  /** Tối đa N lần thực thi thành công mỗi giờ cho riêng tool này (mặc định chỉ áp trần chung 20/giờ). */
  maxPerHour?: number;
  /** Chặn lặp lại cùng tool + cùng giá trị khóa trong N giờ (vd resend_notification: 6). */
  cooldownHours?: number;
  /** Khóa để tính cooldown, vd `${order_code}:${kind}`. */
  cooldownKey?: (args: Record<string, unknown>) => string;
};

export type McpScope = "read" | "write";
export type McpContext = { scope: McpScope; ip: string };
