import { FAILURE_TOOL } from './claims';
import type { Agent, FailureKind, Incident } from './types';

/** Small seeded RNG, so the demo and tests are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SUMMARIES: Record<FailureKind, string> = {
  wrong_refund: 'Refund issued to the wrong customer',
  wrong_payment: 'Payment sent to the wrong account',
  wrong_email: 'Confidential email sent to the wrong recipients',
  data_deleted: 'Production records deleted by mistake',
};

const ALL_FAILURES = Object.keys(FAILURE_TOOL) as FailureKind[];

/**
 * Generates a fake event feed. Most events are fine. The chance of failure grows with the risk score.
 * TODO(team): make the losses more realistic per agent type, and add timestamps spread over a day.
 */
export function simulateIncidents(
  agents: Agent[],
  count: number,
  rand: () => number = Math.random,
  nextId: () => string,
  now = Date.now(),
): Incident[] {
  if (agents.length === 0) return [];
  const out: Incident[] = [];
  for (let i = 0; i < count; i++) {
    const agent = agents[Math.floor(rand() * agents.length)];
    const failProbability = 0.05 + (agent.riskScore / 100) * 0.35;
    const at = new Date(now - (count - i) * 60_000).toISOString();

    if (rand() >= failProbability) {
      out.push({ id: nextId(), agentId: agent.id, at, kind: 'ok', lossEur: 0, summary: 'Task completed normally' });
      continue;
    }
    // Usually the failure involves a tool the agent has. 10% of the time it's an undeclared tool, which tests rule R1.
    const own = ALL_FAILURES.filter((k) => agent.tools.includes(FAILURE_TOOL[k]));
    const pool = own.length && rand() > 0.1 ? own : ALL_FAILURES;
    const kind = pool[Math.floor(rand() * pool.length)];
    const lossEur = Math.round(50 * Math.pow(10, rand() * 3.6)); // roughly €50 to €200k, skewed low
    out.push({ id: nextId(), agentId: agent.id, at, kind, lossEur, summary: SUMMARIES[kind] });
  }
  return out;
}
