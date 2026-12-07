# Technology Decisions
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Final — Client Approved  
**Author:** Senior Software Architect  
**Date:** 5 December 2026  
**Related Documents:** docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md

---

## 1. Technology Stack Summary

| Layer | Technology | Version / Mode | Purpose |
|-------|-----------|----------------|---------|
| Frontend | Next.js (App Router) | Latest LTS | User-facing web application |
| Frontend Language | JavaScript | ES6+ | Frontend application logic |
| Frontend Styling | Tailwind CSS | Latest | Component styling and responsive layout |
| Backend | Node.js + Express.js | Latest LTS | REST API server |
| Backend Language | JavaScript | ES6+ | Backend application logic |
| Database | MongoDB | Latest | Document store |
| Database ODM | Mongoose | Latest | MongoDB object modeling |
| Authentication | Better Auth + JWT Plugin | — | Authentication, sessions, JWT issuance, password hashing |
| Payment Gateway | SSLCOMMERZ | Sandbox / Test Mode | Payment processing (no real money) |
| Email & Notifications | Nodemailer + node-cron | — | Transactional email, scheduled alerts |
| Real-time Communication | Socket.IO | — | Bi-directional order status updates |
| Version Control | Git + GitHub | — | Source control and collaboration |
| API Testing | Postman | — | Manual and automated API testing |

---

## 2. Architecture Overview

### 2.1 Frontend (Next.js App Router)

The frontend is a **Next.js application using the App Router architecture**. It is a separate application from the backend and communicates with the Express API over HTTP.

Key characteristics:
- **Next.js App Router** — File-system based routing using the `app/` directory. Next.js built-in routing is used; React Router is **not** used.
- **JavaScript** — No TypeScript; plain ES6+ JavaScript.
- **Tailwind CSS** — Utility-first CSS framework for styling.
- **Client-side state** — Managed within Next.js components using React hooks (useState, useEffect, etc.).
- **Real-time** — Socket.IO client connects to the Express backend for order status updates.
- **API calls** — Fetch or Axios calls to the Express backend REST API.

### 2.2 Backend (Node.js + Express.js)

The backend is a **separate Node.js + Express.js application**. It is **not** replaced by Next.js API Routes. Next.js API Routes are **not** used as a substitute for the Express backend.

Key characteristics:
- **Express.js** — REST API server exposing all backend endpoints.
- **JavaScript** — No TypeScript; plain ES6+ JavaScript.
- **MongoDB + Mongoose** — Document database with Mongoose ODM for schema definition and validation.
- **JWT verification via Better Auth JWKS** — Express verifies JWTs issued by Better Auth (Next.js) using the Better Auth JWKS endpoint. Express does not issue or sign JWTs.
- **No manual password hashing** — Passwords are hashed by Better Auth internally. Express never calls bcrypt directly.
- **SSLCOMMERZ** — Payment gateway integration in sandbox/test mode.
- **Nodemailer** — Email dispatch for verification, reset, and low-stock alerts (triggered by Better Auth).
- **node-cron** — Scheduled jobs for low-stock inventory checks.
- **Socket.IO** — WebSocket server for real-time order status propagation to the Next.js frontend.

### 2.3 Separation of Concerns

| Concern | Owned By |
|---------|----------|
| UI rendering, client-side routing, user experience | Next.js App Router (frontend) |
| Authentication, sessions, password management | Better Auth (Next.js) |
| JWT issuance | Better Auth JWT Plugin (Next.js) |
| JWT verification | Express.js Backend (via Better Auth JWKS) |
| REST API, business logic, data persistence | Express.js (backend) |
| Real-time push notifications | Socket.IO (backend) + Socket.IO client (frontend) |
| Email dispatch | Nodemailer (triggered by Better Auth) |
| Scheduled inventory checks | node-cron (backend) |

### 2.4 Authentication Architecture (Better Auth)

Authentication is handled by **Better Auth** configured within the Next.js App Router application. Key characteristics:

