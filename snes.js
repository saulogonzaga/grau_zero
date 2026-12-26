// Visual SNES: cena colorida renderizada em SK vezes 640x430 e reduzida com paleta fixa por pista,
// contorno nos sprites e HUD próprio. Usa HEAD, VS e QV de render.js.
const FS_S=HEAD+`in vec3 vn,wp;in vec2 vuv;flat in vec3 vm;uniform vec3 cam,key;uniform sampler2D atlas;uniform float ID;uniform int TM;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
${TEXTURA}${RELEVO}float bar(float x,float w){float f=fwidth(x),d=abs(fract(x)-.5);return mix(clamp((w*.5-d)/max(f,1e-4)+.5,0.,1.),w,smoothstep(.35,.9,f));}
float st(float e,float x){return clamp((x-e)/max(fwidth(x),1e-4)+.5,0.,1.);}
vec3 hx(int h){return vec3(h>>16&255,h>>8&255,h&255)/255.;}
vec3 rp(int a,int b,int c,int d,int e,float L){float i=floor(clamp(L,0.,.999)*5.);return hx(i<1.?a:i<2.?b:i<3.?c:i<4.?d:e);}
${VERNIZ}${REFLEXO}vec3 team(int t,bool ac,float L){
 if(t==1)return ac?rp(0x3a0a22,0x7c1234,0xbe2238,0xf0503c,0xffa468,L):rp(0x2c3158,0x5a669c,0x94a4d0,0xccd8f0,0xffffff,L);
 if(t==2)return ac?rp(0x10183c,0x1c3068,0x2c509c,0x4c80d0,0x8cc0f8,L):rp(0x5c2008,0xa04808,0xe08010,0xf8b828,0xfff080,L);
 if(t==3)return ac?rp(0x383850,0x686c88,0xa0a8c0,0xd8e0e8,0xffffff,L):rp(0x043430,0x086050,0x109070,0x38c890,0xa0f8c0,L);
 return ac?rp(0x402808,0x805818,0xc09030,0xf0c858,0xfff8b0,L):rp(0x38082c,0x701040,0xb01c48,0xe84858,0xff9890,L);}
void main(){
 vec3 n=normalize(vn);int m=int(vm.x+.5);if(m==11)discard;if(RP==1&&(m==1||m==7||m==6||m==12||m==13||m==14||dot(wp-pP,pN)<.03))discard;float dist=length(wp-cam),b=vm.y,em=0.;vec2 u=vuv,tq;vec3 C;float tf;vec4 tx=mat(m,u,tq,tf);
 mat3 tb=base(n,wp,tq);vec2 rx=(tx.rg*2.-1.)*(m==1?.55:m==2?.85:m==3?.6:m==16?.9:TM>0?(b<.1?0.:.38):.8);vec3 nb=normalize(tb*vec3(rx,1.)),lz=TM>0?key:normalize(A==0?vec3(-.55,.62,.48):A==1?vec3(-.7,.45,-.3):vec3(.3,.8,.45));
 mat3 tu=base(n,wp,vuv);vec3 dc=tu[0]+n*1e-4;
 float df=max(dot(nb,lz),0.),L=.12+.88*df,rl=df-max(dot(n,lz),0.);float k=floor(vm.z*255.+.5);
 if(TM>0&&(m==0||m==9)){float p=m==9?bar(u.y/1.3,.07):0.;if(b<.1)C=rp(0x081028,0x103868,0x2078a8,0x58c8e8,0xe0ffff,L*1.1);else C=team(TM,b<.45||m==9&&b<.6&&false,L*1.02-p*.35);if(m==9&&b<.55&&b>.4)C=team(TM,false,L*.7);if(m==9&&b<.35&&b>.25)C=team(TM,false,.1);}
 else if(m==1){float a=abs(u.x),seam=bar(u.y/6.,.06),band=bar(u.y/24.,.5);vec3 A0=hx(A==0?0x484c74:A==1?0x4c4468:0x283850),A1=hx(A==0?0x585e88:A==1?0x5e5478:0x324660),DK=hx(A==0?0x343658:A==1?0x342e50:0x1a2840);C=mix(A0,A1,step(.5,band));
  C=mix(C,DK,max(seam,1.-st(.06,abs(a-3.6))));C=mix(C,mix(DK,hx(0x3e4168),step(.5,band)),1.-st(2.2,a)*1.);C=mix(C,hx(0x282a48),seam*.8*(1.-st(2.2,a)));
  C=mix(C,hx(0xf8f8f8),(1.-st(.15,a))*bar(u.y/12.,.45));float e=st(6.6,a)*(1.-st(7.2,a));C=mix(C,mix(hx(0xf8d030),hx(0xd89018),step(.5,bar(u.y/12.,.5))),e);
  if(A==2){float w=no(wp.xz*vec2(.25))*pow(1.-max(dot(normalize(cam-wp),n),0.),3.);C=mix(C,hx(0x58a8b8),floor(w*5.)/5.*.7);}C=mix(C,mix(hx(A==0?0x9c1c34:A==1?0x1c4c9c:0x0c7078),hx(0xf0e8e0),step(.5,bar(u.y/4.,.5))),st(7.35,a));}
 else if(m==2){float s=bar((u.x+u.y*1.6)/4.,.5),z=step(.45,h1(vec2(floor(u.x/48.),3.)));C=rp(0x2c2c50,0x40446c,0x5c6490,0x8088b0,0xa8b0d0,.25+.6*u.y);C=mix(C,mix(hx(0x202040),hx(0xf8b020),step(.5,s)),z*st(.2,u.y)*(1.-st(.78,u.y)));C=mix(C,hx(0x202040),(1.-z)*bar(u.x/8.,.05));}
 else if(m==10){C=mix(hx(0xc8d8f0),hx(0x7890c0),bar(u.x/6.,.12));em=.5;}
 else if(m==3){float t=mod(k,3.),pal=mod(floor(k/3.),3.);vec2 c=t<.5?vec2(2.6,3.4):t<1.5?vec2(1.9,8.):vec2(7.,3.);vec2 q=u/c,id=floor(q);float w=bar(q.x,t>1.5?.86:.5)*bar(q.y,t>.5&&t<1.5?.8:.42),r=h1(id+k*7.3),nr=1.-smoothstep(.45,1.,max(fwidth(q.x),fwidth(q.y)));
  float l=L*.95-.10*bar(u.y/20.,.08);if(A==2)C=pal<.5?rp(0x081828,0x102c40,0x1c4858,0x306870,0x509090,l):pal<1.5?rp(0x101438,0x1c2454,0x303c78,0x4c5c98,0x7088b8,l):rp(0x201430,0x382048,0x583060,0x80487c,0xa86c98,l);else C=pal<.5?rp(0x241c48,0x3c2c64,0x5c4084,0x8458a0,0xb078b8,l):pal<1.5?rp(0x182448,0x243c68,0x34588c,0x4c7cac,0x78a8c8,l):rp(0x34183c,0x5c2850,0x8c3c60,0xb85c70,0xe08c88,l);
  vec3 win=r>.62?(r>.9?hx(0x80f0f8):r>.74?hx(0xf8d868):hx(0xf09840)):C*.55;C=mix(C,win,step(.5,w)*step(.3,nr));if(r>.62)em=.19*step(.5,w)*step(.3,nr);}
 else if(m==4){C=TM>0?mix(hx(0xb8f0ff),hx(0x30a0f8),st(.35,u.y)):hx(0xfff8d0);if(TM>1)C=mix(hx(0xfff8c0),hx(0xf87018),st(.35,u.y));em=1.;}
 else if(m==5){float t=st(.5,texture(atlas,u).r),row=floor(u.y*8.);vec3 f=mod(row,4.)<1.?hx(0xd02840):mod(row,4.)<2.?hx(0xf8c828):mod(row,4.)<3.?hx(0x1868c0):hx(0xf0f0e8);vec3 bg=mod(row,2.)<1.?f:hx(0x181c40),fg=mod(row,2.)<1.?hx(0xf8f8f8):f;bool inv=mod(row,2.)>.5;C=inv?mix(fg,bg,1.-t):mix(bg,fg,t);if(inv)C=mix(hx(0x181c40),f,t);em=.7;}
 else if(m==6){float y=u.y*1.25-abs(u.x)*.8-T*2.6,s=bar(y,.5),fr=max(st(.86,abs(u.x)),max(1.-st(.14,u.y),st(2.26,u.y)));C=mix(hx(0x0c3c90),hx(0x48e0f8),step(.5,s));C=mix(C,hx(0xe8ffff),fr);em=.5;}
 else if(m==12){vec2 q=abs(vec2(u.x,u.y/1.2-1.));float r=q.x+q.y,s=bar(r*2.-T*1.5,.5);C=mix(hx(0x781048),hx(0xf858a0),step(.5,s)*(1.-st(.8,r)));C=mix(C,hx(0xffd8f0),max(st(.86,q.x),st(.9,q.y)));em=.5;}
 else if(m==13){C=mix(hx(0x086038),hx(0x58f088),step(.5,bar(u.y,.5)));em=.5;}
 else if(m==14){vec2 q=floor(u);C=mix(hx(0x181830),hx(0xf8f8f8),mod(q.x+q.y,2.));}
 else if(m==7){vec2 q=u/36.;float gl=max(bar(q.x,.06),bar(q.y,.06));if(A==1){float g=no(u*.02)*.7+no(u*.12)*.3;C=rp(0x1c1440,0x341c4c,0x542c58,0x7c4058,0x7c4058,g*1.1);}else C=A==0?mix(hx(0x2c1c44),hx(0xc06058),gl):mix(hx(0x081420),hx(0x20909c),gl);}
 else if(m==11){C=hx(0x181834);em=.3;}
 else if(m==18){vec2 k=u*2.2+vec2(b*3.1,b*5.3-b*b*2.);float q=no(k)*.6+no(k*2.3+5.)*.28+no(k*5.1+9.)*.12,r=length(u)+(q-.5)*.75;if(r>.82||q<.42-b*1.1)discard;float h=b*(1.2-.75*r)+(q-.5)*.75+u.y*.10;C=rp(0x582038,0xb83020,0xf07818,0xf8c838,0xffffe0,h);em=.9;}
 else if(m==8){float rb=bar(u.y/12.,.12),pn=bar(u.y/12.+.5,.03),sd=bar(u.x,.92);vec2 f=vec2(mod(floor(u.x),2.),0.);C=A==2?rp(0x081420,0x102838,0x1c4450,0x306470,0x306470,.25+.3*f.x+.2*step(.5,fract(u.y/12.))):rp(0x201838,0x342850,0x504070,0x706090,0x706090,.25+.3*f.x+.2*step(.5,fract(u.y/12.)));C=mix(C,hx(0x100c20),max(pn,1.-sd));C=mix(C,hx(A==1?0xf8b858:A==2?0x80f0f0:0xfff0c0),step(.5,rb));if(rb>.5)em=.6;}
 else if(m==16){float y=u.y*.16+no(wp.xz*.05)*2.,g=(no(wp.xy*.3+wp.z*.2)-.5)*.35;C=rp(0x281848,0x502858,0x8c4458,0xc87050,0xf8b070,L*.95+.10*step(.5,fract(y))+g);}
 else if(m==15){float q=abs(dot(n,normalize(cam-wp)));ivec2 g=ivec2(gl_FragCoord.xy);if(q>.30&&((g.x+g.y+int(floor(vuv.x)))&3)!=0)discard;C=q>.30?hx(0x48b8f8):hx(0xc8f8ff);em=.8;}
 else C=rp(0x282448,0x443c6c,0x68608f,0x9890b8,0xd0c8e0,L*b*1.25);
 // ruído: desgaste e manchas, em degraus para manter o traço de pixel art
 if(em<.2&&m!=11&&m!=14){vec2 g=m==1?vec2(.34,.30):m==2?vec2(.30,.24):m==3?vec2(.16,.20):m==16?vec2(.45,.25):m==7?vec2(.3,.3):TM>0?vec2(b<.1?0.:.16,.05):vec2(.26,.22);float q=(tx.b-.5)*g.x*2.+(tx.a-.5)*g.y;C*=1.+floor(q*12.+.5)/12.;
  if(m==1||m==2||m==7||m==8){if(m==8)rl=dot(nb-n,normalize(cam-wp+vec3(0,6,0)));C*=1.+clamp(floor(rl*(m==1?1.5:1.7)*10.+.5)/10.,-.5,.6);}}
 if(TM>0&&(m==0||m==9)){float br;vec3 cv=m==9&&fwidth(u.x)>1e-5?normalize(dc)*(fract(u.x)-.5)*1.15:vec3(0);C=verniz(C,n,cv,br);em=max(em,br*.8);}
 if(m==1&&RP==0&&RR.x>0.){float po=smoothstep(.50,.62,tx.a*.55+no(wp.xz*.085)*.5),br,ti=step(.62,dot(C,vec3(.3,.6,.1)));C=reflexo(C,n,rx,po,ti,br);em=max(em,br*.5);}
 float fg=(1.-exp(-dist/(A==0?520.:A==1?700.:430.)))*(em>.6?.5:em>.2?.7:1.);fg=floor(fg*7.)/7.;vec3 HZ=hx(A==0?0xe88878:A==1?0x604888:0x24586c);C=mix(C,HZ,fg*(A==1?.8:.92));if(m==7)C=mix(C,HZ,smoothstep(80.,700.,dist)*.6);
 o0=vec4(C,m==5?.17:m==10?.05:em);o1=vec4(n*.5+.5,TM>0?(m==4?.8:.95):em*.4);}`;
