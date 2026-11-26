// Curated product lists for the Indian Market page (SIF, AIF, Gift City, PMS).
// Each product follows the standard performance listing: manager, category, inception, AUM, benchmark,
// returns from 1 month to since inception, and its rank within the category.

export const PRODUCT_CATEGORIES = [
  { id: 'SIF', label: 'SIF', full: 'Specialized Investment Funds' },
  { id: 'AIF', label: 'AIF', full: 'Alternative Investment Funds' },
  { id: 'GIFT_CITY', label: 'Gift City', full: 'Gift City Funds' },
  { id: 'PMS', label: 'PMS', full: 'Portfolio Management Services' },
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]['id'];

export const isProductCategory = (v: unknown): v is ProductCategory =>
  PRODUCT_CATEGORIES.some(c => c.id === v);

export const RETURN_PERIODS = [
  { key: 'return1m', label: '1 M' },
  { key: 'return3m', label: '3 M' },
  { key: 'return6m', label: '6 M' },
  { key: 'return1y', label: '1 Y' },
  { key: 'return2y', label: '2 Y' },
  { key: 'return3y', label: '3 Y' },
  { key: 'return5y', label: '5 Y' },
  { key: 'return10y', label: '10 Y' },
  { key: 'returnSinceInception', label: 'Since Inception' },
] as const;

export type ReturnKey = (typeof RETURN_PERIODS)[number]['key'];

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  provider: string | null;
  logoUrl: string | null;
  subCategory: string | null;
  strategy: string | null;
  benchmark: string | null;
  inceptionDate: string | null;   // ISO date
  aumCr: number | null;
  rank3y: number | null;
  rankOf: number | null;
  return1m: number | null;
  return3m: number | null;
  return6m: number | null;
  return1y: number | null;
  return2y: number | null;
  return3y: number | null;
  return5y: number | null;
  return10y: number | null;
  returnSinceInception: number | null;
  returnsAsOn: string | null;     // ISO date
  minInvestment: string | null;
  fees: string | null;
  notes: string | null;
  url: string | null;
}

/** Editable fields, in the order they appear in the Excel template. */
export const PRODUCT_FIELDS = [
  { key: 'name', header: 'Name', required: true },
  { key: 'provider', header: 'Manager' },
  { key: 'logoUrl', header: 'Logo URL' },
  { key: 'subCategory', header: 'Category' },
  { key: 'strategy', header: 'Strategy' },
  { key: 'benchmark', header: 'Benchmark' },
  { key: 'inceptionDate', header: 'Inception Date' },
  { key: 'aumCr', header: 'AUM (Cr)' },
  { key: 'rank3y', header: 'Category Rank (3Y)' },
  { key: 'rankOf', header: 'Ranked Out Of' },
  { key: 'return1m', header: '1M' },
  { key: 'return3m', header: '3M' },
  { key: 'return6m', header: '6M' },
  { key: 'return1y', header: '1Y' },
  { key: 'return2y', header: '2Y' },
  { key: 'return3y', header: '3Y' },
  { key: 'return5y', header: '5Y' },
  { key: 'return10y', header: '10Y' },
  { key: 'returnSinceInception', header: 'Since Inception' },
  { key: 'returnsAsOn', header: 'Returns As On' },
  { key: 'minInvestment', header: 'Min Investment' },
  { key: 'fees', header: 'Fees' },
  { key: 'notes', header: 'Notes' },
  { key: 'url', header: 'Link' },
] as const;

export type ProductFieldKey = (typeof PRODUCT_FIELDS)[number]['key'];
export type ProductInput = Partial<Record<ProductFieldKey, string | number | null>>;

// ── Reading values ──────────────────────────────────────────────

const text = (v: unknown, max: number): string | null => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s && !/^(na|n\/a|-|—)$/i.test(s) ? s.slice(0, max) : null;
};

