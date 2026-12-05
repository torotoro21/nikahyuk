import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { hashPassword, verifyPassword } from "./auth";
import {
  isPostgresConfigured,
  pgReadDatabase,
  pgWriteDatabase,
} from "./postgres";
import {
  isSupabaseConfigured,
  supabaseReadState,
  supabaseWriteState,
} from "./supabase";
import type {
  ActivityAction,
  ActivityLogEntry,
  ActivityModule,
  BudgetItem,
  CoupleWorkspaceData,
  GiftsData,
  GuestItem,
  InvitationConfig,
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
  WishlistItem,
} from "./types";

export const THEME_CONFIG_DEFAULTS: Record<InvitationTheme, InvitationConfig> = {
  "minimalist-glass": {
    accentColor: "#B5945B",
    textColor: "#1D1D1F",
    backgroundStyle: "gradient",
    backgroundImageUrl: "",
    headingFont: "Playfair Display",
    bodyFont: "Inter",
  },
  "warm-editorial": {
    accentColor: "#9C7448",
    textColor: "#2A231D",
    backgroundStyle: "paper",
    backgroundImageUrl: "",
    headingFont: "Cormorant Garamond",
    bodyFont: "Plus Jakarta Sans",
  },
  "modern-adat": {
    accentColor: "#4A6B5D",
    textColor: "#1E2E26",
    backgroundStyle: "gradient",
    backgroundImageUrl: "",
    headingFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
  },
  "dark-silk": {
    accentColor: "#D4B47A",
    textColor: "#F5F5F7",
    backgroundStyle: "gradient",
    backgroundImageUrl: "",
    headingFont: "Instrument Serif",
    bodyFont: "Inter",
  },
};

function createSuperadminUser(): UserAccount {
  const superCreds = hashPassword(
    "123456",
    "7c9e6679742540de9b5c8a1f2e3d4c5b"
  );
  return {
    id: "usr_superadmin",
    name: "Superadmin",
    email: "admin",
    passwordHash: superCreds.passwordHash,
    salt: superCreds.salt,
    coupleCode: "NK-8X2P99",
    role: "SUPERADMIN",
    createdAt: "2026-11-01T07:55:00.000Z",
  };
}

