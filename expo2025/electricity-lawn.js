// E08 電力館の前庭。短い毛足の人工芝、館名の標2枚、裾の溝、北東の擁壁。
// 輪郭と標は協会の360度実写4地点（139・140・681・682）を銀膜の実測形状へ較正して求めた。
// 起伏は同じ写真の裾の見え掛かりと、植床格子に残っていた比高から。根拠と残差は調査/返却/統合.md。
import * as T from './lib/three.module.min.js'
import {air,shade,varying} from './light.js'
import {layered} from './volume-layers.js'

// 銀膜の足元の実測点。入口の左から北を回り、北東の扉の手前まで。
const foot=[[349.9,-32.2],[349.62,-33.46],[349.23,-38.63],[349.75,-43.49],[351.14,-47.84],[353.36,-51.48],[356.3,-54.26],[359.84,-56.05],[363.82,-56.78],[368.07,-56.41],[372.4,-54.97],[376.62,-52.5],[380.55,-49.13],[384.02,-45],[386.1,-41.5]]
// 裾で芝が達する高さ。西は舗装とほぼ同じ、北東は扉の床へ向けて上がる。
const crown=[.05,.05,.05,.05,.05,.06,.07,.09,.15,.27,.42,.48,.5,.52,.52]
const entry=[347.05,-24.25],southWest=[339.8,-21.65],northEast=[386.5,-64.05],east=[390.95,-43.2]
// 近くから写した地点の読みを重く取る。南西の角は681の二辺の交点、北東の縁は139から4〜7mの読み。
const sweep=[southWest,[339.72,-24],[339.65,-26],[339.66,-28.5],[339.85,-31.5],[340.35,-35],[341.02,-38],[341.95,-40.6],[343.05,-42.8],[345,-45.6],[346.6,-47.9],[348.5,-50.3],[350.7,-52.7],[352.4,-54.3],[354.2,-55.9],[356.3,-57.3],[359.2,-58.5],[363.5,-59.4],[368,-60],[372.5,-60.75],[377.5,-61.8],[382.2,-62.95],northEast]
const side=[northEast,[387.45,-61],[388.6,-57.3],[389.9,-50],east]
const GAP=.28,BASE=.018,PILE=.03
const mix=(a,b,t)=>a+(b-a)*t
const wallFrom=foot.at(-1),wallTo=[mix(wallFrom[0],east[0],.62),mix(wallFrom[1],east[1],.62)]

function segment(x,z,[a,b],[c,d]){
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return [Math.hypot(x-a-u*t,z-b-v*t),t]
}
function nearest(x,z,line){
 let best=[Infinity,0]
 for(let i=0;i<line.length-1;i++){
  const [d,t]=segment(x,z,line[i],line[i+1])
  if(d<best[0])best=[d,i+t]
 }
 return best
}
function sample(points,step){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
 return curve.getSpacedPoints(Math.max(1,Math.round(curve.getLength()/step))).map(p=>[p.x,p.z])
}
const straight=(a,b,step)=>{
 const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step))
 return Array.from({length:n+1},(_,i)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)])
}
const outer=[...straight(entry,southWest,.9),...sample(sweep,.85).slice(1),...sample(side,.95).slice(1)]
// 膜の下端から一定の離れを取った芝の内側の縁。
const inner=foot.map((p,i)=>{
 const a=foot[Math.max(0,i-1)],b=foot[Math.min(foot.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])
 if(i===foot.length-1){
  // 擁壁の芝側へ延ばし、膜の最終辺からの直角距離はGAPのまま。
  const u=east[0]-p[0],v=east[1]-p[1],k=GAP*d/(u*(b[1]-a[1])-v*(b[0]-a[0]))
  return [p[0]+u*k,p[1]+v*k]
 }
 return [p[0]+(b[1]-a[1])/d*GAP,p[1]-(b[0]-a[0])/d*GAP]
})
const along=(line,t)=>{
 const i=Math.min(line.length-2,Math.floor(t)),f=t-i
 return [mix(line[i][0],line[i+1][0],f),mix(line[i][1],line[i+1][1],f)]
}
// 入口左。06OC95894C の地表色と協会実写681-0。灰色の帯の先の不確かな緑は含めない。
// 元の盛土の端から舗装までを、既存の16区間へ折り返しなしでつなぐ。
const corners=[entry,[349.6,-25.05],[349.05,-26.85],[349.8,-27.1],[349.55,-28.4],
 [350.3,-28.65],[349.95,-29.45],[349.85,-30.6],[349.72,-31.6]]
