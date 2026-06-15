"use client";

import {
  Activity, AlertTriangle, ArrowRight, Banknote, BarChart3, Bell, CalendarClock,
  CarFront, Check, ChevronRight, CircleDollarSign, Clock3, CreditCard, FileBarChart,
  Gauge, LayoutDashboard, Menu, MoreHorizontal, PlugZap, RefreshCw, Search, Settings,
  ShieldAlert, Smartphone, Users, WalletCards, X, Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, DashboardSummary } from "@/services/api";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

type Status = "Disponível" | "Em uso" | "Offline" | "Manutenção" | "Carregando";

type Session = {
  id: string;
  customer: string;
  vehicle: string;
  charger: string;
  duration: string;
  energy: string;
  value: string;
  power: string;
  payment: string;
};

const nav = [
  ["Dashboard", LayoutDashboard], ["Carregadores", PlugZap], ["Sessões", CalendarClock],
  ["Pagamentos", CreditCard], ["Relatórios", FileBarChart], ["Alertas", ShieldAlert], ["Configurações", Settings],
] as const;

const metrics = [
  ["Receita hoje", "R$ 0,00", "", Banknote, "coral"],
  ["Receita no mês", "R$ 0,00", "", CircleDollarSign, "purple"],
  ["Energia vendida hoje", "0.0 kWh", "", Zap, "cyan"],
  ["Sessões hoje", "0", "", Users, "blue"],
  ["Sessões ativas", "0", "", Activity, "green"],
  ["Carregadores disponíveis", "0", "", PlugZap, "green"],
  ["Taxa de ocupação", "0%", "", Gauge, "orange"],
  ["Ticket médio", "R$ 0,00", "", WalletCards, "yellow"],
] as const;

const initialSessions: Session[] = [];

const chargers: Array<[string, string, string, Status, string, string, string, string]> = [];

const hourly = [
  { hour: "06h", revenue: 90, energy: 32 }, { hour: "08h", revenue: 190, energy: 61 },
  { hour: "10h", revenue: 310, energy: 103 }, { hour: "12h", revenue: 430, energy: 139 },
  { hour: "14h", revenue: 360, energy: 121 }, { hour: "16h", revenue: 515, energy: 167 },
  { hour: "18h", revenue: 680, energy: 221 }, { hour: "20h", revenue: 590, energy: 193 },
  { hour: "22h", revenue: 420, energy: 137 },
];

const payments: string[][] = [];

function Logo() {
  return <div className="logo"><svg viewBox="0 0 42 42"><path d="M9 8v26h17M10 21h15M10 8h18" /><path className="bolt" d="m29 10-8 13h7l-5 11 12-15h-7l5-9" /></svg><div><strong>EMPS</strong><small>ADMIN</small></div></div>;
}

function Heading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: string }) {
  return <div className="heading"><div><span>{eyebrow}</span><h2>{title}</h2></div>{action && <button>{action}<ChevronRight size={13} /></button>}</div>;
}

function StatusBadge({ status }: { status: string }) {
  return <b className={`status ${status.toLowerCase().replace(" ", "-").replace("ç", "c").replace("í", "i")}`}><i />{status}</b>;
}

