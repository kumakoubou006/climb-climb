/* オンライン対戦。Trystero(WebRTC)で直接つなぐ */
const Net=(()=>{
const APP='climb-climb-kumakoubou-v1',local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let room=null,act=null,code='',me='',cid='',hash='',hostPeer='',term=0,isHost=false,alive=new Set(),byPeer=new Map(),dead=new Set(),miss=0,tick=0,H={},electT=0,collect=null,joined=false,phase='';
const ss={get(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},set(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}};
/* 部屋ごとの識別子を端末に24時間だけ覚える。別のタブで開き直しても、同じ席に戻れる */
const DAY=864e5,ls={all(){try{const o=JSON.parse(localStorage.getItem('cc_rooms')||'{}'),n=Date.now();for(const k in o)if(!o[k]||n-o[k].t>DAY)delete o[k];return o;}catch(e){return{};}},get(c){const r=this.all()[c];return r&&r.cid;},set(c,cid){try{const o=this.all();o[c]={cid,t:Date.now()};localStorage.setItem('cc_rooms',JSON.stringify(o));}catch(e){}}};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return[...new Uint8Array(b)].slice(0,12).map(x=>x.toString(16).padStart(2,'0')).join('');}
async function ident(c,fresh){if(!c){if(!cid){cid=ss.get('cc_cid')||rid();ss.set('cc_cid',cid);hash=await sha(cid);}return;}
  cid=fresh?rid():(ss.get('cc_cid:'+c)||ls.get(c)||rid());ss.set('cc_cid:'+c,cid);ls.set(c,cid);hash=await sha(cid);}
const known=c=>!!(ss.get('cc_cid:'+c)||ls.get(c));
const relay=()=>{const r=local&&new URLSearchParams(location.search).get('relay');return r?{urls:[r]}:{redundancy:6};};
const cfg=()=>Object.assign({appId:APP,identity:'none',relayConfig:relay()},local?{rtcConfig:{iceServers:[]}}:{});
const preview=()=>/(^|\.)claude(usercontent)?\.(ai|com|site)$/.test(location.hostname)||location.protocol==='about:'||location.protocol==='blob:'||!('RTCPeerConnection'in window)||!(window.crypto&&crypto.subtle);
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(6))].map(x=>A[x%32]).join('');}
const send=(m,to)=>{if(act)act.send(m,to?{target:to}:undefined).catch(()=>{});};
async function open(c,asHost,h){await close();await ident(c);code=c;H=h;isHost=asHost;term=asHost?1:0;hostPeer='';alive=new Set();byPeer=new Map();dead=new Set();miss=0;joined=asHost;phase='';
  room=Trystero.joinRoom(cfg(),'r-'+c);const R=room;act=room.makeAction('m');act.onMessage((d,x)=>{if(R===room)recv(d,x.peerId);});
  room.onPeerJoin(x=>{if(R!==room)return;alive.add(x.peerId);if(isHost)send({k:'iam',term},x.peerId);});
  room.onPeerLeave(x=>{if(R!==room)return;gone(x.peerId);});
  me=(await room.getSelf()).peerId;if(asHost)hostPeer=me;
  clearInterval(tick);tick=setInterval(()=>{if(isHost){if(++miss%2===0)send({k:'hb',term});}else if(hostPeer&&++miss>9)lost();},2000);
  if(!asHost){const t0=R;setTimeout(()=>{if(room===t0&&!joined&&!isHost&&!hostPeer)H.fail(relayOpen()?'notfound':'blocked');},25000);}
  return R;}
function relayOpen(){try{return Object.values(Trystero.getRelaySockets()).some(s=>s.readyState===1);}catch(e){return true;}}
async function close(bye){clearInterval(tick);clearTimeout(electT);if(room){const r=room;if(bye)send({k:'bye'});room=null;act=null;hostPeer='';isHost=false;code='';if(bye)await new Promise(f=>setTimeout(f,200));try{await Promise.race([r.leave(),new Promise(f=>setTimeout(f,1500))]);}catch(e){}}}
function gone(p){alive.delete(p);dead.add(p);const h=byPeer.get(p);byPeer.delete(p);if(isHost){if(h)H.left(h,p);}else if(p===hostPeer)lost();}
function lost(){if(isHost||!room)return;dead.add(hostPeer);hostPeer='';elect();}
/* 席順で一番上の、つながっている人が新しいホストになる */
function elect(){clearTimeout(electT);const R=(H.roster()||[]).filter(s=>s.type==='human'&&s.peer&&!dead.has(s.peer)&&(s.peer===me||alive.has(s.peer)));
  if(!R.length)return H.fail('hostgone');H.electing();
  if(R[0].peer===me)takeover();else{const c=R[0].peer;electT=setTimeout(()=>{if(!hostPeer){dead.add(c);elect();}},8000);}}
