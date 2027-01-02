// トイレ5の赤い案内台の天板。配置図、図記号、凡例の字。
// 位置と字は、報道の昼の動画（TGBCZ9AwbBE、196.5秒）の天板を真上から見た形へ直して測った。
// 右下の二次元コードは中身を読めないので白い札の地だけ。点字は6点の並びを読めないので描かない。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'

export const size=[1760,1112]
const ink='#2b3142',paper='#e6e9ec',thin='#a9b1bd'
const orange='#e65a46',crimson='#d63b4b',blue='#4182c6',gold='#e2a945',salmon='#ee7680',sky='#5b9ae2',amber='#e9b863',rose='#e44b6c'
const woman='M56 159L65 98Q68 81 91 81H103Q125 81 130 99L137 159L127 161L114 120L113 130L130 184H111L106 255H87L81 184H63L81 127L80 115L68 161Z'
const man='M161 169L162 111Q162 83 191 83H216Q245 83 246 111V169H234L231 115L226 116L219 256H205L202 176L199 256H184L179 115L175 114L174 169Z'

// 並んだ個室。side=壁のある奥の向き。奥の壁と仕切りは太い色、出入口側は細い線。
const rows=[
  // [左,上,右,下,奥の向き,室数,色,人,器具]
  [132,108,317,188,'n',4,orange,'男','小'],[40,253,127,429,'w',4,crimson,'男','小'],
  [324,252,411,427,'e',4,blue,'男','小'],[524,285,616,455,'e',3,crimson,'男','大'],
  [886,58,1066,143,'n',3,rose,'全','大'],[855,327,949,498,'w',3,orange,'全','大'],
  [124,492,211,668,'w',4,orange,'男','小'],
  [1157,146,1257,331,'e',3,gold,'全','大',1323,amber],[1424,203,1517,374,'w',3,blue,'女','大'],
  [1567,118,1765,208,'n',3,rose,'女','大',51,rose],[1513,444,1606,615,'w',3,orange,'女','大'],
  [1167,536,1348,622,'s',3,crimson,'全','大'],[1768,441,1965,530,'s',3,blue,'女','大',599,sky]
]
// 多機能の個室。[左,上,右,下,色,欠けた辺の線分]
const wide=[[667,104,801,245,gold,'M678 241H728'],[409,540,557,666,gold,'M553 611V657'],[803,538,953,664,blue,'M807 609V656']]
// 壁から出た手すりの短い枠
const bars=[[82,429,8,12],[366,427,8,12],[411,390,14,7],[162,481,8,11],[110,515,14,7],[110,556,14,7],[110,597,14,7],[165,668,8,12],[902,318,9,9],[845,465,11,7],
  [442,528,8,12],[396,570,13,7],[396,630,13,7],[953,567,12,7],[953,628,12,7],[1155,577,12,7],[1197,622,8,12],[1255,622,8,12],[1313,622,8,12],[1872,212,-11,7],[1872,267,-11,7],[1872,323,-11,7],[1415,232,10,7],[1415,288,10,7],[1415,343,10,7]]

