# Role-Based Access Control (RBAC) Specification
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md

---

## 1. Overview

This document defines the Role-Based Access Control (RBAC) model for the Pizza Delivery and Inventory Management System. The system enforces strict separation between two constituencies:

- **User (Customer)** — A registered, email-verified customer who can browse, customize, order, pay for, and track their own pizzas.
- **Admin (Administrator)** — An authorized administrator who manages inventory, stock, thresholds, and order statuses through a separate admin access path.

The core security principle is **role isolation**: a public user registration path must never grant administrative privileges, and a customer JWT must never provide access to admin resources. Role claims are carried in the JWT and enforced by authorization middleware on every protected route.

---

## 2. Roles

### 2.1 User (Customer)

A normal customer who can:

| Capability | Description |
|------------|-------------|
| Register and verify email | Create a new account and activate it via email verification link. |
| Login and logout | Authenticate with email/password and receive a JWT with a `user` role claim. |
| Manage their profile | View and update their own account details (name, email, password). |
| Browse pizza varieties | View the list of available pizza varieties on the user dashboard. |
| Customize pizzas | Select one base, one sauce, one cheese, and multiple vegetables. |
| Place orders | Submit a configured pizza order after reviewing the order summary. |
| Make payments | Complete payment through the test-mode payment gateway. |
| View their own order history | See a list of orders they have placed. |
| Track their own orders | View real-time status updates (Order Received → In Kitchen → Sent to Delivery) for their own orders only. |

### 2.2 Admin (Administrator)

An authorized administrator who can:

| Capability | Description |
|------------|-------------|
| Login through a separate admin login | Authenticate via a dedicated admin login path (distinct from user login). |
| View administrative dashboard | Access the admin inventory and order management dashboard. |
| Manage ingredients | View and administer inventory items across the four categories. |
| Manage inventory | View current stock levels across pizza bases, sauces, cheeses, and vegetables. |
| Update stock | Manually increase or decrease stock quantities for any inventory item. |
| View all customer orders | See every order in the system, not just their own. |
| Update order status | Transition an order status forward (Order Received → In Kitchen → Sent to Delivery). |
| Configure inventory thresholds | Set and adjust the configurable low-stock threshold per item or globally. |
| Receive low-stock notifications | Be notified via automated email (node-cron) when inventory falls below threshold. |

---

## 3. Permission Matrix

The matrix below defines access for each role across system resources.  
**Key:** ✅ = Allowed, ❌ = Not Allowed, — = Not Applicable (resource does not exist for this role)

| Resource / Action | User (Customer) | Admin |
|-------------------|:---------------:|:-----:|
| **Authentication** | | |
| Register new account | ✅ | ❌ |
| Verify email | ✅ | ❌ |
| User login (customer) | ✅ | ❌ |
| Admin login | ❌ | ✅ |
| Logout | ✅ | ✅ |
| Forgot password / reset link | ✅ | ❌ |
| **Profile** | | |
| View own profile | ✅ | — |
| Update own profile | ✅ | — |
| Change own password | ✅ | — |
| **Catalog / Pizza** | | |
| Browse pizza varieties | ✅ | — |
| View pizza base options | ✅ | — |
| View sauce options | ✅ | — |
| View cheese options | ✅ | — |
| View vegetable options | ✅ | — |
| Customize pizza (base, sauce, cheese, vegetables) | ✅ | — |
| View order summary before payment | ✅ | — |
| **Inventory** | | |
| View inventory dashboard | ❌ | ✅ |
| View stock levels by category | ❌ | ✅ |
| Manual stock update | ❌ | ✅ |
| Configure low-stock threshold | ❌ | ✅ |
| **Orders** | | |
| Place an order | ✅ | — |
| View own order history | ✅ | ❌ |
| Track own orders (real-time status) | ✅ | — |
| View all customer orders | ❌ | ✅ |
| Update order status | ❌ | ✅ |
| **Payments** | | |
| Initiate payment (test mode) | ✅ | — |
| Payment verification callback | System | System |
| **Notifications** | | |
| Receive own order status updates | ✅ | — |
| Receive low-stock email alerts | ❌ | ✅ |
| **System Administration** | | |
| Manage admin accounts | ❌ | ✅* |
| View system audit logs | ❌ | ✅* |

