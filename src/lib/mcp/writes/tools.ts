import type mysql from "mysql2/promise";
import { z } from "zod";
import { dismissAlert, statusKey, undismissAlert } from "@/lib/alert-dismissals";
import { getAttentionAlerts } from "@/lib/dashboard";
import { findOrderByFalcoCode, getPool, markTrackingCacheError, type OrderRecord } from "@/lib/db";
import { fetchTrackingFor, saveKangoToCache } from "@/lib/tracking-cache";
import type { WriteTool } from "@/lib/mcp/types";

const ORDER_CODE_RE = /^[A-Za-z0-9-]{4,32}$/;
const NOTIFY_KIND_RE = /^[a-z0-9_]{2,32}$/;
const RESEND_MIN_AGE_MS = 30 * 60 * 1000;
const CRON_FETCH_TIMEOUT_MS = 10_000;

const orderCodeSchema = z
  .string()
  .trim()
  .regex(ORDER_CODE_RE, "Mã đơn không hợp lệ (chỉ gồm chữ, số, '-', dài 4–32 ký tự)");

const notifyKindSchema = z
  .string()
  .trim()
  .regex(NOTIFY_KIND_RE, "Loại thông báo không hợp lệ (chỉ gồm chữ thường, số, '_', dài 2–32 ký tự)");

function normalizeOrderCode(raw: unknown): string {
  const code = String(raw ?? "").trim().toUpperCase();
  if (!ORDER_CODE_RE.test(code)) {
    throw new Error("Mã đơn không hợp lệ (chỉ gồm chữ, số, '-', dài 4–32 ký tự)");
  }
  return code;
}

function normalizeNotifyKind(raw: unknown): string {
  const kind = String(raw ?? "").trim();
  if (!NOTIFY_KIND_RE.test(kind)) {
    throw new Error("Loại thông báo (kind) không hợp lệ (chỉ gồm chữ thường, số, '_', dài 2–32 ký tự)");
  }
  return kind;
}

function getSiteUrl(): string {
  return (process.env.FALCO_MCP_SITE_URL?.trim() || "https://falcoexpress.com").replace(/\/+$/, "");
}

function formatAge(ageMs: number | null): string {
  if (ageMs === null || !Number.isFinite(ageMs)) return "chưa có dữ liệu cache";
  const clamped = Math.max(0, ageMs);
  const totalMinutes = Math.floor(clamped / 60_000);
  if (totalMinutes < 1) return "vừa mới cập nhật";
  if (totalMinutes < 60) return `${totalMinutes} phút trước`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours < 24) return mins > 0 ? `${hours} giờ ${mins} phút trước` : `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} ngày ${remHours} giờ trước` : `${days} ngày trước`;
}

function formatDbDateTime(value: Date | string | null | undefined): string | null {
  if (value == null) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

type TrackingCacheRow = {
  shipment_status: string;
  current_status: string | null;
  fetched_at: number;
  last_error: string | null;
};

async function loadTrackingCacheRow(orderId: number): Promise<TrackingCacheRow | null> {
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT shipment_status, current_status, fetched_at, last_error
     FROM order_tracking_cache
     WHERE order_id = ?
     LIMIT 1`,
    [orderId]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    shipment_status: String(row.shipment_status),
    current_status: row.current_status != null ? String(row.current_status) : null,
    fetched_at: Number(row.fetched_at),
    last_error: row.last_error != null ? String(row.last_error) : null,
  };
}

async function requireOrderForTrackingRefresh(code: string): Promise<{
  order: OrderRecord;
  cache: TrackingCacheRow | null;
}> {
  const order = await findOrderByFalcoCode(code);
  if (!order) {
    throw new Error(`Không tìm thấy đơn ${code}`);
  }
  if (order.review_status === "rejected") {
    throw new Error(`Đơn ${code} đã bị từ chối (rejected), không làm mới tracking`);
  }
  if (!order.awb || !order.awb.trim()) {
    throw new Error(`Đơn ${code} chưa có mã vận đơn (AWB)`);
  }
  const cache = await loadTrackingCacheRow(order.id);
  if (cache && (cache.shipment_status === "delivered" || cache.shipment_status === "returned")) {
    throw new Error(`Đơn ${code} đã ở trạng thái cuối (${cache.shipment_status}), không cần làm mới`);
  }
  return { order, cache };
}

async function getMaxFetchedAt(table: "order_tracking_cache" | "order_last_mile_tracking"): Promise<number | null> {
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT MAX(fetched_at) AS max_fetched_at FROM ${table}`
  );
  const raw = rows[0]?.max_fetched_at;
  return raw != null ? Number(raw) : null;
}

