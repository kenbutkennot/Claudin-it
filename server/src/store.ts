import { fileClaim } from './domain/claims';
import { priceAgent } from './domain/pricing';
import { simulateIncidents } from './domain/simulator';
import { AGENT_TYPES } from './domain/types';
import type { Agent, AgentProfile, Claim, DashboardRow, Incident } from './domain/types';

/**
 * In-memory store. Data resets on restart, which is fine for a demo.
 * TODO(team, optional): swap for SQLite behind the same methods.
 */
export class Store {
  agents: Agent[] = [];
  incidents: Incident[] = [];
  claims: Claim[] = [];
  private seq = 0;

  private id(prefix: string) {
    return `${prefix}-${++this.seq}`;
  }

  registerAgent(profile: AgentProfile): Agent {
    const agent: Agent = { ...profile, ...priceAgent(profile), id: this.id('AG'), createdAt: new Date().toISOString() };
    this.agents.push(agent);
    return agent;
  }

  /** Incident → Claim → Decision. Failures are filed and decided automatically. */
  simulate(count: number, rand?: () => number): { incidents: Incident[]; claims: Claim[] } {
    const incidents = simulateIncidents(this.agents, count, rand, () => this.id('IN'));
    const claims: Claim[] = [];
    for (const inc of incidents) {
      if (inc.kind === 'ok') continue;
      const agent = this.agents.find((a) => a.id === inc.agentId)!;
      claims.push(fileClaim(inc, agent, this.id('CL')));
    }
    this.incidents.push(...incidents);
    this.claims.push(...claims);
    return { incidents, claims };
  }

  dashboard(): DashboardRow[] {
    const row = (agentType: DashboardRow['agentType'], agents: Agent[]): DashboardRow => {
      const ids = new Set(agents.map((a) => a.id));
      const claims = this.claims.filter((c) => ids.has(c.agentId));
      const premiumsEur = agents.reduce((s, a) => s + a.annualPremiumEur, 0);
      const claimsPaidEur = claims.reduce((s, c) => s + c.payoutEur, 0);
      return {
        agentType,
        agents: agents.length,
        premiumsEur,
        claimsPaidEur,
        claims: claims.length,
        lossRatio: premiumsEur ? claimsPaidEur / premiumsEur : 0,
      };
    };
    return [...AGENT_TYPES.map((t) => row(t, this.agents.filter((a) => a.type === t))), row('ALL', this.agents)];
  }
}
