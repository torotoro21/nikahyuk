"use client";

import type {
  ActivityAction,
  ActivityLogEntry,
  ActivityModule,
  BudgetItem,
  CoupleWorkspaceData,
  GiftsData,
  GuestItem,
  InvitationTheme,
  KuaChecklistItem,
  PreweddingPhoto,
  PublicUserRecord,
  RundownItem,
  SessionUser,
  SeserahanItem,
  UserAccount,
  UserRole,
  VendorItem,
  WeddingDatabase,
  WeddingInfo,
} from "./types";

const DB_STORAGE_KEY = "nikahyuk_static_db_v1";
const SESSION_STORAGE_KEY = "nikahyuk_static_session_v1";

const THEME_CONFIG_DEFAULTS = {
  "minimalist-glass": {
    accentColor: "#B5945B",
    textColor: "#1D1D1F",
    backgroundStyle: "gradient" as const,
    backgroundImageUrl: "",
    headingFont: "Playfair Display" as const,
    bodyFont: "Inter" as const,
  },
  "warm-editorial": {
    accentColor: "#9C7448",
    textColor: "#2A231D",
    backgroundStyle: "paper" as const,
    backgroundImageUrl: "",
    headingFont: "Cormorant Garamond" as const,
    bodyFont: "Plus Jakarta Sans" as const,
  },
  "modern-adat": {
    accentColor: "#4A6B5D",
    textColor: "#1E2E26",
    backgroundStyle: "gradient" as const,
    backgroundImageUrl: "",
    headingFont: "Playfair Display" as const,
    bodyFont: "Plus Jakarta Sans" as const,
  },
  "dark-silk": {
    accentColor: "#D4B47A",
    textColor: "#F5F5F7",
    backgroundStyle: "gradient" as const,
    backgroundImageUrl: "",
    headingFont: "Instrument Serif" as const,
    bodyFont: "Inter" as const,
  },
};

