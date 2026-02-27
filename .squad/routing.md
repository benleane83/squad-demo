# Routing Rules

## Signal → Agent Mapping

| Signal | Agent | Why |
|--------|-------|-----|
| React, components, UI, Tailwind, styling, layout, pages | Dallas | Frontend specialist |
| API, backend, Node, database, scraping, data, alerts, cron | Kane | Backend specialist |
| Architecture, design decisions, code review, scope | Ripley | Lead / architect |
| Tests, testing, QA, edge cases, coverage, bugs | Lambert | Test specialist |
| Multi-domain / "team" request | Ripley + relevant specialists | Fan-out |

## Domain Boundaries

- **Dallas** owns: `src/components/`, `src/pages/`, `src/styles/`, `src/hooks/` (UI), `public/`
- **Kane** owns: `server/`, `src/api/`, `src/services/`, database schemas, cron jobs
- **Ripley** owns: project structure, shared types, architecture decisions
- **Lambert** owns: `tests/`, `__tests__/`, `*.test.*`, `*.spec.*`
