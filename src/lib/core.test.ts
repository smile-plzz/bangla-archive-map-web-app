import { describe, expect, it } from 'vitest';
import { eventYears, formatDate, formatEventDate, overlaps, toBnDigits } from './dates';
import { bucketByPlace, decadeHistogram, filterEvents, splitSourceTags } from './filter';
import { DEFAULT_STATE, MAX_YEAR, MIN_YEAR, parseState, serializeState } from '../state/urlState';
import type { ArchiveEvent, Place } from '../types/archive';
import events from '../../public/data/events.json';
import placeList from '../../public/data/places.json';
import sources from '../../public/data/sources.json';
import meta from '../../public/data/meta.json';

function ev(p: Partial<ArchiveEvent>): ArchiveEvent {
  return {
    id: 'E',
    layer: 'cht',
    title: { en: 't' },
    type: 'political',
    start: '1997',
    end: null,
    precision: 'year',
    placeId: 'P1',
    summary: { en: '' },
    facts: null,
    competingAccounts: null,
    civilianImpact: null,
    verification: 'verified',
    sourceIds: [],
    ...p,
  };
}

describe('dates', () => {
  it('spans single and ranged events', () => {
    expect(eventYears(ev({ start: '1977-05-03' }))).toEqual([1977, 1977]);
    expect(eventYears(ev({ start: '1787', end: '1789' }))).toEqual([1787, 1789]);
  });
  it('overlap is inclusive', () => {
    expect(overlaps(ev({ start: '1787', end: '1789' }), 1789, 1800)).toBe(true);
    expect(overlaps(ev({ start: '1787', end: '1789' }), 1790, 1800)).toBe(false);
  });
  it('formats by precision in both languages', () => {
    expect(formatDate('1971', 'en')).toBe('1971');
    expect(formatDate('1971-12', 'en')).toBe('Dec 1971');
    expect(formatDate('1971-12-16', 'en')).toBe('16 Dec 1971');
    expect(formatDate('1971-12-16', 'bn')).toBe('১৬ ডিসে ১৯৭১');
    expect(formatEventDate(ev({ start: '1975', end: '1997' }), 'en')).toBe('1975 – 1997');
    expect(toBnDigits(2026)).toBe('২০২৬');
  });
});

describe('url state', () => {
  it('round-trips a non-default state', () => {
    const s = { ...DEFAULT_STATE, layers: ['cht' as const], from: 1971, to: 1997, event: 'EVT-1', place: 'LOC-BD-RAN', lang: 'bn' as const };
    expect(parseState(serializeState(s))).toEqual(s);
  });
  it('default state serialises to empty string', () => {
    expect(serializeState(DEFAULT_STATE)).toBe('');
  });
  it('clamps, swaps and ignores junk', () => {
    const s = parseState('?from=2100&to=1500&layers=cht,bogus&lang=xx');
    expect(s.from).toBe(MIN_YEAR);
    expect(s.to).toBe(MAX_YEAR);
    expect(s.layers).toEqual(['cht']);
    expect(s.lang).toBe('en');
  });
  it('empty layer list stays empty', () => {
    expect(parseState('?layers=').layers).toEqual([]);
  });
});

describe('filter', () => {
  const list = [
    ev({ id: 'a', start: '1971', layer: 'memory' }),
    ev({ id: 'b', start: '1997', verification: 'contested' }),
    ev({ id: 'c', start: '2024', placeId: 'P2' }),
  ];
  it('filters by layer, verification and years', () => {
    const s = { ...DEFAULT_STATE, layers: ['cht' as const], verifications: ['verified' as const], from: 1990, to: 2026 };
    expect(filterEvents(list, s).map((e) => e.id)).toEqual(['c']);
  });
  it('buckets by place and picks the majority layer', () => {
    const places: Record<string, Place> = {
      P1: { id: 'P1', name: { en: 'x', bn: 'x' }, lat: 0, lng: 0, precision: 'site', parentId: null, coordSource: '' },
    };
    const b = bucketByPlace(list, places);
    expect(b).toHaveLength(1); // P2 has no gazetteer entry and is skipped
    expect(b[0].events).toHaveLength(2);
  });
  it('histograms by decade', () => {
    const h = decadeHistogram(list, 1970, 2026);
    expect(h.find((x) => x.decade === 1970)?.count).toBe(1);
    expect(h.find((x) => x.decade === 2020)?.count).toBe(1);
  });
  it('numbers inline source tags by source order', () => {
    const parts = splitSourceTags('Army campaign [SRC-B] and [SRC-X].', ['SRC-A', 'SRC-B']);
    expect(parts).toEqual(['Army campaign ', { ref: 2, id: 'SRC-B' }, ' and ', { ref: 0, id: 'SRC-X' }, '.']);
  });
});

describe('built data', () => {
  const placeIds = new Set((placeList as Place[]).map((p) => p.id));
  const all = events as ArchiveEvent[];
  it('every event resolves to a place and its sources', () => {
    for (const e of all) {
      expect(placeIds.has(e.placeId), e.id).toBe(true);
      for (const s of e.sourceIds) expect(s in (sources as Record<string, unknown>), `${e.id} ${s}`).toBe(true);
    }
  });
  it('every date parses inside the timeline range', () => {
    for (const e of all) {
      const [a, b] = eventYears(e);
      expect(a, e.id).toBeGreaterThanOrEqual(MIN_YEAR);
      expect(b, e.id).toBeLessThanOrEqual(MAX_YEAR);
    }
  });
  it('committed data contains no unreviewed drafts (rebuild without --include-drafts)', () => {
    expect((meta as { drafts?: boolean }).drafts ?? false).toBe(false);
    expect(all.filter((e) => e.draft).map((e) => e.id)).toEqual([]);
  });
  it('ids are unique', () => {
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
  });
});
