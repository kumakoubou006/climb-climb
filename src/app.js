(()=>{
'use strict';
const $=s=>document.querySelector(s),URLP=new URLSearchParams(location.search),SITE='https://kumakoubou006.github.io/climb-climb/';
const el=(t,a,...k)=>{const e=document.createElement(t);for(const n in a||{}){if(n==='cls')e.className=a[n];else if(n==='on')for(const v in a.on)e.addEventListener(v,a.on[v]);else if(n==='txt')e.textContent=a[n];else if(n==='css')e.style.cssText=a[n];else if(a[n]!=null&&a[n]!==false)e.setAttribute(n,a[n]===true?'':a[n]);}for(const c of k.flat())if(c!=null&&c!==false)e.append(c);return e;};
const ic=(n,c,s)=>el('i',{cls:'ic',css:`background-image:url(${ART.icon(n,c||'#1c2440',64)})`+(s?`;width:${s}px;height:${s}px`:'')});
const vib=p=>{try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}};
/* ---------- 設定 ---------- */
const Opt=Object.assign({bgm:.6,se:.8,mute:false,fast:false,light:false,tut:false,name:'',lastCfg:null},(()=>{try{return JSON.parse(localStorage.getItem('climbclimb')||'{}');}catch(e){return{};}})());
const save=()=>{try{localStorage.setItem('climbclimb',JSON.stringify(Opt));}catch(e){}};
function applyOpt(){Object.assign(Snd.V,{bgm:Opt.bgm,se:Opt.se,mute:Opt.mute});Snd.apply();const l=Board.S.light;Board.S.light=Opt.light;Board.S.fast=Opt.fast;if(l!==Opt.light)Board.resize();document.body.classList.toggle('flat',Opt.light);}
/* ---------- 共通の部品 ---------- */
function toast(t,ms){const d=el('div',{txt:t});$('#toast').append(d);setTimeout(()=>d.remove(),ms||2600);}
let sheetClose=null;
function sheet(title,body,o){o=o||{};if(sheetClose)closeSheet(true);const s=$('#sheet');s.replaceChildren(el('div',{cls:'sh'},el('h2',{txt:title}),o.nox?null:el('button',{cls:'x','aria-label':'閉じる',txt:'×',on:{click:()=>closeSheet()}})),...(body.raw?body:[el('div',{cls:'sb'},body)]));if(o.foot)s.append(el('div',{cls:'sf'},o.foot));$('#sheetbg').classList.remove('hide');sheetClose=o.close||(()=>{});sheetNox=!!o.nox;}
let sheetNox=false;
function closeSheet(){if($('#sheetbg').classList.contains('hide'))return;$('#sheetbg').classList.add('hide');const f=sheetClose;sheetClose=null;Snd.se('tap');if(f)f();}
$('#sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg'&&!sheetNox)closeSheet();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheetNox)closeSheet();});
function ask(title,text,yes,fn,no){sheet(title,el('p',{css:'margin:4px 0 6px;line-height:1.7;font-size:15px',txt:text}),{foot:[el('button',{cls:'btn sub',txt:no||'やめる',on:{click:()=>closeSheet()}}),el('button',{cls:'btn',txt:yes,on:{click:()=>{closeSheet();fn();}}})]});}
function tabs(list,cur){const box=el('div',{cls:'sb'}),bar=el('div',{cls:'tabs',role:'tablist'});const show=i=>{[...bar.children].forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-selected',i===j);});const b=list[i][1]();box.replaceChildren(...(Array.isArray(b)?b:[b]));box.scrollTop=0;};list.forEach((t,i)=>bar.append(el('button',{role:'tab',txt:t[0],on:{click:()=>{Snd.se('tap');show(i);}}})));show(cur||0);const out=[bar,box];out.raw=true;return out;}
addEventListener('contextmenu',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault();});addEventListener('dragstart',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
/* ---------- 画像 ---------- */
const IMG={};
async function bake(){const all={back:ART.cardBack(),eback:ART.eventBack()};for(let n=1;n<=5;n++){all['c'+n]=ART.cardFace('c'+n);all['s'+n]=ART.cardFace('s'+n);}for(const k in E.EVENTS)all['e'+k]=ART.eventFace(k);
  for(let v=1;v<=6;v++)for(const [q,bg,dot]of[['d','#fbf6ea','#1c2440'],['b','#2f8fb8','#fff']]){const c=ART.mk(160,160),g=c.getContext('2d');g.fillStyle='#1c2440';ART.rr(g,0,0,160,160,26);g.fill();const gr=g.createLinearGradient(0,0,160,160);gr.addColorStop(0,q==='d'?'#fff':'#5bb8dc');gr.addColorStop(1,bg);g.fillStyle=gr;ART.rr(g,7,7,146,146,20);g.fill();
      const pt={1:[[80,80]],2:[[46,46],[114,114]],3:[[42,42],[80,80],[118,118]],4:[[46,46],[114,46],[46,114],[114,114]],5:[[44,44],[116,44],[80,80],[44,116],[116,116]],6:[[46,40],[114,40],[46,80],[114,80],[46,120],[114,120]]}[v];g.fillStyle=v===1&&q==='d'?'#e5383b':dot;for(const[x,y]of pt){g.beginPath();g.arc(x,y,v===1?24:14,0,7);g.fill();}all[q+v]=c;}
  await Promise.all(Object.entries(all).map(([k,c])=>new Promise(r=>c.toBlob(b=>{IMG[k]=`url(${URL.createObjectURL(b)})`;r();}))));}
const face=c=>IMG[c.slice(0,2)];
/* ---------- ホーム ---------- */
let screen='home',Lobby=null,host=null,mode='local';
function show(s){screen=s;for(const k of['home','setup','game','result'])$('#'+k).classList.toggle('hide',k!==s&&!(k==='game'&&s==='result'));Board.S.title=s==='home'||s==='setup';if(Board.S.title){Board.S.fog=Board.S.blizzard=false;Snd.bgm('title');clearStage();}}
const CPUN=['ガンテツ','ユキミ','タカネ','イワオ','ツララ','ミネコ','ハヤテ','コダマ'];
function defLobby(online){const c=Object.assign({},E.DEFAULTS,{goal:E.GOAL[(Opt.lastCfg&&Opt.lastCfg.mode)==='B'?'B':'A']},Opt.lastCfg||{});if(!E.CPU[c.cpu])c.cpu='normal';for(const k in E.LIMITS)if(c[k]!=null)c[k]=Math.max(E.LIMITS[k][0],Math.min(E.LIMITS[k][1],c[k]|0));c.mode=c.mode==='B'?'B':'A';
  const ns=CPUN.slice().sort(()=>Math.random()-.5);return{cfg:c,online:!!online,seats:[{name:Opt.name||'あなた',type:'human'},...ns.slice(0,3).map(n=>({name:n,type:'cpu',persona:''}))]};}
$('#bStart').onclick=()=>{Snd.se('tap');mode='local';Lobby=defLobby();show('setup');renderSetup();};
$('#bHow').onclick=()=>{Snd.se('tap');howto();};$('#bSet').onclick=()=>{Snd.se('tap');settings();};$('#bOnline').onclick=()=>{Snd.se('tap');onlineMenu();};
/* ---------- 準備 ---------- */
let previews={};
function modePic(m){if(previews[m])return previews[m];const c=ART.mk(320,148),g=c.getContext('2d');const s=g.createLinearGradient(0,0,0,148);m==='A'?(s.addColorStop(0,'#4aa3df'),s.addColorStop(1,'#ffcfa8')):(s.addColorStop(0,'#4b5b78'),s.addColorStop(1,'#a4b3c6'));g.fillStyle=s;g.fillRect(0,0,320,148);
  const R=m==='A'?['#c98a6a','#5d3550','#fff']:['#8aa7be','#3a4562','#f2f6fa'];g.fillStyle=R[1];ART.P(g,[[60,148],[180,14],[230,64],[260,48],[330,148]],1);g.fill();g.fillStyle=R[0];ART.P(g,[[180,14],[60,148],[168,148],[196,70]],1);g.fill();g.fillStyle=R[2];ART.P(g,[[180,14],[146,52],[166,48],[178,66],[192,46],[210,46]],1);g.fill();
  g.save();g.translate(92,108);g.scale(1.3,1.3);ART.climber(g,m==='A'?0:1,{noShadow:1});g.restore();if(m==='B'){g.fillStyle='#fff';for(let i=0;i<70;i++){g.beginPath();g.ellipse((i*73)%320,(i*41)%148,5,1.8,.6,0,7);g.fill();}}else{g.fillStyle='rgba(255,240,200,.95)';g.beginPath();g.arc(276,30,15,0,7);g.fill();}return previews[m]=c;}
const clone=c=>{const d=ART.mk(c.width,c.height);d.getContext('2d').drawImage(c,0,0);return d;};
const inviteURL=()=>{const u=new URL(location.href.split('?')[0].split('#')[0]);u.searchParams.set('room',Net.code);if(URLP.get('relay'))u.searchParams.set('relay',URLP.get('relay'));return u.href;};
let moreOpen=false;
function renderSetup(){
  const L=Lobby,ro=mode==='client',c=L.cfg,box=$('#setupBox'),ch=()=>{Snd.se('tap');renderSetup();if(mode==='host')pushLobby();};
  const old=box.querySelector('.sb'),st=old?old.scrollTop:0;
  const num=(k,icon,label,unit,small)=>el('div',{cls:'num'},el('span',{},ic(icon),el('div',{},label,small?el('small',{css:'display:block',txt:small}):null)),el('button',{cls:'pm','aria-label':label+'を減らす',txt:'−',disabled:c[k]<=E.LIMITS[k][0],on:{click:()=>{c[k]--;ch();}}}),el('output',{txt:c[k]}),el('button',{cls:'pm','aria-label':label+'を増やす',txt:'+',disabled:c[k]>=E.LIMITS[k][1],on:{click:()=>{c[k]++;ch();}}}));
  const modeBtn=(m,t,d)=>el('button',{cls:'mode'+(c.mode===m?' on':''),'aria-pressed':c.mode===m,on:{click:()=>{if(c.mode!==m&&c.goal===E.GOAL[c.mode])c.goal=E.GOAL[m];c.mode=m;Board.S.mode=m;ch();}}},clone(modePic(m)),el('b',{txt:t}),el('small',{txt:d}),el('div',{cls:'dc'},[1,2,3,4,5,6].map(v=>el('span',{cls:E.eventFaces(m).includes(v)?'e':'',txt:v}))));
  const seats=L.seats.map((s,i)=>{const mine=mode==='local'||s.h===Net.hash;const mk=el('div',{cls:'mk',css:'background:'+ART.PC[i].c,txt:ART.PC[i].m});
    const inp=el('input',{maxlength:10,value:s.name,'aria-label':(i+1)+'人目の名前',readonly:!(mine||(mode==='host'&&s.type==='cpu')),on:{change:e=>{s.name=e.target.value.trim().slice(0,10)||(s.type==='human'?'プレイヤー'+(i+1):CPUN[i]);if(i===0&&mine){Opt.name=s.name==='あなた'?'':s.name;save();}renderSetup();if(mode==='host')pushLobby();}}});
    let r;if(mode==='local'){r=el('div',{cls:'seg'},el('button',{cls:s.type==='human'?'on':'',txt:'人',on:{click:()=>{if(s.type!=='human'){s.type='human';if(CPUN.includes(s.name))s.name='プレイヤー'+(i+1);ch();}}}}),el('button',{cls:s.type==='cpu'?'on':'',txt:'CPU',on:{click:()=>{if(s.type!=='cpu'){s.type='cpu';s.name=CPUN.find(n=>!L.seats.some(q=>q.name===n));ch();}}}}));}
    else r=el('span',{cls:'tag',txt:s.type==='human'?(i===0?'ホスト':'参加中'):'CPU'});
    const per=s.type==='cpu'?el('select',{'aria-label':'CPUの性格',on:{change:e=>{s.persona=e.target.value;if(mode==='host')pushLobby();}}},el('option',{value:'',txt:'おまかせ'}),Object.entries(E.PERSONAS).map(([k,p])=>el('option',{value:k,txt:p.name,selected:s.persona===k}))):null;
    return el('div',{cls:'seat'},mk,inp,per,r);});
  const setN=n=>{while(L.seats.length>n){const k=[...L.seats.keys()].reverse().find(j=>L.seats[j].type==='cpu');if(k==null)break;L.seats.splice(k,1);}while(L.seats.length<n)L.seats.push({name:CPUN.find(x=>!L.seats.some(q=>q.name===x)),type:'cpu',persona:''});ch();};
  const hum=L.seats.filter(s=>s.type==='human').length;
  const left=[el('div',{cls:'lab'},ic('peak'),'ゲームモード'),el('div',{cls:'modes'},modeBtn('A','A 基本','晴れた岩壁。じっくり登る。'),modeBtn('B','B ハイテンポ','吹雪の雪山。1のカードなし。')),
    el('div',{cls:'lab'},ic('flag'),'参加者',el('div',{cls:'seg',css:'margin-left:auto'},[2,3,4].map(n=>el('button',{cls:L.seats.length===n?'on':'',txt:n+'人',disabled:mode!=='local'&&n<hum,on:{click:()=>setN(n)}})))),...seats];
  const right=[el('div',{cls:'lab'},ic('gear'),'ルールの数値'),num('goal','flag','山頂のマス'),el('div',{cls:'chips'},[[22,'みじかめ 22'],[E.GOAL[c.mode],'ふつう '+E.GOAL[c.mode]],...(E.GOAL[c.mode]<30?[[30,'ながめ 30']]:[])].map(([v,t])=>el('button',{cls:'chip'+(c.goal===v?' on':''),txt:t,on:{click:()=>{c.goal=v;ch();}}}))),num('m','rope','ロープ制限','','1つ下の人から離れられるマス数'),el('div',{cls:'lab'},ic('gear'),'CPUの強さ',el('div',{cls:'seg',css:'margin-left:auto'},Object.entries(E.CPU).map(([k,v])=>el('button',{cls:(c.cpu||'normal')===k?'on':'',txt:v.name,on:{click:()=>{c.cpu=k;ch();}}})))),
    moreOpen?[num('s','cards','手札の枚数','','ターンの始めにここまで引く'),num('l','cards','残す枚数','','ターンの終わりに残す手札')]:el('button',{cls:'chip keep',css:'margin-top:4px',txt:'手札の設定も変える',on:{click:()=>{moreOpen=true;renderSetup();}}})];
  let inv=null;if(mode==='host'&&!L.random)inv=el('div',{cls:'inv'},el('div',{cls:'lab',css:'margin:0'},ic('online'),'部屋コード'),el('div',{cls:'code',txt:Net.code}),el('p',{txt:'招待リンクを送ると、CPUの席に友だちが入ります。'}),el('div',{cls:'chips'},el('button',{cls:'btn sm',txt:'リンクをコピー',on:{click:copyInv}}),el('button',{cls:'btn sm sub',txt:'Xで招待',on:{click:()=>window.open('https://x.com/intent/post?text='+encodeURIComponent('「クライムクライム」で一緒に山頂を目指そう!部屋コード '+Net.code)+'&url='+encodeURIComponent(inviteURL()),'_blank','noopener')}}),navigator.share?el('button',{cls:'btn sm sub',txt:'ほかで送る',on:{click:()=>navigator.share({title:'クライムクライム',text:'一緒に山頂を目指そう!',url:inviteURL()}).catch(()=>{})}}):null));
  if(L.random)inv=el('div',{cls:'inv'},el('p',{css:'margin:0',txt:`ランダムマッチ:${hum}人がそろいました。まもなく始まります。`}));else if(ro)inv=el('div',{cls:'inv'},el('p',{css:'margin:0',txt:'ホストが準備中です。始まるまでお待ちください。'}));
  const body=el('div',{cls:'sb'+(ro||L.random?' ro':'')},inv,el('div',{cls:'cols'},el('div',{},left),el('div',{},right)));
  box.replaceChildren(el('div',{cls:'sh'},el('h2',{txt:L.online?'オンライン対戦の準備':'準備'}),L.online?el('button',{cls:'ib','aria-label':'チャット',css:`background-image:url(${ART.icon('chat','#fff',64)})`,on:{click:()=>logSheet(1)}}):null),body,el('div',{cls:'sf'},el('button',{cls:'btn sub',txt:'ホームに戻る',on:{click:()=>L.online?ask('部屋を出ますか?',mode==='host'?'部屋に残った人がいれば、その人が新しいホストになります。':'部屋から出て、ホームに戻ります。','部屋を出る',goHome):goHome()}}),el('button',{cls:'btn',id:'bGo',txt:ro?'ホスト待ち':'ゲーム開始',disabled:ro||L.random,on:{click:startGame}})));
  box.querySelector('.sb').scrollTop=st;Board.S.mode=c.mode;Board.S.goal=c.goal;}
async function copyInv(){const u=inviteURL();try{await navigator.clipboard.writeText(u);toast('招待リンクをコピーしました');}catch(e){const i=el('input',{value:u,readonly:true,css:'width:100%;font-size:16px;padding:8px'});sheet('招待リンク',[el('p',{txt:'リンクを長押しして、コピーしてください。'}),i]);i.select();}}
function goHome(){stopGame();Net.stopMatch();if(Net.on)Net.close(true);mode='local';Lobby=null;try{history.replaceState(null,'',location.pathname+(URLP.get('relay')?'?relay='+encodeURIComponent(URLP.get('relay')):''));}catch(e){}$('#cover').classList.add('hide');show('home');}
function stopGame(){U.gen++;if(host){host.stop();host=null;}U.q=[];U.busy=false;U.v=null;clearStage();endTut();}
function startGame(){Snd.se('event');vib(20);const L=Lobby;if(mode!=='client'){Opt.lastCfg=Object.assign({},L.cfg);save();}
  if(host)host.stop();host=new Host({cfg:L.cfg,seats:L.seats,online:mode==='host',speed:()=>Opt.fast?.35:1,emit:deliver});L.started=true;host.start();}
/* ---------- 配信 ---------- */
function deliver(m,hands){
  if(mode==='local'){const h={};if(hands)host.st.players.forEach((p,i)=>{if(p.type==='human')h[i]=hands[i];});push(m,hands?h:null);return;}
  host.st.players.forEach((p,i)=>{if(p.type!=='human'||p.away)return;if(p.h===Net.hash)push(m,hands?{[i]:hands[i]}:null);else if(p.peer)Net.send({k:'g',m,hand:hands?hands[i]:null},p.peer);});}
const pushLobby=()=>{const L=Lobby;L.seats.forEach(s=>{if(s.type==='human'&&s.h!==Net.hash&&s.peer)Net.send({k:'lobby',cfg:L.cfg,seats:L.seats,random:!!L.random},s.peer);});};
/* ---------- 対戦画面 ---------- */
const U={gen:0,q:[],busy:false,v:null,hands:{},seat:-1,log:[],chat:[],unread:0,cur:null,setm:[]};
const ABORT={};const sp=()=>U.fastNow&&Opt.fast?.4:1;
const wait=(ms)=>{const g=U.gen;return Board.sleep(ms*sp()).then(()=>{if(g!==U.gen)throw ABORT;});};
const act=p=>{const g=U.gen;return Promise.resolve(p).then(()=>{if(g!==U.gen)throw ABORT;});};
const nm=i=>U.v.players[i].name,isMine=i=>U.mine.includes(i);
function push(m,h){U.q.push([m,h]);pump();}
async function pump(){if(U.busy)return;U.busy=true;const g=U.gen;while(U.q.length&&g===U.gen){const[m,h]=U.q.shift();try{await handle(m,h);}catch(e){if(e!==ABORT){console.error(e);}}}if(g===U.gen)U.busy=false;}
async function handle(m,h){
  if(h)U.hands=Object.assign({},h);
  if(m.k==='start'||m.k==='sync'){enter(m);if(m.k==='start'){U.log=[];addLog(null,`${m.v.round}ターン目`,1);await intro();}await phase();}
  else if(m.k==='set'){U.setm[m.p]=true;renderTray();renderP();if(!isMine(m.p))Snd.se('flip');}
  else if(m.k==='unset'){U.setm[m.p]=false;renderTray();renderP();}
  else if(m.k==='info'){toast(m.t);if(m.v&&U.v){m.v.players.forEach((p,i)=>{Object.assign(U.v.players[i],{away:p.away,h:p.h,peer:p.peer,type:p.type});});renderP();}}
  else if(m.k==='tie')await tieRound(m);
  else if(m.k==='round')await playRound(m);
  else if(m.k==='next')await nextRound(m);}
const tune=v=>Snd.bgm(v.cfg.mode+(Math.max(...v.players.map(p=>p.pos))>=v.cfg.goal-6?'!':''));
function enter(m){const v=U.v=m.v;closeCur();$('#cover').classList.add('hide');if(!$('#sheetbg').classList.contains('hide')&&!sheetNox)closeSheet();show('game');clearStage();
  U.mine=v.players.map((p,i)=>i).filter(i=>v.players[i].type==='human'&&(mode==='local'||v.players[i].h===Net.hash));U.seat=U.mine.length?U.mine[0]:-1;U.setm=v.players.map(p=>!!p.set);
  U.log=U.log||[];tune(v);Board.setup({goal:v.cfg.goal,mode:v.cfg.mode,pos:v.players.map(p=>p.pos),m:E.baseM(v),me:U.seat,names:v.players.map(p=>p.name)});
  $('#gChat').classList.toggle('hide',mode==='local');U.shown=v.players.map(p=>p.pos);renderAll();layout();Board.all();}
function layout(){const w=innerWidth,h=innerHeight,land=w>h;const n=U.v?U.v.cfg.s:4;const hd=$('#hand'),cols=n>4?3:2,cw=land?Math.min(170,(hd.clientWidth-18-8*(cols-1))/cols,(hd.clientHeight-22)/2/1.4):Math.min(96,(w-16-6*(n-1))/n);document.documentElement.style.setProperty('--cw',Math.floor(cw)+'px');
  const r=$('#area').getBoundingClientRect();const b=$('#band'),ins=b.classList.contains('strip')?(land&&h>700?128:104):0;if(r.width)Board.setRect({x:r.x,y:r.y+ins,w:r.width,h:r.height-ins});b.style.left=r.x+'px';b.style.width=r.width+'px';placeBand();const d=$('#dice');d.style.left=r.x+r.width/2+'px';d.style.top=r.y+r.height*.66+'px';const e=$('#evc');e.style.left=r.x+r.width/2+'px';e.style.top=r.y+r.height*.5+'px';}
function placeBand(){const r=$('#area').getBoundingClientRect(),b=$('#band');b.style.top=b.classList.contains('big')?r.y+r.height*.36-70+'px':r.y+9+'px';}
addEventListener('resize',()=>{if(screen==='game'||screen==='result')layout();});
const PH=['補充','えらぶ','すすむ','ダイス','手札整理'];
function renderTop(ph){const v=U.v;if(ph!=null)U.ph=ph;$('#rd').replaceChildren(el('b',{txt:v.round+'ターン '}),el('em',{txt:PH[U.ph||0]}),el('div',{id:'rail'},PH.map((_,i)=>el('i',{cls:i<=(U.ph||0)?'on':''}))));
  const m=E.baseM(v),fx=[el('div',{cls:'fx','aria-label':'山頂'},ic('flag','#ffd95e'),String(v.cfg.goal)),el('div',{cls:'fx'+(m<v.cfg.m?' hot':''),'aria-label':m<v.cfg.m?'ロープ制限(ブリザードで −1)':'ロープ制限'},ic(m<v.cfg.m?'blizzard':'rope','#fff'),String(m))];
  if(v.fx.clear>=v.round&&v.fx.clear)fx.push(el('div',{cls:'fx good','aria-label':'登攀日和'},ic('clear','#fff')));if(E.active(v,'fog'))fx.push(el('div',{cls:'fx hot','aria-label':'霧 あと'+(v.fx.fog-v.round+1)+'ターン'},ic('fog','#fff'),String(v.fx.fog-v.round+1)));if(v.fc&&v.phase!=='keep')fx.push(el('div',{cls:'fx fc','aria-label':'落石予報 '+v.fc.join('と')},v.fc.map(d=>el('i',{css:'background-image:'+IMG['d'+d]}))));$('#fx').replaceChildren(...fx);
  $('#gHome').style.backgroundImage=`url(${ART.icon('home','#fff',64)})`;$('#gLog').style.backgroundImage=`url(${ART.icon('log','#fff',64)})`;$('#gChat').style.backgroundImage=`url(${ART.icon('chat','#fff',64)})`;$('#gAll').style.backgroundImage=`url(${ART.icon('full','#fff',64)})`;$('#gChat').replaceChildren(...(U.unread?[el('span',{cls:'bd',txt:U.unread})]:[]));}
function renderP(){const v=U.v,fog=Board.S.fog;$('#plist').replaceChildren(...v.players.map((p,i)=>{const hc=el('div',{cls:'hc','aria-label':'手札'+p.n+'枚'});for(let k=0;k<p.n;k++)hc.append(el('i'));
  const d=el('button',{cls:'pl'+(U.act===i?' act':''),id:'pl'+i,on:{click:()=>playerSheet(i)}},el('div',{cls:'mk',css:'background:'+ART.PC[i].c,txt:ART.PC[i].m}),el('div',{cls:'nm',txt:p.name}),el('div',{cls:'al'},el('span',{txt:Board.hidden(i)?'?':U.shown[i]}),el('small',{txt:'マス'})),hc);if(p.away)d.append(el('span',{cls:'tg',txt:'CPU代理'}));const sy=U.say&&U.say[i];if(sy)d.append(el('div',{cls:'say',txt:sy}));return d;}));}
const seen=i=>!Board.hidden(i);
function setAlt(i,val){U.shown[i]=val;renderAlts();}
function renderAlts(){if(!U.v)return;U.v.players.forEach((_,i)=>{const e=$('#pl'+i+' .al span');if(e)e.textContent=seen(i)?U.shown[i]:'?';});}
const where=(i,t)=>seen(i)?t:'霧の中で動いた';
function active(i){U.act=i;Board.S.active=i;document.querySelectorAll('.pl').forEach((e,j)=>e.classList.toggle('act',i===j));}
function renderTray(){const v=U.v,top=v.discard[v.discard.length-1],plot=v.phase==='plot';const slots=el('div',{cls:'slots',id:'slots'},v.players.map((p,i)=>{const C=ART.PC[i],c=U.cur,own=c&&c.seat===i&&c.kind==='plot',pl=own&&c.placed;
    const s=el('div',{cls:'slot'+(own?' mine':''),css:`border-color:${C.c};color:${C.l}`,id:'slot'+i},el('span',{txt:C.m}));
    if(v.phase==='tie'&&v.need.includes(i)&&!U.setm[i]){s.classList.add(U.cur&&U.cur.seat===i?'mine':'think');}
    if(plot&&U.inPlot){if(pl){s.classList.add('done');s.append(el('div',{cls:'mini',css:'background-image:'+face(pl.card)}));}else if(U.setm[i]){s.classList.add('done');s.append(el('div',{cls:'mini',css:'background-image:'+IMG.back}));}else if(!own)s.classList.add('think');}return s;}));
  $('#tray').replaceChildren(el('div',{cls:'mini pile deck',id:'deck','aria-label':'山札',css:'background-image:'+(v.deckN?IMG.back:'none')},el('em',{txt:'山札'}),el('b',{txt:v.deckN})),slots,el('div',{cls:'mini pile dis',id:'dis','aria-label':'捨て札',css:'background-image:'+(top?face(top):'none')},el('em',{txt:'捨て札'}),el('b',{txt:v.discard.length})));}
function msg(t,btns){$('#mt').replaceChildren(...(Array.isArray(t)?t:[t]));$('#mb').replaceChildren(...(btns||[]));}
const btn=(t,f,sub,dis)=>el('button',{cls:'btn sm'+(sub?' sub':''),txt:t,disabled:dis,on:{click:f}});
function renderHand(anim){const c=U.cur,seat=c?c.seat:U.seat,h=(U.hands[seat]||[]);
  $('#hand').replaceChildren(...h.map((card,k)=>{const e=el('div',{cls:'card',role:'button',tabindex:0,'aria-label':E.cardName(card),'data-c':card,css:'background-image:'+face(card)});if(anim&&(anim===true||!anim.includes(card))){e.classList.add('new');e.style.animationDelay=k*70+'ms';}
    if(U.v.fc&&U.v.phase==='plot'&&U.v.fc.includes(E.num(card))&&E.slipFaces(U.v.cfg.mode).includes(E.num(card)))e.append(el('i',{cls:'dg','aria-label':'予報の目',css:'background-image:'+IMG['d'+E.num(card)]}));
    if(c&&c.kind==='plot'){if(c.sel===card&&!c.placed)e.classList.add('sel');if(c.placed&&c.placed.card===card)e.classList.add('gone');}
    else if(c&&c.kind==='tie'){if(c.sel===card)e.classList.add('sel');}
    else if(c&&c.kind==='keep'){const k=c.keep.includes(card);if(k){e.classList.add('sel');e.append(el('span',{cls:'kp',txt:'残す'}));}else if(c.keep.length>=U.v.cfg.l){e.classList.add('off');e.append(el('span',{cls:'kp x',txt:'捨てる'}));}}
    else if(!c)e.classList.add('off');bindCard(e,card);return e;}));}
function renderAll(){renderTop();renderP();renderTray();renderHand();}
/* 手札の操作: タップで選ぶ・長押しで説明・上へドラッグで出す */
/* 指の動きは window で受ける。手札が描き直されても、離した合図を取りこぼさない */
let D=null;
function endDrag(){if(!D)return;clearTimeout(D.t);if(D.g)D.g.remove();D=null;document.querySelectorAll('.card.drag').forEach(x=>x.remove());document.querySelectorAll('#hand .held').forEach(x=>x.classList.remove('held'));const s=$('#slots');if(s)s.classList.remove('hot');}
function bindCard(e,card){if(D&&D.g&&D.card===card)e.classList.add('held');
  e.addEventListener('pointerdown',ev=>{if(ev.button)return;if(D){if(ev.pointerType!=='mouse'&&D.id!==ev.pointerId&&!ev.isPrimary)return;endDrag();}const r=e.getBoundingClientRect();D={id:ev.pointerId,card,x:ev.clientX,y:ev.clientY,w:r.width,h:r.height,g:null,c:U.cur};try{$('#hand').setPointerCapture(ev.pointerId);}catch(x){}
    D.t=setTimeout(()=>{if(D&&!D.g){endDrag();vib(15);cardSheet(card);}},420);});
  e.addEventListener('keydown',k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();tapCard(card);}});}
