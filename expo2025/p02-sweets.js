// 月化粧とうなぎパイの天幕（公式地図70）。マレーシア館とコモンズAの間、2025年6月の姿。
// 離れた所からは軽い形だけを置き、近づいてから車・客席・物販・印刷面を読む。歩ける範囲は p02-sweets-plan.js。
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {buildVenueNormals} from './normal-fast.js'
import {SITE,middle} from './p02-sweets-plan.js'
import {shell,blocks} from './p02-sweets-tent.js'
const version='aa22ec3413',files=['kit','print','tent','cars','bus','hall']

// 遠くから見える形。会場共通の塗りを使うので、専用の塗りの準備を待たない
function plain(mobile){
 const p=[],c=[],ix=[],[X,Z,dx,dz]=SITE;let ox=0,od=0,ca=1,sa=0
 function quad(...q){
  const t=q[4],n=p.length/3
  for(let i=0;i<4;i++){const a=ox+q[i][0]*ca-q[i][2]*sa,b=od+q[i][0]*sa+q[i][2]*ca;p.push(X+dx*a+dz*b,q[i][1],Z+dz*a-dx*b);c.push((t>>16)/255,(t>>8&255)/255,(t&255)/255)}
  ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 function box(l,r,b,h,f,k,t,kind,skip=''){
  if(!skip.includes('f'))quad([l,b,f],[r,b,f],[r,h,f],[l,h,f],t)
  if(!skip.includes('k'))quad([r,b,k],[l,b,k],[l,h,k],[r,h,k],t)
  if(!skip.includes('l'))quad([l,b,k],[l,b,f],[l,h,f],[l,h,k],t)
  if(!skip.includes('r'))quad([r,b,f],[r,b,k],[r,h,k],[r,h,f],t)
  if(!skip.includes('t'))quad([l,h,f],[r,h,f],[r,h,k],[l,h,k],t)
  if(!skip.includes('b'))quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],t)
 }
 function within(x,d,rot,draw){const old=[ox,od,ca,sa],u=Math.cos(rot),v=Math.sin(rot);ox=old[0]+x*old[2]-d*old[3];od=old[1]+x*old[3]+d*old[2];ca=old[2]*u-old[3]*v;sa=old[3]*u+old[2]*v;draw();[ox,od,ca,sa]=old}
 const ring=(x,d,a,b,n,y0,r0,z0,y1,r1,z1,t)=>{for(let i=0;i<n;i++){const u=Math.PI*2*i/n,v=Math.PI*2*(i+1)/n,at=(w,y,r,z)=>[x+r*Math.cos(w),y,d+z*Math.sin(w)];quad(at(u,y0,r0,z0),at(v,y0,r0,z0),at(v,y1,r1,z1),at(u,y1,r1,z1),t)}}
 function post(x,d,b,h,r,t,kind,r2=r,n=8){n=8;ring(x,d,0,0,n,b,r,r,h,r2,r2,t);ring(x,d,0,0,n,h,r2,r2,h,.001,.001,t)}
 function ball(x,y,d,r,t,kind,ry=r,n=10,rz=r,from=-1,to=1){const A=Math.asin(from),B=Math.asin(to),m=5;for(let j=0;j<m;j++){const u=A+(B-A)*j/m,v=A+(B-A)*(j+1)/m;ring(x,d,0,0,10,y+ry*Math.sin(u),r*Math.cos(u)+.0005,rz*Math.cos(u)+.0005,y+ry*Math.sin(v),r*Math.cos(v)+.0005,rz*Math.cos(v)+.0005,t)}}
 function mesh(light,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix)
  buildVenueNormals(g);g.computeBoundingSphere()
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name=name;return m
 }
 return {quad,box,within,post,ball,mesh,mobile}
}

// 近づいたときの中身。順に組んで、描画面ごとの網にまとめる
export function sweetsParts(m,light,mobile){
 const page=m.print.printPage(T,mobile,m.sheet.PRINTS),k=m.kit.sweetsKit(T,mobile,SITE,page.cells)
 m.tent.shell(k);m.tent.frame(k)
 m.cars.moonTruck(k);m.cars.moonDeck(k);m.cars.chestnutCars(k)
 m.bus.eelBus(k);m.bus.eelSteps(k)
 m.hall.seats(k);m.hall.front(k);m.hall.dome(k);m.hall.gacha(k)
 const parts=m.kit.sweetsMeshes(T,{light,air,shade,vert,varying},SITE,k,page.texture)
 return {parts,page}
}

export function sweets(scene,light,mobile,renderer){
 const reach=mobile?[38,48]:[60,74],a=plain(mobile),far=new T.Group()
 shell(a);blocks(a);far.add(a.mesh(light,'月化粧とうなぎパイ 遠景'));far.name='月化粧とうなぎパイ 遠景';scene.add(far)
 let made=null,busy=false,near=false,retry=0,loads=0,failed=0
 function leave(){
  renderer?.releaseDetails?.(made.parts)
  for(const m of made.parts){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  made.page.texture.dispose();const c=made.page.texture.image;if(c)c.width=c.height=1
  made=null;far.visible=true;light.refresh?.()
 }
 async function enter(){
  busy=true
  try{
   const got=await Promise.all(files.map(f=>import(new URL('./p02-sweets-'+f+'.js?v='+version,import.meta.url).href)))
   if(!near)return
   const [kit,sheet,tent,cars,bus,hall]=got
   made=sweetsParts({kit,print:kit,sheet,tent,cars,bus,hall},light,mobile)
   scene.add(...made.parts);far.visible=false;loads++;light.refresh?.()
  }catch(error){
   // 遠景の形は残るので、歩ける範囲と見える物の位置は変わらない
   console.warn('月化粧とうなぎパイの内装を読み込めませんでした',error);failed++
   if(made)leave()
   retry=performance.now()+8000
  }finally{busy=false}
 }
 return {
  update(pos){
   const d=(pos.x-middle[0])**2+(pos.z-middle[1])**2+pos.y**2
   near=d<(made||busy?reach[1]:reach[0])**2
   if(made){if(!near)leave()}
   else if(near&&!busy&&performance.now()>retry)return enter()
  },
  state:()=>({open:!!made,busy,near,loads,failed,parts:made?.parts||[],far}),
  dispose(){near=false;if(made)leave();far.removeFromParent();for(const m of far.children){m.geometry.dispose();m.material.dispose()}}
 }
}
