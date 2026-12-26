// Regras, física, adversárias, armas, HUD e menus.
const PAL=[['PRETO E BRANCO','#000000','#ffffff'],['ÂMBAR','#1a0d00','#ffb43a'],['FÓSFORO','#00180b','#62ff9d'],['PAPEL E ANIL','#1b1a4b','#f3ecd4']];
const NAVES=[{n:'VANTA',vel:1,ace:1,man:1,esc:100},{n:'ORBE',vel:1.035,ace:.85,man:.9,esc:90},{n:'KAIROS',vel:.975,ace:1.25,man:1.14,esc:80},{n:'HELIX',vel:.99,ace:.9,man:.94,esc:140}];
const CLS=[{n:'CADETE',v:84,ia:.90},{n:'VETERANO',v:102,ia:.945},{n:'MESTRE',v:122,ia:.985}];
const VIS=['1-BIT','SNES'];
const MODOS=['CORRIDA','CAMPEONATO','CONTRA O TEMPO'],PTS=[10,8,6,5,4,3,2,1],VOLTAS=3,ESC=.7,LIM=6.9,KMH=7.2; // ESC = tamanho das naves (1 = original); LIM = até onde o centro da nave vai
const ARM={turbo:'TURBO',foguete:'FOGUETES',missil:'MÍSSIL',mina:'MINAS',tremor:'TREMOR',escudo:'ESCUDO',piloto:'PILOTO AUTO'};
const SORTE=['turbo','turbo','foguete','foguete','foguete','missil','missil','mina','mina','escudo','piloto','tremor'];
const DT=1/120,st0={modo:0,circ:0,nave:0,cls:0,cor:0,vis:0};
let op={...st0};try{op={...st0,...JSON.parse(localStorage.getItem('grauzero.op')||'{}')}}catch(e){}
let rec={};try{rec=JSON.parse(localStorage.getItem('grauzero.rec')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('grauzero.op',JSON.stringify(op));localStorage.setItem('grauzero.rec',JSON.stringify(rec))}catch(e){}};
const recKey=()=>op.circ+'-'+op.cls;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),fmt=t=>{const c=Math.floor(t*100+1e-6);return(c/6000|0)+':'+String((c/100|0)%60).padStart(2,'0')+'.'+String(c%100).padStart(2,'0')};
const R01=Math.random;

let R=null,tela='menu',sel=0,T=0,pausa=false,naves=[],eu=null,proj=[],parts=[],onda=null,relog=0,luz=-1,fimT=0,msg=null,camp=null,ordem=[],result=null,cam={y:0,x:0,sh:0,fov:1.12},acc=0,trilha=-1,novoRec=false,travou=0,hits=[],demo=false;
const K={},toque={};

// ---------- montagem da prova ----------
function carrega(i){if(trilha===i)return;trilha=i;TR=buildTrack(CIRC[i]);R.loadWorld()}
function nova(i,team,eh){const b=NAVES[team];return{id:i,team,b,v:0,s:0,x:0,h:.95,vh:0,ya:0,va:0,st:0,al:0,ar:0,roll:0,sh:b.esc,arma:null,qt:0,inv:0,turbo:0,auto:0,boost:0,fora:false,fim:0,voltaI:0,melhor:0,pad:-1,eh,hab:1,faixa:0,tArma:0,recM:0,desvio:0,ras:0,tomou:0,cd:0,imune:0}}
function monta(){carrega(op.circ);naves=[];proj=[];parts=[];onda=null;relog=0;luz=-1;fimT=0;msg=null;result=null;novoRec=false;cam={y:0,x:0,sh:0,fov:1.12};
 const solo=op.modo===2,n=solo?1:8;for(let i=0;i<n;i++){const meu=i===n-1,team=meu?op.nave:(op.nave+1+i)%4,o=nova(i,team,meu);o.s=-14-(solo?0:i*11);o.x=solo?0:(i%2?3.2:-3.2);
  if(!meu){o.hab=CLS[op.cls].ia*(1+(3-i)*.009);o.faixa=(R01()-.5)*3.4}naves.push(o);if(meu)eu=o}
 if(solo){eu.arma='turbo';eu.qt=1}ordem=[...naves]}
function largar(){SOM.init();SOM.fx('ok');if(op.modo===1){if(!camp){camp={i:0,p:Array(8).fill(0)};op.circ=0}}else camp=null;monta();tela='corrida';pausa=false;luz=0;save();ui()}
function menu(){tela='menu';camp=null;monta();SOM.quiet();ui()}

// ---------- utilidades ----------
const kAt=s=>TR.k[wrap(s/TR.step|0,TR.N)],dif=(a,b)=>wrap(a-b+TR.len/2,TR.len)-TR.len/2;
const posN=(o,z=0)=>at(frame(o.s),o.x,o.h,z);
const perto=o=>{const d=Math.abs(dif(o.s,eu.s));return Math.max(0,1-d/160)},pan=o=>clamp((o.x-eu.x)/8,-1,1);
const diz=(t,d=1.6,g)=>{msg={t,d,g}};
function faisca(o,n,x){const f=frame(o.s),p=at(f,x,o.h);for(let i=0;i<n;i++)parts.push({p:[...p],v:add(add(add([0,0,0],f.T,o.v*(.4+R01()*.5)),f.U,3+R01()*9),f.R,-Math.sign(x)*R01()*10),l:.25+R01()*.35,ml:.6,k:0,r:.06})}
function explode(p,g=1,base=[0,0,0]){for(let i=0;i<26*g;i++){const a=R01()*6.28,b=R01()*2-1,q=Math.sqrt(1-b*b),v=(8+R01()*22)*g;parts.push({p:[...p],v:add(base,[Math.cos(a)*q*v,Math.abs(b)*v*.8,Math.sin(a)*q*v]),l:.4+R01()*.6,ml:1,k:0,r:.09})}
 for(let i=0;i<9*g;i++)parts.push({p:add(p,[(R01()-.5)*3,R01()*2,(R01()-.5)*3]),v:add(base,[(R01()-.5)*8,3+R01()*6,(R01()-.5)*8],1),l:.5+R01()*.7,ml:1.2,k:1,r:.9+R01()*1.6*g})}
function dano(o,d,freio=1,quem){if(o.inv>0||o.fora||o.fim)return false;if(quem){if(o.imune>0)return false;o.imune=o.eh?2.6:.9;if(!o.eh&&!quem.eh)d*=.45}if(o.eh)d*=[.5,.65,.8][op.cls];o.v*=freio;o.sh-=d;o.tomou=.35;if(o.eh)cam.sh=Math.max(cam.sh,Math.min(1.2,d/18));
 if(o.sh<=0){o.sh=0;o.fora=true;explode(posN(o),2,add([0,0,0],frame(o.s).T,o.v*.5));SOM.fx('boom',o.eh?1.3:perto(o),pan(o));if(o.eh){diz('NAVE DESTRUÍDA',4,1);fimT=3.2}else if(quem===eu)diz(NAVES[o.team].n+' ELIMINADA')}return true}

