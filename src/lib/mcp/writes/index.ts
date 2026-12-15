import { randomBytes } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { logCall } from "@/lib/mcp/core/log";
import type { McpContext, WritePreview, WriteTool } from "@/lib/mcp/types";
import {
  claimNonce,
  countExecutedSince,
  finishExecution,
  insertPreview,
  lastExecutedFor,
} from "./audit";
import { CONFIRM_TTL_MS, CONFIRM_TTL_SECONDS, makeToken, verifyToken } from "./confirm";
import { WRITE_TOOLS } from "./tools";

const GLOBAL_MAX_WRITES_PER_HOUR = 20;
const ONE_HOUR_MS = 60 * 60 * 1000;

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Tách confirm_token khỏi tham số nghiệp vụ và chuẩn hóa order_code (nếu có). */
function extractArgs(rawArgs: unknown): {
  confirmToken: string | undefined;
  cleanArgs: Record<string, unknown>;
} {
  const input = (rawArgs && typeof rawArgs === "object" ? rawArgs : {}) as Record<string, unknown>;
  const rawToken = input.confirm_token;
  const confirmToken =
    typeof rawToken === "string" && rawToken.trim() !== "" ? rawToken.trim() : undefined;

  const cleanArgs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key === "confirm_token" || value === undefined) continue;
    if (key === "order_code" && typeof value === "string") {
      cleanArgs[key] = value.trim().toUpperCase();
    } else {
      cleanArgs[key] = value;
    }
  }
  return { confirmToken, cleanArgs };
}

function buildToolResponse(
  tool: WriteTool,
  ctx: McpContext,
  startMs: number,
  logStatus: string,
  payload: Record<string, unknown>
) {
  logCall({
    tool: tool.name,
    ms: Date.now() - startMs,
    status: logStatus,
    ip: ctx.ip,
    scope: ctx.scope,
  });
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload) }],
  };
}

/**
 * Đăng ký toàn bộ tool GHI với cơ chế xác nhận 2 bước bắt buộc, giới hạn tần suất,
 * cooldown và ghi audit log nguyên tử qua `claimNonce`.
 */
