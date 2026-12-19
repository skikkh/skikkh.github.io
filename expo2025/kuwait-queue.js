// 公式10-3に見える仮設だけ。通行判定に使わない。
import * as T from './lib/three.module.min.js'
export function kuwaitQueue(ring,light){
 const name='P27 前庭・10-3の案内列'
 if(ring.some(m=>m.name===name))return
 const P=[],C=[],I=[],v=(x,y,z)=>new T.Vector3(x,y,z)
 const r=2.652454*Math.PI/180,f=324/Math.tan(77.5575*Math.PI/360)
 function ground(u,y){
  const t=1.579415/((y-324)/f+.0005),s=(u-576)/f
  return v(83.057741+t*(Math.sin(r)+Math.cos(r)*s),0,92.60767+t*(-Math.cos(r)+Math.sin(r)*s))
 }
 function face(c,...points){
  const start=P.length/3
  for(const p of points){P.push(p.x,p.y,p.z);C.push(...c)}
  for(let j=2;j<points.length;j++)I.push(start,start+j-1,start+j)
 }
 function lathe(p,profile,steps){
  const point=(k,j)=>v(p.x+Math.cos(k*2*Math.PI/steps)*profile[j][0],profile[j][1],p.z+Math.sin(k*2*Math.PI/steps)*profile[j][0])
  for(let k=0;k<steps;k++)for(let j=1;j<profile.length;j++){
   const a=point(k,j-1),b=point(k,j),c=point(k+1,j),d=point(k+1,j-1)
   if(profile[j][0]===0)face(profile[j][2],a,b,d)
   else face(profile[j][2],a,b,c,d)
  }
 }
 const steel=[.529,.548,.579],dark=[.089,.092,.106],edge=[.34,.352,.371]
 const feet=[[16,466],[114,477],[136,482],[255,488],[281,494],[441,507],[492,511],[598,521],[642,520],[840,540]]
 const poles=feet.map(([u,y])=>ground(u,y))
 for(const p of poles){
  lathe(p,[[.174,0],[.174,.014,edge],[.159,.023,steel],[.022,.026,steel],[.022,.877,steel],[.035,.884,edge],[.035,.984,dark],[.028,.993,steel],[0,.993,steel]],12)
 }
 const green=[.222,.628,.428],pale=[.607,.773,.801]
 function tape(a,b,h,sag,tint,width){
  const start=poles[a],end=poles[b]
  function point(t){const p=start.clone().lerp(end,t);p.y=h-4*t*(1-t)*sag;return p}
  const n=sag>.03?18:3
  for(let i=0;i<n;i++){
   const p=point(i/n),q=point((i+1)/n),dy=v(0,width,0)
   face(tint,p,q,q.clone().add(dy),p.clone().add(dy))
  }
 }
 for(const [a,b] of [[0,2],[2,4],[4,5],[5,7],[7,9],[1,3],[3,6],[6,8]])tape(a,b,.907,.009,pale,.048)
 for(const [a,b,h] of [[0,2,.017],[2,3,.501],[4,5,.018],[5,7,.516],[7,9,.026]])tape(a,b,.568,h,green,.041)
 const red=[.815,.144,.17],white=[.893,.904,.91]
 const cones=[[146,381],[193,389],[235,381],[255,374],[263,390],[281,361],[294,365],[301,380],[310,373],[332,393],[340,367],[353,363],[366,382],[397,355],[34,414,1],[99,399,1],[115,401,1],[172,412,1],[213,399,1],[244,388,1],[347,389,1]]
 for(const [u,y,w] of cones){
  const p=ground(u,y),col=w?white:red
  const a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>v(p.x+.18*x,.026,p.z+.18*z))
  face(col,...a)
  for(let j=0;j<4;j++){
   const b=a[j],e=a[(j+1)%4]
   face(col,b,e,v(e.x,0,e.z),v(b.x,0,b.z))
  }
  lathe(p,[[.151,.026],[.127,.079,col],[.024,.679,col],[.022,.692,col],[0,.692,col]],10)
 }
 // 公式10-3。白帯から吊るした二枚。緑の帯は手前を通る。下の絵と判読できる英字だけ。
 for(const [a,b,t,w] of [[4,5,.138,.334],[7,9,.374,.409]]){
  const A=poles[a],B=poles[b],axis=B.clone().sub(A).normalize()
  const cen=A.clone().lerp(B,t),up=v(0,1,0),normal=axis.clone().cross(up)
  const at=(x,y,z)=>cen.clone().addScaledVector(axis,w*(x-.5)).addScaledVector(up,.948-w*y).addScaledVector(normal,z-.018)
  function strip(col,x,y,u,r,h,z){
   const k=h*.5/Math.hypot(u-x,r-y),dx=k*(r-y),dy=k*(x-u)
   face(col,at(x+dx,y+dy,z),at(x-dx,y-dy,z),at(u-dx,r-dy,z),at(u+dx,r+dy,z))
  }
  const ink=[.088,.104,.152],paper=[.879,.901,.934]
  strip(paper,.5,0,.5,.688,1,0)
  for(const u of [.036,.964])strip(ink,u,.031,u,.656,.014,.001)
  for(const y of [.031,.656])strip(ink,.036,y,.964,y,.014,.001)
  strip(green,.5,-.022,.5,.049,.257,.021)
  const glyphs=['00063655513000','124253554616050312','0602 0312425356','2012','20253646 0242','5140100102435455461605','20253646 0242','124253554616050312','0802 03124253554606']
  for(let i=0;i<glyphs.length;i++)for(const path of glyphs[i].split(' ')){
   const x=.191+i*.071
   for(let j=2;j<path.length;j+=2)strip(ink,x+path[j-2]*.01,.158+path[j-1]*.011,x+path[j]*.01,.158+path[j+1]*.011,.011,.002)
  }
  for(const x of [.237,.413,.589,.765]){
   const bar=(u,y,q,h,w)=>strip(ink,x+u,y,x+q,h,w,.003)
   bar(0,.366,0,.422,.071);bar(0,.43,0,.529,.079)
   for(const s of [-1,1]){
    bar(s*.02,.511,s*.05,.621,.037)
    bar(s*.02,.442,s*.077,x===.237?.382:.51,.028)
   }
  }
  for(const u of [.31,.69])strip([.705,.108,.119],u,.352,1-u,.623,.053,.004)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 // 固定案内面の転送後解放で position・uv・index を揃える。
 g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(P.length/3*2),2))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingBox()
 const m=new T.Mesh(g,light.material(10,null,[1,1,1],true))
 m.name=name;m.userData.group=103
 const eye=new T.Vector3()
 m.onBeforeRender=(_r,_s,camera)=>{eye.setFromMatrixPosition(camera.matrixWorld);g.setDrawRange(0,g.boundingBox.distanceToPoint(eye)<34?I.length:0)}
 ring.push(m)
}
