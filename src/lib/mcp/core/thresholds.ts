/** Đọc ngưỡng số không âm từ biến môi trường MCP_T_<name>, fallback về def nếu thiếu hoặc sai định dạng. */
export function thr(name: string, def: number): number {
  const raw = process.env[`MCP_T_${name}`];
  if (raw === undefined) {
    return def;
  }
  const trimmed = raw.trim();
  if (trimmed === "") {
    return def;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return def;
  }
  return parsed;
}
