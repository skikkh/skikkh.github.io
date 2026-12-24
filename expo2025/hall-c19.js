// C19 セルビア共和国館。灰色の外階段→前室→Society of Play→2027年の部屋→赤い階段。
// 寸法は既存外殻の屋根の吹抜け・階段の下面と、会期の写真の消失点を突き合わせた値。
import {T,FL,TOP,place,local,finishes,batch,shape,FLOOR,GLOW,METAL,RED,GLOSS,PAVE} from './hall-c19-kit.js'
import {sheets} from './hall-c19-prints.js'
import {exhibits,obstacles} from './hall-c19-play.js'

// 吹抜けの五角形。A 扉側の外、B 北西、C 北東、D 南東、E 南西。
const A=[19.7,15.99],B=[16.2,12.5],C=[13.05,12.5],D=[13.05,20.05],E=[15.65,20.05]
const well=[A,B,C,D,E]
const e=[.7062,-.708],inn=[-.708,-.7062]
const run=(t,o)=>[E[0]+e[0]*t+inn[0]*o,E[1]+e[1]*t+inn[1]*o]
const ab=d=>[A[0]-.7062*d,A[1]-.708*d]
const inside=(p,poly)=>{
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [x,y]=poly[i],[u,v]=poly[j]
  if((y>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)hit=!hit
 }
 return hit
}
const curve=(p,n=14)=>Array.from({length:n+1},(_,i)=>{
 const t=i/n,k=1-t
 return [0,1].map(a=>k*k*k*p[0][a]+3*k*k*t*p[1][a]+3*k*t*t*p[2][a]+t*t*t*p[3][a])
})

export const east=.7,west=12.5,isle=6.75,kiosk=8.6,north=.42
export const blueBend=curve([[east,23.4],[east,25.6],[2.2,27.42],[4.1,26.64]])
export const greyBend=curve([[11.63,23.16],[12.5,22.76],[west,21.7],[west,20.4]])
export const mascotBend=curve([[16.95,2.85],[19.4,2.9],[22.2,4.7],[24.3,7.7]],18)
const blob=[[24.3,7.7],[23.5,9.3],[22.5,11.3],[21.5,13.2],[20.72,14.75]]
const doorIn=.36,doorOut=1.76,skin=.3
const ab2=d=>{const p=ab(d);return [p[0]+.708*skin,p[1]-.7062*skin]}
const turn=[15.9,11.756]
// 見学者が歩く一続きの部屋。前室は扉口でつながる。
export const rooms={
 play:[[7.6,north],[east,north],...blueBend,...greyBend,[west,10.25],[15.9,10.25],turn,ab2(0),...blob.slice().reverse(),
  ...mascotBend.slice().reverse(),[16.6,2.85],[16.6,5.45],[kiosk,5.45],[kiosk,22.4],[isle,22.4],[isle,4.95],[7.6,4.95]],
 lobby:[[12.72,north],[7.72,north],[7.72,4.8],[12.72,4.8]],
 lift:[[13.9,2.45],[12.72,2.45],[12.72,4.45],[13.9,4.45]],
 porch:[[15.75,.42],[12.6,.42],[12.6,2.15],[15.75,2.15]]
}

function openShell(meshes){
 const base=meshes.find(m=>m.userData.label==='3-36-0'),geo=base?.geometry
 if(!geo?.index||!geo.attributes.venue||geo.groups.length)return 0
 const p=geo.attributes.position,venue=geo.attributes.venue.array,ix=geo.index.array,keep=new ix.constructor(ix.length)
 let n=0,removed=0
 const near=(a,b,d=.06)=>Math.abs(a-b)<d
 for(let k=0;k<ix.length;k+=3){
  let drop=false
  if(venue[ix[k]]===18){
   const q=[0,1,2].map(i=>{const v=ix[k+i];return [...local(p.getX(v),p.getZ(v)),p.getY(v)]})
   const w=(q[0][0]+q[1][0]+q[2][0])/3,s=(q[0][1]+q[1][1]+q[2][1])/3
   if(w>12.6&&w<19.8&&s>.3&&s<20.2){
    const low=Math.min(q[0][2],q[1][2],q[2][2]),high=Math.max(q[0][2],q[1][2],q[2][2])
    // 空へ開く吹抜けの蓋
    if(high-low<.03&&near(high,8.6)&&inside([w,s],well))drop=true
    // 入口の突当り
    else if(q.every(v=>near(v[0],12.75))&&s<2.2&&low>5&&high<8.1)drop=true
    // 上段の下面と踊り場の仮の天井、一段目の行止まりの壁
    else if(s>13&&s<19.2&&w<18.9){
     const flat=q.every(v=>v[2]>3.6&&v[2]<4.95)
     const end=q.every(v=>near((v[0]-15.71)*.7+(v[1]-14.76)*.714,0,.09))
     const side=q.every(v=>near(v[0],15.15,.05))&&high>3.6
     const stub=q.every(v=>near(v[1],14.755,.03))&&high>4.4
     if(end&&high>4.5||side||stub)drop=true
     else if(flat&&w>15.1){
      const a=new T.Vector3(...q[0]),u=new T.Vector3(...q[1]).sub(a),v=new T.Vector3(...q[2]).sub(a)
      if(Math.abs(u.cross(v).normalize().z)>.8)drop=true
     }
    }
   }
  }
  if(drop){removed++;continue}
  keep[n++]=ix[k];keep[n++]=ix[k+1];keep[n++]=ix[k+2]
 }
 geo.setIndex(new T.BufferAttribute(keep.slice(0,n),1))
 return removed
}