// ---------- pilotagem automática ----------
function piloto(o,c){const v=Math.max(o.v,20),k1=kAt(o.s+v*.12),k2=kAt(o.s+v*.55),k3=kAt(o.s+v*1.0),kk=(k1+k2)*.5;
 let tx=clamp((k2*.5+k3*.5)*520,-4,4)+o.faixa*(Math.abs(kk)<.004?1:.35);
 for(const p of TR.pads){const d=wrap(p.s-o.s,TR.len);if(d<85&&d>4&&Math.abs(p.x-o.x)<3.4&&(p.w===0||!o.arma)){tx=p.x;break}}
 if(o.sh<o.b.esc*.5){const d=wrap(TR.rec[0]-o.s,TR.len);if(d<70||wrap(o.s-TR.rec[0],TR.len)<TR.rec[1]-TR.rec[0])tx=5}
 for(const q of naves)if(q!==o&&!q.fora){const d=dif(q.s,o.s);if(d>0&&d<26&&q.v<o.v+6&&Math.abs(q.x-tx)<3.4)tx=q.x+(q.x>0?-4.4:4.4)}
 for(const m of proj)if(m.t==='mina'){const d=dif(m.s,o.s);if(d>0&&d<60&&Math.abs(m.x-tx)<2.6&&o.hab>.9)tx=m.x+(m.x>0?-3.6:3.6)}
 tx=clamp(tx,-5.4,5.4);const vd=Math.atan2(tx-o.x,v*.62),yd=vd+k1*v/3.2,tr=1.12*o.b.man,w=(yd-o.ya)*5+k1*v;
 c.st=clamp(w/tr,-1,1);const s=w/tr;c.ar=s>1.12?1:0;c.al=s<-1.12?1:0;c.gas=1;c.brk=Math.abs(k2)*v>1.95&&v>50?1:0;return c}
function iaArma(o){if(!o.arma||o.tArma>0)return;const fr=naves.filter(q=>q!==o&&!q.fora&&!q.fim),ah=fr.map(q=>[dif(q.s,o.s),q]).filter(a=>a[0]>0).sort((a,b)=>a[0]-b[0])[0],bh=fr.some(q=>{const d=dif(o.s,q.s);return d>4&&d<45});
 let u=false;switch(o.arma){case'turbo':u=Math.abs(kAt(o.s+60))<.003&&Math.abs(kAt(o.s+120))<.004;break;case'foguete':u=ah&&ah[0]<70&&Math.abs(ah[1].x-o.x)<2.4;break;case'missil':u=ah&&ah[0]<170;break;case'mina':u=bh;break;case'tremor':u=!!ah&&!onda;break;case'escudo':u=o.sh<o.b.esc*.6||R01()<.0008;break;default:u=true}
 if(u){dispara(o);o.tArma=(o.arma?1.1:4)+R01()*4*(1.3-op.cls*.3)}}

// ---------- armas ----------
const alvo=o=>{let b=null,bd=200;for(const q of naves)if(q!==o&&!q.fora&&!q.fim){const d=dif(q.s,o.s);if(d>6&&d<bd){bd=d;b=q}}return b};
function dispara(o){const a=o.arma;if(!a||o.fora)return;const v=o.eh?1:perto(o),p=o.eh?0:pan(o),fim=()=>{o.arma=null;o.qt=0};
 if(a==='turbo'){o.turbo=1.7;SOM.fx('pad',v*1.3,p);fim()}
 else if(a==='foguete'){proj.push({t:a,s:o.s+4,x:o.x,h:.9,va:o.va*.6,v:o.v+105,o,l:2.6});SOM.fx('foguete',v,p);if(--o.qt<=0)fim()}
 else if(a==='missil'){const q=alvo(o);proj.push({t:a,s:o.s+4,x:o.x,h:1.1,va:0,v:o.v+75,o,q,l:5});SOM.fx('missil',v,p);if(q===eu)diz('MÍSSIL ATRÁS',1.4);fim()}
 else if(a==='mina'){proj.push({t:a,s:o.s-5,x:o.x,h:.9,v:0,o,l:40,arm:.25});SOM.fx('mina',v,p);if(--o.qt<=0)fim()}
 else if(a==='tremor'){if(onda)return;onda={s:o.s+8,o,l:4.2};SOM.fx('tremor',Math.max(v,.6),p);fim()}
 else if(a==='escudo'){o.inv=6;SOM.fx('escudo',v,p);fim()}
 else if(a==='piloto'){o.auto=6;SOM.fx('escudo',v,p);fim()}}
function absorve(o){if(!o.arma||o.fora)return;o.arma=null;o.qt=0;o.sh=Math.min(o.b.esc,o.sh+16);if(o.eh){SOM.fx('escudo');diz('ARMA ABSORVIDA',1)}}
function stepProj(dt){for(const m of proj){m.l-=dt;
  if(m.t==='mina'){m.arm-=dt}else{const k=kAt(m.s);if(m.t==='missil'){m.v=Math.min(m.v+60*dt,250);const q=m.q;if(q&&!q.fora&&!q.fim){const d=dif(q.s,m.s);if(d<-6)m.q=null;m.x+=clamp((q.x-m.x)*4,-14,14)*dt}}else{m.va-=k*m.v*dt*.8;m.x+=Math.sin(m.va)*m.v*dt;if(Math.abs(m.x)>HW+.3)m.l=0}
   m.s+=m.v*dt/(1-k*m.x);if(R01()<dt*60)parts.push({p:at(frame(m.s-2),m.x,m.h),v:[0,1,0],l:.35,ml:.35,k:1,r:.45})}
  for(const o of naves){if(o.fora||o===m.o&&(m.t!=='mina'||m.arm>0))continue;const d=dif(o.s,m.s);if(Math.abs(d)<(m.t==='mina'?3:3.6)&&Math.abs(o.x-m.x)<2&&o.h<3.4){m.l=0;m.hit=1;const[g,f]={mina:[11,.55],foguete:[11,.5],missil:[19,.35]}[m.t];if(!dano(o,g,f,m.o)&&o.inv>0&&o.eh)SOM.fx('escudo');else{o.vh+=4;o.ya+=(R01()-.5)*.35}break}}
  if(m.l<=0&&(m.hit||m.t!=='mina')){const p=at(frame(m.s),clamp(m.x,-HW,HW),m.h);explode(p,m.hit?1:.6,add([0,0,0],frame(m.s).T,m.hit?40:0));const v=Math.max(0,1-Math.abs(dif(m.s,eu.s))/200);SOM.fx('boom',v*.9,clamp((m.x-eu.x)/8,-1,1))}}
 proj=proj.filter(m=>m.l>0);
 if(onda){const a=onda.s;onda.s+=195*dt;onda.l-=dt;for(const o of naves){if(o===onda.o||o.fora)continue;const d0=dif(o.s,a),d1=dif(o.s,onda.s);if(d0>0&&d1<=0&&d0<20){dano(o,9,.45,onda.o);o.vh=Math.max(o.vh,11);if(o.eh)SOM.fx('bate',1.3)}}if(onda.l<=0)onda=null}}

