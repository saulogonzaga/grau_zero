// Visual SNES: cena colorida em 768x672, reduzida para 256x224 com paleta fixa por pista,
// contorno nos sprites e HUD próprio. Usa HEAD, VS e QV de render.js.
const SW=256,SH=224,SK=3;
const FS_S=HEAD+`in vec3 vn,wp;in vec2 vuv;flat in vec3 vm;uniform vec3 cam,key;uniform sampler2D atlas;uniform float ID;uniform int TM;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float bar(float x,float w){float f=fwidth(x),d=abs(fract(x)-.5);return mix(clamp((w*.5-d)/max(f,1e-4)+.5,0.,1.),w,smoothstep(.35,.9,f));}
float st(float e,float x){return clamp((x-e)/max(fwidth(x),1e-4)+.5,0.,1.);}
vec3 hx(int h){return vec3(h>>16&255,h>>8&255,h&255)/255.;}
vec3 rp(int a,int b,int c,int d,int e,float L){float i=floor(clamp(L,0.,.999)*5.);return hx(i<1.?a:i<2.?b:i<3.?c:i<4.?d:e);}
vec3 team(int t,bool ac,float L){
 if(t==1)return ac?rp(0x3a0a22,0x7c1234,0xbe2238,0xf0503c,0xffa468,L):rp(0x2c3158,0x5a669c,0x94a4d0,0xccd8f0,0xffffff,L);
 if(t==2)return ac?rp(0x10183c,0x1c3068,0x2c509c,0x4c80d0,0x8cc0f8,L):rp(0x5c2008,0xa04808,0xe08010,0xf8b828,0xfff080,L);
 if(t==3)return ac?rp(0x383850,0x686c88,0xa0a8c0,0xd8e0e8,0xffffff,L):rp(0x043430,0x086050,0x109070,0x38c890,0xa0f8c0,L);
 return ac?rp(0x402808,0x805818,0xc09030,0xf0c858,0xfff8b0,L):rp(0x38082c,0x701040,0xb01c48,0xe84858,0xff9890,L);}
void main(){
 vec3 n=normalize(vn);int m=int(vm.x+.5);float dist=length(wp-cam),b=vm.y,em=0.;vec2 u=vuv;vec3 C;
 float df=max(dot(n,TM>0?key:normalize(A==0?vec3(-.55,.62,.48):A==1?vec3(-.7,.45,-.3):vec3(.3,.8,.45))),0.),L=.12+.88*df;float k=floor(vm.z*255.+.5);
 if(TM>0&&(m==0||m==9)){float p=m==9?bar(u.y/1.3,.07):0.;if(b<.1)C=rp(0x081028,0x103868,0x2078a8,0x58c8e8,0xe0ffff,L*1.1);else C=team(TM,b<.45||m==9&&b<.6&&false,L*1.02-p*.35);if(m==9&&b<.55&&b>.4)C=team(TM,false,L*.7);if(m==9&&b<.35&&b>.25)C=team(TM,false,.1);}
 else if(m==1){float a=abs(u.x),seam=bar(u.y/6.,.06),band=bar(u.y/24.,.5);vec3 A0=hx(A==0?0x484c74:A==1?0x4c4468:0x283850),A1=hx(A==0?0x585e88:A==1?0x5e5478:0x324660),DK=hx(A==0?0x343658:A==1?0x342e50:0x1a2840);C=mix(A0,A1,step(.5,band));
  C=mix(C,DK,max(seam,1.-st(.06,abs(a-3.6))));C=mix(C,mix(DK,hx(0x3e4168),step(.5,band)),1.-st(2.2,a)*1.);C=mix(C,hx(0x282a48),seam*.8*(1.-st(2.2,a)));
  C=mix(C,hx(0xf8f8f8),(1.-st(.15,a))*bar(u.y/12.,.45));float e=st(6.6,a)*(1.-st(7.2,a));C=mix(C,mix(hx(0xf8d030),hx(0xd89018),step(.5,bar(u.y/12.,.5))),e);
  if(A==2){float w=no(wp.xz*vec2(.25))*pow(1.-max(dot(normalize(cam-wp),n),0.),3.);C=mix(C,hx(0x58a8b8),floor(w*5.)/5.*.7);}C=mix(C,mix(hx(A==0?0x9c1c34:A==1?0x1c4c9c:0x0c7078),hx(0xf0e8e0),step(.5,bar(u.y/4.,.5))),st(7.35,a));}
 else if(m==2){float s=bar((u.x+u.y*1.6)/4.,.5),z=step(.45,h1(vec2(floor(u.x/48.),3.)));C=rp(0x2c2c50,0x40446c,0x5c6490,0x8088b0,0xa8b0d0,.25+.6*u.y);C=mix(C,mix(hx(0x202040),hx(0xf8b020),step(.5,s)),z*st(.2,u.y)*(1.-st(.78,u.y)));C=mix(C,hx(0x202040),(1.-z)*bar(u.x/8.,.05));}
 else if(m==10){C=mix(hx(0xc8d8f0),hx(0x7890c0),bar(u.x/6.,.12));em=.5;}
 else if(m==3){float t=mod(k,3.),pal=mod(floor(k/3.),3.);vec2 c=t<.5?vec2(2.6,3.4):t<1.5?vec2(1.9,8.):vec2(7.,3.);vec2 q=u/c,id=floor(q);float w=bar(q.x,t>1.5?.86:.5)*bar(q.y,t>.5&&t<1.5?.8:.42),r=h1(id+k*7.3),nr=1.-smoothstep(.45,1.,max(fwidth(q.x),fwidth(q.y)));
  float l=L*.95-.10*bar(u.y/20.,.08);if(A==2)C=pal<.5?rp(0x081828,0x102c40,0x1c4858,0x306870,0x509090,l):pal<1.5?rp(0x101438,0x1c2454,0x303c78,0x4c5c98,0x7088b8,l):rp(0x201430,0x382048,0x583060,0x80487c,0xa86c98,l);else C=pal<.5?rp(0x241c48,0x3c2c64,0x5c4084,0x8458a0,0xb078b8,l):pal<1.5?rp(0x182448,0x243c68,0x34588c,0x4c7cac,0x78a8c8,l):rp(0x34183c,0x5c2850,0x8c3c60,0xb85c70,0xe08c88,l);
  vec3 win=r>.62?(r>.9?hx(0x80f0f8):r>.74?hx(0xf8d868):hx(0xf09840)):C*.55;C=mix(C,win,step(.5,w)*step(.3,nr));}
 else if(m==4){C=TM>0?mix(hx(0xb8f0ff),hx(0x30a0f8),st(.35,u.y)):hx(0xfff8d0);if(TM>1)C=mix(hx(0xfff8c0),hx(0xf87018),st(.35,u.y));em=1.;}
 else if(m==5){float t=st(.5,texture(atlas,u).r),row=floor(u.y*8.);vec3 f=mod(row,4.)<1.?hx(0xd02840):mod(row,4.)<2.?hx(0xf8c828):mod(row,4.)<3.?hx(0x1868c0):hx(0xf0f0e8);vec3 bg=mod(row,2.)<1.?f:hx(0x181c40),fg=mod(row,2.)<1.?hx(0xf8f8f8):f;bool inv=mod(row,2.)>.5;C=inv?mix(fg,bg,1.-t):mix(bg,fg,t);if(inv)C=mix(hx(0x181c40),f,t);em=.7;}
 else if(m==6){float y=u.y*1.25-abs(u.x)*.8-T*2.6,s=bar(y,.5),fr=max(st(.86,abs(u.x)),max(1.-st(.14,u.y),st(2.26,u.y)));C=mix(hx(0x0c3c90),hx(0x48e0f8),step(.5,s));C=mix(C,hx(0xe8ffff),fr);em=.5;}
 else if(m==12){vec2 q=abs(vec2(u.x,u.y/1.2-1.));float r=q.x+q.y,s=bar(r*2.-T*1.5,.5);C=mix(hx(0x781048),hx(0xf858a0),step(.5,s)*(1.-st(.8,r)));C=mix(C,hx(0xffd8f0),max(st(.86,q.x),st(.9,q.y)));em=.5;}
 else if(m==13){C=mix(hx(0x086038),hx(0x58f088),step(.5,bar(u.y,.5)));em=.5;}
 else if(m==14){vec2 q=floor(u);C=mix(hx(0x181830),hx(0xf8f8f8),mod(q.x+q.y,2.));}
 else if(m==7){vec2 q=u/36.;float gl=max(bar(q.x,.06),bar(q.y,.06));if(A==1){float g=no(u*.02)*.7+no(u*.12)*.3;C=rp(0x1c1440,0x341c4c,0x542c58,0x7c4058,0x7c4058,g*1.1);}else C=A==0?mix(hx(0x2c1c44),hx(0xc06058),gl):mix(hx(0x081420),hx(0x20909c),gl);}
 else if(m==11){C=hx(0x181834);em=.3;}
 else if(m==18){float r=length(u);if(r>1.)discard;float h=b*(1.15-.8*r);C=rp(0x582038,0xb83020,0xf07818,0xf8c838,0xffffe0,h);em=.9;}
 else if(m==8){float rb=bar(u.y/12.,.12),pn=bar(u.y/12.+.5,.03),sd=bar(u.x,.92);vec2 f=vec2(mod(floor(u.x),2.),0.);C=A==2?rp(0x081420,0x102838,0x1c4450,0x306470,0x306470,.25+.3*f.x+.2*step(.5,fract(u.y/12.))):rp(0x201838,0x342850,0x504070,0x706090,0x706090,.25+.3*f.x+.2*step(.5,fract(u.y/12.)));C=mix(C,hx(0x100c20),max(pn,1.-sd));C=mix(C,hx(A==1?0xf8b858:A==2?0x80f0f0:0xfff0c0),step(.5,rb));if(rb>.5)em=.6;}
 else if(m==16){float y=u.y*.16+no(wp.xz*.05)*2.,g=(no(wp.xy*.3+wp.z*.2)-.5)*.35;C=rp(0x281848,0x502858,0x8c4458,0xc87050,0xf8b070,L*.95+.10*step(.5,fract(y))+g);}
 else if(m==15){float q=abs(dot(n,normalize(cam-wp)));ivec2 g=ivec2(gl_FragCoord.xy);if(q>.30&&((g.x+g.y+int(floor(vuv.x)))&3)!=0)discard;C=q>.30?hx(0x48b8f8):hx(0xc8f8ff);em=.8;}
 else C=rp(0x282448,0x443c6c,0x68608f,0x9890b8,0xd0c8e0,L*b*1.25);
 float fg=(1.-exp(-dist/(A==0?520.:A==1?700.:430.)))*(em>.6?.5:em>.2?.7:1.);fg=floor(fg*7.)/7.;vec3 HZ=hx(A==0?0xe88878:A==1?0x604888:0x24586c);C=mix(C,HZ,fg*(A==1?.8:.92));if(m==7)C=mix(C,HZ,smoothstep(80.,700.,dist)*.6);
 o0=vec4(C,ID>0.?ID:vm.z);o1=vec4(n*.5+.5,TM>0?(m==4?.8:.95):em*.4);}`;
