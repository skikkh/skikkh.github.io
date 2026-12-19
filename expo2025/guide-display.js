import {fixedPrint} from './static-memory.js'
import * as T from './lib/three.module.min.js'
// 正面の実写から判読できた形と色のみを作図。映像の順序は未確認。
// 資料86の固定帯は1080×391。判読できないコードや実行可能なリンクは作らない。
function appFooter(ctx,omitCode=false){
  ctx.fillStyle='#10141f';ctx.fillRect(0,1529,1080,391)
  ctx.textAlign='center';ctx.fillStyle='#f5f7fc';ctx.font='bold 32px sans-serif'
  ctx.fillText('EXPO 2025 大阪・関西万博公式アプリのダウンロードはこちら',540,1593,1020)
  ctx.font='27px sans-serif'
  ctx.fillText('Download the official Expo 2025 Osaka, Kansai, Japan app here!',540,1634,1020)
  ctx.fillStyle='#576171';ctx.fillRect(32,1677,1016,2)
  ctx.textAlign='left'
  for(const [x,name] of [[48,'EXPO 2025 Visitors'],[603,'NaviLens']]){
    ctx.strokeStyle='#c1def2';ctx.lineWidth=5
    if(!omitCode)ctx.strokeRect(x,1722,115,115)
    ctx.fillStyle='#f4f7ff';ctx.font='bold 27px sans-serif'
    ctx.fillText(name,x+142,1772,264)
  }
}
function pillar37(b){
  // 実写651-1で確認した縦配分。上の小さな明部、中央の青紫の光と下の暗い帯。
  // 696-3の別の番組との時間関係が不明。映像を転載せず、未読の文字・二次元コードを生成しない。
  const fill=(c,y,h)=>{b.fillStyle=c;b.fillRect(0,y,288,h)}
  const lightbox=(x,y,r,center,edge)=>{
    const a=b.createRadialGradient(x,y,0,x,y,r)
    a.addColorStop(0,center);a.addColorStop(1,edge)
    return a
  }
  fill('#111324',0,512)
  fill(lightbox(202,138,193,'#5f6752','#152039'),0,165)
  fill(lightbox(110,102,103,'#473c56','rgba(12,16,48,0)'),0,165)
  for(const [a,y,r] of [[84,45,6],[56,100,4],[165,133,5]]){
    b.fillStyle='#817fcc';b.beginPath();b.arc(a,y,r,0,Math.PI*2);b.fill()
  }
  fill('#191823',165,5)
  fill(lightbox(136,248,186,'#6165ff','#2822d6'),170,172)
  fill(lightbox(42,318,114,'#3837ef','rgba(26,30,168,0)'),170,172)
  fill('#161927',342,170)
  fill('#32364b',346,5)
  fill('#5a6072',379,7)
  fill('#363c4c',393,4)
  fill('#393c4e',421,2)
  fill('#282f40',432,54)
  fill('#131423',487,25)
}
// 主催資料86に載る一覧の一例。870-1で読めるのは横列と右端の画像の並び。
// 撮影日の催事順・開催時刻とは断定せず、開催時刻や未確認のリンクは掲出しない。
function listings(c){
  const row=[
    ['歌い手Ado オープニングスペシャルライブ','EXPO アリーナ「Matsuri」','L','#161628','#534b74'],
    ['いけばなの根源 池坊展','ギャラリーEAST','E','#7e5034','#e3bf84'],
    ['万博サウナ「太陽のつぼみ」','万博サウナ「太陽のつぼみ」','L','#ffa474','#332338'],
    ['Physical Twin Symphony','EXPO ホール「シャインハット」','E','#2c8fc3','#e2d9c9'],
    ['アオと夜の虹のパレード','ウォータープラザ','X','#161736','#14608a'],
    ['点字誕生200年','ギャラリーWEST','L','#fff','#eaf7ff'],
    ['ラジオ体操「TSUNAGU（つなぐ）」','EXPO アリーナ「Matsuri」','L','#c3d7db','#608c9f']
  ]
  c.fillStyle='#26252a';c.fillRect(0,0,1080,1920)
  c.fillStyle='#026a99';c.fillRect(0,0,1080,144)
  c.fillStyle='#f9fcfe';c.font='bold 60px sans-serif';c.fillText('本日のイベント情報',42,97)
  c.beginPath();c.moveTo(790,0);c.lineTo(1080,0);c.lineTo(1080,144);c.lineTo(621,144);c.fill()
  for(const [x,y,r,color] of [[1041,30,49,'#cc213a'],[1023,126,48,'#076393'],[944,44,12,'#ce3549'],[914,118,26,'#0879aa']]){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  row.forEach(([title,venue,zone,start,end],i)=>{
    c.save();c.translate(18,163+i*249)
    c.fillStyle='#16181a';c.fillRect(0,0,1044,121)
    c.fillStyle='#313136';c.fillRect(0,121,1044,120)
    c.fillStyle='#fff';c.font='bold 31px sans-serif';c.fillText(title,17,67,770)
    c.fillStyle=zone==='L'?'#55933a':zone==='E'?'#c13441':'#9964a6'
    c.beginPath();c.arc(57,181,37,0,Math.PI*2);c.fill()
    c.fillStyle='#fff';c.textAlign='center';c.font='42px sans-serif';c.fillText(zone,57,196)
    c.textAlign='left';c.font='30px sans-serif';c.fillText(venue,118,193,664)
    c.translate(807,0);c.beginPath();c.rect(0,0,237,241);c.clip()
    const g=c.createLinearGradient(0,0,0,241);g.addColorStop(0,start);g.addColorStop(1,end)
    c.fillStyle=g;c.fillRect(0,0,237,241)
    if(i===5){
      c.fillStyle='#238db2';c.font='bold 77px sans-serif';c.fillText('点字',39,142)
    }else if(i===4){
      for(const [j,color] of ['#ec7f53','#ffde8e','#8af7ec','#8c83ff'].entries()){
        c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.arc(121,203,155-6*j,Math.PI,Math.PI*2);c.stroke()
      }
      c.fillStyle='#84effe';c.beginPath();c.arc(122,187,26,0,Math.PI*2);c.fill()
    }else if(i===3){
      c.fillStyle='#e0dace';c.beginPath();c.ellipse(120,133,162,53,0,0,Math.PI*2);c.fill()
      c.fillStyle='#715344';c.fillRect(0,166,237,24)
    }else if(i===1){
      c.strokeStyle='#3a563b';c.lineWidth=6
      for(let k=-3;k<=3;k++){
        c.beginPath();c.moveTo(119,182);c.quadraticCurveTo(124,98+k*11,112+27*k,59+9*k);c.stroke()
      }
      c.fillStyle='#473530';c.fillRect(68,178,102,25)
    }else{
      c.fillStyle='#ffffff30'
      for(let j=0;j<9;j++){c.beginPath();c.ellipse((j*37)%235,(j*89)%225,13,82,(i+1)*.44,0,Math.PI*2);c.fill()}
    }
    c.restore()
  })
}
// 4面の構成と固定帯。撮影時に判別できた輪郭と配色を使い、細字の推定や動画の転載はしない。
function notices(c,id){
  const fill=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
  function field(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    fill(x,y,w,h,g)
  }
  function disc(x,y,rx,ry,ink){
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
  }
  function band(y,ink,max){
    for(let j=0;j<3;j++)fill(60,y+j*28,max*(1-.16*j),8,ink)
  }
  function strip(y,x,ink){
    for(let i=0;i<5;i++)fill(x,y+i*22,203-(i%3)*21,5,ink)
  }
  function hall(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale)
    fill(0,0,437,106,'#9db6c6');fill(0,68,437,38,'#6d98ae')
    for(let k=0;k<13;k++){
      fill(15+32*k,12,29,70,k%2?'#203f5b':'#31566e')
      fill(39+32*k,0,6,104,'#d6dcda')
    }
    fill(-16,-17,477,22,'#e7edf0');fill(-16,-9,475,11,'#fdfefe')
    c.restore()
  }
  fill(0,0,1080,1920,'#151923')
  if(id===3){
    // 673-0 正面上段の青空、下端の横長の緑色の枠。
    field(0,0,1080,608,['#172342','#5e94c5','#d2e4ed','#7895a4'])
    for(let i=0;i<41;i++)disc((i*193)%1091,108+101*Math.sin(i*.77)+i*5,76+(i%4)*35,29+(i%5)*8,'#eefbff47')
    disc(543,579,631,124,'#28496a');disc(543,567,586,78,'#d5e1ed')
    disc(543,557,519,50,'#a3c7df')
    field(0,615,528,297,['#64b5de','#d1edf2']);fill(544,615,536,297,'#edf2ed')
    hall(38,783,.94);strip(702,586,'#738d9d')
    field(0,918,1080,608,['#b8dbe3','#f0f4ef','#e3eef3'])
    hall(36,1100,.81);strip(1008,646,'#657f89')
    for(let i=0;i<4;i++){
      const x=43+i*255;fill(x,1301,236,181,'#fff')
      field(x+6,1308,224,144,['#bcdeff',['#8baa87','#a4ad9b','#bed499','#95be85'][i]])
      for(let j=0;j<8;j++)disc(x+30+j*24,1394+j%3*12,18,24+j%3*8,'#68986c8c')
    }
  }else if(id===5){
    // 65-0 青い屋内の明暗、中段右の黄、下段の建築の横帯。
    field(0,0,1080,608,['#14223b','#425aa7','#1d407c'])
    for(let i=0;i<16;i++){
      const x=i*68
      fill(x,66+79*Math.cos(i*.51),21,390+58*Math.sin(i),'#9ecbff25')
    }
    disc(573,311,151,159,'#3081ae80');fill(455,301,240,248,'#172f64a1')
    field(0,615,528,297,['#1d6894','#83bad8'])
    fill(544,615,536,297,'#baa247')
    strip(699,612,'#6c6251');strip(710,35,'#9bcbdd')
    field(0,918,1080,608,['#1d92bc','#8dc5dc','#6183a1'])
    hall(19,1220,1.23);strip(1151,685,'#3a7594')
  }else if(id===7){
    field(0,0,1080,608,['#0b2135','#8accfc','#2d3354'])
    for(let i=0;i<5;i++)disc(842+i*64,216+i%3*73,34,121,'#332448b0')
    fill(0,615,528,297,'#e4edf1');fill(544,615,536,297,'#58102b')
    for(let i=0;i<3;i++){
      const x=574+i*162;fill(x,661,120,92,'#f9dcdf')
      disc(x+60,701,28,19,'#bd5364');fill(x,779,120,12,'#d195a8')
    }
    strip(704,213,'#476577');disc(105,759,57,38,'#335066')
    fill(0,918,1080,608,'#e6e9ed')
    c.fillStyle='#152c48';c.font='bold 126px sans-serif';c.fillText('EXPO 2025',98,1128,762)
    band(1246,'#38506c',786)
    for(const [x,y,ink] of [[200,504,'#54cd78c9'],[959,574,'#ff4973c7']]){
      const g=c.createRadialGradient(x,y,0,x,y,321);g.addColorStop(0,ink);g.addColorStop(1,'#ffffff00');fill(0,0,1080,918,g)
    }
  }else if(id===16){
    fill(0,0,1080,608,'#f1f6fa');c.fillStyle='#24334a';c.font='bold 62px sans-serif';c.fillText('大阪・関西万博',277,121)
    band(286,'#b7c2c9',524);strip(365,741,'#6b7b8b')
    fill(0,615,528,297,'#eef5f8');fill(544,615,536,297,'#b0182e')
    strip(699,656,'#eec3c7');strip(694,148,'#768594')
    fill(0,918,1080,608,'#1361ad');fill(0,1206,1080,320,'#bc192b')
    c.fillStyle='#f2f4f7';c.beginPath();c.roundRect(24,940,1032,556,156);c.fill()
    band(1141,'#93a3b9',831);band(1303,'#b1bbc5',702)
  }else if(id===13||id===14){
    // 609-4 と613-0の上下の白い面と右端の赤紫。反射の強い帯はガラス層で描く。
    field(0,0,1080,608,['#e5e6ee','#f4ede6'])
    band(101,'#a9a3ae',797);band(283,'#bab5b5',615)
    for(let i=0;i<6;i++)disc(847+28*i,532-116*Math.sin(.36*i),25,78,'#8366869e')
    fill(0,615,528,297,'#d8ecf3');strip(681,213,'#5e829e')
    field(544,615,536,297,['#4c476f','#9cc6d8','#7b6999']);strip(701,631,'#cee8ee')
    fill(0,918,1080,608,'#efeeeb')
    band(1046,'#8996a9',571);band(1181,'#a2a9b1',471)
    c.strokeStyle='#9295a8';c.lineWidth=4;c.strokeRect(704,1071,257,257)
  }else if(id===17){
    field(0,0,1080,608,['#15509d','#53b2cf'])
    c.fillStyle='#efcd95';c.beginPath();c.moveTo(0,106);c.lineTo(1080,371);c.lineTo(1080,608);c.lineTo(0,608);c.fill()
    for(let k=0;k<21;k++)fill(39+k*52,303+k*13,6,37,'#85654062')
    fill(0,615,528,297,'#efefe2');fill(544,615,536,297,'#d1e3eb')
    strip(675,127,'#778d9e');strip(699,649,'#539aba')
    fill(0,918,1080,608,'#dce3eb');fill(0,1040,516,131,'#b93854')
    fill(547,1127,533,163,'#5993b3');strip(1077,164,'#ebc5cd')
    band(1352,'#6a8ca5',915)
  }
}
export function guideDisplay(mesh,id,light,w,h,mid,d){
  const face=document.createElement('canvas')
  face.width=540;face.height=960
  const pen=face.getContext('2d',{alpha:false})
  if(id===15){
    pen.save()
    pen.scale(face.width/288,face.height/512)
    pillar37(pen)
    pen.restore()
  }
  pen.scale(.5,.5)
  if(id===6)listings(pen)
  else{
    if(id!==15)notices(pen,id)
    appFooter(pen)
  }
  // 画面を通して見える弱い反射の帯。西口と西北の暗い二基は別に実景を反射する。
  if(id!==15){
    const glass=pen.createLinearGradient(0,0,1080,258)
    glass.addColorStop(0,'rgba(46,61,82,.19)')
    glass.addColorStop(.42,id===14||id===6?'rgba(208,231,246,.27)':'rgba(239,247,252,.07)')
    glass.addColorStop(.72,id===14||id===7?'rgba(17,31,49,.55)':'rgba(41,62,86,.17)')
    glass.addColorStop(1,'rgba(34,45,68,.08)')
    pen.fillStyle=glass
    pen.fillRect(0,0,1080,1920)
  }
  const panel=new T.CanvasTexture(face)
  panel.anisotropy=innerWidth<800?4:8
  fixedPrint(panel)
  const screen=new T.Mesh(new T.PlaneGeometry(w,h),light.material(11,panel,[1.06,1.03,1.03]))
  screen.position.set(0,mid,-d)
  screen.rotation.y=Math.PI
  mesh.add(screen)
}