const SKY_S=K=>HEAD+`uniform sampler2D g0,g1,gd,lz;uniform int LI;uniform vec2 R;uniform vec3 cR,cU,cF,sunA;uniform vec2 tf;out vec4 o;
vec3 hx(int h){return vec3(h>>16&255,h>>8&255,h&255)/255.;}
float fbm(vec2 p){return no(p)*.5+no(p*2.1+7.)*.27+no(p*4.3+3.)*.15+no(p*9.1)*.08;}
vec3 gr(float t){vec3 c[8];
 if(A==0)c=vec3[8](hx(0xf8d078),hx(0xf8a860),hx(0xf08060),hx(0xd06070),hx(0x984c80),hx(0x603c80),hx(0x382c68),hx(0x201c48));
 else if(A==1)c=vec3[8](hx(0xb0608c),hx(0x80508c),hx(0x583c80),hx(0x382c6c),hx(0x242058),hx(0x181844),hx(0x101034),hx(0x0c0c28));
 else c=vec3[8](hx(0x68b0a8),hx(0x408890),hx(0x2c6878),hx(0x204c60),hx(0x18384c),hx(0x10283c),hx(0x0c1c30),hx(0x081424));
 t=clamp(t,0.,.999)*7.;t=floor(t*4.)/4.;int i=int(t);return mix(c[i],c[i+1],fract(t));}
vec3 city(vec3 bg,float x,float el,float n,float h,float seed,vec3 c0,vec3 c1,vec3 w0){float f=x*n,c=floor(f),r=h1(vec2(c,seed)),fx=fract(f),top=h*(.25+.75*r*r);
 if(r>.72&&abs(fx-.5)<.03&&el<top*1.28)return c0;if(r>.5&&el<top*1.1&&abs(fx-.5)<.22)return fx<.5?c1:c0;float wd=.06+.18*h1(vec2(c,seed+3.));
 if(el<top&&fx>wd*.4&&fx<1.-wd*.4){vec3 b=fx<.36?c1:c0;vec2 q=vec2(fx*9.,el*n*9.);if(h1(floor(q)+c*3.+seed)>.70&&fract(q.x)<.62&&fract(q.y)<.55)b=w0;return b;}return el<h*.22?c0:bg;}
float cl(float x,float el){return fbm(vec2(x*1.7+3.,el*9.))+.10*fbm(vec2(x*9.,el*40.));}
float clw(float x,float el){float w=smoothstep(2.3,3.14,x);return w<=0.?cl(x,el):mix(cl(x,el),cl(x-6.2832,el),w);}
vec3 sky(vec3 d){float el=d.y/max(length(d.xz),.05),az=atan(d.x,d.z),x=az-atan(sunA.x,sunA.z);x=mod(x+3.14159,6.28318)-3.14159;float X=x+3.14159;vec3 C=gr(el*(A==0?1.18:A==1?1.5:1.3));float r=length(vec2(x+.02,el-.32));
 float c=clw(x,el),m=smoothstep(.0,.2,el)*(1.-smoothstep(.55,1.,el));
 if(A==0){if(r<.235){C=mix(hx(0xf88058),hx(0xfff8c8),clamp(floor((el-.11)*22.)/9.,0.,1.));float y=el-.32;if(y<.03&&fract(y*17.)<.18+(.03-y)*1.6)C=gr(el*1.18);}else if(r<.275)C=mix(C,hx(0xffe0a0),.30);
  if(m>.1){vec3 lo=mix(C,hx(0x683868),.55),hi=mix(C,hx(0xffd0a0),.65);float c2=clw(x,el+.022);if(c>.56)C=mix(C,hx(0xf0906c),.45);if(c>.61)C=lo;if(c>.56&&c2<.57)C=hi;}
  if(el>.62&&h1(floor(vec2(x,el)*150.))>.993)C=hx(0xf8e8f8);
  C=city(C,X,el,9.0718,.17,1.,hx(0xc05c70),hx(0xe07c78),hx(0xf8c080));C=city(C,X,el,6.5254,.125,7.,hx(0x74407c),hx(0x9c5484),hx(0xf8d070));if(el<0.)C=hx(0x74407c);}
 else if(A==1){if(el>.06){float h=h1(floor(vec2(x,el)*130.));if(h>.990)C=h>.997?hx(0xffffff):hx(0x9098d0);}
  vec2 q=vec2(x,el-.36);float R0=.25;vec2 e=vec2(q.x*.94+q.y*.35,q.y*.94-q.x*.35);bool fr=r<R0+.03&&e.y>0.;q=vec2(x,el-.36);r=length(q);
  if(r<R0){vec3 nn=vec3(q/R0,sqrt(max(0.,1.-r*r/(R0*R0))));float l=dot(nn,normalize(vec3(-.65,.45,.55))),b=fbm(vec2(e.x*3.,e.y*34.));float s=floor(clamp(l*1.1+.05-(b>.52?.16:0.),0.,.999)*6.);C=s<1.?hx(0x201848):s<2.?hx(0x502858):s<3.?hx(0x984450):s<4.?hx(0xd87848):s<5.?hx(0xf8b868):hx(0xfff0b8);}
  float g=length(vec2(e.x,e.y*5.5));if(!(r<R0&&e.y>0.)){if(g>.36&&g<.43)C=hx(0xf8e0a8);else if(g>=.445&&g<.50)C=hx(0xc08078);else if(g>=.50&&g<.53)C=hx(0x785080);}
  float k1=.05+.16*fbm(vec2(cos(x),sin(x))*3.+4.)+.03*no(vec2(X*26.,2.)),k2=.02+.13*fbm(vec2(cos(x),sin(x))*5.+9.)+.02*no(vec2(X*40.,7.));
  if(el<k1)C=el>k1-.018?hx(0x8c5088):hx(0x503878);if(el<k2)C=el>k2-.012?hx(0x5c3870):hx(0x342458);}
 else{if(m>.05){if(c>.50)C=mix(C,hx(0x0c1c30),.45);if(c>.58)C=mix(C,hx(0x0c1c30),.5);if(c>.50&&clw(x,el-.02)<.50)C=mix(C,hx(0x78c0b8),.35);}
  float bm=abs(sin(az*3.+sin(T*.25)*1.2+el*.6));if(bm<.03*(.3+el))C=mix(C,hx(0xb8f0e0),.32);
  C=city(C,X,el,9.0718,.24,1.,hx(0x204c5c),hx(0x2c6470),hx(0x90e0d0));C=city(C,X,el,6.5254,.17,7.,hx(0x102838),hx(0x183c4c),hx(0xf8d070));if(el<0.)C=hx(0x102838);}
 return C;}
// amplia a passada de luz escolhendo os vizinhos de mesma profundidade
vec2 luz(ivec2 p,float z){ivec2 b=p/${K};vec2 s=vec2(0);float k=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){ivec2 q=clamp(b+ivec2(i,j)*((p%${K})*2-${K-1}),ivec2(0),ivec2(${SW-1},${SH-1}));vec4 a=texelFetch(lz,q,0);float w=max(0.,1.-abs(a.b*300.+a.a*300./255.-min(z,299.))/(.2+z*.04))*(i+j==0?3.:1.)+1e-4;s+=a.rg*w;k+=w;}return s/k;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);float d=texelFetch(gd,p,0).r;if(d>=.999999){vec2 q=(gl_FragCoord.xy/R*2.-1.)*tf;o=vec4(sky(normalize(cF+cR*q.x+cU*q.y)),0.);return;}
 float a=texelFetch(g1,p,0).a,z=700./(1400.-d*1399.5);vec4 g=texelFetch(g0,p,0);if(LI==0){o=g;return;}vec2 l=luz(p,z);
 // luz indireta (oclusão) puxa para o tom frio da pista; o que emite luz não escurece
 float ve=(1.-smoothstep(.15,.5,g.a))*exp(-z/420.);vec3 fr=A==0?vec3(.42,.32,.62):A==1?vec3(.34,.28,.58):vec3(.28,.40,.58);
 if(a>.9)l=mix(l,vec2(1),vec2(.5,.35));
 g.rgb*=mix(vec3(1),mix(fr*.55,vec3(1),l.x)*mix(fr*(A==2?1.2:.9),vec3(1),l.y),ve);
 o=vec4(g.rgb,a>.9?(z<28.?1.:.8):a>.7?.6:0.);}`;
