// 台帳012。階段室の上段6面。中央の下段建具は window-runs.js に残す。
import * as T from './lib/three.module.min.js'
export function monacoGlazing(meshes,light){
 const name='C10 階段室のガラス押縁'
 const base=meshes.find(m=>m.userData.label==='3-5-0')
 if(!base||meshes.some(m=>m.name===name))return
 const I=base.geometry.index.array,{position:A,venue:V}=base.geometry.attributes
 if(I.length<43496*3)return
 const x=36.10701325,z=-270.03440443,s=.82694114,c=-.56228849
 const pts=[],colors=[],idx=[]
 const face=[.57,.586,.582],edge=[.33,.352,.354]
 function quad(color,...corners){
  const k=pts.length/3
  for(const [[u,d],y] of corners){pts.push(x+c*u+s*d,y+base.position.y,z-s*u+c*d);colors.push(...color)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 const p=[[-4.759,-2.388],[-3.935,-1.260],[-2.796,-.434],[-1.460,0],[-.046,0],[1.305,-.440],[1.826,-.753]]
 const t=p.slice(1).map(([x,z],i)=>new T.Vector2(x-p[i][0],z-p[i][1]).normalize())
 const normal=t.map(v=>new T.Vector2(-v.y,v.x))
 const widths=[0,.046,.046,.048,.05,.043,0]
 // 面の折れに合わせて上枠の留めを切る。押縁の両肩は内側へ折り返す。
 for(let i=0;i<p.length;i++){
  const [u,d]=p[i],j=[43416,43459,43288,43202,43095,43495,43495][i],k=I[j*3+[0,0,0,1,0,0,1][i]]
  if(Math.hypot(A.getX(k)-x-c*u-s*d,A.getZ(k)-z+s*u-c*d)>.003)return
  const a=normal[Math.max(0,i-1)],b=normal[Math.min(i,5)]
  const n=a.clone().add(b).multiplyScalar(1/(1+a.dot(b)))
  const point=(off,h)=>[u+n.y*off+n.x*h,d-n.x*off+n.y*h]
  if(i){
   const l=p[i-1],m=normal[Math.max(0,i-2)]
   const at=m.clone().add(a).multiplyScalar(.032/(1+a.dot(m)))
   const r=[l[0]+at.x,l[1]+at.y],v=point(0,.032),y=5.131,H=5.167
   quad(face,[r,y],[v,y],[v,H],[r,H])
   quad(edge,[l,y],[p[i],y],[v,y],[r,y])
  }
  if(!widths[i])continue
  const w=widths[i]/2
  function upright(y,h){
   const path=[point(-w,-.006),point(-w,.012),point(-w+.005,.024),point(w-.005,.024),point(w,.012),point(w,-.006)]
   for(let j=1;j<path.length;j++)quad(j===3?face:edge,[path[j-1],y],[path[j],y],[path[j],h],[path[j-1],h])
  }
  upright(2.993,5.131)
  if(i===5)upright(-.025,2.721)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(pts.length/3).fill(V.getX(I[43416*3])),1))
 g.setIndex(idx);g.computeVertexNormals()
 const mesh=new T.Mesh(g,light.material(0,null,[1,1,1],true,true,5))
 mesh.name=name;mesh.userData.group=5
 meshes.push(mesh)
}
