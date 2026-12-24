# Exotic Car Care — Admin live-data patch

## Install (existing project)
1. Make a backup of the existing project and PostgreSQL database. Stop the running dev server with Ctrl+C.
2. Extract this archive **inside the existing project root** (the directory containing package.json, frontend and backend). When prompted, overwrite matching source files. Do not create another nested project directory.
3. Keep your existing .env and PostgreSQL database. This patch deliberately contains neither credentials nor database data. No new npm dependencies are required.
4. Start PostgreSQL and run `npm run dev` from the project root. The backend applies the additive notification_reads migration automatically; it does not reset existing users, bookings, invoices or records.
5. Sign in at http://localhost:5173/admin using your existing admin credentials. If running a production-mode **local preview**, run `npm run build` then `npm start` instead.

## What changed
- All admin screens use the same dynamic shell and active-store database snapshot. Counts, customer records, jobs, invoices, inventory and contacts come from the selected store; no hardcoded sidebar or sample account.
- Admin data refreshes after changes, on focus, and every 15 seconds. Search and booking status filters use actual records.
- Requested bookings can be confirmed (approved), cancelled or later completed with an invoice. The existing optimistic revision protection and store permissions remain.
- Each admin's booking/contact notifications have per-account, per-store persistent read history in PostgreSQL. Opening the bell marks the currently displayed unread items read; new items stay unread.
- The client portal receives persistent in-app notifications on confirmation, cancellation, completion and payment updates. The client portal polls every 12 seconds and refreshes upon activity. There is no email, SMS or WhatsApp dispatch for these appointment notifications in this patch.
- Workshop Jobs, Inventory, Employees, CRM & Marketing and Suppliers have an **Add 3 demo records** action. These are editable, individually removable database records, explicitly labelled Demo. **Clear demo records** removes only marked demo rows in that section. The dashboard links to demo workshop jobs when the jobs section is empty. No fictitious customers, bookings or invoices are automatically inserted into a real store.
- Floating WhatsApp CTA appears on public website pages after an actual international-format business number is configured by Super Admin in Customize > Business information > WhatsApp with country code, then Save changes. No number is guessed or substituted from the placeholder phone.

## Before a real public launch
This remains the local PostgreSQL version: the current backend and cookie/origin configuration are designed for local HTTP. Do not expose the local development server publicly unchanged. Configure the hosting environment, production-approved domain/origins, HTTPS and secure cookie/session configuration; verify SMTP settings, database backups, supported hosting and store access. Remove any demo records from each store before accepting production bookings. Test a client signup, a booking approval, the notification bell and actual WhatsApp destination with your own production configuration.
