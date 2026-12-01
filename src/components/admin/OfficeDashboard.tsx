"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fmtClockVn,
  fmtTime,
  officeApi,
  safeHttpUrl,
  type DashboardFunnelBucket,
  type DashboardMachine,
  type DashboardResponse,
  type DashboardSale,
  type FbGroupItem,
  type FbGroupStatus,
  type TrafficLight,
} from "@/lib/office-api";

type Range = "today" | "week";
type GroupStatusFilter = "all" | FbGroupStatus;
type FbGroupField = "joined_videomuse" | "joined_musehuythanh" | "status";

type LightTone = {
  dot: string;
  ring: string;
  badge: string;
  border: string;
  bar: string;
  label: string;
};

const LIGHT_TONES: Record<TrafficLight, LightTone> = {
  green: {
    dot: "bg-emerald-500",
    ring: "ring-emerald-200",
    badge: "bg-emerald-100 text-emerald-800",
    border: "border-emerald-200",
    bar: "bg-emerald-500",
    label: "Ổn định",
  },
  yellow: {
    dot: "bg-amber-400",
    ring: "ring-amber-200",
    badge: "bg-amber-100 text-amber-800",
    border: "border-amber-200",
    bar: "bg-amber-400",
    label: "Cần chú ý",
  },
  red: {
    dot: "bg-red-500",
    ring: "ring-red-200",
    badge: "bg-red-100 text-red-800",
    border: "border-red-200",
    bar: "bg-red-500",
    label: "Báo động",
  },
};

function toneOf(status: TrafficLight | string | undefined): LightTone {
  if (status === "green" || status === "yellow" || status === "red") {
    return LIGHT_TONES[status];
  }
  return {
    dot: "bg-slate-400",
    ring: "ring-slate-200",
    badge: "bg-slate-100 text-slate-700",
    border: "border-slate-200",
    bar: "bg-slate-400",
    label: "Chưa rõ",
  };
}

const GROUP_STATUS_LABEL: Record<FbGroupStatus, string> = {
  can_vao: "Cần vào",
  da_vao: "Đã vào",
  cong_khai: "Công khai",
  bo: "Bỏ",
};

const GROUP_STATUS_OPTIONS: FbGroupStatus[] = ["can_vao", "da_vao", "cong_khai", "bo"];

const NICHE_LABEL: Record<string, string> = {
  moi_si_quan_ao_vn: "Mối sỉ quần áo VN",
  nguoi_gom_order: "Người gom order",
  shop_viet_eu: "Shop Việt ở EU",
  vat_tu_nail_vn: "Vật tư nail VN",
};

function labelNiche(niche: string): string {
  return NICHE_LABEL[niche] ?? (niche || "Chưa phân ngách");
}

const QUALITY_META: Record<FbGroupItem["quality"], { label: string; cls: string }> = {
  tot: { label: "Tốt", cls: "bg-emerald-100 text-emerald-800" },
  vua: { label: "Vừa", cls: "bg-amber-100 text-amber-800" },
  rac: { label: "Rác", cls: "bg-red-100 text-red-700" },
  chua_doc: { label: "Chưa đọc", cls: "bg-slate-100 text-slate-600" },
};

const PRIVACY_LABEL: Record<FbGroupItem["privacy"], string> = {
  kin: "🔒 Kín",
  cong_khai: "🌐 Công khai",
  chua_ro: "? Chưa rõ",
};

const TODO_KIND_META: Record<string, { label: string; cls: string }> = {
  approve_leads: { label: "Duyệt lead", cls: "bg-amber-100 text-amber-800" },
  fix_machine: { label: "Máy Muse", cls: "bg-red-100 text-red-800" },
  join_group: { label: "Vào nhóm", cls: "bg-sky-100 text-sky-800" },
  error: { label: "Lỗi", cls: "bg-red-100 text-red-800" },
};

const ACCOUNT_ORDER = ["videomuse", "musehuythanh"];

const BOTTLENECK_ALIAS: Record<string, string> = {
  cho_sale: "passed",
  cho_duyet: "passed",
  da_duyet: "approved",
  da_gui: "sent",
  da_phan_hoi: "replied",
  quote: "quoted",
};

function normalizeBottleneckStage(stage: string | undefined): string {
  if (!stage) return "";
  return BOTTLENECK_ALIAS[stage] ?? stage;
}

