'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), dlg=$('#dialog'), voice=$('#voice');
const ids=Object.values(poems).map(p=>p.id);
const first=[87,18,57,22,70,81,77],order=[...first,...ids.filter(n=>!first.includes(n)).sort((a,b)=>poems[a].key.length-poems[b].key.length||a-b)];
const any=a=>a[Math.floor(Math.random()*a.length)];
const swap=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b};
const tickDay=()=>{const t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)};
const kana=s=>s.normalize('NFD').replace(/[\u3099\u309a]/g,'');
const face=n=>kana(poems[n].lower.join(''));
function mark(n,list=ids){let t=face(n);for(let i=1;i<=t.length;i++)if(!list.some(k=>k!==n&&face(k).startsWith(t.slice(0,i))))return t.slice(0,i);return t}
const anchor=n=>face(n).slice(0,Math.max(2,mark(n).length));
function fresh(){return {pet:'usagi',speed:1,sound:true,picks:[],scores:{},log:[],last:null}}
let user=KarutaPark.open(),local=KarutaPark.available();
const player=()=>user.players[user.num];
let st=KarutaPark.read(player()),g={},aKey=0,banner,readTimer,flowTimer;
function save(){
 try{KarutaPark.write(player(),st);local=true}catch{
  if(local)toast('きろくを ほぞん できなかったよ。');
  local=false;
 }
}
function switchPlayer(n){
 if(n===user.num||!user.players[n])return;
 stopTakeSound();user.num=n;
 try{KarutaPark.select(player())}catch{local=false}
 st=KarutaPark.read(player());
 begin();parent()
}
addEventListener('pagehide',stop);
addEventListener('pageshow',event=>{
 if(event.persisted){
  user=KarutaPark.open();st=KarutaPark.read(player());begin()
 }
});
const score=n=>st.scores[n]||{seen:0,look:0,listen:0,attempts:0,days:[],meaning:0,err:0,review:0};
function learn(n){let s=score(n);s.seen++;s.last=tickDay();st.scores[n]=s;save()}
const icons={
 flower:['....rrr....','...rooor...','...rooorr..','.rrooooorr.','rooooyoooor','roooyyyooor','.roooyooor.','..rooooor..','.rooorooor.','.roor.roor.','..rr...rr..'],
 game:['..kkkkkkkk...','..kggggggk...','..kgwwwwgkkk.','..kgwkwkgkak.','..kgwwwwgkak.','..kgwkkwgkak.','..kgwwwwgkak.','..kgwkwkgkak.','..kgwwwwgkak.','..kggggggkak.','..kkkkkkkkak.','.....kkkkkkk.'],
 book:['.............','.kkkk...kkkk.','kwwwwkkkwwwwk','kwwwawkwawwwk','kwaaaakwaaawk','kwwwwwkwwwwwk','kwaaawkwaaawk','kwwwwwkwwwwwk','kwwwwwkwwwwwk','kkkkkwkwkkkkk','kggggkkkggggk','.kkkkkkkkkkk.'],
 house:['......k......','.....krk..kk.','....kork..kk.','...koorokkak.','..koooorooak.','.koooooooork.','koorrkkkrrokk','kkwwwwwwwwwkk','..kwwwwyywk..','..kwkkwyywk..','..kwkawwwwk..','..kkkakkkkk..'],
 volume:['......k......','.....kk...k..','....kak....k.','...kggk..k..k','.kkgggk...k.k','.kggggk...k.k','.kggggk...k.k','.kkgggk...k.k','...kggk..k..k','....kak....k.','.....kk...k..','......k......'],
 off:['......k......','.....kk......','....kak......','...kggk......','.kkgggk.r...r','.kggggk..r.r.','.kggggk...r..','.kkgggk..r.r.','...kggk.r...r','....kak......','.....kk......','......k......'],
 bulb:['....kkkk....','...kyyyyk...','..kywwyyyk..','.kywyyyyyyk.','.kywyyyyyyk.','.kyyyyyyyyk.','..kyyyyyyk..','...kyyyyk...','...kkkkkk...','...kwwwwk...','...kkkkkk...','....kkkk....'],
 eye:['....kkkkk....','..kkwwwwwkk..','.kwwkkgkkwwk.','kwwkgwwkgkwwk','kwwkgwkkgkwwk','kwwkgggggkwwk','.kwwkkkkkwwk.','..kkwwwwwkk..','....kkkkk....'],
 heart:['.kkk...kkk.','krrrk.krrrk','krwrrkrrrrk','krwrrrrrrrk','krrrrrrrrrk','.krrrrrrrk.','..krrrrrk..','...krrrk...','....krk....','.....k.....'],
 play:['..g.......','..gg......','..gggg....','..gggggg..','..ggggggg.','..gggggg..','..gggg....','..gg......','..g.......']
};
function pixel(name){let data=icons[name],cols={r:'#b63d2a',o:'#ee653d',k:'#48352b',y:'#ffc83e',g:'#40836b',a:'#c29561',w:'#fff8df'};return '<svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 '+data[0].length+' '+data.length+'">'+data.map((row,y)=>[...row].map((v,x)=>v==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+cols[v]+'"/>').join('')).join('')+'</svg>'}
$$('[data-icon]').forEach(el=>el.innerHTML=pixel(el.dataset.icon));
const ico=n=>'<i>'+pixel(n)+'</i>';
const btn=(a,title,style='',icon='',disabled=false)=>'<button'+(disabled?' disabled':'')+' class="btn '+style+'" data-act="'+a+'">'+(icon?ico(icon):'')+title+'</button>';
const opts=(name,items,active)=>'<div class="row">'+items.map(([v,l])=>'<button class="choice '+(active==v?'sel':'')+'" aria-pressed="'+(active==v)+'" data-act="'+name+':'+v+'">'+l+'</button>').join('')+'</div>';
function toast(s){let b=$('#notice');clearTimeout(banner);b.textContent=s;b.hidden=false;banner=setTimeout(()=>b.hidden=true,3000)}
// Keep the card tap independent of stop(), which also runs when the poem starts.
// Use a separate Web Audio channel on touch devices. The small WAV is also
// preloaded as an audio element for first taps and browsers without Web Audio.
const takeSound=$('#take-sound');
let tapContext,tapBuffer,tapSource,tapLoading=false;
function primeTakeSound(){
 if(!st.sound)return;
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine||!window.fetch)return;
 try{
  if(!tapContext)tapContext=new AudioEngine({latencyHint:'interactive'});
  if(tapContext.state!=='running')tapContext.resume().catch(()=>{});
  if(tapBuffer||tapLoading)return;
  tapLoading=true;
  fetch(takeSound.src).then(r=>r.arrayBuffer()).then(bytes=>tapContext.decodeAudioData(bytes))
    .then(buffer=>{tapBuffer=buffer}).catch(()=>{}).finally(()=>{tapLoading=false});
 }catch{tapLoading=false}
}
function stopTakeSound(){
 if(tapSource){try{tapSource.stop()}catch{}tapSource=null}
 takeSound.pause()
}
function playTakeSound(){
 stopTakeSound();
 try{
  if(tapBuffer&&tapContext.state==='running'){
   tapSource=tapContext.createBufferSource();tapSource.buffer=tapBuffer;
   tapSource.connect(tapContext.destination);tapSource.start();return
  }
 }catch{}
 try{takeSound.currentTime=0;takeSound.play()?.catch(()=>{})}catch{}
}
addEventListener('pointerdown',primeTakeSound,{passive:true});
addEventListener('pointerup',primeTakeSound,{passive:true});
addEventListener('keydown',primeTakeSound);
addEventListener('pagehide',stopTakeSound);
function soundIcon(){$('#volume').innerHTML=ico(st.sound?'volume':'off');$('#volume').setAttribute('aria-label',st.sound?'おとを けす':'おとを だす')}
function stop(){aKey++;clearTimeout(flowTimer);voice.onplaying=voice.onended=voice.onerror=null;voice.pause();clearTimeout(readTimer)}
function speak(n,part='voice',start,fail){
 stop();let key=aKey,bad=()=>{if(key!==aKey)return;stop();if(fail)fail();else toast('こえが でなかったよ。もういちど おしてね。')};
 if(!st.sound){if(fail)fail();return}
 const src=narration(n,part);
 if(!src){
  const pack=$('#recordings');
  if(!pack||document.readyState==='complete'){bad();return}
  toast('こえを じゅんび しているよ。');
  pack.addEventListener('load',()=>{
   if(key!==aKey)return;
   $('#notice').hidden=true;
   if(narration(n,part))speak(n,part,start,fail);else bad()
  },{once:true});
  pack.addEventListener('error',bad,{once:true});
  readTimer=setTimeout(bad,8000);
  return
 }
 voice.src=src;voice.playbackRate=st.speed;voice.onerror=bad;
 readTimer=setTimeout(()=>{if(key===aKey&&voice.readyState<2)bad()},6500);
 voice.onplaying=()=>{if(key!==aKey)return;clearTimeout(readTimer);if(start)start();voice.onplaying=null};
 try{voice.play()?.catch(bad)}catch{bad()}
}
function say(top,sub='',sm=false){$('#say').innerHTML='<h1 class="'+(sm?'long':'')+'">'+top+'</h1><p>'+sub+'</p>'}
function frame(title,idx=0,total=0,icon='flower'){
 $('#steps').innerHTML='<span>'+ico(icon)+title+'</span>'+(total?'<span aria-label="'+(idx+1)+'もんめ">'+(total<=6?Array.from({length:total},(_,i)=>'<i class="pip '+(i===idx?'cur':i<idx?'done':'')+'"></i>').join(''):(idx+1)+' / '+total)+'</span>':'');
 $('#field').innerHTML='';$('#actions').innerHTML='';
}
function act(s){$('#actions').innerHTML=s}
// No deadline on a child's turn. Only the gap between readings is timed.
function schedule(delay,fn){
 const key=aKey,round=g;
 clearTimeout(flowTimer);
 flowTimer=setTimeout(()=>{
  if(key===aKey&&round===g&&!dlg.open&&!document.hidden)fn();
 },delay);
}
function advance(){if(g.locked){g.step++;next()}}
function practiceFrame(){
 const label=g.run.taken?'とれた　'+g.run.taken+'まい':'';
 $('#steps').innerHTML=label?'<span class="caught">'+label+'</span>':'';
}
function practiceControls(active){
 act(btn('read','もういちど','',st.sound?'volume':'eye',!active)+btn('hint','ヒント','','bulb',!active)+btn('pause','やすむ','plain'));
}
function pausePractice(){
 if(!g.run)return;
 popup('pause','ひとやすみ','<div class="row">'+btn('close','つづける','main')+btn('again','おなじ ふだで')+btn('fresh','ふだを かえる')+'</div>'+
  '<div class="row">'+btn('menu','れんしゅうを えらぶ','plain')+'<a class="btn plain" href="./index.html">ホーム</a></div>');
}
function cue(n,sub=''){
 const start=signature(n,g.board),sound=poems[n].key;
 say('<span>'+sound+'</span> → <span>'+start+'</span>',sub,sound.length+start.length>5);
}
function accents(correct=false){
 $$('.board .fuda').forEach(el=>{
  const n=Number(el.dataset.act.split(':')[1]);
  const count=correct&&n!==g.n?0:signature(n,g.board).length;
  el.querySelectorAll('.paper i b').forEach((b,i)=>b.classList.toggle('focus',i<count));
 });
}
function card(n,accent=0,dim=false,locked=false){
 let s=face(n),cols=[s.slice(0,5),s.slice(5,10),s.slice(10)];
 return '<button data-act="take:'+n+'" aria-label="'+s+'" class="fuda '+(dim?'dim':'')+'" '+(locked?'disabled':'')+'><span class="paper">'+cols.map((v,j)=>'<i class="'+(v.length>5?'six':'')+'">'+[...v].map((k,t)=>'<b class="'+(j*5+t<accent?'focus':'')+'">'+k+'</b>').join('')+'</i>').join('')+'</span></button>'
}
function layout(){
 let board=$('.board');if(!board)return;
 let n=g.board.length, W=$('#field').clientWidth,H=innerHeight-$('#mat').getBoundingClientRect().top-window.scrollY;
 let low=innerHeight<=630&&innerWidth>innerHeight,available=H-(low?125:Math.min(250,Math.max(174,innerHeight*.244)));
 if(g.run&&typeof getComputedStyle==='function'){
  const mat=getComputedStyle($('#mat')),steps=$('#steps').offsetHeight;
  const chrome=parseFloat(mat.paddingTop)+parseFloat(mat.paddingBottom)+steps+
   parseFloat(mat.rowGap)*(steps?2:1)+$('#actions').offsetHeight;
  available=H-chrome-7;
 }
 let gap=n<=2?Math.max(18,Math.min(W*.064,76)):n<6?16:10,gy=n>4?16:22;
 let best=0,cols=2;
 for(let k=2;k<=n;k++){let rows=Math.ceil(n/k);if(n%k!==0)continue;
 let m=Math.min((W-(k-1)*gap)/k,(Math.max(130,available)-(rows-1)*gy)*.706/rows,g.run?298:255);
 if(m>best){best=m;cols=k}}
 if(!g.run&&innerWidth<590&&n===4){cols=2;best=Math.min((W-gap)/2,Math.max(109,(available-gy)*.353))}
 if(!g.run&&innerWidth<570&&n>=6){cols=n===8?4:3;best=Math.min((W-(cols-1)*gap)/cols,Math.max(82,(available-gy*(n/cols-1))*.706*cols/n))}
 best=Math.min((W-(cols-1)*gap)/cols,Math.max(g.run?44:n>4?66:88,best));
 for(let [k,v] of Object.entries({cols:cols,wide:Math.floor(best)+'px',gap:gap+'px',rowgap:gy+'px'}))board.style.setProperty('--'+k,v)
}
addEventListener('resize',layout);
function board(){
 let hl=g.phase==='look'&&g.help?mark(g.n,g.board).length:0;
 $('#field').innerHTML='<div class="board">'+g.board.map(n=>g.removed.includes(n)?'<div class="empty-slot" aria-hidden="true"></div>':card(n,hl,false,!g.ready)).join('')+'</div>';layout();
}
function waka(n,show=true,k=false){
 let p=poems[n],up=p.upper.slice(),low=p.lower.slice();
 if(k){up=p.kanji[1].split(' ');low=p.kanji[2].split(' ')}
 let left=p.key.length;
 let lines=up.map(v=>{let cut=k?0:Math.min(left,v.length);left-=cut;return '<span><b class="accent">'+v.slice(0,cut)+'</b>'+v.slice(cut)+'</span>'}).join('');
 return '<div class="waka">'+lines+'<br>'+(show?low.map(v=>'<span>'+v+'</span>').join(''):'<span>　　　＊　＊　＊</span>')+'</div>'
}
const seen=()=>order.filter(n=>score(n).seen||score(n).attempts);
function plan(skip=[]){
 const unused=n=>!score(n).seen&&!score(n).attempts;
 // Inside a priority group every poem has a chance to open the session.
 const fresh=[...new Set([...swap(st.picks),...swap(player().legacy),...swap(ids)])].filter(unused);
 const previous=st.last?.cards||[];
 const pool=[...fresh,...swap(ids.filter(n=>!unused(n))).sort((a,b)=>
   Number(previous.includes(a))-Number(previous.includes(b))||
   score(a).seen-score(b).seen||score(b).err-score(a).err)];
 const options=skip.length?pool.filter(n=>!skip.includes(n)):pool;
 const one=options[0],candidates=options.slice(1,Math.max(2,fresh.filter(n=>!skip.includes(n)).length));
 // Prefer different first characters when the two have not been selected explicitly.
 const two=st.picks.includes(options[1])||player().legacy.includes(options[1])?options[1]:
  candidates.find(n=>face(n)[0]!==face(one)[0])||options[1];
 return [one,two];
}
function newRun(started=false,taken=0){return {started,taken,sets:0}}
function train(pool,count=pool.length,model=false){
 const run={...newRun(true),fixed:pool};
 begin(model?'lesson':'listen',pool,count,run);
}
function begin(mode='auto',pool=null,count=2,run=null){
 if(mode==='auto'){
  run=run||newRun();
  ({pool,mode,count}=automatic(run));
 }
 stop();if(dlg.open)dlg.close();
 let list=Array.from(new Set(pool));
 if(list.length<count)list.push(...swap(order.filter(n=>!list.includes(n))).slice(0,count-list.length));
 let b=mode==='lesson'?list.slice(0,2):swap(list).slice(0,count);
 const takeAll=mode==='match'||mode==='paper';
 // A card may be read twice. Hearing one card does not give away the next one.
 let seq;
 if(mode==='lesson')seq=[...swap(b),...swap([...b,any(b)])];
 else if(b.length===2&&(mode==='recall'||run))seq=swap([...b,any(b)]);
 else if(mode==='recall')seq=swap(b).slice(0,3);
 else seq=swap(b).slice(0,takeAll?b.length:Math.min(6,b.length));
 g={mode,run,source:[...pool],seq,board:swap(b),step:0,events:[],n:seq[0],again:[],removed:[],bloomed:[],pool:b,count:b.length};
 Garden.set(st.pet);soundIcon();window.scrollTo(0,0);next();
}
function continuePractice(){
 const run=g.run;
 if(g.mode==='lesson')run.sets++;
 const cards=[...new Set(g.events.map(e=>e.n))];
 st.last={label:praise(g.events),day:tickDay(),cards};save();
 if(run.fixed)return nextChoice();
 begin('auto',null,2,run);
}
function nextChoice(){
 const deck=g.run.fixed;
 const other=swap(deck.filter(n=>!g.board.includes(n)));
 const pool=other.concat(swap(g.board)).slice(0,g.count);
 begin(g.mode==='lesson'&&deck.length>2?'lesson':'listen',pool,g.count,g.run);
}
function next(){
 if(g.step===0){
  $('#mat').dataset.listening=String(!!g.run);
  $('#actions').innerHTML='';
 }
 stop();if(!g.run||!g.step)Garden.mood(null);Object.assign(g,{help:false,wrong:false,repeat:false,ready:false,played:false,t0:0,locked:false,byText:false});
 if(g.step>=g.seq.length){
  if(g.mode==='paper')return paperEnd();
  if(g.run)return continuePractice();
  return summary()
 }
 g.n=g.seq[g.step];let n=g.n;
 if(routeTask())return;
 if(g.mode==='look'){
 g.phase='look';
 let key=mark(n,g.board);
 say('「<span>'+key+'</span>」は '+(g.board.length>2?'どこ':'どっち')+'？',key.length>5?'つぎの ぎょうまで みてね':'ふだの みぎうえを みてね',key.length>2);
 frame('もじさがし',g.step,g.seq.length,'eye');g.ready=true;board();
 act(btn('hint','ヒント','','bulb')+btn('finish','ここまで','plain'));
 g.t0=performance.now();return
 }
 g.phase='listen';
 g.model=g.mode==='lesson'&&g.step<2;
 if(g.mode==='lesson'&&g.step===2)g.board.reverse();
 readyToRead()
}
function read(){
 if(g.locked||g.phase!=='listen')return;
 if(g.run)g.run.started=true;
 if(g.played)g.repeat=true;
 let n=g.n,p=poems[n];g.played=true;g.ready=false;g.t0=0;
 $$('.board .fuda').forEach(b=>b.disabled=true);
 function enable(text){
  if(g.n!==n||g.phase!=='listen')return;
  g.ready=true;g.byText=g.byText||text;
  g.t0=performance.now()+(text?0:(p.bounds[0]-.022)*1000/st.speed);
  $$('.board .fuda').forEach(b=>b.disabled=false);
  if(g.run)practiceFrame();
  if(g.model||g.help){
   g.help=true;cue(n,'この ふだは どこ？');accents();
  }else if(text)say('「<span>'+p.key+'</span>」',st.sound?'こえが でないよ':'どの ふだかな？',p.key.length>3);
  else say(g.count===2?'どっち？':'どれかな？');
  if(g.run)practiceControls(true);
  else act(btn('read','もういちど','',st.sound?'volume':'book')+btn('hint','ヒント','','bulb'));
 }
 say(st.sound?'きいてね':'みてね');
 if(g.run)practiceControls(false);else act(btn('read','もういちど','','volume'));
 speak(n,'kami',()=>enable(false),()=>enable(true))
}
function hint(){
 if(!g.ready||g.locked||!['look','listen'].includes(g.phase))return;
 const more=g.help,key=mark(g.n,g.board);g.help=true;
 if(g.phase==='listen'){
  cue(g.n,more?'ここだよ':'みぎうえを みてね');accents();
 }else say('「<span>'+key+'</span>」を さがして','',key.length>2);
 $$('.board .fuda').forEach(el=>{
  const n=Number(el.dataset.act.split(':')[1]);
  if(g.phase==='look')el.querySelectorAll('.paper i b').forEach((b,i)=>b.classList.toggle('focus',i<key.length));
  if(more&&n===g.n)el.classList.add('flash');
 });
}
function log(){
 const n=g.n,s=score(n),phase=g.phase,day=tickDay(),elapsed=performance.now()-g.t0;
 const before=medal(n);
 const activeSize=g.count-g.removed.length;
 const solo=phase==='listen'&&activeSize===1;
 const clean=!g.model&&!g.help&&!g.wrong&&!g.repeat&&!g.byText&&!solo&&elapsed>=0;
 const ms=clean&&elapsed<30000?Math.round(elapsed):null;
 if(phase==='look'&&clean)s.look++;
 if(phase==='position'&&clean)s.position=(s.position||0)+1;
 if(phase==='listen'&&!g.model&&!solo&&!g.byText){
  s.attempts++;s.last=day;
  if(clean){
   s.listen++;s.err=0;
   if(!s.days.includes(day))s.days.push(day);
   s.review=day+[1,1,3,7,14][Math.min(4,s.days.length)];
  }else{s.err++;s.review=day}
 }
 st.scores[n]=s;
 let e={n,phase,clean,model:!!g.model,ms,day,size:activeSize,help:g.help,wrong:g.wrong,byText:g.byText,solo,speed:st.speed};
 st.log=[...st.log.slice(-399),e];g.events.push(e);grow(n,before);save();
}
function take(n,el){
 if(g.phase==='position')return placeTake(n,el);
 if(!g.ready||g.locked||!['look','listen'].includes(g.phase))return;
 if(!soundInputOpen()){g.repeat=true;return}
 if(n!==g.n){g.wrong=true;hint();return}
 g.locked=true;stop();if(st.sound)playTakeSound();log();Garden.bounce();el.classList.add('win');
 let was=g.phase;
 $$('.board .fuda').forEach(b=>b.disabled=true);
 if(was==='listen'){
  learn(n);
  if(g.mode==='match')g.removed.push(n);
  else if(!g.model&&(!g.byText||g.run)&&(g.wrong||g.help||g.repeat)&&!g.again.includes(n)){
   if(g.run&&g.seq.at(-1)===n)g.seq.push(any(g.board.filter(other=>other!==n)));
   g.seq.push(n);g.again.push(n);
  }
  if(g.run){
   g.run.taken++;practiceFrame();accents(true);cue(n,'とれた！');
   practiceControls(false);schedule(730,advance);return
  }
  Garden.mood(poems[n]);cue(n,'とれた！');
 }else say('とれた！','「'+mark(n,g.board)+'」だね');
 act((was==='listen'?btn('full','うたを きく','','volume'):'')+btn('next',g.step+1===g.seq.length?'できた！':'つぎへ','main'))
}
function praise(events){
 const e=events.filter(a=>a.clean).reverse(),a=e.find(v=>v.phase==='listen'),f=e.find(v=>v.phase==='look');
 if(a)return '「'+poems[a.n].key+'」を きいて、「'+anchor(a.n)+'」を じぶんで とれたね。';
 let place=e.find(v=>v.phase==='position');
 if(place)return '「'+anchor(place.n)+'」の ばしょを おぼえていたね。';
 if(f)return '「'+face(f.n)[0]+'」の ふだを じぶんで みつけたね。';
 if(events.length)return 'じっくり さがして、ふだを みつけたね。';return 'いっしょに ふだを ならべよう。'
}
function summary(){
 stop();g.phase='summary';g.locked=true;let counts=[...new Set(g.events.map(v=>v.n))];
 let label=praise(g.events);if(counts.length){st.last={label,day:tickDay(),cards:counts};save()}
 Garden.bounce();
 if(!counts.length){
  say('また あそぼうね','すきな ときに はじめよう');
  frame('ひとやすみ',0,0,'heart');
  $('#field').innerHTML='<div class="sheet summary"><h2>ちょっと ひとやすみ</h2></div>';
  act(btn('again','もういちど','main')+btn('menu','れんしゅう'));return
 }
 let size=suggestBoard();
 say(g.mode==='match'&&g.removed.length===g.count?'ぜんぶ とれたね！':'ありがとう！','いっしょに みつけたね');
 frame('きょうの おけいこ',0,0,'heart');
 $('#field').innerHTML='<div class="sheet summary"><h2>'+label+'</h2><div class="row badges">'+counts.slice(0,4).map(n=>btn('detail:'+n,poems[n].key+' ・ '+anchor(n))).join('')+'</div></div>';
 showGarden(counts);
 let chosen=g.mode==='look'||g.mode==='position'?btn('sameSound','この ふだを きく','main','volume'):
   size>2?btn('challenge',size+'まいで あそぶ','main','game'):btn('fresh','つぎの 2まい','main');
 act(btn('again','もういちど')+chosen+(size>2&&!['look','position'].includes(g.mode)?btn('fresh','おまかせ 2まい'):'')+btn('rest','おやすみ','plain'))
}

