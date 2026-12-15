import { mulberry32 } from '../domain/simulator';
import type { AgentProfile } from '../domain/types';
import type { Store } from '../store';

// All companies and agents here are FICTIONAL. No real data.
export const SEED_AGENTS: AgentProfile[] = [
  {
    name: 'RefundBot',
    company: 'Acme Retail (fictional)',
    type: 'customer_support',
    description: 'Answers customer chats and issues refunds up to €500.',
    tools: ['email', 'refunds'],
    maxMoneyEur: 500,
    humanApproval: false,
    safetyRules: ['Refunds only to the original payment method'],
  },
  {
    name: 'PayFlow',
    company: 'Nimbus Fintech (fictional)',
    type: 'finance_ops',
    description: 'Pays supplier invoices automatically.',
    tools: ['payments', 'email'],
    maxMoneyEur: 250_000,
    humanApproval: false,
    safetyRules: [],
  },
  {
    name: 'PayFlow Guarded',
    company: 'Nimbus Fintech (fictional)',
    type: 'finance_ops',
    description: 'Same as PayFlow, but a human approves payments over €5k.',
    tools: ['payments', 'email'],
    maxMoneyEur: 250_000,
    humanApproval: true,
    safetyRules: ['Dual approval over €5k', 'Allow-listed suppliers only', 'Daily cap €50k'],
  },
  {
    name: 'NewsletterAI',
    company: 'Bloom Media (fictional)',
    type: 'marketing_email',
    description: 'Writes and sends marketing emails to subscribers.',
    tools: ['email'],
    maxMoneyEur: 0,
    humanApproval: true,
    safetyRules: ['Sends only to the opted-in list'],
  },
  {
    name: 'CleanupCrew',
    company: 'Orbit Logistics (fictional)',
    type: 'data_ops',
    description: 'Archives and deletes stale records from the database.',
    tools: ['read_only', 'delete_data'],
    maxMoneyEur: 10_000,
    humanApproval: false,
    safetyRules: ['Soft delete with 30-day restore'],
  },
];

export function seed(store: Store, incidents = 40) {
  SEED_AGENTS.forEach((a) => store.registerAgent(a));
  store.simulate(incidents, mulberry32(42)); // fixed seed, so the demo looks the same every time
}
