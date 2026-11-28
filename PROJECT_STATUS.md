# Project status

## Phase 1: Foundation: COMPLETE
**Built**
- Monorepo: `frontend/`, `backend/`, `docs/`
- Backend: Express app factory, env loader, Mongoose connection, helmet, CORS allow-list, central error handler (validation, cast, duplicate-key, bad JSON), `GET /api/health`
- Frontend: Vite, Tailwind v4, React Router, Axios client with normalised errors, layout context, landing page, disabled login/register placeholders, public and app layouts, responsive sidebar (drawer on mobile), 404 page, system-status page calling the real API

**Tested**
- Backend (`node --test`, real MongoDB): health reports DB connected; JSON 404; CORS allows only configured origin: 3/3 pass
- Frontend (vitest): routing, disabled placeholders, 404s, app shell: 5/5 pass
- Browser E2E (Playwright): landing renders; status page shows API reachable + DB connected; mobile drawer opens/closes; no horizontal overflow at 375px; no console errors

**Known issues / notes**
- Login and register forms are intentionally disabled until Phase 2.
- Google Fonts load from the CDN; falls back to system fonts offline.

## Phase 2: Authentication and roles: COMPLETE
**Built**
- `User` model: name, unique lowercase email, bcrypt hash (`select: false`), role (student/faculty/admin/management), status (active/pending/suspended), institution, department, ID number (unique per institution), `tokenVersion`, timestamps
- APIs: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`; admin-only `GET/POST /api/admin/users`, `PATCH /api/admin/users/:id/status`
- Middleware: `authenticate` (verifies JWT, reloads user from DB each request, checks token version and status), `authorize(...roles)`, auth rate limiter
- Frontend: real login and register (validation, show/hide password, loading and error states), `AuthContext`, `ProtectedRoute` with role guards, `PublicOnlyRoute`, role-based redirect and sidebar, logout, admin Users page (search, filter, create, suspend/reactivate)
- `npm run seed:admin` to create the first administrator

**Security decisions**
- Public registration is student-only; `.strict()` validation rejects `role`/`status` fields. Privileged accounts are created by an admin.
- Logout is real: it bumps `tokenVersion`, so the old JWT stops working everywhere. Suspending a user does the same.
- Login returns one generic error for unknown email and wrong password, with a dummy-hash compare to even out timing.
- JWT pinned to HS256; `alg: none` and wrong-key tokens are rejected. Server refuses to run without a strong `JWT_SECRET`.
- Login payloads must be strings (NoSQL-operator payloads get 400).
- Auth endpoints are rate-limited (30 per 15 min per IP by default).

**Deviations from the prompt pack (deliberate)**
- `bcryptjs` instead of native `bcrypt`: same algorithm and hash format, no native build step on Render/Vercel.
- JWT is sent as a Bearer header and stored in `localStorage` (works across the Vercel and Render domains with no CSRF exposure). The trade-off is that XSS could read it; React escapes output and no `dangerouslySetInnerHTML` is used. Consider httpOnly cookies on a shared parent domain before production.

**Tested**
- Backend (`node --test`, real MongoDB): 20/20: register, role/status injection refused, duplicate email (case-insensitive), duplicate ID per institution, validation, hashing, login errors, NoSQL payloads, expired/forged/`none` tokens, logout invalidation, suspended and pending accounts, 401/403 on admin routes for every role, admin create/filter/suspend, self-suspend blocked, rate limiting (429)
- Frontend (vitest): 13/13: route guards, role redirects, form validation, server errors, password toggle, stale-token sign-out
- Browser E2E (Playwright, live API + DB): 19/19: register, reload keeps session, logout clears token, duplicate email, bad credentials, tampered token forces sign-out, student blocked from `/admin/users`, admin creates faculty and suspends a student from the UI, suspended login refused, faculty blocked from `/admin`; zero console errors

**Known issues**
- No password reset or email verification yet (needs an email provider).
- Rate limiter is in-memory (per server instance); use a shared store if the API scales out.

## Next: Phase 3: Student profile and dashboard
