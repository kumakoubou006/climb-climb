/* 絵はすべて canvas で自作 */
const ART=(()=>{
const FD='"Dela","Zen",sans-serif',FZ='"Zen",sans-serif';
const PC=[ // プレイヤー色と印
  {c:'#e5484d',d:'#9c2430',l:'#ff9a8f',m:'●'},{c:'#2f7de1',d:'#1a4c96',l:'#93c2ff',m:'▲'},
  {c:'#f2b01e',d:'#a26a00',l:'#ffe08a',m:'■'},{c:'#2fa36b',d:'#176243',l:'#8fe0b5',m:'◆'}];
const NC={1:'#3f9e8f',2:'#4b9a4a',3:'#d59a1a',4:'#dd6b2a',5:'#c93a3a'};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function rng(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),s|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const ramp=(st,t)=>{for(let i=1;i<st.length;i++)if(t<=st[i][0]){const a=st[i-1],b=st[i];return mix(a[1],b[1],Math.max(0,(t-a[0])/(b[0]-a[0])));}return st[st.length-1][1];};

/* ---- アイコン(100×100の枠に描く) ---- */
const P=(g,pts,close)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath();};
const ICON={
  foot(g,c){g.fillStyle=c;const f=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,1);
      g.beginPath();g.ellipse(0,-8,11,17,0,0,7);g.fill();g.beginPath();g.ellipse(-1,17,8,9,0,0,7);g.fill();g.restore();};
    f(34,64,-1,-.12);f(66,34,1,.12);},
  bolt(g,c){g.fillStyle=c;P(g,[[58,6],[22,56],[46,56],[38,94],[80,40],[54,40]],1);g.fill();},
  swap(g,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=10;g.lineCap='butt';P(g,[[33,88],[33,34]]);g.stroke();P(g,[[14,38],[33,12],[52,38]],1);g.fill();P(g,[[67,12],[67,66]]);g.stroke();P(g,[[48,62],[67,88],[86,62]],1);g.fill();},
  haken(g,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=9;g.save();g.translate(50,50);g.rotate(-.6);rr(g,-9,-40,18,60,4);g.fill();P(g,[[-9,18],[0,46],[9,18]],1);g.fill();g.restore();g.lineWidth=7;g.beginPath();g.arc(68,66,17,0,7);g.stroke();},
  sling(g,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=11;g.lineJoin='round';g.lineCap='round';P(g,[[50,94],[50,60],[26,34],[24,16]]);g.stroke();P(g,[[50,60],[74,34],[76,16]]);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(24,18);g.quadraticCurveTo(50,56,76,18);g.stroke();g.beginPath();g.arc(50,34,9,0,7);g.fill();},
  pull(g,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(50,24,15,0,7);g.stroke();g.setLineDash([9,8]);P(g,[[50,40],[50,66]]);g.stroke();g.setLineDash([]);P(g,[[26,62],[50,92],[74,62]],1);g.fill();},
  spurt(g,c){g.fillStyle=c;P(g,[[50,6],[82,40],[62,40],[62,62],[38,62],[38,40],[18,40]],1);g.fill();for(const [y,h] of[[69,9],[84,7]]){rr(g,38,y,24,h,2);g.fill();}},
  rope(g,c){g.strokeStyle=c;g.lineWidth=9;g.lineCap='round';g.beginPath();g.ellipse(50,42,30,26,0,0,7);g.stroke();g.beginPath();g.ellipse(50,42,14,12,0,0,7);g.stroke();g.beginPath();g.moveTo(72,60);g.quadraticCurveTo(86,82,62,92);g.stroke();},
  flag(g,c){g.fillStyle=c;rr(g,24,8,8,86,3);g.fill();P(g,[[34,12],[84,28],[34,50]],1);g.fill();},
  peak(g,c){g.fillStyle=c;P(g,[[4,86],[40,20],[58,50],[68,36],[96,86]],1);g.fill();},
  cards(g,c){g.fillStyle=c;g.save();g.translate(40,54);g.rotate(-.25);rr(g,-22,-32,40,60,7);g.fill();g.restore();g.save();g.translate(64,52);g.rotate(.18);g.globalCompositeOperation='destination-out';rr(g,-26,-36,48,68,9);g.fill();g.globalCompositeOperation='source-over';rr(g,-21,-31,38,58,7);g.fill();g.restore();},
  die(g,c){g.fillStyle=c;rr(g,12,12,76,76,16);g.fill();g.globalCompositeOperation='destination-out';for(const [x,y] of[[32,32],[68,32],[50,50],[32,68],[68,68]]){g.beginPath();g.arc(x,y,8,0,7);g.fill();}g.globalCompositeOperation='source-over';},
  blizzard(g,c){g.strokeStyle=c;g.lineWidth=8;g.lineCap='round';for(let i=0;i<3;i++){g.save();g.translate(50,50);g.rotate(i*Math.PI/3);P(g,[[0,-42],[0,42]]);g.stroke();for(const s of[-1,1]){P(g,[[-13,s*36],[0,s*24],[13,s*36]]);g.stroke();}g.restore();}},
  clear(g,c){g.fillStyle=c;g.strokeStyle=c;g.beginPath();g.arc(50,50,20,0,7);g.fill();g.lineWidth=8;g.lineCap='round';for(let i=0;i<8;i++){const a=i*Math.PI/4;P(g,[[50+Math.cos(a)*31,50+Math.sin(a)*31],[50+Math.cos(a)*43,50+Math.sin(a)*43]]);g.stroke();}},
  rock(g,c){g.fillStyle=c;P(g,[[36,40],[60,30],[82,46],[84,72],[62,90],[34,84],[22,62]],1);g.fill();g.strokeStyle=c;g.lineWidth=7;g.lineCap='round';for(const [x,y] of[[30,10],[52,4],[74,12]]){P(g,[[x,y],[x-4,y+16]]);g.stroke();}},
  belay(g,c){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(36,92);g.lineTo(36,30);g.arc(50,30,14,Math.PI,0);g.lineTo(64,50);g.stroke();P(g,[[46,56],[64,28],[82,56]],1);g.fill();rr(g,24,66,24,14,4);g.fill();},
  forecast(g,c){g.fillStyle=c;const d=(x,y,a,p)=>{g.save();g.translate(x,y);g.rotate(a);rr(g,-19,-19,38,38,8);g.fill();g.globalCompositeOperation='destination-out';for(const[q,r]of p){g.beginPath();g.arc(q,r,5,0,7);g.fill();}g.restore();};d(30,62,-.2,[[-8,-8],[8,8]]);d(71,62,.2,[[-9,-9],[0,0],[9,9]]);g.beginPath();g.arc(38,22,11,0,7);g.arc(54,17,14,0,7);g.arc(68,24,10,0,7);g.fill();rr(g,28,20,50,14,7);g.fill();},
  fog(g,c){g.strokeStyle=c;g.lineWidth=9;g.lineCap='round';[[20,30,70],[34,48,90],[10,66,64],[30,84,80]].forEach(([a,y,b])=>{P(g,[[a,y],[b,y]]);g.stroke();});},
  home(g,c){g.fillStyle=c;P(g,[[50,10],[94,50],[80,50],[80,90],[58,90],[58,62],[42,62],[42,90],[20,90],[20,50],[6,50]],1);g.fill();},
  log(g,c){g.fillStyle=c;for(const y of[20,44,68]){rr(g,12,y,14,13,4);g.fill();rr(g,34,y,54,13,4);g.fill();}},
  gear(g,c){g.fillStyle=c;g.save();g.translate(50,50);for(let i=0;i<8;i++){g.rotate(Math.PI/4);rr(g,-9,-44,18,22,4);g.fill();}g.beginPath();g.arc(0,0,31,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,0,13,0,7);g.fill();g.restore();},
  full(g,c){g.strokeStyle=c;g.lineWidth=10;g.lineCap='round';g.lineJoin='round';[[[12,34],[12,12],[34,12]],[[66,12],[88,12],[88,34]],[[88,66],[88,88],[66,88]],[[34,88],[12,88],[12,66]]].forEach(p=>{P(g,p);g.stroke();});},
  chat(g,c){g.fillStyle=c;rr(g,8,14,84,56,16);g.fill();P(g,[[28,64],[28,92],[56,66]],1);g.fill();},
  wait(g,c){g.fillStyle=c;for(const x of[20,50,80]){g.beginPath();g.arc(x,50,10,0,7);g.fill();}},
  check(g,c){g.strokeStyle=c;g.lineWidth=15;g.lineCap='round';g.lineJoin='round';P(g,[[16,54],[40,78],[84,24]]);g.stroke();},
  hand(g,c){g.fillStyle='#fff';g.strokeStyle='#1c2440';g.lineWidth=6;g.lineJoin='round';g.beginPath();g.moveTo(36,60);g.lineTo(36,14);g.arc(44,14,8,Math.PI,0);g.lineTo(52,42);g.lineTo(80,49);g.quadraticCurveTo(88,52,86,62);g.lineTo(80,86);g.quadraticCurveTo(78,94,68,94);g.lineTo(48,94);g.quadraticCurveTo(40,94,34,86);g.lineTo(16,64);g.quadraticCurveTo(12,56,20,53);g.quadraticCurveTo(27,51,36,60);g.closePath();g.fill();g.stroke();},
  skull(g,c){g.fillStyle=c;g.strokeStyle=c;g.lineWidth=10;g.lineCap='round';P(g,[[30,8],[30,52]]);g.stroke();P(g,[[54,16],[54,60]]);g.stroke();P(g,[[14,48],[30,74],[46,48]],1);g.fill();P(g,[[38,60],[54,92],[70,60]],1);g.fill();},
  online(g,c){g.fillStyle=c;g.strokeStyle=c;g.lineWidth=7;P(g,[[50,24],[22,76],[78,76]],1);g.stroke();for(const [x,y] of[[50,22],[22,76],[78,76]]){g.beginPath();g.arc(x,y,14,0,7);g.fill();}}
};
const cache={};
function icon(name,color,size){ // data URL
  const k=name+color+size;if(cache[k])return cache[k];const c=mk(size,size),g=c.getContext('2d');g.scale(size/100,size/100);ICON[name](g,color);return cache[k]=c.toDataURL();
}
function drawIcon(g,name,x,y,s,c){ // 切り抜きが下地を消さないよう別キャンバスに描く
  const t=mk(Math.ceil(s*2),Math.ceil(s*2)),q=t.getContext('2d');q.scale(s/50,s/50);ICON[name](q,c);g.drawImage(t,x,y,s,s);
}

