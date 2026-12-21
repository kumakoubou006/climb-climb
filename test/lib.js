const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
exports.pw=require('/opt/npm-tools/node_modules/playwright');
exports.serve=port=>http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html;charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(port,'127.0.0.1');
exports.turbo=k=>`(()=>{const s=window.setTimeout;window.setTimeout=(f,m,...a)=>s(f,(m||0)<25000?(m||0)/${k}:m,...a);})()`;
/* 人の席を自動で操作する(ときどき選び直す) */
exports.bot=`window.BOT=setInterval(()=>{const c=CC.U.cur;if(CC.U.busy||!c)return;const b=[...document.querySelectorAll('#mb .btn')],h=[...document.querySelectorAll('#hand .card')];const tap=e=>{const r=e.getBoundingClientRect(),o={bubbles:true,pointerId:1,clientX:r.x+5,clientY:r.y+5,button:0};e.setPointerCapture=()=>{};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));};
 const cv=document.querySelector('#cover:not(.hide) .btn');if(cv){cv.click();return;}
 if(c.kind==='plot'){if(c.placed){if(CC.mode!=='local'){if(Math.random()<.02)b[0]&&b[0].click();return;}(Math.random()<.2?b[0]:b[b.length-1]).click();}else if(c.sel)b[b.length-1].click();else if(h.length)tap(h[Math.floor(Math.random()*h.length)]);}
 else if(c.kind==='tie'){if(!c.sel)tap(h[Math.floor(Math.random()*h.length)]);else b[b.length-1].click();}
 else if(c.kind==='keep'){if(c.keep.length<CC.U.v.cfg.l)tap(h[Math.floor(Math.random()*h.length)]);else b[b.length-1].click();}},25);setInterval(()=>{const cv=document.querySelector('#cover:not(.hide) .btn');if(cv)cv.click();},40);`;
