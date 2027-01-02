// 会期中の会場内コンビニ3社4店。協会の営業参加店舗資料集17・19・21頁、公式VR、実写で位置を照合。
// ここには近づく前に必要な位置・壁の開閉・通れる範囲だけを置く。什器と印刷面は近づいてから読む。
// 店ごとの座標は、店先から見て右が x、ガラス面から室内へ d、どちらもm。
import * as T from './lib/three.module.min.js'
import {site as urban,urbanWay} from './b84-urban-plan.js?v=u1'
import {air,shade,vert,varying} from './light.js'
import {dining} from './b84-dining-plan.js?v=230a'
const version='171a',revised={'b84-urban.js':'c8debf5513','convenience-seven.js':'9eee3a0ed2','convenience-family.js':'c2c3eee246','convenience-lawson.js':'23efc49876'}
const stores={
 // セブン‐イレブン 西ゲート店（J-101）
 W:{key:'44',file:'convenience-seven.js',at:[-639.789285,-227.059773,-.83168084,-.55525398],size:[20.81,12],
  cuts:[
   // 第168回から、壁のガラス面は5.5cm奥にあり、その手前に疑似的な店内を映す面が重なる。両方を間口の分だけ外す。
   {name:'一般施設207',flat:[0,20.81,-.03,3.327],at:.055},
   {name:'一般施設207 店内の見える硝子',flat:[0,20.81,-.03,3.327],at:.012},
   {name:'一般施設207',solid:[-.012,20.822,-.01,3.34,-.012,.2]}
  ],doors:[[3.095,2.05],[17.42,2.26]]},
 // セブン‐イレブン ウォータープラザ店（L-102）
 P:{key:'84',file:'convenience-seven.js',at:[-237.748230,115.772583,-.37685777,-.92627114],size:[16.7,14.5],sideCuts:true,
  cuts:[{label:'3-84-0',flat:[0,22.47,-.027,3.03]},{label:'3-84-0',flat:[0,22.47,4.22,7.2]}],doors:[[4.045,1.83],[10.905,1.83]]},
 // 同じ棟の右側面、西の URBAN RESEARCH（S74・L-101）。locate() は先に当たった店だけを見るため、必ず P より後ろに置く。
 U:urban,
 // ファミリーマート 大阪・関西万博店（M-103）。原点は店の左端の方立。
 F:{key:'61',file:'convenience-family.js',at:[174.530133,225.710614,-.55907472,-.82911727],size:[12.02,12.7],
  cuts:[
   {label:'3-61-0',flat:[0,12.02,-.027,3.04]},
   {label:'3-61-0',solid:[-.08,12.02,-.05,3.06,.05,.17]}
  ],doors:[[6.38,2]]},
 // ローソン 大阪・関西万博店とローソンカフェ（東ゲート側A棟）。正面の右3枚と右側面の連窓はカフェ。
 // 扉は正面がローソン1.88m・カフェ7.17m、側面が奥行11.92m。公式VR East-063から逆算した。
 L:{key:'46',file:'convenience-lawson.js',at:[573.636647,-72.342706,-.6340814,.7732663],size:[9.606,15.55],zone:[-8.2,12.2,-3.6,18.1],edge:[-7.6,9.72,6.3,13.4],
  cuts:[{name:'一般施設215',solid:[-.012,9.9,.02,3.2,-.012,1.06]},{name:'一般施設215',solid:[9.7,9.9,.02,3.2,-13.4,-.02]}],doors:[[1.88,1.72],[7.17,1.65],[11.92,1.65,9.76]]}
}
for(const [id,s] of Object.entries(stores)){
 s.id=id
 const [x,z,a,b]=s.at,w=s.size[0]/2
 s.local=(X,Z)=>[a*(X-x)+b*(Z-z),b*(X-x)-a*(Z-z)]
 s.world=(u,d)=>[x+a*u+b*d,z+b*u-a*d]
 s.middle=s.world(w,3)
}

