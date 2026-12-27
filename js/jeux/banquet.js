/* Le Banquet des Baratineurs : jeu de bluff original. Des ustensiles de cuisine jettent des ingrédients cachés dans une marmite ; le menteur pris (ou l'accusateur
   trop pressé) choisit une de ses six tasses, dont une au piment volcanique. Deux modes : cartes (avec marmite qui déborde) et gobelets de dés. */
(function () {
  'use strict';
  const { GM } = window, U = GM.U, NB = 6;
  const ING = [['Carotte', 'carottes', '#ef8a32'], ['Champignon', 'champignons', '#b98a66'], ['Citron', 'citrons', '#f3d13c'], ['Épice magique', 'épices', '#8d5bd0']], MAGIE = 3;

  class G extends GM.Base {
    constructor(c, P) { super(c, P); this.tasses = P.map(() => { const b = []; for (let v = 0; v < c.vies; v++) b.push(this.service()); return b; }); this.morts = 0; this.r = 0; this.prem = U.int(0, P.length - 1); this.manche(); }
    service() { return { p: U.int(0, NB - 1), b: [] }; }
    manche() {
      const l = this.active(); this.r++; if (this.P[this.prem].out) this.prem = this.nextTurn(this.prem); this.turn = this.prem; this.der = null; this.res = null; this.boit = -1; this.gorgee = null; this.tot = 0;
      if (this.cfg.mode === 'des') this.h = this.P.map((p) => (p.out ? [] : Array.from({ length: this.cfg.nbDes }, () => U.int(1, 6)).sort()));
      else { const T = l.length * 5, mg = Math.max(1, Math.round(T * 0.1)), pk = Array(mg).fill(MAGIE); for (let k = 0; pk.length < T; k++) pk.push(k % 3); U.shuffle(pk); this.h = this.P.map((p) => (p.out ? [] : pk.splice(0, 5).sort())); this.plat = U.int(0, 2); }
      this.ph = 'jeu'; this.nv(); this.ev('tock');
    }
    nv() { this.tm = this.cfg.turnTime; this.bt = U.rnd(1.4, 3); this.info = this.cfg.mode === 'des' ? `Service ${this.r}` : `Service ${this.r} · recette : ${ING[this.plat][1]}`; }
    vrai(c) { return c === this.plat || c === MAGIE; }
    /** Prochain joueur qui a encore de quoi jouer (cartes) ; soi-même s'il ne reste que lui. */
    suivant(i) { let j = i; for (let k = 0; k < this.P.length; k++) { j = this.nextTurn(j); if (j === i || this.h[j].length) return j; } return i; }
    jette(i, idx) {
      const u = [...new Set(idx)].filter((k) => Number.isInteger(k) && k >= 0 && k < this.h[i].length).slice(0, 3); if (!u.length) return;
      const c = u.map((k) => this.h[i][k]); this.h[i] = this.h[i].filter((_, k) => !u.includes(k)); this.der = { i, n: c.length, c }; this.tot += c.length; this.ev('splash');
      const s = this.suivant(i);
      if (this.tot >= this.cfg.marmite) { this.say('La marmite déborde : on vérifie !'); return this.verifie(-1); }
      if (s === i || !this.h[s].length) { this.say('Plus personne n’a d’ingrédient : on vérifie !'); return this.verifie(-1); }
      this.turn = s; this.nv();
    }
    plusHaut(n, f) { const d = this.der; return n <= this.h.reduce((s, h) => s + h.length, 0) && (!d || n > d.n || (n === d.n && f > d.f)); }
    annonce(i, n, f) { if (n < 1 || f < 1 || f > 6 || !this.plusHaut(n, f)) return; this.der = { i, n, f }; this.ev('tock'); this.turn = this.nextTurn(i); this.nv(); }
    compte(f) { return this.h.reduce((s, h) => s + h.filter((d) => d === f || (this.cfg.joker && d === 1)).length, 0); }
    /** j : accusateur, -1 si c'est la marmite qui parle. */
    verifie(j) {
      const d = this.der; if (!d || this.ph !== 'jeu') return; const honnete = this.cfg.mode === 'des' ? this.compte(d.f) >= d.n : d.c.every((c) => this.vrai(c)); let k = honnete ? j : d.i;
      if (honnete && j < 0) k = -1; this.res = { j, h: honnete ? 1 : 0, k, n: this.cfg.mode === 'des' ? this.compte(d.f) : 0 }; this.boit = k; this.ph = 'montre'; this.tm = 4.5; this.ev(honnete ? 'pop' : 'bad');
    }
    boire(k) {
      const i = this.boit, s = this.tasses[i][0]; if (this.ph !== 'tasse' || k < 0 || k >= NB || s.b.includes(k)) return; s.b.push(k); const feu = s.p === k; this.gorgee = { i, k, feu: feu ? 1 : 0 }; this.ph = 'gloups'; this.tm = 3.2; this.ev(feu ? 'boom' : 'pick');
      if (feu) { this.tasses[i].shift(); if (!this.tasses[i].length) { this.sc[i] = this.morts++; this.P[i].out = true; this.say(`${this.P[i].name} crache du feu et quitte la table !`); } else this.say(`${this.P[i].name} crache du feu et reçoit un nouveau plateau`); } else this.say(`${this.P[i].name} : juste du thé, ouf !`);
    }
    input(i, a) {
      if (this.ph === 'tasse' && i === this.boit && a.t === 't') return this.boire(a.k | 0); if (this.ph !== 'jeu' || i !== this.turn) return;
      if (a.t === 'b' && this.der) { this.ev('pop'); return this.verifie(i); } if (this.cfg.mode === 'des') { if (a.t === 'a') this.annonce(i, a.n | 0, a.f | 0); } else if (a.t === 'c' && Array.isArray(a.c)) this.jette(i, a.c);
    }
    /** Chance que la dernière annonce soit vraie, vue par le joueur i. */
    chance(i) {
      const d = this.der, bin = (n, p, k) => { let s = 0, t = Math.pow(1 - p, n); for (let q = 0; q <= n; q++) { if (q >= k) s += t; t = t * (n - q) / (q + 1) * p / (1 - p); } return s; };
      if (this.cfg.mode === 'des') { const J = this.cfg.joker && d.f !== 1, m = this.h[i].filter((x) => x === d.f || (J && x === 1)).length, n = this.h.reduce((s, h, j) => s + (j === i ? 0 : h.length), 0); return d.n <= m ? 1 : bin(n, J ? 1 / 3 : 1 / 6, d.n - m); }
      const T = this.active().length * 5, bons = Math.round(T * 0.37) - this.h[i].filter((c) => this.vrai(c)).length; return bons < d.n ? 0 : Math.pow(U.clamp(bons / (T - 5), 0.05, 0.9), d.n * 0.62) + 0.12;
    }
    ia(i) {
      const niv = this.cfg.bot, q = this.der ? this.chance(i) : 1, seuil = [0.2, 0.27, 0.33][niv] + U.rnd(-0.1, 0.1) * (3 - niv);
      if (this.cfg.mode === 'des') {
        if (this.der && q < seuil) return this.verifie(i); const T = this.h.reduce((s, h) => s + h.length, 0), J = this.cfg.joker, d0 = this.der; let b = null, bv = -9;
        for (let f = 1; f <= 6; f++) { const m = this.h[i].filter((x) => x === f || (J && x === 1)).length, est = m + (T - this.h[i].length) * (J && f !== 1 ? 1 / 3 : 1 / 6); for (let n = 1; n <= T; n++) { if (!this.plusHaut(n, f)) continue; const v = -Math.abs(est - 0.7 - n) + m * 0.25 + U.rnd(0, [1.2, 0.7, 0.4][niv]); if (v > bv) { bv = v; b = [n, f]; } break; } }
        if (!b) return this.verifie(i); if (d0 && bv < -2.2) return this.verifie(i); return this.annonce(i, b[0], b[1]);
      }
      if (this.der && q < seuil) return this.verifie(i);
      const v = this.h[i].map((c, k) => k).filter((k) => this.vrai(this.h[i][k])), f = this.h[i].map((c, k) => k).filter((k) => !v.includes(k)); // déborder en mentant serait fatal
      const risque = this.tot + 1 >= this.cfg.marmite; if (v.length && (risque || !f.length || Math.random() < [0.8, 0.62, 0.55][niv])) return this.jette(i, v.slice(0, U.int(1, Math.min(3, v.length)))); this.jette(i, U.shuffle(f.length ? f : v).slice(0, Math.random() < 0.75 ? 1 : 2));
    }
    step(dt) {
      this.tm -= dt;
      if (this.ph === 'jeu') { const i = this.turn; if (this.bot(i)) { this.bt -= dt; if (this.bt <= 0) this.ia(i); } else if (this.tm <= 0) { this.say(`${this.P[i].name} a trop hésité`); if (this.der) this.verifie(i); else if (this.cfg.mode === 'des') this.annonce(i, 1, this.h[i][0]); else this.jette(i, [0]); } return; }
      if (this.ph === 'montre') { if (this.tm > 0) return; if (this.boit < 0) { this.prem = this.nextTurn(this.der.i); return this.manche(); } this.ph = 'tasse'; this.tm = 12; this.bt = U.rnd(1.2, 2.6); return; }
      if (this.ph === 'tasse') { const b = this.boit < 0 || this.P[this.boit].out ? -1 : this.boit; if (b < 0) { this.prem = this.nextTurn(this.turn); return this.manche(); } const l = Array.from({ length: NB }, (_, k) => k).filter((k) => !this.tasses[b][0].b.includes(k)); if (this.bot(b) ? (this.bt -= dt) <= 0 : this.tm <= 0) this.boire(U.pick(l)); return; }
      if (this.ph === 'gloups' && this.tm <= 0) { const l = this.active(); if (l.length <= 1) return this.fin(); this.prem = this.P[this.boit].out ? this.nextTurn(this.boit) : this.boit; this.manche(); }
    }
    fin() { const l = this.active(); for (const i of l) this.sc[i] = this.morts + this.tasses[i].length; this.finish(l.length === 1 ? `${this.P[l[0]].name} reste à table et gagne !` : null); }
    force() { if (!this.over) this.fin(); }
    drop(i) { this.sc[i] = this.morts++; this.h[i] = []; if (this.active().length < 2) return; if (this.ph === 'jeu' && (i === this.turn || (this.der && this.der.i === i))) { this.prem = this.nextTurn(i); this.manche(); } }
    view(i) {
      const M = this.ph !== 'jeu', des = this.cfg.mode === 'des', d = this.der;
      return { ph: this.ph, h: this.h[i] || [], n: this.h.map((h) => h.length), pl: des ? -1 : this.plat, tot: this.tot, d: d ? { i: d.i, n: d.n, f: d.f || 0, c: M && !des ? d.c : null } : null, all: M && des ? this.h : null, r: M ? this.res : null, bo: this.ph === 'tasse' || this.ph === 'gloups' ? this.boit : -1, g: this.ph === 'gloups' ? this.gorgee : null, ta: this.tasses.map((s) => [s.length, s.length ? s[0].b : []]), tm: Math.max(0, Math.ceil(this.tm)) };
    }
  }

  /* ---------- Dessins ---------- */
  const O = '#33211c', st = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const yeux = (x, y, e) => `<g fill="#fff" stroke="${O}" stroke-width="1.6"><circle cx="${x - e}" cy="${y}" r="5.2"/><circle cx="${x + e}" cy="${y}" r="5.2"/></g><g fill="${O}"><circle cx="${x - e + 1}" cy="${y + 0.6}" r="2.3"/><circle cx="${x + e - 1}" cy="${y + 0.6}" r="2.3"/></g>`, bouche = (x, y, o) => (o ? `<ellipse cx="${x}" cy="${y + 2}" rx="5" ry="6" fill="#8c2f24" stroke="${O}" stroke-width="1.6"/>` : `<path d="M${x - 6} ${y}q6 6 12 0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`);
  // Convives : [nom, dessin du corps (couleur c), œil x, y, écart]. Cadre 80 × 80.
  const CONV = [
    ['Théière', (c) => `<path d="M58 40q16-14 18-2 0 8-18 20zM20 42Q6 40 5 28l7-2q3 10 14 8z" fill="${c}" ${st}/><path d="M16 50a24 23 0 0 1 48 0q0 22-24 22T16 50z" fill="${c}" ${st}/><path d="M26 30q14-10 28 0z" fill="#fff4dc" ${st}/><circle cx="40" cy="21" r="4" fill="#fff4dc" ${st}/>`, 40, 47, 9],
    ['Moulin à poivre', (c) => `<path d="M26 72q2-16 6-22-8-6-6-20h28q2 14-6 20 4 6 6 22z" fill="${c}" ${st}/><path d="M24 72h32v5H24z" fill="#6b4630" ${st}/><path d="M27 30a13 12 0 0 1 26 0z" fill="#6b4630" ${st}/><circle cx="40" cy="13" r="5" fill="#e8c468" ${st}/>`, 40, 37, 7],
    ['Grille-pain', (c) => `<path d="M25 32V16q0-6 6-6t6 6v16M43 32V16q0-6 6-6t6 6v16" fill="#e2a65a" ${st}/><rect x="12" y="28" width="56" height="42" rx="13" fill="${c}" ${st}/><path d="M68 42h7v9h-7" fill="#e8c468" ${st}/><path d="M18 70v5M62 70v5" ${st}/>`, 40, 46, 11],
    ['Passoire', (c) => `<path d="M12 38H2v6h12M68 38h10v6H66" fill="${c}" ${st}/><path d="M10 36h60q0 34-30 36T10 36z" fill="${c}" ${st}/><g fill="${O}" opacity=".55"><circle cx="20" cy="42" r="1.7"/><circle cx="60" cy="42" r="1.7"/><circle cx="24" cy="58" r="1.7"/><circle cx="56" cy="58" r="1.7"/><circle cx="33" cy="66" r="1.7"/><circle cx="47" cy="66" r="1.7"/></g><path d="M16 36q4-20 12-10 6-18 14-2 10-14 12 0 8-4 10 12z" fill="#ffe9a8" ${st}/>`, 40, 46, 9],
    ['Moufle', (c) => `<path d="M22 72V36Q22 8 42 8t20 26v38z" fill="${c}" ${st}/><path d="M24 52Q8 52 8 40t14-6z" fill="${c}" ${st}/><path d="M18 64h48v12H18z" fill="#fff4dc" ${st}/><path d="M26 64v12M36 64v12M46 64v12M56 64v12" stroke="#d98f6b" stroke-width="2"/>`, 42, 34, 8],
    ['Bocal', (c) => `<path d="M22 20h36v8q8 4 8 12v26q0 8-8 8H22q-8 0-8-8V40q0-8 8-12z" fill="#d9f0ef" ${st}/><path d="M16 46h48v20q0 6-7 6H23q-7 0-7-6z" fill="${c}"/><rect x="19" y="10" width="42" height="12" rx="3" fill="#c94f43" ${st}/>`, 40, 42, 9],
    ['Rouleau', (c) => `<rect x="36" y="2" width="9" height="14" rx="4" fill="#6b4630" ${st}/><rect x="36" y="66" width="9" height="12" rx="4" fill="#6b4630" ${st}/><rect x="23" y="13" width="35" height="55" rx="9" fill="#e2b57c" ${st}/><path d="M23 50h35v9H23z" fill="${c}" ${st}/>`, 40.5, 31, 8],
    ['Cocotte-minute', (c) => `<path d="M10 40H2v8h8M70 40h8v8h-8" fill="#5b5f6b" ${st}/><rect x="10" y="32" width="60" height="40" rx="9" fill="${c}" ${st}/><path d="M12 32q28-18 56 0z" fill="#c9cfd8" ${st}/><path d="M36 22v-8h8v8" fill="#5b5f6b" ${st}/>`, 40, 47, 10],
  ];
  const conv = (i, c, o) => { const v = CONV[i % CONV.length]; return `<svg viewBox="-4 -4 88 88">${v[1](c)}${yeux(v[2], v[3], v[4])}${bouche(v[2], v[3] + 11, o)}${o === 2 ? '<g class="bq-feu"><path d="M36 60q-22 14-20 26 4-6 8-5-2 6 2 8 2-8 8-8 0 6 6 7 0-10 6-14z" fill="#ff7a1f"/><path d="M37 62q-10 8-8 15 6-7 11-9z" fill="#ffd23f"/></g>' : ''}</svg>`; };
  const DI = [`<path d="M32 40Q22 78 40 96q18-18 8-56z" fill="#ef8a32" ${st}/><path d="M40 40Q24 30 26 16q10 4 13 16 0-16 6-22 6 10 1 23 6-10 14-10-2 14-18 19z" fill="#5da24a" ${st}/><path d="M34 56l8 2M46 68l-9 1" ${st}/>`, `<path d="M32 60h16q6 22 4 30H28q-2-8 4-30z" fill="#f6e7cf" ${st}/><path d="M12 62q0-40 28-40t28 40q-28 9-56 0z" fill="#b5764d" ${st}/><g fill="#f6e7cf"><circle cx="30" cy="42" r="5"/><circle cx="50" cy="36" r="4"/><circle cx="54" cy="52" r="4"/></g>`, `<path d="M40 24q22 4 24 30 0 28-24 36-24-8-24-36 2-26 24-30z" fill="#f3d13c" ${st}/><path d="M40 24q0-10 12-12 4 10-12 12z" fill="#5da24a" ${st}/><path d="M26 48q3-9 10-12" fill="none" stroke="#fff7c2" stroke-width="4" stroke-linecap="round"/>`, `<path d="M28 40h24v8q14 6 14 24t-26 18q-26 0-26-18t14-24z" fill="#8d5bd0" ${st}/><path d="M27 30h26v11H27z" fill="#d9b98b" ${st}/><path d="M40 54l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffe27a"/><g fill="#ffe27a"><circle cx="22" cy="22" r="2.5"/><circle cx="58" cy="18" r="3"/><circle cx="40" cy="12" r="2"/></g>`];
  const carte = (k, x) => `<${x === undefined ? 'span' : `button type="button" ${x}`} class="bq-c" style="--k:${ING[k][2]}"><svg viewBox="8 6 64 94">${DI[k]}</svg><b>${ING[k][0]}</b></${x === undefined ? 'span' : 'button'}>`, dos = '<span class="bq-c dos"></span>';
  const PT = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], de = (n, cl) => `<span class="bq-d ${cl || ''}">${Array.from({ length: 9 }, (_, k) => `<i${PT[n].includes(k) ? ' class="p"' : ''}></i>`).join('')}</span>`;
  const tasse = (k, bue, act, feu) => `<button type="button" class="bq-t ${bue ? 'bue' : ''} ${feu ? 'feu' : ''}" data-t="${k}" ${act && !bue ? '' : 'disabled'} aria-label="Tasse ${k + 1}"><svg viewBox="0 0 60 50"><path d="M44 16q14-2 12 10-2 10-14 9" fill="none" stroke="#e8d3b0" stroke-width="5"/><path d="M6 12h40q0 30-14 32H20Q6 42 6 12z" fill="${['#e76f51', '#2a9d8f', '#e9c46a', '#7b6fd0', '#d1668f', '#6aa84f'][k]}" ${st}/><ellipse cx="26" cy="12" rx="20" ry="5" fill="${bue ? (feu ? '#ff5b1f' : '#f1e2c6') : '#7a4a24'}" ${st}/></svg></button>`;

  GM.engine('banquet', {
    create: (c, P) => new G(c, P), dom: true, nocount: true, hud: 'left', perPlayer: true, hz: 6, fixedOrder: true, noscore: true,
    keys: 'Jette 1 à 3 ingrédients face cachée en jurant qu’ils sont dans la recette. Tu n’y crois pas ? Crie « Baratin ! ». Le perdant choisit une tasse… l’une est au piment',
    selon: (c) => (c.mode === 'des' ? { keys: 'Annonce combien de dés montrent une face, tous gobelets compris. Il faut toujours monter. Tu n’y crois pas ? « Baratin ! ». Le perdant choisit une tasse… l’une est au piment' } : null),
    theme: { bg: '#2f4a45', fg: '#fff4dc', ac: '#ffb84d', panel: 'rgba(28,46,42,.93)', font: "'Baloo 2',sans-serif", gfont: 'Baloo+2:wght@500;800', rad: '16px' },
    client(C) {
      let sig = '', ch = [], main = '', mise = null;
      return { draw(c, w, h, g) {
        const e = C.ui.querySelector('#bqT'); if (e) e.textContent = `${g.tm} s`; const tu = C.snap.tu, des = C.cfg.mode === 'des', hs = JSON.stringify(g.h); if (hs !== main) { main = hs; ch = []; }
        const moi = g.ph === 'jeu' && tu === C.me, d = g.d, T = g.n.reduce((a, b) => a + b, 0); if (!moi) mise = null; else if (des && !mise) mise = d ? (d.f < 6 ? [d.n, d.f + 1] : [d.n + 1, 1]) : [1, g.h[0] || 1];
        const k = JSON.stringify([Object.assign({}, g, { tm: 0 }), tu, ch, mise, C.snap.out]); if (k === sig) return; sig = k;
        const pers = C.P.map((p, i) => { const o = C.snap.out[i], feu = g.g && g.g.i === i && g.g.feu, on = g.ph === 'jeu' ? tu === i : g.bo === i || (g.ph === 'montre' && d && d.i === i); return `<div class="bq-p ${o && !feu ? 'out' : ''} ${on ? 'on' : ''}" style="--c:${p.color}">${conv(i, p.color, feu ? 2 : on ? 1 : 0)}<b>${U.esc(p.name)}</b><small>${o ? 'Sorti de table' : des ? `${g.n[i]} dés` : `${g.n[i]} carte${g.n[i] > 1 ? 's' : ''}`}${o ? '' : ` · ${NB - g.ta[i][1].length} tasses${g.ta[i][0] > 1 ? ` ×${g.ta[i][0]}` : ''}`}</small>${g.all && !o ? `<div class="bq-ds">${g.all[i].map((x) => de(x, d && (x === d.f || (C.cfg.joker && x === 1)) ? 'juste' : '')).join('')}</div>` : ''}${d && d.i === i && g.ph !== 'gloups' && g.ph !== 'tasse' ? `<em>${des ? `${d.n} × ${de(d.f)}` : `${d.n} ${d.n > 1 ? ING[g.pl][1] : ING[g.pl][0].toLowerCase()}, promis !`}</em>` : ''}</div>`; }).join('');
        const nom = (i) => U.esc(C.name(i)), R = g.r; let msg = '';
        if (g.ph === 'jeu') msg = moi ? (d ? `Tu crois ${nom(d.i)} ? Relance, ou crie au baratin` : 'À toi de commencer') : `Au tour de ${nom(tu)}`; else if (g.ph === 'montre') msg = (R.j < 0 ? (des ? '' : 'Vérification ! ') : `${nom(R.j)} crie « Baratin ! » `) + (des ? `Il y en avait ${R.n}. ` : '') + (R.h ? `${nom(d.i)} disait la vérité${R.k < 0 ? ', personne ne boit' : ` : ${nom(R.k)} va boire`}` : `${nom(d.i)} baratinait !`); else if (g.ph === 'tasse') msg = g.bo === C.me ? 'Choisis ta tasse… une seule est au piment' : `${nom(g.bo)} choisit une tasse`; else msg = g.g.feu ? `${nom(g.g.i)} a pris le piment volcanique !` : `${nom(g.g.i)} : c’était du thé`;
        const niveau = des ? 0.45 : Math.min(1, g.tot / C.cfg.marmite), centre = g.ph === 'tasse' || g.ph === 'gloups' ? `<div class="bq-ts">${Array.from({ length: NB }, (_, q) => { const b = g.g && g.g.feu ? [g.g.k] : g.ta[g.bo][1]; return tasse(q, b.includes(q), g.ph === 'tasse' && g.bo === C.me, g.g && g.g.feu && g.g.k === q); }).join('')}</div>`
          : `<div class="bq-m">${g.ph === 'montre' && !des && d ? `<div class="bq-r">${d.c.map((x) => carte(x)).join('')}</div>` : d && !des ? `<div class="bq-r">${dos.repeat(d.n)}</div>` : ''}<svg viewBox="0 0 200 130"><path d="M20 40H4v14h18M180 40h16v14h-18" fill="#3b3f4d" ${st}/><path d="M20 30h160q2 92-34 92H54Q18 122 20 30z" fill="#4a5062" ${st}/><path d="M32 44q2 62 26 66" fill="none" stroke="#7b8398" stroke-width="6" stroke-linecap="round"/><ellipse cx="100" cy="30" rx="80" ry="15" fill="#2a2d3a" ${st}/><ellipse cx="100" cy="${38 - niveau * 9}" rx="${66 + niveau * 11}" ry="${7 + niveau * 6}" fill="${des ? '#d98f3a' : ING[g.pl][2]}"/><g fill="#fff" opacity=".55" class="bq-bu"><circle cx="70" cy="28" r="5"/><circle cx="112" cy="32" r="4"/><circle cx="136" cy="27" r="3"/></g>${des ? '' : `<text x="100" y="86" text-anchor="middle" font-size="26" font-weight="800" fill="#fff4dc">${g.tot} / ${C.cfg.marmite}</text><text x="100" y="105" text-anchor="middle" font-size="12" fill="#fff4dc">avant de déborder</text>`}</svg></div>`;
        let bas = ''; if (C.me >= 0 && !C.snap.out[C.me]) bas = des ? `<div class="bq-main">${g.h.map((x) => de(x, mise && (x === mise[1] || (C.cfg.joker && x === 1)) ? 'juste' : '')).join('')}</div>${moi ? `<div class="bq-a"><span class="bq-n"><button type="button" data-n="-1">−</button><b>${mise[0]}</b><button type="button" data-n="1">+</button></span> × ${[1, 2, 3, 4, 5, 6].map((f) => `<button type="button" class="bq-f ${mise[1] === f ? 'on' : ''}" data-f="${f}" aria-label="Face ${f}">${de(f)}</button>`).join('')}<button type="button" class="go" id="bqA" ${mise[0] <= T && (!d || mise[0] > d.n || (mise[0] === d.n && mise[1] > d.f)) ? '' : 'disabled'}>Annoncer</button>${d ? '<button type="button" class="bara" id="bqB">Baratin !</button>' : ''}</div>` : ''}`
          : `<div class="bq-main">${g.h.map((x, q) => carte(x, `data-c="${q}" ${moi ? '' : 'disabled'} ${ch.includes(q) ? 'data-on' : ''}`)).join('') || '<p>Plus d’ingrédient : tu es tranquille pour ce service</p>'}</div>${moi ? `<div class="bq-a"><button type="button" class="go" id="bqJ" ${ch.length ? '' : 'disabled'}>Jeter ${ch.length || ''} « ${ING[g.pl][ch.length > 1 ? 1 : 0].toLowerCase()} »</button>${d ? '<button type="button" class="bara" id="bqB">Baratin !</button>' : ''}</div>` : ''}`;
        C.ui.innerHTML = `<div class="bq"><div class="bq-ps">${pers}</div><p class="cons">${msg} <em id="bqT">${g.tm} s</em></p>${des ? '' : `<p class="bq-rec">Recette du service : <b style="--k:${ING[g.pl][2]}">${ING[g.pl][1]}</b> <small>l’épice magique compte toujours</small></p>`}<div class="bq-ce">${centre}</div><div class="bq-ba">${bas}</div></div>`;
        const Q = (s, f) => C.ui.querySelectorAll(s).forEach((b) => (b.onclick = () => f(b))); Q('[data-c]', (b) => { const q = +b.dataset.c; if (ch.includes(q)) ch = ch.filter((x) => x !== q); else if (ch.length < 3) ch = ch.concat(q); }); Q('[data-t]', (b) => C.send({ t: 't', k: +b.dataset.t })); Q('[data-n]', (b) => { mise = [U.clamp(mise[0] + +b.dataset.n, 1, T), mise[1]]; }); Q('[data-f]', (b) => { mise = [mise[0], +b.dataset.f]; });
        Q('#bqJ', () => { C.send({ t: 'c', c: ch }); }); Q('#bqA', () => C.send({ t: 'a', n: mise[0], f: mise[1] })); Q('#bqB', () => C.send({ t: 'b' }));
      } };
    },
  });
})();
