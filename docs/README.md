# Pizza Delivery and Inventory Management System — Documentation

**Version:** 1.0  
**Status:** Phase 02 Complete — Documentation Suite  
**Date:** 5 December 2026

---

## Purpose

This directory contains the complete documentation suite for the Pizza Delivery and Inventory Management System. These documents capture the client requirements, functional and non-functional specifications, role-based access control, system workflows, module breakdown, business rules/edge cases, technology decisions, authentication architecture, system architecture, folder architecture, database schema design, database relationships, REST API design, SSLCOMMERZ payment architecture, and real-time/email/scheduled-jobs architecture. They serve as the authoritative reference for all subsequent implementation work.

---

## Documents Overview

| # | Document | Purpose | Author Role |
|---|----------|---------|-------------|
| 00 | `00-technology-decisions.md` | Technology stack decisions — frontend, backend, database, auth, payment, email, real-time, dev tools; SSLCOMMERZ payment workflow | Senior Software Architect |
| 01 | `01-requirement-analysis.md` | Client requirement analysis — user features, admin features, dependencies, assumptions, risks, open questions | Senior Software Architect & Business Analyst |
| 02 | `02-software-requirements-specification.md` | Detailed SRS — 30 functional requirements (FR-001 to FR-030), 20 non-functional requirements, acceptance criteria per module, traceability matrix | Senior Business Analyst |
| 03 | `03-roles-and-permissions.md` | RBAC specification — user/admin roles, permission matrix, public/authenticated/admin routes, resource ownership, unauthorized access handling, secure admin account creation | Senior Software Architect |
| 04 | `04-system-workflows.md` | System workflows — 11 user workflows, 7 admin workflows, payment workflow, inventory workflow, order status lifecycle, with Mermaid flowcharts | Senior System Analyst |
| 05 | `05-module-breakdown.md` | Module breakdown — 12 development modules with responsibilities, API capabilities, database requirements, security, acceptance criteria, priority classification, dependency graph, development sequence, testing requirements | Senior Technical Project Manager & Software Architect |
| 06 | `06-business-rules-and-edge-cases.md` | Business rules and edge cases — 7 rule categories (authentication, customization, pricing, orders, payments, inventory, real-time), rule IDs, 30-edge-case matrix, assumptions | Senior Backend Architect & Business Analyst |
| 07 | `07-requirement-audit.md` | Phase 01 audit — requirement traceability matrix (21/21 client requirements covered), contradiction check, consistency verification, open questions, architecture readiness | Senior Software Architect & Technical Reviewer |
| 08 | `08-authentication-architecture.md` | Authentication architecture — Better Auth in Next.js, JWT integration, JWKS verification, session management, role-based authorization, Express backend authorization | Senior Full Stack Software Architect |
| 09 | `09-system-architecture.md` | System architecture — component diagram, request/response flows, authentication flow, payment flow, real-time tracking, inventory notification, MongoDB schema design, deployment overview | Senior Software Architect |
| 10 | `10-folder-architecture.md` | Folder breakdown — root, frontend (client/), backend (server/) folder trees, file explanations, naming conventions, development sequence, testing requirements | Senior Technical Project Manager & Software Architect |
| 11 | `11-database-schema-design.md` | Database schema design — 14 MongoDB collections, field definitions, validation rules, relationships, ER diagram, index strategy, data integrity strategy, inventory consistency, payment idempotency, example JSON documents | Senior Database Architect |
| 12 | `12-database-relationships-and-er-diagram.md` | Database relationship validation — relationship overview, embedding vs referencing, Mermaid ER diagram, cardinality matrix, data consistency rules, deletion/update strategy, design problems, traceability cross-check | Senior Database Architect |
| 13 | `13-rest-api-design.md` | REST API specification — 29 endpoints across 9 modules, API standards, authorization matrix, security, request/response examples, workflow coverage verification | Senior Backend Software Architect |
| 14 | `14-authentication-and-authorization-design.md` | Authentication architecture — Better Auth integration, JWT and JWKS flow, registration/login workflows, role-based access control, admin security, security considerations, Mermaid flow diagrams, environment variables, audit and vulnerability assessment | Senior Authentication & Application Security Architect |
| 15 | `15-sslcommerz-payment-architecture.md` | SSLCOMMERZ payment architecture — payment lifecycle, callback handling, payment/order consistency, security, sequence diagrams, sandbox testing strategy, environment variables, audit and vulnerability assessment | Senior Payment Integration Architect |
| 16 | `16-realtime-email-and-scheduled-jobs.md` | Real-time, email & scheduled jobs architecture — Socket.IO architecture, event catalogue, socket authentication, email architecture, email notification catalogue, scheduled jobs catalogue, event/notification flow mapping, Mermaid sequence diagrams, failure handling, security considerations, environment variables | Senior Backend Architect |
| 17 | `17-phase-02-final-audit.md` | Phase 02 final audit — traceability, contradictions, consistency, consistency verification, open questions, architecture readiness | Principal Software Architect & Senior Technical Reviewer |
| 18 | `18-modular-backend-architecture.md` | Backend architecture — feature-based modular structure (modules, roles, dependencies, JWT/JWKS auth, JWT/role-based authorization, Express backend authorization) | Senior Full Stack Software Architect |

