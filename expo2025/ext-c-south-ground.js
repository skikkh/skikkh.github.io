// セルビア館（36-2）の緑の壁に沿う赤茶の床の帯の輪郭（描くのは ext-c-serbia-front.js）と、ウズベキスタン館とインド館の間へ入る車路の枝。元の床はどちらも無地か途中までだった。
// 形は大阪市の2025年の空中写真（1画素約0.37×0.44m、誤差0.5〜1m）。赤茶の帯は360度実写RU-out24・25でも、緑の壁の足元に見える。
// 帯の色は、隣の淡い床との明るさの比。空中写真（晴れ）.78:.57:.55、360度実写（曇り）.74〜.90:.50〜.65:.51〜.64。
// 帯に沿う手すりと白い曲がった管、段差の高さ、車路の縁の淡い線は、形を読み切れないため置かない。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
export const redWalk=[[-236.3,-168.7],[-232.3,-171.7],[-231.6,-170.4],[-230.4,-167],[-228.7,-163.8],[-226.8,-160.2],[-226.2,-157.4],[-224.6,-155.8],[-222,-155.6],[-219.6,-154.6],[-217,-152.7],[-213.2,-151.3],[-211.6,-150],[-210.3,-147.4],[-208.1,-143.8],
 [-209.7,-143.8],[-211.6,-147.2],[-213,-150],[-216,-151.2],[-220.6,-152.6],[-225.4,-153.4],[-227,-155.2],[-227.6,-158.6],[-229.6,-161.8],[-232,-165.6],[-233.4,-167.5],[-235.6,-166.6]]
export const laneFork=[[-204,-191.5],[-204,-193.8],[-190,-192.9],[-174.6,-191.8],[-179.5,-203],[-184.2,-213.2],[-182.4,-214.8],[-180.2,-215.3],[-176.4,-208],[-172.6,-201],[-170,-196.6],[-168.6,-193.5],[-167.4,-191.5]]
export function southGround(scene,light,ground){
 // 車路は、すでにある裏の車路と同じ色。色の共通の直しにもそろって付いていく。
 const near=scene.getObjectByName('館の裏の管理用の車路')?.geometry.getAttribute('color')
 const tar=near?[near.getX(0),near.getY(0),near.getZ(0)]:[.335,.37,.42]
 const P=[],U=[],C=[],J=[]
 for(const [ring,tone,y] of [[laneFork,tar,.010]]){
  const from=P.length/3
  for(const [x,z] of ring){P.push(x,ground(x,z)+y,z);C.push(...tone);U.push(11+x*.001,z)}
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
   J.push(from+a,...(up>0?[from+b,from+c]:[from+c,from+b]))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=accessMaterials(light).pavement;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const floor=new T.Mesh(g,m);floor.name='車路の枝';scene.add(floor)
 return floor
}
