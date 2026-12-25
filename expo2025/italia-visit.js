// S09  会期の観覧動線。座標軸は italy-foyer / italian-kiosks と共通。
// u は正面から見た右、d は正面に向かう奥行きの逆。床は 1F +0.17、3F +9.21。
import * as T from './lib/three.module.min.js'
import {texture,releaseTexture,unpack} from './data.js'
import {fixedPrint} from './static-memory.js'

const F=.17,R=9.21,D=13.36,run=.34,rise=(R-F)/56,flight=run*14+2.08
const stairEnd=D-3*flight-14*run
const at=(u,y,d)=>[-244.877-.2847362*u-.9586059*d,y,-55.3731+.9586059*u-.2847362*d]
function local(x,z){
  x+=244.877;z+=55.3731
  return [-.2847362*x+.9586059*z,-.9586059*x-.2847362*z]
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function stair(d){
  let h=F
  for(let j=0;j<4;j++)h+=rise*clamp((D-j*flight-d)/run,0,14)
  return h
}
const parasols=[-8.31,-4.19,-.14,3.98,8.12,12.27,16.39]
function route(boundary){
  const blocks=[[],[]],queue=[]
  function barrier(u,d,x,z,r){
    queue.push([u,d,x-u,z-d,r*r])
  }
  function block(l,r,z,w,roof=false,pad=.18){
    if(l>r||z>w)throw Error('イタリア館の通行範囲')
    blocks[+roof].push([l-pad,r+pad,z-pad,w+pad])
  }
  const hedge=new Map(),cell=(u,d)=>Math.floor(d)*100+Math.floor(u)
  for(const [u,d,r] of boundary){
    for(let a=Math.floor(u-r);a<=u+r;a++)for(let b=Math.floor(d-r);b<=d+r;b++){
      const k=cell(a,b)
      if(!hedge.has(k))hedge.set(k,[])
      hedge.get(k).push([u,d,r*r])
    }
  }
  function level(x,z,eye,receipt=false,prior=null){
    const [u,d]=local(x,z),s=Math.abs(u),h=eye-1.67
    if(d>38.9&&d<45.31&&s<13.62){
      for(const [a,b,x,z,q] of queue){
        const t=clamp(((u-a)*x+(d-b)*z)/(x*x+z*z),0,1)
        if((u-a-t*x)**2+(d-b-t*z)**2<q)return false
      }
    }
    if(h<.46&&d> -9&&d<17.5&&u>13.61){
      if((u-18.074)**2+(d-3.765)**2<.587**2)return false
      if(u>16.88&&u<19.58&&d>4.71&&d<15.23)return false
      for(const center of parasols)if((u-13.879)**2+(d-center)**2<.288**2)return false
    }
    // 6月18日以降の物販は退館経路。屋外から出口を戻っての直接入店はできない。
    if(prior&&h<.46&&u>13.21&&u<13.52&&(Math.abs(d-18.015)<.83||Math.abs(d+5.99)<.83)){
      const [before]=local(prior.x,prior.z)
      if(before>=13.52)return false
    }
    // 扉の敷居は U13.98。原版の通行格子は外側 U14.4 まで塞がる。開口幅の範囲で舗装へ接続。
    if(h<.46&&u>13.15&&u<13.82&&d> -6.155&&d< -5.13)return false
    if(h<.46&&u>13.98&&u<14.67&&[18.015,-5.99,-13.185].some(v=>Math.abs(d-v)<.65))return 0
    if(d>40.74||d< -28||s>14.1)return
    // 両端の階段と階下の店舗通路が平面上では重なる。踏面の下で高さを切り替えない。
    if(d<D+.17&&d> -12.39&&s>10.56&&s<13.61&&(d>7.45||h>1.1)&&!(h>8.6&&d> -1.31)){
      const y=stair(d)
      return s>=11.08&&s<=13.09&&Math.abs(h-y)<.27?y:false
    }
    const roof=h>4.7
    if(roof){
      if(Math.abs(h-R)>.27||s>13.08||d>37.22||d< -25.5)return false
      if(s>10.17&&d> -12.39&&d< -1.25)return false
      if(s>6.59&&d< -15.33||d< -23.34)return false
      // 観覧客はテラスや食堂へ直通できない。食堂9の1階受付後に昇降機を上がったときのみ入場。
      if(!receipt&&s<6.83&&(d< -15.21||d> -11.77&&d< -1.45))return false
      if(hedge.get(cell(u,d))?.some(([a,b,q])=>(u-a)**2+(d-b)**2<q))return false
    }else{
      if(d< -16.1||s>13.98)return
      // 平面L00の横通路のうち、左右の昇降口の前だけを使う。その間の裏方は閉じる。
      if(d< -12.14&&u<7.78&&u> -7.32)return false
      if(s>9.42&&s<13.13&&d>36.98&&d<37.35)return false
      if(s<9.98&&d>36.94&&d<37.83&&Math.abs(u-2.4*Math.round(u/2.4))<.34)return false
      if(d>37.08){
        if(s>9.75||d>39.75)return
        if(s<9.98&&Math.abs(u-2.4*Math.round(u/2.4))<.34)return false
        return F*clamp((38.4-d)/.84,0,1)
      }
      if(s>13.07){
        if(u>0&&[18.015,-5.99,-13.185].some(v=>Math.abs(d-v)<.65))
          return F*clamp((13.98-u)/.48,0,1)
        if(s>13.74)return
        return false
      }
      if(d>24.22){
        if(s>12.69)return false
        const a=Math.atan2(u,d-24.226),r=Math.hypot(u,d-24.226)
        if(r<8.44&&r>7.86||r<9.97&&r>9.27&&Math.abs(a-Math.round(a*8/Math.PI)*Math.PI/8)<.035)return false
        if(r>3.03&&r<8.21)return false
      }
      // 左は特許展示の通路から階段の内側へ移る。D4.4 までは階段の裏が3m近くあり、曲がる幅を取る。
      if(d<7.46&&d>(u<0?4.4:1.8)&&s>10.55)return false
      if(Math.abs(h-F)>.31)return false
    }
    for(const b of blocks[+roof])if(u>b[0]&&u<b[1]&&d>b[2]&&d<b[3])return false
    return roof?R:F
  }
  // 二つの直通エレベーター。右は食堂の受付用、左は庭園の公共の通路用。2階の停止は設けない。
  function choice(dir,u,receipt,label,name){
    const y=(dir===1?R:F)+1.67
    return {dir,label,italia:{mode:'walk',italiaReceipt:receipt,code:'S09',zone:'セービングゾーン',name:'イタリア館　'+name,
      p:at(u,y,-14.05),t:at(u,y,-15.57),fov:65}}
  }
  const up=choice(1,9.75,true,'エレベーターで3階のレストランへ','EATALY'),down=choice(-1,9.75,false,'エレベーターで1階の出口へ','レストラン入口')
  const climb=choice(1,-9.55,false,'エレベーターで3階の庭園へ','屋上庭園'),descend=choice(-1,-9.55,false,'エレベーターで1階の展示へ','1階の昇降口')
  function lift({x,y,z}){
    const [u,d]=local(x,z)
    if(d> -13.16||d< -15.3)return
    if(u>8.85&&u<10.62)return y>9?down:up
    if(u> -10.42&&u< -8.65)return y>9?descend:climb
  }
  return {block,level,lift,barrier}
}

// 実画面の2次元の印刷・作品だけを集約。立体と映像の代用にはしない。
const art=[2,2,638,950],exit=[650,0,264,404],menu=[810,1020,210,332],liftSign=[645,510,370,201]
const holy=[645,722,370,129],design=[645,862,370,125],floorGuide=[645,415,373,85]
const notes=[1,1409,405,281],author=[408,1410,392,162]
const patent=[810,1360,210,327]
const eataly=[6,958,236,62],olympic=[248,958,380,30],paralympic=[248,990,380,30]
const campania=[920,98,102,114],murano=[920,217,101,180]
const storeDoor=[918,6,104,88],wayOut=[645,992,104,26],noEntry=[750,1582,58,108]
const folios=[[2,1026,282,374],[307,1026,494,374]]
function graphics(picture,folioA,folioB){
  const c=document.createElement('canvas');c.width=1024;c.height=1696
  const g=c.getContext('2d')
  const paper=(q,col='#faf9f5')=>{g.fillStyle=col;g.fillRect(...q)}
  const lettering=(x,y,s,size,col='#202122',face='bold',family='Arial')=>{
    g.font=face+' '+size+'px '+family;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)
  }
  // 2025年7月の展示替え後の2葉。アンブロジアーナ図書館の原図を使用。
  // 104r は縦長の原紙全体、733v は正方形の台紙のうち横長の原紙。
  g.imageSmoothingQuality='high'
  g.drawImage(folioA,...folios[0])
  g.drawImage(folioB,20,115,956,764,...folios[1])
  g.drawImage(picture,...art);paper(exit)
  // 観覧81の画面。左が出口、右は折り返して売店。三色のロゴと小さい2行も画面内に残す。
  function mark(path,col){g.fillStyle=col;g.fill(new Path2D(path))}
  const verde='#028334',rosso='#c20b13'
  mark('M650 0 H914 V44 L847 25 L819 39 Q740 23 650 44Z',verde)
  mark('M650 0 H714 L694 34 L650 43 M749 0 H787 L754 31 H706 M850 24 L890 0 H914 V42','#07a43a')
  mark('M650 389 L688 404 H650 M726 404 L712 379 Q813 392 914 361 V404Z',rosso)
  mark('M650 383 L683 404 H650 M844 380 L878 404 H914 V398 L876 374Z','#9a1014')
  mark('M665 100 L684 82 V92 H757 Q780 92 780 117 V161 H760 V119 Q760 110 751 110 H684 V118Z',verde)
  mark('M790 161 V117 Q790 92 812 92 H865 Q890 92 890 117 V140 H900 L881 161 L861 140 H871 V119 Q871 110 861 110 H818 Q809 110 809 119 V161Z',rosso)
  lettering(718,129,'USCITA',17);lettering(718,150,'出口',16)
  lettering(837,129,'SHOP',17);lettering(837,150,'店',16)
  lettering(782,202,'THANK YOU FOR VISITING',14);lettering(782,219,'THE ITALIAN PAVILION',14)
  lettering(782,249,'イタリア パビリオンにお越しくださいましてありがとうございました。',6.8)
  for(let j=0;j<12;j++){
    const x=699+15*Math.sin(j*tau/12),y=304+15*Math.cos(j*tau/12)
    g.beginPath();g.arc(x,y,5+Math.cos(j*3),0,tau);g.fillStyle=rosso;g.fill()
    if(j%3!==2)continue
    for(let k=0;k<2;k++){
      g.beginPath();g.arc(x+k*.88,y,2.6-k,0,tau);g.fillStyle=k?'#304065':'white';g.fill()
    }
  }
  lettering(743,291,'OSAKA,KANSAI,JAPAN',4)
  lettering(743,300,'EXPO',14,rosso);lettering(743,314,'2 0 2 5',13,'#0673a1')
  paper([779,286,1,42],'#818187')
  for(let i=-5;i<=5;i++){
    g.save();g.translate(811,307);g.rotate(.415*i)
    paper([-4,-19,8,11],i<0?verde:i>0?rosso:'#dedcca')
    paper([-3,-23,6,5],i<0?'#319426':i>0?'#a80e07':'#ececee');g.restore()
  }
  lettering(859,302,'I T A L I A',12);lettering(859,311,'2025年 大阪・関西万博',4.4)
  lettering(859,317,'EXPO 2025 OSAKA',5)
  lettering(782,332,'OFFICIAL PARTICIPANT',5.3)
  // 観覧64 赤い説明面の判読できる見出し、白い印刷の段組と行の集まり。見えない文言は補わない。
  paper(patent,'#c44921')
  g.save();g.translate(810,1360)
  const dark='#211f29',light='#f0c5ae'
  for(const [k,y] of [['L’ITALIA',27],['DEI',53],['BREVETTI',79]]){
    lettering(k==='DEI'?23:42,y,k,14,dark)
    paper([7,y+10,71,.75],dark)
  }
  for(const [i,text] of ['INVENZIONI','E INNOVAZIONI','DI SUCCESSO!'].entries())lettering(56,47+i*5,text,3.6,dark)
  lettering(43,95,'ITALY, LAND OF PATENTS, SUCCESSFUL INVENTIONS AND INNOVATIONS',2,dark)
  paper([6,16,2.5,16],verde);paper([8.5,16,2.5,16],'white')
  paper([34,41,1,22],dark)
  for(const x of [94,150])for(const y of [21,55,84]){
    paper([x,y-7,40,.65],light);paper([x+8,y,26,1],light);paper([x+8,y+3,18,.8],light)
    g.strokeStyle=light;g.lineWidth=.7;g.beginPath();g.arc(x+3,y,2.6,0,tau);g.stroke()
  }
  for(const [x,y,w,n] of [[8,106,68,17],[8,153,68,16],[8,198,68,16],[8,242,68,5],[90,106,47,4],[90,119,25,16],
   [90,164,32,6],[90,184,38,6],[90,204,45,4],[90,218,30,5],[143,106,43,3],[143,116,36,8],
   [143,140,49,9],[143,166,41,3],[143,178,29,6],[143,198,46,5],[143,230,47,11]]){
    for(let j=0;j<n;j++){
      paper([x,y+j*2.4,w*(j===n-1?.67:.94+.056*Math.sin(j*55)),.7],light)
    }
  }
  g.restore()
  paper(eataly,'#37281f')
  lettering(124,991,'E A T A L Y',34,'#fffbe6','bold','Georgia')
  for(const [rect,word,jp] of [[olympic,'Olympic','オリンピック'],[paralympic,'Paralympic','パラリンピック']]){
    paper(rect,'#2c2c32')
    lettering(438,rect[1]+8,'Milano Cortina 2026 '+word+' Torch',15,'#d9dad9','normal')
    lettering(438,rect[1]+21,'ミラノ・コルティナ 2026 '+jp+'聖火',12,'#dcdedd','normal')
  }
  paper(storeDoor)
  paper([918,36,104,29],'#918d60')
  paper([918,65,104,29],'#181716')
  lettering(982,21,'出口',21)
  lettering(982,49,'EXIT',15,'white')
  lettering(982,79,'USCITA',15,'white')
  g.fillStyle='#181716';g.beginPath();g.moveTo(921,47);g.lineTo(945,33);g.lineTo(945,64);g.closePath();g.fill()
  const gold='#b3a653'
  const ellipse=(x,y,w,h,col)=>{
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()
  }
  paper(menu,'#f6f2ed')
  lettering(915,1055,'E A T A L Y',18,'#403b35','normal','Georgia')
  lettering(915,1105,'レストランのレセプションは 1F です',9)
  lettering(915,1121,'The restaurant reception is located on the ground floor',7,'#373330','normal')
  lettering(915,1151,'Restaurant opening hours',8,'#373330','normal','Georgia')
  lettering(915,1166,'11:00–21:15',8)
  lettering(915,1179,'(Last order 20:30)',8)
  ellipse(860,1245,45,18,'#bb6a27');ellipse(860,1243,41,14,'#c4381b')
  for(let j=0;j<13;j++)ellipse(861+30*Math.cos(j*1.8),1243+10*Math.sin(j*5),4,2,j%3?'#f5dda7':'#3f7236')
  ellipse(961,1251,41,10,'#c8c4b0');ellipse(961,1243,28,12,'#b72219')
  for(let j=0;j<13;j++)ellipse(961+21*Math.cos(j*1.9),1240+7*Math.sin(j*3.8),6,4,j%3?'#d76724':'#a52519')
  ellipse(961,1228,4,6,'#557635')
  paper([853,1277,121,60],'#b48747');paper([860,1284,107,46])
  lettering(915,1297,'1階の待ち列に',11);lettering(915,1314,'お並びください。',11)
  // 食卓A22・観覧79。上の曲面壁の札は「ショップ」「出口」と白地、金と黒の帯だけが読める。
  paper([645,992,27,13],gold);paper([645,1005,27,13],'#181719');paper([672,992,50,26])
  paper([722,992,27,13],gold);paper([722,1005,27,13],'#181719')
  mark('M650 1005 L663 996 V1014Z','#fffef6')
  lettering(698,1000,'ショップ',9);lettering(698,1011,'出口',9)
  // 食堂4の右下。赤橙の円と白い帯、傾いた字の頭まで写る。下の行は写らないので空ける。
  paper(noEntry,'#1b1c1f');ellipse(779,1612,22,22,'#ee5a24');paper([763,1608,32,8],'#fffaf2')
  lettering(779,1652,'No Entry',12,'#fffaf2')
  paper(liftSign);lettering(850,542,'おくじょう',34);lettering(850,580,'レストラン',34)
  ellipse(704,559,36,36,gold);g.strokeStyle='#fffef4';g.lineWidth=5
  g.beginPath();g.moveTo(677,532);g.lineTo(731,586);g.stroke()
  paper([645,608,370,51],gold);lettering(830,633,'ROOFTOP RESTAURANT',23,'white')
  paper([645,659,370,52],'#171819');lettering(830,685,'RISTORANTE PANORAMICO',22,'white')
  paper(floorGuide)
  for(let i=0;i<2;i++){
    const x=645+i*186
    ellipse(x+36,457,29,29,i?'#efe8cd':gold)
    lettering(x+36,457,i?'3':'1',33,i?gold:'white')
    paper([x+75,415,111,41],gold);paper([x+75,456,111,43],'#181719')
  }
  // 観覧51・52。州の標章と火口図の印刷。本文は確認できた行の濃淡。
  paper(campania,'#252224')
  paper([931,106,16,18],'#435487');paper([934,108,10,13],'#e3dfda')
  mark('M934 108 H936 L944 118 V121 L934 110Z','#c43923')
  lettering(976,111,'火と記憶',10,'#f2e4c8')
  lettering(976,120,'FUOCO E MEMORIA',5,'#eddcca')
  lettering(976,126,'FIRE AND MEMORIES',4.2,'#eddcca')
  lettering(984,134,'CAMPANIA  カンパニア',5.5,'#f7f1ed')
  for(let j=0;j<4;j++)paper([999+(j%2)*9,108+Math.floor(j/2)*10,8,9],['#70b395','#8ebb52','#5aada1','#d59739'][j])
  ellipse(1012,112,2.1,2.2,'#c5392e')
  paper([970,141,47,34],'#c6d5cc')
  mark('M970 174 L982 170 L992 164 L990 155 L983 150 L971 148 V141 H1017 V148 L1001 153 L995 160 L994 165 L1012 174Z','#d33315')
  for(let col=0;col<2;col++)for(let line=0;line<27;line++){
    const width=16+2*Math.sin(line*77+col*34)
    paper([927+20*col,141+line*2.29,width,.86],line%6?'#b6b2a4':'#ebdecc')
    if(line<11)paper([975+20*col,179+line*2.12,width,.8],'#aca695')
  }
  // 観覧44・45の展示壁に刷られた室内写真。床の絨毯、奥の窓と家具、天井の明暗を小さな図で近似。
  paper(murano,'#b08e6b')
  mark('M920 217 H1021 L991 286 H949Z','#d1b698')
  mark('M920 217 L948 287 V324 L920 371Z','#a59986')
  mark('M920 371 L952 319 H992 L1021 364 V397 H920Z','#573443')
  for(let i=0;i<8;i++)for(let j=0;j<7;j++)ellipse(925+13*i,348+j*7,4.6,1.7,'#84616a')
  for(let i=0;i<3;i++){
    paper([952+i*14,286,12,29],'#78513d');paper([954+i*14,289,8,21],'#c4c7b0')
    paper([954+i*14,289,1,23],'#665b4a')
  }
  paper([954,307,30,20],'#ae5531')
  for(let j=0;j<2;j++)paper([954+15*j,315,14,7],'#d57d53')
  for(let j=0;j<8;j++){
    const a=j*tau/8
    ellipse(972+12*Math.cos(a),268+7*Math.sin(a),2,4,'#ffe5a8')
  }
  paper([971,229,1.5,39],'#593e2c')
  paper(holy,'#141415');lettering(830,760,'SANTA SEDE',34,'#dfbf7e','normal','Georgia')
  lettering(830,806,'HOLY SEE',33,'#dfbf7e','normal','Georgia')
  paper(design,'#eedcd7');lettering(830,904,'THE ITALIAN',26);lettering(830,940,'DESIGN',28)
  // 写真42、設計7で判読できる図説。読み取れない長文とQRを架空の文字にしない。
  paper(author,'#171617')
  lettering(604,1445,'CARAVAGGIO',39,'#c8b383','normal','Georgia')
  lettering(604,1491,'DEPOSIZIONE',36,'#c8b383','normal','Georgia')
  lettering(604,1534,'1600 – 1604',34,'#c8b383','normal','Georgia')
  paper(notes,'#211719')
  g.save();g.translate(4,1410);g.scale(.68,.68)
  g.lineWidth=1.55;g.lineCap='round';g.lineJoin='round'
  const stroke=(s,c='#fbf2d9')=>{g.strokeStyle=c;g.stroke(new Path2D(s))}
  const yellow='#e1ab52'
  stroke('M117 169 Q136 140 164 181 L178 155 Q194 141 204 139 Q224 138 245 169 L257 165 Q259 177 241 182 Q235 198 221 196 L202 184 Q195 210 161 211 L140 213 M123 204 Q109 229 133 252 L146 264 L140 269 L118 251 Q111 235 103 194 Q84 174 109 168 Q124 170 117 181 L109 186 L101 178 L95 182 L108 195 M137 177 L152 179 L158 186 L152 205 L164 215 M206 153 L226 178 L244 180')
  stroke('M85 218 Q71 178 92 170 Q105 164 118 170 M118 175 Q93 169 96 182 M102 194 L98 217 L89 209 M148 84 Q121 96 139 126 L160 130 Q142 116 142 103 Q149 110 157 105 L164 115 Q168 82 148 84 M165 78 L146 56 L158 61 L152 51 L164 60 L164 53 L174 72 M207 109 Q202 77 216 73 Q235 66 239 100 L252 94 L248 50 L255 59 L262 46 L257 80 L258 102 Q253 122 235 123 L229 110 M215 84 Q225 77 226 91 L218 99 L211 92')
  stroke('M99 139 L86 145 L106 146 Q121 165 134 168 M103 141 Q87 105 119 119 L133 124 Q149 111 174 122 Q171 114 179 101 L166 92 L172 83 L184 87 L184 99 Q221 100 232 123 L258 154 Q249 141 224 132 M139 127 L151 160 L166 178 L175 159 L156 147 L154 138 L166 132 L180 153 M167 130 Q198 98 218 130 L198 145 L194 182 L184 182 L175 143 L166 134 M229 140 Q246 187 251 178 M96 140 L123 130 L117 149 L112 153 L120 160 M104 149 L82 151 L98 157 M186 181 Q178 236 147 213 L122 201 Q144 245 187 242 L190 216 Q188 258 180 267 L210 260 L217 228 Q243 249 233 253 L219 258 L248 258 L239 201 L213 188 L189 185 M108 225 L91 275 L104 305 L116 268 L136 268 M158 235 L181 264 M119 214 L166 242 L176 232 M261 200 L270 241 L242 219',yellow)
  stroke('M126 276 L177 324 M126 276 L129 287 M126 276 L137 278 M201 324 L247 278 L237 281 M247 278 L244 288 M177 332 Q189 322 202 332 Q189 343 177 332')
  const small=(x,y,t)=>lettering(x,y,t,6,'#fffaef')
  small(112,74,'VIRGIN');small(112,81,'MARY');small(283,74,'MARY');small(284,81,'OF CLEOPHAS')
  small(50,185,'BODY');small(50,192,'OF CHRIST')
  small(190,347,'ORIGINAL POSITION');small(190,354,'FROM WHICH THE BELIEVER');small(190,361,'OBSERVED THE ARTWORK')
  const captions=[['ARTIST','MICHELANGELO MERISI','DA CARAVAGGIO'],['TIME PERIOD','1600-1604'],['MATERIALS','OIL ON CANVAS'],
    ['DIMENSIONS','300×203 CM'],["ARTWORK’S LOCATION",'VATICAN MUSEUMS,','PINACOTECA, INV. 40386'],['MORE INFO','']]
  for(let i=0;i<captions.length;i++){
    const [k,v,q]=captions[i],h=149+19*i
    g.font='bold 6px Arial';g.textAlign='left'
    g.fillText(k,329,h);g.fillText('▶',407,h);g.fillText(v,428,h);if(q)g.fillText(q,428,h+7)
  }
  g.restore()
  // 観覧74と75。角度の異なる二枚の札を混同しない。小さい方は行の外形と濃淡を保持。
  for(const l of [412,584]){
    paper([l,1582,164,109],'#25262c')
    g.textAlign='left'
    if(l===412){
      for(const [j,t] of ['FRANCESCA LEONE','“SENZA NOME”','“NO NAME”','(ARCH. 375)','2021','Olio su lamiera di recupero e ferro /','Oil on recovered metal sheet and iron','70×170 cm','Courtesy dell’artista /','Courtesy of the artist'].entries()){
        g.font=(j<3?'bold 7':'6')+'px Arial';g.fillStyle='#efece8';g.fillText(t,l+13,1597+j*8)
      }
    }else{
      g.fillStyle='#e0e2e8';g.font='bold 7px Arial';g.fillText('FRANCESCA LEONE',l+13,1597)
      for(const [j,w] of [49,38,31,23,104,87,35,52,53].entries()){
        g.fillStyle=j<2?'#dadddf':'#b1b7bf'
        g.fillRect(l+13,1604+j*6,w,j<2?3:1.6)
      }
    }
    // コードの印刷域と中心の色。読み取り内容は未確認。
    g.fillStyle='#d8dadd';g.fillRect(l+123,1661,22,22)
    g.fillStyle='#159056';g.fillRect(l+131,1669,2,6);g.fillStyle='#952532';g.fillRect(l+135,1669,2,6)
  }
  const map=new T.CanvasTexture(c);map.flipY=false;map.anisotropy=4
  fixedPrint(map)
  return map
}
// Scan-the-World, The Farnese Atlas at The Museo Archeologico Nazionale, Naples.
// https://doi.org/10.5281/zenodo.21671313  CC BY-NC-SA 4.0
// https://creativecommons.org/licenses/by-nc-sa/4.0/ 縮尺・減面・陰影・量子化した像も同条件。
// 公開条件に合わない場合は false にして、旧来の手作業の像を使用できる。
const italiaScan=false
export async function prepareItalia(meshes,signal,upload){
  const names=['italia-deposizione','italia-codice-62','italia-codice-63']
  let map,atlas
  try{
    const [pictures,stone]=await Promise.all([
      Promise.all(names.map(name=>texture(name,false,signal))),
      italiaScan?unpack('italia-atlante',signal):null
    ])
    atlas=stone
    map=graphics(...pictures.map(t=>t.image))
  }finally{
    names.forEach(name=>releaseTexture(name))
  }
  meshes.find(m=>m.userData.label==='3-40-1').material.addEventListener('dispose',()=>{
    map.dispose();map.image.width=map.image.height=1
  })
  if(upload)await upload(map,signal)
  return (list,light)=>visit(list,light,map,atlas)
}

