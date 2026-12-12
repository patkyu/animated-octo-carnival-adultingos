import { describe, expect, it } from 'vitest';
import { BILL_CATEGORIES, BILL_PROVIDERS, SUBSCRIPTION_CATEGORIES, billProviders, categoryMeta, orgMonogram } from '../catalog';

describe('bill providers', () => {
  it('lists common Philippine billers for utilities', () => {
    expect(billProviders('electricity').map((p) => p.name)).toContain('Meralco');
    expect(billProviders('water').map((p) => p.name)).toEqual(expect.arrayContaining(['Maynilad', 'Manila Water']));
    expect(billProviders('rent')).toEqual([]);
  });
  it('only uses real categories, unique names and 1–4 character monograms', () => {
    const keys = new Set(BILL_CATEGORIES.map((c) => c.key as string));
    for (const [cat, list] of Object.entries(BILL_PROVIDERS)) {
      expect(keys.has(cat)).toBe(true);
      const names = list!.map((p) => p.name);
      expect(new Set(names).size).toBe(names.length);
      for (const p of list!) expect(p.short).toMatch(/^.{1,4}$/);
    }
  });
});

describe('category meta', () => {
  it('gives every category an icon and falls back to Other', () => {
    for (const c of [...BILL_CATEGORIES, ...SUBSCRIPTION_CATEGORIES]) expect(c.icon).toBeTruthy();
    expect(categoryMeta(BILL_CATEGORIES, 'water').icon).toBe('water');
    expect(categoryMeta(BILL_CATEGORIES, 'nope').label).toBe('Other');
  });
});

describe('orgMonogram', () => {
  it('knows the main agencies', () => {
    expect(orgMonogram('Social Security System (SSS)')).toMatchObject({ short: 'SSS', known: true });
    expect(orgMonogram('Philippine Health Insurance Corporation (PhilHealth)').short).toBe('PHIC');
    expect(orgMonogram('Philippine Statistics Authority (PSA) — PhilSys').short).toBe('PSA');
    expect(orgMonogram('Home Development Mutual Fund (Pag-IBIG Fund)').short).toBe('HDMF');
    expect(orgMonogram('Your barangay hall').short).toBe('BRGY');
  });
  it('derives a stable monogram for anything else', () => {
    expect(orgMonogram('Employer')).toMatchObject({ short: 'EM', known: false });
    expect(orgMonogram('Batangas Electric Cooperative').short).toBe('BEC');
    expect(orgMonogram('Acme (ACM)').short).toBe('ACM');
    expect(orgMonogram('x').tone).toBe(orgMonogram('x').tone);
    expect(orgMonogram('').short).toBe('?');
  });
});
