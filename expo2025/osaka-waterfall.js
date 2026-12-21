// 正面の膜端448。会期4Kの14.081、22.022、24.992、30.030、37.003秒で流下と着水を照合。
// 西は3138.002秒から膜端304を選択。屋根の節点は osaka.dat。流速と飛沫の周期は演出上の近似。
import * as T from './lib/three.module.min.js'
import {batch} from './osaka-entry.js'
export function fallingWater(root,materials,light,mobile,west=false){
  const k=batch(),n=mobile?19:33,c=mobile?5:7,s=mobile?11:22
  const end=west?new T.Vector3(310.94,.045,-178.19):new T.Vector3(340.073,.045,-166.048)
  const p=west?new T.Vector3(311.62,3.5,-178.55):new T.Vector3(340.47,3.7,-166.72),pi=2*Math.PI
  // 本流の断面、着水部、広がる二つの波紋を同じ透明材にまとめる。
  for(let j=0;j<=n;j++)for(let i=0;i<c;i++){
    const a=k.pt(p,i===0||i===2?0xf7fcff:0x98bacb,0,i===2?.77:.32)
    if(j<n){
      const b=i===c-1?a-c+1:a+1
      k.face(a,b,b+c,a+c)
    }
  }
  const start=c*(n+1)
  for(let i=0;i<s;i++){
    const a=k.pt(p,0xf6fcff,0,.68)
    k.pt(p,0xc3d5db,0,.21);k.pt(p,0xeaf7ff,0,.57)
    k.index.push(a,a+1,a+2)
  }
  const ring=start+3*s
  for(let j=0;j<2;j++)for(let i=0;i<s;i++){
    const a=k.pt(p,0xc9dfea,0,.19),b=k.pt(p,0xf4f9fc,0,.44)
    const q=i===s-1?a-(s-1)*2:a+2
    k.face(a,b,q+1,q)
  }
  const mesh=k.build(root,materials.glass,west?'E02 西の膜端の落水と水紋':'E02 正面の膜端の落水と水紋')
  mesh.geometry.boundingSphere=new T.Sphere(p.clone().lerp(end,.5),2.44)
  light.cutouts.push({m:mesh,mat:materials.glass,cutout:materials.cutout})
  const pos=mesh.geometry.attributes.position
  pos.setUsage(T.DynamicDrawUsage)
  let last=-1
  return (eye,t)=>{
    const near=eye.distanceToSquared(p)<(mobile?51:80)**2
    mesh.visible=near
    if(!near||last===t)return
    last=t
    for(let j=0;j<=n;j++){
      const v=j/n,h=p.y+(end.y-p.y)*v*v
      const q=t*13.57-11.7*v
      const x=p.x+(end.x-p.x)*v+.019*v*Math.sin(q),z=p.z+(end.z-p.z)*v+.011*v*Math.cos(q*1.52)
      for(let i=0;i<c;i++){
        const a=i*pi/c+v*1.77
        const r=(.037+.087/(1+12*v))*(1+.34*Math.cos(q*2.37+3*a))
        pos.setXYZ(j*c+i,x+r*Math.cos(a),h,z+r*Math.sin(a))
      }
    }
    for(let i=0;i<s;i++){
      const a=i*pi/s,x=Math.cos(a),z=Math.sin(a)
      const v=(t*(2.82+.58*Math.sin(4*a))+i*.633)%1
      const r=.036+.292*v,h=.052+v*(1-v)*(.63+.31*Math.cos(i*7.54))
      const id=start+i*3
      pos.setXYZ(id,end.x+r*x,h,end.z+r*z)
      pos.setXYZ(id+1,end.x+(r-.051)*x,h*.62,end.z+(r-.051)*z)
      pos.setXYZ(id+2,end.x+r*x+.021*z,h*.78,end.z+r*z-.021*x)
      for(let j=0;j<2;j++){
        const radius=.158+.392*((t*1.72+j*.5)%1)
        for(let b=0;b<2;b++)pos.setXYZ(ring+(j*s+i)*2+b,end.x+x*(radius+.024*b),.049+.008*b,end.z+z*(radius+.024*b))
      }
    }
    pos.needsUpdate=true
  }
}
