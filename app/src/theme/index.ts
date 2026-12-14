import { Platform } from 'react-native';

/** Paleta cálida: cocina de abuela, no app de banco. */
export const colors = {
  bg: '#FBF3E6',
  card: '#FFFFFF',
  ink: '#2E2520',
  inkSoft: '#6E6058',
  line: '#EADCC8',
  primary: '#C4532F', // pimentón
  primarySoft: '#F7DDD2',
  green: '#4F7D4A', // huerta
  greenSoft: '#E1EDDB',
  amber: '#C98A12',
  amberSoft: '#FBEBC8',
  red: '#B3261E',
};

export const radius = { s: 10, m: 16, l: 24, pill: 999 };
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

export const fonts = {
  title: Platform.select({ web: 'Georgia, "Times New Roman", serif', ios: 'Georgia', default: 'serif' }),
  body: Platform.select({ web: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', default: undefined }),
};

export const MAX_WIDTH = 560;