// ---------- física ----------
const C0={st:0,gas:0,brk:0,al:0,ar:0};
function stepNave(o,c,dt,ativo){const C=CLS[op.cls],k=kAt(o.s),kv=TR.kv[wrap(o.s/TR.step|0,TR.N)],ch=o.h<1.7,sl=wrap(o.s,TR.len),noRec=sl>TR.rec[0]&&sl<TR.rec[1]&&o.x>2.4&&ch;
 for(const q of['inv','turbo','auto','boost','tArma','tomou','cd','imune'])if(o[q]>0)o[q]-=dt;
 let vm=C.v*o.b.vel;if(!o.eh){let rb=0;const d=o.s-eu.s;if(op.modo!==2)rb=clamp(-d/900,-.11,.06);vm*=o.hab+rb}
 if(noRec){vm*=.86;const a=o.sh;o.sh=Math.min(o.b.esc,o.sh+26*dt);if(o.eh&&o.sh>a&&(o.recM+=dt)>.09){o.recM=0;SOM.fx('trava',.5)}}
 if(o.turbo>0)vm*=1.36;else if(o.boost>0)vm*=1.22;
 if(c.gas||o.turbo>0)o.v+=(vm-o.v)*(o.v<vm?(o.turbo>0?1.5:.52*o.b.ace):.8)*dt;else o.v-=o.v*.32*dt;
 if(c.brk)o.v-=(o.v*.75+8)*dt;
 o.al+=(c.al-o.al)*Math.min(1,dt*9);o.ar+=(c.ar-o.ar)*Math.min(1,dt*9);o.v-=o.v*(.13*(o.al+o.ar)+.7*o.al*o.ar)*dt;if(o.v<0)o.v=0;
 o.st+=(c.st-o.st)*Math.min(1,dt*(c.st?7:10));
 const ds=o.v*Math.cos(o.va)/(1-k*o.x),mv=Math.min(1,o.v/18),tr=(o.st*1.12*o.b.man+(o.ar-o.al)*.72)*mv,gr=ch?3.2+.9*Math.abs(o.ar-o.al):1.2,livre=Math.abs(c.st)<.05&&!c.al&&!c.ar;
 o.ya+=(tr-k*ds*(livre?.72:.94)-(livre?o.ya*1.1:0))*dt;o.va+=(-k*ds+gr*(o.ya-o.va))*dt;o.ya=clamp(o.ya,-1,1);o.va=clamp(o.va,-.9,.9);
 o.v-=o.v*Math.abs(o.ya-o.va)*.16*dt;
 o.s+=ds*dt;o.x+=o.v*Math.sin(o.va)*dt;
 // paredes
 o.ras=Math.max(0,o.ras-dt);if(Math.abs(o.x)>LIM){const sg=Math.sign(o.x);o.x=sg*LIM;if(o.va*sg>0){const im=o.v*Math.sin(Math.abs(o.va));o.va*=-.3;if(o.ya*sg>0)o.ya*=.45;o.v-=im*.55;if(im>5){dano(o,Math.min(9,im*.2),1);faisca(o,Math.min(16,im|0),sg*(LIM+1.1));SOM.fx('bate',(o.eh?1:perto(o)*.6)*clamp(im/22,.25,1.1),o.eh?sg*.6:pan(o));if(o.eh)cam.sh=Math.max(cam.sh,Math.min(.9,im/26))}}
  o.v-=o.v*.22*dt;o.ras=.06;if(R01()<dt*50)faisca(o,1,sg*(LIM+1.1))}
 // altura: colchão de ar, gravidade e lombadas
 let ah=-25-Math.max(0,o.h-4)*6-o.v*o.v*kv;if(o.h<.95)ah+=(.95-o.h)*150-o.vh*13;else if(o.h<1.5&&ah<0)ah=ah*.35-o.vh*5+(.95-o.h)*14;
 o.vh+=ah*dt;o.h+=o.vh*dt;if(o.h<.35){if(o.vh<-7){SOM.fx('pouso',(o.eh?1:perto(o)*.5)*clamp(-o.vh/14,.4,1.2));if(o.eh)cam.sh=Math.max(cam.sh,.5);faisca(o,6,o.x)}o.h=.35;o.vh=Math.abs(o.vh)*.25}
 const ra=o.st*.42+(o.ar-o.al)*.22+(o.ya)*.25;o.roll+=(ra-o.roll)*Math.min(1,dt*6);
 // pads
 if(ch&&ativo)for(let i=0;i<TR.pads.length;i++){const p=TR.pads[i],d=dif(o.s,p.s);if(Math.abs(d)<3.4&&Math.abs(o.x-p.x)<2.7){if(o.pad!==i){o.pad=i;
   if(!p.w){o.boost=.9;o.v=Math.max(o.v,Math.min(o.v+24,C.v*1.32));if(o.eh){SOM.fx('pad');cam.sh=Math.max(cam.sh,.15)}}
   else if(!o.arma&&op.modo!==2){o.arma=SORTE[R01()*SORTE.length|0];if(o.arma==='tremor'&&ordem[0]===o)o.arma='mina';o.qt=o.arma==='foguete'?3:o.arma==='mina'?4:1;o.tArma=Math.max(o.tArma,1.5+R01()*3);if(o.eh)SOM.fx('arma')}}}else if(o.pad===i&&Math.abs(d)>8)o.pad=-1}
 // voltas
 const vt=Math.floor(o.s/TR.len);if(ativo&&vt>o.volta0){if(vt>=1){const t=relog-o.voltaI;if(!o.melhor||t<o.melhor)o.melhor=t;if(o.eh){SOM.fx('volta');const r=rec[recKey()];if(!r||t<r){rec[recKey()]=t;novoRec=true;save();diz('RECORDE DE VOLTA '+fmt(t),2.2)}else diz('VOLTA '+fmt(t),1.8);if(op.modo===2){o.arma='turbo';o.qt=1}}}
  o.voltaI=relog;o.volta0=vt;if(vt>=VOLTAS&&!o.fim){o.fim=relog;if(o.eh){fimT=3.4;const p=ordem.indexOf(o)+1;diz(op.modo===2?'TEMPO '+fmt(relog):p===1?'VITÓRIA':p+'º LUGAR'.replace('º',''),3.4,1)}}else if(o.eh&&vt===VOLTAS-1)diz('ÚLTIMA VOLTA',1.8,1)}}
