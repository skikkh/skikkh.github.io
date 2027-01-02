import {poleCloths} from './pavilion-cloth.js'
// C17 インド館の街路側。館名の立体文字、車輪、丸い腰掛けと床の飾り、白い砂利。
// 館名の線は、協会の360度実写529〜537の立ち位置から三角に測った。文字の位置は±0.2mを見込む。
// 腰掛け、鉢、岩、水盤などの置き場所は ext-c-india-court.js にまとめる。
// 座標は india.js の館の座標と同じ。x が大きい側がインドネシア館、街路は z の負の側。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {indiaWheel} from './ext-c-india-wheel.js'
import {indiaMural} from './ext-c-india-mural.js'
import {brushed} from './join.js'
import {hedgeBlocked} from './ext-c-indonesia-lane.js'
import {indiaCourt,courtBlocked,seats,stools} from './ext-c-india-court.js'
const pi=Math.PI
// 触れると止まる所。帯は二点の間の幅、点は半径。
const strips=[[11.35,-33.49,6.31,-33.04,.16],[-4.6,-31.72,-7.95,-31.38,.16],[-9.66,-31.2,-11.7,-31.0,.16]]
const X=-161.69934845,Z=-216.758606,cos=.8825245,sin=.47026643
export function indiaFrontBlocked(x,z){
 if(hedgeBlocked(x,z))return true
 const a=x-X,b=z-Z,u=a*cos-b*sin,v=a*sin+b*cos
 if(v<-35||v>-22.3||u<-14||u>14)return false
 for(const [p,q,r,s,w] of strips){
  const dx=r-p,dz=s-q,k=Math.max(0,Math.min(1,((u-p)*dx+(v-q)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(u-p-k*dx,v-q-k*dz)<w+.2)return true
 }
 return courtBlocked(u,v)
}
const sheet=(poly,y)=>{
 const s=poly.map(p=>new T.Vector2(...p)),g=new T.BufferGeometry(),i=[]
 g.setAttribute('position',new T.Float32BufferAttribute(poly.flatMap(([x,z])=>[x,y,z]),3))
 g.setAttribute('normal',new T.Float32BufferAttribute(poly.flatMap(()=>[0,1,0]),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(poly.flatMap(([x,z])=>[x*.1,z*.1]),2))
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(s,[])){
  const n=(s[b].x-s[a].x)*(s[c].y-s[a].y)-(s[b].y-s[a].y)*(s[c].x-s[a].x)
  i.push(...(n<0?[a,b,c]:[a,c,b]))
 }
 g.setIndex(i)
 return g
}
const arc=(x,y,r,h,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+r*Math.cos(t),y+h*Math.sin(t)]})
// 一画は[点の並び]。左下が原点で、高さは1に対する割合。
const latin={
 B:[[[.07,0],[.07,1]],[[.07,.94],...arc(.3,.735,.19,.205,pi/2,-pi/2,7),[.07,.53]],[[.07,.53],...arc(.32,.295,.21,.235,pi/2,-pi/2,7),[.07,.06]]],
 H:[[[.07,0],[.07,1]],[[.5,0],[.5,1]],[[.07,.52],[.5,.52]]],
 A:[[[.05,0],[.29,.97]],[[.29,.97],[.53,0]],[[.14,.3],[.44,.3]]],
 R:[[[.07,0],[.07,1]],[[.07,.94],...arc(.3,.715,.2,.225,pi/2,-pi/2,7),[.07,.49]],[[.27,.49],[.53,0]]],
 T:[[[.0,.94],[.56,.94]],[[.28,0],[.28,.94]]]
}
// 片仮名は530と494の実写から、画の端を館名の始まりからのm（横）と床からのm（縦）で読んだ。
const kana=[
 [[[.3,.74],[.24,.42],[.07,.12]],[[.55,.74],[.68,.42],[.82,.13]],[[.7,.93],[.77,.8]],[[.86,.97],[.93,.84]]],
 [[[1.16,.47],[1.96,.47]]],
 [[[2.36,.83],[2.9,.83]],[[2.24,.6],[2.97,.6],[2.9,.36],[2.72,.17],[2.52,.06]]],
 [[[3.39,.92],[3.39,.06]],[[3.42,.66],[3.86,.42]]]
]
const nagari=[
 [[[0,.92],[1.74,.92]]],
 [[[.1,.92],[.1,.62],[.26,.56],[.3,.72],[.18,.76]],[[.1,.62],[.14,.38],[.46,.38]],[[.46,.92],[.46,0]]],
 [[[.66,.92],[.66,0]]],
 [[[.84,.92],...arc(.98,.72,.16,.2,pi*.7,-pi*.5,7),[.92,.5],[1.18,.06]]],
 [[[1.62,.92],[1.62,0]],[[1.62,.56],[1.4,.56],[1.32,.36],[1.4,.14]]]
]
export function indiaFront(parent,light){
 const g=new T.Group();g.name='C17 街路側';parent.add(g)
 const S={light,n:[sin,cos],x:X,z:Z,g}
 // 灰色の土間、白い砂利、床の飾り
 const slab=brushed(S,[.519,.531,.571],`
  float gritI=texture2D(grain,localP.xz*.31).r;
  if(P.y>.1){float ripA=texture2D(grain,localP.xz*.9).r,ripB=texture2D(grain,localP.zx*2.3+.4).r;base=vec3(.36,.42,.39)*(.72+.38*ripA+.16*ripB);gloss=.62;}
  else{base*=.9+.14*sampleGrit.r+.09*gritI;gloss=.02;}`)
 const gravel=brushed(S,[.86,.85,.83],`
  float farI=smoothstep(9.,34.,dist);
  float pebI=texture2D(grain,localP.xz*2.7).r,mixI=texture2D(grain,localP.xz*.53+.37).r;
  base*=mix(.62+.58*pebI,.9,farI)*(.88+.2*mixI);gloss=.008;`)
 const carpet=brushed(S,[1.,1.,1.],`
  vec2 qI=localP.xz-vec2(-.15,-27.25);float rI=length(qI),pxI=max(fwidth(rI),.0015),angI=atan(qI.y,qI.x);
  vec3 redI=vec3(.74,.1,.13),goldI=vec3(.93,.56,.07),lemonI=vec3(.95,.72,.16),blueI=vec3(.09,.4,.55),whiteI=vec3(.86,.85,.81),coralI=vec3(.86,.40,.22),mossI=vec3(.45,.58,.40);
  // 内側から、花、青の升、赤と橙の細い花びら、緑の点の帯、黄の帯、緑の点の帯、赤い升、外周の青。
  float bandI=rI<.92?0.:rI<1.16?1.:rI<1.72?2.:rI<1.85?3.:rI<2.13?4.:rI<2.28?5.:rI<2.54?6.:7.;
  float countI=bandI<1.?24.:bandI<2.?38.:bandI<3.?64.:bandI<4.||bandI==5.?96.:bandI<5.?56.:bandI<7.?38.:60.;
  float turnI=angI*countI/6.2831853,cellI=floor(turnI),sideI=abs(turnI-cellI-.5),arcI=6.2831853/countI*rI;
  float evenI=mod(cellI,2.);
  vec3 paintI=bandI<1.?mix(goldI,lemonI,smoothstep(.2,.8,rI)):bandI<2.||bandI>6.?blueI:bandI<3.?mix(redI,coralI,evenI):bandI==4.?lemonI:bandI==6.?redI:mix(mossI,blueI,.75*(1.-smoothstep(.02,.03,length(vec2(sideI*arcI,rI-(bandI<4.?1.785:2.205))))));
  float stepI=bandI==3.||bandI==5.?1.:(.5-sideI)*arcI;
  // 花は大きい花びら12枚と、間からのぞく赤い地。
  if(bandI<1.){float leafI=abs(fract(angI*24./6.2831853*.5)-.5)*2.*.2618*rI,wideI=.20*sin(3.1416*pow(clamp(rI/.9,0.,1.),1.35));stepI=abs(leafI-wideI);if(leafI>wideI&&rI>.4)paintI=mix(redI,goldI,.25);}
  if(bandI==4.||bandI==7.)stepI=min(stepI+(bandI==4.?1.:0.),abs(length(vec2(sideI*arcI,rI-(bandI==4.?1.99:2.67)))-.085));
  float ringI=min(min(min(abs(rI-.92),abs(rI-1.16)),min(abs(rI-1.72),abs(rI-1.85))),min(min(abs(rI-2.13),abs(rI-2.28)),abs(rI-2.54)));
  float lineI=1.-smoothstep(.011-pxI*.4,.011+pxI*.9,min(stepI,ringI));
  base=mix(paintI,whiteI,lineI*min(1.,.03/pxI));
  base*=.86+.2*sampleGrit.r;gloss=.03;`)
 const add=(name,mat,poly,y)=>{const m=new T.Mesh(sheet(poly,y),mat);m.name=name;g.add(m)}
 // 街路との境は494、砂利の境は494と来場者の写真で読んだ。
 add('インド館前の土間',slab,[[2.73,-33.01],[1.66,-32.87],[.61,-32.77],[-4.6,-32.2],[-5.11,-32.05],[-6.98,-31.77],[-9.69,-31.3],[-13.35,-30.6],[-14.4,-30.55],[-14.4,-28.2],[-8.2,-25.0],[-7.6,-22.4],[8.4,-22.4],[12.6,-24.2],[12.75,-31.4],[5.28,-33.27]],.021)
 add('インド館前の白い砂利',gravel,[[13.3,-33.86],[10.68,-33.95],[7.6,-33.6],[5.28,-33.27],[2.73,-33.01],[1.68,-32.86],[2.81,-32.12],[3.75,-31.26],[4.97,-29.62],[5.61,-28.53],[6.5,-26.9],[8.6,-26.2],[11.4,-26.6],[12.1,-28.6],[12.13,-30.62],[12.71,-31.41]],.034)
 add('インド館右の白い砂利',gravel,[[-4.6,-32.2],[-5.11,-32.05],[-6.98,-31.77],[-9.69,-31.3],[-13.35,-30.6],[-14.4,-30.55],[-14.4,-28.5],[-12.9,-28.3],[-11.7,-28.1],[-9.1,-27.5],[-7.3,-27.6],[-6.45,-28.2],[-5.86,-29.4],[-5.19,-30.53],[-4.43,-31.68]],.034)
 add('丸い床の飾り',carpet,[...Array.from({length:33},(_,i)=>{const t=pi*i/32;return [-.15+2.82*Math.cos(t),-27.22-2.82*Math.sin(t)]})],.033)
 // 腰掛け。俵形の輪郭を回した同じ形を寸法だけ替える。
 const round=new T.LatheGeometry([[0,-.5],[.3,-.5],[.41,-.45],[.475,-.3],[.5,-.05],[.485,.17],[.43,.36],[.33,.46],[.2,.495],[0,.5]].map(p=>new T.Vector2(...p)),24)
 const poufs=new T.LatheGeometry(new T.SplineCurve(round.parameters.points).getPoints(30),48)
 const clay=brushed(S,[1,1,1],'base*=.88+.2*sampleGrit.r;gloss=.03;'),seat=batch(g,clay,poufs)
 seats.forEach(([x,z],i)=>seat(x,.255,z,.68,.45,.68,0x37383b,i*.7))
 stools.forEach(([x,z],i)=>seat(x,.28,z,.47,.5,.47,0xdedcd4,i))
 seat.add().name='丸い腰掛け'
 // 館名。暗い小口の前に、縁を残して明るい面を重ねる。
 const put=batch(g,clay)
 const word=(set,x,z,h,yaw,w=.13,lift=0,step)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),deep=.15*h
  set.forEach((strokes,k)=>{
   const shift=step?step[k]:0
   for(const line of strokes)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[p,q]=line[i],l=Math.hypot(p-a,q-b)*h,m=((a+p)/2+shift)*h,y=(b+q)/2*h+lift
    const roll=Math.atan2(p-a,q-b),last=line.length>2?w*h*.55:0
    for(const [d,ww,color] of [[0,w*h,0x865a20],[-deep/2-.006,w*h-.034,0xffb342]])
     put(x-c*m+s*d,y,z+s*m+c*d,ww,l+last-(d?.034:0),d?.012:deep,color,yaw,0,roll)
   }
  })
 }
 const wide={B:1.22,H:1.25,A:1.3,R:1.05,T:1.5}
 word([...'BHARAT'].map(k=>latin[k].map(l=>l.map(([a,b])=>[a*wide[k],b]))),11.35,-33.49,.97,.089,.135,.04,[0,.79,1.66,2.53,3.2,4.2])
 word(kana,-4.42,-31.738,1,.102,.125,.02,[0,0,0,0])
 word(nagari.map(k=>k.map(l=>l.map(([a,b])=>[a*1.12,.15+.9*b]))),-9.66,-31.205,1,.102,.12,0,[0,0,0,0,0])
 // 文字を裏でつなぐ黒い横棒と、砂利に立つ短い支柱
 const rail=(x,z,yaw,l,y)=>put(x-Math.cos(yaw)*l/2+.11*Math.sin(yaw),y,z+Math.sin(yaw)*l/2+.11,l,.045,.04,0x232426,yaw)
 for(const y of[.54,.9])rail(11.3,-33.48,.089,4.95,y)
 for(const m of[.2,1.9,3.6,4.7])put(11.35-m,.49,-33.38+.089*m,.05,.92,.04,0x232426,.089)
 rail(-4.5,-31.73,.102,7.15,.48)
 for(const m of[.1,1.72,3.62,5.3,7.0])put(-4.5-m,.25,-31.62+.102*m,.05,.48,.04,0x232426,.102)
 const drum=batch(g,clay,new T.CylinderGeometry(.5,.5,1,24))
 indiaWheel(g,clay)
 // 旗竿
 drum(11.5,3.02,-31.39,.09,6,.09,0xd6d8da);put(11.5,.06,-31.39,.22,.03,.22,0x9da0a3,.6);put(12.0,.07,-31.6,1.5,.09,.1,0x9da0a3,.6)
 // 493-2・494-1。竿に沿って垂れた三色。白帯の法輪は広場と同じ原図。
 g.add(poleCloths(light,'C17 車輪の横の国旗',[['in',11.453,5.704,-31.39,.90,-.32,-.049,.519]]))
 indiaCourt(g,clay,slab)
 for(const b of [put,drum])b.add()
 indiaMural(g,light)
 return g
}
