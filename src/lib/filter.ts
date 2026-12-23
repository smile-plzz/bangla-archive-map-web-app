import type { ArchiveEvent, Place } from '../types/archive';
import type { ViewState } from '../state/urlState';
import { overlaps } from './dates';

export function filterEvents(events: ArchiveEvent[], s: ViewState): ArchiveEvent[] {
  return events.filter(
    (e) => s.layers.includes(e.layer) && s.verifications.includes(e.verification) && overlaps(e, s.from, s.to),
  );
}

export interface PlaceBucket {
  place: Place;
  events: ArchiveEvent[];
  /** Layer with the most events here; drives marker colour. */
  layer: ArchiveEvent['layer'];
}

export function bucketByPlace(events: ArchiveEvent[], places: Record<string, Place>): PlaceBucket[] {
  const map = new Map<string, ArchiveEvent[]>();
  for (const e of events) {
    if (!places[e.placeId]) continue;
    const list = map.get(e.placeId);
    if (list) list.push(e);
    else map.set(e.placeId, [e]);
  }
  return [...map.entries()].map(([id, evs]) => {
    const counts: Record<string, number> = {};
    for (const e of evs) counts[e.layer] = (counts[e.layer] ?? 0) + 1;
    const layer = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] as ArchiveEvent['layer'];
    return { place: places[id], events: evs, layer };
  });
}

/** Event counts per decade for the timeline histogram. */
export function decadeHistogram(events: ArchiveEvent[], from: number, to: number): { decade: number; count: number }[] {
  const start = Math.floor(from / 10) * 10;
  const bins: { decade: number; count: number }[] = [];
  for (let d = start; d <= to; d += 10) bins.push({ decade: d, count: 0 });
  for (const e of events) {
    const y = parseInt(e.start.slice(0, 4), 10);
    const i = Math.floor((y - start) / 10);
    if (i >= 0 && i < bins.length) bins[i].count++;
  }
  return bins;
}

/**
 * Replace inline source tags with numbered markers; returns text parts.
 * Accepts [SRC-A], (SRC-A), groups such as [SRC-A; SRC-B], and bare ids ("1963 per SRC-A").
 */
export function splitSourceTags(text: string, order: string[]): (string | { ref: number; id: string })[] {
  const out: (string | { ref: number; id: string })[] = [];
  const id = 'SRC(?:-[A-Z0-9]+)+';
  const re = new RegExp(`[[(](${id}(?:\\s*[;,]\\s*${id})*)[\\])]|(${id})`, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    for (const tag of (m[1] ?? m[2]).split(/\s*[;,]\s*/)) out.push({ ref: order.indexOf(tag) + 1, id: tag });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