const SKY_S=HEAD+`uniform sampler2D g0,g1,gd;uniform vec2 R;uniform vec3 cR,cU,cF,sunA;uniform vec2 tf;out vec4 o;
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
void main(){ivec2 p=ivec2(gl_FragCoord.xy);float d=texelFetch(gd,p,0).r;if(d>=.999999){vec2 q=(gl_FragCoord.xy/R*2.-1.)*tf;o=vec4(sky(normalize(cF+cR*q.x+cU*q.y)),0.);return;}
 float a=texelFetch(g1,p,0).a,z=700./(1400.-d*1399.5);o=vec4(texelFetch(g0,p,0).rgb,a>.9?(z<28.?1.:.8):a>.7?.6:0.);}`;
const RES_S=HEAD+`uniform sampler2D src,hud,lut;uniform float boost,rain;out vec4 o;const int K=3;
int corpo(ivec2 p,out int n){int c=0;n=0;for(int j=0;j<K;j++)for(int i=0;i<K;i++){float a=texelFetch(src,clamp(p*K+ivec2(i,j),ivec2(0),ivec2(767,671)),0).a;if(a>.95)c++;if(a>.5)n++;}return c;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 s[9];vec3 C=vec3(0);for(int i=0;i<9;i++){s[i]=texelFetch(src,p*K+ivec2(i%K,i/K),0);C+=s[i].rgb/9.;}int n;corpo(p,n);
 if(n>=5){float bd=1e9;vec3 b=C;for(int i=0;i<9;i++)if(s[i].a>.5){float q=0.;for(int j=0;j<9;j++)if(s[j].a>.5)q+=distance(s[i].rgb,s[j].rgb)>.02?1.:0.;if(q<bd){bd=q;b=s[i].rgb;}}C=b;}
 else{int t;if(corpo(p+ivec2(1,0),t)>=5||corpo(p-ivec2(1,0),t)>=5||corpo(p+ivec2(0,1),t)>=5||corpo(p-ivec2(0,1),t)>=5)C=vec3(16,12,36)/255.;}
 vec2 sc=gl_FragCoord.xy/vec2(256,224)*2.-1.;
 if(boost>.01&&n<5){float an=atan(sc.y+.1,sc.x),r=length(sc),c=floor(an*36.),t=fract(h1(vec2(c,1.))+T*3.);if(h1(vec2(c,floor(h1(vec2(c,1.))+T*3.)))>1.-.24*boost&&r>.6+.7*t&&r<.8+.95*t)C=mix(C,vec3(.85,.95,1.),.6);}
 if(rain>.5){float x=float(p.x)+float(p.y)*.22,c=floor(x),q=h1(vec2(c,5.));if(h1(vec2(c,9.))>.90&&fract(float(p.y)/100.+T*(3.+q*2.)+q*7.)<.07+.06*q)C=mix(C,vec3(.6,.85,.95),.5);}
 ivec3 g=ivec3(clamp(C,0.,1.)*31.+.5);C=texelFetch(lut,ivec2(g.r+g.g*32,g.b),0).rgb;
 vec4 h=texelFetch(hud,ivec2(p.x,223-p.y),0);C=mix(C,h.rgb,h.a);ivec3 f=ivec3(clamp(C,0.,1.)*31.+.5);o=vec4(vec3(f*8+f/4)/255.,1);}`;
