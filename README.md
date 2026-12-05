# NikahYuk — Bilingual Wedding Planner & Auto-Generated Digital Invitation

Local-first, bilingual (**Bahasa Indonesia & English**) wedding planning web application built with **Next.js (App Router)**, **Tailwind CSS v4**, **Motion**, and **Lucide**. Plan once in the Couple Workspace (`/`) and automatically sync your live Digital Invitation (`/undangan`), personalized guest links, Digital Amplop, Prewedding Gallery, and D-Day QR check-in passes.

---

## 1. Quick Start (Start Here Tomorrow)

```bash
# 1. Start the local dev server (dependencies are already installed in ./node_modules)
npm run dev
```

*(If running on a fresh machine, run `npm install` first, copy `.env.example` to `.env.local`, then `npm run dev`.)*

### Quick URLs
| Purpose | URL | Access |
| :--- | :--- | :--- |
| **Login / Register / Join Code** | http://localhost:3000/login | Public |
| **Couple Workspace** | http://localhost:3000 | `USER` (redirects `SUPERADMIN` to `/users`) |
| **Superadmin User Management** | http://localhost:3000/users | `SUPERADMIN` only |
| **Public Digital Invitation** | http://localhost:3000/undangan | Public (no login) |
| **Personalized VIP Guest Invite** | http://localhost:3000/undangan?to=Budi+Santoso&id=gst_1 | Public (no login) |

---

## 2. Pre-Seeded Login Accounts

All couple accounts are auto-seeded in `data/wedding.json` (quick-fill buttons on `/login` are only for Raka & Dina; **`SUPERADMIN` logs in manually**):

| Role | Name | Email / Username | Password | Couple Code | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`SUPERADMIN`** | Superadmin | `admin` *(manual input)* | *(private / not listed)* | `NK-8X2P99` | Sees **only** User Management (`/users`) |
| **`USER`** (Groom) | Raka Pratama | `raka@nikahyuk.id` | `password123` | `NK-8X2P99` | Shared couple planner workspace |
| **`USER`** (Bride) | Dina Kusuma | `dina@nikahyuk.id` | `password123` | `NK-8X2P99` | Shared couple planner workspace |
| **`PAGAR_AYU`** (Usher) | Pagar Ayu / Bagus | *(no username)* | *(no password)* | `NK-8X2P99` | Logs in via **Couple Code only** for QR Scan & Guest Check-in |

---

## 3. Core Features Implemented

- **Bilingual (`ID | EN`) & Light / Obsidian Dark Mode:**
  - Instant `ID | EN` segmented toggle and Apple-style Light/Dark mode toggle in the top header (`localStorage`-persisted).
  - Custom portal-based `<GlassSelect />` dropdowns (zero native `<select>` tags) and locked-height collapsible sidebar (`h-[100dvh]`) with mobile floating bottom dock.
