// Efeitos do visual SNES, na ordem em que entram na imagem. Os shaders da cena ficam em snes.js e a sequência de passadas em render.js.
const SW=640,SH=430,U=2; // U: o HUD é desenhado em 320x215 unidades de 2 pixels

// ---------- 1. ruído procedural ----------
// Texturas geradas por código, sem costura. Camadas: 0 asfalto, 1 concreto em placas, 2 rocha, 3 casco.
// Canais: RG = relevo (normal), B = ruído fino, A = ruído largo.
const TXN=256;
function ruidoP(seed){const r=new Float32Array(4096);let s=seed;for(let i=0;i<4096;i++){s=(s*1664525+1013904223)>>>0;r[i]=s/4294967296}
 const v=(x,y,p)=>r[(((y%p+p)%p)*61+((x%p+p)%p)*7+p*13)&4095];
 return(x,y,p)=>{x*=p;y*=p;const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=v(i,j,p),b=v(i+1,j,p),c=v(i,j+1,p),d=v(i+1,j+1,p);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}}
function texturas(){const N=TXN,out=new Uint8Array(N*N*4*4),n=ruidoP(977),fbm=(x,y,p,o)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n(x,y,p);t+=a;a*=.5;p*=2}return s/t},lin=(d,w)=>Math.max(0,1-Math.abs(d)/w);
 // placas irregulares: devolve [distância à junta em texels, sorteio da placa]
 const placa=(X,Y,l)=>{let b=1e9,k=0;for(const[x,y,w,h,q]of l)if(X>=x&&X<x+w&&Y>=y&&Y<y+h){b=Math.min(X-x,x+w-1-X,Y-y,y+h-1-Y);k=q}return[b,k]};
 const CON=[[0,0,128,128,.2],[128,0,128,128,.7],[0,128,128,128,.55],[128,128,128,128,.35]],CAS=[[0,0,96,72,.3],[96,0,160,72,.7],[0,72,160,104,.55],[160,72,96,56,.15],[160,128,96,48,.85],[0,176,64,80,.65],[64,176,112,80,.25],[176,176,80,80,.5]];
 for(let c=0;c<4;c++){const H=new Float32Array(N*N),B=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,k=j*N+i,g=fbm(x,y,8,4);let h,b;
   if(c===0){const f=n(x,y,96)*.5+n(x,y,48)*.5,ra=Math.abs(fbm(x,y,4,4)-.5),tr=lin(ra,.008)*(n(x,y,3)>.62?1:0);h=f*.45+g*.35-tr*.6;b=f*.6+g*.4-tr*.35}
   else if(c===1){const[d,q]=placa(i,j,CON),pf=Math.hypot((i&127)-64,(j&127)-64),f=n(x,y,64),fu=lin(Math.max(Math.abs(Math.abs((i&127)-64)-46),Math.abs(Math.abs((j&127)-64)-46)),4);h=Math.min(1,d/4)*.8+f*.12+g*.35-fu*.5;b=.5+(q-.5)*.35+(g-.5)*.7+(f-.5)*.25-(d<2?.3:0)}
   else if(c===2){let r=0,a=.5,p=4;for(let o=0;o<5;o++){r+=a*(1-Math.abs(n(x,y,p)*2-1));a*=.5;p*=2}h=r*1.6;b=r*.75+g*.25}
   else{const[d,q]=placa(i,j,CAS),re=(d>5&&d<9&&((i%16)<3&&(j%16)<3))?1:0;h=Math.min(1,d/3)*.7+re*.5+g*.10;b=.5+(q-.5)*.55+(g-.5)*.35-(d<2?.35:0)}
   H[k]=h;B[k]=b}
  const e=[2.2,3,7,2.6][c];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,h=(a,b)=>H[((j+b+N)%N)*N+(i+a+N)%N],dx=(h(-1,0)-h(1,0))*e,dy=(h(0,-1)-h(0,1))*e,l=Math.hypot(dx,dy,1),o=(c*N*N+k)*4;out[o]=127.5+127.5*dx/l;out[o+1]=127.5+127.5*dy/l;out[o+2]=clamp(B[k],0,1)*255;out[o+3]=clamp((fbm(i/N,j/N,3,3)-.5)*1.7+.5,0,1)*255}}
 return out}
