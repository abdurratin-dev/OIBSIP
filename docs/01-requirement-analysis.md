# Requirement Analysis — Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Software Architect & Business Analyst  
**Date:** 5 December 2026

---

## 1. Project Overview

The client requires a production-grade **Pizza Delivery and Inventory Management System**. The system serves two distinct user constituencies:

- **Customers (Users):** Register, authenticate, browse pizza varieties, build custom pizzas, place orders, pay via sslcommerz (test mode), and track order status in real time.
- **Administrators:** Manage inventory across four categories, manually update stock, receive low-stock alerts via automated email, and manage/update order statuses.

The application must enforce role-based separation between user and admin experiences, maintain inventory consistency, and provide real-time (polled or WebSocket-driven) order-status propagation to the customer dashboard.

---

## 2. Project Objectives

| Objective | Description |
|-----------|-------------|
| Secure user onboarding | Enable email-verified registration, Better Auth-based authentication, and password reset via email. |
| Customizable ordering | Allow users to build a pizza from a fixed menu of bases, sauces, cheeses, and vegetables, with an order summary presented before payment. |
| Integrated payments | Accept payments through sslcommerz in test mode before confirming an order. |
| Real-time order tracking | Display order lifecycle states (Order Received → In Kitchen → Sent to Delivery) to users, updated by admins and pushed/polled to the user dashboard. |
| Inventory management | Track stock across four inventory categories, deduct stock automatically after successful payment, support manual updates, and configure low-stock thresholds. |
| Proactive stock alerts | Send automated email notifications (via node-cron) when inventory falls below the configurable threshold. |
| Role separation | Maintain fully separate login and dashboard experiences for users and administrators. |

---

## 3. Client Requirements Summary

### 3.1 User Features

| ID | Requirement |
|----|-------------|
| U1 | User registration with email verification. |
| U2 | JWT-based login and authorization. |
| U3 | Forgot password with email reset link. |
| U4 | User dashboard displaying available pizza varieties. |
| U5 | Custom Pizza Builder: select one of 5 pizza bases. |
| U6 | Custom Pizza Builder: select one of 5 sauces. |
| U7 | Custom Pizza Builder: select one cheese type. |
| U8 | Custom Pizza Builder: select multiple vegetables. |
| U9 | Order summary displayed before payment. |
| U10 | sslcommerz payment integration in test mode. |
| U11 | Real-time order tracking with states: Order Received → In Kitchen → Sent to Delivery. |

### 3.2 Admin Features

| ID | Requirement |
|----|-------------|
| A1 | Separate admin login. |
| A2 | Inventory dashboard. |
| A3 | Inventory categories: pizza bases, sauces, cheeses, vegetables. |
| A4 | Automatic stock deduction after successful payment. |
| A5 | Manual stock update. |
| A6 | Configurable low-stock threshold. |
| A7 | Automated email notifications using node-cron. |
| A8 | Order management dashboard. |
| A9 | Admin can update order status. |
| A10 | User dashboard receives real-time status updates using polling or WebSockets. |

---

## 4. User Features Detail

### 4.1 Authentication and Account Management

- **Registration (U1):** New users register with email and password. Account activation/verification is triggered by email before the account is usable.
- **Login (U2):** Better Auth-based authentication. A JWT is issued on successful login (via Better Auth JWT Plugin) and used to authorize subsequent requests to the Express backend.
- **Password Reset (U3):** Forgot-password flow generates a time-bound reset link sent by email; the user can set a new password after validating the link.

### 4.2 Catalog and Ordering

- **Dashboard (U4):** Displays the list of available pizza varieties (base menu items).
- **Custom Pizza Builder (U5–U8):**
  - Choose exactly one pizza base from a fixed set of five.
  - Choose exactly one sauce from a fixed set of five.
  - Choose exactly one cheese type.
  - Choose zero or more vegetables (multiple selection).
- **Order Summary (U9):** Before payment, the user reviews the configured pizza, quantity, itemized prices, and total amount.

### 4.3 Payment

- **sslcommerz (U10):** Integration in **test mode only**. Orders are created in sslcommerz, payment is captured, and the system verifies the payment before marking the order as successful. No real money movement is involved in this phase.

### 4.4 Order Tracking

- **Lifecycle (U11):** An order progresses through three discrete states:
  1. Order Received
  2. In Kitchen
  3. Sent to Delivery
- Status changes originate from the admin side and are reflected on the user dashboard.

---

## 5. Admin Features Detail

### 5.1 Administration Access

- **Separate Admin Login (A1):** Distinct authentication path for administrators, separate from user registration/login. Admin credentials and roles must be isolated from customer accounts.

### 5.2 Inventory Management

- **Inventory Dashboard (A2):** Central view of current stock levels across all categories.
- **Categories (A3):** Four inventory categories are tracked:
  1. Pizza bases
  2. Sauces
  3. Cheeses
  4. Vegetables
- **Automatic Stock Deduction (A4):** After a successful payment, the system automatically decrements stock for the base, sauce, cheese, and selected vegetables used in the ordered pizza.
- **Manual Stock Update (A5):** Admins can manually adjust stock quantities (e.g., restocking, corrections).
- **Low-Stock Threshold (A6):** A configurable threshold defines when an item is considered low on stock. The value must be adjustable (not hard-coded).

