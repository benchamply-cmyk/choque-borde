import {SYSTEM} from './hadock-core.mjs';
const MAX=1800000;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
export function validatePhoto(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['consent','question','image'].includes(k))||v.consent!==true||typeof v.question!=='string'||!v.question.trim()||v.question.length>600||typeof v.image!=='string'||v.image.length>MAX)throw Error('Photo, question et consentement valides requis.');
 const raw=/^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(v.image)?.[1];
 if(!raw||raw.length%4!==0)throw Error('Image JPEG requise.');
 const bytes=Buffer.from(raw,'base64');
 if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)throw Error('JPEG illisible.');
 return {question:v.question.trim(),data:raw};
}
async function bounded(req){
 if(Number(req.headers.get('content-length'))>MAX+2000)throw Object.assign(Error('Image trop volumineuse.'),{status:413});
 const reader=req.body?.getReader();if(!reader)throw Error('Corps absent.');let n=0,s='';const d=new TextDecoder();
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX+2000){await reader.cancel();throw Object.assign(Error('Image trop volumineuse.'),{status:413});}s+=d.decode(value,{stream:true});}return JSON.parse(s+d.decode());}finally{reader.releaseLock();}
}
export function createPhotoHandler({authenticate,authorize,enabled,reserve,ask,emergency,urgentText,handleError}){
 return async(req,ctx)=>{
  if(req.method!=='POST')return json({error:'Méthode refusée.'},405);
  if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Origine refusée.'},403);
  let input;try{input=validatePhoto(await bounded(req));}catch(e){return json({error:e instanceof SyntaxError?'JSON invalide.':e.message},e.status||400);}
  if(emergency(input.question))return json({mode:'orientation',reponse:urgentText});
  if(!enabled(ctx))return json({error:'IA Hadock désactivée sur cet environnement.'},503);
  try{
   const me=await authenticate(req);if(!me)return json({error:'Connexion requise.'},401);if(!authorize(me))return json({error:'Compte non autorisé.'},403);
   const quota=await reserve(me,ctx);if(!quota.ok)return json({error:quota.error},429);
   const response=await ask({max_tokens:1100,output_config:{effort:'low'},system:SYSTEM+' Décris uniquement ce qui est visible. L’analyse peut être erronée et ne permet ni de certifier la sécurité ni de poser un diagnostic. Ne déduis pas les caractéristiques non lisibles.',messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:input.data}},{type:'text',text:input.question}]}]});
   if(typeof response.text!=='string'||!response.text.trim())return json({error:'Réponse vide.'},502);
   return json({mode:'ia',reponse:response.text.trim().slice(0,8000),restant:quota.remaining});
  }catch(e){return handleError(e);}
 };
}