/* ---- 登山家コマ。足もとが(0,0)、高さ約48 ---- */
function climber(g,pi,o){
  o=o||{};const C=PC[pi],t=o.t||0,climb=o.climb||0,fall=o.fall||0,bob=fall?0:Math.sin(t*2.2+pi)*.7;
  g.save();if(fall)g.rotate(Math.sin(t*22)*.5+fall);g.lineJoin='round';g.lineCap='round';
  if(!fall&&!o.noShadow){g.fillStyle='rgba(16,22,48,.28)';g.beginPath();g.ellipse(0,0,14,4,0,0,7);g.fill();}
  const ink='#161c36',sw=Math.sin(climb*Math.PI*2)*5;
  g.translate(0,bob*.4);
  // ザック
  g.fillStyle=C.d;g.strokeStyle=ink;g.lineWidth=2;rr(g,-14,-31,12,20,4);g.fill();g.stroke();
  g.fillStyle='#e8dcc0';rr(g,-15,-35,13,6,3);g.fill();g.stroke();
  // 足
  g.lineWidth=7.5;g.strokeStyle=ink;P(g,[[-4,-13],[-5-sw*.4,-3]]);g.stroke();P(g,[[4,-13],[6+sw*.4,-3-Math.abs(sw)*.6]]);g.stroke();
  g.lineWidth=4.6;g.strokeStyle='#39456f';P(g,[[-4,-13],[-5-sw*.4,-4]]);g.stroke();P(g,[[4,-13],[6+sw*.4,-4-Math.abs(sw)*.6]]);g.stroke();
  g.fillStyle='#5b3a26';g.strokeStyle=ink;g.lineWidth=1.6;rr(g,-10-sw*.4,-5,10,5.5,2);g.fill();g.stroke();rr(g,2+sw*.4,-5-Math.abs(sw)*.6,10,5.5,2);g.fill();g.stroke();
  // 体
  g.lineWidth=2;const bg=g.createLinearGradient(-9,0,10,0);bg.addColorStop(0,C.d);bg.addColorStop(.45,C.c);bg.addColorStop(1,C.l);g.fillStyle=bg;rr(g,-9,-31,19,20,7);g.fill();g.stroke();
  g.strokeStyle='#fff';g.lineWidth=2;P(g,[[-8,-14.5],[9,-14.5]]);g.stroke();
  // うで・ピッケル
  g.save();g.translate(9,-26);g.rotate(fall?-1:-.5-climb*.9);
  g.strokeStyle=ink;g.lineWidth=7;P(g,[[0,0],[9,1]]);g.stroke();g.strokeStyle=C.c;g.lineWidth=4;P(g,[[0,0],[8,1]]);g.stroke();
  g.strokeStyle='#8a5a2c';g.lineWidth=2.6;P(g,[[10,8],[11,-14]]);g.stroke();g.strokeStyle='#dfe8f2';g.lineWidth=3;g.beginPath();g.moveTo(4,-13);g.quadraticCurveTo(12,-18,19,-11);g.stroke();g.restore();
  // 頭
  g.fillStyle='#f6cfa6';g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.arc(1,-37,8.6,0,7);g.fill();g.stroke();
  g.fillStyle='#1d2747';rr(g,-1,-39.5,11,5.4,2.6);g.fill();g.fillStyle='#7fd4ee';rr(g,1,-38.6,7.6,3.2,1.6);g.fill();
  g.fillStyle=C.c;g.beginPath();g.arc(0.4,-40,9.6,Math.PI*1.02,Math.PI*1.98);g.quadraticCurveTo(12,-38,10,-39.6);g.lineTo(-9,-39.6);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.arc(.4,-40,6,Math.PI*1.15,Math.PI*1.6);g.stroke();
  g.fillStyle='#ffe9a8';g.beginPath();g.arc(7,-43.6,2.3,0,7);g.fill();
  g.restore();
}

