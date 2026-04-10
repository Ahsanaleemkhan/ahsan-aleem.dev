# Portfolio (Next.js)

This project includes:

- public portfolio pages
- admin dashboard and content management
- client portal system with task tracking
- MySQL-backed authentication and portal data

## Running Locally

1. Install dependencies.

```bash
npm install
```

2. Set environment variables in `.env.local`.

3. Start dev server.

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## MySQL Setup (Shared Hosting Friendly)

This app now uses MySQL (not MongoDB) for:

- admin login sessions
- portal credentials
- portal tasks, notifications, and email logs

You can use either a URL connection string or separate host variables.

### Option A: Connection URL

```env
DATABASE_URL=mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/DB_NAME
```

### Option B: Individual Variables

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=portfolio
```

## Auth and Portal Environment Variables

```env
ADMIN_EMAIL=admin@portfolio.local
ADMIN_PASSWORD=admin@portfolio2024

DEMO_PORTAL_CODE=DEMO-001
DEMO_PORTAL_EMAIL=client@example.com
DEMO_PORTAL_PASSWORD=Demo@12345

# Demo exposure controls
# In production, keep these false unless you explicitly want public demo visibility.
ALLOW_PUBLIC_DEMO_INFO=false
ALLOW_PUBLIC_DEMO_PASSWORD=false
ALLOW_ADMIN_DEMO_PASSWORD_VIEW=false

ADMIN_NOTIFY_EMAIL=ahsanaleemofficial@gmail.com
ADMIN_NOTIFY_EMAILS=ahsanaleemofficial@gmail.com

# Keep false for strict password auth.
ALLOW_LEGACY_PORTAL_EMAIL_AUTH=false

# SMTP email delivery (optional but recommended)
SMTP_HOST=smtp.yourhost.com
SMTP_PORT=587
SMTP_USER=smtp_user
SMTP_PASS=smtp_password
SMTP_SECURE=false
SMTP_FROM="Portfolio Bot <no-reply@yourdomain.com>"

# One-time import helper for non-demo portal passwords
MIGRATION_DEFAULT_PORTAL_PASSWORD=Migrated@1234
```

## One-Time Legacy Data Migration

If you have old portal data in `data/client-portals.json`, import it into MySQL with:

```bash
npm run migrate:legacy-portals
```

After importing:

- use Admin -> Client Portals to reset each migrated portal password
- the admin page now includes a `Reset Password` action per portal

## Notes

- Database tables are auto-created on first API usage.
- Admin authentication is cookie-based with server-side session records.
- Client portal access uses `portalCode + password`.
- Client portal login is sent in POST body (not URL query params).
- Task notification emails are sent via SMTP when configured.
- If SMTP is not configured, email logs remain in `queued` status.