function createDemoUsers(): UserAccount[] {
  const rakaCreds = hashPassword(
    "password123",
    "a1b2c3d4e5f60718293a4b5c6d7e8f90"
  );
  const dinaCreds = hashPassword(
    "password123",
    "f0e9d8c7b6a594837261504f3e2d1c0b"
  );
  return [
    createSuperadminUser(),
    {
      id: "usr_raka",
      name: "Raka Pratama",
      email: "raka@nikahyuk.id",
      passwordHash: rakaCreds.passwordHash,
      salt: rakaCreds.salt,
      coupleCode: "NK-8X2P99",
      role: "USER",
      createdAt: "2026-11-01T08:00:00.000Z",
    },
    {
      id: "usr_dina",
      name: "Dina Kusuma",
      email: "dina@nikahyuk.id",
      passwordHash: dinaCreds.passwordHash,
      salt: dinaCreds.salt,
      coupleCode: "NK-8X2P99",
      role: "USER",
      createdAt: "2026-11-01T08:05:00.000Z",
    },
  ];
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
        {
          id: "evt_2",
          type: "Resepsi",
          date: "2027-06-12",
          startTime: "11:30",
          endTime: "14:30",
          venue: "Lokasi Resepsi",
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
      {
        id: "kua_3",
        title: "Pemeriksaan Kesehatan & Suntik TT Puskesmas",
        completed: false,
        notes: "",
      },
      {
        id: "kua_4",
        title: "Berkas Identitas Wali Nikah & 2 Saksi (KTP/KK)",
        completed: false,
        notes: "",
      },
      {
        id: "kua_5",
        title: "Pendaftaran KUA & Konfirmasi Jadwal Penghulu",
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

const DEFAULT_SEED_DATA: WeddingDatabase = {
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
  users: createDemoUsers(),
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

function normalizeWorkspace(ws: Partial<CoupleWorkspaceData>, fallbackCode = "NK-8X2P99"): CoupleWorkspaceData {
  const theme: InvitationTheme =
    ws.wedding?.theme && ws.wedding.theme in THEME_CONFIG_DEFAULTS
      ? ws.wedding.theme
      : "minimalist-glass";
  const defaultInvConfig = THEME_CONFIG_DEFAULTS[theme];

  return {
    wedding: {
      coupleCode: ws.wedding?.coupleCode || fallbackCode,
      groomName: ws.wedding?.groomName || "Raka Pratama",
      groomParents: ws.wedding?.groomParents || "Bpk. & Ibu",
      brideName: ws.wedding?.brideName || "Dina Kusuma",
      brideParents: ws.wedding?.brideParents || "Bpk. & Ibu",
      theme,
      savingsTarget: Number(ws.wedding?.savingsTarget ?? 150000000),
      savingsCurrent: Number(ws.wedding?.savingsCurrent ?? 0),
      events: Array.isArray(ws.wedding?.events) ? ws.wedding.events : [],
      invitationConfig: {
        ...defaultInvConfig,
        ...(ws.wedding?.invitationConfig || {}),
      },
      preweddingPhotos: Array.isArray(ws.wedding?.preweddingPhotos)
        ? ws.wedding.preweddingPhotos
        : [],
    },
    budgets: Array.isArray(ws.budgets) ? ws.budgets : [],
    vendors: Array.isArray(ws.vendors) ? ws.vendors : [],
    rundown: Array.isArray(ws.rundown) ? ws.rundown : [],
    guests: Array.isArray(ws.guests) ? ws.guests : [],
    seserahan: Array.isArray(ws.seserahan) ? ws.seserahan : [],
    kuaChecklist: Array.isArray(ws.kuaChecklist)
      ? ws.kuaChecklist.map((k) => ({
          ...k,
          notes: k.notes ?? "",
        }))
      : [],
    gifts: {
      bankAccounts: Array.isArray(ws.gifts?.bankAccounts)
        ? ws.gifts.bankAccounts
        : [],
      qrisImageUrl: ws.gifts?.qrisImageUrl || "",
      wishlist: Array.isArray(ws.gifts?.wishlist) ? ws.gifts.wishlist : [],
    },
  };
}

function normalizeDatabase(raw: Partial<WeddingDatabase>): {
  normalized: WeddingDatabase;
  migrated: boolean;
} {
  let migrated = false;

  if (
    !raw.wedding?.invitationConfig ||
    !Array.isArray(raw.wedding?.preweddingPhotos) ||
    !Array.isArray(raw.users) ||
    raw.users.length === 0 ||
    !Array.isArray(raw.activityLogs)
  ) {
    migrated = true;
  }

  const rootWs = normalizeWorkspace(raw, raw.wedding?.coupleCode || "NK-8X2P99");
  let users: UserAccount[] =
    Array.isArray(raw.users) && raw.users.length > 0
      ? raw.users.map((u) => {
          const role: UserRole =
            u.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";
          if (u.role !== role) migrated = true;
          return { ...u, role };
        })
      : createDemoUsers();

  if (!users.some((u) => u.role === "SUPERADMIN")) {
    users = [createSuperadminUser(), ...users];
    migrated = true;
  }

  const activityLogs = Array.isArray(raw.activityLogs)
    ? raw.activityLogs
    : structuredClone(DEFAULT_SEED_DATA.activityLogs);

  const normalizedWorkspaces: Record<string, CoupleWorkspaceData> = {};
  if (raw.workspaces && typeof raw.workspaces === "object") {
    for (const [code, wsVal] of Object.entries(raw.workspaces)) {
      normalizedWorkspaces[code] = normalizeWorkspace(wsVal, code);
    }
  }

  return {
    normalized: {
      ...rootWs,
      users,
      activityLogs,
      workspaces: normalizedWorkspaces,
    },
    migrated,
  };
}

function getDataFilePath(): string {
  const configured = process.env.DATA_FILE_PATH || "./data/wedding.json";
  return path.resolve(process.cwd(), configured);
}

let writeMutex: Promise<void> = Promise.resolve();

async function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = writeMutex;
  let release!: () => void;
  writeMutex = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await fn();
  } finally {
    release();
  }
}

async function ensureSeededFile(): Promise<string> {
  const filePath = getDataFilePath();
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(
      filePath,
      JSON.stringify(DEFAULT_SEED_DATA, null, 2),
      "utf-8"
    );
  }
  return filePath;
}

async function writeDbUnsafe(data: WeddingDatabase): Promise<void> {
  if (isPostgresConfigured()) {
    await pgWriteDatabase(data);
    return;
  }
  if (isSupabaseConfigured()) {
    await supabaseWriteState(data);
    return;
  }
  const filePath = await ensureSeededFile();
  const serialized = JSON.stringify(data, null, 2);
  const tmpPath = `${filePath}.tmp`;
  try {
    await fs.writeFile(tmpPath, serialized, "utf-8");
    await fs.rename(tmpPath, filePath);
  } catch {
    await fs.writeFile(filePath, serialized, "utf-8");
  }
}

async function readDbUnsafe(): Promise<WeddingDatabase> {
  if (isPostgresConfigured()) {
    const parsed = await pgReadDatabase(structuredClone(DEFAULT_SEED_DATA));
    const { normalized, migrated } = normalizeDatabase(parsed);
    if (migrated) {
      await pgWriteDatabase(normalized);
    }
    return normalized;
  }
  if (isSupabaseConfigured()) {
    const remote = await supabaseReadState<Partial<WeddingDatabase>>();
    if (!remote) {
      const fresh = structuredClone(DEFAULT_SEED_DATA);
      await supabaseWriteState(fresh);
      return fresh;
    }
    const { normalized, migrated } = normalizeDatabase(remote);
    if (migrated) {
      await supabaseWriteState(normalized);
    }
    return normalized;
  }

  const filePath = await ensureSeededFile();
  const raw = await fs.readFile(filePath, "utf-8");
  try {
    const parsed = JSON.parse(raw) as Partial<WeddingDatabase>;
    const { normalized, migrated } = normalizeDatabase(parsed);
    if (migrated) {
      await writeDbUnsafe(normalized);
    }
    return normalized;
  } catch {
    const fresh = structuredClone(DEFAULT_SEED_DATA);
    await writeDbUnsafe(fresh);
    return fresh;
  }
}

function makeLogId(): string {
  return `log_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
}

export interface ActorContext {
  actorName?: string;
  coupleCode?: string;
}

function appendLogInternal(
  db: WeddingDatabase,
  entry: {
    actorName: string;
    coupleCode: string;
    module: ActivityModule;
    action: ActivityAction;
    summary: string;
  }
) {
  const newEntry: ActivityLogEntry = {
    id: makeLogId(),
    timestamp: new Date().toISOString(),
    actorName: entry.actorName || "Partner",
    coupleCode: entry.coupleCode || db.wedding.coupleCode,
    module: entry.module,
    action: entry.action,
    summary: entry.summary,
  };
  db.activityLogs.unshift(newEntry);
  if (db.activityLogs.length > 250) {
    db.activityLogs = db.activityLogs.slice(0, 250);
  }
}

function getTargetWorkspace(
  db: WeddingDatabase,
  coupleCode?: string
): CoupleWorkspaceData {
  const code = coupleCode?.trim();
  if (!code || code === db.wedding.coupleCode) {
    return db;
  }
  if (db.workspaces && db.workspaces[code]) {
    return db.workspaces[code];
  }
  return db;
}

function buildViewForCouple(
  db: WeddingDatabase,
  coupleCode?: string
): WeddingDatabase {
  const ws = getTargetWorkspace(db, coupleCode);
  const targetCode = ws.wedding.coupleCode;
  const scopedLogs = db.activityLogs.filter(
    (l) => !l.coupleCode || l.coupleCode === targetCode
  );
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
    activityLogs: scopedLogs,
  };
}

export async function getDatabase(coupleCode?: string): Promise<WeddingDatabase> {
  const db = await readDbUnsafe();
  return buildViewForCouple(db, coupleCode);
}

export async function getPartnerMembers(
  coupleCode: string
): Promise<Array<{ id: string; name: string; email: string }>> {
  const db = await readDbUnsafe();
  return db.users
    .filter((u) => u.coupleCode === coupleCode)
    .map((u) => ({ id: u.id, name: u.name, email: u.email }));
}

export async function findUserById(id: string): Promise<SessionUser | null> {
  const db = await readDbUnsafe();
  const u = db.users.find((item) => item.id === id);
  if (!u) return null;
  const role: UserRole =
    u.role === "SUPERADMIN"
      ? "SUPERADMIN"
      : u.role === "PAGAR_AYU"
      ? "PAGAR_AYU"
      : "USER";
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    coupleCode: u.coupleCode,
    role,
  };
}

export async function validateSessionUser(
  session: SessionUser | null
): Promise<SessionUser | null> {
  if (!session) return null;
  if (session.role === "PAGAR_AYU" && session.id.startsWith("usher_")) {
    const db = await readDbUnsafe();
    const cleanCode = session.coupleCode.trim().toUpperCase();
    const rootMatches = db.wedding.coupleCode.toUpperCase() === cleanCode;
    const wsMatches = Boolean(db.workspaces && db.workspaces[cleanCode]);
    const userMatches = db.users.some(
      (u) => u.coupleCode.toUpperCase() === cleanCode
    );
    if (!rootMatches && !wsMatches && !userMatches) {
      return null;
    }
    return session;
  }
  return findUserById(session.id);
}

export async function authenticateUsherByCoupleCode(
  coupleCode: string
): Promise<SessionUser | null> {
  const cleanCode = coupleCode.trim().toUpperCase();
  if (!cleanCode) return null;

  const { result } = await mutateDatabase((db) => {
    const rootMatches = db.wedding.coupleCode.toUpperCase() === cleanCode;
    const wsMatches = Boolean(db.workspaces && db.workspaces[cleanCode]);
    const userMatches = db.users.find(
      (u) => u.coupleCode.toUpperCase() === cleanCode && u.role !== "SUPERADMIN"
    );

    if (!rootMatches && !wsMatches && !userMatches) {
      return null;
    }

    const canonicalCode = rootMatches
      ? db.wedding.coupleCode
      : userMatches?.coupleCode || cleanCode;

    const sessionUser: SessionUser = {
      id: `usher_${canonicalCode}`,
      name: "Pagar Ayu / Bagus",
      email: `usher@${canonicalCode.toLowerCase()}`,
      coupleCode: canonicalCode,
      role: "PAGAR_AYU",
    };

    appendLogInternal(db, {
      actorName: sessionUser.name,
      coupleCode: canonicalCode,
      module: "auth",
      action: "LOGIN",
      summary: `Petugas Pagar Ayu / Bagus masuk dengan Kode Pasangan ${canonicalCode}`,
    });

    return sessionUser;
  });

  return result;
}

export async function listUsersForSuperadmin(): Promise<{
  users: PublicUserRecord[];
  workspaces: Array<{
    coupleCode: string;
    groomName: string;
    brideName: string;
    userCount: number;
  }>;
}> {
  const db = await readDbUnsafe();
  const users: PublicUserRecord[] = db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    coupleCode: u.coupleCode,
    role: u.role === "SUPERADMIN" ? "SUPERADMIN" : "USER",
    createdAt: u.createdAt,
  }));

  const workspaceMap = new Map<
    string,
    { coupleCode: string; groomName: string; brideName: string; userCount: number }
  >();

  if (db.wedding.coupleCode && (db.users.some((u) => u.coupleCode === db.wedding.coupleCode && u.role !== "SUPERADMIN") || db.budgets.length > 0 || db.guests.length > 0 || db.wedding.events.length > 0)) {
    workspaceMap.set(db.wedding.coupleCode, {
      coupleCode: db.wedding.coupleCode,
      groomName: db.wedding.groomName,
      brideName: db.wedding.brideName,
      userCount: 0,
    });
  }

  if (db.workspaces) {
    for (const [code, ws] of Object.entries(db.workspaces)) {
      workspaceMap.set(code, {
        coupleCode: ws.wedding.coupleCode || code,
        groomName: ws.wedding.groomName,
        brideName: ws.wedding.brideName,
        userCount: 0,
      });
    }
  }

  for (const u of users) {
    const existing = workspaceMap.get(u.coupleCode);
    if (existing) {
      existing.userCount += 1;
    } else if (u.role !== "SUPERADMIN") {
      workspaceMap.set(u.coupleCode, {
        coupleCode: u.coupleCode,
        groomName: u.name,
        brideName: "-",
        userCount: 1,
      });
    }
  }

  return {
    users,
    workspaces: Array.from(workspaceMap.values()),
  };
}

export async function createUserBySuperadmin(
  input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    coupleCode?: string;
    createNewWorkspace?: boolean;
  },
  actor: SessionUser
): Promise<{ user?: PublicUserRecord; error?: "EMAIL_EXISTS" | "INVALID_CODE" }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();
  const role: UserRole = input.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";

  const { result } = await mutateDatabase((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { error: "EMAIL_EXISTS" as const };
    }

    let coupleCode = (input.coupleCode || "").trim().toUpperCase();
    if (input.createNewWorkspace || !coupleCode) {
      coupleCode = generateUniqueCoupleCode(db);
      if (!db.workspaces) db.workspaces = {};
      db.workspaces[coupleCode] = buildStarterWorkspace(coupleCode, cleanName);
    } else {
      const rootMatches = db.wedding.coupleCode.toUpperCase() === coupleCode;
      const wsMatches = Boolean(db.workspaces && db.workspaces[coupleCode]);
      const userMatches = db.users.find(
        (u) => u.coupleCode.toUpperCase() === coupleCode
      );
      if (!rootMatches && !wsMatches && !userMatches) {
        return { error: "INVALID_CODE" as const };
      }
      coupleCode = rootMatches
        ? db.wedding.coupleCode
        : userMatches?.coupleCode || coupleCode;
    }

    const { salt, passwordHash } = hashPassword(input.password);
    const newUser: UserAccount = {
      id: `usr_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      salt,
      coupleCode,
      role,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);

    appendLogInternal(db, {
      actorName: actor.name,
      coupleCode: actor.coupleCode,
      module: "users",
      action: "CREATE",
      summary: `Membuat pengguna baru: ${cleanName} (${cleanEmail}, ${role})`,
    });

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        coupleCode: newUser.coupleCode,
        role: newUser.role,
        createdAt: newUser.createdAt,
      },
    };
  });

  return result;
}

