# SSLCOMMERZ Payment Integration Architecture
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Payment Integration Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md, docs/10-folder-architecture.md, docs/11-database-schema-design.md, docs/12-database-relationships-and-er-diagram.md, docs/13-rest-api-design.md, docs/14-authentication-and-authorization-design.md

---

## Table of Contents

- [1. Payment Architecture Overview](#1-payment-architecture-overview)
- [2. Payment Lifecycle](#2-payment-lifecycle)
- [3. Callback Handling](#3-callback-handling)
- [4. Payment and Order Consistency](#4-payment-and-order-consistency)
- [5. Security](#5-security)
- [6. Sequence Diagrams](#6-sequence-diagrams)
- [7. Testing Strategy](#7-testing-strategy)
- [8. Required Environment Variables](#8-required-environment-variables)
- [9. Audit and Vulnerability Assessment](#9-audit-and-vulnerability-assessment)
- [10. Ambiguities and Open Questions](#10-ambiguities-and-open-questions)

---

## 1. Payment Architecture Overview

### 1.1 System Components

The payment system consists of four distinct components that work together to process payments securely via SSLCOMMERZ Sandbox/Test Mode:

| Component | Responsibility | Technology |
|-----------|---------------|------------|
| Next.js Checkout Interface | Initiate payment, redirect customer to SSLCOMMERZ, display payment result | Next.js App Router |
| Express Payment Service | Create payment session, verify callbacks, validate transactions, update order/payment state | Express.js |
| SSLCOMMERZ Gateway | Hosted checkout page, payment processing, callbacks/IPN | SSLCOMMERZ Sandbox/Test Mode |
| MongoDB Collections | Store orders, payment transactions, audit trails | MongoDB + Mongoose |

### 1.2 Component Responsibilities

#### 1.2.1 Next.js Checkout Interface (Frontend)

| Responsibility | Description |
|----------------|-------------|
| Order summary display | Show configured pizza, itemized prices, total amount before payment |
| Payment initiation request | Send order ID to Express backend to initiate SSLCOMMERZ session |
| Redirect to hosted checkout | Redirect customer to SSLCOMMERZ hosted payment page |
| Payment result display | Show success, failure, or cancellation message based on callback result |
| No payment processing | Never handles payment credentials, never verifies transactions |

**Security rule:** The frontend never verifies payment success. A successful redirect from SSLCOMMERZ is treated as a client-side hint only; the backend must verify the transaction via webhook/IPN before marking the order as paid.

#### 1.2.2 Express Payment Service (Backend)

| Responsibility | Description |
|----------------|-------------|
| Payment session creation | Call SSLCOMMERZ API to create a payment session for the order amount |
| Checkout URL generation | Return checkout URL to frontend for customer redirect |
| Callback handling | Receive and validate SSLCOMMERZ success/failure/cancel callbacks |
| IPN handling | Receive and validate SSLCOMMERZ Instant Payment Notification |
| Transaction validation | Call SSLCOMMERZ Transaction Validation API to verify transaction |
| Order state update | Mark order payment status as `paid`, `failed`, or `pending` |
| Inventory deduction trigger | Trigger automatic stock deduction after verified successful payment |
| Idempotency | Prevent duplicate processing of duplicate callbacks |

#### 1.2.3 SSLCOMMERZ Gateway (Sandbox/Test Mode)

| Responsibility | Description |
|----------------|-------------|
| Hosted checkout page | Display payment form to customer |
| Payment processing | Process test payment transaction |
| Callback/redirection | Redirect customer back to system with payment result |
| IPN delivery | Send server-to-server notification to system webhook |
| Transaction Validation API | Provide endpoint for verifying transaction details |

**Important:** All transactions use SSLCOMMERZ test mode. No real money movement occurs.

#### 1.2.4 MongoDB Collections

| Collection | Purpose |
|------------|---------|
| `orders` | Store order record with `payment_status` (`pending`/`paid`/`failed`) and `order_status` (`Order Received`/`In Kitchen`/`Sent to Delivery`) |
| `payment_transactions` | Store SSLCOMMERZ payment records with `sslcommerz_order_id`, `transaction_id`, `amount`, `status`, `validation_status` |
| `order_status_audit` | Audit trail for order status changes |

---

## 2. Payment Lifecycle

### 2.1 Complete Payment Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant N as Next.js Frontend
    participant E as Express Backend
    participant M as MongoDB
    participant S as SSLCOMMERZ Sandbox

    C->>N: Confirm order summary, click Pay
    N->>E: POST /api/payments/initiate + JWT (orderId)
    E->>E: Verify JWT (USER role), check order ownership
    E->>M: Create/update order (status=Order Received, payment=pending)
    E->>S: Create SSLCOMMERZ test-mode payment session
    S-->>E: Return checkout URL + session ID
    E-->>N: Return checkout URL + orderId
    N-->>C: Redirect to SSLCOMMERZ hosted checkout
    C->>S: Complete test payment
    S->>E: Webhook + IPN (payment result)
    E->>E: Verify SSLCOMMERZ signature
    E->>S: Call Transaction Validation API
    E->>E: Verify transaction ID, amount, currency, status
    E->>M: Update order payment=paid (if valid)
    E->>M: Automatic stock deduction (atomic transaction)
    E-->>S: Return 200 (acknowledge)
    S-->>C: Redirect back to system (success/fail/cancel)
    N->>E: GET /api/orders/:id + JWT
    E->>M: Read updated order status
    E-->>N: Return order with payment=paid
    N-->>C: Display order confirmation + tracking
```

### 2.2 Step-by-Step Payment Workflow

| Step | Description | Actor | Outcome |
|------|-------------|-------|---------|
| 1 | Customer submits order | Customer | Order created with `payment=pending` |
| 2 | Backend validates order | Express | Order details and pricing validated |
| 3 | Backend creates payment record | Express | Payment record with `status=pending` |
| 4 | Backend initiates SSLCOMMERZ session | Express | SSLCOMMERZ session created |
| 5 | Customer redirected to checkout | SSLCOMMERZ | Customer enters payment details |
| 6 | Gateway sends callbacks | SSLCOMMERZ | Success/failure/cancel callbacks sent |
| 7 | Backend validates transaction | Express | Signature + Transaction Validation API |
| 8 | Backend verifies amount/order | Express | Amount, currency, order ID match |
| 9 | Backend updates status | Express | Order payment updated to `paid`/`failed` |
| 10 | Frontend displays result | Next.js | Customer sees payment result |

---

## 3. Callback Handling

### 3.1 Callback Types

| Callback Type | Delivery Method | Purpose | Authentication |
|---------------|-----------------|---------|----------------|
| Success callback | HTTP redirect (customer browser) | Inform customer of successful payment | SSLCOMMERZ signature |
| Failure callback | HTTP redirect (customer browser) | Inform customer of failed payment | SSLCOMMERZ signature |
| Cancellation callback | HTTP redirect (customer browser) | Inform customer of cancelled payment | SSLCOMMERZ signature |
| IPN (Instant Payment Notification) | Server-to-server POST | Authoritative payment status notification | SSLCOMMERZ signature |

### 3.2 Callback Processing Rules

| Rule | Description |
|------|-------------|
| Never trust frontend redirect alone | A successful redirect from SSLCOMMERZ is NOT proof of payment. The backend must verify via webhook/IPN + Transaction Validation API before marking order as paid. |
| Signature verification required | Every callback/IPN must be verified using SSLCOMMERZ secret key before trusting. |
| Idempotency | Duplicate callbacks for the same `sslcommerz_order_id` must not re-process or re-deduct stock. |
| IPN is authoritative | If both redirect and IPN arrive, the IPN (server-to-server) is the authoritative source of truth. |
| Webhook endpoints accept no JWT | Authenticated via SSLCOMMERZ signature only. |

### 3.3 Callback Handling Flow

```mermaid
flowchart TD
    A[SSLCOMMERZ Callback Received] --> B[Verify SSLCOMMERZ Signature]
    B --> C{Signature Valid?}
    C -->|No| D[Return 400, Log as fraud attempt]
    C -->|Yes| E[Check sslcommerz_order_id]
    E --> F{Payment already verified?}
    F -->|Yes| G[Return 200, No re-processing]
    F -->|No| H[Call Transaction Validation API]
    H --> I{Validation Successful?}
    I -->|No| J[Mark payment as failed]
    I -->|Yes| K[Verify amount, currency, order ID match]
    K --> L{Amount/Currency/Order match?}
    L -->|No| M[Mark payment as failed]
    L -->|Yes| N[Mark order payment=paid]
    N --> O[Trigger inventory deduction]
    O --> P[Return 200]
```

### 3.4 Callback Authenticity Checks

| Check | Implementation |
|-------|---------------|
| SSLCOMMERZ signature | Verify using SSLCOMMERZ secret key stored in environment variable |
| Transaction Validation API | Call official SSLCOMMERZ validation endpoint |
| Transaction ID match | Verify `transaction_id` matches the order's expected transaction |
| Amount match | Verify payment amount equals order total |
| Currency match | Verify payment currency equals order currency |
| Order ID match | Verify `sslcommerz_order_id` matches the order's SSLCOMMERZ session ID |
| Status check | Verify payment status is `VALID`/`SUCCESS` |

### 3.5 Duplicate Callback Protection

| Scenario | Handling |
|----------|----------|
| Duplicate webhook for same `sslcommerz_order_id` | Check `payment_transactions.validation_status`. If already `verified`, return 200 without re-processing. |
| Duplicate IPN for same payment | Same as above — idempotent handling. |
| Concurrent callbacks for same order | First callback processes; subsequent callbacks find `validation_status = verified` and return 200. |
| Stock deduction idempotency | Stock deduction occurs only once within MongoDB transaction. Subsequent calls find order already `paid` and skip deduction. |

---

## 4. Payment and Order Consistency

### 4.1 Payment States

| Payment Status | Meaning | Stock Deduction | Order Status |
|---------------|---------|-----------------|--------------|
| `pending` | Payment initiated, awaiting result | None | `Order Received` |
| `paid` | Payment verified via SSLCOMMERZ | Deducted automatically | `Order Received` (then admin transitions) |
| `failed` | Payment failed/cancelled | None | `Order Received` |

### 4.2 State Transition Rules

| From | To | Condition | Action |
|------|-----|-----------|--------|
| `pending` | `paid` | SSLCOMMERZ signature valid + amount matches + Transaction Validation API success | Deduct stock, mark order paid |
| `pending` | `failed` | Invalid signature, amount mismatch, user cancellation, gateway timeout | No stock deduction, order remains orderable |
| `paid` | `paid` | Duplicate callback | Idempotent — no re-processing |
| `failed` | `pending` | User retries payment | New SSLCOMMERZ session created |

### 4.3 Payment and Order Consistency Rules

| Rule | Description |
|------|-------------|
| Payment success triggers stock deduction | Stock deducted only after payment verified as `paid` |
| No stock deduction for failed payments | Failed payments leave stock untouched |
| Atomic stock deduction | All component deductions (base, sauce, cheese, vegetables) in single MongoDB transaction |
| Payment-inventory inconsistency flagged | If payment succeeds but stock deduction fails, flagged for admin reconciliation |
| Order cannot be paid twice | Idempotent webhook handling prevents double processing |
| Order status independent of payment | Order status (`Order Received` → `In Kitchen` → `Sent to Delivery`) managed separately by admin |

### 4.4 Inventory Coordination

| Event | Timing | Stock Action |
|-------|--------|--------------|
| Order placed | Before payment | No stock reserved |
| Payment verified | After SSLCOMMERZ validation | Stock deducted atomically |
| Payment failed | After failed callback | No stock deducted |
| Admin manual update | Anytime | Stock adjusted with audit trail |

**Ambiguity:** The client requirements do not specify whether stock should be reserved at order placement or only deducted after payment. Current design deducts stock only after successful payment verification. This should be confirmed with the client.

---

## 5. Security

### 5.1 Security Rules

| Rule ID | Rule |
|---------|------|
| PAY-R001 | Payment integration uses SSLCOMMERZ in test mode only. No real money movement. |
| PAY-R002 | SSLCOMMERZ test-mode credentials stored in environment variables, never in source control. |
| PAY-R003 | Production SSLCOMMERZ keys not in scope for this phase. |
| PAY-R004 | Every SSLCOMMERZ callback/webhook verified using SSLCOMMERZ secret key before trusting. |
| PAY-R005 | Signature verification occurs before marking order `paid` and before inventory deduction. |
| PAY-R006 | Callbacks with invalid signatures rejected with 400 and logged as potential fraud. |
| PAY-R007 | Webhook handler idempotent; duplicate callbacks for already-paid orders return 200 without re-processing. |
| PAY-R008 | System checks order's current payment status before processing. If already `paid`, no further action. |
| PAY-R009 | Webhook/IPN endpoints accept no JWT; authenticated via SSLCOMMERZ signature only. |
| PAY-R010 | Webhooks for unknown order IDs return 404 and are logged. |
| PAY-R011 | Order payment status consistent with payment verification result. |
| PAY-R012 | Stock deduction triggered only after payment verified as `paid`. |
| PAY-R013 | Payment-inventory inconsistency flagged for admin reconciliation. |

### 5.2 Server-Side Gateway Communication

| Aspect | Implementation |
|--------|---------------|
| SSLCOMMERZ API calls | Made from Express backend only, never from frontend |
| Secret keys | Stored in environment variables, never in frontend code |
| Signature verification | Performed on Express backend before trusting any callback |
| Transaction Validation API | Called from Express backend to verify transaction details |
| No card data handling | SSLCOMMERZ hosted checkout handles card data; system never sees card numbers |

### 5.3 Amount Verification

| Check | Implementation |
|-------|---------------|
| Payment amount vs order total | Express verifies `payment amount === order.total_amount` |
| Currency match | Express verifies payment currency matches order currency |
| Tolerance | Zero tolerance — any mismatch rejects payment |

### 5.4 Transaction ID Verification

| Check | Implementation |
|-------|---------------|
| Transaction ID present | Verify `transaction_id` field present in callback |
| Transaction ID format | Verify matches expected SSLCOMMERZ transaction ID format |
| Transaction ID uniqueness | Each transaction ID associated with one order |

### 5.5 Currency Verification

| Check | Implementation |
|-------|---------------|
| Currency match | Verify payment currency equals order currency |
| Currency code | ISO 4217 format (e.g., `BDT`, `USD`) |

### 5.6 Order Ownership Checks

| Check | Implementation |
|-------|---------------|
| Order exists | Verify `order_id` exists in `orders` collection |
| Order belongs to user | Verify `order.user_id === JWT.sub` for payment initiation |
| Order not already paid | Verify `order.payment_status !== paid` before initiating new payment |

### 5.7 Callback Validation

| Check | Implementation |
|-------|---------------|
| SSLCOMMERZ signature | Verified using secret key |
| IPN vs redirect consistency | IPN (server-to-server) treated as authoritative |
| Unknown order ID | Return 404, log event |
| Already paid order | Return 200, no re-processing (idempotent) |

### 5.8 Sensitive Card Information Protection

| Aspect | Implementation |
|--------|---------------|
| Card numbers | Never stored or processed by the system |
| CVV | Never stored or processed |
| Card expiry | Never stored or processed |
| Cardholder name | Never stored or processed |
| Payment page | Hosted by SSLCOMMERZ; customer enters card details on SSLCOMMERZ page |
| System access to card data | None — system receives only payment result |

---

## 6. Sequence Diagrams

### 6.1 Payment Initiation

```mermaid
sequenceDiagram
    participant C as Customer
    participant N as Next.js Frontend
    participant E as Express Backend
    participant M as MongoDB
    participant S as SSLCOMMERZ Sandbox

    C->>N: Confirm order, click Pay
    N->>E: POST /api/payments/initiate + JWT + orderId
    E->>E: Verify JWT, check order ownership
    E->>M: Read order, verify payment=pending
    E->>S: Create SSLCOMMERZ test-mode session (amount, currency, orderId)
    S-->>E: Return sessionId + checkoutUrl
    E-->>N: Return checkoutUrl + sessionId
    N-->>C: Redirect to SSLCOMMERZ hosted checkout
```

### 6.2 Successful Payment

```mermaid
sequenceDiagram
    participant C as Customer
    participant S as SSLCOMMERZ Sandbox
    participant E as Express Backend
    participant M as MongoDB
    participant N as Next.js Frontend

    C->>S: Enter test payment details, submit
    S->>E: Webhook + IPN (payment success)
    E->>E: Verify SSLCOMMERZ signature
    E->>S: Call Transaction Validation API
    S-->>E: Validation result (valid + amount match)
    E->>M: Update order payment=paid
    E->>M: Atomic stock deduction (base, sauce, cheese, vegetables)
    E-->>S: Return 200
    S-->>C: Redirect to success page
    C->>N: Browser redirects to system success page
    N->>E: GET /api/orders/:id + JWT
    E->>M: Read order (payment=paid)
    E-->>N: Return order with payment=paid
    N-->>C: Display order confirmation
```

### 6.3 Failed Payment

```mermaid
sequenceDiagram
    participant C as Customer
    participant S as SSLCOMMERZ Sandbox
    participant E as Express Backend
    participant M as MongoDB
    participant N as Next.js Frontend

    C->>S: Enter payment details, submit
    S->>E: Webhook (payment failed/cancelled)
    E->>E: Verify SSLCOMMERZ signature
    E->>E: Payment status = failed
    E->>M: Update order payment=failed
    E-->>S: Return 200
    S-->>C: Redirect to failure page
    C->>N: Browser redirects to system failure page
    N->>E: GET /api/orders/:id + JWT
    E->>M: Read order (payment=failed)
    E-->>N: Return order with payment=failed
    N-->>C: Display payment failure + retry option
```

### 6.4 Duplicate Callback Handling

```mermaid
sequenceDiagram
    participant S as SSLCOMMERZ Sandbox
    participant E as Express Backend
    participant M as MongoDB

    S->>E: Webhook #1 (payment success)
    E->>E: Verify signature, check validation_status=pending
    E->>M: Mark order payment=paid, deduct stock
    E->>M: Set validation_status=verified
    E-->>S: Return 200
    
    S->>E: Webhook #2 (duplicate, same sslcommerz_order_id)
    E->>E: Verify signature
    E->>E: Check validation_status=already verified
    E-->>S: Return 200 (no re-processing, no re-deduction)
```

### 6.5 Transaction Validation

```mermaid
sequenceDiagram
    participant E as Express Backend
    participant S as SSLCOMMERZ Sandbox
    participant M as MongoDB

    E->>S: GET /api/v3/validate?tran_id=...&val_id=...&amount=...&store_id=...
    S-->>E: Return validation result (status=VALID, amount, currency)
    E->>E: Compare amount with order total
    E->>E: Compare currency with order currency
    E->>E: Compare transaction ID with SSLCOMMERZ session
    E->>M: Update validation_status=verified
    E->>M: Update order payment=paid
```

---

## 7. Testing Strategy

### 7.1 Sandbox Testing Scenarios

| Scenario | Steps | Expected Outcome |
|----------|-------|------------------|
| Successful payment | Create order → Initiate SSLCOMMERZ → Complete test payment → Receive webhook | Order payment=`paid`, stock deducted, order status=`Order Received`, user sees confirmation |
| Failed payment (invalid signature) | Create order → Initiate SSLCOMMERZ → Tamper with callback signature | Order payment=`pending`, no stock deduction, error logged |
| Failed payment (amount mismatch) | Create order for $10 → SSLCOMMERZ reports $15 | Order payment=`failed`, no stock deduction, error logged |
| Cancelled payment | Customer clicks cancel on SSLCOMMERZ page | Order payment=`pending`, no stock deduction, retry option shown |
| Duplicate callback | Send same webhook twice | First webhook processes payment; second returns 200 without re-processing |
| Invalid order ID | Send webhook for unknown order ID | Return 404, log event, no state change |
| Delayed webhook | User returns to dashboard before webhook arrives | Order shows `pending` until webhook processed, then updates to `paid` |
| Gateway timeout | SSLCOMMERZ does not respond | Order remains `pending`, user can retry payment |
| Stock insufficient at deduction | Payment succeeds but stock insufficient | Transaction rolls back, inconsistency flagged for admin reconciliation |

### 7.2 Test Credentials

| Item | Value |
|------|-------|
| SSLCOMMERZ Store ID | Provided via environment variable (`SSLCOMMERZ_STORE_ID`) |
| SSLCOMMERZ Key | Provided via environment variable (`SSLCOMMERZ_KEY`) |
| SSLCOMMERZ Password | Provided via environment variable (`SSLCOMMERZ_PASSWORD`) |
| Environment | Sandbox/Test Mode |
| Card numbers | Use SSLCOMMERZ test card numbers (provided by SSLCOMMERZ documentation) |

### 7.3 Test Data

| Field | Test Value |
|-------|------------|
| Order amount | 12.49 |
| Currency | BDT (or client-specified) |
| Transaction ID | TRX_<random> |
| SSLCOMMERZ order ID | sslcz_<random> |

---

## 8. Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `SSLCOMMERZ_STORE_ID` | SSLCOMMERZ test-mode store ID | `teststore` |
| `SSLCOMMERZ_KEY` | SSLCOMMERZ test-mode key | `test_key` |
| `SSLCOMMERZ_PASSWORD` | SSLCOMMERZ test-mode password | `test_password` |
| `SSLCOMMERZ_STORE_ID` | SSLCOMMERZ store ID for validation API | `teststore` |
| `NODE_ENV` | Environment | `production`/`development` |
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/pizzadb` |

**Security rule:** All SSLCOMMERZ credentials stored in environment variables. Never committed to source control. Use `.env.example` files for templates.

---

## 9. Audit and Vulnerability Assessment

### 9.1 Payment Vulnerability Assessment

| Vulnerability | Risk Level | Mitigation |
|---------------|------------|------------|
| Forged callback | High | Signature verification + Transaction Validation API |
| Replay attack | Medium | Idempotent webhook handling, unique `sslcommerz_order_id` |
| Amount tampering | High | Amount verification against order total |
| Currency tampering | Medium | Currency verification against order currency |
| Order ID tampering | High | Order ownership verification + order ID matching |
| Duplicate payment | Medium | Idempotent webhook handling, `validation_status` check |
| Stock overselling | High | Atomic MongoDB transaction for stock deduction |
| Payment-inventory inconsistency | Medium | Flagged for admin reconciliation |
| Man-in-the-middle | Low | HTTPS for all communication |
| Card data theft | Low | SSLCOMMERZ hosted checkout, system never sees card data |

### 9.2 Residual Risks

| Risk | Description | Mitigation Status |
|------|-------------|-------------------|
| SSLCOMMERZ sandbox limitations | Test mode may not reflect all production error scenarios | Accepted (test mode only scope) |
| Webhook delay | Webhook may arrive after user returns to dashboard | Mitigated (user polls order status) |
| Concurrent payments | Multiple users ordering same low-stock item | Mitigated (atomic transactions) |
| Admin error in stock update | Manual stock update could create inconsistency | Mitigated (audit trail, reconciliation) |

---
