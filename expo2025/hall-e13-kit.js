// E13 専用の部材と室内の仕上げ。頂点は建物の軸 (a, 高さ, b) で受け取り、57区画の局所座標へ回して格納する。
// 一種類の不透明材をすべての部材で共用し、U.x の番号で仕上げを分ける。共有の光源・画像だけを読み、画像は増やさない。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
const C=Math.cos(.06223),S=Math.sin(.06223)
// 仕上げの番号。0〜7 は共用材の別の分岐に掛からない範囲、屋外の面は共用の日射をそのまま使う。
export const F={outside:0,wood:1,cloth:2,tile:3,metal:4,lamp:5,wall:6,ceiling:7,lacquer:9,lattice:10,board:12,screen:13,blind:14,gold:15}
const weather='if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);'
const inside=`
  // ギャラリー EAST の室内光。広場側・西・海側のガラスからの空の光と、白い天井の灯具を分けて足す。
  // 照度の実測値はない。会期中の写真の明るさの順に合わせた近似。
  // 微分は分岐の前で一度だけ取る（WebGPU では分岐の中で使えない）。
  vec2 o13=P.xz-vec2(286.008,253.556);
  vec2 l13=vec2(dot(o13,vec2(-.88448605,.46656664)),dot(o13,vec2(-.46656664,-.88448605)));
  vec2 q13=vec2(l13.x*.998064+l13.y*.062190,l13.y*.998064-l13.x*.062190);
  vec2 fq13=max(fwidth(q13),vec2(.00001));
  float fs13=max(fwidth(q13.x+q13.y),.00001),fy13=max(fwidth(P.y),.00001);
  if(U.x>.5){
  vec2 m13=vec2(dot(n.xz,vec2(-.88448605,.46656664)),dot(n.xz,vec2(-.46656664,-.88448605)));
  vec2 k13=vec2(m13.x*.998064+m13.y*.062190,m13.y*.998064-m13.x*.062190);
  float day13=(1.-night)*(1.-.42*dusk*(1.-night));
  float north13=exp(-.135*max(0.,14.3-q13.y))*(.50+.50*max(0.,k13.y)+.12*max(0.,n.y));
  float west13=exp(-.150*max(0.,32.6-q13.x))*(.46+.54*max(0.,k13.x)+.12*max(0.,n.y))*smoothstep(1.,6.5,q13.y);
  float sea13=exp(-.260*max(0.,q13.y+5.1))*(.46+.54*max(0.,-k13.y)+.10*max(0.,n.y))*(1.-smoothstep(20.5,24.,q13.x));
  vec3 sky13=mix(vec3(.90,.97,1.05),vec3(1.12,.84,.66),dusk)*(north13*.62+west13*.58+sea13*.44)*day13;
  // ダクトは 2.45m 間隔。灯りの溜まりは床と台の上だけに弱く出す。
  float row13=(q13.y-.60)/2.475;
  float pool13=.5+.5*cos(6.283185*row13)*(1.-smoothstep(9.0,10.4,q13.y));
  pool13*=.72+.28*cos(4.42*q13.x+1.7*floor(row13+.5));
  float down13=max(0.,n.y)*.20*pool13+.10*max(0.,n.y)+.09*(1.-abs(n.y));
  vec3 lamp13=mix(vec3(1.,.968,.915),vec3(1.03,.960,.868),night)*(.62+.13*night+down13*1.25+.06*max(0.,-n.y));
  // 茶の床から壁の裾と天井へ返る色
  vec3 floor13=vec3(.105,.078,.062)*max(0.,-n.y)+vec3(.040,.028,.020)*(1.-smoothstep(.0,1.3,P.y))*(1.-abs(n.y));
  vec3 room13=sky13+lamp13+floor13;
  // 隅と幅木まわりの陰
  float side13=min(min(abs(q13.x-13.78),abs(q13.y+5.1)),abs((q13.y+3.62)*.7927-(q13.x-21.68)*.6096)+step(q13.x,21.6)*9.);
  float corner13=1.-.15*exp(-3.4*side13)*(1.-step(.5,abs(k13.x)+abs(k13.y)));
  corner13*=1.-.13*exp(-6.*max(0.,P.y-.02))*(1.-abs(n.y));
  float edge13=pow(1.-abs(clamp(dot(n,view),-1.,1.)),4.);
  float grit13=sampleGrit.r-.5;
  vec3 f13=col*room13*corner13;
  vec2 wall13=vec2(mix(q13.x,q13.y,step(.7071,abs(k13.x))),P.y);
  if(U.x<1.5){
    // 白木の角材。U.y が 0 なら縦、1 なら横へ木目を通す。
    vec2 w13=mix(vec2(P.y*.31,wall13.x*3.1),vec2((q13.x+q13.y)*.29,P.y*3.7+(q13.x-q13.y)*2.3),step(.5,U.y));
    vec3 pine13=texture2D(wood,w13).rgb;
    f13*=.84+.27*pine13.r+.05*grit13;
    f13*=vec3(1.,.985+.03*pine13.g,.955+.09*pine13.b);
  }else if(U.x<2.5){
    // 白い垂れ布。裏からの光をわずかに透かす。
    float thread13=cos((q13.x+q13.y)*560.)*cos(P.y*610.)*(1.-smoothstep(.0015,.006,max(fs13,fy13)));
    f13*=.985+.022*thread13+.02*grit13;
    f13+=col*sky13*.16;
  }else if(U.x<3.5){
    // 15cm 角の茶のタイル。3m ごとに濃い伸縮目地。目地は画素より細くなる距離で平均の濃さに馴染ませる。
    vec2 t13=(q13-vec2(20.2,2.1))/.15;
    vec2 r13=fq13/.15;
    vec2 e13=abs(fract(t13+.5)-.5);
    vec2 g13=(1.-smoothstep(vec2(.020),vec2(.034)+r13*.75,e13))*min(vec2(1.),vec2(.060)/(r13+vec2(.045)));
    float line13=max(g13.x,g13.y);
    vec2 J13=abs(fract((q13-vec2(20.2,2.1))/3.+.5)-.5)*3.;
    vec2 R13=fq13;
    vec2 G13=(1.-smoothstep(vec2(.006),vec2(.010)+R13*.75,J13))*min(vec2(1.),vec2(.016)/(R13+vec2(.010)));
    float seam13=max(G13.x,G13.y);
    float near13=1.-smoothstep(.30,.95,max(r13.x,r13.y));
    float rnd13=fract(sin(dot(floor(t13+.5),vec2(12.989,78.233)))*43758.5453);
    vec3 cloud13=texture2D(stone,q13*.61).rgb;
    f13*=.93+.15*(cloud13.r-.4)+near13*(.085*(rnd13-.5)+.08*grit13);
    f13*=mix(vec3(1.),vec3(1.035,.985,.955),near13*step(.62,fract(rnd13*7.31)));
    f13=mix(f13,vec3(.250,.198,.172)*room13,line13*.80);
    f13=mix(f13,vec3(.085,.074,.070)*room13,seam13*.90);
    // 丸柱の列の両側に通る床の吹出格子
    float row14=q13.y+.23-4.96*clamp(floor((q13.y+.23)/4.96+.5),0.,2.);
    float slot13=1.-smoothstep(.064,.070+fq13.y,abs(abs(row14)-.22));
    slot13*=step(14.2,q13.x)*step(.035,abs(fract(q13.x/1.2)-.5)*1.2);
    float bar13=mix(.55,.30+.60*smoothstep(.14,.30,abs(fract(q13.x*58.)-.5)),1.-smoothstep(.25,.9,fq13.x*58.));
    f13=mix(f13,vec3(.80,.71,.64)*room13*bar13,slot13);
    line13*=1.-slot13;
    // 窓の方向だけに出る鈍い艶
    vec3 v13=reflect(-view,n);
    float bn13=dot(v13.xz,vec2(-.46656664,-.88448605)),an13=dot(v13.xz,vec2(-.88448605,.46656664));
    float low13=1.-smoothstep(.02,.42,v13.y);
    f13+=sky13*low13*(smoothstep(.55,.98,bn13)+.8*smoothstep(.62,.98,an13))*.20*(1.-.8*line13);
  }else if(U.x<4.5){
    vec3 s13=reflect(-view,n);
    f13*=.93+.12*smoothstep(-.3,.5,s13.y)+.03*grit13;
    f13+=room13*(.050*edge13+.035*pow(max(0.,dot(s13,vec3(.27,.83,-.34))),8.));
  }else if(U.x<5.5){
    // 灯具の光る面。下からのぞく向きで強い。
    f13=col*mix(1.35,1.9,night);
  }else if(U.x<6.5){
    f13*=.985+.018*(texture2D(stone,wall13*.37).r-.4)+.015*grit13;
  }else if(U.x<7.5){
    // 岩綿の天井板。細かな虫食い模様は近くだけ、板の継ぎ目はごく薄く。
    vec2 c13=q13*vec2(1.6667,3.3333);
    vec2 cr13=fq13*vec2(1.6667,3.3333);
    vec2 cg13=(1.-smoothstep(vec2(.004),vec2(.010)+cr13*.8,abs(fract(c13+.5)-.5)))*min(vec2(1.),vec2(.02)/(cr13+vec2(.012)));
    float pit13=texture2D(grain,q13*2.7).g-.5;
    f13*=.985-.055*max(cg13.x,cg13.y)+.06*pit13*(1.-smoothstep(.006,.03,fq13.x));
  }else if(U.x<9.5){
    // 塗りの艶。丸い角の法線をなめらかにつなぎ、窓・天井・床の映り込みを室の形から求める。
    vec3 N13=normalize(toolNormal);
    N13*=sign(dot(N13,view)+.00001);
    vec3 v13=reflect(-view,N13);
    vec2 d13=vec2(dot(v13.xz,vec2(-.88448605,.46656664)),dot(v13.xz,vec2(-.46656664,-.88448605)));
    d13=vec2(d13.x*.998064+d13.y*.062190,d13.y*.998064-d13.x*.062190);
    float tn13=(14.3-q13.y)/max(d13.y,.001),tw13=(32.6-q13.x)/max(d13.x,.001);
    vec2 hn13=vec2(q13.x+d13.x*tn13,P.y+v13.y*tn13);
    vec2 hw13=vec2(q13.y+d13.y*tw13,P.y+v13.y*tw13);
    float pane13=step(.001,d13.y)*step(tn13,tw13)*smoothstep(13.6,14.1,hn13.x)*(1.-smoothstep(32.2,32.8,hn13.x))*smoothstep(.0,.25,hn13.y)*(1.-smoothstep(3.6,4.4,hn13.y));
    pane13*=.55+.45*smoothstep(.03,.07,abs(fract((hn13.x-.15)/1.5)-.5));
    float blaze13=step(.001,d13.x)*step(tw13,tn13)*smoothstep(4.6,5.1,hw13.x)*(1.-smoothstep(13.9,14.4,hw13.x))*smoothstep(.0,.25,hw13.y)*(1.-smoothstep(3.6,4.4,hw13.y));
    float tc13=(3.45-P.y)/max(v13.y,.001);
    vec2 hc13=q13+d13*tc13;
    float top13=step(.001,v13.y);
    float spot13=top13*(1.-smoothstep(.05,.16,abs(fract((hc13.y-.60)/2.475+.5)-.5)*2.475))*(1.-smoothstep(.06,.17,abs(fract(hc13.x/1.42)-.5)*1.42));
    vec3 mirror13=mix(vec3(.21,.155,.125),vec3(.70,.67,.63),smoothstep(-.12,.16,v13.y));
    mirror13=mix(mirror13,mix(vec3(1.25,1.30,1.36),vec3(.10,.11,.17),night),max(pane13,blaze13));
    mirror13+=vec3(2.3,2.05,1.65)*spot13;
    float gloss13=.055+.945*pow(1.-abs(clamp(dot(N13,view),0.,1.)),5.);
    f13=f13*(.86+.10*N13.y)*(1.-gloss13)+mirror13*gloss13*1.12;
  }else if(U.x<10.5){
    // 織物。U.y は 0 で市松、1 で細かな格子、2 で幾何の地紋。図柄は写真の粗密に寄せた簡略。
    vec2 b13=vec2(q13.x+q13.y,P.y);
    float kind13=floor(U.y+.5);
    float size13=kind13<.5?5.2:kind13<1.5?17.:11.;
    vec2 h13=b13*size13;
    float far13=1.-smoothstep(.22,.9,max(fs13,fy13)*size13);
    float check13=mod(floor(h13.x)+floor(h13.y),2.);
    vec2 cell13=abs(fract(h13)-.5);
    float mesh13=max(smoothstep(.36,.44,cell13.x),smoothstep(.36,.44,cell13.y));
    float diamond13=smoothstep(.30,.38,abs(cell13.x+cell13.y-.5)+.12);
    float tone13=kind13<.5?mix(.50,mix(.10,1.,check13),far13):kind13<1.5?1.-.20*mix(.4,mesh13,far13):1.-.13*mix(.5,diamond13,far13);
    f13*=tone13;
    f13+=col*sky13*.10*tone13;
  }else if(U.x<12.5){
    vec3 b13=texture2D(wood,vec2(P.y*.4+q13.x*.11,q13.y*1.7+q13.x*1.9)).rgb;
    float slat13=abs(fract((abs(n.y)>.6?q13.x:P.y)*7.4)-.5);
    f13*=(.60+.72*b13.r)*(.78+.22*smoothstep(.03,.07,slat13));
  }else if(U.x<13.5){
    // 消灯した画面
    vec3 v13=reflect(-view,n);
    f13=col*room13*.55+vec3(.115,.125,.135)*(.18+edge13)*(1.-.6*night)+vec3(.05)*smoothstep(-.2,.5,v13.y);
  }else if(U.x<14.5){
    // 束ねた幕と裏の幕。ひだは水平の座標で取る。
    float ply13=(q13.x*1.31+q13.y)*17.;
    f13*=.80+.24*sin(6.283185*ply13*.31)*(1.-smoothstep(.25,.9,dot(fq13,vec2(1.31,1.))*17.))+.05*grit13;
  }else{
    // 誘導灯の緑
    f13=col*mix(1.02,1.12,night);
  }
  // 室外から回る光は窓際ほど残す。発光面には混ぜない。
  float out13=U.x>4.5&&U.x<5.5||U.x>14.5?0.:.05;
  if(U.x>8.)out13*=.3;
  result=mix(f13,result,out13);
  }
  if(any(isnan(result))`
