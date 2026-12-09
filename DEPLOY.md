# Hosting KUSH GO

KUSH GO is a Node.js app (Next.js 16) with a PostgreSQL database. It cannot run as plain files in a
`public_html` folder. The host needs:

- **Node.js 22.12 or newer**
- **PostgreSQL 16**
- **A permanent folder** for uploaded product photos (kept across restarts and deploys)
- **HTTPS** — admin sign-in only works over HTTPS in production

## 1. Settings (environment variables)

Set these in the host's environment settings (see `.env.example`):

| Name | Value |
|---|---|
| `DATABASE_URL` | `postgresql://USER:STRONG_PASSWORD@HOST:5432/kushgo` |
| `UPLOAD_DIR` | Full path to the permanent photo folder |
| `TIME_ZONE` | `Africa/Juba` (optional; this is the default) |

Never set `COOKIE_INSECURE` in production.

## 2. Install, build, set up the database

```
npm ci
npm run build
npm run db:deploy      # creates the tables
npm run db:seed        # first time only: adds the categories and starter whiskies
```

## 3. Create the admin

```
npm run admin:create
```

It asks for a username and a password (hidden, at least 10 characters, typed twice).

## 4. Start

```
npm start
```

The site listens on the port in the `PORT` environment variable (most Node hosts set it automatically;
without it, port 3000). Point the HTTPS domain at it.

## 5. Backups

Back up the database (`pg_dump -Fc`) and the `UPLOAD_DIR` folder every day, and test a restore once.

## Updating later

Upload the new files, then run `npm ci`, `npm run build`, `npm run db:deploy`, and restart.