addEventListener('pointermove',ev=>{if(!D||ev.pointerId!==D.id)return;if(ev.pointerType==='mouse'&&!ev.buttons){const w=D.g;endDrag();if(w&&U.cur)renderHand();return;}
  const c=U.cur;if(!D.g){if(Math.hypot(ev.clientX-D.x,ev.clientY-D.y)<=12)return;clearTimeout(D.t);if(!c||c.kind==='keep'||c.placed)return;D.c=c;D.g=el('div',{cls:'card drag',css:'background-image:'+face(D.card)});document.body.append(D.g);const o=[...document.querySelectorAll('#hand .card')].find(x=>x.dataset.c===D.card);if(o)o.classList.add('held');$('#slots').classList.add('hot');Snd.se('pick');vib(8);if(c.sel!==D.card){c.sel=D.card;c.dir=defDir();if(c.kind==='plot')preview();else tieMsg();}}
  D.g.style.left=ev.clientX-D.w/2+'px';D.g.style.top=ev.clientY-D.h*.7+'px';});
function dragUp(ev){if(!D||ev.pointerId!==D.id)return;const d=D,x=ev.clientX,y=ev.clientY,moved=Math.hypot(x-d.x,y-d.y)>12;endDrag();if(ev.type!=='pointerup'){if(d.g&&U.cur){renderHand();handMsg();}return;}
  if(d.g){if(U.cur!==d.c||!U.cur)return;const r=$('#slots').getBoundingClientRect(),a=$('#area').getBoundingClientRect();if((x>r.left-40&&x<r.right+40&&y>r.top-40&&y<r.bottom+30)||(x>a.left&&x<a.right&&y>a.top&&y<a.bottom))U.cur.kind==='tie'?giveExtra(d.card):place(d.card);else{renderHand();handMsg();}}
  else if(!moved)tapCard(d.card);}
