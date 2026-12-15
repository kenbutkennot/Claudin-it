import { useEffect, useState } from 'react';
import { api, eur, type AgentProfile, type Quote } from '../api';

const TYPES: AgentProfile['type'][] = ['customer_support', 'finance_ops', 'marketing_email', 'data_ops'];
const TOOLS: AgentProfile['tools'] = ['read_only', 'email', 'refunds', 'payments', 'delete_data'];

const empty: AgentProfile = {
  name: '',
  company: '',
  type: 'customer_support',
  description: '',
  tools: ['email'],
  maxMoneyEur: 1000,
  humanApproval: false,
  safetyRules: [],
};

export default function AgentForm({ onRegistered }: { onRegistered: () => void }) {
  const [form, setForm] = useState<AgentProfile>(empty);
  const [rulesText, setRulesText] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const profile: AgentProfile = {
    ...form,
    name: form.name || 'Draft',
    company: form.company || 'Draft',
    safetyRules: rulesText.split('\n').map((s) => s.trim()).filter(Boolean),
  };

  // Live quote preview as the user types. TODO(team): debounce.
  useEffect(() => {
    if (!form.tools.length) return setQuote(null);
    api.quote(profile).then(setQuote).catch(() => setQuote(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(profile)]);

  const set = <K extends keyof AgentProfile>(k: K, v: AgentProfile[K]) => setForm((f) => ({ ...f, [k]: v }));
  const toggleTool = (t: AgentProfile['tools'][number]) =>
    set('tools', form.tools.includes(t) ? form.tools.filter((x) => x !== t) : [...form.tools, t]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const a = await api.register({ ...profile, name: form.name, company: form.company });
      setMsg(`Registered ${a.name}: risk ${a.riskScore}, premium ${eur(a.annualPremiumEur)}/yr`);
      setForm(empty);
      setRulesText('');
      onRegistered();
    } catch (err) {
      setMsg(`Error: ${(err as Error).message}`);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h2>Register an agent</h2>
      <label>Agent name<input required maxLength={80} value={form.name} onChange={(e) => set('name', e.target.value)} /></label>
      <label>Company<input required maxLength={80} value={form.company} onChange={(e) => set('company', e.target.value)} /></label>
      <label>
        Type
        <select value={form.type} onChange={(e) => set('type', e.target.value as AgentProfile['type'])}>
          {TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
        </select>
      </label>
      <label>What does it do?<textarea maxLength={1000} value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
      <fieldset>
        <legend>Tools it can use</legend>
        {TOOLS.map((t) => (
          <label key={t} className="inline">
            <input type="checkbox" checked={form.tools.includes(t)} onChange={() => toggleTool(t)} /> {t.replace('_', ' ')}
          </label>
        ))}
      </fieldset>
      <label>Max money it can touch (€)<input type="number" min={0} max={10_000_000} value={form.maxMoneyEur} onChange={(e) => set('maxMoneyEur', Number(e.target.value))} /></label>
      <label className="inline"><input type="checkbox" checked={form.humanApproval} onChange={(e) => set('humanApproval', e.target.checked)} /> A human approves risky actions</label>
      <label>Safety rules (one per line)<textarea value={rulesText} onChange={(e) => setRulesText(e.target.value)} /></label>

      {quote && (
        <div className="quote">
          <div><strong>Risk score:</strong> {quote.riskScore}/100</div>
          <div><strong>Premium:</strong> {eur(quote.annualPremiumEur)} / year</div>
          <ul>{quote.factors.map((f) => <li key={f.label}>{f.label}: <b>{f.points > 0 ? '+' : ''}{f.points}</b></li>)}</ul>
        </div>
      )}
      <button type="submit" disabled={!form.tools.length}>Register and price</button>
      {msg && <p className="msg">{msg}</p>}
    </form>
  );
}
