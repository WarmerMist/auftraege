// Konto und Abgleich über Firebase
(()=>{
const status=t=>{$('kmeld').textContent=t};
if(!window.firebase){status('Konto gerade nicht erreichbar. Bitte mit Internet neu öffnen.');return}
firebase.initializeApp({apiKey:'AIzaSyD7mqDQRToHHQdY4JZ7-mzfTx-f8ggpToU',authDomain:'auftraegeapp.firebaseapp.com',projectId:'auftraegeapp',storageBucket:'auftraegeapp.firebasestorage.app',messagingSenderId:'669402027642',appId:'1:669402027642:web:d500928901c9470d960dc3'});
const auth=firebase.auth(),db=firebase.firestore(),leer=()=>({geld:0,ziel:0,auftraege:[],aktiv:null,verlauf:[],gesamt:0});
let user=null,busy=false,nochmal=false,zaehler=0,stopp=null;
const meta=()=>{try{return JSON.parse(localStorage.getItem('auftrag_sync'))||{}}catch(e){return {}}};
const merke=m=>localStorage.setItem('auftrag_sync',JSON.stringify(m));
async function abgleich(){
if(!user)return;if(busy){nochmal=true;return}busy=true;nochmal=false;
const uid=user.uid,n=zaehler,m=meta(),ref=db.collection('staende').doc(uid);
try{
const r=await db.runTransaction(async tx=>{const d=await tx.get(ref);
if(!d.exists){const fremd=m.uid&&m.uid!==uid,stand=JSON.stringify(fremd?leer():s);tx.set(ref,{stand,rev:1});return {rev:1,nimm:fremd?stand:null}}
const c=d.data(),gleich=m.uid===uid&&m.rev===c.rev;
if(!gleich)return {rev:c.rev,nimm:c.stand};
if(m.dirty){tx.set(ref,{stand:JSON.stringify(s),rev:c.rev+1});return {rev:c.rev+1}}
return {rev:c.rev}});
if(user&&user.uid===uid){
if(r.nimm){localStorage.setItem('auftrag_backup',JSON.stringify(s));s=Object.assign(leer(),JSON.parse(r.nimm));localStorage.setItem('auftrag',JSON.stringify(s));merke({uid,rev:r.rev});zeigen()}
else{const offen=zaehler!==n;merke({uid,rev:r.rev,dirty:offen});if(offen)nochmal=true}
status('Abgeglichen ✓')}
}catch(e){status(e.code==='permission-denied'?'Kein Zugriff. Bitte die Firestore-Regeln prüfen.':'Noch nicht abgeglichen. Wird nachgeholt.')}
busy=false;if(nochmal)abgleich()}
window.geaendert=()=>{zaehler++;const m=meta();if(m.uid){m.dirty=true;merke(m)}abgleich()};
auth.onAuthStateChanged(u=>{user=u;if(stopp){stopp();stopp=null}
$('kaus').hidden=!!u;$('kein').hidden=!u;
if(!u)return status('Nicht angemeldet.');
$('kwer').textContent='Angemeldet als '+u.email;status('Gleiche ab …');
stopp=db.collection('staende').doc(u.uid).onSnapshot(()=>abgleich(),()=>status('Kein Zugriff. Bitte die Firestore-Regeln prüfen.'));abgleich()});
addEventListener('online',abgleich);document.addEventListener('visibilitychange',()=>{if(!document.hidden)abgleich()});setInterval(()=>{if(meta().dirty)abgleich()},15000);
const fehler={'auth/email-already-in-use':'Diese E-Mail hat schon ein Konto. Bitte anmelden.','auth/invalid-email':'Die E-Mail-Adresse ist ungültig.','auth/weak-password':'Das Passwort braucht mindestens 6 Zeichen.','auth/invalid-credential':'E-Mail oder Passwort ist falsch.','auth/invalid-login-credentials':'E-Mail oder Passwort ist falsch.','auth/missing-password':'Bitte ein Passwort eingeben.','auth/network-request-failed':'Keine Internetverbindung.'};
const mach=async(f,ok)=>{status('Bitte warten …');try{await f($('kmail').value.trim(),$('kpw').value);$('kpw').value='';if(ok)status(ok)}catch(e){status(fehler[e.code]||'Das hat nicht geklappt ('+(e.code||e.message)+').')}};
$('kan').onclick=()=>mach((m,p)=>auth.signInWithEmailAndPassword(m,p));
$('kneu').onclick=()=>mach((m,p)=>auth.createUserWithEmailAndPassword(m,p));
$('kvergessen').onclick=()=>mach(m=>auth.sendPasswordResetEmail(m),'Falls es das Konto gibt, kommt gleich eine E-Mail.');
$('kab').onclick=()=>auth.signOut();
})();
