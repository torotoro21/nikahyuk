# PRD.md — Bilingual Indonesian Wedding Planner & Auto-Generated Digital Invitation

## 1. Product Overview
A local-first, bilingual (**Bahasa Indonesia & English**) wedding planning web application that automatically generates a personalized, themeable Digital Invitation (*Undangan Digital*) directly from the couple's planning data—eliminating double data entry.

* **Core Value Loop:** Plan once in the Admin Workspace (`/`) -> automatically publish and sync the live Digital Invitation (`/undangan`), personalized guest links, and D-Day check-in QR passes.
* **Phase 1 Goal:** Run 100% locally in the current working directory using a structured JSON database (`data/wedding.json`) with a clean data-access layer (`lib/db.ts`) so migrating to Supabase/PostgreSQL and cloud hosting later requires zero UI rewrites.

---

## 2. User Roles & Access Model (Phase 1 — No Auth)

| Role | Route | Access & Capabilities |
| :--- | :--- | :--- |
| **Admin (Couple)** | `/` | Full access to Dashboard, Budget & Termin, Vendors, Event Details & Rundown, Guest List & Personal Links, QR Check-in Scanner, Seserahan & KUA Checklists, Gift/QRIS Setup, and Invitation Theme Switcher. Includes a `coupleCode` (e.g., `NK-8X2P99`) in settings for future partner sync. |
| **Guest (Public)** | `/undangan` | Public view (no login). Reads `?to=Nama+Tamu&id=guest_id` to display a personalized cover greeting, event schedules, Google Maps links, Digital Amplop (Bank/E-Wallet copy + QRIS), Gift Wishlist, and their personal Check-in QR Code. |

---

## 3. Explicit Non-Goals (Out of Scope for v1)
* **No Live RSVP Form:** Guests do not RSVP online and catering headcount is not tied to online RSVPs.
* **No WhatsApp Blast:** No bulk messaging or WhatsApp API integration; links are copied individually.
* **No Monetization / Paywalls:** No pricing tiers, payment gateways, or license keys.
* **No Panitia Role or Login Wall:** Admin workspace is directly accessible locally in Phase 1.

---

## 4. Functional Requirements

### 4.1 Bilingual Support (`ID` / `EN`)
* **Default Language:** Bahasa Indonesia (`id`), toggleable to English (`en`) via a frosted-glass `ID | EN` pill in the Admin header and on `/undangan`.
* **Implementation:** Type-safe dictionary in `lib/i18n.ts` with a React Context (`LanguageProvider`) persisted in `localStorage`, falling back to `NEXT_PUBLIC_DEFAULT_LOCALE`.
* **Scope:** All navigation, headings, buttons, status pills (*Lunas / Paid*, *Termin DP / Down Payment*, *Belum Bayar / Unpaid*, *Hadir / Checked In*), empty states, and invitation copy.

### 4.2 Admin / Couple Workspace (`/`)
1. **Dashboard (*Beranda*):**
   * Live D-Day countdown (Days, Hours, Minutes).
   * Budget overview card (Total Budget, Paid/DP, Remaining Balance, progress bar).
   * Upcoming vendor payment deadlines (*Termin DP* / *Belum Bayar*).
   * Quick-access card to preview `/undangan` and copy the base invitation link.
2. **Budget & Payment Terms (*Anggaran & Termin Vendor*):**
   * CRUD items with category, title, total cost, DP paid, remaining balance, and status (*Lunas*, *Termin DP*, *Belum Bayar*).
   * **Funding Source** tag (*Pria / Groom*, *Wanita / Bride*, *Bersama / Joint*, *Orang Tua / Parents*).
   * **Wedding Savings (*Tabungan Nikah*)** target vs. current savings tracker.
3. **Vendors & Venue (*Vendor & Gedung*):**
   * CRUD vendors with category, name, phone/contact, portfolio URL, price quote, status (*Shortlist* / *Booked*), and negotiation notes.
   * **Side-by-Side Comparison View:** Select 2–3 shortlisted vendors in the same category to compare price and notes side by side.
4. **Event Details & Rundown (*Detail & Susunan Acara*):**
   * Master source of truth for *Akad Nikah* and *Resepsi* (date, start/end time, venue name, full address, Google Maps URL).
   * Minute-by-minute rundown list with assigned **PIC** and emergency family contact number.
5. **Guest List, Personal Links & QR Check-in (*Buku Tamu*):**
   * CRUD guests with name, category (*Keluarga Pria*, *Keluarga Wanita*, *Teman*, *VIP*), estimated pax, and check-in status (*Belum Hadir* / *Hadir*).
   * Auto-generated personalized link (`${NEXT_PUBLIC_APP_URL}/undangan?to=Encoded+Name&id=guest_id`) with one-tap **Copy Link**.
   * Manual **Export CSV** button.
   * **Built-in QR Check-in Scanner:** Camera scanner (`@yudiel/react-qr-scanner`) that scans a guest's QR code, marks them as *Hadir* with a timestamp, and flashes a prominent **VIP** badge if applicable. Includes a manual search fallback.
6. **Traditions & Legal (*Seserahan & Berkas KUA*):**
   * **Seserahan Checklist:** Item name, category (*Mahar*, *Busana*, *Skincare*, *Makanan*), packing status (*Belum* / *Siap Antar*), and assigned carrier (*Pembawa*).
   * **KUA & Civil Registry Guide:** Pre-populated Indonesian legal checklist (Surat Pengantar RT/RW, N1–N4 Kelurahan, Pemeriksaan Kesehatan & Suntik TT, Berkas Wali Nikah & Saksi, Pendaftaran KUA) with interactive check-off.
7. **Invitation & Digital Gift Settings (*Pengaturan Undangan & Amplop*):**
   * **Instant Theme Switcher:** Switch `/undangan` between 4 presets: `minimalist-glass`, `warm-editorial`, `modern-adat`, `dark-silk`.
   * **Digital Amplop Setup:** Add/remove bank accounts or e-wallets (Bank Name, Account Number, Account Holder) + upload a custom **QRIS image** via `/api/upload`.
   * **Physical Gift Wishlist:** Add/remove desired gift items (name, notes/link, claimed status).

### 4.3 Auto-Generated Digital Invitation (`/undangan`)
* **Zero-Entry Sync:** Dynamically reads couple names, parents' names, *Akad* & *Resepsi* schedules, Maps links, theme, and gift details from `data/wedding.json`.
* **Cover Screen:** Displays couple names, wedding date, personalized guest greeting (`?to=`), language toggle, and *"Buka Undangan / Open Invitation"* CTA.
* **Event Cards:** Clean glass cards for *Akad* and *Resepsi* with direct Google Maps links.
* **Digital Amplop & Gift Wishlist:** Bank accounts with one-tap copy, uploaded QRIS image with tap-to-enlarge modal, and Gift Wishlist where guests can click *"Pilih Hadiah Ini / Claim Gift"* to prevent duplicates.
* **Personal Check-in QR Pass:** Renders the guest's unique QR code (`guest_id`) via a floating glass *"QR Masuk / QR Pass"* button and bottom pass card.