*\* Admin account management and audit log viewing are reserved for admin operations; specific assignment of admin privileges is governed by Section 7 (Secure Admin Account Creation).*

---

## 4. Route Definitions

### 4.1 Public Routes (Better Auth — Next.js)

Public routes require no authentication. They are accessible to unauthenticated visitors and are handled by Better Auth within the Next.js application.

| Route | Method | Purpose |
|-------|--------|---------|
| `GET /` | GET | Landing / health check |
| `POST /api/auth/register` | POST | User registration via Better Auth signUp (creates unverified account with role USER) |
| `GET /api/auth/verify-email` | GET | Email verification link handler via Better Auth |
| `POST /api/auth/login` | POST | User (customer) login via Better Auth signIn |
| `POST /api/auth/forgot-password` | POST | Request password reset email via Better Auth |
| `POST /api/auth/reset-password` | POST | Set new password via Better Auth reset |
| `GET /api/health` | GET | System health endpoint |

**Security rule:** Public registration via Better Auth signUp always creates an account with role `USER`. There is no input field, query parameter, or request body mechanism that allows a registrant to specify `role: admin`. Admin role assignment is possible only through the secure admin provisioning process described in Section 7.

### 4.2 Authenticated User Routes

Authenticated user routes require a valid JWT issued by Better Auth JWT Plugin with role claim `USER`. The Express backend verifies the JWT using Better Auth JWKS. The user may only access resources they own.

| Route | Method | Purpose | Ownership Rule |
|-------|--------|---------|----------------|
| `POST /api/auth/logout` | POST | Invalidate Better Auth session | Own session |
| `GET /api/users/me` | GET | View own profile | Own user ID (from JWT sub) |
| `PUT /api/users/me` | PUT | Update own profile | Own user ID (from JWT sub) |
| `PUT /api/users/me/password` | PUT | Change own password | Own user ID (from JWT sub) |
| `GET /api/pizza/varieties` | GET | Browse pizza varieties | None (read-only catalog) |
| `GET /api/inventory/bases` | GET | View pizza base options | None (read-only catalog) |
| `GET /api/inventory/sauces` | GET | View sauce options | None (read-only catalog) |
| `GET /api/inventory/cheeses` | GET | View cheese options | None (read-only catalog) |
| `GET /api/inventory/vegetables` | GET | View vegetable options | None (read-only catalog) |
| `POST /api/orders` | POST | Place an order | Own user ID (from JWT sub) |
| `GET /api/orders` | GET | View own order history | Own user ID (from JWT sub) |
| `GET /api/orders/:id` | GET | Track a specific order | Own user ID (from JWT sub) |
| `POST /api/payments/initiate` | POST | Initiate test-mode payment | Own order ID |
| `POST /api/payments/webhook` | POST | Payment gateway callback | System (no JWT; SSLCOMMERZ signature-verified) |

### 4.3 Admin-Only Routes

Admin-only routes require a valid JWT issued by Better Auth JWT Plugin with role claim `ADMIN`. The Express backend verifies the JWT using Better Auth JWKS. Admin login uses Better Auth signIn with role validation.

| Route | Method | Purpose |
|-------|--------|---------|
| `POST /api/auth/admin/logout` | POST | Invalidate Better Auth admin session |
| `GET /api/admin/dashboard` | GET | Admin inventory dashboard |
| `GET /api/admin/inventory` | GET | List all inventory items with stock levels |
| `PUT /api/admin/inventory/:id/stock` | PUT | Manual stock update |
| `PUT /api/admin/inventory/:id/threshold` | PUT | Configure low-stock threshold |
| `GET /api/admin/orders` | GET | View all customer orders |
| `GET /api/admin/orders/:id` | GET | View a specific order (any user) |
| `PUT /api/admin/orders/:id/status` | PUT | Update order status |
| `POST /api/admin/accounts` | POST | Provision a new admin account (secure, see Section 7) |
| `GET /api/admin/accounts` | GET | List admin accounts |
| `GET /api/admin/audit-logs` | GET | View system audit logs |

**Security rule:** Admin routes reject any JWT that does not carry the `ADMIN` role claim, returning `403 Forbidden`. Customer JWTs with `USER` role are never accepted on admin routes. Express backend verifies JWT via Better Auth JWKS before enforcing role-based authorization.

---

## 5. Resource Ownership Rules