// 両端の高さが違う厚みのある壁
function ramped(b,color,p,q,low,high,th,kind){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*th,(q[0]-p[0])/l*th]
 const r=[p[0]+n[0],p[1]+n[1]],u=[q[0]+n[0],q[1]+n[1]]
 b.face(color,[[...p,low[0]],[...q,low[1]],[...q,high[1]],[...p,high[0]]],kind)
 b.face(color,[[...r,low[0]],[...u,low[1]],[...u,high[1]],[...r,high[0]]],kind)
 b.face(color,[[...p,high[0]],[...q,high[1]],[...u,high[1]],[...r,high[0]]],kind)
 b.face(color,[[...p,low[0]],[...q,low[1]],[...u,low[1]],[...r,low[0]]],kind)
 b.face(color,[[...p,low[0]],[...r,low[0]],[...r,high[0]],[...p,high[0]]],kind)
 b.face(color,[[...q,low[1]],[...u,low[1]],[...u,high[1]],[...q,high[1]]],kind)
}
function bar(b,color,p,q,r,kind=METAL){
 const a=new T.Vector3(...place(...p)),c=new T.Vector3(...place(...q)),d=c.clone().sub(a),l=d.length()
 const m=new T.Matrix4().compose(a.add(c).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1))
 b.add(new T.BoxGeometry(r[0],l,r[1]),m,color,kind)
}
function handrail(b,points,color=[.55,.47,.42]){
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],l=Math.hypot(q[0]-p[0],q[1]-p[1])
  bar(b,color,[p[0],p[1],p[2]+.92],[q[0],q[1],q[2]+.92],[.05,.022])
  const n=Math.max(1,Math.round(l/1.15))
  for(let k=i===1?0:1;k<=n;k++){
   const t=k/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,h=p[2]+(q[2]-p[2])*t
   bar(b,color,[x,y,h-.06],[x,y,h+.91],[.045,.018])
  }
 }
}