function buildSeedDatabase(): WeddingDatabase {
  return {
    wedding: {
      coupleCode: "NK-8X2P99",
      groomName: "Raka Pratama",
      groomParents: "Bpk. Hendra & Ibu Sari",
      brideName: "Dina Kusuma",
      brideParents: "Bpk. Budi & Ibu Ratna",
      theme: "minimalist-glass",
      savingsTarget: 150000000,
      savingsCurrent: 95000000,
      invitationConfig: { ...THEME_CONFIG_DEFAULTS["minimalist-glass"] },
      preweddingPhotos: [],
      events: [
        {
          id: "evt_1",
          type: "Akad Nikah",
          date: "2027-06-12",
          startTime: "08:00",
          endTime: "10:00",
          venue: "Masjid Agung Al-Azhar",
          address: "Jl. Sisingamangaraja No. 1, Kebayoran Baru, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=Masjid+Agung+Al-Azhar+Jakarta",
        },
        {
          id: "evt_2",
          type: "Resepsi",
          date: "2027-06-12",
          startTime: "11:30",
          endTime: "14:30",
          venue: "Glasshouse Plataran Senayan",
          address: "Jl. Pintu Satu Senayan, Gelora, Jakarta Pusat",
          mapsUrl: "https://maps.google.com/?q=Hutan+Kota+by+Plataran+Senayan",
        },
      ],
    },
    budgets: [
      {
        id: "bdg_1",
        category: "Catering",
        title: "Katering 500 Pax & Pondokan Nusantara",
        totalCost: 65000000,
        dpPaid: 20000000,
        status: "Termin DP",
        fundingSource: "Bersama",
        dueDate: "2027-05-01",
      },
      {
        id: "bdg_2",
        category: "Venue",
        title: "Sewa Gedung Resepsi & Ruang Akad",
        totalCost: 35000000,
        dpPaid: 35000000,
        status: "Lunas",
        fundingSource: "Orang Tua",
        dueDate: "2027-03-15",
      },
      {
        id: "bdg_3",
        category: "Dekorasi",
        title: "Dekorasi Pelaminan & Instalasi Floral",
        totalCost: 24000000,
        dpPaid: 10000000,
        status: "Termin DP",
        fundingSource: "Wanita",
        dueDate: "2027-05-12",
      },
      {
        id: "bdg_4",
        category: "Dokumentasi",
        title: "Foto, Video Sinematik & Fine Art Album",
        totalCost: 14500000,
        dpPaid: 5000000,
        status: "Termin DP",
        fundingSource: "Pria",
        dueDate: "2027-05-20",
      },
      {
        id: "bdg_5",
        category: "Busana & MUA",
        title: "Attire Pengantin, Beskap & MUA Akad-Resepsi",
        totalCost: 16500000,
        dpPaid: 0,
        status: "Belum Bayar",
        fundingSource: "Bersama",
        dueDate: "2027-04-25",
      },
    ],
    vendors: [
      {
        id: "vnd_1",
        category: "WO",
        name: "Harmoni Wedding Organizer",
        phone: "081234567890",
        portfolioUrl: "https://instagram.com",
        priceQuote: 18000000,
        status: "Booked",
        notes: "Includes 8 crew on D-Day, technical meeting & family coordinator",
      },
      {
        id: "vnd_2",
        category: "Catering",
        name: "Melati Boga Nusantara",
        phone: "081388990011",
        portfolioUrl: "https://instagram.com",
        priceQuote: 65000000,
        status: "Shortlist",
        notes: "Free food tasting 6 pax, bonus 2 pondokan (kambing guling & gelato)",
      },
      {
        id: "vnd_3",
        category: "Catering",
        name: "Sajian Rasa Signature",
        phone: "081577665544",
        portfolioUrl: "https://instagram.com",
        priceQuote: 61500000,
        status: "Shortlist",
        notes: "7 menu buffet utama, dekorasi meja VIP termasuk, belum termasuk charge gedung",
      },
    ],
    rundown: [
      {
        id: "rnd_1",
        time: "07:30",
        activity: "Persiapan & Kedatangan Keluarga Inti",
        pic: "WO Lead & Keluarga Pria",
        emergencyContact: "081298765432",
      },
      {
        id: "rnd_2",
        time: "08:00",
        activity: "Prosesi Akad Nikah, Khutbah & Ijab Kabul",
        pic: "Penghulu KUA & Wali Nikah",
        emergencyContact: "081234567890",
      },
      {
        id: "rnd_3",
        time: "09:15",
        activity: "Penyerahan Mahar, Sungkeman & Foto Keluarga",
        pic: "Koordinator Foto & WO",
        emergencyContact: "081311223344",
      },
      {
        id: "rnd_4",
        time: "11:30",
        activity: "Kirab Pengantin & Pembukaan Resepsi",
        pic: "MC & Stage Manager",
        emergencyContact: "081234567890",
      },
      {
        id: "rnd_5",
        time: "12:15",
        activity: "Jamuan Tamu, Sesi Foto VIP & Penutupan",
        pic: "PIC Buku Tamu & Katering",
        emergencyContact: "081566778899",
      },
    ],
    guests: [
      {
        id: "gst_1",
        name: "Budi Santoso",
        category: "VIP",
        pax: 2,
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: "gst_2",
        name: "Ibu Hj. Kartini Wijaya",
        category: "VIP",
        pax: 2,
        checkedIn: true,
        checkedInAt: "2027-06-12T08:05:00.000Z",
      },
      {
        id: "gst_3",
        name: "Keluarga Besar Bpk. Darmawan",
        category: "Keluarga Pria",
        pax: 4,
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: "gst_4",
        name: "Keluarga Ibu Lestari Kusuma",
        category: "Keluarga Wanita",
        pax: 3,
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: "gst_5",
        name: "Andi Saputra & Partner",
        category: "Teman",
        pax: 2,
        checkedIn: false,
        checkedInAt: null,
      },
      {
        id: "gst_6",
        name: "Nadia Putri",
        category: "Teman",
        pax: 1,
        checkedIn: false,
        checkedInAt: null,
      },
    ],
    seserahan: [
      {
        id: "ssr_1",
        item: "Seperangkat Alat Sholat & Mahar Logam Mulia",
        category: "Mahar",
        status: "Siap Antar",
        carrier: "Kakak Pria (Dimas)",
      },
      {
        id: "ssr_2",
        item: "Kebaya Brokat Champagne & Kain Songket",
        category: "Busana",
        status: "Siap Antar",
        carrier: "Tante Rini",
      },
      {
        id: "ssr_3",
        item: "Set Skincare & Eau de Parfum",
        category: "Skincare",
        status: "Belum",
        carrier: "Sepupu (Ayu)",
      },
      {
        id: "ssr_4",
        item: "Lapis Legit Prunes & Wajik Tradisional",
        category: "Makanan",
        status: "Belum",
        carrier: "Paman Hendro",
      },
    ],
    kuaChecklist: [
      {
        id: "kua_1",
        title: "Surat Pengantar RT/RW Setempat",
        completed: true,
        notes: "Sudah ditandatangani Ketua RT 04 & RW 02",
      },
      {
        id: "kua_2",
        title: "Formulir N1–N4 dari Kelurahan",
        completed: true,
        notes: "Berkas asli disimpan di map putih",
      },
      {
        id: "kua_3",
        title: "Pemeriksaan Kesehatan & Suntik TT Puskesmas",
        completed: true,
        notes: "Sertifikat layak kawin sudah terbit",
      },
      {
        id: "kua_4",
        title: "Berkas Identitas Wali Nikah & 2 Saksi (KTP/KK)",
        completed: false,
        notes: "Menunggu fotokopi KTP saksi pihak wanita",
      },
      {
        id: "kua_5",
        title: "Pendaftaran KUA & Konfirmasi Jadwal Penghulu",
        completed: false,
        notes: "Daftar maksimal H-10 hari kerja sebelum akad",
      },
    ],
    gifts: {
      bankAccounts: [
        {
          id: "bnk_1",
          bankName: "BCA",
          accountNumber: "1234567890",
          accountHolder: "Raka Pratama",
        },
        {
          id: "bnk_2",
          bankName: "Bank Mandiri",
          accountNumber: "1370098765432",
          accountHolder: "Dina Kusuma",
        },
      ],
      qrisImageUrl: "",
      wishlist: [
        {
          id: "wsh_1",
          item: "Espresso Coffee Maker",
          notes: "Warna putih / brushed silver",
          claimed: false,
          claimedBy: "",
        },
        {
          id: "wsh_2",
          item: "HEPA Air Purifier Ruang Utama",
          notes: "Kapasitas ruang 30m2",
          claimed: false,
          claimedBy: "",
        },
        {
          id: "wsh_3",
          item: "Set Sprei Tencel King (200x200)",
          notes: "Warna warm ivory / champagne",
          claimed: true,
          claimedBy: "Nadia Putri",
        },
      ],
    },
    users: [
      {
        id: "usr_superadmin",
        name: "Superadmin",
        email: "admin",
        passwordHash: "123456",
        salt: "static",
        coupleCode: "NK-8X2P99",
        role: "SUPERADMIN",
        createdAt: "2026-11-01T07:55:00.000Z",
      },
      {
        id: "usr_raka",
        name: "Raka Pratama",
        email: "raka@nikahyuk.id",
        passwordHash: "password123",
        salt: "static",
        coupleCode: "NK-8X2P99",
        role: "USER",
        createdAt: "2026-11-01T08:00:00.000Z",
      },
      {
        id: "usr_dina",
        name: "Dina Kusuma",
        email: "dina@nikahyuk.id",
        passwordHash: "password123",
        salt: "static",
        coupleCode: "NK-8X2P99",
        role: "USER",
        createdAt: "2026-11-01T08:05:00.000Z",
      },
    ],
    activityLogs: [
      {
        id: "log_seed_1",
        timestamp: "2026-11-24T09:00:00.000Z",
        actorName: "Dina Kusuma",
        coupleCode: "NK-8X2P99",
        module: "traditions",
        action: "UPDATE",
        summary: "Menyelesaikan berkas KUA: Pemeriksaan Kesehatan & Suntik TT Puskesmas",
      },
      {
        id: "log_seed_2",
        timestamp: "2026-11-24T08:30:00.000Z",
        actorName: "Raka Pratama",
        coupleCode: "NK-8X2P99",
        module: "vendors",
        action: "CREATE",
        summary: "Menambahkan vendor Booked: Harmoni Wedding Organizer",
      },
    ],
    workspaces: {},
  };
}