// 閉じたままの劇場横断面・階段上端・側面三扉・レストラン前面のみ。別区画の面には触れない。
function openShell(src){
  const I=src.geometry.index,wall=src.children.find(m=>m.name.startsWith('第18便047 イタリア館 入口'))
  if(I.count!==32707*3||!wall)throw Error('イタリア館 外皮の版を確認してください')
  const cut=(index,ids)=>{
    for(const i of ids)index.array[3*i+1]=index.array[3*i+2]=index.array[3*i]
    index.needsUpdate=true
  }
  cut(I,[7510,7511,7512,7513,15203,15204,15205,15206,27937,27938,27549,27550,10642,10643,10130,10131])
  // italyFoyer が取り分けた 3312,3313 と 10200,10201。二段のアーチと半円外壁はそのまま。
  const j=wall.geometry.index
  cut(j,[3180,3181,j.count/3-2,j.count/3-1])
}

const night=/* glsl */`
  vec2 itPos=P.xz+vec2(244.877,55.3731);
  float itU=dot(itPos,vec2(-.2847362,.9586059)),itD=dot(itPos,vec2(-.9586059,-.2847362));
  vec2 itPlan=vec2(itU,itD);
  float itNoise=texture2D(grain,itPlan*.79+P.yy*.18).r;
  float itWarm=.58+.52*abs(n.y)+.24*abs(dot(n,normalize(vec3(.5,.6,.4))));
  if(U.x<-.6&&U.x> -1.5){
    vec3 timber=texture2D(wood,vec2(itU+itD,P.y)*vec2(.166,.42)).rgb;
    base*=.57+.72*timber;
  }
  if(P.y<9.17&&itD<32.51&&abs(itU)<13.6){
    float room=smoothstep(-.1,1.7,9.85-abs(itU))*(1.-smoothstep(24.,25.6,itD));
    float lamp=.5+.5*cos(2.61799*itD)*cos(2.61799*itU);
    float downLight=.68+.18*lamp+.15*itNoise;
    vec3 bounce=base*itWarm*downLight*vec3(1.12,1.,.87);
    if(itD>19.)bounce*=vec3(1.1,.915,.76);
    if(itD<19.&&itD> -3.&&abs(itU)<9.1&&P.y>7.){
      bounce*=vec3(.42,.52,.68)*(.67+.55*lamp);
    }
    if(itD<.2&&itU>2.1&&itU<9.3)bounce*=.61;
    if(U.x<-.6&&U.x> -1.5)bounce*=vec3(.68,.74,.94);
    result=mix(result*.28+bounce,bounce,room*.81);
    if(U.x< -2.5&&U.x> -3.5){
      float grid=min(abs(fract(itU*.8)-.5),abs(fract(itD*.8)-.5));
      result*=.97+.13*itNoise-.35*(1.-smoothstep(.002,.011+fwidth(grid),grid));
      if(itD<19.&&itD> -3.&&abs(itU)<8.7){
        float s=length(itPlan-vec2(0.,3.35));
        // 設計6。細かい白点の並ぶ上映時の床と、天井・台の灯りのぼけ。
        vec2 cell=itPlan/.166;
        vec2 dotXY=fract(cell)-.5;
        float cone=max(fwidth(cell.x),fwidth(cell.y));
        float fleck=1.-smoothstep(.038,.089+.37*cone,length(dotXY));
        result=mix(result,vec3(.135,.128,.134),.74)*(.86+.21*itNoise);
        result+=vec3(.48,.47,.42)*fleck*(1.-smoothstep(.22,.87,cone));
        float band=exp(-2.5*abs(abs(itU)-5.91));
        float contact=1.-.72*exp(-4.8*abs(s-1.66));
        contact*=1.-.66*exp(-5.1*abs(length(itPlan-vec2(-3.57,10.43))-1.76));
        contact*=1.-.62*exp(-6.3*abs(length(itPlan-vec2(4.65,8.65))-.64));
        vec3 mir=reflect(-view,n);
        vec2 castPoint=itPlan+4.6*vec2(dot(mir.xz,vec2(-.2847362,.9586059)),dot(mir.xz,vec2(-.9586059,-.2847362)));
        result+=vec3(.144,.153,.176)*band+vec3(.091,.072,.054)*exp(-.24*abs(castPoint.y-4.))*lamp;
        result*=contact;
        float beam=9.;
        beam=min(beam,abs(length(itPlan-vec2(-3.57,10.43))-3.1));
        beam=min(beam,abs(length(itPlan-vec2(-3.57,10.43))-4.6));
        beam=min(beam,abs(length(itPlan-vec2(4.65,8.65))-2.2));
        beam=min(beam,abs(length(itPlan-vec2(0.,3.35))-3.9));
        beam=min(beam,abs(length(itPlan-vec2(0.,3.35))-6.4));
        beam=min(beam,abs(dot(itPlan-vec2(4.65,8.65),vec2(.53,.848))));
        beam=min(beam,abs(dot(itPlan-vec2(-3.57,10.43),vec2(.848,-.53))));
        result+=vec3(.136,.21,.225)*(1.-smoothstep(.011,.023+fwidth(beam),beam))*min(1.,.05/max(.02,fwidth(beam)));
        result+=vec3(.048,.065,.081)*exp(-.13*s);
      }
    }
  }else if(P.y>9.17&&itD< -1.3){
    result+=base*vec3(.41,.291,.159)*(.36+power);
  }
  if(itD>38.78&&itD<46.&&P.y>2.368&&abs(itU)<13.7){
    float glow=.5+.5*cos((itU+8.29)*1.867);
    result+=base*power*vec3(.416,.276,.164)*(.71+.27*glow);
  }
  if(itD>24.31&&itD<37.38&&P.y>7.12&&abs(itU)<12.86){
    result*=vec3(.56,.656,.735);
  }
  if(itD> -14.95&&itD<19.09&&P.y<.04&&itU>13.585){
    result+=base*power*vec3(.17,.112,.067)*exp(-.344*abs(itU-13.6));
  }
  if(P.y>.9&&P.y<2.11&&distance(itPlan,vec2(4.645,8.65))<.578){
    vec3 r=reflect(-view,n);
    float s=pow(max(0.,dot(r,normalize(vec3(.81,1.,-.41)))),12.);
    float back=pow(max(0.,dot(r,normalize(vec3(-.44,.65,1.)))),7.);
    result=result*.66+vec3(.59,.385,.214)*s+vec3(.093,.128,.177)*back;
  }
  if(P.y>9.17&&P.y<9.264&&itD< -1.48&&itD> -10.24&&abs(itU)>6.84&&abs(itU)<10.18){
    float gravel=.74+.34*texture2D(grain,itPlan*2.86).r;
    result*=gravel;
    float edge=abs(abs(itU)-8.497)*.6;
    result+=power*vec3(.389,.293,.194)*(.55+.47*edge)*gravel;
  }
  if(P.y>9.24&&P.y<10.41&&itD>16.3&&itD<18.64&&abs(itU)>4.02&&abs(itU)<7.8){
    result+=power*base*vec3(.723,.587,.418)*(.435+.56*abs(n.y));
  }
  if(itU>16.98&&itD<16.&&itD>4.7&&P.y>.58){
    float lamp=(.16+.623*exp(-1.53*abs(P.y-1.29)))*smoothstep(17.18,18.61,itU);
    result+=power*vec3(1.,.806,.613)*lamp*base;
  }
  if(U.x< -1.5&&U.x> -2.5)result=base*vec3(1.46,1.41,1.28);
  if(U.x>=0.)result=base*(U.x<.628?1.03:.91)*vec3(1.03,1.,.96);
  if(U.x< -3.5&&U.x> -4.5){
    // 会場で投影された幕の一場面。設計6の広い明暗と訪問A3の青い煙を三つの縮尺で合成。
    bool endWall=itD<1.43;
    vec2 st=vec2(endWall?itU:itD-8.,P.y-3.17);
    vec2 warp=texture2D(grain,st*.0093).rg-.5;
    vec2 soot=texture2D(grain,(st+warp*1.04)*.036).rg-.5;
    float billow=texture2D(grain,(st+1.5*warp+soot*.76)*.085).r;
    vec2 p=st+warp*1.88+soot*.81;
    float jet=abs(p.y-.59*sin(.99*p.x)-.53*sin(1.86*p.x+2.5*billow));
    float hazeBand=exp(-1.11*jet)+.47*exp(-.41*abs(p.y+p.x*.35));
    float peak=.19+.96*billow+.45*soot.x+.57*warp.y;
    float wi=exp(-4.2*abs(.53*billow+soot.x*.49+warp.x-.201));
    vec3 cold=mix(vec3(.063,.183,.305),vec3(.294,.376,.402),sat(1.27*peak));
    result=vec3(.011,.024,.041)+cold*(.053+.91*hazeBand)*peak*(.36+.95*wi);
    if(!endWall&&P.y>2.33)result+=vec3(.024,.078,.123)*smoothstep(2.33,6.76,P.y);
  }
  if(abs(itU+3.57)<2.06&&itD>8.45&&itD<12.45&&P.y<1.77){
    if(P.y>1.4){
      float spec=.35*pow(sat(dot(reflect(-view,n),normalize(vec3(-.49,.88,.14)))),24.);
      result=base*vec3(.96,.921,.878)*(.72+.329*abs(n.y))+vec3(spec);
    }else if(P.y>1.394)result=base*vec3(1.12,1.08,1.19);
  }
  if(U.x< -.77&&U.x> -.83){
    float stage=fract((P.y-.47)/.326);
    float rim=exp(-11.*stage)+exp(-17.*(1.-stage));
    result=base*(.92+.16*itNoise)+vec3(.144,.165,.18)*rim;
  }
  if(U.x< -.18&&U.x> -.22&&n.y>.7){
    // 玄関ホールの床。黄みのある灰の骨材。窓からの光は幕側と窓際ほど明るい。
    float chip=texture2D(grain,itPlan*5.3).g,pore=texture2D(grain,itPlan*17.).r;
    float spill=smoothstep(8.,12.9,abs(itU))*(1.-smoothstep(33.,37.,itD));
    vec3 room=base*(1.02+.36*spill*(1.-power))+base*vec3(.86,.78,.66)*lightAt(P,n)*max(0.,dot(n,sun))*(1.-power);
    result=room*(.73+.34*chip+.22*pore)*mix(1.,.86+.1*smoothstep(37.,30.,itD),power);
  }
  if(U.x< -.25&&U.x> -.35){
    // 幅9cm、乱尺のオークの床板。扉の列と平行に張る。
    vec2 board=vec2(itU/1.17,itD/.09);
    float row=floor(board.y),shift=fract(sin(row*12.9898)*43758.55);
    float id=fract(sin(dot(vec2(floor(board.x+shift),row),vec2(39.35,11.14)))*24634.6);
    float fibre=texture2D(grain,vec2(itU*.41+id*7.,itD*5.7)).r;
    vec2 gap=vec2(min(fract(board.x+shift),1.-fract(board.x+shift))*1.17,min(fract(board.y),1.-fract(board.y))*.09);
    float seam=(1.-smoothstep(.0008,.0022+fwidth(itD),gap.y))*(1.-smoothstep(.02,.06,fwidth(itD)));
    float pool=.82+.24*cos(2.61799*itD)*cos(2.61799*itU)*.5+.12*itNoise;
    result=base*itWarm*pool*(n.y>.7?(.80+.27*id+.16*fibre)*(1.-.3*seam):.86+.24*fibre);
  }
  if(U.x< -.35&&U.x> -.45){
    // 客席の綿布。上面と膨らんだ縁へ天井の灯が当たり、合わせ目は沈む。
    float cloth=texture2D(grain,vec2(itU+itD,itU-itD+P.y*1.7)*9.).r;
    result=base*itWarm*(.80+.33*cloth)*(.60+.45*max(0.,n.y));
  }
  if(U.x< -.45&&U.x> -.55){
    // 奥壁。幅12cmの板目の壁。
    float turnAt=atan(itU,itD-24.226)*7.92/.12;
    float id=fract(sin(floor(turnAt)*91.17)*4375.3),seam=1.-smoothstep(.01,.05+fwidth(turnAt),min(fract(turnAt),1.-fract(turnAt)));
    result=base*itWarm*(.72+.2*smoothstep(1.2,3.6,P.y))*(.82+.26*id+.17*texture2D(grain,vec2(turnAt*.9,P.y*.31)).r)*(1.-.26*seam);
  }
  if(U.x< -4.5&&U.x> -5.5){
    vec3 ray=reflect(-view,n);
    float edge=.08+.44*pow(1.-sat(abs(dot(view,n))),3.);
    if(P.y<1.1&&itD<6.){
      // 暗い室内の台座には天井の木組と照明だけが映る。
      vec2 roof=itPlan+ray.xz*(8.3-P.y)/max(.1,ray.y);
      vec2 frame=abs(fract(roof/vec2(2.4,1.2))-.5);
      vec3 reflected=vec3(.21,.14,.085)*(.55+.58*smoothstep(.011,.1,min(frame.x,frame.y)));
      float r=length(itPlan-vec2(0.,3.35));
      float shadow=1.-.72*exp(-2.6*r*r);
      float cone=exp(-.9*r*r);
      float throwLight=exp(-5.4*itU*itU-1.36*abs(itD-4.08));
      result=mix(result,reflected,edge*.62)*shadow+vec3(.193,.168,.137)*cone;
      result+=vec3(.197,.135,.072)*throwLight;
    }else result+=vec3(.31,.31,.29)*edge;
  }
  // 設計7・園路B12。絵の直上と床の投光、隣の図説壁への反射。
  if(itU>2.14&&itU<8.76&&itD< -2.21&&itD> -9.96&&P.y<4.62){
    vec2 self=vec2(itU-8.38,itD+5.865);
    float upper=exp(-1.1*dot(self,self)-2.28*abs(P.y-4.565));
    float lower=exp(-.52*dot(self,self)-2.03*abs(P.y-.439));
    float wallPool=exp(-1.9*abs(itD+9.87)-.31*abs(itU-5.71)-.68*abs(P.y-3.18));
    if(U.x<0.&&U.x> -1.5){
      result+=vec3(.958,.905,.873)*(.52*upper+.463*lower+.236*wallPool);
      float bounce=exp(-.078*dot(self,self))*exp(-3.8*abs(P.y-.18));
      result+=vec3(.122,.096,.086)*bounce;
    }else if(U.x>=0.&&itU>8.433){
      float wash=.957+.16*exp(-.513*pow(abs(P.y-2.37),2.));
      result*=wash*vec3(1.,1.031,1.035);
    }
  }
  if(U.x< -12.5){
    vec3 v=reflect(-view,n);
    float edge=pow(1.-sat(dot(n,view)),3.);
    float spec=pow(sat(dot(v,normalize(vec3(.36,.86,.47)))),14.);
    result=base*(.67+.163*itNoise+.41*abs(n.y))+vec3(.71,.69,.61)*(spec+.24*edge);
  }else if(U.x< -11.5){
    // 食堂6・食卓B7。幅14.6cmの木質の板を庭へ向けて張り、長さの継ぎ目をずらす。卓の下だけ沈む。
    vec2 floorPt=vec2(itU,itD);
    float under=9.;
    under=min(under,distance(floorPt,vec2(-5.40,-8.30)));
    under=min(under,distance(floorPt,vec2(-5.00,-5.40)));
    under=min(under,distance(floorPt,vec2(-2.50,-8.90)));
    under=min(under,distance(floorPt,vec2(1.45,-9.40)));
    under=min(under,distance(floorPt,vec2(1.25,-6.30)));
    under=min(under,distance(floorPt,vec2(-2.60,-6.10)));
    under=min(under,distance(floorPt,vec2(-1.05,-3.75)));
    under=min(under,distance(floorPt,vec2(3.60,-4.00)));
    under=min(under,distance(floorPt,vec2(4.40,-9.30)));
    under=min(under,distance(floorPt,vec2(-4.30,-3.30)));
    if(itD>-1.3)result+=base*vec3(.41,.291,.159)*(.36+power);
    float row=floor(itU/.146),shift=fract(sin(row*12.9898)*43758.55);
    float across=fract(itU/.146),along=fract(itD/3.2+shift);
    float id=fract(sin(dot(vec2(floor(itD/3.2+shift),row),vec2(39.35,11.14)))*24634.6);
    float blur=fwidth(itU)+fwidth(itD);
    float seam=1.-smoothstep(.0016,.0045+blur,min(across,1.-across)*.146);
    seam=max(seam,.8*(1.-smoothstep(.0016,.0045+blur,min(along,1.-along)*3.2)));
    seam*=1.-smoothstep(.03,.13,blur);
    float plank=texture2D(grain,vec2(itU*2.7+id*5.,itD*.21)).r;
    float shade=1.-.5*exp(-2.4*under*under);
    result=(result*(.62+.4*shade)+base*(.24+.14*power)*shade)*(.86+.09*id+.13*plank)*(1.-.46*seam);
  }else if(U.x< -10.5){
    // 店内の窓側からの採光、テーブル下とベース周りの接地影。
    float spill=exp(-.48*abs(itD+15.53))*(1.-power);
    float x=(abs(itU)<3.115?1.72:4.51);
    vec2 delta=vec2(abs(itU)-x,itD+((itD< -19.09)?20.75:17.43));
    float under=length(delta);
    float shade=1.-.61*exp(-1.65*under*under)-.19*exp(-2.91*abs(itD+23.37));
    vec2 chair=abs(delta)-vec2(.745,.0);
    vec2 chair2=abs(delta.yx)-vec2(.745,.0);
    shade-=.23*exp(-19.*min(dot(chair,chair),dot(chair2,chair2)));
    float joint=min(abs(fract(itU/.62)-.5),abs(fract(itD/1.24)-.5));
    float edge=1.-smoothstep(.001,.004+.58*fwidth(joint),joint);
    float dust=texture2D(grain,itPlan*2.08).g;
    result=base*(.803+.35*spill+.074*itNoise+.1*dust-.221*edge)*shade*vec3(1.07,1.,.92);
    result=mix(result,result*vec3(.817,.722,.589),power);
  }else if(U.x< -9.5){
    // 聖火台の2本。鏡面の奥の暗室と手前の細い発光線。
    vec3 ray=reflect(-view,n);
    float rail=abs(fract(3.4*ray.y+1.71*ray.z)-.5);
    float glint=.83*(1.-smoothstep(.015,.064+fwidth(rail),rail));
    float edge=pow(1.-sat(dot(view,n)),2.);
    result=base*(.32+edge+.9*max(ray.y,0.))+vec3(.9,.94,.97)*glint;
  }else if(U.x< -8.5){
    // 露出ダクト。巻いた銀色の外被と天井の長い照明の反射。
    vec3 ray=reflect(-view,n);
    float rib=abs(fract((itU+itD)*29.)-.5);
    float roll=abs(ray.y+.25*ray.z);
    float lightStrip=.56*exp(-32.*abs(roll-.6))+.34*exp(-80.*abs(roll-.42));
    result=vec3(.968,.929,.873)*(.23+.47*roll+lightStrip+.11*itNoise-.11*exp(-19.*rib));
    result*=1.-.38*power;
  }else if(U.x< -7.5){
    vec2 stoneCoord=vec2(itU+.61*itD,P.y+.3*itD);
    float stain=texture2D(grain,stoneCoord*1.89).g;
    float pore=texture2D(grain,stoneCoord*11.7).r;
    float key=sat(dot(n,normalize(vec3(-.59,1.,-.84))));
    float back=sat(dot(n,normalize(vec3(.36,.62,.81))));
    float fill=sat(dot(n,normalize(vec3(-.59,-.28,.56))));
    float ao=col.r;
    // 原本の天球中央からの高低差。投影時に手・顔・肩へ掛けない。
    vec3 sphere=vec3(itU+.005187,P.y-2.536243,itD-3.422572);
    float rad=length(sphere);
    if(rad>.294&&rad<.339){
      vec2 equator=.5+vec2(atan(sphere.x,sphere.z)*.15915494,asin(clamp(sphere.y/rad,-1.,1.))*.31830989);
      float contour=texture2D(italiaGlobe,equator).r-.5;
      ao*=1.+1.45*contour*(1.-smoothstep(.327,.339,rad))*smoothstep(.294,.31,rad);
    }
    result=vec3(1.,.794,.567)*(.22+ao*(.46+.58*key+.3*back+.21*fill))*(.62+.44*ao);
    result*=.84+.18*stain+.14*pore;
    result+=vec3(.12,.109,.096)*pow(key,15.)*ao;
  }else if(U.x< -6.5){
    vec2 crinkle=itPlan+P.y*vec2(.63,-.918);
    float worn=texture2D(grain,crinkle*1.78).g;
    float tarnish=texture2D(grain,crinkle*.284).r;
    vec3 ray=reflect(-view,n);
    float sheen=.43*pow(sat(dot(ray,normalize(vec3(.637,1.,-.39)))),9.);
    vec3 metalBase=mix(base,vec3(.411,.131,.047),.61*smoothstep(.69,.824,tarnish));
    result=(.68*result+metalBase*(.17+.24*abs(n.y)))*(.658+.627*worn)+vec3(1.,.872,.635)*sheen;
  }else if(U.x< -5.5){
    vec2 yarn=vec2(itD,P.y)*vec2(23.1,28.3);
    vec2 weft=abs(fract(yarn)-.5);
    vec2 line=1.-smoothstep(vec2(.041),vec2(.12)+fwidth(yarn),weft);
    float skySide=.74+.26*smoothstep(.2,4.1,P.y);
    float plaid=.55*texture2D(grain,vec2(.013,P.y*.37)).r+.45*texture2D(grain,vec2(itD*.29,.071)).g;
    result=mix(vec3(.83,.86,.90)*skySide*(1.18-.62*plaid),vec3(.056,.047,.039),power);
    result*=.97-(.23+.4*plaid)*max(line.x,line.y)*(1.-smoothstep(.15,.51,fwidth(yarn.x)));
  }
`


