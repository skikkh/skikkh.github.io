// ウォータープラザ東（WC29-P82）1階の通路のトイレの案内板2枚。男性用とバリアフリー。どちらも .60×1.50m。
// 来場者の写真 mamamap 107828 から、30cm角の点字ブロックを物差しに撮影位置を解いて測った（ずれは最大1.7画素）。
// 読めた字と図だけを描く。間取り図の中の小さな字、凡例の字、白い小札の中の図、点字、右上の色の符号は読めないので地だけにした。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'
import {tools} from './ext-w-guide-maps.js'
const W=1200,H=1500,ink='#141416',cream='#f3f3f0',blue='#3779b8',red='#b8323c'
// 便所の棟の壁に沿う位置（v0=23.72 から）と高さ。扉と口も同じ写真から。
export const entry={door:[3.20,4.334],men:[5.817,6.854],head:2.12,deep:1.40,boards:{車椅子:[4.351,4.955],男:[6.885,7.487]},low:.63,high:2.13,tiles:[[4.32,4.92],[6.86,7.46]],out:[.30,.60]}
const man='M161 169L162 111Q162 83 191 83H216Q245 83 246 111V169H234L231 115L226 116L219 256H205L202 176L199 256H184L179 115L175 114L174 169Z'
function paint(p){
  const {c,box,round,shape,oval,text,line}=p
  box(0,0,W,H,ink)
  // 左半分: 男性用
  round(118,98,373,361,20,cream)
  c.save();c.translate(304.5-203*1.47,278-151*1.47);c.scale(1.47,1.47);shape(blue,man);oval(203,61,17,17,blue);c.restore()
  text('男性用トイレ',112,484,386,56,cream,600);text('Men',262,552,88,28,cream,600)
  line(cream,4.5,'M293 861V610H437L393 863H322M293 863H261M233 863H200V812M160 812V896M293 831H362')
  for(const [x,y]of [[170,830],[234,829],[332,702],[200,930],[307,930]])round(x,y,23,23,3,cream)
  shape(red,'M318 884L333 866L348 884Z')
  picto(p,'車椅子',89,1016,46);text('バリアフリートイレ',139,1026,154,19,cream,600);text('Accessible Toilet',139,1049,90,8,cream,500)
  picto(p,'ベビーチェア',89,1081,46);text('ベビーチェア',139,1091,102,18,cream,600)
  round(509,3,91,102,2,cream);box(520,15,69,78,ink)
  // 右半分: バリアフリー
  c.save();c.translate(600,0)
  picto(p,'車椅子',116,98,364)
  text('バリアフリートイレ',47,485,508,56,cream,600);text('Accessible Toilet',131,557,332,21,cream,500)
  line(cream,4.5,'M357 704H218V795H250M298 794H355')
  for(const [x,y]of [[163,743],[246,743],[368,743]])round(x,y,36,36,4,cream)
  for(const y of [1017,1082,1146,1208])round(88,y,46,46,4,cream)
  c.restore()
}
export function eastBoards(light,toWorld,wall,v0,floor){
  const A=[],C=[],U=[],J=[]
  for(const [k,x]of [['男',0],['車椅子',600]]){
    const [a,b]=entry.boards[k],i=A.length/3,lo=floor+entry.low,hi=floor+entry.high
    for(const [v,y,s,t]of [[a,lo,0,1],[b,lo,1,1],[b,hi,1,0],[a,hi,0,0]]){
      const [X,Z]=toWorld(wall+.022,v0+v);A.push(X,y,Z);C.push(.82,.82,.82);U.push((x+(s?599:1))/W,t?.9995:.0005)
    }
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  const print=letterSheet({w:W,h:H,draw:paint,near:3,mid:14,fine:1.2,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='東水辺 1階のトイレの案内板';m.userData.hall='B61-0';print.attach(m)
  return m
}
// 2階（WC30-P82）のトイレの口の右の案内板。mamamap 107738 の板を真正面に直して読んだ。点字と、右端が切れて読めない「洋風便器…」の字は描かない（未確認）。
// 口は図面の位置と一致（口の幅、左の戸までの間、間取り図の奥行き 5.7m）。枠の外の高さ 2.05、板の下端 .58。
export const upper={board:[-.65,-.05],low:.58,high:2.08,head:2.05}
function paintUp(p){
  const {c,box,round,shape,text,line}=p,{figure}=tools(p)
  box(0,0,600,1500,ink);picto(p,'男女',118,87,372);text('トイレ',223,479,168,60,cream,600);text('Toilets',238,547,132,34,cream,600)
  // 間取り図と小さな凡例は、直した画像の画素のまま描く
  c.save();c.translate(60,440);c.scale(1/2.326,1/2.326);c.lineCap='butt';c.lineJoin='miter'
  line(cream,9,'M270 990V442H834V998H368V978M342 632H580V748H834M368 632V757M368 815V906M368 828H515V996M442 758V828M272 553H362M272 630H285')
  line(cream,5,'M437 828V886M442 636V692H368M460 636V674M507 636V674M453 446V482M404 446V480M527 950V996M569 950V996')
  for(let i=0;i<6;i++){const x=474+i*56;line(cream,5,`M${x} 446V546M${x-7} 547H${i===5?x+34:x+8}`);line(cream,3,`M${x+1} 478H${x+9}V514H${x+1}`)}
  for(let i=0;i<4;i++){const x=585+i*56;line(cream,5,`M${x} 636V862M${x-8} 636H${x+(i===3?32:10)}M${x-8} 863H${x+10}`);line(cream,3,`M${x+1} 680H${x+8}V718H${x+1}M${x+1} 780H${x+8}V818H${x+1}`)}
  line(cream,5,'M824 549H834M824 636H834M798 866H834M804 866V913H834');for(let x=379;x<440;x+=8)line('#8d8e8c',2,`M${x} 640V690`);for(let x=811;x<832;x+=7)line('#8d8e8c',2,`M${x} 870V910`)
  const bowl=(x,y,a=0)=>{c.save();c.translate(x,y);c.rotate(a);line('#c9cac7',3,'M-15 -18V2A15 15 0 0 0 15 2V-18Z');line('#c9cac7',3,'M-8 -2A8 8 0 1 0 8 -2A8 8 0 1 0 -8 -2');c.restore()}
  for(let i=0;i<6;i++)bowl(500+i*56.5,474);for(let i=0;i<4;i++){bowl(613+i*56.5,718,Math.PI);bowl(613+i*56.5,778)}bowl(463,858)
  for(const [x,y]of [[313,460],[370,460],[427,460],[484,652],[539,652]])line('#c9cac7',3,`M${x-17} ${y-10}H${x+17}V${y+4}Q${x+17} ${y+12} ${x+9} ${y+12}H${x-9}Q${x-17} ${y+12} ${x-17} ${y+4}ZM${x} ${y-4}V${y+4}`)
  for(let i=0;i<6;i++)line('#c9cac7',3,`M${534+i*50.6} 988V972L${548+i*50.6} 958L${562+i*50.6} 972V988Z`)
  for(const [x,y]of [[757,520],[585,645],[645,645],[702,645],[758,645],[702,828],[804,792]])picto(p,'ベビーチェア',x,y,26)
  for(const [x,y]of [[380,838],[479,954],[488,870],[488,908]])round(x,y,25,25,2,cream)
  for(const [k,x,y,col]of [['女',527,570,red],['男',487,722,blue]]){round(x,y,50,50,3,cream);figure(k,x+25,y+6,39,col)}
  picto(p,'車椅子',402,908,50);shape(red,'M368 1028L378 1000H393L402 1028Z')
  text('いま、ここにいます',302,1036,166,21,cream,600);text('You are here',352,1059,68,10,cream,500)
  const row=(k,x,y,s,tx,ja,w,h,en,v,dy,eh)=>{if(k==='着替え'){round(x,y,s,s,s*.06,cream);figure('男',x+s*.3,y+s*.14,s*.7,ink);line(ink,s*.045,`M${x+s*.52} ${y+s*.78}V${y+s*.56}L${x+s*.86} ${y+s*.48}V${y+s*.78}Z`)}else picto(p,k,x,y,s);text(ja,tx,y+dy,w,h,cream,600);text(en,tx,y+dy+h+4,v,eh,cream,500)}
  row('車椅子',200,1140,51,256,'バリアフリートイレ',152,22,'Accessible Toilet',98,11,10);row('ベビーチェア',453,1147,50,508,'ベビーチェア',114,22,'Baby chair',60,11,10);row('着替え',671,1152,48,723,'着替え台',84,22,'Changing board',100,8,10)
  row('介助ベッド',200,1224,51,256,'介助用ベッド',118,22,'Care bed',56,12,10)
  line(cream,4,'M428 1232H470V1252Q470 1264 458 1264H440Q428 1264 428 1252ZM449 1238V1252');text('洗面器',479,1232,63,24,cream,600);c.save();c.translate(643,1252);c.scale(1.25,1.25);line(cream,3.4,'M-15 -18V2A15 15 0 0 0 15 2V-18Z');line(cream,3.4,'M-8 -2A8 8 0 1 0 8 -2A8 8 0 1 0 -8 -2');c.restore()
  row('車椅子',68,1337,106,181,'バリアフリートイレ',357,42,'Accessible Toilet',206,28,19);row('ベビーチェア',68,1487,106,181,'ベビーチェア',237,42,'Baby chair',122,26,19);row('着替え',68,1636,106,181,'着替え台',163,42,'Changing board',170,26,19);row('介助ベッド',68,1784,106,181,'介助用ベッド',237,42,'Care bed',104,26,19)
  c.restore()
}
export function upperBoard(light,toWorld,wall,mouth,floor){
  const A=[],[a,b]=upper.board,lo=floor+upper.low,hi=floor+upper.high
  // 客席から壁(+u)を見ると、右は v の小さい側
  for(const [v,y]of [[b,lo],[a,lo],[a,hi],[b,hi]]){const [X,Z]=toWorld(wall-.022,mouth+v);A.push(X,y,Z)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(.82),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
  const print=letterSheet({w:600,h:1500,draw:paintUp,near:3,mid:14,fine:1.6,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='東水辺 2階のトイレの案内板';m.userData.hall='B61-0';print.attach(m)
  return m
}
