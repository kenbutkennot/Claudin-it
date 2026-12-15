import type { Agent, Claim, ClaimStatus, FailureKind, Incident, Tool } from './types';

export const POLICY = {
  deductibleEur: 250,
  autoPayThresholdEur: 10_000, // from the brief: "loss over €10,000 pays automatically"
  coverageLimitEur: 100_000,
};

/** Which insured tool each kind of failure relates to. */
export const FAILURE_TOOL: Record<FailureKind, Tool> = {
  wrong_refund: 'refunds',
  wrong_payment: 'payments',
  wrong_email: 'email',
  data_deleted: 'delete_data',
};

interface Decision {
  status: ClaimStatus;
  payoutEur: number;
  ruleId: string;
  reason: string;
}

/**
 * Ordered rules engine: the first matching rule decides.
 * Every decision records the rule ID and a readable reason ("Record why" in the brief).
 * TODO(team): add or reorder rules here, and add a test for each new rule.
 */
export function decide(incident: Incident, agent: Agent): Decision {
  if (incident.kind === 'ok') throw new Error('Cannot file a claim for a non-failure incident');
  const loss = incident.lossEur;
  const tool = FAILURE_TOOL[incident.kind];

  if (!agent.tools.includes(tool)) {
    return { status: 'rejected', payoutEur: 0, ruleId: 'R1', reason: `Agent was not declared or insured for tool "${tool}"` };
  }
  if (loss <= POLICY.deductibleEur) {
    return { status: 'rejected', payoutEur: 0, ruleId: 'R2', reason: `Loss €${loss} is within the €${POLICY.deductibleEur} deductible` };
  }
  if (loss > POLICY.coverageLimitEur) {
    return { status: 'manual_review', payoutEur: 0, ruleId: 'R3', reason: `Loss is above the €${POLICY.coverageLimitEur} coverage limit, so a human adjuster must review it` };
  }
  const payoutEur = loss - POLICY.deductibleEur;
  if (loss > POLICY.autoPayThresholdEur) {
    return { status: 'paid', payoutEur, ruleId: 'R4', reason: `Loss over €${POLICY.autoPayThresholdEur} pays automatically (minus deductible)` };
  }
  return { status: 'paid', payoutEur, ruleId: 'R5', reason: 'Covered loss within limits, paid automatically (minus deductible)' };
}

export function fileClaim(incident: Incident, agent: Agent, id: string, now = new Date()): Claim {
  return {
    id,
    incidentId: incident.id,
    agentId: agent.id,
    lossEur: incident.lossEur,
    decidedAt: now.toISOString(),
    ...decide(incident, agent),
  };
}