// escolhe camada e coordenada de cada material e lê a textura uma única vez
const TEXTURA=`uniform highp sampler2DArray relevo;in vec3 op,on;
vec4 mat(int m,vec2 u,out vec2 q,out float forca){vec3 p=TM>0?op:wp,a=abs(TM>0?on:vn);vec2 d=a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;float c=1.,e=.25;forca=1.;
 if(m==1){d=u;c=0.;e=.22;}else if(m==2){d=vec2(u.x,u.y*2.);e=.25;}else if(m==16){c=2.;e=.055;}else if(m==7){c=2.;e=.012;}else if(m==3){e=.11;}else if(m==8){d=vec2(u.x*4.,u.y);e=.167;}
 if(TM>0){c=3.;e=.21;}q=d*e;return texture(relevo,vec3(q,c));}
`;
// ---------- 2. normal mapping ----------
// base tangente tirada das derivadas da posição e da coordenada de textura
const RELEVO=`mat3 base(vec3 n,vec3 p,vec2 q){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(q),d=dFdy(q);vec3 x=cross(b,n),y=cross(n,a),t=x*c.x+y*d.x,s=x*c.y+y*d.y;float k=inversesqrt(max(max(dot(t,t),dot(s,s)),1e-20));return mat3(t*k,s*k,n);}
`;
// ---------- 3 e 4. passada de luz (640x430): R = oclusão ambiente, G = sombra, BA = profundidade para o filtro ----------
const LUZ_S=(K,SOMBRA,leve)=>(HEAD+`uniform sampler2D gd,g1;uniform vec3 cam,cR,cU,cF;uniform vec2 tf;uniform vec4 nv[8];out vec4 o;
const ivec2 L=ivec2(${SW*K-1},${SH*K-1});const vec2 S=vec2(${SW},${SH});
float zd(vec2 p){float d=texelFetch(gd,clamp(ivec2(p)*${K},ivec2(0),L),0).r;return d>=.999999?1e5:700./(1400.-d*1399.5);}
vec3 vis(vec2 p,float z){return vec3(((p+.5)/S*2.-1.)*tf*z,z);}
float bay4(ivec2 p){int x=p.x&3,y=p.y&3,v=0;for(int i=0;i<2;i++){int a=x>>i&1,b=y>>i&1;v|=(((a^b)<<1)|b)<<(2*(1-i));}return(float(v)+.5)/16.;}
${SOMBRA}
void main(){vec2 p=floor(gl_FragCoord.xy);float z=zd(p);if(z>9e4){o=vec4(1);return;}
 vec4 g=texelFetch(g1,ivec2(p)*${K},0);vec3 n=normalize(g.xyz*2.-1.),v=vis(p,z),nw=n;bool nave=g.a>.9;n=vec3(dot(n,cR),dot(n,cU),dot(n,cF));
 vec3 w=cam+cR*v.x+cU*v.y+cF*v.z;float ro=bay4(ivec2(p)),ao=1.;
 if(z<220.){float s=0.;// espiral em dois alcances: juntas finas (1,2 m) e encontro de paredes (4,5 m)
  for(int i=0;i<NA*2;i++){float al=i<NA?1.2:4.5,t=(float(i%NA)+ro)/float(NA),a=(float(i)+ro)*2.399,r=max(al*t*S.y*.5/(tf.y*z),1.5);if(r>90.)r=90.*t;vec2 q=floor(p+vec2(cos(a),sin(a))*r+.5);if(any(lessThan(q,vec2(0)))||any(greaterThanEqual(q,S)))continue;
   vec3 d=vis(q,zd(q))-v;float l=dot(d,d);s+=max(dot(d,n)-.03-.004*z,0.)/(l/al+.08*al)*max(0.,1.-l/(al*al*2.5));}
  ao=1.-clamp(s*1.2/float(NA),0.,.75)*(1.-smoothstep(120.,220.,z));}
 // naves flutuando sobre a pista: oclusão analítica de esfera achatada
 if(!nave)for(int i=0;i<8;i++){if(nv[i].w<=0.)continue;vec3 d=nv[i].xyz-w;float l=length(d);if(l<9.)ao*=1.-.62*clamp(max(dot(nw,d)/l,0.)*nv[i].w*nv[i].w/(l*l),0.,1.);}
 float sb=1.;${SOMBRA?'sb=sombra(w,nw,ro,nave);':''}
 float e=clamp(z/300.,0.,.999)*255.;o=vec4(ao,sb,floor(e)/255.,fract(e));}`).replace(/\bNA\b/g,leve?2:6).replace(/\bNB\b/g,leve?4:8).replace(/\bNP\b/g,leve?5:14);
