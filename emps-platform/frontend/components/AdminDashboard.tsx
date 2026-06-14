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

type Status = "Disponível" | "Em uso" | "Offline" | "Manutenção";
type Session = { id: string; customer: string; vehicle: string; charger: string; duration: string; energy: string; value: string };

const nav = [
  ["Dashboard", LayoutDashboard], ["Carregadores", PlugZap], ["Sessões", CalendarClock],
  ["Pagamentos", CreditCard], ["Relatórios", FileBarChart], ["Alertas", ShieldAlert], ["Configurações", Settings],
] as const;

const metrics = [
  ["Receita hoje", "R$ 1.284,50", "+12,4%", Banknote, "coral"],
  ["Receita no mês", "R$ 18.920,30", "+8,7%", CircleDollarSign, "purple"],
  ["Energia vendida hoje", "412.8 kWh", "+15,2%", Zap, "cyan"],
  ["Sessões hoje", "86", "+9 hoje", Users, "blue"],
  ["Sessões ativas", "4", "Em tempo real", Activity, "green"],
  ["Carregadores disponíveis", "8", "de 12 pontos", PlugZap, "green"],
  ["Taxa de ocupação", "67%", "+4,3%", Gauge, "orange"],
  ["Ticket médio", "R$ 24,80", "+R$ 1,42", WalletCards, "yellow"],
] as const;

const initialSessions: Session[] = [
  { id: "EMP-1042", customer: "João Silva", vehicle: "BYD Dolphin", charger: "Charger Alpha", duration: "24 min", energy: "5.4 kWh", value: "R$ 13,50" },
  { id: "EMP-1041", customer: "Maria Souza", vehicle: "Volvo EX30", charger: "Charger Beta", duration: "41 min", energy: "8.1 kWh", value: "R$ 22,68" },
  { id: "EMP-1040", customer: "Felipe Martins", vehicle: "BYD Song Plus", charger: "Charger Vega", duration: "18 min", energy: "4.6 kWh", value: "R$ 14,26" },
  { id: "EMP-1039", customer: "Ana Costa", vehicle: "Tesla Model 3", charger: "Charger Orion", duration: "12 min", energy: "2.9 kWh", value: "R$ 8,55" },
];

const chargers: Array<[string, string, string, Status, string, string, string, string]> = [
  ["EV-01", "Charger Alpha", "Vaga A01", "Disponível", "7.4 kW", "R$ 2,50/kWh", "31°C", "R$ 284,40"],
  ["EV-02", "Charger Beta", "Vaga A02", "Em uso", "11 kW", "R$ 2,80/kWh", "47°C", "R$ 412,12"],
  ["EV-03", "Charger Gamma", "Vaga B01", "Offline", "22 kW", "R$ 3,20/kWh", "--", "R$ 0,00"],
  ["EV-04", "Charger Delta", "Vaga B02", "Manutenção", "7.4 kW", "R$ 2,40/kWh", "28°C", "R$ 96,22"],
  ["EV-05", "Charger Orion", "Vaga C01", "Disponível", "11 kW", "R$ 2,95/kWh", "33°C", "R$ 231,58"],
  ["EV-06", "Charger Vega", "Vaga C02", "Em uso", "22 kW", "R$ 3,10/kWh", "39°C", "R$ 326,74"],
];

const hourly = [
  { hour: "06h", revenue: 90, energy: 32 }, { hour: "08h", revenue: 190, energy: 61 },
  { hour: "10h", revenue: 310, energy: 103 }, { hour: "12h", revenue: 430, energy: 139 },
  { hour: "14h", revenue: 360, energy: 121 }, { hour: "16h", revenue: 515, energy: 167 },
  { hour: "18h", revenue: 680, energy: 221 }, { hour: "20h", revenue: 590, energy: 193 },
  { hour: "22h", revenue: 420, energy: 137 },
];

