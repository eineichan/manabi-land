'use strict';

// Keep a saved preference separate from the temporary selections in a round.
const medal = n => {
 const s = score(n);
 return s.days.length >= 2 ? 3 : s.listen ? 2 : s.seen || s.look || s.position || s.attempts ? 1 : 0;
};
const known = () => order.filter(n=>score(n).listen);
// Keep a short, familiar start for each card. Extend it if another card on
// this particular board starts the same way.
const signature = (n,list) => face(n).slice(0,Math.max(Math.min(3,anchor(n).length),mark(n,list).length));
const dueToday = () => seen().filter(n=>score(n).last<tickDay() && score(n).review<=tickDay())
 .sort((a,b)=>score(a).review-score(b).review || score(b).err-score(a).err);
const seasonalSteps=[2,4,6,8,12];
function suggestBoard(){
 const learned=known(), attempts=st.log.filter(e=>e.phase==='listen'&&!e.byText&&!e.model&&!e.solo);
 let count=2;
 for (const size of seasonalSteps.slice(1)){
  const recent=attempts.filter(e=>e.size>=count).slice(-Math.min(6,count+2));
  if(learned.length<size || recent.length<Math.min(6,count+2) ||
     recent.filter(e=>e.clean).length < Math.ceil(.8*recent.length))break;
  count=size;
 }
 return count;
}
function nextSet(){
 const size=suggestBoard(), eligible=known();
 let candidates=[...new Set([...dueToday(),...swap(eligible.filter(n=>score(n).err)),...swap(eligible)])];
 if(candidates.length<2)candidates=[...new Set([...candidates,...seen(),...first])];
 return candidates.slice(0,size);
}
function practiceSize(){
 const recent=st.log.filter(e=>e.auto&&!e.recap&&!e.byText&&[2,4,6].includes(e.size)).slice(-6);
 const size=recent.at(-1)?.size||2;
 const last=recent.slice(-3);
 if(size>2&&last.length===3&&last.every(e=>e.size===size)&&last.filter(e=>!e.found).length>=2)return size-2;
 // Locating a card using its printed start is a useful first step. For six
 // choices also require successful retrieval from the upper verse alone.
 if(size<6&&recent.length===6&&recent.every(e=>e.size===size)&&recent.filter(e=>e.found).length>=5
    &&(size===2||recent.filter(e=>e.clean).length>=3))return size+2;
 return size;
}
function reviewChoice(){
 if(!g.run?.adaptive||g.recap||!g.locked||!st.sound||g.byText)return null;
 const recent=st.log.filter(e=>e.auto&&!e.byText).slice(-30);
 if(recent.slice(-4).some(e=>e.recap)||g.run.taken-g.run.reviewAt<4)return null;
 const {deck,at}=g.run.rotation;
 const seen=new Set();
 let choice=null;
 for(const e of recent.reverse()){
  if(seen.has(e.n))continue;
  const spaced=seen.size>=4;
  seen.add(e.n);
  if(!spaced||e.clean||e.recap||g.board.includes(e.n)||e.n===deck[at]||!score(e.n).err)continue;
  if(e.wrong)return e;
  if(!choice)choice=e;
 }
 return choice;
}
function reviewOne(){
 const e=reviewChoice();
 if(!e)return;
 const run=g.run,{deck,at}=run.rotation;
 const excluded=[...g.board,deck[at],e.n];
 const others=swap(ids.filter(n=>!excluded.includes(n)));
 const cards=[e.n,...others.slice(0,g.count-1)];
 run.reviewBoard=cards;run.reviewAt=run.taken;
 begin('lesson',cards,cards.length,run,e);
}
// The deck is the order of the readings. A wrong tap, a hint or a replay
// must never add to it. The other cards on the mat are just choices.
function deal(run,count){
 const {pool}=run, size=pool.length, half=Math.floor(size/2);
 let {deck,at,last}=run.rotation;
 if(run.reviewBoard){
  last=last.concat(run.reviewBoard);
  run.reviewBoard=null;
 }
 if(at===deck.length){
  deck=swap(pool);at=0;
  // Keep the first pair clear of the previous board, even across a shuffle.
  for(const index of [0,half]){
   if(!last.includes(deck[index]))continue;
   const j=deck.findIndex((n,i)=>i>0&&!last.includes(n));
   if(j>0)[deck[index],deck[j]]=[deck[j],deck[index]];
  }
  if(deck[0]===last[0])[deck[0],deck[1]]=[deck[1],deck[0]];
 }
 const target=deck[at];
 let board;
 if(count===2 && size%2===0){
  // With 100 poems, the first 50 boards show every card exactly once.
  // In the second half change partners so the same pairs don't recur.
  const shift=Math.floor((half-1)/2);
  const other=at<half?at+half:(at-half+shift)%half;
  if(!last.includes(deck[other])||size<4)board=[target,deck[other]];
 }
 if(!board){
  const upcoming=deck[at+1];
  const others=swap(pool.filter(n=>n!==target));
  const rank=n=>Number(last.includes(n))+2*Number(n===upcoming);
  board=[target,...others.sort((a,b)=>rank(a)-rank(b)).slice(0,count-1)];
 }
 run.rotation={deck,at:at+1,last:board};
 return board;
}
function soundInputOpen(){
 if(g.phase!=='listen'||g.byText||!st.sound||voice.ended)return true;
 // Guard against taps on the recorded lead-in, without scoring children on speed.
 return voice.currentTime>=poems[g.n].bounds[0]+.07;
}
// Use the recording's position, not a wall clock. Playback may buffer, be
// paused, or be slowed down. Check again on a tap between media events.
function updateClue(ended=false){
 if(g.mode!=='lesson'||g.locked||!g.ready||g.byText)return;
 const at=voice.currentTime;
 if(!g.help&&(ended||at>=g.clueAt)){
  g.help=true;cue(g.n);accents();
 }
 if(ended&&!g.pointed){
  g.pointed=true;cue(g.n,'ここだよ');accents(true);
  $$('.board .fuda').find(el=>el.dataset.act==='take:'+g.n)?.classList.add('flash');
 }
}
function followReading(){
 const key=aKey;
 voice.ontimeupdate=()=>{if(key===aKey)updateClue()};
 voice.onended=()=>{if(key===aKey)updateClue(true)};
 updateClue();
}
function readyToRead(){
 g.ready=false;g.played=false;
 if(g.run){
  practiceFrame();
  board();
  if(!g.run.started){
   say(st.sound?'よんでも いい？':'ふだを みてね');
   act(btn('read',st.sound?'よんで！':'はじめる','sun first-read',st.sound?'volume':'play'));
  }else read();
  return;
 }
 const label=g.mode==='match'?'とりきり かるた':st.sound?'きいて とろう':'みて とろう';
 frame(label,g.step,g.seq.length,st.sound?'volume':'book');
 say(!g.step?'ふだを みてね':'つぎの ふだだよ');
 board();
 act(btn('read',st.sound?'よんで！':'もじで みる','sun',st.sound?'volume':'book')+btn('finish','ここまで','plain'));
}
function placeStart(){
 g.phase='position';g.ready=false;
 frame('ばしょあて',g.step,g.seq.length,'eye');
 say('どこに あるかな？','ふだの ばしょを おぼえてね',true);
 board();act(btn('cover','おぼえた！','sun','eye')+btn('finish','ここまで','plain'));
}
function placeCover(){
 if(g.phase!=='position'||g.locked||g.ready)return;
 const key=signature(g.n,g.board);
 say('「<span>'+key+'</span>」は どこ？','ふだを めくってみてね',key.length>2);
 $$('.board .fuda').forEach((b,i)=>{
  b.disabled=false;b.classList.add('covered');b.setAttribute('aria-label',(i+1)+'まいめを めくる');
 });
 g.ready=true;g.t0=performance.now();
 act(btn('peek','もういちど みる','','eye')+btn('finish','ここまで','plain'));
}
function placeTake(n,el){
 if(!g.ready||g.locked||g.phase!=='position'||!el.classList.contains('covered'))return;
 el.classList.remove('covered');el.setAttribute('aria-label',face(n));
 if(n!==g.n){
   g.wrong=true;g.help=true;
   say('ここは「'+signature(n,g.board)+'」','「'+signature(g.n,g.board)+'」も さがしてみよう',true);
   return;
 }
 g.locked=true;if(st.sound&&typeof playTakeSound==='function')playTakeSound();log();Garden.bounce();el.classList.add('win');
 $$('.board .fuda').forEach(b=>b.disabled=true);
 say(g.wrong||g.help?'みつけたね！':'そこだね！','「'+signature(n,g.board)+'」が あったね');
 act(btn('next',g.step+1===g.seq.length?'できた！':'つぎへ','main'));
}
function routeTask(){
 if(g.mode==='position') {placeStart();return true}
 if(g.mode==='paper'){paperTurn();return true}
 return false;
}
function similarMenu(){
 const list=[[15,50],[31,64],[11,76],[7,12],[1,79],[27,49],[42,75],[83,93],[1,15],[20,88],[26,56]];
 popup('similar','にている ふだ','<p>いっしょに ならべて、ちがう ところを みつけよう。</p><div class="vlist">'+
 list.map(([a,b],i)=>{
  let near=i<8;
  let words=[a,b].map(n=>near?poems[n].key:anchor(n));
  let cut=0;while(cut<words[0].length&&words[0][cut]===words[1][cut])cut++;
  let pair=words.map(word=>word.slice(0,cut)+'<span class="accent">'+word.slice(cut)+'</span>').join('　と　');
  return entry('pair:'+a+','+b,near?'volume':'eye',pair,near?'こえを ききわけよう':'ふだの もじを みくらべよう')
 }).join('')+'</div><div class="row">'+btn('menu','もどる')+'</div>')
}
function paperSetup(){
 const board=st.picks.length>=2?[...st.picks]:(st.last?.cards?.length>=2?st.last.cards.slice(0,12):first.slice(0,2));
 paperIds=board.slice(0,12);
 popup('paper','紙の札で遊ぶ','<p>次の'+paperIds.length+'枚を机の上に並べます。上の句を読み上げたら、お子さんが札を取るのを待ってから答えを開いてください。</p>'+
 '<div class="tip">'+paperIds.map(n=>n+'番「'+anchor(n)+'」').join('　')+'</div>'+
 (board.length>12?'<p>選んだ順に最初の12枚で遊びます。</p>':'')+
 '<div class="row">'+btn('paperBegin','読み手をはじめる','main','volume')+btn('print','札を印刷する')+'</div>'+
 '<p class="detail">印刷用の札はA4縦、倍率100％を想定しています。切ってお使いください。紙の札で取った結果は画面の成績に入りません。</p>'+
 '<div class="row">'+btn('pickPaper','使う札を選ぶ')+btn('parent','もどる')+'</div>');
}
let paperIds=[],returnPaper=false;
function printCards(){
 const box=$('#printout');
 box.innerHTML=paperIds.map((n,i)=>(i%9===0?'<div class="page">':'')+card(n,0,false,true)+((i+1)%9===0||i===paperIds.length-1?'</div>':'')).join('');
 dlg.close();window.print();paperSetup();
}
function paperTurn(){
 g.phase='paper';g.locked=false;frame('かみの かるた',g.step,g.seq.length,'volume');
 say(g.step?'つぎを よむよ':'ふだを ならべてね','とれたら こたえを みてね',true);
 $('#field').innerHTML='<div class="sheet summary"><h2>みみを すましてね</h2><p>みつけたら ふだを とろう。</p></div>';
 act(btn('paperRead','よんで！','sun','volume')+btn('paperEnd','おしまい','plain'));
}
function paperRead(){
 if(g.phase!=='paper'||g.locked)return;
 full(g.n,'kami');
 say('どの ふだかな？','かみの ふだを とってね');
 act(btn('paperRead','もういちど','','volume')+btn('paperAnswer','こたえ','main')+btn('paperEnd','おしまい','plain'));
}
function paperAnswer(){
 if(g.phase!=='paper'||g.locked)return;
 stop();g.locked=true;let p=poems[g.n];Garden.mood(p);
 say('「'+p.key+'」で「'+anchor(g.n)+'」','「'+p.upper[0]+'」の うた',true);
 $('#field').innerHTML='<div class="note"><div class="single">'+card(g.n,anchor(g.n).length,false,true)+'</div></div>';
 act(btn('full','ぜんぶ きく','','volume')+btn('next',g.step===g.seq.length-1?'おしまい':'つぎへ','main'));
}
function paperEnd(){
 stop();g.phase='paperEnd';g.locked=true;Garden.bounce();frame('かみの かるた',0,0,'flower');
 say('おつかれさま！','いっしょに あそんでくれて ありがとう',true);
 $('#field').innerHTML='<div class="sheet summary"><h2>きょうの ふだ</h2><div class="row">'+g.pool.map(n=>btn('detail:'+n,poems[n].key+' ・ '+anchor(n))).join('')+'</div></div>';
 act(btn('again','もういちど')+btn('fresh','がめんで あそぶ','main'));
}
function gardenPage(n=0){
 let start=Math.max(0,Math.min(9,n));
 let arr=order.slice(start*10,start*10+10),total=known().length;
 popup('garden','うたの にわ','<div class="garden-top"><strong>さいた はな　'+total+' / 100</strong><span>'+ (start+1)+' / 10 の にわ</span></div>'+
 '<canvas class="grove" role="img" aria-label="10この うたの はな"></canvas>'+
 '<p class="detail">であったら めが でるよ。こえだけで とれたら はな。ちがう ひにも とれたら きらきら。</p>'+
 '<div class="flowers">'+arr.map((k,i)=>{
  let stage=medal(k);
  return '<button class="plant state-'+stage+'" data-act="plant:'+k+'"><b>'+(i+1)+'</b> '+poems[k].upper[0]+'<small>'+['たね','ふたば','さいた！','きらきら'][stage]+'</small></button>'
 }).join('')+'</div><div class="row">'+(start?btn('grove:'+(start-1),'まえの にわ'):'')+(start<9?btn('grove:'+(start+1),'つぎの にわ'):'')+btn('gardenPlay:'+start,'ここで あそぶ','main')+'</div>');
 Orchard.paint($('.grove'),arr.map(medal),start%4);
 gardenIndex=start;
}
let gardenIndex=0;
function grow(n,before){
 const after=medal(n);
 if(after<2||after<=before)return;
 g.bloomed.push({n,stage:after});
}
function showGarden(counts){
 let target=g.bloomed.at(-1)?.n || counts[0] || 87;
 let page=Math.floor(order.indexOf(target)/10);
 let items=order.slice(10*page,10*page+10);
 let name=g.bloomed.length?(g.bloomed.some(e=>e.stage===3)?'おはなが かがやいたよ！':'おはなが さいたよ！'):'うたの にわ';
 let sheet=$('.summary');
 let open=document.createElement('button');open.className='garden-mini';open.dataset.act='grove:'+page;
 open.innerHTML='<canvas aria-hidden="true"></canvas><span>'+name+'　'+known().length+' / 100</span>';
 sheet.prepend(open);Orchard.paint(open.querySelector('canvas'),items.map(medal),page%4);
}
function friendPicker(){
 popup('friend','だれと あそぶ？','<p>すきな こを えらんでね。</p><div class="friends">'+[['usagi','うさぎ'],['neko','ねこ'],['kuma','くま']].map(([v,l])=>
 '<button data-act="pet:'+v+'" aria-pressed="'+(st.pet===v)+'"><canvas width="48" height="52" aria-hidden="true"></canvas>'+l+'</button>').join('')+'</div>');
 $$('.friends canvas').forEach(can=>Garden.portrait(can,can.parentNode.dataset.act.split(':')[1]));
}

