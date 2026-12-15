# The 8 judge questions: draft answers

Fill these in as we build. They go straight into the slides.

| # | Question | Our answer (draft) |
|---|----------|--------------------|
| 01 | **Team operation:** who is doing what? | See [TEAM.md](TEAM.md). |
| 02 | **Work tracking:** how did we track work? | GitHub Issues + a Projects board (To do / Doing / Done), one issue per task, small commits that reference issues. |
| 03 | **Architecture:** what, and why? | A React SPA talks to a REST API. The API is split into routes (validation), the **domain layer** (pure functions: pricing, claim rules, simulator) and a store (in-memory). Pure domain functions are easy to test and explain. The store sits behind one class, so we could swap in SQLite later. |
| 04 | **Stack:** what, and why? | TypeScript end to end (one language for the whole team, with types shared between client and server). Express + zod on the server, React + Vite on the client, Vitest + Supertest for tests. All of it is quick to set up and runs locally with `npm run dev`. |
| 05 | **Responsive design:** desktop, tablet, mobile? | CSS grid and flex with breakpoints. Tables scroll sideways on small screens and the form becomes one column. TODO: screenshots at 3 widths. |
| 06 | **Quality:** how did we keep it high? | Strict TypeScript, a domain layer with no I/O, a typecheck in CI, PR review between teammates, and small commits. |
| 07 | **Automation:** what tests? | Unit tests for pricing and every claim rule (R1–R5), a deterministic simulator test (seeded RNG), and API tests with Supertest. GitHub Actions runs typecheck and tests on every push. |
| 08 | **Security:** what practices? | The server binds to 127.0.0.1 only, zod validates every input, there is a request size limit, helmet sets headers, there are no secrets in the repo, data is fake, and there is a prompt-injection design for the LLM bonus (the LLM suggests and the schema and code decide). |
