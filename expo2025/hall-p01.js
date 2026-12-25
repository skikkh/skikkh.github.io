// P01 アイルランド館の館内。順路は 楕円I（自然）→ 楕円II（工芸）→ 葉形の通路 → 楕円III（映像と演奏）→ 西の扉。
// 平面は第166回の外壁の断面、公式冊子58〜74頁の三つの楕円、会期中の来場写真の透視から求めた。
import * as T from './lib/three.module.min.js'
import {FLOOR,LINING,HALF,LIFT,lime,one,two,three,arcs,solid,interior,kind,entry,exit,passages,doorSpan,exitSpan} from './hall-p01-kit.js'
import {habitat,habitatLamps} from './hall-p01-habitat.js'
import {craft,craftLamps,backstage} from './hall-p01-craft.js'
import {printSheet} from './hall-p01-print.js'
import {access} from './hall-p01-route.js'
import {theatre,theatreLamps,screenSpan} from './hall-p01-theatre.js'

const wood=[.074,.067,.060],dark=[.030,.031,.034],charcoal=[.044,.045,.049],black=[.012,.012,.014]
const cream=[.62,.54,.41],oak=[.52,.31,.135],steel=[.20,.205,.21]
// 入口と出口の閉じた面だけを開ける。隣館の部材と同じ館の他の面には触れない。
function openDoors(meshes){
 const shell=meshes.find(m=>m.userData.label==='3-13-0')
 if(!shell)throw Error('アイルランド館の外壁が見つかりません')
 if(shell.userData.p01Open)return shell.userData.p01Open
 const g=shell.geometry,p=g.attributes.position,I=g.index.array
 const near=(x,z,a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)
  const u=((x-a[0])*dx+(z-a[1])*dz)/l,d=((x-a[0])*dz-(z-a[1])*dx)/l
  return [u,l,d]
 }
 const on=(x,z,a,b)=>{const [u,l,d]=near(x,z,a,b);return u>-.03&&u<l+.03&&Math.abs(d)<.03}
 const count={entry:0,exit:0,slats:0,sill:0}
 for(let i=0;i<I.length;i+=3){
  const v=[I[i],I[i+1],I[i+2]]
  if(v[0]===v[1]||v[1]===v[2])continue
  const x=v.map(j=>p.getX(j)),y=v.map(j=>p.getY(j)),z=v.map(j=>p.getZ(j))
  const lo=Math.min(...y),hi=Math.max(...y)
  if(Math.min(...x)>264.4&&hi<2.36&&lo>.09&&hi-lo>1&&v.every((_,j)=>on(x[j],z[j],entry.a,entry.b))){
   I[i+1]=I[i+2]=I[i];count.entry++;continue
  }
  if(Math.max(...x)>247.15||Math.min(...x)<245.8||Math.min(...z)<-122.4||Math.max(...z)>-120.05)continue
  const curved=j=>on(x[j],z[j],exit.a,[246.37,-120.39])||on(x[j],z[j],[246.37,-120.39],exit.m)||on(x[j],z[j],exit.m,exit.b)
  if(lo>.28&&hi>2.49&&hi<2.55&&[0,1,2].every(curved)){I[i+1]=I[i+2]=I[i];count.exit++;continue}
  // 扉に付いた縦桟9本。両脇の通し材（上端9.34m）は残す。
  if(hi<2.37&&lo>.22&&Math.max(...z)<-120.40&&Math.min(...z)>-122.06){I[i+1]=I[i+2]=I[i];count.slats++;continue}
 }
 // 出口の扉の下は、既存の下端0.30mから館内の床の高さまで下げる。
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  for(let j=0;j<3;j++){
   const k=I[i+j],x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   if(Math.abs(y-exit.sill)<.012&&x>246.2&&x<246.95&&z<-120.09&&z>-122.37&&
    (on(x,z,exit.a,[246.37,-120.39])||on(x,z,[246.37,-120.39],exit.m)||on(x,z,exit.m,exit.b))){p.setY(k,FLOOR);count.sill++}
  }
 }
 if(count.entry!==2||count.exit!==6||count.slats!==168)throw Error('アイルランド館の扉の面が基準と違います '+JSON.stringify(count))
 g.index.needsUpdate=true;p.needsUpdate=true
 shell.userData.p01Open=count
 return count
}