// paletas (RGB de 15 bits, 5 bits por canal em base 32): cenário de cada pista + sprites comuns
const PAL_S=/*PAL*/["06612517i1c71ca21422423727d2d82ie33636d37d4484fk53555956b5aj5bi64765a66967b68d6em6jt6ju71471577a77b7af7oi84685185988c88d8ci97899e9ae9gp9mu9rua68a7ca8eaafabgapsargb41b47b7abacbbhbcibcjbehbglbiobosbthc8ac8dcbed69d9gdb7dbcdchddhe28e8ae9eeeiegjf26f29f36fdeffgg59g8ag8fgacgaggb3gcagdgghlgmoh8chcehe7hjmhnui9diabiagiciieeifciggigjijiikoikpiqrj46j91jehjknjunkafkbckc9kcfkhakjlkmpl39l6cleclg6lgflhim64mafmcemeamegmjcmmomormtvn47ni6ni7nlgnlko57oedofcoheoiioqsouvpbepl9pnopqtqddqffqh3qhaqhhqkeqrsrg2rherkjrl6rpmrqpruus9bsa8sfcsjfta7tf3thctobtodttsubjue3uibukdul4ulhum5uo6uo7up6uuuviivkdvoivqtvsmvtgvulvunvvrvvv","06612517i1c71ca21422522623727d2ie33633836d39j43944844a47c4fk54b55956956b5aj5em64a64b65b65c66a66b69e69h6ju71471575775d76a77a78e7ci7oi85186e87c88c88d95b96e97f98d98e9bg9fl9gp9ip9mu9rua5aa6ca7fa88a8aa8ga9daphb41b45b47b7eb7gb8eb9cbafbbhbcibcjbosbpsbthc8gc9gd7bd8ddb7dbdddgddhdfidgle28e69e9gebaebhekpf26f28f29f9dfdffdjg66g8bgaggb3gdbgfighlhachd7hffhimhnuicfiihikoikpj66j8aj91jgbjknjoqjunkcdkefkikklpl39lbalf6m64m74mdbmjcmjgmjlmtvn47ngeni6ni8nmmnornsuo58oeaoh5ouvplaponpqtq9cqa4qgaqi4qieql7qmjqrsrg2rhis9bscgskdsqosqrsuuta7tf3tobtpbtsrubjue3uk4ul4um5umcumfuo6uo7up6uqkuuuviivkdvqtvtgvtmvulvunvvrvvv","06612412513414617i1c71c81ca21423523724624725625725826827d2ge2ie33635735835936836d37938938a42644744845846946b47c48b49b4ac4bj4ce4fk54956a56b57a57d58b58e5aj5bd5e85fn66a67769969a69c69e6ac6ce6ef6ju71471572577a78c7ad7be7kc7oi85186988d8ab8ae8cf8fh9999ba9gp9hj9mu9rua7ba87aacabfadcaefafiaqhb41b46b47ba9bcibcjbiobmnbosbthccbcikcqsddeddgddhdfbdfjdjee28e9bea7ec9f26f29ffefghfjlg49gb3gd8geaghlhhbhkphlmhnuhtqiihijmikpj91jf6jf9jknjnpjunk8dkjckkol39l66lmklsum64mehmg6mj8mkgmormtvn47ni6nmcnnnopkouvpi9pj6pqtprsqa5qn8qrsraerg2rikrpps9bsg3sodta7tf3tjatl4to6tobtsstvvubjue3ul4um5uo7up6uriuuuviivkdvqtvtgvulvunvuovvrvvv"]/*FIM*/;
function lutSnes(i){const s=PAL_S[i],d=new Uint8Array(32768*4),pl=[];for(let k=0;k<s.length;k+=3)pl.push([0,1,2].map(j=>parseInt(s[k+j],32)));
 for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){let c=[r,g,b];if(pl.length){let m=1e9;for(const p of pl){const e=3*(p[0]-r)**2+4*(p[1]-g)**2+2*(p[2]-b)**2;if(e<m){m=e;c=p}}}const o=(b*1024+g*32+r)*4;for(let j=0;j<3;j++)d[o+j]=c[j]<<3|c[j]>>2;d[o+3]=255}return d}