const black=0x17171a,ink=0x22232a,stone=0x767371,brass=0xc99a5a,metal=0xa7a5a1,red=0xa1271b
const cedar=0xb67847,pine=0xd8a76f,linen=0xeddac7,milk=0xfff6e2,graphite=0x34353b,white=0xffffff
const tau=2*Math.PI
const wood=-1,lit=-2,tiles=-3,screen=-4,glass=-5

function visit(meshes,light,map,atlas){
  const src=meshes.find(m=>m.userData.label==='3-40-1')
  const nav=route(src.userData.italiaGarden),{block,barrier}=nav
  openShell(src)
  const material=light.material(10,map,[1,1,1],true)
  const bytes=8+8*17090+6*34300
  let globe
  if(atlas){
    if(atlas.byteLength!==bytes+448*224)throw Error('アトラスの面と彫り')
    globe=new T.DataTexture(new Uint8Array(atlas.slice(bytes)),448,224,T.RedFormat)
    globe.wrapS=T.RepeatWrapping;globe.magFilter=T.LinearFilter;globe.minFilter=T.LinearMipmapLinearFilter
    globe.generateMipmaps=true;globe.needsUpdate=true
    material.addEventListener('dispose',()=>{globe.dispose();globe.image.data=null})
  }
  material.uniforms.italiaGlobe={value:globe||map}
  material.fragmentShader='uniform highp sampler2D italiaGlobe;\n'+material.fragmentShader
  const end='if(any(isnan(result))'
  material.fragmentShader=material.fragmentShader.replace('if(mapped){\n      vec4 printLayer','if(mapped&&U.x>=0.){\n      vec4 printLayer').replace(end,night+end)
  let pos=[],rgb=[],uv=[],I=[]
  function batch(name,mat=material){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(I);geo.computeVertexNormals();geo.computeBoundingSphere()
    const normal=geo.attributes.normal.array
    geo.setAttribute('normal',new T.BufferAttribute(Int8Array.from(normal,v=>Math.round(v*127)),3,true))
    const m=new T.Mesh(geo,mat);m.name='S09 '+name
    meshes.push(m)
    pos=[];rgb=[];uv=[];I=[]
  }
  // 素材の区別は負の UV、印刷面だけは実際の座標。
  function face(c,a,b,e,f,tag=-.1){
    const k=pos.length/3,print=Array.isArray(tag)
    const vertices=f?[a,b,e,f]:[a,b,e]
    for(let j=0;j<vertices.length;j++){
      pos.push(...at(...vertices[j]))
      rgb.push(c>>16,(c>>8)&255,c&255)
      if(print)uv.push((tag[0]+(j===1||j===2?tag[2]-1:1))/1024,(tag[1]+(j<2?tag[3]-1:1))/1696)
      else uv.push(tag,0)
    }
    I.push(k,k+1,k+2)
    if(f)I.push(k,k+2,k+3)
  }
  const front=(c,l,r,b,t,d,tag)=>face(c,[l,b,d],[r,b,d],[r,t,d],[l,t,d],tag)
  const side=(c,u,b,t,z,w,tag)=>face(c,[u,b,z],[u,b,w],[u,t,w],[u,t,z],tag)
  const top=(c,l,r,h,z,w,tag)=>face(c,[l,h,z],[r,h,z],[r,h,w],[l,h,w],tag)
  function box(c,l,r,b,t,z,w,tag){
    front(c,l,r,b,t,z,tag);front(c,l,r,b,t,w,tag)
    side(c,l,b,t,z,w,tag);side(c,r,b,t,z,w,tag)
    top(c,l,r,b,z,w,tag);top(c,l,r,t,z,w,tag)
  }
  // 平面の二点を結ぶ板。w は厚みの半分。柵の笠木・縦桟、建具の框に共用。
  function plate(c,p,q,w,b,t,tag){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[1]-q[1])/l*w,z=(q[0]-p[0])/l*w
    const v=(k,s,y)=>[(k?q:p)[0]+s*x,y,(k?q:p)[1]+s*z]
    for(const k of [0,1]){
      const s=k*2-1
      face(c,v(0,s,b),v(1,s,b),v(1,s,t),v(0,s,t),tag)
      face(c,v(k,-1,b),v(k,1,b),v(k,1,t),v(k,-1,t),tag)
    }
    face(c,v(0,-1,t),v(1,-1,t),v(1,1,t),v(0,1,t),tag)
  }
  function wall(c,l,r,z,w,h=7.1,tag){
    box(c,l,r,F,h,z,w,tag);block(l,r,z,w)
  }
  // 円柱・楕円柱・円錐・軸の向きを共有。
  function rod(c,a,b,r,s=r,n=6,tag){
    const p=new T.Vector3(...a),t=new T.Vector3(...b).sub(p).normalize()
    const j=t.clone().cross(Math.abs(t.y)>.93?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
    const k=t.clone().cross(j)
    function pt(start,size,i){
      const theta=tau*i/n,ca=size*Math.cos(theta),sa=size*Math.sin(theta)
      return [start[0]+j.x*ca+k.x*sa,start[1]+j.y*ca+k.y*sa,start[2]+j.z*ca+k.z*sa]
    }
    let l=pt(a,r,0),h=pt(b,s,0)
    for(let i=1;i<=n;i++){
      const x=pt(a,r,i),y=pt(b,s,i)
      face(c,l,x,y,h,tag)
      if(r>.04)face(c,a,x,l,null,tag)
      if(s>.04)face(c,b,h,y,null,tag)
      l=x;h=y
    }
  }
  const disc=(c,u,d,b,t,r,n=24,tag)=>rod(c,[u,b,d],[u,t,d],r,r,n,tag)
  function ball(c,x,y,z,w,h,r,n=9,m=6){
    const pt=(j,i)=>{
      const a=tau*j/n,b=Math.PI*(i/m-.5)
      return [x+w*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),z+r*Math.cos(b)*Math.sin(a)]
    }
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const a=pt(j,i),b=pt(j+1,i),d=pt(j+1,i+1),e=pt(j,i+1)
      if(!i)face(c,a,d,e)
      else face(c,a,b,d,i<m-1?e:null)
    }
  }
  function arcs(c,u,d,b,t,r0,r1,a0,a1,n,tag){
    const p=(i,r,y)=>[u+r*Math.sin(i),y,d+r*Math.cos(i)]
    for(let i=0;i<n;i++){
      const a=a0+(a1-a0)*i/n,e=a0+(a1-a0)*(i+1)/n
      for(const r of [r0,r1])face(c,p(a,r,b),p(e,r,b),p(e,r,t),p(a,r,t),tag)
      face(c,p(a,r0,t),p(e,r0,t),p(e,r1,t),p(a,r1,t),tag)
    }
    for(const a of [a0,a1])face(c,p(a,r0,t),p(a,r1,t),p(a,r1,b),p(a,r0,b),tag)
  }
  function spot(u,y,d){
    rod(black,[u,y,d],[u,y-.33,d],.119,.136,8)
    disc(0xffe6bf,u,d,y-.345,y-.328,.094,8,lit)
  }
  function beamGrid(l,r,z,w,h){
    for(let x=l;x<r;x+=2.4)box(cedar,x,x+.14,h-.42,h,z,w,wood)
    for(let d=z;d<w;d+=1.2)box(pine,l,r,h-.23,h,d,d+.112,wood)
    for(let d=z;d<w;d+=.4)top(cedar,l,r,h+.013,d,d+.393,wood)
  }
  // 観覧83、84、物販10、出口横と食堂7。鉢、縁、培地は接地した別部材。葉の中央の折れと葉先。
  function leaves(start,a,size,spread,dy,tint){
    const pos=(r,h,l=0)=>[start[0]+size*(r*Math.cos(a)-l*Math.sin(a)),start[1]+size*h,start[2]+size*(r*Math.sin(a)+l*Math.cos(a))]
    const mid=pos(.43,.066+.36*dy),end=pos(1,dy)
    for(const sign of [-1,1]){
      face(tint,start,pos(.33,.12+.32*dy,sign*spread),pos(.736,dy*.65+.079,.62*sign*spread),mid)
      face(tint,mid,pos(.736,dy*.65+.079,.62*sign*spread),end)
    }
  }
  function pot(u,d,y,r,tall,droop){
    const rim=y+r*1.48,stem=0x48612d
    rod(0x3d3833,[u,y,d],[u,rim,d],r*.68,r,10)
    disc(0x53493e,u,d,rim-.016,rim+.006,r+.005,10)
    disc(0x271f16,u,d,rim+.006,rim+.011,r*.896,10)
    for(let j=0;j<13;j++){
      const a=j*2.399+u*4.33,v=r*(.426+.47*Math.sin(43*j)),h=tall*(j<5?.816+.125*Math.sin(j):.48+.21*Math.cos(j))
      const tip=[u+v*Math.cos(a),rim+h,d+v*Math.sin(a)]
      face(stem,[u-.004,rim,d],[u+.004,rim,d],tip)
      leaves(tip,a,r*(1.15+.48*Math.cos(j*.66)),.299,j<5?.434:-.29,[0x59813c,0x50602b,0x6a9341,0x386639][j%4])
    }
    if(!droop)return
    const a=droop>0?0:Math.PI
    let prev=[u,rim+.037,d]
    for(let i=0;i<13;i++){
      const tip=[u+(i?r*1.955:r)*Math.cos(a)+.012*Math.sin(i),rim+.048-Math.max(0,i-1)*.037,d+.034*Math.sin(i*.37)]
      rod(stem,prev,tip,.002,.002,3)
      leaves(tip,a+(i%2?1:-1),r*1.3,.46,-.4,i%2?0x699847:0x486f3e)
      prev=tip
    }
  }
  // 会期の待機列。点群の上端 0.90 m の折れを基準とし、503-4 の黒い台車と赤帯を重ねる。
  function queueLine(path){
    for(let j=1;j<path.length;j++){
      const [u,d]=path[j-1],[x,z]=path[j],n=Math.ceil(Math.hypot(x-u,z-d)/2.16)
      for(let i=0;i<=n;i++){
        const p=u+(x-u)*i/n,q=d+(z-d)*i/n
        if(i||j===1){
          disc(metal,p,q,.002,.037,.155,9)
          disc(metal,p,q,.037,.914,.026,7)
          disc(stone,p,q,.823,.913,.04,7)
        }
        if(!i)continue
        const a=[p-(x-u)/n,.89,q-(z-d)/n],b=[p,.89,q],c=[p,.817,q],e=[a[0],.817,a[2]]
        face(0xc62330,a,b,c,e)
        barrier(a[0],a[2],p,q,.202)
      }
    }
  }
  queueLine([[-8.42,39.49],[.03,39.43],[5.63,39.4],[9.8,39.38]])
  queueLine([[-11.01,44.85],[-10.93,42.55],[-8.28,41.55],[-6.12,41.24],[-2.61,41.2],[1.71,41.23],[5.64,41.04],[5.63,39.4]])
  queueLine([[-9.19,44.34],[-8.46,43.62],[-6,42.86],[-.31,42.71],[4.14,42.65],[7.54,42.18],[8.66,40.69],[9.52,40.24]])
  function canopy(x,z,r){
    const pt=(i,f,h)=>[x+r*f*Math.cos(tau*i/8),h,z+r*f*Math.sin(tau*i/8)]
    box(ink,x-.52,x+.52,.08,.279,z-.49,z+.49)
    for(let j=0;j<4;j++){
      const a=pt(j*2+1,.354,.081)
      rod(black,[a[0]-.039,.079,a[2]],[a[0]+.039,.079,a[2]],.079,.079,7)
    }
    disc(black,x,z,.279,2.77,.043,7)
    for(let j=0;j<8;j++){
      face(j%2?0xb2aba2:0xbeb9b2,pt(j,.11,2.787),pt(j+1,.11,2.787),pt(j+1,1,2.487),pt(j,1,2.487))
      face(metal,[x,2.828,z],pt(j,.115,2.791),pt(j+1,.115,2.791))
      rod(ink,[x,2.218,z],pt(j,.541,2.586),.023,.019,4)
      rod(black,[x,2.781,z],pt(j,1,2.476),.017,.017,4)
      rod(graphite,pt(j,1,2.482),pt(j+1,1,2.482),.012,.012,4)
    }
    barrier(x-.513,z,x+.513,z,.633)
  }
  for(const u of [-8.29,-4.92,-1.55,1.82,5.19,8.56,11.93])canopy(u,41.2,1.655)
  canopy(-12.31,44.5,1.612)
  // 右手のレストラン列。食堂7の壁寄せ支柱と張り出した傘。幅約3.5mの通路を空ける。
  for(const d of parasols){
    const x=15.337
    box(ink,13.673,14.045,.007,.093,d-.238,d+.238)
    disc(ink,13.879,d,.093,2.9,.039,7)
    rod(ink,[13.89,2.895,d],[x,2.895,d],.039,.039,4)
    rod(black,[13.88,2.26,d],[14.45,2.896,d],.019)
    const topPt=(i,r,y)=>{
      const a=i*tau/8,s=Math.sin(a),c=Math.cos(a),k=r/Math.max(Math.abs(c),Math.abs(s))
      return [x+1.521*k*c,y,d+1.783*k*s]
    }
    for(let j=0;j<8;j++){
      face(j%2?0xc5b8a6:0xb5a895,[x,2.93,d],topPt(j,1,2.514),topPt(j+1,1,2.514))
      rod(ink,[x,2.898,d],topPt(j,1,2.49),.024,.018,4)
      rod(ink,[x,2.398,d],topPt(j,.558,2.678),.018,.018,4)
    }
    disc(black,x,d,2.365,2.912,.051,8)
  }
  // 06OC95884A。台座の外形、二組の白い立体の点を15cm間隔の断面に集約（単位cm）。
  const sections=[
    [
      [1852,90,702,28,23,24,32,39,36,28,22,26,32,36,33],
      [1853,105,701,29,28,25,30,35,35,30,23,26,31,35,32],
      [1850,120,701,29,25,25,30,34,39,36,26,25,32,37,34],
      [1852,135,700,33,24,26,32,35,35,30,22,24,30,35,37],
      [1854,150,699,31,24,26,32,37,37,30,28,27,30,34,35],
      [1855,165,698,28,24,27,30,31,30,29,27,25,29,33,34],
      [1861,180,705,32,40,41,36,29,29,32,31,33,36,36,34],
      [1862,195,706,31,38,39,35,30,32,33,33,35,36,36,33],
      [1861,210,706,31,40,40,35,29,30,32,31,34,37,36,29],
      [1864,225,709,23,30,34,32,26,23,25,27,28,30,30,24],
      [1862,240,716,21,27,29,25,19,18,21,22,23,22,24,23],
      [1861,255,720,20,26,26,19,10,13,16,15,15,16,13,11]
    ],
    [
      [1856,90,815,29,29,28,28,29,33,34,34,30,29,29,29],
      [1856,105,817,29,28,27,26,27,32,34,35,31,29,30,30],
      [1856,120,819,35,28,25,27,31,33,36,35,27,27,32,35],
      [1861,135,813,33,31,28,30,32,32,32,31,29,28,32,33],
      [1859,150,799,39,35,33,34,36,39,41,36,32,34,35,38],
      [1859,165,798,39,36,34,32,34,46,50,42,31,33,35,39],
      [1863,180,787,36,37,40,38,38,46,48,42,39,41,42,38],
      [1868,195,778,29,30,35,37,36,31,27,29,33,35,40,37],
      [1870,210,773,27,23,24,29,34,33,28,23,27,29,34,33],
      [1873,225,772,26,21,23,29,36,35,27,24,28,28,32,31],
      [1876,240,764,20,17,24,28,25,21,21,22,23,20,23,23],
      [1879,255,756,17,14,9,9,12,13,14,12,9,8,10,15]
    ],
    [
      [1860,90,1137,26,22,20,20,22,25,27,26,20,19,22,25],
      [1859,105,1136,27,23,19,20,22,24,26,25,19,18,22,26],
      [1857,120,1134,29,26,21,22,24,30,30,24,21,22,22,27],
      [1862,135,1133,24,23,22,23,26,28,26,21,22,23,24,24],
      [1861,150,1134,25,24,26,28,26,27,28,26,23,25,26,26],
      [1862,165,1132,24,23,23,24,26,27,26,26,24,23,23,24],
      [1862,180,1134,25,24,27,28,25,27,26,27,26,25,26,26],
      [1861,195,1138,25,22,24,24,22,25,25,23,25,24,23,25],
      [1857,210,1140,20,17,16,19,23,22,19,19,18,18,19,20],
      [1856,225,1146,20,15,16,18,18,19,17,15,14,15,18,21],
      [1858,240,1144,4,4,4,4,4,4,4,4,4,4,4,4]
    ],
    [
      [1859,90,1256,27,31,33,33,30,30,31,39,39,32,28,26],
      [1858,105,1254,28,33,35,33,30,27,33,36,32,28,26,25],
      [1854,120,1254,28,35,37,32,28,26,30,33,30,29,28,27],
      [1852,135,1247,34,40,42,40,33,28,29,38,46,46,37,30],
      [1857,150,1248,32,32,38,40,34,28,31,37,46,46,36,31],
      [1861,165,1246,31,35,40,39,32,28,28,38,46,44,33,27],
      [1862,180,1246,30,32,32,36,37,31,26,32,38,38,32,27],
      [1864,195,1250,23,30,36,38,35,27,25,28,33,36,34,29],
      [1863,210,1249,23,25,34,35,30,26,24,22,30,33,34,29],
      [1865,225,1242,20,19,23,24,22,20,19,18,19,23,26,25],
      [1865,240,1240,19,14,15,17,17,19,19,16,15,17,19,21],
      [1870,255,1244,8,7,9,10,9,11,11,9,9,11,12,10]
    ]
  ]
  box(0x97603f,17.099,19.301,.019,.592,4.922,15.034,wood)
  box(0xe3dfd0,17.061,19.343,.585,.673,4.906,15.062)
  for(const m of sections){
    const centre=m[0]
    const base=[centre[0]/100,.673,centre[2]/100]
    disc(milk,base[0],base[2],.672,.739,.373,19)
    const vertex=(q,j,shift=0)=>{
      const r=q[j%12+3]/100,theta=tau*j/12
      return [q[0]/100+r*Math.cos(theta),q[1]/100+shift,q[2]/100+r*Math.sin(theta)]
    }
    for(let j=0;j<12;j++){
      let a=vertex(centre,j,-.165),b=vertex(centre,j+1,-.165)
      for(const q of m){
        const h=vertex(q,j),k=vertex(q,j+1)
        face(0xede8dd,a,b,k,h);a=h;b=k
      }
      const t=m[m.length-1]
      face(milk,a,b,[t[0]/100,t[1]/100+.038,t[2]/100])
    }
  }
  for(const d of [5.577,7.445,9.261,11.651,14.02]){
    box(black,17.318,17.408,.673,.703,d-.078,d+.078)
    rod(black,[17.35,.697,d],[17.437,.774,d],.05,.048,7)
    rod(milk,[17.436,.774,d],[17.445,.785,d],.039,.039,7,lit)
  }
  // 彫刻台の端の植木。食堂7。点群06OC95884Aの低い断面で U18.07 D3.77、葉の外縁 U17.2付近。
  const treeU=18.074,treeD=3.765
  disc(0x756656,treeU,treeD,.003,.046,.298,11)
  rod(0x97816b,[treeU,.045,treeD],[treeU,.392,treeD],.263,.314,11)
  disc(0x9f8c70,treeU,treeD,.367,.407,.329,11)
  disc(0x31261e,treeU,treeD,.407,.413,.291,11)
  rod(0x6a4d30,[treeU,.405,treeD],[17.996,.827,3.692],.048,.041)
  for(let j=0;j<14;j++){
    const a=j*2.399,r=.436+.213*Math.cos(j*1.46)
    const base=[17.996,.817,3.692]
    const elbow=[17.97+r*.63*Math.cos(a),.958+.137*Math.sin(4*j),3.67+r*.55*Math.sin(a)]
    rod(0x68472d,base,elbow,.026,.013,5)
    for(let k=-1;k<=1;k++){
      const tip=[17.961+r*Math.cos(a+k*.272),1.49+.117*Math.sin(a*6)-r*.4+.105*Math.cos(k*41+j),3.627+.92*r*Math.sin(a+k*.272)]
      rod(0x6b632d,elbow,tip,.009,.003,4)
      for(let i=0;i<13;i++){
        const t=.21+i*.066
        const node=tip.map((x,b)=>elbow[b]+(x-elbow[b])*t)
        leaves(node,a+i*2.399,.151+.043*Math.cos(5*i),.18,.19+.475*Math.sin(9*i+j),[0x516638,0x7e8d61,0x687947,0x415634][(j+i)%4])
      }
    }
  }
  // 支柱を除く通路。屋台の明色の舗装から食堂口まで。
  top(0xb99e7f,13.592,17.059,.012,-14.965,19.108)
  top(0xb99e7f,17.059,18.744,.012,2.822,4.906)
  batch('日除けと待機列')

  // 玄関の木梁と控え。設計者と施工者の写真に残る格子を列柱まで通す。
  beamGrid(-12.91,12.91,24.34,37.13,8.72)
  for(const a of [-1,1]){
    side(white,a*12.93,F,8.66,24.26,37.115,-6)
    for(let j=0;j<4;j++)rod(black,[a*12.68,8.294,25+j*3.1],[a*9.2,8.226,27.68+j*3.1],.022)
  }
  // 施工3・構造7。玄関でスクリーンの下に見える積層材の台。
  for(const sideAngle of [3,2]){
    const angle=(sideAngle+.5)*Math.PI/8
    const mapBay=(a,y,r)=>[r*Math.sin(angle)+a*Math.cos(angle),y,24.226+r*Math.cos(angle)-a*Math.sin(angle)]
    const pane=(w,b,t,r,c,tag)=>face(c,mapBay(-w,b,r),mapBay(w,b,r),mapBay(w,t,r),mapBay(-w,t,r),tag)
    for(let i=0;i<7;i++){
      const h=F+.134*i
      pane(1.042,h,h+.131,8.994,i%3?pine:0xd6aa7d,wood)
      for(const a of [-1.042,1.042])face(pine,mapBay(a,h,8.37),mapBay(a,h,8.994),mapBay(a,h+.131,8.994),mapBay(a,h+.131,8.37),wood)
    }
    pane(1.042,F,F+.936,8.37,cedar,wood)
    face(pine,mapBay(-1.042,F+.937,8.37),mapBay(1.042,F+.937,8.37),mapBay(1.042,F+.937,8.994),mapBay(-1.042,F+.937,8.994),wood)
    for(let j=-3;j<=3;j++){
      const [x,,z]=mapBay(.299*j,F,8.684)
      block(x-.231,x+.231,z-.237,z+.237)
    }
    pane(.968,1.503,2.364,8.259,black)
    pane(.916,1.547,2.316,8.275,white,screen)
  }
  // 半円客席。終映後の開扉状態。客席列の奥は行き止まり、両袖に人の通れるカーテンの切れ目。
  // 既存の床は前庭側の D24.226 から。幕の陰の両袖と劇場の平場を同じ床高でつなぐ。
  const oak=0x7a5e44,plank=-.3,cotton=-.4,panel=-.5
  top(oak,-12.94,12.94,.178,19.23,24.23,plank)
  for(let i=0;i<34;i++){
    const a=-Math.PI/2+i*Math.PI/34,b=a+Math.PI/34
    face(oak,[0,.178,24.226],[3.22*Math.sin(a),.178,24.226+3.22*Math.cos(a)],[3.22*Math.sin(b),.178,24.226+3.22*Math.cos(b)],null,plank)
  }
  // 玄関ホールの床。赤い半円壁の外から窓際まで。既存の床の8mm上。
  const hallEdge=a=>Math.min(12.92/Math.max(.001,Math.abs(Math.sin(a))),12.86/Math.max(.001,Math.cos(a)))
  for(let i=0;i<72;i++){
    const a=-Math.PI/2+i*Math.PI/72,b=a+Math.PI/72,p=(t,r)=>[r*Math.sin(t),.178,24.246+r*Math.cos(t)]
    face(0x7c6a57,p(a,8.17),p(b,8.17),p(b,hallEdge(b)),p(a,hallEdge(a)),-.2)
  }
  face(0xbfa78a,[-9.75,.17,37.56],[9.75,.17,37.56],[9.75,.003,38.4],[-9.75,.003,38.4])
  // 座と背は別々のクッション。背は下が厚く、上へ細って後ろへ倒れる。
  function cushion(c,section,a0,a1){
    const p=(a,[r,y])=>[r*Math.sin(a),y,24.226+r*Math.cos(a)],m=section.length,e=.03/section[0][0]
    const mid=section.reduce((q,v)=>[q[0]+v[0]/m,q[1]+v[1]/m],[0,0]),small=section.map(v=>[mid[0]+(v[0]-mid[0])*.8,mid[1]+(v[1]-mid[1])*.86])
    const rings=[[a0,small],[a0+e,section],[a1-e,section],[a1,small]]
    for(let k=0;k<3;k++)for(let q=0;q<m;q++){
      const [x,u]=rings[k],[y,v]=rings[k+1],w=(q+1)%m
      face(c,p(x,u[q]),p(y,v[q]),p(y,v[w]),p(x,u[w]),cotton)
    }
    for(const [x,u] of [rings[0],rings[3]])for(let q=1;q<m-1;q++)face(c,p(x,u[0]),p(x,u[q]),p(x,u[q+1]),null,cotton)
  }
  for(let n=0;n<4;n++){
    const r=3.25+n*1.13,b=F+.308*n,t=b+.42
    arcs(oak,0,24.226,F,b+.035,r-.05,r+1.07,-1.56,1.56,34,plank)
    arcs(0x6e5236,0,24.226,b+.035,b+.27,r+.13,r+.7,-1.555,1.555,34,plank)
    const count=15+n*5
    for(let i=0;i<count;i++){
      const a=(i/count-.5)*3.11,da=3.11/count,tone=[0x6a5641,0x745f48,0x624e3a][(i*7+n*3)%3]
      cushion(tone,[[r+.1,b+.3],[r+.13,t-.02],[r+.24,t+.015],[r+.62,t],[r+.66,b+.27],[r+.2,b+.27]],a,a+da)
      cushion(tone,[[r+.55,t-.01],[r+.53,t+.19],[r+.62,t+.42],[r+.75,t+.45],[r+.85,t+.33],[r+.83,t-.01]],a+.02/r,a+da-.02/r)
    }
  }
  arcs(0x946a3c,0,24.226,1.3,4.91,7.92,7.96,-1.57,1.57,40,panel)
  arcs(0x84592f,0,24.226,1.36,2.85,6.9,7.99,-.23,.23,7,panel)
  // 奥壁の上に開いた黒い帯と束。写真で見えるのは片側で、反対側は同じ作りと見なす。
  for(const q of [-1,1]){
    const l=q<0?-1.28:.34,h=q<0?-.34:1.28
    arcs(black,0,24.226,3.55,4.72,7.885,7.93,l,h,16)
    for(let i=0;i<5;i++)arcs(0x111114,0,24.226,3.5,4.78,7.83,7.89,l+(h-l)*i/4-.012,l+(h-l)*i/4+.012,1)
  }
  box(black,-.31,.31,4.19,4.54,24.8,25.34)
  rod(0xb7e0fc,[0,4.34,24.81],[0,4.34,24.76],.086,.086,10,lit)
  for(let j=0;j<142;j++){
    const u=-8.125+j*.115
    box(0x6a4826,u,u+.05,4.84,4.95,19.22,24.2+Math.sqrt(Math.max(0,64-u*u)),wood)
  }
  top(black,-8.1,8.1,4.97,19.2,24.226)
  for(let i=0;i<32;i++){
    const a=-Math.PI/2+i*Math.PI/32,b=a+Math.PI/32
    face(black,[0,4.97,24.226],[7.95*Math.sin(a),4.97,24.226+7.95*Math.cos(a)],[7.95*Math.sin(b),4.97,24.226+7.95*Math.cos(b)])
  }
  for(const x of [-4,4]){
    box(black,x-1.42,x+1.42,4.48,4.6,22.9,23.03)
    for(let i=-2;i<=2;i++)spot(x+i*.56,4.49,22.96)
  }
  for(const a of [-1,1]){
    wall(black,Math.min(a*4.28,a*9.03),Math.max(a*4.28,a*9.03),19.25,19.42,6.48)
    wall(black,Math.min(a*7.88,a*8.15),Math.max(a*7.88,a*8.15),19.4,22.17,5.05)
    const x=a*8.48
    for(let j=0;j<5;j++)disc(j%2?0x7a2218:0x51171a,x+a*(j*.153-.41),24.31,.17,5.13,.104,8)
    block(x-.51,x+.51,24.07,24.55)
    box(red,a*8.13,a*12.92,5.02,8.76,24.15,24.27)
    wall(red,Math.min(a*10.41,a*13.25),Math.max(a*10.41,a*13.25),24.16,24.3,5.1)
    for(let j=0;j<14;j++)disc(j%2?0x81241d:0x5e1c1c,a*(10.51+j*.181),24.37,.18,8.68,.112,6)
    box(black,a*7.91,a*8.22,2.56,5.1,22.16,24.22)
    box(cedar,a*8.1,a*12.91,4.98,5.15,19.23,24.22,wood)
    wall(cedar,Math.min(a*8.09,a*9.06),Math.max(a*8.09,a*9.06),19.2,21.9,5,wood)
    wall(graphite,Math.min(a*8.12,a*13.29),Math.max(a*8.12,a*13.29),19.06,19.28,8.56)
    // 木製窓枠と展示ケース。膜の内側、列から見えるウィンドウ。
    const k=12.8*a
    for(let i=0;i<6;i++)box(pine,k-.095,k+.095,F,8.72,24.38+i*2.46,24.52+i*2.46,wood)
    for(let i=0;i<4;i++)box(cedar,k-.098,k+.098,2.1*i+.29,2.1*i+.46,24.32,37.1,wood)
    if(a>0)continue
    const q=a*12.02
    block(Math.min(q,k),Math.max(q,k),26,30.28)
    box(pine,k,q,.17,.49,26,30.28,wood)
    box(linen,k,q,2.54,2.64,26,30.28)
    for(let j=0;j<3;j++)box(metal,k,q,.47,2.58,26+j*2.1,26.072+j*2.1)
    for(let j=0;j<4;j++){
      const d=26.47+j*1.06
      box(linen,k,q,.96,1.01,d-.46,d+.46)
      rod([0x64a9b8,red,0x3f5664,brass][j],[q+a*.23,1.01,d],[q+a*.23,1.44,d],.1,.184,9)
    }
    box(0xe0b8b3,q-.01,q+.015,.46,2.57,27.86,28.37)
    side(white,q+.02,1.45,1.63,28.34,27.89,design)
    // 展示窓の小物。淡い棚と机、衣類の濃淡を分ける。
    for(const d of [26.82,29.78]){
      box(milk,k,q,1.52,1.558,d-.653,d+.65)
      for(const c of [-1,1])rod(ink,[q-.22,.49,d+c*.288],[q-.22,1.49,d+c*.288],.029)
      ball(0x403731,q-.244,1.701,d,.141,.149,.208)
    }
    disc(0xab1524,q-.252,26.93,.504,1.431,.113,16)
  }
  // 右奥のスタンプ台。集合写真の絵柄や小さい説明は作らない。
  box(cedar,11.981,12.666,F,1.07,25.42,29.84,wood)
  box(pine,11.911,12.72,1.07,1.143,25.34,29.92,wood)
  block(11.91,12.72,25.34,29.92)
  for(let i=0;i<3;i++){
    const d=26.2+i*1.31
    top(0x285c91,12.02,12.39,1.145,d-.211,d+.211)
    box(black,12.39,12.55,1.143,1.161,d-.158,d+.158)
    for(const j of [-1,1]){
      disc(red,12.47,d+.078*j,1.161,1.208,.049,9)
      disc(red,12.47,d+.078*j,1.208,1.31,.024,7)
      ball(red,12.47,1.322,d+.078*j,.038,.039,.038,6,4)
    }
  }
  // 正二十面体。観覧8の三角形木枠と内側の反射面。面ごとの動画は未収録。
  const ico=new T.IcosahedronGeometry(1.225)
  const axis=new T.Vector3(0,1,0)
  const icoPos=ico.attributes.position
  const normal=new T.Vector3()
  for(let j=0;j<3;j++)normal.add(new T.Vector3().fromBufferAttribute(icoPos,j))
  const orientation=new T.Quaternion().setFromUnitVectors(normal.normalize(),axis)
  for(let i=0;i<icoPos.count;i+=3){
    const sample=j=>new T.Vector3().fromBufferAttribute(icoPos,i+j)
    const centre=sample(0).add(sample(1)).add(sample(2)).multiplyScalar(1/3)
    const v=(j,t)=>{
      const a=sample(j).lerp(centre,t).applyQuaternion(orientation)
      return [11.264+a.x,F+.977+a.y,32.544+a.z]
    }
    for(let j=0;j<3;j++)face(0x935739,v(j,0),v((j+1)%3,0),v((j+1)%3,.209),v(j,.209),wood)
    face(i%4?0x392634:0x591c19,v(0,.209),v(1,.209),v(2,.209),null,glass)
  }
  ico.dispose()
  block(10.085,12.453,31.322,33.78)
  box(ink,-8.04,8.04,4.81,6.49,19.23,19.44)
  for(const u of [-4.13,-2.08,0,2.08,4.13]){
    box(black,u-.057,u+.057,F,4.9,18.42,20.46)
    box(metal,u-.064,u+.064,F,4.9,20.46,20.49)
    block(u-.064,u+.064,18.42,20.49)
  }
  batch('テアトロの客席と開扉・玄関ホール')


  // 吹き抜けのピアッツァ。天井の梁・吊り照明と複葉機の支持、左右の積層展示台。
  top(0x3b3531,-13.52,13.52,.17,-15.75,19.32,tiles)
  beamGrid(-8.98,9,-11.8,19.4,8.62)
  for(let j=0;j<7;j++){
    const d=1.2+j*2.73
    box(black,-8.83,8.83,7.63,7.74,d,d+.097)
    for(const a of [-1,1]){
      const c=a*7.84
      rod(black,[c,7.67,d],[c,8.43,d+.16],.017)
      box(black,c-.152,c+.152,7.18,7.64,d-.12,d+.22)
      rod(ink,[c,7.31,d],[c-.26*a,7.014,d+.18],.13,.16,8)
      rod(0xe7f0fd,[c-.26*a,7.014,d+.18],[c-.266*a,7.007,d+.183],.123,.127,8,lit)
    }
    for(let i=-3;i<=3;i+=2){
      const u=i*2.09
      rod(black,[u,7.71,d],[u,8.44,d],.023)
      spot(u,7.64,d)
    }
  }
  for(const a of [-1,1]){
    const x=8.83*a
    // 観覧68。左階段から館内が見えるよう、上映室より奥は展示の背の高さで止める。
    wall(black,x-.08,x+.08,x<0?1.06:-10.52,19.3,8.53)
    if(x<0)wall(black,x-.08,x+.08,-10.52,1.06,2.82)
    side(0xffffff,x-a*.09,1.91,6.96,.85,17.83,screen)
    // 同心円だけが張り出していた端部を、反り返る展示台と発光する小口でつなぐ。
    for(let i=0;i<7;i++){
      const h=.47+i*.326,z=3.58+.371*i,w=16.28-.371*i
      const profile=(j,y)=>{
        const t=j/36,d=z+(w-z)*t
        const round=Math.sqrt(Math.max(0,1-Math.max(0,1-14*Math.min(t,1-t))**2))
        const swell=.184*Math.cos(t*4*Math.PI+.36*i)-.072*Math.sin(t*7*Math.PI+.14*i)
        const u=8.81-(1.95+swell-.165*i)*(.57+.43*round)
        return [a*u,y,d]
      }
      const edge=(j,y)=>[x,y,profile(j,y)[2]]
      for(let j=0;j<36;j++){
        if(a>0&&(i===2||i===3)&&j>=25&&j<32){
          const label=i===2?paralympic:olympic
          const pt=(k,y)=>{const p=profile(k,y);p[0]-=.006;return p}
          face(white,pt(j,h-.238),pt(j+1,h-.238),pt(j+1,h-.077),pt(j,h-.077),[label[0]+(j-25)*label[2]/7,label[1],label[2]/7+2,label[3]])
        }
        face(0x272831,profile(j,h-.33),profile(j+1,h-.33),profile(j+1,h-.023),profile(j,h-.023),-.8)
        face(0xebf9ff,profile(j,h-.023),profile(j+1,h-.023),profile(j+1,h),profile(j,h),lit)
        face(0x605e60,profile(j,h),profile(j+1,h),edge(j+1,h),edge(j,h),-.8)
      }
      for(const j of [0,36]){
        face(ink,profile(j,h-.33),edge(j,h-.33),edge(j,h-.023),profile(j,h-.023))
        face(white,profile(j,h-.023),edge(j,h-.023),edge(j,h),profile(j,h),lit)
      }
    }
    block(Math.min(x,a*6.34),Math.max(x,a*6.34),3.46,16.39)
    for(let i=0;i<3;i++){
      const u=6.25*a,d=6.04+i*2.31
      box(black,u-.13,u+.13,.95,2.11,d,d+2.29)
      side(white,u-a*.133,1.04,2.02,d+.07,d+2.22,screen)
    }
    block(6.25*a-.16,6.25*a+.16,6,13)
  }
  // 実物で選ばれた図像のある円形の天球、首を傾け片膝をついたファルネーゼのアトラス。
  const marble=0xebd2ad,fold=0xc7a57e
  disc(black,0,3.35,.17,.906,1.66,48)
  disc(graphite,0,3.35,.902,.943,1.73,48,glass)
  block(-1.65,1.65,1.7,5)
  // Inv.6374 の高さ 1.91 m。台座上面 +0.943 を起点にして天球の頂部を +2.853 に。
  function carving(points,c=marble,n=12){
    const offset=pos.length/3
    for(let j=0;j<points.length;j++){
      const [x,y,z,w,r]=points[j],prev=points[Math.max(0,j-1)],next=points[Math.min(points.length-1,j+1)]
      const t=new T.Vector3(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
      const a=new T.Vector3(1,0,0).cross(t).normalize(),b=t.clone().cross(a)
      for(let i=0;i<n;i++){
        const f=Math.cos(i*tau/n)*r,g=Math.sin(i*tau/n)*w
        pos.push(...at(x+f*a.x+g*b.x,y+f*a.y+g*b.y,z+f*a.z+g*b.z))
        rgb.push(c>>16,(c>>8)&255,c&255);uv.push(-.15,0)
        if(!j)continue
        const k=offset+j*n+i,h=offset+j*n+(i+1)%n
        I.push(k-n,h-n,h,h,k,k-n)
      }
    }
  }
  if(atlas){
    // MANN Inv.6374。博物館で計測された頂点の順序と三角形の差分を戻す。
    const q=new Int16Array(atlas,0,bytes/2),N=q[1],K=q[2]&65535,start=pos.length/3
    if(q[0]!==4709||N!==17090||K!==34300||q.length!==4+4*N+3*K)throw Error('アトラスの頂点表')
    let j=4,x=0,h=0,z=0,shade=0,k=start
    for(let i=0;i<N;i++){
      x=(x+q[j++])&65535;h=(h+q[j++])&65535;z=(z+q[j++])&65535;shade+=q[j++]
      pos.push(...at((x-32768)/28000,.943+h/28000,3.35+(z-32768)/28000))
      rgb.push(shade,shade,shade);uv.push(-8,0)
    }
    while(j<q.length){k+=q[j++];I.push(k)}
  }else{
    disc(marble,0,3.35,.943,1.042,.66,23)
    carving([[-.202,1.061,3.666,.051,.061],[-.21,1.131,3.651,.063,.069],
      [-.224,1.284,3.637,.082,.097],[-.237,1.368,3.634,.089,.11],[-.245,1.51,3.68,.075,.086],
      [-.236,1.605,3.686,.105,.104],[-.221,1.632,3.664,.077,.063]])
    carving([[-.232,1.591,3.714,.045,.052],[-.219,1.616,3.611,.096,.116],
      [-.163,1.609,3.455,.134,.14],[-.102,1.564,3.323,.154,.157],[-.08,1.557,3.195,.104,.11]])
    carving([[.213,1.11,3.675,.098,.079],[.203,1.097,3.532,.075,.068],
      [.216,1.109,3.352,.083,.087],[.26,1.109,3.246,.08,.086],[.244,1.132,3.132,.061,.072]])
    carving([[.209,1.064,3.696,.038,.035],[.211,1.118,3.675,.104,.103],
      [.193,1.265,3.547,.128,.141],[.155,1.377,3.434,.145,.154],
      [.112,1.465,3.352,.147,.135],[.103,1.578,3.238,.12,.137]])
    ball(marble,-.235,1.083,3.756,.095,.069,.167)
    for(let i=0;i<5;i++)ball(marble,-.28+.028*i,1.082,3.896-.009*i,.021,.021,.042,6,4)
    // 背面の布のひだ。正面から見える右肩と背面で長さを変える。
    for(let i=0;i<16;i++){
      const t=-1.64+i*.181,c=Math.cos(t),r=Math.sin(t)
      carving([[.416*r,1.032,3.245-.37*c,.084,.067],[.336*r,1.178,3.21-.315*c,.071,.053],
       [.267*r,1.64,3.243-.25*c,.047,.043],[.278*r,1.96,3.329-.226*c,.054,.038],
       [.276*r,2.104,3.398-.148*c,.054,.052],[.232*r,2.16,3.494-.093*c,.047,.039]],i%3===0?fold:0xdec39f,7)
    }
    carving([[0,1.407,3.193,.17,.136],[0,1.563,3.21,.218,.164],
      [0,1.706,3.263,.16,.128],[0,1.84,3.357,.191,.157],[0,1.96,3.441,.231,.173],
      [0,2.059,3.464,.247,.154],[0,2.105,3.487,.215,.117],[0,2.134,3.507,.106,.073]],marble,16)
    for(const a of [-1,1]){
      ball(marble,.097*a,1.983,3.589,.125,.089,.052)
      for(let i=0;i<3;i++)ball(marble,.052*a,1.779+.061*i,3.466+.057*i,.051,.054,.046)
      carving([[.136*a,2.082,3.433,.085,.08],[.232*a,2.046,3.457,.111,.114],
        [.302*a,2.043,3.468,.102,.102],[.391*a,2.054,3.47,.073,.08],
        [.45*a,2.059,3.463,.068,.069],[.504*a,2.071,3.444,.053,.062]])
      carving([[.467*a,2.054,3.428,.064,.06],[.509*a,2.093,3.441,.068,.067],
        [.467*a,2.18,3.498,.079,.071],[.395*a,2.297,3.54,.061,.061],
        [.331*a,2.426,3.54,.042,.041],[.293*a,2.493,3.533,.04,.068],
        [.268*a,2.573,3.56,.042,.032]])
      for(let i=0;i<4;i++){
        const x=.26+.019*i,z=3.576-i*.032
        rod(marble,[a*x,2.512,z],[a*(x-.018),2.604,z+.016],.018,.016,6)
        rod(marble,[a*(x-.018),2.604,z+.016],[a*(x-.03),2.668-.014*i,z+.003],.017,.012,6)
      }
      rod(marble,[a*.252,2.481,3.578],[a*.19,2.55,3.634],.022,.017)
    }
    ball(marble,.011,2.087,3.606,.091,.113,.129)
    ball(0xe3c49d,.012,2.101,3.732,.115,.121,.11,15,9)
    for(let i=0;i<43;i++){
      const a=i*2.4,r=.09+.027*Math.cos(i*5)
      const h=i<23?.066+.046*Math.sin(i):.128*Math.sin(a)
      ball(i%4?0xd6b590:fold,.012+r*Math.cos(a),2.112+h,3.735+(i<23?.09*Math.sin(a):.038*Math.sin(i)),.034,.035,.031,6,4)
    }
    for(let i=-2;i<=2;i++)ball(0xc4a282,.022+i*.028,2.024+Math.abs(i)*.017,3.834,.022,.058,.033,6,4)
    ball(marble,.025,2.088,3.847,.022,.032,.022)
    for(const a of [-1,1])rod(fold,[.019+.021*a,2.112,3.842],[.014+.071*a,2.123,3.816],.011)
    const earth=(p,q,r=.331)=>[r*Math.cos(q)*Math.sin(p),2.523+r*Math.sin(q),3.367+r*Math.cos(q)*Math.cos(p)]
    ball(marble,0,2.523,3.367,.33,.33,.33,36,22)
    for(const a of [-.91,-.41,.07,.49,.96])for(let j=0;j<48;j++){
      const g=tau*j/48
      rod(0xcca97d,earth(g,a+.24*Math.sin(g)),earth(g+tau/48,a+.24*Math.sin(g+tau/48)),.005,.005,4)
    }
    // 写真で見える天球の段差と帯。個々の星座の図像・見えない側は近似。
    for(let j=0;j<38;j++){
      const a=j*2.4,t=.99*Math.sin(j*7.8)
      for(let k=0;k<7;k++){
        const pt=l=>earth(a+.057*l,t+.057*Math.sin(l*1.62+j)+l*.022)
        rod(j%3?0xe5ca9f:0xd3b38b,pt(k),pt(k+1),k===1?.019:.011,.013,5)
      }
    }
  }
  // Jagoの30点。観覧22と23の環状配置、上部の管と開口を白い本体から分ける。
  for(let i=0;i<30;i++){
    const a=tau*i/30,c=Math.cos(a),v=Math.sin(a),x=-3.57+1.76*c,d=10.43+1.76*v
    const pt=(l,h,r)=>[x+c*r-v*l,h,d+v*r+c*l]
    const low=[],high=[]
    for(let k=0;k<4;k++){
      const u=k===0||k===1?-.153:.153,z=k===0||k===3?-.153:.153
      low.push(pt(u,F,z));high.push(pt(u,1.395,z))
    }
    for(let k=0;k<4;k++)face(k===2?0xb61314:0xa10c12,low[k],low[(k+1)%4],high[(k+1)%4],high[k])
    face(0xc71516,...high)
    const delta=.005*Math.sin(a)
    // 園路C4。釉薬の白、底から広がる影、上の切断面の孔。
    for(let j=0;j<2;j++){
      const h=1.396+.0007*j,r=j===0?.095:.054
      const arc=t=>pt(.012+r*Math.cos(t),h,.008+.718*r*Math.sin(t))
      for(let k=0;k<10;k++)face(j?0x5c0f15:0x940c13,pt(.012,h,.008),arc(k*tau/10),arc((k+1)*tau/10))
    }
    ball(linen,...pt(-.012,1.478,0),.062,.084,.062+delta,7,5)
    ball(milk,...pt(.025,1.517,.004),.055,.066,.047-delta,7,4)
    rod(milk,pt(-.057,1.52,.015),pt(.043,1.558,.055),.029,.022,6)
    for(const [u,h,z,l,y,r] of [[.02,1.544,.016,.028,1.69,.041],[-.027,1.533,-.04,-.04,1.62,-.05],[.019,1.545,.029,-.045,1.58,.082],[.023,1.534,0,.084,1.57,.008]]){
      const end=pt(l,y,r),start=pt(u,h,z)
      rod(milk,start,end,.026,.021,6)
      const cut=pt(l+(l-u)*.027,y+(y-h)*.027,r+(r-z)*.027)
      const join=pt(l+(l-u)*.036,y+(y-h)*.036,r+(r-z)*.036)
      const normal=new T.Vector3(...join).sub(new T.Vector3(...end)).normalize()
      const f=normal.clone().cross(new T.Vector3(1,0,0)).normalize(),g=normal.clone().cross(f)
      const rim=(t,a)=>cut.map((v,n)=>v+a*(f.getComponent(n)*Math.cos(t)+g.getComponent(n)*Math.sin(t)))
      for(let j=0;j<7;j++){
        const l=j*tau/7,r=(j+1)*tau/7
        face(linen,rim(l,.0215),rim(r,.0215),rim(r,.014),rim(l,.014))
        face(ink,cut,rim(l,.014),rim(r,.014))
      }
    }
  }
  block(-5.57,-1.56,8.44,12.42)
  // アンサルドSVA9復元機。観覧21にある開放骨組み。翼端、リブ、翼間支柱、尾翼を分ける。
  // 劇場の開扉から尾翼側を見る。主翼の中心を平面の D9.1、尾翼側を D13.7 へ。
  const airframe=([x,y,z])=>[x,y,18.2-z]
  const strut=(a,b,r=.016)=>rod(0xb78554,airframe(a),airframe(b),r,r,4)
  for(const [y,w] of [[5.46,4.14],[6.69,4.77]]){
    for(const d of [8.4,8.82,9.47,9.83])strut([-w,y,d],[w,y,d],.024)
    for(let i=-22;i<=22;i++){
      const x=w*i/22
      const wing=[[x,y,8.4],[x,y+.122,9.41],[x,y+.076,9.8],[x,y,9.83],[x,y,8.4]]
      for(let k=0;k<4;k++)strut(wing[k],wing[k+1],.012)
    }
    for(const sign of [-1,1]){
      let last=[w*sign,y,8.4]
      for(let j=1;j<=9;j++){
        const t=j/9*Math.PI,p=[(w+.194*Math.sin(t))*sign,y,9.115-.715*Math.cos(t)]
        strut(last,p);last=p
      }
    }
  }
  const body=(s,a,d)=>[s*(.127+.047*(d-4.49)),5.925+a*(.208+.033*(d-4.49)),d]
  for(const i of [-1,1]){
    for(const d of [8.54,9.68]){
      strut([.32*i,5.79,d],[1.09*i,6.69,d],.04)
      for(let j=0;j<4;j++){
        const y=j%2?6.69:5.47
        strut([(1.15+j*.806)*i,y,d],[(1.956+j*.806)*i,12.16-y,d],.03)
      }
      rod(black,airframe([1.23*i,5.5,d]),airframe([3.51*i,6.69,d]),.009,.009,4)
    }
    for(const a of [-1,1]){
      strut(body(i,a,4.49),body(i,a,10.85),.031)
      for(let j=0;j<11;j++){
        const d=4.49+j*.576
        strut(body(i,a,d),body(i,-a,d+.576),.017)
        strut(body(i,a,d),body(-i,a,d),.016)
      }
    }
    for(const d of [4.62,5.01,5.48])strut([0,5.93,d],[1.51*i,5.93,d])
    for(let j=0;j<=7;j++)strut([j*.213*i,5.93,4.47],[j*.213*i,5.93,5.54],.012)
    face(pine,airframe(body(i,1,6.55)),airframe(body(i,-1,7.27)),airframe(body(i,1,7.84)),null,wood)
    rod(black,[3.51*i,6.71,9.09],[3.51*i,8.49,9.09],.009)
  }
  strut([0,5.93,4.64],[0,6.75,4.86],.027)
  strut([0,6.75,4.86],[0,5.93,5.68],.027)
  for(let j=0;j<4;j++)strut([0,5.94+j*.171,4.64+j*.046],[0,5.94+j*.171,5.68-j*.173])
  strut([0,5.92,10.83],[0,5.92,11.03],.032)
  // 観覧20・訪問A2。二本のトーチの直下は窪んだ同心円で、中心ほど低い。
  disc(ink,5.41,14.22,F,.643,.882,40)
  for(let j=0;j<5;j++){
    const r=.243+j*.13,y=.649+j*.041
    arcs(0x68676a,5.41,14.22,.639,y,r,r+.13,0,tau,42)
    arcs(white,5.41,14.22,y-.012,y+.004,r-.012,r+.006,0,tau,42,lit)
  }
  disc(white,5.41,14.22,.644,.654,.242,25,lit)
  block(4.58,6.23,13.37,15.07)
  for(const a of [-1,1]){
    const x=5.41+a*.031,z=14.22+a*.104
    rod(metal,[x,.647,z],[x,.73,z],.013,.013,6)
    for(let j=0;j<12;j++){
      const f=j/12,y=.726+.904*f,r=t=>.017+.036*Math.abs((t-.412)*1.68)**2
      rod(a>0?0xbc7651:0x35829e,[x,y,z],[x,y+.0754,z],r(f),r(f+1/12),12,-10)
    }
  }
  // 観覧39と30。右側の曲面と段状展示の境に《復活したキリスト》と十字架。
  box(black,5.48,6.935,.17,.756,1.254,2.851)
  box(ink,5.55,6.863,.759,.806,1.31,2.768)
  block(5.47,6.946,1.239,2.879)
  const chalk=0xe3d9c5
  box(chalk,5.913,6.05,.856,3.46,1.933,2.049)
  box(chalk,5.595,6.373,3.061,3.194,1.921,2.044)
  disc(chalk,6.206,2.122,.808,.909,.389,15)
  carving([[6.211,.926,2.233,.044,.069],[6.251,1.14,2.251,.075,.087],[6.389,1.34,2.198,.074,.081],
    [6.37,1.524,2.094,.106,.118],[6.341,1.697,2.117,.134,.142],[6.329,1.91,2.11,.104,.118]],chalk)
  carving([[6.439,.927,2.023,.049,.069],[6.448,1.139,2.007,.084,.082],[6.446,1.379,2.06,.062,.069],
    [6.412,1.534,2.057,.099,.089],[6.427,1.724,2.037,.116,.124],[6.353,1.92,2.082,.111,.12]],chalk)
  for(const x of [6.202,6.431])ball(chalk,x,.938,2.148,.054,.048,.131)
  carving([[6.367,1.766,2.11,.152,.123],[6.336,1.888,2.109,.175,.134],
    [6.315,2.054,2.087,.142,.106],[6.272,2.206,2.088,.186,.124],
    [6.244,2.324,2.089,.227,.134],[6.258,2.419,2.088,.209,.11],[6.274,2.472,2.09,.089,.059]],chalk)
  ball(chalk,6.333,2.569,2.093,.11,.145,.109,12,9)
  ball(0xd7c9b3,6.31,2.637,2.056,.127,.125,.11,12,6)
  for(let k=0;k<10;k++)ball(0xcebea3,6.309+.104*Math.cos(k*2.4),2.64+.08*Math.sin(k*2.4),2.152,.026,.032,.031,5,4)
  ball(chalk,6.376,2.559,2.189,.023,.034,.027)
  ball(0xdac8b2,6.353,2.474,2.173,.064,.076,.039)
  carving([[6.45,2.383,2.091,.073,.089],[6.483,2.259,2.102,.069,.072],[6.529,2.094,2.161,.058,.059],
    [6.584,1.962,2.157,.064,.042],[6.627,1.798,2.138,.045,.041],[6.649,1.722,2.118,.043,.048]],chalk)
  carving([[6.075,2.362,2.081,.068,.089],[6.009,2.267,2.126,.063,.09],[5.991,2.217,2.16,.055,.061],
    [5.975,2.333,2.165,.049,.059],[5.996,2.446,2.102,.057,.039]],chalk)
  for(let k=0;k<4;k++){
    rod(chalk,[5.925,2.388+k*.028,2.077],[6.034,2.414+k*.028,2.074],.013)
    rod(chalk,[6.606+.026*k,.903,2.094],[6.622+.013*k,1.714,2.125],.058,.032)
  }
  // ボッチョーニのブロンズ。観覧25、26。光る三層の楕円台と両脚に分かれる輪郭。
  // 灰色の楕円板が少しずつずれて三枚重なり、板の下の縁だけが白く光る。板の間は黒く引っ込む。
  const oval=(x,d,a,b)=>Array.from({length:40},(_,k)=>[x+a*Math.cos(k*tau/40),d+b*Math.sin(k*tau/40)])
  const hoop=(c,p,y,q,v,tag)=>p.forEach((_,k)=>{const m=(k+1)%40;face(c,[p[k][0],y,p[k][1]],[p[m][0],y,p[m][1]],[q[m][0],v,q[m][1]],[q[k][0],v,q[k][1]],tag)})
  for(const [x,d,a,b,h] of [[4.645,8.68,.735,.69,.372],[4.665,8.62,.705,.64,.636],[4.63,8.66,.70,.62,.899]]){
    const rim=oval(x,d,a,b),neck=oval(x,d,a*.87,b*.85)
    rim.forEach((_,k)=>{const m=(k+1)%40;face(0x4c525b,[x,h,d],[rim[k][0],h,rim[k][1]],[rim[m][0],h,rim[m][1]])})
    hoop(0x4c525b,rim,h,rim,h-.012);hoop(milk,rim,h-.012,rim,h-.038,lit)
    hoop(black,rim,h-.038,neck,h-.05);hoop(black,neck,h-.05,neck,Math.max(F,h-.27))
  }
  block(3.91,5.38,7.92,9.39)
  const bronze=0x67391d
  // 像は館の奥を向き、歩幅は奥行き方向。s=歩く向き、h=床からの高さ、t=像の右手側。
  const cast=(s,h,t)=>[4.645-.35*s+.937*t,h,8.65-.937*s-.35*t]
  const plinth=(c,s0,s1,t,h0,h1)=>{
    const q=[[s0,-t],[s1,-t],[s1,t],[s0,t]]
    q.forEach((_,k)=>{const [a,b]=q[k],[x,y]=q[(k+1)%4];face(c,cast(a,h0,b),cast(x,h0,y),cast(x,h1,y),cast(a,h1,b))})
    face(c,...q.map(([a,b])=>cast(a,h1,b)))
  }
  plinth(0x5b321b,-.40,.40,.165,.899,.922);plinth(0x643a20,-.385,.385,.152,.922,.94);plinth(0x5b321b,-.365,.365,.135,.94,.985)
  plinth(0x643a20,-.355,-.155,.105,.985,1.10);plinth(0x643a20,.135,.345,.105,.985,1.10)
  // 断面を持つ芯線を滑らかにつなぐ。値は [s,h,t,面内の半幅,左右の半幅,ねじれ]。
  function flow(points,c=bronze,n=14,ridge=.13){
    const g=(k,q)=>points[Math.max(0,Math.min(points.length-1,k))][q],rows=[]
    for(let k=0;k<points.length-1;k++)for(let m=0;m<4;m++){
      if(k&&!m)continue
      const w=m/3,row=[]
      for(let q=0;q<6;q++){const a=g(k-1,q)??0,b=g(k,q)??0,e=g(k+1,q)??0,f=g(k+2,q)??0;row.push(.5*(2*b+(e-a)*w+(2*a-5*b+4*e-f)*w*w+(3*b-a-3*e+f)*w*w*w))}
      rows.push(row)
    }
    const offset=pos.length/3
    rows.forEach(([a,h,t,p,q,twist],k)=>{
      const x=rows[Math.max(0,k-1)],y=rows[Math.min(rows.length-1,k+1)],l=Math.hypot(y[0]-x[0],y[1]-x[1])||1
      const nx=(y[1]-x[1])/l,ny=-(y[0]-x[0])/l
      for(let i=0;i<n;i++){
        const o=i*tau/n,f=1+ridge*Math.cos(3*o+twist*2.1+.4),u=Math.max(.002,p)*f*Math.cos(o),v=Math.max(.002,q)*f*Math.sin(o)
        const m=u*Math.cos(twist)-v*Math.sin(twist),z=u*Math.sin(twist)+v*Math.cos(twist)
        pos.push(...at(...cast(a+nx*m,h+.83+ny*m,t+z)));rgb.push(c>>16,(c>>8)&255,c&255);uv.push(-.1,0)
        if(!k)continue
        const j=offset+k*n+i,e=offset+k*n+(i+1)%n
        I.push(j-n,e-n,e,e,j,j-n)
      }
    })
  }
  // 後ろ脚、踵から流れる長い炎と短い炎。
  flow([[-.21,.268,-.055,.075,.05,0],[-.265,.30,-.055,.062,.045,.1],[-.245,.39,-.055,.052,.046,.25],[-.215,.47,-.05,.066,.056,.4],[-.165,.555,-.045,.08,.064,.3],[-.09,.65,-.03,.095,.078,.1],[-.02,.72,-.01,.09,.085,0]])
  flow([[-.16,.55,-.05,.05,.03,0],[-.24,.51,-.055,.058,.026,.15],[-.33,.462,-.065,.045,.02,.3],[-.41,.40,-.07,.03,.014,.4],[-.475,.372,-.066,.004,.004,.5]],0x6f3f21,10)
  flow([[-.23,.40,-.06,.045,.028,0],[-.30,.345,-.065,.036,.02,.2],[-.36,.30,-.07,.02,.012,.3],[-.395,.285,-.07,.003,.003,.3]],bronze,8)
  // 前脚。太い腿から膝が張り出し、脛の後ろへ薄い面が流れる。
  flow([[-.03,.735,.02,.085,.085,0],[.06,.68,.045,.098,.082,-.15],[.16,.615,.055,.093,.07,-.3],[.245,.545,.058,.072,.058,-.35],[.262,.465,.055,.058,.05,-.2],[.232,.375,.055,.05,.045,0],[.225,.30,.055,.058,.045,0],[.25,.268,.055,.085,.042,0]])
  flow([[.24,.50,.06,.05,.03,0],[.15,.475,.066,.055,.024,-.2],[.08,.49,.07,.04,.018,-.4],[.025,.462,.07,.004,.004,-.5]],0x6f3f21,10)
  flow([[.215,.42,.058,.045,.028,0],[.14,.365,.064,.045,.022,.2],[.105,.315,.066,.026,.014,.3],[.12,.285,.066,.004,.004,.3]],bronze,8)
  flow([[.25,.285,.055,.03,.034,0],[.32,.29,.06,.022,.026,0],[.352,.315,.06,.006,.01,0]],0x6f3f21,8)
  // 腰の後ろへ張り出す二枚と、胴・胸・肩。
  flow([[-.06,.66,-.02,.06,.05,0],[-.145,.675,-.04,.05,.04,.2],[-.215,.668,-.05,.03,.024,.3],[-.235,.70,-.05,.004,.006,.4]],0x6f3f21,10)
  flow([[-.02,.655,0,.085,.075,0],[-.025,.75,.005,.082,.082,.15],[-.005,.845,.006,.108,.105,.35],[.012,.935,.004,.128,.142,.5],[.005,1.02,0,.112,.168,.45],[-.012,1.085,-.004,.078,.135,.3],[-.022,1.13,0,.05,.062,.1]],bronze,18,.16)
  for(const a of [-1,1])flow([[.03,.93,a*.09,.06,.05,0],[.02,1.01,a*.155,.07,.04,a*.3],[-.03,1.07,a*.165,.05,.03,a*.5],[-.075,1.10,a*.13,.006,.008,a*.6]],a<0?0x6f3f21:bronze,10)
  flow([[.10,.845,.01,.03,.06,0],[.14,.93,.015,.026,.075,.1],[.105,1.03,.01,.02,.07,.2],[.05,1.09,0,.006,.03,.2]],0x6f3f21,10)
  // 頭。兜の丸い後頭部と、前へ突き出す十字の面。
  flow([[-.02,1.10,0,.045,.05,0],[-.028,1.165,0,.068,.06,.1],[-.02,1.225,0,.066,.06,.2],[.0,1.27,0,.034,.036,.2],[.01,1.284,0,.004,.004,.2]],bronze,14)
  flow([[.01,1.185,0,.06,.045,0],[.075,1.185,.004,.05,.032,.1],[.13,1.182,.006,.026,.022,.2],[.158,1.18,.006,.012,.016,.2]],0x6f3f21,10)
  plinth(bronze,.14,.158,.034,2.0,2.018);plinth(bronze,.142,.156,.008,1.974,2.046)
  // 手前へ寝かせた黒い説明板。
  plinth(black,-.10,.075,.0,.9,.9)
  face(black,cast(-.10,.922,.36),cast(.075,.922,.36),cast(.075,.905,.52),cast(-.10,.905,.52))
  // アトラスの先の曲面からアーチへの切替。中心の奥が地域展示、右に独立した聖座の暗室。
  for(const a of [-1,1]){
    for(let j=0;j<12;j++){
      const pt=(i,y)=>[a*(1.48+6.43*Math.sin(i*.107)),y,-2.24+4.77*(1-Math.cos(i*.107))]
      const p=pt(j,.17),q=pt(j+1,.17)
      face(white,p,q,pt(j+1,7),pt(j,7),screen)
      block(Math.min(p[0],q[0]),Math.max(p[0],q[0]),p[2],q[2])
    }
    wall(black,Math.min(a*7.6,a*8.83),Math.max(a*7.6,a*8.83),1.06,1.21)
  }
  for(let j=0;j<28;j++){
    const pt=(i,r)=>[r*Math.cos(i*Math.PI/28),2.41+r*Math.sin(i*Math.PI/28),-2.231]
    const p=pt(j,1.48),q=pt(j+1,1.48)
    face(white,p,q,[q[0],7,-2.231],[p[0],7,-2.231],screen)
    const edge=(i,r,d)=>{const v=pt(i,r);v[2]=d;return v}
    face(ink,p,q,edge(j+1,1.48,-2.5),edge(j,1.48,-2.5))
    face(0xe1d9c8,edge(j,1.48,-2.19),edge(j+1,1.48,-2.19),edge(j+1,1.528,-2.19),edge(j,1.528,-2.19),lit)
  }
  // 上映室側の天井だけを閉じる。曲面壁の裏は観覧68のとおり3階の床下の木組まで吹き抜ける。
  const lid=(l,r,p,q)=>face(black,[l,7.13,p],[r,7.13,q],[r,7.13,2],[l,7.13,2])
  const bend=i=>[1.48+6.43*Math.sin(i*.107),-2.24+4.77*(1-Math.cos(i*.107))]
  lid(-1.48,1.48,-2.24,-2.24)
  const teal=0x31536b
  for(const a of [-1,1]){
    for(let j=0;j<12;j++){
      const [u,d]=bend(j),[x,z]=bend(j+1)
      if(d<2)lid(a*u,a*x,d,Math.min(z,2))
      // 裏面は青い灯りを受ける暗い壁。右は聖座の部屋の上だけに現れる。
      face(teal,[a*u,a<0?F:4.62,d-.03],[a*x,a<0?F:4.62,z-.03],[a*x,8.53,z-.03],[a*u,8.53,d-.03])
    }
    front(ink,a*7.6,a*9.05,7.1,8.53,1.06)
  }
  front(teal,-1.48,1.48,3.9,8.53,-2.5)
  for(let j=0;j<14;j++){
    const p=i=>[1.48*Math.cos(i*Math.PI/14),2.41+1.48*Math.sin(i*Math.PI/14)],[u,y]=p(j),[x,h]=p(j+1)
    face(teal,[u,y,-2.5],[x,h,-2.5],[x,3.9,-2.5],[u,3.9,-2.5])
  }
  for(const a of [-1,1])side(teal,a*1.48,F,8.53,-2.5,-2.27)
  batch('ピアッツァ・ファルネーゼのアトラスと吊り展示')
  wall(ink,-9,9,-11.89,-11.73)
  // 聖座の部屋の壁は1階分。上は手すりの付いた2階の床になる。
  wall(ink,2,2.15,-11.78,-7.66,4.61)
  // 前壁のアーチ寄りは、曲面壁の裏に収まる位置まで下げる。
  wall(ink,2,2.15,-4.8,-2.36,4.61)
  wall(ink,2,3.1,-2.37,-2.28,4.61)
  wall(ink,3.1,8.79,-2.21,-2.12,4.61);side(ink,3.1,F,4.61,-2.37,-2.12)
  wall(ink,2,8.81,-10.17,-9.93,4.61)
  wall(ink,8.71,8.93,-10.19,-2.2,4.61)
  box(ink,2,8.93,4.61,4.72,-11.75,-2.28)
  top(0xc6ab86,2.02,8.9,4.725,-11.73,-2.3,-.3)
  // 観覧68〜70で見える手すり、低い長椅子、暗い台、赤い幕と木柱。像・胸像・衣装は未再現。
  for(const h of [4.8,5.74]){box(black,2.03,2.07,h,h+.035,-11.72,-2.32);box(black,2.07,8.7,h,h+.035,-2.36,-2.32)}
  for(let i=0;i<=66;i++){const d=-11.7+i*.14;side(black,2.05,4.73,5.75,d,d+.02);front(black,2.035,2.065,4.73,5.75,d+.01)}
  for(let i=1;i<=47;i++){const u=2.05+i*.14;front(black,u,u+.02,4.73,5.75,-2.34);side(black,u+.01,4.73,5.75,-2.355,-2.325)}
  box(0xd3c4ab,2.75,3.35,4.73,5.13,-8.7,-6.6);box(0xd3c4ab,2.85,3.5,4.73,5.16,-5.5,-4.2)
  box(0x2c3337,7.6,8.2,4.73,5.74,-6.6,-4.5)
  const crease=i=>8.68+.045*Math.sin(i*2.1)+.02*Math.sin(i*.77)
  for(let i=0;i<72;i++)face(i%3?0x75101f:0x5b0b18,[crease(i),4.73,-11.6+i*.13],[crease(i+1),4.73,-11.47+i*.13],[crease(i+1),8.35,-11.47+i*.13],[crease(i),8.35,-11.6+i*.13])
  for(let j=0;j<4;j++)box(pine,8.46,8.68,4.73,8.53,-10.34+2.5*j,-10.12+2.5*j,wood)
  // 2階の休憩室の窓。黄みのある幕と黒い方立だけが見え、室内は確かめられない。
  for(let i=0;i<7;i++){
    const u=-7.35+1.22*i
    front([0x857449,0x7a6b45,0x8d7c52][i%3],u+.03,u+1.19,5.15,7.6,-11.715,lit)
    box(black,u-.03,u+.03,5.05,7.7,-11.73,-11.66)
  }
  box(black,-7.4,1.22,7.6,7.72,-11.73,-11.65);box(black,-7.4,1.22,5.03,5.15,-11.73,-11.65)
  beamGrid(-10.55,8.92,-11.7,-2.5,8.95)
  for(let j=0;j<4;j++)box(cedar,-9.7,8.9,8.2,8.55,-10.34+2.5*j,-10.12+2.5*j,wood)
  // 右側の金色の文字。湾曲する投影面よりわずかに手前で壁に沿わせる。
  const plaque=(u,y)=>[u,y,-2.17+4.77*(1-Math.sqrt(1-((u-1.48)/6.43)**2))]
  face(white,plaque(2.23,1.56),plaque(3.62,1.56),plaque(3.62,2.22),plaque(2.23,2.22),holy)
  side(white,1.987,1.1,1.99,-4.78,-2.44,holy)
  top(black,2.02,8.81,4.61,-9.96,-2.21)
  top(0x292732,2.12,8.7,.177,-9.92,-2.23)
  // 入って正面の展示と左側に回り込む壁の金文字・図説。
  front(white,4.626,6.86,1.014,2.563,-9.907,notes)
  front(white,4.877,6.596,2.726,3.437,-9.903,author)
  box(black,5.5,5.539,4.484,4.606,-9.672,-2.566)
  box(black,3.07,7.64,4.53,4.598,-9.32,-9.258)
  for(const x of [4.31,5.48,6.72])spot(x,4.528,-9.283)
  // 《キリストの埋葬》300 × 203 cm。実物同様に額・小口・足元の投光と見切りを独立。
  for(const [i,w] of [.158,.127,.091,.05,.018].entries()){
    box([black,brass,0x54341f,0xb08542,brass][i],8.564-i*.017,8.71,.597-w,3.597+w,-6.88-w,-4.85+w)
  }
  side(white,8.481,.597,3.597,-6.88,-4.85,art)
  for(const a of [-1,1]){
    const z=-5.865+1.027*a,h=2.097+1.514*a
    rod(0xc6a365,[8.478,.573,z],[8.478,3.621,z],.009,.009,6,-13)
    rod(0xc6a365,[8.478,h,-6.9],[8.478,h,-4.83],.009,.009,6,-13)
  }
  box(black,7.67,8.71,.17,.376,-8.33,-3.41)
  box(0x65202a,7.69,8.7,.376,.419,-8.29,-7.09)
  box(graphite,7.921,8.092,.374,.399,-6.8,-4.937)
  for(let j=0;j<3;j++){
    const d=-6.57+j*.695
    rod(black,[8.034,.393,d],[8.09,.541,d],.048,.044,8)
    rod(0xc3defa,[8.09,.54,d],[8.095,.552,d],.036,.036,8,lit)
  }
  box(black,7.167,7.212,4.518,4.604,-7.35,-4.28)
  for(let j=0;j<3;j++){
    const d=-6.14+j*.277
    rod(black,[7.196,4.521,d],[7.31,4.253,d],.064,.073,7)
    rod(0xffeed7,[7.311,4.252,d],[7.318,4.246,d],.049,.05,7,lit)
  }
  block(7.66,8.71,-8.37,-3.37)
  // 地域展示を抜けて左奥の手稿。紙葉と額装の幅を分離。読めない本文を新しい文にしない。
  // 観覧44〜52の実物。履物の曲線、口の開いた青い多面の花器、絵皿、ケースのパネルを分ける。
  // 通路幅を保った同じ展示域内で位置は推定。カンパニアの掲示は7月23日記録の状態。
  box(0x292628,-7.478,-2.363,F,2.764,-4.224,-4.08)
  front(white,-4.069,-2.613,.773,2.386,-4.069,campania)
  const cases=[]
  const regionalColours=[0x1656af,0x0b915b,0xd97316,0x175ebb,0xa82724]
  for(let j=0;j<5;j++){
    const x=-6.933+j*1.013,tint=regionalColours[j],u=x+.03
    box(tint,x-.49,x+.49,F,.386,-5.025,-4.219)
    front(white,x+.454,x-.457,.386,2.691,-4.238,murano)
    const panel=(a,y)=>[x+.398-a,y,-4.251-a*.55]
    face(j===1?0x147649:tint,panel(0,.386),panel(.284,.386),panel(.284,2.81),panel(0,2.656))
    // 判読できない縦方向の印刷幅と行のまとまり。
    for(let c=0;c<3;c++)for(let i=0;i<(c===2?15:19);i++){
      const a=.074+c*.042,h=2.27-i*.042
      const printPt=(x,y)=>{const p=panel(x,y);p[2]-=.002;return p}
      face(linen,printPt(a,h),printPt(a+.018,h),printPt(a+.018,h+.021),printPt(a,h+.021))
    }
    const y=j===2?1.072:.949+(.083*(j%2))
    box(0x25252a,u-.254,u+.254,.386,y,-4.965,-4.463)
    top(0x383539,u-.258,u+.258,y+.004,-4.968,-4.459)
    const z=-4.722
    cases.push([u,y,z])
    for(const a of [-1,1])for(const b of [-1,1]){
      const pt=[u+.248*a,y,z+.244*b]
      rod(0xbac3c1,pt,[pt[0],y+.58,pt[2]],.0032,.0032,3,glass)
      rod(0xbac3c1,[pt[0],y+.58,pt[2]],a*b>0?[u-.248*a,y+.58,pt[2]]:[pt[0],y+.58,z-.244*b],.003,.003,3,glass)
    }
    if(j===2||j===3){
      const blue=j===2?0x1435a4:0x144c80
      const profile=[[.046,.005],[.072,.016],[.082,.173],[.061,.217],[.041,.236],[.052,.301],[.082,.317],[.082,.329],[.068,.329],[.049,.3]]
      for(let i=0;i<profile.length-1;i++){
        const [r,h]=profile[i],[w,k]=profile[i+1]
        rod(blue,[u,y+h,z],[u,y+k+.0001,z],r,w,11,-13)
      }
      disc(0x0b1a47,u,z,y+.329,y+.33,.061,10)
    }else if(j===4){
      const plate=(r,a,h)=>[u+r*Math.sin(a),y+.189+r*Math.cos(a),z+h]
      for(let i=0;i<28;i++){
        const a=i*tau/28,b=(i+1)*tau/28
        face(0x9c2331,plate(0,0,.006),plate(.167,a,0),plate(.167,b,0))
        face(linen,plate(.131,a,-.002),plate(.132,b,-.002),plate(.157,b,-.009),plate(.157,a,-.009))
        if(!(i%2))face(linen,plate(.036,a,-.006),plate(.104,a-.131,-.004),plate(.131,a,-.006),plate(.104,a+.131,-.004))
      }
    }else{
      const point=(i,k,h=0)=>{
        const v=i/14,w=.031+.018*Math.cos(v*4.8)+.024*v
        return [u+.245*(v-.5)+k*w*.38,y+.008+h+.073*(1-v)**2,z+.116*(v-.5)-k*w]
      }
      const gold=0xc99438
      for(let i=0;i<14;i++){
        const top=j?.042:.037,bottom=j?.014:.003,c=j?gold:0x211d1b
        face(j?linen:c,point(i,-1,top),point(i,1,top),point(i+1,1,top),point(i+1,-1,top),-13)
        for(const a of [-1,1]){
          face(c,point(i,a,bottom),point(i+1,a,bottom),point(i+1,a,top),point(i,a,top),-13)
          if(j){
            const band=(n,t)=>{const p=point(n,a,bottom);p[1]=y+.006+t*(p[1]-y-.006);return p}
            for(let n=0;n<5;n++)face([0x43332a,0xe07a28,0x218d91,0xb32726,0x916a27][n],band(i,n/5),band(i+1,n/5),band(i+1,(n+1)/5),band(i,(n+1)/5))
          }
        }
      }
      for(const i of (j?[3,8,10,12]:[6,11])){
        const strap=a=>point(i,a,.042+.061*(1-a*a))
        for(let k=-4;k<4;k++)rod(j||i===11?gold:ink,strap(k*.25),strap((k+1)*.25),.007,.007,5,-13)
      }
    }
  }
  block(-7.5,-2.33,-5.03,-4.05)
  for(let i=0;i<2;i++){
    const z=-7.35-i*1.68
    box(cedar,-7,-6.82,.17,2.72,z-.78,z+.78,wood)
    box(linen,-6.82,-6.774,.88,2.18,z-.65,z+.65)
    const r=i?.338:.208
    side(white,-6.766,1.22,1.22+2*r*folios[i][3]/folios[i][2],z-r,z+r,folios[i])
    box(black,-6.14,-6.02,3.4,7.11,z-.06,z+.06)
    spot(-6.08,3.41,z)
  }
  block(-7,-6.76,-9.83,-6.5)
  batch('聖座・カラヴァッジョと地域展示・手稿')


  // 直階段は左右別々に上下の床へ接続。最上部は原版の曲面の袖壁を残す。
  for(const a of [-1,1]){
    const x=12.02*a,l=x-1.237,r=x+1.237
    for(let j=0;j<4;j++){
      const z=D-flight*j,b=F+14*rise*j
      for(let i=0;i<14;i++){
        const d=z-i*run,y=b+(i+1)*rise
        box(red,l,r,y-rise-.105,y,d-run,d)
        top(graphite,l,r,y+.002,d-run,d)
        box(metal,l,r,y-.024,y+.003,d-.039,d+.002)
      }
      const w=z-14*run,t=b+14*rise
      if(j<3){
        box(ink,l,r,t-.231,t,w-2.08,w)
        for(let i=0;i<2;i++){
          const d=w-.34-i*1.31
          top(0xe7ba7d,l+.075,r-.075,t+.004,d-.284,d)
          for(let k=0;k<23;k++)for(let f=0;f<3;f++){
            const u=l+.136+.097*k,h=d-.057-.08*f
            top(0xa87948,u-.018,u+.018,t+.006,h-.018,h+.018)
          }
        }
      }
      for(const u of [l,r]){
        const inner=u===l?.099:-.099
        const rail=(d,s,h,k)=>{
          face(0xa02b1d,[u,h-.15,d],[u,k-.15,s],[u,k+.207,s],[u,h+.207,d])
          for(let i=0;i<(d-s)*8;i++){
            const f=i/((d-s)*8),a=d+f*(s-d),y=h+f*(k-h)
            box(red,u-.018,u+.018,y+.11,y+1.09,a-.019,a+.019)
          }
          for(const y of [.724,1.044])rod(metal,[u+inner,h+y,d],[u+inner,k+y,s],.029)
          rod(red,[u,h+1.126,d],[u,k+1.126,s],.043)
        }
        rail(z,w,b,t)
        if(j<3)rail(w,w-2.08,t,t)
      }
    }
    box(ink,l,r,R-.21,R, -12.176,stairEnd)
    top(0xac7149,l,r,R+.007,-12.176,stairEnd,wood)
    // 楼下の桁。階段下と横の回廊の間を塞がない。
    box(cedar,x-1.34,x+1.34,8.46,8.68,-1.41,18.8,wood)
    const open=a<0?1.2:-12
    for(let j=0;j<12;j++){
      const d=-10.23+2.5*j,left=a<0&&d<1
      // 観覧64・68。左は柱が内側の展示の背に立ち、3階の床下まで通る。
      for(let u of [left?-9.6:a*10.72,a*13.32]){
        box(pine,u-.093,u+.093,F,left&&u> -10?8.53:d< -1.49?4.24:8.48,d-.101,d+.101,wood)
        block(u-.093,u+.093,d-.101,d+.101)
      }
      box(pine,a*8.9,left&&d< -1?-13.3:a*10.7,3.31,3.57,d-.088,d+.088,wood)
      spot(a*9.74-(left?.9:0),3.34,d)
    }
    top(cedar,a*8.92,a*10.78,3.616,open,19.2,wood)
    // 2階の欄干。階段からの眺めだけで、来場者用の乗り移りはない。
    box(ink,a*8.91,a*10.75,4.21,4.39,a<0?open:-11.86,14.05)
    box(metal,a*10.54,a*10.59,5.41,5.45,a<0?open:-11.86,14.05)
    for(let d=a<0?open:-11.85;d<14.02;d+=.205)side(black,a*10.566,4.38,5.44,d,d+.027)
    box(0x7e2319,a*8.92,a*9.03,4.39,6.95,a<0?open:-11.84,14.06)
  }
  // 観覧68。左階段の横を通る太い木の梁。ここから吹き抜けの向こうに2階の床が見える。
  box(0xc98d52,-9.72,-9.48,4.35,4.82,-11.7,1.2,wood)
  // 食堂5と平面L00。左右の昇降口の前室。左は平面と3階の扉だけが根拠なので、札を付けない。
  wall(ink,-7.4,7.6,-12.12,-11.89,8.56)
  wall(ink,7.32,7.6,-15.72,-11.88,8.56)
  // 外壁は奥へ向かって内側へ折れる。壁の端を外へ出さない。
  wall(black,7.32,13.17,-15.88,-15.63,8.56)
  front(black,13.17,13.25,F,8.56,-15.63)
  wall(ink,-7.4,-7.12,-15.72,-11.88,8.56)
  wall(black,-13.53,-7.12,-15.88,-15.63,8.56)
  wall(ink,7.6,13.51,-12.07,-11.92,3.81)
  // 観覧64〜66。階段下の通路の両側に、灰色の台と傾けた説明板が並ぶ。題名の赤い板は外側の列の先頭。
  const slate=0x827d7e,alu=0xb9babb,aisle=[[-9.72,-10.44,-1],[-12.96,-12.16,1]]
  box(0xa91c11,-12.52,-12.12,F,2.95,-9.66,-7.84)
  side(white,-12.115,F+.03,2.92,-7.86,-9.64,patent)
  block(-13.4,-12.12,-9.66,1.7);block(-10.44,-8.92,-9.46,.82)
  box(ink,-9.05,-8.92,F,2.82,-9.46,.82)
  // k は 0 が内側、1 が外側の列。板は上へ行くほど壁側へ傾く。
  const lean=(k,o,h)=>aisle[k][0]+aisle[k][2]*(.17-.075*(h-.6)+o)
  function board(k,z,w,tone,sheets){
    const flat=(c,p,q,b,t,o,tag)=>face(c,[lean(k,o,b),b,p],[lean(k,o,b),b,q],[lean(k,o,t),t,q],[lean(k,o,t),t,p],tag)
    flat(tone,z,w,.6,2.78,0)
    for(const d of [z,w])face(tone,[lean(k,0,.6),.6,d],[lean(k,-.05,.6),.6,d],[lean(k,-.05,2.78),2.78,d],[lean(k,0,2.78),2.78,d])
    for(let i=0;i<sheets;i++){
      const p=z+.06+i*(w-z)/sheets,q=p+Math.min(.62,(w-z)/sheets-.12),m=(p+q)/2
      // 写真の濃淡、図のある白い紙、三つの本文欄。文字は判読できても写さず、行のまとまりだけにする。
      flat([0x5f2d28,0x2f4a63,0x6b5a34,0x36505a][(i+Math.round(z*3)&3)],p,m-.006,2.3,2.62,.004)
      flat([0x7d8894,0x8a3a30,0x3a4650][(i+Math.round(z*5)&3)%3],m+.006,q,2.3,2.62,.004)
      flat(0xe9e8e3,p,q,1.84,2.29,.004)
      for(let l=0;l<3;l++)flat(0xa3a19c,p+.03,p+(q-p)*(.5+.08*l),2.2-.1*l,2.212-.1*l,.006)
      for(let c=0;c<3;c++){
        const a=p+c*(q-p)/3+.004,b=a+(q-p)/3-.012
        flat(0xe9e8e3,a,b,1.4,1.825,.004)
        for(let l=0;l<4;l++)flat(0xaaa8a3,a+.012,b-.014,1.75-.085*l,1.785-.085*l,.006)
      }
    }
  }
  const monitor=(k,d)=>{const u=lean(k,.05,1.6);box(black,Math.min(u,u-.05*aisle[k][2]),Math.max(u,u-.05*aisle[k][2]),1.43,1.79,d-.25,d+.25);side(0x27384a,u+.002*aisle[k][2],1.45,1.77,d-.235,d+.235,lit)}
  const beam=(k,d)=>rod(milk,[aisle[k][1]-aisle[k][2]*.06,.63,d],[aisle[k][1]-aisle[k][2]*.2,2.62,d+.05],.019,.019,4,lit)
  for(const [k,z,w] of [[0,-9.46,.82],[1,-7.84,1.7]]){
    const [b,f]=aisle[k]
    box(slate,Math.min(b,f),Math.max(b,f),F,.595,z,w);top(alu,Math.min(b,f)-.006,Math.max(b,f)+.006,.602,z,w,-13)
  }
  board(0,-9.4,-8.52,slate,1);board(0,-8.42,-7.5,slate,1);board(0,-7.28,-6.5,slate,1);board(0,-6.42,-5.66,slate,1)
  board(0,-5.58,-4.98,0xb3241a,0);monitor(0,-5.28)
  board(0,-4.62,-3.82,slate,1);board(0,-3.72,-2.9,slate,1);board(0,-2.5,-1.74,slate,1);board(0,-1.64,-.9,slate,1);board(0,-.78,-.12,0xb3241a,0);monitor(0,-.45)
  board(1,-7.7,-6.9,slate,1);board(1,-6.55,-5.72,slate,1);board(1,-5.36,-4.6,slate,1);board(1,-4.52,-3.94,0xb3241a,0);monitor(1,-4.23)
  board(1,-3.86,-3.1,slate,1);board(1,-3.02,-2.2,slate,1);board(1,-1.86,-1.06,slate,1);board(1,-.98,-.16,slate,1);board(1,.1,1.5,0xb3241a,0);monitor(1,.5)
  for(const [k,d] of [[0,-8.47],[0,-5.62],[0,-3.0],[0,-.85],[1,-5.45],[1,-2.12],[1,.02]])beam(k,d)
  // 実機の外形。商標と細かな機構は確かめられる寸法がないため付けない。
  const ring=(c,u,h,d,r,t,n=18)=>{const pt=i=>[u,h+r*Math.cos(i*tau/n),d+r*Math.sin(i*tau/n)];for(let i=0;i<n;i++)rod(c,pt(i),pt(i+1),t,t,5)}
  const girdle=(c,u,h,d,r,t,n=14)=>{const pt=i=>[u+r*Math.cos(i*tau/n),h,d+r*Math.sin(i*tau/n)];for(let i=0;i<n;i++)rod(c,pt(i),pt(i+1),t,t,4)}
  // 制動装置、タイヤと5つの瓶、足回り、青い二輪の運搬機。
  rod(0x8c8a86,[-10.16,.85,-8.96],[-10.2,.85,-8.96],.2,.2,20);rod(black,[-10.2,.85,-8.96],[-10.23,.85,-8.96],.1,.1,12)
  box(0xb51f1c,-10.27,-10.1,.92,1.08,-9.14,-8.8);box(metal,-10.3,-10.02,.603,.62,-9.1,-8.82)
  ring(black,-10.12,.985,-7.92,.31,.07);ring(ink,-10.13,.985,-7.92,.225,.022,16)
  for(let i=0;i<10;i++)rod(ink,[-10.14,.985,-7.92],[-10.13,.985+.22*Math.cos(i*tau/10),-7.92+.22*Math.sin(i*tau/10)],.014,.01,4)
  for(let i=0;i<5;i++){disc([0xa9a59b,0xb39768,0xcfcac0,0xa57a4a,0xc9bd9c][i],-10.36,-8.22+.12*i,.603,.67,.036,9);disc(black,-10.36,-8.22+.12*i,.67,.695,.042,9)}
  box(black,-10.3,-9.98,.61,.66,-7.1,-6.6);box(black,-10.2,-10.05,.66,1.08,-7.08,-6.98)
  rod(0x8e6a33,[-10.12,.72,-6.86],[-10.12,1.1,-6.94],.05,.05,8);rod(metal,[-10.05,.86,-6.66],[-10.25,.86,-6.66],.13,.13,14);rod(metal,[-10.12,1,-7],[-10.12,.88,-6.68],.018,.018,5)
  ball(0x2f8fc4,-10.12,.86,-6.04,.19,.23,.24,12,7)
  for(const d of [-6.28,-5.8])rod(black,[-10.12,.82,d],[-10.12,.82,d+.05],.2,.2,16)
  // 外側: 透明な骨と二つの黒い輪、円い栽培台、黄色い点検機、折り畳みの画面。
  for(const h of [.78,1.02])girdle(black,-12.5,h,-7.28,.13,.013)
  for(let i=0;i<4;i++){const a=i*tau/4+.4;rod(graphite,[-12.5+.13*Math.cos(a),.62,-7.28+.13*Math.sin(a)],[-12.5+.13*Math.cos(a),1.04,-7.28+.13*Math.sin(a)],.011,.011,4)}
  rod(0xd8dcdc,[-12.5,.68,-7.28],[-12.5,1.17,-7.28],.024,.034,7,glass)
  for(const [h,r] of [[.615,.3],[.93,.26],[1.0,.27]])girdle(metal,-12.54,h,-6.14,r,.011,18)
  for(let i=0;i<4;i++){const a=i*tau/4;rod(metal,[-12.54+.29*Math.cos(a),.615,-6.14+.29*Math.sin(a)],[-12.54+.265*Math.cos(a),1,-6.14+.265*Math.sin(a)],.012,.012,4)}
  arcs(0xd9d2c4,-12.54,-6.14,1.0,1.012,.13,.26,0,tau,16)
  for(let i=0;i<9;i++){
    const a=i*tau/9,u=-12.54+.2*Math.cos(a),d=-6.14+.2*Math.sin(a)
    disc(0x8a5b43,u,d,1.012,1.06,.017,6)
    for(let k=0;k<3;k++)leaves([u,1.06,d],a+k*2.1,.055,.4,.6,0x3c8a3d)
  }
  box(0xc4cf2a,-12.62,-12.34,.64,.84,-4.92,-4.42);box(black,-12.6,-12.36,.61,.82,-4.44,-4.33);box(black,-12.5,-12.46,.84,.89,-4.8,-4.54)
  for(const d of [-3.5,-3.12])face(0x26333f,[-12.5,.61,d],[-12.5,.61,d+.28],[-12.62,.79,d+.28],[-12.62,.79,d])
  // 階段下の頭上を通る銀の管。
  rod(metal,[-10.35,4.02,-9.2],[-10.35,4.02,-3.2],.13,.13,12,-9);rod(metal,[-10.35,4.02,-3.2],[-9.98,4.5,-2.9],.13,.13,12,-9)
  // 通路が階段の内側へ移った先。ここから奥の並びは資料がなく、従来の板を保つ。
  for(let j=5;j<11;j++){
    const d=-9.46+j*2.065
    const lightBox=j%4!==1
    box(lightBox?linen:red,-9.33,-8.922,.179,2.82,d,d+1.93)
    block(-9.33,-8.92,d,d+1.93)
    if(!lightBox)continue
    box(milk,-9.52,-9.33,.19,.63,d,d+1.93)
    for(const i of [0,1,2]){
      const v=d+.035+i*.63
      side(0xe8e5dd,-9.344,1.54,2.363,v,v+.594)
      side([0x526169,0x662322,0x77776c][(i+j)%3],-9.346,2.05,2.364,v,v+.594)
      side(0xaaa9a0,-9.347,1.95,1.955,v+.013,v+.573)
      for(let k=0;k<3;k++)side(0xafa99c,-9.347,1.88-.09*k,1.903-.09*k,v+.02,v+.46)
    }
    box(milk,-9.504,-9.472,.63,2.614,d+.047,d+.086,lit)
    side(white,-9.34,2.45,2.57,d+.06,d+1.85,lit)
    if(j%2){
      const u=-9.406
      for(let k=0;k<18;k++){
        const pt=(i,r)=>[u,1.061+r*Math.cos(i*tau/18),d+.955+r*Math.sin(i*tau/18)]
        rod(black,pt(k,.348),pt(k+1,.348),.068,.068,6)
        rod(metal,pt(k,.277),pt(k+1,.277),.024,.024,4)
        if(!(k%2))rod(stone,pt(k,.04),pt(k,.276),.023)
      }
    }else{
      for(let i=0;i<3;i++)disc([red,brass,black][i],-9.404,d+.33+.57*i,.63,.91+i*.18,.092,9)
    }
  }
  // 下りの案内、ショップの木棚、黒い枠、商品と立ち止まれる中央の通路。
  wall(black,10.65,12.247,15.93,16.18,3.01)
  front(white,12.136,11.005,.589,2.32,15.916,exit)
  for(let j=0;j<10;j++){
    const d=-9.73+j*2.43
    for(const x of [9.14,10.61]){
      if(x>10&&(j<5||j===9))continue
      const s=x<10?1:-1
      block(x-.151,x+.151,d,d+2.24)
      // 観覧82・84。側板ではなく、四隅の黒い山形鋼と上下の横桟で組んだ素通しの枠。
      for(const w of [d,d+2.21]){
        for(const u of [x-.16,x+.13])box(black,u,u+.03,F,2.6,w,w+.03)
        for(const h of [.19,2.36,2.57])box(black,x-.13,x+.13,h,h+.03,w,w+.03)
      }
      for(const u of [x-.16,x+.13])box(black,u,u+.03,2.57,2.6,d+.03,d+2.21)
      if(j===9){
        // 入口側の衣類の区画。シャツの図柄は作品なので描かず、色と吊った形だけにする。
        rod(metal,[x,1.98,d+.03],[x,1.98,d+2.21],.012,.012,6)
        for(let k=0;k<13;k++){
          const z=d+.16+k*.155,c=k<5?0xe9e2d4:k<9?0xd99aa6:0x39404e
          rod(milk,[x,1.98,z],[x,1.9,z],.004,.004,3)
          face(c,[x-.05,1.9,z],[x+.05,1.9,z],[x+.2,1.8,z+.012],[x-.2,1.8,z+.012])
          face(c,[x-.2,1.8,z+.012],[x+.2,1.8,z+.012],[x+.17,1.14,z+.03],[x-.17,1.14,z+.03])
          for(const o of [-1,1])face(c,[x+o*.2,1.8,z+.012],[x+o*.27,1.62,z+.02],[x+o*.2,1.58,z+.02],[x+o*.165,1.7,z+.012])
        }
        box(0x25262a,x-.17,x+.17,.24,.62,d+.06,d+2.16)
        for(let k=0;k<5;k++)box([0xd9a3ad,0xe6dfd2][k%2],x-.14,x+.14,.62,.72+.02*(k%3),d+.12+k*.41,d+.46+k*.41)
        continue
      }
      for(let i=0;i<4;i++){
        const y=.4+i*.47
        box(pine,x-.182,x+.182,y,y+.047,d,d+2.24,wood)
        for(let k=0;k<9;k++){
          const z=d+.088+k*.232,h=.187+.034*((j*7+k+i)%5)
          const c=[0xa64138,0xf6d394,0x6d9878,0x2d3c5e,linen,brass][(i+Math.floor(k/3)+j)%6]
          if(j%3&&i===2){
            disc(0x354c31,x,z,y+.05,y+.29,.059,6)
            disc(brass,x,z,y+.29,y+.382,.028,6)
            disc(c,x,z,y+.09,y+.209,.061,6)
          }else{
            box(c,x-.069,x+.069,y+.049,y+.05+h,z,z+.149)
            side(0xffecd6,x+.07*s,y+.098,y+.144,z+.022,z+.129)
          }
        }
      }
    }
  }
  // 物販出口の脇。レジ前の低い棚と背の高い棚を分け、緑を棚板の上と側面に限定。
  box(cedar,12.668,13.224,F,2.72,-9.845,-7.422,wood)
  side(cedar,12.664,F,2.709,-7.422,-9.845,wood)
  block(12.14,13.21,-9.91,-7.37)
  for(const u of [12.232,12.631])for(const d of [-9.761,-7.462]){
    box(ink,u-.018,u+.018,F,2.35,d-.017,d+.017)
  }
  for(const h of [.396,.857,1.275,1.718,2.307]){
    box(pine,12.214,12.641,h-.036,h,-9.778,-7.445,wood)
    if(h===2.307)continue
    for(let k=0;k<5;k++){
      const d=-9.469+k*.418
      if(h===1.718){
        ball(linen,12.398,1.913,d,.106,.187,.151)
        rod(brass,[12.291,1.902,d-.088],[12.29,1.842,d],.008)
        rod(brass,[12.291,1.902,d+.088],[12.29,1.842,d],.008)
      }else if(h===1.275){
        ball(0xe4dcc2,12.394,1.347,d,.126,.078,.117)
        side(linen,12.214,1.278,1.339,d+.064,d-.066)
      }
    }
  }
  for(const [d,drop] of [[-9.538,-1],[-8.64,0],[-7.694,-1]])pot(12.352,d,2.307,.101,.191,drop)
  pot(12.348,-9.61,.857,.094,.151,-1)
  box(cedar,11.128,11.715,F,1.052,-9.12,-7.404,wood)
  box(pine,11.092,11.759,1.05,1.11,-9.121,-7.366,wood)
  box(black,11.398,11.515,1.11,1.393,-8.245,-7.936)
  block(11.089,11.76,-9.681,-7.364)
  for(const u of [11.178,11.706])for(const d of [-9.689,-9.151]){
    box(black,u-.016,u+.016,F,1.181,d-.016,d+.016)
  }
  for(const h of [.28,.697,1.114]){
    box(pine,11.171,11.722,h-.039,h,-9.689,-9.15,wood)
    if(h===1.114){
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const x=11.19+.171*j,d=-9.655+i*.158
        box(0x2cafb1,x,x+.14,h,h+.064,d,d+.116)
        top(milk,x+.011,x+.128,h+.0645,d+.011,d+.104)
        disc(brass,x+.07,d+.057,h+.065,h+.082,.029,8)
      }
    }else{
      pot(11.263,-9.492,h,.076,.096,-1)
      pot(11.542,-9.298,h,.081,.117,0)
    }
  }
  // 観覧84のワイン陳列の端。中段の商品と同じ位置に置かない。
  for(const d of [2.411,4.841]){
    pot(10.539,d,2.327,.088,.146,-1)
    box(pine,10.433,10.81,2.278,2.327,d-.141,d+.163,wood)
  }
  // 通常出口、物販の出口、食堂の3扉。D1.205の建具は公開用と確認できないため元の状態で残す。
  for(const d of [18.015,-5.99,-13.185]){
    for(const a of [-1,1]){
      const w=d+.854*a
      box(graphite,13.35,13.595,F,2.611,w-.046,w+.046)
      if(d===-5.99&&a===1){
        box(0xd2bb9d,13.4,13.494,F,2.54,d,d+.825)
        side(white,13.396,1.515,1.862,d+.193,d+.635,storeDoor)
        box(stone,13.346,13.404,1.12,1.149,d+.066,d+.285)
        continue
      }
      if(d===-13.185){
        // 食堂4。ベージュの鋼板の扉は外へ開き、内側の面に食堂の札が付く。
        if(a===1)continue
        const leaf=v=>[13.6+.84*v*.866,-14.06-.84*v*.5]
        plate(0xcbb596,leaf(0),leaf(1),.022,F+.02,2.52)
        const face3=(v,h,o)=>{const p=leaf(v);return [p[0]+o*.5,h,p[1]+o*.866]}
        const flat=(c,l,r,b,t,o,tag)=>face(c,face3(l,b,o),face3(r,b,o),face3(r,t,o),face3(l,t,o),tag)
        flat(white,.31,.81,1.7,1.997,.026,liftSign)
        flat(metal,.86,.94,1.13,1.18,.027);flat(metal,.82,.95,1.065,1.09,.055)
        for(const h of [.42,1.98])rod(metal,[13.606,F+h,-14.03],[13.606,F+h+.17,-14.03],.014,.014,6)
        // 扉の先に立つ黒い札。下部と台は写っていない。
        box(black,14.47,14.89,.02,1.22,-14.86,-14.83)
        front(white,14.485,14.875,.42,1.146,-14.826,noEntry)
        continue
      }
      box(pine,12.54,13.43,F,2.54,w-.041,w+.041,wood)
      block(12.54,13.43,w-.041,w+.041,false,.145)
      box(metal,12.71,12.75,.89,1.44,w-.071,w+.071)
    }
    box(ink,13.32,13.587,2.544,2.635,d-.89,d+.89)
    top(stone,13.25,13.55,.168,d-.89,d+.89)
    face(stone,[13.55,.17,d-.905],[13.55,.17,d+.905],[13.98,.003,d+.905],[13.98,.003,d-.905])
  }
  // 食堂5・観覧79。奥行きのある銀の枠、濃茶の2枚扉、網入りの細窓。操作盤は1階が左、3階が右。
  function lobby(x,y,d,a,deep){
    for(const s of [-1,1]){
      box(0x2a2422,x+s*.007,x+s*.695,y,y+2.27,d,d+.03)
      box(metal,x+s*.695,x+s*.752,y,y+2.33,d-.02,d+deep)
      const v=x+s*.35
      box(stone,v-.088,v+.088,y+.62,y+1.82,d+.03,d+.036)
      front(graphite,v-.068,v+.068,y+.642,y+1.798,d+.037,glass)
      for(let i=1;i<9;i++)front(stone,v-.068,v+.068,y+.64+i*.129,y+.643+i*.129,d+.038)
      for(let i=1;i<4;i++)front(stone,v-.07+i*.035,v-.067+i*.035,y+.642,y+1.798,d+.038)
    }
    front(black,x-.012,x+.012,y,y+2.27,d+.002)
    box(metal,x-.752,x+.752,y+2.27,y+2.33,d-.02,d+deep)
    top(metal,x-.7,x+.7,y+.016,d+.03,d+deep+.03)
    const u=x+a*1.01,w=d+.012
    box(metal,u-.065,u+.065,y+.85,y+1.7,d-.05,w)
    front(black,u-.043,u+.043,y+1.46,y+1.63,w+.002)
    front(milk,u-.016,u+.016,y+1.51,y+1.575,w+.004,lit)
    for(const h of [.97,1.08,1.19,1.3])rod(stone,[u,y+h,w],[u,y+h,w+.012],.017,.017,8)
  }
  for(const x of [-9.55,9.75]){
    lobby(x,F,-15.62,-1,.17)
    lobby(x,R,-15.45,1,.05)
  }
  // 左壁の階案内は食堂5で読める外形と「3」「1」だけ。段違いの二枚。
  side(white,7.606,F+1.43,F+1.57,-14.74,-15.05,[645,415,186,85])
  side(white,7.606,F+1.572,F+1.712,-14.66,-14.97,[831,415,186,85])
  box(stone,8.66,8.82,F+1.95,F+2.17,-15.63,-15.57)
  batch('両階段・特許展示とミュージアムショップ・直通エレベーター')


  // レストランと庭園の間。両階段はテラスの外の通路でつながる。
  // 観覧72・79。青灰の平たい笠木と縦桟、6本おきの太い柱、足元の鋼板。
  const steel=0x77828b
  function fence(path){
    for(let j=1;j<path.length;j++){
      const p=path[j-1],q=path[j],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/.134))
      const x=(q[0]-p[0])/l,z=(q[1]-p[1])/l
      plate(steel,p,q,.036,R+1.04,R+1.066)
      plate(steel,p,q,.007,R+.016,R+.186)
      for(let i=j>1?1:0;i<=n;i++){
        const u=p[0]+(q[0]-p[0])*i/n,d=p[1]+(q[1]-p[1])*i/n,post=i%6===0||j===path.length-1&&i===n
        const t=post?.011:.005
        plate(steel,[u-x*t,d-z*t],[u+x*t,d+z*t],post?.047:.02,post?R:R+.186,R+1.04)
      }
      block(Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1]),true,.197)
    }
  }
  const deck=0xae775b
  for(const a of [-1,1]){
    // 観覧72。昇降口の前から続く木質デッキ、砂利色の舗装への横断帯。手すりは傾きの変わる所だけ。
    const edge=a*8.5
    top(deck,edge-1.656,edge+1.656,R+.013,-12.17,-10.21,-12)
    top(deck,a*6.83,a*13.2,R+.013,-15.46,-12.17,-12)
    top(0xccb48a,edge-1.656,edge+1.656,R+.009,-10.21,-1.573)
    top(0x977e82,edge-1.49,edge+1.49,R+.015,-9.97,-9.657)
    for(let i=0;i<44;i++)for(let j=0;j<4;j++){
      const u=edge-1.445+.067*i,d=-9.913+j*.067
      top(0x6d5962,u-.013,u+.013,R+.018,d-.013,d+.013)
    }
    for(const [u,o] of [[a*10.09,.063*a],[a*6.91,-.063*a]]){
      rod(metal,[u,R+.59,-11.58],[u,R+.59,-8.2],.021)
      for(let i=0;i<4;i++)rod(metal,[u,R+.59,-11.4+1.02*i],[u+o,R+.58,-11.4+1.02*i],.014)
    }
    fence([[a*10.16,-12.32],[a*10.16,-1.48]])
    box(0xffcf8a,a*10.197,a*10.212,R+1.04,R+1.064,-12.32,-1.48,lit)
  }
  // テラスと食堂の間は開いている。庭園側は生垣までを柵でつなぐ。
  fence([[6.84,-11.61],[6.84,-1.45],[4.16,-1.45]])
  fence([[-6.84,-11.61],[-6.84,-1.5],[-6.93,-.82],[-7.13,-.2]])
  // ガラスの向こうの席まで。主室とテラスをつなぐ中央の建具のみ開放。
  for(const a of [-1,1]){
    const k=a*6.79
    block(Math.min(k,a*1.21),Math.max(k,a*1.21),-15.928,-15.34,true)
    // 施工10。窓の内側のハの字と、中央の開口上だけにかかる短い斜材。
    for(const u of [1.43,3.943,6.48])box(pine,a*u-.115,a*u+.115,R,12.81,-15.92,-15.696,wood)
    for(const [u,x] of [[1.43,2.67],[3.943,2.67],[3.943,5.15],[6.48,5.15]]){
      const brace=(v,y,dx,d)=>[v*a+dx,y,d]
      for(const d of [-15.927,-15.684])face(pine,brace(u,R,-.125,d),brace(u,R,.125,d),brace(x,12.49,.125,d),brace(x,12.49,-.125,d),wood)
      for(const dx of [-.125,.125])face(cedar,brace(u,R,dx,-15.927),brace(u,R,dx,-15.684),brace(x,12.49,dx,-15.684),brace(x,12.49,dx,-15.927),wood)
    }
    rod(pine,[1.438*a,11.39,-15.806],[.49*a,12.414,-15.806],.12,.12,4,wood)
    box(black,k-.098,k+.098,R,13,-25.29,-15.34)
    block(k-.098,k+.098,-25.29,-15.34,true)
    // 観覧79右。杉の縦板は右の曲面壁まで。窓との境は木の柱。
    const end=a>0?12.98:11.63
    box(0xb58a5e,k,end*a,R,13.05,-15.62,-15.46,wood)
    block(Math.min(k,end*a),Math.max(k,end*a),-15.62,-15.46,true)
    for(let u=7.36;u<end;u+=.182)if(Math.abs(u-(a>0?9.75:9.55))>.76)front(0x6d4b31,a*u-.003,a*u+.003,R,13.05,-15.457,wood)
    box(cedar,a*6.9,a*7.15,R,13.05,-15.62,-15.38,wood)
    for(let j=0;j<3;j++){
      const d=-15.88-j*3.15
      box(pine,a*6.34,a*6.59,R,12.94,d-.134,d+.134,wood)
      rod(cedar,[a*6.47,R,d],[a*6.47,12.83,d-3.02],.156,.156,4,wood)
      rod(pine,[a*6.47,12.83,d],[a*6.47,R,d-3.02],.156,.156,4,wood)
    }
  }
  // 廃材の金属板を巻いた作品。施工時の写真と会期中の観覧74、75で屋上の二つの窪みを照合。
  function rose(u,d,r,h,colors){
    const center=[u,R+.026,d]
    for(let j=0;j<6;j++){
      const count=15+j*5,angle=2.39*j
      const section=(i,b)=>{
        const k=i%count,a=angle+tau*k/count
        const wrinkle=Math.sin(31.4*b+15.718*j+k*77.424)+.61*Math.cos(17.41*b-7.67*k)
        const v=r*(.093+j*.151+.087*b+.043*Math.sin(7.14*k+1.94*j)+.019*Math.sin(a*4)+.044*wrinkle)
        const y=R+.011+h*((j===5?0:.16)+b*(.831-.003*j+.044*Math.cos(a*5)+.054*wrinkle))
        const t=a+.099*b+.055*Math.sin(4*a+7*b)
        return [u+v*Math.cos(t),y,d+.937*v*Math.sin(t)]
      }
      const levels=j===5?5:2
      for(let i=0;i<count;i++){
        for(let k=0;k<levels;k++){
          const p=k/levels,q=(k+1)/levels
          const a=section(i,p),b=section(i+1,p),e=section(i+1,q),f=section(i,q)
          const salt=13.879*j+9.826*k+76.829*i
          const tint=t=>colors[Math.floor(83.7+47.1*Math.cos(salt+t))%4]
          face(tint(0),a,b,f,null,-7);face(tint(1.3),b,e,f,null,-7)
          if(k===levels-1){
            const roll=x=>[u+(x[0]-u)*.902,x[1]-.037,d+(x[2]-d)*.902]
            face(tint(5),e,f,roll(f),roll(e),-7)
          }
          if(j===5&&!k)face(colors[3],center,b,a)
        }
      }
    }
    block(u-.93*r,u+.93*r,d-r,d+r,true)
  }
  rose(-5.146,17.37,.924,.728,[0xf5cf53,0xc99a39,0xe4b838,0xae852d])
  rose(-6.793,17.59,.684,.552,[0x41457d,0x4965a4,0x7f533e,0x37334f])
  rose(6.606,17.331,.84,.714,[0xc7bd55,0xb0b73a,0xe0d95e,0x777b2d])
  box(graphite,-7.524,-7.284,R,R+.675,17.996,18.216)
  face(white,[-7.524,R+.675,18.216],[-7.284,R+.675,18.216],[-7.284,R+.829,17.996],[-7.524,R+.829,17.996],[584,1582,164,109])
  block(-7.524,-7.284,17.996,18.216,true)
  box(graphite,6.825,7.056,R,R+.723,18.029,18.4)
  face(white,[7.059,R+.645,18.394],[7.059,R+.645,18.039],[6.827,R+.838,18.039],[6.827,R+.838,18.394],[412,1582,164,109])
  block(6.78,7.061,18.002,18.415,true)
  for(const x of [-7.59,-5.92,-4.085]){
    disc(metal,x,18.644,R,R+.027,.131,10)
    disc(metal,x,18.644,R+.027,R+.778,.023,7)
    disc(black,x,18.644,R+.723,R+.783,.034,10)
  }
  front(0xb42632,-7.59,-4.085,R+.736,R+.778,18.644)
  block(-7.59,-4.085,18.632,18.665,true)
  // 観覧79・食卓A24。12枚の折れ戸と欄間。中央の2枚は右へ畳み、食堂へ通す。
  const frame=0x2a303c,leafAt=i=>-6.78+1.13*i
  const panes=[]
  function door(p,q,s){
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,z=(q[1]-p[1])/l,on=v=>[p[0]+x*v,p[1]+z*v]
    plate(frame,on(.008),on(.112),.034,R+.02,R+2.97)
    plate(frame,on(l-.112),on(l-.008),.034,R+.02,R+2.97)
    plate(frame,on(.112),on(l-.112),.034,R+.02,R+.2)
    plate(frame,on(.112),on(l-.112),.034,R+2.85,R+2.97)
    const g=s>0?.07:l-.07,o=[on(g)[0]+z*-.075,on(g)[1]+x*.075]
    plate(black,[o[0]-x*.012,o[1]-z*.012],[o[0]+x*.012,o[1]+z*.012],.01,R+.78,R+1.32)
    const e=s>0?l:0
    for(const h of [.42,1.5,1.62,2.6])rod(metal,[on(e)[0]-z*.04,R+h,on(e)[1]+x*.04],[on(e)[0]-z*.04,R+h+.1,on(e)[1]+x*.04],.012,.012,5)
    panes.push([on(.112),on(l-.112),R+.2,R+2.85])
  }
  for(let i=0;i<12;i++){
    if(i===5||i===6)continue
    door([leafAt(i),-15.4],[leafAt(i+1),-15.4],i%2?-1:1)
  }
  door([1.13,-15.44],[1.13,-14.32],1);door([1.055,-14.32],[1.055,-15.44],-1)
  block(1.02,1.165,-15.45,-14.32,true,.12)
  box(frame,-6.79,6.79,R+2.97,R+3.1,-15.48,-15.33)
  box(frame,-6.79,6.79,12.94,13.05,-15.48,-15.33)
  for(let i=0;i<=12;i++)box(frame,leafAt(i)-.032,leafAt(i)+.032,R+3.1,12.94,-15.46,-15.35)
  panes.push([[-6.78,-15.4],[6.78,-15.4],R+3.1,12.94])
  // 窓の外の溝ふた。幅15cmの鋼板に細い溝が並ぶ。
  top(0x9a9c9c,-10,10,R+.019,-14.63,-14.48)
  for(let i=0;i<5;i++)top(0x55585b,-10,10,R+.021,-14.612+i*.027,-14.602+i*.027)
  // 食卓A24・観覧79。右の窓際は白い一人掛けと長椅子、左は折り畳みの配膳机。
  function lounge(l,r){
    const c=0xe8dfce
    box(c,l+.1,r-.1,R+.2,R+.43,-15.2,-14.52);box(c,l+.1,r-.1,R+.43,R+.79,-15.22,-15.03)
    for(const u of [l,r-.1])box(c,u,u+.1,R+.2,R+.63,-15.22,-14.5)
    for(const u of [l-.006,r+.006])for(const d of [-15.19,-14.52])box(metal,u-.011,u+.011,R,R+.64,d-.011,d+.011)
  }
  for(let i=0;i<4;i++)lounge(1.5+.8*i,2.23+.8*i)
  lounge(4.76,6.5)
  block(1.5,6.5,-15.3,-14.5,true,.12)
  for(const l of [-3.96,-5.88]){
    box(0x44291f,l,l+1.8,R+.69,R+.722,-15.24,-14.79)
    box(black,l+.01,l+1.79,R+.655,R+.69,-15.22,-14.81)
    for(const u of [l+.16,l+1.64]){
      for(const d of [-15.19,-14.84])box(black,u-.012,u+.012,R,R+.66,d-.012,d+.012)
      box(black,u-.01,u+.01,R+.13,R+.15,-15.19,-14.84)
    }
    box(0xdfe2e1,l+.32,l+.86,R+.01,R+.3,-15.17,-14.86)
    box(0x23252a,l+.95,l+1.42,R+.01,R+.33,-15.15,-14.88)
    for(const [u,h] of [[.42,.05],[.69,.032],[1.34,.06]])disc(milk,l+u,-15.02,R+.722,R+.722+h,.118,10)
    box(linen,l+.88,l+1.16,R+.722,R+.752,-15.12,-14.9)
  }
  block(-5.88,-2.16,-15.3,-14.79,true,.12)
  // 観覧79右。昇降口の上から両側へ開く斜めの板、壁の灯具、白い角鉢の木、右の曲面壁の札。
  for(const [u,x] of [[9.88,7.1],[10.69,12.98]]){
    const q=(v,y,o)=>[v+o,y,-15.452]
    face(0xc79a6a,q(u,13.02,-.2),q(u,13.02,.2),q(x,R,.2),q(x,R,-.2),wood)
    for(const o of [-.2,.2])face(0x6d4b31,q(u,13.02,o-.008),q(u,13.02,o+.008),[x+o+.008,R,-15.45],[x+o-.008,R,-15.45],wood)
  }
  box(milk,8.45,8.71,R+3.35,R+3.64,-15.46,-15.3)
  function sapling(u,d,h){
    box(milk,u-.225,u+.225,R+.013,R+.44,d-.225,d+.225)
    top(0x33291f,u-.2,u+.2,R+.443,d-.2,d+.2)
    rod(0x6e5b47,[u,R+.44,d],[u+.05,R+h*.82,d+.03],.02,.01,5)
    for(let i=0;i<54;i++){
      const a=i*2.399,t=i/54,r=.09+.27*Math.sin(Math.PI*(.13+.8*t))*(.62+.38*Math.sin(i*7.1))
      const y=R+.72+(h-.72)*t
      leaves([u+.05*t+r*.55*Math.cos(a),y,d+r*.55*Math.sin(a)],a,.17+.06*Math.sin(i*3.3),.27,.35*Math.sin(i*1.7),[0x53663f,0x6b7a52,0x43563a,0x7c875f][i%4])
    }
    block(u-.225,u+.225,d-.225,d+.225,true,.12)
  }
  sapling(7.62,-14.9,2.05)
  sapling(-7.5,-14.9,1.8)
  // 外皮の胸壁は床から1.4mで終わる。観覧79と食卓A22では、その内側の板壁が軒の近くまで続く。
  box(0xc19a70,13.2,13.225,R,13.04,-15.38,-12.18,wood)
  for(let d=-15.2;d<-12.2;d+=.182)side(0x7a5a3d,13.197,R,13.04,d-.003,d+.003,wood)
  side(white,13.19,R+1.95,R+2.33,-14.55,-13.05,wayOut)
  // 観覧79左。左の昇降口の前に赤い帯の仕切り。帯の端の位置は写真の並び順による概算。
  for(const u of [-7.95,-7.05]){
    disc(ink,u,-13.75,R+.013,R+.05,.16,12);disc(ink,u,-13.75,R+.05,R+.95,.028,8)
    block(u-.03,u+.03,-13.78,-13.72,true,.1)
  }
  front(0xb3202a,-7.95,-7.05,R+.86,R+.91,-13.75)
  block(-7.95,-7.05,-13.77,-13.73,true,.1)
  // 食卓A22。柵の端に立つ両面の献立。茶の木枠、銀の柱と掛け金具。
  disc(black,6.93,-12.06,R+.013,R+.04,.2,14)
  disc(metal,6.93,-12.06,R+.04,R+1.8,.014,8)
  for(const a of [-1,1]){
    const u=6.93+a*.045
    box(0x4a271d,u,u+a*.028,R+.62,R+1.62,-12.39,-11.73,wood)
    side(white,u+a*.0295,R+.655,R+1.585,-12.06+a*.294,-12.06-a*.294,menu)
    rod(metal,[u+a*.034,R+1.635,-12.17],[u+a*.034,R+1.635,-11.95],.006,.006,5)
  }
  block(6.88,6.98,-12.39,-11.73,true,.12)
  disc(metal,6.62,-11.68,R+.013,R+.99,.031,9);disc(black,6.62,-11.68,R+.013,R+.045,.16,12);disc(black,6.62,-11.68,R+.92,R+1.01,.036,9)
  block(6.59,6.65,-11.71,-11.65,true,.1)
  // 木質の板は生垣の縁まで。横の筋ではなく、庭へ向かう長い目地で通す。
  top(deck,-6.85,6.85,9.224,-15.48,-1.47,-12)
  const hem=[[-6.83,-.1],[-5.25,-.5],[-4.19,-.36],[-3.5,-.1],[-2.1,-.4],[-.6,-.8],[.3,-1.47]]
  for(let j=1;j<hem.length;j++){
    const [u,d]=hem[j-1],[x,z]=hem[j]
    face(deck,[u,9.224,-1.47],[x,9.224,-1.47],[x,9.224,z],[u,9.224,d],-12)
  }
  top(0xb8ad9f,-6.86,6.86,R,-25.6,-15.46,-11)
  beamGrid(-6.37,6.68,-25.52,-15.54,12.8)
  // 食卓A25–27。木格子の梁下、銀色の曲管、白い吸音板と吊り灯具。
  for(const u of [-5.66,5.66]){
    rod(metal,[u,12.226,-24.45],[u,12.226,-15.985],.159,.159,14,-9)
    for(let j=0;j<7;j++){
      const d=-24.22+1.29*j
      rod(ink,[u,12.226,d],[u,12.226,d+.017],.162,.162,11,-9)
      rod(black,[u,12.375,d],[u,12.79,d],.009)
    }
  }
  rod(metal,[-5.68,12.193,-24.46],[5.68,12.193,-24.46],.142,.142,14,-9)
  for(const a of [-1,1])for(const d of [-17.131,-20.328,-23.583]){
    const x=a*3.341
    rod(metal,[a*5.66,12.2,d],[x,12.2,d],.091,.091,10,-9)
    box(0x656463,x-.61,x+.61,11.988,12.271,d-.223,d+.223)
    top(0xc5bbab,x-.578,x+.578,11.983,d-.202,d+.202)
    for(let j=0;j<5;j++)top(black,x-.501,x+.501,11.976,d-.119+j*.048,d-.101+j*.048)
  }
  for(let j=0;j<3;j++){
    const d=-23.93+j*2.95
    for(let i=-5;i<=5;i++){
      const x=i*.963
      if(i%3){
        box(0xe2dcca,x-.312,x+.312,11.932,11.982,d,d+2.04)
        for(const z of [d+.36,d+1.68])rod(ink,[x,11.982,z],[x,12.62,z],.006,.006,3)
      }else{
        box(0x19191c,x-.091,x+.091,11.943,12.048,d,d+2)
        top(0xffedcb,x-.064,x+.064,11.931,d+.044,d+1.956,lit)
        for(const z of [d+.21,d+1.8])rod(black,[x,12.048,z],[x,12.661,z],.009)
      }
    }
  }
  for(const x of [-5.52,-1.893,1.893,5.52])for(const d of [-16.71,-19.66,-22.61])spot(x,12.344,d)
  box(0xe1dbd2,-6.91,6.91,R,13,-25.79,-25.4)
  block(-7,7,-25.89,-25.4,true)
  // 厨房カウンター側の黒い垂れ壁。見通せるステンレスの作業台と返却窓。
  box(0x292327,-5.86,-1.79,11.157,12.33,-25.362,-24.873)
  front(white,-4.47,-3.18,11.218,11.55,-24.865,eataly)
  box(0xded2bf,-5.86,-1.79,R,10.26,-25.36,-24.879)
  for(const u of [-5.868,-1.848])box(pine,u-.12,u+.12,R,12.472,-25.423,-24.829,wood)
  for(const d of [-25.061,-24.92])box(metal,-5.704,-1.94,10.26,10.3,d-.194,d+.154,-9)
  for(const u of [-5.09,-3.26,-2.67]){
    box(metal,u-.164,u+.164,10.31,10.737,-25.256,-25.087,-9)
    box(black,u-.139,u+.139,10.461,10.681,-25.087,-25.076)
    box(milk,u-.022,u+.022,10.338,10.392,-25.087,-25.073,lit)
  }
  // バーの棚、吊ったグラスとボトル。奥の植物の垂れる長さは文字部分で短くする。
  for(const x of [-1.08,.403,1.886,3.369,4.852])box(ink,x-.018,x+.018,R,11.849,-25.315,-25.041)
  for(const h of [10.17,10.83,11.223,11.596]){
    box(0x393331,-1.097,4.873,h,h+.031,-25.39,-25.037)
    box(black,-1.097,4.873,h+.022,h+.052,-25.05,-25.036)
  }
  box(0x37281f,-1.094,4.85,11.626,11.831,-25.358,-25.035)
  front(white,1.089,2.723,11.575,11.923,-25.022,eataly)
  for(let j=0;j<41;j++){
    const x=-1+j*.144
    const tint=[0x324c2c,0x69814b,0x3f5f36,0x425635,0x3f2623,0x627539,0x7e8248]
    for(let i=0;i<8;i++){
      const a=i*2.399+.321*j,r=.131+.075*Math.sin(i*33+j*54)
      const drop=i%2===0&&j%4&&Math.abs(x-1.86)>.95
      leaves([x,11.825,-25.167],a,r,.207,drop?-.83:.72,tint[(j*13+i*43)%7])
      if(drop)leaves([x+.082*Math.cos(a),11.736,-25.048],.941+a*.35,r*.82,.24,-1,tint[(i+j)%7])
    }
  }
  function bottle(x,z,y,k){
    const c=k%4?0x1f271c:0x443127
    disc(c,x,z,y,y+.196,.043,6)
    rod(c,[x,y+.196,z],[x,y+.235,z],.043,.016,6)
    disc(k%3?0x902d29:0x141412,x,z,y+.235,y+.322,.017,5)
    disc(k%5?0xefe4ca:0xc09a73,x,z,y+.041,y+.144,.044,6)
  }
  function goblet(x,d,h,dir){
    disc(0xb7adaa,x,d,h,h+.007,.037,6,glass)
    rod(0xb7afb0,[x,h,d],[x,h+.096*dir,d],.005,.005,4,glass)
    rod(0xb9b2aa,[x,h+.074*dir,d],[x,h+.121*dir,d],.011,.043,6,glass)
    rod(metal,[x,h+.121*dir,d],[x,h+.176*dir,d],.043,.032,6,glass)
  }
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
    const x=-.94+j*1.483+i*.112
    bottle(x,-25.17,11.268,i+j)
    goblet(x,-25.088,10.826,-1)
    goblet(x,-25.174,10.883,1)
  }
  box(0x4a3c34,-4.88,4.88,R,10.23,-24.42,-23.56)
  box(milk,-4.99,4.99,10.23,10.3,-24.46,-23.49)
  box(0xffe5b4,-4.842,4.842,10.179,10.218,-23.553,-23.533,lit)
  for(let j=0;j<4;j++){
    const x=-3.722+j*2.064
    box(graphite,x-.224,x+.086,10.301,10.503,-24.103,-23.836)
    for(let i=0;i<4;i++)bottle(x+.193+i*.133,-23.946,10.301,i+j)
    for(let i=0;i<6;i++)disc(linen,x-.446,-23.87,10.3+i*.018,10.314+i*.018,.129,9)
  }
  block(-5,5,-24.46,-23.49,true)
  block(-5.99,5.01,-25.4,-24.46,true)
  function table(u,d){
    const r=.513
    disc(ink,u,d,R,R+.043,.294,10)
    disc(stone,u,d,R,R+.755,.047,8)
    box(0xb08b62,u-.484,u+.484,R+.741,R+.797,d-.469,d+.469,wood)
    for(let j=0;j<4;j++){
      const a=j*tau/4,x=u+(r+.235)*Math.sin(a),z=d+(r+.235)*Math.cos(a)
      const pt=(s,t,h)=>[x+t*Math.sin(a)+s*Math.cos(a),R+h,z+t*Math.cos(a)-s*Math.sin(a)]
      const colour=j%2?0xe6dfd2:0x302620
      disc(0xd9c7a9,x,z,R+.405,R+.459,.233,10)
      arcs(colour,x,z,R+.785,R+.817,.236,.258,a-1.28,a+1.28,9)
      for(const k of [-1,1]){
        rod(colour,pt(.192*k,.172,0),pt(.167*k,.168,.799),.013)
        rod(colour,pt(.192*k,-.172,0),pt(.166*k,-.162,.44),.013)
      }
      arcs(j%2?0xded2b9:0xb99168,x,z,R+.524,R+.789,.237,.251,a-.864,a+.864,7,-.4)
      for(const k of [-1,1])rod(colour,pt(.185*k,.162,.438),pt(.185*k,.162,.801),.019)
      if(j<2){const [gx,gy,gz]=pt(.164,-.572,.797);goblet(gx,gz,gy,1)}
      const c=0xede8db
      face(c,pt(-.103,-.48,.802),pt(.103,-.48,.802),pt(.103,-.285,.802),pt(-.103,-.285,.802))
      for(const k of [-1,1])rod(metal,pt(k*.074,-.451,.809),pt(k*.074,-.301,.809),.006,.008,4,glass)
    }
    block(u-r-.47,u+r+.47,d-r-.47,d+r+.47,true,.1)
  }
  for(const u of [-4.51,-1.72,1.72,4.51])for(const d of [-17.43,-20.75])table(u,d)
  // 食堂6・8、食卓A23・B7。屋外の卓は傘と別に置く。丸い石の天板と黒い角卓、そり脚の椅子。
  // 並びは5月と7月で変わるため、同じ写真に写る組の間隔から概算。
  function patio(u,d,round,turn,seats){
    const r=round?.5:.35,cs=Math.cos(turn),sn=Math.sin(turn),on=(x,z)=>[u+x*cs-z*sn,d+x*sn+z*cs]
    if(round){
      disc(0x2b2725,u,d,R+.014,R+.036,.26,14);disc(0xdcd8d0,u,d,R+.728,R+.752,r,22)
    }else{
      plate(0x2b2725,on(-.21,0),on(.21,0),.21,R+.014,R+.032);plate(0x3d3633,on(-r,0),on(r,0),r,R+.73,R+.752)
    }
    plate(0x2b2725,on(-.036,0),on(.036,0),.036,R+.03,R+.73)
    block(u-r,u+r,d-r,d+r,true,.12)
    for(const j of seats){
      const a=turn+j*tau/4,x=u+(r+.27)*Math.sin(a),z=d+(r+.27)*Math.cos(a),c=0x49372c
      const pt=(s,t,h)=>[x+t*Math.sin(a)+s*Math.cos(a),R+h,z+t*Math.cos(a)-s*Math.sin(a)]
      disc(0xd8ccb5,x,z,R+.42,R+.462,.225,9)
      arcs(c,x,z,R+.755,R+.777,.252,.276,a-1.75,a+1.75,9)
      for(let i=-4;i<=4;i++){
        const v=i*.29
        rod(c,pt(.226*Math.sin(v),.226*Math.cos(v),.43),pt(.262*Math.sin(v),.262*Math.cos(v),.76),.008,.008,3)
      }
      for(const k of [-1,1]){
        rod(c,pt(.262*k,-.05,.76),pt(.245*k,-.235,.026),.0095,.0095,4)
        rod(c,pt(.245*k,-.235,.026),pt(.235*k,.25,.026),.0095,.0095,4)
        rod(c,pt(.235*k,.25,.026),pt(.2*k,.17,.76),.0095,.0095,4)
      }
      const v=[on(0,0),pt(0,-r+.02,0)]
      const m=[(v[0][0]+3*v[1][0])/4,(v[0][1]+3*v[1][2])/4]
      disc(milk,m[0],m[1],R+.753,R+.764,.085,10)
      block(x-.26,x+.26,z-.26,z+.26,true,.08)
    }
  }
  patio(-5.4,-8.3,true,.35,[0,1,2,3]);patio(-5,-5.4,true,.1,[0,1,3])
  patio(-2.5,-8.9,false,.08,[0,2]);patio(1.45,-9.4,false,-.1,[1,3]);patio(1.25,-6.3,false,.12,[0,1,2])
  patio(-2.6,-6.1,false,-.07,[1,3]);patio(-1.05,-3.75,false,.1,[1,3]);patio(3.6,-4,false,-.12,[0,1,3])
  patio(4.4,-9.3,false,.06,[1,3]);patio(-4.3,-3.3,false,.05,[1,2,3])
  // 観覧72・食堂8。生成りの角傘。木の軸と8本の骨、垂れ、橙の頭、丸い石の重し、斜面のロゴ。
  function parasol(u,d,turn){
    const cs=Math.cos(turn),sn=Math.sin(turn),pt=(x,h,z)=>[u+x*cs-z*sn,R+h,d+x*sn+z*cs]
    disc(0xd3cec4,u,d,R+.014,R+.095,.27,16);disc(stone,u,d,R+.095,R+.42,.031,8)
    disc(0xa9703f,u,d,R+.095,R+2.8,.024,8);disc(0xc75b2c,u,d,R+2.8,R+2.9,.034,8)
    // 斜面は四隅と辺の中点。中点では布がわずかに下がる。
    const rim=[[-1.5,-1.5],[0,-1.5],[1.5,-1.5],[1.5,0],[1.5,1.5],[0,1.5],[-1.5,1.5],[-1.5,0]]
    for(let j=0;j<8;j++){
      const p=rim[j],q=rim[(j+1)%8],h=j%2?2.24:2.2,k=j%2?2.2:2.24,c=j%4<2?0xf4ead8:0xeee2cd
      face(c,pt(p[0],h,p[1]),pt(q[0],k,q[1]),pt(q[0]*.13,2.74,q[1]*.13),pt(p[0]*.13,2.74,p[1]*.13))
      face(c,pt(p[0]*.17,2.735,p[1]*.17),pt(q[0]*.17,2.735,q[1]*.17),pt(0,2.82,0))
      face(0xe9dcc6,pt(p[0],h,p[1]),pt(q[0],k,q[1]),pt(q[0],k-.19,q[1]),pt(p[0],h-.19,p[1]))
      rod(0xa9703f,pt(p[0]*.03,2.7,p[1]*.03),pt(p[0]*.985,h-.022,p[1]*.985),.013,.013,4)
      rod(0xa9703f,pt(p[0]*.03,2.24,p[1]*.03),pt(p[0]*.5,2.445,p[1]*.5),.011,.011,4)
    }
    // 斜面は辺から頂へ 1.305m で 0.5m 上がる。布の面へ沿わせる。
    for(const a of [-1,1]){
      const at4=(x,v)=>pt(x*a,2.254+v*.383,(1.5-v)*a)
      face(white,at4(-.44,.1),at4(.44,.1),at4(.44,.39),at4(-.44,.39),[793,284,117,40])
    }
    block(u-.2,u+.2,d-.2,d+.2,true,.12)
  }
  for(const [u,d,turn] of [[-1.5,-7.45,.06],[2.75,-7.7,-.05],[-3.1,-4.5,.04],[.3,-4.9,-.08],[4.9,-5.6,.07]])parasol(u,d,turn)
  batch('屋上庭園の園路・EATALYの店内と屋外席')
  // 屋台の陳列ケースと同じガラス材を共用。空の映り込みと室内の透過を分ける。
  const pane=meshes.find(m=>m.name==='イタリア館右手・カフェの引戸と軽食の陳列ケース')
  if(pane){
    for(const [p,q,b,t] of panes)face(white,[p[0],b,p[1]],[q[0],b,q[1]],[q[0],t,q[1]],[p[0],t,p[1]],[0,4*1696,1024,1696])
    for(const a of [-1,1]){
      if(a<0)side(white,11.99*a,.49,2.54,26,30.28,[0,2*1696,1024,1696])
    }
    for(const [u,y,z] of cases){
      const view=[0,2*1696,1024,1696]
      for(const a of [-1,1]){
        front(white,u-.248,u+.248,y,y+.58,z+a*.244,view)
        side(white,u+a*.248,y,y+.58,z-.244,z+.244,view)
      }
      top(white,u-.248,u+.248,y+.58,z-.244,z+.244,view)
    }
    // 玄関両端と劇場の窓前。側面の出入口・既存の館名字面は前に残す。
    for(const a of [-1,1]){
      const cloth=[0,6*1696,1024,1696]
      for(let j=0;j<5;j++){
        const d=24.33+2.616*j
        side(white,a*13.568,F,8.746,d,d+2.616,cloth)
      }
      for(let j=0;j<2;j++)front(white,a*(9.762+1.865*j),a*(11.627+1.865*j),F,8.746,37.571,cloth)
    }
    batch('食堂とホールのガラス',pane.material)
  }
  return nav
}