const RES_S=K=>HEAD+`uniform sampler2D src,hud,lut,b1,b2,b3;uniform float boost,rain;out vec4 o;const int K=${K},K2=K*K;const ivec2 LIMI=ivec2(${SW*K-1},${SH*K-1});
int corpo(ivec2 p,out int n){int c=0;n=0;for(int j=0;j<K;j++)for(int i=0;i<K;i++){float a=texelFetch(src,clamp(p*K+ivec2(i,j),ivec2(0),LIMI),0).a;if(a>.95)c++;if(a>.5)n++;}return c;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 s[K2];vec3 C=vec3(0);for(int i=0;i<K2;i++){s[i]=texelFetch(src,p*K+ivec2(i%K,i/K),0);C+=s[i].rgb/float(K2);}int n;corpo(p,n);
 if(n*2>K2){float bd=1e9;vec3 b=C;for(int i=0;i<K2;i++)if(s[i].a>.5){float q=0.;for(int j=0;j<K2;j++)if(s[j].a>.5)q+=distance(s[i].rgb,s[j].rgb)>.02?1.:0.;if(q<bd){bd=q;b=s[i].rgb;}}C=b;}
 else{int t;if(corpo(p+ivec2(1,0),t)*2>K2||corpo(p-ivec2(1,0),t)*2>K2||corpo(p+ivec2(0,1),t)*2>K2||corpo(p-ivec2(0,1),t)*2>K2)C=vec3(16,12,36)/255.;}
 vec2 sc=gl_FragCoord.xy/vec2(640,430)*2.-1.;
 if(boost>.01&&n*2<=K2){float an=atan(sc.y+.1,sc.x),r=length(sc),c=floor(an*64.),t=fract(h1(vec2(c,1.))+T*3.);if(h1(vec2(c,floor(h1(vec2(c,1.))+T*3.)))>1.-.24*boost&&r>.6+.7*t&&r<.8+.95*t)C=mix(C,vec3(.85,.95,1.),.6);}
 if(rain>.5){float x=float(p.x)+float(p.y)*.22,c=floor(x*.5),q=h1(vec2(c,5.));if(h1(vec2(c,9.))>.90&&fract(x*.5)<.55&&fract(float(p.y)/190.+T*(3.+q*2.)+q*7.)<.07+.06*q)C=mix(C,vec3(.6,.85,.95),.5);}
 // bloom somado antes da paleta; o pontilhado 4x4 evita faixas nos degradês, como nos jogos de 16 bits
 vec2 bu=gl_FragCoord.xy/vec2(640,430);vec3 bl=texture(b1,bu).rgb*.42+texture(b2,bu).rgb*.48+texture(b3,bu).rgb*.52;C+=bl*(1.-C*.45);
 int dx=p.x&3,dy=p.y&3,dv=0;for(int i=0;i<2;i++){int a=dx>>i&1,b=dy>>i&1;dv|=(((a^b)<<1)|b)<<(2*(1-i));}C+=((float(dv)+.5)/16.-.5)*(n*2>K2?.7:1.7)/31.;
 ivec3 g=ivec3(clamp(C,0.,1.)*31.+.5);C=texelFetch(lut,ivec2(g.r+g.g*32,g.b),0).rgb;
 vec4 h=texelFetch(hud,ivec2(p.x,429-p.y),0);C=mix(C,h.rgb,h.a);ivec3 f=ivec3(clamp(C,0.,1.)*31.+.5);o=vec4(vec3(f*8+f/4)/255.,1);}`;
