/* 崖ボードの描画とカメラ */
const Board=(()=>{
const {cellX,cellY,W,STEP,P}=ART;
let cv,g,dpr=1,vw=0,vh=0,rect={x:0,y:0,w:100,h:100};
const S={goal:28,mode:'A',n:0,tok:[],m:3,eff:[],fog:false,me:-1,preview:null,active:-1,light:false,title:true,names:[],t:0,marks:[]};
const cam={x:200,y:-200,z:1},tgt={x:200,y:-200,z:1};let manual=false,shake=0;
let ropes=[],parts=[],flakes=[],texts=[],clouds=[],ranges={};
const now=()=>performance.now();
const ease=t=>t<.5?2*t*t:1-(2-2*t)*(2-2*t)/2,out=t=>1-(1-t)**3;

function init(el){cv=el;g=cv.getContext('2d');resize();addEventListener('resize',resize);
  for(let i=0;i<90;i++)flakes.push({x:Math.random(),y:Math.random(),s:.6+Math.random()*2.2,v:.4+Math.random()});
  for(let i=0;i<9;i++)clouds.push({x:Math.random(),y:Math.random(),s:.6+Math.random()*.9,v:.2+Math.random()*.5});
  ranges.A=[ART.range(11,['#8a7fb0','#c9a7b8','rgba(255,255,255,.55)'],300,1),ART.range(23,['#4c5a92','#7d7fae','rgba(255,240,225,.5)'],260,.9)];
  ranges.B=[ART.range(11,['#6f7f97','#98a5b6','rgba(255,255,255,.35)'],300,1),ART.range(23,['#435270','#66758e','rgba(255,255,255,.3)'],260,.9)];
  bind();requestAnimationFrame(loop);}
function resize(){dpr=Math.min(S.light?1.25:2,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*dpr;cv.height=vh*dpr;cv.style.width=vw+'px';cv.style.height=vh+'px';}
function setRect(r){rect=r;if(!manual)refocus();}
let last=null;function refocus(){if(last)last();}

function setup(o){Object.assign(S,{goal:o.goal,mode:o.mode,n:o.pos.length,m:o.m,me:o.me,names:o.names,fog:false,preview:null,active:-1,title:false,marks:[]});ART.cliff(S.goal,S.mode);
  S.tok=o.pos.map((p,i)=>({cell:p,x:0,y:0,climb:0,fall:0,busy:false,hidden:false}));S.mods=o.pos.map(()=>0);S.plus=-1;S.tok.forEach((t,i)=>{const q=slot(i);t.x=q.x;t.y=q.y;});ropes=[];parts=[];texts=[];manual=false;}
function slot(i,cell){const c=cell==null?S.tok[i].cell:cell,mates=S.tok.map((t,j)=>j).filter(j=>j===i||S.tok[j].cell===c),k=mates.indexOf(i),n=mates.length,off=[[0],[-15,15],[-22,0,22],[-27,-9,9,27]][n-1][k];return{x:cellX(c)+off,y:cellY(c)-2+(n>2&&k%2?3:0)};}
/* その人が登るときのロープ制限。ロープの上側の人の値を、ロープの数字に使う */
const limOf=i=>Math.max(1,S.m-((S.mods&&S.mods[i])||0))+(S.plus===i?2:0);
function setPos(pos){pos.forEach((p,i)=>S.tok[i].cell=p);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function tween(ms,fn){const t0=now();S.tw=S.tw||[];const w={t0,ms,fn};S.tw.push(w);return sleep(ms).then(()=>{if(!w.done){w.done=true;fn(1);}});}

/* ---- 動き ---- */
async function hop(i,to,ms,onStep){const T=S.tok[i];T.busy=true;const dir=Math.sign(to-T.cell);
  while(T.cell!==to){const x0=T.x,y0=T.y;T.cell+=dir;const q=slot(i);if(onStep)onStep(T.cell);
    await tween(ms,t=>{const e=ease(t);T.x=x0+(q.x-x0)*e;T.y=y0+(q.y-y0)*e-Math.sin(t*Math.PI)*16;T.climb=t;});T.climb=0;dust(T.x,T.y,4);}
  T.busy=false;}
async function fall(list,ms){ // [{p,to}]
  list.forEach(f=>{const T=S.tok[f.p];T.busy=true;f.x0=T.x;f.y0=T.y;T.cell=f.to;});const q=list.map(f=>slot(f.p));
  let k=0;await tween(ms,t=>{const e=t*t*(3-2*t);list.forEach((f,j)=>{const T=S.tok[f.p];T.fall=t<1?.6+Math.sin(t*30)*.3:0;const jit=t<.95?Math.sin(t*70+j)*5*(1-t*.5):0;T.x=f.x0+(q[j].x-f.x0)*e+jit;T.y=f.y0+(q[j].y-f.y0)*e;});
    if(!S.light&&++k%3===0)list.forEach(f=>dust(S.tok[f.p].x,S.tok[f.p].y,3,'#c9d6ea'));shake=Math.max(shake,3*(1-t));});
  list.forEach(f=>{const T=S.tok[f.p];T.fall=0;T.busy=false;dust(T.x,T.y,10);});}
async function swap(a,b,ca,cb,ms){const A=S.tok[a],B=S.tok[b],x=[A.x,A.y,B.x,B.y];A.busy=B.busy=true;A.cell=ca;B.cell=cb;const qa=slot(a),qb=slot(b);
  await tween(ms,t=>{const e=ease(t),s=Math.sin(t*Math.PI)*46;A.x=x[0]+(qa.x-x[0])*e-s;A.y=x[1]+(qa.y-x[1])*e;B.x=x[2]+(qb.x-x[2])*e+s;B.y=x[3]+(qb.y-x[3])*e;A.climb=B.climb=t*2;});A.climb=B.climb=0;A.busy=B.busy=false;}
function dust(x,y,n,c){if(S.light)n=Math.ceil(n/3);for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*20,y:y,vx:(Math.random()-.5)*50,vy:-Math.random()*40,g:90,l:.5+Math.random()*.3,a:0,s:2+Math.random()*3,c:c||'#fff'});}
function sparks(x,y){for(let i=0;i<(S.light?6:22);i++){const a=Math.random()*6.3,v=60+Math.random()*150;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,g:200,l:.35+Math.random()*.35,a:0,s:1.5+Math.random()*2.5,c:S.mode==='B'?'#fff':['#ffd95e','#ff7a45','#fff'][i%3]});}}
function twang(i){const T=S.tok[i];sparks(T.x-4,T.y-14);ropes.forEach(r=>{if(r.a===i||r.b===i)r.pluck=1;});shake=Math.max(shake,5);}
function float(i,txt,c){if(typeof i==='number'&&hiddenTok(i))return;const T=typeof i==='number'?S.tok[i]:i;texts.push({x:T.x,y:T.y-54,txt,c:c||'#fff',a:0});}
function confetti(){for(let i=0;i<(S.light?24:110);i++)parts.push({x:cellX(S.goal)+(Math.random()-.5)*80,y:cellY(S.goal)-40,vx:(Math.random()-.5)*280,vy:-120-Math.random()*240,g:170,l:2+Math.random()*1.6,a:0,s:3+Math.random()*4,c:['#ffd95e','#ff7a45','#7fd4ee','#fff','#2fa36b'][i%5],sq:1});}

