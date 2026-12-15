import type mysql from "mysql2/promise";
import { getPool } from "@/lib/db";

/**
 * Nhật ký kiểm toán (audit log) cho mọi thao tác GHI qua MCP.
 * Lưu cả trạng thái preview → executed/failed và dùng cột `nonce` + UPDATE có điều kiện
 * làm khóa dùng-1-lần nguyên tử. Mọi mốc thời gian đều là epoch ms do Node ghi (không dùng NOW()).
 * KHÔNG lưu PII (args chỉ gồm mã đơn, loại sự kiện...).
 */
let tableReady: Promise<void> | null = null;

export function ensureAuditTable(): Promise<void> {
  if (!tableReady) {
    tableReady = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS mcp_audit_log (
           id INT AUTO_INCREMENT PRIMARY KEY,
           nonce VARCHAR(64) NOT NULL UNIQUE,
           tool VARCHAR(64) NOT NULL,
           cooldown_key VARCHAR(190) NULL,
           args_json TEXT NOT NULL,
           phase ENUM('preview','executed','failed') NOT NULL,
           before_json MEDIUMTEXT NULL,
           after_json MEDIUMTEXT NULL,
           result VARCHAR(500) NULL,
           ip VARCHAR(64) NULL,
           created_at_ms BIGINT NOT NULL,
           executed_at_ms BIGINT NULL,
           INDEX idx_mcp_audit_tool_phase_exec (tool, phase, executed_at_ms),
           INDEX idx_mcp_audit_phase_exec (phase, executed_at_ms),
           INDEX idx_mcp_audit_tool_cooldown (tool, cooldown_key, phase, executed_at_ms)
         )`
      )
      .then(() => undefined)
      .catch((err) => {
        tableReady = null;
        throw err;
      });
  }
  return tableReady;
}

function serializeJson(value: unknown): string | null {
  if (value === undefined) return null;
  try {
    return JSON.stringify(value);
  } catch {
    return JSON.stringify({ error: "Không tuần tự hóa được dữ liệu" });
  }
}

export type AuditPreviewInput = {
  nonce: string;
  tool: string;
  args: Record<string, unknown>;
  cooldownKey?: string | null;
  ip?: string | null;
  nowMs?: number;
};

/** Ghi bản ghi bước 1 (preview) trước khi trả confirm_token cho người dùng. */
export async function insertPreview(entry: AuditPreviewInput): Promise<void> {
  await ensureAuditTable();
  const createdAtMs = entry.nowMs ?? Date.now();
  const argsJson = serializeJson(entry.args) ?? "{}";
  const cooldownKey = entry.cooldownKey ? entry.cooldownKey.slice(0, 190) : null;
  const ip = entry.ip ? entry.ip.slice(0, 64) : null;

  await getPool().query(
    `INSERT INTO mcp_audit_log (
       nonce, tool, cooldown_key, args_json, phase, ip, created_at_ms
     ) VALUES (?, ?, ?, ?, 'preview', ?, ?)`,
    [entry.nonce, entry.tool.slice(0, 64), cooldownKey, argsJson, ip, createdAtMs]
  );
}

/**
 * Chiếm quyền thực thi nguyên tử cho 1 nonce (dùng đúng 1 lần).
 * Chỉ trả true nếu bản ghi đang ở pha 'preview' và chuyển sang 'executed' thành công.
 */
export async function claimNonce(nonce: string, nowMs = Date.now()): Promise<boolean> {
  await ensureAuditTable();
  const [res] = await getPool().query<mysql.ResultSetHeader>(
    `UPDATE mcp_audit_log
     SET phase = 'executed', executed_at_ms = ?
     WHERE nonce = ? AND phase = 'preview'`,
    [nowMs, nonce]
  );
  return res.affectedRows === 1;
}

/** Cập nhật kết quả cuối cùng (thành công hoặc lỗi) cùng dữ liệu trước/sau. */
export async function finishExecution(
  nonce: string,
  ok: boolean,
  result: string | null,
  before?: unknown,
  after?: unknown
): Promise<void> {
  await ensureAuditTable();
  const phase = ok ? "executed" : "failed";
  const resultText = result ? result.slice(0, 500) : null;
  const beforeJson = serializeJson(before);
  const afterJson = serializeJson(after);

  await getPool().query(
    `UPDATE mcp_audit_log
     SET phase = ?, result = ?, before_json = ?, after_json = ?, executed_at_ms = ?
     WHERE nonce = ?`,
    [phase, resultText, beforeJson, afterJson, Date.now(), nonce]
  );
}

/** Đếm số lượt thực thi thành công (hoặc đang chạy) từ mốc sinceMs (epoch ms), theo tool hoặc toàn bộ. */
export async function countExecutedSince(sinceMs: number, tool?: string): Promise<number> {
  await ensureAuditTable();
  if (tool) {
    const [rows] = await getPool().query<mysql.RowDataPacket[]>(
      `SELECT COUNT(*) AS total
       FROM mcp_audit_log
       WHERE phase = 'executed' AND tool = ? AND executed_at_ms >= ?`,
      [tool, sinceMs]
    );
    return Number(rows[0]?.total ?? 0);
  }
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) AS total
     FROM mcp_audit_log
     WHERE phase = 'executed' AND executed_at_ms >= ?`,
    [sinceMs]
  );
  return Number(rows[0]?.total ?? 0);
}

/** Lấy thời điểm (epoch ms) thực thi thành công gần nhất cho cặp (tool, cooldownKey). */
export async function lastExecutedFor(tool: string, cooldownKey: string): Promise<number | null> {
  await ensureAuditTable();
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT MAX(executed_at_ms) AS last_ms
     FROM mcp_audit_log
     WHERE tool = ? AND cooldown_key = ? AND phase = 'executed'`,
    [tool, cooldownKey]
  );
  const raw = rows[0]?.last_ms;
  return raw != null ? Number(raw) : null;
}