// paletas (RGB de 15 bits, 5 bits por canal em base 32): cenário de cada pista + sprites comuns
const PAL_S=/*PAL*/["06612517i1c71ca21422423727d2d82ie33636d37d4484fk53555956b5aj5bi64765a66967b68d6em6jt6ju71471577a77b7af7oi84685185988c88d8ci97899e9ae9gp9mu9rua68a7ca8eaafabgapsargb41b47b7abacbbhbcibcjbehbglbiobosbthc8ac8dcbed69d9gdb7dbcdchddhe28e8ae9eeeiegjf26f29f36fdeffgg59g8ag8fgacgaggb3gcagdgghlgmoh8chcehe7hjmhnui9diabiagiciieeifciggigjijiikoikpiqrj46j91jehjknjunkafkbckc9kcfkhakjlkmpl39l6cleclg6lgflhim64mafmcemeamegmjcmmomormtvn47ni6ni7nlgnlko57oedofcoheoiioqsouvpbepl9pnopqtqddqffqh3qhaqhhqkeqrsrg2rherkjrl6rpmrqpruus9bsa8sfcsjfta7tf3thctobtodttsubjue3uibukdul4ulhum5uo6uo7up6uuuviivkdvoivqtvsmvtgvulvunvvrvvv","06612517i1c71ca21422522623727d2ie33633836d39j43944844a47c4fk54b55956956b5aj5em64a64b65b65c66a66b69e69h6ju71471575775d76a77a78e7ci7oi85186e87c88c88d95b96e97f98d98e9bg9fl9gp9ip9mu9rua5aa6ca7fa88a8aa8ga9daphb41b45b47b7eb7gb8eb9cbafbbhbcibcjbosbpsbthc8gc9gd7bd8ddb7dbdddgddhdfidgle28e69e9gebaebhekpf26f28f29f9dfdffdjg66g8bgaggb3gdbgfighlhachd7hffhimhnuicfiihikoikpj66j8aj91jgbjknjoqjunkcdkefkikklpl39lbalf6m64m74mdbmjcmjgmjlmtvn47ngeni6ni8nmmnornsuo58oeaoh5ouvplaponpqtq9cqa4qgaqi4qieql7qmjqrsrg2rhis9bscgskdsqosqrsuuta7tf3tobtpbtsrubjue3uk4ul4um5umcumfuo6uo7up6uqkuuuviivkdvqtvtgvtmvulvunvvrvvv","06612412513414617i1c71c81ca21423523724624725625725826827d2ge2ie33635735835936836d37938938a42644744845846946b47c48b49b4ac4bj4ce4fk54956a56b57a57d58b58e5aj5bd5e85fn66a67769969a69c69e6ac6ce6ef6ju71471572577a78c7ad7be7kc7oi85186988d8ab8ae8cf8fh9999ba9gp9hj9mu9rua7ba87aacabfadcaefafiaqhb41b46b47ba9bcibcjbiobmnbosbthccbcikcqsddeddgddhdfbdfjdjee28e9bea7ec9f26f29ffefghfjlg49gb3gd8geaghlhhbhkphlmhnuhtqiihijmikpj91jf6jf9jknjnpjunk8dkjckkol39l66lmklsum64mehmg6mj8mkgmormtvn47ni6nmcnnnopkouvpi9pj6pqtprsqa5qn8qrsraerg2rikrpps9bsg3sodta7tf3tjatl4to6tobtsstvvubjue3ul4um5uo7up6uriuuuviivkdvqtvtgvulvunvuovvrvvv"]/*FIM*/;
function lutSnes(i){const s=PAL_S[i],d=new Uint8Array(32768*4),pl=[];for(let k=0;k<s.length;k+=3)pl.push([0,1,2].map(j=>parseInt(s[k+j],32)));
 for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){let c=[r,g,b];if(pl.length){let m=1e9;for(const p of pl){const e=3*(p[0]-r)**2+4*(p[1]-g)**2+2*(p[2]-b)**2;if(e<m){m=e;c=p}}}const o=(b*1024+g*32+r)*4;for(let j=0;j<3;j++)d[o+j]=c[j]<<3|c[j]>>2;d[o+3]=255}return d}