/* ---- カメラ ---- */
function clampCam(o){const z=o.z,top=cellY(S.goal+E.OVER)-100,bot=110,hh=rect.h/2/z;if(bot-top<hh*2)o.y=(top+bot)/2;else o.y=Math.max(top+hh,Math.min(bot-hh,o.y));const hw=rect.w/2/z,l=-20,r=W+20;if(r-l<=hw*2)o.x=W/2;else o.x=Math.max(l+hw,Math.min(r-hw,o.x));}
const fitW=()=>Math.min(1.25,rect.w/(W+24));
const minZ=()=>Math.min(rect.w/(W+40),rect.h/(STEP*(S.goal+E.OVER)+190));
function go(x,y,z){tgt.x=x;tgt.y=y;tgt.z=z;clampCam(tgt);}
function auto(fn){last=fn;if(!manual)fn();}
function focusCell(c,k){manual=false;auto(()=>go(cellX(c)*.4+W/2*.6,cellY(c)-22,Math.max(minZ(),fitW()*(k||1))));}
function focusP(i,k){const c=S.tok[i].cell;manual=false;auto(()=>{const T=S.tok[i];go(T.x*.55+W/2*.45,cellY(T.cell)-30,Math.max(minZ(),Math.min(rect.h/260,fitW()*(k||1.25))));});}
function focusMany(list){manual=false;auto(()=>{const ys=list.map(i=>cellY(S.tok[i].cell)),a=Math.min(...ys)-80,b=Math.max(...ys)+50;const z=Math.max(minZ(),Math.min(fitW(),rect.h/(b-a)));go(W/2,(a+b)/2,z);});}
function focusSpan(a,b){auto(()=>{const y0=cellY(b)-80,y1=cellY(a)+46,z=Math.max(minZ(),Math.min(fitW(),rect.h/(y1-y0)));go(W/2,(y0+y1)/2,z);});}
function all(){manual=false;auto(()=>go(W/2,(cellY(S.goal+E.OVER)-100+110)/2,minZ()));}
const isAll=()=>Math.abs(tgt.z-minZ())<.01;
const toWorld=(px,py)=>({x:(px-rect.x-rect.w/2)/cam.z+cam.x,y:(py-rect.y-rect.h/2)/cam.z+cam.y});
const toScreen=(x,y)=>({x:(x-cam.x)*cam.z+rect.x+rect.w/2,y:(y-cam.y)*cam.z+rect.y+rect.h/2});
const tokScreen=i=>{const T=S.tok[i];return toScreen(T.x,T.y-22);};
let onTap=null;
function bind(){const pt=new Map();let mv=0,t0=0,lt=0,pd=0,pz=1;
  cv.addEventListener('pointerdown',e=>{if(S.title)return;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,{x:e.clientX,y:e.clientY});mv=0;t0=now();if(pt.size===2){const[a,b]=[...pt.values()];pd=Math.hypot(a.x-b.x,a.y-b.y);pz=tgt.z;}});
  cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;mv+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
    if(pt.size===2){const[a,b]=[...pt.values()];manual=true;tgt.z=cam.z=Math.max(minZ(),Math.min(2.6,pz*Math.hypot(a.x-b.x,a.y-b.y)/pd));clampCam(tgt);cam.x=tgt.x;cam.y=tgt.y;}
    else if(mv>8){manual=true;tgt.x-=dx/cam.z;tgt.y-=dy/cam.z;clampCam(tgt);cam.x=tgt.x;cam.y=tgt.y;}});
  const up=e=>{if(!pt.delete(e.pointerId))return;if(mv<9&&now()-t0<350&&e.type==='pointerup'){const w=toWorld(e.clientX,e.clientY);
      if(now()-lt<320){lt=0;manual=true;const big=tgt.z>fitW()*1.3;tgt.z=big?fitW():fitW()*1.8;tgt.x=w.x;tgt.y=w.y;clampCam(tgt);return;}lt=now();
      let hit=-1;S.tok.forEach((T,i)=>{if(!hiddenTok(i)&&Math.abs(T.x-w.x)<20&&w.y<T.y+6&&w.y>T.y-58)hit=i;});if(onTap&&hit>=0)onTap(hit);}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{if(S.title)return;e.preventDefault();manual=true;if(e.ctrlKey||e.metaKey)tgt.z=Math.max(minZ(),Math.min(2.6,tgt.z*Math.exp(-e.deltaY*.01)));else tgt.y+=e.deltaY/cam.z;clampCam(tgt);},{passive:false});}