export async function updateUserBySuperadmin(
  input: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    coupleCode: string;
    newPassword?: string;
  },
  actor: SessionUser
): Promise<{
  user?: PublicUserRecord;
  error?: "NOT_FOUND" | "EMAIL_EXISTS" | "LAST_SUPERADMIN" | "INVALID_CODE";
}> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();
  const nextRole: UserRole =
    input.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";
  const nextCode = input.coupleCode.trim().toUpperCase();

  const { result } = await mutateDatabase((db) => {
    const idx = db.users.findIndex((u) => u.id === input.id);
    if (idx < 0) return { error: "NOT_FOUND" as const };

    const target = db.users[idx];
    const emailConflict = db.users.some(
      (u) => u.id !== input.id && u.email.toLowerCase() === cleanEmail
    );
    if (emailConflict) return { error: "EMAIL_EXISTS" as const };

    if (target.role === "SUPERADMIN" && nextRole !== "SUPERADMIN") {
      const superadminCount = db.users.filter(
        (u) => u.role === "SUPERADMIN"
      ).length;
      if (superadminCount <= 1) {
        return { error: "LAST_SUPERADMIN" as const };
      }
    }

    const rootMatches = db.wedding.coupleCode.toUpperCase() === nextCode;
    const wsMatches = Boolean(db.workspaces && db.workspaces[nextCode]);
    const userMatches = db.users.find(
      (u) => u.coupleCode.toUpperCase() === nextCode
    );
    if (!rootMatches && !wsMatches && !userMatches) {
      return { error: "INVALID_CODE" as const };
    }
    const canonicalCode = rootMatches
      ? db.wedding.coupleCode
      : userMatches?.coupleCode || nextCode;

    let salt = target.salt;
    let passwordHash = target.passwordHash;
    if (input.newPassword && input.newPassword.length >= 6) {
      const hashed = hashPassword(input.newPassword);
      salt = hashed.salt;
      passwordHash = hashed.passwordHash;
    }

    const updated: UserAccount = {
      ...target,
      name: cleanName,
      email: cleanEmail,
      role: nextRole,
      coupleCode: canonicalCode,
      salt,
      passwordHash,
    };
    db.users[idx] = updated;

    appendLogInternal(db, {
      actorName: actor.name,
      coupleCode: actor.coupleCode,
      module: "users",
      action: "UPDATE",
      summary: `Memperbarui pengguna: ${cleanName} (${cleanEmail}, ${nextRole})`,
    });

    return {
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        coupleCode: updated.coupleCode,
        role: updated.role,
        createdAt: updated.createdAt,
      },
    };
  });

  return result;
}