/* ---- カード 240×336 ---- */
const CW=240,CH=336;
function fit(g,t,w,size,font){g.font=font.replace('$',size);while(g.measureText(t).width>w&&size>8){size-=1;g.font=font.replace('$',size);}return size;}
function wrap(g,t,x,y,w,lh,max){let l='',n=0;const NG='、。)」！？ー';for(let i=0;i<t.length;i++){const ch=t[i];if(g.measureText(l+ch).width>w&&!NG.includes(ch)){const k=/[0-9−+]$/.test(l)?l.slice(-1):'';g.fillText(k?l.slice(0,-1):l,x,y+n*lh);l=k;n++;}l+=ch;}g.fillText(l,x,y+n*lh);return n+1;}
function scene(g,x,y,w,h,seed,cols,hi){ // カードの絵の山
  g.save();rr(g,x,y,w,h,12);g.clip();const s=g.createLinearGradient(0,y,0,y+h);s.addColorStop(0,cols[0]);s.addColorStop(1,cols[1]);g.fillStyle=s;g.fillRect(x,y,w,h);
  const R=rng(seed);for(let k=0;k<3;k++){const c=mix(cols[1],cols[2],.35+.32*k);let px=x-10;const base=y+h*(.42+k*.17);const pts=[[x-10,y+h]];while(px<x+w+30){pts.push([px,base-R()*h*.24]);px+=18+R()*22;pts.push([px,base+R()*h*.1]);px+=12+R()*16;}pts.push([x+w+30,y+h]);g.fillStyle=c;P(g,pts,1);g.fill();}
  if(hi)hi();g.restore();
}
function cardFace(code){
  const n=E.num(code),sk=E.isSkill(code),c=mk(CW,CH),g=c.getContext('2d');
  if(!sk){
    g.fillStyle='#1c2440';rr(g,0,0,CW,CH,24);g.fill();g.fillStyle='#fbf6ea';rr(g,6,6,CW-12,CH-12,19);g.fill();
    g.fillStyle=NC[n];rr(g,6,6,CW-12,120,19);g.fill();g.fillRect(6,60,CW-12,66);
    g.fillStyle='#fff';g.font='100px '+FD;g.textBaseline='middle';g.textAlign='left';g.fillText(n,20,66);
    drawIcon(g,'foot',142,24,78,'rgba(255,255,255,.96)');
    scene(g,18,138,CW-36,134,n*31,['#ffe1b8','#f7b98a','#6d5a7d'],()=>{
      // 段の数=登るマス数
      for(let i=0;i<=n;i++){const x=30+i*(158/n),y=260-i*(58/n);g.fillStyle='#33405f';P(g,[[x-6,y],[x+26,y],[x+20,y+9],[x-2,y+9]],1);g.fill();g.fillStyle='#fff';g.fillRect(x-6,y-3,32,4);}
      g.save();g.translate(30+158+9,260-58-3);g.scale(1.15,1.15);climber(g,0,{noShadow:1});g.restore();
      g.strokeStyle='#e5383b';g.lineWidth=4;g.lineCap='round';g.setLineDash([2,9]);P(g,[[40,250],[186,188]]);g.stroke();});
    g.setLineDash([]);
    g.fillStyle='#1c2440';g.textAlign='center';g.font='32px '+FD;g.fillText('登攀',78,304);g.fillStyle=NC[n];g.font='34px '+FD;g.fillText('+'+n,166,303);
  }else{
    const S=E.SKILLS[n];g.fillStyle='#f4c542';rr(g,0,0,CW,CH,24);g.fill();g.fillStyle='#20264d';rr(g,7,7,CW-14,CH-14,18);g.fill();
    // 稲妻もよう
    g.save();rr(g,7,7,CW-14,CH-14,18);g.clip();g.fillStyle='rgba(244,197,66,.09)';for(let i=-1;i<4;i++)P(g,[[i*80+50,0],[i*80+110,0],[i*80+40,CH],[i*80-20,CH]],1),g.fill();g.restore();
    g.fillStyle='#ffd95e';g.font='100px '+FD;g.textBaseline='middle';g.textAlign='left';g.fillText(n,20,66);
    drawIcon(g,'bolt',146,22,82,'#ffd95e');
    g.fillStyle='#343d78';rr(g,18,126,CW-36,112,14);g.fill();
    const gl=g.createRadialGradient(120,182,8,120,182,90);gl.addColorStop(0,'rgba(127,212,238,.5)');gl.addColorStop(1,'rgba(127,212,238,0)');g.fillStyle=gl;rr(g,18,126,CW-36,112,14);g.fill();
    drawIcon(g,S.icon,72,134,96,'#fff');
    g.textAlign='center';g.fillStyle='#fff';fit(g,S.name,206,30,'$px '+FD);g.fillText(S.name,120,266);
    g.fillStyle='#ffd95e';rr(g,40,286,160,30,15);g.fill();g.fillStyle='#20264d';g.font='900 19px '+FZ;g.fillText(S.tag+'・進まない',120,302);if(g.measureText(S.tag+'・進まない').width>152){g.fillStyle='#ffd95e';rr(g,20,286,200,30,15);g.fill();g.fillStyle='#20264d';g.fillText(S.tag+'・進まない',120,302);}
  }
  return c;
}
function cardBack(){const c=mk(CW,CH),g=c.getContext('2d');g.fillStyle='#fbf6ea';rr(g,0,0,CW,CH,24);g.fill();g.fillStyle='#26305c';rr(g,9,9,CW-18,CH-18,17);g.fill();g.save();rr(g,9,9,CW-18,CH-18,17);g.clip();
  g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=3;for(let i=0;i<11;i++){g.beginPath();for(let x=0;x<=CW;x+=12)g.lineTo(x,30+i*32+Math.sin(x/34+i*.9)*9);g.stroke();}
  g.fillStyle='#ff7a45';g.beginPath();g.arc(120,132,54,0,7);g.fill();g.fillStyle='#fbf6ea';P(g,[[28,226],[98,112],[126,156],[144,132],[212,226]],1);g.fill();g.fillStyle='#8fb6d6';P(g,[[98,112],[126,156],[112,226],[86,226],[104,170]],1);g.fill();P(g,[[144,132],[212,226],[168,226]],1);g.fill();
  g.strokeStyle='#e5383b';g.lineWidth=7;g.beginPath();g.moveTo(8,262);g.bezierCurveTo(80,220,150,310,232,250);g.stroke();g.restore();return c;}