const gapOne=(x,z)=>one.gap(x,z),gapTwo=(x,z)=>two.gap(x,z),gapThree=(x,z)=>three.gap(x,z)

function shellRooms(k,craftShell){
 // 楕円I。天井高は屋上デッキの面3.68mから床組みを除いた値。
 const topI=3.22,topII=3.30,topT=3.05,topIII=6.25,tall=7.35
 const rim=arcs(one,LINING,(x,z)=>gapTwo(x,z)>HALF&&gapThree(x,z)>HALF&&!doorSpan(x,z))
 for(const line of rim){
  // 入口の戸のまわりは黄緑、それ以外は灰黒の塗装。境は館名壁の陰になる位置。
  const green=line.filter(([x,z])=>z< -124.9),grey=line.filter(([x,z])=>z>= -125.2)
  if(green.length>1)k.wall(green,FLOOR,topI,lime,kind.matte)
  if(grey.length>1)k.wall(grey,FLOOR,topI,charcoal,kind.matte)
 }
 for(const line of arcs(one,LINING,doorSpan))k.wall(line,entry.top,topI,lime)
 const inOne=(x,z)=>gapOne(x,z)< -LINING+.05
 const partition=(e,inset,test,opening,head,top,color=wood,code=kind.timber,to=k)=>{
  for(const line of arcs(e,inset,(x,z)=>test(x,z)&&!opening(x,z)))to.wall(line,FLOOR,top,color,code)
  for(const line of arcs(e,inset,(x,z)=>test(x,z)&&opening(x,z)))to.wall(line,head,top,color,code)
 }
 const never=()=>false
 partition(two,-HALF,(x,z)=>inOne(x,z)&&gapThree(x,z)>-HALF,passages.first,2.45,topI)
 partition(three,-HALF,(x,z)=>inOne(x,z)&&gapTwo(x,z)>-HALF,never,0,topI)
 // 楕円II。北西の角は外壁に設備用の戸が並ぶ裏方で、間仕切りの位置は推定。
 const inTwo=(x,z)=>gapThree(x,z)>HALF&&x>250.45&&z> -138.2
 partition(two,LINING,inTwo,passages.first,2.45,topII,dark,kind.matte,craftShell)
 partition(three,-HALF,(x,z)=>gapTwo(x,z)< -LINING+.05&&x>250.45,passages.second,2.75,topII,wood,kind.timber,craftShell)
 // ハープの角だけが淡い灰色。北は裏方で、壁は東へ延びてから北へ折れる。
 craftShell.wall([[backstage.x,backstage.z],[250.45,backstage.z],[250.45,-127.2]],FLOOR,topII,[.245,.242,.236])
 craftShell.wall([[backstage.x,backstage.z],[backstage.x,-138.2],[258.78,-138.2]],FLOOR,topII,dark)
 // 葉形の空間。IとIIIの上で外壁が立ち上がるため、階段の上は天井まで抜ける。
 const inLeaf=(x,z)=>gapTwo(x,z)< -HALF&&gapThree(x,z)< -HALF+.001
 const liftX=256.45
 for(const line of arcs(three,HALF,(x,z)=>gapTwo(x,z)< -HALF+.04&&x<liftX&&!passages.second(x,z)))k.wall(line,FLOOR,tall,wood,kind.timber)
 for(const line of arcs(three,HALF,(x,z)=>gapTwo(x,z)< -HALF+.04&&passages.second(x,z)&&x<liftX))k.wall(line,2.75,tall,wood,kind.timber)
 for(const line of arcs(two,HALF,(x,z)=>gapThree(x,z)< -HALF+.04&&x<liftX&&!passages.third(x,z)))k.wall(line,FLOOR,tall,wood,kind.timber)
 for(const line of arcs(two,HALF,(x,z)=>gapThree(x,z)< -HALF+.04&&x<liftX&&passages.third(x,z)))k.wall(line,2.70,4.0,wood,kind.timber)
 k.wall([[liftX,-128.6],[liftX,-120.7]],FLOOR,tall,wood,kind.timber)
 // 楕円IIIの内側。映像面の上下は黒、入口側の弧は黒染めの板張り。
 const drum=(x,z)=>gapTwo(x,z)>HALF
 for(const line of arcs(three,LINING,(x,z)=>drum(x,z)&&!exitSpan(x,z)))k.wall(line,FLOOR,topIII,black)
 for(const line of arcs(three,LINING,(x,z)=>drum(x,z)&&exitSpan(x,z)))k.wall(line,exit.top,topIII,black)
 partition(two,-HALF,(x,z)=>gapThree(x,z)< -LINING+.05,passages.third,2.70,topIII)
 // 開口の見込み。二枚の壁面の端どうしを結ぶ。
 const reveal=(e,i0,i1,test,open,head,color=wood)=>{
  const a=arcs(e,i0,(x,z)=>test(x,z)&&open(x,z))[0],b=arcs(e,i1,(x,z)=>test(x,z)&&open(x,z))[0]
  if(!a||!b)return
  for(const end of [0,-1]){const u=a.at(end),v=b.at(end);k.face([[u[0],FLOOR,u[1]],[v[0],FLOOR,v[1]],[v[0],head,v[1]],[u[0],head,u[1]]],color,0)}
  const n=Math.min(a.length,b.length),pick=(l,i)=>l[Math.round(i*(l.length-1)/(n-1))]
  k.ribbon(Array.from({length:n},(_,i)=>[pick(a,i)[0],head,pick(a,i)[1]]),Array.from({length:n},(_,i)=>[pick(b,i)[0],head,pick(b,i)[1]]),color)
 }
 reveal(two,-HALF,LINING,(x,z)=>x>259.5,passages.first,2.45,black)
 reveal(three,-HALF,HALF,(x,z)=>x<256.44,passages.second,2.75,black)
 reveal(two,-HALF,HALF,()=>true,passages.third,2.70,black)
 // 外の戸口の見込み。外壁の面と室内側の仕上げを結ぶ。
 const jamb=(a,b,top,color)=>{for(const [u,v] of [[a[0],b[0]],[a.at(-1),b.at(-1)]])k.face([[u[0],FLOOR,u[1]],[v[0],FLOOR,v[1]],[v[0],top,v[1]],[u[0],top,u[1]]],color)}
 const doorIn=arcs(one,LINING,doorSpan)[0],doorOut=[entry.a,entry.b]
 const same=(l,p)=>Math.hypot(l[0][0]-p[0],l[0][1]-p[1])<Math.hypot(l.at(-1)[0]-p[0],l.at(-1)[1]-p[1])?l:[...l].reverse()
 const din=same(doorIn,entry.a);jamb(doorOut,din,entry.top,black)
 k.flat([entry.a,entry.b,...[...din].reverse()],entry.top,black);k.flat([entry.a,entry.b,...[...din].reverse()],FLOOR,[.06,.06,.062],kind.floor)
 const ein=same(arcs(three,LINING,exitSpan)[0],exit.a),eout=[exit.a,[246.37,-120.39],exit.m,exit.b]
 jamb(eout,ein,exit.top,black)
 k.flat([...eout,...[...ein].reverse()],exit.top,black);k.flat([...eout,...[...ein].reverse()],FLOOR,[.06,.06,.062],kind.floor)
 return {topI,topII,topT,topIII,tall,liftX,drum}
}

