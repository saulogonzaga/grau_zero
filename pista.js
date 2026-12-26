// Matemática, fonte 5x5, circuitos e geometria do mundo.
const W=640,H=430,HW=8; // resolução e meia-largura da pista (m)
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
 clamp=(x,a,b)=>x<a?a:x>b?b:x,wrap=(x,n)=>((x%n)+n)%n;
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};

// ---------- fonte ----------
const G={A:'vhvhh',B:'uhuhu',C:'vgggv',D:'uhhhu',E:'vgugv',F:'vgugg',G:'vgjhv',H:'hhvhh',I:'44444',J:'111hv',K:'hisih',L:'ggggv',M:'hrlhh',N:'hpljh',O:'vhhhv',P:'vhvgg',Q:'vhljv',R:'vhuih',S:'vgv1v',T:'v4444',U:'hhhhv',V:'hhha4',W:'hhlrh',X:'ha4ah',Y:'ha444',Z:'v248v',0:'vhhhv',1:'c444e',2:'v1vgv',3:'v1f1v',4:'hhv11',5:'vgv1v',6:'vgvhv',7:'v1244',8:'vhvhv',9:'vhv1v','-':'00e00','.':'00004',':':'04040','/':'1248g','+':'04e40','>':'84248','<':'24842','!':'44404'};
const MARK={'\u0301':[[3,-3],[2,-2]],'\u0302':[[2,-3],[1,-2],[3,-2]],'\u0303':[[1,-2],[2,-3],[3,-2],[4,-3]],'\u0327':[[2,5],[1,6]]};
function text(c,x,y,s,sx=1,sy=sx,col='#fff'){c.fillStyle=col;x|=0;y|=0;
 for(const ch of String(s).normalize('NFD')){const m=MARK[ch];if(m){for(const[a,b]of m)c.fillRect(x-6*sx+a*sx,y+b*sy,sx,sy);continue}
  const g=G[ch];if(g)for(let r=0;r<5;r++){const v=parseInt(g[r],32);for(let b=0;b<5;b++)if(v>>(4-b)&1)c.fillRect(x+b*sx,y+r*sy,sx,sy)}
  x+=6*sx}return x}
const tw=(s,sx=1)=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').length*6*sx-sx;
const ctext=(c,x,y,s,sx,sy,col)=>text(c,x-tw(s,sx)/2,y,s,sx,sy,col),rtext=(c,x,y,s,sx,sy,col)=>text(c,x-tw(s,sx),y,s,sx,sy,col);

// ---------- circuitos ----------
// amb: 0 entardecer na cidade, 1 cratera com planeta, 2 noite industrial com chuva
const CIRC=[
 {nome:'PORTO VANTA',amb:0,esc:1.25,sua:230,tun:[.36,.44],dif:1,p:[[0,0,0],[250,4,-10],[480,14,60],[560,22,260],[440,8,420],[250,0,390],[110,-8,520],[-60,-4,640],[-300,10,600],[-390,30,400],[-270,34,230],[-380,14,60],[-330,4,-110],[-150,0,-40]]},
 {nome:'CRATERA ORBE',amb:1,esc:1.25,alt:1.5,sua:50,tun:[.70,.75],dif:2,p:[[0,0,0],[200,0,-20],[430,16,50],[520,40,240],[400,44,410],[180,66,390],[20,42,230],[-130,48,40],[-300,20,-80],[-480,18,-20],[-550,-4,170],[-430,4,340],[-220,-14,310],[-120,-6,120]]},
 {nome:'DISTRITO ZERO',amb:2,esc:1.34,sua:210,tun:[.10,.20],tun2:[.60,.66],dif:3,p:[[0,0,0],[180,0,0],[330,-10,60],[340,-24,220],[190,-30,290],[180,-18,410],[320,-2,500],[300,16,650],[120,18,690],[-10,4,560],[-60,12,400],[-200,0,350],[-330,8,460],[-460,14,380],[-440,4,200],[-270,-6,150],[-280,-4,10],[-140,0,-20]]}];
