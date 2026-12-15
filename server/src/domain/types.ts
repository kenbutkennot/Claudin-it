// Shared domain types. The client imports these too (type-only), so keep this file free of runtime deps.

export const AGENT_TYPES = ['customer_support', 'finance_ops', 'marketing_email', 'data_ops'] as const;
export type AgentType = (typeof AGENT_TYPES)[number];

export const TOOLS = ['read_only', 'email', 'refunds', 'payments', 'delete_data'] as const;
export type Tool = (typeof TOOLS)[number];

/** What the customer tells us when registering an agent. */
export interface AgentProfile {
  name: string;
  company: string;
  type: AgentType;
  description: string;
  tools: Tool[];
  maxMoneyEur: number;
  humanApproval: boolean;
  safetyRules: string[];
}

export interface RiskFactor {
  label: string;
  points: number;
}

export interface Quote {
  riskScore: number; // 0..100
  annualPremiumEur: number;
  factors: RiskFactor[]; // explains the score (and powers the "risk coach" bonus)
}

export interface Agent extends AgentProfile, Quote {
  id: string;
  createdAt: string;
}

export type FailureKind = 'wrong_refund' | 'wrong_payment' | 'wrong_email' | 'data_deleted';
export type IncidentKind = 'ok' | FailureKind;

export interface Incident {
  id: string;
  agentId: string;
  at: string;
  kind: IncidentKind;
  lossEur: number;
  summary: string;
}

export type ClaimStatus = 'paid' | 'rejected' | 'manual_review';

export interface Claim {
  id: string;
  incidentId: string;
  agentId: string;
  lossEur: number;
  payoutEur: number;
  status: ClaimStatus;
  ruleId: string;
  reason: string;
  decidedAt: string;
}

export interface DashboardRow {
  agentType: AgentType | 'ALL';
  agents: number;
  premiumsEur: number;
  claimsPaidEur: number;
  claims: number;
  lossRatio: number; // claimsPaid / premiums
}
