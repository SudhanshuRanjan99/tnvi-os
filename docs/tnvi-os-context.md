# tnvi-os — Project Context File
> Paste this at the start of any new Claude chat to continue building.

---

## What is tnvi-os?

A multi-tenant SaaS Business Operating System. Each organization gets access to multiple business portals (CRM, Inventory, Finance, etc.) all powered by one shared API and one shared database.

**App name:** tnvi-os  
**Project location:** `C:\dev\tnviOS`  
**GitHub:** push to your own repo after each session

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| Backend API | NestJS (apps/api, port 3000) |
| Database ORM | Drizzle ORM (NOT Prisma) |
| Database | PostgreSQL (Docker, port 5432) |
| Cache / Queue | Redis + BullMQ (Docker, port 6379) |
| File Storage | MinIO / S3-compatible (Docker, port 9000) |
| Email (dev) | Mailhog (Docker, port 8025) |
| Frontend | Next.js 14 App Router (all portals) |
| Styling | Tailwind CSS only — no inline styles, no CSS modules |
| Auth | JWT RS256 (asymmetric keys), bcrypt cost 12 |

---

## Monorepo Structure

```
tnvi-os/
├── apps/
│   ├── api/          → NestJS backend (port 3000) — THE ONLY BACKEND
│   ├── shell/        → Workspace launcher portal (port 3001) ✅ BUILT
│   ├── admin/        → Org management portal (port 3002)
│   ├── crm/          → CRM portal (port 3003)
│   ├── inventory/    → Inventory portal (port 3004)
│   ├── finance/      → Finance portal (port 3005)
│   └── documents/    → Documents portal (port 3006)
├── packages/
│   ├── ui/           → Shared React components
│   ├── auth-client/  → Shared auth hooks and API client
│   ├── shared/       → Shared TypeScript types and Zod schemas
│   └── config/       → Env validation and shared configs
├── docs/
├── docker-compose.yml
├── turbo.json
├── pnpm-workspace.yaml
└── .env
```

---

## The Golden Rules (NEVER break these)

1. **ONE API only** — all portals talk to `apps/api`. Never create `apps/crm/api` or any second backend.
2. **ONE database** — never create a second database.
3. **Portals never use Drizzle** — only `apps/api/src` touches the database.
4. **Every table has `organizationId`** — for multi-tenant isolation.
5. **Never import across portals** — `apps/crm` cannot import from `apps/finance`.
6. **Drizzle ORM only** — never Prisma, never raw SQL with user input.
7. **Tailwind only** — no inline styles, no CSS modules, no arbitrary values like `p-[13px]`.
8. **Never return `passwordHash` or `mfaSecret`** in any API response.
9. **JWT RS256** — never HS256. Access token TTL 15 minutes. Refresh token TTL 7 days.
10. **bcrypt cost 12** — never lower for password hashing.

---

## Internal Package Names

All packages use the `@tnvi-os/` prefix:
- `@tnvi-os/config`
- `@tnvi-os/shared`
- `@tnvi-os/ui`
- `@tnvi-os/auth-client`
- `@tnvi-os/api`
- `@tnvi-os/shell`
- `@tnvi-os/admin`
- `@tnvi-os/crm`
- `@tnvi-os/inventory`
- `@tnvi-os/finance`
- `@tnvi-os/documents`

---

## What Has Been Built ✅

### Infrastructure
- ✅ Turborepo + pnpm workspace monorepo
- ✅ Docker setup: PostgreSQL, Redis, MinIO, Mailhog
- ✅ `.env` file with all environment variables
- ✅ JWT RS256 key pair generated and stored in `.env`
- ✅ MFA encryption key generated and stored in `.env`

### packages/config
- ✅ Zod env validation — crashes loudly on startup if any required env var is missing
- ✅ Exports: `validateEnv()`, `Env` type

### packages/shared
- ✅ TypeScript types: `User`, `Organization`, `OrganizationMembership`
- ✅ Enums: `Role` (OWNER, ADMIN, MEMBER, VIEWER), `OAuthProvider`
- ✅ Zod schemas: `registerSchema`, `loginSchema`, `forgotPasswordSchema`, `resetPasswordSchema`
- ✅ Password schema enforces: 8+ chars, uppercase, lowercase, number, special char
- ✅ API response types: `ApiResponse<T>`, `PaginatedResponse<T>`, `ApiError`

