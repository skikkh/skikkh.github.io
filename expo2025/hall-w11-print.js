// W11 催事の印刷面と画面。写真で読めた文言だけを組み、読めない行は位置と濃淡だけを残す。
// 写真・人物・キャラクターの絵は複製しない。題字の「未来」に続く小さい2字は未判読。
import {SHEET} from './hall-w11-kit.js'
export const cells={
  title:[0,0,1024,520],zone:[1024,0,1024,406],film:[1024,414,1024,415],
  roomA:[0,530,500,450],roomB:[508,530,485,450],work:[1024,838,480,640],care:[1512,838,500,413],
  info:[0,990,364,416],boardA:[372,990,280,440],boardB:[660,990,280,440],
  blueA:[0,1416,240,360],blueB:[248,1440,240,360],notice:[496,1440,240,139],plate:[744,1440,96,128],brick:[1024,1490,400,400]
}
const sans='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
export function printSheet(scale=1){
  const c=document.createElement('canvas')
  c.width=c.height=SHEET*scale
  const g=c.getContext('2d')
  g.scale(scale,scale)
  g.fillStyle='#8a8d8e';g.fillRect(0,0,SHEET,SHEET)
  const page=(name,draw)=>{
    const [x,y,w,h]=cells[name]
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()
  }
  const fill=(ink,x,y,w,h)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)}
  const text=(s,x,y,size,ink,weight=600,width,align='left')=>{
    g.font=weight+' '+size+'px '+sans;g.fillStyle=ink;g.textAlign=align;g.textBaseline='alphabetic'
    if(width)g.fillText(s,x,y,width);else g.fillText(s,x,y)
  }
  // 未判読の行。字の幅ほどの濃淡を並べ、文としては読ませない。
  const lines=(x,y,w,rows,size,ink,gap=1.75)=>{
    g.fillStyle=ink
    for(let r=0;r<rows;r++){
      const end=r===rows-1&&rows>1?w*.62:w
      for(let q=0,i=0;q<end-size;q+=size*1.12,i++)g.fillRect(x+q,y+r*size*gap+(i*7+r*3)%3*size*.08,size*(.62+.26*((i*5+r)%4)/3),size*.72)
    }
  }
  const line=(ink,w,...p)=>{g.strokeStyle=ink;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  const frame=(ink,w,x,y,W,H,r=0)=>{g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.roundRect(x,y,W,H,r);g.stroke()}
  const round=(ink,x,y,W,H,r)=>{g.fillStyle=ink;g.beginPath();g.roundRect(x,y,W,H,r);g.fill()}
  // 細い線の題字。小さい2字は形を決めず、点の並びで置く。
  const logo=(x,y,s,ink,row=1)=>{
    text('未来',x,y,s,ink,300)
    for(const [a,b] of [[2.08,-.74],[2.16,-.66],[2.08,-.32],[2.18,-.22],[2.10,-.12]])fill(ink,x+a*s,y+b*s,s*.09,s*.035)
    if(row===1){text('ロボット',x+2.32*s,y,s,ink,300);text('WEEK',x+1.7*s,y+1.25*s,s*1.02,ink,300)}
    else{text('ロボット',x,y+1.18*s,s,ink,300,2.95*s);text('WEEK',x,y+2.36*s,s*1.05,ink,300,2.95*s)}
  }
  page('title',(w,h)=>{
    const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#b9cbdc');q.addColorStop(.35,'#d5dde3');q.addColorStop(1,'#d3d8da')
    g.fillStyle=q;g.fillRect(0,0,w,h)
    fill('#c5dbe9',0,0,w*.2,h*.12);fill('#dfe6ea',w*.62,h*.07,w*.12,h*.03);fill('#bcdcea',w*.74,h*.16,w*.09,h*.045)
    logo(w*.27,h*.405,62,'#3a3f49')
    // 右側の開催者・期間の欄。橙と青緑の数字は端しか見えず、値を作らない。
    lines(w*.715,h*.375,w*.235,1,11,'#5b626b')
    lines(w*.83,h*.47,w*.08,1,17,'#5f6670')
    round('#54b3b4',w*.80,h*.53,w*.018,h*.06,4);round('#e07a3a',w*.826,h*.53,w*.035,h*.06,5)
    lines(w*.815,h*.665,w*.12,1,13,'#4b525c');lines(w*.815,h*.705,w*.12,1,9,'#4a62ad')
    fill('#59616b',w*.82,h*.755,w*.075,h*.04);lines(w*.826,h*.765,w*.066,1,9,'#d9dee2')
  })
  page('zone',(w,h)=>{
    fill('#2a9db3',0,0,w,h)
    // 大きい番号と、床際へ回る白い弧
    text('04',w*.075,h*.50,h*.46,'#cfe3e4',300)
    logo(w*.325,h*.17,h*.105,'#dcebeb',2)
    g.strokeStyle='#c9dedf';g.lineWidth=h*.05;g.lineCap='butt';g.beginPath();g.arc(w*.17,h*.34,h*.52,.12*Math.PI,.62*Math.PI);g.stroke()
  })
  page('film',(w,h)=>{
    fill('#6f6d72',0,0,w,h)
    for(const [x,y,s] of [[.03,.02,.05],[.09,.0,.07],[.18,.03,.07],[.44,.13,.08],[.68,.02,.07],[.20,.5,.08],[.52,.80,.03],[.72,.72,.06],[.10,.70,.02]])fill('rgba(188,180,206,.55)',w*x,h*y,w*s,w*s)
    fill('rgba(150,146,170,.5)',w*.78,h*.42,w*.22,h*.5)
    g.strokeStyle='rgba(222,222,230,.20)';g.lineWidth=1
    for(let x=0;x<w;x+=w/72){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
    for(let y=0;y<h;y+=w/72){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    for(const [x,y,l,ink] of [[.60,.20,.13,'#fbfafb'],[.31,.38,.08,'#f7f6f7'],[.14,.43,.035,'#f7f6f7'],[.40,.52,.085,'#79d5d5'],[.58,.555,.095,'#bfe6f1'],[.90,.53,.055,'#8fdcec'],[.11,.61,.03,'#bba9e6'],[.17,.71,.035,'#8fdcec'],[.27,.81,.04,'#f0d487'],[.49,.96,.055,'#f0b56c'],[.72,.73,.05,'#fbfafb'],[.80,.89,.10,'#fbfafb'],[.95,.09,.03,'#fbfafb'],[.25,.07,.02,'#fbfafb'],[.20,.29,.02,'#cfe3a2'],[.0,.31,.03,'#8fcdf0']])fill(ink,w*x,h*y,w*l,h*.022)
    const label=(s,x,y,W,H,size,weight=700)=>{fill('rgba(92,90,96,.82)',w*x,h*y,w*W,h*H);frame('#f4f3f5',2.5,w*x,h*y,w*W,h*H);if(s)text(s,w*(x+W/2),h*(y+H*.68),size,'#f8f7f8',weight,w*W*.88,'center')}
    label('環境のバリアフリー化',-.02,.155,.29,.10,24)
    label('DX・ロボット導入補助',.50,.33,.52,.125,38)
    label('',.09,.485,.285,.08);lines(w*.15,h*.51,w*.17,1,15,'#efeef0')
    label('Promotion of Automation and AI Integration',.395,.77,.40,.085,15,600)
  })
  const wood='#34353a'
  page('roomA',(w,h)=>{
    fill('#e9e7e3',0,0,w,h);const L=(...p)=>line(wood,5,...p)
    // 棚と長椅子の線画
    frame(wood,5,w*.36,h*.50,w*.50,h*.34,12);frame(wood,4,w*.41,h*.535,w*.17,h*.05);frame(wood,4,w*.62,h*.535,w*.19,h*.05)
    L([w*.39,h*.63],[w*.80,h*.63]);frame(wood,4,w*.44,h*.74,w*.30,h*.045);L([w*.42,h*.84],[w*.42,h*.89]);L([w*.80,h*.84],[w*.80,h*.89])
    frame(wood,5,w*.50,h*.05,w*.32,h*.13);L([w*.86,h*.63],[w*.96,h*.63])
    frame(wood,4,w*.05,h*.58,w*.20,h*.32);L([w*.05,h*.70],[w*.25,h*.70]);L([w*.05,h*.80],[w*.25,h*.80]);frame(wood,4,w*.08,h*.49,w*.09,h*.09,6)
  })
  page('roomB',(w,h)=>{
    fill('#e7e5e1',0,0,w,h);const L=(...p)=>line(wood,5,...p)
    // 窓と幕、寝台の線画
    frame(wood,5,w*.08,h*.08,w*.50,h*.40);L([w*.33,h*.08],[w*.33,h*.48]);L([w*.04,h*.52],[w*.62,h*.52])
    L([w*.66,h*.05],[w*.70,h*.34],[w*.68,h*.55]);L([w*.77,h*.05],[w*.75,h*.34],[w*.79,h*.55]);L([w*.68,h*.55],[w*.79,h*.55])
    frame(wood,5,w*.06,h*.62,w*.58,h*.30,16);L([w*.06,h*.76],[w*.64,h*.76]);frame(wood,4,w*.74,h*.66,w*.18,h*.26);L([w*.74,h*.79],[w*.92,h*.79])
  })
  page('work',(w,h)=>{
    fill('#e4e8e6',0,0,w,h);const ink='#22282c',cyan='#2a93b4',org='#eda04e'
    text('ロボットの',w*.5,h*.065,25,ink,700,undefined,'center')
    fill('#e6e23c',w*.24,h*.118,w*.50,h*.03);text('働き方改革',w*.5,h*.138,50,'#8fce8c',800,w*.47,'center')
    line(ink,7,[w*.17,h*.07],[w*.22,h*.15]);line(ink,7,[w*.83,h*.07],[w*.78,h*.15])
    text('これまでの',w*.12,h*.215,16,ink,700)
    text('「産業用ロボット」',w*.10,h*.258,19,cyan,800,w*.37);text('と',w*.475,h*.258,15,ink,700)
    text('「協働ロボット」',w*.10,h*.305,19,cyan,800,w*.32);text('の',w*.425,h*.305,14,ink,700);text('ちがい',w*.46,h*.305,16,ink,800,w*.10)
    lines(w*.60,h*.235,w*.29,4,7,'#777f82')
    for(const [y,a,b] of [[.375,'産業用','ロボット'],[.54,'協働','ロボット']]){
      fill(org,w*.12,h*y,w*.165,h*.125);text(a,w*.2025,h*(y+.062),21,'#fff',700,undefined,'center');text(b,w*.2025,h*(y+.098),19,'#fff',700,undefined,'center')
      lines(w*.315,h*(y+.004),w*.21,1,14,cyan);lines(w*.315,h*(y+.03),w*.12,1,13,org);lines(w*.315,h*(y+.066),w*.17,3,6.5,'#5d6568',2.6)
      // 右の図は、柵で分かれた作業台と、並んで働く作業台の違いだけを線で示す。
      const x=w*.56,v=h*(y+.05)
      fill('#cfd8b4',x,v+h*.03,w*.33,h*.04);frame('#5d6568',2,x,v+h*.03,w*.33,h*.04)
      for(let i=0;i<4;i++)line('#4d5659',3,[x+w*(.04+.08*i),v+h*.03],[x+w*(.05+.08*i),v],[x+w*(.08+.08*i),v-h*.012],[x+w*(.10+.08*i),v+h*.012])
      if(y<.5)fill('#5f6a69',x+w*.16,v+h*.028,w*.17,h*.042)
      else for(let i=0;i<9;i++)fill('#6fb6ad',x+w*(.02+.034*i),v+h*.018,w*.022,h*.014)
    }
    text('ロボットは、',w*.115,h*.728,18,ink,700)
    text('減りゆく働き手',w*.115,h*.772,24,cyan,800,w*.36);text('を',w*.485,h*.772,15,ink,700)
    text('支える',w*.17,h*.820,22,ink,800);text('パートナー!',w*.315,h*.820,21,'#3aa9a4',800,w*.25)
    lines(w*.60,h*.755,w*.29,3,7,'#777f82')
    text('産業用ロボットと協働ロボット、そして人間が、',w*.5,h*.885,17,ink,700,w*.80,'center')
    text('それぞれの得意を発揮する時代へ',w*.5,h*.932,22,org,800,w*.80,'center')
  })
  page('care',(w,h)=>{
    fill('#efd3e0',0,0,w,h)
    text('人間と同じ能力',w*.56,h*.09,24,'#2b2a30',800,undefined,'center')
    fill('#f3e93f',w*.40,h*.185,w*.56,h*.04);text('それ以上の能力',w*.68,h*.20,40,'#f08c33',800,w*.54,'center')
    round('#e45a9c',w*.06,h*.09,w*.22,h*.22,46);lines(w*.095,h*.18,w*.15,1,16,'#fbe7f0')
    for(const x of [.04,.50]){fill('#f8eef3',w*x,h*.36,w*.44,h*.20);lines(w*(x+.09),h*.40,w*.26,2,11,'#3a3a42');lines(w*(x+.05),h*.49,w*.34,1,13,'#ee8f3c')}
    fill('#faf6f8',w*.02,h*.62,w*.96,h*.36);round('#33343a',w*.36,h*.60,w*.36,h*.05,8);text('VOICE',w*.54,h*.643,16,'#f4f2f3',700,w*.16,'center')
    lines(w*.34,h*.71,w*.30,1,14,'#2f3036');fill('#f0e84a',w*.34,h*.785,w*.44,h*.022);lines(w*.34,h*.765,w*.56,1,14,'#2f3036');lines(w*.34,h*.84,w*.56,4,7,'#83838a')
  })
  page('info',(w,h)=>{
    fill('#e6e7e5',0,0,w,h);const ink='#8d9193'
    // 電球の輪郭
    g.strokeStyle=ink;g.lineWidth=5;g.beginPath();g.arc(w*.5,h*.15,h*.085,.72*Math.PI,.28*Math.PI);g.stroke();line(ink,5,[w*.45,h*.245],[w*.55,h*.245]);line(ink,5,[w*.47,h*.27],[w*.53,h*.27])
    text('INFORMATION',w*.5,h*.38,39,ink,400,w*.66,'center')
    logo(w*.33,h*.485,28,ink,1)
  })
  const board=(name,tint,shapes)=>page(name,(w,h)=>{
    fill('#e3e9e8',0,0,w,h);line('#262c30',5,[w*.13,h*.05],[w*.18,h*.12]);line('#262c30',5,[w*.87,h*.05],[w*.82,h*.12])
    lines(w*.24,h*.05,w*.52,1,22,'#2b3034');lines(w*.24,h*.105,w*.48,1,20,tint)
    shapes(w,h);lines(w*.10,h*.86,w*.80,4,8,'#7c8487')
  })
  const gear=(w,x,y,r,ink)=>{g.fillStyle=ink;g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}g.fill()}
  board('boardA','#2a93b4',(w,h)=>{
    for(const x of [.12,.66])round('#2f7f95',w*x,h*.20,w*.20,h*.05,8)
    g.strokeStyle='#a8c4c9';g.lineWidth=14;g.beginPath();g.arc(w*.5,h*.34,w*.17,-.9*Math.PI,.4*Math.PI);g.stroke()
    // 腕二本の作業機の線画
    line('#4c5659',4,[w*.20,h*.62],[w*.20,h*.48],[w*.12,h*.43],[w*.16,h*.36]);line('#4c5659',4,[w*.20,h*.48],[w*.28,h*.43],[w*.25,h*.36]);frame('#4c5659',4,w*.155,h*.62,w*.09,h*.06)
    lines(w*.42,h*.52,w*.46,4,12,'#586164');lines(w*.42,h*.72,w*.40,2,14,'#2a93b4')
  })
  board('boardB','#eda04e',(w,h)=>{
    lines(w*.10,h*.21,w*.42,2,13,'#2f3539');lines(w*.10,h*.29,w*.30,1,20,'#e8603c');lines(w*.60,h*.26,w*.30,1,20,'#e8603c')
    lines(w*.10,h*.37,w*.34,3,10,'#667073');gear(w,w*.24,h*.66,w*.17,'#2c5d70');gear(w,w*.75,h*.68,w*.17,'#2c5d70')
    lines(w*.12,h*.63,w*.24,2,11,'#e6eef0');lines(w*.64,h*.65,w*.22,2,11,'#e6eef0')
  })
  for(const [name,ink] of [['blueA','#3b7fd0'],['blueB','#3b7fd0']])page(name,(w,h)=>{
    fill('#e6ecf3',0,0,w,h);fill(ink,0,0,w,h*.05);lines(w*.12,h*.11,w*.76,1,20,'#2b333d');lines(w*.12,h*.19,w*.60,1,16,ink)
    fill('#cfdcec',w*.12,h*.29,w*.76,h*.30);lines(w*.12,h*.66,w*.76,name==='blueA'?6:5,9,'#737d88')
  })
  page('notice',(w,h)=>{
    fill('#f4f2ee',0,0,w,h);fill('#ef8a2f',0,0,w*.36,h*.22);fill('#e96a2a',w*.92,0,w*.08,h);fill('#3c86c8',0,h*.72,w*.03,h*.28)
    lines(w*.42,h*.10,w*.42,1,15,'#34353a');text('“ピコン”',w*.08,h*.46,31,'#ef7f2b',800,w*.42);lines(w*.55,h*.36,w*.32,1,14,'#34353a');lines(w*.20,h*.62,w*.62,3,11,'#5d5f66')
    g.strokeStyle='#4aa7dc';g.lineWidth=6;g.beginPath();g.arc(w*.12,h*.80,h*.09,0,7);g.stroke()
  })
  page('plate',(w,h)=>{
    fill('#1c1d20',0,0,w,h);lines(w*.2,h*.14,w*.6,1,11,'#c9cacc');g.fillStyle='#d23a30';g.beginPath();g.arc(w*.5,h*.52,w*.24,0,7);g.fill();fill('#f3efec',w*.34,h*.485,w*.32,h*.07);lines(w*.2,h*.80,w*.6,1,9,'#c9cacc')
  })
  page('brick',(w,h)=>{
    fill('#ecebe8',0,0,w,h);g.strokeStyle='#dcb9b4';g.lineWidth=2
    const b=h/22,l=w/9
    for(let j=0;j<=22;j++){g.beginPath();g.moveTo(0,j*b);g.lineTo(w,j*b);g.stroke();for(let i=0;i<=9;i++){const x=(i+(j%2)*.5)*l;g.beginPath();g.moveTo(x,j*b);g.lineTo(x,j*b+b);g.stroke()}}
  })
  return c
}
