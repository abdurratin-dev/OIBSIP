# Project Feature Breakdown and Module Plan
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Technical Project Manager & Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md

---

## Table of Contents

- [1. Module Overview Summary](#1-module-overview-summary)
- [2. Module Specifications](#2-module-specifications)
  - [2.1 Authentication Module](#21-authentication-module)
  - [2.2 User Management Module](#22-user-management-module)
  - [2.3 Pizza Catalog Module](#23-pizza-catalog-module)
  - [2.4 Ingredient Management Module](#24-ingredient-management-module)
  - [2.5 Pizza Builder Module](#25-pizza-builder-module)
  - [2.6 Order Management Module](#26-order-management-module)
  - [2.7 Payment Module](#27-payment-module)
  - [2.8 Inventory Module](#28-inventory-module)
  - [2.9 Admin Dashboard Module](#29-admin-dashboard-module)
  - [2.10 Real-time Tracking Module](#210-real-time-tracking-module)
  - [2.11 Email Notification Module](#211-email-notification-module)
  - [2.12 Scheduled Jobs Module](#212-scheduled-jobs-module)
- [3. Development Priority Classification](#3-development-priority-classification)
- [4. Module Dependency Graph](#4-module-dependency-graph)
- [5. Development Sequence and Suggested Implementation Order](#5-development-sequence-and-suggested-implementation-order)
- [6. Testing Requirements](#6-testing-requirements)
- [7. Assumptions and Open Questions](#7-assumptions-and-open-questions)

---

## 1. Module Overview Summary

The Pizza Delivery and Inventory Management System is decomposed into **12 independent development modules**. Each module maps to the functional requirements (FR-001 through FR-030) defined in `docs/02-software-requirements-specification.md`, the role-based access control model in `docs/03-roles-and-permissions.md`, and the system workflows in `docs/04-system-workflows.md`.

| # | Module | Primary Role | Priority |
|---|--------|--------------|----------|
| 1 | Authentication Module | User and admin authentication, JWT issuance | Critical |
| 2 | User Management Module | User profile and own-order access | High |
| 3 | Pizza Catalog Module | Pizza varieties listing for users | Critical |
| 4 | Ingredient Management Module | CRUD for bases, sauces, cheeses, vegetables | Medium |
| 5 | Pizza Builder Module | Custom pizza composition (base, sauce, cheese, vegetables) | High |
| 6 | Order Management Module | Order creation, status lifecycle, history | Critical |
| 7 | Payment Module | SSLCOMMERZ test-mode payment, verification, stock deduction trigger | Critical |
| 8 | Inventory Module | Stock tracking, thresholds, automatic deduction | Critical |
| 9 | Admin Dashboard Module | Admin overview of inventory and orders | High |
| 10 | Real-time Tracking Module | Order status propagation to users (polling/WebSocket) | Medium |
| 11 | Email Notification Module | Verification, reset, low-stock emails | High |
| 12 | Scheduled Jobs Module | node-cron scheduler for low-stock checks | Medium |

---

## 2. Module Specifications

---

### 2.1 Authentication Module

**Module Overview**  
Handles all user and admin authentication using Better Auth configured within the Next.js App Router application. Includes registration, email verification, login, session management, password reset, and JWT issuance via Better Auth JWT Plugin. The Express backend verifies JWTs using Better Auth JWKS. This is the gateway module that protects all other modules.

**Responsibilities**  
- User registration with email verification trigger via Better Auth signUp  
- Email verification token validation and account activation via Better Auth  
- User (customer) login via Better Auth signIn with JWT issuance via Better Auth JWT Plugin (role: `USER`)  
- Admin login via Better Auth signIn with role validation (role: `ADMIN`)  
- Forgot-password reset token generation and email dispatch via Better Auth  
- Password reset validation and hash update via Better Auth (no manual hashing)  
- Logout / session invalidation via Better Auth  
- Role-based JWT claims (`sub`, `role`, `email`, `iat`, `exp`) via Better Auth JWT Plugin  
- JWT verification by Express backend using Better Auth JWKS

**Main Features**  
- FR-001: User Registration  
- FR-002: Email Verification  
- FR-003: User Login (JWT-based via Better Auth)  
- FR-004: Password Reset  
- FR-026: Separate Admin Login

**Dependencies**  
- Email Notification Module (for verification and reset emails via Better Auth + Nodemailer)  
- Database: MongoDB `users` collection (email, hashed password managed by Better Auth, role, verified flag, timestamps)  
- External: SMTP or transactional email provider  
- Better Auth JWKS endpoint (for Express JWT verification)

**Required API Capabilities**  
- `POST /api/auth/register` (public — Better Auth signUp in Next.js)  
- `GET /api/auth/verify-email` (public — Better Auth in Next.js)  
- `POST /api/auth/login` (public — Better Auth signIn in Next.js)  
- `POST /api/auth/admin/login` (public — Better Auth signIn with role validation in Next.js)  
- `POST /api/auth/forgot-password` (public — Better Auth in Next.js)  
- `POST /api/auth/reset-password` (public — Better Auth in Next.js)  
- `POST /api/auth/logout` (authenticated — Better Auth signOut)

**Database Data Requirements**  
- `users` collection: id, email, password_hash (managed by Better Auth), role (`USER`/`ADMIN`), is_verified, is_active, created_at, updated_at  
- Better Auth manages verification and reset tokens internally

**Security Considerations**  
- Passwords hashed by Better Auth internally; never stored plaintext; application never calls bcrypt directly  
- JWT issued by Better Auth JWT Plugin; short expiration  
- Express backend verifies JWT via Better Auth JWKS before granting access  
- Registration always sets `role = 'USER'`; never `ADMIN`  
- Admin login uses Better Auth signIn with role validation  
- Rate limiting on public auth routes (login, register, forgot-password)  
- Generic error messages (no account enumeration)  
- 401/403 handling for invalid/missing tokens and insufficient roles  
- Frontend-supplied user IDs or roles are never trusted; identity derived solely from verified JWT

**Acceptance Criteria**  
- [ ] Registration creates unverified user account via Better Auth; duplicate email rejected  
- [ ] Valid verification link activates account via Better Auth; expired/invalid link rejected  
- [ ] Valid credentials return JWT with `role: USER` via Better Auth JWT Plugin; unverified users get 403  
- [ ] Admin login returns JWT with `role: ADMIN`; customer credentials rejected  
- [ ] Password reset via valid token updates hash via Better Auth and invalidates token  
- [ ] All auth endpoints return consistent HTTP status codes and generic errors  
- [ ] Express backend rejects invalid/missing JWT with 401; wrong role with 403

---

### 2.2 User Management Module

**Module Overview**  
Manages authenticated user profiles and provides users access to their own orders and account details. Enforces resource ownership so users cannot access other users' data.

**Responsibilities**  
- View and update own profile (name, email, password)  
- View own order history  
- Enforce ownership: `user.id` matches JWT `sub`  
- Prevent access to other users' profiles and orders

**Main Features**  
- User profile CRUD (own account only)  
- Own order history retrieval  
- Own order detail/tracking access  
- Password change (authenticated)

**Dependencies**  
- Authentication Module (JWT validation, role: `user`)  
- Order Management Module (order data ownership)  
- Database: `users` table, `orders` table

**Required API Capabilities**  
- `GET /api/users/me` (authenticated, role: `user`)  
- `PUT /api/users/me` (authenticated, role: `user`)  
- `PUT /api/users/me/password` (authenticated, role: `user`)  
- `GET /api/orders` (authenticated, role: `user`, filter: `user_id == sub`)  
- `GET /api/orders/:id` (authenticated, role: `user`, ownership: `order.user_id == sub`)

**Database Data Requirements**  
- `users` table (shared with Authentication)  
- `orders` table: id, user_id, total_amount, payment_status, order_status, created_at, updated_at

**Security Considerations**  
- Ownership enforcement: `order.user_id == JWT.sub`  
- 403 Forbidden when user accesses another user's resource  
- JWT required on all endpoints  
- Password change requires current password validation

**Acceptance Criteria**  
- [ ] Authenticated user can view and update own profile only  
- [ ] User can view own order history; cannot view other users' orders  
- [ ] Password change succeeds with valid current password  
- [ ] 403 returned for cross-user resource access

---

### 2.3 Pizza Catalog Module

**Module Overview**  
Displays available pizza varieties to authenticated users. Serves as the entry point for the ordering experience and reflects current inventory availability.

**Responsibilities**  
- List available pizza varieties (base menu items)  
- Reflect inventory availability (out-of-stock flagging per client decision)  
- Provide read-only catalog data to the Pizza Builder Module

**Main Features**  
- FR-005: View Available Pizza Varieties  
- FR-006: View Pizza Base Options  
- FR-007: View Sauce Options  
- FR-008: View Cheese Options  
- FR-009: View Vegetable Options

**Dependencies**  
- Ingredient Management Module (source of base/sauce/cheese/vegetable data)  
- Inventory Module (stock levels for availability flagging)  
- Authentication Module (protected routes, role: `user`)

**Required API Capabilities**  
- `GET /api/pizza/varieties` (authenticated, role: `user`)  
- `GET /api/inventory/bases` (authenticated, role: `user`)  
- `GET /api/inventory/sauces` (authenticated, role: `user`)  
- `GET /api/inventory/cheeses` (authenticated, role: `user`)  
- `GET /api/inventory/vegetables` (authenticated, role: `user`)

**Database Data Requirements**  
- `inventory_items` table: id, name, category (`base`/`sauce`/`cheese`/`vegetable`), stock_quantity, unit_price, low_stock_threshold, is_active  
- `pizza_varieties` table (optional, if predefined varieties exist): id, name, description, price, is_available

**Security Considerations**  
- Read-only for users; no write access  
- JWT required (role: `user`)  
- No sensitive pricing/cost data exposed beyond menu prices

**Acceptance Criteria**  
- [ ] Authenticated user retrieves list of pizza varieties  
- [ ] Each variety/item includes identifier, name, and price  
- [ ] Out-of-stock items flagged or hidden per client decision  
- [ ] Unauthenticated requests rejected with 401

---

### 2.4 Ingredient Management Module

**Module Overview**  
Provides CRUD operations for inventory ingredients (pizza bases, sauces, cheeses, vegetables). Admin-only module for managing the ingredient master data that feeds the Pizza Builder and Catalog.

**Responsibilities**  
- Create, read, update, deactivate inventory items  
- Assign items to one of four categories  
- Set unit price and low-stock threshold per item  
- Maintain ingredient master data integrity

**Main Features**  
- Ingredient CRUD (admin only)  
- Category assignment (4 fixed categories)  
- Unit price configuration  
- Low-stock threshold configuration per item

**Dependencies**  
- Authentication Module (admin role required)  
- Inventory Module (shares `inventory_items` table)  
- Admin Dashboard Module (UI for ingredient management)

**Required API Capabilities**  
- `GET /api/admin/inventory` (authenticated, role: `admin`)  
- `POST /api/admin/inventory` (authenticated, role: `admin`)  
- `PUT /api/admin/inventory/:id` (authenticated, role: `admin`)  
- `DELETE /api/admin/inventory/:id` or deactivate (authenticated, role: `admin`)  
- `PUT /api/admin/inventory/:id/threshold` (authenticated, role: `admin`)

**Database Data Requirements**  
- `inventory_items` table: id, name, category, stock_quantity, unit_price, low_stock_threshold, is_active, created_at, updated_at

**Security Considerations**  
- Admin-only access (role: `admin` in JWT)  
- 403 Forbidden for customer JWTs  
- Category restricted to 4 valid values  
- Stock quantity cannot be negative  
- Audit trail for ingredient changes (who, when, what changed)

**Acceptance Criteria**  
- [ ] Admin can create, update, and deactivate inventory items  
- [ ] Items assigned to exactly one of 4 categories  
- [ ] Low-stock threshold configurable per item (not hard-coded)  
- [ ] Customer JWTs rejected with 403 on all ingredient endpoints

---

### 2.5 Pizza Builder Module

**Module Overview**  
Enables users to build custom pizzas by selecting one base, one sauce, one cheese, and multiple vegetables. Composes selections into an order-ready configuration with pricing.

**Responsibilities**  
- Present available bases, sauces, cheeses, vegetables  
- Enforce selection constraints (exactly one of base/sauce/cheese; zero or more vegetables)  
- Calculate itemized prices and total  
- Hand off configuration to Order Summary and Order Management

**Main Features**  
- FR-010: Select Pizza Base  
- FR-011: Select Pizza Sauce  
- FR-012: Select Cheese Type  
- FR-013: Select Multiple Vegetables  
- FR-014: Order Summary Before Payment

**Dependencies**  
- Pizza Catalog Module (ingredient data source)  
- Inventory Module (availability checking)  
- Authentication Module (protected route, role: `user`)  
- Order Management Module (order creation input)

**Required API Capabilities**  
- (Client-side composition; data from Pizza Catalog API endpoints)  
- `POST /api/orders` (order creation with pizza configuration, authenticated, role: `user`)

**Database Data Requirements**  
- `order_items` table: id, order_id, base_id, sauce_id, cheese_id, quantity  
- `order_vegetables` table: id, order_item_id, vegetable_id (junction for multiple vegetables)  
- `inventory_items` table (referenced for component IDs and prices)

**Security Considerations**  
- JWT required (role: `user`)  
- Selection constraints validated server-side (not client-only)  
- Pricing calculated server-side to prevent client-side price tampering  
- Stock availability checked at order placement

**Acceptance Criteria**  
- [ ] Builder allows exactly one base, one sauce, one cheese  
- [ ] Builder allows zero or more vegetables  
- [ ] Order summary displays itemized prices and total  
- [ ] Total equals sum of components × quantity  
- [ ] Server rejects orders missing required components

---

### 2.6 Order Management Module

**Module Overview**  
Manages the complete order lifecycle: creation, status transitions, history, and admin order oversight. Central to connecting user ordering with admin fulfillment.

**Responsibilities**  
- Create orders with status `Order Received`  
- Enforce status lifecycle: Order Received → In Kitchen → Sent to Delivery  
- Allow users to view own orders; admins to view all orders  
- Allow admins to update order status (forward-only)  
- Record audit trail for status changes

**Main Features**  
- FR-015: Place Order  
- FR-016: Order Status Lifecycle  
- FR-017: Admin Order Management Dashboard  
- FR-018: Admin Update Order Status

**Dependencies**  
- Authentication Module (JWT, role separation)  
- Pizza Builder Module (order configuration input)  
- Payment Module (payment status dependency)  
- Inventory Module (stock deduction trigger after payment)  
- Real-time Tracking Module (status propagation to users)

**Required API Capabilities**  
- `POST /api/orders` (authenticated, role: `user`)  
- `GET /api/orders` (authenticated, role: `user`, filter: `user_id == sub`)  
- `GET /api/orders/:id` (authenticated, role: `user`, ownership check)  
- `GET /api/admin/orders` (authenticated, role: `admin`)  
- `GET /api/admin/orders/:id` (authenticated, role: `admin`)  
- `PUT /api/admin/orders/:id/status` (authenticated, role: `admin`)

**Database Data Requirements**  
- `orders` table: id, user_id, total_amount, payment_status (`pending`/`paid`/`failed`), order_status (`Order Received`/`In Kitchen`/`Sent to Delivery`), created_at, updated_at  
- `order_items` table: id, order_id, base_id, sauce_id, cheese_id, quantity  
- `order_vegetables` table: id, order_item_id, vegetable_id  
- `order_status_audit` table: id, order_id, from_status, to_status, changed_by, changed_at

**Security Considerations**  
- Users access only own orders (`order.user_id == JWT.sub`)  
- Admins access all orders  
- Status transitions validated server-side (forward-only, no skipping)  
- Audit trail immutable (append-only)

**Acceptance Criteria**  
- [ ] New order created with status `Order Received`  
- [ ] Status advances only forward through defined sequence  
- [ ] Users cannot view other users' orders (403)  
- [ ] Admins can transition any order status forward  
- [ ] Each transition recorded with actor, timestamp, from/to status

---

### 2.7 Payment Module

**Module Overview**  
Handles SSLCOMMERZ test-mode payment integration: order creation, checkout initiation, signature verification, payment status updates, and triggering inventory deduction.

**Responsibilities**  
- Create SSLCOMMERZ test-mode payment session  
- Redirect user to checkout  
- Verify SSLCOMMERZ webhook signature  
- Verify payment amount matches order total  
- Mark order payment as `paid`  
- Trigger automatic inventory deduction  
- Handle failed/duplicate payments idempotently

**Main Features**  
- FR-019: SSLCOMMERZ Payment Integration (Test Mode)  
- FR-020: Payment Verification  
- FR-021: Automatic Stock Deduction After Payment

**Dependencies**  
- Order Management Module (order record and payment status)  
- Inventory Module (stock deduction trigger)  
- Authentication Module (user ownership of order)  
- External: SSLCOMMERZ test-mode API  
- Email Notification Module (optional payment confirmation)

**Required API Capabilities**  
- `POST /api/payments/initiate` (authenticated, role: `user`, order ownership)  
- `POST /api/payments/webhook` (public, signature-verified, no JWT)

**Database Data Requirements**  
- `orders` table (payment_status field: `pending`/`paid`/`failed`)  
- `payment_transactions` table: id, order_id, sslcommerz_order_id, amount, status, transaction_id, signature, created_at

**Security Considerations**  
- Webhook signature verification mandatory before trusting callback  
- Amount verification: payment amount must match order total  
- Webhook endpoint accepts no JWT; authenticated via signature only  
- Test-mode credentials never committed to source control (environment variables)  
- Idempotent webhook handling (duplicate webhooks for paid orders return 200 without re-deduction)  
- No real money movement in test mode

**Acceptance Criteria**  
- [ ] SSLCOMMERZ test order created for correct amount  
- [ ] Valid signature + matching amount marks order `paid`  
- [ ] Invalid signature or amount mismatch rejected (400)  
- [ ] Failed/cancelled payment leaves order `pending`  
- [ ] Duplicate webhook for already-paid order handled idempotently  
- [ ] Stock deduction triggered after payment verification

---

### 2.8 Inventory Module

**Module Overview**  
Tracks stock across four inventory categories, supports manual stock updates, configurable low-stock thresholds, and automatic deduction after payment. Central to inventory consistency.

**Responsibilities**  
- Display inventory dashboard with stock levels by category  
- Support manual stock increases/decreases (admin)  
- Configure low-stock threshold per item (not hard-coded)  
- Trigger automatic deduction after successful payment  
- Prevent negative stock (atomic transactions)

**Main Features**  
- FR-022: Inventory Dashboard  
- FR-023: Track Four Inventory Categories  
- FR-024: Manual Stock Update  
- FR-025: Configurable Low-Stock Threshold  
- FR-021 (shared): Automatic Stock Deduction After Payment

**Dependencies**  
- Ingredient Management Module (shared `inventory_items` table)  
- Authentication Module (admin role for mutations)  
- Payment Module (deduction trigger after payment)  
- Email Notification Module (low-stock alerts)  
- Scheduled Jobs Module (cron-driven threshold checks)

**Required API Capabilities**  
- `GET /api/admin/inventory` (authenticated, role: `admin`)  
- `PUT /api/admin/inventory/:id/stock` (authenticated, role: `admin`)  
- `PUT /api/admin/inventory/:id/threshold` (authenticated, role: `admin`)  
- Internal: `deductStock(orderId)` called by Payment Module after verification

**Database Data Requirements**  
- `inventory_items` table: id, name, category, stock_quantity, unit_price, low_stock_threshold, is_active, created_at, updated_at  
- `stock_adjustment_audit` table: id, item_id, previous_quantity, new_quantity, adjusted_by, reason, created_at

**Security Considerations**  
- Stock mutation endpoints admin-only (role: `admin`)  
- Atomic database transactions for deduction to prevent overselling  
- Stock cannot go below zero (database constraint + application validation)  
- Audit trail for all manual adjustments

**Acceptance Criteria**  
- [ ] Admin dashboard displays all items grouped by 4 categories  
- [ ] Manual stock update persists and is auditable  
- [ ] Low-stock threshold configurable without code changes  
- [ ] Automatic deduction atomic (no partial deduction on failure)  
- [ ] Stock never goes below zero under concurrent orders

---

### 2.9 Admin Dashboard Module

**Module Overview**  
Provides administrators with a unified view of inventory health and order management. Central admin workspace.

**Responsibilities**  
- Display inventory summary and low-stock alerts  
- Display recent orders across all users  
- Provide quick access to inventory management and order status updates  
- Serve as admin landing page after login

**Main Features**  
- FR-022: Inventory Dashboard  
- FR-017: Admin Order Management Dashboard  
- Admin quick actions (stock update, threshold config, status update)

**Dependencies**  
- Authentication Module (admin role required)  
- Inventory Module (stock data)  
- Order Management Module (order data)  
- Email Notification Module (low-stock alert display)

**Required API Capabilities**  
- `GET /api/admin/dashboard` (authenticated, role: `admin`)  
- `GET /api/admin/inventory` (authenticated, role: `admin`)  
- `GET /api/admin/orders` (authenticated, role: `admin`)

**Database Data Requirements**  
- `inventory_items` table (summary view)  
- `orders` table (recent orders view)  
- `users` table (customer info for order display)

**Security Considerations**  
- Admin-only access (role: `admin`)  
- 403 Forbidden for customer JWTs  
- No sensitive financial data beyond order totals

**Acceptance Criteria**  
- [ ] Admin dashboard shows inventory summary and recent orders  
- [ ] Low-stock items flagged on dashboard  
- [ ] Customer JWTs rejected with 403  
- [ ] Dashboard data reflects latest inventory and order state

---

### 2.10 Real-time Tracking Module

**Module Overview**  
Propagates order status updates from admin to user dashboard in near real time via Socket.IO.

**Responsibilities**  
- Push/poll order status updates to user dashboard  
- Ensure users see only their own orders' status  
- Maintain connection authentication (JWT for WebSocket)  
- Fall back to polling if WebSocket unavailable

**Main Features**  
- FR-011 (shared): Order Status Tracking  
- FR-027: Real-time Order Status Updates

**Dependencies**  
- Order Management Module (status change trigger)  
- Authentication Module (JWT validation for tracking access)  
- External: WebSocket server or polling HTTP endpoint

**Required API Capabilities**  
- `GET /api/orders/:id` (polling, authenticated, role: `user`, ownership check)  
- WebSocket: authenticated connection with JWT; subscribe to order updates

**Database Data Requirements**  
- `orders` table (current `order_status`)  
- Optional: `tracking_subscriptions` table (for WebSocket connection management)

**Security Considerations**  
- Users track only own orders (`order.user_id == JWT.sub`)  
- WebSocket connections authenticated via JWT  
- Unauthenticated users cannot subscribe or poll  
- Connection-level authorization on WebSocket upgrade

**Acceptance Criteria**  
- [ ] Admin status update reflected on user dashboard within SLA  
- [ ] User sees only own order statuses  
- [ ] Socket.IO transport mechanism implemented  
- [ ] Unauthenticated tracking rejected

---

### 2.11 Email Notification Module

**Module Overview**  
Centralized email dispatch service for user verification, password reset, and admin low-stock alerts. Shared by Authentication, Payment, Inventory, and Scheduled Jobs modules.

**Responsibilities**  
- Send registration verification emails  
- Send password reset emails  
- Send low-stock alert emails to admins  
- Template management (externalized, editable without code redeployment)  
- Log email dispatch and handle failures

**Main Features**  
- FR-028: Send Registration Verification Email  
- FR-029: Send Password Reset Email  
- FR-030 (shared): Automated Low-Stock Email Notifications

**Dependencies**  
- Authentication Module (verification/reset triggers)  
- Inventory Module (low-stock data)  
- Scheduled Jobs Module (cron-triggered low-stock checks)  
- External: SMTP or transactional email provider

**Required API Capabilities**  
- Internal: `sendVerificationEmail(user, token)`  
- Internal: `sendResetEmail(user, token)`  
- Internal: `sendLowStockAlert(items, recipients)`

**Database Data Requirements**  
- `email_logs` table: id, type, recipient, subject, status, sent_at, error_message  
- `email_templates` table (optional): id, type, subject_template, body_template

**Security Considerations**  
- No plaintext passwords in emails  
- Tokens single-use and time-bound  
- Generic responses (no account enumeration in reset flow)  
- Email credentials stored in environment variables, not source control

**Acceptance Criteria**  
- [ ] Verification email dispatched on registration  
- [ ] Reset email dispatched on forgot-password request  
- [ ] Low-stock email includes item name, category, stock, threshold  
- [ ] Email failures logged; no silent failures  
- [ ] Templates externalized and editable without redeployment

---

### 2.12 Scheduled Jobs Module

**Module Overview**  
Runs server-side scheduled tasks via node-cron. Primary responsibility: periodic low-stock inventory checks and email alert triggering.

**Responsibilities**  
- Execute node-cron scheduled jobs at configured intervals  
- Scan inventory for items at or below low-stock threshold  
- Trigger Email Notification Module for low-stock alerts  
- Log job execution and results

**Main Features**  
- FR-030 (shared): Automated Low-Stock Email Notifications via node-cron  
- Configurable cron interval (e.g., hourly, daily)

**Dependencies**  
- Inventory Module (stock and threshold data)  
- Email Notification Module (alert dispatch)  
- Authentication Module (not directly, but admin recipients)

**Required API Capabilities**  
- Internal: `runLowStockCheckJob()`  
- Cron schedule configuration (environment variable or database)

**Database Data Requirements**  
- `inventory_items` table (stock vs. threshold comparison)  
- `cron_job_logs` table: id, job_name, status, started_at, completed_at, error_message

**Security Considerations**  
- Cron jobs run server-side only; no public endpoints  
- Job execution logged for audit  
- Failed jobs do not crash application; errors logged and retried next cycle

**Acceptance Criteria**  
- [ ] Cron job runs on configured schedule without manual intervention  
- [ ] Items below threshold trigger email; items above do not  
- [ ] Job failures logged; application remains stable  
- [ ] Duplicate notifications controlled (one alert until replenished)

---

## 3. Development Priority Classification

| Module | Priority | Rationale |
|--------|----------|-----------|
| Authentication Module | **Critical** | Gateway for all protected functionality; required before any user/admin action |
| Pizza Catalog Module | **Critical** | Core user-facing feature; displays orderable items |
| Order Management Module | **Critical** | Central business flow; connects ordering, payment, and fulfillment |
| Payment Module | **Critical** | Revenue-critical; integrates external gateway and triggers inventory deduction |
| Inventory Module | **Critical** | Stock consistency; prevents overselling; drives catalog availability |
| User Management Module | **High** | Profile and order history required for usable customer experience |
| Pizza Builder Module | **High** | Core customization feature; differentiates the product |
| Admin Dashboard Module | **High** | Admin operational workspace; required for inventory and order oversight |
| Email Notification Module | **High** | Verification and reset required for secure onboarding; low-stock alerts for ops |
| Ingredient Management Module | **Medium** | CRUD for ingredients; can be seeded initially and expanded later |
| Real-time Tracking Module | **Medium** | Enhancement; polling fallback acceptable initially |
| Scheduled Jobs Module | **Medium** | Automated alerts; manual stock review acceptable in early MVP |

---

## 4. Module Dependency Graph

```mermaid
flowchart LR
    AUTH[Authentication] --> UM[User Management]
    AUTH --> PC[Pizza Catalog]
    AUTH --> PB[Pizza Builder]
    AUTH --> OM[Order Management]
    AUTH --> PM[Payment]
    AUTH --> IM[Inventory]
    AUTH --> AD[Admin Dashboard]
    AUTH --> RT[Real-time Tracking]
    
    ING[Ingredient Management] --> PC
    ING --> IM
    
    PC --> PB
    PB --> OM
    
    IM --> OM
    IM --> AD
    IM --> SJ[Scheduled Jobs]
    
    OM --> PM
    OM --> RT
    
    PM --> IM
    PM --> EN[Email Notification]
    
    EN --> AUTH
    EN --> SJ
    
    SJ --> EN
    
    AD --> IM
    AD --> OM
```

**Legend:** Arrow `A --> B` means B depends on A (A must be delivered before B).

---

## 5. Development Sequence and Suggested Implementation Order

### Recommended Implementation Order

| Phase | Module(s) | Priority | Reason |
|-------|-----------|----------|--------|
| **Phase 1: Foundation** | Authentication Module | Critical | Enables all protected routes; must exist first |
| **Phase 2: Data Foundation** | Ingredient Management Module, Inventory Module | Medium / Critical | Inventory data required before catalog and builder |
| **Phase 3: Core Ordering** | Pizza Catalog Module, Pizza Builder Module, Order Management Module | Critical / High / Critical | User-facing ordering flow |
| **Phase 4: Payments** | Payment Module | Critical | Connects orders to inventory deduction |
| **Phase 5: Communications** | Email Notification Module, Scheduled Jobs Module | High / Medium | Verification, reset, low-stock alerts |
| **Phase 6: Admin Ops** | Admin Dashboard Module | High | Admin operational workspace |
| **Phase 7: Enhancement** | Real-time Tracking Module, User Management Module | Medium / High | Real-time propagation and profile management |

### Module Dependencies Summary

| Module | Depends On | Must Be Delivered After |
|--------|-----------|------------------------|
| Authentication | Email Notification | — (parallel ok) |
| User Management | Authentication | Authentication |
| Pizza Catalog | Ingredient Management, Inventory | Ingredient Management, Inventory |
| Ingredient Management | Authentication | Authentication |
| Pizza Builder | Pizza Catalog, Inventory | Pizza Catalog, Inventory |
| Order Management | Authentication, Pizza Builder, Payment | Authentication, Pizza Builder, Payment |
| Payment | Order Management, Inventory | Order Management, Inventory |
| Inventory | Ingredient Management, Authentication | Ingredient Management, Authentication |
| Admin Dashboard | Authentication, Inventory, Order Management | Authentication, Inventory, Order Management |
| Real-time Tracking | Authentication, Order Management | Authentication, Order Management |
| Email Notification | Authentication, Inventory | — (standalone service) |
| Scheduled Jobs | Inventory, Email Notification | Inventory, Email Notification |

### Critical Path (MVP)

**Authentication → Inventory → Pizza Catalog → Pizza Builder → Order Management → Payment → Inventory Deduction**

This is the minimum sequence required for a user to register, browse, customize, order, pay, and trigger stock deduction.

---

## 6. Testing Requirements

### 6.1 Authentication Module
- Unit: password hashing, JWT generation/validation, token expiry  
- Integration: registration → verification → login flow  
- Security: invalid credentials, duplicate email, unverified login attempt, rate limiting  
- Role: customer JWT rejected on admin routes; admin JWT accepted

### 6.2 User Management Module
- Unit: ownership enforcement (`user_id == JWT.sub`)  
- Integration: profile update, password change, own order history  
- Security: cross-user access returns 403

### 6.3 Pizza Catalog Module
- Unit: category filtering, availability flagging  
- Integration: catalog data from inventory items  
- Security: unauthenticated access rejected

### 6.4 Ingredient Management Module
- Unit: CRUD operations, category validation (4 allowed values), non-negative stock  
- Integration: admin creates item → visible in catalog/builder  
- Security: customer JWT rejected with 403

### 6.5 Pizza Builder Module
- Unit: selection constraints (1 base, 1 sauce, 1 cheese, N vegetables)  
- Integration: builder → order summary → order creation  
- Security: server-side validation of selections; pricing not client-tamperable

### 6.6 Order Management Module
- Unit: status lifecycle transitions (forward-only), audit trail creation  
- Integration: order placement → payment → status update  
- Security: user views own orders only; admin views all

### 6.7 Payment Module
- Unit: SSLCOMMERZ signature verification, amount matching  
- Integration: payment success → order `paid` → inventory deduction  
- Failure: invalid signature, amount mismatch, duplicate webhook (idempotency)  
- Security: webhook authenticated by signature only (no JWT); test-mode credentials not in code

### 6.8 Inventory Module
- Unit: atomic stock deduction (concurrency test with N simultaneous orders)  
- Integration: manual stock update, threshold configuration  
- Security: stock cannot go negative; admin-only mutations

### 6.9 Admin Dashboard Module
- Unit: dashboard data aggregation  
- Integration: inventory + orders displayed correctly  
- Security: customer JWT rejected with 403

### 6.10 Real-time Tracking Module
- Unit: status update propagation latency  
- Integration: admin status change → user dashboard update  
- Fallback: polling interval behavior when WebSocket unavailable  
- Security: users see only own orders

### 6.11 Email Notification Module
- Unit: template rendering, token inclusion  
- Integration: registration → email sent; reset → email sent; low-stock → email sent  
- Failure: email service down logged; no silent failure

### 6.12 Scheduled Jobs Module
- Unit: cron execution at configured interval  
- Integration: low-stock scan → email dispatch  
- Failure: job error logged; application stable

### 6.13 End-to-End (E2E) Test Scenarios
1. **Complete user journey:** Register → Verify → Login → Browse → Customize → Order Summary → Pay (SSLCOMMERZ test) → Track status → Admin updates status → User sees update  
2. **Inventory deduction:** Place order → Pay → Verify stock reduced atomically  
3. **Low-stock alert:** Stock falls below threshold → Cron detects → Admin receives email  
4. **Security:** Customer attempts admin route → 403; User accesses another's order → 403; Invalid JWT → 401

---

## 7. Assumptions and Open Questions

The following items are not explicitly defined in the client requirements and are documented for validation before development:

1. **Payment gateway:** SSLCOMMERZ (Sandbox/Test Mode) is the selected payment gateway across all documentation (see docs/00-technology-decisions.md). Razorpay was mentioned only in the original client prompt and is not used.  
2. **Real-time mechanism:** Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md). Polling vs. WebSockets is resolved; Socket.IO provides bi-directional communication with built-in fallback.  
3. **Pizza quantity:** Whether users can order multiple quantities of one pizza is unresolved (Q3 in docs/01). Module plan assumes quantity = 1 default.  
4. **Stock deduction granularity:** Whether each selected vegetable deducts 1 unit or a portion is unresolved (Q4 in docs/01). Module plan assumes 1 unit per selected vegetable per pizza.  
5. **Admin onboarding:** First admin account creation mechanism (seed vs. setup wizard) is unresolved (Q7 in docs/01).  
6. **Low-stock notification recipients:** Who receives low-stock emails is unresolved (Q9 in docs/01). Module plan assumes configurable admin recipient list.  
7. **Out-of-stock behavior:** Whether unavailable components are hidden or shown as disabled in the Pizza Builder is unresolved (Q10 in docs/01).  
8. **Additional order statuses:** Whether statuses beyond the three specified are needed is unresolved (Q8 in docs/01). Module plan assumes exactly three statuses.

---