export function AdminDashboard() {
  const [sessions, setSessions] = useState(initialSessions);
  const [chargersData, setChargersData] = useState<any[]>([]);
  const [paymentsData, setPaymentsData] = useState<string[][]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [time, setTime] = useState("01:33:09");
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const notify = (text: string) => { setToast(text); window.setTimeout(() => setToast(""), 2300); };
  const simulate = () => {
  notify("Use o EMPS APP para iniciar uma nova sessão.");
};
  const refresh = () => { setTime(new Date().toLocaleTimeString("pt-BR")); notify("Dados da API atualizados."); };
  useEffect(() => {
  async function carregarDados() {
    try {
      const [dashboard, sessoes, carregadores, pagamentos] = await Promise.all([
        api.dashboard(),
        api.sessoes(),
        api.carregadores(),
        api.pagamentos(),
      ]);

      setSummary(dashboard);

      setSessions(
        sessoes.map((s: any) => ({
          id: s.id || s.carregador || "Sessão EMPS",
          customer: s.usuario || "#usuario1",
          vehicle: "Usuário EMPS APP",
          charger: s.carregador || "Carregador",
          duration: s.tempo || "0 min",
          energy: s.energia || "0 kWh",
          value: s.valor || "R$ 0,00",
          power: s.potencia || "0 kW",
          payment: s.pagamento || "pendente",
        }))
      );

      setChargersData(carregadores);

      setPaymentsData(
        pagamentos.map((p: any) => [
          p.id || "PAY-EMPS",
          p.carregador || "Sessão EMPS",
          p.usuario || "#usuario1",
          p.metodo || "pré-pago",
          p.valor || "R$ 0,00",
          p.status || "pendente",
        ])
      );

      setTime(new Date().toLocaleTimeString("pt-BR"));
    } catch (error) {
      console.log("Erro ao buscar dados da API EMPS:", error);
    }
  }

  carregarDados();

  const intervalo = setInterval(carregarDados, 2000);

  return () => clearInterval(intervalo);
}, []);
  const dynamicMetrics = summary ? [
    ["Receita hoje", summary.revenueToday.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}), "Banco de dados", Banknote, "coral"],
    ["Receita no mês", summary.revenueMonth.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}), "Banco de dados", CircleDollarSign, "purple"],
    ["Energia vendida hoje", `${summary.energyTodayKwh.toFixed(1)} kWh`, "Atualizado", Zap, "cyan"],
    ["Sessões hoje", String(summary.sessionsToday), "Atualizado", Users, "blue"],
    ["Sessões ativas", String(summary.activeSessions), "Em tempo real", Activity, "green"],
    ["Carregadores disponíveis", String(summary.availableChargers), "Rede EMPS", PlugZap, "green"],
    ["Taxa de ocupação", `${summary.occupancyRate}%`, "Rede EMPS", Gauge, "orange"],
    ["Ticket médio", summary.averageTicket.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}), "Banco de dados", WalletCards, "yellow"],
  ] as const : metrics;

const activeSession = sessions[0];

