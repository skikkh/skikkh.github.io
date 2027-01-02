// クラゲ館の丘の植え込み。北西の斜路沿いの茂みと、斜路の外の塀ぎわの細葉の草。西側（Z110まで）は jelly-verge.js に既にあるので足さない。
// 根拠: 協会の360度実写 225（立ち位置 X-24.0, Z109.0）。株の足元の画素を、丘の近景モデルの面へ当てて位置を出した。高さと幅は写真の見かけの大きさから。
// 協会の写真は秋。葉の色は会場の他の植え込みと同じ夏の緑にする。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
// [X, Z, 半径, 高さ]
const shrubs=[[-15.7,111.0,.55,1.15],[-14.1,112.9,.5,1.0],[-13.4,112.2,.55,1.1],[-13.2,113.3,.5,.95],[-11.6,115.0,.55,.9],[-12.6,116.8,.6,.9],[-12.0,117.6,.6,.95]]
const reeds=[[-13.9,119.4,.8],[-13.6,120.0,.7]]
export function jellyPlants(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-53-0');if(!base)return
 const p=base.geometry.attributes.position,I=base.geometry.index.array,o=base.position
 // その場所の、植え込みの高さより低い上向きの面のうち最も高い所
 const ground=(x,z,top=3.2)=>{let y=null
  for(let i=0;i<I.length;i+=3){const v=[0,1,2].map(k=>[p.getX(I[i+k])+o.x-x,p.getY(I[i+k])+o.y,p.getZ(I[i+k])+o.z-z])
   const [a,b,c]=v,d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]);if(Math.abs(d)<1e-7)continue
   const s=(-a[0]*(c[2]-a[2])+a[2]*(c[0]-a[0]))/d,t=((b[0]-a[0])*-a[2]+(b[2]-a[2])*a[0])/d;if(s<0||t<0||s+t>1)continue
   const h=a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]);if(h<top&&(y===null||h>y))y=h}
  return y}
 const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 const put=(name,geo,list)=>{const L=list.filter(e=>e[1]!==null);if(!L.length)return
  const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,mat,L.length)
  L.forEach(([x,y,z,r,h],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y-.03,z),q.setFromAxisAngle(up,i*2.4),new T.Vector3(r,h,r))))
  mesh.name=name;mesh.userData.group=53;mesh.computeBoundingSphere();meshes.push(mesh)}
 put('クラゲ館の丘の茂み',shrubTuft(1),shrubs.map(([x,z,r,h])=>[x,ground(x,z),z,r,h]))
 const R=[];for(const [x,z,h] of reeds)for(let i=0;i<7;i++){const a=i*2.4,d=.09*Math.sqrt(i),X=x+d*Math.cos(a),Z=z+d*Math.sin(a);R.push([X,ground(X,Z),Z,h*.5,h*(1-.05*i)])}
 put('クラゲ館の塀ぎわの細葉の草',longTuft(true),R)
}