function pctFromRatio(ratio: number | null | undefined): number {
  if (typeof ratio !== "number" || !Number.isFinite(ratio)) return 0;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

function fmtMinutesAgo(iso: string | null | undefined, nowMs: number): string {
  if (!iso) return "chưa thấy";
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "không rõ";
  const ref = nowMs > 0 ? nowMs : ts;
  const diffMin = Math.max(0, Math.floor((ref - ts) / 60_000));
  if (diffMin < 1) return "0 phút trước";
  if (diffMin < 60) return `${diffMin} phút trước`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.floor(hours / 24)} ngày trước`;
}

function applyGroupPatch(
  groups: FbGroupItem[],
  id: number,
  field: FbGroupField,
  value: boolean | FbGroupStatus,
): FbGroupItem[] {
  return groups.map((g) => {
    if (g.id !== id) return g;
    if (field === "status") return { ...g, status: value as FbGroupStatus };
    if (field === "joined_videomuse") return { ...g, joined_videomuse: Boolean(value) };
    return { ...g, joined_musehuythanh: Boolean(value) };
  });
}

function Spark7Svg({ days, saleName }: { days: DashboardSale["spark7"]; saleName: string }) {
  if (!days || days.length === 0) {
    return <p className="text-[11px] text-slate-400">Chưa có số liệu 7 ngày</p>;
  }
  const width = 140;
  const height = 34;
  const padX = 2;
  const gap = 3;
  const count = days.length;
  const barW = Math.max(4, (width - padX * 2 - gap * (count - 1)) / count);
  const maxLeads = Math.max(1, ...days.map((d) => d.leads));
  const totalLeads = days.reduce((s, d) => s + d.leads, 0);

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
        <span>Lead 7 ngày</span>
        <span className="font-semibold text-navy-800">{totalLeads}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-9 w-full overflow-visible"
        role="img"
        aria-label={`Biểu đồ lead 7 ngày của ${saleName}`}
      >
        <line x1={0} y1={height - 1} x2={width} y2={height - 1} stroke="#e2e8f0" strokeWidth={1} />
        {days.map((d, idx) => {
          const h = d.leads > 0 ? Math.max(4, Math.round((d.leads / maxLeads) * (height - 4))) : 2;
          const x = padX + idx * (barW + gap);
          const y = height - 1 - h;
          const fill = d.leads > 0 ? "#10b981" : "#cbd5e1";
          return (
            <rect key={`${d.day}-${idx}`} x={x} y={y} width={barW} height={h} rx={1.5} fill={fill}>
              <title>{`${d.day}: ${d.leads} lead (${d.runs} lượt)`}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

type BudgetBarProps = {
  label: string;
  ratio: number;
  targetText: string;
  targetMin?: number;
  targetMax?: number;
  tone: TrafficLight;
};

function BudgetBar({ label, ratio, targetText, targetMin, targetMax, tone }: BudgetBarProps) {
  const pct = pctFromRatio(ratio);
  const barColor = toneOf(tone).bar;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold text-navy-800">{label}</span>
        <span className="text-slate-500">
          <strong className="text-navy-800">{pct}%</strong> · {targetText}
        </span>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-slate-200">
        {targetMin !== undefined && targetMax !== undefined ? (
          <div
            className="pointer-events-none absolute top-0 bottom-0 bg-navy-800/10"
            style={{ left: `${targetMin}%`, width: `${targetMax - targetMin}%` }}
          />
        ) : null}
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${pct}%` }}
        />
        {targetMin !== undefined ? (
          <div
            className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-0.5 bg-navy-800/80"
            style={{ left: `${targetMin}%` }}
            title={`Mốc mục tiêu ${targetMin}%`}
          />
        ) : null}
        {targetMax !== undefined ? (
          <div
            className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-0.5 bg-navy-800/80"
            style={{ left: `${targetMax}%` }}
            title={`Mốc mục tiêu ${targetMax}%`}
          />
        ) : null}
      </div>
    </div>
  );
}

function evalBudgetTone(
  ratio: number,
  rule: { kind: "min"; min: number } | { kind: "max"; max: number } | { kind: "range"; min: number; max: number },
): TrafficLight {
  if (rule.kind === "min") {
    if (ratio >= rule.min) return "green";
    if (ratio >= rule.min - 0.05) return "yellow";
    return "red";
  }
  if (rule.kind === "max") {
    if (ratio <= rule.max) return "green";
    if (ratio <= rule.max + 0.05) return "yellow";
    return "red";
  }
  if (ratio >= rule.min && ratio <= rule.max) return "green";
  if (ratio >= rule.min - 0.05 && ratio <= rule.max + 0.05) return "yellow";
  return "red";
}

