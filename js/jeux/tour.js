/* Tour Bancale : on empile des objets ridicules, chacun son tour, sans rien faire tomber.
   Petit moteur physique maison : polygones convexes, frottement, pièces composées. Il ne tourne que pendant une chute, puis tout se fige. */
(function () {
  'use strict';
  const { GM } = window, U = GM.U, K = GM.K, R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], rond = (x, y, a, b, n) => Array.from({ length: n || 10 }, (_, k) => [x + Math.cos(k / (n || 10) * 6.2832) * a, y + Math.sin(k / (n || 10) * 6.2832) * (b || a)]);
  const GR = 900, FR = 0.62, PL = 26; // pesanteur, frottement, épaisseur du plateau
  // [nom, morceaux convexes (repère centré à peu près), densité, dessin]. y vers le bas, unité : pixel du monde.
  const OBJ = [
    ['un frigo', [R(-28, -52, 56, 104)], 1.1, (c, T) => { T('#d9ecef', R(-28, -52, 56, 104)); T('#b7d6dc', R(-28, -52, 56, 34)); T('#6b7f86', R(14, -44, 6, 18)); T('#6b7f86', R(14, -8, 6, 26)); T('#ff7b6b', R(-18, 0, 12, 12)); }],
    ['un canapé', [R(-58, -8, 116, 32), R(-58, -30, 18, 22), R(40, -30, 18, 22)], 0.7, (c, T) => { T('#c95d63', R(-40, -28, 80, 26)); T('#e07a7f', R(-58, -8, 116, 32)); T('#c95d63', R(-58, -30, 18, 54)); T('#c95d63', R(40, -30, 18, 54)); }],
    ['une pastèque', [rond(0, 0, 32, 28, 12)], 1, (c, T) => { T('#3f8f4a', rond(0, 0, 32, 28, 24)); c.strokeStyle = '#256032'; c.lineWidth = 5; for (const x of [-16, 0, 16]) { c.beginPath(); c.moveTo(x, -24 + Math.abs(x) / 3); c.quadraticCurveTo(x * 1.5, 0, x, 24 - Math.abs(x) / 3); c.stroke(); } }],
    ['un piano', [R(-60, -36, 120, 58), R(-54, 22, 14, 18), R(40, 22, 14, 18)], 1.2, (c, T) => { T('#2d2a3a', R(-54, 22, 14, 18)); T('#2d2a3a', R(40, 22, 14, 18)); T('#3c3850', R(-60, -36, 120, 58)); T('#fff', R(-52, -8, 104, 14)); T('#1b1824', R(-52, -8, 0.1, 14)); for (let k = 0; k < 12; k++) T('#1b1824', R(-46 + k * 8.5, -8, 4, 8), 1); }],
    ['une chaise', [R(-24, 0, 48, 10), R(-24, -46, 9, 46), R(-24, 10, 8, 32), R(16, 10, 8, 32)], 0.8, (c, T) => { for (const r of [R(-24, 10, 8, 32), R(16, 10, 8, 32), R(-24, -46, 9, 46), R(-24, 0, 48, 10)]) T('#e0a458', r); }],
    ['une baignoire', [R(-58, 16, 116, 14), R(-58, -26, 12, 42), R(46, -26, 12, 42)], 1, (c, T) => { T('#8fd3e8', R(-46, -14, 92, 32)); T('#fdfdf6', R(-58, -26, 12, 56)); T('#fdfdf6', R(46, -26, 12, 56)); T('#fdfdf6', R(-58, 16, 116, 14)); T('#ffd23f', rond(12, -18, 11, 9)); }],
    ['une télé', [R(-36, -30, 72, 54), R(-20, 24, 40, 8)], 0.9, (c, T) => { T('#5b4636', R(-20, 24, 40, 8)); T('#8a6547', R(-36, -30, 72, 54)); T('#9fe0d4', R(-29, -23, 46, 40)); T('#ffd23f', rond(26, -14, 4)); T('#ffd23f', rond(26, 0, 4)); }],
    ['une part de tarte', [[[-40, 22], [40, 22], [0, -34]]], 0.8, (c, T) => { T('#e9b45f', [[-40, 22], [40, 22], [0, -34]]); T('#d9455f', [[-26, 10], [26, 10], [0, -26]]); T('#fff', rond(0, -2, 8)); }],
    ['une enclume', [R(-34, -26, 68, 18), R(-14, -8, 28, 18), R(-28, 10, 56, 14)], 2, (c, T) => { T('#5b6472', R(-14, -8, 28, 18)); T('#5b6472', R(-28, 10, 56, 14)); T('#7c8797', R(-34, -26, 68, 18)); }],
    ['un paresseux', [rond(0, 4, 44, 24, 12), rond(-38, -14, 18, 17, 8)], 0.9, (c, T) => { T('#a58a6d', rond(0, 4, 44, 24, 22)); T('#d9c4a5', rond(-38, -14, 18, 17, 18)); T('#6e573f', rond(-45, -14, 5, 7)); T('#6e573f', rond(-31, -14, 5, 7)); T('#fff', rond(-45, -15, 2)); T('#fff', rond(-31, -15, 2)); }],
    ['une échelle', [R(-66, -8, 132, 16)], 0.6, (c, T) => { for (let k = 0; k < 7; k++) T('#d98f3f', R(-56 + k * 18, -8, 5, 16)); T('#f0b155', R(-66, -9, 132, 6)); T('#f0b155', R(-66, 3, 132, 6)); }],
    ['un fromage', [[[-38, 18], [38, 18], [38, -4], [-30, -20]]], 1, (c, T) => { T('#ffcf4d', [[-38, 18], [38, 18], [38, -4], [-30, -20]]); T('#e0a92e', rond(-12, 4, 7)); T('#e0a92e', rond(14, 8, 5)); T('#e0a92e', rond(22, -2, 3)); }],
    ['un tabouret', [R(-26, -22, 52, 10), [[-18, -12], [-9, -12], [-16, 26], [-26, 26]], [[9, -12], [18, -12], [26, 26], [16, 26]]], 0.8, (c, T) => { T('#5a9e8f', [[-18, -12], [-9, -12], [-16, 26], [-26, 26]]); T('#5a9e8f', [[9, -12], [18, -12], [26, 26], [16, 26]]); T('#7cc4b4', R(-26, -22, 52, 10)); }],
    ['un cadeau', [R(-26, -26, 52, 52)], 0.7, (c, T) => { T('#8d6bd6', R(-26, -26, 52, 52)); T('#ffd23f', R(-5, -26, 10, 52)); T('#ffd23f', R(-26, -5, 52, 10)); }],
    ['une valise', [R(-38, -22, 76, 46), R(-12, -31, 24, 9)], 0.8, (c, T) => { T('#5a3b28', R(-12, -31, 24, 9)); T('#b5723f', R(-38, -22, 76, 46)); T('#7d4b28', R(-26, -22, 8, 46)); T('#7d4b28', R(18, -22, 8, 46)); }],
    ['un menhir', [[[-20, 46], [22, 46], [24, 0], [8, -46], [-10, -44], [-24, -2]]], 1.3, (c, T) => { T('#9aa3ad', [[-20, 46], [22, 46], [24, 0], [8, -46], [-10, -44], [-24, -2]]); T('#838d98', [[4, 40], [18, 40], [18, 2], [8, -30]], 1); }],
    ['un cornichon', [rond(0, 0, 48, 13, 12)], 1, (c, T) => { T('#7aa83c', rond(0, 0, 48, 13, 24)); for (const x of [-30, -12, 8, 28]) T('#5d8a28', rond(x, x % 3 ? -4 : 4, 3)); }],
    ['une niche', [R(-32, -8, 64, 40), [[-38, -8], [38, -8], [0, -40]]], 0.8, (c, T) => { T('#d97b4a', R(-32, -8, 64, 40)); T('#4a3328', R(-12, 6, 24, 26)); T('#a63d40', [[-38, -8], [38, -8], [0, -40]]); }],
  ];
  /** Aire, centre et inertie d'une pièce ; ses morceaux sont ensuite recentrés. */
  const PIECES = OBJ.map(([nom, brut, dens, dess]) => {
    // tous les contours tournent dans le même sens, sinon la masse serait négative
    const parts = brut.map((p) => (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0 ? p.slice().reverse() : p));
    let A = 0, cx = 0, cy = 0, I = 0; for (const p of parts) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], z = a[0] * b[1] - b[0] * a[1]; A += z / 2; cx += (a[0] + b[0]) * z / 6; cy += (a[1] + b[1]) * z / 6; I += z * (a[0] * a[0] + a[0] * b[0] + b[0] * b[0] + a[1] * a[1] + a[1] * b[1] + b[1] * b[1]) / 12; }
    cx /= A; cy /= A; I -= A * (cx * cx + cy * cy); const P = parts.map((p) => p.map(([x, y]) => [x - cx, y - cy])); let r = 0; for (const p of P) for (const [x, y] of p) r = Math.max(r, Math.hypot(x, y)); return { nom, P, m: A * dens / 1000, I: I * dens / 1000, r, cx, cy, dess };
  });
  const verts = (b) => { const c = Math.cos(b.a), s = Math.sin(b.a); return PIECES[b.k].P.map((p) => p.map(([x, y]) => [b.x + c * x - s * y, b.y + s * x + c * y])); };
  /** Plus grande séparation des faces de A par rapport à B : [distance, face]. */
  const sep = (A, B) => { let bs = -1e9, bi = 0; for (let i = 0; i < A.length; i++) { const p = A[i], q = A[(i + 1) % A.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; let m = 1e9; for (const v of B) m = Math.min(m, (v[0] - p[0]) * nx + (v[1] - p[1]) * ny); if (m > bs) { bs = m; bi = i; } } return [bs, bi]; };
  /** Contacts entre deux polygones convexes : normale de A vers B, points et profondeurs. */
  function choc(A, B) {
    const [sa, ia] = sep(A, B); if (sa > 1) return null; const [sb, ib] = sep(B, A); if (sb > 1) return null; const inv = sb > sa + 0.05, F = inv ? B : A, O2 = inv ? A : B, i = inv ? ib : ia, p = F[i], q = F[(i + 1) % F.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / l, ty = (q[1] - p[1]) / l, nx = ty, ny = -tx;
    let bj = 0, bd = 1e9; for (let j = 0; j < O2.length; j++) { const a = O2[j], b = O2[(j + 1) % O2.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = (nx * (b[1] - a[1]) - ny * (b[0] - a[0])) / L; if (d < bd) { bd = d; bj = j; } }
    let v = [O2[bj], O2[(bj + 1) % O2.length]]; const coupe = (v2, sx, sy, o) => { const d = v2.map((e) => e[0] * sx + e[1] * sy - o), r = v2.filter((e, k) => d[k] <= 0); if (d[0] * d[1] < 0) { const t = d[0] / (d[0] - d[1]); r.push([v2[0][0] + (v2[1][0] - v2[0][0]) * t, v2[0][1] + (v2[1][1] - v2[0][1]) * t]); } return r; };
    v = coupe(v, -tx, -ty, -(p[0] * tx + p[1] * ty)); if (v.length < 2) return null; v = coupe(v, tx, ty, q[0] * tx + q[1] * ty); const pts = []; v.forEach((e, k) => { const s = (e[0] - p[0]) * nx + (e[1] - p[1]) * ny; if (s < 1) pts.push([e[0], e[1], s, `${inv ? 1 : 0}${i}${bj}${k}`]); }); return pts.length ? [inv ? -nx : nx, inv ? -ny : ny, pts] : null;
  }
  /** Avance la pile de dt. SOL : plateau fixe [demi-largeur]. mem : impulsions du pas d'avant. */
  function pas(bs, demi, dt, mem) {
    const V = bs.map(verts), sol = [R(-demi, 0, demi * 2, PL)], C = [], neuf = {};
    const ajoute = (A, B, Pa, Pb, id) => { for (let i = 0; i < Pa.length; i++) for (let j = 0; j < Pb.length; j++) { const c = choc(Pa[i], Pb[j]); if (!c) continue; for (const [x, y, s, f] of c[2]) { const key = `${id}.${i}.${j}.${f}`, w = mem[key] || [0, 0], o = { A, B, nx: c[0], ny: c[1], s, key, jn: w[0], jt: w[1], ax: A ? x - A.x : 0, ay: A ? y - A.y : 0, bx: x - B.x, by: y - B.y }; const K1 = (px, py) => { const ra = A ? o.ax * py - o.ay * px : 0, rb = o.bx * py - o.by * px; return 1 / ((A ? 1 / PIECES[A.k].m + ra * ra / PIECES[A.k].I : 0) + 1 / PIECES[B.k].m + rb * rb / PIECES[B.k].I); }; o.kn = K1(o.nx, o.ny); o.kt = K1(-o.ny, o.nx); C.push(o); } } };
    for (let i = 0; i < bs.length; i++) { if (bs[i].y > -PIECES[bs[i].k].r - 4) ajoute(null, bs[i], sol, V[i], 's' + bs[i].i); for (let j = i + 1; j < bs.length; j++) if (Math.hypot(bs[i].x - bs[j].x, bs[i].y - bs[j].y) < PIECES[bs[i].k].r + PIECES[bs[j].k].r + 2) ajoute(bs[i], bs[j], V[i], V[j], bs[i].i + '-' + bs[j].i); }
    for (const b of bs) b.vy = b.vy > 230 && b.y < 30 ? b.vy : b.vy + GR * dt; const imp = (o, x, y) => { const { A, B } = o; if (A) { const p = PIECES[A.k]; A.vx -= x / p.m; A.vy -= y / p.m; A.w -= (o.ax * y - o.ay * x) / p.I; } const p = PIECES[B.k]; B.vx += x / p.m; B.vy += y / p.m; B.w += (o.bx * y - o.by * x) / p.I; };
    for (const o of C) imp(o, o.nx * o.jn - o.ny * o.jt, o.ny * o.jn + o.nx * o.jt);
    const vit = (o, x, y) => (o.B.vx - o.B.w * o.by - (o.A ? o.A.vx - o.A.w * o.ay : 0)) * x + (o.B.vy + o.B.w * o.bx - (o.A ? o.A.vy + o.A.w * o.ax : 0)) * y;
    for (let n = 0; n < 14; n++) for (const o of C) { let t = o.jt; o.jt = U.clamp(t - vit(o, -o.ny, o.nx) * o.kt, -FR * o.jn, FR * o.jn); t = o.jt - t; imp(o, -o.ny * t, o.nx * t); const bias = o.s > 0 ? o.s / dt : Math.max(-120, (o.s + 0.4 < 0 ? o.s + 0.4 : 0) * 0.18 / dt); let k = o.jn; o.jn = Math.max(0, k - (vit(o, o.nx, o.ny) + bias) * o.kn); k = o.jn - k; imp(o, o.nx * k, o.ny * k); }
    let chocMax = 0; for (const o of C) { neuf[o.key] = [o.jn, o.jt]; if (!mem[o.key]) chocMax = Math.max(chocMax, o.jn * 1); } for (const b of bs) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.w *= 0.998; } return [neuf, chocMax];
  }
  const haut = (b) => Math.min(...verts(b).flat().map((p) => p[1]));
  GM.Tour = { PIECES, OBJ, pas, verts };

  class G extends GM.Base {
    constructor(c, P) { super(c, P); this.demi = c.large; this.b = []; this.id = 0; this.vie = P.map(() => c.vies); this.vies = c.vies + 2; this.mem = {}; this.sommet = 0; this.pose = 0; this.sac = []; this.turn = U.int(0, P.length - 1); this.rec = 0; this.tour(); }
    pioche() { if (!this.sac.length) this.sac = U.shuffle(PIECES.map((_, i) => i)); return this.sac.pop(); }
    tour() { this.ph = 'vise'; this.k = this.pioche(); this.cx = 0; this.ca = U.int(0, 3); this.tm = this.cfg.turnTime; this.plan = null; this.bt = U.rnd(0.8, 1.6); this.perdu = 0; this.info = `${this.cfg.mode === 'coop' ? `Hauteur ${this.metres()} m sur ${this.cfg.but} m · ${this.vies} vie${this.vies > 1 ? 's' : ''}` : `Tour de ${this.metres()} m`}`; }
    metres() { return U.r1(this.sommet / 50); }
    y0() { return -this.sommet - 160; }
    lache() { if (this.ph !== 'vise') return; const p = PIECES[this.k]; this.b.push({ i: this.id++, k: this.k, x: this.cx, y: this.y0(), a: this.ca * Math.PI / 2, vx: 0, vy: 0, w: 0, r: p.r }); this.ph = 'chute'; this.t0 = 0; this.calme = 0; this.mem = {}; this.par = this.turn; this.ev('pop', this.cx, this.y0()); }
    input(i, a) { if (i !== this.turn || this.ph !== 'vise') return; if (a.t === 'x' && U.num(a.x)) this.cx = U.clamp(a.x, -this.demi - 60, this.demi + 60); if (a.t === 'r') this.ca = (this.ca + 1) % 4; if (a.t === 'f') { if (U.num(a.x)) this.cx = U.clamp(a.x, -this.demi - 60, this.demi + 60); this.lache(); } }
    /** Robot : cherche l'endroit où la pièce repose le plus à plat, bas et près du centre. */
    cherche() {
      const V = this.b.map(verts).flat(), sol = (x) => { let y = Math.abs(x) <= this.demi ? 0 : 400; for (const p of V) { let in0 = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if ((a[0] <= x) !== (b[0] <= x)) in0 = Math.min(in0, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } y = Math.min(y, in0); } return y; };
      const S = []; const L = this.demi + 40; for (let x = -L; x <= L; x += 6) S.push(sol(x)); const at = (x) => S[U.clamp(Math.round((x + L) / 6), 0, S.length - 1)]; let b = [0, 0], bv = 1e9; const n = this.cfg.bot;
      for (let r = 0; r < 4; r++) { const P = verts({ k: this.k, x: 0, y: 0, a: r * Math.PI / 2 }).flat(), x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), bas = Math.max(...P.map((p) => p[1])), pied = P.filter((p) => p[1] > bas - 3).map((p) => p[0]), f0 = Math.min(...pied), f1 = Math.max(...pied);
        for (let x = -this.demi; x <= this.demi; x += 7) { const h = []; for (let q = 0; q <= 6; q++) h.push(at(x + f0 + (f1 - f0) * q / 6)); const mn = Math.min(...h), touche = h.map((v, q) => [v, q / 6]).filter((v) => v[0] < mn + 5).map((v) => v[1]), app = touche[touche.length - 1] - touche[0], centre = touche[0] <= 0.45 && touche[touche.length - 1] >= 0.55; let v = (1 - app) * 60 + (centre ? 0 : 90) + (f1 - f0 < 16 ? 50 : 0) - mn * 0.22 + Math.abs(x) * 0.12 + (Math.abs(x + f0) > this.demi || Math.abs(x + f1) > this.demi ? 80 : 0) + (x1 - x0 < 1 ? 1 : 0) + U.rnd(0, [55, 16, 3][n]); if (v < bv) { bv = v; b = [x, r]; } } }
      const e = [16, 6, 1.5][n]; return [b[0] + U.rnd(-e, e), b[1]];
    }
    step(dt) {
      if (this.ph === 'vise') {
        const i = this.turn; this.tm -= dt; if (this.bot(i)) { if (!this.plan) this.plan = this.cherche(); this.bt -= dt; const d = this.plan[0] - this.cx; this.cx += U.clamp(d, -170 * dt, 170 * dt); if (this.bt < 0.5) this.ca = this.plan[1]; if (this.bt <= 0 && Math.abs(d) < 1) this.lache(); return; }
        const q = this.P[i].k, d = (q & K.R ? 1 : 0) - (q & K.L ? 1 : 0); if (d) this.cx = U.clamp(this.cx + d * 130 * dt, -this.demi - 60, this.demi + 60); if (this.tm <= 0) this.lache(); return;
      }
      if (this.ph === 'chute') {
        this.t0 += dt; const pr = this.b.map((b) => [b.x, b.y, b.a]); let ch = 0; for (let n = 0; n < 2; n++) { const [m, c] = pas(this.b, this.demi, dt / 2, this.mem); this.mem = m; ch = Math.max(ch, c); } if (ch > 900 && this.t0 - (this.son || -1) > 0.15) { this.son = this.t0; this.ev('tock'); }
        const av = this.b.length; this.b = this.b.filter((b) => b.y < 460); if (this.b.length < av) { this.perdu += av - this.b.length; this.ev('bad'); }
        let mv = 0; this.b.forEach((b, i) => { const p = av === this.b.length ? pr[i] : null; if (p) mv = Math.max(mv, Math.hypot(b.x - p[0], b.y - p[1]) / dt, Math.abs(b.a - p[2]) * 40 / dt); else mv = 99; }); this.calme = mv < 7 ? this.calme + dt : 0;
        if ((this.calme > 0.45 && this.t0 > 0.6) || this.t0 > 11 || (!this.b.length && this.t0 > 1)) this.bilan(); return;
      }
      this.tm -= dt; if (this.tm <= 0) { this.turn = this.nextTurn(this.turn); this.tour(); }
    }
    bilan() {
      for (const b of this.b) b.vx = b.vy = b.w = 0; this.mem = {}; this.t0 = 0; this.son = -1; const i = this.par, av = this.sommet; this.sommet = this.b.length ? Math.max(0, -Math.min(...this.b.map(haut))) : 0; this.rec = Math.max(this.rec, this.sommet); this.ph = 'pause'; this.tm = 1.1; const coop = this.cfg.mode === 'coop';
      if (this.perdu) {
        this.say(`${this.P[i].name} fait tomber ${this.perdu} objet${this.perdu > 1 ? 's' : ''} !`); if (coop) { if (--this.vies <= 0) return this.finish(`La tour s’écroule… record : ${U.r1(this.rec / 50)} m`); }
        else if (!this.P[i].out && --this.vie[i] <= 0) { this.P[i].out = true; this.say(`${this.P[i].name} est éliminé`); const l = this.active(); if (l.length <= 1) return this.finish(l.length ? `${this.P[l[0]].name} garde l’équilibre et gagne !` : null); }
      } else { this.pose++; const g = 1 + Math.max(0, Math.round((this.sommet - av) / 25)); this.sc[i] += g; this.ev('pick'); if (coop && this.sommet >= this.cfg.but * 50) return this.finish(`${this.metres()} m : objectif atteint !`); }
      if (this.pose >= 140) this.finish();
    }
    drop(i) { if (i === this.turn && this.ph === 'vise' && this.active().length) { this.turn = this.nextTurn(i); this.tour(); } }
    view() { return { b: this.b.map((b) => ({ i: b.i, k: b.k, x: U.r1(b.x), y: U.r1(b.y), a: U.r2(b.a) * 1 })), ph: this.ph, k: this.k, cx: U.r1(this.cx), ca: this.ca, so: U.r1(this.sommet), v: this.vie, d: this.demi, tm: Math.max(0, Math.ceil(this.tm)), m: this.metres() }; }
  }
  const trace = (c) => (col, p, nu) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); if (!nu) { c.strokeStyle = '#2a2338'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); } };
  function objet(c, k, x, y, a) { const p = PIECES[k]; c.save(); c.translate(x, y); c.rotate(a); c.translate(-p.cx, -p.cy); p.dess(c, trace(c)); c.restore(); }

  GM.engine('tour', {
    create: (c, P) => new G(c, P), lerp: ['b'], jump: 400, hud: 'left', pads: 'LRFE', tlabel: { F: 'Lâcher', E: 'Tourner' }, fixedOrder: true, hz: 25, cursor: 'none', wide: false,
    keysT: 'Glisse le doigt ou utilise [◀ ▶] pour placer l’objet, [Tourner] pour le pivoter, [Lâcher] pour le poser',
    keys: 'Souris ou {L}/{R} : placer l’objet. {E} ou clic droit : le tourner. Clic ou {F} : le lâcher. Rien ne doit tomber du plateau',
    theme: { bg: '#8fd0d6', fg: '#2a2338', ac: '#ff8a5b', panel: 'rgba(255,250,236,.94)', font: "'Baloo 2',sans-serif", gfont: 'Baloo+2:wght@500;800', rad: '16px' },
    client(C) {
      let cam = 0, x = 0, env = 0, t = 0, v = null, bouge = false, vie = null; const moi = () => v && v.ph === 'vise' && C.snap.tu === C.me && !C.snap.cd && !C.snap.ov;
      const lache = () => { if (moi()) C.send(bouge ? { t: 'f', x: Math.round(x) } : { t: 'f' }); }, tourne = () => { if (moi()) C.send({ t: 'r' }); };
      return {
        press(px, py, b, e) { if (b === 2) return tourne(); x = px; if (e.pointerType === 'mouse') { bouge = true; lache(); } else bouge = true; }, moved(px, py, e) { if (e.pointerType === 'mouse' || C.down) { x = px; bouge = true; } },
        key(k, e) { if (e.repeat) return; if (k === 'F') lache(); if (k === 'E') tourne(); if (k === 'L' || k === 'R') bouge = false; },
        draw(c, w, h, g, dt) {
          v = g; t += dt; const J = moi(); if (J && bouge && (env += dt) > 0.04) { env = 0; C.send({ t: 'x', x: Math.round(x) }); } if (!J) bouge = false;
          const ciel = c.createLinearGradient(0, 0, 0, h), k = U.clamp(g.so / 2200, 0, 1), mix = (a, b) => `rgb(${a.map((q, i) => Math.round(q + (b[i] - q) * k)).join()})`; ciel.addColorStop(0, mix([112, 193, 205], [38, 32, 84])); ciel.addColorStop(1, mix([253, 240, 206], [214, 122, 142])); c.fillStyle = ciel; c.fillRect(0, 0, w, h);
          const VH = 620, but = Math.max(0, g.so - 250); cam += (but - cam) * Math.min(1, dt * 3); C.fit(c, 560, VH); c.translate(280, VH - 120 + cam); const s = C.cam.s; C.cam.x += 280 * s; C.cam.y += (VH - 120 + cam) * s;
          // Décor : collines, nuages, règle
          c.fillStyle = 'rgba(255,255,255,.75)'; for (let n = 0; n < 14; n++) { const nx = ((n * 397 + t * (6 + n % 4)) % 1500) - 750, ny = -160 - n * 190; for (const [a, b, r] of [[-26, 4, 18], [0, -6, 26], [28, 4, 20]]) { U.circ(c, nx + a, ny + b, r); c.fill(); } } for (const [col, y, a] of [['#7fb8a4', 70, 40], ['#5f9e86', 110, 26]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-1600, 700); for (let q = -1600; q <= 1600; q += 40) c.lineTo(q, y + Math.sin(q / 170 + y) * a); c.lineTo(1600, 700); c.fill(); }
          c.font = '700 13px "Baloo 2",sans-serif'; c.textAlign = 'left'; c.fillStyle = 'rgba(42,35,56,.6)'; for (let m = 0; m <= Math.ceil(g.so / 50) + 4; m++) { c.fillRect(-278, -m * 50 - 1, m % 5 ? 8 : 18, 2); if (m % 5 === 0) c.fillText(`${m} m`, -256, -m * 50 + 5); } if (C.cfg.mode === 'coop') { c.strokeStyle = '#ff5470'; c.lineWidth = 3; c.setLineDash([12, 8]); c.beginPath(); c.moveTo(-270, -C.cfg.but * 50); c.lineTo(270, -C.cfg.but * 50); c.stroke(); c.setLineDash([]); }
          const T = trace(c); T('#6d4c8f', [[-14, PL], [14, PL], [26, 500], [-26, 500]]); T('#ffb35c', R(-g.d, 0, g.d * 2, PL)); T('#ff8a5b', R(-g.d, PL - 9, g.d * 2, 9)); for (const b of g.b) objet(c, b.k, b.x, b.y, b.a);
          if (g.ph === 'vise' && !C.snap.ov) { const X = J && bouge ? U.clamp(x, -g.d - 60, g.d + 60) : g.cx, Y = -g.so - 160, p = PIECES[g.k]; c.strokeStyle = '#2a2338'; c.lineWidth = 4; c.beginPath(); c.moveTo(X, Y - 500); c.lineTo(X, Y - p.r - 8); c.stroke(); T('#ffd23f', R(X - 16, Y - p.r - 18, 32, 12)); c.setLineDash([6, 8]); c.lineWidth = 2; c.strokeStyle = 'rgba(42,35,56,.4)'; c.beginPath(); c.moveTo(X, Y + 20); c.lineTo(X, 0); c.stroke(); c.setLineDash([]); objet(c, g.k, X, Y, g.ca * Math.PI / 2); }
          // Bandeau : qui joue, quoi, vies
          c.setTransform(c.getTransform().scale(1 / s, 1 / s)); c.resetTransform(); const D = C.cv.width / w; c.scale(D, D); const pt = w < 760, bx = pt ? w / 2 : w / 2 + 50, by = pt ? 78 : 22, L = Math.min(430, w - 20); c.fillStyle = 'rgba(255,250,236,.94)'; U.rr(c, bx - L / 2, by, L, 54, 16); c.fill(); c.textAlign = 'center'; c.fillStyle = '#2a2338'; c.font = '800 18px "Baloo 2",sans-serif';
          c.fillText(g.ph === 'vise' ? `${J ? 'À toi' : C.name(C.snap.tu)} : pose ${OBJ[g.k][0]}` : g.ph === 'chute' ? 'Ça bouge…' : `La tour mesure ${g.m} m`, bx, by + 22); c.font = '700 14px "Baloo 2",sans-serif'; const V = C.cfg.mode === 'coop' ? '' : `Vies : ${C.P.map((p, i) => (C.snap.out[i] ? '' : `${p.name.slice(0, 9)} ${g.v[i]}`)).filter(Boolean).slice(0, pt ? 4 : 8).join('  ')}`; c.fillText(C.cfg.mode === 'coop' ? `Tous ensemble jusqu’à ${C.cfg.but} m` : V, bx, by + 42, L - 20); if (g.ph === 'vise' && g.tm <= 10) { c.fillStyle = '#ff5470'; c.font = '800 24px "Baloo 2",sans-serif'; c.fillText(g.tm, bx + L / 2 - 22, by + 25); }
        },
      };
    },
  });
})();