export async function deleteUserBySuperadmin(
  id: string,
  actor: SessionUser
): Promise<{
  ok?: boolean;
  workspaceDeleted?: boolean;
  error?: "NOT_FOUND" | "SELF_DELETE" | "LAST_SUPERADMIN";
}> {
  let uploadUrlsToCleanup: string[] = [];

  const { result } = await mutateDatabase((db) => {
    if (id === actor.id) {
      return { error: "SELF_DELETE" as const };
    }
    const target = db.users.find((u) => u.id === id);
    if (!target) {
      return { error: "NOT_FOUND" as const };
    }
    if (target.role === "SUPERADMIN") {
      const superadminCount = db.users.filter(
        (u) => u.role === "SUPERADMIN"
      ).length;
      if (superadminCount <= 1) {
        return { error: "LAST_SUPERADMIN" as const };
      }
    }

    // 1. Remove user account
    db.users = db.users.filter((u) => u.id !== id);

    // 2. Remove activity logs authored by this user inside their couple workspace
    db.activityLogs = db.activityLogs.filter(
      (l) => !(l.actorName === target.name && l.coupleCode === target.coupleCode)
    );

    // 3. Check if any non-SUPERADMIN user remains on this coupleCode; if none, delete the entire workspace & entities
    let workspaceDeleted = false;
    const remainingWorkspaceUsers = db.users.filter(
      (u) => u.coupleCode === target.coupleCode && u.role !== "SUPERADMIN"
    );

    if (target.role !== "SUPERADMIN" && remainingWorkspaceUsers.length === 0) {
      workspaceDeleted = true;
      db.activityLogs = db.activityLogs.filter(
        (l) => l.coupleCode !== target.coupleCode
      );

      if (db.workspaces && db.workspaces[target.coupleCode]) {
        const ws = db.workspaces[target.coupleCode];
        uploadUrlsToCleanup = [
          ws.gifts?.qrisImageUrl || "",
          ws.wedding?.invitationConfig?.backgroundImageUrl || "",
          ...(ws.wedding?.preweddingPhotos || []).map((p) => p.url),
        ].filter((u) => u.startsWith("/uploads/"));
        delete db.workspaces[target.coupleCode];
      } else if (target.coupleCode === db.wedding.coupleCode) {
        uploadUrlsToCleanup = [
          db.gifts?.qrisImageUrl || "",
          db.wedding?.invitationConfig?.backgroundImageUrl || "",
          ...(db.wedding?.preweddingPhotos || []).map((p) => p.url),
        ].filter((u) => u.startsWith("/uploads/"));

        db.budgets = [];
        db.vendors = [];
        db.rundown = [];
        db.guests = [];
        db.seserahan = [];
        db.kuaChecklist = [];
        db.gifts = {
          bankAccounts: [],
          qrisImageUrl: "",
          wishlist: [],
        };
        db.wedding = {
          ...db.wedding,
          groomName: "-",
          groomParents: "-",
          brideName: "-",
          brideParents: "-",
          savingsTarget: 0,
          savingsCurrent: 0,
          events: [],
          preweddingPhotos: [],
          invitationConfig: {
            ...db.wedding.invitationConfig,
            backgroundImageUrl: "",
          },
        };
      }
    }

    appendLogInternal(db, {
      actorName: actor.name,
      coupleCode: actor.coupleCode,
      module: "users",
      action: "DELETE",
      summary: workspaceDeleted
        ? `Menghapus pengguna ${target.name} (${target.email}) beserta seluruh database ruang ${target.coupleCode}`
        : `Menghapus pengguna: ${target.name} (${target.email})`,
    });

    return { ok: true, workspaceDeleted };
  });

  if (uploadUrlsToCleanup.length > 0) {
    const uploadDir = path.resolve(
      process.cwd(),
      process.env.UPLOAD_DIR || "./public/uploads"
    );
    await Promise.all(
      uploadUrlsToCleanup.map((url) =>
        fs.unlink(path.join(uploadDir, path.basename(url))).catch(() => {})
      )
    );
  }

  return result;
}

