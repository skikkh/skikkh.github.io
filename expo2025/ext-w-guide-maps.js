// 若手建築家のトイレの案内図（トイレ担当W）。字、間取り、図記号は、TOTO（トートー）の納入事例に載る
// 案内図の写真を読んで測った。写真は貼らず、線と字で描く。点字は並びを読めないので描かない。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'

const woman='M56 159L65 98Q68 81 91 81H103Q125 81 130 99L137 159L127 161L114 120L113 130L130 184H111L106 255H87L81 184H63L81 127L80 115L68 161Z'
const man='M161 169L162 111Q162 83 191 83H216Q245 83 246 111V169H234L231 115L226 116L219 256H205L202 176L199 256H184L179 115L175 114L174 169Z'

// q=[左下,右下,右上,左上]（向かって）。会場座標で渡す時は、付ける先の群の位置を at に入れる。
// tone は板の明るさ。まわりの壁との比を実写に合わせる時に下げる。
export function guideBoard(light,q,[w,h],draw,name,at={x:0,y:0,z:0},tone=.94){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([x,y,z])=>[x-at.x,y-at.y,z-at.z]),3))
  g.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(tone),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
  const print=letterSheet({w,h,draw,near:1.6,mid:7,fine:1.5,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name=name
  print.attach(m);return m
}

export function tools(p){
  const {c,line,shape,oval}=p
  // 人の形。中心cx、上端y、高さh。
  function figure(kind,cx,y,h,col){
    const k=h/210,put=(d,mid,x)=>{c.save();c.translate(x,y);c.scale(k,k);c.translate(-mid,-46);shape(col,d);oval(mid,61,15,15,col);c.restore()}
    if(kind==='男')put(man,203,cx);else if(kind==='女')put(woman,97,cx)
    else{put(woman,97,cx-h*.245);put(man,203,cx+h*.245)}
  }
  // 白い四角の中の図記号。中心で置く。
  const tile=(kind,cx,cy,s)=>picto(p,kind,cx-s/2,cy-s/2,s)
  return {figure,tile}
}

// トイレ8「お手洗い案内図」。座標は写真の画素（1画素=約0.7mm）。
export const whiteSize=[888,891]
// 板ごとに、見る人の前が上になるように間取りを回す。turn=1 は時計回りに90度（AEDの箱のある棟の板。動画 eBEulSMw58I で白い札7枚の並びを照合）、turn=2 は180度（男性用の2番目の棟の板。動画 kIVOWfsmiRo）。
export function whiteMap(p,turn=0){
  const {c,box,shape,line,oval,round,text}=p,{figure,tile}=tools(p)
  const ink='#2a2d38',dark='#2c2d3a',white='#f4f4f2',red='#d0293c',blue='#2b72c0'
  box(0,0,888,891,'#dbe4dc')
  c.save();c.translate(-287,-17)
  text('お手洗い案内図',627,63,216,31,ink,500);text('Toilets Information',630,105,209,19,ink,500)
  const ja=['このトイレは、視覚・聴覚障がい・車椅子利用者との意見交換や','「こころとからだの性の多様性」にも呼応しながら','様々な国籍や宗教にも配慮して計画されました。','現代におけるあたらしい「かた(typology)」','から建築を考えることで、','個性ある異なるもの同士が','へだたりながらもひとつながりの','群となる風景を期待しています。']
  ja.forEach((s,k)=>text(s,[321,327,321,321,321,321,321,321][k],170+21*k,[288,223,213,196,111,119,149,142][k],11,ink,500))
  const en=['This restroom was designed in consultation with individuals','with visual and auditory impairments, wheelchair users,','and those who identify with diverse gender expressions','and identities. It also considers the needs of people','from various nationalities and religions.','By reimagining architectural typologies','for the contemporary era, we aim','to create a landscape where diverse','and unique elements, while','maintaining their individuality,','coexist as a unified whole.']
  en.forEach((s,k)=>{const x=[880,897,898,917,971,972,997,986,1024,1011,1030][k];text(s,x,168.5+16.6*k,1150-x,/[gpqy]/.test(s)?11:8.8,ink,500)})
  oval(734.5,464.5,277,277,dark)
  const CX=734.5,CY=464.5,spin=(x,y)=>turn===2?[2*CX-x,2*CY-y]:turn?[CX-(y-CY),CY+(x-CX)]:[x,y]
  const wall=d=>line(white,4.6,d),thin=d=>line(white,1.1,d)
  // 壁と便器は間取りごと回し、図記号は立てたまま場所だけを移す。
  c.save();if(turn){c.translate(CX,CY);c.rotate(turn*Math.PI/2);c.translate(-CX,-CY)}
  c.lineCap='butt';c.lineJoin='miter'
  // 半円の小棟。壁は太い線、戸口は細い線。
  wall('M737 307H712V277A46 46 0 0 1 804 277V307H779');thin('M737 307H779')
  wall('M703 331V304H672A46 46 0 0 0 672 396H703V375');thin('M703 331V375')
  wall('M552 367V350H530A43 43 0 0 0 530 436H552V418M487 393H552');thin('M552 367V418')
  wall('M745 373H734A31 31 0 0 0 796 373H775');thin('M745 373H775')
  wall('M880 372H846V457H922V372H905');thin('M880 372H905')
  wall('M703 420V405H682A42 42 0 0 0 682 489H703V474M640 447H703');thin('M703 420V474')
  wall('M722 502H709V490A31 31 0 0 1 771 490V502H759');thin('M722 502H759')
  wall('M842 507H829V500A33 33 0 0 1 895 500V507H880');thin('M842 507H880')
  wall('M610 519H595V511A33 33 0 0 1 661 511V519H648');thin('M610 519H648')
  wall('M587 530V514H565A42 42 0 0 0 565 598H587V584M523 556H587');thin('M587 530V584')
  wall('M777 524V509H799A42 42 0 0 1 799 593H777V578M777 551H841');thin('M777 524V578')
  wall('M905 567V555H913A33.5 33.5 0 0 1 913 622H905V610');thin('M905 567V610')
  wall('M596 608H582V631A42 42 0 0 0 666 631V608H652M624 608V672');thin('M596 608H652')
  wall('M801 617V603H771A39 39 0 0 0 771 681H801V667');thin('M801 617V667')
  // 便器。奥の向き d は、器具が背を付ける側（0=左、1=上、2=右、3=下）。
  const bowl=(x,y,d)=>{c.save();c.translate(x,y);c.rotate(d*Math.PI/2);round(-7,-5,5,10,1.5,white);oval(1.5,0,5.5,4.6,white);line(dark,.8,'M-1.6 -4V4');c.restore()}
  const urinal=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);shape(white,'M-5 -4H1L6 0L1 4H-5Z');c.restore()}
  const mid=[758,277];for(const q of [[758,243],[727,260],[790,260],[722,293],[794,293]])urinal(...q,Math.atan2(mid[1]-q[1],mid[0]-q[0]))
  for(const q of [[654,319],[688,314],[638,350],[654,382],[688,386]])urinal(...q,Math.atan2(350-q[1],678-q[0]))
  for(const q of [[506,380,0],[506,406,0],[777,384,2],[904,443,3],[658,435,0],[658,461,0],[724,489,0],[845,494,0],[645,505,2],[542,544,0],[542,570,0],[821,538,2],[821,564,2],[918,570,1],[611,653,3],[637,653,3],[751,628,0]])bowl(...q)
  c.restore()
  for(const q of [[533,418],[904,389],[685,473],[753,486],[569,582],[794,526],[649,626],[782,663]])tile('ベビーチェア',...spin(...q),20)
  for(const [k,x,y]of [['車椅子',881,389],['介助ベッド',881,413],['オストメイト',904,413],['車椅子',782,639]])tile(k,...spin(x,y),20)
  function wash(x,y,s){round(x-s/2,y-s/2,s,s,s*.07,white);c.save();c.translate(x,y);c.scale(s/30,s/30);line(ink,1.7,'M-9 3Q-10 11 -2 11Q8 11 8 5Q8 1 2 1H-4M-9 3L-3 -1');shape(ink,'M1 -9H11V-5H6V-2H2V-5H1ZM8 -12H11V-9H8Z');c.restore()}
  function aed(x,y,s){round(x-s/2,y-s/2,s,s,s*.07,'#d01f35');text('AED',x-s*.36,y-s*.42,s*.72,s*.23,white,700);c.save();c.translate(x,y+s*.16);c.scale(s/30,s/30);shape(white,'M0 9L-8 0Q-10 -6 -5 -7Q-1 -7 0 -3Q1 -7 5 -7Q10 -6 8 0Z');shape('#d01f35','M1 -4L-3 2H0L-1 6L3 0H0Z');c.restore()}
  wash(...spin(829,413),20);aed(...spin(939,389),20)
  const card=(kind,x,y,col,s=33)=>{round(x-s/2,y-s/2,s,s,2.5,white);figure(kind,x,y-s*.36,s*.72,col)}
  for(const [k,x,y,col]of [['男',788,340,blue],['全',906,340,'#1d1b1e'],['全',591,393,'#1d1b1e'],['全',875,585,'#1d1b1e'],['女',703,578,red]])card(k,...spin(x,y),col)
  const tri=(x,y,col,a)=>{c.save();c.translate(x,y);c.rotate(a);shape(col,'M8.5 0L-7 8.5V-8.5Z');line(white,1.5,'M8.5 0L-7 8.5V-8.5Z');c.restore()}
  tri(...spin(829,340),blue,Math.PI+turn*Math.PI/2);tri(...spin(703,617),red,-Math.PI/2+turn*Math.PI/2)
  // 赤い印。丸はその板のある壁の位置、札は実写の位置（2枚目の丸は、壁の上の板の位置から求めた）。
  const [hx,hy,ox,oy]=turn===2?[789,640,810,622]:turn?[669,676,761,661]:[785,704,785,688]
  oval(ox,oy,3.4,3.4,'#e0261f');line('#e0261f',2,turn?`M${ox} ${oy}L${turn===2?ox+22:ox-6} ${hy+2}`:'M785 688L795 706');round(hx,hy,109,36,5,'#e0261f')
  text('いま、ここにいます',hx+8,hy+6,93,11,white,600);text('You are here',hx+8,hy+21,62,9,white,600)
  // 凡例
  const L=[['車椅子',619],['ベビーチェア',669],['介助ベッド',718],['オストメイト',768]];for(const [k,y]of L)tile(k,335,y,30)
  wash(335,817,30);aed(335,863,30)
  const say=(s,x,y,w,h)=>text(s,x,y,w,h,ink,500)
  say('障害のある人が',370,601,73,11);say('使える設備',370,614,53,11);say('Accessible facility',370,627.5,84,10.5)
  for(const [ja,w,en,v,y]of [['ベビーチェア',62,'Baby chair',50,659],['介助用ベッド',62,'Care bed',42,708],['オストメイト用設備／オストメイト',163,'Facilities for Ostomy or Ostomate',162,757],['手洗い場',40,'Hand-wash station',90,807]]){say(ja,370,y,w,11);say(en,370,y+14,v,/y/.test(en)?10.5:8.5)}
  say('AED',368.5,863,23,8.5)
  card('全',985,668,'#1d1b1e',30);tri(987,717,red,0);card('女',985,767,red,30);tri(987,816,blue,0);card('男',985,866,blue,30)
  for(const [ja,w,en,v,y]of [['男女共用ゾーン',71,"All gender's zone",81,657],['女性ゾーン出入口',83,"Entrance of Women's zone",129,707],['女性ゾーン',51,"Women's zone",71,756],['男性ゾーン出入口',83,"Entrance of Men's zone",113,806],['男性ゾーン',52,"Men's zone",55,855]]){say(ja,1021,y,w,11);say(en,1021,y+14.5,v,/g/.test(en)?10.5:8.5)}
  c.restore()
}