addEventListener('pointerup',dragUp);addEventListener('pointercancel',dragUp);
const dropAll=()=>{if(!D)return;const g=D.g;endDrag();if(g&&U.cur){renderHand();handMsg();}};addEventListener('blur',dropAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)dropAll();});
function tapCard(card){const c=U.cur;if(!c||c.done){Snd.se('tap');cardSheet(card);return;}
  if(c.kind==='tie'){if(c.sel===card){giveExtra(card);return;}c.sel=card;Snd.se('pick');vib(8);renderHand();tieMsg();return;}
  if(c.kind==='plot'){if(c.placed)return;if(c.sel===card){place(card);return;}c.sel=card;c.dir=defDir();Snd.se('pick');vib(8);renderHand();plotMsg();preview();}
  else{const l=U.v.cfg.l,k=c.keep.indexOf(card);if(k>=0)c.keep.splice(k,1);else{if(c.keep.length>=l)c.keep.shift();c.keep.push(card);}Snd.se('pick');vib(8);renderHand();keepMsg();}}
/* 位置交換の向き */
const nb=d=>E.neighbor(U.v.players.map(p=>p.pos),U.cur.seat,d);
const defDir=()=>U.cur.sel&&U.cur.sel.slice(0,2)==='s1'?(nb(1)>=0||nb(-1)<0?1:-1):1;
function preview(){const c=U.cur,v=U.v;if(!c||c.kind!=='plot'||!(c.placed||c.sel)){Board.S.preview=null;return;}const card=c.placed?c.placed.card:c.sel,n=E.num(card),i=c.seat,pos=v.players.map(p=>p.pos),m=E.baseM(v);
  if(E.active(v,'fog')){Board.S.preview=null;return;}
  const far=E.climb(pos,i,99,m,v.cfg.goal+E.OVER),pv={m,cap:far.capped?far.to:null};
  if(!E.isSkill(card)){const r=E.reach(v,i,n);pv.to=r.to;pv.label='+'+(r.to-pos[i]);}
  else if(n===1){const j=nb(c.dir);if(j>=0){pv.to=pos[j];pv.label=c.dir>0?'▲':'▼';}pv.cap=null;}
  else if(n===5){const top=Math.max(...pos);if(top>pos[i]){const r=E.climb(pos,i,top-pos[i],m+2,99);pv.to=r.to;pv.label='+'+(r.to-pos[i]);}const f=E.climb(pos,i,99,m+2,v.cfg.goal+E.OVER);pv.m=m+2;pv.cap=f.capped?f.to:null;}else if(n!==3)pv.cap=null;
  Board.S.preview=pv;if(!Board.isAll()&&!Board.manual)Board.focusSpan(pos[i],Math.max(pv.to||0,pos[i]));}
function plotMsg(){const c=U.cur;if(!c)return;const others=U.v.players.map((p,i)=>i).filter(i=>i!==c.seat&&!U.setm[i]);
  if(c.placed){const online=mode!=='local',more=!online&&nextHuman(c.seat)>=0;const b=[btn('選び直す',()=>{unplace();},1)];
    if(!online)b.push(btn(more?'次の人へ':'オープン!',commit));msg(online?(others.length?waitText(others):'まもなくオープン'):'これでいい?',b);return;}
  if(c.sel){const n=E.num(c.sel),sk=E.isSkill(c.sel);const b=[];if(sk&&n===1&&nb(1)<0&&nb(-1)<0){msg('交換できる相手がいない(効果なし)',[btn('出す',()=>place(c.sel))]);return;}if(sk&&n===1){const f=E.active(U.v,'fog');for(const d of[1,-1]){const j=nb(d);if(j>=0||d===c.dir)b.push(el('button',{cls:'btn sm'+(c.dir===d?'':' sub'),txt:(d>0?'▲ ':'▼ ')+(j<0?'なし':f?(d>0?'上':'下'):nm(j)),on:{click:()=>{c.dir=d;Snd.se('tap');plotMsg();preview();}}}));}}
    b.push(btn('出す',()=>place(c.sel)));msg(sk?(n===1?'交換の相手は?':E.SKILLS[n].name):`登攀 +${n}`,b);return;}
  msg([el('b',{css:'color:var(--gold)',txt:U.mine.length>1?nm(c.seat)+'の番 ':''}),'カードを1枚えらぶ']);}
