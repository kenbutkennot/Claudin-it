// Types are shared with the server (type-only import, erased at build time).
import type { Agent, AgentProfile, Claim, DashboardRow, Incident, Quote } from '../../server/src/domain/types';
export type { Agent, AgentProfile, Claim, DashboardRow, Incident, Quote };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? res.statusText);
  return res.json();
}
const post = <T,>(path: string, body: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(body) });

export const api = {
  agents: () => call<Agent[]>('/agents'),
  incidents: () => call<Incident[]>('/incidents'),
  claims: () => call<Claim[]>('/claims'),
  dashboard: () => call<DashboardRow[]>('/dashboard'),
  quote: (p: AgentProfile) => post<Quote>('/quote', p),
  register: (p: AgentProfile) => post<Agent>('/agents', p),
  simulate: (count: number) => post<{ incidents: Incident[]; claims: Claim[] }>('/simulate', { count }),
};

export const eur = (n: number) => `€${Math.round(n).toLocaleString('en')}`;
