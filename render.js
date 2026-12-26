// WebGL2: geometria em 640x430 -> luminância -> dither 1-bit (duas cores) -> ampliação sem suavizar.
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform int A;uniform float T;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.7);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec3 m;
uniform mat4 VP,M;uniform float qs,len;out vec3 vn,wp,op,on;out vec2 vuv;flat out vec3 vm;
void main(){vec4 w=M*vec4(p,1.);
 if(qs>=0.&&(m.x==1.||m.x==2.||m.x==10.)){float s=m.x==1.?uv.y:uv.x,d=mod(s-qs+len*.5,len)-len*.5;w.y+=2.8*exp(-d*d/70.);}
 wp=w.xyz;vn=mat3(M)*n;op=p;on=n;vuv=uv;vm=m;gl_Position=VP*w;}`;
const FS=HEAD+`in vec3 vn,wp;in vec2 vuv;flat in vec3 vm;uniform vec3 cam;uniform sampler2D atlas;uniform float ID;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float bar(float x,float w){float f=fwidth(x),d=abs(fract(x)-.5);return mix(clamp((w*.5-d)/max(f,1e-4)+.5,0.,1.),w,smoothstep(.35,.9,f));}
float st(float e,float x){return clamp((x-e)/max(fwidth(x),1e-4)+.5,0.,1.);}
void main(){
 vec3 n=normalize(vn);int m=int(vm.x+.5);float dist=length(wp-cam),em=0.,L,b=vm.y;
 vec3 sun=A==0?normalize(vec3(.35,.42,-.8)):A==1?normalize(vec3(-.7,.5,-.35)):normalize(vec3(-.4,.8,.3));
 float df=max(dot(n,sun),0.),lit=A==0?.22+.85*df+.12*n.y:A==1?.05+1.25*df:.16+.42*df+.10*n.y;
 L=b*lit;vec2 u=vuv;
 if(m==1){float a=abs(u.x),seam=bar(u.y/6.,.05),band=bar(u.y/24.,.5);
  float edge=st(6.7,a)*(1.-st(7.15,a)),mid=(1.-st(.13,a))*bar(u.y/12.,.45),ln=(1.-st(.05,abs(a-3.6)));
  float chev=st(7.35,a)*bar((u.y+a*2.)/2.4,.5);
  L=(A==0?mix(.17,.30,band):A==1?mix(.10,.22,band):mix(.07,.17,band))-.12*seam;L-=.05*(1.-smoothstep(1.5,3.4,a));L=mix(L,.03,ln);L=mix(L,1.,max(edge,mid));L=mix(L,chev,st(7.35,a));L*=A==0?.75+.35*lit:.95;
  if(A==2){float rf=pow(1.-max(dot(normalize(cam-wp),n),0.),3.);L+=rf*.35*no(wp.xz*.3);}
 }else if(m==2){float s=bar((u.x+u.y*1.6)/4.,.5),zone=step(.45,h1(vec2(floor(u.x/48.),3.)));
  L=mix((A==0?.55:.45)*lit+.08,mix(.05,.95,s),zone*st(.2,u.y)*(1.-st(.78,u.y)));
 }else if(m==10){L=1.;em=.5;}
 else if(m==3){float k=floor(vm.z*255.+.5),t=mod(k,3.);vec2 c=t<.5?vec2(2.6,3.4):t<1.5?vec2(1.9,8.):vec2(7.,3.);vec2 q=u/c,id=floor(q);
  float w=bar(q.x,t>1.5?.86:.5)*bar(q.y,t>.5&&t<1.5?.8:.42),r=h1(id+k*7.3),near=1.-smoothstep(.4,.9,max(fwidth(q.x),fwidth(q.y)));
  float on=step(A==0?.7:.6,r);L=L*.8;L=mix(L,mix(L*.35,1.,on),w*near);L*=1.-.12*(1.-near);if(A==2)L+=.10*(1.-near);
 }else if(m==4){L=1.;em=1.;}
 else if(m==5){L=st(.5,texture(atlas,u).r);em=.7;}
 else if(m==6){float y=u.y*1.25-abs(u.x)*.8-T*2.6,s=bar(y,.5),fr=max(st(.9,abs(u.x)),max(1.-st(.1,u.y),st(2.3,u.y)));L=mix(s,1.,fr);em=.5;}
 else if(m==7){vec2 q=u/36.;float g=max(bar(q.x,.05),bar(q.y,.05));L=A==0?.22+g*.4:A==1?.12+.22*no(u*.02)+.06*no(u*.15):.05+g*.3;}
 else if(m==8){float r=bar(u.y/12.,.12),p=bar(u.y/12.+.5,.03),sd=bar(u.x,.92);L=max(r,(.16+.12*mod(floor(u.x),2.)-p*.12)*sd);if(r>.5)em=.6;}
 else if(m==9){float p=bar(u.y/1.3,.07);L=L*(1.-.85*p);L=clamp(L*(A==2?1.7:1.35)+.08,0.,1.);}
 else if(m==11){L=0.;em=.3;}
 else if(m==12){vec2 q=abs(vec2(u.x,u.y/1.2-1.));float r=q.x+q.y,s=bar(r*2.-T*1.5,.5),fr=max(st(.88,q.x),st(.92,q.y));L=max(mix(0.,s,1.-st(.8,r)),fr);em=.5;}
 else if(m==13){vec2 q=vec2(u.x*1.05+.0,fract(u.y)*2.-1.);float a=max(abs(q.x),abs(q.y)),i=min(abs(q.x),abs(q.y)),pl=(1.-st(.62,a))*(1.-st(.2,i));float on=step(.35,fract(u.y*.0+floor(u.y)*.25-T*2.));L=max(max(pl*on,pl*.45),st(.93,abs(u.x)));em=.5;}
 else if(m==14){vec2 q=floor(u);L=mod(q.x+q.y,2.);em=.4;}
 else if(m==15){float r=abs(dot(n,normalize(cam-wp)));ivec2 g=ivec2(gl_FragCoord.xy);if(r>.2&&((g.x+g.y*2+int(T*40.))&7)!=0)discard;L=1.;em=.9;}
 else if(m==16){float y=u.y*.22+no(wp.xz*.05)*2.;L*=.78+.3*step(.5,fract(y))+.25*(no(wp.xy*.3+wp.z*.2)-.5);}
 else if(m==18){float r=length(u);if(r>1.)discard;L=b*(1.-.6*r);em=.9;}
 float fc=A==0?.62:A==1?.26:.24,fd=A==0?430.:A==1?620.:360.;
 L=mix(L,fc,(1.-exp(-dist/fd))*(em>.2?.6:.96));
 o0=vec4(L,ID>0.?ID:vm.z,em,1.);o1=vec4(n*.5+.5,1.);}`;
const QV=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const PS=HEAD+`uniform sampler2D g0,g1,gd,hud;uniform vec2 R;uniform vec3 cR,cU,cF,sunA,dark,light;uniform vec2 tf;uniform float boost,rain;out vec4 o;
float bay(ivec2 p){int v=0;for(int i=0;i<3;i++){int x=p.x>>i&1,y=p.y>>i&1;v=v|((((x^y)<<1)|y)<<(2*(2-i)));}return(float(v)+.5)/64.;}
float fbm(vec2 p){return no(p)*.5+no(p*2.1+7.)*.27+no(p*4.3+3.)*.15+no(p*9.1)*.08;}
float skyline(float az,float sc,float sd){float c=floor(az*sc);return .018+.085*pow(h1(vec2(c,sd)),2.2);}
float sky(vec3 d){float el=d.y,az=atan(d.x,d.z);vec3 s=normalize(sunA);vec3 sr=normalize(cross(vec3(0,1,0),s)),su=cross(s,sr);float ds=dot(d,s);vec2 q=vec2(dot(d,sr),dot(d,su))/max(ds,.01);float r=ds>0.?length(q):9.;
 if(A==0){float L=.92-smoothstep(-.02,.75,el)*.86;float c=fbm(vec2(az*2.2,el*13.+1.));L+=smoothstep(.48,.72,c)*.34*(1.-smoothstep(.1,.6,el))-.16*smoothstep(.5,.3,c);
  L+=.35*exp(-max(r-.3,0.)*5.);if(r<.3){L=1.;float y=q.y/.3;if(y<.25&&fract(y*4.5)<.12+(.25-y)*.38)L=.52;}
  if(el<skyline(az,30.,4.)*1.7)L=.52;if(el<skyline(az,52.,9.))L=.36;return L;}
 if(A==1){float L=max(0.,.50-el*1.9);L*=.7+.6*fbm(vec2(az*3.,el*14.));vec2 c=vec2(az*150.,el*150.),i=floor(c);if(h1(i)>.988&&el>.05)L=1.;
  vec2 e=vec2(q.x*.94+q.y*.35,q.y*.94-q.x*.35);bool fr=r<.27&&e.y>0.;
  if(r<.27){vec3 nn=vec3(q/.27,sqrt(max(0.,1.-r*r/.0729)));float l=dot(nn,normalize(vec3(-.7,.45,.45)));float bd=fbm(vec2(e.x*2.,e.y*30.));L=clamp(l*1.25-.02-bd*.35*step(.0,l),0.,1.);}
  float g=length(vec2(e.x,e.y*5.5));if(!fr){if(g>.40&&g<.46)L=.85;else if(g>=.475&&g<.55)L=.6;else if(g>=.46&&g<.475||g>.37&&g<=.40&&r<.27)L=0.;}
  float k=.03+.12*fbm(vec2(az*4.,1.))+.03*no(vec2(az*40.,2.));if(el<k)L=.12+.1*step(.5,no(vec2(az*30.,el*60.)));return L;}
 float L=max(.03,.50-el*1.5)*(.6+.8*fbm(vec2(az*3.,el*7.-T*.03)));float k=skyline(az,46.,1.)*1.9;if(el<k){L=.05;vec2 w=vec2(az*300.,el*300.);if(h1(floor(w))>.84&&fract(w.x)<.6&&fract(w.y)<.6)L=.95;}
 float bm=abs(sin(az*3.+sin(T*.25)*1.2+el*.6));if(bm<.03*(.3+el)&&el>k)L+=.28;return L;}
