// 北の店舗棟から大阪ヘルスケアパビリオンの裏まで続く、管理用のアスファルトと白線。
// 大阪市の2025年の空中写真（1画素約0.4m）で、床の境、荷さばきの枠、駐車枠、側溝の列を読んだ。誤差は0.5m前後。
// 枠の仕切りは写真で見える所だけを引き、車の下で見えない所は空けてある。止まっている車と仮設の設備は置かない。
// リング北東の踏切へ下りる車路そのものは service-lanes.js の 50 番。ここはその両側と先だけを敷く。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'

const curb=x=>-265.6+(x-390)*.2994   // 会場外の道路との境の側溝
const front=x=>-405.9+(x+87.7)*.303  // 荷さばき枠の道路側の線
const north=[-90,-60,-30,0,30,60,90,120,150,180,210,240,270,300,330,360,390].map(x=>[x,curb(x)-1])
export const backYard=[
 ...north,
 [390,-247],[387,-253.7],[384,-257.7],[377,-261.2],[370,-260.2],[365.5,-258.2],[359,-251.2],[356,-245],[352,-246.4],[347.3,-248.8],[344.8,-247.2],[340.3,-251],
 [346,-269.8],[330.2,-274.8],[323,-250],[319.6,-249.5],[324,-264.2],[292.2,-273.3],[288.2,-263.1],[289,-261.6],[286.2,-253.8],[284.3,-253.6],
 [288.05,-267.4],[293.73,-286.08],[290.13,-290.17],[285.85,-277.6],[282.4,-281.4],[283,-285.8],
 [255.1,-294.8],[248.6,-271.8],[244.2,-273],[251.9,-299.7],[121.5,-338.8],[110,-343.6],[73,-354.2],[64.5,-355.9],[-53.5,-391.3],[-56,-391.4],[-79.5,-397.8],[-80,-399.4],[-89.5,-401.4],[-90,-401.6]
]
// 枠の列。x は仕切りの位置、close は建物側の線も見える列。
const bays=[
 {x:[-87.7,-75.9,-69.1,-62.9,-46.3,-40.9,-26.6,-20,-13.8,-7.4,4.8,11.2]},
 {x:[13.7,20,25.7,32.4,38.6,44.8,50.9]},
 {x:[74.6,97.4,103.6,109.9],d:3.2,z:-1,close:true},
 {x:[145.6,151.9,158.2],z:-.5},
 {x:[160.4,166.4,172.5,178.6,185.4,191.5,197.5,203.9]},
 {x:[211.1,216.6,222.7,228.9,235.1,241.4,247.7,254.1],z:-.2},
 {x:[259.1,265],z:-3.5+5.1,d:3.3,close:true},
 {x:[281,287.3],z:-2,d:3.3,close:true},
 {x:[363.7,369.8,376,382.1,389.9],z:1.4,d:2.9,close:true}
]
const lines=[
 // 踏切の車路の東の縁から、駐車場の外を回って道路の外側線へ続く線
 [[293.63,-286.3],[294.8,-288.7],[296,-289.9],[297.3,-290.3],[310,-286.5],[314.2,-285.2],[317,-285.3],[322.7,-284.4],[331.2,-283.5],[336.2,-282.7]],
 // 西の縁から道路の外側線へ
 [[279.6,-252.8],[285.2,-273.3],[288.9,-286.4],[290.8,-293.4],[290.7,-295],[290,-296.2],[287.5,-297.4],[285,-298.1]],
 // 駐車場。北の線と、2.2m間隔の枠
 [[294.8,-286.5],[313.9,-281.3],[330.8,-276.9]],
 [[294.8,-286.5],[293.7,-279.2],[298.5,-278]],[[296.9,-285],[295.9,-279.6]],
 ...[300.6,302.8,304.9,307.2,309.6,311.6,313.9].map((x,i)=>[[x,-285.1+(x-300.6)*.286],[x-1.1,-280.5+(x-300.6)*.286]]),
 [[301.7,-280.2],[312.8,-277]],[[317.3,-280.4],[316.2,-275.5]],[[320.2,-279.6],[319.9,-277.4]],[[323.3,-278.8],[322.8,-276.7]]
]
export function backYardFloor(scene,light,ground){
 const P=[],U=[],C=[],J=[],E=[],V=[],K=[]
 const tone=[.353,.370,.384],gutter=[.527,.550,.567],white=[.79,.79,.775]
 const put=(x,z,y,k)=>{P.push(x,ground(x,z)+y,z);C.push(...k);U.push(11+x*.001,z);return P.length/3-1}
 const quad=(a,b,w,y,k,cap=0)=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)return
  const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,x=dz*w/2,z=-dx*w/2,e=dx*cap,f=dz*cap
  const q=[[a[0]+x-e,a[1]+z-f],[b[0]+x+e,b[1]+z+f],[b[0]-x+e,b[1]-z+f],[a[0]-x-e,a[1]-z-f]].map(p=>put(...p,y,k))
  J.push(q[0],q[2],q[1],q[0],q[3],q[2])
 }
 for(const p of backYard)put(p[0],p[1],.007,tone)
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(backYard.map(p=>new T.Vector2(...p)),[])){
  const [p,q,r]=[a,b,c].map(j=>backYard[j]),up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
  J.push(a,...(up>0?[b,c]:[c,b]))
 }
 // 側溝。道路の舗装面（高さ16mm）の上に出し、1mごとに蓋の継ぎ目を入れる。
 for(let x=-90;x<390;x+=.958){
  const X=Math.min(390,x+.94);if(x>288.6&&x<296.6)continue
  quad([x,curb(x)],[X,curb(X)],.42,.021,gutter)
 }
 const stroke=pts=>{for(let i=1;i<pts.length;i++)quad(pts[i-1],pts[i],.15,.013,white,.05)}
 for(const {x,z=0,d=3.7,close} of bays){
  const at=(X,k)=>[X-.29*k,front(X)+z+.957*k]
  stroke([at(x[0],0),at(x.at(-1),0)]);if(close)stroke([at(x[0],d),at(x.at(-1),d)])
  for(const X of x)stroke([at(X,0),at(X,d)])
 }
 lines.forEach(stroke)
 quad([291.4,-293],[294.6,-292.1],.45,.013,white)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));g.setIndex(J)
 const {pavement:m,paint}=accessMaterials(light)
 // 広い面で骨材の画像が繰り返して見えないよう、向きと大きさの違う二枚を重ね、離れたら消す（27件目の車路と同じ）。
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float roadFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;
    float roadStain=.6*texture2D(grain,turned*.0231).g+.4*texture2D(grain,turned.yx*.0587).r-.47;
    base*=1.+(1.-roadFar)*(.05*(grit-.548)+(.20*(noise2(P.xz*83.)-.5)+.12*(noise2(turned*37.)-.5))*(1.-smoothstep(.006,.03,fwidth(P.x)+fwidth(P.z))))+.24*roadStain;`)
 m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-12
 const floor=new T.Mesh(g,m);floor.name='北の店舗棟の裏の車路と駐車枠';scene.add(floor)
 // 道路へ出る手前の「とまれ」。北へ出る車から読む向き。
 ;[[291.75,-290.8],[290.85,-288.1],[289.95,-284.9]].forEach(([x,z],i)=>{
  const u=[.957*.545,.29*.545],v=[.29*1.15,-.957*1.15],n=E.length/3
  for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const X=x+u[0]*s+v[0]*t,Z=z+u[1]*s+v[1]*t
   E.push(X,ground(X,Z)+.016,Z);V.push(s<0?.01:.99,t>0?1-i/3-.004:1-(i+1)/3+.004)
  }
  K.push(n,n+1,n+2,n,n+2,n+3)
 })
 const h=new T.BufferGeometry()
 h.setAttribute('position',new T.Float32BufferAttribute(E,3));h.setAttribute('uv',new T.Float32BufferAttribute(V,2));h.setIndex(K);h.computeVertexNormals()
 paint.polygonOffsetFactor=-3;paint.polygonOffsetUnits=-16
 const sign=new T.Mesh(h,paint);sign.name='車路の出口のとまれ';scene.add(sign)
}