function readRawDb(): WeddingDatabase {
  if (typeof window === "undefined") {
    return buildSeedDatabase();
  }
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedDatabase();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as WeddingDatabase;
  } catch {
    return buildSeedDatabase();
  }
}

function writeRawDb(db: WeddingDatabase): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors in static demo
  }
}

function buildStarterWorkspace(
  coupleCode: string,
  partnerName: string
): CoupleWorkspaceData {
  return {
    wedding: {
      coupleCode,
      groomName: partnerName,
      groomParents: "Bpk. & Ibu",
      brideName: "Pasangan",
      brideParents: "Bpk. & Ibu",
      theme: "minimalist-glass",
      savingsTarget: 100000000,
      savingsCurrent: 0,
      invitationConfig: { ...THEME_CONFIG_DEFAULTS["minimalist-glass"] },
      preweddingPhotos: [],
      events: [
        {
          id: "evt_1",
          type: "Akad Nikah",
          date: "2027-06-12",
          startTime: "08:00",
          endTime: "10:00",
          venue: "Lokasi Akad Nikah",
          address: "Jakarta",
          mapsUrl: "https://maps.google.com",
        },
      ],
    },
    budgets: [],
    vendors: [],
    rundown: [],
    guests: [],
    seserahan: [],
    kuaChecklist: [
      {
        id: "kua_1",
        title: "Surat Pengantar RT/RW Setempat",
        completed: false,
        notes: "",
      },
      {
        id: "kua_2",
        title: "Formulir N1–N4 dari Kelurahan",
        completed: false,
        notes: "",
      },
    ],
    gifts: {
      bankAccounts: [],
      qrisImageUrl: "",
      wishlist: [],
    },
  };
}