const returnRow=[.25,.5,.75,1,1.25,1.5,1.75,2,3,10/3,11/3,4,5,5.5,6,7,8].map(t=>along(corners,t))
export const entryRim=[entry,...returnRow],pavingY=.005
const extension=[...entryRim,inner[0]]
// 回り込みは旧縁から最大約2.18m。盛土の起点と植床を除く幅2.3mの基準はそのままにする。
const bank=[inner[0],...outer,wallTo]
const flush=[inner[0],...returnRow.slice().reverse(),...outer,wallTo]
const crescent=[...outer,...inner.slice().reverse(),...returnRow.slice().reverse()]
const south=[[365.72,-9.06],[377.52,-7.26],[376.11,-5.31],[371.74,-5.32],[371.78,8.26],[370.2,10.4],[362.7,10.45],[362.98,8.21]]
const inside=(x,z,poly)=>{
 let hit=false
 for(let j=0,i=poly.length-1;j<poly.length;i=j++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
 }
 return hit
}
function relief(x,z){
 const rim=nearest(x,z,bank)[0],[hem,s]=nearest(x,z,foot),i=Math.min(foot.length-2,Math.floor(s))
 const top=mix(crown[i],crown[i+1],s-i),t=rim/(rim+Math.max(0,hem-GAP)+1e-6)
 // 縁の立ち上がりが急で、館に近づくほど平らになる。面のわずかな波打ちは実写に合わせた推定。
 const wave=Math.min(1,rim/1.6)*(.007*Math.sin(x*1.31+z*.74)+.006*Math.sin(z*1.17-x*.53+1.4))
 const y=BASE+top*(1-(1-t)**2.3)+wave
 if(x<346.8||x>350.5||z< -32.35||z> -24||hem<GAP+.04)return {y,rim,hem,walk:y}
 // 舗装の描画面は地盤より5mm高い。新しい縁で描画は舗装へ、歩行高は地盤へそろえる。
 const added=inside(x,z,extension),edge=nearest(x,z,extension)[0]
 const f=added?edge/Math.max(.14,edge+segment(x,z,entry,inner[0])[0]):Math.min(1,edge/.14)
 const walk=(added?BASE:y)*f
 return {y:walk+pavingY*(1-f),rim:nearest(x,z,flush)[0],hem,walk,added}
}
export const lawnHeight=(x,z)=>relief(x,z).y

// 植床の格子から外す範囲。輪郭の外でも縁に接する土色と株は芝の誤判定なので含める。
export function onLawn(x,z,margin=0){
 if(x<338.5||x>392.5||z<-66.5||z>12)return false
 if(z<-20)return inside(x,z,crescent)||margin>0&&nearest(x,z,bank)[0]<margin
 return inside(x,z,south)||margin>0&&nearest(x,z,[...south,south[0]])[0]<margin
}

// 板面の左から右へ向かう座標tと高さ。裾は芝へ差し込む。artは刷りの左右のずれ・横の縮尺・上下のずれ・縦の縮尺。
// 標2は同じ刷りが小さく、板の下に余白がある（協会実写139の角と卵形の中心から）。
export const signs=[
 {x:342.8,z:-24.9,m:.1045,n:.9945,art:[0,1,0,1],shape:[[-1.48,.77],[-1.07,1.69],[.4,2.16],[1.37,1.85],[1.16,.018],[-.83,.018]]},
 {x:381.41,z:-59.65,m:-.951,n:-.309,art:[1.045,.814,.358,.908],shape:[[-.05,1.22],[.98,2.36],[2.55,1.66],[2.3,.96],[1.02,.018],[0,.018]]}]
for(const s of signs){
 const t=s.shape.map(p=>p[0]),middle=(s.shape.at(-1)[0]+s.shape.at(-2)[0])/2
 s.span=[Math.min(...t),Math.max(...t)]
 s.base=lawnHeight(s.x+s.m*middle,s.z+s.n*middle)-.012
}
// 立て札。西は膜の近く、南は芝の縁のすぐ外で文字面が南を向く（680・682に写り、681にはない）。
export const stakes=[[348.72,-46.67,-.86,.5],[341.6,-22.05,0,1]].map(([x,z,a,b])=>({x,z,face:[a,b],y:onLawn(x,z)?lawnHeight(x,z):0}))

