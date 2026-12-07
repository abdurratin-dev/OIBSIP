# System Workflow Specification
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior System Analyst  
**Date:** 5 December 2026  
**Source Documents:** docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md

---

## Table of Contents

- [1. User Workflows](#1-user-workflows)
- [2. Admin Workflows](#2-admin-workflows)
- [3. Payment Workflow](#3-payment-workflow)
- [4. Inventory Workflow](#4-inventory-workflow)
- [5. Order Status Lifecycle](#5-order-status-lifecycle)
- [6. Assumptions and Open Questions](#6-assumptions-and-open-questions)

---

## 1. User Workflows

This section documents all user-facing workflows. The **User** is a registered, email-verified customer with JWT role claim `user`. Each workflow includes the normal flow, failure flows, and edge cases.

---

### 1.1 User Registration

**Actor:** Unregistered User  
**Related FR:** FR-001  
**Related Route:** `POST /api/auth/register` (Better Auth signUp in Next.js)

#### Normal Flow

```mermaid
flowchart TD
    A[User opens registration page in Next.js] --> B[Better Auth Client: signUp email + password]
    B --> C[Client validates input format]
    C --> D{Input valid?}
    D -->|No| E[Show validation error, remain on page]
    D -->|Yes| F[Better Auth Client submits signUp]
    F --> G[Better Auth Server checks email uniqueness]
    G --> H{Email already registered?}
    H -->|Yes| I[Return 409: email already in use]
    H -->|No| J[Better Auth hashes password internally]
    J --> K[Better Auth creates user record with role=USER, verified=false in MongoDB]
    K --> L[Better Auth triggers verification email FR-028 via Nodemailer]
    L --> M[Better Auth returns 201: registration successful, verification pending]
    M --> N[Next.js redirects to login page with verification notice]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Invalid email format | 400 Bad Request with field-level validation error |
| Password below minimum length | 400 Bad Request with field-level validation error |
| Email already registered | 409 Conflict: "Email already in use" (generic, no enumeration) |
| Email service down | 500 Internal Server Error; registration still creates unverified account, user notified to retry verification |

#### Edge Cases

- **Rapid double-submission:** Client disables the submit button after first click; Better Auth enforces unique email constraint at the database level.
- **Unverified user attempts registration again with same email:** Returns 409 (email already in use); user is directed to resend verification or login.
- **Public registration never grants ADMIN:** Better Auth signUp always creates accounts with role `USER`; no mechanism exists to specify `role: ADMIN` during registration.

---

### 1.2 Email Verification

**Actor:** Registered, Unverified User  
**Related FR:** FR-002  
**Related Route:** `GET /api/auth/verify-email` (Better Auth in Next.js)

#### Normal Flow

```mermaid
flowchart TD
    A[User clicks verification link in email] --> B[Browser navigates to Better Auth verify-email endpoint in Next.js]
    B --> C[Better Auth Server validates token format and expiry]
    C --> D{Token valid and unexpired?}
    D -->|No| E[Return 400: invalid or expired verification link]
    D -->|Yes| F[Better Auth marks user.verified = true in MongoDB]
    F --> G[Better Auth invalidates the verification token single-use]
    G --> H[Better Auth returns 200: email verified successfully]
    H --> I[User redirected to login page]
    I --> J[User logs in FR-003 via Better Auth signIn]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Token expired | 400 Bad Request: verification link expired; offer resend |
| Token tampered / invalid signature | 400 Bad Request: invalid verification link |
| Token already used | 400 Bad Request: verification link already used |
| User already verified | 200 OK: account already verified; redirect to login |

#### Edge Cases

- **Resend verification:** An unverified user can request a new verification email via Better Auth; a fresh time-bound token is generated and the previous token is invalidated.
- **Verification link clicked after login:** If already logged in and verified, the system redirects to the dashboard with an informational message.

---

### 1.3 User Login

**Actor:** Registered, Verified User  
**Related FR:** FR-003  
**Related Route:** `POST /api/auth/login` (Better Auth signIn in Next.js)

#### Normal Flow

```mermaid
flowchart TD
    A[User opens login page in Next.js] --> B[Better Auth Client: signIn email + password]
    B --> C[Better Auth Server validates credentials against MongoDB]
    C --> D{Credentials valid?}
    D -->|No| F[Return 401: invalid credentials]
    D -->|Yes| G[Better Auth checks user.verified]
    G -->|No| H[Return 403: email verification required]
    G -->|Yes| I[Better Auth creates server-side session]
    I --> J[Better Auth JWT Plugin issues JWT with role=USER]
    J --> K[Next.js stores session cookie]
    K --> L[Next.js redirects to dashboard]
    L --> M[Client presents JWT to Express backend on API requests]
    M --> N[Express verifies JWT via Better Auth JWKS]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Wrong password | 401 Unauthorized: "Invalid credentials" (generic) |
| Unknown email | 401 Unauthorized: "Invalid credentials" (generic — no enumeration) |
| Unverified account | 403 Forbidden: email verification required |
| Rate limit exceeded | 429 Too Many Requests |
| Expired JWT on subsequent request | 401 Unauthorized: token expired |
| JWT verification fails (JWKS) | 401 Unauthorized: invalid token |

#### Edge Cases

- **Already logged in:** If a valid Better Auth session is present, the login page redirects to the dashboard.
- **Concurrent logins:** Multiple active Better Auth sessions per user are permitted unless the client later requires single-session enforcement.
- **Express JWT verification:** Express backend independently verifies every JWT via Better Auth JWKS; frontend-supplied tokens are never trusted without verification.

---

### 1.4 Forgot Password

**Actor:** Registered User  
**Related FR:** FR-004  
**Related Route:** `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` (Better Auth in Next.js)

#### Normal Flow

```mermaid
flowchart TD
    A[User clicks Forgot Password in Next.js] --> B[Better Auth Client: sendResetPassword email]
    B --> C[Better Auth Server checks if email is registered]
    C --> D[Better Auth generates time-bound reset token]
    D --> E[Better Auth sends password-reset email FR-029 via Nodemailer]
    E --> F[Better Auth returns 200: if account exists, reset email sent]
    F --> G[User clicks reset link in email]
    G --> H[Next.js route handler calls Better Auth resetPassword]
    H --> I[Better Auth validates token and expiry]
    I --> J{Token valid and unexpired?}
    J -->|No| K[Return 400: invalid or expired reset link]
    J -->|Yes| L[Better Auth updates password hash internally]
    L --> M[Better Auth invalidates reset token single-use]
    M --> N[Better Auth returns 200: password reset successful]
    N --> O[Next.js redirects to login page]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Unregistered email | 200 OK with generic message (no account enumeration) |
| Expired reset token | 400 Bad Request; user can request a new reset link via Better Auth |
| Tampered reset token | 400 Bad Request: invalid reset link |
| Token already used | 400 Bad Request: reset link already used |

#### Edge Cases

- **No account enumeration:** Whether the email is registered or not, the response is the same generic success message to prevent email harvesting.
- **Reset link after login:** If the user is already logged in and clicks a reset link, Better Auth still allows password change but invalidates all other active sessions for that user (optional enhancement).
- **Password hashing:** Better Auth manages password hashing internally; the application never calls bcrypt directly.

---

### 1.5 Browse Pizza Varieties

**Actor:** Authenticated User  
**Related FR:** FR-005  
**Related Route:** `GET /api/pizza/varieties`

#### Normal Flow

```mermaid
flowchart TD
    A[User opens dashboard] --> B[Client sends GET /api/pizza/varieties with JWT]
    B --> C[Server validates JWT role=user]
    C --> D{Token valid?}
    D -->|No| E[Return 401/403]
    D -->|Yes| F[Server retrieves pizza varieties from inventory]
    F --> G[Server returns 200 with list of varieties]
    G --> H[Client renders pizza varieties on dashboard]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Missing/invalid JWT | 401 Unauthorized |
| Server error retrieving varieties | 500 Internal Server Error |

#### Edge Cases

- **Out-of-stock components:** Whether out-of-stock bases/sauces/cheeses/vegetables are hidden or shown as unavailable is an open client question (Q10 in docs/01). The default assumption is that they are flagged as unavailable but still visible.
- **Empty catalog:** If no varieties are seeded, the dashboard displays an empty state with a message.

---

### 1.6 Custom Pizza Builder

**Actor:** Authenticated User  
**Related FR:** FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013  
**Related Routes:** `GET /api/inventory/bases`, `/api/inventory/sauces`, `/api/inventory/cheeses`, `/api/inventory/vegetables`

#### Normal Flow

```mermaid
flowchart TD
    A[User opens Pizza Builder] --> B[Client fetches bases, sauces, cheeses, vegetables]
    B --> C[Client displays selection UI]
    C --> D[User selects exactly one base]
    D --> E[User selects exactly one sauce]
    E --> F[User selects exactly one cheese]
    F --> G[User selects zero or more vegetables]
    G --> H[Client validates: base+sauce+cheese selected]
    H --> I{Validation passed?}
    I -->|No| J[Show validation error, block proceed]
    I -->|Yes| K[User clicks Continue to Order Summary]
    K --> L[Client navigates to Order Summary FR-014]
```

#### Validation Rules (Client-Side Enforced)

| Selection | Rule |
|-----------|------|
| Pizza base | Exactly one required |
| Sauce | Exactly one required |
| Cheese | Exactly one required |
| Vegetables | Zero or more (multi-select) |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Missing base/sauce/cheese | Client blocks progression; shows "Please select a base, sauce, and cheese" |
| Inventory fetch failure | 500 error; builder shows error state |

#### Edge Cases

- **Deselecting a component:** User can change any selection before proceeding; the order summary updates accordingly.
- **Out-of-stock vegetable:** If flagged unavailable, user cannot select it (server-side validation also rejects).

---

### 1.7 Order Summary

**Actor:** Authenticated User  
**Related FR:** FR-009, FR-014  
**Related Route:** (client-side composition; precedes `POST /api/payments/initiate`)

#### Normal Flow

```mermaid
flowchart TD
    A[User completes pizza customization] --> B[Client computes itemized prices]
    B --> C[Client displays order summary: base, sauce, cheese, vegetables, quantity, total]
    C --> D[User reviews summary]
    D --> E{User confirms?}
    E -->|Yes| F[Client initiates payment FR-019]
    E -->|No| G[User clicks Edit, returns to Pizza Builder]
    G --> H[User modifies selections]
    H --> C
```

#### Order Summary Contents

| Field | Source |
|-------|--------|
| Pizza base | Selected base name + unit price |
| Sauce | Selected sauce name + unit price |
| Cheese | Selected cheese name + unit price |
| Vegetables | List of selected vegetables + unit prices |
| Quantity | Default 1 (configurable per open question Q3) |
| Total | Sum of component prices × quantity |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Price calculation error | Client shows error; blocks payment initiation |
| Inventory changed since selection (stock depleted) | Server validates at payment initiation; returns 409 if component out of stock |

#### Edge Cases

- **Quantity update:** User may adjust quantity; total recalculates in real time.
- **Component removed:** Removing a vegetable updates the itemized list and total immediately.

---

### 1.8 SSLCOMMERZ Checkout

**Actor:** Authenticated User  
**Related FR:** FR-019  
**Related Route:** `POST /api/payments/initiate`

#### Normal Flow

```mermaid
flowchart TD
    A[User confirms order summary] --> B[Client submits POST /api/payments/initiate]
    B --> C[Server creates order record: status=Order Received, payment=pending]
    C --> D[Server creates SSLCOMMERZ test-mode order]
    D --> E[SSLCOMMERZ returns checkout URL/session]
    E --> F[Server returns 200 with checkout URL and order ID]
    F --> G[Client redirects user to SSLCOMMERZ checkout page]
    G --> H[User completes test payment on SSLCOMMERZ]
    H --> I[SSLCOMMERZ redirects back to system with payment response]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| SSLCOMMERZ order creation fails | 500 error; order remains payment=pending; user can retry |
| User cancels checkout | SSLCOMMERZ returns cancel callback; order remains payment=pending |
| Gateway timeout | Server returns 504; order not confirmed; user can retry |
| Invalid SSLCOMMERZ response | 400 error; payment not processed |

#### Edge Cases

- **Test mode only:** All SSLCOMMERZ transactions use test-mode credentials; no real money movement (per client requirement U10 / docs/01).
- **User closes browser during checkout:** Order remains in `payment=pending` state; admin can reconcile via dashboard.

---

### 1.9 Payment Verification

**Actor:** System  
**Related FR:** FR-020  
**Related Route:** `POST /api/payments/webhook`

#### Normal Flow

```mermaid
flowchart TD
    A[SSLCOMMERZ sends payment webhook/callback] --> B[Server receives webhook]
    B --> C[Server verifies SSLCOMMERZ signature]
    C --> D{Signature valid?}
    D -->|No| E[Return 400: invalid signature; log event]
    D -->|Yes| F[Server verifies payment amount matches order total]
    F --> G{Amount matches?}
    G -->|No| H[Return 400: amount mismatch; log event]
    G -->|Yes| I[Server marks order payment=paid]
    I --> J[Server triggers automatic inventory deduction FR-021]
    J --> K[Server returns 200 to SSLCOMMERZ]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Invalid signature | 400; webhook rejected; payment not marked paid |
| Amount mismatch | 400; webhook rejected; potential fraud flagged |
| Webhook received for unknown order | 404; logged |
| Inventory deduction fails after payment | Order marked paid but stock not deducted; flagged for admin reconciliation (see Payment-Inventory Inconsistency risk in docs/01) |

#### Edge Cases

- **Duplicate webhook:** SSLCOMMERZ may send the same webhook twice. Server checks `order.payment` status; if already `paid`, returns 200 without re-deduction (idempotency).
- **Delayed webhook:** If webhook arrives after user returns to dashboard, the order status updates once webhook is processed.

---

### 1.10 Order History

**Actor:** Authenticated User  
**Related FR:** FR-017 (user subset), FR-016  
**Related Route:** `GET /api/orders`

#### Normal Flow

```mermaid
flowchart TD
    A[User opens Order History page] --> B[Client sends GET /api/orders with JWT]
    B --> C[Server validates JWT role=user]
    C --> D[Server queries orders where user_id == JWT.sub]
    D --> E[Server returns 200 with user's orders]
    E --> F[Client renders order history list]
```

#### Order History Display

| Field | Description |
|-------|-------------|
| Order ID | Unique order identifier |
| Date/Time | Order placement timestamp |
| Total Amount | Order total |
| Payment Status | pending / paid / failed |
| Order Status | Order Received / In Kitchen / Sent to Delivery |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Missing/invalid JWT | 401 Unauthorized |
| No orders found | 200 OK with empty array (empty state UI) |

#### Edge Cases

- **User views another user's order:** Server enforces `order.user_id == JWT.sub`; returns 403 Forbidden if mismatch.

---

### 1.11 Real-Time Order Tracking

**Actor:** Authenticated User  
**Related FR:** FR-011, FR-016, FR-027  
**Related Route:** Socket.IO connection (authenticated via JWT)

#### Normal Flow (Socket.IO)

```mermaid
flowchart TD
    A[User opens Order Tracking page] --> B[Client opens Socket.IO connection authenticated with JWT]
    B --> C[Server authenticates Socket.IO connection via JWT]
    C --> D[Server subscribes user to their order updates]
    D --> E[Admin updates order status FR-018]
    E --> F[Server emits status update via Socket.IO to user's room]
    F --> G[Client receives Socket.IO event and updates UI in real time]
    G --> H{User remains on page?}
    H -->|Yes| I[Client remains subscribed to Socket.IO room]
    H -->|No| J[Client disconnects Socket.IO connection]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| User tracks another user's order | 403 Forbidden (ownership violation) |
| Socket.IO connection lost | Client attempts automatic reconnection with built-in fallback |
| Socket.IO authentication fails | Connection rejected; user redirected to login |
| Order not found | 404 Not Found (via fallback API fetch) |

#### Edge Cases

- **Status update while user offline:** When the user returns, the latest status is displayed on page load via fallback API fetch.
- **Socket.IO reconnection:** Socket.IO client automatically attempts reconnection with exponential backoff; upon reconnect, client fetches latest order status from Express backend.
- **Real-time mechanism:** Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md). Socket.IO provides bi-directional communication with built-in HTTP long-polling fallback and automatic reconnection.

---

## 2. Admin Workflows

This section documents all admin-facing workflows. The **Admin** is an authorized administrator with JWT role claim `admin`, authenticated via the separate admin login path.

---

### 2.1 Admin Login

**Actor:** Administrator  
**Related FR:** FR-026  
**Related Route:** `POST /api/auth/admin/login`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin opens admin login page] --> B[Admin enters email and password]
    B --> C[Client submits POST /api/auth/admin/login]
    C --> D[Server validates admin credentials]
    D --> E{Credentials valid?}
    E -->|No| F[Return 401: invalid credentials]
    E -->|Yes| G[Server checks account is_active]
    G -->|No| H[Return 403: account deactivated]
    G -->|Yes| I[Server generates JWT with role=admin]
    I --> J[Server returns 200 with admin JWT]
    J --> K[Client stores JWT and redirects to admin dashboard]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Wrong password | 401 Unauthorized: "Invalid credentials" |
| Unknown admin email | 401 Unauthorized: "Invalid credentials" |
| Deactivated admin account | 403 Forbidden: account deactivated |
| Customer JWT used on admin login | 403 Forbidden: admin privileges required |

#### Edge Cases

- **Customer attempts admin login:** Even with valid customer credentials, the admin login endpoint requires `role: admin`; returns 403.

---

### 2.2 Admin Dashboard Access

**Actor:** Authenticated Admin  
**Related FR:** FR-022  
**Related Route:** `GET /api/admin/dashboard`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin opens admin dashboard] --> B[Client sends GET /api/admin/dashboard with admin JWT]
    B --> C[Server validates JWT role=admin]
    C --> D{Token valid and role=admin?}
    D -->|No| E[Return 401/403]
    D -->|Yes| F[Server retrieves inventory summary and recent orders]
    F --> G[Server returns 200 with dashboard data]
    G --> H[Client renders admin dashboard]
```

#### Dashboard Contents

| Widget | Description |
|--------|-------------|
| Inventory summary | Stock levels across four categories |
| Low-stock alerts | Items at or below threshold |
| Recent orders | Latest orders with status |
| Quick actions | Manual stock update, threshold configuration, order status update |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Customer JWT on admin route | 403 Forbidden |
| Missing JWT | 401 Unauthorized |

---

### 2.3 Inventory Monitoring

**Actor:** Authenticated Admin  
**Related FR:** FR-022, FR-023  
**Related Route:** `GET /api/admin/inventory`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin navigates to Inventory] --> B[Client sends GET /api/admin/inventory]
    B --> C[Server validates admin JWT]
    C --> D[Server retrieves all inventory items across four categories]
    D --> E[Server returns 200 with items grouped by category]
    E --> F[Client renders inventory table with stock levels]
    F --> G[Client flags items at or below low-stock threshold]
```

#### Inventory Categories

1. Pizza bases
2. Sauces
3. Cheeses
4. Vegetables

#### Edge Cases

- **Empty category:** A category with no items displays an empty state with an option to add items (if item management is in scope).
- **Large inventory:** Pagination may be applied if the item count exceeds a threshold.

---

### 2.4 Manual Stock Updates

**Actor:** Authenticated Admin  
**Related FR:** FR-024  
**Related Route:** `PUT /api/admin/inventory/:id/stock`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin selects inventory item] --> B[Admin enters new stock quantity or adjustment]
    B --> C[Client submits PUT /api/admin/inventory/:id/stock]
    C --> D[Server validates admin JWT and item exists]
    D --> E{Valid input?}
    E -->|No| F[Return 400: validation error]
    E -->|Yes| G[Server updates stock quantity]
    G --> H[Server records audit trail: who, when, before, after]
    H --> I[Server returns 200 with updated stock]
    I --> J[Client refreshes inventory view]
    J --> K{New stock <= threshold?}
    K -->|Yes| L[Item flagged as low stock]
    K -->|No| M[Item flagged as normal stock]
```

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Negative stock value | 400: stock cannot be negative |
| Non-existent item ID | 404 Not Found |
| Non-numeric input | 400: invalid quantity |

#### Edge Cases

- **Concurrent manual updates:** Last-write-wins with audit trail; both changes are logged.
- **Stock crosses threshold:** Updating stock above threshold clears the low-stock flag; updating below sets it.

---

### 2.5 Incoming Order Management

**Actor:** Authenticated Admin  
**Related FR:** FR-017  
**Related Route:** `GET /api/admin/orders`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin opens Order Management] --> B[Client sends GET /api/admin/orders]
    B --> C[Server validates admin JWT]
    C --> D[Server retrieves all orders across all users]
    D --> E[Server returns 200 with orders: ID, customer, amount, status]
    E --> F[Client renders order management table]
    F --> G[Admin selects an order to view details or update status]
```

#### Order Management Table Columns

| Column | Description |
|--------|-------------|
| Order ID | Unique identifier |
| Customer | User email or name |
| Total Amount | Order total |
| Payment Status | pending / paid / failed |
| Order Status | Order Received / In Kitchen / Sent to Delivery |
| Created At | Order timestamp |

#### Edge Cases

- **No orders:** Empty state with message "No orders found."
- **Filtering by status:** Optional enhancement; admin may filter orders by current status.

---

### 2.6 Order Status Updates

**Actor:** Authenticated Admin  
**Related FR:** FR-016, FR-018  
**Related Route:** `PUT /api/admin/orders/:id/status`

#### Normal Flow

```mermaid
flowchart TD
    A[Admin selects order from management table] --> B[Admin views order details]
    B --> C[Admin chooses next valid status]
    C --> D[Client submits PUT /api/admin/orders/:id/status]
    D --> E[Server validates admin JWT and order exists]
    E --> F[Server validates transition is forward-only]
    F --> G{Valid transition?}
    G -->|No| H[Return 400: invalid status transition]
    G -->|Yes| I[Server updates order.status and records timestamp + admin ID]
    I --> J[Server returns 200 with updated order]
    J --> K[Server pushes status update to user FR-027]
    K --> L[User dashboard reflects new status]
```

#### Valid Status Transitions

| From | To | Allowed? |
|------|-----|----------|
| Order Received | In Kitchen | ✅ |
| Order Received | Sent to Delivery | ❌ (must go through In Kitchen) |
| In Kitchen | Sent to Delivery | ✅ |
| In Kitchen | Order Received | ❌ (reverse not allowed) |
| Sent to Delivery | any | ❌ (terminal state) |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Invalid transition (e.g., skip or reverse) | 400 Bad Request: invalid status transition |
| Non-existent order | 404 Not Found |
| Customer JWT on admin status route | 403 Forbidden |

#### Edge Cases

- **Duplicate status update:** If admin submits the same status twice, the server returns 200 (idempotent) or 400 (no change) depending on implementation choice.
- **Order already at terminal state:** No further transitions allowed from "Sent to Delivery."

---

### 2.7 Low Stock Notifications

**Actor:** System (node-cron scheduled job)  
**Related FR:** FR-025, FR-030  
**Related Route:** Internal (no direct user route)

#### Normal Flow

```mermaid
flowchart TD
    A[node-cron scheduler triggers at configured interval] --> B[Job retrieves all inventory items]
    B --> C[Job checks each item: stock <= threshold?]
    C --> D{Item below threshold?}
    D -->|No| E[Skip item]
    D -->|Yes| F[Job adds item to low-stock list]
    E --> G{More items?}
    G -->|Yes| C
    G -->|No| H{Low-stock list empty?}
    H -->|Yes| I[Job completes; no emails sent]
    H -->|No| J[Job sends low-stock email to admin recipients FR-030]
    J --> K[Job logs email dispatch]
    K --> L[Job completes]
```

#### Notification Contents

| Field | Description |
|-------|-------------|
| Item name | Inventory item name |
| Category | Pizza bases / Sauces / Cheeses / Vegetables |
| Current stock | Current quantity |
| Threshold | Configured low-stock threshold |
| Timestamp | Time of detection |

#### Failure Flows

| Failure Scenario | System Response |
|------------------|-----------------|
| Email service down | Job logs error; retry on next cron cycle |
| Cron job misfire | Job runs on next scheduled interval |
| No recipients configured | Job logs warning; no email sent (open question Q9) |

#### Edge Cases

- **Repeated notifications:** To avoid email spam, the system should send one low-stock alert per item until stock is replenished above the threshold (deduplication logic).
- **Stock replenished manually:** Admin updates stock above threshold; next cron cycle finds item no longer low-stock.

---

## 3. Payment Workflow

This section details the end-to-end payment flow using SSLCOMMERZ in test mode.

### 3.1 Payment Flow Overview

```mermaid
flowchart TD
    A[User confirms Order Summary] --> B[Order created: status=Order Received, payment=pending]
    B --> C[System creates SSLCOMMERZ test-mode order]
    C --> D[SSLCOMMERZ returns checkout URL]
    D --> E[User redirected to SSLCOMMERZ checkout]
    E --> F{User completes payment?}
    F -->|Yes| G[SSLCOMMERZ sends webhook to system]
    F -->|No| H[User cancels; payment remains pending]
    G --> I[System verifies SSLCOMMERZ signature]
    I --> J{Signature valid?}
    J -->|No| K[Payment rejected; order stays pending]
    J -->|Yes| L[System verifies amount matches order total]
    L --> M{Amount matches?}
    M -->|No| N[Payment rejected; order stays pending]
    M -->|Yes| O[Order marked payment=paid]
    O --> P[Automatic inventory deduction FR-021]
    P --> Q[Order confirmed; tracking enabled FR-016]
```

### 3.2 Step-by-Step Payment Workflow

| Step | Description | Actor | Outcome |
|------|-------------|-------|---------|
| 1. Order creation | System creates an order record with status `Order Received` and payment `pending`. | System | Order record exists |
| 2. SSLCOMMERZ order creation | System calls SSLCOMMERZ test-mode API to create a payment session for the order amount. | System | SSLCOMMERZ session ID and checkout URL |
| 3. Checkout | User is redirected to SSLCOMMERZ test checkout page to complete payment. | User | Payment attempted |
| 4. Payment signature verification | SSLCOMMERZ sends a webhook/callback; system verifies the signature using the SSLCOMMERZ secret key. | System | Signature valid/invalid |
| 5. Successful payment | If signature valid and amount matches, order payment status = `paid`. | System | Order paid |
| 6. Failed payment | If signature invalid, amount mismatch, or user cancels, order payment remains `pending`/`failed`. | System | Order not paid |
| 7. Duplicate payment notification | If SSLCOMMERZ sends duplicate webhook for an already-paid order, system returns 200 without re-deduction (idempotent). | System | No duplicate action |
| 8. Inventory deduction | After successful payment, stock is deducted automatically for base, sauce, cheese, and selected vegetables. | System | Stock levels updated |

### 3.3 Success and Failure Outcomes

| Scenario | Order Payment Status | Order Status | Inventory Action | User Notification |
|----------|---------------------|--------------|------------------|-------------------|
| Payment successful (verified) | `paid` | `Order Received` | Deducted automatically | Order confirmation displayed |
| Payment failed (invalid signature) | `pending`/`failed` | `Order Received` | None | Payment error displayed |
| User cancels checkout | `pending` | `Order Received` | None | Cancellation message |
| Gateway timeout | `pending` | `Order Received` | None | Retry option |
| Duplicate webhook | `paid` (already) | `Order Received` | None (idempotent) | None |

---

## 4. Inventory Workflow

This section explains how inventory changes after successful payment and how low-stock alerts are triggered.

### 4.1 Automatic Stock Deduction After Payment

```mermaid
flowchart TD
    A[Payment verified: order.payment = paid] --> B[System reads order components: base, sauce, cheese, vegetables]
    B --> C[System starts database transaction]
    C --> D[Decrement base stock by 1]
    D --> E[Decrement sauce stock by 1]
    E --> F[Decrement cheese stock by 1]
    F --> G[Decrement each selected vegetable stock by 1 per pizza]
    G --> H{All deductions successful?}
    H -->|No| I[Rollback transaction; flag for admin reconciliation]
    H -->|Yes| J[Commit transaction]
    J --> K[Stock levels updated in inventory]
    K --> L[Check if any item now at or below low-stock threshold]
    L --> M{Any item below threshold?}
    M -->|Yes| N[Item flagged as low stock on dashboard]
    M -->|No| O[No flag; inventory workflow complete]
```

#### Stock Deduction Rules

| Component | Deduction per Pizza |
|-----------|---------------------|
| Pizza base | 1 unit |
| Sauce | 1 unit |
| Cheese | 1 unit |
| Each selected vegetable | 1 unit per vegetable (granularity per open question Q4) |

#### Concurrency Control

- Stock deduction is performed within a **database transaction** to prevent overselling (atomic operation).
- If two users order the same low-stock item concurrently, only the first transaction succeeds; the second is rejected or rolled back.

### 4.2 Low-Stock Alert Triggering

```mermaid
flowchart TD
    A[Stock updated (via payment deduction or manual update)] --> B[System checks: item.stock <= item.threshold?]
    B --> C{Below threshold?}
    C -->|Yes| D[Item flagged as low stock in inventory dashboard]
    D --> E[node-cron scheduled job detects low-stock items at next run]
    E --> F[System sends low-stock email to admin recipients]
    F --> G[Admin receives notification]
    C -->|No| H[Item remains normal stock]
    G --> H
```

#### Trigger Conditions

| Trigger | Description |
|---------|-------------|
| After automatic deduction | Stock checked immediately after payment-driven deduction |
| After manual stock update | Stock checked immediately after admin manual update |
| Scheduled cron job | node-cron runs at configured interval (e.g., hourly) and scans all items |

#### Admin Response to Low-Stock Alert

1. Admin receives low-stock email notification.
2. Admin opens inventory dashboard and sees flagged items.
3. Admin performs manual stock update (restocking) via `PUT /api/admin/inventory/:id/stock`.
4. Stock is increased above threshold; low-stock flag is cleared.
5. Next cron cycle confirms item is no longer low-stock.

---

## 5. Order Status Lifecycle

This section defines the exact client-facing order statuses, valid transitions, and how users receive updates.

### 5.1 Order Statuses (Client-Facing)

| Status | Description |
|--------|-------------|
| **Order Received** | Order placed and payment verified (or pending in test flow). Initial state for all new orders. |
| **In Kitchen** | Admin has acknowledged the order and preparation has begun. |
| **Sent to Delivery** | Order has been dispatched for delivery. Terminal state. |

### 5.2 Valid Transitions

```mermaid
stateDiagram-v2
    [*] --> OrderReceived
    OrderReceived --> InKitchen : Admin updates status
    InKitchen --> SentToDelivery : Admin updates status
    SentToDelivery --> [*] : Terminal
    
    state OrderReceived {
        [*] --> Initial
    }
    state InKitchen {
        [*] --> Preparing
    }
    state SentToDelivery {
        [*] --> Dispatched
    }
```

| Transition | Valid? | Who Can Trigger |
|------------|--------|-----------------|
| Order Received → In Kitchen | ✅ | Admin only |
| Order Received → Sent to Delivery | ❌ | Must pass through In Kitchen |
| In Kitchen → Sent to Delivery | ✅ | Admin only |
| In Kitchen → Order Received | ❌ | Reverse transitions not allowed |
| Sent to Delivery → any | ❌ | Terminal state; no further transitions |

### 5.3 How Users Receive Updates

| Mechanism | Description |
|-----------|-------------|
| Initial status | Set to `Order Received` at order creation (FR-015) |
| Status change | Admin updates via `PUT /api/admin/orders/:id/status` (FR-018) |
| Propagation | System pushes update to user dashboard via Socket.IO (FR-027) |
| User view | Client subscribes via Socket.IO to order updates; fallback API fetch via `GET /api/orders/:id`; sees only their own order status |
| Audit trail | Each transition records admin ID, timestamp, from-status, and to-status |

### 5.4 Status Transition Flow

```mermaid
flowchart TD
    A[Customer places order] --> B[Order status = Order Received]
    B --> C[Admin views order in management dashboard]
    C --> D[Admin transitions to In Kitchen]
    D --> E[System pushes update to customer dashboard]
    E --> F[Customer sees In Kitchen]
    F --> G[Admin transitions to Sent to Delivery]
    G --> H[System pushes update to customer dashboard]
    H --> I[Customer sees Sent to Delivery - terminal]
```

### 5.5 Edge Cases

| Edge Case | Handling |
|-----------|----------|
| Admin attempts invalid transition | 400 Bad Request: invalid status transition |
| User tracks order after terminal state | User sees `Sent to Delivery`; no further updates |
| Order status updated while user offline | Latest status displayed when user next opens tracking |
| Concurrent status updates | Last-write-wins with audit trail; both transitions logged |

---

## 6. Assumptions and Open Questions

The following items are not explicitly defined in the client requirements and are documented for validation:

1. **Real-time mechanism:** Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md). Socket.IO provides bi-directional communication with built-in fallback and automatic reconnection.
2. **Pizza quantity:** Whether users can order multiple quantities of the same pizza is unresolved (open question Q3). Default assumption: quantity = 1.
3. **Stock deduction granularity:** Whether each selected vegetable deducts 1 unit or a portion is unresolved (open question Q4). Default assumption: 1 unit per selected vegetable per pizza.
4. **SSLCOMMERZ credentials:** Test-mode credentials source is unresolved (open question Q6 equivalent in docs/01).
5. **Low-stock notification recipients:** Who receives low-stock emails is unresolved (open question Q9 in docs/01).
6. **Out-of-stock behavior:** Whether unavailable components are hidden or shown as disabled is unresolved (open question Q10 in docs/01).
7. **Order statuses beyond the three:** Whether additional statuses (Cancelled, Delivered, Refunded) are needed is unresolved (open question Q8 in docs/01).
8. **Payment webhook retry:** Whether failed webhooks are retried automatically is unspecified.

---
