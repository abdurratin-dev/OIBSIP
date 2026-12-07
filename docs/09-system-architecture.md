# System Architecture Design
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Technology Responsibilities](#2-technology-responsibilities)
- [3. System Component Diagram](#3-system-component-diagram)
- [4. Request-Response Flow (Next.js ↔ Express)](#4-request-response-flow-nextjs--express)
- [5. Authentication Flow](#5-authentication-flow)
- [6. Payment Flow (SSLCOMMERZ)](#6-payment-flow-sslcommerz)
- [7. Real-Time Communication Flow (Socket.IO)](#7-real-time-communication-flow-socketio)
- [8. Inventory Notification Flow (node-cron)](#8-inventory-notification-flow-node-cron)
- [9. MongoDB and Mongoose Data Design](#9-mongodb-and-mongoose-data-design)
- [10. Role-Based Authorization](#10-role-based-authorization)
- [11. Security Boundaries](#11-security-boundaries)
- [12. Error Handling Strategy](#12-error-handling-strategy)
- [13. Deployment Architecture Overview](#13-deployment-architecture-overview)
- [14. Ambiguities and Open Questions](#14-ambiguities-and-open-questions)

---

## 1. Architecture Overview

The Pizza Delivery and Inventory Management System follows a **decoupled, two-application architecture**:

- **Application 1 — Frontend:** Next.js (App Router) application handling the user interface, client-side routing, and authentication UI. Better Auth is configured within this application for user identity management, session handling, and JWT issuance.
- **Application 2 — Backend:** Separate Node.js + Express.js REST API server handling business logic, data persistence, payment processing, inventory management, and real-time communication. The Express backend does **not** implement its own authentication system; it verifies JWTs issued by Better Auth using the Better Auth JWKS endpoint.

The two applications communicate exclusively over HTTP/REST (Next.js → Express) and Socket.IO (Express → Next.js for real-time updates). Next.js API Routes are **not** used as a substitute for the Express backend.

### 1.1 Design Principles

| Principle | Description |
|-----------|-------------|
| Decoupled applications | Next.js frontend and Express backend are separate, independently deployable applications. |
| Single auth system | Better Auth is the sole authentication system; no custom JWT implementation exists. |
| Backend-enforced security | Express independently validates every API request via JWT/JWKS; frontend route protection is UX-only. |
| No shared secrets | Express never holds Better Auth signing keys; it verifies via public JWKS. |
| Atomic inventory operations | Stock deduction occurs within database transactions to prevent overselling. |
| Idempotent payment callbacks | Duplicate SSLCOMMERZ webhooks/IPNs are handled without re-processing. |

---

## 2. Technology Responsibilities

| Layer | Technology | Responsibility |
|-------|-----------|----------------|
| Frontend | Next.js (App Router), JavaScript, Tailwind CSS | UI rendering, client-side routing, authentication UI, Socket.IO client, API consumption via Fetch/Axios |
| Auth | Better Auth (Next.js) | User registration, login, session management, email verification, password reset, JWT issuance via JWT Plugin |
| Backend API | Node.js + Express.js, JavaScript | REST API, business logic, order management, inventory management, payment initiation, SSLCOMMERZ webhook/IPN handling |
| Database | MongoDB + Mongoose | Document storage, schema validation, atomic transactions for stock deduction |
| Auth Verification | Better Auth JWKS | Express verifies JWT signatures using public keys published by Better Auth |
| Payments | SSLCOMMERZ (Sandbox/Test Mode) | Payment session creation, hosted checkout, callbacks, IPN, transaction validation |
| Email | Nodemailer | Transactional email dispatch (verification, reset, low-stock alerts) |
| Scheduling | node-cron | Periodic low-stock inventory checks |
| Real-time | Socket.IO | Bi-directional order status propagation from Express to Next.js |
| DevOps | Git, GitHub, Postman | Version control, collaboration, API testing |

---

## 3. System Component Diagram

```mermaid
flowchart TD
    subgraph Client[Client Browser]
        UI[Next.js App Router Frontend<br/>Tailwind CSS UI]
        BAC[Better Auth Client]
        SOC[Socket.IO Client]
    end

    subgraph AuthApp[Next.js Application - Better Auth]
        BAS[Better Auth Server]
        JWT[JWT Plugin - Token Issuance]
        EMAIL[Email Service - Nodemailer]
        SESS[Session Management - MongoDB]
    end

    subgraph API[Express.js Backend]
        GW[API Gateway / Route Middleware]
        JWKSV[JWT Verification via JWKS]
        RM[Role-Based Authorization Middleware]
        OM[Order Management Module]
        IM[Inventory Module]
        PM[Payment Module - SSLCOMMERZ]
        NM[Notification Module - Nodemailer + node-cron]
        RT[Real-Time Module - Socket.IO Server]
    end

    subgraph DB[(MongoDB)]
        UC[User Collection - Better Auth]
        OC[Order Collection]
        IC[Inventory Collection]
        AC[Audit Collection]
        PC[Payment Transaction Collection]
    end

    subgraph External[External Services]
        SSL[SSLCOMMERZ Sandbox<br/>Hosted Checkout + Webhooks/IPN]
        SMTP[(SMTP / Email Provider)]
    end

    UI <--> BAC
    BAC <--> BAS
    BAS --> JWT
    JWT -->|JWT (role claim)| GW
    BAS --> EMAIL
    SESS --> UC
    EMAIL --> SMTP

    UI -->|REST API (JWT in header)| GW
    GW --> JWKSV
    JWKSV -->|Validate signature| BAS
    GW --> RM
    RM -->|Authorize role| OM
    RM -->|Authorize role| IM
    RM -->|Authorize role| PM
    GW --> OM
    GW --> IM
    GW --> PM
    GW --> NM

    OM --> OC
    IM --> IC
    PM --> PC
    RM --> AC

    PM -.->|Initiate payment| SSL
    SSL -.->|Callback / IPN| PM
    NM -.->|Low-stock alert| SMTP
    RT -.->|Socket.IO push| SOC
    SOC <--> UI

    style Client fill:#e1f5fe
    style AuthApp fill:#e8f5e9
    style API fill:#fff3e0
    style DB fill:#f3e5f5
    style External fill:#ffebee
```

---

## 4. Request-Response Flow (Next.js ↔ Express)

### 4.1 Standard API Request Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant N as Next.js Frontend
    participant E as Express Backend
    participant B as Better Auth (Next.js)
    participant J as Better Auth JWKS
    participant M as MongoDB

    U->>N: Clicks action (e.g., place order)
    N->>B: Get session / JWT from Better Auth
    B-->>N: Return JWT (signed by Better Auth)
    N->>E: HTTP request + Authorization: Bearer <JWT>
    E->>J: Fetch public keys (cached)
    J-->>E: Return JWKS public keys
    E->>E: Verify JWT signature + exp + role
    E->>M: Read/write business data
    M-->>E: Return data
    E-->>N: HTTP response (200/201/400/401/403/500)
    N-->>U: Render UI update
```

### 4.2 Key Rules

- The Next.js frontend attaches the JWT (obtained from Better Auth) to the `Authorization: Bearer <token>` header on every protected API request to Express.
- Express verifies the JWT signature using Better Auth JWKS public keys **before** processing any business logic.
- Express extracts `sub` (user ID) and `role` from the verified JWT payload; frontend-supplied user IDs or roles are never trusted.
- Next.js API Routes are **not** used to proxy or replace Express endpoints.

---

## 5. Authentication Flow

### 5.1 Authentication Architecture Summary

Better Auth runs exclusively within the Next.js application. The Express backend is **authentication-agnostic** — it does not import Better Auth, does not hash passwords, and does not issue tokens. It only verifies JWTs issued by Better Auth JWT Plugin using the JWKS endpoint.

### 5.2 User Registration Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant S as SMTP/Email

    U->>N: Enter email + password, click Register
    N->>B: Better Auth signUp(email, password)
    B->>M: Check email uniqueness
    M-->>B: Email available
    B->>M: Create user (role=USER, verified=false)
    B->>S: Send verification email (Nodemailer)
    B-->>N: Return 201 (verification pending)
    N-->>U: Redirect to login with verification notice
```

### 5.3 User Login Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant E as Express Backend

    U->>N: Enter email + password, click Login
    N->>B: Better Auth signIn(email, password)
    B->>M: Validate credentials
    B->>B: Check email verified
    B->>B: Create server-side session
    B->>B: JWT Plugin issues JWT (sub, role=USER, email, iat, exp)
    B-->>N: Return session + JWT
    N->>N: Store session cookie
    N-->>U: Redirect to dashboard
    N->>E: API request + Authorization: Bearer <JWT>
    E->>E: Verify JWT via Better Auth JWKS
    E-->>N: Return authorized response
```

### 5.4 Admin Login Flow

```mermaid
sequenceDiagram
    participant A as Admin
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant E as Express Backend

    A->>N: Enter admin email + password, click Admin Login
    N->>B: Better Auth signIn(email, password)
    B->>M: Validate credentials
    B->>B: Check role = ADMIN
    B->>B: Create server-side session
    B->>B: JWT Plugin issues JWT (sub, role=ADMIN, email, iat, exp)
    B-->>N: Return session + JWT
    N-->>A: Redirect to admin dashboard
    N->>E: Admin API request + Authorization: Bearer <JWT>
    E->>E: Verify JWT via Better Auth JWKS, check role=ADMIN
    E-->>N: Return authorized admin response
```

### 5.5 Password Reset Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant S as SMTP/Email

    U->>N: Submit email on forgot password page
    N->>B: Better Auth sendResetPassword(email)
    B->>M: Check email exists
    B->>S: Send reset email with time-bound token (Nodemailer)
    B-->>N: Return 200 (generic - no enumeration)
    N-->>U: Check email for reset link
    U->>N: Click reset link, enter new password
    N->>B: Better Auth resetPassword(token, newPassword)
    B->>M: Validate token, update password hash
    B->>B: Invalidate reset token (single-use)
    B-->>N: Return 200
    N-->>U: Redirect to login
```

### 5.6 Logout Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)

    U->>N: Click Logout
    N->>B: Better Auth signOut()
    B->>B: Invalidate server-side session
    B-->>N: Return 200
    N->>N: Clear session cookie
    N-->>U: Redirect to login page
```

**Note:** JWTs issued by Better Auth JWT Plugin remain valid until their `exp` (short expiration recommended). Express relies on JWT expiration and JWKS verification; it does not maintain a session blocklist.

---

## 6. Payment Flow (SSLCOMMERZ)

### 6.1 Payment Flow Overview

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant E as Express Backend
    participant M as MongoDB
    participant S as SSLCOMMERZ Sandbox

    U->>N: Confirm order summary, click Pay
    N->>E: POST /api/payments/initiate + JWT
    E->>E: Verify JWT (USER role), check order ownership
    E->>M: Create order (status=Order Received, payment=pending)
    E->>S: Create SSLCOMMERZ test-mode payment session
    S-->>E: Return checkout URL + session ID
    E-->>N: Return checkout URL
    N-->>U: Redirect to SSLCOMMERZ hosted checkout
    U->>S: Complete test payment
    S->>E: Webhook / IPN (payment result)
    E->>E: Verify SSLCOMMERZ signature
    E->>E: Call SSLCOMMERZ Transaction Validation API
    E->>E: Verify transaction ID, amount, currency, status
    E->>M: Update order payment=paid
    E->>M: Atomic stock deduction (transaction)
    E-->>S: Return 200 (acknowledge)
    S-->>U: Redirect back to system (success/fail/cancel)
    N->>E: GET /api/orders/:id + JWT
    E->>M: Read updated order status
    E-->>N: Return order with payment=paid
    N-->>U: Display order confirmation + tracking
```

### 6.2 SSLCOMMERZ Endpoints (Express Backend)

| Endpoint | Method | Purpose | Authentication |
|----------|--------|---------|----------------|
| `POST /api/payments/initiate` | POST | Create SSLCOMMERZ payment session, return checkout URL | JWT (USER) |
| `POST /api/payments/webhook` | POST | Receive SSLCOMMERZ success/failure/cancel callback | SSLCOMMERZ signature (no JWT) |
| `POST /api/payments/ipn` | POST | Receive SSLCOMMERZ Instant Payment Notification | SSLCOMMERZ signature (no JWT) |

### 6.3 Payment Rules

| Rule | Description |
|------|-------------|
| SSLCOMMERZ test mode only | No real money movement; sandbox credentials in environment variables |
| Signature verification | Every callback/IPN verified using SSLCOMMERZ secret key before trusting |
| Transaction validation | Backend calls official SSLCOMMERZ Transaction Validation API |
| Field verification | Transaction ID, amount, currency, and status verified against order record |
| Idempotency | Duplicate webhooks/IPNs for already-paid orders return 200 without re-processing |
| Stock deduction timing | Deducted only after verified successful payment, using atomic MongoDB transaction |
| Failed/cancelled payments | Order remains `pending`/`failed`; no stock deducted; user offered retry |

---

## 7. Real-Time Communication Flow (Socket.IO)

### 7.1 Architecture

Socket.IO provides bi-directional real-time communication between the Express backend and Next.js frontend for order status updates.

- **Backend:** Socket.IO server integrated with Express application.
- **Frontend:** Socket.IO client in Next.js App Router.
- **Authentication:** Socket.IO connections authenticated via JWT passed during connection handshake; Express verifies via JWKS.
- **Authorization:** Users receive updates only for their own orders (`order.user_id == JWT.sub`).
- **Persistence before notification:** Admin status changes are persisted to MongoDB (with audit trail) before the Socket.IO event is emitted.
- **Fallback:** Socket.IO includes built-in HTTP long-polling fallback if WebSocket connections are blocked.

### 7.2 Real-Time Status Update Flow

```mermaid
sequenceDiagram
    participant A as Admin (Browser)
    participant E as Express Backend + Socket.IO
    participant M as MongoDB
    participant U as User (Browser)
    participant N as Next.js Frontend

    A->>E: PUT /api/admin/orders/:id/status + JWT (ADMIN)
    E->>E: Verify JWT via JWKS, check role=ADMIN
    E->>E: Validate forward-only status transition
    E->>M: Update order.status + audit trail
    M-->>E: Confirm update
    E->>E: Emit Socket.IO event to user's room (order.user_id)
    E->>U: Socket.IO push: order status changed
    U->>N: Receive Socket.IO event
    N-->>U: Update UI with new status
```

### 7.3 Connection Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant E as Express + Socket.IO Server
    participant J as Better Auth JWKS

    N->>E: Socket.IO connect + JWT in handshake auth
    E->>J: Verify JWT signature via JWKS
    J-->>E: Public key + validation
    E->>E: Extract sub, role from JWT
    E->>E: Join Socket.IO room: user_<sub>
    E-->>N: Connection acknowledged
    N-->>U: Real-time updates enabled
```

---

## 8. Inventory Notification Flow (node-cron)

### 8.1 Low-Stock Check Flow

```mermaid
sequenceDiagram
    participant C as node-cron Scheduler
    participant E as Express Backend
    participant M as MongoDB
    participant N as Nodemailer
    participant S as SMTP/Email
    participant A as Admin (Email recipient)

    C->>E: Trigger at configured interval (e.g., hourly)
    E->>M: Query inventory items where stock <= threshold
    M-->>E: Return low-stock items
    E->>E: Deduplicate (one alert per item until replenished)
    E->>N: Send low-stock email (item, category, stock, threshold)
    N->>S: Dispatch email
    S-->>A: Deliver low-stock alert
    E->>E: Log cron job execution
```

### 8.2 Stock Deduction Flow (Post-Payment)

```mermaid
flowchart TD
    A[Payment verified: order.payment = paid] --> B[Read order components: base, sauce, cheese, vegetables]
    B --> C[Start MongoDB transaction (session)]
    C --> D[Decrement base stock by 1]
    D --> E[Decrement sauce stock by 1]
    E --> F[Decrement cheese stock by 1]
    F --> G[Decrement each selected vegetable stock by 1]
    G --> H{All deductions successful?}
    H -->|No| I[Rollback transaction; flag for admin reconciliation]
    H -->|Yes| J[Commit transaction]
    J --> K[Stock levels updated]
    K --> L[Check if any item <= low-stock threshold]
    L --> M{Any item below threshold?}
    M -->|Yes| N[Flag item as low stock; node-cron will alert]
    M -->|No| O[Inventory workflow complete]
```

---

## 9. MongoDB and Mongoose Data Design

### 9.1 Collections

| Collection | Purpose | Key Fields |
|------------|---------|------------|
| `users` | User accounts (Better Auth) | `_id`, `email`, `password_hash` (Better Auth), `role` (USER/ADMIN), `isVerified`, `isActive`, `createdAt`, `updatedAt` |
| `orders` | Customer orders | `_id`, `userId`, `totalAmount`, `paymentStatus` (pending/paid/failed), `orderStatus` (Order Received/In Kitchen/Sent to Delivery), `createdAt`, `updatedAt` |
| `orderItems` | Order line items | `_id`, `orderId`, `baseId`, `sauceId`, `cheeseId`, `quantity` |
| `orderVegetables` | Selected vegetables (junction) | `_id`, `orderItemId`, `vegetableId` |
| `inventoryItems` | Stock items | `_id`, `name`, `category` (base/sauce/cheese/vegetable), `stockQuantity`, `unitPrice`, `lowStockThreshold`, `isActive`, `createdAt`, `updatedAt` |
| `orderStatusAudit` | Status change audit trail | `_id`, `orderId`, `fromStatus`, `toStatus`, `changedBy`, `changedAt` |
| `paymentTransactions` | Payment records | `_id`, `orderId`, `sslcommerzOrderId`, `amount`, `status`, `transactionId`, `signature`, `createdAt` |
| `stockAdjustmentAudit` | Manual stock changes | `_id`, `itemId`, `previousQuantity`, `newQuantity`, `adjustedBy`, `reason`, `createdAt` |
| `emailLogs` | Email dispatch log | `_id`, `type`, `recipient`, `subject`, `status`, `sentAt`, `errorMessage` |
| `cronJobLogs` | Scheduled job log | `_id`, `jobName`, `status`, `startedAt`, `completedAt`, `errorMessage` |

### 9.2 Mongoose Design Considerations

- **Schema validation:** Mongoose schemas enforce required fields, types, and enum values (category, paymentStatus, orderStatus, role).
- **Atomic transactions:** Stock deduction uses MongoDB sessions with `withTransaction` to ensure all-or-nothing deduction.
- **Indexes:** `userId` on orders, `category` and `stockQuantity` on inventoryItems, `orderId` on orderItems/orderVegetables, `email` (unique) on users.
- **Referential integrity:** Application-level validation (MongoDB does not enforce foreign keys); orderItems reference valid inventory item IDs.

### 9.3 Ambiguity

The exact Mongoose schema field names and validation rules are not specified in client requirements. These should be defined during detailed design (Phase 02).

---

## 10. Role-Based Authorization

### 10.1 Role Definitions

| Role | Description | JWT Claim |
|------|-------------|-----------|
| **USER** | Registered customer: browse, customize, order, pay, track own orders | `USER` |
| **ADMIN** | Authorized administrator: manage inventory, stock, thresholds, order statuses | `ADMIN` |

### 10.2 Authorization Matrix

| Resource | USER | ADMIN |
|----------|------|-------|
| Register account | ✅ | ❌ |
| Verify email | ✅ | ❌ |
| User login | ✅ | ❌ |
| Admin login | ❌ | ✅ |
| Browse pizza varieties | ✅ | — |
| Customize pizza | ✅ | — |
| Place order | ✅ | — |
| View own orders | ✅ | ❌ |
| Track own orders | ✅ | — |
| View all orders | ❌ | ✅ |
| Update order status | ❌ | ✅ |
| View inventory dashboard | ❌ | ✅ |
| Manual stock update | ❌ | ✅ |
| Configure low-stock threshold | ❌ | ✅ |
| Receive low-stock alerts | ❌ | ✅ |

### 10.3 Enforcement Rules

1. Express middleware verifies JWT via Better Auth JWKS on every protected route.
2. Middleware extracts `role` from verified JWT payload; frontend-supplied roles are ignored.
3. USER routes: verify `role === USER` and `resource.userId === JWT.sub`.
4. ADMIN routes: verify `role === ADMIN`.
5. Invalid/missing token → `401 Unauthorized`; wrong role → `403 Forbidden`.
6. Public registration always creates `role = USER`; no mechanism to specify `role: ADMIN`.

---

## 11. Security Boundaries

| Boundary | Description |
|----------|-------------|
| Auth boundary | Better Auth is the sole authentication system; Express verifies via JWKS, never issues tokens. |
| Secret boundary | Better Auth signing keys and JWT secrets are stored in environment variables; never in source control. |
| Token boundary | JWTs are short-lived; Express relies on expiration + JWKS verification, not a blocklist. |
| Frontend boundary | Next.js route protection is UX-only; Express independently validates every API request. |
| Input boundary | Frontend-supplied user IDs, roles, and prices are never trusted; all derived from verified JWT and server-side computation. |
| Payment boundary | SSLCOMMERZ callbacks/IPNs verified via signature + Transaction Validation API before state changes. |
| Inventory boundary | Stock deduction atomic via MongoDB transactions; stock cannot go below zero. |

### 11.1 Security Rules

| Rule ID | Rule |
|---------|------|
| SEC-001 | Better Auth is the sole authentication system; no custom JWT implementation. |
| SEC-002 | Passwords hashed by Better Auth internally; application never calls bcrypt directly. |
| SEC-003 | Express verifies every JWT via Better Auth JWKS before processing business logic. |
| SEC-004 | Frontend-supplied user IDs/roles are never trusted; derived solely from verified JWT. |
| SEC-005 | Public registration always creates `role = USER`; no admin self-registration. |
| SEC-006 | Admin accounts created only via seed or existing admin provisioning. |
| SEC-007 | SSLCOMMERZ test mode only; no real money movement; sandbox credentials in env vars. |
| SEC-008 | Payment callbacks verified via signature + Transaction Validation API. |
| SEC-009 | Stock deduction atomic; cannot go below zero. |
| SEC-010 | Authentication error messages generic (no account enumeration). |

---

## 12. Error Handling Strategy

### 12.1 HTTP Status Code Usage

| Status | Meaning | Usage |
|--------|---------|-------|
| 200 | OK | Successful GET/PUT request |
| 201 | Created | Successful POST (registration, order creation) |
| 400 | Bad Request | Invalid input, missing components, invalid status transition |
| 401 | Unauthorized | Missing/invalid/expired JWT, JWKS verification failure |
| 403 | Forbidden | Valid JWT but insufficient role or ownership |
| 404 | Not Found | Unknown order, inventory item, or user |
| 409 | Conflict | Duplicate email, insufficient stock |
| 429 | Too Many Requests | Rate limit exceeded on auth routes |
| 500 | Internal Server Error | Email service down, database error, unexpected failure |

### 12.2 Error Handling by Scenario

| Scenario | Handling | Recovery |
|----------|----------|----------|
| Invalid JWT / JWKS failure | Return 401; log event | Client re-authenticates via Better Auth |
| Duplicate SSLCOMMERZ webhook | Return 200; no re-processing | No recovery needed (idempotent) |
| Insufficient stock | Return 409; rollback transaction | User selects alternative item |
| Email service down | Log error; continue flow | Retry on next cron cycle / resend endpoint |
| SSLCOMMERZ payment failure | Order remains pending; no stock deduction | User retries payment |
| Database transaction failure | Rollback; flag for admin reconciliation | Admin manually corrects via dashboard |
| Socket.IO connection lost | Client auto-reconnects with backoff | Client fetches latest status on reconnect |
| Rate limit exceeded | Return 429 | User waits and retries after cooldown |

### 12.3 Logging Requirements

- All 401/403 events logged with timestamp, IP, route, and user ID (from JWT).
- Payment webhook successes/failures logged with transaction ID.
- Stock adjustments logged with admin ID, before/after values, reason.
- Cron job executions logged with status and error messages.
- Authentication failures logged (generic messages, no enumeration).

---

## 13. Deployment Architecture Overview

### 13.1 Application Deployment

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Browser                          │
│  (Next.js App Router + Better Auth Client + Socket.IO)     │
└─────────────────────────────────────────────────────────────┘
                              │ HTTPS/WSS
┌─────────────────────────────────────────────────────────────┐
│                 Next.js Application (Frontend)              │
│  • Better Auth Server + JWT Plugin                          │
│  • Better Auth Client                                       │
│  • UI Routes (App Router)                                   │
│  • Environment: BETTER_AUTH_SECRET, BETTER_AUTH_URL         │
└─────────────────────────────────────────────────────────────┘
                              │ HTTPS (REST API)
┌─────────────────────────────────────────────────────────────┐
│                 Express.js Backend                          │
│  • JWT Verification Middleware (JWKS)                       │
│  • Role-Based Authorization                                 │
│  • Order / Inventory / Payment Modules                      │
│  • Socket.IO Server                                         │
│  • node-cron Jobs                                           │
│  • Environment: MONGODB_URI, SSLCOMMERZ_KEYS, JWT_VERIFY    │
└─────────────────────────────────────────────────────────────┘
                              │ MongoDB Wire Protocol
┌─────────────────────────────────────────────────────────────┐
│                     MongoDB (Database)                      │
│  • Collections: users, orders, inventoryItems, etc.         │
│  • Transactions for stock deduction                         │
└─────────────────────────────────────────────────────────────┘
                              │ SMTP / HTTPS
┌─────────────────────────────────────────────────────────────┐
│              External: SSLCOMMERZ, Email Provider           │
└─────────────────────────────────────────────────────────────┘
```

### 13.2 Environment Variables

| Variable | Purpose | Location |
|----------|---------|----------|
| `BETTER_AUTH_SECRET` | Better Auth signing secret | Next.js |
| `BETTER_AUTH_URL` | Better Auth base URL | Next.js |
| `DATABASE_URL` | MongoDB connection string | Next.js + Express |
| `SSLCOMMERZ_KEY` | SSLCOMMERZ test-mode key | Express |
| `SSLCOMMERZ_PASSWORD` | SSLCOMMERZ test-mode password | Express |
| `SMTP_HOST` / `SMTP_PORT` | Email provider configuration | Next.js (Better Auth) |
| `SMTP_USER` / `SMTP_PASS` | Email credentials | Next.js (Better Auth) |
| `NODE_ENV` | Environment (development/production) | Both |

---

## 14. Ambiguities and Open Questions

The following items are not defined in client requirements or confirmed technology decisions and are documented here rather than inventing decisions:

| # | Item | Impact |
|---|------|--------|
| OQ-01 | Pricing model: sum of components vs fixed base price + toppings | Affects order total calculation in Express backend |
| OQ-02 | Pizza quantity per order (default = 1 assumed) | Affects order schema and pricing multiplication |
| OQ-03 | Stock deduction granularity for vegetables (1 unit vs portion) | Affects inventory deduction logic |
| OQ-04 | Currency for all prices | Affects price storage and display |
| OQ-05 | Taxes and delivery charges | Affects order total calculation |
| OQ-06 | Email verification/reset link expiry duration | Affects Better Auth token configuration |
| OQ-07 | First admin account creation (seed vs setup wizard) | Affects deployment bootstrap |
| OQ-08 | Low-stock notification recipients | Affects node-cron email routing |
| OQ-09 | Out-of-stock component behavior (hide vs show unavailable) | Affects Next.js Pizza Builder UI |
| OQ-010 | Additional order statuses (Cancelled, Delivered, Refunded) | Affects status lifecycle state machine |
| OQ-011 | Abandoned order auto-cancellation | Affects order lifecycle and cleanup |
| OQ-012 | Email provider selection | Affects Nodemailer configuration |
| OQ-013 | SSLCOMMERZ test-mode credentials source | Affects development environment setup |

### 14.1 Resolved Decisions (for reference)

| Decision | Value | Documented In |
|----------|-------|---------------|
| Frontend | Next.js App Router, JavaScript, Tailwind CSS | docs/00 |
| Backend | Node.js + Express.js, JavaScript | docs/00 |
| Database | MongoDB + Mongoose | docs/00 |
| Authentication | Better Auth + JWT Plugin | docs/00, docs/08 |
| Payment | SSLCOMMERZ (Sandbox/Test Mode) | docs/00 |
| Real-time | Socket.IO | docs/00 |
| Email | Nodemailer + node-cron | docs/00 |
| Order statuses | Order Received → In Kitchen → Sent to Delivery | docs/01 |

---

## 15. Architecture Review Checklist

| Item | Status | Evidence |
|------|--------|----------|
| All 21 client requirements mapped | ✅ | docs/07 traceability matrix |
| Better Auth as sole auth system | ✅ | docs/08 AUTH-R030 |
| No custom JWT implementation | ✅ | docs/08 Section 1.4, AUTH-R030 |
| No manual password hashing | ✅ | docs/08 AUTH-R031, docs/02 NFR-SEC-001 |
| Express separate from Next.js API Routes | ✅ | docs/00 Section 2.2 |
| SSLCOMMERZ (not Razorpay) | ✅ | docs/00, docs/04 Section 3 |
| Socket.IO for real-time | ✅ | docs/00 Section 5, docs/04 Section 7 |
| JWKS verification by Express | ✅ | docs/08 Section 4 |
| Role-based authorization | ✅ | docs/03 Section 10, docs/08 Section 10 |
| Atomic stock deduction | ✅ | docs/09 Section 8, docs/06 INV-R003 |
| Idempotent payment callbacks | ✅ | docs/06 PAY-R007 |
| Security boundaries defined | ✅ | docs/09 Section 11 |
| Error handling strategy | ✅ | docs/09 Section 12 |
| Deployment architecture | ✅ | docs/09 Section 13 |

The architecture is technically consistent with all existing documentation and ready for Phase 02 detailed design.

---