export async function mutateDatabase<T>(
  mutator: (db: WeddingDatabase) => T | Promise<T>
): Promise<{ db: WeddingDatabase; result: T }> {
  return withWriteLock(async () => {
    const db = await readDbUnsafe();
    const result = await mutator(db);
    await writeDbUnsafe(db);
    return { db, result };
  });
}

function generateUniqueCoupleCode(db: WeddingDatabase): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const existingCodes = new Set<string>([
    db.wedding.coupleCode.toUpperCase(),
    ...db.users.map((u) => u.coupleCode.toUpperCase()),
    ...Object.keys(db.workspaces || {}).map((k) => k.toUpperCase()),
  ]);

  for (let attempt = 0; attempt < 25; attempt++) {
    let suffix = "";
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      suffix += chars[bytes[i] % chars.length];
    }
    const candidate = `NK-${suffix}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `NK-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export async function findUserByEmail(
  email: string
): Promise<UserAccount | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const db = await readDbUnsafe();
  return (
    db.users.find((u) => u.email.toLowerCase() === normalized) ?? null
  );
}

export async function findUserAccountById(
  id: string
): Promise<UserAccount | null> {
  if (!id) return null;
  const db = await readDbUnsafe();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function resetUserPassword(
  userId: string,
  newPassword: string
): Promise<boolean> {
  const { result } = await mutateDatabase((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return false;
    const creds = hashPassword(newPassword);
    user.passwordHash = creds.passwordHash;
    user.salt = creds.salt;
    appendLogInternal(db, {
      actorName: user.name,
      coupleCode: user.coupleCode,
      module: "auth",
      action: "UPDATE",
      summary: `${user.name} mengatur ulang kata sandi akun`,
    });
    return true;
  });
  return result;
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const { result } = await mutateDatabase((db) => {
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail ||
        (normalizedEmail === "admin@nikahyuk.id" &&
          u.email.toLowerCase() === "admin")
    );
    if (!user) return null;
    if (!verifyPassword(password, user.salt, user.passwordHash)) {
      return null;
    }
    const role: UserRole =
      user.role === "SUPERADMIN" ? "SUPERADMIN" : "USER";
    appendLogInternal(db, {
      actorName: user.name,
      coupleCode: user.coupleCode,
      module: "auth",
      action: "LOGIN",
      summary: `${user.name} masuk ke ruang kerja pasangan (${user.coupleCode})`,
    });
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      coupleCode: user.coupleCode,
      role,
    };
  });
  return result;
}