function getWorkspace(
  db: WeddingDatabase,
  coupleCode?: string
): CoupleWorkspaceData {
  const code = coupleCode?.trim();
  if (!code || code === db.wedding.coupleCode) return db;
  if (db.workspaces && db.workspaces[code]) return db.workspaces[code];
  return db;
}

function buildView(
  db: WeddingDatabase,
  coupleCode?: string
): WeddingDatabase {
  const ws = getWorkspace(db, coupleCode);
  const targetCode = ws.wedding.coupleCode;
  return {
    wedding: ws.wedding,
    budgets: ws.budgets,
    vendors: ws.vendors,
    rundown: ws.rundown,
    guests: ws.guests,
    seserahan: ws.seserahan,
    kuaChecklist: ws.kuaChecklist,
    gifts: ws.gifts,
    users: db.users,
    activityLogs: db.activityLogs.filter(
      (l) => !l.coupleCode || l.coupleCode === targetCode
    ),
  };
}

function appendLog(
  db: WeddingDatabase,
  actorName: string,
  coupleCode: string,
  module: ActivityModule,
  action: ActivityAction,
  summary: string
) {
  const entry: ActivityLogEntry = {
    id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorName: actorName || "Partner",
    coupleCode,
    module,
    action,
    summary,
  };
  db.activityLogs.unshift(entry);
  if (db.activityLogs.length > 200) {
    db.activityLogs = db.activityLogs.slice(0, 200);
  }
}

export function getStaticDatabase(coupleCode?: string): WeddingDatabase {
  const db = readRawDb();
  return buildView(db, coupleCode);
}