- **Couple Auth, Partner Pairing & `SUPERADMIN` (`/login`, `/users`):**
  - **Login**, **Register New Couple** (auto-generates unique `NK-XXXXXX` Couple Code), and **Join Partner Code** (links second partner to the exact same wedding workspace).
  - Passwords hashed via `crypto.scryptSync` + salt; sessions stored in `HMAC-SHA256` signed `httpOnly` cookies.
  - `SUPERADMIN` exclusive `/users` dashboard to create, edit, filter, and delete users (automatically cascade-deletes the user's workspace data, logs, and uploads when the last partner in a workspace is removed).
- **Couple Planner Workspace (`/`):**
  - **Beranda / Dashboard:** Live 4-block countdown (`Hari | Jam | Menit | Detik`), budget progress, upcoming deadlines, and quick `/undangan` link.
  - **Anggaran & Termin:** Budget CRUD, funding source tags (*Pria*, *Wanita*, *Bersama*, *Orang Tua*), and *Tabungan Nikah* tracker.
  - **Vendor & Gedung:** Vendor CRUD + Side-by-Side Comparison for 2–3 shortlisted vendors in the same category.
  - **Acara & Rundown:** *Akad Nikah* & *Resepsi* master schedules, Google Maps URLs, and D-Day rundown with PICs.
  - **Buku Tamu & Scan QR Hadir:** Personalized guest links, CSV export, and `@yudiel/react-qr-scanner` camera check-in with VIP alert flash + manual search fallback.
  - **Seserahan & KUA:** Tray packing tracker + editable Indonesian KUA legal checklist (title, notes, completion status).
  - **Log Aktivitas:** Reverse-chronological partner audit trail with module filter pills.
- **Modular Digital Invitation (`/undangan`):**
  - 4 instant theme presets (`minimalist-glass`, `warm-editorial`, `modern-adat`, `dark-silk`) + modular accent/text color pickers, background styles (pearl gradient, paper grain, custom uploaded image), and font pairings (`Playfair Display`, `Cormorant Garamond`, `Instrument Serif` + `Inter`, `Plus Jakarta Sans`).
  - Multi-photo Prewedding Gallery upload, Cover Photo selector, and full-screen Lightbox viewer.
  - Digital Amplop (one-tap bank copy + tap-to-enlarge QRIS), duplicate-free Gift Wishlist claiming, and floating personal Check-in QR Pass.

---

## 4. Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=en
DATA_FILE_PATH=./data/wedding.json
UPLOAD_DIR=./public/uploads
AUTH_SECRET=nikahyuk-local-hmac-session-secret-2027

# Optional: Normalized PostgreSQL (local, Docker, Supabase, Neon, Railway)
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nikahyuk

# Optional: Production Cloud Persistence (Supabase Postgres + Storage)
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
# SUPABASE_STORAGE_BUCKET=nikahyuk-uploads
```

---

## 5. Production Deployment (Docker, PostgreSQL & Supabase)

### Option A: Normalized PostgreSQL (`DATABASE_URL`)
Set `DATABASE_URL` in `.env.local` (or your host's environment variables). On first startup, `lib/postgres.ts` automatically creates all normalized relational tables (`workspaces`, `users`, `prewedding_photos`, `budgets`, `vendors`, `rundowns`, `guests`, `seserahan`, `kua_checklist`, `wishlist`, `activity_logs` — see [postgres/schema.sql](./postgres/schema.sql)) and seeds the initial demo workspace.

### Option B: Docker (VPS / Railway / Coolify / Fly.io / Render)
```bash
docker compose up -d --build
```
- Uses Next.js `output: "standalone"` ([Dockerfile](./Dockerfile) & [docker-compose.yml](./docker-compose.yml)).
- Persists `./data` and `./public/uploads` via Docker volumes when running without Supabase.

### Option B: Supabase Postgres + Storage
1. Run [supabase/schema.sql](./supabase/schema.sql) once in your Supabase **SQL Editor**.
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in your environment variables.
3. Leave them unset for local JSON (`./data/wedding.json`) + local upload storage.

---

## 5. Project Structure

```text
├── app/
│   ├── api/
│   │   ├── auth/{login,register,join,logout,me}/route.ts
│   │   ├── upload/route.ts        # Local uploads (QRIS, background, prewedding photos)
│   │   ├── users/route.ts         # SUPERADMIN-only user management API
│   │   └── wedding/route.ts       # Couple workspace CRUD + public wishlist claim
│   ├── login/page.tsx             # 3-tab Auth Portal
│   ├── undangan/page.tsx          # Public auto-synced Digital Invitation
│   ├── users/page.tsx             # SUPERADMIN-only User Management page
│   ├── icon.svg                   # Minimalist wedding ring favicon
│   ├── globals.css                # iPhone Glass + Light/Obsidian Dark Mode tokens
│   └── page.tsx                   # Protected Couple Workspace entry
├── components/
│   ├── auth/LoginView.tsx
│   ├── modules/                   # Dashboard, Budget, Vendors, Events, Guests, Scanner, Traditions, InvitationSettings, ActivityLog, UserManagement
│   ├── shell/AdminShell.tsx       # Fixed collapsible sidebar & mobile bottom dock
│   ├── ui/GlassPrimitives.tsx     # GlassSelect (portal), GlassModal, LiveCountdown, LanguageToggle, ColorModeToggle
│   ├── AdminApp.tsx
│   └── PublicInvitationView.tsx
├── lib/
│   ├── auth.ts                    # scrypt password hashing & HMAC session cookies
│   ├── db.ts                      # Local JSON persistence & auto-seed/migration layer
│   ├── format.ts                  # IDR currency, dates, URL builders
│   ├── i18n.ts                    # Bilingual ID | EN dictionary & LanguageProvider
│   ├── theme.ts                   # Light / Dark mode provider
│   └── types.ts                   # Shared TypeScript interfaces
├── data/wedding.json              # Local JSON database (auto-created if missing)
├── public/uploads/                # Uploaded QRIS, backgrounds & prewedding photos
├── AUTH_DOCS.md                   # Detailed auth, roles & API reference
└── PRD.md                         # Original product requirements specification
```

---

## 6. Useful Commands & Further Reading

- `npm run dev` — Start development server on `http://localhost:3000`
- `npm run build` — Verify TypeScript types and Next.js production build
- `npm run start` — Serve production build
- Read [AUTH_DOCS.md](./AUTH_DOCS.md) for detailed authentication, session cookie, and `SUPERADMIN` API specs.
- Read [PRD.md](./PRD.md) for the original Phase 1 product specification.
