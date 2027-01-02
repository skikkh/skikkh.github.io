// セルビア館（36-2）の前の床。赤茶の帯、その縁の淡い線、北西の階段の前の青い広場と淡い線。
// 赤茶の帯: 元は煉瓦の目地が入っていた。360度実写84と読売テレビの動画（2025年10月6日10時ごろ、568秒）では、目地の無いなめらかな床。
// 青い広場: 3Dに無かった。輪郭と白い線は来場者の写真 2025-09-30（《Writer Setagaya》）の2枚。リングの上からの1枚は館の北の壁と赤い床の角で撮影位置を解き、
// 地上の1枚は両方に写る鎖の支柱の足元13本で重ねた（差は5〜25cm）。並びは読売テレビの動画（2025-10-06、558〜563秒）とも同じ。
// 青は4種類の資料（実写84、来場者の写真2025-09-30、動画2025-10-06の日なた、空中写真）の間に合わせた。明るさは床との比で前の約半分、色の比（緑÷赤1.3、青÷緑1.5）は5つの測定の中ほど。
// 青: 隣の淡い床との比が、実写84（日陰）.52:.64:.82、空中写真（人が混じる）.42:.49:.61。どちらも青に寄る。
// 赤茶の床は広場より一段高い。形と高さは ext-c-serbia-deck.js。2段の口が西と南にあり、広場側はなめらかな灰色の斜面で下りる。
import * as T from './lib/three.module.min.js'
import {dropOldSign,serbiaLetters} from './ext-l-serbia.js'
import {plainFloor} from './ext-c-uzbek-front.js'
import {pale,brim,triangles,risers,terraceLevel,west,foot,nose} from './ext-c-serbia-deck.js'
const blue=[.285,.378,.543]
// 前の値は空の光の強い実写84に寄っていた。日なたと日陰の資料も入れた濃い青へ。
const deep=blue.map((v,i)=>v*[.702,.693,.737][i])
// 青い広場。最初の8点が広場側の縁、次の3点が赤い床の側、残りが階段の足元と北の縁。
export const court=[[-239.2,-178.75],[-239.05,-177.2],[-238.9,-175.95],[-238.63,-174.3],[-238.35,-172.9],[-237.93,-171.68],[-237.4,-170.4],[-236.8,-169.15],[-236.38,-168.78],[-232.1,-172.55],[-231.4,-173.4],[-232.8,-175.0],[-234.1,-177.5],[-234.72,-178.5],[-236.2,-178.68],[-237.7,-178.6]]
// 待ち列を分ける白い線。1本目は階段の足元から北の縁を回って戻るU字。
export const line=.05,lanes=[
 [[-232.55,-173.75],[-232.9,-173.97],[-233.63,-174.94],[-234.19,-175.93],[-234.42,-176.86],[-234.5,-177.6],[-234.72,-178.12],[-235.12,-178.46],[-235.9,-178.6],[-236.7,-178.5],[-237.25,-178.1],[-237.42,-177.5],[-237.45,-176.88],[-237.34,-176.03],[-237.12,-175.09],[-236.78,-174.06],[-236.36,-173.19],[-235.79,-172.53]],
 [[-232.05,-172.6],[-232.69,-172.38],[-233.62,-172.6],[-234.26,-173.02],[-235.13,-174.16],[-235.64,-175.34],[-235.87,-176.22],[-235.99,-177.12]],
 [[-234.92,-171.49],[-235.59,-171.19],[-236.38,-171.27],[-237.02,-171.69],[-237.64,-172.6],[-238.14,-173.5],[-238.45,-174.6],[-238.66,-175.6],[-238.76,-176.5],[-239.0,-176.95]],
 [[-237.1,-178.3],[-238.2,-178.68],[-239.15,-178.68]]]