// ---------- HUD 256x224 ----------
const OURO=['#ffffff','#fff8b0','#f8d848','#f0a020','#c86010'],GELO=['#ffffff','#e0f8ff','#98e0f8','#50a8e8','#2868b8'],PRATA=['#ffffff','#ffffff','#e0e8f8','#c0c8e0','#a0a8c8'],ROSA=['#ffffff','#ffd8d0','#f88878','#e04048','#981838'],CINZA=['#9098c0','#8088b0','#7078a0','#606890','#505880'],TINTA='#100c28';
const gc=new Map();
function glifo(ch,sx,sy,r){const k=ch+sx+sy+r[1];let g=gc.get(k);if(g)return g;const mk=()=>{const c=document.createElement('canvas');c.width=7*sx+3;c.height=11*sy+4;return c},a=mk(),b=mk(),x=a.getContext('2d'),y=b.getContext('2d'),oy=3*sy+1,cel=[];
 const m=MARK[ch];if(m)for(const[i,j]of m)cel.push([i,j]);else for(let j=0;j<5;j++){const v=parseInt(G[ch][j],32);for(let i=0;i<5;i++)if(v>>(4-i)&1)cel.push([i,j])}
 x.fillStyle=TINTA;for(const[i,j]of cel){x.fillRect(i*sx,oy+j*sy-1,sx+2,sy+3);for(let q=0;q<sy;q++){y.fillStyle=r[clamp((j*sy+q)/(5*sy-1)*4.99|0,0,4)];y.fillRect(1+i*sx,oy+j*sy+q,sx,1)}}g={a,b,oy};gc.set(k,g);return g}
