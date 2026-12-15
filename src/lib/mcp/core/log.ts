export type McpCallLog = {
  tool: string;
  ms: number;
  status: string;
  ip: string;
  scope: string;
};

/** Ghi 1 dòng log JSON ra console.log; tuyệt đối không ghi khóa hay đường dẫn đầy đủ. */
export function logCall(e: McpCallLog): void {
  const line = {
    ts: new Date().toISOString(),
    tool: e.tool,
    ms: Math.max(0, Math.round(e.ms)),
    status: e.status,
    ip: e.ip,
    scope: e.scope,
  };
  console.log(`[mcp] ${JSON.stringify(line)}`);
}
