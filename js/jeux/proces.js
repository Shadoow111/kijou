/* Le Procès : une affaire absurde, un accusé, deux avocats armés d'objets ridicules et un jury qui n'a que des témoins douteux.
   Affaires, pièces et témoignages écrits pour ce site. Habillage : palais de justice, bois sombre et velours vert. */
(function () {
  'use strict';
  const { GM } = window, U = GM.U;
  // [titre, chef d'accusation, témoignage à charge, témoignage à décharge]
  const AFF = [
    ['L’affaire du rond-point', 'd’avoir installé une piscine gonflable au milieu du rond-point', 'X portait une bouée canard à 7 h du matin.', 'X a peur de l’eau, même dans un verre.'],
    ['L’affaire des portes', 'd’avoir remplacé toutes les portes de la mairie par des rideaux de douche', 'X avait douze portes dans sa voiture.', 'X était coincé derrière une porte, ailleurs, tout l’après-midi.'],
    ['L’affaire de la fanfare', 'd’avoir caché des chaussettes sales dans tous les tubas de la fanfare', 'X marchait pieds nus ce soir-là.', 'X ne porte que des sandales depuis 2009.'],
    ['L’affaire du marathon', 'd’avoir fini premier du marathon en trottinette déguisée en jambes', 'X n’était même pas essoufflé.', 'X s’est arrêté pour aider un escargot, on l’a vu.'],
    ['L’affaire du zoo', 'd’avoir appris des gros mots aux perroquets du zoo', 'Les perroquets ont le même accent que X.', 'Les perroquets parlaient déjà comme ça le mois dernier.'],
    ['L’affaire du gâteau', 'd’avoir mangé la pièce montée du mariage avant les mariés', 'X avait de la crème jusqu’aux coudes.', 'X est allergique au mariage et à la crème.'],
    ['L’affaire de la météo', 'd’avoir vendu de faux nuages à des agriculteurs', 'X a acheté quatre cents kilos de coton.', 'X a lui aussi acheté un faux nuage, très cher.'],
    ['L’affaire du musée', 'd’avoir dessiné une moustache sur toutes les statues, y compris le gardien', 'X avait un feutre derrière chaque oreille.', 'X ne sait dessiner que des bateaux.'],
    ['L’affaire de l’ascenseur', 'd’avoir transformé l’ascenseur en sauna sans prévenir', 'X distribuait des serviettes au troisième.', 'X prend toujours l’escalier, à reculons.'],
    ['L’affaire des pigeons', 'd’avoir organisé un syndicat de pigeons contre la boulangerie', 'Un pigeon a salué X.', 'Les pigeons n’ont jamais accepté X.'],
    ['L’affaire du bus', 'd’avoir conduit le bus 12 jusqu’à la mer parce qu’il faisait beau', 'X a mis du sable plein le poste de conduite.', 'X était passager, et réclamait son arrêt.'],
    ['L’affaire de la statue', 'd’avoir remplacé la statue du fondateur par un épouvantail', 'X appelle la statue « mon colocataire ».', 'X a pleuré en voyant l’épouvantail.'],
    ['L’affaire du cinéma', 'd’avoir révélé la fin du film au mégaphone, avant le film', 'X avait un mégaphone neuf.', 'X s’est endormi pendant les publicités.'],
    ['L’affaire du fromage', 'd’avoir caché un fromage très mûr dans la ventilation du commissariat', 'Même X se pinçait le nez en parlant.', 'X était enrhumé et n’aurait pas trouvé ça drôle.'],
    ['L’affaire des feux rouges', 'd’avoir repeint tous les feux tricolores en rose', 'X avait un sourcil rose.', 'X ne distingue pas le rose du gris.'],
    ['L’affaire de la chorale', 'd’avoir fait chanter la chorale à l’envers', 'X tenait la partition face au miroir.', 'X chante si faux que personne ne l’aurait suivi.'],
    ['L’affaire du potager', 'd’avoir épousé une citrouille pour payer moins d’impôts', 'La citrouille portait une alliance.', 'X est déjà fiancé à une courgette.'],
    ['L’affaire de la bibliothèque', 'd’avoir remplacé la dernière page de tous les romans policiers', 'X répétait : « c’était le jardinier, partout ».', 'X n’a jamais dépassé la page trois.'],
    ['L’affaire du camping', 'd’avoir replanté toutes les tentes sur le toit du supermarché', 'X avait des sardines plein les poches.', 'X n’a jamais réussi à monter une tente.'],
    ['L’affaire du réveil', 'd’avoir avancé l’horloge de la ville pour aller goûter plus tôt', 'X goûtait à 14 h, l’air très satisfait.', 'X était en retard, comme toujours.'],
  ];
  const OBJ = ['une perruque mouillée', 'un ticket de caisse à 3 h 12', 'une photo floue d’un coude', 'un canard en plastique', 'une fourchette tordue', 'le journal intime d’un hamster', 'un gant gauche', 'une carte postale non signée', 'un reste de raclette', 'une trompette bouchée', 'un parapluie troué', 'trois poils de moustache', 'une empreinte de pantoufle', 'un selfie avec un ours en peluche', 'une facture de quarante melons', 'un sifflet pour dauphin', 'une boussole qui indique le sud', 'un sandwich à moitié mangé', 'une liste de courses codée', 'un abonnement à « Truites Magazine »', 'un dentier de rechange', 'une échelle pliante', 'des jumelles pour enfant', 'un cactus nommé Gérard', 'une cassette de chants de baleine', 'un ballon de baudruche dégonflé', 'une fausse barbe', 'une paire de skis en été', 'un pot de colle vide', 'une médaille de pétanque', 'un ticket de manège', 'un caleçon à carreaux', 'une lettre d’excuses pas finie', 'un aspirateur sans tuyau', 'un plan de la ville à l’envers', 'une corde à sauter mouillée', 'un œuf dur avec un visage', 'un diplôme de magicien', 'un seau rempli de clés', 'une tondeuse à gazon miniature'];
  const ARG = [
    ['Qui se promène avec ça sans être coupable ? Personne.', 'C’est exactement l’objet qu’il fallait pour commettre ce crime.', 'On l’a trouvé dans la poche de l’accusé. Encore tiède.', 'Regardez-le bien : cet objet a honte.', 'Mon expert est formel, et il a une blouse.', 'L’accusé a changé de couleur en le voyant.'],
    ['Avec ça dans les mains, impossible de faire autre chose, donc impossible d’être coupable.', 'Cet objet prouve que mon client était chez sa grand-mère.', 'Un coupable l’aurait jeté. Mon client l’a encadré.', 'Mon client l’a depuis l’enfance. Vous condamneriez un souvenir ?', 'Il manque une pièce : le vrai coupable court toujours !', 'Même le procureur en a un chez lui.'],
  ];
  const MOT = ['Je n’étais pas là, et si j’y étais, je dormais.', 'Ce n’est pas moi, c’est quelqu’un qui m’imite très mal.', 'Je le jure sur mon grille-pain.', 'Regardez mes yeux : est-ce que ce sont des yeux de coupable ?', 'J’ai un jumeau. Enfin, je crois.', 'Si je l’avais fait, je m’en serais vanté.', 'Je demande pardon, mais pour autre chose.', 'J’avais piscine.'];
  const fig = (s) => s.slice(0, 1).toUpperCase() + s.slice(1);

  class G extends GM.Base {
    constructor(c, P) { super(c, P); this.pile = U.shuffle(AFF.map((_, i) => i)); this.objs = []; this.ord = U.shuffle(P.map((_, i) => i)); this.r = 0; this.affaire(); }
    objet() { if (!this.objs.length) this.objs = U.shuffle(OBJ.map((_, i) => i)); return this.objs.pop(); }
    affaire() {
      const l = this.ord.filter((i) => !this.P[i].out); if (this.r >= this.cfg.rounds || l.length < 4) return this.finish(); const n = l.length, k = this.r++;
      this.a = AFF[this.pile[k % this.pile.length]]; this.acc = l[k % n]; this.role = this.P.map(() => 'jure'); this.role[this.acc] = 'accuse'; this.av = [l[(k + 1) % n], l[(k + 2) % n]]; this.role[this.av[0]] = 'procureur'; this.role[this.av[1]] = 'avocat';
      this.vrai = Math.random() < 0.5 ? 1 : 0; this.main = [0, 1].map(() => Array.from({ length: 5 }, () => this.objet())); this.pi = [[], []]; this.mot = '';
      const ju = this.jury(), m = Math.max(1, Math.round(ju.length * 0.7)), bon = U.shuffle(ju.slice()); this.tem = this.P.map((_, i) => (ju.includes(i) ? (ju.length === 1 ? (Math.random() < 0.7 ? this.vrai : 1 - this.vrai) : bon.indexOf(i) < m ? this.vrai : 1 - this.vrai) : -1)); // environ 7 témoins sur 10 disent vrai
      this.vote = {}; this.best = {}; this.obj = 0; this.ph = 'dossier'; this.tm = this.cfg.prep; this.bt = this.P.map(() => U.rnd(3, 10)); this.info = `Affaire ${this.r}/${this.cfg.rounds}`; this.ev('tock');
    }
    jury() { return this.active().filter((i) => this.role[i] === 'jure'); }
    phrase(c) { return U.pick(ARG[c]); }
    piece(c, o, s) { const l = this.pi[c]; if (l.length >= 2 || !this.main[c].includes(o)) return; this.main[c] = this.main[c].filter((x) => x !== o); l.push([o, U.ligne(s, 140) || this.phrase(c)]); this.ev('tick'); }
    pret() { return this.pi.every((l) => l.length >= 2) && !!this.mot; }
    audience() { [0, 1].forEach((c) => { while (this.pi[c].length < 2) this.piece(c, this.main[c][0], ''); }); if (!this.mot) this.mot = U.pick(MOT); this.plan = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]]; this.sc_ = 0; this.ph = 'audience'; this.tm = this.cfg.parole; this.ev('tock'); this.bt = this.P.map(() => U.rnd(1, 14)); }
    scrutin() { this.ph = 'vote'; this.tm = this.cfg.voteTime; this.bt = this.P.map(() => U.rnd(2, 8)); this.ev('tick'); }
    verdict() {
      const v = Object.values(this.vote), c = v.filter((x) => x === 1).length, cond = c > v.length - c ? 1 : 0; this.cond = cond; this.ph = 'verdict'; this.tm = 13; this.gain = this.P.map(() => 0); const G2 = this.gain;
      G2[this.av[cond ? 0 : 1]] += 3; if (!cond) G2[this.acc] += 3; for (const [i, x] of Object.entries(this.vote)) if (x === this.vrai) G2[i] += 2;
      for (const q of Object.values(this.best)) G2[q === 4 ? this.acc : this.av[q % 2]] += 1; G2.forEach((g, i) => { this.sc[i] += g; }); this.ev(cond ? 'bad' : 'win'); this.say(cond ? 'Coupable !' : v.length && c * 2 === v.length ? 'Doute : acquitté !' : 'Acquitté !');
    }
    input(i, a) {
      const R = this.role[i];
      if (this.ph === 'dossier') { if (a.t === 'p' && this.av.includes(i)) this.piece(this.av.indexOf(i), a.o | 0, a.s); if (a.t === 'm' && R === 'accuse') { const s = U.ligne(a.s, 140); if (s) { this.mot = s; this.ev('tick'); } } }
      if (this.ph === 'audience' && a.t === 'o' && this.obj <= 0 && this.plan[this.sc_][0] !== (i === this.av[0] ? 0 : i === this.av[1] ? 1 : -1)) { this.obj = 2.5; this.say(`${this.P[i].name} : ${R === 'jure' ? 'Oooooh !' : 'Objection !'}`); this.ev('pop'); }
      if (this.ph === 'vote' && R === 'jure') { if (a.t === 'v' && (a.v === 0 || a.v === 1)) { this.vote[i] = a.v; this.ev('tick'); } if (a.t === 'b' && Number.isInteger(a.b) && a.b >= 0 && a.b < 5) this.best[i] = a.b; }
    }
    step(dt) {
      this.tm -= dt; this.obj = Math.max(0, this.obj - dt); const l = this.active();
      if (this.ph === 'dossier') { for (const i of l) if (this.bot(i) && (this.bt[i] -= dt) < 0) { this.bt[i] = U.rnd(2, 6); const c = this.av.indexOf(i); if (c >= 0) this.piece(c, U.pick(this.main[c]), ''); else if (i === this.acc && !this.mot) this.mot = U.pick(MOT); } if (this.tm <= 0 || this.pret()) this.audience(); }
      else if (this.ph === 'audience') { for (const i of l) if (this.bot(i) && (this.bt[i] -= dt) < 0) { this.bt[i] = U.rnd(12, 40); if (Math.random() < 0.4) this.input(i, { t: 'o' }); } if (this.tm <= 0) { if (++this.sc_ >= this.plan.length) return this.scrutin(); this.tm = this.cfg.parole; this.ev('tock'); } }
      else if (this.ph === 'vote') {
        const j = this.jury(); for (const i of j) if (this.vote[i] === undefined && this.bot(i) && (this.bt[i] -= dt) < 0) { this.vote[i] = Math.random() < [0.6, 0.75, 0.92][this.cfg.bot] ? this.tem[i] : 1 - this.tem[i]; this.best[i] = U.int(0, 4); }
        if (this.tm <= 0 || (j.every((i) => this.vote[i] !== undefined && this.best[i] !== undefined))) this.verdict();
      } else if (this.tm <= 0) this.affaire();
    }
    drop(i) { delete this.vote[i]; delete this.best[i]; if (this.ph !== 'verdict' && this.role[i] !== 'jure') { this.say('L’affaire est renvoyée'); this.r = Math.max(0, this.r - 1); this.affaire(); } }
    view(i) {
      const R = this.role[i] || 'public', c = this.av.indexOf(i), X = this.P[this.acc].name, fin = this.ph === 'verdict', t = this.tem[i];
      return { ph: this.ph, r: this.r, a: [this.a[0], this.a[1]], acc: this.acc, av: this.av, ro: R, tm: Math.max(0, Math.ceil(this.tm)), v: R === 'accuse' || fin ? this.vrai : -1, te: t >= 0 ? (t ? this.a[2] : this.a[3]).replace(/\bX\b/g, X) : '', ma: c >= 0 && this.ph === 'dossier' ? this.main[c].map((o) => [o, OBJ[o]]) : [], mp: c >= 0 ? this.pi[c].map(([o, s]) => [OBJ[o], s]) : [], mo: R === 'accuse' ? this.mot : '', np: [this.pi[0].length, this.pi[1].length, this.mot ? 1 : 0],
        sc: this.ph === 'audience' ? this.sc_ : -1, pi: this.ph === 'dossier' ? [] : this.plan.slice(0, this.ph === 'audience' ? this.sc_ + 1 : 5).map(([k, n]) => (k === 2 ? [2, '', this.mot] : [k, OBJ[this.pi[k][n][0]], this.pi[k][n][1]])), mv: this.vote[i] ?? -1, mb: this.best[i] ?? -1, nv: Object.keys(this.vote).length, nj: this.jury().length, ob: this.obj > 0 ? 1 : 0,
        f: fin ? { c: this.cond, v: Object.entries(this.vote).map(([j, x]) => [+j, x]), b: Object.values(this.best), g: this.gain } : null };
    }
  }
  const ROLE = { accuse: 'Tu es l’accusé', procureur: 'Tu es procureur : fais condamner', avocat: 'Tu défends l’accusé', jure: 'Tu es juré', public: 'Tu es dans le public' };
  const buste = (c, k) => `<svg viewBox="0 0 80 80">${k === 'procureur' || k === 'avocat' ? '<path d="M8 80q2-28 32-28t32 28z" fill="#1c1c24"/><path d="M33 52h14l-2 20-5 5-5-5z" fill="#fff"/>' : k === 'accuse' ? '<path d="M8 80q2-28 32-28t32 28z" fill="#d98a3c"/><path d="M14 66h52M11 75h58" stroke="#a65e1f" stroke-width="4"/>' : `<path d="M8 80q2-28 32-28t32 28z" fill="#5d7a68"/>`}${k === 'procureur' || k === 'avocat' ? '<path d="M18 38q-4-30 22-30t22 30q4 10-4 12H22q-8-2-4-12z" fill="#e9e5da"/><path d="M17 40h7M56 40h7M18 47h7M55 47h7" stroke="#c9c3b2" stroke-width="3"/>' : ''}<circle cx="40" cy="34" r="18" fill="${c}" stroke="#1c1c24" stroke-width="2.4"/><g fill="#1c1c24"><circle cx="33" cy="32" r="2.7"/><circle cx="47" cy="32" r="2.7"/></g>${k === 'accuse' ? '<path d="M33 44q7-6 14 0" fill="none" stroke="#1c1c24" stroke-width="2.4"/><path d="M58 22q5 8 0 10-5-2 0-10z" fill="#8fd6ff"/>' : '<path d="M33 41q7 6 14 0" fill="none" stroke="#1c1c24" stroke-width="2.4"/>'}</svg>`;

  GM.engine('proces', {
    create: (c, P) => new G(c, P), dom: true, nocount: true, hud: 'left', perPlayer: true, hz: 4,
    keys: 'Avocats : choisissez deux pièces à conviction et inventez leur histoire. Jurés : environ 7 témoins sur 10 disent vrai, comparez-les dans le chat puis votez',
    theme: { bg: '#1f3a2e', fg: '#f8efdc', ac: '#d9a441', panel: 'rgba(58,34,22,.96)', font: "'Bitter',serif", gfont: 'Bitter:wght@500;800', rad: '10px' },
    client(C) {
      const ecran = GM.ecran(C); let choix = -1, aff = 0;
      return { draw(c, w, h, g) {
        const t = C.ui.querySelector('#tm'); if (t) t.textContent = `${g.tm} s`; if (g.r !== aff) { aff = g.r; choix = -1; } if (choix >= 0 && !g.ma.some((o) => o[0] === choix)) choix = -1; const N = (i) => U.esc(C.name(i)), col = (i) => C.P[i].color;
        ecran([Object.assign({}, g, { tm: 0 }), choix], () => {
          const barre = `<div class="pr-b">${[[g.av[0], 'procureur', 'Procureur'], [g.acc, 'accuse', 'Accusé'], [g.av[1], 'avocat', 'Défense']].map(([i, k, l], n) => { const parle = g.ph === 'audience' && [0, 2, 1][n] === g.pi[g.sc][0]; return `<div class="${parle ? 'on' : ''}">${buste(col(i), k)}<b>${N(i)}</b><small>${l}</small></div>`; }).join('')}</div>`;
          const tete = `<h3>${U.esc(g.a[0])}</h3><p>${N(g.acc)} est accusé(e) <b>${U.esc(g.a[1])}</b>.</p>`, pc = ([k, o, s], q, x) => `<${x ? `button type="button" data-q="${q}"` : 'div'} class="pr-pc k${k} ${g.mb === q ? 'on' : ''}"><small>${k === 2 ? `Derniers mots de ${N(g.acc)}` : `${k ? 'Défense' : 'Accusation'} : ${U.esc(o)}`}</small><span>«\u00a0${U.esc(s)}\u00a0»</span></${x ? 'button' : 'div'}>`;
          const sec = g.v >= 0 && g.ph !== 'verdict' ? `<p class="pr-sec">Toi seul(e) le sais : tu es <b>${g.v ? 'coupable' : 'innocent(e)'}</b>. Dans les deux cas, fais-toi acquitter !</p>` : g.te ? `<p class="pr-sec">Un témoin te souffle : <b>«\u00a0${U.esc(g.te)}\u00a0»</b></p>` : '';
          if (g.ph === 'dossier') { let m = '';
            if (g.ro === 'procureur' || g.ro === 'avocat') m = g.mp.map(([o, s], q) => pc([g.ro === 'avocat' ? 1 : 0, o, s], -9 - q)).join('') + (g.mp.length < 2 ? `<p>Pièce ${g.mp.length + 1} sur 2 : choisis un objet</p><div class="pr-ob">${g.ma.map(([k, n]) => `<button type="button" data-o="${k}" class="${choix === k ? 'on' : ''}">${U.esc(fig(n))}</button>`).join('')}</div>${choix >= 0 ? `<form><input name="p${g.r}.${g.mp.length}" maxlength="140" autocomplete="off" placeholder="Pourquoi ça prouve tout ? (vide = une phrase au hasard)"><button class="go">Déposer</button></form>` : ''}` : '<p>Tes pièces sont au dossier.</p>');
            else if (g.ro === 'accuse') m = `<form><input name="m${g.r}" maxlength="140" autocomplete="off" placeholder="Tes derniers mots devant le jury"><button class="go">Déclarer</button></form>${g.mo ? `<p>Déclaration : «\u00a0${U.esc(g.mo)}\u00a0»</p>` : ''}`; else m = '<p>Les avocats préparent leurs pièces. Compare ton témoin avec les autres jurés dans le chat : environ trois témoins sur dix se trompent.</p>';
            return `<div class="feuille pr">${barre}${tete}<p class="cons">${ROLE[g.ro]} <em id="tm">${g.tm} s</em></p>${sec}${m}<small>Pièces : accusation ${g.np[0]}/2 · défense ${g.np[1]}/2 · déclaration ${g.np[2]}/1</small></div>`; }
          if (g.ph === 'audience') { const p = g.pi[g.sc]; return `<div class="feuille pr">${barre}<p class="cons">${p[0] === 2 ? 'La parole est à l’accusé' : p[0] ? 'La parole est à la défense' : 'La parole est à l’accusation'} <em id="tm">${g.tm} s</em></p><div class="pr-gr k${p[0]} ${g.ob ? 'ob' : ''}">${p[0] === 2 ? '' : `<b>Pièce à conviction : ${U.esc(p[1])}</b>`}<span>«\u00a0${U.esc(p[2])}\u00a0»</span></div>${sec}${C.me >= 0 ? `<button type="button" class="go" id="prO">${g.ro === 'jure' || g.ro === 'public' ? 'Oooooh !' : 'Objection !'}</button>` : ''}</div>`; }
          if (g.ph === 'vote') { const j = g.ro === 'jure'; return `<div class="feuille pr">${tete}<p class="cons">${j ? 'Ton verdict ?' : 'Le jury délibère'} ${g.nv}/${g.nj} <em id="tm">${g.tm} s</em></p>${sec}${j ? `<div class="pr-v"><button type="button" data-v="1" class="cou ${g.mv === 1 ? 'on' : ''}">Coupable</button><button type="button" data-v="0" class="inn ${g.mv === 0 ? 'on' : ''}">Innocent(e)</button></div><p>Et la meilleure intervention ? <small>(+1 pour son auteur)</small></p>` : ''}<div class="pr-l">${g.pi.map((p, q) => pc(p, q, j)).join('')}</div></div>`; }
          const f = g.f; return `<div class="feuille pr">${barre}<div class="pr-ve ${f.c ? 'cou' : 'inn'}">${f.c ? 'Condamné(e) !' : 'Acquitté(e) !'}</div><p>En vérité, ${N(g.acc)} était <b>${g.v ? 'coupable' : 'innocent(e)'}</b>. ${f.c === g.v ? 'Justice est faite.' : 'Quelle erreur judiciaire !'}</p><div class="pr-vo">${f.v.map(([i, x]) => `<span style="--c:${col(i)}">${N(i)} : ${x ? 'coupable' : 'innocent(e)'}</span>`).join('')}</div><div class="pr-vo">${f.g.map((x, i) => (x ? `<span style="--c:${col(i)}">${N(i)} +${x}</span>` : '')).join('')}</div><small>Prochaine affaire dans <em id="tm">${g.tm} s</em></small></div>`;
        }, (ui, mem) => {
          const on = (s, fn) => ui.querySelectorAll(s).forEach((b) => (b.onclick = () => fn(b))); on('[data-o]', (b) => { choix = +b.dataset.o; }); on('[data-v]', (b) => C.send({ t: 'v', v: +b.dataset.v })); on('[data-q]', (b) => C.send({ t: 'b', b: +b.dataset.q })); on('#prO', () => C.send({ t: 'o' }));
          const f = ui.querySelector('form'); if (f) { const n = f.querySelector('input'); if (!C.touch) n.focus(); f.onsubmit = (e) => { e.preventDefault(); if (g.ro === 'accuse') { if (n.value.trim()) C.send({ t: 'm', s: n.value }); } else C.send({ t: 'p', o: choix, s: n.value }); mem[n.name] = ''; n.value = ''; }; }
        });
      } };
    },
  });
})();