---

## Documentation Reading Order

The documents are numbered to reflect the recommended reading order. Each document builds on the previous ones:

```
docs/00-technology-decisions.md
        ↓ (defines technology stack: Next.js App Router, Express.js, MongoDB, Better Auth + JWT Plugin, SSLCOMMERZ test mode, Nodemailer+node-cron, Socket.IO)
docs/01-requirement-analysis.md
        ↓ (defines client requirements U1–U11, A1–A10)
docs/02-software-requirements-specification.md
        ↓ (defines FR-001 to FR-030, NFRs, acceptance criteria)
docs/03-roles-and-permissions.md
        ↓ (defines RBAC: roles, permission matrix, routes, ownership)
docs/04-system-workflows.md
        ↓ (defines normal/failure/edge-case workflows for all features)
docs/05-module-breakdown.md
        ↓ (defines 12 modules, dependencies, development sequence)
docs/06-business-rules-and-edge-cases.md
        ↓ (defines business rules with rule IDs, edge case matrix)
docs/07-requirement-audit.md
        ↓ (final audit: traceability, contradictions, readiness)
docs/08-authentication-architecture.md
        ↓ (Better Auth architecture: JWT integration, JWKS verification, session management, Express backend authorization)
docs/09-system-architecture.md
        ↓ (system architecture: component diagram, request/response flows, authentication flow, payment flow, inventory notification, MongoDB schema, deployment)
docs/10-folder-architecture.md
        ↓ (folder structure: client/, server/, docs/; file explanations; naming conventions)
docs/11-database-schema-design.md
        ↓ (database schema: 14 collections, field definitions, validation rules, relationships, ER diagram, index strategy)
docs/12-database-relationships-and-er-diagram.md
        ↓ (database relationships: embedding vs referencing, Mermaid ER diagram, cardinality matrix, data consistency rules)
docs/13-rest-api-design.md
        ↓ (REST API: 29 endpoints, API standards, authorization matrix, security, request/response examples)
docs/14-authentication-and-authorization-design.md
        ↓ (authentication: Better Auth integration, JWT/JWKS flow, registration/login workflows, admin security, security considerations, flow diagrams)
docs/15-sslcommerz-payment-architecture.md
        ↓ (payment: SSLCOMMERZ lifecycle, callback handling, consistency, security, sequence diagrams, sandbox testing)
docs/16-realtime-email-and-scheduled-jobs.md
        ↓ (real-time/email/jobs: Socket.IO architecture, email architecture, scheduled jobs, event notification flow, Mermaid diagrams, failure handling)
docs/17-phase-02-final-audit.md
        ↓ (final audit: technology consistency, system architecture, database design, API design, payment architecture, real-time/background jobs, traceability matrix, risk analysis, readiness assessment)
docs/18-modular-backend-architecture.md
        ↓ (backend architecture: feature-based modular structure (modules, roles, dependencies, JWT/JWKS auth, JWT/role-based authorization, Express backend authorization))
```

**Recommended approach:** Read docs/01 first to understand what the client wants, then proceed sequentially through all documents. Each document builds on the previous ones.

---

## Project Planning Status

