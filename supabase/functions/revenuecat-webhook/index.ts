/**
 * POST /functions/v1/revenuecat-webhook   (called by RevenueCat, not the app)
 * Header: Authorization: <REVENUECAT_WEBHOOK_AUTH>  (the value set in RevenueCat → Integrations → Webhooks)
 *
 * Keeps public.entitlements in step with AdultingOS Plus purchases. The app logs
 * in to RevenueCat with the Supabase user id, so event.app_user_id is our user.
 *
 * Source of truth: when REVENUECAT_SECRET_KEY is set, every event triggers a
 * fresh read of the subscriber from the RevenueCat REST API (recommended by
 * RevenueCat; robust to out-of-order or missed events). Without it, the state
 * is derived from the event itself.
 */
import { logEvent } from '../_shared/http.ts';
import { serviceClient } from '../_shared/supabase.ts';

const ENTITLEMENT = Deno.env.get('REVENUECAT_ENTITLEMENT_ID') ?? 'plus';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Constant-time compare so the shared secret cannot be guessed byte by byte. */
function safeEqual(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

interface RcEvent {
  id?: string;
  type?: string;
  app_user_id?: string;
  original_app_user_id?: string;
  aliases?: string[];
  entitlement_ids?: string[] | null;
  product_id?: string;
  store?: string;
  environment?: 'PRODUCTION' | 'SANDBOX';
  expiration_at_ms?: number | null;
  event_timestamp_ms?: number;
  transferred_from?: string[];
  transferred_to?: string[];
}

interface State { active: boolean; expiresAt: string | null; productId: string | null; store: string | null; environment: string | null }

/** Reads the subscriber's current Plus state from RevenueCat. */
async function fetchState(appUserId: string, secret: string): Promise<State | null> {
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`revenuecat_${res.status}`);
  const body = await res.json();
  const sub = body?.subscriber ?? {};
  const ent = sub.entitlements?.[ENTITLEMENT];
  if (!ent) return { active: false, expiresAt: null, productId: null, store: null, environment: null };
  const expiresAt: string | null = ent.expires_date ?? null;
  const productId: string | null = ent.product_identifier ?? null;
  const detail = productId ? (sub.subscriptions?.[productId] ?? sub.non_subscriptions?.[productId]?.[0]) : null;
  return {
    active: expiresAt === null || Date.parse(expiresAt) > Date.now(),
    expiresAt,
    productId,
    store: detail?.store ?? null,
    environment: detail?.is_sandbox === true ? 'SANDBOX' : detail ? 'PRODUCTION' : null,
  };
}

/** Fallback when no REST key is configured: derive the state from the event. */
function stateFromEvent(e: RcEvent): State | null {
  if (!(e.entitlement_ids ?? []).includes(ENTITLEMENT)) return null;
  const expiresAt = e.expiration_at_ms ? new Date(e.expiration_at_ms).toISOString() : null;
  const ended = e.type === 'EXPIRATION';
  return {
    active: !ended && (expiresAt === null || Date.parse(expiresAt) > Date.now()),
    expiresAt,
    productId: e.product_id ?? null,
    store: e.store ?? null,
    environment: e.environment ?? null,
  };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'method_not_allowed' });
  const expected = Deno.env.get('REVENUECAT_WEBHOOK_AUTH') ?? '';
  if (!expected || !safeEqual(req.headers.get('Authorization') ?? '', expected)) return reply(401, { error: 'unauthorized' });

  let e: RcEvent;
  try {
    e = (await req.json())?.event ?? {};
  } catch {
    return reply(400, { error: 'invalid_json' });
  }
  if (!e.id || !e.type) return reply(400, { error: 'invalid_event' });
  if (e.type === 'TEST') return reply(200, { ok: true, test: true });

  const admin = serviceClient();
  const secret = Deno.env.get('REVENUECAT_SECRET_KEY') ?? '';
  const users = [...new Set([e.app_user_id, e.original_app_user_id, ...(e.aliases ?? []), ...(e.transferred_from ?? []), ...(e.transferred_to ?? [])]
    .filter((u): u is string => !!u && UUID.test(u)))];

  const known: string[] = [];
  for (const uid of users) {
    const { data: exists } = await admin.from('profiles').select('id').eq('id', uid).maybeSingle();
    if (!exists) continue; // not (or no longer) one of our accounts
    known.push(uid);
    let state: State | null;
    try {
      state = secret ? await fetchState(uid, secret) : (uid === e.app_user_id ? stateFromEvent(e) : null);
    } catch (err) {
      logEvent('billing.fetch_failed', { type: e.type, reason: String((err as Error).message) });
      return reply(502, { error: 'upstream' }); // RevenueCat retries later
    }
    if (!state) continue;
    const { error } = await admin.from('entitlements').upsert({
      user_id: uid, entitlement: ENTITLEMENT, active: state.active, expires_at: state.expiresAt,
      product_id: state.productId, store: state.store, environment: state.environment,
      last_event_type: e.type, last_event_at: e.event_timestamp_ms ? new Date(e.event_timestamp_ms).toISOString() : new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (error) {
      logEvent('billing.store_failed', { type: e.type });
      return reply(500, { error: 'storage' });
    }
  }

  await admin.from('billing_events').upsert({ id: e.id, user_id: known.find((u) => u === e.app_user_id) ?? null, event_type: e.type }, { ignoreDuplicates: true });
  logEvent('billing.event', { type: e.type, users: known.length, env: e.environment ?? null });
  return reply(200, { ok: true });
});