// ---------- HUD em 320x215 unidades ----------
const HWU=SW/U,HHU=SH/U,TINTA='#100c28';
// rampa de 5 tons -> 9 tons, para o degradê aproveitar a resolução maior
const rampa=l=>{const h=l.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));return h.flatMap((a,i)=>i<4?[a,a.map((v,j)=>(v+h[i+1][j])>>1)]:[a]).map(a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join(''))};
const OURO=rampa(['#ffffff','#fff8b0','#f8d848','#f0a020','#c86010']),GELO=rampa(['#ffffff','#e0f8ff','#98e0f8','#50a8e8','#2868b8']),PRATA=rampa(['#ffffff','#ffffff','#e0e8f8','#c0c8e0','#a0a8c8']),ROSA=rampa(['#ffffff','#ffd8d0','#f88878','#e04048','#981838']),CINZA=rampa(['#9098c0','#8088b0','#7078a0','#606890','#505880']);
const gc=new Map();
function glifo(ch,sx,sy,r){const k=ch+sx+'.'+sy+r[2]+r[8];let g=gc.get(k);if(g)return g;const mk=()=>{const c=document.createElement('canvas');c.width=7*sx+2*U+2;c.height=11*sy+3*U+2;return c},a=mk(),b=mk(),x=a.getContext('2d'),y=b.getContext('2d'),oy=3*sy+U,cel=[];
 const m=MARK[ch];if(m)for(const[i,j]of m)cel.push([i,j]);else for(let j=0;j<5;j++){const v=parseInt(G[ch][j],32);for(let i=0;i<5;i++)if(v>>(4-i)&1)cel.push([i,j])}
 x.fillStyle=TINTA;for(const[i,j]of cel){x.fillRect(i*sx,oy+j*sy-U,sx+2*U,sy+2*U+1);for(let q=0;q<sy;q++){y.fillStyle=r[clamp((j*sy+q)/(5*sy-1)*8.99|0,0,8)];y.fillRect(U+i*sx,oy+j*sy+q,sx,1)}}g={a,b,oy};gc.set(k,g);return g}