// Inochi-35・Kaze-49 の正面各一場面。表示文・コード・切替時刻は補間しない。
// 資料86の上608・中央2枠297・下608、固定帯391。露出差は保護ガラス側に分離。
function observedNotice(id){
  const source=document.createElement('canvas')
  source.width=540;source.height=1088
  const c=source.getContext('2d')
  c.scale(.5,.5)
  function block(x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h)
  }
  function wash(x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w*.18,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    block(x,y,w,h,g)
  }
  function shape(fill,points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath();c.fillStyle=fill;c.fill()
  }
  block(0,0,1080,1920,'#182233')
  if(id===4){
    // 緑傘脇。上部は濃紺、中央右は淡い灰紫、下部左に赤紫の区画。
    wash(0,0,1080,608,['#1d3048','#384969','#182438'])
    shape('#53688a',[[0,304],[309,318],[407,552],[0,550]])
    wash(0,616,528,297,['#7684a5','#465a7b','#9baacd'])
    wash(552,616,528,297,['#a0a1bf','#868fac','#728ca1'])
    wash(0,921,1080,608,['#6586ac','#14457b','#4d79a5'])
    block(0,921,496,205,'#95a5c5')
    block(0,1126,496,100,'#532747')
    shape('#26476b',[[499,921],[845,921],[1004,1081],[710,1190],[499,1158]])
    shape('#89a7c1',[[0,1297],[221,1225],[475,1268],[565,1332],[1080,1394],[1080,1529],[0,1529]])
    block(489,1401,506,62,'#375888')
  }else{
    // L07横。上段右端の赤と青の図形、中央右上の青帯。下段コードの模様は未確認。
    wash(0,0,1080,608,['#ecf0fa','#f9fbff','#e4f2ff'])
    shape('#eaacb3',[[676,608],[733,475],[821,389],[907,337],[857,445],[795,522],[815,608]])
    shape('#9c465c',[[738,526],[770,518],[809,574],[790,608],[746,582]])
    shape('#83434e',[[813,436],[837,421],[862,460],[853,483]])
    shape('#567683',[[874,355],[910,330],[924,355],[903,395],[871,391]])
    shape('#4d89b4',[[934,419],[990,466],[1061,526],[1034,591],[956,543]])
    block(0,616,528,297,'#f1f5fb')
    block(552,616,528,297,'#daeff9')
    wash(552,616,528,76,['#82c4ee','#448fc2'])
    wash(0,921,1080,608,['#223249','#394658','#edf6ff','#e8f1fc'])
    block(0,995,1080,534,'#eff6fe')
  }
  appFooter(c,true)
  // 写真の傘や樹木の像は固定せず、色面を横切る明暗だけを近似。
  const glass=c.createLinearGradient(0,0,1080,id===4?240:35)
  const stops=id===4?[[0,'#a4bde220'],[.31,'#e2edff20'],[.58,'#141e352b'],[1,'#17253660']]:
    [[0,'#182534b8'],[.14,'#29456085'],[.4,'#a1b7e925'],[.7,'#e0f4ff12'],[1,'#448a9929']]
  for(const [x,col] of stops)glass.addColorStop(x,col)
  block(0,0,1080,1920,glass)
  // 同一テクスチャの余白に脚の印刷を格納。発光面とは別の材質で使用。
  c.clearRect(0,1920,1080,256)
  c.translate(25,1940)
  c.fillStyle='#263444';c.font='italic 900 38px sans-serif';c.textAlign='left'
  c.fillText('KEIRIN',48,38,164)
  c.strokeStyle='#216cb3';c.lineWidth=9
  for(const [u,v,a,b] of [[82,132,49,82],[183,100,34,53]]){
    c.beginPath();c.ellipse(u,v,a,b,.48,0,Math.PI*2);c.stroke()
  }
  return source
}

export function observedTerminal(root,light,id,x,z,yaw,mid,offset,foot){
  const tex=new T.Texture()
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function add(name,w,h,u,y,d,kind,left,top,right,bottom){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(left+uv.getX(i)*(right-left))/1080,1-(bottom-uv.getY(i)*(bottom-top))/2176)
    }
    const m=light.material(kind,tex,kind===11?[1.06,1.03,1.03]:[1.55,1.54,1.62])
    const p=new T.Mesh(g,m)
    p.name='縦型案内'+id+'・'+name
    p.position.set(x+s*d+c*u,y,z+c*d-s*u)
    p.rotation.y=yaw
    p.onBeforeRender=(_r,_s,_c,_g,material)=>{
      if(material!==m||tex.image)return
      tex.image=observedNotice(id)
      tex.anisotropy=innerWidth<800?4:8
      fixedPrint(tex)
      tex.needsUpdate=true
    }
    root.add(p)
  }
  add('正面',.6849,1.2176,0,mid,offset,11,1,1,1079,1919)
  add('脚',.244,.209,.176,id===9?.287:.226,foot,10,25,1940,273,2156)
}
