// 光の広場。座面中心X、Z、長手角。06OC95894B/C・95990C、協会167-2・168-2/3・198-4。
// ベトナム館側7台は公式2地点から再投影。可動の席は測量と会期写真を重ねない。北西は写真に見える4本の連結列を採用。
import * as T from './lib/three.module.min.js'
import {stageParts} from './east-stage.js'
import {contacts} from './contacts.js'
import {sunned,benchRows,benchShade} from './ext-common-p-bench.js'
import {edgeParasols} from './ext-common-p-parasol.js'

const rows=[
 // 遊具の西
 [267.1528,-13.1802,-1.1973],[268.4242,-12.576,-1.2959],[269.9524,-11.8673,-1.1674],
 [271.3779,-11.13,-1.2894],[272.5878,-10.7465,-1.2019],[274.2757,-10.5597,-1.1704],
 // 遊具の東
 [281.2612,-8.8618,-1.4355],[282.4844,-8.6639,-1.4408],[283.6734,-8.5704,-1.4076],
 [285.2135,-8.5404,-1.3835],[287.1031,-8.1783,-1.3691],[290.266,-7.6434,1.5647],
 [291.9923,-7.9132,1.426],[293.5074,-8.4284,1.3468],
 // ベトナム館前
 [279.0484,3.5961,1.5852],[280.6775,3.5093,1.5787],[282.1808,3.5457,-1.5054],
 [284.1831,3.6969,-1.5484],[287.2844,3.9607,-1.5168],[290.1829,4.8802,-1.4695],
 [293.7301,5.2856,-0.0037],[278.9163,8.7372,0.8751],[280.6543,9.4005,-0.0413],
 [283.2818,9.8648,0.167],[286.2784,10.5246,0.3178],[288.4811,11.4728,0.3028],
 [290.4163,11.7225,-0.1657],[292.3139,10.778,-0.5628],
 // 東内の手前・198-4の投影
 [259.908,-28.16,-1.0176],[260.854,-29.691,-1.0176],[259.0,-28.887,-1.0318],
 [259.924,-30.432,-1.0318],[258.232,-29.561,-1.0498],[259.128,-31.122,-1.0498],
 [257.423,-30.089,-1.0815],[258.269,-31.678,-1.0815],
 // アメリカ館の向かい。散策5125秒、測量の別々の2台
 [239.1514,-52.9542,1.7079],[237.8654,-49.1654,1.9125],
]
// 地際の柱と、各前面の向き。地下の配管は不明。放送や音響の再生は行わない。
const stands=[
 [285.684,5.304,.057,.805,[[285.48,5.217,-2.947],[285.631,5.108,-1.794],[285.895,5.459,.691]]],
 [254.17,-24.001,.044,.815,[[253.963,-24.072,-2.558],[254.297,-24.148,-.046],[254.156,-23.797,.832]]]
]
const bounds=rows.map(([x,z,t])=>[x,z,Math.cos(t),Math.sin(t)])
export function hikariBlocked(x,z){
 if(x<236||x>296||z< -55||z>13)return false
 if((x<253||z< -33)&&(x>240||z> -47))return false
 {
   // 傘の重し（支柱から布の側へ0.25m、0.62×1.12m）
   const [a,b,t]=hikariParasol,c=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180),u=(x-a)*c+(z-b)*s-.25,v=(z-b)*c-(x-a)*s
   if(Math.hypot(Math.max(0,Math.abs(u)-.31),Math.max(0,Math.abs(v)-.56))<.19)return true
 }
 for(const [a,b,c,s] of bounds){
   const u=x-a,v=z-b
   if(u*u+v*v>1.27)continue
   const i=Math.max(0,Math.abs(u*c+v*s)-.895),j=Math.max(0,Math.abs(v*c-u*s)-.19)
   if(i*i+j*j<.0361)return true
 }
 for(const [a,b,,,boxes] of stands){
   if((x-a)**2+(z-b)**2>.35)continue
   if((x-a)**2+(z-b)**2<.065)return true
   for(const [u,v] of boxes)if((x-u)**2+(z-v)**2<.084)return true
 }
 return false
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
function broadcast(group,light,ground){
 // 金網の粒は描画近似。孔の実寸を示さない。16x16、視距離で縮小し、遠くでは平均色になる。
 const sheet=new Uint8Array(16*16*4)
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const q=Math.min(1,Math.max(0,Math.hypot(i-7.5,j-7.5)-4.64))
   const c=52+203*q
   sheet.set([c,c,c,255],4*(16*j+i))
 }
 const tex=new T.DataTexture(sheet,16,16)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 const material=light.material(10,tex,[1,1,1],true)
 const grille=[]

 const m=stageParts(),iron=0x343638,casing=0x272832
 for(const [x,z,r,mid,boxes] of stands){
   const bottom=ground(x,z),h=bottom+mid
   m.tube(V(x,bottom-.033,z),V(x,h+.068,z),r,iron,16)
   for(const y of [h-.069,h+.046])m.tube(V(x,y-.014,z),V(x,y+.014,z),r+.006,0x494b49,16)
   for(const [u,v,t]of boxes){
     const c=Math.cos(t),s=Math.sin(t)
     const p=(a,d,b)=>V(u+a*c-b*s,h+d,v+a*s+b*c)
     // 柱から筐体背面まで。マウント以外の枝間は空ける。
     for(const y of [-.066,.047]){
       m.tube(V(x,h+y,z),p(-.085,y,0),.014,iron)
       m.tube(p(-.092,y,-.046),p(-.092,y,.046),.014,iron,8)
     }
     m.box(p(-.087,0,0),.024,.258,.084,iron,t)
     const shape=[[-.081,-.043],[-.068,-.054],[.064,-.072],[.081,-.066],[.081,.066],[.064,.072],[-.068,.054],[-.081,.043]]
     const rim=y=>shape.map(([a,b])=>p(a,y,b))
     const lo=rim(-.151),hi=rim(.151)
     for(let i=0;i<8;i++){
       const j=(i+1)%8
       m.quad(lo[i],hi[i],hi[j],lo[j],casing)
     }
     for(let i=1;i<7;i++){
       const b=m.point(lo[0],casing)
       m.ids.push(b,m.point(lo[i],casing),m.point(lo[i+1],casing))
       const q=m.point(hi[0],iron)
       m.ids.push(q,m.point(hi[i+1],iron),m.point(hi[i],iron))
     }
     const lip=0x323335
     for(const k of [-1,1]){
       m.box(p(.082,k*.144,0),.004,.004,.131,lip,t)
       m.box(p(.082,0,k*.064),.004,.284,.003,lip,t)
     }
     const panel=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([w,d])=>m.point(p(.0835,.142*d,.0625*w),0x404449))
     m.ids.push(panel[0],panel[1],panel[2],panel[2],panel[3],panel[0])
     grille.push(panel)
     // 位置だけ読める下部の黒いプレート。読めない文字は補わない。
     m.box(p(.0844,-.108,0),.0025,.017,.017,0x1c2025,t)
   }
 }
 const mesh=m.mesh(group,material,'低い放送柱2本・各3方向の筐体と背面金物')
 const uv=mesh.geometry.attributes.uv
 for(const [a,b,c,d] of grille){
   uv.setXY(a,0,0);uv.setXY(b,0,75);uv.setXY(c,33,75);uv.setXY(d,33,0)
 }
}
// 長椅子は会場の共通の型K（角材4本、平鋼を曲げたU字の脚）。協会の360度実写 167-2、168-2・3で確認。
// ベトナム館前の植え床の傘1張。167-2・168-3（2地点）を長椅子6台の位置から解いた。重しは布の側に2個（167-2・168-3）。
export const hikariParasol=[284.56,9.94,100.4]
function seats(group,light,ground){
 const [px,pz,pa]=hikariParasol,shadeRow=[[px,ground(px,pz),pz,pa*Math.PI/180]]
 edgeParasols(group,light,shadeRow,shadeRow,'光の広場・白い傘','half')
 const occlude=contacts(group),list=rows.map(([x,z,t])=>{
   const c=Math.cos(t),s=Math.sin(t),y=(ground(x-.81*c,z-.81*s)+ground(x+.81*c,z+.81*s))/2
   benchShade((X,Z,w,d,o,r,h,p)=>occlude(X,Z,w,d,o,r,ground(X,Z)+h,p),x,z,t)
   return [x,z,t,'K',sunned,y]
 })
 occlude.add()
 return benchRows(group,light,list,{name:'光の広場・木の長椅子',open:true})
}