/* 霧の中では、自分から SIGHT マスより離れた人が見えない */
const hiddenTok=i=>S.fog&&S.me>=0&&i!==S.me&&S.tok[i]&&S.tok[S.me]&&Math.abs(S.tok[i].cell-S.tok[S.me].cell)>E.SIGHT;

/* ---- 描画 ---- */
const SKY={A:[[0,'#ffd0a1','#ff8f6b'],[.22,'#bfe3f2','#ffcfa8'],[.5,'#4aa3df','#bfe6f5'],[.8,'#1d4f9e','#6fb4e6'],[1,'#0b1740','#2f63b4']],B:[[0,'#8d97ab','#b9bfca'],[.5,'#6c7d98','#a4b3c6'],[1,'#27344f','#6c809f']]};
function sky(a,k){const T=SKY[S.mode];for(let i=1;i<T.length;i++)if(a<=T[i][0]){const u=(a-T[i-1][0])/(T[i][0]-T[i-1][0]);return ART.mix(T[i-1][k],T[i][k],Math.max(0,Math.min(1,u)));}return T[T.length-1][k];}
let pt=0;
function loop(ts){requestAnimationFrame(loop);if(document.hidden)return;if(S.light&&ts-pt<32)return;const dt=Math.min(.05,(ts-pt)/1000||.016);pt=ts;S.t+=dt;
  const n=now();(S.tw||[]).forEach(w=>{if(w.done)return;const t=Math.min(1,(n-w.t0)/w.ms);if(t>=1)w.done=true;w.fn(t);});if(S.tw)S.tw=S.tw.filter(w=>!w.done);
  S.tok.forEach((T,i)=>{if(!T.busy){const q=slot(i);T.x+=(q.x-T.x)*Math.min(1,dt*9);T.y+=(q.y-T.y)*Math.min(1,dt*9);}});
  if(S.title){const top=cellY(S.goal);cam.z=Math.max(vw/520,.8);cam.x=W/2;cam.y=top*.5+Math.sin(S.t*.05)*top*.36;tgt.x=cam.x;tgt.y=cam.y;tgt.z=cam.z;}
  else{const k=1-Math.exp(-dt*(S.fast?9:5));cam.x+=(tgt.x-cam.x)*k;cam.y+=(tgt.y-cam.y)*k;cam.z+=(tgt.z-cam.z)*k;}
  draw(dt);}
