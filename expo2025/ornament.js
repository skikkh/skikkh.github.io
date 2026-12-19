import {buildVenueNormals} from './normal-fast.js'
// 複数の連続断面・錐面・曲管を素材別の連結メッシュにまとめる。
import * as T from './lib/three.module.min.js'
import {V,attach} from './join.js'
const pi=Math.PI,tau=pi*2
const clamp=x=>Math.max(0,Math.min(1,x))
export function ornament(S,name,mat){
  const pos=[],indices=[],rgb=[],colors=new Map()
  function color(x){
    if(typeof x!=='number')return x
    if(!colors.has(x))colors.set(x,new T.Color(x).convertLinearToSRGB().toArray())
    return colors.get(x)
  }
  function grid(A,B,fn,tint,loop=false){
    const first=pos.length/3,n=loop?A:A+1
    const fixed=typeof tint!=='function'
    for(let j=0;j<=B;j++)for(let i=0;i<n;i++){
      let t=i/A,l=j/B,p=fn(t,l)
      pos.push(...(p.isVector3?p.toArray():p))
      rgb.push(...color(fixed?tint:tint(t,l,p)))
      if(!j||(!i&&!loop))continue
      const k=first+j*n+i,b=i===0?k+n-1:k-1
      indices.push(k-n,b,k,b,k-n,b-n)
    }
  }
  function end(){
    if(!pos.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(indices)
    buildVenueNormals(g)
    return attach(S,name,g,mat||S.light.material(10,null,[1,1,1],true))
  }
  function bead(x,y,z,rx,ry,rz,tint,turn=0,n=16,tilt=0,roll=0){
    const f=new T.Euler(tilt,roll,turn,'ZXY')
    grid(n,Math.max(5,Math.ceil(n*.571)),(u,v)=>{
      const a=tau*u,b=pi*(v-.5),s=Math.cos(b)
      return V(rx*Math.cos(a)*s,ry*Math.sin(b),rz*Math.sin(a)*s).applyEuler(f).add(V(x,y,z))
    },tint,true)
  }
  function cord(ctrl,r,tint,b=16,n=7,flatten=1,facet=0){
    const p=new T.CatmullRomCurve3(ctrl.map(x=>V(...x)))
    const c=typeof r==='function'?r:()=>r
    let previous=null,axis,ax,ay
    grid(n,b,(t,s)=>{
      if(s!==previous){
        previous=s;axis=p.getTangent(s)
        ax=V(0,0,1).cross(axis)
        if(ax.lengthSq()<.00001)ax=V(1,0,0)
        ax.normalize()
        ay=V().crossVectors(axis,ax).normalize()
      }
      const theta=tau*t,width=c(s)*(1.+facet*Math.cos(3*theta+s*111.))
      return p.getPoint(s).addScaledVector(ax,width*Math.cos(theta)).addScaledVector(ay,width*Math.sin(theta)*flatten)
    },tint,true)
  }
  function fin(ctrl,z,d,tint,bulge=0){
    const a=ctrl.reduce((p,[x,y])=>p.add(V(x,y,0)),V()).multiplyScalar(1/ctrl.length)
    const ring=new T.CatmullRomCurve3(ctrl.map(([x,y])=>V(x,y,z)),true)
    grid(Math.max(13,3*ctrl.length),4,(u,v)=>{
      const p=ring.getPoint(u),k=Math.min(1,v*1.34)
      return [a.x+(p.x-a.x)*k,a.y+(p.y-a.y)*k,z+(1-k*k)*bulge-(v===1?d:0)]
    },tint,true)
  }
  return {bead,grid,cord,fin,end,color}
}
