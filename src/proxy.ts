import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { CTV_SESSION_COOKIE, verifyCtvSessionToken } from "@/lib/ctv-auth";
import { slugFromHost } from "@/lib/tracking-domain";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/api/admin/login"];
const PUBLIC_CTV_PATHS = ["/fwd/login", "/api/ctv/login"];

/**
 * Cho phép 1 agent ngoài (không có phiên đăng nhập admin) dùng 1 key riêng
 * (AGENT_API_KEY, khác hẳn mật khẩu admin) cho 1 tập route CỐ ĐỊNH, giới
 * hạn đúng những gì agent cần để: (1) tạo BILL NHÁP, (2) đọc hàng chờ
 * "AI nhập đơn" (note + ảnh nhân viên upload) để chính agent xử lý, (3)
 * đánh dấu 1 đơn trong hàng chờ đó là đã xử lý. Agent KHÔNG có ngoại lệ để
 * xoá đơn (DELETE vẫn chỉ session admin mới gọi được) và KHÔNG có ngoại lệ
 * cho route gửi thật lên Kango (.../send) — agent chỉ tạo được nháp/đọc dữ
 * liệu, người duyệt vẫn phải tự vào web bấm "Duyệt & Gửi Kango" như đã chốt.
 */
const AGENT_ALLOWED_ROUTES: { method: string; pattern: RegExp }[] = [
  { method: "POST", pattern: /^\/api\/admin\/kango-bills$/ },
  { method: "PATCH", pattern: /^\/api\/admin\/kango-bills\/\d+$/ },
  { method: "GET", pattern: /^\/api\/admin\/kango-bills\/\d+\/images$/ },
  { method: "POST", pattern: /^\/api\/admin\/kango-bills\/\d+\/images$/ },
  { method: "GET", pattern: /^\/api\/admin\/kango-bills\/images\/\d+$/ },
  { method: "GET", pattern: /^\/api\/admin\/kango-bills\/\d+\/face$/ },
  { method: "GET", pattern: /^\/api\/admin\/ai-intake$/ },
  { method: "GET", pattern: /^\/api\/admin\/ai-intake\/\d+\/images$/ },
  { method: "GET", pattern: /^\/api\/admin\/ai-intake\/image\/\d+$/ },
  { method: "PATCH", pattern: /^\/api\/admin\/ai-intake\/\d+$/ },
  { method: "GET", pattern: /^\/api\/admin\/notify\/pending$/ },
  { method: "POST", pattern: /^\/api\/admin\/notify\/ack$/ },
];

function isAgentApiRequest(request: NextRequest): boolean {
  const key = request.headers.get("x-agent-api-key");
  const expected = process.env.AGENT_API_KEY;
  if (!key || !expected) return false;
  const a = Buffer.from(key, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return AGENT_ALLOWED_ROUTES.some(
    (r) => r.method === request.method && r.pattern.test(request.nextUrl.pathname)
  );
}

/**
 * Key CHỈ ĐỌC cho bot Muse (trả lời câu hỏi trong nhóm Zalo nội bộ): tra đơn
 * và công nợ CTV/FWD. Chỉ GET, không tạo/sửa/xoá được gì. Key riêng
 * MUSE_READ_API_KEY (header x-muse-read-key), khác AGENT_API_KEY.
 */
const MUSE_READ_ROUTES: RegExp[] = [
  /^\/api\/admin\/orders$/,
  /^\/api\/admin\/orders\/\d+$/,
  /^\/api\/admin\/orders\/lot$/,
  /^\/api\/admin\/orders\/shipments$/,
  /^\/api\/admin\/ctv$/,
  /^\/api\/admin\/ctv\/payables$/,
  /^\/api\/admin\/ctv\/collections$/,
  /^\/api\/admin\/dashboard\/alerts$/,
  /^\/api\/admin\/dbn$/,
  /^\/api\/admin\/expenses$/,
  /^\/api\/admin\/kango-bills$/,
  /^\/api\/admin\/kango-bills\/\d+$/,
  /^\/api\/admin\/kango-bills\/receivers$/,
  /^\/api\/admin\/order-edit-history$/,
  /^\/api\/admin\/upload-history$/,
  /^\/api\/admin\/office\/status$/,
];

function isMuseReadRequest(request: NextRequest): boolean {
  if (request.method !== "GET") return false;
  const key = request.headers.get("x-muse-read-key");
  const expected = process.env.MUSE_READ_API_KEY;
  if (!key || !expected) return false;
  const a = Buffer.from(key, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return MUSE_READ_ROUTES.some((p) => p.test(request.nextUrl.pathname));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Tên miền tracking trung tính (<slug>.<TRACKING_BASE_DOMAIN>): CHỈ phục vụ trang tra cứu của FWD đó.
  // Mọi đường dẫn khác (web Falco, admin, FWD, blog…) bị chặn để không lộ Falco qua tên miền này.
  const hostSlug = slugFromHost(request.headers.get("host"));
  if (hostSlug !== null) {
    if (pathname.startsWith("/api/t/")) return NextResponse.next();
    const url = request.nextUrl.clone();
    // Tên miền gốc: link kiểu <tên-miền>/<slug> -> /t/<slug>. Subdomain: <slug>.<tên-miền> -> /t/<slug>.
    const first = pathname.split("/").filter(Boolean)[0] ?? "";
    const slug = hostSlug || (/^[a-z0-9-]{1,63}$/.test(first) ? first : "");
    url.pathname = `/t/${slug || "_"}`;
    return NextResponse.rewrite(url);
  }

  // Matcher giờ phủ mọi đường dẫn: web công khai của Falco không cần phiên.
  const isProtected = pathname.startsWith("/admin") || pathname.startsWith("/api/admin") || pathname.startsWith("/fwd") || pathname.startsWith("/api/ctv");
  if (!isProtected) return NextResponse.next();

  // Vùng FWD — cookie/secret RIÊNG với admin, kiểm tra tách biệt hoàn toàn
  // (xem ghi chú trong src/lib/fwd-auth.ts) để 1 phiên không thể dùng thay
  // cho phiên kia dù có đọc nhầm cookie.
  if (pathname.startsWith("/fwd") || pathname.startsWith("/api/ctv")) {
    if (PUBLIC_CTV_PATHS.some((p) => pathname === p)) {
      return NextResponse.next();
    }
    const token = request.cookies.get(CTV_SESSION_COOKIE)?.value;
    const session = token ? await verifyCtvSessionToken(token) : null;
    if (!session) {
      if (pathname.startsWith("/api/ctv")) {
        return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/fwd/login", request.url));
    }
    return NextResponse.next();
  }

  if (PUBLIC_ADMIN_PATHS.some((p) => pathname === p)) {
    return NextResponse.next();
  }

  if (isAgentApiRequest(request) || isMuseReadRequest(request)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Chạy cho mọi đường dẫn (trừ file tĩnh của Next) để nhận ra tên miền tracking; với host của Falco,
  // các đường dẫn ngoài admin/fwd đi thẳng qua (kiểm tra ngay đầu hàm bên dưới).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml).*)"],
};
