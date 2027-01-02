import {record,follow,outline} from './ext-l-ink.js'
// 047 イタリア館の右手。軸は italy-foyer.js と共通。点群 06OC95884A、会期の実写、夜景 vPWY753z1mw。
// 手前はカフェ、奥が軽食。屋外の画面は日付と催事名を突合した9月24日の案内一場面、別の散策時の切替。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {fixedPrint} from './static-memory.js'
import {contacts} from './contacts.js'

const ux=-.2847362,uz=.9586059,ox=-244.877,oz=-55.3731
const at=(u,y,d)=>[ox+ux*u-uz*d,y,oz+uz*u+ux*d]
const booths=[[28.798,35.98],[19.183,26.38]]
const deck=[15.23,18.166,41.197,47.253]
const panel=[18.164,19.324,41.983,46.479]
// 公式の地形には含まれない仮設。2本の列の間には通り抜けを残す。
const railsLeft=[[14.003,42.354,.88],[14.437,40.713,.88],[14.968,39.009,.88],[15.35,37.45,.88]]
const railsRight=[[15.055,42.145,.827],[15.054,43.582,.827],[15.052,45.435,.827]]
const pots=[[16.633,31.971],[16.633,32.745]]
const italySign=[13.925,43.25]
function queue(u,d){
  if((u-italySign[0])**2+(d-italySign[1])**2<.294**2)return true
  for(const pts of [railsLeft,railsRight])for(let i=1;i<pts.length;i++){
    const [x,z]=pts[i-1],a=pts[i][0]-x,b=pts[i][1]-z
    const q=Math.max(0,Math.min(1,((u-x)*a+(d-z)*b)/(a*a+b*b)))
    if((u-x-q*a)**2+(d-z-q*b)**2<.211**2)return true
  }
  return false
}
export function italianKiosksBlocked(x,z){
  if(x< -296||x> -265||z< -55.35||z> -40.46)return false
  const u=(x-ox)*ux+(z-oz)*uz,d=-(x-ox)*uz+(z-oz)*ux
  if(u>13.57&&u<15.75&&d>36.8&&d<45.82&&queue(u,d))return true
  if(d>31.55&&d<33.16&&u>16.264&&u<17.01){
    for(const [x,z]of pots)if(Math.abs(u-x)<.365&&Math.abs(d-z)<.365)return true
  }
  if(u<15.04||u>20.52)return false
  if(d>deck[2]-.14&&d<deck[3]+.14&&u>deck[0]-.14&&u<deck[1]+.14)return true
  if(d>32.44&&d<35.94&&u>19.22&&u<20.51)return true
  if(d>panel[2]-.14&&d<panel[3]+.14&&u>panel[0]-.14&&u<panel[1]+.14)return true
  for(const [a,b] of booths)if(d>a-.139&&d<b+.139&&u>16.79&&u<19.446)return true
  return false
}
const title=[10,8,1000,164],plate=[8,196,812,246],sign=[842,201,172,180]
const menu=[12,464,358,512],meal=[392,464,269,438],processSheet=[670,464,84,372],panelDay=[1036,12,996,563]
const illy=[783,479,225,227],groove=[1830,594,200,122]
const coffee=[779,734,203,236],panini=[1830,734,208,88]
const ice=[837,389,54,80],granita=[901,389,53,80],orange=[963,389,49,80]
const skyCard=[1034,590,385,206],circleCard=[1438,590,174,206],globeCard=[1640,590,174,206]
const directions=[1034,808,385,206]
const wordCard=[1438,808,385,206],breakCard=[1860,848,128,32],glassTile=[2028,924,8,8],whiteCard=[1870,938,42,36]
function lettering(){
  const page=document.createElement('canvas')
  page.width=2048;page.height=1024
  const ctx=record(page)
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
  area(title,'#fffdf6',()=>{
    outline(ctx,'M85 43L85 72L80 72L77 59L70 48L62 43L53 42L45 45L38 54L35 69L34 90L35 111L39 126L46 135L56 138L67 136L77 128L83 118L88 121L83 132L76 140L66 144L52 146L37 143L26 136L17 125L12 113L9 92L11 72L17 57L25 45L38 37L51 35L62 36L76 42L80 39L82 36L85 36ZM93 145L93 140L99 137L132 35L138 35L169 137L176 140L176 145L138 145L138 140L146 137L138 111L116 111L109 136L121 140L121 145ZM118 103L137 103L127 71ZM181 35L249 35L250 66L245 66L241 52L237 45L225 42L214 42L214 83L221 83L227 80L230 66L235 66L235 110L230 110L227 96L222 90L214 90L214 136L225 140L225 145L181 145L181 140L192 136L192 44L181 40ZM255 35L323 35L324 66L319 66L315 52L311 45L299 42L288 42L288 83L295 83L301 80L304 66L309 66L309 110L304 110L301 96L296 90L288 90L288 136L299 140L299 145L255 145L255 140L266 136L266 44L255 40ZM329 35L397 35L398 66L393 66L388 52L383 45L372 42L361 42L361 83L368 83L374 80L377 67L382 67L382 109L377 109L374 96L368 90L361 90L361 137L372 137L383 134L391 125L396 112L400 112L398 145L329 145L329 140L340 136L340 44L329 40ZM359 28L366 5L383 9L366 28Z',red,{even:true})
    outline(ctx,'M433 56L443 57L448 61L451 68L450 77L446 83L439 89L452 112L457 98L452 96L452 91L472 91L472 96L466 99L457 119L465 131L471 130L473 125L476 127L473 137L468 144L460 145L455 144L446 137L437 144L424 146L416 143L411 138L407 131L406 122L408 111L414 102L422 96L415 81L416 70L421 61L427 57ZM435 82L441 78L443 71L442 66L439 62L434 62L430 67L431 74ZM426 102L422 110L423 124L428 133L433 136L443 132Z','#191d27',{even:true})
    outline(ctx,'M556 36L556 70L551 70L546 55L538 46L526 42L516 45L509 55L506 70L505 91L506 112L510 127L516 136L527 140L538 136L538 100L527 97L527 91L570 91L570 97L561 100L561 135L547 142L526 146L509 143L498 136L488 125L483 110L481 92L483 72L488 57L498 45L510 37L522 35L535 36L547 42L551 40L553 36ZM575 35L643 35L644 66L639 66L634 52L629 45L618 42L607 42L607 83L614 83L620 80L623 67L628 67L628 109L623 109L620 96L614 90L607 90L607 137L618 137L629 134L637 125L642 112L646 112L644 145L575 145L575 140L586 136L586 44L575 40ZM652 35L697 35L697 40L685 44L685 137L695 137L705 134L713 124L718 109L723 109L720 145L652 145L652 140L662 136L662 44L652 40ZM729 145L729 140L735 137L768 35L774 35L806 137L812 140L812 145L774 145L774 140L782 137L775 111L752 111L745 136L757 140L757 145ZM754 103L773 103L763 71ZM818 35L897 35L898 69L893 69L889 52L882 44L869 42L869 136L880 140L880 145L835 145L835 140L846 136L846 42L833 44L826 52L821 69L818 69ZM987 90L986 104L981 118L975 129L965 138L956 143L945 145L934 143L924 138L915 129L908 118L904 104L903 90L904 76L908 62L915 51L924 42L934 37L945 35L956 37L965 42L975 51L981 62L986 76ZM964 90L963 105L960 119L956 130L951 137L945 139L939 137L934 130L930 119L927 105L926 90L927 75L930 61L934 50L939 43L945 41L951 43L956 50L960 61L963 75Z',green,{even:true})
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
    ctx.strokeStyle=dark;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(135,72,62,27,-.07,0,2*Math.PI);ctx.stroke()
    path('M83 78Q93 47 138 49Q184 51 190 71Q158 103 83 78','#c56b17')
    path('M73 81Q121 108 196 76Q169 118 102 100Q77 95 73 81 M92 104Q147 124 187 96Q150 141 92 104 M107 119Q160 142 187 112Q191 132 166 135Q134 136 107 119',dark)
    text('I I A C',135,162,29,141,dark,'Georgia,serif')
    rect(107,183,57,2,'#bf8b36')
    text('INTERNATIONAL INSTITUTE',135,202,12,189,dark,'Georgia,serif',450)
    text('OF COFFEE TASTERS',135,220,12,164,dark,'Georgia,serif',450)
    rect(278,34,1.5,174,'#938d84')
    for(let i=0;i<2;i++){
      ctx.save();ctx.translate(412,26);ctx.scale(i?-1:1,1)
      const c=i?red:green
      path('M0 22V51Q-37 50-45 90L-73 81L-85 48L-73 44L-58 58L-63 19L-46 11L-36 30Q-21 20 0 22 M-45 96L-79 83L-79 103L-50 117L-50 130L-73 121L-73 143L-61 149L-61 174L-42 187L-45 128Z',c)
      if(i)path('M0 0L19 6L18 30L0 23L0 54Q-30 55-41 86L-54 65Q-50 46-28 33L-31 10Z',red)
      ctx.restore()
    }
    text('I T A L I A',646,80,50,243)
    text('2025年大阪・関西万博',646,135,20,255)
    text('EXPO 2025 OSAKA',646,172,23,255)
  })
  area(illy,'#d80b20',(w,h)=>text('illy',w/2,h/2+5,151,168,'white','Georgia, serif','italic bold'))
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
  // 八月03の現地メニュー。可搬板を通路に増設せず、既存の店際の紙面に読めた品名を組む。
  area(meal,'#f0ebdf',(w,h)=>{
    const blue='#1b284a',serif='Georgia,serif'
    ctx.strokeStyle=blue;ctx.lineWidth=3;ctx.strokeRect(3,3,w-6,h-6)
    text('CAFFÈ ITALIA',118,26,19,191,blue,serif,'italic bold')
    text('by IIAC J',95,48,12,112,blue,serif,'italic bold')
    text('PERONI',167,48,8,49,ink,serif)
    text('ITALIA',209,48,8,30)
    text('I I A C',230,26,9,36,ink,serif)
    rect(11,63,w-22,1,blue)
    const group=(x,y,s,jp,foods,gap,round)=>{
      rect(x,y,118,13,blue);text(s,x+42,y+6,10,80,cream,serif);text(jp,x+99,y+7,7,34,cream)
      for(const [i,[name,price]]of foods.entries()){
        const v=y+14+i*gap
        rect(x,v+4,36,gap-7,'#453127')
        ctx.fillStyle=round?'#ae6026':'#c49055'
        ctx.beginPath();ctx.ellipse(x+18,v+gap*.5,16,(gap-10)*.45,-.25,0,2*Math.PI);ctx.fill()
        for(let j=0;j<11;j++)rect(x+6+(j*7)%23,v+gap*.5+(j*5%13-6),5,3,['#4e621e','#e2bf8f','#a72215','#492919'][(i+j*3)%4])
        text(name,x+77,v+gap*.32,8,76,blue,serif)
        if(price)text(price+'yen',x+92,v+gap*.78,8,50,ink,serif)
      }
    }
    group(12,72,'PINSA','ピンサ',[['REGINA','1,600'],['TONNO','1,600'],['SAPORITA','1,700'],['VEGANA','1,700']],40,true)
    group(12,251,'PUCCIA','プッチャ',[['PARMIGIANA','1,700'],['','1,700'],['PORCHETTA','1,900']],39,false)
    group(138,72,'ANTIPASTI','前菜',[['Caprese','1,600'],['Arancino al ragù di manzo Giapponese','1,200']],42,true)
    group(138,175,'PANINI TOSTATI','ホットサンド',[['Uova al tartufo Italiano','1,500'],['Pomodoro e Mozzarella','1,600']],41,false)
    group(138,275,'BOMBOLONI','ボンボローニ',[['Crema Pasticcera','700'],['Caramello e Mandorle','800'],['Pistacchio Siciliano','900']],31,true)
    text('WATER',41,400,10,45,blue,serif);text('ALL 450yen',109,400,10,60,blue,serif)
    text('PERONI',41,419,10,45,blue,serif);text('1,450yen',109,419,10,60,blue,serif)
  })
  // 盛夏00・12の右端。工程の絵は器具だけを簡略化。隠れた文末は推定しない。
  area(processSheet,'#ecd4be',(w,h)=>{
    rect(0,0,w,106,'#efeadc')
    for(const [i,s]of ['ゴミ箱','大屋根リング','','Trash can','go left around','the ring'].entries())text(s,w*.5,11+i*15,10,w-8,ink,'serif',450)
    text('PINSA!',w*.61,125,16,50,red,'Georgia,serif','italic bold')
    ctx.strokeStyle='#735544';ctx.lineWidth=1.2
    const rim=(x,y,a,b)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*Math.PI);ctx.stroke()}
    for(const x of [10,31,52,73]){ctx.strokeRect(x-5,147,10,12);rim(x,147,5,2)}
    ctx.strokeRect(10,188,28,28);rim(24,188,14,5);rim(24,210,9,3)
    for(const x of [25,58])rim(x,243,13,8)
    for(let i=0;i<3;i++)ctx.strokeRect(8,269+10*i,30,9)
    for(let i=0;i<5;i++)rim(61,284,16-i*3,13-2*i)
    rim(34,335,26,11);rim(34,335,22,8)
    text('PINSA!',58,358,11,43,red,'Georgia,serif','italic bold')
  })
  area(groove,'#fcfbf7',(w,h)=>{
    for(let x=0;x<w;x+=8){rect(x,0,2,h,'#cbc9c3');rect(x+2,0,1,h,'#dedad4');rect(x+3,0,2,h,'#ffffff')}
  })
  area(coffee,'#dd82b3',(w,h)=>{
    ctx.scale(w/203,h/236)
    for(const [j,s] of ['Sorbetto Tarocco Orange','Olio di Oliva & Sale','Tiramisù','Lemon Sorbet','Sorbetto Mango','Fragola','Pistacchio','Amarena'].entries()){
      const x=2+100*(j>>2),y=2+58*(j%4)
      rect(x,y,98,56,'#fffff9');text(s,x+59,y+14,11,74,dark,'Georgia,serif')
      const col=['#d86a24','#8eaa37','#653f28','#ecd122','#e3970f','#e82827','#aabd62','#79201c'][j]
      ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x+13,y+15,9,6,-.44,0,2*Math.PI);ctx.fill()
      const jp=['タロッコオレンジシャーベット','オリーブオイル塩','ティラミス','レモンシャーベット','マンゴーシャーベット','いちご','ピスタチオ・シチリア','アマレーナ'][j]
      text(jp,x+50,y+31,9,93,dark)

    }
  })
  // 取材34。カフェの正面は左から白地の8枠、オレンジのグラニータ、白い2列、青いポスター。
  area(ice,'#f6f0e3',(w,h)=>{
    rect(2,2,50,14,'#b89359');rect(4,7,46,8,'#efe5c8')
    for(const [i,c]of ['#d38829','#f2bd53','#c64833','#593629'].entries()){
      const x=14+(i%2)*25,y=i>1?63:37
      ctx.beginPath();ctx.ellipse(x,y,10,12,0,0,2*Math.PI);ctx.strokeStyle='#5e5b55';ctx.stroke()
      ctx.beginPath();ctx.arc(x,y+2,7.2,0,2*Math.PI);ctx.fillStyle=c;ctx.fill()
    }
  })
  area(granita,'#faf7eb',(w,h)=>{
    rect(2,2,49,33,'#d6691b')
    text('グラニータ',26,14,5,43,cream)
    text('GRANITA',26,24,9,44,cream)
    rect(3,44,22,22,'#c06128');rect(4,46,20,18,cream)
    text('¥1,450-',15,72,7,26,ink,'serif')
    rect(26,36,25,42,'#1e4857')
    path('M29 52H47L43 73H32Z','#ed8424');path('M29 52Q38 39 47 52Z','#f6cb60')
    rect(38,40,1,12,cream)
  })
  area(orange,'#274e77',()=>{
    text('APEROL',17,9,9,29,cream)
    text('SPRITZ',17,17,8,30,cream)
    text('JOIN',15,24,6,17,cream)
    text('THE JOY',16,30,6,21,cream)
    for(const [x,y]of [[27,35],[39,42]]){
      ctx.save();ctx.translate(x,y);ctx.rotate(.17)
      path('M-7 0H7V13Q7 23 1 24V36H7V37H-7V36H-1V24Q-7 23-7 13Z','#eae4cf')
      path('M-6 3H6V13Q5 23 0 23Q-6 22-6 13Z','#e64a15');rect(-4,6,1,8,'#f8b35e');ctx.restore()
    }
    rect(7,44,4,18,'#552222');rect(4,55,10,23,'#bc341b');rect(5,62,8,10,'#eee5b3')
  })
  area(panini,'#f9f8f3',(w,h)=>{text('CAFFÈ ITALIA',w/2,33,29,w-12,ink,'Georgia,serif');text('by IIAC J',w/2,66,23,w-28)})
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
  area(circleCard,'#fbfbf9',()=>globe(85,103,55,'EXPO 2025 OSAKA',false))
  area(globeCard,'#fbfbf9',()=>globe(87,109,58,'EXPO 2025 OSAKA',true))
  area(wordCard,'#fafafa',(w,h)=>{
    for(const [i,s] of ['ART REGENERATES LIFE','ITALY PAVILION','EXPO 2025 OSAKA'].entries())
      text(s,w*.62,44+17*i,15,w*.46,'#142f55')
    text('EXPO 2025',w*.547,116,10,w*.18,red)
    text('I T A L I A',w*.728,116,11,w*.181,green)
    globe(w*.523,h*.984,52,'',true)
  })
  // 盛夏05の三方向。実写で目印になる太い矢印・二言語の行と国旗色の折返しを同じ位置に。
  // 小さいマークは印刷の配色で示す。判読できない下部の小字は記さない。
  area(directions,'#fafbff',(w,h)=>{
    ctx.scale(w/450,h/300)
    rect(149,5,1.5,282,'#a8a9b2');rect(299,5,1.5,282,'#a8a9b2')
    for(const x of [0,150,300]){
      const cafe=x>0,base=x+75
      if(cafe){
        ctx.strokeStyle='#6e504a';ctx.lineWidth=1.3
        ctx.beginPath();ctx.ellipse(x+25,24,14,4,-.24,0,Math.PI*2);ctx.stroke()
        rect(x+14,28,22,1.7,'#ae6d4b')
        text('CAFFÈ',x+26,38,7,33,'#534843','Georgia,serif')
      }else text('EATALY',x+39,32,11,61,'#756d66','Georgia,serif')
      const a=x+(cafe?63:91)
      rect(a-19,13,.8,29,'#b5b0ab')
      ctx.save();ctx.translate(a,14)
      path('M-14 25L-12 5L0 0V4Q-9 5 -7 22Z',green)
      path('M0 0L11 5L14 24L6 22Q6 5 0 4Z',red)
      ctx.restore()
      text('ITALIA',a+(cafe?42:31),27,11,cafe?55:41,ink,'Georgia,serif',750)
      text('EXPO 2025 OSAKA',a+(cafe?42:31),37,5.1,cafe?52:42,ink)
      rect(x+10,52,130,1.5,'#a9adb7')
      const lines=x===0?['Restaurant','レストラン','3F']:x===150?['Food','ピンサ(Healthy','Pizza) ライスコ','ロッケ ドーナツ']:['Caffe’ &','Gelato','カフェ＆ジェ','ラート']
      for(const [i,str] of lines.entries())
        text(str,base,78+i*26,i===0||str==='Gelato'?24:i===3||x===150?17.5:20.5,137,'#1f2031',undefined,750)
    }
    path('M26 190L50 168V180H122V200H50V213Z M226 170L200 192H214V240H238V192H252Z M332 187H401V174L426 198L401 221V208H332Z','#142037')
    path('M0 230L46 243L14 281L102 300H0Z','#177d61')
    path('M0 270L83 288L88 300H0Z','#0c5246')
    path('M450 260L391 281L434 279L362 300H450Z','#c3343b')
    path('M450 284L423 293L389 300H450Z','#973039')
    for(const x of [108,273,397]){
      ctx.save();ctx.translate(x,x===108?255:x===273?237:245)
      path('M-10 0Q-14 -14 -2 -16Q11 -17 10 -4L5 5H-5Z','#433441')
      path('M-6 -6L0 -9L6 -6L4 1L0 4L-6 1Z','#eabfa1')
      path('M-4 4H4L10 19L2 25L-7 24L-9 9Z',x===397?'#b4313f':'#39557a')
      path('M-3 5L1 13L4 5Z','#eaedeb')
      ctx.restore()
    }
    rect(188,278,10,7,green);rect(207,278,10,7,red)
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
  // 正面ガラスを黒い不透明面から分離。ピンサの展示箱と同じ透過描画で処理する。
  const pane=[],shadeIndex=[],paneUV=[]
  function transparent(a,b,c,d,k){
    const i=pane.length/3
    for(const v of [a,b,c,d])pane.push(...at(...v))
    paneUV.push(0,k,1,k,1,k+1,0,k+1)
    shadeIndex.push(i,i+1,i+2,i,i+2,i+3)
  }
  function panes(){
    const frame=new T.BufferGeometry()
    frame.setAttribute('position',new T.Float32BufferAttribute(pane,3))
    frame.setAttribute('uv',new T.Float32BufferAttribute(paneUV,2))
    frame.setIndex(shadeIndex)
    const clear=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,side:T.DoubleSide,fragmentShader:varying+air+`
     uniform float captureFloor;
     void main(){
       if(P.y<captureFloor)discard;
       vec3 ray=normalize(P-cameraPosition),n=normalize(cross(dFdx(P),dFdy(P)));
       vec3 bounce=reflect(ray,n);
       float viewEdge=pow(1.-abs(dot(ray,n)),4.);
       float sash=step(3.5,U.y),display=step(1.5,U.y)-sash;
       float dark=max(night,smoothstep(.14,.79,after));
       vec3 env=mix(vec3(.248,.258,.251)*(1.-dark*.86),atmosphere(bounce),smoothstep(-.24,.21,bounce.y));
       vec2 f=vec2(U.x,U.y-2.*display-4.*sash);
       vec2 edge=min(f,vec2(1.)-f);
       vec2 feather=smoothstep(vec2(.0),vec2(.006)+fwidth(f),edge);
       float rim=1.-min(feather.x,feather.y);
       vec3 tint=mix(vec3(.065,.095,.121),vec3(.034,.031,.03),dark);
       vec3 col=mix(tint,env,.353+.456*viewEdge+.102*display);
       col+=mix(vec3(.451,.46,.431),vec3(.278,.184,.083),dark)*rim*display;
       float alpha=mix(.535,.155,display)-.211*sash+viewEdge*.293+rim*display*.306;
       col+=vec3(.073,.069,.052)*(1.-dark)*(1.-display)*smoothstep(-.3,.21,bounce.y);
       if(U.y>5.5){
         // 設計3・構造9・園路A5。木下地を透かす繊維膜。縦枠間の反射は金物より弱く。
         vec2 u=vec2(U.x,U.y-6.);
         vec2 thread=u*vec2(29.,117.);
         vec2 line=1.-smoothstep(vec2(.045),vec2(.099)+fwidth(thread),abs(fract(thread)-.5));
         float fiber=max(line.x,line.y)*(1.-smoothstep(.08,.62,fwidth(thread.x)));
         float border=1.-smoothstep(.008,.033+fwidth(u.x),min(u.x,1.-u.x));
         float baseGlow=exp(-.96*P.y);
         float timber=exp(-9.1*abs(u.x-.54));
         float warmth=.85+.16*timber+.13*fiber;
         col=mix(vec3(.611,.512,.421),vec3(.924,.603,.351)*(.73+1.32*baseGlow),dark)*warmth;
         col+=vec3(.143,.127,.111)*border;
         alpha=.385+.217*border+.116*fiber+.166*dark;
       }
       gl_FragColor=vec4(haze(col,P),min(alpha,.91));
     }`})
    clear.forceSinglePass=true
    const obj=new T.Mesh(frame,clear)
    obj.name='イタリア館右手・カフェの引戸と軽食の陳列ケース'
    obj.userData.group=40;meshes.push(obj)
  }
  // 盛夏04、08と夜の7.208秒、25.777秒。壁際の金具から持ち出す二列。通路に中心柱を立てない。
  function bar(k,p,q,width,height=width){
    const P=new T.Vector3(...p),Q=new T.Vector3(...q),axis=Q.clone().sub(P).normalize()
    const up=Math.abs(axis.y)>.99?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
    const v=axis.clone().cross(up).normalize(),w=axis.clone().cross(v)
    v.multiplyScalar(width*.5);w.multiplyScalar(height*.5)
    const pts=x=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>x.clone().addScaledVector(v,a).addScaledVector(w,b).toArray())
    const A=pts(P),B=pts(Q)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(k,A[i],A[j],B[j],B[i])
    }
    quad(k,...A.reverse());quad(k,...B)
  }
  function shadePair(mid){
    const frame=[.062,.058,.059],strut=[.16,.143,.136]
    const x=15.367,mast=16.85,edge=2.59
    box(frame,mast-.039,mast+.039,.008,2.947,mid-.039,mid+.039)
    box(lip,mast-.058,mast+.058,.003,.065,mid-.07,mid+.07)
    box(strut,mast-.052,mast+.052,2.811,2.977,mid-.086,mid+.086)
    box(frame,mast-.054,mast+.054,1.65,1.767,mid-.081,mid+.081)
    for(const s of [-1,1]){
      const d=mid+s*1.476,half=1.414,deep=1.427
      // 先端の骨と張った布。四辺の中央で撓ませ、峰を通る縫い目と縁を閉じる。
      const pole=[x,2.947,d],center=[x,2.286,d]
      const corner=(a,b,h)=>[x+half*a,h,d+deep*b]
      const points=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
      const cloth=[[.601,.499,.421],[.557,.454,.377],[.636,.534,.451],[.57,.463,.386]]
      const ring=(j,t)=>{
        const [a,b]=points[j]
        return corner(t*a,t*b,edge+(.329*(1-t))-.048*(1-a*a*b*b)*t)
      }
      const down=(p,k)=>[p[0],p[1]-k,p[2]]
      for(let i=0;i<8;i++){
        const j=(i+1)%8,k=cloth[i>>1],u=ring(i,1),v=ring(j,1)
        quad(k,u,ring(i,.068),ring(j,.068),v)
        quad([.373,.314,.275],u,v,down(v,.032),down(u,.032))
        const hub=down(pole,.085),tip=down(u,.026)
        bar(frame,hub,tip,.022,.025)
        const brace=hub.map((a,i)=>a*.507+tip[i]*.493)
        bar(strut,center,brace,.017,.021)
      }
      box(cloth[0],x-.098,x+.098,2.89,2.924,d-.099,d+.099)
      box(frame,x-.027,x+.027,2.242,2.993,d-.027,d+.027)
      box(strut,x-.041,x+.041,2.256,2.324,d-.041,d+.041)
      box(strut,x-.054,x+.054,2.846,2.901,d-.054,d+.054)
      bar(frame,[mast,2.92,mid],[mast,2.935,d],.062,.062)
      bar(frame,[mast,2.935,d],[x,2.967,d],.042,.05)
      bar(strut,[mast,2.423,mid],[mast,2.91,mid+s*.98],.037,.044)
      contact(x-half+.07,x+half-.06,d-deep+.05,d+deep-.05,.236,.77)
    }
  }
  for(const [a,b]of booths)shadePair((a+b)*.5)
  // 盛夏00、盛夏12。前の窓には木の棚、二枚の透明戸と継ぎ、奥の窓にはステンレスの調理台。
  function pinsa(a,b){
    const silver=[.614,.602,.547],brass=[.821,.72,.582],bread=[.731,.404,.146]
    const point=(x,y,z,t,w,h)=>[x+w*Math.cos(t),y,z+h*Math.sin(t)]
    function oval(x,y,z,w,h,height,k,edge,count){
      const p=(j,v)=>point(x,y+v,z,j*Math.PI*2/count,w,h)
      for(let i=0;i<count;i++)quad(edge,p(i,0),p(i,height),p(i+1,height),p(i+1,0))
      for(let i=1;i<count-1;i+=2)quad(k,p(0,height),p(i+2,height),p(i+1,height),p(i,height))
    }
    if(a<22){
      box(rail,L+.084,L+.603,.989,1.105,a+.062,b-.071)
      return
    }
    const span=(b-a)/4,d0=a+span+.044,d1=b-span-.045,m=(d0+d1)/2
    const front=L+.089,far=L+.697,h=1.133,H=1.57
    box(brass,front+.005,far,1.095,h,d0,d1)
    box([.515,.382,.24],front+.018,front+.085,.989,1.095,d0+.023,d1-.023)
    box([.454,.318,.208],far-.073,far,.994,1.095,d0+.023,d1-.023)
    for(const x of [front,far])box(silver,x-.008,x+.008,H,H+.012,d0-.012,d1+.012)
    box(rail,L+.312,far,.928,.994,d0-.014,d1+.014)
    for(const z of [d0,m,d1]){
      box(silver,front-.008,front+.011,h,H,z-.006,z+.006)
      box(lip,front-.013,far,H-.006,H+.014,z-.008,z+.008)
      for(const y of [h+.043,H-.042])box(brass,front-.026,front+.018,y-.018,y+.018,z-.021,z+.021)
    }
    for(const [l,r]of [[d0+.006,m-.006],[m+.006,d1-.006]]){
      transparent([front,h,l],[front,h,r],[front,H,r],[front,H,l],2)
      transparent([front,H+.013,l],[far,H+.013,l],[far,H+.013,r],[front,H+.013,r],2)
    }
    for(const z of [d0,d1])transparent([front,h,z],[far,h,z],[far,H,z],[front,H,z],2)
    // 四角い仮トレーを置換。独立した生地、焼き縁と具。日替わりの個数・順番は近似。
    const garnish=[[.164,.3,.075],[.75,.091,.028],[.819,.647,.325],[.206,.089,.034],[.48,.231,.084]]
    for(let i=0;i<6;i++){
      const row=i%2,j=i>>1,x=front+.151+row*.294,z=d0+.199+j*(d1-d0)/3
      const fill=[[.766,.487,.166],[.584,.252,.069],[.909,.706,.394],[.49,.17,.043],[.827,.585,.216],[.752,.151,.042]][i]
      oval(x,h,z,.122,.181,.031,bread,[.496,.213,.064],12)
      oval(x,h+.03,z,.104,.158,.012,fill,fill,10)
      for(let a=0;a<8;a++){
        const t=2.398*a+i,r=Math.sqrt((a+1)/8),u=x+.076*r*Math.cos(t),v=z+.115*r*Math.sin(t)
        const color=garnish[(a*3+i+(i===4?2:0))%garnish.length]
        oval(u,h+.04,v,.024,.024+(a%3)*.006,.008+.003*(a%2),color,color,4)
      }
    }
    // 鉄板のオーブン、横に見える換気口と白いワイヤー棚。
    const z0=a+.238,z1=a+1.144
    box(lip,R-.984,R-.414,.23,1.014,z0-.024,z1+.024)
    box(rail,R-1.072,R-.401,1.014,1.067,z0-.028,z1+.028)
    box(grey,R-1.052,R-.505,1.067,1.767,z0,z1)
    for(let i=0;i<3;i++){
      const y=1.121+i*.19
      box(shade,R-1.072,R-1.052,y,y+.142,z0+.037,z1-.038)
      box(silver,R-1.118,R-1.072,y+.072,y+.098,z0+.075,z1-.138)
      box(black,R-1.077,R-1.073,y+.043,y+.09,z1-.099,z1-.056)
    }
    box(silver,R-1.083,R-.48,1.767,1.807,z0-.028,z1+.028)
    for(const x of [R-1.003,R-.674])box(white,x-.006,x+.006,1.806,1.891,z0+.078,z1-.08)
    for(let i=0;i<=6;i++){
      const d=z0+.078+i*(z1-z0-.16)/6
      box(white,R-1.011,R-.668,1.873,1.886,d-.006,d+.006)
    }
    box(rail,R-.139,R-.054,1.732,2.014,a+1.213,a+1.516)
    for(const [r,x,c]of [[.117,R-.149,lip],[.073,R-.155,shade]]){
      const point=i=>[x,1.874+r*Math.cos(i*Math.PI/6),a+1.36+r*Math.sin(i*Math.PI/6)]
      for(let i=1;i<11;i+=2)quad(c,point(0),point(i),point(i+1),point(i+2))
    }
  }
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
        if(!gelato&&sg<0){
          const x=u+.019
          transparent([x,lo,d],[x,lo,d+span],[x,hi,d+span],[x,hi,d],4)
          if(a>22&&i===3){
            side(milk,u-.009,d+.038,d+.28,1.065,2.038,processSheet)
            side(bone,u-.006,d+.28,d+.038,1.065,2.038)
          }
        }else if(gelato&&sg<0&&i===0){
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
    if(gelato)box(shade,L+.11,L+.46,1.003,1.10,a+.06,b-.09)
    else pinsa(a,b)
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
      if(gelato){
        const z=b-.035
        transparent([l,.241,z],[r,.241,z],[r,2.34,z],[l,2.34,z],0)
      }else if(r>18.12){
        end(glass,b-.036,l,r,.241,2.34,glassTile)
        quad([.105,.138,.144],[l,1.09,b-.034],[r,1.26,b-.034],[r,2.313,b-.034],[l,2.313,b-.034],glassTile)
      }
    }
    box(seam,18.165,18.192,.859,1.234,b+.03,b+.074)
    if(gelato){
      const paper=[.753,.745,.726]
      end(paper,b+.038,17.258,18.988,1.709,2.219,plate)
      // 引戸越しに文字が反転して見えないよう、紙面と銘板に裏を付ける。
      box(bone,17.258,18.988,1.709,2.219,b+.032,b+.037)

      // CAFFÉ & GELATO の切文字。手前と奥の輪郭と小口は同じ頂点を使う。文字の下の笠木に接続。
      const mark=[[388,9],[384,4],[363,1],[354,27],[355,30],[181,30],[178,31],[177,43],[187,47],[187,133],[178,136],[173,133],[142,34],[138,30],[129,31],[95,133],[91,135],[88,140],[89,149],[93,150],[124,149],[125,137],[115,133],[120,116],[135,116],[140,134],[133,137],[133,145],[134,149],[138,150],[225,150],[229,149],[230,137],[219,132],[219,95],[223,98],[227,114],[238,114],[240,66],[238,62],[235,61],[227,62],[223,77],[219,78],[219,47],[234,49],[242,70],[250,71],[253,69],[255,66],[254,45],[261,47],[261,133],[254,135],[250,140],[252,149],[255,150],[303,149],[303,137],[293,132],[293,95],[297,98],[301,114],[312,114],[314,66],[312,62],[309,61],[301,62],[297,77],[293,78],[293,47],[307,49],[316,70],[324,71],[327,69],[329,66],[328,45],[335,47],[335,133],[328,135],[324,140],[326,149],[329,150],[398,150],[403,145],[403,135],[413,147],[422,151],[438,149],[446,143],[454,149],[468,149],[477,140],[481,125],[476,121],[472,120],[467,126],[462,118],[470,103],[476,98],[478,112],[485,128],[494,139],[506,147],[527,151],[548,147],[564,139],[566,135],[566,104],[574,100],[573,87],[570,86],[523,87],[523,100],[533,104],[533,132],[527,135],[520,132],[514,125],[511,111],[511,71],[514,57],[519,49],[526,47],[535,50],[542,58],[548,74],[559,74],[561,36],[559,32],[556,31],[553,31],[547,36],[536,31],[521,30],[507,33],[495,41],[484,55],[478,72],[476,88],[472,86],[449,87],[455,78],[456,69],[453,59],[443,52],[432,51],[424,53],[417,59],[411,70],[411,83],[416,94],[409,99],[404,108],[393,108],[387,122],[380,130],[366,132],[366,95],[370,99],[374,113],[382,114],[385,113],[387,109],[387,67],[385,63],[382,62],[374,63],[370,76],[366,78],[366,47],[380,49],[384,54],[390,70],[398,71],[401,69],[403,66],[400,31],[371,30],[127,89],[130,98],[125,98],[445,90],[448,88],[447,93],[437,74],[436,68],[436,67],[437,71],[431,129],[428,123],[427,115],[435,130],[82,31],[75,36],[62,31],[50,30],[38,32],[23,41],[12,55],[6,72],[4,92],[7,114],[13,128],[22,139],[35,147],[51,151],[68,149],[79,143],[88,134],[93,123],[91,117],[82,113],[65,131],[56,133],[49,131],[44,124],[40,110],[40,70],[43,56],[48,49],[54,47],[60,48],[67,52],[77,76],[89,76],[90,36],[89,32],[581,47],[581,133],[571,137],[572,149],[575,150],[644,150],[648,147],[652,150],[720,150],[725,147],[729,150],[757,150],[760,149],[762,145],[761,137],[751,133],[756,116],[771,116],[776,134],[770,137],[770,149],[774,150],[816,149],[817,140],[814,135],[810,133],[777,31],[768,30],[763,33],[731,133],[726,136],[728,109],[727,106],[723,104],[716,105],[708,122],[702,130],[690,132],[690,48],[701,43],[701,31],[652,30],[647,34],[643,30],[575,30],[572,31],[571,43],[642,107],[637,110],[633,122],[626,130],[612,132],[612,95],[616,99],[620,113],[628,114],[631,113],[633,109],[633,67],[631,63],[628,62],[620,63],[616,76],[612,78],[612,47],[626,49],[630,54],[634,68],[639,71],[647,69],[649,66],[648,43],[657,47],[657,133],[649,136],[651,112],[650,109],[763,89],[766,98],[761,98],[821,74],[826,70],[831,54],[835,49],[841,48],[841,132],[833,135],[830,140],[831,149],[835,150],[880,150],[884,149],[885,145],[884,137],[874,132],[874,48],[880,49],[884,54],[890,73],[899,74],[899,104],[904,121],[911,133],[921,142],[931,147],[946,150],[957,148],[968,142],[979,132],[986,120],[991,104],[991,76],[986,59],[978,47],[969,38],[957,32],[944,30],[933,32],[922,38],[911,48],[903,63],[902,35],[901,31],[897,30],[818,30],[814,31],[813,35],[813,69],[814,73],[948,133],[942,133],[938,128],[932,104],[931,90],[935,62],[938,52],[945,46],[952,52],[955,62],[959,90],[955,118],[952,128]],ends=[179,182,185,189,193,228,275,305,308,357,370],caps=[150,182,184,183,182,150,183,150,149,187,149,148,187,148,147,187,147,146,187,146,145,187,145,144,187,144,143,187,143,142,187,142,141,141,140,139,139,138,137,139,137,136,139,136,135,139,135,134,139,134,133,132,131,130,132,130,129,132,129,128,132,128,127,132,127,126,132,126,125,132,125,124,132,124,123,132,123,122,114,113,112,114,112,111,114,111,110,114,110,109,114,109,108,114,108,107,114,107,106,114,106,105,105,104,103,105,103,102,105,102,101,105,101,100,96,95,94,96,94,93,96,93,92,96,92,91,96,91,90,96,90,89,96,89,88,96,88,87,96,87,86,96,86,85,85,84,83,85,83,82,85,82,81,85,81,80,85,80,79,85,79,78,76,75,74,76,74,73,76,73,72,76,72,71,76,71,70,68,67,66,68,66,65,68,65,64,68,64,63,68,63,62,68,62,61,68,61,60,59,58,57,59,57,56,59,56,55,59,55,54,59,54,53,59,53,52,59,52,51,50,49,48,50,48,47,50,47,46,50,46,45,50,45,44,42,41,40,42,40,39,42,39,38,42,38,37,42,37,36,42,36,35,42,35,34,33,32,31,33,31,30,33,30,29,33,29,28,33,28,27,27,26,25,22,21,20,22,20,19,22,19,18,22,18,17,22,17,16,22,16,15,22,15,181,179,181,15,179,15,14,179,14,13,179,13,12,179,12,11,8,7,6,8,6,5,8,5,4,4,3,2,4,2,1,4,1,0,4,0,178,4,178,177,4,177,176,176,175,174,176,174,173,176,173,172,176,172,171,168,167,166,168,166,165,168,165,164,168,164,163,168,163,162,168,162,161,168,161,160,168,160,159,168,159,158,191,155,154,191,154,153,191,153,152,191,152,151,191,151,150,191,150,184,149,187,186,149,186,185,188,187,141,133,132,122,115,114,105,69,68,60,60,59,51,43,42,34,23,22,181,23,181,180,180,179,11,4,176,171,4,171,170,4,170,169,169,168,158,156,155,191,156,191,190,156,190,189,156,189,192,192,191,184,183,149,185,183,185,188,183,188,141,183,141,139,139,133,122,139,122,121,139,121,120,139,120,119,139,119,118,139,118,117,116,115,105,69,60,51,24,23,180,24,180,11,24,11,10,4,169,158,4,158,157,157,156,192,184,183,139,117,116,105,117,105,100,117,100,99,70,69,51,70,51,50,25,24,10,192,184,139,139,117,99,139,99,98,139,98,97,76,70,50,27,25,10,192,139,97,192,97,96,192,96,85,192,85,78,33,27,10,33,10,9,33,9,8,157,192,78,157,78,77,34,33,8,4,157,77,4,77,76,4,76,50,4,50,44,43,34,8,8,4,44,8,44,43,194,193,227,194,227,226,194,226,225,194,225,224,194,224,223,194,223,222,194,222,221,194,221,220,213,212,211,213,211,210,213,210,209,213,209,208,213,208,207,213,207,206,213,206,205,205,204,203,205,203,202,205,202,201,205,201,200,205,200,199,205,199,198,205,198,197,197,196,195,197,195,194,197,194,220,197,220,219,197,219,218,197,218,217,214,213,205,205,197,217,205,217,216,205,216,215,205,215,214,257,307,306,257,256,255,257,255,254,253,252,251,253,251,250,253,250,249,253,249,248,253,248,247,253,247,246,253,246,245,243,242,241,243,241,240,243,240,239,243,239,238,243,238,237,237,236,235,237,235,234,234,233,232,234,232,231,234,231,230,234,230,229,290,289,288,290,288,287,290,287,286,290,286,285,290,285,284,290,284,283,290,283,282,290,282,281,290,281,280,277,276,275,277,275,304,277,304,303,277,303,302,299,298,297,299,297,296,299,296,295,299,295,294,299,294,293,299,293,292,299,292,228,299,228,274,299,274,273,299,273,272,299,272,271,299,271,270,299,270,269,299,269,268,299,268,267,299,267,266,263,262,261,263,261,260,263,260,259,263,259,258,254,253,245,244,243,237,237,234,229,229,228,292,229,292,291,229,291,290,229,290,280,229,280,279,278,277,302,300,299,266,300,266,265,264,263,258,237,229,279,279,278,302,301,300,265,265,264,258,237,279,302,237,302,301,237,301,265,237,265,258,237,258,257,237,257,306,305,307,257,305,257,254,244,237,306,306,305,254,306,254,245,306,245,244,327,361,360,327,360,359,362,361,327,362,327,326,322,321,320,322,320,319,322,319,318,322,318,317,322,317,316,322,316,315,322,315,314,322,314,313,322,313,312,310,309,308,310,308,356,310,356,355,310,355,354,310,354,353,310,353,352,352,351,350,352,350,349,348,347,346,348,346,345,348,345,344,348,344,343,343,342,341,343,341,340,343,340,339,343,339,338,343,338,337,343,337,336,343,336,335,335,334,333,335,333,332,335,332,331,335,331,330,335,330,329,329,328,327,329,327,359,329,359,358,363,362,326,323,322,312,311,310,352,311,352,349,335,329,358,335,358,357,335,357,369,335,369,368,335,368,367,335,367,366,364,363,326,312,311,349,343,335,366,343,366,365,343,365,364,343,364,326,323,312,349,348,343,326,348,326,325,348,325,324,324,323,349,324,349,348]
      for(const x of [17.157,17.953,18.47,19.219])
        box(lip,x-.032,x+.032,2.592,2.681,b+.067,b+.078)
      const first=pos.length/3
      const cutEdge=(i,dist)=>[16.984+2.379*mark[i][0]/1000,2.901-.39*mark[i][1]/164,b+dist]
      for(const [x,y]of mark){
        const u=16.984+2.379*x/1000,h=2.901-.39*y/164
        pos.push(...at(u,h,b+.113),...at(u,h,b+.078))
        rgb.push(...white,...lip)
        uv.push((10+x)/2048,1-(8+y)/1024,1933/2048,1-930/1024)
      }
      for(let i=0;i<caps.length;i+=3){
        const a=first+caps[i]*2,c=first+caps[i+1]*2,e=first+caps[i+2]*2
        indices.push(a,e,c,a+1,c+1,e+1)
      }
      let from=0
      for(const stop of ends){
        for(let i=from;i<stop;i++){
          const j=i+1<stop?i+1:from
          quad(rail,cutEdge(i,.113),cutEdge(i,.078),cutEdge(j,.078),cutEdge(j,.113))
        }
        from=stop
      }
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
      const rim=[.714,.027,.035]
      box(lip,R,R+.036,1.794,2.31,b-.24,b-.078)
      box(rim,R+.036,19.735,1.81,2.297,b-.21,b-.123)
      end(white,b-.118,R+.04,19.728,1.814,2.293,illy,true)
      end(white,b-.215,19.728,R+.04,1.814,2.293,illy,true)
      side(white,L-.007,b-.631,b-.094,1.179,1.95,menu)
      // 7月の8品。四枚の位置は取材34（閉幕後10月14日）を参考にした近似。同一営業日の構成は不明。
      end(paper,b+.039,17.27,17.715,1.068,1.673,coffee)
      end(paper,b+.039,17.734,18.049,1.188,1.664,granita)
      end(paper,b+.038,18.215,18.521,1.064,1.668,ice)
      end(paper,b+.039,18.535,18.976,.913,1.676,orange)
      for(const [x0,x1,h,H] of [[17.27,17.715,1.068,1.673],[17.734,18.049,1.188,1.664],[18.215,18.521,1.064,1.668],[18.535,18.976,.913,1.676]]){
        end(milk,b+.035,x1,x0,h,H)
        for(const x of [x0+.03,x1-.042])end([.73,.735,.687],b+.040,x,x+.026,1.646,1.692)
      }
      box(rail,17.179,19.058,.185,.24,b-.074,b+.041)
      for(const u of [17.193,18.092,19.042])box(lip,u-.012,u+.012,.232,2.337,b-.078,b-.043)
      for(const u of [17.214,19.011])box(rail,u-.013,u+.013,.264,2.323,b+.019,b+.034)
      const d1=mid+.069,d2=b-.598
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
  // 8月の盛夏04・05。列と赤いベルトはこの日の設営。支柱の足は実写の接地点から復元。
  function stanchion(u,d,h,tube,foot,rad){
    function facet(i,n,r,y){return [u+r*Math.cos(i*2*Math.PI/n),y,d-r*Math.sin(i*2*Math.PI/n)]}
    function lathe(n,c,steps){
      for(let j=0;j<steps.length-1;j++)for(let i=0;i<n;i++){
        const a=steps[j],b=steps[j+1]
        quad(c,facet(i,n,...a),facet(i+1,n,...a),facet(i+1,n,...b),facet(i,n,...b))
      }
    }
    lathe(12,foot,[[rad,.002],[rad,.016],[rad*.72,.031],[.026,.035]])
    lathe(8,tube,[[.024,.034],[.024,h-.134],[.033,h-.131],[.033,h-.014],[.023,h],[0,h]])
    contact(u-rad,u+rad,d-rad,d+rad,.53,.42)
  }
  const silver=[.497,.49,.475]
  function belt(pts,face,chrome){
    for(const [i,[u,d,y]]of pts.entries()){
      const col=chrome?silver:black
      stanchion(u,d,y,col,col,chrome?.129:.149)
      if(i===0)continue
      const [x,z,h]=pts[i-1],a=[x,h-.065,z],m=[(x+u)*.5,(h+y)*.5-.094,(d+z)*.5],b=[u,y-.065,d]
      bar(face,a,m,.009,.051);bar(face,m,b,.009,.051)
    }
  }
  belt(railsLeft,[.047,.046,.056],false)
  belt(railsRight,[.349,.009,.028],true)
  const [q,s]=italySign
  // 黒いクリップと背面の折り返し、細い脚。紙の白さを発光で補わない。
  contact(q-.136,q+.136,s-.12,s+.12,.34,.3)
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3
    bar(black,[q+.159*Math.sin(a),.015,s+.159*Math.cos(a)],[q,.435,s],.018,.018)
  }
  box(shade,q-.019,q+.019,.214,.581,s-.029,s+.009)
  box(black,q-.032,q+.032,.445,.524,s-.039,s+.018)
  box(shade,q-.206,q+.206,.616,.9,s-.014,s-.005)
  end(white,s,q-.202,q+.202,.62,.896,directions)
  box(black,q-.115,q+.115,.598,.632,s-.025,s+.014)
  for(const t of [-.094,.094])box(lip,q+t-.005,q+t+.005,.608,.62,s+.014,s+.016)
  // 盛夏08の黒い鉢台。窓と縦長の面の境の両側、支柱の足回りを避ける。
  for(const [i,[u,d]] of pots.entries()){
    const pot=[.132,.076,.057],clay=[.266,.179,.131],soil=[.054,.031,.026]
    contact(u-.218,u+.218,d-.218,d+.218,.65,.35)
    box(black,u-.207,u+.207,0,.043,d-.209,d+.209)
    box([.049,.044,.043],u-.224,u+.224,.043,.296,d-.224,d+.224)
    const w=.15
    box(lip,u-.227,u-.225,.155,.241,d-.043,d+.043)
    side([.147,.133,.126],u-.228,d-.039,d+.039,.16,.237)
    const square=(i,r,h)=>[u+(i===0||i===3?-r:r),h,d+(i<2?r:-r)]
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      quad(pot,square(j,w,.296),square(k,w,.296),square(k,.182,.420),square(j,.182,.420))
      quad(clay,square(j,.182,.420),square(k,.182,.420),square(k,.182,.444),square(j,.182,.444))
      quad(clay,square(j,.182,.444),square(k,.182,.444),square(k,.155,.444),square(j,.155,.444))
      quad(pot,square(j,.155,.444),square(k,.155,.444),square(k,.155,.426),square(j,.155,.426))
    }
    top(soil,.426,u-.155,u+.155,d-.155,d+.155)
    // 窓の手前にだけ見える低い枝葉。鉢の中から外へ垂れる。
    // 黒い台の取っ手と、鉢の縁を越えて垂れる細枝。二鉢を移動したり増やしたりしない。
    for(const j of [-1,1]){
      bar(rail,[u-.229,.213,d+.032*j],[u-.25,.167,d+.033*j],.005)
      bar(lip,[u-.25,.167,d+.033*j],[u-.248,.153,d],.004)
    }
    for(let j=0;j<17;j++){
      const a=j*2.399+i*1.37,co=Math.cos(a),si=Math.sin(a),len=.116+.039*(j%4)
      const q=(t,Y,v=0)=>[u+co*t-si*v,Y,d+si*t+co*v]
      const tip=.513+(j%3)*.033,low=tip-.056*(j%2)
      const m=q(len*.53,tip),end=q(len,low)
      const stem=[.175,.153,.043]
      bar(stem,q(len*.21,.425),m,.005)
      bar(stem,m,end,.004)
      if(j%4===0&&co<.35){
        const bend=q(.253,.477)
        bar(stem,end,bend,.003)
        let last=bend
        for(let k=0;k<7;k++){
          const x=.254+.026*Math.sin(k*3),y=.439-.037*k
          const a=q(x,y,.014*Math.cos(k+i))
          bar(stem,last,a,.002)
          quad(k<3?[.278,.298,.123]:[.372,.295,.128],a,q(x+.017,y-.008,.038),q(x+.03,y-.027,.049),q(x+.01,y-.017,.012))
          last=a
        }
      }
      for(let k=1;k<=3;k++){
        const t=k/4,leaf=m.map((x,l)=>x*(1-t)+end[l]*t)
        for(const sign of [-1,1]){
          const tip=(r,v,h)=>[leaf[0]+co*r-si*v*sign,leaf[1]+h,leaf[2]+si*r+co*v*sign]
          const green=[.145+.029*k,.211+.024*(j%4),.08]
          const A=tip(.002,.023,.025),B=tip(.041,.039,.037),C=tip(.022,.006,.012)
          quad(green,leaf,A,B,C)
        }
      }
    }
  }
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
  // 円の左右の単色部分だけを分け、画面の解像度と描画回数を保ったまま案内用の区画を空ける。
  const frames=[]
  for(const sheet of [panelDay,skyCard,circleCard,globeCard,wordCard,breakCard,whiteCard]){
    const start=lit.length-fixed
    const s=a+.078,t=b-.078
    const paint=(d,D,cell)=>side(white,l-.021,d,D,1.564,4.068,cell,true)
    if(sheet===circleCard||sheet===globeCard){
      const left=sheet===circleCard?104:105
      const x=s+(t-s)*left/385,y=s+(t-s)*(left+sheet[2])/385
      const fill=[sheet[0]+5,sheet[1]+11,6,6]
      paint(s,x,fill);paint(x,y,sheet);paint(y,t,fill)
    }else paint(s,t,sheet)
    frames.push([start,lit.length-fixed-start])
  }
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
  const map=lettering(),mat=follow(light.material(10,map,white,true),map),screen=follow(light.material(11,map,white,true),map)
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
    // 軒の下でも鉢と土と縁がつぶれないよう窓際の反射光を足す。
    if(P.y<.69&&across>16.27&&across<16.966&&depthK>31.59&&depthK<33.12){
      result+=base*mix(vec3(.51,.478,.391),vec3(.352,.243,.147),power);
    }
    // 日除けの下の側面。既設の天井照明を上から覆わない。
    if(across>16.78&&across<17.28&&P.y<2.55){
      float distanceK=min(abs(depthK-32.389),abs(depthK-22.7815));
      result*=1.-.285*(1.-power)*(1.-smoothstep(2.46,3.17,distanceK))*smoothstep(.15,1.21,P.y);
    }
    // 直射を受けない屋台の奥は、近い窓と調理台からの入射だけを足す。
    if(across>17.021&&across<19.205&&depthK>22.89&&depthK<26.34){
      float lightK=smoothstep(.83,1.146,P.y)*(1.-smoothstep(1.88,2.42,P.y));
      float lamp=lightK*(1.-smoothstep(.64,1.49,abs(depthK-24.29)));
      result+=base*vec3(.49,.341,.19)*(.88-.37*power)*lamp;
    }
    if(power>.001){
      // 会期夜景。窓際の布の裏、正面上と赤い袖の近くだけを拾う。
      if(depthK>18.9&&depthK<36.14){
        // リングからの夜景7.208秒と25.777秒。客列側の暖色を天端・日除けの表へ、
        // 広場からの返りを正面と傾斜庇へ。室内、発光文字、隣棟には足さない。
        float topK=smoothstep(2.46,2.79,P.y)*smoothstep(.38,.91,n.y);
        float roofK=topK*(1.-.36*smoothstep(16.8,19.3,across));
        float frontK=smoothstep(35.61,36.,depthK)*smoothstep(.73,1.66,P.y)
                    *max(.0,dot(n,vec3(-.9586059,0.,-.2847362)));
        float awningK=smoothstep(19.24,19.48,across)*smoothstep(.34,.61,n.y)
                    *(1.-smoothstep(2.18,2.44,P.y))*smoothstep(31.92,32.6,depthK);
        result+=power*base*(vec3(.261,.156,.124)*roofK+vec3(.318,.22,.13)*frontK
                          +vec3(.147,.087,.053)*awningK);
        float fromSide=max(0.,16.99-across);
        float stripe=min(abs(depthK-33.98),min(abs(depthK-21.271),abs(depthK-24.33)));
        float bounceK=smoothstep(2.18,2.58,P.y)*(1.-smoothstep(2.73,2.96,P.y));
        float nearSide=1.-smoothstep(16.85,17.02,across);
        result+=base*vec3(.39,.251,.183)*power*bounceK*nearSide/(1.+fromSide*fromSide+stripe*stripe);
        float offset=abs(depthK-35.89);
        float signK=exp(-1.5*offset)*smoothstep(1.2,2.,P.y);
        result+=base*(vec3(.277,.203,.163)+vec3(.34,.027,.018)*smoothstep(18.63,19.39,across))*power*signK;
        // カフェと軽食店の窓の下端から鉢、手前の庇の裏まで。右側通路の照り返し。
        float counterK=(1.-smoothstep(.41,1.86,stripe))*(1.-smoothstep(1.19,2.51,P.y));
        result+=power*base*vec3(.589,.423,.286)*counterK*(1.-smoothstep(16.92,17.42,across));
      }
      // カフェの軒先から隣の屋台へかかる光は、庇の下面と窓口の額縁に限定。
      float canopies=smoothstep(19.12,20.26,depthK)*(1.-smoothstep(35.47,36.04,depthK));
      float splash=exp(-1.29*abs(P.y-2.36))*(1.-smoothstep(16.56,17.41,across));
      result+=base*vec3(.436,.278,.167)*canopies*splash*power;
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
    state.start=startIndex+frames[frame][0];state.count=frames[frame][1]
  }
  meshes.push(obj)
  panes()
  const contactMesh=feet.add()
  contactMesh.removeFromParent()
  contactMesh.name=obj.name+'の接地影'
  contactMesh.material.addEventListener('dispose',()=>contactMesh.dispose())
  meshes.push(contactMesh)
}
