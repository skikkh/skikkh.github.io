// タマー内の文字と床の刷り。会期中の来場者写真で読めた文言だけを組む。読めない解説は行の濃淡に留める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
// 2048×1024 の座標。携帯では同じ割付のまま半分の解像度で描く。
export const regions={
  caption:[0,0,512,512],hop:[0,520,1240,300],led:[520,0,256,256],
  final:[784,0,384,84],interstice:[784,88,384,84],liminal:[784,176,384,84],
  bubbles:[1176,0,328,250],planet:[1512,0,250,330],order:[1770,0,250,330],
  lines:[520,264,250,250],kana:[0,828,1024,128],lanes:[784,268,384,240],steps:[1250,340,384,300],monitor:[1660,340,340,320],
  maybe:[1260,690,160,110],photo:[1440,680,190,280],spot:[1650,680,220,260]
}
// 5×7の字形。LEDの画素を一粒ずつ置く。
const glyph={
  P:['1111','1001','1001','1111','1000','1000','1000'],U:['1001','1001','1001','1001','1001','1001','1111'],
  S:['1111','1001','1000','1111','0001','1001','1111'],H:['1001','1001','1001','1111','1001','1001','1001'],
  T:['11111','00100','00100','00100','00100','00100','00100'],A:['1111','1001','1001','1111','1001','1001','1001'],
  R:['1111','1001','1001','1110','1010','1001','1001'],B:['1110','1001','1001','1110','1001','1001','1110'],
  O:['1111','1001','1001','1001','1001','1001','1111'],N:['1001','1101','1101','1011','1011','1001','1001']
}
export function printW10(mobile){
  const canvas=document.createElement('canvas'),k=mobile?.5:1
  canvas.width=2048*k;canvas.height=1024*k
  const c=pen(canvas.getContext('2d'),letters)
  c.scale(k,k)
  let seed=1671
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  const sans='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
  function text(t,x,y,size,ink='#ece9ee',weight=400,width,align='left',face=sans){
    c.font=weight+' '+size+'px '+face;c.fillStyle=ink;c.textAlign=align;c.fillText(t,x,y,width)
  }
  const stroke=(v,w,ink)=>{c.beginPath();for(const p of v)c.lineTo(...p);c.lineWidth=w;c.strokeStyle=ink;c.lineCap=c.lineJoin='round';c.stroke()}
  // 「プッシュ・スタート・ボタン」の解説板。日本語、英語、中国語の順と二段組は実物に合わせる。
  rect(...regions.caption,'#2b2b31')
  text('MASARU OZAKI',34,62,17)
  text('プッシュ・スタート・ボタン',34,102,26,'#f3f0f4',700,310)
  text('PUSH START BUTTON',38,128,18,'#f3f0f4',700,206);text('2025',40,152,15)
  ;['――始まりは、どこにあるのか？――','「PUSH START BUTTON」の文字が、','ちらつき、揺らぎながら現れ続ける。','けれど、ボタンはガラスの向こうに封じられている。','押すことも、始めることもできないまま、','スクリーンは静かに、命令のような表示を繰り返す。','この作品は、「開始」という行為の足元に広がる','制度、期待、そして不在の気配を、','鑑賞者の前にそっと立ち上げます。'].forEach((s,i)=>text(s,38,190+i*18.6,13.4,'#eeebf0',400,340))
  rect(34,358,444,1,'#8d8b95');rect(262,358,1,128,'#8d8b95')
  text('PUSH START BUTTON',36,380,13,'#f3f0f4',700,160);text('2025',37,393,9.5)
  ;['—Where does a beginning truly begin?—','The words “PUSH START BUTTON”','flicker softly, subtly swaying on the screen.','But the button itself is sealed behind glass.','You cannot press it. You cannot begin.','Still, the screen quietly repeats its message,','like a command with no access.','This work gently brings into view the structures,','expectations, and absences that underlie','the very act of beginning.'].forEach((s,i)=>text(s,38,405+i*9.5,8.2,'#e5e2e8',400,216))
  text('按下启动按钮',272,380,13,'#f3f0f4',700);text('2025',272,393,9.5)
  ;['――起点，究竟在哪里？――','“PUSH START BUTTON”的字样','在屏幕上微微闪烁，轻轻摇曳。','但是，按钮本身却被封在玻璃之后。','无法按下，也无法开始。'].forEach((s,i)=>text(s,272,406+i*10.4,8.4,'#e5e2e8',400,200))
  // LED。点の間隔は写真の約100粒×100粒。
  rect(...regions.led,'#050607')
  for(let y=0;y<62;y++)for(let x=0;x<62;x++)rect(522+x*4.1,3+y*4.1,1.1,1.1,'#2d3238')
  ;['PUSH','START','BUTTON'].forEach((word,row)=>{
    const size=word.length>5?2.9:3.05,widths=[...word].map(s=>glyph[s][0].length+1),W=(widths.reduce((a,b)=>a+b)-1)*size*2.05
    let x=520+(256-W)/2
    ;[...word].forEach((s,i)=>{
      glyph[s].forEach((line,j)=>[...line].forEach((v,m)=>{if(v==='1')for(let a=0;a<2;a++)for(let b=0;b<2;b++)rect(x+(m*2+a)*size*1.02,58+row*38+(j*2+b)*2.12,size*.9,1.85,'#fbfdff')}))
      x+=widths[i]*size*2.05
    })
  })
  // 筐体上部の題名。1台目は「Final」と大字の一部だけが読めるため、判読できた範囲に限る。
  const head=(id,ink,band)=>{const [x,y,w,h]=regions[id];rect(x,y,w,h,ink);if(band)rect(x,y+h*.72,w,h*.28,band)}
  head('final','#8fb0de');stroke([[802,50],[880,40],[1010,66],[1170,80]],34,'#e9f1fb');text('Final',930,36,29,'#f8fbff',600,90,'center','Georgia,serif')
  for(let i=0;i<7;i++)rect(842+i*37+rnd()*8,45+rnd()*6,17+rnd()*13,28,'rgba(45,70,108,.72)')
  head('interstice','#22242b','#f1b91e');c.save();c.transform(1,0,-.1,1,14,0)
  text('INTERSTICE',979,139,45,'#d8d9d6',800,292,'center','"Arial Narrow",Arial,sans-serif');c.restore()
  stroke([[862,84],[862,132],[848,147],[788,150]],15,'#f1b91e')
  head('liminal','#aeb8d4');text('LIMINAL',976,240,54,'#f7f8ff',800,330,'center','Arial,sans-serif')
  // 三台目の台の吹き出し。読める四つだけ。
  rect(...regions.bubbles,'#7c4d2f')
  for(const [x,y,a,b,lines] of [[1230,52,48,36,['IS THERE REALLY','A GHOST?']],[1368,48,57,41,['ARE YOU','REALLY HERE?']],[1398,136,72,47,['ARE YOU INSIDE','OR','OUTSIDE?']],[1284,176,60,55,['FLOATING','IN','REALITY']]]){
    c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle='#eceae6';c.fill();c.lineWidth=2;c.strokeStyle='#28231f';c.stroke()
    lines.forEach((s,i)=>text(s,x,y+4+(i-(lines.length-1)/2)*15,12.5,'#28231f',700,a*1.75,'center','Arial,sans-serif'))
  }
  // 画面。星空・黄色い地表・一本の柱は来場者写真の一場面、残りは色面だけの静止表現。
  rect(...regions.planet,'#55565c')
  for(let i=0;i<70;i++)rect(1514+rnd()*246,4+rnd()*230,1+rnd()*1.7,1+rnd()*1.7,'#f2f3f5')
  for(let i=0;i<62;i++){const a=(i-31)/31,top=250+a*a*42;for(let y=top;y<330;y+=5)rect(1512+i*4.05,y,4.4,5.4,['#e8b713','#f3cd25','#d79a10','#b9750f'][rnd()*rnd()*4|0])}
  stroke([[1606,58],[1652,276]],8,'#e4ecf5');stroke([[1602,58],[1648,276]],2,'#5a9dde')
  rect(...regions.order,'#6e6a66');rect(1794,34,204,268,'#eceaec')
  text('1UP',1804,24,13,'#cfe0ff',700);text('HIGH SCORE',1872,24,13,'#cfe0ff',700)
  text('SORRY',1896,86,30,'#17171a',900,110,'center','Arial Black,Arial,sans-serif');text('OUT OF ORDER',1896,114,27,'#17171a',900,186,'center','Arial Black,Arial,sans-serif')
  c.save();c.translate(1798,34);c.rotate(-.35);rect(-20,-8,44,17,'#e9dfc3');c.restore();c.save();c.translate(1996,38);c.rotate(.5);rect(-22,-8,44,17,'#e9dfc3');c.restore()
  rect(...regions.lanes,'#101a30')
  for(let i=0;i<26;i++)rect(784+i*14.8,268+rnd()*150,11,30+rnd()*80,['#24518f','#1c3568','#3f7cc0','#6f3aa0'][rnd()*4|0])
  // 三台目の左の側板の吹き出しと、横たわるネギの脇の札。英文の一部と写真の中身は読めず、空けた。
  rect(...regions.maybe,'#eceae6');['MAYBE','THE BUTTON','WAS YOU'].forEach((s,i)=>text(s,1340,722+i*30,23,'#28231f',700,150,'center','Arial,sans-serif'))
  rect(...regions.photo,'#39463f');c.fillStyle='#e6dcec';c.fillRect(1498,712,74,46);c.fillRect(1520,698,30,16);c.beginPath();c.arc(1535,735,17,0,7);c.lineWidth=5;c.strokeStyle='#39463f';c.stroke()
  text('フォトスポット',1535,790,23,'#e6dcec',700,170,'center');text('Photo Spot',1535,816,20,'#e6dcec',500,170,'center');text('拍照打卡点',1535,842,20,'#e6dcec',500,170,'center');text('ネギに座って撮影可',1535,884,18,'#e6dcec',500,172,'center')
  rect(...regions.spot,'#211d1c');text('Photo spot',1760,722,34,'#f6f4f2',700,200,'center','Arial,sans-serif');c.fillStyle='#f6f4f2';c.beginPath();c.roundRect(1706,742,108,186,14);c.fill();rect(1716,766,88,130,'#3a3c40');c.beginPath();c.arc(1760,912,8,0,7);c.fillStyle='#211d1c';c.fill()
  // 段状ケースのLED。青緑の帯と赤の二状態のうち、来場者映像で見える赤を静止で残す。
  rect(...regions.steps,'#e2241a')
  for(let y=0;y<300;y+=5)rect(1250,340+y,384,1.4,'rgba(120,8,6,.28)')
  // 南端の発光面。暗い粒の地に、写真で読めた二文字と短い印だけ。残りの表示は未確認のため作らない。
  rect(...regions.monitor,'#07090d')
  for(let y=0;y<53;y++)for(let x=0;x<56;x++)rect(1662+x*6.05,342+y*6.05,1.5,1.5,'#1b2027')
  const pixel=(rows,x,y,size,ink)=>rows.forEach((line,j)=>[...line].forEach((v,i)=>{if(v==='1')rect(x+i*size,y+j*size,size*.86,size*.86,ink)}))
  pixel(['11111','10000','10000','10000','11111'],1688,418,9.4,'#d9f6ff');pixel(['11111','10001','10001','10001','11111'],1752,418,9.4,'#d9f6ff');pixel(['101','010'],1700,494,9.4,'#7fd6ff')
  // 解説板の未読部分は、題字と三か国語の行の配置だけを残す。
  rect(...regions.lines,'#e3e2dc')
  const row=(x,y,w,h,a)=>{/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */for(let i=0;i<w;i+=h*.86)void[x+i,y,h*.62*(.55+rnd()*.45),h,'rgba(40,42,45,'+a+')']}
  row(540,292,96,7,.62);for(let i=0;i<9;i++)row(540,322+i*10,150-(i%4)*17,4.4,.44)
  for(let i=0;i<8;i++){row(540,428+i*7,88-(i%3)*12,2.8,.4);row(652,428+i*7,86-(i%4)*13,2.8,.4)}
  // 「ドリップドロップ」で落ちた仮名。
  ;[...'ぽよしほへんじこ'].forEach((s,i)=>text(s,64+i*128,926,104,'#fff',600,118,'center'))
  // 石けり。左端が10、右端が1。1から10へ向かって読む向き。
  const [hx,hy]=regions.hop,m=1240/4.6,chalk='#fff',cell=[]
  const at=(s,e)=>[hx+12+s*m,hy+150+e*m]
  const box=(s0,s1,e0,e1)=>{const v=[at(s0,e0),at(s1,e0),at(s1,e1),at(s0,e1)];v.push(v[0]);stroke(v.map(([x,y])=>[x+rnd()*3-1.5,y+rnd()*3-1.5]),10.5,chalk)}
  const steps=[0,.50,1.0,1.46,1.94,2.44,3.0,3.6,4.38]
  const rows=[['10'],['X','9'],['8'],['7','6'],['5'],['4','3'],['2'],['1']]
  rows.forEach((v,i)=>{
    const [a,b]=[steps[i],steps[i+1]]
    v.forEach((s,j)=>{
      const e0=v.length>1?(j?0:-.47):-.25,e1=v.length>1?(j?.47:0):.25
      box(a,b,e0,e1)
      cell.push([s,(a+b)/2,(e0+e1)/2])
    })
  })
  for(const [s,a,e] of cell){
    const [x,y]=at(a,e)
    c.save();c.translate(x,y);c.rotate(-Math.PI/2)
    text(s,0,30,86,chalk,500,104,'center','"Comic Sans MS","Marker Felt","Hiragino Maru Gothic ProN",sans-serif')
    c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=mobile?4:8
  return map
}
