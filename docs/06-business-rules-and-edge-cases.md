# Business Rules and Edge-Case Specification
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Backend Architect & Business Analyst  
**Date:** 5 December 2026  
**Source Documents:** docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md

---

## Table of Contents

- [1. Authentication Rules](#1-authentication-rules)
- [2. Pizza Customization Rules](#2-pizza-customization-rules)
- [3. Pricing Rules](#3-pricing-rules)
- [4. Order Rules](#4-order-rules)
- [5. Payment Rules](#5-payment-rules)
- [6. Inventory Rules](#6-inventory-rules)
- [7. Real-time Rules](#7-real-time-rules)
- [8. Edge Case Matrix](#8-edge-case-matrix)
- [9. Assumptions and Open Questions](#9-assumptions-and-open-questions)

---

## 1. Authentication Rules

### 1.1 Unique Email Requirement

| Rule ID | Rule |
|---------|------|
| AUTH-R001 | The email address shall be unique across all user accounts. No two accounts (user or admin) may share the same email address. |
| AUTH-R002 | Email uniqueness shall be enforced at both the application layer (validation before insert) and the database layer (unique constraint on the `email` column). |
| AUTH-R003 | Registration with an already-registered email shall be rejected with a generic error message that does not reveal whether the email exists (prevents account enumeration). |
| AUTH-R004 | An unverified user account may exist in the system but cannot authenticate until email verification is completed (FR-001, FR-002). |

### 1.2 Password Requirements

| Rule ID | Rule |
|---------|------|
| AUTH-R005 | Passwords shall meet minimum complexity requirements (minimum length, as configured). The exact complexity rules are an open question (Q-11 equivalent). |
| AUTH-R006 | Passwords shall never be stored in plaintext. Passwords shall be hashed by Better Auth internally using a strong, salted algorithm. The application shall not call bcrypt or any hashing algorithm directly (NFR-SEC-001). |
| AUTH-R007 | Passwords shall not be logged, returned in API responses, or included in email communications. |
| AUTH-R008 | Password reset requires validation of a time-bound, single-use token managed by Better Auth. After successful reset, the token is invalidated (FR-004). |
| AUTH-R009 | Password change (authenticated) requires validation of the current password before accepting the new password. |

### 1.3 Email Verification Expiration

| Rule ID | Rule |
|---------|------|
| AUTH-R010 | Email verification tokens shall be time-bound and expire after a configured duration. The exact duration is an open question (Q-11 in docs/01). |
| AUTH-R011 | Expired verification tokens shall be rejected with an error, and the user shall be offered a resend option. |
| AUTH-R012 | Verification tokens are single-use. Once used to verify an account, the token is invalidated and cannot be reused. |
| AUTH-R013 | A user who registers but never verifies remains in an unverified state indefinitely until verification or account cleanup (cleanup policy is an open question). |

### 1.4 Password Reset Expiration

| Rule ID | Rule |
|---------|------|
| AUTH-R014 | Password reset tokens shall be time-bound and expire after a configured duration. The exact duration is an open question (Q-11 in docs/01). |
| AUTH-R015 | Expired reset tokens shall be rejected. The user may request a new reset link. |
| AUTH-R016 | Reset tokens are single-use. After a successful password reset, the token is invalidated. |
| AUTH-R017 | Forgot-password requests for unregistered emails shall return a generic success message (no account enumeration). |

### 1.5 Admin Account Creation Restrictions

| Rule ID | Rule |
|---------|------|
| AUTH-R018 | Public registration (`POST /api/auth/register`) shall always create accounts with `role = 'USER'`. There is no mechanism for a registrant to specify `role: ADMIN` (docs/03, Section 8). |
| AUTH-R019 | Admin accounts may be created only through: (a) database seed during initial deployment, or (b) provisioning by an existing authenticated admin via `POST /api/admin/accounts`. |
| AUTH-R020 | The `role` field is immutable after account creation. It cannot be changed via user-facing profile endpoints. |
| AUTH-R021 | Admin passwords shall be hashed with the same strong algorithm as user passwords. Plaintext admin passwords are never stored or logged. |
| AUTH-R022 | Admin accounts are distinguished from customer accounts solely by the `role: admin` claim in the JWT. |

### 1.6 Login Security

| Rule ID | Rule |
|---------|------|
| AUTH-R023 | Login shall issue a JWT via Better Auth JWT Plugin. The JWT shall contain `sub`, `role` (`USER`/`ADMIN`), `email`, `iat`, and `exp` claims (docs/03, Section 9). Express backend verifies JWT via Better Auth JWKS. |
| AUTH-R024 | JWTs shall expire after a configured session duration managed by Better Auth. Separate durations for user and admin sessions may be configured (open question). |
| AUTH-R025 | Login shall require email verification. Unverified accounts shall receive a 403 response indicating verification is required. |
| AUTH-R026 | Invalid credentials (wrong password or unknown email) shall return a generic 401 error without revealing which part was incorrect. |
| AUTH-R027 | Public authentication routes (login, register, forgot-password) shall be rate-limited to prevent brute-force and enumeration attacks (NFR-SEC-006). |
| AUTH-R028 | On logout, Better Auth invalidates the server-side session. JWTs continue to be valid until their `exp` (short expiration recommended). Express backend relies on JWT expiration and JWKS verification; it does not maintain a session blocklist. |
| AUTH-R029 | USER JWTs shall not be accepted on admin routes. ADMIN JWTs shall not be accepted on user-only routes unless explicitly permitted. Role mismatch returns 403 Forbidden. |
| AUTH-R030 | Better Auth is the sole authentication system. No custom JWT implementation exists. |
| AUTH-R031 | Passwords are hashed by Better Auth internally. The application never calls bcrypt or any hashing algorithm directly. |
| AUTH-R032 | Authentication secrets (Better Auth secret, JWT signing keys) are stored in environment variables, never in source control. |
| AUTH-R033 | Frontend route protection (Next.js middleware) is not a security boundary. Express backend independently validates every API request via JWKS. |
| AUTH-R034 | Frontend-supplied user IDs or roles are never trusted. User identity and role are derived solely from the verified JWT. |
| AUTH-R035 | Public registration via Better Auth signUp always creates accounts with `role: USER`. There is no `role: ADMIN` input in the registration schema. |
| AUTH-R036 | Email verification and password reset use Better Auth built-in functionality. |
| AUTH-R037 | Admin accounts are created only through database seed or provisioning by an existing admin, never via public registration. |
| AUTH-R038 | Express backend verifies JWT signatures using Better Auth JWKS before accepting any authenticated request. |
| AUTH-R039 | JWTs have short expiration times to limit the window of token misuse. |
| AUTH-R040 | Failed authentication attempts are logged; authentication error messages are generic (no account enumeration). |

---

## 2. Pizza Customization Rules

### 2.1 Selection Constraints

| Rule ID | Rule |
|---------|------|
| PIZZA-R001 | A custom pizza shall require exactly one pizza base selected from the available base options (FR-010). |
| PIZZA-R002 | A custom pizza shall require exactly one sauce selected from the available sauce options (FR-011). |
| PIZZA-R003 | A custom pizza shall require exactly one cheese type selected from the available cheese options (FR-012). |
| PIZZA-R004 | A custom pizza shall allow zero or more vegetables selected from the available vegetable options (FR-013). |
| PIZZA-R005 | A custom pizza cannot be submitted to order without a base, sauce, and cheese selected. Vegetables are optional. |
| PIZZA-R006 | Selecting a second base, sauce, or cheese replaces the previous selection (only one of each permitted at any time). |

### 2.2 Ingredient Availability Validation

| Rule ID | Rule |
|---------|------|
| PIZZA-R007 | The Pizza Builder shall source base, sauce, cheese, and vegetable options from the inventory categories (FR-006 to FR-009). |
| PIZZA-R008 | Out-of-stock ingredients shall be handled per client decision (open question Q-10 in docs/01). Default assumption: flagged as unavailable but visible, or hidden. |
| PIZZA-R009 | The system shall validate ingredient availability server-side at order placement, not rely solely on client-side availability display. |
| PIZZA-R010 | If an ingredient becomes out of stock between selection and order submission, the order shall be rejected with an error indicating which component is unavailable. |

### 2.3 Invalid Ingredient Combinations

| Rule ID | Rule |
|---------|------|
| PIZZA-R011 | The system shall not enforce business rules on ingredient combinations (e.g., no restriction on combining any base with any sauce) unless the client specifies such constraints. |
| PIZZA-R012 | Any future combination restrictions shall be data-driven (configurable), not hard-coded. |

---

## 3. Pricing Rules

### 3.1 Backend Price Calculation

| Rule ID | Rule |
|---------|------|
| PRICE-R001 | All prices shall be calculated on the backend. Frontend-submitted totals shall never be trusted for order confirmation (FR-014 assumption). |
| PRICE-R002 | The order total shall be the sum of selected component unit prices (base + sauce + cheese + vegetables) multiplied by quantity. The exact pricing model (fixed base price + toppings vs. sum of components) is an open question (Q-2 in docs/01). |
| PRICE-R003 | All prices shall use a consistent currency. The currency is an open question (not specified in client requirements). |
| PRICE-R004 | Component unit prices shall be sourced from the `inventory_items` table, not from frontend input. |

### 3.2 Quantity and Total Price

| Rule ID | Rule |
|---------|------|
| PRICE-R005 | Quantity affects total price multiplicatively: `total = (sum of component prices) × quantity`. |
| PRICE-R006 | Default quantity shall be 1. Whether users can order more than one of the same custom pizza is an open question (Q-3 in docs/01). |
| PRICE-R007 | Taxes and delivery charges, if applicable, are not specified in client requirements and are treated as open questions (Q-2 in docs/01). |

### 3.3 Historical Order Price Snapshots

| Rule ID | Rule |
|---------|------|
| PRICE-R008 | The order total and itemized component prices shall be stored as a snapshot at order creation (in the `orders` and `order_items` tables). |
| PRICE-R009 | Price snapshots shall be immutable. If ingredient prices change after order placement, historical orders shall retain their original prices. |
| PRICE-R010 | Order history views shall display the snapped price, not the current ingredient price. |

---

## 4. Order Rules

### 4.1 Order Placement Authorization

| Rule ID | Rule |
|---------|------|
| ORDER-R001 | Only authenticated users (valid JWT, role `user`) can place orders. Unauthenticated requests are rejected with 401. |
| ORDER-R002 | Users can access only their own orders. An order belongs to the user whose `user_id` matches the JWT `sub` claim (ownership rule, docs/03 Section 5). |
| ORDER-R003 | Users cannot view, track, or modify orders belonging to other users. Cross-user access returns 403 Forbidden. |

### 4.2 Order Status Transitions

| Rule ID | Rule |
|---------|------|
| ORDER-R004 | A new order shall always start with status `Order Received` (FR-016). |
| ORDER-R005 | Valid status transitions are forward-only: `Order Received → In Kitchen → Sent to Delivery`. |
| ORDER-R006 | Reverse transitions (e.g., `In Kitchen → Order Received`) and skipped transitions (e.g., `Order Received → Sent to Delivery`) are prohibited. |
| ORDER-R007 | `Sent to Delivery` is a terminal state. No further transitions are permitted from this state. |
| ORDER-R008 | Additional statuses (e.g., `Cancelled`, `Delivered`, `Refunded`) are not part of the client requirements unless added per client decision (open question Q-8 in docs/01). |

### 4.3 Invalid Status Change Prevention

| Rule ID | Rule |
|---------|------|
| ORDER-R009 | Only authenticated admins (role `admin`) may update order status. Customer JWTs are rejected with 403 on admin status routes. |
| ORDER-R010 | The system shall validate that the requested transition is valid (forward-only, adjacent state) before persisting. Invalid transitions return 400 Bad Request. |
| ORDER-R011 | Each status transition shall be recorded in an audit trail with: actor ID, timestamp, from-status, and to-status. |

### 4.4 Failed and Abandoned Payments

| Rule ID | Rule |
|---------|------|
| ORDER-R012 | If payment fails or is abandoned, the order shall remain in `Order Received` status with payment status `pending` or `failed`. The order is not confirmed. |
| ORDER-R013 | No stock shall be deducted for failed or unverified payments (FR-021). |
| ORDER-R014 | Users may retry payment for an order still in `pending` payment status. |
| ORDER-R015 | Abandoned orders (payment never completed) shall remain in the system. Whether they are auto-cancelled after a timeout is an open question (no cancellation status specified in client requirements). |

---

## 5. Payment Rules

### 5.1 SSLCOMMERZ Test Mode

| Rule ID | Rule |
|---------|------|
| PAY-R001 | Payment integration shall use SSLCOMMERZ in test mode only. No real money movement is involved (client requirement U10 / docs/01; see docs/00-technology-decisions.md). |
| PAY-R002 | SSLCOMMERZ test-mode credentials shall be provided via environment variables, never committed to source control. |
| PAY-R003 | Production SSLCOMMERZ keys are not in scope for this phase. |

### 5.2 Backend Payment Signature Verification

| Rule ID | Rule |
|---------|------|
| PAY-R004 | Every SSLCOMMERZ payment callback/webhook shall be verified using the SSLCOMMERZ secret key before trusting the response (FR-020). |
| PAY-R005 | Payment signature verification shall occur before marking an order as `paid` and before triggering inventory deduction. |
| PAY-R006 | Callbacks with invalid signatures shall be rejected with 400 and logged as potential fraud. |

### 5.3 Duplicate Callback Protection

| Rule ID | Rule |
|---------|------|
| PAY-R007 | The payment webhook handler shall be idempotent. If SSLCOMMERZ sends the same callback twice, the second call shall return 200 without re-processing or re-deducting stock. |
| PAY-R008 | The system shall check the order's current payment status before processing. If already `paid`, no further action is taken. |

### 5.4 Webhook Verification

| Rule ID | Rule |
|---------|------|
| PAY-R009 | The webhook endpoint (`POST /api/payments/webhook`) shall accept no JWT; it is authenticated via SSLCOMMERZ signature verification only. |
| PAY-R010 | Webhooks for unknown order IDs shall return 404 and be logged. |

### 5.5 Payment Status Consistency

| Rule ID | Rule |
|---------|------|
| PAY-R011 | An order's payment status (`pending`/`paid`/`failed`) shall be consistent with the payment verification result. |
| PAY-R012 | Stock deduction shall be triggered only after payment is verified as `paid`. |
| PAY-R013 | If payment succeeds but stock deduction fails, the system shall flag the inconsistency for admin reconciliation (see docs/01 risk: payment-inventory inconsistency). |

### 5.6 Failed Payment Handling

| Rule ID | Rule |
|---------|------|
| PAY-R014 | Failed payments (invalid signature, amount mismatch, user cancellation, gateway timeout) shall leave the order payment status as `pending` or `failed`. |
| PAY-R015 | Users shall be presented with a clear error message and a retry option for failed payments. |

### 5.7 Payment Reconciliation

| Rule ID | Rule |
|---------|------|
| PAY-R016 | The system shall support manual reconciliation by admins for orders where payment status and order status are inconsistent (e.g., paid but stock not deducted). |
| PAY-R017 | Reconciliation actions shall be auditable (admin ID, timestamp, action taken). |

---

## 6. Inventory Rules

### 6.1 Stock Non-Negativity

| Rule ID | Rule |
|---------|------|
| INV-R001 | Stock quantity shall never become negative under any circumstance (NFR-DI-002). |
| INV-R002 | The database shall enforce a constraint that `stock_quantity >= 0`. Application logic shall also validate before deduction. |

### 6.2 Atomic Stock Deduction

| Rule ID | Rule |
|---------|------|
| INV-R003 | Stock deduction shall be performed within a database transaction to ensure atomicity (concurrency control, NFR-REL-003). |
| INV-R004 | If any component deduction fails (e.g., insufficient stock), the entire transaction shall be rolled back; no partial deduction is permitted. |
| INV-R005 | Concurrent orders for the same low-stock item shall be serialized via transactions to prevent overselling. |

### 6.3 Insufficient Stock Prevention

| Rule ID | Rule |
|---------|------|
| INV-R006 | If sufficient stock is not available for any component of an ordered pizza at deduction time, the order confirmation shall be rejected or rolled back. |
| INV-R007 | The system shall validate stock availability before initiating payment, and re-validate immediately before deduction. |
| INV-R008 | Users attempting to order out-of-stock components shall receive a clear error indicating which component is unavailable. |

### 6.4 Payment and Stock Coordination

| Rule ID | Rule |
|---------|------|
| INV-R009 | Stock deduction is triggered after successful payment verification (FR-021). Payment success is the trigger point. |
| INV-R010 | If payment is verified but stock deduction fails, the system shall not silently succeed. The inconsistency shall be logged and flagged for admin reconciliation. |

### 6.5 Manual Stock Changes

| Rule ID | Rule |
|---------|------|
| INV-R011 | Admins may manually increase or decrease stock for any inventory item (FR-024). |
| INV-R012 | Manual stock changes shall not allow negative stock. |
| INV-R013 | Every manual stock change shall be recorded in an audit trail: admin ID, timestamp, item ID, previous quantity, new quantity, reason. |
| INV-R014 | Manual stock changes shall immediately update the low-stock flag if the new quantity crosses the threshold. |

### 6.6 Low-Stock Alert Control

| Rule ID | Rule |
|---------|------|
| INV-R015 | Low-stock alerts shall be triggered when `stock_quantity <= low_stock_threshold` (FR-025). |
| INV-R016 | Low-stock alerts shall not be sent repeatedly without control. The system shall send one alert per low-stock item until the item is replenished above the threshold (deduplication logic). |
| INV-R017 | The low-stock threshold shall be configurable per item or globally, not hard-coded (FR-025, NFR-MNT-001). |
| INV-R018 | Low-stock checks shall occur: (a) immediately after stock changes (payment deduction or manual update), and (b) periodically via node-cron scheduled job (FR-030). |

---

## 7. Real-time Rules

### 7.1 Authorized Update Delivery

| Rule ID | Rule |
|---------|------|
| REALTIME-R001 | Only authorized users shall receive order status updates. Users receive updates only for their own orders (`order.user_id == JWT.sub`). |
| REALTIME-R002 | Admins receive updates for all orders they manage. |
| REALTIME-R003 | Unauthenticated users cannot subscribe to or poll order status updates. |

### 7.2 Persistence Before Notification

| Rule ID | Rule |
|---------|------|
| REALTIME-R004 | Admin status changes shall be persisted to the database (with audit trail) before the update is propagated to users. |
| REALTIME-R005 | If persistence fails, no notification shall be sent. The user shall not see a status that is not committed. |

### 7.3 Reconnection and Latest Status

| Rule ID | Rule |
|---------|------|
| REALTIME-R006 | On reconnection (Socket.IO reconnect or page reload), the client shall fetch the latest order status from the Express backend API to restore the current state. |
| REALTIME-R007 | Users who were offline during a status change shall see the latest status when they next access the tracking page. |

---

## 8. Edge Case Matrix

| # | Scenario | Expected System Behavior | Error Handling | Recovery Strategy |
|---|----------|-------------------------|----------------|-------------------|
| EC-001 | User registers with an already-registered email | Registration rejected; account not created | 409 Conflict: "Email already in use" (generic message, no enumeration) | User directed to login or resend verification |
| EC-002 | User attempts login with unverified email | Login rejected | 403 Forbidden: email verification required | User directed to check email or resend verification |
| EC-003 | User clicks expired email verification link | Verification rejected | 400 Bad Request: verification link expired | User offered resend verification option |
| EC-004 | User clicks already-used verification link | Verification rejected | 400 Bad Request: verification link already used | User directed to login (account already verified) |
| EC-005 | Password reset token expired | Reset rejected | 400 Bad Request: reset link expired | User can request a new reset link |
| EC-006 | Password reset token tampered | Reset rejected | 400 Bad Request: invalid reset link | User can request a new reset link |
| EC-007 | Customer attempts to access admin endpoint | Access denied | 403 Forbidden: admin privileges required | User redirected to customer dashboard |
| EC-008 | Admin JWT used on customer-only endpoint | Access denied or permitted per route policy | 403 Forbidden or route-specific handling | Admin redirected to admin dashboard |
| EC-009 | User places order with missing base/sauce/cheese | Order submission blocked | 400 Bad Request: missing required component | User returned to Pizza Builder to complete selection |
| EC-010 | Ingredient goes out of stock between selection and order submission | Order rejected at placement | 409 Conflict: component unavailable | User notified of unavailable component; can modify selection |
| EC-011 | User submits frontend-tampered order total | Total ignored; backend recalculates | 400 Bad Request: price mismatch (if validation detects tampering) | Order processed with backend-calculated total |
| EC-012 | Payment succeeds but stock deduction fails | Order marked `paid`; stock not deducted; inconsistency flagged | Logged as payment-inventory inconsistency; admin alert | Admin reconciliation: manually deduct stock or correct order |
| EC-013 | SSLCOMMERZ webhook with invalid signature | Webhook rejected | 400 Bad Request; logged as potential fraud | No order state change; security team notified |
| EC-014 | Duplicate SSLCOMMERZ webhook for already-paid order | Idempotent; no re-processing | 200 OK; no action taken | No recovery needed; system remains consistent |
| EC-015 | SSLCOMMERZ webhook for unknown order ID | Webhook rejected | 404 Not Found; logged | No order state change |
| EC-016 | Concurrent orders for last unit of low-stock item | First order succeeds; second rejected or rolled back | 409 Conflict: insufficient stock | Second user notified; can select alternative item |
| EC-017 | Manual stock update sets negative quantity | Update rejected | 400 Bad Request: stock cannot be negative | Admin prompted to enter valid quantity |
| EC-018 | Low-stock threshold configured below zero | Threshold rejected or clamped | 400 Bad Request: threshold must be non-negative | Admin prompted to enter valid threshold |
| EC-019 | Low-stock email service down | Alert not sent; error logged | Logged error; no crash | Retry on next cron cycle; admin can manually check dashboard |
| EC-020 | Admin updates order status with invalid transition (skip/reverse) | Transition rejected | 400 Bad Request: invalid status transition | Admin prompted to select next valid status only |
| EC-021 | User tracks another user's order | Access denied | 403 Forbidden: resource ownership violation | User redirected to own order history |
| EC-022 | Socket.IO connection lost during tracking | Client attempts Socket.IO reconnection; falls back to HTTP long-polling if configured | Connection error logged on client | Client restores latest status on reconnect via fetch from Express backend |
| EC-023 | User abandons payment mid-checkout | Order remains `pending`; no stock deducted | No error to user; order stays in `Order Received` / `pending` | User can return to order history and retry payment |
| EC-024 | Email verification and password reset requested simultaneously | Both processed independently; separate tokens | Each flow independent; no conflict | User completes either or both flows |
| EC-025 | Admin account deactivated | Admin cannot login | 403 Forbidden: account deactivated | Reactivation by another admin or system seed |
| EC-026 | First admin account does not exist | Admin features inaccessible | System indicates no admin configured | Secure admin provisioning via seed or setup wizard (open question Q-7) |
| EC-027 | Order at terminal state `Sent to Delivery` | No further transitions allowed | 400 Bad Request: no valid transitions from terminal state | No recovery needed; order complete |
| EC-028 | Out-of-stock ingredient shown in Pizza Builder | Flagged as unavailable or hidden (per client decision Q-10) | UI disables selection or shows unavailable indicator | User selects alternative available ingredient |
| EC-029 | node-cron job misfire or crash | Job does not run on schedule | Error logged; application stable | Job runs on next scheduled interval |
| EC-030 | Rate limit exceeded on auth routes | Request rejected | 429 Too Many Requests | User waits and retries after cooldown period |

---

## 9. Assumptions and Open Questions

The following business decisions are not explicitly defined in the client requirements and are documented here rather than silently decided:

| # | Item | Status | Notes |
|---|------|--------|-------|
| OQ-01 | Payment gateway: SSLCOMMERZ vs Razorpay | Resolved — SSLCOMMERZ | SSLCOMMERZ (Sandbox/Test Mode) is the selected payment gateway (see docs/00-technology-decisions.md). Razorpay was mentioned only in the original client prompt. |
| OQ-02 | Pricing model: sum of components vs fixed base price + toppings | Open question | Not specified in client requirements. Default assumption: sum of component unit prices. |
| OQ-03 | Currency for all prices | Open question | Not specified. Default assumption: consistent single currency (e.g., local currency). |
| OQ-04 | Pizza quantity per order | Open question | Default assumption: quantity = 1. Multi-quantity support is an enhancement. |
| OQ-05 | Taxes and delivery charges | Open question | Not specified in client requirements. Not included in MVP pricing rules. |
| OQ-06 | Stock deduction granularity for vegetables | Open question | Default assumption: 1 unit per selected vegetable per pizza. |
| OQ-07 | Email verification and reset link expiry duration | Open question | Not specified. Default assumption: configurable duration (e.g., 24 hours for verification, 1 hour for reset). |
| OQ-08 | First admin account creation mechanism | Open question | Seed migration vs setup wizard (Q-7 in docs/01). |
| OQ-09 | Low-stock notification recipients | Open question | All admins, specific email, or configurable list (Q-9 in docs/01). |
| OQ-010 | Out-of-stock component behavior in Pizza Builder | Open question | Hidden vs shown as unavailable (Q-10 in docs/01). |
| OQ-011 | Additional order statuses (Cancelled, Delivered, Refunded) | Open question | Not in client requirements. Module plan assumes exactly 3 statuses. |
| OQ-012 | Abandoned order auto-cancellation | Open question | No cancellation status specified. Abandoned orders remain `pending`. |
| OQ-013 | Real-time transport: polling vs WebSockets | Resolved — Socket.IO | Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md). |

---

## Cross-Reference to Source Documents

| Business Rule | Source FR / NFR | Source Document |
|--------------|----------------|-----------------|
| AUTH-R001 to AUTH-R004 | FR-001, FR-002 | docs/02 |
| AUTH-R005 to AUTH-R009 | FR-001, FR-004, NFR-SEC-001 | docs/02 |
| AUTH-R010 to AUTH-R013 | FR-002 | docs/02 |
| AUTH-R014 to AUTH-R017 | FR-003, FR-004 | docs/02 |
| AUTH-R018 to AUTH-R022 | FR-026, docs/03 Section 8 | docs/02, docs/03 |
| AUTH-R023 to AUTH-R029 | FR-003, NFR-SEC-002, docs/03 Section 9 | docs/02, docs/03 |
| PIZZA-R001 to PIZZA-R006 | FR-010 to FR-013 | docs/02 |
| PIZZA-R007 to PIZZA-R012 | FR-006 to FR-009, docs/01 Section 10 | docs/02 |
| PRICE-R001 to PRICE-R010 | FR-014, docs/01 Assumption 1 | docs/02 |
| ORDER-R001 to ORDER-R015 | FR-015, FR-016, docs/03 Section 5 | docs/02, docs/03 |
| PAY-R001 to PAY-R017 | FR-019, FR-020, FR-021, NFR-REL-002 | docs/02 |
| INV-R001 to INV-R018 | FR-021 to FR-025, NFR-DI-002, NFR-REL-003 | docs/02 |
| REALTIME-R001 to REALTIME-R007 | FR-027, FR-016, FR-018 | docs/02 |

---
