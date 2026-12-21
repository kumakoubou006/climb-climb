const {chromium}=require('/opt/npm-tools/node_modules/playwright');const path='file://'+require('path').resolve(__dirname,'../index.html');
const V={p:[375,667,2,true],l:[667,375,2,true],d:[1280,800,1,false]};
(async()=>{const which=(process.argv[2]||'p,l,d').split(',');const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});require('fs').mkdirSync('/tmp/s',{recursive:true});
for(const k of which){const[w,h,s,t]=V[k];const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:s,hasTouch:t,isMobile:t});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
 await p.goto(path);await p.waitForFunction(()=>document.body.dataset.ready==='1');await p.waitForTimeout(600);const shot=n=>p.screenshot({path:`/tmp/s/${k}_${n}.png`});await shot('1home');
 await p.click('#bStart');await p.waitForTimeout(300);await shot('2setup');await p.click('#bGo');await p.waitForTimeout(900);await shot('3intro');await p.waitForFunction(()=>CC.U.cur&&CC.U.inPlot,null,{timeout:20000});await p.waitForTimeout(900);await shot('4tut');
 for(let i=0;i<5;i++){if(i===2)await shot('4tut3');await p.click('#tut .btn:last-child');await p.waitForTimeout(150);}
 await p.locator('#hand .card').nth(1).click();await p.waitForTimeout(900);await shot('5sel');await p.locator('#mb .btn:last-child').click();await p.waitForTimeout(300);await shot('6placed');await p.locator('#mb .btn:last-child').click();
 await p.waitForSelector('#band.big',{timeout:9000});await p.waitForTimeout(1200);await shot('7open');await p.waitForSelector('#band.strip');await p.waitForTimeout(1300);await shot('8move');await p.waitForFunction(()=>!document.querySelector('#dice').classList.contains('hide'),null,{timeout:40000});await p.waitForTimeout(2300);await shot('9die');
 await p.waitForFunction(()=>CC.U.cur&&CC.U.cur.kind==='keep',null,{timeout:30000});await p.waitForTimeout(500);await p.locator('#hand .card').nth(0).click();await p.waitForTimeout(200);await shot('10keep');
 console.log(k,'errors',err);await c.close();}
await b.close();})();