Ownership rules ensure users can only act on their own resources, while admins can act on all resources within their domain.

### 5.1 User-Owned Resources

| Resource | Ownership Field | Rule |
|----------|----------------|------|
| User profile | `user.id` | Only the authenticated user (matching JWT subject) may read or update their own profile. |
| Order | `order.user_id` | Only the user who placed the order may view its details or track its status. A user cannot view or track another user's order. |
| Payment initiation | `order.user_id` | Only the order owner may initiate payment for that order. |

### 5.2 Admin-Accessible Resources

| Resource | Admin Rule |
|----------|------------|
| All orders | Admin may view any order regardless of `order.user_id`. |
| Order status | Admin may transition any order status forward through the lifecycle. |
| All inventory | Admin may view, update stock, and configure thresholds for any inventory item. |
| Admin accounts | Admin may provision and list admin accounts (governed by Section 7). |

### 5.3 Enforcement

Authorization middleware enforces ownership at the route handler level:

1. Extract the JWT from the `Authorization: Bearer <token>` header.
2. Validate the JWT signature using Better Auth JWKS public keys.
3. Validate JWT expiration (`exp`), issuer (`iss`), and audience (`aud`) claims.
4. Read the `role` claim (`USER` or `ADMIN`) and `sub` (user ID) from the token payload.
5. For user routes: verify `role == USER` and `resource.owner_id == sub`.
6. For admin routes: verify `role == ADMIN` (ownership check not required for admin-domain resources).
7. On failure, return `401 Unauthorized` (missing/invalid/expired token) or `403 Forbidden` (valid token, insufficient role/ownership).
8. Frontend-supplied user IDs or roles are never trusted; identity and role are derived solely from the verified JWT.

---

## 6. Unauthorized Access Handling

The system handles unauthorized access consistently across all routes:

| Situation | HTTP Status | Response Behavior |
|-----------|-------------|-------------------|
| Missing or malformed `Authorization` header on a protected route | `401 Unauthorized` | JSON error: `{"error": "authentication_required", "message": "A valid JWT is required."}` |
| Expired or invalid JWT signature (JWKS verification fails) | `401 Unauthorized` | JSON error: `{"error": "invalid_token", "message": "Token is expired or invalid."}` |
| USER JWT used on an admin route | `403 Forbidden` | JSON error: `{"error": "insufficient_role", "message": "Admin privileges required."}` |
| User accesses another user's order/profile | `403 Forbidden` | JSON error: `{"error": "forbidden", "message": "You do not own this resource."}` |
| ADMIN accesses a route outside admin domain | `403 Forbidden` | JSON error: `{"error": "insufficient_role", "message": "Access denied."}` |

Additional handling:

- **Failed attempts are logged.** Each 401/403 event is recorded with timestamp, IP address, route, and (when available) the user ID from the verified JWT. Logs are retained for audit and intrusion-detection purposes.
- **No account enumeration.** Authentication error messages are generic (e.g., "Invalid credentials") and do not reveal whether an email address is registered.
- **Rate limiting.** Public auth routes (login, register, forgot-password) are rate-limited to prevent brute-force and enumeration attacks.
- **Token revocation.** On logout, Better Auth invalidates the server-side session. JWTs continue to be valid until their `exp` (short expiration recommended). Express backend relies on JWT expiration and JWKS verification; it does not maintain a session blocklist.

---

## 7. Secure Admin Account Creation

Admin accounts are created through a controlled, auditable process. Public registration can never produce an admin account.

### 7.1 Admin Account Attributes

Each admin account stores:

- Email address (unique)
- Hashed password (managed by Better Auth internally)
- Role: `ADMIN` (immutable, set at creation)
- `created_at` timestamp
- `created_by` reference (the admin who provisioned the account, or `system` for the seed account)
- `is_active` flag

### 7.2 Creation Methods

Admin accounts may be created only by one of the following methods:

**Method A — Database Seed (initial bootstrap)**
- The very first admin account is created via a secure database seed migration run during initial deployment.
- The seed is executed by the deployment engineer with access to production credentials.
- The seed email and a temporary password are communicated out-of-band to the client's security contact.

**Method B — Provisioning by an Existing Admin**
- Once at least one admin account exists, an authenticated admin can provision additional admin accounts via `POST /api/admin/accounts`.
- The requesting admin's identity is recorded in `created_by`.
- The new admin receives an invitation email with a time-bound link to set their password (the system never emails a plaintext password; Better Auth manages password hashing).

