/* ルールの確認 */
const E=require('../src/engine.js'),A=require('assert');const res=(pos,plays,o={})=>{const p=pos.slice(),r=E.resolvePlays(p,plays.map(([i,c,d])=>({p:i,card:c+'-0',dir:d||1})),{roll:()=>o.roll||6,lim:o.m||3,max:33},null);return{p,...r};};
A.deepEqual(res([0,0,0],[[0,'c5'],[1,'c1'],[2,'c1']]).p,[4,1,1]);// 1つ下(1マス)+3で止まる
A.deepEqual(res([5,0],[[0,'c2'],[1,'c5']]).order,[0,1]);A.deepEqual(res([5,0],[[0,'c3'],[1,'c3']]).order,[1,0]);// 同数字は下の人から
A.deepEqual(res([5,0],[[0,'c3'],[1,'c5']]).p,[5,5]);// 差が開いていると進めない
// 下との差が制限以上なら進めない(上に人がいても)
for(const c of['c1','c2','c5'])for(const p of[[5,0,7],[5,0,6],[3,0,4],[3,0,8],[5,0]])A.deepEqual(res(p,[[0,c]]).p,p);
A.deepEqual(res([2,0,4],[[0,'c4']]).p,[3,0,4]);A.deepEqual(res([2,0,3],[[0,'c4']]).p,[6,0,3]);A.deepEqual(res([2,0,2],[[0,'c5']]).p,[5,0,2]);A.deepEqual(res([1,0,2],[[0,'c5']]).p,[5,0,2]);A.deepEqual(res([0,2,9],[[0,'c5']]).p,[5,2,9]);A.deepEqual(res([0,6,9],[[0,'c5']]).p,[5,6,9]);
// 同じマスの人にロープを結べば進める。そこからはその人が基準
A.deepEqual(res([3,0,3],[[0,'c2']]).p,[5,0,3]);A.deepEqual(res([3,0,3],[[0,'c5']]).p,[6,0,3]);A.deepEqual(res([5,1,5],[[0,'c4']]).p,[8,1,5]);
A.deepEqual(res([3,0,3],[[0,'c4'],[2,'c5']]).p,[6,0,3]);// 先の人が進んだあと、残った人は結ぶ相手がいないので進めない
A.deepEqual(res([5,0,7],[[0,'s3']]).p,[5,0,7]);A.deepEqual(res([5,0,6],[[0,'s5']]).p,[5,0,6]);A.deepEqual(res([4,0,6],[[0,'s5']]).p,[5,0,6]);A.deepEqual(res([2,0,6],[[0,'s5']]).p,[5,0,6]);
{let n=0;for(let s=0;s<300;s++){const st=E.newGame({mode:s%2?'A':'B'},[0,1,2,3].map(i=>({name:'x',persona:['careful','gambler','trick'][i%3]})),s);while(st.phase!=='end'&&st.round<60){const pos=st.players.map(p=>p.pos),ev=E.playRound(st,st.players.map((p,i)=>E.cpuPick(st,i,Math.random,4)));
  for(const e of ev){if(e.t==='move'){A.equal(e.from,pos[e.p]);const b=E.belowOf(pos,e.p,pos[e.p]);if(b>=0&&pos[e.p]-b>=e.lim){A.equal(e.to,e.from);n++;}pos[e.p]=e.to;const c=E.belowOf(pos,e.p,e.to);if(e.to>e.from&&c>=0)A.ok(e.to-c<=e.lim);}else if(e.t==='swap'){pos[e.p]=e.a;pos[e.q]=e.b;}else if(e.t==='pull')e.moves.forEach(m=>pos[m.p]=m.to);}
  if(st.phase!=='end')E.finishRound(st,st.players.map((p,i)=>E.cpuKeep(st,i)));}}A.ok(n>100);console.log('自動対戦300戦: 制限以上で進めなかった',n,'回、すり抜け0回');}
