export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
  table: string;
  bucket: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  return {
    url,
    serviceRoleKey,
    table: (process.env.SUPABASE_STATE_TABLE || "nikahyuk_state").trim(),
    bucket: (process.env.SUPABASE_STORAGE_BUCKET || "nikahyuk-uploads").trim(),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

function buildHeaders(cfg: SupabaseConfig, extra?: Record<string, string>) {
  return {
    apikey: cfg.serviceRoleKey,
    Authorization: `Bearer ${cfg.serviceRoleKey}`,
    ...extra,
  };
}

export async function supabaseReadState<T>(
  stateKey = "default"
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(
    cfg.table
  )}?id=eq.${encodeURIComponent(stateKey)}&select=data`;

  const res = await fetch(endpoint, {
    method: "GET",
    headers: buildHeaders(cfg, { Accept: "application/json" }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase read failed (${res.status}): ${body}`);
  }

  const rows = (await res.json()) as Array<{ data: T }>;
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }
  return rows[0].data ?? null;
}

export async function supabaseWriteState<T>(
  data: T,
  stateKey = "default"
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg) return;

  const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(
    cfg.table
  )}?on_conflict=id`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: buildHeaders(cfg, {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    }),
    body: JSON.stringify({
      id: stateKey,
      data,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase write failed (${res.status}): ${body}`);
  }
}

export async function supabaseUploadFile(
  filename: string,
  bytes: Uint8Array,
  contentType: string
): Promise<string> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error("Supabase is not configured");
  }

  const safeObjectPath = filename.replace(/^\/+/, "");
  const uploadEndpoint = `${cfg.url}/storage/v1/object/${encodeURIComponent(
    cfg.bucket
  )}/${safeObjectPath}`;

  const res = await fetch(uploadEndpoint, {
    method: "POST",
    headers: buildHeaders(cfg, {
      "Content-Type": contentType || "application/octet-stream",
      "x-upsert": "true",
    }),
    body: Buffer.from(bytes),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase upload failed (${res.status}): ${body}`);
  }

  return `${cfg.url}/storage/v1/object/public/${encodeURIComponent(
    cfg.bucket
  )}/${safeObjectPath}`;
}