export default function OfficeDashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);

  const [funnelRange, setFunnelRange] = useState<Range>("today");
  const [statusFilter, setStatusFilter] = useState<GroupStatusFilter>("can_vao");
  const [nicheFilter, setNicheFilter] = useState<string>("all");
  const [groupError, setGroupError] = useState<string | null>(null);
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});

  const pendingOpsRef = useRef<
    Map<string, { id: number; field: FbGroupField; value: boolean | FbGroupStatus }>
  >(new Map());

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    const res = await officeApi<DashboardResponse>("dashboard");
    setNowMs(Date.now());
    setLoading(false);
    if (manual) setRefreshing(false);
    if (!res.ok) {
      if (!res.aborted) setError(res.error);
      return;
    }
    setError(null);
    let nextGroups = res.data.groups ?? [];
    for (const op of pendingOpsRef.current.values()) {
      nextGroups = applyGroupPatch(nextGroups, op.id, op.field, op.value);
    }
    setData({ ...res.data, groups: nextGroups });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const tick = async () => {
      if (!document.hidden) await load(false);
      if (!cancelled) timer = window.setTimeout(tick, 30_000);
    };

    const onVisibility = () => {
      if (!document.hidden && !cancelled) void load(false);
    };

    void tick();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  const updateGroup = useCallback(
    async (group: FbGroupItem, field: FbGroupField, value: boolean | FbGroupStatus) => {
      const opKey = `${group.id}:${field}`;
      const prevValue: boolean | FbGroupStatus =
        field === "status"
          ? group.status
          : field === "joined_videomuse"
            ? group.joined_videomuse
            : group.joined_musehuythanh;

      if (prevValue === value) return;

      pendingOpsRef.current.set(opKey, { id: group.id, field, value });
      setPendingKeys((prev) => ({ ...prev, [opKey]: true }));
      setGroupError(null);
      setData((prev) =>
        prev ? { ...prev, groups: applyGroupPatch(prev.groups ?? [], group.id, field, value) } : prev,
      );

      const res = await officeApi<{ ok?: boolean }>("fb-group", {
        id: group.id,
        field,
        value,
      });

      pendingOpsRef.current.delete(opKey);
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[opKey];
        return next;
      });

      if (!res.ok) {
        setData((prev) =>
          prev
            ? { ...prev, groups: applyGroupPatch(prev.groups ?? [], group.id, field, prevValue) }
            : prev,
        );
        setGroupError(
          `Không lưu được thay đổi cho nhóm "${group.name || `#${group.id}`}": ${res.error}`,
        );
      }
    },
    [],
  );

  const groupedMachines = useMemo(() => {
    const machines = data?.health?.machines ?? [];
    const byAcc = new Map<string, DashboardMachine[]>();
    for (const m of machines) {
      const acc = m.account || "khac";
      const list = byAcc.get(acc) ?? [];
      list.push(m);
      byAcc.set(acc, list);
    }
    const keys = Array.from(byAcc.keys()).sort((a, b) => {
      const ia = ACCOUNT_ORDER.indexOf(a);
      const ib = ACCOUNT_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    return keys.map((account) => ({ account, items: byAcc.get(account) ?? [] }));
  }, [data?.health?.machines]);

  const groups = useMemo(() => data?.groups ?? [], [data?.groups]);

  const groupCountsByStatus = useMemo(() => {
    const counts: Record<GroupStatusFilter, number> = {
      all: groups.length,
      can_vao: 0,
      da_vao: 0,
      cong_khai: 0,
      bo: 0,
    };
    for (const g of groups) {
      if (g.status in counts) {
        counts[g.status] += 1;
      }
    }
    return counts;
  }, [groups]);

  const availableNiches = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) {
      if (g.niche) set.add(g.niche);
    }
    return Array.from(set).sort((a, b) => labelNiche(a).localeCompare(labelNiche(b), "vi"));
  }, [groups]);

  const filteredGroups = useMemo(() => {
    return groups.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (nicheFilter !== "all" && g.niche !== nicheFilter) return false;
      return true;
    });
  }, [groups, statusFilter, nicheFilter]);

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm font-semibold text-slate-500">
        Đang tải bảng điều hành Văn phòng AI...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 space-y-3">
        <p className="text-sm font-bold text-red-800">
          Không tải được bảng điều hành: {error ?? "Không có dữ liệu"}
        </p>
        <button
          type="button"
          onClick={() => void load(true)}
          disabled={refreshing}
          className="rounded-lg bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {refreshing ? "Đang tải lại..." : "Thử lại"}
        </button>
      </div>
    );
  }

  const healthTone = toneOf(data.health.status);
  const targetLeads = Math.max(0, data.target?.leadsPerDay ?? 0);
  const leadProgressPct =
    targetLeads > 0 ? Math.min(100, Math.round((data.health.leadsToday / targetLeads) * 100)) : 0;
  const leadBarColor =
    leadProgressPct >= 100
      ? "bg-emerald-500"
      : leadProgressPct >= 50
        ? "bg-amber-400"
        : "bg-red-500";

  const sales = data.org?.sales ?? [];
  const scout = data.org?.scout;
  const scoutTone = toneOf(scout?.status);

  const funnelBucket: DashboardFunnelBucket = data.funnel[funnelRange];
  const bottleneckStage = normalizeBottleneckStage(data.funnel.bottleneck?.stage);
  const funnelStages = [
    { key: "candidates", label: "Ứng viên", value: funnelBucket.candidates, extra: "" },
    { key: "passed", label: "Lead đạt", value: funnelBucket.passed, extra: "" },
    { key: "approved", label: "Anh duyệt", value: funnelBucket.approved, extra: "" },
    { key: "sent", label: "Đã chào", value: funnelBucket.sent, extra: "" },
    { key: "replied", label: "Khách trả lời", value: funnelBucket.replied, extra: "" },
    { key: "quoted", label: "Báo giá", value: funnelBucket.quoted, extra: "" },
    {
      key: "won",
      label: "Chốt",
      value: funnelBucket.won,
      extra: `${funnelBucket.wonKg} kg`,
    },
  ];
  const funnelMax = Math.max(1, ...funnelStages.map((s) => s.value));

  const budget = data.strategy.budget;
  const budgetTone = toneOf(budget.status);
  const sourceMix = data.strategy.sourceMix;
  const sourceMixTone = toneOf(sourceMix.status);
  const fbPct = pctFromRatio(sourceMix.facebook);
  const otherPct = pctFromRatio(sourceMix.other);
  const sources = data.strategy.sources;
  const todo = data.todo ?? [];

  return (
    <div className="space-y-5">
      {data.stale ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          Đang hiển thị dữ liệu tạm từ lúc {fmtTime(data.staleSince) || "trước đó"} do n8n phản hồi chậm hoặc tạm gián đoạn.
        </p>
      ) : null}

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          <span>Lỗi cập nhật tạm thời (đang giữ số liệu cũ): {error}</span>
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="rounded-lg bg-red-700 px-2.5 py-1 text-white hover:opacity-90 disabled:opacity-50"
          >
            Thử lại
          </button>
        </div>
      ) : null}

      {/* ① Thanh sức khỏe */}
      <section className={`rounded-2xl border ${healthTone.border} bg-white p-4 space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-block h-10 w-10 shrink-0 rounded-full ring-4 ${healthTone.dot} ${healthTone.ring}`}
              aria-label={`Trạng thái hệ thống: ${healthTone.label}`}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${healthTone.badge}`}>
                  {healthTone.label}
                </span>
                <span className="text-[11px] text-slate-400">
                  Cập nhật {fmtClockVn(data.generatedAt) || "vừa xong"} · tự làm mới mỗi 30 giây
                </span>
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-navy-800">
                {data.health.headline || "Hệ thống đang vận hành bình thường"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void load(true)}
            disabled={refreshing}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-100 disabled:opacity-50"
          >
            {refreshing ? "Đang tải lại..." : "Tải lại"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">Lượt chạy hôm nay</p>
            <p className="text-2xl font-extrabold text-navy-800">{data.health.runsToday}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">Lead đạt hôm nay</p>
            <p className="text-2xl font-extrabold text-emerald-700">
              {data.health.leadsToday}
              <span className="text-sm font-semibold text-slate-400"> / {targetLeads}</span>
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-500">Ứng viên đã quét</p>
            <p className="text-2xl font-extrabold text-navy-800">{data.health.candidatesToday}</p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-3">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-600">Tiến độ mục tiêu lead hôm nay</span>
            <span className="font-bold text-navy-800">
              {data.health.leadsToday}/{targetLeads} ({leadProgressPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all ${leadBarColor}`}
              style={{ width: `${leadProgressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Máy Muse theo tài khoản</p>
          {groupedMachines.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              Chưa có nhịp sống từ máy Muse nào.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {groupedMachines.map(({ account, items }) => (
                <div key={account} className="rounded-xl bg-slate-50 p-3 space-y-2">
                  <p className="text-xs font-bold text-navy-800">Tài khoản {account}</p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((m) => {
                      const mt = toneOf(m.status);
                      return (
                        <div
                          key={m.bot}
                          className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl border ${mt.border} bg-white px-3 py-1.5 text-xs`}
                        >
                          <span className={`inline-block h-2.5 w-2.5 rounded-full ${mt.dot}`} />
                          <span className="font-bold text-navy-800">{m.bot}</span>
                          {!m.online ? (
                            <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                              Ngoại tuyến
                            </span>
                          ) : null}
                          <span className="text-[11px] text-slate-500">
                            {fmtMinutesAgo(m.lastSeen, nowMs)}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-600">
                            {m.doneToday} xong
                            {m.failedToday > 0 ? (
                              <span className="text-red-600"> · {m.failedToday} lỗi</span>
                            ) : (
                              <span className="text-slate-400"> · 0 lỗi</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ② Sơ đồ tổ chức */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div>
          <h3 className="text-base font-bold text-navy-800">Sơ đồ tổ chức Văn phòng AI</h3>
          <p className="text-xs text-slate-500">
            Theo dõi nhanh người đứng đầu, bộ máy điều phối và hiệu suất từng sale hôm nay.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className="w-full max-w-xs rounded-xl border-2 border-navy-800 bg-navy-800 px-4 py-3 text-center text-white">
            <p className="text-sm font-extrabold">Anh Huy (founder)</p>
            <p className="text-[11px] text-white/80">Duyệt lead · Chốt chiến lược</p>
          </div>

          <div className="h-5 w-0.5 bg-slate-300" aria-hidden="true" />

          <div className="w-full max-w-sm rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-center">
            <p className="text-sm font-bold text-navy-800">Bộ máy điều phối + Cố vấn</p>
            <p className="text-[11px] text-slate-500">
              n8n chia việc tự động · QA lọc lead · Cố vấn đổi kênh khi bí
            </p>
          </div>

          <div className="h-5 w-0.5 bg-slate-300" aria-hidden="true" />

          {/* Đường nối ngang trên màn hình lớn */}
          <div className="w-full">
            <div className="hidden lg:block mx-[10%] h-0.5 bg-slate-300" aria-hidden="true" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {sales.map((s) => {
                const st = toneOf(s.status);
                const passPct = pctFromRatio(s.passRate10);
                return (
                  <div key={s.code} className="flex flex-col">
                    <div className="hidden lg:block mx-auto h-4 w-0.5 bg-slate-300" aria-hidden="true" />
                    <article
                      className={`flex flex-1 flex-col justify-between rounded-xl border ${st.border} bg-slate-50 p-3 space-y-2.5`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-extrabold text-navy-800">
                              {s.name}{" "}
                              <span className="text-[11px] font-semibold text-slate-400">{s.area}</span>
                            </h4>
                            <p className="text-[11px] text-slate-500">{s.role}</p>
                          </div>
                          <span
                            className={`mt-1 inline-block h-3 w-3 shrink-0 rounded-full ${st.dot}`}
                            title={s.statusReason || st.label}
                          />
                        </div>

                        <p className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-semibold ${st.badge}`}>
                          {s.statusReason || st.label}
                        </p>

                        <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
                          <div className="rounded-lg bg-white p-1.5">
                            <p className="text-[10px] font-semibold text-slate-400">Lượt</p>
                            <p className="text-sm font-extrabold text-navy-800">{s.runsToday}</p>
                          </div>
                          <div className="rounded-lg bg-white p-1.5">
                            <p className="text-[10px] font-semibold text-slate-400">Lead</p>
                            <p className="text-sm font-extrabold text-emerald-700">{s.leadsToday}</p>
                          </div>
                          <div className="rounded-lg bg-white p-1.5">
                            <p className="text-[10px] font-semibold text-slate-400">Tỷ lệ đạt</p>
                            <p className="text-sm font-extrabold text-sky-700">{passPct}%</p>
                          </div>
                        </div>

                        <p className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                          <span className="font-bold text-navy-800">Đang:</span>{" "}
                          {s.doing || "Chưa có việc"}
                        </p>
                      </div>

                      <div className="rounded-lg bg-white p-2">
                        <Spark7Svg days={s.spark7} saleName={s.name} />
                      </div>
                    </article>
                  </div>
                );
              })}

              {scout ? (
                <div className="flex flex-col">
                  <div className="hidden lg:block mx-auto h-4 w-0.5 bg-slate-300" aria-hidden="true" />
                  <article
                    className={`flex flex-1 flex-col justify-between rounded-xl border ${scoutTone.border} bg-sky-50/50 p-3 space-y-2.5`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-extrabold text-navy-800">
                            {scout.name}{" "}
                            <span className="text-[11px] font-semibold text-sky-700">Trinh sát</span>
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            Tìm nguồn nhóm &amp; kênh mới cho phòng sale
                          </p>
                        </div>
                        <span
                          className={`mt-1 inline-block h-3 w-3 shrink-0 rounded-full ${scoutTone.dot}`}
                          title={scoutTone.label}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-center">
                        <div className="rounded-lg bg-white p-2">
                          <p className="text-[10px] font-semibold text-slate-400">Lượt hôm nay</p>
                          <p className="text-base font-extrabold text-navy-800">{scout.runsToday}</p>
                        </div>
                        <div className="rounded-lg bg-white p-2">
                          <p className="text-[10px] font-semibold text-slate-400">Nguồn mới</p>
                          <p className="text-base font-extrabold text-emerald-700">
                            +{scout.sourcesAddedToday}
                          </p>
                        </div>
                      </div>

                      <p className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
                        <span className="font-bold text-navy-800">Đang:</span>{" "}
                        {scout.doing || "Chưa có việc"}
                      </p>
                    </div>
                  </article>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ③ Phễu chuyển đổi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-navy-800">Phễu chuyển đổi</h3>
            <p className="text-xs text-slate-500">
              Tỷ lệ chuyển đổi giữa từng tầng từ ứng viên đến chốt đơn (kg).
            </p>
          </div>
          <div className="flex gap-1.5 text-xs">
            {(["today", "week"] as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setFunnelRange(r)}
                className={`rounded-full px-3 py-1.5 font-semibold ${
                  funnelRange === r
                    ? "bg-navy-800 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {r === "today" ? "Hôm nay" : "7 ngày"}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {funnelStages.map((stage, idx) => {
            const prevValue = idx > 0 ? funnelStages[idx - 1].value : null;
            const convPct =
              prevValue !== null && prevValue > 0 ? Math.round((stage.value / prevValue) * 100) : null;
            const widthPct = stage.value > 0 ? Math.max(3, Math.round((stage.value / funnelMax) * 100)) : 0;
            const isBottleneck =
              Boolean(bottleneckStage) &&
              bottleneckStage === stage.key &&
              (data.funnel.bottleneck?.count ?? 0) > 0;

            return (
              <div
                key={stage.key}
                className={`rounded-xl border p-3 ${
                  isBottleneck ? "border-red-300 bg-red-50" : "border-slate-100 bg-slate-50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-bold ${isBottleneck ? "text-red-800" : "text-navy-800"}`}>
                      {idx + 1}. {stage.label}
                    </span>
                    {isBottleneck ? (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        nghẽn ở đây
                        {data.funnel.bottleneck
                          ? ` (${data.funnel.bottleneck.count}${
                              data.funnel.bottleneck.olderThanDays > 0
                                ? ` · >${data.funnel.bottleneck.olderThanDays} ngày`
                                : ""
                            })`
                          : ""}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-sm font-extrabold ${isBottleneck ? "text-red-700" : "text-navy-800"}`}>
                      {stage.value}
                      {stage.extra ? (
                        <span className="ml-1 text-xs font-semibold text-emerald-700">
                          ({stage.extra})
                        </span>
                      ) : null}
                    </span>
                    {idx > 0 ? (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {convPct !== null ? `→ ${convPct}%` : "→ —"}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isBottleneck
                        ? "bg-red-500"
                        : stage.key === "won"
                          ? "bg-emerald-500"
                          : "bg-navy-800"
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ④ Đúng chiến lược */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div>
          <h3 className="text-base font-bold text-navy-800">Đúng chiến lược</h3>
          <p className="text-xs text-slate-500">
            Kiểm tra ngân sách lượt chạy và tỷ trọng nguồn Facebook so với mục tiêu.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`inline-block h-2.5 w-2.5 rounded-full ${budgetTone.dot}`} />
                <h4 className="text-sm font-bold text-navy-800">
                  Ngân sách lượt chạy ({budget.window} lượt gần nhất)
                </h4>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${budgetTone.badge}`}>
                {budgetTone.label}
              </span>
            </div>

            <div className="space-y-3">
              <BudgetBar
                label="Tìm lead (H+D)"
                ratio={budget.H_D}
                targetText="mục tiêu ≥70%"
                targetMin={70}
                tone={evalBudgetTone(budget.H_D, { kind: "min", min: 0.7 })}
              />
              <BudgetBar
                label="Mở rộng (X)"
                ratio={budget.X}
                targetText="mục tiêu 10–15%"
                targetMin={10}
                targetMax={15}
                tone={evalBudgetTone(budget.X, { kind: "range", min: 0.1, max: 0.15 })}
              />
              <BudgetBar
                label="Làm giàu (E)"
                ratio={budget.E}
                targetText="mục tiêu ≤10%"
                targetMax={10}
                tone={evalBudgetTone(budget.E, { kind: "max", max: 0.1 })}
              />
              <BudgetBar
                label="Học (R)"
                ratio={budget.R}
                targetText="mục tiêu ≤5%"
                targetMax={5}
                tone={evalBudgetTone(budget.R, { kind: "max", max: 0.05 })}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-2.5 w-2.5 rounded-full ${sourceMixTone.dot}`} />
                  <h4 className="text-sm font-bold text-navy-800">Tỉ lệ nguồn Facebook vs khác</h4>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${sourceMixTone.badge}`}>
                  Mục tiêu FB ≥70%
                </span>
              </div>

              <div className="relative flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all ${sourceMixTone.bar}`}
                  style={{ width: `${fbPct}%` }}
                  title={`Facebook: ${fbPct}%`}
                />
                <div
                  className="h-full bg-slate-400/70 transition-all"
                  style={{ width: `${otherPct}%` }}
                  title={`Nguồn khác: ${otherPct}%`}
                />
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-navy-800"
                  style={{ left: "70%" }}
                  title="Mục tiêu 70% Facebook"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-navy-800">Facebook: {fbPct}%</span>
                <span className="font-semibold text-slate-500">Nguồn khác: {otherPct}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Tổng nhóm FB</p>
                <p className="text-xl font-extrabold text-navy-800">{sources.fbGroups}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Đang ra lead</p>
                <p className="text-xl font-extrabold text-emerald-700">{sources.producing}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Mới hôm nay</p>
                <p className="text-xl font-extrabold text-sky-700">+{sources.addedToday}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ⑤ Việc cần anh */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-navy-800">Việc cần anh</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              todo.length > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {todo.length > 0 ? `${todo.length} việc` : "Không có việc tồn"}
          </span>
        </div>

        {todo.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Hiện không có việc cần anh xử lý.
          </p>
        ) : (
          <ul className="space-y-2">
            {todo.map((item, idx) => {
              const meta = TODO_KIND_META[item.kind] ?? {
                label: "Cần xử lý",
                cls: "bg-slate-100 text-slate-700",
              };
              const rawLink = item.link ?? "";
              const isHash = rawLink.startsWith("#");
              const safeExt = isHash ? null : safeHttpUrl(rawLink);
              const href = isHash ? rawLink : (safeExt ?? "#");

              return (
                <li key={`${item.kind}-${item.link}-${idx}`}>
                  <a
                    href={href}
                    target={safeExt ? "_blank" : undefined}
                    rel={safeExt ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm transition hover:border-navy-800/40 hover:bg-white"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${meta.cls}`}>
                        {meta.label}
                      </span>
                      <span className="font-semibold text-navy-800">{item.text}</span>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-slate-400">Xem →</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ⑥ Nhóm Facebook */}
      <section id="groups" className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-navy-800">Nhóm Facebook</h3>
            <p className="text-xs text-slate-500">
              Đánh dấu tài khoản Muse đã tham gia và cập nhật trạng thái nhóm trực tiếp.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span>Ngách:</span>
            <select
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-800"
            >
              <option value="all">Tất cả ngách</option>
              {availableNiches.map((niche) => (
                <option key={niche} value={niche}>
                  {labelNiche(niche)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(["can_vao", "da_vao", "cong_khai", "bo", "all"] as GroupStatusFilter[]).map((st) => {
            const label = st === "all" ? "Tất cả" : GROUP_STATUS_LABEL[st];
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1.5 font-semibold ${
                  active
                    ? "bg-navy-800 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label} ({groupCountsByStatus[st]})
              </button>
            );
          })}
        </div>

        {groupError ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            <span>{groupError}</span>
            <button
              type="button"
              onClick={() => setGroupError(null)}
              className="text-red-800 underline"
            >
              Đóng
            </button>
          </div>
        ) : null}

        {filteredGroups.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500 space-y-2">
            <p>Không có nhóm Facebook nào phù hợp bộ lọc hiện tại.</p>
            {statusFilter !== "all" || nicheFilter !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter("all");
                  setNicheFilter("all");
                }}
                className="rounded-lg bg-slate-200 px-3 py-1 font-semibold text-navy-800 hover:bg-slate-300"
              >
                Xem tất cả nhóm
              </button>
            ) : null}
          </div>
        ) : (
          <>
            {/* Hiển thị dạng thẻ trên điện thoại */}
            <div className="space-y-3 md:hidden">
              {filteredGroups.map((g) => {
                const safeUrl = safeHttpUrl(g.url);
                const qMeta = QUALITY_META[g.quality] ?? QUALITY_META.chua_doc;
                const privacyText = PRIVACY_LABEL[g.privacy] ?? PRIVACY_LABEL.chua_ro;
                const busyVm = Boolean(pendingKeys[`${g.id}:joined_videomuse`]);
                const busyMht = Boolean(pendingKeys[`${g.id}:joined_musehuythanh`]);
                const busyStatus = Boolean(pendingKeys[`${g.id}:status`]);

                return (
                  <article
                    key={g.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words text-sm font-bold text-navy-800 underline decoration-slate-300 hover:decoration-navy-800"
                          >
                            {g.name || safeUrl}
                          </a>
                        ) : (
                          <p className="text-sm font-bold text-navy-800">
                            {g.name || `Nhóm #${g.id}`}
                          </p>
                        )}
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {labelNiche(g.niche)} · Sale: <strong className="text-slate-700">{g.sale || "—"}</strong>
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${qMeta.cls}`}>
                        {qMeta.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span>{privacyText}</span>
                      <span>Thành viên: {g.members || "—"}</span>
                      <span>
                        Lead:{" "}
                        <strong className={g.leads > 0 ? "text-emerald-700" : "text-navy-800"}>
                          {g.leads}
                        </strong>
                      </span>
                    </div>

                    {g.note ? <p className="text-[11px] text-slate-500">Ghi chú: {g.note}</p> : null}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-navy-800">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={g.joined_videomuse}
                            disabled={busyVm}
                            onChange={(e) =>
                              void updateGroup(g, "joined_videomuse", e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          <span>videomuse</span>
                        </label>
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={g.joined_musehuythanh}
                            disabled={busyMht}
                            onChange={(e) =>
                              void updateGroup(g, "joined_musehuythanh", e.target.checked)
                            }
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          <span>musehuythanh</span>
                        </label>
                      </div>

                      <select
                        value={g.status}
                        disabled={busyStatus}
                        aria-label={`Trạng thái nhóm ${g.name || g.id}`}
                        onChange={(e) =>
                          void updateGroup(g, "status", e.target.value as FbGroupStatus)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-800 disabled:opacity-50"
                      >
                        {GROUP_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {GROUP_STATUS_LABEL[opt]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Hiển thị dạng bảng trên tablet/desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    <th className="py-2 pr-3">Nhóm</th>
                    <th className="py-2 pr-3">Ngách / Sale</th>
                    <th className="py-2 pr-3">Loại</th>
                    <th className="py-2 pr-3">Thành viên</th>
                    <th className="py-2 pr-3">Chất lượng</th>
                    <th className="py-2 pr-3 text-right">Lead</th>
                    <th className="py-2 px-2 text-center">videomuse</th>
                    <th className="py-2 px-2 text-center">musehuythanh</th>
                    <th className="py-2 pl-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGroups.map((g) => {
                    const safeUrl = safeHttpUrl(g.url);
                    const qMeta = QUALITY_META[g.quality] ?? QUALITY_META.chua_doc;
                    const privacyText = PRIVACY_LABEL[g.privacy] ?? PRIVACY_LABEL.chua_ro;
                    const busyVm = Boolean(pendingKeys[`${g.id}:joined_videomuse`]);
                    const busyMht = Boolean(pendingKeys[`${g.id}:joined_musehuythanh`]);
                    const busyStatus = Boolean(pendingKeys[`${g.id}:status`]);

                    return (
                      <tr key={g.id} className="hover:bg-slate-50/80">
                        <td className="max-w-xs py-2.5 pr-3 align-top">
                          {safeUrl ? (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-navy-800 hover:underline"
                            >
                              {g.name || safeUrl}
                            </a>
                          ) : (
                            <span className="font-semibold text-navy-800">
                              {g.name || `Nhóm #${g.id}`}
                            </span>
                          )}
                          {g.note ? (
                            <p className="mt-0.5 text-[11px] text-slate-400">{g.note}</p>
                          ) : null}
                        </td>
                        <td className="py-2.5 pr-3 align-top">
                          <p className="font-semibold text-slate-700">{labelNiche(g.niche)}</p>
                          <p className="text-[11px] text-slate-400">{g.sale || "—"}</p>
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 align-top text-slate-700">
                          {privacyText}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 align-top font-semibold text-slate-700">
                          {g.members || "—"}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 align-top">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${qMeta.cls}`}>
                            {qMeta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 align-top text-right font-extrabold">
                          <span className={g.leads > 0 ? "text-emerald-700" : "text-slate-500"}>
                            {g.leads}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 align-top text-center">
                          <input
                            type="checkbox"
                            checked={g.joined_videomuse}
                            disabled={busyVm}
                            aria-label={`videomuse đã vào nhóm ${g.name || g.id}`}
                            onChange={(e) =>
                              void updateGroup(g, "joined_videomuse", e.target.checked)
                            }
                            className="h-4 w-4 cursor-pointer rounded border-slate-300 disabled:cursor-wait"
                          />
                        </td>
                        <td className="py-2.5 px-2 align-top text-center">
                          <input
                            type="checkbox"
                            checked={g.joined_musehuythanh}
                            disabled={busyMht}
                            aria-label={`musehuythanh đã vào nhóm ${g.name || g.id}`}
                            onChange={(e) =>
                              void updateGroup(g, "joined_musehuythanh", e.target.checked)
                            }
                            className="h-4 w-4 cursor-pointer rounded border-slate-300 disabled:cursor-wait"
                          />
                        </td>
                        <td className="py-2.5 pl-2 align-top">
                          <select
                            value={g.status}
                            disabled={busyStatus}
                            aria-label={`Trạng thái nhóm ${g.name || g.id}`}
                            onChange={(e) =>
                              void updateGroup(g, "status", e.target.value as FbGroupStatus)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-navy-800 disabled:opacity-50"
                          >
                            {GROUP_STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {GROUP_STATUS_LABEL[opt]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