A.deepEqual(res([5,3,1],[[2,'s1',1]]).p,[5,1,3]);A.deepEqual(res([5,3,1],[[1,'s1',-1]]).p,[5,1,3]);
{const r=res([5,3,1],[[1,'s2'],[2,'c5'],[0,'c5']]);A.equal(r.safe[1],true);A.deepEqual(r.mods,[0,0,1]);A.deepEqual(r.p,[9,3,6]);A.equal(res([9,3,1],[[1,'s2'],[2,'c5']]).p[2],5);}// 固定した人より下はロープ2
A.deepEqual(res([2,1],[[0,'s3']],{roll:3}).p,[4,1]);A.deepEqual(res([2,1],[[0,'s3']],{roll:1}).p,[3,1]);A.deepEqual(res([0,9],[[0,'s3']],{roll:5}).p,[5,9]);// 出目の数だけA.deepEqual(res([2,1],[[0,'s3']],{roll:6}).p,[4,1]);
A.deepEqual(res([5,3,1],[[2,'s4']]).p,[3,3,1]);A.deepEqual(res([5,5,1],[[2,'s4']]).p,[3,3,1]);A.deepEqual(res([5,3,1],[[0,'s4']]).p,[5,3,1]);A.deepEqual(res([1,0],[[1,'s4']]).p,[0,0]);// 一番上の人だけ2マスA.deepEqual(res([10,6,0],[[2,'s5']]).p,[10,6,10]);A.deepEqual(res([9,6,0],[[2,'s5']]).p,[9,6,9]);A.deepEqual(res([13,6,0],[[2,'s5']]).p,[13,6,11]);A.deepEqual(res([9,6,3],[[1,'s5']]).p,[9,8,3]);A.deepEqual(res([12,6,1],[[1,'s5']]).p,[12,6,1]);// ロープは+2。それでも足りない分は切り捨て
const mk=(pos,cards,mode='A',die,ev,fx)=>{for(let s=0;s<9999;s++){const st=E.newGame({mode,goal:22},pos.map(()=>({name:'x'})),s);st.players.forEach((p,i)=>{p.pos=pos[i];p.hand[0]=cards[i]+'-0';});Object.assign(st.fx,fx||{});if(ev)st.edeck.push(ev);const e=E.playRound(st,cards.map(c=>({card:c+'-0',dir:1})));if(st.last.die===die)return{st,e,pos:st.players.map(p=>p.pos)};}};
A.deepEqual(mk([10,8],['c2','c3'],'A',2).pos,[8,11]);// 本人を除く最下位(11)-3
{const r=mk([10,8],['c2','c2'],'A',2),x=r.e.find(q=>q.t==='slip').moves;A.deepEqual(x.map(q=>q.p),[1,0]);A.deepEqual(r.pos,[6,9]);}// 8→10,10→12。下の人が先: 12-3=9、次は9-3=6
{A.equal(E.slipTo([5,8,10],0,3),5);A.equal(E.slipTo([5,8,10],1,3),2);A.equal(E.slipTo([12,4,9],0,3),1);A.equal(E.slipTo([4,10],0,3),4);A.equal(E.slipTo([4,1],0,3),0);}
A.deepEqual(mk([10,8],['s2','c4'],'A',2).pos[0],10);A.equal(mk([1,0],['c1','c4'],'A',1).pos[0],1);
A.equal(mk([10,8],['c2','c3'],'A',2,null,{clear:1}).pos[0],11);
{const r=mk([21,20],['c1','c3'],'A',1);A.equal(r.st.phase==='end'&&r.st.ranking[0],1);}// 山頂に着いても滑落したら失敗
{const r=mk([20,20],['c2','c3'],'A',5);A.equal(r.st.phase,'end');A.equal(r.st.ranking[0],1);A.deepEqual(r.pos,[22,23]);}// 高い方が上
{const r=mk([20,19],['c2','c3'],'A',5);A.deepEqual(r.pos,[22,22]);A.equal(r.st.ranking[0],0);}// 同じマスは数字が小さい方
A.deepEqual(mk([10,8],['c2','c3'],'A',6,'rock').pos,[9,9]);
A.ok(!E.allCards('B').some(c=>c[1]==='1'));for(const m of['A','B'])A.deepEqual([...E.slipFaces(m),...E.eventFaces(m)].sort(),[1,2,3,4,5,6]);
{const r=mk([10,8],['c4','c5'],'A',6,'blizzard');A.equal(E.baseM(r.st),2);E.finishRound(r.st,[]);A.equal(E.baseM(r.st),2);r.st.round++;A.equal(E.baseM(r.st),3);}
// 追加カード: 同じ数字・同じマスなら、もう1枚で小さい方が先
{const go=(pos,plays,hands)=>{const st=E.newGame({mode:'A'},pos.map(()=>({name:'x'})),3);st.players.forEach((p,i)=>{p.pos=pos[i];p.hand=[plays[i],...hands[i]];});return{st,need:E.openCards(st,plays.map(c=>({card:c})))};};
let r=go([4,4,7],['c4-0','c4-1','c4-2'],[['c5-0'],['c2-0'],['c1-0']]);A.deepEqual(r.need,[0,1]);A.deepEqual(E.addExtras(r.st,['c5-0','c2-0']),[]);let e=E.resolveRound(r.st);A.deepEqual(e[0].order,[1,0,2]);A.ok(r.st.discard.includes('c5-0')&&r.st.discard.includes('c2-0'));
r=go([4,4],['c4-0','c4-1'],[['c5-0','s3-0'],['s5-0','c1-0']]);A.deepEqual(E.addExtras(r.st,['c5-0','s5-0']),[0,1]);A.deepEqual(E.addExtras(r.st,['s3-0','c1-0']),[]);A.deepEqual(E.resolveRound(r.st)[0].order,[1,0]);// また同じなら、さらに1枚
r=go([4,4],['c4-0','s4-0'],[[],[]]);A.deepEqual(r.need,[]);r=go([4,5],['c4-0','c4-1'],[['c1-0'],['c1-1']]);A.deepEqual(r.need,[]);A.throws(()=>E.openCards(r.st,[{card:'c4-0'},{card:'c4-1'}]));}
// 文章どおりに書いた別の計算と、全パターンで突き合わせる
{const ref=(pos,steps,m)=>{let me=pos[0];for(let k=0;k<steps;k++){const c=pos.slice(1).filter(q=>me-q>=0);if(c.length){const near=c.reduce((a,q)=>me-q<me-a?q:a);if(me-near>=m)break;}me++;}return me;};let n=0;
for(let m=1;m<=5;m++)for(let a=0;a<=9;a++)for(let b=0;b<=9;b++)for(let c=0;c<=9;c++)for(let d=0;d<=9;d++)for(let s=1;s<=5;s++){A.equal(E.climb([a,b,c,d],0,s,m,33).to,ref([a,b,c,d],s,m));n++;}console.log('ロープ',n,'通り一致');
n=0;for(let m=1;m<=5;m++)for(let a=0;a<=9;a++)for(let b=0;b<=9;b++)for(let c=0;c<=9;c++){A.equal(E.slipTo([a,b,c],0,m),Math.min(a,Math.max(0,Math.min(b,c)-m)));n++;}console.log('滑落先',n,'通り一致');}
// 落石予報: 次のターンだけ2個を先に見せ、本番の出目はそのどちらか
{let n=0,seen=new Set();for(let s=0;s<400;s++){const r=mk([10,8],['c4','c5'],'A',6,'forecast');const st=r.st;st.seed=s*7919;A.equal(st.fc,null);E.finishRound(st,[]);A.equal(st.fc.length,2);A.ok(st.fc.every(x=>x>=1&&x<=6));const f=st.fc.slice();st.players.forEach((p,i)=>p.pos=i*2);const pk=st.players.map((p,i)=>E.cpuPick(st,i));E.playRound(st,pk);A.ok(f.includes(st.last.die));seen.add(f.indexOf(st.last.die));if(st.phase==='keep'&&st.fx.forecast<=2){E.finishRound(st,[]);if(st.fx.forecast<st.round)A.equal(st.fc,null);n++;}}A.equal(seen.size,2);A.ok(n>50);}
// 霧: 2ターン続き、2ターン目の終わりに晴れる。Bの山頂は30
{const r=mk([10,8],['c4','c5'],'A',6,'fog');const st=r.st,R0=st.round;A.equal(st.fx.fog,R0+2);A.ok(!E.active(st,'fog'));E.finishRound(st,[]);A.ok(E.active(st,'fog'));let e=E.playRound(st,st.players.map(p=>({card:p.hand[0]})));A.ok(!e.some(x=>x.t==='fogclear')||st.fx.fog!==R0+2);if(st.phase==='keep'&&st.fx.fog===R0+2){E.finishRound(st,[]);A.ok(E.active(st,'fog'));e=E.playRound(st,st.players.map(p=>({card:p.hand[0]})));A.ok(e.some(x=>x.t==='fogclear'));if(st.phase==='keep'){E.finishRound(st,[]);A.ok(!E.active(st,'fog'));}}}
A.equal(E.newGame({mode:'B'},[{},{}],1).cfg.goal,30);A.equal(E.newGame({mode:'A'},[{},{}],1).cfg.goal,28);A.equal(E.newGame({mode:'B',goal:20},[{},{}],1).cfg.goal,20);A.equal(E.allEvents().filter(x=>x==='forecast').length,4);
console.log('ルール OK');