// ---- 歩ける範囲 -------------------------------------------------------------
// room: 客が入れる床の外形（多角形）。stop: 什器の外形 [x0,x1,d0,d1]。身幅.19mを両方に加える。
const body=.19
const plan={
 W:{room:[[0,.12],[20.75,.12],[20.75,2.55],[19.05,2.55],[19.05,9.5],[6.5,9.5],[6.5,3.42],[2.88,3.42],[2.88,2.06],[0,2.06]],
  stop:[[10.17,10.73,3.72,4.24],[10.17,10.73,4.94,5.46],[10.17,10.73,6.16,6.7],[11.5,16.95,6.58,7.5],[11.98,17.02,4.56,5.36],
   [11.9,17.34,2.28,3.6],[14.5,14.86,9.1,9.5],[10.1,10.6,7.05,7.55],[18.72,20.12,.12,.72]],
  posts:[[1.35,-1.05],[1.66,-1.05],[15.35,-1.02],[15.72,-1.02],[7.45,3.2],[7.45,4.75],[7.45,6.3]],
  belts:[[7.45,3.2,7.45,6.3]]},
 P:{room:[[0,.12],[13.78,.12],[16.45,.32],[16.45,1.6],[14.62,1.6],[14.62,11.1],[14.1,11.1],[13.4,12.3],[8.95,12.3],[8.95,6.5],[4.4,2.18],[1.86,2.18],[1.05,1.32]],
  stop:[[8.44,13.24,2.7,3.68],[10.42,13.18,5.02,6.0],[10.84,13.1,6.86,7.52],[10.84,13.1,9.0,9.68],[8.36,8.92,5.5,5.95],
   [10.44,11.83,10.46,11.0]],
  posts:[[-.2,-1.55],[1.3,-1.55],[2.7,-1.55],[4.1,-1.55],[5.5,-1.55],[7,-1.55],[9.1,-1.35],[9.1,-.62]],
  belts:[[-.2,-1.55,7,-1.55],[9.1,-1.35,9.1,-.62]]},
 U:{way:urbanWay},
 F:{room:[[0,.12],[8.36,.12],[8.36,.9],[11.95,.9],[11.95,1.62],[10.04,1.62],[10.04,9.4],[10.05,10.3],[9.05,10.3],[8.75,9.5],[.84,9.5],[.84,.9],[0,.9]],
  stop:[[0,.84,.1,.95],[1.1,1.88,.32,.68],[2.0,2.78,.32,.68],[3.1,3.46,.38,.64],[2.28,7.0,2.4,3.52],[7.05,7.6,2.4,3.5],[2.28,7.0,4.86,5.96],[3.16,6.84,6.88,7.92]],
  posts:[[9.05,3.3],[9.05,5.1],[9.05,6.9],[9.05,8.5],[.6,-.95],[1.75,-.95],[2.9,-.95],[4.05,-.95],[4.05,-2.1],[6.38,-1.3]],
  belts:[[9.05,3.3,9.05,8.5],[.6,-.95,4.05,-.95],[4.05,-.95,4.05,-2.1]]},
 // room=ローソンの売場、more=カフェの客席。会計の裏・厨房・裏方は入れない。
 L:{block:[-7.64,9.76,18.03],room:[[-.35,.12],[3.86,.12],[3.86,1.33],[4.32,1.33],[4.32,2.6],[3.34,2.6],[3.34,12.16],[-7.45,12.16],[-7.45,2.0],[-.35,2.0]],
  more:[[5.42,.12],[9.22,.12],[9.22,11],[9.5,11.1],[9.5,12.98],[5.42,12.98],[5.42,9.99],[6.6,9.92],[6.6,2.68],[5.42,2.61]],
  stop:[[3.7,4.35,1.28,2.64],[-7.5,-6.55,4.66,10.64],[-4.46,-3.49,4.33,9.92],[-2.16,-1.2,4.17,9.03],[.16,1.27,4.46,5.08],[.26,1.06,5.27,9.9],[1.02,1.58,2.2,2.66],[2.74,3.3,1.5,1.96],
   [7.6,8.27,1.72,5.94],[7.6,8.27,6.82,10.98],[5.42,9.5,12.65,12.98],[8.97,9.5,1.42,3.4],[8.97,9.5,3.8,5.78],[8.97,9.5,6.18,8.06],[8.97,9.5,8.45,10.4],[5.42,6.2,.2,.85],[8.9,9.5,3.4,3.8]],
  posts:[[-5.04,-1.15],[-3.73,-1.15],[-2.42,-1.15],[-1.11,-1.15],[.2,-1.15],[-4.63,-2.3],[-3.27,-2.3],[-1.91,-2.3],[-.55,-2.3],[.8,-2.3],[3.72,-1.2],[4.7,-1.2],[5.62,-1.45]],
  belts:[[-5.04,-1.15,.2,-1.15],[-4.63,-2.3,.8,-2.3],[3.72,-1.2,4.7,-1.2],[4.7,-1.2,5.62,-1.45]]}
}
export const conveniencePlan=plan
function inside(list,x,d){
 let hit=false
 for(let i=0,j=list.length-1;i<list.length;j=i++){
  const [a,b]=list[i],[c,e]=list[j]
  if((b>d)!==(e>d)&&x<(c-a)*(d-b)/(e-b)+a)hit=!hit
 }
 return hit
}
function margin(list,x,d){
 let r=9
 for(let i=0;i<list.length;i++){
  const [a,b]=list[i],[c,e]=list[(i+1)%list.length],u=c-a,v=e-b
  const t=Math.min(1,Math.max(0,((x-a)*u+(d-b)*v)/(u*u+v*v)))
  r=Math.min(r,Math.hypot(x-a-t*u,d-b-t*v))
 }
 return r
}
// 仕切り柱と、柱の間に張った帯
function barred(p,x,d,r){
 return p.posts.some(([a,b])=>(x-a)**2+(d-b)**2<r)||!!p.belts?.some(([a,b,c,e])=>{
  const u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(d-b)*v)/(u*u+v*v)))
  return (x-a-t*u)**2+(d-b-t*v)**2<.036
 })
}
// 棟の角にある店。売場と客席の2室を、正面2か所と側面1か所の扉でつなぐ。
function corner(s,p,x,d){
 const [l,r,deep]=p.block
 // 105-3。店外の触知図へ向かう点字は、列の左側を通り壁の手前で止まる。
 if(s.id==='L'&&x>=-6.04&&x<=-5.29&&d<=-.39&&d>=-3.1)return !barred(p,x,d,.055)
 for(const [c,w,side] of s.doors){
  const across=side?Math.abs(d-c):Math.abs(x-c),depth=side?side-x:d
  if(across<w/2-body-.02&&depth> -1.12&&depth<.62)return !barred(p,x,d,.055)
 }
 if(x>l-.3&&x<r+.3&&d> -.3&&d<deep){
  const inner=inside(p.room,x,d)?p.room:inside(p.more,x,d)?p.more:0
  if(!inner||margin(inner,x,d)<body)return false
  for(const [a,b,c,e] of p.stop)if(x>a-body&&x<b+body&&d>c-body&&d<e+body)return false
  return true
 }
 return barred(p,x,d,.055)?false:undefined
}
function way(s,x,d){
 const p=plan[s.id],[w,deep]=s.size,left=p.left??-.1
 if(p.way)return p.way(x,d)
 if(p.block)return corner(s,p,x,d)
 const gate=s.doors.some(([c,l])=>Math.abs(x-c)<l/2-body-.02)
 // 開口の前後だけ40cm格子と店内をつなぐ。それ以外の店先は従来の判定に返す。
 if(d<=.34){
  if(d> -1.12&&gate)return !barred(p,x,d,.055)
  if(d> -.3&&x> -.1&&x<w+.1)return false
  return barred(p,x,d,.055)?false:undefined
 }
 if(!inside(p.room,x,d)){
  // 裏方・厨房・壁の中。間口の範囲だけを閉じ、隣の区画は変えない。
  return x>left&&x<w+.1&&d<deep?false:undefined
 }
 if(!gate&&margin(p.room,x,d)<body||gate&&d>.6&&margin(p.room,x,d)<body)return false
 for(const [a,b,c,e] of p.stop)if(x>a-body&&x<b+body&&d>c-body&&d<e+body)return false
 return !barred(p,x,d,.07)
}
// 組み立てに失敗した店。外壁が残っているので、歩行も既存の判定へ返す。
// late の店は開いた戸を店内と一緒に立てる。読む前と離れた後は閉じた戸の壁なので、通行も既存の判定へ返す。
const shut=new Set(Object.values(stores).filter(s=>s.late).map(s=>s.id))
function locate(x,z){
 for(const id in stores){
  if(shut.has(id))continue
  const s=stores[id],dx=x-s.middle[0],dz=z-s.middle[1]
  if(dx*dx+dz*dz<520){
   const [u,d]=s.local(x,z)
   const [l,r,f,k]=s.zone||[-8.2,s.size[0]+.6,-3,s.size[1]+.1]
   if(u>l&&u<r&&d>f&&d<k)return [s,u,d]
  }
 }
}
export function convenienceWay(x,z){
 const hit=locate(x,z)
 if(hit)return way(...hit)
}
// 棟84の共用階段と2階。目の高さで階を分ける。undefined=関与しない、false=通れない、数値=床の高さ（m）。
export function convenienceUpstairs(x,z,eye){
 if(!shut.has('P'))return dining(x,z,eye)
}
const step=.03
export function convenienceHeight(x,z){
 const hit=locate(x,z)
 if(!hit||way(...hit)!==true)return
 const [s,u,v]=hit,side=plan[s.id].block?.[1],d=side?Math.min(v>0?9:v,side-u):v
 if(d> -.62)return step*Math.min(1,(d+.62)/.5)
}

