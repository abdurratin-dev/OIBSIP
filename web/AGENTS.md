# AGENTS.md — PizzaDash

## 1. Project Overview

**Project name:** PizzaDash  
**Project type:** Pizza Delivery and Inventory Management System

PizzaDash allows customers to browse available pizzas, build custom pizzas, place orders, complete test-mode payments, and track order progress. Administrators manage inventory and orders.

When working in this repository, preserve the existing project structure and established conventions. Do not assume a file, route, package, component, or API endpoint exists until you have checked the repository.

## 2. Technology Stack

### Frontend
- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Better Auth client
- Lucide React icons

### Backend
- Node.js
- Express.js REST API
- MongoDB with Mongoose
- Socket.IO for real-time order updates
- `node-cron` for scheduled low-stock notifications

### Authentication and Payments
- Better Auth is the frontend authentication system.
- The Express API independently validates authentication tokens using the configured JWT/JWKS strategy.
- SSLCOMMERZ is used in **test mode** for this project phase.

Use the versions and configuration already installed in the repository. Do not upgrade dependencies or replace libraries unless the user explicitly asks.

## 3. Mandatory Next.js Documentation Check

Before writing or changing Next.js code:

1. Check the installed Next.js version from the repository's package files.
2. Read the relevant documentation in `node_modules/next/dist/docs/` from the package installation resolved for this project.
3. In a monorepo, locate the `next` package from the correct application directory.
4. Follow the installed version's APIs, conventions, file structure, and deprecation notices.
5. Do not rely on assumptions from older Next.js versions when local documentation is available.

If the local documentation is unavailable, explain that limitation and avoid presenting uncertain version-specific APIs as verified.

## 4. Architecture Boundaries

- Keep the Next.js frontend and Express backend as separate application layers.
- Use the Express REST API for backend business operations and data access.
- Do not move backend business logic into Next.js route handlers as a substitute for the Express API.
- Do not connect browser components directly to MongoDB.
- Keep API URLs and secrets in environment variables.
- Never expose server secrets, database credentials, payment secrets, or private keys to client-side code.
- Follow the existing API response and error conventions after inspecting the backend implementation.

## 5. Authentication and Authorization

- Use Better Auth for sign-up, sign-in, sign-out, sessions, and supported account flows.
- Use the existing shared auth client rather than creating a second authentication implementation.
- Do not manually create or trust client-submitted roles.
- Public registration must never allow a user to assign themselves an admin role.
- Assign the default customer role on the server.
- Enforce authorization on the server/API for every protected operation; hiding a UI control is not authorization.
- The Express API must validate tokens using the configured JWT/JWKS validation approach.
- Respect email-verification requirements configured by the authentication system.
- Keep customer and admin access separated according to the existing role and permission rules.

## 6. Core Product Requirements

### Customer
- Register and sign in using the configured Better Auth flow.
- Browse pizza varieties that are available based on inventory.
- Build a custom pizza with:
  - Exactly one base selected from the five supported bases.
  - Exactly one sauce selected from the five supported sauces.
  - Exactly one cheese type.
  - Zero or more vegetables.
- Review the configured pizza, quantity, itemized prices, and total before payment.
- Complete checkout using SSLCOMMERZ test mode.
- Track order progress through:
  `Order Received → In Kitchen → Sent to Delivery`.
- Receive real-time order status updates through Socket.IO where implemented.

### Administrator
- Access admin-only features through server-enforced authorization.
- View and manage inventory across bases, sauces, cheeses, and vegetables.
- Update stock and configure the low-stock threshold.
- Manage orders and update order status.
- Use the configured scheduled low-stock email notification workflow.

### Inventory and Payment Rules
- Pizza availability must reflect ingredient inventory.
- Deduct stock only after successful payment has been verified by the backend.
- Never trust a total price submitted by the browser.
- Recalculate and validate item prices, quantities, and totals on the backend.
- Do not mark an order as paid based only on a client redirect or client-side success state.
- Follow the existing payment verification and order-state rules.

## 7. Frontend Design and Component Rules

- Use the **PizzaDash** brand name consistently. Do not use PizzaHouse.
- Preserve the established visual direction: warm cream backgrounds, deep green branding, and orange accents.
- Keep pages responsive across mobile, tablet, and desktop.
- Build reusable components and keep page files focused on composition.
- Follow the existing component and folder naming conventions.
- Use the supplied project logo through `next/image` where appropriate.
- Use semantic HTML, accessible labels, useful button names, and visible focus states.
- Provide loading, empty, success, and error states for asynchronous UI.
- Do not add decorative controls that do not perform their advertised action.
- Use `Link` from `next/link` for internal navigation.
- Avoid unnecessary client components; add `"use client"` only when client-side state, effects, event handlers, or browser APIs are required.

## 8. TypeScript and Code Quality

- Use TypeScript for new application code (`.ts` and `.tsx`).
- Avoid `any`; prefer explicit interfaces, types, and safe narrowing.
- Type component props, form data, event handlers, API responses, and reusable utilities.
- Do not suppress TypeScript errors with casts or ignore comments unless there is a documented, justified reason.
- Keep validation consistent between frontend and backend, while treating backend validation as authoritative.
- Handle rejected promises and expected failure states.
- Avoid duplicated business rules and duplicated UI where a shared component is appropriate.
- Do not introduce a new dependency for functionality already supported by the project.

## 9. Data and API Practices

- Inspect existing API contracts, schemas, and backend routes before integrating or changing data flows.
- Use the documented database relationships and existing Mongoose models.
- Treat inventory and order data as server-owned.
- Validate input on the server, including identifiers, quantities, selected ingredients, prices, and permissions.
- Do not invent API endpoints, response fields, environment variable names, or database fields.
- Keep secrets server-side and provide safe, actionable error messages to users.
- Use Socket.IO only for the real-time events already supported by the backend contract.

## 10. Working in This Repository

Before making changes:

1. Inspect the relevant files and nearby components.
2. Read the local Next.js documentation relevant to the requested change.
3. Check existing patterns for imports, aliases, styling, validation, and API calls.
4. Identify the smallest set of files that needs to change.

After making changes:

1. Run the relevant lint, type-check, and build commands that are defined in `package.json`, when available.
2. Fix issues introduced by the changes.
3. Do not claim that a command or test passed unless it was actually run and passed.
4. Summarize the files changed, behavior added, and any remaining setup or verification steps.

## 11. Environment and Security

- Keep local environment values in `.env.local` or the appropriate server environment file.
- Never commit real secrets or credentials.
- Keep `.env*` files out of version control, except explicitly safe example files such as `.env.example`.
- Document required environment variable names without including real values.
- Do not log passwords, tokens, session cookies, payment secrets, or sensitive personal data.

## 12. Scope and Decision-Making

- Follow the user's explicit request and the existing project requirements.
- Do not silently change the architecture, authentication provider, payment provider, database, or framework.
- Do not implement features that contradict the documented business rules.
- If a requirement conflicts with the actual codebase, inspect the implementation and explain the conflict before making a broad change.
- Prefer small, maintainable changes over unnecessary rewrites.
