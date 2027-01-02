// 休憩所3の楕円の案内板（トイレ担当W）。字、図記号、間取りは TOTO（トートー）の納入事例2590に載る板の写真を読んで測った。
// 写真は貼らず、線と字で描く。点字は並びを読めないので描かない。座標は写真を5倍に拡大した画素（1画素=約1.04mm）。
import {picto} from './ext-common-l-print.js'
import {tools} from './ext-w-guide-maps.js'
import {icons} from './ext-w-white-details.js'
import {rimBoard} from './ext-w-fuku-map.js'

const X0=376,Y0=143,size=[888,1256]
export const ellipse=Array.from({length:72},(_,i)=>{const t=-Math.PI/2-i/72*Math.PI*2;return [.5-.5*Math.cos(t),.5+.5*Math.sin(t)]})
// 拡大した3枚の切り抜きの座標を、板全体の座標へ戻す。
const a=(x,y)=>[x,y],m=(x,y)=>[560+x/3,520+y/3],n=(x,y)=>[800+x/3,320+y/3],s=(x,y)=>[590+x/3.5,834+y/3.5]
const pts=(f,...v)=>{const o=[];for(let i=0;i<v.length;i+=2)o.push(f(v[i],v[i+1]));return o}
const path=(P,close=true)=>P.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join('')+(close?'Z':'')
const land=[...pts(a,411,589,470,585,515,580,560,545),...pts(m,130,50,270,30),...pts(a,680,527,703,533,718,519),...pts(n,50,490,180,378,220,255,370,200,490,120,580,95,625,55,685,75,712,145,795,262,915,355,940,375,930,650,910,840,850,985),...pts(a,1018,803),
  ...pts(s,1285,335,565,1360,150,1100,235,965,375,715,215,605,120,585,55,430,70,260,120,160,125,40),...pts(m,235,910,205,700,100,670,0,595),...pts(a,530,672,508,655,480,635)]
