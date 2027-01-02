import {stepLines,exhibitionGate} from './france-walk.js'
import {dividers} from './france-floors.js'
import {readModel} from './resources.js'
// P12　ピンク色の金属板と光のカーテン。PLATEAUの段と側面を独立に再照明する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {channel,incandescent} from './fixtures.js'
import {bakery} from './france-bakery.js'
import {pennants} from './france-signs.js'
import {batch} from './scenery.js'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const origin=V(212.86933,0,-12.182596)
const angle=Math.atan2(.8733853,-.4870299)

// 形が分割されている吊り材を位置と上下端でまとめ、同じ棒の各面に同じ中心を渡す。
// 構造や索引は変えない。版が違う場合は描画を従来どおりに戻す。
export function franceCurtainCentres(geometry,indices,codes){
 const p=geometry.getAttribute('position'),n=p?.count
 if(n!==32070||indices.length!==26641*3||codes.length!==26641)return null
 const parent=Int32Array.from({length:n},(_,i)=>i),used=new Uint8Array(n)
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 let faces=0
 for(let j=0;j<codes.length;j++)if(codes[j]===4){
  const a=indices[j*3],b=indices[j*3+1],c=indices[j*3+2],x=find(a),y=find(b),z=find(c)
  parent[y]=x;parent[z]=x;used[a]=used[b]=used[c]=1;faces++
 }
 if(faces!==3304)return null
 for(let j=0;j<codes.length;j++)if(codes[j]!==4){
  if(used[indices[j*3]]||used[indices[j*3+1]]||used[indices[j*3+2]])return null
 }
 const parts=new Map()
 for(let i=0;i<n;i++)if(used[i]){const r=find(i);if(!parts.has(r))parts.set(r,[]);parts.get(r).push(i)}
 const items=[]
 for(const ids of parts.values()){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(const i of ids){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)}
  if(y1-y0>.5&&Math.max(x1-x0,z1-z0)<.14)items.push({ids,x0,y0,z0,x1,y1,z1})
 }
 if(items.length!==308)return null
 const roots=Int32Array.from({length:items.length},(_,i)=>i)
 const root=i=>{while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i]}return i}
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
  const a=items[i],b=items[j],dx=(a.x0+a.x1-b.x0-b.x1)*.5,dz=(a.z0+a.z1-b.z0-b.z1)*.5
  if(Math.hypot(dx,dz)<.08&&Math.abs((a.y1-a.y0)-(b.y1-b.y0))<.2&&Math.abs(a.y0+a.y1-b.y0-b.y1)<.4)roots[root(j)]=root(i)
 }
 const groups=new Map()
 for(let i=0;i<items.length;i++){const r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(items[i])}
 if(groups.size!==118)return null
 const out=new Float32Array(n*4)
 for(const group of groups.values()){
  const x0=Math.min(...group.map(a=>a.x0)),x1=Math.max(...group.map(a=>a.x1)),z0=Math.min(...group.map(a=>a.z0)),z1=Math.max(...group.map(a=>a.z1))
  if(Math.max(x1-x0,z1-z0)>.11)return null
  for(const a of group)for(const i of a.ids)out.set([(x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.5,(z1-z0)*.5],i*4)
 }
 return out
}

const curtainVertex='attribute vec4 slatCentre;\nuniform vec2 slatViewport;\nvarying float slatAcross,slatHalf;\n'+vert.replace(
 '  gl_Position=projectionMatrix*viewMatrix*world;',`  gl_Position=projectionMatrix*viewMatrix*world;
  slatAcross=0.;slatHalf=2.;
  if(slatCentre.w>0.){
   vec3 mid=vec3(slatCentre.x,position.y,slatCentre.y);
   vec4 C=projectionMatrix*viewMatrix*modelMatrix*vec4(mid,1.);
   vec4 X=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(slatCentre.z,0.,0.),1.);
   vec4 Z=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(0.,0.,slatCentre.w),1.);
   vec4 Y=projectionMatrix*viewMatrix*modelMatrix*vec4(mid+vec3(0.,1.,0.),1.);
   if(slatViewport.x>=1.&&slatViewport.y>=1.&&min(min(C.w,X.w),min(Z.w,Y.w))>.15&&gl_Position.w>.15){
    vec2 up=(Y.xy/Y.w-C.xy/C.w)*slatViewport;
    vec2 across=normalize(vec2(-up.y,up.x)+vec2(.000001,0.));
    // 吊り材は円に近い断面。矩形の外接幅を使うと斜めから過大に太く見える。
    float halfWidth=.5*length(vec2(dot((X.xy/X.w-C.xy/C.w)*slatViewport,across),dot((Z.xy/Z.w-C.xy/C.w)*slatViewport,across)));
    float scale=1.+.5/max(.0001,halfWidth);
    vec2 offset=.5*(gl_Position.xy/gl_Position.w-C.xy/C.w)*slatViewport;
    float along=dot(offset,across);
    slatAcross=along*scale;slatHalf=halfWidth;
    offset+=across*along*(scale-1.);
    gl_Position.xy=(C.xy/C.w+2.*offset/slatViewport)*gl_Position.w;
   }
  }`)