const CL=5.4*ESC,CW=3.5*ESC;
function colide(){for(let i=0;i<naves.length;i++)for(let j=i+1;j<naves.length;j++){const a=naves[i],b=naves[j];if(a.fora||b.fora||Math.abs(a.h-b.h)>1.6)continue;const d=dif(a.s,b.s),x=a.x-b.x;if(Math.abs(d)<CL&&Math.abs(x)<CW){const px=CW-Math.abs(x),pd=CL-Math.abs(d);
  if(px*1.3<pd){const g=x>=0?1:-1;a.x+=g*px*.5;b.x-=g*px*.5;const im=Math.abs(a.v*a.va-b.v*b.va);a.va+=g*.05;b.va-=g*.05;if(im>7&&a.cd<=0&&b.cd<=0){a.cd=b.cd=.5;SOM.fx('bate',Math.max(a.eh||b.eh?.8:0,perto(a)*.4),pan(a));faisca(a,5,(a.x+b.x)/2);dano(a,1,1);dano(b,1,1)}}
  else{const f=d>0?a:b,t=d>0?b:a;f.s+=pd*.5;t.s-=pd*.5;const dv=t.v-f.v;if(dv>0){f.v+=dv*.65;t.v-=dv*.65;if(dv>7&&a.cd<=0&&b.cd<=0){a.cd=b.cd=.5;SOM.fx('bate',Math.max(a.eh||b.eh?.9:0,perto(a)*.4),pan(a));dano(f,1,1);dano(t,2,1);faisca(t,6,t.x)}}}}}}
const ctl={st:0,gas:0,brk:0,al:0,ar:0};let gp0={};
function leGamepad(){let g=null;try{g=[...(navigator.getGamepads?.()||[])].find(Boolean)}catch(e){}if(!g)return{};const b=i=>g.buttons[i]?.pressed,x=Math.abs(g.axes[0])>.18?g.axes[0]:0;return{st:b(14)?-1:b(15)?1:x,gas:b(0)||b(7),brk:b(1)&&false,al:b(4)||b(6),ar:b(5),fogo:b(2)||b(1),abs:b(3),start:b(9),up:b(12),dn:b(13),lt:b(14),rt:b(15),ok:b(0)}}
function controles(){const g=leGamepad(),e=n=>K[n]||toque[n];ctl.st=(e('dir')?1:0)-(e('esq')?1:0)||g.st||0;ctl.gas=K.gas||toque.auto&&!toque.brk||g.gas?1:0;ctl.brk=e('brk')?1:0;ctl.al=e('al')||g.al?1:0;ctl.ar=e('ar')||g.ar?1:0;
 const ed=n=>g[n]&&!gp0[n];if(ed('fogo'))acao('fogo');if(ed('abs'))acao('abs');if(ed('start'))acao(tela==='corrida'?'pausa':'ok');if(tela!=='corrida'||pausa){for(const[a,b]of[['up','cima'],['dn','baixo'],['lt','esq'],['rt','dir'],['ok','ok']])if(ed(a))acao(b)}gp0=g}
function step(dt){if(tela==='corrida'||tela==='fim'){
  if(luz>=0&&luz<6){const a=Math.floor(luz);luz+=dt;const b=Math.floor(luz);if(b!==a){if(b<4)SOM.fx('luz');else if(b===4){SOM.fx('ja');for(const o of naves)o.volta0=-1;if(ctl.gas)eu.boost=.7}}}
  const on=luz>=4;if(on&&!(fimT&&tela==='fim'))relog+=dt;
  for(const o of naves){if(o.volta0===undefined)o.volta0=-1;if(o.fora){o.v*=1-dt*1.5;continue}
   if(!on){stepNave(o,C0,dt,false);o.v=0;continue}
   let c=C0;if(o.eh&&!demo&&o.auto<=0&&!o.fim)c=ctl;else c=piloto(o,{...C0});stepNave(o,c,dt,true);if(!o.eh||demo)iaArma(o)}
  if(on){colide();stepProj(dt);ordem=[...naves].sort((a,b)=>(a.fora-b.fora)||(a.fim&&b.fim?a.fim-b.fim:a.fim?-1:b.fim?1:b.s-a.s));
   if(fimT>0&&tela==='corrida'){fimT-=dt;if(fimT<=0)encerra()}}}
 for(const p of parts){p.l-=dt;p.p[0]+=p.v[0]*dt;p.p[1]+=p.v[1]*dt;p.p[2]+=p.v[2]*dt;if(p.k===0)p.v[1]-=22*dt;else p.r+=dt*2.2}parts=parts.filter(p=>p.l>0);if(parts.length>420)parts.splice(0,parts.length-420);
 if(msg&&(msg.d-=dt)<=0)msg=null;cam.sh=Math.max(0,cam.sh-dt*2.2)}
function encerra(){tela='fim';const med=TR.len*VOLTAS;result=ordem.map((o,i)=>({o,pos:i+1,t:o.fora?null:o.fim||relog+(med-o.s)/Math.max(60,CLS[op.cls].v*.95),pts:o.fora?0:PTS[i]}));if(camp)for(const r of result)camp.p[r.o.id]+=r.pts;SOM.fx('ok');ui()}

// ---------- entrada ----------
const linhas=()=>op.vis?['modo','circ','nave','cls','vis','ajuda','ir']:['modo','circ','nave','cls','vis','cor','ajuda','ir'];
function visual(){R.visual(op.vis);tamanho();sel=Math.min(sel,linhas().length-1);ui()}
function muda(l,d){const n={modo:MODOS.length,circ:CIRC.length,nave:4,cls:3,cor:PAL.length,vis:VIS.length}[l];if(!n)return;op[l]=wrap(op[l]+d,n);if(l==='modo'&&op.modo===1)op.circ=0;SOM.fx('menu');save();if(l==='vis')visual();else if(l!=='cor')monta();ui()}
function acao(a){if(a==='mudo'){SOM.mute();ui();return}if(a==='visual'){op.vis=1-op.vis;SOM.fx('menu');save();visual();return}
 if(tela==='corrida'){if(a==='pausa'||a==='ok'&&pausa){pausa=!pausa;if(pausa)SOM.quiet();ui()}else if(pausa){if(a==='sair')menu();if(a==='refaz'){pausa=false;if(camp)camp=camp.i?camp:null;largar()}}else if(luz>=4&&!eu.fim&&!eu.fora){if(a==='fogo')dispara(eu);if(a==='abs')absorve(eu)}return}
 if(tela==='ajuda'){if(a==='ok'||a==='sair'||a==='fogo'){tela='menu';SOM.fx('menu');ui()}return}
 if(tela==='fim'){if(a==='ok'||a==='fogo'){if(camp){if(camp.i<2){camp.i++;op.circ=camp.i;monta();tela='corrida';luz=0;SOM.fx('ok');ui()}else if(!camp.fim){camp.fim=true;SOM.fx('ok')}else menu()}else menu()}else if(a==='refaz'&&!camp)largar();else if(a==='sair')menu();return}
 const l=linhas()[sel];if(a==='cima'){sel=wrap(sel-1,linhas().length);SOM.fx('menu')}else if(a==='baixo'){sel=wrap(sel+1,linhas().length);SOM.fx('menu')}else if(a==='esq')muda(l,-1);else if(a==='dir')muda(l,1);else if(a==='ok'||a==='fogo'){if(l==='ir')largar();else if(l==='ajuda'){tela='ajuda';SOM.fx('ok');ui()}else muda(l,1)}}