let TR=null;
function buildTrack(def){const n=def.p.length,q=[],P=def.p.map(p=>[p[0]*def.esc,p[1]*(def.alt||1.15),p[2]*def.esc]);
 for(let i=0;i<n;i++){const[a,b,c,d]=[-1,0,1,2].map(k=>P[(i+k+n)%n]);for(let j=0;j<200;j++){const t=j/200,t2=t*t,t3=t2*t;q.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}
 const res=(q,N)=>{const L=[0];for(let i=1;i<=q.length;i++)L.push(L[i-1]+Math.hypot(...sub(q[i%q.length],q[i-1])));const len=L[q.length],o=[];let j=0;for(let i=0;i<N;i++){const s=i*len/N;while(L[j+1]<s)j++;o.push(mix(q[j],q[(j+1)%q.length],(s-L[j])/(L[j+1]-L[j])))}return{o,len}};
 const N=Math.round(res(q,10).len/3);let o=res(q,N).o;
 for(let it=0;it<(def.sua||140);it++)o=o.map((p,i)=>mix(p,mix(o[(i+1)%N],o[(i+N-1)%N],.5),.66));
 const r=res(o,N),t={def,N,P:r.o,len:r.len,step:r.len/N,T:[],R:[],U:[],k:[],kv:[],pads:[]};
 const at=(a,i)=>a[wrap(i,N)];
 for(let i=0;i<N;i++)t.T.push(norm(sub(at(t.P,i+1),at(t.P,i-1))));
 const k0=[],v0=[];for(let i=0;i<N;i++){const a=at(t.T,i-3),b=at(t.T,i+3);k0.push((a[0]*b[2]-a[2]*b[0])/(6*t.step));v0.push((b[1]-a[1])/(6*t.step))}
 for(let i=0;i<N;i++){let s=0,b=0,v=0;for(let d=-3;d<=3;d++){s+=at(k0,i+d)/7;v+=at(v0,i+d)/7}for(let d=-16;d<=16;d++)b+=at(k0,i+d)/33;t.k.push(s);t.kv.push(v);
  const bk=clamp(b*52,-.58,.58),T=t.T[i],R0=norm(cross(T,[0,1,0])),U0=cross(R0,T);t.R.push(norm(add([R0[0]*Math.cos(bk),R0[1]*Math.cos(bk),R0[2]*Math.cos(bk)],U0,-Math.sin(bk))));t.U.push(norm(cross(t.R[i],T)))}
 t.tun=[def.tun,def.tun2].filter(Boolean).map(a=>a.map(x=>Math.round(x*N)));t.inTun=i=>t.tun.some(a=>i>=a[0]&&i<a[1]);
 t.ground=Math.min(...t.P.map(p=>p[1]))-48;
 // pads: velocidade e arma alternados; recarga de escudo na reta final
 t.rec=[t.len*.90,t.len*.955];
 for(let s=110,i=0;s<t.len-70;s+=78,i++){const k=t.k[s/t.step|0],x=[-4,4,0,-2.5,4.5][i%5];if(i%3===2){t.pads.push({s,x:-4.6,w:1},{s,x:0,w:1},{s:s,x:4.6,w:1})}else if(!(s>t.rec[0]-10&&s<t.rec[1]&&x>1))t.pads.push({s,x:Math.abs(k)>.004?Math.sign(k)*4.2:x,w:0})}
 // minimapa
 let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of t.P){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[2]);d=Math.max(d,p[2])}const m=Math.max(c-a,d-b);t.mini=t.P.map(p=>[(p[0]-a+(m-c+a)/2)/m,(p[2]-b+(m-d+b)/2)/m]);
 return t}
function frame(s){const N=TR.N,q=wrap(s/TR.step,N),i=Math.min(q|0,N-1),j=(i+1)%N,t=q-i;return{P:mix(TR.P[i],TR.P[j],t),T:norm(mix(TR.T[i],TR.T[j],t)),U:norm(mix(TR.U[i],TR.U[j],t)),R:norm(mix(TR.R[i],TR.R[j],t)),k:TR.k[i]+(TR.k[j]-TR.k[i])*t,kv:TR.kv[i]+(TR.kv[j]-TR.kv[i])*t,i}}
const at=(f,x,y,z=0)=>[f.P[0]+f.R[0]*x+f.U[0]*y+f.T[0]*z,f.P[1]+f.R[1]*x+f.U[1]*y+f.T[1]*z,f.P[2]+f.R[2]*x+f.U[2]*y+f.T[2]*z];