async function triggerCronEndpoint(path: string, label: string): Promise<{ httpStatus: number }> {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    throw new Error("Thiếu biến môi trường CRON_SECRET");
  }
  const url = `${getSiteUrl()}${path}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "x-cron-secret": secret },
    signal: AbortSignal.timeout(CRON_FETCH_TIMEOUT_MS),
  });
  if (res.status === 409) {
    throw new Error("Đang có lượt làm mới khác chạy");
  }
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`Kích hoạt ${label} thất bại (HTTP ${res.status})`);
  }
  return { httpStatus: res.status };
}

type NotifyEventRow = {
  id: number;
  kind: string;
  event_at: Date | string | null;
  created_at: Date | string;
  notified_at: Date | string | null;
  event_at_ms: number | null;
  created_at_ms: number | null;
};

async function requireResendableNotification(
  code: string,
  kind: string
): Promise<{ order: OrderRecord; event: NotifyEventRow; oldNotifiedAt: string }> {
  const order = await findOrderByFalcoCode(code);
  if (!order) {
    throw new Error(`Không tìm thấy đơn ${code}`);
  }
  // Dùng UNIX_TIMESTAMP(col)*1000 cho cột DATETIME để so tuổi thô với Date.now()
  const [rows] = await getPool().query<mysql.RowDataPacket[]>(
    `SELECT id, kind, event_at, created_at, notified_at,
            UNIX_TIMESTAMP(event_at) * 1000 AS event_at_ms,
            UNIX_TIMESTAMP(created_at) * 1000 AS created_at_ms
     FROM shipment_notify_events
     WHERE order_id = ? AND kind = ?
     LIMIT 1`,
    [order.id, kind]
  );
  const row = rows[0];
  if (!row) {
    throw new Error(`Không tìm thấy sự kiện thông báo '${kind}' cho đơn ${code}`);
  }
  const oldNotifiedAt = formatDbDateTime(row.notified_at as Date | string | null);
  if (!oldNotifiedAt) {
    throw new Error(`Sự kiện '${kind}' của đơn ${code} chưa từng được gửi (đang chờ gửi sẵn)`);
  }

  // Ghi chú: đồng hồ MySQL có thể lệch ~7h so với Node → chấp nhận so sánh thô, chỉ chặn khi tuổi dương < 30 phút
  const eventAtMs = row.event_at_ms != null ? Number(row.event_at_ms) : null;
  const createdAtMs = row.created_at_ms != null ? Number(row.created_at_ms) : null;
  const refMs = eventAtMs ?? createdAtMs;
  if (refMs !== null && Number.isFinite(refMs)) {
    const ageMs = Date.now() - refMs;
    if (ageMs >= 0 && ageMs < RESEND_MIN_AGE_MS) {
      throw new Error("Sự kiện thông báo mới tạo dưới 30 phút, chưa cho phép gửi lại");
    }
  }

  return {
    order,
    event: {
      id: Number(row.id),
      kind: String(row.kind),
      event_at: (row.event_at as Date | string | null) ?? null,
      created_at: row.created_at as Date | string,
      notified_at: row.notified_at as Date | string | null,
      event_at_ms: eventAtMs,
      created_at_ms: createdAtMs,
    },
    oldNotifiedAt,
  };
}

/** 6 tool GHI hẹp cho MCP Falco (không xóa dữ liệu, không sửa giá/kế toán/bill Kango, không PII). */
export const WRITE_TOOLS: WriteTool[] = [
  // a. Làm mới cache tracking cho 1 đơn
  {
    name: "retry_tracking_refresh",
    description: "Làm mới cache tracking từ Kango cho đúng 1 đơn hàng.",
    input: { order_code: orderCodeSchema },
    maxPerHour: 10,
    async preview(args) {
      const code = normalizeOrderCode(args.order_code);
      const { order, cache } = await requireOrderForTrackingRefresh(code);
      const ageMs = cache ? Math.max(0, Date.now() - cache.fetched_at) : null;
      const ageText = formatAge(ageMs);
      const lastError = cache?.last_error ?? null;
      const errNote = lastError ? `, lỗi gần nhất: ${lastError}` : "";

      return {
        summary: `Sẽ gọi Kango để làm mới tracking cho đơn ${code} (cache: ${ageText}${errNote}).`,
        details: {
          order_code: code,
          awb: order.awb,
          shipment_status: cache?.shipment_status ?? null,
          current_status: cache?.current_status ?? null,
          cache_age_minutes: ageMs != null ? Math.round(ageMs / 60_000) : null,
          cache_age_text: ageText,
          last_error: lastError,
        },
        before: {
          shipment_status: cache?.shipment_status ?? null,
          current_status: cache?.current_status ?? null,
          fetched_at: cache?.fetched_at ?? null,
          last_error: lastError,
        },
      };
    },
    async execute(args) {
      const code = normalizeOrderCode(args.order_code);
      const { order, cache } = await requireOrderForTrackingRefresh(code);
      const before = {
        shipment_status: cache?.shipment_status ?? null,
        current_status: cache?.current_status ?? null,
        fetched_at: cache?.fetched_at ?? null,
        last_error: cache?.last_error ?? null,
      };

      try {
        const { kango, status } = await fetchTrackingFor(order);
        if (!kango) {
          throw new Error("Không nhận được dữ liệu tracking từ nguồn");
        }
        await saveKangoToCache(order, kango, status);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        try {
          await markTrackingCacheError(order.id, msg);
        } catch {
          // Không để lỗi ghi last_error che mất lỗi gốc
        }
        throw new Error(`Làm mới tracking đơn ${code} thất bại: ${msg}`);
      }

      const updated = await loadTrackingCacheRow(order.id);
      const after = {
        shipment_status: updated?.shipment_status ?? null,
        current_status: updated?.current_status ?? null,
      };
      const statusLabel = updated?.current_status
        ? `${updated.shipment_status} — ${updated.current_status}`
        : (updated?.shipment_status ?? "chưa rõ");

      return {
        summary: `Đã làm mới tracking cho đơn ${code}: ${statusLabel}.`,
        before,
        after,
      };
    },
  },

  // b. Kích hoạt cron làm mới tracking hàng loạt
  {
    name: "trigger_tracking_cron",
    description: "Kích hoạt cron làm mới cache tracking hàng loạt (/api/cron/refresh-tracking).",
    input: {},
    maxPerHour: 2,
    async preview() {
      if (!process.env.CRON_SECRET?.trim()) {
        throw new Error("Thiếu biến môi trường CRON_SECRET");
      }
      const maxFetchedAt = await getMaxFetchedAt("order_tracking_cache");
      const ageMs = maxFetchedAt != null ? Math.max(0, Date.now() - maxFetchedAt) : null;
      const ageText = formatAge(ageMs);

      return {
        summary: `Sẽ kích hoạt cron làm mới tracking (/api/cron/refresh-tracking). Bản cache mới nhất: ${ageText}.`,
        details: {
          endpoint: "/api/cron/refresh-tracking",
          latest_cache_fetched_at: maxFetchedAt,
          latest_cache_age_minutes: ageMs != null ? Math.round(ageMs / 60_000) : null,
          latest_cache_age_text: ageText,
        },
        before: { latest_cache_fetched_at: maxFetchedAt },
      };
    },
    async execute() {
      const maxFetchedAt = await getMaxFetchedAt("order_tracking_cache");
      const { httpStatus } = await triggerCronEndpoint("/api/cron/refresh-tracking", "cron tracking");
      return {
        summary: `Đã bắt đầu lượt làm mới tracking (HTTP ${httpStatus}).`,
        before: { latest_cache_fetched_at: maxFetchedAt },
        after: { triggered: true, http_status: httpStatus },
      };
    },
  },

  // c. Kích hoạt cron làm mới chặng cuối (DHL / last-mile)
  {
    name: "trigger_last_mile_cron",
    description: "Kích hoạt cron làm mới tracking chặng cuối (/api/cron/refresh-last-mile).",
    input: {},
    maxPerHour: 2,
    async preview() {
      if (!process.env.CRON_SECRET?.trim()) {
        throw new Error("Thiếu biến môi trường CRON_SECRET");
      }
      const maxFetchedAt = await getMaxFetchedAt("order_last_mile_tracking");
      const ageMs = maxFetchedAt != null ? Math.max(0, Date.now() - maxFetchedAt) : null;
      const ageText = formatAge(ageMs);

      return {
        summary: `Sẽ kích hoạt cron làm mới chặng cuối (/api/cron/refresh-last-mile). Bản cache mới nhất: ${ageText}.`,
        details: {
          endpoint: "/api/cron/refresh-last-mile?background=1&maxCalls=10",
          latest_cache_fetched_at: maxFetchedAt,
          latest_cache_age_minutes: ageMs != null ? Math.round(ageMs / 60_000) : null,
          latest_cache_age_text: ageText,
        },
        before: { latest_cache_fetched_at: maxFetchedAt },
      };
    },
    async execute() {
      const maxFetchedAt = await getMaxFetchedAt("order_last_mile_tracking");
      const { httpStatus } = await triggerCronEndpoint(
        "/api/cron/refresh-last-mile?background=1&maxCalls=10",
        "cron chặng cuối"
      );
      return {
        summary: `Đã bắt đầu lượt làm mới chặng cuối (HTTP ${httpStatus}).`,
        before: { latest_cache_fetched_at: maxFetchedAt },
        after: { triggered: true, http_status: httpStatus },
      };
    },
  },

  // d. Ẩn cảnh báo "Cần chú ý" cho 1 đơn đã xử lý
  {
    name: "dismiss_alert",
    description: "Ẩn cảnh báo 'Cần chú ý' cho 1 đơn đã xử lý (tự hiện lại nếu trạng thái đổi).",
    input: { order_code: orderCodeSchema },
    maxPerHour: 20,
    async preview(args) {
      const code = normalizeOrderCode(args.order_code);
      const order = await findOrderByFalcoCode(code);
      if (!order) {
        throw new Error(`Không tìm thấy đơn ${code}`);
      }
      const alerts = await getAttentionAlerts(500);
      const item = alerts.items.find((a) => a.falcoCode.trim().toUpperCase() === code);
      if (!item) {
        throw new Error("Đơn này không có trong Cần chú ý");
      }

      return {
        summary: `Sẽ ẩn cảnh báo 'Cần chú ý' cho đơn ${code} (lý do: ${item.reason}, trạng thái: ${item.shipmentStatus ?? "chưa có"}).`,
        details: {
          order_code: code,
          reason: item.reason,
          shipment_status: item.shipmentStatus ?? null,
          status_key: statusKey(item.shipmentStatus),
        },
        before: { dismissed: false },
      };
    },
    async execute(args) {
      const code = normalizeOrderCode(args.order_code);
      const order = await findOrderByFalcoCode(code);
      if (!order) {
        throw new Error(`Không tìm thấy đơn ${code}`);
      }
      const alerts = await getAttentionAlerts(500);
      const item = alerts.items.find((a) => a.falcoCode.trim().toUpperCase() === code);
      if (!item) {
        throw new Error("Đơn này không có trong Cần chú ý");
      }

      await dismissAlert(order.id, item.shipmentStatus ?? null, "duet");
      return {
        summary: `Đã ẩn cảnh báo 'Cần chú ý' cho đơn ${code}.`,
        before: { dismissed: false },
        after: { dismissed: true },
      };
    },
  },

  // e. Hiện lại cảnh báo "Cần chú ý" đã ẩn
  {
    name: "restore_alert",
    description: "Hiện lại cảnh báo 'Cần chú ý' đã ẩn trước đó cho 1 đơn hàng.",
    input: { order_code: orderCodeSchema },
    maxPerHour: 20,
    async preview(args) {
      const code = normalizeOrderCode(args.order_code);
      const order = await findOrderByFalcoCode(code);
      if (!order) {
        throw new Error(`Không tìm thấy đơn ${code}`);
      }
      return {
        summary: `Sẽ bỏ ẩn (khôi phục) cảnh báo 'Cần chú ý' cho đơn ${code}.`,
        details: { order_code: code },
        before: { dismissed: true },
      };
    },
    async execute(args) {
      const code = normalizeOrderCode(args.order_code);
      const order = await findOrderByFalcoCode(code);
      if (!order) {
        throw new Error(`Không tìm thấy đơn ${code}`);
      }
      await undismissAlert(order.id);
      return {
        summary: `Đã khôi phục cảnh báo 'Cần chú ý' cho đơn ${code}.`,
        before: { dismissed: true },
        after: { dismissed: false },
      };
    },
  },

  // f. Đặt lại thông báo để n8n gửi lại ở lượt kế
  {
    name: "resend_notification",
    description: "Đặt lại 1 sự kiện thông báo đã gửi để hệ thống gửi lại ở lượt kế (có cooldown 6 giờ).",
    input: {
      order_code: orderCodeSchema,
      kind: notifyKindSchema,
    },
    maxPerHour: 5,
    cooldownHours: 6,
    cooldownKey: (args) => `${normalizeOrderCode(args.order_code)}:${normalizeNotifyKind(args.kind)}`,
    async preview(args) {
      const code = normalizeOrderCode(args.order_code);
      const kind = normalizeNotifyKind(args.kind);
      const { oldNotifiedAt } = await requireResendableNotification(code, kind);

      return {
        summary: `Sẽ đặt lại thông báo '${kind}' cho đơn ${code} để gửi lại ở lượt kế. Cảnh báo: khách sẽ nhận lại tin này.`,
        details: {
          order_code: code,
          kind,
          previous_notified_at: oldNotifiedAt,
          warning: "Khách sẽ nhận lại tin này (không thể thu hồi sau khi gửi)",
        },
        before: { notified_at: oldNotifiedAt },
      };
    },
    async execute(args) {
      const code = normalizeOrderCode(args.order_code);
      const kind = normalizeNotifyKind(args.kind);
      const { order, oldNotifiedAt } = await requireResendableNotification(code, kind);

      const [res] = await getPool().query<mysql.ResultSetHeader>(
        `UPDATE shipment_notify_events
         SET notified_at = NULL
         WHERE order_id = ? AND kind = ?
         LIMIT 1`,
        [order.id, kind]
      );
      if (res.affectedRows !== 1) {
        throw new Error(`Không đặt lại được sự kiện thông báo '${kind}' cho đơn ${code}`);
      }

      return {
        summary: `Đã đặt lại thông báo '${kind}' cho đơn ${code}; hệ thống sẽ gửi lại ở lượt kế.`,
        before: { notified_at: oldNotifiedAt },
        after: { notified_at: null },
      };
    },
  },
];
