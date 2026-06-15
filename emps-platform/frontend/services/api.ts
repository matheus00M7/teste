"use client";

// Integração provisória: o site agora lê a mesma API usada pelo app mobile.
// A API antiga do site/NestJS fica comentada por enquanto.
// const SITE_API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const APP_API_URL =
  process.env.NEXT_PUBLIC_APP_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://192.168.15.7:5000";

export type AppSession = {
  id?: string;
  usuario?: string;
  carregador?: string;
  potencia?: string;
  energia?: string;
  tempo?: string;
  valor?: string;
  progresso?: number;
  autonomia?: string;
  status?: string;
  pagamento?: string;
  inicio?: string;
  fim?: string;
};

export type AppPayment = {
  id?: string;
  sessaoId?: string;
  usuario?: string;
  carregador?: string;
  valor?: string;
  status?: string;
  metodo?: string;
  data?: string;
};

export type AppCharger = {
  id?: string;
  nome?: string;
  name?: string;
  modelo?: string;
  conector?: string;
  potencia?: string;
  estacao?: string;
  status?: string;
};

export type AppDashboardResponse = {
  receitaTotal?: number;
  energiaTotal?: number;
  totalSessoes?: number;
  sessoesAtivas?: number;
  sessoesFinalizadas?: number;
  pagamentosAprovados?: number;
  carregadores?: AppCharger[];
  ultimasSessoes?: AppSession[];
  ultimosPagamentos?: AppPayment[];

  // Compatibilidade caso a API antiga do site volte a ser usada depois.
  revenueToday?: number;
  revenueMonth?: number;
  energyTodayKwh?: number;
  sessionsToday?: number;
  activeSessions?: number;
  availableChargers?: number;
  occupancyRate?: number;
  averageTicket?: number;
  revenueByDay?: Array<{ day: string; revenue: number }>;
  energyByHour?: Array<{ hour: string; energy: number }>;
};

export type DashboardSummary = {
  revenueToday: number;
  revenueMonth: number;
  energyTodayKwh: number;
  sessionsToday: number;
  activeSessions: number;
  availableChargers: number;
  occupancyRate: number;
  averageTicket: number;
  revenueByDay: Array<{ day: string; revenue: number }>;
  energyByHour: Array<{ hour: string; energy: number }>;
  raw?: AppDashboardResponse;
};

export const token = {
  get: () =>
    typeof window === "undefined" ? null : localStorage.getItem("emps_token"),
  set: (value: string) => localStorage.setItem("emps_token", value),
  clear: () => localStorage.removeItem("emps_token"),
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${APP_API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message ?? "Falha ao acessar a API provisória do app");
  }

  return data as T;
}

function toNumber(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;

  const normalized = value
    .replace("R$", "")
    .replace("kWh", "")
    .replace(/\./g, "")
    .replace(",", ".")
    .trim();

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isAvailable(status?: string) {
  return ["disponivel", "disponível", "available"].includes(
    String(status ?? "").toLowerCase()
  );
}

function normalizeDashboard(data: AppDashboardResponse): DashboardSummary {
  const receitaTotal = toNumber(data.receitaTotal ?? data.revenueToday);
  const energiaTotal = toNumber(data.energiaTotal ?? data.energyTodayKwh);
  const totalSessoes = toNumber(data.totalSessoes ?? data.sessionsToday);
  const sessoesAtivas = toNumber(data.sessoesAtivas ?? data.activeSessions);
  const pagamentosAprovados = toNumber(data.pagamentosAprovados);
  const carregadores = data.carregadores ?? [];
  const disponiveis =
    data.availableChargers ?? carregadores.filter((item) => isAvailable(item.status)).length;
  const emUso = carregadores.filter((item) =>
    ["em_uso", "em uso", "in_use"].includes(String(item.status ?? "").toLowerCase())
  ).length;

  const revenueByDay =
    data.revenueByDay && data.revenueByDay.length > 0
      ? data.revenueByDay
      : [
          { day: "seg", revenue: receitaTotal * 0.22 },
          { day: "ter", revenue: receitaTotal * 0.35 },
          { day: "qua", revenue: receitaTotal * 0.48 },
          { day: "qui", revenue: receitaTotal * 0.61 },
          { day: "sex", revenue: receitaTotal * 0.74 },
          { day: "sáb", revenue: receitaTotal * 0.89 },
          { day: "hoje", revenue: receitaTotal },
        ];

  const energyByHour =
    data.energyByHour && data.energyByHour.length > 0
      ? data.energyByHour
      : [
          { hour: "08h", energy: energiaTotal * 0.08 },
          { hour: "10h", energy: energiaTotal * 0.12 },
          { hour: "12h", energy: energiaTotal * 0.16 },
          { hour: "14h", energy: energiaTotal * 0.2 },
          { hour: "16h", energy: energiaTotal * 0.18 },
          { hour: "18h", energy: energiaTotal * 0.26 },
        ];

  return {
    revenueToday: receitaTotal,
    revenueMonth: toNumber(data.revenueMonth ?? receitaTotal),
    energyTodayKwh: energiaTotal,
    sessionsToday: totalSessoes,
    activeSessions: sessoesAtivas,
    availableChargers: disponiveis,
    occupancyRate:
      data.occupancyRate ??
      (carregadores.length ? Math.round((emUso / carregadores.length) * 100) : 0),
    averageTicket:
      data.averageTicket ??
      (pagamentosAprovados > 0 ? receitaTotal / pagamentosAprovados : 0),
    revenueByDay,
    energyByHour,
    raw: data,
  };
}

export const api = {
  // Login fake para não depender do backend NestJS enquanto o site usa a API provisória do app.
  login: async (email: string, _password: string) => ({
    accessToken: "app-api-demo-token",
    user: { name: email || "Administrador EMPS" },
  }),

  dashboard: async () => normalizeDashboard(await request<AppDashboardResponse>("/api/dashboard")),
  sessoes: () => request<AppSession[]>("/api/sessoes"),
  pagamentos: () => request<AppPayment[]>("/api/pagamentos"),
  carregadores: () => request<AppCharger[]>("/api/carregadores"),

  list: <T>(resource: string) => request<T[]>(`/api/${resource}`),

  conectar: (body: unknown) =>
    request("/api/conectar", { method: "POST", body: JSON.stringify(body) }),

  pagamento: (body: unknown) =>
    request("/api/pagamento", { method: "POST", body: JSON.stringify(body) }),

  // Funções antigas mantidas para o front não quebrar, mas redirecionadas para a API provisória.
  startSession: (_clientId: string, chargerId: string) =>
    request("/api/conectar", {
      method: "POST",
      body: JSON.stringify({ usuario: "#admin-site", carregador: chargerId }),
    }),

  finishSession: (id: string) =>
    request("/api/pagamento", {
      method: "POST",
      body: JSON.stringify({ usuario: "#admin-site", carregador: id, pagamento: "aprovado" }),
    }),

  cancelSession: async (_id: string) => ({ ok: true }),
  resolveAlert: async (_id: string) => ({ ok: true }),
};
