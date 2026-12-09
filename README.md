# KUSH GO

[![CI](https://github.com/othy-malone/kush-go-storefront/actions/workflows/ci.yml/badge.svg)](https://github.com/othy-malone/kush-go-storefront/actions/workflows/ci.yml)

Online storefront and admin panel for a drinks delivery service in Juba, South Sudan. Customers browse
the menu, build a cart and check out; the order is saved and handed off to the shop on WhatsApp, which
is how most customers there already order.

## Screenshots

| Menu by category | Cart |
|---|---|
| ![Category tiles](docs/screenshots/home.jpg) | ![Cart drawer](docs/screenshots/cart.jpg) |
| **Product cards with in-card stepper** | **Checkout** |
| ![Product cards](docs/screenshots/menu.jpg) | ![Checkout](docs/screenshots/checkout.jpg) |

<p align="center"><img src="docs/screenshots/age-gate.jpg" alt="Age gate" width="49%"></p>

## Features

**Shop**
- Menu by category with search, photo tiles and per-size pricing (e.g. 350 ml / 750 ml / 1 litre)
- Cart with an in-card quantity stepper and a slide-out drawer
- Checkout that saves the order and opens a pre-filled WhatsApp message (`KG-<number>`)
- Optional customer accounts with order history
- Age gate (18+) before the menu is shown
- Currency and price note set by the shop in admin (SSP by default; the live shop uses ksh)

**Admin**
- Password sign-in with server-side sessions
- Orders with status tracking
- Categories, products, sizes and photo uploads
- Store settings: contact details, opening hours, delivery fee, minimum age

## Stack

Next.js 16 (App Router, server actions) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 7 on
PostgreSQL · Zod · Vitest

## Run locally

Requires Node.js 22.12+ and PostgreSQL 16.

```
npm ci
npm run db init          # creates a local Postgres cluster and prints the DATABASE_URL line
npm run db start
cp .env.example .env     # then paste DATABASE_URL into .env
npm run db:migrate
npm run db:seed
npm run admin:create
npm run dev              # http://localhost:3400
```

`npm test`, `npm run typecheck` and `npm run lint` run the same checks as CI.

## Deploy

- [DEPLOY-RENDER.md](DEPLOY-RENDER.md): free hosting on Render with a Neon database (`render.yaml` blueprint). Photos are stored in the database because the free plan has no disk.
- [DEPLOY.md](DEPLOY.md): any Node host with PostgreSQL and a persistent upload folder.

## Notes

Contact details in `src/lib/settings.ts` are placeholders; the real ones are set in the admin
Settings page. Product photo sources and licences are listed in `src/data/photo-credits.json`.
