import type { Layer, PlacePrecision, Verification } from '../types/archive';
import type { Lang } from '../state/urlState';

interface Dict {
  appTitle: string;
  tagline: string;
  layers: Record<Layer, string>;
  layerNotes: Record<Layer, string>;
  verification: Record<Verification, string>;
  verificationNotes: Record<Verification, string>;
  placePrecision: Record<PlacePrecision, string>;
  placePrecisionNotes: Record<PlacePrecision, string>;
  types: Record<string, string>;
  ui: {
    filters: string;
    layersHeading: string;
    verificationHeading: string;
    timeline: string;
    play: string;
    pause: string;
    reset: string;
    allYears: string;
    eventsShown: (n: number) => string;
    eventsHere: (n: number) => string;
    back: string;
    close: string;
    summary: string;
    establishedFacts: string;
    competingAccounts: string;
    civilianImpact: string;
    actors: string;
    sources: string;
    noSource: string;
    noSourceNote: string;
    location: string;
    englishOnly: string;
    about: string;
    reportError: string;
    copyLink: string;
    copied: string;
    period: string;
    comingSoon: string;
    legend: string;
    emptyFilter: string;
    draft: string;
    draftNote: string;
    pending1971: string;
    machineBn: string;
    loading: string;
    loadError: string;
  };
  presets: { label: string; from: number; to: number }[];
}

const en: Dict = {
  appTitle: 'Bangla Archive Map',
  tagline: 'Sourced events in Bangladesh history, with their verification shown',
  layers: { '1971': '1971 Liberation War', memory: 'Politics of memory', cht: 'Chittagong Hill Tracts' },
  layerNotes: {
    '1971': 'Battles, killing fields and memorials of 1971.',
    memory: 'Constitutional, legal and political turning points that shaped how 1971 is remembered.',
    cht: 'Three centuries of the Hill Tracts: administration, conflict, the 1997 Accord and after.',
  },
  verification: {
    verified: 'Verified',
    corroborated: 'Corroborated',
    reported: 'Reported',
    contested: 'Contested',
    disputed_attribution: 'Disputed attribution',
    unverified: 'Unverified',
  },
  verificationNotes: {
    verified: 'Confirmed from a primary document or official text.',
    corroborated: 'Supported by two or more independent sources.',
    reported: 'Reported by one source, or by secondary sources only.',
    contested: 'Sources disagree on what happened or when.',
    disputed_attribution: 'The event is established; who was responsible is disputed.',
    unverified: 'A lead that has not yet been checked.',
  },
  placePrecision: { site: 'Exact site', locality: 'Village / town', upazila: 'Upazila level', district: 'District level', region: 'Region level', country: 'National' },
  placePrecisionNotes: {
    site: 'Marker is at the site (approximate to a few hundred metres).',
    locality: 'Marker is at the village or town the source names, not the exact spot.',
    upazila: 'The village could not be located on the map data. Marker is at the upazila centre or town.',
    district: 'The source names the district, not a site. Marker is at the district centre.',
    region: 'The source names a region. Marker is at its approximate centre.',
    country: 'National in scope. Marker is at the capital.',
  },
  types: {},
  ui: {
    filters: 'Filters',
    layersHeading: 'Layers',
    verificationHeading: 'Verification',
    timeline: 'Timeline',
    play: 'Play',
    pause: 'Pause',
    reset: 'Reset',
    allYears: 'All years',
    eventsShown: (n) => `${n} event${n === 1 ? '' : 's'} shown`,
    eventsHere: (n) => `${n} event${n === 1 ? '' : 's'} here`,
    back: 'Back',
    close: 'Close',
    summary: 'Summary',
    establishedFacts: 'Established facts',
    competingAccounts: 'Competing accounts',
    civilianImpact: 'Civilian impact',
    actors: 'Actors',
    sources: 'Sources',
    noSource: 'No source linked yet',
    noSourceNote: 'The research database has no source linked to this event yet. Treat it with care.',
    location: 'Location',
    englishOnly: 'English only',
    about: 'About & method',
    reportError: 'Report an error',
    copyLink: 'Copy link',
    copied: 'Copied',
    period: 'Period',
    comingSoon: 'coming soon',
    legend: 'Marker size = number of events. Filled = site or district; ring = region or national.',
    emptyFilter: 'No events match these filters.',
    draft: 'Draft',
    draftNote: 'Unreviewed draft. Local preview only; not published.',
    pending1971: 'Battles, killing fields and memorials of 1971. Under review; not yet published.',
    machineBn: '',
    loading: 'Loading…',
    loadError: 'Could not load data',
  },
  presets: [
    { label: '1947', from: 1940, to: 1950 },
    { label: '1971', from: 1971, to: 1971 },
    { label: 'CHT conflict 1975–97', from: 1975, to: 1997 },
    { label: '1997 Accord', from: 1997, to: 1998 },
    { label: '2024', from: 2024, to: 2024 },
  ],
};

