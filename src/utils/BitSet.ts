/** Compact bitfield for dirty-pixel tracking. */
export class BitSet {
  readonly data: Uint32Array;
  readonly size: number;

  constructor(size: number) {
    this.size = size;
    this.data = new Uint32Array(Math.ceil(size / 32));
  }

  set(index: number): void {
    this.data[index >>> 5]! |= 1 << (index & 31);
  }

  clear(index: number): void {
    this.data[index >>> 5]! &= ~(1 << (index & 31));
  }

  get(index: number): boolean {
    return (this.data[index >>> 5]! & (1 << (index & 31))) !== 0;
  }

  clearAll(): void {
    this.data.fill(0);
  }

  setAll(): void {
    this.data.fill(0xffffffff);
  }

  /** Iterate set bit indices. Skips zero words for speed. */
  *[Symbol.iterator](): IterableIterator<number> {
    const { data, size } = this;
    for (let w = 0; w < data.length; w++) {
      let word = data[w]!;
      if (word === 0) continue;
      const base = w << 5;
      while (word !== 0) {
        const bit = 31 - Math.clz32(word & -word);
        const idx = base + bit;
        if (idx < size) yield idx;
        word &= word - 1; // clear lowest set bit
      }
    }
  }
}