// トイレ7「島の蜃気楼」の案内図。
export const mirageSize=[817,816]
export function mirageMap(p){
  const {c,box,shape,line,oval,text}=p,{figure}=tools(p),bare={...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,col)}}
  const ink='#25262b',wall='#85878c',soft='#a4a7ac',faint='#ced0d0',red='#d02c33',blue='#2f7bd0'
  box(0,0,817,816,'#e7e7df')
  c.save();c.translate(-349,-47)
  const say=(s,x0,x1,y,h,w=600,col=ink)=>text(s,x0,y-h/2,x1-x0,h,col,w)
  say('島の蜃気楼',521,586,72,12,700);say('Mirage in YUMESHIMA',884,1031,73,12,700)
  ;['この建物には3Dプリントによって出力されたポリカーボネートのパネルが用いられています。','周囲の人や風景、光を透過・反射し、常に違った表情がつくりだされます。 会期が終われば、パネ','ルは別の場所で使われる材料となるため粉砕され会場から跡形もなく消え去ります。 会期中だ','け立ち現れる蜃気楼のような建築です。'].forEach((s,k)=>say(s,363,[742,742,742,521][k],89+13*k,9.6))
  ;['The walls of this architecture are made of 3D-printed polycarbonate panels. Their','appearance is constantly changing as the panels reflect and transmit the surround-','ing people, scenery, and light. At the end of the EXPO, these walls will be repurposed','elsewhere and will disappear from this site. The architecture is like a mirage, appear-','ing only for the duration of the EXPO.'].forEach((s,k)=>say(s,766,[1149,1148,1151,1149,937][k],90.5+13*k,9.8))
  c.lineCap='butt';c.lineJoin='round'
  // 波打つ樹脂の壁
  const wave=(q,a=3.6,L=15)=>{let d='';for(let i=1;i<q.length;i++){const [x0,y0]=q[i-1],[x1,y1]=q[i],l=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(l/L)),ux=(x1-x0)/l,uy=(y1-y0)/l
    for(let k=0;k<=n*8;k++){const t=k/(n*8),o=a*Math.sin(t*n*Math.PI*2);d+=(d?'L':'M')+(x0+ux*l*t+uy*o).toFixed(1)+' '+(y0+uy*l*t-ux*o).toFixed(1)}}line(wall,1.8,d)}
  // 便器のうすい浮き出し
  for(const [x,y,a]of [[520,308,-.9],[559,281,-.65],[592,262,-.4],[637,240,-.2],[736,208,.12],[783,213,.35],[829,232,.5],[872,253,.65],[910,285,.75],[837,487,3.1],[874,489,3.1],[908,491,3.1],[944,491,3.1],[448,541,-1.6],[452,602,-1.9],[484,645,-2.2],[518,714,-2.5]]){
    c.save();c.translate(x,y);c.rotate(a);line(faint,1.4,'M-11 -17V4A11 14 0 0 0 11 4V-17Z');c.restore()}
  wave([[612,164],[713,183],[815,196],[902,242],[966,312]]);wave([[652,208],[563,251],[486,318]])
  wave([[677,367],[600,418],[577,472],[578,537]]);wave([[628,606],[730,626],[766,578],[812,512],[808,424]])
  wave([[812,512],[966,522]]);wave([[1040,270],[1087,318],[1086,401],[1085,520]])
  wave([[447,410],[433,482],[420,583],[463,680],[527,760],[571,810]]);wave([[592,752],[684,765],[766,757],[817,732],[868,700]])
  line(soft,1.3,'M612 164L607 212M677 367L808 424M578 537L628 606L730 626M902 360L966 421M432 517L514 524L524 488M574 390L600 418M766 578L792 612M571 810L592 752M815 435L826 434')
  // 仕切りと、端の短い当て
  const slat=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),u=-(y1-y0)/l*5,v=(x1-x0)/l*5;line(wall,2.4,`M${x0} ${y0}L${x1} ${y1}M${x1-u} ${y1-v}L${x1+u} ${y1+v}`)}
  for(const q of [[525,284,574,345],[561,251,604,324],[601,237,632,303],[764,193,747,262],[813,196,784,269],[861,222,816,290],[902,242,844,312],[936,274,872,340],[851,508,855,436],[888,512,892,438],[924,515,928,440],[423,583,503,560],[441,630,520,593],[466,677,537,625],[497,713,554,656]])slat(...q)
  line(wall,6,'M486 318L569 388M652 208L662 282M713 183L711 257M994 302L902 360M966 318V520M966 401H1084M966 520H1030M447 410L467 419M494 432L574 472M533 455L524 488M433 482L524 488M571 686L527 757M609 715L594 752M792 612L815 642M778 660L817 732M842 670L868 700');line(wall,4,'M815 642L778 660')
  for(const [x,y]of [[612,164],[815,196],[902,242],[1040,270],[1086,520],[447,410],[600,418],[574,472],[571,810],[684,765],[766,757],[766,578],[730,626],[628,606],[677,367]])oval(x,y,x===612||x===1040||x===571?4.5:2.6,x===612||x===1040||x===571?4.5:2.6,wall)
  const tri=(x,y,a,col)=>{c.save();c.translate(x,y);c.rotate(a);shape(col,'M6.5 0L-5 6V-6Z');c.restore()}
  for(const [x,y,a]of [[592,185,0],[486,415,0],[1006,277,-2.4],[1055,531,-Math.PI/2],[842,650,-2.4],[596,792,-2.4]])tri(x,y,a,'#66686d')
  for(const [x,y,a]of [[574,411,0],[790,588,-2.4]])tri(x,y,a,'#ffffff')
  const icon=(k,x,y,s)=>picto(bare,k,x-s/2,y-s/2,s)
  figure('女',740,277,55,red);figure('男',618,627,56,blue)
  for(const q of [[871,310,29],[904,334,29],[481,542,29],[498,460,30],[820,702,30],[1030,361,36],[1043,446,36]])icon('ベビーチェア',...q)
  figure('全',470,444,29,ink);figure('全',821,656,29,ink)
  icon('車椅子',995,361,38);icon('オストメイト',1061,361,31);icon('車椅子',1010,446,37);icon('介助ベッド',1011,479,33);icon('オストメイト',1043,478,31)
  for(const [ja,en,x,y,w]of [['入口','ENTRANCE',555,173,44],['出口','EXIT',553,422,18],['出口','EXIT',820,575,18],['入口','ENTRANCE',627,794,44]]){say(ja,x-8,x+8,y,9.5);say(en,x-w/2,x+w/2,y+13,7)}
  oval(999,526,4,4,red);say('現在地',987,1012,537,9,700,red);say('YOU ARE HERE',969,1029,548.5,7,700,red)
  say('案内図',396,443,776,17,600);say('GUIDE MAP',374,466,796.5,13.5,600)
  const row=[['男性トイレ',37,'MEN TOILET',48],['女性トイレ',37,'WOMEN TOILET',63],['バリアフリートイレ',63,'ACCESSIBLE TOILET',78],['オールジェンダートイレ',80,'ALL GENDER TOILET',80],['オストメイト',42,'OSTOMATE FACILITIES',89],['ベビーチェア',45,'BABY CHAIR',49],['ユニバーサルシート',69,'UNIVERSAL SEAT',68]]
  row.forEach(([ja,w,en,v],k)=>{const y=589+38.7*k;say(ja,1006,1006+w,y,8.5);say(en,1006,1006+v,y+12.6,6.7)
    const m=y+7;if(k===0)figure('男',977,m-16,33,blue);else if(k===1)figure('女',977,m-16,33,red);else if(k===3)figure('全',978,m-14,29,ink);else icon(['','','車椅子','','オストメイト','ベビーチェア','介助ベッド'][k],977,m,k===4?30:32)})
  c.restore()
}

