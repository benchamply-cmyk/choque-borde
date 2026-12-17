// Original, fictional training exercises; same imaginary boat polar as CB Regate.
// No real vessel, geographic coordinates, live weather, route or performance advice.
(function(root){
'use strict';
const rad=Math.PI/180, sails=['foc','spi'];
const cases=[
 {wind:8,target:'up',options:[[35,'foc'],[45,'foc'],[90,'spi'],[60,'foc']]},
 {wind:12,target:'down',options:[[180,'foc'],[135,'spi'],[90,'foc'],[165,'spi']]},
 {wind:16,target:'up',options:[[60,'spi'],[50,'foc'],[30,'foc'],[90,'foc']]},
 {wind:10,target:'down',options:[[120,'spi'],[150,'foc'],[165,'spi'],[180,'spi']]},
 {wind:14,target:'up',options:[[42,'foc'],[75,'foc'],[135,'spi'],[60,'foc']]},
 {wind:8,target:'down',options:[[150,'spi'],[90,'foc'],[165,'foc'],[135,'spi']]},
 {wind:12,target:'up',options:[[45,'foc'],[80,'spi'],[75,'foc'],[90,'foc']]},
 {wind:16,target:'down',options:[[180,'spi'],[120,'foc'],[155,'spi'],[105,'spi']]}
];
const stages=[{from:0,wind:10},{from:25,wind:12},{from:70,wind:11},{from:115,wind:14},{from:165,wind:9},{from:210,wind:13},{from:280,wind:12},{from:335,wind:10}];
const norm=a=>((a+540)%360+360)%360-180;
const polar=(angle,wind,sail)=>root.Polaire.bsp(angle,wind,sail);
function calc(angle,wind,sail,target){
 if(!Number.isFinite(angle)||angle<0||angle>180||!Number.isFinite(wind)||wind<6||wind>18||!sails.includes(sail)||!['up','down'].includes(target))throw Error('Paramètres de simulation invalides');
 const speed=polar(angle,wind,sail),vmg=speed*Math.cos((angle-(target==='down'?180:0))*rad);
 return {speed,vmg};
}
function best(wind,target){
 let result={angle:0,sail:'foc',speed:0,vmg:0};
 for(let a=0;a<=180;a++)for(const sail of sails){const r=calc(a,wind,sail,target);if(r.vmg>result.vmg)result={...r,angle:a,sail};}
 return result;
}
function answers(i){const c=cases[i];return c.options.map(([angle,sail])=>({angle,sail,...calc(angle,c.wind,sail,c.target)}));}
function correct(i){return answers(i).reduce((best,r,k,a)=>r.vmg>a[best].vmg?k:best,0);}
function quizScore(a){return a.filter((v,i)=>v===correct(i)).length;}
function move(i,heading,sail,previous){
 if(!Number.isInteger(i)||i<0||i>=stages.length||!Number.isInteger(heading)||heading<-90||heading>90||heading%5!==0||!sails.includes(sail))throw Error('Action de jeu invalide');
 const {from,wind}=stages[i],angle=Math.abs(norm(heading-from)),speed=polar(angle,wind,sail);
 const factor=previous&&previous!==sail ? .85 : 1,distance=speed*factor/12; // five simulated minutes; switch cost is a game rule.
 return {angle,speed,factor,north:distance*Math.cos(heading*rad),east:distance*Math.sin(heading*rad)};
}
function trajectory(moves){
 let x=0,y=0;const points=[{x,y}];
 for(let i=0;i<moves.length;i++){const m=moves[i],r=move(i,m.heading,m.sail,moves[i-1]?.sail);x+=r.east;y+=r.north;points.push({x,y});}
 return {points,x,y,score:Math.max(0,Math.round((y-.35*Math.abs(x))*100)/100)};
}
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(v,ks)=>Object.keys(v).length===ks.length&&Object.keys(v).every(k=>ks.includes(k));
const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000;
const empty=()=>({schema:1,quiz:{answers:[],attempts:0,best:0},sprint:{moves:[],attempts:0,best:0}});
function validate(v){
 if(!plain(v)||!keys(v,['schema','quiz','sprint'])||v.schema!==1)throw Error('État Performance invalide');
 const q=v.quiz,s=v.sprint;
 if(!plain(q)||!keys(q,['answers','attempts','best'])||!Array.isArray(q.answers)||q.answers.length>cases.length||q.answers.some((n,i)=>!Number.isInteger(n)||n<0||n>=cases[i].options.length)||!count(q.attempts)||!count(q.best)||q.best>cases.length)throw Error('Défi polaire invalide');
 if(!plain(s)||!keys(s,['moves','attempts','best'])||!Array.isArray(s.moves)||s.moves.length>stages.length||s.moves.some(m=>!plain(m)||!keys(m,['heading','sail'])||!Number.isInteger(m.heading)||m.heading<-90||m.heading>90||m.heading%5!==0||!sails.includes(m.sail))||!count(s.attempts)||!Number.isFinite(s.best)||s.best<0||s.best>12)throw Error('Sprint invalide');
 return v;
}
root.CBPerformanceData={cases,stages,sails,calc,best,answers,correct,quizScore,move,trajectory,empty,validate};
})(globalThis);
