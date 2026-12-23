// X05 いのち動的平衡館 面をまとめる道具。頂点色=反射率(または発光色)、uv.x=材の種別、uv.y=種別ごとの値。
import * as T from './lib/three.module.min.js'
export const KIND={matte:0,floor:1,wall:2,drape:3,roof:4,glow:5,metal:6,bank:7,plinth:8,cloth:9,hem:11}
export function solid(){
 const P=[],N=[],C=[],U=[],J=[]
 const put=(p,n,c,k,v=0)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);C.push(c[0],c[1],c[2]);U.push(k,v);return P.length/3-1}
 const unit=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
 const normal=(a,b,c)=>unit((b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))
 // 平らな凸多角形
 function face(points,c,k=0,values,n){
  n=n||normal(points[0],points[1],points[2])
  const j=P.length/3
  points.forEach((p,i)=>put(p,n,c,k,values?values[i]:0))
  for(let i=2;i<points.length;i++)J.push(j,j+i-1,j+i)
 }
 // 格子の曲面。rows[i][j]=[x,y,z]。法線は隣の点から求めて滑らかにつなぐ。
 function sheet(rows,c,k=0,value,closed=false){
  const h=rows.length,w=rows[0].length,j0=P.length/3
  for(let i=0;i<h;i++)for(let j=0;j<w;j++){
   const l=closed?(j+w-2)%(w-1):Math.max(0,j-1),r=closed?(j+1)%(w-1):Math.min(w-1,j+1)
   const a=rows[i][l],b=rows[i][r],d=rows[Math.max(0,i-1)][j],e=rows[Math.min(h-1,i+1)][j]
   const n=normal([0,0,0],[b[0]-a[0],b[1]-a[1],b[2]-a[2]],[e[0]-d[0],e[1]-d[1],e[2]-d[2]])
   const color=typeof c==='function'?c(i/(h-1),j/(w-1),rows[i][j]):c
   put(rows[i][j],n,color,k,typeof value==='function'?value(i/(h-1),j/(w-1),rows[i][j]):value||0)
  }
  for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++){
   const a=j0+i*w+j
   J.push(a,a+w,a+1,a+1,a+w,a+w+1)
  }
 }
 // 直方体。中心、各辺、水平の向き(x軸の方位)
 function box(p,[w,h,d],angle,c,k=0,tilt=0,values){
  const s=Math.sin(angle),o=Math.cos(angle),q=Math.sin(tilt),r=Math.cos(tilt)
  const at=(u,v,t)=>{const y=v*r-t*q,m=v*q+t*r;return [p[0]+u*o-m*s,p[1]+y,p[2]+u*s+m*o]}
  const x=w/2,y=h/2,z=d/2
  for(const f of [[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],[[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],[[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]]])face(f.map(v=>at(...v)),c,k,values)
 }
 // 縦の回転体。profile=[[半径,高さ],...]。cが配列の配列なら区間ごとの色
 function lathe(p,profile,sides,c,k=0,flat=false){
  for(let i=1;i<profile.length;i++){
   const [r0,y0]=profile[i-1],[r1,y1]=profile[i],color=Array.isArray(c[0])?c[i-1]:c
   const l=Math.hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/l,ny=-(r1-r0)/l,j=P.length/3
   for(let a=0;a<=sides;a++){
    const t=a/sides*Math.PI*2,x=Math.cos(t),z=Math.sin(t)
    put([p[0]+x*r0,p[1]+y0,p[2]+z*r0],[x*nr,ny,z*nr],color,k);put([p[0]+x*r1,p[1]+y1,p[2]+z*r1],[x*nr,ny,z*nr],color,k)
    if(a){const b=j+2*a;J.push(b-2,b-1,b,b,b-1,b+1)}
   }
  }
 }
 // 線に沿う管。半径は点ごとに変えられる。
 function tube(points,radius,sides,c,k=0,value){
  const rows=points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],t=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   const u=Math.abs(t[1])>.95?unit(0,-t[2],t[1]):unit(-t[2],0,t[0]),v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]]
   const r=typeof radius==='function'?radius(i,p):radius
   return Array.from({length:sides+1},(_,j)=>{const e=j/sides*Math.PI*2,x=Math.cos(e)*r,y=Math.sin(e)*r;return p.slice(0,3).map((q,m)=>q+u[m]*x+v[m]*y)})
  })
  sheet(rows,c,k,value,true)
 }
 function geometry(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(P.length/3>65535?new T.Uint32BufferAttribute(J,1):new T.Uint16BufferAttribute(J,1));g.computeBoundingSphere()
  return g
 }
 return {put,face,sheet,box,lathe,tube,geometry,index:J,unit,get size(){return [P.length/3,J.length/3]}}
}
// 線の内側へ向く水平の法線(sideで左右を選ぶ)
export function normals(line,side){
 return line.map((_,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1;return [side*v/l,-side*u/l]})
}
export const shift=(line,n,d)=>line.map((p,i)=>[p[0]+n[i][0]*d,p[1]+n[i][1]*d,...p.slice(2)])