function floors(k,room,only){
 const out=.30
 const roomOne=()=>{
  const a=arcs(one,out,(x,z)=>gapTwo(x,z)>-HALF&&gapThree(x,z)>-HALF)[0]
  const b=arcs(three,-HALF+.28,(x,z)=>gapOne(x,z)< -out&&gapTwo(x,z)>-HALF)[0]
  const c=arcs(two,-HALF+.28,(x,z)=>gapOne(x,z)< -out&&gapThree(x,z)>-HALF)[0]
  return join([a,b,c])
 }
 const drum=()=>{
  const a=arcs(three,out,(x,z)=>gapTwo(x,z)>HALF-.02)[0],b=arcs(two,-HALF+.02,(x,z)=>gapThree(x,z)< -out)[0]
  return join([a,b])
 }
 const craftRoom=()=>join([arcs(two,out,(x,z)=>gapThree(x,z)>-HALF+.28)[0],arcs(three,-HALF+.28,(x,z)=>gapTwo(x,z)< -out)[0]])
 const shine=[.040,.042,.045]
 if(only==='three'){k.flat(drum(),FLOOR,[.026,.027,.030],kind.floor);k.flat(drum(),room.topIII,[.020,.020,.023]);return}
 if(only==='craft'){
  // 通路の床と重なる分は3mm下げ、植栽室との境は壁厚の下まで続ける。
  const sill=[.12,.33].map(o=>arcs(two,o,(x,z)=>x>259.5&&z> -128.2&&z< -124.9)[0].map(([x,z])=>[x,FLOOR-.003,z]))
  k.ribbon(sill[0],sill[1],shine,kind.floor);k.flat(craftRoom(),FLOOR-.003,shine,kind.floor);k.flat(craftRoom(),room.topII,[.036,.037,.040]);return}
 k.flat(roomOne(),FLOOR,shine,kind.floor)
 k.flat(roomOne(),room.topI,[.052,.056,.058])
 // 葉形の床と、階段の横に低く張られた通路の天井。
 const leaf=join([arcs(three,-.02,(x,z)=>gapTwo(x,z)< -HALF+.16)[0],arcs(two,-.12,(x,z)=>gapThree(x,z)<.02)[0]])
 k.flat(leaf,FLOOR,[.082,.084,.086],kind.floor)
 k.flat(clip(leaf,p=>p[0]-253.62),room.topT,[.115,.122,.126])
 k.flat(leaf,room.tall,cream)
}
// 向きの異なる弧を端の近い順につなぐ。
function join(list){
 const out=[...list[0]],rest=list.slice(1)
 while(rest.length){
  const e=out.at(-1);let best=[1e9]
  rest.forEach((l,i)=>{for(const r of [0,1]){const p=r?l.at(-1):l[0],d=Math.hypot(p[0]-e[0],p[1]-e[1]);if(d<best[0])best=[d,i,r]}})
  const [l]=rest.splice(best[1],1);out.push(...(best[2]?[...l].reverse():l))
 }
 return out
}
function clip(poly,side){
 const out=[]
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],a=side(p),b=side(q)
  if(a>=0)out.push(p)
  if(a>=0!==b>=0){const t=a/(a-b);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}
 }
 return out
}

