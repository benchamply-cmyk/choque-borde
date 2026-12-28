// Fusion à trois voies de la progression entre appareils. Pur calcul : ni réseau, ni stockage.
// b = état local à la dernière synchronisation (absent au premier rattachement), l = appareil, r = compte.
// Les compteurs additionnent les gains de chaque appareil ; les records gardent le meilleur ; les carnets s'unissent.
(function(root){
'use strict';
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function eq(a,b){
  if(a===b)return true;
  if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>eq(v,b[i]));
  if(!plain(a)||!plain(b))return false;
  const ka=Object.keys(a);
  return ka.length===Object.keys(b).length&&ka.every(k=>Object.hasOwn(b,k)&&eq(a[k],b[k]));
}
function three(rule,b,l,r){
  if(eq(l,r))return l;
  if(b!==undefined){if(eq(l,b))return r;if(eq(r,b))return l;}
  // Supprimé d'un côté mais modifié de l'autre : on conserve.
  if(l===undefined)return r;
  if(r===undefined)return l;
  return rule(b,l,r);
}
const nums=(l,r)=>Number.isFinite(l)&&Number.isFinite(r);
// Désaccord sans règle : l'appareil l'emporte, sauf au premier rattachement où le compte fait foi.
const leaf=(b,l,r)=>b===undefined?r:l;
const max=(b,l,r)=>nums(l,r)?Math.max(l,r):leaf(b,l,r);
const min=(b,l,r)=>nums(l,r)?Math.min(l,r):leaf(b,l,r);
const minPositive=(b,l,r)=>!nums(l,r)?leaf(b,l,r):l&&r?Math.min(l,r):l||r;
// Sans base commune, additionner compterait deux fois une progression déjà copiée : on garde le plus haut.
const counter=(b,l,r)=>!nums(l,r)?leaf(b,l,r):Number.isFinite(b)?Math.max(0,l+r-b):Math.max(l,r);
const or=(b,l,r)=>!!(l||r);
const obj=(fields={},other=leaf)=>(b,l,r)=>{
  if(!plain(l)||!plain(r))return leaf(b,l,r);
  const o={},base=plain(b)?b:{};
  for(const k of new Set([...Object.keys(l),...Object.keys(r)])){
    const get=x=>Object.hasOwn(x,k)?x[k]:undefined;
    const v=three(Object.hasOwn(fields,k)?fields[k]:other,get(base),get(l),get(r));
    if(v!==undefined)o[k]=v;
  }
  return o;
};
const map=rule=>obj({},rule);
const set=(b,l,r)=>{
  if(!Array.isArray(l)||!Array.isArray(r))return leaf(b,l,r);
  const base=Array.isArray(b)?b:[];
  return [...new Set([...l,...r])].filter(x=>!base.includes(x)||(l.includes(x)&&r.includes(x)));
};
const byKey=(key,rule=leaf)=>(b,l,r)=>{
  if(!Array.isArray(l)||!Array.isArray(r))return leaf(b,l,r);
  const index=a=>new Map((Array.isArray(a)?a:[]).map(x=>[x?.[key],x]));
  const B=index(b),L=index(l),R=index(r),out=[];
  for(const id of new Set([...L.keys(),...R.keys()])){const v=three(rule,B.get(id),L.get(id),R.get(id));if(v!==undefined)out.push(v);}
  return out;
};
const log=(sort,cap)=>(b,l,r)=>{
  if(!Array.isArray(l)||!Array.isArray(r))return leaf(b,l,r);
  const seen=new Map([...l,...r].map(x=>[JSON.stringify(x),x]));
  return cap([...seen.values()].sort(sort));
};
const better=(field,compare)=>(b,l,r)=>nums(l?.[field],r?.[field])?(compare(l[field],r[field])?l:r):leaf(b,l,r);
const fastest=better('t',(a,b)=>a<=b),latest=better('last',(a,b)=>a>=b);
// Champs qui n'ont de sens qu'ensemble (partie en cours, statut et date de clôture).
const together=(rule,keys,choose=leaf)=>(b,l,r)=>{
  const o=rule(b,l,r);if(!plain(o)||!plain(l)||!plain(r))return o;
  const part=x=>plain(x)?Object.fromEntries(keys.filter(k=>Object.hasOwn(x,k)).map(k=>[k,x[k]])):undefined;
  const picked=three(choose,part(b),part(l),part(r));
  for(const k of keys)delete o[k];
  return Object.assign(o,picked);
};
const pair=(b,l,r)=>Array.isArray(l)&&Array.isArray(r)&&l.length===r.length?l.map((v,i)=>three(counter,Array.isArray(b)?b[i]:undefined,v,r[i])):leaf(b,l,r);

const progress=(b,l,r)=>{
  const o=obj({xp:counter,b:map(min),st:obj({series:counter,questions:counter,sc:map(max)},max)})(b,l,r);
  if(plain(o?.st?.sc))o.st.scGood=Object.values(o.st.sc).filter(Boolean).length;
  return o;
};
const challenge=(b,l,r)=>{
  if(!plain(l)||!plain(r))return leaf(b,l,r);
  const recent=String(l.last||'')>=String(r.last||'')?l:r;
  return {...recent,best:Math.max(l.best||0,r.best||0)};
};
// Une partie d'Armateur est indivisible (argent, bateau, contrats) : on garde la plus avancée.
const owner=(b,l,r)=>{
  if(!plain(l)||!plain(r))return leaf(b,l,r);
  const rank=x=>[x.liv||0,x.bat||0,x.or||0],a=rank(l),c=rank(r),i=a.findIndex((v,k)=>v!==c[k]);
  const chosen=i<0||a[i]>c[i]?l:r;
  return {...chosen,best:three(map(fastest),b?.best,l.best||{},r.best||{})};
};
const passage=together(obj({done:map(leaf),entries:byKey('id'),watches:byKey('id')}),['status','closed']);
const voyages=(b,l,r)=>{
  const o=obj({profile:obj(),passages:byKey('id',passage)})(b,l,r);
  if(Array.isArray(o?.passages)&&!o.passages.some(p=>p.id===o.selected))o.selected=null;
  return o;
};
const rules={
  'voile-prog':progress,'voile-vus':map(max),'voile-noeuds':map(or),'voile-lt':map(max),'voile-ck':map(leaf),
  'voile-best':max,'voile-type':leaf,'voile-defi':challenge,'voile-ui':obj({favorites:set}),
  'voile-permis':obj({lt:map(max),th:map(pair),ca:map(counter),f:map(max),ex:log((a,b)=>(a.d||0)-(b.d||0),a=>a.slice(-20))}),
  'voile-regate':obj({best:map(fastest),riv:map(byKey('n',fastest)),bot:max,hist:log((a,b)=>(b.d||0)-(a.d||0),a=>a.slice(0,20))}),
  'voile-vr':obj({f:map(max),lt:map(max),ex:map(counter)}),
  'voile-ouvent':obj({best:max,n:counter}),
  'voile-escape':together(obj({best:minPositive,done:counter}),['on','k','t0','pen','hints','light']),
  'voile-culture':obj({dico:map(max),leg:map(max),pv:map(max),legBest:max,pvBest:max}),
  'voile-bord':obj({lists:map(counter)}),
  'voile-armateur':owner,'voile-tempete':obj({best:map(max),fini:counter,n:counter}),
  'voile-meteo':obj({read:map(or),answers:map(leaf)}),
  'voile-activity':log((a,b)=>String(b?.at||'').localeCompare(String(a?.at||'')),a=>a.slice(0,80)),
  'voile-voyages':voyages,
  'voile-academy':obj({skills:map(leaf),reviews:map(latest)}),
  'voile-performance':obj({quiz:obj({attempts:counter,best:max}),sprint:obj({attempts:counter,best:max})}),
  'voile-boat-master':obj({read:set,answers:map(leaf),equipment:byKey('id'),tasks:byKey('id'),documents:byKey('id')}),
  'voile-ocean-life':obj({read:set,answers:map(leaf),activities:set,notes:byKey('id')}),
  'voile-coach-plan':obj(),
  'voile-securite':obj({boat:obj(),places:map(leaf)})
};
// Jamais envoyés : conversations IA, brouillon, photo en attente et données du prototype restent sur l'appareil.
const KEYS=Object.freeze(Object.keys(rules));
// Choix de Ben (22/12/2026) : les photos du carnet restent sur l'appareil, le reste du carnet est synchronisé.
const LOGBOOK='voile-voyages';
const entries=v=>(Array.isArray(v?.passages)?v.passages:[]).flatMap(p=>Array.isArray(p?.entries)?p.entries:[]).filter(plain);
function withoutPhotos(raw){
  let v;try{v=JSON.parse(raw);}catch{return raw;}
  const photos=entries(v).filter(e=>e.photo!=null);if(!photos.length)return raw;
  for(const e of photos)e.photo=null;
  return JSON.stringify(v);
}
// Rend à chaque entrée sa photo locale avant de remplacer le carnet de l'appareil.
function keepPhotos(raw,current){
  if(raw===undefined||current===undefined)return raw;
  const photos=new Map(entries(JSON.parse(current)).filter(e=>e.photo!=null).map(e=>[e.id,e.photo]));if(!photos.size)return raw;
  const v=JSON.parse(raw);
  for(const e of entries(v))if(photos.has(e.id))e.photo=photos.get(e.id);
  return JSON.stringify(v);
}
const pick=records=>Object.fromEntries(KEYS.filter(k=>Object.hasOwn(records||{},k)).map(k=>[k,k===LOGBOOK?withoutPhotos(records[k]):records[k]]));
const same=(a,b)=>{if(a===b)return true;if(a===undefined||b===undefined)return false;try{return eq(JSON.parse(a),JSON.parse(b));}catch{return false;}};
// Enregistrements = chaînes JSON brutes. check(clé, brut) lève une erreur si le résultat est invalide ;
// l'enregistrement est alors laissé tel quel des deux côtés et signalé dans skipped.
function records(base,local,remote,check=()=>{}){
  const toLocal={},toRemote={},skipped=[];
  for(const k of KEYS){
    const l=local?.[k],r=remote?.[k];
    if(l===undefined&&r===undefined)continue;
    try{
      let raw;
      // Un enregistrement absent n'est jamais une suppression : iOS peut purger, l'app n'efface pas.
      if(l===undefined)raw=r;else if(r===undefined||same(l,r))raw=l;
      else{
        const v=three(rules[k],base?.[k]===undefined?undefined:JSON.parse(base[k]),JSON.parse(l),JSON.parse(r));
        raw=JSON.stringify(v);
      }
      check(k,raw);
      toLocal[k]=same(raw,l)?l:raw;toRemote[k]=same(raw,r)?r:raw;
    }catch{skipped.push(k);if(l!==undefined)toLocal[k]=l;if(r!==undefined)toRemote[k]=r;}
  }
  return {toLocal,toRemote,skipped};
}
const changed=(a,b)=>KEYS.filter(k=>!(a?.[k]===undefined&&b?.[k]===undefined)&&!same(a?.[k],b?.[k]));
const api={KEYS,LOGBOOK,pick,keepPhotos,records,changed};
root.CBMerge=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