// トイレ2「The Garden of Zannen-ishi Stones Toilet Map」。
export const stoneSize=[684,1309]
export function stoneMap(p){
  const {c,box,shape,line,oval,text}=p,{figure}=tools(p),bare={...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,col)}}
  const face='#8b8988',ink='#e1e1df',pale='#c9d3d6',way='#98a5ae',grit='#b9c4c5',red='#9c2630'
  box(0,0,684,1309,face);c.save();c.translate(-568,-82);c.lineCap='butt';c.lineJoin='round'
  const say=(s,x0,x1,y,h,w=600,col=ink)=>text(s,x0,y-h/2,x1-x0,h,col,w)
  say('The Garden of Zannen-ishi Stones',590,1182,146,29,500);say('Toilet Map',590,766,199,33,500)
  // 図記号の明るい版。形は共通の筆の物を、色だけ地に合わせて反転する。
  const icon=(k,x,y,s,col=pale)=>{c.save();const cut={...bare};c.translate(x-s/2,y-s/2);c.scale(s/300,s/300);marks[k](cut,col);c.restore()}
  const marks={
    '車椅子':({line,oval},q)=>{line(q,16,'M84 125A68 68 0 1 0 186 216');oval(115,45,22,22,q);line(q,20,'M115 74L120 167H198L230 246L257 235M121 124H180')},
    'オストメイト':({oval,round,box},q)=>{oval(150,50,38,38,q);shape(q,'M52 130Q52 100 84 100H216Q248 100 248 130V262H52Z');box(176,170,14,54,face);box(156,190,54,14,face)},
    'ベビーチェア':({oval,line},q)=>{oval(88,50,24,24,q);line(q,30,'M88 88V170H112V252');line(q,16,'M98 118L150 134M150 100V252M60 150V252');oval(214,38,26,26,q);line(q,34,'M214 82V172L176 176V250');line(q,16,'M206 104L160 140')},
    'おむつ交換':({oval,line},q)=>{oval(150,42,26,26,q);line(q,18,'M150 78L84 142V262M120 112L190 158');oval(208,160,18,18,q);line(q,20,'M150 196H262M60 214H270')},
    '介助ベッド':({oval,line},q)=>{oval(150,40,28,28,q);line(q,30,'M92 120L150 84L208 120');line(q,22,'M30 170H270');line(q,26,'M96 200V262M150 184V262')},
    '残念石':({line},q)=>{line(q,12,'M20 110L90 50L200 40L280 110L262 220L160 262L60 230Z');for(let i=0;i<8;i++)line(q,9,`M${62+i*26} ${[80,58,50,48,48,60,84,108][i]}V${[226,240,250,256,250,240,228,214][i]}`)}}
  const men=(x,y,h,col=pale)=>{figure('男',x-6,y-h/2,h,col);line(col,1.8,`M${x+h*.42} ${y-h*.4}V${y+h*.15}M${x+h*.42} ${y+h*.12}H${x+h*.24}V${y+h*.34}Q${x+h*.42} ${y+h*.36} ${x+h*.42} ${y+h*.1}`)}
  figure('全',612,262,43,pale);men(609,350,43);figure('女',612,395,43,pale)
  icon('車椅子',832,284,46);icon('オストメイト',833,350,46);icon('介助ベッド',832,416,46);icon('ベビーチェア',1067,284,44);icon('おむつ交換',1067,350,44);icon('残念石',1067,416,42)
  for(const [ja,x0,x1,y]of [['オールジェンダートイレ',640,786,273],['小便器/男性用トイレ',640,782,341],['女性用トイレ',640,727,407],['バリアフリートイレ',861,982,273],['オストメイト用設備/オストメイト',861,1026,341],['介助用ベッド',861,951,407],['ベビーチェア',1095,1180,273],['おむつ交換台',1095,1193,341],['残念石*',1095,1151,407]])say(ja,x0,x1,y,14)
  for(const [en,x0,x1,y,h]of [['All gender toilet',640,724,293.5,10.5],["Men's urinal / Men",640,737,360,9],['Women',640,681,427,8.5],['Accessible Toilet',861,951,293,9],['Facilities for Ostomy or',861,985,361,10.5],['Ostomate',861,913,372,8.5],['Care bed',861,908,427,8.5],['Baby chair',1095,1151,294,10.5],['Diaper changing table',1095,1212,361.5,10.5],['Zannen-ishi Stone*',1095,1198,427,9]])say(en,x0,x1,y,h,500)
  oval(908.5,782,292,292,way)
  const curve=(q,fill)=>{const n=q.length;let d=`M${(q[n-1][0]+q[0][0])/2} ${(q[n-1][1]+q[0][1])/2}`;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];d+=`Q${a[0]} ${a[1]} ${(a[0]+b[0])/2} ${(a[1]+b[1])/2}`}shape(fill,d);line('#dfe3cf',1.8,d);return d}
  const beds=[[[782,556],[790,518],[850,492],[930,488],[975,515],[966,575],[934,635],[922,692],[888,706],[862,690],[800,620]],
    [[655,741],[622,752],[616,830],[650,935],[730,1012],[845,1064],[898,1058],[924,950],[920,906],[880,896],[800,900],[720,800]],
    [[1040,524],[1012,556],[984,660],[968,770],[990,890],[992,950],[962,1020],[972,1050],[1040,1036],[1120,975],[1166,900],[1150,852],[1090,800],[1110,700],[1166,690],[1158,620],[1100,555]]]
  for(const q of beds){const d=curve(q,grit);c.save();c.clip(new Path2D(d));for(let y=490;y<1070;y+=11)for(let x=618;x<1200;x+=11)oval(x,y,1.1,1.1,'#d3dcdc');c.restore()}
  line('#dfe3cf',1.6,'M909 578L925 559L942 571L938 598L918 602ZM1079 592L1088 580L1119 604L1108 619Z')
  // 西棟。s=短い辺、t=長い辺。
  const W=(s,t)=>[812+114*s-145*t,556+91*s+187*t],poly=q=>'M'+q.map(v=>v.map(n=>n.toFixed(1)).join(' ')).join('L')
  const dark='#817f7e',edge='#e6e6dd'
  const wd=poly([W(0,0),W(1,0),W(1,1),W(0,1)])+'Z';shape(dark,wd);line(edge,2.6,wd)
  for(const t of [.30,.475,.65,.825])line(edge,1.5,poly([W(0,t),W(1,t)]));line(edge,1.5,poly([W(.5,.3),W(.5,1)]))
  men(843,630,34)
  for(const [a,b]of [[770,642],[745,676],[719,709],[694,741]]){figure('全',a,b-15,31,pale);icon(a===770||a===745?'おむつ交換':'ベビーチェア',a+26,b+20,25)}
  for(const [a,b]of [[829,689],[804,722],[778,755],[753,788]]){figure('女',a,b-16,32,pale);icon('ベビーチェア',a+26,b+21,24)}
  box(1016,674,112,216,dark);line(edge,2.4,'M1016 674H1128V704M1128 738V816M1128 850V890H1016V674M1016 782H1128')
  icon('車椅子',1070,711,40);icon('車椅子',1070,811,40);for(const [k,x,y]of [['オストメイト',1040,754],['ベビーチェア',1071,754],['おむつ交換',1102,754],['オストメイト',1040,855],['ベビーチェア',1071,855],['介助ベッド',1102,855]])icon(k,x,y,24)
  shape(dark,'M781 834L841 880L826 903L768 858Z')
  for(const [x,y]of [[790,861],[816,881]]){line(pale,1.8,`M${x-9} ${y}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M${x} ${y}V${y-6}`);line(way,1.2,`M${x-2} ${y-16}a11 11 0 0 1 20 12`)}
  line(pale,1.8,'M690 554L668 536L617 602L640 618');for(const [x,y]of [[636,598],[653,577],[669,555]])line(pale,1.8,`M${x-9} ${y}a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M${x} ${y}V${y-6}`)
  for(const q of [[[995,645],[1047,631],[1056,680],[1005,690]],[[1008,878],[1055,880],[1053,933],[998,925]],[[1112,881],[1154,882],[1150,926],[1120,920]],[[716,850],[740,832],[779,861],[771,889],[722,872]],[[814,910],[845,900],[871,915],[866,957],[820,950]]]){
    const d=poly(q)+'Z';shape('#6f6e6d',d);c.save();c.clip(new Path2D(d));for(let x=700;x<1170;x+=6)line('#dfe0cf',2.2,`M${x} 620V965`);c.restore();line('#dfe3cf',1.4,d)}
  line(red,2,'M978 1033H996');shape(red,'M987 1037L994.5 1049H979.5Z');say('現在地',978,1028,1063,15,700,red);say('You Are Here',978,1046,1082,9,600,red)
  line(ink,2.4,'M590 1140H1232')
  say('*',591,598,1175,7);['残念石|お城の築城のために切り出されたが、様々な経過で長い間使われずに残った','石材が『残念石（もしくは「残石」）』と呼ばれています。この施設で活用している残念石','は、約400年前に大坂城再建の石垣として京都府木津川市加茂町大野山から切り出さ','れたものですが、現在では予備の備蓄石として管理されていたと考えられています。'].forEach((s,k)=>say(s,605,[1192,1189,1200,1183][k],1178+22*k,15))
  ;['"Zannen-ishi," meaning "Unfortunate Stones", are the stones that were cut for the construction of castle walls','but for some reason were left unused for a long time. The Zannen-ishi here were cut from Mt. Ono in Kamo,','Kizugawa City, Kyoto Prefecture, about 400 years ago for stone walls in the reconstruction of Osaka Castle but are','thought to have been kept as a reserve stockpile.'].forEach((s,k)=>say(s,[600,605,605,605][k],[1191,1176,1215,866][k],1264+16.4*k,10.5,500))
  c.restore()
}