export function getStaticSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionUser;
    if (!parsed?.id || !parsed?.coupleCode) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveStaticSession(user: SessionUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

export function staticLogin(
  email: string,
  password: string
): { user?: SessionUser; error?: string } {
  const db = readRawDb();
  const norm = email.trim().toLowerCase();
  const found = db.users.find(
    (u) =>
      u.email.toLowerCase() === norm ||
      (norm === "admin@nikahyuk.id" && u.email.toLowerCase() === "admin")
  );
  if (!found || found.passwordHash !== password) {
    return { error: "INVALID_CREDENTIALS" };
  }
  const user: SessionUser = {
    id: found.id,
    name: found.name,
    email: found.email,
    coupleCode: found.coupleCode,
    role: found.role,
  };
  appendLog(
    db,
    user.name,
    user.coupleCode,
    "auth",
    "LOGIN",
    `${user.name} masuk ke ruang kerja (${user.coupleCode})`
  );
  writeRawDb(db);
  saveStaticSession(user);
  return { user };
}

export function staticRegister(input: {
  name: string;
  email: string;
  password: string;
}): { user?: SessionUser; error?: string } {
  const db = readRawDb();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!input.name.trim() || !cleanEmail || input.password.length < 6) {
    return { error: "INVALID_INPUT" };
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { error: "EMAIL_EXISTS" };
  }
  const suffix = Math.random().toString(36).toUpperCase().slice(2, 8);
  const coupleCode = `NK-${suffix}`;
  const newUser: UserAccount = {
    id: `usr_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email: cleanEmail,
    passwordHash: input.password,
    salt: "static",
    coupleCode,
    role: "USER",
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  if (!db.workspaces) db.workspaces = {};
  db.workspaces[coupleCode] = buildStarterWorkspace(coupleCode, newUser.name);
  appendLog(
    db,
    newUser.name,
    coupleCode,
    "auth",
    "CREATE",
    `Membuat ruang pernikahan baru dengan Kode Pasangan ${coupleCode}`
  );
  writeRawDb(db);
  const session: SessionUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    coupleCode,
    role: "USER",
  };
  saveStaticSession(session);
  return { user: session };
}

export function staticJoin(input: {
  name: string;
  email: string;
  password: string;
  coupleCode: string;
}): { user?: SessionUser; error?: string } {
  const db = readRawDb();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanCode = input.coupleCode.trim().toUpperCase();
  if (!input.name.trim() || !cleanEmail || input.password.length < 6 || !cleanCode) {
    return { error: "INVALID_INPUT" };
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { error: "EMAIL_EXISTS" };
  }
  const exists =
    db.wedding.coupleCode.toUpperCase() === cleanCode ||
    Boolean(db.workspaces && db.workspaces[cleanCode]) ||
    db.users.some((u) => u.coupleCode.toUpperCase() === cleanCode);
  if (!exists) {
    return { error: "INVALID_CODE" };
  }
  const newUser: UserAccount = {
    id: `usr_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email: cleanEmail,
    passwordHash: input.password,
    salt: "static",
    coupleCode: cleanCode,
    role: "USER",
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  appendLog(
    db,
    newUser.name,
    cleanCode,
    "auth",
    "LOGIN",
    `Bergabung ke ruang pasangan menggunakan kode ${cleanCode}`
  );
  writeRawDb(db);
  const session: SessionUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    coupleCode: cleanCode,
    role: "USER",
  };
  saveStaticSession(session);
  return { user: session };
}

export function staticUsherLogin(
  coupleCode: string
): { user?: SessionUser; error?: string } {
  const db = readRawDb();
  const cleanCode = coupleCode.trim().toUpperCase();
  if (!cleanCode) return { error: "INVALID_INPUT" };

  const exists =
    db.wedding.coupleCode.toUpperCase() === cleanCode ||
    Boolean(db.workspaces && db.workspaces[cleanCode]) ||
    db.users.some(
      (u) => u.coupleCode.toUpperCase() === cleanCode && u.role !== "SUPERADMIN"
    );
  if (!exists) return { error: "INVALID_CODE" };

  const session: SessionUser = {
    id: `usher_${cleanCode}`,
    name: "Pagar Ayu / Bagus",
    email: `usher@${cleanCode.toLowerCase()}`,
    coupleCode: cleanCode,
    role: "PAGAR_AYU",
  };
  appendLog(
    db,
    session.name,
    cleanCode,
    "auth",
    "LOGIN",
    `Petugas Pagar Ayu / Bagus masuk dengan Kode Pasangan ${cleanCode}`
  );
  writeRawDb(db);
  saveStaticSession(session);
  return { user: session };
}

export function staticLogout(): void {
  const session = getStaticSession();
  if (session) {
    const db = readRawDb();
    appendLog(
      db,
      session.name,
      session.coupleCode,
      "auth",
      "LOGOUT",
      `${session.name} keluar dari sesi ruang kerja`
    );
    writeRawDb(db);
  }
  saveStaticSession(null);
}

export function staticResetDemo(): void {
  const seed = buildSeedDatabase();
  writeRawDb(seed);
  const current = getStaticSession();
  const stillValid = current
    ? seed.users.find((u) => u.id === current.id)
    : undefined;
  const nextUser =
    stillValid ??
    seed.users.find((u) => u.id === "usr_raka") ??
    seed.users[0];
  if (nextUser) {
    saveStaticSession({
      id: nextUser.id,
      name: nextUser.name,
      email: nextUser.email,
      coupleCode: nextUser.coupleCode,
      role: nextUser.role,
    });
  }
}

