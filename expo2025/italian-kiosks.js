// 047 イタリア館の右手。軸は italy-foyer.js と共通。点群 06OC95884A、会期の実写、夜景 vPWY753z1mw。
// 手前はカフェ、奥が軽食。屋外の画面は日付と催事名を突合した9月24日の案内一場面、別の散策時の切替。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {contacts} from './contacts.js'

const ux=-.2847362,uz=.9586059,ox=-244.877,oz=-55.3731
const at=(u,y,d)=>[ox+ux*u-uz*d,y,oz+uz*u+ux*d]
const booths=[[28.798,35.98],[19.183,26.38]]
const deck=[15.23,18.166,41.197,47.253]
const panel=[18.164,19.324,41.983,46.479]
export function italianKiosksBlocked(x,z){
  if(x< -296||x> -265||z< -54.72||z> -40.46)return false
  const u=(x-ox)*ux+(z-oz)*uz,d=-(x-ox)*uz+(z-oz)*ux
  if(u<15.04||u>20.52)return false
  if(d>deck[2]-.14&&d<deck[3]+.14&&u>deck[0]-.14&&u<deck[1]+.14)return true
  if(d>32.44&&d<35.94&&u>19.22&&u<20.51)return true
  if(d>panel[2]-.14&&d<panel[3]+.14&&u>panel[0]-.14&&u<panel[1]+.14)return true
  for(const [a,b] of booths)if(d>a-.139&&d<b+.139&&u>16.79&&u<19.446)return true
  return false
}
const title=[10,8,1000,164],plate=[8,196,812,246],sign=[842,201,172,180]
const menu=[12,464,358,512],meal=[392,464,358,512],panelDay=[1036,12,996,563]
const illy=[783,479,225,227],groove=[1830,594,200,122]
const coffee=[779,734,203,236],panini=[1830,734,208,88]
const ice=[837,389,54,80],granita=[901,389,53,80],orange=[963,389,49,80]
const skyCard=[1034,590,385,206],circleCard=[1438,590,385,206],globeCard=[1034,808,385,206]
const wordCard=[1438,808,385,206],breakCard=[1860,848,128,32],glassTile=[2028,924,8,8],whiteCard=[1870,938,42,36]
function lettering(){
  const page=document.createElement('canvas')
  page.width=2048;page.height=1024
  const ctx=page.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,page.width,page.height)
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const ink='#18212a',red='#bd2331',green='#027650',cream='#fffdf8',dark='#261f23'
  function text(s,x,y,sz,w,c=ink,font='Arial, "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif',weight=650){
    ctx.font=weight+' '+sz+'px '+font
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(s,x,y,w)
  }
  const area=(a,bg,draw)=>{
    const [x,y,w,h]=a
    ctx.save();ctx.translate(x,y)
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    if(bg)rect(0,0,w,h,bg)
    else ctx.clearRect(0,0,w,h)
    draw(w,h);ctx.restore()
  }
  const path=(d,c,l=0)=>{const p=new Path2D(d);ctx.fillStyle=c;ctx.fill(p)
    if(l){ctx.strokeStyle='#1c202b';ctx.lineWidth=l;ctx.lineJoin='round';ctx.stroke(p)}}
  area(title,null,()=>{
    for(const [s,x,max,c] of [['CAFFÈ',221,406,red],['&',479,91,'#242227'],['GELATO',763,440,green]]){
      ctx.font='bold 146px Georgia, "Times New Roman", serif';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.lineJoin='round';ctx.strokeStyle='#fbf8f0';ctx.lineWidth=15
      ctx.strokeText(s,x,97,max);ctx.fillStyle=c;ctx.fillText(s,x,97,max)
    }
  })
  area(sign,null,()=>{
    path('M48 85 Q43 19 88 19 Q122 19 123 68 L122 101Z','#efc928',6)
    path('M12 81 Q12 41 56 41 Q93 41 101 85L93 108H11Z','#d95697',6)
    path('M77 91 Q74 53 117 53 Q159 56 156 101H83Z','#089966',6)
    path('M46 70 L16 24 Q14 15 24 11 Q31 7 36 15 L57 65 Z','#f5f4e7',6)
    path('M14 89H156L138 164H36Z','#ec1e35',7)
    path('M7 83H164V106H7Z','#dc1731',7)
  })
  area(plate,'#fffefc',()=>{
    path('M72 93Q174 129 211 64Q184 134 104 128Q80 120 72 93 M85 128Q166 152 195 113Q173 164 111 154Z',dark)
    ctx.strokeStyle=dark;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(130,81,57,27,-.1,0,Math.PI*2);ctx.stroke()
    path('M78 93Q109 57 179 84Q150 107 78 93','#cd761e')
    text('I I A C',136,183,34,153,dark,'Georgia,serif')
    rect(288,32,2,174,'#9d9b95')
    for(let i=0;i<2;i++){
      ctx.save();ctx.translate(413,39);ctx.scale(i?-1:1,1)
      path('M-72 20L-55 2L-21 21V0L0 0V31Q-57 52 -27 97L-42 104L-39 147H-68V106L-79 101L-79 73L-67 86L-66 44L-80 39Z',i?red:green)
      ctx.restore()
    }
    text('I T A L I A',646,80,50,243)
    text('2025 年大阪・関西万博',646,135,20,255)
    text('EXPO 2025 OSAKA',646,172,23,255)
  })
  area(illy,'#d80b20',(w,h)=>text('illy',w/2,h/2+5,151,168,'white','Georgia, serif','italic bold'))
  function card(sheet,head,words,bg,fg){
    area(sheet,bg,(w,h)=>{
      text(head,w/2,41,29,w-26,fg,'Georgia,serif')
      text('by IIAC',w/2,72,16,w-30,fg,'Georgia,serif')
      for(let j=0;j<words.length;j++){
        const y=105+j*383/words.length
        rect(16,y,w-32,1.75,fg);text(words[j][0],w/2,y+25,24,w-42,fg,'Georgia,serif')
        text(words[j][1],w/2,y+53,16,w-35,fg)
      }
    })
  }
  // 盛夏に確認した価格欄と品目。日ごとに貼り替える品切れ札、人物柄は収録しない。
  area(menu,'#332f30',(w,h)=>{
    const serif='Georgia,serif',hot='#ee3329'
    text('CAFFÈ & GELATO ITALIA',179,17,19,302,cream,serif)
    text('by IIAC J',179,37,13,90,cream,serif)
    for(const [y,label,jp,col] of [[74,'GELATO','ジェラート',cream],[208,'GRANITA','グラニータ',cream],[308,'CAFFETTERIA','カフェテリア',cream],[422,'APERITIVI','イタリアの食前酒',hot]]){
      text(label,78,y,17,108,col,serif);text(jp,185,y,11,90,col);rect(19,y+12,321,1,col)
    }
    for(const [x,y,name,price] of [[0,103,'DOPPIO','880'],[0,132,'TRIPLA','1,100'],[0,161,'AFFOGATO','800'],[0,244,'FRUIT','900'],[0,269,'ALCOHOL','1,450'],[0,337,'CAFFÈ','450'],[0,355,'MACCHIATO','550'],[0,373,'CAPPUCCINO','880'],[0,392,'Cold Brew','800'],[167,337,'CAFFÈ DOPPIO','600'],[167,355,'SOY MACCHIATO','630'],[167,373,'CAPPUCCINO DOPPIO','950'],[167,392,'WATER','380'],[0,454,'APERITIVO SET','1,980'],[0,479,'APERITIVI','1,450']]){
      text(name,x+69,y,12,94,cream,serif)
      text(price+'yen',x+144,y,12,51,cream,serif)
    }
    for(const [j,label] of ['ブラッドオレンジ＆トマト','メローネ','シチリアレモン','オリーブオイル＆塩','いちご','アマレーナ','チョコレート','ピスタチオ'].entries()){
      const x=177+55*(j%3),y=94+31*Math.floor(j/3)
      rect(x,y,54,30,cream);rect(x+5,y+5,13,6,['#e76126','#dd9740','#eabc14','#91b541','#d33941','#911c37','#5c4438','#a9b656'][j])
      text(label,x+27,y+20,9,49)
    }
    for(const [j,label] of ['ピーチマンゴー','カンパリオレンジ'].entries()){
      const x=182+j*77
      rect(x,234,73,42,cream);rect(x+2,236,69,16,j?'#df471f':'#ef8823');text(label,x+36,265,10,68)
    }
  })
  card(meal,'CAFFÈ ITALIA',[['PINSA','ピンサ'],['ANTIPASTI','前菜'],['PANINI TOSTATI','パニーニ'],['FOCACCIA','フォカッチャ']],cream,'#16243a')
  area(groove,'#fcfbf7',(w,h)=>{
    for(let x=0;x<w;x+=8){rect(x,0,2,h,'#cbc9c3');rect(x+2,0,1,h,'#dedad4');rect(x+3,0,2,h,'#ffffff')}
  })
  for(const tile of [coffee,ice])area(tile,'#dd82b3',(w,h)=>{
    ctx.scale(w/203,h/236)
    for(const [j,s] of ['Sorbetto Tarocco Orange','Olio di Oliva & Sale','Tiramisù','Lemon Sorbet','Sorbetto Mango','Fragola','Pistacchio','Amarena'].entries()){
      const x=2+100*(j>>2),y=2+58*(j%4)
      rect(x,y,98,56,'#fffff9');text(s,x+49,y+17,12,91,dark,'Georgia,serif')
      const col=['#d86a24','#8eaa37','#653f28','#ecd122','#e3970f','#e82827','#aabd62','#79201c'][j]
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x+23,y+37,8,0,2*Math.PI);ctx.fill()
    }
  })
  area(granita,cream,(w,h)=>{
    rect(1,1,51,29,'#d96411')
    text('GRANITA',26,16,10,49,cream)
    text('グラニータ',26,38,9,47)
    rect(24,46,24,28,'#e8931e')
  })
  area(orange,'#194474',()=>{
    text('APEROL',19,11,9,33,cream)
    text('SPRITZ',19,21,9,33,cream)
    for(const [x,y] of [[16,40],[24,47]])path('M'+x+' '+y+'h18l-3 20h-12Z','#bc4120')
  })
  area(panini,'#f9f8f3',(w,h)=>{text('CAFFÈ ITALIA',w/2,33,29,w-12,ink,'Georgia,serif');text('by IIAC',w/2,66,23,w-28)})
  area(panelDay,'#fffcf9',(w,h)=>{
    for(let i=0;i<2;i++){
      ctx.save();if(i){ctx.translate(w,h);ctx.rotate(Math.PI)}
      path('M0 0H111L168 115L104 232L187 338L151 416L58 377L88 532L142 563H0Z',i?'#d31435':'#03a060')
      path('M0 197L85 236L4 301L70 418L0 486Z',i?'#ff3240':'#0dcd80');ctx.restore()
    }
    text('ITALIA   •   EXPO 2025 OSAKA',498,53,21,319)
    text('September 24th',498,139,33,320)
    text('Auditorium',498,181,25,295,red)
    for(const [j,line] of ['Nuclear fusion, hydrogen and','digitalization for the energy transition:', 'exemplary cases of cooperation between','Italy and Japan'].entries())
      text(line,498,251+42*j,30,625,ink,'Georgia, serif')
    text('EMILIA-ROMAGNA',498,475,35,452,ink,'Georgia,serif')
  })
  // 数秒ごとの印刷面を1枚に配置。遠近を変えても画像の再生成やGPUへの再転送は不要。
  area(skyCard,'#252731',(w,h)=>{
    for(const dots of [[[0,43],[47,31],[91,58],[134,49]],[[35,171],[11,120],[59,119],[92,159],[143,135]],[[244,31],[294,18],[279,48],[317,64],[372,47]],[[309,107],[370,133],[340,191],[300,184],[270,144]]]){
      ctx.strokeStyle='#bcbab4';ctx.lineWidth=1.25;ctx.beginPath()
      for(const [x,y] of dots)ctx.lineTo(x,y)
      ctx.stroke()
      for(const [x,y] of dots){ctx.fillStyle='#fffcf9';ctx.beginPath();ctx.arc(x,y,2.3,0,2*Math.PI);ctx.fill()}
    }
    ctx.fillStyle='#8b8b8a';ctx.beginPath();ctx.arc(174,h+9,61,0,2*Math.PI);ctx.fill()
  })
  function globe(x,y,r,label,filled){
    ctx.save();ctx.translate(x,y);ctx.fillStyle=ink;ctx.lineWidth=3.1;ctx.strokeStyle=ink
    ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.clip();ctx.stroke()
    if(filled){
      ctx.lineWidth=.96;ctx.strokeStyle='#294666'
      for(let j=-3;j<=3;j++){
        ctx.beginPath();ctx.ellipse(0,0,r*.28*(Math.abs(j)+.29),r,-.22,0,2*Math.PI);ctx.stroke()
        ctx.beginPath();ctx.moveTo(-r,j*r*.25+r*.14);ctx.lineTo(r,j*r*.25-r*.14);ctx.stroke()
      }
    }
    if(label){rect(-r,-.146*r,2*r,.29*r,'#fff');text(label,0,0,.207*r,r*1.91,'#132d56')}
    ctx.restore()
  }
  area(circleCard,'#fbfbf9',()=>globe(189,103,55,'EXPO 2025 OSAKA',false))
  area(globeCard,'#fbfbf9',()=>globe(192,109,58,'EXPO 2025 OSAKA',true))
  area(wordCard,'#fafafa',(w,h)=>{
    for(const [i,s] of ['ART REGENERATES LIFE','ITALY PAVILION','EXPO 2025 OSAKA'].entries())
      text(s,w*.62,44+17*i,15,w*.46,'#142f55')
    text('EXPO 2025',w*.547,116,10,w*.18,red)
    text('I T A L I A',w*.728,116,11,w*.181,green)
    globe(w*.523,h*.984,52,'',true)
  })
  area(whiteCard,'#f9f9f8',()=>{})
  area(breakCard,'#101216',()=>{})
  const map=new T.CanvasTexture(page)
  map.anisotropy=innerWidth<800?4:8
  fixedPrint(map)
  return map
}

