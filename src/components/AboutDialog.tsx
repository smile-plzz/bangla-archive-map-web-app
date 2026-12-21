import { X } from 'lucide-react';
import type { ArchiveMeta } from '../types/archive';
import { REPO_URL } from '../config/theme';
import type { Lang } from '../state/urlState';
import { STRINGS } from '../i18n/strings';

interface Props {
  meta: ArchiveMeta;
  lang: Lang;
  onClose: () => void;
}

/** Method notes stay in English for v0.x; the Bangla version needs human translation. */
export function AboutDialog({ meta, lang, onClose }: Props) {
  const t = STRINGS[lang];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-lg bg-[#fbfaf7] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between">
          <h2 className="font-serif text-2xl font-semibold">{t.ui.about}</h2>
          <button type="button" onClick={onClose} aria-label={t.ui.close} className="rounded p-1 hover:bg-stone-200">
            <X size={18} />
          </button>
        </div>
        {lang === 'bn' && <p className="mb-3 text-xs text-stone-500">{t.ui.englishOnly}</p>}
        <div className="space-y-3 text-sm leading-relaxed text-stone-700">
          <p>
            This map shows events from two research projects on Bangladesh. Each marker groups the events recorded at
            one place. Every event carries the verification grade given in its source project, and where sources
            disagree, the competing account is shown next to the main one rather than resolved.
          </p>
          <h3 className="section-h">Data</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <a className="text-red-800 underline" href={meta.sourceRepos.cht} target="_blank" rel="noopener noreferrer">
                Chittagong Hill Tracts geopolitics research
              </a>{' '}
              — {meta.counts.cht} events, with sources, claims and actors.
            </li>
            <li>
              <a className="text-red-800 underline" href={meta.sourceRepos.memory} target="_blank" rel="noopener noreferrer">
                Politics of remembering 1971
              </a>{' '}
              — {meta.counts.memory} constitutional and political events. Its A/B/C source grades are shown as Verified /
              Reported / Unverified.
            </li>
            <li>1971 war sites — in research; published only after human review.</li>
          </ul>
          <h3 className="section-h">Locations</h3>
          <p>
            Most sources name a district or region, not a site. Those events are placed at the district or region
            centre and labelled as such: a marker there does not mean the event happened at that point. District
            boundaries are from geoBoundaries (Bangladesh Bureau of Statistics, OCHA ROAP; CC BY 3.0 IGO).
          </p>
          <h3 className="section-h">How this was made</h3>
          <p>
            The research projects were compiled with AI-assisted tools and audited against their sources, but have not
            yet had independent expert review. Read every event as a pointer to its sources, not a final finding.
            Events with no linked source are marked.
          </p>
          <h3 className="section-h">Content note</h3>
          <p>
            Some events describe violence against civilians. The map uses no images of victims, and casualty figures
            are given only as stated by the cited sources.
          </p>
          <p>
            Found an error?{' '}
            <a className="text-red-800 underline" href={`${REPO_URL}/issues/new`} target="_blank" rel="noopener noreferrer">
              Open an issue
            </a>{' '}
            with the event ID and a source.
          </p>
        </div>
      </div>
    </div>
  );
}
