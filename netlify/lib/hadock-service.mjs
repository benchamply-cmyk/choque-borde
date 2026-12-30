import { ask, fail } from './claude.mjs';
import { currentUser, progressStore } from './compte.mjs';
import D from '../../app/modules/coach-data.js';
import K from '../../app/modules/savoir-data.js';
import {createReserve} from './hadock-quota.mjs';
const number=(key,defaultValue,max)=>{const n=Number(process.env[key]);return Number.isSafeInteger(n)&&n>0&&n<=max?n:defaultValue;};
const reserve=createReserve({
  getStore:context=>progressStore(context?.deploy?.context==='production'?'hadock-quota':'hadock-quota-apercu'),
  daily:number('HADOCK_DAILY_QUESTIONS',8,100),
  monthly:number('HADOCK_MONTHLY_QUESTIONS',40,1000),
  globalDaily:number('HADOCK_GLOBAL_DAILY_QUESTIONS',12,100)
});
const enabled=context=>process.env.HADOCK_AI_ENABLED==='true'&&(context?.deploy?.context==='production'&&context?.deploy?.published!==false||process.env.HADOCK_PREVIEW_AI_ENABLED==='true');
const authorize=me=>(process.env.HADOCK_OWNER_IDS||'').split(',').map(s=>s.trim()).filter(Boolean).includes(me.id);
export const service={authenticate:currentUser,authorize,enabled,reserve,ask,reference:(q,support)=>K.find(q,{limit:4,support}).map(c=>({id:c.id,title:c.title,extrait:K.excerpt(c)})),emergency:D.emergency,urgentText:D.urgentText,handleError:fail};
