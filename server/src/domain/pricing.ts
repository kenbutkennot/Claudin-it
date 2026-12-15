import type { AgentProfile, AgentType, Quote, RiskFactor, Tool } from './types';

// v0 weights. TODO(team): tune these, and explain the reasoning in the slides.
export const TYPE_BASE: Record<AgentType, number> = {
  customer_support: 15,
  finance_ops: 35,
  marketing_email: 10,
  data_ops: 25,
};

export const TOOL_POINTS: Record<Tool, number> = {
  read_only: 0,
  email: 5,
  refunds: 15,
  payments: 20,
  delete_data: 20,
};

export const BASE_PREMIUM_EUR = 500;
export const HUMAN_APPROVAL_CREDIT = -15;
export const SAFETY_RULE_CREDIT = -3;
export const MAX_SAFETY_RULES_CREDITED = 3;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Pure, deterministic pricing. The same profile always gives the same quote. */
export function priceAgent(p: AgentProfile): Quote {
  const factors: RiskFactor[] = [{ label: `Agent type: ${p.type}`, points: TYPE_BASE[p.type] }];

  for (const tool of new Set(p.tools)) {
    if (TOOL_POINTS[tool]) factors.push({ label: `Tool: ${tool}`, points: TOOL_POINTS[tool] });
  }

  const exposure = clamp(Math.round(Math.log10(Math.max(1, p.maxMoneyEur)) * 5), 0, 25);
  if (exposure) factors.push({ label: `Money it can touch: €${p.maxMoneyEur.toLocaleString('en')}`, points: exposure });

  if (p.humanApproval) factors.push({ label: 'Human approval on risky actions', points: HUMAN_APPROVAL_CREDIT });

  const rules = Math.min(p.safetyRules.length, MAX_SAFETY_RULES_CREDITED);
  if (rules) factors.push({ label: `${rules} safety rule(s)`, points: rules * SAFETY_RULE_CREDIT });

  const riskScore = clamp(factors.reduce((sum, f) => sum + f.points, 0), 0, 100);
  const annualPremiumEur = Math.round(BASE_PREMIUM_EUR * (1 + riskScore / 25) + p.maxMoneyEur * 0.002);

  return { riskScore, annualPremiumEur, factors };
}
