/** The stores' own colors, from shared/theme.css and shared/store.css. Blood is coral and Next.js is sky, everywhere. */
export const color = {
  ink: '#0b0c0a', raised: '#171914', slab: '#23261e', rule: '#34382e', bar: '#7c8275',
  text: '#f4f5f0', muted: '#a9aea1', lime: '#c8ff3d',
  blood: '#ff554b', next: '#8ecbff', amber: '#ffb347', pink: '#ffb3c7',
} as const;
export const font = {
  text: "'Archivo', system-ui, sans-serif",
  display: "'Archivo Narrow', 'Archivo', sans-serif",
  mono: "'MesloLGS Nerd Font Mono', 'MesloLGS NF', Menlo, monospace",
  term: "'SF Mono', 'SFMono-Regular', ui-monospace, Menlo, monospace",
} as const;
export type Side = 'blood' | 'next';
export const nameOf = { blood: 'Blood', next: 'Next.js' } as const;