const curtainAlpha='varying float slatAcross,slatHalf;\n'
function hall(u,y,v){
  return V(u,y,v).applyAxisAngle(V(0,1,0),angle).add(origin)
}
const metal=`
uniform float captureFloor;
uniform highp samplerCube hallView;
uniform float hallSize;
uniform vec3 centre;
const vec2 U0=vec2(-.4870299,-.8733853),V0=vec2(.8733853,-.4870299);
const vec2 base=vec2(212.86933,-12.182596);
vec3 coord(vec3 p){
 return vec3(dot(p.xz-base,U0),p.y,dot(p.xz-base,V0));
}
float stroke(float x,float halfSize){
 float dx=max(.0001,fwidth(x));
 float phase=abs(fract(x+.5)-.5);
 return clamp((halfSize-phase)/dx+.5,0.,1.)*min(1.,2.*halfSize/dx)*(1.-smoothstep(.22,.6,dx));
}
// 幅より細かい反射のうねりは、画素内で平均化される成分へ移す。
float resolvedWave(float phase){
 float width=abs(dFdx(phase))+abs(dFdy(phase));
 return 1.-smoothstep(.5,3.141593,width);
}
vec3 colors(vec3 p){
  // 左の青、右の赤の壁灯に加えて吊り材を上下に走る光
  vec3 blue=vec3(.108,.255,1.14),white=vec3(.885,.93,1.),red=vec3(1.27,.122,.161);
  float x=p.x+.62*sin(p.y*.42-time*.58);
  float phase=.5+.5*cos(.284*time-1.14);
  float breathe=pow(smoothstep(.22,.935,phase),2.);
  vec3 tint=mix(blue,white,smoothstep(-7.7,-2.,x));
  tint=mix(tint,red,smoothstep(2.,7.85,x));
  tint=mix(tint,mix(vec3(.132,.44,1.17),vec3(1.2,.105,.79),smoothstep(-8.,3.3,x)),breathe*(1.-smoothstep(5.,9.,abs(x))));
  float wave=pow(max(0.,cos(.452*x+.23*p.y-time*.87)),4.);
  return mix(tint,vec3(1.32,.095,.112),.78*pow(sat(cos(.198*time+1.2)),5.))*(.8+.245*wave);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 p=coord(P);
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 eye=normalize(cameraPosition-P);
 float on=max(night,smoothstep(.05,.82,after));
 float fres=pow(1.-sat(dot(n,eye)),4.);
 vec3 color;
 float alpha=1.;
 #if LAYER == 1 || LAYER == 8 || LAYER == 7
 float h=abs(n.y);
 float x=dot(n.xz,V0),z=dot(n.xz,U0);
 float s=dot(p.xz,normalize(vec2(x+.0001,-z)));
 float u=(abs(z)>.68?p.z:p.x);
 float pitch=1.108;
 if(p.z>6.18&&abs(z)>.11&&h<.42){
   vec2 arc=p.xz-vec2(-.81,2.338);
   u=atan(arc.x,arc.y)*7.95;
 }
 float seam=stroke(u/pitch,.0026);
 float plates=stroke(p.y/.89,.0014);
 if(h>.64)plates=stroke(p.z/.905,.0034);
 vec3 side=normalize(cross(n,vec3(.00002,1.,.00004)));
 float waveA=u*5.67+.21*p.y,waveB=p.y*12.13+u,waveC=s*29.;
 float bend=sin(waveA)*.00235*resolvedWave(waveA)
   +.00091*cos(waveB)*resolvedWave(waveB)+.00037*cos(waveC)*resolvedWave(waveC);
 n=normalize(n+side*bend);
 vec3 r=reflect(-eye,n);
 vec3 offset=P-centre;
 vec3 box=mix(vec3(-24.,-5.2,-39.),vec3(49.,21.,39.),step(vec3(0.),r));
 vec3 line=(box-offset)/mix(min(r,vec3(-.0001)),max(r,vec3(.0001)),step(vec3(0.),r));
 float walk=max(.12,min(line.x,min(line.y,line.z)));
 vec3 ray=normalize(offset+walk*r);
 // 反射方向が画素内で大きく変わる面だけ、既存キューブのミップを使う。
 float footprint=max(length(dFdx(ray)),length(dFdy(ray)))*hallSize;
 float reflectionLod=max(.66+.67*fres+.51*h,log2(max(1.,footprint)));
 vec3 bounce=textureLod(hallView,ray,reflectionLod).rgb;
 bounce/=1.+.48*max(max(bounce.r,bounce.g),bounce.b);
 bounce=mix(bounce,vec3(dot(bounce,vec3(.26,.53,.21))),.26);
 float glancing=1.-smoothstep(.08,.44,abs(r.y));
 bounce+=vec3(.079,.086,.097)*(1.-on)*(.44+.56*glancing);
 vec3 copper=vec3(1.,.687,.649);
 vec3 alloy=mix(copper,vec3(1.,.87,.754),.51*fres);
 vec3 basecoat=mix(vec3(.265,.204,.193),vec3(.087,.029,.022),on);
 color=bounce*alloy*(1.03+.062*fres)+basecoat;
 // 外へ向いた面は、銅色の鏡に空が映る（昼 uNu5mdEniTg・夕方 pUMLBiJQU9Q と 171・172・173）
 float outer=smoothstep(.02,.14,r.y)*smoothstep(-.1,.35,dot(r.xz,V0))*(1.-smoothstep(.42,.7,h))*step(5.,p.z);
 vec3 skyward=mix(atmosphere(r),vec3(.88,.88,.88)*(1.-on),.62*(1.-on));
 color=mix(color,skyward*mix(vec3(1.,.72,.65),vec3(1.,.80,.76),on)*.92,outer*mix(1.,.35,on));
 color+=max(0.,dot(n,sun))*.123*copper*(1.-on);
 color+=pow(sat(dot(r,sun)),1238.)*vec3(3.2,2.3,1.97)*(1.-on);
 color+=colors(p)*on*(.062+.107*pow(sat(abs(r.y)),10.));
 // 入口の向かい合う金属板に両側の線灯が映る。上階・奥には回さない。
 float ends=smoothstep(-.6,.6,p.z)*(1.-smoothstep(10.62,11.42,p.z));
 float spill=on*ends*smoothstep(6.1,9.21,abs(p.x))*abs(z)*(1.-h);
 vec3 wallLight=mix(vec3(.009,.073,1.04),vec3(.86,.011,.057),smoothstep(-6.,6.,p.x));
 color+=wallLight*spill*(.52+.39*glancing+.36*exp(-p.y*.29));
 // 暗い天井の反射と、折返しに映り込む赤と青を区別する。
 float rail=smoothstep(.1,.8,p.z)*(1.-smoothstep(6.1,6.84,p.y));
 vec3 reflection=mix(vec3(.017,.034,.915),vec3(1.04,.016,.061),smoothstep(-5.,4.,p.x));
 color=mix(color,color*.48+reflection*(.083+.36*pow(sat(.5+.5*r.y),2.)),on*rail*(1.-h));
 color*=1.-(.56*seam+.16*plates);
 #if LAYER == 7
 color=mix(color,vec3(dot(color,vec3(.33,.46,.21)))*vec3(.98,.98,1.02),.83)*.87;
 // 天井は黒い鏡面の板。映り込みだけが見える
 color=mix(max(color-vec3(.17),vec3(0.))*.62+vec3(.022),color,on);
 #elif LAYER == 8
 color*=.81;
 #endif
 #elif LAYER == 2
 float seam=stroke(p.x/.75,.0035)+stroke(p.z/.75,.0035);
 color=mix(vec3(.479,.452,.432),vec3(.202,.138,.113),on)*(1.-seam*.39);
 color+=vec3(.073,.071,.059)*fres;
 // 暗い蹴込みと左右の膜から色を受ける踏面。二連目の上端は青に戻る。
 float beam=smoothstep(-6.23,.89,p.x+1.78*(1.-smoothstep(3.,6.,p.z)));
 vec3 hue=mix(vec3(.063,.056,.73),vec3(1.16,.016,.108),beam);
 color=mix(color,color*.289+hue*(.61+.191*fres),on*(1.-smoothstep(5.82,6.37,p.y)));
 #elif LAYER == 3
 color=mix(vec3(.162,.132,.12),vec3(.031,.014,.029),on);
 #elif LAYER == 4
 vec3 tint=colors(p);
 float beatPhase=1.86*p.y+.714*p.x+1.674*p.z+time*2.68;
 float beat=mix(.10473633,pow(sat(sin(beatPhase)),14.),resolvedWave(beatPhase));
 // 吊り材の左右に既設の壁灯を映す。時系列は既存のまま。
 float axial=pow(sat(dot(n,eye)),6.);
 vec3 sideRay=reflect(-eye,n);
 float sideView=dot(sideRay.xz,U0);
 vec3 wallTint=mix(vec3(.108,.255,1.14),vec3(1.27,.122,.161),smoothstep(-.45,.45,sideView));
 float sideGloss=pow(abs(clamp(sideView,-1.,1.)),4.)*(1.-smoothstep(9.21,18.42,abs(sign(sideView)*9.21-p.x)));
 float sparklePhase=.84*p.x+2.43*p.z-time*.548;
 float sparkle=mix(.13671875,pow(sat(sin(sparklePhase)),8.),resolvedWave(sparklePhase));
 float joints=stroke((p.y-.19)/.86,.006);
 // 昼、吊り材の反射に上下方向を反映。分節の小口では反射を抑える。
 vec3 glass=(.374+.169*axial+.514*fres)*vec3(.89,.889,.91);
 glass+=mix(vec3(.067,.05,.041),vec3(.097,.129,.17),smoothstep(-.42,.42,sideRay.y))*(.31+.69*fres)*(1.-joints);
 sideGloss*=1.-.88*joints;
 float rim=pow(1.-sat(dot(n,eye)),1.22);
 color=mix(glass,tint*(.146+.181*axial+beat*(.38+.753*sparkle))+.024+.12*fres+.49*wallTint*sideGloss,on)*(1.-joints*.58);
 color+=rim*mix(vec3(.33,.372,.444),tint*.641,on);
 alpha=min(.98,.223+.64*rim+.45*joints+on*(.134+.224*beat));
 #elif LAYER == 5 || LAYER == 9 || LAYER == 10
 // FRANCE とフランスのチャンネル文字。支持材・小口は反射光のみ。
 // 旧版の面分類がキャッシュされていても吊り材に白色を流さない。
 float face=abs(dot(n.xz,V0));
 vec3 bounce=colors(p);
 float edge=pow(sat(1.-abs(dot(n,eye))),3.);
 float rod=sat(dot(n,normalize(vec3(.562,.169,-.695))));
 vec3 steel=vec3(.193,.201,.204)+vec3(.194,.207,.234)*rod+.117*edge;
 vec3 bleed=mix(vec3(.046,.042,.052),bounce*.331,.294+.217*rod)+edge*.043;
 color=mix(steel,bleed,on);
 if(LAYER==10||(LAYER==5&&p.z>9.98)){
   vec3 side=mix(vec3(.358,.361,.366),vec3(.634,.629,.682),rod);
   color=mix(side,.163*side+.099*bounce+vec3(.036,.031,.029),on);
 }
 if(LAYER==5&&p.z>10.114&&face>.994){
   vec3 enamel=vec3(.958,.95,.919)*(.738+.18*sat(dot(n,sun))+.083*edge);
   color=mix(enamel,vec3(1.324,1.278,1.206)*(.91+.09*sat(dot(n,eye))),on);
 }
 #elif LAYER == 6
 float seam=stroke(p.y*1.32,.0019);
 float weave=stroke(p.z*157.,.12);
 float hem=1.-smoothstep(.023,.048,abs(p.y-.165));
 float edge=.43+.55*sat(dot(n,normalize(vec3(.75,.5,.364))));
 float lobe=.57+.432*dot(n,eye)*dot(n,eye);
 // 日陰でも白く見える厚手の布（171・172・173、背後に光源のない昼）
 vec3 cloth=vec3(.985,.98,.975)*(.51+.41*edge+.09*lobe+.04*sat(p.y/13.));
 vec3 wash=colors(p)*(.405+.426*lobe+.337*pow(sat(p.y/16.),4.)+.653*exp(-p.y*.54));
 float fringe=.5+.5*cos(.581*p.z+1.4);
 // ピンク一色になるのを避け、布のひだと裾の照り返しを残す。
 float foot=pow(sat(cos(4.15*p.z+.8)),3.)*exp(-.27*max(0.,p.y-.36));
 vec3 source=mix(vec3(.006,.134,1.13),vec3(1.064,.005,.079),step(0.,p.x));
 float scallop=.5+.5*dot(n,normalize(vec3(.32,.07,-.941)));
 float flood=.36+.357*scallop+.368*exp(-.31*max(0.,p.y));
 wash=mix(wash,source*flood,.825);
 wash+=vec3(.132,.015,.153)*smoothstep(3.7,15.,p.y);
 wash*=.593+.451*scallop+.146*lobe;
 wash+=foot*mix(vec3(.025,1.21,1.14),vec3(1.36,.727,.016),step(0.,p.x));
 wash*=.596+.495*fringe+.12*pow(sat(abs(n.y)),7.);
 wash+=vec3(.016,.005,.032)*lobe;
 color=mix(cloth,wash*(.72+.28*edge),on)*(1.-.25*hem-.106*weave-.11*seam);
 #elif LAYER == 11
 // 踊り場の連窓。昼は外部の反射が勝ち、点灯時には室内が透ける。
 vec3 ray=reflect(-eye,n);
 vec3 fromHall=textureLod(hallView,ray,.815).rgb;
 color=fromHall/(1.+fromHall)*mix(vec3(.437,.456,.515),vec3(.511,.428,.412),on);
 vec3 flare=mix(vec3(.013,.052,.528),vec3(.711,.041,.108),smoothstep(-.6,.4,dot(ray.xz,U0)));
 color+=colors(p)*.026+flare*on*.58;
 alpha=mix(.844,.305,on)+fres*.13;
 #endif
 gl_FragColor=vec4(haze(max(color,vec3(.001)),P),alpha);
}
`
function ribbons(light,group,data,letters){
 const root=new T.Group()
 root.position.copy(origin);root.rotation.y=angle;group.add(root)
 const steel=light.material(10,null,[1,1,1])
 const round=batch(root,steel,new T.CylinderGeometry(.5,.5,1,12))
 const led=batch(root,incandescent(light,[1.,.71,.51],.67,.83),new T.CylinderGeometry(.5,.5,1,7))
 const tile=batch(root,steel)
 for(const [a,b] of data.noses){
   const start=V(...a),end=V(...b),mid=start.clone().lerp(end,.5),diff=end.clone().sub(start)
   const yaw=Math.atan2(-diff.z,diff.x)
   tile(mid.x,mid.y+.003,mid.z,diff.length(),.008,.038,0x282939,yaw)
   tile(mid.x,mid.y+.008,mid.z,diff.length(),.002,.009,0xb4aeab,yaw)
 }
 // 竣工写真と会期の映像に見える左右列の仕切り。通行判定と同じ折れ線。
 stepLines(data)
 for(const line of dividers){
   let last
   for(const [i,[x,y,z]] of line.entries()){
     const p=V(x,y+.89,z)
     if(last)round.bar(last,p,.043,0x302b31)
     if(i%3===0||i===line.length-1){
       round.bar(V(x,y,z),p,.038,0x302b31)
       round(x,y+.01,z,.092,.018,.092,0x443a38)
     }
     last=p
   }
 }
 let residual=0
 for(const [x,y,z,X,Y,Z,u,dy,v] of data.rails){
   const A=V(x,y,z),B=V(X,Y,Z)
   const size=A.distanceTo(B)
   // 2本の手すり、ブラケットと根元の丸座
   for(const [h,w] of [[.315,.043],[.537,.036]]){
     const s=V(u*.085,-h,v*.085)
     const a=A.clone().add(s),b=B.clone().add(s)
     round.bar(a,b,w,0x3e3330)
     for(let t=.21+residual;t<size;t+=1.03){
       const q=a.clone().lerp(b,t/size).add(V(0,-.024,0))
       const j=q.clone().add(V(-u*.085,0,-v*.085))
       round.bar(j,q,.017,0x5d4d48)
       round.bar(j,j.clone().add(V(u*.011,0,v*.011)),.066,0x443332)
     }
   }
   residual=(residual+1.03-size%1.03)%1.03
 }
 for(const [x,y,z] of data.sticks){
   round(x,y+.022,z,.104,.046,.104,0x605e64)
   led(x,y-.004,z,.092,.009,.092,0xfbecff)
 }
 // 階段正面の販売窓。PLATEAUの窓幅7.25mと奥行き(.48/.69)、
 // CRÉÉ 414 p.196 と会期映像39.06〜43.74秒。大きな頭文字と小さい大文字。
 const outlines={}
 for(const word of ['BISTRO','BLUE OCEAN DOME','GALLERY EAST']){
   const curves=letters[word][2].slice().sort((a,b)=>left(a)-left(b))
   function left(q){return Math.min(...q[0].filter((_,i)=>!(i%2)))}
   word.replaceAll(' ','').split('').forEach((c,i)=>{outlines[c]=curves[i]})
 }
 let advance=0
 const glyphs=[...'BOULANGERIE'].map((c,i)=>{
   const shape=outlines[c],x=shape[0].filter((_,j)=>!(j%2)),min=Math.min(...x),scale=i?1:1.51
   const data=shape.map(a=>a.map((v,j)=>j%2?v*scale:advance+(v-min)*scale))
   advance+=(Math.max(...x)-min)*scale+13
   return data
 })
 const word=channel(root,{BOULANGERIE:[advance,162,glyphs]},light)
 word('BOULANGERIE',V(-1.055,2.44,.033),V(0,0,1),2.72,.452,.051)
 const lit=incandescent(light,[1.12,.938,.772],1.98,.945)
 const strip=batch(root,lit)
 const ball=batch(root,lit,new T.SphereGeometry(.5,12,8))
 // 3-47-0 の連窓2面。会期映像73.65〜78.13秒に写る方立、球灯、輪状照明。
 // 窓越しに見える範囲を作る。展示室の右壁（u=-3.866）を越えない。
 const mid=-.012,w=7.713
 for(let i=0;i<=6;i++)tile(mid+w*(i/6-.5),7.063,.035,.047,2.803,.071,0x262529)
 for(const y of [5.703,8.421])tile(mid,y,.035,w,.079,.071,0x272629)
 strip(mid,7.052,-3.866,7.65,2.81,.05,0x623e2a)
 for(let i=0;i<32;i++)strip(-3.686+i*.237,7.04,-3.827,.02,2.78,.03,0x432a1d)
 for(const x of [-3.79,3.824])strip(x,7.052,-1.925,.053,2.81,3.877,0x63422e)
 strip(mid,8.477,-1.93,w,.052,3.899,0x776659)
 tile(mid,5.617,-1.93,w,.086,3.899,0x423731)
 for(const x of [-2.61,-1.18,.19]){
   for(const t of [0,2.09,4.19]){
     const u=x+.174*Math.cos(t),v=-1.48+.147*Math.sin(t),y=7.883-.157*Math.cos(t*.786)
     round(u,(8.42+y)*.5,v,.018,8.42-y,.018,0x2f2826)
     ball(u,y,v,.213,.213,.213,0xfff6e3)
   }
 }
 const arc=t=>V(1.921+1.075*Math.sin(t),7.781+.163*Math.sin(2*t),-1.485+.551*Math.sin(2*t))
 for(let j=0;j<64;j++)strip.bar(arc(j*pi/32),arc((j+1)*pi/32),.057,0xfff4c9)
 for(const s of [-1,1]){
   const x=9.157*s
   round(x,7.811,.355,.061,14.637,.061,0x2b2a2f)
   for(let j=0;j<26;j++){
     const y=.74+j*.558
     tile(x,y,.461,.187,.138,.231,0x1c1c1e,0,-.19)
     led.bar(V(x,y+.021,.574),V(x,y+.023,.59),.087,s<0?0x2348ff:0xff0f1b)
   }
 }
 strip.add();ball.add()
 tile.add();round.add();led.add()
}

