# Cedarline — Real Estate Listing Description & Photo Agent

Agents record property facts and photo captions. A template writer drafts a listing description from bedrooms, bathrooms, living area, neighborhood, and highlights. Brokers approve that wording before an active listing shows it in public. Photo rows store a room, a caption, and a local image path. The app does not push to an MLS and does not call a paid image model.

Website: https://imrandev.bd

## Features

- **Facts first.** Every listing stores address, city, price in cents, beds, baths, square feet, property type, status, neighborhood, and highlights. Status moves among draft, active, pending, and sold.
- **Template writer.** A LISTING_COPY job reads those fields and writes a headline plus three short paragraphs. Half baths stay half baths. Highlight lines are joined into a sentence instead of being replaced with stock phrases.
- **Broker approval.** Draft copy stays off the public page. A broker with the approve permission marks it approved. If the agent edits an approved draft, it returns to draft so the public page cannot drift.
- **Photo records.** Each photo row is a room, a caption, a sort order, and a local path or https URL. The desk ships SVG plates under /media so a listing can be illustrated without a remote image service.
- **Open houses.** Agents attach a start and end to the listing. The public page shows windows that have not ended. The desk keeps the full list, including ones already held.
- **Copywriter switch.** Settings include copywriterEnabled. When it is off, the queue refuses new description jobs and a running job fails with a clear reason instead of writing copy.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite, bcryptjs password hashes, and jose JWTs in an httpOnly cookie. Middleware checks the cookie on agent and desk routes. Each action checks permissions stored on the role in the database. Description work is a `LISTING_COPY` row in the Job table.

## Setup

```bash
npm install
npx prisma migrate deploy
npx prisma db seed
npm run build
npm run dev
```

`npm run jobs` processes due jobs from the command line. The same worker runs from **Jobs → Run due jobs** on the broker desk.

Copy `.env.example` to `.env` if you need a fresh secret. `JWT_SECRET` must be at least 32 characters. `DATABASE_URL` points at the SQLite file Prisma creates under `prisma/`.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@listings.test | Admin12345! |
| Broker (staff) | staff@listings.test | Staff12345! |
| Agent | user@listings.test | User12345! |

The broker role can approve copy, edit listings, and manage users who are agents. It cannot delete users or edit roles. Those two permissions stay on the admin role.

## Feature flag

`copywriterEnabled` lives in Settings. When it is off, queueing a description is refused and a job that is already waiting fails with a clear error instead of writing copy.

## Description job

On a listing, **Queue description** inserts a `LISTING_COPY` job. It does not write the paragraph inline. Run `npm run jobs` or the desk button. The worker reads beds, baths, square feet, neighborhood, price, property type, and highlight lines, then saves a draft headline and body. A broker approves it. Agent edits after approval return the copy to draft.

One seeded job is already pending for 701 Oak Street so the queue has something to run.

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/listings`, `/listings/[id]`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/forbidden`.

Agent: `/dashboard`, `/my-listings`, `/my-listings/new`, `/my-listings/[id]`, `/profile`, `/settings`, `/notifications`.

Desk: `/admin` plus listings, copy, photos, open houses, jobs, users, roles, notifications, messages, audit, journal, testimonials, pricing, media, and settings.

CSV: `GET /api/listings/export` (signed-in role with `export.listings`).

## Honest limits

- Descriptions are a deterministic template, not a language-model call.
- Photos are metadata plus SVG plates in `public/media`, or an https path you type. There is no image upload pipeline and no generated photography.
- Open-house times are stored and shown in UTC.
- List price is capped at $20,000,000 because `priceCents` is a 32-bit integer.
- There is no MLS, portal, or payment integration. Pricing plans are content, not checkout.

## Contact

Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
