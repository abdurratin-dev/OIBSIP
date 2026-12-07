# Database Schema Design
## Pizza Delivery and Inventory Management System — MongoDB & Mongoose

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Database Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/00-technology-decisions.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/04-system-workflows.md, docs/05-module-breakdown.md, docs/06-business-rules-and-edge-cases.md, docs/07-requirement-audit.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md, docs/10-folder-architecture.md

---

## Table of Contents

- [1. Collection Overview](#1-collection-overview)
- [2. Better Auth-Managed Collections](#2-better-auth-managed-collections)
- [3. Application-Managed Collections](#3-application-managed-collections)
  - [3.1 inventory_items](#31-inventory_items)
  - [3.2 pizza_varieties](#32-pizza_varieties)
  - [3.3 orders](#33-orders)
  - [3.4 order_items](#34-order_items)
  - [3.5 order_vegetables](#35-order_vegetables)
  - [3.6 payment_transactions](#36-payment_transactions)
  - [3.7 order_status_audit](#37-order_status_audit)
  - [3.8 stock_adjustment_audit](#38-stock_adjustment_audit)
  - [3.9 email_logs](#39-email_logs)
  - [3.10 cron_job_logs](#310-cron_job_logs)
- [4. Field and Validation Tables](#4-field-and-validation-tables)
- [5. Relationships](#5-relationships)
- [6. Entity-Relationship Diagram](#6-entity-relationship-diagram)
- [7. Index Strategy](#7-index-strategy)
- [8. Data Integrity Strategy](#8-data-integrity-strategy)
- [9. Inventory Consistency Strategy](#9-inventory-consistency-strategy)
- [10. Payment Idempotency Strategy](#10-payment-idempotency-strategy)
- [11. Example JSON Documents](#11-example-json-documents)
- [12. Ambiguities and Open Questions](#12-ambiguities-and-open-questions)
- [13. Audit Summary](#13-audit-summary)

---

## 1. Collection Overview

| # | Collection | Owner | Purpose |
|---|-----------|-------|---------|
| 1 | `users` | Better Auth | User authentication accounts (email, password hash, role) |
| 2 | `sessions` | Better Auth | User session management |
| 3 | `verifications` | Better Auth | Email verification and password reset tokens |
| 4 | `accounts` | Better Auth | OAuth/account linking (if applicable) |
| 5 | `inventory_items` | Application | Pizza bases, sauces, cheeses, vegetables stock |
| 6 | `pizza_varieties` | Application | Predefined pizza menu items |
| 7 | `orders` | Application | Customer orders |
| 8 | `order_items` | Application | Order line items (base, sauce, cheese, quantity) |
| 9 | `order_vegetables` | Application | Junction: selected vegetables per order item |
| 10 | `payment_transactions` | Application | SSLCOMMERZ payment records |
| 11 | `order_status_audit` | Application | Order status change audit trail |
| 12 | `stock_adjustment_audit` | Application | Manual stock adjustment audit trail |
| 13 | `email_logs` | Application | Email dispatch log |
| 14 | `cron_job_logs` | Application | Scheduled job execution log |

**Important:** Collections 1–4 are managed by **Better Auth** internally. The application must **not** define custom schemas, password hashing, or authentication logic for these collections. Collections 5–14 are application-managed and designed below.

---

## 2. Better Auth-Managed Collections

Better Auth automatically creates and manages the following collections within MongoDB. The application references the `users._id` from Better Auth's `user` collection as the identity for all application-owned data.

| Collection | Purpose | Managed By |
|------------|---------|------------|
| `users` | User accounts (email, password hash, role, verification status) | Better Auth |
| `sessions` | User sessions (session tokens, expiry) | Better Auth |
| `verifications` | Email verification and password reset tokens | Better Auth |
| `accounts` | OAuth/account linking (if social login added later) | Better Auth |

**Security rules:**
- Passwords are hashed by Better Auth internally; the application never calls bcrypt directly.
- The application stores only the Better Auth `user._id` as a reference in application collections.
- No custom authentication collections or password fields are created by the application.

---

## 3. Application-Managed Collections

### 3.1 inventory_items

**Collection name:** `inventory_items`  
**Purpose:** Track stock for pizza bases, sauces, cheeses, and vegetables (the four inventory categories per requirement A3).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `name` | String | Yes | — | Trimmed, min 1, max 100 | Yes | `name` (unique) | — |
| `category` | String | Yes | — | Enum: `pizza_base`, `sauce`, `cheese`, `vegetable` | No | `category` | — |
| `stock_quantity` | Number | Yes | 0 | Min 0, integer | No | `stock_quantity` | — |
| `unit_price` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |
| `low_stock_threshold` | Number | Yes | 5 | Min 0, integer | No | `low_stock_threshold` | — |
| `is_active` | Boolean | Yes | true | Boolean | No | `is_active` | — |
| `created_at` | Date | Yes | `Date.now` | Date | No | — | — |
| `updated_at` | Date | Yes | `Date.now` | Date | No | — | — |

**Validation rules:**
- `stock_quantity` cannot be negative (enforced by application logic and database constraint).
- `unit_price` cannot be negative.
- `low_stock_threshold` cannot be negative.
- `category` must be one of the four allowed values.

---

### 3.2 pizza_varieties

**Collection name:** `pizza_varieties`  
**Purpose:** Store predefined pizza menu items available for browsing (requirement U4).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `name` | String | Yes | — | Trimmed, min 1, max 100 | Yes | `name` (unique) | — |
| `description` | String | No | — | Max 500 | No | — | — |
| `price` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |
| `is_available` | Boolean | Yes | true | Boolean | No | `is_available` | — |
| `created_at` | Date | Yes | `Date.now` | Date | No | — | — |
| `updated_at` | Date | Yes | `Date.now` | Date | No | — | — |

---

### 3.3 orders

**Collection name:** `orders`  
**Purpose:** Store customer orders with custom pizza configuration, pricing snapshot, and status lifecycle (requirements U9, U10, U11, A8, A9).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `user_id` | ObjectId | Yes | — | Must exist in Better Auth `users` | No | `user_id` | Better Auth `users` |
| `status` | String | Yes | `Order Received` | Enum: `Order Received`, `In Kitchen`, `Sent to Delivery` | No | `status` | — |
| `payment_status` | String | Yes | `pending` | Enum: `pending`, `paid`, `failed` | No | `payment_status` | — |
| `total_amount` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |
| `quantity` | Number | Yes | 1 | Min 1, integer | No | — | — |
| `delivery_address` | Object | No | — | Object with `street`, `city`, `postal_code`, `phone` | No | — | — |
| `sslcommerz_order_id` | String | No | — | Trimmed | Yes (sparse) | `sslcommerz_order_id` (sparse) | — |
| `created_at` | Date | Yes | `Date.now` | Date | No | `created_at` | — |
| `updated_at` | Date | Yes | `Date.now` | Date | No | — | — |

**Validation rules:**
- `status` transitions are forward-only: `Order Received → In Kitchen → Sent to Delivery`. Reverse or skipped transitions are rejected at the application layer.
- `payment_status` can be `pending`, `paid`, or `failed`.
- `quantity` must be a positive integer (default 1).
- `total_amount` is a price snapshot: sum of all order item totals at order time. Preserved immutably.
- `sslcommerz_order_id` is stored for payment reference; sparse unique index allows multiple orders without SSLCOMMERZ IDs.

**Ambiguity:** The client requirements do not explicitly specify delivery address fields. `delivery_address` is included as optional based on the "Sent to Delivery" status implication. This should be confirmed with the client.

---

### 3.4 order_items

**Collection name:** `order_items`  
**Purpose:** Store the configured pizza components for each order (base, sauce, cheese, quantity) with price snapshot.

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `order_id` | ObjectId | Yes | — | Must exist in `orders` | No | `order_id` | `orders` |
| `base_id` | ObjectId | Yes | — | Must exist in `inventory_items` (category: `pizza_base`) | No | — | `inventory_items` |
| `sauce_id` | ObjectId | Yes | — | Must exist in `inventory_items` (category: `sauce`) | No | — | `inventory_items` |
| `cheese_id` | ObjectId | Yes | — | Must exist in `inventory_items` (category: `cheese`) | No | — | `inventory_items` |
| `quantity` | Number | Yes | 1 | Min 1, integer | No | — | — |
| `unit_price` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |
| `total_price` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |

**Validation rules:**
- `unit_price` and `total_price` are price snapshots taken at order creation time. They are immutable after order creation.
- `total_price` = `unit_price` × `quantity`.
- Exactly one base, one sauce, and one cheese per order item (enforced by schema: single references, not arrays).

---

### 3.5 order_vegetables

**Collection name:** `order_vegetables`  
**Purpose:** Junction table for multiple vegetable selections per order item (requirement U8).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `order_item_id` | ObjectId | Yes | — | Must exist in `order_items` | No | `order_item_id` | `order_items` |
| `vegetable_id` | ObjectId | Yes | — | Must exist in `inventory_items` (category: `vegetable`) | No | `vegetable_id` | `inventory_items` |

**Validation rules:**
- Each combination of `order_item_id` + `vegetable_id` should be unique (prevents duplicate vegetable entries for the same order item).
- Zero or more vegetables per order item (requirement U8 allows zero vegetables).

---

### 3.6 payment_transactions

**Collection name:** `payment_transactions`  
**Purpose:** Store SSLCOMMERZ payment records with idempotency protection (requirements U10, A4).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `order_id` | ObjectId | Yes | — | Must exist in `orders` | No | `order_id` | `orders` |
| `sslcommerz_order_id` | String | Yes | — | Trimmed, non-empty | Yes | `sslcommerz_order_id` (unique) | — |
| `transaction_id` | String | No | — | Trimmed | No | `transaction_id` | — |
| `amount` | Number | Yes | 0 | Min 0, 2 decimal places | No | — | — |
| `currency` | String | Yes | — | Trimmed, min 3, max 3 | No | — | — |
| `status` | String | Yes | `pending` | Enum: `pending`, `paid`, `failed` | No | `status` | — |
| `gateway_response` | Object | No | — | Raw SSLCOMMERZ response JSON | No | — | — |
| `validation_status` | String | Yes | `pending` | Enum: `pending`, `verified`, `rejected` | No | `validation_status` | — |
| `verified_at` | Date | No | — | Date | No | — | — |
| `created_at` | Date | Yes | `Date.now` | Date | No | `created_at` | — |
| `updated_at` | Date | Yes | `Date.now` | Date | No | — | — |

**Validation rules:**
- `sslcommerz_order_id` is unique to prevent duplicate payment processing for the same SSLCOMMERZ session.
- `currency` stores ISO 4217 currency code (e.g., `BDT`, `USD`). The specific currency is an open question (see Section 12).
- `gateway_response` stores the raw SSLCOMMERZ callback payload for auditing. No sensitive card data is stored.
- `validation_status` tracks whether the payment has been verified via the SSLCOMMERZ Transaction Validation API.

**Payment idempotency:** Duplicate SSLCOMMERZ callbacks/IPNs for the same `sslcommerz_order_id` are detected. If `validation_status` is already `verified`, the duplicate is acknowledged with HTTP 200 without re-processing or re-deducting stock.

---

### 3.7 order_status_audit

**Collection name:** `order_status_audit`  
**Purpose:** Audit trail for all order status transitions (requirement NFR-DI-003).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `order_id` | ObjectId | Yes | — | Must exist in `orders` | No | `order_id` | `orders` |
| `from_status` | String | No | — | Enum: `Order Received`, `In Kitchen`, `Sent to Delivery`, or null (initial) | No | — | — |
| `to_status` | String | Yes | — | Enum: `Order Received`, `In Kitchen`, `Sent to Delivery` | No | — | — |
| `changed_by` | ObjectId | Yes | — | Must exist in Better Auth `users` (admin) | No | `changed_by` | Better Auth `users` |
| `changed_at` | Date | Yes | `Date.now` | Date | No | `changed_at` | — |

**Validation rules:**
- `to_status` must be a valid forward transition from `from_status` (enforced at application layer).
- `changed_by` must be an admin user (role: `ADMIN` in Better Auth).
- `from_status` is null for the initial `Order Received` status set at order creation.

---

### 3.8 stock_adjustment_audit

**Collection name:** `stock_adjustment_audit`  
**Purpose:** Audit trail for manual stock updates (requirement A5, NFR-DI-003).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `item_id` | ObjectId | Yes | — | Must exist in `inventory_items` | No | `item_id` | `inventory_items` |
| `previous_quantity` | Number | Yes | — | Integer, min 0 | No | — | — |
| `new_quantity` | Number | Yes | — | Integer, min 0 | No | — | — |
| `adjusted_by` | ObjectId | Yes | — | Must exist in Better Auth `users` (admin) | No | `adjusted_by` | Better Auth `users` |
| `reason` | String | No | — | Trimmed, max 200 | No | — | — |
| `created_at` | Date | Yes | `Date.now` | Date | No | `created_at` | — |

**Validation rules:**
- `new_quantity` cannot be negative (enforced by application logic).
- `adjusted_by` must be an admin user.
- Every manual stock change creates an audit record before the update is committed.

---

### 3.9 email_logs

**Collection name:** `email_logs`  
**Purpose:** Log email dispatch for verification, reset, and low-stock alerts (requirement A7, NFR-REL-001).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `type` | String | Yes | — | Enum: `verification`, `reset`, `low_stock` | No | `type` | — |
| `recipient` | String | Yes | — | Valid email format | No | `recipient` | — |
| `subject` | String | Yes | — | Trimmed, non-empty | No | — | — |
| `status` | String | Yes | `sent` | Enum: `sent`, `failed` | No | `status` | — |
| `sent_at` | Date | Yes | `Date.now` | Date | No | `sent_at` | — |
| `error_message` | String | No | — | Trimmed, max 500 | No | — | — |

---

### 3.10 cron_job_logs

**Collection name:** `cron_job_logs`  
**Purpose:** Log node-cron scheduled job executions for low-stock checks (requirement A7, module breakdown).

| Field | Type | Required | Default | Validation | Unique | Indexes | References |
|-------|------|----------|---------|------------|--------|---------|------------|
| `_id` | ObjectId | Yes | Auto-generated | MongoDB ObjectId | Yes (auto) | `_id` | — |
| `job_name` | String | Yes | — | Trimmed, non-empty | No | `job_name` | — |
| `status` | String | Yes | — | Enum: `success`, `failed` | No | `status` | — |
| `started_at` | Date | Yes | `Date.now` | Date | No | `started_at` | — |
| `completed_at` | Date | No | — | Date, must be >= `started_at` | No | — | — |
| `error_message` | String | No | — | Trimmed, max 500 | No | — | — |

---

## 4. Field and Validation Tables

### 4.1 Common Field Types

| Type | Mongoose Equivalent | Description |
|------|---------------------|-------------|
| ObjectId | `mongoose.Schema.Types.ObjectId` | MongoDB document reference |
| String | `String` | Text field |
| Number | `Number` | Numeric field (integer or decimal) |
| Boolean | `Boolean` | True/false field |
| Date | `Date` | Timestamp field |
| Object | `mongoose.Schema.Types.Mixed` | Flexible JSON object (for gateway responses, addresses) |

### 4.2 Enum Validations

| Field | Allowed Values |
|-------|---------------|
| `inventory_items.category` | `pizza_base`, `sauce`, `cheese`, `vegetable` |
| `orders.status` | `Order Received`, `In Kitchen`, `Sent to Delivery` |
| `orders.payment_status` | `pending`, `paid`, `failed` |
| `payment_transactions.status` | `pending`, `paid`, `failed` |
| `payment_transactions.validation_status` | `pending`, `verified`, `rejected` |
| `email_logs.type` | `verification`, `reset`, `low_stock` |
| `email_logs.status` | `sent`, `failed` |
| `cron_job_logs.status` | `success`, `failed` |

---

## 5. Relationships

### 5.1 Reference Relationship Summary

| Collection A | Relationship | Collection B | Foreign Key |
|-------------|-------------|-------------|-------------|
| `orders` | Many-to-1 | `users` (Better Auth) | `orders.user_id` → `users._id` |
| `order_items` | Many-to-1 | `orders` | `order_items.order_id` → `orders._id` |
| `order_items` | Many-to-1 | `inventory_items` (base) | `order_items.base_id` → `inventory_items._id` |
| `order_items` | Many-to-1 | `inventory_items` (sauce) | `order_items.sauce_id` → `inventory_items._id` |
| `order_items` | Many-to-1 | `inventory_items` (cheese) | `order_items.cheese_id` → `inventory_items._id` |
| `order_vegetables` | Many-to-1 | `order_items` | `order_vegetables.order_item_id` → `order_items._id` |
| `order_vegetables` | Many-to-1 | `inventory_items` (vegetable) | `order_vegetables.vegetable_id` → `inventory_items._id` |
| `payment_transactions` | Many-to-1 | `orders` | `payment_transactions.order_id` → `orders._id` |
| `order_status_audit` | Many-to-1 | `orders` | `order_status_audit.order_id` → `orders._id` |
| `order_status_audit` | Many-to-1 | `users` (Better Auth) | `order_status_audit.changed_by` → `users._id` |
| `stock_adjustment_audit` | Many-to-1 | `inventory_items` | `stock_adjustment_audit.item_id` → `inventory_items._id` |
| `stock_adjustment_audit` | Many-to-1 | `users` (Better Auth) | `stock_adjustment_audit.adjusted_by` → `users._id` |

### 5.2 Relationship Cardinality

| Relationship | Cardinality | Description |
|-------------|------------|-------------|
| User → Orders | One-to-Many | One user can place many orders. |
| Order → Order Items | One-to-Many | One order can contain multiple order items (if quantity > 1 or multiple configurations). |
| Order Item → Vegetables | One-to-Many | One order item can have multiple selected vegetables. |
| Inventory Item → Order Items | One-to-Many | One inventory item (e.g., a pizza base) can be referenced by many order items. |
| Inventory Item → Stock Adjustments | One-to-Many | One inventory item can have many manual stock adjustments. |
| Order → Payment Transactions | One-to-Many | One order can have multiple payment transaction records (e.g., retry attempts). |
| Order → Status Audits | One-to-Many | One order can have multiple status transition audit records. |

### 5.3 No Many-to-Many Collections Needed

The many-to-many relationship between orders and vegetables is resolved through the `order_vegetables` junction collection, which also references `order_items` (not orders directly) to maintain the vegetable-to-specific-pizza-item linkage.

---

## 6. Entity-Relationship Diagram

```mermaid
erDiagram
    users ||--o{ orders : places
    orders ||--o{ order_items : contains
    orders ||--o{ payment_transactions : pays_for
    orders ||--o{ order_status_audit : audits
    order_items ||--o{ order_vegetables : includes
    inventory_items ||--o{ order_items : used_as (base)
    inventory_items ||--o{ order_items : used_as (sauce)
    inventory_items ||--o{ order_items : used_as (cheese)
    inventory_items ||--o{ order_vegetables : used_as (vegetable)
    inventory_items ||--o{ stock_adjustment_audit : adjusted
    order_status_audit }o--|| users : changed_by
    stock_adjustment_audit }o--|| users : adjusted_by

    users {
        ObjectId _id PK
        String email
        String password_hash
        String role
        Boolean isVerified
    }

    orders {
        ObjectId _id PK
        ObjectId user_id FK
        String status
        String payment_status
        Number total_amount
        Number quantity
        ObjectId sslcommerz_order_id
        Date created_at
    }

    order_items {
        ObjectId _id PK
        ObjectId order_id FK
        ObjectId base_id FK
        ObjectId sauce_id FK
        ObjectId cheese_id FK
        Number quantity
        Number unit_price
        Number total_price
    }

    order_vegetables {
        ObjectId _id PK
        ObjectId order_item_id FK
        ObjectId vegetable_id FK
    }

    inventory_items {
        ObjectId _id PK
        String name
        String category
        Number stock_quantity
        Number unit_price
        Number low_stock_threshold
        Boolean is_active
    }

    payment_transactions {
        ObjectId _id PK
        ObjectId order_id FK
        String sslcommerz_order_id
        String transaction_id
        Number amount
        String currency
        String status
        String validation_status
        Date verified_at
    }

    order_status_audit {
        ObjectId _id PK
        ObjectId order_id FK
        String from_status
        String to_status
        ObjectId changed_by FK
        Date changed_at
    }

    stock_adjustment_audit {
        ObjectId _id PK
        ObjectId item_id FK
        Number previous_quantity
        Number new_quantity
        ObjectId adjusted_by FK
        String reason
        Date created_at
    }

    users ||--o{ order_status_audit : changes
    users ||--o{ stock_adjustment_audit : adjusts
```

**Note:** Better Auth's `sessions`, `verifications`, and `accounts` collections are not shown in the ERD as they are internal to Better Auth and not directly referenced by application collections (except `users._id` which is referenced as `user_id`, `changed_by`, and `adjusted_by`).

---

## 7. Index Strategy

| Collection | Field(s) | Type | Purpose |
|------------|----------|------|---------|
| `users` (Better Auth) | `_id` | Unique (auto) | Primary key |
| `users` (Better Auth) | `email` | Unique | Fast login lookup by email |
| `inventory_items` | `_id` | Unique (auto) | Primary key |
| `inventory_items` | `category` | Single | Filter inventory by category (pizza builder options) |
| `inventory_items` | `stock_quantity` | Single | Low-stock queries (find items below threshold) |
| `inventory_items` | `low_stock_threshold` | Single | Low-stock comparison queries |
| `inventory_items` | `is_active` | Single | Filter active/inactive items |
| `pizza_varieties` | `_id` | Unique (auto) | Primary key |
| `pizza_varieties` | `name` | Unique | Prevent duplicate variety names |
| `pizza_varieties` | `is_available` | Single | Filter available varieties for catalog |
| `orders` | `_id` | Unique (auto) | Primary key |
| `orders` | `user_id` | Single | Customer order history lookup |
| `orders` | `status` | Single | Admin order management by status |
| `orders` | `payment_status` | Single | Payment tracking and reconciliation |
| `orders` | `created_at` | Single | Time-based order queries and sorting |
| `orders` | `sslcommerz_order_id` | Unique (sparse) | Idempotent payment lookup |
| `order_items` | `_id` | Unique (auto) | Primary key |
| `order_items` | `order_id` | Single | Fetch items for a specific order |
| `order_items` | `base_id` | Single | Query orders by base ingredient |
| `order_items` | `sauce_id` | Single | Query orders by sauce ingredient |
| `order_items` | `cheese_id` | Single | Query orders by cheese ingredient |
| `order_vegetables` | `_id` | Unique (auto) | Primary key |
| `order_vegetables` | `order_item_id` | Single | Fetch vegetables for an order item |
| `order_vegetables` | `vegetable_id` | Single | Query orders containing a specific vegetable |
| `order_vegetables` | `order_item_id` + `vegetable_id` | Compound unique | Prevent duplicate vegetable entries |
| `payment_transactions` | `_id` | Unique (auto) | Primary key |
| `payment_transactions` | `order_id` | Single | Fetch payment for an order |
| `payment_transactions` | `sslcommerz_order_id` | Unique | Idempotent webhook lookup |
| `payment_transactions` | `transaction_id` | Single | Gateway transaction lookup |
| `payment_transactions` | `status` | Single | Payment status filtering |
| `payment_transactions` | `validation_status` | Single | Find unverified payments |
| `order_status_audit` | `_id` | Unique (auto) | Primary key |
| `order_status_audit` | `order_id` | Single | Fetch audit trail for an order |
| `order_status_audit` | `changed_at` | Single | Time-based audit queries |
| `stock_adjustment_audit` | `_id` | Unique (auto) | Primary key |
| `stock_adjustment_audit` | `item_id` | Single | Fetch adjustment history for an item |
| `stock_adjustment_audit` | `created_at` | Single | Time-based adjustment queries |
| `email_logs` | `_id` | Unique (auto) | Primary key |
| `email_logs` | `type` | Single | Filter by email type |
| `email_logs` | `recipient` | Single | Lookup emails sent to a recipient |
| `email_logs` | `sent_at` | Single | Time-based email queries |
| `cron_job_logs` | `_id` | Unique (auto) | Primary key |
| `cron_job_logs` | `job_name` | Single | Filter by job type |
| `cron_job_logs` | `status` | Single | Filter failed/successful jobs |
| `cron_job_logs` | `started_at` | Single | Time-based job queries |

**Index rationale:**
- **User lookup:** `users.email` (unique) enables fast authentication lookup; `orders.user_id` enables customer order history.
- **Product/ingredient lookup:** `inventory_items.category` supports pizza builder filtering; `stock_quantity` and `low_stock_threshold` support low-stock detection.
- **Order lookup:** `orders._id`, `orders.user_id`, `orders.status` support order retrieval, history, and admin management.
- **Payment lookup:** `payment_transactions.sslcommerz_order_id` (unique) enables idempotent webhook processing; `payment_transactions.order_id` links payments to orders.
- **Inventory low-stock:** `inventory_items.stock_quantity` and `low_stock_threshold` support efficient low-stock queries for node-cron jobs.

---

## 8. Data Integrity Strategy

### 8.1 Required Field Validation

All required fields are enforced at both the Mongoose schema level and the application service layer. Mongoose `required: true` ensures database-level enforcement; application validators provide clear error messages before database operations.

### 8.2 Unique Constraints

| Collection | Field | Enforcement |
|------------|-------|-------------|
| `users` (Better Auth) | `email` | Better Auth enforces uniqueness |
| `inventory_items` | `name` | Mongoose `unique: true` |
| `pizza_varieties` | `name` | Mongoose `unique: true` |
| `payment_transactions` | `sslcommerz_order_id` | Mongoose `unique: true` |
| `order_vegetables` | `order_item_id` + `vegetable_id` | Mongoose compound unique index |

### 8.3 Referential Integrity Strategy

MongoDB does not enforce foreign key constraints. Referential integrity is maintained at the application layer:

1. **Pre-save validation:** Before creating an `order_item`, the application verifies that `base_id`, `sauce_id`, `cheese_id`, and each `vegetable_id` exist in `inventory_items` with the correct category.
2. **Pre-delete validation:** Before deleting an `inventory_items` document, the application checks for existing `order_items` or `order_vegetables` references. Deletion is blocked if references exist (soft-delete via `is_active: false` is preferred).
3. **Cascading not used:** No automatic cascading deletes. Related records are managed explicitly by application logic.

### 8.4 Price and Quantity Validation

| Field | Validation |
|-------|------------|
| `inventory_items.unit_price` | Min 0, max 2 decimal places |
| `pizza_varieties.price` | Min 0, max 2 decimal places |
| `order_items.unit_price` | Min 0, max 2 decimal places (snapshot) |
| `order_items.total_price` | Min 0, max 2 decimal places (snapshot) |
| `order_items.quantity` | Min 1, integer |
| `orders.quantity` | Min 1, integer |
| `orders.total_amount` | Min 0, max 2 decimal places (snapshot) |
| `payment_transactions.amount` | Min 0, max 2 decimal places |
| `inventory_items.stock_quantity` | Min 0, integer |
| `inventory_items.low_stock_threshold` | Min 0, integer |

**Price snapshot:** `order_items.unit_price`, `order_items.total_price`, and `orders.total_amount` are snapshots taken at order creation. Future ingredient price changes do not affect existing orders.

### 8.5 Stock Validation

| Rule | Enforcement |
|------|-------------|
| Stock cannot go negative | Application checks `stock_quantity >= required` before deduction; MongoDB update uses `$inc` with atomic transaction |
| Insufficient stock prevents order | Order confirmation is rejected if any component lacks sufficient stock at deduction time |
| Manual stock cannot be negative | `stock_adjustment_audit.new_quantity` validated min 0; application rejects negative adjustments |

### 8.6 Order Status Transition Validation

| From | To | Allowed | Enforcement |
|------|-----|---------|-------------|
| (none) | Order Received | Yes | Set at order creation |
| Order Received | In Kitchen | Yes | Admin only, forward-only |
| Order Received | Sent to Delivery | No | Must pass through In Kitchen |
| In Kitchen | Sent to Delivery | Yes | Admin only, forward-only |
| In Kitchen | Order Received | No | Reverse prohibited |
| Sent to Delivery | Any | No | Terminal state |

Enforced at the application layer in `order.service.js` and `order.controller.js`. Each transition is recorded in `order_status_audit` before the `orders` document is updated.

### 8.7 Atomic Inventory Updates

Stock deduction uses **MongoDB transactions** (Mongoose sessions with `withTransaction`):

1. Start a database session and transaction.
2. Read current stock for all ordered components (base, sauce, cheese, vegetables).
3. Validate that `stock_quantity >= required` for each component.
4. Decrement each component's stock by 1 within the transaction.
5. If any deduction fails (insufficient stock), roll back the entire transaction.
6. If all succeed, commit the transaction.
7. Update `orders.payment_status` to `paid` only after successful stock commit.

This prevents **overselling** when multiple users order the same low-stock item concurrently (requirement NFR-REL-003, NFR-DI-002).

---

## 9. Inventory Consistency Strategy

### 9.1 Automatic Stock Deduction After Payment

The inventory consistency flow follows this sequence:

1. Payment is verified via SSLCOMMERZ signature + Transaction Validation API.
2. Order `payment_status` is set to `paid`.
3. A MongoDB transaction is started.
4. For each order item, stock is decremented for base, sauce, cheese, and each selected vegetable.
5. If all deductions succeed, the transaction commits.
6. If any deduction fails (insufficient stock), the transaction rolls back and the inconsistency is flagged for admin reconciliation.
7. After successful deduction, each item's `stock_quantity` is compared to its `low_stock_threshold`. Items at or below threshold are flagged as low stock.

### 9.2 Manual Stock Updates

Admin manual stock updates follow this sequence:

1. Admin submits new quantity for an inventory item.
2. Application validates that `new_quantity >= 0`.
3. A `stock_adjustment_audit` record is created with `previous_quantity`, `new_quantity`, `adjusted_by`, and `reason`.
4. The `inventory_items.stock_quantity` is updated atomically.
5. If the new quantity crosses the low-stock threshold (above or below), the low-stock flag is updated accordingly.

### 9.3 Stock Restoration on Cancellation

**Ambiguity:** The client requirements specify only three order statuses (`Order Received`, `In Kitchen`, `Sent to Delivery`) and do not include a `Cancelled` status. Therefore, stock restoration on cancellation is **not** defined in the requirements. If the client later adds cancellation support, stock restoration logic would need to be added (reverse the deduction transaction).

### 9.4 Low-Stock Detection

Low-stock detection occurs through three triggers:

1. **After automatic deduction:** Immediately after a payment-driven stock deduction, each affected item's `stock_quantity` is compared to its `low_stock_threshold`.
2. **After manual stock update:** Immediately after an admin manual stock adjustment, the item's `stock_quantity` is compared to its threshold.
3. **Scheduled cron job:** `node-cron` runs at a configured interval (e.g., hourly), scans all `inventory_items` where `stock_quantity <= low_stock_threshold`, and triggers email notifications.

---

## 10. Payment Idempotency Strategy

SSLCOMMERZ may send duplicate webhooks or IPNs for the same payment. The system handles this as follows:

1. **Unique constraint:** `payment_transactions.sslcommerz_order_id` has a unique index. Duplicate inserts for the same SSLCOMMERZ order ID are rejected at the database level.
2. **Status check before processing:** When a webhook/IPN is received, the application checks the existing `payment_transactions` record:
   - If `validation_status` is already `verified`, the duplicate is acknowledged with HTTP 200 without re-processing.
   - If `validation_status` is `pending`, the application proceeds with verification.
3. **Verification before state change:** The application calls the SSLCOMMERZ Transaction Validation API and verifies the signature, amount, currency, and transaction ID before marking the order as `paid`.
4. **Idempotent stock deduction:** Stock deduction occurs only once, within a MongoDB transaction, after the first successful verification. Duplicate verifications find `validation_status` already `verified` and skip deduction.
5. **Acknowledgment:** All valid SSLCOMMERZ callbacks (first or duplicate) return HTTP 200 to prevent SSLCOMMERZ from retrying.

### 10.1 Failed Payment Handling

| Scenario | Order `payment_status` | Stock Action | User Notification |
|----------|----------------------|--------------|-------------------|
| Invalid signature | `pending` | None | Payment error displayed |
| Amount mismatch | `pending` | None | Payment error displayed |
| User cancels checkout | `pending` | None | Cancellation message |
| Gateway timeout | `pending` | None | Retry option |
| Duplicate webhook (already paid) | `paid` (unchanged) | None (idempotent) | None |

---

## 11. Example JSON Documents

### 11.1 inventory_items (Pizza Base)

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
  "name": "Thin Crust",
  "category": "pizza_base",
  "stock_quantity": 50,
  "unit_price": 2.50,
  "low_stock_threshold": 10,
  "is_active": true,
  "created_at": "2026-12-05T10:00:00Z",
  "updated_at": "2026-12-05T10:00:00Z"
}
```

### 11.2 inventory_items (Vegetable)

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')",
  "name": "Mushrooms",
  "category": "vegetable",
  "stock_quantity": 3,
  "unit_price": 1.00,
  "low_stock_threshold": 5,
  "is_active": true,
  "created_at": "2026-12-05T10:00:00Z",
  "updated_at": "2026-12-05T10:00:00Z"
}
```

### 11.3 pizza_varieties

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9e0')",
  "name": "Margherita",
  "description": "Classic tomato sauce and mozzarella",
  "price": 8.99,
  "is_available": true,
  "created_at": "2026-12-05T10:00:00Z",
  "updated_at": "2026-12-05T10:00:00Z"
}
```

### 11.4 orders

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
  "user_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9a0')",
  "status": "In Kitchen",
  "payment_status": "paid",
  "total_amount": 12.49,
  "quantity": 1,
  "delivery_address": {
    "street": "123 Main St",
    "city": "Dhaka",
    "postal_code": "1200",
    "phone": "+8801712345678"
  },
  "sslcommerz_order_id": "sslcz_abc123xyz",
  "created_at": "2026-12-05T14:30:00Z",
  "updated_at": "2026-12-05T14:45:00Z"
}
```

### 11.5 order_items

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f1')",
  "order_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
  "base_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d0')",
  "sauce_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d1')",
  "cheese_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d2')",
  "quantity": 1,
  "unit_price": 8.99,
  "total_price": 8.99
}
```

### 11.6 order_vegetables

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f2')",
  "order_item_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f1')",
  "vegetable_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')"
}
```

### 11.7 payment_transactions

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f3')",
  "order_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
  "sslcommerz_order_id": "sslcz_abc123xyz",
  "transaction_id": "TRX_789012",
  "amount": 12.49,
  "currency": "BDT",
  "status": "paid",
  "gateway_response": {
    "status": "VALID",
    "tran_id": "TRX_789012",
    "amount": "12.49",
    "currency": "BDT"
  },
  "validation_status": "verified",
  "verified_at": "2026-12-05T14:35:00Z",
  "created_at": "2026-12-05T14:30:00Z",
  "updated_at": "2026-12-05T14:35:00Z"
}
```

### 11.8 order_status_audit

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f4')",
  "order_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f0')",
  "from_status": "Order Received",
  "to_status": "In Kitchen",
  "changed_by": "ObjectId('65f4a1b2c3d4e5f6a7b8c9b0')",
  "changed_at": "2026-12-05T14:45:00Z"
}
```

### 11.9 stock_adjustment_audit

```json
{
  "_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9f5')",
  "item_id": "ObjectId('65f4a1b2c3d4e5f6a7b8c9d5')",
  "previous_quantity": 3,
  "new_quantity": 20,
  "adjusted_by": "ObjectId('65f4a1b2c3d4e5f6a7b8c9b0')",
  "reason": "Restocked mushroom supply",
  "created_at": "2026-12-05T15:00:00Z"
}
```

---

## 12. Ambiguities and Open Questions

The following items are not explicitly defined in the client requirements and are documented here rather than inventing decisions:

| # | Item | Impact on Schema |
|---|------|-----------------|
| OQ-01 | Currency for all prices | `payment_transactions.currency` and `inventory_items.unit_price` store a currency code, but the specific currency (e.g., BDT, USD) is not specified. |
| OQ-02 | Delivery address fields | `orders.delivery_address` is included as optional based on the "Sent to Delivery" status implication, but the client did not explicitly specify delivery address fields. |
| OQ-03 | Pizza quantity per order | `orders.quantity` and `order_items.quantity` default to 1. Multi-quantity support is assumed but not confirmed. |
| OQ-04 | Stock deduction granularity for vegetables | Assumed: 1 unit per selected vegetable per pizza. Portion-based deduction is not specified. |
| OQ-05 | Order cancellation / stock restoration | No `Cancelled` status exists in requirements. Stock restoration on cancellation is not designed. |
| OQ-06 | Admin table model | Better Auth manages the `users` collection. Application references `users._id`. Whether admins share the same collection or have a separate table is a Better Auth implementation detail. |

---

## 13. Audit Summary

### 13.1 Completeness Check

| Requirement | Schema Support | Collection |
|-------------|---------------|------------|
| U1–U3: Auth (registration, login, reset) | Better Auth collections | `users`, `sessions`, `verifications` |
| U4: Pizza varieties | `pizza_varieties` | ✅ |
| U5–U8: Pizza customization | `inventory_items`, `order_items`, `order_vegetables` | ✅ |
| U9: Order summary | Price snapshot in `order_items` and `orders` | ✅ |
| U10: SSLCOMMERZ payment | `payment_transactions` | ✅ |
| U11: Order tracking (3 states) | `orders.status` + `order_status_audit` | ✅ |
| A1: Admin login | Better Auth `users` (role: ADMIN) | ✅ |
| A2–A3: Inventory dashboard/categories | `inventory_items` with `category` | ✅ |
| A4: Automatic stock deduction | Atomic MongoDB transaction after payment | ✅ |
| A5: Manual stock update | `stock_adjustment_audit` + `inventory_items` | ✅ |
| A6: Configurable threshold | `inventory_items.low_stock_threshold` | ✅ |
| A7: Low-stock email notifications | `email_logs` + `cron_job_logs` | ✅ |
| A8: Order management dashboard | `orders` + `order_status_audit` | ✅ |
| A9: Admin status updates | `orders.status` transitions + audit | ✅ |
| A10: Real-time status updates | `orders.status` read by Socket.IO | ✅ |

### 13.2 No Duplication

- No collection stores redundant data that could be derived.
- Price snapshots (`unit_price`, `total_price`, `total_amount`) are intentionally duplicated from `inventory_items` at order time to preserve historical pricing (this is a deliberate design choice, not duplication error).
- Better Auth collections are not duplicated by the application.

### 13.3 No Missing References

- All `ObjectId` references point to existing collections.
- `user_id`, `changed_by`, `adjusted_by` reference Better Auth's `users._id`.
- `base_id`, `sauce_id`, `cheese_id`, `vegetable_id` reference `inventory_items._id` with category validation at the application layer.
- `order_id` references `orders._id`.
- `order_item_id` references `order_items._id`.

### 13.4 Scalability

- Indexes support all major query patterns (user orders, ingredient lookup, payment lookup, low-stock queries).
- Compound unique index on `order_vegetables` prevents data duplication.
- Sparse unique index on `sslcommerz_order_id` allows orders without payment records.
- MongoDB transactions ensure atomic inventory operations under concurrent load.
- Audit collections (`order_status_audit`, `stock_adjustment_audit`) grow append-only and can be archived separately if needed.

### 13.5 Rules Compliance

- ✅ No application code written
- ✅ No packages installed
- ✅ No actual database collections created
- ✅ Technology stack unchanged (MongoDB + Mongoose)
- ✅ No TypeScript
- ✅ No Zod
- ✅ No Razorpay
- ✅ No passwords stored manually (Better Auth manages)
- ✅ No card numbers, CVV, or sensitive card data stored
- ✅ All business rules followed
- ✅ Ambiguities documented separately

---
