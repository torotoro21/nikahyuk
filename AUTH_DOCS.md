# AUTH_DOCS.md — NikahYuk Couple Authentication, Roles & User Management Guide

## 1. Overview
NikahYuk implements a local-first, zero-external-dependency authentication, role-based access control (`USER`, `PAGAR_AYU`, and `SUPERADMIN`), and workspace-pairing system designed for couples, reception desk attendants, and platform administrators. All account records and activity audit trails are stored locally in `data/wedding.json` through `lib/db.ts` so migrating to PostgreSQL / Supabase Auth later requires no UI changes.

---

## 2. Pre-Seeded Accounts
Three accounts are pre-seeded automatically in `data/wedding.json` (and backfilled automatically if upgrading from an older database file). Only the couple demo accounts (`Raka` & `Dina`) have quick-fill buttons on `/login` — **`SUPERADMIN` must be entered manually**.

| Role | Name | Email / Username | Password | Couple Code |
| :--- | :--- | :--- | :--- | :--- |
| **`SUPERADMIN`** | Superadmin | `admin` *(manual input)* | `123456` | `NK-8X2P99` |
| **`USER`** (Groom) | Raka Pratama | `raka@nikahyuk.id` | `password123` | `NK-8X2P99` |
| **`USER`** (Bride) | Dina Kusuma | `dina@nikahyuk.id` | `password123` | `NK-8X2P99` |
| **`PAGAR_AYU`** (Usher) | Pagar Ayu / Bagus | *(not needed)* | *(not needed)* | `NK-8X2P99` *(Couple Code only)* |

---

## 3. Role-Based Access Control (`USER`, `PAGAR_AYU`, `SUPERADMIN`)

- **`USER` (Couple Partners):**
  - Access to their linked wedding workspace (`/`) and all planner modules.
  - Cannot view the **User Management** sidebar menu item or access `/users` (redirects to `/`) and receives `403 FORBIDDEN` on `/api/users`.
- **`PAGAR_AYU` (Pagar Ayu / Pagar Bagus — Front Reception & Gift Desk):**
  - Logs in on `/login` (`Pagar Ayu` / `Usher` tab) by entering **only the Couple Code** (no username or password required) via `POST /api/auth/usher`.
  - Restricted exclusively to **QR Check-in Scanner (`scanner`)** and **Guest List Check-in (`guests` in read-only check-in mode)**.
  - Cannot edit/delete guests, budgets, vendors, events, traditions, invitation settings, or access `/users` (API blocks non-check-in mutations with `403 FORBIDDEN`).
- **`SUPERADMIN` (`admin` / `123456`):**
  - Exclusive access to the **User Management** page at `/users` (only this module is shown in navigation when signed in as `SUPERADMIN`, and `/` automatically redirects `SUPERADMIN` to `/users`).
  - Can list all users, search/filter by role, create new `USER` or `SUPERADMIN` accounts, assign users to existing Couple Codes or auto-generate new couple workspaces, edit user details/roles/passwords, and delete non-self users (protected against deleting the last `SUPERADMIN`).
  - **Cascade Workspace Deletion:** When deleting a `USER` who is the last remaining regular user in their `coupleCode` workspace, all associated workspace entities (`budgets`, `vendors`, `rundown`, `guests`, `seserahan`, `kuaChecklist`, `gifts`, `preweddingPhotos`), activity logs, and uploaded files for that workspace are automatically deleted as well.

---

## 4. Authentication & Partner Pairing Flows (`/login`)

The `/login` portal offers four modes:

1. **Sign In (`Masuk`):**
   - Validates `email` / username (case-insensitive) and `password` against `users` in `data/wedding.json`.
   - Verifies password hashes using `crypto.scryptSync(password, salt, 64)` and constant-time comparison (`crypto.timingSafeEqual`).
   - Appends a `LOGIN` entry to `activityLogs` and sets the signed `httpOnly` session cookie.

2. **Register New Couple (`Daftar Baru`):**
   - Accepts `name`, `email`, and `password` (minimum 6 characters).
   - Generates a unique 6-character alphanumeric **Couple Code** (format `NK-XXXXXX`, e.g., `NK-8X2P99`).
   - Creates a dedicated starter workspace keyed by that `coupleCode` with role `USER` and signs the user in immediately.

3. **Join Partner with Couple Code (`Gabung Kode`):**
   - Accepts `name`, `email`, `password`, and an existing `coupleCode` shared by the first partner.
   - Validates that the `coupleCode` exists, creates the second partner's user record with role `USER` and the **same `coupleCode`**, and links both partners to the exact same wedding workspace and Activity Log stream.

4. **Pagar Ayu / Pagar Bagus (`Pagar Ayu` / `Usher`):**
   - Accepts **only** the `coupleCode` (no username or password required) via `POST /api/auth/usher`.
   - Validates the `coupleCode` exists and issues a `PAGAR_AYU` session cookie scoped to guest QR scanning and front-desk check-in (`checkInGuest`).

---

## 5. Session Cookie & Route Protection

- **Cookie Name:** `nikahyuk_session`
- **Cookie Flags:** `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=1209600` (14 days).
- **Signature:** Base64URL JSON payload (`{ id, name, email, coupleCode, role, exp }`) signed with `HMAC-SHA256` using `process.env.AUTH_SECRET` (`lib/auth.ts`) and verified via `crypto.timingSafeEqual`.
- **Protected Routes:**
  - `/` (Admin Couple Workspace): Server-rendered check in `app/page.tsx` redirects unauthenticated visitors to `/login`.
  - `/users` (User Management Page): Server-rendered check in `app/users/page.tsx` redirects unauthenticated visitors to `/login` and non-`SUPERADMIN` users to `/`.
  - `POST /api/wedding` & `POST /api/upload`: Require a valid session cookie for all admin mutations.
  - `GET/POST/PATCH/DELETE /api/users`: Strictly require `role === "SUPERADMIN"`.
- **Public Routes (No Login Required):**
  - `/undangan`: 100% public for wedding guests (`?to=Nama+Tamu&id=guest_id`).
  - `POST /api/wedding` with `action: "claimWishlist"`: Remains public so guests can claim physical wishlist gifts without logging in.