const bn: Dict = {
  appTitle: 'বাংলা আর্কাইভ ম্যাপ',
  tagline: 'বাংলাদেশের ইতিহাসের সূত্রসহ ঘটনা, যাচাইয়ের মাত্রাসহ',
  layers: { '1971': '১৯৭১ মুক্তিযুদ্ধ', memory: 'স্মৃতির রাজনীতি', cht: 'পার্বত্য চট্টগ্রাম' },
  layerNotes: {
    '1971': '১৯৭১-এর যুদ্ধক্ষেত্র, বধ্যভূমি ও স্মৃতিসৌধ।',
    memory: 'যে সাংবিধানিক, আইনি ও রাজনৈতিক মোড় ১৯৭১-এর স্মৃতিকে রূপ দিয়েছে।',
    cht: 'পার্বত্য চট্টগ্রামের তিন শতাব্দী: প্রশাসন, সংঘাত, ১৯৯৭-এর চুক্তি ও তার পর।',
  },
  verification: {
    verified: 'যাচাইকৃত',
    corroborated: 'সমর্থিত',
    reported: 'প্রতিবেদিত',
    contested: 'বিতর্কিত',
    disputed_attribution: 'দায় নিয়ে বিতর্ক',
    unverified: 'অযাচাইকৃত',
  },
  verificationNotes: {
    verified: 'প্রাথমিক দলিল বা সরকারি পাঠ থেকে নিশ্চিত।',
    corroborated: 'দুই বা ততোধিক স্বাধীন সূত্রে সমর্থিত।',
    reported: 'একটি সূত্রে বা কেবল মাধ্যমিক সূত্রে প্রতিবেদিত।',
    contested: 'কী ঘটেছে বা কখন, তা নিয়ে সূত্রগুলো একমত নয়।',
    disputed_attribution: 'ঘটনাটি প্রতিষ্ঠিত; দায় কার, তা নিয়ে বিতর্ক আছে।',
    unverified: 'এখনো যাচাই করা হয়নি এমন সূত্র।',
  },
  placePrecision: { site: 'নির্দিষ্ট স্থান', locality: 'গ্রাম / শহর', upazila: 'উপজেলা পর্যায়', district: 'জেলা পর্যায়', region: 'অঞ্চল পর্যায়', country: 'জাতীয়' },
  placePrecisionNotes: {
    site: 'চিহ্নটি স্থানেই (কয়েকশো মিটার পর্যন্ত আনুমানিক)।',
    locality: 'চিহ্নটি সূত্রে উল্লিখিত গ্রাম বা শহরে, নির্দিষ্ট স্থানে নয়।',
    upazila: 'মানচিত্রের তথ্যে গ্রামটি পাওয়া যায়নি। চিহ্নটি উপজেলার কেন্দ্রে বা সদরে।',
    district: 'সূত্রে জেলার নাম আছে, নির্দিষ্ট স্থান নয়। চিহ্নটি জেলার কেন্দ্রে।',
    region: 'সূত্রে অঞ্চলের নাম আছে। চিহ্নটি আনুমানিক কেন্দ্রে।',
    country: 'জাতীয় পর্যায়ের ঘটনা। চিহ্নটি রাজধানীতে।',
  },
  types: {
    political: 'রাজনৈতিক',
    legal: 'আইনি',
    military: 'সামরিক',
    administrative: 'প্রশাসনিক',
    communal: 'সাম্প্রদায়িক',
    diplomatic: 'কূটনৈতিক',
    economic: 'অর্থনৈতিক',
    humanitarian: 'মানবিক',
    constitutional: 'সাংবিধানিক',
    armed_attack: 'সশস্ত্র হামলা',
    civilian_harm: 'বেসামরিক ক্ষতি',
    agreement: 'চুক্তি',
    election: 'নির্বাচন',
    judicial_review: 'বিচারিক পর্যালোচনা',
    memorial: 'স্মৃতিস্তম্ভ',
    administrative_period: 'প্রশাসনিক পর্ব',
    administrative_transition: 'প্রশাসনিক পরিবর্তন',
    armed_clash: 'সশস্ত্র সংঘর্ষ',
    armed_incident: 'সশস্ত্র ঘটনা',
    arrest: 'গ্রেপ্তার',
    border_spillover: 'সীমান্তে প্রভাব',
    ceasefire: 'যুদ্ধবিরতি',
    commemorative_policy: 'স্মরণনীতি',
    community_statement: 'সম্প্রদায়ের বিবৃতি',
    diplomatic_statement: 'কূটনৈতিক বিবৃতি',
    displacement: 'বাস্তুচ্যুতি',
    economic_disruption: 'অর্থনৈতিক বিঘ্ন',
    negotiation: 'আলোচনা',
    offensive: 'সামরিক অভিযান',
    parliamentary_transition: 'সংসদীয় পরিবর্তন',
    policy_dispute: 'নীতিগত বিরোধ',
    political_transition: 'রাজনৈতিক পালাবদল',
    political_violence: 'রাজনৈতিক সহিংসতা',
    protest: 'প্রতিবাদ',
    statement: 'বিবৃতি',
    territorial_change: 'ভূখণ্ডগত পরিবর্তন',
  },
  ui: {
    filters: 'ফিল্টার',
    layersHeading: 'স্তর',
    verificationHeading: 'যাচাই',
    timeline: 'সময়রেখা',
    play: 'চালান',
    pause: 'থামান',
    reset: 'রিসেট',
    allYears: 'সব বছর',
    eventsShown: (n) => `${n.toLocaleString('bn-BD')}টি ঘটনা দেখানো হচ্ছে`,
    eventsHere: (n) => `এখানে ${n.toLocaleString('bn-BD')}টি ঘটনা`,
    back: 'ফিরে যান',
    close: 'বন্ধ',
    summary: 'সারসংক্ষেপ',
    establishedFacts: 'প্রতিষ্ঠিত তথ্য',
    competingAccounts: 'ভিন্ন বিবরণ',
    civilianImpact: 'বেসামরিক প্রভাব',
    actors: 'সংশ্লিষ্ট পক্ষ',
    sources: 'সূত্র',
    noSource: 'এখনো কোনো সূত্র যুক্ত নেই',
    noSourceNote: 'গবেষণা ডেটাবেসে এই ঘটনার সঙ্গে এখনো কোনো সূত্র যুক্ত নেই। সতর্কভাবে পড়ুন।',
    location: 'অবস্থান',
    englishOnly: 'শুধু ইংরেজি',
    about: 'পরিচিতি ও পদ্ধতি',
    reportError: 'ভুল জানান',
    copyLink: 'লিংক কপি',
    copied: 'কপি হয়েছে',
    period: 'সময়কাল',
    comingSoon: 'শীঘ্রই',
    legend: 'চিহ্নের আকার = ঘটনার সংখ্যা। ভরা = স্থান বা জেলা; বৃত্ত = অঞ্চল বা জাতীয়।',
    emptyFilter: 'এই ফিল্টারে কোনো ঘটনা নেই।',
    draft: 'খসড়া',
    draftNote: 'পর্যালোচনা হয়নি এমন খসড়া। শুধু স্থানীয় প্রিভিউ; প্রকাশিত নয়।',
    pending1971: '১৯৭১-এর যুদ্ধক্ষেত্র, বধ্যভূমি ও স্মৃতিসৌধ। পর্যালোচনা চলছে; এখনো প্রকাশিত নয়।',
    machineBn: 'শিরোনামের বাংলা অনুবাদ এআই দিয়ে করা; এখনো পর্যালোচিত নয়।',
    loading: 'লোড হচ্ছে…',
    loadError: 'তথ্য লোড করা যায়নি',
  },
  presets: [
    { label: '১৯৪৭', from: 1940, to: 1950 },
    { label: '১৯৭১', from: 1971, to: 1971 },
    { label: 'পার্বত্য সংঘাত ১৯৭৫–৯৭', from: 1975, to: 1997 },
    { label: '১৯৯৭ চুক্তি', from: 1997, to: 1998 },
    { label: '২০২৪', from: 2024, to: 2024 },
  ],
};

export const STRINGS: Record<Lang, Dict> = { en, bn };

export function typeLabel(type: string, lang: Lang): string {
  const t = STRINGS[lang].types[type];
  if (t) return t;
  const h = type.replace(/_/g, ' ');
  return h.charAt(0).toUpperCase() + h.slice(1);
}
