/* Lecture d'un QR code de partie avec l'appareil photo : GM.Scan.ouvrir(). Rien n'est envoyé, l'image reste sur l'appareil. */
(function () {
  'use strict';
  const GM = (window.GM = window.GM || {}), byId = (i) => document.getElementById(i);
  let charge = null;
  /** jsQR n'est chargé que pour scanner, et seulement si le navigateur ne sait pas lire les QR codes lui-même. */
  const secours = () => (charge = charge || new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'js/lib/jsQR.js'; s.onload = ok; s.onerror = () => { charge = null; ko(new Error('chargement')); }; document.head.append(s); }));

  async function lecteur() {
    try {
      if (window.BarcodeDetector && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) { const d = new BarcodeDetector({ formats: ['qr_code'] }); return async (v) => (await d.detect(v)).map((x) => x.rawValue); }
    } catch (e) { /* annoncé mais absent : lecteur de secours */ }
    await secours(); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    return async (v) => { const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * k; c.height = v.videoHeight * k; if (!c.width || !c.height) return []; x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r ? [r.data] : []; };
  }
  /** Code de partie contenu dans le QR : lien d'invitation de ce site, ou code seul. Tout le reste est refusé. */
  function codeDe(t) {
    t = String(t).trim(); if (/^[A-HJKMNP-Z2-9]{5}$/i.test(t)) return t.toUpperCase();
    try { const u = new URL(t), c = u.searchParams.get('join'); return u.origin === location.origin && u.pathname === location.pathname && /^[A-HJKMNP-Z2-9]{5}$/i.test(c) ? c.toUpperCase() : null; } catch (e) { return null; }
  }
  const ERREURS = { NotAllowedError: 'L’accès à l’appareil photo est refusé. Autorise-le dans les réglages de ton téléphone, ou entre le code à la main.', NotFoundError: 'Aucun appareil photo trouvé. Entre le code à la main.', NotReadableError: 'L’appareil photo est déjà utilisé par une autre appli.' };

  async function ouvrir() {
    GM.App.openModal('<div class="qr-g scan"><h3>Scanner une partie</h3><video id="scanV" playsinline muted></video><p class="hint" id="scanT" role="status">Ouverture de l’appareil photo…</p><div class="actions"><button type="button" class="big" id="scanNon">Annuler</button></div></div>');
    const v = byId('scanV'), dire = (t) => { if (v.isConnected) byId('scanT').textContent = t; }; byId('scanNon').onclick = GM.App.closeModal;
    let flux = null; const couper = () => { if (flux) flux.getTracks().forEach((t) => t.stop()); flux = null; };
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error(), { name: 'NotFoundError' });
      flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 } } });
      if (!v.isConnected) return couper(); v.srcObject = flux; await v.play(); const lire = await lecteur();
      dire('Vise le QR code affiché sur l’autre écran.');
      while (v.isConnected && !document.hidden) {
        for (const t of await lire(v).catch(() => [])) { const c = codeDe(t); if (c && v.isConnected) { couper(); GM.App.closeModal(); return GM.App.rejoindre(c); } dire('Ce QR code n’est pas une partie de Kijou.'); }
        await new Promise((r) => setTimeout(r, 150));
      }
      if (v.isConnected) GM.App.closeModal(); // appli mise en arrière-plan : on ne garde pas l'appareil photo
    } catch (e) { v.hidden = true; dire(ERREURS[e.name] || 'La lecture n’a pas pu démarrer. Entre le code à la main.'); }
    couper();
  }
  GM.Scan = { ouvrir, codeDe };
})();