const TEC={ArrowLeft:'esq',ArrowRight:'dir',ArrowUp:'gas',ArrowDown:'brk',KeyW:'gas',KeyS:'brk',KeyX:'gas',KeyA:'al',KeyD:'ar',KeyQ:'al',KeyE:'ar'};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(c.startsWith('Arrow')||c==='Space')e.preventDefault();SOM.init();if(TEC[c])K[TEC[c]]=true;if(e.repeat)return;
 const naPista=tela==='corrida'&&!pausa,a={Space:'fogo',Enter:'ok',NumpadEnter:'ok',Escape:tela==='corrida'?'pausa':'sair',KeyP:'pausa',KeyM:'mudo',KeyV:'visual',KeyR:'refaz',KeyF:'abs',ShiftLeft:'abs',ShiftRight:'abs',Backspace:'sair'}[c]||(!naPista&&{ArrowUp:'cima',ArrowDown:'baixo',ArrowLeft:'esq',ArrowRight:'dir',KeyW:'cima',KeyS:'baixo',KeyA:'esq',KeyD:'dir'}[c]);if(a&&!(e.target.tagName==='BUTTON'&&(c==='Enter'||c==='Space')))acao(a)});
addEventListener('keyup',e=>{if(TEC[e.code])K[TEC[e.code]]=false});
addEventListener('blur',()=>{for(const k in K)K[k]=false;for(const k in toque)if(k!=='auto')toque[k]=false;if(tela==='corrida'&&!pausa&&luz>=0&&!demo)acao('pausa')});

// ---------- HUD ----------
function placa(c,x,y,w,h,k,col='#000'){c.fillStyle=col;for(let i=0;i<h;i++){const a=Math.max(0,k-i),b=Math.max(0,k-(h-1-i));c.fillRect(x+a,y+i,w-a-b,1)}}
const cx=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)};
function mini(c,x,y,w,todos){c.fillStyle='#fff';const n=TR.N;for(let i=0;i<n;i+=2)c.fillRect(x+TR.mini[i][0]*w|0,y+TR.mini[i][1]*w|0,2,2);const p=TR.mini[0];cx(c,x+p[0]*w-3,y+p[1]*w,8,2,'#fff');
 if(todos)for(const o of naves){if(o.fora)continue;const q=TR.mini[wrap(o.s/TR.step|0,n)],a=x+q[0]*w|0,b=y+q[1]*w|0;if(o.eh){cx(c,a-4,b-4,10,10,'#000');cx(c,a-3,b-3,8,8,'#fff')}else{cx(c,a-2,b-2,6,6,'#000');cx(c,a-1,b-1,4,4,'#fff');cx(c,a,b,2,2,'#000')}}}
function hudCorrida(c){const w='#fff',k='#000',solo=op.modo===2,pos=ordem.indexOf(eu)+1,vt=clamp(eu.volta0+1,1,VOLTAS);
 if(!solo){placa(c,10,10,118,50,9);text(c,22,18,pos,8,7);text(c,72,33,'/'+naves.length,4,4)}
 const x=W-166;placa(c,x,10,156,66,9);text(c,x+14,18,'VOLTA '+vt+'/'+VOLTAS,2,2);text(c,x+14,34,fmt(relog),3,3);text(c,x+14,57,eu.melhor?fmt(eu.melhor):rec[recKey()]?fmt(rec[recKey()]):'-:--.--',2,2);text(c,x+112,57,eu.melhor?'MV':'REC',2,2);
 placa(c,10,H-112,102,102,9);mini(c,20,H-102,80,true);
 placa(c,W-180,H-62,170,52,9);rtext(c,W-86,H-53,Math.round(eu.v*KMH),5,5);text(c,W-78,H-53,'KM/H',2,2);const vm=CLS[op.cls].v*1.36;for(let i=0;i<20;i++){const h=5+i*.7|0;if(i/20<eu.v/vm)cx(c,W-166+i*7.4,H-15-h+1,6,h,w);else cx(c,W-166+i*7.4,H-16,6,2,w)}
 // escudo e arma
 const bx=122,bw=W-180-10-bx;placa(c,bx,H-62,bw,52,9);text(c,bx+14,H-53,'ESCUDO',2,2);const low=eu.sh<eu.b.esc*.25&&(T*6&1);cx(c,bx+92,H-54,bw-106,12,w);cx(c,bx+94,H-52,bw-110,8,k);if(!low)cx(c,bx+96,H-50,(bw-114)*eu.sh/eu.b.esc,4,w);
 const nome=eu.auto>0?'PILOTO '+Math.ceil(eu.auto):eu.inv>0?'ESCUDO '+Math.ceil(eu.inv):eu.arma?ARM[eu.arma]+(eu.qt>1?' '+eu.qt:''):'SEM ARMA';
 if(eu.arma){cx(c,bx+14,H-35,bw-28,18,w);ctext(c,bx+bw/2,H-31,nome,2,2,k)}else{cx(c,bx+14,H-35,bw-28,1,w);cx(c,bx+14,H-18,bw-28,1,w);ctext(c,bx+bw/2,H-31,nome,2,2)}
 // mira do míssil
 if(eu.arma==='missil'||eu.arma==='foguete'){const q=alvo(eu);if(q){const p=R.project(posN(q));if(p&&p[1]>70&&p[1]<H-70){const r=clamp(700/p[2],9,40)|0,a=p[0]|0,b=p[1]|0;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){for(const[o,col]of[[1,k],[0,w]]){cx(c,a+i*r-(i>0?8:0)-o,b+j*r-o,8+2*o,2+2*o,col);cx(c,a+i*r-(i>0?2:0)-o,b+j*r-(j>0?6:0)-o,2+2*o,8+2*o,col)}}if(travou!==q){travou=q;SOM.fx('trava')}}}else travou=0}
 const mis=proj.find(m=>m.t==='missil'&&m.q===eu);if(mis&&(T*8&1)){placa(c,W/2-70,H-90,140,20,5);ctext(c,W/2,H-85,'MÍSSIL '+Math.max(0,Math.round(dif(eu.s,mis.s))),2,2)}
 if(luz<4.9&&luz>=0){const n=Math.floor(luz);for(let i=0;i<3;i++){const a=W/2-84+i*58;placa(c,a,100,52,52,10);placa(c,a+4,104,44,44,8,w);placa(c,a+6,106,40,40,7);if(n>i||n>=4)placa(c,a+11,111,30,30,6,w)}if(n>=4){placa(c,W/2-60,160,120,46,9);ctext(c,W/2,168,'JÁ',6,5)}
  if(n<4){const t=toque.auto?'USE OS BOTÕES NA TELA':'SETAS: DIRIGIR   A/D: FREIO AÉREO   ESPAÇO: ARMA';placa(c,W/2-tw(t,2)/2-14,164,tw(t,2)+28,26,7);ctext(c,W/2,173,t,2,2)}}
 if(msg){const g=msg.g?4:3,l=tw(msg.t,g)+36;placa(c,W/2-l/2,96,l,g*5+26,9);ctext(c,W/2,110,msg.t,g,g)}}
