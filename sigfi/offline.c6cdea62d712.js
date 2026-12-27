/* Install/update support only. No answers, contact fields or analytics are stored. */
(()=>{
 if(!('serviceWorker' in navigator)||!isSecureContext)return;
 let registration,requested=false,prompt;
 const banner=document.createElement('aside');banner.id='release-update';banner.hidden=true;banner.setAttribute('role','status');banner.innerHTML='<p>A new version is ready. Restarting clears the answers on this page.</p><button id="apply-release">Update &amp; restart</button><button id="later-release">Later</button>';document.getElementById('app').before(banner);
 const help=document.createElement('dialog');help.id='install-help';help.setAttribute('aria-label','Add The Decider to your phone');help.innerHTML='<p>On iPhone or iPad, open Share, then Add to Home Screen. On Android, use your browser’s Install app or Add to Home screen option.</p><p id="offline-state"></p><button>Close</button>';document.body.append(help);help.querySelector('button').onclick=()=>help.close();
 function offer(){banner.hidden=!(navigator.serviceWorker.controller&&registration?.waiting);}
 async function install(){if(prompt){const p=prompt;prompt=null;await p.prompt();await p.userChoice;}else{help.querySelector('#offline-state').textContent=registration?.active?'Offline access is ready.':'Open online once to prepare offline access.';help.showModal();}}
 document.addEventListener('decider-install',install);document.addEventListener('click',e=>{if(e.target.closest('#install-link'))install();});document.addEventListener('decider-view',()=>help.close());
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;});
 banner.querySelector('#later-release').onclick=()=>banner.hidden=true;
 banner.querySelector('#apply-release').onclick=()=>{requested=true;if(registration?.waiting)registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});else location.reload();};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested)location.reload();});
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{registration=reg;offer();reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')offer();});});}).catch(()=>{});
 window.addEventListener('online',()=>registration?.update().catch(()=>{}));
})();