/** Numbers may carry %, commas, ₹ and "Cr"; "NA" and blanks become null. */
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : null;
  const s = String(v).trim();
  if (/^(na|n\/a|-|—)$/i.test(s)) return null;
  const n = parseFloat(s.replace(/[%,₹\s]|cr(ore)?s?\.?$/gi, ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

const int = (v: unknown): number | null => {
  const n = num(v);
  return n !== null && n >= 0 ? Math.round(n) : null;
};

/** "1 of 383" in one cell → { rank: 1, of: 383 }. */
function rankPair(v: unknown): { rank: number; of: number } | null {
  const m = /^\s*(\d+)\s*(?:of|\/)\s*(\d+)\s*$/i.exec(String(v ?? ''));
  return m ? { rank: Number(m[1]), of: Number(m[2]) } : null;
}

const MONTH_NAMES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Accepts 2018-10-01, 01/10/2018, 1-Oct-2018, "Oct 2018" or a date; returns an ISO date or null. */
function isoDate(v: unknown): string | null {
  if (v === null || v === undefined || v === '') return null;
  const s = String(v).trim();
  const build = (y: number, m: number, d: number) => {
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 1980 && y <= 2100
      ? t.toISOString().slice(0, 10) : null;
  };
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) return build(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);          // day first, as used in India
  if (m) return build(+m[3], +m[2], +m[1]);
  m = /^(\d{1,2})[\s/.-]+([A-Za-z]{3})[A-Za-z]*[\s/.-]+(\d{4})$/.exec(s);
  if (m && MONTH_NAMES.includes(m[2].toLowerCase())) return build(+m[3], MONTH_NAMES.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  m = /^([A-Za-z]{3})[A-Za-z]*[\s/.-]+(\d{4})$/.exec(s);           // "Oct 2018" → 1 Oct 2018
  if (m && MONTH_NAMES.includes(m[1].toLowerCase())) return build(+m[2], MONTH_NAMES.indexOf(m[1].toLowerCase()) + 1, 1);
  const t = Date.parse(s);                                          // a spreadsheet date turned into text
  if (!Number.isNaN(t)) { const d = new Date(t); return build(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  return null;
}

/** Only http(s) links are kept, so a pasted `javascript:` URL can never end up in the page. */
const link = (v: unknown): string | null => {
  const s = text(v, 500);
  if (!s) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : null;
  } catch {
    return null;
  }
};

const asDate = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00.000Z`) : null);

/** Cleans one row from the admin form or an uploaded sheet. Returns null when the name is missing. */
export function sanitizeProduct(input: ProductInput) {
  const name = text(input.name, 200);
  if (!name) return null;

  // A rank cell may hold "1 of 383"
  const pair = rankPair(input.rank3y);
  const rank3y = pair ? pair.rank : int(input.rank3y);
  const rankOf = pair ? pair.of : int(input.rankOf);

  return {
    name,
    provider: text(input.provider, 200),
    logoUrl: link(input.logoUrl),
    subCategory: text(input.subCategory, 200),
    strategy: text(input.strategy, 200),
    benchmark: text(input.benchmark, 200),
    inceptionDate: asDate(isoDate(input.inceptionDate)),
    aumCr: num(input.aumCr),
    rank3y: rank3y !== null && rankOf !== null && rank3y > rankOf ? null : rank3y,
    rankOf,
    return1m: num(input.return1m),
    return3m: num(input.return3m),
    return6m: num(input.return6m),
    return1y: num(input.return1y),
    return2y: num(input.return2y),
    return3y: num(input.return3y),
    return5y: num(input.return5y),
    return10y: num(input.return10y),
    returnSinceInception: num(input.returnSinceInception),
    returnsAsOn: asDate(isoDate(input.returnsAsOn)),
    minInvestment: text(input.minInvestment, 100),
    fees: text(input.fees, 300),
    notes: text(input.notes, 1000),
    url: link(input.url),
  };
}

// ── Spreadsheet headings ────────────────────────────────────────

const PERIOD_KEYS: Record<string, ProductFieldKey> = {
  '1m': 'return1m', '3m': 'return3m', '6m': 'return6m',
  '1y': 'return1y', '2y': 'return2y', '3y': 'return3y', '5y': 'return5y', '10y': 'return10y',
};

/** Maps a spreadsheet heading to one of our fields; tolerant of the wording people use. */
export function productFieldForHeader(raw: string): ProductFieldKey | null {
  const h = raw.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(returns?|cagr|pct|percent|p a)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!h) return null;

  const period = /^(\d{1,2}) ?(m|mo|mth|mths|month|months|y|yr|yrs|year|years)$/.exec(h);
  if (period) return PERIOD_KEYS[`${period[1]}${period[2].startsWith('m') ? 'm' : 'y'}`] ?? null;

  if (/since inception|^si$|inception return/.test(h)) return 'returnSinceInception';
  if (/inception|launch|start date/.test(h)) return 'inceptionDate';
  if (/(as on|as of)/.test(h)) return 'returnsAsOn';
  if (/(rank|position).*(of|total|out)|out of|ranked|total (in )?category|universe/.test(h)) return 'rankOf';
  if (/rank/.test(h)) return 'rank3y';
  if (/aum|assets? under/.test(h)) return 'aumCr';
  if (/logo|image/.test(h)) return 'logoUrl';
  if (/^(name|product|scheme|fund|portfolio|strategy name|product name|scheme name|fund name)$/.test(h)) return 'name';
  if (/manager|provider|amc|house|company|issuer|firm/.test(h)) return 'provider';
  if (/sub ?categor|^category$|^cat$|segment/.test(h)) return 'subCategory';
  if (/strateg|^type$|style|asset class/.test(h)) return 'strategy';
  if (/benchmark|index/.test(h)) return 'benchmark';
  if (/min/.test(h)) return 'minInvestment';
  if (/fee|expense|charge|cost/.test(h)) return 'fees';
  if (/note|remark|comment|description|about/.test(h)) return 'notes';
  if (/link|url|website|web/.test(h)) return 'url';
  if (/name/.test(h)) return 'name';
  return null;
}

// ── Display helpers ─────────────────────────────────────────────

/** "8 Yrs, 0 Months" from an inception date. */
export function inceptionAge(iso: string | null, now: Date = new Date()): string | null {
  if (!iso) return null;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  let months = (now.getUTCFullYear() - d.getUTCFullYear()) * 12 + (now.getUTCMonth() - d.getUTCMonth());
  if (now.getUTCDate() < d.getUTCDate()) months -= 1;
  if (months < 0) return null;
  return `${Math.floor(months / 12)} Yrs, ${months % 12} Months`;
}
