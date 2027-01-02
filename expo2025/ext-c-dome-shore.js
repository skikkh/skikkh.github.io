// ブルーオーシャン・ドーム（34-1）の南の水盤の岸。水際と敷石、水際と緑の壁の間は、青みの灰色の砕石で埋まる。元は敷石のままだった。
// 範囲: 協会の360度実写547の水際、敷石の縁、緑の裾の画素を地面へ落とし、2025年の空中写真の暗い帯と合わせた。
// 色: 敷石との明るさの比が、547で赤.46 緑.60 青.58、空中写真で.45 .51 .56。二つの中ほどにした。粒の並びは近似。
import * as T from './lib/three.module.min.js'
import {eastPontoon,worldOcean} from './inlet.js'
import {accessMaterials} from './service-lanes.js'
import {road} from './ext-c-one.js'
const STONE=[.343,.388,.485]
// 南の小さいドームの足元の円。
const RIM=[-282.6,-224.12,9.52]
const water=eastPontoon.map(([u,v])=>{const p=worldOcean(u,0,v);return [p.x,p.z]})
export function shoreLoop(){
 const [cx,cz,r]=RIM,a=water[6],b=water[7]
 // 水際の北西の辺がドームの足元へ入る点。
 let k=0;while(k<1&&Math.hypot(a[0]+(b[0]-a[0])*k-cx,a[1]+(b[1]-a[1])*k-cz)>r)k+=.002
 const meet=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],t0=Math.atan2(meet[1]-cz,meet[0]-cx),t1=Math.PI-.02,arc=[]
 for(let i=1;i<=12;i++){const t=t0+(t1-t0)*i/12;arc.push([cx+r*Math.cos(t),cz+r*Math.sin(t)])}
 return [[-292.35,-209.25],[-290.72,-209.25],[-290.72,-203.35],[-290.2,-202.45],[-287,-202.2],[-282,-202.05],[-275.55,-202.1],[-273.75,-203.95],[-270.5,-207.95],[-264.95,-214.45],
  water[1],water[2],water[3],water[4],water[5],water[6],meet,...arc.filter(p=>p[0]>-292.3),[-292.35,-223.4]]
}
export function domeShore(scene,light,ground){
 const loop=shoreLoop(),V=loop.map(([x,z])=>new T.Vector2(x,z)),tri=T.ShapeUtils.triangulateShape(V,[]),P=[],U=[],C=[]
 for(const t of tri){
  let q=t.map(i=>loop[i]);if((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])<0)q=[q[0],q[2],q[1]]
  for(const [x,z]of q){P.push(x,Math.max(0,ground(x,z))+.045,z);U.push(11+x*.001,z);C.push(...STONE)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals()
 const m=road(accessMaterials(light).pavement,0,0,2.6);m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const o=new T.Mesh(g,m);o.name='ブルーオーシャン・ドームの水盤の岸の砕石';scene.add(o)
}