const waitText=l=>l.length===1?`${nm(l[0])}が${U.v.players[l[0]].type==='cpu'||U.v.players[l[0]].away?'検討中':'選択中'}…`:`${l.length}人が選択中…`;
function place(card){const c=U.cur;if(!c||c.kind!=='plot'||c.placed)return;if(c.sel!==card){c.sel=card;c.dir=defDir();}c.placed={card,dir:c.dir};Snd.se('put');vib(14);renderHand();renderTray();plotMsg();preview();if(mode!=='local')sendPick(c.seat,c.placed);}
function unplace(){const c=U.cur;if(!c||!c.placed||c.done)return;if(mode!=='local'){if(mode==='host'){if(!host.unpick(c.seat,U.v.round))return;}else Net.send({k:'unpick',round:U.v.round});U.setm[c.seat]=false;}c.placed=null;Snd.se('tap');renderHand();renderTray();plotMsg();preview();}
const sendPick=(i,p)=>mode==='client'?Net.send({k:'pick',card:p.card,dir:p.dir,round:U.v.round}):host.pick(i,p.card,p.dir,U.v.round);
const nextHuman=i=>{const k=U.mine.indexOf(i);return k>=0&&k<U.mine.length-1?U.mine[k+1]:-1;};
function commit(){const c=U.cur;if(!c||c.done)return;c.done=true;const n=nextHuman(c.seat);Snd.se('flip');vib(20);const p=c.placed;closeCur();U.setm[c.seat]=true;renderTray();host.pick(c.seat,p.card,p.dir,U.v.round);if(n>=0)turnOf(n,'plot');else{renderHand();waiting();}}
function waiting(){const w=U.v.players.map((p,i)=>i).filter(i=>!U.setm[i]);msg(w.length?waitText(w):'まもなくオープン');}
function closeCur(){endDrag();U.cur=null;Board.S.preview=null;}
function turnOf(i,kind){const go=()=>{U.seat=i;Board.S.me=i;U.cur={seat:i,kind,sel:null,placed:null,keep:[],dir:1};renderP();renderTray();renderHand();handMsg();Snd.se('turn');};
  if(U.mine.length>1){const c=$('#cover');U.cur=null;$('#hand').replaceChildren();c.replaceChildren(el('div',{cls:'mk',css:'background:'+ART.PC[i].c,txt:ART.PC[i].m}),el('h2',{txt:nm(i)+'の番'}),el('p',{txt:'端末をわたして、ほかの人は画面を見ないでください。'}),el('button',{cls:'btn big',css:'width:auto',txt:kind==='plot'?'手札を見る':kind==='tie'?'追加カードをえらぶ':'手札を整理する',on:{click:()=>{c.classList.add('hide');go();}}}));c.classList.remove('hide');}else go();}
const handMsg=()=>{const k=U.cur&&U.cur.kind;k==='plot'?plotMsg():k==='tie'?tieMsg():k==='keep'&&keepMsg();};
/* 同じ数字・同じマスのとき: 追加カード */
function tieMsg(){const c=U.cur;if(!c)return;msg(c.sel?`追加で ${E.num(c.sel)} を出す?`:[el('b',{css:'color:var(--gold)',txt:'もう1枚 '}),'小さい方が先、大きい方が後'],c.sel?[btn('出す',()=>giveExtra(c.sel))]:[]);}
function giveExtra(card){const c=U.cur;if(!c||c.kind!=='tie'||c.done)return;c.done=true;const i=c.seat,n=nextTie(i),step=U.v.plays.find(x=>x.p===i).ex.length;closeCur();U.setm[i]=true;U.hands[i]=U.hands[i].filter(x=>x!==card);Snd.se('put');vib(14);renderHand();renderTray();mode==='client'?Net.send({k:'extra',card,round:U.v.round,step}):host.extra(i,card,U.v.round,step);if(n>=0)turnOf(n,'tie');else waitTie();}
const nextTie=i=>{const l=U.mine.filter(j=>U.v.need.includes(j)&&!U.setm[j]),k=l.find(j=>j>i);return k==null?-1:k;};
function waitTie(){const w=U.v.need.filter(i=>!U.setm[i]);msg(w.length?waitText(w):'まもなくオープン');}
async function showOpen(plays,quick){const P=U.v.players,band=$('#band');Board.focusMany(P.map((_,i)=>i));band.className='show big';band.replaceChildren(...plays.map(x=>el('div',{cls:'rc',id:'rc'+x.p},el('div',{cls:'in'},el('div',{cls:'f',css:'background-image:'+IMG.back}),el('div',{cls:'f b',css:'background-image:'+face(x.card)})),el('div',{cls:'exs'}),el('span',{cls:'who',css:'background:'+ART.PC[x.p].d,txt:P[x.p].name}))));layout();Snd.se('turn');if(!quick)await wait(420);
  for(const x of plays){cardEl(x.p).classList.add('up');Snd.se('flip');vib(8);if(!quick)await wait(130);}U.opened=U.v.round;if(!quick)await wait(500);}
async function showExtras(plays){let any=false;for(const x of plays){const b=cardEl(x.p).querySelector('.exs');while(b.children.length<(x.ex||[]).length){const c=x.ex[b.children.length];b.append(el('i',{css:'background-image:'+face(c)}));addLog(x.p,`${U.v.players[x.p].name}:追加カード ${E.num(c)}`);Snd.se('flip');any=true;await wait(160);}}if(any){vib(12);await wait(650);}}
function toResolve(){U.inPlot=false;closeCur();$('#cover').classList.add('hide');U.fastNow=false;Board.manual=false;}
async function tieRound(m){toResolve();U.v=m.v;renderTop(2);renderP();renderTray();renderHand();if(U.opened!==m.v.round||!cardEl(0)){msg('オープン!');await showOpen(m.v.plays);}await showExtras(m.v.plays);await tiePhase();}
async function tiePhase(){const v=U.v,P=v.players;U.setm=P.map((p,i)=>!v.need.includes(i)||!!p.set);document.querySelectorAll('.rc').forEach(e=>e.classList.remove('now','past'));P.forEach((_,i)=>cardEl(i).classList.add(v.need.includes(i)?'now':'past'));renderTray();
  await banner('もう1枚!',v.need.map(nm).join('・')+' 同じ数字・同じマス','ev',1300);if(host)setTimeout(()=>{if(host)host.ready();},60);const f=nextTie(-1);if(f>=0)turnOf(f,'tie');else{renderHand();waitTie();}}
/* フェイズの始まり */
async function phase(){const v=U.v;U.act=-1;Board.S.active=-1;if(v.phase==='end'){result();return;}
  if(v.phase==='tie'){U.inPlot=false;Board.S.fog=E.active(v,'fog');Board.S.m=E.baseM(v);renderTop(2);await showOpen(v.plays,true);await showExtras(v.plays);await tiePhase();return;}
  U.inPlot=v.phase==='plot';Board.S.fog=E.active(v,'fog')&&v.phase!=='keep';Board.S.blizzard=E.active(v,'blizzard');Board.S.m=E.baseM(v);renderTop(v.phase==='plot'?1:4);renderP();renderTray();
  if(host)setTimeout(()=>{if(host)host.ready();},60);
  if(v.phase==='plot'){if(U.seat>=0)Board.focusP(U.mine[0],1);if(U.mine.length){turnOf(U.mine[0],'plot');if(!Opt.tut&&mode==='local'&&v.round===1)tutorial();}else{renderHand();msg('CPUどうしの対戦を見ています');}}
  else{Board.focusMany(v.players.map((_,i)=>i));/* 手札が残す枚数以下の人は、選ばずにそのまま残す */
    for(const i of U.mine)if((U.hands[i]||[]).length<=v.cfg.l||!v.cfg.l){U.setm[i]=true;sendKeep(i,(U.hands[i]||[]).slice(0,v.cfg.l));}
    const f=nextKeep(-1);if(f>=0)turnOf(f,'keep');else{renderHand();msg('手札整理中…');}}}
const nextKeep=i=>{const k=U.mine.find(j=>j>i&&!U.setm[j]);return k==null?-1:k;};
const sendKeep=(i,k)=>mode==='client'?Net.send({k:'keep',cards:k,round:U.v.round}):host.keep(i,k,U.v.round);
function keepMsg(){const c=U.cur,l=U.v.cfg.l;msg(c.keep.length<l?`残すカードを${l}枚えらぶ`:'ほかは捨て札へ。いい?',[btn('決定',()=>{if(c.done||c.keep.length<l)return;c.done=true;const n=nextKeep(c.seat),i=c.seat,k=c.keep.slice();closeCur();U.hands[i]=k;U.setm[i]=true;Snd.se('put');vib(14);renderHand();sendKeep(i,k);if(n>=0)turnOf(n,'keep');else waitKeep();},0,c.keep.length<l)]);}
const waitKeep=()=>msg(U.v.players.some((p,i)=>!U.setm[i])?'ほかの人が手札を整理中…':'手札整理中…');
/* ---------- 解決の演出 ---------- */
async function banner(t,s,cls,ms){const b=$('#banner');b.className='';b.replaceChildren(el('div',{},t,s?el('small',{txt:s}):null));void b.offsetWidth;const d=(ms||1100)*sp();b.style.setProperty('--bt',d+'ms');b.className='on '+(cls||'');await wait(ms||1100);b.className='';}
function clearStage(){U.opened=0;U.hot=Math.max(0,...((U.v&&U.v.players)||[]).map(p=>p.pos))>=((U.v&&U.v.cfg.goal)||99)-6?1:0;$('#band').className='';$('#band').replaceChildren();$('#dice').classList.add('hide');$('#evc').classList.add('hide');$('#banner').className='';endDrag();}
async function intro(){Board.S.active=-1;Board.focusCell(U.v.cfg.goal,1);const v=U.v;await banner(v.cfg.mode==='A'?'晴れの岩壁':'吹雪の雪山',`山頂は ${v.cfg.goal} マス目`,'ev',1500);Board.focusCell(0,1);await wait(500);await banner('登山開始!','','',1000);}
function addLog(i,t,h){U.log.push({i,t,h});if(U.log.length>400)U.log.shift();}
async function playRound(m){const v=m.v,old=U.v,ev=m.ev;closeCur();$('#cover').classList.add('hide');U.fastNow=false;Board.manual=false;
  // 出したカードを手札から消した表示にする
  const nv=v;U.v=Object.assign({},old,{phase:'resolve',players:old.players.map((p,i)=>Object.assign({},p,{n:nv.players[i].n}))});U.inPlot=false;renderP();renderTray();renderHand();msg('解決中…');
  for(const e of ev)await play(e,nv);
  U.v=nv;U.shown=nv.players.map(p=>p.pos);Board.setPos(U.shown);U.setm=nv.players.map(()=>false);U.fastNow=false;active(-1);clearStage();layout();renderAll();
  if(nv.phase!=='end'){const hot=Math.max(...nv.players.map(p=>p.pos))>=nv.cfg.goal-6;if(hot&&!U.hot){U.hot=1;tune(nv);await banner('山頂まであと少し!',`${nv.cfg.goal}マス目まで6マス以内`,'ev',1200);}}
  if(nv.phase==='end')await finale();await phase();}
