/* The ten planting places are in reading order, left to right.
   A redraw is a new frame. No timers, global listeners or retained canvas. */
const Orchard = (() => {
  const seasons = [
    // sky, haze, far hill, near hill, water, glint, lawn, grass, blade, sunlit grass, crown
    ['#8cd0da','#f8edc4','#acc9b2','#6f9c87','#74b7ae','#bee1c8','#accc6c','#93b957','#578847','#dce887',
      ['#864c58','#c76c71','#f69a94','#ffccad','#fff1da']],
    ['#65bfd3','#d6ead0','#87b7aa','#497f77','#3e9d9f','#91dacc','#9dcf62','#75b64c','#368048','#d9ed7d',
      ['#234e49','#357451','#569e50','#87c452','#cade70']],
    ['#efa57e','#ffe3a4','#c4a581','#897f63','#6eaaa4','#bad0a6','#bac164','#a6ac4c','#6b863c','#eeda79',
      ['#783835','#ad3e26','#e05524','#f98b30','#ffcc56']],
    ['#8ab7d2','#feeacc','#a4b6c4','#6d899e','#74abbf','#cce5e3','#e8f4ee','#c4dfe4','#80aeb7','#fffdf1',
      ['#31586a','#527d8b','#82a7b5','#cbdee6','#fffef2']]
  ];
  const red = ['#762f32','#c23a32','#f55834','#ffa177','#ffe3ae'];
  const ivory = ['#825040','#da956b','#fff0bf','#fffbe0','#ffffff'];
  // Five lobes with a pollen centre, drawn on an odd grid to meet the stem.
  const bloom = [
    '.....ooo.....',
    '....ohhho....',
    '....ohhpo....',
    '.oooohppoooo.',
    'ohhhppppphhho',
    'ohwppgygpphpo',
    'ohppgyyygpppo',
    '.osppgggppso.',
    '..oppprpppo..',
    '.ohppprppppo.',
    '.opppsrssppo.',
    '.ossso.osooo.',
    '..ooo...o....'
  ];
  const paw = ['..xx.xx..','..xx.xx..','x.......x','xx..x..xx','...xxx...','..xxxxx..','..xx.xx..'];
  function paint(canvas, states, season = 0) {
    const W = 230, H = 66, winter = season === 3;
    const [sky,haze,far,near,water,glint,lawn,grass,blade,light,crown] = seasons[season] || seasons[0];
    const frame = states.reduce((s,n) => s + n, 0);
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const g = canvas.getContext('2d');
    g.save();
    g.setTransform(1,0,0,1,0,0);
    g.imageSmoothingEnabled = false;
    function r(x,y,w,h,c) {g.fillStyle = c;g.fillRect(x,y,w,h)}
    function disk(x,y,a,b,c) {
      for (let k = -b;k <= b;k++) {
        const half = Math.round(a * Math.sqrt(1 - k*k/(b*b + 0.25)));
        r(x-half,y+k,half*2+1,1,c);
      }
    }
    function sprite(x,y,grid,colors) {
      grid.forEach((line,j) => {
        for(let i=0;i<line.length;i++) if (line[i] !== '.') r(x+i,y+j,1,1,colors[line[i]]);
      });
    }
    let seed = 3527;
    function random(n) {seed = seed*16807%2147483647;return seed%n}
    // Across the pond, a ridge and the last snow on a distant mountain.
    r(0,0,W,H,sky);
    r(0,8,W,11,haze);
    for (let i=0;i<32;i++) r(random(W),6+random(4),2+random(14),1,random(2)?haze:sky);
    disk(157,7,5,5,'#fff6c6');
    for (let x of [37,72,121,150,197]) {
      const y = 3+x%6;
      r(x-8,y,16,1,'#fff5d7');r(x-4,y-1,7,1,'#fff5d7');
    }
    for(let x=0;x<W;x++) {
      const d=Math.abs(101-x);
      const h=Math.min(16,Math.max(0,Math.floor((d-3)*0.57)));
      if(h<15) {
        r(x,2+h,1,15-h,season===2?'#887880':'#7293aa');
        if(h<5) r(x,2+h,1,Math.max(1,4-h+x%3),'#fffbe5');
      }
      const m = 11+Math.round(Math.sin(x/15)*2 + Math.cos(x/7));
      const n = 14+Math.round(Math.sin(x/13+1) + Math.cos(x/6));
      r(x,m,1,17-m,far);r(x,n,1,17-n,near);
    }
    r(0,17,W,7,water);
    for(let i=0;i<35;i++) r((random(W)+frame%5)%W,17+random(7),2+random(8),1,glint);
    for(let k=0;k<3;k++) r(154+k,17+k*2,8-k*2,1,'#fff3b8');
    // An arched vermilion footbridge, behind the gap in the bamboo fence.
    for(let i=-19;i<=19;i++) {
      const x=154+i,y=18+Math.floor(i*i/85);
      r(x,y,1,3,'#663a35');r(x,y,1,2,'#de5d32');
      r(x,y-4,1,1,'#ae3526');
      if(i%6===0) {r(x,y-5,1,6,'#a03925');r(x,y-5,1,1,'#ffbf5a')}
    }
    r(0,24,W,42,lawn);r(0,24,W,3,grass);
    for (let i=0;i<135;i++) r(random(W),24+random(43),1+random(5),1,random(3)?grass:light);
    function shrub(x,y,a,b,p) {
      disk(x,y,a,b,p[0]);
      for(let j=1;j<=3;j++) {
        const cy = y-j+1;
        disk(x,cy,a-j+1,b-1,p[j]);
        for(let k=0;k<a+3;k++) {
          const dx=random(a*2)-a;
          const dy=cy-Math.round((b-1)*Math.sqrt(1-dx*dx/(a*a))) + random(3)-1;
          r(x+dx,dy,2+random(2),2,p[j]);
          if(j===3 && random(3)===0) r(x+dx,dy,2,1,p[4]);
        }
      }
    }
    const hedge = winter?crown:['#2c584b','#497d45','#77a852','#96bd58','#cdd676'];
    for(let j of [0,1]) {
      const edge=j?229:0,dir=j?-1:1;
      for(let k=0;k<4;k++) {
        const x=edge+dir*k*10;
        r(x,3,3,21,'#604234');
        shrub(x,5+k*4,14-k,8-k,crown);
      }
      shrub(edge+dir*11,21,18,5,hedge);
      shrub(edge+dir*35,22,11,3,hedge);
    }
    for(let [x,w] of [[0,132],[176,54]]) {
      for(let y of [19,23]) {r(x,y,w,2,'#98643c');r(x,y,w,1,winter?'#fffeef':'#e9b36c')}
      for(let u=x+5;u<x+w;u+=14) {
        r(u-1,17,3,9,'#835536');r(u-1,17,2,8,'#d39958');r(u-1,17,3,1,winter?'#fffef7':'#ffdc8d');
        r(u-1,20,3,1,'#725334');
      }
    }
    for(let i=0;i<33;i++) r(random(W),25+random(2),2+random(4),1,blade);
    // The little paw sign is part of the scenery, not another flower spot.
    r(24,11,3,16,'#65432f');r(25,12,1,14,'#cb8250');
    r(17,6,17,11,'#58382e');r(18,5,15,13,'#58382e');
    r(18,7,15,9,'#b9663a');r(19,6,13,11,'#e99b59');r(19,6,13,9,'#ffda94');
    r(20,6,11,1,'#fff0b9');sprite(21,8,paw,{x:'#8a4432'});
    // A stone walk along the near edge, with a few stray petals.
    for(let i=0;i<14;i++) {
      const x=5+i*17,y=59+Math.round(Math.sin(i*1.6)*1.4);
      disk(x,y+1,7,3,blade);disk(x,y,7,3,winter?'#97adbb':'#bf9b70');
      disk(x,y-1,7,2,winter?'#dce7e8':'#efd19b');
      r(x-4,y-3,8,1,winter?'#fffefe':'#fff0bd');r(x+1,y-1,3,1,winter?'#bccfd7':'#dbb486');
    }
    for(let i=0;i<17;i++) {
      const x=(i*47+frame%3)%W,y=55+(i*17)%10;
      r(x,y,2,1,crown[2]);r(x+1,y-1,1,1,crown[4]);
    }
    function tuft(x,y) {
      r(x,y-2,1,3,blade);r(x-2,y-1,1,1,blade);r(x-1,y,4,1,blade);
      r(x+2,y-1,1,1,blade);r(x+1,y-3,1,2,light);
    }
    for(let i=0;i<=10;i++) {tuft(5+i*22,43+i%3);tuft(6+i*22,53-i%2)}
    for(let i=0;i<18;i++) tuft(random(W),65+random(3));
    // Make a single new frame on each update; the planted roots stay put.
    function shoot(x,y,side) {
      function leaf(u,v,w,col) {r(x+(side<0?-u-w+1:u),y+v,w,1,col)}
      const rim='#20533b';
      leaf(3,-4,4,rim);leaf(2,-3,5,rim);leaf(1,-2,5,rim);leaf(0,-1,5,rim);leaf(0,0,3,rim);
      leaf(3,-3,3,'#c5ed63');leaf(2,-2,3,'#7ec842');leaf(1,-1,3,'#3b9249');
    }
    function star(x,y) {
      r(x-1,y-3,3,7,'#a85a13');r(x-3,y-1,7,3,'#a85a13');
      r(x,y-4,1,9,'#fda610');r(x-4,y,9,1,'#fda610');
      r(x-1,y-2,3,5,'#ffdb25');r(x-2,y-1,5,3,'#ffdb25');
      r(x,y-2,1,5,'#ffffdf');r(x-2,y,5,1,'#ffffdf');
    }
    for(let i=0;i<10;i++) {
      const x=16+22*i, y=46+(i%2)*2, level=states[i];
      disk(x,y+2,9,4,grass);disk(x,y+1,9,4,'#75432d');disk(x,y,8,3,'#b66c3d');
      r(x-5,y-2,9,1,'#dc9653');r(x-6,y,2,1,'#edb069');r(x+4,y+1,2,1,'#8f5134');
      disk(x,y,3,1,'#66382b');
      if (!level) continue;
      const tilt=((i+frame)%3)-1;
      const l = level===1?6:12;
      r(x-1,y-l,3,l,'#295137');r(x,y-l,1,l,'#88bf3c');
      shoot(x,y-2,-1);shoot(x,y-3,1);
      if(level===1) continue;
      const p=(i+season)%2?ivory:red;
      const cy=y-13;
      sprite(x-6+tilt,cy-6,bloom,{o:p[0],s:p[1],p:p[2],h:p[3],w:p[4],r:p[1],g:'#d87c19',y:'#ffdf3a'});
      if(level===3) {
        star(x+7,cy-5+(frame+i)%2);
        r(x-9,cy,3,1,'#ffb713');r(x-8,cy-1,1,3,'#ffb713');r(x-8,cy,1,1,'#ffffe2');
      }
    }
    g.restore();
  }
  return {paint};
})();
