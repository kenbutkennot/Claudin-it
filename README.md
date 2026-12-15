# AgentGuard: Insure the Agent

**Problem chosen:** D · *Insure the Agent* (APAC Engineering Hack-a-thon, 15 Dec 2026)

A mini insurance company for AI agents. Register an agent, get a **risk score and
premium**, simulate a feed of incidents, and watch failures turn into **claims that are
decided automatically** by explainable rules. A **dashboard** shows premiums, claims
paid and loss ratio per agent type.

> Runs locally only. All data is fictional.

## Main features

- **Register and price:** agent type, tools (email / refunds / payments / delete data),
  money exposure, human approval and safety rules give a risk score from 0 to 100, an
  annual premium, and a factor breakdown.
- **Simulate incidents:** a seeded fake event feed. Riskier agents fail more often.
- **Automatic claims:** ordered rules R1–R5 (e.g. *"loss over €10,000 pays
  automatically"*). Each decision records its rule and reason.
- **Dashboard:** premiums, claims paid and loss ratio per agent type, plus a stress
  test button.
- **Seed data:** 5 agents and 40 incidents are loaded at startup, so the demo works
  straight away.

## How to run

Requires Node 20 or later.

```bash
npm install
npm run dev        # API on http://127.0.0.1:3001, UI on http://127.0.0.1:5173
npm test           # unit and API tests (Vitest + Supertest)
npm run typecheck
```

## Project layout

```
server/src/domain/   pure logic: pricing.ts, claims.ts (rules), simulator.ts, types.ts
server/src/store.ts  in-memory store (Incident → Claim → Decision → Dashboard)
server/src/app.ts    REST API + zod validation
server/src/data/     fictional seed data
server/test/         tests
client/src/          React UI (Dashboard, Agents, Incidents & claims)
docs/                IDEA.md, TEAM.md, DEMO_QUESTIONS.md
AI_JOURNAL.md        AI working journal
```

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/agents` | List insured agents |
| POST | `/api/quote` | Price a profile without saving it |
| POST | `/api/agents` | Register and price an agent |
| POST | `/api/simulate` `{count}` | Generate incidents and decide claims automatically |
| GET | `/api/incidents`, `/api/claims` | Event feed and decisions |
| GET | `/api/dashboard` | Premiums, claims paid and loss ratio per agent type |

## Known limitations

- In-memory storage: data resets when the server restarts.
- The pricing weights are illustrative, not actuarial.
- No authentication (single-user local demo).
- Premiums are annual, but the simulated incidents cover an arbitrary period, so the
  loss ratio is only indicative.

## Docs

- [Idea and scope](docs/IDEA.md)
- [Team and plan](docs/TEAM.md)
- [Judge questions](docs/DEMO_QUESTIONS.md)
- [AI journal](AI_JOURNAL.md)
