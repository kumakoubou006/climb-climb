/* ゲームの進行役。ローカルでもオンラインのホストでも同じものを使う */
class Host{
  /* seats:[{name,type:'human'|'cpu',persona,h,peer,away}] emit(msg,seatHands) */
  constructor(o){this.emit=o.emit;this.online=!!o.online;this.D=o.D||null;this.speed=o.speed||(()=>1);this.dead=false;this.timers=[];this.ver=o.ver||1;
    this.picks=[];this.keeps=[];this.extras=[];
    if(o.st){this.st=o.st;}
    else{this.st=E.newGame(o.cfg,o.seats,(o.seed!=null?o.seed:crypto.getRandomValues(new Int32Array(1))[0]),this.D);
      this.st.players.forEach((p,i)=>{const s=o.seats[i];p.h=s.h||'';p.peer=s.peer||'';p.away=false;p.persona=s.type==='cpu'?(s.persona||E.rollPersona(Math.random())):null;});}
  }
  after(ms,f){const t=setTimeout(()=>{if(!this.dead)f();},ms);this.timers.push(t);return t;}
  stop(){this.dead=true;this.timers.forEach(clearTimeout);}
  pub(){const s=this.st;return{ver:this.ver,cfg:s.cfg,round:s.round,phase:s.phase,fx:Object.assign({},s.fx),fc:s.fc,deckN:s.deck.length,discard:s.discard.slice(),edeckN:s.edeck.length,ediscard:s.ediscard.slice(),ranking:s.ranking,plays:s.phase==='tie'?s.plays:null,need:s.phase==='tie'?s.need:null,
    players:s.players.map((p,i)=>({name:p.name,type:p.type,persona:p.persona,away:!!p.away,h:p.h,peer:p.peer,pos:p.pos,n:p.hand.length,slips:p.slips,best:p.best,climbed:p.climbed||0,skills:p.skills||0,capped:p.capped||0,falls:p.falls||0,set:!!this.box()[i]||!this.wants(i)}))};}
  hands(){return this.st.players.map(p=>p.hand.slice());}
  send(k,x){this.ver++;this.emit(Object.assign({k,v:this.pub()},x||{}),this.hands());}
  start(){this.send('start');}
  sync(){this.send('sync');}
  box(){const f=this.st.phase;return f==='plot'?this.picks:f==='tie'?this.extras:this.keeps;}
  wants(i){return this.st.phase!=='tie'||this.st.need.includes(i);}
  isCpu(i){const p=this.st.players[i];return p.type==='cpu'||p.away;}
  /* 画面の準備ができたら呼ばれる。CPUが考え始める */
  ready(){const s=this.st,r=s.round,ph=s.phase;if(this.dead||ph==='end')return;const step=ph+(s.plays?s.plays.reduce((a,x)=>a+x.ex.length,0):''),key=r+step,same=()=>s.round===r&&s.phase===ph&&step===ph+(s.plays?s.plays.reduce((a,x)=>a+x.ex.length,0):'');if(this.rk===key)return;this.rk=key;
    const sp=this.speed();
    s.players.forEach((p,i)=>{if(!this.wants(i))return;if(this.isCpu(i))this.after((ph==='keep'?250+i*120:500+Math.random()*900+i*220)*sp,()=>{if(same())this.auto(i);});
      else if(this.online)this.after(ph==='plot'?90000:45000,()=>{if(same())this.auto(i);});});
    this.check();}
  auto(i){if(this.st.phase==='tie'){if(this.wants(i)&&!this.extras[i]){this.extras[i]=E.cpuExtra(this.st,i);this.emit({k:'set',p:i},null);this.check();}return;}
    if(this.st.phase==='plot'){if(!this.picks[i]){this.picks[i]=E.cpuPick(this.st,i);this.emit({k:'set',p:i},null);this.check();}}
    else if(this.st.phase==='keep'){if(!this.keeps[i]){this.keeps[i]=E.cpuKeep(this.st,i);this.emit({k:'set',p:i},null);this.check();}}}
  pick(i,card,dir,round){const s=this.st;if(s.phase!=='plot'||round!==s.round||!s.players[i].hand.includes(card))return false;this.picks[i]={card,dir:dir<0?-1:1};this.emit({k:'set',p:i},null);this.check();return true;}
  unpick(i,round){if(this.st.phase!=='plot'||round!==this.st.round||!this.picks[i]||this.lock)return false;this.picks[i]=null;this.emit({k:'unset',p:i},null);return true;}
  extra(i,card,round,step){const s=this.st;if(s.phase!=='tie'||round!==s.round||!this.wants(i)||this.extras[i]||!s.players[i].hand.includes(card)||step!==s.plays.find(x=>x.p===i).ex.length)return false;this.extras[i]=card;this.emit({k:'set',p:i},null);this.check();return true;}
  keep(i,cards,round){const s=this.st;if(s.phase!=='keep'||round!==s.round||this.keeps[i])return false;if(!Array.isArray(cards))return false;this.keeps[i]=cards.filter(c=>s.players[i].hand.includes(c)).slice(0,s.cfg.l);this.emit({k:'set',p:i},null);this.check();return true;}
  done(){const f=this.st.phase;if(!['plot','tie','keep'].includes(f))return false;const A=this.box();return this.st.players.every((_,i)=>A[i]||!this.wants(i));}
  check(){if(!this.done()||this.cw)return;const s=this.st;this.cw=true;
    this.after(s.phase==='keep'?150:(this.online&&s.phase==='plot'?900:350)*this.speed(),()=>{this.cw=false;if(!this.done())return;
      if(s.phase==='keep'){const k=this.keeps;this.keeps=[];const re=E.finishRound(s,k);this.send('next',{re});return;}
      if(s.phase==='plot'){const p=this.picks;this.picks=[];E.openCards(s,p);}else{const x=this.extras;this.extras=[];E.addExtras(s,x);}
      if(s.phase==='tie')this.send('tie',{});else{const ev=E.resolveRound(s);this.send('round',{ev});}});}
  away(i,v){const p=this.st.players[i];if(!p||p.away===v)return;p.away=v;if(v){p.persona=p.persona||'trick';this.after(1200,()=>{if(p.away&&this.st.phase!=='end')this.auto(i);});}}
  /* ホスト交代: 公開情報と、残った人の手札から組み直す。見えない札は混ぜ直す */
  static rebuild(v,hands){const used=new Set(v.discard.concat((v.plays||[]).flatMap(x=>[x.card,...x.ex]))),st={cfg:v.cfg,D:null,round:v.round,phase:v.phase,seed:crypto.getRandomValues(new Int32Array(1))[0],fx:Object.assign({},v.fx),fc:v.fc||null,fogSeen:v.players.map(p=>p.pos),discard:v.discard.slice(),ediscard:v.ediscard.slice(),ranking:v.ranking,plays:v.plays||null,need:v.need||null,players:[]};
    const H=v.players.map((p,i)=>(hands[i]||[]).filter(c=>typeof c==='string'&&!used.has(c)&&(used.add(c),true)).slice(0,p.n));
    const all=E.allCards(v.cfg.mode);const pool=E.shuffle(st,all.filter(c=>!used.has(c)));
    v.players.forEach((p,i)=>{while(H[i].length<p.n&&pool.length)H[i].push(pool.pop());st.players.push({i,name:p.name,type:p.type,persona:p.persona,away:p.away,h:p.h,peer:p.peer,pos:p.pos,slips:p.slips,best:p.best,climbed:p.climbed||0,skills:p.skills||0,capped:p.capped||0,falls:p.falls||0,hand:H[i]});});
    st.deck=pool;const ed=E.allEvents();for(const x of v.ediscard){const k=ed.indexOf(x);if(k>=0)ed.splice(k,1);}st.edeck=E.shuffle(st,ed);return st;}
}
if(typeof module!=='undefined')module.exports=Host;
