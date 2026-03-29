/** A palette is just an array of 0xRRGGBB colors. */
export type Palette = readonly number[];

/** Custom 16-color Vocssel palette — dark, moody, retro. */
export const VOCSSEL16: Palette = [
  0x0a0a0f, // 0  void black
  0x1a1a2e, // 1  deep navy
  0x16213e, // 2  dark blue
  0x0f3460, // 3  blue
  0x533483, // 4  purple
  0xe94560, // 5  crimson
  0xf38181, // 6  salmon
  0xfce38a, // 7  gold
  0x95e1d3, // 8  seafoam
  0x3fc1c9, // 9  cyan
  0x364f6b, // 10 slate
  0x43658b, // 11 steel
  0xeaffd0, // 12 mint
  0xffffff, // 13 white
  0x8b8b8b, // 14 grey
  0x4a3728, // 15 brown
];

/** Classic Game Boy 4-color palette. */
export const GAMEBOY: Palette = [
  0x0f380f,
  0x306230,
  0x8bac0f,
  0x9bbc0f,
];

/** NES-ish 16-color palette. */
export const NES16: Palette = [
  0x000000, 0xfcfcfc, 0xf83800, 0xf87858,
  0x0058f8, 0x6888fc, 0x00a800, 0x58d854,
  0xf8b800, 0xfcf87c, 0xac00e0, 0xd070e0,
  0x00b8b8, 0x787878, 0xb8b8b8, 0xa80020,
];

/** PICO-8 palette. */
export const PICO8: Palette = [
  0x000000, 0x1d2b53, 0x7e2553, 0x008751,
  0xab5236, 0x5f574f, 0xc2c3c7, 0xfff1e8,
  0xff004d, 0xffa300, 0xffec27, 0x00e436,
  0x29adff, 0x83769c, 0xff77a8, 0xffccaa,
];