// 葉形の空間の階段。一般の来場者は上がらないため、通路から見える形までを作る。
function stairs(k){
 const rise=(3.9-FLOOR)/22,edge=(e,inset,x)=>{
  let a=0,b=0,best=1e9
  for(let i=0;i<720;i++){const t=i*Math.PI/360,p=e.at(t,inset);if((e===three?p[1]<-124.4:p[1]>-125.4)&&Math.abs(p[0]-x)<best){best=Math.abs(p[0]-x);a=t}}
  return e.at(a,inset)
 }
 // 下段は北の弧、上段は南の弧に沿う。踏板は無垢のオーク、蹴込みは黒。
 const flight=(e,x0,x1,y0,count,wide)=>{
  const line=i=>{const x=x0+(x1-x0)*i/count;return [edge(e,.18,x),edge(e,wide,x+(e===three?.22:.10)*(i/count-.2))]}
  const inner=[],outer=[],heights=[]
  for(let i=0;i<count;i++){
   const [a,b]=line(i),[c,d]=line(i+1),y=y0+(i+1)*rise
   k.face([[a[0],y,a[1]],[b[0],y,b[1]],[d[0],y,d[1]],[c[0],y,c[1]]],oak,kind.oak,[0,1.4,1.4,0])
   k.face([[a[0],y-rise,a[1]],[b[0],y-rise,b[1]],[b[0],y-.035,b[1]],[a[0],y-.035,a[1]]],[.03,.027,.024])
   k.face([[a[0],y-.035,a[1]],[b[0],y-.035,b[1]],[b[0],y,b[1]],[a[0],y,a[1]]],oak,kind.oak,[0,1.4,1.4,0])
   outer.push([a[0],y,a[1]]);inner.push([b[0],y,b[1]])
   if(i===count-1){outer.push([c[0],y,c[1]]);inner.push([d[0],y,d[1]])}
  }
  return {outer,inner}
 }
 const low=flight(three,253.70,250.35,FLOOR,11,1.62),mid=FLOOR+11*rise
 const high=flight(two,250.35,253.62,mid,11,1.45)
 const tip=join([arcs(three,.16,(x,z)=>gapTwo(x,z)< -.16&&x<250.40)[0],arcs(two,.16,(x,z)=>gapThree(x,z)< -.16&&x<250.40)[0]])
 k.flat(tip,mid,oak,kind.oak)
 // 下段の内側は床までふさがる腰壁、上段は宙に浮く腰壁とクリーム色の段裏。
 const lift=(l,h)=>l.map(p=>[p[0],p[1]+h,p[2]])
 const off=(l,d)=>l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],w=Math.hypot(b[0]-a[0],b[2]-a[2]);return [p[0]+(b[2]-a[2])/w*d,p[1],p[2]-(b[0]-a[0])/w*d]})
 const wallUp=(l,h,floor,d,color=wood,code=kind.timber)=>{
  const back=off(l,d),a=floor==null?lift(l,-.34):l.map(p=>[p[0],floor,p[2]]),b=floor==null?lift(back,-.34):back.map(p=>[p[0],floor,p[2]])
  k.ribbon(a,lift(l,h),color,code);k.ribbon(b,lift(back,h),color,code);k.ribbon(lift(l,h),lift(back,h),[.026,.025,.024])
  for(const i of [0,l.length-1])k.face([a[i],b[i],lift(back,h)[i],lift(l,h)[i]],[.03,.028,.026])
 }
 wallUp(low.inner,.98,FLOOR,.11);wallUp(high.inner,1.06,null,-.11,cream,kind.matte)
 k.ribbon(lift(high.inner,-.30),lift(high.outer,-.30),cream)
 k.flat(tip,mid-.22,cream)
 const rail=(l,d,h=.80)=>{
  const v=lift(off(l,d),h);k.tube(v,[.021,.021],oak,kind.oak,8)
  for(let i=1;i<v.length;i+=3)k.tube([v[i],[l[i][0],l[i][1]+h-.09,l[i][2]]],[.008,.008],steel,kind.metal,5)
 }
 rail(low.inner,-.075);rail(low.outer,.085);rail(high.inner,.075);rail(high.outer,-.085)
 // 踊り場の下は閉じ、上階の床の小口と腰壁が通路の上に見える。
 const p=edge(three,1.62,250.9),q=edge(two,.14,250.9)
 k.wall([p,q],FLOOR,mid-.05,wood,kind.timber)
 const a=high.inner.at(-1),b=edge(three,.14,253.62)
 k.wall([[253.62,a[2]],b],3.05,4.95,wood,kind.timber)
 k.face([[253.62,3.9,a[2]],[253.62,3.9,b[1]],[256.45,3.9,-128.2],[256.45,3.9,-121.2]],oak,kind.oak,[0,1,1,0])
 // 天窓
 k.disc([253.5,7.33,-124.7],[0,-1,0],.60,[1,1,1],kind.sky,36)
 k.lathe([253.5,7.12,-124.7],[[.61,0],[.61,.22]],cream,0,36)
}

