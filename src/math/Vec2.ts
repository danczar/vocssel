export class Vec2 {
  constructor(public x: number = 0, public y: number = 0) {}

  set(x: number, y: number): this { this.x = x; this.y = y; return this; }
  copy(v: Vec2): this { this.x = v.x; this.y = v.y; return this; }
  add(v: Vec2): this { this.x += v.x; this.y += v.y; return this; }
  sub(v: Vec2): this { this.x -= v.x; this.y -= v.y; return this; }
  scale(s: number): this { this.x *= s; this.y *= s; return this; }
  len(): number { return Math.sqrt(this.x * this.x + this.y * this.y); }
  dist(v: Vec2): number { const dx = this.x - v.x, dy = this.y - v.y; return Math.sqrt(dx * dx + dy * dy); }
  clone(): Vec2 { return new Vec2(this.x, this.y); }

  static from(x: number, y: number): Vec2 { return new Vec2(x, y); }
}
