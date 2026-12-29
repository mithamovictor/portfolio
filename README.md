# Portfolio — Victor Mithamo

Personal portfolio + client portal built with **Next.js 16 (App Router)**, **PostgreSQL + TypeORM**, **RustFS** (S3-compatible storage), **Paystack** payments, **Brevo** email, and the **dev.to API**.

## Public exposure rules

Only three things should be reachable publicly, and **none on default ports**:

| Service            | Exposure                                                         | Port                            |
| ------------------ | ---------------------------------------------------------------- | ------------------------------- |
| Portfolio web app  | Public (behind your domain / TLS)                                | `3100` (not 3000)               |
| PostgreSQL         | Shared infra on `server-common-net` — never expose 5432 publicly | n/a (shared)                    |
| RustFS console/GUI | Shared infra GUI only                                            | custom, e.g. `13592` (not 9001) |

The RustFS **S3 API port must stay internal** — the app stores zips there and hands out short-lived presigned URLs.

## Stack

- **Frontend + backend:** Next.js App Router — pages are server components; `/api/*` route handlers are the backend.
- **DB:** PostgreSQL via TypeORM. Tables: `users`, `site_contents`, `projects`, `contact_messages`, `purchases`, `cart_orders`, `blog_posts`.
- **Auth:** JWT in httpOnly cookies (`vm_auth`), bcrypt password hashing, edge middleware guards `/portal/*`.
- **Storage:** RustFS via AWS SDK v3 (S3-compatible) — project code zips.
- **Payments:** Paystack initialize/verify + webhook (HMAC-SHA512 verified).
- **Email:** Brevo transactional API — contact notifications, auto-replies, purchase links.
- **Blog:** dev.to API (`/articles/me/all`).
- **Scheduling:** Calendly link on the contact page.

## Pages

- `/` — hero, stats, services, featured projects, latest posts, booking CTA
- `/projects` — all projects (DB-driven)
- `/posts` — dev.to articles
- `/download` — free zips + paid code via Paystack (one-time emailed links)
- `/contact` — Calendly card + message form (two-way threads at `/message/<token>`)
- `/resume.pdf` — generated resume download
- `/portal` — admin dashboard (login at `/portal/login`)

## Portal features

- Edit hero copy, socials, stats, services, Calendly URL → `SiteContent`
- CRUD projects; upload `.zip` code archives to RustFS; set free/paid pricing
- Inbox for contact messages with threaded replies (emails the sender)
- Sales table: purchases, proof-of-purchase codes, download-link usage

## Setup

```bash
pnpm install
cp .env.example .env.local   # fill in values
pnpm dev                     # http://localhost:3100
```

### PostgreSQL

1. For local dev, run Postgres (Docker or local install) and set `DATABASE_URL=postgresql://user:pass@localhost:5432/portfolio` in `.env.local`.
2. For production, Postgres runs on the shared `server-common-net` infrastructure; the web container reaches it as `postgres:5432`.
3. Tables are synchronized by TypeORM on boot; sample projects, site content, and the admin user are seeded automatically.

### Admin login

On first app boot the seed creates an admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local` (no-op if any user already exists).

### Paystack webhook

In the Paystack dashboard set the webhook URL to `https://<domain>/api/purchases/webhook` and events to `charge.success`.

### RustFS

RustFS also runs on the shared infrastructure (`rustfs:9000` internally). The app creates the `portfolio` bucket on boot if missing and signs downloads against `RUSTFS_PUBLIC_ENDPOINT` (browser-reachable). The app needs `PutObject`, `GetObject`, `HeadObject`, `DeleteObject` on it.

## Deployment (GitHub Actions)

`.github/workflows/deploy.yml` builds the image on GitHub-hosted runners, then deploys over SSH to the target server.

Required secrets: `SSH_PRIVATE_KEY`, `TARGET_SERVER_USER`, `TARGET_SERVER_HOST` (plus the app secrets already listed in `.env.example`).

Optional variables: `DEPLOY_PATH` (default `/opt/portfolio`), `TARGET_SERVER_PORT` (default `22`, or include `host:port` in `TARGET_SERVER_HOST`).

The target server must have Docker + Compose, access to the `server-common-net` network, and permission to pull `ghcr.io` images (the workflow runs `docker login` on the target with `GITHUB_TOKEN`).

## Scripts

- `pnpm dev` / `pnpm build` / `pnpm start`
- `node scripts/generate-resume.mjs` — regenerate `public/resume.pdf`