// ---------- malhas ---------- vértice: pos3 normal3 uv2 mat lum id
const ST=11;
function mesh(){const d=[];let id=1;return{d,next(){id=(id*37+11)%251+2;return id},
 tri(a,b,c,ua,ub,uc,m,l,ref){let n=norm(cross(sub(b,a),sub(c,a)));if(ref){const g=mix(mix(a,b,.5),c,.33);if(dot(n,sub(g,ref))<0)n=[-n[0],-n[1],-n[2]]}
  d.push(...a,...n,...ua,m,l,id/255,...b,...n,...ub,m,l,id/255,...c,...n,...uc,m,l,id/255)},
 quad(a,b,c,e,uv,m,l,ref){uv=uv||[[0,0],[1,0],[1,1],[0,1]];this.tri(a,b,c,uv[0],uv[1],uv[2],m,l,ref);this.tri(a,c,e,uv[0],uv[2],uv[3],m,l,ref)},
 box(f,x0,x1,y0,y1,z0,z1,m,l,front){const p=(x,y,z)=>at(f,x,y,z),c=p((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),X=x1-x0,Y=y1-y0,Z=z1-z0,w=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
  this.quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y1,z0),p(x0,y1,z0),front?front.uv:w(X,Y),front?front.m:m,front?1:l,c);
  this.quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),w(X,Y),m,l,c);
  this.quad(p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),w(Z,Y),m,l,c);
  this.quad(p(x1,y0,z0),p(x1,y0,z1),p(x1,y1,z1),p(x1,y1,z0),w(Z,Y),m,l,c);
  this.quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y1,z1),p(x0,y1,z1),w(X,Z),m===4?4:0,l,c);
  this.quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),w(X,Z),m===4?4:0,l*.5,c)},
 loft(secs,m,l,capm){const n=secs[0].p.length,ct=s=>{let a=[0,0,0];for(const q of s.p)a=add(a,[q[0],q[1],s.z],1/n);return a};
  for(let i=0;i+1<secs.length;i++){const A=secs[i],B=secs[i+1],ref=mix(ct(A),ct(B),.5);for(let j=0;j<n;j++){const k=(j+1)%n,v=(s,j)=>[...s.p[j],s.z];
   this.quad(v(A,j),v(A,k),v(B,k),v(B,j),[[j,A.z],[j+1,A.z],[j+1,B.z],[j,B.z]],m,Array.isArray(l)?l[j]:l,ref)}}
  for(const[s,o,cm]of[[secs[0],secs[1],m],[secs.at(-1),secs.at(-2),capm??m]]){const c=ct(s);for(let j=0;j<n;j++)this.tri(c,[...s.p[j],s.z],[...s.p[(j+1)%n],s.z],[0,0],[0,0],[0,0],cm,cm===4?1:(Array.isArray(l)?l[2]:l)*.5,ct(o))}},
 plate(pts,h,m,l,map){const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]),r=map(...c,0);
  for(const s of[-h,h])for(let i=1;i+1<pts.length;i++)this.tri(map(...pts[0],s),map(...pts[i],s),map(...pts[i+1],s),[0,0],[0,0],[0,0],m,l,r);
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];this.quad(map(...p,-h),map(...q,-h),map(...q,h),map(...p,h),null,m,l*.8,r)})}}}
const hex=(cx,cy,w,t,b)=>[[cx-w,cy],[cx-w*.5,cy+t],[cx+w*.5,cy+t],[cx+w,cy],[cx+w*.6,cy-b],[cx-w*.6,cy-b]];

