"use client";
import {FormEvent,useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowRight,LockKeyhole,Mail,PlugZap,Zap} from "lucide-react";
import {api,token} from "@/services/api";
export default function LoginPage(){
 const router=useRouter();const[email,setEmail]=useState("admin@emps.com");const[password,setPassword]=useState("admin123");const[error,setError]=useState("");const[loading,setLoading]=useState(false);
 async function submit(event:FormEvent){event.preventDefault();setLoading(true);setError("");try{const result=await api.login(email,password);token.set(result.accessToken);router.push("/dashboard")}catch(e){setError(e instanceof Error?e.message:"Não foi possível entrar")}finally{setLoading(false)}}
 return <main className="login-page"><section className="login-hero"><div className="login-brand"><span><Zap size={26}/></span><strong>EMPS</strong></div><p>ENERGY MONETIZATION PLATFORM</p><h1>Energia que vira<br/><em>resultado.</em></h1><div className="login-flow"><span><PlugZap size={18}/> Conexão</span><i/><span><Zap size={18}/> Energia</span><i/><span>R$ Receita</span></div></section><section className="login-panel"><form className="card login-card" onSubmit={submit}><small>ACESSO ADMINISTRATIVO</small><h2>Bem-vindo ao EMPS</h2><p>Entre para acompanhar sua operação em tempo real.</p><label><span>E-mail</span><div><Mail size={16}/><input value={email} onChange={e=>setEmail(e.target.value)} type="email"/></div></label><label><span>Senha</span><div><LockKeyhole size={16}/><input value={password} onChange={e=>setPassword(e.target.value)} type="password"/></div></label>{error&&<b className="login-error">{error}</b>}<button disabled={loading}>{loading?"Conectando...":"Entrar no painel"}<ArrowRight size={16}/></button><aside><strong>Credenciais de demonstração</strong><span>admin@emps.com / admin123</span></aside></form></section></main>;
}
