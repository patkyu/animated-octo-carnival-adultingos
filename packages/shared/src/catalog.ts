/**
 * Static catalogs: task categories, document templates, bill and subscription
 * categories. Document templates deliberately avoid asserting validity periods
 * or fees — those vary and must come from official sources. `expiry` is only a
 * form default the user can change.
 */

export type MascotId = 'adu' | 'doki' | 'piso' | 'tiki' | 'homi' | 'sunny';

export const TASK_CATEGORIES = [
  { key: 'government', label: 'Government', icon: 'landmark', mascot: 'doki' },
  { key: 'documents', label: 'Documents', icon: 'file-text', mascot: 'doki' },
  { key: 'finance', label: 'Finance', icon: 'wallet', mascot: 'piso' },
  { key: 'bills', label: 'Bills', icon: 'receipt', mascot: 'piso' },
  { key: 'work', label: 'Work', icon: 'briefcase', mascot: 'tiki' },
  { key: 'education', label: 'Education', icon: 'graduation-cap', mascot: 'tiki' },
  { key: 'household', label: 'Household', icon: 'home', mascot: 'homi' },
  { key: 'personal', label: 'Personal', icon: 'user', mascot: 'adu' },
  { key: 'wellness', label: 'Wellness', icon: 'sun', mascot: 'sunny' },
] as const satisfies ReadonlyArray<{ key: string; label: string; icon: string; mascot: MascotId }>;

export type BuiltInCategory = (typeof TASK_CATEGORIES)[number]['key'];
/** Built-in keys, or `custom:<uuid>` for a user category. */
export type CategoryKey = BuiltInCategory | `custom:${string}`;

export function categoryLabel(key: string, custom: ReadonlyArray<{ id: string; name: string }> = []): string {
  const builtIn = TASK_CATEGORIES.find((c) => c.key === key);
  if (builtIn) return builtIn.label;
  if (key.startsWith('custom:')) {
    const id = key.slice(7);
    return custom.find((c) => c.id === id)?.name ?? 'Custom';
  }
  return 'Other';
}

export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];

export type ExpiryDefault = 'usually' | 'varies' | 'no';

export interface DocumentTemplate {
  key: string;
  name: string;
  issuer: string;
  expiry: ExpiryDefault;
  /** Official website homepage. Specific procedure links belong in verified guides. */
  officialUrl?: string;
  guideSlug?: string;
}

export const DOCUMENT_TEMPLATES: readonly DocumentTemplate[] = [
  { key: 'passport', name: 'Philippine passport', issuer: 'Department of Foreign Affairs (DFA)', expiry: 'usually', officialUrl: 'https://consular.dfa.gov.ph', guideSlug: 'dfa-passport' },
  { key: 'national_id', name: 'National ID (PhilSys)', issuer: 'Philippine Statistics Authority (PSA)', expiry: 'varies', officialUrl: 'https://philsys.gov.ph', guideSlug: 'national-id' },
  { key: 'drivers_license', name: "Driver's license", issuer: 'Land Transportation Office (LTO)', expiry: 'usually', officialUrl: 'https://lto.gov.ph', guideSlug: 'lto-drivers-license' },
  { key: 'nbi_clearance', name: 'NBI clearance', issuer: 'National Bureau of Investigation (NBI)', expiry: 'usually', officialUrl: 'https://clearance.nbi.gov.ph', guideSlug: 'nbi-clearance' },
  { key: 'police_clearance', name: 'Police clearance', issuer: 'Philippine National Police (PNP)', expiry: 'usually' },
  { key: 'barangay_clearance', name: 'Barangay clearance', issuer: 'Your barangay hall', expiry: 'usually' },
  { key: 'sss', name: 'SSS records', issuer: 'Social Security System (SSS)', expiry: 'no', officialUrl: 'https://www.sss.gov.ph', guideSlug: 'sss-membership' },
  { key: 'philhealth', name: 'PhilHealth records', issuer: 'Philippine Health Insurance Corporation', expiry: 'no', officialUrl: 'https://www.philhealth.gov.ph', guideSlug: 'philhealth-membership' },
  { key: 'pagibig', name: 'Pag-IBIG records', issuer: 'Home Development Mutual Fund (Pag-IBIG Fund)', expiry: 'no', officialUrl: 'https://www.pagibigfund.gov.ph', guideSlug: 'pagibig-membership' },
  { key: 'bir_tin', name: 'BIR registration / TIN', issuer: 'Bureau of Internal Revenue (BIR)', expiry: 'no', officialUrl: 'https://www.bir.gov.ph', guideSlug: 'bir-tin' },
  { key: 'prc_id', name: 'PRC identification card', issuer: 'Professional Regulation Commission (PRC)', expiry: 'usually', officialUrl: 'https://www.prc.gov.ph' },
  { key: 'psa_docs', name: 'PSA civil registry document', issuer: 'Philippine Statistics Authority (PSA)', expiry: 'no', officialUrl: 'https://psa.gov.ph', guideSlug: 'psa-civil-registry' },
  { key: 'employment_cert', name: 'Employment certificate', issuer: 'Employer', expiry: 'no' },
  { key: 'school_credentials', name: 'School credentials', issuer: 'School or university', expiry: 'no' },
  { key: 'custom', name: 'Custom document', issuer: '', expiry: 'varies' },
];

