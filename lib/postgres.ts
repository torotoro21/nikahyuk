import { Pool, type PoolClient } from "pg";
import type {
  ActivityLogEntry,
  BankAccount,
  BudgetItem,
  CoupleWorkspaceData,
  GuestItem,
  InvitationConfig,
  InvitationTheme,
  KuaChecklistItem,
  PreweddingPhoto,
  RundownItem,
  SeserahanItem,
  UserAccount,
  UserRole,
  VendorItem,
  WeddingDatabase,
  WeddingEvent,
  WishlistItem,
} from "./types";

const SCHEMA_STATEMENTS = [
  `create table if not exists public.workspaces (
    couple_code text primary key,
    groom_name text not null default '',
    groom_parents text not null default '',
    bride_name text not null default '',
    bride_parents text not null default '',
    theme text not null default 'minimalist-glass',
    savings_target bigint not null default 0,
    savings_current bigint not null default 0,
    qris_image_url text not null default '',
    invitation_config jsonb not null default '{}'::jsonb,
    events jsonb not null default '[]'::jsonb,
    bank_accounts jsonb not null default '[]'::jsonb,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists public.users (
    id text primary key,
    name text not null,
    email text not null unique,
    password_hash text not null,
    salt text not null,
    couple_code text not null,
    role text not null default 'USER',
    created_at timestamptz not null default now()
  )`,
  `create index if not exists idx_users_couple_code on public.users (couple_code)`,
  `create table if not exists public.prewedding_photos (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    url text not null,
    caption text,
    is_cover boolean not null default false,
    uploaded_at timestamptz not null default now(),
    sort_order int not null default 0
  )`,
  `create table if not exists public.budgets (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    category text not null,
    title text not null,
    total_cost bigint not null default 0,
    dp_paid bigint not null default 0,
    status text not null default 'Belum Bayar',
    funding_source text not null default 'Bersama',
    due_date text not null default '',
    sort_order int not null default 0
  )`,
  `create table if not exists public.vendors (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    category text not null,
    name text not null,
    phone text not null default '',
    portfolio_url text not null default '',
    price_quote bigint not null default 0,
    status text not null default 'Shortlist',
    notes text not null default '',
    sort_order int not null default 0
  )`,
  `create table if not exists public.rundowns (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    time text not null default '',
    activity text not null,
    pic text not null default '',
    emergency_contact text not null default '',
    sort_order int not null default 0
  )`,
  `create table if not exists public.guests (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    name text not null,
    category text not null default 'Teman',
    pax int not null default 1,
    checked_in boolean not null default false,
    checked_in_at text,
    sort_order int not null default 0
  )`,
  `create table if not exists public.seserahan (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    item text not null,
    category text not null default 'Mahar',
    status text not null default 'Belum',
    carrier text not null default '',
    sort_order int not null default 0
  )`,
  `create table if not exists public.kua_checklist (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    title text not null,
    completed boolean not null default false,
    notes text,
    sort_order int not null default 0
  )`,
  `create table if not exists public.wishlist (
    id text primary key,
    couple_code text not null references public.workspaces (couple_code) on delete cascade,
    item text not null,
    notes text not null default '',
    claimed boolean not null default false,
    claimed_by text not null default '',
    sort_order int not null default 0
  )`,
  `create table if not exists public.activity_logs (
    id text primary key,
    timestamp timestamptz not null default now(),
    actor_name text not null,
    couple_code text not null,
    module text not null,
    action text not null,
    summary text not null
  )`,
  `create index if not exists idx_activity_logs_couple_ts on public.activity_logs (couple_code, timestamp desc)`,
];

let poolSingleton: Pool | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function isPostgresConfigured(): boolean {
  return Boolean((process.env.DATABASE_URL || "").trim());
}

function getPool(): Pool {
  if (!poolSingleton) {
    const connectionString = (process.env.DATABASE_URL || "").trim();
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1") ||
      connectionString.includes("@db:");
    const sslMode = (process.env.DATABASE_SSL || "").trim().toLowerCase();
    const ssl =
      sslMode === "false"
        ? false
        : sslMode === "true" || !isLocal
        ? { rejectUnauthorized: false }
        : false;

    poolSingleton = new Pool({
      connectionString,
      ssl,
      max: 10,
    });
  }
  return poolSingleton;
}

