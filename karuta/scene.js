// The garden is drawn on a low resolution grid, in whole pixels.
const Garden=(()=>{
const ca=document.querySelector('#garden'),hero=document.querySelector('#friend'),
 bg=document.createElement('canvas'), ctx=ca.getContext('2d'),char=hero.getContext('2d');
let clock=0,mouse=false,weather='',kind='usagi',happy=0,width=0,H=86,sky='day',rng=83;
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
function rand(n){rng=(rng*16807)%2147483647;return Math.floor(rng/2147483647*n)}
let c=bg.getContext('2d');
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,w,h,col){for(let k=-h;k<=h;k++){let d=Math.round(w*Math.sqrt(1-k*k/h/h));r(x-d,y+k,1+2*d,1,col)}}
function line(a,b,x,y,w,col){let n=Math.max(1,Math.abs(x-a),Math.abs(y-b));for(let i=0;i<=n;i++)r(Math.round(a+(x-a)*i/n),Math.round(b+(y-b)*i/n),w,w,col)}
const skies={day:['#8bcad1','#bee7dc','#ffefc5','#fff6d3','#a2c6ad','#7eaa99','#5b8d80','#83c4be','#a6dbca','#ffedba'],dusk:['#be8c92','#f4b189','#ffe9b8','#ffedcc','#be9c89','#977e7d','#656b73','#da927a','#e5ac87','#ffe0a4'],moon:['#314569','#58648a','#8a91a9','#ffdca0','#606b89','#4d5977','#384962','#456780','#637f98','#f3d6a2'],snow:['#9ebad5','#d2e3f1','#f9fbff','#fffef5','#a4b6c5','#8c9fb0','#657d82','#86adbf','#b3cfda','#fff']};
function hill(y,h,col,z){
 let v=0;
 for(let i=0;i<width;i++){if(i%3===0)v=Math.max(-2,Math.min(v+rand(3)-1,2));let jy=Math.round(y+Math.cos(i/31+z)*h*.68+Math.sin(i/13+z)*h*.32+v);r(i,jy,1,61-jy,col)}
}
function foliage(x,y,w,h,colors){
 for(let lev=0;lev<3;lev++){
 let a=w*(1-lev*.15),b=Math.max(2,Math.round(h*(1-lev*.16))),yy=y-lev*h*.32;
 oval(x,yy,Math.ceil(a*.8),Math.ceil(b*.83),colors[lev]);
 for(let j=0;j<a*2;j++){
 let dx=rand(Math.ceil(a*2))-Math.floor(a),dy=(rand(2*b)-b)*Math.sqrt(Math.max(0,1-dx*dx/a/a));
 let q=x+dx,v=yy+dy;let m=1+rand(Math.max(2,Math.floor(w/5)));
 r(q,v,m+1,rand(3)+1,colors[lev]);r(q+1,v-1,m,2,colors[lev]);
 if(lev===2&&rand(3)===0)r(q+1,v,2,1,colors[3]);
 }}}
function maple(x,y,k,dir,pal){
 let trunk='#62433b';function branch(ax,ay,bx,by,w){line(x+ax*k*dir,y-ay*k,x+bx*k*dir,y-by*k,w,trunk)}
 branch(0,0,4,29,5);branch(4,29,0,55,4);branch(2,39,18,51,3);branch(14,47,35,54,2);branch(4,20,16,32,2);branch(16,32,25,42,2);branch(17,33,34,38,1);
 for(let [ax,ay,w] of [[8,62,35],[23,54,22],[32,42,12],[9,39,14],[43,52,10],[15,69,24]])foliage(x+dir*ax*k,y-ay*k,Math.round(w*k),Math.round(w*.37*k),pal)
}
function draw(){
 let w=Math.max(134,Math.round(ca.clientWidth/(ca.clientHeight||210)*H));
 width=bg.width=ca.width=w;ca.height=bg.height=H;rng=42;
 c=bg.getContext('2d');let p=skies[sky];
 r(0,0,w,60,p[0]);r(0,13,w,45,p[1]);r(0,32,w,20,p[2]);
 for(let j=0;j<115;j++){let x=rand(w);r(x,rand(4)+11,rand(12)+3,2,rand(2)?p[0]:p[1]);r(x,rand(4)+30,rand(13)+1,1,rand(2)?p[1]:p[2])}
 if(sky==='moon'){for(let i=0;i<47;i++)r(rand(w),rand(33),1,1,p[3])}
 oval(w*.79,19,9,9,p[3]);
 for(let j=0;j<w/40;j++){
 let x=rand(w),y=rand(26)+7;
 r(x-5,y,24,2,p[3]);r(x,y-2,13,2,p[3]);r(x+4,y-3,6,2,p[3]);r(x+15,y+4,16,1,p[3])
 }
 hill(39,10,p[4],1);hill(48,7,p[5],5);hill(54,6,p[6],9);
 const pal=sky==='snow'?['#61788b','#a5bdc9','#e1e9e6','#fffdf7']:weather==='spring'?['#b26565','#e89895','#ffc0a9','#fff0df']:['#a14431','#d7592e','#ef7c37','#ffb34b'];
 const gold=sky==='snow'?pal:['#b26428','#dd9331','#f6bd4c','#ffe583'];
 const green=['#315758','#417565','#649367','#9cb26a'];
 // A tiny tiled pagoda on the far shore.
 const x=Math.floor(w*.84);
 r(x,13,1,25,'#574743');r(x-1,17,3,1,'#574743');
 for(let j=0;j<3;j++){let y=24+j*8,wide=9+j*2;
 r(x-wide+4,y,wide*2-7,8,'#a4472a');r(x-wide+6,y+2,wide*2-11,5,'#f8bf79');
 for(let f=-1;f<=1;f++)r(x+f*4-1,y+2,2,6,'#77392e');
 for(let f=-wide;f<=wide;f++){let by=y+Math.round(Math.sqrt(Math.abs(f)/wide)*4)-(Math.abs(f)===wide?1:0);r(x+f,by-4,1,5+Math.max(0,y-by),'#3b5150');r(x+f,by-4,1,1,'#71837a');r(x+f,by+1,1,1,'#6e3930')}
 }
 for(let j=0;j<w/9;j++){let x=rand(w),y=rand(10)+47;foliage(x,y,rand(10)+4,rand(6)+3,[green,pal,gold,green][rand(4)])}
 r(0,56,w,19,p[7]);r(0,56,w,1,p[6]);r(0,58,w,1,p[8]);
 for(let j=0;j<w*.53;j++)r(rand(w),59+rand(14),2+rand(11),1,rand(5)?p[8]:p[9]);
 // Left shore, old bridge and its railing
 if(w>215){
 const mid=Math.round(w*.14),span=Math.min(36,Math.round(w*.11));
 for(let i=-span;i<=span;i++){let y=52+Math.round(9*i*i/span/span);
 let x=mid+i;r(x,y,1,4,'#a13d2c');r(x,y+3,1,2,'#653937');r(x,y-1,1,1,'#ffad5b');
 r(x,y-6,1,2,'#b84426');r(x,y-7,1,1,'#ff8950');
 if(i%7===0){r(x,y-8,2,8,'#ad3824');r(x,y-9,2,2,'#59423a')}
 if(Math.abs(i)>8&&i%9===0)r(x,y+4,3,63-y-4,'#6c4236');
 }}
 for(let d of [0,1]){
 let x=d?w-4:3,dir=d?-1:1;
 for(let i=0;i<32;i++)r(x+dir*i,67+Math.floor(i/7),3,7,'#758245');
 maple(x,71,w<222?.6:1.06,dir,d?gold:pal);
 for(let i=0;i<8;i++)foliage(x+rand(Math.min(46,Math.floor(w*.17)))*dir,72-rand(6),rand(11)+5,3+rand(5),[green,green,pal,gold][rand(4)]);
 }
 if(sky==='moon'){r(0,0,w,74,'#1925464a')}
 // Cedar planks across the lower edge
 r(0,74,w,12,'#b56b40');r(0,74,w,1,'#744330');r(0,75,w,1,'#f7be76');r(0,76,w,5,'#dc9358');
 for(let x=0;x<w;x+=25)line(x,75,x+Math.round((x-w/2)*.02),81,1,'#965232');
 for(let i=0;i<w/7;i++)r(rand(w),76+rand(5),rand(7)+1,1,rand(2)?'#c67e49':'#eea963');
 r(0,81,w,1,'#ffe0a0');r(0,82,w,1,'#84472e');r(0,85,w,1,'#673e2d');
}
function companion(t){
 let up=!reduce.matches&&happy>t,head=mouse||up,blink=(t%4.4<.14&&!up),y=up?Math.round(2+Math.abs(Math.sin(t*10))*4):0;
 c=char;c.clearRect(0,0,48,52);let f=kind==='neko'?'#ffd698':kind==='kuma'?'#bf835c':'#fff7de',d=kind==='kuma'?'#995738':kind==='neko'?'#e69c52':'#e6c79e',o='#493534';
 oval(24,48,18,2,'#613b2e57');
 c.save();c.translate(0,-y);
 function block(x,y,w,h,col){r(x,y,w,h,col)}
 function ear(x,a){
 if(kind==='usagi'){
 for(let j=0;j<19;j++){
 let ix=x+a*Math.round((1-j/19)*(head?1:3)),m=j===0?1:j===1?2:j===2?3:4;
 block(ix-m,5+j,2*m+1,1,o);if(j>=2)block(ix-m+2,5+j,2*m-3,1,f);if(j>=5&&j<17)block(ix-1,5+j,3,1,'#f4a394')
 }
 }else if(kind==='neko'){
 for(let j=0;j<11;j++){let ix=x+3*a-Math.round(a*j*.5);block(ix-Math.ceil(j*.82),10+j,2*Math.ceil(j*.82)+3,1,o);if(j>=3)block(ix-Math.ceil(j*.82)+2,10+j,2*Math.ceil(j*.82)-1,1,f);if(j>=6)block(ix-2,10+j,5,1,'#f39b80')}
 }else{oval(x+a*2,17,7,7,o);oval(x+a*2,17,5,5,f);oval(x+a*2,17,3,3,'#8a4933')}
 }
 for(let a of [-1,1]){oval(24+a*7,45,6,3,o);oval(24+a*7,45,4,1,f)}
 oval(24,37,12,9,o);oval(24,37,10,7,'#b9472c');r(15,36,17,6,'#e86337');
 r(19,37,10,3,'#ffcf64');r(23,38,2,6,'#edaa4e');
 ear(16,-1);ear(32,1);
 oval(24,26,16,12,o);oval(24,26,14,10,d);oval(24,25,14,9,f);r(13,18,23,7,f);
 if(kind==='usagi'){r(13,14,6,7,f);r(29,14,6,7,f)}
 if(kind==='neko'){for(let k=0;k<3;k++)r(20+3*k,16,2,k===1?5:3,'#c5753b')}
 if(kind==='kuma')oval(24,30,6,4,'#ffe1b2');
 for(let a of [-1,1]){let x=24+a*7;
 if(up){r(x-2,25,5,1,o);r(x-1,24,3,1,o);r(x-2,26,1,1,o);r(x+2,26,1,1,o)}
 else if(blink)r(x-2,26,4,1,o);else{r(x-1,24,3,4,o);r(x-1,24,1,1,'#fff9df')}
 r(x+a*3-2,29,5,2,'#f19782');
 oval(24+a*(up?14:9),up?32:39,4,4,o);oval(24+a*(up?14:9),up?32:39,3,2,f)
 }
 r(23,28,3,2,o);r(24,30,1,1,o);r(22,31,2,1,o);r(25,31,2,1,o);
 if(up){r(23,32,3,1,o);r(24,32,1,1,'#fc867a')}
 for(let [x,y] of [[33,16],[38,14],[38,19],[34,20]]){oval(x,y,2,2,'#aa382d');r(x-1,y-1,3,3,'#ed5737')}r(35,16,3,3,'#ffcb45');
 c.restore();
}
function tick(){
 let t=performance.now()/1000;if(reduce.matches)t=99;
 c=ctx;c.drawImage(bg,0,0);
 for(let i=0;i<10;i++){
 let x=Math.round((i*113+3*t)%width),y=59+(i*7)%14;
 r(x,y,3,1,skies[sky][9]);
 }
 if(weather==='mist'){for(let i=0;i<8;i++){let x=Math.round((i*47+6*t)%(width+80))-80,y=61-(i*13+Math.floor(t*2))%36;r(x,y,62,3,'#fff4de87');r(x+10,y-2,46,2,'#fff4de78')}}
 if(weather&&weather!=='mist'&&weather!=='moon'){for(let i=0;i<(weather==='snow'?29:8);i++){let x=(i*69+Math.round(t*7+5*Math.sin(t+i)))%width,y=(i*47+Math.round(t*7))%75;r(x,y,2,1,weather==='snow'?'white':weather==='spring'?'#ffe4de':'#e65422');}}
 companion(t);
}
function mood(p){
 const n=p?.id;
 weather=!p?'':[87,64,73].includes(n)?'mist':[4,6,15,28,29,31,91,96].includes(n)?'snow':
 [3,7,18,21,23,30,36,49,52,57,59,67,68,79,81,85,86,94].includes(n)?'moon':
 [9,33,35,61,66].includes(n)?'spring':[1,5,17,22,24,26,32,37,47,69,70,71,75,83,100].includes(n)?'leaves':'';
 sky=weather==='moon'||weather==='snow'?weather:weather==='mist'||p&&/ゆうぐれ/.test(p.q[0])?'dusk':'day';draw();tick()}
function bounce(){happy=performance.now()/1000+.74;tick()}
new ResizeObserver(()=>{draw();tick()}).observe(ca);
setInterval(()=>{if(!document.hidden&&!reduce.matches)tick()},110);
hero.onpointerenter=()=>mouse=true;hero.onpointerleave=()=>mouse=false;
function portrait(canvas,animal){
 const was=kind;kind=animal;
 companion(901);
 canvas.getContext('2d').drawImage(hero,0,0);
 kind=was;tick();
}
return {mood,bounce,portrait,set(v){kind=v;tick()}};
})();