export function documentTemplate(key: string): DocumentTemplate {
  return DOCUMENT_TEMPLATES.find((t) => t.key === key) ?? DOCUMENT_TEMPLATES[DOCUMENT_TEMPLATES.length - 1]!;
}

/** Soft brand tones used behind category icons and organisation badges. */
export type BadgeTone = 'mint' | 'lavender' | 'peach' | 'sky' | 'butter' | 'blush';

/**
 * `icon` is a Material Community Icons glyph name (rendered by the app). These
 * are generic pictograms — never a company's or agency's logo.
 */
export const BILL_CATEGORIES = [
  { key: 'electricity', label: 'Electricity', icon: 'lightning-bolt', tone: 'butter' },
  { key: 'water', label: 'Water', icon: 'water', tone: 'sky' },
  { key: 'internet', label: 'Internet', icon: 'wifi', tone: 'lavender' },
  { key: 'mobile', label: 'Mobile phone', icon: 'cellphone', tone: 'mint' },
  { key: 'rent', label: 'Rent', icon: 'home-city', tone: 'peach' },
  { key: 'insurance', label: 'Insurance', icon: 'shield-check', tone: 'mint' },
  { key: 'credit_card', label: 'Credit card', icon: 'credit-card-outline', tone: 'lavender' },
  { key: 'loan', label: 'Loan installment', icon: 'hand-coin', tone: 'peach' },
  { key: 'tuition', label: 'Tuition', icon: 'school', tone: 'sky' },
  { key: 'membership', label: 'Membership', icon: 'card-account-details-outline', tone: 'blush' },
  { key: 'gov_contribution', label: 'Government contribution', icon: 'bank', tone: 'butter' },
  { key: 'other', label: 'Other', icon: 'receipt', tone: 'blush' },
] as const satisfies ReadonlyArray<{ key: string; label: string; icon: string; tone: BadgeTone }>;
export type BillCategory = (typeof BILL_CATEGORIES)[number]['key'];

export interface BillProvider {
  name: string;
  /** 1–4 characters shown in the provider's badge (a monogram, not a logo). */
  short: string;
}

/**
 * Common Philippine billers per category, for the provider picker. Users can
 * always type a provider that isn't listed. Names only — no logos, no
 * affiliation implied.
 */
