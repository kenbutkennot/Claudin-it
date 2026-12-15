# Team and plan

## Roles (edit names)

| Person | Role | Owns |
|--------|------|------|
| _name_ | Backend | `server/src/domain/*`: pricing, claim rules, simulator |
| _name_ | Frontend | `client/src/*`: forms, tables, dashboard, responsive CSS |
| _name_ | QA / tests | `server/test/*`, CI, the manual test checklist |
| _name_ | BA / demo | README, AI journal, slides, the 8 judge answers, timing the demo |

## Timeline (build runs 9:00 to 12:00, code freeze at 12:00)

| Time | Goal |
|------|------|
| 9:00 | Agree the scope from [IDEA.md](IDEA.md). Everyone runs `npm install && npm run dev`. |
| 9:20 | Create GitHub issues for the tasks below and assign them. |
| 9:40 | Build the core flow end to end. Commit often. |
| 11:00 | Harden: tests, security, mobile layout. Bonus only if the core works. |
| 11:30 | Freeze features. Finish the README, AI journal and slides. Rehearse. |
| **12:00** | **Code freeze.** Only the slides may change after this. |

## Starter task list (copy into GitHub issues)

- [ ] Tune the pricing weights and agree on the formula
- [ ] Agent registration form: validation errors shown in the UI
- [ ] Live quote preview while typing (`POST /api/quote`)
- [ ] Simulator: realistic incident summaries per tool
- [ ] Claims table: filter by status, show rule and reason
- [ ] Dashboard: loss ratio per agent type (bars)
- [ ] Tests: one per claim rule, plus an API test for registration
- [ ] Responsive check at 375px, 768px and 1280px, with screenshots for the slides
- [ ] Bonus: risk coach (use `factors` from the quote)
- [ ] Bonus: stress test with 100 incidents and a reserve chart
- [ ] Slides: the 8 questions from [DEMO_QUESTIONS.md](DEMO_QUESTIONS.md)