// 昇降機の戸と操作盤、両脇の扉。会期中は案内札で使用を控える表示が立っていた。
function liftWall(k,x){
 const f=x-.012,panel=(z,y,w,h,color,code=0,d=.02)=>k.box([x-d/2,y,z],[d,h,w],color,code)
 k.face([[f,FLOOR,-125.62],[f,FLOOR,-124.56],[f,2.42,-124.56],[f,2.42,-125.62]],[.016,.016,.018])
 for(const z of [-125.60,-124.58])k.box([x-.035,1.27,z],[.07,2.3,.07],[.022,.022,.024],kind.metal)
 k.box([x-.035,2.44,-125.09],[.07,.07,1.09],[.022,.022,.024],kind.metal)
 k.face([[f-.006,FLOOR+.03,-125.54],[f-.006,FLOOR+.03,-124.64],[f-.006,2.38,-124.64],[f-.006,2.38,-125.54]],[.026,.027,.030],kind.glass)
 k.face([[f-.010,.75,-125.26],[f-.010,.75,-124.92],[f-.010,2.16,-124.92],[f-.010,2.16,-125.26]],[.075,.078,.082],kind.glass)
 // 左の消火設備と警報、右の呼び釦と案内。
 panel(-126.02,2.02,.17,.36,[.50,.49,.46]);panel(-126.02,1.50,.21,.42,[.045,.045,.048],kind.metal,.035)
 k.disc([x-.042,1.53,-126.02],[-1,0,0],.055,[.82,.13,.035],kind.matte,24)
 panel(-124.27,1.62,.09,.20,[.02,.02,.022]);panel(-124.27,1.18,.10,.30,[.17,.17,.175],kind.metal)
 for(const y of [1.13,1.22])k.disc([x-.027,y,-124.27],[-1,0,0],.017,[.62,.63,.60],kind.matte,14)
 panel(-124.02,1.36,.15,.08,[.55,.55,.53]);panel(-124.05,1.08,.09,.09,[.30,.55,.62])
 // 点字鋲の代わりに床へ貼られた昇降機前の白い線状の警告。
 for(let i=0;i<5;i++)k.box([255.70,FLOOR+.004,-125.42+i*.085],[.30,.007,.032],[.60,.60,.58])
 // 会期中に置かれた立て札
 k.lathe([255.92,FLOOR,-124.44],[[0,.022],[.15,.02],[.155,.0]],steel,kind.metal,24)
 k.tube([[255.92,FLOOR,-124.44],[255.92,1.02,-124.44]],[.021,.021],[.035,.035,.038],kind.metal,10)
 k.box([255.90,1.18,-124.44],[.012,.30,.21],[.62,.62,.60],0,.12)
 // 板目に隠れた設備扉
 for(const z of [-127.2,-122.5]){
  for(const e of [-.43,.43])k.box([x-.004,1.13,z+e],[.008,2.0,.012],[.010,.010,.010])
  k.box([x-.004,2.14,z],[.008,.012,.87],[.010,.010,.010]);k.box([x-.02,1.05,z+.33],[.04,.11,.04],steel,kind.metal)
 }
 // 埋込みの照明と空調
 for(const [u,v] of [[255.3,-127.2],[255.3,-125.6],[255.3,-124.0],[255.3,-122.4]])k.disc([u,3.035,v],[0,-1,0],.05,[2.1,1.95,1.6],kind.glow,18)
 k.box([254.5,3.02,-125.3],[.62,.03,.32],[.030,.032,.034],0)
 for(let i=0;i<7;i++)k.box([254.5,3.0,-125.42+i*.04],[.54,.012,.012],[.12,.125,.13],kind.metal)
}