export function staticMutate(
  action: string,
  payload: unknown,
  actor: SessionUser
): { db: WeddingDatabase; guest?: GuestItem | null; error?: string } {
  const db = readRawDb();
  if (actor.role === "PAGAR_AYU" && action !== "checkInGuest") {
    return { db: buildView(db, actor.coupleCode), error: "FORBIDDEN" };
  }

  const ws = getWorkspace(db, actor.coupleCode);
  const code = ws.wedding.coupleCode;
  let checkedGuest: GuestItem | null = null;

  switch (action) {
    case "updateWedding": {
      const partial = payload as Partial<WeddingInfo>;
      const prevTheme = ws.wedding.theme;
      let nextConfig = ws.wedding.invitationConfig;
      if (partial.theme && partial.theme !== prevTheme && !partial.invitationConfig) {
        nextConfig = { ...THEME_CONFIG_DEFAULTS[partial.theme as InvitationTheme] };
      } else if (partial.invitationConfig) {
        nextConfig = { ...ws.wedding.invitationConfig, ...partial.invitationConfig };
      }
      ws.wedding = { ...ws.wedding, ...partial, invitationConfig: nextConfig };
      appendLog(
        db,
        actor.name,
        code,
        partial.theme || partial.invitationConfig || partial.preweddingPhotos
          ? "invitation"
          : "events",
        "UPDATE",
        partial.theme
          ? `Mengubah tema undangan ke ${partial.theme}`
          : "Memperbarui detail pernikahan / undangan"
      );
      break;
    }
    case "upsertBudget": {
      const item = payload as BudgetItem;
      const idx = ws.budgets.findIndex((b) => b.id === item.id);
      if (idx >= 0) ws.budgets[idx] = item;
      else ws.budgets.push(item);
      appendLog(
        db,
        actor.name,
        code,
        "budgets",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} anggaran: ${item.title}`
      );
      break;
    }
    case "deleteBudget": {
      const { id } = payload as { id: string };
      ws.budgets = ws.budgets.filter((b) => b.id !== id);
      appendLog(db, actor.name, code, "budgets", "DELETE", `Menghapus pos anggaran`);
      break;
    }
    case "upsertVendor": {
      const item = payload as VendorItem;
      const idx = ws.vendors.findIndex((v) => v.id === item.id);
      if (idx >= 0) ws.vendors[idx] = item;
      else ws.vendors.push(item);
      appendLog(
        db,
        actor.name,
        code,
        "vendors",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} vendor: ${item.name}`
      );
      break;
    }
    case "deleteVendor": {
      const { id } = payload as { id: string };
      ws.vendors = ws.vendors.filter((v) => v.id !== id);
      appendLog(db, actor.name, code, "vendors", "DELETE", `Menghapus vendor`);
      break;
    }
    case "upsertRundown": {
      const item = payload as RundownItem;
      const idx = ws.rundown.findIndex((r) => r.id === item.id);
      if (idx >= 0) ws.rundown[idx] = item;
      else ws.rundown.push(item);
      ws.rundown.sort((a, b) => a.time.localeCompare(b.time));
      appendLog(
        db,
        actor.name,
        code,
        "events",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} rundown: ${item.activity}`
      );
      break;
    }
    case "deleteRundown": {
      const { id } = payload as { id: string };
      ws.rundown = ws.rundown.filter((r) => r.id !== id);
      appendLog(db, actor.name, code, "events", "DELETE", `Menghapus slot rundown`);
      break;
    }
    case "upsertGuest": {
      const item = payload as GuestItem;
      const idx = ws.guests.findIndex((g) => g.id === item.id);
      if (idx >= 0) ws.guests[idx] = item;
      else ws.guests.unshift(item);
      appendLog(
        db,
        actor.name,
        code,
        "guests",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} tamu: ${item.name}`
      );
      break;
    }
    case "deleteGuest": {
      const { id } = payload as { id: string };
      ws.guests = ws.guests.filter((g) => g.id !== id);
      appendLog(db, actor.name, code, "guests", "DELETE", `Menghapus tamu`);
      break;
    }
    case "checkInGuest": {
      const { guestId, checkedIn = true } = payload as {
        guestId: string;
        checkedIn?: boolean;
      };
      const norm = guestId.trim();
      const found = ws.guests.find(
        (g) => g.id === norm || g.name.toLowerCase() === norm.toLowerCase()
      );
      if (found) {
        found.checkedIn = checkedIn;
        found.checkedInAt = checkedIn ? new Date().toISOString() : null;
        checkedGuest = { ...found };
        appendLog(
          db,
          actor.name,
          code,
          "guests",
          "UPDATE",
          `${checkedIn ? "Check-in hadir" : "Membatalkan check-in"} tamu: ${found.name}`
        );
      }
      break;
    }
    case "upsertSeserahan": {
      const item = payload as SeserahanItem;
      const idx = ws.seserahan.findIndex((s) => s.id === item.id);
      if (idx >= 0) ws.seserahan[idx] = item;
      else ws.seserahan.push(item);
      appendLog(
        db,
        actor.name,
        code,
        "traditions",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} seserahan: ${item.item}`
      );
      break;
    }
    case "deleteSeserahan": {
      const { id } = payload as { id: string };
      ws.seserahan = ws.seserahan.filter((s) => s.id !== id);
      appendLog(db, actor.name, code, "traditions", "DELETE", `Menghapus seserahan`);
      break;
    }
    case "upsertKuaItem": {
      const item = payload as KuaChecklistItem;
      const idx = ws.kuaChecklist.findIndex((k) => k.id === item.id);
      if (idx >= 0) ws.kuaChecklist[idx] = item;
      else ws.kuaChecklist.push(item);
      appendLog(
        db,
        actor.name,
        code,
        "traditions",
        idx >= 0 ? "UPDATE" : "CREATE",
        `${idx >= 0 ? "Memperbarui" : "Menambahkan"} dokumen KUA: ${item.title}`
      );
      break;
    }
    case "deleteKuaItem": {
      const { id } = payload as { id: string };
      ws.kuaChecklist = ws.kuaChecklist.filter((k) => k.id !== id);
      appendLog(db, actor.name, code, "traditions", "DELETE", `Menghapus dokumen KUA`);
      break;
    }
    case "updateGifts": {
      const partial = payload as Partial<GiftsData>;
      ws.gifts = { ...ws.gifts, ...partial };
      appendLog(db, actor.name, code, "invitation", "UPDATE", `Memperbarui amplop / kado`);
      break;
    }
  }

  writeRawDb(db);
  return { db: buildView(db, actor.coupleCode), guest: checkedGuest };
}

export function staticClaimWishlist(
  wishlistId: string,
  claimedBy: string,
  coupleCode?: string
): WeddingDatabase {
  const db = readRawDb();
  const ws = getWorkspace(db, coupleCode);
  const item = ws.gifts.wishlist.find((w) => w.id === wishlistId);
  if (item) {
    item.claimed = true;
    item.claimedBy = claimedBy.trim() || "Tamu Undangan";
    writeRawDb(db);
  }
  return buildView(db, coupleCode);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function staticUploadImages(
  kind: "qris" | "background" | "prewedding",
  files: File[],
  actor: SessionUser
): Promise<WeddingDatabase> {
  const urls = await Promise.all(files.map(fileToDataUrl));
  const db = readRawDb();
  const ws = getWorkspace(db, actor.coupleCode);

  if (kind === "qris" && urls[0]) {
    ws.gifts.qrisImageUrl = urls[0];
  } else if (kind === "background" && urls[0]) {
    ws.wedding.invitationConfig = {
      ...ws.wedding.invitationConfig,
      backgroundStyle: "image",
      backgroundImageUrl: urls[0],
    };
  } else if (kind === "prewedding") {
    const hasCover = ws.wedding.preweddingPhotos.some((p) => p.isCover);
    const newPhotos: PreweddingPhoto[] = urls.map((url, i) => ({
      id: `pho_${Date.now().toString(36)}_${i}`,
      url,
      isCover: !hasCover && i === 0,
      uploadedAt: new Date().toISOString(),
    }));
    ws.wedding.preweddingPhotos = [...ws.wedding.preweddingPhotos, ...newPhotos];
  }

  writeRawDb(db);
  return buildView(db, actor.coupleCode);
}

export function staticListUsers(): {
  users: PublicUserRecord[];
  workspaces: Array<{
    coupleCode: string;
    groomName: string;
    brideName: string;
    userCount: number;
  }>;
} {
  const db = readRawDb();
  const users: PublicUserRecord[] = db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    coupleCode: u.coupleCode,
    role: u.role,
    createdAt: u.createdAt,
  }));

  const map = new Map<
    string,
    { coupleCode: string; groomName: string; brideName: string; userCount: number }
  >();

  if (db.wedding.coupleCode) {
    map.set(db.wedding.coupleCode, {
      coupleCode: db.wedding.coupleCode,
      groomName: db.wedding.groomName,
      brideName: db.wedding.brideName,
      userCount: 0,
    });
  }
  if (db.workspaces) {
    for (const [code, ws] of Object.entries(db.workspaces)) {
      map.set(code, {
        coupleCode: ws.wedding.coupleCode || code,
        groomName: ws.wedding.groomName,
        brideName: ws.wedding.brideName,
        userCount: 0,
      });
    }
  }
  for (const u of users) {
    const entry = map.get(u.coupleCode);
    if (entry) entry.userCount += 1;
  }

  return { users, workspaces: Array.from(map.values()) };
}

export function staticCreateUser(
  input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    coupleCode?: string;
    createNewWorkspace?: boolean;
  },
  actor: SessionUser
): { error?: string } {
  const db = readRawDb();
  const cleanEmail = input.email.trim().toLowerCase();
  if (!input.name.trim() || !cleanEmail || input.password.length < 6) {
    return { error: "INVALID_INPUT" };
  }
  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { error: "EMAIL_EXISTS" };
  }
  let coupleCode = (input.coupleCode || "").trim().toUpperCase();
  if (input.createNewWorkspace || !coupleCode) {
    coupleCode = `NK-${Math.random().toString(36).toUpperCase().slice(2, 8)}`;
    if (!db.workspaces) db.workspaces = {};
    db.workspaces[coupleCode] = buildStarterWorkspace(coupleCode, input.name.trim());
  }
  db.users.push({
    id: `usr_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email: cleanEmail,
    passwordHash: input.password,
    salt: "static",
    coupleCode,
    role: input.role,
    createdAt: new Date().toISOString(),
  });
  appendLog(
    db,
    actor.name,
    actor.coupleCode,
    "users",
    "CREATE",
    `Membuat pengguna baru: ${input.name.trim()} (${cleanEmail})`
  );
  writeRawDb(db);
  return {};
}

