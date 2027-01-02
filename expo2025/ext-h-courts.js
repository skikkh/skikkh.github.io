// 上から見た時だけ抜けていた2か所。フランス館の西の水盤の庭と、電力館の南東の弧の形の設備の台。
// 根拠: 大阪市の2025年の空中写真（1画素0.25m）で外形と色を読んだ。水盤の位置は、館内を歩く時の通行判定（france-walk.js）の六角形とも重なる。
// 電力館の台の弧と高さ（台0.584m、外周壁4.562m）は electricity-visit.js の点群の値。近くではその細かい形に任せ、離れた時だけ出す。
// 植え込みの低い草の丈、水盤の縁の高さ、白い小屋の高さ2.6mは推定。木は木と草の担当（S）に頼んだ。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const pool=[[154,21.6],[160.6,21.6],[163.6,27.6],[160.9,33.4],[153.9,33.4],[151.2,27.8]]
const path=[[153.6,20.2],[161.3,20.5],[165.9,28.4],[161.3,34.3],[152.8,35],[148.4,27.2]]
export const courtBeds=[[[145.3,22.8],[152.8,18.7],[153.3,20],[148.3,27]],[[155,18.8],[159.3,16.6],[160.9,20.1],[155.5,19.9]],[[153.2,35.3],[161.2,34.6],[166.5,29.8],[169,31.4],[155.8,40.7]]]
const southWall=z=>381.24-.041*(z-2.67)**2
function mesher(){
 const P=[],C=[],U=[],J=[]
 const v=(x,y,z,c,u)=>{P.push(x,y,z);C.push(...c);U.push(u,0);return P.length/3-1}
 const top=(pts,y,c,u=11)=>{const s=pts.map(([x,z])=>new T.Vector2(x,z)),i=pts.map(([x,z])=>v(x,y,z,c,u));for(const [a,b,d]of T.ShapeUtils.triangulateShape(s,[])){
  const n=(pts[b][1]-pts[a][1])*(pts[d][0]-pts[a][0])-(pts[b][0]-pts[a][0])*(pts[d][1]-pts[a][1]);J.push(i[a],...(n>0?[i[b],i[d]]:[i[d],i[b]]))}}
 const side=(a,b,y0,y1,c)=>{const i=[v(...[a[0],y0,a[1]],c,1),v(b[0],y0,b[1],c,1),v(b[0],y1,b[1],c,1),v(a[0],y1,a[1],c,1)];J.push(i[0],i[1],i[2],i[0],i[2],i[3])}
 const prism=(pts,y0,y1,c,k=.86)=>{top(pts,y1,c,1);pts.forEach((p,i)=>side(p,pts[(i+1)%pts.length],y0,y1,c.map(q=>q*k)))}
 const geo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals();return g}
 return {top,side,prism,geo}
}
const box=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
export function courts(scene,light,ground){
 const h=Math.max(0,ground(157,28)||0),a=mesher()
 for(const b of courtBeds)a.top(b,h+.03,[.20,.185,.13])
 a.top(path,h+.04,[.70,.695,.665])
 const ring=(r,n=28)=>Array.from({length:n},(_,i)=>[155.4+r*Math.cos(i/n*2*Math.PI),28.4+r*Math.sin(i/n*2*Math.PI)])
 a.prism(ring(2.15),h,h+.42,[.66,.54,.45]);a.top(ring(1.85),h+.44,[.20,.21,.11],1)
 pool.forEach((p,i)=>a.side(p,pool[(i+1)%6],h,h+.12,[.42,.42,.41]))
 const floor=accessMaterials(light).pavement;floor.side=T.DoubleSide;floor.polygonOffsetFactor=-3;floor.polygonOffsetUnits=-14
 const court=new T.Mesh(a.geo(),floor);court.name='フランス館の水盤の庭（上から見る用）';scene.add(court)
 const w=mesher();w.top(pool,h+.10,[.050,.062,.072],1)
 const water=light.material(9,null,[1,1,1],true);water.side=T.DoubleSide;water.fragmentShader=water.fragmentShader.replace('gloss=.168;','gloss=.62;')
 const mirror=new T.Mesh(w.geo(),water);mirror.name='フランス館の水盤';scene.add(mirror)
 // 電力館。灰色の台、弧の外周壁、白い小屋2つ。
 const e=mesher(),foot=[[371.8,-5.17],[377.57,-5.17]]
 for(let i=0;i<=24;i++){const z=-5.18+i*.56;foot.push([southWall(z)-.18,z])}
 foot.push([371.8,8.26]);e.prism(foot,0,.584,[.62,.63,.62])
 for(let i=0;i<28;i++){const z=-6.05+i*.511;e.side([southWall(z),z],[southWall(z+.511),z+.511],0,4.562,[.50,.53,.555])}
 e.prism(box(371.8,374.7,-4.8,-1.7),.58,3.2,[.88,.885,.87]);e.prism(box(371.9,375.2,7.7,10.7),0,3.2,[.88,.885,.87])
 e.prism(box(383.6,386.1,2.7,9.4),0,2.6,[.84,.83,.79])
 const kit=light.material(9,null,[1,1,1],true);kit.side=T.DoubleSide;kit.fragmentShader=kit.fragmentShader.replace('gloss=.168;','gloss=.05;')
 const service=new T.Mesh(e.geo(),kit);service.name='電力館の南東の設備の台（離れて見る形）';scene.add(service)
 return p=>{
  court.visible=mirror.visible=p.y>8||p.x<128||p.x>250||p.z<-40||p.z>90
  service.visible=Math.hypot(p.x-369.945,p.z+31.466,p.y-3)>60
 }
}
