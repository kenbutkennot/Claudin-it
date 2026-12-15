import { eur, type Agent } from '../api';

export default function AgentList({ agents }: { agents: Agent[] }) {
  return (
    <section className="card">
      <h2>Insured agents ({agents.length})</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Agent</th><th>Type</th><th>Tools</th><th>Risk</th><th>Premium / yr</th></tr></thead>
          <tbody>
            {agents.map((a) => (
              <tr key={a.id}>
                <td><strong>{a.name}</strong><br /><small>{a.company}</small></td>
                <td>{a.type.replace('_', ' ')}</td>
                <td>{a.tools.join(', ')}</td>
                <td><span className={`risk ${a.riskScore >= 60 ? 'high' : a.riskScore >= 30 ? 'mid' : 'low'}`}>{a.riskScore}</span></td>
                <td>{eur(a.annualPremiumEur)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
