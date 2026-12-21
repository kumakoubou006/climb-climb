/* ルールの確認 */
const E=require('../src/engine.js'),A=require('assert');const res=(pos,plays,o={})=>{const p=pos.slice(),r=E.resolvePlays(p,plays.map(([i,c,d])=>({p:i,card:c+'-0',dir:d||1})),{roll:()=>o.roll||6,lim:o.m||3,max:33,m0:3},null);return{p,...r};};
A.deepEqual(res([0,0,0],[[0,'c5'],[1,'c1'],[2,'c1']]).p,[4,1,1]);// 1つ下(1マス)+3で止まる
A.deepEqual(res([5,0],[[0,'c2'],[1,'c5']]).order,[0,1]);A.deepEqual(res([5,0],[[0,'c3'],[1,'c3']]).order,[1,0]);// 同数字は下の人から
A.deepEqual(res([5,0],[[0,'c3'],[1,'c5']]).p,[5,5]);// 差が開いていると進めない
// 滑落で下との差が制限を超えた人は、上の人のマスまでは登れる。そこから先は上の人が基準
A.deepEqual(res([5,0,7],[[0,'c1']]).p,[6,0,7]);A.deepEqual(res([5,0,7],[[0,'c5']]).p,[10,0,7]);A.deepEqual(res([5,0,8],[[0,'c2']]).p,[7,0,8]);
A.deepEqual(res([5,0],[[0,'c2']]).p,[5,0]);A.deepEqual(res([3,0,8],[[0,'c5']]).p,[3,0,8]);A.deepEqual(res([3,0,5],[[0,'c2']],{m:2}).p,[3,0,5]);// 上に人がいない・差が制限内・ブリザードだけのときは今までどおり
A.deepEqual(res([5,3,1],[[2,'s1',1]]).p,[5,1,3]);A.deepEqual(res([5,3,1],[[1,'s1',-1]]).p,[5,1,3]);
{const r=res([5,3,1],[[1,'s2'],[2,'c5'],[0,'c5']]);A.equal(r.safe[1],true);A.deepEqual(r.mods,[0,0,1]);A.deepEqual(r.p,[9,3,6]);A.equal(res([9,3,1],[[1,'s2'],[2,'c5']]).p[2],5);}// 固定した人より下はロープ2
A.deepEqual(res([2,1],[[0,'s3']],{roll:3}).p,[4,1]);A.deepEqual(res([2,1],[[0,'s3']],{roll:6}).p,[4,1]);
A.deepEqual(res([5,3,1],[[2,'s4']]).p,[4,2,1]);A.deepEqual(res([10,6,0],[[2,'s5']]).p,[10,6,10]);A.deepEqual(res([13,6,0],[[2,'s5']]).p,[13,6,11]);// +2でも届かない分は切り捨て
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
console.log('ルール OK');