### 5.3 Notifications

- **Automated Email (A7):** Scheduled jobs powered by **node-cron** periodically check inventory and send email notifications to admins when items fall below the low-stock threshold.

### 5.4 Order Management

- **Order Management Dashboard (A8):** View all customer orders with their current status.
- **Status Updates (A9):** Admin can transition an order between the defined states (Order Received, In Kitchen, Sent to Delivery).
- **Real-Time Propagation (A10):** Status updates must reach the user dashboard in near real time, implemented via **Socket.IO** (see docs/00-technology-decisions.md).

---

## 6. External Integrations

| Integration | Purpose | Mode / Notes |
|-------------|---------|--------------|
| Email service | Registration verification, password reset links, low-stock alerts | SMTP or third-party email provider (to be selected) |
| sslcommerz | Payment processing | **Test mode** only; production keys not required in scope |
| node-cron | Scheduled low-stock checks and email triggers | Server-side cron, not an external SaaS |

---

## 7. System Modules

The system decomposes into the following major modules:

### 7.1 User-Facing Modules
1. **Authentication Module** — Registration, email verification, JWT login, forgot password, password reset.
2. **Catalog Module** — Pizza varieties listing and custom pizza builder (bases, sauces, cheeses, vegetables).
3. **Order Module** — Order creation, order summary, payment initiation, order lifecycle tracking.
4. **Payment Module** — sslcommerz integration (test mode), payment verification, order confirmation.
5. **Tracking Module** — Real-time status updates to the user dashboard via Socket.IO.

### 7.2 Admin-Facing Modules
1. **Admin Authentication Module** — Separate admin login and authorization.
2. **Inventory Module** — Inventory dashboard, four-category stock tracking, manual stock updates, low-stock threshold configuration.
3. **Notification Module** — node-cron scheduled jobs, low-stock email alerts.
4. **Order Management Module** — Order listing, admin status updates.

### 7.3 Shared / Platform Modules
1. **Notification Service** — Email dispatch (shared by user auth and admin alerts).
2. **Database / Persistence Layer** — Users, admins, inventory items, orders, order items.
3. **Authorization Middleware** — JWT validation and role-based access control (user vs. admin).

---

## 8. Requirement Dependencies

The following features depend on others and must be implemented/sequenced accordingly:

| Dependent Feature | Depends On | Rationale |
|-------------------|------------|-----------|
| U4 (Pizza varieties dashboard) | Inventory Module (A2–A3) | "Available" varieties should reflect current stock; out-of-stock items may need to be hidden or flagged. |
| U5–U8 (Pizza Builder) | Inventory Module | Base, sauce, cheese, and vegetable options come from inventory categories. |
| U9 (Order summary) | U5–U8 | Summary requires the configured pizza selection and pricing. |
| U10 (sslcommerz payment) | U9 | Payment is initiated only after the user confirms the order summary. |
| A4 (Automatic stock deduction) | U10 (successful payment) | Stock is deducted only after payment verification succeeds. |
| A7 (Low-stock email) | A6 (threshold) + A2–A3 | Threshold must be configured before cron-based checks can evaluate stock levels. |
| A9 (Admin status update) | U10 / Order creation | An order must exist (and be paid/confirmed) before an admin can update its status. |
| A10 (Real-time status to user) | A9 + U11 | User tracking depends on admin-updated statuses being propagated. |
| U11 (Order tracking) | A9 | The three tracking states are meaningful only if an admin can change them. |
| U2/U3 (JWT login / reset) | U1 (registration) | A registered, email-verified user is required before login or reset applies. |

**Critical sequencing note:** Inventory data (bases, sauces, cheeses, vegetables) must be seeded before the Custom Pizza Builder and catalog can function. Payment success must precede automatic stock deduction.

---

## 9. Assumptions

The following assumptions are made because the client requirements do not explicitly address them. These should be validated with the client before development begins:

1. **Pizza pricing:** Each base, sauce, cheese, and vegetable has a unit price; the order total is the sum of selected components (plus optional quantity multiplier). Pricing rules are not specified.
2. **Quantity:** Users may order more than one of the same custom pizza; the requirements mention "multiple vegetables" but do not specify pizza quantity handling.
3. **Admin seeding:** At least one admin account must exist (seeded or created via a setup flow) before admin features can be accessed.
4. **Email provider:** An SMTP server or transactional email API is available; credentials are to be provided by the client or environment.
5. **sslcommerz credentials:** Test-mode sslcommerz API keys will be provided; no production payment flow is in scope.
6. **Stock deduction granularity:** Stock is deducted per ordered pizza component (one unit of base, one unit of sauce, one unit of cheese, and one unit per selected vegetable per pizza). Whether vegetables are deducted per unit or per topping selection is unspecified.
7. **Real-time mechanism:** Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md).
8. **Order status transitions:** Only the three listed states exist; no "Cancelled," "Delivered," or "Refunded" states are specified.
9. **Concurrency:** Stock deduction must be atomic to prevent overselling when multiple users order simultaneously; this is inferred from "automatic stock deduction after successful payment" but not explicitly stated.
10. **Verification email timing:** Email verification is required before login; whether verification expires or can be resent is unspecified (Better Auth manages verification token lifecycle).

