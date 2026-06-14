"use client";
import Link from "next/link";
import {AlertTriangle,ArrowLeft,CheckCircle2,LoaderCircle,RefreshCw,Zap} from "lucide-react";
import {useEffect,useState} from "react";
import {api} from "@/services/api";
const labels:Record<string,string>={chargers:"Carregadores","charging-sessions":"Sessões",payments:"Pagamentos",clients:"Clientes",alerts:"Alertas"};
const hidden=new Set(["passwordHash","updatedAt","createdAt"]);
function text(value:unknown):string{if(value==null)return"—";if(typeof value==="object"){const item=value as Record<string,unknown>;return String(item.name??item.code??item.status??"Detalhes")}if(typeof value==="number")return value.toLocaleString("pt-BR",{maximumFractionDigits:2});return String(value).replaceAll("_"," ")}
export function OperationalPage({resource}:{resource:string}){
 const[rows,setRows]=useState<Record<string,unknown>[]>([]);const[error,setError]=useState("");const[loading,setLoading]=useState(true);
 const load=()=>{setLoading(true);setError("");api.list<Record<string,unknown>>(resource).then(setRows).catch(e=>setError(e.message)).finally(()=>setLoading(false))};useEffect(load,[resource]);
 const keys=rows[0]?Object.keys(rows[0]).filter(k=>!hidden.has(k)).slice(0,8):[];
 async function action(row:Record<string,unknown>){if(resource==="charging-sessions")await api.finishSession(String(row.id));if(resource==="alerts")await api.resolveAlert(String(row.id));load()}
 return <main className="op-page"><header><Link href="/dashboard"><ArrowLeft size={18}/></Link><div><small>EMPS / OPERAÇÃO</small><h1>{labels[resource]}</h1></div><button onClick={load}><RefreshCw size={15}/>Atualizar</button></header><section className="op-content"><div className="op-title"><span><Zap size={20}/></span><div><h2>Gestão de {labels[resource].toLowerCase()}</h2><p>Dados sincronizados diretamente com a API EMPS.</p></div></div>{loading&&<div className="op-state"><LoaderCircle className="spin"/>Carregando dados reais...</div>}{error&&<div className="op-state error"><AlertTriangle/> {error}. Inicie o back-end e faça login novamente.</div>}{!loading&&!error&&<div className="card op-table"><table><thead><tr>{keys.map(k=><th key={k}>{k}</th>)}{["charging-sessions","alerts"].includes(resource)&&<th>Ação</th>}</tr></thead><tbody>{rows.map((row,index)=><tr key={String(row.id??index)}>{keys.map(k=><td key={k}>{text(row[k])}</td>)}{["charging-sessions","alerts"].includes(resource)&&<td>{String(row.status)==="ACTIVE"||resource==="alerts"&&String(row.status)!=="RESOLVED"?<button onClick={()=>action(row)}><CheckCircle2 size={13}/>{resource==="alerts"?"Resolver":"Finalizar"}</button>:null}</td>}</tr>)}</tbody></table>{rows.length===0&&<p className="op-empty">Nenhum registro encontrado.</p>}</div>}</section></main>;
}