const payments = [
  ["PAY-901", "EMP-1001", "João Silva", "Pix", "R$ 9,85", "Aprovado"],
  ["PAY-902", "EMP-1002", "Maria Souza", "Cartão", "R$ 24,64", "Aprovado"],
  ["PAY-903", "EMP-1003", "Carlos Lima", "Pix", "R$ 6,21", "Pendente"],
  ["PAY-904", "EMP-1004", "Ana Costa", "Carteira digital", "R$ 16,95", "Aprovado"],
];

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
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [time, setTime] = useState("01:33:09");
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const notify = (text: string) => { setToast(text); window.setTimeout(() => setToast(""), 2300); };
  const simulate = () => {
    setSessions((current) => [{ id: "EMP-1047", customer: "Lucas Ferreira", vehicle: "GWM Ora 03", charger: "Charger Orion", duration: "Agora", energy: "0.0 kWh", value: "R$ 0,00" }, ...current]);
    notify("Nova sessão simulada iniciada.");
  };
  const refresh = () => { setTime(new Date().toLocaleTimeString("pt-BR")); notify("Dados simulados atualizados."); };
  useEffect(() => { api.dashboard().then(setSummary).catch(() => undefined); }, []);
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
            {[[CarFront, "Cliente conectado", "João Silva", "purple"], [PlugZap, "Carregador EV", "Alpha · 7.4 kW", "blue"], [Zap, "kWh consumido", "5.4 kWh", "cyan"], [CircleDollarSign, "Valor calculado", "R$ 13,50", "orange"], [Check, "Pagamento", "Aprovado", "green"]].map(([Icon, label, value, tone], index) => <div className="flow-step" key={String(label)}><span className={`icon ${tone}`}><Icon size={19} /></span><small>{String(label)}</small><strong>{String(value)}</strong>{index < 4 && <ArrowRight size={13} />}</div>)}
          </div>
          <div className="flow-foot">{[["Sessão", "EMP-1042"], ["Duração", "24 min"], ["Tarifa atual", "R$ 2,50/kWh"], ["Projeção final", "R$ 28,40"]].map(([a,b]) => <div key={a}><small>{a}</small><strong>{b}</strong></div>)}<div><small>Progresso estimado <b>48%</b></small><i><em /></i></div></div>
        </section>

        <section><Heading eyebrow="MONITORAMENTO" title="Sessões ativas agora" action="Ver todas" /><div className="session-grid">{sessions.slice(0,4).map((s,index) => <article className="card session" key={s.id}><div><span className={`icon v${index}`}><CarFront size={19} /></span><StatusBadge status="Carregando" /></div><small>{s.id}</small><h3>{s.customer}</h3><p>{s.vehicle} · {s.charger}</p><div className="progress"><i><em style={{width:`${52+index*9}%`}} /></i><span>{s.duration}</span></div><div className="session-values"><div><small>Energia parcial</small><strong>{s.energy}</strong></div><div><small>Valor parcial</small><strong>{s.value}</strong></div></div></article>)}</div></section>

        <section><Heading eyebrow="INFRAESTRUTURA" title="Status dos carregadores" action="Gerenciar rede" /><div className="charger-grid">{chargers.map(([id,name,spot,status,power,price,temp,revenue]) => <article className="card charger" key={id}><div><span className={`icon ${status === "Disponível" ? "green" : status === "Em uso" ? "blue" : status === "Manutenção" ? "yellow" : "gray"}`}><PlugZap size={18} /></span><StatusBadge status={status} /><button><MoreHorizontal size={16} /></button></div><small>{id} · {spot}</small><h3>{name}</h3><div className="power"><small>Potência</small><strong>{power}</strong><b>{price}</b></div><div className="charger-values"><div><small>Temperatura</small><strong>{temp}</strong></div><div><small>Receita hoje</small><strong>{revenue}</strong></div><div><small>Energia entregue</small><strong>105.4 kWh</strong></div></div></article>)}</div></section>

        <div className="charts">
          <section className="card chart"><Heading eyebrow="DESEMPENHO FINANCEIRO" title="Receita por hora" /><div><ResponsiveContainer width="100%" height="100%"><AreaChart data={hourly} margin={{top:10,right:5,left:-25,bottom:0}}><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff5260" stopOpacity=".35" /><stop offset="100%" stopColor="#ff5260" stopOpacity="0" /></linearGradient></defs><CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false}/><XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><Tooltip/><Area type="monotone" dataKey="revenue" stroke="#ff5260" fill="url(#fill)" strokeWidth={2}/></AreaChart></ResponsiveContainer></div></section>
          <section className="card chart"><Heading eyebrow="CONSUMO COMERCIALIZADO" title="Energia vendida por hora" /><div><ResponsiveContainer width="100%" height="100%"><BarChart data={hourly} margin={{top:10,right:5,left:-25,bottom:0}}><CartesianGrid stroke="rgba(255,255,255,.05)" vertical={false}/><XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#68737e",fontSize:8}}/><Tooltip/><Bar dataKey="energy" fill="#51d9ee" radius={[5,5,2,2]}/></BarChart></ResponsiveContainer></div></section>
        </div>

        <div className="bottom">
          <section className="card payments"><Heading eyebrow="ÚLTIMAS TRANSAÇÕES" title="Pagamentos recentes" action="Ver extrato" /><div className="table-wrap"><table><thead><tr><th>Pagamento</th><th>Sessão</th><th>Cliente</th><th>Método</th><th>Valor</th><th>Status</th></tr></thead><tbody>{payments.map((p)=><tr key={p[0]}>{p.slice(0,5).map((v)=><td key={v}>{v}</td>)}<td><StatusBadge status={p[5]} /></td></tr>)}</tbody></table></div><div className="notice"><AlertTriangle size={14}/><strong>Modo simulado:</strong> nenhuma transação real é processada nesta versão.</div></section>
          <div className="side">
            <section className="card alerts"><Heading eyebrow="ATENÇÃO NECESSÁRIA" title="Alertas operacionais" />{["Charger Gamma offline há 2h.","Charger Beta com temperatura acima da média.","Pagamento pendente na sessão EMP-1003.","Pico de uso previsto entre 18h e 20h."].map((a,i)=><article key={a}><span className={`icon ${i===0?"coral":i===3?"blue":"yellow"}`}><AlertTriangle size={14}/></span><div><p>{a}</p><small>Há {i*8+2} min · Monitorando</small></div><ChevronRight size={13}/></article>)}</section>
            <section className="card indicators"><Heading eyebrow="VISÃO GERENCIAL" title="Indicadores administrativos" />{[[Clock3,"Tempo médio","38 min"],[Zap,"Energia média","5.7 kWh"],[PlugZap,"Mais usado","Charger Beta"],[Smartphone,"Pagamento principal","Pix"],[BarChart3,"Maior movimento","18h–20h"]].map(([Icon,l,v])=><article key={String(l)}><span className="icon cyan"><Icon size={14}/></span><div><small>{String(l)}</small><strong>{String(v)}</strong></div></article>)}</section>
          </div>
        </div>
      </div>
    </main>
  </div>;
}
