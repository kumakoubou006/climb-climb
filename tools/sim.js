/* CPUどうしの自動対戦。使い方: node tools/sim.js [試合数] [人数] [A|B] [山札JSON] [設定JSON] */
const E=require('../src/engine.js');
function rng(s){const st={seed:s|0};return()=>E.rnd(st);}
const fixed={
  big:(st,i)=>({card:st.players[i].hand.filter(c=>!E.isSkill(c)).sort((a,b)=>E.num(b)-E.num(a))[0]||st.players[i].hand[0],dir:1}),
  small:(st,i)=>({card:st.players[i].hand.filter(c=>!E.isSkill(c)).sort((a,b)=>E.num(a)-E.num(b))[0]||st.players[i].hand[0],dir:1}),
  skill:(st,i)=>({card:st.players[i].hand.filter(E.isSkill).sort((a,b)=>E.num(b)-E.num(a))[0]||st.players[i].hand[0],dir:1}),
  random:(st,i,r)=>({card:st.players[i].hand[Math.floor(r()*st.players[i].hand.length)],dir:1})
};
const fkeep={big:(h)=>h.filter(c=>!E.isSkill(c)).sort((a,b)=>E.num(b)-E.num(a)),small:h=>h.filter(c=>!E.isSkill(c)).sort((a,b)=>E.num(a)-E.num(b)),skill:h=>h.filter(E.isSkill),random:h=>h.slice()};
function run(N,n,mode,D,cfg,opt){
  opt=opt||{};const R={N,seat:Array(n).fill(0),rounds:[],turns:0,slip:0,slipRounds:0,rds:0,cards:{},events:{},per:{},lead:0,over:0};
  const inc=(o,k,f)=>{o[k]=o[k]||{use:0,win:0};o[k][f]++;};
  for(let g=0;g<N;g++){
    const r=rng(g*7919+13);
    const pl=[...Array(n)].map((_,i)=>({name:'P'+i,persona:opt.force&&opt.force[i%opt.force.length]||(opt.vs&&i===g%n?opt.vs:E.rollPersona(r()))}));
    const st=E.newGame(Object.assign({mode},cfg),pl,g*104729+7,D);if(opt.lv)st.cfg.cpu=opt.lv;if(opt.one)st.players[g%n].lv=opt.one;
    const used=pl.map(()=>({})),evs=new Set();let midLead=-1;
    while(st.phase!=='end'&&st.round<200){
      const picks=st.players.map((p,i)=>fixed[p.persona]?fixed[p.persona](st,i,r):E.cpuPick(st,i,r,opt.samples||(opt.lv||opt.one?undefined:10)));
      picks.forEach((k,i)=>{const c=k.card.slice(0,2);used[i][c]=(used[i][c]||0)+1;});
      const ev=E.playRound(st,picks,(q,i)=>{R.ex=(R.ex||0)+1;return E.cpuExtra(q,i,r);});if(st.last.plays.some(x=>x.ex.length))R.exr=(R.exr||0)+1;R.rds++;R.turns+=n;
      for(const e of ev){if(e.t==='slip'){R.slip+=e.moves.length;if(e.moves.length)R.slipRounds++;}if(e.t==='event')inc(R.events,e.id,'use');}
      if(st.round===6){const t=Math.max(...st.players.map(p=>p.pos));const w=st.players.filter(p=>p.pos===t);midLead=w.length===1?w[0].i:-1;}
      if(st.phase==='end')break;
      E.finishRound(st,st.players.map((p,i)=>fkeep[p.persona]?fkeep[p.persona](p.hand).slice(0,st.cfg.l):E.cpuKeep(st,i,r)));
    }
    if(!st.ranking){R.over++;continue;}
    const w=st.ranking[0];R.seat[w]++;R.rounds.push(st.round);
    if(midLead===w)R.lead++;
    pl.forEach((p,i)=>{inc(R.per,p.persona,'use');if(i===w)inc(R.per,p.persona,'win');});
    used.forEach((u,i)=>{for(const c in u){const o=R.cards[c]=R.cards[c]||{use:0,had:0,win:0};o.use+=u[c];o.had++;if(i===w)o.win++;}});
  }
  R.rounds.sort((a,b)=>a-b);return R;
}
function rep(R,n){
  const q=p=>R.rounds[Math.floor(R.rounds.length*p)],pc=(a,b)=>(100*a/b).toFixed(1)+'%';
  console.log(`試合 ${R.N} / ラウンド 平均${(R.rounds.reduce((a,b)=>a+b,0)/R.rounds.length).toFixed(1)} 中央${q(.5)} 10%-90% ${q(.1)}-${q(.9)} 最大${R.rounds.at(-1)} / 10〜18に入る割合 ${pc(R.rounds.filter(x=>x>=10&&x<=18).length,R.N)} / 未決着 ${R.over}`);
  console.log(`席の勝率 ${R.seat.map(x=>pc(x,R.N)).join(' ')} / 滑落 1人1手番 ${pc(R.slip,R.turns)} だれかが滑落したターン ${pc(R.slipRounds,R.rds)} / 6ターン目の単独首位が勝つ ${pc(R.lead,R.N)}`);
  console.log('性格の勝率(均等なら'+(100/n).toFixed(0)+'%) '+Object.entries(R.per).map(([k,v])=>k+' '+pc(v.win,v.use)).join(' / '));
  console.log('カード 使用数/手番比/使った人の勝率 '+Object.keys(R.cards).sort().map(k=>`${k}:${R.cards[k].use}(${pc(R.cards[k].use,R.turns)},${pc(R.cards[k].win,R.cards[k].had)})`).join(' '));
  console.log(`追加カード 起きたターン ${pc(R.exr||0,R.rds)} / 出した枚数 1試合 ${((R.ex||0)/R.N).toFixed(1)}`);
  console.log('イベント '+Object.entries(R.events).map(([k,v])=>k+':'+v.use).join(' '));
}
module.exports={run,rep};
if(require.main===module){
  const [N=600,n=4,mode='A',D,cfg]=process.argv.slice(2);const d=D&&D!=='-'?JSON.parse(D):null,c=cfg?JSON.parse(cfg):{};
  rep(run(+N,+n,mode,d,c),+n);
  for(const vs of['big','small','skill','random','careful','gambler','trick']){const R=run(+N,+n,mode,d,c,{vs});console.log('1人だけ',vs,'→ 勝率',(100*(R.per[vs].win)/( ['careful','gambler','trick'].includes(vs)?R.per[vs].use:R.N)).toFixed(1)+'%');}
}