function stxt(c,x,y,s,sx=1,sy=sx,r=PRATA,al=0){s=String(s).normalize('NFD');x=Math.round(x-(al===1?tw(s,sx)/2:al===2?tw(s,sx):0));y|=0;for(const l of['a','b']){let p=x;for(const ch of s){if(MARK[ch]){const g=glifo(ch,sx,sy,r);c.drawImage(g[l],p-6*sx-1,y-g.oy);continue}if(G[ch]){const g=glifo(ch,sx,sy,r);c.drawImage(g[l],p-1,y-g.oy)}p+=6*sx}}}
const sr=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x|0,y|0,w|0,h|0)};
function caixa(c,x,y,w,h,a=.72){sr(c,x+1,y,w-2,h,`rgba(16,16,72,${a})`);sr(c,x,y+1,1,h-2,`rgba(16,16,72,${a})`);sr(c,x+w-1,y+1,1,h-2,`rgba(16,16,72,${a})`)}
function moldura(c,x,y,w,h){sr(c,x-1,y-1,w+2,h+2,TINTA);sr(c,x,y,w,h,'#e8b030');sr(c,x+1,y+1,w-2,h-2,'#985010');sr(c,x+2,y+2,w-4,h-4,'#202850')}
const CR={r:'#981830',R:'#f04848',w:'#d8e0f0',W:'#ffffff',g:'#7888b0',O:'#f88820',y:'#f8d040',Y:'#ffffd0',b:'#2060c8',c:'#48d8f8',C:'#c8f8ff',k:'#404870',G:'#38c850',e:'#a0f890'};
const ICO={missil:['..rr..................','.rRRr.................','..rRwwwwwwwwwwwRRr....','yOrwWWWWWWWWWWWRRRRr..','YOrwwwwwwwwwwwwRRRRRr.','yOrggggggggggggrrrrr..','..rRgggggggggggrrr....','.rRRr.................','..rr..................'],
 foguete:['....yOrwwwwwRRr.......','....YOrWWWWWRRRr......','yOrwwwwwRRr...........','YOrWWWWWRRRr..........','yOrgggggrrr.yOrwwwwRRr','............YOrWWWWRRR','....yOrwwwwwRRr.......','....YOrWWWWWRRRr......','....yOrgggggrrr.......'],
 mina:['..........Oy..........','..........OO..........','.......kkggggkk.......','......kggwwwggkk......','.OOO..kgwWWwgRRk..OOO.','......kggwwggRRk......','.......kkggggkk.......','..........OO..........','..........Oy..........'],
 turbo:['..bbcc....bbcc........','...bbcc....bbcc.......','....bbcC....bbcC......','.....bbcC....bbcC.....','......bccC....bccC....','.....bbcC....bbcC.....','....bbcC....bbcC......','...bbcc....bbcc.......','..bbcc....bbcc........'],
 escudo:['......bbccccccbb......','....bccCCCCccccccb....','...bcCC........cccb...','..bcC............ccb..','..bcC....wWWw....ccb..','..bcc...RWWWWR...ccb..','...bcc.OrgwwgrO.ccb...','....bccc......cccb....','......bbccccccbb......'],
 tremor:['.........ee...........','........eGGe..........','.......eG..Ge.....e...','......eG....G....eGe..','.....eG..e..G...eG.Ge.','.e..eG..eGe.Ge.eG...G.','eGeeG..eG.G..GeG....Ge','GGGG..eG..Ge.GGG.....G','yyyyyyyyyyyyyyyyyyyyyy'],
 piloto:['.....yyyyyyyyyyyy.....','....yOOOOOOOOOOOOy....','....yO..cC..cC..Oy....','....yO..cc..cc..Oy....','....yO..........Oy....','....yO.CCCCCCCC.Oy....','....yOOOOOOOOOOOOy....','.....yyyyyyyyyyyy.....','.......kk....kk.......']};
