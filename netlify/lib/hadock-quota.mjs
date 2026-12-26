// Separate monthly store with optimistic atomic reservation. No prompt/user content stored.
import { createHash } from 'node:crypto';
export function createReserve({getStore, now=()=>new Date(), daily=8, monthly=40, globalDaily=12}){
  return async (user,context)=>{
    const date=now().toISOString().slice(0,10), month=date.slice(0,7);
    const store=getStore(context), key='month/'+month;
    const uid=createHash('sha256').update('hadock-quota|'+user.id).digest('hex');
    for(let i=0;i<5;i++){
      const prev=await store.getWithMetadata(key,{type:'json'});
      const state=prev?.data??{total:0,days:{}};
      const day=state.days[date]??{total:0,users:{}};
      const used=day.users[uid]??0;
      if(state.total>=monthly||day.total>=globalDaily||used>=daily)return {ok:false,error:'Quota Hadock atteint pour cette période.'};
      const next={total:state.total+1,days:{...state.days,[date]:{total:day.total+1,users:{...day.users,[uid]:used+1}}}};
      const result=await store.setJSON(key,next,prev?{onlyIfMatch:prev.etag}:{onlyIfNew:true});
      if(result.modified)return {ok:true,remaining:Math.min(daily-used-1,monthly-next.total,globalDaily-day.total-1)};
    }
    throw Object.assign(Error('Réservation impossible'),{code:'no_store'});
  };
}
