// S03 チュニジア館。右の入口→第1室→砂漠の回廊→第2室→織物の通路→喫茶・売店→花の回廊→左の出口。
// 根拠：studio dodici の施工写真と説明、現地映像 655w4-aXR24 / k8jmBb_7kWo、2025-06-25 の来場写真。
import * as T from './lib/three.module.min.js'
import {rooms,doors,table,cushions,stools,signStand,floorAt,toLocal,level} from './hall-s03-plan.js'
import {kit,K,tau,rng} from './hall-s03-kit.js'
import {rects,loadSheets} from './hall-s03-art.js'
import {surfaces} from './hall-s03-light.js'
import {jasmine} from './hall-s03-jasmine.js'
import {shop} from './hall-s03-shop.js'
import {guest} from './hall-s03-guest.js'

const Y=level,wallTop=3.3
const shut='庇と入口　S02'
// 第1室・第2室・回廊の映写面と、その上の黒い帯・天井裏の見通し。
function theatre(b,key,kind,faces){
 const [a0,a1,c0,c1,top]=rooms[key]
 b.room([.085,.08,.09])
 const sides=[
  ['low',[a0,c1],[a0,c0]],['back',[a0,c0],[a1,c0]],['high',[a1,c0],[a1,c1]],['front',[a1,c1],[a0,c1]]
 ]
 for(const [side,S,E] of sides){
  const f=faces[side]||{}
  b.wall(S,E,Y,Y+wallTop,[1,1,1],{kind,raw:true,seg:3,open:f.open||[],art:f.art,mark:f.mark||0})
  b.wall(S,E,Y+wallTop,Y+4.72,0x121116,{raw:true,seg:9})
  b.wall(S,E,Y+4.72,top,0x3b3226,{raw:true,seg:9})
  // 映写面と床の見切り
  const L=Math.hypot(E[0]-S[0],E[1]-S[1]),d=[(E[0]-S[0])/L,(E[1]-S[1])/L],n=[-d[1],d[0]]
  let s=0
  for(const [o0,o1] of [...(f.open||[]),[L,L]]){
   if(o0-s>.02)b.quad([[S[0]+d[0]*s+n[0]*.006,Y+.002,S[1]+d[1]*s+n[1]*.006],[S[0]+d[0]*o0+n[0]*.006,Y+.002,S[1]+d[1]*o0+n[1]*.006],[S[0]+d[0]*o0+n[0]*.006,Y+.055,S[1]+d[1]*o0+n[1]*.006],[S[0]+d[0]*s+n[0]*.006,Y+.055,S[1]+d[1]*s+n[1]*.006]],0x17151a,{raw:true})
   s=o1
  }
 }
 // 中央が抜けた黒い見切り。奥に灯りを受けた折板と吊り物が見える。
 const rim=key==='desert'?.34:.62,y=Y+4.72
 b.flat(a0,a0+rim,c0,c1,y,0x0c0b0f,{down:true,raw:true});b.flat(a1-rim,a1,c0,c1,y,0x0c0b0f,{down:true,raw:true})
 b.flat(a0+rim,a1-rim,c0,c0+rim,y,0x0c0b0f,{down:true,raw:true});b.flat(a0+rim,a1-rim,c1-rim,c1,y,0x0c0b0f,{down:true,raw:true})
 b.flat(a0,a1,c0,c1,top,key==='desert'?0x4a4338:0xa9824f,{down:true,raw:true,kind:K.deck})
 const dark=0x15141a
 for(let c=c0+.9;c<c1-.4;c+=1.35)b.box((a0+a1)/2,Y+5.12,c,a1-a0,.1,.07,dark,{raw:true})
 for(const a of key==='desert'?[a0+.5,a1-.5]:[a0+1.4,(a0+a1)/2,a1-1.4])b.box(a,Y+5.24,(c0+c1)/2,.07,.09,c1-c0,dark,{raw:true})
}
function projector(b,a,y,c,turn){
 b.box(a,y,c,.46,.17,.4,0x18181d,{turn,raw:true})
 b.box(a,y+.2,c,.04,.3,.04,0x101014,{turn,raw:true})
 const s=Math.sin(turn),k=Math.cos(turn)
 b.lathe(a+s*.21+.1*k,y,c+k*.21-.1*s,[[.05,0],[.05,.06],[0,.06]],[.75,.86,1.15],{n:8,pitch:Math.PI/2,turn,kind:K.glow,raw:true})
}
// 開口の小口と、映写壁に入る自動扉の黒い枠、上部の感知器。
function portal(b,key,along,color=0x1d1c21){
 const [a0,a1,c0,c1,h]=doors[key],top=Y+h,o={raw:true}
 if(along==='c'){
  b.quad([[a0,Y,c1],[a0,Y,c0],[a0,top,c0],[a0,top,c1]],color,o);b.quad([[a1,Y,c0],[a1,Y,c1],[a1,top,c1],[a1,top,c0]],color,o)
  for(const [c,s] of [[c0-.0135,-1],[c1+.0135,1]]){
   for(const a of [a0-.022,a1+.022])b.box(a,Y+h/2,c,.044,h+.04,.026,0x0f0f12,o)
   b.box((a0+a1)/2,top+.022,c,a1-a0+.088,.044,.026,0x0f0f12,o)
   b.box((a0+a1)/2,top+.12,c+s*.012,.23,.055,.045,0x8f8f96,o)
  }
 }else{
  b.quad([[a0,Y,c0],[a1,Y,c0],[a1,top,c0],[a0,top,c0]],color,o);b.quad([[a1,Y,c1],[a0,Y,c1],[a0,top,c1],[a1,top,c1]],color,o)
  for(const [a,s] of [[a0-.0135,-1],[a1+.0135,1]]){
   for(const c of [c0-.022,c1+.022])b.box(a,Y+h/2,c,.026,h+.04,.044,0x0f0f12,o)
   b.box(a,top+.022,(c0+c1)/2,.026,.044,c1-c0+.088,0x0f0f12,o)
   b.box(a+s*.012,top+.12,(c0+c1)/2,.045,.055,.23,0x8f8f96,o)
  }
 }
 b.flat(a0,a1,c0,c1,top,color,{down:true,...o});b.flat(a0,a1,c0,c1,Y+.001,0x35333a,o)
}
function arrival(b){
 // 入口の前室。IMG_8755：濃灰の壁、五つの小径灯、奥の自動扉、右の金の円盤、左の焦茶の地図板。
 const [a0,a1,c0,c1,top]=rooms.entry,wall=0x3f3e40
 b.room([.42,.41,.40],[[19.1,3.2,-2.75,1.3,1.18,.98,[0,-1,0],.3],[20.4,3.2,-2.75,1.3,1.18,.98,[0,-1,0],.3],[21,3.1,-2.55,3.2,2.55,1.55,[0,-.72,-.69],.6],[18.9,3.1,-2.4,.9,.75,.6,[-.6,-.8,0],.6]])
 b.flat(a0,a1,c0,c1,Y,0x57555a,{seg:.4,kind:K.floor})
 b.flat(a0,a1,c0,c1,top,0x2b2a2c,{down:true,seg:.5})
 const [d0,d1,,,dh]=doors.entryRoom
 b.wall([a0,c0],[a1,c0],Y,top,wall,{seg:.3,open:[[d0-a0,d1-a0,Y+dh]]})
 b.wall([a1,c0],[a1,c1],Y,top,wall,{seg:.4});b.wall([a0,c1],[a0,c0],Y,top,wall,{seg:.4})
 b.wall([a1,c1],[20.86,c1],Y,top,wall,{seg:.4})
 b.box(19.64,3.21,c1+.01,2.44,.1,.02,0x26262a)
 for(let i=0;i<5;i++){const a=19.05+i*.36;b.lathe(a,top-.004,-2.92,[[.052,-.012],[.052,0]],0xd8d5cc,{n:12,raw:true});b.lathe(a,top-.012,-2.92,[[0,0],[.043,0]],[1.2,1.13,1],{n:12,pitch:Math.PI,raw:true,kind:K.glow})}
 // 金の円盤と裏の隙間灯
 b.lathe(21,2.02,c0+.012,[[0,0],[.53,0]],[.9,.66,.32],{n:36,pitch:Math.PI/2,raw:true,kind:K.glow})
 b.lathe(21,2.02,c0+.03,[[.5,0],[.505,.05],[.49,.066]],0xb98d3c,{n:36,pitch:Math.PI/2,kind:K.gloss})
 b.plate(21,2.02,c0+.097,.492,'disc',{n:36,rings:4,color:[1.25,1.22,1.1]})
 // 左の壁の地図板
 b.box(a0+.028,1.62,-2.78,.05,2.5,1.02,0x33241b)
 b.quad([[a0+.056,.4,-2.28],[a0+.056,.4,-3.28],[a0+.056,2.84,-3.28],[a0+.056,2.84,-2.28]],[1,1,1],{art:'chart',kind:K.art,raw:true})
 portal(b,'entryRoom','c',0x2a292d)
 // 開いた引戸の戸先
 b.box(18.79,Y+1.15,-3.59,.04,2.28,.05,0x4b4a4e,{raw:true})
}
function first(b){
 const [a0,a1,c0,c1]=rooms.first,d=doors.firstDesert,e=doors.entryRoom
 theatre(b,'first',K.first,{
  low:{art:'one_low'},back:{art:'one_back',open:[[d[0]-a0,d[1]-a0,Y+d[4]]]},high:{art:'one_high'},front:{art:'one_front',open:[[a1-e[1],a1-e[0],Y+e[4]]]}
 })
 b.flat(a0,a1,c0,c1,Y,[1,1,1],{raw:true,kind:K.first,art:'one_floor',seg:3})
 portal(b,'firstDesert','c')
 for(const [a,c,t] of [[19.6,-4.7,Math.PI],[22.9,-4.7,Math.PI],[19.6,-8.4,0],[22.9,-8.4,0],[21.2,-6.6,Math.PI/2]])projector(b,a,Y+4.46,c,t)
}
function desert(b){
 const [a0,a1,c0,c1]=rooms.desert,f=doors.firstDesert,s=doors.desertSecond
 // 手前側の壁は第1室からの扉の裏面。先端の壁と両側を連続した砂丘で描く。
 theatre(b,'desert',K.desert,{
  back:{art:'oasis'},low:{open:[[c1-s[3],c1-s[2],Y+s[4]]]},front:{open:[[a1-f[1],a1-f[0],Y+f[4]]]}
 })
 b.flat(a0,a1,c0,c1,Y,[1,1,1],{raw:true,kind:K.desert,mark:1,seg:3})
 portal(b,'desertSecond','a')
 for(let i=0;i<7;i++){projector(b,i%2?a0+.36:a1-.36,Y+4.35,c1-1.5-i*2.1,i%2?Math.PI/2:-Math.PI/2)}
 for(let i=0;i<4;i++){const c=c1-2.6-i*3.6;b.rod([a0,Y+4.95,c],[a1,Y+4.95,c],.03,0x1b1a20,{raw:true});for(const a of [22.5,23.4]){b.lathe(a,Y+4.6,c,[[.06,0],[.075,.2],[.03,.26]],0x101015,{n:8,raw:true,pitch:.4});b.lathe(a,Y+4.59,c,[[0,0],[.05,0]],[.62,.78,1.25],{n:8,pitch:Math.PI+.4,raw:true,kind:K.glow})}}
 // 突き当たりの大人と子どもの像。頭の位置の穴から砂漠の景色をのぞく。
 for(const [a,h,w,eye] of [[23.43,1.78,.56,1.6],[22.6,1.13,.42,.97]]){
  const z=c0+.05,shape=[[.42,0],[.5,.08],[.47,.34],[.43,.56],[.4,.7],[.3,.79],[.2,.84],[.19,.93],[.12,.985],[0,1]]
  for(let i=1;i<shape.length;i++)for(const side of [-1,1]){
   const [r,t]=shape[i-1],[q,v]=shape[i],lo=Y+t*h,hi=Y+v*h,dim=x=>[.5-.2*x,.34-.14*x,.21-.09*x]
   const near=z+.09
   const pts=side>0?[[a,lo,near],[a+r*w,lo,z],[a+q*w,hi,z],[a,hi,near]]:[[a-r*w,lo,z],[a,lo,near],[a,hi,near],[a-q*w,hi,z]]
   b.quad(pts,[1,1,1],{raw:true,seg:.12,tone:(s,t)=>{const x=side>0?s:1-s,fold=.5+.5*Math.sin((x*9+t*.8)*3.1);return dim(x*.75+.25*fold)}})
  }
  b.lathe(a,Y+eye,z+.098,[[.062,0],[.062,.02],[.043,.02]],0x120d0b,{n:18,pitch:Math.PI/2,raw:true})
  b.plate(a,Y+eye,z+.1,.044,'peep',{n:18,raw:true,color:[1.15,1.15,1.15]})
 }
}
function second(b){
 const [a0,a1,c0,c1]=rooms.second,d=doors.secondRear,s=doors.desertSecond
 theatre(b,'second',K.second,{
  low:{art:'two_low'},back:{art:'two_back'},high:{art:'two_high',open:[[s[2]-c0,s[3]-c0,Y+s[4]]]},front:{art:'two_front',open:[[a1-d[1],a1-d[0],Y+d[4]]]}
 })
 b.flat(a0,a1,c0,c1,Y,[1,1,1],{raw:true,kind:K.second,art:'two_floor',seg:3})
 portal(b,'secondRear','c',0xb7ab98)
 for(const [a,c,t] of [[15.8,-20.6,Math.PI],[18.2,-20.6,Math.PI],[20.6,-20.6,Math.PI],[15.8,-24.5,0],[18.2,-24.5,0],[20.6,-24.5,0],[16.3,-22.5,-Math.PI/2],[20,-22.5,Math.PI/2]])projector(b,a,Y+4.46,c,t)
 // 白い誘導灯。IMG_8764/8767：出口扉の右上、黒い帯の中。
 b.box(15.42,Y+3.86,c1-.05,.24,.24,.05,0x2c2c30,{raw:true});b.box(15.42,Y+3.86,c1-.08,.21,.21,.02,[1.12,1.16,1.12],{raw:true,kind:K.glow})
 // 映写される銘文。写真と映像で読めた行だけを置く。
 const lime=[.72,.93,.2],ice=[.88,.95,1.02]
 const front=(name,x,y,h,color,page)=>word(b,name,[x,y,c1-.006-.006*page],[-1,0],h,color,page)
 front('ibn_en',21.1,1.62,.15,lime,1);front('ibn_ja',21.1,1.36,.2,lime,1);front('ibn_en',21.1,.98,.13,lime,1);front('ibn_e2',21.1,.8,.13,lime,1);front('ibn_e3',21.1,.62,.13,lime,1)
 for(const [k,y,h] of [['pas_en',1.62,.15],['pas_ja1',1.36,.2],['pas_ja2',1.1,.2],['pas_en',.78,.13],['pas_e2',.6,.13],['pas_e3',.42,.13]])front(k,18.57,y,h,lime,1)
 front('kumulus',21.05,2.28,.27,ice,2);front('kum_ja',21.25,1.75,.21,ice,2);front('kum_e1',21.35,1.02,.19,ice,2);front('kum_e2',21.35,.7,.19,ice,2)
 const high=(name,z,y,h,color,page)=>word(b,name,[a1-.006-.006*page,y,z],[0,1],h,color,page)
 high('cha_en',-22.9,1.62,.15,lime,1);high('cha_ja',-22.9,1.36,.2,lime,1);high('cha_en',-22.9,.98,.13,lime,1);high('cha_e2',-22.9,.8,.13,lime,1)
 high('sea_ja1',-23.5,2.5,.18,ice,2);high('sea_ja2',-23.5,2.18,.18,ice,2);high('bio_e1',-23.5,1.7,.17,ice,2);high('bio_e2',-23.5,1.35,.17,ice,2);high('bio_e3',-23.5,1,.17,ice,2)
 const low=(name,z,y,h,color,page)=>word(b,name,[a0+.006+.006*page,y,z],[0,-1],h,color,page)
 low('taw_en',-20,1.62,.15,lime,1);low('taw_ja',-20,1.36,.2,lime,1);low('taw_en',-20,.98,.13,lime,1);low('taw_e2',-20,.8,.13,lime,1)
 low('hab_en',-23.1,1.62,.15,lime,1);low('hab_ja',-23.1,1.36,.2,lime,1);low('hab_en',-23.1,.98,.13,lime,1);low('hab_e2',-23.1,.8,.13,lime,1)
}
// 文字は距離場から輪郭を起こす。dirは読む向き、hは行の高さ、pageは映像の面（0は常時）。
export function word(b,name,[a,y,c],dir,h,color,page=0){
 const r=rects['w_'+name];if(!r)throw Error('銘文がありません '+name)
 const w=h*r[4]
 b.quad([[a,y,c],[a+dir[0]*w,y,c+dir[1]*w],[a+dir[0]*w,y+h,c+dir[1]*w],[a,y+h,c]],color,{raw:true,kind:page?K.deck+page:K.word,art:'w_'+name})
}
export function installHall({meshes,light,mobile}){
 const b=kit(rects),random=rng(3003)
 const look=surfaces(light,rects)
 arrival(b);first(b);desert(b);second(b)
 shop(b,random,word);guest(b,random,word)
 {
  const [a0,a1,c0,c1,top]=rooms.jasmine
  b.room([.4,.42,.43],[[16.95,3.7,-4.4,1,1.03,1,null,0],[16.95,3.7,-6.6,.9,.93,.9,null,0],[16.95,3.7,-8.8,.9,.9,.84,null,0]])
  b.flat(a0,a1,c0,c1,Y,0x7f8286,{kind:K.floor,seg:.35});b.flat(a0,a1,c0,c1,top,0x0d0d10,{down:true,raw:true})
  for(const a of [16.4,17.5])b.box(a,top-.05,(c0+c1)/2,.03,.03,c1-c0,0x18181b,{raw:true})
  for(const a of [a0+.004,a1-.004])b.box(a,Y+.025,(c0+c1)/2,.012,.05,c1-c0,0x222226,{raw:true})
  for(const a of [a0,a1])b.box(a,(Y+top)/2,c0+.01,.03,top-Y,.03,0x17171b,{raw:true})
 }
 const shell=b.mesh('S03　展示室・喫茶・売店の造作',look.finish)
 const mirrors=kit(rects)
 mirrors.wall([15.74,-3.36],[15.74,-9.8],Y+.05,4.02,[1,1,1],{raw:true,open:look.windows.map(([c0,c1,,h])=>[-3.36-c1,-3.36-c0,h])})
 for(const [c0,c1,l,h] of look.windows){mirrors.wall([15.74,c1],[15.74,c0],Y+.05,l,[1,1,1],{raw:true})}
 mirrors.wall([18.16,-9.8],[18.16,-3.36],Y+.05,4.02,[1,1,1],{raw:true})
 mirrors.wall([15.72,-16.78],[21.8,-16.78],.95,5.3,[1,1,1],{raw:true,mark:1})
 const mirror=mirrors.mesh('S03　花の回廊の鏡とカウンター裏の色鏡',look.mirror)
 const flowers=jasmine(light,random,mobile,look.windows)
 const own=[shell,mirror,...flowers]
 for(const m of own){m.userData.group=38;m.matrixAutoUpdate=false;m.updateMatrix()}
 meshes.push(...own)
 const sheets=loadSheets(mobile,(key,t)=>{look.uniforms[key].value=t})
 // 既設の開口には奥2.5mの仮の突き当たりがある。二つの開口の扉線より奥の部材だけを畳む。
 let hidden=null,searched=0
 function openPassage(){
  const scene=shell.parent
  if(hidden||!scene||searched++>240)return
  const group=scene.children.find(o=>o.name===shut)
  if(!group)return
  hidden=[]
  const zero=new T.Matrix4().makeScale(0,0,0)
  for(const m of group.children)if(m.isInstancedMesh&&m.instanceMatrix.array){
   const v=m.instanceMatrix.array
   for(let i=0;i<m.count;i++){
    const a=v[i*16+12],y=v[i*16+13],c=v[i*16+14]
    if(a<15.6||a>20.98||c>-2.1||c<-4.72||y>3.3)continue
    hidden.push([m,i,v.slice(i*16,i*16+16)]);m.setMatrixAt(i,zero)
   }
   m.instanceMatrix.needsUpdate=true
  }
 }
 function update(camera){
  openPassage()
  const [a,c]=toLocal(camera.position.x,camera.position.z)
  const near=Math.hypot(Math.max(12-a,0,a-24.2),Math.max(c,0,-26-c))
  // 外からは開口越しの見通しだけ。花と鏡は回廊・売店から見える距離に限る。
  const on=near<34
  shell.visible=on;mirror.visible=on
  for(const m of flowers)m.visible=near<26&&camera.position.y<9
 }
 function dispose(){
  sheets.cancel()
  for(const t of look.blanks)t.dispose()
  if(hidden){
   const back=new T.Matrix4()
   for(const [m,i,v] of hidden)if(m.instanceMatrix.array){m.setMatrixAt(i,back.fromArray(v));m.instanceMatrix.needsUpdate=true}
   hidden=null
  }
 }
 return {floor:floorAt,update,dispose}
}
