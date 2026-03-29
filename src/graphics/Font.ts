import type { Framebuffer } from '../core/Framebuffer.js';

export interface BitmapFont {
  readonly charW: number;
  readonly charH: number;
  draw(fb: Framebuffer, str: string, x: number, y: number, color: number): void;
}

// Built-in 4x6 bitmap font covering ASCII 32-126.
// Each character is 4 pixels wide, 6 pixels tall.
// Stored as a hex-encoded bitfield per character row.

const FONT_4x6: Record<number, number[]> = {};

// Encode: each row is 4 bits wide (MSB = leftmost pixel).
function def(code: number, ...rows: number[]) {
  FONT_4x6[code] = rows;
}

// Space
def(32, 0, 0, 0, 0, 0, 0);
// !
def(33, 0b0100, 0b0100, 0b0100, 0b0000, 0b0100, 0b0000);
// "
def(34, 0b1010, 0b1010, 0, 0, 0, 0);
// #
def(35, 0b1010, 0b1110, 0b1010, 0b1110, 0b1010, 0);
// $
def(36, 0b0110, 0b1100, 0b0110, 0b0010, 0b1100, 0);
// %
def(37, 0b1010, 0b0010, 0b0100, 0b1000, 0b1010, 0);
// &
def(38, 0b0100, 0b1010, 0b0100, 0b1010, 0b0110, 0);
// '
def(39, 0b0100, 0b0100, 0, 0, 0, 0);
// (
def(40, 0b0010, 0b0100, 0b0100, 0b0100, 0b0010, 0);
// )
def(41, 0b1000, 0b0100, 0b0100, 0b0100, 0b1000, 0);
// *
def(42, 0b1010, 0b0100, 0b1010, 0, 0, 0);
// +
def(43, 0, 0b0100, 0b1110, 0b0100, 0, 0);
// ,
def(44, 0, 0, 0, 0b0100, 0b1000, 0);
// -
def(45, 0, 0, 0b1110, 0, 0, 0);
// .
def(46, 0, 0, 0, 0, 0b0100, 0);
// /
def(47, 0b0010, 0b0010, 0b0100, 0b1000, 0b1000, 0);

// 0-9
def(48, 0b0110, 0b1010, 0b1010, 0b1010, 0b0110, 0);
def(49, 0b0100, 0b1100, 0b0100, 0b0100, 0b1110, 0);
def(50, 0b1100, 0b0010, 0b0100, 0b1000, 0b1110, 0);
def(51, 0b1100, 0b0010, 0b0100, 0b0010, 0b1100, 0);
def(52, 0b1010, 0b1010, 0b1110, 0b0010, 0b0010, 0);
def(53, 0b1110, 0b1000, 0b1100, 0b0010, 0b1100, 0);
def(54, 0b0110, 0b1000, 0b1110, 0b1010, 0b0110, 0);
def(55, 0b1110, 0b0010, 0b0100, 0b0100, 0b0100, 0);
def(56, 0b1110, 0b1010, 0b1110, 0b1010, 0b1110, 0);
def(57, 0b0110, 0b1010, 0b0110, 0b0010, 0b0100, 0);

// :
def(58, 0, 0b0100, 0, 0b0100, 0, 0);
// ;
def(59, 0, 0b0100, 0, 0b0100, 0b1000, 0);
// <
def(60, 0b0010, 0b0100, 0b1000, 0b0100, 0b0010, 0);
// =
def(61, 0, 0b1110, 0, 0b1110, 0, 0);
// >
def(62, 0b1000, 0b0100, 0b0010, 0b0100, 0b1000, 0);
// ?
def(63, 0b0110, 0b0010, 0b0100, 0b0000, 0b0100, 0);
// @
def(64, 0b0110, 0b1010, 0b1110, 0b1000, 0b0110, 0);

