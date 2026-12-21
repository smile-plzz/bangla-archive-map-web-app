import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { ArchiveEvent } from '../types/archive';
import { decadeHistogram } from '../lib/filter';
import { toBnDigits } from '../lib/dates';
import { MAX_YEAR, MIN_YEAR, type Lang } from '../state/urlState';
import { STRINGS } from '../i18n/strings';

interface Props {
  /** Events after layer/verification filters, before the year filter. */
  events: ArchiveEvent[];
  from: number;
  to: number;
  lang: Lang;
  onChange: (from: number, to: number) => void;
}

const PLAY_WINDOW = 10;
const PLAY_START = 1940;

export function Timeline({ events, from, to, lang, onChange }: Props) {
  const t = STRINGS[lang];
  const bins = useMemo(() => decadeHistogram(events, MIN_YEAR, MAX_YEAR), [events]);
  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const [playing, setPlaying] = useState(false);
  const pos = useRef(to);
  const num = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n));

  useEffect(() => {
    if (!playing) return;
    pos.current = to >= MAX_YEAR || to - from > PLAY_WINDOW ? PLAY_START + PLAY_WINDOW : to;
    const id = window.setInterval(() => {
      pos.current += 1;
      if (pos.current > MAX_YEAR) {
        setPlaying(false);
        return;
      }
      onChange(pos.current - PLAY_WINDOW, pos.current);
    }, 450);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const pct = (y: number) => ((y - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;

  return (
    <section aria-label={t.ui.timeline} className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="font-semibold tabular-nums text-stone-900">
          {from === MIN_YEAR && to === MAX_YEAR ? t.ui.allYears : from === to ? num(from) : `${num(from)} – ${num(to)}`}
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium hover:bg-stone-100"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? t.ui.pause : t.ui.play}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              onChange(MIN_YEAR, MAX_YEAR);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium hover:bg-stone-100"
          >
            <RotateCcw size={14} />
            {t.ui.reset}
          </button>
        </div>
      </div>

      <div className="relative h-12" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 flex h-10 items-end gap-px">
          {bins.map((b) => {
            const active = b.decade + 9 >= from && b.decade <= to;
            return (
              <div
                key={b.decade}
                title={`${b.decade}s: ${b.count}`}
                className={active ? 'flex-1 rounded-t-sm bg-stone-700' : 'flex-1 rounded-t-sm bg-stone-300'}
                style={{ height: `${b.count ? Math.max(8, (b.count / maxCount) * 100) : 0}%` }}
              />
            );
          })}
        </div>
        <div
          className="absolute bottom-0 h-10 rounded border-2 border-red-700/70 bg-red-700/5"
          style={{ left: `${pct(from)}%`, width: `max(4px, ${pct(to) - pct(from)}%)` }}
        />
      </div>

      <div className="dual-range relative h-5">
        <input
          type="range"
          min={MIN_YEAR}
          max={MAX_YEAR}
          value={from}
          aria-label="From year"
          onChange={(e) => onChange(Math.min(Number(e.target.value), to), to)}
        />
        <input
          type="range"
          min={MIN_YEAR}
          max={MAX_YEAR}
          value={to}
          aria-label="To year"
          onChange={(e) => onChange(from, Math.max(Number(e.target.value), from))}
        />
      </div>
      <div className="flex justify-between text-[11px] text-stone-500 tabular-nums">
        <span>{num(MIN_YEAR)}</span>
        <span>{num(1800)}</span>
        <span>{num(1900)}</span>
        <span>{num(MAX_YEAR)}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {t.presets.map((p) => {
          const on = p.from === from && p.to === to;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPlaying(false);
                onChange(p.from, p.to);
              }}
              className={`rounded-full border px-2.5 py-0.5 text-xs ${
                on ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white hover:bg-stone-100'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
