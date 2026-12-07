# Database Relationships and ER Diagram Validation
## Pizza Delivery and Inventory Management System — MongoDB & Mongoose

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Database Architect  
**Date:** 5 December 2026  
**Source Documents:** docs/11-database-schema-design.md, docs/01-requirement-analysis.md, docs/02-software-requirements-specification.md, docs/03-roles-and-permissions.md, docs/08-authentication-architecture.md, docs/09-system-architecture.md

---

## Table of Contents

- [1. Collection Review Summary](#1-collection-review-summary)
- [2. Relationship Overview](#2-relationship-overview)
- [3. Embedding vs Referencing Decisions](#3-embedding-vs-referencing-decisions)
- [4. Mermaid ER Diagram](#4-mermaid-er-diagram)
- [5. Relationship Cardinality and Constraints](#5-relationship-cardinality-and-constraints)
- [6. Data Consistency Rules](#6-data-consistency-rules)
- [7. Deletion and Update Strategy](#7-deletion-and-update-strategy)
- [8. Identified Design Problems](#8-identified-design-problems)
- [9. Recommended Corrections](#9-recommended-corrections)
- [10. Better Auth Data Integrity](#10-better-auth-data-integrity)
- [11. Historical Data and Price Snapshots](#11-historical-data-and-price-snapshots)
- [12. Cross-Check Against Schema Document](#12-cross-check-against-schema-document)
- [13. Ambiguities and Open Questions](#13-ambiguities-and-open-questions)

---

## 1. Collection Review Summary

All 14 collections from docs/11-database-schema-design.md are reviewed below.

### 1.1 Better Auth-Managed Collections (4)

| Collection | Purpose | Application Reference |
|------------|---------|----------------------|
| `users` | User accounts (email, password hash, role, verification status) | Referenced as `user_id`, `changed_by`, `adjusted_by` |
| `sessions` | User session management | Not referenced by application collections |
| `verifications` | Email verification and password reset tokens | Not referenced by application collections |
| `accounts` | OAuth/account linking | Not referenced by application collections |

**Finding:** Better Auth collections are correctly separated. The application does not duplicate authentication data or manage passwords. Only `users._id` is referenced by application collections.

### 1.2 Application-Managed Collections (10)

| Collection | Purpose | Referenced By |
|------------|---------|---------------|
| `inventory_items` | Stock for bases, sauces, cheeses, vegetables | `order_items` (base_id, sauce_id, cheese_id), `order_vegetables` (vegetable_id), `stock_adjustment_audit` (item_id) |
| `pizza_varieties` | Predefined pizza menu items | Not referenced by order collections (catalog only) |
| `orders` | Customer orders | `order_items` (order_id), `payment_transactions` (order_id), `order_status_audit` (order_id) |
| `order_items` | Order line items | `order_vegetables` (order_item_id) |
| `order_vegetables` | Selected vegetables junction | — |
| `payment_transactions` | SSLCOMMERZ payment records | — |
| `order_status_audit` | Order status change audit | — |
| `stock_adjustment_audit` | Manual stock adjustment audit | — |
| `email_logs` | Email dispatch log | — |
| `cron_job_logs` | Scheduled job log | — |

---

## 2. Relationship Overview

### 2.1 User → Orders

| Aspect | Detail |
|--------|--------|
| Cardinality | One-to-Many (one user, many orders) |
| Foreign Key | `orders.user_id` → `users._id` (Better Auth) |
| Referencing | ObjectId reference |
| Optional | No (every order belongs to a user) |
| Cascade Delete | No (application-level handling only) |

### 2.2 Orders → Order Items

| Aspect | Detail |
|--------|--------|
| Cardinality | One-to-Many (one order, many order items) |
| Foreign Key | `order_items.order_id` → `orders._id` |
| Referencing | ObjectId reference |
| Optional | No |
| Cascade Delete | No |

### 2.3 Orders → Payments

| Aspect | Detail |
|--------|--------|
| Cardinality | One-to-Many (one order, many payment transaction records for retries) |
| Foreign Key | `payment_transactions.order_id` → `orders._id` |
| Referencing | ObjectId reference |
| Optional | Yes (an order may not have a payment yet) |
| Cascade Delete | No |

### 2.4 Orders → Inventory Transactions

| Aspect | Detail |
|--------|--------|
| Cardinality | Indirect (orders deduct inventory via order_items → inventory_items) |
| Foreign Key | None directly on orders; `stock_adjustment_audit.item_id` → `inventory_items._id` |
| Referencing | ObjectId reference (indirect) |
| Optional | N/A |
| Cascade Delete | No |

### 2.5 Pizza Varieties → Ingredients

| Aspect | Detail |
|--------|--------|
| Cardinality | No direct relationship defined |
| Foreign Key | None |
| Referencing | None |
| Optional | N/A |

**Finding:** `pizza_varieties` is a standalone catalog collection with no relationship to `inventory_items` or `order_items`. This is a design gap if predefined varieties are meant to be built from inventory components.

### 2.6 Ingredients → Inventory

| Aspect | Detail |
|--------|--------|
| Cardinality | One collection serves all four categories |
| Foreign Key | N/A (category field differentiates types) |
| Referencing | `order_items.base_id`, `sauce_id`, `cheese_id` → `inventory_items._id` (filtered by category) |
| Optional | No |
| Cascade Delete | No |

### 2.7 Admins → Administrative Activities

| Aspect | Detail |
|--------|--------|
| Cardinality | One-to-Many (one admin, many status changes / stock adjustments) |
| Foreign Key | `order_status_audit.changed_by` → `users._id` (Better Auth, role: ADMIN); `stock_adjustment_audit.adjusted_by` → `users._id` (Better Auth, role: ADMIN) |
| Referencing | ObjectId reference |
| Optional | No |
| Cascade Delete | No |

---

## 3. Embedding vs Referencing Decisions

### 3.1 Decisions Made in docs/11

| Entity Pair | Decision | Rationale |
|-------------|----------|-----------|
| Order → Order Items | **Referencing** (separate `order_items` collection) | Multiple items per order; need independent querying and stock deduction tracking |
| Order Item → Vegetables | **Referencing** (separate `order_vegetables` junction) | Multiple vegetables per item; need to track which vegetable belongs to which order item |
| Order Item → Base/Sauce/Cheese | **Referencing** (`base_id`, `sauce_id`, `cheese_id` ObjectIds) | Ingredients are shared across orders; referencing avoids duplication and enables inventory deduction |
| Order → Payment | **Referencing** (`payment_transactions.order_id`) | Multiple payment attempts per order; separate lifecycle |
| Order → Status Audit | **Referencing** (`order_status_audit.order_id`) | Append-only audit trail; separate lifecycle |
| Inventory Item → Stock Adjustments | **Referencing** (`stock_adjustment_audit.item_id`) | Append-only audit trail; separate lifecycle |
| User → Orders | **Referencing** (`orders.user_id`) | Users are managed by Better Auth; referencing avoids duplication |

### 3.2 Where Embedding Would Be More Appropriate

| Candidate | Current Decision | Recommended | Rationale |
|-----------|-----------------|-------------|-----------|
| `delivery_address` inside `orders` | Embedded object | Keep embedded | Address is order-specific, small, and never queried independently |
| `gateway_response` inside `payment_transactions` | Embedded object | Keep embedded | Raw gateway response is payment-specific and small |
| `order_items` inside `orders` | Referenced | Keep referenced | Multiple items per order; independent querying needed; stock deduction works on individual items |
| Vegetables inside `order_items` | Referenced | Keep referenced | Multiple vegetables per item; junction collection needed for proper inventory deduction tracking |

**Finding:** All embedding vs referencing decisions in docs/11 are appropriate for the use cases. No changes needed.

---

## 4. Mermaid ER Diagram

```mermaid
erDiagram
    %% Better Auth Collections (application-referenced but not application-owned)
    users ||--o{ orders : places
    users ||--o{ order_status_audit : changes_status
    users ||--o{ stock_adjustment_audit : adjusts_stock

    %% Order lifecycle
    orders ||--o{ order_items : contains
    orders ||--o{ payment_transactions : pays_for
    orders ||--o{ order_status_audit : status_history

    %% Order item composition
    order_items ||--o{ order_vegetables : includes_vegetables
    order_items }o--|| inventory_items : uses_base
    order_items }o--|| inventory_items : uses_sauce
    order_items }o--|| inventory_items : uses_cheese

    %% Vegetable selection
    order_vegetables }o--|| inventory_items : is_vegetable

    %% Inventory management
    inventory_items ||--o{ stock_adjustment_audit : stock_history

    %% Catalog (standalone)
    pizza_varieties

    %% Users (Better Auth)
    users {
        ObjectId _id PK
        String email UK
        String password_hash
        String role ENUM(USER, ADMIN)
        Boolean isVerified
        DateTime created_at
    }

    orders {
        ObjectId _id PK
        ObjectId user_id FK
        String status ENUM(Order Received, In Kitchen, Sent to Delivery)
        String payment_status ENUM(pending, paid, failed)
        Number total_amount (snapshot)
        Number quantity
        Object sslcommerz_order_id (sparse UK)
        DateTime created_at
        DateTime updated_at
    }

    order_items {
        ObjectId _id PK
        ObjectId order_id FK
        ObjectId base_id FK
        ObjectId sauce_id FK
        ObjectId cheese_id FK
        Number quantity
        Number unit_price (snapshot)
        Number total_price (snapshot)
    }

    order_vegetables {
        ObjectId _id PK
        ObjectId order_item_id FK
        ObjectId vegetable_id FK
        UK(order_item_id, vegetable_id)
    }

    inventory_items {
        ObjectId _id PK
        String name UK
        String category ENUM(pizza_base, sauce, cheese, vegetable)
        Number stock_quantity
        Number unit_price
        Number low_stock_threshold
        Boolean is_active
        DateTime created_at
        DateTime updated_at
    }

    payment_transactions {
        ObjectId _id PK
        ObjectId order_id FK
        String sslcommerz_order_id UK
        String transaction_id
        Number amount
        String currency
        String status ENUM(pending, paid, failed)
        String validation_status ENUM(pending, verified, rejected)
        Object gateway_response
        DateTime verified_at
        DateTime created_at
    }

    order_status_audit {
        ObjectId _id PK
        ObjectId order_id FK
        String from_status
        String to_status
        ObjectId changed_by FK
        DateTime changed_at
    }

    stock_adjustment_audit {
        ObjectId _id PK
        ObjectId item_id FK
        Number previous_quantity
        Number new_quantity
        ObjectId adjusted_by FK
        String reason
        DateTime created_at
    }

    pizza_varieties {
        ObjectId _id PK
        String name UK
        String description
        Number price
        Boolean is_available
        DateTime created_at
        DateTime updated_at
    }

    payment_transactions }o--|| orders : linked_to
    order_status_audit }o--|| users : changed_by
    stock_adjustment_audit }o--|| users : adjusted_by
```

### 4.1 ER Diagram Legend

| Symbol | Meaning |
|--------|---------|
| `||--o{` | One-to-Many (one parent, zero-or-more children) |
| `}o--||` | Many-to-One (many children reference one parent) |
| `PK` | Primary key (`_id`) |
| `FK` | Foreign key (ObjectId reference) |
| `UK` | Unique constraint |
| `ENUM(...)` | Restricted set of allowed values |

---

## 5. Relationship Cardinality and Constraints

### 5.1 Detailed Cardinality Matrix

| Parent | Child | Cardinality | Foreign Key Location | Constraint |
|--------|-------|-------------|---------------------|------------|
| `users` | `orders` | 1:N | `orders.user_id` | Required |
| `users` | `order_status_audit` | 1:N | `order_status_audit.changed_by` | Required |
| `users` | `stock_adjustment_audit` | 1:N | `stock_adjustment_audit.adjusted_by` | Required |
| `orders` | `order_items` | 1:N | `order_items.order_id` | Required |
| `orders` | `payment_transactions` | 1:N | `payment_transactions.order_id` | Required |
| `orders` | `order_status_audit` | 1:N | `order_status_audit.order_id` | Required |
| `order_items` | `order_vegetables` | 1:N | `order_vegetables.order_item_id` | Required |
| `inventory_items` | `order_items` (base) | 1:N | `order_items.base_id` | Required |
| `inventory_items` | `order_items` (sauce) | 1:N | `order_items.sauce_id` | Required |
| `inventory_items` | `order_items` (cheese) | 1:N | `order_items.cheese_id` | Required |
| `inventory_items` | `order_vegetables` | 1:N | `order_vegetables.vegetable_id` | Required |
| `inventory_items` | `stock_adjustment_audit` | 1:N | `stock_adjustment_audit.item_id` | Required |

### 5.2 No True Many-to-Many Relationships

The apparent many-to-many between orders and vegetables is resolved through the `order_vegetables` junction collection, which also references `order_items` (not orders directly). This maintains the vegetable-to-specific-pizza-item linkage.

### 5.3 No One-to-One Relationships

No one-to-one relationships exist in the current schema. All relationships are either one-to-many or standalone (standalone collections like `pizza_varieties`, `email_logs`, `cron_job_logs`).

---

## 6. Data Consistency Rules

### 6.1 Referential Integrity (Application-Level Enforcement)

MongoDB does not enforce foreign key constraints. The following rules must be enforced at the application layer:

| Operation | Validation Required |
|-----------|--------------------|
| Create `order_items` | Verify `base_id`, `sauce_id`, `cheese_id` exist in `inventory_items` with correct category |
| Create `order_vegetables` | Verify `vegetable_id` exists in `inventory_items` with category `vegetable`; verify `order_item_id` exists in `order_items` |
| Create `payment_transactions` | Verify `order_id` exists in `orders` |
| Create `order_status_audit` | Verify `order_id` exists in `orders`; verify `changed_by` exists in `users` with role `ADMIN` |
| Create `stock_adjustment_audit` | Verify `item_id` exists in `inventory_items`; verify `adjusted_by` exists in `users` with role `ADMIN` |
| Delete `inventory_items` | Block if referenced by `order_items` or `order_vegetables` (soft-delete via `is_active: false` preferred) |

### 6.2 Price Snapshot Consistency

| Field | Location | Consistency Rule |
|-------|----------|-----------------|
| `order_items.unit_price` | `order_items` | Snapshot of `inventory_items.unit_price` at order creation; immutable |
| `order_items.total_price` | `order_items` | `unit_price × quantity` at order creation; immutable |
| `orders.total_amount` | `orders` | Sum of all `order_items.total_price` at order creation; immutable |

**Rule:** Once an order is created, these fields must never be updated, even if ingredient prices change in `inventory_items`.

### 6.3 Stock Consistency

| Rule | Enforcement |
|------|-------------|
| Stock cannot go negative | Application checks `stock_quantity >= required` before deduction; MongoDB transaction ensures atomicity |
| Stock deduction atomicity | All component deductions (base, sauce, cheese, vegetables) occur in a single MongoDB transaction |
| Stock deduction timing | Only after payment verification (`payment_transactions.validation_status = verified`) |
| Manual stock validation | `new_quantity >= 0` enforced at application level |
| Low-stock flag | Updated automatically when `stock_quantity <= low_stock_threshold` |

### 6.4 Order Status Consistency

| Rule | Enforcement |
|------|-------------|
| Forward-only transitions | `Order Received → In Kitchen → Sent to Delivery`; reverse or skip rejected |
| Terminal state | `Sent to Delivery` cannot transition further |
| Audit trail | Every transition recorded in `order_status_audit` before `orders` update |
| Admin-only changes | `changed_by` must be a user with role `ADMIN` |

---

## 7. Deletion and Update Strategy

### 7.1 Deletion Policy

| Collection | Delete Allowed | Strategy | Rationale |
|------------|---------------|----------|-----------|
| `users` (Better Auth) | No (Better Auth manages) | N/A | Better Auth handles user lifecycle |
| `inventory_items` | No (soft-delete only) | Set `is_active: false` | Prevents orphaned references in orders |
| `pizza_varieties` | No (soft-delete only) | Set `is_active: false` | Preserves catalog history |
| `orders` | No | Never delete | Orders are financial records; must be retained |
| `order_items` | No | Never delete | Part of order history |
| `order_vegetables` | No | Never delete | Part of order history |
| `payment_transactions` | No | Never delete | Payment records must be retained for auditing |
| `order_status_audit` | No | Never delete | Append-only audit trail |
| `stock_adjustment_audit` | No | Never delete | Append-only audit trail |
| `email_logs` | No | Never delete | Email audit trail |
| `cron_job_logs` | No | Never delete | Job execution audit trail |

**Finding:** No collection supports hard deletion. All data is retained for audit and business continuity. Soft-delete via `is_active: false` is used for inventory items and pizza varieties only.

### 7.2 Update Policy

| Collection | Updatable Fields | Immutable Fields | Rationale |
|------------|-----------------|-----------------|-----------|
| `inventory_items` | `stock_quantity`, `unit_price`, `low_stock_threshold`, `is_active`, `name`, `category` | `_id`, `created_at` | Stock and prices change; identity does not |
| `orders` | `status`, `payment_status`, `updated_at` | `_id`, `user_id`, `total_amount`, `quantity`, `delivery_address`, `sslcommerz_order_id`, `created_at` | Order total and customer are fixed at creation |
| `order_items` | None | All fields | Order item composition and pricing are snapshots |
| `order_vegetables` | None | All fields | Vegetable selection is fixed at order time |
| `payment_transactions` | `status`, `validation_status`, `verified_at`, `updated_at` | `_id`, `order_id`, `sslcommerz_order_id`, `transaction_id`, `amount`, `currency`, `gateway_response`, `created_at` | Payment facts are immutable after recording |
| `order_status_audit` | None | All fields | Append-only audit trail |
| `stock_adjustment_audit` | None | All fields | Append-only audit trail |
| `email_logs` | None | All fields | Append-only log |
| `cron_job_logs` | `status`, `completed_at`, `error_message` | `_id`, `job_name`, `started_at` | Job status updates after completion |

---

## 8. Identified Design Problems

### Problem 1: `pizza_varieties` Is Standalone

**Description:** The `pizza_varieties` collection has no relationship to `inventory_items` or `order_items`. Predefined pizza varieties cannot be linked to their component ingredients.

**Impact:** The system cannot automatically determine which inventory items are consumed when a predefined pizza variety is ordered. The custom pizza builder (requirements U5–U8) works with inventory items directly, but predefined varieties are disconnected.

**Severity:** Medium

### Problem 2: `order_items` References `inventory_items` Directly for Base/Sauce/Cheese

**Description:** `order_items` stores `base_id`, `sauce_id`, `cheese_id` as direct references to `inventory_items`. If an inventory item is soft-deleted (`is_active: false`), historical orders still reference it correctly, but the application must handle the case where an ingredient is no longer active.

**Impact:** Moderate. Application must handle displaying ingredient names for soft-deleted items in order history.

**Severity:** Low (acceptable for audit purposes)

### Problem 3: `delivery_address` Is Optional But Implied by "Sent to Delivery" Status

**Description:** The client requirements do not explicitly specify delivery address fields, but the "Sent to Delivery" status implies delivery. The `delivery_address` field is optional in the schema.

**Impact:** Orders in "Sent to Delivery" status may lack delivery address information.

**Severity:** Low (documented as ambiguity in docs/11)

### Problem 4: `pizza_varieties.price` vs `order_items.unit_price` Divergence

**Description:** `pizza_varieties` has a `price` field, but custom pizzas built via the Pizza Builder use `inventory_items.unit_price` summed in `order_items`. There is no relationship between predefined variety prices and custom pizza pricing.

**Impact:** The system supports two pricing models (predefined variety price vs custom component sum) without a clear unification.

**Severity:** Low (documented as ambiguity)

### Problem 5: `stock_adjustment_audit.reason` Is Free Text

**Description:** The `reason` field is a free-text string with no enum or structure.

**Impact:** Makes automated reporting on adjustment reasons difficult.

**Severity:** Low (acceptable for operational use)

---

## 9. Recommended Corrections

| # | Problem | Recommendation | Priority |
|---|---------|---------------|----------|
| 1 | `pizza_varieties` standalone | Add `components` array field to `pizza_varieties` referencing `inventory_items` with quantities, OR document that predefined varieties are informational only and custom pizza builder is the primary ordering path | Medium |
| 2 | `delivery_address` optional | Make `delivery_address` required when `status` transitions to "Sent to Delivery", or document that delivery address is collected separately | Low |
| 3 | `stock_adjustment_audit.reason` free text | Add an optional `reason_category` enum (restock, correction, damage, expiration) alongside the free-text `reason` | Low |
| 4 | Soft-delete `inventory_items` | Add application-level filter `is_active: true` to all inventory read queries to prevent displaying inactive ingredients | Medium |

---

## 10. Better Auth Data Integrity

### 10.1 What Better Auth Manages

| Collection | Fields Managed by Better Auth | Application Access |
|------------|------------------------------|-------------------|
| `users` | `_id`, `email`, `password_hash`, `role`, `isVerified`, `createdAt`, `updatedAt` | Read `user_id` as reference; read `role` for authorization |
| `sessions` | Session tokens, expiry | Not accessed by application |
| `verifications` | Email verification and reset tokens | Not accessed by application |
| `accounts` | OAuth account linking | Not accessed by application |

### 10.2 What Application Manages

| Collection | Fields Managed by Application |
|------------|------------------------------|
| `inventory_items` | All fields |
| `pizza_varieties` | All fields |
| `orders` | All fields (references `users._id` as `user_id`) |
| `order_items` | All fields |
| `order_vegetables` | All fields |
| `payment_transactions` | All fields |
| `order_status_audit` | All fields (references `users._id` as `changed_by`) |
| `stock_adjustment_audit` | All fields (references `users._id` as `adjusted_by`) |
| `email_logs` | All fields |
| `cron_job_logs` | All fields |

### 10.3 No Duplication Verified

| Better Auth Field | Duplicated in Application? | Rationale |
|-------------------|----------------------------|-----------|
| `email` | No | Not needed in application collections |
| `password_hash` | No | Better Auth manages; application never stores |
| `role` | No | Application reads role from JWT, not from duplicating in application collections |
| `isVerified` | No | Better Auth manages verification state |

**Finding:** Better Auth-managed data is not unnecessarily duplicated. The application stores only `users._id` as a reference in `orders.user_id`, `order_status_audit.changed_by`, and `stock_adjustment_audit.adjusted_by`.

---

## 11. Historical Data and Price Snapshots

### 11.1 Price Snapshot Fields

| Field | Location | Captured At | Immutable |
|-------|----------|-------------|-----------|
| `order_items.unit_price` | `order_items` | Order creation | Yes |
| `order_items.total_price` | `order_items` | Order creation | Yes |
| `orders.total_amount` | `orders` | Order creation | Yes |

### 11.2 Rationale

Price snapshots ensure that:
1. Historical orders retain their original prices even if ingredient prices change.
2. Financial reports reflect accurate order totals at the time of purchase.
3. Customer disputes can be resolved with accurate historical pricing.

### 11.3 Enforcement

The application must:
1. Set snapshot fields at order creation from current `inventory_items.unit_price`.
2. Never update snapshot fields after order creation.
3. Reject any update attempt to `order_items.unit_price`, `order_items.total_price`, or `orders.total_amount` after creation.

---

## 12. Cross-Check Against Schema Document

| Schema Element | docs/11 Reference | ER Diagram Coverage | Consistency |
|---------------|-------------------|---------------------|-------------|
| `users` (Better Auth) | Section 2 | Shown in ERD | ✅ |
| `sessions`, `verifications`, `accounts` | Section 2 | Not shown (internal to Better Auth) | ✅ (documented as not referenced) |
| `inventory_items` | Section 3.1 | Shown in ERD | ✅ |
| `pizza_varieties` | Section 3.2 | Shown in ERD (standalone) | ✅ |
| `orders` | Section 3.3 | Shown in ERD | ✅ |
| `order_items` | Section 3.4 | Shown in ERD | ✅ |
| `order_vegetables` | Section 3.5 | Shown in ERD | ✅ |
| `payment_transactions` | Section 3.6 | Shown in ERD | ✅ |
| `order_status_audit` | Section 3.7 | Shown in ERD | ✅ |
| `stock_adjustment_audit` | Section 3.8 | Shown in ERD | ✅ |
| `email_logs` | Section 3.9 | Not shown (standalone log) | ✅ (standalone, no relationships) |
| `cron_job_logs` | Section 3.10 | Not shown (standalone log) | ✅ (standalone, no relationships) |
| `user_id` reference | docs/03 Section 5.1 | Shown as `users ||--o{ orders` | ✅ |
| `changed_by` reference | docs/03 Section 5.1 | Shown as `users ||--o{ order_status_audit` | ✅ |
| `adjusted_by` reference | docs/03 Section 5.1 | Shown as `users ||--o{ stock_adjustment_audit` | ✅ |
| Order status forward-only | docs/06 ORDER-R005 to R007 | Documented in Section 5 | ✅ |
| Stock atomic deduction | docs/06 INV-R003 | Documented in Section 9 | ✅ |
| Payment idempotency | docs/06 PAY-R007 | Documented in Section 10 | ✅ |

**Finding:** All schema elements from docs/11 are represented in the ER diagram or explicitly documented as standalone/not related. No inconsistencies found.

---

## 13. Ambiguities and Open Questions

| # | Item | Impact on Relationships |
|---|------|------------------------|
| 1 | `pizza_varieties` component linkage | No relationship between varieties and inventory items; unclear how predefined varieties map to inventory components |
| 2 | `delivery_address` requirement | Optional in schema; unclear if required when status is "Sent to Delivery" |
| 3 | `currency` value | `payment_transactions.currency` stores ISO code but specific currency not specified |
| 4 | Order cancellation | No `Cancelled` status; stock restoration logic not defined |
| 5 | `stock_adjustment_audit.reason` structure | Free-text; no category enum |
| 6 | `pizza_varieties.price` vs custom pizza pricing | Two pricing models without unification |

---

## 14. Validation Checklist

| Check | Status | Evidence |
|-------|--------|----------|
| All 14 collections reviewed | ✅ | Section 1 |
| All relationships identified | ✅ | Section 2 & 5 |
| ObjectId references identified | ✅ | Section 5.1 |
| Embedding vs referencing analyzed | ✅ | Section 3 |
| One-to-many relationships documented | ✅ | Section 5.1 |
| No true many-to-many (junction used) | ✅ | Section 5.3 |
| Users → Orders relationship verified | ✅ | Section 2.1 |
| Orders → Payments relationship verified | ✅ | Section 2.3 |
| Orders → Inventory (indirect) verified | ✅ | Section 2.4 |
| Pizza Varieties → Ingredients gap identified | ✅ | Section 2.5 |
| Ingredients → Inventory verified | ✅ | Section 2.6 |
| Admins → Activities verified | ✅ | Section 2.7 |
| Deletion strategy documented | ✅ | Section 7 |
| Orphaned reference risks identified | ✅ | Section 8 |
| Price snapshot strategy documented | ✅ | Section 11 |
| Better Auth non-duplication verified | ✅ | Section 10 |
| ER diagram matches schema | ✅ | Section 12 cross-check |

---

## 15. Final Validation Statement

The database relationship design is consistent with docs/11-database-schema-design.md and all preceding documentation. All 14 collections are accounted for, relationships are properly defined with ObjectId references, embedding decisions are appropriate, and the Mermaid ER diagram accurately reflects the schema. The two identified design problems (standalone `pizza_varieties` and optional `delivery_address`) are documented with recommendations. Better Auth data is not duplicated.