function draw(dt){
  const a=Math.max(0,Math.min(1,-cam.y/(S.goal*STEP)));g.setTransform(dpr,0,0,dpr,0,0);
  const sg=g.createLinearGradient(0,0,0,vh);sg.addColorStop(0,sky(a,1));sg.addColorStop(1,sky(a,2));g.fillStyle=sg;g.fillRect(0,0,vw,vh);
  if(S.mode==='A'){if(a>.7){g.fillStyle='rgba(255,255,255,'+(a-.7)*2.4+')';for(let i=0;i<60;i++)g.fillRect((i*137.5%1)*vw+(i*97)%vw,(i*61)%(vh*.6),1.6,1.6);}
    const sx=vw*.8,sy=vh*(.62-a*.45),sr=vw>vh?60:40,gl=g.createRadialGradient(sx,sy,sr*.4,sx,sy,sr*5);gl.addColorStop(0,'rgba(255,240,200,.9)');gl.addColorStop(.18,'rgba(255,225,160,.45)');gl.addColorStop(1,'rgba(255,220,160,0)');g.fillStyle=gl;g.fillRect(0,0,vw,vh);}
  const R=ranges[S.mode];R.forEach((im,k)=>{const sc=Math.max(1,vh/800)*(1+k*.2),h=im.height*sc,w=im.width*sc,y=vh*(.45+k*.16)+a*vh*(.42+k*.3),x=-((cam.x-W/2)*.1*(k+1)+k*300+100)%w;if(y<vh)for(let q=x-w;q<vw;q+=w)if(q+w>0)g.drawImage(im,q,y,w+1,h);if(y+h<vh){g.fillStyle=S.mode==='A'?['#c9a7b8','#7d7fae'][k]:['#98a5b6','#66758e'][k];g.fillRect(0,y+h-1,vw,vh-y-h+1);}});
  if(!S.light)cloudLayer(dt,a,.55,.7);
  // 崖
  shake*=Math.exp(-dt*7);const qx=shake>.2?(Math.random()-.5)*shake*2:0,qy=shake>.2?(Math.random()-.5)*shake*2:0;
  const Z=cam.z*dpr;g.setTransform(Z,0,0,Z,((S.title?vw/2:rect.x+rect.w/2)+qx)*dpr-cam.x*Z,((S.title?vh/2:rect.y+rect.h/2)+qy)*dpr-cam.y*Z);
  const C=ART.cliff(S.goal,S.mode);g.fillStyle=S.mode==='A'?'#5d3550':'#33354f';g.beginPath();g.moveTo(-3000,190);g.lineTo(-150,120);g.lineTo(560,112);g.lineTo(3400,190);g.lineTo(3400,3000);g.lineTo(-3000,3000);g.fill();
  g.drawImage(C.img,C.x,C.y,C.w,C.h);
  g.fillStyle=S.mode==='A'?'#f0b586':'#e6edf4';g.beginPath();g.moveTo(-3000,196);g.quadraticCurveTo(-160,96,200,96);g.quadraticCurveTo(560,96,3400,196);g.lineTo(3400,3000);g.lineTo(-3000,3000);g.fill();
  flag();
  if(S.fog){g.setTransform(dpr,0,0,dpr,0,0);fog();g.setTransform(Z,0,0,Z,((rect.x+rect.w/2)+qx)*dpr-cam.x*Z,((rect.y+rect.h/2)+qy)*dpr-cam.y*Z);}
  if(!S.title){marks();drawRopes(dt);tokens();}
  particles(dt);
  g.setTransform(dpr,0,0,dpr,0,0);
  if(!S.title)labels(dt);
  if(!S.light)cloudLayer(dt,a,.16,1.5);
  if(S.mode==='B'||a>.72)snow(dt,S.mode==='B'?1:(a-.72)*2);
  if(S.blizzard&&!S.light){g.fillStyle='rgba(200,220,245,.16)';g.fillRect(0,0,vw,vh);}
}
function flag(){const x=cellX(S.goal)+38,y=cellY(S.goal)-60,t=S.t*4;g.fillStyle='#e5383b';g.strokeStyle='#1c2440';g.lineWidth=2;g.beginPath();g.moveTo(x+2,y);for(let i=0;i<=6;i++)g.lineTo(x+2+i*6,y+i*1.2+Math.sin(t-i*.8)*i*.45);for(let i=6;i>=0;i--)g.lineTo(x+2+i*6,y+24-i*1.2+Math.sin(t-i*.8)*i*.45);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.font='9px '+ART.FD;g.textAlign='left';g.textBaseline='middle';g.fillText('山頂',x+6,y+13);}
function marks(){const pv=S.preview;if(!pv)return;const pl=.55+.45*Math.sin(S.t*5);
  if(pv.cap!=null&&pv.cap<=S.goal+E.OVER){const y=cellY(pv.cap)-STEP*.62;g.strokeStyle='rgba(229,56,59,.95)';g.lineWidth=3;g.setLineDash([9,6]);P(g,[[-8,y],[W+8,y]]);g.stroke();g.setLineDash([]);g.fillStyle='#e5383b';g.beginPath();const lx=cellX(pv.cap)>W/2?6:W-86;g.roundRect(lx,y-11,80,22,11);g.fill();g.fillStyle='#fff';g.font='900 12px '+ART.FZ;g.textAlign='center';g.textBaseline='middle';g.fillText('ロープ '+pv.m,lx+40,y+.5);}
  if(pv.to!=null){const x=cellX(pv.to),y=cellY(pv.to);g.strokeStyle='rgba(255,217,94,'+pl+')';g.lineWidth=5;g.beginPath();g.ellipse(x,y+6,46,22,0,0,7);g.stroke();
    if(pv.label){g.fillStyle='#ffd95e';g.strokeStyle='#1c2440';g.lineWidth=2.5;g.beginPath();g.roundRect(x-24,y-44-pl*3,48,26,13);g.fill();g.stroke();g.fillStyle='#1c2440';g.font='16px '+ART.FD;g.textAlign='center';g.textBaseline='middle';g.fillText(pv.label,x,y-30-pl*3);}}}
