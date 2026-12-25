// S04 カンボジア館。共通棟 b38 のうち二つの扉とその奥だけに内装を足し、隣館と外装の面には触れない。
import {T,kit,surface,printed,glazing,netting,heavens,grainField} from './hall-s04-build.js'
import {artwork} from './hall-s04-art.js'
import {rooms} from './hall-s04-rooms.js'
import {exhibits} from './hall-s04-exhibits.js'
import {shop} from './hall-s04-shop.js'
import {site,beds,stones,table,room,toHall,hallFloor} from './hall-s04-route.js'
const facade='庇と入口　S02'
function pose(m){
 m.position.set(site.x,0,site.z);m.rotation.y=Math.atan2(...site.n);m.updateMatrix()
 return m
}
// 外向きに開いた二組の戸。白灰の戸板、縦の小窓、押し棒を扉の凹みに収める。
function leaves(k,g){
 for(const [a0,a1] of [[26.48,28.98],[29.2,31.7]])for(const s of [-1,1]){
  const a=s<0?a0+.085:a1-.085,z=[.86,1.98],leaf=[.71,.72,.69],w=[1.12,1.27]
  const cut=(y0,y1,d0,d1)=>k.span(0,leaf,a-.022,y0,d0,a+.022,y1,d1)
  cut(.03,1.12,...z);cut(1.86,3.02,...z);cut(1.12,1.86,z[0],w[0]);cut(1.12,1.86,w[1],z[1])
  for(const d of w)k.span(0,[.2,.21,.22],a-.025,1.11,d-.008,a+.025,1.87,d+.008)
  g.face(0,[.4,.46,.47],[[a,1.12,w[0]],[a,1.12,w[1]],[a,1.86,w[1]],[a,1.86,w[0]]],[[0,.26],[0,.26],[0,.26],[0,.26]])
  k.span(20,[.7,.7,.7],a-s*.075-.012,1.0,.98,a-s*.075+.012,1.03,1.82);for(const d of [1.02,1.78])k.span(20,[.7,.7,.7],a-s*.07,1.003,d-.01,a,1.027,d+.01)
  for(const y of [.3,1.5,2.75])k.tube(20,[.6,.6,.6],[[a+s*.02,y-.05,1.99],[a+s*.02,y+.05,1.99]],.013,7)
 }
}
function stalks(){
 // 一株に葉と穂をまとめ、株ごとの向き、丈、色で繰り返しを崩す。
 const k=kit();let q=77;const r=()=>{q=(q*16807)%2147483647;return q/2147483647}
 for(let i=0;i<13;i++){
  const t=i*2.4+r(),l=.44+.2*r(),b=.18+.2*r(),w=.013+.006*r(),c=Math.cos(t),s=Math.sin(t),o=[.028*Math.cos(t*3),.028*Math.sin(t*3)]
  const p=[0,.4,.75,1].map(u=>[o[0]+c*b*u*u,l*(u-.42*u*u*u),o[1]+s*b*u*u]),e=p.map((v,j)=>[[v[0]-s*w*(1-j/3.05),v[1],v[2]+c*w*(1-j/3.05)],[v[0]+s*w*(1-j/3.05),v[1],v[2]-c*w*(1-j/3.05)]])
  for(let j=0;j<3;j++)k.face(0,j?[.71,.57,.15]:[.42,.46,.13],[e[j][0],e[j][1],e[j+1][1],e[j+1][0]])
 }
 for(let i=0;i<7;i++){
  const t=i*2.4+.7+r()*.6,c=Math.cos(t),s=Math.sin(t),l=.44+.13*r(),b=.13+.09*r()
  const at=u=>[c*b*(.25*u+u*u*.95),l*(Math.sin(u*1.93)/Math.sin(1.57)),s*b*(.25*u+u*u*.95)]
  for(let j=0;j<4;j++){const a=at(j/4*.62),d=at((j+1)/4*.62);k.face(0,[.68,.53,.16],[[a[0]-s*.002,a[1],a[2]+c*.002],[a[0]+s*.002,a[1],a[2]-c*.002],d])}
  // 垂れた穂。粒を左右交互に小さな菱で置く。
  for(let j=0;j<9;j++){const a=at(.6+j*.05),d=at(.665+j*.05),v=j%2?1:-1,e=.0165*(1-j*.05);k.face(0,[.9,.63+.06*r(),.2],[a,[(a[0]+d[0])/2-s*e*v,(a[1]+d[1])/2+.004,(a[2]+d[2])/2+c*e*v],d,[(a[0]+d[0])/2+s*e*.25*v,(a[1]+d[1])/2-.007,(a[2]+d[2])/2-c*e*.25*v]])}
 }
 return k.geometry()
}
function paddies(mobile){
 let q=4021;const r=()=>{q=(q*16807)%2147483647;return q/2147483647}
 const inside=(poly,a,d)=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [u,v]=poly[i],[m,n]=poly[j];if((v>d)!==(n>d)&&a<(m-u)*(d-v)/(n-v)+u)hit=!hit}return hit}
 const list=[],gap=mobile?.222:.168
 for(const bed of beds)for(let d=7.36;d<20.6;d+=gap)for(let a=27.54;a<33.5;a+=gap){
  const u=a+(r()-.5)*gap*.85,v=d+(r()-.5)*gap*.85
  if(!inside(bed,u,v)||[[-.05,0],[.05,0],[0,.05],[0,-.05]].some(([m,n])=>!inside(bed,u+m,v+n)))continue
  if(stones.some(([m,n])=>Math.max(Math.abs(u-m),Math.abs(v-n))<.2))continue
  // 白い台の下と、像の足元には植えない。
  if(u>table[0]-.02&&u<table[2]+.02&&v>table[1]-.02&&v<table[3]+.02)continue
  list.push([u,v,.88+.3*r(),r()*6.283,(mobile?1.3:1.08)*(.9+.24*r()),r()])
 }
 return list
}
export function installHall({meshes,light,renderer,mobile}){
 const clock={value:0},uniforms={hallClock:clock},own=[],held=[]
 const put=(geo,mat,name,range)=>{const m=pose(new T.Mesh(geo,mat));m.name='S04 '+name;m.userData.group=38;meshes.push(m);own.push([m,range]);return m}
 const k=kit(),p=kit(),g=kit(),net=kit(),fine=kit()
 rooms(k);leaves(k,g);exhibits(fine,p,g,net,mobile);shop(fine,p,g)
 const finish=()=>surface(light,uniforms),art=artwork(mobile,renderer)
 put(k.geometry(),finish(),'建築と寺院',70);put(fine.geometry(),finish(),'展示と物販',48)
 const prints=put(p.geometry(),printed(light,uniforms,art),'旗・影絵・画面・掲示',60)
 prints.material.addEventListener('dispose',()=>{const c=art.image;art.dispose();if(c?.getContext)c.width=c.height=1})
 put(net.geometry(),netting(light,uniforms),'投網',34).renderOrder=3
 put(g.geometry(),glazing(light,uniforms),'展示のガラス',44).renderOrder=4
 // 空は奥の壁から左右へ緩く回り込む。
 const s=kit(),path=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;path.push([26.1-1.55*Math.sin(t),25.62-1.6*(1-Math.cos(t))])}path.reverse();for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;path.push([34.4+1.52*Math.sin(t),25.62-2.1*(1-Math.cos(t))])}path.unshift([24.55,22.6]);path.push([35.92,21.95])
 let u=23.2;for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,d]=path[i],v=u+Math.hypot(c-a,d-b);s.face(0,[1,1,1],[[a,.02,b],[c,.02,d],[c,5.75,d],[a,5.75,b]],[[u,.02],[v,.02],[v,5.75],[u,5.75]]);u=v}
 put(s.geometry(),heavens(light,uniforms),'寺院の空',60)
 const list=paddies(mobile),field=pose(new T.InstancedMesh(stalks(),grainField(light,uniforms),list.length)),matrix=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0),tint=new T.Color()
 list.forEach(([a,d,h,t,w,c],i)=>{matrix.compose(new T.Vector3(a,.14,-d),turn.setFromAxisAngle(up,t),new T.Vector3(w,h,w));field.setMatrixAt(i,matrix);field.setColorAt(i,tint.setRGB(.86+.2*c,.84+.17*c,.7+.4*(1-c)))})
 field.name='S04 黄金の稲田';field.userData.group=38;field.computeBoundingSphere();meshes.push(field);own.push([field,52])
 const hallFloorAt=(x,z,eye)=>hallFloor(x,z,eye)
 function conceal(){
  // 既設の庇は扉の奥 2.5m に仮の内装を持つ。S04 の二つの開口の奥にある部材だけを畳む。
  const scene=own[0][0].parent,kits=scene?.children.find(o=>o.name===facade)
  if(!kits)return false
  const m=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0)
  for(const part of kits.children){
   if(!part.isInstancedMesh)continue
   const saved=[]
   for(let i=0;i<part.count;i++){
    part.getMatrixAt(i,m);const e=m.elements
    if(e[12]>26.38&&e[12]<31.8&&e[14]<-2.12&&e[14]>-4.7){saved.push([i,m.clone()]);part.setMatrixAt(i,zero)}
   }
   if(saved.length){part.instanceMatrix.needsUpdate=true;held.push([part,saved])}
  }
  return true
 }
 let hidden=false
 return {
  floor:hallFloorAt,
  update(camera,seconds){
   hidden||=conceal()
   clock.value=Number.isFinite(seconds)?seconds%4096:0
   const [a,d]=toHall(camera.position.x,camera.position.z)
   const far=Math.hypot(Math.max(24.4-a,0,a-room.right),Math.max(-d,0,d-room.rear),Math.max(0,camera.position.y-6))
   // 横と裏からは壁に隠れるため、正面側か館内にいるときだけ描く。
   const front=d<26&&(d>-1||Math.abs(a-29.1)<-d*3.2+9)
   for(const [m,range] of own)m.visible=front&&far<range
  },
  dispose(){
   for(const [part,saved] of held){for(const [i,m] of saved)part.setMatrixAt(i,m);part.instanceMatrix.needsUpdate=true}
   held.length=0;hidden=false
  }
 }
}