// filtro 4x4 que respeita as bordas e apaga o padrão da amostragem
const SUAVE_S=HEAD+`uniform sampler2D lz;out vec4 o;float e(vec4 a){return a.b*300.+a.a*300./255.;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(lz,p,0);if(c.b>=1.&&c.a>=1.){o=c;return;}float z=e(c),k=0.;vec2 s=vec2(0);for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){vec4 a=texelFetch(lz,clamp(p+ivec2(i,j),ivec2(0),ivec2(${SW-1},${SH-1})),0);float w=max(0.,1.-abs(e(a)-z)/(.25+z*.05))+1e-4;s+=a.rg*w;k+=w;}o=vec4(s/k,c.ba);}`;
// ---------- 4. sombra direcional suave ----------
// mapa de sombra visto da luz, com penumbra que abre conforme a distância até quem faz a sombra
const LUZDIR=[[-.55,.62,.48],[-.7,.45,-.3],[.3,.8,.45]].map(v=>norm(v)),SR=105,SP=900; // SR: meia largura coberta, em metros; SP: profundidade
const FSD=`#version 300 es
precision highp float;in vec2 vuv;flat in vec3 vm;void main(){int m=int(vm.x+.5);if(m==8||m==4||m==11||m==18||m==15)discard;}`;
const SOMBRA=`uniform highp sampler2DShadow sm;uniform highp sampler2D sd;uniform mat4 LM;uniform float ab;
float sombra(vec3 w,vec3 n,float ro,bool nave){float nl=dot(n,vec3(LM[0].z,LM[1].z,LM[2].z)*-${(SP/2).toFixed(1)});if(!nave&&nl<.03)return 1.;
 vec3 q=(LM*vec4(w+n*(nave?.16:.10+.25*(1.-nl)),1.)).xyz*.5+.5;vec2 b=abs(q.xy-.5)*2.;float bo=max(b.x,b.y);if(bo>=1.||q.z>=1.)return 1.;
 float px=1./float(textureSize(sd,0).x),bl=0.,k=0.;q.z-=.00012;
 for(int i=0;i<NB;i++){float a=(float(i)+ro)*2.399,r=sqrt((float(i)+.5)/float(NB))*.9/${(SR*2).toFixed(1)}*ab*2.;float d=textureLod(sd,q.xy+vec2(cos(a),sin(a))*r,0.).r;if(d<q.z){bl+=q.z-d;k++;}}
 if(k<.5)return 1.;float r=clamp(bl/k*${SP.toFixed(1)}*.045*ab,.10,1.8*ab)/${(SR*2).toFixed(1)}+px*.7,s=0.;
 for(int i=0;i<NP;i++){float a=(float(i)+ro)*2.399,t=sqrt((float(i)+.5)/float(NP))*r;s+=textureLod(sm,vec3(q.xy+vec2(cos(a),sin(a))*t,q.z),0.);}
 return mix(s/float(NP),1.,smoothstep(.82,1.,bo));}`;
