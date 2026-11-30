/**
 * AdultingOS Plus — optional paid upgrade through Google Play Billing, via RevenueCat.
 *
 * - Everything that existed before Plus stays free. Plus adds: more Ask Adu
 *   questions, Money Insights and extra accent colours.
 * - The app logs in to RevenueCat with the Supabase user id, so the server
 *   (revenuecat-webhook → public.entitlements) knows who has Plus. The server,
 *   not this file, enforces the Ask Adu allowance.
 * - Demo/web builds use a simulated store so the paywall can be previewed and
 *   tested without real payments.
 */
import { Linking, Platform } from 'react-native';
import { create } from 'zustand';
import { IS_DEMO, REVENUECAT_ANDROID_KEY, isEnabled } from '@/config/env';
import { supabase } from '@/sync/supabase';
import { kvGet, kvSet } from '@/db/database';

export const PLUS_ENTITLEMENT = 'plus';
/** Must match the server's AI_FREE_MONTHLY_LIMIT / AI_DAILY_MESSAGE_LIMIT. */
export const FREE_ASK_ADU_PER_MONTH = 10;
export const PLUS_ASK_ADU_PER_DAY = 30;

export type PlanKind = 'monthly' | 'annual' | 'lifetime';
export interface PlusPlan {
  kind: PlanKind;
  /** Store-formatted price, e.g. "₱79.00". */
  price: string;
  priceAmount: number;
  currency: string;
  /** e.g. "7-day free trial", from the store offer, when one exists. */
  trial: string | null;
  /** Opaque SDK package; undefined in the simulated store. */
  pkg?: unknown;
}

interface PlusState {
  /** False when this build cannot sell Plus (no key, not Android, flag off). */
  available: boolean;
  ready: boolean;
  isPlus: boolean;
  /** null + isPlus = lifetime. */
  expiresAt: string | null;
  willRenew: boolean;
  productId: string | null;
  set: (p: Partial<PlusState>) => void;
}

export const usePlusStore = create<PlusState>((set) => ({
  available: false, ready: false, isPlus: false, expiresAt: null, willRenew: false, productId: null, set: (p) => set(p),
}));

export const useIsPlus = () => usePlusStore((s) => s.isPlus);

const SIMULATED = IS_DEMO || Platform.OS === 'web';

type SDK = typeof import('react-native-purchases').default;
let sdk: SDK | null = null;
let configured = false;
let loggedInAs: string | null = null;

function loadSdk(): SDK | null {
  if (sdk) return sdk;
  // Lazy: keeps the native module out of web/demo bundles' startup path.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  sdk = (require('react-native-purchases') as typeof import('react-native-purchases')).default;
  return sdk;
}

interface CustomerInfoLike {
  entitlements: { active: Record<string, { expirationDate: string | null; willRenew: boolean; productIdentifier: string }> };
}

function apply(info: CustomerInfoLike) {
  const e = info.entitlements.active[PLUS_ENTITLEMENT];
  usePlusStore.getState().set({
    isPlus: !!e, expiresAt: e?.expirationDate ?? null, willRenew: !!e?.willRenew, productId: e?.productIdentifier ?? null, ready: true,
  });
}

/** Called once at startup and whenever the signed-in user changes. Never throws. */
export async function initPlus(userId: string | null): Promise<void> {
  const store = usePlusStore.getState();
  if (!isEnabled('premium')) return store.set({ available: false, ready: true, isPlus: false });
  if (SIMULATED) {
    // Simulated store (demo/web preview): remember the fake purchase on this device.
    const sim = await kvGet<Partial<PlusState> | null>('simulated_plus', null).catch(() => null);
    return store.set({ available: true, ready: true, ...(sim ?? {}) });
  }
  if (Platform.OS !== 'android' || !REVENUECAT_ANDROID_KEY) return store.set({ available: false, ready: true });
  try {
    const P = loadSdk()!;
    if (!configured) {
      P.configure({ apiKey: REVENUECAT_ANDROID_KEY, appUserID: userId ?? undefined });
      P.addCustomerInfoUpdateListener((info) => apply(info as unknown as CustomerInfoLike));
      configured = true;
      loggedInAs = userId;
    } else if (userId && userId !== loggedInAs) {
      // An anonymous RevenueCat purchase is carried over to the account.
      await P.logIn(userId);
      loggedInAs = userId;
    }
    store.set({ available: true });
    apply((await P.getCustomerInfo()) as unknown as CustomerInfoLike);
  } catch {
    // Offline or store unavailable: keep the last known state (the SDK caches it).
    store.set({ available: true, ready: true });
  }
}

const SIM_PLANS: PlusPlan[] = [
  { kind: 'monthly', price: '₱79.00', priceAmount: 79, currency: 'PHP', trial: '7-day free trial' },
  { kind: 'annual', price: '₱699.00', priceAmount: 699, currency: 'PHP', trial: '7-day free trial' },
  { kind: 'lifetime', price: '₱1,499.00', priceAmount: 1499, currency: 'PHP', trial: null },
];

