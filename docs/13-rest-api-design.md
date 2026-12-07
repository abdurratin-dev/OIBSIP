# REST API Architecture & Endpoint Planning
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Backend Software Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md, docs/10-folder-architecture.md, docs/11-database-schema-design.md, docs/12-database-relationships-and-er-diagram.md

---

## Table of Contents

- [1. API Architecture Overview](#1-api-architecture-overview)
- [2. API Standards](#2-api-standards)
- [3. API Module Breakdown](#3-api-module-breakdown)
- [4. Endpoint Reference Tables](#4-endpoint-reference-tables)
- [5. Authorization Matrix](#5-authorization-matrix)
- [6. API Security](#6-api-security)
- [7. Request and Response Examples](#7-request-and-response-examples)
- [8. Workflow Coverage Verification](#8-workflow-coverage-verification)
- [9. Ambiguities and Open Questions](#9-ambiguities-and-open-questions)

---

## 1. API Architecture Overview

### 1.1 Architecture Pattern

The system follows a **decoupled client-server architecture**:

- **Frontend:** Next.js App Router application (`client/`) — handles UI, client-side routing, and authentication UI via Better Auth.
- **Backend:** Separate Node.js + Express.js application (`server/`) — handles REST API, business logic, data persistence, payment processing, and real-time communication.

The frontend and backend communicate exclusively over **HTTP/REST**. Next.js API Routes are **not** used as a substitute for the Express backend. The only Next.js API route is `/api/auth/[...better-auth]` for Better Auth route handlers (registration, login, verification, reset, logout).

### 1.2 Authentication Model

- **Authentication:** Better Auth (configured in Next.js) issues JWTs via the Better Auth JWT Plugin.
- **Authorization:** Express backend verifies JWTs using Better Auth JWKS public keys. Express does not issue or sign JWTs.
- **No custom JWT implementation:** Better Auth is the sole authentication system.
- **No manual password hashing:** Better Auth manages password hashing internally.

---

## 2. API Standards

### 2.1 Base API URL Convention

All Express backend API endpoints are prefixed with `/api`. Future versions will use `/api/v1`, `/api/v2`, etc.

```
Base URL: https://api.pizzadelivery.com/api
```

### 2.2 API Versioning

- **Current version:** v1 (implicit, no version prefix in URL for MVP)
- **Future versions:** `/api/v1/...`, `/api/v2/...`
- **Versioning strategy:** URL path versioning (`/api/v1/resource`)
- **Deprecation:** Older versions supported for at least 6 months after new version release

### 2.3 HTTP Methods

| Method | Usage | Idempotent | Safe |
|--------|-------|------------|------|
| GET | Retrieve resources | Yes | Yes |
| POST | Create resources or trigger actions | No | No |
| PUT | Update/replace resources | Yes | No |
| PATCH | Partial updates | Yes | No |
| DELETE | Remove resources | Yes | No |

### 2.4 URL Naming Conventions

| Convention | Rule | Example |
|------------|------|---------|
| Resource naming | Plural nouns, kebab-case | `/api/orders`, `/api/pizza-varieties` |
| Sub-resources | Nested under parent resource | `/api/orders/:orderId/items` |
| Actions | Use HTTP methods, not verbs in URL | `PUT /api/orders/:id/status` (not `/api/updateOrderStatus`) |
| Query parameters | camelCase | `?page=1&limit=20&status=paid` |
| IDs | URL path parameters | `/api/orders/:orderId` |

### 2.5 Request and Response Format

| Aspect | Convention |
|--------|------------|
| Content-Type | `application/json` |
| Request body | JSON |
| Response body | JSON |
| Date format | ISO 8601 (UTC) |
| Monetary values | Decimal numbers (e.g., `12.49`) |
| IDs | MongoDB ObjectId strings (24-character hex) |
| Success envelope | `{ "success": true, "data": {...} }` |
| Error envelope | `{ "success": false, "error": { "code": "...", "message": "..." } }` |

### 2.6 Pagination

List endpoints support pagination via query parameters:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | Integer | 1 | Page number (1-based) |
| `limit` | Integer | 20 | Items per page (max 100) |
| `sort` | String | `created_at` | Field to sort by |
| `order` | String | `desc` | Sort direction (`asc` or `desc`) |

**Paginated response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### 2.7 Filtering and Searching

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | String | Filter inventory items by category |
| `status` | String | Filter orders by status |
| `paymentStatus` | String | Filter orders by payment status |
| `search` | String | Full-text search on name/description |
| `minPrice` / `maxPrice` | Number | Price range filter |

### 2.8 Error Response Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  }
}
```

### 2.9 HTTP Status Code Conventions

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET/PUT/PATCH request |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE |
| 400 | Bad Request | Invalid input, missing fields, validation failure |
| 401 | Unauthorized | Missing, invalid, or expired JWT |
| 403 | Forbidden | Valid JWT but insufficient role/ownership |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate email, insufficient stock, invalid state transition |
| 422 | Unprocessable Entity | Semantic validation errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

---

## 3. API Module Breakdown

| # | Module | Endpoints Count | Primary Role |
|---|--------|----------------|--------------|
| 1 | Authentication | 7 | User/admin registration, login, verification, reset, logout |
| 2 | User Profile | 3 | View/update own profile and password |
| 3 | Pizza Catalog | 5 | Browse varieties and ingredient options |
| 4 | Orders | 4 | Place, view, and track orders |
| 5 | Payments | 3 | SSLCOMMERZ initiation, webhook, IPN |
| 6 | Admin Orders | 3 | View all orders, update status |
| 7 | Admin Inventory | 3 | View stock, update stock, configure threshold |
| 8 | Admin Dashboard | 1 | Dashboard overview |
| 9 | Admin Accounts | 3 | Provision/list admin accounts, view audit logs |
| **Total** | **29** | | |

---

## 4. Endpoint Reference Tables

### 4.1 Module 1: Authentication

Better Auth handles authentication within the Next.js application. The Express backend provides verification and user info endpoints.

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 1.1 | POST | `/api/auth/register` | Register new user account (Better Auth signUp) | Public | No | — |
| 1.2 | GET | `/api/auth/verify-email` | Verify email verification link (Better Auth) | Public | No | — |
| 1.3 | POST | `/api/auth/login` | User login (Better Auth signIn) | Public | No | — |
| 1.4 | POST | `/api/auth/admin/login` | Admin login (Better Auth signIn with role validation) | Public | No | — |
| 1.5 | POST | `/api/auth/forgot-password` | Request password reset email (Better Auth) | Public | No | — |
| 1.6 | POST | `/api/auth/reset-password` | Set new password via reset token (Better Auth) | Public | No | — |
| 1.7 | POST | `/api/auth/logout` | Logout and invalidate session (Better Auth signOut) | Authenticated | Yes (JWT) | USER/ADMIN |

**1.1 POST /api/auth/register — Request**
```json
{
  "email": "customer@example.com",
  "password": "SecurePass123"
}
```

**1.1 Response (201)**
```json
{
  "success": true,
  "data": {
    "userId": "ObjectId('...')",
    "email": "customer@example.com",
    "role": "USER",
    "isVerified": false,
    "message": "Registration successful. Please verify your email."
  }
}
```

**1.1 Error (409)**
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_EMAIL",
    "message": "Email already in use"
  }
}
```

---

### 4.2 Module 2: User Profile

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 2.1 | GET | `/api/users/me` | View own profile | Authenticated | Yes (JWT) | USER |
| 2.2 | PUT | `/api/users/me` | Update own profile | Authenticated | Yes (JWT) | USER |
| 2.3 | PUT | `/api/users/me/password` | Change own password | Authenticated | Yes (JWT) | USER |

**2.1 GET /api/users/me — Response (200)**
```json
{
  "success": true,
  "data": {
    "userId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9a0')",
    "email": "customer@example.com",
    "role": "USER",
    "isVerified": true,
    "createdAt": "2026-12-05T10:00:00Z"
  }
}
```

**2.2 PUT /api/users/me — Request**
```json
{
  "email": "newemail@example.com"
}
```

**2.3 PUT /api/users/me/password — Request**
```json
{
  "currentPassword": "OldPass123",
  "newPassword": "NewPass456"
}
```

---

### 4.3 Module 3: Pizza Catalog

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 3.1 | GET | `/api/pizza/varieties` | List available pizza varieties | Authenticated | Yes (JWT) | USER |
| 3.2 | GET | `/api/inventory/bases` | List pizza base options | Authenticated | Yes (JWT) | USER |
| 3.3 | GET | `/api/inventory/sauces` | List sauce options | Authenticated | Yes (JWT) | USER |
| 3.4 | GET | `/api/inventory/cheeses` | List cheese options | Authenticated | Yes (JWT) | USER |
| 3.5 | GET | `/api/inventory/vegetables` | List vegetable options | Authenticated | Yes (JWT) | USER |

**3.1 GET /api/pizza/varieties — Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9e0')",
      "name": "Margherita",
      "description": "Classic tomato sauce and mozzarella",
      "price": 8.99,
      "isAvailable": true
    }
  ]
}
```

**3.2 GET /api/inventory/bases — Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
      "name": "Thin Crust",
      "category": "pizza_base",
      "stockQuantity": 50,
      "unitPrice": 2.50,
      "isActive": true
    }
  ]
}
```

---

### 4.4 Module 4: Orders

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 4.1 | POST | `/api/orders` | Place a new order | Authenticated | Yes (JWT) | USER |
| 4.2 | GET | `/api/orders` | View own order history | Authenticated | Yes (JWT) | USER |
| 4.3 | GET | `/api/orders/:orderId` | Track a specific order | Authenticated | Yes (JWT) | USER (ownership) |

**4.1 POST /api/orders — Request**
```json
{
  "items": [
    {
      "baseId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
      "sauceId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d1')",
      "cheeseId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d2')",
      "quantity": 1,
      "vegetableIds": [
        "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')",
        "ObjectId('65f4a1b2c3d4e5f6a7b8c9d6')"
      ]
    }
  ],
  "deliveryAddress": {
    "street": "123 Main St",
    "city": "Dhaka",
    "postalCode": "1200",
    "phone": "+8801712345678"
  }
}
```

**4.1 Response (201)**
```json
{
  "success": true,
  "data": {
    "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "status": "Order Received",
    "paymentStatus": "pending",
    "totalAmount": 12.49,
    "createdAt": "2026-12-05T14:30:00Z"
  }
}
```

**4.3 GET /api/orders/:orderId — Response (200)**
```json
{
  "success": true,
  "data": {
    "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "status": "In Kitchen",
    "paymentStatus": "paid",
    "totalAmount": 12.49,
    "items": [
      {
        "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f1')",
        "base": { "id": "...", "name": "Thin Crust", "price": 2.50 },
        "sauce": { "id": "...", "name": "Tomato", "price": 1.00 },
        "cheese": { "id": "...", "name": "Mozzarella", "price": 1.50 },
        "vegetables": [
          { "id": "...", "name": "Mushrooms", "price": 1.00 },
          { "id": "...", "name": "Olives", "price": 1.00 }
        ],
        "quantity": 1,
        "totalPrice": 6.00
      }
    ],
    "createdAt": "2026-12-05T14:30:00Z",
    "updatedAt": "2026-12-05T14:45:00Z"
  }
}
```

**4.1 Error (409) — Insufficient Stock**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Insufficient stock for Mushrooms",
    "details": [
      {
        "item": "Mushrooms",
        "available": 2,
        "required": 1
      }
    ]
  }
}
```

---

### 4.5 Module 5: Payments (SSLCOMMERZ)

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 5.1 | POST | `/api/payments/initiate` | Initiate SSLCOMMERZ payment session | Authenticated | Yes (JWT) | USER |
| 5.2 | POST | `/api/payments/webhook` | Receive SSLCOMMERZ callback | Public (signature) | No | — |
| 5.3 | POST | `/api/payments/ipn` | Receive SSLCOMMERZ Instant Payment Notification | Public (signature) | No | — |

**5.1 POST /api/payments/initiate — Request**
```json
{
  "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')"
}
```

**5.1 Response (200)**
```json
{
  "success": true,
  "data": {
    "checkoutUrl": "https://sandbox.sslcommerz.com/gwprocess/v3/gw.php?...",
    "sessionId": "sslcz_abc123xyz",
    "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "amount": 12.49,
    "currency": "BDT"
  }
}
```

**5.2 POST /api/payments/webhook — Request (SSLCOMMERZ callback)**
```
POST /api/payments/webhook
Headers: X-Signature: <sslcommerz_signature>
Body: {
  "status": "VALID",
  "tran_id": "TRX_789012",
  "val_id": "VAL_345678",
  "amount": "12.49",
  "currency": "BDT",
  "store_id": "teststore",
  "verification_status": "success"
}
```

**5.2 Response (200)**
```json
{
  "success": true,
  "message": "Payment webhook processed"
}
```

**5.2 Error (400) — Invalid Signature**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_SIGNATURE",
    "message": "Invalid SSLCOMMERZ signature"
  }
}
```

---

### 4.6 Module 6: Admin Orders

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 6.1 | GET | `/api/admin/orders` | View all customer orders | Authenticated | Yes (JWT) | ADMIN |
| 6.2 | GET | `/api/admin/orders/:orderId` | View a specific order | Authenticated | Yes (JWT) | ADMIN |
| 6.3 | PUT | `/api/admin/orders/:orderId/status` | Update order status | Authenticated | Yes (JWT) | ADMIN |

**6.1 GET /api/admin/orders — Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
      "userId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9a0')",
      "customerEmail": "customer@example.com",
      "totalAmount": 12.49,
      "paymentStatus": "paid",
      "status": "In Kitchen",
      "createdAt": "2026-12-05T14:30:00Z"
    }
  ]
}
```

**6.3 PUT /api/admin/orders/:orderId/status — Request**
```json
{
  "status": "Sent to Delivery"
}
```

**6.3 Error (400) — Invalid Transition**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "Cannot transition from Order Received to Sent to Delivery. Must pass through In Kitchen."
  }
}
```