const EVC={blizzard:['#5b7ba8','#c4d8ea'],clear:['#2f9bd8','#ffe59a'],rock:['#8a5a44','#e0b08a'],belay:['#2f8f74','#bfe8cf'],fog:['#76809a','#dde2ea'],forecast:['#6a4f9a','#f0b98a']};
function eventFace(id){const V=E.EVENTS[id],C=EVC[id],c=mk(CW,CH),g=c.getContext('2d');g.fillStyle='#fff';rr(g,0,0,CW,CH,24);g.fill();g.fillStyle='#1c2440';rr(g,6,6,CW-12,CH-12,19);g.fill();
  scene(g,16,16,CW-32,176,id.length*77,[C[0],C[1],'#26305c'],()=>{g.fillStyle='rgba(28,36,64,.45)';g.beginPath();g.arc(120,100,60,0,7);g.fill();});drawIcon(g,V.icon,74,54,92,'#fff');
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';fit(g,V.name,210,29,'$px '+FD);g.fillText(V.name,120,216);
  g.fillStyle='#dfe6f5';g.font='900 18px '+FZ;g.textAlign='left';wrap(g,V.text,20,246,202,23);return c;}
function eventBack(){const c=mk(CW,CH),g=c.getContext('2d');g.fillStyle='#fff';rr(g,0,0,CW,CH,24);g.fill();g.fillStyle='#2f8fb8';rr(g,9,9,CW-18,CH-18,17);g.fill();drawIcon(g,'clear',50,60,90,'rgba(255,255,255,.95)');drawIcon(g,'blizzard',110,150,100,'rgba(255,255,255,.95)');return c;}

