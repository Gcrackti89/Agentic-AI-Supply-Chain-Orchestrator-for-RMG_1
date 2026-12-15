# Implementation Roadmap — Agentic AI Supply Chain Orchestrator for RMG

**Date:** 2026-12-15  
**Status:** PHASE 0 — Roadmap defined  
**Method:** One phase at a time. Keep application runnable after every phase. Run tests after every phase. Stop and report before next phase.

---

## 0. Guiding Principles

1. Preserve useful existing implementation (FastAPI skeleton, WebSocket, UI theme, Recharts/lucide visualizations).
2. Do not rewrite without technical reason.
3. Never use random values as real AI predictions; label all simulated data.
4. No external API integrations invented; adapters with clearly labeled mocks when credentials unavailable.
5. Modular monolith preferred over microservices.
6. Human approval mandatory for high-risk operations.
7. No secrets committed; `.env.example` placeholders only.

---

## 1. Phase Overview

| Phase | Focus | Gate / Exit Criteria |
|---|---|---|
| **PHASE 0** | Repository audit, cleanup, documentation, environment configuration | Docs complete; `.env.example` created; deps audited; simulated data labeled; app still runs |
| **PHASE 1** | Modular FastAPI backend, PostgreSQL, SQLAlchemy, Alembic, auth, RBAC, tenant isolation | CRUD integration tests pass; data persists after restart; unauthorized access blocked; cross-tenant tests fail safely |
| **PHASE 2** | LangGraph orchestrator, workflow persistence, Procurement/Inventory/Production/Risk agents, approval interrupt | E2E workflow with persisted data; tool calls logged + permission-checked; idempotency; human approval changes backend state |

---

## 2. PHASE 0 — Detailed Plan (Current)

### Tasks
1. [x] Inspect complete repository (backend, frontend, dependencies, config).
2. [x] Read all source files (main.py, page.js, layout.js, globals.css, requirements, package.json).
3. [x] Identify implemented / partial / simulated / missing features.
4. [x] Identify security vulnerabilities and architectural weaknesses.
5. [x] Identify duplicated and unnecessary code.
6. [x] Check existing tests and execution commands.
7. [x] Create `docs/REPOSITORY_AUDIT.md`.
8. [x] Create `docs/SYSTEM_ARCHITECTURE.md`.
9. [x] Create `docs/IMPLEMENTATION_ROADMAP.md`.
10. [x] Create `docs/FEATURE_STATUS.md`.
11. [ ] Create `.env.example` (backend + frontend placeholders).
12. [ ] Create `docs/KNOWN_LIMITATIONS.md` or add to audit.
13. [ ] Audit and trim unused dependencies (confirm before removal).
14. [ ] Label all simulated/hardcoded data in backend and frontend as SIMULATED/DEMO (non-logic documentation only — no source changes in PHASE 0 per instructions, or minimal config changes).
15. [ ] Verify backend and frontend still run after PHASE 0 changes.
16. [ ] Report exact files changed and remaining blockers.

### Acceptance
- Fresh setup works using documented commands.

---

## 3. PHASE 1 — Detailed Plan (Next, pending approval)

### Tasks
1. Modularize FastAPI backend into `app/core`, `app/api/v1`, `app/db`, `app/models`, `app/schemas`, `app/repositories`, `app/services`.
2. Add SQLAlchemy 2.x models for all tables in architecture §5.
3. Add Alembic environment and initial migration.
4. Add PostgreSQL connection + health check endpoint.
5. Add authentication (JWT / password hash) and RBAC.
6. Add tenant + factory-level authorization middleware.
7. Replace global `STATE` as source of truth with database repositories.
8. Add structured JSON logging + correlation IDs.
9. Add API versioning (`/api/v1`) and Pydantic validation.
10. Replace wildcard CORS with configurable allowlist.
11. Add environment-based config (`pydantic-settings`, `.env`).

### Acceptance
- CRUD integration tests pass (PostgreSQL test DB).

---

## 4. PHASES 2–9 (Outline, to be detailed before each phase)

See `docs/FEATURE_STATUS.md` for the feature-by-feature breakdown. Each phase will be scoped, planned, and approved separately before implementation begins.

---

## 5. Risks and Breaking Changes

| Risk | Impact | Mitigation |
|---|---|---|
| Backend modularization replaces single-file `main.py` | High — `/api/command` endpoint changes path/shape | Version APIs (`/api/v1`); keep old path as thin compatibility shim if needed |
| In-memory `STATE` replaced by PostgreSQL | High — all demo state lost on migration | Seed script with clearly labeled SIMULATED demo data |
| Auth added to previously open endpoints | High — frontend must send tokens | Frontend auth layer + login page; WebSocket auth |
| Hardcoded `localhost:8000` replaced by env variable | Medium — frontend build needs `NEXT_PUBLIC_API_URL` | `.env.example`, default fallback to localhost for dev |
| Dependency removal (crewai, langchain-*, pandas, numpy, socket.io-client) | Low — verify unused first | Confirm via import search before removal |
| No CI/CD initially | Medium — manual testing only | Add GitHub Actions in PHASE 9 |

---

## 6. Definition of Done (per phase)

- [ ] All planned tasks implemented.
- [ ] Relevant tests written and passing.
- [ ] Application runs locally (backend + frontend).
- [ ] Documentation updated (architecture, API, README as needed).
- [ ] No secrets committed.
- [ ] Phase-completion report submitted: exact files changed, commands run, test results, blockers.
- [ ] Wait for approval before next phase.

- Data persists after backend restart.
- Unauthorized users cannot access protected endpoints.
- Cross-tenant access tests fail safely.
- Backend and frontend still runnable.

- Backend and frontend run locally.
- No secrets committed.
- Demo vs real data clearly labeled in documentation.
- All four docs present.

| **PHASE 3** | Procurement intelligence, supplier scorecards, BOM calculations, inventory optimization, OR-Tools | Proposal vs baseline comparison; MOQ/budget/capacity constraints handled; approval-based PO draft |
| **PHASE 4** | Demand forecasting, production optimization | Model beats/is honestly compared with baseline; backtest without leakage; planner explains infeasible constraints |
| **PHASE 5** | Digital Twin, telemetry adapters, predictive maintenance | Real vs synthetic telemetry distinguishable; stale-data warnings; ML evaluated on holdout |
| **PHASE 6** | Computer Vision quality inspection | Labeled dataset; per-class precision/recall; human verification persisted; low-confidence escalates |
| **PHASE 7** | Logistics, export, compliance RAG, sustainability | Every external data item sourced/timestamped; compliance answers cite sources; emissions reproducible |
| **PHASE 8** | RL, Federated Learning, blockchain experiments (only if justified) | Reproducible config; baselines + ablations; no unsupported claims |
| **PHASE 9** | Security testing, performance, monitoring, deployment | Recovery runbook; DB backup/restore tested; security triaged; pilot KPIs measured |
