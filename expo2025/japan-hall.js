// E10 日本館。b46の取付時にだけ組み立てる。寸法と座標の対応は調査/接続.md。
import {readModel} from './resources.js'
import {texture,releaseTexture} from './data.js'
import {japanPath} from './japan-path.js'
import {C,rad,plan,at,step,lerp,polar,len,bearing,japanParts,japanBoardSky} from './japan-parts.js'
import {japanStore} from './japan-store.js'
import {japanOutletPrint} from './japan-outlet-print.js'
import {japanExhibits} from './japan-exhibits.js'

const steel=0x42404a, cedar=0xc79972, stone=0xbab0a6
const level=2.085
const bound=x=>Math.min(1,Math.max(0,x))
export async function prepareJapan(meshes,signal,upload){
 const data=await readModel('model/japan-hall.json','json',signal)
 const first=texture('japan-letter',false,signal,upload)
 let extra
 try{
  const letters=await first
  if(signal.aborted)return
  extra=texture('japan-plant-letter',false,signal,upload)
  const plantLetters=await extra
  if(!signal.aborted)meshes.jpModel={data,letters,plantLetters}
 }finally{
  if(!meshes.jpModel){
   releaseTexture('japan-letter',first)
   if(extra)releaseTexture('japan-plant-letter',extra)
  }
 }
}
function shell(o,meshes,data){
 const raw=meshes.find(m=>m.userData.label==='3-46-0')
 const plain=meshes.find(m=>m.userData.group===46&&m.geometry.index?.count===4172*3&&!m.userData.label)
 const boards=meshes.find(m=>m.name==='E10 CLT木口')
 if(!raw?.userData.japanLevel||raw.geometry.index.count!==29060*3||!plain||boards?.geometry.index?.count!==14197*3)
  throw Error('E10の原面数・木口が変わりました')
 for(const part of meshes){
  if(/^E10 (CLT木口|西の板間と上段のガラス|西の折り畳み傘・被覆・移動柵)$/.test(part.name))
   japanBoardSky(part.material)
 }
 const shapes=[plain,raw,boards].map(m=>m.geometry)
 function visit(list,use){
  list.forEach((intervals,j)=>{
   const g=shapes[j],p=g.attributes.position.array,ix=g.index.array
   for(const [l,h] of intervals)for(let i=l;i<=h;i++)use(i*3,p,ix,j)
  })
 }
 const pts=(k,p,ix)=>[0,1,2].map(i=>[p[ix[k+i]*3],p[ix[k+i]*3+1],p[ix[k+i]*3+2]])
 visit(data.panes,(k,p,ix)=>o.face(pts(k,p,ix),0x809598,9))
 visit(data.roof,(k,p,ix)=>{
  const t=pts(k,p,ix)
  const high=Math.max(...t.map(e=>e[1])),low=Math.min(...t.map(e=>e[1]))
  o.face(t,high>9.7?0x939296:low<7?0xe2dfe0:0xd8d5d2,6)
 })
 return ()=>{
  visit(data.removed,(k,p,ix)=>{ix[k+1]=ix[k+2]=ix[k]})
  for(const g of shapes)g.index.needsUpdate=true
 }
}
function strip(o,start,end,inner,outer,base,c,k,pass=true,inc=2,soffit=null){
 const n=Math.ceil((end-start)/inc)
 function point(r,a){return at(polar(r,a),typeof base==='number'?base:base(r,a))}
 for(let j=0;j<n;j++){
  const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n
  const h=soffit?soffit[Math.round((a+b)*.5)%360]:0
  o.face([point(inner,a),point(inner,b),point(outer,b),point(outer,a)],c,k,h,pass)
 }
}
function curve(o,r,start,end,b,t,c,k,stop=true){
 const n=Math.ceil((end-start)/2)
 for(let j=0;j<n;j++){
  const p=polar(r,start+(end-start)*j/n),q=polar(r,start+(end-start)*(j+1)/n)
  o.panel(p,q,b,t,c,k,j*.38)
  if(stop)o.block(p,q,.045)
 }
}
// 2階平面の二つのアプローチと外周。外部床の上りは踊場を挟む。
function scree(o,r,a,b,height,width){
 const n=Math.floor((b-a)*rad*r*12.1)
 for(let i=0;i<n;i++){
  const angle=a+(b-a)*(i+o.random()*.61)/n
  const p=polar(r+width*(o.random()-.5)*.84,angle),y=height(r,angle)+.007
  const d=.047+o.random()*.074
  const c=[0xa39f95,0x838082,0x716e6f,0x4a5054,0xbdb9ad,0x626669][i%6]
  o.rock(p,y,d,c)
 }
}
function approaches(o){
 o.section(1)
 const north=(_,a)=>.036+.785*bound((a-211)/17)
 const south=(_,a)=>.045+.776*bound((a-165)/25)
 const back=(_,a)=>.07+.751*bound((a-143)/30)
 const join=(r,a)=>.821+1.264*bound((Math.abs(a-188)-3)/36)
 strip(o,156,192,47.65,54.03,south,stone,4)
 strip(o,192,204.5,45.46,54.03,.821,stone,4)
 strip(o,204.5,232,45.46,49.6,.821,stone,4)
 strip(o,204.5,232,49.6,54.16,north,stone,4)
 strip(o,146,192,43.16,47.65,back,stone,4)
 strip(o,140,146,39.55,43.16,level,stone,4)
 strip(o,140,146,43.16,47.65,back,stone,4)
 // 出口の端部。旧40 cmセルが広場側の地表まで張り出す範囲で両側の木板を避ける。
 strip(o,138.43,140,44.32,46.81,(_,a)=>.003+.067*bound((a-138.43)/1.57),stone,4)

 strip(o,146,192,38.64,43.16,join,stone,4)
 strip(o,192,240,38.64,45.46,join,stone,4)
 strip(o,240,306,39.55,42.46,level,stone,4)
 strip(o,306,392,39.55,42.06,level,stone,4)
 strip(o,32,140,39.55,42.42,level,stone,4)
 // 入口の基壇。外側の壁を塞がない。
 curve(o,49.6,204.5,227,.018,.82,0x79716c,2)
 curve(o,43.16,140,180,.03,2.08,0x766961,2)
 curve(o,45.46,197,232,.15,2.08,0x776961,2)
 for(const [r,a,b,h,side]of [
  [53.1,211.4,228.1,north,1],[48.55,206,226,()=>.821,-1],
  [53.1,157.5,191.1,south,1],[46.48,157,190,back,1],
  [44.03,147.8,180,back,-1],[42.05,15,139,()=>level,1],
  [42.04,155,180,join,1],[44.18,198,238,join,1],
  [41.95,242,303,()=>level,1],[41.6,310,373,()=>level,1]
 ]){
  const n=Math.ceil((b-a)*rad*r/1.82)
  let prev
  for(let j=0;j<=n;j++){
   const ang=a+(b-a)*j/n,y=h(r,ang),p=polar(r,ang)
   if(prev){
    o.rod(prev,at(p,y+.844),.024,0x51443b,3)
    o.block([prev[0],prev[2]],p,.028)
   }
   o.rod(at(p,y+.84),at(p,y+.765),.015,steel)
   o.rod(at(p,y+.765),at(polar(r+.29*side,ang),y+.765),.028,steel,3,4)
   if(j%2===0)o.cyl(polar(r+.28*side,ang),.027,y-.006,y+.775,steel,3,5)
   prev=at(p,y+.844)
  }
 }
 // 既存の低い木板を残して三和土と割栗石の境を立体化。
 // 784秒・46.33秒の実写では、南の坂の内側も板の足元が割石で埋まり、土間との境に細い金物が通る。
 strip(o,157,191,48.28,48.32,(r,u)=>south(r,u)+.012,0xa7a49f,2,false)
 for(const [r,a,b,h,w=.32,dense=5.6] of [[48,157,191,south,.28,13],[53.35,211,229,north],[50.15,212,226,north],[48.59,210,226,()=>.821],[53.42,158,191,south],[46.82,158,189,back],[43.71,157,188,back]]){
  strip(o,a,b,r-w,r+w,(r,u)=>h(r,u)+.006,0x777477,27,false)
  if(r!==48)strip(o,a,b,r+w-.015,r+w+.012,(r,u)=>h(r,u)+.012,0x958d83,3,false)
  const n=Math.floor((b-a)*rad*r*(dense+4.1))
  for(let i=0;i<n;i++){
   const u=a+(b-a)*i/n,p=polar(r+(o.random()*.51-.255)*w/.32,u),y=h(r,u)
   const d=.057+o.random()*.079
   const col=[0xa3a1a1,0x827f7c,0x5f5f60,0xb7b1a7,0x918a83][i%5]
   o.rock(p,y+.008,d,col)
  }
 }
 // 各折返しの外縁。通路を横切る壁は作らない。
 for(const [r,a,b] of [[54,157,204],[54.1,211,232],[47.65,156,190],[43.1,141,180],[45.4,197,232],[49.63,205,226]]){
  for(let u=a;u<b;u+=2)o.block(polar(r,u),polar(r,Math.min(b,u+2)),.34)
 }
 for(const [a,r,R] of [[232,45.4,54.1],[204,50.1,54],[156,47.4,48.6],[156,53.4,54]])
  o.block(polar(r,a),polar(R,a),.08)
}
function arcade(o,data){
 o.section(0)
 strip(o,0,146,35.05,39.55,level,stone,4,true,2,data.soffit)
 strip(o,146,240,35.05,38.64,level,stone,4,true,2,data.soffit)
 strip(o,240,360,35.05,39.55,level,stone,4,true,2,data.soffit)
 for(const [a,b,r]of [[0,33,42.1],[33,140,42.45],[141,191,43],[191,240,45.4],[240,307,42.45],[307,360,42.1]]){
  if(a!==141&&a!==191)curve(o,r,a,b,.02,2.087,0x6c6460,2)
  const n=Math.ceil((b-a)*rad*40/.91)
  // 旧庇の段差に合わせる。元の梁とCLT上端は外さず、内側に見える格子を接続。
  for(let i=0;i<n;i++){
   const u=a+(b-a)*i/n,outer=polar(r-.01,u),inside=polar(38.32,u+2.8)
   const h=data.soffit[Math.round(u)%360]+.03
   o.bar(outer,inside,.063,h,h+.23,0xbdbabc,3)
   if(i%3===0)o.bar(polar(r+.25,u),polar(38.31,u),.088,h+.235,h+.375,steel,3)
   if(i%5===0)o.cyl(polar(r-.89,u),.108,h-.088,h,0x242122,0,7)
   // 斜めの格子を受ける中間の横桟と短い継手。面端は隣り合う部材で閉じる。
   for(const rr of [r-.44,39.37,40.65]){
    if(rr>=r-.4)continue
    const q=polar(rr,u),p=polar(rr,u+(b-a)/n)
    const delta=polar(rr+.037,u),end=polar(rr+.037,u+(b-a)/n)
    o.panel(p,q,h+.015,h+.15,steel,3)
    o.panel(delta,end,h+.015,h+.15,0x7e7e81,3)
    o.face([at(p,h+.015),at(q,h+.015),at(end,h+.015),at(delta,h+.015)],0x737175,3)
    o.face([at(p,h+.15),at(q,h+.15),at(end,h+.15),at(delta,h+.15)],0xa09e9f,3)
    if(i%4===0&&rr===39.37)o.box(p,.211,.121,h-.019,h+.023,steel,3,(u+90)*rad)
   }
  }
 }
 // 三つの入口と出入口のガラス庇。木壁へ戻る短い袖を付ける。
 for(const ang of [0,141,253]){
  const r=34.82
  const crown=data.soffit[ang]-.014
  strip(o,ang-8,ang+8,r,40.44,crown,0x96aeb0,9,false)
  for(let i=-10;i<=10;i+=2){
   o.bar(polar(r,ang+i),polar(40.55,ang+i),.075,crown-.076,crown+.03,steel,3)
  }
  for(const sign of [-1,1]){
   const p=polar(r,ang+sign*3.45)
   o.bar(p,polar(37.45,ang+sign*4.1),.18,level,6.56,cedar,1,true)
   o.cyl(p,.065,level,5.57,0x433633,3)
  }
  const center=polar(r-.02,ang)
  o.box(center,4.61,.165,4.76,6.79,cedar,1,(ang+90)*rad)
 }
 // 縦板の内回廊側。基礎と手摺のあいだに連続した石の帯を戻す。
 for(const [r,start,end]of [[42.18,42,128],[42.13,251,302],[42.,314,350]]){
  strip(o,start,end,r-.23,r+.23,level+.009,0x62594c,27,false)
  scree(o,r,start,end,()=>level+.009,.42)
 }
 for(const [a,b]of [[4,138],[144,249.8],[256,356]]){
  curve(o,34.86,a,b,level,6.81,0x778c9b,9)
  curve(o,38.74,a,b,level,2.17,0x504941,3)
  for(let u=a;u<b;u+=3){
   const p=polar(34.95,u)
   o.bar(p,polar(36.53,u-2.09),.24,level,6.87,cedar,1)
   o.bar(p,polar(36.52,u-2.09),.076,6.875,6.926,steel,3)
  }
 }
}
function basin(o,data){
 o.section(2)
 strip(o,0,360,9.5,14.42,level,0xada39a,12,true,1.5)
 strip(o,0,360,9.46,9.58,level+.006,0x484345,3,false,1.5)
 curve(o,9.5,0,360,level-.126,level,0x60595a,3)
 o.block(C,C,9.5)
 o.cyl(C,9.5,level-.126,level-.026,0x38373a,7,144)
 // 3-46-0 上端の60組。両側の木板、鉄骨、押縁を別々の面で組み立てる。
 for(const [i,p]of data.court.entries()){
  const [a,b,c,d]=p
  const door=[2,3,4,5,11,12,13,14].includes(i)
  const bot=door?5.02:level
  const l=lerp(a,b,.27),m=lerp(c,d,.27),u=lerp(a,b,.79),v=lerp(c,d,.79)
  function rib(a,b,c,d,mat,k,y){
   o.panel(a,c,bot,y,mat,k,i*.19);o.panel(d,b,bot,y,mat,k,i*.27)
   o.panel(b,a,bot,y,mat,k);o.panel(c,d,bot,y,mat,k)
   o.face([a,b,d,c].map(e=>at(e,y)),0xb9b0a8,3)
   if(door)o.face([a,b,d,c].map(e=>at(e,bot)),mat,k)
  }
  rib(a,l,c,m,0xd4a476,1,11.408)
  rib(u,b,v,d,0xb78863,1,11.408)
  rib(lerp(l,m,.03),lerp(u,v,.03),m,v,steel,3,11.423)
  if(!door)o.block(lerp(a,b,.5),lerp(c,d,.5),.216)
  const [next]=data.court[(i+1)%60]
  o.panel(lerp(b,d,.51),lerp(next,data.court[(i+1)%60][2],.2),bot,10.96,0x728791,9)
  if(!door)o.block(b,next,.025)
  // 水盤を縁取る鋼材は通行用の開口を飛ばす。
  if(!door){
   const angle=(i+.5)*6
   o.box(polar(12.67,angle),.211,.092,level+.004,level+.031,0x38322f,3,(angle+90)*rad)
   o.box(polar(12.67,angle),.143,.048,level+.032,level+.035,0xffd797,5,(angle+90)*rad)
  }
  const color=i%3===1?0xb08560:0xc79b72
  o.panel(polar(14.41,i*6),polar(14.41,(i+1)*6),bot,11.395,color,1)
  if(!door)o.block(polar(14.41,i*6),polar(14.41,(i+1)*6),.08)
 }
 for(let j=0;j<16;j++){
  const u=360*j/16
  o.box(polar(11.9,u),.235,.164,level,level+.147,0x433d3a,3,(u+90)*rad)
 }
}
function shellInterior(o,data){
 o.section(2)
 // 断面の+3.20と+4.50を外皮の床に合わせる。中央と外周の間に傾斜路。
 function height(r){return level+1.30*bound((r-14.4)/9.3)*bound((34.85-r)/10.6)}
 // 発酵展示のガラスの下に床を残さない。外周の搬送路、製造ラインも吹き抜け。
 const radii=[14.4,18,19.11,21.61,23.7,24.25,27.5,28.52,30,30.96,34.85,35.06]
 for(let j=1;j<radii.length;j++){
  const lo=radii[j-1],hi=radii[j]
  const opening=lo>=27.5&&hi<=30
  const spans=opening?[[0,32],[81,83.5],[130,286],[322,360]]:
   lo>=30&&hi<=34.85?[[0,83.5],[130,286],[322,360]]:[[0,83.5],[130,360]]
  if(lo>=34.85)spans.push([83.5,130])
  else if(lo>=19.11&&hi<=30.96)spans.push([lo>=21.61&&hi<=28.52?106:83.5,112])
  for(const [a,b]of spans)strip(o,a,b,lo,hi,height,0x827e79,12,true,1.5)
 }
 for(const [a,b,end]of [[32,81,30],[286,322,34.85]]){
  for(const r of [27.5,end]){
   for(let u=a;u<b;u+=2){
    const p=polar(r,u),q=polar(r,Math.min(u+2,b)),y=height(r)
    o.panel(p,q,y-.22,y,steel,0)
    o.panel(p,q,y,y+1.12,0x91aaab,9)
    o.rod(at(p,y+1.12),at(q,y+1.12),.025,steel)
    o.block(p,q,.037)
   }
  }
  for(const u of [a,b]){
   o.panel(polar(27.5,u),polar(end,u),.19,2.84,0x36373c,0)
   o.panel(polar(27.5,u),polar(end,u),2.84,4.03,0xa2b1b1,9)
   o.block(polar(27.5,u),polar(end,u),.045)
  }
  strip(o,a,b,27,end+.25,.19,end>30?0x555961:0x322f35,0,false)
 }
 for(const [mat,line] of data.walls){
  const p=line.map(v=>plan(...v))
  for(let i=1;i<p.length;i++){
   const near=Math.min(len(p[i-1],C),len(p[i],C))
   const c=mat==='wood'?cedar:mat==='white'?0xe8e5de:0x2e2d30
   o.bar(p[i-1],p[i],.176,1.94,near>28?6.89:9.25,c,mat==='wood'?1:0,true)
  }
 }
 // 発酵室の遮光天井と工場棟の天井裏。格子越しに既存の天井材が白く抜けるのを抑える。
 // 館内から見た天井の暗い懐を回廊側まで連続させる。高さの変わる境に幕板を戻す。
 strip(o,0,360,14.43,29.85,8.77,0x26252b,21,false)
 strip(o,0,360,29.81,35.08,6.62,0x17181e,21,false)
 curve(o,29.83,0,360,6.585,8.78,0x252329,21,false)
 // 竣工写真の斜材と黒い主梁。発酵室では柱際と渡り廊下の上に吊材が残る。
 for(const [start,end] of [[83,130],[192,222],[282,336],[32,57]]){
  for(let a=start;a+3.8<=end;a+=3.8){
   for(const [r,R,top] of [[16.65,29.67,8.506],[30.1,34.84,6.34]]){
    o.bar(polar(r,a),polar(R,a),.096,top,top+.126,0x343237,3)
    o.rod(at(polar(r,a),top+.014),at(polar(R,a+3.8),top+.042),.023,0x333338,3,4)
    if(r>30)continue
    const clip=polar(22.87,a)
    o.cyl(clip,.075,top-.081,top,0x27272a,0,6)
    o.cyl(clip,.056,top-.087,top-.081,0xbba77c,5,6)
   }
  }
 }
 // 政府出展報告52枚目の発酵室の合わせ鏡。放射状の端面2面を区切りまで塞ぐ。
 for(const a of [83.52,129.83]){
  // 入口側には渡り廊下が2本。反対側は上部の段差まで映り込みを連続させる。
  const spans=a>100?[[14.47,29.85],[29.85,34.75]]:[[14.47,19.1],[21.65,28.45]]
  for(const [lo,hi] of spans){
   const p=polar(lo,a),q=polar(hi,a)
   o.panel(p,q,.06,hi>30?6.62:8.78,0x151720,29)
   o.block(p,q,.034)
  }
 }
 // ルーバー天井は板間が透ける。円周方向に梁を受ける。
 strip(o,0,360,14.48,29.82,8.62,0x696967,10,false,3)
 strip(o,0,360,29.82,35,6.45,0x827f78,10,false,3)
 for(let u=0;u<360;u+=12){
  o.bar(polar(14.25,u),polar(29.72,u),.145,8.63,8.89,steel,3)
  o.bar(polar(29.72,u),polar(35.07,u),.145,6.47,6.68,steel,3)
 }
 for(const r of [17.2,23.9,29.55,34.6]){
  const h=r>30?6.36:8.54
  curve(o,r,0,360,h,h+.085,steel,3,false)
  for(let a=0;a<360;a+=9)o.cyl(polar(r,a),.049,h-.03,h,0xffedcb,5,6)
 }
 for(const [a,b]of [[4,138],[144,250],[256,356]]){
  for(let u=a;u<b;u+=1.5)o.block(polar(36.8,u),polar(36.8,Math.min(u+1.5,b)),.39)
 }
}
// sumitomoHall.split が隣棟 (venue 99) の三角形を詰める前にだけ元番号を使う。
export function japanShell(meshes){
 const model=meshes.jpModel
 const o=japanParts(japanPath())
 shell(o,meshes,model.data)()
 model.parts=o
}
export function japanHall(meshes,light){
 const {data,letters,plantLetters,parts:o}=meshes.jpModel
 approaches(o)
 arcade(o,data)
 basin(o,data)
 shellInterior(o,data)
 japanExhibits(o,data)
 const orders=[]
 const store=japanStore(o,orders)
 const parts=o.meshes(light,letters,plantLetters)
 parts.push(japanOutletPrint(light,orders))
 // 一般施設058の戸・壁はそのまま。既存の閉じた小棟は解放対象に残し、描画だけを止める。
 for(const root of meshes){
  const old=root.getObjectByName('日本館前の館外物販')
  if(old)old.visible=false
 }
 meshes.push(...parts)
 // 吹き抜けの中庭と印字、ガラス、外壁を残し、屋根で隠れた三室の機器だけを除外する。
 const rooms=parts.filter(m=>/^E10 (Plant|Farm|Factory|分解槽の表示)$/.test(m.name))
 let visible=true,display=false
 const start=parts.find(m=>m.userData.label==='japan-letter').material.uniforms.jpStart
 meshes.japanVisibility=({x,y,z},seconds=0)=>{
  const near=y<6&&(x-347.5)**2+(z-96)**2<126
  if(near&&!display)start.value=seconds
  display=near
  const inside=y<31&&(x-C[0])**2+(z-C[1])**2<76**2
  if(inside===visible)return
  for(const m of rooms)m.visible=inside
  visible=inside
 }
 o.install(data.stop,store)
 delete meshes.jpModel
}