// 白い粗い砂利。植込みに向かって左から右へ法線を取る。
// 遊具の東南面は測量の死角を残し、既存 playGravel の外周と二重に置かない。
function gravel(scene,group,material,ground){
 const edge=stageParts()
 let seed=95894
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function strip(path,closed){
   let prev,first
   const n=path.length
   for(let j=0;j<n-(closed?0:1);j++){
     const [x,z,b]=path[j],[u,v,e]=path[(j+1)%n]
     const dx=u-x,dz=v-z,L=Math.hypot(dx,dz),steps=Math.ceil(L/.092)
     for(let k=0;k<steps;k++){
       const f=k/steps,X=x+f*dx,Z=z+f*dz
       const arc=(i)=>path[(i+n)%n],a=arc(j-1),c=arc(j+2)
       const t0=j===0&&!closed?0:1-f,t1=j===n-2&&!closed?0:f
       const nx=dx+t0*(x-a[0])+t1*(c[0]-u),nz=dz+t0*(z-a[1])+t1*(c[1]-v)
       const width=(b+f*(e-b))*(.94+.12*rand())/Math.hypot(nx,nz)
       const row=[]
       for(let i=0;i<=4;i++){
         const t=i/4-.5,x1=X-nz*width*t,z1=Z+nx*width*t
         const y=ground(x1,z1)+.003+rand()*.012+(i===4?.009:0)
         const s=Math.floor((i===4?115:147)+rand()*57)
         row.push(edge.point(V(x1,y,z1),((s+6)<<16)|((s+4)<<8)|s))
       }
       if(prev)for(let i=0;i<4;i++)edge.ids.push(prev[i],prev[i+1],row[i],prev[i+1],row[i+1],row[i])
       prev=row
       first??=row
     }
   }
   if(closed)for(let i=0;i<4;i++)edge.ids.push(prev[i],prev[i+1],first[i],prev[i+1],first[i+1],first[i])
 }
 strip([
   [278.12,5.69,.32],[278.83,5.23,.28],[279.76,4.74,.27],[282.06,4.81,.25],[284.56,4.59,.26],
   [285.78,4.61,.23],[287.86,5.36,.22],[290.15,6.19,.29],[292.74,6.07,.28],[293.91,5.63,.26],
   [295.56,5.67,.25],[296.24,5.97,.25],[296.69,6.82,.24],[296.28,7.6,.25],[295.43,8.76,.27],
   [293.1,9.77,.31],[291.28,10.92,.28],[289.59,11.36,.28],[288.34,10.98,.3],[286.12,9.75,.29],
   [284.36,9.28,.24],[282.51,8.77,.25],[280.02,8.52,.28],[278.61,7.54,.33],[278.14,6.44,.23]
 ],true)
 strip([[252.77,-32.18,.18],[253.52,-31.18,.21],[253.79,-30.2,.22],[255.32,-29.28,.21],
   [256.64,-28.65,.22],[257.76,-28.34,.23],[258.74,-27.72,.21],[259.26,-27.52,.22],
   [260.21,-26.62,.24],[260.62,-25.47,.22],[260.49,-24.79,.19],[259.96,-24.35,.24],
   [258.96,-23.98,.21],[257.83,-23.64,.22],[256.37,-23.19,.18],[254.48,-23.45,.21],
   [252.87,-23.79,.21],[252.18,-24.44,.2]],false)
 // 5129.21秒の外角と見切りを座板・脚から投影。外側XZ、内側XZの順。
 // 北縁は5130.97・5131.44秒と06OC95894Bを併用して曲がる所まで。
 const rim=[
   [237.707,-47.88,237.893,-47.84],[237.82,-48.52,238.04,-48.44],
   [238.111,-49.316,238.369,-49.224],[238.269,-49.747,238.511,-49.653],
   [238.463,-50.183,238.677,-50.097],[238.696,-50.882,238.904,-50.798],
   [239.025,-51.468,239.275,-51.352],[239.247,-52.164,239.537,-52.076],
   [239.318,-52.876,239.619,-52.834],[239.463,-53.896,239.806,-53.862],
   [239.614,-54.87,239.94,-54.552],[240.188,-54.89,240.459,-54.557],
   [241.41,-55.032,241.472,-54.733],[242.13,-55.231,242.16,-54.94],
   [242.642,-55.268,242.626,-55.013],[243.012,-55.132,242.906,-54.877]
 ]
 let last,lip
 for(let j=1;j<rim.length;j++){
   const a=rim[j-1],b=rim[j]
   const length=(i)=>Math.hypot(b[i]-a[i],b[i+1]-a[i+1])
   const steps=Math.ceil(Math.max(length(0),length(2))/.057)
   for(let k=j===1?0:1;k<=steps;k++){
     const q=a.map((v,i)=>v+(b[i]-v)*k/steps),row=[]
     for(let i=0;i<=6;i++){
       const f=i/6,x=q[0]+(q[2]-q[0])*f,z=q[1]+(q[3]-q[1])*f
       const y=ground(x,z)+.005+rand()*.018+f*.006
       const s=Math.floor(148+rand()*57+8*(i!==6))
       row.push(edge.point(V(x,y,z),((s+9)<<16)|((s+4)<<8)|s))
     }
     if(last)for(let i=0;i<6;i++)edge.ids.push(last[i],last[i+1],row[i],last[i+1],row[i+1],row[i])
     last=row
     const x=q[2],z=q[3],y=ground(x,z),w=.007/Math.hypot(x-q[0],z-q[1])
     const pos=(r,h,s)=>edge.point(V(x+r*(x-q[0]),y+h,z+r*(z-q[1])),s,1)
     const now=[pos(0,-.003,0x625e56),pos(0,.031,0xaaa59b),pos(w,.031,0xc6c1b7),pos(w,-.003,0x59544c)]
     if(lip)for(let i=0;i<3;i++)edge.ids.push(lip[i],lip[i+1],now[i],lip[i+1],now[i+1],now[i])
     lip=now
   }
 }
 return edge.mesh(group,scene.getObjectByName('光の広場・植え込みの砂利')?.material||material,'ベンチの背後・白い敷き砂利')
}

export function hikariSeats(scene,light,ground){
 let group,edge,pending,near
 return p=>{
   const range=(p.x-275)**2+(p.z+12)**2+p.y*p.y,active=range<188**2
   if(!group&&active){
     group=new T.Group()
     group.name='光の広場・木製ベンチと植込みの放送設備'
     const material=light.material(10,null,[1,1,1],true)
     near=seats(group,light,ground)
     broadcast(group,light,ground)
     edge=gravel(scene,group,material,ground)
     pending=edge.material===material
     scene.add(group)
   }
   if(group){group.visible=active;if(active)near(range<48**2)}
   // 遠方から歩いて来た場合は、遊具の砂利が準備できた時点で材質を共有。
   if(pending&&range<136**2){
     const src=scene.getObjectByName('光の広場・植え込みの砂利')
     if(src)edge.material=src.material
     pending=false
   }
 }
}