const flowData = activeSession
  ? [
      [CarFront, "Cliente conectado", activeSession.customer, "purple"],
      [PlugZap, "Carregador EV", activeSession.charger, "blue"],
      [Zap, "kWh consumido", activeSession.energy, "cyan"],
      [CircleDollarSign, "Valor calculado", activeSession.value, "orange"],
      [
        Check,
        "Pagamento",
        activeSession.payment === "aprovado" ? "Aprovado" : "Pendente",
        activeSession.payment === "aprovado" ? "green" : "yellow",
      ],
    ]
  : [
      [CarFront, "Cliente conectado", "Nenhum usuário", "purple"],
      [PlugZap, "Carregador EV", "Nenhum carregador", "blue"],
      [Zap, "kWh consumido", "0 kWh", "cyan"],
      [CircleDollarSign, "Valor calculado", "R$ 0,00", "orange"],
      [Check, "Pagamento", "Pendente", "yellow"],
    ];

  return <div className="app">
    {menu && <button className="backdrop" onClick={() => setMenu(false)} aria-label="Fechar menu" />}
    <aside className={menu ? "sidebar open" : "sidebar"}>
      <div className="sidebar-head"><Logo /><button onClick={() => setMenu(false)} aria-label="Fechar menu"><X size={17} /></button></div>
      <nav>{nav.map(([label, Icon], index) => <Link href={index===0?"/dashboard":`/${label==="Sessões"?"sessions":label==="Carregadores"?"chargers":label==="Pagamentos"?"payments":label==="Alertas"?"alerts":label==="Configurações"?"settings":"dashboard"}`} className={index === 0 ? "active" : ""} key={label}><Icon size={18} /><span>{label}</span>{label === "Alertas" && <i>4</i>}</Link>)}</nav>
      <div className="station"><span><i /></span><div><strong>Eletroposto Centro</strong><small>Operação online</small></div><ChevronRight size={14} /></div>
    </aside>
    <main>
      <header><div className="title"><button onClick={() => setMenu(true)} aria-label="Abrir menu"><Menu size={20} /></button><div><span>EMPS / Administração</span><div><h1>Painel do Eletroposto</h1><b>Ambiente simulado</b><b>Operação online</b></div></div></div><div className="actions"><span><Clock3 size={14} />14 jun 2026 · 01:33</span><button><Search size={18} /></button><button><Bell size={18} /></button><div>MS</div></div></header>
      <div className="content">
        {toast && <div className="toast"><Check size={14} />{toast}</div>}
        <div className="dashboard-actions"><div><span><i />Atualizado às {time}</span><p>Acompanhe receita, sessões e disponibilidade em tempo real.</p></div><div><button onClick={refresh}><RefreshCw size={14} />Atualizar dados</button><button className="primary" onClick={simulate}><PlugZap size={14} />Simular nova sessão</button></div></div>
        <section className="metrics">{dynamicMetrics.map(([label, value, change, Icon, tone]) => <article className="card metric" key={label}><span className={`icon ${tone}`}><Icon size={18} /></span><small>{label}</small><strong>{value}</strong><em>{change}</em><i className={tone} /></article>)}</section>

        <section className="card flow">
          <Heading eyebrow="FLUXO DE MONETIZAÇÃO" title="Operação em tempo real" />
          <b className="live"><i />AO VIVO</b>
          <div className="flow-steps">
            {flowData.map(([Icon, label, value, tone], index) => (
  <div className="flow-step" key={String(label)}>
    <span className={`icon ${tone}`}>
      <Icon size={19} />
    </span>
    <small>{String(label)}</small>
    <strong>{String(value)}</strong>
    {index < 4 && <ArrowRight size={13} />}
  </div>
))}
          </div>
          <div className="flow-foot">
  {[
    ["Sessão", activeSession?.id || "Nenhuma"],
    ["Duração", activeSession?.duration || "0 min"],
    ["Potência", activeSession?.power || "0 kW"],
    ["Valor final", activeSession?.value || "R$ 0,00"],
  ].map(([a, b]) => (
    <div key={a}>
      <small>{a}</small>
      <strong>{b}</strong>
    </div>
  ))}

  <div>
    <small>
      Status <b>{activeSession?.payment === "aprovado" ? "Liberado" : "Aguardando"}</b>
    </small>
    <i><em /></i>
  </div>