const cardEl=i=>$('#rc'+i);
async function play(e,nv){const P=U.v.players;
  if(e.t==='reveal'){renderTop(2);const band=$('#band');if(U.opened!==e.round||!cardEl(0))await showOpen(e.plays);await showExtras(e.plays);U.opened=0;document.querySelectorAll('.rc').forEach(x=>x.classList.remove('now','past'));
    const ord=e.order.map(i=>e.plays.find(x=>x.p===i));ord.forEach((x,k)=>{const c=cardEl(x.p);c.style.order=k;});for(let k=0;k<ord.length;k++){const c=cardEl(ord[k].p);c.prepend(el('span',{cls:'od',txt:k+1}));c.classList.add('now');Snd.se('order');await wait(170);c.classList.remove('now');}await wait(350);band.className='show strip';layout();await wait(250);U.k=0;}
  else if(e.t==='turn'){const i=e.p;U.fastNow=P[i].type==='cpu'||P[i].away;document.querySelectorAll('.rc.now').forEach(x=>{x.classList.remove('now');x.classList.add('past');});const c=cardEl(i);c.classList.add('now');const od=c.querySelector('.od');if(od)od.textContent=++U.k;active(i);if(seen(i))Board.focusP(i,1.25);else Board.focusP(Math.max(0,U.seat),1.25);const n=E.num(e.card),sk=E.isSkill(e.card);msg([el('b',{css:'color:var(--gold)',txt:P[i].name}),sk?` ${E.SKILLS[n].name}`:` 登攀 ${n}`]);addLog(i,`${P[i].name}:${E.cardName(e.card)}`);
    if(sk){Snd.se('skill');await banner(E.SKILLS[n].name,P[i].name,'',900);}else await wait(isMine(i)?420:480);}
  else if(e.t==='move'){if(e.spurt){Board.S.plus=e.p;Board.float(e.p,'ロープ +2','#7fd4ee');await wait(650);}const st=e.to-e.from;let k=0;if(st)await act(Board.hop(e.p,e.to,230*sp(),c=>{Snd.se('step',k++);setAlt(e.p,c);if(isMine(e.p))vib(6);}));if(st)Board.float(e.p,'+'+st,'#ffd95e');
    if(e.spurt)setTimeout(()=>{if(Board.S.plus===e.p)Board.S.plus=-1;},900*sp());
    if(e.capped){Board.twang(e.p);Snd.se('twang');vib([12,30,12]);const by=e.by>=0?P[e.by].name:'';Board.float(e.p,'ロープ限界','#ff8f86');msg(seen(e.p)?`${by}とのロープが限界`:'霧の中でロープが張った');addLog(null,where(e.p,`下の${by}とのロープで ${e.to} マスまで`));await wait(650);}else{if(!st)Board.float(e.p,'±0','#fff');addLog(null,where(e.p,`${e.from} → ${e.to} マス`));await wait(300);}}
  else if(e.t==='swap'){Snd.se('event');Board.focusMany([e.p,e.q]);await wait(200);await act(Board.swap(e.p,e.q,e.a,e.b,620*sp()));setAlt(e.p,e.a);setAlt(e.q,e.b);addLog(null,seen(e.p)&&seen(e.q)?`${P[e.q].name}と交換(${e.b} ⇄ ${e.a})`:`${P[e.q].name}と交換`);renderAlts();await wait(350);}
  else if(e.t==='haken'){if(e.hit.length)Board.focusMany([e.p,...e.hit]);Board.float(e.p,'固定!','#7fd4ee');Snd.se('safe');e.hit.forEach(j=>{Board.S.mods[j]++;Board.float(j,'ロープ −1','#ff8f86');});addLog(null,e.hit.length?`滑落しない。下の${e.hit.length}人はロープ −1`:'滑落しない');await wait(750);}
  else if(e.t==='sling'){await rollDie(e.roll,'b');Board.float(e.p,`${e.steps}マス`,'#7fd4ee');addLog(null,`追加ダイス ${e.roll} → ${e.steps}マス`);await wait(350);$('#dice').classList.add('hide');}
  else if(e.t==='pull'){Board.focusMany([e.p,...e.moves.map(x=>x.p)]);Snd.se('twang');vib(25);await act(Promise.all(e.moves.map(x=>Board.hop(x.p,x.to,360*sp()))));e.moves.forEach(x=>{Board.float(x.p,'−1','#ff8f86');setAlt(x.p,x.to);});addLog(null,`上の${e.moves.length}人を1マス下げた`);await wait(500);}
  else if(e.t==='fizzle'){Snd.se('no');Board.float(e.p,e.why==='top'?'もう一番上':'相手なし','#fff');addLog(null,'効果なし');await wait(600);}
  else if(e.t==='die'){Board.S.mods.fill(0);Board.S.plus=-1;U.fastNow=false;active(-1);renderTop(3);document.querySelectorAll('.rc').forEach(c=>c.classList.remove('now','past'));Board.focusMany(P.map((_,i)=>i));msg('ダイスの出目は…');await banner('滑落判定',U.v.fc?`予報の ${U.v.fc.join(' か ')} のどちらか`:'ダイスを振る','bad',850);await rollDie(e.v,'d');addLog(null,`ダイス ${e.v}`,2);await wait(350);
    if(e.kind==='clear'){Snd.se('safe');await banner('登攀日和','だれも滑落しない','good',1000);addLog(null,'登攀日和で滑落なし');}}
  else if(e.t==='slip'){for(const g of e.guard){Board.float(g,'ハーケンで無事','#7fd4ee');Snd.se('safe');addLog(g,`${P[g].name}:ハーケンで無事`);}
    if(e.moves.length){for(const x of e.moves)cardEl(x.p).classList.add('crack');Snd.se('crack');vib([30,40,60]);await wait(520);$('#dice').classList.add('hide');Snd.se('slip');banner('滑落!',e.moves.map(x=>P[x.p].name).join('・'),'bad',1100).catch(()=>{});let k=0;for(const x of e.moves){if(k++){Snd.se('slip');await wait(150);}active(x.p);if(seen(x.p))Board.focusMany([x.p]);await act(Board.fall([{p:x.p,to:x.to}],1050*sp()));if(isMine(x.p))vib(80);setAlt(x.p,x.to);const d=x.from-x.to;Board.float(x.p,d?'−'+d:'ふみとどまった',d?'#ff8f86':'#7fd4ee');addLog(x.p,!seen(x.p)?`${P[x.p].name}:霧の中で滑落`:d?`${P[x.p].name}:滑落 ${x.from} → ${x.to}`:`${P[x.p].name}:滑落したが ${x.to} マスのまま`);await wait(250);}active(-1);await wait(500);}
    else{Snd.se('safe');await banner('全員セーフ','','good',900);addLog(null,'だれも滑落しなかった');}$('#dice').classList.add('hide');}
  else if(e.t==='event'){$('#dice').classList.add('hide');const V=E.EVENTS[e.id];$('#band').className='';layout();addLog(null,`イベント「${V.name}」`,2);await banner('イベント発生','','ev',800);const c=$('#evc');c.replaceChildren(el('div',{cls:'rc'},el('div',{cls:'in'},el('div',{cls:'f',css:'background-image:'+IMG.eback}),el('div',{cls:'f b',css:'background-image:'+IMG['e'+e.id]}))));c.classList.remove('hide');await wait(350);c.firstChild.classList.add('up');Snd.se('event');if(e.id==='blizzard'||e.id==='fog')Snd.se('wind');U.v.fx=Object.assign({},nv.fx);renderTop();await wait(2200);c.classList.add('hide');if(e.id==='blizzard'){U.v.fx=Object.assign({},nv.fx);Board.S.blizzard=true;Board.S.m=E.baseM(nv);renderTop();Board.focusMany(P.map((_,i)=>i));await wait(1000);}
    if(e.moves.length){Board.focusMany(e.moves.map(x=>x.p));await wait(250);if(e.id==='rock'){Board.S.tok.forEach((T,i)=>{if(e.moves.some(x=>x.p===i))Board.dust(T.x,T.y-50,14,'#6b4a3a');});Snd.se('slip');vib(40);await act(Board.fall(e.moves.map(x=>({p:x.p,to:x.to})),650*sp()));}else await act(Promise.all(e.moves.map(x=>x.to!==x.from?Board.hop(x.p,x.to,260):null)));
      e.moves.forEach(x=>{const d=x.to-x.from;setAlt(x.p,x.to);Board.float(x.p,d>0?'+'+d:d<0?'−'+-d:'±0',d>0?'#ffd95e':'#ff8f86');addLog(x.p,seen(x.p)?`${P[x.p].name}:${x.from} → ${x.to}`:`${P[x.p].name}:霧の中で動いた`);});renderAlts();await wait(600);}}
  else if(e.t==='fogclear'){Board.S.fog=false;renderAlts();renderP();Snd.se('wind');Board.all();addLog(null,'霧が晴れた',2);await banner('霧が晴れた','みんなの位置が見えるようになった','good',1300);}
  else if(e.t==='win'){addLog(e.winner,`${P[e.winner].name}が登頂!`,2);}}
const FACE={1:[0,0],2:[0,-90],3:[90,0],4:[-90,0],5:[0,90],6:[0,180]};
async function rollDie(v,q){const d=$('#dice'),c=$('#cube');layout();c.style.transition='none';d.classList.remove('hide');Snd.se('dice');vib([8,40,8,40,8]);
  if(Opt.light){for(let k=0;k<7;k++){c.replaceChildren(el('div',{cls:'fc',css:'background-image:'+IMG[q+(1+(k*5+v)%6)]}));c.style.transform='none';await wait(90);}c.replaceChildren(el('div',{cls:'fc',css:'background-image:'+IMG[q+v]}));Snd.se('land');await wait(450);return;}
  const s=parseFloat(getComputedStyle(c).width)/2,T={1:'',2:'rotateY(90deg)',3:'rotateX(-90deg)',4:'rotateX(90deg)',5:'rotateY(-90deg)',6:'rotateY(180deg)'};c.replaceChildren(...[1,2,3,4,5,6].map(n=>el('div',{cls:'fc',css:`background-image:${IMG[q+n]};transform:${T[n]} translateZ(${s-.5}px)`})));
  const[rx,ry]=FACE[v];c.style.transform=`translate3d(-150px,-160px,0) scale3d(.6,.6,.6) rotateX(${rx-900}deg) rotateY(${ry-1080}deg)`;void c.offsetWidth;c.style.transition=`transform ${1150*sp()}ms cubic-bezier(.2,.75,.3,1.12)`;c.style.transform=`translate3d(0,0,0) scale3d(1,1,1) rotateX(${rx}deg) rotateY(${ry}deg)`;await wait(1130);Snd.se('land');vib(30);await wait(420);}
async function nextRound(m){const v=m.v;closeCur();U.v=v;U.setm=v.players.map(()=>false);U.inPlot=false;Snd.se('put');renderTop(0);renderP();renderTray();$('#hand').replaceChildren();msg('手札を補充中…');addLog(null,`${v.round}ターン目`,1);if(m.re)toast('捨て札を混ぜて、新しい山札にしました');
  Board.S.blizzard=E.active(v,'blizzard');Board.S.m=E.baseM(v);
  const s=[];if(E.active(v,'blizzard'))s.push('ロープ制限 −1');if(E.active(v,'clear'))s.push('滑落なし');if(E.active(v,'fog'))s.push(`霧:${E.SIGHT}マスより遠い人は見えない`+(v.fx.fog===v.round?'(このターンの終わりに晴れる)':''));
  const one=U.mine.length===1;if(one){U.seat=U.mine[0];renderHand(true);Snd.se('flip');}await banner(`${v.round}ターン目`,s.join('・')||'手札を補充','',950);if(v.fc){Snd.se('dice');vib([8,40,8]);await wait(450);Snd.se('land');addLog(null,`落石予報 ${v.fc.join(' と ')}`,2);await banner(el('span',{cls:'fcb'},'落石予報',...v.fc.map(d=>el('i',{css:'background-image:'+IMG['d'+d]}))),'出目は、このどちらかになる','bad',1900);}await phase();}
