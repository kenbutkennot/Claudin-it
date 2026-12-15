import { useCallback, useEffect, useState } from 'react';
import { api, type Agent, type Claim, type DashboardRow, type Incident } from './api';
import AgentForm from './components/AgentForm';
import AgentList from './components/AgentList';
import ClaimsTable from './components/ClaimsTable';
import Dashboard from './components/Dashboard';

type Tab = 'dashboard' | 'agents' | 'claims';

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [dashboard, setDashboard] = useState<DashboardRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [a, i, c, d] = await Promise.all([api.agents(), api.incidents(), api.claims(), api.dashboard()]);
      setAgents(a);
      setIncidents(i);
      setClaims(c);
      setDashboard(d);
      setError(null);
    } catch (e) {
      setError(`Cannot reach the API. Is the server running? (${(e as Error).message})`);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const simulate = async (count: number) => {
    await api.simulate(count);
    await refresh();
  };

  return (
    <div className="app">
      <header>
        <h1>🛡️ AgentGuard</h1>
        <p className="tagline">Insurance for AI agents: register, price, and pay claims automatically.</p>
        <nav>
          {(['dashboard', 'agents', 'claims'] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
              {t === 'dashboard' ? 'Dashboard' : t === 'agents' ? 'Agents' : 'Incidents & claims'}
            </button>
          ))}
        </nav>
      </header>

      {error && <div className="error">{error}</div>}

      <main>
        {tab === 'dashboard' && <Dashboard rows={dashboard} onSimulate={simulate} />}
        {tab === 'agents' && (
          <div className="two-col">
            <AgentForm onRegistered={refresh} />
            <AgentList agents={agents} />
          </div>
        )}
        {tab === 'claims' && <ClaimsTable agents={agents} incidents={incidents} claims={claims} onSimulate={simulate} />}
      </main>
      <footer>Demo only. All data is fictional. Runs locally.</footer>
    </div>
  );
}
