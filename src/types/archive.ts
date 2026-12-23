export type Layer = 'cht' | '1971' | 'memory';
export const LAYERS: Layer[] = ['1971', 'memory', 'cht'];

export type Verification =
  | 'verified'
  | 'corroborated'
  | 'reported'
  | 'contested'
  | 'disputed_attribution'
  | 'unverified';
export const VERIFICATIONS: Verification[] = [
  'verified',
  'corroborated',
  'reported',
  'contested',
  'disputed_attribution',
  'unverified',
];

export type DatePrecision = 'day' | 'month' | 'year' | 'range';
export type PlacePrecision = 'site' | 'locality' | 'upazila' | 'district' | 'region' | 'country';

export interface Localized {
  en: string;
  bn?: string;
}

export interface Actor {
  name: string;
  role: string;
  attribution: string | null;
}

export interface ArchiveEvent {
  id: string;
  layer: Layer;
  title: Localized;
  type: string;
  start: string;
  end: string | null;
  precision: DatePrecision;
  placeId: string;
  summary: Localized;
  facts: string | null;
  competingAccounts: string | null;
  competingAccountsBn?: string;
  civilianImpact: string | null;
  verification: Verification;
  sourceIds: string[];
  actors?: Actor[];
  period?: string | null;
  /** Some Bangla text is an unreviewed machine translation. */
  bnMachine?: boolean;
  /** Unreviewed row, present only in local --include-drafts builds. */
  draft?: boolean;
}

export interface Place {
  id: string;
  name: { en: string; bn: string };
  lat: number;
  lng: number;
  precision: PlacePrecision;
  parentId: string | null;
  coordSource: string;
}

export interface Source {
  id: string;
  title: string;
  author: string | null;
  url: string | null;
  date: string | null;
  type: string | null;
}

export interface ArchiveMeta {
  drafts?: boolean;
  counts: Record<string, number>;
  sourceRepos: Record<string, string>;
}

export interface ArchiveData {
  events: ArchiveEvent[];
  places: Record<string, Place>;
  sources: Record<string, Source>;
  meta: ArchiveMeta;
}