export const BILL_PROVIDERS: Partial<Record<BillCategory, readonly BillProvider[]>> = {
  electricity: [
    { name: 'Meralco', short: 'MER' },
    { name: 'Visayan Electric (VECO)', short: 'VECO' },
    { name: 'Davao Light', short: 'DLP' },
    { name: 'MORE Power (Iloilo)', short: 'MORE' },
    { name: 'Cagayan Electric (CEPALCO)', short: 'CEP' },
    { name: 'Angeles Electric (AEC)', short: 'AEC' },
    { name: 'Mactan Electric (MECO)', short: 'MECO' },
    { name: 'Dagupan Electric (DECORP)', short: 'DEC' },
    { name: 'Clark Electric (CEDC)', short: 'CEDC' },
    { name: 'Subic EnerZone', short: 'SEZ' },
    { name: 'Benguet Electric Cooperative (BENECO)', short: 'BEN' },
    { name: 'Local electric cooperative', short: 'EC' },
  ],
  water: [
    { name: 'Maynilad', short: 'MAY' },
    { name: 'Manila Water', short: 'MW' },
    { name: 'PrimeWater', short: 'PW' },
    { name: 'Laguna Water', short: 'LW' },
    { name: 'Metro Cebu Water District (MCWD)', short: 'MCWD' },
    { name: 'Davao City Water District (DCWD)', short: 'DCWD' },
    { name: 'Baguio Water District', short: 'BWD' },
    { name: 'Boracay Water', short: 'BW' },
    { name: 'Local water district', short: 'WD' },
  ],
  internet: [
    { name: 'PLDT Home', short: 'PLDT' },
    { name: 'Globe At Home', short: 'GAH' },
    { name: 'Converge', short: 'CON' },
    { name: 'Sky Fiber', short: 'SKY' },
    { name: 'DITO Home', short: 'DITO' },
    { name: 'Starlink', short: 'STAR' },
    { name: 'Smart Bro', short: 'BRO' },
  ],
  mobile: [
    { name: 'Globe Postpaid', short: 'GLB' },
    { name: 'Smart Postpaid', short: 'SMT' },
    { name: 'DITO', short: 'DITO' },
    { name: 'TNT', short: 'TNT' },
    { name: 'TM', short: 'TM' },
    { name: 'GOMO', short: 'GOMO' },
  ],
  credit_card: [
    { name: 'BDO', short: 'BDO' },
    { name: 'BPI', short: 'BPI' },
    { name: 'Metrobank', short: 'MB' },
    { name: 'Security Bank', short: 'SB' },
    { name: 'RCBC', short: 'RCBC' },
    { name: 'UnionBank', short: 'UB' },
    { name: 'EastWest', short: 'EW' },
    { name: 'China Bank', short: 'CBC' },
    { name: 'PNB', short: 'PNB' },
    { name: 'AUB', short: 'AUB' },
    { name: 'Maybank', short: 'MAY' },
    { name: 'HSBC', short: 'HSBC' },
  ],
  loan: [
    { name: 'Pag-IBIG housing loan', short: 'HDMF' },
    { name: 'Pag-IBIG multi-purpose loan', short: 'HDMF' },
    { name: 'SSS salary loan', short: 'SSS' },
    { name: 'Home Credit', short: 'HC' },
    { name: 'BillEase', short: 'BE' },
    { name: 'GCash GLoan / GGives', short: 'GC' },
    { name: 'Maya Credit / Loans', short: 'MAYA' },
    { name: 'Bank loan', short: 'BANK' },
    { name: 'Car loan', short: 'CAR' },
  ],
  insurance: [
    { name: 'Sun Life', short: 'SUN' },
    { name: 'AIA Philippines', short: 'AIA' },
    { name: 'Pru Life UK', short: 'PRU' },
    { name: 'Manulife', short: 'MAN' },
    { name: 'AXA', short: 'AXA' },
    { name: 'FWD', short: 'FWD' },
    { name: 'Insular Life', short: 'IL' },
    { name: 'Allianz PNB Life', short: 'APL' },
    { name: 'Maxicare (HMO)', short: 'MAX' },
    { name: 'Intellicare (HMO)', short: 'INT' },
  ],
  gov_contribution: [
    { name: 'SSS', short: 'SSS' },
    { name: 'PhilHealth', short: 'PHIC' },
    { name: 'Pag-IBIG Fund', short: 'HDMF' },
    { name: 'Pag-IBIG MP2 savings', short: 'MP2' },
  ],
};

export function billProviders(category: string): readonly BillProvider[] {
  return BILL_PROVIDERS[category as BillCategory] ?? [];
}

export const SUBSCRIPTION_CATEGORIES = [
  { key: 'streaming', label: 'Streaming', icon: 'television-play', tone: 'lavender' },
  { key: 'music', label: 'Music', icon: 'music', tone: 'peach' },
  { key: 'software', label: 'Software', icon: 'laptop', tone: 'sky' },
  { key: 'gym', label: 'Gym membership', icon: 'dumbbell', tone: 'mint' },
  { key: 'cloud', label: 'Cloud storage', icon: 'cloud-outline', tone: 'sky' },
  { key: 'ai', label: 'AI service', icon: 'robot-happy-outline', tone: 'lavender' },
  { key: 'mobile_plan', label: 'Mobile plan', icon: 'sim', tone: 'mint' },
  { key: 'other', label: 'Other', icon: 'repeat', tone: 'blush' },
] as const satisfies ReadonlyArray<{ key: string; label: string; icon: string; tone: BadgeTone }>;
export type SubscriptionCategory = (typeof SUBSCRIPTION_CATEGORIES)[number]['key'];

export function categoryMeta(list: ReadonlyArray<{ key: string; label: string; icon: string; tone: BadgeTone }>, key: string): { label: string; icon: string; tone: BadgeTone } {
  const hit = list.find((x) => x.key === key) ?? list.find((x) => x.key === 'other');
  return hit ? { label: hit.label, icon: hit.icon, tone: hit.tone } : { label: 'Other', icon: 'receipt', tone: 'blush' };
}