// 灰色の丸い所と縁の白い線は来場者の写真 2025-05-30（撮影者 Midoka2）から。
export const island=[[-226.6,-161.5],[-226.2,-161],[-225.8,-159.3],[-225.2,-157.6],[-224.4,-156.4],[-223.3,-155.6],[-222.1,-155.6],[-221.2,-156.2],[-220.8,-157.1],[-220.6,-158.3],[-223,-158.4],[-223.7,-158.7]]
export const trims=[[[-232.1,-172.4],[-231.2,-170.9],[-230.85,-169.5],[-230.72,-168.2],[-230.3,-167.5],[-229.75,-166.9],[-229.35,-165.9],[-228.9,-164.55],[-227.9,-163.1],[-226.2,-161],[-225.8,-159.3],[-225.2,-157.6],[-224.4,-156.4],[-223.3,-155.6],[-222.1,-155.6],[-221.2,-156.2],[-220.8,-157.1]]]
// 折れ線の左右へ半幅ずつ広げた帯。
export function ribbon(L,w){
 const n=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l*w,(b[0]-a[0])/l*w]})
 return [...L.map((p,i)=>[p[0]+n[i][0],p[1]+n[i][1]]),...L.map((p,i)=>[p[0]-n[i][0],p[1]-n[i][1]]).reverse()]
}
const smooth=L=>new T.CatmullRomCurve3(L.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal').getPoints(L.length*5).map(p=>[p.x,p.z])
export function rings(){
 const rim=smooth(court.slice(0,8)),shape=[...rim,...court.slice(8)]
 const {M0,M1,wallEnd}=west
 return [[ribbon(smooth([foot[5],nose[5],...brim]),.05),pale,.016],[ribbon([brim.at(-1),west.R2,west.R1,M1],.05),pale,.016],[ribbon(smooth(trims[0]),.04),pale,.016],[ribbon([M0,west.side,wallEnd],.07),pale,.018],[ribbon([M0,M1],.055),pale,.016],[shape,deep,.012],...lanes.map(l=>[ribbon(smooth(l),line),pale,.020])]
}
// 縁の線は隣の低い面にもかかるため、まわり6cmの高い方に合わせる。
const over=(x,z)=>Math.max(0,...[[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]].map(([a,b])=>terraceLevel(x+a,z+b,island)??0))
export const serbiaLevel=(x,z)=>terraceLevel(x,z,island)
// 館の前の床の上を歩けるよう、会場の地面の高さへ足す。
import {northLevel} from './ext-c-serbia-north.js'
export function serbiaWalk(map){const base=map.ground;map.ground=(x,z)=>{const h=serbiaLevel(x,z)??northLevel(x,z);return h?base(x,z)+h:base(x,z)};if(map.park)map.park.ground=map.ground}
function sheetMesh(scene,light,name,lift,fill){
 const P=[],U=[],C=[],J=[]
 fill((x,y,z,tone)=>{P.push(x,y,z);C.push(...tone);U.push(11+x*.001,z);return P.length/3-1},J)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 const N=P.map((v,i)=>i%3===1?1:0)
 // 斜面は本当の傾きを面の向きにする。真上を向けたままだと、影の計算で細い縞が出る。同じ色で隣り合う面はなめらかにつなぐ。段の立ち上がりは除く。
 if(!lift){
  const sum=new Map(),key=k=>[P[k*3],P[k*3+2],C[k*3]].map(v=>v.toFixed(3)).join()
  const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3()
  for(let i=0;i<J.length;i+=3){
   A.fromArray(P,J[i]*3);B.fromArray(P,J[i+1]*3).sub(A);D.fromArray(P,J[i+2]*3).sub(A);B.cross(D);if(B.y<0)B.negate()
   if(B.y<.8*B.length()||!B.y)continue
   for(let j=0;j<3;j++){const k=key(J[i+j]);sum.set(k,(sum.get(k)??new T.Vector3()).add(B))}
  }
  for(let k=0;k<P.length/3;k++){const v=sum.get(key(k));if(v)v.clone().normalize().toArray(N,k*3)}
 }
 g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 const m=plainFloor(light,.72)
 if(lift){m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16}else m.polygonOffset=false
 const mesh=new T.Mesh(g,m);mesh.name=name;scene.add(mesh);return mesh
}
export function serbiaFront(scene,light,ground){
 dropOldSign(scene);serbiaLetters(scene,light,ground,serbiaLevel)
 sheetMesh(scene,light,'セルビア館の前の一段高い床と斜面',false,(push,J)=>{
  for(const {t,tone}of triangles(island))J.push(...t.map(([x,y,z])=>push(x,ground(x,z)+y+.012,z,tone)))
  for(const [a,b,lo,hi,tone]of risers()){
   const q=[[a,lo[0]],[b,lo[1]],[b,hi[1]],[a,hi[0]]].map(([p,y])=>push(p[0],ground(...p)+y+.012,p[1],tone));J.push(q[0],q[1],q[2],q[0],q[2],q[3],q[0],q[2],q[1],q[0],q[3],q[2])
  }
 })
 return sheetMesh(scene,light,'セルビア館の前の青い広場と淡い線',true,(push,J)=>{
  for(const [edge,tone,y]of rings()){
   const at=edge.map(([x,z])=>push(x,ground(x,z)+over(x,z)+y,z,tone))
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(edge.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=[edge[a],edge[b],edge[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1]);J.push(at[a],...(up>0?[at[b],at[c]]:[at[c],at[b]]))
   }
  }
 })
}