// A-Z
def(65, 0b0110, 0b1010, 0b1110, 0b1010, 0b1010, 0);
def(66, 0b1100, 0b1010, 0b1100, 0b1010, 0b1100, 0);
def(67, 0b0110, 0b1000, 0b1000, 0b1000, 0b0110, 0);
def(68, 0b1100, 0b1010, 0b1010, 0b1010, 0b1100, 0);
def(69, 0b1110, 0b1000, 0b1100, 0b1000, 0b1110, 0);
def(70, 0b1110, 0b1000, 0b1100, 0b1000, 0b1000, 0);
def(71, 0b0110, 0b1000, 0b1010, 0b1010, 0b0110, 0);
def(72, 0b1010, 0b1010, 0b1110, 0b1010, 0b1010, 0);
def(73, 0b1110, 0b0100, 0b0100, 0b0100, 0b1110, 0);
def(74, 0b0010, 0b0010, 0b0010, 0b1010, 0b0100, 0);
def(75, 0b1010, 0b1010, 0b1100, 0b1010, 0b1010, 0);
def(76, 0b1000, 0b1000, 0b1000, 0b1000, 0b1110, 0);
def(77, 0b1010, 0b1110, 0b1110, 0b1010, 0b1010, 0);
def(78, 0b1010, 0b1110, 0b1110, 0b1010, 0b1010, 0);
def(79, 0b0110, 0b1010, 0b1010, 0b1010, 0b0110, 0);
def(80, 0b1100, 0b1010, 0b1100, 0b1000, 0b1000, 0);
def(81, 0b0110, 0b1010, 0b1010, 0b1010, 0b0110, 0b0010);
def(82, 0b1100, 0b1010, 0b1100, 0b1010, 0b1010, 0);
def(83, 0b0110, 0b1000, 0b0110, 0b0010, 0b1100, 0);
def(84, 0b1110, 0b0100, 0b0100, 0b0100, 0b0100, 0);
def(85, 0b1010, 0b1010, 0b1010, 0b1010, 0b0110, 0);
def(86, 0b1010, 0b1010, 0b1010, 0b0100, 0b0100, 0);
def(87, 0b1010, 0b1010, 0b1110, 0b1110, 0b1010, 0);
def(88, 0b1010, 0b1010, 0b0100, 0b1010, 0b1010, 0);
def(89, 0b1010, 0b1010, 0b0100, 0b0100, 0b0100, 0);
def(90, 0b1110, 0b0010, 0b0100, 0b1000, 0b1110, 0);

// [
def(91, 0b0110, 0b0100, 0b0100, 0b0100, 0b0110, 0);
// backslash
def(92, 0b1000, 0b1000, 0b0100, 0b0010, 0b0010, 0);
// ]
def(93, 0b1100, 0b0100, 0b0100, 0b0100, 0b1100, 0);
// ^
def(94, 0b0100, 0b1010, 0, 0, 0, 0);
// _
def(95, 0, 0, 0, 0, 0b1110, 0);
// `
def(96, 0b0100, 0b0010, 0, 0, 0, 0);

// a-z (lowercase — same glyphs as uppercase for a 4x6 font)
for (let i = 97; i <= 122; i++) {
  FONT_4x6[i] = FONT_4x6[i - 32]!;
}

// { | } ~
def(123, 0b0010, 0b0100, 0b1100, 0b0100, 0b0010, 0);
def(124, 0b0100, 0b0100, 0b0100, 0b0100, 0b0100, 0);
def(125, 0b1000, 0b0100, 0b0110, 0b0100, 0b1000, 0);
def(126, 0, 0b0100, 0b1010, 0b0000, 0, 0);

class Font4x6 implements BitmapFont {
  readonly charW = 4;
  readonly charH = 6;

  draw(fb: Framebuffer, str: string, x: number, y: number, color: number): void {
    let cx = x;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code === 10) { // newline
        cx = x;
        y += this.charH + 1;
        continue;
      }
      const glyph = FONT_4x6[code];
      if (glyph) {
        for (let row = 0; row < glyph.length; row++) {
          const bits = glyph[row]!;
          for (let col = 0; col < 4; col++) {
            if (bits & (1 << (3 - col))) {
              fb.set(cx + col, y + row, color);
            }
          }
        }
      }
      cx += this.charW + 1; // 1px spacing
    }
  }
}

export const DEFAULT_FONT: BitmapFont = new Font4x6();
