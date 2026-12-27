/* Duel de carte : les règles, chez l'hôte. Simulation à pas fixe (1/30 s), toujours dans le même ordre :
   élixir, bots, états et déplacements, attaques, projectiles, zones, collisions, morts, victoire. */
(function () {
  'use strict';
  const { GM } = window, U = GM.U, D = GM.Duel, V = D.V, C = D.C, T = D.T, DT = 1 / 30;
  /** Prix d'une unité seule, pour que les bots comparent les forces. */
  const PRIX = { golemite: 1.5, canonfixe: 2 }; for (const k in C) if (C[k].u) { const n = C[k].u.reduce((s, u) => s + u[1], 0); for (const [u] of C[k].u) PRIX[u] = Math.min(PRIX[u] || 99, C[k].c / n); }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), haut = (y) => y < 16;
  /** Drapeaux envoyés aux écrans. */
  const F = (D.F = { ARR: 1, MARCHE: 2, ARME: 4, GEL: 8, CACHE: 16, ELAN: 32, EVO: 64, TERRE: 128, CAP: 256, CIBLE: 512, BOUCL: 1024 });

  D.G = class extends GM.Base {
    constructor(c, P) {
      super(c, P); this.eq = P.map((p, i) => (c.teams ? p.team : i % 2)); this.ph = 'deck'; this.td = c.tdeck; this.demi = 0; this.n = 1; this.u = []; this.p = []; this.z = []; this.cou = [0, 0]; this.x = 1;
      this.J = P.map(() => ({ d: U.pick(D.PAQ)[1].slice(), ok: 0, m: [], f: [], el: c.depart, cy: 0, ab: null, bt: U.rnd(1, 3), av: 0, voie: 0 })); this.info = 'Choix des paquets';
    }

    /* ---------- Paquets, pose des cartes ---------- */
    input(i, a) {
      const j = this.J[i]; if (this.ph === 'deck') { if (a.t !== 'd' || !D.valide(a.l)) return; if (!j.ok) j.d = a.l.slice(); j.ok = a.ok ? 1 : 0; return; } if (this.ph !== 'jeu') return;
      if (a.t === 'c' && Number.isInteger(a.m) && a.m >= 0 && a.m < 4 && U.num(a.x) && U.num(a.y) && (a.k === undefined || a.k === C[j.m[a.m]].i)) this.joue(i, a.m, a.x, a.y); if (a.t === 'a') this.capacite(i);
    }
    /** Bâtiments debout, vus par le camp e. */
    vuePose(e) { return this.u.filter((u) => V[u.c].b && u.hp > 0).map((u) => [...D.vu(e, u.x, u.y), V[u.c].cr]); }
    coteGarde(u, e) { return D.vu(e, u.x, u.y)[0] < 9 ? 0 : 1; }
    ouvertures(e) { const o = [1, 1]; for (const u of this.u) if (u.tour !== undefined && u.tour < 2 && u.e !== e && u.hp > 0) o[this.coteGarde(u, e)] = 0; return o; }
    /** x, y : point de l'arène (pas la vue du joueur). */
    joue(i, m, x, y) {
      const j = this.J[i], e = this.eq[i], k = j.m[m], c = C[k]; if (!c || j.el < c.c) return false; const q = D.pose(c, ...D.vu(e, x, y), this.ouvertures(e), this.vuePose(e)); if (!q) return false;
      [x, y] = D.vu(e, q[0], q[1]); j.el -= c.c; j.m[m] = j.f.shift(); j.f.push(k); let evo = 0; if (k === j.d[0] && c.ev) { if (j.cy >= c.ev.cy) { evo = 1; j.cy = 0; } else j.cy++; }
      this.ev(c.t === 's' ? 'jump' : 'tock', x, y, { k: 'pose', c: c.i, o: i, v: evo });
      if (c.t === 's') this.sort(i, c, x, y); else for (const [u, dx, dy] of D.troupes(c)) { const s = e ? -1 : 1, o = this.cree(u, i, U.clamp(x + dx * s, 0.4, T.W - 0.4), y + dy * s, 1, evo ? c.ev : null); if (haut(y) !== haut(o.y) || (o.y > T.R0 && o.y < T.R1)) o.y = haut(y) ? T.R0 - 0.2 : T.R1 + 0.2; if (c.part) { const r = this.u.find((t) => t.tour === 2 && t.e === e) || { x: 9, y: e ? 3 : 29 }; o.sous = [o.x, o.y]; o.x = r.x; o.y = r.y; } if (V[u].cap) j.ab = o.i; }
      return true;
    }
    cree(k, i, x, y, dp, evo, e) {
      const d = V[k], h = d.h, o = { i: this.n++, c: k, o: i, e: e === undefined ? this.eq[i] : e, x, y, z: 0, a: 0, hp: h, mx: h, t: 0, at: d.fh, dp: dp || 0, rt: 0, st: 0, w: 0, mv: 0 };
      o.a = o.e ? Math.PI / 2 : -Math.PI / 2; if (d.prod) o.pt = d.prod[3]; if (d.charge) o.ch = 0; if (d.cache) o.nv = 0; if (d.terrier) o.lv = 0; if (d.cap) { o.cd = 0; o.am = 0; } if (evo) { o.ev = 1; if (evo.bouclier) o.bo = Math.round(h * evo.bouclier); for (const q of ['double', 'releve', 'glouton', 'braises', 'vampire', 'rage', 'toupie']) if (evo[q]) o.v = q; } this.u.push(o); return o;
    }
    debut() {
      this.ph = 'pret'; this.pret = 3; this.tj = 0; for (const j of this.J) { const l = U.shuffle(j.d.slice()); j.m = l.slice(0, 4); j.f = l.slice(4); }
      for (const e of [0, 1]) T.TOURS.forEach(([x, y], k) => { const [X, Y] = D.vu(e, x, y), o = this.cree(k < 2 ? 'garde' : 'roi', this.eq.indexOf(e), X, Y, 0, null, e); o.tour = k; o.act = k < 2 ? 1 : 0; o.mx = o.hp = Math.round(o.hp * this.cfg.tours); });
      this.info = '';
    }

    /* ---------- Capacités des champions ---------- */
    capacite(i) {
      const j = this.J[i], u = j.ab && this.par(j.ab), q = u && V[u.c].cap; if (!q || u.hp <= 0 || u.dp > 0 || u.cd > 0 || j.el < q.c || u.cta) return false;
      if (u.c === 'chevalieror' && !this.proie(u, q.r, [])) return false;
      j.el -= q.c; u.cd = q.cd; this.ev('pick', u.x, u.y, { k: 'cap' });
      if (u.c === 'chevalieror') { u.cha = []; this.ruee(u); } if (u.c === 'reine') u.cta = q.t; if (u.c === 'roisquelette') { const n = Math.min(q.max, q.min + (u.am || 0)); u.am = 0; for (let k = 0; k < n; k++) { const a = k * 2.4, r = 1 + 0.45 * Math.sqrt(k); this.cree('squelette', i, U.clamp(u.x + Math.cos(a) * r, 0.4, 17.6), U.clamp(u.y + Math.sin(a) * r, 0.4, 31.6), 0.3 + k * 0.05); } }
      return true;
    }
    proie(u, r, sauf) { let b = null, m = r; for (const v of this.u) if (this.visable(u, v) && !sauf.includes(v.i)) { const q = dist(u, v) - V[v.c].cr; if (q < m) { m = q; b = v; } } return b; }
    ruee(u) { const q = V.chevalieror.cap, v = u.cha.length < q.max ? this.proie(u, q.r, u.cha) : null; if (!v) { u.cha = null; u.el = null; return; } u.cha.push(v.i); u.el = { t: v.i, x: v.x, y: v.y, d: q.d, v: 13, r: 0, p: 0 }; }

    /* ---------- Outils ---------- */
    par(i) { for (const u of this.u) if (u.i === i) return u; return null; }
    /** v peut-il être visé par u ? */
    visable(u, v) { if (v.e === u.e || v.hp <= 0 || v.sous || v.inv || v.el) return false; const d = V[u.c], q = V[v.c]; if (d.tg === 'b') return !!q.b; if (q.terrier && v.lv < 0.4) return false; return d.tg === 'a' || !q.vol; }
    /** Subit les effets de zone ? */
    touchable(v, air) { return v.hp > 0 && !v.sous && !v.el && (air || !V[v.c].vol) && !(V[v.c].terrier && v.lv < 0.4); }
    bord(u, v) { return dist(u, v) - V[u.c].cr - V[v.c].cr; }
    blesse(v, n, e, o, ct) {
      if (v.hp <= 0 || v.sous || v.el) return; if (v.tour !== undefined) { n *= ct === undefined ? 1 : ct; if (v.tour === 2 && !v.act) this.reveil(v); }
      if (v.bo > 0) { v.bo -= n; if (v.bo <= 0) { v.bo = 0; this.ev('hit', v.x, v.y, { k: 'bouclier' }); } return; } v.hp -= n; if (v.hp <= 0) v.par = o;
    }
    reveil(r) { r.act = 1; r.at = 1.2; this.ev('bad', r.x, r.y, { k: 'reveil' }); }
    zone(x, y, r, e, n, o, q) { // q : { air, ct, pousse, stun, ry }
      q = q || {}; let k = 0; for (const v of this.u) { if (v.e === e || !this.touchable(v, q.air !== false)) continue; const c = V[v.c].cr, dx = v.x - x, dy = v.y - y, d = q.ry ? Math.hypot(dx / (r + c), dy / (q.ry + c)) * (r + c) : Math.hypot(dx, dy); if (d > r + c) continue; k++; this.blesse(v, n, e, o, q.ct); if (q.stun) this.etourdi(v, q.stun, q.gel); if (q.pousse) this.pousse(v, x, y, q.pousse, q.dir); } return k;
    }
    etourdi(v, s, gel) { v.st = Math.max(v.st, s); v.gel = gel ? 1 : 0; v.at = Math.max(v.at, V[v.c].fh); v.lk = 0; if (v.ch !== undefined) v.ch = 0; }
    pousse(v, x, y, f, dir) { const d = V[v.c]; if (d.b || d.m > 12) return; const a = dir !== undefined ? dir : Math.atan2(v.y - y, v.x - x), k = f * Math.min(1.4, 5 / Math.max(3.5, d.m)); v.kx = Math.cos(a) * k * 5; v.ky = Math.sin(a) * k * 5; v.kt = 0.2; v.at = Math.max(v.at, d.fh); if (v.ch !== undefined) v.ch = 0; }

    /* ---------- Sorts ---------- */
    sort(i, c, x, y) {
      const e = this.eq[i], s = c.s, r = T.TOURS[2], [rx, ry] = D.vu(e, r[0], r[1]);
      if (s.k === 'boule' || s.k === 'baril') this.tire({ x: rx, y: ry }, null, x, y, { k: s.k, v: s.v, e, o: i, arc: s.k === 'baril' ? 4 : 5, s: c.k });
      else if (s.k === 'zap') { this.zone(x, y, s.r, e, s.d, i, s); this.ev('shot', x, y, { k: 'zap', r: s.r }); }
      else if (s.k === 'fleches') { const d = Math.hypot(rx - x, ry - y) / s.v; for (let n = 0; n < s.n; n++) this.z.push({ i: this.n++, k: 'fleches', x, y, r: s.r, t: d + 0.25 + n * 0.22, e, o: i }); this.ev('jump', rx, ry); }
      else if (s.k === 'buche') this.p.push({ i: this.n++, k: 'buche', x, y, e, o: i, r: s.L, dy: e ? 1 : -1, vus: [], z: 0, a: 0 });
      else this.z.push({ i: this.n++, k: s.k, x, y, r: s.r, t: s.T, T: s.T, tk: 0, e, o: i });
    }
    tire(u, v, x, y, q) { const d0 = Math.max(0.1, Math.hypot(x - u.x, y - u.y)); this.p.push(Object.assign({ i: this.n++, x: u.x, y: u.y, z: 0, a: 0, X: x, Y: y, t: v ? v.i : 0, d0, tt: 0 }, q)); }

    /* ---------- Une image de simulation ---------- */
    step(dt) { this.demi += dt; if (this.demi < DT - 1e-6) return; this.demi -= DT; this.tic(DT); }
    tic(dt) {
      if (this.ph === 'deck') { this.td -= dt; if (this.td <= 0 || this.J.every((j, i) => j.ok || this.P[i].out || this.P[i].type === 'bot')) this.debut(); return; }
      if (this.ph === 'pret') { this.pret -= dt; if (this.pret <= 0) { this.ph = 'jeu'; this.ev('win', 9, 16, { k: 'go' }); } return; }
      if (this.ph === 'fin') { this.pause -= dt; this.mvt(dt); if (this.pause <= 0) this.clore(); return; }
      this.tj += dt; const D1 = this.cfg.duree, x = this.tj < D1 * 2 / 3 ? 1 : this.tj < D1 + 60 ? 2 : 3; if (x !== this.x) { this.x = x; this.ev('win', 9, 16, { k: 'x', n: x }); }
      const re = dt / 2.8 * x * this.cfg.elixir * (this.P.length > 2 ? 0.85 : 1); this.J.forEach((j, i) => { if (!this.P[i].out) j.el = Math.min(10, j.el + re); });
      for (let i = 0; i < this.P.length; i++) if (!this.P[i].out && this.bot(i)) this.pense(i, dt);
      for (const u of this.u.slice()) if (u.hp > 0) this.agit(u, dt);
      this.vole(dt); this.zones(dt); this.mvt(dt); this.morts(); this.juge();
    }

    /* ---------- Une unité ---------- */
    choisit(u) {
      const d = V[u.c], vue = Math.max(d.vue || 5.5, d.r + 0.5) + (d.tg === 'b' ? 2 : 0), cur = u.t && this.par(u.t); if (cur && this.visable(u, cur) && cur.tour === undefined && this.bord(u, cur) <= Math.max(d.r, 0) + 0.3) return cur; let b = null, m = 1e9;
      for (const v of this.u) { if (!this.visable(u, v)) continue; const q = this.bord(u, v); if (q > (d.b ? d.r : vue) && v.tour === undefined) continue; if (d.b && q > d.r) continue; if (!d.b && v.tour !== undefined && q > d.r + 0.3) continue; if (q < m) { m = q; b = v; } }
      if (b || d.b) return b; // sinon : la tour la plus proche de sa voie
      const g = this.u.filter((v) => v.tour !== undefined && v.e !== u.e && v.hp > 0), l = g.filter((v) => v.tour < 2 && (v.x < 9) === (u.x < 9)); return l[0] || g.find((v) => v.tour === 2) || g[0] || null;
    }
    agit(u, dt) {
      const d = V[u.c]; u.mv = 0; u.w = 0; if (u.cd > 0) u.cd -= dt; if (u.cta > 0 && (u.cta -= dt) <= 0) u.cta = 0; u.inv = u.cta > 0 || (d.cache && u.nv >= d.cache) ? 1 : 0;
      if (u.sous) { const [x, y] = u.sous, q = Math.hypot(x - u.x, y - u.y), p = 11 * dt; if (q <= p) { u.x = x; u.y = y; u.sous = null; u.dp = 0.7; this.ev('boom', x, y, { k: 'terre' }); } else { u.x += (x - u.x) / q * p; u.y += (y - u.y) / q * p; } return; }
      if (u.dp > 0) { u.dp -= dt; if (u.dp <= 0) { u.dp = 0; if (d.arrivee) { this.zone(u.x, u.y, d.arrivee.r, u.e, d.arrivee.d, u.o, { air: false, pousse: 1 }); this.ev('boom', u.x, u.y, { k: 'choc', r: d.arrivee.r }); } } return; }
      if (d.vie) { u.hp -= u.mx / d.vie * dt; if (u.hp <= 0) return; } if (u.st > 0) { u.st -= dt; return; } if (u.tour === 2 && !u.act) return; if (u.kt > 0) return;
      if (d.prod && (u.pt -= dt) <= 0) { u.pt = d.prod[2]; for (let k = 0; k < d.prod[1]; k++) { const a = (k / d.prod[1]) * 6.2832 + 0.785; this.cree(d.prod[0], u.o, U.clamp(u.x + Math.cos(a) * 1.1, 0.4, 17.6), U.clamp(u.y + Math.sin(a) * 1.1, 0.4, 31.6), 0.4); } this.ev('pop', u.x, u.y); }
      if (u.el) return this.elance(u, dt);
      if (d.cache) u.nv += dt;
      u.rt -= dt; let v = u.t ? this.par(u.t) : null; if (!v || !this.visable(u, v) || u.rt <= 0) { u.rt = 0.2 + (u.i % 5) * 0.02; const n = this.choisit(u); if (!n || n.i !== u.t) { u.lk = 0; } v = n; u.t = n ? n.i : 0; }
      if (d.terrier) { u.lv = U.clamp(u.lv + (v ? dt * 2.5 : u.at < -1.5 ? -dt * 2 : 0), 0, 1); if (!v) u.at -= dt; if (u.lv < 1) return; }
      if (!v) { u.at = Math.max(d.terrier ? u.at : d.fh, u.at - dt); return; }
      const b = this.bord(u, v), E = d.elan; if (E && u.at <= d.hs - 0.2 && b + V[u.c].cr >= E.a && b <= E.b && !(v.tour === 2 && !v.act)) { u.pr = (u.pr || 0) + dt; u.w = 1; u.a = Math.atan2(v.y - u.y, v.x - u.x); if (u.pr >= E.prep) { u.pr = 0; u.el = { t: v.i, x: v.x, y: v.y, d: E.d, v: E.v, r: E.r || 0, p: 0, h: E.haut ? 1 : 0, d0: Math.max(1, b) }; this.ev('jump', u.x, u.y); } return; } u.pr = 0;
      if (b <= d.r) {
        u.a = Math.atan2(v.y - u.y, v.x - u.x); u.at -= dt; if (u.at < 0.3) u.w = 1; if (d.rampe) { u.lk = (u.lk || 0) + dt; u.w = 1; } if (d.cache) u.nv = 0; if (u.at <= 0) { this.frappe(u, v); u.at = d.hs / (u.cta > 0 && d.cap.vit ? d.cap.vit : u.rg > 0 ? 1.35 : 1); u.ch = d.charge ? 0 : u.ch; } if (u.rg > 0) u.rg -= dt; return;
      }
      u.at = Math.max(d.fh, u.at - dt); if (d.rampe) u.lk = 0; if (d.v) this.marche(u, v, dt);
    }
    /** Avance vers la cible : ponts pour les troupes au sol, contournement des bâtiments. */
    marche(u, v, dt) {
      const d = V[u.c]; let gx = v.x, gy = v.y;
      if (!d.vol) {
        const Y = v.y > T.R0 && v.y < T.R1 ? (u.y < 16 ? T.R0 - 0.1 : T.R1 + 0.1) : v.y, dans = u.y > T.R0 && u.y < T.R1;
        if (dans || haut(u.y) !== haut(Y)) {
          const P = T.PONTS.slice().sort((a, b) => Math.abs(u.x - a) + Math.abs(v.x - a) * 0.6 - Math.abs(u.x - b) - Math.abs(v.x - b) * 0.6)[0], sort = haut(Y) ? T.R0 - 0.4 : T.R1 + 0.4;
          if (d.saute) { if (dans) { gx = u.x + U.clamp(P - u.x, -1.2, 1.2); gy = sort; } } // le sanglier saute où il veut, un peu attiré par le pont
          else if (dans) { gx = U.clamp(u.x, P - 0.7, P + 0.7); gy = sort; } else { const en = haut(u.y) ? T.R0 - 0.15 : T.R1 + 0.15; if (Math.abs(u.x - P) < T.LP - 0.35 && Math.abs(u.y - en) < 1.1) { gx = U.clamp(u.x, P - 0.8, P + 0.8); gy = sort; } else { gx = U.clamp(u.x, P - 0.7, P + 0.7); gy = en; } }
        }
      }
      let a = Math.atan2(gy - u.y, gx - u.x);
      if (!d.vol) for (const o of this.u) { const q = V[o.c]; if (!q.b || o === v || o.hp <= 0) continue; const D0 = dist(u, o), m = q.cr + d.cr + 0.45; if (D0 > m) continue; const b = Math.atan2(o.y - u.y, o.x - u.x), k = U.dang(b, a); if (Math.abs(k) < 1.45) a = b + (k >= 0 ? 1.5 : -1.5); }
      let vit = d.v * (u.rg > 0 ? 1.35 : 1); if (d.charge) { u.ch += vit * dt; if (u.ch >= d.charge) vit *= 2; } u.x += Math.cos(a) * vit * dt; u.y += Math.sin(a) * vit * dt; u.a = a; u.mv = 1; u.z = d.saute && u.y > T.R0 && u.y < T.R1 ? Math.sin((u.y - T.R0) / (T.R1 - T.R0) * Math.PI) * 1.1 : 0; if (u.rg > 0) u.rg -= dt;
    }
    /** Élan : fonce jusqu'à la cible, intouchable, puis frappe. */
    elance(u, dt) {
      const E = u.el, v = this.par(E.t); if (v && v.hp > 0) { E.x = v.x; E.y = v.y; } const q = Math.hypot(E.x - u.x, E.y - u.y), r = V[u.c].cr + (v ? V[v.c].cr : 0), p = E.v * dt; u.a = Math.atan2(E.y - u.y, E.x - u.x); u.w = 1; if (E.h) u.z = Math.sin(U.clamp((q - r) / E.d0, 0, 1) * Math.PI) * 2.2;
      if (q - r > p) { u.x += Math.cos(u.a) * p; u.y += Math.sin(u.a) * p; E.p += dt; if (E.p < 2) return; } u.el = null; u.z = 0; u.at = V[u.c].hs;
      if (E.r) { this.zone(u.x, u.y, E.r, u.e, E.d, u.o, { air: false, pousse: 1 }); this.ev('boom', u.x, u.y, { k: 'choc', r: E.r }); } else if (v && v.hp > 0) { this.blesse(v, E.d, u.e, u.o); this.ev('hit', v.x, v.y, { k: 'coup' }); } if (u.cha) this.ruee(u);
    }
    frappe(u, v) {
      const d = V[u.c], n = d.charge && u.ch >= d.charge ? d.d * 2 : d.d; if (u.v === 'rage') u.rg = 3;
      if (d.largue) { u.hp = 0; u.par = u.o; return; }
      if (d.esprit) { u.hp = 0; u.muet = 1; this.tire(u, v, v.x, v.y, { k: u.c, v: 9, e: u.e, o: u.o, arc: 1.2, s: u.c }); this.ev('pop', u.x, u.y); return; }
      if (d.rampe) { const k = u.lk < 2 ? 0 : u.lk < 4 ? 1 : 2; this.blesse(v, d.rampe[k], u.e, u.o); u.nr = k; return; }
      if (d.chaine) return this.chaine(u, v, d, n);
      if (d.tir) { const q = { k: d.tir[0], v: d.tir[1], e: u.e, o: u.o, d: n, sp: d.sp || 0, src: u.c, arc: d.tir[0] === 'bombe' ? 1.6 : 0, air: d.tg === 'a' }; if (u.v === 'braises') q.br = 1; this.tire(u, v, v.x, v.y, q); if (u.v === 'double') { const w = this.u.filter((o) => o !== v && this.visable(u, o) && dist(o, v) < 3.5).sort((a, b) => dist(a, v) - dist(b, v))[0]; if (w) this.tire(u, w, w.x, w.y, Object.assign({}, q)); } this.ev(d.tir[0] === 'balle' || d.tir[0] === 'boulet' ? 'shot' : 'tick', u.x, u.y); return; }
      if (d.sp) { const r = d.sp * (u.v === 'toupie' ? 1.4 : 1), x = d.autour ? u.x : v.x, y = d.autour ? u.y : v.y; this.zone(x, y, r, u.e, n, u.o, { air: d.tg === 'a', pousse: u.v === 'toupie' ? 0.8 : 0 }); this.ev('hit', x, y, { k: d.autour ? 'tour' : 'coup', r }); return; }
      if (d.vol && d.mort && d.mort.bombe) { this.zone(v.x, v.y, 0.4, u.e, n, u.o, { air: false }); this.ev('boom', v.x, v.y, { k: 'boum', r: 1.3 }); return; }
      this.blesse(v, n, u.e, u.o, d.ct); if (u.v === 'vampire') u.hp = Math.min(u.mx * 2, u.hp + 81); if (u.v === 'glouton' && v.hp <= 0) { u.hp = Math.min(u.mx * 1.5, u.hp + Math.min(900, 200 + v.mx * 0.3)); this.ev('pick', u.x, u.y, { k: 'soin', r: 1 }); } this.ev(n > 500 ? 'bad' : 'hit', v.x, v.y, { k: n > 500 ? 'gros' : 'coup' });
    }
    /** Éclair qui saute de cible en cible. */
    chaine(u, v, d, n) { const l = [v], pts = [U.r1(u.x), U.r1(u.y)]; while (l.length < d.chaine) { const f = l[l.length - 1], w = this.u.filter((o) => !l.includes(o) && o.e !== u.e && !o.inv && this.touchable(o, true) && dist(o, f) - V[o.c].cr <= d.saut).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (!w) break; l.push(w); } for (const o of l) { this.blesse(o, n, u.e, u.o); if (d.stun) this.etourdi(o, d.stun); pts.push(U.r1(o.x), U.r1(o.y)); } this.ev('shot', v.x, v.y, { k: 'eclair', p: pts, h: d.vol ? 1 : 0 }); }

    /* ---------- Projectiles et zones ---------- */
    vole(dt) {
      for (const p of this.p) {
        if (p.k === 'buche') { const s = C.buche.s; p.y += p.dy * s.v * dt; p.r -= s.v * dt; for (const v of this.u) { if (v.e === p.e || p.vus.includes(v.i) || !this.touchable(v, false) || Math.abs(v.x - p.x) > s.r + V[v.c].cr || Math.abs(v.y - p.y) > 0.6 + V[v.c].cr) continue; p.vus.push(v.i); this.blesse(v, s.d, p.e, p.o, s.ct); this.pousse(v, 0, 0, s.pousse, p.dy > 0 ? Math.PI / 2 : -Math.PI / 2); this.ev('hit', v.x, v.y, { k: 'coup' }); } if (p.r <= 0) p.fin = 1; continue; }
        const v = p.t ? this.par(p.t) : null; if (v && v.hp > 0 && !v.sous) { p.X = v.x; p.Y = v.y; } const q = Math.hypot(p.X - p.x, p.Y - p.y), s = p.v * dt; p.a = Math.atan2(p.Y - p.y, p.X - p.x); if (q > s) { p.x += (p.X - p.x) / q * s; p.y += (p.Y - p.y) / q * s; p.tt += s; p.z = p.arc ? Math.sin(Math.PI * U.clamp(p.tt / (p.tt + q), 0, 1)) * p.arc : 0; continue; }
        p.fin = 1; this.impact(p, v);
      }
      this.p = this.p.filter((p) => !p.fin);
    }
    impact(p, v) {
      const x = p.X, y = p.Y;
      if (p.s === 'boulefeu') { const s = C.boulefeu.s; this.zone(x, y, s.r, p.e, s.d, p.o, s); this.ev('boom', x, y, { k: 'boum', r: s.r }); return; }
      if (p.s === 'baril') { for (let k = 0; k < 3; k++) { const [a, b] = D.rang(3, k, 1.3), o = this.cree('gobelin', p.o, U.clamp(x + a, 0.4, 17.6), U.clamp(y + b, 0.4, 31.6), 0.35); if (o.y > T.R0 && o.y < T.R1) o.y = haut(o.y) ? T.R0 - 0.1 : T.R1 + 0.1; } this.ev('boom', x, y, { k: 'bois', r: 1.2 }); return; }
      const d = p.s && V[p.s]; if (d && d.esprit) { if (d.chaine) { const w = v && v.hp > 0 ? v : null; if (w) this.chaine(p, w, d, d.d); return; } this.zone(x, y, d.sp, p.e, d.d, p.o, { stun: d.stun, gel: d.gel }); if (d.soin) for (const o of this.u) if (o.e === p.e && !V[o.c].b && o.hp > 0 && Math.hypot(o.x - x, o.y - y) < d.rs) o.hp = Math.min(Math.max(o.mx, o.hp), o.hp + d.soin); this.ev(d.soin ? 'pick' : 'boom', x, y, { k: d.soin ? 'soin' : d.gel ? 'glace' : 'boum', r: d.soin ? d.rs : d.sp }); return; }
      if (p.sp) { this.zone(x, y, p.sp, p.e, p.d, p.o, { air: p.air }); this.ev(p.k === 'bombe' ? 'boom' : 'pop', x, y, { k: p.k === 'sort' ? 'magie' : 'boum', r: p.sp }); if (p.br) this.z.push({ i: this.n++, k: 'braises', x, y, r: 1.7, t: 3, T: 3, tk: 0.5, e: p.e, o: p.o }); return; }
      if (v && v.hp > 0) this.blesse(v, p.d, p.e, p.o);
    }
    zones(dt) {
      for (const z of this.z) {
        z.t -= dt; if (z.k === 'fleches') { if (z.t <= 0) { const s = C.fleches.s; this.zone(z.x, z.y, s.r, z.e, s.d, z.o, s); this.ev('tick', z.x, z.y, { k: 'volee' }); } continue; } if (z.k === 'bombe') { if (z.t <= 0) { this.zone(z.x, z.y, z.r, z.e, z.d, z.o, { air: false }); this.ev('boom', z.x, z.y, { k: 'boum', r: z.r }); } continue; }
        if (z.k === 'tornade') for (const v of this.u) { const d = V[v.c]; if (v.e === z.e || d.b || !this.touchable(v, true)) continue; const q = dist(v, z); if (q > z.r || q < 0.15) continue; const f = Math.min(q, 5.5 * dt * (1.15 - q / z.r * 0.4) * Math.min(1, 9 / d.m + 0.45)); v.x += (z.x - v.x) / q * f; v.y += (z.y - v.y) / q * f; if (v.ch !== undefined) v.ch = 0; }
        z.tk -= dt; if (z.tk <= 0) { const s = z.k === 'braises' ? { d: 45, ct: 0.5 } : C[z.k].s; if (z.k === 'tornade') { z.tk = 0.5; this.zone(z.x, z.y, z.r, z.e, s.d / 3, z.o, s); } else { z.tk = z.k === 'braises' ? 0.5 : 1; this.zone(z.x, z.y, z.r, z.e, s.d, z.o, { ct: s.ct, air: z.k !== 'braises' }); } }
      }
      this.z = this.z.filter((z) => z.t > 0);
    }

    /* ---------- Corps : reculs, séparation, rivière, bords ---------- */
    mvt(dt) {
      const L = this.u, n = L.length; for (const u of L) if (u.kt > 0) { u.kt -= dt; u.x += u.kx * dt; u.y += u.ky * dt; }
      for (let i = 0; i < n; i++) { const a = L[i], A = V[a.c]; if (a.sous || a.el) continue; for (let j = i + 1; j < n; j++) { const b = L[j], B = V[b.c]; if (!!A.vol !== !!B.vol || b.sous || b.el || (A.b && B.b)) continue; const dx = b.x - a.x, dy = b.y - a.y, m = A.cr + B.cr; if (dx > m || dx < -m || dy > m || dy < -m) continue; const q = Math.hypot(dx, dy); if (q >= m) continue; const nx = q > 0.01 ? dx / q : Math.cos(a.i), ny = q > 0.01 ? dy / q : Math.sin(a.i), k = (m - q) * (A.b || B.b ? 1 : 0.35), s = A.b ? 0 : B.b ? 1 : B.m / (A.m + B.m); a.x -= nx * k * s; a.y -= ny * k * s; b.x += nx * k * (1 - s); b.y += ny * k * (1 - s); } }
      for (const u of L) { const d = V[u.c]; if (d.b) continue; u.x = U.clamp(u.x, 0.35, T.W - 0.35); u.y = U.clamp(u.y, 0.35, T.H - 0.35); if (d.vol || d.saute || u.el || u.sous || u.y <= T.R0 || u.y >= T.R1) continue; const p = Math.abs(u.x - T.PONTS[0]) < Math.abs(u.x - T.PONTS[1]) ? T.PONTS[0] : T.PONTS[1], e = u.x - p; if (Math.abs(e) <= T.LP - 0.2) continue; if (Math.abs(e) < T.LP + 0.5) u.x = p + Math.sign(e) * (T.LP - 0.2); else u.y = haut(u.y) ? T.R0 : T.R1; }
    }
    morts() {
      const m = this.u.filter((u) => u.hp <= 0); if (!m.length) return; this.u = this.u.filter((u) => u.hp > 0);
      for (const u of m) {
        const d = V[u.c], q = d.mort; if (u.tour !== undefined) { this.tombe(u); continue; } if (u.v === 'releve') { const o = this.cree(u.c, u.o, u.x, u.y, 0.8); o.ev = 1; this.ev('pop', u.x, u.y, { k: 'ame' }); continue; }
        if (!d.b && !u.muet) for (const r of this.u) if (r.c === 'roisquelette' && r.am < 10 && dist(r, u) < 6) r.am++;
        if (!u.muet) this.ev(d.b ? 'boom' : 'pop', u.x, u.y, { k: d.b ? 'ruine' : 'mort', c: D.IV[u.c], e: u.e }); if (!q) continue;
        if (q.d) { this.zone(u.x, u.y, q.r, u.e, q.d, u.o, { air: true, pousse: 0.8 }); this.ev('boom', u.x, u.y, { k: 'boum', r: q.r }); } if (q.bombe) this.z.push({ i: this.n++, k: 'bombe', x: u.x, y: u.y, r: q.r, d: q.bombe, t: q.t, T: q.t, e: u.e, o: u.o });
        if (q.u) for (let k = 0; k < q.u[1]; k++) { const [a, b] = D.rang(q.u[1], k, q.u[1] === 2 ? 1.3 : 1.2), o = this.cree(q.u[0], u.o, U.clamp(u.x + a, 0.4, 17.6), U.clamp(u.y + b, 0.4, 31.6), 0.35); if (!V[o.c].vol && !V[o.c].b && (o.y > T.R0 && o.y < T.R1)) o.y = haut(o.y) ? T.R0 : T.R1; }
      }
    }
    couronne(e, o) { this.cou[e]++; const i = o !== undefined && this.eq[o] === e ? o : this.eq.indexOf(e); this.sc[i]++; }
    tombe(u) {
      const g = 1 - u.e; this.ev('boom', u.x, u.y, { k: 'tour', e: u.e, c: u.tour === 2 ? 1 : 0 });
      if (u.tour === 2) { while (this.cou[g] < 3) this.couronne(g, u.par); this.u = this.u.filter((v) => { if (v.tour === undefined || v.e !== u.e) return true; this.ev('boom', v.x, v.y, { k: 'tour', e: v.e, c: 0 }); return false; }); return this.arrete(g, 'La tour centrale est tombée'); }
      this.couronne(g, u.par); const r = this.u.find((v) => v.tour === 2 && v.e === u.e); if (r && !r.act) this.reveil(r); if (this.prol) this.arrete(g, 'Tour détruite en prolongation');
    }
    juge() {
      if (this.ph !== 'jeu') return; const [a, b] = this.cou, d = this.cfg.duree; if (!this.prol && this.tj >= d) { if (a !== b) return this.arrete(a > b ? 0 : 1, 'Temps écoulé'); this.prol = 1; this.ev('bad', 9, 16, { k: 'prol' }); }
      if (this.tj < d + this.cfg.prolong) return; const m = [0, 1].map((e) => Math.min(...this.u.filter((u) => u.tour !== undefined && u.e === e).map((u) => u.hp / u.mx))); this.arrete(Math.abs(m[0] - m[1]) < 0.0005 ? -1 : m[0] > m[1] ? 0 : 1, 'Départage : la tour la plus abîmée perd');
    }
    /** g : camp gagnant, -1 pour une égalité. Les effets se finissent avant l'écran de fin. */
    arrete(g, dit) { if (this.ph === 'fin') return; this.ph = 'fin'; this.gg = g; this.pause = 3.2; if (dit) this.say(dit); this.ev('win', 9, 16, { k: 'fin' }); }
    clore() {
      const g = this.gg; if (g < 0) return this.finish('Égalité'); const l = this.P.map((_, i) => i), noms = l.filter((i) => this.eq[i] === g).map((i) => this.P[i].name); this.finish(this.teams ? `${this.teams[g].n} : victoire !` : `${noms[0]} gagne !`);
      if (this.over) this.over.r = l.sort((x, y) => (this.eq[x] === g ? 0 : 1) - (this.eq[y] === g ? 0 : 1) || this.sc[y] - this.sc[x]);
    }
    force(draw, low) { const [a, b] = this.cou; if (this.over) return; if (this.ph === 'deck' || a === b) return this.finish('Égalité'); this.gg = a > b ? 0 : 1; this.clore(); }
    drop(i) { const e = this.eq[i]; if (!this.P.some((p, k) => !p.out && this.eq[k] === e) && this.P.length > 2 && !this.over) { this.gg = 1 - e; this.clore(); } }

    /* ---------- Bots ---------- */
    pense(i, dt) {
      const j = this.J[i], n = this.cfg.bot, e = this.eq[i]; if ((j.bt -= dt) > 0) return; j.bt = [4.2, 3, 0.45][n] * U.rnd(0.7, 1.3); if (j.ab) this.botCap(i, j);
      const moi = (u) => D.vu(e, u.x, u.y), main = j.m.map((k, m) => ({ k, m, c: C[k] })).filter((q) => q.c.c <= j.el); if (!main.length) return; const pose = (q, X, Y) => { if (n < 2) { const q = n ? 1.6 : 2.8; X += U.rnd(-q, q); Y += U.rnd(-0.5, q); } const [x, y] = D.vu(e, X, Y); return this.joue(i, q.m, x, y); };
      const en = this.u.filter((u) => u.e !== e && u.tour === undefined && u.hp > 0 && !u.sous && !u.inv), pour = (u) => (PRIX[u.c] || 1) * (0.35 + 0.65 * Math.min(1, u.hp / u.mx)), men = en.map((u) => ({ u, p: moi(u) })).filter((q) => q.p[1] > (n === 2 ? 16.5 : 15));
      // Sorts : seulement si le coup vaut son prix, ou pour finir une tour
      for (const q of main) if (q.c.t === 's' && q.c.s.d && n + Math.random() > 0.7) {
        const s = q.c.s, tot = s.k === 'fleches' ? s.d * 3 : s.k === 'poison' ? s.d * 6 : s.d; const t = this.u.find((u) => u.tour !== undefined && u.e !== e && u.hp <= tot * s.ct * 0.98); if (t && s.k !== 'buche' && s.k !== 'tornade') { const [X, Y] = moi(t); if (pose(q, X, Y)) return; }
        if (s.k === 'tornade' && men.length < 3) continue; let b = null, m = 0; for (const u of en) { const [X, Y] = moi(u); if (s.k === 'buche' && (V[u.c].vol || Y < 17 || Y > 27)) continue; let val = 0; for (const v of en) { if (V[v.c].vol && s.k === 'buche') continue; const d = s.k === 'buche' ? (Math.abs(v.x - u.x) < 2 && Math.abs(v.y - u.y) < 5 ? 0 : 9) : dist(u, v); if (d < s.r * 0.85) val += pour(v) * Math.min(1, tot / v.hp); } if (val > m) { m = val; b = [X, Y]; } } if (b && m > q.c.c * [1.5, 1.05, 0.9][n]) { if (pose(q, b[0], b[1] + (s.k === 'buche' ? 1.5 : 0))) return; }
      }
      // Défense
      if (men.length) {
        const g = men.reduce((a, q) => (q.p[1] + pour(q.u) * 2 > a.p[1] + pour(a.u) * 2 ? q : a)), pres = men.filter((q) => dist(q.u, g.u) < 4.5), force = pres.reduce((s, q) => s + pour(q.u), 0), def = this.u.filter((u) => u.e === e && u.tour === undefined && !V[u.c].b && Math.abs(moi(u)[1] - g.p[1]) < 7 && Math.abs(moi(u)[0] - g.p[0]) < 7).reduce((s, u) => s + pour(u), 0);
        if (force > def * [1.6, 1.15, 0.95][n] + 0.6 && Math.random() < [0.45, 0.7, 1][n]) {
          const air = !!V[g.u.c].vol, gros = V[g.u.c].h > 1500, nuee = pres.length >= 4; let b = null, m = -1; for (const q of main) { if (q.c.t === 's') continue; const d = V[q.c.u[0][0]], nb = q.c.u.reduce((s, u) => s + u[1], 0); if (d.tg === 'b' || (air && d.tg !== 'a')) continue; const dps = (d.rampe ? d.rampe[2] / d.hs * 0.6 : d.d / d.hs) * nb; let v = Math.min(3, dps / 220); if (nuee && (d.sp || d.chaine > 1)) v += 2.5; if (nuee && !d.sp && nb < 3) v -= 0.8; if (gros && (dps > 400 || d.b)) v += 1.8; if (V[g.u.c].tg === 'b' && d.b) v += 1.5; if (!nuee && !gros && q.c.c > force + 2.5) v -= 1.5; v -= q.c.c * 0.16; v += U.rnd(0, [2.5, 0.9, 0.3][n]); if (v > m) { m = v; b = q; } }
          if (b && m > 0.4) { const d = V[b.c.u[0][0]]; const X = d.b ? U.clamp(9 + (g.p[0] - 9) * 0.25, 7, 11) : d.r > 3 ? g.p[0] + (g.p[0] < 9 ? 1.2 : -1.2) : g.p[0], Y = d.b ? 21 : U.clamp(g.p[1] + (d.r > 3 ? 4.5 : V[g.u.c].v + (n === 2 ? 2.6 : 0.8)), 17.5, 29); if (pose(b, X, Y)) { j.av = 2.5; return; } }
        }
      }
      // Attaque : soutenir ce qui avance, sinon lancer une condition de victoire, sinon ne pas gâcher l'élixir
      const T2 = this.u.filter((u) => u.e === e && u.tour === undefined && !V[u.c].b), av = T2.filter((u) => V[u.c].h > 1200 && moi(u)[1] < 26).sort((a, b) => moi(a)[1] - moi(b)[1])[0], seuil = [9.6, 9.2, 9.6][n] - (j.av > 0 ? 1.5 : 0) - (this.x > 1 ? 1 : 0); j.av -= j.bt;
      if (av && j.el >= [7, 5, 7.5][n]) { const s = main.filter((q) => q.c.t === 't' && V[q.c.u[0][0]].tg !== 'b').sort((a, b) => (V[b.c.u[0][0]].r > 2 ? 1 : 0) - (V[a.c.u[0][0]].r > 2 ? 1 : 0) || U.rnd(-1, 1))[0], [X, Y] = moi(av); if (s && T2.length < 12 && pose(s, X, Math.max(17.5, Y + 2.5))) return; }
      if (j.el < seuil) return; const f = this.u.filter((u) => u.tour !== undefined && u.tour < 2 && u.e !== e).sort((a, b) => a.hp - b.hp)[0], lx = f ? moi(f)[0] : U.pick(T.PONTS), voie = Math.random() < 0.75 ? lx : 18 - lx, win = main.filter((q) => (q.c.u && V[q.c.u[0][0]].tg === 'b' && q.c.t !== 'b') || q.k === 'baril');
      if (win.length) { const q = U.pick(win); if (q.k === 'baril' || q.c.part) { const t = f || this.u.find((u) => u.tour === 2 && u.e !== e); if (t) { const [X, Y] = moi(t); if (pose(q, X, Y - (q.c.part ? 2 : 0))) return; } } else { const lourd = V[q.c.u[0][0]].v < 1; if (pose(q, voie + (lourd ? 0 : U.rnd(-0.6, 0.6)), lourd && this.tj < 150 ? 27.5 : 17.5)) return; } }
      if (j.el >= 9.3 || (j.el >= seuil && this.x > 1)) { const l = main.filter((q) => q.c.t === 't' && !q.c.part), q = U.pick(l); if (q) pose(q, voie, V[q.c.u[0][0]].h > 1500 ? 27 : 19 + U.rnd(0, 6)); else { const s = main.find((x) => x.c.t === 'b'); if (s) pose(s, 9, 21); } }
    }
    botCap(i, j) { const u = this.par(j.ab); if (!u) return; const v = u.t && this.par(u.t); if (!v || (v.tour !== undefined && u.c !== 'reine') || this.bord(u, v) > 6) return; if (u.c === 'roisquelette' && u.am < 4 && u.hp > u.mx * 0.5) return; this.capacite(i); }

    /* ---------- Ce que voit chaque joueur ---------- */
    view(i) {
      const j = this.J[i], o = { ph: this.ph, me: j ? this.eq[i] : 0 }; if (this.ph === 'deck') { o.td = Math.ceil(this.td); o.ok = this.J.map((q, k) => (q.ok || this.P[k].type === 'bot' ? 1 : 0)); if (j) o.d = j.d; return o; }
      const r = U.r2; o.eq = this.eq; o.cou = this.cou; o.x = this.x; o.pr = this.ph === 'pret' ? Math.ceil(this.pret) : 0; const D1 = this.cfg.duree; o.pl = this.prol ? 1 : 0; o.tl = Math.max(0, Math.ceil((this.prol ? D1 + this.cfg.prolong : D1) - this.tj)); if (this.ph === 'fin') o.g = this.gg;
      o.u = this.u.map((u) => { const d = V[u.c], q = { i: u.i, x: r(u.x), y: r(u.y), a: r(u.a), c: D.IV[u.c], o: u.o, e: u.e, h: Math.max(1, Math.ceil(u.hp)), f: (u.dp > 0 ? F.ARR : 0) | (u.mv ? F.MARCHE : 0) | (u.w ? F.ARME : 0) | (u.st > 0 ? F.GEL : 0) | (u.inv ? F.CACHE : 0) | (u.el || (d.charge && u.ch >= d.charge) || u.rg > 0 ? F.ELAN : 0) | (u.ev ? F.EVO : 0) | (u.sous ? F.TERRE : 0) | (u.cta > 0 || u.cha ? F.CAP : 0) | (u.bo > 0 ? F.BOUCL : 0) }; if (u.z) q.z = r(u.z); if (u.tour !== undefined) { q.t = u.tour; q.m = u.mx; q.ac = u.act; } if (d.rampe && u.w && u.t) { q.b = u.t; q.n = u.lk < 2 ? 0 : u.lk < 4 ? 1 : 2; } if (d.terrier) q.l = r(u.lv); if (u.am !== undefined && u.c === 'roisquelette') q.am = u.am; return q; });
      o.p = this.p.map((p) => ({ i: p.i, x: r(p.x), y: r(p.y), z: r(p.z), a: r(p.a), k: p.k, e: p.e })); o.z = this.z.map((z) => ({ i: z.i, k: z.k, x: r(z.x), y: r(z.y), r: z.r, t: r(z.t), e: z.e }));
      if (j) { o.el = r(j.el); o.m = j.m.map((k) => C[k].i); o.s = C[j.f[0]].i; const c = C[j.d[0]]; o.cy = c.ev ? [c.i, j.cy, c.ev.cy] : null; const u = j.ab && this.par(j.ab); if (u && u.hp > 0) { const q = V[u.c].cap; o.ab = [D.IV[u.c], q.c, Math.max(0, Math.ceil(u.cd)), u.dp > 0 ? 0 : 1]; } }
      return o;
    }
  };
})();
