/* Bouton Retour du téléphone : ferme la fenêtre ouverte, sinon ramène au choix des jeux au lieu de quitter le site.
   Navigateur : des entrées d'historique « de garde » absorbent le retour. Appli Android : l'enveloppe appelle GM.Retour.natif(). */
(function () {
  'use strict';
  const GM = (window.GM = window.GM || {}), byId = (i) => document.getElementById(i);
  const APPLI = /MultiJeuxApp/.test(navigator.userAgent), GARDES = 2;
  let n = 0, ignore = false, minuteur = 0;

  const profond = () => byId('hub').hidden || !byId('modal').hidden;
  /** Pose ou retire les gardes selon l'écran affiché ; regroupe les changements d'un même geste. */
  function maj() { if (!APPLI) { clearTimeout(minuteur); minuteur = setTimeout(regler, 60); } }
  function regler() {
    if (ignore) return;
    if (profond()) while (n < GARDES) { history.pushState({ garde: ++n }, ''); }
    else if (n) { ignore = true; history.go(-n); }
  }
  addEventListener('popstate', () => {
    if (ignore) { ignore = false; n = 0; adresse(); return maj(); }
    if (!n) return;
    n--; reculer(); adresse();
    // reposées au prochain appui : le navigateur ignore les entrées ajoutées sans geste
    if (!profond()) maj();
  });
  addEventListener('pointerup', () => { if (n < GARDES && !ignore) maj(); }, true);
  /** L'entrée retrouvée garde l'adresse d'avant : on remet celle de la partie en cours, ou aucune. */
  function adresse() { const c = GM.App.codePartie(), u = location.pathname + (c ? '?join=' + c : ''); if (location.pathname + location.search !== u) history.replaceState(history.state, '', u); }

  /** Un pas en arrière. Renvoie faux s'il n'y a rien à fermer (accueil). */
  function reculer() {
    if (!profond()) return false;
    if (!byId('modal').hidden) GM.App.closeModal();
    else GM.App.versJeux();
    return true;
  }
  GM.Retour = { maj, natif: reculer };
})();
