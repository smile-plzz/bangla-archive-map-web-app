import type { Layer, Verification } from '../types/archive';

export const LAYER_COLORS: Record<Layer, string> = {
  '1971': '#b91c1c',
  memory: '#15803d',
  cht: '#0e7490',
};

export const VERIFICATION_COLORS: Record<Verification, string> = {
  verified: '#047857',
  corroborated: '#0f766e',
  reported: '#b45309',
  contested: '#c2410c',
  disputed_attribution: '#be123c',
  unverified: '#475569',
};

/** Bangladesh plus the CHT borderlands. */
export const INITIAL_BOUNDS: [[number, number], [number, number]] = [
  [87.9, 20.3],
  [93.4, 26.7],
];

export const REPO_URL = 'https://github.com/smile-plzz/bangla-archive-map-web-app';
