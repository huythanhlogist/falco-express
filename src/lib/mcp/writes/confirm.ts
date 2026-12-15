import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Thời hạn mặc định của token xác nhận 2 bước: 10 phút. */
export const CONFIRM_TTL_SECONDS = 600;
export const CONFIRM_TTL_MS = CONFIRM_TTL_SECONDS * 1000;

const HEX_64_RE = /^[0-9a-f]{64}$/i;

type TokenPayload = {
  tool: string;
  argsHash: string;
  nonce: string;
  exp: number;
};

function getSigningKey(): string {
  const key = process.env.FALCO_MCP_WRITE_KEY?.trim();
  if (!key) {
    throw new Error("Thiếu biến môi trường FALCO_MCP_WRITE_KEY để ký token xác nhận");
  }
  return key;
}

/** Chuẩn hóa JSON với khóa object được sắp xếp cố định để băm nhất quán. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    const items = value.map((item) => (item === undefined ? "null" : canonicalJson(item)));
    return `[${items.join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  const pairs = keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`);
  return `{${pairs.join(",")}}`;
}

/** Băm SHA-256 hex cho tham số gọi tool (loại bỏ confirm_token nếu có). */
function hashArgs(args: Record<string, unknown>): string {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(args)) {
    if (k !== "confirm_token" && v !== undefined) {
      clean[k] = v;
    }
  }
  return createHash("sha256").update(canonicalJson(clean)).digest("hex");
}

function signPayload(payloadB64: string, key: string): string {
  return createHmac("sha256", key).update(payloadB64).digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a.toLowerCase(), "utf8");
  const bufB = Buffer.from(b.toLowerCase(), "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Tạo token xác nhận dạng `base64url(payload).hmacSha256Hex`.
 * Token gắn chặt với tên tool, hàm băm tham số, nonce dùng 1 lần và mốc hết hạn.
 */
export function makeToken(
  tool: string,
  args: Record<string, unknown>,
  nonce: string,
  expMs = Date.now() + CONFIRM_TTL_MS
): string {
  const key = getSigningKey();
  const payload: TokenPayload = {
    tool,
    argsHash: hashArgs(args),
    nonce,
    exp: expMs,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigHex = signPayload(payloadB64, key);
  return `${payloadB64}.${sigHex}`;
}

/**
 * Kiểm tra chữ ký (timingSafeEqual), tên tool, tham số và hạn dùng của token.
 * Ném Error với thông điệp tiếng Việt nếu không hợp lệ.
 */
export function verifyToken(
  token: string,
  tool: string,
  args: Record<string, unknown>
): { nonce: string; exp: number } {
  const key = getSigningKey();
  const parts = token.trim().split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1] || !HEX_64_RE.test(parts[1])) {
    throw new Error("Token xác nhận không đúng định dạng");
  }

  const [payloadB64, sigHex] = parts;
  const expectedSig = signPayload(payloadB64, key);
  if (!safeEqualHex(sigHex, expectedSig)) {
    throw new Error("Chữ ký token không hợp lệ");
  }

  let parsed: unknown;
  try {
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Nội dung token không hợp lệ");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    typeof (parsed as TokenPayload).tool !== "string" ||
    typeof (parsed as TokenPayload).argsHash !== "string" ||
    typeof (parsed as TokenPayload).nonce !== "string" ||
    !(parsed as TokenPayload).nonce ||
    typeof (parsed as TokenPayload).exp !== "number" ||
    !Number.isFinite((parsed as TokenPayload).exp)
  ) {
    throw new Error("Dữ liệu bên trong token không hợp lệ");
  }

  const payload = parsed as TokenPayload;
  if (payload.tool !== tool) {
    throw new Error("Token không khớp tool");
  }

  const expectedArgsHash = hashArgs(args);
  if (!safeEqualHex(payload.argsHash, expectedArgsHash)) {
    throw new Error("Token không khớp tham số");
  }

  if (Date.now() > payload.exp) {
    throw new Error("Token hết hạn");
  }

  return { nonce: payload.nonce, exp: payload.exp };
}