### apps/api — Foundation
- ✅ NestJS app with global prefix `/api/v1`
- ✅ Helmet.js security headers (CSP, HSTS, etc.)
- ✅ CORS configured for all portal origins
- ✅ ValidationPipe: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`
- ✅ Swagger docs at http://localhost:3000/docs
- ✅ Global exception filter (safe error messages to client)
- ✅ EventEmitter2 for cross-module events
- ✅ NestJS Schedule module

### apps/api — Database (Drizzle ORM)
- ✅ DrizzleService connected to PostgreSQL
- ✅ All migrations applied successfully

**Database tables created:**

| Table | Purpose |
|-------|---------|
| users | User accounts |
| sessions | JWT refresh token sessions |
| oauth_accounts | Google/GitHub/Microsoft OAuth links |
| organizations | Tenant organizations |
| organization_memberships | User ↔ Org with role |
| mfa_credentials | TOTP MFA secrets (AES-256-GCM encrypted) |
| permissions | Per-user permission overrides |
| audit_logs | Immutable audit trail |
| contacts | CRM contacts |
| pipeline_stages | CRM pipeline stages |
| deals | CRM deals/opportunities |
| activities | CRM activity log |
| categories | Inventory categories |
| suppliers | Inventory suppliers |
| products | Inventory products |
| stock_locations | Inventory warehouses/stores |
| stock_levels | Stock quantity per product per location |
| stock_movements | Stock change audit trail |
| purchase_orders | Inventory purchase orders |
| purchase_order_items | PO line items |
| finance_customers | Finance billing customers |
| finance_accounts | Chart of accounts |
| invoices | Finance invoices |
| invoice_items | Invoice line items |
| payments | Invoice payments |
| folders | Documents folders |
| files | Uploaded files (S3-backed) |
| file_shares | Shareable file links |
| notifications | In-app notifications |
| webhook_endpoints | Outbound webhook configs |
| webhook_deliveries | Webhook delivery log |
| workflows | Workflow automation definitions |
| workflow_runs | Workflow execution history |

### apps/api — Auth Module ✅
- ✅ `POST /api/v1/auth/register` — creates user + organization, returns user + org
- ✅ `POST /api/v1/auth/login` — returns `accessToken`, `refreshToken`, `sessionId`
- ✅ `POST /api/v1/auth/refresh` — token refresh with rotation
- ✅ `POST /api/v1/auth/logout` — deletes session
- ✅ `GET /api/v1/auth/me` — returns user + organization + role
- ✅ `GET /api/v1/auth/sessions` — list active sessions
- ✅ `DELETE /api/v1/auth/sessions/:id` — revoke a session
- ✅ JWT RS256 signing and verification working
- ✅ bcrypt cost 12 password hashing
- ✅ Account lockout after 5 failed attempts (15 min lock)
- ✅ Refresh token stored hashed in Session table
- ✅ JwtStrategy validates `iat` against `passwordChangedAt`
- ✅ JwtGuard working

### apps/shell — Shell Portal ✅ (port 3001)
- ✅ Next.js 14 App Router
- ✅ Tailwind CSS configured
- ✅ `/` — Landing page with Sign In button
- ✅ `/login` — Login form, connects to API, stores tokens in localStorage
- ✅ `/dashboard` — Workspace launcher showing all portal cards
  - Admin (slate-700)
  - CRM (blue-600)
  - Inventory (amber-600)
  - Finance (emerald-600)
  - Documents (orange-600)
- ✅ Sign out button clears tokens and redirects to login
- ✅ Shows user name and organization name in header

---

## What Still Needs to Be Built ❌

### apps/shell
- ❌ `/register` — Registration page
- ❌ `/login` — OAuth buttons (Google, GitHub, Microsoft)
- ❌ `/mfa` — MFA verification page
- ❌ `/profile` — User profile, change password, active sessions, MFA setup

### apps/api — Auth extensions
- ❌ OAuth module (Google, GitHub, Microsoft)
- ❌ SAML SSO module
- ❌ MFA module (TOTP with speakeasy)
- ❌ Forgot password / reset password endpoints
- ❌ Email verification

### apps/api — Business modules
- ❌ RBAC module (guards, permission checks, seed data)
- ❌ CRM module (contacts, deals, pipeline, activities, dashboard)
- ❌ Inventory module (products, stock, purchase orders, suppliers)
- ❌ Finance module (invoices, payments, accounts, reports)
- ❌ Documents module (file upload to S3, folders, sharing, virus scan)
- ❌ Notifications module (Socket.IO real-time)
- ❌ Webhooks module (outbound with HMAC signatures + retry)
- ❌ Workflows module (automation engine)
- ❌ AI Copilot module (Anthropic Claude API + MCP)
- ❌ Organizations module (admin endpoints)
- ❌ Users module (user management endpoints)

### Frontend portals
- ❌ apps/admin — Organization management, members, RBAC, audit log, webhooks, SAML
- ❌ apps/crm — Contacts, deals kanban, pipeline, activities
- ❌ apps/inventory — Products, stock levels, purchase orders, suppliers
- ❌ apps/finance — Invoices, payments, accounts, reports
- ❌ apps/documents — File manager, upload, sharing, trash

### packages/ui
- ❌ All shared components (Button, Input, Card, DataTable, Badge, EmptyState, etc.)

### packages/auth-client
- ❌ API client with auto token refresh
- ❌ React Query hooks (useAuth, useLogin, useLogout)

---

## Key Files and Their Purpose

| File | Purpose |
|------|---------|
| `apps/api/src/main.ts` | NestJS bootstrap, helmet, CORS, ValidationPipe, Swagger |
| `apps/api/src/app.module.ts` | Root module — imports all other modules |
| `apps/api/src/database/drizzle.service.ts` | PostgreSQL connection via Drizzle ORM |
| `apps/api/src/database/schema/index.ts` | Exports all Drizzle schema tables |
| `apps/api/src/modules/auth/auth.module.ts` | Auth module with RS256 JWT config |
| `apps/api/src/modules/auth/auth.service.ts` | Register, login, logout, refresh, getMe logic |
| `apps/api/src/modules/auth/auth.controller.ts` | Auth HTTP routes |
| `apps/api/src/modules/auth/strategies/jwt.strategy.ts` | Passport JWT strategy (RS256) |
| `apps/api/src/modules/auth/guards/jwt.guard.ts` | JwtGuard for protecting routes |
| `apps/api/drizzle/migrations/` | Generated SQL migrations |
| `apps/shell/src/app/login/page.tsx` | Login page |
| `apps/shell/src/app/dashboard/page.tsx` | Portal launcher dashboard |
| `packages/config/src/env.ts` | Zod env validation |
| `packages/shared/src/schemas/auth.ts` | Zod schemas for auth forms |
| `docker-compose.yml` | PostgreSQL, Redis, MinIO, Mailhog |
| `.env` | All environment variables (never commit this) |

---

## Environment Variables (in .env)

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tnvi_os
REDIS_URL=redis://localhost:6379
JWT_PRIVATE_KEY=<base64 encoded RS256 private key>
JWT_PUBLIC_KEY=<base64 encoded RS256 public key>
JWT_ACCESS_TTL=900
JWT_REFRESH_TTL=604800
MFA_ENCRYPTION_KEY=<base64 random 32 bytes>
MINIO_ENDPOINT=http://localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=tnvi-os
SMTP_HOST=localhost
SMTP_PORT=1025
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_SHELL_URL=http://localhost:3001
NEXT_PUBLIC_ADMIN_URL=http://localhost:3002
NEXT_PUBLIC_CRM_URL=http://localhost:3003
NEXT_PUBLIC_INVENTORY_URL=http://localhost:3004
NEXT_PUBLIC_FINANCE_URL=http://localhost:3005
NEXT_PUBLIC_DOCUMENTS_URL=http://localhost:3006
```