const F3=.75,F2=14.75
const flight3=t=>3.59+.15*(Math.floor((t-F3)/.3+1e-6)+1)
const flight2=s=>2.69+.15*(Math.floor((s-F2)/.3+1e-6)+1)
function redStair(b){
 const red=[.80,.20,.135],deep=[.70,.145,.11],floor=[.66,.155,.12],lip=[.83,.74,.66],sand=[.76,.63,.51]
 const up=10.61,skinny=.012
 // 吹抜けを囲む左官の壁。扉口を残す。
 const wall=(p,q,y0,y1,y2=y0)=>b.face(red,[[...p,y0],[...q,y2],[...q,y1],[...p,y1]],RED)
 const abIn=d=>{const p=ab(d);return [p[0]-.7062*skinny,p[1]+.708*skinny]}
 wall(abIn(0),abIn(doorIn),3.79,up);wall(abIn(doorIn),abIn(doorOut),7.25,up)
 wall(abIn(doorIn),abIn(doorOut),3.79,FL-.2)
 wall(abIn(doorOut),abIn(2.78),3.79,up);wall(abIn(2.78),abIn(4.944),2.66,up)
 const pin=skinny
 wall([B[0],B[1]+pin],[C[0]+pin,C[1]+pin],2.66,up)
 wall([C[0]+pin,C[1]],[D[0]+pin,D[1]],2.66,up)
 wall([D[0],D[1]-pin],[E[0],E[1]-pin],3.35,up)
 const ea=t=>run(t,pin)
 wall(ea(0),ea(1.69),3.35,up);wall(ea(1.69),ea(3.76),3.72,up,4.89);wall(ea(3.76),ea(5.73),4.89,up)
 // 踊り場
 const slab=(pts,y,th=.24,under=sand)=>{
  b.face(floor,pts.map(p=>[...p,y]),PAVE)
  if(under)b.face(under,pts.map(p=>[...p,y-th]),RED)
 }
 const top1=[15.71,14.76],top0=[17.22,13.28]
 slab([B,[C[0],C[1]],[13.05,F2],[15.15,F2],top1,top0],2.69)
 b.face(deep,[[...top1,0],[...top0,0],[...top0,2.69],[...top1,2.69]],RED)
 bar(b,lip,[...top1,2.694],[...top0,2.694],[.012,.035],PAVE)
 const landA=[[13.05,16.25],[14.9,16.25],[14.9,17.2],run(F3,2.15),run(F3,0),E,D]
 b.face(floor,landA.map(p=>[...p,3.59]),PAVE)
 // 三連の円い床灯。写真では下の踊り場に三つ、上がり口に二つ見える。
 for(const [w,s]of [[14.95,13.55],[14.3,13.75],[13.7,13.2]])lampDot(b,w,s,2.695)
 for(const [w,s]of [[13.95,17.4],[13.95,18.7]])lampDot(b,w,s,3.595)
 // 二連目 6段
 for(let i=0;i<6;i++){
  const s=F2+i*.3,y=2.69+.15*i
  b.face(deep,[[13.05,s,y],[14.9,s,y],[14.9,s,y+.15],[13.05,s,y+.15]],RED)
  if(i<5)b.face(floor,[[13.05,s,y+.15],[14.9,s,y+.15],[14.9,s+.3,y+.15],[13.05,s+.3,y+.15]],PAVE)
  bar(b,lip,[13.05,s+.02,y+.153],[14.9,s+.02,y+.153],[.012,.032],PAVE)
 }
 b.face(sand,[[13.05,F2,2.45],[15.15,F2,2.45],[15.15,16.45,3.35],[13.05,16.45,3.35]],RED)
 // 三連目 10段と、扉前の踊り場
 for(let i=0;i<10;i++){
  const t=F3+i*.3,y=3.59+.15*i,o=[...run(t,0)],q=[...run(t,2.15)]
  b.face(deep,[[...o,y],[...q,y],[...q,y+.15],[...o,y+.15]],RED)
  if(i<9)b.face(floor,[[...o,y+.15],[...q,y+.15],[...run(t+.3,2.15),y+.15],[...run(t+.3,0),y+.15]],PAVE)
  bar(b,lip,[...run(t+.02,0),y+.153],[...run(t+.02,2.15),y+.153],[.012,.032],PAVE)
 }
 for(let i=0;i<4;i++)b.face(deep,[[...run(F3+i*.3,2.15),3.59],[...run(F3+(i+1)*.3,2.15),3.59],[...run(F3+(i+1)*.3,2.15),3.74+.15*i],[...run(F3+i*.3,2.15),3.74+.15*i]],RED)
 slab([run(3.45,0),run(3.45,2.15),run(5.73,2.15),run(5.73,0)],FL,.2)
 b.face(sand,[[...run(1.69,0),3.72],[...run(1.69,2.4),3.72],[...run(3.76,2.4),4.89],[...run(3.76,0),4.89]],RED)
 // 手すり壁。二連目は屋外側の赤い背壁を兼ねる。
 const cap=4.01,mid=4.9
 const prism=(p,q,low,high,th)=>ramped(b,red,p,q,low,high,th,RED)
 prism([15.15,16.25],[15.15,F2],[-.02,-.02],[mid,cap],.25)
 prism([15.15,17.16],[15.15,16.25],[3.3,3.3],[mid,mid],.25)
 b.face(red,[[15.162,F2,-.02],[15.162,17.16,3.34],[15.162,17.16,3.4],[15.162,F2,3.4]],RED)
 prism([15.71,F2],[15.15,F2],[-.02,-.02],[cap,cap],.12)
 const corner=run(1.69,2.4),high=run(3.45,2.4),end=run(5.73,2.4)
 prism(corner,run(3.76,2.4),[3.72,4.89],[mid,6.17],-.25)
 prism(run(3.76,2.4),end,[4.89,4.89],[6.17,6.2],-.25)
 // 握り棒
 const h=.07
 handrail(b,[[13.05+h,19.98,3.59],[13.05+h,16.25,3.59],[13.05+h,F2,2.69],[13.05+h,12.5+h,2.69],[16.17,12.5+h,2.69],[17.12,13.42,2.69]])
 handrail(b,[[14.9-h,14.85,2.72],[14.9-h,16.25,3.59],[14.9-h,17.1,3.59]])
 handrail(b,[[...run(1.72,2.15-h),4.1],[...run(3.45,2.15-h),5.09],[...run(5.55,2.15-h),5.09]])
 handrail(b,[[...run(.2,h),3.59],[...run(.75,h),3.6],[...run(3.45,h),5.09],[...run(5.5,h),5.09]])
 // 開いた灰色の扉
 const hinge=ab(doorIn-.02),leaf=[hinge[0]-.708*1.18,hinge[1]+.708*1.18]
 ramped(b,[.36,.37,.41],hinge,leaf,[FL+.01,FL+.01],[7.22,7.22],.05,METAL)
 bar(b,[.7,.7,.72],[...[0,1].map(i=>hinge[i]*.14+leaf[i]*.86),6.12],[...[0,1].map(i=>hinge[i]*.06+leaf[i]*.94),6.12],[.05,.14])
 // 開口の縁に並ぶ小さな灯。見上げ写真の両脇の列。
 for(const [p,q]of [[D,E],[E,A],[B,C]])for(let i=0;i<16;i++){
  const t=.04+i*.017*(q===A?.6:1.25),x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t
  bar(b,[1.2,.98,.55],[x,y,10.60],[x,y,10.66],[.05,.05],GLOW)
 }
}
function lampDot(b,w,s,y){
 b.add(new T.CylinderGeometry(.055,.055,.008,18),new T.Matrix4().setPosition(...place(w,s,y+.002)),[.7,.68,.66],METAL)
 b.add(new T.CylinderGeometry(.035,.035,.01,14),new T.Matrix4().setPosition(...place(w,s,y+.004)),[.98,.93,.8],GLOW)
}

