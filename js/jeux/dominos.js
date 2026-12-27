/* Dominos : le double-six classique, avec ou sans pioche, chacun pour soi ou par équipes. Habillage : terrasse de café, table en bois, os et ébène. */
(function () {
  'use strict';
  const { GM } = window, U = GM.U, D = [];
  for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) D.push([a, b]);
  const pts = (d) => D[d][0] + D[d][1], dbl = (d) => D[d][0] === D[d][1];

  class G extends GM.Base {
    constructor(c, P) { super(c, P); this.r = 0; this.prem = -1; this.donne(); }
    donne() {
      this.r++; const l = this.active(), n = l.length > 2 ? 6 : 7; this.pk = U.shuffle(D.map((_, i) => i)); this.h = this.P.map((p) => (p.out ? [] : this.pk.splice(0, n)));
      this.ch = []; this.passe = 0; this.fin = 0; this.fait = null; this.doit = -1; let i = this.prem;
      // Première manche : le plus gros double commence. Ensuite : le gagnant précédent.
      if (i < 0 || this.P[i].out) { let b = -1; for (const j of l) for (const d of this.h[j]) { const v = dbl(d) ? 50 + d : pts(d) + D[d][1] / 10; if (v > b) { b = v; i = j; this.doit = d; } } }
      this.turn = i; this.nv();
    }
    nv() { this.tm = this.cfg.turnTime; this.bt = U.rnd(0.9, 1.9); this.info = `Manche ${this.r}/${this.cfg.rounds}`; }
    bouts() { return this.ch.length ? [this.ch[0].a, this.ch[this.ch.length - 1].b] : null; }
    /** Côtés où ce domino se pose : 0 à gauche, 1 à droite. */
    cotes(d) { if (this.doit >= 0) return d === this.doit ? [1] : []; const B = this.bouts(); return B ? [0, 1].filter((k) => D[d].includes(B[k])) : [1]; }
    jouables(i) { return this.h[i].filter((d) => this.cotes(d).length); }
    pose(i, d, k) {
      const n = this.h[i].indexOf(d), l = this.cotes(d); if (n < 0 || !l.length) return; if (!l.includes(k)) k = l[0];
      this.h[i].splice(n, 1); this.doit = -1; this.passe = 0; let [a, b] = D[d]; const B = this.bouts();
      if (!B) this.ch.push({ d, a, b, c: 1 }); else if (k) { if (a !== B[1]) [a, b] = [b, a]; this.ch.push({ d, a, b, c: 1 }); } else { if (b !== B[0]) [a, b] = [b, a]; this.ch.unshift({ d, a, b, c: 0 }); }
      this.ev('tock'); if (!this.h[i].length) return this.bilan(i, false); if (this.h[i].length === 1) this.say(`${this.P[i].name} : dernier domino !`); this.suite();
    }
    suite() { this.turn = this.nextTurn(this.turn); this.nv(); }
    pioche(i) {
      if (this.jouables(i).length) return; const libre = this.cfg.pioche ? this.pk.length : 0;
      if (libre) { this.h[i].push(this.pk.pop()); this.ev('tick'); this.bt = 0.6; this.tm = Math.max(this.tm, 6); return; }
      this.passe++; this.say(`${this.P[i].name} passe`); this.ev('pop'); if (this.passe >= this.active().length) return this.bilan(-1, true); this.suite();
    }
    bilan(i, bloque) {
      const l = this.active(), S = (j) => this.h[j].reduce((s, d) => s + pts(d), 0);
      if (bloque) { const m = Math.min(...l.map(S)), q = l.filter((j) => S(j) === m); this.fin = 6; this.ev('bad'); if (q.length > 1 && !q.every((j) => this.ally(j, q[0]))) { this.fait = { i: -1, p: 0, b: 1 }; this.prem = q[0]; this.say('Jeu bloqué, égalité : personne ne marque'); return; } i = q[0]; }
      const p = l.reduce((s, j) => s + (this.ally(i, j) ? 0 : S(j)), 0); this.sc[i] += p; this.prem = i; this.fait = { i, p, b: bloque ? 1 : 0 }; this.fin = 6; if (!bloque) this.ev('win'); this.say(`${bloque ? 'Jeu bloqué. ' : ''}${this.P[i].name} marque ${p}`);
    }
    input(i, a) { if (this.fin || i !== this.turn) return; if (a.t === 'd') this.pose(i, a.d | 0, a.c | 0); if (a.t === 'p') this.pioche(i); }
    ia(i) {
      const l = this.jouables(i); if (!l.length) return this.pioche(i); if (this.cfg.bot === 0) { const d = U.pick(l); return this.pose(i, d, U.pick(this.cotes(d))); }
      let b = null, bv = -1e9; const c = Array(7).fill(0); for (const d of this.h[i]) for (const x of new Set(D[d])) c[x]++;
      for (const d of l) for (const k of this.cotes(d)) { const B = this.bouts(), o = B ? (D[d][0] === B[k] ? D[d][1] : D[d][0]) : D[d][1], reste = B ? B[1 - k] : D[d][0]; let v = pts(d) * 0.5 + (dbl(d) ? 5 : 0) + (c[o] - 1) * 2.2 + c[reste] * 1.2; if (this.cfg.bot === 2) { const vus = this.ch.reduce((s, e) => s + (D[e.d].includes(o) ? 1 : 0), 0) + c[o]; if (vus >= 6 && c[o] > 1) v += 6; } if (v > bv) { bv = v; b = [d, k]; } }
      this.pose(i, b[0], b[1]);
    }
    step(dt) {
      if (this.fin > 0) { this.fin -= dt; if (this.fin <= 0) { this.fin = 0; if (this.r >= this.cfg.rounds) this.finish(); else this.donne(); } return; }
      this.tm -= dt; const i = this.turn; if (this.bot(i)) { this.bt -= dt; if (this.bt <= 0) this.ia(i); return; }
      if (this.tm <= 0) { const l = this.jouables(i); if (l.length) this.pose(i, l[0], -1); else this.pioche(i); }
    }
    drop(i) { this.pk.push(...this.h[i]); U.shuffle(this.pk); this.h[i] = []; if (this.doit >= 0) this.doit = -1; if (i === this.turn && !this.fin && this.active().length > 1) this.suite(); }
    view(i) { const moi = i === this.turn && !this.fin; return { h: this.h[i] || [], n: this.h.map((h) => h.length), ch: this.ch.map((e) => [e.d, e.a, e.b, e.c]), j: moi ? this.jouables(i).map((d) => [d, this.cotes(d)]) : [], pk: this.pk.length, pi: this.cfg.pioche && this.pk.length ? 1 : 0, tm: Math.max(0, Math.ceil(this.tm)), f: this.fin > 0 ? this.fait : null, all: this.fin > 0 ? this.h : null }; }
  }

  /* ---------- Dessin ---------- */
  const PIP = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  const ENCRE = ['', '#2b6cb0', '#2f855a', '#c53030', '#6b46c1', '#c05621', '#1a202c'];
  /** Domino couché, centré en 0,0 : 20 × 10. Le chiffre a est à gauche. */
  const tuile = (a, b, cls) => `<g class="${cls || ''}"><rect x="-9.7" y="-4.2" width="19.4" height="9.4" rx="1.7" fill="#b9a684"/><rect x="-9.7" y="-4.7" width="19.4" height="9.2" rx="1.7" fill="#fdf8ea" stroke="#8d7b5c" stroke-width=".35"/><path d="M0-3.4V3.2" stroke="#b9a684" stroke-width=".5"/><circle r=".8" cy="-.1" fill="#d8a43a"/>${[[a, -4.9], [b, 4.9]].map(([n, x]) => PIP[n].map(([p, q]) => `<circle cx="${x + p * 2.4}" cy="${q * 2.4 - 0.1}" r=".95" fill="${ENCRE[n]}"/>`).join('')).join('')}</g>`;
  /** Place chaque domino : deux bras partent du premier posé, tournent au bord et reviennent. Unité : une demi-tuile (10). */
  function serpent(ch, lim) {
    if (!ch.length) return { R: [], bouts: [{ x: 0, y: 0, r: 0 }, { x: 0, y: 0, r: 0 }] };
    const o = Math.max(0, ch.findIndex((e, i) => e[3] === 1 && (i === 0 || ch[i - 1][3] === 0))), R = Array(ch.length), T = (x, y, r) => ({ x, y, r });
    const e0 = ch[o]; const d0 = e0[1] === e0[2]; R[o] = T(0, 0, d0 ? 90 : 0);
    const bras = (s, liste) => {
      // (x, y) : milieu de la dernière demi-case ; sens : horizontal h (±1) ou vertical (h = 0) ; large : la dernière tuile est en travers
      let x = d0 ? 0 : s * 0.5, y = 0, h = s, bas = 0, large = d0; const v = s; const pos = [];
      for (const [, a, b] of liste) {
        const t = a === b, L = t ? 1 : 2;
        if (h && (x + h * L) * h > lim) { bas = 0; const deb = large ? 0.5 : 0; y += v * deb; h = 0; }
        else if (!h && bas >= 2) { h = x > 0 ? -1 : 1; if (large) x += h * 0.5; }
        if (h) { pos.push(T(x + h * (L + 1) / 2, y, t ? 90 : h > 0 === s > 0 ? 0 : 180)); x += h * L; } else { pos.push(T(x, y + v * (L + 1) / 2, t ? 0 : 90)); y += v * L; bas += L; }
        large = t;
      }
      return [pos, T(x + (h || 0) * 1.5, y + (h ? 0 : v * 1.5), h ? 0 : 90)];
    };
    const [d, fd] = bras(1, ch.slice(o + 1)), [g, fg] = bras(-1, ch.slice(0, o).reverse()); d.forEach((p, i) => (R[o + 1 + i] = p)); g.forEach((p, i) => (R[o - 1 - i] = p)); return { R, bouts: [fg, fd] };
  }
  GM.Dominos = { serpent, D };

  GM.engine('dominos', {
    create: (c, P) => new G(c, P), dom: true, nocount: true, hud: 'left', perPlayer: true, hz: 6, fixedOrder: true,
    keys: 'Clique sur un domino pour le poser. S’il va des deux côtés, choisis le bout qui clignote. Bloqué ? Pioche ou passe',
    theme: { bg: '#4b6b57', fg: '#fff8e6', ac: '#f0b84a', panel: 'rgba(32,50,40,.92)', font: "'Lexend',sans-serif", gfont: 'Lexend:wght@500;800', rad: '12px' },
    client(C) {
      let sig = '', pris = -1;
      return { draw(c, w, h, g) {
        const e = C.ui.querySelector('#doT'); if (e) e.textContent = `${g.tm} s`; const tu = C.snap.tu, etroit = w < h, k = JSON.stringify([Object.assign({}, g, { tm: 0 }), tu, pris, etroit]); if (k === sig) return; sig = k;
        const moi = tu === C.me && !g.f, J = new Map(g.j); if (!J.has(pris)) pris = -1; const S = serpent(g.ch, etroit ? 5.5 : 10.5), vifs = pris >= 0 ? J.get(pris) : [];
        let x0 = -6, x1 = 6, y0 = -2, y1 = 2; const voir = (p) => { x0 = Math.min(x0, p.x - 1.3); x1 = Math.max(x1, p.x + 1.3); y0 = Math.min(y0, p.y - 1.3); y1 = Math.max(y1, p.y + 1.3); }; if (g.ch.length) S.R.forEach(voir); vifs.forEach((q) => g.ch.length && voir(S.bouts[q]));
        const tab = `<svg class="do-tab" viewBox="${x0 * 10} ${y0 * 10} ${(x1 - x0) * 10} ${(y1 - y0) * 10}">${g.ch.map((t, i) => { const p = S.R[i]; let rot = p.r; if (t[1] !== t[2]) { const autre = S.R[i + 1] || null, av = S.R[i - 1] || null; const vers = autre ? [autre.x - p.x, autre.y - p.y] : av ? [p.x - av.x, p.y - av.y] : [1, 0]; rot = p.r % 180 === 0 ? (vers[0] < -0.01 || (Math.abs(vers[0]) < 0.01 && av && p.x < av.x) ? 180 : 0) : vers[1] < -0.01 ? -90 : 90; } return `<g transform="translate(${p.x * 10} ${p.y * 10}) rotate(${rot})">${tuile(t[1], t[2])}</g>`; }).join('')}${g.ch.length ? vifs.map((q) => { const p = S.bouts[q]; return `<g data-b="${q}" class="do-b" transform="translate(${p.x * 10} ${p.y * 10}) rotate(${p.r})"><rect x="-9.7" y="-4.7" width="19.4" height="9.4" rx="1.7"/></g>`; }).join('') : ''}</svg>`;
        const adv = C.P.map((p, i) => (i === C.me || C.snap.out[i] ? '' : `<div class="do-j ${i === tu && !g.f ? 'on' : ''}" style="--c:${p.color}"><b>${U.esc(p.name)}</b><span>${g.all ? g.all[i].map((d) => `<svg viewBox="-10 -5 20 10">${tuile(...D[d])}</svg>`).join('') || 'Plus rien !' : '<i></i>'.repeat(g.n[i])}</span></div>`)).join('');
        const msg = g.f ? (g.f.i < 0 ? 'Jeu bloqué : égalité' : `${U.esc(C.name(g.f.i))} gagne la manche : +${g.f.p}`) : moi ? (pris >= 0 && vifs.length > 1 ? 'Choisis un bout' : g.j.length ? 'À toi de jouer' : g.pi ? 'Rien ne va : pioche' : 'Rien ne va : passe') : `Au tour de ${U.esc(C.name(tu))}`;
        C.ui.innerHTML = `<div class="do"><div class="do-a">${adv}</div><div class="do-t">${tab}<small>${C.cfg.pioche ? `Pioche : ${g.pk}` : `${g.pk} dominos écartés`}</small></div><p class="cons">${msg} ${g.f ? '' : `<em id="doT">${g.tm} s</em>`}</p><div class="do-h">${g.h.slice().sort((a, b) => a - b).map((d) => `<button type="button" data-d="${d}" class="${pris === d ? 'on' : ''}" ${J.has(d) ? '' : 'disabled'} aria-label="${D[d].join(' ')}"><svg viewBox="-5.5 -10.4 11 21"><g transform="rotate(90)">${tuile(...D[d])}</g></svg></button>`).join('')}${moi && !g.j.length ? `<button type="button" class="go" id="doP">${g.pi ? 'Piocher' : 'Passer'}</button>` : ''}</div></div>`;
        C.ui.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { const d = +b.dataset.d, l = J.get(d); if (l.length > 1 && g.ch.length) { pris = pris === d ? -1 : d; sig = ''; } else C.send({ t: 'd', d, c: l[0] }); }));
        C.ui.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => { C.send({ t: 'd', d: pris, c: +b.dataset.b }); pris = -1; })); const p = C.ui.querySelector('#doP'); if (p) p.onclick = () => C.send({ t: 'p' });
      } };
    },
  });
})();
