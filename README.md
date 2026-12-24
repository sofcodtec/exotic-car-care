# Exotic Car Care — Full Local Project

One repository, one npm installation, one development command, and one native PostgreSQL database on your own computer. This edition adds isolated multi-store operations, staff account management, and SMTP password reset links. Website, client portal, admin panel and API remain in dedicated folders with their original features and design. This release has no hosted database or cloud deployment configuration. The browser loads all fonts, images, scripts and styles from the local application.

## Latest included update

This complete release already includes the live admin dashboard, editable demo workshop records, booking approval workflow, persistent admin and client in-app notifications, and configurable floating WhatsApp button. No separate patch is required. See README-ADMIN-PATCH.md for details of these features; its patch installation steps are not needed for this full project.

## Folder structure

```
Exotic-Car-Care-Local/
  frontend/
    website/        Public website pages, gallery, contact form
    client/         Customer portal: vehicles, bookings, service history, payments
    admin/          Staff login, dashboard, workshop, records, CRM, finance, CMS
    shared/         API transport, catalog, theme, media
    main.jsx        Frontend route selection and session handling
  backend/
    db/schema.sql   PostgreSQL schema; creates tables if missing
    src/
      server.mjs    Independent local Express API, start-up and database recovery
      db.mjs        Local-only PostgreSQL pool and initial admin bootstrap
      app.mjs       Auth, customer and admin API endpoints
      access.mjs    Role checks, store switching, users and password recovery
      mail.mjs      Optional SMTP reset email transport
      reset-admin.mjs Local administrator recovery command
      media.mjs     Media upload and serving
      setup.mjs     Optional database initialization command
  public/           Original visual assets
  scripts/dev.mjs   Starts frontend and API together
  tests/            Native PostgreSQL and browser regression tests
  .env.example      Local database configuration template
  package.json      Root commands and all dependencies
```

## First-time setup (Windows, macOS or Linux)

1. Install **Node.js 24+** and the native **PostgreSQL server** (e.g. PostgreSQL 16 or 17). PostgreSQL must be running locally when you want login, bookings, admin records and other database features. pgAdmin is optional.
2. Extract the ZIP, open its root folder in VS Code or a terminal.
3. This local-only ZIP includes a private `.env` with a preconfigured Super Admin email and unique initial password. Keep it private. Use the included file, or if it is missing, copy `.env.example` to `.env`. On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS/Linux: `cp .env.example .env`.

4. Edit .env and enter the password you chose when installing PostgreSQL.

   ```dotenv
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_NAME=exotic_car_care
   DB_USER=postgres
   DB_PASSWORD=your_actual_local_postgres_password
   ADMIN_EMAIL=admin@exotic.local
   ```

   Use a dedicated local database. If the configured user has permission to create databases, the API creates the database automatically the first time it is needed. If not, create it first in pgAdmin using a database administrator:

   ```sql
   CREATE DATABASE exotic_car_care;
   ```

   Make sure the configured user owns the database or has the permissions to create tables. A separate dedicated PostgreSQL role can be used instead of the default postgres account. This application never drops or resets an existing database. The database password is not a staff login password.

5. Install npm dependencies once, then run the project:

   ```sh
   npm ci
   npm run dev
   ```

   After the initial setup, **npm run dev** is the only application command needed. It launches React/Vite and Express as independent child processes. The PostgreSQL server is your computer's local service and may stay running independently; it is not downloaded or started by this application command.

## Open the application

| Area | URL |
|---|---|
| Website | http://localhost:5173/ |
| Client registration | http://localhost:5173/#register |
| Client login | http://localhost:5173/#login |
| Client portal | http://localhost:5173/#client (also /client) |
| Admin panel | http://localhost:5173/admin |
| Backend API health | http://127.0.0.1:4000/api/health |