// 既設の地盤は平らで、実物の一段高い赤い走路が無い。階段の足元だけ緩い斜面でつなぐ。
const feet=[
 {name:'出口',a:[19.06,17.99],b:[20.47,16.62],out:[.697,.717],top:.29,long:2.2},
 {name:'入口',a:[24.92,7.03],b:[26.22,5.78],out:[.693,.721],top:.26,long:2.2}
]
function footings(b){
 const track=[.70,.19,.135]
 for(const f of feet){
  const o=(p,l)=>[p[0]+f.out[0]*l,p[1]+f.out[1]*l]
  b.face(track,[[...f.a,f.top],[...f.b,f.top],[...o(f.b,.3),f.top],[...o(f.a,.3),f.top]],PAVE)
  b.face(track,[[...o(f.a,.3),f.top],[...o(f.b,.3),f.top],[...o(f.b,f.long),.012],[...o(f.a,f.long),.012]],PAVE)
  for(const p of [f.a,f.b]){
   b.face([.62,.62,.60],[[...p,0],[...p,f.top],[...o(p,.3),f.top],[...o(p,f.long),.012],[...o(p,f.long),0]],PAVE)
   bar(b,[.93,.92,.88],[...o(p,.3),f.top+.004],[...o(p,f.long),.016],[.05,.004],PAVE)
  }
 }
}

