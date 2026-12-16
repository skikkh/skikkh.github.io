// P23 の屋外階段。建物を平面に投影した通行地図では同じ位置に来る3層を分離できない。
// score.json の踏面・踊り場と同じ三角形だけに立つ。高さは足元基準、カメラは +1.67 m。
const eye=1.67,top=8.5986
const foot={x:153.0914,z:122.2358}
const up={stairs:true,dir:1,label:'外階段で展望デッキへ'}
const down={stairs:true,dir:-1,label:'外階段で地上へ'}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function localPoint(u,y,v){
 return {x:157.799+(.674*u-.739*v)/1.000397,y,z:107.229+(.739*u+.674*v)/1.000397}
}
function treadFace([[x,y,z],[a,,b],[c,,d]]){
 const minX=Math.min(x,a,c)-.001,maxX=Math.max(x,a,c)+.001
 const minZ=Math.min(z,b,d)-.001,maxZ=Math.max(z,b,d)+.001
 a-=x;b-=z;c-=x;d-=z
 const det=a*d-b*c
 return {y,contains(u,v){
   if(u<minX||u>maxX||v<minZ||v>maxZ)return false
   u-=x;v-=z
   const s=(u*d-v*c)/det,t=(a*v-b*u)/det
   return s>=-.0006&&t>=-.0006&&s+t<=1.0006
 }}
}
function railing([[x,y,z],[u,v,w]]){
 const dx=u-x,dz=w-z,len=dx*dx+dz*dz
 return (a,b,h,gap)=>{
   const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/len))
   return Math.abs(y+t*(v-y)-1.16-h)<.43&&(a-x-t*dx)**2+(b-z-t*dz)**2<(.26+gap)**2
 }
}
// 経由点は自動歩行のための中心線。踊り場で向きを変える。床の形状や標高の代用にはしない。
const entry={x:153.046,y:0,z:123.68}
const landing=localPoint(3.36,3.0641,9.14)
const bend=localPoint(3.54,3.0641,7.76)
const cafe=localPoint(11.22,5.5927,7.76)
const back=localPoint(11.19,5.5927,10.02)
const balcony=localPoint(3.46,top,10.08)
const cross=localPoint(3.47,top,7.77)
const corridor=localPoint(10.93,top,7.76)
const wing=localPoint(10.76,top,12.43)
const overlook=localPoint(8.33,top,13.31)
const path=[entry,landing,bend,cafe,back,balcony,cross,corridor,wing,overlook]
const lengths=[0]
for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+distance(path[i-1],path[i]))
const inBox=(x,z)=>x>150.6&&x<163.5&&z>112.9&&z<126
// 隣接する段の共有辺。3Dの蹴込み板とポインターの両方に使用する。
export function rises(rim){
 const same=(a,b)=>Math.abs(a[0]-b[0])<.001&&Math.abs(a[2]-b[2])<.001
 const list=[]
 for(const [p,q] of rim){
   const length=Math.hypot(q[0]-p[0],q[2]-p[2])
   if(length<1.81||length>2.01)continue
   const lower=rim.find(([a,b])=>a[1]<p[1]&&p[1]-a[1]<.19&&
     ((same(p,a)&&same(q,b))||(same(p,b)&&same(q,a))))
   if(lower||p[1]<.19&&p[2]>122.1)list.push({p,q,length,y:lower?lower[0][1]:0})
 }
 return list
}
export function austriaWalk({tread,rails,rim}){
 const walls=rises(rim)
 const faces=tread.map(treadFace),guards=rails.map(railing)
 function clear(x,z,h,gap=0){
   // 3階と4階は外壁の開口手前まで。1つ目の踊り場に通用口はない。
   if(-.739*(x-157.799)+.674*(z-107.229)<5.01)return false
   if(h<8.15&&(x-154.2366)**2+(z-116.2688)**2<(.41+gap)**2)return false
   for(const blocked of guards)if(blocked(x,z,h,gap))return false
   return true
 }
 function sample(x,z,h,gap=0){
   if(!inBox(x,z))return
   for(const f of faces){
     if(Math.abs(f.y-h)>.216||!f.contains(x,z))continue
     return clear(x,z,f.y,gap)?f.y:false
   }
   // 最下段から広場へは進行方向の端だけを開ける。上の層から地表への吸着を防ぐ。
   const ax=x-foot.x,az=z-foot.z
   if(h<.22&&Math.abs(.99951*ax+.03144*az)<.74){
     const run=.99951*az-.03144*ax
     if(run>=-.002&&run<1.68)return 0
   }
   if(h>.1)return false
 }
 function access(x,z,eyeY){return sample(x,z,eyeY-eye)}
 function onSteps(base){
   if(!inBox(base.x,base.z)||base.y<eye+.11)return false
   return typeof access(base.x,base.z,base.y)==='number'
 }
 function prompt(base,selected){
   if(onSteps(base))return base.y>eye+top-.1?down:up
   if(base.y<eye+.11&&distance(base,entry)<(selected?29:3.4))return up
   return null
 }
 function pick(origin,dir){
   if(!inBox(origin.x,origin.z)&&distance(origin,entry)>6)return
   let first=12,hit
   // 上りは踏面よりも先に蹴込み板に当たる。上段の縁より少し内側へ着地する。
   for(const {p,q,length,y} of walls){
     const dx=q[0]-p[0],dz=q[2]-p[2],det=dir.x*dz-dir.z*dx
     if(Math.abs(det)<.0001)continue
     const t=((p[0]-origin.x)*dz-(p[2]-origin.z)*dx)/det
     if(t<=.05||t>=first||origin.y+t*dir.y<y||origin.y+t*dir.y>p[1])continue
     const x=origin.x+dir.x*t,z=origin.z+dir.z*t
     const along=((x-p[0])*dx+(z-p[2])*dz)/length
     if(along<0||along>length)continue
     first=t;hit=null
     const side=Math.sign(det)*.105/length
     const u=x+dz*side,v=z-dx*side
     const h=sample(u,v,p[1])
     if(typeof h==='number'&&Math.abs(h-p[1])<.001)hit={x:u,y:h,z:v,stairs:true}
   }
   if(dir.y>=-.001)return hit
   for(const face of faces){
     const t=(face.y-origin.y)/dir.y
     if(t<.05||t>=first)continue
     const x=origin.x+t*dir.x,z=origin.z+t*dir.z
     if(!face.contains(x,z))continue
     first=t
     hit=clear(x,z,face.y)?{x,y:face.y,z,stairs:true}:null
   }
   return hit
 }
 // 踏面の上下を辿って直進可能か検査。平面上で近い別の階は結ばない。
 function linked(a,b){
   let h=a.y
   // 角を斜めに横切る線には余裕を持たせ、描画の間隔で可否が変わらないようにする。
   const n=Math.max(1,Math.ceil(distance(a,b)/.048))
   for(let i=1;i<=n;i++){
     h=sample(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,h,Math.min(.017,.003*i,.003*(n-i)))
     if(typeof h!=='number')return false
   }
   return Math.abs(h-b.y)<.01
 }
 function connect(start,end){
   if(linked(start,end))return [end]
   // 各踊り場の左右の折れ点を使い、手すりを回り込む。
   let cost=Infinity,points=[]
   for(const [i,a] of path.entries()){
     if(!linked(start,a))continue
     for(const [j,b] of path.entries()){
       const trial=distance(start,a)+distance(end,b)+Math.abs(lengths[i]-lengths[j])
       if(trial>=cost||!linked(b,end))continue
       const span=i<=j?path.slice(i,j+1):path.slice(j,i+1).reverse()
       // 飛ばせる区間でも自動歩行は階段の中心を通す。
       cost=trial;points=[...span,end]
     }
   }
   return points
 }
 function routeTo(base,target,groundRoute,passable){
   const walking=onSteps(base)
   if(!walking&&!target.stairs)return
   const here={x:base.x,y:base.y-eye,z:base.z}
   if(!target.stairs){
     if(here.y>.22)return []
     const exit=connect(here,entry)
     if(!exit.length)return []
     return exit.concat(groundRoute(entry,target,passable))
   }
   const end=target.dir===1?overlook:target.dir===-1?entry:target
   let points=[]
   if(!walking&&distance(here,entry)>.1){
     points=groundRoute(base,entry,(x,z)=>passable(x,z)&&!(sample(x,z,0)>0))
     if(!points.length||distance(points.at(-1),entry)>.1)return []
   }
   const onStairs=connect(walking?here:entry,end)
   if(!onStairs.length)return []
   const stops=points.concat(onStairs).filter((p,i,all)=>distance(i?all[i-1]:here,p)>.01)
   if(!target.dir)return stops
   return stops.map((p,i)=>({...p,guide:target.dir,last:i===stops.length-1}))
 }
 function steer(aim,goal,dt){
   const a=aim.base,dx=goal.x-a.x,dz=goal.z-a.z
   const d=Math.hypot(dx,dz)
   if(goal.last&&d<(goal.guide===1?1.65:.91)){
     const look=goal.guide===1?localPoint(13.55,4.56,33.86):{x:140,y:2.1,z:123.9}
     const delta=Math.atan2(look.x-a.x,a.z-look.z)-aim.yaw
     const k=d<.076?1:1-Math.exp(-6*dt)
     aim.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*k
     aim.pitch+=(Math.atan2(look.y-a.y,distance(a,look))-aim.pitch)*k
   }else if(d>.1){
     const delta=Math.atan2(dx,-dz)-aim.yaw
     const slope=goal.y===0&&a.y<1.7?.22:((goal.y??0)+eye-a.y)/d
     const k=1-Math.exp(-5*dt)
     aim.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*k
     aim.pitch+=(Math.max(-.76,Math.min(.28,slope-.16))-aim.pitch)*k
     aim.fov+=(69-aim.fov)*k
   }
 }
 return {access,pick,prompt,routeTo,steer,onSteps}
}