- **Better Auth Server** — Runs within Next.js; handles registration, login, email verification, password reset, and session management.
- **Better Auth Client** — Used by the Next.js frontend for sign-in, sign-up, sign-out, and session retrieval.
- **Better Auth JWT Plugin** — Issues verifiable JWT tokens containing `sub`, `role`, `email`, `iat`, and `exp` claims for consumption by the Express backend.
- **Better Auth JWKS** — Publishes public keys so the Express backend can verify JWT signatures without sharing secrets.
- **MongoDB** — Shared user data store accessed by Better Auth (Next.js) and read by Express (via user ID from verified JWT).
- **No custom JWT system** — Better Auth JWT Plugin is the sole JWT issuer.
- **No manual password hashing** — Better Auth manages password hashing internally.

See `docs/08-authentication-architecture.md` for the complete authentication architecture specification, including JWT integration, JWKS verification, session management, and Express backend authorization.

---

## 3. Technology Decision Rationale

| Decision | Rationale |
|----------|-----------|
| Next.js App Router | Modern React framework with built-in routing, SSR/SSG capabilities, and optimized frontend performance. Replaces standalone React.js + React Router. |
| JavaScript (frontend + backend) | Single language across the stack reduces context switching and simplifies hiring/onboarding. |
| Tailwind CSS | Utility-first CSS enables rapid UI development and consistent styling. |
| Node.js + Express.js | Mature, lightweight REST framework with extensive ecosystem. Separated from frontend to maintain clear API boundary. |
| MongoDB + Mongoose | Flexible document schema suits evolving inventory and order models. Mongoose provides schema validation and middleware. |
| Better Auth + JWT Plugin | Managed authentication with sessions, password hashing, email verification, password reset, and JWT issuance via JWT Plugin. Express verifies JWTs via JWKS. |
| SSLCOMMERZ (Test Mode) | Client-selected payment gateway. Sandbox mode enables safe testing without real money movement. |
| Nodemailer + node-cron | Lightweight email dispatch and scheduling, no external SaaS dependency for basic notification needs. |
| Socket.IO | Reliable bi-directional real-time communication with automatic reconnection and fallback support. |
| Git + GitHub | Industry-standard version control and collaboration platform. |
| Postman | Manual API testing and documentation during development. |

---

## 4. SSLCOMMERZ Payment Workflow

The following payment workflow is mandated for the SSLCOMMERZ integration in sandbox/test mode:

### 4.1 Step-by-Step Payment Flow

1. **Create an order** — The system creates an order record with status `Order Received` and payment status `pending`.
2. **Initiate SSLCOMMERZ session** — The Express backend calls the SSLCOMMERZ API to create a payment session for the order amount.
3. **Redirect to hosted payment page** — The customer is redirected to the SSLCOMMERZ hosted checkout page.
4. **Handle callbacks** — SSLCOMMERZ redirects the customer back to the system with success, failure, or cancellation status.
5. **IPN handling** — The Express backend implements Instant Payment Notification (IPN) endpoint to receive server-to-server payment notifications from SSLCOMMERZ.
6. **Transaction validation** — The backend calls the official SSLCOMMERZ Transaction Validation API to verify the transaction.
7. **Verify transaction details** — The backend validates the transaction identifier, amount, currency, and transaction status against the order record.
8. **Idempotency** — The backend checks if the order is already marked `paid` before processing any callback or IPN; duplicate notifications return success without re-processing.
9. **Update payment status** — Order payment status is updated to `paid` **only after** successful server-side validation.
10. **Handle failed/cancelled/abandoned payments** — Orders remain `pending` or `failed`; no stock is deducted; user is presented with retry options.
11. **Inventory deduction** — After verified successful payment, stock is deducted automatically for base, sauce, cheese, and selected vegetables using an atomic database transaction to prevent overselling.

### 4.2 SSLCOMMERZ Endpoints (Backend)

| Endpoint | Method | Purpose | Auth |
|----------|--------|---------|------|
| `POST /api/payments/initiate` | POST | Create SSLCOMMERZ payment session, return checkout URL | JWT (user) |
| `POST /api/payments/webhook` | POST | Receive SSLCOMMERZ success/failure/cancel callback | Signature-verified (no JWT) |
| `POST /api/payments/ipn` | POST | Receive SSLCOMMERZ Instant Payment Notification | Signature-verified (no JWT) |

