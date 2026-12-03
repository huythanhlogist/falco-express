import type mysql from "mysql2/promise";
import { getPool } from "./db";
import type { DhlTrackingData } from "./dhl-tracking";
import type { KangoTrackingEvent, KangoTrackingResponse } from "./kango";
import { shipmentStatusLabel, type ShipmentStatus } from "./shipment-status";

/**
 * Đơn FEB… (BayOnline) không có hành trình chặng cuối: Bay dừng ở "Đã giao cho hãng vận chuyển nội địa".
 * Cron /api/cron/refresh-last-mile tra mã DHL và lưu vào order_last_mile_tracking; ở đây ghép các sự kiện
 * đó vào hành trình (dạng Kango) của đơn FEB để trang tra cứu, chi tiết CTV, trạng thái và tin Zalo
 * đều thấy được chặng cuối. Chỉ đọc DB, KHÔNG gọi DHL (hạn mức 250 lượt/ngày do cron lo).
 *
 * Giờ sự kiện ghi theo GIỜ ĐỊA PHƯƠNG của DHL (giống Kango), vì tin Zalo quy đổi giờ hãng chặng cuối
 * sang giờ VN bằng correctCarrierLocalTime (src/lib/carrier-time.ts).
 */

export function isFebCode(falcoCode: string): boolean {
  return falcoCode.toUpperCase().startsWith("FEB");
}

/** "2026-11-26T14:30:00+01:00" → "2026-11-26 14:30:00" (giữ giờ đồng hồ địa phương). */
function dhlWallTime(ts: string | null): string {
  if (!ts) return "";
  const m = ts.trim().match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::(\d{2}))?)?/);
  if (!m) return "";
  return `${m[1]} ${m[2] ?? "00:00"}:${m[3] ?? "00"}`;
}

async function loadDhlData(orderId: number): Promise<DhlTrackingData[]> {
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT payload FROM order_last_mile_tracking
     WHERE order_id = ? AND carrier = 'DHL' AND payload IS NOT NULL`,
    [orderId]
  );
  const out: DhlTrackingData[] = [];
  for (const r of rows) {
    try {
      const raw = r.payload;
      const data = (typeof raw === "string" ? JSON.parse(raw) : raw) as DhlTrackingData;
      if (data && Array.isArray(data.events)) out.push(data);
    } catch {
      // payload hỏng → bỏ qua, lượt cron sau ghi lại
    }
  }
  return out;
}

/**
 * Ghép sự kiện DHL đã lưu vào hành trình đơn FEB. Trả về bản mới (không sửa `kango` gốc).
 * Trạng thái: DHL báo đã giao → "delivered"; DHL đã có sự kiện vận chuyển → ít nhất "last_mile".
 */
export async function mergeDhlIntoFeb(
  orderId: number,
  kango: KangoTrackingResponse,
  status: ShipmentStatus | undefined
): Promise<{ kango: KangoTrackingResponse; status: ShipmentStatus | undefined }> {
  const dhl = await loadDhlData(orderId);
  if (dhl.length === 0) return { kango, status };

  const seen = new Set(kango.trackings.map((e) => `${e.time}|${e.title}`));
  const added: KangoTrackingEvent[] = [];
  for (const d of dhl) {
    for (const ev of d.events) {
      if (!ev.description) continue;
      const item = { time: dhlWallTime(ev.timestamp), location: ev.location, title: ev.description };
      const key = `${item.time}|${item.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      added.push(item);
    }
  }
  // Sự kiện DHL luôn sau lúc Bay bàn giao hàng → đặt lên đầu (mới → cũ).
  added.sort((a, b) => b.time.localeCompare(a.time));

  const delivered = dhl.some((d) => d.statusCode === "delivered" || !!d.deliveredAt);
  const inTransit = dhl.some((d) => d.statusCode === "transit" || d.statusCode === "failure");
  let next = status;
  if (status !== "returned") {
    if (delivered) next = "delivered";
    else if (inTransit && status !== "delivered") next = "last_mile";
  }

  return {
    kango: {
      ...kango,
      trackings: [...added, ...kango.trackings],
      shipment_information: {
        ...kango.shipment_information,
        order_numbers: kango.shipment_information.order_numbers.map((p, i) =>
          i === 0 && next === "delivered" && status !== "delivered"
            ? { ...p, status: shipmentStatusLabel("delivered"), status_class: "delivered" }
            : p
        ),
      },
    },
    status: next,
  };
}
