import { eur, type Agent, type Claim, type Incident } from '../api';

interface Props {
  agents: Agent[];
  incidents: Incident[];
  claims: Claim[];
  onSimulate: (n: number) => void;
}

export default function ClaimsTable({ agents, incidents, claims, onSimulate }: Props) {
  const agentName = (id: string) => agents.find((a) => a.id === id)?.name ?? id;
  const incidentById = new Map(incidents.map((i) => [i.id, i]));
  const failures = incidents.filter((i) => i.kind !== 'ok').length;

  return (
    <section className="card">
      <div className="row-between">
        <h2>Incident → Claim → Decision</h2>
        <button onClick={() => onSimulate(10)}>Simulate 10 incidents</button>
      </div>
      <p>{incidents.length} incidents in the feed, {failures} failures, {claims.length} claims decided automatically.</p>
      {/* TODO(team): filter by status, show newest first, click a row for details */}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Claim</th><th>Agent</th><th>What happened</th><th>Loss</th><th>Decision</th><th>Payout</th><th>Why</th></tr></thead>
          <tbody>
            {[...claims].reverse().map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{agentName(c.agentId)}</td>
                <td>{incidentById.get(c.incidentId)?.summary}</td>
                <td>{eur(c.lossEur)}</td>
                <td><span className={`status ${c.status}`}>{c.status.replace('_', ' ')}</span></td>
                <td>{eur(c.payoutEur)}</td>
                <td><code>{c.ruleId}</code> {c.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