function setas(c,y,on){const col=on?'#000':'#fff';text(c,142,y,'<',2,2,col);text(c,330,y,'>',2,2,col)}
function hudMenu(c){const w='#fff',k='#000';hits=[];placa(c,14,14,340,H-28,12);text(c,30,32,'GRAU',7,7);text(c,30,74,'ZERO',7,7);cx(c,210,32,128,77,w);for(let i=0;i<7;i++)cx(c,212+i*9+i*i*1.1,34,6-i*.5,73,k);
 const v={modo:MODOS[op.modo],circ:CIRC[op.circ].nome,nave:NAVES[op.nave].n,cls:CLS[op.cls].n,cor:PAL[op.cor][0]},lab={modo:'MODO',circ:'PISTA',nave:'NAVE',cls:'CLASSE',cor:'CORES',vis:'VISUAL'};v.vis=VIS[op.vis];
 linhas().forEach((l,i)=>{const y=122+i*32,on=sel===i;if(on)cx(c,24,y,320,30,w);const col=on?k:w;
  if(lab[l]){text(c,34,y+11,lab[l],2,2,col);setas(c,y+11,on);ctext(c,241,y+11,v[l],2,2,col);hits.push([24,y-1,190,32,()=>{sel=i;muda(l,-1)}],[214,y-1,136,32,()=>{sel=i;muda(l,1)}])}
  else{text(c,34,y+11,l==='ir'?'LARGAR':'CONTROLES',l==='ir'?3:2,2,col);if(l==='ir')rtext(c,336,y+11,'>>>',2,2,col);hits.push([24,y-1,326,32,()=>{sel=i;acao('ok')}])}});
 text(c,34,H-34,'SOM '+(SOM.on?'LIGADO':'MUDO'),2,2);hits.push([24,H-44,150,28,()=>acao('mudo')]);
 // ficha da nave
 const n=NAVES[op.nave],x=W-250;placa(c,x,H-132,236,118,12);text(c,x+16,H-118,n.n,3,3);[['VELOC',(n.vel-.94)/.1],['ACEL',(n.ace-.7)/.6],['CURVA',(n.man-.75)/.42],['ESCUDO',n.esc/145]].forEach(([a,b],i)=>{const y=H-92+i*17;text(c,x+16,y,a,2,2);for(let j=0;j<10;j++)if(j<Math.round(b*10))cx(c,x+96+j*12.4,y,10,10,w);else cx(c,x+96+j*12.4,y+8,10,2,w)});
 placa(c,W-126,14,112,112,12);mini(c,W-112,28,82);const r=rec[recKey()];if(r){placa(c,W-250,14,118,42,9);text(c,W-240,22,'RECORDE',2,2);text(c,W-240,38,fmt(r),2,2)}}
function hudAjuda(c){placa(c,40,24,W-80,H-48,14);text(c,64,46,'CONTROLES',4,4);const L=[['SETAS ESQ/DIR','DIRIGIR'],['CIMA OU W','ACELERAR'],['BAIXO OU S','FREAR'],['A E D','FREIO AÉREO: CURVA FECHADA'],['ESPAÇO','USAR ARMA'],['F OU SHIFT','ABSORVER ARMA: +ESCUDO'],['V','TROCAR O VISUAL: 1-BIT/SNES'],['P OU ESC','PAUSA'],['M','LIGAR/DESLIGAR SOM']];L.forEach(([a,b],i)=>{text(c,64,82+i*20.5|0,a,2,2);text(c,240,82+i*20.5|0,b,2,2)});
 cx(c,64,268,W-128,2,'#fff');['SETA NO CHÃO: IMPULSO.  LOSANGO: ARMA.','CRUZES NA RETA FINAL: RECARGA DO ESCUDO.','ESCUDO ZERADO: NAVE DESTRUÍDA.','SEGURE ACELERAR NO JÁ PARA LARGAR FORTE.'].forEach((t,i)=>text(c,64,284+i*20,t,2,2));cx(c,W/2-90,H-60,180,26,'#fff');ctext(c,W/2,H-52,'VOLTAR',2,2,'#000');hits=[[0,0,W,H,()=>acao('ok')]]}
function botoes(c,y,l){hits=[];const lw=150,g=14,x0=W/2-(l.length*lw+(l.length-1)*g)/2;l.forEach(([t,a],i)=>{const x=x0+i*(lw+g);cx(c,x,y,lw,30,'#fff');if(i)cx(c,x+2,y+2,lw-4,26,'#000');ctext(c,x+lw/2,y+10,t,2,2,i?'#fff':'#000');hits.push([x-4,y-6,lw+8,42,()=>acao(a)])})}
function hudFim(c){const w='#fff';placa(c,50,20,W-100,H-40,14);const cf=camp?.fim,p=ordem.indexOf(eu)+1;
 if(op.modo===2){text(c,76,42,'CONTRA O TEMPO',4,4);text(c,76,84,CIRC[op.circ].nome+' / '+CLS[op.cls].n,2,2);text(c,76,130,'TOTAL',2,2);text(c,240,122,eu.fora?'-:--.--':fmt(eu.fim),5,5);text(c,76,180,'MELHOR VOLTA',2,2);text(c,240,172,eu.melhor?fmt(eu.melhor):'-:--.--',5,5);text(c,76,230,'RECORDE',2,2);text(c,240,222,rec[recKey()]?fmt(rec[recKey()]):'-:--.--',5,5);if(novoRec)text(c,76,280,'NOVO RECORDE DE VOLTA',3,3)}
 else{const lst=cf||0?[...result].sort((a,b)=>camp.p[b.o.id]-camp.p[a.o.id]):result;text(c,76,40,cf?'CLASSIFICAÇÃO FINAL':eu.fora?'ELIMINADO':p===1?'VITÓRIA':p+'. LUGAR',4,4);text(c,76,76,cf?'CAMPEONATO / '+CLS[op.cls].n:CIRC[op.circ].nome+' / '+CLS[op.cls].n,2,2);
  lst.forEach((r,i)=>{const y=100+i*31,m=r.o.eh,col=m?'#000':w;if(m)cx(c,66,y,W-132,27,w);text(c,78,y+6,i+1,3,3,col);text(c,120,y+8,NAVES[r.o.team].n+(m?' - VOCÊ':''),2,2,col);if(!cf)text(c,330,y+8,r.t?fmt(r.t):'FORA',2,2,col);if(camp)rtext(c,W-80,y+8,camp.p[r.o.id]+' PTS',2,2,col)})}
 botoes(c,H-68,camp?[[camp.i<2?'PRÓXIMA':cf?'MENU':'FINAL','ok']]:[['MENU','ok'],['REPETIR','refaz']])}

