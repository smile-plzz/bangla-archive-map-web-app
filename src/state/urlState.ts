import { LAYERS, VERIFICATIONS, type Layer, type Verification } from '../types/archive';

export const MIN_YEAR = 1700;
export const MAX_YEAR = 2026;

export type Lang = 'en' | 'bn';

export interface ViewState {
  layers: Layer[];
  verifications: Verification[];
  from: number;
  to: number;
  place: string | null;
  event: string | null;
  lang: Lang;
}

export const DEFAULT_STATE: ViewState = {
  layers: [...LAYERS],
  verifications: [...VERIFICATIONS],
  from: MIN_YEAR,
  to: MAX_YEAR,
  place: null,
  event: null,
  lang: 'en',
};

function clampYear(n: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(n)));
}

function parseList<T extends string>(raw: string | null, allowed: readonly T[], fallback: T[]): T[] {
  if (raw === null) return [...fallback];
  if (raw === '') return [];
  const picked = raw.split(',').filter((x): x is T => (allowed as readonly string[]).includes(x));
  return picked;
}

export function parseState(search: string): ViewState {
  const q = new URLSearchParams(search);
  let from = clampYear(Number(q.get('from') ?? MIN_YEAR), MIN_YEAR);
  let to = clampYear(Number(q.get('to') ?? MAX_YEAR), MAX_YEAR);
  if (from > to) [from, to] = [to, from];
  return {
    layers: parseList(q.get('layers'), LAYERS, DEFAULT_STATE.layers),
    verifications: parseList(q.get('ver'), VERIFICATIONS, DEFAULT_STATE.verifications),
    from,
    to,
    place: q.get('place') || null,
    event: q.get('event') || null,
    lang: q.get('lang') === 'bn' ? 'bn' : 'en',
  };
}

/** Only non-default values go in the URL, so links stay short. */
export function serializeState(s: ViewState): string {
  const q = new URLSearchParams();
  const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  if (!sameSet(s.layers, DEFAULT_STATE.layers)) q.set('layers', s.layers.join(','));
  if (!sameSet(s.verifications, DEFAULT_STATE.verifications)) q.set('ver', s.verifications.join(','));
  if (s.from !== MIN_YEAR) q.set('from', String(s.from));
  if (s.to !== MAX_YEAR) q.set('to', String(s.to));
  if (s.place) q.set('place', s.place);
  if (s.event) q.set('event', s.event);
  if (s.lang !== 'en') q.set('lang', s.lang);
  const str = q.toString();
  return str ? `?${str}` : '';
}