### Phase 01: Requirements & Analysis — ✅ COMPLETE

All documentation has been produced and audited:

- [x] Client requirements analyzed and documented (21 requirements: 11 user + 10 admin)
- [x] Functional requirements specified (30 FRs: FR-001 to FR-030)
- [x] Non-functional requirements specified (20 NFRs across 9 categories)
- [x] RBAC model defined (2 roles: User, Admin)
- [x] System workflows documented (18 workflows with Mermaid diagrams)
- [x] Module breakdown completed (12 modules with dependencies)
- [x] Business rules defined (7 categories with rule IDs)
- [x] Edge cases documented (30 edge cases)
- [x] Phase 01 audit completed (traceability, contradictions, consistency)

### Phase 02: Technical Architecture & Design — ✅ COMPLETE

All documentation has been produced and audited:

- [x] Technology decisions finalized (docs/00): Next.js App Router, Express.js, MongoDB, Better Auth + JWT Plugin, SSLCOMMERZ test mode, Nodemailer+node-cron, Socket.IO
- [x] Authentication architecture defined (docs/08): Better Auth in Next.js, JWT Plugin, JWKS verification by Express, role-based authorization
- [x] System architecture defined (docs/09): component diagram, request/response flows, authentication flow, payment flow, inventory notification, MongoDB schema design, deployment overview
- [x] Folder architecture defined (docs/10): root, frontend (client/), backend (server/) folder trees, naming conventions, development sequence
- [x] Database schema designed (docs/11): 14 collections, field definitions, validation rules, relationships, ER diagram, index strategy, data integrity strategy, inventory consistency, payment idempotency
- [x] Database relationships validated (docs/12): relationship overview, embedding vs referencing, Mermaid ER diagram, cardinality matrix, data consistency rules, deletion/update strategy
- [x] REST API designed (docs/13): 29 endpoints across 9 modules, API standards, authorization matrix, security, request/response examples
- [x] Authentication & authorization designed (docs/14): Better Auth integration, JWT/JWKS flow, registration/login workflows, role-based access control, admin security, security considerations, Mermaid flow diagrams
- [x] SSLCOMMERZ payment architecture designed (docs/15): payment lifecycle, callback handling, payment/order consistency, security, sequence diagrams, sandbox testing strategy
- [x] Real-time, email & scheduled jobs designed (docs/16): Socket.IO architecture, email architecture, scheduled jobs catalogue, event notification flow, Mermaid sequence diagrams, failure handling, security considerations
- [x] Phase 02 final audit completed (docs/17): technology consistency, system architecture, database design, authentication/authorization, API design, payment architecture, real-time/background jobs, requirement traceability matrix, risk analysis, architecture readiness assessment

### Phase 03: Implementation — NOT STARTED

Implementation should follow the module sequence defined in docs/05 Section 5:

| Phase | Modules | Priority | Documentation Reference |
|-------|---------|----------|------------------------|
| Phase 1 | Authentication | Critical | docs/08, docs/14 |
| Phase 2 | Ingredient Management, Inventory | Medium / Critical | docs/05, docs/11 |
| Phase 3 | Pizza Catalog, Pizza Builder, Order Management | Critical / High / Critical | docs/05, docs/11, docs/13 |
| Phase 4 | Payment | Critical | docs/09, docs/13, docs/15 |
| Phase 5 | Email Notification, Scheduled Jobs | High / Medium | docs/09, docs/16 |
| Phase 6 | Admin Dashboard | High | docs/05, docs/13 |
| Phase 7 | Real-time Tracking, User Management | Medium / High | docs/09, docs/13, docs/16 |

---

## Remaining Open Questions

The following 13 business decisions are **not** defined in the client requirements and must be resolved with the client before Phase 03 implementation. None have been silently decided by the documentation team.