// ---------- cena ----------
const matNave=(f,o,sc=ESC)=>{const c=Math.cos(o.roll),q=Math.sin(o.roll),pt=clamp(o.vh*.012,-.18,.18);const p=at(f,o.x,o.h+(tela==='menu'?.12*Math.sin(T*1.6):.05*Math.sin(T*9+o.id*2)));
 let T0=norm([f.T[0]*Math.cos(o.ya)+f.R[0]*Math.sin(o.ya)+f.U[0]*pt,f.T[1]*Math.cos(o.ya)+f.R[1]*Math.sin(o.ya)+f.U[1]*pt,f.T[2]*Math.cos(o.ya)+f.R[2]*Math.sin(o.ya)+f.U[2]*pt]),Rg=norm(cross(T0,f.U)),U1=cross(Rg,T0),R1=add([Rg[0]*c,Rg[1]*c,Rg[2]*c],U1,-q),U2=norm(cross(R1,T0));
 // base destra da malha: x=direita, y=cima, z=frente
 return new Float32Array([...R1.map(v=>v*sc),0,...U2.map(v=>v*sc),0,...T0.map(v=>v*sc),0,...p,1])};
function cena(){const m=mesh(),objs=[],M=R.meshes,amb=TR.def.amb;let eye,F,up,fov=1.12,boost=0;
 if(tela==='menu'||tela==='ajuda'){const f=frame(eu.s),a=T*.35+.9,rr=8.6;eye=at(f,eu.x+Math.sin(a)*rr,3.9+.6*Math.sin(T*.3),Math.cos(a)*rr);const dir=norm(sub(at(f,eu.x,1),eye)),r=norm(cross(dir,f.U));const tgt=add(at(f,eu.x,.4),r,-2.8);F=norm(sub(tgt,eye));up=f.U;fov=1.0}
 else{const o=eu,q=.55*o.va+.45*o.ya,f0=frame(o.s);const bk=8.6+clamp((o.v/CLS[op.cls].v-1)*4,0,1.6),cxr=clamp(o.x-Math.sin(cam.y)*bk,-HW-.6,HW+.6),cf=frame(o.s-Math.cos(cam.y)*bk);
  const hh=Math.min(3.7+(o.h-.95)*.75,TR.inTun(cf.i)?7.6:30),sh=cam.sh*.34;eye=at(cf,cxr+(R01()-.5)*sh,hh+(R01()-.5)*sh);const lf=frame(o.s+Math.cos(cam.y)*16),tgt=at(lf,o.x*.62+Math.sin(cam.y)*16,.3+(o.h-.95)*.7);
  if(o.fora&&fimT<3.2){eye=at(frame(o.s-13),o.x*.3,6.5)}F=norm(sub(tgt,eye));up=norm(add(cf.U,cf.R,o.roll*.16));fov=1.12+.20*clamp(o.v/CLS[op.cls].v-.9,0,.5)*(1)+.02;boost=clamp((o.v/CLS[op.cls].v-1.02)*3.2,0,1)}
 for(const o of naves){if(o.fora)continue;const dd=dif(o.s,eu.s);if(Math.abs(dd)>620)continue;const f=frame(o.s),X=matNave(f,o);if(!o.eh&&tela!=='menu'&&Math.hypot(X[12]-eye[0],X[13]-eye[1],X[14]-eye[2])<4.5)continue;objs.push([M.nave[o.team],X,0,o.team+1]);
  if(o.v>4||tela==='menu'){const fl=(tela==='menu'?.35:.35+.5*Math.min(1,o.v/80))+(o.turbo>0?1.1:o.boost>0?.6:0)+.16*Math.sin(T*47+o.id)+.1*Math.sin(T*31),Y=new Float32Array(X);for(let j=0;j<3;j++){Y[12+j]-=X[8+j]*2.45*(1-fl);Y[8+j]*=fl}objs.push([M.fogo,Y,.99,o.team+1])}
  if(o.inv>0&&(o.inv>1.2||(T*9&1)))objs.push([M.bolha,X,.98]);
  const g=.05,a=frame(o.s+3*ESC),b=frame(o.s-2.4*ESC),w=2.3*ESC*Math.max(.35,1-(o.h-.95)*.09);m.tri(at(a,o.x+Math.sin(o.ya)*3*ESC,g),at(b,o.x-w,g),at(b,o.x+w,g),[0,0],[0,0],[0,0],11,0,at(b,0,-9));
  if(!o.eh&&o.v>30&&dd>-20&&dd<260)for(const e of[-1,1])for(let i=0;i<8;i++){const a=frame(o.s-3.8*ESC-i*1.7),b=frame(o.s-3.8*ESC-(i+1)*1.7),W1=.08*(1-i/8),W2=.08*(1-(i+1)/8),x=o.x+e*1.32*ESC,sl=-Math.sin(o.va)*1.7;m.quad(at(a,x-W1+sl*i,o.h),at(a,x+W1+sl*i,o.h),at(b,x+W2+sl*(i+1),o.h),at(b,x-W2+sl*(i+1),o.h),null,4,1)}}
 for(const p of proj){const f=frame(p.s),mina=p.t==='mina',a=mina?T*2:0,c=Math.cos(a),s=Math.sin(a),A=f.R,B=f.T;objs.push([mina?M.mina:M.missil,new Float32Array([A[0]*c+B[0]*s,A[1]*c+B[1]*s,A[2]*c+B[2]*s,0,...f.U,0,B[0]*c-A[0]*s,B[1]*c-A[1]*s,B[2]*c-A[2]*s,0,...at(f,p.x,p.h+(mina?.15*Math.sin(T*4+p.s):0)),1]),.97,mina?4:1])}
 const Rr=norm(cross(F,up)),Uu=cross(Rr,F);for(const p of parts){if(p.k){const dc=Math.hypot(p.p[0]-eye[0],p.p[1]-eye[1],p.p[2]-eye[2]);if(dc<5)continue;const r=Math.min(p.r,(dc-4)*.14),q=(a,b)=>add(add(p.p,Rr,a*r),Uu,b*r);m.quad(q(-1,-1),q(1,-1),q(1,1),q(-1,1),[[-1,-1],[1,-1],[1,1],[-1,1]],18,clamp(p.l/p.ml*1.15,0,1))}else{const d=add(p.p,p.v,-.035),s=norm(cross(sub(p.p,d),F)),r=p.r*Math.min(1,p.l/p.ml*2);m.quad(add(p.p,s,r),add(p.p,s,-r),add(d,s,-r*.4),add(d,s,r*.4),null,4,1)}}
 const f0=frame(120),off=[-.28,-.42,0][amb],sun=norm([f0.T[0]+f0.R[0]*off,[.25,.30,.3][amb],f0.T[2]+f0.R[2]*off]);
 const camI=wrap((eu.s-8)/TR.step|0,TR.N);
 return{eye,F,up,fov,t:T%1000,amb,sun,pal:[rgb(PAL[op.cor][1]),rgb(PAL[op.cor][2])],quake:onda?wrap(onda.s,TR.len):-1,plano:(f=>[at(f,0,0),f.U])(frame(eu.s+(tela==='corrida'?5:0))),naves:naves.filter(o=>!o.fora&&Math.abs(dif(o.s,eu.s))<160).map(o=>[...posN(o),1.75*ESC/.7]),boost,rain:amb===2&&!TR.inTun(camI)?1:0,objs,dyn:m.d}}