The frontend and API are bound to loopback only. All browser API calls are relative /api/* requests. The Vite proxy routes them to the local Express service. The backend uses native PostgreSQL over local TCP with the pg driver. It rejects non-loopback database hosts. No cloud database URL, connection-string fallback, or embedded database runtime is included. Optional SMTP is the only external service connection, initiated when a password reset is requested and credentials are configured.

## Initial admin account

When a new local database is initialized, the backend creates the staff account from ADMIN_EMAIL and ADMIN_PASSWORD in the included private .env (14–128 characters). If ADMIN_PASSWORD is unset, the backend instead generates a random password and saves credentials privately to `.local/admin.txt`. The password is hashed using scrypt in the database. Do not share or commit the included .env; replace the password for any future production deployment.

The bootstrap creates a **Super Admin** when none exists. Changing the .env password later will not overwrite an existing staff account. For an existing database, preserve its DB_* settings in your .env and set ADMIN_EMAIL to the existing Super Admin email. Then run `npm run admin:reset:env` to explicitly set that account's password to ADMIN_PASSWORD and revoke its prior sessions. The command targets only the matching active Super Admin; it never changes other users or deletes records. If you have an existing database, do not delete it merely to reset login. Customer registration is available in the website. No demo client or existing private data is imported into a fresh database. Original sample layout previews remain available as examples, not live database records.


## Multiple stores and staff accounts

Sign in to the Admin Panel, then open **Users & stores** in the sidebar.

1. The Super Admin creates a store (name and optional address).
2. Select the new store using **Active store** in the sidebar.
3. Create a Store Admin or Staff user with a unique email and an initial password (minimum 14 characters).
4. The new user signs in through the same /admin URL. Their store is assigned on the server; they cannot switch stores.
5. A Store Admin can create/disable Staff accounts inside their own store, but cannot create or disable other Store Admins or create stores. The Super Admin can do that by selecting the appropriate store. A Staff user cannot manage users or stores.
6. All staff can change their own password under **My account**. Disabled accounts lose their sessions immediately. Accounts are retained for safe administration rather than permanently deleted.

| Capability | Super Admin | Store Admin | Staff |
|---|---|---|---|
| Create stores and select any store | Yes | No | No |
| Manage Store Admins | Selected store | No | No |
| Create/manage Staff users | Selected store | Own store | No |
| Customers, bookings, invoices, inquiries, operational records | Selected store | Own store | Own store |
| Shared public site, gallery and theme editor | Yes | No | No |
| Verified password recovery requests | Selected store | Own customers and Staff | No |
| Change own password | Yes | Yes | Yes |

The single brand website and gallery are shared across stores. Customers select their home store during registration; account history, vehicles, bookings and invoices are routed to that assigned store. Guest messages can select the intended store in the contact form. Super Admin views and edits one active store at a time (no combined dashboard). Staff account emails are globally unique. No independent databases or separate deployments are required. Authorization and store scoping are enforced by the API, not just hidden navigation.

### Existing database migration

Back up your local database first. The schema migration runs automatically on API startup and preserves existing data: original accounts, messages and workshop records are assigned to **Main Store**, and existing legacy staff admin accounts receive the original full administrative access as Super Admins. Nothing is dropped. Existing admin credentials continue working. New stores start empty. Do not change DB_NAME if you want to keep using your current local database.

## Forgot password and SMTP

Both the client login and admin login now have **Forgot password?**. To enable emailed reset links, add the following server-only environment variables to .env and restart the application:

```dotenv
APP_BASE_URL=http://localhost:5173
SMTP_HOST=your-smtp-server
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASSWORD=your-smtp-password
SMTP_FROM=your-verified-sender-address
```

Use the server, port, credentials and verified sender supplied by your email provider. Port 587 uses STARTTLS, while port 465 uses SMTP_SECURE=true. An authenticated external relay must be encrypted; for a deliberately configured local test relay only, SMTP_ALLOW_INSECURE=true allows plain local SMTP. Never put these credentials in a VITE_ variable or commit them.

**How it works:**
- Enter email in Forgot password.
- If the active account exists, the API generates a random one-time token, stores only its hash, and sends a reset link using your SMTP service. The public response does not reveal whether the account exists.
- Open the link on the computer running the app, choose and confirm a new password. Links expire after 15 minutes and cannot be reused; resetting or changing a password revokes existing sessions.
- Because this edition is loopback-only, the localhost link works on the computer where Exotic Car Care is running, not on a customer's remote computer. A future hosted version would need the real reachable APP_BASE_URL and separate deployment/security configuration.
- If SMTP is unavailable, the pending request is visible to the permitted manager under **Users & stores → Password reset requests**. The manager verifies identity in person or via a trusted contact process and generates a one-time code. The code is shown only once; the account holder can choose **I have a reset code** in the login screen.
- For the main administrator's local emergency recovery, run `npm run admin:reset`. To recover a specific active staff account, run `npm run admin:reset -- staff@example.com`. The command generates and displays a new strong password only in the local terminal, revokes sessions, and does not erase records. Keep terminal output private.

SMTP credentials have not been configured for a real provider in the delivered source. Email sending has been exercised against a local SMTP test server.

## Behavior when backend or database is unavailable

- Public website is rendered immediately from local React components and default site content. All public pages and static assets remain available when either service is stopped.
- Login, registration, contact submissions, database-saved gallery entries and workshop records require the API/database. These operations show a clear local-service error rather than crashing the website or showing a fake success message.
- An already open staff/client screen is not replaced with a whole-app error page when a request fails; the relevant request reports its error. Authentication is still enforced on the backend.
- If PostgreSQL is not running, the API still starts at port 4000, and its health endpoint returns HTTP 503 with `{ api: true, database: false }`. Once PostgreSQL becomes available, the API retries initialization and the frontend automatically retries failed session checks. If the API process itself has stopped, restart it with `npm run backend`; the website process remains running.
- Google Maps directions and WhatsApp links are ordinary user-initiated links, not automatic integrations. The site does not fetch them when rendering.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start frontend and backend together |
| `npm run frontend` | Start only the frontend |
| `npm run backend` | Start only the API |
| `npm run db:setup` | Explicitly initialize the local database, schema and initial admin |
| `npm run admin:reset` | Generate a new password for the local Super Admin |
| `npm run admin:reset:env` | Apply ADMIN_PASSWORD from .env to the matching existing Super Admin |
| `npm run build` | Build the complete frontend |
| `npm start` | Run the built frontend at port 4173 and API at 4000, after build |

Use Ctrl+C to stop the development processes. Port 5173 (4173 for preview) and 4000 must be free. Do not commit .env, .local credentials, node_modules or dist.

## Tests

All tests use dedicated local test databases with generated names. They do not use the main DB_NAME or its records; a local role with CREATE DATABASE and permission to delete its own test databases is required for online tests.

- `npm test`: verifies native PostgreSQL, permissions, accounts, bookings, invoices, CMS, media, cross-store isolation, disabled sessions and SMTP email recovery using a local test SMTP server.
- `npm run build`: builds all frontend folders.
- `npx playwright install chromium`: installs a browser if needed; can use CHROME_PATH instead.
- `npm run test:browser`: after build, tests website pages, responsive layout, client and admin workflows.
- `npm run test:access-browser`: after build, tests store creation, scoped staff accounts, user permissions and reset-password UI.
- `npm run test:offline`: uses a free frontend/backend port and verifies that both a stopped API and an unavailable PostgreSQL server leave the website accessible without automatic external requests.

For testing, a temporary native PostgreSQL server was used, with a separate test database. No database or account on your computer was changed as part of preparing this archive.

## Individual service pages (Super Admin CMS)

Open **Admin → Customize → Services & home services** and expand any service. Add new services or edit their title, short card description, hero tagline, background image, secondary detail image, full description, what's included (one item per line), process (one step per line, `Title | Description`), estimated duration and price/quote text. Upload JPEG, PNG or WebP images (up to 50 MB each; landscape images recommended). Images are stored in the local PostgreSQL database using the existing authenticated media endpoint. Click **Save changes** to publish. Uncheck **Published & available for booking** to hide the listing and detail page; unpublished images are not publicly accessible unless used by another published entry.

Public workshop and home-service cards link to their own service page (e.g. `/#service/mechanical-repair`). Booking buttons carry the selected service and correct workshop/home-service mode into the existing booking flow. Existing services have default detail content and local images without requiring database changes; review these starter descriptions and replace them with your workshop's actual offering. Default pages still render if the API is unavailable, while database-managed customizations require PostgreSQL. Existing service URLs remain stable after renaming once saved in the CMS.

## Website motion and compact service heroes

The public website uses the original near-black hero background throughout. Individual services have a compact heading and a right-aligned, admin-managed image fading into black. The responsive hero remains compact at mobile and desktop sizes.

Scroll reveals activate headings, photo/text pairs, service and package cards, process steps, portfolio, reviews, FAQ, booking calls to action and footer columns as they enter the viewport. Hero text enters in a short stagger; interactive cards have a subtle lift and image zoom. These effects use CSS and a shared IntersectionObserver, with no animation library or CDN. They play once per page visit and respect the operating system/browser reduced-motion setting. Keyboard-focused controls reveal immediately; browsers without IntersectionObserver see normal static content. The admin and client portal are unchanged.

After `npm run build`, run `npm run test:motion` for the public-page animation, hero sizing, responsive, accessibility and booking checks (requires Playwright Chromium). The test runs the preview on port 4173 with no backend required.

## Smooth wheel scrolling

Every public website page also uses lightweight inertial mouse-wheel scrolling. A standard wheel notch travels about 2.2 times its normal distance and eases gradually toward the destination rather than stopping abruptly. This is separate from scroll-reveal animations: the real window scroll position drives both effects. Rapid wheel notches accumulate, a reversal cancels the remaining travel, and page edges are clamped. There is no forced section snapping. Fine/fractional touchpad wheel gestures, native touch scrolling, nested scroll areas, form controls, browser zoom, keyboard scrolling and reduced-motion preferences keep their native behavior. Admin and client portal scrolling is unaffected.

To adjust the feel, change `scrollTuning.wheelMultiplier` or `scrollTuning.responseMs` in `frontend/website/useInertialScroll.js`. After building, `npm run test:inertia` verifies wheel travel, gradual settling, reversal, route changes, native controls and the reduced-motion fallback with Playwright.
