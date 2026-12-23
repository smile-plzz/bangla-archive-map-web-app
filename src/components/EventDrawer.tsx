import { ArrowLeft, ExternalLink, Link2, MapPin, X } from 'lucide-react';
import { useState } from 'react';
import type { ArchiveEvent, Place, Source } from '../types/archive';
import { LAYER_COLORS, REPO_URL, VERIFICATION_COLORS } from '../config/theme';
import { STRINGS, typeLabel } from '../i18n/strings';
import { formatEventDate } from '../lib/dates';
import { splitSourceTags } from '../lib/filter';
import type { Lang } from '../state/urlState';

interface Props {
  place: Place | null;
  placeEvents: ArchiveEvent[];
  event: ArchiveEvent | null;
  places: Record<string, Place>;
  sources: Record<string, Source>;
  lang: Lang;
  onSelectEvent: (id: string | null) => void;
  onClose: () => void;
}

function VerificationBadge({ e, lang }: { e: ArchiveEvent; lang: Lang }) {
  const t = STRINGS[lang];
  return (
    <span
      title={t.verificationNotes[e.verification]}
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
      style={{ background: VERIFICATION_COLORS[e.verification] }}
    >
      {t.verification[e.verification]}
    </span>
  );
}

function RichText({ text, order }: { text: string; order: string[] }) {
  return (
    <>
      {splitSourceTags(text, order).map((p, i) =>
        typeof p === 'string' ? (
          <span key={i}>{p}</span>
        ) : (
          <a key={i} href={`#src-${p.id}`} className="align-super text-[10px] font-semibold text-red-800 no-underline hover:underline">
            [{p.ref || '?'}]
          </a>
        ),
      )}
    </>
  );
}

function pick(l: { en: string; bn?: string }, lang: Lang): { text: string; fallback: boolean } {
  if (lang === 'bn' && l.bn) return { text: l.bn, fallback: false };
  return { text: l.en, fallback: lang === 'bn' };
}

/** Section heading; marks sections that have no Bangla text yet. */
function Heading({ text, englishOnly, lang, className = '' }: { text: string; englishOnly?: boolean; lang: Lang; className?: string }) {
  return (
    <h3 className={`section-h ${className}`}>
      {text}
      {lang === 'bn' && englishOnly && <span className="ml-1.5 font-normal text-stone-400">({STRINGS.bn.ui.englishOnly})</span>}
    </h3>
  );
}

