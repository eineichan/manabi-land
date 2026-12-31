'use strict';
// Share the park's active player, but keep the two games' scores independent.
const KarutaPark = (()=>{
 const prefix='hyakunin-isshu-v2:', shared='wakuwaku-park:', guest=prefix+'guest';
 const key=p=>p.id ? prefix+'utafuda:'+p.id : guest;
 const raw=k=>{try{return localStorage.getItem(k)}catch{return null}};
 function json(k){try{return JSON.parse(raw(k))}catch{return null}}
 function roster(k){
  const list=json(k+'players');
  if(!Array.isArray(list))return [];
  return list.filter(p=>p?.id&&p.name).map(p=>({id:String(p.id),name:String(p.name).slice(0,10)}));
 }
 const normalize=name=>name.replace(/\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const html=text=>String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function previous(p,people,old){
  if(!p.id)return null;
  const exact=old.find(a=>a.id===p.id);
  if(exact)return exact;
  const same=a=>normalize(a.name)===normalize(p.name);
  const hits=old.filter(same);
  if(normalize(p.name)&&people.filter(same).length===1&&hits.length===1&&!people.some(a=>a.id===hits[0].id))return hits[0];
  return null;
 }
 function open(){
  const old=roster(prefix),sharedPeople=roster(shared);
  const people=sharedPeople.length?sharedPeople:old;
  const players=people.map(p=>{
   const prior=previous(p,people,old);
   const past=prior&&json(prefix+'p:'+prior.id);
   const legacy=order.filter(n=>past?.cleared?.[n]||past?.learned?.[n]);
   return {...p,legacy,prior:prior?.id,muted:past?.sound===false};
  });
  if(!players.length||raw(guest))players.push({id:'',name:'ゲスト',legacy:[]});
  let num=players.findIndex(p=>p.id===raw(shared+'current'));
  if(num<0)num=players.findIndex(p=>p.prior===raw(prefix+'current'));
  return {players,num:Math.max(0,num)};
 }
 function select(p){if(p.id)localStorage.setItem(shared+'current',p.id)}
 function read(p){
  const data=json(key(p));
  const base=fresh();
  base.sound=!p.muted;
  const valid=n=>Number.isInteger(n)&&n>=1&&n<=100;
  if(!data||typeof data!=='object')return base;
  if(['usagi','kuma','neko'].includes(data.pet))base.pet=data.pet;
  if([.8,1,1.2].includes(data.speed))base.speed=data.speed;
  if(typeof data.sound==='boolean')base.sound=data.sound;
  const list=values=>Array.isArray(values)?[...new Set(values.filter(valid))]:[];
  base.picks=list(data.picks);
  const rotation=data.rotation;
  if(rotation && Number.isInteger(rotation.at) && rotation.at>0 && rotation.at<=ids.length){
   const deck=list(rotation.deck),last=list(rotation.last);
   if(deck.length===ids.length && last[0]===deck[rotation.at-1] && last.length<=12){
    base.rotation={deck,at:rotation.at,last};
   }
  }
  if(Array.isArray(data.log))base.log=data.log.filter(v=>valid(v?.n)&&[.8,1,1.2].includes(v.speed)&&valid(v.size)&&(v.ms===null||Number.isFinite(v.ms))).slice(-400);
  if(data.last&&typeof data.last.label==='string')base.last={day:data.last.day,label:data.last.label,cards:list(data.last.cards)};
  for(const n of ids){
   const record=data.scores?.[n];
   if(!record||!Array.isArray(record.days))continue;
   const s={days:record.days.filter(Number.isInteger)};
   for(const field of ['seen','look','position','listen','attempts','meaning','err','review','last','askDay']){
    if(Number.isSafeInteger(record[field])&&record[field]>=0)s[field]=record[field];
    else if(field!=='askDay')s[field]=0;
   }
   base.scores[n]=s;
  }
  return base;
 }
 function write(p,state){localStorage.setItem(key(p),JSON.stringify(state))}
 function available(){try{localStorage.getItem(guest);return true}catch{return false}}
 return {html,open,read,write,select,available};
})();

// The original recordings are 24 kHz MPEG-2 Layer III at 48 kbps, with
// 144-byte (24 ms) frames. Trim in the silent gap before the lower verse.
// A complete frame is 192 Base64 characters, so no decode or re-encode is needed.
function narration(n,part){
 const src=window.HYAKUNIN_AUDIO?.[n];
 if(!src)return '';
 if(part!=='kami')return src;
 const firstFrame=src.indexOf(',')+1;
 const frames=Math.ceil(poems[n].bounds[1]/.024);
 return src.slice(0,firstFrame+frames*192);
}
