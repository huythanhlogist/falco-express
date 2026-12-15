import type mysql from "mysql2/promise";
import { getPool } from "@/lib/db";

const QUERY_TIMEOUT_MS = 5_000;
const FORBIDDEN_PATTERNS = [
  /\bINTO\s+(?:OUTFILE|DUMPFILE)\b/i,
  /\bFOR\s+UPDATE\b/i,
  /\bLOCK\s+IN\s+SHARE\s+MODE\b/i,
];

/** Kiểm tra câu SQL chỉ được là truy vấn SELECT đơn, không có mệnh đề ghi/khóa. */
function normalizeSelectSql(sql: string): string {
  if (typeof sql !== "string") {
    throw new Error("Chỉ cho phép SELECT");
  }
  const trimmed = sql.trim();
  const body = trimmed.endsWith(";") ? trimmed.slice(0, -1).trimEnd() : trimmed;

  if (!/^SELECT\s/i.test(body) || body.includes(";")) {
    throw new Error("Chỉ cho phép SELECT");
  }
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(body)) {
      throw new Error("Chỉ cho phép SELECT");
    }
  }
  return body;
}

/** Chạy truy vấn chỉ đọc với timeout 5 giây, luôn trả về mảng hàng. */
export async function readQuery<T = Record<string, unknown>>(
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const safeSql = normalizeSelectSql(sql);
  const pool = getPool();
  const [rows] =
    params && params.length > 0
      ? await pool.query<mysql.RowDataPacket[]>(
          { sql: safeSql, timeout: QUERY_TIMEOUT_MS },
          params
        )
      : await pool.query<mysql.RowDataPacket[]>({
          sql: safeSql,
          timeout: QUERY_TIMEOUT_MS,
        });

  return (Array.isArray(rows) ? rows : []) as unknown as T[];
}

/** Đo độ trễ (ms) của truy vấn SELECT 1 tới MySQL. */
export async function pingDb(): Promise<number> {
  const startedAt = Date.now();
  await readQuery("SELECT 1");
  return Math.max(0, Date.now() - startedAt);
}