function icone(c,n,x,y){ICO[n].forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]!=='.'){c.fillStyle=CR[l[i]];c.fillRect(x+i,y+j,1,1)}})}
const CT=['#48d8ff','#f8b828','#38c890','#f05868'];
function miniS(c,x,y,w,todos){const n=TR.N,P=TR.mini;for(const[o,t,f]of[[1,3,TINTA],[0,1,'#f8f8f8']]){c.fillStyle=f;for(let i=0;i<n;i+=2)c.fillRect(Math.round(x+P[i][0]*w)-o,Math.round(y+P[i][1]*w)-o,t,t)}
 if(todos)for(const o of ordem.slice().reverse()){if(o.fora||o.eh)continue;const q=P[wrap(o.s/TR.step|0,n)],a=x+q[0]*w,b=y+q[1]*w;sr(c,a-2,b-2,4,4,TINTA);sr(c,a-1,b-1,2,2,CT[o.team])}
 if(todos&&!eu.fora){const q=P[wrap(eu.s/TR.step|0,n)],a=x+q[0]*w,b=y+q[1]*w;sr(c,a-3,b-3,7,7,TINTA);sr(c,a-2,b-2,5,5,T*4&1?'#ffffff':CT[eu.team])}}
function barra(c,x,y,n,f,seg=4){sr(c,x-1,y-1,n*seg+5,11,TINTA);sr(c,x,y,n*seg+3,9,'#c8d0e8');sr(c,x+1,y+1,n*seg+1,7,'#282850');const q=f>.5?['#d0ffc0','#78f078','#38c850','#209838','#106828']:f>.25?['#ffffd0','#f8e070','#f0b020','#b87010','#784008']:['#ffd8d0','#f88878','#e83840','#a01830','#600c28'];for(let i=0;i<Math.ceil(f*n);i++)q.forEach((k,j)=>sr(c,x+2+i*seg,y+2+j,seg-1,1,k))}
const HS={
 corrida(c){const solo=op.modo===2,pos=ordem.indexOf(eu)+1,vt=clamp(eu.volta0+1,1,VOLTAS);
  if(!solo){stxt(c,12,13,pos,4,4,OURO);stxt(c,37,23,'/'+naves.length,2,2)}stxt(c,12,solo?14:41,'VOLTA '+vt+'/'+VOLTAS,1,1,GELO);
  stxt(c,88,13,fmt(relog),2,2);const m=eu.melhor||rec[recKey()];stxt(c,88,28,(eu.melhor?'MELHOR ':'RECORDE ')+(m?fmt(m):'-:--.--'),1,1,GELO);
  stxt(c,244,13,'ESCUDO',1,1,GELO,2);const f=eu.sh/eu.b.esc;barra(c,188,22,13,f<.25&&(T*6&1)?0:f);
  moldura(c,212,37,32,20);const at=eu.auto>0?'piloto':eu.inv>0?'escudo':eu.arma;if(at){icone(c,at,217,42);const n=eu.auto>0?Math.ceil(eu.auto):eu.inv>0?Math.ceil(eu.inv):eu.qt>1?eu.qt:0;if(n)stxt(c,240,51,n,1,1,OURO,2);stxt(c,244,61,ARM[at],1,1,PRATA,2)}
  caixa(c,8,160,54,54,.6);miniS(c,12,164,46,true);
  stxt(c,218,189,Math.round(eu.v*KMH),3,4,OURO,2);stxt(c,224,203,'KMH',1,1);const vm=CLS[op.cls].v*1.36;for(let i=0;i<16;i++){const h=3+(i>>1),x=172+i*5,on=i/16<eu.v/vm;sr(c,x-1,183-h,6,h+3,TINTA);sr(c,x,184-h,4,h+1,!on?'#383860':i<8?'#48e0f8':i<12?'#f8d848':'#f05040')}
  if(eu.arma==='missil'||eu.arma==='foguete'){const q=alvo(eu);if(q){const p=R.project(posN(q));if(p&&p[1]>40&&p[1]<180){const r=clamp(290/p[2],5,20)|0,a=p[0]|0,b=p[1]|0;for(const[o,k]of[[1,TINTA],[0,T*5&1?'#ff6050':'#ffe060']])for(const i of[-1,1])for(const j of[-1,1]){sr(c,a+i*r-(i>0?4:0)-o,b+j*r-o,5+2*o,1+2*o,k);sr(c,a+i*r-o,b+j*r-(j>0?4:0)-o,1+2*o,5+2*o,k)}}if(travou!==q){travou=q;SOM.fx('trava')}}else travou=0}
  const mis=proj.find(m=>m.t==='missil'&&m.q===eu);if(mis&&(T*8&1))stxt(c,128,150,'MÍSSIL '+Math.max(0,Math.round(dif(eu.s,mis.s))),1,2,ROSA,1);
  if(luz<4.9&&luz>=0){const n=Math.floor(luz);for(let i=0;i<3;i++){const x=95+i*24,on=n>i,k=n>=4?['#d0ffc0','#38c850','#106828']:['#ffd0c0','#f04038','#801028'];sr(c,x-1,52,20,20,TINTA);sr(c,x,53,18,18,'#8890b8');sr(c,x+1,54,16,16,'#282850');sr(c,x+4,56,10,12,on?k[2]:'#181838');sr(c,x+3,57,12,10,on?k[2]:'#181838');if(on){sr(c,x+4,57,10,8,k[1]);sr(c,x+5,58,4,3,k[0])}}
   if(n>=4)stxt(c,128,82,'JÁ',5,5,OURO,1);else if(toque.auto)stxt(c,128,80,'USE OS BOTÕES NA TELA',1,1,PRATA,1);else{stxt(c,128,78,'SETAS: DIRIGIR',1,1,PRATA,1);stxt(c,128,88,'A/D: FREIO AÉREO  ESPAÇO: ARMA',1,1,PRATA,1)}}
  if(msg){const s=tw(msg.t,2)>236?1:msg.g&&tw(msg.t,3)<220?3:2;stxt(c,128,80,msg.t,s,s+(s<3?1:0),msg.g?OURO:GELO,1)}},
 menu(c){hits=[];caixa(c,6,6,160,212);stxt(c,14,16,'GRAU ZERO',2,4,OURO);['#f05040','#f8d848','#48e0f8'].forEach((k,i)=>sr(c,124+i*4,16+i*7,36-i*4,4,k));
  const v={modo:MODOS[op.modo],circ:CIRC[op.circ].nome,nave:NAVES[op.nave].n,cls:CLS[op.cls].n,vis:VIS[op.vis]},lab={modo:'MODO',circ:'PISTA',nave:'NAVE',cls:'CLASSE',vis:'VISUAL'};
  linhas().forEach((l,i)=>{const y=48+i*20,on=sel===i;if(on){sr(c,10,y-2,152,15,'#e8b030');sr(c,11,y-1,150,13,'#a83018')}const r=on?PRATA:GELO;
   if(lab[l]){stxt(c,15,y+3,lab[l],1,1,r);stxt(c,56,y+3,'<',1,1,on?OURO:CINZA);stxt(c,152,y+3,'>',1,1,on?OURO:CINZA);stxt(c,107,y+3,v[l],1,1,on?OURO:PRATA,1);hits.push([10,y-4,96,20,()=>{sel=i;muda(l,-1)}],[106,y-4,56,20,()=>{sel=i;muda(l,1)}])}
   else{stxt(c,15,y+(l==='ir'?1:3),l==='ir'?'LARGAR':'CONTROLES',l==='ir'?2:1,l==='ir'?2:1,l==='ir'?OURO:r);if(l==='ir')stxt(c,154,y+3,'>>>',1,1,OURO,2);hits.push([10,y-4,152,20,()=>{sel=i;acao('ok')}])}});
  stxt(c,15,204,'SOM '+(SOM.on?'LIGADO':'MUDO'),1,1,CINZA);hits.push([10,197,100,18,()=>acao('mudo')]);
  caixa(c,172,6,78,64);miniS(c,185,12,50);const q=rec[recKey()];if(q){caixa(c,172,73,78,22);stxt(c,211,78,'RECORDE',1,1,GELO,1);stxt(c,211,87,fmt(q),1,1,PRATA,1)}
  const n=NAVES[op.nave];caixa(c,172,150,78,68);stxt(c,178,157,n.n,2,2,OURO);[['VEL',(n.vel-.94)/.1],['ACE',(n.ace-.7)/.6],['CUR',(n.man-.75)/.42],['ESC',n.esc/145]].forEach(([a,b],i)=>{const y=174+i*11;stxt(c,178,y,a,1,1,GELO);sr(c,199,y-1,48,7,TINTA);for(let j=0;j<9;j++)sr(c,200+j*5.1,y,4,5,j<Math.round(b*9)?(j<4?'#48e0f8':j<7?'#f8d848':'#f05040'):'#303060')})},
 ajuda(c){caixa(c,8,8,240,208,.86);stxt(c,18,18,'CONTROLES',2,3,OURO);[['SETAS ESQ/DIR','DIRIGIR'],['CIMA OU W','ACELERAR'],['BAIXO OU S','FREAR'],['A E D','FREIO AÉREO: CURVAS'],['ESPAÇO','USAR ARMA'],['F OU SHIFT','ABSORVER: +ESCUDO'],['V','TROCAR O VISUAL'],['P OU ESC','PAUSA'],['M','SOM']].forEach(([a,b],i)=>{stxt(c,18,42+i*12,a,1,1,GELO);stxt(c,112,42+i*12,b)});
  sr(c,18,152,220,1,'#e8b030');['SETA NO CHÃO: IMPULSO','LOSANGO NO CHÃO: ARMA','FAIXA VERDE: RECARREGA O ESCUDO'].forEach((t,i)=>stxt(c,18,159+i*12,t));this.bts(c,196,[['VOLTAR','ok']]);hits=[[0,0,256,224,()=>acao('ok')]]},
 bts(c,y,l){hits=[];const lw=66,g=8,x0=128-(l.length*lw+(l.length-1)*g)/2;l.forEach(([t,a],i)=>{const x=x0+i*(lw+g);moldura(c,x,y,lw,15);if(!i)sr(c,x+2,y+2,lw-4,11,'#a83018');stxt(c,x+lw/2,y+5,t,1,1,i?PRATA:OURO,1);hits.push([x-3,y-4,lw+6,24,()=>acao(a)])})},
 pausa(c){caixa(c,14,74,228,74,.86);stxt(c,128,86,'PAUSA',4,4,OURO,1);this.bts(c,122,[['CONTINUAR','ok'],['REINICIAR','refaz'],['MENU','sair']])},
 fim(c){caixa(c,8,8,240,208,.82);const cf=camp?.fim,p=ordem.indexOf(eu)+1,sub=CIRC[op.circ].nome+' / '+CLS[op.cls].n;
  if(op.modo===2){stxt(c,18,18,'CONTRA O TEMPO',2,3,OURO);stxt(c,18,40,sub,1,1,GELO);[['TOTAL',eu.fora?0:eu.fim],['MELHOR VOLTA',eu.melhor],['RECORDE',rec[recKey()]]].forEach(([a,b],i)=>{stxt(c,18,66+i*28,a,1,1,GELO);stxt(c,238,62+i*28,b?fmt(b):'-:--.--',3,3,PRATA,2)});if(novoRec)stxt(c,128,152,'NOVO RECORDE',2,3,OURO,1)}
  else{const l=cf?[...result].sort((a,b)=>camp.p[b.o.id]-camp.p[a.o.id]):result;stxt(c,18,19,cf?'RESULTADO FINAL':eu.fora?'ELIMINADO':p===1?'VITÓRIA':p+'. LUGAR',2,3,OURO);stxt(c,18,39,cf?'CAMPEONATO / '+CLS[op.cls].n:sub,1,1,GELO);
   l.forEach((r,i)=>{const y=52+i*17,m=r.o.eh;if(m){sr(c,14,y-3,228,14,'#e8b030');sr(c,15,y-2,226,12,'#a83018')}stxt(c,20,y+2,i+1,1,1,OURO);sr(c,33,y+1,8,7,TINTA);sr(c,34,y+2,6,5,CT[r.o.team]);stxt(c,46,y+2,NAVES[r.o.team].n+(m?' - VOCÊ':''));if(!cf)stxt(c,196,y+2,r.t?fmt(r.t):'FORA',1,1,PRATA,2);if(camp)stxt(c,238,y+2,camp.p[r.o.id]+' PT',1,1,OURO,2)})}
  this.bts(c,196,camp?[[camp.i<2?'PRÓXIMA':cf?'MENU':'FINAL','ok']]:[['MENU','ok'],['REPETIR','refaz']])}};