async function finale(){const w=U.v.ranking[0];Board.S.active=w;Board.focusP(w,1.5);Snd.bgm(null);await wait(500);Snd.se('win');vib([40,60,40,60,120]);Board.confetti();await banner('登頂!',nm(w),'good',2000);Board.confetti();await wait(500);}
/* ---------- シート ---------- */
function cardInfo(card){const n=E.num(card),sk=E.isSkill(card),S=E.SKILLS[n];return el('div',{cls:'bigc'},el('div',{cls:'card',css:'background-image:'+face(card)}),el('div',{},el('h3',{txt:sk?S.name:'登攀 '+n}),el('p',{txt:sk?S.text:`${n}マス登る。ロープ制限をこえた分は切り捨て。`}),el('div',{cls:'nums'},el('div',{},ic('swap'),'順番 ',el('b',{txt:n}),'番の数字'),el('div',{},ic('foot'),'進む ',el('b',{txt:sk?0:n}),'マス'),el('div',{},ic('die'),'滑落の目 ',el('b',{txt:n})))));}
const cardSheet=c=>sheet('カードの効果',cardInfo(c));
function playerSheet(i){const p=U.v.players[i],hid=Board.S.fog&&i!==U.seat;if(!hid)Board.focusP(i,1.3);sheet(p.name,el('table',{cls:'tb'},[['いまの位置',hid?'?':p.pos+'マス目'],['手札',p.n+'枚'],['滑落した回数',p.slips+'回'],['あそぶ人',p.away?'CPUが代わりに操作中':p.type==='cpu'?'CPU('+E.PERSONAS[p.persona||'careful'].name+')':'人']].map(([a,b])=>el('tr',{},el('th',{txt:a}),el('td',{txt:b})))));}
Board.onTap=i=>{if(U.v&&screen==='game'){Snd.se('tap');playerSheet(i);}};
function logView(){return el('div',{cls:'log'},U.log.length?U.log.slice().reduce((a,x)=>{if(x.h===1)a.unshift([x]);else (a[0]||(a.unshift([]),a[0])).push(x);return a;},[]).flat().map(x=>x.h===1?el('h5',{txt:x.t}):el('p',{css:x.h===2?'font-weight:900':''},el('i',{css:x.i!=null?'color:'+ART.PC[x.i].d:'color:#aaa',txt:x.i!=null?ART.PC[x.i].m:'・'}),x.t)):el('p',{txt:'まだ記録はありません'}));}
let lastC=[];const QUICK=['よろしく!','ナイス登攀!','あぶない!','ロープが重い…','まってて!','お先に!','ありがとう!','もう1回!'];
function chatView(){U.unread=0;const l=el('div',{cls:'chatl'},U.chat.length?U.chat.map(c=>el('p',{},el('b',{css:'color:'+(ART.PC[c.i]||{d:'#555'}).d,txt:(ART.PC[c.i]||{m:''}).m+c.n+' '}),c.t)):el('p',{txt:'定型文かメッセージを送れます'}));const inp=el('input',{maxlength:80,placeholder:'メッセージ(80文字まで)','aria-label':'メッセージ'}),go=t=>{t=t.trim().slice(0,80);if(!t)return;const n=Date.now();lastC=lastC.filter(x=>n-x<8000);if(lastC.length>=3){toast('少し待ってから送ってください');return;}lastC.push(n);Net.send({k:'chat',t,n:myName()});gotChat({t,n:myName(),h:Net.hash});inp.value='';};inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)go(inp.value);});
  setTimeout(()=>l.scrollTop=1e6);U.chatOpen=l;return[l,el('div',{cls:'chips',css:'margin-top:8px'},QUICK.map(q=>el('button',{cls:'chip',txt:q,on:{click:()=>go(q)}}))),el('div',{cls:'chatf'},inp,el('button',{cls:'btn sm',txt:'送る',on:{click:()=>go(inp.value)}}))];}
function logSheet(t){Snd.se('tap');const L=[['記録',logView]];if(mode!=='local')L.push(['チャット',chatView]);sheet(mode==='local'?'行動の記録':'記録とチャット',mode==='local'?logView():tabs(L,t||0),{close:()=>{U.chatOpen=null;if(U.v)renderTop();}});if(U.v)renderTop();}
const seatsNow=()=>U.v?U.v.players:Lobby?Lobby.seats:[];
function gotChat(c){const i=seatsNow().findIndex(s=>s.h===c.h);if(i<0)return;U.chat.push({i,n:seatsNow()[i].name,t:c.t});if(U.chat.length>100)U.chat.shift();Snd.se('chat');
  if(U.chatOpen&&U.chatOpen.isConnected){if(U.chat.length===1)U.chatOpen.replaceChildren();U.chatOpen.append(el('p',{},el('b',{css:'color:'+ART.PC[i].d,txt:ART.PC[i].m+seatsNow()[i].name+' '}),c.t));U.chatOpen.scrollTop=1e6;}else if(c.h!==Net.hash)U.unread++;
  if(U.v){U.say=U.say||{};U.say[i]=c.t;renderP();renderTop();clearTimeout(U['sayT'+i]);U['sayT'+i]=setTimeout(()=>{delete U.say[i];if(U.v)renderP();},4500);}else if(!U.chatOpen)toast(seatsNow()[i].name+':'+c.t);}
$('#gLog').onclick=()=>logSheet(0);$('#gChat').onclick=()=>logSheet(1);$('#gAll').onclick=()=>{Snd.se('tap');if(Board.isAll())Board.focusP(Math.max(0,U.seat),1);else Board.all();};
$('#gHome').onclick=()=>{Snd.se('tap');ask('ホームに戻りますか?',mode==='local'?'いまのゲームは終わり、続きからは遊べません。':'あなたの席はCPUが代わりに遊びます。ほかの人のゲームは続きます。','ホームに戻る',goHome,'ゲームを続ける');};
/* ---------- 設定・あそびかた ---------- */
function settings(){const rg=(k,t)=>el('label',{cls:'set'},el('span',{txt:t}),el('input',{type:'range',min:0,max:1,step:.05,value:Opt[k],'aria-label':t,on:{input:e=>{Opt[k]=+e.target.value;applyOpt();save();},change:()=>Snd.se('tap')}}));const sw=(k,t,s)=>{const b=el('button',{cls:'sw'+(Opt[k]?' on':''),role:'switch','aria-checked':Opt[k],'aria-label':t,on:{click:()=>{Opt[k]=!Opt[k];b.classList.toggle('on',Opt[k]);b.setAttribute('aria-checked',Opt[k]);applyOpt();save();Snd.se('tap');}}});return el('div',{cls:'set'},el('span',{},t,s?el('small',{txt:s}):null),b);};
  sheet('設定',[rg('bgm','BGMの音量'),rg('se','効果音の音量'),sw('mute','ミュート'),sw('fast','CPU早送り','CPUの動きを速く見せる'),sw('light','軽い表示','立体のダイスや雪・雲の演出を減らす'),el('div',{cls:'set',css:'border:0'},el('span',{txt:'チュートリアル'}),el('button',{cls:'btn sm sub',txt:'もう一度見る',on:{click:()=>{Opt.tut=false;save();closeSheet();if(screen==='game'&&U.cur&&U.cur.kind==='plot')tutorial();else toast('次のゲームの最初に表示します');}}}))]);}
function howto(){const c=Object.assign({},E.DEFAULTS,Lobby?Lobby.cfg:{}),D=E.DECK;
  const li=(bg,icon,num,name,tags,text)=>el('div',{cls:'li'},el('div',{cls:'bx',css:'background:'+bg},ic(icon,'#fff'),num!=null?el('b',{txt:num}):null),el('h4',{},name,...tags.map(t=>el('span',{cls:'tag',txt:t}))),el('p',{txt:text}));
  const row=(n,icon,t,d)=>el('div',{cls:'st'},el('b',{txt:n}),ic(icon),el('div',{},el('strong',{txt:t}),d));
  sheet('あそびかた',tabs([
   ['きほん',()=>[el('div',{cls:'lab'},'カードの数字がもつ3つの意味'),el('div',{cls:'tri3'},el('div',{},ic('swap'),el('strong',{txt:'順番'}),'小さい順に進む'),el('div',{},ic('foot'),el('strong',{txt:'進む数'}),'登攀カードだけ'),el('div',{},ic('die'),el('strong',{txt:'滑落の目'}),'出目と同じなら滑落')),el('table',{cls:'tb'},[['山頂','flag',c.goal,'マス目'],['ロープ制限','rope',c.m,'マス(1つ下の人から)'],['手札','cards',c.s,'枚まで引く'],['残す手札','cards',c.l,'枚']].map(([a,i,n,u])=>el('tr',{},el('th',{},a),el('td',{},ic(i),' ',el('b',{txt:n}),' '+u)))),el('div',{cls:'lab'},ic('skull'),'滑落すると'),el('p',{css:'margin:0;font-size:14px;line-height:1.7',txt:`自分を除いて一番下にいる人の位置から、ロープ制限(${c.m})の数だけ下のマスへ落ちます。2人以上なら、下にいる人から順に落ちます。`}),el('p',{css:'margin:4px 0 0;font-size:13px;line-height:1.7',txt:'先に落ちた人の位置も基準に入ります。もともとそのマス以下にいる人は動きません。0マスより下には落ちません。'})]],
   ['流れ',()=>[row(1,'cards','補充',`手札が${c.s}枚になるまで山札から引く。`),row(2,'hand','カードをえらぶ','全員が1枚を裏向きで出し、同時にオープン。'),row(3,'foot','小さい順に進む','同じ数字なら、オープンしたときに下のマスにいる人が先。'),row('+','cards','同じ数字で同じマスなら','手札からもう1枚ずつ出す。小さい方が先、大きい方が後。それも同じなら、さらに1枚。追加カードは順番を決めるだけで、滑落の目にもならない。'),row('!','rope','ロープ制限','ロープは、同じマスか下にいる人のうち、一番近い人につく。その人との差が制限になったら、それ以上は進めない。だれにつくかは、1マス進むたびに変わる。'),row(4,'die','ダイス','出目と同じ数字を出した人は全員滑落。'),row(5,'log','手札整理',`${c.l}枚だけ残し、ほかは捨て札へ。`),el('div',{cls:'lab'},'ダイスの出目'),el('table',{cls:'tb'},el('tr',{},el('th',{txt:'モード'}),el('th',{txt:'滑落の目'}),el('th',{txt:'イベントの目'})),['A','B'].map(m=>el('tr',{},el('td',{txt:m==='A'?'A 基本':'B ハイテンポ'}),el('td',{},el('b',{txt:E.slipFaces(m).join(' ')})),el('td',{},el('b',{txt:E.eventFaces(m).join(' ')})))))]],
   ['カード',()=>[el('div',{cls:'lab'},'登攀カード(数字のぶん登る)'),el('table',{cls:'tb'},el('tr',{},el('th',{txt:'数字'}),[1,2,3,4,5].map(n=>el('td',{},el('b',{txt:n})))),el('tr',{},el('th',{txt:'枚数'}),[1,2,3,4,5].map(n=>el('td',{txt:D.climb[n]+(n===1?'(Aだけ)':'')})))),el('div',{cls:'lab'},'スキルカード(進まない代わりに効果)'),...[1,2,3,4,5].map(n=>{const S=E.SKILLS[n];return li('#20264d',S.icon,n,S.name,[S.tag,D.skill[n]+'枚'].concat(n===1?['Aだけ']:[]),S.text);}),el('p',{css:'font-size:13px;margin:4px 0',txt:'モードBでは、数字1のカードは使いません。'})]],
   ['イベント',()=>Object.entries(E.EVENTS).map(([k,V])=>li({blizzard:'#4a6fa5',clear:'#2f8fb8',forecast:'#6a4f9a',rock:'#8a5a44',belay:'#2f8f74',fog:'#76809a'}[k],V.icon,null,V.name,[V.tag,D.event[k]+'枚'],V.text))],
   ['勝ち方',()=>[row(1,'flag','山頂に着く',`${c.goal}マス目以上に登る。`),row(2,'die','その手番を生き残る','ダイスとイベントのあとも、山頂のマス以上にいれば勝ち。滑落したら失敗。'),el('div',{cls:'lab'},'同じターンに2人以上が着いたとき'),el('table',{cls:'tb'},[['1','より高いマスにいる人'],['2','同じマスなら、出したカードの数字が小さい人'],['3','それも同じなら、先に進み終わった人']].map(([a,b])=>el('tr',{},el('th',{txt:a}),el('td',{txt:b})))),el('p',{css:'font-size:13px;line-height:1.7;margin:0',txt:`山頂の先の +1〜+${E.OVER} のマスは、この順位を決めるために使います。`})]]]));}
