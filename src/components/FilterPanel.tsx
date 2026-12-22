import { LAYERS, VERIFICATIONS, type ArchiveEvent, type Layer, type Verification } from '../types/archive';
import { LAYER_COLORS, VERIFICATION_COLORS } from '../config/theme';
import { STRINGS } from '../i18n/strings';
import { toBnDigits } from '../lib/dates';
import type { Lang } from '../state/urlState';

interface Props {
  all: ArchiveEvent[];
  layers: Layer[];
  verifications: Verification[];
  lang: Lang;
  onLayers: (l: Layer[]) => void;
  onVerifications: (v: Verification[]) => void;
}

function toggle<T>(list: T[], x: T): T[] {
  return list.includes(x) ? list.filter((y) => y !== x) : [...list, x];
}

export function FilterPanel({ all, layers, verifications, lang, onLayers, onVerifications }: Props) {
  const t = STRINGS[lang];
  const num = (n: number) => (lang === 'bn' ? toBnDigits(n) : String(n));
  const layerCount = (l: Layer) => all.filter((e) => e.layer === l).length;
  const verCount = (v: Verification) => all.filter((e) => e.verification === v && layers.includes(e.layer)).length;

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{t.ui.layersHeading}</legend>
        <div className="space-y-1">
          {LAYERS.map((l) => {
            const n = layerCount(l);
            return (
              <label key={l} className={`flex cursor-pointer items-start gap-2 rounded-md p-1.5 hover:bg-stone-100 ${n === 0 ? 'opacity-60' : ''}`}>
                <input
                  type="checkbox"
                  className="mt-1 accent-stone-800"
                  checked={layers.includes(l)}
                  disabled={n === 0}
                  onChange={() => onLayers(toggle(layers, l))}
                />
                <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: LAYER_COLORS[l] }} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {t.layers[l]}{' '}
                    <span className="font-normal text-stone-500">({n === 0 ? t.ui.comingSoon : num(n)})</span>
                  </span>
                  <span className="block text-xs leading-snug text-stone-500">{l === '1971' && n === 0 ? t.ui.pending1971 : t.layerNotes[l]}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{t.ui.verificationHeading}</legend>
        <div className="flex flex-wrap gap-1.5">
          {VERIFICATIONS.map((v) => {
            const on = verifications.includes(v);
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                title={t.verificationNotes[v]}
                onClick={() => onVerifications(toggle(verifications, v))}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition ${
                  on ? 'border-stone-400 bg-white' : 'border-stone-200 bg-stone-100 text-stone-400 line-through'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: VERIFICATION_COLORS[v] }} />
                {t.verification[v]} <span className="text-stone-400">{num(verCount(v))}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