// 入口の標識。布は2cm幅の波を縫い合わせた形状で、支柱と別に揺れる。
export const gateSigns=[[31454,31749],[30350,30645],[39402,39697],[42592,42873],[46582,46863]]
function directions(group,light,letters){
 const dark=0x36373b,ink=0x26272f
 const frame=light.material(10,null,[1,1,1])
 const white=incandescent(light,[.892,.887,.872],.862,1.27)
 const signs=pennants(group,light,origin,angle,frame)
 const flag=new T.ShaderMaterial({
  uniforms:light.uniforms,side:T.DoubleSide,
  vertexShader:vert.replace('world=modelMatrix*world;',`
    float drop=pow(1.-uv.y,2.);
    float middle=1.-smoothstep(.11,.64,abs(position.x));
    float fold=cos(position.x*13.-time*1.8+2.3*uv.y);
    world.z+=sin(position.x*42.+position.y*2.3)*.004+(.036*fold+.145*middle)*drop;
    world.y+=(.136*middle+.022*fold)*drop;
    world.x+=.017*sin(13.*position.x+time)*drop;
    world=modelMatrix*world;`).replace('void main(){','uniform float time;\nvoid main(){'),
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    float sky=.698+.23*dot(n,normalize(vec3(.73,.23,-.561)));
    float panel=fract(U.x*3.);
    float seam=abs(fract(panel*5.)-.5);
    float outside=pow(abs(2.*U.x-1.),1.7);
    float from=.205-.071*outside,to=.694+.2*outside;
    if(abs(panel-.5)>.492-.047*pow(1.-U.y,1.81))discard;
    float line=1.-smoothstep(.067,.129,seam);
    float slit=1.-smoothstep(.001,.126,U.y);
    float cut=smoothstep(from-.014,from+.029,U.y)*(1.-smoothstep(to-.02,to+.008,U.y));
    if(seam<.071*cut)discard;
    float value=sky*(1.-.273*line+.031*slit-.18*pow(U.y,6.));
    vec3 cloth=mix(vec3(.893,.909,.933)*value,vec3(.381,.356,.477)*value,night);
    gl_FragColor=vec4(haze(cloth,P),1.);
  }`})
 const glyphs=[
  ['展示室','EXHIBITION','EXPOSITION'],
  ['レストラン','RESTAURANT','BISTRO'],
  ['ファストパス','FRANCE FAST PASS']
 ]
 for(const [i,x,z] of [[0,...exhibitionGate],[1,232.4934,-19.8078],[2,233.2549,-18.4219]]){
   const root=new T.Group()
   root.position.set(x,0,z)
   root.rotation.y=Math.atan2(.8768,-.48086)
   group.add(root)
   const box=batch(root,frame)
   const round=batch(root,frame,new T.CylinderGeometry(.5,.5,1,12))
   const text=channel(root,letters,light)
   const h=3.654,w=1.479
   const tube=.071
   const leg=(x,y)=>V(x,y,0)
   for(const sign of [-1,1]){
     const px=w*.5*sign
     round(px,(h-.086)*.5,0,tube,h-.086,tube,dark)
     round(px,.036,0,.114,.072,.114,0x565657)
     round(px,.006,0,.162,.012,.162,ink)
     for(let j=0;j<8;j++){
       const arc=k=>leg(sign*(w*.5-.086+.086*Math.cos(k*pi/16)),h-.086+.086*Math.sin(k*pi/16))
       round.bar(arc(j),arc(j+1),tube,dark)
     }
   }
   round.bar(leg(-w*.5+.086,h),leg(w*.5-.086,h),tube,dark)
   const size=.861
   const W=1.398
   const panel=new T.Mesh(new T.PlaneGeometry(W,size,144,16),flag)
   panel.position.y=3.071-size*.5;root.add(panel)
   box(0,3.346,0,1.414,.541,.049,ink)
   round.bar(leg(-.69,3.068),leg(.69,3.068),.032,0x737579)
   for(const face of [1,-1]){
     const f=V(0,0,face),p=(x,y,z=.031)=>V(x*face,y,z*face)
     signs.icon(i,root,face)
     glyphs[i].forEach((label,row)=>{
       const wi= [[.422,.534,.562],[.555,.574,.321],[.636,.738]][i][row]
       text(label,p(wi*.5-.542,(i===2?3.341:3.384)-row*.117,.025),f,wi,row?.068:.096,.0019,white)
     })
   }
   box.add()
   round.add()
 }
 signs.end()
}
export async function france(renderer,scene,light,mobile,film){
 const [data,letters]=await Promise.all(['escalier','letters'].map(s=>readModel('model/'+s+'.json')))
 const group=new T.Group()
 scene.add(group)
 group.name='フランス館　銅板と光のカーテン'
 directions(group,light,letters)
 const details=new T.Group();group.add(details)
 ribbons(light,details,data,letters)
 let shop
 const anchor=hall(-.15,5.2,11.45)
 const cube=new T.WebGLCubeRenderTarget(mobile?256:film?1024:512,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const camera=new T.CubeCamera(.12,3200,cube)
 camera.position.copy(anchor)
 const uniforms={...light.uniforms,hallView:wrap(cube.texture),hallSize:wrap(cube.width),centre:wrap(anchor)}
 const slatViewport=new T.Vector2(1,1),viewport=new T.Vector4()
 const panels=Array.from({length:11},(_,i)=>new T.ShaderMaterial({
   defines:{LAYER:i+1},uniforms:i===3?{...uniforms,slatViewport:wrap(slatViewport)}:uniforms,side:T.DoubleSide,
   vertexShader:i===3?curtainVertex:vert,
   fragmentShader:i===3?curtainAlpha+varying+air+metal.replace(' gl_FragColor=vec4(haze(max(color,vec3(.001)),P),alpha);',' alpha*=pow(clamp(min(2.*slatHalf,slatHalf+.5-abs(slatAcross)),0.,1.),.76);\n gl_FragColor=vec4(haze(max(color,vec3(.001)),P),alpha);'):varying+air+metal
 }))
 panels[3].defaultAttributeValues.slatCentre=[0,0,0,0]
 for(const i of [3,10]){
   panels[i].transparent=true
   panels[i].depthWrite=false
   panels[i].forceSinglePass=true
 }
 for(const sign of [-1,1]){
   const color=sign<0?[.48,1.13,7.13]:[6.18,.24,.51]
   for(const [a,b] of [[.28,4.94],[5.03,10.62]]){
     light.rig.line(hall(sign*9.21,.219,a).toArray(),hall(sign*9.21,.219,b).toArray(),color,5.47,.592)
   }
 }
 const cel=new Uint8Array(data.n)
 data.ranges.forEach(([l,r,c])=>cel.fill(c,l,r+1))
 // 3-47-0 の連窓。上階入口11910〜11911とは別。
 cel.fill(11,12361,12363)
 // 同じ区画に東ゲート側の建物も含まれる。金属面が視野の外にある間は
 // 6方向への反射の更新を保留し、画面に入ったフレームの描画前に反映する。
 const extent=new T.Box3(),frustum=new T.Frustum(),clip=new T.Matrix4(),vertex=V()
 let last=''
 function split(hi){
   const obj=hi.find(m=>m.userData.label==='3-47-0')
   const mesh=obj.geometry,idx=mesh.index.array
   if(idx.length!==data.n*3)throw Error('フランス館の部材索引を再作成してください')
   const centres=franceCurtainCentres(mesh,idx,cel)
   if(centres)mesh.setAttribute('slatCentre',new T.BufferAttribute(centres,4))
   const previous=obj.onBeforeRender
   obj.onBeforeRender=function(renderer,...args){
     previous?.call(this,renderer,...args)
     if(renderer.getCurrentViewport){renderer.getCurrentViewport(viewport);slatViewport.set(viewport.z,viewport.w)}
     else{const target=renderer.getRenderTarget();if(target)slatViewport.set(target.width,target.height);else renderer.getDrawingBufferSize(slatViewport)}
   }
   const groups=Array.from({length:panels.length+1},()=>[])
   for(let j=0;j<data.n;j++)groups[cel[j]].push(idx[j*3],idx[j*3+1],idx[j*3+2])
   extent.makeEmpty()
   for(const tag of [1,7,8])for(const i of groups[tag]){
     extent.expandByPoint(vertex.fromBufferAttribute(mesh.attributes.position,i))
   }
   extent.expandByScalar(2)
   // 見上げ・見下ろしでも水面に映る側は準備する。上下に反転した像を含める。
   extent.min.y=Math.min(extent.min.y,-extent.max.y-12)
   extent.max.y=Math.max(extent.max.y,25-extent.min.y)
   mesh.clearGroups()
   let k=0
   groups.forEach((list,i)=>{mesh.addGroup(k,list.length,i);k+=list.length})
   mesh.setIndex(groups.flat())
   obj.material=[obj.material,...panels]
   last=''
 }
 function update(view,enabled){
   const near=view.position.distanceTo(anchor)
   group.visible=near<107;details.visible=enabled&&near<86
   if(enabled&&!shop&&near<56)shop=bakery(details,light,origin,angle)
   // 区画を離れた後も看板用の画像を遠方で解放する。
   if(shop)shop(view.position)
   if(!enabled)return
   const u=light.uniforms
   const key=[u.night.value,u.rain.value,u.dream.value,Math.round(u.after.value*8),Math.round(u.dusk.value*7),Math.round(u.sun.value.x*6)].join('/')
   if(key===last)return
   if(!film&&!extent.isEmpty()){
     view.updateMatrixWorld()
     // 水面の反射と視野際に余裕を持たせる。撮影モードは全方向を常に扱う。
     clip.copy(view.projectionMatrix)
     clip.elements[0]*=.78
     clip.elements[5]*=.78
     if(!frustum.setFromProjectionMatrix(clip.multiply(view.matrixWorldInverse)).intersectsBox(extent))return
   }
   const old=u.wetMirror.value,level=u.wetLevel.value
   u.wetMirror.value=null;u.wetLevel.value=-100
   for(const i of [0,6,7,10])panels[i].visible=false
   try{camera.update(renderer,scene);last=key}
   finally{for(const i of [0,6,7,10])panels[i].visible=true;u.wetMirror.value=old;u.wetLevel.value=level}
 }
 return {split,update}
}