export function drawMap(p){
  const {c,box,shape,line,oval,text}=p,bare={...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,col)}}
  // 人の形は高さ210で描かれている。中心cx、上端y、高さhへ置く。
  const figure=(kind,cx,y,h)=>{
    const k=h/210,put=(d,mid,x)=>{c.save();c.translate(x,y);c.scale(k,k);c.translate(-mid,-46);shape(ink,d);oval(mid,61,15,15,ink);c.restore()}
    if(kind==='男')put(man,203,cx);else if(kind==='女')put(woman,97,cx)
    else{put(woman,97,cx-h*.245);put(man,203,cx+h*.245)}
  }
  const icon=(kind,cx,cy,s)=>picto(bare,kind,cx-s/2,cy-s/2,s)
  const fixture=(kind,cx,cy,s,dir)=>{
    c.save();c.translate(cx,cy);c.rotate({n:0,e:Math.PI/2,s:Math.PI,w:-Math.PI/2}[dir])
    if(kind==='小')line('#8b94a3',1.8,`M${-s*.5} ${-s*.35}H${s*.5}V${s*.02}L0 ${s*.42}L${-s*.5} ${s*.02}Z`)
    else{line('#9ba4b1',1.7,`M${-s*.44} ${-s*.62}H${s*.44}V${-s*.38}H${-s*.44}Z`);line('#9ba4b1',1.7,`M${-s*.36} ${-s*.38}V${s*.25}Q${-s*.34} ${s*.62} 0 ${s*.62}Q${s*.34} ${s*.62} ${s*.36} ${s*.25}V${-s*.38}`)}
    c.restore()
  }
  box(0,0,...size,paper)
  line(thin,1.6,'M46 52H1712V790H46Z')
  // 図の部分は、測った画面の単位（1単位=.7432）で書く。
  c.save();c.translate(60,40);c.scale(.7432,.7432)
  box(417,148,189,30,orange)
  for(const [x,y,w,h]of bars)line('#a3abb7',1.6,`M${x} ${y}h${w}v${h}h${-w}Z`)
  for(const [x0,y0,x1,y1,dir,n,col,who,kind,edge,fill]of rows){
    if(edge){if(dir==='e')box(x1-8,y0,edge-x1+8,y1-y0,fill);if(dir==='n')box(x0,edge,x1-x0,y0-edge+8,fill);if(dir==='s')box(x0,y1-8,x1-x0,edge-y1+8,fill)}
    const flat=dir==='n'||dir==='s',t=8.5,step=((flat?x1-x0:y1-y0)-t)/n
    if(dir==='n')box(x0,y0,x1-x0,t,col);if(dir==='s')box(x0,y1-t,x1-x0,t,col)
    if(dir==='w')box(x0,y0,t+1.5,y1-y0,col);if(dir==='e')box(x1-t-1.5,y0,t+1.5,y1-y0,col)
    for(let i=0;i<=n;i++){const m=i&&i<n?6:t,q=i*step+(t-m)/2;flat?box(x0+q,y0,m,y1-y0,col):box(x0,y0+q,x1-x0,m,col)}
    line('#8f98a6',1.6,{n:`M${x0+t} ${y1-2}H${x1-t}`,s:`M${x0+t} ${y0+2}H${x1-t}`,w:`M${x1-2} ${y0+t}V${y1-t}`,e:`M${x0+2} ${y0+t}V${y1-t}`}[dir])
    for(let i=0;i<n;i++){
      const mid=t/2+(i+.5)*step,cx=flat?x0+mid:(x0+x1)/2,cy=flat?(y0+y1)/2:y0+mid
      const sign=dir==='n'||dir==='w'?-1:1,far=(flat?y1-y0:x1-x0)*(kind==='大'?.22:.19),near=(flat?y1-y0:x1-x0)*(kind==='大'?.24:.18)
      const s=kind==='大'?25:23
      if(flat){fixture(kind,cx,cy+sign*far,s,dir);figure(who,cx,cy-sign*near-(kind==='大'?15:16),kind==='大'?30:33)}
      else{fixture(kind,cx+sign*far,cy,s,dir);figure(who,cx-sign*near,cy-(kind==='大'?16:16.5),kind==='大'?32:33)}
    }
  }
  box(1872,185,92,171,salmon)
  for(const [x0,y0,x1,y1,col,gap]of wide){
    c.strokeStyle=col;c.lineWidth=9;c.strokeRect(x0+4.5,y0+4.5,x1-x0-9,y1-y0-9)
    line(paper,12,gap);line('#8f98a6',1.6,gap)
    const cx=(x0+x1)/2,cy=(y0+y1)/2-6
    figure('全',cx-40,cy-28,30);icon('車椅子',cx,cy-13,36);icon('オストメイト',cx+38,cy-13,34)
    icon('ベビーチェア',cx-19,cy+26,36);icon('介助ベッド',cx+21,cy+26,37)
  }
  figure('男',246,365,80);icon('車椅子',720,444,94);figure('全',1065,360,72);figure('女',1685,295,79)
  c.restore()
  for(const x of [292,567,850,1318])shape(ink,`M${x} 573L${x+15} 598H${x-15}Z`)
  // 現在地
  box(459,751,42,26,crimson);shape(crimson,'M482 781L498 806H466Z')
  text('いま、ここにいます',372,824,223,24,ink,600);text('You are here',440,854,88,13,ink,600)
  // 凡例
  figure('男',784,817,46);figure('女',786,881,46);figure('全',788,945,46);icon('車椅子',788,1031,56)
  icon('オストメイト',1261,839,54);icon('ベビーチェア',1262,905,54);icon('介助ベッド',1263,968,58)
  const say=(ja,en,x,y,w,e,h=22)=>{text(ja,x,y,w,h,ink,600);text(en,x,y+30,e,13,ink,500)}
  say('男性用トイレ','Men',838,818,158,33);say('女性用トイレ','Women',838,882,159,56)
  say('オールジェンダートイレ','All gender toilet',840,946,287,113);say('バリアフリートイレ','Accessible Toilet',843,1010,224,118)
  say('オストメイト用設備/オストメイト','Facilities for Ostomy or Ostomate',1316,816,400,236);say('ベビーチェア','Baby chair',1318,881,156,75);say('介助用ベッド','Care bed',1320,944,160,64)
  p.round(1623,960,116,108,5,'#f7f8f9')
}
// q(l,y,d)=台の座標から会場の座標。plate=[左,右,手前の奥行き,奥の奥行き]。
export function boothMap(light,q,slope,[l0,l1,d0,d1]){
  const g=new T.BufferGeometry(),lift=.0095
  const at=[[l0,d0],[l1,d0],[l1,d1],[l0,d1]].map(([l,d])=>q(l,slope(d)+lift,d))
  g.setAttribute('position',new T.Float32BufferAttribute(at.flat(),3))
  g.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(.94),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
  const [a,b,c]=at,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
  g.setIndex(up>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);g.computeVertexNormals()
  const print=letterSheet({w:size[0],h:size[1],draw:drawMap,near:1.6,mid:7,fine:1.5,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='案内台の配置図'
  print.attach(m)
  return m
}
