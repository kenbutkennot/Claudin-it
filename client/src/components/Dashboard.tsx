import { eur, type DashboardRow } from '../api';

export default function Dashboard({ rows, onSimulate }: { rows: DashboardRow[]; onSimulate: (n: number) => void }) {
  const total = rows.find((r) => r.agentType === 'ALL');
  const byType = rows.filter((r) => r.agentType !== 'ALL');
  const maxRatio = Math.max(1, ...byType.map((r) => r.lossRatio));

  return (
    <section>
      {total && (
        <div className="kpis">
          <div className="kpi"><span>Premiums</span><strong>{eur(total.premiumsEur)}</strong></div>
          <div className="kpi"><span>Claims paid</span><strong>{eur(total.claimsPaidEur)}</strong></div>
          <div className="kpi"><span>Loss ratio</span><strong className={total.lossRatio > 1 ? 'bad' : 'good'}>{(total.lossRatio * 100).toFixed(0)}%</strong></div>
          <div className="kpi"><span>Agents insured</span><strong>{total.agents}</strong></div>
        </div>
      )}

      <div className="card">
        <div className="row-between">
          <h2>Loss ratio by agent type</h2>
          {/* TODO(bonus): stress test with 100 incidents plus a reserves-over-time chart */}
          <button onClick={() => onSimulate(100)}>Stress test: 100 incidents</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Agent type</th><th>Agents</th><th>Premiums</th><th>Claims</th><th>Paid</th><th>Loss ratio</th></tr></thead>
            <tbody>
              {byType.map((r) => (
                <tr key={r.agentType}>
                  <td>{r.agentType.replace('_', ' ')}</td>
                  <td>{r.agents}</td>
                  <td>{eur(r.premiumsEur)}</td>
                  <td>{r.claims}</td>
                  <td>{eur(r.claimsPaidEur)}</td>
                  <td>
                    <div className="bar"><div className={r.lossRatio > 1 ? 'bad' : 'good'} style={{ width: `${(r.lossRatio / maxRatio) * 100}%` }} /></div>
                    {(r.lossRatio * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">Loss ratio = claims paid ÷ premiums. Above 100% means we lose money on that segment.</p>
      </div>
    </section>
  );
}