function EventDetail({ e, place, sources, lang }: { e: ArchiveEvent; place: Place | undefined; sources: Record<string, Source>; lang: Lang }) {
  const t = STRINGS[lang];
  const title = pick(e.title, lang);
  const summary = pick(e.summary, lang);
  const competing = e.competingAccounts ? pick({ en: e.competingAccounts, bn: e.competingAccountsBn }, lang) : null;
  const [copied, setCopied] = useState(false);
  const issueUrl = `${REPO_URL}/issues/new?${new URLSearchParams({
    title: `Error report: ${e.id}`,
    body: `Event: ${e.id}\nTitle: ${e.title.en}\nLink: ${window.location.href}\n\nWhat is wrong, and what source shows it?\n`,
  })}`;

  return (
    <article className="space-y-4">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-full px-2 py-0.5 font-medium text-white" style={{ background: LAYER_COLORS[e.layer] }}>
            {t.layers[e.layer]}
          </span>
          <VerificationBadge e={e} lang={lang} />
          <span className="rounded-full bg-stone-200 px-2 py-0.5 text-stone-700">{typeLabel(e.type, lang)}</span>
          {e.draft && (
            <span title={t.ui.draftNote} className="rounded-full border border-dashed border-amber-700 px-2 py-0.5 font-semibold text-amber-800">
              {t.ui.draft}
            </span>
          )}
        </div>
        <h2 className="font-serif text-xl font-semibold leading-snug text-stone-900">{title.text}</h2>
        <p className="text-sm font-medium tabular-nums text-stone-600">{formatEventDate(e, lang)}</p>
        {place && (
          <p className="flex items-start gap-1 text-sm text-stone-600">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            <span>
              {lang === 'bn' ? place.name.bn : place.name.en}{' '}
              <span className="text-stone-400" title={t.placePrecisionNotes[place.precision]}>
                · {t.placePrecision[place.precision]}
              </span>
            </span>
          </p>
        )}
        {title.fallback && <p className="text-[11px] text-stone-400">{t.ui.englishOnly}</p>}
        {lang === 'bn' && e.bnMachine && <p className="text-[11px] text-stone-400">{t.ui.machineBn}</p>}
      </header>

      <p className="text-[12px] leading-snug text-stone-500">{t.verificationNotes[e.verification]}</p>

      {summary.text && (
        <section>
          <Heading text={t.ui.summary} englishOnly={summary.fallback} lang={lang} />
          <p className="prose-text">
            <RichText text={summary.text} order={e.sourceIds} />
          </p>
        </section>
      )}
      {e.period && (
        <section>
          <Heading text={t.ui.period} englishOnly lang={lang} />
          <p className="prose-text">{e.period}</p>
        </section>
      )}
      {e.facts && (
        <section>
          <Heading text={t.ui.establishedFacts} englishOnly lang={lang} />
          <p className="prose-text">
            <RichText text={e.facts} order={e.sourceIds} />
          </p>
        </section>
      )}
      {competing && (
        <section className="rounded-md border-l-4 border-orange-600 bg-orange-50 p-3">
          <Heading text={t.ui.competingAccounts} englishOnly={competing.fallback} lang={lang} className="text-orange-900" />
          <p className="prose-text">
            <RichText text={competing.text} order={e.sourceIds} />
          </p>
        </section>
      )}
      {e.civilianImpact && (
        <section>
          <Heading text={t.ui.civilianImpact} englishOnly lang={lang} />
          <p className="prose-text">
            <RichText text={e.civilianImpact} order={e.sourceIds} />
          </p>
        </section>
      )}
      {e.actors && e.actors.length > 0 && (
        <section>
          <Heading text={t.ui.actors} englishOnly lang={lang} />
          <ul className="space-y-1 text-sm">
            {e.actors.map((a, i) => (
              <li key={i}>
                <span className="font-medium">{a.name}</span> <span className="text-stone-500">· {a.role}</span>
                {a.attribution && a.attribution !== 'established' && (
                  <span className="ml-1 rounded bg-rose-100 px-1 text-[11px] text-rose-800">{a.attribution}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className="section-h">{t.ui.sources}</h3>
        {e.sourceIds.length === 0 ? (
          <div className="rounded-md bg-stone-100 p-2 text-sm text-stone-600">
            <strong>{t.ui.noSource}.</strong> {t.ui.noSourceNote}
          </div>
        ) : (
          <ol className="space-y-1.5 text-[13px] leading-snug">
            {e.sourceIds.map((id, i) => {
              const s = sources[id];
              return (
                <li key={id} id={`src-${id}`} className="flex gap-1.5">
                  <span className="font-semibold text-red-800">[{i + 1}]</span>
                  <span>
                    {s?.author && <span className="text-stone-600">{s.author}. </span>}
                    {s?.title ?? id}
                    {s?.date && <span className="text-stone-500"> ({s.date})</span>}
                    {s?.url && (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center text-red-800 hover:underline">
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <footer className="flex flex-wrap gap-2 border-t border-stone-200 pt-3 text-xs">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2 py-1 hover:bg-stone-100"
        >
          <Link2 size={13} /> {copied ? t.ui.copied : t.ui.copyLink}
        </button>
        <a href={issueUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-md border border-stone-300 px-2 py-1 hover:bg-stone-100">
          {t.ui.reportError}
        </a>
        <span className="ml-auto self-center font-mono text-[10px] text-stone-400">{e.id}</span>
      </footer>
    </article>
  );
}

export function EventDrawer({ place, placeEvents, event, places, sources, lang, onSelectEvent, onClose }: Props) {
  const t = STRINGS[lang];
  if (!place && !event) return null;
  const evPlace = event ? places[event.placeId] : place ?? undefined;

  return (
    <aside className="drawer flex flex-col bg-[#fbfaf7] shadow-2xl" aria-label="Details">
      <div className="flex items-center justify-between gap-2 border-b border-stone-200 px-4 py-2.5">
        {event && place ? (
          <button type="button" onClick={() => onSelectEvent(null)} className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-stone-900">
            <ArrowLeft size={16} /> {t.ui.back}
          </button>
        ) : (
          <span className="truncate text-sm font-semibold">
            {place && (lang === 'bn' ? place.name.bn : place.name.en)}
          </span>
        )}
        <button type="button" onClick={onClose} aria-label={t.ui.close} className="rounded p-1 text-stone-500 hover:bg-stone-200">
          <X size={18} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {event ? (
          <EventDetail e={event} place={evPlace} sources={sources} lang={lang} />
        ) : place ? (
          <div className="space-y-3">
            <p className="text-xs text-stone-500">
              {t.ui.eventsHere(placeEvents.length)} · {t.placePrecisionNotes[place.precision]}
            </p>
            {placeEvents.length === 0 && <p className="text-sm text-stone-500">{t.ui.emptyFilter}</p>}
            <ul className="divide-y divide-stone-200">
              {placeEvents.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => onSelectEvent(e.id)} className="group w-full py-2.5 text-left">
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-500 tabular-nums">
                      <span className="h-2 w-2 rounded-full" style={{ background: LAYER_COLORS[e.layer] }} />
                      {formatEventDate(e, lang)}
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: VERIFICATION_COLORS[e.verification] }} title={t.verification[e.verification]} />
                      <span>{t.verification[e.verification]}</span>
                    </div>
                    <div className="text-sm font-medium leading-snug text-stone-900 group-hover:underline">
                      {pick(e.title, lang).text}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