function shell(b){
 const black=[.047,.047,.055],navy=[.022,.062,.135],cream=[.90,.80,.69],white=[.88,.87,.85],soot=[.145,.146,.158]
 const line=(color,pts,y0=FL,y1=TOP)=>{for(let i=1;i<pts.length;i++)b.wall(color,pts[i-1],pts[i],y0,y1)}
 const skirt=pts=>{for(let i=1;i<pts.length;i++)b.wall([.06,.06,.07],pts[i-1],pts[i],FL,FL+.055)}
 // 床と天井。館の形に沿う多角形を帯で張る。
 const floor=(poly,color,y,kind)=>{
  const s=shape(poly),g=new T.ShapeGeometry(s),q=g.attributes.position
  const I=g.index.array
  for(let i=0;i<I.length;i+=3)b.face(color,[0,1,2].map(j=>[q.getX(I[i+j]),q.getY(I[i+j]),y]),kind)
  g.dispose()
 }
 const dark=[.088,.092,.102]
 for(const key of ['play','lobby','lift']){floor(rooms[key],dark,FL+.006,FLOOR);floor(rooms[key],black,TOP-.012,0)}
 floor([[12.75,.42],[12.6,.42],[12.6,2.13],[12.75,2.13]],dark,FL+.007,FLOOR)
 floor([[7.8,3.12],[7.5,3.12],[7.5,4.58],[7.8,4.58]],dark,FL+.007,FLOOR)
 const sill=[ab(doorIn),ab(doorOut),ab2(doorOut),ab2(doorIn)]
 floor(sill,dark,FL+.007,FLOOR)
 // 展示室の壁。印刷の無い下地はここで閉じる。
 line(navy,[[7.6,north],[.4,north]]);line(navy,[[.4,north],[.4,4.15]])
 line([.93,.64,.07],[[.4,4.15],[east,4.15]])
 line([.93,.64,.07],[[east,4.15],[east,6.95]])
 line([.80,.74,.62],[[east,6.95],[east,13.05]])
 line([.83,.025,.085],[[east,13.05],[east,15.05]])
 line([.235,.255,.285],[[east,15.05],[east,17.2]])
 line([.83,.74,.64],[[east,17.2],[east,23.4]])
 line([.0,.27,.86],blueBend)
 const south=[[4.1,26.64],[6.0,25.76],[11.63,23.16]]
 line([.235,.255,.285],south.slice(0,2));line([.77,.78,.77],south.slice(1))
 line([.79,.80,.81],greyBend)
 line([.235,.25,.275],[[west,20.4],[west,18.3]]);line([.70,.70,.71],[[west,18.3],[west,10.25]])
 // 万博2027の黒い壁
 line(soot,[[west,10.25],[15.9,10.25],turn,ab2(doorOut)])
 line(soot,[ab2(doorIn),ab2(0),blob.at(-1)])
 b.wall(soot,ab2(doorOut),ab2(doorIn),7.25,TOP)
 for(const d of [doorIn,doorOut])b.wall([.62,.13,.12],ab(d),ab2(d),FL,7.25)
 b.face([.62,.13,.12],[[...ab(doorIn),7.25],[...ab(doorOut),7.25],[...ab2(doorOut),7.25],[...ab2(doorIn),7.25]])
 line(white,blob);line([.80,.79,.78],mascotBend)
 line([.47,.50,.55],[[16.95,2.85],[16.6,2.85],[16.6,5.25]])
 line(white,[[16.6,5.45],[kiosk,5.45]]);line(white,[[16.6,5.25],[16.6,5.45]])
 // 中央の島
 line(cream,[[kiosk,5.45],[kiosk,22.4]])
 line(cream,[[kiosk,22.4],[isle,22.4]])
 line(navy,[[isle,4.95],[7.6,4.95]])
 // 前室の壁。入口側の三面は掲示を重ねる。
 line(navy,[[12.72,north],[7.72,north]]);line(navy,[[7.72,4.8],[12.72,4.8]])
 line(navy,[[7.72,north],[7.72,3.12]]);line(navy,[[7.72,4.58],[7.72,4.8]])
 b.wall(navy,[7.72,3.12],[7.72,4.58],FL+2.12,TOP)
 line(navy,[[7.6,north],[7.6,3.12]]);line(navy,[[7.6,4.58],[7.6,4.95]])
 b.wall(navy,[7.6,3.12],[7.6,4.58],FL+2.12,TOP)
 for(const s of [3.12,4.58])b.wall([.03,.09,.2],[7.6,s],[7.72,s],FL,FL+2.12)
 b.face([.03,.09,.2],[[7.6,3.12,FL+2.12],[7.72,3.12,FL+2.12],[7.72,4.58,FL+2.12],[7.6,4.58,FL+2.12]])
 // 昇降機前の赤い窪み
 const rose=[.80,.045,.11]
 line(rose,[[12.72,2.15],[12.72,2.45]]);line(rose,[[12.72,4.45],[12.72,4.8]])
 b.wall(rose,[12.72,2.45],[12.72,4.45],FL+2.3,TOP)
 line(rose,[[12.72,2.45],[13.9,2.45],[13.9,4.45],[12.72,4.45]])
 // 外の灰色の踊り場から入る扉枠と欄間
 const steel=[.16,.165,.18]
 b.wall([.42,.43,.45],[12.72,.42],[12.72,.55],FL,TOP);b.wall([.42,.43,.45],[12.72,2.02],[12.72,2.15],FL,TOP)
 b.wall([.42,.43,.45],[12.72,.42],[12.72,2.15],7.62,8.02)
 for(const s of [.55,2.02])bar(b,steel,[12.75,s,FL],[12.75,s,7.62],[.09,.09])
 for(const y of [7.2,7.6])bar(b,steel,[12.75,.55,y],[12.75,2.02,y],[.07,.09])
 b.wall([.09,.10,.12],[12.77,.6],[12.77,1.97],7.24,7.56,GLOSS)
 for(const [s,d]of [[.57,1],[2.0,-1]]){
  ramped(b,[.13,.135,.15],[12.68,s],[11.98,s],[FL+.02,FL+.02],[7.18,7.18],.045*d,METAL)
  bar(b,[.72,.73,.74],[12.05,s+.09*d,5.7],[12.05,s+.09*d,6.7],[.025,.025])
 }
 // 巾木
 for(const r of [rooms.play.slice(0,-1),rooms.lobby.slice(0,2)])skirt(r.filter(p=>!(p[0]>19&&p[1]>14.7)))
 // 天井の配線棚、灯具列、梁、空調。主要な列だけ実写の位置にそろえる。
 ceiling(b)
}
function ceiling(b){
 const iron=[.055,.055,.062],mesh=[.115,.112,.115],lampBody=[.05,.05,.055]
 const ladder=(p,q,y=7.86)=>{
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1]*.17,d[0]*.17]
  for(const k of [-1,1])bar(b,iron,[p[0]+k*n[0],p[1]+k*n[1],y],[q[0]+k*n[0],q[1]+k*n[1],y],[.022,.075])
  b.face(mesh,[[p[0]-n[0],p[1]-n[1],y-.02],[q[0]-n[0],q[1]-n[1],y-.02],[q[0]+n[0],q[1]+n[1],y-.02],[p[0]+n[0],p[1]+n[1],y-.02]])
  for(let a=.25;a<l;a+=.42)bar(b,iron,[p[0]+d[0]*a-n[0],p[1]+d[1]*a-n[1],y-.03],[p[0]+d[0]*a+n[0],p[1]+d[1]*a+n[1],y-.03],[.03,.03])
  for(let a=.6;a<l;a+=1.9)for(const k of [-1,1])bar(b,iron,[p[0]+d[0]*a+k*n[0],p[1]+d[1]*a+k*n[1],y],[p[0]+d[0]*a+k*n[0],p[1]+d[1]*a+k*n[1],TOP],[.012,.012])
 }
 const rail=(p,q,aim,step=1.84,first=.7)=>{
  bar(b,iron,[...p,7.98],[...q,7.98],[.035,.03])
  const l=Math.hypot(q[0]-p[0],q[1]-p[1])
  for(let a=first;a<l-.2;a+=step){
   const w=p[0]+(q[0]-p[0])*a/l,s=p[1]+(q[1]-p[1])*a/l
   bar(b,lampBody,[w,s,7.97],[w,s,7.84],[.03,.03])
   const tip=[w+aim[0]*.17,s+aim[1]*.17]
   bar(b,lampBody,[w-aim[0]*.03,s-aim[1]*.03,7.86],[...tip,7.70],[.085,.085])
   bar(b,[1.35,1.22,.98],[tip[0]-aim[0]*.004,tip[1]-aim[1]*.004,7.704],[tip[0]+aim[0]*.012,tip[1]+aim[1]*.012,7.689],[.062,.062],GLOW)
  }
 }
 ladder([2.35,4.4],[2.35,24.4]);rail([2.0,1.0],[2.0,24.2],[-1,0]);rail([1.78,6.8],[1.78,23.4],[-1,0],3.1,1.6)
 ladder([5.5,5.2],[5.5,22.1]);rail([5.15,5.4],[5.15,22.2],[1,0])
 ladder([10.75,6.1],[10.75,21.8]);rail([11.15,7.0],[11.15,20.6],[1,0]);rail([9.6,6.4],[9.6,22],[-1,0],2.6)
 rail([2.7,1.55],[7.2,1.55],[0,-1]);rail([8.2,1.4],[12.2,1.4],[0,-1],1.2,.5);ladder([7.95,1.05],[12.4,1.05])
 rail([8.2,3.85],[12.2,3.85],[0,1],1.2,.5);ladder([7.95,4.2],[12.4,4.2])
 rail([9.2,6.7],[16.4,6.7],[0,-1],1.5,.6);rail([17.2,5.2],[22.9,8.4],[.3,-.95],1.35,.5)
 rail([18.6,13.2],[15.6,10.9],[-.1,1],1.3,.5);rail([21.6,9.6],[19.9,13.2],[.9,.43],1.7,.8)
 rail([4.9,24.6],[10.6,22.0],[.42,.907],1.7,.5)
 // 東の通路の中央を下がる梁と、出入口側の吹出口
 const beam=(w0,w1,s0,s1,y)=>{
  b.face([.074,.071,.072],[[w0,s0,y],[w1,s0,y],[w1,s1,y],[w0,s1,y]])
  for(const w of [w0,w1])b.wall([.06,.057,.06],[w,s0],[w,s1],y,TOP)
  for(const s of [s0,s1])b.wall([.06,.057,.06],[w0,s],[w1,s],y,TOP)
 }
 beam(3.35,4.5,4.6,21.9,7.78);beam(9.0,9.85,5.6,17.6,7.72);beam(13.3,22.6,9.35,9.85,7.9)
 const duct=(w,s,y,dw,ds)=>{
  beam(w-dw/2,w+dw/2,s-ds/2,s+ds/2,y)
  b.wall([.02,.02,.022],[w+dw/2+.004,s-ds/2+.08],[w+dw/2+.004,s+ds/2-.08],y+.09,y+.47)
 }
 duct(7.98,3.78,7.42,.5,.72);duct(4.9,22.4,7.44,.8,1.0)
 for(const [w,s]of [[9.7,2.6],[5.4,2.6],[4.95,12.2],[10.35,12.2],[14.2,7.6],[19.2,8.4]]){
  b.add(new T.CylinderGeometry(.075,.075,.05,20),new T.Matrix4().setPosition(...place(w,s,TOP-.02)),[.82,.82,.80])
 }
 for(const [w,s]of [[10.3,2.3],[4.1,3.2],[14.9,8.5]])b.add(new T.CylinderGeometry(.1,.1,.09,20),new T.Matrix4().setPosition(...place(w,s,TOP-.04)),[.06,.06,.065])
}

