# Aquakome (AquaTrace) — Fish Traceability Platform MVP

QR-code-based traceability for Nigerian aquaculture farms. Farmers log batch
data; anyone can scan a QR code to view a public, read-only trace page — no
login required to view.

## Stack

- **Backend:** Node.js + Express → Render
- **Database:** PostgreSQL (Neon), sequential migrations run via `start.sh`
- **Frontend:** React + Vite + Tailwind CSS → Vercel
- **Auth:** JWT access + refresh tokens, farmer accounts only
- **QR codes:** `qrcode` npm package, generated server-side on batch creation
- **Photo storage:** Cloudflare R2 (S3-compatible), pre-signed direct uploads

## Repo layout

```
backend/     Express API, migrations, start.sh
frontend/    React + Vite + Tailwind app
```

## Design patterns (per the brief)

- **Factory** — `backend/src/services/TraceabilityFactory.js` produces a
  `TraceRenderer` for a given output format. Only `html` exists today; a
  `PdfTraceRenderer` for Phase 2 slots in without touching any caller.
- **Observer** — `backend/src/services/BatchStatusService.js` is the only
  code path allowed to change a batch's status. It emits events after
  committing; `backend/src/observers/AuditLogObserver.js` is the one listener
  today. A future WhatsApp/email notifier subscribes with `emitter.on(...)`
  with zero changes to the service.
- **Strategy** — `backend/src/services/VerificationStrategy.js` stubs farm
  "basic vs. verified" logic. Only `BasicVerificationStrategy` is active in
  v1; `VerifiedStrategy` is a real class already wired to the registry for
  Phase 3.

## The trust-critical lock

Once a batch is harvested, `batches.locked_at` is set in the same transaction
as the status transition. All writes to `feeding_logs` and `health_notes`
check this at the application layer before allowing inserts — see
`backend/src/routes/batches.js`. `processing_records` are exempt (processing
happens after harvest by design).

## Local setup

### 1. Database (Neon)

Create a free Neon Postgres project, copy the connection string.

### 2. Backend

```bash
cd backend
cp .env.example .env   # fill in DATABASE_URL, JWT secrets, R2 credentials
npm install
npm run migrate         # or just run ./start.sh, which does this + starts the server
npm start
```

API runs on `http://localhost:4000` (health check at `/health`).

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev
```

App runs on `http://localhost:5173`.

## Deploying

Same pattern as TrustFlow / the CSRC Parliamentary Voting System:

- **Backend → Render:** new Web Service, root `backend/`, build command
  `npm install`, start command `./start.sh`. Set all env vars from
  `.env.example` in Render's dashboard (use the Neon connection string).
- **Frontend → Vercel:** new project, root `frontend/`, framework preset
  Vite. Set `VITE_API_URL` to your deployed Render API URL + `/api`.
- **Cloudflare R2:** create a bucket, an API token (S3 credentials), and
  enable public access (or a custom domain) for `R2_PUBLIC_BASE_URL`.

## What's deliberately not built (Phase 2/3 — see brief §12)

Buyer accounts, marketplace/matching, payments, SMS/WhatsApp, offline/PWA
sync, analytics/FCR dashboards, multi-staff accounts, PDF export. If asked to
build one of these before v1 is validated with real farms, flag it rather
than just building it — per the original brief.