| # | Open Question | Documents | Impact on Architecture |
|---|--------------|-----------|----------------------|
| 1 | Pricing model: sum of components vs fixed base price + toppings | docs/01, docs/02, docs/05, docs/06 | Determines order total calculation logic |
| 2 | Pizza quantity per order (default = 1 assumed) | docs/01, docs/02, docs/04, docs/05, docs/06 | Determines order model and pricing multiplication |
| 3 | Stock deduction granularity for vegetables (1 unit vs portion) | docs/01, docs/02, docs/04, docs/05, docs/06 | Determines inventory deduction logic |
| 4 | Currency for all prices | docs/05, docs/06 | Determines price storage and display |
| 5 | Taxes and delivery charges | docs/01, docs/02, docs/05, docs/06 | Determines order total calculation |
| 6 | Email verification/reset link expiry duration | docs/01, docs/02, docs/04, docs/05, docs/06 | Determines token TTL and security configuration |
| 7 | First admin account creation (seed vs setup wizard) | docs/01, docs/02, docs/03, docs/05 | Determines deployment bootstrap process |
| 8 | Low-stock notification recipients | docs/01, docs/02, docs/03, docs/04, docs/05, docs/06 | Determines email routing configuration |
| 9 | Out-of-stock component behavior (hide vs show as unavailable) | docs/01, docs/02, docs/04, docs/05, docs/06 | Determines Pizza Builder UI logic |
| 10 | Additional order statuses (Cancelled, Delivered, Refunded) | docs/01, docs/02, docs/04, docs/05, docs/06 | Determines status lifecycle state machine |
| 11 | Abandoned order auto-cancellation | docs/04, docs/05, docs/06 | Determines order lifecycle and cleanup |
| 12 | Email provider (SMTP/transactional API) | docs/01, docs/02, docs/05 | Determines email integration and credentials |
| 13 | SSLCOMMERZ test-mode credentials source | docs/01, docs/02 | Determines development environment setup |

**Resolved decisions** (documented in docs/00-technology-decisions.md):
- Payment gateway: SSLCOMMERZ (Sandbox/Test Mode)
- Real-time transport: Socket.IO
- Frontend: Next.js App Router (JavaScript, Tailwind CSS)
- Backend: Node.js + Express.js (JavaScript)
- Database: MongoDB + Mongoose
- Authentication: Better Auth + JWT Plugin
- Email: Nodemailer + node-cron
- Dev tools: Git, GitHub, Postman

**All open questions are explicitly documented** — none have been silently decided. See docs/01 Section 11, docs/02 Assumptions, docs/05 Section 7, docs/06 Section 9, docs/09 Section 14, docs/10 (not applicable), docs/11 Section 12, docs/12 Section 13, docs/13 Section 9, docs/14 Section 11, docs/15 Section 10, docs/16 Section 14 for full details.

---

## Recommended Next Development Phase

### Immediate Next Step: Client Review Session

Before proceeding to Phase 03 (Implementation), the following should be completed:

1. **Review docs/00 through docs/17 with the client** — confirm all 21 requirements and the finalized technology stack are correctly understood
2. **Confirm the remaining open questions** — pricing model, pizza quantity, stock deduction granularity, currency, taxes/delivery, email verification expiry, admin onboarding, low-stock notification recipients, out-of-stock behavior, additional order statuses, abandoned order cancellation, email provider, and SSLCOMMERZ credentials — as these directly affect database schema and API design
3. **Resolve the 5 identified design problems** — pizza_varieties standalone, delivery_address optionality, pizza_varieties.price vs order_items.unit_price divergence, stock_adjustment_audit.reason free text, soft-delete inventory_items

### Phase 03: Implementation (NOT STARTED)

Once open questions and design problems are resolved, proceed with implementation following the module sequence:

| Phase | Modules | Priority |
|-------|---------|----------|
| Phase 1 | Authentication | Critical |
| Phase 2 | Ingredient Management, Inventory | Medium / Critical |
| Phase 3 | Pizza Catalog, Pizza Builder, Order Management | Critical / High / Critical |
| Phase 4 | Payment | Critical |
| Phase 5 | Email Notification, Scheduled Jobs | High / Medium |
| Phase 6 | Admin Dashboard | High |
| Phase 7 | Real-time Tracking, User Management | Medium / High |

---

## Document Maintenance

- All documents are marked **Version 1.0 — Draft — For Client Review**
- When client feedback is received, update the relevant document(s) and increment the version
- Do not delete previous versions; maintain a changelog in each document
- The traceability matrix in docs/07 Section 2 and docs/17 Section 10 should be updated if any requirements change

---