**Method C — Secure Setup Wizard (optional)**
- If the client prefers a setup flow, a one-time setup wizard can create the first admin account after deployment. The wizard must be disabled or protected after the first admin exists (open question Q7 in the requirement analysis).

### 7.3 Security Rules for Admin Creation

1. **No self-registration.** There is no public endpoint for admin registration. Better Auth signUp always sets role `USER`. There is no mechanism for a registrant to specify `role: ADMIN`.
2. **Role immutability.** The `role` field is not updatable via user-facing profile endpoints. It can only be set at account creation.
3. **Password hashing.** Admin passwords are hashed by Better Auth internally. The application never calls bcrypt or any hashing algorithm directly. Plaintext passwords are never stored or logged.
4. **Audit trail.** Every admin account creation is logged: who created it, when, which email, and from which IP.
5. **Separation from customer accounts.** Admin accounts live in the same users table (or a linked admin table) but are distinguished solely by the `role: ADMIN` claim. Customer and admin login use Better Auth signIn with role validation.
6. **Invitation-only password setup.** Newly provisioned admins receive a single-use, time-bound invitation token; they must set their own password before first login (managed by Better Auth).

---

## 8. Public Registration Never Grants Admin Privileges

This is a hard security guarantee of the system:

- The Better Auth registration schema (`POST /api/auth/register`) accepts only `email` and `password`. There is no `role`, `isAdmin`, or `adminKey` field.
- Better Auth signUp unconditionally inserts new accounts with `role = USER`.
- Admin role assignment is possible only through the server-side admin provisioning path (Section 7), which requires prior admin authentication or a deployment seed.
- The JWT issued by Better Auth JWT Plugin contains `role: USER`. A client cannot forge an admin JWT because the token is signed by Better Auth and verified by Express using Better Auth JWKS.
- Express authorization middleware rejects any attempt to access admin endpoints with a `USER`-role JWT.
- Frontend-supplied roles are never trusted; role is derived solely from the verified JWT.

This rule is enforced at the application layer, the database layer (default role constraint), and the token-issuance layer (Better Auth JWT Plugin + Express JWKS verification). It is not dependent on frontend validation alone.

---

## 9. JWT Role Claims

Every authentication response issues a JWT via Better Auth JWT Plugin containing these claims:

| Claim | Value (USER) | Value (ADMIN) |
|-------|--------------|---------------|
| `sub` | User ID (MongoDB `_id`) | Admin ID (MongoDB `_id`) |
| `role` | `USER` | `ADMIN` |
| `email` | User email | Admin email |
| `iat` | Issued-at timestamp | Issued-at timestamp |
| `exp` | Expiration timestamp | Expiration timestamp |

The `role` claim is the single source of truth for authorization. Express route middleware inspects `role` (verified via Better Auth JWKS) to decide whether the request proceeds to a user route, an admin route, or is rejected with `403 Forbidden`.

### JWT Verification by Express

The Express backend does not issue JWTs. It verifies JWTs issued by Better Auth JWT Plugin:

1. Express fetches public keys from Better Auth JWKS endpoint.
2. Express validates the JWT signature using the matching public key.
3. Express validates `exp`, `iss`, and `aud` claims.
4. Express extracts `sub` and `role` for authorization decisions.

---

## 10. Assumptions and Open Questions

The following items are not explicitly defined in the client requirements and are documented as assumptions:

1. **Admin table model:** Admin accounts may share a `users` table with a `role` column, or live in a separate `admins` table linked to users. Schema decision pending. Better Auth stores user data in MongoDB.
2. **First admin onboarding:** The exact mechanism for creating the initial admin account (seed migration vs. setup wizard) is unresolved (open question Q7 in requirement analysis).
3. **Admin password reset:** Whether admins use the same forgot-password flow as users or a separate admin reset flow is unspecified (Better Auth manages reset functionality).
4. **Low-stock notification recipients:** Whether low-stock emails go to all admins, a specific email, or a configurable list is unresolved (open question Q9).
5. **Session duration:** JWT expiration times for user and admin sessions are not specified; separate, shorter durations may be appropriate for admin tokens. Better Auth manages session lifecycle.

---
