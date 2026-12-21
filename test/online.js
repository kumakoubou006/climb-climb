/* オンラインのテスト。ローカルの中継サーバーで、別々のタブをつなぐ */
const L=require('./lib.js');(async()=>{const srv=L.serve(8124),rel=require('./relay.js')(8125);const b=await L.pw.chromium.launch();let bad=0;const U='http://127.0.0.1:8124/?relay='+encodeURIComponent('ws://127.0.0.1:8125');
const c=await b.newContext({viewport:{width:375,height:667}});const errs=[];
const tab=async(n,u)=>{const p=await c.newPage();p.nm=n;p.on('pageerror',e=>errs.push(n+':'+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+':'+m.text());});await p.addInitScript(L.turbo(4));await p.addInitScript(`if(location.protocol==='http:')localStorage.setItem('climbclimb',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('climbclimb')||'{}'),{tut:true,name:'${n}'})))`);await p.goto(u||U);await p.waitForFunction(()=>document.body.dataset.ready==='1');return p;};
const ck=(t,v,x)=>{if(!v)bad++;console.log(v?'OK':'NG',t,x||'');};
const same=async(ps,t)=>{const v=await Promise.all(ps.map(p=>p.evaluate(()=>JSON.stringify([CC.U.v.round,CC.U.v.players.map(q=>q.pos),CC.U.v.discard.length]))));ck(t,v.every(x=>x===v[0]),v[0]+(v.every(x=>x===v[0])?'':' / '+v.slice(1).join(' / ')));};
const bot=p=>p.evaluate(L.bot),stop=p=>p.evaluate(()=>clearInterval(window.BOT));const plot=(p,r)=>p.waitForFunction(r=>CC.U.v&&CC.U.inPlot&&CC.U.v.round>=r&&CC.U.cur&&!CC.U.busy,r,{timeout:120000});
try{
const A=await tab('アキ');await A.click('#bOnline');await A.click('text=部屋を作って招待する');await A.waitForSelector('.code');const code=await A.textContent('.inv .code');
const join=async n=>{const p=await tab(n,U+'&room='+code);if(await p.locator('#bJoin').count())await p.click('#bJoin');await p.waitForFunction(()=>CC.screen==='setup',null,{timeout:40000});return p;};
const B=await join('ビイ'),C=await join('シイ');await A.waitForFunction(()=>CC.Lobby.seats.filter(s=>s.type==='human').length===3);await A.screenshot({path:'/tmp/s/on_host.png'});
await A.click('.pm[aria-label="ロープ制限を増やす"]');await B.waitForFunction(()=>CC.Lobby.cfg.m===4);ck('参加者にホストの準備画面が同期',1);ck('参加者は操作できない',await B.evaluate(()=>document.querySelector('#bGo').disabled&&!!document.querySelector('.sb.ro')));await B.screenshot({path:'/tmp/s/on_guest.png'});
await A.click('.pm[aria-label="ロープ制限を減らす"]');await A.click('#bGo');await Promise.all([A,B,C].map(p=>plot(p,1)));await same([A,B,C],'開始時の状態が同じ');
const hh=await B.evaluate(()=>Object.keys(CC.U.hands).length);ck('自分の手札だけ届く',hh===1);
await B.locator('#hand .card').first().click();await B.click('#mb .btn:last-child');await A.waitForFunction(()=>CC.U.setm[CC.U.v.players.findIndex(p=>p.name==='ビイ')]);await B.click('text=選び直す');await A.waitForFunction(()=>!CC.U.setm[CC.U.v.players.findIndex(p=>p.name==='ビイ')]);ck('選び直しが同期',1);
await B.click('#gChat');await B.click('text=ナイス登攀!');await A.waitForFunction(()=>CC.U.chat.length===1);await A.waitForTimeout(100);await A.screenshot({path:'/tmp/s/on_chat.png'});await B.screenshot({path:'/tmp/s/on_chat2.png'});await B.click('#sheet .x');ck('チャットが届く',1);
await Promise.all([A,B,C].map(bot));await Promise.all([A,B,C].map(p=>plot(p,3)));await Promise.all([A,B,C].map(stop));await Promise.all([A,B,C].map(p=>p.waitForFunction(()=>!CC.U.busy)));
// 切断と復帰
await C.goto('about:blank');await A.waitForFunction(()=>CC.host.st.players.some(p=>p.away),null,{timeout:40000});ck('切断した席はCPUになる',1);
await C.goto(U+'&room='+code);await C.waitForFunction(()=>window.CC&&CC.screen==='game',null,{timeout:60000});await A.waitForFunction(()=>!CC.host.st.players.some(p=>p.away));ck('同じタブで開き直すと席に戻る',await C.evaluate(()=>CC.U.v.players[CC.U.seat].name==='シイ'));
await Promise.all([A,B,C].map(bot));const r0=await A.evaluate(()=>CC.host.st.round);await Promise.all([A,B,C].map(p=>plot(p,r0+1)));
const before=await B.evaluate(()=>({pos:CC.U.v.players.map(p=>p.pos),round:CC.U.v.round}));await A.close();
await B.waitForFunction(()=>CC.mode==='host',null,{timeout:60000});ck('ホストが抜けると次の人が引き継ぐ',1);const al=await B.evaluate(()=>{const s=CC.host.st,a=[...s.deck,...s.discard,...s.players.flatMap(p=>p.hand)];return{n:a.length,u:new Set(a).size,all:E.allCards(s.cfg.mode).length,away:s.players.map(p=>p.away?1:0),round:s.round};});ck('引き継ぎ後もカードの重複・欠けなし',al.u===al.all&&al.n>=al.all-3&&al.n<=al.all,JSON.stringify(al));ck('元ホストはCPU',al.away[0]===1);
await Promise.all([B,C].map(p=>p.waitForFunction(()=>CC.screen==='result',null,{timeout:240000})));await same([B,C],'最後の状態が同じ');await C.waitForTimeout(300);await C.screenshot({path:'/tmp/s/on_res.png'});
ck('共有名を伏せる',await C.evaluate(()=>document.body.innerText.includes('画像に相手の名前を表示する')));
await B.click('text=もう一度');await C.waitForFunction(()=>CC.screen==='setup',null,{timeout:20000});ck('もう一度で準備画面に戻る',1);await B.close();await C.waitForFunction(()=>CC.mode==='host',null,{timeout:60000});ck('準備中のホスト交代',1);await C.close();
// ランダムマッチ
const R=[await tab('エル'),await tab('エム'),await tab('エヌ')];for(const p of R){await p.click('#bOnline');await p.click('text=ランダムマッチ(2〜4人)');}await Promise.all(R.map(p=>p.waitForFunction(()=>CC.screen==='game',null,{timeout:90000})));ck('ランダムマッチで3人が始まる',await R[0].evaluate(()=>CC.U.v.players.length===3&&CC.U.v.players.every(p=>p.type==='human')));
}catch(e){bad++;console.log('NG 例外',e.message.slice(0,400));for(const p of c.pages())console.log(p.nm,await p.evaluate(()=>window.CC&&JSON.stringify({s:CC.screen,m:CC.mode,b:CC.U.busy,q:CC.U.q.length,r:CC.U.v&&CC.U.v.round,ph:CC.U.v&&CC.U.v.phase,cur:CC.U.cur&&CC.U.cur.kind,code:CC.Net.code,host:CC.Net.host,h:CC.host&&{p:CC.host.st.phase,r:CC.host.st.round,pk:CC.host.picks,k:CC.host.keeps}})).catch(()=>''));}
console.log('エラー',errs);await b.close();srv.close();rel.close();process.exit(bad||errs.length?1:0);})();
