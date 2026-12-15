# System Architecture — Agentic AI Supply Chain Orchestrator for RMG

**Date:** 2026-12-15  
**Status:** PHASE 0 — Target Architecture (to be implemented incrementally)  
**Pattern:** Modular monolith (preferred over microservices for solo developer / cost efficiency)

---

## 1. High-Level Architecture (Mermaid)

```mermaid
flowchart TD
    subgraph UI [Next.js Enterprise Frontend]
        direction TB
        UI1[Executive Dashboard]
        UI2[Agent Command Center]
        UI3[Procurement Intelligence]
        UI4[Inventory Intelligence]
        UI5[Production Planning]
        UI6[Digital Twin]
        UI7[Quality Inspection]
        UI8[Predictive Maintenance]
        UI9[Logistics & Export]
        UI10[Sustainability Intelligence]
        UI11[Risk Intelligence]
        UI12[Human Approval Center]
        UI13[Audit Logs]
        UI14[Administration]
    end

    subgraph API [FastAPI API Gateway]
        direction TB
        A1[Auth & RBAC Middleware]
        A2[Tenant / Factory Isolation]
        A3[Versioned Routers /api/v1]
        A4[WebSocket + SSE Real-time]
        A5[Input Validation / Pydantic]
        A6[Rate Limiting / CORS]
    end

    subgraph ORCH [LangGraph Orchestration Layer]
        direction TB
        O1[Master Orchestrator Agent]
        O2[Demand Forecasting Agent]
        O3[Procurement Agent]
        O4[Supplier Intelligence Agent]
        O5[Inventory Agent]
        O6[Production Planning Agent]
        O7[Quality Control Agent]
        O8[Predictive Maintenance Agent]
        O9[Logistics Agent]
        O10[Compliance Agent]
        O11[Sustainability Agent]
        O12[Financial Agent]
        O13[Risk Intelligence Agent]
    end

    subgraph TOOLS [Domain Tool Layer / Services]
        direction TB
        T1[Forecasting Service: scikit-learn, XGBoost, LightGBM]
        T2[Optimization Service: Google OR-Tools]
        T3[Vision Service: OpenCV, PyTorch]
        T4[Integration Adapters: ERP, MES, WMS, IoT, Carrier]
        T5[Approval Service]
        T6[Notification Service]
        T7[Audit Service]
    end

    subgraph DATA [Persistence & Cache]
        direction TB
        D1[(PostgreSQL + pgvector)]
        D2[(Redis Cache / Queue)]
        D3[Object Storage: images, documents, models]
    end

    subgraph EXT [External Systems]
        direction TB
        X1[ERP / MES / WMS]
        X2[IoT / PLC Telemetry]
        X3[Carrier / Freight APIs]
        X4[Supplier Portals]

---

## 2. Component Responsibilities

### 2.1 Frontend (Next.js)
- **Pages:** One route per module (Executive, Agents, Procurement, Inventory, Production, Digital Twin, Quality, Maintenance, Logistics, Sustainability, Risk, Approvals, Audit, Admin).
- **API Client:** Centralized typed client with `NEXT_PUBLIC_API_URL`, automatic auth headers, error envelope handling, retry/backoff.
- **Real-time:** WebSocket/SSE client with reconnection, tenant-scoped channels, auth token in query/header.
- **State:** React Query / SWR or Zustand for server state; local UI state only for ephemeral interactions.
- **Components:** Domain-scoped (components/procurement/, components/inventory/, etc.), shared UI (components/ui/).
- **Types:** TypeScript interfaces mirroring Pydantic schemas.

### 2.2 Backend (FastAPI Modular Monolith)
```
backend/app/
├── main.py                  # App factory, middleware, routers, lifespan
├── core/
│   ├── config.py            # pydantic-settings, env-based config
│   ├── security.py          # password hashing, JWT, RBAC decorators
│   ├── logging.py           # structured JSON logs, correlation IDs
│   └── permissions.py       # tenant/factory authorization checks
├── api/v1/
│   ├── deps.py              # get_db, get_current_user, get_tenant
│   ├── routers/             # auth, tenants, factories, suppliers, materials,
│   │                        # purchase_orders, inventory, production, quality,
│   │                        # maintenance, logistics, sustainability, risk,
│   │                        # agents, workflows, approvals, audit, forecast
│   └── ws/                  # WebSocket endpoints (authenticated, tenant-scoped)
├── db/
│   ├── session.py           # SQLAlchemy async engine, session factory
│   └── base.py              # DeclarativeBase, tenant mixin
├── models/                  # SQLAlchemy 2.x models (all tables listed in §5)
├── schemas/                 # Pydantic v2 request/response schemas
├── repositories/            # Data access layer (one per domain)
├── services/                # Domain business logic (forecasting, optimization, …)
├── agents/
│   ├── base.py              # Base agent class: schema, tools, permissions, audit
│   ├── orchestrator/        # Master Orchestrator + LangGraph graph
│   ├── procurement/
│   ├── inventory/
│   ├── production/
│   ├── risk/
│   ├── demand/
│   ├── supplier/
│   ├── quality/
│   ├── maintenance/
│   ├── logistics/
│   ├── sustainability/
│   ├── compliance/
│   ├── financial/
│   ├── tools/               # Typed tool functions with allowlists
│   └── policies/            # Approval policies, risk thresholds
├── ml/
│   ├── forecasting.py       # XGBoost/LightGBM/sklearn baselines + backtesting
│   └── maintenance.py       # Anomaly detection (only with labeled data)
├── integrations/            # Adapter interfaces: ERP, MES, WMS, IoT, Carrier
│   └── adapters/            # Real adapters + clearly labeled mock adapters
├── workflows/               # LangGraph workflow definitions + checkpoints
├── workers/                 # Celery tasks (if Redis queue adopted)
└── tests/