// トイレ1「GARDEN FOR YUMESHIMA」の案内板。点の字と点の図記号。点字と「現在位置」の透明な印の細かい形は読めないので、印は場所だけを示す。
export const yardSize=[828,1200]
const bits={
  G:'M32 7C28 1 6 -3 1 12V50C5 65 30 63 33 50V33H18',A:'M0 62L17 0L34 62M7 42H28',R:'M0 62V0H20C36 2 36 28 20 31H0M20 31L34 62',D:'M0 0H16C38 4 38 58 16 62H0Z',E:'M27 0H0V62H27M0 31H23',
  N:'M0 62V0L31 62V0',F:'M0 62V0H31M0 31H26',O:'M1 12C6 -4 28 -4 33 12V50C28 66 6 66 1 50Z',Y:'M0 0L17 30V62M34 0L17 30',U:'M0 0V50C4 65 28 65 32 50V0',M:'M0 62V0H36V62M18 0V62',S:'M30 6C22 -3 2 -2 1 14C2 34 30 26 31 47C30 64 6 66 0 54',H:'M0 0V62M31 0V62M0 31H31',I:'M0 0V62'
}
// 線を点の列に直す。c.setLineDash の丸い端で、長さ0の点を等間隔に置く。
function beads(c,d,size,gap,col){c.save();c.strokeStyle=col;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.setLineDash([.01,gap]);c.stroke(new Path2D(d));c.restore()}
const sign={
  女:'M0 8A7 7 0 0 1 14 8L17 20L12 22L14 28H0L2 22L-3 20ZM4 28V37M10 28V37',
  男:'M0 8A7 7 0 0 1 14 8V21L11 23V37M0 8V21L3 23V37M7 26V37',
  車:'M8 2V20H20L25 31L30 30M8 10H18M4 16C-6 24 1 36 11 35C18 34 21 28 20 25',
  オ:'M0 34V14C2 -1 21 -1 23 14V20M7 34V18M16 29H28M22 23V35',
  子:'M0 12V25H9L12 32M0 18H7M17 28L25 4L34 28ZM22 28V36M29 28V36',
  台:'M0 24H32M6 20C9 8 23 8 26 20M4 30H28M10 36L14 30M22 36L18 30',
  小:'M8 0V14L4 34H18L20 26M8 14L20 18V26M27 10V30M27 10H22',
  手:'M8 0V14L4 34M8 14C14 20 18 12 14 6H28V16M16 26H28V34H14'
}
export function yardMap(p){
  const {c,box,line,oval,text}=p,ink='#25272b'
  box(0,0,828,1200,'#aeb0aa')
  c.save();c.translate(-466,-135)
  const word=(s,xs,y)=>[...s].forEach((k,i)=>{c.save();c.translate(xs[i],y+2);c.scale(.93,.93);beads(c,bits[k],6.7,8.9,ink);c.restore()})
  word('GARDENFOR',[676,718,767,814,859,894,973,1008,1051],223);word('YUMESHIMA',[672,720,767,834,872,914,962,990,1050],292)
  const say=(s,x0,x1,y,h,w=500)=>text(s,x0,y-h/2,x1-x0,h,ink,w)
  say('Toilet Guide',802,953,404,23)
  // 図記号。人の頭は1つの大きな点。
  const mark=(k,x,y,s=1,gap=4.3,dot=2.7)=>{c.save();c.translate(x,y);c.scale(s,s);beads(c,sign[k],dot,gap,ink);if('女男オ'.includes(k))oval(k==='オ'?11.5:7,-3.5,2.6,2.6,ink);if('車子台小手'.includes(k))oval(k==='子'?25:k==='台'?16:8,k==='子'?-1:k==='台'?5:-4,2.6,2.6,ink);c.restore()}
  mark('女',624,447);mark('男',645,447);mark('車',624,498);mark('子',622,549);mark('女',820,447);mark('オ',816,498);mark('台',811,549);mark('小',980,447);mark('手',980,498)
  const mesh=(d,x0,y0,x1,y1)=>{c.save();c.clip(new Path2D(d));c.fillStyle=ink;c.beginPath();for(let j=0,y=y0;y<=y1;y+=3.35,j++)for(let x=x0+(j%2)*3.35;x<=x1;x+=6.7){c.moveTo(x+1.25,y);c.arc(x,y,1.25,0,7)}c.fill();c.restore()}
  mesh('M980 551H1010V582H980Z',980,551,1010,582)
  for(const [ja,a,en,b,x,y]of [['オールジェンダートイレ',793,'All Gender Toilet',759,672,455],['バリアフリートイレ',780,'Accessible Toilet',760,672,506],['ベビーチェア',745,'Baby Chair',729,672,557],['女性トイレ',920,'Women',899,860,455],['オストメイト',929,'Ostomate',911,860,506],['ユニバーサルシート',960,'Universal Seat',934,860,557],['小便器／男性トイレ',1142,'Urinal / Men',1092,1029,455],['手すり付き小便器／男性トイレ',1175,'Urinal With Handrails / Men',1168,1029,506],['庭',1041,'Garden',1068,1029,557]]){say(ja,x,a,y,11.5);say(en,x,b,y+19,9.5)}
  // 間取り
  const wall=d=>line(ink,2,d),thin=d=>line('#4b4e52',1,d)
  c.lineCap='butt';c.lineJoin='miter'
  wall('M638 709L727 769L617 930L529 872ZM583 793L671 850')
  wall('M681 739L845 642L870 690L727 768M740 706L768 746M791 675L816 718')
  wall('M887 645L1008 732L977 773L865 690ZM937 682L909 722M990 719L960 760')
  wall('M983 662L1162 671L1143 718L1130 728L981 721ZM1040 664L1038 725M1096 667L1095 727')
  wall('M1139 719L1178 749L1188 868L1133 874L1123 756ZM1126 787L1181 782M1129 829L1184 823')
  thin('M692 732A30 30 0 0 1 733 707M692 732L692 700A34 34 0 0 1 733 707M740 703L733 672A36 36 0 0 1 777 681M791 674L781 645A36 36 0 0 1 821 656M727 766A33 33 0 0 1 755 728A32 32 0 0 1 768 746M771 743A33 33 0 0 1 798 706A34 34 0 0 1 814 718M816 716A32 32 0 0 1 842 684A38 38 0 0 1 868 690')
  thin('M887 645A34 34 0 0 1 935 647L924 672M940 684A36 36 0 0 1 984 688L978 711M880 703A34 34 0 0 1 891 672A40 40 0 0 1 909 722M930 737A34 34 0 0 1 938 704A42 42 0 0 1 960 760')
  thin('M1003 663A27 27 0 0 1 1030 636V664M1064 665A27 27 0 0 1 1091 638V667M1010 723A28 28 0 0 1 1038 696M1066 725A28 28 0 0 1 1095 698M1096 695A32 32 0 0 1 1128 728M1163 678A32 32 0 0 1 1177 717L1150 708')
  for(const [x,y,q,z]of [[1124,783,1178,777],[1127,816,1182,808],[1130,858,1186,849]])thin(`M${x} ${y}H${x-23}A24 24 0 0 1 ${x} ${y-25}M${q} ${z}H${q+25}A25 25 0 0 0 ${q} ${z-25}`)
  // 便器と、立つ所の三角
  for(const [x,y,a]of [[668,819,1],[641,859,1],[747,729,1.1],[795,703,1.1],[847,671,1.1],[914,697,2.2],[964,742,2.2],[994,700,1.55],[1050,701,1.55],[1120,679,0],[1132,743,.9]]){c.save();c.translate(x,y);c.rotate(a);thin('M-6 -8H6V-4H-6ZM-5 -4V3A5 6 0 0 0 5 3V-4');c.restore()}
  for(const [x,y]of [[1156,818],[1160,863]])thin(`M${x-5} ${y+3}L${x} ${y-4}L${x+5} ${y+3}Z`)
  const small=(k,x,y,s=.56)=>mark(k,x,y,s,3.4,1.9)
  for(const [x,y]of [[624,760],[570,841]]){small('女',x,y);small('男',x+12,y);small('車',x+26,y,.5);small('オ',x+48,y,.5);small('台',x+7,y+26,.5);small('子',x+34,y+26,.55)}
  for(const [x,y]of [[702,729],[772,692],[822,663],[898,672],[946,706],[1002,671],[1064,671],[1124,684]])small('女',x,y)
  for(const [x,y]of [[1014,671],[1076,671],[1136,684]])small('男',x,y)
  small('子',716,722,.55);small('子',1072,674,.5);small('手',1142,752,.55);small('小',1146,790,.55);small('小',1149,834,.55)
  // 庭
  const yard='M667 972L722 937L734 885L799 861L880 774L975 866L1005 825L1049 852L1020 894L1061 906L1070 950L1127 919L1045 1004L1101 1028L1100 1067L1021 1065L1030 1083L953 1061L961 1118L818 1050L812 1089L768 1022L689 1015L698 977Z'
  mesh(yard,660,770,1130,1120);line(ink,2,yard);line(ink,2,'M581 962L698 977')
  for(const [x,y,a,n]of [[869,790,-.82,2],[961,853,.78,1],[1037,867,-1,1],[727,908,.1,1],[700,950,-.55,1]]){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*18;box(o-9,-9,18,18,'#b9bbb6');line('#4b4e52',1,`M${o-9} -9H${o+9}V9H${o-9}Z`);line('#4b4e52',.9,`M${o-3} -4H${o+3}V4H${o-3}Z`)}c.restore()}
  oval(1160,881,10,6,'#93a4ab')
  say('現在位置',1148,1190,896,10);say('You are here',1149,1206,908,8.5)
  ;[['This restroom has an entrance and an exit. As you',832,506],['pass through the exit, a courtyard unfolds before',827,521],['you. During EXPO 2025 Osaka, Kansai, this',803,535],['garden will be inaccessible to visitors. Serving as',828,550],['a place to sense landscapes that might still exist',825,564],['here, it evokes the ecosystem that once thrived on',836,579],['Yumeshima before it was cleared for the Expo',815,593],['and IR development.',695,608]].forEach(([s,x,y])=>say(s,600,x,y+644,9.5))
  ;[['このトイレには入口と出口があります。そして、出口',1097,507],['をくぐると中庭が広がっています。また、庭には、',1080,523],['EXPO 2025 大阪・関西万博の開催期間中、人が立ち',1097,540],['入ることができません。いま、ここにあったかも',1077,557],['しれない景色を感じる場として、万博とIRの開発に',1089,573],['よって更地となる前の夢洲に息づいていた生態系が残',1097,590],['されています。',922,607]].forEach(([s,x,y])=>say(s,860,x,y+644,10))
  c.save();c.font='400 29px "Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;[...'夢洲の庭'].forEach((s,i)=>c.fillText(s,1144,1158+29*i));c.restore()
  for(const [x,y]of [[517,738],[1241,737]]){oval(x,y,10.5,10.5,'#7d8184');oval(x-1,y-1.5,8.5,8,'#d4d7d8');line('#5c6063',2,`M${x-4} ${y-4}L${x+4} ${y+4}M${x+4} ${y-4}L${x-4} ${y+4}`)}
  c.restore()
}