---

### 4.7 Module 7: Admin Inventory

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 7.1 | GET | `/api/admin/inventory` | List all inventory items | Authenticated | Yes (JWT) | ADMIN |
| 7.2 | PUT | `/api/admin/inventory/:itemId/stock` | Manual stock update | Authenticated | Yes (JWT) | ADMIN |
| 7.3 | PUT | `/api/admin/inventory/:itemId/threshold` | Configure low-stock threshold | Authenticated | Yes (JWT) | ADMIN |

**7.1 GET /api/admin/inventory — Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
      "name": "Thin Crust",
      "category": "pizza_base",
      "stockQuantity": 50,
      "unitPrice": 2.50,
      "lowStockThreshold": 10,
      "isActive": true,
      "isLowStock": false
    },
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')",
      "name": "Mushrooms",
      "category": "vegetable",
      "stockQuantity": 3,
      "unitPrice": 1.00,
      "lowStockThreshold": 5,
      "isActive": true,
      "isLowStock": true
    }
  ]
}
```

**7.2 PUT /api/admin/inventory/:itemId/stock — Request**
```json
{
  "newQuantity": 20,
  "reason": "Restocked mushroom supply"
}
```

**7.3 PUT /api/admin/inventory/:itemId/threshold — Request**
```json
{
  "threshold": 5
}
```

---

### 4.8 Module 8: Admin Dashboard

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 8.1 | GET | `/api/admin/dashboard` | Admin dashboard overview | Authenticated | Yes (JWT) | ADMIN |

**8.1 GET /api/admin/dashboard — Response (200)**
```json
{
  "success": true,
  "data": {
    "inventorySummary": {
      "totalItems": 25,
      "lowStockItems": 3,
      "categories": {
        "pizzaBase": 5,
        "sauce": 5,
        "cheese": 5,
        "vegetable": 10
      }
    },
    "recentOrders": [
      {
        "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
        "customerEmail": "customer@example.com",
        "totalAmount": 12.49,
        "status": "In Kitchen",
        "createdAt": "2026-12-05T14:30:00Z"
      }
    ],
    "lowStockAlerts": [
      {
        "itemId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')",
        "itemName": "Mushrooms",
        "category": "vegetable",
        "currentStock": 3,
        "threshold": 5
      }
    ]
  }
}
```

---

### 4.9 Module 9: Admin Accounts

| # | Method | Endpoint | Purpose | Access Level | Auth Required | Role |
|---|--------|----------|---------|--------------|---------------|------|
| 9.1 | POST | `/api/admin/accounts` | Provision a new admin account | Authenticated | Yes (JWT) | ADMIN |
| 9.2 | GET | `/api/admin/accounts` | List admin accounts | Authenticated | Yes (JWT) | ADMIN |
| 9.3 | GET | `/api/admin/audit-logs` | View system audit logs | Authenticated | Yes (JWT) | ADMIN |

**9.1 POST /api/admin/accounts — Request**
```json
{
  "email": "admin@example.com",
  "password": "AdminPass123"
}
```

**9.1 Response (201)**
```json
{
  "success": true,
  "data": {
    "userId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9b0')",
    "email": "admin@example.com",
    "role": "ADMIN",
    "createdAt": "2026-12-05T10:00:00Z"
  }
}
```

---

## 5. Authorization Matrix

| Endpoint | Method | Public | USER | ADMIN | Resource Owner |
|----------|--------|--------|------|-------|----------------|
| `/api/auth/register` | POST | ✅ | ❌ | ❌ | — |
| `/api/auth/verify-email` | GET | ✅ | ❌ | ❌ | — |
| `/api/auth/login` | POST | ✅ | ❌ | ❌ | — |
| `/api/auth/admin/login` | POST | ✅ | ❌ | ❌ | — |
| `/api/auth/forgot-password` | POST | ✅ | ❌ | ❌ | — |
| `/api/auth/reset-password` | POST | ✅ | ❌ | ❌ | — |
| `/api/auth/logout` | POST | ❌ | ✅ | ✅ | Own session |
| `/api/users/me` | GET | ❌ | ✅ | ❌ | Own profile |
| `/api/users/me` | PUT | ❌ | ✅ | ❌ | Own profile |
| `/api/users/me/password` | PUT | ❌ | ✅ | ❌ | Own profile |
| `/api/pizza/varieties` | GET | ❌ | ✅ | — | — |
| `/api/inventory/bases` | GET | ❌ | ✅ | — | — |
| `/api/inventory/sauces` | GET | ❌ | ✅ | — | — |
| `/api/inventory/cheeses` | GET | ❌ | ✅ | — | — |
| `/api/inventory/vegetables` | GET | ❌ | ✅ | — | — |
| `/api/orders` | POST | ❌ | ✅ | — | Own order |
| `/api/orders` | GET | ❌ | ✅ | — | Own orders only |
| `/api/orders/:id` | GET | ❌ | ✅ | — | Own order |
| `/api/payments/initiate` | POST | ❌ | ✅ | — | Own order |
| `/api/payments/webhook` | POST | ✅ (signature) | ❌ | ❌ | — |
| `/api/payments/ipn` | POST | ✅ (signature) | ❌ | ❌ | — |
| `/api/admin/orders` | GET | ❌ | ❌ | ✅ | — |
| `/api/admin/orders/:id` | GET | ❌ | ❌ | ✅ | — |
| `/api/admin/orders/:id/status` | PUT | ❌ | ❌ | ✅ | — |
| `/api/admin/inventory` | GET | ❌ | ❌ | ✅ | — |
| `/api/admin/inventory/:id/stock` | PUT | ❌ | ❌ | ✅ | — |
| `/api/admin/inventory/:id/threshold` | PUT | ❌ | ❌ | ✅ | — |
| `/api/admin/dashboard` | GET | ❌ | ❌ | ✅ | — |
| `/api/admin/accounts` | POST | ❌ | ❌ | ✅ | — |
| `/api/admin/accounts` | GET | ❌ | ❌ | ✅ | — |
| `/api/admin/audit-logs` | GET | ❌ | ❌ | ✅ | — |

---

## 6. API Security

### 6.1 JWT Verification via Better Auth JWKS

The Express backend verifies all JWTs using Better Auth JWKS:

1. Extract JWT from `Authorization: Bearer <token>` header
2. Fetch public keys from Better Auth JWKS endpoint (Next.js)
3. Cache public keys with appropriate refresh interval
4. Match JWT `kid` to JWKS public key
5. Verify JWT signature using the public key
6. Validate `exp`, `iss`, and `aud` claims
7. Extract `sub` (user ID) and `role` for authorization

### 6.2 Input Validation

All input validation uses **manual JavaScript functions** (no Zod library):

| Validator | Purpose |
|-----------|---------|
| `common.validator.js` | Email format, ObjectId validation, required fields |
| `order.validator.js` | Order placement validation (base, sauce, cheese required, vegetables optional) |
| `pizza.validator.js` | Pizza builder selection validation |
| `inventory.validator.js` | Stock update validation (non-negative, threshold non-negative) |

### 6.3 Authorization Checks

| Check | Enforcement Point |
|-------|------------------|
| JWT present and valid | `auth.middleware.js` — all protected routes |
| Role check (USER/ADMIN) | `role.middleware.js` — role-specific routes |
| Resource ownership | `ownership.middleware.js` — user orders, profile |
| Frontend-supplied IDs/roles ignored | All middleware — identity from JWT only |

### 6.4 Rate Limiting

| Endpoint Category | Rate Limit | Purpose |
|-------------------|------------|---------|
| Auth (login, register, forgot-password) | 5 requests/minute per IP | Prevent brute-force |
| Password reset | 3 requests/minute per IP | Prevent abuse |
| Order placement | 10 requests/minute per user | Prevent order flooding |
| Admin endpoints | 100 requests/minute per admin | Reasonable admin usage |
| Payment webhook/IPN | 60 requests/minute | SSLCOMMERZ callback handling |

### 6.5 CORS Policy

| Setting | Value |
|---------|-------|
| Allowed origins | `https://pizzadelivery.com` (production), `http://localhost:3000` (development) |
| Allowed methods | GET, POST, PUT, PATCH, DELETE, OPTIONS |
| Allowed headers | `Authorization`, `Content-Type`, `X-Signature` |
| Credentials | `true` (for cookie-based session) |
| Max age | 86400 seconds |