export function registerWriteTools(server: McpServer, ctx: McpContext): void {
  for (const tool of WRITE_TOOLS) {
    server.registerTool(
      tool.name,
      {
        description: `${tool.description} [GHI — cần xác nhận 2 bước]`,
        inputSchema: {
          ...tool.input,
          confirm_token: z.string().optional(),
        },
      },
      async (rawArgs) => {
        const startMs = Date.now();
        const reply = (logStatus: string, payload: Record<string, unknown>) =>
          buildToolResponse(tool, ctx, startMs, logStatus, payload);

        if (ctx.scope !== "write") {
          return reply("refused", {
            status: "refused",
            summary: "Phiên hiện tại chỉ có quyền đọc, không được gọi tool ghi.",
          });
        }

        if (process.env.FALCO_MCP_WRITE_ENABLED === "0") {
          return reply("refused", {
            status: "refused",
            summary: "Chức năng ghi MCP đang tắt (FALCO_MCP_WRITE_ENABLED=0).",
          });
        }

        const { confirmToken, cleanArgs } = extractArgs(rawArgs);

        // Bước 1: không có confirm_token → chỉ xem trước + cấp token ký HMAC
        if (!confirmToken) {
          let previewRes: WritePreview;
          try {
            previewRes = await tool.preview(cleanArgs);
          } catch (err) {
            return reply("refused", {
              status: "refused",
              summary: errorMessage(err),
            });
          }

          try {
            const nonce = randomBytes(16).toString("hex");
            const nowMs = Date.now();
            const token = makeToken(tool.name, cleanArgs, nonce, nowMs + CONFIRM_TTL_MS);
            const cooldownKey = tool.cooldownKey ? tool.cooldownKey(cleanArgs) : null;

            await insertPreview({
              nonce,
              tool: tool.name,
              args: cleanArgs,
              cooldownKey,
              ip: ctx.ip,
              nowMs,
            });

            return reply("preview", {
              status: "preview",
              summary: previewRes.summary,
              details: previewRes.details,
              confirm_token: token,
              expires_in_seconds: CONFIRM_TTL_SECONDS,
              note: "Gọi lại đúng tool này với confirm_token sau khi người dùng đồng ý.",
            });
          } catch (err) {
            return reply("error", {
              status: "error",
              summary: errorMessage(err),
            });
          }
        }

        // Bước 2: có confirm_token → xác minh chữ ký/tham số/hạn dùng
        let verified: { nonce: string; exp: number };
        try {
          verified = verifyToken(confirmToken, tool.name, cleanArgs);
        } catch (err) {
          return reply("refused", {
            status: "refused",
            summary: errorMessage(err),
          });
        }

        // Kiểm tra trần tần suất chung, trần riêng của tool và cooldown
        const nowMs = Date.now();
        const sinceMs = nowMs - ONE_HOUR_MS;
        try {
          const globalCount = await countExecutedSince(sinceMs);
          if (globalCount >= GLOBAL_MAX_WRITES_PER_HOUR) {
            return reply("refused", {
              status: "refused",
              summary: `Đã đạt giới hạn chung ${GLOBAL_MAX_WRITES_PER_HOUR} lần ghi/giờ. Vui lòng thử lại sau.`,
            });
          }

          if (tool.maxPerHour !== undefined) {
            const toolCount = await countExecutedSince(sinceMs, tool.name);
            if (toolCount >= tool.maxPerHour) {
              return reply("refused", {
                status: "refused",
                summary: `Tool ${tool.name} đã đạt giới hạn ${tool.maxPerHour} lần/giờ. Vui lòng thử lại sau.`,
              });
            }
          }

          if (tool.cooldownHours !== undefined && tool.cooldownKey) {
            const cKey = tool.cooldownKey(cleanArgs);
            const lastMs = await lastExecutedFor(tool.name, cKey);
            const cooldownMs = tool.cooldownHours * ONE_HOUR_MS;
            if (lastMs !== null && nowMs - lastMs < cooldownMs) {
              const remainMin = Math.max(1, Math.ceil((cooldownMs - (nowMs - lastMs)) / 60_000));
              return reply("refused", {
                status: "refused",
                summary: `Đang trong thời gian chờ ${tool.cooldownHours} giờ cho ${cKey} (còn khoảng ${remainMin} phút).`,
              });
            }
          }
        } catch (err) {
          return reply("error", {
            status: "error",
            summary: `Không kiểm tra được giới hạn thực thi: ${errorMessage(err)}`,
          });
        }

        // Khóa dùng-1-lần nguyên tử trong DB: không có đường nào đi tới execute() nếu không chiếm được nonce
        let claimed: boolean;
        try {
          claimed = await claimNonce(verified.nonce, nowMs);
        } catch (err) {
          return reply("error", {
            status: "error",
            summary: `Không xác nhận được trạng thái token: ${errorMessage(err)}`,
          });
        }
        if (!claimed) {
          return reply("refused", {
            status: "refused",
            summary: "Token đã dùng hoặc không tồn tại",
          });
        }

        // Kiểm tra lại điều kiện ngay trước khi ghi thật
        let recheckPreview: WritePreview;
        try {
          recheckPreview = await tool.preview(cleanArgs);
        } catch (err) {
          const msg = errorMessage(err);
          try {
            await finishExecution(verified.nonce, false, msg);
          } catch {
            // Bỏ qua lỗi phụ khi cập nhật audit
          }
          return reply("refused", {
            status: "refused",
            summary: msg,
          });
        }

        // Thực thi thật và ghi lại kết quả audit
        try {
          const execRes = await tool.execute(cleanArgs);
          const before = execRes.before ?? recheckPreview.before ?? null;
          const after = execRes.after ?? null;
          try {
            await finishExecution(verified.nonce, true, execRes.summary, before, after);
          } catch {
            // Bỏ qua lỗi phụ khi cập nhật audit sau khi thao tác ghi đã thành công
          }
          return reply("done", {
            status: "done",
            summary: execRes.summary,
            before,
            after,
          });
        } catch (err) {
          const msg = errorMessage(err);
          try {
            await finishExecution(verified.nonce, false, msg, recheckPreview.before, undefined);
          } catch {
            // Bỏ qua lỗi phụ khi cập nhật audit
          }
          return reply("error", {
            status: "error",
            summary: msg,
          });
        }
      }
    );
  }
}
