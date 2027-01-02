// インド館の正面の、大きな車輪の彫刻と台。元は箱を並べた輪で、館の面と平行に置かれていた。
// 大きさと向きは、協会の360度実写494（ほぼ正面）と493（ほぼ真横）から逆算した。直径2.33m、中心の高さ2.1m、軸は館の面から大きく振れる（誤差は約8度）。
// 置き場所は、台の手前の角2つを494から水面の高さへ落として決めた（台の長さ1.86mと合い、493の値とも0.5m以内）。水盤の中に立つので台ごと0.1m上げる。
// 輻の形、両端に渦のある鞍形の台、裏の支柱は両方の実写と、nippon.comの2025年4月の写真で同じ。
// 彫りは丸い飾りと玉の列までを形にした。一つ一つの図柄は写真で読めないので作らない。色は元の値のまま。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const pi=Math.PI
export const wheelAt={x:7.65,z:-30.1,y:2.1,R:1.165,axis:-140*pi/180}
const stone=0x7d5342,light2=0x86594a,deep=0x6d4839,red=0x91503f,edge=0x9d5a47,plinth=0xa09a90
const extrude=(P,depth,bevel=.012)=>{const g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:depth-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:1});g.translate(0,0,-depth/2+bevel);return g}
// 輻。軸の近くで幅が最大、縁へ細くなり、縁の手前で少し開く。
export const spoke=[[-.075,.20],[-.128,.34],[-.128,.42],[-.050,.80],[-.050,.90],[-.085,.96],[.085,.96],[.050,.90],[.050,.80],[.128,.42],[.128,.34],[.075,.20]]
// 台の横顔。両端の渦の丸い頭の間を、車輪に沿ってくぼませる。
export const saddle=(()=>{
 const P=[[-.865,.27],[.865,.27],[.865,.98]],top=1.09,r=.11
 for(let i=0;i<=8;i++){const a=-pi*.0+i*pi*.75/8;P.push([.755+r*Math.cos(a),.98+r*Math.sin(a)])}
 for(let i=0;i<=16;i++){const a=(.47-.94*i/16),q=wheelAt.R+.03;P.push([q*Math.sin(a),Math.min(top,wheelAt.y-q*Math.cos(a))])}
 for(let i=0;i<=8;i++){const a=pi*.25+i*pi*.75/8;P.push([-.755+r*Math.cos(a),.98+r*Math.sin(a)])}
 return P
})()
export function indiaWheel(parent,clay){
 const g=new T.Group(),{x,z,y,R,axis}=wheelAt;g.name='インド館の車輪の彫刻';g.position.set(x,.1,z)
 // 部品の+zを軸の先（丸い軸の頭が出る側）へ向ける。
 g.rotation.y=pi/2-axis;parent.add(g)
 const add=[],one=(geo,color,px=0,py=0,pz=0,roll=0)=>{const b=batch(g,clay,geo);b(px,py,pz,1,1,1,color,0,0,roll);b.add()}
 const set=geo=>{const b=batch(g,clay,geo);add.push(b);return b}
 const rim=[[.947,-.105],[.962,-.115],[1.150,-.115],[1.165,-.10],[1.165,.10],[1.150,.115],[.962,.115],[.947,.105],[.947,-.105]].map(p=>new T.Vector2(...p))
 {const l=new T.LatheGeometry(rim,96);l.rotateX(pi/2);one(l,stone,0,y,0)}
 // 縁の両側の細い玉縁と、間の丸い飾り
 const wire=set(new T.TorusGeometry(1,.0095,4,72));for(const f of[-1,1])for(const r of[.972,1.140])wire(0,y,f*.117,r,r,1,light2)
 const coin=set(new T.TorusGeometry(.044,.011,4,12)),bead=set(new T.SphereGeometry(1,6,4))
 for(let i=0;i<48;i++){
  const a=i*pi/24,s=Math.sin(a),c=Math.cos(a),b=a+pi/48
  for(const f of[-1,1]){coin(1.056*s,y+1.056*c,f*.116,1,1,1,i%2?light2:stone,0,0,-a);bead(1.056*s,y+1.056*c,f*.116,.020,.020,.012,light2);bead(1.056*Math.sin(b),y+1.056*Math.cos(b),f*.115,.012,.058,.010,deep,0,0,-b)}
  // 外周の帯。493で細かな凹凸が見える。
  bead(1.165*s,y+1.165*c,0,.050,.010,.062,light2,0,0,-a)
 }
 const paddle=set(extrude(spoke,.085)),rod=set(new T.CylinderGeometry(.016,.016,1,8))
 for(let i=0;i<8;i++){
  const a=(i+.42)*pi/4,s=Math.sin(a),c=Math.cos(a),b=a+pi/8
  paddle(0,y,0,1,1,1,stone,0,0,-a);rod(.59*Math.sin(b),y+.59*Math.cos(b),0,1,.74,1,deep,0,0,-b)
  for(const f of[-1,1]){coin(.385*s,y+.385*c,f*.045,1.35,1.35,1,light2,0,0,-a);bead(.385*s,y+.385*c,f*.045,.026,.026,.014,light2);for(let k=0;k<6;k++)bead((.50+.055*k)*s,y+(.50+.055*k)*c,f*.043,.014-.001*k,.020,.008,light2,0,0,-a)}
  for(let k=0;k<11;k++){const q=.29+.06*k;bead(q*Math.sin(b),y+q*Math.cos(b),0,.021,.014,.021,deep,0,0,-b)}
 }
 const hub=[[0,-.16],[.20,-.16],[.245,-.12],[.245,.12],[.225,.15],[.155,.165],[.135,.19],[.120,.36],[.105,.395],[.05,.41],[0,.41]].map(p=>new T.Vector2(...p))
 {const l=new T.LatheGeometry(hub,40);l.rotateX(pi/2);one(l,light2,0,y,0)}
 for(let i=0;i<16;i++){const a=i*pi/8;bead(.198*Math.sin(a),y+.198*Math.cos(a),.156,.026,.034,.012,stone,0,0,-a)}
 // 台。横顔を押し出し、両面に縦の柱形、横の溝、彫りの升を置く。
 one(extrude(saddle,.66,.014),red)
 const box=set(new T.BoxGeometry())
 box(0,.135,0,1.86,.27,.80,plinth)
 for(const f of[-1,1]){
  const o=f*.335
  for(const e of[-1,1]){coin(e*.755,.98,o,1.5,1.5,1,edge);bead(e*.755,.98,o,.030,.030,.014,edge)}
  box(0,.58,o,.20,.62,.018,edge);for(const e of[-.055,0,.055])box(e,.58,f*.346,.022,.58,.008,light2)
  for(const h of[.30,.565,.835])box(0,h,o,1.70,.018,.014,edge)
  for(const e of[-1,1])for(const h of[.43,.70])for(let i=0;i<6;i++){const q=e*(.18+.115*i);coin(q,h,o,1.05,1.5,1,edge);bead(q,h,o,.018,.032,.010,edge)}
 }
 // 裏の支柱と、軸を受ける腕
 box(0,y,-.34,.17,.19,.42,stone);box(0,(y+.95)/2+.0,-.50,.20,y-.95,.14,stone)
 for(const b of add)b.add()
 return g
}
