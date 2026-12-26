// C17 インド館。大屋根リング側の二つの扉から入り、前室・遺産・工芸・宇宙・州・催事・物販まで歩ける館内。
// 会期中の写真と館内映像を照合した。寸法は躯体と扉が実測、間仕切りと展示品は写真比からの推定。
import * as T from './lib/three.module.min.js'
import {F,ROOM,COURT,MITHILA,COLUMNS,DOORS,local,level} from './hall-c17-plan.js'
import {M,builder,materials,lampTable} from './hall-c17-kit.js'
import {prints} from './hall-c17-prints.js'
import * as O from './hall-c17-objects.js'
const {PI,sin,cos,acos,sqrt,hypot,round,max,min}=Math
const plaster=0xcdb79c,orange=0xb8683a,floorWarm=0x9f6540,floorGrey=0xa3978a,wood=0x9a5a30,red=0x8a4526,dark=0x4a2a1c,black=0x1a1918,iron=0x232323,white=0xf0eee8
const H=4.7,TOP=6.62
const warm=[1.06,.78,.50],soft=[.92,.78,.60],cool=[.62,.72,.95]
// [a,高さ,d,照射角(-1で全周),[r,g,b],減衰]
const lamps=[]
lamps[ROOM.front]={calm:.16,ambient:[.50,.41,.33],wash:.56,top:H,daylight:.62,lamps:[[0,4.75,4.9,.05,[1.05,.92,.74],.045],[0,3.95,9.1,-1,[.72,.45,.24],.20],[0,.9,1.8,-1,[.62,.46,.28],.34],[-7.2,4.6,4.4,.1,[.86,.64,.42],.05],[7.2,4.6,4.4,.1,[.86,.64,.42],.05],[-5,4.6,1.6,.2,warm,.10],[5,4.6,1.6,.2,warm,.10]]}
lamps[ROOM.heritage]={ambient:[.42,.35,.33],wash:.72,top:H,lamps:[[-7.6,4.5,13.1,.1,[1.0,.74,.48],.06],[-8.3,2.3,11,-1,[.34,.24,.46],.10],[-6.2,4.5,10,.1,[.72,.56,.42],.07],[-8.6,4.5,9.0,.1,[.62,.48,.36],.10]]}
lamps[ROOM.bridge]={ambient:[.45,.40,.40],wash:.30,top:4.4,lamps:[[0,4.55,12.6,.0,[.60,.48,.42],.06],[-2.6,4.5,13.4,.1,[.66,.56,.50],.07],[2.6,4.5,13.4,.1,[.66,.56,.50],.07],[0,1.8,11.6,-1,[.28,.32,.48],.12]]}
lamps[ROOM.odop]={calm:.34,ambient:[.44,.36,.29],wash:.70,top:H,lamps:[[7.6,4.5,12.4,.1,[1.0,.76,.50],.05],[8.6,4.5,10.4,.1,[1.0,.78,.54],.06],[6.4,4.5,10.2,.2,[.6,.45,.32],.08],[9,4.5,13.2,.1,[.75,.56,.38],.08]]}
lamps[ROOM.innovation]={ambient:[.40,.37,.36],wash:.42,top:H,lamps:[[-7.6,4.6,18.4,.1,[.66,.55,.43],.05],[-5,4.6,17.2,.1,[.62,.52,.41],.06],[-6.5,4.6,21.8,.1,[.76,.64,.50],.05],[-8.8,2.2,19,-1,[.20,.34,.56],.10],[-8,3.3,22.4,.2,[.62,.56,.48],.14]]}
lamps[ROOM.vista]={ambient:[.42,.38,.36],wash:.40,top:4.4,lamps:[[0,4.1,18.6,.2,[.60,.50,.38],.05],[-2.2,4.1,19.6,.2,[.72,.55,.38],.09],[2.2,4.1,19.6,.2,[.72,.55,.38],.09],[0,2.1,17.4,-1,[.20,.28,.46],.12],[0,4.1,21.4,.2,[.72,.60,.46],.07]]}
lamps[ROOM.state]={ambient:[.44,.39,.34],wash:.50,top:H,lamps:[[7.6,4.6,18,.1,[.84,.68,.50],.05],[5,4.6,17.2,.1,[.72,.57,.42],.06],[7.4,4.6,15.8,.1,[.8,.62,.44],.09],[7,4.6,22,.1,[.74,.62,.48],.06],[9,2.2,19,-1,[.18,.30,.36],.12]]}
lamps[ROOM.passage]={ambient:[.44,.40,.37],wash:.36,top:H,lamps:[[-1.6,4.6,22.8,.1,[.70,.60,.48],.05],[2.6,4.6,22.8,.1,[.70,.60,.48],.05],[-4.4,4.6,22.4,.1,[.5,.44,.36],.07]]}
lamps[ROOM.hall]={calm:.25,ambient:[.33,.30,.28],wash:.24,top:4.6,lamps:[[-.2,4.9,28,.0,[.62,.54,.42],.04],[-.2,4.9,34,.0,[.86,.70,.48],.05],[-3.7,2.6,27,-1,[.44,.28,.14],.5],[3.4,2.6,27,-1,[.44,.28,.14],.5],[-.2,2.9,36.6,-1,[.20,.32,.38],.08],[-.2,4.9,25.4,.1,[.5,.44,.35],.07]]}
// 舞台だけの灯。展示・上映の時に床へ三つの光だまりを落とす（2025年5月21日と8月13日の写真）。公演時の赤い照明は入れない。
const pools=[[-1.73,33.7,1.9],[-.02,33.55,1.75],[1.69,33.95,2.0]]
lamps[ROOM.stage]={calm:.25,ambient:[.33,.30,.28],wash:.24,top:4.6,lamps:[[-.2,4.9,28,.0,[.62,.54,.42],.04],[-.2,4.9,34,.0,[.86,.70,.48],.05],[-.2,2.9,36.6,-1,[.20,.32,.38],.08],...pools.map(([a,d,p])=>[a,4.72,d,.982,[p,p*.88,p*.66],.02])]}
lamps[ROOM.ministry]={ambient:[.42,.38,.34],wash:.46,top:4.1,lamps:[[-7,3.9,27,.1,[.80,.66,.50],.06],[-5.2,3.9,25,.1,[.62,.52,.40],.09],[-9,2.1,27,-1,[.16,.28,.40],.14],[-7,3.9,30.2,.1,[.60,.48,.36],.10]]}
lamps[ROOM.rear]={ambient:[.50,.46,.41],wash:.46,top:4.1,lamps:[[7.2,3.9,27.6,.0,[.86,.75,.60],.05],[5,3.9,26,.1,[.66,.58,.46],.07],[8.8,2,27.8,-1,[.18,.24,.36],.14],[5.4,3.9,30,.1,[.64,.56,.45],.08]]}
lamps[ROOM.lane]={ambient:[.54,.49,.43],wash:.30,top:4.3,lamps:[[4.8,4.1,33,.0,[.74,.63,.48],.07],[4.8,4.1,36.6,.0,[.74,.63,.48],.07],[4.8,4.1,40.2,.0,[.74,.63,.48],.07]]}
lamps[ROOM.shop]={calm:.08,ambient:[.50,.41,.31],wash:.46,top:3.5,lamps:[[7.6,3.3,34,.0,[.92,.70,.44],.07],[7.6,3.3,36.8,.0,[.92,.70,.44],.07],[9.2,3.2,35.4,.1,[.60,.44,.28],.12],[8,3.2,38,.1,[.60,.44,.28],.12]]}
lamps[ROOM.niche]={calm:0,ambient:[1.02,.72,.42],lamps:[]}
lamps[ROOM.porch]={ambient:[.5,.5,.5],lamps:[]}

function hollow(mesh){
  // 閉じた扉の面だけを縮退させる。面数は、屋上の切り分けが参照するため変えない。
  const g=mesh.geometry,index=g.index.array,faces=[19250,19251,19280,19281],p=g.attributes.position.array
  for(const f of faces)for(let j=0;j<3;j++){
    const i=index[f*3+j]*3,[a,d]=local(p[i],p[i+2])
    if(Math.abs(d-.28)>.03||p[i+1]>3.2||Math.abs(Math.abs(a)-4.49)>1.62)throw Error('インド館の扉面が一致しません '+f)
  }
  const saved=faces.map(f=>Array.from(index.slice(f*3,f*3+3)))
  for(const f of faces)index[f*3+1]=index[f*3+2]=index[f*3]
  g.index.needsUpdate=true
  return ()=>{faces.forEach((f,i)=>index.set(saved[i],f*3));g.index.needsUpdate=true}
}
export function installHall({meshes,light,renderer,mobile,terrainMap}){
  const shell=meshes.find(m=>m.userData.label==='3-32-0')
  if(!shell||shell.geometry.index.count!==19670*3)throw Error('インド館の躯体を確認できません')
  const {canvas,slots}=prints(mobile),print=new T.CanvasTexture(canvas),lamp=lampTable(lamps)
  print.anisotropy=mobile?2:8
  // 転送が済んだら手元の画布を手放す。
  print.onUpdate=()=>{print.onUpdate=null;canvas.width=canvas.height=1}
  const mat=materials(light,print,lamp),k=builder(slots,mat.solid,mat.clear),s=builder(slots,mat.solid,mat.clear)
  furnish(k,s,mobile)
  const restore=hollow(shell)
  const own=[...k.meshes,...s.meshes];meshes.push(...own)
  let gone=false
  return {
    meshes:own,
    floor(x,z,eye){
      const [a,d]=local(x,z)
      if(Math.abs(a)>10.2||d< -1.7||d>43.4)return undefined
      if(Number.isFinite(eye)&&(eye>F+4.4||eye<F-1))return undefined
      const ground=d<-.62?terrainMap?.ground?.(x,z):0
      return level(a,d,Number.isFinite(ground)?ground:0)
    },
    update(){},
    // 形と材質は区画のメッシュと一緒に解放される。ここでは共有の画像二枚を返す。
    dispose(){if(gone)return;gone=true;restore();print.dispose();lamp.dispose()}
  }
}
export function furnish(k,s,mobile){
  if(mobile)k.detail(.68)
  const zone=(name,rooms)=>{rooms();k.emit(name);s.emit(name+'の影とガラス',true)}
  zone('前室',()=>front(k,s,mobile));zone('中間帯',()=>middle(k,s,mobile));zone('奥の展示',()=>back(k,s,mobile));zone('催事と会議',()=>rear(k,s,mobile));zone('物販',()=>shop(k,s,mobile))
}
const seal=(k,a0,a1,d0,d1,y,h,room)=>{k.wall(a0,d0,a1,d0,y,h,black,M.dark);k.wall(a0,d1,a1,d1,y,h,black,M.dark);k.wall(a0,d0,a0,d1,y,h,black,M.dark);k.wall(a1,d0,a1,d1,y,h,black,M.dark)}
const inRoom=(k,s,r)=>{k.room(r);s.room(r)}
const ground=(k,a,b,d,e,c,m=M.plank,x=0)=>k.quad([a,0,d],[b,0,d],[b,0,e],[a,0,e],c,m,{uv:[a+20,d,b+20,e],x})
const lid=(k,a,b,d,e,y,c=black,m=M.dark)=>k.quad([a,y,d],[b,y,d],[b,y,e],[a,y,e],c,m,{uv:[a,d,b,e]})
const skirting=(k,a,d,b,e,c=0x2c2420,h=.10)=>{const L=hypot(b-a,e-d),x=(e-d)/L*.012,z=-(b-a)/L*.012;for(const t of [-1,1])k.quad([a+t*x,0,d+t*z],[b+t*x,0,e+t*z],[b+t*x,h,e+t*z],[a+t*x,h,d+t*z],c,M.flat)}
// 間仕切り。左官の面と、床際の濃い幅木。
function partition(k,a,d,b,e,h=H,holes=[],c=plaster,o={}){
  k.wall(a,d,b,e,0,h,c,o.m??M.plaster,holes,{z:round(h*20)})
  if(o.skirt!==false){const L=hypot(b-a,e-d),cut=holes.filter(q=>q[2]<.05).sort((p,q)=>p[0]-q[0]);let from=0;for(const q of [...cut,[L,L]]){if(q[0]-from>.02)skirting(k,a+(b-a)*from/L,d+(e-d)*from/L,a+(b-a)*q[0]/L,d+(e-d)*q[0]/L);from=q[1]}}
}
// 円花を連ねた木彫の戸枠。両縁に豆電球が走る。
function portal(k,l,r,top,d,yaw,mobile,arch=true){
  const w=.34,z=yaw?1:-1,n=mobile?9:12,c=0xb48c66,f=0x9c6c49
  k.at((l+r)/2,0,d,yaw,()=>{
    const h=(r-l)/2,bar=(x0,x1,y0,y1)=>{k.box(x0,x1,y0,y1,-.075,0,f,M.clay)}
    bar(-h-w,-h,0,top+w);bar(h,h+w,0,top+w);bar(-h,h,top,top+w)
    const up=round(top/w),across=round(2*h/w)
    for(const s of [-1,1])for(let i=0;i<=up;i++){const y=(i+.5)*(top+w)/(up+1);O.rosette(k,s*(h+w/2),y,-.076,.128,c,n);k.box(s*(h+w/2)-w/2+.03,s*(h+w/2)+w/2-.03,y+(top+w)/(up+1)/2-.006,y+(top+w)/(up+1)/2+.006,-.084,-.075,0x6f4226,M.flat)}
    for(let i=0;i<across;i++)O.rosette(k,-h+(i+.5)*2*h/across,top+w/2,-.076,.128,c,n)
    const L=top+w,strip=(p,q,r,s,u)=>k.quad(p,q,r,s,0x6b3f22,M.bulbs,{uv:[0,0,u,.055]})
    for(const s of [-1,1])for(const x of [.03,w-.03]){const y=x<.1?top+.03:L-.03;strip([s*(h+x)-.024,0,-.086],[s*(h+x)-.024,y,-.086],[s*(h+x)+.024,y,-.086],[s*(h+x)+.024,0,-.086],y)}
    strip([-h-.03,top+.006,-.086],[h+.03,top+.006,-.086],[h+.03,top+.054,-.086],[-h-.03,top+.054,-.086],2*h+.06);strip([-h-w+.03,L-.054,-.086],[h+w-.03,L-.054,-.086],[h+w-.03,L-.006,-.086],[-h-w+.03,L-.006,-.086],2*h+2*w-.06)
    if(arch)for(const s of [-1,1]){const e=[[h,top-.98],[h-.06,top-.94],[h-.05,top-.86],[h-.12,top-.78],[h-.10,top-.68],[h-.19,top-.60],[h-.18,top-.49],[h-.30,top-.42],[h-.32,top-.31],[h-.46,top-.27],[h-.50,top-.17],[h-.66,top-.14],[h-.70,top-.05],[h-.86,top-.04],[h-.86,top],[h,top]];k.plate(e.map(([x,y])=>[s*x,y]),-.05,.03,0xa36b41,M.wood)}
  })
}
// 露出天井。黒い面の下に梁、螺旋管、線状の灯。
function openCeiling(k,a0,a1,d0,d1,o={}){
  lid(k,a0,a1,d0,d1,TOP);const steel=0x4b525c,q=O.seeded(o.seed||3)
  for(let d=d0+1.1;d<d1;d+=2.35){for(const y of [5.72,6.38])k.box(a0,a1,y,y+.07,d-.035,d+.035,steel,M.flat,{under:1});for(let a=a0;a<a1-1;a+=1.4){k.rod([a,5.75,d],[a+.7,6.42,d],.02,steel,M.flat,4);k.rod([a+.7,6.42,d],[a+1.4,5.75,d],.02,steel,M.flat,4)}}
  for(const [a,r] of o.ducts||[]){k.tube([[a,5.86,d0+.1],[a,5.86,d1-.1]],r,12,0xa9adb0,M.metal);for(let d=d0+.6;d<d1;d+=.9)k.lathe(a,0,d,[],3,0)}
  for(const [a,b,d,e] of o.lines||[])k.beam([a,5.18,d],[b,5.18,e],.055,.05,0xfff1d6,M.glow,{power:.60});for(const [a,b,d,e] of o.tracks||[]){k.beam([a,4.98,d],[b,4.98,e],.035,.03,0x17181a);const L=hypot(b-a,e-d),n=max(2,round(L/1.1));for(let i=0;i<n;i++){const t=(i+.5)/n;O.trackLight(k,a+(b-a)*t,4.97,d+(e-d)*t,q()*6.28,.35+.35*q())}}
}
const lit=(k,name,a,y,d,w,h,yaw,power=.5,frame=0x17181b,edge=.035)=>k.at(a,y,d,yaw,()=>{k.box(-w/2-edge,w/2+edge,-h/2-edge,h/2+edge,-.05,0,frame,M.flat,{under:1});k.sheet(name,0,0,-.054,w,h,0,M.screen,{power})})
const sign=(k,name,a,y,d,yaw,w=1.02)=>k.at(a,y,d,yaw,()=>{k.box(-w/2,w/2,-w*.157,w*.157,-.05,0,0x8f2417,M.flat,{under:1});k.sheet(name,0,0,-.053,w,w*.3125,0,M.screen,{power:.52})})
const letters=(k,s,name,a,y,d,w,h,yaw,c=0xffffff)=>s.at(a,y,d,yaw,()=>{s.sheet(name,.006,-.008,-.004,w,h,0,M.glass,{power:0,x:1,c:0x000000});s.sheet(name,0,0,-.022,w,h,0,M.glass,{power:0,x:1,c})})
const glassBox=(k,s,a0,a1,y,h,d0,d1)=>{s.box(a0,a1,y,h,d0,d1,0xe6eff0,M.glass,{power:.08});for(const a of [a0,a1])for(const d of [d0,d1])k.box(a-.004,a+.004,y,h,d-.004,d+.004,0xb7c3c3,M.metal)}
const post=(k,a,d,w,y,h,c=wood)=>k.box(a-w/2,a+w/2,y,h,d-w/2,d+w/2,c,M.wood)

