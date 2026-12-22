import { useCallback, useEffect, useMemo, useState } from 'react';
import { Info, SlidersHorizontal } from 'lucide-react';
import { ArchiveMap } from './components/ArchiveMap';
import { Timeline } from './components/Timeline';
import { FilterPanel } from './components/FilterPanel';
import { EventDrawer } from './components/EventDrawer';
import { AboutDialog } from './components/AboutDialog';
import type { ArchiveData, ArchiveEvent, ArchiveMeta, Place, Source } from './types/archive';
import { parseState, serializeState, type ViewState } from './state/urlState';
import { bucketByPlace, filterEvents } from './lib/filter';
import { overlaps, toBnDigits } from './lib/dates';
import { STRINGS } from './i18n/strings';

async function loadData(): Promise<ArchiveData> {
  const get = <T,>(name: string) => fetch(`/data/${name}.json`).then((r) => {
    if (!r.ok) throw new Error(`${name}.json: HTTP ${r.status}`);
    return r.json() as Promise<T>;
  });
  const [events, placeList, sources, meta] = await Promise.all([
    get<ArchiveEvent[]>('events'),
    get<Place[]>('places'),
    get<Record<string, Source>>('sources'),
    get<ArchiveMeta>('meta'),
  ]);
  return { events, places: Object.fromEntries(placeList.map((p) => [p.id, p])), sources, meta };
}

function useViewState() {
  const [state, setState] = useState<ViewState>(() => parseState(window.location.search));
  useEffect(() => {
    const onPop = () => setState(parseState(window.location.search));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const update = useCallback((patch: Partial<ViewState>, push = false) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      const url = `${window.location.pathname}${serializeState(next)}`;
      if (push) window.history.pushState(null, '', url);
      else window.history.replaceState(null, '', url);
      return next;
    });
  }, []);
  return [state, update] as const;
}

export default function App() {
  const [data, setData] = useState<ArchiveData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [state, update] = useViewState();
  const [about, setAbout] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const t = STRINGS[state.lang];

  useEffect(() => {
    loadData().then(setData, (e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.title = t.appTitle;
  }, [state.lang, t.appTitle]);

  const preYear = useMemo(
    () => (data ? data.events.filter((e) => state.layers.includes(e.layer) && state.verifications.includes(e.verification)) : []),
    [data, state.layers, state.verifications],
  );
  const visible = useMemo(() => (data ? filterEvents(data.events, state) : []), [data, state]);
  const buckets = useMemo(() => (data ? bucketByPlace(visible, data.places) : []), [data, visible]);

  const event = data && state.event ? data.events.find((e) => e.id === state.event) ?? null : null;
  const place = data && state.place ? data.places[state.place] ?? null : null;
  const placeEvents = useMemo(
    () => (place ? preYear.filter((e) => e.placeId === place.id && overlaps(e, state.from, state.to)) : []),
    [place, preYear, state.from, state.to],
  );
  const highlight = state.place ?? event?.placeId ?? null;

  if (error) {
    return <div className="p-8 text-red-800">{t.ui.loadError}: {error}</div>;
  }

  const langToggle = (
    <div className="inline-flex shrink-0 overflow-hidden rounded-md border border-stone-300 text-xs" role="group" aria-label="Language">
      {(['en', 'bn'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={state.lang === l}
          onClick={() => update({ lang: l })}
          className={`px-2 py-1 ${state.lang === l ? 'bg-stone-900 text-white' : 'bg-white hover:bg-stone-100'}`}
        >
          {l === 'en' ? 'EN' : 'বাংলা'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${panelOpen ? 'open' : ''}`}>
        <header className="flex items-start justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-semibold leading-tight text-stone-900">{t.appTitle}</h1>
            <p className="mt-0.5 text-xs leading-snug text-stone-500">{t.tagline}</p>
          </div>
          {langToggle}
        </header>

        {data?.meta.drafts && (
          <p className="rounded-md border border-dashed border-amber-700 bg-amber-50 p-2 text-xs text-amber-900">{t.ui.draftNote}</p>
        )}
        {data ? (
          <>
            <Timeline events={preYear} from={state.from} to={state.to} lang={state.lang} onChange={(from, to) => update({ from, to })} />
            <p className="text-sm font-medium text-stone-700" aria-live="polite">
              {t.ui.eventsShown(visible.length)}
            </p>
            <FilterPanel
              all={data.events}
              layers={state.layers}
              verifications={state.verifications}
              lang={state.lang}
              onLayers={(layers) => update({ layers })}
              onVerifications={(verifications) => update({ verifications })}
            />
            <p className="text-[11px] leading-snug text-stone-500">{t.ui.legend}</p>
            <button type="button" onClick={() => setAbout(true)} className="inline-flex items-center gap-1 text-sm text-red-800 hover:underline">
              <Info size={15} /> {t.ui.about}
            </button>
          </>
        ) : (
          <p className="text-sm text-stone-500">{t.ui.loading}</p>
        )}
      </aside>

      <main className="relative min-h-0 flex-1">
        <ArchiveMap
          buckets={buckets}
          selectedPlace={highlight}
          lang={state.lang}
          onSelectPlace={(id) => update({ place: id, event: null }, true)}
        />
        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          className="absolute md:hidden left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium shadow-md"
        >
          <SlidersHorizontal size={15} /> {t.ui.filters} · {state.lang === 'bn' ? toBnDigits(visible.length) : visible.length}
        </button>
        {data && (
          <EventDrawer
            place={place}
            placeEvents={placeEvents}
            event={event}
            places={data.places}
            sources={data.sources}
            lang={state.lang}
            onSelectEvent={(id) => update({ event: id }, true)}
            onClose={() => update({ place: null, event: null }, true)}
          />
        )}
      </main>

      {about && data && <AboutDialog meta={data.meta} lang={state.lang} onClose={() => setAbout(false)} />}
    </div>
  );
}
