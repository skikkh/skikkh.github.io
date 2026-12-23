// 055 ノモの国。地上から軒天までの鏡面外壁。
// 材: GBRC 202号(2025-10) p.34-35 写真-4「ステンレス鏡面仕上げの外壁」。日経クロステック 2024-09-20
// 「薄いステンレス板を折り曲げてふいており、表面には凸凹がある」。美術評論＋ 13470「パネルを1枚1枚職人の手で凹凸」。
// 割付: HET GALLERY(2025年4〜6月)の正対写真と北東の写真を自己校正し、GBRC図-3の壁長で縮尺を決めた。帯幅は約0.3465m。
// 協会360度のEast-057〜060、GBRC写真-4で、継ぎ目・開口・西の低い壁・手すり・軒天の連続を照合。
// 東だけは鏡面ではなく、地面から屋根まで続く角波の折板（同写真集の夜の東正面、East-061）。
import * as T from './lib/three.module.min.js'
import {recess,doors,toWorld} from './hall-e06-plan.js'
export const SOFFIT=7.38,ROOF=8.61,PITCH=.3465
// 北の壁の座標。a は東端から壁沿い、h は高さ、d は外向きの距離。
// 軒天の丸い照明。夜の正対写真を軒天の面へ逆投影した、壁沿いの距離と壁からの出。
export const downlights=[[5.47,4.41],[8.14,4.41],[3.94,3.45],[6.82,3],[9.68,2.75],[10.93,3.57],[8.37,1.49],[2.9,2.09],
 [6.09,1.78],[9.71,.75],[12.53,1.87],[1.36,2.61],[1.55,5.35],[4.35,5.95],[7.2,5.75],[10.2,5.35]]
export const northPoint=(a,h,d=0)=>[504-.851*a-.525*d,h,-8.69+.525*a-.851*d]
// 低い壁の端は元形状の角 (486.17,2.41) を覆う位置。
export const HIGH=14.55,CORNER=21.03
const plan=(a,d=0)=>{const [x,,z]=northPoint(a,0,d);return [x,z]}
// 鏡面・折板と歩行判定で、同じ仕上げ面の端点を使う。凹みの開口は館内側が扱う。
export const westWall=[plan(CORNER,.012),[485.84,13.02],[487.525,14.576]]
export const eastSheet=[[513.624,7.389],plan(-.05,.004)]
// 庇の先端。平面図の比（長辺126、壁側154、短辺76と69）と b15 の逆算による。
export const eave={A:[0,8.25],B:[13.65,6.7],C:[16.79,-.13],D:[-.05,0]}
// 三角の入口。左下、頂点、右の折れ、右下。
export const mouth=[[2.94,-.03],[3.22,4.75],[4.54,2.07],[4.69,-.03]]
// 北の軒の柱。北東の柱は East-060 と夜の東正面の二方向から、庇の角の約1m内側に合わせた。
export const columns=[[499.32,-14.3],[492.34,-7.83]]
// 柱は写し取る点から近く、像の太さと位置がずれる。写し取りでは消し、映り込みは円柱との交点で求める。
export const capturing={value:0}
export const columnCut=`
  if(nomoCapture>.5&&P.y<7.37&&(length(P.xz-vec2(499.32,-14.3))<.26||length(P.xz-vec2(492.34,-7.83))<.26))discard;`
// 庇の厚みの中。鋼管と膜の材質が使う。
export const eaveCut=`
  {vec2 v=P.xz-vec2(504.,-8.69);float a=dot(v,vec2(-.851,.525)),d=dot(v,vec2(-.525,-.851));
  if(P.y>4.&&P.y<8.6&&a>-.05&&d>-.1&&d<8.23-.11355*a&&a<13.63+(6.7-d)*.4597)discard;}`
const RIB=.026,RISE=.022
const PANE=0,PLAIN=1,CEILING=2,PAINT=3,DARK=4,FOLD=5,TRIM=6
const steel=[.55,.55,.55],white=[.83,.815,.78],black=[.012,.012,.014],silver=[.675,.682,.71]

function builder(){
 const P=[],N=[],L=[],F=[],C=[],U=[],J=[]
 function face(points,normal,leaves,kind,color=steel,size=[.17,0],fold=null){
  const j=P.length/3,[a,b,c]=points,e=[0,1,2].map(k=>b[k]-a[k]),f=[0,1,2].map(k=>c[k]-a[k])
  // 頂点の回りを法線の向きにそろえる。
  if((e[1]*f[2]-e[2]*f[1])*normal[0]+(e[2]*f[0]-e[0]*f[2])*normal[1]+(e[0]*f[1]-e[1]*f[0])*normal[2]<0){points=[...points].reverse();leaves=leaves&&[...leaves].reverse()}
  points.forEach((p,i)=>{
   P.push(...p);N.push(...normal);C.push(...color);U.push(...size)
   const [s,t,id]=leaves?.[i]||[0,0,0]
   L.push(s,t,id,kind);F.push(...(fold||[0,0,0]))
  })
  J.push(j,j+1,j+2)
  if(points.length===4)J.push(j,j+2,j+3)
 }
 // 外から見て右へ A→B。start は最初の継ぎ目。holes は床から立ち上がる開口。
 function wall(A,B,{h0=-.03,h1,start=0,id=0,holes=[],lift=0,base=true,ends=[true,true]}={}){
  const l=Math.hypot(B[0]-A[0],B[1]-A[1]),x=(B[0]-A[0])/l,z=(B[1]-A[1])/l,n=[-z,0,x]
  const at=(s,h,d=0)=>[A[0]+x*s+n[0]*(d+lift),h,A[1]+z*s+n[2]*(d+lift)]
  const [t0,t1]=Array.isArray(h1)?h1:[h1,h1],top=s=>t0+(t1-t0)*s/l
  const hole=s=>holes.find(q=>s>q.from&&s<q.to)
  const seams=[0];for(let s=start;s<l-.02;s+=PITCH)if(s>.02)seams.push(s)
  seams.push(l)
  const rib=(s,w=RIB)=>{
   const q=hole(s),low=q?q.top(s):h0,high=top(s)
   if(high-low<.05)return
   const a=s-w/2,b=s+w/2,fold=n.map(v=>v*(RISE+.012))
   face([at(a,low,RISE),at(b,low,RISE),at(b,high,RISE),at(a,high,RISE)],n,null,PLAIN,steel,[.013,0],fold)
   face([at(a,low),at(a,low,RISE),at(a,high,RISE),at(a,high)],[-x,0,-z],null,PLAIN,steel,[.013,1],fold)
   face([at(b,low,RISE),at(b,low),at(b,high),at(b,high,RISE)],[x,0,z],null,PLAIN,steel,[.013,1],fold)
  }
  for(let k=1;k<seams.length;k++){
   const s0=seams[k-1],s1=seams[k],c=(s0+s1)/2,half=(s1-s0)/2
   const cuts=[s0,s1];for(const q of holes)for(const s of q.breaks)if(s>s0+.001&&s<s1-.001)cuts.push(s)
   cuts.sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],q=hole((a+b)/2),la=q?q.top(a):h0,lb=q?q.top(b):h0
    face([at(a,la),at(b,lb),at(b,top(b)),at(a,top(a))],n,[[a-c,la,id+k],[b-c,lb,id+k],[b-c,top(b),id+k],[a-c,top(a),id+k]],PANE,steel,[half,0])
   }
   if(k<seams.length-1)rib(s1)
  }
  if(ends[0])rib(RIB/2);if(ends[1])rib(l-RIB/2)
  // 足元は平らな見切り材。開口では切る。
  if(base){
   let last=0
   const runs=[];for(const q of [...holes].sort((a,b)=>a.from-b.from)){runs.push([last,q.from]);last=q.to}
   runs.push([last,l])
   for(const [a,b]of runs)if(b-a>.02){
    face([at(a,h0,RISE+.006),at(b,h0,RISE+.006),at(b,.034,RISE+.006),at(a,.034,RISE+.006)],n,null,PLAIN,steel,[1,2])
    face([at(a,.034,RISE+.006),at(b,.034,RISE+.006),at(b,.034),at(a,.034)],[0,1,0],null,PLAIN,steel,[1,2])
   }
  }
  return {l,n,at}
 }
 function strip(points,normal,kind,color,size=[1,2]){face(points,normal,null,kind,color,size)}
 return {face,wall,strip,data:{P,N,L,F,C,U,J}}
}
function finish(b,light,probe,name){
 const {P,N,L,F,C,U,J}=b.data,g=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['normal',N,3],['leaf4',L,4],['fold3',F,3],['color',C,3],['uv',U,2]])g.setAttribute(key,new T.Float32BufferAttribute(list,n))
 g.setIndex(J)
 const mesh=new T.Mesh(g,mirrorMaterial(light,probe))
 mesh.name='ノモの国 '+name;mesh.userData.group=46
 mesh.onBeforeRender=(renderer,scene,camera)=>probe.touch(renderer,scene,camera)
 return mesh
}