// ---------- naves (z = frente) ----------
function shipMesh(v){const m=mesh(),nose=[3.6,4.3,3.7,2.9][v],A=[.95,.85,.6,.5][v],B=[.22,.9,.3,.95][v],w=[1,.86,.95,1.3][v],q=v===1||v===3;
 m.next();m.loft([{z:nose,p:hex(0,-.05,.06*w,.03,.03)},{z:2.3,p:hex(0,0,.36*w,.2,.12)},{z:.7,p:hex(0,.03,.6*w,.42,.2)},{z:-1,p:hex(0,.05,.66*w,.5,.22)},{z:-2.3,p:hex(0,.05,.5*w,.36,.16)}],9,[A,A,B,A,A*.5,.3],4);
 m.next();m.loft([{z:1.75,p:hex(0,.24,.05,.03,.02)},{z:.9,p:hex(0,.4,.26*w,.24,.05)},{z:-.1,p:hex(0,.48,.27*w,.24,.05)},{z:-1.2,p:hex(0,.5,.1,.04,.02)}],0,.05);
 for(const s of[-1,1]){
  m.next();m.plate(v===3?[[.35,1.2],[1.3,1.5],[2.5,-.4],[2.5,-1.8],[.45,-1.9]]:[[.35,1.9],[1.35,1.0],[2.35,-1.5],[2.35,-2.35],[.45,-1.9]],.06,0,B,(x,z,h)=>[s*x,.02+h-(x-.4)*.07,z]);
  m.next();const f=[2.9,1.7,2.2,1.9][v];m.loft([{z:f,p:hex(s*1.32,-.02,.1,.06,.05)},{z:f-.9,p:hex(s*1.32,0,.3,.24,.16)},{z:-1.2,p:hex(s*1.32,.02,.4,.34,.2)},{z:-2.6,p:hex(s*1.32,.04,.32,.28,.17)}],9,[A,A,A,A,A*.5,.3],4);
  m.next();m.plate(q?[[-1.1,.2],[-2.3,.95],[-3.1,.95],[-2.6,.2]]:[[-.7,.2],[-2.2,1.25],[-3.0,1.25],[-2.5,.2]],.05,0,B,(z,y,h)=>[s*(1.45+(y-.2)*.35)+h,y,z])}
 m.next();if(q)m.plate([[-1.7,-2.5],[1.7,-2.5],[1.7,-3.05],[-1.7,-3.05]],.05,0,B,(x,z,h)=>[x,.9+h,z]);
 return m.d}
function flameMesh(){const m=mesh();for(const[x,y,r,l]of[[-1.32,.08,.21,1.5],[1.32,.08,.21,1.5],[0,.15,.2,.7]]){const p=i=>[x+Math.cos(i*1.047)*r,y+Math.sin(i*1.047)*r*.8,-2.45];for(let i=0;i<6;i++)m.tri(p(i),p(i+1),[x,y,-2.6-l],[0,0],[0,0],[0,1],4,1)}return m.d}
function missileMesh(){const m=mesh();m.next();m.loft([{z:1.3,p:hex(0,0,.03,.03,.03)},{z:.8,p:hex(0,0,.17,.16,.16)},{z:-.9,p:hex(0,0,.17,.16,.16)}],0,.95,4);for(const s of[-1,1])m.plate([[.1,-.2],[.5,-.9],[.1,-.9]],.03,0,.5,(x,z,h)=>[s*x,h,z]);
 for(let i=0;i<6;i++){const p=i=>[Math.cos(i*1.047)*.15,Math.sin(i*1.047)*.15,-.9];m.tri(p(i),p(i+1),[0,0,-3],[0,0],[0,0],[0,1],4,1)}return m.d}