const beds=[
  [[...pts(m,0,95,40,60,130,50,180,75,275,85,260,150,390,220,300,290,250,370,205,490,120,470,60,440,35,380,0,345),...pts(a,545,625,525,615,513,592)],m,[[135,145,88],[215,155,38],[95,285,48],[182,263,38],[140,372,38],[290,232,45],[20,195,45],[5,300,35]],[[200,100],[72,395],[118,432],[240,322],[155,455]]],
  [[...pts(m,427,45),...pts(a,718,519,817,484),...pts(n,115,565,55,605,60,700),...pts(m,712,158,650,100,600,85,560,90,520,125,440,90)],m,[[487,55,38],[560,45,40],[718,68,37],[750,-40,50]],[]],
  [pts(n,180,378,215,330,220,255,370,200,490,120,580,95,625,58,685,75,712,145,795,262,765,370,735,412,600,405,420,435,335,460,290,448,230,450,215,415),n,[[330,303,95],[475,205,48],[615,170,92],[700,320,92],[480,325,50],[568,350,36],[253,400,37]],[[220,342],[418,385],[380,412],[538,272],[580,292],[728,215]]],
  [pts(n,915,355,940,375,930,650,910,840,850,985,800,930,765,850,760,780,780,725,720,585,810,530,850,405,880,390),n,[[905,490,85],[770,618,48],[865,592,40],[862,690,48],[850,822,48]],[[780,790],[818,765],[803,890],[850,915]]],
  [pts(m,870,285,900,340,918,440,910,520,890,580,795,645,858,740,955,675,985,720,990,780,960,835,890,872,820,855,775,800,765,765,680,730,620,640,610,570,640,480,675,445,760,485),m,[[812,545,45],[705,505,40],[655,580,36],[728,590,36],[845,460,42],[803,748,40],[905,792,62]],[[865,345],[870,395],[835,405],[668,662],[710,668],[740,720],[812,808],[955,718]]],
  [Array.from({length:40},(_,i)=>[678+36.7*Math.cos(i*Math.PI/20),863+36.7*Math.sin(i*Math.PI/20)]),m,[[318,1025,47],[385,985,36],[390,1070,36]],[[310,970],[432,985],[435,1010],[305,1060]]],
  [[...pts(m,720,860,782,888,770,1000),...pts(s,765,215,700,235,640,238,570,205,525,140,518,90,530,65,605,60)],m,[[620,1070,46],[712,1042,40],[722,935,45]],[]],
  [[...pts(m,1035,895,1235,980,1270,845,1380,855),...pts(s,1285,320,1200,305,1120,250,1065,170,1048,90,1055,20)],s,[],[[1295,147],[1200,187],[1115,187],[1160,197],[1200,250],[1310,212],[1095,78],[1165,48]]]
]
export function forestToiletMap(p){
  const {c,box,shape,line,oval,round,text}=p,{figure}=tools(p)
  const ground='#a2a5a7',floor='#cfd1d2',bed='#888d92',ring='#a9adb1',ink='#222326',thin='#8b8f93',red='#c22a35',blue='#2c69b4',teal='#2f9a97',orange='#d98a2e',green='#2f8a4a',violet='#6f6fc0',sky='#3a93cc'
  box(0,0,...size,ground);c.save();c.translate(-X0,-Y0);c.lineJoin='round'
  const go=(f,k,d)=>{c.save();c.translate(...f(0,0));c.scale(1/k,1/k);d();c.restore()}
  const dash=(...d)=>{c.save();c.setLineDash([6.5,6.5]);for(const q of d)line(thin,3.4,q);c.restore()}
  const say=(t,x0,x1,y,h,col=ink,w=600)=>text(t,x0,y-h/2,x1-x0,h,col,w)
  shape(floor,path(land));line('#b9bcbe',1,path(land))
  for(const [P,f,R,D]of beds){
    const d=path(P);shape(bed,d);c.save();c.clip(new Path2D(d));const k=f===s?3.5:3
    for(const [x,y,r]of R){const [u,v]=f(x,y);oval(u,v,r/k,r/k,ring);oval(u,v,r/k-.75,r/k-.75,bed)}
    for(const [x,y]of D){const [u,v]=f(x,y);oval(u,v,1.7,1.7,'#a5a9ad')}
    c.restore()
  }
  // 屋根の点線と柱
  go(n,3,()=>{
    dash('M165 510L350 572L420 617L635 565L708 628L670 730L648 830L655 912L765 955L750 1010','M165 510L105 590L165 825L258 870L350 790L430 835L515 778L600 812L620 990')
    for(const [x,y,r]of [[172,590,6.5],[297,653,4.5],[423,716,7],[255,815,6.5],[371,862,7.5],[632,632,7],[360,530,5.5],[498,535,5],[553,826,5],[722,797,4.5]])oval(x,y,r,r,ink)
    line(thin,2.4,'M73 612L80 688')
  })
  go(m,3,()=>{
    dash('M1110 305C1010 290 950 370 950 450S980 545 1015 560','M590 300C610 330 690 340 712 300','M110 495C180 520 270 525 330 500S430 430 490 390S620 335 820 370','M620 405C680 400 750 405 790 420','M375 720L592 620L685 808L605 970L512 1000Z','M1300 715L1380 740L1410 640')
    for(const [x,y,r]of [[620,372,4],[750,378,4],[457,718,7.5],[606,767,7.5],[537,938,7]])oval(x,y,r,r,ink)
    // 建物の壁
    c.lineCap='butt';c.lineJoin='miter';const wall=d=>line(ink,7,d),slim=d=>line(ink,3,d)
    wall('M578 205L540 243C500 190 500 130 550 100C590 80 640 90 660 110L715 163M652 225L780 100L845 165L715 292L680 258M652 225L600 180M565 270L590 293L612 268M630 213L598 243L650 298')
    line(thin,2,'M780 152L812 182M752 180L765 193M722 210L745 232')
    wall('M125 537L103 525L68 592C150 640 290 645 380 600S490 505 533 490L500 418')
    for(const [x,y,u,v]of [[150,550,132,612],[183,557,172,622],[215,560,210,628],[247,560,252,628],[283,553,295,623],[345,525,372,588],[375,510,410,570],[403,490,445,550],[435,462,478,520],[470,442,510,500]]){slim(`M${x} ${y}L${u} ${v}`);const l=Math.hypot(u-x,v-y),e=(v-y)/l*9,g=(u-x)/l*9;line(ink,6,`M${x-e} ${y+g}L${x+e} ${y-g}`)}
    line('#b7ae86',5,'M530 420L610 404')
    wall('M1345 395L1110 315L1020 567L1135 608M1380 410L1485 445L1412 638L1325 608')
    line(ink,6,'M1155 635L1162 615L1248 645L1210 748L1265 770L1305 665M1128 698L1210 730M1105 775L1098 785L1188 815L1192 800M1262 775L1243 838L1215 828')
    line('#c0a9a4',2,'M1135 300L1300 360M1085 330L1035 480');line(thin,2,'M1045 885L1240 970')
    // らせん階段
    for(let i=0;i<=8;i++){const t=(-165+i*27)*Math.PI/180;line('#8a7f72',2,`M408 870L${408+37*Math.cos(t)} ${870+37*Math.sin(t)}`)}
    line('#8a7f72',2.4,`M${408+37*Math.cos(-2.88)} ${870+37*Math.sin(-2.88)}A37 37 0 1 1 ${408+37*Math.cos(.89)} ${870+37*Math.sin(.89)}`)
  })
  go(s,3.5,()=>{
    dash('M160 350L480 210L680 300M160 350L360 430','M805 75L962 10L1000 190L1105 325L795 460M805 75L875 235L730 300','M480 610L690 695L770 500')
    for(const d of ['M1185 350L1245 385L1200 437L1150 405Z','M1150 405L1200 437L1070 625L1020 590Z','M975 645L1030 680L990 738L945 705Z','M945 705L990 738L860 920L808 880Z','M770 940L820 972L780 1028L728 990Z','M728 990L780 1028L650 1205L595 1165Z','M555 1165L648 1225L570 1345L480 1285Z','M375 720L435 750L400 805L350 770Z','M350 770L400 805L295 1000L235 965Z']){shape('#c3c4c6',d);line('#aaadb0',2.6,d)}
    c.lineCap='butt';c.lineJoin='miter';line('#4a4d51',7,'M360 445L570 355M300 468L380 643L640 530M650 322L715 295L790 465L725 497');line('#b4b7ba',2.4,'M655 345L700 325L755 460L705 480Z')
    for(const [x,y]of [[600,325],[692,530],[955,462],[943,530],[905,585],[848,625],[1033,166]])oval(x,y,5,5,'#9da0a3')
  })
  // 図記号。(x,y)は中心、hは高さ。
  const paint=col=>({...p,shape:(_,d)=>p.shape(col,d),line:(_,w,d)=>p.line(col,w,d),oval:(x,y,q,w)=>p.oval(x,y,q,w,col),round:(x,y,w,h,r,k)=>{if(w!==300)p.round(x,y,w,h,r,col)}})
  const icon=(k,x,y,h,col)=>picto(paint(col),k,x-h/2,y-h/2,h)
  const outline=(k,x,y,h,col)=>{const o=icons[k],q=v=>'M'+v.map(([u,w])=>(x+u*h).toFixed(2)+' '+(y+h/2-w*h).toFixed(2)).join('L')+'Z';shape(col,[...o.body,...(o.cut||[])].map(q).join(''));for(const [u,w,r]of o.dots)oval(x+u*h,y+h/2-w*h,r*h,r*h,col)}
  const person=(k,x,y,h,col)=>figure(k,x,y-h/2,h,col)
  const men=(x,y,h)=>{oval(x-h*.12,y-h*.42,h*.08,h*.08,blue);line(blue,h*.17,`M${x-h*.12} ${y-h*.3}V${y+h*.5}`);line(blue,h*.08,`M${x-h*.1} ${y-h*.2}L${x+h*.06} ${y}`);shape(ink,`M${x+h*.2} ${y-h*.2}H${x+h*.4}V${y+h*.5}H${x+h*.08}L${x+h*.24} ${y+h*.3}Z`)}
  const info=(x,y,h)=>{oval(x,y-h*.36,h*.13,h*.13,ink);shape(ink,`M${x-h*.2} ${y-h*.14}H${x+h*.13}V${y+h*.36}H${x+h*.24}V${y+h*.5}H${x-h*.24}V${y+h*.36}H${x-h*.13}V${y}H${x-h*.2}Z`)}
  const cross=(x,y,h)=>{round(x-h/2,y-h/2,h,h,h*.12,red);box(x-h*.33,y-h*.12,h*.66,h*.24,'#e6e7e8');box(x-h*.12,y-h*.33,h*.24,h*.66,'#e6e7e8')}
  const quiet=(x,y,h)=>{line(violet,h*.09,`M${x-h*.45} ${y-h*.45}H${x+h*.45}V${y+h*.45}H${x-h*.45}Z`);oval(x-h*.16,y-h*.2,h*.09,h*.09,violet);line(violet,h*.14,`M${x-h*.15} ${y-h*.06}L${x-h*.04} ${y+h*.12}H${x+h*.15}L${x+h*.26} ${y+h*.32}`)}
  const feed=(x,y,h,col)=>{round(x-h*.12,y-h*.5,h*.24,h*.18,h*.05,col);shape(col,`M${x-h*.18} ${y-h*.3}H${x+h*.18}L${x+h*.36} ${y+h*.1}Q${x+h*.36} ${y+h*.5} ${x} ${y+h*.5}T${x-h*.36} ${y+h*.1}Z`);oval(x,y+h*.14,h*.13,h*.13,'#d6d8d9')}
  const fork=(x,y,h)=>{for(const u of [-.24,-.15,-.06])line(ink,h*.05,`M${x+u*h} ${y-h*.5}V${y-h*.2}`);shape(ink,`M${x-h*.27} ${y-h*.24}H${x-h*.03}L${x-h*.09} ${y-h*.04}V${y+h*.5}H${x-h*.21}V${y-h*.04}ZM${x+h*.08} ${y-h*.5}Q${x+h*.24} ${y-h*.4} ${x+h*.24} ${y}V${y+h*.5}H${x+h*.12}V${y+h*.04}H${x+h*.08}Z`)}
  const vend=(x,y,h)=>{box(x-h*.32,y-h*.5,h*.16,h*.14,sky);round(x-h*.44,y-h*.3,h*.4,h*.8,h*.08,sky);round(x+h*.06,y-h*.12,h*.34,h*.62,h*.05,'#2f6fae')}
  const loop=(x,y,h)=>{for(let k=0;k<3;k++){c.save();c.translate(x,y+h*.06);c.rotate(k*Math.PI*2/3);line(green,h*.15,`M${-h*.26} ${-h*.22}L${-h*.1} ${-h*.42}H${h*.1}L${h*.2} ${-h*.26}`);shape(green,`M${h*.36} ${-h*.32}L${h*.27} ${-h*.05}L${h*.05} ${-h*.2}Z`);c.restore()}}
  const bin=(x,y,h)=>{oval(x,y-h*.4,h*.1,h*.1,ink);line(ink,h*.18,`M${x} ${y-h*.24}L${x-h*.08} ${y+h*.12}`);line(ink,h*.09,`M${x-h*.08} ${y+h*.08}L${x-h*.2} ${y+h*.5}M${x-h*.03} ${y+h*.08}L${x+h*.1} ${y+h*.5}M${x} ${y-h*.22}L${x+h*.28} ${y-h*.02}`);line(ink,h*.06,`M${x+h*.2} ${y+h*.1}V${y+h*.48}H${x+h*.42}V${y+h*.1}`)}
  const pair=(x,y,h)=>{person('女',x-h*.2,y,h,red);person('男',x+h*.23,y,h,blue)}
  men(...m(583,150),17);pair(...m(740,195),17);person('女',...m(323,577),15,red);cross(...m(1245,506),23)
  icon('車椅子',...m(1158,670),17,teal);icon('車椅子',...m(1128,753),17,teal);outline('ostomate',...m(1209,670),16,ink);outline('ostomate',...m(1178,753),16,ink);quiet(...m(1225,795),14)
  vend(...m(872,665),14);bin(...m(1156,885),16);info(...s(615,437),16);icon('おむつ交換',...s(347,482),16,orange);feed(...s(360,572),13,blue);feed(...s(394,572),13,red)
  for(const [x,y]of [[1108,507],[908,790],[695,1083],[322,877]])fork(...s(x,y),17);loop(...s(558,1252),16)
  say('現在地',671,710.7,565,12,red,700);say('You are here',673.3,711.7,574.4,5.3,red,700)
  shape(red,'M712.5 565L722 560.5V569.5Z');oval(719.5,569.5,3.6,3.6,'#777a7d');oval(718.8,568.4,2.7,2.7,'#dcdedf')
  // 凡例。写真の拡大の画素から。横は字の左右の端。
  const L=y=>y+768;line('#606468',.9,`M1009.3 ${L(490.6)}V${L(89.3)}H1170`);oval(1008,L(105),3.4,3.4,'#777a7d');oval(1007.4,L(104),2.6,2.6,'#dcdedf')
  const rows=[['現在地',1057.4,'Location',1051],['案内所',1057.4,'Information',1058.3],['静けさの森応急手当所',1113.6,'Forest of Tranquility First-aid Station',1112.5],['オールジェンダートイレ',1121,'All gender toilet',1066.6],['男性用トイレ',1081,'Men',1042.8],['女性用トイレ',1081,'Women',1049.7],['バリアフリートイレ',1105.2,'Accessible toilet',1068.2],['オストメイト用設備/オストメイト',1157,'Facilities for Ostomy or Ostomate',1103.7],
    ['カームダウン/クールダウンルーム',1158.2,'Quiet room',1057.2],['おむつ交換所',1082,'Diapers changing',1070.6],['授乳室(男女共用)',1096.4,'Baby feeding room for women and men',1117.8],['EXPOフードトラック',1111.4,'EXPO Food trucks',1072.2],['自動販売機',1075,'Vending machine',1071],['リユース食器回収拠点',1114,'Reusable tableware collection points',1111.4],['3Rステーション',1092.4,'3R station',1056]]
  rows.forEach(([ja,x1,en,e1],k)=>{const y=L(99.4+23.95*k);say(ja,1034,x1,y,7.2);say(en,1034,e1,y+7.4,/[gpqy]/.test(en)?5:4,ink,500)
    const x=1021.9,z=L(102.4+23.95*k);if(k&&k!==2)oval(x,z,9,9,'#dfe1e2')
    ;[()=>shape(red,`M${x-3} ${z}L${x+2.2} ${z-3}V${z+3}Z`),()=>info(x,z,13),()=>cross(x,z,18),()=>pair(x,z,13),()=>men(x-1,z,13),()=>person('女',x,z,13,red),()=>icon('車椅子',x,z,14,teal),()=>outline('ostomate',x,z,13,ink),()=>quiet(x,z,12),()=>icon('おむつ交換',x,z,13,orange),()=>{feed(x-3.7,z,10.5,blue);feed(x+3.9,z,10.5,red)},()=>fork(x,z,14),()=>vend(x,z,12),()=>loop(x,z,13),()=>bin(x,z,13)][k]()})
  say('※',1161.4,1168,L(290.6),6,ink,400)
  // 日本語の2行目は「配慮」の前の字が読み分けられないので置かない。
  say('※この部屋は、気持ちを静めるための部屋です。',1015.9,1106,L(457.5),5,ink,500)
  say('The room is a quiet space for people',1015.3,1091,L(473.4),4.8,ink,500);say('with sensory processing issues.',1015.3,1080,L(480.4),4.8,ink,500);say('Thank you for your consideration.',1015.3,1083.6,L(487.2),4.8,ink,500)
  c.restore()
}
// 点字ブロックの枝の先に立つ。o=[x,z] は板の中心、f は板へ向かう向き。
export function hangForestMap(kit,light,o,f){
  const w=.92,h=w*size[1]/size[0],mid=1.30,l=Math.hypot(...f),[fx,fz]=f.map(v=>v/l),at=(x,y,k=0)=>{const d=(x-.5)*w;return [o[0]-fz*d-fx*k,mid+(.5-y)*h,o[1]+fx*d-fz*k]}
  const N=ellipse.length,F=ellipse.map(([x,y])=>at(x,y,.006)),B=ellipse.map(([x,y])=>at(x,y,-.006)),I=[]
  for(let i=0;i<N;i++){const j=(i+1)%N;I.push(i,j,N+j,i,N+j,N+i)}
  for(const t of [I,I.map((_,k)=>I[k-k%3+[0,2,1][k%3]])])kit.surface([...F,...B],t,0xaeb1b3,'普通')
  for(const [P,k]of [[F,.006],[B,-.006]])for(const q of [[0,1,0],[0,0,1]])kit.surface([at(.5,.5,k),...P],ellipse.flatMap((_,i)=>q[1]?[0,1+(i+1)%N,1+i]:[0,1+i,1+(i+1)%N]),0xaeb1b3,'普通')
  kit.pipe([o[0]+fx*.052,0,o[1]+fz*.052],[o[0]+fx*.052,1.0,o[1]+fz*.052],.0445,0xc3c5c7,'普通',20)
  const e=k=>{const q=at(k,.5);return [q[0],q[2]]};kit.collide(e(.05),e(.95),.12)
  return group=>group.add(rimBoard(light,(x,y)=>at(x,y,.009),'休憩所3の案内図',group.position,{edge:ellipse,size,draw:forestToiletMap,mid:[.5,.5]}))
}