export async function registerNewCouple(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user?: SessionUser; error?: "EMAIL_EXISTS" }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();

  const { result } = await mutateDatabase((db) => {
    const exists = db.users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { error: "EMAIL_EXISTS" as const };
    }

    const coupleCode = generateUniqueCoupleCode(db);
    const { salt, passwordHash } = hashPassword(input.password);
    const newUser: UserAccount = {
      id: `usr_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      salt,
      coupleCode,
      role: "USER",
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    if (!db.workspaces) db.workspaces = {};
    db.workspaces[coupleCode] = buildStarterWorkspace(coupleCode, cleanName);

    appendLogInternal(db, {
      actorName: cleanName,
      coupleCode,
      module: "auth",
      action: "CREATE",
      summary: `Membuat ruang pernikahan baru dengan Kode Pasangan ${coupleCode}`,
    });

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        coupleCode: newUser.coupleCode,
        role: newUser.role,
      },
    };
  });

  return result;
}

export async function joinPartnerWithCode(input: {
  name: string;
  email: string;
  password: string;
  coupleCode: string;
}): Promise<{
  user?: SessionUser;
  error?: "EMAIL_EXISTS" | "INVALID_CODE";
}> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name.trim();
  const cleanCode = input.coupleCode.trim().toUpperCase();

  const { result } = await mutateDatabase((db) => {
    const exists = db.users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { error: "EMAIL_EXISTS" as const };
    }

    const rootMatches = db.wedding.coupleCode.toUpperCase() === cleanCode;
    const wsMatches = Boolean(db.workspaces && db.workspaces[cleanCode]);
    const userMatches = db.users.find(
      (u) => u.coupleCode.toUpperCase() === cleanCode
    );

    if (!rootMatches && !wsMatches && !userMatches) {
      return { error: "INVALID_CODE" as const };
    }

    const canonicalCode = rootMatches
      ? db.wedding.coupleCode
      : userMatches?.coupleCode || cleanCode;

    const { salt, passwordHash } = hashPassword(input.password);
    const newUser: UserAccount = {
      id: `usr_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      salt,
      coupleCode: canonicalCode,
      role: "USER",
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);

    const targetWs = getTargetWorkspace(db, canonicalCode);
    if (targetWs.wedding.brideName === "Pasangan") {
      targetWs.wedding.brideName = cleanName;
    }

    appendLogInternal(db, {
      actorName: cleanName,
      coupleCode: canonicalCode,
      module: "auth",
      action: "LOGIN",
      summary: `Bergabung ke ruang pasangan menggunakan kode ${canonicalCode}`,
    });

    return {
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        coupleCode: canonicalCode,
        role: newUser.role,
      },
    };
  });

  return result;
}

