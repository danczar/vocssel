/** Seeded xorshift128 PRNG for deterministic randomness. */
export class Random {
  private _s0: number;
  private _s1: number;
  private _s2: number;
  private _s3: number;

  constructor(seed: number = Date.now()) {
    // Splitmix32 to initialize state from a single seed
    this._s0 = this._splitmix(seed);
    this._s1 = this._splitmix(this._s0);
    this._s2 = this._splitmix(this._s1);
    this._s3 = this._splitmix(this._s2);
  }

  private _splitmix(v: number): number {
    v = (v + 0x9e3779b9) | 0;
    v = Math.imul(v ^ (v >>> 16), 0x85ebca6b);
    v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35);
    return (v ^ (v >>> 16)) >>> 0;
  }

  /** Returns [0, 1). */
  next(): number {
    const t = this._s1 << 9;
    let r = this._s1 * 5;
    r = ((r << 7) | (r >>> 25)) * 9;
    this._s2 ^= this._s0;
    this._s3 ^= this._s1;
    this._s1 ^= this._s2;
    this._s0 ^= this._s3;
    this._s2 ^= t;
    this._s3 = (this._s3 << 11) | (this._s3 >>> 21);
    return (r >>> 0) / 0x100000000;
  }

  /** Integer in [min, max). */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min));
  }

  /** Pick a random element from an array. */
  pick<T>(arr: readonly T[]): T {
    return arr[this.int(0, arr.length)]!;
  }

  /** Returns true with the given probability (0-1). */
  chance(p: number): boolean {
    return this.next() < p;
  }
}