// 既設の階段の踏面を細かい格子に写す。段の寸法と曲がりは外殻と同じ値になる。
function treads(meshes){
 const geo=meshes.find(m=>m.userData.label==='3-36-0')?.geometry
 if(!geo)return null
 const step=.05,x0=-236,z0=-181.5,nx=300,nz=430,grid=new Float32Array(nx*nz).fill(NaN)
 const p=geo.attributes.position,venue=geo.attributes.venue.array,ix=geo.index.array
 for(let k=0;k<ix.length;k+=3){
  const [a,b,c]=[ix[k],ix[k+1],ix[k+2]]
  if(venue[a]!==18)continue
  const ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c)
  const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
  if(y<.35||y>5.12||Math.max(ax,bx,cx)>-218.9||Math.max(az,bz,cz)>-161.5)continue
  if(Math.abs(p.getY(a)-p.getY(b))>.02||Math.abs(p.getY(a)-p.getY(c))>.02)continue
  const area=(bx-ax)*(cz-az)-(cx-ax)*(bz-az)
  if(area>-.012)continue
  const [cw,cs]=local((ax+bx+cx)/3,(az+bz+cz)/3)
  const grey=cs<6.9&&cw>12.6&&cs>.2,exit=cs>13&&cs<18.7&&cw>15.6&&cw<20.3&&(y-.44+.001)%.15<.012
  if(!grey&&!exit)continue
  const i0=Math.floor((Math.min(ax,bx,cx)-x0)/step)-1,i1=Math.ceil((Math.max(ax,bx,cx)-x0)/step)+1
  const j0=Math.floor((Math.min(az,bz,cz)-z0)/step)-1,j1=Math.ceil((Math.max(az,bz,cz)-z0)/step)+1
  for(let j=Math.max(0,j0);j<=Math.min(nz-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(nx-1,i1);i++){
   const x=x0+i*step,z=z0+j*step
   const u=((bx-x)*(cz-z)-(cx-x)*(bz-z))/area,v=((cx-x)*(az-z)-(ax-x)*(cz-z))/area,t=1-u-v
   if(Math.min(u,v,t)<-.03)continue
   const o=j*nx+i
   if(!(grid[o]>=y))grid[o]=y
  }
 }
 const at=(x,z)=>{
  const i=Math.round((x-x0)/step),j=Math.round((z-z0)/step)
  if(i<1||j<1||i>=nx-1||j>=nz-1)return NaN
  let h=grid[j*nx+i]
  if(h===h)return h
  for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const g=grid[(j+b)*nx+i+a];if(g===g&&!(h>=g))h=g}
  return h
 }
 return at
}

