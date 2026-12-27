/* Duel de carte : les données. Unités, cartes, évolutions et paquets conseillés ; aucun calcul ici.
   Distances en cases (arène de 18 × 32), durées en secondes, un seul niveau pour tout le monde. */
(function () {
  'use strict';
  const { GM } = window, D = (GM.Duel = GM.Duel || {});
  // Vitesses, en cases par seconde
  const LENT = 0.75, MOY = 1, VITE = 1.5, TV = 2;
  /* h : points de vie · d : dégâts · hs : temps entre deux coups · fh : premier coup · r : portée (bord à bord) · v : vitesse
     cr : rayon · m : masse · vol : vole · tg : cibles (s sol, a sol et air, b bâtiments) · sp : rayon des dégâts de zone
     tir : [aspect, vitesse] du projectile · vue : distance de détection · b : bâtiment · vie : durée d'un bâtiment · ct : dégâts aux tours (×) */
  const V = (D.V = {
    chevalier: { h: 1766, d: 202, hs: 1.2, fh: 0.5, r: 1.2, v: MOY, cr: 0.5, m: 6, tg: 's' },
    archere: { h: 304, d: 112, hs: 0.9, fh: 0.5, r: 5, v: MOY, cr: 0.45, m: 3, tg: 'a', tir: ['fleche', 13] },
    gobelin: { h: 202, d: 125, hs: 1.1, fh: 0.3, r: 0.5, v: VITE, cr: 0.4, m: 2, tg: 's' },
    lancier: { h: 133, d: 81, hs: 1.7, fh: 0.5, r: 5.5, v: TV, cr: 0.4, m: 2, tg: 'a', tir: ['lance', 10] },
    gargouille: { h: 230, d: 180, hs: 1.3, fh: 0.4, r: 0.5, v: VITE, cr: 0.45, m: 2, vol: 1, tg: 'a' },
    diablotin: { h: 230, d: 107, hs: 1.2, fh: 0.5, r: 2.5, v: VITE, cr: 0.45, m: 2, vol: 1, tg: 'a', tir: ['encre', 9] },
    squelette: { h: 81, d: 81, hs: 1, fh: 0.4, r: 0.5, v: VITE, cr: 0.35, m: 1, tg: 's' },
    mousquetaire: { h: 955, d: 289, hs: 1, fh: 0.6, r: 6, v: MOY, cr: 0.5, m: 5, tg: 'a', tir: ['balle', 17] },
    petitcolosse: { h: 1250, d: 755, hs: 1.6, fh: 0.5, r: 0.8, v: VITE, cr: 0.45, m: 4, tg: 's' },
    colosse: { h: 3891, d: 867, hs: 1.8, fh: 0.5, r: 1.2, v: LENT, cr: 0.75, m: 18, tg: 's', vue: 5.5 },
    bombardier: { h: 555, d: 271, hs: 1.8, fh: 0.5, r: 4.5, v: MOY, cr: 0.45, m: 3, tg: 's', sp: 1.5, tir: ['bombe', 8] },
    dragonfeu: { h: 1070, rampe: [35, 120, 422], hs: 0.4, fh: 0.4, r: 3.5, v: MOY, cr: 0.6, m: 5, vol: 1, tg: 'a' },
    dragonelec: { h: 1049, d: 267, hs: 2.3, fh: 0.7, r: 3.5, v: MOY, cr: 0.7, m: 6, vol: 1, tg: 'a', chaine: 3, saut: 4, stun: 0.5 },
    bebedragon: { h: 1152, d: 161, hs: 1.5, fh: 0.5, r: 3.5, v: VITE, cr: 0.7, m: 5, vol: 1, tg: 'a', sp: 1.2, tir: ['feu', 10] },
    espfeu: { h: 215, d: 207, hs: 1, fh: 0.1, r: 2.5, v: TV, cr: 0.35, m: 1, tg: 'a', esprit: 1, sp: 2.3 },
    espglace: { h: 215, d: 110, hs: 1, fh: 0.1, r: 2.5, v: TV, cr: 0.35, m: 1, tg: 'a', esprit: 1, sp: 1.5, stun: 1.1, gel: 1 },
    espelec: { h: 230, d: 99, hs: 1, fh: 0.2, r: 2.5, v: TV, cr: 0.35, m: 1, tg: 'a', esprit: 1, chaine: 9, saut: 4, stun: 0.5 },
    espsoin: { h: 215, d: 110, hs: 1, fh: 0.1, r: 2.5, v: TV, cr: 0.35, m: 1, tg: 'a', esprit: 1, sp: 1.5, soin: 398, rs: 2.5 },
    chauvesouris: { h: 81, d: 81, hs: 1.2, fh: 0.4, r: 1.2, v: TV, cr: 0.35, m: 1, vol: 1, tg: 'a' },
    bandit: { h: 906, d: 194, hs: 1, fh: 0.4, r: 0.75, v: VITE, cr: 0.5, m: 4, tg: 's', elan: { a: 3.5, b: 6, d: 389, v: 11, prep: 0.6 } },
    fantome: { h: 1210, d: 261, hs: 1.8, fh: 0.4, r: 1.2, v: VITE, cr: 0.5, m: 5, tg: 's', sp: 1, cache: 2 },
    sorcierenuit: { h: 906, d: 314, hs: 1.3, fh: 0.5, r: 1.2, v: MOY, cr: 0.5, m: 5, tg: 's', prod: ['chauvesouris', 2, 5, 1.5], mort: { u: ['chauvesouris', 1] } },
    geant: { h: 3968, d: 253, hs: 1.5, fh: 0.5, r: 1.2, v: LENT, cr: 0.75, m: 18, tg: 'b' },
    ballon: { h: 1676, d: 640, hs: 2, fh: 0.4, r: 0.1, v: MOY, cr: 0.6, m: 6, vol: 1, tg: 'b', mort: { bombe: 240, r: 1.8, t: 2 } },
    sorciere: { h: 839, d: 134, hs: 1.1, fh: 0.5, r: 5, v: MOY, cr: 0.5, m: 5, tg: 'a', sp: 1, tir: ['sort', 10], prod: ['squelette', 4, 7, 1] },
    barbare: { h: 670, d: 192, hs: 1.3, fh: 0.4, r: 0.7, v: MOY, cr: 0.45, m: 5, tg: 's' },
    golem: { h: 5120, d: 312, hs: 2.5, fh: 0.8, r: 0.75, v: LENT, cr: 0.8, m: 20, tg: 'b', mort: { u: ['golemite', 2], d: 312, r: 2 } },
    golemite: { h: 1039, d: 84, hs: 2.5, fh: 0.8, r: 0.5, v: LENT, cr: 0.6, m: 7, tg: 'b', mort: { d: 84, r: 1.6 } },
    valkyrie: { h: 1907, d: 266, hs: 1.5, fh: 0.4, r: 1.2, v: MOY, cr: 0.5, m: 5, tg: 's', sp: 2, autour: 1 },
    prince: { h: 1920, d: 391, hs: 1.4, fh: 0.5, r: 1.6, v: MOY, cr: 0.6, m: 6, tg: 's', charge: 2.5 },
    sorcier: { h: 755, d: 281, hs: 1.4, fh: 0.5, r: 5.5, v: MOY, cr: 0.5, m: 5, tg: 'a', sp: 1.5, tir: ['feu', 10] },
    cavalier: { h: 1697, d: 317, hs: 1.6, fh: 0.6, r: 0.8, v: TV, cr: 0.6, m: 4, tg: 'b', saute: 1 },
    chevalieror: { h: 1799, d: 161, hs: 0.9, fh: 0.4, r: 1.2, v: MOY, cr: 0.55, m: 6, tg: 's', cap: { n: 'Ruée en chaîne', c: 1, cd: 11, d: 310, max: 10, r: 5.5 } },
    roisquelette: { h: 2298, d: 205, hs: 1.6, fh: 0.4, r: 1.2, v: MOY, cr: 0.75, m: 16, tg: 's', sp: 1.3, cap: { n: 'Levée des âmes', c: 2, cd: 20, min: 6, max: 16 } },
    reine: { h: 1000, d: 225, hs: 1.2, fh: 0.5, r: 5, v: MOY, cr: 0.5, m: 5, tg: 'a', tir: ['fleche', 14], cap: { n: 'Cape d’ombre', c: 1, cd: 17, t: 3.5, vit: 2.8 } },
    mineur: { h: 1210, d: 193, hs: 1.3, fh: 0.5, r: 1.2, v: VITE, cr: 0.5, m: 6, tg: 'b', ct: 0.35 },
    futsquelettes: { h: 636, d: 133, hs: 1, fh: 0.1, r: 0.3, v: VITE, cr: 0.5, m: 3, vol: 1, tg: 'b', largue: 1, mort: { u: ['squelette', 7], d: 133, r: 2 } },
    megachevalier: { h: 3993, d: 268, hs: 1.7, fh: 0.5, r: 1.2, v: MOY, cr: 0.75, m: 18, tg: 's', sp: 1.3, arrivee: { d: 537, r: 2.2 }, elan: { a: 3.5, b: 5, d: 537, r: 2.2, v: 7, prep: 0.8, haut: 1 } },
    chariot: { h: 742, d: 212, hs: 1, fh: 0.5, r: 5.5, v: MOY, cr: 0.6, m: 6, tg: 's', tir: ['boulet', 12], mort: { u: ['canonfixe', 1] } },
    canonfixe: { h: 742, d: 212, hs: 1, fh: 0.4, r: 5.5, v: 0, cr: 0.6, m: 99, tg: 's', tir: ['boulet', 12], b: 1, vie: 30 },
    canon: { h: 824, d: 212, hs: 1, fh: 0.4, r: 5.5, v: 0, cr: 0.7, m: 99, tg: 's', tir: ['boulet', 12], b: 1, vie: 30 },
    bobine: { h: 1182, d: 220, hs: 1.1, fh: 0.4, r: 5.5, v: 0, cr: 0.7, m: 99, tg: 'a', chaine: 1, saut: 0, stun: 0, b: 1, vie: 30, terrier: 1 },
    tourbombe: { h: 1356, d: 222, hs: 1.8, fh: 0.5, r: 6, v: 0, cr: 0.8, m: 99, tg: 's', sp: 1.5, tir: ['bombe', 9], b: 1, vie: 30, mort: { bombe: 222, r: 2, t: 2 } },
    tourfeu: { h: 1749, rampe: [43, 158, 846], hs: 0.4, fh: 0.4, r: 6, v: 0, cr: 0.8, m: 99, tg: 'a', b: 1, vie: 30 },
    // Tours : 0 gauche, 1 droite, 2 centrale (elle dort jusqu'à la première alerte)
    garde: { h: 3052, d: 109, hs: 0.8, fh: 0.4, r: 7.5, v: 0, cr: 1.3, m: 999, tg: 'a', tir: ['fleche', 14], b: 1, tour: 1 },
    roi: { h: 4824, d: 109, hs: 1, fh: 0.5, r: 7, v: 0, cr: 1.7, m: 999, tg: 'a', tir: ['boulet', 13], b: 1, tour: 2 },
  });
  D.TV = Object.keys(V); D.IV = {}; D.TV.forEach((k, i) => { D.IV[k] = i; V[k].k = k; });
  D.RAR = [['Commune', '#8fb4d9'], ['Rare', '#f2a03d'], ['Épique', '#b06be8'], ['Légendaire', '#4fd6c4'], ['Champion', '#ffd24a']];
  /* c : coût · r : rareté · u : troupes [unité, nombre] · t : type (t troupe, b bâtiment, s sort) · ev : évolution */
  const C = {
    chevalier: { n: 'Chevalier', c: 3, r: 0, u: [['chevalier', 1]], x: 'Solide et bon marché : il encaisse et détourne les attaquants.', ev: { cy: 2, bouclier: 0.5, x: 'arrive avec un bouclier égal à la moitié de ses PV' } },
    archers: { n: 'Archers', c: 3, r: 0, u: [['archere', 2]], x: 'Deux tireuses qui touchent aussi l’air.', ev: { cy: 2, double: 1, x: 'chaque flèche touche aussi un voisin de la cible' } },
    gobelins: { n: 'Gobelins', c: 2, r: 0, u: [['gobelin', 4]], x: 'Quatre petits teigneux très rapides.' },
    gargouilles: { n: 'Gargouilles', c: 3, r: 0, u: [['gargouille', 3]], x: 'Trois griffues volantes, fragiles face aux dégâts de zone.' },
    diablotins: { n: 'Diablotins', c: 3, r: 0, u: [['diablotin', 3]], x: 'Trois volants qui crachent de loin.' },
    armee: { n: 'Armée de squelettes', c: 3, r: 2, u: [['squelette', 15]], x: 'Quinze squelettes qui encerclent leur proie.' },
    squelettes: { n: 'Squelettes', c: 1, r: 0, u: [['squelette', 3]], x: 'Presque gratuits : parfaits pour distraire et faire tourner le paquet.', ev: { cy: 2, releve: 1, x: 'chaque squelette se relève une fois' } },
    mousquetaire: { n: 'Mousquetaire', c: 4, r: 1, u: [['mousquetaire', 1]], x: 'Longue portée, sol et air.' },
    troismousquetaires: { n: 'Trois mousquetaires', c: 9, r: 1, u: [['mousquetaire', 3]], x: 'Une énorme puissance de feu, et tout ton élixir.' },
    petitcolosse: { n: 'Petit colosse', c: 4, r: 1, u: [['petitcolosse', 1]], x: 'Une petite machine à broyer les gros.' },
    colosse: { n: 'Colosse d’acier', c: 7, r: 2, u: [['colosse', 1]], x: 'Lent, blindé, dévastateur au corps à corps.', ev: { cy: 1, glouton: 1, x: 'récupère des PV à chaque ennemi vaincu, jusqu’à dépasser son maximum' } },
    gang: { n: 'Gang de gobelins', c: 3, r: 0, u: [['gobelin', 3], ['lancier', 2]], x: 'Trois au contact, deux lanciers derrière.' },
    lanciers: { n: 'Gobelins à lance', c: 2, r: 0, u: [['lancier', 3]], x: 'Trois lanceurs rapides, sol et air.' },
    bombardier: { n: 'Bombardier', c: 2, r: 0, u: [['bombardier', 1]], x: 'Ses bombes nettoient les groupes au sol.', ev: { cy: 2, braises: 1, x: 'ses bombes laissent des braises qui brûlent' } },
    dragonfeu: { n: 'Dragon de l’enfer', c: 4, r: 3, u: [['dragonfeu', 1]], x: 'Son rayon chauffe tant qu’il garde la même cible.' },
    dragonelec: { n: 'Dragon électrique', c: 5, r: 2, u: [['dragonelec', 1]], x: 'Un éclair qui rebondit sur trois cibles et les étourdit.' },
    bebedragon: { n: 'Bébé dragon', c: 4, r: 2, u: [['bebedragon', 1]], x: 'Il crache des boules de feu de zone.' },
    espfeu: { n: 'Esprit de feu', c: 1, r: 0, u: [['espfeu', 1]], x: 'Saute et explose en grand.' },
    espglace: { n: 'Esprit de glace', c: 1, r: 0, u: [['espglace', 1]], x: 'Saute, explose et gèle un instant.' },
    espelec: { n: 'Esprit électrique', c: 1, r: 0, u: [['espelec', 1]], x: 'Son éclair enchaîne jusqu’à neuf cibles.' },
    espsoin: { n: 'Esprit guérisseur', c: 1, r: 1, u: [['espsoin', 1]], x: 'Blesse l’ennemi et soigne tes troupes autour.' },
    chauvesouris: { n: 'Chauves-souris', c: 2, r: 0, u: [['chauvesouris', 5]], x: 'Cinq bestioles volantes très rapides.', ev: { cy: 2, vampire: 1, x: 'chaque morsure les soigne' } },
    bandit: { n: 'Bandit', c: 3, r: 3, u: [['bandit', 1]], x: 'Fonce sur sa cible ; intouchable pendant son élan.' },
    fantome: { n: 'Fantôme royal', c: 3, r: 3, u: [['fantome', 1]], x: 'Invisible tant qu’il ne frappe pas.' },
    sorcierenuit: { n: 'Sorcière de la nuit', c: 4, r: 3, u: [['sorcierenuit', 1]], x: 'Frappe au contact et lâche des chauves-souris.' },
    sorciere: { n: 'Sorcière', c: 5, r: 2, u: [['sorciere', 1]], x: 'Dégâts de zone et squelettes à volonté.' },
    sorcier: { n: 'Sorcier', c: 5, r: 1, u: [['sorcier', 1]], x: 'De grosses boules de feu, mais peu de PV.' },
    geant: { n: 'Géant', c: 5, r: 1, u: [['geant', 1]], x: 'Il ignore les troupes et marche droit sur les bâtiments.' },
    golem: { n: 'Golem', c: 8, r: 2, u: [['golem', 1]], x: 'Une montagne qui explose et se casse en deux petits golems.' },
    ballon: { n: 'Ballon', c: 5, r: 2, u: [['ballon', 1]], x: 'Un squelette aux commandes et de très grosses bombes, sur les bâtiments.' },
    futsquelettes: { n: 'Fût à squelettes', c: 3, r: 0, u: [['futsquelettes', 1]], x: 'Il vole jusqu’au bâtiment et lâche sept squelettes.' },
    barbares: { n: 'Barbares', c: 5, r: 0, u: [['barbare', 5]], x: 'Cinq costauds en colère.', ev: { cy: 1, rage: 1, x: 'frappent et courent plus vite après leur premier coup' } },
    valkyrie: { n: 'Valkyrie', c: 4, r: 1, u: [['valkyrie', 1]], x: 'Sa hache touche tout ce qui l’entoure.', ev: { cy: 2, toupie: 1, x: 'sa hache frappe plus loin et repousse' } },
    prince: { n: 'Prince', c: 5, r: 2, u: [['prince', 1]], x: 'Après une charge, son coup compte double.' },
    cavalier: { n: 'Cavalier au sanglier', c: 4, r: 1, u: [['cavalier', 1]], x: 'Saute la rivière et file sur les bâtiments.' },
    mineur: { n: 'Mineur', c: 3, r: 3, u: [['mineur', 1]], x: 'Surgit de terre où tu veux dans l’arène.', part: 1 },
    megachevalier: { n: 'Méga chevalier', c: 7, r: 3, u: [['megachevalier', 1]], x: 'Atterrit en écrasant tout, puis bondit de cible en cible.' },
    chariot: { n: 'Chariot à canon', c: 5, r: 2, u: [['chariot', 1]], x: 'Détruit, il devient un canon fixe.' },
    chevalieror: { n: 'Chevalier d’or', c: 4, r: 4, u: [['chevalieror', 1]], x: 'Capacité (1) : une ruée qui passe d’ennemi en ennemi.' },
    roisquelette: { n: 'Roi squelette', c: 4, r: 4, u: [['roisquelette', 1]], x: 'Capacité (2) : relève les âmes tombées près de lui.' },
    reine: { n: 'Archère reine', c: 5, r: 4, u: [['reine', 1]], x: 'Capacité (1) : invisible, elle tire bien plus vite.' },
    canon: { n: 'Canon', c: 3, r: 0, t: 'b', u: [['canon', 1]], x: 'Attire les géants et compagnie. Sol seulement.' },
    bobine: { n: 'Tesla', c: 4, r: 0, t: 'b', u: [['bobine', 1]], x: 'Se cache sous terre quand il n’y a personne.' },
    tourbombe: { n: 'Tour à bombes', c: 4, r: 1, t: 'b', u: [['tourbombe', 1]], x: 'Ses bombes arrêtent les groupes au sol.' },
    tourfeu: { n: 'Tour de l’enfer', c: 5, r: 1, t: 'b', u: [['tourfeu', 1]], x: 'Son rayon fait fondre les plus gros.' },
    boulefeu: { n: 'Boule de feu', c: 4, r: 1, t: 's', s: { k: 'boule', d: 689, r: 2.5, ct: 0.3, v: 12, pousse: 1 }, x: 'Gros dégâts de zone, repousse un peu.' },
    zap: { n: 'Zap', c: 2, r: 0, t: 's', s: { k: 'zap', d: 192, r: 2.5, ct: 0.3, stun: 0.5 }, x: 'Immédiat : étourdit et coupe les élans.' },
    fleches: { n: 'Flèches', c: 3, r: 0, t: 's', s: { k: 'fleches', d: 122, r: 3.2, ry: 4.2, ct: 0.3, n: 3, v: 14 }, x: 'Trois volées sur une grande zone.' },
    buche: { n: 'La bûche', c: 2, r: 3, t: 's', s: { k: 'buche', d: 290, r: 1.95, ct: 0.15, L: 10.1, v: 5, pousse: 0.8 }, x: 'Roule tout droit et renverse les troupes au sol.', chez: 1 },
    tornade: { n: 'Tornade', c: 3, r: 2, t: 's', s: { k: 'tornade', d: 169, r: 5.5, ct: 0.3, T: 1.05 }, x: 'Aspire les ennemis vers son centre.' },
    poison: { n: 'Poison', c: 4, r: 2, t: 's', s: { k: 'poison', d: 91, r: 3.5, ct: 0.25, T: 8 }, x: 'Un nuage qui ronge pendant huit secondes.' },
    baril: { n: 'Baril de gobelins', c: 3, r: 2, t: 's', s: { k: 'baril', r: 1.2, v: 8 }, x: 'Trois gobelins livrés où tu veux.' },
  };
  D.C = C; D.L = Object.keys(C).sort((a, b) => C[a].c - C[b].c || C[a].n.localeCompare(C[b].n, 'fr')); D.L.forEach((k, i) => { C[k].k = k; C[k].i = i; C[k].t = C[k].t || 't'; });
  // Paquets conseillés : la première carte reçoit l'évolution si elle en a une
  D.PAQ = [
    ['Équilibré', ['chevalier', 'archers', 'geant', 'mousquetaire', 'gobelins', 'boulefeu', 'fleches', 'petitcolosse']],
    ['Sanglier rapide', ['squelettes', 'cavalier', 'mousquetaire', 'canon', 'petitcolosse', 'buche', 'boulefeu', 'valkyrie']],
    ['Montagne', ['barbares', 'golem', 'bebedragon', 'sorcierenuit', 'diablotins', 'tornade', 'fleches', 'dragonelec']],
    ['Dans les airs', ['chauvesouris', 'ballon', 'dragonfeu', 'gargouilles', 'bebedragon', 'mousquetaire', 'fleches', 'tourbombe']],
    ['Appâts', ['valkyrie', 'baril', 'armee', 'gang', 'tourfeu', 'buche', 'espfeu', 'prince']],
    ['Corps à corps', ['colosse', 'bandit', 'fantome', 'megachevalier', 'espelec', 'zap', 'poison', 'chevalieror']],
  ];
  /** Paquet valable : huit cartes connues, toutes différentes. */
  D.valide = (l) => Array.isArray(l) && l.length === 8 && new Set(l).size === 8 && l.every((k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(C, k));

  /* ---------- Terrain (commun aux règles et à l'écran) ---------- */
  const T = (D.T = { W: 18, H: 32, R0: 15, R1: 17, PONTS: [3.5, 14.5], LP: 1.25, TOURS: [[3.5, 25.5], [14.5, 25.5], [9, 29]] });
  /** Point vu par le camp e : son côté est toujours en bas. Sert dans les deux sens. */
  D.vu = (e, x, y) => (e ? [T.W - x, T.H - y] : [x, y]);
  /** Point ajusté où la carte peut être posée, ou null. X, Y : vus par le joueur. ouv : tours latérales adverses tombées [à gauche, à droite] ; bats : bâtiments [x, y, rayon] ; tous vus par lui. */
  D.pose = (c, X, Y, ouv, bats) => {
    if (X < -0.6 || X > T.W + 0.6 || Y < -0.6 || Y > T.H + 0.6) return null;
    X = Math.max(0.5, Math.min(T.W - 0.5, Math.floor(X) + 0.5)); Y = Math.max(0.5, Math.min(T.H - 0.5, Math.floor(Y) + 0.5));
    if (c.t === 's' && !c.chez) return [X, Y];
    const min = ouv[X < 9 ? 0 : 1] && !c.part ? 11.5 : 17.5; if (!c.part) { if (Y < min) { if (min - Y > 1.6) return null; Y = min; } if (Y > T.R0 - 0.6 && Y < T.R1 + 0.4) Y = Y < 16 && min < 15 ? 14.5 : 17.5; } else if (Y > T.R0 - 0.6 && Y < T.R1 + 0.4) Y = Y < 16 ? 14.5 : 17.5;
    if (c.t === 's') return [X, Y];
    const r = c.t === 'b' ? 0.75 : 0.3; for (const [x, y, q] of bats) { const d = Math.hypot(X - x, Y - y), m = q + r - 0.15; if (d < m) { if (c.t === 'b' && d < m - 0.9) return null; const a = d < 0.05 ? Math.PI / 2 : Math.atan2(Y - y, X - x); X = x + Math.cos(a) * m; Y = y + Math.sin(a) * m; } }
    if (X < 0.3 || X > T.W - 0.3 || Y < 0.3 || Y > T.H - 0.3 || (Y > T.R0 && Y < T.R1)) return null; return [X, Y];
  };
  /** Places des n unités d'un groupe autour du point de pose. */
  D.rang = (n, k, r) => { if (n === 1) return [0, 0]; if (n <= 5) { const a = (k / n) * 6.2832 + (n === 2 ? 0 : n === 4 ? 0.785 : -1.571), q = (n === 2 ? 0.55 : n === 3 ? 0.7 : 0.9) * r; return [Math.cos(a) * q, Math.sin(a) * q]; } const a = k * 2.4, q = 0.42 * Math.sqrt(k + 0.4) * r; return [Math.cos(a) * q, Math.sin(a) * q]; };
  D.troupes = (c) => { const l = []; if (!c.u) return l; if (c.u.length > 1) { for (let k = 0; k < c.u[0][1]; k++) l.push([c.u[0][0], (k - 1) * 0.9, k === 1 ? -0.8 : -0.5]); for (let k = 0; k < c.u[1][1]; k++) l.push([c.u[1][0], k - 0.5, 0.7]); return l; } const [u, n] = c.u[0], r = u === 'mousquetaire' ? 1.6 : V[u].cr > 0.42 ? 1.1 : 1; for (let k = 0; k < n; k++) l.push([u, ...D.rang(n, k, r)]); return l; };
})();