function mineMesh(){const m=mesh();m.next();m.loft([{z:.75,p:hex(0,0,.1,.1,.1)},{z:.4,p:hex(0,0,.6,.55,.55)},{z:-.4,p:hex(0,0,.6,.55,.55)},{z:-.75,p:hex(0,0,.1,.1,.1)}],0,.7,0);const f={P:[0,0,0],R:[1,0,0],U:[0,1,0],T:[0,0,1]};m.box(f,-1.1,1.1,-.09,.09,-.09,.09,4,1);m.box(f,-.09,.09,-.9,.9,-.09,.09,4,1);return m.d}
function bubbleMesh(){const m=mesh();m.next();const s=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI,r=Math.max(.02,Math.sin(a)),p=[];for(let j=0;j<12;j++)p.push([Math.cos(j*.5236)*r*2.9,Math.sin(j*.5236)*r*1.5+.2]);s.push({z:Math.cos(a)*4.1,p})}m.loft(s,15,1);return m.d}

// ---------- mundo ----------
const BR=['VANTA','ORBE 9','KAIROS','GRAU ZERO','HELIX','LARGADA','>>>>>>','NULO-G'];
function worldMesh(){const m=mesh(),S=TR.step,N=TR.N,F=[],amb=TR.def.amb,GR=TR.ground;seed=7+amb*991;
 for(let i=0;i<=N;i++){const j=i%N;F.push({P:TR.P[j],T:TR.T[j],U:TR.U[j],R:TR.R[j]})}
 const slot=k=>{const y=k/8,e=.004;return[[0,y+1/8-e],[1,y+1/8-e],[1,y+e],[0,y+e]]},nearTun=(i,a=26,b=12)=>TR.tun.some(t=>i>t[0]-a&&i<t[1]+b);
 for(let i=0;i<N;i++){const a=F[i],b=F[i+1],v=i*S,w=v+S;
  m.quad(at(a,-HW,0),at(a,HW,0),at(b,HW,0),at(b,-HW,0),[[-HW,v],[HW,v],[HW,w],[-HW,w]],1,1,at(a,0,-5));
  for(const s of[-1,1]){
   m.quad(at(a,s*HW,0),at(b,s*HW,0),at(b,s*9.1,1.7),at(a,s*9.1,1.7),[[v,0],[w,0],[w,1],[v,1]],2,1,at(a,s*30,0));
   m.quad(at(a,s*9.1,1.7),at(b,s*9.1,1.7),at(b,s*9.9,1.7),at(a,s*9.9,1.7),[[v,0],[w,0],[w,1],[v,1]],10,1,at(a,0,-9));
   m.quad(at(a,s*9.9,1.7),at(b,s*9.9,1.7),at(b,s*10.2,-1.2),at(a,s*10.2,-1.2),null,0,.5,at(a,0,0))}
  m.quad(at(a,-10.2,-1.2),at(a,10.2,-1.2),at(b,10.2,-1.2),at(b,-10.2,-1.2),null,0,.3,at(a,0,0));
  if(TR.inTun(i)){const h=[[-9.9,1.7],[-10.5,6],[-6.5,9.4],[6.5,9.4],[10.5,6],[9.9,1.7]];for(let k=0;k<5;k++){const p=h[k],q=h[k+1];m.quad(at(a,...p),at(a,...q),at(b,...q),at(b,...p),[[k,v],[k+1,v],[k+1,w],[k,w]],8,1,at(a,(p[0]+q[0])*2,(p[1]+q[1])*2))}}}
 for(const t of TR.tun)for(const i of t){const f=F[i%N];m.next();m.box(f,-17,-9.9,-3,13,-1.5,1.5,0,.6);m.box(f,9.9,17,-3,13,-1.5,1.5,0,.6);m.next();m.box(f,-17,17,9.4,14,-2,2,0,.8,{m:5,uv:slot(3)})}
 // largada
 {const f=F[0];for(const s of[-1,1]){m.next();const x=s*12;m.box(f,x-1.3,x+1.3,-3,13,-1.2,1.2,0,.85);m.box(f,x-.3,x+.3,2,11,-1.35,-1.2,4,1)}m.next();m.box(f,-14,14,9.6,14.2,-1.4,1.4,0,.8,{m:5,uv:slot(5)});m.box(f,-10.4,10.4,8.9,9.5,-.6,.6,4,1);
  m.quad(at(f,-HW,.05,-2),at(f,HW,.05,-2),at(f,HW,.05,2),at(f,-HW,.05,2),[[0,0],[16,0],[16,4],[0,4]],14,1,at(f,0,-5))}
 for(let i=48,k=0;i<N-20;i+=62,k++){if(nearTun(i))continue;const f=F[i];
  for(const s of[-1,1]){m.next();const x=s*11.6;m.box(f,x-.9,x+.9,-3,11,-.9,.9,0,.7);m.box(f,x-.25,x+.25,2,9,-1.05,-.9,4,1)}
  m.next();m.box(f,-13.4,13.4,8.6,12.2,-1.1,1.1,0,.75,{m:5,uv:slot([0,1,2,4,7][k%5])});m.box(f,-10.4,10.4,8,8.5,-.6,.6,4,1)}
 for(let i=15,k=0;i<N-9;i+=21,k++){if(nearTun(i,9,9)||(i-48)%62>-10&&(i-48)%62<10||(i-48)%62>52)continue;const f=F[i],s=k%2?1:-1;m.next();
  if(k%3){const x=s*13.2;m.box(f,x-.18,x+.18,-1,5.2,-.18,.18,0,.8);m.box(f,x-3.4,x+3.4,4,6.6,-.25,.25,0,.5,{m:5,uv:slot([0,1,2,4,6,7][(k*5)%6])})}
  else for(const q of[-1,1]){m.box(f,q*11-.3,q*11+.3,1.7,6,-.3,.3,0,.6);m.box(f,q*11-.45,q*11+.45,5.4,6.6,-.45,.45,4,1)}}
 const strip=(s0,s1,x,q,mt,uv)=>{const a=frame(s0),b=frame(s1),g=.06;m.quad(at(a,x-q,g),at(a,x+q,g),at(b,x+q,g),at(b,x-q,g),uv,mt,1,at(a,0,-5))};
 for(const p of TR.pads){m.next();strip(p.s-2.8,p.s+2.8,p.x,1.8,p.w?12:6,[[-1,0],[1,0],[1,2.4],[-1,2.4]])}
 m.next();for(let s=TR.rec[0];s<TR.rec[1];s+=3)strip(s,Math.min(s+3,TR.rec[1]),5,2.1,13,[[-1,s/3],[1,s/3],[1,s/3+1],[-1,s/3+1]]);
 for(let i=5;i<N;i+=16){const p=TR.P[i];let bad=false;for(let j=0;j<N;j+=2){const d=Math.min(wrap(i-j,N),wrap(j-i,N));if(d>14&&Math.hypot(TR.P[j][0]-p[0],TR.P[j][2]-p[2])<16&&TR.P[j][1]<p[1]){bad=true;break}}
  m.next();if(!bad){const f={P:[p[0],0,p[2]],R:norm([TR.R[i][0],0,TR.R[i][2]]),U:[0,1,0],T:norm([TR.T[i][0],0,TR.T[i][2]])};m.box(f,-2.2,2.2,GR,p[1]-3.5,-1.5,1.5,0,.5)}m.box(F[i],-7,7,-4.6,-1.3,-1.2,1.2,0,.5)}
 let bb=[1e9,1e9,-1e9,-1e9];for(const p of TR.P)bb=[Math.min(bb[0],p[0]),Math.min(bb[1],p[2]),Math.max(bb[2],p[0]),Math.max(bb[3],p[2])];
 let n=0;const lim=amb===1?190:270;for(let t=0;t<9000&&n<lim;t++){const x=bb[0]-190+rnd()*(bb[2]-bb[0]+380),z=bb[1]-190+rnd()*(bb[3]-bb[1]+380);let dm=1e9,ny=0;for(let i=0;i<N;i+=3){const d=Math.hypot(TR.P[i][0]-x,TR.P[i][2]-z);if(d<dm){dm=d;ny=TR.P[i][1]}}
  const w=9+rnd()*13,d=9+rnd()*13;if(dm<18+Math.hypot(w,d)*(amb===1?1.5:1)||dm>200)continue;n++;
  const tall=rnd(),top=ny+(tall>.72?55+rnd()*70:5+rnd()*42),l=.45+rnd()*.5,yaw=(rnd()*4|0)*.785,f={P:[x,0,z],R:[Math.cos(yaw),0,Math.sin(yaw)],U:[0,1,0],T:[-Math.sin(yaw),0,Math.cos(yaw)]};m.next();const kind=n%4;
  if(amb===1){// rochas facetadas
   const tp=ny+(tall>.75?40+rnd()*45:-8+rnd()*34),K=7,lv=[[GR,1.45],[GR+(tp-GR)*.55,1.05+rnd()*.2],[GR+(tp-GR)*.85,.8],[tp,.35+rnd()*.3]],ring=lv.map(([y,r])=>{const o=[];for(let i=0;i<K;i++){const a=i/K*6.283+yaw,rr=r*(w+d)*.5*(.78+rnd()*.4);o.push([x+Math.cos(a)*rr,y+(rnd()-.5)*5,z+Math.sin(a)*rr])}return o});
   for(let q=0;q<3;q++)for(let i=0;i<K;i++){const j=(i+1)%K,A=ring[q],B=ring[q+1],c=[x,(lv[q][0]+lv[q+1][0])/2,z];m.quad(A[i],A[j],B[j],B[i],[[i,A[i][1]],[i+1,A[j][1]],[i+1,B[j][1]],[i,B[i][1]]],16,l,c)}
   const R3=ring[3];for(let i=1;i+1<K;i++)m.tri(R3[0],R3[i],R3[i+1],[0,0],[0,0],[0,0],0,l,[x,GR,z]);continue}
  if(kind===0){m.box(f,-w,w,GR,top*.6-8,-d,d,3,l);m.next();m.box(f,-w*.7,w*.7,top*.6-8,top,-d*.7,d*.7,3,l);m.next();m.box(f,-w*.3,w*.3,top,top+7,-d*.3,d*.3,0,l);m.box(f,-.35,.35,top+7,top+26,-.35,.35,0,.9)}
  else if(kind===1){m.box(f,-w,w*.1,GR,top,-d,d,3,l);m.next();m.box(f,w*.1,w,GR,top-14,-d*.8,d*.8,3,l*.7);m.box(f,-w*.6,-w*.5,top,top+15,-.4,.4,0,.9)}
  else if(kind===2){const b=[[-w,-d],[w,-d],[w,d],[-w,d]],h=[top,top,top+18,top+18],c=at(f,0,0,0);b.forEach((p,i)=>{const j=(i+1)%4,q=b[j],L=Math.hypot(p[0]-q[0],p[1]-q[1]);m.quad(at(f,p[0],GR,p[1]),at(f,q[0],GR,q[1]),at(f,q[0],h[j],q[1]),at(f,p[0],h[i],p[1]),[[0,0],[L,0],[L,h[j]-GR],[0,h[i]-GR]],3,l,add(c,[0,(top+GR)/2,0]))});m.quad(...b.map((p,i)=>at(f,p[0],h[i],p[1])),null,0,l,c)}
  else{const o=[];for(let i=0;i<8;i++)o.push([Math.cos(i*.785+.39)*w,Math.sin(i*.785+.39)*w]);const c=[x,(top+GR)/2,z];o.forEach((p,i)=>{const q=o[(i+1)%8],L=w*.765;m.quad(at(f,p[0],GR,p[1]),at(f,q[0],GR,q[1]),at(f,q[0],top,q[1]),at(f,p[0],top,p[1]),[[i*L,0],[i*L+L,0],[i*L+L,top-GR],[i*L,top-GR]],3,l,c);m.tri(at(f,p[0],top,p[1]),at(f,q[0],top,q[1]),at(f,0,top+5,0),[0,0],[0,0],[0,0],0,l,c)});m.box(f,-.4,.4,top+4,top+22,-.4,.4,0,.9)}}
 const g=2200;m.next();m.quad([-g,GR,-g],[g,GR,-g],[g,GR,g],[-g,GR,g],[[-g,-g],[g,-g],[g,g],[-g,g]],7,1,[0,-999,0]);
 return new Float32Array(m.d)}