### 2.3 Agent Architecture (LangGraph)

Each agent implements a standard contract:

```
Agent Contract:
- agent_id, name, version
- purpose and allowed scope (least privilege)
- input schema (Pydantic)
- output schema (Pydantic)
- allowed tools (typed, allowlisted)
- permission scope (tenant, factory, resource)
- timeout, retry, idempotency policy
- evidence / citation requirement
- confidence / uncertainty fields
- error codes
- audit event format
- evaluation metrics
```

Agents communicate through **structured JSON / schema-based messages**, never arbitrary free text as system commands. Shared database state and event log are the source of truth. LangGraph checkpoints persist workflow state.

**Master Orchestrator** selects workflow, breaks down subtasks, sequences agents, manages checkpoints/retries/timeouts, detects conflicts, synthesizes results, and writes audit metadata. It **never** executes payment, purchase, or machine control directly.

### 2.4 Data Layer

---

## 3. Data Flow (Typical Workflow)

Example: Procure-to-Pay

1. User creates material requirement in Frontend → `POST /api/v1/procurement/requirements` (authenticated, tenant-scoped).
2. API validates schema, checks RBAC, creates `workflow` + `agent_run` records (PENDING).
3. LangGraph Orchestrator invokes **Procurement Agent**:
   - Agent reads BOM + current inventory + supplier quotes from repository.
   - Agent computes material requirement, runs OR-Tools constrained sourcing (optional).
   - Agent emits `PurchaseOrderDraft` with evidence, cost estimate, confidence.
4. If high-value → **Approval Service** creates `approval` record (PENDING), emits WebSocket event to Human Approval Center.
5. Approver decision → `POST /api/v1/approvals/{id}/decision` → persisted APPROVED/REJECTED + audit event.
6. If approved → Purchase Order created, `inventory_movements` reserved, audit event logged.
7. Frontend receives real-time update via WebSocket; dashboard reflects persisted state.

Every step emits an `audit_events` record with actor, action, entity, before/after refs, correlation ID, UTC timestamp.

---

## 4. Security Boundaries

```
[Client]  --TLS+JWT-->  [API Gateway: CORS allowlist, rate limit]
                              |
                              v
                    [AuthN + AuthZ + Tenant Isolation]
                              |
                              v
                    [LangGraph Agents: tool allowlist, least privilege]
                              |
                              v
                    [Domain Services: validation, business rules]
                              |
                              v
                    [PostgreSQL: tenant_id row-level filtering]
```

- Human approval mandatory for: high-value PO, binding supplier offers, financial transactions, contract execution, production machine control, high-impact inventory changes, irreversible operations.
- AI agents cannot bypass policy gates.
- Emergency stop: independent operator control, not overridable by agents, clear audit record.

---

## 5. Database Schema (PostgreSQL, SQLAlchemy 2.x, Alembic)

Core tables (normalized, with `tenant_id`, foreign keys, indexes, UTC timestamps, `NUMERIC` for money):

**Identity & Organization**
- `users`, `roles`, `permissions`, `user_roles`, `tenants`, `factories`

**Supplier & Procurement**

---

## 6. Technology Stack

