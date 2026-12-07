# Software Requirements Specification (SRS)
## Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Draft — For Client Review  
**Author:** Senior Business Analyst  
**Date:** 5 December 2026  
**Source Document:** docs/01-requirement-analysis.md

---

## Table of Contents

- [Part 1: Functional Requirements](#part-1-functional-requirements)
  - [1. Authentication](#1-authentication)
  - [2. User Dashboard](#2-user-dashboard)
  - [3. Pizza Management](#3-pizza-management)
  - [4. Pizza Customization](#4-pizza-customization)
  - [5. Order Management](#5-order-management)
  - [6. Payment Management](#6-payment-management)
  - [7. Inventory Management](#7-inventory-management)
  - [8. Admin Management](#8-admin-management)
  - [9. Real-time Tracking](#9-real-time-tracking)
  - [10. Email Notifications](#10-email-notifications)
- [Part 2: Non-Functional Requirements](#part-2-non-functional-requirements)
- [Part 3: Acceptance Criteria](#part-3-acceptance-criteria)
- [Assumptions](#assumptions)
- [Traceability to Client Requirements](#traceability-to-client-requirements)

---

## Part 1: Functional Requirements

All functional requirements below are derived exclusively from the client requirements documented in `docs/01-requirement-analysis.md`. Each requirement is assigned a unique ID (FR-001 through FR-030) and organized into the ten mandated categories.

Priority definitions:
- **High (P0):** Required for minimum viable product (MVP); blocks release if missing.
- **Medium (P1):** Required for production usability; post-MVP but pre-launch.
- **Low (P2):** Enhancement; may be deferred.

---

### 1. Authentication

#### FR-001: User Registration

- **Requirement ID:** FR-001
- **Requirement Name:** User Registration
- **Description:** A new user shall be able to create an account by providing an email address and password using Better Auth. The account shall not be usable until email verification is completed (see FR-002). Password hashing is managed by Better Auth internally.
- **Actor:** Unregistered User (Customer)
- **Preconditions:**
  - The user is not already logged in.
  - The email address provided is not already registered in the system.
- **Expected Behavior:**
  1. The system accepts a valid email and password meeting minimum complexity rules via Better Auth signUp.
  2. Better Auth creates a user record in an unverified state in MongoDB.
  3. Better Auth triggers a verification email (see FR-028).
  4. Better Auth returns a confirmation that registration was successful and verification is pending.
- **Acceptance Criteria:**
  - Registration with a new, valid email and password creates an unverified user account via Better Auth.
  - Registration with an already-registered email is rejected with a clear error message.
  - Registration with an invalid email format is rejected.
  - Registration with a password below minimum length is rejected.
  - The account cannot authenticate (FR-003) until email verification is completed.
  - Public registration never grants ADMIN privileges (role is always USER).
- **Priority:** High

#### FR-002: Email Verification

- **Requirement ID:** FR-002
- **Requirement Name:** Email Verification
- **Description:** The system shall verify a user's email address via a verification link sent by email using Better Auth before the account is activated for login.
- **Actor:** Unregistered User (Customer)
- **Preconditions:**
  - A user account exists in an unverified state (created via FR-001).
  - A verification email containing a time-bound token/link has been dispatched by Better Auth (FR-028).
- **Expected Behavior:**
  1. The user clicks the verification link in the email.
  2. Better Auth validates the token and marks the user account as verified.
  3. The user is redirected to a confirmation page or login page.
  4. Subsequent login attempts (FR-003) succeed for the now-verified account.
- **Acceptance Criteria:**
  - Clicking a valid, unexpired verification link activates the account via Better Auth.
  - Clicking an expired or invalid verification link is rejected with an error.
  - A verified user can log in via FR-003.
  - An unverified user cannot log in via FR-003.
- **Priority:** High

#### FR-003: User Login

- **Requirement ID:** FR-003
- **Requirement Name:** User Login (JWT-based via Better Auth)
- **Description:** A verified user shall be able to log in with email and password using Better Auth and receive a JSON Web Token (JWT) issued by Better Auth JWT Plugin used to authorize subsequent requests to the Express backend.
- **Actor:** Registered, Verified User (Customer)
- **Preconditions:**
  - The user account exists and is email-verified (FR-001, FR-002).
  - The user provides correct email and password credentials.
- **Expected Behavior:**
  1. Better Auth Client validates credentials against stored user records via Better Auth Server.
  2. On success, Better Auth creates a server-side session.
  3. Better Auth JWT Plugin issues a JWT signed by Better Auth containing the user's identity and role.
  4. The JWT is verified by the Express backend using Better Auth JWKS.
  5. The client stores and presents the JWT on subsequent authenticated requests to Express.
  6. On failure (wrong password, unverified account, unknown email), Better Auth rejects the request with an authentication error.
- **Acceptance Criteria:**
  - Valid credentials for a verified user return a non-expired JWT via Better Auth JWT Plugin.
  - Invalid password returns a 401 Unauthorized response.
  - Login attempt by an unverified user returns a 401/403 response indicating verification is required.
  - JWT contains a role claim (`USER` or `ADMIN`) distinguishing customer from admin.
  - JWT expires after a configured session duration.
  - Express backend verifies JWT via Better Auth JWKS before granting access.
- **Priority:** High

#### FR-004: Password Reset

- **Requirement ID:** FR-004
- **Requirement Name:** Password Reset (Forgot Password via Better Auth)
- **Description:** A user who forgets their password shall be able to request a password-reset link by email using Better Auth, validate the link, and set a new password. Password hashing is managed by Better Auth internally.
- **Actor:** Registered User (Customer)
- **Preconditions:**
  - A user account exists with the provided email address.
- **Expected Behavior:**
  1. The user submits their email on the forgot-password page.
  2. Better Auth generates a time-bound reset token and emails a reset link (FR-029).
  3. The user clicks the reset link and is presented with a form to enter a new password.
  4. Better Auth validates the token, updates the password hash, and invalidates the token.
  5. The user can log in with the new password (FR-003).
- **Acceptance Criteria:**
  - Submitting a registered email dispatches a reset email via Better Auth.
  - Submitting an unregistered email returns a generic success message (no account enumeration).
  - A valid, unexpired reset link allows setting a new password via Better Auth.
  - An expired or tampered reset link is rejected.
  - After successful reset, the old password no longer works.
  - The reset token is single-use and invalidated after use by Better Auth.
- **Priority:** High

---

### 2. User Dashboard

#### FR-005: View Available Pizza Varieties

- **Requirement ID:** FR-005
- **Requirement Name:** View Available Pizza Varieties
- **Description:** The user dashboard shall display a list of available pizza varieties (base menu items) that the user can order or customize.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user is authenticated with a valid JWT (FR-003).
  - Inventory data for pizza bases, sauces, cheeses, and vegetables has been seeded (FR-023).
- **Expected Behavior:**
  1. The dashboard lists available pizza varieties.
  2. Each variety shows its name and, where applicable, price.
  3. Varieties reflect current inventory availability (out-of-stock components are handled per Section 3.10 assumption / client confirmation).
  4. The user can select a variety to proceed to customization or order.
- **Acceptance Criteria:**
  - Authenticated users can retrieve the list of pizza varieties.
  - Unauthenticated requests to the dashboard are rejected with 401.
  - The list includes at least the seeded pizza varieties.
  - The response time for retrieving the list is within the performance SLA (NFR-PERF-002).
- **Priority:** High

---

### 3. Pizza Management

#### FR-006: View Pizza Base Options

- **Requirement ID:** FR-006
- **Requirement Name:** View Pizza Base Options
- **Description:** The system shall expose the list of available pizza base options (inventory category: pizza bases) for selection in the pizza builder.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - Pizza base inventory items exist and are seeded (FR-023).
- **Expected Behavior:**
  1. The system returns the list of available pizza bases.
  2. Each base includes an identifier, name, and price.
  3. Out-of-stock bases are flagged or hidden per client decision (open question Q10).
- **Acceptance Criteria:**
  - The base list contains all seeded pizza base inventory items.
  - Each base has a unique identifier and a price.
  - The count of bases available for selection equals the number of in-stock bases (or all bases if out-of-stock items are shown as unavailable).
- **Priority:** High

#### FR-007: View Sauce Options

- **Requirement ID:** FR-007
- **Requirement Name:** View Sauce Options
- **Description:** The system shall expose the list of available sauce options (inventory category: sauces) for selection in the pizza builder.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - Sauce inventory items exist and are seeded (FR-023).
- **Expected Behavior:**
  1. The system returns the list of available sauces.
  2. Each sauce includes an identifier, name, and price.
  3. Out-of-stock sauces are flagged or hidden per client decision (open question Q10).
- **Acceptance Criteria:**
  - The sauce list contains all seeded sauce inventory items.
  - Each sauce has a unique identifier and a price.
- **Priority:** High

#### FR-008: View Cheese Options

- **Requirement ID:** FR-008
- **Requirement Name:** View Cheese Options
- **Description:** The system shall expose the list of available cheese type options (inventory category: cheeses) for selection in the pizza builder.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - Cheese inventory items exist and are seeded (FR-023).
- **Expected Behavior:**
  1. The system returns the list of available cheese types.
  2. Each cheese type includes an identifier, name, and price.
  3. Out-of-stock cheeses are flagged or hidden per client decision (open question Q10).
- **Acceptance Criteria:**
  - The cheese list contains all seeded cheese inventory items.
  - Each cheese type has a unique identifier and a price.
- **Priority:** High

#### FR-009: View Vegetable Options

- **Requirement ID:** FR-009
- **Requirement Name:** View Vegetable Options
- **Description:** The system shall expose the list of available vegetable options (inventory category: vegetables) for multi-selection in the pizza builder.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - Vegetable inventory items exist and are seeded (FR-023).
- **Expected Behavior:**
  1. The system returns the list of available vegetables.
  2. Each vegetable includes an identifier, name, and price.
  3. Out-of-stock vegetables are flagged or hidden per client decision (open question Q10).
- **Acceptance Criteria:**
  - The vegetable list contains all seeded vegetable inventory items.
  - Each vegetable has a unique identifier and a price.
- **Priority:** High

---

### 4. Pizza Customization

#### FR-010: Select Pizza Base

- **Requirement ID:** FR-010
- **Requirement Name:** Select Pizza Base
- **Description:** The user shall select exactly one pizza base from the available base options when building a custom pizza.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user is on the pizza builder page.
  - At least one pizza base is available (FR-006).
- **Expected Behavior:**
  1. The builder presents all available pizza bases.
  2. The user selects exactly one base.
  3. Selecting a second base replaces the first (only one base is permitted at any time).
  4. The selected base is included in the order summary (FR-014).
- **Acceptance Criteria:**
  - The builder allows selection of exactly one base.
  - A custom pizza cannot be submitted without a selected base.
  - Changing the base updates the order summary price and composition.
- **Priority:** High

#### FR-011: Select Pizza Sauce

- **Requirement ID:** FR-011
- **Requirement Name:** Select Pizza Sauce
- **Description:** The user shall select exactly one sauce from the available sauce options when building a custom pizza.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user is on the pizza builder page.
  - At least one sauce is available (FR-007).
- **Expected Behavior:**
  1. The builder presents all available sauces.
  2. The user selects exactly one sauce.
  3. Selecting a second sauce replaces the first (only one sauce is permitted at any time).
  4. The selected sauce is included in the order summary (FR-014).
- **Acceptance Criteria:**
  - The builder allows selection of exactly one sauce.
  - A custom pizza cannot be submitted without a selected sauce.
  - Changing the sauce updates the order summary price and composition.
- **Priority:** High

#### FR-012: Select Cheese Type

- **Requirement ID:** FR-012
- **Requirement Name:** Select Cheese Type
- **Description:** The user shall select exactly one cheese type from the available cheese options when building a custom pizza.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user is on the pizza builder page.
  - At least one cheese type is available (FR-008).
- **Expected Behavior:**
  1. The builder presents all available cheese types.
  2. The user selects exactly one cheese type.
  3. Selecting a second cheese type replaces the first (only one cheese type is permitted at any time).
  4. The selected cheese type is included in the order summary (FR-014).
- **Acceptance Criteria:**
  - The builder allows selection of exactly one cheese type.
  - A custom pizza cannot be submitted without a selected cheese type.
  - Changing the cheese updates the order summary price and composition.
- **Priority:** High

#### FR-013: Select Vegetables

- **Requirement ID:** FR-013
- **Requirement Name:** Select Multiple Vegetables
- **Description:** The user shall select zero or more vegetables from the available vegetable options when building a custom pizza.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user is on the pizza builder page.
  - At least one vegetable is available (FR-009).
- **Expected Behavior:**
  1. The builder presents all available vegetables as multi-select options.
  2. The user may select multiple vegetables (no upper limit enforced by the requirement itself; quantity/portion rules are an open question Q4).
  3. The user may deselect any previously selected vegetable.
  4. All selected vegetables are included in the order summary (FR-014).
- **Acceptance Criteria:**
  - The builder allows selection of multiple vegetables.
  - The builder allows zero vegetable selection.
  - Deselecting a vegetable removes it from the order summary.
  - The order summary reflects the complete list of selected vegetables.
- **Priority:** High

#### FR-014: View Order Summary Before Payment

- **Requirement ID:** FR-014
- **Requirement Name:** View Order Summary Before Payment
- **Description:** Before payment is initiated, the user shall be presented with an order summary showing the configured pizza (base, sauce, cheese, vegetables), quantity, itemized prices, and total amount.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user has completed pizza customization (FR-010 through FR-013).
  - Pricing for each component is defined (assumption: component-based pricing, open question Q2).
- **Expected Behavior:**
  1. The system displays the selected base, sauce, cheese, and all selected vegetables.
  2. The system displays the quantity of pizzas (default one; multiple quantity per open question Q3).
  3. The system displays itemized prices for each component.
  4. The system displays the total amount payable.
  5. The user may proceed to payment or return to customization to edit.
- **Acceptance Criteria:**
  - The summary shows all selected components and their prices.
  - The total equals the sum of component prices multiplied by quantity.
  - The user cannot proceed to payment without viewing the summary.
  - Editing the customization updates the summary in real time.
- **Priority:** High

---

### 5. Order Management

#### FR-015: Place Order

- **Requirement ID:** FR-015
- **Requirement Name:** Place Order
- **Description:** The user shall be able to place an order for a customized pizza after confirming the order summary and initiating payment.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - The user has viewed and confirmed the order summary (FR-014).
  - A payment intent has been created via sslcommerz (FR-019).
- **Expected Behavior:**
  1. The system creates an order record with status "Order Received."
  2. The order records the user ID, configured pizza components, quantity, and total amount.
  3. The order is linked to the sslcommerz payment intent.
  4. The order status is visible to the user (tracking, FR-027) and to the admin (FR-017).
- **Acceptance Criteria:**
  - A confirmed order creates a record with status "Order Received."
  - The order includes all customized components and total amount.
  - The order is associated with the authenticated user.
  - Placing an order without payment initiation is rejected.
- **Priority:** High

#### FR-016: Order Status Lifecycle

- **Requirement ID:** FR-016
- **Requirement Name:** Order Status Lifecycle
- **Description:** An order shall progress through exactly three discrete statuses in sequence: Order Received → In Kitchen → Sent to Delivery.
- **Actor:** System (triggered by Admin via FR-018)
- **Preconditions:**
  - An order exists with status "Order Received" (created via FR-015).
- **Expected Behavior:**
  1. Initial status of a new order is "Order Received."
  2. Admin transitions status from "Order Received" to "In Kitchen."
  3. Admin transitions status from "In Kitchen" to "Sent to Delivery."
  4. Reverse transitions (e.g., "In Kitchen" back to "Order Received") are not permitted unless client confirms additional statuses (open question Q8).
  5. Each status transition is timestamped and persisted.
- **Acceptance Criteria:**
  - New orders always start at "Order Received."
  - Status can advance only forward through the defined sequence.
  - Each transition records the admin user who made the change and the timestamp.
  - No other statuses (e.g., Cancelled, Delivered) exist unless added per client decision.
- **Priority:** High

#### FR-017: Admin Order Management Dashboard

- **Requirement ID:** FR-017
- **Requirement Name:** Admin Order Management Dashboard
- **Description:** The admin shall have a dashboard to view all customer orders with their current status.
- **Actor:** Authenticated Admin
- **Preconditions:**
  - The admin is logged in (FR-026).
  - At least one order exists (FR-015).
- **Expected Behavior:**
  1. The dashboard lists all orders with order ID, user, total amount, and current status.
  2. Orders are filterable or sortable by status (optional enhancement).
  3. The admin can select an order to view details and update its status (FR-018).
- **Acceptance Criteria:**
  - Authenticated admins can retrieve the list of all orders.
  - Each order entry displays ID, customer, amount, and status.
  - Non-admin users cannot access the admin order dashboard (403).
  - The dashboard reflects the latest order status after any admin update (FR-018).
- **Priority:** High

#### FR-018: Admin Update Order Status

- **Requirement ID:** FR-018
- **Requirement Name:** Admin Update Order Status
- **Description:** The admin shall be able to update the status of an order through the defined lifecycle (Order Received → In Kitchen → Sent to Delivery).
- **Actor:** Authenticated Admin
- **Preconditions:**
  - The admin is logged in (FR-026).
  - An order exists with a current status (FR-015, FR-016).
- **Expected Behavior:**
  1. The admin selects an order from the order management dashboard (FR-017).
  2. The admin chooses the next valid status in the lifecycle.
  3. The system persists the new status and timestamp.
  4. The status change is propagated to the user dashboard in near real time (FR-027).
- **Acceptance Criteria:**
  - Admin can transition an order forward one status at a time.
  - Invalid transitions (e.g., skipping or reversing) are rejected.
  - The updated status is visible to the user via FR-027.
  - Each status change is auditable (who, when, from what, to what).
- **Priority:** High

---

### 6. Payment Management

#### FR-019: sslcommerz Payment Integration (Test Mode)

- **Requirement ID:** FR-019
- **Requirement Name:** sslcommerz Payment Integration (Test Mode)
- **Description:** The system shall integrate with sslcommerz in test mode to process payments for orders. No real money movement is involved in this phase.
- **Actor:** Authenticated User (Customer)
- **Preconditions:**
  - An order exists awaiting payment (FR-015).
  - sslcommerz test-mode API keys are configured (open question Q6).
- **Expected Behavior:**
  1. The system creates a sslcommerz order for the order amount.
  2. The user is presented with the sslcommerz checkout interface (test mode).
  3. The user completes the test payment.
  4. sslcommerz returns a payment response/webhook to the system.
  5. The system verifies the payment signature/status before marking the order as paid.
- **Acceptance Criteria:**
  - A sslcommerz order is created for the correct amount.
  - The checkout opens in test mode (no live charges).
  - Successful test payment updates the order payment status to "paid."
  - Failed or cancelled payment leaves the order unpaid.
  - Payment signature verification is performed before trusting the response.
- **Priority:** High

#### FR-020: Payment Verification

- **Requirement ID:** FR-020
- **Requirement Name:** Payment Verification
- **Description:** The system shall verify the sslcommerz payment response/signature before confirming the order as successfully paid and triggering downstream actions (stock deduction, FR-021).
- **Actor:** System
- **Preconditions:**
  - A sslcommerz payment response/webhook has been received (FR-019).
- **Expected Behavior:**
  1. The system validates the payment signature using the sslcommerz key secret.
  2. The system confirms the payment amount matches the order total.
  3. The system marks the order payment status as "paid."
  4. The system triggers automatic stock deduction (FR-021).
- **Acceptance Criteria:**
  - Payments with invalid signatures are rejected.
  - Payments with amounts not matching the order total are rejected.
  - Only verified payments mark an order as paid.
  - Verification failures are logged and do not trigger stock deduction.
- **Priority:** High

#### FR-021: Automatic Stock Deduction After Payment

- **Requirement ID:** FR-021
- **Requirement Name:** Automatic Stock Deduction After Payment
- **Description:** After a successful, verified payment, the system shall automatically decrement stock for the base, sauce, cheese, and each selected vegetable used in the ordered pizza.
- **Actor:** System
- **Preconditions:**
  - Payment is verified (FR-020).
  - The order contains component selections (base, sauce, cheese, vegetables).
- **Expected Behavior:**
  1. The system decrements stock by one unit for the selected base.
  2. The system decrements stock by one unit for the selected sauce.
  3. The system decrements stock by one unit for the selected cheese.
  4. The system decrements stock for each selected vegetable (granularity per open question Q4).
  5. Deduction is atomic to prevent overselling (assumption: database transaction).
  6. Stock cannot go below zero; if insufficient stock exists at deduction time, the order/payment handling follows the inconsistency mitigation (risk: payment-inventory inconsistency).
- **Acceptance Criteria:**
  - Stock for each ordered component is reduced after payment verification.
  - Deduction is atomic (no partial deduction on failure).
  - No stock is deducted for failed or unverified payments.
  - Concurrent orders for low-stock items do not result in negative stock.
- **Priority:** High

---

### 7. Inventory Management

#### FR-022: Inventory Dashboard

- **Requirement ID:** FR-022
- **Requirement Name:** Inventory Dashboard
- **Description:** The admin shall have a dashboard displaying current stock levels across all inventory categories.
- **Actor:** Authenticated Admin
- **Preconditions:**
  - The admin is logged in (FR-026).
  - Inventory items exist (FR-023).
- **Expected Behavior:**
  1. The dashboard lists all inventory items with current stock quantity.
  2. Items are grouped by category (pizza bases, sauces, cheeses, vegetables).
  3. Items below the low-stock threshold (FR-025) are flagged.
- **Acceptance Criteria:**
  - Authenticated admins can view all inventory items and quantities.
  - Items are categorized correctly.
  - Low-stock items are visually distinguished or listed separately.
  - Non-admin users cannot access the inventory dashboard (403).
- **Priority:** High

#### FR-023: Track Four Inventory Categories

- **Requirement ID:** FR-023
- **Requirement Name:** Track Four Inventory Categories
- **Description:** The system shall track inventory across exactly four categories: pizza bases, sauces, cheeses, and vegetables.
- **Actor:** System / Admin
- **Preconditions:**
  - Inventory items are seeded into the database.
- **Expected Behavior:**
  1. Each inventory item belongs to one of the four categories.
  2. Each item has a name, current stock quantity, unit price, and low-stock threshold.
  3. The pizza builder options (FR-006 to FR-009) are sourced from these categories.
- **Acceptance Criteria:**
  - The system supports exactly the four specified categories.
  - Each inventory item is assigned to one valid category.
  - No additional inventory categories exist unless added per client decision.
- **Priority:** High

#### FR-024: Manual Stock Update

- **Requirement ID:** FR-024
- **Requirement Name:** Manual Stock Update
- **Description:** The admin shall be able to manually adjust stock quantities for any inventory item (e.g., restocking, corrections).
- **Actor:** Authenticated Admin
- **Preconditions:**
  - The admin is logged in (FR-026).
  - An inventory item exists.
- **Expected Behavior:**
  1. The admin selects an inventory item.
  2. The admin enters a new stock quantity or an adjustment delta.
  3. The system updates the stock quantity and records the change (who, when, previous value, new value).
  4. If the updated quantity crosses the low-stock threshold, the low-stock status is updated accordingly.
- **Acceptance Criteria:**
  - Admin can increase or decrease stock for any item.
  - Stock updates are persisted immediately.
  - Each manual update is auditable (admin ID, timestamp, before/after values).
  - Stock cannot be set to a negative value.
- **Priority:** High

#### FR-025: Configurable Low-Stock Threshold

- **Requirement ID:** FR-025
- **Requirement Name:** Configurable Low-Stock Threshold
- **Description:** The system shall support a configurable low-stock threshold that defines when an inventory item is considered low on stock. The value must be adjustable and not hard-coded.
- **Actor:** Authenticated Admin / System
- **Preconditions:**
  - Inventory items exist (FR-023).
- **Expected Behavior:**
  1. The threshold is stored per item or globally (configurable; client to confirm scope).
  2. The admin can view and modify the threshold value.
  3. The system compares current stock against the threshold to determine low-stock status.
  4. Low-stock status drives email notifications (FR-030) and dashboard flags (FR-022).
- **Acceptance Criteria:**
  - The threshold value can be changed without code changes (not hard-coded).
  - Items with stock at or below the threshold are flagged as low stock.
  - Items with stock above the threshold are not flagged.
  - Threshold changes take effect immediately for subsequent checks.
- **Priority:** High

---

### 8. Admin Management

#### FR-026: Separate Admin Login

- **Requirement ID:** FR-026
- **Requirement Name:** Separate Admin Login
- **Description:** The system shall provide a separate login path for administrators, isolated from customer registration and login. Admin credentials and roles are distinct from customer accounts.
- **Actor:** Administrator
- **Preconditions:**
  - At least one admin account exists (seeded or created via setup flow; open question Q7).
- **Expected Behavior:**
  1. The admin accesses a dedicated admin login endpoint/page.
  2. The admin provides admin email/username and password.
  3. On success, the system issues a JWT with an admin role claim.
  4. Admin JWT is required for all admin endpoints (inventory, order management).
  5. Customer JWTs cannot access admin endpoints (role-based authorization).
- **Acceptance Criteria:**
  - Admin login is on a separate path from customer login.
  - Admin JWT contains a role claim distinguishing admin from customer.
  - Customer-authenticated requests to admin endpoints return 403 Forbidden.
  - Admin-authenticated requests to customer-only endpoints are appropriately restricted.
- **Priority:** High

---

### 9. Real-time Tracking

#### FR-027: Real-time Order Status Updates to User Dashboard

- **Requirement ID:** FR-027
- **Requirement Name:** Real-time Order Status Updates
- **Description:** The user dashboard shall receive order status updates in near real time when an admin updates the order status. The transport mechanism is Socket.IO (see docs/00-technology-decisions.md).
- **Actor:** Authenticated User (Customer) / System
- **Preconditions:**
  - The user is authenticated (FR-003).
  - The user has at least one order (FR-015).
  - An admin updates the order status (FR-018).
- **Expected Behavior:**
  1. When the order status changes, the change is propagated to the user's dashboard via Socket.IO.
  2. The user sees the updated status without requiring a manual page refresh.
  3. The status displayed matches one of the three lifecycle states (FR-016).
  4. The Socket.IO connection is authenticated via the user's JWT.
- **Acceptance Criteria:**
  - A status update made by the admin is reflected on the user dashboard within the agreed latency SLA (NFR-PERF-004).
  - The user sees only their own orders' status updates.
  - Socket.IO transport mechanism is consistently implemented.
  - Unauthenticated users cannot subscribe to Socket.IO status updates.
- **Priority:** High

---

### 10. Email Notifications

#### FR-028: Send Registration Verification Email

- **Requirement ID:** FR-028
- **Requirement Name:** Send Registration Verification Email
- **Description:** Upon user registration, the system shall send an email containing a verification link to the user's registered email address.
- **Actor:** System
- **Preconditions:**
  - A new user account has been created in unverified state (FR-001).
  - An email service provider is configured (SMTP or third-party; open question Q5).
- **Expected Behavior:**
  1. The system generates a time-bound verification token.
  2. The system emails a verification link containing the token to the user.
  3. The email is sent synchronously or asynchronously but before the user is prompted to verify.
  4. Email sending failures are logged and surfaced to the user with a resend option.
- **Acceptance Criteria:**
  - A verification email is dispatched immediately after registration.
  - The email contains a valid, single-use, time-bound verification link.
  - Email delivery failures are logged and do not silently succeed.
  - A resend-verification endpoint is available if the email is not received.
- **Priority:** High

#### FR-029: Send Password Reset Email

- **Requirement ID:** FR-029
- **Requirement Name:** Send Password Reset Email
- **Description:** Upon a forgot-password request, the system shall email a time-bound password-reset link to the user's registered email address.
- **Actor:** System
- **Preconditions:**
  - A password reset request has been submitted for a registered email (FR-004).
  - An email service provider is configured (SMTP or third-party; open question Q5).
- **Expected Behavior:**
  1. The system generates a time-bound reset token.
  2. The system emails a reset link containing the token to the user.
  3. If the email is not registered, the system does not reveal this (returns generic message).
  4. Email sending failures are logged.
- **Acceptance Criteria:**
  - A reset email is dispatched for registered email addresses.
  - The email contains a valid, single-use, time-bound reset link.
  - No account enumeration occurs (unregistered email returns generic response).
  - Reset links expire after a configured duration (assumption: expiry duration to be confirmed, open question Q11).
- **Priority:** High

#### FR-030: Automated Low-Stock Email Notifications (node-cron)

- **Requirement ID:** FR-030
- **Requirement Name:** Automated Low-Stock Email Notifications
- **Description:** The system shall use node-cron to periodically check inventory and send email notifications to admins when items fall below the configurable low-stock threshold.
- **Actor:** System
- **Preconditions:**
  - Low-stock threshold is configured (FR-025).
  - Inventory items exist with stock quantities (FR-023).
  - An email service provider is configured (open question Q5).
  - Low-stock notification recipients are defined (open question Q9).
- **Expected Behavior:**
  1. A node-cron scheduled job runs at a configured interval (e.g., hourly/daily).
  2. The job checks all inventory items against their low-stock threshold.
  3. For each item below the threshold, the system sends an email notification to the configured admin recipient(s).
  4. The email identifies the item, category, current stock, and threshold.
  5. Cron job execution and email dispatch are logged.
- **Acceptance Criteria:**
  - The cron job runs on its configured schedule without manual intervention.
  - Items below the threshold trigger an email; items above do not.
  - Emails include item name, category, current stock, and threshold value.
  - Cron failures are logged and do not crash the application.
  - Duplicate notifications for the same low-stock item are controlled (e.g., one alert until stock is replenished).
- **Priority:** Medium

---

## Part 2: Non-Functional Requirements

| ID | Category | Requirement | Measurement / Target |
|----|----------|-------------|----------------------|
| NFR-SEC-001 | Security | User passwords shall be hashed by Better Auth internally using a strong, salted algorithm. Plaintext passwords shall never be stored. The application shall not call bcrypt or any hashing algorithm directly. | Verified via code review and penetration testing |
| NFR-SEC-002 | Security | JWTs shall be issued by Better Auth JWT Plugin and expire after a configured session duration. Express backend verifies JWTs using Better Auth JWKS. | Token expiration enforced; JWT verification via JWKS |
| NFR-SEC-003 | Security | All admin endpoints shall enforce role-based authorization; customer JWTs shall receive 403 on admin routes. | Authorization tests for all admin routes |
| NFR-SEC-004 | Security | Password reset and verification tokens shall be single-use, time-bound, and invalidated after use. | Token invalidation tested |
| NFR-SEC-005 | Security | API endpoints shall be served over HTTPS in production; test-mode sslcommerz keys shall not be committed to source control. | Environment-variable-based secrets |
| NFR-SEC-006 | Security | The system shall not enumerate user accounts (registration, login, and reset responses shall not reveal whether an email exists). | Generic error messages for all auth flows |
| NFR-PERF-001 | Performance | User login (FR-003) shall respond within 500 ms under normal load. | Load-tested |
| NFR-PERF-002 | Performance | Retrieving the pizza varieties list (FR-005) shall respond within 300 ms. | Load-tested |
| NFR-PERF-003 | Performance | Order placement and payment initiation (FR-015, FR-019) shall complete within 2 seconds excluding sslcommerz gateway latency. | Load-tested |
| NFR-PERF-004 | Performance | Order status updates propagated to the user dashboard (FR-027) shall be visible within 5 seconds for WebSockets, or within the configured polling interval for polling. | Measured end-to-end |
| NFR-REL-001 | Reliability | Failed email dispatch (verification, reset, low-stock) shall be logged and retried; a single failure shall not block the user flow. | Resend endpoint available; logs reviewed |
| NFR-REL-002 | Reliability | sslcommerz payment verification failures shall not result in partial state (no stock deduction without verified payment). | Transactional consistency tested |
| NFR-REL-003 | Reliability | Stock deduction (FR-021) shall be atomic using database transactions to prevent overselling under concurrent load. | Concurrency tested |
| NFR-SCA-001 | Scalability | The system shall support concurrent users placing orders without stock inconsistency (NFR-REL-003). | Concurrency testing with N simultaneous orders |
| NFR-SCA-002 | Scalability | Inventory read queries (dashboard, pizza builder options) shall be indexed by category and stock level. | Query performance indexed |
| NFR-MNT-001 | Maintainability | The low-stock threshold shall be configurable without code changes (not hard-coded) (FR-025). | Configuration-driven |
| NFR-MNT-002 | Maintainability | All email templates (verification, reset, low-stock) shall be externalized and editable without code redeployment. | Template-driven |
| NFR-MNT-003 | Maintainability | API responses shall use consistent HTTP status codes and structured error messages. | Standardized error format |
| NFR-USA-001 | Usability | The pizza builder shall clearly indicate required selections (one base, one sauce, one cheese, multiple vegetables). | UI/UX review |
| NFR-USA-002 | Usability | The order summary shall clearly display itemized prices and total before payment (FR-014). | UI/UX review |
| NFR-DI-001 | Data Integrity | Order records shall reference valid inventory component IDs at the time of ordering. | Foreign key / referential integrity |
| NFR-DI-002 | Data Integrity | Stock quantity shall never go below zero; concurrent deductions shall be serialized via transactions. | Database constraint + transaction |
| NFR-DI-003 | Data Integrity | Each status transition shall record the actor, timestamp, and from/to status for auditability. | Audit trail table |
| NFR-AVL-001 | Availability | Authentication and pizza builder endpoints shall be available during stated business hours; planned maintenance communicated in advance. | 99.5% uptime target (MVP) |
| NFR-ACC-001 | Accessibility | The pizza builder and order summary shall be keyboard-navigable and support screen-reader labels for required selections. | WCAG 2.1 AA conformance target |
| NFR-ACC-002 | Accessibility | Error messages (validation, auth, payment) shall be perceivable and programmatically associated with form fields. | WCAG 2.1 AA conformance target |

---

## Part 3: Acceptance Criteria

Acceptance criteria below define measurable conditions for determining whether each major module is complete. These are derived from the functional requirements in Part 1 and the traceability in the final section.

### Module 1: Authentication Module

Covers FR-001, FR-002, FR-003, FR-004.

**Completion conditions:**
1. [ ] Registration creates an unverified user account; duplicate email registration is rejected.
2. [ ] Email verification link activates the account; expired/invalid links are rejected.
3. [ ] Login with valid credentials for a verified user returns a JWT with a role claim; login by unverified users is rejected.
4. [ ] Forgot-password dispatches a reset email; valid reset links allow password changes; expired links are rejected.
5. [ ] Passwords are stored hashed; no plaintext passwords in the database.
6. [ ] All authentication endpoints return consistent HTTP status codes and generic (non-enumerating) error messages.

### Module 2: User Dashboard Module

Covers FR-005.

**Completion conditions:**
1. [ ] Authenticated users can retrieve the list of available pizza varieties.
2. [ ] Unauthenticated requests are rejected with 401.
3. [ ] The list reflects seeded pizza varieties and their prices.
4. [ ] Response time meets NFR-PERF-002 (< 300 ms).

### Module 3: Pizza Customization Module

Covers FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014.

**Completion conditions:**
1. [ ] The builder exposes available bases, sauces, cheeses, and vegetables from inventory categories.
2. [ ] Exactly one base, one sauce, and one cheese can be selected; multiple vegetables can be selected.
3. [ ] The builder prevents submission without a base, sauce, and cheese.
4. [ ] The order summary displays all selected components, itemized prices, quantity, and total.
5. [ ] The total equals the sum of component prices multiplied by quantity.
6. [ ] Editing customization updates the summary in real time.

### Module 4: Order Management Module

Covers FR-015, FR-016, FR-017, FR-018.

**Completion conditions:**
1. [ ] Placing an order creates a record with status "Order Received" linked to the user and payment intent.
2. [ ] Order status advances only forward: Order Received → In Kitchen → Sent to Delivery.
3. [ ] Each transition records actor, timestamp, and from/to status.
4. [ ] Admins can view all orders with ID, customer, amount, and status on the order management dashboard.
5. [ ] Admins can transition an order status; invalid transitions are rejected.
6. [ ] Non-admin users cannot access the admin order dashboard (403).

### Module 5: Payment Management Module

Covers FR-019, FR-020, FR-021.

**Completion conditions:**
1. [ ] A sslcommerz order is created for the correct amount in test mode.
2. [ ] Successful test payment updates order payment status to "paid."
3. [ ] Failed/cancelled payments leave the order unpaid.
4. [ ] Payment signatures are verified before marking an order paid.
5. [ ] After verified payment, stock is deducted atomically for base, sauce, cheese, and selected vegetables.
6. [ ] No stock is deducted for failed or unverified payments.

### Module 6: Inventory Management Module

Covers FR-022, FR-023, FR-024, FR-025.

**Completion conditions:**
1. [ ] Inventory items are tracked across exactly four categories: pizza bases, sauces, cheeses, vegetables.
2. [ ] The admin dashboard displays all items with quantities, grouped by category.
3. [ ] Low-stock items (at or below threshold) are flagged.
4. [ ] Admins can manually increase or decrease stock; updates are auditable.
5. [ ] Stock cannot be negative.
6. [ ] The low-stock threshold is configurable without code changes.

### Module 7: Admin Management Module

Covers FR-026.

**Completion conditions:**
1. [ ] Admin login is on a separate path from customer login.
2. [ ] Admin JWT contains an admin role claim distinct from customer role.
3. [ ] Customer JWTs cannot access admin endpoints (403).
4. [ ] At least one admin account exists (seeded or via setup flow).

### Module 8: Real-time Tracking Module

Covers FR-027.

**Completion conditions:**
1. [ ] When an admin updates an order status, the user dashboard reflects the change via Socket.IO.
2. [ ] The user sees only their own orders' statuses.
3. [ ] Status updates propagate within the performance SLA (NFR-PERF-004).
4. [ ] Socket.IO transport mechanism is implemented.
5. [ ] Unauthenticated users cannot receive Socket.IO status updates.

### Module 9: Email Notification Module

Covers FR-028, FR-029, FR-030.

**Completion conditions:**
1. [ ] Registration dispatches a verification email with a single-use, time-bound link.
2. [ ] Forgot-password dispatches a reset email with a single-use, time-bound link.
3. [ ] No account enumeration in auth email flows.
4. [ ] A node-cron job runs on schedule and emails admins when inventory is below threshold.
5. [ ] Low-stock emails include item name, category, current stock, and threshold.
6. [ ] Email failures are logged; resend capability exists for verification/reset.

---

## Assumptions

The following assumptions are documented separately from requirements and must be validated with the client before development (carried forward from `docs/01-requirement-analysis.md`, Section 9):

1. **Pricing model:** Each base, sauce, cheese, and vegetable has a unit price; order total is the sum of selected components (plus optional quantity multiplier).
2. **Pizza quantity:** Users may order more than one of the same custom pizza (default quantity = 1).
3. **Admin seeding:** At least one admin account must exist before admin features are accessible.
4. **Email provider:** An SMTP server or transactional email API is available; credentials provided by client/environment.
5. **sslcommerz credentials:** Test-mode API keys will be provided; no production payment flow is in scope.
6. **Stock deduction granularity:** One unit of base, sauce, and cheese; one unit per selected vegetable per pizza (vegetable portion rule unconfirmed).
7. **Real-time mechanism:** Socket.IO is the selected real-time transport (see docs/00-technology-decisions.md). Socket.IO provides bi-directional communication with built-in fallback and automatic reconnection.
8. **Order statuses:** Only the three specified states exist (no Cancelled, Delivered, Refunded).
9. **Concurrency:** Stock deduction must be atomic to prevent overselling.
10. **Verification/reset expiry:** Links expire after a configured duration managed by Better Auth (duration unconfirmed).

---

## Traceability to Client Requirements

| Client Requirement | Functional Requirement(s) | Section |
|--------------------|---------------------------|---------|
| U1 — User registration with email verification | FR-001, FR-002 | Authentication |
| U2 — JWT-based login and authorization | FR-003 | Authentication |
| U3 — Forgot password and email reset link | FR-004 | Authentication |
| U4 — User dashboard displaying available pizza varieties | FR-005 | User Dashboard |
| U5 — Select one of 5 pizza bases | FR-006, FR-010 | Pizza Management / Pizza Customization |
| U6 — Select one of 5 sauces | FR-007, FR-011 | Pizza Management / Pizza Customization |
| U7 — Select one cheese type | FR-008, FR-012 | Pizza Management / Pizza Customization |
| U8 — Select multiple vegetables | FR-009, FR-013 | Pizza Management / Pizza Customization |
| U9 — Order summary before payment | FR-014 | Pizza Customization |
| U10 — sslcommerz payment integration in test mode | FR-019, FR-020 | Payment Management |
| U11 — Real-time order tracking (3 states) | FR-016, FR-027 | Order Management / Real-time Tracking |
| A1 — Separate admin login | FR-026 | Admin Management |
| A2 — Inventory dashboard | FR-022 | Inventory Management |
| A3 — Inventory categories (bases, sauces, cheeses, vegetables) | FR-023 | Inventory Management |
| A4 — Automatic stock deduction after successful payment | FR-021 | Payment Management |
| A5 — Manual stock update | FR-024 | Inventory Management |
| A6 — Configurable low-stock threshold | FR-025 | Inventory Management |
| A7 — Automated email notifications using node-cron | FR-030 | Email Notifications |
| A8 — Order management dashboard | FR-017 | Order Management |
| A9 — Admin can update order status | FR-018 | Order Management |
| A10 — Real-time status updates via polling or WebSockets | FR-027 | Real-time Tracking |

**Completeness statement:** All 21 client requirements (11 user + 10 admin) are mapped to functional requirements in this SRS. No client requirement is omitted.

---