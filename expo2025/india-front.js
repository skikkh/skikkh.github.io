// C17 インド館の街路側。館名の立体文字、車輪、丸い腰掛けと床の飾り、白い砂利。
// 協会のバーチャル会場の地点493・494を、花弁の先と口の頂点から撮影位置へ戻して地面に落とした。
// 縮尺は水平線と高さ70cmの保安用コーンで決めた。位置は±0.5m、高さは±10%を見込む。
// 座標は india.js の館の座標と同じ。x が大きい側がインドネシア館、街路は z の負の側。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {brushed} from './join.js'
const pi=Math.PI
const seats=[[3.5,-29.55],[3.72,-30.2],[3.5,-30.85],[3.0,-31.42],[2.45,-31.92],[1.87,-32.38],[1.24,-32.8],[.56,-33.13],[-.16,-33.3],[-.88,-33.22],[-1.55,-32.88],[-2.12,-32.4],[-2.56,-31.83],[-2.86,-31.17],[-2.98,-30.45]]
const rocks=[[12.15,-31.55,1.05,.86,.9,.4],[13.05,-30.2,1.2,.92,.95,1.3],[6.0,-33.2,.62,.34,.5,.2],[5.35,-32.9,.8,.42,.6,.9],[4.95,-33.95,.42,.2,.36,.5]]
const black=[[-3.05,-34.45,.5,.42,.44,.2],[-3.55,-34.75,.46,.3,.4,1.1]]
// 触れると止まる所。帯は二点の間の幅、点は半径。
const strips=[[11.6,-33.0,7.3,-33.68,.2],[-3.3,-34.72,-6.7,-34.86,.2],[-8.2,-34.72,-10.2,-34.78,.2],[6.9,-31.95,5.2,-31.95,.42]]
const X=-161.69934845,Z=-216.758606,cos=.8825245,sin=.47026643
export function indiaFrontBlocked(x,z){
 const a=x-X,b=z-Z,u=a*cos-b*sin,v=a*sin+b*cos
 if(v<-36||v>-28||u<-11||u>14)return false
 for(const [p,q,r,s,w] of strips){
  const dx=r-p,dz=s-q,k=Math.max(0,Math.min(1,((u-p)*dx+(v-q)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(u-p-k*dx,v-q-k*dz)<w+.2)return true
 }
 for(const [p,q] of seats)if(Math.hypot(u-p,v-q)<.5)return true
 for(const [p,q,w] of [...rocks.slice(0,2),...black])if(Math.hypot(u-p,v-q)<w*.5+.18)return true
 return v>-29.45&&v<-28.75&&u>-2.35&&u<2.75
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
const kana=[
 [[[.26,.86],[.2,.45],[.05,.02]],[[.52,.86],[.66,.42],[.8,.1]],[[.62,1.04],[.72,.9]],[[.78,1.1],[.88,.96]]],
 [[[.06,.46],[.92,.52]]],
 [[[.18,.92],[.78,.92]],[[.08,.64],[.86,.64],[.78,.34],[.6,.12],[.4,0]]],
 [[[.34,1],[.34,0]],[[.34,.62],[.74,.36]]]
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
 const slab=brushed(S,[.585,.592,.6],`
  float gritI=texture2D(grain,localP.xz*.31).r;
  base*=.9+.14*sampleGrit.r+.09*gritI;gloss=.02;`)
 const gravel=brushed(S,[.86,.85,.83],`
  float farI=smoothstep(9.,34.,dist);
  float pebI=texture2D(grain,localP.xz*2.7).r,mixI=texture2D(grain,localP.xz*.53+.37).r;
  base*=mix(.62+.58*pebI,.9,farI)*(.88+.2*mixI);gloss=.008;`)
 const carpet=brushed(S,[1.,1.,1.],`
  vec2 qI=localP.xz-vec2(.2,-30.6);float rI=length(qI),pxI=max(fwidth(rI),.0015),angI=atan(qI.y,qI.x);
  vec3 redI=vec3(.74,.1,.13),goldI=vec3(.93,.56,.07),lemonI=vec3(.95,.72,.16),blueI=vec3(.09,.4,.55),whiteI=vec3(.86,.85,.81);
  float bandI=rI<.86?0.:rI<1.02?1.:rI<1.72?2.:rI<1.86?3.:4.;
  float countI=bandI<1.?12.:bandI<2.?36.:bandI<3.?30.:bandI<4.?44.:38.;
  float turnI=angI*countI/6.2831853,cellI=floor(turnI),sideI=abs(turnI-cellI-.5);
  float evenI=mod(cellI,2.);
  vec3 paintI=bandI<1.?mix(goldI,lemonI,smoothstep(.2,.7,rI)):bandI<2.||bandI==3.?blueI:bandI<3.?mix(redI,goldI,evenI):mix(lemonI,mix(redI,goldI,.18),evenI);
  float stepI=(.5-sideI)*6.2831853/countI*rI;
  if(bandI<1.)stepI=abs(length(vec2((sideI)*6.2831853/countI*rI,(rI-.46)*.38))-.115);
  float ringI=min(min(abs(rI-.86),abs(rI-1.02)),min(abs(rI-1.72),abs(rI-1.86)));
  float lineI=1.-smoothstep(.011-pxI*.4,.011+pxI*.9,min(stepI,ringI));
  base=mix(paintI,whiteI,lineI*min(1.,.03/pxI));
  base*=.86+.2*sampleGrit.r;gloss=.03;`)
 const add=(name,mat,poly,y)=>{const m=new T.Mesh(sheet(poly,y),mat);m.name=name;g.add(m)}
 add('インド館前の土間',slab,[[4.6,-34.35],[1.6,-34.82],[-2.7,-35.05],[-3.2,-33.3],[-5.5,-32.7],[-6.3,-26.9],[8.4,-26.9],[5.2,-28.6],[4.4,-30.5]],.021)
 add('インド館前の白い砂利',gravel,[[13.4,-32.85],[11.5,-33.15],[8,-33.76],[4.6,-34.35],[4.4,-30.5],[5.2,-28.6],[8.6,-27.9],[13.4,-28.4]],.034)
 add('インド館右の白い砂利',gravel,[[-2.7,-35.05],[-5.5,-35.16],[-11.4,-35.12],[-11.4,-33.1],[-5.5,-32.7],[-3.2,-33.3]],.034)
 add('丸い床の飾り',carpet,[...seats.map(([x,z])=>[.25+(x-.25)*.96,-31+(z+31)*.96]),[-2.6,-29.3],[-2,-29.05],[2.5,-29.05],[3.1,-29.2]],.033)
 // 腰掛け。俵形の輪郭を回した同じ形を寸法だけ替える。
 const round=new T.LatheGeometry([[0,-.5],[.3,-.5],[.41,-.45],[.475,-.3],[.5,-.05],[.485,.17],[.43,.36],[.33,.46],[.2,.495],[0,.5]].map(p=>new T.Vector2(...p)),24)
 const clay=brushed(S,[1,1,1],'base*=.88+.2*sampleGrit.r;gloss=.03;'),seat=batch(g,clay,round)
 seats.forEach(([x,z],i)=>seat(x,.24,z,.69,.45,.69,0x37383b,i*.7))
 for(let i=0;i<9;i++)seat(2.42-i*.53,.27,-29.12+.02*Math.abs(i-4),.5,.5,.5,0xdedcd4,i)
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
    for(const [d,ww,color] of [[0,w*h,0x865a20],[-deep/2-.006,w*h-.034,0xc9983f]])
     put(x-c*m+s*d,y,z+s*m+c*d,ww,l+last-(d?.034:0),d?.012:deep,color,yaw,0,roll)
   }
  })
 }
 word([...'BHARAT'].map(k=>latin[k]),11.62,-33.02,.95,-.158,.135,.05,[0,.76,1.52,2.24,3.0,3.74])
 word(kana,-3.2,-34.72,.76,-.04,.13,.1,[0,1.08,2.12,3.14])
 word(nagari,-8.2,-34.72,.92,-.03,.12,.12,[0,0,0,0,0])
 for(const x of [-3.7,-4.55,-5.4,-6.1,-8.55,-9.1,-9.6])put(x,.07,-34.76,.04,.14,.04,0x3b3428)
 // 車輪。縁、太い輻と細い輻、軸、赤い石の台。彫り物の図柄は写さず面だけを置く。
 const wheel=[6.05,1.98,-31.95],wood=0x7d5342
 for(let i=0;i<48;i++){
  const a=(i+.5)*pi/24
  put(wheel[0]+.95*Math.sin(a),wheel[1]+.95*Math.cos(a),wheel[2],.137,.17,.2,i%2?wood:0x86594a,0,0,-a+pi/2)
 }
 for(let i=0;i<8;i++){
  const a=i*pi/4,b=a+pi/8,at=(r,q)=>[wheel[0]+r*Math.sin(q),wheel[1]+r*Math.cos(q),wheel[2]]
  put(...at(.5,a),.1,.76,.09,wood,0,0,-a);put(...at(.56,a),.19,.2,.11,0x86594a,0,0,-a+pi/4);put(...at(.5,b),.034,.78,.05,0x6d4839,0,0,-b)
 }
 const drum=batch(g,clay,new T.CylinderGeometry(.5,.5,1,24))
 drum(...wheel,.34,.24,.34,wood,0,pi/2);drum(wheel[0],wheel[1],wheel[2]-.15,.17,.12,.17,0x86594a,0,pi/2)
 put(6.05,.6,-31.95,1.55,.62,.62,0x91503f);put(6.05,.88,-31.95,1.62,.08,.68,0x9d5a47);put(6.05,.16,-31.95,1.72,.3,.8,0xa09a90)
 // 鉢、旗竿
 const pots=[[7.0,-32.75,.52,.5],[6.45,-32.95,.4,.62],[5.85,-32.7,.56,.46],[4.6,-31.6,.42,.66],[14.0,-31.9,.62,.55],[-3.75,-33.95,.5,.52],[-4.4,-33.85,.6,.56],[-6.6,-33.9,.56,.54],[-7.25,-33.95,.6,.58],[-7.9,-33.85,.5,.5]]
 const cone=batch(g,clay,new T.CylinderGeometry(.5,.37,1,20)),leaf=batch(g,clay,new T.ConeGeometry(.5,1,5))
 pots.forEach(([x,z,w,h],i)=>{
  cone(x,h/2+.03,z,w,h,w,i%3===1?0xb07a5e:0x7c3526);cone(x,h-.02,z,w*1.1,.07,w*1.1,i%3===1?0xb9846a:0x86402e)
  for(let j=0;j<26;j++){
   const a=j*2.39996+i,r=.05+.17*((j*7+i)%10)/10,l=.24+.3*((j*3+i*5)%9)/9
   leaf(x+Math.cos(a)*r*w*1.7,h+l*.42,z+Math.sin(a)*r*w*1.7,.075,l,.03,[0x35542c,0x466a34,0x2b4726,0x58763d][j%4],a,.18+r*2.1)
  }
 })
 drum(12.8,3.02,-30.5,.075,6,.075,0xd6d8da);drum(12.8,.08,-30.5,.4,.12,.4,0x9da0a3)
 // 垂れた国旗。三色の折り目だけ。
 for(let i=0;i<5;i++)for(const [j,color] of [[0,0xd98534],[1,0xe9e7e0],[2,0x2d7a3f]])
  put(12.72-i*.055,5.55-j*.3-i*.035,-30.5+(i%2?.035:-.035),.07,.31,.05,color,i%2?.5:-.5)
 const stone=batch(g,clay,new T.DodecahedronGeometry(.56,1))
 for(const [x,z,w,h,d,a] of rocks)stone(x,h*.4,z,w,h,d,0x8f8577,a,.12,.08)
 for(const [x,z,w,h,d,a] of black)stone(x,h*.4,z,w,h,d,0x24262a,a,.2,.1)
 for(let i=0;i<26;i++){
  const a=(i*.61803)%1,b=(i*.7549)%1,left=i%2
  stone(left?5+a*7.4:-10.8+a*7,.06,left?-32.2+b*3.4:-34.5+b*1.3,.1+.13*b,.1,.1+.11*a,i%3?0x7b8286:0xb7b2a9,i)
 }
 for(const b of [put,drum,cone,leaf,stone])b.add()
 return g
}