async function ensureSchema(pool: Pool): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      for (const stmt of SCHEMA_STATEMENTS) {
        await pool.query(stmt);
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

async function syncAllInTx(
  client: PoolClient,
  db: WeddingDatabase
): Promise<void> {
  const workspaceEntries: Array<[string, CoupleWorkspaceData]> = Object.entries(
    db.workspaces || {}
  );
  if (workspaceEntries.length === 0 && db.wedding?.coupleCode) {
    workspaceEntries.push([
      db.wedding.coupleCode,
      {
        wedding: db.wedding,
        budgets: db.budgets || [],
        vendors: db.vendors || [],
        rundown: db.rundown || [],
        guests: db.guests || [],
        seserahan: db.seserahan || [],
        kuaChecklist: db.kuaChecklist || [],
        gifts: db.gifts || { bankAccounts: [], qrisImageUrl: "", wishlist: [] },
      },
    ]);
  }

  const activeCodes = workspaceEntries.map(([code]) => code);
  if (activeCodes.length > 0) {
    await client.query(
      `delete from public.workspaces where not (couple_code = any($1::text[]))`,
      [activeCodes]
    );
  } else {
    await client.query(`delete from public.workspaces`);
  }

  for (const [code, ws] of workspaceEntries) {
    const w = ws.wedding;
    await client.query(
      `insert into public.workspaces (
        couple_code, groom_name, groom_parents, bride_name, bride_parents,
        theme, savings_target, savings_current, qris_image_url,
        invitation_config, events, bank_accounts, updated_at
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,now())
      on conflict (couple_code) do update set
        groom_name = excluded.groom_name,
        groom_parents = excluded.groom_parents,
        bride_name = excluded.bride_name,
        bride_parents = excluded.bride_parents,
        theme = excluded.theme,
        savings_target = excluded.savings_target,
        savings_current = excluded.savings_current,
        qris_image_url = excluded.qris_image_url,
        invitation_config = excluded.invitation_config,
        events = excluded.events,
        bank_accounts = excluded.bank_accounts,
        updated_at = now()`,
      [
        code,
        w.groomName,
        w.groomParents,
        w.brideName,
        w.brideParents,
        w.theme,
        Math.round(w.savingsTarget || 0),
        Math.round(w.savingsCurrent || 0),
        ws.gifts?.qrisImageUrl || "",
        JSON.stringify(w.invitationConfig || {}),
        JSON.stringify(w.events || []),
        JSON.stringify(ws.gifts?.bankAccounts || []),
      ]
    );

    const replaceChild = async (table: string, ids: string[]) => {
      if (ids.length > 0) {
        await client.query(
          `delete from public.${table} where couple_code = $1 and not (id = any($2::text[]))`,
          [code, ids]
        );
      } else {
        await client.query(`delete from public.${table} where couple_code = $1`, [
          code,
        ]);
      }
    };

    const photos = w.preweddingPhotos || [];
    await replaceChild(
      "prewedding_photos",
      photos.map((p) => p.id)
    );
    for (let i = 0; i < photos.length; i++) {
      const p = photos[i];
      await client.query(
        `insert into public.prewedding_photos (id, couple_code, url, caption, is_cover, uploaded_at, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           url = excluded.url,
           caption = excluded.caption,
           is_cover = excluded.is_cover,
           uploaded_at = excluded.uploaded_at,
           sort_order = excluded.sort_order`,
        [
          p.id,
          code,
          p.url,
          p.caption ?? null,
          Boolean(p.isCover),
          p.uploadedAt || new Date().toISOString(),
          i,
        ]
      );
    }

    const budgets = ws.budgets || [];
    await replaceChild(
      "budgets",
      budgets.map((b) => b.id)
    );
    for (let i = 0; i < budgets.length; i++) {
      const b = budgets[i];
      await client.query(
        `insert into public.budgets (id, couple_code, category, title, total_cost, dp_paid, status, funding_source, due_date, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           category = excluded.category,
           title = excluded.title,
           total_cost = excluded.total_cost,
           dp_paid = excluded.dp_paid,
           status = excluded.status,
           funding_source = excluded.funding_source,
           due_date = excluded.due_date,
           sort_order = excluded.sort_order`,
        [
          b.id,
          code,
          b.category,
          b.title,
          Math.round(b.totalCost || 0),
          Math.round(b.dpPaid || 0),
          b.status,
          b.fundingSource,
          b.dueDate,
          i,
        ]
      );
    }

    const vendors = ws.vendors || [];
    await replaceChild(
      "vendors",
      vendors.map((v) => v.id)
    );
    for (let i = 0; i < vendors.length; i++) {
      const v = vendors[i];
      await client.query(
        `insert into public.vendors (id, couple_code, category, name, phone, portfolio_url, price_quote, status, notes, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           category = excluded.category,
           name = excluded.name,
           phone = excluded.phone,
           portfolio_url = excluded.portfolio_url,
           price_quote = excluded.price_quote,
           status = excluded.status,
           notes = excluded.notes,
           sort_order = excluded.sort_order`,
        [
          v.id,
          code,
          v.category,
          v.name,
          v.phone,
          v.portfolioUrl,
          Math.round(v.priceQuote || 0),
          v.status,
          v.notes,
          i,
        ]
      );
    }

    const rundowns = ws.rundown || [];
    await replaceChild(
      "rundowns",
      rundowns.map((r) => r.id)
    );
    for (let i = 0; i < rundowns.length; i++) {
      const r = rundowns[i];
      await client.query(
        `insert into public.rundowns (id, couple_code, time, activity, pic, emergency_contact, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           time = excluded.time,
           activity = excluded.activity,
           pic = excluded.pic,
           emergency_contact = excluded.emergency_contact,
           sort_order = excluded.sort_order`,
        [r.id, code, r.time, r.activity, r.pic, r.emergencyContact, i]
      );
    }

    const guests = ws.guests || [];
    await replaceChild(
      "guests",
      guests.map((g) => g.id)
    );
    for (let i = 0; i < guests.length; i++) {
      const g = guests[i];
      await client.query(
        `insert into public.guests (id, couple_code, name, category, pax, checked_in, checked_in_at, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           name = excluded.name,
           category = excluded.category,
           pax = excluded.pax,
           checked_in = excluded.checked_in,
           checked_in_at = excluded.checked_in_at,
           sort_order = excluded.sort_order`,
        [
          g.id,
          code,
          g.name,
          g.category,
          Math.round(g.pax || 1),
          Boolean(g.checkedIn),
          g.checkedInAt,
          i,
        ]
      );
    }

    const seserahan = ws.seserahan || [];
    await replaceChild(
      "seserahan",
      seserahan.map((s) => s.id)
    );
    for (let i = 0; i < seserahan.length; i++) {
      const s = seserahan[i];
      await client.query(
        `insert into public.seserahan (id, couple_code, item, category, status, carrier, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           item = excluded.item,
           category = excluded.category,
           status = excluded.status,
           carrier = excluded.carrier,
           sort_order = excluded.sort_order`,
        [s.id, code, s.item, s.category, s.status, s.carrier, i]
      );
    }

    const kua = ws.kuaChecklist || [];
    await replaceChild(
      "kua_checklist",
      kua.map((k) => k.id)
    );
    for (let i = 0; i < kua.length; i++) {
      const k = kua[i];
      await client.query(
        `insert into public.kua_checklist (id, couple_code, title, completed, notes, sort_order)
         values ($1,$2,$3,$4,$5,$6)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           title = excluded.title,
           completed = excluded.completed,
           notes = excluded.notes,
           sort_order = excluded.sort_order`,
        [k.id, code, k.title, Boolean(k.completed), k.notes ?? null, i]
      );
    }

    const wishlist = ws.gifts?.wishlist || [];
    await replaceChild(
      "wishlist",
      wishlist.map((wl) => wl.id)
    );
    for (let i = 0; i < wishlist.length; i++) {
      const wl = wishlist[i];
      await client.query(
        `insert into public.wishlist (id, couple_code, item, notes, claimed, claimed_by, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set
           couple_code = excluded.couple_code,
           item = excluded.item,
           notes = excluded.notes,
           claimed = excluded.claimed,
           claimed_by = excluded.claimed_by,
           sort_order = excluded.sort_order`,
        [
          wl.id,
          code,
          wl.item,
          wl.notes,
          Boolean(wl.claimed),
          wl.claimedBy,
          i,
        ]
      );
    }
  }

  const users = db.users || [];
  const userIds = users.map((u) => u.id);
  if (userIds.length > 0) {
    await client.query(
      `delete from public.users where not (id = any($1::text[]))`,
      [userIds]
    );
  } else {
    await client.query(`delete from public.users`);
  }
  for (const u of users) {
    await client.query(
      `insert into public.users (id, name, email, password_hash, salt, couple_code, role, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (id) do update set
         name = excluded.name,
         email = excluded.email,
         password_hash = excluded.password_hash,
         salt = excluded.salt,
         couple_code = excluded.couple_code,
         role = excluded.role,
         created_at = excluded.created_at`,
      [
        u.id,
        u.name,
        u.email,
        u.passwordHash,
        u.salt,
        u.coupleCode,
        u.role,
        u.createdAt || new Date().toISOString(),
      ]
    );
  }

  const logs = (db.activityLogs || []).slice(0, 250);
  const logIds = logs.map((l) => l.id);
  if (logIds.length > 0) {
    await client.query(
      `delete from public.activity_logs where not (id = any($1::text[]))`,
      [logIds]
    );
  } else {
    await client.query(`delete from public.activity_logs`);
  }
  for (const l of logs) {
    await client.query(
      `insert into public.activity_logs (id, timestamp, actor_name, couple_code, module, action, summary)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (id) do nothing`,
      [
        l.id,
        l.timestamp || new Date().toISOString(),
        l.actorName,
        l.coupleCode,
        l.module,
        l.action,
        l.summary,
      ]
    );
  }
}

export async function pgWriteDatabase(db: WeddingDatabase): Promise<void> {
  const pool = getPool();
  await ensureSchema(pool);
  const client = await pool.connect();
  try {
    await client.query("begin");
    await syncAllInTx(client, db);
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

export async function pgReadDatabase(
  seedData: WeddingDatabase
): Promise<Partial<WeddingDatabase>> {
  const pool = getPool();
  await ensureSchema(pool);

  const wsRes = await pool.query(`select * from public.workspaces`);
  if (wsRes.rows.length === 0) {
    await pgWriteDatabase(seedData);
    return seedData;
  }

  const [
    usersRes,
    photosRes,
    budgetsRes,
    vendorsRes,
    rundownsRes,
    guestsRes,
    seserahanRes,
    kuaRes,
    wishlistRes,
    logsRes,
  ] = await Promise.all([
    pool.query(`select * from public.users order by created_at asc`),
    pool.query(
      `select * from public.prewedding_photos order by sort_order asc`
    ),
    pool.query(`select * from public.budgets order by sort_order asc`),
    pool.query(`select * from public.vendors order by sort_order asc`),
    pool.query(`select * from public.rundowns order by sort_order asc`),
    pool.query(`select * from public.guests order by sort_order asc`),
    pool.query(`select * from public.seserahan order by sort_order asc`),
    pool.query(`select * from public.kua_checklist order by sort_order asc`),
    pool.query(`select * from public.wishlist order by sort_order asc`),
    pool.query(
      `select * from public.activity_logs order by timestamp desc limit 250`
    ),
  ]);

  const groupByCode = <T,>(
    rows: Array<{ couple_code: string }>,
    mapFn: (row: Record<string, unknown>) => T
  ): Record<string, T[]> => {
    const out: Record<string, T[]> = {};
    for (const row of rows as Array<Record<string, unknown>>) {
      const code = String(row.couple_code);
      if (!out[code]) out[code] = [];
      out[code].push(mapFn(row));
    }
    return out;
  };

  const photosByCode = groupByCode<PreweddingPhoto>(photosRes.rows, (r) => ({
    id: String(r.id),
    url: String(r.url),
    caption: r.caption ? String(r.caption) : undefined,
    isCover: Boolean(r.is_cover),
    uploadedAt:
      r.uploaded_at instanceof Date
        ? r.uploaded_at.toISOString()
        : String(r.uploaded_at),
  }));

  const budgetsByCode = groupByCode<BudgetItem>(budgetsRes.rows, (r) => ({
    id: String(r.id),
    category: String(r.category),
    title: String(r.title),
    totalCost: Number(r.total_cost),
    dpPaid: Number(r.dp_paid),
    status: r.status as BudgetItem["status"],
    fundingSource: r.funding_source as BudgetItem["fundingSource"],
    dueDate: String(r.due_date),
  }));

  const vendorsByCode = groupByCode<VendorItem>(vendorsRes.rows, (r) => ({
    id: String(r.id),
    category: String(r.category),
    name: String(r.name),
    phone: String(r.phone),
    portfolioUrl: String(r.portfolio_url),
    priceQuote: Number(r.price_quote),
    status: r.status as VendorItem["status"],
    notes: String(r.notes),
  }));

  const rundownsByCode = groupByCode<RundownItem>(rundownsRes.rows, (r) => ({
    id: String(r.id),
    time: String(r.time),
    activity: String(r.activity),
    pic: String(r.pic),
    emergencyContact: String(r.emergency_contact),
  }));

  const guestsByCode = groupByCode<GuestItem>(guestsRes.rows, (r) => ({
    id: String(r.id),
    name: String(r.name),
    category: r.category as GuestItem["category"],
    pax: Number(r.pax),
    checkedIn: Boolean(r.checked_in),
    checkedInAt: r.checked_in_at ? String(r.checked_in_at) : null,
  }));

  const seserahanByCode = groupByCode<SeserahanItem>(seserahanRes.rows, (r) => ({
    id: String(r.id),
    item: String(r.item),
    category: r.category as SeserahanItem["category"],
    status: r.status as SeserahanItem["status"],
    carrier: String(r.carrier),
  }));

  const kuaByCode = groupByCode<KuaChecklistItem>(kuaRes.rows, (r) => ({
    id: String(r.id),
    title: String(r.title),
    completed: Boolean(r.completed),
    notes: r.notes ? String(r.notes) : undefined,
  }));

  const wishlistByCode = groupByCode<WishlistItem>(wishlistRes.rows, (r) => ({
    id: String(r.id),
    item: String(r.item),
    notes: String(r.notes),
    claimed: Boolean(r.claimed),
    claimedBy: String(r.claimed_by),
  }));

  const workspaces: Record<string, CoupleWorkspaceData> = {};
  for (const r of wsRes.rows as Array<Record<string, unknown>>) {
    const code = String(r.couple_code);
    workspaces[code] = {
      wedding: {
        coupleCode: code,
        groomName: String(r.groom_name),
        groomParents: String(r.groom_parents),
        brideName: String(r.bride_name),
        brideParents: String(r.bride_parents),
        theme: r.theme as InvitationTheme,
        savingsTarget: Number(r.savings_target),
        savingsCurrent: Number(r.savings_current),
        events: (Array.isArray(r.events) ? r.events : []) as WeddingEvent[],
        invitationConfig: (r.invitation_config || {}) as InvitationConfig,
        preweddingPhotos: photosByCode[code] || [],
      },
      budgets: budgetsByCode[code] || [],
      vendors: vendorsByCode[code] || [],
      rundown: rundownsByCode[code] || [],
      guests: guestsByCode[code] || [],
      seserahan: seserahanByCode[code] || [],
      kuaChecklist: kuaByCode[code] || [],
      gifts: {
        bankAccounts: (Array.isArray(r.bank_accounts)
          ? r.bank_accounts
          : []) as BankAccount[],
        qrisImageUrl: String(r.qris_image_url || ""),
        wishlist: wishlistByCode[code] || [],
      },
    };
  }

  const users: UserAccount[] = usersRes.rows.map(
    (r: Record<string, unknown>) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      passwordHash: String(r.password_hash),
      salt: String(r.salt),
      coupleCode: String(r.couple_code),
      role: r.role as UserRole,
      createdAt:
        r.created_at instanceof Date
          ? r.created_at.toISOString()
          : String(r.created_at),
    })
  );

  const activityLogs: ActivityLogEntry[] = logsRes.rows.map(
    (r: Record<string, unknown>) => ({
      id: String(r.id),
      timestamp:
        r.timestamp instanceof Date
          ? r.timestamp.toISOString()
          : String(r.timestamp),
      actorName: String(r.actor_name),
      coupleCode: String(r.couple_code),
      module: r.module as ActivityLogEntry["module"],
      action: r.action as ActivityLogEntry["action"],
      summary: String(r.summary),
    })
  );

  const firstWs = Object.values(workspaces)[0];
  return {
    users,
    workspaces,
    wedding: firstWs?.wedding,
    budgets: firstWs?.budgets || [],
    vendors: firstWs?.vendors || [],
    rundown: firstWs?.rundown || [],
    guests: firstWs?.guests || [],
    seserahan: firstWs?.seserahan || [],
    kuaChecklist: firstWs?.kuaChecklist || [],
    gifts: firstWs?.gifts || {
      bankAccounts: [],
      qrisImageUrl: "",
      wishlist: [],
    },
    activityLogs,
  };
}
