// 円形の広場の入口の白いドーム（44-6、サステナドーム）の外殻。
// 粗い三角形を、測点に合わせた一つの滑らかな曲面に載せ替え、離れて見る形にもぼやけた写真を使わず、同じ白い膜とアーチの小口を付ける。
// 縁（入口、天窓、西の切断面、裾）は会場データの点をそのまま通す。曲面の元は hall-l07-kit.js の実測の断面（楕円、最大残差0.21m）を滑らかな式に直した値。
import * as T from './lib/three.module.min.js'
import {inset,entranceArc,domeSurface} from './dome-shell.js'
const {hypot,cos,sin,PI,max,min,ceil,abs}=Math
const cx=-719.93,cz=-304.25,dc=cos(24*PI/180),ds=sin(24*PI/180),long=1.26
const height=r=>5.42*max(0,1-(max(0,r)/9.2)**2.285)**.8604
function radius(x,z){const a=x-cx,b=z-cz;return hypot(dc*a+ds*b,(dc*b-ds*a)/long)}
// 断面の式と会場データの差を、平面の4次式でならした分。測点との差は平均0.06m、入口の縁で0.04m。
const bend=[-.1062,-.6524,.9188,.8936,-.9822,.5947,-.859,-.8361,1.2695,1.2101,.4373,-1.253,-.6548,.5411,-1.4668]
function skin(x,z){
 const a=x-cx,b=z-cz,u=(dc*a+ds*b)/9.2,v=(dc*b-ds*a)/9.2/long;let y=height(min(9.04,9.2*hypot(u,v))),n=0
 for(let i=0;i<5;i++)for(let j=0;j<5-i;j++)y+=bend[n++]*u**i*v**j
 return y
}
function slope(x,z){
 const e=.03,a=(skin(x-e,z)-skin(x+e,z))/2/e,b=(skin(x,z-e)-skin(x,z+e))/2/e,l=hypot(a,1,b)
 return [a/l,1/l,b/l]
}
const id=p=>p.map(v=>Math.round(v*400)).join()
// 三角形を平面の上で細分し、高さを曲面へ載せる。1枚だけが使う辺（地面、開口、天窓の縁）は元の点を通し、そこから曲面へなだらかに戻す。
function rounded(list,put,N=5){
 const used=new Map(),edge=(a,b)=>[id(a),id(b)].sort().join('|'),rim=[]
 for(const t of list)for(let i=0;i<3;i++){const k=edge(t[i],t[(i+1)%3]);used.set(k,(used.get(k)||0)+1)}
 for(const t of list)for(let i=0;i<3;i++){
  const a=t[i],b=t[(i+1)%3];if(used.get(edge(a,b))>1)continue
  const n=max(1,ceil(hypot(a[0]-b[0],a[2]-b[2])/.25))
  for(let k=0;k<n;k++){const q=a.map((v,j)=>v+(b[j]-v)*k/n);rim.push([q[0],q[2],q[1]-skin(q[0],q[2])])}
 }
 const lift=p=>{
  let sum=0,all=0,d0=1e9
  for(const [x,z,e]of rim){const d=(x-p[0])**2+(z-p[2])**2,w=1/(d+1e-5)**2;sum+=w*e;all+=w;d0=min(d0,d)}
  return [p[0],skin(p[0],p[2])+(all?sum/all*Math.exp(-d0/.5):0),p[2]]
 }
 for(const t of list){
  const at=(i,j)=>lift(t[0].map((v,k)=>v+(t[1][k]-v)*i/N+(t[2][k]-v)*j/N))
  for(let i=0;i<N;i++)for(let j=0;i+j<N;j++){
   put(at(i,j),at(i+1,j),at(i,j+1))
   if(i+j<N-1)put(at(i+1,j),at(i+1,j+1),at(i,j+1))
  }
 }
}
// 東のアーチの座標。x は外から見て右、z は外向き。
const toWorld=([x,y,z])=>[-710.8302+z,y,-306.0856-x],toLocal=([x,y,z])=>[-306.0856-z,y,x+710.8302]
const white=[.945,.937,.922]
function store(count){
 const P=[],N=[],C=[],U=[]
 return {P,N,C,U,add(p,n,c,u=0){P.push(...p);N.push(...n);C.push(...c);U.push(u,0)},
  done(venue){
   const g=new T.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   set('position',P,3);set('normal',N,3);set('color',C,3);set('uv',U,2)
   g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1));g.computeBoundingSphere();return g
  }}
}
function flat(out,color){return (a,b,c)=>{const n=new T.Triangle(...[a,b,c].map(q=>new T.Vector3(...q))).getNormal(new T.Vector3()).toArray();for(const q of [a,b,c])out.add(q,n,color)}}
// 近くの形: 既に作られている白い躯体の、膜の部分だけを細かくする。
function nearShell(mesh){
 const g=mesh.geometry,a=g.attributes,p=a.position,list=[],out=store()
 for(let i=0;i<p.count;i+=3){
  const v=[0,1,2].map(k=>[p.getX(i+k),p.getY(i+k),p.getZ(i+k)])
  if([0,1,2].every(k=>a.uv.getX(i+k)===1)){list.push(v.map(toWorld));continue}
  for(let k=0;k<3;k++)out.add(v[k],[a.normal.getX(i+k),a.normal.getY(i+k),a.normal.getZ(i+k)],[a.color.getX(i+k),a.color.getY(i+k),a.color.getZ(i+k)],a.uv.getX(i+k))
 }
 if(!list.length)return
 const k=p.count?[0,1,2].map(j=>a.color.array[j]):white
 // 膜の三角形が先頭に来る決まり（domeSurface）は、印が uv に残るので並びに依らない。
 rounded(list,(...t)=>{for(const q of t){const n=slope(q[0],q[2]);out.add(toLocal(q),[-n[2],n[1],n[0]],k,1)}})
 nosing(list,(q,n)=>out.add(toLocal(q),[-n[2],n[1],n[0]],k,1))
 mesh.geometry=out.done(a.venue.getX(0));g.dispose()
}
// 写真の面から、ドームに属する三角形を抜き出す。
function take(meshes){
 const skins=[],rest=[];let venue=0
 for(const m of meshes){
  const g=m.geometry,ix=g?.index,p=g?.attributes.position
  if(!ix||!p||!m.material.uniforms?.tex?.value||!g.attributes.venue)continue
  let hit=0
  for(let j=0;j<ix.count;j+=3){
   const q=[0,1,2].map(k=>ix.getX(j+k));if(q[0]===q[1]&&q[1]===q[2])continue
   const t=q.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])
   if(!t.every(([x,y,z])=>x>-731&&x<-710&&z>-317&&z<-291&&y<6.2))continue
   const n=new T.Triangle(...t.map(v=>new T.Vector3(...v))).getNormal(new T.Vector3()),c=t[0].map((_,k)=>(t[0][k]+t[1][k]+t[2][k])/3)
   venue=g.attributes.venue.getX(q[0]);ix.setX(j+1,q[0]);ix.setX(j+2,q[0]);hit++
   if(n.y>.1&&t.every(([x,y,z])=>abs(y-height(radius(x,z)))<.42))skins.push(t)
   else if(n.y>-.9)rest.push({t,n,c})
  }
  if(hit)ix.needsUpdate=true
 }
 return {skins,rest,venue}
}
const mouth=(p,low=.045)=>p[1]>low&&p[0]>-713.4&&abs(p[2]+306.0856)<3.6
// 膜の端を小口の前へ2cm回し込む。合わせ目のすき間に陰の点がにじむのを防ぐ。
function nosing(list,put){
 const n=new Map(),key=(a,b)=>[id(a),id(b)].sort().join('|')
 for(const t of list)for(let i=0;i<3;i++){const k=key(t[i],t[(i+1)%3]);n.set(k,(n.get(k)||0)+1)}
 for(const t of list)for(let i=0;i<3;i++){
  const a=t[i],b=t[(i+1)%3];if(n.get(key(a,b))>1||!mouth(a,-.05)||!mouth(b,-.05)||hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-4)continue
  const row=p=>[[0,.004],[.018,-.004],[.026,-.022],[.024,-.075]].map(([x,y])=>[p[0]+x,p[1]+y,p[2]]),A=row(a),B=row(b),N=[[.2,.98,0],[.6,.8,0],[.97,.24,0],[1,0,0]]
  for(let j=0;j<3;j++)for(const [q,m] of [[A[j],j],[B[j],j],[B[j+1],j+1],[A[j],j],[B[j+1],j+1],[A[j+1],j+1]])put(q,N[m])
 }
}
// 入口の縁にかかる辺は、アーチの小口と同じ曲線で割っておく。
function arched(list){
 const n=new Map(),key=(a,b)=>[id(a),id(b)].sort().join('|')
 for(const t of list)for(let i=0;i<3;i++){const k=key(t[i],t[(i+1)%3]);n.set(k,(n.get(k)||0)+1)}
 return list.flatMap(t=>{
  const i=[0,1,2].find(i=>mouth(t[i])&&mouth(t[(i+1)%3])&&n.get(key(t[i],t[(i+1)%3]))===1);if(i===undefined)return [t]
  const a=toLocal(t[i]),b=toLocal(t[(i+1)%3]),c=t[(i+2)%3],m=max(1,ceil(abs(a[0]-b[0])/.26)),p=k=>k===0?t[i]:k===m?t[(i+1)%3]:toWorld(entranceArc(a,b,k/m))
  return Array.from({length:m},(_,k)=>[p(k),p(k+1),c])
 })
}
export function whiteDome(meshes,light,scene){
 const near=meshes.find(m=>m.name==='一般施設052'),{skins,rest,venue}=take(meshes)
 if(near)nearShell(near)
 if(!skins.length&&!rest.length)return
 // 近くの形には膜が一枚そろっている。写真の面から移した膜を重ねると、折れ目と黒い点が出る。
 const out=store();if(!near){const parts=arched(skins);rounded(parts,(...t)=>{for(const q of t)out.add(q,slope(q[0],q[2]),white,1)});nosing(parts,(q,n)=>out.add(q,n,white,1))}
 const shell=out.P.length/3,arch=new Map()
 for(const {t,c} of rest){
  const mouth=c[0]>-712.6&&c[2]>-309.6&&c[2]<-302.5
  if(mouth&&!near){for(const q of t)if(q[1]>.045)arch.set(id(q),toLocal(q));continue}
  if(mouth)continue
  // 天窓の箱は灰色の金物、西の切断面は白い壁。
  flat(out,c[1]>2.2&&hypot(c[0]+725.4,c[2]+306)<2?[.60,.61,.62]:[.86,.86,.85])(...t)
 }
 if(arch.size>3){
  const pts=[...arr(arch)],lip=x=>[x,max(.02,2.526-.242*x*x),.07-.104*(10.56-x*x)],q=flat(out,white),grey=flat(out,[.855,.835,.79]),back=flat(out,[.93,.93,.92]),dark=flat(out,[.06,.06,.062])
  const quad=(f,a,b,c,d)=>{f(toWorld(a),toWorld(b),toWorld(c));f(toWorld(a),toWorld(c),toWorld(d))}
  let u,v,r;const x0=pts[0][0],x1=pts.at(-1)[0]
  for(let i=1;i<pts.length;i++){
   const n=max(1,ceil((pts[i][0]-pts[i-1][0])/.26))
   for(let k=i>1?1:0;k<=n;k++){
    const a=entranceArc(pts[i-1],pts[i],k/n),x=-3.22+6.44*(a[0]-x0)/(x1-x0),b=lip(x),c=[x,b[1]+.5,inset(x)]
    if(u){quad(q,u,a,b,v);quad(grey,v,b,c,r);quad(min(x,v[0])<-2.56?dark:back,[v[0],0,r[2]],[x,0,c[2]],c,r)}
    u=a;v=b;r=c
   }
  }
 }
 const g=out.done(venue),material=light.material(0,null,[1,1,1],true,true,44)
 if(material.fragmentShader)material.fragmentShader=material.fragmentShader
  .replace('if((kind==9||kind==10||kind==11||kind==12||kind==13||kind==14)&&abs(dot(toolNormal,n))>.62)','if(abs(dot(toolNormal,n))>.62)')
  .replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 domeSurface(g,material,{shell})
 material.side=T.DoubleSide
 const m=new T.Mesh(g,material);m.name='サステナドームの外殻';meshes.push(m);if(scene)scene.add(m)
}
const arr=a=>[...a.values()].sort((p,q)=>p[0]-q[0])