</div>
        </section>

        <section><Heading eyebrow="MONITORAMENTO" title="Sessões ativas agora" action="Ver todas" /><div className="session-grid">{sessions.slice(0,4).map((s,index) => <article className="card session" key={s.id}><div><span className={`icon v${index}`}><CarFront size={19} /></span><StatusBadge status={s.payment === "aprovado" ? "Carregando" : "Em uso"} /></div><small>{s.id}</small><h3>{s.customer}</h3><p>{s.vehicle} · {s.charger} · {s.power}</p><div className="progress"><i><em style={{width:`${52+index*9}%`}} /></i><span>{s.duration}</span></div><div className="session-values"><div><small>Energia parcial</small><strong>{s.energy}</strong></div><div><small>Valor parcial</small><strong>{s.value}</strong></div></div></article>)}</div></section>

        <section><Heading eyebrow="INFRAESTRUTURA" title="Status dos carregadores" action="Gerenciar rede" /><div className="charger-grid">{chargersData.map((charger) => {
  const status =
    charger.status === "disponivel"
      ? "Disponível"
      : charger.status === "carregamento liberado"
      ? "Carregando"
      : "Em uso";

  return (
    <article className="card charger" key={charger.id}>
      <div>
        <span className={`icon ${status === "Disponível" ? "green" : "blue"}`}>
          <PlugZap size={18} />
        </span>
        <StatusBadge status={status} />
        <button><MoreHorizontal size={16} /></button>
      </div>

      <small>{charger.id} · {charger.estacao || "Alto do Ipiranga"}</small>
      <h3>{charger.nome}</h3>

      <div className="power">
        <small>Potência</small>
        <strong>{charger.potencia || "0 kW"}</strong>
        <b>{charger.pagamento || "pendente"}</b>
      </div>

      <div className="charger-values">
        <div>
          <small>Usuário</small>
          <strong>{charger.usuario || "Nenhum"}</strong>
        </div>
        <div>
          <small>Receita hoje</small>
          <strong>{charger.valor || "R$ 0,00"}</strong>
        </div>
        <div>
          <small>Energia entregue</small>
          <strong>{charger.energia || "0 kWh"}</strong>
        </div>
      </div>
    </article>
  );
})}</div></section>

        <div className="charts">
          <section className="card chart"><Heading eyebrow="DESEMPENHO FINANCEIRO" title="Receita por hora" /><div><ResponsiveContainer width="100%" height="100%"><AreaChart data={hourly} margin={{top:10,right:5,left:-25,bottom:0}}><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff5260" stopOpacity=".35" /><stop offset="100%" stopColor="#ff5260" stopOpacity="0" /></linearGradient></defs><CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false}/><XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><Tooltip/><Area type="monotone" dataKey="revenue" stroke="#ff5260" fill="url(#fill)" strokeWidth={2}/></AreaChart></ResponsiveContainer></div></section>
          <section className="card chart"><Heading eyebrow="CONSUMO COMERCIALIZADO" title="Energia vendida por hora" /><div><ResponsiveContainer width="100%" height="100%"><BarChart data={hourly} margin={{top:10,right:5,left:-25,bottom:0}}><CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false}/><XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><Tooltip/><Bar dataKey="energy" fill="#51d9ee" radius={[5,5,2,2]}/></BarChart></ResponsiveContainer></div></section>
        </div>

        <div className="bottom">
          <section className="card payments"><Heading eyebrow="ÚLTIMAS TRANSAÇÕES" title="Pagamentos recentes" action="Ver extrato" /><div className="table-wrap"><table><thead><tr><th>Pagamento</th><th>Sessão</th><th>Cliente</th><th>Método</th><th>Valor</th><th>Status</th></tr></thead><tbody>{paymentsData.map((p) => (
  <tr key={p[0]}>
    {p.slice(0, 5).map((v) => (
      <td key={v}>{v}</td>
    ))}
    <td><StatusBadge status={p[5]} /></td>
  </tr>
))}</tbody></table></div><div className="notice"><AlertTriangle size={14}/><strong>Modo simulado:</strong> nenhuma transação real é processada nesta versão.</div></section>
          <div className="side">
            <section className="card alerts"><Heading eyebrow="ATENÇÃO NECESSÁRIA" title="Alertas operacionais" />{["Charger Gamma offline há 2h.","Charger Beta com temperatura acima da média.","Pagamento pendente na sessão EMP-1003.","Pico de uso previsto entre 18h e 20h."].map((a,i)=><article key={a}><span className={`icon ${i===0?"coral":i===3?"blue":"yellow"}`}><AlertTriangle size={14}/></span><div><p>{a}</p><small>Há {i*8+2} min · Monitorando</small></div><ChevronRight size={13}/></article>)}</section>
            <section className="card indicators"><Heading eyebrow="VISÃO GERENCIAL" title="Indicadores administrativos" />{[[Clock3,"Tempo médio","38 min"],[Zap,"Energia média","5.7 kWh"],[PlugZap,"Mais usado","Charger Beta"],[Smartphone,"Pagamento principal","Pix"],[BarChart3,"Maior movimento","18h–20h"]].map(([Icon,l,v])=><article key={String(l)}><span className="icon cyan"><Icon size={14}/></span><div><small>{String(l)}</small><strong>{String(v)}</strong></div></article>)}</section>
          </div>
        </div>
      </div>
    </main>
  </div>;
}
