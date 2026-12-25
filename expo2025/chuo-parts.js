import * as T from './lib/three.module.min.js'

// 車両と駅で使う小さな形。1つの部品に見えるものは先に1つの形へまとめ、描画回数を増やさない。
export function merge(list){
 const out={position:[],normal:[],uv:[]},index=[]
 let base=0
 for(const g of list){
   const n=g.attributes.position.count
   if(!g.attributes.normal)g.computeVertexNormals()
   for(const [k,w] of [['position',3],['normal',3],['uv',2]]){
     const a=g.attributes[k]
     for(let i=0;i<n*w;i++)out[k].push(a?a.array[i]:0)
   }
   if(g.index)for(const i of g.index.array)index.push(i+base)
   else for(let i=0;i<n;i++)index.push(i+base)
   base+=n;g.dispose()
 }
 const g=new T.BufferGeometry()
 for(const [k,w] of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute(out[k],w))
 g.setIndex(index)
 return g
}
export function rounded(path,x,y,w,h,r){
 const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2
 path.moveTo(a+r,l);path.lineTo(b-r,l);path.quadraticCurveTo(b,l,b,l+r)
 path.lineTo(b,u-r);path.quadraticCurveTo(b,u,b-r,u);path.lineTo(a+r,u);path.quadraticCurveTo(a,u,a,u-r)
 path.lineTo(a,l+r);path.quadraticCurveTo(a,l,a+r,l)
 return path
}
// 角の丸い窓が開いた板。depth が0なら表だけの薄い面にする。
export function pierced(w,y0,y1,holes,depth=0,seg=4){
 const s=new T.Shape()
 s.moveTo(-w/2,y0);s.lineTo(w/2,y0);s.lineTo(w/2,y1);s.lineTo(-w/2,y1);s.closePath()
 for(const [x,y,a,b,r] of holes)s.holes.push(rounded(new T.Path(),x,y,a,b,r))
 return depth?new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:seg}).translate(0,0,-depth/2):new T.ShapeGeometry(s,seg)
}
// 窓まわりの枠。内外の縁がわずかに丸い。
export function flange(w,h,r,lip,depth,bevel=.003,seg=4){
 const s=rounded(new T.Shape(),0,0,w,h,r)
 s.holes.push(rounded(new T.Path(),0,0,w-2*lip,h-2*lip,Math.max(.004,r-lip)))
 return new T.ExtrudeGeometry(s,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:seg}).translate(0,0,-depth/2)
}
export function tube(points,r,n=16,sides=7,closed=false){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)),closed,'centripetal'),n,r,sides,closed)
}
export function brick(w,h,d,x=0,y=0,z=0,rz=0,rx=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx)
 if(rz)g.rotateZ(rz)
 return g.translate(x,y,z)
}
// 曲線に沿って一定の断面を押し出した平たい帯。
export function ribbon(points,w){
 const p=[],index=[]
 for(const [i,[x,y]] of points.entries()){
   p.push(x,y,-w/2,x,y,w/2)
   if(i){const a=i*2;index.push(a-2,a,a-1,a-1,a,a+1)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
// 実車写真の縫い目、丸い前縁、背の山に沿った閉じた断面。座席の幅は470mm。
// 縫い目の奥と座面の際の陰りは法線の長さに入れる（織地の模様側で読む）。
export function pad(back){
 const ring=back?
 [[-.061,.426],[-.078,.496],[-.088,.745],[-.103,.948],[-.099,1.017],[-.076,1.066],[-.033,1.083],[.008,1.068],[.035,1.036],[.044,.998],[.084,.646],[.078,.539],[.055,.474],[.018,.44]]:
 [[-.225,.341],[-.235,.409],[-.212,.455],[-.142,.466],[.021,.467],[.16,.477],[.217,.464],[.251,.444],[.265,.412],[.264,.37],[.248,.335],[.212,.319],[-.177,.319]]
 const slices=[-1,-.985,-.94,-.80,-.45,0,.45,.80,.94,.985,1]
 const points=[],shade=[],uv=[],indices=[]
 for(const [j,t] of slices.entries()){
   const edge=Math.pow(t,12),sink=(1-Math.abs(t)**2),x=.2345*t
   for(const [i,[z,y]] of ring.entries()){
     const p=back?(y-.43)/.65:(z+.23)/.49
     points.push(x,back?y+(.042*sink-.012*edge)*p:y-.012*sink-.014*edge,back?z-.021*sink-.008*edge:z*(1-edge*.047))
     const ao=back?.72+.28*Math.min(1,Math.max(0,p)*3.2):.66+.34*Math.min(1,Math.max(0,p)*2.8)
     shade.push(ao*(1-.30*edge))
     uv.push(.5+t*.5,(back?p:1-p)*1.22)
     if(j){
       const a=(j-1)*ring.length+i,b=(j-1)*ring.length+(i+1)%ring.length
       indices.push(a,a+ring.length,b,b,a+ring.length,b+ring.length)
     }
   }
 }
 for(let k=1;k<ring.length-1;k++){
   const i=(slices.length-1)*ring.length
   indices.push(0,k,k+1,i,i+k+1,i+k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 // 断面は時計回りに並ぶため、外向きになるよう順を返す。
 g.setIndex(indices.reverse());g.computeVertexNormals()
 const n=g.attributes.normal
 for(let i=0;i<n.count;i++)n.setXYZ(i,n.getX(i)*shade[i],n.getY(i)*shade[i],n.getZ(i)*shade[i])
 return g
}
// 平面の線に沿って、線に直角の幅 h・奥行き d の角材を通す。4つの面は別々の法線を持つ。
export function strip(points,h,d){
 const n=points.length,pos=[],nor=[],index=[]
 const dirs=points.map((_,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   return [(a[1]-b[1])/l,(b[0]-a[0])/l]
 })
 const face=(row,normal,flip)=>{
   const base=pos.length/3
   points.forEach((p,i)=>{for(const v of row(p,dirs[i]))pos.push(...v);const m=normal(dirs[i]);nor.push(...m,...m)})
   for(let i=1;i<n;i++){const a=base+i*2;index.push(...(flip?[a-2,a-1,a,a,a-1,a+1]:[a-2,a,a-1,a-1,a,a+1]))}
 }
 for(const k of [-1,1]){
   face((p,q)=>[-1,1].map(z=>[p[0]+k*q[0]*h/2,p[1]+k*q[1]*h/2,z*d/2]),q=>[k*q[0],k*q[1],0],k>0)
   face((p,q)=>[-1,1].map(e=>[p[0]+e*q[0]*h/2,p[1]+e*q[1]*h/2,k*d/2]),()=>[0,0,k],k<0)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(index)
 return g
}
// 折れ線の輪郭をもつ板。[x,y] が並び、[x,y,cx,cy] の点へは曲線で入る。depth が0なら表だけの面。
export function outline(points,depth=0,holes=[]){
 const s=new T.Shape(),run=(path,list)=>list.forEach(([x,y,cx,cy],i)=>!i?path.moveTo(x,y):cx==null?path.lineTo(x,y):path.quadraticCurveTo(cx,cy,x,y))
 run(s,points);s.closePath()
 for(const h of holes){const path=new T.Path();run(path,h);path.closePath();s.holes.push(path)}
 return depth?new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:4}).translate(0,0,-depth/2):new T.ShapeGeometry(s,4)
}
// 同じ点数の輪を前から後ろへつなぐ。輪は手前から見て左回り、面ごとに平らな法線を持つ。
export function loft(rings){
 const pos=[]
 for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],n=a.length
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     pos.push(...a[i],...b[i],...a[j],...a[j],...b[i],...b[j])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 return g
}
// 凸な輪郭を内側へ一定の幅だけ寄せる。
export function inset(points,d){
 const n=points.length,lines=points.map((p,i)=>{
   const q=points[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l
   return [nx,ny,nx*p[0]+ny*p[1]+d]
 })
 return points.map((_,i)=>{
   const [a,b,e]=lines[(i+n-1)%n],[c,f,g]=lines[i],k=a*f-b*c
   return Math.abs(k)<1e-6?[points[i][0]+a*d,points[i][1]+b*d]:[(e*f-b*g)/k,(a*g-e*c)/k]
 })
}