---

## How to Start the Project

```bash
# 1. Start Docker services
docker compose up -d

# 2. Start the API (in one terminal)
pnpm --filter @tnvi-os/api dev

# 3. Start the Shell portal (in another terminal)
pnpm --filter @tnvi-os/shell dev
```

Then open:
- http://localhost:3001 — Shell portal
- http://localhost:3000/docs — API Swagger docs
- http://localhost:8025 — Mailhog email UI
- http://localhost:9001 — MinIO file storage UI

---

## Test User (already in the database)

- **Email:** test@example.com
- **Password:** Test@1234
- **Organization:** Test Org
- **Role:** OWNER

---

## Common Commands

```bash
# Install all dependencies
pnpm install

# Run all apps in dev mode
pnpm dev

# Generate a new Drizzle migration
pnpm --filter @tnvi-os/api exec drizzle-kit generate --name <migration-name>

# Apply migrations to database
pnpm --filter @tnvi-os/api exec drizzle-kit migrate

# Open Drizzle Studio (visual DB browser)
pnpm --filter @tnvi-os/api exec drizzle-kit studio

# Push to GitHub
git add .
git commit -m "feat: describe what you built"
git push
```

---

## Design System Rules

- **Primary color:** violet-600
- **Page background:** bg-gray-50
- **Card background:** bg-white, border-gray-200, rounded-xl, shadow-sm
- **Body text:** text-gray-700, text-sm
- **Muted text:** text-gray-500
- **Page title:** text-2xl font-semibold text-gray-900
- **Portal accent colors** (navigation only, not content areas):
  - Shell: violet-600
  - Admin: slate-700
  - CRM: blue-600
  - Inventory: amber-600
  - Finance: emerald-600
  - Documents: orange-600
- **Forms:** always react-hook-form + zod
- **Server state:** always React Query, never useEffect for fetching
- **Tables:** always DataTable from @tnvi-os/ui
- **No arbitrary Tailwind values** like p-[13px]

---

## Known Issues / Notes

- The `modules` and `events` text array columns in Drizzle schema use `default('{}' as any)` instead of `default([])` to avoid a drizzle-kit SQL generation bug with empty array defaults.
- Auth tokens are stored in `localStorage` for now (development only). Production should use httpOnly cookies.
- The JWT keys must be regenerated if the API returns 401 after a fresh login — this happened once during development and was fixed by regenerating the RS256 key pair using Node.js crypto.

---

*Last updated after: Shell portal login and dashboard working end-to-end.*