### 6.6 Sensitive Information Handling

| Data | Handling |
|------|----------|
| Passwords | Never stored by application; Better Auth hashes internally |
| JWT secrets | Stored in environment variables, never in source control |
| SSLCOMMERZ keys | Stored in environment variables |
| Credit card numbers | Never stored or processed by the system |
| CVV | Never stored or processed |
| Email addresses | Stored in Better Auth `users` collection only |
| Error messages | Generic (no account enumeration) |

### 6.7 Duplicate Request Protection

| Scenario | Mechanism |
|----------|-----------|
| Duplicate SSLCOMMERZ webhook | Unique `sslcommerz_order_id` index + `validation_status` check |
| Duplicate order submission | Idempotency key support (client-generated) |
| Duplicate stock adjustment | Audit trail records all changes; no automatic prevention |

---

## 7. Request and Response Examples

### 7.1 Complete Order Placement Flow

**Step 1: Get pizza options**
```
GET /api/inventory/bases
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200)**
```json
{
  "success": true,
  "data": [
    {
      "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
      "name": "Thin Crust",
      "category": "pizza_base",
      "stockQuantity": 50,
      "unitPrice": 2.50,
      "isActive": true
    }
  ]
}
```

**Step 2: Place order**
```
POST /api/orders
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
```

**Request Body**
```json
{
  "items": [
    {
      "baseId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
      "sauceId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d1')",
      "cheeseId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d2')",
      "quantity": 1,
      "vegetableIds": [
        "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')"
      ]
    }
  ],
  "deliveryAddress": {
    "street": "123 Main St",
    "city": "Dhaka",
    "postalCode": "1200",
    "phone": "+8801712345678"
  }
}
```

**Response (201)**
```json
{
  "success": true,
  "data": {
    "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "status": "Order Received",
    "paymentStatus": "pending",
    "totalAmount": 12.49,
    "createdAt": "2026-12-05T14:30:00Z"
  }
}
```

**Step 3: Initiate payment**
```
POST /api/payments/initiate
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
```

**Request Body**
```json
{
  "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')"
}
```

**Response (200)**
```json
{
  "success": true,
  "data": {
    "checkoutUrl": "https://sandbox.sslcommerz.com/gwprocess/v3/gw.php?sessionkey=...",
    "sessionId": "sslcz_abc123xyz",
    "orderId": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "amount": 12.49,
    "currency": "BDT"
  }
}
```

**Step 4: SSLCOMMERZ webhook (backend receives)**
```
POST /api/payments/webhook
X-Signature: <sslcommerz_signature>
Content-Type: application/json
```

**Request Body**
```json
{
  "status": "VALID",
  "tran_id": "TRX_789012",
  "val_id": "VAL_345678",
  "amount": "12.49",
  "currency": "BDT",
  "store_id": "teststore",
  "verification_status": "success"
}
```

**Response (200)**
```json
{
  "success": true,
  "message": "Payment webhook processed"
}
```

**Step 5: Track order**
```
GET /api/orders/ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response (200)**
```json
{
  "success": true,
  "data": {
    "id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
    "status": "Sent to Delivery",
    "paymentStatus": "paid",
    "totalAmount": 12.49,
    "items": [...],
    "createdAt": "2026-12-05T14:30:00Z",
    "updatedAt": "2026-12-05T15:15:00Z"
  }
}
```