/** Well-known Philippine agencies → short monogram and badge tone. */
const KNOWN_ORGS: ReadonlyArray<{ match: RegExp; short: string; tone: BadgeTone }> = [
  { match: /\bDFA\b|Foreign Affairs/i, short: 'DFA', tone: 'sky' },
  { match: /PhilSys|National ID/i, short: 'PSA', tone: 'lavender' },
  { match: /\bPSA\b|Statistics Authority/i, short: 'PSA', tone: 'lavender' },
  { match: /\bLTO\b|Land Transportation/i, short: 'LTO', tone: 'peach' },
  { match: /\bNBI\b|Bureau of Investigation/i, short: 'NBI', tone: 'sky' },
  { match: /\bPNP\b|National Police/i, short: 'PNP', tone: 'sky' },
  { match: /\bSSS\b|Social Security/i, short: 'SSS', tone: 'mint' },
  { match: /PhilHealth|Health Insurance Corporation/i, short: 'PHIC', tone: 'mint' },
  { match: /Pag-?IBIG|Home Development Mutual/i, short: 'HDMF', tone: 'butter' },
  { match: /\bBIR\b|Internal Revenue/i, short: 'BIR', tone: 'butter' },
  { match: /\bPRC\b|Professional Regulation/i, short: 'PRC', tone: 'peach' },
  { match: /\bDOLE\b|Department of Labor/i, short: 'DOLE', tone: 'peach' },
  { match: /\bDMW\b|Migrant Workers/i, short: 'DMW', tone: 'sky' },
  { match: /\bCOMELEC\b|Commission on Elections/i, short: 'COM', tone: 'lavender' },
  { match: /\bCSC\b|Civil Service/i, short: 'CSC', tone: 'mint' },
  { match: /barangay/i, short: 'BRGY', tone: 'blush' },
];
const TONES: readonly BadgeTone[] = ['mint', 'lavender', 'peach', 'sky', 'butter', 'blush'];

/**
 * A text monogram for an agency, issuer or biller — used instead of official
 * seals or logos, which we don't have permission to reproduce.
 */
export function orgMonogram(name: string): { short: string; tone: BadgeTone; known: boolean } {
  const n = name.trim();
  if (!n) return { short: '?', tone: 'blush', known: false };
  const known = KNOWN_ORGS.find((o) => o.match.test(n));
  if (known) return { short: known.short, tone: known.tone, known: true };
  let hash = 0;
  for (let i = 0; i < n.length; i++) hash = (hash * 31 + n.charCodeAt(i)) >>> 0;
  const tone = TONES[hash % TONES.length]!;
  const paren = /\(([A-Za-z][A-Za-z0-9-]{1,5})\)/.exec(n);
  if (paren) return { short: paren[1]!.toUpperCase().slice(0, 4), tone, known: true };
  const words = n.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const caps = words.filter((w) => /^[A-Z]/.test(w) && !/^(Of|The|And|For)$/.test(w));
  const pick = caps.length >= 2 ? caps : words;
  const short = pick.length === 1 ? pick[0]!.slice(0, 2) : pick.slice(0, 3).map((w) => w[0]).join('');
  return { short: short.toUpperCase(), tone, known: false };
}

export function labelFor(list: ReadonlyArray<{ key: string; label: string }>, key: string): string {
  return list.find((x) => x.key === key)?.label ?? 'Other';
}

export const EMPLOYMENT_STATUSES = [
  'student', 'fresh_graduate', 'employed', 'freelancer', 'self_employed', 'looking_for_work', 'prefer_not_to_say',
] as const;
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];

export const LIVING_ARRANGEMENTS = ['with_family', 'renting', 'own_place', 'dorm', 'abroad', 'prefer_not_to_say'] as const;
export type LivingArrangement = (typeof LIVING_ARRANGEMENTS)[number];

export const RESPONSIBILITY_AREAS = [
  'documents', 'bills', 'employment', 'finances', 'subscriptions', 'household', 'goals', 'routines', 'milestones',
] as const;
export type ResponsibilityArea = (typeof RESPONSIBILITY_AREAS)[number];

/**
 * Suggests which dashboard cards to show from optional onboarding answers.
 * Everything still exists for everyone; this only orders and highlights.
 */
export function suggestDashboardAreas(input: {
  employment?: EmploymentStatus | null;
  living?: LivingArrangement | null;
  selected?: readonly ResponsibilityArea[];
}): ResponsibilityArea[] {
  const set = new Set<ResponsibilityArea>(input.selected ?? []);
  set.add('documents');
  set.add('bills');
  switch (input.employment) {
    case 'student':
    case 'fresh_graduate':
    case 'looking_for_work':
      set.add('employment');
      break;
    case 'employed':
      set.add('employment');
      set.add('finances');
      break;
    case 'freelancer':
    case 'self_employed':
      set.add('finances');
      set.add('employment');
      break;
    default:
      break;
  }
  if (input.living === 'renting' || input.living === 'own_place') set.add('household');
  set.add('subscriptions');
  return RESPONSIBILITY_AREAS.filter((a) => set.has(a));
}
