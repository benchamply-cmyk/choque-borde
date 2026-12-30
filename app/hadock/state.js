// Hadock state: isolated keys; no Choque&Borde data is read or changed.
export const MODES={general:'Assistant général',diagnostic:'Diagnostic',preparation:'Préparation',formation:'Formation',journal:'Synthèse',equipement:'Équipements'};
export const SECTIONS={chat:'Assistant',incidents:'Diagnostics',journal:'Journal de bord',tasks:'Tâches',equipment:'Équipements',photo:'Analyse photo',profile:'Profil bateau',library:'Bibliothèque',settings:'Sauvegardes'};
export const EMPTY=()=>({schema:1,profile:{name:'',model:'',engine:'',electrical:'',notes:''},chat:[],incidents:[],journal:[],tasks:[],equipment:[],draft:'',mode:'general'});
const text=(v,max=4000)=>typeof v==='string'?v.slice(0,max):'';
const when=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))?v:new Date().toISOString();
const id=()=>crypto.randomUUID();
export function record(values){return {id:id(),date:new Date().toISOString(),...values};}
export function normalize(raw){
 if(!raw||raw.schema!==1||typeof raw!=='object')throw Error('Sauvegarde Hadock v1 invalide.');
 const a=EMPTY(), p=raw.profile||{};
 for(const k of Object.keys(a.profile))a.profile[k]=text(p[k],k==='notes'?2000:160);
 const arr=(key,fn)=>Array.isArray(raw[key])?raw[key].slice(0,300).filter(v=>v&&typeof v==='object').map(fn):[];
 const base=x=>({id:/^[\w-]{1,80}$/.test(x.id)?x.id:id(),date:when(x.date)});
 a.chat=arr('chat',x=>({role:x.role==='assistant'?'assistant':'user',content:text(x.content,8000),mode:x.mode==='orientation'?'orientation':x.mode==='ia'?'ia':'local',date:when(x.date)})).filter(x=>x.content).slice(-80);
 a.incidents=arr('incidents',x=>({...base(x),title:text(x.title,160),system:text(x.system,80),observations:text(x.observations),checks:text(x.checks),status:['ouvert','en cours','résolu'].includes(x.status)?x.status:'ouvert'}));
 a.journal=arr('journal',x=>({...base(x),title:text(x.title,160),body:text(x.body),category:text(x.category,80)}));
 a.tasks=arr('tasks',x=>({...base(x),title:text(x.title,160),done:x.done===true,priority:['haute','normale','basse'].includes(x.priority)?x.priority:'normale'}));
 a.equipment=arr('equipment',x=>({...base(x),title:text(x.title,160),model:text(x.model,160),serial:text(x.serial,160),notes:text(x.notes),status:text(x.status,80)}));
 a.draft=text(raw.draft,2200);a.mode=Object.hasOwn(MODES,raw.mode)?raw.mode:'general';
 return a;
}
export function payload(state,{consent,history,profile,note,question}){
 if(!consent||!question.trim())throw Error('Accord et question nécessaires.');
 let messages=history?state.chat.filter(x=>x.mode!=='orientation').slice(-10).map(x=>({role:x.role,content:x.content.slice(0,2200)})):[];
 if(messages[0]?.role==='assistant')messages.shift();
 if(messages.length%2||messages.some((x,i)=>x.role!==(i%2?'assistant':'user')))messages=[];
 messages.push({role:'user',content:question.trim().slice(0,2200)});
 return {consent:true,history:!!history,mode:state.mode,messages,context:{boat:profile?Object.entries(state.profile).map(([k,v])=>v?k+': '+v:'').filter(Boolean).join('\n').slice(0,800):'',note:text(note,2000)}};
}
export function localSummary(state){
 return {incidents:state.incidents.filter(x=>x.status!=='résolu').length,tasks:state.tasks.filter(x=>!x.done).length,equipment:state.equipment.length,journal:state.journal.length};
}