### 4.3 Payment Status Consistency Rules

| Rule | Description |
|------|-------------|
| PAY-R001 | Payment integration uses SSLCOMMERZ in test mode only. No real money movement. |
| PAY-R002 | SSLCOMMERZ test-mode credentials stored in environment variables, never in source control. |
| PAY-R004 | Every SSLCOMMERZ callback/webhook verified using the SSLCOMMERZ secret key before trusting. |
| PAY-R005 | Signature verification occurs before marking order `paid` and before inventory deduction. |
| PAY-R007 | Webhook handler is idempotent; duplicate callbacks for already-paid orders return 200 without re-processing. |
| PAY-R009 | Webhook/IPN endpoints accept no JWT; authenticated via SSLCOMMERZ signature only. |
| PAY-R012 | Stock deduction triggered only after payment is verified as `paid`. |
| PAY-R013 | Payment-inventory inconsistency flagged for admin reconciliation. |

---

## 5. Real-Time Communication (Socket.IO)

Socket.IO replaces the generic "polling or WebSockets" option previously documented. The decision is now final:

- **Backend:** Socket.IO server integrated with the Express application.
- **Frontend:** Socket.IO client in the Next.js App Router application.
- **Authentication:** Socket.IO connections authenticated via JWT passed during connection handshake.
- **Authorization:** Users receive updates only for their own orders (`order.user_id == JWT.sub`).
- **Persistence before notification:** Admin status changes are persisted to MongoDB (with audit trail) before the Socket.IO event is emitted.
- **Reconnection:** On reconnect or page reload, the client fetches the latest order status from the Express API to restore current state.
- **Fallback:** Socket.IO includes built-in HTTP long-polling fallback if WebSocket connections are blocked.

This replaces the previous "polling or WebSockets" open question (OQ-13 in docs/06). The real-time transport decision is now **resolved: Socket.IO**.

---

## 6. Deprecated / Rejected Technologies

| Technology | Status | Reason |
|------------|--------|--------|
| React.js (standalone) | Replaced | Replaced by Next.js App Router |
| React Router | Not used | Next.js App Router built-in routing is used instead |
| Next.js API Routes | Not used as backend | Backend remains a separate Express.js application |
| Razorpay | Replaced | Replaced by SSLCOMMERZ (Sandbox/Test Mode) |
| Generic WebSockets | Replaced | Replaced by Socket.IO |
| TypeScript | Not used | JavaScript used across frontend and backend |

---

## 7. Cross-Document Consistency Notes

The following documents have been updated to reflect these technology decisions:

- **docs/01-requirement-analysis.md** — Deployment environment question updated to reflect the finalized stack; SSLCOMMERZ confirmed as payment gateway.
- **docs/02-software-requirements-specification.md** — SSLCOMMERZ confirmed throughout; non-functional requirements updated where applicable.
- **docs/03-roles-and-permissions.md** — No technology-specific changes required (role model is technology-agnostic).
- **docs/04-system-workflows.md** — WebSocket references updated to Socket.IO; SSLCOMMERZ confirmed.
- **docs/05-module-breakdown.md** — Razorpay reference corrected to SSLCOMMERZ; module dependencies unchanged.
- **docs/06-business-rules-and-edge-cases.md** — Razorpay references corrected to SSLCOMMERZ; Socket.IO replaces generic WebSocket references.
- **docs/07-requirement-audit.md** — Contradiction regarding Razorpay vs SSLCOMMERZ resolved; open question OQ-01 marked as resolved; authentication architecture readiness confirmed.
- **docs/08-authentication-architecture.md** — New document: Better Auth authentication architecture, JWT integration, JWKS verification, session management, role-based authorization, Express backend authorization.
- **docs/18-modular-backend-architecture.md** — New document: Feature-based modular backend architecture specification (module responsibilities, dependencies, real-time status updates)
- **docs/README.md** — Open questions list updated; payment gateway and real-time transport marked as resolved; docs/08 added to document list.

---
