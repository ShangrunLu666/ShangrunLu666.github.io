(function(){
'use strict';
function drawing(canvas,w,h){
  canvas.width=Math.round(w*2);canvas.height=Math.round(h*2);
  const g=canvas.getContext('2d');g.scale(2,2);return g;
}
function randomStream(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
const tau=Math.PI*2;
function linear(g,x1,y1,x2,y2,stops){
  const gradient=g.createLinearGradient(x1,y1,x2,y2);
  for(const [v,c] of stops)gradient.addColorStop(v,c);return gradient;
}
function landscape(canvas,phone){
  const g=drawing(canvas,phone?520:1280,phone?252:567),rnd=randomStream(237);
  if(phone){g.scale(.56,.56);g.translate(-355,-117)}
  const W=1280,H=567;
  const bandHeader=canvas.closest('.inside')!==null;
  const ratio=canvas.clientWidth/canvas.clientHeight;
  const natural=phone?520/252:W/H;
  const squash=ratio/natural;
  const detailHeader=canvas.parentElement.querySelector('.trail');
  const yScale=bandHeader&&!phone?(detailHeader ? .68 : .842):1;
  if(yScale!==1){g.translate(0,H*(1-yScale));g.scale(1,yScale)}
  const adjustY=squash/yScale;
  const density=Math.max(.2,Math.min(1,canvas.clientHeight/(phone?390:560)));
  const sin=Math.sin,cos=Math.cos;
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*adjustY,0,0,tau);g.fill()}
  g.save();
  const halo=g.createRadialGradient(940,228,15,940,228,390);
  halo.addColorStop(0,'#fff5ddcc');halo.addColorStop(.64,'#f7f7d73d');halo.addColorStop(1,'#edf7f200');
  g.fillStyle=halo;g.fillRect(360,45,920,490);
  const disk=linear(g,0,166,0,290,[[0,'#e37854'],[.68,'#f2ac7e'],[1,'#f6e3c0']]);
  dot(938,233,54,disk);
  g.lineWidth=.6;
  for(let i=0;i<46;i++){
    const y=218+rnd()*68;g.strokeStyle='rgba(255,251,228,'+(.38*rnd())+')';g.beginPath();
    g.moveTo(860+rnd()*70,y);g.lineTo(990+rnd()*60,y);g.stroke();
  }
  const noise=Array.from({length:4100},()=>rnd()-.5);
  function rough(x){
    let z=0;
    for(let s=1;s<130;s*=2){
      const t=x/s+430, j=Math.floor(t), frac=t-j;
      z+=Math.pow(s,.69)*(noise[j]*(1-frac)+noise[j+1]*frac);
    }
    return z;
  }
  function distant(y0,amplitude,shift,color,op){
    const c=linear(g,0,y0-60,0,y0+125,[[0,color],[1,'#f5fcf8']]);
    const y=x=>y0+amplitude*(.67*sin(.014*x+shift)+.45*sin(.028*x+.5*shift)+.18*cos(.057*x-shift))+rough(x+shift*180)*1.24;
    g.globalAlpha=op;g.beginPath();g.moveTo(340,H+1);
    for(let x=340;x<=1282;x+=.8)g.lineTo(x,y(x));
    g.lineTo(1282,H+1);g.closePath();g.fillStyle=c;g.fill();
    g.globalAlpha=.13;g.lineWidth=.45;g.strokeStyle=color;
    for(let i=0;i<1300;i++){
      let x=rnd()*930+350,b=y(x)+rnd()*6;
      g.beginPath();g.moveTo(x,b);g.lineTo(x-16*rnd(),b+rnd()*29);g.stroke();
    }
    g.globalAlpha=1;
  }
  distant(280,28,1.4,'#94c5bd',.46);
  distant(316,33,4,'#70b5b1',.62);
  distant(360,33,9,'#60a8a7',.64);
  function bird(x,y,w,rot){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(w,w*adjustY);g.fillStyle='#29545a';
    g.beginPath();g.moveTo(-1,-.37);g.quadraticCurveTo(-.4,-.39,0,0);
    g.quadraticCurveTo(.32,-.51,1,-.44);g.quadraticCurveTo(.31,-.32,0,.19);g.quadraticCurveTo(-.57,-.28,-1,-.37);g.fill();g.restore();
  }
  bird(773,234,10,-.06);bird(806,205,8,-.35);bird(826,219,6,.23);bird(751,211,5,-.08);bird(790,245,4.5,.22);
  // Sweeping engraving lines. Each layer is a bundle of independently interpolated cubic curves.
  function band(start,end,stops,n,thick,fill,whiteEvery=0){
    const grad=linear(g,430,0,1310,0,stops);
    function shape(t){
      const v=start.map((a,i)=>a+(end[i]-a)*t);
      g.beginPath();g.moveTo(v[0],v[1]);
      for(let j=2;j<v.length;j+=6)g.bezierCurveTo(...v.slice(j,j+6));
    }
    if(fill){
      shape(0);g.lineTo(1410,H+2);g.lineTo(start[0],H+2);g.closePath();g.fillStyle=fill;g.fill();
    }
    n=Math.ceil(n*density);
    g.lineWidth=thick*(.78/density+.22);
    for(let j=0;j<=n;j++){
      shape(j/n);
      g.strokeStyle=whiteEvery&&j%whiteEvery===0?'#f5fffa9e':grad;
      g.stroke();
    }
  }
  band([245,500, 540,520,600,277,782,339, 944,394,957,148,1180,191,1280,210,1350,350,1420,241],
       [245,561, 480,607,618,314,791,492, 934,590,1042,152,1180,437,1280,546,1377,311,1420,383],
       [[0,'#bddcd900'],[.38,'#639f9a66'],[.75,'#247f8699'],[1,'#409695aa']],72,.7,linear(g,0,192,0,521,[[0,'#acd7d3'],[.55,'#e1f2eaeb'],[1,'#e7f5f3']]),9);
  band([180,484,544,545,717,441,860,373,1002,308,1092,206,1198,202,1300,200,1354,297,1370,336],
       [180,560,481,570,662,274,859,477,1029,657,1034,445,1191,548,1307,628,1338,340,1370,442],
       [[0,'#c7e2d500'],[.3,'#6aaeac8c'],[.68,'#207c849e'],[.86,'#0b5e66ee'],[1,'#438489c2']],89,.78,null,12);
  band([164,506,493,596,606,334,799,388,1025,452,1055,117,1307,238,1346,257,1380,310,1410,314],
       [164,596,506,520,604,403,788,606,986,733,1030,262,1301,600,1348,644,1380,531,1410,520],
       [[0,'#98d3c000'],[.32,'#449b978a'],[.72,'#167479cb'],[.93,'#0b5166'],[1,'#1f6476']],101,.9,linear(g,650,405,1252,371,[[0,'#ecf8f300'],[.42,'#e1f6eff0'],[1,'#82bcbf']]),14);
  band([165,548,465,560,588,374,787,411,1007,453,1094,514,1388,216],
       [165,588,459,634,657,395,794,598,986,830,1133,339,1388,483],
       [[0,'#47989100'],[.33,'#378e9460'],[.62,'#18767bd9'],[.9,'#185464'],[1,'#15415a']],82,.86,linear(g,0,392,0,611,[[0,'#d3ebdfb9'],[1,'#81c0c4']]),13);
  band([274,578,567,596,610,441,790,495,942,540,1097,339,1294,426,1355,451,1381,498,1400,510],
       [274,591,573,624,619,527,805,660,980,741,1158,410,1294,603,1355,716,1366,630,1400,634],
       [[0,'#629e9200'],[.38,'#12667262'],[.65,'#125768cc'],[.91,'#103e59'],[1,'#092e47']],73,.98,linear(g,0,412,0,585,[[0,'#aad3cddd'],[.85,'#478691']]),10);
  band([206,550,458,611,699,488,845,536,1051,604,1200,418,1396,389],
       [206,595,458,650,700,501,847,622,1066,798,1267,459,1396,634],
       [[0,'#f7fff500'],[.42,'#f6ffec55'],[.78,'#ebf9d883'],[1,'#e0faf6d1']],48,.56,linear(g,580,560,1270,561,[[0,'#d9efea62'],[1,'#0f4156']]));
  g.globalCompositeOperation='destination-in';
  g.fillStyle=linear(g,0,0,1280,0,phone?[[0,'#fff'],[1,'#fff']]:[[0,'#ffffff00'],[.20,'#ffffff00'],[.375,'#ffffff15'],[.47,'#ffffff8e'],[.58,'white'],[1,'white']]);g.fillRect(0,0,W,H);
  if(phone){
    g.fillStyle=linear(g,0,115,0,168,[[0,'#ffffff00'],[1,'white']]);g.fillRect(0,0,W,H);
  }
  g.restore();
}
const topArt=document.querySelector('.mountains');
const mobile=window.matchMedia('(max-width: 720px)');
function paint(){
  if(!topArt)return;
  landscape(topArt,mobile.matches);
  document.querySelectorAll('.jacket').forEach((c,idx)=>{
    const g=drawing(c,520,200);
    g.strokeStyle=idx?'#2c6e82':'#13726a';g.lineWidth=.95;
    for(let j=0;j<65;j++){
      const t=j/64;
      g.globalAlpha=.24+t*.56;
      g.beginPath();
      if(!idx){
        g.moveTo(-20,165+60*t);g.bezierCurveTo(140,85+75*t,202,212-4*t,332,91+114*t);
        g.bezierCurveTo(405,26+195*t,460,8+10*t,550,58+166*t);
      }else{
        g.moveTo(-15,183+68*t);g.bezierCurveTo(133,225-84*t,206,60+201*t,348,118-53*t);
        g.bezierCurveTo(432,150-203*t,495,50+143*t,550,7+185*t);
      }
      g.stroke();
    }
  });
}
paint();
let job;
if(topArt)new ResizeObserver(()=>{cancelAnimationFrame(job);job=requestAnimationFrame(paint)}).observe(topArt);
const menu=document.querySelector('.mobile-menu');
if(menu){
  document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
}
const filter=document.querySelector('.search input');
if(filter){
  const entries=Array.from(document.querySelectorAll('[data-entry]'));
  const normalized=s=>s.toLowerCase().normalize('NFKC').replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ').trim();
  const words=entries.map(x=>normalized(x.textContent));
  const note=document.querySelector('.search-note');
  filter.parentElement.hidden=false;
  function find(){
    const q=normalized(filter.value);
    let hits=0;
    entries.forEach((el,i)=>{
      el.hidden=!words[i].includes(q);
      if(!el.hidden)hits++;
    });
    document.querySelectorAll('.archive__year,.archive__section').forEach(section=>{
      section.hidden=!section.querySelector('[data-entry]:not([hidden])');
    });
    note.hidden=!q;
    note.textContent=hits?'找到 '+hits+' 条结果':'没有匹配的条目，请试试其他关键词。';
  }
  filter.addEventListener('input',find);
  document.querySelectorAll('.directory a').forEach(a=>a.addEventListener('click',()=>{filter.value='';find()}));
  window.addEventListener('pageshow',find);
}
document.querySelectorAll('.files a[href*=".pdf"]').forEach(a=>{
  a.type='application/pdf';
  if(a.textContent.trim()==='PDF'&&a.href.includes('-slides.pdf'))a.textContent='Slides';
});

})();
