import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CheckResult, McpContext, ReadTool } from "@/lib/mcp/types";
import { readTools } from "@/lib/mcp/checks";
import { registerWriteTools } from "@/lib/mcp/writes";
import { healthOverviewTool } from "@/lib/mcp/health";
import { logCall } from "@/lib/mcp/core/log";

const MAX_RESPONSE_BYTES = 50_000;

/** Rút gọn thông điệp ngoại lệ 1 dòng, không chứa stack trace. */
function shortErrorMessage(err: unknown): string {
  const raw =
    err instanceof Error ? err.message : String(err ?? "Lỗi không xác định");
  const firstLine = raw.split(/\r?\n/)[0]?.trim() || "Lỗi không xác định";
  return firstLine.length > 160 ? `${firstLine.slice(0, 157)}...` : firstLine;
}

/** Tuần tự hóa CheckResult và giảm dần items nếu vượt quá 50KB. */
function serializeWithinLimit(result: CheckResult): string {
  let text = JSON.stringify(result);
  if (Buffer.byteLength(text, "utf8") <= MAX_RESPONSE_BYTES) {
    return text;
  }

  const trimmed: CheckResult = {
    ...result,
    items: Array.isArray(result.items) ? [...result.items] : [],
  };

  while (
    trimmed.items.length > 0 &&
    Buffer.byteLength(JSON.stringify(trimmed), "utf8") > MAX_RESPONSE_BYTES
  ) {
    trimmed.items.pop();
  }

  text = JSON.stringify(trimmed);
  if (Buffer.byteLength(text, "utf8") <= MAX_RESPONSE_BYTES) {
    return text;
  }

  // Trường hợp hiếm: summary tự nó vượt 50KB
  const minimal: CheckResult = {
    status: trimmed.status,
    summary: `${trimmed.summary.slice(0, 500)}...`,
    items: [],
    checked_at: trimmed.checked_at,
  };
  return JSON.stringify(minimal);
}

/** Thực thi 1 tool đọc, đo thời gian, ghi log và định dạng phản hồi MCP chuẩn. */
async function executeReadTool(
  tool: ReadTool,
  args: Record<string, unknown>,
  ctx: McpContext
) {
  const startedAt = Date.now();
  try {
    const result = await tool.run(args);
    const ms = Date.now() - startedAt;
    logCall({
      tool: tool.name,
      ms,
      status: result.status,
      ip: ctx.ip,
      scope: ctx.scope,
    });
    return {
      content: [
        {
          type: "text" as const,
          text: serializeWithinLimit(result),
        },
      ],
      isError: false,
    };
  } catch (err) {
    const ms = Date.now() - startedAt;
    const summary = shortErrorMessage(err);
    logCall({
      tool: tool.name,
      ms,
      status: "exception",
      ip: ctx.ip,
      scope: ctx.scope,
    });
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify({ status: "error", summary }),
        },
      ],
      isError: true,
    };
  }
}

/** Tạo McpServer stateless cho từng request, chỉ bật tool ghi khi có quyền write và công tắc bật. */
export function buildServer(ctx: McpContext): McpServer {
  const server = new McpServer({
    name: "falco-mcp",
    version: "1.0.0",
  });

  const allReadTools: ReadTool[] = [healthOverviewTool, ...readTools];
  for (const tool of allReadTools) {
    if (tool.input) {
      server.registerTool(
        tool.name,
        {
          description: tool.description,
          inputSchema: tool.input,
        },
        async (args) =>
          executeReadTool(tool, args as Record<string, unknown>, ctx)
      );
    } else {
      server.registerTool(
        tool.name,
        {
          description: tool.description,
        },
        async () => executeReadTool(tool, {}, ctx)
      );
    }
  }

  if (ctx.scope === "write" && process.env.FALCO_MCP_WRITE_ENABLED === "1") {
    registerWriteTools(server, ctx);
  }

  return server;
}
