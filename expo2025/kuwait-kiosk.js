// 103 signsの売店。地上・台・軒・屋根の536面を分け、既存の49頂点の外周に沿わせる。
import {location27,parts27} from './kuwait-parts.js'
export function kiosk27(ring,light,src){
 const {index,attributes:{position:p}}=src.geometry
 const start=24898,end=25434
 if(index.count<end*3)return
 const rim=new Map(),panels=[]
 for(let j=start;j<end;j++){
  const tri=[]
  for(let i=0;i<3;i++){
   const k=index.getX(j*3+i),[x,z]=location27(p.getX(k),p.getZ(k)),y=p.getY(k)
   if(x<8.26||x>13.12||z<35.54||z>43.03||y<-.01||y>2.91)return
   if(y>2.9)rim.set(x+','+z,[x,z])
   tri.push([x,Math.abs(y-1.516)<.01?1.065:y,z])
  }
  panels.push(tri)
 }
 if(rim.size!==49)return
 const ivory=[.93,.929,.893],wood=[.591,.412,.294],steel=[.58,.59,.628],dark=[.134,.161,.189]
 const {face,ball,box,beam,finish}=parts27(ring,light,src)
 // 軒と奥側の柱・壁は元の平面形を維持。カウンターは8月写真の腰高にする。
 for(const tri of panels){
  const min=Math.min(...tri.map(p=>p[1])),max=Math.max(...tri.map(p=>p[1]))
  if(min>2.68)face(min>2.8?wood:max>2.8?steel:ivory,...tri)
  else if(min>1&&max>2)face(dark,...tri)
 }
 const angle=([x,z])=>Math.atan2(x-11.14,z-39.3)
 const edges=Array.from(rim.values()).sort((a,b)=>angle(a)-angle(b))
 for(let j=0;j<edges.length;j++){
  const a=edges[j],b=edges[(j+1)%edges.length]
  if(a[0]>9.68&&a[0]<10.49&&a[1]<36.5)continue
  const at=([x,z],h,r)=>[x+(11.14-x)*r,h,z+(39.3-z)*r]
  for(const r of [0,.206])face(ivory,at(a,.012,r),at(b,.012,r),at(b,1.013,r),at(a,1.013,r))
  face(wood,at(a,1.013,0),at(b,1.013,0),at(b,1.065,0),at(a,1.065,0))
  face(wood,at(a,1.065,0),at(b,1.065,0),at(b,1.065,.206),at(a,1.065,.206))
  for(const v of [a,b])if(v[1]<36.5&&v[0]>9.68&&v[0]<10.78)face(ivory,at(v,.012,0),at(v,.012,.206),at(v,1.065,.206),at(v,1.065,0))
 }
 // 開口から見える棚、機器と受け渡し側の鉢。
 box(dark,11.89,1.36,39.68,1.31,2.68,3.44)
 for(const [x,z]of [[10.07,41.77],[11.58,42.31]]){
  beam(dark,[x,1.061,z],[x,2.73,z],.045,6)
 }
 for(const [x,z]of [[10.52,42.07],[11.153,42.251],[9.386,37.29],[11.657,36.16]]){
  const s=z<39?-1:1
  box(steel,x,1.523,z,.508,.886,.416)
  box(dark,x,1.488,z+s*.214,.415,.411,.027)
  box(steel,x,1.565,z+s*.268,.093,.083,.092)
  for(const h of [1.206,1.799])box(steel,x,h,z+s*.227,.454,.022,.061)
 }
 for(let i=0;i<6;i++){
  const x=11.303+i*.135
  beam(steel,[x,1.067,35.886],[x,1.224,35.886],.037,6,.043)
 }
 for(const x of [8.925,9.204])for(const z of [39.08,39.98])beam(steel,[x,.041,z],[x,1.95,z],.024,5)
 for(let i=0;i<3;i++)box(steel,9.044,1.29+.323*i,39.53,.417,.028,1.138)
 for(const [x,z]of [[9.54,41.23],[9.755,41.57],[11.871,42.193],[10.951,36.094],[11.206,36.002]]){
  box(dark,x,1.161,z,.164,.195,.175)
  ball([.172,.321,.107],x,1.375,z,.162,.203,.162,8,4)
 }
 finish('カフェの曲面と受け渡し口',140,`
  vec3 fill27=mix(vec3(.846,.819,.802),vec3(.461,.392,.298),late);
  rgb=col*fill27*(.906+.19*diffuse+.084*N.y);
  if(y>1.08&&y<2.69)rgb*=.737+.188*glint;
  if(y<1.)rgb+=vec3(.056,.048,.036)*exp(-2.*abs(y-.71));
 `)
 ring[ring.length-1].userData.group=103
 for(let j=start;j<end;j++)index.array[j*3+1]=index.array[j*3+2]=index.array[j*3]
 index.needsUpdate=true
}
