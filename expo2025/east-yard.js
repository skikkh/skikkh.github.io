// 日本館の裏からEXPOホール東側の車両区画。
// 大阪市の2025年オルソ画像 51357371・381（1画素約0.37～0.44m）を会場座標に写して読んだ。
// 線の太さは近似。待機中の車、文字の標示、画像で切れ切れに見える線は置かない。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
const paint=0xcbcdc9
// 店舗列の裏の車路、バスの通行部、バスの待機枠。東は外周道路の白線まで。
const yard=[[444,12.8],[453.4,11],[466.3,69.7],[477,68.4],[486,66.4],[491,63.4],[500,61.6],[517.6,60.4],[517.6,53],
 [541.6,53],[545.5,50.5],[533,67],[530.5,69.4],[518.5,84],[508,96.5],[501,107.5],[496,117],[490.3,129],[487.2,140],
 [483,152],[478,157.5],[474,153.4],[468.6,127],[465.4,121.5],[446,118],[440,112],[440,60],[449.3,46],[449.3,31],[444,30]]
// 日本館の南東とEXPOホールの東。バスの通行部より新しく黒い。
const hall=[[446,118],[465.4,121.5],[468.6,127],[474,153.4],[478,157.5],[474,168.5],[471.2,180],[468.4,195],[466.8,203],
 [437,203],[444,183],[451.2,158.4],[448.5,150.4],[429,143.2],[431,131],[438,126]]
