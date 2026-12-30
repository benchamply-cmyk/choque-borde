import {EMPTY,normalize,record,payload,MODES,SECTIONS,localSummary} from './state.js';
const $=id=>document.getElementById(id), view=$('view'), dialog=$('dialog'), KEY='hadock-v1', PREF='hadock-persist-v1';
const D=window.CBCoachData,K=window.CBSavoir;
let persistent=false,state=EMPTY(),token=null,busy=false,active='chat', selectedNote='';
try{persistent=localStorage.getItem(PREF)==='yes';const raw=persistent?localStorage.getItem(KEY):sessionStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw));}catch{status('Sauvegarde locale inaccessible.');}
function status(s){$('status').textContent=s;}
function save(){
 try{(persistent?localStorage:sessionStorage).setItem(KEY,JSON.stringify(state));return true;}catch{status('Stockage local indisponible : exporte une sauvegarde avant de fermer.');return false;}
}
const el=(tag,content='',cls='')=>{const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;};
const button=(label,fn,primary=false)=>{const n=el('button',label,primary?'primary':'');n.type='button';n.onclick=fn;return n;};
const card=()=>el('div','','card');
const row=(...nodes)=>{const n=el('div','','row');n.append(...nodes);return n;};
const grid=()=>el('div','','grid');
const field=(label,name,value='',options={})=>{
 const w=el('label',label),n=el(options.multiline?'textarea':options.choices?'select':'input');n.name=name;
 if(options.choices)for(const [v,t] of Object.entries(options.choices)){const o=el('option',t);o.value=v;n.append(o);}
 else{if(!options.multiline)n.type=options.type||'text';n.maxLength=options.max||160;if(options.placeholder)n.placeholder=options.placeholder;}
 n.value=value; if(options.required)n.required=true;w.append(n);return w;
};
const check=(label)=>{const w=el('label',label,'check'),n=el('input');n.type='checkbox';w.prepend(n);return w;};
function formData(f){return Object.fromEntries(new FormData(f));}
function metric(){const m=localSummary(state);$('metrics').className='metrics';$('metrics').replaceChildren(el('span',m.incidents+' diagnostics actifs','pill'),el('span',m.tasks+' tâches ouvertes','pill'),el('span',m.equipment+' équipements','pill'));}
function connection(){const connected=navigator.onLine;$('network').textContent=connected?'En ligne':'Hors ligne';$('account').textContent=token&&token.exp>Date.now()?'Session IA':'Connexion IA';}
function navigate(name){if(!Object.hasOwn(SECTIONS,name))name='chat';active=name;location.hash=name;render();}
function render(){
 connection();metric();$('page-title').textContent=SECTIONS[active];$('nav').replaceChildren(...Object.entries(SECTIONS).map(([k,label])=>{const b=button(label,()=>navigate(k));if(k===active){b.classList.add('active');b.setAttribute('aria-current','page');}return b;}));view.replaceChildren();
 ({chat:chatView,incidents:()=>collection('incidents'),journal:()=>collection('journal'),tasks:()=>collection('tasks'),equipment:()=>collection('equipment'),photo:photoView,profile:profileView,library:libraryView,settings:settingsView})[active]();
}
function show(title,body){$('dialog-content').replaceChildren(el('h2',title),body);if(!dialog.open)dialog.showModal();}
function close(){if(dialog.open)dialog.close();}
$('account').onclick=()=>{
 if(token&&token.exp>Date.now()){show('Session IA',row(el('p','Connecté pour cet onglet. Aucun identifiant conservé.'),button('Déconnecter',()=>{token=null;close();connection();status('Session Hadock effacée de cet onglet.');})));return;}
 const f=el('form','','stack');const e=field('E-mail Identity Choque&Borde','email','',{type:'email',required:true,max:200});e.querySelector('input').autocomplete='username';
 const p=field('Mot de passe','password','',{type:'password',required:true,max:300});p.querySelector('input').autocomplete='current-password';
 const go=el('button','Se connecter','primary'),msg=el('p','','muted');go.type='submit';f.append(e,p,go,msg);
 f.onsubmit=async ev=>{ev.preventDefault();if(!navigator.onLine){msg.textContent='Connexion internet nécessaire.';return;}go.disabled=true;const d=formData(f);try{
 const r=await fetch('/.netlify/identity/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'password',username:d.email,password:d.password}),cache:'no-store',signal:AbortSignal.timeout(15000)});
 const data=await r.json();if(!r.ok||typeof data.access_token!=='string')throw Error('Connexion refusée ou Identity indisponible.');
 token={access:data.access_token,exp:Date.now()+Math.min(Number(data.expires_in)||3600,3600)*1000};f.reset();close();connection();status('Session IA active. Aucun mot de passe conservé.');
 }catch(e){msg.textContent=e.message;}finally{go.disabled=false;p.querySelector('input').value='';}};
 show('Connexion privée',f);
};
// Une fiche : points lus dans une source citée d'un côté, usage général de l'autre.
function sheet(c,open=false){
 const n=el('details','','card savoir');n.open=open;n.append(el('summary',c.title));
 const part=(label,points)=>{if(!points.length)return;const ul=el('ul');ul.append(...points.map(t=>el('li',t)));n.append(el('small',label),ul);};
 part('Points vérifiés le '+K.VERIFIED.split('-').reverse().join('/'),c.verifie);part('Usage général, sans source dédiée',c.general);
 if(c.sources.length){const p=el('p');p.append(el('small','Sources : '));c.sources.forEach((s,i)=>{const a=el('a',s.label);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';if(i)p.append(' · ');p.append(a);});n.append(p);}
 return n;
}
// Danger réel : le texte d'alerte d'abord, puis les fiches réflexes à ouvrir, sans réseau ni IA.
function urgent(q){const hits=K?K.find(q,{limit:3}).filter(c=>c.theme==='securite'):[];return D.urgentText+(hits.length?'\n\nFiches réflexes dans la Bibliothèque : '+hits.map(c=>c.title).join(' ; ')+'.':'');}
function referenceCards(container,q){
 container.replaceChildren();if(!D||!K){container.append(el('p','Corpus local indisponible.','muted'));return;}
 if(D.emergency(q))container.append(el('p',D.urgentText));
 const hits=K.find(q,{limit:6});hits.forEach((c,i)=>container.append(sheet(c,i===0)));
 if(!hits.length)container.append(el('p','Aucune fiche ne correspond. Essaie un mot précis : ris, batterie, marée…','muted'));
}
function chatView(){
 const c=card(), modes=field('Spécialité','mode',state.mode,{choices:MODES}), messages=el('div','','messages');
 modes.querySelector('select').disabled=busy;modes.onchange=()=>{state.mode=modes.querySelector('select').value;save();};
 c.append(modes,messages);
 if(!state.chat.length)messages.append(el('p','Comment puis-je t’aider à bord ? Pose une question, documente un incident ou utilise les repères locaux.','empty'));
 for(const m of state.chat){const b=el('div','','message '+m.role);b.append(el('small',m.role==='user'?'TOI':m.mode==='orientation'?'ORIENTATION DE SÉCURITÉ':m.mode==='ia'?'HADOCK · IA — à vérifier':'HADOCK · LOCAL'),el('div',m.content));messages.append(b);}messages.scrollTop=messages.scrollHeight;
 const f=el('form','','stack'),q=field('Question','question',state.draft,{multiline:true,max:2200,required:true,placeholder:'Décris le problème, les symptômes ou le résultat attendu…'}),question=q.querySelector('textarea');question.disabled=busy;
 const note=field('Note contextuelle facultative (envoyée)','note',selectedNote,{multiline:true,max:2000}), share=check('Partager le profil bateau (jusqu’à 800 caractères)'),hist=check('Partager les derniers échanges'),consent=check('J’autorise cet envoi au fournisseur IA.');const flags=[share,hist,consent].map(x=>x.querySelector('input'));
 const submit=el('button','Envoyer à Hadock','primary');submit.type='submit';submit.disabled=busy||!navigator.onLine;
 const results=el('div');const search=button('Chercher hors ligne',()=>{referenceCards(results,question.value);status('Recherche locale sans IA ni envoi.');});const clear=button('Nouvelle conversation',()=>{if(busy)return;if(confirm('Effacer uniquement cette conversation locale ?')){state.chat=[];state.draft='';selectedNote='';save();render();}});
 question.oninput=()=>{state.draft=question.value;flags[2].checked=false;save();};note.oninput=()=>{selectedNote=note.querySelector('textarea').value;flags[2].checked=false;};modes.querySelector('select').addEventListener('change',()=>flags[2].checked=false);for(const x of flags.slice(0,2))x.onchange=()=>flags[2].checked=false;
 f.append(q,note,share,hist,consent,row(submit,search,clear),el('small','Le mode IA nécessite une session autorisée. Sans réseau, la recherche fixe reste disponible. Aucun envoi automatique ni réessai.'),results);
 f.onsubmit=async e=>{e.preventDefault();if(busy)return;const value=question.value.trim();
  if(D?.emergency(value)){state.chat.push({role:'user',content:value,date:new Date().toISOString(),mode:'local'},{role:'assistant',content:urgent(value),date:new Date().toISOString(),mode:'orientation'});state.draft='';save();render();return;}
  if(!navigator.onLine){status('Hors ligne : aucun envoi.');return;}
  if(!token||token.exp<=Date.now()){status('Connecte-toi au compte autorisé avant un appel IA.');return;}
  let body;try{body=payload(state,{consent:flags[2].checked,history:flags[1].checked,profile:flags[0].checked,note:note.querySelector('textarea').value,question:value});}catch(err){status(err.message);return;}
  busy=true;flags[2].checked=false;submit.disabled=true;question.disabled=true;status('Requête envoyée volontairement…');
  try{const res=await fetch('/api/hadock',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token.access},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(45000)});const d=await res.json();if(!res.ok||typeof d.reponse!=='string')throw Error(d.error||'Réponse indisponible.');
  const refs=Array.isArray(d.references)&&d.references.length?'\n\nFiches utilisées (Bibliothèque) : '+d.references.map(r=>r.title).join(', '):'';
  state.chat.push({role:'user',content:value,date:new Date().toISOString(),mode:'local'},{role:'assistant',content:d.reponse+refs,date:new Date().toISOString(),mode:d.mode==='orientation'?'orientation':'ia'});state.chat=state.chat.slice(-80);state.draft='';selectedNote='';save();status(d.restant===undefined?'Réponse reçue.':d.restant+' requêtes restantes selon quota Hadock.');
  }catch(err){status((err.message||'Service indisponible')+' — brouillon conservé, aucun renvoi automatique.');}finally{busy=false;if(active==='chat')render();}
 };c.append(f);view.append(c);
 const shortcuts=grid();for(const [title,mode,draft] of [['Électricité et batteries','diagnostic','Aide-moi à structurer un diagnostic à partir des symptômes et mesures suivantes : '],['Moteur et propulsion','diagnostic','Aide-moi à organiser les observations et hypothèses non invasives : '],['Préparer une navigation','preparation','Aide-moi à établir une liste de préparation documentaire et matérielle.'],['Synthétiser mon journal','journal','Structure ces notes en synthèse et prochaines actions : ']]){const b=button(title,()=>{if(busy)return;state.mode=mode;state.draft=draft;save();render();});shortcuts.append(b);}view.append(shortcuts);
}
const configs={
 incidents:{new:'Nouveau diagnostic',fields:[['Titre','title',{required:true}],['Système','system',{choices:{electricite:'Électricité',moteur:'Moteur',eau:'Eau',greement:'Gréement',electronique:'Électronique',autre:'Autre'}}],['Observations / symptômes','observations',{multiline:true,max:4000}],['Contrôles déclarés / mesures / documentation','checks',{multiline:true,max:4000}],['État','status',{choices:{ouvert:'Ouvert','en cours':'En cours','résolu':'Résolu'}}]]},
 journal:{new:'Nouvelle entrée',fields:[['Titre','title',{required:true}],['Catégorie','category',{choices:{observation:'Observation',navigation:'Navigation',vie:'Vie à bord',maintenance:'Maintenance',autre:'Autre'}}],['Note','body',{multiline:true,max:4000}]]},
 tasks:{new:'Nouvelle tâche',fields:[['Tâche','title',{required:true}],['Priorité','priority',{choices:{normale:'Normale',haute:'Haute',basse:'Basse'}}]]},
 equipment:{new:'Nouvel équipement',fields:[['Nom','title',{required:true}],['Modèle / fabricant','model',{}],['Référence / série','serial',{}],['État','status',{choices:{inconnu:'À documenter',ok:'En service',controle:'À contrôler',panne:'En panne'}}],['Notes / référence du manuel','notes',{multiline:true,max:4000}]]}
};
function collection(key){
 const cfg=configs[key],head=card(),add=button(cfg.new,()=>edit(key),true),filter=field('Rechercher','filter','',{placeholder:'Filtrer…'}),list=el('div','','stack');head.append(row(add),filter);view.append(head,list);
 function draw(){
  list.replaceChildren();const term=filter.querySelector('input').value.toLowerCase();const found=state[key].filter(x=>Object.values(x).join(' ').toLowerCase().includes(term));
  if(!found.length)list.append(el('p','Aucun élément.','empty'));
  for(const item of found){const c=card();c.classList.add('item');const h=el('h2',item.title||'Sans titre',item.done?'task-done':'');c.append(h,el('small',new Date(item.date).toLocaleString('fr-FR')));
   for(const [label,k] of cfg.fields.slice(1))if(item[k]){const p=el('p');p.append(el('small',label+' : '),el('span',item[k]));c.append(p);}
   const actions=row(button('Modifier',()=>edit(key,item)),button('Supprimer',()=>{if(confirm('Supprimer cet élément local ?')){state[key]=state[key].filter(x=>x.id!==item.id);save();metric();draw();}}));
   if(key==='tasks')actions.append(button(item.done?'Rouvrir':'Terminer',()=>{item.done=!item.done;save();metric();draw();}));
   else actions.append(button('Préparer pour Hadock',()=>{if(busy){status('Une requête IA est déjà en cours.');return;}selectedNote=cfg.fields.map(([label,k])=>item[k]?label+': '+item[k]:'').filter(Boolean).join('\n').slice(0,2000);state.mode=key==='incidents'?'diagnostic':key==='equipment'?'equipement':'journal';state.draft='Aide-moi à analyser et structurer ces éléments déclarés.';save();navigate('chat');status('Contexte préparé : vérifie-le avant tout envoi.');}));
   c.append(actions);list.append(c);
  }
 }filter.oninput=draw;draw();
 if(key==='tasks'){
  const c=card();c.append(el('h2','Modèles de préparation'),el('small','Repères organisationnels non exhaustifs, sans validation opérationnelle.'));
  const template={ 'Préparer un départ':['Vérifier disponibilité des documents et manuels','Consulter le chef de bord et les consignes officielles','Préparer les notes, contacts et sauvegardes hors ligne','Recenser les points ouverts à faire vérifier'], 'Maintenance documentaire':['Identifier le modèle exact','Rassembler les manuels et historiques','Consigner les symptômes et mesures déclarées','Planifier un contrôle par la personne compétente'], 'Arrivée au port':['Recenser les documents et contacts utiles','Noter les tâches de rangement et entretien','Préparer le compte rendu du trajet']};
  for(const [name,tasks] of Object.entries(template))c.append(button(name,()=>{for(const title of tasks)if(!state.tasks.some(x=>x.title===title&&!x.done))state.tasks.unshift(record({title,done:false,priority:'normale'}));save();metric();draw();status('Modèle ajouté aux tâches locales.');}));view.append(c);
 }
}
function edit(key,item){
 const cfg=configs[key],f=el('form','','stack');for(const [label,k,opts] of cfg.fields)f.append(field(label,k,item?.[k]||Object.keys(opts.choices||{})[0]||'',opts));const submit=el('button','Enregistrer','primary');submit.type='submit';f.append(submit);
 f.onsubmit=e=>{e.preventDefault();const d=formData(f);if(!d.title.trim())return;const next=item?{...item,...d}:record({...d,...(key==='tasks'?{done:false}:{})});if(item)state[key]=state[key].map(x=>x.id===item.id?next:x);else if(state[key].length<300)state[key].unshift(next);else{status('Limite locale de 300 éléments atteinte.');return;}save();close();render();status('Enregistré localement.');};show(item?'Modifier':cfg.new,f);
}
function photoView(){
 const c=card(),file=el('input'),preview=el('img'),question=field('Question sur la photo','question','Décris les éléments visibles, les incertitudes et les points à documenter.',{multiline:true,max:600,required:true}), consent=check('J’autorise l’envoi de cette photo et de ma question au fournisseur IA.'),result=el('div','','stack');
 file.type='file';file.accept='image/*';preview.alt='Aperçu de la photo préparée';preview.hidden=true;preview.style.cssText='max-width:100%;max-height:300px;object-fit:contain;border-radius:12px';let image='',photoBusy=false,preparing=false;const flag=consent.querySelector('input');
 const send=button('Analyser la photo',async()=>{
  if(photoBusy||busy||preparing||!image||!flag.checked)return;
  if(!navigator.onLine||!token||token.exp<=Date.now()){status('Connexion internet et compte IA autorisé requis.');return;}
  const q=question.querySelector('textarea').value.trim();if(!q){status('Ajoute une question.');return;}
  if(D?.emergency(q)){result.replaceChildren(el('p',D.urgentText));return;}
  photoBusy=busy=true;flag.checked=false;send.disabled=true;file.disabled=true;status('Envoi volontaire de la photo…');
  try{const r=await fetch('/api/hadock/photo',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token.access},body:JSON.stringify({consent:true,question:q,image}),cache:'no-store',signal:AbortSignal.timeout(60000)});const d=await r.json();if(!r.ok||typeof d.reponse!=='string')throw Error(d.error||'Réponse indisponible.');
  const text=el('p',d.reponse,'item');result.replaceChildren(text,button('Conserver la réponse dans le journal',()=>{if(state.journal.length>=300){status('Journal plein.');return;}state.journal.unshift(record({title:'Analyse photo — '+q.slice(0,100),category:'maintenance',body:d.reponse.slice(0,4000)}));save();metric();status('Texte enregistré localement, sans photo.');}));image='';preview.hidden=true;preview.removeAttribute('src');status(d.restant===undefined?'Analyse reçue.':d.restant+' requêtes restantes selon quota Hadock.');
  }catch(e){status(e.message+' — aucun renvoi automatique.');}finally{photoBusy=busy=false;file.disabled=false;refresh();}
 },true);
 const refresh=()=>{send.disabled=!image||!flag.checked||photoBusy||preparing||!navigator.onLine;};
 file.onchange=async()=>{if(photoBusy||preparing)return;const f=file.files[0];if(!f)return;flag.checked=false;image='';preview.hidden=true;preview.removeAttribute('src');result.replaceChildren();preparing=true;file.disabled=true;refresh();try{
  if(f.size>15*1024*1024)throw Error('Photo de 15 Mo maximum.');
  const bitmap=await createImageBitmap(f);try{const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);image=canvas.toDataURL('image/jpeg',.78);if(image.length>1800000){image='';throw Error('Photo trop lourde après compression.');}}finally{bitmap.close();}
  preview.src=image;preview.hidden=false;status('Photo préparée localement. Vérifie l’aperçu avant autorisation.');
 }catch(e){status(e.message);}finally{preparing=false;file.disabled=false;file.value='';refresh();}};
 question.oninput=()=>{flag.checked=false;refresh();};flag.onchange=refresh;refresh();
 c.append(el('p','Préparation locale JPEG, résolution réduite et métadonnées d’origine non recopiées. La photo n’est jamais enregistrée dans Hadock et n’est transmise que sur accord et clic. Ne photographie pas d’informations sensibles. Une image ne permet pas de certifier une installation.','muted'),file,preview,question,consent,send,result);view.append(c);
}
function profileView(){
 const c=card(),f=el('form','','stack');const labels={name:'Nom du bateau',model:'Modèle / année',engine:'Moteur(s)',electrical:'Installation électrique / batteries',notes:'Notes et documents de référence'};
 for(const [k,v] of Object.entries(labels))f.append(field(v,k,state.profile[k],{multiline:k==='notes',max:k==='notes'?2000:160}));
 const add=el('button','Enregistrer le profil','primary');add.type='submit';f.append(add);f.onsubmit=e=>{e.preventDefault();state.profile=formData(f);save();status('Profil local enregistré ; jamais transmis sans sélection explicite.');};c.append(el('p','Renseigne uniquement les données que tu souhaites conserver. Le profil n’est pas synchronisé ni partagé automatiquement.','muted'),f);view.append(c);
}
function libraryView(){
 const c=card(),f=field('Rechercher dans les fiches','search','',{placeholder:'Ris, batterie, marée, mouillage…'}),results=el('div');view.append(c,results);
 if(!K){c.append(el('p','Fiches indisponibles.','muted'));return;}
 const theme=field('Thème','theme','',{choices:{'':'Tous les thèmes',...K.themes}}),input=f.querySelector('input'),select=theme.querySelector('select');
 c.append(f,theme,el('small',K.cards.length+' fiches originales, lisibles hors ligne. Relecture par un professionnel à faire. Ne remplacent ni un manuel ni un texte officiel.'));
 const draw=()=>{
  if(input.value.trim()){select.value='';referenceCards(results,input.value);return;}
  results.replaceChildren();
  for(const [k,label] of Object.entries(K.themes)){if(select.value&&select.value!==k)continue;results.append(el('h2',label,'theme'),...K.cards.filter(x=>x.theme===k).map(x=>sheet(x)));}
 };
 input.oninput=draw;select.onchange=()=>{input.value='';draw();};draw();
}
function settingsView(){
 const c=card(),toggle=check('Conserver sur cet appareil après fermeture');toggle.querySelector('input').checked=persistent;
 toggle.onchange=()=>{const was=persistent;persistent=toggle.querySelector('input').checked;try{localStorage.setItem(PREF,persistent?'yes':'no');if(!save())throw Error('Écriture impossible');if(!persistent)localStorage.removeItem(KEY);else sessionStorage.removeItem(KEY);status(persistent?'Conservation locale activée.':'Session seulement : sauvegarde persistante retirée.');}catch{persistent=was;toggle.querySelector('input').checked=was;status('Impossible de modifier le stockage.');}};
 c.append(el('h2','Confidentialité et données'),el('p','Les données restent sur ce navigateur. La conservation persistante n’est pas chiffrée et peut être lue par une autre personne utilisant ce navigateur. Elle peut aussi être effacée par iOS. Exporte régulièrement.'),toggle);
 const tools=card();tools.append(el('h2','Sauvegarde JSON'),el('p','L’export contient ton profil, tes conversations et notes. Garde-le dans un espace privé.'));const file=el('input');file.type='file';file.accept='application/json,.json';file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>8*1024*1024)throw Error('Fichier trop volumineux.');const candidate=normalize(JSON.parse(await f.text()));if(busy){status('Attends la fin de la requête IA.');return;}if(!confirm('Remplacer uniquement les données Hadock sur ce navigateur ? Exporte d’abord si nécessaire.'))return;state=candidate;save();render();status('Sauvegarde importée.');}catch(e){status(e.message);}finally{file.value='';}};
 const exp=button('Exporter JSON',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='hadock-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);},true);tools.append(exp,el('label','Importer une sauvegarde'),file,button('Effacer Hadock (local seulement)',()=>{if(busy){status('Attends la fin de la requête IA.');return;}if(confirm('Effacer toutes les données locales Hadock ? Cette action ne touche pas Choque&Borde.')){state=EMPTY();selectedNote='';save();render();status('Données locales Hadock effacées.');}}));
 const off=card();off.append(el('h2','Disponibilité hors ligne'),el('p','Le cache dédié prépare l’interface et la bibliothèque. Les appels IA ne fonctionnent pas hors ligne.'),button('Préparer le mode hors ligne',prepareOffline));
 view.append(c,tools,off);
}
async function prepareOffline(){if(!('serviceWorker'in navigator)){status('Service worker non disponible.');return;}try{const r=await navigator.serviceWorker.register('./sw.js',{scope:'./'});if(r.active){status('Cache Hadock actif. Teste ensuite en mode avion.');return;}const w=r.installing||r.waiting;if(w){status('Préparation du cache…');w.addEventListener('statechange',()=>{if(w.state==='activated')status('Cache Hadock actif. Teste ensuite en mode avion.');if(w.state==='redundant')status('Préparation hors ligne échouée.');});}else status('Cache enregistré ; vérification à effectuer.');}catch{status('Préparation hors ligne indisponible.');}}
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(Object.hasOwn(SECTIONS,h)&&h!==active){active=h;render();}});
window.addEventListener('online',()=>{connection();if(active==='chat'&&!busy)render();});window.addEventListener('offline',()=>{connection();if(active==='chat'&&!busy)render();});
const start=location.hash.slice(1);if(Object.hasOwn(SECTIONS,start))active=start;render();