function takeover(){term++;isHost=true;hostPeer=me;joined=true;collect={hands:{},best:H.snapshot()};send({k:'iam',term,need:1});
  setTimeout(()=>{const c=collect;collect=null;if(isHost&&c)H.takeover(c);},alive.size?2500:300);}
async function recv(d,from){if(!d||typeof d!=='object'||typeof d.k!=='string')return;alive.add(from);dead.delete(from);
  if(from===hostPeer)miss=0;
  if(d.k==='iam'){const t=d.term|0;if(t>term||(t===term&&!isHost&&!hostPeer)||(isHost&&t===term&&from<me)){const was=isHost;term=t;isHost=false;hostPeer=from;miss=0;clearTimeout(electT);if(was)H.demoted();
      const sn=H.snapshot();send({k:'hello',cid,name:H.name(),need:d.need?1:0,snap:d.need&&sn?sn:null},from);}else if(isHost&&t<term)send({k:'iam',term},from);return;}
  if(d.k==='hb'){if(from!==hostPeer&&!isHost&&(d.term|0)>=term)send({k:'who'},from);else if(isHost&&(d.term|0)<term)send({k:'iam',term},from);return;}
  if(d.k==='who'){if(isHost)send({k:'iam',term},from);return;}
  if(d.k==='bye'){gone(from);return;}
  if(d.k==='chat'){H.chat(d,from);return;}
  if(isHost){
    if(d.k==='hello'){if(typeof d.cid!=='string'||d.cid.length>64)return;const h=await sha(d.cid);
      /* 同じ端末の別のタブが、同じ識別子でまだつながっているとき */
      if(!collect&&H.inUse(h,from)){send({k:'no',why:'dup'},from);return;}byPeer.set(from,h);
      if(collect){collect.hands[h]={hand:d.snap&&d.snap.hand,peer:from};if(d.snap&&d.snap.v&&d.snap.v.ver>((collect.best&&collect.best.v&&collect.best.v.ver)||0))collect.best=d.snap;return;}
      H.hello(h,String(d.name||'').slice(0,10),from);return;}
    const h=byPeer.get(from);if(h)H.input(h,d);return;}
  if(from!==hostPeer)return;
  if(d.k==='no'){if(d.why==='dup'){await ident(code,true);send({k:'hello',cid,name:H.name()},from);return;}H.fail(d.why);return;}
  joined=true;H.fromHost(d);}

/* ---- ランダムマッチ ---- */
let lob=null;
async function match(cb){await close();await stopMatch();await ident();const r=Trystero.joinRoom(cfg(),'lobby'),a=r.makeAction('w'),L={r,a,wait:new Map(),since:Date.now(),chg:Date.now(),done:false};lob=L;const id=(await r.getSelf()).peerId;
  const say=t=>a.send({k:'w'},t?{target:t}:undefined).catch(()=>{});
  r.onPeerJoin(x=>say(x.peerId));r.onPeerLeave(x=>{if(L.wait.delete(x.peerId))L.chg=Date.now();cb.count(L.wait.size+1);});
  a.onMessage((d,x)=>{if(L.done||!d)return;if(d.k==='w'){if(!L.wait.has(x.peerId)){L.chg=Date.now();}L.wait.set(x.peerId,Date.now());cb.count(L.wait.size+1);}
    else if(d.k==='go'&&/^[A-Z2-9]{6}$/.test(d.code||'')){L.done=true;stopMatch();cb.go(d.code,false,0);}});
  L.iv=setInterval(()=>{if(L.done)return;say();for(const[k,t]of L.wait)if(Date.now()-t>9000){L.wait.delete(k);cb.count(L.wait.size+1);}
    const ids=[id,...L.wait.keys()].sort();if(ids.length>=2&&ids[0]===id&&(ids.length>=4||Date.now()-L.chg>7000)){L.done=true;const c=newCode(),mem=ids.slice(1,4);
      Promise.all(mem.map(t=>a.send({k:'go',code:c},{target:t}).catch(()=>{}))).then(()=>setTimeout(()=>{stopMatch();cb.go(c,true,mem.length+1);},400));}
    if(!L.wait.size&&Date.now()-L.since>12000&&!relayOpen())cb.blocked();},2000);}
async function stopMatch(){if(!lob)return;const L=lob;lob=null;L.done=true;clearInterval(L.iv);try{await Promise.race([L.r.leave(),new Promise(f=>setTimeout(f,1500))]);}catch(e){}}
return{known,alive:p=>alive.has(p),open,close,send,match,stopMatch,newCode,preview,ident,get code(){return code;},get isHost(){return isHost;},get me(){return me;},get hash(){return hash;},get host(){return hostPeer;},get on(){return!!room;},relayOpen};
})();