function emblem(k,s){
  // 弧の壁の中央。銅色の板に、三色の線状灯で描く樹の館章と文字。
  k.at(0,2.62,10.60,0,()=>{
    k.box(-.62,.62,-.92,.92,-.012,.012,0xb55a34,M.plaster,{under:1});for(const x of [-.56,.56])for(const y of [-.86,0,.86])k.ball([x,y,-.018],.014,7,0xd9c08a,M.metal)
    const tube=(pts,c)=>k.tube(pts,.0085,5,c,M.glow,{power:.60}),yellow=0xfff0a0,blue=0xa8dcff,green=0x9af0c0
    const petal=(x,y,t,L,w,c)=>{const p=[];for(let i=0;i<=12;i++){const u=i/12,side=u<.5?-1:1,v=u<.5?u*2:2-u*2,r=side*w*sin(PI*v)**.9;p.push([x+sin(t)*L*v+cos(t)*r,y+cos(t)*L*v-sin(t)*r,-.045])}tube(p,c)}
    const tint=t=>t<-.62?yellow:t>.62?green:blue
    for(let i=0;i<11;i++){const t=(i-5)*.325;petal(sin(t)*.30,.34+cos(t)*.30,t,.17,.043,tint(t))}
    for(let i=0;i<8;i++){const t=(i-3.5)*.38;petal(sin(t)*.155,.34+cos(t)*.155,t,.155,.040,tint(t))}
    for(let i=-3;i<4;i++){const t=i*.36,c=i<-1?yellow:i>1?green:blue;tube(O.bend([[i*.014,-.06,-.045],[i*.016,.18,-.045],[sin(t)*.16,.34+cos(t)*.15,-.045]],7),c)}
    for(const [x,c] of [[-1,yellow],[1,green]]){tube([[x*.055,-.075,-.045],[x*.24,-.075,-.045]],c);tube([[x*.09,.185,-.045],[x*.33,.185,-.045]],c);for(let i=0;i<4;i++)tube([[x*(.13+i*.055),.185,-.045],[x*(.13+i*.055),.185-.10+.018*i,-.045]],c)}
  })
  // 文字は板から浮いた切り文字。わずかにずらして重ね、厚みを出す。
  s.sheet('emblem',.003,2.146,10.582,1.12,.84,0,M.glass,{power:0,x:1});s.sheet('emblem',0,2.15,10.572,1.12,.84,0,M.glass,{power:0,x:1})
}
function front(k,s,mobile){
  inRoom(k,s,ROOM.front)
  ground(k,-9.86,9.86,.28,8.2,floorWarm,M.plank,1)
  const chord=4.77;for(let i=0;i<16;i++){const a=-chord+2*chord*i/16,b=-chord+2*chord*(i+1)/16,e=x=>4.9+sqrt(max(0,5.8*5.8-x*x));k.quad([a,0,8.2],[b,0,8.2],[b,0,e(b)],[a,0,e(a)],floorWarm,M.plank,{uv:[a+20,8.2,b+20,e((a+b)/2)],x:1})}
  // 前壁。二つの扉と、その間の菩提樹。
  partition(k,-9.86,.42,9.86,.42,H,[[-6.02+9.86,-2.93+9.86,0,3.08],[2.95+9.86,6.04+9.86,0,3.08]])
  for(const [l,r] of [DOORS.left,DOORS.right]){for(const a of [l,r])k.quad([a,0,.26],[a,0,.43],[a,3.08,.43],[a,3.08,.26],plaster,M.plaster,{z:94});k.quad([l,3.08,.26],[r,3.08,.26],[r,3.08,.43],[l,3.08,.43],plaster,M.plaster);portal(k,l-.03,r+.03,3.10,.42,PI,mobile,false);for(let i=0;i<7;i++)k.at(l+.35+i*(r-l-.7)/6,3.74,.43,PI,()=>O.rosette(k,0,0,0,.10,0xc09468,mobile?8:12))}
  for(const [a,b] of [[-1,-1],[1,1]])partition(k,a*9.86,.42,a*9.86,8.2)
  for(const x of [-1,1]){const at=(p,q)=>x<0?[p,q]:[-q,-p];const [l,r]=at(-9.86,-4.77),[u,v]=at(-9.35,-6.55);partition(k,l,8.2,r,8.2,H,[[u-l,v-l,0,2.95]]);portal(k,u,v,2.95,8.2,0,mobile);for(const a of [u,v])k.quad([a,0,8.2],[a,0,8.5],[a,2.95,8.5],[a,2.95,8.2],0x9d643b,M.wood);k.quad([u,2.95,8.2],[v,2.95,8.2],[v,2.95,8.5],[u,2.95,8.5],0x9d643b,M.wood)}
  sign(k,'signOneness',-5.65,1.98,8.19,0,.92)
  k.arc(0,COURT.d,COURT.inner,-.9655,.9655,0,H,orange,M.plaster,{n:36,z:94});k.arc(0,COURT.d,COURT.inner-.012,-.9655,.9655,0,.1,0x33251e,M.flat,{n:30})
  openCeiling(k,-9.9,9.9,.36,8.35,{seed:5,ducts:[[-7.6,.19],[7.9,.19]],lines:[[-9.2,-5.6,2.3,2.3],[5.6,9.2,2.3,2.3],[-9.2,-6.4,6.4,6.4],[6.4,9.2,6.4,6.4]],tracks:[[-8.6,-8.6,1.4,7.2],[8.5,8.5,1.4,7.2],[-5.4,-2.4,1.2,1.2],[2.4,5.4,1.2,1.2]]});lid(k,-5.2,5.2,8.35,11.2,TOP)
  k.wall(-9.88,.38,9.88,.38,H,TOP,black,M.dark);for(const a of [-9.88,9.88])k.wall(a,.36,a,8.4,H,TOP,black,M.dark)
  // 天窓に見立てた円い発光面と、放射状の木の梁。
  k.lathe(0,0,4.9,[[0,4.78],[1.32,4.78]],40,0xfff6e2,M.glow,{power:.60});k.lathe(0,0,4.9,[[1.32,4.74],[1.40,4.74],[1.40,5.02],[1.30,5.02]],40,0xb98a45,M.wood)
  for(let i=0;i<30;i++){const t=(i+.5)*2*PI/30,e=[sin(t)*5.55,5.02,4.9-cos(t)*5.55];if(e[2]<.6){const f=(4.9-.6)/(5.55*cos(t));e[0]*=f;e[2]=.6}k.beam([sin(t)*1.38,4.90,4.9-cos(t)*1.38],e,.055,.13,0x7d4a2b,M.wood)}
  k.lathe(0,0,4.9,[[3.0,4.99],[3.0,5.05],[3.06,5.05],[3.06,4.99]],48,0x6e3f24,M.wood)
  for(const [a,d] of COLUMNS){O.pillar(k,a,d,4.86);O.shadow(s,a,d,.55)}
  O.basinAndCanals(k)
  // 菩提樹と、弧を描く木の台。
  k.curb(0,.42,2.02,2.28,-1.42,1.42,0,.72,0xa86233,M.wood,{top:0xb8743f});k.curb(0,.42,1.98,2.32,-1.42,1.42,.72,.77,0x8a4b28,M.wood);k.ring(0,.42,.50,0,2.03,-1.55,1.55,0x5a4633,M.clay,{n:26});O.bodhi(k,0,1.12,mobile)
  for(let i=0;i<5;i++){const t=(i-2)*.52;k.lathe(sin(t)*1.55,.5,.42+cos(t)*1.55,[[.05,0],[.06,.09],[0,.07]],10,0xfff0cc,M.glow,{power:.62})}
  O.elephant(k,1.62,.77,1.78,.7,.42,0x6d3b22,0x59301c,M.wood);O.plant(k,-1.5,1.55,{kind:'fern',h:0,y:.5,size:.7,seed:61})
  s.at(2.42,1.95,.50,PI,()=>{s.box(-.46,.46,-.33,.33,-.012,.012,0xdfe6e4,M.glass,{power:.12});s.sheet('bodhi',0,0,-.016,.88,.63,0,M.glass,{power:0,x:1})});for(const x of [-.41,.41])for(const y of [-.28,.28])k.at(2.42+x,1.95+y,.47,0,()=>k.lathe(0,-.05,0,[[.014,0],[.014,.05],[0,.05]],8,0xc9a04c,M.metal),{pitch:PI/2})
  // 受付。弧の台、両端の銀の象、館章と吊り灯。
  const n=.80;k.curb(0,4.9,4.50,4.98,-n,n,.08,1.02,0x6b3a20,M.wood,{n:26});k.curb(0,4.9,4.46,5.04,-n-.012,n+.012,1.02,1.08,0x57301c,M.wood,{n:26});k.arc(0,4.9,4.56,-n,n,0,.08,black,M.flat)
  for(let i=0;i<17;i++){const t=-n+.05+i*(2*n-.10)/16;k.at(sin(t)*4.495,0,4.9+cos(t)*4.495,-t,()=>{if(i%2){k.box(-.17,.17,.16,.94,-.018,.004,0x7a4426,M.wood);k.box(-.12,.12,.22,.88,-.026,-.018,0x63351d,M.wood)}else k.box(-.035,.035,.08,1.02,-.03,.004,0x5a311c,M.wood)})}
  O.elephant(k,-2.85,1.08,8.62,2.05,.78);O.elephant(k,2.85,1.08,8.62,-2.05,.78)
  for(let i=0;i<4;i++)O.elephant(k,-1.75+i*.19,1.08,9.18+i*.05,-1.7,.155,[0x8c2230,0x9c2734,0x7f1d2c,0xa03040][i],0xe0b85a,M.flat)
  O.frame(k,'mini4',-.55,1.20,9.36,.30,.22,0,{pitch:.5,color:0x5a3220});O.frame(k,'mini1',.62,1.20,9.36,.30,.22,0,{pitch:.5,color:0x5a3220});for(const t of [-.42,.42])k.at(sin(t)*4.78,1.08,4.9+cos(t)*4.78,-t+PI,()=>{k.box(-.24,.24,.10,.42,-.015,.015,0x17181a);k.box(-.03,.03,0,.12,-.01,.02,0x17181a);k.box(-.10,.10,0,.012,-.07,.07,0x17181a)})
  k.curb(0,4.9,4.72,4.86,-.66,.66,3.92,4.10,0x7a4225,M.wood,{n:24});k.ring(0,4.9,3.915,4.74,4.84,-.655,.655,0xffeccb,M.glow,{power:.60,n:24});for(const t of [-.5,0,.5])k.rod([sin(t)*4.79,4.1,4.9+cos(t)*4.79],[sin(t)*4.79,TOP,4.9+cos(t)*4.79],.006,0x222222,0,4)
  emblem(k,s)
  O.beltPosts(k,[[-1.1,2.62],[-1.72,3.55],[-1.88,4.9],[-1.72,6.25],[-.62,7.4],[-.62,8.6]]);O.beltPosts(k,[[1.1,2.62],[1.72,3.55],[1.88,4.9],[1.72,6.25],[.62,7.4],[.62,8.6]]);k.sheet('noentry',-1.88,.62,4.9,.21,.30,-PI/2,M.print);k.sheet('noentry',1.88,.62,4.9,.21,.30,PI/2,M.print)
  // マユールの掲示。木の画架に立てる。
  k.at(-5.2,0,7.62,0,()=>{for(const x of [-.30,.30])k.beam([x,0,-.13],[x*.55,1.72,.04],.045,.022,0xc9a06a,M.wood);k.beam([0,0,.36],[0,1.6,.05],.04,.022,0xc9a06a,M.wood);k.box(-.40,.40,.50,.535,-.15,-.05,0xc9a06a,M.wood);k.box(-.30,.30,.24,.27,-.12,-.09,0xc9a06a,M.wood);k.at(0,1.10,-.075,0,()=>{k.box(-.37,.37,-.565,.565,0,.012,0xe9ecf2);k.sheet('mayur',0,0,-.004,.73,1.12)},{pitch:.075});O.plant(k,-.62,.2,{kind:'broad',seed:21,size:.75,r:.17,color:0xe7e5df,mat:M.flat})})
  k.at(-5.2,.54,7.50,0,()=>{const b=0x1c65a8;k.ball([0,.10,0],[.052,.075,.048],12,b,M.cloth);k.ball([0,.215,-.01],[.036,.038,.034],10,b,M.cloth);for(let i=-1;i<2;i++)k.rod([0,.24,0],[i*.022,.288,.004],.008,0x174f86,M.cloth,5);for(const x of [-1,1]){k.ball([x*.062,.11,0],[.022,.05,.026],8,0xe8922d,M.cloth);k.ball([x*.013,.222,-.04],.010,6,white);k.ball([x*.013,.222,-.049],.005,5,0x111111);k.ball([x*.024,.012,-.018],[.018,.012,.026],7,0xf0a02c,M.cloth)}k.rod([0,.205,-.042],[0,.198,-.062],.007,0xf0a52c,M.cloth,5)});O.shadow(s,-5.2,7.62,.55,.45)
  lounge(k,s,mobile);odopLounge(k,s,mobile)
}
function lounge(k,s){
  // 左の外壁。赤い絣、黒と橙の縞、木の枠に納めた大画面。
  const tile=(name,d0,d1,y0,y1,z,size)=>{const n=max(1,round((d1-d0)/size)),m=max(1,round((y1-y0)/size));for(let i=0;i<n;i++)for(let j=0;j<m;j++)k.sheet(name,z,y0+(j+.5)*(y1-y0)/m,d0+(i+.5)*(d1-d0)/n,(d1-d0)/n,(y1-y0)/m,PI/2)}
  tile('jaliwall',4.3,6.9,.35,4.35,-9.835,.92);tile('oval',1.6,4.3,.35,4.35,-9.835,.90);tile('ikat',2.35,6.15,.45,4.15,-9.815,.94);tile('stripe',6.02,6.72,.75,3.75,-9.79,.70);tile('stripe',1.98,2.62,.75,3.75,-9.79,.70)
  k.at(-9.80,2.28,4.30,PI/2,()=>{for(const x of [-1,1])k.box(x>0?1.55:-1.69,x>0?1.69:-1.55,-1.06,1.06,-.13,.02,0xa9632f,M.wood);for(const y of [-1,1])k.box(-1.69,1.69,y>0?.92:-1.06,y>0?1.06:-.92,-.13,.02,0xa9632f,M.wood);k.sheet('lounge',0,0,-.05,3.1,1.84,0,M.screen,{power:.46})})
  O.sofa(k,-9.28,4.30,PI/2,2.0,{open:true,color:0xd6d6d2,pads:[[-.68,'cushion'],[-.16,'cushion'],[.36,'cushion']]});O.shadow(s,-9.25,4.30,.62,1.4,0,.5,false)
  k.at(-7.55,0,4.55,0,()=>O.roundTable(k,0,0,.44,.46,0xc79a68,{mat:M.wood,base:0x7c4a2a}),{scale:[.86,1,1.18]});O.stoneHead(k,-7.60,.46,4.28,1.25,.96);O.plant(k,-7.46,4.86,{kind:'fern',r:.07,h:.09,y:.46,size:.32,seed:33});k.tube(O.bend([[-7.30,.50,4.50],[-7.24,.56,4.64],[-7.30,.52,4.82]],5),[.03,.05,.045,.04,.03,.012],7,0x9a7440,M.clay);O.shadow(s,-7.55,4.55,.55)
  O.dancer(k,-9.35,.0,7.32,1.25,1.02);k.box(-9.86,-9.08,0,.20,5.95,6.95,0x8a4a28,M.wood);O.plant(k,-9.55,6.18,{kind:'broad',seed:8,h:.24,y:.2,size:.95});O.plant(k,-9.40,6.72,{kind:'fern',seed:9,h:.20,y:.2,size:.8});O.plant(k,-9.42,2.62,{kind:'broad',seed:11,size:.85});O.plant(k,-9.45,1.12,{kind:'broad',seed:12,r:.24,size:1.15});O.plant(k,-9.05,1.62,{kind:'fern',seed:14,size:.7});O.shadow(s,-9.4,1.2,.5)
  for(const [a,d] of [[-6.45,.72],[-7.05,1.05]])O.plant(k,a,d,{kind:a<-6.5?'broad':'sword',seed:round(a*-7),r:.19,size:.8})
}
function odopLounge(k,s,mobile){
  // 右の外壁。麻布張りに木の縦桟と棚、菱形の画面、ガラスの陳列台。
  const at=(d,fn)=>k.at(9.84,0,d,-PI/2,fn),cane=0xd6c6a6
  const both=fn=>k.mirror(4.32,()=>s.mirror(4.32,fn));both(()=>{
  k.quad([9.835,.12,1.25],[9.835,.12,7.0],[9.835,4.3,7.0],[9.835,4.3,1.25],cane,M.cane,{x:1});for(const d of [1.25,2.28,3.02,5.62,6.30,7.0])k.box(9.72,9.84,0,4.3,d-.045,d+.045,0x8d4e2c,M.wood);k.box(9.70,9.84,4.28,4.38,1.2,7.05,0x8d4e2c,M.wood)
  for(const [d,ys] of [[1.76,[.62,1.22,1.86,2.62,3.35]],[2.65,[1.10,1.86,2.62]],[5.96,[1.36,2.62,3.25]],[6.65,[1.36,2.05,2.95]]])for(const y of ys)k.box(9.40,9.84,y,y+.04,d-.42,d+.42,0x9a5631,M.wood)
  // 棚の品。公式の展示品一覧にある像、壺、籠、灯具、木彫。
  for(const z of [-.13,.13])O.figurine(k,9.58,2.66,2.65+z,.50,O.palette.silver,{n:7,yaw:-PI/2});O.vessel(k,9.58,1.90,2.65,'bottle',1.05,0xc9a468,M.gild);O.vessel(k,9.58,1.14,2.65,'lamp',.95,0x2d2926,M.gild);k.ball([9.57,1.42,2.65],[.11,.03,.11],10,0x2d2926,M.gild)
  for(const [i,d] of [[0,1.55],[1,1.92]]){O.frame(k,'mini'+(i+2),9.72,2.10,d,.22,.30,-PI/2);k.lathe(9.55,1.26,d,[[.10,0],[.055,.30],[0,.30]],14,[0xd8d0c0,0xd98a35][i],M.cloth,{flute:12,depth:.05})}k.lathe(9.55,.66,1.62,[[.235,0],[.215,.16],[.14,.42],[.095,.46]],mobile?24:36,0xf0ebdf,M.cloth,{flute:18,depth:.14});k.lathe(9.55,1.10,1.62,[[.10,0],[.105,.05],[.09,.075],[0,.078]],16,0xd99a2b,M.cloth);O.figurine(k,9.55,.0,1.75,.52,O.palette.brass,{n:8,seated:true,halo:true,yaw:-PI/2});for(const d of [1.52,1.96])k.box(9.48,9.66,2.66,2.86,d-.09,d+.09,[0xb63c78,0xb9a15c][d>1.7?1:0],M.crate);k.box(9.46,9.68,3.39,3.60,1.6,1.9,0xc04a86,M.crate)
  for(const z of [-.09,.09])k.at(9.56,2.98,6.65+z,-PI/2,()=>k.plate([[-.06,0],[.06,0],[.07,.10],[.03,.18],[.06,.28],[.0,.36],[-.06,.28],[-.03,.16]],-.02,.02,0x2c2624,M.gild));k.lathe(9.57,2.09,6.50,[[.09,0],[.06,.34],[0,.34]],14,0xe4dfd2,M.cloth);k.lathe(9.57,2.09,6.78,[[.075,0],[.05,.24],[0,.24]],14,0xd7a0a4,M.cloth);k.box(9.46,9.68,3.29,3.45,5.85,6.12,0xb23a72,M.crate);O.nandi(k,9.52,1.40,6.22,-1.0,.95);for(const [d,y] of [[6.56,-1.45],[6.84,-1.75]])O.jewelBox(k,9.56,1.40,d,y);O.frame(k,'ikat',9.68,2.0,5.95,.62,1.02,-PI/2,{color:0x7a2b2a,t:.05})
  })
  at(4.32,()=>{const r=1.02,b=.10;k.at(0,2.62,-.05,0,()=>{const S=r*Math.SQRT2/2;for(const x of [-1,1]){k.box(x>0?S:-S-b,x>0?S+b:-S,-S-b,S+b,-.16,.04,0x8d4e2c,M.wood);k.box(-S,S,x>0?S:-S-b,x>0?S+b:-S,-.16,.04,0x8d4e2c,M.wood)}},{roll:PI/4});const u=k.slots.diamond,U=t=>u[0]+(u[2]-u[0])*t,V=t=>u[1]+(u[3]-u[1])*t,z=-.10,p=[[0,2.62-r,z],[r,2.62,z],[0,2.62+r,z],[-r,2.62,z]];const i=k.point(p[0],[0,0,-1],U(.5),V(0),0xffffff,M.screen,.52);k.point(p[1],[0,0,-1],U(1),V(.5),0xffffff,M.screen,.52);k.point(p[2],[0,0,-1],U(.5),V(1),0xffffff,M.screen,.52);k.point(p[3],[0,0,-1],U(0),V(.5),0xffffff,M.screen,.52);k.tri(i,i+1,i+2,i,i+2,i+3)})
  // 陳列台。下は木の引出し、上はガラスの箱に小さな工芸品。
  both(()=>{
  k.box(8.72,9.32,.06,.84,3.28,5.30,0x99542d,M.wood);k.box(8.76,9.28,0,.06,3.32,5.26,black);for(let i=0;i<4;i++){const d=3.30+i*.50;k.box(8.708,8.72,.12,.42,d+.015,d+.485,0x874724,M.wood);k.box(8.708,8.72,.46,.80,d+.015,d+.485,0x874724,M.wood);k.box(8.704,8.72,.40,.465,d+.015,d+.485,0xc7a877,M.cane,{x:1})}k.box(8.70,9.34,.84,.87,3.26,5.32,0xd8cbb4,M.stone);glassBox(k,s,8.74,9.30,.87,1.14,3.32,5.26)
  k.at(9.05,1.04,3.62,-PI/2,()=>k.lathe(0,0,0,[[0,0],[.13,.004],[.135,.012],[0,.012]],20,0x3a5fa6,M.marble),{pitch:-PI/2+.25});// 花の刺繍布の上に、漆の蓋物と蓋、文箱、木の櫛。硝子の上には椰子の殻と縄の工芸。
  {const u=k.slots.crewel;k.quad([8.82,.876,3.86],[8.82,.876,5.00],[9.24,.876,5.00],[9.24,.876,3.86],0xffffff,M.print,{uv:u});for(const [d,e] of [[3.86,-1],[5.00,1]])for(let i=0;i<14;i++)k.quad([8.825+i*.03,.875,d],[8.835+i*.03,.875,d],[8.838+i*.03,.873,d+e*.045],[8.830+i*.03,.873,d+e*.045],0xefebdf,M.cloth)}
  k.lathe(8.98,.88,4.50,[[.045,0],[.06,.012],[.095,.05],[.10,.075],[.085,.10],[.10,.125],[.094,.125],[.078,.10],[.03,.03],[0,.03]],18,0x4b3a1e,M.gild,{flute:12,depth:.05});k.lathe(8.97,.88,4.78,[[.10,0],[.098,.012],[.06,.045],[.02,.062],[.014,.075],[0,.088]],18,0x6a3a20,M.gild,{flute:12,depth:.05});k.box(8.88,9.04,.88,.905,4.02,4.24,0xb58d43,M.gild);k.box(8.876,9.044,.905,.912,4.016,4.244,0x8d6a2e,M.gild)
  for(const [a,d,y] of [[8.90,5.09,.5],[8.99,5.16,.2]])k.at(a,.878,d,y,()=>{k.box(-.075,.075,0,.012,-.012,.022,0x6e3f22,M.wood);for(let i=0;i<9;i++)k.box(-.070+i*.0165,-.062+i*.0165,.002,.010,.022,.06,0x6e3f22,M.wood)})
  O.coconuts(k,9.02,1.142,4.52,PI/2);k.at(9.20,1.142,5.02,-PI/2,()=>{for(const x of [-.10,.092])k.box(x,x+.012,0,.27,-.03,.03,0x7a4a28,M.wood);for(const y of [0,.258])k.box(-.10,.104,y,y+.012,-.03,.03,0x7a4a28,M.wood);k.plate([[-.035,.02],[.03,.02],[.055,.07],[.045,.13],[.055,.17],[.02,.215],[-.01,.235],[-.02,.20],[-.05,.16],[-.06,.08]],-.005,.005,0x6b4a22,M.wood)})
  O.armchair(k,9.10,6.12,-1.25,'chair',0xd9a72c);O.pad(k,9.24,.60,6.10,-1.25,'leafpad',.15,0xe6e2d4,-.25)});O.plant(k,9.56,1.92,{kind:'broad',seed:44,size:.95});O.plant(k,9.52,.72,{kind:'fern',seed:45,size:.6});O.vanityMirror(k,9.14,1.24,-1.95);O.shadow(s,9.14,1.24,.30);O.plant(k,9.40,7.55,{kind:'sword',seed:46,r:.2});O.shadow(s,9.05,4.35,.52,1.2,0,.5,false);O.shadow(s,9.1,2.52,.42)
  // 出口手前の印の台。橙の弧の壁を背にする。
  k.at(4.48,0,7.36,-.42,()=>{k.box(-.52,.52,.05,.86,-.26,.26,0x7c4426,M.wood);k.box(-.56,.56,.86,.90,-.30,.30,0x8f5230,M.wood);k.box(-.48,.06,.90,.915,-.22,.14,0x17181a);k.at(-.21,.922,-.04,0,()=>k.quad([-.24,0,-.15],[.24,0,-.15],[.24,0,.15],[-.24,0,.15],0x9bd0ee,M.glow,{power:.36}));k.box(.22,.40,.90,.925,-.16,-.02,0x26499a);k.box(.27,.35,.925,.94,-.12,-.06,0x1a2f66);k.at(-.30,1.06,.17,0,()=>{k.box(-.145,.145,-.10,.10,0,.008,0xe9e2d2);k.sheet('stampNote',0,0,-.004,.28,.185)},{pitch:.18});k.at(.06,1.09,.18,0,()=>{k.box(-.105,.105,-.14,.14,0,.008,0xe9e2d2);k.sheet('stamp',0,0,-.004,.20,.272)},{pitch:.15})});O.shadow(s,4.48,7.36,.62,.40,-.42,.5,false)
}
// 弧の壁に、四角い壁龕の孔を残して左官の面を張る。
function curvedNiches(k,ca,cd,r,t0,t1,h,holes,c){
  const ts=[...new Set([t0,t1,...holes.flatMap(q=>[q[0],q[1]]),...Array.from({length:35},(_,i)=>t0+(t1-t0)*(i+.5)/35)])].sort((p,q)=>p-q)
  for(let i=1;i<ts.length;i++){const l=ts[i-1],e=ts[i];if(e-l<1e-5)continue;const cuts=holes.filter(q=>q[0]<e-1e-5&&q[1]>l+1e-5).map(q=>[q[2],q[3]]).sort((p,q)=>p[0]-q[0]);let y=0
    for(const [b,u] of [...cuts,[h,h]]){if(b-y>1e-4){const j=k.point([ca+sin(l)*r,y,cd-cos(l)*r],[sin(l),0,-cos(l)],l*r+10,y,c,M.plaster,.5,0,round(h*20));k.point([ca+sin(e)*r,y,cd-cos(e)*r],[sin(e),0,-cos(e)],e*r+10,y,c,M.plaster,.5,0,round(h*20));k.point([ca+sin(e)*r,b,cd-cos(e)*r],[sin(e),0,-cos(e)],e*r+10,b,c,M.plaster,.5,0,round(h*20));k.point([ca+sin(l)*r,b,cd-cos(l)*r],[sin(l),0,-cos(l)],l*r+10,b,c,M.plaster,.5,0,round(h*20));k.tri(j,j+1,j+2,j,j+2,j+3)}y=max(y,u)}}
}
function middle(k,s,mobile){
  inRoom(k,s,ROOM.heritage)
  const outer=a=>Math.abs(a)<4.86?4.9+sqrt(max(0,6.15*6.15-a*a)):8.2
  for(let i=0;i<40;i++){const a=-9.86+19.72*i/40,b=a+19.72/40;k.room(a<-3.4?ROOM.heritage:a>3.3?ROOM.odop:ROOM.bridge);k.quad([a,0,outer(a)],[b,0,outer(b)],[b,0,14.9],[a,0,14.9],floorWarm,M.plank,{uv:[a+20,outer((a+b)/2),b+20,14.9],x:1})}
  for(const x of [-1,1]){
    inRoom(k,s,x<0?ROOM.heritage:ROOM.odop)
    const at=(p,q)=>x<0?[p,q]:[-q,-p],[l,r]=at(-9.86,-4.70),[u,v]=at(-9.35,-6.55)
    partition(k,l,8.5,r,8.5,H,[[u-l,v-l,0,2.95]]);portal(k,u,v,2.95,8.5,PI,mobile);partition(k,x*9.86,8.5,x*9.86,14.4)
    const [b,c]=at(-9.86,-5.6);partition(k,b,14.4,c,14.4);partition(k,x*5.6,14.4,x*5.6,14.9);k.quad([x*4.70,0,8.5],[x*4.98,0,8.5],[x*4.98,H,8.5],[x*4.70,H,8.5],plaster,M.plaster,{z:94})
  }
  k.room(ROOM.bridge);openCeiling(k,-9.9,9.9,8.35,14.9,{seed:8,ducts:[[3.1,.17],[7.6,.21]],lines:[[4.2,8.8,9.6,9.6],[4.4,9.2,12.4,12.4],[-9.0,-6.3,14.0,14.0]],tracks:[[-8.9,-6,13.0,13.0],[6,9.2,12.6,12.6],[8.7,8.7,9,12.4],[-3,3,13.6,13.6]]});for(const a of [-9.88,9.88])k.wall(a,8.3,a,15,H,TOP,black,M.dark)
  // 天井の印刷布。円い曼荼羅と、梁形の図案。
  inRoom(k,s,ROOM.bridge);const up=(name,a0,a1,d0,d1,y,turn)=>{const u=k.slots[name],C=0xffffff,Q=.40;if(turn){const i=k.point([a0,y,d0],[0,-1,0],u[0],u[1],C,M.screen,Q);k.point([a0,y,d1],[0,-1,0],u[2],u[1],C,M.screen,Q);k.point([a1,y,d1],[0,-1,0],u[2],u[3],C,M.screen,Q);k.point([a1,y,d0],[0,-1,0],u[0],u[3],C,M.screen,Q);k.tri(i,i+1,i+2,i,i+2,i+3)}else k.quad([a0,y,d0],[a1,y,d0],[a1,y,d1],[a0,y,d1],C,M.screen,{uv:u,power:Q})}
  up('dome',-4.5,.9,8.9,14.3,4.74);for(let i=0;i<3;i++)up('fresco',-9.5+i*1.67,-9.5+(i+1)*1.67-.03,8.6,14.3,4.76,1);up('fresco',.93,2.6,8.9,14.3,4.76,1);for(const [a,b,d,e] of [[-9.5,2.6,8.88,8.88],[-9.5,2.6,14.32,14.32],[-4.5,-4.5,8.9,14.3],[.92,.92,8.9,14.3]])k.beam([a,4.72,d],[b,4.72,e],.07,.10,0x5b2f20,M.wood)
  heritage(k,s);gallery(k,s,mobile);odop(k,s,mobile)
}
function heritage(k,s){
  inRoom(k,s,ROOM.heritage)
  // 左の外壁。凹んだ大画面、上に部族画の帯、下に彫刻木の台。
  const c=-4.75,r=5.1,d=11.2,t=.40,b=-PI/2,u=k.slots.heritage;k.arc(c,d,r,b-t,b+t,.74,3.66,0xffffff,M.screen,{uv:u,power:.44,n:18});k.arc(c,d,r-.02,b-t,b+t,.66,.74,0x17181b,M.flat,{n:18});k.curb(c,d,r-.05,r+.1,b-t-.02,b+t+.02,3.66,3.76,0x17181b,M.flat,{n:18})
  const v=k.slots.tribal;for(let i=0;i<2;i++)k.arc(c,d,r-.30,b-t+t*i,b+t*i,3.86,4.44,0xffffff,M.print,{uv:v,n:9});k.ring(c,d,3.86,r-.30,r+.3,b-t,b+t,0x5b2f20,M.wood,{n:14})
  k.curb(c,d,r-.34,r+.02,b-t-.03,b+t+.03,0,.50,0x6e3d22,M.wood,{n:18,top:0x7b4627});for(let i=0;i<11;i++){const q=b-t+.02+i*.076;k.at(c+sin(q)*(r-.345),.25,d+cos(q)*(r-.345),PI/2-(q-b),()=>{O.rosette(k,0,0,0,.115,0x8b5230,12);for(const x of [-1,1])k.plate([[x*.13,-.16],[x*.20,-.16],[x*.20,.16],[x*.13,.16]],-.02,0,0x87502f,M.wood)})}
  for(const q of [-1,1]){const x=b+q*(t+.03);k.quad([c+sin(x)*(r+.02),0,d+cos(x)*(r+.02)],[-9.86,0,d+q*2.5],[-9.86,H,d+q*2.5],[c+sin(x)*(r+.02),H,d+cos(x)*(r+.02)],plaster,M.plaster,{z:94})}
  k.arc(c,d,r+.02,b-t-.03,b+t+.03,3.7,H,plaster,M.plaster,{n:14});O.plant(k,-9.15,13.62,{kind:'fern',seed:17,r:.22,size:.95});O.shadow(s,-9.15,13.62,.45)
  // 土の絆。方形の浮彫と、口を正面に向けた壺を壁いっぱいに散らす。
  const q=O.seeded(43),colors=[0xc99a6c,0xbd8c5e,0xd2a578,0xb98658],slab=(x,y,w,h,shade)=>k.at(x,y,14.39,0,()=>{const z=-.035-.05*q(),f=colors[q()*4|0];k.box(-w/2,w/2,-h/2,h/2,z,0,shade?[0x6e3a22,0x7a4327,0x643420,0x82492c][q()*4|0]:f,M.clay,{under:1});const m=shade?0x935433:0xdbb283,kind=q()*4|0;
    if(kind<2){k.ball([0,h*.22,z],[w*.10,h*.10,.018],7,m,M.clay);k.ball([0,-.02,z],[w*.15,h*.17,.02],7,m,M.clay);for(const e of [-1,1]){k.tube([[e*w*.12,h*.07,z-.006],[e*w*.27,h*(kind?.16:-.04),z-.01],[e*w*.20,h*(kind?.30:-.17),z-.006]],.012,4,m,M.clay);k.tube([[e*w*.07,-h*.16,z-.006],[e*w*.24,-h*.26,z-.012],[e*w*.05,-h*.33,z-.006]],.015,4,m,M.clay)}}
    else if(kind===2){k.ball([0,0,z],[w*.24,h*.17,.022],8,m,M.clay);k.ball([w*.26,h*.10,z],[w*.10,h*.12,.02],6,m,M.clay);for(const e of [-.18,-.06,.08,.2])k.tube([[e*w,-.02,z-.008],[e*w,-h*.34,z-.006]],.012,4,m,M.clay)}
    else{for(let i=0;i<5;i++)k.ball([(i-2)*w*.17,h*(.05+.2*(i%2)),z],[w*.05,h*.12,.014],5,m,M.clay);k.box(-w*.4,w*.4,-h*.34,-h*.26,z-.012,z,m,M.clay)}})
  for(const [y,shade] of [[3.12,0],[1.18,1]])for(let i=0;i<8;i++){const n=2+(i%3===1?1:0),lift=[.02,.10,-.04,.12,.06,-.02,.08,-.10][i];for(let j=0;j<n;j++)slab(-8.95+i*.385,y+lift+.335*(1-j)-.02,.382,.330,shade)}
  const pots=[];for(let n=0;pots.length<46&&n<2400;n++){const u=q(),x=-9.14+u*2.98,y=2.17-.07*sin(u*9.5)+(q()-.5)*(.40+.26*sin(u*PI)),z=.056+.046*q()*(n<300?1:.5);if(pots.every(p=>hypot(p[0]-x,p[1]-y)>(p[2]+z)*1.02))pots.push([x,y,z])}
  pots.forEach(([x,y,z],i)=>k.at(x,y,14.39,0,()=>k.lathe(0,0,0,[[z*.5,0],[z*.95,.05],[z*1.18,.13],[z*.92,.20],[z*.62,.235],[z*.80,.26],[z*.76,.262],[z*.50,.235],[z*.42,.12],[0,.10]],10,[0x9c5b3a,0x84452c,0xaf6c46,0x5e3426][i%4],M.clay),{pitch:-PI/2+.05}))
  // 端面の題字と解説。小さい文は読めない行の濃淡に留める。
  letters(k,s,'bonds',-5.592,2.95,14.65,.46,.115,PI/2);s.sheet('article',-5.575,2.42,14.65,.38,.84,PI/2,M.glass,{power:0,x:1});sign(k,'signHeritage',-5.60,1.55,14.65,PI/2,.46)
}
function gallery(k,s,mobile){
  inRoom(k,s,ROOM.bridge)
  // 受付の裏側。黄土色の凸面に、縦長の画面を六枚並べる。
  k.arc(0,COURT.d,COURT.outer,-.97,.97,0,H,0xb4753a,M.plaster,{n:36,z:94});k.arc(0,COURT.d,COURT.outer+.012,-.97,.97,0,.11,0x33251e,M.flat,{n:30});const u=k.slots.dancers;for(let i=0;i<6;i++){const a=.60-i*.2,l=a-.012,r=a-.188;k.arc(0,COURT.d,COURT.outer+.03,l,r,.72,3.42,0xffffff,M.screen,{uv:[u[0]+(u[2]-u[0])*i/6,u[1],u[0]+(u[2]-u[0])*(i+1)/6,u[3]],n:4,power:.47})}
  for(let i=0;i<7;i++){const a=.60-i*.2;k.at(sin(a)*6.17,0,4.9+cos(a)*6.17,PI-a,()=>k.box(-.05,.05,.62,3.52,-.06,.02,0x9a5c2a,M.wood))}for(const y of [.62,3.42])k.curb(0,COURT.d,6.15,6.23,-.605,.605,y,y+.10,0x9a5c2a,M.wood,{n:24})
  // 水路をまたぐ太鼓橋。両端は帯で閉じ、渡れない。
  const deck=a=>.46*cos(a/3.25*PI/2)**1.4+.03,D0=11.98,D1=13.22,N=22,x=i=>-3.2+6.4*i/N;for(let i=0;i<N;i++){const p=x(i),q=x(i+1);k.quad([p,deck(p),D0],[q,deck(q),D0],[q,deck(q),D1],[p,deck(p),D1],0x8d5733,M.plank,{uv:[D0,p*1+9,D1,q+9]});for(const d of [D0,D1])k.quad([p,max(0,deck(p)-.20),d],[q,max(0,deck(q)-.20),d],[q,deck(q)+.03,d],[p,deck(p)+.03,d],0x5e2f22,M.wood)}
  for(const d of [D0+.04,D1-.04]){const rail=[];for(let i=0;i<=N;i++)rail.push([x(i),deck(x(i))+.92,d]);for(let i=1;i<rail.length;i++){k.beam(rail[i-1],rail[i],.052,.042,0x54251c,M.wood);k.beam([rail[i-1][0],rail[i-1][1]-.42,d],[rail[i][0],rail[i][1]-.42,d],.018,.022,0x222222)}for(let i=0;i<=8;i++){const a=-3.2+i*.8;k.box(a-.018,a+.018,max(0,deck(a)-.05),deck(a)+.90,d-.018,d+.018,0x222222)}}
  k.quad([-.44,.025,11.06],[.44,.025,11.06],[.44,.025,14.6],[-.44,.025,14.6],0x2a9aa0,M.water,{power:.55});for(const a of [-.49,.49])k.box(a-.05,a+.05,0,.06,11.06,14.6,0x9d5a30,M.wood);for(const a of [-1,1]){O.beltPosts(k,[[a*3.34,D0+.08],[a*3.34,D1-.08]]);k.sheet('noentry',a*3.40,.74,(D0+D1)/2,.23,.32,a*PI/2)}O.shadow(s,0,12.6,2.9,.62,0,.55,false)
  // ミティラーの展示壁。壁龕は木の箱で奥行きを取る。
  const R=MITHILA.r,W=.80,V=.60,cells=[[-.555,1.88,W,1.42,'peacock'],[-.355,2.72,V,.60,'ganesha'],[-.355,.92,V,.60,'car'],[-.150,1.88,W,1.42,'ewer'],[.060,2.72,V,.60,'painting'],[.060,.92,V,.60,'pots'],[.262,1.88,W,1.42,'bridge'],[.462,2.62,V,.60,'moon'],[.462,.92,V,.60,'hut'],[.655,1.92,.62,.86,'sun']]
  curvedNiches(k,0,19,R,-.873,.873,4.4,cells.map(([t,y,w,h])=>[t-w/2/R,t+w/2/R,y-h/2,y+h/2]),0xc7b4a6);k.arc(0,19,R+.01,-.873,.873,0,.10,0x33251e,M.flat,{way:-1,n:30});k.ring(0,19,4.4,3.4,R,-.873,.873,black,M.dark,{way:-1})
  k.room(ROOM.niche);for(const [t,y,w,h,kind] of cells)k.at(sin(t)*R,y,19-cos(t)*R,t,()=>{
    const x=w/2,g=h/2,D=.44,c=0xa35f33,e=0x6a2c20;k.quad([-x,-g,D],[x,-g,D],[x,g,D],[-x,g,D],0xb06c38,M.wood,{uv:[0,0,h,w]});for(const v of [-1,1]){k.quad([v*x,-g,-.02],[v*x,-g,D],[v*x,g,D],[v*x,g,-.02],c,M.wood,{uv:[0,0,D,h]});k.quad([-x,v*g,-.02],[x,v*g,-.02],[x,v*g,D],[-x,v*g,D],v<0?0xb8713c:0x7a4325,M.wood);k.box(v>0?x:-x-.055,v>0?x+.055:-x,-g-.055,g+.055,-.055,.02,e,M.wood);k.box(-x,x,v>0?g:-g-.055,v>0?g+.055:-g,-.055,.02,e,M.wood)}
    k.lathe(0,g-.012,.20,[[.045,0],[0,.002]],12,0xfff0cf,M.glow,{power:.62});k.lathe(0,g-.014,.20,[[.045,0],[.06,.0],[.06,.012]],12,0x8c8c88,M.metal)
    if(kind==='peacock')O.peacock(k,.02,-g+.10,.18,0,1.06);else if(kind==='ewer')O.ewer(k,0,-g,.19,0,1.30);else if(kind==='ganesha')O.conchGanesha(k,0,-g,.2,.72);else if(kind==='car')O.vintageCar(k,0,-g,.19,.35,.86)
    else if(kind==='painting')O.frame(k,'eiPainting',0,-.01,.25,.38,.44,0,{color:0x1d1714,pitch:.14});else if(kind==='pots'){O.vessel(k,-.14,-g,.24,'wide',.82,0x9f6338);O.vessel(k,.12,-g,.28,'neck',.80,0xb57443);O.vessel(k,.03,-g,.09,'bowl',.60,0x7c4a2b)}
    // 橋の作品は写真の形が半分隠れる。白い台と、弓形の外形だけを置く。
    else if(kind==='bridge'){k.box(-.27,.27,-g,-g+.06,.08,.34,0xe8e4da);k.tube(O.bend([[-.25,-g+.06,.21],[0,-g+.95,.21],[.25,-g+.06,.21]],14),.028,8,0xe2ded4,M.stone);k.box(-.26,.26,-g+.24,-g+.27,.16,.26,0xe2ded4,M.stone)}
    else if(kind==='moon')k.at(0,0,.30,0,()=>{const p=[];for(let i=0;i<28;i++){const a=i*2*PI/28,r=i%2?.215:.185;p.push([sin(a)*r,cos(a)*r])}k.plate(p,-.02,.02,0x9a3e28,M.clay);for(const v of [-1,1])k.ball([v*.07,.035,-.022],[.042,.016,.014],8,0xb65436,M.clay);k.tube([[0,.05,-.03],[0,-.05,-.045]],[.012,.024],6,0xb65436,M.clay);k.tube(O.bend([[-.10,-.05,-.022],[0,-.11,-.03],[.10,-.05,-.022]],6),.011,5,0x7f3020,M.clay)})
    else if(kind==='hut'){k.box(-.14,.14,-g,-g+.17,.12,.32,0x8c4029,M.clay);k.quad([-.19,-g+.17,.10],[.19,-g+.17,.10],[0,-g+.40,.22],[0,-g+.40,.22],0x9a4a30,M.clay);k.quad([-.19,-g+.17,.34],[.19,-g+.17,.34],[0,-g+.40,.22],[0,-g+.40,.22],0x9a4a30,M.clay);k.quad([-.19,-g+.17,.10],[-.19,-g+.17,.34],[0,-g+.40,.22],[0,-g+.40,.22],0x9a4a30,M.clay);k.quad([.19,-g+.17,.10],[.19,-g+.17,.34],[0,-g+.40,.22],[0,-g+.40,.22],0x9a4a30,M.clay);k.box(-.045,.045,-g,-g+.11,.115,.122,0x1c100c)}
    else k.at(0,0,.28,0,()=>{k.plate([[-.17,-.26],[.17,-.26],[.20,.22],[.13,.27],[.07,.22],[0,.29],[-.07,.22],[-.13,.27],[-.20,.22]],-.02,.02,0x8d3a26,M.clay);for(const v of [-1,1])k.ball([v*.075,.04,-.022],[.045,.016,.014],8,0xa84e32,M.clay);k.tube([[0,.07,-.03],[0,-.07,-.05]],[.012,.026],6,0xa84e32,M.clay);k.ball([0,-.15,-.022],[.055,.014,.014],8,0x742c1c,M.clay)})
  })
  k.room(ROOM.bridge);for(const [t,name] of [[-.355,'mithila1'],[.060,'mithila2'],[.462,'mithila3']])s.at(sin(t)*R,1.82,19-cos(t)*R,t,()=>{s.box(-.31,.31,-.44,.44,-.045,-.035,0xb9b4bd,M.glass,{power:.20});s.sheet(name,0,0,-.05,.60,.86,0,M.glass,{power:0,x:1});for(const x of [-.27,.27])for(const y of [-.40,.40])k.at(sin(t)*R,1.82,19-cos(t)*R,t,()=>k.ball([x,y,-.045],.013,6,0xb9b5ab,M.metal))})
  const m=k.slots.mithila;for(const [r,c] of [[.012,0x000000],[.035,0xffffff]])s.arc(0,19,R+r,-.24,.40,3.18,3.47,c,M.glass,{way:-1,uv:m,power:0,x:1,n:14});k.arc(0,19,R+.018,-.2,-.2,0,0,0,0,{n:1})
  O.plant(k,-.72,14.36,{kind:'bush',seed:51,r:.13,h:.16,size:.8});O.plant(k,.76,14.36,{kind:'broad',seed:52,r:.13,h:.16,size:.6})
}
function odop(k,s,mobile){
  inRoom(k,s,ROOM.odop)
  // 正面の壁。段に敷き重ねた絨毯、題字、革の操り人形。
  letters(k,s,'odop',7.65,3.42,14.385,2.45,.448,0);const step=[[.40,13.10,13.55],[.80,13.55,13.98],[1.20,13.98,14.4]];for(const [y,d,e] of step)k.box(5.75,9.84,0,y,d,e,0xc2ab94,M.plaster,{z:94})
  const run=(name,l,r,pts,seg=1)=>{const u=k.slots[name];let L=0;const len=[0];for(let i=1;i<pts.length;i++){L+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);len.push(L)}for(let i=1;i<pts.length;i++)k.quad([l,pts[i-1][0],pts[i-1][1]],[r,pts[i-1][0],pts[i-1][1]],[r,pts[i][0],pts[i][1]],[l,pts[i][0],pts[i][1]],0xffffff,M.print,{uv:[u[0],u[1]+(u[3]-u[1])*len[i-1]/L,u[2],u[1]+(u[3]-u[1])*len[i]/L]})}
  k.sheet('rugDark',7.55,2.10,14.37,2.7,1.75,0);const stairs=[[.012,12.95],[.012,13.08],[.412,13.085],[.412,13.53],[.812,13.535],[.812,13.96],[1.212,13.965],[1.212,14.36]];run('rugDark',6.25,8.85,stairs);run('geo',6.35,7.10,stairs.map(([y,d])=>[y+.012,d-.012]));run('rugPale',7.55,8.55,stairs.slice(0,5).map(([y,d])=>[y+.02,d-.02]))
  k.quad([7.25,.035,12.45],[8.75,.02,12.30],[8.75,.02,13.05],[7.25,.035,13.05],0xffffff,M.print,{uv:k.slots.rugPale});for(const [a,y,d] of [[8.1,1.30,14.12],[7.3,.90,13.75]])k.tube([[a-.55,y,d],[a+.55,y,d]],.085,12,0x9c8a78,M.cloth);for(const a of [8.75,9.15])k.at(a,1.40,14.2,.2,()=>k.sheet('patch',0,0,0,.36,.36),{pitch:-.3})
  // 影絵の人形。赤と橙の衣、腰布、片手に持つ円い盾。
  const puppet=(a,y,h,c,w)=>k.at(a,y,14.36,0,()=>{const g=h;k.ball([0,g*.42,0],[g*.075,g*.09,.012],8,0xb8674a,M.cloth);k.plate([[-.07*g,.50*g],[0,.60*g],[.07*g,.50*g]],-.008,.004,0xd9a441);k.plate([[-.11*g,.34*g],[.11*g,.34*g],[.08*g,.10*g],[.17*g,-.08*g],[-.17*g,-.08*g],[-.08*g,.10*g]],-.01,.004,c);k.plate([[-.10*g,.12*g],[.10*g,.12*g],[.10*g,.08*g],[-.10*g,.08*g]],-.014,.0,0xe2b64a);for(const v of [-1,1]){k.tube([[v*.11*g,.31*g,-.004],[v*.21*g,.17*g,-.006],[v*(.15+w*.1)*g,(.05+w*.3)*g,-.006]],.021*g,5,c);k.plate([[v*.03*g,-.08*g],[v*.11*g,-.08*g],[v*.09*g,-.40*g],[v*.15*g,-.45*g],[v*.03*g,-.45*g]],-.008,.004,v>0?0x32568e:0x3d7c58)}k.lathe(0,.0,0,[],3,0);k.at(-.17*g,.13*g,-.02,0,()=>k.lathe(0,0,0,[[.075*g,0],[.06*g,.012],[0,.018]],12,0xd8a236,M.gild),{pitch:-PI/2})})
  puppet(6.12,2.55,.62,0xb63a2c,0);puppet(6.55,2.98,.62,0xd07a2e,1);puppet(9.02,3.55,.52,0xb63a2c,1);puppet(9.35,2.85,.50,0x9d3340,0);for(const z of [0,.12])O.vessel(k,9.25+z,1.2,14.18,'bottle',.8,[0x33383c,0x5b4a3a][z?1:0],M.gild)
  // 右の外壁。竿に掛けた四枚の布、太い彫刻の額、襞を寄せた布。
  k.box(9.10,9.84,0,.72,9.0,13.05,0xc6b096,M.plaster,{z:94});k.box(9.44,9.84,.72,1.52,9.0,13.05,0xc6b096,M.plaster,{z:94});k.rod([9.70,3.95,9.15],[9.70,3.95,12.95],.022,0x2b2522,M.metal,8);for(const d of [9.15,12.95])k.ball([9.70,3.95,d],.045,8,0x2b2522,M.metal)
  const q=-PI/2,cloth=(name,d,y,top,bottom,h,o={})=>k.drape(name,o.a??9.66,y,d,top,bottom,h,q,{deep:.02,folds:3,...o});cloth('sariBlue',12.42,3.95,.92,.92,2.35);cloth('sariWhite',11.48,3.95,.94,.94,1.85);cloth('sariViolet',10.74,3.95,.54,.54,2.35);cloth('sariOrange',10.05,3.95,.86,.86,2.35);cloth('sariPlum',12.98,3.18,.07,.44,2.05,{a:9.52,deep:.07,folds:5,curve:1.4})
  O.carvedFrame(k,9.50,2.36,11.92,.74,.82,q);cloth('sariPink',11.95,2.62,.10,.86,1.55,{a:9.42,deep:.10,folds:6,curve:1.5});O.carvedFrame(k,9.52,3.02,10.92,.62,.78,q);cloth('sariRed',10.92,3.28,.12,.50,1.18,{a:9.44,deep:.06,folds:5,curve:1.6});O.carvedFrame(k,9.46,2.32,9.35,.72,1.0,q);cloth('sariBlack',9.38,3.06,.06,1.02,2.55,{a:9.30,deep:.12,folds:6,curve:1.7})
  // 段の上の工芸品。
  O.frame(k,'mini1',9.62,1.82,11.45,.34,.42,q);O.frame(k,'mini4',9.62,1.74,10.32,.26,.26,q,{color:0xb99a5c});k.at(9.66,1.72,11.20,q,()=>k.lathe(0,0,0,[[0,0],[.15,.01],[.16,.024],[0,.02]],20,0x9a5a2c,M.wood),{pitch:-PI/2+.12});for(const [d,v,c] of [[10.75,'bottle',0xd8c89a],[10.62,'bottle',0xd8c89a],[9.92,'jar',0xd6a92f]])O.vessel(k,9.64,1.52,d,v,.85,c,M.gild);k.lathe(9.62,1.52,9.78,[[.09,0],[.055,.36],[0,.36]],14,0xd7b27c,M.cloth)
  for(const [d,name] of [[11.05,'brocade'],[10.62,'phul'],[10.19,'patch']])k.sheet(name,9.425,1.16,d,.36,.42,q);O.frame(k,'mini5',9.38,.98,11.95,.22,.34,q,{pitch:-.1});O.frame(k,'mini1',9.40,.88,10.62,.34,.19,q,{pitch:-.1});for(let i=0;i<7;i++)k.at(9.25,.72,12.0-i*.115,q+.2,()=>k.box(-.045,.045,0,.15,-.006,.006,[0xe7ded0,0xf0e9dc][i%2]));for(const [d,h,c] of [[11.35,.18,0xc9a04c],[10.95,.34,0xc98b3f],[10.35,.15,0xb99a5c],[9.95,.13,0x2a2622]])O.figurine(k,9.30,.72,d,h,c,{n:7,yaw:q});O.vessel(k,9.28,.72,9.72,'bowl',.8,0x9a4d2c);k.box(9.18,9.40,.72,.79,10.05,10.25,0x2f7a4a);O.vessel(k,9.28,.72,10.74,'jar',.62,0xd8d2c2)
  k.tube(O.bend([[9.24,.80,9.42],[9.24,.82,9.18],[9.24,.90,8.98]],7),[.075,.08,.065,.03,.022,.018,.016,.02],9,0xb8752f,M.wood);k.drape('sariBlack',9.09,.73,10.45,.34,.34,.62,q,{deep:.02,folds:2})
  for(const d of [12.45,12.72])k.at(9.02,.18,d,q,()=>k.sheet('patch',0,0,0,.30,.30),{pitch:-.2});O.carvedFrame(k,9.05,.40,11.72,.62,.74,q);O.carvedFrame(k,9.02,.30,11.38,.40,.52,q)
  // 革の鞍。折りたたみの架台に載せる。
  k.at(8.95,0,8.98,-.9,()=>{for(const v of [-1,1]){k.beam([-.22,0,v*.16],[.22,.78,v*.16],.025,.025,0x24262a);k.beam([.22,0,v*.16],[-.22,.78,v*.16],.025,.025,0x24262a)}const c=0x8c4f30;k.at(0,.90,0,0,()=>k.ball([0,0,0],[.30,.12,.21],14,c,M.clay));k.tube(O.bend([[-.24,.92,-.13],[-.30,1.12,0],[-.24,.92,.13]],8),.034,7,c,M.clay);k.tube([[.22,.98,0],[.27,1.13,0]],[.045,.028],8,c,M.clay);k.ball([.275,1.15,0],[.045,.024,.045],8,0x6d3a22,M.clay);k.ball([0,.985,0],[.16,.05,.11],10,0x2b2422,M.cloth);for(const v of [-1,1]){k.plate([[-.16,.92],[.14,.92],[.17,.58],[.05,.46],[-.12,.56]].map(p=>p),v*.215-.012,v*.215+.012,c,M.clay);k.beam([.04,.48,v*.22],[.04,.24,v*.23],.045,.012,c,M.clay);k.box(-.03,.11,.13,.155,v*.23-.05,v*.23+.05,0x3a2a22,M.wood);for(const x of [-.03,.11])k.rod([x,.14,v*.23],[.04,.27,v*.23],.010,0x3a2a22,M.wood,5)}});O.shadow(s,8.95,8.98,.40)
  sign(k,'signOdop',5.60,1.62,14.65,-PI/2,.46);O.shadow(s,7.8,12.95,2.05,.35,0,.35,false);O.shadow(s,9.05,11,.3,2.0,0,.4,false)
}
function back(k,s,mobile){
  // 床と天井、三つの展示室と奥の通路。
  k.room(ROOM.innovation);ground(k,-9.86,-3.05,14.9,24.4,floorGrey);k.room(ROOM.vista);ground(k,-3.05,3.05,14.9,21.6,floorGrey);k.room(ROOM.passage);ground(k,-3.05,3.05,21.6,24.4,floorGrey);k.room(ROOM.state);ground(k,3.05,9.86,14.9,24.4,floorGrey)
  k.room(ROOM.passage);openCeiling(k,-9.9,9.9,14.9,24.3,{seed:12,ducts:[[-6.4,.20],[4.4,.17],[8.8,.17]],lines:[[-9,-6.2,16,18.2],[-8.4,-4.2,20.4,20.4],[-9.2,-5.6,22.4,21.2],[3.9,8.6,16.6,16.6],[4.2,9.4,20.6,20.6],[-3.8,3.9,22.9,22.9]],tracks:[[-9,-4,15.8,15.8],[-8.6,-8.6,17,21.4],[4,9.2,15.9,15.9],[8.4,8.4,17,21.6],[-9,-4.6,22.4,22.4]]});for(const a of [-9.88,9.88])k.wall(a,14.8,a,24.4,H,TOP,black,M.dark)
  innovation(k,s,mobile);vista(k,s,mobile);states(k,s,mobile)
  // 奥の通路に面した正面。上部は黒い壁。
  inRoom(k,s,ROOM.passage);k.wall(-4.1,24.2,9.86,24.2,H,TOP,black,M.dark);k.wall(-9.86,23.4,-4.1,23.4,H,TOP,black,M.dark);k.wall(-4.1,23.4,-4.1,24.2,H,TOP,black,M.dark)
  partition(k,-4.1,23.4,-4.1,24.2);partition(k,-4.1,24.2,3.8,24.2,H,[[.9,2.3,0,2.42]]);const door=(l,r,top,d,c)=>{for(const a of [l-.05,r+.05])k.box(a-.05,a+.05,0,top+.10,d-.03,d+.23,c,M.wood);k.box(l,r,top,top+.10,d-.03,d+.23,c,M.wood)};door(-3.2,-1.8,2.42,24.2,0x7a3624)
  // 催事室の木の扉は開いた位置で壁に沿わせる。
  k.at(-3.24,0,24.42,0,()=>{k.box(-.05,.0,0,2.40,0,1.30,0x7a3624,M.wood);for(const y of [.25,1.35])k.box(.0,.012,y,y+.92,.16,1.14,0x8b432d,M.wood)});sign(k,'signHall',-2.5,2.86,24.19,0,.86);lit(k,'hallTall',.3,2.05,24.19,1.12,3.36,0,.48)
}
// 大画面のまわりの黒い壁。細い縦の襞に沿って、暖かい色の光の粒が星のように散る。
function starWall(k,mobile){
  const q=O.seeded(127),x=-9.83,l=16.36,r=21.64;for(let d=15.05;d<23.3;d+=.33){const mid=d>l-.03&&d<r+.03;k.box(-9.86,x,mid?3.82:.10,4.68,d,d+.12,0x15161a,M.dark)}
  const star=(d,y)=>{const e=.0045+.0055*q()**2,p=.30+.36*q();k.quad([x+.004,y-e,d-e],[x+.004,y-e,d+e],[x+.004,y+e,d+e],[x+.004,y+e,d-e],[0xffdf9c,0xffe9bd,0xffd07c][q()*3|0],M.glow,{power:p})},f=mobile?.55:1
  for(const [d,w,n] of [[15.32,.15,120],[15.84,.05,60],[16.20,.05,55],[21.84,.05,55],[22.24,.05,60],[22.86,.13,95]])for(let i=0;i<n*f;i++){const y=.34+4.2*q();star(d+(q()+q()-1)*w*(1+.5*sin(y*2.1+d)),y)}
  for(let i=0;i<130*f;i++){const d=l+(r-l)*q(),u=(d-19)/2.64;star(d,3.92+.12*u*u+(q()+q()-1)*.09+.55*q()**5)}
}
function innovation(k,s,mobile){
  inRoom(k,s,ROOM.innovation);const night=0x3b3d45
  partition(k,-9.86,14.9,-5.6,14.9,H,[],night);partition(k,-9.86,14.9,-9.86,23.4,H,[],0x1a1b20,{m:M.dark});starWall(k,mobile);partition(k,-3.3,16.17,-3.3,21.6);k.quad([-3.3,0,21.6],[-3.05,0,21.6],[-3.05,H,21.6],[-3.3,H,21.6],plaster,M.plaster,{z:94})
  partition(k,-9.86,23.4,-4.1,23.4,H,[[4.36,5.36,0,2.42]],night);lit(k,'innovTall',-8.15,2.15,14.91,.98,3.64,PI,.48);lit(k,'innov',-9.85,2.28,19.0,5.2,2.95,PI/2,.48)
  O.trough(k,-9.80,-9.42,16.95,18.6,.30,2,0,.72);O.trough(k,-9.80,-9.42,19.5,21.0,.30,5,0,.72);k.box(-9.82,-9.30,0,.36,18.72,19.38,0x6d5a49,M.wood);O.figurine(k,-9.56,.36,19.05,.62,0x5b3a28,{seated:true,halo:true,yaw:PI/2,mat:M.wood});O.plant(k,-9.42,15.38,{kind:'broad',seed:71,r:.22,size:1.05});O.shadow(s,-9.42,15.38,.42)
  // 金属球が砂に線を描く円い机。
  k.lathe(-6.4,0,18.4,[[.60,0],[.80,.10],[.84,.62],[.90,.68],[.90,.76],[.84,.765]],40,0x9b5c33,M.wood);k.lathe(-6.4,.0,18.4,[[.84,.765],[.72,.768]],40,0x1b1b1a,M.flat);const u=k.slots.sand;k.ring(-6.4,18.4,.770,0,.72,0,2*PI,0xffffff,M.screen,{uv:[u[0]+(u[2]-u[0])*.0,u[1],u[2],u[3]],power:.42,n:40});k.ball([-6.18,.782,18.2],.016,8,0xe6e6ea,M.metal);O.shadow(s,-6.4,18.4,1.05,1.05,0,.6)
  // 電子織物。刺繍の回路板と、手前へ傾いた触れる画面。
  k.at(-8.0,1.86,23.33,0,()=>{k.box(-.66,.66,-.88,.88,-.03,.03,0x141416,M.flat,{under:1});k.sheet('circuit',0,0,-.034,1.28,1.72);k.box(-.66,.66,-.90,-.87,-.05,.03,0x9b5c33,M.wood)});k.at(-8.0,0,22.42,0,()=>{for(const x of [-.55,.55])k.box(x-.05,x+.05,0,.74,-.06,.30,0x1d1e21);k.quad([-.78,.80,-.42],[.78,.80,-.42],[.78,1.02,.42],[-.78,1.02,.42],0x141518,M.flat);k.quad([-.70,.814,-.38],[.70,.814,-.38],[.70,1.012,.37],[-.70,1.012,.37],0xffffff,M.screen,{uv:k.slots.touch,power:.44});k.box(-.78,.78,.70,.80,-.42,-.40,0x141518);for(const x of [-.78,.78])k.quad([x,.70,-.42],[x,.70,.42],[x,1.02,.42],[x,.80,-.42],0x141518)});O.shadow(s,-8.0,22.42,.85,.5,0,.5,false)
  // すりガラスの正面。黒い枠、欄間、開いた扉。
  const pane=(a,b,y,h)=>{k.quad([a,y,23.385],[b,y,23.385],[b,h,23.385],[a,h,23.385],0xd9d6cc,M.frost,{uv:[0,0,b-a,h-y]});for(const x of [a,b])k.box(x-.028,x+.028,y-.028,h+.028,23.35,23.41,iron,M.flat);for(const v of [y,h])k.box(a,b,v-.028,v+.028,23.35,23.41,iron,M.flat)}
  pane(-7.18,-6.36,.06,2.42);pane(-6.36,-5.54,.06,2.42);for(const a of [-7.18,-6.36,-5.50])pane(a,a+(a<-5.6?.82:1.0),2.52,3.42);for(const a of [-5.50,-4.50])k.box(a-.03,a+.03,0,2.45,23.34,23.62,iron);k.box(-5.5,-4.5,2.42,2.50,23.34,23.62,iron);sign(k,'signMinistry',-5.95,3.78,23.385,0,.82);k.at(-5.48,0,23.62,0,()=>{k.box(-.03,.02,0,2.38,0,.94,iron);k.box(.02,.024,.10,2.30,.09,.85,0xd9d6cc,M.frost)})
  // ナガランドの工芸。灰色の天板の台と、壁の画面。
  k.box(-3.98,-3.42,.82,.88,17.0,20.3,0xaaa79f,M.marble);k.box(-3.94,-3.42,0,.82,17.05,20.25,0x7f4a2b,M.wood);for(let i=0;i<4;i++)k.box(-3.95,-3.94,.06,.78,17.1+i*.80,17.84+i*.80,0x6f3f25,M.wood);lit(k,'naga',-3.31,2.12,18.65,2.1,1.26,-PI/2,.46)
  k.at(-3.72,.88,17.45,-PI/2,()=>{k.lathe(0,0,0,[[.12,0],[.13,.05],[.07,.17],[0,.17]],14,0xb3332c,M.cloth);k.tube([[0,.16,0],[.01,.38,0]],[.018,.014],6,0x3b2a20,M.wood);k.tube([[.01,.36,0],[.012,.50,0]],[.016,.004],6,0xe6e0d2,M.cloth);for(const x of [-1,1])k.ball([x*.12,.10,0],[.05,.09,.07],8,0xb8242a,M.cloth,{rough:.2,seed:3})});k.at(-3.70,.88,18.2,-PI/2,()=>{for(const x of [-1,1])k.tube(O.bend([[x*.16,0,0],[x*.20,.22,0],[x*.02,.30,0]],8),[.055,.052,.048,.044,.038,.032,.025,.018,.008],9,0x322a24,M.wood)});k.at(-3.70,.88,18.95,-PI/2,()=>{k.lathe(.0,0,0,[[.13,0],[.15,.12],[.14,.125],[0,.05]],14,0xb79a63,M.cane,{x:1});for(let i=0;i<6;i++)k.tube(O.bend([[0,.05,0],[.05*i-.12,.25,.02],[.09*i-.2,.42+.02*i,0]],4),.006,4,0x5a3520,M.wood);k.lathe(-.24,0,0,[[.05,0],[.05,.30],[0,.30]],10,0xc7a877,M.wood)});O.vessel(k,-3.70,.88,19.65,'neck',.9,0x6b4a30);O.shadow(s,-3.75,18.65,.42,1.75,0,.45,false)
}
function vista(k,s,mobile){
  inRoom(k,s,ROOM.vista)
  // 宇宙の画面。奥へ凹んだ曲面で、左右は籐の折戸と土壁に続く。
  const u=k.slots.vista;k.arc(0,21,4.6,.627,-.627,.34,3.98,0xffffff,M.screen,{way:-1,uv:u,power:.50,n:26});k.curb(0,21,4.5,4.7,-.63,.63,.20,.34,0xece9e2,M.flat,{way:-1,n:26});k.arc(0,21,4.52,-.63,.63,0,.20,0x1d1b1a,M.flat,{way:-1,n:26});k.arc(0,21,4.61,-.64,.64,3.98,4.4,plaster,M.plaster,{way:-1,n:26,z:88})
  for(const x of [-1,1]){
    k.wall(x*3.05,17.2,x*3.05,21.6,0,H,plaster,M.plaster,[],{z:88});skirting(k,x*3.05,17.2,x*3.05,21.6);k.wall(x*2.74,17.27,x*3.05,17.27,0,H,plaster,M.plaster);k.wall(x*3.3,14.9,x*3.3,16.2,0,0,plaster,M.plaster)
    // 籐張りの格子戸。二枚ずつ角度を付けて立つ。
    const fold=[[2.76,17.30],[3.00,17.86],[2.80,18.42]];for(let i=0;i<2;i++){const [a,d]=fold[i],[b,e]=fold[i+1],L=hypot(b-a,e-d),at=(t,y)=>[x*(a+(b-a)*t),y,d+(e-d)*t];k.quad(at(0,.06),at(1,.06),at(1,3.62),at(0,3.62),0xcfae78,M.cane,{x:1,uv:[0,0,L,3.56]});for(let c=0;c<=2;c++)k.beam([...at(c/2,1.84)].map((v,j)=>v),[...at(c/2,1.841)],.001,.001,wood);for(let c=0;c<=2;c++){const p=at(c/2,0);k.box(p[0]-.022,p[0]+.022,0,3.66,p[2]-.022,p[2]+.022,0x82452a,M.wood)}for(let r=0;r<=6;r++)k.beam(at(0,.06+r*.60),at(1,.06+r*.60),.036,.04,0x82452a,M.wood)}
    // 段になった木の陳列台。
    k.box(x>0?1.98:-3.03,x>0?3.03:-1.98,0,.42,18.55,21.42,0x9c5530,M.wood);k.box(x>0?2.32:-3.03,x>0?3.03:-2.32,.42,.70,18.55,21.1,0x9c5530,M.wood);k.box(x>0?2.32:-3.03,x>0?3.03:-2.32,.70,.98,19.1,20.4,0x9c5530,M.wood);O.shadow(s,x*2.45,20,.68,1.55,0,.45,false)
  }
  k.box(-3.05,-2.62,1.05,1.09,18.7,21.3,0x9c5530,M.wood);O.train(k,-2.83,1.09,20.0,PI/2,2.44);lit(k,'rail',-3.04,2.45,20.0,1.72,1.18,PI/2,.50);lit(k,'road',3.04,2.55,19.9,1.95,1.34,-PI/2,.50)
  O.bridge(k,'chenab',2.68,.98,19.75,-PI/2,1.05,'chenab');O.bridge(k,'howrah',2.72,.70,20.78,-PI/2,.62,'howrah');O.bridge(k,'sudarshan',2.72,.70,18.86,-PI/2,.52,'sudarshan');O.bridge(k,'nagpur',2.15,.42,20.75,-PI/2,.72,'nagpur');O.bridge(k,'dhola',2.15,.42,19.85,-PI/2,.72,'dhola');O.bridge(k,'bogibeel',2.15,.42,19.0,-PI/2,.62,'bogibeel');for(const d of [18.92,19.45])k.at(2.98,1.55,d,-PI/2,()=>k.box(-.16,.16,0,.02,-.12,0,0x9c5530,M.wood))
  for(const [d,h] of [[18.9,.42],[19.5,.42],[20.1,.42],[20.7,.42]]){k.box(-2.24,-2.06,h,h+.02,d-.10,d+.10,0x26282b);O.vessel(k,-2.15,h+.02,d,'bowl',.55,0xc9a04c,M.gild);glassBox(k,s,-2.24,-2.06,h+.02,h+.17,d-.10,d+.10)}k.at(-2.6,.70,20.85,PI/2,()=>{k.lathe(0,0,0,[[.20,0],[.20,.03],[0,.03]],20,0x3b2018,M.wood);k.box(-.17,.17,.12,.135,-.035,.035,0xc7c0a6,M.gild);for(const x of [-1,1])k.box(x>0?.12:-.19,x>0?.19:-.12,.03,.12,-.045,.045,0xb9b29c,M.gild);k.lathe(0,.035,-.02,[[.13,0],[.145,.012],[.115,.012]],20,0xc7c0a6,M.gild)})
  // 月着陸機。黒い円柱に大理石調の天板、裾は間接光。
  k.lathe(0,0,18.25,[[.90,.06],[.90,.54]],44,0x20211f,M.flat);k.lathe(0,0,18.25,[[0,.54],[1.04,.54],[1.05,.56],[1.05,.61],[1.03,.625],[0,.625]],48,0xe3ddd4,M.marble,{wrap:4});k.lathe(0,0,18.25,[[.98,.012],[.99,.05],[.90,.055]],44,0xffe0a0,M.glow,{power:.58});O.lander(k,-.04,.625,18.32,PI-.45,1.02);O.shadow(s,0,18.25,1.22,1.22,0,.35);O.shadow(s,-.04,18.32,.44,.44,0,.35,true,.632)
  k.quad([-.40,.012,19.26],[.40,.012,19.26],[.40,.012,20.46],[-.40,.012,20.46],0x2a9aa0,M.water,{power:.60});for(const x of [-.45,.45])k.box(x-.05,x+.05,0,.03,19.24,20.48,0x9c5530,M.wood)
  // 鉱物の円卓。濃い円筒とガラス、内側をなぞる光の輪。
  k.lathe(0,0,21.25,[[.70,0],[.76,.10],[.82,.70],[.84,.74]],44,0x2b3a3a,M.flat,{flute:44,depth:.025});k.lathe(0,0,21.25,[[.84,.74],[.84,.80],[.76,.80],[.76,.66]],44,0x3a4a4b,M.metal);k.lathe(0,0,21.25,[[.76,.66],[0,.66]],40,0x4b4a45,M.flat);k.lathe(0,0,21.25,[[.755,.74],[.735,.745],[.735,.755]],44,0xffe6b0,M.glow,{power:.60});k.lathe(0,0,21.25,[[.46,.66],[.46,.675],[.44,.675]],32,0x7a705a,M.flat);O.minerals(k,0,.665,21.25,.76);s.lathe(0,0,21.25,[[.82,.81],[0,.81]],40,0xdfeef0,M.glass,{power:.07});O.shadow(s,0,21.25,1.0)
  for(let i=0;i<31;i++){const a=-2.95+i*5.9/30;k.box(a-.022,a+.022,4.26,4.40,21-sqrt(max(0,4.55*4.55-a*a)),21.7,0x86402a,M.wood,{under:1})}for(const d of [18,19.6,21.2])k.box(-3.05,3.05,4.40,4.46,d-.03,d+.03,0x5b2c1e,M.wood,{under:1});for(const [a,d] of [[-1.6,18.8],[1.6,18.8],[0,20.2],[-1.6,21],[1.6,21]])O.trackLight(k,a,4.30,d,a,.4)
  O.beltPosts(k,[[-1.22,18.95],[-.62,19.55]]);O.beltPosts(k,[[1.22,18.95],[.62,19.55]]);O.plant(k,-1.75,17.38,{kind:'bush',seed:81,r:.12,h:.15,size:.7});O.plant(k,1.75,17.38,{kind:'fern',seed:82,r:.12,h:.15,size:.5})
}
function states(k,s,mobile){
  inRoom(k,s,ROOM.state)
  partition(k,5.6,14.9,9.86,14.9);partition(k,9.86,14.9,9.86,24.2);partition(k,3.3,16.17,3.3,21.6);k.quad([3.3,0,21.6],[3.05,0,21.6],[3.05,H,21.6],[3.3,H,21.6],plaster,M.plaster,{z:94});partition(k,3.8,24.2,9.86,24.2,H,[[.5,2.7,0,2.82]])
  lit(k,'states',9.85,2.30,18.9,4.6,2.62,-PI/2,.48);sign(k,'signState',9.85,2.35,22.1,-PI/2,.86);O.trough(k,9.44,9.80,16.7,18.4,.28,4,0,.7);O.trough(k,9.44,9.80,19.4,21.2,.28,1,0,.7);k.box(9.38,9.82,0,.34,18.55,19.25,0x7c6a58,M.wood);O.figurine(k,9.6,.34,18.9,.60,0x5b3a28,{seated:true,halo:true,yaw:-PI/2,mat:M.wood})
  // 左の仕切り壁。縦長の画面と、籐扉の木台に載る皿と人形。
  lit(k,'stateTall',3.31,2.05,17.35,1.02,3.06,PI/2,.46);k.box(3.34,3.88,.10,.84,18.2,20.6,0x7f4427,M.wood);k.box(3.40,3.84,0,.10,18.25,20.55,black);for(let i=0;i<4;i++){const d=18.24+i*.59;k.box(3.88,3.888,.16,.78,d+.03,d+.555,0x8d4e2c,M.wood);k.box(3.886,3.892,.22,.72,d+.085,d+.50,0xcdb07c,M.cane,{x:1})}
  k.at(3.52,1.12,18.55,PI/2,()=>k.lathe(0,0,0,[[0,0],[.24,.012],[.27,.03],[0,.02]],26,0xc9a04c,M.gild),{pitch:-PI/2+.12});O.figurine(k,3.60,.84,19.15,.62,0x1f1b19,{yaw:PI/2,halo:true});for(let i=0;i<7;i++)O.figurine(k,3.66,.84,19.6+i*.13,.17+.04*(i%3),[0xb63a2c,0x3f7c4c,0xd29a35][i%3],{n:6,bare:i%2,mat:M.flat,yaw:PI/2});O.shadow(s,3.6,19.4,.42,1.3,0,.45,false)
  // 前壁の裏。配管の棚と、長い籐の収納台。
  k.box(6.05,9.35,.12,.80,14.95,15.50,0x7f4427,M.wood);k.box(6.1,9.3,0,.12,15.0,15.44,black);for(let i=0;i<6;i++){const a=6.09+i*.545;k.box(a+.02,a+.51,.18,.74,15.50,15.508,0x8d4e2c,M.wood);k.box(a+.08,a+.45,.24,.68,15.506,15.512,0xcdb07c,M.cane,{x:1})}
  for(const a of [6.2,7.25,8.3,9.25])k.rod([a,1.30,15.02],[a,3.55,15.02],.016,0x232323,M.metal,8);for(const y of [1.52,2.22,2.92]){k.box(6.15,9.3,y,y+.035,14.94,15.24,0x9a5a30,M.wood);for(let i=0;i<9;i++){const a=6.4+i*.345,j=(i*5+round(y*10))%7;if(j<2)O.vessel(k,a,y+.035,15.09,['neck','jar'][j],.72,[0xa9683c,0xc9a468][j],M.gild);else if(j<5)O.figurine(k,a,y+.035,15.09,.24+.05*(j%3),[0xc9a04c,0x7a4a2c,0xb7b2a6][j%3],{n:6,seated:j===3,yaw:PI});else k.at(a,y+.18,15.10,PI,()=>k.sheet('mini'+(i%6),0,0,0,.20,.26),{pitch:-.12})}}
  k.at(7.1,.80,15.22,PI,()=>O.vessel(k,0,0,0,'wide',.9,0x9c5b3a));O.figurine(k,8.2,.80,15.22,.40,0xc9a04c,{yaw:PI,halo:true});O.elephant(k,6.5,.80,15.24,2.6,.42,0xb7763f,0x7c4a26,M.wood)
  O.roundTable(k,7.5,18.3,.52,.72,0x6b3a22,{mat:M.wood});O.figurine(k,7.5,.72,18.32,.58,0x1f1b19,{yaw:0,halo:true});for(let i=0;i<9;i++){const t=i*.7+.4;O.figurine(k,7.5+sin(t)*.34,.72,18.3-cos(t)*.34,.13,[0xb63a2c,0x4e8a46,0xd9a33a][i%3],{n:6,bare:true,mat:M.flat})}O.shadow(s,7.5,18.3,.60);for(const [a,d,y] of [[8.75,16.35,-2.4],[8.85,21.75,-.8]])O.armchair(k,a,d,y,null,0xcbbba2)
  O.plant(k,9.45,23.65,{kind:'broad',seed:91,r:.24,size:1.1});O.plant(k,9.42,16.02,{kind:'fern',seed:92,size:.7});for(const [i,d] of [[0,23.0],[2,23.35]])O.frame(k,'mini'+i,9.84,1.75,d,.24,.32,-PI/2)
  // 土産店と料理店への案内。来場者が正面の画面を向いた時に、左奥と右手前を示す。
  O.guideStand(k,s,6.95,21.3,-PI/2)
  // 奥の間の正面。黒枠のすりガラス。
  for(const a of [6.98,7.82,8.66]){k.quad([a,.06,24.185],[a+.84,.06,24.185],[a+.84,2.80,24.185],[a,2.80,24.185],0xd9d6cc,M.frost,{uv:[0,0,.84,2.74]});for(const x of [a,a+.84])k.box(x-.028,x+.028,0,2.86,24.15,24.21,iron);for(const y of [.05,1.95,2.82])k.box(a,a+.84,y-.028,y+.028,24.15,24.21,iron)}for(const a of [4.30,6.50])k.box(a-.04,a+.04,0,2.86,24.16,24.44,iron);k.box(4.3,6.5,2.80,2.88,24.16,24.44,iron)
}
// 木の格子天井。
function lattice(k,a0,a1,d0,d1,y,c=0xa8713f,pitch=.52){lid(k,a0,a1,d0,d1,y+.75);for(let a=a0+pitch/2;a<a1;a+=pitch)k.box(a-.02,a+.02,y,y+.09,d0,d1,c,M.wood,{under:1});for(let d=d0+pitch/2;d<d1;d+=pitch)k.box(a0,a1,y+.012,y+.078,d-.02,d+.02,c,M.wood,{under:1})}
function closed(k,a0,a1,d0,d1,h,c,m,holes={}){partition(k,a0,d0,a1,d0,h,holes.front||[],c,{m});partition(k,a0,d1,a1,d1,h,holes.rear||[],c,{m});partition(k,a0,d0,a0,d1,h,holes.left||[],c,{m});partition(k,a1,d0,a1,d1,h,holes.right||[],c,{m})}
function rear(k,s,mobile){
  theatre(k,s,mobile)
  // 省議室。弧の長椅子、円卓、画面、都市の門の模型。
  inRoom(k,s,ROOM.ministry);ground(k,-9.86,-4.1,23.4,31,floorGrey);closed(k,-9.86,-4.1,23.6,31,4.7,plaster,M.plaster,{front:[[4.36,5.36,0,2.42]]});lattice(k,-9.86,-4.1,23.6,31,3.98);seal(k,-9.86,-4.1,23.6,31,4.68,4.76);for(let d=23.7;d<31;d+=.075)k.box(-4.16,-4.11,0,3.0,d,d+.038,0xa36a3b,M.wood)
  lit(k,'innov',-9.85,2.12,27.1,3.3,1.88,PI/2,.48);for(const [d,p] of [[25.0,[[-.55,'patch'],[.5,'cushion']]],[27.1,[[-.7,'phul'],[.1,'patch'],[.8,'cushion']]],[29.2,[[-.4,'patch'],[.5,'phul']]]])O.sofa(k,-9.28,d,PI/2,1.98,{open:true,color:0xb9b2a6,pads:p});O.sofa(k,-7.35,30.45,PI*0+0,2.6,{color:0xb9b2a6,pads:[[-.9,'patch'],[0,'cushion'],[.9,'patch']]})
  O.roundTable(k,-6.6,27.4,.52,.70,0xeae7e0);O.vessel(k,-6.75,.70,27.3,'jar',.6,0x3b5a7a);for(let i=0;i<4;i++)k.at(-6.5+i*.034,.70,27.5,0,()=>k.box(-.014,.014,0,.24,-.09,.09,[0x2b5a97,0xc9662c,0xd9c27a,0x7b2b2b][i]));O.plant(k,-6.82,27.58,{kind:'sword',r:.05,h:.08,y:.70,size:.3,seed:3});O.shadow(s,-6.6,27.4,.62)
  k.at(-5.4,0,30.28,0,()=>{k.box(-.95,.95,0,.80,-.30,.30,0x9c5f38,M.wood);k.box(-.98,.98,.80,.84,-.33,.33,0xbfb9ae,M.marble);k.box(-.82,.62,.84,.90,-.22,.22,0x7a4226,M.wood);k.box(-.78,.58,.90,.905,-.18,.18,0x6f8f76,M.stone);const o=0xd07a22;for(const x of [.12,.42]){k.box(x-.05,x+.05,.905,1.13,-.08,.08,o,M.clay)}k.box(.05,.49,1.13,1.19,-.09,.09,o,M.clay);k.box(.09,.45,1.19,1.25,-.075,.075,o,M.clay);k.box(.17,.37,1.25,1.28,-.05,.05,o,M.clay);k.lathe(-.28,.905,0,[[.11,0],[.10,.02],[.03,.03],[.028,.26],[.04,.27],[.022,.29],[.02,.36],[0,.40]],14,o,M.clay);for(let i=0;i<9;i++)k.ball([-.7+i*.13,.93,-.12+.24*((i*.6)%1)],.022,5,0x3d6f3a,M.leaf);k.at(-.62,.845,-.27,0,()=>k.sheet('book',0,0,0,.18,.24),{pitch:1.45})});k.drape('sariPink',-6.9,2.75,30.93,.55,.95,1.25,0,{deep:.06,folds:5});lit(k,'quiz',-5.45,1.95,30.98,1.45,.85,0,.48);O.shadow(s,-5.4,30.28,1.0,.4,0,.45,false)
  k.at(-9.35,0,30.45,.9,()=>{k.lathe(0,0,0,[[.17,0],[.17,.04],[.13,.08],[.13,.38],[.19,.44],[.19,.47],[0,.47]],20,0xc9a04c,M.gild);k.lathe(0,.47,0,[[.09,0],[.19,.10],[.23,.24],[.19,.38],[.09,.44],[.09,.50],[.15,.55],[.13,.55],[.06,.47]],20,0x6b6156,M.stone);k.box(-.11,.11,.60,.80,-.24,-.20,0x14110d);for(let i=0;i<3;i++)for(const x of [-1,1])k.rod([x*(.10-i*.026),.60+i*.012,-.245+i*.0],[x*(.10-i*.026),.80-i*.014,-.245],.013-i*.003,0xb59a63,M.stone,6)});O.plant(k,-9.4,24.05,{kind:'broad',seed:65,size:.95})
  O.rug(k,'rugPale',-7.5,27.4,2.6,3.0,0)
  // 州の展示室の奥。白い陳列机、長椅子、壁の細密画、緑青の二体。
  inRoom(k,s,ROOM.rear);ground(k,3.8,9.86,24.2,31.4,floorGrey);closed(k,3.8,9.86,24.4,31.2,4.7,plaster,M.plaster,{front:[[.5,2.7,0,2.82]],rear:[[.2,1.8,0,2.55]]});lattice(k,3.8,9.86,24.4,31.2,3.98);seal(k,3.8,9.86,24.4,31.2,4.68,4.76)
  lit(k,'rear',9.85,2.10,27.7,3.3,1.92,-PI/2,.48);k.box(6.42,8.28,0,.94,26.62,28.48,0xeceae4,M.flat);k.box(6.38,8.32,.94,.99,26.58,28.52,0xf2f0ea,M.marble);for(const [i,a] of [[3,6.85],[0,7.35],[5,7.85]])O.frame(k,'mini'+i,a,.46,26.60,.36,.44,0,{color:0xd8d2c4});for(const [i,d] of [[1,27.2],[2,27.9]])O.frame(k,'mini'+i,6.40,.46,d,.40,.44,-PI/2,{color:0xd8d2c4})
  k.box(7.15,7.55,.99,1.21,27.3,27.68,0x9a5630,M.wood);O.figurine(k,7.35,1.19,27.5,.66,0xc9bfae,{seated:true,mat:M.stone,yaw:-.5,n:12});O.figurine(k,7.05,.99,27.05,.34,0xc99a62,{mat:M.wood,yaw:0});k.lathe(6.72,.99,27.02,[[.12,0],[.115,.06],[.07,.13],[.0,.17]],14,0x8d7340,M.gild);for(let i=0;i<6;i++)O.figurine(k,6.62+(i%3)*.13,.99,27.55+(i>2?.16:0),.17+.03*(i%2),0xb98549,{n:6,seated:i%2,mat:M.wood});k.at(7.88,.99,27.35,0,()=>{for(let i=0;i<5;i++)k.box(-.16+i*.018,.16-i*.018,i*.045,(i+1)*.045,-.13+i*.015,.13-i*.015,0xc99a56,M.wood);k.lathe(0,.22,0,[[.055,0],[.05,.10],[.02,.18],[0,.20]],10,0xc99a56,M.wood);for(const x of [-1,1])for(const z of [-1,1])k.lathe(x*.12,.045,z*.09,[[.024,0],[.02,.10],[0,.15]],7,0xc99a56,M.wood)});O.frame(k,'mini2',7.95,1.10,27.9,.22,.20,0,{pitch:.3,t:.015});O.frame(k,'book',8.1,1.08,27.05,.13,.17,0,{pitch:.25,t:.006});glassBox(k,s,6.62,6.86,.99,1.40,28.05,28.29);O.vessel(k,6.74,1.0,28.17,'jar',1.0,0xc9a04c,M.gild);O.shadow(s,7.35,27.55,1.1,1.1,0,.45,false)
  // 画面の下の丸い長椅子と、その右の低い台に立て掛けた二枚の絵。
  O.shellSofa(k,9.30,28.24,-PI/2,1.80,0xb8ad9b,[[-.48,'leafpad'],[.44,'leafpad']]);O.shadow(s,9.28,28.24,.52,1.0,0,.45,false);k.box(9.20,9.84,0,.20,26.12,27.16,0x5b5047,M.wood);O.frame(k,'mini5',9.66,.47,26.96,.30,.42,-PI/2,{color:0xb5432f,pitch:-.18});O.frame(k,'patch',9.46,.42,26.52,.52,.36,-PI/2,{color:0xc9a05c,pitch:-.30})
  // 画面の右に縞の茣蓙と小さい額二枚、左に額三枚。
  k.box(9.815,9.845,1.42,2.74,25.0,25.5,0x17171a,M.cloth,{under:1});k.sheet('mat',9.812,2.08,25.25,.48,1.30,-PI/2);for(const [i,y] of [[0,2.0],[1,1.58]])O.frame(k,'mini'+i,9.84,y,25.76,.20,.28,-PI/2);for(const [i,d,y,w,h,c] of [[4,29.94,2.42,.26,.36,0xf0eee8],[3,30.32,2.02,.40,.26,0x2b2019],[5,29.62,1.94,.34,.24,0x2b2019]])O.frame(k,'mini'+i,9.84,y,d,w,h,-PI/2,{color:c})
  // 後ろの壁。白い幕、長い木の植木箱と葉、その手前に白い管の物掛け。
  k.quad([6.75,1.34,31.17],[8.15,1.34,31.17],[8.15,2.50,31.17],[6.75,2.50,31.17],0xffffff,M.print,{uv:k.slots.cloth10});O.trough(k,6.10,7.95,30.86,31.14,.32,7,0,.72);O.foldRack(k,6.52,30.40,.10);O.shadow(s,6.52,30.40,.52,.34,.10,.35,false);O.shadow(s,7.02,30.9,1.05,.26,0,.4,false)
for(const z of [0,.44])O.figurine(k,9.42,0,25.0+z,1.16,0x6fa08a,{yaw:-PI/2,n:12,halo:false});O.plant(k,9.5,24.72,{kind:'broad',seed:66,size:.9})
  k.at(8.95,0,30.75,0,()=>{for(let i=0;i<5;i++)k.lathe(0,.25+i*.42,0,[[0,0],[.26,0],[.26,.025],[0,.025]],18,0xb98a55,M.wood);k.post(0,0,.03,0,2.1,8,0x8d5a32,M.wood);for(let i=0;i<4;i++)O.figurine(k,.1,.275+i*.42,-.08,.26,[0xc9a04c,0x7a4a2c,0xb7b2a6,0xb98549][i],{n:7,seated:i%2})});k.sheet('bazaar',6.02,1.72,31.185,.56,.77,0);k.box(4.74,5.06,2.72,2.90,31.12,31.2,0xf0f0ea);k.sheet('exit',4.9,2.81,31.115,.30,.135,0,M.screen,{power:.55});for(const a of [4.0,5.6])k.box(a-.045,a+.045,0,2.60,31.13,31.46,iron);k.box(4.0,5.6,2.55,2.63,31.13,31.46,iron);const leaf=(a,d,yaw,w,h)=>k.at(a,0,d,yaw,()=>{for(const x of [0,w-.06])k.box(x,x+.06,.02,h,-.025,.025,iron);for(const y of [.02,h-.08])k.box(0,w,y,y+.08,-.025,.025,iron);k.quad([.06,.1,0],[w-.06,.1,0],[w-.06,h-.08,0],[.06,h-.08,0],0xdfe6e2,M.frost)});leaf(4.02,31.12,-1.72,1.05,2.5)
  for(const a of [6.98,7.82,8.66]){for(const [y,h] of [[.06,2.42],[2.5,3.5]])k.quad([a,y,24.42],[a+.84,y,24.42],[a+.84,h,24.42],[a,h,24.42],0xc9cac6,M.frost,{uv:[0,0,.84,h-y]});for(const x of [a,a+.84])k.box(x-.028,x+.028,0,3.55,24.40,24.46,iron);for(const y of [.05,2.46,3.52])k.box(a,a+.84,y-.03,y+.03,24.40,24.46,iron)}
}
function theatre(k,s,mobile){
  inRoom(k,s,ROOM.hall);const a0=-3.9,a1=3.6,c=0x6b5b4c,panel=0x4d3b31
  ground(k,a0,a1,24.2,32.62,0xa59880,M.carpet);partition(k,a0,24.4,a1,24.4,4.9,[[.7,2.1,0,2.42]],0xb79f84);partition(k,a0,37,a1,37,4.9,[],0xc2a88b)
  for(const a of [a0,a1]){const x=a<0?1:-1;partition(k,a,24.4,a,37,4.9,[],panel,{m:M.wood});for(let d=24.7;d<30;d+=1.06)k.box(x>0?a:a-.03,x>0?a+.03:a,.1,4.8,d-.012,d+.012,0x2e221b,M.wood);for(const d of [25.8,27.9]){k.lathe(a+x*.09,2.15,d,[[.055,0],[.055,.26],[0,.26]],12,0x26221f,M.metal);for(const y of [2.145,2.415])k.lathe(a+x*.09,y,d,[[.045,0],[0,.001]],10,0xffd08a,M.glow,{power:.62})}k.box(x>0?a+.04:a-.32,x>0?a+.32:a-.04,2.95,3.45,29.1,29.4,0x1b1b1c);k.drape(null,a+x*.18,4.72,31.5,3.3,3.3,4.62,x>0?PI/2:-PI/2,{c:0xb4531f,folds:15,deep:.11,nx:mobile?44:76,ny:2});k.drape(null,a+x*.14,4.72,35.0,3.2,3.2,3.95,x>0?PI/2:-PI/2,{c:0xa94b1c,folds:13,deep:.10,nx:mobile?36:64,ny:2})}
  // 格子の黒い天井と斜めの線状灯。
  lid(k,a0,a1,24.4,37,5.6);seal(k,a0,a1,24.4,37,4.88,5.62);for(let a=a0;a<=a1;a+=.42)k.box(a-.012,a+.012,5.0,5.06,24.4,37,0x1c1c1d);for(let d=24.4;d<37;d+=.42)k.box(a0,a1,5.005,5.055,d-.012,d+.012,0x1c1c1d);for(let i=0;i<9;i++){const d=25.2+i*.82,a=[-3.0,.1,2.0][i%3];k.beam([a,4.96,d],[a+1.25,4.96,d+.75],.06,.05,0xfff2dc,M.glow,{power:.60})}for(const a of [-2.4,-.8,.9,2.4])O.trackLight(k,a,4.95,32.0,PI,.75)
  // 舞台。等しい幅の透かし板三枚を後ろから照らし、階段寄りの一枚は消灯。右手の五段は舞台の中へ引き込む。
  inRoom(k,s,ROOM.stage);k.box(a0,2.47,.70,.75,32.6,37,0x7b6a58,M.plank);k.box(2.47,a1,.70,.75,33.5,37,0x7b6a58,M.plank);k.box(2.43,2.47,0,.70,32.62,33.52,0x2b211b,M.wood);k.quad([2.47,0,33.5],[a1,0,33.5],[a1,.70,33.5],[2.47,.70,33.5],0x5f564a,M.carpet)
  for(let i=0;i<5;i++){const d=32.6+i*.225,y=.15*(i+1);if(i<4)k.box(2.47,a1,0,y,d,33.5,0x5f564a,M.carpet);k.box(2.47,a1,y-.028,y+.003,d-.006,d+.035,0xd2c8b6,M.flat,{under:1})}
  k.room(ROOM.hall);k.box(a0,2.47,0,.70,32.62,32.66,0x231c18,M.wood);for(const [l,r,off] of [[-3.20,-1.53,0],[-1.50,.17,0],[.20,1.87,0],[1.92,2.44,1]]){k.quad([l,.09,32.60],[r,.09,32.60],[r,.64,32.60],[l,.64,32.60],0xffffff,M.lattice,{uv:[0,0,r-l,.55],x:off});for(const x of [l,r])k.box(x-.012,x+.012,.075,.655,32.585,32.62,0x231c18,M.wood);if(!off){for(const y of [.095,.625])k.quad([l+.014,y,32.594],[r-.014,y,32.594],[r-.014,y+.012,32.594],[l+.014,y+.012,32.594],0xffe6a6,M.glow,{power:.60});for(const x of [l+.014,r-.026])k.quad([x,.095,32.594],[x+.012,.095,32.594],[x+.012,.637,32.594],[x,.637,32.594],0xffe6a6,M.glow,{power:.60})}}
  inRoom(k,s,ROOM.stage);for(let i=0;i<4;i++)k.box(-3.42+.03*i,-2.30+.02*i,.75+.045*i,.79+.045*i,32.85,34.75-.03*i,0x2456a5,M.cloth)
  // 右奥の透明な演台、真鍮の灯火台、黒い脚の低い長机。
  O.lectern(k,s,2.92,.75,34.85,.22);O.oilLamp(k,3.18,.75,35.25,1.04);k.box(2.40,3.28,1.09,1.12,36.42,36.82,0x6b4a30,M.wood);for(const a of [2.44,3.24])for(const d of [36.46,36.78])k.rod([a,.75,d],[a,1.09,d],.011,0x1b1b1c,M.metal,5);O.shadow(s,2.92,34.85,.30,.24,.22,.35,false,.756);O.shadow(s,3.18,35.25,.18,.18,0,.4,true,.756);O.shadow(s,2.84,36.62,.5,.26,0,.4,false,.756)
  k.room(ROOM.hall);lit(k,'stage',-.22,2.80,36.94,4.86,2.78,0,.52);k.box(-3.62,-2.86,.75,2.75,36.93,36.98,0xe4ddd0,M.flat);k.box(-2.95,-2.91,1.70,1.77,36.90,36.93,0x8b8b88,M.metal);for(const a of [-1.9,1.5]){k.box(a-.32,a+.32,4.50,4.55,33.6,34.24,0xe9e6df,M.flat,{under:1});for(const x of [-.2,.2])k.rod([a+x,4.55,33.92],[a+x,5.0,33.92],.006,0x222222,0,4)}
  for(const [a,d] of pools){k.rod([a,4.96,d],[a,5.03,d],.02,0x17181a,0,6);k.lathe(a,4.68,d,[[.068,0],[.075,.02],[.075,.26],[.05,.30],[0,.30]],12,0x17181a);k.lathe(a,4.685,d,[[.062,0],[0,.002]],12,0xfff3dc,M.glow,{power:.75})}
  // 右の壁際の肘掛椅子。花柄の座布団を載せる。
  for(const d of [31.0,31.68]){O.chair(k,3.09,d,-PI/2);O.pad(k,3.18,.63,d,-PI/2,'crewel',.18,0xd8d0bc,-.22)}O.shadow(s,3.09,31.34,.34,.72,0,.45,false)
  const rows=6,cols=7;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=-2.28+i*.68;O.chair(k,a,27.5+j*.74,PI);}
  O.shadow(s,-.25,29.4,2.4,2.2,0,.42,false);for(const x of [-1,1])for(const d of [26.7,27.5])k.at(x>0?a1-.02:a0+.02,1.75,d,x>0?-PI/2:PI/2,()=>{for(const v of [-1,1])k.quad([v*.02,.32,-.02],[v*.10,.32,-.02],[v*.20,-.42,-.03],[v*.12,-.42,-.03],0xe9e2d6,M.cloth);k.lathe(0,.30,-.02,[[.045,0],[.03,.05],[0,.05]],8,0xb63a2c,M.cloth)})
}
function shop(k,s,mobile){
  const q=O.seeded(101)
  // 物販へ向かう細い通路。両側の壁に鞄と飾り紐。
  inRoom(k,s,ROOM.lane);ground(k,4.0,5.6,31.2,41.5,floorGrey);closed(k,4.0,5.6,31.4,41.5,4.8,plaster,M.plaster,{front:[[0,1.6,0,2.55]],right:[[1.6,3.4,0,2.6]]});lid(k,3.9,5.8,31.2,41.7,5.4);seal(k,4.0,5.6,31.4,41.5,4.78,5.42);ground(k,5.6,5.8,33.0,34.8,floorGrey);for(const [a,b] of [[4.0,5.6]])k.quad([a,2.55,31.2],[b,2.55,31.2],[b,2.55,31.4],[a,2.55,31.4],iron);k.tube([[4.5,4.75,31.5],[4.5,4.75,41.4]],.14,12,0xa9adb0,M.metal);k.tube([[5.15,4.85,31.5],[5.15,4.85,41.4]],.08,10,0x8f9498,M.metal);for(let d=32.4;d<41;d+=1.7)O.trackLight(k,4.85,4.62,d,d,.3)
  k.box(4.22,5.38,0,2.1,41.44,41.5,0xd8d2c6,M.flat);k.sheet('exit',4.8,2.36,41.42,.42,.19,0,M.screen,{power:.55});k.box(5.22,5.26,.98,1.06,41.38,41.44,0x8b8b88,M.metal)
  // 扉を入ってすぐ左の壁の赤い表示。
  k.at(4.01,2.26,31.98,PI/2,()=>{k.box(-.30,.30,-.24,.24,-.03,0,0x8f2417,M.flat,{under:1});k.sheet('vip',0,0,-.033,.60,.48,0,M.screen,{power:.50})})
  const bag=(a,y,d,yaw,name,w=.34)=>k.at(a,y,d,yaw,()=>{const u=k.slots[name];k.quad([-w*.5,-.32,-.07],[w*.5,-.32,-.07],[w*.42,0,-.045],[-w*.42,0,-.045],0xffffff,M.print,{uv:u});for(const x of [-1,1])k.quad([x*w*.5,-.32,-.07],[x*w*.5,-.32,.05],[x*w*.42,0,.03],[x*w*.42,0,-.045],0x7b3340,M.cloth);k.quad([-w*.5,-.32,-.07],[w*.5,-.32,-.07],[w*.5,-.32,.05],[-w*.5,-.32,.05],0x7b3340,M.cloth);k.tube(O.bend([[-w*.25,0,-.045],[0,.42,-.03],[w*.25,0,-.045]],8),.008,4,0x231d1b,M.cloth)})
  const string=(a,y,d,L,seed)=>{const r=O.seeded(seed);for(let i=0;i<L/.105;i++){const h=y-i*.105;k.ball([a,h,d],[.017,.019,.017],5,[0xd23a4a,0xe6b52e,0x2f9a8c,0x7c3b9a,0xe07b2c][r()*5|0],M.gild);if(i%3===1){k.ball([a,h-.05,d],[.030,.024,.045],6,[0x2f7d5c,0x8c2a44,0x2a5fa0,0xd98b35][r()*4|0],M.gild);k.rod([a,h-.05,d+.04],[a,h-.03,d+.085],.008,0xd9b13a,M.gild,3)}}k.lathe(a,y-L-.04,d,[[.022,0],[.012,.035],[0,.04]],6,0xc9a04c,M.gild)}
  for(let i=0;i<9;i++)bag(4.13,2.12+.02*(i%3),32.6+i*.52,PI/2,['patch','phul','geo','rugPale','cushion'][i%5]);for(let i=0;i<13;i++)string(4.05,2.35,37.4+i*.29,1.15+.3*(i%3),200+i);k.rod([4.12,2.62,32.3],[4.12,2.62,41.2],.012,0x232323,M.metal,6);for(let i=0;i<7;i++)bag(5.47,2.12,35.4+i*.50,-PI/2,['phul','patch','rugDark','geo'][i%4]);k.rod([5.48,2.62,35.1],[5.48,2.62,41.2],.012,0x232323,M.metal,6);for(let i=0;i<8;i++)string(5.54,2.4,39.0+i*.28,1.2+.25*(i%3),300+i);for(const [a,d0,d1] of [[4.18,33,37],[5.44,36,41]])for(let d=d0;d<d1;d+=.62){k.box(a-.17,a+.17,.02,.30,d,d+.50,[0x1f9aa0,0xc4482c,0x2b4f9e][round(d*3)%3],M.crate);for(let i=0;i<9;i++)k.ball([a-.11+.11*(i%3),.31+.02*q(),d+.10+.15*(i/3|0)],[.05,.035,.06],4,[0xd23a4a,0xe6b52e,0x2f9a8c,0x7c3b9a,0xe8e0cc][q()*5|0],M.cloth)}
  // 店舗。黒い鉄の格子棚に木箱、彫像と装身具、中央の売り台。
  inRoom(k,s,ROOM.shop);ground(k,5.8,9.86,32.2,38.6,0xa9693c);closed(k,5.8,9.86,32.2,38.6,4.2,0xc9ad88,M.plaster,{left:[[.8,2.6,0,2.6]]});lid(k,5.8,9.86,32.2,38.6,4.1);for(let a=5.8;a<9.86;a+=.34)k.box(a-.01,a+.01,3.52,3.57,32.2,38.6,0x1b1a19);for(let d=32.2;d<38.6;d+=.34)k.box(5.8,9.86,3.525,3.565,d-.01,d+.01,0x1b1a19);for(let i=0;i<12;i++)k.box(6.35+(i%4)*.98,6.51+(i%4)*.98,3.505,3.52,33.1+(i/4|0)*2.0,33.26+(i/4|0)*2.0,0xfff0d0,M.glow,{power:.62,under:1});for(const d of [33.0,34.8])k.box(5.58,5.82,0,2.65,d-.03,d+.03,iron);k.box(5.58,5.82,2.6,2.66,33.0,34.8,iron)
  const shelf=(l,r,yaw,place)=>place(()=>{const w=r-l,n=round(w/.62),e=w/n,ys=[.12,.58,1.02,1.46,1.90,2.34];for(let i=0;i<=n;i++)for(const z of [-.36,-.02])k.box(l+i*e-.012,l+i*e+.012,0,i%2?2.36:2.62,z-.012,z+.012,iron,M.metal);for(const y of ys){k.box(l,r,y-.012,y+.006,-.37,-.01,0x4a3426,M.wood)}
    for(let i=0;i<n;i++)for(let j=0;j<ys.length;j++){const x=l+(i+.5)*e,y=ys[j]+.006,z=-.20,v=(i*7+j*5+round(l*3))%8;if(v===0||v===6){for(const t of [-1,1])k.box(x+t*e*.46-.012,x+t*e*.46+.012,y,y+.40,-.36,-.02,0x9a5a30,M.wood);k.box(x-e*.46,x+e*.46,y+.38,y+.40,-.36,-.02,0x9a5a30,M.wood);k.box(x-e*.46,x+e*.46,y,y+.40,-.03,-.02,0xf0b45c,M.glow,{power:.44});for(const t of [-.13,.13])v?O.trinket(k,x+t,y,z,.29,0xc99a56,{seated:t>0,mat:M.wood}):O.elephant(k,x+t,y,z,1.3,.26,0xe9e4d8,0xcfc7b4,M.stone)}
      else if(v===3&&j>2){for(const t of [-.12,.12]){k.lathe(x+t,y,z,[[.05,0],[.05,.03],[.035,.10],[.055,.20],[.028,.27],[0,.29]],8,0x1c1b1c,M.cloth);k.lathe(x+t,y+.15,z-.012,[[.058,0],[.062,.02],[.050,.05]],8,[0xc9a04c,0x3f8c8a][t>0?1:0],M.gild)}}
      else{const c=[0xc08a48,0xcf9f52,0xb8b2a6,0xa97a40][v%4];for(let t=0;t<(mobile?3:4);t++)O.trinket(k,x-e*.36+t*e*(mobile?.36:.24),y,z+.05*(t%2),.17+.07*((t+j)%3),c,{seated:(t+i)%2,mat:v%3?M.gild:M.wood,halo:t%3===2})}}})
  shelf(-2.8,2.75,0,fn=>k.at(9.86,0,35.45,-PI/2,fn));shelf(-1.75,1.4,0,fn=>k.at(7.75,0,38.6,0,fn))
  k.box(6.95,8.35,.66,.72,34.6,36.6,0x8d5430,M.wood);for(const a of [7.0,8.3])for(const d of [34.65,36.55])k.box(a-.035,a+.035,0,.66,d-.035,d+.035,0x6b3a22,M.wood);k.quad([6.9,.728,34.7],[7.9,.728,34.7],[7.9,.728,35.5],[6.9,.728,35.5],0xffffff,M.print,{uv:k.slots.patch})
  // 天然石の小さな樹、真鍮の像、箱に入れた小物。
  for(let i=0;i<(mobile?18:30);i++){const a=7.08+(i%6)*.22,d=35.62+(i/6|0)*.19,c=[0xd8a99a,0xe6d9a0,0x7a5a86,0x8fae8c,0xd7d2c6,0xb8593c][(i*5)%6];k.lathe(a,.72,d,[[.028,0],[.026,.02],[.006,.03],[.005,.09],[0,.09]],5,0x6b4a2c,M.wood);for(let j=0;j<7;j++){const t=j*2.4;k.ball([a+sin(t)*.045*(.5+.5*((j*.6)%1)),.80+.05*((j*.37)%1),d-cos(t)*.045],[.016,.012,.016],4,c,M.gem)}}for(let i=0;i<16;i++)O.trinket(k,7.06+(i%8)*.165,.735,34.78+(i>7?.24:0),.16+.05*(i%3),0xc9a04c,{seated:i%2,halo:i%5===0})
  k.box(8.25,9.15,.0,.78,32.25,33.0,0x7f4a2b,M.wood);k.drape('patch',8.24,.80,32.62,.72,.72,.74,-PI/2,{deep:.02,folds:2});for(const [i,name] of ['sariBlue','geo','sariPink','brocade','rugPale','sariOrange'].entries())k.at(6.15+i*.34,0,38.55,0,()=>k.drape(name,0,2.55,-.30,.30,.32,1.75,0,{deep:.04,folds:3}));k.rod([6.0,2.56,38.24],[8.1,2.56,38.24],.012,0x232323,M.metal,6);k.sheet('brocade',9.0,2.95,32.215,.62,.86,PI);for(const [i,a] of [[0,6.3],[3,7.0],[5,7.6]])O.frame(k,'mini'+i,a,2.0,32.215,.30,.38,PI);for(let i=0;i<4;i++)k.box(8.35+.2*i,8.5+.2*i,.78,.80+.05*(i+1),32.4,32.75,[0x2d6d74,0x9c4a2c,0x3b4a8c,0xb08a3a][i],M.crate);O.shadow(s,7.65,35.6,.85,1.15,0,.5,false)
}