---

## 8. Workflow Coverage Verification

| Workflow | Steps | API Endpoints Covered |
|----------|-------|----------------------|
| User Registration | Register → Verify email | 1.1, 1.2 |
| User Login | Login → Get JWT | 1.3 |
| Forgot Password | Request reset → Reset password | 1.5, 1.6 |
| Browse Pizza Varieties | View catalog | 3.1 |
| Custom Pizza Builder | View bases/sauces/cheeses/vegetables | 3.2–3.5 |
| Place Order | Submit order config | 4.1 |
| Order Summary | View order details | 4.3 |
| SSLCOMMERZ Checkout | Initiate payment | 5.1 |
| Payment Verification | Webhook/IPN processing | 5.2, 5.3 |
| Order Tracking | View order status | 4.3 |
| Admin Login | Admin login | 1.4 |
| Admin Dashboard | View overview | 8.1 |
| Inventory Monitoring | View stock levels | 7.1 |
| Manual Stock Update | Adjust stock | 7.2 |
| Configure Threshold | Set low-stock threshold | 7.3 |
| Order Management | View all orders | 6.1 |
| Order Status Update | Transition status | 6.3 |
| Low-Stock Notifications | Email alerts | Via node-cron (not API) |
| Real-Time Status Updates | Socket.IO push | Via Socket.IO (not REST) |

**Finding:** All 21 client requirements (11 user + 10 admin) are supported by the API endpoints. Real-time updates and cron jobs are handled outside REST (Socket.IO and node-cron respectively), which is consistent with the architecture.

---

## 9. Ambiguities and Open Questions

| # | Item | Impact on API |
|---|------|---------------|
| 1 | Currency for all prices | `payment_transactions.currency` and `inventory_items.unit_price` store a currency code; specific currency (BDT, USD, etc.) not specified |
| 2 | Delivery address fields | `delivery_address` structure not fully specified; fields may change |
| 3 | Pizza quantity per order | Default quantity = 1 assumed; multi-quantity support not confirmed |
| 4 | Stock deduction granularity for vegetables | Assumed: 1 unit per selected vegetable per pizza |
| 5 | Email verification/reset expiry | Duration not specified; Better Auth manages token lifecycle |
| 6 | SSLCOMMERZ test-mode credentials | Source of credentials not specified; environment variables assumed |
| 7 | Rate limit values | Specific limits not specified; values shown are recommendations |
| 8 | CORS origins | Specific production domain not specified |

---
