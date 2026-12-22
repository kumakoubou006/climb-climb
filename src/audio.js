/* 音はすべて Web Audio で合成 */
const Snd=(()=>{
let ac=null,mg,bg,sg,cur=null,timer=0,step=0,next=0,noiseBuf;const V={bgm:.6,se:.8,mute:false};
const mtof=m=>440*2**((m-69)/12);
function ensure(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();mg=ac.createGain();const cp=ac.createDynamicsCompressor();mg.connect(cp);cp.connect(ac.destination);bg=ac.createGain();sg=ac.createGain();bg.connect(mg);sg.connect(mg);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;apply();}
  if(ac.state!=='running')ac.resume().catch(()=>{});return true;}
function apply(){if(!ac)return;mg.gain.value=V.mute?0:1;bg.gain.value=V.bgm*.5;sg.gain.value=V.se*.9;}
function tone(o){const t=o.t||ac.currentTime,a=ac.createOscillator(),e=ac.createGain();a.type=o.w||'triangle';a.frequency.setValueAtTime(o.f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+o.d);const v=o.v||.2;e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+(o.a||.006));e.gain.exponentialRampToValueAtTime(.0008,t+o.d);a.connect(e);let l=e;if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;e.connect(f);l=f;}l.connect(o.out||sg);a.start(t);a.stop(t+o.d+.03);}
function noise(o){const t=o.t||ac.currentTime,s=ac.createBufferSource(),e=ac.createGain(),f=ac.createBiquadFilter();s.buffer=noiseBuf;s.loop=true;f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+o.d);f.Q.value=o.q||1;e.gain.setValueAtTime(o.v||.2,t);e.gain.exponentialRampToValueAtTime(.0008,t+o.d);s.connect(f);f.connect(e);e.connect(o.out||sg);s.start(t,Math.random()*.5);s.stop(t+o.d+.03);}
/* 曲: 和音(4分ごと)とメロディ(8分)。すべて自作 */
const SONG={
 title:{bpm:96,ch:[[57,60,64],[53,57,60],[48,55,64],[55,59,62],[57,60,64],[50,57,65],[52,59,62],[52,56,64]],bass:[45,41,48,43,45,50,52,40],mel:[76,0,72,74,76,0,79,0, 77,0,76,72,69,0,0,0, 67,72,76,0,79,0,76,74, 74,0,71,0,67,0,69,71, 72,0,76,0,81,0,79,76, 77,0,74,0,81,79,77,0, 76,0,74,71,74,0,76,0, 68,0,71,0,76,0,0,0],lead:'triangle',drum:1,arp:1},
 A:{bpm:112,ch:[[48,55,64],[55,59,62],[57,60,64],[53,57,60],[48,55,64],[52,59,67],[53,57,65],[55,59,65]],bass:[36,43,45,41,36,40,41,43],mel:[72,0,76,79,0,76,74,0, 74,0,71,0,67,0,71,74, 76,0,0,72,69,0,72,76, 77,76,74,0,72,0,69,0, 67,0,72,0,76,79,0,84, 83,0,79,0,76,0,74,0, 77,0,81,0,79,77,76,74, 74,0,79,0,71,0,74,0],lead:'square',drum:2,arp:1},
 B:{bpm:136,ch:[[50,57,65],[50,57,65],[58,62,65],[48,55,64],[50,57,65],[55,58,62],[57,61,64],[57,61,67]],bass:[38,38,34,36,38,43,45,45],mel:[74,0,74,77,0,81,0,77, 76,77,76,74,0,69,0,0, 70,0,74,0,77,0,82,81, 79,0,76,0,72,0,76,0, 81,0,77,74,0,77,81,0, 82,0,79,0,74,0,79,82, 81,0,85,0,81,76,0,73, 73,0,76,0,79,76,73,0],lead:'sawtooth',drum:3,arp:2}};