function lines(put){
 const line=(x,z,u,v,w=.15,k=paint)=>put((x+u)/2,.009,(z+v)/2,Math.hypot(x-u,z-v),1,w,k,-Math.atan2(v-z,u-x))
 const path=(points,w)=>{for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],w)}
 const dash=(points,on,off,w)=>{
  let left=0,draw=true
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],l=Math.hypot(u-x,v-z)
   for(let s=0;s<l;){
    const n=Math.min(l-s,(draw?on:off)-left)
    if(draw)line(x+(u-x)*s/l,z+(v-z)*s/l,x+(u-x)*(s+n)/l,z+(v-z)*(s+n)/l,w)
    s+=n;left+=n
    if(left>=(draw?on:off)-1e-6){left=0;draw=!draw}
   }
  }
 }
 // 四隅 a-b（手前の辺）、d-c（奥の辺）の枠。n 台分の仕切りを入れる。
 const bays=(a,b,c,d,n)=>{
  path([a,b,c,d,a],.15)
  for(let i=1;i<n;i++){
   const t=i/n
   line(a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t,b[0]+(c[0]-b[0])*t,b[1]+(c[1]-b[1])*t,.15)
  }
 }
 // 歩く通りと車路の境。画像では明るい帯が続く。縁の高さは読めないので平らに置く。
 for(let i=2;i<10;i++)line(...yard[i-1],...yard[i],.24,0x808488)
 // 待機場の外形。
 path([[475.5,75.6],[470.2,83.5],[468.5,86.8],[470.1,95],[474.1,111],[478.1,127],[481,143.5],[481.6,145],[486.2,145],
  [487.3,140],[490.3,129],[496,117],[501,107.5],[508,96.5],[518.5,84],[530.5,69.4]],.17)
 path([[475.5,75.6],[500,70.8],[520.5,66.6],[531,66]],.17)
 // 待機枠。車で隠れる区画は両側の仕切りと同じ間隔で続ける。
 bays([470.6,85.2],[478.5,83.8],[480.4,97.9],[472.8,99.7],5)
 bays([484.7,78.3],[485.9,86],[518.3,82.4],[516.6,71.8],10)
 bays([483.3,87.8],[484,91],[509.6,86.2],[508.5,83.1],3)
 bays([487,99.2],[493.6,97.2],[497.3,112.4],[490,114.2],5)
 path([[496,98.6],[498.9,97.8],[500.2,105.6],[497.4,106.4]],.15)
 bays([477,117],[484.5,115.6],[488.2,136.8],[481,139.4],7)
 // 車路の境。破線は画像で見分けられる間隔。
 dash([[449.5,31.3],[451.2,41],[453.2,51],[455.6,62],[460.2,84],[465.1,110],[468.2,126]],1.2,.8,.15)
 // 縦に停める枠。車で隠れた所も同じ間隔で続ける。
 dash([[453.8,25],[456.3,37.4],[458.6,50.4]],1.6,.8,.15)
 for(const [x,z,u,v]of [[454.9,31.8,457.3,31.2],[458.2,44.4,459.9,44.1],[458.6,50.6,460.6,50.3]])line(x,z,u,v)
 dash([[460.4,56],[464.6,69]],3,1.8,.15)
 // 車路の東の縁の明るい帯。
 path([[452.1,3],[454,10.5],[458,29],[461.3,49],[464.5,61.5]],.24)
 dash([[464.8,90],[469,108],[472.4,124]],3,3,.15)
 dash([[492.5,65.3],[517,61]],1.2,1.2,.15)
 dash([[476,70.8],[500,67.4],[520,63.6]],4.6,5.2,.15)
 path([[472.4,143],[475.2,146.5],[478,151.5]],.15)
 // ホール東の駐車区画。
 for(const [x,z,u,v] of [[460.6,161],[459.6,164.4],[459.2,167.8],[458,171.1],[456.8,174.5],[456.2,178]].map(([x,z],i)=>
  [x,z,[473.8,472.4,471.6,470.6,469.8,468][i],[164.9,168.4,171.4,174.6,178,181.2][i]]))line(x,z,u,v)
 for(let i=0;i<7;i++)line(453.8+2.62*i,141+.66*i,452.6+2.62*i,146.4+.6*i)
 for(let i=0;i<4;i++)line(461.4+2.1*i,122.6+.8*i,460.3+2.1*i,128.6+.8*i)
}
export function eastYard(scene,light){
 const group=new T.Group()
 group.name='日本館裏・EXPOホール東の車両区画'
 const pos=[],color=[],index=[]
 for(const [ring,k] of [[yard,1],[hall,.74]]){
  const base=pos.length/3
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])){
   // 頂点の並びがどちら回りでも上を向ける。
   const [p,q,r]=[ring[a],ring[b],ring[c]]
   const up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
   index.push(base+a,base+(up?b:c),base+(up?c:b))
  }
  for(const [x,z] of ring){pos.push(x,.0035,z);color.push(k,k,k)}
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geometry.setIndex(index);geometry.computeVertexNormals()
 // 画像上の通りの舗装に対する明るさの比（線形で約4分の1、ホール側は約8分の1）を、画面の階調の値に直して写す。
 const material=light.material(17,null,[.353,.370,.384],true)
 // 同じ画像を違う向きと大きさで重ね、上から見ても升目に並ばないようにする。平均の明るさは元と同じ。
 material.fragmentShader=material.fragmentShader.replace('vec3 base=tint*col;',`vec2 yardTurn=mat2(.829,.559,-.559,.829)*P.xz;
  float yardNear=1.-smoothstep(.02,.16,length(fwidth(P.xz)));
  vec3 base=tint*col*(1.+yardNear*(.13*(texture2D(grain,P.xz*.81).g-.548)+.174*(texture2D(grain,yardTurn*2.7).r-.466))
   +.16*(.5*texture2D(grain,yardTurn*.0531,-1.).g+.5*texture2D(grain,yardTurn.yx*.127+.3,-1.).r-.507));`)
 // 上空では地面との3.5mmの差を奥行の精度で見分けられない。手前に寄せて描く。
 // Factor は0にする。0以外だと接地の影の計算で段差に見え、縁に黒い点線が出る。
 material.polygonOffset=true;material.polygonOffsetFactor=0;material.polygonOffsetUnits=-12
 const mesh=new T.Mesh(geometry,material)
 mesh.name='車両区画のアスファルト'
 group.add(mesh)
 const white=light.material(17,null,[1,1,1])
 white.polygonOffset=true;white.polygonOffsetFactor=-3;white.polygonOffsetUnits=-24
 const put=batch(group,white,new T.PlaneGeometry().rotateX(-Math.PI/2))
 lines(put)
 put.add().name='車両区画の白線'
 scene.add(group)
 return group
}