// 金物と戸。入口の両開きは外へ開き、出口は左右で縦桟の割り付けが違う。
function doorLeaves(k){
 const leaf=(hinge,along,width,out,angle,color,slats)=>{
  // along は戸の閉じた向き、out は外向き。
  const c=Math.cos(angle),s=Math.sin(angle),d=[along[0]*c+out[0]*s,along[1]*c+out[1]*s],n=[-along[0]*s+out[0]*c,-along[1]*s+out[1]*c]
  const yaw=Math.atan2(-d[1],d[0]),top=slats?exit.top:entry.top,h=top-FLOOR-.03
  const mid=[hinge[0]+d[0]*width/2,hinge[1]+d[1]*width/2]
  k.box([mid[0],FLOOR+.02+h/2,mid[1]],[width,h,.055],color,0,yaw)
  const at=(u,y,o)=>[hinge[0]+d[0]*u+n[0]*o,y,hinge[1]+d[1]*u+n[1]*o]
  for(const [u,y0,y1] of slats||[])k.box(at(u,(y0+y1)/2,.13),[.045,y1-y0,.19],[.37,.205,.105],kind.timber,yaw)
  // 内外の把手と戸当り
  const g=at(width-.09,1.12,.05),h2=at(width-.09,1.12,-.05)
  for(const q of [g,h2]){k.box(q,[.05,.17,.03],steel,kind.metal,yaw)}
  k.tube([at(width-.09,1.12,-.075),at(width-.22,1.12,-.075)],[.011,.011],steel,kind.metal,8)
  k.box(at(.22,top-.16,-.05),[.30,.065,.05],steel,kind.metal,yaw)
 }
 const e0=entry.a,e1=entry.b,l=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]),a=[(e1[0]-e0[0])/l,(e1[1]-e0[1])/l],o=[.693,-.721],half=l/2-.025
 const paint=[.026,.026,.029],ang=100*Math.PI/180
 leaf([e0[0]+a[0]*.02,e0[1]+a[1]*.02],a,half,o,ang,paint)
 leaf([e1[0]-a[0]*.02,e1[1]-a[1]*.02],[-a[0],-a[1]],half,o,ang,paint)
 const x0=exit.a,x1=exit.b,w=Math.hypot(x1[0]-x0[0],x1[1]-x0[1]),b=[(x1[0]-x0[0])/w,(x1[1]-x0[1])/w],q=[-.973,-.23],each=w/2-.02
 const at=(z,from)=>Math.abs(z-from)/.973
 const split=[-120.47,-120.67,-120.82,-120.98,-121.17].flatMap(z=>[[at(z,x0[1]),.24,.95],[at(z,x0[1]),1.28,2.35]])
 const full=[-121.47,-121.63,-121.80,-121.98].map(z=>[at(z,x1[1]),.24,2.35])
 leaf([x0[0]+b[0]*.02,x0[1]+b[1]*.02],b,each,q,ang,paint,split)
 leaf([x1[0]-b[0]*.02,x1[1]-b[1]*.02],[-b[0],-b[1]],each,q,ang,paint,full)
 // 敷居から屋外の地面までのすり付け。実物の勾配は未確認で、床高12cmに合わせた推定。
 const ramp=(line,d,run)=>{
  const p=line[0],r=line.at(-1),u=[p[0]+d[0]*run,p[1]+d[1]*run],v=[r[0]+d[0]*run,r[1]+d[1]*run],far=(i)=>{const s=i/(line.length-1);return [u[0]+(v[0]-u[0])*s,.012,u[1]+(v[1]-u[1])*s]}
  k.ribbon(line.map(([x,z])=>[x-d[0]*.06,FLOOR-.001,z-d[1]*.06]),line.map((q,i)=>far(i)),[.17,.165,.155])
  k.face([[p[0],FLOOR,p[1]],[u[0],.012,u[1]],[u[0],-.03,u[1]],[p[0],-.03,p[1]]],[.12,.118,.112])
  k.face([[r[0],FLOOR,r[1]],[v[0],.012,v[1]],[v[0],-.03,v[1]],[r[0],-.03,r[1]]],[.12,.118,.112])
 }
 ramp([e0,e1],o,1.15);ramp([x0,[246.37,-120.39],exit.m,x1],q,1.15)
}

