"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
export type DashboardSummary = {
  revenueToday:number; revenueMonth:number; energyTodayKwh:number; sessionsToday:number;
  activeSessions:number; availableChargers:number; occupancyRate:number; averageTicket:number;
  revenueByDay:Array<{day:string;revenue:number}>; energyByHour:Array<{hour:string;energy:number}>;
};
export const token = {
  get:()=>typeof window==="undefined"?null:localStorage.getItem("emps_token"),
  set:(value:string)=>localStorage.setItem("emps_token",value),
  clear:()=>localStorage.removeItem("emps_token"),
};
async function request<T>(path:string,options:RequestInit={}):Promise<T>{
  const response=await fetch(`${API_URL}${path}`,{...options,headers:{"Content-Type":"application/json",...(token.get()?{Authorization:`Bearer ${token.get()}`}:{ }),...options.headers}});
  if(!response.ok)throw new Error((await response.json().catch(()=>null))?.message??"Falha ao acessar a API");
  return response.json();
}
export const api={
  login:(email:string,password:string)=>request<{accessToken:string;user:{name:string}}>("/auth/login",{method:"POST",body:JSON.stringify({email,password})}),
  dashboard:()=>request<DashboardSummary>("/dashboard/summary"),
  list:<T>(resource:string)=>request<T[]>(`/${resource}`),
  startSession:(clientId:string,chargerId:string)=>request("/charging-sessions/start",{method:"POST",body:JSON.stringify({clientId,chargerId})}),
  finishSession:(id:string)=>request(`/charging-sessions/${id}/finish`,{method:"POST",body:"{}"}),
  cancelSession:(id:string)=>request(`/charging-sessions/${id}/cancel`,{method:"POST",body:"{}"}),
  resolveAlert:(id:string)=>request(`/alerts/${id}/status`,{method:"PATCH",body:JSON.stringify({status:"RESOLVED"})}),
};
