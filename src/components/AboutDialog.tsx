import { X } from 'lucide-react';
import type { ArchiveMeta } from '../types/archive';
import { REPO_URL } from '../config/theme';
import type { Lang } from '../state/urlState';
import { STRINGS } from '../i18n/strings';
import { toBnDigits } from '../lib/dates';

interface Props {
  meta: ArchiveMeta;
  lang: Lang;
  onClose: () => void;
}

function AboutEn({ meta }: { meta: ArchiveMeta }) {
  const n71 = meta.counts['1971'] ?? 0;
  return (
    <>
          <p>
            This map shows events from research on the history of Bangladesh. Each marker groups the events recorded at
            one place. Every event carries a verification grade, and where sources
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
            <li>
              1971 war sites —{' '}
              {n71 > 0
                ? `${n71} battles, killing fields and memorials, compiled for this map from Banglapedia, newspapers and other cited sources.`
                : 'under review; published only after human review.'}
            </li>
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
          <h3 className="section-h">Translation</h3>
          <p>
            Bangla event titles were translated with AI and have not all been reviewed. Where a section has no Bangla
            text yet, the English is shown and marked. If the two differ, rely on the English and its sources.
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
    </>
  );
}

function AboutBn({ meta }: { meta: ArchiveMeta }) {
  const num = (n: number) => toBnDigits(n);
  const n71 = meta.counts['1971'] ?? 0;
  return (
    <>
          <p>
            এই মানচিত্রে বাংলাদেশের ইতিহাস নিয়ে গবেষণা থেকে নেওয়া ঘটনা দেখানো হয়েছে। প্রতিটি চিহ্নে একটি স্থানের ঘটনাগুলো
            একসঙ্গে থাকে। প্রতিটি ঘটনার সঙ্গে যাচাইয়ের মাত্রা দেওয়া আছে। সূত্রগুলো একমত না হলে কোনো একটিকে বেছে না নিয়ে
            মূল বিবরণের পাশে ভিন্ন বিবরণও দেখানো হয়।
          </p>
          <h3 className="section-h">তথ্য</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <a className="text-red-800 underline" target="_blank" rel="noopener noreferrer" href={meta.sourceRepos.cht}>
                পার্বত্য চট্টগ্রামের ভূরাজনীতি গবেষণা
              </a>
              : {num(meta.counts.cht)}টি ঘটনা, সূত্র, দাবি ও সংশ্লিষ্ট পক্ষসহ।
            </li>
            <li>
              <a className="text-red-800 underline" target="_blank" rel="noopener noreferrer" href={meta.sourceRepos.memory}>
                ১৯৭১ স্মরণের রাজনীতি
              </a>
              : {num(meta.counts.memory)}টি সাংবিধানিক ও রাজনৈতিক ঘটনা। ওই প্রকল্পের A/B/C মান এখানে যথাক্রমে যাচাইকৃত,
              প্রতিবেদিত ও অযাচাইকৃত হিসেবে দেখানো হয়েছে।
            </li>
            <li>
              ১৯৭১-এর যুদ্ধস্থান:{' '}
              {n71 > 0
                ? `${num(n71)}টি যুদ্ধ, বধ্যভূমি ও স্মৃতিসৌধ; বাংলাপিডিয়া, সংবাদপত্র ও উল্লিখিত অন্যান্য সূত্র থেকে এই মানচিত্রের জন্য সংকলিত।`
                : 'পর্যালোচনা চলছে; মানুষের পর্যালোচনার পরই প্রকাশ করা হবে।'}
            </li>
          </ul>
          <h3 className="section-h">অবস্থান</h3>
          <p>
            অধিকাংশ সূত্রে নির্দিষ্ট স্থানের বদলে জেলা বা অঞ্চলের নাম আছে। এসব ঘটনা জেলা বা অঞ্চলের কেন্দ্রে দেখানো হয় এবং
            তা উল্লেখ করা থাকে; সেখানে চিহ্ন থাকার মানে এই নয় যে ঘটনাটি ঠিক ওই জায়গায় ঘটেছে। জেলার সীমানা geoBoundaries থেকে
            নেওয়া (বাংলাদেশ পরিসংখ্যান ব্যুরো, OCHA ROAP; CC BY 3.0 IGO)।
          </p>
          <h3 className="section-h">যেভাবে তৈরি</h3>
          <p>
            গবেষণাগুলো এআই-সহায়ক টুল দিয়ে সংকলিত এবং সূত্রের সঙ্গে মিলিয়ে দেখা হয়েছে, তবে এখনো স্বাধীন বিশেষজ্ঞ পর্যালোচনা
            হয়নি। প্রতিটি ঘটনাকে চূড়ান্ত সিদ্ধান্ত নয়, সূত্রে পৌঁছানোর পথ হিসেবে পড়ুন। যেসব ঘটনার সঙ্গে সূত্র যুক্ত নেই,
            সেগুলো চিহ্নিত করা আছে।
          </p>
          <h3 className="section-h">অনুবাদ</h3>
          <p>
            ঘটনার বাংলা শিরোনাম এআই দিয়ে অনুবাদ করা; সব এখনো পর্যালোচিত হয়নি। যে অংশের বাংলা নেই, সেখানে ইংরেজি পাঠ দেখানো
            হয় এবং তা উল্লেখ করা থাকে। দুই ভাষায় পার্থক্য থাকলে ইংরেজি পাঠ ও তার সূত্রের ওপর নির্ভর করুন।
          </p>
          <h3 className="section-h">বিষয়বস্তু সম্পর্কে</h3>
          <p>
            কিছু ঘটনায় বেসামরিক মানুষের ওপর সহিংসতার বিবরণ আছে। মানচিত্রে নিহত বা নির্যাতিতদের কোনো ছবি নেই, এবং হতাহতের
            সংখ্যা কেবল উদ্ধৃত সূত্র অনুযায়ী দেওয়া হয়েছে।
          </p>
          <p>
            ভুল পেলে ঘটনার আইডি ও সূত্রসহ{' '}
            <a className="text-red-800 underline" target="_blank" rel="noopener noreferrer" href={`${REPO_URL}/issues/new`}>
              গিটহাবে জানান
            </a>
            ।
          </p>
    </>
  );
}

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
        <div className="space-y-3 text-sm leading-relaxed text-stone-700">
          {lang === 'bn' ? <AboutBn meta={meta} /> : <AboutEn meta={meta} />}
        </div>
      </div>
    </div>
  );
}
