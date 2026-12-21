const {run}=require('./sim.js');
const ev={blizzard:2,clear:2,rock:2,belay:2,fog:2};
const c44={1:4,2:4,3:4,4:4,5:4},c43={1:4,2:4,3:4,4:3,5:3};
const k=(a,b,c,d,e)=>({1:a,2:b,3:c,4:d,5:e});
const T=[['初期 skill2',c44,k(2,2,2,2,2),{}],['c4433 skill2',c43,k(2,2,2,2,2),{}],['c4433 skill3',c43,k(3,3,3,3,3),{}],['c4433 skill4',c43,k(4,4,4,4,4),{}],['c4433 s3 m2',c43,k(3,3,3,3,3),{m:2}],['c4433 s3 m4',c43,k(3,3,3,3,3),{m:4}],['c4433 s3 g26',c43,k(3,3,3,3,3),{goal:26}],['c4433 s3 g30',c43,k(3,3,3,3,3),{goal:30}],['c4433 s4 g26',c43,k(4,4,4,4,4),{goal:26}],['c4433 s3 m2 g26',c43,k(3,3,3,3,3),{goal:26,m:2}],['c4433 s3 hand3',c43,k(3,3,3,3,3),{s:3}],['c4433 s3 l0',c43,k(3,3,3,3,3),{l:0}]];
for(const [name,climb,skill,cfg] of T){const o=[];for(const [m,n] of [['A',2],['A',4],['B',4]]){const D={climb,skill,event:ev},R=run(400,n,m,D,cfg);const a=R.rounds.reduce((x,y)=>x+y,0)/R.rounds.length;
const vb=run(400,n,m,D,cfg,{vs:'big'}),b=vb.per.big.win/4;const u=x=>((R.cards[x]?.use||0)/R.turns*100).toFixed(0);
o.push(`${m}${n}: ${a.toFixed(1)}R 10-18:${(R.rounds.filter(x=>x>=10&&x<=18).length/4).toFixed(0)}% big勝率${b.toFixed(0)}% c1-5 ${[1,2,3,4,5].map(x=>u('c'+x)).join('/')} s1-5 ${[1,2,3,4,5].map(x=>u('s'+x)).join('/')} C${(R.per.careful.win/R.per.careful.use*100).toFixed(0)} G${(R.per.gambler.win/R.per.gambler.use*100).toFixed(0)} T${(R.per.trick.win/R.per.trick.use*100).toFixed(0)}`);}
console.log('['+name+']\n  '+o.join('\n  '));}