// 視覚障害者誘導用の30cm角の板。協会実写681の2方向を床面へ投影した。標の右でC字に並ぶ点状から
// 線状が舗装を渡り、分岐で歩道側と受付側へ分かれる。もう1本は膜の近くから芝の縁まで。
// 各要素は中心x,z、線の向き、種類(点状1・線状0・灰色の筋2)。
export const guides=(()=>{
 const list=[],line=([x,z],[X,Z])=>{
  const d=Math.hypot(X-x,Z-z),a=(X-x)/d,b=(Z-z)/d
  return (s,c,kind)=>list.push([x+a*s-b*c,z+b*s+a*c,a,b,kind])
 }
 const main=line([344.03,-23.49],[346.26,-17.87])
 for(const [s,c] of [[0,0],[-.3,0],[-.6,0],[-.6,.3],[-.6,.6],[-.3,.6],[6.3,-.15],[6.3,.15],[6.6,-.15],[6.6,.15]])main(s,c,1)
 for(let i=1;i<=20;i++)main(i*.3,0,0)
 const path=line([346.18,-16.97],[341.15,-12.75])
 for(let i=0;i<21;i++)path(.15+i*.3,0,0)
 for(const [s,c] of [[6.45,-.15],[6.45,.15],[6.75,-.15],[6.75,.15]])path(s,c,1)
 const desk=line([346.74,-17.75],[348.9,-19.28])
 for(let i=0;i<9;i++)desk(.15+i*.3,0,2)
 const door=line([346.7,-25.42],[347.13,-24.29])
 for(const [s,c] of [[-.15,-.15],[-.15,.15],[.15,-.15],[.15,.15]])door(s,c,1)
 for(let i=0;i<3;i++)door(.45+i*.3,0,0)
 return list
})()

// 歩行面。芝には入れる。標、立て札、擁壁、裾の溝だけを止める。
export function lawnFloor(x,z){
 if(x<339||x>392||z<-65||z>-16)return
 for(const s of signs){
  const [a,b]=s.span
  if(segment(x,z,[s.x+s.m*a,s.z+s.n*a],[s.x+s.m*b,s.z+s.n*b])[0]<.36)return false
 }
 if(stakes.some(p=>(p.x-x)**2+(p.z-z)**2<.1))return false
 if(segment(x,z,wallFrom,wallTo)[0]<.27)return false
 // 溝は芝の内側の縁から膜の下端まで。館内の床には及ばない。
 if(!inside(x,z,crescent))return nearest(x,z,foot)[0]<GAP+.04?false:undefined
 const {walk,hem,added}=relief(x,z)
 // 回り込み部分は従来の舗装側と同じ溝の通行制限を保つ。
 return hem<GAP+(added ? .04 : .3)?false:walk
}

const vertexShader=varying+`
attribute vec3 turf;
#ifdef PILE
attribute float layer;
#endif
varying float kindOf;
void main(){
 vec3 p=position;
 U=turf.xy;kindOf=turf.z;col=vec3(0.);
 #ifdef PILE
  col.x=layer;
  p+=vec3(-.309,0.,.951)*layer*layer*.004;
 #endif
 // 密に詰まった下毛は一枚の面で受ける。毛間から裏地まで深度が飛ぶと共通の接地影が斑になる。
 // 舗装と溝では元の高さに戻し、毛先の上限と誘導板の高さは変えない。
 if(turf.z<.5){
  float bed=.86*smoothstep(0.,.14,turf.x)*smoothstep(.29,.43,turf.y);
  p+=normal*mix(bed,1.,col.x)*${PILE};
 }
 toolNormal=normal;
 P=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragmentShader=varying+air+shade+`