// ---- 既存の正面を外す・戻す ---------------------------------------------------
// 面のうち間口に入る部分だけを切り取り、残りは元の位置・UV・材質のまま別の面として残す。
function clip(poly,axis,at,side){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],m=(a[axis]-at)*side,n=(b[axis]-at)*side
  if(m>=0)out.push(a)
  if(m>=0!==n>=0)out.push(a.map((v,k)=>v+(b[k]-v)*m/(m-n)))
 }
 return out
}
function area(poly){
 let s=0
 for(let i=2;i<poly.length;i++)s+=Math.abs((poly[i-1][0]-poly[0][0])*(poly[i][1]-poly[0][1])-(poly[i][0]-poly[0][0])*(poly[i-1][1]-poly[0][1]))/2
 return s
}
// 側面・背面の壁。wall=[x,d,向き] の枠で、壁沿い・高さ・壁からの出へ直す。
function along([x,z,turn],u,d,y){const a=Math.cos(turn),b=Math.sin(turn);return [(u-x)*a+(d-z)*b,y,(d-z)*a-(u-x)*b]}
export function openFront(s,meshes){
 const undo=[],patches=[]
 for(const c of s.cuts){
  let mesh=meshes.find(m=>c.label?m.userData.label===c.label:m.name===c.name)
  if(!mesh)for(const m of meshes)if(mesh=m.children.find(o=>o.name===c.name))break
  const g=mesh?.geometry
  const pos=g?.attributes.position
  if(!pos?.array||g.index&&!g.index.array){for(const f of undo)f();return}
  const ix=g.index,total=ix?ix.count:pos.count,id=i=>ix?ix.getX(i):i
  const names=Object.keys(g.attributes),extra=[]
  let removed=0
  // 一般施設の壁は棟ごとの局所座標で置かれているため、必ず会場座標へ直して比べる。
  mesh.updateWorldMatrix(true,false)
  const at=new T.Vector3(),point=i=>{at.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);const [u,d]=s.local(at.x,at.z);return c.wall?along(c.wall,u,d,at.y):[u,at.y,d]}
  for(let j=0;j<total;j+=3){
   const ids=[id(j),id(j+1),id(j+2)]
   if(ids[0]===ids[1]&&ids[1]===ids[2])continue
   const t=ids.map(point)
   let pieces
   if(c.flat){
    const [l,r,b,h]=c.flat
    if(!t.every(q=>Math.abs(q[2]-(c.at||0))<.017))continue
    if(Math.max(t[0][0],t[1][0],t[2][0])<=l||Math.min(t[0][0],t[1][0],t[2][0])>=r||Math.max(t[0][1],t[1][1],t[2][1])<=b||Math.min(t[0][1],t[1][1],t[2][1])>=h)continue
    // 後半3つは元の三角形での重み。UVと色を同じ比率で補間する。
    let core=t.map((q,k)=>[q[0],q[1],k===0?1:0,k===1?1:0,k===2?1:0])
    if(area(core)<1e-6)continue
    pieces=[]
    for(const [axis,at,side] of [[0,l,-1],[0,r,1],[1,b,-1],[1,h,1]]){
     const outer=clip(core,axis,at,side)
     if(outer.length>2&&area(outer)>1e-6)pieces.push(outer)
     core=clip(core,axis,at,-side)
     if(core.length<3)break
    }
    if(core.length<3||area(core)<1e-6)continue
   }else{
    const [l,r,b,h,near,far]=c.solid
    if(!t.every(q=>q[0]>=l&&q[0]<=r&&q[1]>=b&&q[1]<=h&&-q[2]>=near&&-q[2]<=far))continue
   }
   removed++
   if(ix){
    const old=ids.slice();undo.push(()=>{for(let k=0;k<3;k++)ix.setX(j+k,old[k]);ix.needsUpdate=true})
    ix.setX(j+1,ids[0]);ix.setX(j+2,ids[0]);ix.needsUpdate=true
   }else{
    const old=[1,2].map(k=>[pos.getX(j+k),pos.getY(j+k),pos.getZ(j+k)])
    undo.push(()=>{old.forEach((v,k)=>pos.setXYZ(j+k+1,...v));pos.needsUpdate=true})
    if(pieces?.length)extra.push([ids,pieces,names.map(n=>ids.map(i=>Array.from({length:g.attributes[n].itemSize},(_,k)=>g.attributes[n].getComponent(i,k))))])
    for(const k of [1,2])pos.setXYZ(j+k,pos.getX(j),pos.getY(j),pos.getZ(j))
    pos.needsUpdate=true
    continue
   }
   if(pieces?.length)extra.push([ids,pieces,names.map(n=>ids.map(i=>Array.from({length:g.attributes[n].itemSize},(_,k)=>g.attributes[n].getComponent(i,k))))])
  }
  if(!removed){for(const f of undo)f();return}
  if(!extra.length)continue
  const out=names.map(()=>[])
  for(const [,pieces,values] of extra)for(const poly of pieces)for(let i=2;i<poly.length;i++)for(const q of [poly[0],poly[i-1],poly[i]]){
   values.forEach((v,a)=>{
    const one=names[a]==='venue'||names[a]==='onShell'
    for(let k=0;k<v[0].length;k++)out[a].push(one?v[0][k]:v[0][k]*q[2]+v[1][k]*q[3]+v[2][k]*q[4])
   })
  }
  const rest=new T.BufferGeometry()
  names.forEach((n,a)=>{
   const src=g.attributes[n],attr=new T.BufferAttribute(new src.array.constructor(out[a].length),src.itemSize,src.normalized)
   for(let i=0;i<attr.count;i++)for(let k=0;k<src.itemSize;k++)attr.setComponent(i,k,out[a][i*src.itemSize+k])
   rest.setAttribute(n,attr)
  })
  const m=new T.Mesh(rest,mesh.material)
  m.name='店先まわりの既存外壁 '+s.id
  m.userData={group:mesh.userData.group,shared:true}
  const place=mesh.matrix.clone();if(!meshes.includes(mesh)&&mesh.parent)place.premultiply(mesh.parent.matrix)
  place.decompose(m.position,m.quaternion,m.scale)
  m.onBeforeRender=mesh.onBeforeRender
  patches.push(m)
 }
 return {patches,close(){for(const f of undo.reverse())f()}}
}

