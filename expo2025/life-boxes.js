// 025、24-1。室外機群に直交する白い箱から曲壁に沿って並ぶ黒い箱2基。
import * as T from './lib/three.module.min.js'
const x0=-580.50908339,z0=-626.92480854,s=.99829771,c=.05832398
// 横、奥行、見付け短辺、長辺、高さ、回転角。標高0.15mごとの断面で、壁の手前だけを計測。
const boxes=[
 [1.012,1.37,.58,.75,.75,.28],
 [1.71,2.55,.36,.55,.60,.53]
]
export function lifeBoxes(meshes,light){
 const name='L02 小円筒の脇の二箱'
 const base=meshes.find(m=>m.userData.label==='3-24-0')
 if(!base||meshes.some(m=>m.name===name))return
 const p=[],n=[],j=[],rgb=[]
 // 写真と点群の上面は側面より明るい。材種・金具は判別できず追加しない。
 const side=new T.Color(0x292a2e),top=new T.Color(0x48494b)
 for(const [u,d,w,l,h,r]of boxes){
  const box=new T.BoxGeometry(w,h+.024,l)
  box.rotateY(Math.atan2(s,c)+r)
  box.translate(x0+c*u+s*d,(h-.024)/2+base.position.y,z0-s*u+c*d)
  const start=p.length/3
  for(const k of box.index.array)j.push(start+k)
  p.push(...box.attributes.position.array)
  n.push(...box.attributes.normal.array)
  for(let i=0;i<box.attributes.normal.count;i++){
   const color=box.attributes.normal.getY(i)>.9?top:side
   rgb.push(color.r,color.g,color.b)
  }
  box.dispose()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setIndex(j)
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const m=new T.Mesh(g,light.material(9,null,[1,1,1],true))
 m.name=name;m.userData.group=24;meshes.push(m)
}
export function lifeBoxesBlocked(x,z){
 const a=x-x0,b=z-z0
 if(a<.32||a>3.42||b< -2.39||b>-.13)return false
 const u=a*c-b*s,d=a*s+b*c
 for(const [l,t,w,h,rise,r]of boxes){
  const k=Math.cos(r),q=Math.sin(r)
  if(Math.abs((u-l)*k-(d-t)*q)<w/2+.19&&Math.abs((u-l)*q+(d-t)*k)<h/2+.19)return true
 }
 return false
}