/* ---- 崖 ---- */
const W=400,STEP=42,TRI=[0,1,2,3,2,1];
const cellX=i=>70+87*TRI[((i%6)+6)%6],cellY=i=>-i*STEP;
const BANDS={A:{lit:[[0,'#d98a5c'],[.28,'#c98a6a'],[.46,'#8fb4cf'],[.68,'#a9d3e8'],[.8,'#eef4fb'],[1,'#ffffff']],dark:[[0,'#5d3550'],[.28,'#5f4668'],[.46,'#3f6793'],[.68,'#5688b4'],[.8,'#a3bcdc'],[1,'#b7cbe6']]},
  B:{lit:[[0,'#8b8795'],[.28,'#8590a3'],[.46,'#8aa7be'],[.68,'#a9c4d6'],[.8,'#dfe8f0'],[1,'#f2f6fa']],dark:[[0,'#33354f'],[.28,'#3a4562'],[.46,'#3d5876'],[.68,'#58779a'],[.8,'#8ba2be'],[1,'#a0b4cd']]}};
const cliffCache={};
function cliff(goal,mode){ // {img, x, y, s}
  const key=goal+mode;if(cliffCache.key===key)return cliffCache.v;
  const top=cellY(goal+E.OVER)-90,bot=150,x0=-150,x1=W+150,S=1.6,w=x1-x0,h=bot-top,c=mk(w*S,h*S),g=c.getContext('2d'),R=rng(goal*7+(mode==='B'?991:5));
  g.scale(S,S);g.translate(-x0,-top);const alt=y=>Math.max(0,Math.min(1,-y/(goal*STEP)*.94));
  const edge=(y,side)=>{const u=(y-top)/h,ta=Math.min(1,.42+u*4.2);const j=Math.sin(y*.021+side*2)*16+Math.sin(y*.057+side*5)*9;return W/2+side*((W/2+72+u*46)*ta+j);};
  // 岩の面
  const gy=30,gx=34,nx=Math.ceil(w/gx)+1,ny=Math.ceil(h/gy)+1,pt=[];
  for(let j=0;j<ny;j++){pt[j]=[];for(let i=0;i<nx;i++){const y=top+j*gy+(j?R()*20-10:0),x=x0+i*gx+(j%2?gx/2:0)+R()*20-10;pt[j][i]=[x,y,R()];}}
  const sil=[];for(let y=top+6;y<=bot;y+=16)sil.push([edge(y,-1)+(R()-.5)*8,y]);const rt=[];for(let y=top+6;y<=bot;y+=16)rt.push([edge(y,1)+(R()-.5)*8,y]);
  const outline=sil.concat(rt.reverse());
  g.save();P(g,[[W/2-26,top+18],...sil.slice(1),...rt.slice(0,-1),[W/2+30,top+12]],1);g.clip();
  const B=BANDS[mode];
  const tri=(a,b,d)=>{const cx=(a[0]+b[0]+d[0])/3,cy=(a[1]+b[1]+d[1])/3,t=Math.min(1,Math.max(0,alt(cy)+(a[2]-.5)*.07));
    const nxl=(a[2]*1.1+b[2]*.6-d[2]*.9)*.55+.34-(cx-W/2)/w*.75;const l=Math.max(0,Math.min(1,nxl));
    g.fillStyle=g.strokeStyle=mix(ramp(B.dark,t),ramp(B.lit,t),l);g.lineWidth=.8;P(g,[a,b,d],1);g.fill();g.stroke();};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=j%2,a=pt[j][i],b=pt[j][i+1],d=pt[j+1][i],e=pt[j+1][i+1];if(o){tri(a,b,e);tri(a,d,e);}else{tri(a,b,d);tri(b,d,e);}}
  // 割れ目・つらら・雪だまり
  for(let k=0;k<goal*3;k++){const y=bot-R()*h,x=x0+R()*w,t=alt(y);g.strokeStyle=t<.42?'rgba(40,20,46,.35)':'rgba(255,255,255,.4)';g.lineWidth=1+R()*1.4;let px=x,py=y;g.beginPath();g.moveTo(px,py);for(let q=0;q<4;q++){px+=(R()-.5)*22;py+=8+R()*12;g.lineTo(px,py);}g.stroke();}
  for(let k=0;k<goal*2.2;k++){const y=bot-R()*h,x=x0+R()*w,t=alt(y);if(R()>.25+t*1.1)continue;const ww=14+R()*34;g.fillStyle='rgba(255,255,255,'+(.55+t*.35)+')';g.beginPath();g.moveTo(x-ww,y+3);g.quadraticCurveTo(x,y-9,x+ww,y+1);g.quadraticCurveTo(x+ww*.3,y+7,x-ww,y+3);g.fill();
    if(t>.4&&t<.85){g.fillStyle='rgba(214,240,252,.8)';for(let q=0;q<4;q++){const ix=x-ww*.7+q*ww*.4,il=8+R()*18;P(g,[[ix-3,y+2],[ix+3,y+2],[ix,y+il]],1);g.fill();}}}
  // 横の陰影
  const sh=g.createLinearGradient(x0,0,x1,0);sh.addColorStop(0,'rgba(255,220,180,.16)');sh.addColorStop(.5,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(14,18,50,.42)');g.fillStyle=sh;g.fillRect(x0,top,w,h);
  g.restore();
  g.strokeStyle='rgba(20,24,52,.55)';g.lineWidth=2.5;P(g,[[W/2-26,top+18],...sil.slice(1)]);g.stroke();
  // 道すじ
  g.setLineDash([2,8]);g.lineCap='round';g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();for(let i=0;i<=goal+E.OVER;i++)g.lineTo(cellX(i),cellY(i)+4);g.stroke();g.setLineDash([]);
  // 足場
  for(let i=goal+E.OVER;i>=0;i--)ledge(g,i,goal,mode,R);
  // ベースキャンプ
  g.save();g.translate(cellX(0)+76,cellY(0)+40);g.fillStyle='#ff7a45';g.strokeStyle='#1c2440';g.lineWidth=2.5;g.lineJoin='round';P(g,[[-34,20],[0,-26],[34,20]],1);g.fill();g.stroke();g.fillStyle='#c94f24';P(g,[[0,-26],[34,20],[12,20]],1);g.fill();g.stroke();g.fillStyle='#1c2440';P(g,[[0,-10],[-9,20],[9,20]],1);g.fill();g.restore();
  const v={img:c,x:x0,y:top,w,h};cliffCache.key=key;cliffCache.v=v;return v;
}
function ledge(g,i,goal,mode,R){
  const x=cellX(i),y=cellY(i),t=i/goal,isG=i===goal,over=i>goal,w=isG?47:over?29:36;
  const snow=t>.3||mode==='B';
  g.save();g.translate(x,y);g.lineJoin='round';
  g.fillStyle='rgba(16,16,48,.3)';P(g,[[-w+4,10],[w+6,10],[w-6,27],[-w+14,27]],1);g.fill();
  const front=isG?'#c23b22':over?'#8ea7c9':ramp([[0,'#6b3f4a'],[.4,'#4a5f8c'],[.75,'#5f88b5'],[1,'#7da0c8']],t),topc=isG?'#ffd95e':over?'#fff':ramp([[0,'#f0b586'],[.35,'#dfe3ea'],[1,'#ffffff']],t);
  g.strokeStyle='#1c2440';g.lineWidth=2.2;
  g.fillStyle=front;P(g,[[-w,2],[w,2],[w-7,20],[4,23],[-w+8,19]],1);g.fill();g.stroke();
  g.fillStyle=topc;P(g,[[-w,2],[-w+9,-6],[w-7,-6],[w,2],[w*.4,5],[-w*.2,4]],1);g.fill();g.stroke();
  if(snow&&!isG){g.fillStyle='#fff';g.beginPath();g.moveTo(-w,1);g.quadraticCurveTo(-w*.5,-10,0,-6);g.quadraticCurveTo(w*.6,-10,w,1);g.quadraticCurveTo(w*.6,6,w*.3,3);g.quadraticCurveTo(-w*.3,8,-w,1);g.fill();}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='rgba(20,26,54,.75)';g.lineWidth=3.5;
  g.font=(isG?'17px ':over?'12px ':'15px ')+FD;const s=over?'+'+(i-goal):i===0?'0':String(i);g.strokeText(s,0,13);g.fillText(s,0,13);
  if(isG){g.strokeStyle='#1c2440';g.lineWidth=4;P(g,[[38,0],[38,-62]]);g.stroke();g.strokeStyle='#fff';g.lineWidth=1.6;g.stroke();}
  g.restore();
}
/* 遠くの山なみ(横に繰り返せる) */
function range(seed,cols,h,rough){const c=mk(1024,h),g=c.getContext('2d'),R=rng(seed),pts=[];let n=16;for(let i=0;i<n;i++)pts.push([i*1024/n+(R()-.5)*30,h*(.12+R()*.5*rough)]);pts[0][0]=0;
  const q=[];for(let i=0;i<=n;i++){const a=i===n?[1024,pts[0][1]]:pts[i],nx=i===n?null:(i===n-1?[1024,pts[0][1]]:pts[i+1]);q.push(a);if(nx)q.push([(a[0]+nx[0])/2+(R()-.5)*16,Math.max(a[1],nx[1])+h*(.08+R()*.16)]);}
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,cols[0]);gr.addColorStop(1,cols[1]);g.fillStyle=gr;P(g,[[0,h],...q,[1024,h]],1);g.fill();
  for(let i=0;i<q.length;i+=2){const p=q[i],b=q[i+1]||q[1];if(!b)continue;const nx=i?q[i-1]:null;g.fillStyle=cols[2];P(g,[p,[p[0]+(b[0]-p[0])*.75,p[1]+(b[1]-p[1])*.75],[p[0]+8,p[1]+h*.09],[p[0]+2,p[1]+h*.2],[p[0]-7,p[1]+h*.1],nx?[p[0]+(nx[0]-p[0])*.4,p[1]+(nx[1]-p[1])*.4]:p],1);g.fill();}
  return c;}
