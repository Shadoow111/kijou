/* Bouton Retour et QR code : node tests/retour.js  (serveur local sur le port 8123 ; VIDEO = mjpeg d'un QR vers http://localhost:8123/?join=ABCDE, sinon la lecture n'est pas essayée) */
const { chromium } = require('/home/shadoow/projets/tiktok/node_modules/playwright');
const ok=(c,t)=>{console.log((c?'ok   ':'RATÉ ')+t); if(!c) process.exitCode=1;};
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream',...(process.env.VIDEO?['--use-file-for-fake-video-capture='+process.env.VIDEO]:[])]});
 const errs=[]; const open=async(n,u='')=>{const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true,permissions:['camera']});const p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(n+' console: '+m.text()));await p.addInitScript(x=>localStorage.setItem('mg-name',x),n);await p.goto('http://localhost:8123/'+u);await p.waitForTimeout(900);return p;};
 const vis=(p,id)=>p.waitForFunction(i=>{const e=document.getElementById(i);return e&&!e.hidden},id,{timeout:20000}).then(()=>true,()=>false);
 const back=async p=>{await p.goBack({timeout:3000}).catch(()=>{});await p.waitForTimeout(500);};
 try{
 const A=await open('Ana'); await A.click('#createBtn'); await A.waitForFunction(()=>/^[A-Z0-9]{5}$/.test((document.querySelector('#party h2 span')||{}).textContent)); const code=await A.textContent('#party h2 span');
 ok(await A.isVisible('.p-salon.petit .qr'),'QR visible dès la création '+code); 
 await A.tap('[data-game="des"] .gplay'); ok(await vis(A,'lobby'),'salon ouvert'); await A.waitForTimeout(300);
 await back(A); ok(await vis(A,'hub')&&A.url().includes('8123')&&await A.isVisible('#party'),'retour depuis le salon : choix des jeux, partie gardée '+A.url());
 ok(await A.evaluate(()=>GM.Retour.natif())===false,'à l’accueil, rien à fermer');
 await A.tap('[data-game="des"] .gplay'); await vis(A,'lobby'); const B=await open('Ben','?join='+code); ok(await vis(B,'lobby'),'Ben rejoint par lien');
 await A.tap('#lobbyStart'); ok(await vis(A,'arcade')&&await vis(B,'arcade'),'partie lancée'); await A.waitForTimeout(300); await A.touchscreen.tap(200,300); await A.waitForTimeout(200);
 await back(A); ok(await A.isVisible('#rvOui'),'retour en partie à deux : confirmation'); 
 await back(A); ok(await A.isHidden('#modal')&&await A.isVisible('#arcade'),'second retour : ferme la fenêtre, reste en partie'); await A.touchscreen.tap(200,300); await A.waitForTimeout(200);
 await back(A); await A.tap('#rvOui'); ok(await vis(A,'hub')&&await vis(B,'hub'),'tout le groupe revient au choix des jeux');
 const C=await open('Cléo'); await C.tap('[data-game="serpents"] .gplay'); ok(await vis(C,'lobby'),'partie publique'); await C.tap('#lobbySolo'); ok(await vis(C,'arcade'),'jeu contre bots'); await C.waitForTimeout(500); await C.touchscreen.tap(200,300); await C.waitForTimeout(200); await back(C); ok(await vis(C,'hub')&&C.url().endsWith('8123/'),'retour en jeu solo : accueil '+C.url());
 await C.tap('#createBtn'); await C.waitForTimeout(500);
 const D=await open('Dan'); ok(await D.evaluate(([c])=>GM.Scan.codeDe(location.origin+'/?join='+c)===c&&GM.Scan.codeDe('https://evil.example/?join='+c)===null&&GM.Scan.codeDe('WIFI:x')===null,[code]),'liens étrangers refusés');
 if (process.env.VIDEO) {
 await D.tap('#scanBtn'); await D.waitForTimeout(600); ok(await D.waitForFunction(()=>document.getElementById('modal').hidden,null,{timeout:15000}).then(()=>true,()=>false),'QR lu à la caméra'); await D.waitForTimeout(300); ok(/ABCDE/.test(await D.textContent('#setupMsg')),'message : '+await D.textContent('#setupMsg')); ok(await D.evaluate(()=>!!window.jsQR||!!window.BarcodeDetector),'lecteur présent, jsQR='+await D.evaluate(()=>!!window.jsQR));
 } }catch(e){ok(false,e.message.slice(0,300));} console.log('erreurs :',errs); await b.close(); })();
