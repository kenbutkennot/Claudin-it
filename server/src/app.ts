import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { priceAgent } from './domain/pricing';
import { AGENT_TYPES, TOOLS } from './domain/types';
import type { Store } from './store';

// Every input is validated. Unknown fields are stripped and sizes are bounded.
export const agentProfileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  company: z.string().trim().min(1).max(80),
  type: z.enum(AGENT_TYPES),
  description: z.string().trim().max(1000).default(''),
  tools: z.array(z.enum(TOOLS)).min(1).max(TOOLS.length),
  maxMoneyEur: z.number().int().min(0).max(10_000_000),
  humanApproval: z.boolean(),
  safetyRules: z.array(z.string().trim().min(1).max(200)).max(10).default([]),
});

const simulateSchema = z.object({ count: z.number().int().min(1).max(1000).default(10) });

export function createApp(store: Store) {
  const app = express();
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.get('/api/agents', (_req, res) => res.json(store.agents));

  // Price without saving (live quote preview in the form).
  app.post('/api/quote', (req, res) => res.json(priceAgent(agentProfileSchema.parse(req.body))));

  app.post('/api/agents', (req, res) => res.status(201).json(store.registerAgent(agentProfileSchema.parse(req.body))));

  app.get('/api/incidents', (_req, res) => res.json(store.incidents));
  app.get('/api/claims', (_req, res) => res.json(store.claims));

  app.post('/api/simulate', (req, res) => res.json(store.simulate(simulateSchema.parse(req.body ?? {}).count)));

  app.get('/api/dashboard', (_req, res) => res.json(store.dashboard()));

  // Central error handler: validation → 400. Never leak stack traces.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError) return res.status(400).json({ error: 'Invalid input', issues: err.issues });
    console.error(err);
    res.status(500).json({ error: 'Internal error' });
  });

  return app;
}