uniform sampler2D grass,grain;
uniform highp sampler3D bounce;
uniform float captureFloor;
varying float kindOf;
float scatter(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
 a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
vec3 lamps(vec3 p,vec3 base){
 vec3 at=vec3((p.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((p.y+.1)/3.55+.5,.5,7.5)/24.+2./3.);
 vec4 energy=texture(bounce,at)*vec4(.693,.693,.693,1.74);
 return base*(energy.rgb*.6+vec3(1.,.71,.42)*energy.a);
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 toEye=cameraPosition-P;
 float dist=length(toEye);
 vec3 eye=toEye/dist,n=normalize(toolNormal);
 // 巻き方向。北東の実写で見える継ぎ目は、標の面に直交する向きに通る。
 vec2 at=P.xz-vec2(364.,-40.),q=vec2(dot(at,vec2(.951,.309)),dot(at,vec2(-.309,.951)));
 vec2 dx=dFdx(q),dy=dFdy(q);
 float footprint=max(length(dx),length(dy));
 // 繊維の間隔より粗い画素では、同じ地色の面へ連続的に戻す。束の格子を切り替えない。
 float width=abs(dx.x*dy.y-dx.y*dy.x)/max(.00001,footprint);
 float detail=(1.-smoothstep(3.4,6.9,dist))*(1.-smoothstep(.0035,.008,width));
 vec3 base;
 float sky=1.,roughness=.5;
 if(kindOf<1.5){
  #ifdef PILE
   if(detail<=0.)discard;
   float tall=col.x;
   vec2 blade=(q+vec2(0.,tall*tall*.002))*vec2(150.,122.);
   blade.y+=.5*mod(floor(blade.x),2.)+.37*sin(q.x*9.);
   vec2 id=floor(blade);
   float seed=scatter(id+17.),turn=scatter(id+41.7);
   vec2 offset=fract(blade)-.5-.46*(vec2(turn,scatter(id+9.1))-.5);
   float reach=.52+.48*seed,radius=.56*(1.-.72*tall/reach);
   if(tall>reach||dot(offset,offset)>radius*radius*detail)discard;
  #endif
  float mottled=texture2D(grass,q*.061).g-.379,patchy=texture2D(grass,q*.49).g-.379,fibre=(texture2D(grass,q*3.27).g+texture2D(grass,mat2(.79,.61,-.61,.79)*q*2.03).g)*.62-.47;
  base=vec3(.352,.488,.26)*(1.+.20*mottled+.25*patchy+.36*fibre);
  // 緑と黄緑の二色の芝糸。
  base=mix(base*vec3(.93,1.,1.02),base*vec3(1.11,1.02,.88),sat(.46+1.7*patchy+.9*fibre));
  // 踏まれて寝た筋。光の返りだけが変わり、枯れ色は加えない。
  float nap=texture2D(grain,q*vec2(.19,.071)).r-.466;
  roughness=sat(.5+2.4*nap+1.5*patchy);
  base*=1.+.14*nap;
  float roll=q.x*.5,lane=(.5-abs(fract(roll)-.5))*2.,line=max(.007,footprint);
  base*=1.+.045*(scatter(vec2(floor(roll),3.7))-.5);
  base*=1.-.2*(1.-smoothstep(line*.4,line*1.4,lane))*min(1.,.011/line);
  // 斜めから見るほど明るい毛先が重なり、真下では根元が見える。
  float grazing=1.-abs(dot(eye,n));
  base*=.97+.09*grazing;
  #ifdef PILE
   base*=mix(1.,(.96+.18*tall)*(.95+.10*seed),detail);
  #else
   base*=kindOf>.5?.76:1.-.025*detail*(1.-.35*grazing);
  #endif
  // 銀膜の足元は空が半分隠れる。
  sky=1.-.4*exp(-max(0.,U.y)*.62);
 }else if(kindOf<2.5){
  base=vec3(.036,.038,.041);sky=.6;
 }else if(kindOf<3.5){
  vec3 dust=texture2D(grain,P.xz*.71+P.yy).rgb;
  base=vec3(.548,.552,.545)*(.93+.15*dust.r);
 }else{
  float dust=texture2D(grain,P.xz*1.3).r;
  // 突起は明るく、溝は沈む。乳白色の樹脂。
  base=kindOf<4.5?vec3(.772,.756,.71)*(.965+.07*dust)*mix(1.1,.9,step(8.5,U.y)):vec3(.27,.278,.29);
 }
 float vis=lightAt(P,n),lambert=sat(dot(n,sun));
 float direct=vis*mix(lambert,sqrt(lambert),.492)*1.2;
 vec3 ambient=mix(vec3(.615,.655,.65),vec3(.4,.445,.575),dusk);
 ambient=mix(ambient,vec3(.112,.166,.268),after)*(.82+.18*n.y)*sky;
 // 共通の昼・夕の間接光格子を日陰の芝だけに使う。夜間の8層は従来の会場灯専用。
 if(kindOf<.5&&vis<1.&&night<.5&&after<1.){
  vec3 point=P+n*1.46;
  vec3 probe=vec3((point.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((point.y-.47)/3.55+.5,.5,7.5)/24.);
  vec3 day=vec3(0.),late=vec3(0.);
  if(dusk<1.)day=texture(bounce,probe).rgb;
  if(dusk>0.)late=texture(bounce,probe+vec3(0.,0.,1./3.)).rgb;
  vec3 indirect=1.386*sqrt(mix(day*day,late*late,dusk));
  ambient+=indirect*mix(vec3(.332,.315,.271),vec3(.581,.356,.21),dusk)*(1.-vis)*(1.-after);
 }
 vec3 key=mix(vec3(.522,.462,.37),vec3(.79,.51,.245),dusk)*(1.-after*.96);
 vec3 result=base*(ambient+key*direct);
 if(kindOf<1.5){
  // 逆光で毛先が黄緑に透け、樹脂の葉が低い角度で白く返る。
  float through=pow(sat(.5-.5*dot(eye,sun)),3.);
  float gleam=pow(sat(dot(reflect(-eye,normalize(n+vec3(-.1,0.,.3))),sun)),mix(12.,5.,roughness))*(1.12-.4*roughness);
  result+=vis*(1.-after)*(base*vec3(.3,.27,.03)*through+vec3(.052,.054,.043)*gleam);
 }
 float power=max(night,smoothstep(.023,.79,after));
 if(power>.0001){
  result=mix(result,base*vec3(.088,.112,.158),max(night,smoothstep(.74,1.,after)*.87));
  // 溝の線状灯は膜の下端に沿う。離れると急に落ち、外側は会場灯だけになる。
  float hem=max(0.,U.y);
  vec3 lamp=base*vec3(1.32,1.05,.72)*(.92*exp(-hem*1.35)+.13*exp(-hem*.24));
  lamp+=lamps(P,base)*.86;
  if(kindOf>1.5&&kindOf<2.5)lamp=vec3(1.72,1.5,1.16);
  lamp*=power;
  result=sqrt(result*result+lamp*lamp);
 }
 result*=1.-.15*rain;
 gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
}`

// 面、縁、溝、壁、誘導板を一つの頂点配列へまとめる。turf は縁からの距離、裾からの距離、材の番号
// （0芝、1見切り、2裾の溝、3擁壁、4誘導板、5灰色の誘導の筋）。
function build(){
 const position=[],normal=[],turf=[],index=[],cells=[]
 const slope=(x,z)=>{
  const e=.12
  return new T.Vector3((lawnHeight(x-e,z)-lawnHeight(x+e,z))/(2*e),1,(lawnHeight(x,z-e)-lawnHeight(x,z+e))/(2*e)).normalize()
 }
 const vertex=(x,y,z,n,rim,hem,kind)=>{
  position.push(x,y,z);normal.push(n.x,n.y,n.z);turf.push(rim,hem,kind)
  return position.length/3-1
 }
 const quad=(a,b,c,d)=>index.push(a,b,c,a,c,d)
 const patch=(a,b,c,d)=>{
  const at=index.length;quad(a,b,c,d)
  const list=[a,b,c,d].map(k=>[position[3*k],position[3*k+2]]),x=list.reduce((s,v)=>s+v[0],0)/4,z=list.reduce((s,v)=>s+v[1],0)/4
  cells.push({at,x,z,radius:Math.max(...list.map(v=>Math.hypot(v[0]-x,v[1]-z)))})
 }
 // 外側の縁から銀膜の縁へ張る面。縁の近くほど細かく割る。
 const rows=returnRow.length-1,grid=[]
 let reached=0
 const edge=outer.slice(0,-2),start=edge.length-1
 const joint=Math.round(rows*((east[0]-wallTo[0])/(east[0]-inner.at(-1)[0]))**(1/1.45))
 for(const p of outer.slice(-2))edge.push(...straight(edge.at(-1),p,.24).slice(1))
 for(const [i,[x,z]] of edge.entries()){
  reached=i<=start?Math.max(reached,nearest(x,z,inner)[1]):mix(reached,inner.length-1,1/(edge.length-i))
  const b=along(inner,reached),line=[],last=i===edge.length-1
  for(let j=0;j<=rows;j++){
   const t=(j/rows)**1.45
   const [u,v]=last&&j===joint?wallTo:[mix(x,b[0],t),mix(z,b[1],t)]
   const {y,rim,hem}=relief(u,v)
   line.push(vertex(u,y,v,slope(u,v),last?0:rim,hem,0))
  }
  grid.push(line)
 }
 grid.unshift(returnRow.map(([x,z])=>vertex(x,pavingY,z,new T.Vector3(0,1,0),0,nearest(x,z,foot)[0],0)))
 for(let i=0;i<grid.length-1;i++)for(let j=0;j<rows;j++){
  const a=grid[i],b=grid[i+1]
  if(i>start)patch(a[j+1],a[j],b[j],b[j+1])
  else patch(a[j],b[j],b[j+1],a[j+1])
 }
 // 待機列の裏の平らな芝。三つの四辺形に分け、裾からの距離を細かく持たせる。
 const up=new T.Vector3(0,1,0),ring=[...foot,[386.87,-40.28],[388.99,-35.19],[390.66,-24.79],[388.75,-15.58],[383.59,-9.16],[380.05,-7.37],[376.19,-6.15],[371.66,-6.36],[365.7,-9.05]]
 const notch=[365.125,-5.31]
 for(const [a,b,c,d] of [[south[0],south[1],south[2],notch],[notch,south[3],south[4],south[7]],[south[7],south[4],south[5],south[6]]]){
  const nu=8,nv=Math.max(3,Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1]))),lines=[]
  for(let j=0;j<=nv;j++)lines.push(Array.from({length:nu+1},(_,i)=>{
   const s=i/nu,t=j/nv,x=mix(mix(a[0],b[0],s),mix(d[0],c[0],s),t),z=mix(mix(a[1],b[1],s),mix(d[1],c[1],s),t)
   return vertex(x,BASE+.002,z,up,1,nearest(x,z,ring)[0],0)
  }))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)patch(lines[j][i],lines[j][i+1],lines[j+1][i+1],lines[j+1][i])
 }
 // 見切り。舗装と段差なく接し、裏地の厚みだけが縁に見える。
 const strip=(line,low,high,kind,lean=0)=>{
  for(let i=0;i<line.length-1;i++){
   const a=line[i],b=line[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])
   if(d<1e-5)continue
   const out=new T.Vector3((b[1]-a[1])/d,lean,-(b[0]-a[0])/d).normalize()
   quad(...[[a,low],[b,low],[b,high],[a,high]].map(([p,h])=>vertex(p[0],typeof h==='function'?h(p):h,p[1],out,0,nearest(p[0],p[1],foot)[0],kind)))
  }
 }
 const surface=p=>lawnHeight(...p)
 strip(flush,-.012,surface,1,1.3)
 strip([...south.slice(2),south[0]],-.012,BASE+.002,1,1.3)
 // 裾の溝。昼は暗い隙間、夜は線状灯になる。
 const lip=Array.from({length:93},(_,i)=>along(inner,i/92*(inner.length-1)))
 strip(lip,.004,surface,2)
 for(let i=0;i<foot.length-1;i++)quad(...[inner[i],inner[i+1],foot[i+1],foot[i]].map(p=>vertex(p[0],.006,p[1],up,0,0,2)))
 const block=(list,low,high,kind)=>{
  const x=list.reduce((s,p)=>s+p[0],0)/4,z=list.reduce((s,p)=>s+p[1],0)/4
  quad(...list.map(p=>vertex(p[0],high,p[1],up,0,9,kind)))
  list.forEach((p,i)=>{
   const r=list[(i+1)%4],h=Math.hypot(r[0]-p[0],r[1]-p[1]),n=new T.Vector3((r[1]-p[1])/h,0,-(r[0]-p[0])/h)
   if(n.x*((p[0]+r[0])/2-x)+n.z*((p[1]+r[1])/2-z)<0)n.negate()
   quad(...[[p,low],[r,low],[r,high],[p,high]].map(([v,y])=>vertex(v[0],y,v[1],n,0,9,kind)))
  })
 }
 {
  // 北東の扉の手前で盛土を受ける低い壁。上端は水平。
  const d=Math.hypot(wallTo[0]-wallFrom[0],wallTo[1]-wallFrom[1]),nx=-(wallTo[1]-wallFrom[1])/d*.15,nz=(wallTo[0]-wallFrom[0])/d*.15
  block([wallFrom,wallTo,[wallTo[0]+nx,wallTo[1]+nz],[wallFrom[0]+nx,wallFrom[1]+nz]],-.02,BASE+crown.at(-1)+.045,3)
 }
 // 芝の中では毛先にそろえ、舗装の上では薄く重ねる。突起は、共通の陰影処理が斑を出さない高さ2.5mmに抑える。線状は4本、点状は5×5。
 for(const [x,z,a,b,type] of guides){
  const h=inside(x,z,crescent)?lawnHeight(x,z)+PILE+.001:.008
  const at=(u,v)=>[x+a*u-b*v,z+b*u+a*v],box=(u,v,r,s)=>[at(u-r,v-s),at(u+r,v-s),at(u+r,v+s),at(u-r,v+s)]
  if(type<2)block(box(0,0,.1485,.1485),-.01,h,4)
  const stud=(u,v,r,s)=>{
   const low=box(u,v,r,s),high=box(u,v,r-.004,s-.004),k=position.length/3,kind=type<2?4:5
   for(const [ring,y,up] of [[low,h-.0005,.35],[high,h+.0025,2]])ring.forEach(([X,Z])=>{
    const c=at(u,v),n=new T.Vector3((X-c[0])/r,up,(Z-c[1])/s).normalize()
    vertex(X,y,Z,n,0,8,kind)
   })
   quad(k+4,k+5,k+6,k+7)
   for(let i=0;i<4;i++)quad(k+i,k+(i+1)%4,k+4+(i+1)%4,k+4+i)
  }
  if(type===1)for(let k=0;k<25;k++)stud((k%5-2)*.057,(Math.floor(k/5)-2)*.057,.0125,.0125)
  else for(let k=0;k<4;k++)stud(0,(k-1.5)*.075,.137,.0135)
 }
 return {position,normal,turf,index,cells}
}

export function electricityLawn(light){
 const {index,cells,...lists}=build(),geometry=new T.BufferGeometry(),fur=new T.InstancedBufferGeometry()
 for(const name in lists){
  const attribute=new T.Float32BufferAttribute(lists[name],3)
  geometry.setAttribute(name,attribute);fur.setAttribute(name,attribute)
 }
 geometry.setIndex(index);geometry.computeBoundingSphere()
 const shader=layered(fragmentShader)
 const make=defines=>new T.ShaderMaterial({uniforms:light.uniforms,vertexShader,fragmentShader:shader,defines,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const ground=new T.Mesh(geometry,make({}))
 ground.name='E08 人工芝';ground.userData.group=46
 // 手前の毛先だけ4層。各区間の中央を取り、必ず刈られる高さ1の層を作らない。
 const layers=4,near=new Uint32Array(cells.length*6),reach=7.4
 fur.setAttribute('layer',new T.InstancedBufferAttribute(Float32Array.from({length:layers},(_,i)=>1-(i+.5)/layers),1))
 fur.setIndex(new T.BufferAttribute(near,1).setUsage(T.DynamicDrawUsage))
 fur.instanceCount=layers;fur.setDrawRange(0,0);fur.boundingSphere=geometry.boundingSphere.clone()
 const pile=new T.Mesh(fur,make({PILE:1}))
 pile.name='E08 人工芝の毛足';pile.userData.group=46;pile.visible=false
 const last=new T.Vector3(Infinity,0,0)
 function update(p){
  if(last.distanceToSquared(p)<.16)return
  last.copy(p)
  let n=0
  if(p.x>331&&p.x<399&&p.z>-71&&p.z<19&&p.y<reach+.6)for(const {at,x,z,radius} of cells){
   if(Math.hypot(x-p.x,z-p.z)-radius>reach)continue
   for(let k=0;k<6;k++)near[n++]=index[at+k]
  }
  pile.visible=n>0
  fur.setDrawRange(0,n)
  if(n)fur.index.needsUpdate=true
 }
 return {meshes:[ground,pile],update}
}
