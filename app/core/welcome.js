// Présentation de l'app : en entier à la première visite de l'accueil, puis simple écran de chargement.
// Le <dialog id="cb-welcome"> d'index.html s'affiche avant les autres scripts ; shell.js appelle ready() quand l'app est prête.
// Les noms viennent du menu et du rangement des onglets (objet layout de shell.js) : rien à recopier ici.
(() => {
'use strict';
if(window.CB_USE_LEGACY)return;
const VU='cb-bienvenue'; // préférence de l'appareil, sans donnée personnelle : gardée même sans compte
const box=document.getElementById('cb-welcome');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=svg=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';
const phrases={learn:'Apprendre, thème par thème.',practice:'S’entraîner et mesurer ses progrès.',aboard:'Les outils à ouvrir en navigation.'};
const onglet=id=>{const a=document.querySelector('.cb-tabs [data-cb-tab="'+id+'"]');return {nom:a.textContent.trim(),svg:a.querySelector('svg').innerHTML};};
const compte=()=>!!window.CBAccount?.status().account;
function body(layout){
 const doors=Object.keys(phrases).filter(id=>layout[id]).map(id=>{const o=onglet(id);return '<a class="cb-w-door" href="#/'+id+'">'+icon(o.svg)+'<span><b>'+esc(o.nom)+'</b><small>'+phrases[id]+'</small><small>'+layout[id].map(x=>esc(x[0])).join(' · ')+'</small></span></a>';}).join('');
 const large=matchMedia('(min-width:760px)').matches;
 const tip=(svg,titre,texte)=>'<li>'+icon(svg)+'<div><b>'+titre+'</b><span>'+texte+'</span></div></li>';
 return '<div class="cb-w-body"><h2>Ce que tu trouveras</h2><div class="cb-w-doors">'+doors+'</div><h2>Se repérer</h2><ul class="cb-w-tips">'
  +tip('<path d="M3 6h18M3 12h18M3 18h18"/>','Le menu','Toujours '+(large?'en haut':'en bas')+' de l’écran. « '+esc(onglet('home').nom)+' » propose la suite de ta formation.')
  +tip('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>','La recherche','En haut à droite : un cours, un mot, un outil.')
  +tip('<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>','L’étoile','Elle ajoute un cours ou un outil à tes raccourcis, sur l’accueil.')
  +(compte()?'':tip('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>','Ta progression','Sans compte, elle s’efface à la fermeture. « '+esc(onglet('profile').nom)+' » permet de la garder.'))
  +'</ul><p class="cb-w-note">Support pédagogique : ne remplace ni une formation encadrée, ni le chef de bord, ni les documents officiels.</p></div>';
}
function close(){
 if(!box?.open)return;
 if(box.dataset.mode==='complet')try{localStorage.setItem(VU,'1');}catch{}
 box.close();
 const h=document.querySelector('.cb-page:not([hidden]) h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
}
function ready(layout){
 if(!box?.open)return;
 if(box.dataset.mode!=='complet'){box.close();return;}
 box.querySelector('[data-w-body]').innerHTML=body(layout);
 const b=box.querySelector('button');b.disabled=false;b.textContent='Commencer';b.onclick=close;
 // Une porte ouvre son onglet ; un changement d'adresse ne doit jamais rester caché derrière la présentation.
 box.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 box.addEventListener('cancel',e=>{e.preventDefault();close();});
 window.addEventListener('hashchange',close);
}
window.CBWelcome={ready,mount(el,layout){el.innerHTML='<h1>Découvrir l’app</h1>'+body(layout);}};
})();
