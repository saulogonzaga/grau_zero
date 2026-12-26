// Som só de ruídos (sem música): motor, vento, raspão, chuva, armas, explosões.
const SOM=(()=>{let ac=null,out,nb,L={},on=true;
 const loop=(type,f,q,pan)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(b);b.connect(g);let e=g;if(pan){e=ac.createStereoPanner();g.connect(e)}e.connect(out);s.start(0,Math.random()*2);return{b,g,p:e}};
 const set=(p,v,t=.06)=>p.setTargetAtTime(v,ac.currentTime,t);
 return{
  init(){if(ac){if(ac.state==='suspended')ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
   const cp=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=on?.8:0;out.connect(cp);cp.connect(ac.destination);
   nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.96*b+.04*w;d[i]=w*.5+b*2.2}
   L={mot:loop('bandpass',200,2.2),gra:loop('lowpass',90,3),ven:loop('bandpass',1400,.5),ras:loop('bandpass',2600,1.2),fre:loop('highpass',4200,.7),amb:loop('bandpass',600,.4),riv:loop('bandpass',420,1.6,true),tur:loop('bandpass',900,.8)};
   const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=40;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=150;const g=ac.createGain();g.gain.value=0;o.connect(f);f.connect(g);g.connect(out);o.start();L.osc={o,g,f}},
  mute(){on=!on;if(ac)set(out.gain,on?.8:0,.02);return on},get on(){return on},
  quiet(){if(ac)for(const k in L)set(L[k].g.gain,0,.15)},
  // e: {v 0..1.4, gas, ras, fre, amb, tun, riv:{g,pan}, tur}
  tick(e){if(!ac)return;const v=e.v;set(L.mot.b.frequency,130+v*820);set(L.mot.g.gain,(.10+v*.20)*(e.gas?1:.55));set(L.gra.b.frequency,60+v*90);set(L.gra.g.gain,.35+v*.25);set(L.ven.b.frequency,700+v*1900);set(L.ven.g.gain,v*v*.09*(e.tun?1.9:1));
   set(L.ras.g.gain,e.ras?.32:0,.02);set(L.fre.g.gain,e.fre?.07*Math.min(1,v):0,.05);set(L.tur.g.gain,e.tur?.3:0,.08);set(L.tur.b.frequency,900+v*900);
   set(L.amb.b.frequency,e.amb===2?5200:e.amb===1?380:700);set(L.amb.g.gain,(e.amb===2?.05:e.amb===1?.10:.03)*(e.tun?.3:1),.2);
   set(L.riv.g.gain,e.riv.g*.3);set(L.riv.p.pan,e.riv.pan);set(L.osc.o.frequency,34+v*46);set(L.osc.f.frequency,110+v*160);set(L.osc.g.gain,(.05+v*.05)*(e.gas?1:.6))},
  // rajada: tipo de filtro, freq inicial, final, duração, volume
  hit(type,f0,f1,dur,vol,q=1,pan=0){if(!ac||!on)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=nb;const b=ac.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);s.connect(b);b.connect(g);g.connect(p);p.connect(out);s.start(t,Math.random()*2,dur+.05)},
  fx(n,vol=1,pan=0){const h=(...a)=>this.hit(a[0],a[1],a[2],a[3],a[4]*vol,a[5],pan);
   ({menu:()=>h('bandpass',1800,900,.05,.35,4),ok:()=>{h('bandpass',500,2400,.16,.4,3);h('lowpass',160,60,.25,.8)},luz:()=>{h('lowpass',220,90,.22,1.1);h('bandpass',3000,1200,.06,.25,3)},ja:()=>{h('lowpass',400,60,.7,1.2);h('bandpass',500,3200,.7,.4,1)},
    pad:()=>h('bandpass',500,4200,.5,.6,1.4),arma:()=>{h('bandpass',2400,2400,.04,.5,8);h('bandpass',3400,3400,.09,.4,8)},foguete:()=>h('bandpass',2600,300,.55,.8,1),missil:()=>{h('bandpass',900,4800,.8,.7,1.6);h('lowpass',200,70,.4,.8)},mina:()=>h('bandpass',420,200,.14,.9,3),
    boom:()=>{h('lowpass',1400,45,1.1,1.6);h('highpass',2500,900,.3,.4)},bate:()=>{h('lowpass',500,80,.22,1.1);h('bandpass',2800,1500,.12,.4)},pouso:()=>h('lowpass',260,60,.25,.8),tremor:()=>h('lowpass',130,40,2.2,1.6),escudo:()=>h('bandpass',300,1800,.6,.5,5),trava:()=>h('bandpass',3800,3800,.035,.3,10),volta:()=>h('bandpass',1200,3000,.25,.4,2)})[n]?.()}}})();