// ---------- 5. clear coat ----------
// verniz sobre a pintura das naves: camada lisa, sem o relevo do casco, com Fresnel, céu da pista refletido e brilho estreito da luz
const VERNIZ=`vec3 ambiente(vec3 r){float e=r.y+.10*no(r.xz*5.+wp.xz*.045);vec3 a=A==0?hx(0xffe8a8):A==1?hx(0xd890b8):hx(0xa8f0e0),b=A==0?hx(0xf08868):A==1?hx(0x7858a8):hx(0x50a0a8),c=A==0?hx(0x7858a0):A==1?hx(0x38307c):hx(0x285878),d=A==0?hx(0x382848):A==1?hx(0x241c40):hx(0x102030);
 return e<-.06?d:e<.10?a:e<.26?b:c;}
vec3 verniz(vec3 C,vec3 n,vec3 t,out float br){vec3 v=normalize(cam-wp),h=normalize(key+v);n=normalize(n+t);float nv=max(dot(n,v),0.),nh=max(dot(n,h),0.),f=.04+.96*pow(1.-nv,4.);vec3 r=reflect(-v,n);
 // soma o reflexo em vez de misturar: a pintura continua saturada por baixo do verniz
 br=smoothstep(.45,.6,pow(nh,130.));f=floor(clamp(f,0.,.75)*7.+.45)/7.;float largo=floor(pow(nh,16.)*3.+.4)/3.;
 return mix(min(C*(1.-f*.45)+ambiente(r)*f*.75+C*largo*.45+largo*.05,vec3(1)),vec3(1.,1.,.96),br);}
`;
// ---------- 6. reflexo planar ----------
// a cena é desenhada de novo, espelhada no plano da pista sob a nave; o asfalto lê essa imagem na mesma posição da tela
const espelho=(P,N)=>{const d=dot(P,N);return{ponto:p=>add(p,N,-2*(dot(p,N)-d)),dir:v=>add(v,N,-2*dot(v,N)),
 mat:new Float32Array([1-2*N[0]*N[0],-2*N[0]*N[1],-2*N[0]*N[2],0,-2*N[1]*N[0],1-2*N[1]*N[1],-2*N[1]*N[2],0,-2*N[2]*N[0],-2*N[2]*N[1],1-2*N[2]*N[2],0,2*d*N[0],2*d*N[1],2*d*N[2],1])}};
const mul4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const REFLEXO=`uniform sampler2D rfl;uniform int RP;uniform vec3 pP,pN;uniform vec2 RR;
vec3 reflexo(vec3 C,vec3 n,vec2 rel,float poca,float tinta,out float br){float h=dot(wp-pP,pN),dist=length(wp-cam),nv=max(dot(normalize(cam-wp),n),0.);
 // fora do plano (curvas inclinadas e subidas) o espelho perde validade e some aos poucos
 float ok=exp(-abs(h)*.55)*smoothstep(.90,.985,dot(n,pN))*(1.-smoothstep(90.,170.,dist)),lisa=A==2?mix(.45,1.,poca):mix(.55,.9,poca);
 float k=ok*(.10+(A==2?1.05:.62)*pow(1.-nv,2.5))*lisa*(1.-.55*tinta);vec2 s=gl_FragCoord.xy/RR+rel*vec2(.020,.045)*(1.2-poca);float e=(1.15-poca)*.012;
 vec4 r=texture(rfl,s)*.4+texture(rfl,s+vec2(0.,e))*.3+texture(rfl,s-vec2(0.,e))*.3;br=k*r.a;return mix(C,r.rgb+C*.25,k);}
`;
// ---------- 7. bloom dos emissivos ----------
// só o que emite luz vaza: chamas, anéis, placas, janelas acesas, impulsos, explosões, brilho do verniz e o sol
const BRILHO_S=K=>HEAD+`uniform sampler2D src,g0,gd;out vec4 o;const ivec2 L=ivec2(${SW*K-1},${SH*K-1});
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*${2*K};vec3 s=vec3(0);for(int j=0;j<${2*K};j+=${K})for(int i=0;i<${2*K};i+=${K}){ivec2 q=min(p+ivec2(i,j)+${K-1}*((i+j)/${K}&1),L);vec3 c=texelFetch(src,q,0).rgb;float e;
 if(texelFetch(gd,q,0).r>=.999999)e=smoothstep(.80,.97,dot(c,vec3(.3,.6,.1)))*.5;else e=smoothstep(.10,.38,texelFetch(g0,q,0).a);s+=c*c*e;}o=vec4(s/4.,1);}`;
const BORRA_S=HEAD+`uniform sampler2D src;uniform vec2 d,RB;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/RB;vec3 c=texture(src,u).rgb*.2270;
 c+=(texture(src,u+d*1.3846).rgb+texture(src,u-d*1.3846).rgb)*.3162;c+=(texture(src,u+d*3.2308).rgb+texture(src,u-d*3.2308).rgb)*.0703;o=vec4(c,1);}`;