---

## 10. Risks and Challenges

| Risk / Challenge | Description | Potential Mitigation |
|------------------|-------------|----------------------|
| **Stock overselling (race condition)** | Concurrent orders for low-stock items could deduct stock below zero if deduction is not atomic. | Use database transactions / atomic decrement operations; validate stock before and after payment. |
| **Payment-inventory inconsistency** | Payment succeeds but stock deduction fails (or vice versa), leading to inventory drift. | Wrap payment verification and stock deduction in a transaction; implement reconciliation jobs. |
| **sslcommerz test-mode limitations** | Test mode may not reflect all production payment webhooks/error scenarios. | Handle webhook failures gracefully; support manual order status correction by admin. |
| **Email delivery reliability** | Verification, reset, and low-stock emails may be delayed or marked as spam. | Use a reputable transactional email provider; implement retry logic and resend endpoints. |
| **Real-time status propagation latency** | Polling introduces delay and server load; WebSockets add connection-management complexity. | Choose polling for simplicity if update frequency is low; use WebSockets if near-instant updates are required. |
| **Role confusion between user and admin** | Shared authentication code paths could accidentally allow users to access admin endpoints. | Enforce strict role-based middleware; keep admin routes and JWT claims separate. |
| **Hard-coded low-stock threshold** | A non-configurable threshold would violate requirement A6. | Store threshold in database or config, with an admin UI to change it. |
| **Inventory-category coupling** | The pizza builder assumes exactly 5 bases, 5 sauces, and 1 cheese type; future menu changes may require schema changes. | Design inventory as data-driven categories rather than hard-coded options. |
| **Multiple vegetable stock deduction** | Ambiguity on whether each selected vegetable decrements stock by one unit or by portion size. | Clarify with client and define a consistent deduction rule. |

---

## 11. Open Questions (To Be Resolved with Client)

These questions must be answered before detailed design and implementation:

1. **Pricing model:** How is the price of a custom pizza calculated (sum of components, fixed base price + toppings, etc.)? Are there taxes/delivery charges?
2. **Pizza quantity:** Can users order multiple quantities of the same custom pizza in one order?
3. **Stock deduction rule for vegetables:** Is one unit deducted per selected vegetable per pizza, or per topping portion?
4. **Email provider:** Which SMTP service or transactional email API should be used (e.g., SendGrid, Mailgun, AWS SES, Gmail SMTP)?
5. **sslcommerz credentials:** Will test-mode API keys be provided, or should the integration use sandbox mock values during development?
6. **Admin onboarding:** How is the first admin account created (seeded database, setup wizard, manual DB insert)?
7. **Additional order statuses:** Are statuses such as "Cancelled," "Out for Delivery," "Delivered," or "Refunded" needed beyond the three specified?
8. **Low-stock notification recipients:** Who receives low-stock emails (all admins, a specific email address, configurable list)?
9. **Out-of-stock behavior:** Should out-of-stock bases/sauces/cheeses/vegetables be hidden from the Pizza Builder, or shown as unavailable?
10. **Verification expiry:** Email verification links and password-reset links expire after a configured duration (Better Auth manages token lifecycle; exact duration is an open question).

---

## 12. Final Analysis

The client requirements are **well-defined and complete for a minimum viable product (MVP)**. All major user-facing and admin-facing capabilities are explicitly stated:

- **User side:** registration with email verification, Better Auth login, password reset, catalog browsing, a five-option constrained custom pizza builder (one base, one sauce, one cheese, multiple vegetables), pre-payment order summary, sslcommerz test-mode payment, and three-state order tracking.
- **Admin side:** separate login, inventory dashboard across four categories, automatic post-payment stock deduction, manual stock updates, configurable low-stock threshold, node-cron automated email alerts, order management, admin status updates, and real-time status propagation to users via Socket.IO.

**No client requirement has been omitted** from this analysis.

**Key architectural implications:**
- Role separation between users and admins is fundamental and must be enforced at the authentication and authorization layer.
- Inventory is the central shared concern: it drives catalog availability, pizza-builder options, automatic stock deduction, and low-stock alerts.
- Payment success is the trigger point that connects the user order flow to the admin inventory flow.
- Real-time status propagation creates a dependency from admin order updates to the user dashboard.

**Primary gaps to resolve:** pricing, quantity, stock-deduction granularity, email provider, sslcommerz credentials, admin onboarding, and out-of-stock behavior. These are documented in Section 11 as open questions and should not be silently decided by the development team. Authentication technology (Better Auth) is finalized (see docs/00-technology-decisions.md and docs/08-authentication-architecture.md). The real-time transport mechanism is resolved as Socket.IO (see docs/00-technology-decisions.md).

**Recommended next step:** Review this document with the client, obtain answers to the open questions in Section 11, and validate the assumptions in Section 9 before proceeding to system design and implementation.