import { NextResponse } from "next/server";
import { listShipmentBoard, type ShipmentBoardState } from "@/lib/shipment-notify";

const STATES: ShipmentBoardState[] = [
  "delivered",
  "out_for_delivery",
  "pickup_ready",
  "last_mile",
  "customs_released",
  "in_transit",
  "returned",
];

// GET ?state=<trạng thái>&date=YYYY-MM-DD → đơn 60 ngày theo trạng thái vận chuyển hiện tại (chỉ đọc).
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const stateRaw = sp.get("state") ?? "";
  const dateRaw = sp.get("date") ?? "";
  const state = STATES.includes(stateRaw as ShipmentBoardState) ? (stateRaw as ShipmentBoardState) : undefined;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : undefined;
  try {
    return NextResponse.json(await listShipmentBoard({ state, date }));
  } catch (err) {
    console.error("[orders/shipments]", err);
    return NextResponse.json({ error: "Không tra được trạng thái vận chuyển" }, { status: 500 });
  }
}