// 一枚ごとの手打ちの凹凸。両端は立ちはぜで押さえられて動かない。
// 帯のほぼ正方形ごとに水平の折れ筋が一本入り、その上下が楕円の輪郭まで戻る（b36・b37・East-057）。
const dents=`
 vec4 nomoRand(vec2 c){
  vec4 q=fract(vec4(c.xyxy)*vec4(.1031,.1030,.0973,.1099));
  q+=dot(q,q.wzxy+33.33);
  return fract((q.xxyz+q.yzzw)*q.zywx);
 }
 vec2 nomoSlope(vec2 q,float id,float w,float roof,float px,out float bend){
  float x=clamp(q.x/w,-1.,1.),hold=1.-x*x;
  float row=roof>.5?.43:.352;
  // 隣同士の段は大きくうねりながらほぼそろう。
  float wave=.052*sin(id*.41+.6)+.043*sin(id*.173+2.1)+.02*sin(id*1.07);
  float j0=floor((q.y-wave)/row);
  vec4 own=nomoRand(vec2(id*1.7+3.,41.));
  vec2 g=vec2(.02*(own.x-.5),.018*(own.y-.5)+.013*sin(q.y*1.9+6.3*own.z));
  g.x+=x*(.021+.016*own.w);
  g.y+=hold*.038*sin(6.283185*(q.y-wave)/row);
  bend=.55;
  for(int k=-1;k<=1;k++){
   float j=j0+float(k);
   vec4 r=nomoRand(vec2(id+7.,j+61.)),s=nomoRand(vec2(j+131.,id+17.));
   float centre=(j+.5)*row+wave+(r.x-.5)*mix(.085,.19,roof);
   float tilt=(r.y-.5)*mix(.052,.19,roof)+(s.w>.86?(s.z-.5)*.17:0.);
   float bow=(r.z-.5)*mix(.045,.1,roof);
   float tall=mix(.079,.092,roof)+.047*r.w,deep=(mix(.0098,.0125,roof)+.0118*s.x)*step(.05,s.y);
   float y=q.y-centre-tilt*x-bow*(x*x-.35),L=tall*hold+.0035;
   float e=abs(y)/L;
   if(e<1.){
    float c=1.-e,side=y/sqrt(y*y+1.e-5+px*px*.2);
    g.y+=2.*deep*hold*c*side/L;
    float dc=side*(tilt+2.*bow*x)/L-abs(y)*2.*x*tall/(L*L);
    g.x-=deep*(-2.*x*c*c+2.*hold*c*dc)/w;
    bend=2.9;
   }
   // 右寄りの折れ筋の中間に、小さな当たりが残る。
   if(s.y>.31){
    vec2 v=(q-vec2(w*(.55+.12*s.z),centre+row*(.47+.08*(r.w-.5))))/vec2(.043,.027+.017*s.x);
    float f=dot(v,v);
    if(f<1.){g+=v*(1.-f)*vec2(.0042/.043,.0049/.032)*2.;bend=2.9;}
   }
  }
  if(roof>.5){
   // 軒天は長手に寄れた皺が重なる。
   float a=q.y*7.3+own.z*19.+2.1*sin(q.y*2.7+x*1.3+own.w*9.);
   g+=vec2(.052*cos(a)*hold,.043*sin(a*.71+x*2.3)*hold);
  }
  return g;
 }
`
// b15・b36・b37。舗装に落ちた光と写し取りがまだない時の床の色をそろえる。
const warm='vec3(.926,.646,.349)'
const scene=`
 uniform samplerCube nomoScene;
 uniform float nomoReady,nomoLobby,nomoCapture;
 uniform vec3 nomoWash;
 uniform vec3 nomoEye;
 uniform vec4 nomoVault;
 uniform vec2 nomoAxis;
 varying vec4 leaf;
 const vec3 nomoWarm=${warm};
 bool nomoEave(vec2 p){
  vec2 v=p-vec2(504.,-8.69);
  float a=dot(v,vec2(-.851,.525)),d=dot(v,vec2(-.525,-.851));
  return a>-.05&&d>0.&&d<8.25-.11355*a&&a<13.65+(6.7-d)*.4597;
 }
 float nomoColumn(vec3 p,vec3 r,vec2 c,float spread,float far){
  vec2 o=p.xz-c;
  float A=max(dot(r.xz,r.xz),1.e-5),q=-dot(o,r.xz)/A,y=p.y+r.y*q;
  if(q<=0.||q>far||y<0.||y>7.39)return 0.;
  float w=max(.003,spread*q*.5);
  return (1.-smoothstep(.159-w,.159+w,length(o+r.xz*q)))*min(1.,.2/w);
 }
 // 反射した視線が当たる位置を地面・軒天・円弧の順に求め、写し取った位置とのずれを補正する。
 vec3 nomoMirror(vec3 p,vec3 r,float lod,float on){
  float t=70.;
  bool under=false;
  if(r.y<-.0006)t=min(t,(p.y+.004)/-r.y);
  else if(r.y>.0006&&p.y<7.3+.07*on*nomoLobby){
   float q=(7.38-p.y)/r.y;
   if(nomoEave(p.xz+r.xz*q)){t=min(t,q);under=true;}
  }
  vec3 axis=vec3(nomoAxis.x,0.,nomoAxis.y),o=vec3(p.x-nomoVault.x,p.y-nomoVault.z,p.z-nomoVault.y);
  vec3 a=r-axis*dot(r,axis),b=o-axis*dot(o,axis);
  float A=dot(a,a),B=dot(a,b),D=B*B-A*(dot(b,b)-nomoVault.w*nomoVault.w);
  if(A>.0001&&D>0.){float q=(-B+sqrt(D))/A;if(q>.06&&q<t){t=q;under=false;}}
  vec3 X=p+r*t;
  bool shade=nomoEave(X.xz);
  // 写し取った画像が無い方向だけに使う舗装と軒天の色。実際の舗装の日向と日陰、夜の灯に合わせる。
  vec2 at=X.xz-vec2(504.,-8.69),bay=vec2(dot(at,vec2(-.851,.525))-6.9,dot(at,vec2(-.525,-.851))-3.4);
  float pool=exp(-dot(bay*bay,vec2(.021,.052)));
  vec3 floorTone=mix(shade?vec3(.092,.108,.136):vec3(.235,.226,.244),vec3(.012,.014,.026)+nomoLobby*nomoWarm*pool,on);
  vec3 open=r.y>-.012?atmosphere(normalize(vec3(r.x,max(r.y,.004),r.z))):floorTone;
  if(under)open=mix(vec3(.075,.082,.098),vec3(.01,.011,.018)+nomoLobby*nomoWarm*pool*.42,on);
  vec4 c=vec4(0.);
  if(nomoReady>.5)c=textureLod(nomoScene,X-nomoEye,lod);
  vec3 seen=c.rgb+(1.-clamp(c.a,0.,1.))*open;
  // 写し取りでは別の鏡は反射を休む。実画面では壁と軒天を経て届く投光を
  // 反射方向ごとに補う。膜と同じ60秒の色を使い、暗い中段と暖色の床を分ける。
  float lit=on*nomoLobby*(1.-nomoCapture);
  if(lit>0.&&p.z<18.){
   vec2 local=p.xz-vec2(504.,-8.69);
   float along=dot(local,vec2(-.851,.525)),outward=dot(local,vec2(-.525,-.851));
   if(outward>-.12&&along<21.1){
    // b36の青い時はシアン寄りの明部。b15の赤い時にも鋼管の白い反射が残る。
    float blue=max(0.,nomoWash.b-max(nomoWash.r,nomoWash.g));
    vec3 tintLight=.81*nomoWash+vec3(.115,.122,.132)+blue*vec3(-.062,.264,.02);
    float arc=smoothstep(.7,5.4,along)*(1.-smoothstep(13.7,20.8,along));
    float facingWall=dot(r.xz,vec2(.525,.851));
    // 壁から軒天を映す方向と、軒天から壁を映す方向。継ぎ目では同じ光が続く。
    float bounce=under?1.-smoothstep(.3,7.4,bay.y+3.4):0.;
    if(p.y>7.35&&r.y<0.)bounce=smoothstep(.06,.54,facingWall)*(1.-smoothstep(.3,7.4,outward));
    float band=1.-smoothstep(.028,.18,abs(r.y+.012));
    float relief=.5+.5*abs(dot(r.xz,vec2(-.851,.525)));
    float glimmer=.42+min(.92,max(seen.r,max(seen.g,seen.b))*2.4);
    seen+=lit*tintLight*arc*(bounce*(.48+.75*abs(r.y))+band*glimmer*(.46+.44*relief));
    // 低い視線の先で舗装に当たる時だけ、明るい敷居と床の照り返しを補う。
    if(X.y<.02&&r.y<-.01)seen+=lit*nomoWarm*pool*.32;
   }else if(p.z>12.2&&p.x<490.){
    // b27。西の折り返しから凹みの北扉へ続く暖色の映り込み。
    // 器具の位置は未確定。上部と接地部まで一様に光らせない。
    float reach=smoothstep(12.2,13.7,p.z)*(1.-smoothstep(15.5,17.8,p.z));
    float shoulder=smoothstep(.12,1.08,p.y)*(1.-smoothstep(2.48,3.72,p.y));
    float shine=1.-smoothstep(.036,.35,abs(r.y-.025));
    seen+=lit*reach*shoulder*(vec3(.22,.16,.095)+shine*vec3(.94,.718,.546));
   }
  }
  float spread=exp2(lod)/(nomoEdge*.6366);
  vec3 post=mix(vec3(.205,.218,.238),vec3(.018,.019,.03)+nomoLobby*vec3(.266,.212,.163),on);
  seen=mix(seen,post,nomoColumn(p,r,vec2(499.32,-14.3),spread,t));
  seen=mix(seen,post,nomoColumn(p,r,vec2(492.34,-7.83),spread,t));
  return seen;
 }
`
function mirrorMaterial(light,probe){
 const mat=light.material(0,null,[1,1,1],true)
 Object.assign(mat.uniforms,probe.uniforms)
 mat.uniforms.nomoCapture=capturing
 mat.uniforms.nomoLobby={get value(){return light.closing?0:1}}
 mat.defines={...mat.defines,NOMO_TAPS:small()?2:4}
 mat.vertexShader='attribute vec4 leaf4;attribute vec3 fold3;varying vec4 leaf;\n'+mat.vertexShader
  .replace('U=uv;','U=uv;leaf=leaf4;')
  // 離れて1画素より細くなった立ちはぜは板の裏へ退け、板側の線に引き継ぐ。
  .replace('P=world.xyz;','world.xyz-=fold3*smoothstep(15.,23.,distance(cameraPosition,world.xyz));\n  P=world.xyz;')
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',main='void main(){',hook='vec3 base=tint*col;'
 // 折板の溝。幅12mmの暗い筋を0.117m間隔、六筋ごとに明るい継ぎ目を置き、細くなる距離では平均の明るさにする。
 mat.fragmentShader=mat.fragmentShader.replace(hook,hook+`
  if(leaf.w>4.5&&leaf.w<5.5){
   float w=max(fwidth(leaf.x),.0003),d=abs(fract(leaf.x/.117+.5)-.5)*.117,j=abs(fract((leaf.x-.011)/.702+.5)-.5)*.702;
   float dark=(1.-smoothstep(.006-.5*w,.006+.5*w+.0004,d))*min(1.,.012/w);
   float lap=(1.-smoothstep(.005-.5*w,.005+.5*w+.0004,j))*min(1.,.01/w);
   base*=(1.-.68*dark)*(1.+.24*lap);
   n=normalize(n+vec3(n.z,0.,-n.x)*(1.-smoothstep(.008,.0125,d))*step(.0055,d)*(1.-smoothstep(.003,.009,w))*.55*(fract(leaf.x/.117+.5)-.5>0.?1.:-1.));
   gloss=.06;
  }`).replace(main,scene+dents+main).replace(end,`
  float nomoOn=max(night,after);
  if(leaf.w<2.5){
   vec3 n0=normalize(toolNormal);
   if(dot(n0,view)<0.)n0=-n0;
   bool roof=leaf.w>1.5,pane=leaf.w<.5||roof;
   vec3 tx=roof?vec3(-.851,0.,.525):vec3(n0.z,0.,-n0.x),ty=roof?vec3(-.525,0.,-.851):vec3(0.,1.,0.);
   vec2 gx=dFdx(leaf.xy),gy=dFdy(leaf.xy);
   float px=max(length(gx),length(gy)),angle=dist>0.?length(fwidth(P))/dist:0.;
   // 凹凸が画素より細かくなる距離では、折れ筋の上下を平均した広がりに置き換える。
   float fine=pane?1.-smoothstep(.055,.17,px):1.;
   float facing=clamp(dot(n0,view),0.,1.);
   vec3 sum=vec3(0.),glint=vec3(0.);
   for(int i=0;i<NOMO_TAPS;i++){
    float k=float(i);
    vec2 o=NOMO_TAPS==2?vec2(k-.5,.5-k)*.5:vec2(mod(k,2.)-.5,floor(k*.5)-.5)*.56+vec2(.13,-.13)*(mod(k,2.)*2.-1.)*(floor(k*.5)*2.-1.);
    vec2 g=vec2(0.);float bend=.2;
    if(pane){
     g=nomoSlope(leaf.xy+gx*o.x+gy*o.y,leaf.z,U.x,roof?1.:0.,px,bend)*fine;
     // 平均した面は上下へ広く散る。
     g.y+=(1.-fine)*(NOMO_TAPS==2?k-.5:k*.3333-.5)*.34;
    }
    vec3 m=normalize(n0-tx*g.x-ty*g.y),r=reflect(-view,m);
    float behind=dot(r,n0);
    if(behind<.03)r=normalize(r+n0*(.03-behind));
    float spread=angle+bend*2.*px/sqrt(float(NOMO_TAPS))*fine+(1.-fine)*.16;
    float lod=clamp(log2(max(1.,spread*nomoEdge*.6366)),0.,6.);
    vec3 seen=nomoMirror(P+n0*.01,r,lod,nomoOn);
    if(roof&&r.y<-.02){
     // 二階テラスの上だけは、下の明るい床と壁を映す。昼は金茶（GBRC写真-4）、夜は金色（b4）。
     vec2 q=P.xz+r.xz*(2.45/-r.y),v=q-vec2(504.,-8.69);
     float edge=489.8+.111*q.y,inside=(1.-smoothstep(-.25,.02,dot(v,vec2(-.525,-.851))))*smoothstep(486.1,486.5,q.x)*step(q.y,13.);
     float patchy=.62+.38*sin(q.x*1.9+q.y*.7)*sin(q.y*1.3-q.x*.6),near=exp(-.55*max(0.,edge-q.x));
     seen=mix(seen,mix(vec3(.225,.178,.138)*patchy,vec3(.52,.315,.112)*nomoLobby*patchy*(.35+.65*near)+vec3(.012,.013,.02),nomoOn),inside);
    }
    sum+=seen;
    float s=max(0.,dot(r,sun));
    glint+=vec3(1.,.93,.81)*(pow(s,620.)*8.+pow(s,60.)*.22);
   }
   sum/=float(NOMO_TAPS);glint/=float(NOMO_TAPS);
   float rim=pow(1.-facing,5.);
   vec3 metal=mix(vec3(.692,.684,.668),vec3(.93),rim);
   result=sum*metal+glint*vis*(1.-nomoOn)*(1.-.6*dusk);
   if(pane){
    // 立ちはぜの足元の陰と、遠くでの継ぎ目の線。
    float edge=U.x-abs(leaf.x),thin=fwidth(leaf.x);
    float line=(1.-smoothstep(.013-.5*thin,.013+.5*thin+.0004,edge))*min(1.,.026/max(.026,thin));
    float away=roof?1.:smoothstep(13.,21.,dist);
    result*=1.-.52*line*away;
    if(!roof)result*=1.-.34*(1.-away)*(1.-smoothstep(.013,.034,edge));
   }else if(U.y>.5&&U.y<1.5)result*=.52;
   else if(U.y<.5)result*=1.06;
   // 三角入口の細い見付。奥の開口・凹凸のある周囲の板とは別に光を拾う。
   else if(U.y>2.5)result+=nomoOn*nomoLobby*vec3(.57,.38,.187)*(.57+.43*facing);
  }else if(leaf.w<3.5){
   // 二階の縦格子。夜は軒天の照明を受けて生成りに見える（b4・b15・b27）。
   result+=nomoOn*nomoLobby*base*vec3(.15,.112,.066)*(.6+.4*abs(n.x));
  }else if(leaf.w<4.5){
   result=vec3(.0035,.0036,.0042)*(1.+3.*(1.-nomoOn));
   result+=nomoOn*nomoLobby*vec3(.091,.077,.054)*(.66+.34*(1.-smoothstep(0.,1.8,P.y)));
  }
  else{
   // 東の折板は、夜の東正面では足元ほど強い生成りの光を受ける。
   result+=nomoOn*nomoLobby*base*vec3(.473,.358,.231)*(.5+.5*exp(-.32*max(0.,P.y)));
  }
  `+end)
  .replace('uniform samplerCube nomoScene;','uniform samplerCube nomoScene;uniform float nomoEdge;')
 mat.addEventListener('dispose',()=>probe.release())
 return mat
}

// 映り込み。鋼管・膜・庇・地面など近くの実体だけを、壁の前の一点から写し取る。
// 色と影は会場の描画と同じ材質から得るため、昼夜・夜の色・向きがそのまま映る。
// まだ画面に出ていない物の画像は、届く前や手放した後で寸法が無いことがある。先に描くと壊れたまま残るので写さない。
function drawable(renderer,material){
 for(const m of [material].flat())for(const u of Object.values(m.uniforms||{map:{value:m.map}}))for(const t of [u?.value].flat()){
  if(!t?.isTexture||t.isRenderTargetTexture||!t.version||renderer.properties.get(t).__version===t.version)continue
  for(const i of [t.image].flat()){
   if(!i||i.complete===false||i.data===null)return false
   // 動画・画像の表示枠だけが先に決まっていても、実画素が空ならまだ送れない。
   if(!((i.videoWidth??i.naturalWidth??i.displayWidth??i.width)>0&&(i.videoHeight??i.naturalHeight??i.displayHeight??i.height)>0))return false
  }
 }
 return true
}
const placed=(o,root)=>{for(;o;o=o.parent){if(!o.visible)return false;if(o===root)return true}return false}
const small=()=>typeof innerWidth==='number'&&(innerWidth<800||navigator?.maxTouchPoints>1)
const probes=new Set()
let busy=false
function makeProbe(light,{eye,vault,axis,edge,reach=36,cue}){
 const width=small()?Math.max(128,edge/2):edge
 const uniforms={nomoScene:{value:null},nomoReady:{value:0},nomoEye:{value:new T.Vector3(...eye)},nomoVault:{value:new T.Vector4(...vault)},nomoAxis:{value:new T.Vector2(...axis)},nomoEdge:{value:width}}
 uniforms.nomoWash=cue??{value:new T.Vector3()}
 const at=uniforms.nomoEye.value,stage=new T.Scene(),ball=new T.Sphere(),tone=new T.Color()
 stage.matrixAutoUpdate=stage.matrixWorldAutoUpdate=false
 let target=null,rig=null,face=0,done=0,key='',tick=0,seen=-1,list=[],users=0,previousTime
 function gather(renderer,from){
  const out=[]
  from.traverseVisible(o=>{
   if(!(o.isMesh||o.isPoints)||!o.geometry||!o.material||!o.layers.test(rig.children[0].layers))return
   if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender&&!o.name.startsWith('ノモの国'))return
   // 会場は送信済みの形状配列を手放すことがある。範囲が分からない物は写さない。
   const own=o.isInstancedMesh?o:o.geometry
   if(!own.boundingSphere){if(!o.geometry.attributes.position?.array||(o.isInstancedMesh&&!o.instanceMatrix.array))return;own.computeBoundingSphere()}
   if(!own.boundingSphere)return
   ball.copy(own.boundingSphere)
   ball.applyMatrix4(o.matrixWorld)
   // 天球は含めない。空は材質側で視線ごとに計算する。
   if(!(ball.radius<2500)||ball.center.distanceTo(at)-ball.radius>reach)return
   // 映り込みの主役の鋼管は約60万三角形でも含める。
   if(!o.name.startsWith('ノモの国')&&(o.geometry.index?.count||o.geometry.attributes.position?.count||0)/3*(o.isInstancedMesh?o.count:1)>450000)return
   if(drawable(renderer,o.material))out.push(o)
  })
  return out
 }
 function capture(renderer,from,count){
  const back=renderer.getRenderTarget(),side=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  const auto=renderer.autoClear,xr=renderer.xr.enabled,shadow=renderer.shadowMap.autoUpdate,alpha=renderer.getClearAlpha()
  renderer.getClearColor(tone)
  // 材質が一度破棄されて作り直された後も、写し取り中の面が自分を参照しないようにする。
  probes.add(probe)
  const held=[...probes].map(p=>[p.uniforms,p.uniforms.nomoScene.value,p.uniforms.nomoReady.value])
  busy=true;capturing.value=1
  try{
   for(const [u]of held){u.nomoScene.value=null;u.nomoReady.value=0}
   if(!target){
    target=new T.WebGLCubeRenderTarget(width,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
    rig=new T.CubeCamera(.07,120,target);rig.position.copy(at)
   }
   if(rig.coordinateSystem!==renderer.coordinateSystem){rig.coordinateSystem=renderer.coordinateSystem;rig.updateCoordinateSystem()}
   rig.updateMatrixWorld(true)
   renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;renderer.setClearColor(0,0)
   for(let i=0;i<count;i++){
    // 一巡の途中で館内が片付けられると、形や画像が手放される。今も会場にあり、描ける物だけに絞る。
    if(face&&!i)list=list.filter(o=>placed(o,from)&&drawable(renderer,o.material))
    if(!face||!list.length)list=gather(renderer,from)
    stage.children=list
    renderer.setRenderTarget(target,face)
    renderer.render(stage,rig.children[face])
    face=(face+1)%6;done=Math.min(6,done+1)
   }
  }finally{
   stage.children=[]
   for(const [u,map,ready]of held){u.nomoScene.value=map;u.nomoReady.value=ready}
   if(done===6){uniforms.nomoScene.value=target.texture;uniforms.nomoReady.value=1}
   renderer.setClearColor(tone,alpha);renderer.autoClear=auto;renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadow
   renderer.setRenderTarget(back,side,level)
   busy=false;capturing.value=0
  }
 }
 const probe={
  uniforms,
  hold(){users++;probes.add(probe);return probe},
  touch(renderer,from,camera){
   if(busy||!renderer?.isWebGLRenderer||from.overrideMaterial||!camera.isPerspectiveCamera)return
   // 濡れた床の反射を描く回は床そのものが消されているので、写し取らない。
   if((light.uniforms.captureFloor?.value??-200)>-100)return
   const far=camera.position.distanceTo(at)
   if(far>95||renderer.info.render.frame===seen)return
   const u=light.uniforms,v=k=>Math.round((u[k]?.value??0)*12)
   const now=[light.closing?1:0,v('night'),v('after'),v('dusk'),v('rain'),v('dream'),...['x','y','z'].map(k=>Math.round((u.sun?.value?.[k]??0)*9))].join()
   // 同じ立方体を順に上書きするので、六面がそろうまで前の時刻の面を混ぜない。
   const time=u.time?.value
   const jump=cue&&!light.closing&&Math.max(u.night.value,u.after.value)>0&&Math.abs(time-previousTime)>1.5
   previousTime=time
   if(now!==key||jump){key=now;done=face=tick=0;uniforms.nomoReady.value=0}
   // 最初と時刻の変更時は続けて六方向、その後は風と夜の色の動きを一方向ずつ追う。
   if(done<6)capture(renderer,from,small()?1:2)
   else if(++tick>=(far>45?48:u.night?.value>.5?5:12)){tick=0;capture(renderer,from,1)}
   seen=renderer.info.render.frame
  },
  release(){
   if(--users>0)return
   target?.dispose();target=rig=null;list=[];done=face=0;key=''
   uniforms.nomoScene.value=null;uniforms.nomoReady.value=0
   probes.delete(probe)
  }
 }
 return probe
}
const span=(w,q)=>{
 // 扉の中心線と壁の交点から、壁沿いの開口範囲を求める。
 const [a,b]=w,[p,r]=[q.from,q.to],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,y=(b[1]-a[1])/l
 const u=r[0]-p[0],v=r[1]-p[1],m=Math.hypot(u,v),k=((p[0]-a[0])*v-(p[1]-a[1])*u)/(x*v-y*u)
 const half=q.half/Math.max(.35,Math.abs(x*v-y*u)/m)
 return [k-half,k+half]
}
const box=(from,to,h)=>({from,to,breaks:[from,to],top:()=>h})

// 北の高い壁と低い壁、三角の入口、西の折り返し、凹み、庇と二階の軒天。
export function nomoLowerNorth(light,cue){
 const north=makeProbe(light,{eye:northPoint(8.2,2.1,4.4),vault:[501.39,-11.52,.165,11.3],axis:[-.799,.602],edge:512,cue})
 const west=makeProbe(light,{eye:[484.2,2,12.4],vault:[489.9,12,.165,8.2],axis:[-.02618,.99966],edge:384,cue})
 const n=[-.525,0,-.851],down=[0,-1,0],up=[0,1,0]
 const start=.198+.05
 const b=builder()
 const [q0,q1,q2,q3]=mouth
 const door={from:q0[0]+.05,to:q3[0]+.05,breaks:[q0,q1,q2,q3].map(q=>q[0]+.05),top(s){
  const a=s-.05,k=a<q1[0]?[q0,q1]:a<q2[0]?[q1,q2]:[q2,q3]
  return k[0][1]+(k[1][1]-k[0][1])*Math.min(1,Math.max(0,(a-k[0][0])/(k[1][0]-k[0][0])))
 }}
 b.wall(plan(-.05),plan(HIGH),{h1:SOFFIT-.03,start,holes:[door]})
 const first=start+PITCH*Math.ceil((HIGH+.05-start)/PITCH)-(HIGH+.05)
 b.wall(plan(HIGH),plan(CORNER),{h1:4.87,start:first,id:43,ends:[false,true]})
 // 高い壁の端の見返し。二階の外壁まで奥へ回る。
 b.wall(plan(HIGH),plan(HIGH-.24,-.52),{h0:4.87,h1:SOFFIT-.03,id:71,base:false,ends:[false,false]})
 // 壁と軒天の間の斜めの見切り。床の色を映す細い線になる。
 const at=northPoint
 b.strip([at(-.05,SOFFIT-.03,.004),at(HIGH,SOFFIT-.03,.004),at(HIGH,SOFFIT,.034),at(-.05,SOFFIT,.034)],[-.371,-.707,-.602],PLAIN)
 // 入口の枠と見込み。奥は黒い板で、館内側の三角の開口だけを残す。
 const frame=.044
 const ring=[q0,q1,q2,q3],outer=[[q0[0]-frame,q0[1]],[q1[0]-.012,q1[1]+.15],[q2[0]+frame*.96,q2[1]+.021],[q3[0]+frame,q3[1]]]
 for(let i=0;i<3;i++){
  const [a,c]=[ring[i],ring[i+1]],[e,f]=[outer[i],outer[i+1]]
  b.strip([at(e[0],e[1],.027),at(a[0],a[1],.027),at(c[0],c[1],.027),at(f[0],f[1],.027)],n,PLAIN,steel,[1,3])
  const l=Math.hypot(c[0]-a[0],c[1]-a[1]),g=[(c[1]-a[1])/l,-(c[0]-a[0])/l]
  const inner=[-.851*g[0],g[1],.525*g[0]]
  b.strip([at(a[0],a[1],.027),at(a[0],a[1],-.09),at(c[0],c[1],-.09),at(c[0],c[1],.027)],inner,PLAIN,steel,[1,1])
  b.strip([at(a[0],a[1],-.09),at(a[0],a[1],-.272),at(c[0],c[1],-.272),at(c[0],c[1],-.09)],inner,DARK,black)
 }
 const il=[3.45,-.04],it=[3.63,2.61],ir=[4.53,-.04],deep=q=>at(q[0],q[1],-.272)
 b.strip([deep(q0),deep(il),deep(it),deep(q1)],n,DARK,black)
 b.strip([deep(q1),deep(it),deep(ir),deep(q2)],n,DARK,black)
 b.strip([deep(q2),deep(ir),deep(q3)],n,DARK,black)
 // 低い壁の笠木。上面は奥の床まで、見付は薄い折り曲げ。
 cap(b,[plan(HIGH),westWall[0]],4.91,.27)
 const front=[b]
 // 庇の軒天。壁の継ぎ目から外へ同じ割付で続く。
 const ceiling=builder(),{A,B,C}=eave
 const far=a=>a<B[0]?A[1]+(B[1]-A[1])*a/B[0]:a<C[0]?B[1]+(C[1]-B[1])*(a-B[0])/(C[0]-B[0]):C[1]-2.097*(a-C[0])
 // 二階の外壁に沿って西へ細くなる部分。平面は庇の西縁の延長と元形状の壁線。
 const near=a=>a<HIGH?0:a<19.35?-.47-1.488*(a-14.27):-8.03+.6237*(a-19.35)
 const seams=[-.05];for(let s=start-.05;s<20.28;s+=PITCH)seams.push(s)
 seams.push(20.28)
 for(let k=1;k<seams.length;k++){
  const s0=seams[k-1],s1=seams[k],c=(s0+s1)/2,cuts=[s0,s1]
  for(const v of [B[0],HIGH,C[0],19.35])if(v>s0+.001&&v<s1-.001)cuts.push(v)
  cuts.sort((x,y)=>x-y)
  for(let i=1;i<cuts.length;i++){
   const x=cuts[i-1],y=cuts[i],m=1e-5,d=[near(x+m),near(y-m),far(y-m),far(x+m)]
   if(d[3]-d[0]<.01&&d[2]-d[1]<.01)continue
   ceiling.face([at(x,SOFFIT,d[0]),at(y,SOFFIT,d[1]),at(y,SOFFIT,Math.max(d[1],d[2])),at(x,SOFFIT,Math.max(d[0],d[3]))],down,
    [[x-c,d[0],k],[y-c,d[1],k],[y-c,Math.max(d[1],d[2]),k],[x-c,Math.max(d[0],d[3]),k]],CEILING,steel,[(s1-s0)/2,1])
  }
 }
 // 先端の見切り。鼻隠しの下端に沿う平らな折り曲げ。
 const lip=[A,B,C,[20.28,-7.45]]
 for(let i=1;i<lip.length;i++){
  const [a,c]=[lip[i-1],lip[i]],l=Math.hypot(c[0]-a[0],c[1]-a[1]),g=[-(c[1]-a[1])/l*-1,(c[0]-a[0])/l*-1]
  const inset=q=>at(q[0]+g[0]*.055,SOFFIT-.012,q[1]+g[1]*.055),edge=q=>at(q[0],SOFFIT-.012,q[1])
  ceiling.strip([edge(a),edge(c),inset(c),inset(a)],down,PLAIN)
  const rise=q=>at(q[0]+g[0]*.055,SOFFIT,q[1]+g[1]*.055)
  ceiling.strip([inset(a),inset(c),rise(c),rise(a)],[-.851*g[0]-.525*g[1],0,.525*g[0]-.851*g[1]],PLAIN,steel,[1,1])
 }
 // 西の壁。北西の角から斜めの折り返しまで。
 const side=builder(),[nw,e,corner]=westWall
 side.wall(nw,e,{h1:4.87,start:.21,id:101})
 side.wall(e,corner,{h1:4.87,start:.19,id:141})
 cap(side,westWall,4.91,.27)
 // 凹みの前縁の帯と内側の壁。館内側の下地より20〜30mm手前に仕上げを重ねる。
 const world=recess.map(q=>toWorld(...q)),[ra,rc,rd,re]=world
 const lintel=3.3,lift=.03,rim=side.wall(ra,re,{h0:lintel,h1:4.87,start:.16,id:161,lift,base:false})
 cap(side,[ra,re],4.91,.2)
 // recessShape の天井は ra〜re まで。外へ張り出した分だけ見切りを返す。
 side.strip([rim.at(0,lintel),rim.at(rim.l,lintel),rim.at(rim.l,lintel,-lift),rim.at(0,lintel,-lift)],down,PLAIN)
 const inner=(p,q,hole,h)=>{const s=span([p,q],hole);return [box(s[0],s[1],h)]}
 const [pa,pc,pd,pe]=recess
 side.wall(ra,rc,{h1:lintel,start:.2,id:211,lift:.02,holes:inner(pa,pc,doors.out,2.35)})
 side.wall(rc,rd,{h1:lintel,start:.2,id:231,lift:.02,holes:[box(15.52-pc[0],17.52-pc[0],2.4)]})
 side.wall(rd,re,{h1:lintel,start:.2,id:261,lift:.02,holes:inner(pd,pe,doors.leave,2.35)})
 // 二階の縦格子の手すり。
 rail(side,[plan(HIGH+.05,-.13),plan(CORNER-.16,-.13),[486.31,2.42],[485.99,12.95],[487.56,14.4]],4.91)
 return [finish(b,light,north.hold(),'鏡面外壁 北'),finish(ceiling,light,north.hold(),'鏡面の軒天'),finish(side,light,west.hold(),'鏡面外壁 西と凹み'),eastWall(light,north.hold()),lobbyGlow(light)]
}
// 東の折板壁。文字のある鼻隠しと同じ面で、南東の角まで続く。b17 から筋の間隔・笠木・角の見切り・換気口を読んだ。
function eastWall(light,probe){
 const b=builder(),[A,[bx,bz]]=eastSheet,l=Math.hypot(bx-A[0],bz-A[1]),x=(bx-A[0])/l,z=(bz-A[1])/l,n=[-z,0,x]
 // s は北の角からの距離。
 const at=(s,h,d=0)=>[bx-x*s+n[0]*d,h,bz-z*s+n[2]*d]
 const sheet=(s0,s1,h0,h1,d,kind=FOLD)=>b.face([at(s1,h0,d),at(s0,h0,d),at(s0,h1,d),at(s1,h1,d)],n,[[s1,h0,0],[s0,h0,0],[s0,h1,0],[s1,h1,0]],kind,silver,[1,0])
 const block=(s0,s1,h0,h1,d0,d1,color=silver)=>{
  b.face([at(s1,h0,d1),at(s0,h0,d1),at(s0,h1,d1),at(s1,h1,d1)],n,null,TRIM,color,[1,0])
  b.face([at(s1,h1,d1),at(s0,h1,d1),at(s0,h1,d0),at(s1,h1,d0)],[0,1,0],null,TRIM,color,[1,0])
  b.face([at(s1,h0,d0),at(s0,h0,d0),at(s0,h0,d1),at(s1,h0,d1)],[0,-1,0],null,TRIM,color,[1,0])
  b.face([at(s0,h0,d1),at(s0,h0,d0),at(s0,h1,d0),at(s0,h1,d1)],[x,0,z],null,TRIM,color,[1,0])
  b.face([at(s1,h0,d0),at(s1,h0,d1),at(s1,h1,d1),at(s1,h1,d0)],[-x,0,-z],null,TRIM,color,[1,0])
 }
 // 換気口の枠の中だけ折板を切り欠く。
 const v=[1.33,2.28,3.1,3.7]
 sheet(0,v[0],-.03,ROOF,0);sheet(v[1],l,-.03,ROOF,0);sheet(v[0],v[1],-.03,v[2],0);sheet(v[0],v[1],v[3],ROOF,0)
 sheet(v[0],v[1],v[2],v[3],-.012,TRIM)
 for(const q of [[v[0]-.03,v[1]+.03,v[3]-.005,v[3]+.035],[v[0]-.03,v[1]+.03,v[2]-.035,v[2]+.005],[v[0]-.03,v[0]+.01,v[2],v[3]],[v[1]-.01,v[1]+.03,v[2],v[3]]])block(...q,-.02,.024)
 block(1.52,1.75,3.24,3.49,-.02,.13)
 block(0,l,ROOF-.1,ROOF+.018,-.12,.034);block(0,.057,-.03,SOFFIT-.012,-.03,.03)
 return finish(b,light,probe,'東の折板壁')
}
// 夜だけ見える、軒下の床に落ちる暖色の光（b15・b17・b36）。各灯の高さと広がりから照度を求め、格子の頂点に持たせる。
function lobbyGlow(light){
 const P=[],L=[],J=[],h=SOFFIT+.03,step=.6,cols=41,rows=25
 const cell=(i,j,stride,p,level)=>{
  P.push(...p);L.push(level)
  if(i&&j){
   const k=L.length-1,q=[k-stride-1,k-stride,k,k-1]
   if(Math.max(...q.map(v=>L[v]))>.004)J.push(q[0],q[1],q[2],q[0],q[2],q[3])
  }
 }
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const a=-4.8+i*step,d=.02+j*step
  let sum=0
  for(const [s,t]of downlights){const q=h*h/(h*h+(a-s)**2+(d-t)**2);sum+=q**4.4}
  const level=Math.max(0,sum/7.6-.012)
  cell(i,j,rows,northPoint(a,.012,d),level*(1.+.63*Math.max(0,1.-level)))
 }
 // b27の西通路。北扉の実際の開口幅から外へ広がる明部だけを、同じ床の光に含める。
 const [a,b]=recess,[left,right]=span([a,b],doors.out),[x,z]=toWorld(...a),[x1,z1]=toWorld(...b)
 const len=Math.hypot(x1-x,z1-z),dx=(x1-x)/len,dz=(z1-z)/len
 for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){
  const s=-2.25+(len+2.25)*i/30,d=.045+j*.25,across=Math.max(0,left-s,s-right)
  const fall=Math.exp(-((across/(.71+.23*d))**2)-.067*d*d)
  const edge=Math.min(1,i/3,(30-i)/3,(30-j)/4)
  cell(i,j,31,[x+dx*s-dz*d,.012,z+dz*s+dx*d],.85*fall*edge)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('lux',new T.Float32BufferAttribute(L,1));g.setIndex(J)
 const u=light.uniforms,lobby={get value(){return light.closing?0:1}},full=J.length
 const mat=new T.ShaderMaterial({uniforms:{night:u.night,after:u.after,nomoLobby:lobby,grain:u.grain??{value:null}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:'attribute float lux;varying float glow;varying vec2 groundUV;void main(){glow=lux;groundUV=position.xz*.39;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float night,after,nomoLobby;uniform sampler2D grain;varying float glow;varying vec2 groundUV;void main(){float textureGain=.91+.18*texture2D(grain,groundUV).r;gl_FragColor=vec4('+warm+'*max(night,after)*nomoLobby*glow*textureGain,0.);}'})
 const mesh=new T.Mesh(g,mat);mesh.name='ノモの国 軒下の床の光';mesh.userData.group=46;mesh.renderOrder=1
 // 昼は描かない。
 mesh.onBeforeRender=()=>g.setDrawRange(0,Math.max(u.night?.value??0,u.after?.value??0)>.01&&lobby.value?full:0)
 return mesh
}
// 南の壁。外階段の裏と足元まで折れて続く。points は [x,z,上端] の並び。
export function nomoLowerSouth(light,points){
 const south=makeProbe(light,{eye:[481.4,2,39.4],vault:[482,39,.165,24],axis:[-.02618,.99966],edge:256,reach:30})
 const b=builder()
 let id=301
 for(let i=1;i<points.length;i++){
  const [x,z,t]=points[i-1],[u,v,s]=points[i],l=Math.hypot(u-x,v-z)
  b.wall([x,z],[u,v],{h1:[t-.03,s-.03],start:l>2?.21:l>.5?.17:l,id})
  id+=Math.ceil(l/PITCH)+3
 }
 // 上端は折板との見切り。
 for(let i=1;i<points.length;i++){
  const [x,z,t]=points[i-1],[u,v,s]=points[i],l=Math.hypot(u-x,v-z),n=[-(v-z)/l,0,(u-x)/l],o=.034
  b.strip([[x+n[0]*o,t-.05,z+n[2]*o],[u+n[0]*o,s-.05,v+n[2]*o],[u+n[0]*o,s+.012,v+n[2]*o],[x+n[0]*o,t+.012,z+n[2]*o]],n,PLAIN)
  b.strip([[x+n[0]*o,t+.012,z+n[2]*o],[u+n[0]*o,s+.012,v+n[2]*o],[u-n[0]*.03,s+.012,v-n[2]*.03],[x-n[0]*.03,t+.012,z-n[2]*.03]],[0,1,0],PLAIN)
  b.strip([[x,t-.05,z],[u,s-.05,v],[u+n[0]*o,s-.05,v+n[2]*o],[x+n[0]*o,t-.05,z+n[2]*o]],[0,-1,0],PLAIN,steel,[1,1])
 }
 return finish(b,light,south.hold(),'鏡面外壁 南')
}
function cap(b,path,y,depth){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],l=Math.hypot(u-x,v-z),n=[-(v-z)/l,0,(u-x)/l],o=.036
  const p=(q,h,d)=>[q[0]+n[0]*d,h,q[1]+n[2]*d],a=path[i-1],c=path[i]
  b.strip([p(a,y-.052,o),p(c,y-.052,o),p(c,y+.008,o),p(a,y+.008,o)],n,PLAIN)
  b.strip([p(a,y+.008,o),p(c,y+.008,o),p(c,y+.008,-depth),p(a,y+.008,-depth)],[0,1,0],PLAIN)
  b.strip([p(a,y-.052,0),p(c,y-.052,0),p(c,y-.052,o),p(a,y-.052,o)],[0,-1,0],PLAIN,steel,[1,1])
 }
}
// 平鋼の縦格子。b4 の18帯の範囲に約45本、高さは b15 の低い壁との比0.234から約1.1m。
function rail(b,path,y){
 const bar=(p,w,x,z,h0,h1)=>{
  const c=[[-w[0],-w[1]],[w[0],-w[1]],[w[0],w[1]],[-w[0],w[1]]].map(([s,d])=>[p[0]+x*s-z*d,p[1]+z*s+x*d])
  const g=[[z,0,-x],[x,0,z],[-z,0,x],[-x,0,-z]]
  for(let i=0;i<4;i++){const a=c[i],e=c[(i+1)%4];b.face([[a[0],h0,a[1]],[e[0],h0,e[1]],[e[0],h1,e[1]],[a[0],h1,a[1]]],g[i],null,PAINT,white,[1,0])}
  if(w[0]>.1)for(const [h,s]of [[h1,1],[h0,-1]])b.face(c.map(q=>[q[0],h,q[1]]),[0,s,0],null,PAINT,white,[1,0])
 }
 for(let i=1;i<path.length;i++){
  const [x0,z0]=path[i-1],[x1,z1]=path[i],l=Math.hypot(x1-x0,z1-z0),x=(x1-x0)/l,z=(z1-z0)/l,m=[(x0+x1)/2,(z0+z1)/2]
  bar(m,[l/2,.025],x,z,y+1.09,y+1.106);bar(m,[l/2,.02],x,z,y+.07,y+.084)
  const count=Math.max(2,Math.round(l/.138))
  for(let k=0;k<count;k++){const s=(k+.5)*l/count;bar([x0+x*s,z0+z*s],[k%12===0?.012:.006,.0225],x,z,y+(k%12===0?0:.075),y+1.092)}
 }
}