/* ---------- チュートリアル ---------- */
let tutI=-1;
const TUT=()=>[['#hand .card','カードを1枚えらぶ','数字は「順番」「進む数」「滑落の目」の3役。長押しで効果が見られます。'],['#slots','ここに出す','タップして「出す」、または上へドラッグ。オープン前なら選び直せます。'],['#area','ロープに注意','1つ下の人から、ロープ制限のマス数までしか離れられません。'],['#plist','みんなの位置と手札','数字はいまのマス。小さなカードは手札の枚数です。'],['#fx','山頂とロープ制限','山頂に着き、そのターンのダイスを生き残れば勝ち!']];
function tutorial(){tutI=0;$('#tut').classList.remove('hide');drawTut();}
function endTut(done){if(tutI<0)return;tutI=-1;$('#tut').classList.add('hide');if(done){Opt.tut=true;save();}}
function drawTut(){const T=TUT(),t=T[tutI],box=$('#tut'),e=$(t[0]);if(!e){endTut(true);return;}const r=e.getBoundingClientRect(),pad=t[0]==='#area'?-14:5,H=innerHeight,low=r.top+r.height/2>H/2,land=innerWidth>H;const hole=el('div',{cls:'hole',css:`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${Math.min(H-r.top,r.height)+pad*2}px`});
  const bub=el('div',{cls:'bub'},el('h3',{txt:t[1]}),el('p',{txt:t[2]}),el('div',{},el('button',{cls:'btn sm sub',txt:'とじる',on:{click:()=>{Snd.se('tap');endTut(true);}}}),el('span',{css:'font-size:13px',txt:`${tutI+1} / ${T.length}`}),el('button',{cls:'btn sm',txt:tutI===T.length-1?'はじめる':'次へ',on:{click:()=>{Snd.se('tap');if(++tutI>=T.length){tutI=T.length-1;endTut(true);}else drawTut();}}})));
  const fin=el('div',{cls:'fin',css:`background-image:url(${ART.icon('hand','#fff',128)});left:${Math.min(innerWidth-60,r.left+r.width*.5)}px;top:${Math.min(H-58,r.top+r.height*(t[0]==='#area'?.55:.5))}px`});box.replaceChildren(hole,fin,bub);
  const bh=bub.offsetHeight,bw=bub.offsetWidth;let top;if(t[0]==='#area'){if(land){const w=Math.min(400,innerWidth-r.right-12);bub.style.width=w+'px';bub.style.left=innerWidth-w/2-6+'px';top=H-bub.offsetHeight-10;}else top=r.bottom+10;}
  else if(land){top=Math.max(10,Math.min(H-bh-10,r.top));const c=r.left>innerWidth/2?r.left-bw/2-18:r.right+bw/2+18;bub.style.left=Math.max(bw/2+6,Math.min(innerWidth-bw/2-6,c))+'px';}
  else top=low?Math.max(10,r.top-bh-22):r.bottom+64;bub.style.top=Math.max(8,Math.min(H-bh-8,top))+'px';}
