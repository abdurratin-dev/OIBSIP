# Backend Feature-Based Modular Architecture
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Backend Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/09-system-architecture.md, docs/10-folder-architecture.md, docs/11-database-schema-design.md, docs/12-database-relationships-and-er-diagram.md, docs/13-rest-api-design.md, docs/14-authentication-and-authorization-design.md, docs/15-sslcommerz-payment-architecture.md, docs/16-realtime-email-and-scheduled-jobs.md, docs/17-phase-02-final-audit.md

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Module Organization Principles](#2-module-organization-principles)
- [3. Module Responsibilities](#3-module-responsibilities)
- [4. Module Internal Structure](#4-module-internal-structure)
- [5. Cross-Module Communication](#5-cross-module-communication)
- [6. Shared Code Organization](#6-shared-code-organization)
- [7. Error Handling](#7-error-handling)
- [8. Adding New Modules](#8-adding-new-modules)
- [9. Scalability and Maintainability](#9-scalability-and-maintainability)
- [10. Module Dependency Rules](#10-module-dependency-rules)
- [11. Consistency Review](#11-consistency-review)
- [12. Assumptions and Open Questions](#12-ambiguities-and-open-questions)

---

## 1. Architecture Overview

The backend is a **feature-based modular Express.js application**. Unlike a layer-based architecture (where controllers, services, models, routes, and validators live in separate top-level folders), the modular architecture organizes code by **business domain** (module). Each module owns its business logic end-to-end, including its model, routes, controller, service, validation, and module-specific helpers.

```
server/
└── src/
    ├── app.js
    ├── server.js
    │
    ├── config/                    # Shared configuration
    │   ├── index.js
    │   ├── database.js
    │   ├── socket.js
    │   └── mail.js
    │
    ├── modules/                   # Feature-based modules (feature-based architecture)
    │   ├── auth/
    │   │   ├── auth.routes.js
    │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   └── auth.validation.js
│   │   │
│   │   ├── user/
│   │   │   ├── user.model.js
│   │   │   ├── user.routes.js
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   └── user.validation.js
│   │   │
│   │   ├── pizza/
│   │   │   ├── pizza.model.js
│   │   │   ├── pizza.routes.js
│   │   │   ├── pizza.controller.js
│   │   │   ├── pizza.service.js
│   │   │   └── pizza.validation.js
│   │   │
│   │   ├── inventory/
│   │   │   ├── inventory.model.js
│   │   │   ├── inventory.routes.js
│   │   │   ├── inventory.controller.js
│   │   │   ├── inventory.service.js
│   │   │   └── inventory.validation.js
│   │   │
│   │   ├── order/
│   │   │   ├── order.model.js
│   │   │   ├── order.routes.js
│   │   │   ├── order.controller.js
│   │   │   ├── order.service.js
│   │   │   └── order.validation.js
│   │   │
│   │   ├── payment/
│   │   │   ├── payment.model.js
│   │   │   ├── payment.routes.js
│   │   │   ├── payment.controller.js
│   │   │   ├── payment.service.js
│   │   │   └── payment.validation.js
│   │   │
│   │   ├── notification/
│   │   │   ├── notification.service.js
│   │   │   └── notification.template.js
│   │   │
│   │   └── admin/
│   │       ├── admin.routes.js
│   │       ├── admin.controller.js
│   │       └── admin.service.js
│   │
│   ├── middlewares/               # Shared middleware (cross-cutting)
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── ownership.middleware.js
│   │   ├── error.middleware.js
│   │   └── not-found.middleware.js
│   │
│   ├── sockets/                   # Socket.IO server and event handlers
│   │   ├── socket.js
│   │   └── socket.handlers.js
│   │
│   ├── jobs/                      # node-cron scheduled jobs
│   │   ├── low-stock.job.js
│   │   └── index.js
│   │
│   ├── shared/                    # Truly shared code used across modules
│   │   ├── utils/
│   │   ├── errors/
│   │   ├── constants/
│   │   ├── helpers/
│   │   └── validators/
│   │
│   └── routes/
│       └── index.js               # Route aggregator
```

**Key principle:** Each module owns its business logic. Controllers handle HTTP request/response, services contain business logic, models define Mongoose schemas, routes connect URLs to controllers, and validation is manual JavaScript. No module contains code that belongs to another module.

---

## 2. Module Organization Principles

| Principle | Description |
|-----------|-------------|
| **Feature-based decomposition** | Modules are organized by business domain (auth, inventory, orders, payments), not by technical layer |
| **Module ownership** | Each module owns its model, routes, controller, service, validation, and module-specific helpers |
| **No business logic in routes** | Routes only define endpoints and mount controllers |
| **No business logic in controllers** | Controllers only parse requests and call services |
| **Models define data schema** | Models contain Mongoose schemas only |
| **Validation is manual JavaScript** | No Zod or external validation libraries |
| **Shared code in shared/** | Code used by multiple modules lives in shared/ |
| **Middleware is cross-cutting** | Middleware stays outside module directories |
| **No circular dependencies** | Modules do not import from each other's internals |
| **Cross-module via service layer** | Module A needs Module B's data? Call Module B's service, not its model directly |

---

## 3. Module Responsibilities

### 3.1 Auth Module

**Responsibility:** Authentication-related endpoints using Better Auth JWT verification.

| File | Purpose |
|------|---------|
| `auth.routes.js` | Route definitions for auth endpoints (verify, me) |
| `auth.controller.js` | HTTP request/response handling for auth endpoints |
| `auth.service.js` | Business logic for JWT verification, user lookup |
| `auth.validation.js` | Manual validation rules for auth requests |

**Boundaries:** Express does **not** implement registration, login, password hashing, or password reset. Better Auth (in Next.js) handles all authentication. Express only verifies JWTs via JWKS.

---

### 3.2 User Module

**Responsibility:** User profile management and user-related application data.

| File | Purpose |
|------|---------|
| `user.model.js` | Mongoose schema for user profile data (references Better Auth user._id) |
| `user.routes.js` | Route definitions for user profile endpoints |
| `user.controller.js` | HTTP request/response handling for user profile |
| `user.service.js` | Business logic for user profile operations |
| `user.validation.js` | Manual validation rules for user profile requests |

**Boundaries:** Does not store passwords or authentication credentials. Better Auth manages authentication. This module stores user profile data linked via `users._id` from Better Auth.

---

### 3.3 Pizza Module

**Responsibility:** Pizza varieties, pizza builder options (bases, sauces, cheeses, vegetables), and custom pizza customization logic.

| File | Purpose |
|------|---------|
| `pizza.model.js` | Mongoose schema for pizza varieties |
| `pizza.routes.js` | Route definitions for pizza catalog endpoints |
| `pizza.controller.js` | HTTP request/response handling for pizza catalog |
| `pizza.service.js` | Business logic for pizza catalog and ingredient retrieval |
| `pizza.validation.js` | Manual validation rules for pizza builder selections |

**Boundaries:** Does not manage inventory stock levels. Inventory stock lives in the inventory module. Pizza module references inventory items by ID.

---

### 3.4 Inventory Module

**Responsibility:** Stock tracking, manual stock updates, low-stock thresholds, and automatic stock deduction logic.

| File | Purpose |
|------|---------|
| `inventory.model.js` | Mongoose schema for inventory items (base, sauce, cheese, vegetable) |
| `inventory.routes.js` | Route definitions for inventory endpoints |
| `inventory.controller.js` | HTTP request/response handling for inventory |
| `inventory.service.js` | Business logic for stock deduction, stock updates, threshold checks |
| `inventory.validation.js` | Manual validation rules for stock operations |

**Boundaries:** Owns all inventory stock logic. Order items reference inventory items by ID but do not modify stock directly—order service calls inventory service for deduction.

---

### 3.5 Order Module

**Responsibility:** Order creation, order details, order history, order status transitions, order ownership, and order status audit trail.

| File | Purpose |
|------|---------|
| `order.model.js` | Mongoose schema for orders |
| `order.routes.js` | Route definitions for order endpoints |
| `order.controller.js` | HTTP request/response handling for orders |
| `order.service.js` | Business logic for order creation, status transitions, history |
| `order.validation.js` | Manual validation rules for order placement |

**Boundaries:** Does not deduct stock directly. Calls inventory service for stock deduction. References inventory items by ID.

---

### 3.6 Payment Module

**Responsibility:** SSLCOMMERZ payment integration: payment initiation, callback verification, payment status tracking, idempotency.

| File | Purpose |
|------|---------|
| `payment.model.js` | Mongoose schema for payment transactions |
| `payment.routes.js` | Route definitions for payment endpoints (initiate, webhook, IPN) |
| `payment.controller.js` | HTTP request/response handling for payment |
| `payment.service.js` | Business logic for payment initiation, signature verification, idempotency |
| `payment.validation.js` | Manual validation rules for payment requests |

**Boundaries:** SSLCOMMERZ SDK/client lives here. No payment logic in other modules. Order payment status is updated here after verification.

---

### 3.6 Notification Module

**Responsibility:** Email notification dispatch via Nodemailer, email templates for order and low-stock alerts.

| File | Purpose |
|------|---------|
| `notification.service.js` | Business logic for sending emails via Nodemailer |
| `notification.template.js` | Email template definitions |

**Boundaries:** Better Auth handles its own verification and reset emails. This module only sends order confirmation, payment confirmation, and low-stock alert emails.

---

### 3.7 Admin Module

**Responsibility:** Administrative operations: order management dashboard, inventory management, status updates, admin account provisioning.

| File | Purpose |
|------|---------|
| `admin.routes.js` | Route definitions for admin endpoints |
| `admin.controller.js` | HTTP request/response handling for admin endpoints |
| `admin.service.js` | Business logic for admin order management, inventory management |

**Boundaries:** Does not duplicate order or inventory business logic. Delegates to order service and inventory service for business logic. Admin module is an orchestration layer on top of existing modules.

---

## 4. Module Internal Structure

Each module follows the same internal structure:

| File | Responsibility |
|------|---------|
| `*.routes.js` | Express route definitions. Routes only define endpoints and mount controllers. |
| `*.controller.js` | HTTP request/response handling. Parses requests, calls services, returns responses. |
| `*.service.js` | Business logic. Database queries, business rules, calls to other modules' services. |
| `*.validation.js` | Manual JavaScript validation functions. No Zod. |
| `*.model.js` | Mongoose schema definition. Data shape, validation rules, indexes. |

**Rule:** A module never imports internal files from another module. Cross-module communication goes through the target module's service layer.

---

## 5. Cross-Module Communication

Modules communicate through service layers, not direct model access:

```
User Module ──┐
              ├─→ Order Module (calls order.service.createOrder)
Inventory Module ──┴→ Inventory Module (calls inventory.service.deductStock)
Payment Module ────→ Inventory Module (calls inventory.service.deductStock)
Admin Module ───────→ Order Module (calls order.service.updateStatus)
                      └──→ Inventory Module (calls inventory.service.updateStock)
```

**Rules:**
1. Modules never import models from other modules directly.
2. Modules call each other's service functions.
3. If Module A needs data from Module B, it calls `ModuleB.service.getX()`.
4. Circular dependencies are prohibited. If A needs B and B needs A, extract shared logic into `shared/`.

---

## 6. Shared Code Organization

### shared/

Code used by multiple modules lives here:

| Subdirectory | Contents |
|--------------|----------|
| `shared/utils/` | Generic utility functions (date formatting, string helpers) |
| `shared/errors/` | Custom error classes (AppError, etc.) |
| `shared/constants.js` | Application constants (categories, statuses, roles) |
| `shared/helpers/` | Reusable helper functions |
| `shared/validators/` | Shared validation helpers (email, ObjectId validation) |

**Rule:** Code used by only one module lives in that module. Code used by two or more modules lives in `shared/`.

### shared/errors/AppError.js

```javascript
class AppError extends Error {
  constructor(message, statusCode = 500, errorCode = 'INTERNAL_SERVER_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
```

---

## 7. Error Handling

Error handling follows a centralized pattern:

| Layer | Responsibility |
|-------|---------------|
| `middleware/error.middleware.js` | Centralized error handler for all routes |
| `src/errors/AppError.js` | Base error class with status code and error code |
| Module services | Throw `AppError` for business logic errors |
| Module controllers | Catch service errors, return appropriate HTTP responses |

All modules throw `AppError` for business logic errors. The centralized error middleware formats the response consistently.

---

## 8. Adding New Modules

To add a new module (e.g., "shipping"):

1. Create `src/modules/shipping/` directory
2. Create `shipping.model.js` — Mongoose schema
3. Create `shipping.routes.js` — Route definitions
4. Create `shipping.controller.js` — HTTP request/response handling
5. Create `shipping.service.js` — Business logic
6. Create `shipping.validation.js` — Manual validation rules
7. Register route in `src/routes/index.js`
8. Add middleware references if needed (auth, role, ownership)

**Rule:** Do not create modules outside `src/modules/`. Do not add business logic to existing modules that belongs in a new module.

---

## 9. Scalability and Maintainability

| Concern | Approach |
|---------|----------|
| Feature growth | New modules added under `src/modules/` without affecting existing modules |
| Role growth | Route groups `(auth)`, `(dashboard)`, `(admin)` on frontend; role-based middleware on backend |
| Database growth | Mongoose schemas with indexes on frequently queried fields (`userId`, `category`, `orderId`) |
| Real-time growth | Socket.IO rooms scoped by user ID (`user_<userId>`) prevent unnecessary message broadcast |
| Scheduled jobs | `src/jobs/` allows adding new cron jobs without modifying existing job code |
| Module isolation | Each module is independently testable and replaceable |

**Anti-patterns avoided:**
- No hardcoded secrets (environment variables only)
- No shared mutable state between modules
- No circular dependencies between modules
- No business logic in route handlers
- No database access from controllers
- No duplicated business logic across modules

---

## 10. Module Dependency Rules

| Rule | Enforcement |
|------|-------------|
| Modules cannot import models from other modules | Enforced by code review |
| Modules call services, not models | Enforced by code review |
| Admin module calls order.service and inventory.service | Documented pattern |
| Shared code lives in `shared/` | Enforced by code review |
| Middleware is cross-cutting (not in modules) | Enforced by code review |
| node-cron jobs live in `jobs/` | Enforced by code review |
| Socket.io lives in `sockets/` | Enforced by code review |

---

## 11. Consistency Review

This module breakdown has been reviewed against all existing documentation:

| Document | Consistency Check | Status |
|----------|-------------------|--------|
| docs/00-technology-decisions.md | Tech stack matches (Next.js, Express, MongoDB, Better Auth, SSLCOMMERZ, Socket.IO, Nodemailer, node-cron) | ✅ |
| docs/01-requirement-analysis.md | All 21 client requirements supported by module structure | ✅ |
| docs/02-software-requirements-specification.md | 30 FRs mapped to modules and routes | ✅ |
| docs/03-roles-and-permissions.md | RBAC enforced via auth.middleware.js, role.middleware.js, ownership.middleware.js | ✅ |
| docs/04-system-workflows.md | All 18 workflows supported by routes and services | ✅ |
| docs/05-module-breakdown.md | 12 modules mapped to backend services and frontend features | ✅ |
| docs/06-business-rules-and-edge-cases.md | Business rules enforced via middleware, services, and validators | ✅ |
| docs/07-requirement-audit.md | Traceability preserved; no contradictions introduced | ✅ |
| docs/08-authentication-architecture.md | Better Auth in Next.js, JWT via JWKS, Express verification | ✅ |
| docs/09-system-architecture.md | Component diagram and flows match module structure | ✅ |
| docs/11-database-schema-design.md | 14 collections mapped to modules | ✅ |
| docs/13-rest-api-design.md | 29 endpoints mapped to module routes | ✅ |

**Finding:** The feature-based modular architecture is consistent with all existing documentation.

---

## 12. Ambiguities and Open Questions

| # | Item | Impact on Architecture |
|---|------|------------------------|
| 1 | `pizza_varieties` standalone (no ingredient linkage) | Module may need to reference inventory items; clarify if pizza varieties are built from inventory or standalone |
| 2 | `delivery_address` optional but implied by "Sent to Delivery" | May affect order module schema and validation |
| 3 | `currency` value | Affects payment module and order module pricing |
| 4 | Stock deduction granularity for vegetables | Affects inventory module deduction logic |
| 5 | Order cancellation | No `Cancelled` status exists; stock restoration logic not defined |
| 6 | `stock_adjustment_audit.reason` free text | May need enum category in inventory module validation |

---
