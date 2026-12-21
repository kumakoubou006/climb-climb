const {chromium}=require('/opt/npm-tools/node_modules/playwright');const V={p:[375,667,1.5],l:[667,375,1.5],d:[1280,800,1]};const {execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch();for(const k of(process.argv[2]||'p,l,d').split(',')){const[w,h,s]=V[k];const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:s,isMobile:k!=='d',hasTouch:k!=='d'});const p=await c.newPage();p.on('pageerror',e=>console.log(k,e.message));const N=[];const shot=async n=>{await p.screenshot({path:`/tmp/s/x_${k}_${n}.png`});N.push(n);};
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForFunction(()=>document.body.dataset.ready==='1');await p.evaluate(()=>{CC.Opt.tut=true;});
await p.click('#bHow');for(let i=0;i<5;i++){await p.locator('.tabs button').nth(i).click();await p.waitForTimeout(60);await shot('how'+i);}await p.click('#sheet .x');await p.click('#bSet');await p.waitForTimeout(250);await shot('set');await p.click('#sheet .x');await p.click('#bOnline');await p.waitForTimeout(250);await shot('online');await p.click('#sheet .x');
await p.click('#bStart');await p.evaluate(()=>CC.Lobby.cfg.mode='B');await p.click('#bGo');await p.waitForFunction(()=>CC.U.cur);
const st=async(pos,o)=>{await p.evaluate(([pos,o])=>{const s=CC.host.st;s.players.forEach((q,i)=>q.pos=pos[i]);Object.assign(s,o||{});CC.host.picks=[];CC.host.sync();},[pos,o||{}]);await p.waitForTimeout(1600);};
await st([21,19,23,20],{fx:{blizzard:1,clear:0,fog:0}});await p.locator('#hand .card').first().click();await p.waitForTimeout(800);await shot('B21');
await st([21,19,23,20],{fx:{blizzard:0,clear:0,fog:1}});await shot('fog');await p.click('#gAll');await p.waitForTimeout(1500);await shot('all');await p.evaluate(()=>{const e=document.querySelector('#hand .card');e.setPointerCapture=()=>{};});
await p.click('#gLog');await p.waitForTimeout(200);await shot('log');await p.click('#sheet .x');await p.click('#gHome');await p.waitForTimeout(200);await shot('ask');await p.click('#sheet .btn.sub');
// イベント
await p.evaluate(()=>{const s=CC.host.st;s.fx={blizzard:0,clear:0,fog:0};s.edeck.push('rock');const ns=[0,1,2,3,4].map(()=>0);for(let k=0;k<4000;k++){s.seed=k;const t={seed:k};const c=JSON.parse(JSON.stringify(s));const pk=c.players.map(q=>({card:q.hand[0],dir:1}));E.playRound(c,pk);if([1,6].includes(c.last.die)){break;}}CC.host.sync();});await p.waitForTimeout(700);
await p.evaluate(()=>{CC.host.picks=[];CC.host.st.players.forEach((q,i)=>CC.host.picks[i]={card:q.hand[0],dir:1});CC.host.check();});await p.waitForFunction(()=>!document.querySelector('#evc').classList.contains('hide'),null,{timeout:60000}).then(()=>p.waitForTimeout(1300)).then(()=>shot('event')).catch(()=>console.log('no event'));
await p.evaluate(()=>{CC.U.gen++;CC.U.q=[];CC.U.busy=false;const s=CC.host.st;s.players.forEach((q,i)=>{q.pos=[29,28,25,28][i];q.slips=i;});s.phase='end';s.ranking=[0,1,3,2];s.round=13;CC.host.sync();});await p.waitForTimeout(900);await shot('res');
await c.close();execFileSync('python3',['-c',`
from PIL import Image
N='${N.join(',')}'.split(',');k='${k}';w,cols={'p':(375,7),'l':(560,4),'d':(640,4)}[k]
ims=[Image.open(f'/tmp/s/x_{k}_{n}.png').convert('RGB') for n in N];ims=[i.resize((w,int(i.height*w/i.width))) for i in ims];h=ims[0].height;r=(len(ims)+cols-1)//cols
o=Image.new('RGB',(cols*(w+8),r*(h+8)),'#888')
for i,m in enumerate(ims):o.paste(m,((i%cols)*(w+8),(i//cols)*(h+8)))
o.save(f'/tmp/s/x_sheet_{k}.png')`]);}await b.close();})();
