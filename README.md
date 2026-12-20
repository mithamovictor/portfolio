# Portfolio — Victor Mithamo

Personal portfolio + client portal built with **Next.js 16 (App Router)**, **MongoDB Atlas**, **RustFS** (S3-compatible storage), **Paystack** payments, **Brevo** email, and the **dev.to API**.

## Public exposure rules

Only three things should be reachable publicly, and **none on default ports**:

| Service            | Exposure                                          | Port                           |
| ------------------ | ------------------------------------------------- | ------------------------------ |
| Portfolio web app  | Public (behind your domain / TLS)                 | `3100` (not 3000)              |
| MongoDB Atlas      | Atlas-managed TLS + SCRAM auth — never open 27017 | n/a (Atlas)                    |
| RustFS console/GUI | Public GUI only                                   | custom, e.g. `9100` (not 9001) |

The RustFS **S3 API port must stay internal** — the app stores zips there and hands out short-lived presigned URLs.

## Stack

- **Frontend + backend:** Next.js App Router — pages are server components; `/api/*` route handlers are the backend.
- **DB:** MongoDB Atlas via Mongoose. Collections: `SiteContent`, `Project`, `ContactMessage`, `Purchase`, `User`.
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

### MongoDB Atlas + Compass

1. In Atlas → **Database Access**, create a database user (e.g. `portfolio_app`) with a strong password and `readWrite` on the `portfolio` DB.
2. Put the connection string in `MONGODB_URI` (includes user + password).
3. In **Compass**: New Connection → paste the same `mongodb+srv://user:pass@cluster...` URI. Compass authenticates with the Atlas username/password (SCRAM-SHA-256) — there is no separate Compass credential.
4. App collections auto-create on first request; sample projects + site content are seeded automatically.

### Admin login

On first portal login attempt the app seeds an admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local`.

### Paystack webhook

In the Paystack dashboard set the webhook URL to `https://<domain>/api/purchases/webhook` and events to `charge.success`.

### RustFS

Create a bucket named `portfolio` (or set `RUSTFS_BUCKET`). The app needs `PutObject`, `GetObject`, `HeadObject`, `DeleteObject` on it.

## Scripts

- `pnpm dev` / `pnpm build` / `pnpm start`
- `node scripts/generate-resume.mjs` — regenerate `public/resume.pdf`
