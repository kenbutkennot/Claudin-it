import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { seed } from '../src/data/seed';
import { Store } from '../src/store';

let app: ReturnType<typeof createApp>;
beforeEach(() => {
  const store = new Store();
  seed(store);
  app = createApp(store);
});

const valid = {
  name: 'Bot',
  company: 'Test Co',
  type: 'customer_support',
  description: 'test',
  tools: ['email', 'refunds'],
  maxMoneyEur: 1000,
  humanApproval: true,
  safetyRules: ['cap refunds'],
};

describe('API', () => {
  it('seeds agents, incidents and claims', async () => {
    expect((await request(app).get('/api/agents')).body.length).toBe(5);
    expect((await request(app).get('/api/incidents')).body.length).toBe(40);
    expect((await request(app).get('/api/claims')).body.length).toBeGreaterThan(0);
  });

  it('registers an agent with a score and premium', async () => {
    const res = await request(app).post('/api/agents').send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: expect.any(String), riskScore: expect.any(Number), annualPremiumEur: expect.any(Number) });
  });

  it('rejects invalid input with 400', async () => {
    const res = await request(app).post('/api/agents').send({ ...valid, tools: ['launch_missiles'] });
    expect(res.status).toBe(400);
  });

  it('full flow: simulate → claims → dashboard', async () => {
    const sim = await request(app).post('/api/simulate').send({ count: 100 });
    expect(sim.body.incidents.length).toBe(100);
    const dash = (await request(app).get('/api/dashboard')).body;
    const all = dash.find((r: { agentType: string }) => r.agentType === 'ALL');
    expect(all.agents).toBe(5);
    expect(all.lossRatio).toBeGreaterThanOrEqual(0);
  });
});