// x, y e escalas em unidades do HUD; al: 0 esquerda, 1 centro, 2 direita
function stxt(c,x,y,s,sx=1,sy=sx,r=PRATA,al=0){sx*=U;sy*=U;s=String(s).normalize('NFD');x=Math.round(x*U-(al===1?tw(s,sx)/2:al===2?tw(s,sx):0));y=Math.round(y*U);for(const l of['a','b']){let p=x;for(const ch of s){if(MARK[ch]){const g=glifo(ch,sx,sy,r);c.drawImage(g[l],p-6*sx-U,y-g.oy);continue}if(G[ch]){const g=glifo(ch,sx,sy,r);c.drawImage(g[l],p-U,y-g.oy)}p+=6*sx}}}
const sr=(c,x,y,w,h,f)=>{c.fillStyle=f;const a=Math.round(x*U),b=Math.round(y*U);c.fillRect(a,b,Math.round((x+w)*U)-a,Math.round((y+h)*U)-b)};
function caixa(c,x,y,w,h,a=.72){c.fillStyle=`rgba(16,16,72,${a})`;x*=U;y*=U;w*=U;h*=U;for(let i=0;i<4;i++){const e=[4,2,1,1][i];c.fillRect(x+e,y+i,w-2*e,1);c.fillRect(x+e,y+h-1-i,w-2*e,1)}c.fillRect(x,y+4,w,h-8)}
function moldura(c,x,y,w,h){sr(c,x-1,y-1,w+2,h+2,TINTA);sr(c,x,y,w,h,'#985010');sr(c,x,y,w,.5,'#fff0a0');sr(c,x,y,.5,h,'#f8d048');sr(c,x+.5,y+.5,w-1,h-1,'#e8b030');sr(c,x+1,y+1,w-2,h-2,'#985010');sr(c,x+1.5,y+1.5,w-3,h-3,'#202850')}
const CR={r:'#981830',R:'#f04848',w:'#d8e0f0',W:'#ffffff',g:'#7888b0',O:'#f88820',y:'#f8d040',Y:'#ffffd0',b:'#2060c8',c:'#48d8f8',C:'#c8f8ff',k:'#404870',G:'#38c850',e:'#a0f890'};
const ICO={missil:['..rr..................','.rRRr.................','..rRwwwwwwwwwwwRRr....','yOrwWWWWWWWWWWWRRRRr..','YOrwwwwwwwwwwwwRRRRRr.','yOrggggggggggggrrrrr..','..rRgggggggggggrrr....','.rRRr.................','..rr..................'],
 foguete:['....yOrwwwwwRRr.......','....YOrWWWWWRRRr......','yOrwwwwwRRr...........','YOrWWWWWRRRr..........','yOrgggggrrr.yOrwwwwRRr','............YOrWWWWRRR','....yOrwwwwwRRr.......','....YOrWWWWWRRRr......','....yOrgggggrrr.......'],
 mina:['..........Oy..........','..........OO..........','.......kkggggkk.......','......kggwwwggkk......','.OOO..kgwWWwgRRk..OOO.','......kggwwggRRk......','.......kkggggkk.......','..........OO..........','..........Oy..........'],
 turbo:['..bbcc....bbcc........','...bbcc....bbcc.......','....bbcC....bbcC......','.....bbcC....bbcC.....','......bccC....bccC....','.....bbcC....bbcC.....','....bbcC....bbcC......','...bbcc....bbcc.......','..bbcc....bbcc........'],
 escudo:['......bbccccccbb......','....bccCCCCccccccb....','...bcCC........cccb...','..bcC............ccb..','..bcC....wWWw....ccb..','..bcc...RWWWWR...ccb..','...bcc.OrgwwgrO.ccb...','....bccc......cccb....','......bbccccccbb......'],
 tremor:['.........ee...........','........eGGe..........','.......eG..Ge.....e...','......eG....G....eGe..','.....eG..e..G...eG.Ge.','.e..eG..eGe.Ge.eG...G.','eGeeG..eG.G..GeG....Ge','GGGG..eG..Ge.GGG.....G','yyyyyyyyyyyyyyyyyyyyyy'],
 piloto:['.....yyyyyyyyyyyy.....','....yOOOOOOOOOOOOy....','....yO..cC..cC..Oy....','....yO..cc..cc..Oy....','....yO..........Oy....','....yO.CCCCCCCC.Oy....','....yOOOOOOOOOOOOy....','.....yyyyyyyyyyyy.....','.......kk....kk.......']};
// ícones: desenhados em 22x9 e refinados para 44x18 com Scale2x
const ic={};
function icone(c,n,x,y){let g=ic[n];if(!g){g=ic[n]=document.createElement('canvas');const A=ICO[n],h=A.length,w=22,P=(i,j)=>i<0||j<0||i>=w||j>=h?'.':A[j][i]||'.';g.width=w*2;g.height=h*2;const q=g.getContext('2d');for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=P(i,j),B=P(i,j-1),D=P(i-1,j),F=P(i+1,j),H=P(i,j+1),e=B!==H&&D!==F?[D===B?D:o,B===F?F:o,D===H?D:o,H===F?F:o]:[o,o,o,o];e.forEach((k,m)=>{if(k!=='.'){q.fillStyle=CR[k];q.fillRect(i*2+(m&1),j*2+(m>>1),1,1)}})}}c.drawImage(g,Math.round(x*U),Math.round(y*U))}
const CT=['#48d8ff','#f8b828','#38c890','#f05868'];
function miniS(c,x,y,w,todos){const n=TR.N,P=TR.mini;x*=U;y*=U;w*=U;const q=(o,m,k)=>{const p=P[wrap(o.s/TR.step|0,n)],a=Math.round(x+p[0]*w),b=Math.round(y+p[1]*w);c.fillStyle=TINTA;c.fillRect(a-m-1,b-m-1,2*m+3,2*m+3);c.fillStyle=k;c.fillRect(a-m,b-m,2*m+1,2*m+1)};
 for(const[o,t,f]of[[2,5,TINTA],[1,3,'#8890b8'],[1,2,'#f8f8f8']]){c.fillStyle=f;for(let i=0;i<n;i++)c.fillRect(Math.round(x+P[i][0]*w)-o,Math.round(y+P[i][1]*w)-o,t,t)}
 if(todos){for(const o of ordem.slice().reverse())if(!o.fora&&!o.eh)q(o,2,CT[o.team]);if(!eu.fora)q(eu,4,T*4&1?'#ffffff':CT[eu.team])}}