// トイレ6の黒い案内板。写真は下端が切れているので、版の縦は A判の比（1:√2）と見た推定。点字は並びを読めないので描かない。
export const stepsSize=[944,2124]
export function stepsMap(p){
  const {c,box,shape,line,oval,text}=p,{figure}=tools(p),white='#eef0f0',bg='#39404a',green='#74b642'
  box(0,0,944,2124,bg)
  c.save();c.translate(-424,-111)
  const say=(s,x0,x1,y,h,w=600,col=white)=>text(s,x0,y-h/2,x1-x0,h,col,w)
  // 図記号の色を、黒い地に白の形へ入れ替える。
  const flip=v=>v===bg||v===white||v===green?v:v==='#29282b'?white:bg
  const pale={...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,flip(col))},shape:(col,d)=>p.shape(flip(col),d),line:(col,w,d)=>p.line(flip(col),w,d),oval:(x,y,a,b,col)=>p.oval(x,y,a,b,flip(col)),box:(x,y,w,h,col)=>p.box(x,y,w,h,flip(col))}
  const icon=(k,x,y,s)=>picto(pale,k,x-s/2,y-s/2,s)
  say('オールジェンダートイレ',488,1238,199,70,500);say('All Gender Toilet',488,856,288,38,500)
  c.lineCap='butt';c.lineJoin='miter'
  const wall=d=>line(white,3,d),thin=d=>line(white,1.6,d)
  // 池と、男性用の緑の通路
  const mesh=(d,x0,y0,x1,y1)=>{c.save();c.clip(new Path2D(d));c.fillStyle='#b9bdc0';c.beginPath();for(let y=y0;y<y1;y+=4.4)for(let x=x0;x<x1;x+=4.4){c.moveTo(x+1.35,y);c.arc(x,y,1.35,0,7)}c.fill();c.restore()}
  mesh('M552 430H728V487H545V655L485 755H471V558Z',470,430,730,757);mesh('M596 683H728V753H549Z',547,683,730,755)
  wall('M471 558L552 428H1319L1241 757');wall('M728 428V555H595M728 488H546V655L486 755H471');wall('M728 755H547L595 681H728M595 616H728V755');line(white,1.4,'M471 558V755')
  shape(green,'M731 431H1315L1290 539H1259L1267 487H790V538H731Z')
  thin('M774 462V484H1266L1274 462');wall('M790 489H1267')
  for(const y of [490,618])for(let k=0;k<7;k++)thin(`M${606+11.3*k} ${y}V${y+62}`)
  for(const y of [519,644]){box(686,y-8,31,18,bg);say('屋上',688,714,y,12);say('Rooftop',690,712,y+12,5,500)}
  for(const y of [457,715]){box(641,y-9,20,20,bg);say('池',645,657,y,12);say('Pond',645,657,y+11,5,500)}
  // 小便器20、個室、下の個室列
  for(let k=0;k<20;k++){const x=789+24.33*k;c.save();c.translate(x,476);shape(bg,'M-6.5 5.5V0Q-5 -5 0 -7Q5 -5 6.5 0V5.5Z');line('#cfe0c4',1,'M-6.5 5.5V0Q-5 -5 0 -7Q5 -5 6.5 0V5.5Z');c.restore()}
  const pan=(x,y,s=1)=>{box(x-5.5,y-(s>0?10:-6),11,4,white);oval(x,y+s,5.6,7.6,white)}
  for(let k=0;k<17;k++){const x=802+28.35*k;wall(`M${x} 489V539M${x-7} 539H${x+7}`);if(k)pan(x-14.2,503)}
  for(const x of [1215,1246]){icon('ベビーチェア',x,524,17)}
  for(let k=0;k<16;k++){const x=774+28.27*k;wall(`M${x} 634V685M${x-7} 635H${x+7}`);pan(x-13,669,-1)}
  wall('M728 635H752M728 685H1201M1198 634V757')
  for(const x of [797,866,935,1003,1051,1100,1148])wall(`M${x} 685V755`)
  wall('M728 755H760M787 755H828M856 755H897M925 755H965M993 755H1022M1044 755H1069M1093 755H1117M1141 755H1166M1192 755H1201')
  const hatch=(x0,y0,x1,y1,g)=>{c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();let d='';for(let x=x0-(y1-y0);x<x1;x+=g)d+=`M${x} ${y1}L${x+(y1-y0)} ${y0}`;line(white,1.1,d);c.restore();line(white,1.6,`M${x0} ${y0}H${x1}V${y1}H${x0}Z`)}
  hatch(802,580,1230,593,7);hatch(790,490,801,537,5);hatch(1148,687,1197,696,5)
  for(const [x,y]of [[872,580],[929,580],[1013,580],[1099,580],[1156,580],[817,593],[901,593],[985,593],[1042,593],[1213,593]])oval(x,y,7.5,4.6,white)
  for(const y of [501,524])oval(791,y,5,6.5,bg),line(white,1.4,`M791 ${y-6}A5 6.5 0 0 0 791 ${y+6}A5 6.5 0 0 0 791 ${y-6}`)
  say('洗面器',749,778,497,10,600,'#2c3a24');say('Sink',757,769,508,5,500,'#2c3a24')
  for(const [x,y]of [[1041,562],[929,603]]){say('洗面器',x,x+33,y,11);say('Sink',x+10,x+22,y+11,5,500)}
  figure('男',1013,442,18,'#26301f');for(const y of [550,607])figure('両',1013,y,17,white)
  // バリアフリー、女性用、男性用などの部屋。写真で形まで見分けられる図記号だけを置く。
  for(const [x,k]of [[763,'車椅子'],[830,'車椅子'],[899,'車椅子'],[968,'車椅子'],[784,'おむつ交換'],[852,'おむつ交換'],[881,'おむつ交換'],[948,'おむつ交換'],[785,'介助ベッド'],[853,'介助ベッド'],[879,'介助ベッド'],[946,'介助ベッド'],[740,'オストメイト'],[808,'オストメイト'],[922,'オストメイト'],[991,'オストメイト']])icon(k,x,k==='介助ベッド'?711:735,17)
  icon('ベビーチェア',1039,711,17)
  for(const [x,y]of [[743,699],[811,699],[919,699],[988,699]]){const s=x<900?1:-1;oval(x-2*s,y,7,5,white);box(s>0?x+4:x-8,y-5,4,10,white)}
  for(const x of [1019,1067,1116])pan(x,699);pan(1174,710)
  for(const [x,k]of [[1019,'女'],[1067,'女'],[1116,'女']])figure(k,x,726,17,white)
  for(const x of [1042,1091,1139,1189]){thin(`M${x-7} 730H${x+7}V743H${x-7}Z`);oval(x+3,736.5,4,5,white);oval(x+3,736.5,2.4,3.4,bg)}
  // 杖をつく人（視覚障害者優先）
  const cane=(x,y,h)=>{c.save();c.translate(x,y);c.scale(h/40,h/40);oval(0,-17,3.6,3.6,white);c.lineCap='round';line(white,5.5,'M0 -10V2');line(white,3.4,'M0 2L6 20M0 2L-5 20M0 -9L-7 0');line(white,1.6,'M-7 0L-12 20');c.restore()}
  cane(1167,736,20)
  const arrow=(x,y,a,l,col=white)=>{c.save();c.translate(x,y);c.rotate(a);c.lineCap='butt';line(col,1.8,`M0 0H${-l}M-8 -7.5L0 0L-8 7.5`);c.restore()}
  arrow(703,585,Math.PI,19);arrow(1213,560,Math.PI,19);arrow(1196,617,Math.PI,19);arrow(1171,835,Math.PI,18);arrow(1227,700,-Math.PI/2,18);arrow(1277,516,-Math.PI/2,18,'#33402a');arrow(751,531,Math.PI/2,18,'#33402a')
  // 出入口、現在地、休憩所4への道
  shape(white,'M508 754H520L514 762Z');shape(white,'M1209 764H1221L1215 756Z')
  say('出口',501,526,775,13);say('Exit',508,519,787,5.5,500);say('入口',1203,1227,777,13);say('Entrance',1203,1227,789,5.5,500)
  c.save();c.strokeStyle='#a5d65a';c.lineWidth=4;c.lineCap='round';c.setLineDash([.01,8.4]);c.stroke(new Path2D('M1170 762V799H1246M1246 782V837H1196'));c.restore()
  oval(1246,770,8.5,8.5,'#7fc05a');box(1257,756,74,38,green);say('現在地',1263,1326,770,18);say('You Are Here',1263,1325,787,9,500)
  say('男女別トイレ',1093,1165,835,13);say('(休憩所4)',1108,1150,850,11);say('Gendered toilet',1108,1150,861,6,500);say('in Rest Area 4',1111,1148,868,6,500)
  // 凡例
  for(const [ja,x0,x1,y,en,e]of [['洋風便器',541,609,960,'Sitting style toilet',623],['男性用小便器',541,643,1003,"Men's urinal",597],['男性用トイレ',704,798,960,'Men',724],['女性用トイレ',704,798,1003,'Women',740],['オールジェンダートイレ',704,872,1046,'All gender toilet',776],
    ['バリアフリートイレ',939,1075,960,'Accessible Toilet',1014],['視覚障害者優先トイレ',939,1100,1003,'Visually impaired person priority toilet',1113],['オストメイト用設備',939,1075,1046,'Facilities for Ostomy',1032],
    ['介助用ベッド',1183,1277,960,'Care bed',1227],['ベビーチェア',1183,1277,1003,'Baby chair',1231],['おむつ交換台',1183,1284,1046,'Diaper changing table',1284]]){say(ja,x0,x1,y,15,500);say(en,x0,e,y+15,9.5,500)}
  oval(518,967,14,9.5,white);shape(white,'M527 967L537 957V977Z');line(white,1.8,'M508 1020V1007L520 998L532 1007V1020Z')
  figure('男',684,953,26,white);figure('女',684,996,26,white);figure('両',684,1041,25,white)
  icon('車椅子',920,966,30);cane(920,1010,27);icon('オストメイト',920,1053,28);icon('介助ベッド',1163,966,29);icon('ベビーチェア',1163,1010,28);icon('おむつ交換',1163,1053,28)
  say('この施設はオールジェンダートイレです。上記の案内に従って、最寄',492,1182,1202,24,500);say('りの休憩所4にある男女別トイレもご利用いただけます。',492,1085,1234,24,500)
  say('This is an all gender toilet. You can find a gendered toilet in the Rest Area 4',492,1162,1281,19,500);say('following the directions of the above plan.',492,867,1304,19,500)
  c.restore()
}
