'use strict';
let promptEvent=null;
const button=document.getElementById('install');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;button.hidden=false;});
button.addEventListener('click',async()=>{if(!promptEvent)return;const e=promptEvent;promptEvent=null;button.hidden=true;try{await e.prompt();}catch(err){}});
window.addEventListener('appinstalled',()=>{promptEvent=null;button.hidden=true;document.getElementById('install-help').hidden=true;});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.getElementById('install-help').hidden=true;
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
