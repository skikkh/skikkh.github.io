import {pen2d} from './ext-l-ink.js'
import {skySide} from './sky-imprint.js'
import {mapBadges} from './map-badges.js'
// 協会の会場記録 RL-mid24〜26、Inochi-01・31・32・35 と会期点群の四面を照合。
// 各面を独立に作図。施設コードと名称は協会の9月版一覧・公式マップを照合。
import {outlines,catalog} from './venue-outlines.js'
import {venues,zones,zoneIndex} from './map-index.js'
const guide=catalog.concat(venues)

const paper='#f6f6f3',ink='#2d3239'
const tones={E:'#d5322d',P:'#008468',W:'#064697',C:'#0085d2',S:'#e16423',X:'#804081',F:'#abb53a',L:'#80b446'}
const light={E:'#efb0b0',P:'#a8d0ae',W:'#9db5d6',C:'#a5d2e8',S:'#ebbd92',X:'#d3bbd3',F:'#d1dfae',L:'#c8e299'}
function plate(w,h,frame){
  const page=document.createElement('canvas')
  const [x,y,a,b,scale]=frame||[0,0,w,h,1]
  page.width=Math.round(a*scale)
  page.height=Math.round(b*scale)
  const c=pen2d(page)
  // 拡大面は原図の座標で直接組版。縮小版の画像を引き伸ばさない。
  if(frame){
    c.scale(page.width/a,page.height/b)
    c.translate(-x,-y)
  }
  c.fillStyle=paper
  c.fillRect(0,0,w,h)
  return [page,c]
}
function text(c,s,x,z,size,align='center',fill=ink,w=495){
  c.font=(size>42?'500 ':'600 ')+size+'px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
  c.textAlign=align
  c.textBaseline='middle'
  c.fillStyle=fill
  c.fillText(s,x,z,w)
}
function mark(c,x,z,r,fill){
  c.beginPath()
  c.arc(x,z,r,0,Math.PI*2)
  c.fillStyle=fill
  c.fill()
}
function pill(c,x,z,w,h,fill){
  c.beginPath()
  c.moveTo(x-w/2+h/2,z-h/2)
  c.arc(x+w/2-h/2,z,h/2,-Math.PI/2,Math.PI/2)
  c.arc(x-w/2+h/2,z,h/2,Math.PI/2,Math.PI*1.5)
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function line(c,x,z,u,v,width,stroke){
  c.strokeStyle=stroke
  c.lineWidth=width
  c.beginPath()
  c.moveTo(x,z)
  c.lineTo(u,v)
  c.stroke()
}
const breaks={
  'EXPO2025 デジタルウォレットパーク':['EXPO2025','デジタルウォレットパーク'],
  'パナソニックグループパビリオン「ノモの国」':['パナソニックグループ','パビリオン「ノモの国」'],
  'EXPO ナショナルデーホール「レイガーデン」':['EXPO ナショナルデーホール','「レイガーデン」'],
  'フューチャーライフエクスペリエンス':['フューチャーライフ','エクスペリエンス'],
  'ロボット＆モビリティステーション':['ロボット＆モビリティ','ステーション'],
  'パビリオン・イベント当日登録／免税センター':['パビリオン・イベント当日登録','／免税センター'],
  'ガスパビリオンおばけワンダーランド':['ガスパビリオン','おばけワンダーランド'],
  '飯田グループ×大阪公立大学共同出展館':['飯田グループ×','大阪公立大学共同出展館'],
  'ORA外食パビリオン『宴～UTAGE～』':['ORA外食パビリオン','『宴～UTAGE～』'],
  'BLUE OCEAN DOME （ブルーオーシャン・ドーム）':['BLUE OCEAN DOME','（ブルーオーシャン・ドーム）'],
  'GUNDAM NEXT FUTURE PAVILION':['GUNDAM NEXT','FUTURE PAVILION'],
  'Dialogue Theater –いのちのあかし–':['Dialogue Theater','–いのちのあかし–']
}
function table(c,items,left,top,w,h,cols){
  const rows=Math.ceil(items.length/cols),dy=h/rows
  const size=Math.min(dy*.74,w/cols*.071,14),width=size*2.75
  for(const [i,[code,name]] of items.entries()){
    const x=left+Math.floor(i/rows)*w/cols,z=top+(i%rows+.5)*dy
    pill(c,x+width*.5,z,width,size*1.22,tones[code[0]])
    text(c,code,x+width*.5,z,.9*size,'center','#fff')
    const box=w/cols-width-size,start=x+width+size*.32
    // 長い固有名詞を極端に細めず、語の切れ目で2行にする。
    const pair=breaks[name]
    if(pair&&name.length*size>box*1.23){
      for(let i=0;i<2;i++)text(c,pair[i],start,z+dy*(i-.5)*.47,dy*.442,'left',ink,box)
    }else text(c,name,start,z,size,'left',ink,box)
  }
}
function buildings(c,east=false){
  if(east){
    // 印刷図の色面。実際の棟の外形に従い、道路やリングの白い区切りは残す。
    c.save()
    c.lineJoin='round'
    c.lineWidth=12
    for(const [zone,...parts] of outlines){
      if(!light[zone])continue
      c.strokeStyle=light[zone]+'96'
      c.beginPath()
      for(const path of parts){
        c.moveTo(path[0]*.5,path[1]*.5)
        for(let j=2;j<path.length;j+=2)c.lineTo(path[j]*.5,path[j+1]*.5)
        c.closePath()
      }
      c.stroke()
    }
    c.restore()
  }
  c.lineJoin='round'
  c.lineWidth=1
  c.strokeStyle='#62677599'
  for(const [zone,...parts] of outlines){
    c.beginPath()
    for(const path of parts){
      c.moveTo(path[0]/2,path[1]/2)
      for(let i=2;i<path.length;i+=2)c.lineTo(path[i]/2,path[i+1]/2)
      c.closePath()
    }
    c.fillStyle=light[zone]||'#dbd7cf'
    c.fill('evenodd')
    c.stroke()
  }
  for(const [w,col] of [[33,'#c2b9af'],[30,'#fffbf1']]){
    c.strokeStyle=col
    c.lineWidth=w
    c.beginPath()
    c.arc(0,0,322.5,0,Math.PI*2)
    c.stroke()
  }
}
function here(c,x,z,width=92){
  const r=width/92
  c.fillStyle='#ca2140'
  c.fillRect(x-width*.5,z+6*r,width,43*r)
  mark(c,x,z,r*6,'#ca2140')
  text(c,'現在地',x,z+19*r,r*17,'center','#fff')
  text(c,'You are here',x,z+37*r,r*11,'center','#fff')
}
function labels(c,points,l,t,r,b,x,y,sz,keep){
  const used=[sz<7?[x,y,11,11]:[x,y+20,54,30],...keep]
  const w=sz*2.82,h=sz*1.38,boxes=[]
  // 原点は棟の実座標。隣接するコードは引出線の先に移す。線が隣の字にかからないよう最後に字を重ねる。
  const fits=(u,v)=>u-w/2>l&&u+w/2<r&&v-h/2>t&&v+h/2<b&&
    used.every(([i,j,a,b])=>Math.abs(u-i)>a+w/2+.8||Math.abs(v-j)>b+h/2+.8)
  for(const [code,,px,py] of points){
    if(px<l||px>r||py<t||py>b)continue
    const tint=tones[code[0]]
    let u=px,v=py
    if(!fits(px,py)){
      // 縦のずれを優先する。近い場所が埋まると斜め、横へ広げる。
      let found=false
      for(let j=1;j<=20&&!found;j++){
        const rad=j*(h+1.1)
        for(let i=0;i<16;i++){
          const a=i*.3926990817
          u=px+rad*Math.sin(a);v=py+rad*Math.cos(a)
          if(fits(u,v)){found=true;break}
        }
      }
      if(!found)continue
      line(c,px,py,u,v,.97,tint)
      mark(c,px,py,1.75,tint)
    }
    used.push([u,v,w/2,h/2])
    boxes.push([u,v,tint,code])
  }
  for(const [u,v,tint,code] of boxes){
    pill(c,u,v,w,h,tint)
    text(c,code,u,v,sz,'center','#fff')
  }
}
function ringPlan(c,reverse){
  // 東側の部分図は反対側に回ると現在地・会場東・海側も反転する。文字は正立。
  // 66番柱。RL-mid24と25で赤い現在地の高さが異なる。文字の中心ではなく点を基準にする。
  const [x,y,a]=reverse?[195,221,-1.89]:[274,541,1.89]
  const angle=-.255,co=Math.cos(angle)*a,si=Math.sin(angle)*a
  const tx=x-310.27*co+81.23*si,tz=y-310.27*si-81.23*co
  const points=catalog.map(([code,name,u,v])=>[code,name,tx+co*u-si*v,tz+si*u+co*v])
    .filter(([, ,u,v])=>u>6&&u<506&&v>6&&v<783)
  c.save()
  c.beginPath()
  c.rect(6,6,500,777)
  c.clip()
  c.transform(co,si,-si,co,tx,tz)
  c.fillStyle='#f7e2e0'
  c.fillRect(-300,-470,1000,950)
  mark(c,0,0,307,'#e4ecdc')
  buildings(c)
  c.restore()
  labels(c,points,8,8,504,781,x,y,12,[])
  here(c,x,y)
  line(c,6,784,506,784,1.8,'#8f8d87')
  // 両面の下部右にある位置図。周辺図と同じ方位で、索引と重ならないように区切る。
  table(c,points,13,799,323,213,2)
  line(c,337,800,337,1011,1,'#c7c6c1')
  c.save()
  c.beginPath();c.rect(345,829,157,149);c.clip()
  c.translate(420,903)
  c.rotate(angle+(reverse?Math.PI:0))
  c.scale(.139,.139)
  buildings(c)
  mark(c,310.269,81.231,40,'#fff')
  mark(c,310.269,81.231,29,'#bc1b41')
  c.restore()
}
function directions(c,outside){
  // 66番の外周は593-3と散策948秒、内周は592-1と06OC95991C。
  // 黄緑の丸の記号、帯の番号範囲、下段の細字は読み取れていない。
  function row(left,y,discs,bands){
    const x=left?43:469,step=left?1:-1
    line(c,x,y,x+step*54,y,6,ink)
    for(const dy of [-18,18])line(c,x,y,x+step*20,y+dy,6,ink)
    for(const [i,code] of discs.entries()){
      const u=(left?69:317)+i*62
      mark(c,u,y+61,26,code?tones[code]:'#b7bd64')
      if(code)text(c,code,u,y+63,32,'center','#fff',40)
    }
    for(const [i,code] of bands.entries()){
      const u=(left?97:287)+i*120
      pill(c,u,y+126,110,50,tones[code])
      text(c,code,u-29,y+128,31,'center','#fff',37)
    }
  }
  const second=outside?480:383
  row(true,outside?76:54,outside?['S','X',null]:['C','W','L'],['E','P'])
  line(c,35,second-37,477,second-37,1.6,'#bdbdb9')
  row(false,second,outside?['L','W','C']:[null,'X','S'],['P','E'])
}
export function directory(){
  const [page,c]=plate(2048,1024)
  for(let k=0;k<4;k++){
    c.save()
    c.translate(512*k,0)
    c.beginPath()
    c.rect(0,0,512,1024)
    c.clip()
    if(k%2)directions(c,k===3)
    else ringPlan(c,k===2)
    c.restore()
  }
  return page
}

// 公園北側の案内。+v面の周辺案内の索引は右、-v面の広域案内の索引は下。
// 108-3、108-4と東口の4K実写。色丸の横に索引を組み、全体図で太い縞にならないようにする。
// 読み取れない原版の本文は転記せず、会場の施設台帳にある番号と名称を使う。
// 108-3の左端は独立欄。108-4の右上と右下は各3列。欄内の施設名は会場台帳由来。
function eastIndex(c,items,left,top,w,h,cols,entry=false){
  const rows=Math.ceil(items.length/cols)
  if(rows===0)return
  const step=entry?h/rows:Math.min(23.5,h/rows),cell=w/cols,size=entry?Math.min(12,step*.59,cell*.115):Math.min(12.75,step*.695,cell*.147)
  if(entry)for(let j=1;j<cols;j++)line(c,left+j*cell-3,top,left+j*cell-3,top+h,.8,'#c7c4c5')
  for(const [i,[code,name]]of items.entries()){
    const x=left+cell*Math.floor(i/rows),y=top+(i%rows+.5)*step
    mark(c,x+size*.34,y,size*.37,tones[code[0]])
    text(c,code,x+size*.93,y,size*.83,'left','#4f4a4d',size*1.61)
    const max=cell-size*3.38
    const letters=Array.from(name)
    if(entry&&letters.length>Math.floor(max/size)&&step>=size*1.68){
      const mid=Math.ceil(letters.length/2)
      text(c,letters.slice(0,mid).join(''),x+size*2.88,y-size*.42,size*.79,'left','#353238',max)
      text(c,letters.slice(mid).join(''),x+size*2.88,y+size*.42,size*.79,'left','#353238',max)
    }else text(c,name,x+size*2.88,y,size,'left','#353238',max)
  }
}
function eastScale(c,x,z,a,r){
  c.save();c.translate(x,z)
  mark(c,0,0,r,'#fcfbf7')
  c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  c.rotate(a)
  c.beginPath();c.moveTo(0,-r*.89);c.lineTo(.38*r,.62*r);c.lineTo(0,r*.35);c.lineTo(-r*.38,.62*r);c.closePath()
  c.fillStyle=ink;c.fill()
  c.restore()
}
function eastDirectory(c,points,a){
  const near=points.filter(([code])=>code[0]!=='E'),gate=points.filter(([code])=>code[0]==='E')
  // 索引は上下で配置が異なる。右下に全体図のうちの位置を示す小図。
  eastIndex(c,near,582,178,305,409,2)
  eastScale(c,747,695,a,15)
  eastIndex(c,gate,582,767,196,229,1)
  c.save()
  c.beginPath();c.rect(780,757,108,235);c.clip()
  c.translate(818,829);c.rotate(a);c.scale(.128,.128)
  buildings(c)
  c.strokeStyle='#b43646';c.lineWidth=11;c.strokeRect(64,-271,518,330)
  c.restore()
}
// East-015。緑・緑・青の右端に番号、左端に黒い頭のある三欄。
// 各行の字面は読めない。施設名と採番は会場台帳、同色内の順は番号順での復元。
function entryDirectory(c,a){
  const byZone=k=>catalog.filter(([code])=>code[0]===k)
  const p=byZone('P'),middle=Math.ceil(p.length/2)
  function column(items,x,y,w,h,tiny=false){
    const step=h/items.length
    const size=tiny?8.8:Math.min(9.2,step*.52)
    for(const [j,[code,name]] of items.entries()){
      const v=y+step*(j+.5),t=tones[code[0]]
      mark(c,x+2.4,v,2.45,'#434249')
      const right=x+w-11
      pill(c,right,v,20,9.8,t)
      text(c,code,right,v+.25,7.6,'center','#fff',18)
      const chars=Array.from(name),room=w-31
      // 行間に余裕のある長い館名だけを折り返す。
      if(chars.length*size>room&&step>=15){
        const cut=Math.ceil(chars.length/2)
        text(c,chars.slice(0,cut).join(''),x+7,v-3.85,7.6,'left',ink,room)
        text(c,chars.slice(cut).join(''),x+7,v+3.85,7.6,'left',ink,room)
      }else text(c,name,x+7,v,size,'left',ink,room)
    }
  }
  const groups=[p.slice(0,middle),p.slice(middle),byZone('C')]
  for(const [j,items] of groups.entries()){
    const left=594+j*98
    column(items,left,194,92,370)
    if(j)line(c,left-3,193,left-3,564,.75,'#c8c3bf')
  }
  eastScale(c,757,690,a,16)
  const gate=byZone('E')
  for(let j=0;j<3;j++)column(gate.slice(j*4,j*4+4),593+j*73,777,71,184,true)
  // 右下の位置図。枠は左の地図の実際の切り取り範囲を同一の向きで縮小。
  c.save()
  c.beginPath();c.rect(811,749,78,212);c.clip()
  const k=.078,ox=836,oy=887
  c.translate(ox,oy);c.scale(k,k)
  c.save();c.rotate(a);buildings(c,true);c.restore()
  const f=Math.cos(a),s=Math.sin(a)
  const px=506.32*f+129.79*s,py=506.32*s-129.79*f
  c.strokeStyle='#b43646';c.lineWidth=12
  c.strokeRect(px+(5-320)/1.778,py+(5-784)/1.778,563/1.778,1014/1.778)
  c.restore()
}
// 施工者記録151のリング下の全体図、空の広場、協会 Hikari-23 で共通する北上の版。
// 位置の決まった印刷物は875×594の計測座標。施設の点と現在地は会場座標から投影。
function land(c){
  c.save()
  c.translate(5,6);c.scale(886/875,612/594)
  const paint=(p,fill,edge=false)=>{
    const path=new Path2D(p)
    c.fillStyle=fill;c.fill(path)
    if(edge){c.lineWidth=2.2;c.strokeStyle='#fff';c.stroke(path)}
  }
  paint('M0 190L47 35L69 28L118 38L39 196L347 306L610 519L551 595H0Z','#b2cfe5')
  paint('M0 403Q11 373 56 399Q91 416 101 411Q113 424 170 424Q187 434 210 448Q231 480 248 485Q269 505 290 535Q310 535 341 594H0Z','#f6f5f5')
  paint('M256 115L359 0H443L363 120L305 185L180 246L123 222L205 128Z','#b6bac7')
  paint('M34 213L160 21Q165 10 179 19L209 39L157 121Q201 136 177 154L160 151L132 228L97 248Z','#d0e5ae',true)
  paint('M93 238L169 300L239 310L233 341L190 404L287 437L319 322L469 227L478 194L360 163L299 239L255 276L163 244L131 224L167 168L158 163L118 231L169 272L237 289L209 291L171 285Z','#9cbeef',true)
  paint('M462 200L641 251L696 227L787 299L681 419L649 429L659 476L627 546L495 504L566 387L529 270Z','#f8c4b6',true)
  paint('M297 316Q372 210 549 283L555 310L428 312L391 333Z','#87d3f0')
  paint('M290 316L404 327L411 413L326 448L282 404Z','#f9c484')
  paint('M399 318L408 300L473 298L478 369L404 376Z','#bacc81')
  paint('M396 384L448 343L466 372L451 472L383 467Z','#dba8c5')
  paint('M475 308L584 314L573 449L510 509L425 480Z','#91cfae')
  paint('M303 425L515 502Q443 575 303 425Z','#b1d4ea')
  c.beginPath()
  for(const [x,y] of [[167,15],[213,42],[135,226],[192,260],[250,273],[322,217],[357,163],[681,243],[698,222],[786,296],[689,416],[628,547],[489,514],[280,433],[194,405],[244,313],[174,303],[34,217],[167,15]])c.lineTo(x,y)
  c.strokeStyle='#656566';c.lineWidth=1;c.setLineDash([2,2]);c.stroke()
  c.restore()
}
function signSymbol(c,i,x,y){
  c.save()
  c.translate(x,y)
  if(i===0){
    mark(c,0,0,5.1,'#dc2023')
    mark(c,0,-2.2,2.25,'white')
    mark(c,.4,-2.65,1.23,'#095cbb')
  }else{
    if(i<3)mark(c,0,0,5,ink)
    else{c.fillStyle=ink;c.fillRect(-5,-5,10,10)}
    c.fillStyle='white'
    if(i===1){
      for(const j of [-1,1]){
        mark(c,j*1.65,-2.55,.84,'white')
        c.fillRect(j*1.65-1,-1.36,2,3.42)
        c.fillRect(j*1.65-.56,2,1.12,1.77)
      }
    }else if(i===2){
      c.fill(new Path2D('M-3 2L0 -3L3 2Z'))
      c.fillStyle=ink;c.fillRect(-.62,.14,1.21,2.12)
    }else if(i===3||i===4){
      for(const j of [-1.66,1.66]){
        c.beginPath();c.arc(j,1.98,1.51,0,Math.PI*2);c.strokeStyle='white';c.lineWidth=.69;c.stroke()
      }
      if(i===3)mark(c,-.77,-2.5,.87,'white')
      line(c,-2,1.7,.95,-1.53,.89,'white');line(c,.93,-1.6,1.83,1.93,.76,'white')
    }else{
      c.beginPath();c.roundRect(-3.47,-2.72,6.94,5.6,1.1);c.fill()
      c.fillStyle=ink;c.fillRect(-2.7,-1.97,5.42,2.5)
      for(const j of [-2,2])mark(c,j,1.62,.61,ink)
      if(i===6)text(c,'TAXI',0,-3.57,2,'center','#fff')
    }
  }
  c.restore()
}
function legend(c){
  const lines=[
    ['現在地','You Are Here'],['トイレ','Toilets'],['休憩所','Rest Area'],
    ['障害者用駐車場','Accessible Parking'],['自転車駐車場','Bicycle Parking'],
    ['バス乗降場','Bus Stop'],['タクシー乗降場','Taxi Stop'],['夢洲駅','Yumeshima Station']
  ]
  for(const [i,[ja,en]] of lines.entries()){
    const y=470+i*14.5
    signSymbol(c,i,22,y)
    text(c,ja,29,y-2,5.7,'left',ink,60)
    text(c,en,29,y+3.5,4,'left',ink,60)
  }
  for(const [i,id] of Array.from('LCSPEWXF').entries()){
    const x=i<4?91:178,y=527+(i%4)*14.6
    c.fillStyle=light[id];c.fillRect(x,y-5,14,10)
    mark(c,x,y,5,tones[id]);text(c,id,x,y+.36,6.8,'center','#fff')
    text(c,zones[id][0],x+16,y-2.35,5.4,'left',ink,62)
    text(c,zones[id][1],x+16,y+3.4,3.88,'left',ink,62)
  }
  c.save();c.setLineDash([1,2]);line(c,85,512,102,512,1.4,ink);c.restore()
  mark(c,101,497,5,ink);mark(c,101,497,4.31,'white');text(c,'e Mover',101,497,2.2)
  for(const [i,t] of ['e Mover','e Mover走行ルート'].entries()){
    text(c,t,109,495+15*i,5.7,'left')
    text(c,i?'e Mover Route':'e Mover',109,501+15*i,4,'left')
  }
  line(c,17,592,259,592,.67,ink)
  for(let i=0;i<5;i++){
    const x=17+50*i
    if(!i){
      for(let j=0;j<4;j++)line(c,x+12.5*j,592,x+12.5*j+6.25,592,2.45,ink)
    }else if(i%2)line(c,x,592,x+50,592,2.45,ink)
    text(c,100*i+'m',x,599,4.35)
  }
  text(c,'500m',267,599,4.35);line(c,259,592,267,592,.67,ink)
  mark(c,281,592,8.8,ink);mark(c,281,592,8.08,'#fff')
  text(c,'N',281,581,4.48)
  c.fillStyle=ink;c.fill(new Path2D('M281 583L279.7 600L282.3 600Z'))
}
function fullMapWords(c,badges=true){
  c.save()
  const duo=(j,e,x,y,s,fill=ink)=>{
    text(c,j,x,y,s,'center',fill)
    text(c,e,x,y+s*.87,s*.68,'center',fill)
  }
  const edge=(ja,en,x,y,col)=>{
    c.save()
    c.strokeStyle=col;c.lineWidth=2.4;c.lineJoin='round'
    text(c,ja,x,y,14.5);c.strokeText(ja,x,y);text(c,ja,x,y,14.5,'center','#fff')
    text(c,en,x,y+15,11);c.strokeText(en,x,y+15);text(c,en,x,y+15,11,'center','#fff')
    c.restore()
  }
  edge('東ゲート','East Gate',745,307,'#c13432')
  edge('西ゲート','West Gate',193,250,'#2861b8')
  duo('夢洲第1交通ターミナル','Yumeshima Transportation Terminal 1',251,211,7.4)
  duo('夢洲第2交通ターミナル','Yumeshima Transportation Terminal 2',359,94,7.4)
  duo('夢洲障害者用駐車場','Yumeshima Accessible Parking',829,273,6.5)
  duo('夢洲自転車駐車場','Yumeshima Bicycle Parking',845,238,6.5)
  for(const [i,x,y] of [[5,251,197],[5,359,79],[7,710,248],[3,817,259],[4,845,223],[6,290,254],[1,104,157],[1,336,276],[1,493,317],[1,527,492],[1,400,479],[1,285,421],[2,329,386],[2,283,434]])signSymbol(c,i,x,y)
  duo('夢洲駅','Yumeshima Stn.',710,256,5)
  text(c,'大屋根リング  Grand Ring',465,253,7)
  duo('ウォータープラザ','Water Plaza',423,515,7.6)
  for(const [z,x,y] of [['L',119,181],['W',261,296],['C',441,294],['E',673,356],['P',529,414],['F',450,353],['X',425,484],['S',370,386]]){
    mark(c,x,y,11.2,'#fff');mark(c,x,y,10.57,tones[z]);text(c,z,x,y+.5,13.9,'center','#fff')
  }
  legend(c)
  if(badges)mapBadges(c)
  c.restore()
}
function present(c,px,py,x,y){
  const red='#d82022'
  line(c,px,py,x,y+20,4.2,'#fff');line(c,px,py,x,y+20,2.92,red)
  c.fillStyle='#fff';c.fillRect(x-39,y-22,78,44)
  c.fillStyle=red;c.fillRect(x-38,y-21,76,42)
  text(c,'あなたは',x,y-10,9.25,'center','#fff')
  text(c,'ここにいます',x,y+1.5,9.25,'center','#fff')
  text(c,'You Are Here',x,y+13,6.34,'center','#fff')
  mark(c,px,py,10.64,'#fff');mark(c,px,py,9.61,red)
  mark(c,px,py-3.3,4.52,'#fff');mark(c,px+.52,py-4,2.49,'#0b459c')
}

function parkPlan(c,nav,full,south=false,hikari=false,east=false,statue=false,pole02=false,groundPlaza=false,westFull=false,plaza=null){
  const [left,top,w,h]=full?[5,6,886,612]:[5,5,563,1014]
  // 全体図と周辺図は方位が違う。光の広場の周辺図のみ、広場と森の並びを Hikari-27 に合わせる。
  const gateFull=full&&east&&!statue&&!pole02
  const wide=full&&(!east||gateFull)
  const a=wide?0:groundPlaza?-1.86076:statue?(full?-.19:1.38):east?(full ? .25:1.332):hikari?Math.PI-1.183201:0,cs=Math.cos(a),sn=Math.sin(a)
  const [tx,tz,scale]=wide?[453,401,.505]:groundPlaza?[250+(230.3653*cs-137.2803*sn)*1.64,559+(230.3653*sn+137.2803*cs)*1.64,1.64]:statue?(full?[493,346,.548]:[279-(399.186*cs+105.081*sn)*1.68,703-(399.186*sn-105.081*cs)*1.68,1.68]):east?(full?[432,379,.44]:[320-(506.32*cs+129.79*sn)*1.778,784-(506.32*sn-129.79*cs)*1.778,1.778]):hikari?[267,226,1.367]:south?[566,275,1.274]:[297,585,1.274]
  c.save()
  c.beginPath()
  c.rect(left,top,w,h)
  c.clip()
  c.fillStyle='#e0e3e6'
  c.fillRect(left,top,w,h)
  if(wide)land(c)
  c.translate(tx,tz)
  if(hikari||east||groundPlaza)c.rotate(a)
  c.scale(scale,scale)
  const atEntry=east&&!statue
  if(!wide){
    // 全体案内と同じ水辺の境界、建物外形を使用。
    c.beginPath()
    for(const [x,z] of [[-652,12],[359,307],[129,639],[-393,598]])c.lineTo(x,z)
    c.closePath()
    c.fillStyle='#c1dbea'
    c.fill()
    if(atEntry){
      // 色の広がりは会場の実測外形から作る。架空の区画境界を引かない。
      mark(c,0,0,320,'#f4efe4')
      c.save()
      c.lineJoin='round'
      for(const [zone,...parts] of outlines){
        if(!light[zone])continue
        c.beginPath()
        for(const path of parts){
          c.moveTo(path[0]/2,path[1]/2)
          for(let j=2;j<path.length;j+=2)c.lineTo(path[j]/2,path[j+1]/2)
          c.closePath()
        }
        c.strokeStyle=light[zone]+'65'
        c.lineWidth=zone==='E'?28:19
        c.stroke()
      }
      c.restore()
    }else mark(c,0,0,320,'#f4efe4')
    const {plan,texture}=nav.park
    const [ox,oz]=plan.origin,[sw,sd]=plan.span
    const pixels=texture.image.data
    // 既存の地形の水域と植生の区分を読み、印刷図の色に置き換える。
    for(let v=0;v<sd;v+=2)for(let u=0;u<sw;u+=2){
      const i=(Math.round(u*plan.scale)+texture.image.width*Math.round(v*plan.scale))*4
      if(pixels[i+2]<79)continue
      c.fillStyle=pixels[i+3]&7?'#9fc8da':pixels[i+1]>113?'#eee9d7':pixels[i]>67?'#a3c28d':'#d5e5bc'
      c.fillRect(ox+u,oz+v,2.4,2.4)
    }
    c.beginPath()
    c.ellipse(-28.54,68.55,14.35,30.2,.3062,0,Math.PI*2)
    c.fillStyle='#dfd2e1'
    c.fill()
    if(atEntry){
      // 森の池。地表データの輪郭があるときだけ描く。
      for(const [,edge] of plan.pools||[]){
        c.beginPath()
        for(const [u,v] of edge)c.lineTo(u,v)
        c.closePath();c.fillStyle='#92bdd9';c.fill()
      }
    }
  }
  buildings(c,east||groundPlaza||wide)
  if(atEntry){
    c.strokeStyle='#8c8387';c.lineWidth=full?3.2:1.45
    for(const radius of [307,338]){
      c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke()
    }
  }
  c.restore()
  const project=(x,z)=>[tx+(x*cs-z*sn)*scale,tz+(x*sn+z*cs)*scale]
  const [px,pz]=plaza?project(plaza.x,plaza.z):westFull?project(-600.791,-240.955):groundPlaza?project(-230.3653,-137.2803):pole02?project(-312.7177,71.6324):statue?project(399.186,-105.081):east?project(506.32,-129.79):hikari?project(251.594915,-86.962892):south?project(-58.939,144.993):project(-13.13,31.173)
  const points=((east&&!gateFull)||groundPlaza?catalog:guide).map(([code,name,x,z])=>[code,name,...project(x,z)])
    .filter(([, ,u,v])=>u>=left&&u<left+w&&v>=top&&v<top+h)
  if(wide){
    fullMapWords(c,!plaza||plaza.app)
    const [mx,my]=plaza?plaza.tag:westFull?[150,345]:gateFull?[766,351]:hikari?[649,213]:south?[608,556]:[327,513]
    const keep=[[mx,my,42,24],[153,534,143,72],[746,314,42,20],[193,256,42,20],
      [450,251,51,7],[423,517,33,11],[824,521,46,72],[681,571,49,22],[768,61,91,40],[352,90,42,13],[252,210,56,14],
      ...[[119,181],[261,296],[441,294],[673,356],[529,414],[450,353],[425,484],[370,386]].map(([x,y])=>[x,y,12,12])]
    for(let n=1;n<15;n++)keep.push([px+(mx-px)*n/15,pz+(my+20-pz)*n/15,2.5,5.4])
    labels(c,points,7,9,889,612,px,pz,6.92,keep)
    present(c,px,pz,mx,my)
    zoneIndex(c,tones,text,pill,mark,line)
  }else if(full){
    const mini=pole02?[216,342]:[759,397]
    line(c,px,pz,...mini,3,'#ca2140')
    labels(c,points,6,6,889,616,px,pz,8.3,[[mini[0],mini[1]+18,54,32]])
    here(c,...mini,88)
    mark(c,px,pz,5,'#ca2140')
    line(c,8,620,888,620,2,'#b3b1ac')
    {
      if(statue)eastScale(c,716,57,a,17)
      else{
        // 全体図右上の赤い方位環。右端の識別符号の内容は保留。
        eastScale(c,711,63,a,20)
        c.strokeStyle='#b63b53';c.lineWidth=5
        c.beginPath();c.arc(711,63,23,0,Math.PI*2);c.stroke()
      }
      if(statue)eastIndex(c,catalog,17,636,865,371,7)
      else{
      // RL-mid143。2番柱の8列と独立した左欄。東口の2基の全体図は9列。
      line(c,107,636,107,991,1.1,'#b3b1ac')
      eastIndex(c,catalog,119,634,767,365,8,true)
      }
    }
  }else{
    labels(c,points,6,6,560,1010,px,pz,12,[])
    here(c,px,pz,south?76:78)
    line(c,568,5,568,1018,2,'#b3b1ac')
    if(groundPlaza)daichiIndex(c,points,a)
    else if(statue)eastDirectory(c,points,a)
    else if(east)entryDirectory(c,a)
    else table(c,points,578,18,312,929,2)
  }
}
// 支給の正面写真と会期の両側面の点色に基づく、下段の図記号。細字は含めない。
function information(c,other,atGate=false){
  mark(c,224,175,94,ink)
  mark(c,224,175,84,paper)
  mark(c,224,128,14,ink)
  c.fillStyle=ink
  c.fillRect(212,153,24,73)
  c.fillRect(200,152,36,8)
  c.fillRect(200,222,48,8)
  c.save()
  c.translate(224,682)
  if(atGate){c.translate(0,other?-18:-21);c.scale(other?1.04:.87,1.03)}
  else if(other)c.rotate(-.18)
  c.strokeStyle='#0557b2'
  c.lineCap='round'
  function arc(x,y,a,b,u,v,width){
    c.lineWidth=width
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(a,b,u,v)
    c.stroke()
  }
  arc(0,68,28,111,0,157,73)
  if(atGate){
    // xDMGTCfOWek 132.55秒。2基の左面で手と足の形が違う。
    if(other){
      arc(0,142,-15,171,-87,168,38)
      arc(6,143,50,178,87,163,37)
      arc(-19,78,-75,63,-96,96,24)
      arc(20,79,76,78,93,99,24)
    }else{
      arc(-8,152,-32,165,-40,227,39)
      arc(12,150,34,174,33,228,38)
      arc(-22,78,-73,83,-59,147,25)
      arc(15,78,71,74,61,144,25)
    }
  }else if(other){
    arc(-2,152,-40,184,-92,172,36)
    arc(0,157,64,179,75,146,35)
    arc(9,83,42,115,98,84,24)
  }else{
    arc(-6,156,-22,183,-24,216,36)
    arc(16,156,38,187,32,216,35)
    arc(24,85,59,118,93,92,24)
  }
  if(!atGate)arc(-27,82,-70,107,-95,76,24)
  mark(c,25,128,13,'#c72b40')
  mark(c,25,128,8,'#fff')
  mark(c,23,128,4,'#1459ac')
  mark(c,0,0,78,'#0753af')
  for(const [x,y,r,eye] of [[-80,5,36,0],[-73,-39,32,1],[-35,-68,31,0],[0,-88,33,1],[38,-59,37,0],[71,-33,36,0],[82,9,38,1],[73,52,31,0],[29,68,25,1],[-6,68,22,0],[-42,66,32,1],[-76,38,27,0]]){
    mark(c,x,y,r,'#cf2441')
    if(eye){
      mark(c,x+1,y,r*.57,'#faf9f6')
      mark(c,x,y+3,r*.26,'#1554a5')
    }
  }
  c.strokeStyle='#fcfaf3'
  arc(-25,9,0,37,25,10,8)
  c.restore()
}
export function parkDirectory(nav,frame){
  const [page,c]=plate(2048,2048,frame)
  for(const [x,y,w,h,kind]of [[0,0,896,1024,0],[896,0,448,1024,1],[0,1024,896,1024,2],[896,1024,448,1024,3],[1344,0,448,1460,4],[1344,1460,282,564,5]]){
    if(frame&&(frame[0]>=x+w||frame[1]>=y+h||frame[0]+frame[2]<=x||frame[1]+frame[3]<=y))continue
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(kind<4){
      if(kind%2)information(c,kind===3)
      else parkPlan(c,nav,kind===2)
    }else if(kind===4){
      mark(c,224,164,89,'#795685')
      text(c,'X',224,164,97,'center',paper)
      for(const [i,s]of Array.from('いのちパーク').entries()){
        c.save()
        c.translate(251,333+90*i)
        if(s==='ー')c.rotate(Math.PI/2)
        text(c,s,0,0,78)
        c.restore()
      }
      c.save()
      c.translate(156,296)
      c.rotate(Math.PI/2)
      text(c,'Inochi Park',0,0,48,'left')
      c.restore()
    }else{
      c.fillStyle='#e6e7f5'
      c.fillRect(0,0,w,h)
      mark(c,235,525,180,'#c8e8cf')
      mark(c,192,-68,117,'#5aafce')
      mark(c,-25,7,92,'#8ec5f4')
      mark(c,179,303,194,'#b6a9d8')
      mark(c,333,360,98,'#40acbd')
      mark(c,98,261,53,'#edeaf4')
      mark(c,89,236,28,'#0466d5')
      mark(c,61,607,88,'#074db3')
    }
    c.restore()
  }
  return page
}

// Inochi-32・35。南の手前は全体案内。向こうは周辺案内で、左右は情報マーク。
export function southDirectory(nav,frame){
  const [page,c]=plate(2048,2048,frame)
  for(const [x,y,w,h,k] of [[0,0,896,1024,0],[896,0,448,1024,1],[0,1024,896,1024,2],[896,1024,448,1024,3]]){
    if(frame&&(frame[0]>=x+w||frame[1]>=y+h||frame[0]+frame[2]<=x||frame[1]+frame[3]<=y))continue
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(k%2)information(c,k===3)
    else parkPlan(c,nav,k===0,true)
    c.restore()
  }
  if(frame&&frame[0]<1344)return page
  c.save()
  c.translate(1344,0)
  mark(c,224,165,91,'#43414b')
  c.fillStyle=paper
  for(const x of [190,258]){
    mark(c,x,118,10,paper)
    c.fillRect(x-12,134,24,49)
    c.fillRect(x-22,136,6,41)
    c.fillRect(x+16,136,6,41)
    c.fillRect(x-11,179,8,39)
    c.fillRect(x+3,179,8,39)
  }
  c.beginPath()
  c.moveTo(258,134)
  c.lineTo(278,190)
  c.lineTo(238,190)
  c.fill()
  for(const [j,v] of Array.from('トイレ').entries())text(c,v,250,333+90*j,78)
  // 4K散策 xDMGTCfOWek 3141.3秒。西の同型標に見える英字。
  c.save()
  c.translate(154,291)
  c.rotate(Math.PI/2)
  text(c,'Toilets',0,0,49,'left',ink,203)
  c.restore()
  c.restore()
  // 白い分別箱のうち、判読した図記号だけを描く。表示のない箇所にラベルを推定しない。
  const dark='#282c35'
  const shape=(d,filled=false)=>{
    const p=new Path2D(d)
    if(filled)c.fill(p)
    else c.stroke(p)
  }
  for(let j=0;j<5;j++){
    c.save()
    c.translate(1440+(j%3)*208,1591+Math.floor(j/3)*213)
    c.fillStyle='#e5e6e8'
    c.fillRect(-94,-94,188,188)
    c.lineJoin='round'
    c.lineCap='round'
    c.fillStyle=c.strokeStyle=dark
    c.lineWidth=8
    if(!j){
      shape('M-23 -45V46M-37 -45V-26Q-37 -12 -23 -12Q-9 -12 -9 -26V-45')
      shape('M24 -44C6 -44 5 -7 19 0V45H28V0C43 -8 42 -44 24 -44Z',true)
    }else if(j<3){
      shape('M-2 -47C8 -25 -21 -21 -16 1Q-29 -5 -28 -18C-50 11 -28 38 -3 38C28 41 45 4 19 -16Q19 -4 12 -3C18 -25 8 -39 -2 -47Z',true)
      c.fillStyle=paper
      shape('M-1 -3C8 12 17 26 -1 29C-19 24 -7 8 -1 -3Z',true)
      if(j===2){
        c.beginPath()
        c.arc(0,0,57,0,2*Math.PI)
        c.stroke()
        shape('M-42 -39L42 39')
      }
    }else{
      shape('M16 -49H33V-27L41 -15V44H8V-15L16 -27Z')
      if(j===3)shape('M-44 -21H-12V43H-44ZM-44 -12H-12')
    }
    c.restore()
  }
  // 隣の銀色の箱の正面で色の確認できた領域。文字と小さな図柄は不明。
  c.save()
  c.translate(1898,160)
  mark(c,0,0,98,'#bf425b')
  c.fillStyle='#62b7cc'
  c.beginPath()
  c.arc(0,0,98,.74,Math.PI+.74)
  c.fill()
  mark(c,0,0,74,'#d6e0e2')
  c.restore()
  return page
}

// Inochi-32。提供写真にもある案内図記号の色形、会期写真の色分布をもとに作図。
// 銘文や鍵穴など現地で同定できない細部は加えない。
export function parkCover(){
  const [page,c]=plate(512,512)
  const blue='#53a0df',red='#d34365',edge='#3d4558',cream='#e4e3e1'
  c.translate(256,256)
  c.fillStyle=edge
  c.fillRect(-256,-256,512,512)
  mark(c,0,0,251,'#73849c')
  mark(c,0,0,246,'#5c667e')
  mark(c,0,0,189,edge)
  mark(c,0,0,185,cream)
  for(const [a,b,k]of [[2.45,4.6,blue],[4.82,7.08,red]]){
    c.strokeStyle=k
    c.lineWidth=45
    c.beginPath()
    c.arc(0,0,215,a,b)
    c.stroke()
  }
  for(const [x,y,r]of [[-129,-84,15],[-137,-14,11],[-155,35,15],[-103,55,11],[-108,103,14],[-66,-148,9],[93,-120,12],[90,100,14],[144,64,8]]){
    mark(c,x,y,r,edge)
    mark(c,x,y,r-2,blue)
  }
  function path(d,fill){
    const a=new Path2D(d)
    c.strokeStyle=edge
    c.lineWidth=5
    c.stroke(a)
    c.fillStyle=fill
    c.fill(a)
  }
  path('M35 -80Q103 -74 149 -94Q154 -120 164 -115T168 -105Q177 -129 184 -115T177 -88Q149 -68 115 -61L185 -59Q197 -101 222 -94Q237 -84 219 -76L207 -51Q224 -47 234 -57T245 -46Q243 -31 217 -14C193 21 161 30 109 23Q137 56 122 71T106 61Q105 44 93 49T91 37L40 10Z',blue)
  c.save()
  c.translate(0,-44)
  mark(c,0,0,81,blue)
  for(const [x,y,r,j] of [[-76,-32,29,1],[-46,-66,32,0],[-8,-78,27,0],[38,-74,32,1],[66,-43,29,0],[67,-6,26,0],[63,29,31,1],[25,51,27,0],[-8,66,31,1],[-50,48,31,0],[-69,21,22,0],[-78,-1,29,1]]){
    mark(c,x,y,r+2,edge)
    mark(c,x,y,r,red)
    if(j){
      mark(c,x,y,r*.58,edge)
      mark(c,x,y,r*.51,cream)
      mark(c,x+3,y-2,r*.24,'#2985c4')
    }
  }
  path('M-27 -12Q-6 -3 9 -22Q46 6 20 27Q-14 27 -27 -12Z',cream)
  c.restore()
  for(const [j,s]of ['EXPO','2025'].entries()){
    for(const [i,v]of Array.from(s).entries()){
      text(c,v,i*34-53,99+j*41,40,'center',edge)
      text(c,v,i*34-53,99+j*41,37,'center',j?blue:red)
    }
  }
  return page
}

// 06OC95893B の二つの筐体。地図の細字・下段の細い案内は判読できた範囲に限定。
export function hikariDirectory(nav,frame){
  const [page,c]=plate(2048,2048,frame||[0,0,2048,2048,.5])
  for(const [x,y,w,h,k] of [[0,0,896,1024,0],[896,0,448,1024,1],[0,1024,896,1024,2],[896,1024,448,1024,3]]){
    if(frame&&(frame[0]>=x+w||frame[1]>=y+h||frame[0]+frame[2]<=x||frame[1]+frame[3]<=y))continue
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(k%2)information(c,k===3)
    else parkPlan(c,nav,k===0,false,true)
    c.restore()
  }
  if(frame&&frame[0]<1344)return page
  // 06OC95893B/C。光の広場側板に残る測量色を4.5cm間隔の代表点で保持。
  // 会期写真は方向と色分類の照合に使用。写真・原画そのものは含めない。
  c.save()
  c.translate(1354,1490)
  c.clearRect(-4,-8,688,548)
  c.beginPath()
  c.moveTo(0,410);c.lineTo(678,18);c.lineTo(678,311)
  c.lineTo(473,428);c.lineTo(0,428);c.clip()
  const tones=['','#d02137','#0758bc','#eeeff2','#161c2a']
  const field=atob('Hx8fGAcoCCaDDEGDAYEEQgaKC4UdBC4FJkGCB0IBQwUjQweFEUIeBS0EKEEIQgFEBCMRQiIfDAUuAyoBYQVCAYIBQYQBIRUiHwsEMEIqA2IBQgWFEkMCIQwhAoEbBC8EKQMkBYQDIQkiAoIBQw8iAkMYBCxhBCEDKAImA4EFIgoiAYJDgRRBBSETBIErBSEEMQciCiUBJgNhCiEHJBEGKQUiAkEDMAUjCiwDYQhCCSUPBycKQQMwBCUJLQeCAUIKJg4KIYFCDycBJQUlCi0EQQOGCCaCDAqCQg8mAiYFJQktA0IEhwYngwoMgkQKJg8kCS8BQwWEByiECA9CCCEBJwtBBSEKMgIhYQ0oAYQHEEIHKQ9hASEKNWEDIQkpAoMGGCoLYQNiIQohgTNhJIIKJoECggYXKx44ggomggkXKwgoASEMNoEjCSWECRcrCCoMNYMkYgQjAYcIGCUBIguCKAyCMYItA4cDIQQaJQQhB4ECIQIlCYQnBiKELgGIAiMDHoEOIoEBJQmEASYJgjABhwMkAR2ECoEqCYQoCDIChUKBJQEfggMjBoYhDygHMwOEQwEiAWEBHwcjA4ciDSkFQQEzBIICgUEGHwgkAYgOKAZCATEKgQYfCSIBhwFCDCcIQoEvDIEGHwxBggVCCySDCjIEJYMGHwxBggODQQolggdhBIIpASYCJYQGHwxBgQSECSQBgw0iYS4DJIQGHwyCBkEKQQOECWICIgFiKgYhhgYfDoIEQQpBAkKCIQlkASECYgEmCIcGHxCBRQqCQoIKZROIBh8RgUUJgkGDC2EWhwcfE4FEB0GEDGIXhgcfFUMHQoJDBiEVYQiBAYIHHx8BRxhlCYMGHx9ChUMJIQKGEYQGHx9BAoVCCSOFIwqBBINBBh8fQQJDgUIKJIEhgiMJigYfHoFJCCFCLAeFA4IGHx+ECzMFhASCBh8fAoEoATkCIYIiCx8fBD8lgiMBRAUfHwU/JYIhgQFDBh8fBz8jhUMGHx8JPyKGQQYfHwssAzCHBWEfHwwlCiYCIQEmhQcfHxaCECKGBx8fFoYOhgcfHxaGB2ECYgKGBmEfHxeGA2EBYgFjAoYGYR8fGYQCZANhA4YHHx8bgQNkAWIDhwcfHx9jAWIDiAViHx8fYgFjA4kFYR8fHwFiAWIDiARhAh8fHwNjA4gEYx8fHwRiA4gHHx8fCYkDYx8fHwmJAmECYR8fHwqIA2IBHx8fC4YEYx8fHw2EBmEfHx8PggViHx8fEIEDYQJhHx8fE2QBHx8fFGQfHx8XYR8fHxdhHx8fGB8fHxg=')
  const factor=678/5.34
  // 黒い縦帯と交差する色の軌跡。側面写真の相対位置を局所座標に変換。
  // 点群では潰れる細線・小円は帯の繰返しと代表色から近似する。
  c.save()
  c.translate(-4.45*factor,433+.36*factor)
  c.scale(factor,-factor)
  c.beginPath()
  c.moveTo(4.56,.412)
  c.lineTo(8.21,.412)
  c.lineTo(9.795,1.33)
  c.lineTo(9.795,3.72)
  c.lineTo(4.56,.697)
  c.clip()
  for(let j=0;j<6;j++)rectBand(4.671+j*.87)
  function rectBand(x){
    c.fillStyle='#151c28'
    c.fillRect(x,0,.435,4)
  }
  c.restore()
  let pos=0
  for(let i=0;i<field.length;i++){
    const v=field.charCodeAt(i),count=v&31,t=v>>>5
    if(t&&t!==4)for(let j=0;j<count;j++){
      const u=(pos+j)%117,y=Math.floor((pos+j)/117)
      mark(c,(.05+.045*u)*factor,433-(.05+.045*y)*factor,t===1?2.28:t===2?3.68:4.47,tones[t])
    }
    pos+=count
  }
  c.save()
  c.translate((4.04-4.45)*factor,433+(.36-.413-521/152)*factor)
  c.scale(factor/152,factor/152)
  c.beginPath()
  c.moveTo(91,521);c.lineTo(727,521);c.lineTo(872,437)
  c.lineTo(872,11);c.lineTo(91,462);c.clip()
  const red='#e22a40',blue='#057aba',ice='#ecefef',navy='#0e274c'
  c.lineCap=c.lineJoin='round'
  function flow(d,w,hue){
    c.strokeStyle=hue
    c.lineWidth=w
    c.stroke(new Path2D('M'+d))
  }
  function ring(x,y,r,col){
    mark(c,x,y,r+1,navy)
    mark(c,x,y,r,col)
    mark(c,x,y,r*.57,ice)
    mark(c,x,y,r*.31,col===blue?navy:blue)
  }
  flow('96 498 Q154 460 157 527 M124 459 L184 512 M231 398 L269 501 M273 405 L234 523 M381 517 Q411 471 396 415 M489 312 Q575 365 491 450',9,red)
  flow('222 458 Q275 505 285 465 M367 325 Q448 281 406 371 M499 465 Q586 561 666 449 M805 204 Q823 224 813 248',10,blue)
  flow('111 474 Q210 508 269 431 T253 525 M292 501 C379 487 345 444 416 414 M350 480 Q383 456 424 482 M492 367 C536 319 570 424 506 429 M486 497 C569 524 607 416 689 427 M793 262 C694 357 889 363 784 427',4.6,ice)
  // 上下の帯で色、太さ、間隔が変わる。
  for(let j=0;j<25;j++){
    const t=j/24,x=530+239*t,y=224-29*t-21*Math.sin(6.28*t+.53)
    mark(c,x,y,10,'#932040')
    mark(c,x+2,y-1,9,red)
    mark(c,x+4,y-5,2.6,ice)
  }
  for(let j=0;j<16;j++){
    const t=j/15,x=535+122*t,y=471-54*t-41*Math.sin(3*t)
    mark(c,x,y,9,red)
    mark(c,x+2,y-1,4.6,j%3===0?ice:'#a81b38')
  }
  for(let j=0;j<37;j++){
    const t=j/36,x=245+491*t,y=369-67*t-59*Math.cos(t*12.6+1.46)
    ring(x,y,5+4*Math.sin(6*t)**2,j%5===1?blue:ice)
  }
  for(let j=0;j<23;j++){
    const t=j/22,x=738+105*t+12*Math.sin(16*t),y=494-104*t+18*Math.sin(12*t)
    ring(x,y,7+3*Math.sin(13*t),j%2?blue:red)
  }
  for(const [x,y,r] of [[143,466,13],[184,434,14],[221,433,8],[263,398,16],[290,496,9],[340,470,15],[381,421,11],[407,392,13],[419,510,10],[455,477,10],[487,312,10],[535,291,21],[561,357,9],[580,268,15],[636,420,11],[661,463,20],[685,345,35],[708,395,11],[730,277,10],[767,372,9],[782,319,12],[788,262,9],[844,369,10]])
    ring(x,y,r,x%3?red:blue)
  c.restore()
  c.restore()
  c.save()
  c.translate(1803,1092)
  text(c,'ゆきかう',29,33,26,'left','#a62739')
  text(c,'稲葉 秀樹',29,61,18,'left','#228196')
  text(c,'Emerging around',29,134,20,'left','#a62739')
  text(c,'Hideki Inaba',29,159,15,'left','#228196')
  c.restore()
  c.translate(1344,0)
  for(const [i,ch] of Array.from('光の広場').entries())text(c,ch,256,119+90*i,78)
  c.translate(156,86)
  c.rotate(Math.PI/2)
  text(c,'Light Plaza',0,0,49,'left')
  return page
}

// 東ゲート内・公式108-3、108-4。全体図と東側拡大図で別の縮尺、両面とも現在地は東ゲート内。
// 地図は施設外形から再作図。小さい掲示類の読めない本文は枠だけにする（未確認）。
export function statuePage(nav,kind,ratio=1){
  const side=kind==='案内記号'
  const [page,c]=plate((side?448:896)*ratio,1024*ratio)
  c.scale(ratio,ratio)
  if(side)information(c,false,true)
  else parkPlan(c,nav,kind==='全体',false,false,true,true)
  return page
}
export function entryPage(nav,width,frame){
  const [page,c]=plate(width,Math.round(width/2),frame)
  if(!frame)c.scale(width/2560,width/2560)
  for(const [x,y,f] of [[0,0,0],[900,0,1],[1800,0,2],[2180,0,3]]){
    if(frame&&x!==frame[0])continue
    c.save()
    c.translate(x,y)
    if(f>=2){c.scale(376/448,1);information(c,f===3,true)}
    else parkPlan(c,nav,f===0,false,false,true)
    c.restore()
  }
  if(frame)return page
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  // 移動式の縦看板2枚、左の3枚の掲示と右の赤い下帯。
  c.save()
  c.translate(1880,1030);c.rotate(Math.PI/2);c.scale(246/287,1);c.translate(-2254,-491)
  box(2254,491,287,600,'#41454e')
  for(const [x,y,w,h] of [[52,23,187,107],[76,148,137,163],[76,327,137,164]]){
    box(2247+x,484+y,w+14,h+14,'#23252c')
    box(2254+x,491+y,w,h,'#f5f4f2')
  }
  c.restore()
  box(0,1030,780,248,'#54505b')
  c.save()
  c.translate(780,1030)
  c.rotate(Math.PI/2)
  for(let i=0;i<24;i++){
    const y=52+i*24.5
    box(8,y+14,229,1.8,'#95959d')
  }
  box(0,653,248,127,'#be3336')
  c.restore()
  return page
}

// RL-mid03・04の両端、会期散策1085.093秒の広い面。向きを変えても文字は正立。
export function mapAt77(face,park,ratio=1){
  const wide=face===0
  const [page,c]=plate(wide?860:448,1024,[0,0,wide?860:448,1024,ratio])
  const angle=wide?Math.PI-.817:-Math.PI/2-.817+(face<0?Math.PI:0)
  const scale=wide?1.57:1.55,co=Math.cos(angle)*scale,si=Math.sin(angle)*scale
  const x=wide?395:face===1?127:321,y=wide?310:face===1?153:624
  const tx=x-221.04*co+232.47*si,tz=y-221.04*si-232.47*co
  const l=wide?215:6,t=6,r=wide?651:442,b=wide?1018:805
  c.save()
  c.beginPath();c.rect(l,t,r-l,b-t);c.clip()
  c.transform(co,si,-si,co,tx,tz)
  c.fillStyle='#f0d7dc';c.fillRect(-900,-900,1800,1800)
  // 会場全体図と同一の水際。東側の岸とリング内側の区分を分離。
  c.beginPath()
  for(const [u,v] of [[-652,12],[359,307],[129,639],[-393,598]])c.lineTo(u,v)
  c.closePath();c.fillStyle='#accce3';c.fill()
  mark(c,0,0,321,'#c3e0d6')
  // 516-3の左下、515-3の右上。地図の方位に合わせて森の園路と池も反転する。
  if(!wide&&park?.texture?.image?.data){
    const {origin:[ox,oz],span:[sw,sd],scale:k,pools}=park.plan
    const {data,width}=park.texture.image
    // ほかの会場地図と同じ地表区分。地図に入る部分だけを印刷する。
    for(let v=0;v<sd;v+=2)for(let u=0;u<sw;u+=2){
      const gx=ox+u,gz=oz+v,px=tx+co*gx-si*gz,py=tz+si*gx+co*gz
      if(px<l-6||px>r+6||py<t-6||py>b+6)continue
      const i=4*(Math.round(u*k)+Math.round(v*k)*width)
      if(data[i+2]<79)continue
      c.fillStyle=data[i+1]>113?'#f4f1de':data[i]>67?'#9fc182':'#d5e5bc'
      c.fillRect(gx,gz,2.4,2.4)
    }
    c.fillStyle='#9fc8da'
    for(const [,edge] of pools){
      c.beginPath()
      for(const [u,v] of edge)c.lineTo(u,v)
      c.closePath();c.fill()
    }
  }
  // 東側の円形施設と通り。周辺棟の外形は会場台帳を使用。
  buildings(c,true)
  c.strokeStyle='#96aabd';c.lineWidth=1.4
  c.beginPath();c.arc(0,0,322,0,Math.PI*2);c.stroke()
  c.restore()
  const points=catalog.map(([code,name,u,v])=>[code,name,tx+co*u-si*v,tz+si*u+co*v])
    .filter(([, ,u,v])=>u>l+2&&u<r-2&&v>t+2&&v<b-2)
  labels(c,points,l+2,t+2,r-2,b-2,x,y,12,[])
  here(c,x,y,wide?84:76)
  // 下部の小さい全体図も大きい図と同じ向き。赤い点だけは77番柱の測点。
  function inset(i,j,w,h){
    c.save();c.beginPath();c.rect(i,j,w,h);c.clip()
    c.translate(i+w/2,j+h/2);c.rotate(angle)
    const k=Math.min(w,h)/1160
    c.scale(k,k)
    buildings(c)
    mark(c,221.04,232.47,39,'#fff');mark(c,221.04,232.47,28,'#bd1942')
    c.restore()
  }
  if(wide){
    // 右上の行先。黄系の文字、緑の番号、黒丸内部は潰れているので空ける。
    line(c,791,236,833,236,5,ink)
    for(const dz of [-14,14])line(c,833,236,816,236+dz,5,ink)
    for(const [u,v,key] of [[690,294,'S'],[750,294,''],[810,294,'X'],[750,356,'L'],[810,356,'W']]){
      mark(c,u,v,25,key?tones[key]:'#b9ac56')
      if(key)text(c,key,u,v+1,29,'center','#fff',38)
    }
    pill(c,780,420,113,48,tones.P)
    text(c,'P',750,421,28,'center','#fff',34)
    for(const u of [768,815])mark(c,u,483,19,ink)
    line(c,680,630,833,630,1.5,'#b8b9bd')
    // 左下の二列。細字は同範囲の施設名から作図。
    table(c,points,14,747,192,249,2)
    inset(666,865,181,135)
  }else{
    line(c,6,807,442,807,1.6,'#a2a3a5')
    table(c,points,10,820,305,184,3)
    inset(317,833,128,164)
  }
  return page
}

// RL-mid152・153。長辺は同じ会場索引を用い、現在地は02番柱。短辺はそれぞれの立つ向きから作図。
export function ringMap02(nav,face,ratio=1){
  if(face===0){
    const [page,c]=plate(896,1024,[0,0,896,1024,ratio])
    parkPlan(c,nav,true,false,false,true,false,true)
    return page
  }
  const [page,c]=plate(448,1024,[0,0,448,1024,ratio])
  const a=-Math.PI/2+.197615,co=-face*Math.cos(a)*1.42,si=-face*Math.sin(a)*1.42
  const x=face<0?241:132,y=face<0?652:170
  const tx=x+312.7177*co+71.6324*si,tz=y+312.7177*si-71.6324*co
  c.save();c.beginPath();c.rect(5,5,438,803);c.clip()
  c.transform(co,si,-si,co,tx,tz)
  c.fillStyle='#bdd9e7';c.fillRect(-1500,-1400,3000,2800)
  mark(c,0,0,328,'#f4f0e4')
  mark(c,0,0,83,'#c7dbb7')
  buildings(c,true);c.restore()
  const points=catalog.map(([code,name,u,v])=>[code,name,tx+co*u-si*v,tz+si*u+co*v])
    .filter(([, ,u,v])=>u>9&&u<439&&v>9&&v<805)
  labels(c,points,7,7,441,806,x,y,12,[])
  here(c,x,y,83)
  line(c,5,810,443,810,1.7,'#a6a7a9')
  eastIndex(c,points,14,828,301,179,3,true)
  c.save();c.beginPath();c.rect(322,821,118,182);c.clip()
  c.translate(382,925);c.rotate(a);c.scale(.119,.119);buildings(c)
  mark(c,-312.7177,71.6324,32,'#bf1941');c.restore()
  return page
}

// Daichi32。名称標は右縦列の和文、左の英文、下部のかなを分ける。
export function groundPlazaPage(nav,kind,ratio=1){
  if(kind===0){
    const [p,c]=plate(896,1024,[0,0,896,1024,ratio])
    parkPlan(c,nav,false,false,false,false,false,false,true)
    return p
  }
  if(kind===1){
    const [p,c]=plate(448,1024,[0,0,448,1024,ratio])
    skySide(c,false,1)
    return p
  }
  const [p,c]=plate(448,1420,[0,0,448,1420,ratio])
  for(const [i,ch] of Array.from('大地の広場').entries())text(c,ch,269,104+93*i,84)
  c.save();c.translate(167,75);c.rotate(Math.PI/2)
  text(c,'Ground Plaza',0,0,54,'left')
  c.restore()
  line(c,148,922,296,922,2,'#9ea3a6')
  for(const [i,ch] of Array.from('だいちのひろば').entries())text(c,ch,224,974+50*i,44)
  return p
}

// 84-2右端の索引三列、下欄と右下の小図。細字の順序は未確認で会場台帳を使用。
function daichiIndex(c,points,a){
  const near=points.filter(([key])=>key[0]!=='W'),west=points.filter(([key])=>key[0]==='W')
  eastIndex(c,near,580,30,308,708,3,true)
  eastIndex(c,west,580,809,219,182,3,true)
  c.save()
  c.beginPath();c.rect(801,814,87,178);c.clip()
  c.translate(850,887);c.rotate(a);c.scale(.116,.116)
  buildings(c,true)
  c.strokeStyle='#b43646';c.lineWidth=9;c.strokeRect(-505,-283,570,318)
  c.restore()
}

// West-40。建物は既存の会場外形・施設一覧から再作図。端の細字やコードは補わない。
export function westGatePage(c,kind){
  const full=kind==='奥',side=kind==='短辺'
  c.fillStyle=paper;c.fillRect(0,0,c.canvas.width,c.canvas.height)
  if(side){
    c.scale(c.canvas.width/448,c.canvas.height/1024)
    information(c,false,true)
    return
  }
  c.scale(c.canvas.width/896,c.canvas.height/1024)
  // 957-0の誘導柱の隣。西側の交通広場と現在地は左上、赤い説明枠はその真下。
  if(full){
    parkPlan(c,null,true,false,false,false,false,false,false,true)
    return
  }
  const x=-592.432,z=-234.784,a=2.231
  const scale=1.83,co=-Math.cos(a)*scale,si=Math.sin(a)*scale
  const tx=94,tz=471
  const u=x,v=z
  const project=(i,j)=>[tx+co*(i-u)-si*(j-v),tz+si*(i-u)+co*(j-v)]
  const w=497,h=1024
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle='#e6ebf0';c.fillRect(0,0,w,h)
  c.save();c.translate(tx,tz);c.rotate(Math.PI-a);c.scale(scale,scale);c.translate(-u,-v)
  buildings(c,true)
  c.restore()
  const [cx,cz]=project(x,z)
  const points=catalog.map(([code,name,i,j])=>[code,name,...project(i,j)])
  labels(c,points,4,4,w-4,h-4,cx,cz,13,[])
  here(c,cx,cz,78)
  c.restore()
  {
    const local=points.filter(([code,,i,j])=>code[0]==='W'||(i>0&&i<w&&j>0&&j<h))
    eastIndex(c,local,512,179,367,177,2,true)
    line(c,511,367,875,367,1,'#8c939a')
    eastIndex(c,points.filter(([code,,i,j])=>code[0]!=='W'&&j<1050&&j>0&&i>w&&i<895),512,383,364,184,2,true)
    eastIndex(c,points.filter(([k])=>k[0]==='L'),516,781,227,199,2,true)
    c.save();c.beginPath();c.rect(750,765,134,227);c.clip()
    c.translate(813,876);c.rotate(Math.PI-a);c.scale(.135,.135)
    buildings(c);mark(c,x,z,36,'#fff');mark(c,x,z,24,'#c42546')
    c.restore()
  }
}

// 空の広場。全体図の右下は同版の公式アプリ案内。反対側の小さなコードは格子が判別できず保留。
// 調和は7月3日の全体図の現在地と点群の一致まで。右端は画角外でアプリの符号は足さない。
export function skyPage(c,reverse,harmony=false){
  c.fillStyle=paper;c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.scale(c.canvas.width/896,c.canvas.height/1024)
  if(!reverse){
    const site=harmony?{x:173.8452,z:192.2178,tag:[551,572],app:false}:{x:48.5704,z:-267.9728,tag:[484,160],app:true}
    parkPlan(c,null,true,false,false,false,false,false,false,false,site)
    return
  }
  // Sora-07。幅の約6割が周辺図。上が水辺、下が空の広場。索引の個々の行は会場台帳による。
  const [u,v,tx,tz,a]=harmony?[173.8452,192.2178,294,796,.6882642]:[48.5704,-267.9728,294,826,Math.PI-.2068294]
  const w=552,h=1024,s=1.14,co=Math.cos(a)*s,si=Math.sin(a)*s
  const points=catalog.map(([code,name,x,z])=>[code,name,tx+(x-u)*co-(z-v)*si,tz+(x-u)*si+(z-v)*co])
    .filter(([,,x,y])=>x>=0&&x<w&&y>=0&&y<h)
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle='#e6ebf0';c.fillRect(0,0,w,h)
  c.save();c.translate(tx,tz);c.rotate(a);c.scale(s,s);c.translate(-u,-v)
  c.save();c.scale(1/.505,1/.505);c.translate(-453,-401);land(c);c.restore()
  buildings(c,true)
  c.restore()
  labels(c,points,5,5,w-4,h-6,tx,tz,10.35,[])
  here(c,tx,tz,78)
  c.restore()
  line(c,556,10,556,1010,1.2,'#abadb1')
  const per=Math.ceil(points.length/3)
  table(c,points.slice(0,per),567,42,103,873,1)
  table(c,points.slice(per,per*2),674,42,103,836,1)
  table(c,points.slice(per*2),781,42,103,659,1)
}

// 大屋根リングの下の会場地図の板7台（16、13、58、56、39番の柱のそばの横長の5台、27、49番の柱のそばの正方形の2台）。
// 協会の360度実写 547〜550、553・554・556・557、524〜526、609〜616、627〜630、645〜648 を、板の面ごとに真正面へ直して読んだ。
// 地図は、面に向かった時の奥が上。縮尺と現在地は、棟の外形を実写に重ねて合わせた。
// 施設の番号と棟の形は会場台帳。帯の中の番号の範囲、黒い丸の中の印、下の凡例、2次元の符号は読めないので空ける。
// site: 板の中心、正面の向き（X,Z）。dial: 地図だけを回す角度
function besideMap(c,nav,{x,z,n:[nx,nz],box:[l,t,w,h],dot:[u,v],k,tag,sea,areas}){
  const co=k*nz,si=k*nx,tx=u-co*x+si*z,ty=v-si*x-co*z,at=(i,j)=>[tx+co*i-si*j,ty+si*i+co*j]
  c.save();c.beginPath();c.rect(l,t,w,h);c.clip()
  c.fillStyle='#d3d8e6';c.fillRect(l,t,w,h)
  for(const [q,...p]of areas||[]){if(p.length===3){mark(c,...p,q);continue}c.beginPath();for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=q;c.fill()}
  c.save();c.transform(co,si,-si,co,tx,ty)
  c.beginPath();for(const [i,j]of [[-652,12],[359,307],[129,639],[-393,598]])c.lineTo(i,j)
  c.closePath();c.fillStyle='#bcd3ea';c.fill()
  mark(c,0,0,320,'#e9e6e6')
  // リングの内側の海。岸の線は、写真の地図の水色の端から（中心から約204m）
  if(sea){const f=Math.atan2(-nx,nz),g=Math.acos(sea/308);c.beginPath();c.arc(0,0,308,f-g,f+g);c.closePath();c.fillStyle='#bcd3ea';c.fill()}
  // 区域の色は、棟の外形のまわりへ広げる
  c.lineJoin='round'
  for(const [zone,...parts]of outlines){
    if(!light[zone])continue
    c.beginPath()
    for(const p of parts){c.moveTo(p[0]/2,p[1]/2);for(let j=2;j<p.length;j+=2)c.lineTo(p[j]/2,p[j+1]/2);c.closePath()}
    c.strokeStyle=c.fillStyle=light[zone];c.lineWidth=22;c.stroke();c.fill()
  }
  const park=nav?.park
  if(park?.texture?.image?.data){
    const {origin:[ox,oz],span:[sw,sd],scale:q,pools}=park.plan,{data,width}=park.texture.image
    for(let j=0;j<sd;j+=2)for(let i=0;i<sw;i+=2){
      const [a,b]=at(ox+i,oz+j);if(a<l-5||a>l+w+5||b<t-5||b>t+h+5)continue
      const o=4*(Math.round(i*q)+Math.round(j*q)*width);if(data[o+2]<79)continue
      c.fillStyle=data[o+1]>113?'#f4f1de':data[o]>67?'#9fc182':'#d5e5bc';c.fillRect(ox+i,oz+j,2.4,2.4)
    }
    c.fillStyle='#9fc8da';for(const [,edge]of pools||[]){c.beginPath();for(const [i,j]of edge)c.lineTo(i,j);c.closePath();c.fill()}
  }
  c.beginPath();c.arc(0,0,322.5,0,Math.PI*2);c.strokeStyle='#f6f4f3';c.lineWidth=31;c.stroke()
  // 棟は淡い面と細い線
  for(const [zone,...parts]of outlines){
    c.beginPath()
    for(const p of parts){c.moveTo(p[0]/2,p[1]/2);for(let j=2;j<p.length;j+=2)c.lineTo(p[j]/2,p[j+1]/2);c.closePath()}
    c.fillStyle='#ffffff8c';c.fill('evenodd');c.strokeStyle='#5f6673';c.lineWidth=.7;c.stroke()
  }
  c.restore()
  // 隣り合う番号が重なる時は、上下へ1段ずつよける
  const put=[]
  for(const [code,,i,j]of catalog){
    const [a,b]=at(i,j);if(a<l+12||a>l+w-12||b<t+9||b>t+h-9||Math.hypot(a-u,b-v)<18)continue
    const y=[0,9,-9,18,-18,27,-27].map(d=>b+d).find(q=>put.every(([m,o])=>Math.abs(m-a)>21||Math.abs(o-q)>8.5));if(y===undefined)continue
    put.push([a,y]);text(c,code,a,y,9.2,'center','#3a3f4c')
  }
  if(tag){
    // 赤い札は点の横。文面は会場の全体図の札と同じ
    line(c,u,v,tag[0],tag[1],3.4,'#fff');line(c,u,v,tag[0],tag[1],2.4,'#d82022')
    c.fillStyle='#d82022';c.fillRect(tag[0]-39,tag[1]-21,78,42)
    text(c,'あなたは',tag[0],tag[1]-10,9.25,'center','#fff');text(c,'ここにいます',tag[0],tag[1]+1.5,9.25,'center','#fff');text(c,'You Are Here',tag[0],tag[1]+13,6.34,'center','#fff')
    mark(c,u,v,8.4,'#fff');mark(c,u,v,7.4,'#d82022')
  }
  c.restore()
  if(tag===undefined)here(c,u,v,80)
}
// 会場全体の中の位置を示す小さい図。字は無い
function littleMap(c,x,z,[nx,nz],u,v,k){c.save();c.translate(u,v);c.transform(k*nz,k*nx,-k*nx,k*nz,0,0);buildings(c,true);mark(c,x,z,34,'#fff');mark(c,x,z,24,'#c42546');c.restore()}
const ARROW=(c,x,y,s)=>{line(c,x,y,x+s*46,y,4.4,ink);for(const d of [-15,15])line(c,x,y,x+s*16,y+d,4.4,ink)}
// 行き先。letters は [字, x], bars は [字, 色, x, 幅]
function goal(c,y,letters,bars,dots){
  for(const [id,x]of letters){mark(c,x,y,26,tones[id]);text(c,id,x,y+1.5,31,'center','#fff',40)}
  for(const [id,x,w]of bars){pill(c,x,y+72,w,54,tones[id]);text(c,id,x-w/2+27,y+73.5,30,'center','#fff',40)}
  for(const x of dots)mark(c,x,y+142,20,ink)
}
export const besideBoards=[
  {x:-268.166,z:-182.426,w:1.762,d:.918,t:.578,tag:[172,352]},
  {x:-289.30,z:-146.702,w:1.762,d:.918,t:3.634,tag:[148,357]},
  {x:-117.69,z:-298.338,w:.92,d:.92,t:2.8087},
  {x:317.242,z:-67.704,w:1.762,d:.918,t:2.9276},
  {x:315.702,z:-112.752,w:1.762,d:.918,t:-.372},
  {x:95.578,z:-309.834,w:1.762,d:.918,t:1.824},
  {x:230.55,z:-228.05,w:.92,d:.92,t:.7},
  // 広場の箱2台。map は広い面の地図の、上の方位（度）、幅、箱の点、赤い札、小さい図。tag は裏の全体図の赤い札
  {x:-228.131,z:56.396,w:1.762,d:.918,t:4.346,faces:[0,2],map:[106.3,548,[272,790],[238,826],[818,905]],tag:[259,444],sea:204},
  {x:-655.8,z:-456.3,w:1.9,d:.89,t:3.7298,tall:2.13,mid:1.395,map:[33.7,562,[251,523],[258,565],[804,905]],tag:[76,222],
    // 写真の地図の色分け。緑地、アリーナの丸い広場、西ゲートの外の区画、海
    areas:[['#dcebc2',59,88,204,88,204,365,350,365,350,530,204,530,204,440,59,440],['#dcebc2',65,560,285,560,285,805,65,805],['#c4cbdc',369,300,562,300,562,690,369,690],['#bcd3ea',285,820,562,820,562,1024,285,1024],['#bcd3ea',0,930,165,1024,0,1024],['#c8e299',184,645,97]]},
  // 西の広場の箱。広い面の地図だけが実写933（26m先）に写る。地図の幅と箱の点は、写真のリングの弧に合わせた。赤い札と小さい図は写真で見えず、裏の面も写らないので置かない
  {x:-388.698,z:-184.650,w:1.762,d:.918,t:-1.168,faces:[0],map:[113.1,585,[502,694],null,null]}]
// コモンズ-Dの前の箱は協会の360度実写870（VRの方位69度）、風の広場の箱は300（328度）。棟の外形を重ねて向きと縮尺（どちらも同じ）を合わせた。
// 右の欄の館の一覧、2次元の符号、凡例は読めないので空ける。
// 裏は会場の全体図（874の方位123度、301の50度）。風の広場の箱の赤い札の位置は斜めで読めず、推測。
// 横の面は丸に i。ミャクミャクは型を公式資料と照らせていないので付けず、コモンズ-Dの前の箱の i は箱の側が描いている。
function boxPage(c,nav,{x,z,map:[up,w,dot,tag,mini],tag:all,sea,areas},face){
  if(face===2){parkPlan(c,null,true,false,false,false,false,false,false,false,{x,z,tag:all,app:false});return}
  if(face){mark(c,224,152,84,ink);mark(c,224,152,75,paper);text(c,'i',224,157,118,'center',ink);return}
  const a=up*Math.PI/180,n=[-Math.sin(a),Math.cos(a)]
  besideMap(c,nav,{x,z,n,box:[0,0,w,1024],dot,k:1.44,tag,sea,areas})
  if(mini)littleMap(c,x,z,n,...mini,.085)
}
// 58、56、39番の柱の板。near は広い面、sides は短い面（1と3）の [現在地の点, 赤い札, 縮尺]。left と right は両端の欄の [丸の字, 帯の字, 黒い丸の数, 白抜きの丸の数]
const eastSides=[
  {near:[[482,540],[424,540],1.5],left:['F','P',1,0],right:['','E',0,2],sides:{1:[[255,459],[250,500],1.5],3:[[215,452],[200,405],1.5]}},
  {near:[[300,600],[316,645],1.5],left:['','E',0,2],right:['F','',1,0],sides:{1:[[180,440],[111,436],1.5],3:[[250,459],[250,500],1.5]}},
  {near:[[455,535],[395,540],1.5],left:['F','C',3,0],right:null,sides:{1:[[170,670],[229,668],.95],3:[[272,112],[200,112],1]}}]
function eastPage(c,nav,s,q,face,n){
  const side=q.sides[face],[dot,tag,k]=side||q.near,W=side?448:896
  besideMap(c,nav,{x:s.x,z:s.z,n,box:side?[0,0,W,808]:[222,0,449,1024],dot,k,tag})
  if(side){line(c,0,809,W,809,1.4,'#b6b8c2');return}
  for(const [cell,x,d]of [[q.left,36,1],[q.right,860,-1]]){
    if(!cell)continue
    const [id,bar,black,white]=cell,wide=id?88:26
    ARROW(c,x-22*d,244,d)
    if(id){mark(c,x,306,23,tones[id]);text(c,id,x,307.5,27,'center','#fff',40)}
    if(bar){const b=x+wide*d;pill(c,b,306,102,50,tones[bar]);text(c,bar,b-28,307.5,28,'center','#fff',40)}
    for(let i=0;i<black;i++)mark(c,x-6*d+i*42*d,369,18,ink)
    for(let i=0;i<white;i++){mark(c,x+i*44*d,369,18,ink);mark(c,x+i*44*d,369,15,paper)}
  }
}
// 面 k: 0 正面、1 向かって右の面、2 裏、3 左の面。向きは whiteTower と同じ
export function besidePage(nav,id,face,ratio=1){
  const s=besideBoards[id],a=-(s.t+Math.PI)+face*Math.PI/2,n=[Math.sin(a),Math.cos(a)],square=s.w<1,W=square||face%2?448:896
  const [page,c]=plate(W,1024,[0,0,W,1024,ratio])
  if(s.map){boxPage(c,nav,s,face);return page}
  if(id>2&&!square){
    if(face===2)parkPlan(c,null,true,false,false,false,false,false,false,false,{x:s.x,z:s.z,tag:id===5?[500,160]:[612,212],app:false})
    else eastPage(c,nav,s,eastSides[id-3],face,n)
    return page
  }
  if(id===6){
    // 49番の柱。面0は627と629、面2は628で、上下の段が両方読めた
    if(face%2===0){
      const back=face===2,q=back?0:96,open=(x,y)=>{mark(c,x,y,20,ink);mark(c,x,y,17,paper)}
      c.save();c.scale(.911,.911)
      ARROW(c,39,80,1);goal(c,145,back?[['W',60],['S',122],['L',185]]:[['E',60],['P',122],['F',185],['X',248]],[back?['C',92,118]:['C',78,94]],[50,94]);open(139,287)
      line(c,35,390+q,455,390+q,1.5,'#b6b8c2')
      ARROW(c,440,431+q,-1);goal(c,496+q,back?[['X',224],['F',288],['P',351],['E',419]]:[['L',293],['S',356],['W',419]],[back?['C',400,94]:['C',386,118]],[381,425]);open(331,638+q)
      c.restore()
    }else{
      besideMap(c,nav,{x:s.x,z:s.z,n,box:[0,0,W,808],dot:face===1?[166,362]:[263,516],k:1.4,tag:face===1?[147,402]:[249,554]})
      line(c,0,809,W,809,1.4,'#b6b8c2')
    }
    return page
  }
  if(square){
    if(face%2===0){
      // 上は左向き、下は右向き。面0の上の段は柱に隠れて読めないので空ける
      const back=face===2
      c.save();c.scale(.911,.911)
      line(c,35,423,455,423,1.5,'#b6b8c2')
      if(back){ARROW(c,39,80,1);goal(c,145,[['E',60],['F',122],['P',185]],[['W',92,114],['C',217,118]],[55,101,147])}
      ARROW(c,440,462,-1)
      goal(c,527,back?[['L',293],['X',355],['S',417]]:[['P',297],['F',358],['E',417]],[['C',262,115],['W',386,115]],back?[240,286,333,377]:[335,378,422])
      c.restore()
      return page
    }
    const far=face===1,q=far?-.1745:0,m=[n[0]*Math.cos(q)-n[1]*Math.sin(q),n[0]*Math.sin(q)+n[1]*Math.cos(q)]
    besideMap(c,nav,{x:s.x,z:s.z,n:m,box:[0,0,W,800],dot:far?[274,500]:[100,133],k:1.4})
    line(c,0,801,W,801,1.4,'#b6b8c2')
    if(far)littleMap(c,s.x,s.z,m,372,908,.105)
    return page
  }
  if(face===2){parkPlan(c,null,true,false,false,false,false,false,false,false,{x:s.x,z:s.z,tag:s.tag,app:false});return page}
  if(face===0){
    const one=id===0
    besideMap(c,nav,{x:s.x,z:s.z,n,box:one?[217,0,440,1024]:[226,0,453,1024],dot:one?[506,522]:[455,535],k:1.5,tag:one?[566,517]:[395,540]})
    // 右左の欄は、板2台で鏡のように入れ替わる
    const L=one?[36,1]:[860,-1],R=one?[846,-1]:[50,1],to=([x,s],d)=>x+s*d
    ARROW(c,to(L,-22),244,L[1]);mark(c,to(L,0),306,23,tones.F);text(c,'F',to(L,0),307.5,27,'center','#fff',40)
    for(const [id,x,y]of [['C',to(L,88),306],['S',to(L,27),369]]){pill(c,x,y,102,50,tones[id]);text(c,id,x-28,y+1.5,28,'center','#fff',40)}
    mark(c,to(L,-6),437,18,ink)
    ARROW(c,to(R,0),244,R[1]);mark(c,to(R,-18+36),306,26,tones.L);text(c,'L',to(R,18),307.5,29,'center','#fff',40)
    pill(c,to(R,112),306,108,52,tones.W);text(c,'W',to(R,112)-30,307.5,28,'center','#fff',40)
    pill(c,to(R,88),369,100,40,ink);pill(c,to(R,88),369,92,32,paper);mark(c,to(R,14),369,19,ink)
    littleMap(c,s.x,s.z,n,90,918,.075)
    return page
  }
  // 短い面。地図の下は凡例（読めないので空ける）と小さい全体図
  const down=(id===0)===(face===1)
  besideMap(c,nav,{x:s.x,z:s.z,n,box:[0,0,448,832],dot:down?[187,542]:[187,389],k:1.5,tag:down?[258,539]:[118,391]})
  littleMap(c,s.x,s.z,n,344,918,.085)
  return page
}
