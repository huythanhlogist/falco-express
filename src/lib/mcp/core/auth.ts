import { createHash, timingSafeEqual } from "node:crypto";
import type { McpScope } from "@/lib/mcp/types";

export type AuthResult =
  | { ok: true; scope: McpScope }
  | { ok: false; status: 401 | 403 | 503; message: string };

/** So sánh khóa theo thời gian hằng bằng SHA-256 + timingSafeEqual. */
function safeKeyEqual(provided: string, expected: string | undefined): boolean {
  if (!provided || !expected) {
    return false;
  }
  const a = createHash("sha256").update(provided, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

/** Chuẩn hóa IPv4-mapped IPv6 (vd ::ffff:1.2.3.4) về chuỗi IPv4. */
function normalizeIp(ip: string): string {
  const trimmed = ip.trim();
  if (trimmed.toLowerCase().startsWith("::ffff:")) {
    return trimmed.slice(7);
  }
  return trimmed;
}

/** Chuyển chuỗi IPv4 thành số nguyên 32-bit không dấu, trả null nếu không hợp lệ. */
function parseIpv4(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    return null;
  }
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return null;
    }
    const octet = Number(part);
    if (octet < 0 || octet > 255) {
      return null;
    }
    value = ((value << 8) | octet) >>> 0;
  }
  return value;
}

/** Kiểm tra IP client có khớp một mục IP hoặc CIDR IPv4 hay không. */
function matchesAllowlistEntry(ip: string, entry: string): boolean {
  const normalizedIp = normalizeIp(ip);
  const normalizedEntry = normalizeIp(entry);

  if (normalizedEntry.includes("/")) {
    const [base, prefixRaw, ...rest] = normalizedEntry.split("/");
    if (!base || prefixRaw === undefined || rest.length > 0) {
      return false;
    }
    if (!/^\d{1,2}$/.test(prefixRaw)) {
      return false;
    }
    const prefix = Number(prefixRaw);
    if (prefix < 0 || prefix > 32) {
      return false;
    }
    const ipNum = parseIpv4(normalizedIp);
    const baseNum = parseIpv4(base);
    if (ipNum === null || baseNum === null) {
      return false;
    }
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    return ((ipNum & mask) >>> 0) === ((baseNum & mask) >>> 0);
  }

  const ipNum = parseIpv4(normalizedIp);
  const entryNum = parseIpv4(normalizedEntry);
  if (ipNum !== null && entryNum !== null) {
    return ipNum === entryNum;
  }
  return normalizedIp.toLowerCase() === normalizedEntry.toLowerCase();
}

/** Kiểm tra IP allowlist từ FALCO_MCP_IP_ALLOWLIST (trống = không giới hạn). */
function isIpAllowed(ip: string): boolean {
  const raw = process.env.FALCO_MCP_IP_ALLOWLIST;
  if (!raw || raw.trim() === "") {
    return true;
  }
  const entries = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (entries.length === 0) {
    return true;
  }
  if (!ip || ip === "unknown") {
    return false;
  }
  return entries.some((entry) => matchesAllowlistEntry(ip, entry));
}

/** Trích xuất Bearer token từ header Authorization. */
function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) {
    return null;
  }
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) {
    return null;
  }
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

/** Lấy IP client từ x-forwarded-for (phần tử đầu), fallback x-real-ip, rồi "unknown". */
export function clientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }
  return "unknown";
}

/** Xác thực yêu cầu MCP theo kill switch, IP allowlist, và khóa đọc/ghi (header hoặc đường dẫn). */
export function authenticate(
  request: Request,
  pathSegments: string[]
): AuthResult {
  if (process.env.FALCO_MCP_ENABLED === "0") {
    return { ok: false, status: 503, message: "MCP đang tạm tắt" };
  }

  const ip = clientIp(request);
  if (!isIpAllowed(ip)) {
    return { ok: false, status: 403, message: "IP không được phép truy cập" };
  }

  const readKey = process.env.FALCO_MCP_READ_KEY;
  const writeKey = process.env.FALCO_MCP_WRITE_KEY;

  // Xác thực qua đường dẫn /r/<khóa> hoặc /w/<khóa>
  if (pathSegments.length > 0) {
    if (process.env.FALCO_MCP_ALLOW_PATH_KEY === "0") {
      return {
        ok: false,
        status: 401,
        message: "Không cho phép xác thực qua đường dẫn",
      };
    }
    if (pathSegments.length === 2) {
      const [prefix, pathKey] = pathSegments;
      if (prefix === "r" && safeKeyEqual(pathKey, readKey)) {
        return { ok: true, scope: "read" };
      }
      if (prefix === "w" && safeKeyEqual(pathKey, writeKey)) {
        return { ok: true, scope: "write" };
      }
    }
    return { ok: false, status: 401, message: "Khóa xác thực không hợp lệ" };
  }

  // Xác thực qua header Authorization: Bearer <khóa>
  const bearer = extractBearerToken(request);
  if (!bearer) {
    return { ok: false, status: 401, message: "Thiếu khóa xác thực" };
  }
  if (safeKeyEqual(bearer, readKey)) {
    return { ok: true, scope: "read" };
  }
  if (safeKeyEqual(bearer, writeKey)) {
    return { ok: true, scope: "write" };
  }
  return { ok: false, status: 401, message: "Khóa xác thực không hợp lệ" };
}