export async function recordLogoutLog(user: SessionUser): Promise<void> {
  await mutateDatabase((db) => {
    appendLogInternal(db, {
      actorName: user.name,
      coupleCode: user.coupleCode,
      module: "auth",
      action: "LOGOUT",
      summary: `${user.name} keluar dari sesi ruang kerja`,
    });
  });
}

export async function updateWeddingInfo(
  partial: Partial<WeddingInfo>,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const prevTheme = ws.wedding.theme;

    let nextConfig = ws.wedding.invitationConfig;
    if (partial.theme && partial.theme !== prevTheme && !partial.invitationConfig) {
      nextConfig = {
        ...THEME_CONFIG_DEFAULTS[partial.theme],
      };
    } else if (partial.invitationConfig) {
      nextConfig = {
        ...ws.wedding.invitationConfig,
        ...partial.invitationConfig,
      };
    }

    ws.wedding = {
      ...ws.wedding,
      ...partial,
      invitationConfig: nextConfig,
    };

    const isInvitationUpdate =
      Boolean(partial.theme) ||
      Boolean(partial.invitationConfig) ||
      Boolean(partial.preweddingPhotos);

    const summary = partial.theme
      ? `Mengubah tema undangan ke ${partial.theme}`
      : partial.invitationConfig
      ? "Memperbarui kustomisasi modular undangan"
      : partial.preweddingPhotos
      ? "Memperbarui galeri foto prewedding"
      : partial.events
      ? "Memperbarui jadwal acara Akad / Resepsi"
      : partial.savingsCurrent !== undefined || partial.savingsTarget !== undefined
      ? "Memperbarui target & saldo Tabungan Nikah"
      : "Memperbarui profil mempelai";

    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: isInvitationUpdate
        ? "invitation"
        : partial.savingsCurrent !== undefined
        ? "budgets"
        : "events",
      action: "UPDATE",
      summary,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function addPreweddingPhotos(
  photos: PreweddingPhoto[],
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const hasCover = ws.wedding.preweddingPhotos.some((p) => p.isCover);
    const normalizedPhotos = photos.map((p, idx) => ({
      ...p,
      isCover: !hasCover && idx === 0 ? true : p.isCover,
    }));
    ws.wedding.preweddingPhotos = [
      ...ws.wedding.preweddingPhotos,
      ...normalizedPhotos,
    ];
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "invitation",
      action: "CREATE",
      summary: `Mengunggah ${photos.length} foto prewedding baru`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function upsertBudget(
  item: BudgetItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.budgets.findIndex((b) => b.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.budgets[idx] = item;
    } else {
      ws.budgets.push(item);
    }
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "budgets",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} anggaran: ${item.title} (${item.status})`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteBudget(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.budgets.find((b) => b.id === id);
    ws.budgets = ws.budgets.filter((b) => b.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "budgets",
      action: "DELETE",
      summary: `Menghapus pos anggaran: ${target?.title || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function upsertVendor(
  item: VendorItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.vendors.findIndex((v) => v.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.vendors[idx] = item;
    } else {
      ws.vendors.push(item);
    }
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "vendors",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} vendor ${item.category}: ${item.name} (${item.status})`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteVendor(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.vendors.find((v) => v.id === id);
    ws.vendors = ws.vendors.filter((v) => v.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "vendors",
      action: "DELETE",
      summary: `Menghapus vendor: ${target?.name || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function upsertRundown(
  item: RundownItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.rundown.findIndex((r) => r.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.rundown[idx] = item;
    } else {
      ws.rundown.push(item);
    }
    ws.rundown.sort((a, b) => a.time.localeCompare(b.time));
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "events",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} rundown ${item.time}: ${item.activity}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteRundown(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.rundown.find((r) => r.id === id);
    ws.rundown = ws.rundown.filter((r) => r.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "events",
      action: "DELETE",
      summary: `Menghapus slot rundown: ${target?.activity || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function upsertGuest(
  item: GuestItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.guests.findIndex((g) => g.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.guests[idx] = item;
    } else {
      ws.guests.unshift(item);
    }
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "guests",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} tamu: ${item.name} (${item.category})`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteGuest(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.guests.find((g) => g.id === id);
    ws.guests = ws.guests.filter((g) => g.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "guests",
      action: "DELETE",
      summary: `Menghapus tamu: ${target?.name || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function checkInGuest(
  guestIdentifier: string,
  checkedIn = true,
  ctx?: ActorContext
): Promise<{ db: WeddingDatabase; guest: GuestItem | null }> {
  const { db, result } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const normalized = guestIdentifier.trim();
    const found = ws.guests.find(
      (g) =>
        g.id === normalized ||
        g.name.toLowerCase() === normalized.toLowerCase()
    );
    if (!found) return null;
    found.checkedIn = checkedIn;
    found.checkedInAt = checkedIn ? new Date().toISOString() : null;
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "guests",
      action: "UPDATE",
      summary: `${checkedIn ? "Check-in hadir" : "Membatalkan check-in"} tamu: ${found.name}`,
    });
    return { ...found };
  });
  return { db: buildViewForCouple(db, ctx?.coupleCode), guest: result };
}

export async function upsertSeserahan(
  item: SeserahanItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.seserahan.findIndex((s) => s.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.seserahan[idx] = item;
    } else {
      ws.seserahan.push(item);
    }
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "traditions",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} seserahan: ${item.item} (${item.status})`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteSeserahan(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.seserahan.find((s) => s.id === id);
    ws.seserahan = ws.seserahan.filter((s) => s.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "traditions",
      action: "DELETE",
      summary: `Menghapus item seserahan: ${target?.item || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function upsertKuaItem(
  item: KuaChecklistItem,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const idx = ws.kuaChecklist.findIndex((k) => k.id === item.id);
    const isEdit = idx >= 0;
    if (isEdit) {
      ws.kuaChecklist[idx] = { ...item, notes: item.notes ?? "" };
    } else {
      ws.kuaChecklist.push({ ...item, notes: item.notes ?? "" });
    }
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "traditions",
      action: isEdit ? "UPDATE" : "CREATE",
      summary: `${isEdit ? "Memperbarui" : "Menambahkan"} dokumen KUA: ${item.title}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function deleteKuaItem(
  id: string,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    const target = ws.kuaChecklist.find((k) => k.id === id);
    ws.kuaChecklist = ws.kuaChecklist.filter((k) => k.id !== id);
    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "traditions",
      action: "DELETE",
      summary: `Menghapus dokumen KUA: ${target?.title || id}`,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function updateGifts(
  partial: Partial<GiftsData>,
  ctx?: ActorContext
): Promise<WeddingDatabase> {
  const { db } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, ctx?.coupleCode);
    ws.gifts = {
      ...ws.gifts,
      ...partial,
    };
    const summary =
      partial.qrisImageUrl !== undefined
        ? partial.qrisImageUrl
          ? "Mengunggah gambar QRIS amplop digital"
          : "Menghapus gambar QRIS amplop digital"
        : partial.bankAccounts
        ? "Memperbarui daftar rekening amplop digital"
        : "Memperbarui daftar keinginan kado (wishlist)";

    appendLogInternal(state, {
      actorName: ctx?.actorName || "Partner",
      coupleCode: ws.wedding.coupleCode,
      module: "invitation",
      action: "UPDATE",
      summary,
    });
  });
  return buildViewForCouple(db, ctx?.coupleCode);
}

export async function claimWishlistItem(
  wishlistId: string,
  claimedBy: string,
  claimed = true,
  coupleCode?: string
): Promise<{ db: WeddingDatabase; item: WishlistItem | null }> {
  const { db, result } = await mutateDatabase((state) => {
    const ws = getTargetWorkspace(state, coupleCode);
    const item = ws.gifts.wishlist.find((w) => w.id === wishlistId);
    if (!item) return null;
    item.claimed = claimed;
    item.claimedBy = claimed ? claimedBy.trim() || "Tamu Undangan" : "";
    return { ...item };
  });
  return { db: buildViewForCouple(db, coupleCode), item: result };
}
