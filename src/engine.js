/* クライムクライム ルールエンジン(画面なしでも動く) */
(function(root){
'use strict';
const OVER=5; // 山頂を越えて置けるマス数(同時到達の順位判定用)
const SKILLS={
  1:{id:'swap',name:'クイックスワップ',tag:'位置交換',text:'すぐ上かすぐ下の1人と、位置を入れ替える。',icon:'swap'},
  2:{id:'haken',name:'ハーケン固定',tag:'守り',text:'このターン、ダイスで滑落しない。自分より下の全員のロープを −1。',icon:'haken'},
  3:{id:'sling',name:'スリングショット',tag:'追加ダイス',text:'ダイスを振り、出た目の半分(切り上げ)だけ登る。ロープ制限は受ける。',icon:'sling'},
  4:{id:'pull',name:'ザイル引き寄せ',tag:'妨害',text:'自分より上にいる全員を、1マスずつ引き下ろす。',icon:'pull'},
  5:{id:'spurt',name:'ラストスパート',tag:'逆転',text:'一番上のプレイヤーと同じマスまで登る。このときロープは +2。',icon:'spurt'}
};
const EVENTS={
  blizzard:{name:'ブリザード',tag:'次のターンまで',text:'次のターンの終わりまで、全員のロープ制限が −1(最小1)。',icon:'blizzard'},
  clear:{name:'絶好の登攀日和',tag:'次のターン',text:'次のターンは、だれも滑落しない。',icon:'clear'},
  rock:{name:'落石注意',tag:'すぐに',text:'一番上にいる全員が、2マス落ちる。',icon:'rock'},
  belay:{name:'ビレイヤーの援護',tag:'すぐに',text:'一番下にいる全員が、2マス登る。ロープ制限は受ける。',icon:'belay'},
  fog:{name:'霧の発生',tag:'次のターン',text:'次のターン、全員がカードを出すまで、ほかの人の位置が見えない。',icon:'fog'}
};
const PERSONAS={
  careful:{name:'慎重派',rate:40},
  gambler:{name:'ギャンブラー',rate:35},
  trick:{name:'妨害・逆転派',rate:25}
};
/* 山札の枚数。シミュレーションで決めた値 */
const DECK={climb:{1:4,2:4,3:4,4:3,5:3},skill:{1:3,2:3,3:3,4:3,5:2},event:{blizzard:2,clear:2,rock:2,belay:2,fog:2}};
const DEFAULTS={mode:'A',goal:28,m:3,s:4,l:1};
const LIMITS={goal:[15,30],m:[2,5],s:[3,5],l:[0,2],players:[2,4]};

function rnd(st){ // mulberry32
  st.seed=(st.seed+0x6D2B79F5)|0;let t=st.seed;
  t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
  return((t^(t>>>14))>>>0)/4294967296;
}
const ri=(st,n)=>Math.floor(rnd(st)*n);
function shuffle(st,a){for(let i=a.length-1;i>0;i--){const j=ri(st,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}

/* カードは文字列 "c3-0"(登攀3) "s5-1"(スキル5) */
const num=c=>+c[1];
const isSkill=c=>c[0]==='s';
const cardName=c=>isSkill(c)?SKILLS[num(c)].name:'登攀 '+num(c);
function allCards(mode,D){D=D||DECK;const a=[];for(let n=mode==='B'?2:1;n<=5;n++){for(let i=0;i<D.climb[n];i++)a.push('c'+n+'-'+i);for(let i=0;i<D.skill[n];i++)a.push('s'+n+'-'+i);}return a;}
function allEvents(D){D=D||DECK;const a=[];for(const k in D.event)for(let i=0;i<D.event[k];i++)a.push(k);return a;}
const slipFaces=mode=>mode==='B'?[2,3,4,5]:[1,2,3,4,5];
const eventFaces=mode=>mode==='B'?[1,6]:[6];

function newGame(cfg,players,seed,D){
  const st={cfg:Object.assign({},DEFAULTS,cfg),D:D||null,round:0,phase:'plot',seed:seed|0,
    players:players.map((p,i)=>({i,name:p.name,type:p.type||'cpu',persona:p.persona||null,pos:0,hand:[],slips:0,best:0})),
    fx:{blizzard:0,clear:0,fog:0},discard:[],edeck:[],ediscard:[],ranking:null};
  st.deck=shuffle(st,allCards(st.cfg.mode,D));
  st.edeck=shuffle(st,allEvents(D));
  startRound(st);
  return st;
}
function startRound(st){
  st.round++;st.phase='plot';let re=false;
  for(const p of st.players)while(p.hand.length<st.cfg.s){
    if(!st.deck.length){if(!st.discard.length)break;st.deck=shuffle(st,st.discard);st.discard=[];re=true;}
    p.hand.push(st.deck.pop());
  }
  return re;
}
const active=(st,k)=>st.fx[k]>=st.round&&st.fx[k]>0;
const baseM=st=>Math.max(1,st.cfg.m-(active(st,'blizzard')?1:0));
const ropeOf=(st,i,mods)=>Math.max(1,baseM(st)-((mods&&mods[i])||0));
function belowOf(pos,i,at){let b=-1;for(let j=0;j<pos.length;j++)if(j!==i&&pos[j]<=at&&pos[j]>b)b=pos[j];return b;}
/* 1マスずつ登る。1つ下のプレイヤーとの差がロープを超える手前で止まる。
   滑落のせいで、動く前から差が本来の制限(m0)を超えている人は、すぐ上の人のマスまでは止まらずに登れる */
function climb(pos,i,steps,lim,max,m0){
  let p=pos[i],capped=false,by=-1;const b0=belowOf(pos,i,p);let free=-1;
  if(b0>=0&&p-b0>m0){free=99;for(let j=0;j<pos.length;j++)if(j!==i&&pos[j]>p&&pos[j]<free)free=pos[j];if(free===99)free=-1;}
  for(let k=0;k<steps;k++){
    const np=p+1;if(np>max)break;
    const b=belowOf(pos,i,np);
    if(b>=0&&np-b>lim&&np>free){capped=true;by=pos.findIndex((v,j)=>j!==i&&v===b);break;}
    p=np;
  }
  return{to:p,capped,by};
}
/* 今の位置から、ロープで行ける一番上のマス(steps上限つき) */
function reach(st,i,steps){return climb(st.players.map(p=>p.pos),i,steps,ropeOf(st,i),st.cfg.goal+OVER,st.cfg.m);}
function neighbor(pos,i,dir){
  let best=-1;const n=pos.length;
  for(let k=1;k<n;k++){const j=(i+k)%n;
    if(dir>0?pos[j]>pos[i]:pos[j]<pos[i])if(best<0||(dir>0?pos[j]<pos[best]:pos[j]>pos[best]))best=j;}
  return best;
}
function slipTo(pos,i,m){let b=99;for(let j=0;j<pos.length;j++)if(j!==i&&pos[j]<b)b=pos[j];return Math.min(pos[i],Math.max(0,b-m));}
/* 解決フェイズ。pos を書き換え、できごとを ev に積む */
function resolvePlays(pos,plays,ctx,ev){
  const {roll,lim,max,m0}=ctx,mods=pos.map(()=>0),safe=pos.map(()=>false),order=[];
  const rest=plays.slice();
  while(rest.length){
    let bi=0;
    for(let k=1;k<rest.length;k++){const a=rest[k],b=rest[bi],na=num(a.card),nb=num(b.card);
      if(na<nb||(na===nb&&(pos[a.p]<pos[b.p]||(pos[a.p]===pos[b.p]&&a.p<b.p))))bi=k;}
    const {p,card,dir}=rest.splice(bi,1)[0],n=num(card);order.push(p);
    const L=Math.max(1,lim-mods[p]);
    if(ev)ev.push({t:'turn',p,card});
    if(!isSkill(card)){
      const r=climb(pos,p,n,L,max,m0);if(ev)ev.push({t:'move',p,from:pos[p],to:r.to,want:n,capped:r.capped,by:r.by,lim:L});pos[p]=r.to;
    }else if(n===1){
      const j=neighbor(pos,p,dir<0?-1:1);
      if(j<0){if(ev)ev.push({t:'fizzle',p,why:'none'});}
      else{const a=pos[p];pos[p]=pos[j];pos[j]=a;if(ev)ev.push({t:'swap',p,q:j,a:pos[p],b:pos[j]});}
    }else if(n===2){
      safe[p]=true;const hit=[];for(let j=0;j<pos.length;j++)if(pos[j]<pos[p]){mods[j]++;hit.push(j);}
      if(ev)ev.push({t:'haken',p,hit});
    }else if(n===3){
      const d=roll(),s=Math.ceil(d/2),r=climb(pos,p,s,L,max,m0);
      if(ev)ev.push({t:'sling',p,roll:d,steps:s},{t:'move',p,from:pos[p],to:r.to,want:s,capped:r.capped,by:r.by,lim:L});pos[p]=r.to;
    }else if(n===4){
      const mv=[];for(let j=0;j<pos.length;j++)if(pos[j]>pos[p])mv.push({p:j,from:pos[j],to:pos[j]-1});
      for(const x of mv)pos[x.p]=x.to;
      if(ev)ev.push(mv.length?{t:'pull',p,moves:mv}:{t:'fizzle',p,why:'none'});
    }else{
      const top=Math.max(...pos);
      if(top<=pos[p]){if(ev)ev.push({t:'fizzle',p,why:'top'});}
      else{const r=climb(pos,p,top-pos[p],L+2,max,m0);if(ev)ev.push({t:'move',p,from:pos[p],to:r.to,want:top-pos[p],capped:r.capped,by:r.by,lim:L+2,spurt:true});pos[p]=r.to;}
    }
  }
  return{order,safe,mods};
}
/* picks: [{card,dir}] 席順。まるごと1ターンぶん(手札整理の前まで)進めて、できごとの列を返す */
function playRound(st,picks){
  const ev=[],P=st.players,n=P.length,pos=P.map(p=>p.pos),max=st.cfg.goal+OVER;
  const plays=picks.map((k,i)=>({p:i,card:k.card,dir:k.dir||1}));
  for(const x of plays){const h=P[x.p].hand,k=h.indexOf(x.card);if(k<0)throw Error('手札にないカード '+x.card);h.splice(k,1);}
  const d6=()=>1+ri(st,6);
  const seq=plays.slice();ev.push({t:'reveal',round:st.round,plays:seq,pos:pos.slice()});
  const {order,safe}=resolvePlays(pos,plays,{roll:d6,lim:baseM(st),max,m0:st.cfg.m},ev);
  const die=d6(),mode=st.cfg.mode,clear=active(st,'clear');
  const isEv=eventFaces(mode).includes(die);
  ev.push({t:'die',v:die,kind:isEv?'event':clear?'clear':'slip'});
  if(!isEv&&!clear){
    const hit=plays.filter(x=>num(x.card)===die),guard=hit.filter(x=>safe[x.p]).map(x=>x.p),fall=hit.filter(x=>!safe[x.p]);
    // 下にいる人から1人ずつ。本人を除く最下位 − ロープ制限 まで落ちる(先に落ちた人も基準に入る。今より上には行かない)
    fall.sort((x,y)=>pos[x.p]-pos[y.p]||x.p-y.p);const moves=[];
    for(const x of fall){const to=slipTo(pos,x.p,baseM(st));moves.push({p:x.p,from:pos[x.p],to});pos[x.p]=to;P[x.p].slips++;}
    ev.push({t:'slip',v:die,moves,guard});
  }
  if(isEv){
    if(!st.edeck.length){st.edeck=shuffle(st,st.ediscard);st.ediscard=[];}
    const id=st.edeck.pop();st.ediscard.push(id);const moves=[];
    if(id==='rock'){const t=Math.max(...pos);pos.forEach((v,i)=>{if(v===t)moves.push({p:i,from:v,to:Math.max(0,v-2)});});}
    if(id==='belay'){const t=Math.min(...pos),low=pos.map((v,i)=>v===t?i:-1).filter(i=>i>=0);
      const old=pos.slice();for(const i of low){const r=climb(old,i,2,baseM(st),max,st.cfg.m);moves.push({p:i,from:t,to:r.to});}}
    for(const m of moves)pos[m.p]=m.to;
    if(id==='blizzard'||id==='clear'||id==='fog')st.fx[id]=st.round+1;
    ev.push({t:'event',id,moves});
  }
  P.forEach((p,i)=>{p.pos=pos[i];p.best=Math.max(p.best,pos[i]);});
  for(const x of plays)st.discard.push(x.card);
  st.last={plays,order,die};
  if(pos.some(v=>v>=st.cfg.goal)){
    st.phase='end';
    st.ranking=P.map((p,i)=>i).sort((a,b)=>pos[b]-pos[a]||num(plays[a].card)-num(plays[b].card)||order.indexOf(a)-order.indexOf(b));
    ev.push({t:'win',ranking:st.ranking.slice(),winner:st.ranking[0]});
  }else st.phase='keep';
  return ev;
}
/* keeps: 席順に、残すカードの配列 */
function finishRound(st,keeps){
  st.players.forEach((p,i)=>{
    const k=(keeps[i]||[]).filter((c,j,a)=>p.hand.includes(c)&&a.indexOf(c)===j).slice(0,st.cfg.l);
    for(const c of p.hand)if(k.length<st.cfg.l&&!k.includes(c))k.push(c);
    for(const c of p.hand)if(!k.includes(c))st.discard.push(c);
    p.hand=k;
  });
  return startRound(st);
}

/* ---------- CPU ---------- */
function unseen(st,i){const s=new Set([...st.players[i].hand,...st.discard]);return allCards(st.cfg.mode,st.D).filter(c=>!s.has(c));}
/* CPUは自分の手札と公開情報だけを使う。相手の手はランダムに仮定して試す */
function scoreCards(st,i,samples,rand){
  const pool=unseen(st,i),P=st.players,n=P.length,pos0=P.map(p=>p.pos),max=st.cfg.goal+OVER,lim=baseM(st),goal=st.cfg.goal;
  const opts=[];
  for(const c of new Map(P[i].hand.map(c=>[c.slice(0,2),c])).values()){
    if(c[0]==='s'&&num(c)===1){opts.push({card:c,dir:1});opts.push({card:c,dir:-1});}else opts.push({card:c,dir:1});
  }
  for(const o of opts){o.gain=0;o.hurt=0;o.win=0;o.lose=0;o.end=0;o.loss=0;}
  const roll=()=>1+Math.floor(rand()*6);
  for(let k=0;k<samples;k++){
    const others=[];for(let j=0;j<n;j++)if(j!==i)others.push({p:j,card:pool[Math.floor(rand()*pool.length)],dir:1});
    for(const o of opts){
      const pos=pos0.slice();
      resolvePlays(pos,others.concat({p:i,card:o.card,dir:o.dir}),{roll,lim,max,m0:st.cfg.m},null);
      o.gain+=pos[i]-pos0[i];
      let t=0;for(let j=0;j<n;j++)if(j!==i&&pos[j]>t)t=pos[j];
      o.end+=pos[i]-t;if(pos[i]>=goal&&pos[i]>=t)o.win++;else if(t>=goal)o.lose++;
      o.loss+=pos[i]-slipTo(pos,i,lim);
    }
  }
  for(const o of opts)for(const f of['gain','win','lose','end','loss'])o[f]/=samples;
  return opts;
}
function cpuPick(st,i,rand,samples){
  rand=rand||Math.random;
  const p=st.players[i],per=p.persona||'careful',opts=scoreCards(st,i,samples||16,rand);
  const pos=st.players.map(q=>q.pos),me=pos[i],others=pos.filter((_,j)=>j!==i),top=Math.max(...others),low=Math.min(...others);
  const goal=st.cfg.goal,clear=active(st,'clear');
  let best=null,bs=-1e9;
  for(const o of opts){
    const n=num(o.card),sk=isSkill(o.card)?SKILLS[n].id:'';
    let v=o.gain+o.win*7-o.lose*(per==='trick'?9:per==='careful'?5:3);
    if(sk==='haken'&&!clear)v+=o.loss/6;
    if(per==='careful'){
      if(n<=2&&!sk)v+=1.1;if(sk==='haken')v+=me>=low+2?1.5:0.7;
      if(!sk)v-=Math.max(0,n-o.gain)*0.35; // ロープで無駄になる大きい数字を避ける
      if(sk==='swap'&&o.gain<1)v-=1.5;
    }else if(per==='gambler'){
      if(!sk)v+=n*0.8;else if(sk==='sling')v+=0.6;else if(sk==='spurt')v+=me<top?1.6:-2;else v-=0.8;
    }else if(per==='trick'){
      v+=o.end*0.25;
      const behind=me<top;
      if(sk==='swap')v+=behind&&o.dir>0?(top-me>=2?1.4:0.3):-2;
      if(sk==='sling')v+=0.5;
      if(sk==='spurt')v+=behind?(top-me>=4?1.2:-0.6):-2; // 差が小さいうちは温存
      if(sk==='pull')v+=(top>=goal-7?3.4:1.2)*(pos.filter(q=>q>me).length/Math.max(1,pos.length-1));
      if(sk==='haken')v+=me>top?0.8:0;
    }
    v+=(rand()-0.5)*0.5;
    if(v>bs){bs=v;best=o;}
  }
  return{card:best.card,dir:best.dir};
}
function cpuKeep(st,i,rand){
  rand=rand||Math.random;
  const p=st.players[i],per=p.persona||'careful',l=st.cfg.l,top=Math.max(...st.players.map(q=>q.pos)),me=p.pos;
  const val=c=>{const n=num(c),sk=isSkill(c)?SKILLS[n].id:'';
    if(per==='careful')return sk==='haken'?6:sk==='sling'?2.2:sk?1.5:n<=2?4.5-n*0.2:n===3?4:2.5;
    if(per==='gambler')return sk==='spurt'?(me<top?6.5:2):sk==='sling'?2:sk?0.5:n+1;
    return sk==='spurt'?(me<top?7:3):sk==='swap'?(me<top?5:2):sk==='pull'?(top>=st.cfg.goal-8?6:3.5):sk==='haken'?3:sk?2.5:n*0.7+1;};
  return p.hand.slice().sort((a,b)=>val(b)-val(a)+(rand()-0.5)*0.2).slice(0,l);
}
function rollPersona(r){return r<0.40?'careful':r<0.75?'gambler':'trick';}

const E={OVER,SKILLS,EVENTS,PERSONAS,DECK,DEFAULTS,LIMITS,num,isSkill,cardName,allCards,allEvents,slipFaces,eventFaces,newGame,playRound,finishRound,startRound,active,baseM,ropeOf,reach,climb,belowOf,neighbor,slipTo,resolvePlays,scoreCards,cpuPick,cpuKeep,rollPersona,shuffle,rnd};
if(typeof module!=='undefined'&&module.exports)module.exports=E;else root.E=E;
})(typeof window!=='undefined'?window:globalThis);
