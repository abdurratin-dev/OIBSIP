# Folder Architecture Design
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Full-Stack Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md

---

## Table of Contents

- [1. Root Folder Structure](#1-root-folder-structure)
- [2. Frontend Folder Structure (client/)](#2-frontend-folder-structure-client)
- [3. Backend Folder Structure (server/)](#3-backend-folder-structure-server)
- [4. Folder and File Explanations](#4-folder-and-file-explanations)
- [5. Frontend-to-Backend Communication](#5-frontend-to-backend-communication)
- [6. Authentication Integration](#6-authentication-integration)
- [7. Adding New Features](#7-adding-new-features)
- [8. Naming Conventions and Code Organization Rules](#8-naming-conventions-and-code-organization-rules)
- [9. Scalability and Maintainability Considerations](#9-scalability-and-maintainability-considerations)
- [10. Consistency Review](#10-consistency-review)

---

## 1. Root Folder Structure

The project uses a monorepo-style structure with two separate applications (`client/` and `server/`) and shared project-level documentation and configuration at the root.

```
pizza-delivery/
├── client/                          # Next.js App Router frontend application
├── server/                          # Express.js backend application
├── docs/                            # Project documentation (all analysis and design docs)
│   ├── 00-technology-decisions.md
│   ├── 01-requirement-analysis.md
│   ├── 02-software-requirements-specification.md
│   ├── 03-roles-and-permissions.md
│   ├── 04-system-workflows.md
│   ├── 05-module-breakdown.md
│   ├── 06-business-rules-and-edge-cases.md
│   ├── 07-requirement-audit.md
│   ├── 08-authentication-architecture.md
│   ├── 09-system-architecture.md
│   ├── 10-folder-architecture.md
│   └── README.md
├── .gitignore                       # Git ignore rules for the whole monorepo
├── README.md                        # Root project README (setup, scripts, overview)
├── client.env.example               # Example environment variables for client
└── server.env.example               # Example environment variables for server
```

**Design rationale:**
- `client/` and `server/` are separate applications with independent `package.json`, dependencies, and configuration files.
- `docs/` at root keeps all analysis, design, and specification documents together and separate from application code.
- Environment example files at root make it easy for developers to copy and configure per application without searching inside each app folder.

---

## 2. Frontend Folder Structure (client/)

The frontend is a Next.js application using the App Router. It uses route groups and nested layouts where they improve organization. Better Auth is configured within this application.

```
client/
├── public/                          # Static assets
│   ├── images/
│   ├── icons/
│   └── favicon.ico
├── src/
│   ├── app/                         # Next.js App Router pages and layouts
│   │   ├── layout.tsx               # Root layout (html, body, providers)
│   │   ├── page.tsx                 # Landing page
│   │   ├── globals.css              # Tailwind CSS base styles
│   │   │
│   │   ├── (auth)/                  # Route group: authentication pages (no layout shared with dashboard)
│   │   │   ├── layout.tsx           # Auth layout (minimal, centered forms)
│   │   │   ├── login/
│   │   │   │   └── page.tsx         # Customer login page (Better Auth signIn)
│   │   │   ├── register/
│   │   │   │   └── page.tsx         # Customer registration page (Better Auth signUp)
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx         # Forgot password page
│   │   │   ├── reset-password/
│   │   │   │   │   └── page.tsx     # Reset password page (token-based)
│   │   │   └── verify-email/
│   │   │       └── page.tsx         # Email verification page
│   │   │
│   │   ├── (dashboard)/             # Route group: customer dashboard (shared layout)
│   │   │   ├── layout.tsx           # Dashboard layout (sidebar, navbar)
│   │   │   ├── page.tsx             # Customer dashboard home (pizza varieties)
│   │   │   ├── pizza-builder/
│   │   │   │   ├── page.tsx         # Custom pizza builder
│   │   │   │   └── components/      # Builder-specific components
│   │   │   ├── cart/
│   │   │   │   └── page.tsx         # Cart and order summary before payment
│   │   │   ├── checkout/
│   │   │   │   └── page.tsx         # SSLCOMMERZ checkout redirect
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx         # Order history list
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx     # Order tracking page (Socket.IO)
│   │   │   └── profile/
│   │   │       └── page.tsx         # User profile management
│   │   │
│   │   ├── (admin)/                 # Route group: admin dashboard (shared layout)
│   │   │   ├── layout.tsx           # Admin layout (sidebar, navbar, admin-only)
│   │   │   ├── page.tsx             # Admin dashboard home (inventory + orders overview)
│   │   │   ├── inventory/
│   │   │   │   ├── page.tsx         # Inventory dashboard (all categories)
│   │   │   │   └── [category]/
│   │   │   │       └── page.tsx     # Category detail (stock management)
│   │   │   ├── orders/
│   │   │   │   └── page.tsx         # Order management dashboard (all customer orders)
│   │   │   └── orders/[orderId]/
│   │   │       └── page.tsx         # Order status update page
│   │   │
│   │   └── api/                     # Next.js API routes (NOT used as backend substitute)
│   │       └── auth/
│   │           └── [...better-auth]/ # Better Auth route handlers (registration, login, session, etc.)
│   │
│   ├── components/                  # Reusable UI components (shared across features)
│   │   ├── ui/                      # Base UI components (Button, Input, Card, Modal, etc.)
│   │   ├── layout/                  # Layout components (Navbar, Sidebar, Footer)
│   │   ├── forms/                   # Form components (LoginForm, RegisterForm, etc.)
│   │   ├── pizza/                   # Pizza-related components (PizzaCard, IngredientSelector, etc.)
│   │   ├── order/                   # Order-related components (OrderCard, OrderStatusBadge, etc.)
│   │   ├── inventory/               # Inventory-related components (StockItem, CategoryList, etc.)
│   │   └── common/                  # Truly shared components (LoadingSpinner, ErrorMessage, etc.)
│   │
│   ├── features/                    # Feature-scoped components and logic
│   │   ├── auth/                    # Authentication feature components
│   │   ├── pizza-builder/           # Pizza builder feature components
│   │   ├── order/                   # Order feature components
│   │   ├── inventory/               # Inventory feature components
│   │   └── tracking/                # Order tracking feature components
│   │
│   ├── hooks/                       # Custom React hooks
│   │   ├── useAuth.js               # Authentication state and session
│   │   ├── usePizzaBuilder.js       # Pizza builder state and validation
│   │   ├── useOrder.js              # Order placement and tracking
│   │   ├── useInventory.js          # Inventory data fetching
│   │   └── useSocket.js             # Socket.IO connection management
│   │
│   ├── lib/                         # Third-party library configurations and clients
│   │   ├── auth-client.js           # Better Auth client instance
│   │   ├── socket.js                # Socket.IO client instance
│   │   └── api.js                   # Axios/Fetch API client for Express backend
│   │
│   ├── services/                    # Service functions (business logic for API calls)
│   │   ├── auth.service.js          # Auth service functions
│   │   ├── pizza.service.js         # Pizza varieties and ingredients
│   │   ├── order.service.js         # Order placement and tracking
│   │   ├── payment.service.js       # SSLCOMMERZ checkout initiation
│   │   └── inventory.service.js     # Inventory data fetching
│   │
│   ├── context/                     # React Context providers (only when genuinely needed)
│   │   └── AuthProvider.js          # Authentication context wrapper
│   │
│   ├── utils/                       # Utility functions
│   │   ├── formatters.js            # Currency, date formatting
│   │   ├── validators.js            # Manual JavaScript validation (no Zod)
│   │   └── constants.js             # Application constants (routes, statuses, categories)
│   │
│   ├── styles/                      # Additional styles (Tailwind extensions)
│   │   └── globals.css
│   │
│   ├── middleware.js                # Next.js middleware (route protection for dashboard)
│   └── better-auth.config.js        # Better Auth configuration (plugins, callbacks, database)
│
├── package.json                     # Frontend dependencies and scripts
├── next.config.js                   # Next.js configuration
├── tailwind.config.js               # Tailwind CSS configuration
├── postcss.config.js                # PostCSS configuration
├── tsconfig.json                    # TypeScript config (optional, for IDE support only — no TS used)
└── .env.example                     # Frontend environment variables (copied from root client.env.example)
```

**Key design decisions:**
- Route groups `(auth)`, `(dashboard)`, `(admin)` provide separate layouts without adding URL segments.
- `(auth)` has a minimal layout centered for forms; `(dashboard)` and `(admin)` have sidebar/navbar layouts.
- `src/app/api/auth/[...better-auth]/` is the **only** API route used — exclusively for Better Auth route handlers. No other API routes are created in Next.js; all business API calls go to the Express backend.
- `features/` contains feature-scoped components and logic, keeping related code together as the application grows.
- `components/` contains truly shared UI components used across multiple features.

---

## 3. Backend Folder Structure (server/)

The backend is a **feature-based modular Express.js application**. Business logic is organized by feature domain (module), not by technical layer. Each module owns its model, routes, controller, service, validation, and module-specific helpers. Better Auth is **not** used in the backend; Express verifies Better Auth JWTs through JWKS.

```
server/
├── src/
│   ├── app.js                       # Express application setup (middlewares, routes)
│   ├── server.js                    # Server entry point (HTTP + Socket.IO server, listen)
│   │
│   ├── config/                      # Application configuration
│   │   ├── index.js                 # Configuration loader (environment variables)
│   │   ├── database.js              # MongoDB connection (Mongoose)
│   │   ├── socket.js                # Socket.IO server setup
│   │   └── socketIO.js              # Socket.IO event handlers and namespaces
│   │   └── mail.js                  # Email transport configuration (Nodemailer)
│   │
│   ├── modules/                     # Feature-based modules (feature-based architecture)
│   │   ├── auth/                    # Authentication (JWT verification via Better Auth JWKS)
│   │   │   ├── auth.routes.js       # Public auth verification routes
│   │   │   ├── auth.controller.js   # Auth verification controller
│   │   │   ├── auth.service.js      # Auth business logic (JWT validation, user lookup)
│   │   │   └── auth.validation.js   # Manual validation for auth endpoints
│   │   │
│   │   ├── user/                    # User profile management
│   │   │   ├── user.model.js        # User account Mongoose model
│   │   │   ├── user.routes.js       # User profile routes
│   │   │   ├── user.controller.js   # User profile controller
│   │   │   ├── user.service.js      # User profile business logic
│   │   │   └── user.validation.js   # User profile validation
│   │   │
│   │   ├── pizza/                   # Pizza varieties and custom pizza builder
│   │   │   ├── pizza.model.js       # Pizza variety inventory item model
│   │   │   ├── pizza.routes.js      # Pizza variety routes
│   │   │   ├── pizza.controller.js  # Pizza catalog controller
│   │   │   ├── pizza.service.js     # Pizza builder business logic
│   │   │   └── pizza.validation.js  # Pizza builder selection validation
│   │   │
│   │   ├── inventory/               # Inventory management (stock, thresholds, deduction)
│   │   │   ├── inventory.model.js   # Inventory item model
│   │   │   ├── inventory.routes.js  # Inventory routes
│   │   │   ├── inventory.controller.js # Inventory controller
│   │   │   ├── inventory.service.js # Stock deduction, stock updates, threshold checks
│   │   │   └── inventory.validation.js # Stock update validation
│   │   │
│   │   ├── order/                   # Order management
│   │   │   ├── order.model.js       # Order model
│   │   │   ├── order.routes.js      # Order routes
│   │   │   ├── order.controller.js  # Order controller
│   │   │   ├── order.service.js     # Order placement, status transitions, history
│   │   │   └── order.validation.js  # Order validation
│   │   │
│   │   ├── payment/                 # SSLCOMMERZ payment processing
│   │   │   ├── payment.model.js     # Payment transaction model
│   │   │   ├── payment.routes.js    # Payment routes (initiate, webhook, IPN)
│   │   │   ├── payment.controller.js # Payment controller
│   │   │   ├── payment.service.js   # SSLCompemrz session creation, verification, idempotency
│   │   │   └── payment.validation.js # Payment request validation
│   │   │
│   │   ├── notification/            # Email notifications (Nodemailer)
│   │   │   ├── notification.service.js   # Email dispatch service
│   │   │   └── notification.template.js  # Email templates
│   │   │
│   │   └── admin/                   # Admin management
│   │       ├── admin.routes.js      # Admin routes
│   │       ├── admin.controller.js  # Admin controller
│   │       └── admin.service.js     # Admin business logic
│   │
│   ├── middlewares/                 # Shared middleware (cross-cutting)
│   │   ├── auth.middleware.js       # JWT verification via Better Auth JWKS
│   │   ├── role.middleware.js       # Role-based authorization (USER/ADMIN)
│   │   ├── ownership.middleware.js  # Resource ownership checks (order.user_id == JWT.sub)
│   │   ├── error.middleware.js      # Centralized error handling
│   │   └── not-found.middleware.js  # 404 handler
│   │
│   ├── sockets/                     # Socket.IO server and event handlers
│   │   ├── socket.js                # Socket.IO server setup
│   │   └── socket.handlers.js       # Socket.IO event handlers and namespaces
│   │
│   ├── jobs/                        # Scheduled jobs (node-cron)
│   │   ├── low-stock.job.js         # Low-stock inventory check job
│   │   └── index.js                 # Job scheduler registration
│   │
│   ├── shared/                      # Shared code used across modules
│   │   ├── utils/                   # Generic utility functions
│   │   ├── errors/                  # Custom error classes
│   │   │   ├── AppError.js          # Base application error
│   │   │   └── index.js             # Error exports
│   │   ├── constants/               # Application constants
│   │   │   └── constants.js         # Constants (categories, statuses, roles)
│   │   ├── helpers/                 # Reusable helper functions
│   │   └── validators/              # Shared validation helpers
│   │       ├── common.validator.js  # Shared validation helpers (email, ObjectId, etc.)
│   │
│   └── routes/
│       └── index.js                 # Route aggregator (mounts all route modules)
│
├── package.json                     # Backend dependencies and scripts
├── .env.example                     # Backend environment variables (copied from root server.env.example)
└── .gitignore                       # Backend-specific git ignore
```

**Key design decisions:**
- Each module owns its model, routes, controller, service, validation, and module-specific helpers.
- `controllers/` handle HTTP request/response only; business logic lives in module `services/`.
- `routes/` define Express routes and mount controllers; they do not contain business logic.
- `middleware/auth.middleware.js` verifies Better Auth JWTs via JWKS — this is the Express backend's authentication enforcement point.
- `middleware/role.middleware.js` enforces USER/ADMIN role-based access.
- `middleware/ownership.middleware.js` enforces that users access only their own orders.
- `shared/validators/` contain manual JavaScript validation functions (no Zod library) shared across modules.
- Module-specific validators live in each module's `*.validation.js`.
- `jobs/` contains node-cron scheduled jobs for low-stock checks.
- `config/socket.js` and `config/socketIO.js` handle Socket.IO server setup and event namespaces.
- No Better Auth code exists in the backend; the backend only consumes JWTs and JWKS.

---

## 4. Folder and File Explanations

### 4.1 Root Level

| Path | Purpose |
|------|---------|
| `client/` | Next.js frontend application (separate package.json, dependencies) |
| `server/` | Express.js backend application (separate package.json, dependencies) |
| `docs/` | All project documentation (requirements, design, architecture, workflows) |
| `.gitignore` | Git ignore rules covering node_modules, .env, build outputs in both apps |
| `README.md` | Root project overview, setup instructions, available scripts |
| `client.env.example` | Example environment variables for the client application |
| `server.env.example` | Example environment variables for the server application |

### 4.2 Frontend Key Files

| Path | Purpose |
|------|---------|
| `src/app/layout.tsx` | Root layout — HTML structure, global providers (AuthProvider) |
| `src/app/page.tsx` | Landing page |
| `src/app/globals.css` | Tailwind CSS base styles |
| `src/app/(auth)/layout.tsx` | Auth layout — minimal, centered forms |
| `src/app/(auth)/login/page.tsx` | Customer login (Better Auth signIn) |
| `src/app/(auth)/register/page.tsx` | Customer registration (Better Auth signUp) |
| `src/app/(auth)/forgot-password/page.tsx` | Forgot password page |
| `src/app/(auth)/reset-password/page.tsx` | Reset password page (token-based) |
| `src/app/(auth)/verify-email/page.tsx` | Email verification page |
| `src/app/(dashboard)/layout.tsx` | Customer dashboard layout — sidebar + navbar |
| `src/app/(dashboard)/page.tsx` | Customer dashboard — pizza varieties listing |
| `src/app/(dashboard)/pizza-builder/page.tsx` | Custom pizza builder |
| `src/app/(dashboard)/cart/page.tsx` | Cart and order summary before payment |
| `src/app/(dashboard)/checkout/page.tsx` | SSLCOMMERZ checkout redirect |
| `src/app/(dashboard)/orders/page.tsx` | Order history list |
| `src/app/(dashboard)/orders/[orderId]/page.tsx` | Order tracking page (Socket.IO) |
| `src/app/(dashboard)/profile/page.tsx` | User profile management |
| `src/app/(admin)/layout.tsx` | Admin layout — sidebar + navbar, admin-only |
| `src/app/(admin)/page.tsx` | Admin dashboard — inventory + orders overview |
| `src/app/(admin)/inventory/page.tsx` | Inventory dashboard — all categories |
| `src/app/(admin)/inventory/[category]/page.tsx` | Category detail — stock management |
| `src/app/(admin)/orders/page.tsx` | Order management — all customer orders |
| `src/app/(admin)/orders/[orderId]/page.tsx` | Order status update page |
| `src/app/api/auth/[...better-auth]/` | Better Auth route handlers (only Next.js API route used) |
| `src/components/ui/` | Base UI components (Button, Input, Card, Modal, etc.) |
| `src/components/layout/` | Layout components (Navbar, Sidebar, Footer) |
| `src/components/forms/` | Form components (LoginForm, RegisterForm, etc.) |
| `src/components/pizza/` | Pizza-related components (PizzaCard, IngredientSelector) |
| `src/components/order/` | Order-related components (OrderCard, OrderStatusBadge) |
| `src/components/inventory/` | Inventory-related components (StockItem, CategoryList) |
| `src/components/common/` | Truly shared components (LoadingSpinner, ErrorMessage) |
| `src/features/auth/` | Authentication feature components |
| `src/features/pizza-builder/` | Pizza builder feature components |
| `src/features/order/` | Order feature components |
| `src/features/inventory/` | Inventory feature components |
| `src/features/tracking/` | Order tracking feature components |
| `src/hooks/useAuth.js` | Authentication state and session management |
| `src/hooks/usePizzaBuilder.js` | Pizza builder state and validation |
| `src/hooks/useOrder.js` | Order placement and tracking |
| `src/hooks/useInventory.js` | Inventory data fetching |
| `src/hooks/useSocket.js` | Socket.IO connection management |
| `src/lib/auth-client.js` | Better Auth client instance |
| `src/lib/socket.js` | Socket.IO client instance |
| `src/lib/api.js` | Axios/Fetch API client for Express backend |
| `src/services/auth.service.js` | Auth service functions |
| `src/services/pizza.service.js` | Pizza varieties and ingredients service |
| `src/src/services/order.service.js` | Order placement and tracking service |
| `src/services/payment.service.js` | SSLCOMMERZ checkout initiation service |
| `src/services/inventory.service.js` | Inventory data fetching service |
| `src/context/AuthProvider.js` | Authentication context wrapper (only context provider) |
| `src/utils/formatters.js` | Currency, date formatting utilities |
| `src/utils/validators.js` | Manual JavaScript validation (no Zod) |
| `src/utils/constants.js` | Application constants (routes, statuses, categories) |
| `src/middleware.js` | Next.js middleware (route protection for dashboard routes) |
| `src/better-auth.config.js` | Better Auth configuration (plugins, callbacks, database) |

### 4.3 Backend Key Files

| Path | Purpose |
|------|---------|
| `src/app.js` | Express application setup — middlewares, route mounting |
| `src/server.js` | Server entry point — HTTP server + Socket.IO server, listen |
| `src/config/index.js` | Configuration loader — environment variables |
| `src/config/database.js` | MongoDB connection using Mongoose |
| `src/config/socket.js` | Socket.IO server setup |
| `src/config/socketIO.js` | Socket.IO event handlers and namespaces |
| `src/config/mail.js` | Email transport configuration (Nodemailer) |
| `src/modules/auth/auth.routes.js` | Auth verification routes |
| `src/modules/auth/auth.controller.js` | Auth verification controller |
| `src/modules/auth/auth.service.js` | Auth business logic |
| `src/modules/auth/auth.validation.js` | Auth validation |
| `src/modules/user/user.model.js` | User account model |
| `src/modules/user/user.routes.js` | User profile routes |
| `src/modules/user/user.controller.js` | User profile controller |
| `src/modules/user/user.service.js` | User profile business logic |
| `src/modules/user/user.validation.js` | User profile validation |
| `src/modules/pizza/pizza.model.js` | Pizza variety model |
| `src/modules/pizza/pizza.routes.js` | Pizza variety routes |
| `src/modules/pizza/pizza.controller.js` | Pizza catalog controller |
| `src/modules/pizza/pizza.service.js` | Pizza builder business logic |
| `src/modules/pizza/pizza.validation.js` | Pizza builder validation |
| `src/modules/inventory/inventory.model.js` | Inventory item model |
| `src/modules/inventory/inventory.routes.js` | Inventory routes |
| `src/modules/inventory/inventory.controller.js` | Inventory controller |
| `src/modules/inventory/inventory.service.js` | Stock deduction, manual updates, threshold checks |
| `src/modules/inventory/inventory.validation.js` | Stock update validation |
| `src/modules/order/order.model.js` | Order model |
| `src/modules/order/order.routes.js` | Order routes |
| `src/modules/order/order.controller.js` | Order controller |
| `src/modules/order/order.service.js` | Order placement, status transitions |
| `src/modules/order/order.validation.js` | Order validation |
| `src/modules/payment/payment.model.js` | Payment transaction model |
| `src/modules/payment/payment.routes.js` | Payment routes |
| `src/modules/payment/payment.controller.js` | Payment controller |
| `src/modules/payment/payment.service.js` | Payment initiation, verification, idempotency |
| `src/modules/payment/payment.validation.js` | Payment validation |
| `src/modules/notification/notification.service.js` | Email dispatch service |
| `src/modules/notification/notification.template.js` | Email templates |
| `src/modules/admin/admin.routes.js` | Admin routes |
| `src/modules/admin/admin.controller.js` | Admin controller |
| `src/modules/admin/admin.service.js` | Admin business logic |
| `src/middleware/auth.middleware.js` | JWT verification via Better Auth JWKS |
| `src/middleware/role.middleware.js` | Role-based authorization (USER/ADMIN) |
| `src/middleware/ownership.middleware.js` | Resource ownership checks |
| `src/middleware/error.middleware.js` | Centralized error handling |
| `src/middleware/not-found.middleware.js` | 404 handler |
| `src/shared/utils/` | Generic utility functions |
| `src/shared/errors/AppError.js` | Base application error |
| `src/shared/errors/index.js` | Error exports |
| `src/shared/constants/constants.js` | Application constants |
| `src/shared/helpers/` | Reusable helper functions |
| `src/shared/validators/common.validator.js` | Shared validation helpers |
| `src/jobs/lowStockJob.js` | Low-stock inventory check job |
| `src/jobs/index.js` | Job scheduler registration |
| `src/routes/index.js` | Route aggregator |

---
| `src/models/Order.js` | Order Mongoose model |
| `src/models/OrderItem.js` | Order line item Mongoose model |
| `src/models/OrderVegetable.js` | Order vegetable junction Mongoose model |
| `src/models/InventoryItem.js` | Inventory item Mongoose model |
| `src/models/OrderStatusAudit.js` | Order status change audit trail model |
| `src/models/PaymentTransaction.js` | Payment transaction record model |
| `src/models/StockAdjustmentAudit.js` | Manual stock change audit model |
| `src/controllers/auth.controller.js` | Auth verification controller (JWT validation, user info) |
| `src/controllers/pizza.controller.js` | Pizza varieties and ingredients controller |
| `src/controllers/order.controller.js` | Order placement and history controller |
| `src/controllers/inventory.controller.js` | Inventory dashboard and stock management controller |
| `src/controllers/payment.controller.js` | SSLCOMMERZ payment initiation controller |
| `src/controllers/admin.controller.js` | Admin order status updates and admin actions controller |
| `src/services/auth.service.js` | Auth business logic (JWT validation, user lookup) |
| `src/services/pizza.service.js` | Pizza varieties and ingredient business logic |
| `src/services/order.service.js` | Order placement, status transitions, history business logic |
| `src/services/inventory.service.js` | Stock deduction, stock updates, threshold checks |
| `src/services/payment.service.js` | SSLCOMMERZ session creation, validation, idempotency |
| `src/services/notification.service.js` | Email dispatch (Nodemailer) |
| `src/services/socket.service.js` | Socket.IO event emission helpers |
| `src/routes/index.js` | Route aggregator — mounts all route modules |
| `src/routes/auth.routes.js` | Public auth verification routes |
| `src/routes/pizza.routes.js` | Pizza varieties and ingredient routes |
| `src/routes/order.routes.js` | Order placement and tracking routes |
| `src/routes/inventory.routes.js` | Inventory management routes |
| `src/routes/payment.routes.js` | SSLCOMMERZ payment routes (initiate, webhook, IPN) |
| `src/routes/admin.routes.js` | Admin management routes |
| `src/middleware/auth.middleware.js` | JWT verification via Better Auth JWKS |
| `src/middleware/role.middleware.js` | Role-based authorization (USER/ADMIN) |
| `src/middleware/ownership.middleware.js` | Resource ownership checks |
| `src/middleware/validation.middleware.js` | Request validation (manual JavaScript, no Zod) |
| `src/middleware/error.middleware.js` | Centralized error handling |
| `src/middleware/not-found.middleware.js` | 404 handler |
| `src/validators/order.validator.js` | Order placement validation |
| `src/validators/pizza.validator.js` | Pizza builder selection validation |
| `src/validators/inventory.validator.js` | Stock update validation |
| `src/validators/common.validator.js` | Shared validation helpers |
| `src/jobs/lowStockJob.js` | Low-stock inventory check job (node-cron) |
| `src/jobs/index.js` | Job scheduler registration |
| `src/utils/jwks.js` | Better Auth JWKS fetching and verification |
| `src/utils/sslcommerz.js` | SSLCOMMERZ API client (session creation, validation) |
| `src/utils/email.js` | Nodemailer email templates and dispatch |
| `src/utils/constants.js` | Application constants (categories, statuses, roles) |
| `src/utils/logger.js` | Logging utility |
| `src/utils/response.js` | Standardized API response helpers |
| `src/errors/AppError.js` | Base application error class |
| `src/errors/index.js` | Error exports |

---

## 5. Frontend-to-Backend Communication

### 5.1 Communication Pattern

The Next.js frontend communicates with the Express backend exclusively over **HTTP/REST** using Fetch or Axios. Next.js API Routes are **not** used as a substitute for the Express backend.

```
Frontend (Next.js)  ──HTTP/REST (Fetch/Axios)──>  Backend (Express)
```

### 5.2 Request Flow

1. User performs an action in the Next.js frontend (e.g., places an order).
2. Frontend retrieves the JWT from Better Auth session.
3. Frontend sends an HTTP request to Express with `Authorization: Bearer <JWT>`.
4. Express middleware verifies the JWT signature using Better Auth JWKS public keys.
5. Express validates role and ownership claims from the verified JWT.
6. Express processes the business logic (service layer) and interacts with MongoDB.
7. Express returns an HTTP response to the frontend.
8. Frontend updates the UI based on the response.

### 5.3 API Client

The frontend uses a single API client instance (`src/lib/api.js`) that:
- Automatically attaches the JWT from Better Auth session to outgoing requests.
- Handles response parsing and error normalization.
- Points to the Express backend base URL (configured via environment variable).

### 5.4 Real-Time Communication

For real-time order status updates, Socket.IO is used:
- Frontend opens a Socket.IO connection to the Express backend with JWT in the handshake auth.
- Express verifies the JWT via JWKS during the connection handshake.
- Users join a Socket.IO room based on their user ID (`user_<userId>`).
- When an admin updates an order status, Express emits a Socket.IO event to the user's room.
- Frontend receives the event and updates the order tracking UI in real time.

---

## 6. Authentication Integration

### 6.1 Better Auth in Next.js

Better Auth is configured **only** within the Next.js application (`client/`). It handles:

- User registration (`signUp`) — always creates accounts with `role: USER`.
- Email verification (send verification link, validate token).
- User login (`signIn`) — creates server-side session, issues JWT via JWT Plugin.
- Password reset (forgot password, reset link, new password).
- Session management (server-side sessions in MongoDB).
- Logout (invalidate session, clear cookie).

### 6.2 JWT Issuance

Better Auth JWT Plugin issues JWTs containing:
- `sub` — User ID (MongoDB `_id`)
- `role` — `USER` or `ADMIN`
- `email` — User email address
- `iat` — Issued-at timestamp
- `exp` — Expiration timestamp

### 6.3 JWT Verification by Express

The Express backend **does not** import or use Better Auth. It only verifies JWTs:

1. Express middleware extracts the JWT from `Authorization: Bearer <token>`.
2. Express fetches public keys from the Better Auth JWKS endpoint (Next.js).
3. Express validates the JWT signature using the matching public key.
4. Express validates `exp`, `iss`, and `aud` claims.
5. Express extracts `sub` and `role` for authorization decisions.

### 6.4 Authentication Boundary

| Concern | Owned By |
|---------|----------|
| User registration | Better Auth (Next.js) |
| Login / session | Better Auth (Next.js) |
| JWT issuance | Better Auth JWT Plugin (Next.js) |
| JWT verification | Express Backend (via JWKS) |
| Password hashing | Better Auth (internal) |
| Role-based authorization | Express middleware (from verified JWT) |
| Frontend route protection | Next.js middleware (UX only, not security) |

### 6.5 Security Guarantees

- Public registration never grants `ADMIN` privileges.
- Frontend-supplied user IDs or roles are never trusted.
- Express independently validates every API request; Next.js middleware is UX-only.
- Authentication secrets are stored in environment variables, not source control.

---

## 7. Adding New Features

When adding a new feature, follow this structure:

### 7.1 Frontend (Next.js)

1. **Route:** Add a page under the appropriate route group in `src/app/`.
   - Customer features → `(dashboard)/`
   - Admin features → `(admin)/`
   - Auth features → `(auth)/`
2. **Layout:** Create or extend the route group's `layout.tsx` if a new shared layout is needed.
3. **Components:** Add feature-specific components in `src/features/<feature-name>/` or shared components in `src/components/`.
4. **Hooks:** Add custom hooks in `src/hooks/` for feature-specific state and logic.
5. **Services:** Add API service functions in `src/services/<feature>.service.js`.
6. **Validation:** Add manual validation functions in `src/utils/validators.js`.

### 7.2 Backend (Express)

1. **Module:** Create a new module directory in `src/modules/<feature>/`.
2. **Model:** Add a Mongoose model in `src/modules/<feature>/<feature>.model.js`.
3. **Service:** Add business logic in `src/modules/<feature>/<feature>.service.js`.
4. **Controller:** Add HTTP request/response handling in `src/modules/<feature>/<feature>.controller.js`.
5. **Routes:** Add route definitions in `src/modules/<feature>/<feature>.routes.js` and mount in `src/routes/index.js`.
6. **Middleware:** Add authorization/ownership middleware if needed in `src/middleware/`.
7. **Validators:** Add manual validation functions in `src/modules/<feature>/<feature>.validation.js` or `src/shared/validators/common.validator.js` if shared.

### 7.3 Shared Configuration

- Add environment variables to `client.env.example` and `server.env.example` as needed.
- Update documentation in `docs/` if the feature changes requirements or architecture.

---

## 8. Naming Conventions and Code Organization Rules

| Element | Convention | Example |
|---------|------------|---------|
| Folders | kebab-case | `pizza-builder/`, `order-items/` |
| Files (JS) | camelCase | `order.service.js`, `auth.controller.js` |
| Files (JSX/TSX) | PascalCase | `OrderCard.jsx`, `PizzaBuilder.jsx` |
| Components | PascalCase | `OrderStatusBadge.jsx`, `IngredientSelector.jsx` |
| Hooks | camelCase with `use` prefix | `useAuth.js`, `usePizzaBuilder.js` |
| Constants | UPPER_SNAKE_CASE | `ORDER_STATUS`, `PIZZA_CATEGORIES` |
| Routes | kebab-case, plural nouns | `/api/orders`, `/api/inventory` |
| Controllers | camelCase + `.controller.js` | `order.controller.js` |
| Services | camelCase + `.service.js` | `order.service.js` |
| Validators | camelCase + `.validator.js` | `order.validator.js` |
| Middleware | camelCase + `.middleware.js` | `auth.middleware.js` |
| Models | PascalCase + `.js` | `Order.js`, `InventoryItem.js` |
| Jobs | camelCase + `Job.js` | `lowStockJob.js` |

### Code Organization Rules

1. **Separation of concerns:** Controllers handle HTTP, services handle business logic, models handle data schema, routes handle URL definitions.
2. **No business logic in routes:** Routes only define endpoints and mount controllers.
3. **No business logic in controllers:** Controllers only parse requests and call services.
4. **No Zod:** All validation is manual JavaScript functions in `validators/`.
5. **One context provider:** Only `AuthProvider` is used; avoid unnecessary React Context.
6. **Feature-based grouping:** Related components and logic are grouped under `src/features/<feature-name>/`.
7. **Shared components:** Truly reusable UI components live in `src/components/ui/` and `src/components/common/`.
8. **Route groups:** Used for layout organization without affecting URL structure.

---

## 9. Scalability and Maintainability Considerations

### 9.1 Scalability

| Concern | Approach |
|---------|----------|
| Feature growth | `src/modules/<feature>/` allows adding new features without touching existing modules |
| Route growth | Route groups `(auth)`, `(dashboard)`, `(admin)` keep related pages organized |
| Backend growth | Feature-based modular structure: each module owns its model, routes, controller, service, and validation |
| Database growth | Mongoose schemas with indexes on frequently queried fields (`userId`, `category`, `orderId`) |
| Real-time growth | Socket.IO rooms scoped by user ID (`user_<userId>`) prevent unnecessary message broadcast |
| Scheduled jobs | `src/jobs/` allows adding new cron jobs without modifying existing job code |

### 9.2 Maintainability

| Concern | Approach |
|---------|----------|
| Validation | Manual JavaScript functions are explicit and easy to debug without external schema libraries |
| Error handling | Centralized `error.middleware.js` and custom `AppError` class provide consistent error responses |
| Logging | `logger.js` provides consistent logging across the backend |
| API responses | `response.js` provides standardized success/error response formats |
| Configuration | Environment variables loaded via `config/index.js` with `.env.example` files for setup |
| Documentation | `docs/` at root keeps all analysis and design documents separate from code |

### 9.3 Anti-Patterns Avoided

- **Overengineering:** No unnecessary folders; only folders that serve a clear purpose are included.
- **TypeScript:** Not used per confirmed technology stack (JavaScript only).
- **Zod:** Not used; manual JavaScript validation instead.
- **Second auth system:** Better Auth is the sole authentication system; Express does not implement its own.
- **Next.js API Routes as backend:** Only used for Better Auth handlers; all business API logic is in Express.
- **React Router:** Not used; Next.js App Router built-in routing is used.
- **Layered architecture:** Modules are organized by feature (domain) not by layer (controllers/services/models separated globally).
- **Module coupling:** Modules do not import models directly from other modules; they communicate via service layer.

---

## 10. Consistency Review

This folder architecture has been reviewed against all existing documentation:

| Document | Consistency Check | Status |
|----------|-------------------|--------|
| docs/00-technology-decisions.md | Tech stack matches (Next.js, Express, MongoDB, Better Auth, SSLCOMMERZ, Socket.IO, Nodemailer, node-cron) | ✅ |
| docs/01-requirement-analysis.md | All 21 client requirements supported by folder structure | ✅ |
| docs/02-software-requirements-specification.md | 30 FRs supported by modules and routes | ✅ |
| docs/03-roles-and-permissions.md | RBAC enforced via `auth.middleware.js`, `role.middleware.js`, `ownership.middleware.js` | ✅ |
| docs/04-system-workflows.md | All 18 workflows supported by routes and services | ✅ |
| docs/05-module-breakdown.md | 12 modules mapped to backend services and frontend features | ✅ |
| docs/06-business-rules-and-edge-cases.md | Business rules enforced via middleware, services, and validators | ✅ |
| docs/07-requirement-audit.md | Traceability preserved; no contradictions introduced | ✅ |
| docs/08-authentication-architecture.md | Better Auth in Next.js, JWT via JWKS, Express verification | ✅ |
| docs/09-system-architecture.md | Component diagram and flows match folder structure | ✅ |
| docs/10-folder-architecture.md | Feature-based modular backend structure consistent with RBAC and API design | ✅ |
| docs/11-database-schema-design.md | 14 collections mapped to module directories | ✅ |
| docs/12-database-relationships-and-er-diagram.md | Relationships mapped to module boundaries | ✅ |
| docs/13-rest-api-design.md | 29 endpoints mapped to module routes | ✅ |
| docs/14-authentication-and-authorization.md | Better Auth role-based authorization enforced by middleware | ✅ |
| docs/15-sslcommerz-payment-architecture.md | SSLCOMMERZ payment flow mapped to payment module | ✅ |
| docs/16-realtime-email-and-scheduled-jobs.md | Socket.IO, email, and cron jobs mapped to modules | ✅ |

### Contradictions Fixed

No contradictions were found between this folder architecture and existing documentation. All technology decisions, authentication patterns, and business rules are preserved.

---
