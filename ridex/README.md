# RideX – Bike & Scooter Sharing System

React (Vite + Tailwind + Lucide) → Spring Boot REST API → PostgreSQL, secured with Spring Security + JWT + BCrypt.

```
ridex/
├── backend/    Spring Boot 3.3 · Java 17 · Maven
├── frontend/   React 18 · Vite · Tailwind CSS · lucide-react
├── database/   init.sql
├── scripts/    smoke-test.sh (API checks for all roles)
└── docker-compose.yml   (optional PostgreSQL)
```

## 1. Database
```bash
docker compose up -d                     # or install PostgreSQL and run: psql -U postgres -f database/init.sql
```
Tables (`users`, `vehicles`, `bookings`, `password_reset_tokens`) are created automatically on first start.

## 2. Backend  (http://localhost:8080)
```bash
cd backend
mvn spring-boot:run
```
Needs JDK 17+. Settings live in `src/main/resources/application.properties`; every value can be overridden with an
environment variable (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`, `FRONTEND_URL`, `SEED_ENABLED`).
Lombok is used: enable annotation processing in your IDE.

## 3. Frontend  (http://localhost:5173)
```bash
cd frontend
npm install
npm run dev
```
Vite proxies `/api` to `localhost:8080`. For a separately hosted API set `VITE_API_URL=https://api.example.com/api`.
For a photo hero background, drop `hero.jpg` into `frontend/public/`; otherwise the built-in scooter illustration is used.

## Demo accounts (seeded on first run – disable with `SEED_ENABLED=false`)
| Role  | Email             | Password     |
|-------|-------------------|--------------|
| ADMIN | admin@ridex.com   | Admin@12345  |
| STAFF | staff@ridex.com   | Staff@12345  |
| USER  | user@ridex.com    | User@12345   |

## How security works
* `POST /api/auth/login` checks email + BCrypt password, then **compares the selected role with the role stored in PostgreSQL**
  (mismatch → 403). Only then is a JWT issued.
* `JwtAuthFilter` validates the token and rebuilds authorities from the **database role on every request**, so the `role`
  claim in the token (or anything the browser sends) is never trusted. Disabled users are rejected immediately.
* URL rules in `SecurityConfig` plus `@PreAuthorize` on controllers: `/api/admin/**` ADMIN · `/api/staff/**` STAFF/ADMIN ·
  booking a ride and `/api/bookings/my/**` USER · fleet edits STAFF/ADMIN · deleting vehicles ADMIN.
* Public registration has no role field and always creates `USER`. ADMIN/STAFF accounts are created only via
  `POST /api/admin/users` (admin dashboard → People → Add staff or admin).
* Forgot password: random 256-bit token, only its SHA-256 hash is stored, 30-minute expiry, single use, same response whether
  or not the email exists. **No mail server is wired up yet:** the reset link is printed in the backend log. Add
  `spring-boot-starter-mail` and send it from `AuthService.forgotPassword` for production.
* Expired/invalid JWT → API returns 401 → the frontend clears the session and shows "Session expired" on the sign-in screen.
* Token storage: `localStorage` when "Remember me" is ticked, otherwise `sessionStorage`. Both are readable by injected
  scripts (XSS); for higher assurance move the JWT to an `HttpOnly; Secure; SameSite` cookie.

## Test all roles
With DB + backend running: `./scripts/smoke-test.sh` (login for all 3 roles, wrong password, role mismatch, protected
routes, registration, forgot-password). Then check the UI manually:
1. Sign in as each role → lands on `/admin`, `/staff`, `/app`.
2. While signed in as User open `/admin` → redirected back to `/app`.
3. Sign out → `/app` redirects to `/login`.
4. Set `ridex.jwt.expiration-minutes=1`, sign in, wait, click anything → "Session expired".
5. Resize to 360 px, 768 px and 1280 px.

## Production checklist
Set a new `JWT_SECRET` (`openssl rand -base64 48`), `SEED_ENABLED=false`, change `ddl-auto` to `validate` with Flyway
migrations, serve everything over HTTPS, restrict `CORS_ORIGINS`, and add login rate-limiting.