function drawRopes(dt){
  const ord=S.tok.map((_,i)=>i).sort((a,b)=>S.tok[a].cell-S.tok[b].cell||S.tok[a].x-S.tok[b].x);const N=11;
  const want=[];for(let k=1;k<ord.length;k++)if(!hiddenTok(ord[k-1])&&!hiddenTok(ord[k]))want.push([ord[k-1],ord[k]]);
  ropes=want.map(([a,b])=>{let r=ropes.find(q=>q.a===a&&q.b===b);if(!r){r={a,b,pluck:0,p:null};}return r;});
  for(const r of ropes){const A=S.tok[r.a],B=S.tok[r.b],ax=A.x-5,ay=A.y-16,bx=B.x-5,by=B.y-16,d=Math.hypot(bx-ax,by-ay),gap=Math.abs(B.cell-A.cell),m=limOf(r.b),taut=gap>=m;
    const L=(taut?d*1.004:d*(1+.5*(1-gap/m)))+ (gap?0:26),seg=L/(N-1);
    if(!r.p){r.p=[];for(let i=0;i<N;i++){const u=i/(N-1),x=ax+(bx-ax)*u,y=ay+(by-ay)*u;r.p.push([x,y,x,y]);}}
    const p=r.p,h=Math.min(dt,.03);
    for(let i=1;i<N-1;i++){const q=p[i],vx=(q[0]-q[2])*.93,vy=(q[1]-q[3])*.93;q[2]=q[0];q[3]=q[1];q[0]+=vx+(S.mode==='B'?Math.sin(S.t*3+i)*.25:0);q[1]+=vy+620*h*h;}
    for(let it=0;it<14;it++){p[0][0]=ax;p[0][1]=ay;p[N-1][0]=bx;p[N-1][1]=by;for(let i=1;i<N;i++){const u=p[i-1],v=p[i],dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)||.01,f=(l-seg)/l/2;if(l>seg||!taut){if(i>1){u[0]+=dx*f;u[1]+=dy*f;}if(i<N-1){v[0]-=dx*f;v[1]-=dy*f;}}}}
    r.pluck*=Math.exp(-dt*3);const nx=-(by-ay)/(d||1),ny=(bx-ax)/(d||1);
    const line=()=>{g.beginPath();p.forEach((q,i)=>{const u=i/(N-1),w=Math.sin(u*Math.PI)*Math.sin(S.t*60)*r.pluck*12;g.lineTo(q[0]+nx*w,q[1]+ny*w);});g.stroke();};
    g.lineCap='round';g.lineJoin='round';
    if(taut){g.strokeStyle='rgba(255,60,50,'+(.3+.2*Math.sin(S.t*8))+')';g.lineWidth=11;line();}
    g.strokeStyle='#1c1830';g.lineWidth=6;line();g.strokeStyle=taut?'#ff3b30':'#f7e3b0';g.lineWidth=3.6;line();g.setLineDash([3,5]);g.strokeStyle=taut?'#ffd0c8':'#c47a3a';g.lineWidth=2;line();g.setLineDash([]);}
}
function tokens(){S.tok.map((T,i)=>i).sort((a,b)=>(a===S.active)-(b===S.active)||S.tok[a].y-S.tok[b].y).forEach(i=>{if(hiddenTok(i))return;const T=S.tok[i];g.save();g.translate(T.x,T.y+4);
  if(i===S.active){g.strokeStyle='#ffd95e';g.lineWidth=3;g.beginPath();g.ellipse(0,0,19+Math.sin(S.t*6)*2,7,0,0,7);g.stroke();}
  const ts=1.08*Math.max(1,Math.min(2.1,.6/cam.z));g.scale(ts,ts);ART.climber(g,i,{t:S.t,climb:T.climb,fall:T.fall});g.restore();});}