| Layer | Technology | Justification |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript (gradual), Tailwind CSS, Recharts, Lucide React | Existing stack, enterprise UI |
| Backend | Python 3.11+, FastAPI, Pydantic v2 | Existing stack, async, OpenAPI |
| Agent Orchestration | LangGraph (single framework) | Typed state, checkpoints, human-in-the-loop interrupts |
| ORM / Migrations | SQLAlchemy 2.x, Alembic | Existing dependency, normalized relational model |
| Database | PostgreSQL | Production-grade, pgvector option |
| Cache / Queue | Redis + Celery | Declared dependency; adopt if background jobs needed |
| Optimization | Google OR-Tools | Constrained production/procurement scheduling |
| ML Forecasting | scikit-learn, XGBoost, LightGBM | Tabular/time-series, baseline comparison |
| CV | OpenCV, PyTorch | Only when labeled dataset exists (PHASE 6) |
| Vector Search | pgvector | Only if RAG requirement is implemented |
| Observability | Structured JSON logs, correlation IDs, OpenTelemetry-ready | DevSecOps requirement |
| Deployment | Docker Compose | Cost-effective local/dev deployment |
| CI/CD | GitHub Actions | Existing GitHub repo |

**Dependency policy:** Minimal, pinned, deliberate upgrades. CrewAI not used (LangGraph is the single orchestrator). Unused packages removed after confirmation.

---

## 7. Deployment View (Docker Compose)

```
infra/docker-compose.yml:
  services:
    backend:        FastAPI + uvicorn
    frontend:       Next.js
    db:             PostgreSQL + pgvector
    redis:          Redis (cache/queue)
    worker:         Celery (optional, behind flag)
    # Optional: pgAdmin, flower, prometheus, grafana
```

Environment configuration via `.env` (not committed), `.env.example` with placeholders only.

---

## 8. Observability

- Structured JSON logs with `correlation_id` propagated across HTTP and WebSocket.
- OpenTelemetry traces on API requests and LangGraph agent steps.
- Prometheus metrics (request latency, error rate, agent workflow success, tool-call failure rate).
- Alert rules on: failed approvals, cross-tenant access attempts, workflow timeouts, DB connection failures.

---

## 9. Architecture Decision Records (ADR)

To be created during implementation:
- ADR-001: LangGraph selected over CrewAI (single orchestrator, easier testing).
- ADR-002: Modular monolith over microservices (solo developer, cost).
- ADR-003: PostgreSQL as source of truth (replaces in-memory STATE).
- ADR-004: Simulated data explicitly labeled (DEMO / SIMULATED / CONNECTED modes).
- ADR-005: No CrewAI + LangGraph together.

- `suppliers`, `supplier_sites`, `materials`, `supplier_materials`, `supplier_quotes`, `purchase_orders`, `purchase_order_items`

**Inventory**
- `warehouses`, `inventory_lots`, `inventory_movements`, `stock_reservations`

**Orders & Production**
- `buyer_orders`, `styles`, `bom_items`, `production_lines`, `production_plans`, `production_plan_assignments`, `production_events`

**Quality & Maintenance**
- `inspection_records`, `defect_records`, `machines`, `telemetry_events`, `maintenance_predictions`, `maintenance_work_orders`

**Logistics & Export**
- `shipments`, `shipment_events`, `export_documents`

**Agents / Workflow / Audit**
- `agent_definitions`, `agent_runs`, `workflows`, `approvals`, `audit_events`, `notifications`

**Sustainability & Risk**
- `resource_measurements`, `emission_factors`, `emission_calculations`, `risk_events`, `mitigation_actions`

**Rules:** FKs, unique constraints, check constraints, indexes; tenant_id on every business table; UTC timestamps; decimal for money; migrations only (no manual schema mutation).


- **PostgreSQL** — source of truth. Normalized schema (see §5).
- **pgvector** — only if RAG over SOPs/buyer documents is implemented.
- **Redis** — cache, rate-limit counters, ephemeral coordination, Celery broker (optional).
- **Object Storage (S3-compatible)** — inspection images, documents, model artifacts.
- All timestamps stored in UTC. Money stored as `NUMERIC` (decimal), never float.
- Every business table carries `tenant_id` directly or via a tenant-owned parent.

    ├── unit/
    ├── integration/
    └── e2e/
```

    end

    UI -->|HTTPS / WSS| API
    API --> ORCH
    ORCH --> TOOLS
    TOOLS --> DATA
    DATA --> EXT
    ORCH -.->|checkpoints / state| D1
    API -.->|sessions / rate limit| D2
```
