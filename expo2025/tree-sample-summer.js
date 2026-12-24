// 第194回の比較用。番号・原点が揃った場合にだけ、共通の節から夏の枝葉を作る。
// 根張り、節間の曲率、葉序・葉形・量・色は広葉樹の近似。樹種の指定ではない。
import * as T from './lib/three.module.min.js'
import {random,sprigs} from './measured-canopy.js'

const sites=new Map([
 [5086,[-5.379,41.491]],[5088,[-6.074,42.295]],[5091,[-4.959,44.788]],
 [4540,[393.712,-104.444]],[4545,[393.62,-103.144]],[4543,[390.418,-103.424]],[4541,[387.716,-103.808]]
])
export function summerStock(t){
 const site=sites.get(t.stock)
 return !!site&&Math.abs(t.x-site[0])<.001&&Math.abs(t.z-site[1])<.001
}

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const tau=2*Math.PI

// 元の節は同じ番号・座標のまま。太い節間だけに曲線の途中の輪を差し込み、
// 枝元の膨らみを親の外周のあたりで一度出してから子の半径にすり合わせる。
export function summerStem(tree,stock){
 const {parent,xyz,r,n}=tree
 const next=new Int32Array(n).fill(-1),count=new Uint16Array(n)
 for(let i=0;i<n;i++){
   const p=parent[i]
   if(p<0)continue
   count[p]++
   if(next[p]<0||r[i]>r[next[p]])next[p]=i
 }
 const up=Array.from(parent),pos=Array.from(xyz),radius=Array.from(r)
 const shade=Array(n).fill(.5)
 const point=i=>V().fromArray(xyz,3*i)
 for(let i=0;i<n;i++){
   const p=parent[i]
   if(p<0||r[i]<.009)continue
   const a=point(p),b=point(i),length=a.distanceTo(b)
   if(length<.066)continue
   const fork=count[p]>1&&next[p]!==i,root=a.y<.35
   const d=b.clone().sub(a).normalize()
   const bend=(j,at,sign)=>{
     if(j<0)return V()
     const v=point(j).sub(at).normalize().multiplyScalar(sign)
     if(v.dot(d)<.15)return V()
     return v.addScaledVector(d,-v.dot(d)).multiplyScalar(Math.min(.52*length,1.55*r[i]))
   }
   const start=fork?V():bend(parent[p],a,-1),end=bend(next[i],b,1)
   const steps=clamp(Math.ceil(length/(root?.08:.155)),fork||root?3:2,10)
   let last=p
   for(let j=1;j<steps;j++){
     const t=j/steps
     const q=a.clone().lerp(b,t).addScaledVector(start,t*(1-t)**2).addScaledVector(end,-t*t*(1-t))
     const base=fork?Math.min(r[p],1.21*r[i]):r[p]
     const collar=fork?Math.exp(-(((length*t-r[p])/(.83*r[i]+.01))**2)):0
     const rad=(base+(r[i]-base)*t)*(1+.075*collar)
     pos.push(q.x,q.y,q.z)
     radius.push(rad)
     shade.push(.5-.13*collar)
     up.push(last)
     last=up.length-1
   }
   up[i]=last
 }
 return {n:up.length,parent:up,xyz:pos,r:radius,id:tree.id,shade,summer:stock}
}

// 末端の葉枝を、共通版と同じ小枝・同じ分岐率から生やす。端の長さと向きだけを調節。
// 隣株の幹に近い側では延長を抑え、真上の先端では横に開く。既存の枝や株は動かさない。
export function summerShoots(tree,t,seed){
 const tips=sprigs(tree,seed),rand=random(t.stock+1583)
 const nearby=[]
 for(const [id,[x,z]] of sites)if(id!==t.stock&&Math.hypot(t.x-x,t.z-z)<3.5)nearby.push([x-t.x,z-t.z])
 const size=clamp(.91+.054*(t.h-4),.92,1.21)
 const cells=new Map(),step=.44
 const cell=(x,y,z)=>Math.floor(x/step)+Math.floor(y/step)*64+Math.floor(z/step)*4096
 for(let j=0;j<tips.length;j+=8){
   const x=tips[j],y=tips[j+1],z=tips[j+2]
   let dx=tips[j+4]-x,dy=tips[j+5]-y,dz=tips[j+6]-z
   const radial=Math.max(.15,Math.hypot(x,z))
   dx+=.045*x/radial;dz+=.045*z/radial
   const len=Math.hypot(dx,dy,dz)
   let reach=size*(.79+.36*rand())
   for(const [u,v]of nearby){
     const gap=Math.hypot(x-u,z-v)
     const toward=((u-x)*dx+(v-z)*dz)/(gap*len+.001)
     if(toward>0&&gap<1){
       const pressure=toward*(1-gap)
       reach*=1-.58*pressure
       dx+=pressure*(x-u)*.33;dz+=pressure*(z-v)*.33
     }
   }
   const length=clamp(len*reach,.16,.49)
   const rise=Math.min(t.h-y-.057,dy*reach)
   const h=clamp(rise,-length*.89,length*.97),k=Math.sqrt(length*length-h*h)/Math.max(.00001,Math.hypot(dx,dz))
   tips[j+4]=x+dx*k;tips[j+5]=y+h;tips[j+6]=z+dz*k
   // 葉が多い場所にだけ柔らかい遮蔽を添える。樹冠の外縁と梢は明るい。
   const key=cell(x+dx*k*.6,y+h*.6,z+dz*k*.6)
   cells.set(key,(cells.get(key)||0)+1)
 }
 for(let j=0;j<tips.length;j+=8){
   const key=cell(tips[j]*.4+tips[j+4]*.6,tips[j+1]*.4+tips[j+5]*.6,tips[j+2]*.4+tips[j+6]*.6)
   const above=(cells.get(key+64)||0)+.5*(cells.get(key+128)||0)
   const cover=(cells.get(key)||0)+above+.26*((cells.get(key-1)||0)+(cells.get(key+1)||0)+(cells.get(key-4096)||0)+(cells.get(key+4096)||0))
   const open=1/(1+.115*cover)
   tips[j+3]=clamp(.036+.47*tips[j+3]+.21*tips[j+5]/t.h+.335*open,.2,.91)
 }
 return tips
}