function labels(dt){g.textAlign='center';g.textBaseline='middle';
  const Z=cam.z;if(Z>.55)S.tok.forEach((T,i)=>{if(hiddenTok(i))return;const q=toScreen(T.x,T.y-58),f=Math.max(10,Math.min(13,11*Z)),crowd=S.tok.some((U,j)=>j!==i&&U.cell===T.cell);
      const t=crowd?ART.PC[i].m:(ART.PC[i].m+' '+S.names[i]);g.font='900 '+f+'px '+ART.FZ;const w=g.measureText(t).width+12;g.fillStyle=ART.PC[i].d;g.beginPath();g.roundRect(q.x-w/2,q.y-f*.8,w,f*1.6,f*.8);g.fill();g.fillStyle='#fff';g.fillText(t,q.x,q.y+.5);});
  if(Z>.62)for(const r of ropes){const A=S.tok[r.a],B=S.tok[r.b];if(!A||!B||A.busy||B.busy)continue;const gap=Math.abs(B.cell-A.cell);if(!gap)continue;const m=limOf(r.b),k=r.p[5],q=toScreen(k[0],k[1]),t=gap+'/'+m;if(r.m!=null&&r.m!==m)r.pop=1;r.m=m;r.pop=Math.max(0,(r.pop||0)-dt*1.1);const pz=1+Math.sin(Math.min(1,r.pop)*Math.PI)*.9;g.font=11*pz+'px '+ART.FD;const w=g.measureText(t).width+12*pz;g.fillStyle=r.pop>0?'#2f8fb8':gap>=m?'#e5383b':'rgba(28,36,64,.85)';g.beginPath();g.roundRect(q.x-w/2,q.y-9*pz,w,18*pz,9*pz);g.fill();g.fillStyle='#fff';g.fillText(t,q.x,q.y+.5);}
  texts=texts.filter(t=>(t.a+=dt)<1.5);for(const t of texts){const q=toScreen(t.x,t.y),k=Math.min(1,t.a*5),s=Math.max(20,24*Math.min(1.3,Z));g.globalAlpha=t.a>1.1?(1.5-t.a)/.4:1;g.font=s*(1.5-.5*k)+'px '+ART.FD;g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#161c36';g.strokeText(t.txt,q.x,q.y-out(Math.min(1,t.a))*30);g.fillStyle=t.c;g.fillText(t.txt,q.x,q.y-out(Math.min(1,t.a))*30);g.globalAlpha=1;}}
function particles(dt){parts=parts.filter(p=>(p.a+=dt)<p.l);for(const p of parts){p.vy+=p.g*dt;if(p.sq){p.vx*=.985;p.vy=Math.min(p.vy,70);}p.x+=p.vx*dt;p.y+=p.vy*dt;g.globalAlpha=Math.min(1,(p.l-p.a)/p.l*1.6);g.fillStyle=p.c;if(p.sq){g.save();g.translate(p.x,p.y);g.rotate(p.a*6);g.fillRect(-p.s,-p.s/2,p.s*2,p.s);g.restore();}else{g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill();}}g.globalAlpha=1;}
let cl=null;
function cloudImg(){if(cl)return cl;cl=ART.mk(320,140);const q=cl.getContext('2d'),R=ART.rng(4);for(let i=0;i<16;i++){const x=50+R()*220,y=70+R()*22-Math.sin((x-50)/220*3.1)*22,r=22+R()*26,h=q.createRadialGradient(x,y,2,x,y,r);h.addColorStop(0,'rgba(255,255,255,.55)');h.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=h;q.fillRect(x-r,y-r,r*2,r*2);}return cl;}
function cloudLayer(dt,a,al,sp){const im=cloudImg();g.globalAlpha=al*(S.mode==='B'?.8:1);clouds.forEach((c,i)=>{if((i%3===0)!==(sp>1))return;c.x+=c.v*dt*.02*sp*(S.mode==='B'?5:1);if(c.x>1.3)c.x=-.4;const w=320*c.s*(sp>1?1.7:1),y=((c.y+a*.7*sp)%1.2-.1)*vh;g.drawImage(im,c.x*vw-w/2,y,w,w*.44);});g.globalAlpha=1;}
function snow(dt,k){g.fillStyle='rgba(255,255,255,.85)';const n=Math.round(flakes.length*Math.min(1,k)*(S.light?.3:1)),B=S.mode==='B',st=S.blizzard?1.8:1;for(let i=0;i<n;i++){const f=flakes[i];f.y+=f.v*dt*(B?.42:.16)*st;f.x+=dt*(B?.5*f.v*st:.03);if(f.y>1)f.y-=1;if(f.x>1)f.x-=1;const x=f.x*vw,y=f.y*vh;if(B){g.globalAlpha=.75;g.beginPath();g.ellipse(x,y,f.s*2.6,f.s*.8,.6,0,7);g.fill();}else{g.beginPath();g.arc(x,y,f.s,0,7);g.fill();}}g.globalAlpha=1;}
function fog(){const im=cloudImg(),me=S.tok[S.me];let fill='rgba(222,228,238,.86)';if(me){const q=toScreen(me.x,me.y-20),r=(E.SIGHT+.6)*STEP*cam.z,gr=g.createRadialGradient(q.x,q.y,r*.55,q.x,q.y,r*1.15);gr.addColorStop(0,'rgba(222,228,238,0)');gr.addColorStop(1,'rgba(222,228,238,.86)');fill=gr;}g.fillStyle=fill;g.fillRect(rect.x,rect.y,rect.w,rect.h);if(me){g.save();g.beginPath();g.rect(rect.x,rect.y,rect.w,rect.h);const q=toScreen(me.x,me.y-20);g.arc(q.x,q.y,(E.SIGHT+.6)*STEP*cam.z*.8,0,7,true);g.clip('evenodd');}g.globalAlpha=.55;for(let i=0;i<8;i++){const w=rect.w*1.1,x=rect.x+((i*.37+S.t*.015*(i%2?1:-1))%1.4+1.4)%1.4*rect.w-w*.6,y=rect.y+rect.h*(i/8)-30;g.drawImage(im,x,y,w,w*.44);}g.globalAlpha=1;if(me)g.restore();}
return{S,limOf,hidden:hiddenTok,init,resize,setRect,setup,setPos,hop,fall,swap,dust,sparks,twang,float,confetti,focusCell,focusP,focusMany,focusSpan,all,isAll,tokScreen,toScreen,sleep,refocus,set onTap(f){onTap=f;},get manual(){return manual;},set manual(v){manual=v;}};
})();