// U は館の正面に沿う軸、D はリング方向。デッキと設備の間は既存の動線を維持する。
export function italianKiosks(meshes,light){
  const feet=contacts(new T.Group())
  const pos=[],rgb=[],uv=[],lit=[],indices=[]
  const white=[1,1,1],milk=[.82,.789,.748],bone=[.68,.662,.628],grey=[.51,.505,.488]
  const lip=[.31,.324,.34],rail=[.557,.581,.609],seam=[.117,.14,.147],black=[.017,.02,.026],shade=[.057,.063,.064]
  function quad(k,a,b,c,d,t,emits=false){
    const [x,y,w,h]=t||[1930,924,16,16],v0=1-(y+h)/1024,v1=1-y/1024,u0=x/2048,u1=(x+w)/2048
    const n=pos.length/3
    for(const q of [a,b,c,d]){pos.push(...at(...q));rgb.push(...k)}
    uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
    ;(emits?lit:indices).push(n,n+1,n+2,n,n+2,n+3)
  }
  // 以下は座標の小さい側から大きい側へ。印刷面だけを表から読める向きにそろえる。
  const end=(k,d,l,r,h,H,t,on)=>quad(k,[l,h,d],[r,h,d],[r,H,d],[l,H,d],t,on)
  const side=(k,u,a,b,h,H,t,on)=>quad(k,[u,h,a],[u,h,b],[u,H,b],[u,H,a],t,on)
  const top=(k,h,l,r,a,b)=>quad(k,[l,h,b],[r,h,b],[r,h,a],[l,h,a])
  function box(k,l,r,h,H,a,b){
    end(k,a,r,l,h,H);end(k,b,l,r,h,H)
    side(k,l,a,b,h,H);side(k,r,b,a,h,H)
    top(k,H,l,r,a,b);top(k,h,r,l,a,b)
  }
  function contact(l,r,a,b,alpha,spread=.31){
    const [x,,z]=at((l+r)/2,0,(a+b)/2)
    feet(x,z,r-l,b-a,alpha,Math.atan2(-uz,ux),.0033,spread)
  }
  const L=16.995,R=19.239
  function shutters(u,sg,a,b,gelato){
    const edge=u+.013*sg,outer=u+.033*sg
    const lo=1.018,hi=2.122,span=(b-a)/4
    for(const [h,H] of [[.96,1.01],[hi,hi+.048]]){
      box(lip,u-.052,u+.052,h,H,a-.055,b+.055)
      side(rail,u+.053*sg,a-.05,b+.05,h+.007,H-.006)
    }
    for(const d of [a,b]){
      box(rail,u-.039,u+.039,lo-.024,hi+.004,d-.034,d+.034)
      side(seam,u+.04*sg,d-.005,d+.005,lo,hi)
    }
    // 左右に重ねたアルミサッシ。開口から見える奥はカウンターまで作る。
    for(let i=0;i<4;i++){
      const d=a+i*span,inner=i===1||i===2
      if(!inner){
        if(gelato&&sg<0&&i===0){
          side([.145,.154,.151],L+.338,d,d+span,lo,hi,glassTile)
          quad([.31,.334,.325],[L+.331,1.46,d],[L+.331,1.64,d+span],[L+.331,hi,d+span],[L+.331,hi,d],glassTile)
          box(lip,u-.031,u+.05,lo,hi,d+.44,d+.463)
          side(rail,u-.032,d+.442,d+.46,lo,hi)
        }else{
          side([.068,.081,.092],edge,d,d+span,lo,hi,glassTile)
          quad([.159,.18,.18],[outer,1.44,d],[outer,1.71,d+span],[outer,2.105,d+span],[outer,2.105,d],glassTile)
        }
        for(const t of [d+.018,d+span-.018])box(rail,u-.038,u+.038,lo,hi,t-.014,t+.014)
        box(lip,u-.036,u+.036,1,1.053,d,d+span)
      }
    }
    if(sg>0)return
    box(rail,L-.154,L+.312,.927,.977,a-.068,b+.068)
    box(bone,L-.157,L+.313,.977,.989,a-.07,b+.07)
    box(seam,L+.07,L+.59,.114,.919,a,b)
    box(shade,L+.11,L+.46,1.003,1.10,a+.06,b-.09)
    if(!gelato)for(let i=0;i<7;i++){
      const d=a+.107+i*(b-a-.04)/7
      box(lip,L+.132,L+.45,1.064,1.119,d,d+.265)
      top(grey,1.122,L+.148,L+.413,d+.018,d+.251)
    }
    box(white,L+.005,L+.08,hi-.008,hi+.015,a+span,b-span)
    side([1.17,1.026,.883],L+.002,a+.035,b-.038,hi-.024,hi+.009,null,true)
    if(!gelato)return
    // 窓口左の段積み、アルミの二重レール、天井の線灯、奥の飲料機。
    for(const y of [1.011,2.074]){
      box(rail,L-.032,L+.062,y,y+.013,a,b)
      box(lip,L+.004,L+.02,y+.013,y+.021,a,b)
    }
    box(rail,L-.159,L-.135,.912,.943,a-.069,b+.069)
    box(milk,L+.145,L+.284,2.338,2.408,a+.047,b-.044)
    quad([1.18,1.1,.998],[L+.164,2.336,a+.084],[L+.271,2.336,a+.084],[L+.271,2.336,b-.083],[L+.164,2.336,b-.083],null,true)
    const roll=(u,d,y,r,h,c)=>{
      function rim(i,t){
        const angle=i*Math.PI/4
        return [u+r*Math.cos(angle),y+h*t,d+r*Math.sin(angle)]
      }
      for(let i=0;i<8;i++)quad(c,rim(i+1,0),rim(i,0),rim(i,1),rim(i+1,1))
    }
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const d=a+.102+.116*i,y=1.101+j*.126
      roll(L+.137,d,y,.054,.111,[.628,.064,.011])
      roll(L+.137,d,y+.111,.057,.015,[.913,.226,.025])
      if(j)top([.673,.128,.009],y+.126,L+.098,L+.176,d-.039,d+.039)
    }
    side(white,L+.034,a+.064,a+.193,1.094,1.213,illy)
    for(let i=0;i<3;i++){
      const d=a+.829+i*.322
      box(seam,R-.615,R-.165,1.071,1.362,d,d+.299)
      box(milk,R-.56,R-.209,1.362,1.841,d+.01,d+.288)
      box([[.79,.207,.058],[.736,.491,.207],[.799,.42,.031]][i],R-.572,R-.559,1.38,1.657-i*.038,d+.02,d+.277)
      box(black,R-.69,R-.613,1.23,1.39,d+.117,d+.175)
      const pt=k=>[R-.574,1.762+.067*Math.sin(k*Math.PI/6),d+.149+.067*Math.cos(k*Math.PI/6)]
      for(let j=0;j<5;j++){
        quad(black,pt(0),pt(1+2*j),pt(2+2*j),pt(3+2*j))
      }
    }
    side(white,L-.047,b-span+.043,b-.061,1.146,1.796,coffee)
    side(white,L-.048,b-span+.075,b-.102,1.822,2.024,menu)

  }
  function booth(a,b,gelato){
    const mid=(a+b)/2
    contact(L-.025,R+.022,a,b,.62,.437)
    box(shade,L+.048,R-.048,-.006,.13,a+.017,b-.017)
    box(lip,L-.022,R+.024,.104,.175,a-.017,b+.017)
    box([.33,.315,.297],L+.05,R-.05,.18,.23,a+.019,b-.021)
    box(bone,L,R,.175,2.476,a,a+.066)
    for(const d of [a+.018,mid,b-.02])for(const u of [L,R])
      box(grey,u-.048,u+.048,.127,2.54,d-.056,d+.056)
    for(const sg of [-1,1]){
      const l=sg<0?L:R-.054,r=l+.054,u=sg<0?L:R
      for(const [f,g] of [[a,mid],[mid,b]]){
        const win=g===b?(gelato||sg<0):(!gelato&&sg<0)
        if(!win){
          box(bone,l,r,.175,2.476,f,g)
        }else{
          const s=f+(g===b?.15:.746),t=g-(g===b?.718:.163)
          box(bone,l,r,.175,1.01,f,g)
          box(bone,l,r,2.122,2.476,f,g)
          box(bone,l,r,1.01,2.122,f,s)
          box(bone,l,r,1.01,2.122,t,g)
          shutters(u,sg,s,t,gelato)
        }
        side(milk,u+sg*.002,f+.052,g-.056,.182,win?.913:2.445,groove)
        if(win)side(milk,u+sg*.002,f+.052,g-.056,2.183,2.45,groove)
      }
      box(rail,u-.009,u+.009,.169,.19,a,b)
      box(lip,u-.034,u+.034,2.402,2.503,a,b)
    }
    // 吊戸・ケース・作業台、前後の小口と屋根。
    box(shade,R-.38,R-.098,.264,1.025,a+.125,b-.23)
    box(grey,R-.401,R-.065,1.025,1.067,a+.093,b-.19)
    for(const d of [a+.825,mid+.37,b-1.36]){
      box(lip,R-.37,R-.195,1.068,1.326,d,d+.57)
      box(shade,R-.394,R-.092,1.32,1.62,d,d+.45)
      side(rail,R-.396,d+.03,d+.434,1.355,1.38)
    }
    box(shade,L-.006,R+.022,2.41,2.5,a,b)
    box(grey,L-.066,R+.178,2.46,2.793,a-.064,b+.067)
    for(let i=0;i<16;i++){
      const u=L+.025+.1488*i
      box(rail,u-.012,u+.012,2.792,2.829,a-.055,b+.058)
    }
    for(const h of [2.482,2.741,2.797])box(lip,L-.074,R+.189,h,h+.016,a-.073,b+.078)
    for(const u of [L+.09,R-.09])box(bone,u-.09,u+.09,.174,2.416,b-.09,b)
    for(const u of [L+.175,R-.175,18.102])box(rail,u-.029,u+.03,.156,2.418,b-.067,b+.031)
    for(const h of [.18,2.33])box(rail,L+.168,R-.166,h,h+.065,b-.066,b+.029)
    const glass=[.073,.097,.106]
    for(const [l,r] of [[L+.205,18.075],[18.13,R-.204]]){
      if(gelato||r>18.12){
        end(glass,b-.036,l,r,.241,2.34,glassTile)
        quad([.105,.138,.144],[l,1.09,b-.034],[r,1.26,b-.034],[r,2.313,b-.034],[l,2.313,b-.034],glassTile)
      }
    }
    box(seam,18.165,18.192,.859,1.234,b+.03,b+.074)
    if(gelato){
      end(white,b+.038,17.258,18.988,1.709,2.219,plate)
      end(white,b+.087,16.984,19.363,2.511,2.901,title)
      // 左の袖は一枚の切り抜き。裏から見た時はスプーンが右。文のある面は反転しない。
      const back=b-.272,face=b-.255
      box(lip,16.845,L+.012,2.213,2.373,back+.003,face-.003)
      end(white,face,16.474,16.97,2.047,2.553,sign)
      end(white,back,16.97,16.474,2.047,2.553,[sign[0]+sign[2],sign[1],-sign[2],sign[3]])
      // 図柄と同じ座標で小口を閉じる。点群に板厚はなく、斜めからの実写に合わせた近似。
      const line=[[4,80],[9,80],[12,62],[18,51],[25,46],[13,25],[14,16],[22,9],[31,8],[38,13],
        [49,40],[53,40],[61,26],[73,19],[88,16],[101,18],[113,24],[121,35],[125,51],
        [140,56],[150,64],[157,80],[167,80],[167,109],[155,109],[141,167],[33,167],[16,109],[4,109]]
      const edge=([x,y],d)=>[16.474+.496*x/172,2.553-.506*y/180,d]
      for(let i=0;i<line.length;i++){
        const p=line[i],q=line[(i+1)%line.length]
        quad(black,edge(p,back),edge(p,face),edge(q,face),edge(q,back))
      }
      // 正面の白い案内板を囲む銀色の枠と上の返し。既存の窓縦枠と離す。
      for(const u of [17.246,19])box(rail,u-.012,u+.012,1.689,2.244,b+.01,b+.062)
      box(rail,17.234,19.012,2.244,2.267,b+.01,b+.084)
      box(lip,17.258,18.988,2.219,2.244,b+.018,b+.054)
      box(rail,17.258,18.988,1.689,1.709,b+.01,b+.062)
      box(lip,19.24,19.692,1.813,2.285,b-.371,b-.251)
      end(white,b-.247,19.254,19.678,1.831,2.265,illy,true)
      end(white,b-.376,19.678,19.254,1.831,2.265,illy,true)
      side(white,L-.007,b-.631,b-.094,1.179,1.95,menu)
      end(white,b+.039,17.266,17.535,1.269,1.659,menu)
      end(white,b+.041,17.555,17.848,1.312,1.665,ice)
      end(white,b+.041,17.867,18.053,1.375,1.664,granita)
      end(milk,b+.042,18.241,18.542,1.273,1.66)
      end([.78,.447,.066],b+.044,18.269,18.38,1.379,1.492)
      end([.902,.689,.186],b+.044,18.392,18.515,1.379,1.492)
      end(white,b+.041,18.56,18.968,.992,1.674,orange)
      for(const u of [17.214,19.011])box(rail,u-.013,u+.013,.264,2.323,b+.019,b+.034)
      const d1=mid+.069,d2=b-.19
      quad([.884,.866,.828],[20.358,1.189,d2],[20.358,1.189,d1],[R+.042,2.37,d1],[R+.042,2.37,d2])
      for(const d of [d1+.032,d2-.032]){
        box(rail,R+.01,R+.064,1.164,2.382,d-.016,d+.016)
        box(rail,R+.061,20.339,1.145,1.169,d-.015,d+.015)
      }
      box(lip,20.329,20.383,1.151,1.197,d1,d2)
      for(const d of [d1+.008,d2-.008])quad(rail,[R+.042,2.37,d],[20.358,1.189,d],[20.35,1.142,d],[R+.042,2.314,d])
    }else{
      end(white,b+.043,17.267,18.991,2.059,2.498,panini)
      side(white,L-.007,b-.62,b-.082,1.124,1.903,meal)
    }
  }
  booth(...booths[0],true)
  booth(...booths[1],false)
  // 画面の足元には独立した張り出し。短辺の両端は降段、長辺は平らな白い小口。
  const [l,r,a,b]=panel
  const [front,edge,short,long]=deck
  contact(front,edge,short,long,.52,.29)
  box(lip,front+.043,edge-.04,-.006,.096,short+.042,long-.045)
  box(grey,front+.023,17.362,.082,.52,short+.036,long-.036)
  box(milk,front,17.382,.52,.572,short,long)
  box(grey,17.353,edge,.077,.528,a-.020,b+.022)
  box(milk,17.38,edge,.526,.572,a-.019,b+.021)
  for(let i=0;i<3;i++){
    const u=17.38+.264*i,h=.429-.143*i
    for(const [s,t] of [[short+.026,a-.021],[b+.023,long-.026]]){
      box(grey,u,u+.264,-.004,h-.023,s,t)
      box(bone,u,u+.264,h-.023,h,s,t)
      box(lip,u+.242,u+.264,h,h+.002,s,t)
    }
  }
  for(const [d,sgn] of [[short+.027,1],[long-.027,-1]]){
    const mount=sgn===1?short+.03:long-.03
    for(const u of [17.397,18.096]){
      const y=1.64-.526*(u-17.397)
      box(rail,u-.016,u+.016,.143,y,mount-.017,mount+.017)
    }
    for(const e of [-.015,.015]){
      quad(rail,[17.386,1.625,d+e],[18.12,1.24,d+e],[18.12,1.277,d+e],[17.386,1.662,d+e])
    }
    quad(milk,[17.386,1.662,d-.015],[17.386,1.662,d+.015],[18.12,1.277,d+.015],[18.12,1.277,d-.015])
  }
  for(let i=1;i<6;i++){
    const d=short+(long-short)*i/6
    side(grey,front+.021,d-.009,d+.009,.093,.515)
  }
  contact(l,r,a,b,.46,.48)
  box(shade,l+.076,r-.076,-.004,.116,a+.029,b-.029)
  box(grey,l+.002,r-.002,.093,4.127,a+.046,b-.046)
  box(rail,l-.011,r+.011,4.092,4.154,a-.016,b+.016)
  for(const u of [l,r]){
    const sg=u===l?-1:1
    box(black,u-.018,u+.018,1.537,4.099,a+.036,b-.036)
    box(lip,u-.018,u+.018,1.518,1.557,a+.036,b-.036)
    box(rail,u-.019,u+.019,.097,1.517,a+.038,b-.038)
    for(let j=1;j<6;j++){
      const d=a+j*(b-a)/6
      side(lip,u+sg*.021,d-.003,d+.003,.106,1.509)
    }
    // 4K 観測の左右2段ずつ。投影面を覆わず、小口に取り付ける。
    for(const d of [a-.039,b+.039])for(const y of [1.597,3.091]){
      box(shade,u-.046,u+.046,y,y+.908,d-.051,d+.051)
      side(black,u+.048*sg,d-.048,d+.048,y+.019,y+.898)
      for(const v of [y+.178,y+.729])box(lip,u-.032,u+.032,v,v+.039,d-.074,d+.074)
    }
  }
  // 反対側も点灯するが同時の番組は不明。実写の静止案内と短い動画観測を別面で扱う。
  side(white,r+.021,b-.078,a+.078,1.564,4.068,panelDay,true)
  const fixed=lit.length
  for(const sheet of [panelDay,skyCard,circleCard,globeCard,wordCard,breakCard,whiteCard])
    side(white,l-.021,a+.078,b-.078,1.564,4.068,sheet,true)
  // 画面と赤い袖看板に発光材を使い、金属・印刷材には既存の環境光を使う。
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices.concat(lit))
  geo.addGroup(0,indices.length,0)
  geo.addGroup(indices.length,fixed,1)
  geo.addGroup(indices.length+fixed,6,1)
  geo.computeVertexNormals();geo.computeBoundingSphere()
  const map=lettering(),mat=light.material(10,map,white,true),screen=light.material(11,map,white,true)
  // ガラスは印刷領域を使わず、同じ面の影を保ったまま外光と室内の反射を分ける。
  const output='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  mat.fragmentShader=mat.fragmentShader.replace(output,`
    vec2 room=P.xz+vec2(244.877,55.3731);
    float across=dot(room,vec2(-.2847362,.9586059));
    float depthK=dot(room,vec2(-.9586059,-.2847362));
    if(U.x>.988&&U.y<.121){
      vec3 ray=reflect(-view,n);
      vec3 skyPart=atmosphere(ray);
      float fresnel=.053+.806*pow(1.-sat(dot(n,view)),5.);
      vec3 groundK=vec3(.34,.311,.246)*mix(.82,.094,power);
      vec3 env=mix(groundK,skyPart,smoothstep(-.13,.21,ray.y));
      result=mix(result,env,fresnel);
      result+=vec3(.127,.077,.048)*power*smoothstep(.42,1.33,P.y)*(.23+.76*sat(1.-abs(ray.x)));
    }
    if(power>.001){
      float edgeDistance=max(abs(depthK-44.231)-2.03,.0);
      float frontDistance=18.164-across;
      float spill=power*max(n.y,.0)*smoothstep(-.24,.51,frontDistance)/(1.+.49*frontDistance*frontDistance+1.01*edgeDistance*edgeDistance);
      result+=base*vec3(.824,.807,.822)*spill;
      float nearWindow=min(abs(depthK-33.98),min(abs(depthK-21.271),abs(depthK-24.33)));
      float toward=1.-smoothstep(.66,1.72,nearWindow);
      float inside=smoothstep(16.64,17.042,across)*(1.-smoothstep(19.12,19.39,across));
      result+=base*vec3(.507,.377,.255)*inside*toward*(1.-smoothstep(1.97,2.45,P.y))*power;
    }
    `+output)
  // freeMeshes は先頭の材質に解放を委ねる。画面側も同時に解放する。
  mat.addEventListener('dispose',()=>{screen.dispose();map.dispose()})
  const obj=new T.Mesh(geo,[mat,screen])
  obj.name='イタリア館右手・カフェと軽食の二棟・映像案内板'
  // 4K散策 xDMGTCfOWek 2438.50〜2451秒の背景・円・館名の順だけを観測通りに一度表示。
  // 切替は前後の採取時刻の中点。停止後は案内に戻す。番組の周期やキャラクター動作は推定しない。
  const startIndex=indices.length+fixed,state=geo.groups[2]
  let approach=null
  const [cx,,cz]=at(l,0,(a+b)*.5)
  obj.onBeforeRender=(_,scene,cam,g,material,group)=>{
    if(group!==state||material!==screen)return
    const x=cam.position.x-cx,z=cam.position.z-cz,s=light.uniforms.time.value
    if(approach===null&&x*ux+z*uz<-.2&&x*x+z*z<27*27&&cam.position.y<9)approach=s
    const t=approach===null?-1:s-approach
    const frame=t<0||t>=12.5?0:t<3.25?1:t<4.51?6:t<6.055?2:t<7.81?3:t<11.825?4:5
    state.start=startIndex+frame*6
  }
  meshes.push(obj)
  const contactMesh=feet.add()
  contactMesh.removeFromParent()
  contactMesh.name=obj.name+'の接地影'
  contactMesh.material.addEventListener('dispose',()=>contactMesh.dispose())
  meshes.push(contactMesh)
}