const span=(p,a,b)=>{
 const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)
}
function walkways(stair){
 const clear=.27,edges=[]
 const poly=(pts,open=[])=>pts.forEach((p,i)=>{if(!open.includes(i))edges.push([p,pts[(i+1)%pts.length]])})
 // 扉口に当たる辺は二つの柱へ分ける。
 const play=rooms.play,ab0=play.findIndex(p=>p===turn),jamb=play.length-1
 poly(play,[ab0,jamb])
 edges.push([turn,ab2(doorOut)],[ab2(doorIn),ab2(0)],[ab2(doorOut),ab(doorOut)],[ab2(doorIn),ab(doorIn)])
 edges.push([[7.6,4.95],[7.6,4.58]],[[7.6,3.12],[7.6,north]],[[7.6,4.58],[7.72,4.58]],[[7.6,3.12],[7.72,3.12]])
 poly(rooms.lobby,[1,3])
 edges.push([[7.72,north],[7.72,3.12]],[[7.72,4.58],[7.72,4.8]],[[12.72,4.8],[12.72,4.45]],[[12.72,2.45],[12.72,2.02]],[[12.72,.55],[12.72,north]])
 poly(rooms.lift,[1])
 edges.push([[12.72,2.02],[11.98,2.0]],[[12.72,.55],[11.98,.57]],[[12.72,.42],[15.75,.42]],[[12.72,2.15],[15.3,2.15]])
 const door=[[7.4,3.12],[7.9,3.12],[7.9,4.58],[7.4,4.58]],gate=[[12.5,.55],[13.0,.55],[13.0,2.02],[12.5,2.02]]
 const exit=[ab(doorIn),ab(doorOut),ab2(doorOut),ab2(doorIn)]
 const grown=exit.map((p,i)=>i<2?[p[0]-.05,p[1]+.05]:[p[0]+.05,p[1]-.05])
 function upper(q){
  if(![rooms.play,rooms.lobby,rooms.lift,rooms.porch,door,gate,grown].some(r=>inside(q,r)))return
  for(const [a,b]of edges)if(span(q,a,b)<clear)return false
  for(const o of obstacles){
   if(o.r!==undefined){if(Math.hypot(q[0]-o.w,q[1]-o.s)<o.r+.2)return false}
   else if(inside(q,o.poly)||o.poly.some((p,i)=>span(q,p,o.poly[(i+1)%o.poly.length])<.2))return false
  }
  return FL
 }
 function shaft(q,feet){
  if(!inside(q,well))return
  const x=q[0]-E[0],y=q[1]-E[1],t=x*e[0]+y*e[1],o=x*inn[0]+y*inn[1]
  const c=.24,list=[]
  if(t>=F3&&t<5.75&&o<2.15){
   let ok=o>c&&(t<1.6||o<2.15-c)
   const d=(A[0]-q[0])*.7062+(A[1]-q[1])*.708
   // 扉の柱と、開いた扉板
   if(t>5.735-c&&!(d>doorIn+.22&&d<doorOut-.22))ok=false
   if(t>4.45&&o<.62)ok=false
   list.push([t>=3.45?FL:flight3(t),ok])
  }else if(t>1.6&&o<2.45){
   // 三連目の側壁。その下をくぐる一連目には効かせない。
   if(feet>3)return false
  }else if(q[1]>=F2&&q[0]<15.2){
   const ok=q[0]>13.05+c&&q[1]<20.05-c&&(q[1]>17.3||q[0]<14.9-c)&&(t>=F3||o>c)
   list.push([q[1]>=16.25?3.59:flight2(q[1]),ok])
  }else if(t<F3&&q[1]>16.25)list.push([3.59,o>c&&q[1]<20.05-c])
  if(q[1]<F2){
   // 一連目の上端より奥が下の踊り場
   const past=(q[0]-15.71)*.7+(q[1]-14.76)*.714
   if(past<.02)list.push([2.69,q[0]>13.05+c&&q[1]>12.5+c&&((q[0]-16.2)*-.708+(q[1]-12.5)*.7062)>c&&!(q[0]>14.9-c&&q[1]>F2-c&&q[0]<15.9)])
  }
  let best
  for(const v of list)if(Math.abs(v[0]-feet)<.42&&(!best||Math.abs(v[0]-feet)<Math.abs(best[0]-feet)))best=v
  return best&&(best[1]?best[0]:false)
 }
 function foot(q,feetY){
  if(feetY>.9)return
  for(const f of feet){
   const dx=q[0]-f.a[0],dy=q[1]-f.a[1],l=dx*f.out[0]+dy*f.out[1]
   const wide=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),k=(dx*(f.b[0]-f.a[0])+dy*(f.b[1]-f.a[1]))/wide
   if(l<-.02||l>f.long||k<.0||k>wide)continue
   return l<.3?f.top:Math.max(0,f.top*(1-(l-.3)/(f.long-.3)))
  }
 }
 function steps(x,z,q,feetY){
  if(q[0]<12.75)return
  const h=stair?.(x,z)
  if(!(h===h)||h===undefined)return
  if(Math.abs(h-feetY)>1.1)return
  // 壁際と段の外へ体が出ないよう、左右に床があることを確かめる。
  for(const [a,b]of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
   const n=stair(x+a,z+b)
   if(n===n)continue
   const r=local(x+a,z+b)
   if(foot(r,0)===undefined&&!(r[0]<12.8&&r[1]>.5&&r[1]<2.05)&&!(inside(r,well)&&(r[0]-15.71)*.7+(r[1]-14.76)*.714<.1))return false
  }
  // 小刻みな段にも 22cm と 28cm の所がある。途中の高さを挟んで二度で上がる。観覧段の 33cm は越えない。
  const rise=h-feetY
  return Math.abs(rise)>.205&&Math.abs(rise)<.3?feetY+Math.sign(rise)*.2:h
 }
 return (x,z,eye)=>{
  if(x<-237.5||x>-205.5||z<-181.5||z>-148.5||!Number.isFinite(eye))return
  const q=local(x,z),y=eye-1.67
  if(y>4.3){
   const room=upper(q)
   if(room!==undefined)return room
  }
  const red=shaft(q,y)
  if(red!==undefined)return red
  const tread=y<5.4?steps(x,z,q,y):undefined
  if(tread!==undefined)return tread
  return foot(q,y)
 }
}

export function installHall({meshes,light,mobile}){
 const stair=treads(meshes)
 const removed=openShell(meshes)
 const make=finishes(light),prints=sheets(mobile)
 const outside=batch(),body=batch(),props=batch(),letters=batch(),murals=batch(),screens=batch()
 redStair(outside);footings(outside)
 shell(body)
 exhibits({body,props,letters,murals,screens,blueBend,greyBend,mascotBend,turn,ab2})
 const add=m=>{meshes.push(m);return m}
 add(outside.mesh(make.solid(),'赤い退出階段と吹抜け'))
 add(body.mesh(make.solid(),'二階の部屋と天井'))
 add(props.mesh(make.solid(),'ビー玉の機構と造形'))
 if(prints.text){add(letters.mesh(make.print(prints.text),'壁の掲示'));add(screens.mesh(make.print(prints.text,.9),'画面'))}
 if(prints.mural)add(murals.mesh(make.print(prints.mural,.34),'壁画'))
 return {floor:walkways(stair),dispose(){prints.dispose()},removed}
}