export function interior(light){
 const m=light.material(5,null,[1,1,1],true)
 m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace(weather,'').replace('if(any(isnan(result))',inside)
 return m
}
// 垂れ布の刷り物。U を画像の座標に使い、仕上げは白い布だけにする。
export function printed(light,texture){
 const m=interior(light)
 m.uniforms.sheet13={value:texture}
 m.fragmentShader='uniform sampler2D sheet13;\n'+m.fragmentShader
  .replace('if(U.x>.5){\n','{\n')
  .replace('vec3 f13=col*room13*corner13;','vec3 f13=col*texture2D(sheet13,U).rgb*room13*corner13;')
  .replace('if(U.x<1.5){\n    // 白木','if(U.x<-1.){\n    // 白木')
 return m
}
// 床に触れる部材の陰。遠くでは薄れ、床の色は変えない。
export function contact(light){
 const m=light.material(5,null,[1,1,1],true)
 m.side=T.DoubleSide;m.transparent=true;m.depthWrite=false
 m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2
 m.fragmentShader=m.fragmentShader.replace(weather,'').replace('haze(result,P),0.,16.),1.);',`vec3(.045,.032,.026),0.,16.),
    .32*(1.-smoothstep(.30,1.,abs(U.x)))*(1.-smoothstep(.30,1.,abs(U.y)))*(1.-smoothstep(16.,30.,dist)));`)
 return m
}
// 丸い角の箱の一段分の向き
const arc=(steps,quarter)=>Array.from({length:steps+1},(_,i)=>(quarter+i/steps)*Math.PI/2)
export function kit(){
 const pos=[],colors=[],uv=[],norm=[],ix=[]
 let count=0
 function put(p,t,k,y,N){
  pos.push(p[0]*C-p[2]*S,p[1],p[0]*S+p[2]*C);colors.push(t>>16,(t>>8)&255,t&255);uv.push(k,y)
  norm.push(Math.round((N[0]*C-N[2]*S)*127),Math.round(N[1]*127),Math.round((N[0]*S+N[2]*C)*127))
  return count++
 }
 // 四点の面。N を渡すと各頂点の法線、省くと面の向き。
 function quad(a,b,c,d,t,k=0,y=1,N=null){
  if(!N){
   const p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
   const g=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],m=Math.hypot(...g)||1
   const f=g.map(v=>v/m);N=[f,f,f,f]
  }
  const i=put(a,t,k,y,N[0]);put(b,t,k,y,N[1]);put(c,t,k,y,N[2]);put(d,t,k,y,N[3])
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function tri(a,b,c,t,k=0,y=1){
  const p=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const g=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],m=Math.hypot(...g)||1,f=g.map(v=>v/m)
  const i=put(a,t,k,y,f);put(b,t,k,y,f);put(c,t,k,y,f);ix.push(i,i+1,i+2)
 }
 // 中心 (x,z)、下端 y の箱。向き r は a 軸から b 軸へ。
 function box(x,y,z,w,h,d,t,k=0,r=0,g=1,bottom=true){
  const c=Math.cos(r),s=Math.sin(r),p=(i,j,l)=>[x+(c*w*i-s*d*l)*.5,y+h*j,z+(s*w*i+c*d*l)*.5]
  quad(p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1),t,k,g)
  if(bottom)quad(p(-1,0,-1),p(1,0,-1),p(1,0,1),p(-1,0,1),t,k,g)
  for(const a of [-1,1]){
   quad(p(a,0,-1),p(a,1,-1),p(a,1,1),p(a,0,1),t,k,g)
   quad(p(-1,0,a),p(1,0,a),p(1,1,a),p(-1,1,a),t,k,g)
  }
 }
 // 二点を結ぶ角材。w は水平の太さ、d はそれと直交する太さ。
 function beam(a,b,w,d,t,k=0,g=1){
  const D=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=Math.hypot(...D)||1;D.forEach((v,i)=>D[i]=v/m)
  const l=Math.hypot(D[0],D[2]),R=l>.001?[-D[2]/l,0,D[0]/l]:[1,0,0]
  const N=[D[1]*R[2]-D[2]*R[1],D[2]*R[0]-D[0]*R[2],D[0]*R[1]-D[1]*R[0]]
  const p=(e,i,j)=>[0,1,2].map(q=>(e?b:a)[q]+R[q]*w*.5*i+N[q]*d*.5*j),ring=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let i=0;i<4;i++){const [e,f]=ring[i],[x,y]=ring[(i+1)%4];quad(p(0,e,f),p(0,x,y),p(1,x,y),p(1,e,f),t,k,g)}
  for(const e of [0,1])quad(...ring.map(([i,j])=>p(e,i,j)),t,k,g)
 }
 // 円柱・円錐台。下 a と上 b の芯、半径 r,R。
 function tube(a,b,r,R,t,k=0,n=16,cap=0,g=1){
  const D=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=Math.hypot(...D)||1;D.forEach((v,i)=>D[i]=v/m)
  const h=Math.abs(D[1])>.9?[1,0,0]:[0,1,0]
  let X=[D[1]*h[2]-D[2]*h[1],D[2]*h[0]-D[0]*h[2],D[0]*h[1]-D[1]*h[0]];const l=Math.hypot(...X);X=X.map(v=>v/l)
  const Z=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]]
  const dir=i=>{const q=2*Math.PI*i/n,c=Math.cos(q),s=Math.sin(q);return [0,1,2].map(j=>X[j]*c+Z[j]*s)}
  for(let i=0;i<n;i++){
   const e=dir(i),f=dir(i+1),p=(o,v,z)=>o.map((q,j)=>q+v[j]*z)
   quad(p(a,e,r),p(b,e,R),p(b,f,R),p(a,f,r),t,k,g,[e,e,f,f])
   if(cap&1)tri(a,p(a,e,r),p(a,f,r),t,k,g)
   if(cap&2)tri(b,p(b,f,R),p(b,e,R),t,k,g)
  }
 }
 // 角と稜を半径 q で丸めた箱。塗りの器の量感に使う。
 function pillow(x,y,z,w,h,d,q,t,k,r=0,steps=5){
  const c=Math.cos(r),s=Math.sin(r),around=[],rise=[]
  for(let i=0;i<4;i++)for(const e of arc(steps,i))around.push([Math.cos(e),Math.sin(e),i===0||i===3?1:-1,i<2?1:-1])
  for(let i=-1;i<1;i++)for(const e of arc(steps,i))rise.push([Math.cos(e),Math.sin(e),i<0?-1:1])
  const at=([A,B,sx,sz],[k0,v,sy])=>{
   const N=[A*k0,v,B*k0],X=sx*(w/2-q)+N[0]*q,Z=sz*(d/2-q)+N[2]*q
   return [[x+X*c-Z*s,y+h/2+sy*(h/2-q)+v*q,z+X*s+Z*c],[N[0]*c-N[2]*s,v,N[0]*s+N[2]*c]]
  }
  for(let i=0;i<around.length;i++)for(let j=1;j<rise.length;j++){
   const A=around[i],B=around[(i+1)%around.length],g=[at(A,rise[j-1]),at(A,rise[j]),at(B,rise[j]),at(B,rise[j-1])]
   quad(...g.map(v=>v[0]),t,k,1,g.map(v=>v[1]))
  }
  for(const [Y,e] of [[y,-1],[y+h,1]]){
   const p=(i,j)=>[x+(w/2-q)*i*c-(d/2-q)*j*s,Y,z+(w/2-q)*i*s+(d/2-q)*j*c],N=[0,e,0]
   quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),t,k,1,[N,N,N,N])
  }
 }
 // 水平な多角形（凸）
 function flat(path,y,t,k=0,g=1){for(let i=2;i<path.length;i++)tri([path[0][0],y,path[0][1]],[path[i-1][0],y,path[i-1][1]],[path[i][0],y,path[i][1]],t,k,g)}
 // 折れ線に沿って立つ面
 function wall(path,y,Y,t,k=0,g=1){for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,d]=path[i];quad([a,y,b],[c,y,d],[c,Y,d],[a,Y,b],t,k,g)}}
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setAttribute('uv',uv.every(Number.isInteger)?new T.Uint8BufferAttribute(uv,2):new T.Float32BufferAttribute(uv,2))
  g.setAttribute('normal',new T.Int8BufferAttribute(norm,3,true))
  g.setIndex(ix)
  return g
 }
 function finish(parent,material,name){
  const mesh=new T.Mesh(geometry(),material);mesh.name='E13 '+name
  attachDetail(parent,mesh)
  return mesh
 }
 return {quad,tri,box,beam,tube,pillow,flat,wall,geometry,finish,get size(){return ix.length/3}}
}