// 枝の長さを1とする座標。葉身・葉柄の大きさだけメートルで持ち、短枝でも葉が痩せないようにする。
// 幹に付く軸と二次枝の折れ線を先に決め、その線上から葉柄を伸ばす。全距離で同じ乱数列。
export function summerShape(fine){
 const position=[],limb=[],facing=[],seed=[],index=[],rand=random(2323)
 function put(p,offset,n,kind,tone,along,across){
   position.push(p.x,p.y,p.z)
   limb.push(offset.x,offset.y,offset.z)
   facing.push(n.x,n.y,n.z,0)
   seed.push(kind,tone,along,across)
   return position.length/3-1
 }
 function leaf(p,axis,u,v,angle,progress){
   const side=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle))
   const out=side.clone().multiplyScalar(1.03-progress*.36).addScaledVector(axis,.37+.27*rand()+.53*progress).normalize()
   const width=axis.clone().cross(side).normalize().applyAxisAngle(out,(rand()-.5)*1.34)
   const normal=out.clone().cross(width)
   const length=(.093+.038*rand())*(1-.17*progress*progress)
   const half=length*(.208+.088*rand()),stalk=length*(.079+.096*rand())
   const tone=.72*rand()+.28*progress
   const cup=length*(.044+.078*rand()),droop=length*(.085+.125*rand())
   const roll=length*(rand()-.5)*.16
   // 葉柄は軸の内側から葉身の付け根まで。主脈と側脈を同じ向きに通す。
   const base=out.clone().multiplyScalar(stalk)
   const color=(fine?2.85:3.85)+.22*rand()
   function blade(t,s){
     const offset=base.clone().addScaledVector(out,length*t).addScaledVector(width,s*half)
       .addScaledVector(normal,(fine?cup*Math.abs(s):0)-droop*Math.max(0,t)**2+roll*s*t)
     const n=normal.clone().addScaledVector(out,2*droop*t/length).addScaledVector(width,-s*cup/half-roll*t/half).normalize()
     return put(p,offset,n,color,tone,t,s)
   }
   if(fine){
     const foot=put(p,V(),normal,1.75,tone,0,0)
     put(p,base.clone().addScaledVector(width,.0016),normal,1.75,tone,.5,0)
     put(p,base.clone().addScaledVector(width,-.0016),normal,1.75,tone,1,0)
     index.push(foot,foot+1,foot+2)
     const first=blade(0,0)
     blade(.29,-.88);blade(.59,-1);blade(.8,-.64)
     blade(1,0)
     blade(.8,.61);blade(.59,.98);blade(.29,.91)
     const mid=blade(.48,0)
     for(let i=0;i<8;i++)index.push(first+i,first+(i+1)%8,mid)
   }else{
     // 一枚ごとの葉柄・先端・幅と法線の勾配を残す。輪郭は本描画と影で同じ二次曲線。
     const first=blade(-stalk/length,-1)
     blade(-stalk/length,1);blade(1,1);blade(1,-1)
     index.push(first,first+1,first+2,first,first+2,first+3)
   }
 }
 function stem(points,number,thick){
   const axis=points.at(-1).clone().sub(points[0]).normalize()
   const u=axis.clone().cross(V(0,1,0)).normalize(),v=axis.clone().cross(u)
   const turn=rand()*tau
   for(let k=0;k<points.length;k++){
     const radius=thick*(1-.78*k/(points.length-1))
     const start=position.length/3
     for(let i=0;i<3;i++){
       const angle=i*tau/3,n=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle))
       put(points[k],n.clone().multiplyScalar(radius),n,1.75,.5,i/3,0)
       if(k){
         const a=start+i,b=start+(i+1)%3
         index.push(a-3,b-3,a,b-3,b,a)
       }
     }
   }
   for(let k=0;k<number;k++){
     const t=(k+.66+.3*rand())/number,f=t*(points.length-1),i=Math.floor(f)
     const p=points[i].clone().lerp(points[i+1],f-i)
     leaf(p,axis,u,v,turn+k*2.399963+(rand()-.5)*.46,t)
   }
 }
 const a=V(.023,.014,.29),b=V(-.015,.027,.56)
 stem([V(),a,b,V(.01,.008,.81),V(0,0,1)],10,.0034)
 stem([a,V(.194,-.061,.449),V(.303,-.16,.67)],6,.0023)
 stem([b,V(-.14,.135,.725),V(-.262,.18,.89)],6,.002)
 const shape=new T.InstancedBufferGeometry()
 for(const [key,data,dim] of [['position',position,3],['limb',limb,3],['facing',facing,4],['seedData',seed,4]])
   shape.setAttribute(key,new T.Float32BufferAttribute(data,dim))
 shape.setIndex(index)
 shape.instanceCount=0
 // tree-view.js は、葉の長さ、風、枝先の曲がりを含めて判定。
 shape.userData.bounds=(a,k,s,i)=>{
   const x=a[k+4]-a[k],y=a[k+5]-a[k+1],z=a[k+6]-a[k+2]
   s[i]=a[k]+x*.5;s[i+1]=a[k+1]+y*.5;s[i+2]=a[k+2]+z*.5
   s[i+3]=Math.hypot(x,y,z)*.66+.32
 }
 return shape
}
