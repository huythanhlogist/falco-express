import { NextResponse } from "next/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { authenticate, clientIp } from "@/lib/mcp/core/auth";
import { buildServer } from "@/lib/mcp/core/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

/** Xử lý request MCP stateless (POST/GET): xác thực, tạo server + transport mới cho mỗi request. */
async function handleMcpRequest(
  request: Request,
  context: RouteContext
): Promise<Response> {
  try {
    const { path } = await context.params;
    const pathSegments = Array.isArray(path) ? path : [];

    const auth = authenticate(request, pathSegments);
    if (!auth.ok) {
      return NextResponse.json(
        { error: auth.message },
        { status: auth.status }
      );
    }

    const ip = clientIp(request);
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    const server = buildServer({ scope: auth.scope, ip });
    await server.connect(transport);
    return await transport.handleRequest(request);
  } catch {
    console.error("[mcp] Lỗi nội bộ khi xử lý yêu cầu MCP");
    return NextResponse.json(
      { error: "Lỗi máy chủ nội bộ" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext
): Promise<Response> {
  return handleMcpRequest(request, context);
}

export async function GET(
  request: Request,
  context: RouteContext
): Promise<Response> {
  return handleMcpRequest(request, context);
}

export async function DELETE(): Promise<Response> {
  return NextResponse.json(
    { error: "Không hỗ trợ phương thức DELETE" },
    { status: 405, headers: { Allow: "GET, POST" } }
  );
}