function desenha(){const c=R.hud;const S=cena();c.clearRect(0,0,W,H);if(op.vis){if(tela==='corrida'){HS.corrida(c);hits=[];if(pausa)HS.pausa(c)}else HS[tela](c);R.draw(S);return}if(tela==='menu')hudMenu(c);else if(tela==='ajuda')hudAjuda(c);else if(tela==='fim')hudFim(c);else{hudCorrida(c);hits=[];if(pausa){placa(c,70,130,W-140,150,14);ctext(c,W/2,156,'PAUSA',7,6);botoes(c,226,[['CONTINUAR','ok'],['REINICIAR','refaz'],['MENU','sair']])}}R.draw(S)}
function sons(){if(tela!=='corrida'||pausa){return}const v=eu.v/CLS[op.cls].v,ti=TR.inTun(wrap(eu.s/TR.step|0,TR.N));let g=0,pn=0;for(const o of naves)if(o!==eu&&!o.fora){const d=Math.abs(dif(o.s,eu.s)),q=Math.max(0,1-d/38);if(q>g){g=q;pn=pan(o)}}
 SOM.tick({v:eu.fora?0:luz<4?(ctl.gas?.35:.12):v,gas:ctl.gas||eu.auto>0||eu.fim,ras:eu.ras>0&&!eu.fora,fre:(ctl.al||ctl.ar)&&!eu.fora&&luz>=4,tur:eu.turbo>0||eu.boost>.3,amb:TR.def.amb,tun:ti,riv:{g:g*g,pan:pn}})}

// ---------- página ----------
const cv=document.getElementById('tela');
function tamanho(){const d=devicePixelRatio||1,b=document.body.classList.contains('toque')&&innerHeight>innerWidth,aw=innerWidth*d,ah=(innerHeight-(b?250:0))*d,fit=Math.min(aw/W,ah/H);let k=Math.max(1,Math.floor(fit)),css=k;if(fit/k>1.25||fit<1){k=Math.min(4,Math.ceil(fit));css=fit}if(cv.width!==W*k||cv.height!==H*k){cv.width=W*k;cv.height=H*k}cv.style.width=W*css/d+'px';cv.style.height=H*css/d+'px'}
function ui(){document.body.dataset.tela=tela==='corrida'&&!pausa?'corrida':'menu';document.documentElement.style.setProperty('--d',op.vis?'#100c28':PAL[op.cor][1]);document.documentElement.style.setProperty('--l',op.vis?'#f8f0d8':PAL[op.cor][2])}
cv.addEventListener('pointerdown',e=>{SOM.init();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*(op.vis?HWU:W),y=(e.clientY-r.top)/r.height*(op.vis?HHU:H);for(const h of hits)if(x>=h[0]&&x<h[0]+h[2]&&y>=h[1]&&y<h[1]+h[3]){h[4]();break}});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*(op.vis?HWU:W),y=(e.clientY-r.top)/r.height*(op.vis?HHU:H);cv.style.cursor=hits.some(h=>x>=h[0]&&x<h[0]+h[2]&&y>=h[1]&&y<h[1]+h[3])?'pointer':'default'});
function toqueOn(){if(document.body.classList.contains('toque'))return;document.body.classList.add('toque');toque.auto=true;tamanho()}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')toqueOn()},true);
for(const b of document.querySelectorAll('[data-b]')){const n=b.dataset.b,on=v=>e=>{e.preventDefault();SOM.init();b.classList.toggle('on',v);if(n==='fogo'||n==='abs'||n==='pausa'){if(v)acao(n)}else toque[n]=v};b.addEventListener('pointerdown',e=>{on(true)(e);try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,e=>{b.classList.remove('on');if(!['fogo','abs','pausa'].includes(n))toque[n]=false});b.addEventListener('contextmenu',e=>e.preventDefault())}
// SNES em aparelho lento: abaixo de ~40 quadros/s por 3 s, desce um nível de qualidade (ver render.js)
let lento=0;function ritmo(d){if(!op.vis||tela!=='corrida'||pausa||d>.25||document.hidden||R.nivel<1)return;lento=clamp(lento+(d>.025?d:-d*1.5),0,3);if(lento>=3){lento=0;R.leve()}}
let ult=0;function quadro(n){requestAnimationFrame(quadro);const dt0=(n-ult)/1000||0,dt=Math.min(.05,dt0);ult=n;controles();if(!(tela==='corrida'&&pausa)){T+=dt;acc+=dt;while(acc>=DT){step(DT);acc-=DT}const q=.6*eu.va+.4*eu.ya;cam.y+=(q-cam.y)*Math.min(1,dt*5)}sons();desenha();ritmo(dt0)}
function inicia(){try{R=Renderer(cv)}catch(e){console.error(e)}if(!R){document.getElementById('erro').hidden=false;cv.hidden=true;return}
 if(matchMedia('(pointer:coarse)').matches)toqueOn();addEventListener('resize',tamanho);visual();monta();ui();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();document.getElementById('erro').hidden=false});requestAnimationFrame(quadro)}
inicia();
