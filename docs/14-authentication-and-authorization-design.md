# Authentication & Authorization Architecture
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Authentication & Application Security Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md, docs/10-folder-architecture.md, docs/11-database-schema-design.md, docs/12-database-relationships-and-er-diagram.md, docs/13-rest-api-design.md

---

## Table of Contents

- [1. Authentication Architecture Overview](#1-authentication-architecture-overview)
- [2. Better Auth Integration](#2-better-auth-integration)
- [3. JWT and JWKS Flow](#3-jwt-and-jwks-flow)
- [4. Registration and Login Workflows](#4-registration-and-login-workflows)
- [5. Role-Based Access Control](#5-role-based-access-control)
- [6. Admin Security](#6-admin-security)
- [7. Security Considerations](#7-security-considerations)
- [8. Authentication Flow Diagrams](#8-authentication-flow-diagrams)
- [9. Environment Variable Requirements](#9-environment-variable-requirements)
- [10. Audit and Vulnerability Assessment](#10-audit-and-vulnerability-assessment)
- [11. Ambiguities and Open Questions](#11-ambiguities-and-open-questions)

---

## 1. Authentication Architecture Overview

### 1.1 Core Principle

**Better Auth is the sole authentication system.** The application does not implement any custom authentication logic, does not manually hash passwords, and does not issue its own JWTs. Authentication, session management, and token issuance are handled entirely by Better Auth configured within the Next.js App Router application.

The Express.js backend is **authentication-agnostic** — it does not import Better Auth, does not manage sessions, and does not issue tokens. It only verifies JWTs issued by Better Auth using the Better Auth JWKS (JSON Web Key Set) endpoint.

### 1.2 Architecture Diagram

```mermaid
flowchart TD
    subgraph Client[Client Browser]
        UI[Next.js App Router UI]
        BAC[Better Auth Client]
        SOC[Socket.IO Client]
    end

    subgraph NextAuthApp[Next.js Application - Better Auth]
        BAS[Better Auth Server]
        JWT[JWT Plugin - Token Issuance]
        SESS[Server-Side Session Mgmt]
        EMAIL[Email Service - Nodemailer]
        MON[MongoDB - User Data]
    end

    subgraph Express[Express.js Backend]
        MW[JWT Verification Middleware]
        JWKSV[JWKS Endpoint Consumer]
        RM[Role-Based Authorization]
        API[REST API Endpoints]
    end

    UI --> BAC
    BAC --> BAS
    BAS --> JWT
    JWT -->|JWT (role claim)| MW
    BAS --> SESS
    SESS --> MON
    BAS --> EMAIL
    MW --> JWKSV
    JWKSV -->|Verify signature| BAS
    MW --> RM
    RM --> API
```

### 1.3 Authentication Boundary

| Concern | Owner | Implementation |
|---------|-------|---------------|
| User registration | Better Auth (Next.js) | `signUp` with email + password |
| Email verification | Better Auth (Next.js) | Verification token via email |
| User login | Better Auth (Next.js) | `signIn` with email + password |
| Session management | Better Auth (Next.js) | Server-side sessions in MongoDB |
| JWT issuance | Better Auth JWT Plugin (Next.js) | JWT with `sub`, `role`, `email`, `iat`, `exp` |
| JWT verification | Express Backend | JWKS public key verification |
| Role-based authorization | Express middleware | `USER` / `ADMIN` claims from JWT |
| Password hashing | Better Auth (internal) | bcrypt/argon2 (Better Auth internal) |
| Admin account provisioning | Application (Express) | Separate admin provisioning path |

---

## 2. Better Auth Integration

### 2.1 Better Auth Server Configuration (Next.js)

Better Auth is configured within the Next.js App Router application. It is **not** used in the Express backend.

| Configuration Item | Setting | Source |
|-------------------|---------|--------|
| Database adapter | MongoDB (Mongoose) | `DATABASE_URL` environment variable |
| Secret | Server-side signing key | `BETTER_AUTH_SECRET` environment variable |
| Base URL | Application URL | `BETTER_AUTH_URL` environment variable |
| JWT Plugin | Enabled | Issues JWTs for Express backend |
| Email sender | Nodemailer | SMTP configuration |
| Session cookie | httpOnly, secure, sameSite | Better Auth default |

### 2.2 Better Auth Catch-All API Route

The only Next.js API route used in the application is:

```
POST/GET/PUT/DELETE /api/auth/[...better-auth]
```

This single catch-all route handles all Better Auth endpoints:
- `POST /api/auth/sign-up` — User registration
- `POST /api/auth/sign-in` — User login
- `GET /api/auth/verify-email` — Email verification
- `POST /api/auth/forgot-password` — Password reset request
- `POST /api/auth/reset-password` — Password reset confirmation
- `POST /api/auth/sign-out` — Logout
- `GET /api/auth/session` — Session retrieval
- `GET /api/auth/.well-known/jwks.json` — JWKS public keys

**Security rule:** No other Next.js API routes are created. All business API logic resides in the separate Express.js backend.

### 2.3 Better Auth Client Setup

The Next.js frontend uses the Better Auth client for:

| Client Function | Purpose |
|-----------------|---------|
| `signUp(email, password)` | Register new user |
| `signIn(email, password)` | Authenticate user |
| `signOut()` | Logout and invalidate session |
| `useSession()` | React hook for session state |
| `sendVerificationEmail()` | Resend verification email |
| `sendResetPassword()` | Request password reset |

### 2.4 Session Management

| Aspect | Implementation |
|--------|---------------|
| Session storage | MongoDB (Better Auth internal) |
| Session cookie | httpOnly, secure, sameSite=strict |
| Session expiration | Configurable via Better Auth |
| Session renewal | Automatic on authenticated requests |
| Session invalidation | On logout or explicit revocation |

### 2.5 Server-Side Session Retrieval

Next.js server components and API routes can retrieve the session via:

```
import { getServerSession } from "better-auth/server"
const session = await getServerSession()
```

This returns the authenticated user's session including `user.id`, `user.email`, `user.role`, and `user.isVerified`.

### 2.6 MongoDB Integration

Better Auth stores authentication data in MongoDB collections:

| Collection | Purpose | Managed By |
|------------|---------|------------|
| `users` | User accounts (email, password hash, role, verification) | Better Auth |
| `sessions` | Active sessions | Better Auth |
| `verifications` | Email verification and reset tokens | Better Auth |
| `accounts` | OAuth account linking (future) | Better Auth |

**Security rule:** The application never directly queries or modifies Better Auth collections except to read `users._id` as a reference for application-owned data.

### 2.7 Environment Variables Required (Next.js)

| Variable | Purpose | Required |
|----------|---------|----------|
| `BETTER_AUTH_SECRET` | Secret for signing Better Auth tokens | Yes |
| `BETTER_AUTH_URL` | Base URL of the Next.js application | Yes |
| `DATABASE_URL` | MongoDB connection string | Yes |
| `SMTP_HOST` | Email SMTP host | Yes |
| `SMTP_PORT` | Email SMTP port | Yes |
| `SMTP_USER` | Email SMTP username | Yes |
| `SMTP_PASS` | Email SMTP password | Yes |
| `SMTP_FROM` | Email from address | Yes |

---

## 3. JWT and JWKS Flow

### 3.1 Better Auth JWT Plugin Configuration

The Better Auth JWT Plugin is configured in Next.js to issue JWTs containing:

| Claim | Value | Description |
|-------|-------|-------------|
| `sub` | User ID (MongoDB `_id`) | Subject identifier |
| `role` | `USER` or `ADMIN` | User role claim |
| `email` | User email address | User email |
| `iat` | Issued-at timestamp | Token issuance time |
| `exp` | Expiration timestamp | Token expiration time |

### 3.2 JWT Issuance Flow

1. User authenticates via Better Auth `signIn`
2. Better Auth validates credentials against MongoDB
3. Better Auth creates a server-side session
4. Better Auth JWT Plugin generates a signed JWT
5. JWT is returned to the Next.js frontend alongside the session cookie

### 3.3 JWT Retrieval by Frontend

The Next.js frontend obtains the JWT via:

```javascript
const session = await getServerSession()
// or client-side via Better Auth client
const { data: session } = await authClient.getSession()
```

The JWT is included in the session object and sent by the frontend to the Express backend in the `Authorization: Bearer <token>` header.

### 3.4 Sending JWT to Express

| Aspect | Implementation |
|--------|---------------|
| Header | `Authorization: Bearer <jwt>` |
| Transport | HTTPS only |
| Storage | httpOnly cookie (session) + JWT in memory |
| Transmission | Every protected API request to Express |

### 3.5 JWKS Endpoint

Better Auth exposes a JWKS endpoint at:

```
GET /api/auth/.well-known/jwks.json
```

This endpoint returns the public keys used to verify JWT signatures. The Express backend fetches and caches these keys.

### 3.6 JWT Signature Verification in Express

The Express backend verification process:

1. Extract JWT from `Authorization: Bearer <token>` header
2. Fetch JWKS public keys from Better Auth endpoint (cached)
3. Match JWT `kid` (key ID) to JWKS public key
4. Verify JWT signature using the public key (using `jose` library)
5. Validate `exp` (expiration), `iss` (issuer), and `aud` (audience) claims
6. Extract `sub` and `role` for authorization decisions

### 3.7 Claims Validation

| Claim | Validation | Purpose |
|-------|-----------|---------|
| `sub` | Present, valid ObjectId format | Identify the user |
| `role` | `USER` or `ADMIN` | Role-based authorization |
| `email` | Present, valid email format | User identification |
| `iat` | Present, not in future | Token issuance time |
| `exp` | Present, not expired | Token expiration |
| `iss` | Matches Better Auth issuer | Issuer verification |
| `aud` | Matches expected audience | Audience verification |

### 3.8 Token Expiration and Renewal

| Aspect | Strategy |
|--------|----------|
| JWT expiration | Short-lived (e.g., 15 minutes) |
| Session expiration | Longer-lived (e.g., 7 days) |
| Token renewal | Client re-authenticates via Better Auth session |
| Refresh token | Better Auth handles session refresh internally |
| Logout | Better Auth invalidates server-side session |

**Note:** JWTs are stateless and cannot be revoked before expiration. Short expiration times limit the risk window. Express relies on JWT expiration; it does not maintain a session blocklist.

---

## 4. Registration and Login Workflows

### 4.1 Customer Registration

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant S as SMTP/Email

    U->>N: Enter email + password
    N->>B: Better Auth signUp(email, password)
    B->>M: Check email uniqueness
    M-->>B: Email available
    B->>M: Create user (role=USER, isVerified=false)
    B->>S: Send verification email
    B-->>N: Return 201 (verification pending)
    N-->>U: Redirect to login with verification notice
```

**Rules:**
- Registration always creates `role = USER`
- No mechanism for registrant to specify `role: ADMIN`
- Password hashing managed by Better Auth internally
- Account cannot authenticate until email verified

### 4.2 Email Verification

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB

    U->>N: Click verification link in email
    N->>B: Better Auth verify-email(token)
    B->>M: Validate token and expiry
    B->>M: Mark user.isVerified = true
    B->>B: Invalidate verification token (single-use)
    B-->>N: Return 200 (verified)
    N-->>U: Redirect to login page
```

**Rules:**
- Verification tokens are single-use and time-bound
- Expired tokens rejected; resend option available
- Already-verified users redirected to login

### 4.3 User Login

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB

    U->>N: Enter email + password
    N->>B: Better Auth signIn(email, password)
    B->>M: Validate credentials
    B->>B: Check isVerified
    B->>B: Create server-side session
    B->>B: JWT Plugin issues JWT (sub, role=USER, email, iat, exp)
    B-->>N: Return session + JWT
    N->>N: Store session cookie
    N-->>U: Redirect to dashboard
```

**Rules:**
- Login requires email verification
- Invalid credentials return generic 401 (no enumeration)
- Rate limiting applied to login attempts

### 4.4 Logout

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
    N-->>U: Redirect to login
```

**Rules:**
- Better Auth invalidates the server-side session
- JWT remains valid until `exp` (short expiration recommended)
- Express relies on JWT expiration; no session blocklist

### 4.5 Session Handling

| Scenario | Behavior |
|----------|----------|
| Active session | User authenticated; JWT available for API requests |
| Expired session | User redirected to login; new authentication required |
| Expired JWT | Express returns 401; client re-authenticates via Better Auth |
| Concurrent sessions | Multiple active sessions permitted (unless client requires single-session) |

### 4.6 Forgot Password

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
    B->>S: Send reset email with time-bound token
    B-->>N: Return 200 (generic - no enumeration)
    N-->>U: Check email for reset link
    U->>N: Click reset link, enter new password
    N->>B: Better Auth resetPassword(token, newPassword)
    B->>M: Validate token, update password hash
    B->>B: Invalidate reset token (single-use)
    B-->>N: Return 200
    N-->>U: Redirect to login
```

**Rules:**
- Reset tokens are single-use and time-bound
- Unregistered email returns generic success (no enumeration)
- Password hashing managed by Better Auth internally

### 4.7 Password Reset

Same flow as forgot password completion. The reset link contains a time-bound token validated by Better Auth.

### 4.8 Expired Session Handling

| Scenario | System Response |
|----------|-----------------|
| Session expired | User redirected to login; new authentication required |
| JWT expired | Express returns 401; client re-authenticates via Better Auth |
| Verification link expired | User offered resend verification option |
| Reset link expired | User offered new reset link request |

---

## 5. Role-Based Access Control

### 5.1 Role Definitions

| Role | Description | JWT Claim Value |
|------|-------------|-----------------|
| **USER** | Registered customer: browse, customize, order, pay, track own orders | `USER` |
| **ADMIN** | Authorized administrator: manage inventory, stock, thresholds, order statuses | `ADMIN` |

### 5.2 Role Assignment

| Scenario | Role | Mechanism |
|----------|------|-----------|
| Public registration | `USER` | Better Auth signUp always sets `USER` |
| Email verification | No change | User remains `USER` |
| Admin seed/provisioning | `ADMIN` | Secure admin provisioning (seed or existing admin) |
| Password reset | No change | Role unchanged |

### 5.3 Role Immutability

- The `role` field is set at account creation and is immutable via user-facing endpoints
- Admin role assignment only through server-side provisioning
- Better Auth stores role in user record; JWT Plugin includes it in JWT

### 5.4 Protected Routes

#### 5.4.1 Public Routes (No Authentication)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/verify-email` | GET | Email verification |
| `/api/auth/login` | POST | User login |
| `/api/auth/admin/login` | POST | Admin login |
| `/api/auth/forgot-password` | POST | Password reset request |
| `/api/auth/reset-password` | POST | Password reset confirmation |
| `/api/payments/webhook` | POST | SSLCOMMERZ callback (signature-verified) |
| `/api/payments/ipn` | POST | SSLCOMMERZ IPN (signature-verified) |

#### 5.4.2 User Routes (JWT: role = USER)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/logout` | POST | Logout |
| `/api/users/me` | GET/PUT | View/update own profile |
| `/api/users/me/password` | PUT | Change own password |
| `/api/pizza/varieties` | GET | Browse pizza varieties |
| `/api/inventory/bases` | GET | View base options |
| `/api/inventory/sauces` | GET | View sauce options |
| `/api/inventory/cheeses` | GET | View cheese options |
| `/api/inventory/vegetables` | GET | View vegetable options |
| `/api/orders` | POST/GET | Place/view own orders |
| `/api/orders/:id` | GET | Track own order |
| `/api/payments/initiate` | POST | Initiate payment |

#### 5.4.3 Admin Routes (JWT: role = ADMIN)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/admin/logout` | POST | Admin logout |
| `/api/admin/dashboard` | GET | Admin dashboard |
| `/api/admin/inventory` | GET | View all inventory |
| `/api/admin/inventory/:id/stock` | PUT | Manual stock update |
| `/api/admin/inventory/:id/threshold` | PUT | Configure threshold |
| `/api/admin/orders` | GET | View all orders |
| `/api/admin/orders/:id` | GET | View specific order |
| `/api/admin/orders/:id/status` | PUT | Update order status |
| `/api/admin/accounts` | POST/GET | Provision/list admin accounts |
| `/api/admin/audit-logs` | GET | View audit logs |

### 5.5 Resource Ownership Checks

| Resource | Ownership Field | Rule |
|----------|----------------|------|
| User profile | `user.id` | Only JWT `sub` may access |
| Order | `order.user_id` | Only order owner may view/track |
| Order status | `order.user_id` | Admin may update any order |
| Inventory | N/A | Admin may manage all inventory |

**Enforcement:** Express middleware verifies `order.user_id === JWT.sub` for user-owned resources before granting access.

---

## 6. Admin Security

### 6.1 No Public Admin Registration

**Hard security guarantee:** Public registration (`POST /api/auth/register`) always creates accounts with `role = USER`. There is no input field, query parameter, or request body mechanism that allows a registrant to specify `role: ADMIN`.

Admin role assignment is possible **only** through:
1. Database seed during initial deployment
2. Provisioning by an existing authenticated admin via `POST /api/admin/accounts`

### 6.2 Secure Admin Account Provisioning

| Method | Description | When Used |
|--------|-------------|-----------|
| Database Seed | First admin created via secure DB migration during deployment | Initial bootstrap |
| Admin Provisioning | Existing admin provisions new admin via `POST /api/admin/accounts` | After first admin exists |
| Setup Wizard (optional) | One-time setup wizard creates first admin | Client preference (must be disabled after first admin) |

**Security rules for admin creation:**
- Admin passwords hashed by Better Auth internally
- Role is immutable after creation
- Every admin creation audited (who, when, which email, which IP)
- New admins receive invitation email with time-bound link to set password
- Plaintext passwords never stored or logged

### 6.3 Default Least-Privilege Access

| Principle | Implementation |
|-----------|---------------|
| Default deny | All endpoints require authentication except explicitly public routes |
| Role-based | `USER` cannot access admin routes; `ADMIN` cannot access user-only routes unless explicitly permitted |
| Resource ownership | Users access only their own orders and profile |
| Admin scope | Admins access all orders and inventory |

### 6.4 Protection Against Privilege Escalation

| Vector | Mitigation |
|--------|-----------|
| Frontend-supplied role | Ignored; role derived solely from verified JWT |
| JWT forgery | Impossible; JWT signed by Better Auth, verified via JWKS |
| Role field modification | Not updatable via user-facing endpoints |
| Admin endpoint access | Rejected with 403 if JWT role ≠ `ADMIN` |
| Session hijacking | httpOnly cookies, short JWT expiration, rate limiting |

### 6.5 Admin Account Management

| Operation | Endpoint | Required Role |
|-----------|----------|---------------|
| Provision new admin | `POST /api/admin/accounts` | ADMIN |
| List admin accounts | `GET /api/admin/accounts` | ADMIN |
| View audit logs | `GET /api/admin/audit-logs` | ADMIN |
| Deactivate admin | Not specified (open question) | ADMIN |

---

## 7. Security Considerations

### 7.1 Password Security

| Aspect | Implementation |
|--------|---------------|
| Hashing algorithm | bcrypt or argon2 (Better Auth internal) |
| Salt | Automatic (Better Auth internal) |
| Plaintext storage | Never |
| Application access | Application never calls bcrypt directly |
| Password in logs | Never logged |
| Password in emails | Never included |

### 7.2 Secure Session Cookies

| Attribute | Value |
|-----------|-------|
| httpOnly | true |
| secure | true (HTTPS only) |
| sameSite | strict |
| Domain | Application domain |
| Path | / |

### 7.3 CSRF Protection

Better Auth handles CSRF protection internally for state-changing operations. SameSite cookie attributes provide additional protection against cross-site request forgery.

### 7.4 XSS Considerations

| Vector | Mitigation |
|--------|-----------|
| JWT in localStorage | Not used; JWT in httpOnly cookie |
| Session cookie theft | Mitigated by httpOnly flag |
| Malicious script execution | Content Security Policy (Next.js) |
| Input sanitization | Application-level input validation |

### 7.5 JWT Validation

| Check | Implementation |
|-------|---------------|
| Signature | Verified via Better Auth JWKS public keys |
| Expiration (`exp`) | Validated by Express middleware |
| Issuer (`iss`) | Validated against Better Auth issuer |
| Audience (`aud`) | Validated against expected audience |
| Key ID (`kid`) | Matched to JWKS public key |

### 7.6 Rate Limiting

| Endpoint Category | Limit | Purpose |
|-------------------|-------|---------|
| Login | 5/min per IP | Prevent brute-force |
| Registration | 5/min per IP | Prevent abuse |
| Forgot password | 3/min per IP | Prevent email flooding |
| Reset password | 3/min per IP | Prevent abuse |
| Order placement | 10/min per user | Prevent order flooding |
| Admin endpoints | 100/min per admin | Reasonable admin usage |
| Payment webhook | 60/min | SSLCOMMERZ callback handling |

### 7.7 Account Enumeration Prevention

| Scenario | Response |
|----------|----------|
| Login with unknown email | Generic 401 "Invalid credentials" |
| Registration with existing email | Generic 409 "Email already in use" |
| Forgot password with unregistered email | Generic 200 "If account exists, reset email sent" |

### 7.8 Secret Management

| Secret | Storage Location | Never In |
|--------|-----------------|----------|
| `BETTER_AUTH_SECRET` | Environment variable | Source code |
| `BETTER_AUTH_URL` | Environment variable | Source code |
| `DATABASE_URL` | Environment variable | Source code |
| `SMTP credentials` | Environment variable | Source code |
| `SSLCOMMERZ keys` | Environment variable | Source code |
| JWT signing keys | Better Auth internal (JWKS public only) | Source code |

### 7.9 Sensitive Information Protection

| Information | Handling |
|-------------|----------|
| Credit card numbers | Never stored or processed |
| CVV | Never stored or processed |
| Plaintext passwords | Never stored |
| JWT secrets | Never exposed to client |
| Error messages | Generic (no system details leaked) |
| Stack traces | Not returned to client |

---

## 8. Authentication Flow Diagrams

### 8.1 Customer Registration

Already documented in Section 4.1 (diagram included above).

### 8.2 Email Verification

Already documented in Section 4.2 (diagram included above).

### 8.3 Login

Already documented in Section 4.3 (diagram included above).

### 8.4 Frontend-to-Express Authenticated Request

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant E as Express Backend
    participant J as Better Auth JWKS
    participant M as MongoDB

    U->>N: Click action (e.g., place order)
    N->>B: Get session + JWT from Better Auth
    B-->>N: Return session + JWT
    N->>E: HTTP request + Authorization: Bearer <JWT>
    E->>J: Fetch public keys (cached)
    J-->>E: Return JWKS public keys
    E->>E: Verify JWT signature + exp + role
    E->>M: Read/write business data
    M-->>E: Return data
    E-->>N: HTTP response (200/201/400/401/403/500)
    N-->>U: Render UI update
```

### 8.5 Admin Authorization

```mermaid
sequenceDiagram
    participant A as Admin
    participant N as Next.js Frontend
    participant B as Better Auth (Next.js)
    participant M as MongoDB
    participant E as Express Backend
    participant J as Better Auth JWKS

    A->>N: Enter admin email + password
    N->>B: Better Auth signIn(email, password)
    B->>M: Validate credentials
    B->>B: Check role = ADMIN
    B->>B: Create server-side session
    B->>B: JWT Plugin issues JWT (sub, role=ADMIN, email, iat, exp)
    B-->>N: Return session + JWT
    N->>E: Admin API request + Authorization: Bearer <JWT>
    E->>J: Verify JWT via JWKS
    E->>E: Check role = ADMIN
    E-->>N: Return authorized admin response
    N-->>A: Display admin dashboard
```

### 8.6 Password Reset

Already documented in Section 4.6 (diagram included above).

---

## 9. Environment Variable Requirements

### Next.js (Frontend + Better Auth)

| Variable | Description | Example |
|----------|-------------|---------|
| `BETTER_AUTH_SECRET` | Secret for signing Better Auth tokens | `your-32-char-secret` |
| `BETTER_AUTH_URL` | Base URL of Next.js application | `https://pizzadelivery.com` |
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/pizzadb` |
| `SMTP_HOST` | Email SMTP host | `smtp.example.com` |
| `SMTP_PORT` | Email SMTP port | `587` |
| `SMTP_USER` | Email SMTP username | `user@example.com` |
| `SMTP_PASS` | Email SMTP password | `********` |
| `SMTP_FROM` | Email from address | `noreply@example.com` |

### Express.js (Backend)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/pizzadb` |
| `JWT_ISSUER` | JWT issuer value | `https://pizzadelivery.com` |
| `JWT_AUDIENCE` | JWT audience value | `pizzadelivery-api` |
| `SSLCOMMERZ_KEY` | SSLCOMMERZ test-mode key | `test_key` |
| `SSLCOMMERZ_PASSWORD` | SSLCOMMERZ test-mode password | `test_password` |
| `SSLCOMMERZ_STORE_ID` | SSLCOMMERZ store ID | `teststore` |
| `NODE_ENV` | Environment | `production`/`development` |

**Security rule:** All secrets stored in environment variables. Never committed to source control. Use `.env.example` files for template, never `.env`.

---

## 10. Audit and Vulnerability Assessment

### 10.1 Authentication Vulnerability Assessment

| Vulnerability | Risk Level | Mitigation |
|---------------|------------|------------|
| Credential stuffing | Medium | Rate limiting on login/register |
| Password spraying | Medium | Rate limiting + account lockout (Better Auth) |
| Session hijacking | Medium | httpOnly cookies, short JWT expiration |
| JWT forgery | Low | JWKS signature verification |
| Privilege escalation | Low | Role from JWT only; frontend-supplied roles ignored |
| Account enumeration | Low | Generic error messages |
| CSRF | Low | SameSite cookies, Better Auth CSRF protection |
| XSS token theft | Low | httpOnly cookies prevent JS access |
| Man-in-the-middle | Low | HTTPS required for all communication |
| Replay attacks | Low | JWT expiration, idempotent webhooks |

### 10.2 Authorization Vulnerability Assessment

| Vulnerability | Risk Level | Mitigation |
|---------------|------------|------------|
| IDOR (Insecure Direct Object Reference) | Medium | Ownership middleware (`order.user_id === JWT.sub`) |
| Privilege escalation | Low | Admin routes require `ADMIN` role claim |
| Mass assignment | Low | Input validation on all endpoints |
| Insufficient logging | Low | All 401/403 events logged |

### 10.3 Residual Risks

| Risk | Description | Mitigation Status |
|------|-------------|-------------------|
| JWT replay before expiration | Short-lived JWTs limit window | Mitigated (short expiration) |
| Better Auth compromise | Single auth system compromise affects all | Accepted (Better Auth is industry standard) |
| Email interception | Verification/reset emails could be intercepted | Accepted (standard email security) |
| Social engineering | Admin credentials could be phished | Accepted (user training required) |

---

## 11. Ambiguities and Open Questions

| # | Item | Impact on Authentication |
|---|------|-------------------------|
| 1 | JWT expiration duration | Not specified; affects session security window |
| 2 | Session duration | Not specified; affects how long users stay logged in |
| 3 | Admin password reset flow | Unclear if admins use same forgot-password flow as users |
| 4 | Account lockout policy | Not specified; affects brute-force protection |
| 5 | Multi-factor authentication | Not specified; not in current requirements |
| 6 | Session revocation list | Not specified; JWTs valid until expiration |
| 7 | Better Auth secret rotation | Not specified; affects key management |
| 8 | Admin deactivation | Not specified; affects admin offboarding |

---

## 12. Validation Checklist

| Check | Status | Evidence |
|-------|--------|----------|
| Better Auth sole auth system | ✅ | Section 1, AUTH-R030 |
| No custom JWT implementation | ✅ | Section 1.3, AUTH-R030 |
| No manual password hashing | ✅ | Section 7.1, AUTH-R031 |
| Public registration never grants ADMIN | ✅ | Section 6.1, AUTH-R035 |
| Express verifies JWT via JWKS | ✅ | Section 3.6, AUTH-R038 |
| Role-based authorization | ✅ | Section 5, AUTH-R029 |
| Resource ownership checks | ✅ | Section 5.5 |
| Password security (bcrypt via Better Auth) | ✅ | Section 7.1 |
| Secure session cookies | ✅ | Section 7.2 |
| Rate limiting | ✅ | Section 7.6 |
| Account enumeration prevention | ✅ | Section 7.7 |
| Secret management | ✅ | Section 7.8 |
| No sensitive card data | ✅ | Section 7.9 |
| Audit trail for admin actions | ✅ | docs/03 Section 7.3 |

---
