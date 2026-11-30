/**
 * Money Insights (AdultingOS Plus): what recurring bills and subscriptions cost,
 * by category and over the next 12 months. Read-only, computed on the device
 * from data the person entered. PHP only — other currencies are counted and
 * listed as excluded, never converted.
 */
import {
  BILL_CATEGORIES, SUBSCRIPTION_CATEGORIES, addDays, annualEquivalent, expandOccurrences, labelFor, monthKey, monthlyEquivalent, todayInZone,
  type LocalDate, type MinorUnits, type RecurrenceRule,
} from '@adultingos/shared';
import { listBills, listSubscriptions, type Bill, type Subscription } from '@/db/finance';
import { getProfile } from '@/db/settings';

export interface InsightItem {
  kind: 'bill' | 'subscription';
  title: string;
  category: string;
  /** Amount per due date, in centavos. */
  amountMinor: MinorUnits;
  rule: RecurrenceRule | null;
  /** Next due date, if known. */
  nextDue: LocalDate | null;
}

export interface Insights {
  monthlyMinor: MinorUnits;
  yearlyMinor: MinorUnits;
  billsMonthlyMinor: MinorUnits;
  subscriptionsMonthlyMinor: MinorUnits;
  byCategory: { key: string; label: string; kind: 'bill' | 'subscription'; monthlyMinor: MinorUnits; share: number }[];
  top: { title: string; kind: 'bill' | 'subscription'; monthlyMinor: MinorUnits }[];
  /** Next 12 calendar months, starting with the current one. */
  outlook: { month: string; totalMinor: MinorUnits }[];
  /** Items left out: non-PHP or no fixed amount. */
  excluded: { otherCurrency: number; variableAmount: number };
  itemCount: number;
}

export function computeInsights(items: InsightItem[], today: LocalDate, excluded = { otherCurrency: 0, variableAmount: 0 }): Insights {
  const monthOf = (i: InsightItem) => monthlyEquivalent(i.amountMinor, i.rule);
  const cats = new Map<string, { key: string; label: string; kind: 'bill' | 'subscription'; monthlyMinor: number }>();
  let bills = 0, subs = 0, yearly = 0;
  for (const i of items) {
    const m = monthOf(i);
    if (i.kind === 'bill') bills += m; else subs += m;
    yearly += annualEquivalent(i.amountMinor, i.rule);
    const id = `${i.kind}:${i.category}`;
    const label = i.kind === 'bill' ? labelFor(BILL_CATEGORIES, i.category) : `${labelFor(SUBSCRIPTION_CATEGORIES, i.category)} (subscription)`;
    const c = cats.get(id) ?? { key: id, label, kind: i.kind, monthlyMinor: 0 };
    c.monthlyMinor += m;
    cats.set(id, c);
  }
  const monthly = bills + subs;
  const byCategory = [...cats.values()].filter((c) => c.monthlyMinor > 0)
    .sort((a, b) => b.monthlyMinor - a.monthlyMinor)
    .map((c) => ({ ...c, share: monthly ? c.monthlyMinor / monthly : 0 }));

  // Outlook: actual due dates in each of the next 12 months.
  const start = `${monthKey(today)}-01` as LocalDate;
  const months: string[] = [];
  for (let k = 0, d = start; k < 12; k++) {
    months.push(monthKey(d));
    d = addDays(`${monthKey(addDays(d, 32))}-01` as LocalDate, 0);
  }
  const end = addDays(`${monthKey(addDays(`${months[11]}-01` as LocalDate, 32))}-01` as LocalDate, -1);
  const totals = new Map(months.map((m) => [m, 0]));
  for (const i of items) {
    if (!i.nextDue) continue;
    const dates = i.rule && i.rule.freq !== 'none' ? expandOccurrences(i.rule, i.nextDue, end) : [i.nextDue];
    for (const d of dates) if (d >= start && totals.has(monthKey(d))) totals.set(monthKey(d), totals.get(monthKey(d))! + i.amountMinor);
  }

  return {
    monthlyMinor: monthly,
    yearlyMinor: yearly,
    billsMonthlyMinor: bills,
    subscriptionsMonthlyMinor: subs,
    byCategory,
    top: items.map((i) => ({ title: i.title, kind: i.kind, monthlyMinor: monthOf(i) })).filter((t) => t.monthlyMinor > 0)
      .sort((a, b) => b.monthlyMinor - a.monthlyMinor).slice(0, 5),
    outlook: months.map((month) => ({ month, totalMinor: totals.get(month)! })),
    excluded,
    itemCount: items.length,
  };
}

export async function loadInsights(): Promise<Insights> {
  const [{ timezone }, bills, subs] = await Promise.all([getProfile(), listBills(), listSubscriptions()]);
  const excluded = { otherCurrency: 0, variableAmount: 0 };
  const items: InsightItem[] = [];
  const fromBill = (b: Bill) => {
    if (b.currency !== 'PHP') return void excluded.otherCurrency++;
    if (b.amountMinor === null) return void excluded.variableAmount++;
    items.push({ kind: 'bill', title: b.obligation.title, category: b.category, amountMinor: b.amountMinor, rule: b.obligation.recurrence as RecurrenceRule, nextDue: b.current?.status === 'open' ? b.current.dueDate : null });
  };
  const fromSub = (s: Subscription) => {
    if (s.status !== 'active') return;
    if (s.currency !== 'PHP') return void excluded.otherCurrency++;
    items.push({ kind: 'subscription', title: s.obligation.title, category: s.category, amountMinor: s.amountMinor, rule: s.obligation.recurrence as RecurrenceRule, nextDue: s.nextRenewal });
  };
  bills.forEach(fromBill);
  subs.forEach(fromSub);
  return computeInsights(items, todayInZone(timezone), excluded);
}