// ---- 近づいた店だけを組み立てる -----------------------------------------------
export function convenience(key,meshes,light,mobile,renderer){
 if(meshes.convenience)return
 // 1棟に複数の店があるときは店ごとに外壁を外し、組み立ては1店ずつ行う。外す面は重ならない。
 const own=Object.values(stores).filter(s=>s.key===key).map(s=>keep(s,meshes,light,mobile,renderer))
 if(!own.length)return
 meshes.convenience=pos=>{for(const f of own)f(pos,own.some(o=>o!==f&&o.busy()))}
 meshes.convenience.state=()=>own[0].state()
 meshes.convenience.states=()=>own.map(f=>f.state())
}
function keep(s,meshes,light,mobile,renderer){
 if(s.late)shut.add(s.id)
 const reach=mobile?[40,50]:[64,78]
 let shop,front,parts=null,busy=false,retry=0,last=0
 function leave(){
  front.close()
  const own=parts.filter(m=>!m.userData.shared)
  renderer?.releaseDetails?.(own)
  for(const m of parts){
   const i=meshes.indexOf(m)
   if(i!==-1)meshes.splice(i,1)
   m.removeFromParent();m.geometry.dispose()
   if(!m.userData.shared)m.material.dispose()
  }
  shop=front=parts=null
  if(s.late)shut.add(s.id)
 }
 async function enter(base){
  busy=true
  try{
   const [kit,store]=await Promise.all(['convenience-kit.js',s.file].map(f=>import(new URL('./'+f+'?v='+(revised[f]||version),import.meta.url).href)))
   await store.ready?.()
   // 読込中に離れた区画へは取り付けない。元の外壁は開口の直前まで残す。
   if(!base.parent||!near)return
   const made=kit.storeKit(T,{light,mobile,air,shade,vert,varying},s,store)
   front=openFront(s,meshes)
   if(!front){for(const m of made.parts){m.geometry.dispose();m.material.dispose()}retry=Infinity;shut.add(s.id);return}
   shop=made;parts=[...front.patches,...made.parts]
   meshes.push(...parts)
   base.parent.add(...parts)
   shut.delete(s.id)
  }catch(error){
   console.warn('コンビニの店内を読み込めませんでした',s.id,error)
   retry=performance.now()+8000;shut.add(s.id)
  }finally{busy=false}
 }
 let near=false
 const run=(pos,wait)=>{
  const dist=(pos.x-s.middle[0])**2+(pos.z-s.middle[1])**2+pos.y**2
  near=dist<(parts||busy?reach[1]:reach[0])**2
  if(parts){
   if(!near)return leave()
   const now=performance.now()*.001
   shop.update(s.local(pos.x,pos.z),Math.min(.1,now-last));last=now
  }else if(near&&!busy&&!wait&&performance.now()>retry){
   const base=meshes.find(m=>m.userData.label===(s.cuts[0].label||'3-'+s.key+'-0'))
   if(base?.parent)enter(base)
  }
 }
 run.busy=()=>busy
 run.state=()=>({id:s.id,open:!!parts,busy,parts})
 return run
}
export const convenienceSites=stores