function trialLabel(product: { introPrice?: { price: number; periodNumberOfUnits: number; periodUnit: string } | null }): string | null {
  const ip = product.introPrice;
  if (!ip || ip.price !== 0) return null;
  const unit = ip.periodUnit.toLowerCase().replace(/s$/, '');
  return `${ip.periodNumberOfUnits}-${unit} free trial`;
}

/** The plans from the current RevenueCat offering, in display order. */
export async function getPlusPlans(): Promise<PlusPlan[]> {
  if (SIMULATED) return SIM_PLANS;
  const P = loadSdk()!;
  const offering = (await P.getOfferings()).current;
  if (!offering) return [];
  const pick: [PlanKind, typeof offering.monthly][] = [['monthly', offering.monthly], ['annual', offering.annual], ['lifetime', offering.lifetime]];
  return pick.filter(([, p]) => !!p).map(([kind, p]) => ({
    kind,
    price: p!.product.priceString,
    priceAmount: p!.product.price,
    currency: p!.product.currencyCode,
    trial: trialLabel(p!.product as never),
    pkg: p,
  }));
}

export type PurchaseOutcome = 'purchased' | 'cancelled';

export async function buyPlus(plan: PlusPlan): Promise<PurchaseOutcome> {
  if (SIMULATED) {
    const sim = { isPlus: true, expiresAt: plan.kind === 'lifetime' ? null : new Date(Date.now() + (plan.kind === 'annual' ? 365 : 30) * 864e5).toISOString(), willRenew: plan.kind !== 'lifetime', productId: `plus_${plan.kind}` };
    usePlusStore.getState().set(sim);
    await kvSet('simulated_plus', sim).catch(() => undefined);
    return 'purchased';
  }
  const P = loadSdk()!;
  try {
    const res = await P.purchasePackage(plan.pkg as never);
    apply(res.customerInfo as unknown as CustomerInfoLike);
    await refreshServerAllowance();
    return 'purchased';
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return 'cancelled';
    throw new Error(purchaseErrorMessage(e));
  }
}

/** Restores purchases made with the same Google account (e.g. after reinstalling). */
export async function restorePlus(): Promise<boolean> {
  if (SIMULATED) return usePlusStore.getState().isPlus;
  const P = loadSdk()!;
  apply((await P.restorePurchases()) as unknown as CustomerInfoLike);
  await refreshServerAllowance();
  return usePlusStore.getState().isPlus;
}

/** Opens Google Play's subscription page (cancel, change plan, payment method). */
export async function manageSubscription(): Promise<void> {
  if (SIMULATED) return;
  try {
    await loadSdk()!.showManageSubscriptions();
  } catch {
    await Linking.openURL('https://play.google.com/store/account/subscriptions');
  }
}

function purchaseErrorMessage(e: unknown): string {
  const code = String((e as { code?: string | number }).code ?? '');
  if (code === '2' || /STORE_PROBLEM/i.test(code)) return 'Google Play had a problem. Please try again in a moment.';
  if (code === '3' || /PURCHASE_NOT_ALLOWED/i.test(code)) return 'Purchases are not allowed on this device or Google account.';
  if (code === '6' || /PRODUCT_ALREADY_PURCHASED/i.test(code)) return 'You already have Plus. Tap "Restore purchases".';
  if (code === '10' || /NETWORK/i.test(code)) return "You're offline. Connect to the internet and try again.";
  if (code === '20' || /PAYMENT_PENDING/i.test(code)) return 'Your payment is pending. Plus unlocks as soon as Google Play confirms it.';
  return 'The purchase did not go through. You were not charged.';
}

/* ----------------------------- Ask Adu allowance ----------------------------- */

export interface AiAllowance { plan: 'free' | 'plus'; used: number; limit: number; period: 'month' | 'day' }

interface AllowanceState { allowance: AiAllowance | null; set: (a: AiAllowance | null) => void }
export const useAllowanceStore = create<AllowanceState>((set) => ({ allowance: null, set: (allowance) => set({ allowance }) }));

/** Reads "x of y questions used" from the server (which enforces it). */
export async function refreshServerAllowance(): Promise<AiAllowance | null> {
  const sb = supabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb.rpc('my_ai_allowance');
    if (error || !data) return null;
    const d = data as { plan: 'free' | 'plus'; used: number; period: 'month' | 'day' };
    const a: AiAllowance = { ...d, limit: d.plan === 'plus' ? PLUS_ASK_ADU_PER_DAY : FREE_ASK_ADU_PER_MONTH };
    useAllowanceStore.getState().set(a);
    return a;
  } catch {
    return null;
  }
}
