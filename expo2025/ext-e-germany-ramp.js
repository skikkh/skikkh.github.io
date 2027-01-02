// ドイツ館（17-0）の前の坂道と階段の手すり。元は、手すりの間がふさがった高さ1.03mの板で、写真を引き伸ばした絵が付いていた。
// 協会の360度実写 632・RL-in19 では、細い柱と横棒の間から奥の植え込みが見え、床の縁に電球色の細い灯がある。
// 線の位置と高さは元の立体の板から、棒の色はテラスの手すり（E16）から取った。棒の間の細い線の向きと本数は読み切れず、描画近似。
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
import {incandescent} from './fixtures.js'
// [X, Z, 床の高さ]
const runs=[[[173.34,-205.06,3.34],[174.19,-204.65,2.83],[174.94,-204.35,2.4],[176.17,-203.91,1.71],[177.07,-203.66,1.21],[178.15,-203.36,1.09],[179.33,-203.21,1.09],[180.49,-203.14,1.09],[181.04,-203.19,1.09],[181.6,-203.33,1.09],[182.11,-203.57,1.05],[182.57,-203.88,1.01],[182.97,-204.29,0.98],[183.31,-204.74,0.94],[183.63,-205.25,0.91],[183.9,-205.8,0.87],[184.11,-206.38,0.84],[184.27,-206.93,0.81],[184.36,-207.51,0.78],[184.43,-208.1,0.76],[184.45,-208.69,0.73],[184.44,-209.28,0.71],[184.43,-209.87,0.68],[184.39,-210.46,0.65],[184.2,-211.95,0.58],[184.02,-213.03,0.51],[183.76,-214.16,0.45],[183.44,-215.25,0.37],[183.03,-216.33,0.3],[182.54,-217.38,0.23],[182.34,-218.03,0.23],[182.21,-218.69,0.23],[182.23,-219.39,0.23],[182.34,-219.99,0.23],[182.6,-220.66,0.23],[182.94,-221.22,0.23],[183.42,-221.71,0.23],[183.95,-222.09,0.23],[184.54,-222.35,0.23],[185.21,-222.55,0.23],[185.88,-222.57,0.23],[186.55,-222.55,0.23],[190.79,-221.67,0.12]],[[185.57,-219.2,0.23],[185.82,-219.26,0.23],[186.12,-219.22,0.22],[190.12,-218.41,0.12]],[[169.44,-218.17,3.52],[172.09,-220.18,1.89],[173.03,-220.89,1.89],[175.48,-222.75,0.38]],[[178.31,-197.24,1.09],[181.12,-198.24,1.09],[181.59,-198.45,1.09],[182.82,-199.05,1.09],[183.9,-199.81,1.09],[184.36,-200.23,1.09],[184.85,-200.72,1.05],[185.51,-201.51,1.01],[185.67,-201.73,0.99],[186.05,-202.33,0.97],[186.36,-202.9,0.94],[186.9,-204.08,0.89],[187.04,-204.47,0.87],[187.17,-204.87,0.86],[187.32,-205.39,0.84],[187.46,-206.03,0.81],[187.59,-206.66,0.79],[187.7,-207.78,0.76],[187.77,-209.36,0.71],[187.67,-210.71,0.65],[187.47,-212.36,0.58],[187.26,-213.69,0.51],[186.93,-214.98,0.45],[186.55,-216.27,0.37],[186.11,-217.58,0.3],[185.56,-218.87,0.23]],[[171.85,-215.68,3.31],[172.28,-216.07,3.03],[172.95,-216.64,2.6],[173.67,-217.16,2.16],[174.13,-217.48,1.89],[174.54,-217.76,1.89],[175.14,-218.11,1.89],[175.44,-218.28,1.72],[176.26,-218.73,1.27],[177.11,-219.1,0.83],[177.95,-219.43,0.4]]]
const legs=runs.flatMap(r=>r.slice(1).map((q,i)=>{const p=r[i],x=q[0]-p[0],z=q[1]-p[1];return {p,q,x,z,l:Math.hypot(x,z)}}))
// 点が手すりの面の中にあれば、床からの高さ。無ければ -9。
function above(x,y,z){
 let best=.13,h=-9
 for(const {p,q,x:u,z:v,l}of legs){
  const t=Math.min(1,Math.max(0,((x-p[0])*u+(z-p[1])*v)/l/l)),d=Math.hypot(x-p[0]-u*t,z-p[1]-v*t)
  if(d<best){best=d;h=y-p[2]-(q[2]-p[2])*t}
 }
 return h
}
// ふさがった板と、写真の付いた柱を外す。床と段の面は残す。
export function germanRampOpen(meshes){
 for(const root of meshes)root.traverse(m=>{
  const g=m.geometry,p=g?.attributes?.position,I=g?.index
  if(m.userData.group!==17||m.isInstancedMesh||!p||g.userData.rampOpen)return
  g.userData.rampOpen=true
  const seen=new Map(),h=i=>{
   if(seen.has(i))return seen.get(i)
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),v=x<169||x>191||z<-223.2||z>-196.8||y>4.8||y<-.2?-9:above(x,y,z)
   seen.set(i,v);return v
  }
  const n=I?I.count:p.count;let hit=0
  for(let i=0;i<n;i+=3){
   const k=[0,1,2].map(j=>I?I.getX(i+j):i+j),a=k.map(h)
   if(Math.min(...a)<-.14||Math.max(...a)>1.2||Math.max(...a)<.3)continue
   if(I){I.setX(i+1,k[0]);I.setX(i+2,k[0])}
   else for(const j of [1,2])p.setXYZ(k[j],p.getX(k[0]),p.getY(k[0]),p.getZ(k[0]))
   hit++
  }
  if(hit)(I||p).needsUpdate=true
 })
}
shells.push(['17',germanRampOpen])
const M=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
const steel=[.075,.075,.08]
// 2点を結ぶ棒。lift は床からの高さ、w と h は太さ。
const rod=({p,q},lift,w,h=w)=>{
 X.set(q[0]-p[0],q[2]-p[2],q[1]-p[1]);const l=X.length();X.normalize()
 Z.set(-X.z,0,X.x).normalize();Y.crossVectors(Z,X)
 return new T.Matrix4().makeBasis(X.clone().multiplyScalar(l+w*.6),Y.clone().multiplyScalar(h),Z.clone().multiplyScalar(w)).setPosition((p[0]+q[0])/2,(p[2]+q[2])/2+lift,(p[1]+q[1])/2)
}
const bars=(list,mat,name)=>{const m=new T.InstancedMesh(new T.BoxGeometry(),mat,list.length);list.forEach((v,i)=>m.setMatrixAt(i,v));m.name=name;m.userData.group=17;m.computeBoundingSphere();return m}
// 遠くからも見える柱、笠木、手すり、床の縁の灯。
export function germanRamp(scene,light){
 const list=legs.flatMap(a=>[rod(a,1.05,.042),rod(a,.70,.030)])
 for(const r of runs){
  let left=.06
  r.slice(1).forEach((q,i)=>{
   const p=r[i],l=Math.hypot(q[0]-p[0],q[1]-p[1])
   for(;left<l;left+=1.25){const t=left/l;list.push(M.clone().makeScale(.034,1.06,.034).setPosition(p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t+.52,p[1]+(q[1]-p[1])*t))}
   left-=l
  })
 }
 scene.add(bars(list,light.material(10,null,steel),'ドイツ館 坂道の手すり'))
 scene.add(bars(legs.map(a=>rod(a,.02,.10,.03)),incandescent(light,[1,.66,.40],1.25,.86),'ドイツ館 坂道の床の縁の灯'))
}
// 近景だけの細い線。
export function germanRampWires(meshes,light){
 meshes.push(bars(legs.flatMap(a=>[.13,.24,.35,.46,.57,.81,.92].map(y=>rod(a,y,.008))),light.material(10,null,steel),'ドイツ館 坂道の手すりの線'))
}
