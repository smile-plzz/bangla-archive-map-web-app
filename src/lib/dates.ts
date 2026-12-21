import type { ArchiveEvent } from '../types/archive';

/** Calendar year of an ISO-ish date string ("1977", "1977-05", "1977-05-03"). */
export function yearOf(date: string): number {
  return parseInt(date.slice(0, 4), 10);
}

/** Year span an event covers; single-date events span one year. */
export function eventYears(e: Pick<ArchiveEvent, 'start' | 'end'>): [number, number] {
  const a = yearOf(e.start);
  const b = e.end ? yearOf(e.end) : a;
  return [Math.min(a, b), Math.max(a, b)];
}

/** True when the event's span overlaps [from, to] (inclusive years). */
export function overlaps(e: Pick<ArchiveEvent, 'start' | 'end'>, from: number, to: number): boolean {
  const [a, b] = eventYears(e);
  return a <= to && b >= from;
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_BN = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Format one date at the precision its string carries. */
export function formatDate(date: string, lang: 'en' | 'bn'): string {
  const [y, m, d] = date.split('-');
  const months = lang === 'bn' ? MONTHS_BN : MONTHS_EN;
  let out = y;
  if (m) out = `${months[parseInt(m, 10) - 1]} ${y}`;
  if (m && d) out = `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
  return lang === 'bn' ? toBnDigits(out) : out;
}

export function formatEventDate(e: Pick<ArchiveEvent, 'start' | 'end'>, lang: 'en' | 'bn'): string {
  const a = formatDate(e.start, lang);
  return e.end ? `${a} – ${formatDate(e.end, lang)}` : a;
}
