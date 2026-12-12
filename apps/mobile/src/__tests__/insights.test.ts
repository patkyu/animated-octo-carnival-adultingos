import { describe, expect, it, vi } from 'vitest';
import { makeRule } from '@adultingos/shared';

vi.mock('@/db/finance', () => ({ listBills: vi.fn(), listSubscriptions: vi.fn() }));
vi.mock('@/db/settings', () => ({ getProfile: vi.fn() }));
const { computeInsights } = await import('@/features/insights');

describe('Money Insights', () => {
  const today = '2026-11-30';
  it('sums monthly/yearly equivalents and ranks categories', () => {
    const r = computeInsights([
      { kind: 'bill', title: 'Rent', category: 'rent', amountMinor: 1_200_000, rule: makeRule('monthly', '2026-12-10'), nextDue: '2026-12-10' },
      { kind: 'bill', title: 'Insurance', category: 'insurance', amountMinor: 1_200_000, rule: makeRule('yearly', '2027-03-01'), nextDue: '2027-03-01' },
      { kind: 'subscription', title: 'Music', category: 'music', amountMinor: 14_900, rule: makeRule('monthly', '2026-12-02'), nextDue: '2026-12-02' },
    ], today);
    expect(r.monthlyMinor).toBe(1_200_000 + 100_000 + 14_900);
    expect(r.yearlyMinor).toBe(14_400_000 + 1_200_000 + 178_800);
    expect(r.byCategory[0]!.label).toBe('Rent');
    expect(r.byCategory.reduce((s, c) => s + c.share, 0)).toBeCloseTo(1);
    expect(r.top[0]!.title).toBe('Rent');
  });
  it('builds a 12-month outlook from real due dates', () => {
    const r = computeInsights([
      { kind: 'bill', title: 'Rent', category: 'rent', amountMinor: 1_000_000, rule: makeRule('monthly', '2026-12-10'), nextDue: '2026-12-10' },
      { kind: 'bill', title: 'Insurance', category: 'insurance', amountMinor: 500_000, rule: makeRule('yearly', '2027-03-01'), nextDue: '2027-03-01' },
    ], today);
    expect(r.outlook).toHaveLength(12);
    expect(r.outlook[0]!.month).toBe('2026-11');
    expect(r.outlook[0]!.totalMinor).toBe(0);
    expect(r.outlook[1]).toEqual({ month: '2026-12', totalMinor: 1_000_000 });
    expect(r.outlook.find((m) => m.month === '2027-03')!.totalMinor).toBe(1_500_000);
    expect(r.outlook[11]!.month).toBe('2027-10');
  });
  it('handles no items', () => {
    const r = computeInsights([], today);
    expect(r.monthlyMinor).toBe(0);
    expect(r.byCategory).toEqual([]);
  });
});