float D(ivec2 p){return texelFetch(gd,clamp(p,ivec2(0),ivec2(R)-1),0).r;}
float Z(float d){return 700./(1400.-d*1399.5);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 h=texelFetch(hud,ivec2(p.x,int(R.y)-1-p.y),0);
 float b;if(h.a>.5){b=step(.5,h.r);o=vec4(mix(dark,light,b),1);return;}
 vec4 a=texelFetch(g0,p,0);float d=D(p),L=a.r;bool sk=d>=.999999;vec2 sc=gl_FragCoord.xy/R*2.-1.,q=sc*tf;
 if(sk)L=sky(normalize(cF+cR*q.x+cU*q.y));
 float z=Z(d),far=0.,nearr=0.,cre=0.,di=0.;ivec2 O[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));vec3 n=texelFetch(g1,p,0).xyz;
 for(int i=0;i<4;i++){ivec2 e=clamp(p+O[i],ivec2(0),ivec2(R)-1);float dd=D(e),zz=Z(dd),dz=zz-z,th=.35+.10*min(z,zz);bool pl=abs(dd+D(p-O[i])-2.*d)<.12*(1.-d);
  if(dz>th&&!pl)far=1.;if(-dz>th&&!pl)nearr=1.;
  if(!sk&&dd<.999999&&dz>=0.){if(distance(n,texelFetch(g1,e,0).xyz)>.16)cre=1.;if(abs(a.g-texelFetch(g0,e,0).g)>.002)di=1.;}}
 float em=sk?0.:a.b;
 L=clamp((L-.5)*1.15+.5,0.,1.);b=step(bay(p),L);if(em>.65&&em<.75)b=step(.5,L);
 if(!sk&&em<.2&&z<150.){if(far>.5||((cre>.5||di>.5)&&z<45.))b=L<.24?1.:0.;}
 if(nearr>.5&&z<1e4&&em<.2)b=0.;
 if(boost>.01){float an=atan(sc.y+.1,sc.x),r=length(sc),c=floor(an*70.);float t=fract(h1(vec2(c,1.))+T*3.);if(h1(vec2(c,floor(h1(vec2(c,1.))+T*3.)))>1.-.22*boost&&r>.55+.7*t&&r<.75+.95*t)b=1.;}
 if(rain>.5&&z>6.){float x=float(p.x)+float(p.y)*.22,c=floor(x/2.),s=h1(vec2(c,5.));if(fract(x*.5)<.5&&h1(vec2(c,9.))>.86&&fract(float(p.y)/170.+T*(3.+s*2.)+s*7.)<.07+.06*s)b=1.;}
 o=vec4(mix(dark,light,b),1);}`;

function Renderer(cv){const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const c={};return{p,u:n=>c[n]??(c[n]=gl.getUniformLocation(p,n))}};
 const G1=prog(VS,FS),P1=prog(QV,PS);let GS,PS1,PS2,PL,PF,GD,PB,PG,S2=null;
 const buf=d=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);[[3,0],[3,3],[2,6],[3,8]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,ST*4,o*4)});return{v,b,n:d?d.length/ST:0}};
 const fill=(b,d,u)=>{gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.bufferData(gl.ARRAY_BUFFER,d,u);b.n=d.length/ST};
 const WD=buf(null),MS={nave:[0,1,2,3].map(v=>buf(shipMesh(v))),fogo:buf(flameMesh()),missil:buf(missileMesh()),mina:buf(mineMesh()),bolha:buf(bubbleMesh())},DY=buf(null),QU=gl.createVertexArray();
 const tex=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);f&&f();return t};
 const ac=document.createElement('canvas');ac.width=ac.height=512;{const c=ac.getContext('2d');BR.forEach((s,i)=>{const y=i*64,inv=i%2;c.fillStyle=inv?'#fff':'#000';c.fillRect(0,y,512,64);c.fillStyle='#fff';if(!inv){c.fillRect(0,y,512,4);c.fillRect(0,y+60,512,4)}const sx=Math.min(12,(430/(s.length*6))|0);text(c,256-tw(s,sx)/2,y+14,s,sx,7,inv?'#000':'#fff')})}
 const atl=tex(()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ac);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)});
 const mk=f=>tex(()=>gl.texStorage2D(gl.TEXTURE_2D,1,f,W,H)),c0=mk(gl.RGBA8),c1=mk(gl.RGBA8),dp=mk(gl.DEPTH_COMPONENT24),fin=mk(gl.RGBA8),fb=gl.createFramebuffer(),f2=gl.createFramebuffer();
 const att=(a,t)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,a,gl.TEXTURE_2D,t,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);att(gl.COLOR_ATTACHMENT0,c0);att(gl.COLOR_ATTACHMENT1,c1);att(gl.DEPTH_ATTACHMENT,dp);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.bindFramebuffer(gl.FRAMEBUFFER,f2);att(gl.COLOR_ATTACHMENT0,fin);
 const hc=document.createElement('canvas');hc.width=W;hc.height=H;const hx=hc.getContext('2d',{willReadFrequently:true}),ht=tex();
 const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 let VPm=null,sn=false,SK=2,nivel=2;
 // alvos do visual SNES, criados só quando ele é usado; nivel: 2 = completo, 1 = uma amostra por pixel (SK), 0 = também sem reflexo e com menos amostras de luz
 function alvosSnes(){if(!GS){GS=prog(VS,FS_S);PF=prog(QV,SUAVE_S);GD=prog(VS,FSD);PG=prog(QV,BORRA_S);const hc=document.createElement('canvas');hc.width=SW;hc.height=SH;S2={lz:alvo(SW,SH),l2:alvo(SW,SH),luts:[],rel:relevoTex(),hc,hx:hc.getContext('2d',{willReadFrequently:true}),ht:tex(),fb:gl.createFramebuffer(),f1:gl.createFramebuffer(),som:mapaSombra(2048),bl:[2,4,8].map(d=>[0,1].map(()=>alvo(SW/d|0,SH/d|0,gl.LINEAR))),rf:alvo(SW,SH,gl.LINEAR),r0:alvo(SW,SH),rd:tex(()=>gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SW,SH))};gl.bindFramebuffer(gl.FRAMEBUFFER,S2.r0.b);att(gl.DEPTH_ATTACHMENT,S2.rd)}
  const q=S2;if(q.nv!==nivel){q.nv=nivel;PS2=prog(QV,RES_S(SK));PS1=prog(QV,SKY_S(SK));PL=prog(QV,LUZ_S(SK,SOMBRA,nivel<1));PB=prog(QV,BRILHO_S(SK));for(const n of['c0','c1','d','cor'])if(q[n])gl.deleteTexture(q[n]);const mt=f=>tex(()=>gl.texStorage2D(gl.TEXTURE_2D,1,f,SW*SK,SH*SK));q.c0=mt(gl.RGBA8);q.c1=mt(gl.RGBA8);q.d=mt(gl.DEPTH_COMPONENT24);q.cor=mt(gl.RGBA8);
   gl.bindFramebuffer(gl.FRAMEBUFFER,q.fb);att(gl.COLOR_ATTACHMENT0,q.c0);att(gl.COLOR_ATTACHMENT1,q.c1);att(gl.DEPTH_ATTACHMENT,q.d);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.bindFramebuffer(gl.FRAMEBUFFER,q.f1);att(gl.COLOR_ATTACHMENT0,q.cor)}return q}
 const alvo=(w,h,fil=gl.NEAREST,f=gl.RGBA8)=>{const t=tex(()=>{gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,fil)}),b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);att(gl.COLOR_ATTACHMENT0,t);return{t,b,w,h}},para=a=>{gl.bindFramebuffer(gl.FRAMEBUFFER,a.b);gl.viewport(0,0,a.w,a.h)},cheia=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 function mapaSombra(n){const t=tex(()=>gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n)),b=gl.createFramebuffer(),c=gl.createSampler();gl.bindFramebuffer(gl.FRAMEBUFFER,b);att(gl.DEPTH_ATTACHMENT,t);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  // o mesmo mapa é lido de dois jeitos: comparado (penumbra) e como profundidade (busca de quem faz a sombra)
  for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(c,k,v);return{t,b,c,n}}
 // matriz ortográfica da luz, presa à grade de texels para a sombra não tremer
 function matLuz(c,n){const l=LUZDIR[c.amb],z=l.map(v=>-v),x=norm(cross([0,1,0],z)),y=cross(z,x),h=norm([c.F[0],0,c.F[2]]),p=add(c.eye,h,SR*.72),t=2*SR/n,a=Math.round(dot(p,x)/t)*t,b=Math.round(dot(p,y)/t)*t,d=dot(p,z),s=1/SR,k=2/SP;return new Float32Array([x[0]*s,y[0]*s,z[0]*k,0,x[1]*s,y[1]*s,z[1]*k,0,x[2]*s,y[2]*s,z[2]*k,0,-a*s,-b*s,-d*k,1])}
 function relevoTex(){const t=gl.createTexture(),e=gl.getExtension('EXT_texture_filter_anisotropic'),A=gl.TEXTURE_2D_ARRAY;gl.bindTexture(A,t);gl.texImage3D(A,0,gl.RGBA8,TXN,TXN,4,0,gl.RGBA,gl.UNSIGNED_BYTE,texturas());gl.generateMipmap(A);gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(A,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(e)gl.texParameterf(A,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
 const lut=(q,i)=>q.luts[i]??(q.luts[i]=tex(()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,32,0,gl.RGBA,gl.UNSIGNED_BYTE,lutSnes(i))));
 const liga=(p,l)=>l.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u(n),i)});
 return{gl,meshes:MS,get hud(){return sn?alvosSnes().hx:hx},
  visual(v){sn=!!v;if(sn)alvosSnes()},
  get nivel(){return nivel},leve(){if(nivel>0){nivel--;SK=1}},
  loadWorld(){fill(WD,worldMesh(),gl.STATIC_DRAW)},
  // cena: {eye,F,up,fov,t,pal,amb,sun,quake,boost,rain,objs:[[malha,matriz,id]],dyn:[...]}
  draw(c){const F=c.F,Rr=norm(cross(F,c.up)),U=cross(Rr,F),e=c.eye,fy=Math.tan(c.fov/2),fx=fy*W/H,n=.5,fa=1400,k=(fa+n)/(fa-n),kk=-2*fa*n/(fa-n);
   const VP=VPm=new Float32Array([Rr[0]/fx,U[0]/fy,F[0]*k,F[0],Rr[1]/fx,U[1]/fy,F[1]*k,F[1],Rr[2]/fx,U[2]/fy,F[2]*k,F[2],-dot(Rr,e)/fx,-dot(U,e)/fy,-dot(F,e)*k+kk,-dot(F,e)]);
   fill(DY,new Float32Array(c.dyn),gl.DYNAMIC_DRAW);
   const q=sn?alvosSnes():null,G1_=sn?GS:G1;let LM;
   if(sn){const S=q.som;LM=matLuz(c,S.n);gl.bindFramebuffer(gl.FRAMEBUFFER,S.b);gl.viewport(0,0,S.n,S.n);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(GD.p);gl.uniformMatrix4fv(GD.u('VP'),false,LM);gl.uniform1f(GD.u('qs'),c.quake);gl.uniform1f(GD.u('len'),TR.len);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    const so=(b,M)=>{gl.uniformMatrix4fv(GD.u('M'),false,M);gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n)};so(WD,I);for(const o of c.objs)if(o[0]!==MS.fogo&&o[0]!==MS.bolha)so(o[0],o[1]);gl.disable(gl.POLYGON_OFFSET_FILL)}
   // desenha toda a geometria; w,h: tamanho do alvo; mv: matriz de visão; olho: posição da câmera
   const cena3d=(b,w,h,mv,olho,espelhada)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(G1_.p);
    gl.uniform1i(G1_.u('A'),c.amb);gl.uniform1f(G1_.u('T'),c.t);gl.uniform1f(G1_.u('qs'),c.quake);gl.uniform1f(G1_.u('len'),TR.len);gl.uniform3fv(G1_.u('cam'),olho);gl.uniformMatrix4fv(G1_.u('VP'),false,mv);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atl);gl.uniform1i(G1_.u('atlas'),0);
    if(sn){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,q.rel);gl.uniform1i(G1_.u('relevo'),1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,espelhada?null:q.rf.t);gl.uniform1i(G1_.u('rfl'),2);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(G1_.u('RP'),espelhada?1:0);gl.uniform3fv(G1_.u('pP'),c.plano[0]);gl.uniform3fv(G1_.u('pN'),c.plano[1]);gl.uniform2f(G1_.u('RR'),nivel?w:0,h);gl.uniform3fv(G1_.u('key'),norm(add([-F[0]*.55,.80,-F[2]*.55],Rr,-.50)))}
    const go=(b,M,id,tm)=>{if(!b.n)return;if(sn)gl.uniform1i(G1_.u('TM'),tm||0);gl.uniformMatrix4fv(G1_.u('M'),false,M);gl.uniform1f(G1_.u('ID'),id);gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n)};
    go(WD,I,0);go(DY,I,0);for(const o of c.objs)go(o[0],o[1],o[2]||0,o[3])};
   // céu + luz sobre a geometria já desenhada; ex,ey,ez: eixos da câmera
   const compoe=(cor,g0,g1,gd,w,h,ex,ey,ez,li)=>{gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(QU);gl.bindFramebuffer(gl.FRAMEBUFFER,cor);gl.viewport(0,0,w,h);gl.useProgram(PS1.p);liga(PS1,[['g0',g0],['g1',g1],['gd',gd],['lz',q.l2.t]]);const u=n=>PS1.u(n);gl.uniform1i(u('LI'),li);gl.uniform1i(u('A'),c.amb);gl.uniform1f(u('T'),c.t);gl.uniform2f(u('R'),w,h);gl.uniform3fv(u('cR'),ex);gl.uniform3fv(u('cU'),ey);gl.uniform3fv(u('cF'),ez);gl.uniform2f(u('tf'),fx,fy);gl.uniform3fv(u('sunA'),c.sun);cheia()};
   if(sn&&nivel){const E=espelho(...c.plano);cena3d(q.r0.b,SW,SH,mul4(VP,E.mat),E.ponto(e),true);compoe(q.rf.b,q.r0.t,q.c1,q.rd,SW,SH,E.dir(Rr),E.dir(U),E.dir(F),0)}
   cena3d(sn?q.fb:fb,sn?SW*SK:W,sn?SH*SK:H,VP,e,false);
   if(sn){gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(QU);
    const nv=new Float32Array(32);c.naves.slice(0,8).forEach((p,i)=>nv.set(p,i*4));
    para(q.lz);gl.useProgram(PL.p);liga(PL,[['gd',q.d],['g1',q.c1]]);gl.uniform3fv(PL.u('cam'),e);gl.uniform3fv(PL.u('cR'),Rr);gl.uniform3fv(PL.u('cU'),U);gl.uniform3fv(PL.u('cF'),F);gl.uniform2f(PL.u('tf'),fx,fy);gl.uniform4fv(PL.u('nv'),nv);gl.uniformMatrix4fv(PL.u('LM'),false,LM);gl.uniform1f(PL.u('ab'),c.amb===2?1.8:1);[['sm',2,q.som.c],['sd',3,null]].forEach(([n,i,s])=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q.som.t);gl.bindSampler(i,s);gl.uniform1i(PL.u(n),i)});cheia();gl.bindSampler(2,null);
    para(q.l2);gl.useProgram(PF.p);liga(PF,[['lz',q.lz.t]]);cheia();compoe(q.f1,q.c0,q.c1,q.d,SW*SK,SH*SK,Rr,U,F,1);
    // bloom: extrai os emissivos e borra em três tamanhos
    const B=q.bl;para(B[0][0]);gl.useProgram(PB.p);liga(PB,[['src',q.cor],['g0',q.c0],['gd',q.d]]);cheia();gl.useProgram(PG.p);
    const borra=(de,pa,x,y)=>{para(pa);liga(PG,[['src',de.t]]);gl.uniform2f(PG.u('RB'),pa.w,pa.h);gl.uniform2f(PG.u('d'),x/de.w,y/de.h);cheia()};B.forEach(([a,b],i)=>{if(i)borra(B[i-1][0],a,.5,.5);borra(a,b,1,0);borra(b,a,0,1)});
    gl.bindFramebuffer(gl.FRAMEBUFFER,f2);gl.viewport(0,0,SW,SH);const l=lut(q,c.amb);gl.useProgram(PS2.p);liga(PS2,[['src',q.cor],['lut',l],['b1',B[0][0].t],['b2',B[1][0].t],['b3',B[2][0].t],['hud',q.ht]]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,q.hc);gl.uniform1f(PS2.u('T'),c.t);gl.uniform1f(PS2.u('boost'),c.boost);gl.uniform1f(PS2.u('rain'),c.rain);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f2);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,SW,SH,0,0,cv.width,cv.height,gl.COLOR_BUFFER_BIT,gl.NEAREST);return}
   gl.bindFramebuffer(gl.FRAMEBUFFER,f2);gl.disable(gl.DEPTH_TEST);gl.useProgram(P1.p);[c0,c1,dp,ht].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(P1.u(['g0','g1','gd','hud'][i]),i)});gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,hc);
   gl.uniform1i(P1.u('A'),c.amb);gl.uniform1f(P1.u('T'),c.t);gl.uniform2f(P1.u('R'),W,H);gl.uniform3fv(P1.u('cR'),Rr);gl.uniform3fv(P1.u('cU'),U);gl.uniform3fv(P1.u('cF'),F);gl.uniform2f(P1.u('tf'),fx,fy);gl.uniform3fv(P1.u('sunA'),c.sun);gl.uniform3fv(P1.u('dark'),c.pal[0]);gl.uniform3fv(P1.u('light'),c.pal[1]);gl.uniform1f(P1.u('boost'),c.boost);gl.uniform1f(P1.u('rain'),c.rain);
   gl.bindVertexArray(QU);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f2);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);gl.blitFramebuffer(0,0,W,H,0,0,cv.width,cv.height,gl.COLOR_BUFFER_BIT,gl.NEAREST)},
  project(p){const v=VPm;if(!v)return null;const w=v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15];if(w<1)return null;return[((v[0]*p[0]+v[4]*p[1]+v[8]*p[2]+v[12])/w*.5+.5)*W,(.5-(v[1]*p[0]+v[5]*p[1]+v[9]*p[2]+v[13])/w*.5)*H,w]}}}