export function staticUpdateUser(
  input: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    coupleCode: string;
    newPassword?: string;
  },
  actor: SessionUser
): { error?: string } {
  const db = readRawDb();
  const idx = db.users.findIndex((u) => u.id === input.id);
  if (idx < 0) return { error: "NOT_FOUND" };
  const target = db.users[idx];
  const cleanEmail = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.id !== input.id && u.email.toLowerCase() === cleanEmail)) {
    return { error: "EMAIL_EXISTS" };
  }
  if (target.role === "SUPERADMIN" && input.role !== "SUPERADMIN") {
    if (db.users.filter((u) => u.role === "SUPERADMIN").length <= 1) {
      return { error: "LAST_SUPERADMIN" };
    }
  }
  db.users[idx] = {
    ...target,
    name: input.name.trim(),
    email: cleanEmail,
    role: input.role,
    coupleCode: input.coupleCode.trim().toUpperCase(),
    passwordHash:
      input.newPassword && input.newPassword.length >= 6
        ? input.newPassword
        : target.passwordHash,
  };
  appendLog(
    db,
    actor.name,
    actor.coupleCode,
    "users",
    "UPDATE",
    `Memperbarui pengguna: ${input.name.trim()}`
  );
  writeRawDb(db);
  return {};
}

export function staticDeleteUser(
  id: string,
  actor: SessionUser
): { error?: string } {
  const db = readRawDb();
  if (id === actor.id) return { error: "SELF_DELETE" };
  const target = db.users.find((u) => u.id === id);
  if (!target) return { error: "NOT_FOUND" };
  if (
    target.role === "SUPERADMIN" &&
    db.users.filter((u) => u.role === "SUPERADMIN").length <= 1
  ) {
    return { error: "LAST_SUPERADMIN" };
  }
  db.users = db.users.filter((u) => u.id !== id);
  const remaining = db.users.filter(
    (u) => u.coupleCode === target.coupleCode && u.role !== "SUPERADMIN"
  );
  if (target.role !== "SUPERADMIN" && remaining.length === 0) {
    db.activityLogs = db.activityLogs.filter(
      (l) => l.coupleCode !== target.coupleCode
    );
    if (db.workspaces && db.workspaces[target.coupleCode]) {
      delete db.workspaces[target.coupleCode];
    }
  }
  appendLog(
    db,
    actor.name,
    actor.coupleCode,
    "users",
    "DELETE",
    `Menghapus pengguna: ${target.name}`
  );
  writeRawDb(db);
  return {};
}
