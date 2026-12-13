export type Palette = { bg: string; fg: string; accent: string; soft: string };

/** Each section owns a palette; root CSS vars are scrubbed between them. */
export const palettes = {
  lait: { bg: '#ECEEE5', fg: '#243022', accent: '#56664F', soft: '#DCE0D2' },
  sauge: { bg: '#4F5E48', fg: '#EEF0E7', accent: '#C9D4BA', soft: '#5E6E56' },
  argile: { bg: '#DDD0B7', fg: '#2C2A1E', accent: '#56664F', soft: '#CFC0A2' },
  argileVerte: { bg: '#A9B79C', fg: '#1E2A1B', accent: '#3F5038', soft: '#9AAA8C' },
  lavande: { bg: '#BFB5D4', fg: '#272140', accent: '#564A7A', soft: '#AFA4C7' },
  charbon: { bg: '#363832', fg: '#E8EAE0', accent: '#B7C2A6', soft: '#464941' },
  miel: { bg: '#E6D5A6', fg: '#3A2E14', accent: '#7A6328', soft: '#D9C590' },
  bain: { bg: '#A3B09A', fg: '#1C271A', accent: '#2F3D2B', soft: '#95A38B' },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof palettes;

export const toVars = (p: Palette) => ({
  '--bg': p.bg,
  '--fg': p.fg,
  '--accent': p.accent,
  '--soft': p.soft,
});
