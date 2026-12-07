# Real-Time, Email & Scheduled Jobs Architecture
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Backend Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md, docs/10-folder-architecture.md, docs/11-database-schema-design.md, docs/12-database-relationships-and-er-diagram.md, docs/13-rest-api-design.md, docs/14-authentication-and-authorization-design.md, docs/15-sslcommerz-payment-architecture.md

---

## Table of Contents

- [1. Architecture Overview](#1-architecture-overview)
- [2. Socket.IO Real-Time Architecture](#2-socket-io-real-time-architecture)
- [3. Event Catalogue](#3-event-catalogue)
- [4. Socket Authentication and Authorization](#4-socket-authentication-and-authorization)
- [5. Email Architecture](#5-email-architecture)
- [6. Email Notification Catalogue](#6-email-notification-catalogue)
- [7. Scheduled Jobs Architecture](#7-scheduled-jobs-architecture)
- [8. Scheduled Job Catalogue](#8-scheduled-job-catalogue)
- [9. Event and Notification Flow Mapping](#9-event-and-notification-flow-mapping)
- [10. Mermaid Sequence Diagrams](#10-mermaid-sequence-diagrams)
- [11. Failure Handling](#11-failure-handling)
- [12. Security Considerations](#12-security-considerations)
- [13. Required Environment Variables](#13-required-environment-variables)
- [14. Ambiguities and Open Questions](#14-ambiguities-and-open-questions)

---

## 1. Architecture Overview

The system implements three communication channels for different purposes:

| Channel | Technology | Purpose | Direction |
|---------|-----------|---------|-----------|
| Real-time status updates | Socket.IO (Express server ↔ Next.js client) | Order status propagation | Server → Client |
| Email notifications | Nodemailer (Express server → SMTP) | Verification, reset, order confirmations, low-stock alerts | Server → External |
| Scheduled jobs | node-cron (Express server) | Periodic inventory checks, low-stock alerts | Server → Internal/External |

### 1.1 Design Principles

| Principle | Description |
|-----------|-------------|
| Role separation | Socket.IO, email, and cron jobs are separate concerns with independent failure handling |
| Better Auth integration | Socket.IO connections authenticated via Better Auth JWT; email verification/reset handled by Better Auth |
| No duplicate notifications | Each event triggers exactly one notification type; low-stock deduplication prevents email spam |
| Graceful degradation | Socket.IO falls back to HTTP long-polling; email failures logged and retried; cron job failures logged |
| Security | Socket.IO connections authenticated via JWT; email credentials in environment variables; cron jobs server-side only |

---

## 2. Socket.IO Real-Time Architecture

### 2.1 Server Setup Architecture

The Socket.IO server is integrated with the Express.js backend application.

| Component | Responsibility |
|-----------|---------------|
| Socket.IO server | WebSocket server integrated with Express HTTP server |
| Connection namespace | `/orders` namespace for order status updates |
| Authentication middleware | JWT verification via Better Auth JWKS on connection handshake |
| Room management | User-specific rooms (`user_<userId>`) for order status isolation |
| Event emission | Server emits order status updates to subscribed rooms |
| Connection state | Track active connections, handle reconnection |

### 2.2 Client Connection Architecture

The Next.js frontend connects to the Socket.IO server via a Socket.IO client.

| Component | Responsibility |
|-----------|---------------|
| Socket.IO client | Establish WebSocket connection to Express backend |
| JWT in handshake | Pass JWT token during connection authentication |
| Room subscription | Join user-specific room upon successful authentication |
| Event listener | Listen for order status update events |
| Reconnection | Automatic reconnection with exponential backoff |
| Fallback | HTTP long-polling fallback if WebSocket blocked |

### 2.3 Authentication of Socket Connections

Socket.IO connections are authenticated during the connection handshake:

1. Client sends JWT token in connection handshake auth
2. Server extracts JWT from `socket.handshake.auth.token`
3. Server verifies JWT signature using Better Auth JWKS public keys
4. Server validates `exp`, `iss`, and `aud` claims
5. Server extracts `sub` (user ID) and `role` from JWT
6. Server joins socket to room `user_<sub>` for user-specific updates
7. If verification fails, connection is rejected

### 2.4 User-Specific Rooms

| Room Name | Membership | Purpose |
|-----------|------------|---------|
| `user_<userId>` | Only the socket of that specific user | Order status updates for that user's orders |
| `admin_room` | All authenticated admin sockets | Admin notifications (future enhancement) |

**Rule:** Users can only join their own room (`user_<theirUserId>`). A user cannot join another user's room.

### 2.5 Admin Access to Order Events

| Scenario | Access |
|----------|--------|
| Admin updates order status | Admin emits no socket event; server emits to user's room |
| Admin views all orders | Via REST API, not Socket.IO |
| Admin receives real-time notifications | Future enhancement; not in current requirements |

### 2.6 Order Ownership Validation

| Validation | Implementation |
|------------|---------------|
| Room access | Socket.io middleware verifies `socket.handshake.auth.token` contains valid JWT |
| Room join | Client can only join `user_<JWT.sub>` room |
| Event emission | Server emits to `user_<order.user_id>` room, not to requesting socket |
| Cross-user access | Impossible; server controls room membership based on verified JWT |

### 2.7 Event Naming Conventions

| Event | Direction | Payload | Purpose |
|-------|-----------|---------|---------|
| `order:status:updated` | Server → Client | Order status update payload | Notify user of order status change |
| `connection` | Client → Server | Handshake auth with JWT | Establish authenticated connection |
| `disconnect` | Client → Server | Disconnect reason | Clean up room subscriptions |
| `error` | Server → Client | Error message | Notify client of connection errors |

### 2.8 Event Payload Structure

```json
{
  "event": "order:status:updated",
  "data": {
    "orderId": "ObjectId('...')",
    "status": "In Kitchen",
    "previousStatus": "Order Received",
    "updatedAt": "2026-12-05T14:45:00Z",
    "updatedBy": "ObjectId('...')"
  },
  "timestamp": "2026-12-05T14:45:00Z"
}
```

### 2.9 Connection and Disconnection Handling

| Event | Server Action |
|-------|--------------|
| Connection | Verify JWT, join user room, acknowledge connection |
| Disconnection | Leave user room, log disconnection reason |
| Reconnection | Re-authenticate, re-join user room, fetch latest order status via REST API |

### 2.10 Reconnection Strategy

| Scenario | Behavior |
|----------|----------|
| Socket.IO connection lost | Client auto-reconnects with exponential backoff |
| Reconnection successful | Client fetches latest order status via REST API (`GET /api/orders/:id`) |
| Reconnection failed | Client retries with increasing delay; falls back to polling |
| Page refresh | New Socket.IO connection, re-authenticate, fetch latest status |

---

## 3. Event Catalogue

| Event Name | Trigger | Direction | Payload Key | Description |
|------------|---------|-----------|-------------|-------------|
| `order:status:updated` | Admin updates order status via `PUT /api/admin/orders/:id/status` | Server → Client | `orderId`, `status`, `previousStatus`, `updatedAt`, `updatedBy` | Notify customer of order status change |

---

## 4. Socket Authentication and Authorization

### 4.1 Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client (Next.js)
    participant S as Socket.IO Server (Express)
    participant J as Better Auth JWKS
    participant M as MongoDB

    C->>S: Socket.IO connect + JWT in handshake auth
    S->>J: Verify JWT signature via JWKS
    J-->>S: Return public key validation
    S->>E: Extract sub (userId) and role from JWT
    S->>S: Join socket to room user_<sub>
    S-->>C: Connection acknowledged
    C->>S: Join room user_<sub>
    S-->>C: Room join confirmed
```

### 4.2 Authorization Rules

| Rule | Implementation |
|------|---------------|
| JWT required | Socket.IO connection rejected without valid JWT in handshake auth |
| JWT verified via JWKS | Express verifies signature using Better Auth public keys |
| User-specific rooms | Socket joined to `user_<JWT.sub>` only |
| Cross-user access prevented | Server emits to `user_<order.user_id>` room, not requesting socket |
| Admin access | Admin sockets can join `admin_room` (future enhancement); admin actions trigger events to user rooms |

---

## 5. Email Architecture

### 5.1 Email Service Responsibilities

The email service is built on Nodemailer and operates within the Express backend. It handles:

| Responsibility | Description |
|---------------|-------------|
| Verification emails | Sent by Better Auth (Next.js) for email verification |
| Password reset emails | Sent by Better Auth (Next.js) for password reset |
| Order confirmation emails | Sent by Express/Nodemailer after successful payment |
| Payment confirmation emails | Sent by Express/Nodemailer after payment verification |
| Low-stock alert emails | Sent by Express/Nodemailer via node-cron scheduled job |
| Email logging | Log all email dispatches to `email_logs` collection |

### 5.2 SMTP Configuration

| Configuration Item | Source | Security |
|-------------------|--------|----------|
| SMTP host | `SMTP_HOST` environment variable | Not in source code |
| SMTP port | `SMTP_PORT` environment variable | Not in source code |
| SMTP username | `SMTP_USER` environment variable | Not in source code |
| SMTP password | `SMTP_PASS` environment variable | Not in source code |
| SMTP from address | `SMTP_FROM` environment variable | Not in source code |
| SMTP secure (TLS) | `SMTP_SECURE` environment variable (boolean) | Not in source code |

**Security rule:** SMTP credentials are stored in environment variables. Never committed to source control.

### 5.3 Email Templates

| Template | Trigger | Recipient | Content |
|----------|---------|-----------|---------|
| Registration verification | Better Auth signUp | Customer | Verification link, account activation |
| Password reset | Better Auth forgot-password | Customer | Reset link, expiration notice |
| Order confirmation | Payment verified | Customer | Order ID, items, total, status |
| Payment confirmation | Payment verified | Customer | Payment ID, amount, transaction ID |
| Low-stock alert | node-cron job | Admin(s) | Item name, category, stock, threshold |

**Note:** Email verification and password reset emails are handled by Better Auth within Next.js. The Express/Nodemailer service handles order, payment, and low-stock emails only.

### 5.4 Better Auth Coordination

| Responsibility | Owner | Notes |
|---------------|-------|-------|
| Email verification | Better Auth (Next.js) | Better Auth sends verification email; application does not duplicate |
| Password reset | Better Auth (Next.js) | Better Auth sends reset email; application does not duplicate |
| Order confirmation | Express/Nodemailer | Sent after payment verified |
| Payment confirmation | Express/Nodemailer | Sent after payment verified |
| Low-stock alert | Express/Nodemailer | Sent via node-cron job |

**Rule:** The application does not duplicate Better Auth's email verification or password reset functionality.

### 5.5 Email Failure Handling

| Scenario | Handling |
|----------|----------|
| SMTP connection failure | Log error, retry on next attempt |
| Invalid recipient address | Log error, do not retry |
| SMTP timeout | Log error, retry with exponential backoff |
| Email service unavailable | Log error, application continues; low-stock alerts retry on next cron cycle |

### 5.6 Retry Strategy

| Attempt | Delay | Condition |
|---------|-------|-----------|
| First attempt | Immediate | Initial email dispatch |
| Second attempt | 30 seconds | If first attempt fails |
| Third attempt | 5 minutes | If second attempt fails |
| Fourth attempt | 15 minutes | If third attempt fails |
| Fifth attempt | 1 hour | If fourth attempt fails |
| After fifth attempt | No retry | Log as failed; admin notified via dashboard |

### 5.7 Email Logging

All email dispatches are logged to the `email_logs` collection:

| Field | Purpose |
|-------|---------|
| `type` | Email type (`verification`, `reset`, `order_confirmation`, `payment_confirmation`, `low_stock`) |
| `recipient` | Email address |
| `subject` | Email subject line |
| `status` | `sent` or `failed` |
| `sent_at` | Timestamp |
| `error_message` | Error details if failed |

---

## 6. Email Notification Catalogue

| Notification | Trigger | Recipient | Template | Channel |
|--------------|---------|-----------|----------|---------|
| Registration verification | User registers via Better Auth | Customer | Verification link | Better Auth (Next.js) |
| Password reset | User requests reset via Better Auth | Customer | Reset link | Better Auth (Next.js) |
| Order confirmation | Payment verified | Customer | Order details | Express/Nodemailer |
| Payment confirmation | Payment verified | Customer | Payment details | Express/Nodemailer |
| Low-stock alert | node-cron detects stock ≤ threshold | Admin(s) | Item name, category, stock, threshold | Express/Nodemailer |

---

## 7. Scheduled Jobs Architecture

### 7.1 node-cron Architecture

The node-cron scheduler runs within the Express backend application.

| Component | Responsibility |
|-----------|---------------|
| Cron scheduler | Runs scheduled jobs at configured intervals |
| Low-stock check job | Scans inventory for items below threshold |
| Email dispatch trigger | Triggers low-stock email notifications |
| Job execution logging | Logs job start, completion, errors |
| Failure handling | Logs errors, retries on next cycle |

### 7.2 Scheduled Job Catalogue

| Job | Schedule | Purpose | Trigger |
|-----|----------|---------|---------|
| Low-stock inventory check | Hourly (configurable) | Scan all inventory items where `stock_quantity ≤ low_stock_threshold` | Scheduled time |
| Low-stock email notification | After low-stock check | Send email to admins for items below threshold | Low-stock check completion |

### 7.3 Duplicate Notification Prevention

| Scenario | Handling |
|----------|----------|
| Same item low-stock across multiple cron runs | Send one alert per item until stock replenished above threshold |
| Item replenished manually | Admin updates stock above threshold; next cron cycle finds item no longer low-stock |
| Multiple admins | Each admin receives one low-stock alert per item (configurable recipient list) |

**Rule:** Low-stock emails are sent only once per item until the item's stock is replenished above the threshold. This prevents email spam from repeated cron executions.

### 7.4 Job Execution Logging

All cron job executions are logged to the `cron_job_logs` collection:

| Field | Purpose |
|-------|---------|
| `jobName` | Name of the job (e.g., `lowStockCheck`) |
| `status` | `success` or `failed` |
| `startedAt` | Timestamp when job started |
| `completedAt` | Timestamp when job completed |
| `errorMessage` | Error details if failed |

### 7.5 Failure Handling

| Scenario | Handling |
|----------|----------|
| Cron job fails to start | Log error, retry on next scheduled interval |
| Inventory query fails | Log error, no emails sent, retry on next cycle |
| Email dispatch fails | Log error per email, continue with other items, retry on next cycle |
| Cron job misfire | Job runs on next scheduled interval |
| Overlapping executions | Prevented via job locking (see below) |

### 7.6 Retry Strategy

| Attempt | Delay | Condition |
|---------|-------|-----------|
| First attempt | Scheduled time | Initial cron execution |
| Second attempt | Next scheduled interval | If first attempt fails |
| Subsequent attempts | Each subsequent scheduled interval | Continuous retry on schedule |

### 7.7 Preventing Overlapping Executions

| Strategy | Implementation |
|----------|---------------|
| Job locking | Use a flag or database record to prevent concurrent execution of the same job |
| Execution tracking | Log start and completion times; if previous execution still running, skip |
| Timeout | If job exceeds expected duration, log warning but do not block next execution |

### 7.8 Timezone Configuration

| Configuration | Source | Default |
|--------------|--------|---------|
| Cron timezone | `CRON_TZ` environment variable | `UTC` |
| Schedule expression | `CRON_SCHEDULE` environment variable | `0 * * * *` (hourly) |

---

## 8. Scheduled Job Catalogue

| Job ID | Job Name | Schedule | Trigger | Action | Recipients |
|--------|----------|----------|---------|--------|------------|
| SJ-001 | Low-stock inventory check | Hourly (configurable) | Scheduled time | Scan `inventory_items` where `stock_quantity ≤ low_stock_threshold` | Admins (via email) |
| SJ-002 | Low-stock email notification | After SJ-001 completes | Low-stock items found | Send email with item details | Admin(s) |

---

## 9. Event and Notification Flow Mapping

### 9.1 Event-to-Notification Mapping

| Event | Trigger | Socket.IO Event | Customer Email | Admin Email | Scheduled Notification |
|-------|---------|-----------------|----------------|-------------|----------------------|
| Order placed | User places order | No | Order confirmation (after payment) | No | No |
| Payment verified | SSLCOMMERZ webhook | No | Payment confirmation | No | No |
| Order status updated | Admin updates status | `order:status:updated` to user's room | No | No | No |
| Stock falls below threshold | Payment deduction or manual update | No | No | Low-stock alert | node-cron job |
| Stock replenished | Admin manual update | No | No | No | No (cron job will find item above threshold) |

### 9.2 Real-Time vs Scheduled Separation

| Concern | Real-Time (Socket.IO) | Scheduled (node-cron) |
|---------|----------------------|----------------------|
| Latency | Near-instant (seconds) | Scheduled (hourly) |
| Use case | Order status updates | Low-stock inventory checks |
| Trigger | Admin action | Time-based schedule |
| Recipient | Specific user | Admin(s) |
| Persistence | Transient (connection-based) | Persistent (email logged) |

### 9.3 Flow Diagram

```mermaid
flowchart TD
    A[Admin updates order status] --> B[PUT /api/admin/orders/:id/status]
    B --> C[Update order in MongoDB]
    C --> D[Socket.IO emit order:status:updated to user_<userId>]
    D --> E[Customer receives real-time update]
    
    F[Payment verified via SSLCOMMERZ] --> G[Update order payment=paid]
    G --> H[Send payment confirmation email via Nodemailer]
    G --> I[Trigger automatic stock deduction]
    I --> J[Check stock ≤ low_stock_threshold]
    J --> K[Flag item as low stock]
    K --> L[node-cron detects low stock on next run]
    L --> M[Send low-stock email to admins]
    
    N[node-cron scheduled job] --> L
```

---

## 10. Mermaid Sequence Diagrams

### 10.1 Customer Joining an Order Room

```mermaid
sequenceDiagram
    participant C as Customer (Next.js)
    participant S as Socket.IO Server (Express)
    participant J as Better Auth JWKS
    participant M as MongoDB

    C->>S: Socket.IO connect + JWT in handshake auth
    S->>J: Verify JWT signature via JWKS
    J-->>S: Public key valid
    S->>E: Extract sub (userId) from JWT
    S->>S: Join socket to room user_<sub>
    S-->>C: Connection acknowledged + room joined
    C->>S: Subscribe to order status events
    S-->>C: Ready for real-time updates
```

### 10.2 Admin Updating Order Status

```mermaid
sequenceDiagram
    participant A as Admin (Next.js)
    participant E as Express Backend
    participant M as MongoDB
    participant S as Socket.IO Server
    participant C as Customer (Next.js)
    participant SC as Socket.IO Client

    A->>E: PUT /api/admin/orders/:id/status + JWT (ADMIN)
    E->>E: Verify JWT via JWKS, check role=ADMIN
    E->>M: Update order.status = In Kitchen
    E->>M: Create order_status_audit record
    E->>S: Emit order:status:updated to room user_<order.userId>
    S->>SC: Push order:status:updated event
    SC->>C: Update UI with new status
    E-->>A: Return 200 with updated order
```

### 10.3 Customer Receiving Real-Time Updates

```mermaid
sequenceDiagram
    participant C as Customer (Next.js)
    participant SC as Socket.IO Client
    participant S as Socket.IO Server (Express)
    participant E as Express Backend
    participant M as MongoDB

    C->>SC: Connect + authenticate with JWT
    SC->>S: Authenticated connection + join user_<userId>
    S-->>SC: Connection confirmed
    
    E->>S: Emit order:status:updated to room user_<userId>
    S->>SC: Push order:status:updated event
    SC->>C: Display updated order status
    
    C->>SC: Disconnect (close tab)
    SC->>S: Disconnect event
    S-->>C: Connection closed
```

---

## 11. Failure Handling

### 11.1 Socket.IO Failure Handling

| Scenario | Handling |
|----------|----------|
| Socket.IO connection lost | Client auto-reconnects with exponential backoff |
| JWT verification fails on connection | Connection rejected; client redirected to login |
| Server emits event but client disconnected | Event missed; client fetches latest status on reconnect via REST API |
| Socket.IO server unavailable | Client retries connection; falls back to polling |
| Room join fails | Client logs error; falls back to REST API polling |

### 11.2 Email Failure Handling

| Scenario | Handling |
|----------|----------|
| SMTP connection failure | Log error, retry on next email attempt |
| Invalid recipient | Log error, do not retry |
| SMTP timeout | Log error, retry with exponential backoff |
| Email service unavailable | Log error, application continues; low-stock alerts retry on next cron cycle |
| Email template rendering fails | Log error, send plain text fallback |

### 11.3 Scheduled Job Failure Handling

| Scenario | Handling |
|----------|----------|
| Cron job misfire | Job runs on next scheduled interval |
| Inventory query fails | Log error, no emails sent, retry on next cycle |
| Email dispatch fails | Log error per email, continue with other items |
| Overlapping executions | Prevented via job locking; skip if previous still running |
| Cron job crashes | Log error, application continues; next scheduled run unaffected |

### 11.4 Data Consistency on Failure

| Scenario | Handling |
|----------|----------|
| Email sent but order status not updated | Order status is source of truth; email is notification only |
| Stock deducted but email not sent | Stock deduction is authoritative; email retry on next cycle |
| Socket.IO event sent but client missed | Client fetches latest status on reconnect via REST API |
| Cron job failed but stock still low | Next cron cycle will detect and send alert again |

---

## 12. Security Considerations

| Security Concern | Implementation |
|-----------------|---------------|
| Socket.IO connection authentication | JWT verified via Better Auth JWKS on handshake |
| Cross-user room access | Socket joined only to `user_<JWT.sub>`; server emits to correct room |
| JWT in socket handshake | Transmitted over HTTPS/WSS only |
| SMTP credentials | Stored in environment variables |
| Email content | No sensitive data (passwords, card numbers) in emails |
| Cron job access | Server-side only; no public endpoints |
| Admin email recipients | Configurable; not publicly exposed |
| Email logging | Logs sent to `email_logs`; no sensitive content in logs |

---

## 13. Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `SMTP_HOST` | Email SMTP host | `smtp.example.com` |
| `SMTP_PORT` | Email SMTP port | `587` |
| `SMTP_USER` | Email SMTP username | `user@example.com` |
| `SMTP_PASS` | Email SMTP password | `********` |
| `SMTP_FROM` | Email from address | `noreply@example.com` |
| `SMTP_SECURE` | Use TLS for SMTP | `true`/`false` |
| `CRON_SCHEDULE` | Cron schedule expression | `0 * * * *` (hourly) |
| `CRON_TZ` | Cron timezone | `UTC` |
| `LOW_STOCK_EMAIL_RECIPIENTS` | Comma-separated admin emails | `admin1@example.com,admin2@example.com` |

---

## 14. Ambiguities and Open Questions

| # | Item | Impact |
|---|------|--------|
| 1 | Low-stock notification recipients | Who receives low-stock emails (all admins, specific email, configurable list) |
| 2 | Cron schedule frequency | How often low-stock checks run (hourly, daily, etc.) |
| 3 | Admin email list format | Single email, multiple emails, or dynamic from admin users |
| 4 | Email template customization | Whether email templates can be customized without code changes |
| 5 | Socket.IO room for admins | Whether admins should receive real-time notifications (future enhancement) |
| 6 | Order confirmation email timing | Whether sent immediately after payment or bundled with other notifications |
| 7 | Email retry limits | Maximum number of retry attempts for failed emails |

---

## 15. Validation Checklist

| Check | Status | Evidence |
|-------|--------|----------|
| Socket.IO authenticated via JWT | ✅ | Section 4 |
| User-specific rooms | ✅ | Section 2.4 |
| Cross-user access prevented | ✅ | Section 4.2 |
| Better Auth email verification not duplicated | ✅ | Section 5.4 |
| Better Auth password reset not duplicated | ✅ | Section 5.4 |
| SMTP credentials in environment variables | ✅ | Section 13 |
| Low-stock deduplication | ✅ | Section 7.3 |
| Cron job logging | ✅ | Section 7.4 |
| Failure handling for all channels | ✅ | Section 11 |
| Security considerations documented | ✅ | Section 12 |
| WebSocket fallback to polling | ✅ | Section 2.10 |

---