addEventListener('resize',()=>{if(tutI>=0)setTimeout(drawTut,80);});
/* ---------- 結果 ---------- */
let showNames=false;
function shareName(i){const p=U.v.players[i];if(mode==='local'||isMine(i)||showNames||(p.type==='cpu'))return p.name;const o=U.v.players.map((q,j)=>j).filter(j=>!isMine(j)&&U.v.players[j].type!=='cpu');return'プレイヤー'+'ABC'[o.indexOf(i)];}
const day=()=>{const d=new Date();return`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;};
function resultImg(){const v=U.v,W=1200,H=630,c=ART.mk(W,H),g=c.getContext('2d'),A=v.cfg.mode==='A';const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,A?'#1d4f9e':'#27344f');s.addColorStop(.6,A?'#7fc3ea':'#8d9db4');s.addColorStop(1,A?'#ffcfa8':'#c9d3df');g.fillStyle=s;g.fillRect(0,0,W,H);
  g.drawImage(ART.range(11,A?['#8a7fb0','#c9a7b8','rgba(255,255,255,.55)']:['#6f7f97','#98a5b6','rgba(255,255,255,.35)'],300,1),0,190,1200,460);const C=ART.cliff(v.cfg.goal,v.cfg.mode),w=v.ranking[0];g.save();g.beginPath();g.rect(0,0,470,H);g.clip();const z=1.12,cy=ART.cellY(v.players[w].pos)-40;g.translate(235,H*.52);g.scale(z,z);g.translate(-200,-cy);g.drawImage(C.img,C.x,C.y,C.w,C.h);g.strokeStyle='#1c2440';g.lineWidth=2;g.fillStyle='#e5383b';const fx=ART.cellX(v.cfg.goal)+40,fy=ART.cellY(v.cfg.goal)-60;ART.P(g,[[fx,fy],[fx+38,fy+9],[fx,fy+22]],1);g.fill();g.stroke();
  v.players.map((p,i)=>i).forEach(i=>{const p=v.players[i],m=v.players.map((q,j)=>j).filter(j=>v.players[j].pos===p.pos);g.save();g.translate(ART.cellX(p.pos)+(m.indexOf(i)-(m.length-1)/2)*24,ART.cellY(p.pos)+2);g.scale(1.25,1.25);ART.climber(g,i,{});g.restore();});g.restore();
  g.fillStyle='rgba(251,246,234,.97)';g.strokeStyle='#1c2440';g.lineWidth=6;ART.rr(g,470,34,694,562,30);g.fill();g.stroke();const L=ART.logo(360);g.drawImage(L,494,50,232,232*L.height/L.width);
  g.fillStyle='#1c2440';g.textAlign='left';g.textBaseline='middle';g.font='44px '+ART.FD;g.fillText(`${v.round}ターンで登頂`,740,96);g.font='900 25px '+ART.FZ;g.fillStyle='#5b6382';ART.fit(g,`${A?'A 基本':'B ハイテンポ'} / 山頂 ${v.cfg.goal}マス / ${day()}`,392,25,'900 $px '+ART.FZ);g.fillText(`${A?'A 基本':'B ハイテンポ'} / 山頂 ${v.cfg.goal}マス / ${day()}`,742,146);
  const n=v.ranking.length,rh=Math.min(92,340/n);v.ranking.forEach((i,k)=>{const y=212+k*rh,p=v.players[i],h=rh-12;g.fillStyle=k?'#fff':'#ffd95e';g.strokeStyle='#1c2440';g.lineWidth=4;ART.rr(g,494,y,646,h,16);g.fill();g.stroke();g.fillStyle='#1c2440';g.font=h*.62+'px '+ART.FD;g.textAlign='center';g.fillText(k+1,532,y+h/2);g.fillStyle=ART.PC[i].c;ART.rr(g,566,y+h/2-23,46,46,12);g.fill();g.stroke();g.fillStyle='#fff';g.font='900 24px '+ART.FZ;g.fillText(ART.PC[i].m,589,y+h/2+1);g.fillStyle='#1c2440';g.textAlign='left';ART.fit(g,shareName(i),330,36,'900 $px '+ART.FZ);g.fillText(shareName(i),630,y+h/2);g.textAlign='right';g.font='36px '+ART.FD;g.fillText((p.pos>=v.cfg.goal?'登頂 ':'')+p.pos,1062,y+h/2);g.font='900 22px '+ART.FZ;g.fillText('マス',1118,y+h/2+4);});
  g.textAlign='right';g.font='900 19px '+ART.FZ;g.fillStyle='#5b6382';g.fillText('kumakoubou006.github.io/climb-climb',1138,574);return c;}
function result(){const v=U.v;Snd.bgm('title');showNames=false;const box=el('div',{cls:'rb'});let cv=resultImg();
  const others=mode!=='local'&&v.players.some((p,i)=>!isMine(i)&&p.type!=='cpu');const holder=el('div',{});const redraw=()=>{cv=resultImg();cv.id='rimg';holder.replaceChildren(cv);};
  box.append(el('div',{cls:'sh'},el('h2',{txt:isMine(v.ranking[0])?(mode==='local'&&U.mine.length>1?nm(v.ranking[0])+'の勝ち!':'登頂成功! あなたの勝ち'):nm(v.ranking[0])+'の勝ち'}),el('button',{cls:'ib','aria-label':'記録',css:`background-image:url(${ART.icon('log','#fff',64)})`,on:{click:()=>logSheet(0)}})),
   el('div',{cls:'sb'},v.ranking.map((i,k)=>{const p=v.players[i];return el('div',{cls:'rr'+(k?'':' w')},el('div',{cls:'no',txt:k+1}),el('div',{cls:'mk',css:'background:'+ART.PC[i].c,txt:ART.PC[i].m}),el('div',{cls:'nm',txt:p.name}),el('small',{txt:`滑落${p.slips}回`}),el('div',{cls:'h',txt:p.pos}),el('small',{txt:'マス'}));}),holder,
    el('div',{cls:'lab'},ic('log'),'ふりかえり'),review(v),
    others?el('label',{cls:'ck'},el('input',{type:'checkbox',on:{change:e=>{showNames=e.target.checked;redraw();}}}),'画像に相手の名前を表示する'):null,
    el('div',{cls:'g3'},el('button',{cls:'btn',txt:'Xに投稿',on:{click:()=>shareX(cv)}}),el('button',{cls:'btn sub',txt:'画像を保存',on:{click:()=>dl(cv)}}),el('button',{cls:'btn sub',txt:'ほかのアプリで共有',css:'font-size:13px;padding-inline:4px',on:{click:()=>shareApp(cv)}}))),
   el('div',{cls:'sf'},el('button',{cls:'btn sub',txt:'ホームに戻る',on:{click:goHome}}),mode==='client'?el('button',{cls:'btn',disabled:true,txt:'ホスト待ち'}):el('button',{cls:'btn',txt:'もう一度',on:{click:again}})));redraw();$('#result').replaceChildren(box);show('result');Board.S.title=false;}
function review(v){const P=v.players,cols=[['climbed','登った','foot'],['falls','落ちた','skull'],['skills','スキル','bolt'],['capped','ロープで停止','rope']];
  const best=cols.map(([k])=>Math.max(...P.map(p=>p[k]||0)));
  return el('table',{cls:'tb rv'},el('tr',{},el('th',{txt:''}),cols.map(([,t,i])=>el('th',{},ic(i),el('span',{txt:t})))),v.ranking.map(i=>{const p=P[i];return el('tr',{},el('td',{},el('span',{cls:'mk',css:'background:'+ART.PC[i].c,txt:ART.PC[i].m})),cols.map(([k],j)=>el('td',{cls:(p[k]||0)===best[j]&&best[j]>0?'top':''},el('b',{txt:p[k]||0}))));}),el('caption',{txt:'数字はゲーム全体の合計。いちばん多い人に色がつきます。'}));}
function again(){if(mode==='local'){startGame();return;}const v=U.v;Lobby.seats=v.players.map(p=>({name:p.name,type:p.type==='human'&&!p.away?'human':'cpu',persona:p.type==='cpu'?p.persona:'',h:p.away?'':p.h,peer:p.away?'':p.peer}));Lobby.started=false;Lobby.random=false;stopGame();show('setup');renderSetup();pushLobby();}
const blob=c=>new Promise(r=>c.toBlob(r,'image/png'));const stext=()=>{const v=U.v,k=U.mine.length===1?v.ranking.indexOf(U.mine[0]):-1;return`「クライムクライム」${v.cfg.mode==='A'?'A 基本':'B ハイテンポ'}モード、${v.round}ターンで決着!${k>=0?`${k+1}位でした。`:''} #クライムクライム`;};
const isPhone=()=>matchMedia('(pointer:coarse)').matches;
async function dl(c){const u=URL.createObjectURL(await blob(c)),a=el('a',{href:u,download:`climbclimb_${day().replace(/\./g,'')}.png`});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('画像を保存しました');}
async function shareApp(c,url){const f=new File([await blob(c)],'climbclimb.png',{type:'image/png'}),d={files:[f],text:stext()+'\n'+SITE};try{if(navigator.canShare&&navigator.canShare(d)){await navigator.share(d);return true;}if(navigator.share){await navigator.share({text:stext(),url:SITE});return true;}}catch(e){if(e.name==='AbortError')return true;}toast('この端末では共有メニューを開けません。「画像を保存」を使ってください');return false;}
async function shareX(c){if(isPhone()&&navigator.canShare){if(await shareApp(c))return;}window.open('https://x.com/intent/post?text='+encodeURIComponent(stext())+'&url='+encodeURIComponent(SITE),'_blank','noopener');await dl(c);toast('保存した画像を、投稿画面に付けてください',4000);}
/* ---------- オンライン ---------- */
const myName=()=>(Opt.name||'プレイヤー').slice(0,10);
function nameBox(){return el('div',{cls:'seat'},el('span',{css:'font-size:14px;flex:none',txt:'あなたの名前'}),el('input',{maxlength:10,value:Opt.name,placeholder:'プレイヤー','aria-label':'あなたの名前',on:{input:e=>{Opt.name=e.target.value.trim().slice(0,10);save();}}}));}
const legal=()=>el('p',{css:'font-size:12px;line-height:1.7;margin:12px 0 0'},'つなぐと、相手と中継サーバーにIPアドレスが伝わります。遊ぶと ',el('a',{href:'terms.html',target:'_blank',rel:'noopener',txt:'利用規約'}),' と ',el('a',{href:'privacy.html',target:'_blank',rel:'noopener',txt:'プライバシーポリシー'}),' に同意したことになります。');
const BLOCK='この場所ではオンライン通信が制限されています。公開ページ(kumakoubou006.github.io/climb-climb)で開くと遊べます。';
function onlineMenu(){const bl=Net.preview();const code=el('input',{maxlength:6,placeholder:'部屋コード','aria-label':'部屋コード',autocapitalize:'characters',css:'text-transform:uppercase'});
  sheet('オンライン対戦',[bl?el('div',{cls:'inv'},el('p',{css:'margin:0',txt:BLOCK})):null,nameBox(),el('div',{css:'display:grid;gap:11px;margin-top:12px'},el('button',{cls:'btn',txt:'部屋を作って招待する',disabled:bl,on:{click:()=>{closeSheet();createRoom();}}}),el('button',{cls:'btn ice',txt:'ランダムマッチ(2〜4人)',disabled:bl,on:{click:()=>{closeSheet();randomMatch();}}}),el('div',{cls:'seat'},code,el('button',{cls:'btn sm sub',txt:'入る',disabled:bl,on:{click:()=>{const c=code.value.trim().toUpperCase();if(!/^[A-Z2-9]{6}$/.test(c)){toast('部屋コードは6文字です');return;}closeSheet();joinRoom(c);}}}))),legal()]);}
const setURL=c=>{try{const u=new URL(location.href);u.searchParams.set('room',c);history.replaceState(null,'',u);}catch(e){}};
const waitSheet=(t,p,f)=>sheet(t,el('p',{id:'wtx',css:'line-height:1.8;font-size:15px;margin:4px 0 8px',txt:p}),{nox:true,foot:[el('button',{cls:'btn sub',txt:'やめる',on:{click:()=>{closeSheet();f();}}})]});
async function createRoom(code,random,expect){code=code||Net.newCode();waitSheet('部屋を作っています','少しお待ちください…',goHome);try{mode='host';const L=defLobby(true);if(random){L.cfg=Object.assign({},E.DEFAULTS);L.random=true;L.seats=L.seats.slice(0,1);}await Net.open(code,true,NH);L.seats[0]={name:myName(),type:'human',h:Net.hash,peer:Net.me};Lobby=L;U.chat=[];U.unread=0;setURL(code);closeSheet();show('setup');renderSetup();
    if(random){const t0=Date.now(),iv=setInterval(()=>{if(Lobby!==L||L.started){clearInterval(iv);return;}const n=L.seats.length;if(n>=expect||(n>=2&&Date.now()-t0>20000)){clearInterval(iv);setTimeout(()=>{if(Lobby===L&&!L.started)startGame();},1500);}else if(Date.now()-t0>30000){clearInterval(iv);toast('相手とつながりませんでした。もう一度探します',3500);Net.close(true).then(randomMatch);}},500);}}
  catch(e){console.error(e);closeSheet();toast(BLOCK,5000);goHome();}}
async function joinRoom(code,random){waitSheet('部屋に入っています',`部屋コード ${code}`,goHome);mode='client';Lobby=null;U.chat=[];U.unread=0;setURL(code);try{await Net.open(code,false,NH);}catch(e){console.error(e);closeSheet();toast(BLOCK,5000);goHome();}}
function randomMatch(){show('home');const tx=n=>n>1?`${n}人が見つかりました。まもなく始まります…`:'対戦相手を探しています…';waitSheet('ランダムマッチ',tx(1),()=>{Net.stopMatch();goHome();});let warned=false;
  Net.match({count:n=>{const e=$('#wtx');if(e)e.textContent=tx(n);},go:(c,h,n)=>{closeSheet();h?createRoom(c,true,n):joinRoom(c,true);},blocked:()=>{if(!warned){warned=true;const e=$('#wtx');if(e)e.textContent='中継サーバーにつながりません。通信が制限された場所かもしれません。'+BLOCK;}}}).catch(e=>{console.error(e);closeSheet();toast(BLOCK,5000);});}
const WHY={full:'部屋が満員です',notfound:'部屋が見つかりませんでした。コードを確かめて、もう一度試してください。',blocked:BLOCK,hostgone:'ほかの参加者とのつながりが切れました。',started:'この部屋のゲームはもう始まっています。'};
const NH={
  name:myName,inUse:(h,peer)=>seatsNow().some(s=>s.h===h&&s.peer&&s.peer!==peer&&(s.peer===Net.me||Net.alive(s.peer))&&!s.away),roster:()=>seatsNow().map(s=>({type:s.away?'cpu':s.type,peer:s.peer})),
  snapshot:()=>U.latest?{v:U.latest.v,hand:U.latest.hand}:Lobby?{lobby:Lobby}:null,
  fail(w){if(!$('#sheetbg').classList.contains('hide')){sheetNox=false;closeSheet();}goHome();sheet('オンライン対戦',el('p',{css:'line-height:1.8;font-size:15px',txt:WHY[w]||'つながりが切れました。'}),{foot:[el('button',{cls:'btn',txt:'閉じる',on:{click:()=>closeSheet()}})]});},
  electing(){toast('ホストが抜けました。新しいホストに引き継ぎます…',3500);},
  demoted(){if(host){host.stop();host=null;}mode='client';},
  chat(d,from){const s=seatsNow().find(x=>x.peer===from);if(!s||typeof d.t!=='string')return;const n=Date.now();const r=(this.rate=this.rate||{});r[from]=(r[from]||[]).filter(x=>n-x<8000);if(r[from].length>=4)return;r[from].push(n);gotChat({t:d.t.slice(0,80),h:s.h});},
  /* ホスト側 */
  hello(h,name,peer){name=name.trim()||'プレイヤー';if(host&&Lobby&&Lobby.started){const st=host.st,i=st.players.findIndex(p=>p.h===h);if(i<0){Net.send({k:'no',why:'started'},peer);return;}const p=st.players[i],was=p.away;p.peer=peer;p.type='human';p.away=false;host.picks[i]=st.phase==='plot'?null:host.picks[i];Net.send({k:'g',m:{k:'sync',v:host.pub()},hand:st.players[i].hand.slice()},peer);if(was)tell(`${p.name}が戻りました`);return;}
    if(!Lobby)return;const S=Lobby.seats;let s=S.find(x=>x.h===h);if(!s){s=S.find(x=>x.type==='cpu');if(!s&&S.length<4){s={};S.push(s);}if(!s){Net.send({k:'no',why:'full'},peer);return;}toast(`${name}が参加しました`);Snd.se('chat');}let nn=name;while(S.some(x=>x!==s&&x.name===nn))nn=name.slice(0,8)+(1+S.indexOf(s));Object.assign(s,{name:nn,type:'human',h,peer,persona:''});renderSetup();pushLobby();},
  left(h,peer){if(host&&Lobby&&Lobby.started&&host.st.phase!=='end'){const i=host.st.players.findIndex(p=>p.h===h&&p.peer===peer);if(i>=0&&!host.st.players[i].away){host.away(i,true);tell(`${host.st.players[i].name}との接続が切れました。CPUが代わります`);}return;}
    if(host&&host.st.phase==='end'){const i=host.st.players.findIndex(p=>p.h===h);if(i>=0)host.st.players[i].away=true,U.v&&(U.v.players[i].away=true);return;}
    if(Lobby){const s=Lobby.seats.find(x=>x.h===h&&x.peer===peer);if(s){toast(`${s.name}が部屋を出ました`);if(Lobby.random)Lobby.seats.splice(Lobby.seats.indexOf(s),1);else Object.assign(s,{type:'cpu',h:'',peer:'',persona:'',name:CPUN.find(n=>!Lobby.seats.some(q=>q.name===n))});renderSetup();pushLobby();}}},
  input(h,d){if(!host)return;const i=host.st.players.findIndex(p=>p.h===h&&!p.away);if(i<0)return;if(d.k==='pick')host.pick(i,String(d.card),d.dir,d.round);else if(d.k==='unpick')host.unpick(i,d.round);else if(d.k==='extra')host.extra(i,String(d.card),d.round,d.step);else if(d.k==='keep')host.keep(i,d.cards,d.round);},
  /* 参加者側 */
  fromHost(d){if(d.k==='lobby'){if(U.v)stopGame();U.latest=null;if(sheetNox)closeSheet();Lobby={cfg:d.cfg,seats:d.seats,random:d.random,online:true};mode='client';if(screen!=='setup')show('setup');renderSetup();}
    else if(d.k==='g'&&d.m){if(sheetNox)closeSheet();if(!Lobby||!Lobby.started)Lobby={cfg:d.m.v?d.m.v.cfg:{},seats:d.m.v?d.m.v.players:[],online:true,started:true};if(d.m.v&&d.hand)U.latest={v:d.m.v,hand:d.hand};else if(d.m.k==='info'&&d.m.v&&U.latest)U.latest.v.players.forEach((p,i)=>Object.assign(p,{away:d.m.v.players[i].away,h:d.m.v.players[i].h,peer:d.m.v.players[i].peer}));
      if(d.m.k==='sync'){U.gen++;U.q=[];U.busy=false;}let hs=null;if(d.hand){const v=d.m.v,i=v.players.findIndex(p=>p.h===Net.hash);hs={[i]:d.hand};}push(d.m,hs);}},
  /* ホストを引き継ぐ */
  takeover(c){mode='host';const snap=c.best;if(snap&&snap.v){const v=snap.v,hands=[];v.players.forEach((p,i)=>{if(p.h===Net.hash)hands[i]=U.latest.hand;else if(p.type==='human'&&c.hands[p.h]){hands[i]=c.hands[p.h].hand;p.peer=c.hands[p.h].peer;p.away=false;}else if(p.type==='human'){p.away=true;p.persona=p.persona||'trick';}if(p.h===Net.hash)p.peer=Net.me;});
      if(host)host.stop();host=new Host({st:Host.rebuild(v,hands),ver:v.ver+1,online:true,speed:()=>Opt.fast?.35:1,emit:deliver});Lobby={cfg:v.cfg,seats:v.players,online:true,started:true};U.latest=null;U.gen++;U.q=[];U.busy=false;host.sync();tell(`${myName()}が新しいホストになりました`);}
    else if(Lobby){Lobby.seats=Lobby.seats.map((s,i)=>{if(s.type!=='human')return s;if(s.h===Net.hash)return Object.assign(s,{peer:Net.me});const x=c.hands[s.h];return x?Object.assign(s,{peer:x.peer}):{name:CPUN.find(n=>!Lobby.seats.some(q=>q.name===n)),type:'cpu',persona:'',h:'',peer:''};});const k=Lobby.seats.findIndex(s=>s.h===Net.hash);if(k>0)Lobby.seats.unshift(...Lobby.seats.splice(k,1));if(Lobby.random)Lobby.random=false;toast('あなたが新しいホストになりました');renderSetup();pushLobby();}
    else NH.fail('hostgone');}};
const tell=t=>{deliver({k:'info',t,v:host.pub()},null);};
/* ---------- 起動 ---------- */
let touched=false;
function firstTouch(){if(!Snd.ensure())return;if(touched)return;touched=true;$('#soundhint').classList.add('off');if(screen==='home'||screen==='setup'||!U.v)Snd.bgm('title');else tune(U.v);}
addEventListener('pointerdown',firstTouch,true);addEventListener('pointerup',()=>Snd.ensure(),true);addEventListener('keydown',firstTouch,true);
async function boot(){try{await Promise.all([document.fonts.load('20px "Dela"','クライム'),document.fonts.load('700 16px "Zen"','山頂'),document.fonts.load('900 16px "Zen"','山頂')]);await document.fonts.ready;}catch(e){}
  await bake();const lg=ART.logo(430);$('#logo').append(lg);Board.init($('#cv'));applyOpt();show('home');$('#home').classList.add('ok');document.body.dataset.ready='1';
  const rm=(URLP.get('room')||'').toUpperCase();if(/^[A-Z2-9]{6}$/.test(rm)){if(Net.preview())toast(BLOCK,6000);else{if(Net.known(rm))joinRoom(rm);else sheet('招待が届いています',[el('p',{css:'margin:0 0 8px;font-size:15px;line-height:1.7',txt:`部屋コード ${rm}`}),nameBox(),legal()],{foot:[el('button',{cls:'btn sub',txt:'やめる',on:{click:()=>{closeSheet();goHome();}}}),el('button',{cls:'btn',id:'bJoin',txt:'部屋に入る',on:{click:()=>{closeSheet();joinRoom(rm);}}})]});}}}
window.CC={redraw:()=>{renderTray();renderHand();},U,Opt,Net,Board,get host(){return host;},get mode(){return mode;},get screen(){return screen;},get Lobby(){return Lobby;},resultImg};
boot();
})();
