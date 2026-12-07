# Pizza Delivery and Inventory Management System

**Version:** 1.0  
**Status:** Phase 03 - Implementation (In Progress)  
**Date:** 5 December 2026

---

## Project Overview

A production-grade Pizza Delivery and Inventory Management System built with a modern, decoupled architecture. The system serves two constituencies: customers (users) who can browse, customize, order, and track pizzas, and administrators who manage inventory, stock, and order statuses.

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js (App Router), JavaScript, Tailwind CSS | User-facing web application |
| Backend | Node.js + Express.js, JavaScript | REST API server |
| Database | MongoDB + Mongoose | Document store |
| Authentication | Better Auth + JWT Plugin | Authentication, sessions, JWT issuance |
| Payment Gateway | SSLCOMMERZ (Sandbox/Test Mode) | Payment processing |
| Email | Nodemailer | Transactional email |
| Scheduling | node-cron | Scheduled low-stock checks |
| Real-time | Socket.IO | Bi-directional order status updates |
| Version Control | Git + GitHub | Source control |

---

## Project Structure

```
pizza-delivery/
├── client/                          # Next.js App Router frontend
├── server/                          # Express.js backend
├── docs/                            # Project documentation (17 documents)
├── .gitignore
├── .editorconfig
├── README.md
├── client.env.example               # Frontend environment variables
├── server.env.example               # Backend environment variables
└── package.json                     # Root workspace configuration
```

### Client (`client/`)

Next.js App Router application handling the user interface, authentication UI (via Better Auth), and client-side routing.

Key directories:
- `src/app/` - App Router pages and layouts
- `src/components/` - Reusable UI components
- `src/features/` - Feature-scoped components
- `src/hooks/` - Custom React hooks
- `src/lib/` - Third-party library configurations (Better Auth client, Socket.IO client, API client)
- `src/services/` - Service functions for API calls
- `src/context/` - React context providers
- `src/utils/` - Utility functions

### Server (`server/`)

Express.js backend handling REST API, business logic, data persistence, payment processing, and real-time communication.

Key directories:
- `src/app.js` - Express application setup
- `src/server.js` - Server entry point (HTTP + Socket.IO)
- `src/config/` - Configuration (database, Socket.IO)
- `src/controllers/` - Route controllers
- `src/services/` - Business logic
- `src/routes/` - Route definitions
- `src/middleware/` - Authorization, validation, error middleware
- `src/models/` - Mongoose models
- `src/validators/` - Manual JavaScript validation
- `src/jobs/` - node-cron scheduled jobs
- `src/utils/` - Utility functions (JWKS, SSLCOMMERZ, email)
- `src/errors/` - Custom error classes

---

## Prerequisites

- Node.js >= 18.18.0
- npm >= 10.5.0
- MongoDB (local or remote)
- SMTP email provider (for registration, password reset, notifications)
- SSLCOMMERZ test-mode credentials

---

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pizza-delivery
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   # Client
   cp client.env.example client/.env
   # Edit client/.env with your values

   # Server
   cp server.env.example server/.env
   # Edit server/.env with your values
   ```

4. **Start development servers**
   ```bash
   # Start both frontend and backend
   npm run dev

   # Or start individually
   npm run dev:client
   npm run dev:server
   ```

---

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend concurrently |
| `npm run dev:client` | Start only the Next.js frontend |
| `npm run dev:server` | Start only the Express backend |
| `npm run build` | Build all workspaces |
| `npm run start:client` | Start frontend in production mode |
| `npm run start:server` | Start backend in production mode |

### Client-specific commands
- `cd client && npm run dev` - Start Next.js dev server (port 3000)
- `cd client && npm run build` - Build for production
- `cd client && npm run start` - Start production server

### Server-specific commands
- `cd server && npm run dev` - Start Express dev server (port 5000)
- `cd server && npm start` - Start production server

---

## Environment Variables

### Client (`client.env.example`)
```
BETTER_AUTH_SECRET=your-super-secret-key
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL=mongodb://localhost:27017/pizza-delivery
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=noreply@example.com
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Server (`server.env.example`)
```
NODE_ENV=development
PORT=5000
HOST=localhost
DATABASE_URL=mongodb://localhost:27017/pizza-delivery
JWT_ISSUER=http://localhost:3000
JWT_AUDIENCE=pizza-delivery-api
BETTER_AUTH_URL=http://localhost:3000
SSLCOMMERZ_STORE_ID=your_test_store_id
SSLCOMMERZ_STORE_PASSWORD=your_test_store_password
SSLCOMMERZ_TEST_MODE=true
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=noreply@example.com
CRON_SCHEDULE=0 * * * *
CRON_TZ=UTC
LOW_STOCK_EMAIL_RECIPIENTS=admin@example.com
```

---

## Documentation

All project documentation is located in the `docs/` directory:

| # | Document | Description |
|---|----------|-------------|
| 00 | `00-technology-decisions.md` | Technology stack decisions |
| 01 | `01-requirement-analysis.md` | Client requirement analysis |
| 02 | `02-software-requirements-specification.md` | Software Requirements Specification |
| 03 | `03-roles-and-permissions.md` | Role-Based Access Control specification |
| 04 | `docs/04-system-workflows.md` | System workflows with Mermaid diagrams |
| 05 | `docs/05-module-breakdown.md` | Module breakdown and development plan |
| 06 | `docs/06-business-rules-and-edge-cases.md` | Business rules and edge cases |
| 07 | `docs/07-requirement-audit.md` | Phase 01 requirement audit |
| 08 | `docs/08-authentication-architecture.md` | Better Auth authentication architecture |
| 09 | `docs/09-system-architecture.md` | System architecture design |
| 10 | `docs/10-folder-architecture.md` | Folder architecture specification |
| 11 | `docs/11-database-schema-design.md` | MongoDB schema design |
| 12 | `docs/12-database-relationships-and-er-diagram.md` | Database relationships and ER diagram |
| 13 | `docs/13-rest-api-design.md` | REST API specification |
| 14 | `docs/14-authentication-and-authorization-design.md` | Authentication and authorization architecture |
| 15 | `docs/15-sslcommerz-payment-architecture.md` | SSLCOMMERZ payment integration architecture |
| 16 | `docs/16-realtime-email-and-scheduled-jobs.md` | Real-time, email, and scheduled jobs architecture |
| 17 | `docs/17-phase-02-final-audit.md` | Phase 02 final audit report |

---

## Development Standards

- **JavaScript only** - No TypeScript
- **ES Modules** where supported
- ** kebab-case** for folders and route files
- **camelCase** for JavaScript files
- **PascalCase** for React components
- **No Zod** - Manual JavaScript validation
- **No custom authentication** - Better Auth is the sole authentication system
- **Environment variables** for all secrets - never commit `.env` files

---

## Next Steps

1. Review all documentation in `docs/` to understand the system design
2. Configure environment variables in `client/.env` and `server/.env`
3. Run `npm run dev` to start both applications
4. Begin implementation following the module sequence in `docs/05-module-breakdown.md`
