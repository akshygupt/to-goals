// Font choices for Settings. Each pairs a body font with a heading ("display") font.
// The @font-face rules come from @fontsource (imported in main.tsx); a font file only
// downloads once it is actually used.
//
// displayScale enlarges headings so they match the letter size of Press Start 2P,
// which the base CSS sizes are tuned for. `pixel` fonts keep crisp, unsmoothed edges.
export type FontChoice = {
  key: string;
  name: string;
  body: string;
  display: string;
  displayScale: number;
  pixel: boolean;
};

export const FONTS: FontChoice[] = [
  // Pixel
  { key: 'arcade-jersey', name: 'Arcade', body: "'Jersey 10'", display: "'Press Start 2P'", displayScale: 1, pixel: true },
  { key: 'pixelify', name: 'Pixelify', body: "'Pixelify Sans'", display: "'Press Start 2P'", displayScale: 1, pixel: true },
  { key: 'arcade', name: '8-bit', body: "'Press Start 2P'", display: "'Press Start 2P'", displayScale: 1, pixel: true },
  { key: 'terminal', name: 'Terminal', body: "'VT323'", display: "'VT323'", displayScale: 1.9, pixel: true },
  { key: 'silkscreen', name: 'Silkscreen', body: "'Silkscreen'", display: "'Silkscreen'", displayScale: 1.35, pixel: true },
  { key: 'jersey', name: 'Jersey', body: "'Jersey 10'", display: "'Jersey 10'", displayScale: 1.8, pixel: true },
  { key: 'tiny', name: 'Tiny', body: "'Tiny5'", display: "'Tiny5'", displayScale: 1.6, pixel: true },
  { key: 'handjet', name: 'Handjet', body: "'Handjet'", display: "'Handjet'", displayScale: 1.8, pixel: true },
  // Other styles
  { key: 'marquee', name: 'Marquee', body: "'Bungee'", display: "'Bungee'", displayScale: 1.3, pixel: false },
  { key: 'fantasy', name: 'Fantasy', body: "'MedievalSharp'", display: "'Cinzel Decorative'", displayScale: 1.45, pixel: false },
  { key: 'comic', name: 'Comic Sans', body: "'Comic Sans MS', 'Comic Neue'", display: "'Comic Sans MS', 'Comic Neue'", displayScale: 1.45, pixel: false },
  { key: 'ubuntu', name: 'Ubuntu', body: "'Ubuntu'", display: "'Ubuntu'", displayScale: 1.45, pixel: false },
  { key: 'nunito', name: 'Nunito', body: "'Nunito'", display: "'Nunito'", displayScale: 1.5, pixel: false },
  { key: 'fredoka', name: 'Fredoka', body: "'Fredoka'", display: "'Fredoka'", displayScale: 1.5, pixel: false },
  { key: 'handwritten', name: 'Handwritten', body: "'Caveat'", display: "'Caveat'", displayScale: 1.9, pixel: false },
  { key: 'elegant', name: 'Elegant', body: "'Playfair Display'", display: "'Playfair Display'", displayScale: 1.45, pixel: false },
  { key: 'typewriter', name: 'Typewriter', body: "'Space Mono'", display: "'Space Mono'", displayScale: 1.35, pixel: false },
];

export const DEFAULT_FONT = 'arcade-jersey';
export const fontByKey = (key: string) => FONTS.find((f) => f.key === key) ?? FONTS[0];
