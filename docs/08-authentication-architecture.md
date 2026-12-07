# Authentication Architecture — Better Auth Integration
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Full Stack Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md

---

## Table of Contents

- [1. Better Auth Architecture](#1-better-auth-architecture)
- [2. Authentication Workflow](#2-authentication-workflow)
- [3. JWT Integration](#3-jwt-integration)
- [4. JWKS Verification](#4-jwks-verification)
- [5. User and Admin Roles](#5-user-and-admin-roles)
- [6. Session Management](#6-session-management)
- [7. Security Considerations](#7-security-considerations)
- [8. Express Backend Authorization](#8-express-backend-authorization)

---

## 1. Better Auth Architecture

### 1.1 Overview

Better Auth is configured within the **Next.js App Router application** and serves as the single source of truth for user identity, authentication, and session management. The separate **Express.js backend** does not implement its own authentication system; instead, it verifies JWT tokens issued by Better Auth using the Better Auth JWKS (JSON Web Key Set) endpoint.

### 1.2 Component Responsibilities

| Component | Responsibility |
|-----------|---------------|
| **Next.js + Better Auth** | User registration, email verification, login, session management, password reset, JWT issuance via JWT Plugin |
| **Better Auth Client** | Frontend authentication operations (sign-in, sign-up, sign-out, session retrieval) |
| **Better Auth Server** | Server-side session management, token generation, email verification, password reset |
| **Better Auth JWT Plugin** | Generates verifiable JWT tokens that the Express backend can validate |
| **Better Auth JWKS** | Publishes public keys for Express backend to verify JWT signatures |
| **Express.js Backend** | Verifies incoming JWTs via JWKS, enforces role-based authorization, protects API endpoints |
| **MongoDB** | Shared user data store accessed by Better Auth (Next.js) and read by Express (via user ID from JWT) |

### 1.3 Architecture Diagram

```mermaid
flowchart LR
    subgraph NextJS[Next.js App Router - Frontend]
        BAC[Better Auth Client]
        UI[UI Components]
        NA[NextAuth Session]
    end

    subgraph BetterAuth[Better Auth Server - Next.js]
        BAS[Better Auth Server]
        JWT[JWT Plugin]
        EMAIL[Email Verification / Reset]
        SESS[Session Management]
    end

    subgraph Express[Express.js Backend]
        JWKS[JWKS Endpoint]
        MW[JWT Verification Middleware]
        API[REST API Endpoints]
    end

    subgraph DB[(MongoDB)]
        UD[User Data]
    end

    UI --> BAC
    BAC --> BAS
    BAS --> JWT
    JWT -->|JWT with role claim| Express
    BAS --> EMAIL
    BAS --> SESS
    SESS --> UD
    JWT --> JWKS
    Express --> JWKS
    Express --> MW
    MW --> API
    Express --> UD
```

### 1.4 Key Architectural Constraints

1. **Better Auth lives only in Next.js** — The Express backend does not import or use Better Auth directly. It only consumes JWTs and JWKS.
2. **Express backend is separate** — Next.js API Routes are not used as a substitute for the Express backend.
3. **No custom JWT system** — Better Auth JWT Plugin is the sole JWT issuer. No hand-rolled JWT signing in Express.
4. **No manual password hashing** — Better Auth manages password hashing internally. The application never calls bcrypt directly.
5. **Frontend route protection is not backend security** — Next.js middleware protects frontend routes, but Express middleware independently validates every API request.

---

## 2. Authentication Workflow

### 2.1 User Registration

```mermaid
flowchart TD
    A[User opens registration page in Next.js] --> B[Better Auth Client: signUp email + password]
    B --> C[Better Auth Server creates user in MongoDB]
    C --> D[Better Auth sends email verification via Nodemailer]
    D --> E[Better Auth returns session + verification pending]
    E --> F[Next.js redirects to login page]
```

**Rules:**
- Registration always creates a user with role `USER`. There is no mechanism for public registration to specify `role: admin`.
- Email verification is required before the session is considered fully active.
- Password hashing is handled entirely by Better Auth.

### 2.2 Email Verification

```mermaid
flowchart TD
    A[User clicks verification link in email] --> B[Next.js route handler calls Better Auth verifyEmail]
    B --> C[Better Auth validates token and marks user.verified = true]
    C --> D[Better Auth invalidates the verification token single-use]
    D --> E[Next.js redirects to login page]
    E --> F[User logs in via Better Auth signIn]
```

**Rules:**
- Verification tokens are single-use and time-bound (managed by Better Auth).
- Expired or invalid tokens are rejected by Better Auth.
- A resend option is available via Better Auth.

### 2.3 User Login

```mermaid
flowchart TD
    A[User opens login page in Next.js] --> B[Better Auth Client: signIn email + password]
    B --> C[Better Auth Server validates credentials against MongoDB]
    C --> D{Email verified?}
    D -->|No| E[Return error: email verification required]
    D -->|Yes| F[Better Auth creates server-side session]
    F --> G[Better Auth JWT Plugin issues JWT with role claim]
    G --> H[Next.js stores session cookie]
    H --> I[Next.js redirects to dashboard]
```

**Rules:**
- Login requires email verification. Unverified accounts cannot authenticate.
- The JWT contains `sub` (user ID), `role` (`USER` or `ADMIN`), `email`, `iat`, and `exp`.
- Better Auth manages the server-side session cookie.

### 2.4 Admin Login

```mermaid
flowchart TD
    A[Admin opens admin login page in Next.js] --> B[Better Auth Client: signIn email + password]
    B --> C[Better Auth Server validates credentials]
    C --> D{Account exists AND role = ADMIN?}
    D -->|No| E[Return 403: admin privileges required]
    D -->|Yes| F[Better Auth creates server-side session]
    F --> G[Better Auth JWT Plugin issues JWT with role = ADMIN]
    G --> H[Next.js redirects to admin dashboard]
```

**Rules:**
- Admin login uses the same Better Auth signIn flow but validates that the account's role is `ADMIN`.
- Customer credentials cannot authenticate as admin.
- Admin accounts are created only through secure provisioning (seed or existing admin), never via public registration.

### 2.5 Forgot Password / Password Reset

```mermaid
flowchart TD
    A[User requests forgot password] --> B[Better Auth Client: sendResetPassword email]
    B --> C[Better Auth generates time-bound reset token]
    C --> D[Better Auth sends reset email via Nodemailer]
    D --> E[User clicks reset link in email]
    E --> F[Next.js route handler calls Better Auth resetPassword]
    F --> G[Better Auth validates token and updates password hash]
    G --> H[Better Auth invalidates reset token single-use]
    H --> I[Next.js redirects to login page]
```

**Rules:**
- Reset tokens are single-use and time-bound (managed by Better Auth).
- Forgot-password requests for unregistered emails return a generic success message (no account enumeration).
- Password hashing is handled entirely by Better Auth.

### 2.6 Logout

```mermaid
flowchart TD
    A[User clicks logout in Next.js] --> B[Better Auth Client: signOut]
    B --> C[Better Auth Server invalidates server-side session]
    C --> D[Next.js clears session cookie]
    D --> E[Next.js redirects to login page]
```

**Rules:**
- Better Auth invalidates the server-side session.
- The JWT issued by Better Auth JWT Plugin continues to be valid until its `exp` (short expiration recommended).
- Express backend relies on JWT expiration and JWKS verification; it does not maintain a session blocklist.

---

## 3. JWT Integration

### 3.1 JWT Issuance

Better Auth JWT Plugin issues JWTs after successful authentication. The JWT contains:

| Claim | Description |
|-------|-------------|
| `sub` | User ID (MongoDB `_id`) |
| `role` | `USER` or `ADMIN` |
| `email` | User email address |
| `iat` | Issued-at timestamp |
| `exp` | Expiration timestamp |

### 3.2 JWT Consumption by Express Backend

The Express backend does not issue JWTs. It only **verifies** JWTs issued by Better Auth:

1. Client sends JWT in `Authorization: Bearer <token>` header to Express API.
2. Express middleware extracts the JWT.
3. Express fetches the JWKS from the Better Auth JWKS endpoint (Next.js).
4. Express validates the JWT signature using the appropriate public key from JWKS.
5. Express validates `exp`, `iss`, and `aud` claims.
6. Express extracts `sub` and `role` for authorization decisions.

### 3.3 Token Trust Boundary

- **Frontend** receives and stores the Better Auth session cookie and JWT.
- **Frontend** sends the JWT to Express backend on API requests.
- **Express backend** never trusts frontend-supplied user IDs or roles; it derives them solely from the verified JWT.
- **Frontend route protection** (Next.js middleware) is a UX convenience, not a security boundary.

---

## 4. JWKS Verification

### 4.1 JWKS Endpoint

Better Auth exposes a JWKS endpoint (typically at `/.well-known/jwks.json` within the Next.js application). The Express backend:

1. Fetches the JWKS from the Next.js/Better Auth instance.
2. Caches the public keys with appropriate refresh intervals.
3. Matches the JWT's `kid` (key ID) to the corresponding JWKS public key.
4. Verifies the JWT signature using that public key.

### 4.2 Verification Flow

```mermaid
flowchart TD
    A[Client sends request to Express with JWT] --> B[Express middleware extracts JWT]
    B --> C[Express checks local JWKS cache]
    C --> D{JWKS key available?}
    D -->|No| E[Express fetches JWKS from Better Auth Next.js endpoint]
    E --> F[Express caches public key]
    D -->|Yes| F
    F --> G[Express matches JWT kid to JWKS key]
    G --> H[Express verifies JWT signature]
    H --> I{Signature valid?}
    I -->|No| J[Return 401 Unauthorized]
    I -->|Yes| K[Express validates exp, iss, aud claims]
    K --> L{Claims valid?}
    L -->|No| M[Return 401 Unauthorized]
    L -->|Yes| N[Express extracts sub and role from JWT]
    N --> O[Express enforces role-based authorization]
```

### 4.3 JWKS Security

- JWKS endpoint is publicly accessible (it contains only public keys).
- JWTs are signed with Better Auth's private key; only the corresponding public key in JWKS can verify them.
- Express backend caches JWKS keys to avoid network calls on every request, with periodic refresh.

---

## 5. User and Admin Roles

### 5.1 Role Definitions

| Role | Description | JWT Claim Value |
|------|-------------|-----------------|
| **USER** | Registered customer who can browse, customize, order, pay, and track own orders | `USER` |
| **ADMIN** | Authorized administrator who manages inventory, stock, thresholds, and order statuses | `ADMIN` |

### 5.2 Role Assignment

| Scenario | Role Assigned | Mechanism |
|----------|--------------|-----------|
| Public registration | `USER` | Better Auth signUp always sets `role: USER` |
| Email verification | No change | User remains `USER` |
| Admin seed / provisioning | `ADMIN` | Created via secure admin provisioning (database seed or existing admin) |
| Password reset | No change | Role unchanged |

### 5.3 Role Immutability

- The `role` field is set at account creation and cannot be changed via user-facing profile endpoints.
- Admin role assignment is possible only through server-side admin provisioning, not via public registration.
- Better Auth stores the role in the user record; the JWT Plugin includes it in the JWT.

---

## 6. Session Management

### 6.1 Better Auth Server-Side Sessions

- Better Auth creates and manages server-side sessions in MongoDB.
- Session cookies are httpOnly, secure, and sameSite-strict.
- Session lifecycle (creation, refresh, invalidation) is managed entirely by Better Auth.

### 6.2 JWT vs Session

| Aspect | Better Auth Session | Better Auth JWT Plugin |
|--------|-------------------|------------------------|
| Purpose | Next.js frontend authentication | Express backend API authentication |
| Storage | httpOnly cookie in browser | Sent in `Authorization: Bearer` header |
| Validated by | Next.js (Better Auth server) | Express (via JWKS) |
| Contains | Session data | `sub`, `role`, `email`, `iat`, `exp` |

### 6.3 Session Invalidation

- On logout, Better Auth invalidates the server-side session and clears the cookie.
- JWTs continue to be valid until their `exp` (use short expiration, e.g., 15 minutes).
- Express backend relies on JWT expiration; it does not maintain a session blocklist.

---

## 7. Security Considerations

| Rule ID | Rule |
|---------|------|
| AUTH-R030 | Better Auth is the sole authentication system. No custom JWT implementation exists. |
| AUTH-R031 | Passwords are hashed by Better Auth internally. The application never calls bcrypt or any hashing algorithm directly. |
| AUTH-R032 | Authentication secrets (Better Auth secret, JWT signing keys) are stored in environment variables, never in source control. |
| AUTH-R033 | Frontend route protection (Next.js middleware) is not a security boundary. Express backend independently validates every API request. |
| AUTH-R034 | Frontend-supplied user IDs or roles are never trusted. User identity and role are derived solely from the verified JWT. |
| AUTH-R035 | Public registration always creates accounts with `role: USER`. There is no `role: admin` input in the registration schema. |
| AUTH-R036 | Email verification and password reset use Better Auth built-in functionality (sendVerificationEmail, sendResetPassword). |
| AUTH-R037 | Admin accounts are created only through database seed or provisioning by an existing admin, never via public registration. |
| AUTH-R038 | Express backend verifies JWT signatures using Better Auth JWKS before accepting any authenticated request. |
| AUTH-R039 | JWTs have short expiration times to limit the window of token misuse. |
| AUTH-R040 | Failed authentication attempts are logged; authentication error messages are generic (no account enumeration). |

---

## 8. Express Backend Authorization

### 8.1 JWT Verification Middleware

The Express backend implements middleware that:

1. Extracts the JWT from the `Authorization: Bearer <token>` header.
2. Validates the JWT signature using Better Auth JWKS public keys.
3. Validates `exp`, `iss`, and `aud` claims.
4. Extracts `sub` (user ID) and `role` from the JWT payload.
5. Attaches the verified user identity to the request object.
6. Returns `401 Unauthorized` for missing, expired, or invalid tokens.

### 8.2 Role-Based Authorization

| Route Type | Required Role | Enforcement |
|------------|---------------|-------------|
| Public routes (register, login, verify, reset) | None | No JWT required |
| User routes (profile, own orders, pizza builder, payment) | `USER` | Middleware checks `role === 'USER'` |
| Admin routes (inventory, order management, status updates) | `ADMIN` | Middleware checks `role === 'ADMIN'` |

### 8.3 Authorization Decisions

- **USER** role: Can access own orders, own profile, pizza catalog, payment initiation. Cannot access admin routes.
- **ADMIN** role: Can access all orders, inventory management, stock updates, threshold configuration, order status updates. Cannot access user-only routes unless explicitly permitted.
- **No JWT / Invalid JWT**: `401 Unauthorized`.
- **Wrong role for route**: `403 Forbidden`.

### 8.4 Express Endpoint Security

| Endpoint | Method | Required Role | Auth Source |
|----------|--------|---------------|-------------|
| `POST /api/auth/register` | POST | None | Public (Better Auth Next.js) |
| `GET /api/auth/verify-email` | GET | None | Public (Better Auth Next.js) |
| `POST /api/auth/login` | POST | None | Public (Better Auth Next.js) |
| `POST /api/auth/forgot-password` | POST | None | Public (Better Auth Next.js) |
| `POST /api/auth/reset-password` | POST | None | Public (Better Auth Next.js) |
| `POST /api/auth/logout` | POST | USER / ADMIN | Better Auth session |
| `GET /api/users/me` | GET | USER | JWT via JWKS |
| `PUT /api/users/me` | PUT | USER | JWT via JWKS |
| `GET /api/pizza/varieties` | GET | USER | JWT via JWKS |
| `POST /api/orders` | POST | USER | JWT via JWKS |
| `GET /api/orders` | GET | USER | JWT via JWKS |
| `GET /api/orders/:id` | GET | USER | JWT via JWKS + ownership check |
| `POST /api/payments/initiate` | POST | USER | JWT via JWKS |
| `POST /api/payments/webhook` | POST | None | SSLCOMMERZ signature |
| `GET /api/admin/dashboard` | GET | ADMIN | JWT via JWKS |
| `GET /api/admin/inventory` | GET | ADMIN | JWT via JWKS |
| `PUT /api/admin/inventory/:id/stock` | PUT | ADMIN | JWT via JWKS |
| `PUT /api/admin/inventory/:id/threshold` | PUT | ADMIN | JWT via JWKS |
| `GET /api/admin/orders` | GET | ADMIN | JWT via JWKS |
| `PUT /api/admin/orders/:id/status` | PUT | ADMIN | JWT via JWKS |
| `POST /api/admin/accounts` | POST | ADMIN | JWT via JWKS |

---

## 8. Cross-Reference to Source Documents

| Topic | Source FR / Rule | Source Document |
|-------|-----------------|-----------------|
| User registration | FR-001, AUTH-R001 | docs/02, docs/06 |
| Email verification | FR-002, AUTH-R010 | docs/02, docs/06 |
| User login (JWT) | FR-003, AUTH-R023 | docs/02, docs/06 |
| Password reset | FR-004, AUTH-R014 | docs/02, docs/06 |
| Separate admin login | FR-026, AUTH-R018 | docs/02, docs/06 |
| Public registration never grants admin | AUTH-R018, AUTH-R035 | docs/06 |
| JWT role claims | docs/03 Section 9 | docs/03 |
| Role-based authorization | docs/03 Section 5.3 | docs/03 |
| Password hashing | NFR-SEC-001 | docs/02 |

---
