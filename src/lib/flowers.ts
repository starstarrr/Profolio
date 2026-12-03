// PetalPal's own painted flower clusters (mobile/assets/garden/flower-clusters in Jastrevia/Petalpal),
// one per species, resized for this page into public/petalpal/flowers. 'm' is the garden size, 's' the mood picker.
const file = (code: string) => code.toLowerCase().replace(/_/g, '-');
/** An <img> of a species' painted cluster. Decorative: the flower's name is always given in text. */
export function flowerImg(code: string, size: 'm' | 's' = 'm', cls = '') {
  const src = size === 's' ? `/petalpal/flowers/s/${file(code)}.webp` : `/petalpal/flowers/${file(code)}.webp`;
  return `<img class="flw ${cls}" src="${src}" alt="" decoding="async"${size === 's' ? ' loading="lazy"' : ''} draggable="false" />`;
}
// colorAccent names from SECONDARY_FLOWER_MODIFIERS, drawn as these colours.
export const ACCENT_HEX: Record<string, string> = {
  PEARL_GOLD: '#f1dc9a', BRIGHT_CORAL: '#ff7f66', EMBER_RED: '#e2553d', SHARP_ORANGE: '#f28a2e', WARM_CREAM: '#fff1c9',
  MIXED_VIOLET: '#a58ad6', IRIDESCENT_BLUE: '#6fc6e8', MUTED_BLUE: '#8fa9c4', COOL_GREEN: '#8cc9a0', VIVID_GOLD: '#ffc400',
  COOL_DARK_EDGE: '#5a6788', WARM_GOLD: '#f5b941', SUNLIT_YELLOW: '#ffdd4a', SOFT_PINK: '#f7a8c0', DAWN_GOLD: '#ffc27a',
  SILVER_BLUE: '#b8cde0', COOL_BLUE: '#6fa8dc', CONTRAST_POP: '#ff4fa3',
};
// visualEffect names grouped into the few ways this page animates them.
export function effectKind(effect: string | null) {
  if (!effect) return 'none';
  if (/RAIN|DEW/.test(effect)) return 'rain';
  if (/MOTES|SPORES/.test(effect)) return 'motes';
  if (/SPARKLE|SPARK/.test(effect)) return 'sparkle';
  if (/SUNLIGHT|RISING/.test(effect)) return 'sun';
  if (/MIST|FLICKER/.test(effect)) return 'mist';
  if (/PETAL_DRIFT/.test(effect)) return 'drift';
  return 'glow';
}
export const pretty = (s: string | null) => (s ? s.toLowerCase().replace(/_/g, ' ') : '');