function barra(c,x,y,n,f,seg=4){sr(c,x-1,y-1,n*seg+5,11,TINTA);sr(c,x,y,n*seg+3,9,'#c8d0e8');sr(c,x+1,y+1,n*seg+1,7,'#282850');const q=rampa(f>.5?['#d0ffc0','#78f078','#38c850','#209838','#106828']:f>.25?['#ffffd0','#f8e070','#f0b020','#b87010','#784008']:['#ffd8d0','#f88878','#e83840','#a01830','#600c28']);for(let i=0;i<Math.ceil(f*n);i++)q.forEach((k,j)=>sr(c,x+2+i*seg,y+2.5+j*.5,seg-1,.5,k))}
const HS={
 corrida(c){const solo=op.modo===2,pos=ordem.indexOf(eu)+1,vt=clamp(eu.volta0+1,1,VOLTAS),D=HWU-12;
  if(!solo){stxt(c,12,11,pos,4,4,OURO);stxt(c,37,21,'/'+naves.length,2,2)}stxt(c,12,solo?12:38,'VOLTA '+vt+'/'+VOLTAS,1,1,GELO);
  stxt(c,120,11,fmt(relog),2,2);const m=eu.melhor||rec[recKey()];stxt(c,120,26,(eu.melhor?'MELHOR ':'RECORDE ')+(m?fmt(m):'-:--.--'),1,1,GELO);
  stxt(c,D,11,'ESCUDO',1,1,GELO,2);const f=eu.sh/eu.b.esc;barra(c,D-67,20,16,f<.25&&(T*6&1)?0:f);
  moldura(c,D-32,34,32,20);const at=eu.auto>0?'piloto':eu.inv>0?'escudo':eu.arma;if(at){icone(c,at,D-27,39);const n=eu.auto>0?Math.ceil(eu.auto):eu.inv>0?Math.ceil(eu.inv):eu.qt>1?eu.qt:0;if(n)stxt(c,D-4,47,n,1,1,OURO,2);stxt(c,D,58,ARM[at],1,1,PRATA,2)}
  caixa(c,8,147,60,60,.6);miniS(c,13,152,50,true);
  stxt(c,D-24,182,Math.round(eu.v*KMH),3,4,OURO,2);stxt(c,D-19,197,'KMH',1,1);const vm=CLS[op.cls].v*1.36;for(let i=0;i<20;i++){const h=3+i*.45,x=D-80+i*4,on=i/20<eu.v/vm;sr(c,x-.5,176-h,4,h+2,TINTA);sr(c,x,176.5-h,3,h+1,!on?'#383860':i<10?'#48e0f8':i<15?'#f8d848':'#f05040');if(on)sr(c,x,176.5-h,3,.5,'#ffffff')}
  if(eu.arma==='missil'||eu.arma==='foguete'){const q=alvo(eu);if(q){const p=R.project(posN(q));if(p&&p[1]>76&&p[1]<350){const r=clamp(700/p[2],10,42)|0,a=p[0]|0,b=p[1]|0;for(const[o,k]of[[1,TINTA],[0,T*5&1?'#ff6050':'#ffe060']]){c.fillStyle=k;for(const i of[-1,1])for(const j of[-1,1]){c.fillRect(a+i*r-(i>0?8:0)-o,b+j*r-o,10+2*o,2+2*o);c.fillRect(a+i*r-o,b+j*r-(j>0?8:0)-o,2+2*o,10+2*o)}}}if(travou!==q){travou=q;SOM.fx('trava')}}else travou=0}
  const X=HWU/2,mis=proj.find(m=>m.t==='missil'&&m.q===eu);if(mis&&(T*8&1))stxt(c,X,142,'MÍSSIL '+Math.max(0,Math.round(dif(eu.s,mis.s))),1,2,ROSA,1);
  if(luz<4.9&&luz>=0){const n=Math.floor(luz);for(let i=0;i<3;i++){const x=X-33+i*24,on=n>i,k=n>=4?['#d0ffc0','#38c850','#106828']:['#ffd0c0','#f04038','#801028'];sr(c,x-1,48,20,20,TINTA);sr(c,x,49,18,18,'#8890b8');sr(c,x+.5,49.5,17,17,'#50588c');sr(c,x+1,50,16,16,'#282850');for(let q=0;q<13;q+=.5){const h=Math.sqrt(Math.max(0,42.25-(q+.25-6.5)**2)),t=(q+h*0)/13;sr(c,x+9-h,51.5+q,2*h,.5,!on?'#181838':t<.22?k[0]:t<.7?k[1]:k[2])}}
   if(n>=4)stxt(c,X,76,'JÁ',5,5,OURO,1);else if(toque.auto)stxt(c,X,75,'USE OS BOTÕES NA TELA',1,1,PRATA,1);else{stxt(c,X,74,'SETAS: DIRIGIR',1,1,PRATA,1);stxt(c,X,84,'A/D: FREIO AÉREO  ESPAÇO: ARMA',1,1,PRATA,1)}}
  if(msg){const s=tw(msg.t,2)>300?1:msg.g&&tw(msg.t,3)<290?3:2;stxt(c,X,76,msg.t,s,s+(s<3?1:0),msg.g?OURO:GELO,1)}},
 menu(c){hits=[];caixa(c,8,8,166,199);stxt(c,17,18,'GRAU ZERO',2,4,OURO);['#f05040','#f8d848','#48e0f8'].forEach((k,i)=>sr(c,129+i*4,18+i*7,37-i*4,4,k));
  const v={modo:MODOS[op.modo],circ:CIRC[op.circ].nome,nave:NAVES[op.nave].n,cls:CLS[op.cls].n,vis:VIS[op.vis]},lab={modo:'MODO',circ:'PISTA',nave:'NAVE',cls:'CLASSE',vis:'VISUAL'};
  linhas().forEach((l,i)=>{const y=49+i*19,on=sel===i;if(on){sr(c,12,y-2,158,15,'#e8b030');sr(c,12.5,y-1.5,157,14,'#a83018');sr(c,12.5,y-1.5,157,5,'#c84828')}const r=on?PRATA:GELO;
   if(lab[l]){stxt(c,18,y+3,lab[l],1,1,r);stxt(c,60,y+3,'<',1,1,on?OURO:CINZA);stxt(c,159,y+3,'>',1,1,on?OURO:CINZA);stxt(c,112,y+3,v[l],1,1,on?OURO:PRATA,1);hits.push([12,y-4,100,19,()=>{sel=i;muda(l,-1)}],[112,y-4,58,19,()=>{sel=i;muda(l,1)}])}
   else{stxt(c,18,y+(l==='ir'?1:3),l==='ir'?'LARGAR':'CONTROLES',l==='ir'?2:1,l==='ir'?2:1,l==='ir'?OURO:r);if(l==='ir')stxt(c,163,y+3,'>>>',1,1,OURO,2);hits.push([12,y-4,158,19,()=>{sel=i;acao('ok')}])}});
  stxt(c,18,194,'SOM '+(SOM.on?'LIGADO':'MUDO'),1,1,CINZA);hits.push([12,187,100,18,()=>acao('mudo')]);
  const x=HWU-88;caixa(c,x,8,80,64);miniS(c,x+14,14,52);const q=rec[recKey()];if(q){caixa(c,x-68,8,64,24);stxt(c,x-36,13,'RECORDE',1,1,GELO,1);stxt(c,x-36,22,fmt(q),1,1,PRATA,1)}
  const n=NAVES[op.nave];caixa(c,x-32,141,112,66);stxt(c,x-25,147,n.n,2,2,OURO);[['VELOC',(n.vel-.94)/.1],['ACEL',(n.ace-.7)/.6],['CURVA',(n.man-.75)/.42],['ESCUDO',n.esc/145]].forEach(([a,b],i)=>{const y=163+i*10.5;stxt(c,x-25,y,a,1,1,GELO);sr(c,x+16,y-1,59,7,TINTA);for(let j=0;j<11;j++)sr(c,x+17+j*5.2,y,4.2,5,j<Math.round(b*11)?(j<5?'#48e0f8':j<9?'#f8d848':'#f05040'):'#303060')})},
 ajuda(c){caixa(c,24,8,272,199,.86);stxt(c,38,17,'CONTROLES',2,3,OURO);[['SETAS ESQ/DIR','DIRIGIR'],['CIMA OU W','ACELERAR'],['BAIXO OU S','FREAR'],['A E D','FREIO AÉREO: CURVA FECHADA'],['ESPAÇO','USAR ARMA'],['F OU SHIFT','ABSORVER ARMA: +ESCUDO'],['V','TROCAR O VISUAL'],['P OU ESC','PAUSA'],['M','SOM']].forEach(([a,b],i)=>{stxt(c,38,41+i*11.5,a,1,1,GELO);stxt(c,126,41+i*11.5,b)});
  sr(c,38,146,244,1,'#e8b030');['SETA NO CHÃO: IMPULSO','LOSANGO NO CHÃO: ARMA','FAIXA VERDE: RECARREGA O ESCUDO'].forEach((t,i)=>stxt(c,38,154+i*11,t));this.bts(c,187,[['VOLTAR','ok']]);hits=[[0,0,HWU,HHU,()=>acao('ok')]]},
 bts(c,y,l){hits=[];const lw=74,g=8,x0=HWU/2-(l.length*lw+(l.length-1)*g)/2;l.forEach(([t,a],i)=>{const x=x0+i*(lw+g);moldura(c,x,y,lw,15);if(!i){sr(c,x+1.5,y+1.5,lw-3,12,'#a83018');sr(c,x+1.5,y+1.5,lw-3,4,'#c84828')}stxt(c,x+lw/2,y+5,t,1,1,i?PRATA:OURO,1);hits.push([x-3,y-4,lw+6,24,()=>acao(a)])})},
 pausa(c){caixa(c,34,70,252,74,.86);stxt(c,HWU/2,82,'PAUSA',4,4,OURO,1);this.bts(c,118,[['CONTINUAR','ok'],['REINICIAR','refaz'],['MENU','sair']])},
 fim(c){caixa(c,24,8,272,199,.82);const cf=camp?.fim,p=ordem.indexOf(eu)+1,sub=CIRC[op.circ].nome+' / '+CLS[op.cls].n;
  if(op.modo===2){stxt(c,38,18,'CONTRA O TEMPO',2,3,OURO);stxt(c,38,38,sub,1,1,GELO);[['TOTAL',eu.fora?0:eu.fim],['MELHOR VOLTA',eu.melhor],['RECORDE',rec[recKey()]]].forEach(([a,b],i)=>{stxt(c,38,64+i*27,a,1,1,GELO);stxt(c,282,60+i*27,b?fmt(b):'-:--.--',3,3,PRATA,2)});if(novoRec)stxt(c,HWU/2,148,'NOVO RECORDE',2,3,OURO,1)}
  else{const l=cf?[...result].sort((a,b)=>camp.p[b.o.id]-camp.p[a.o.id]):result;stxt(c,38,18,cf?'RESULTADO FINAL':eu.fora?'ELIMINADO':p===1?'VITÓRIA':p+'. LUGAR',2,3,OURO);stxt(c,38,38,cf?'CAMPEONATO / '+CLS[op.cls].n:sub,1,1,GELO);
   l.forEach((r,i)=>{const y=51+i*16.5,m=r.o.eh;if(m){sr(c,32,y-3,256,14,'#e8b030');sr(c,32.5,y-2.5,255,13,'#a83018');sr(c,32.5,y-2.5,255,5,'#c84828')}stxt(c,40,y+2,i+1,1,1,OURO);sr(c,53,y+1,8,7,TINTA);sr(c,54,y+2,6,5,CT[r.o.team]);stxt(c,68,y+2,NAVES[r.o.team].n+(m?' - VOCÊ':''));if(!cf)stxt(c,226,y+2,r.t?fmt(r.t):'FORA',1,1,PRATA,2);if(camp)stxt(c,282,y+2,camp.p[r.o.id]+' PTS',1,1,OURO,2)})}
  this.bts(c,187,camp?[[camp.i<2?'PRÓXIMA':cf?'MENU':'FINAL','ok']]:[['MENU','ok'],['REPETIR','refaz']])}};