// 天井レールと灯具。灯具の数は写真の見える範囲、位置は光の落ちた場所から逆算。
function tracks(k,lines,lamps,y){
 for(const [a,b] of lines)k.box([(a[0]+b[0])/2,y-.02,(a[1]+b[1])/2],[Math.hypot(b[0]-a[0],b[1]-a[1]),.032,.034],[.015,.015,.017],0,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))
 for(const {p,t,hidden} of lamps){
  if(hidden)continue
  const d=new T.Vector3(...t).sub(new T.Vector3(...p)).normalize()
  const v=(s)=>[p[0]+d.x*s,p[1]+d.y*s,p[2]+d.z*s]
  k.tube([[p[0]-d.x*.10,y-.03,p[2]-d.z*.10],v(-.07)],[.009,.009],[.02,.02,.022],0,5)
  k.tube([v(-.17),v(.0)],[.037,.037],[.024,.024,.027],kind.metal,12)
  const lens=v(.002);k.disc(lens,d.toArray(),.030,[4.2,3.9,3.2],kind.glow,14)
 }
}

export function installHall({meshes,light,mobile}){
 openDoors(meshes)
 const print=printSheet(light,mobile),added=[]
 const add=m=>{meshes.push(m);added.push(m)}
 try{
  const first=solid(),second=solid(),stage=solid()
  // 三室とも同じ壁の関数を使い、材質の灯具だけを部屋ごとに分ける。
  const room=shellRooms(first,second)
  floors(first,room);floors(second,room,'craft');stairs(first);liftWall(first,room.liftX);doorLeaves(first)
  habitat(first,print,{tracks,mobile,top:room.topI})
  craft(second,print,{tracks,mobile,top:room.topII})
  floors(stage,room,'three')
  // 映像の部屋へ入る戸口の上。写真では天井から下がり、周囲を緑に染める。
  print.sign([255.62,2.84,-121.75],[0,0,-1],.36);for(const x of [255.50,255.74])first.tube([[x,2.90,-121.76],[x,3.05,-121.76]],[.006,.006],steel,kind.metal,5)
  theatre(stage,print,{top:room.topIII})
  const leaf=[
   {p:[255.3,3.0,-127.2],t:[255.3,.1,-127.2],inner:20,outer:44,c:[4.5,4.0,3.15],hidden:1},
   {p:[255.3,3.0,-125.0],t:[255.2,.1,-124.9],inner:20,outer:44,c:[4.5,4.0,3.15],hidden:1},
   {p:[255.3,3.0,-122.7],t:[255.0,.1,-122.8],inner:20,outer:44,c:[4.0,3.6,2.9],hidden:1},
   {p:[252.2,7.2,-125.2],t:[252.0,.1,-125.2],inner:24,outer:52,c:[17,14.6,10.6],hidden:1}
  ]
  add(first.mesh('P01 アイルランド館・自然の楕円と葉形の通路',interior(light,{lamps:[...habitatLamps,...leaf],ambient:[.022,.026,.027],
   door:{p:[265.55,1.35,-127.70],n:[.693,.05,-.721]},glow:{p:[262.1,2.95,-125.4],c:[.030,.105,.082]},
   lift:LIFT,inside:one,outside:three})))
  add(second.mesh('P01 アイルランド館・工芸の楕円',interior(light,{lamps:craftLamps,ambient:[.017,.018,.021],lift:LIFT})))
  add(stage.mesh('P01 アイルランド館・映像と演奏の楕円',interior(light,{lamps:theatreLamps,ambient:[.022,.021,.027],
   door:{p:[246.35,1.40,-121.25],n:[-.973,.05,-.23]},glow:{p:[252.9,2.9,-112.6],c:[.165,.118,.150]},
   screen:{x:three.x,z:three.z,a:three.a-.42,b:three.b-.42,c:three.c,s:three.s,...screenSpan()}})))
  add(print.mesh())
 }catch(e){
  for(const m of added){meshes.splice(meshes.indexOf(m),1);m.geometry.dispose();m.material.dispose()}
  print.dispose();throw e
 }
 return {
  floor:access,
  update(camera){
   // 屋外の遠くでは戸口の奥の細部を描かない。扉から見通せる距離では残す。
   const p=camera.position
   const d=Math.hypot(Math.max(0,246-p.x,p.x-267.5),Math.max(0,p.y-12),Math.max(0,-141-p.z,p.z+108.8))
   for(const m of added)m.visible=d<46
  },
  dispose(){print.dispose()}
 }
}
