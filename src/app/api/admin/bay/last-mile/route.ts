import type mysql from "mysql2/promise";
import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth";
import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export type BayDhlStatus = {
  statusCode: string; // delivered | transit | pre-transit | failure | not_found | unknown
  statusText: string | null;
  /** Giờ địa phương DHL dạng "YYYY-MM-DD HH:mm" (giao xong → giờ giao, chưa → sự kiện mới nhất). */
  at: string | null;
};

/** epoch đã lưu từ chuỗi giờ địa phương DHL (đọc như UTC, xem parseDhlTimestampMs) → giờ đồng hồ địa phương. */
function wall(ms: number | string | null): string | null {
  const n = ms === null ? NaN : Number(ms);
  return Number.isFinite(n) ? new Date(n).toISOString().slice(0, 16).replace("T", " ") : null;
}

// GET ?refs=2410-0887,... → { "2410-0887": { statusCode, statusText, at } } — trạng thái DHL chặng cuối
// (cron /api/cron/refresh-last-mile) của các đơn FEB… theo mã vận đơn Bay (orders.awb).
export async function GET(request: Request) {
  const session = await getCurrentAdminSession();
  if (!session) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  const refs = [
    ...new Set(
      (new URL(request.url).searchParams.get("refs") ?? "")
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)
    ),
  ].slice(0, 100);
  if (!refs.length) return NextResponse.json({});

  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT o.awb, lm.status_code, lm.status_text, lm.delivered_at, lm.last_event_at
     FROM orders o
     JOIN order_last_mile_tracking lm ON lm.order_id = o.id AND lm.carrier = 'DHL'
     WHERE o.falco_code LIKE 'FEB%' AND o.awb IN (${refs.map(() => "?").join(", ")})
     ORDER BY lm.fetched_at ASC`,
    refs
  );
  const map: Record<string, BayDhlStatus> = {};
  for (const r of rows) {
    map[r.awb] = {
      statusCode: r.status_code,
      statusText: r.status_text,
      at: wall(r.delivered_at ?? r.last_event_at),
    };
  }
  return NextResponse.json(map);
}
