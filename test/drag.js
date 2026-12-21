/* ドラッグ中に何が起きても、カードが画面に残らないこと。node test/drag.js [htmlファイル] */
const {pw}=require('./lib.js');const f='file://'+require('path').resolve(process.argv[2]||__dirname+'/../index.html');
(async()=>{const b=await pw.chromium.launch();let bad=0;const p=await(await b.newContext({viewport:{width:375,height:667},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>{bad++;console.log(e.message);});const cdp=await p.context().newCDPSession(p);
const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id:id||0}))});
const start=async()=>{await p.goto(f);await p.waitForFunction(()=>document.body.dataset.ready==='1');await p.evaluate(()=>{CC.Opt.tut=true;});await p.click('#bStart');await p.click('#bGo');await p.waitForFunction(()=>CC.U.cur&&!CC.U.busy,null,{timeout:20000});await p.waitForTimeout(300);};
const box=async n=>{const r=await p.locator('#hand .card').nth(n).boundingBox();return[r.x+30,r.y+40];};const left=()=>p.evaluate(()=>document.querySelectorAll('.card.drag').length+[...document.querySelectorAll('#hand .card')].filter(e=>getComputedStyle(e).visibility==='hidden'||(getComputedStyle(e).opacity==='0')).length);
const ck=async(t,extra)=>{await p.waitForTimeout(350);const n=await left(),ok=!n&&(extra===undefined||extra);if(!ok)bad++;console.log(ok?'OK':'NG',t,n?'残り'+n:'');};
const lift=async()=>{const[x,y]=await box(1);await T('touchStart',[[x,y]]);await T('touchMove',[[x,y-20]]);await T('touchMove',[[x,y-60]]);return[x,y];};
const slot=async()=>{const r=await p.locator('#slots').boundingBox();return[r.x+r.width/2,r.y+r.height/2];};
await start();let[sx,sy]=await slot();await lift();await T('touchMove',[[sx,sy]]);await T('touchEnd',[]);await ck('ふつうに出す',await p.evaluate(()=>!!CC.U.cur.placed));await p.click('text=選び直す');
await lift();await p.evaluate(()=>CC.redraw?CC.redraw():document.querySelector('#hand').replaceChildren(...[...document.querySelectorAll('#hand .card')].map(e=>e.cloneNode(true))));[sx,sy]=await slot();await T('touchMove',[[sx,sy]]);await T('touchEnd',[]);await ck('ドラッグ中に手札が描き直される');
await start();{const[x,y]=await lift();const[x2,y2]=await box(3);await T('touchStart',[[x,y-60,0],[x2,y2,1]]);await T('touchEnd',[[x,y-60,0]]);await T('touchMove',[[sx,sy,0]]);await T('touchEnd',[]);await ck('2本目の指でほかの札に触れる');}
await start();await lift();await T('touchCancel',[]);await ck('OSに操作を取り上げられる',await p.evaluate(()=>!CC.U.cur.placed));
await lift();await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await T('touchEnd',[]);await ck('ほかのアプリに切り替わる');
await start();{const[x,y]=await lift();await p.evaluate(()=>{CC.host.auto(CC.U.seat);});await p.waitForFunction(()=>CC.U.inPlot===false,null,{timeout:15000});await T('touchMove',[[x,y-100]]);await ck('ドラッグ中に時間切れで次へ進む');await T('touchEnd',[]);}
await b.close();process.exit(bad?1:0);})();