for(const k of['A','B'])SONG[k+'!']=Object.assign({},SONG[k],{bpm:SONG[k].bpm+16,drum:3,arp:2}); // 山頂間近
function tick(){if(!ac||!cur||ac.state!=='running')return;const s=SONG[cur],sp=60/s.bpm/2;if(next<ac.currentTime-.3)next=ac.currentTime+.05;while(next<ac.currentTime+.25){note(s,step,next,sp);next+=sp;step=(step+1)%128;}}
function note(s,i,t,sp){const L=i%64,bar=Math.floor(L/8),b=L%8,ch=s.ch[bar],m=s.mel[L],second=i>=64;
  if(b===0)ch.forEach(n=>{tone({t,f:mtof(n+12),d:sp*7.6,v:.045,w:'triangle',a:.08,out:bg});});
  if(s.arp&&(b%2||s.arp>1)){tone({t,f:mtof(ch[(b>>1)%3]+24),d:sp*1.3,v:.035,w:'sine',out:bg});}
  if(b===0||b===3||b===6)tone({t,f:mtof(s.bass[bar]),d:sp*(b===0?2.6:1.6),v:.22,w:'triangle',lp:500,out:bg});
  if(m&&!(second&&s.lead==='triangle'&&bar<2&&b>4)){tone({t,f:mtof(m+(second&&bar>3?0:0)),d:sp*2.1,v:s.lead==='triangle'?.13:.05,w:s.lead,lp:s.lead==='triangle'?0:2200,out:bg});if(second)tone({t:t+sp*1.5,f:mtof(m),d:sp*1.6,v:.018,w:'sine',out:bg});}
  if(s.drum){if(b===0||(s.drum>1&&b===4)||(s.drum>2&&b%2===0))tone({t,f:120,to:42,d:.16,v:.26,w:'sine',out:bg});if(b===2||b===6)noise({t,f:1900,d:.11,v:s.drum>1?.09:.04,q:.7,out:bg});if(s.drum>1||b%2===0)noise({t,f:8200,ft:'highpass',d:.035,v:.035,out:bg});}}
function bgm(k){if(k===cur)return;cur=k;step=0;if(ac)next=ac.currentTime+.1;clearInterval(timer);if(k)timer=setInterval(tick,60);}
const F={
 tap(){tone({f:660,to:880,d:.07,v:.14,w:'sine'});},pick(){tone({f:520,to:780,d:.09,v:.18});noise({f:3000,d:.05,v:.08});},put(){noise({f:900,d:.09,v:.3,q:.6});tone({f:180,to:110,d:.12,v:.25});},
 flip(){noise({f:1600,to:4200,d:.13,v:.2,q:.8});},order(){tone({f:740,d:.1,v:.12,w:'square',lp:2400});},step(k){tone({f:mtof(64+[0,2,4,7,9,12][Math.min(5,k||0)]),d:.13,v:.2});noise({f:700,d:.05,v:.14});},
 twang(){[110,164,220].forEach((f,i)=>tone({f:f*1.5,to:f,d:.5,v:.17,w:'sawtooth',lp:1500,t:ac.currentTime+i*.012}));noise({f:5200,d:.18,v:.22,q:.6});},
 dice(){for(let i=0;i<9;i++)noise({t:ac.currentTime+i*(.07+i*.012),f:1500+Math.random()*1200,d:.04,v:.25,q:2});},land(){tone({f:240,to:90,d:.16,v:.4});noise({f:800,d:.08,v:.35});},
 slip(){tone({f:720,to:90,d:1,v:.24,w:'sawtooth',lp:1800});noise({f:2400,to:250,d:1,v:.3,q:.5});for(let i=0;i<6;i++)tone({t:ac.currentTime+.12*i,f:160-i*12,to:70,d:.09,v:.25});},crack(){noise({f:3200,d:.16,v:.4,q:.5});tone({f:300,to:60,d:.14,v:.3,w:'square',lp:900});},
 safe(){[72,76,79].forEach((n,i)=>tone({t:ac.currentTime+i*.08,f:mtof(n),d:.22,v:.15}));},event(){[67,71,74,79].forEach((n,i)=>tone({t:ac.currentTime+i*.07,f:mtof(n),d:.4,v:.13,w:'square',lp:2600}));},
 skill(){[76,81,88].forEach((n,i)=>tone({t:ac.currentTime+i*.05,f:mtof(n),d:.25,v:.13,w:'sawtooth',lp:3000}));noise({f:4000,to:9000,d:.25,v:.1});},wind(){noise({f:500,to:1500,d:1.4,v:.3,q:1.4});},
 turn(){tone({f:mtof(67),d:.14,v:.16});tone({t:ac.currentTime+.1,f:mtof(74),d:.25,v:.16});},no(){tone({f:200,to:150,d:.18,v:.2,w:'square',lp:700});},chat(){tone({f:900,d:.06,v:.1,w:'sine'});tone({t:ac.currentTime+.07,f:1200,d:.08,v:.1,w:'sine'});},
 win(){[60,64,67,72,76,79,84].forEach((n,i)=>{tone({t:ac.currentTime+i*.11,f:mtof(n),d:.5,v:.16,w:'square',lp:2600});tone({t:ac.currentTime+i*.11,f:mtof(n-12),d:.5,v:.14});});}};
const se=(k,a)=>{if(ac&&ac.state==='running'&&!V.mute&&F[k])try{F[k](a);}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume();});
return{ensure,se,bgm,V,apply,get on(){return!!ac&&ac.state==='running';}};
})();