/* ロゴ。文字が斜面を登っていく */
function logo(w){
  const S=2,H=w*.62,c=mk(w*S,H*S),g=c.getContext('2d');g.scale(S*w/360,S*w/360);
  const chars=[...'クライム'],draw=(row,oy,sz,dx,fill)=>chars.forEach((ch,i)=>{const x=dx+i*sz*.93,y=oy-i*sz*.17;g.save();g.translate(x,y);g.rotate(-.1+(i%2?.05:-.04));g.font=sz+'px '+FD;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.strokeStyle='#141a38';g.lineWidth=sz*.3;g.strokeText(ch,0,4);g.strokeStyle='#fff';g.lineWidth=sz*.13;g.strokeText(ch,0,0);
    const gr=g.createLinearGradient(0,-sz*.5,0,sz*.5);fill.forEach((f,k)=>gr.addColorStop(f[0],f[1]));g.fillStyle=gr;g.fillText(ch,0,0);g.restore();});
  // 後ろの峰
  g.fillStyle='#141a38';P(g,[[6,214],[150,50],[196,92],[262,8],[356,214]],1);g.fill();g.fillStyle='#3a5fa0';P(g,[[24,206],[150,62],[196,104],[262,22],[344,206]],1);g.fill();g.fillStyle='#fff';P(g,[[262,22],[234,60],[250,56],[258,74],[272,58],[288,72],[282,62]],1);g.fill();P(g,[[150,62],[126,90],[142,86],[150,102],[162,86],[172,88]],1);g.fill();
  draw(0,112,66,62,[[0,'#fff3c9'],[.5,'#ffc24a'],[1,'#ff7a45']]);draw(1,182,66,96,[[0,'#e8fbff'],[.55,'#7fd4ee'],[1,'#2f7de1']]);
  // ロープと登山家
  g.strokeStyle='#141a38';g.lineWidth=8;g.lineCap='round';const rp=()=>{g.beginPath();g.moveTo(18,196);g.bezierCurveTo(4,150,40,150,34,86);g.bezierCurveTo(60,60,180,70,268,22);g.stroke();};
  g.save();g.translate(28,72);g.scale(1.02,1.02);climber(g,0,{noShadow:1,climb:.3});g.restore();
  g.save();g.translate(262,24);g.strokeStyle='#141a38';g.lineWidth=5;P(g,[[0,0],[0,-20]]);g.stroke();g.fillStyle='#e5383b';g.lineWidth=2.5;P(g,[[1,-20],[26,-13],[1,-5]],1);g.fill();g.stroke();g.restore();
  return c;}
return{PC,NC,FD,FZ,mk,rr,rng,mix,ramp,ICON,icon,drawIcon,climber,cardFace,cardBack,eventFace,eventBack,cliff,range,logo,cellX,cellY,W,STEP,P,fit,wrap};
})();
