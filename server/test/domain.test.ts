import { describe, expect, it } from 'vitest';
import { decide, POLICY } from '../src/domain/claims';
import { priceAgent } from '../src/domain/pricing';
import { mulberry32, simulateIncidents } from '../src/domain/simulator';
import type { Agent, AgentProfile, Incident } from '../src/domain/types';

const profile: AgentProfile = {
  name: 'T',
  company: 'Test Co',
  type: 'finance_ops',
  description: '',
  tools: ['payments'],
  maxMoneyEur: 100_000,
  humanApproval: false,
  safetyRules: [],
};
const agent: Agent = { ...profile, ...priceAgent(profile), id: 'AG-1', createdAt: '' };
const incident = (over: Partial<Incident>): Incident => ({
  id: 'IN-1', agentId: 'AG-1', at: '', kind: 'wrong_payment', lossEur: 1000, summary: '', ...over,
});

describe('pricing', () => {
  it('is deterministic and explains itself', () => {
    const q = priceAgent(profile);
    expect(q).toEqual(priceAgent(profile));
    expect(q.factors.reduce((s, f) => s + f.points, 0)).toBe(q.riskScore);
  });

  it('human approval and safety rules lower the premium', () => {
    const safer = priceAgent({ ...profile, humanApproval: true, safetyRules: ['a', 'b'] });
    expect(safer.riskScore).toBeLessThan(priceAgent(profile).riskScore);
    expect(safer.annualPremiumEur).toBeLessThan(priceAgent(profile).annualPremiumEur);
  });

  it('keeps score within 0..100', () => {
    const max = priceAgent({ ...profile, tools: ['email', 'refunds', 'payments', 'delete_data'], maxMoneyEur: 10_000_000 });
    expect(max.riskScore).toBe(100);
    const min = priceAgent({ ...profile, type: 'marketing_email', tools: ['read_only'], maxMoneyEur: 0, humanApproval: true, safetyRules: ['a', 'b', 'c'] });
    expect(min.riskScore).toBe(0);
  });
});

describe('claim rules', () => {
  it('R1 rejects tools the agent was not insured for', () => {
    expect(decide(incident({ kind: 'data_deleted' }), agent).ruleId).toBe('R1');
  });
  it('R2 rejects losses within the deductible', () => {
    expect(decide(incident({ lossEur: POLICY.deductibleEur }), agent)).toMatchObject({ ruleId: 'R2', status: 'rejected' });
  });
  it('R3 sends losses above the limit to manual review', () => {
    expect(decide(incident({ lossEur: 150_000 }), agent)).toMatchObject({ ruleId: 'R3', status: 'manual_review' });
  });
  it('R4 auto-pays losses over €10,000 minus deductible', () => {
    expect(decide(incident({ lossEur: 50_000 }), agent)).toMatchObject({ ruleId: 'R4', status: 'paid', payoutEur: 49_750 });
  });
  it('R5 auto-pays other covered losses', () => {
    expect(decide(incident({ lossEur: 1000 }), agent)).toMatchObject({ ruleId: 'R5', payoutEur: 750 });
  });
  it('refuses to decide a non-failure', () => {
    expect(() => decide(incident({ kind: 'ok' }), agent)).toThrow();
  });
});

describe('simulator', () => {
  it('is reproducible with a seed', () => {
    let n = 0;
    const run = () => simulateIncidents([agent], 20, mulberry32(7), () => `IN-${n++}`, 0).map((i) => [i.kind, i.lossEur]);
    expect(run()).toEqual(run());
  });
});
