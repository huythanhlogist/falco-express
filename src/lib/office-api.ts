// Gọi API proxy /api/admin/office/* (server chuyển tiếp tới webhook n8n).

export type StaleMeta = {
  stale?: boolean;
  staleSince?: string;
};

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; aborted?: boolean };

export async function officeApi<T = Record<string, unknown>>(
  path: string,
  body?: unknown,
  options?: { signal?: AbortSignal },
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`/api/admin/office/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: options?.signal,
    });
    const data = (await res.json().catch(() => ({}))) as T & { ok?: boolean; error?: string };
    if (!res.ok || data.ok === false) {
      return { ok: false, error: data.error ?? `Lỗi ${res.status}` };
    }
    return { ok: true, data };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: "", aborted: true };
    }
    return { ok: false, error: "Không kết nối được máy chủ" };
  }
}

/** Chỉ cho phép liên kết http/https để tránh thực thi giao thức nguy hiểm như javascript:. */
export function safeHttpUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const u = new URL(raw.trim());
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

export type LeadItem = {
  id: number;
  saleAgent: string;
  target: string;
  company: string;
  contact: string;
  sourceUrl: string;
  product: string;
  markets: string;
  score: number;
  reason: string;
  draft: string;
  status: string;
  qaVerdict: string;
  qaNote: string;
  dealStage?: "" | "bao_gia" | "chot_don";
  dealAt?: string;
  dealValue?: number;
  intent?: "" | "tu_choi" | "xin_bang_gia" | "hoi_gia" | "thu_tuc" | "khac";
  channel?: string;
  sendNote?: string;
  createdAt: string;
};

export type LeadsResponse = StaleMeta & {
  status: string;
  counts: { cho_duyet: number; da_duyet: number; loai: number; da_gui: number; giu_tay: number };
  leads: LeadItem[];
};

export type NoteItem = {
  id: number;
  kind: "loi" | "ghi_chu" | "yeu_cau";
  text: string;
  taskCode: string;
  leadId: number | null;
  assignee: "muse" | "claude" | "huy";
  status: "mo" | "dang_xu_ly" | "da_xong";
  resolution: string;
  linkedTask: string;
  createdAt: string;
};

export type AutoError = {
  taskCode: string;
  type: string;
  status: string;
  bot: string;
  reason: string;
  objective: string;
  updatedAt: string;
};

export type NotesResponse = StaleMeta & {
  counts: { mo: number; dang_xu_ly: number; da_xong: number };
  notes: NoteItem[];
  autoErrors: AutoError[];
};

export const KIND_LABEL: Record<NoteItem["kind"], string> = {
  loi: "Lỗi",
  ghi_chu: "Ghi chú",
  yeu_cau: "Yêu cầu",
};

export const ASSIGNEE_LABEL: Record<NoteItem["assignee"], string> = {
  muse: "Muse",
  claude: "Claude",
  huy: "Tôi",
};

export const NOTE_STATUS_LABEL: Record<NoteItem["status"], string> = {
  mo: "Mở",
  dang_xu_ly: "Đang xử lý",
  da_xong: "Đã xong",
};

export const TASK_STATUS_LABEL: Record<string, string> = {
  cho_giao: "Chờ giao",
  dang_lam: "Đang làm",
  cho_nap: "Chờ nạp",
  done: "Xong",
  blocked: "Bị chặn",
  failed: "Lỗi",
  huy: "Đã hủy",
};

const VN_TZ = "Asia/Ho_Chi_Minh";

export function fmtTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("vi-VN", {
    timeZone: VN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  });
}

export function fmtDateVn(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", { timeZone: VN_TZ });
}

export function fmtClockVn(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("vi-VN", { timeZone: VN_TZ });
}

// Số di động Việt Nam đầu tiên tìm thấy trong ô liên hệ (Zalo cần số điện thoại). Khớp luật của n8n.
export function phoneOf(contact: string): string {
  const re = /(?:\+?84|0)[\s.()\-]*(?:\d[\s.()\-]*){8,10}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(contact || "")) !== null) {
    let d = m[0].replace(/\D/g, "");
    if (d.startsWith("84")) d = "0" + d.slice(2);
    if (/^0(3|5|7|8|9)\d{8}$/.test(d)) return d;
  }
  return "";
}

export type ZaloResponse = StaleMeta & {
  enabled: boolean;
  bridge: {
    loggedIn: boolean;
    account: string;
    sentToday: number;
    dailyLimit: number;
    canSendNow: boolean;
    reason: string;
  } | null;
  counts: { ready: number; noPhone: number; duplicate: number; sent: number; replied: number; failed: number };
  approved: {
    id: number;
    company: string;
    contact: string;
    phone: string;
    score: number;
    saleAgent: string;
    draft: string;
    hasPhone: boolean;
    duplicate: boolean;
  }[];
  sent: {
    id: number;
    company: string;
    phone: string;
    status: "da_gui" | "da_phan_hoi" | "gui_loi";
    sentAt: string | null;
    note: string;
    replyText: string;
    repliedAt: string | null;
    draft: string;
    saleAgent: string;
  }[];
};

export type KnowledgeItem = {
  id: number;
  area: string;
  kind: string;
  title: string;
  content: string;
  sourceUrl: string;
  status: "de_xuat" | "da_duyet" | "loai";
  addedBy: string;
  note: string;
  createdAt: string;
};

export type KnowledgeResponse = StaleMeta & {
  agents: { code: string; name: string; role: string }[];
  counts: { de_xuat: number; da_duyet: number; loai: number };
  items: KnowledgeItem[];
};

export const KNOWLEDGE_KIND_LABEL: Record<string, string> = {
  chan_dung: "Chân dung khách",
  tieu_chi_lead: "Tiêu chí lead",
  khach_mau: "Khách mẫu",
  kenh_tim: "Kênh tìm",
  tu_khoa: "Từ khóa",
  cau_mau: "Câu mẫu",
  tu_cam: "Từ cấm",
  faq: "Hỏi đáp",
  doi_thu: "Đối thủ",
  bai_hoc: "Bài học",
  khac: "Khác",
};

export type OutreachMessage = {
  id: number;
  autoReply?: boolean;
  company: string;
  saleAgent: string;
  channel: string;
  status: "da_gui" | "da_phan_hoi" | "gui_loi" | string;
  sentAt: string | null;
  draft: string;
  note: string;
  replyText: string;
  repliedAt: string | null;
  score: number;
  contact: string;
  phone: string;
};

export type OutreachCounts = { sent: number; replied: number; failed: number };

export type OutreachResponse = StaleMeta & {
  generatedAt: string;
  total: OutreachCounts;
  today: OutreachCounts;
  replyRate: number;
  dailyTarget: number;
  autoApproveScore?: number;
  funnel: { leads: number; pending: number; approved: number; sent: number; replied: number; rejected: number; failed: number };
  systems: {
    zalo: { loggedIn: boolean | null; sentToday: number; dailyLimit: number };
    whatsapp: { status: string; account: string };
  };
  pending: number;
  approved: number;
  byChannel: ({ key: string } & OutreachCounts)[];
  bySale: ({ key: string } & OutreachCounts)[];
  byDay: ({ day: string } & OutreachCounts)[];
  messages: OutreachMessage[];
};

export const CHANNEL_LABEL: Record<string, string> = {
  zalo: "Zalo",
  whatsapp: "WhatsApp",
  email: "Email",
  facebook: "Facebook",
};

export type KpiBucket = {
  tasks: number;
  search: number;
  learn: number;
  strategy: number;
  done: number;
  failed: number;
  minutes: number;
  hours: number;
  avgMinutes: number;
  found: number;
  passed: number;
  passRate: number;
  leads: number;
  approved: number;
  sent: number;
  replied: number;
  rejected: number;
  quoted: number;
  won: number;
};

export type KpiResponse = StaleMeta & {
  generatedAt: string;
  days: string[];
  logStartsAt: string | null;
  deals?: { sent: number; replied?: number; interested?: number; quoted: number; won: number; value?: number; pending?: number };
  totals: { today: KpiBucket; week: KpiBucket };
  sales: { name: string; code: string; today: KpiBucket; week: KpiBucket; days: (KpiBucket & { day: string })[] }[];
};

export type TrafficLight = "green" | "yellow" | "red";

export type FbGroupStatus = "can_vao" | "da_vao" | "cong_khai" | "bo";

export type FbGroupItem = {
  id: number;
  name: string;
  url: string;
  niche: string;
  sale: string;
  privacy: "cong_khai" | "kin" | "chua_ro";
  members: string;
  quality: "tot" | "vua" | "rac" | "chua_doc";
  leads: number;
  status: FbGroupStatus;
  joined_videomuse: boolean;
  joined_musehuythanh: boolean;
  note: string;
};

export type DashboardMachine = {
  bot: string;
  account: string;
  online: boolean;
  lastSeen: string | null;
  doneToday: number;
  failedToday: number;
  status: TrafficLight;
};

export type DashboardSale = {
  code: string;
  name: string;
  area: string;
  niche: string;
  role: string;
  status: TrafficLight;
  statusReason: string;
  runsToday: number;
  leadsToday: number;
  passRate10: number;
  doing: string;
  doingSince: string | null;
  spark7: { day: string; runs: number; leads: number }[];
};

export type DashboardScout = {
  name: string;
  runsToday: number;
  sourcesAddedToday: number;
  status: TrafficLight;
  doing: string;
};

export type DashboardFunnelBucket = {
  candidates: number;
  passed: number;
  approved: number;
  sent: number;
  replied: number;
  quoted: number;
  won: number;
  wonKg: number;
};

export type DashboardTodoItem = {
  kind: "approve_leads" | "fix_machine" | "join_group" | "error";
  text: string;
  link: string;
};

export type DashboardResponse = StaleMeta & {
  ok?: boolean;
  generatedAt: string;
  target: { leadsPerDay: number };
  health: {
    status: TrafficLight;
    runsToday: number;
    leadsToday: number;
    candidatesToday: number;
    machines: DashboardMachine[];
    headline: string;
  };
  org: {
    sales: DashboardSale[];
    scout: DashboardScout;
  };
  funnel: {
    today: DashboardFunnelBucket;
    week: DashboardFunnelBucket;
    bottleneck: { stage: string; count: number; olderThanDays: number } | null;
  };
  strategy: {
    budget: { window: number; H_D: number; X: number; E: number; R: number; status: TrafficLight };
    sourceMix: { facebook: number; other: number; status: TrafficLight };
    sources: { fbGroups: number; producing: number; addedToday: number };
  };
  todo: DashboardTodoItem[];
  groups: FbGroupItem[];
};