let modal='',backPage='',find='',filter='all',sel=0,hideLow=false,useK=false;
let cfg={type:'listen',range:'one',count:4};
function popup(key,title,html){
 stop();if(g.phase==='listen'&&g.played&&!g.locked)g.repeat=true;
 if(g.phase==='look'&&!g.locked)g.t0=-999999;
 modal=key;
 dlg.innerHTML='<div class="bar"><h2 id="dialog-title">'+title+'</h2><button class="close" data-act="close" aria-label="とじる">×</button></div><div class="inner">'+html+'</div>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function close(){
 stop();dlg.close();modal='';
 if(g.run){
  if(g.locked)schedule(550,advance);
  else readyToRead();
  return;
 }
 if(g.phase==='listen'&&g.played&&!g.locked){
  g.ready=false;g.played=false;g.repeat=true;$$('.board .fuda').forEach(b=>b.disabled=true);
  say('もういちど きいてね');act(btn('read',st.sound?'よんで！':'もじで みる','sun','volume'));
 }
}
const entry=(k,ic,t,l)=>'<button data-act="'+k+'" class="item">'+ico(ic)+'<b>'+t+'<small>'+l+'</small></b></button>';
function menu(){
 popup('menu','ふだを えらぶ','<div class="vlist">'+
 entry('auto','volume','おまかせ','2まいから。はじめは ヒントつき')+
 entry('setup:listen','game','こえだけで とる','ふだの かずを えらべるよ')+
 '</div><div class="row">'+btn('close','つづける','main')+btn('book','うたずかん','','book')+'</div>'+
 '<details class="extra"><summary>ほかの れんしゅう</summary><div class="vlist">'+
 entry('setup:look','eye','もじさがし','おなじ もじを みつけよう')+
 entry('setup:position','game','ばしょあて','ふだを ふせて とろう')+
 entry('setup:match','game','とりきり かるた','とった ふだが きえるよ')+
 entry('similar','book','にている ふだ','こえを ききわけよう')+
 entry('grove:0','flower','うたの にわ','おぼえた うたを みよう')+
 entry('friend','heart','よみてを かえる','うさぎ・ねこ・くま')+
 '</div></details>')
}
function source(){
 return {suggest:nextSet(),one:first,all:ids,prior:player().legacy,pick:st.picks,review:seen().filter(n=>score(n).err||score(n).review<=tickDay()),seen:seen()}[cfg.range]||first
}
function setup(){
 let pool=source(),counts=[2,4,6,8,12].filter(x=>x<=pool.length);
 if(!counts.includes(cfg.count))cfg.count=counts.at(-1)||2;
 const titles={look:'もじさがし',position:'ばしょあて',match:'とりきり かるた',listen:'こえだけで とる'};
 const info={look:'みほんと おなじ もじを さがしてね。',position:'ばしょを おぼえたら、うらがえして あてよう。',match:'とった ふだは きえるよ。さいごの 1まいまで とってみよう。',listen:'とると つぎの うたを よむよ。'};
 const ranges=[['all','100しゅ ぜんぶ'],['suggest','おすすめ'],['one','1もじで わかる 7まい'],['seen','であった ふだ'],['pick','えらんだ ふだ'],...(player().legacy.length>=2?[['prior','まえの かるたの ふだ']]:[]),['review','おさらい']];
 const scope=ranges.find(([key])=>key===cfg.range)?.[1]||'どの ふだに する？';
 popup('setup',titles[cfg.type],'<p>'+info[cfg.type]+'</p>'+
 '<details'+(pool.length<2?' open':'')+'><summary>ふだ　'+scope+'</summary>'+opts('range',ranges,cfg.range)+'</details>'+
 (cfg.range==='pick'?btn('picker','ふだを えらぶ（'+st.picks.length+'）','', 'book'):'')+
 (pool.length<2?'<div class="tip">ふだが 2まい そろったら あそべるよ。</div>':'<h3>ならべる まいすう</h3>'+opts('amount',counts.map(n=>[n,n+'まい']),cfg.count)+(['match','listen'].includes(cfg.type)?'':'<p class="detail">1かいに 6もんまで。</p>'))+
 '<div class="row">'+btn('menu','もどる')+(pool.length>=2?btn('go','はじめる','main'):'')+(cfg.range==='pick'&&pool.length>=2?btn('pickedLesson','2まいで ヒントつき','sun'):'')+'</div>')
}
function book(picker=false){
 let total=ids.filter(n=>score(n).listen).length;
 popup(picker?'picker':'book',picker?'れんしゅうする ふだ':'うたずかん','<p>'+(picker?'2まい いじょう えらんでね。':'こえを きいて とれた ふだ　<b>'+total+' / 100</b>')+'</p>'+
 '<input id="find" type="search" autocomplete="off" aria-label="うたを さがす" placeholder="うた・さくしゃ・ばんごう で さがす">'+
 opts('filter',[['all','ぜんぶ'],['one','1もじ'],['seen','であった'],['pick','えらんだ']],filter)+
 '<div class="row">'+(picker?btn('setupBack','きめた（'+st.picks.length+'）','main'):btn('picker','ふだを えらんで れんしゅう','main')+btn('grove:0','うたの にわ','','flower'))+'</div><div class="list" id="entries"></div>'+
 (picker?'<div class="row">'+btn('setupBack','この ふだで あそぶ','main')+'</div>':''));
 $('#find').value=find;$('#find').oninput=e=>{find=e.target.value;renderList()};renderList()
}
function renderList(){
 let picker=modal==='picker';
 let a=filter==='one'?first:filter==='pick'?st.picks:filter==='seen'?seen():ids;
 let q=find.trim().normalize('NFKC').replace(/\s/g,'');
 let items=a.filter(n=>{let p=poems[n];return !q||(/^\d+$/.test(q)?Number(q)===n:[p.upper.join(''),p.lower.join(''),face(n),p.key,p.read.join(''),p.poet,...p.kanji].some(s=>s.replace(/\s/g,'').includes(q)))});
 $('#entries').innerHTML=items.map(n=>{
 let p=poems[n],is=picker?st.picks.includes(n):score(n).listen>0;
 return '<button class="'+(is?'collected':'')+'" data-act="'+(picker?'choose:':'detail:')+n+'"><em>'+n+'ばん</em>'+p.upper[0]+(is?' ✓':'')+'<span class="detail">'+p.key+' ・ '+anchor(n)+'</span></button>'
 }).join('')||'<div>ふだが ないよ。</div>';
 if(picker)$('[data-act="setupBack"]').textContent='きめた（'+st.picks.length+'）'
}
function detail(n){
 sel=n;let p=poems[n],has=st.picks.includes(n);
 popup('detail',n+'ばん　'+p.poet,'<div class="poem"><img alt="'+p.kanji[0]+'の よみふだ" src="./karuta/images/'+('00'+n).slice(-3)+'.jpg"><div>'+waka(n,!hideLow,useK)+'</div></div>'+
 '<div class="row">'+btn('dplay',hideLow?'うえのくを きく':'ぜんぶ きく','main','volume')+btn('flip',hideLow?'こたえを みる':'したを かくす')+btn('letters',useK?'かな':'かんじ')+'</div>'+
 (hideLow?'':'<div class="tip">きまりじ「'+p.key+'」　ふだの あたま「'+anchor(n)+'」</div><details><summary>うたの いみ</summary><p>'+p.q[0]+'</p></details>')+
 '<div class="row">'+btn('single','この ふだで あそぶ','sun')+btn('pickOne',has?'えらんだ ふだから はずす':'れんしゅうに くわえる')+'</div>'+
 '<div class="row">'+btn('previous','まえの うた')+btn('following','つぎの うた')+(backPage==='garden'?btn('grove:'+gardenIndex,'にわへ','plain'):btn('bookBack','ずかんへ','plain'))+'</div>')
}
function togglePick(n){st.picks=st.picks.includes(n)?st.picks.filter(v=>v!==n):[...st.picks,n];save()}
function median(a){a.sort((a,b)=>a-b);let l=a.length;return l?(a[(l-1)>>1]+a[l>>1])/2000:null}
function parent(){
 const logged=st.log,counts=ids.map(n=>score(n)),win=counts.filter(a=>a.listen>0).length,twice=counts.filter(a=>a.days.length>=2).length;
 const recent=logged.filter(a=>a.day===tickDay());
 const metric=(phase,label)=>{
 let all=recent.filter(a=>a.phase===phase&&!a.model&&!a.solo&&!a.byText),clean=all.filter(a=>a.clean);
 let timing=phase==='listen'&&[...clean].reverse().find(v=>v.ms!==null);
 let samples=timing?clean.filter(a=>a.ms!==null&&a.size===timing.size&&a.speed===timing.speed).map(a=>a.ms):[];
 return '<p>'+label+'　'+(all.length?'<b>'+clean.length+' / '+all.length+' 回</b>':'まだ記録なし')+(samples.length>=3?'<span class="detail">音声開始からの中央値 '+median(samples).toFixed(1)+'秒（'+timing.size+'枚・'+timing.speed+'倍速、'+samples.length+'問）</span>':'')+'</p>'
 };
 let latest=recent.length?praise(recent):'まずは、上の句を聞きながら札の右上を一緒に探してみましょう。';
 let m=st.picks[0]||st.last?.cards?.[0]||87;
 let f=anchor(m),word=poems[m].upper[0];
 popup('parent','おうちの方へ','<h3>遊ぶ人</h3>'+opts('who',user.players.map((p,i)=>[i,KarutaPark.html(p.name)]),user.num)+
 '<p class="detail">'+(local?(player().id?'まなびランドと同じ名前で、このブラウザに保存します。':'このブラウザではゲストとして記録します。名前はホームで追加できます。'):'この環境では記録を保存できません。')+'</p>'+
 '<p class="detail"><a href="./index.html">まなびランドのホーム</a>　／　<a href="./hyakunin-classic.html">前の百人一首で遊ぶ</a></p>'+
 (player().legacy.length?'<p class="detail">前の百人一首で集めた '+player().legacy.length+' 枚は、おまかせ練習で優先します。ここで声だけで取れた札は別に数えます。</p>':'')+
 '<div class="row">'+btn('picker','知っている歌を選ぶ','main')+btn('paperSetup','紙の札で遊ぶ')+'</div>'+
 '<div class="tip"><b>今日の声かけ</b><p>'+KarutaPark.html(latest)+'</p></div>'+
 '<p>まずは紙の札も2枚だけ。読む前に「'+f+'の札はどこだっけ？」と指で確かめてから「'+word+'」と読んでみてください。場所を入れ替えてもう一回。子どもが見つけるまで待ちます。</p>'+
 '<h3>今日、自力でできた回数</h3>'+metric('look','文字を探す')+metric('position','場所を思い出す')+metric('listen','声で札を取る')+
 '<p class="detail">見本では、並んでいる札を見分けられる長さの文字を赤くします。図鑑では100首を見分ける長さで示します。</p><p class="detail">ヒントや聞き直しなしで、最初に正しい札を取れた回数です。お手本の2回、消音や音声が出なかったときの文字出題、残り1枚の回は集計から除きます。記録は直近400回から集計します。</p>'+
 '<h3>これまでに声だけで取れた札</h3><p>自力で取れた　<b>'+win+' / 100 枚</b>　　別の日にも　<b>'+twice+' 枚</b></p>'+
 '<p>おまかせは2枚ずつ。最初に上の句の音と取り札の頭を一緒に示し、次は声だけで繰り返します。慣れると覚えた札を4枚、6枚と並べて復習します。「ふだ」から枚数を選んで声だけでも練習できます。</p>'+
 '<h3>朗読の速さ</h3>'+opts('speed',[[.8,'ゆっくり'],[1,'ふつう'],[1.2,'はやめ']],st.speed)+
 '<div class="row">'+btn('challenge','おすすめの'+suggestBoard()+'枚で練習')+(st.picks.length>=2?btn('pickedLesson','選んだ歌でおまかせ練習','main'):'')+btn('setup:listen','耳で取る練習')+'</div>'+
 '<details><summary>札と音声の仕様・資料</summary><p class="detail">取り札は縦書きで、濁点を外した表記です。決まり字は全100首が残っているときの音を基準にしています。読みや歌の表記は版によって異なります。44番と74番は元のまなびランドの読みを使っています。全首から選べる少数札の練習用で、対戦や空札はありません。</p><p class="detail"><a href="./hyakunin-classic.html" target="_blank" rel="noopener">まなびランドの朗読・本文</a> ／ <a href="https://github.com/fumiama/OguraHyakuninIsshu" target="_blank" rel="noopener">読み札画像と漢字表記</a> ／ <a href="https://akinotakai.net/about_karuta/kimariji/" target="_blank" rel="noopener">大津あきのた会の決まり字</a></p></details>')
}
function full(n,part='voice'){if(!st.sound){st.sound=true;save();soundIcon()}speak(n,part)}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&g.run?.started&&!dlg.open)pausePractice();
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.disabled)return;
 let [a,b]=el.dataset.act.split(':'),n=Number(b);
 switch(a){
 case 'menu':menu();break;
 case 'book':returnPaper=false;find='';filter='all';book();break;
 case 'bookBack':book();break;
 case 'friend':friendPicker();break;
 case 'similar':similarMenu();break;
 case 'pair':train(b.split(',').map(Number),2,true);break;
 case 'cover':placeCover();break;
 case 'peek':g.help=true;placeStart();break;
 case 'grove':gardenPage(n);break;
 case 'plant':useK=false;hideLow=false;backPage='garden';detail(n);break;
 case 'gardenPlay':{
  let group=order.slice(n*10,n*10+10);
  group.sort((a,b)=>medal(a)-medal(b));train(group,2,true);break;
 }
 case 'challenge':train(nextSet());break;
 case 'sameSound':train(g.board);break;
 case 'paperSetup':paperSetup();break;
 case 'paperBegin':begin('paper',paperIds,paperIds.length);break;
 case 'paperRead':paperRead();break;
 case 'paperAnswer':paperAnswer();break;
 case 'paperEnd':paperEnd();break;
 case 'pickPaper':returnPaper=true;filter='all';find='';book(true);break;
 case 'print':printCards();break;
 case 'parent':parent();break;
 case 'sound':
 st.sound=!st.sound;stop();if(!st.sound)stopTakeSound();else primeTakeSound();save();soundIcon();
 if(g.phase==='listen'&&g.played&&!g.locked){g.repeat=true;read()}
 else if(g.phase==='listen'&&!g.locked)readyToRead()
 else if(g.run&&g.locked)schedule(600,advance);
 toast(st.sound?'おとを だすよ':'おとを けしたよ');break;
 case 'take':take(n,el);break;
 case 'next':advance();break;
 case 'pause':pausePractice();break;
 case 'full':full(g.n);break;
 case 'hint':hint();break;
 case 'read':read();break;
 case 'finish':summary();break;
 case 'again':begin(g.mode,g.pool,g.count,g.run);break;
 case 'fresh':
  if(g.run?.fixed)nextChoice();
  else if(g.run)begin('lesson',plan(g.pool),2,g.run);
  else begin();
  break;
 case 'auto':begin('auto',null,2,newRun(true,g.run?.taken));break;
 case 'rest':
 stop();Garden.mood(poems[81]);say('また あそぼうね','おやすみなさい');frame('おしまい',0,0,'heart');$('#field').innerHTML='<div class="sheet summary"><h2>きょうは ここまで</h2><p class="short">'+praise(g.events)+'</p></div>';act(btn('fresh','また あそぶ','main'));break;
 case 'pickedLesson':train(swap(st.picks),2,true);break;
 case 'close':close();break;
 case 'pet':st.pet=b;save();Garden.set(b);close();Garden.bounce();break;
 case 'speed':st.speed=n;save();parent();break;
 case 'who':switchPlayer(n);break;
 case 'filter':filter=b;book(modal==='picker');break;
 case 'detail':backPage='';useK=false;hideLow=false;detail(n);break;
 case 'single':train([sel,any(ids.filter(a=>face(a)[0]!==face(sel)[0]))],2,true);break;
 case 'previous':case 'following':hideLow=false;detail((sel+(a==='previous'?98:100))%100+1);break;
 case 'letters':useK=!useK;detail(sel);break;
 case 'dplay':full(sel,hideLow?'kami':'voice');break;
 case 'flip':hideLow=!hideLow;detail(sel);break;
 case 'pickOne':togglePick(sel);detail(sel);break;
 case 'picker':returnPaper=false;if(modal!=='setup')cfg.type='listen';filter='all';find='';book(true);break;
 case 'choose':togglePick(n);renderList();break;
 case 'setupBack':
  if(returnPaper){if(st.picks.length<2){$('[data-act="setupBack"]').textContent='2まい えらんでね';break}returnPaper=false;paperSetup()}
  else{cfg.range='pick';setup()}break;
 case 'setup':cfg.type=b;cfg.range=b==='listen'?'all':'suggest';cfg.count=Math.min(6,suggestBoard());setup();break;
 case 'range':cfg.range=b;setup();break;
 case 'amount':cfg.count=n;setup();break;
 case 'go':{
  const list=source();
  if(list.length<cfg.count)return;
  if(cfg.type==='listen')train(list,cfg.count);else begin(cfg.type,list,cfg.count);break;
 }
 }
});
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
begin();
