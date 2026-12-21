// S09  会期の観覧動線。座標軸は italy-foyer / italian-kiosks と共通。
// u は正面から見た右、d は正面に向かう奥行きの逆。床は 1F +0.17、3F +9.21。
import * as T from './lib/three.module.min.js'
import {texture,releaseTexture} from './data.js'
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
      if(d< -12.14&&u<8.78)return false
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
      if(d<7.46&&d>1.8&&s>10.55)return false
      if(Math.abs(h-F)>.31)return false
    }
    for(const b of blocks[+roof])if(u>b[0]&&u<b[1]&&d>b[2]&&d<b[3])return false
    return roof?R:F
  }
  // 直通の専用エレベーター。扉前で既存の乗降ボタンを使い、一般用の2階停止を設けない。
  function choice(dir){
    const y=(dir===1?R:F)+1.67
    return {dir,label:dir===1?'エレベーターで3階のレストランへ':'エレベーターで1階の出口へ',
      italia:{mode:'walk',italiaReceipt:dir===1,code:'S09',zone:'セービングゾーン',name:dir===1?'イタリア館　EATALY':'イタリア館　レストラン入口',
        p:at(9.75,y,-14.05),t:at(9.75,y,-15.57),fov:65}}
  }
  const up=choice(1),down=choice(-1)
  function lift({x,y,z}){
    const [u,d]=local(x,z)
    if(u>8.85&&u<10.62&&d< -13.16&&d> -15.3)return y>9?down:up
  }
  return {block,level,lift,barrier}
}

// 実画面の2次元の印刷・作品だけを集約。立体と映像の代用にはしない。
const art=[2,2,638,950],exit=[650,0,264,404],menu=[810,1020,210,332],liftSign=[645,510,370,201]
const holy=[645,722,370,129],design=[645,862,370,125],floorGuide=[645,415,373,85]
const notes=[1,1409,405,281],author=[408,1410,392,162]
const patent=[810,1360,210,327]
const storeDoor=[918,6,104,88]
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
  paper(patent,'#a61813')
  g.save();g.translate(810,1360)
  const dark='#361d1c',light='#e89974'
  for(const [k,y] of [['L’ITALIA',27],['DEI',53],['BREVETTI',79]]){
    lettering(k==='DEI'?23:42,y,k,14,dark)
    paper([7,y+10,71,.75],dark)
  }
  for(let i=0;i<3;i++)paper([40,45+i*5,23+i*2,1.55],dark)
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
export async function prepareItalia(meshes,signal,upload){
  const names=['italia-deposizione','italia-codice-62','italia-codice-63']
  let map
  try{
    const pictures=await Promise.all(names.map(name=>texture(name,false,signal)))
    map=graphics(...pictures.map(t=>t.image))
  }finally{
    names.forEach(name=>releaseTexture(name))
  }
  meshes.find(m=>m.userData.label==='3-40-1').material.addEventListener('dispose',()=>{
    map.dispose();map.image.width=map.image.height=1
  })
  if(upload)await upload(map,signal)
  return (list,light)=>visit(list,light,map)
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
  if(U.x<-.5&&U.x> -1.5){
    vec3 timber=texture2D(wood,vec2(itU+itD,P.y)*vec2(.166,.42)).rgb;
    base*=.57+.72*timber;
  }
  if(P.y<9.17&&itD<32.51&&abs(itU)<13.6){
    float room=smoothstep(-.1,1.7,9.85-abs(itU))*(1.-smoothstep(24.,25.6,itD));
    float lamp=.5+.5*cos(2.61799*itD)*cos(2.61799*itU);
    float downLight=.68+.18*lamp+.15*itNoise;
    vec3 bounce=base*itWarm*downLight*vec3(1.12,1.,.87);
    if(itD>19.)bounce*=vec3(1.1,.915,.76);
    if(itD<.2&&itU>2.1&&itU<9.3)bounce*=.61;
    result=mix(result*.28+bounce,bounce,room*.81);
    if(U.x< -2.5&&U.x> -3.5){
      float grid=min(abs(fract(itU*.8)-.5),abs(fract(itD*.8)-.5));
      result*=.97+.13*itNoise-.35*(1.-smoothstep(.002,.011+fwidth(grid),grid));
      if(itD<19.&&itD> -3.&&abs(itU)<8.7){
        float s=length(itPlan-vec2(0.,3.35));
        float dots=length(fract(itPlan*4.)-.5);
        result+=vec3(.24,.29,.31)*(1.-smoothstep(.053,.135+fwidth(dots),dots))*(1.-smoothstep(.1,.55,fwidth(dots)));
        result+=vec3(.048,.065,.081)*exp(-.13*s);
      }
    }
  }else if(P.y>9.17&&itD< -1.3){
    result+=base*vec3(.41,.291,.159)*(.36+power);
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
    // 竣工写真の青い天球投影が見える一時点。投影の動画や再生周期を作らない。
    vec2 uv=vec2(itU+itD*.43,P.y);
    float cloud=texture2D(grain,uv*.063).r;
    float mist=exp(-1.2*abs(P.y-3.85-.85*sin(uv.x*.61)-.45*cloud));
    result=vec3(.009,.017,.031)+vec3(.018,.07,.15)*cloud+vec3(.113,.21,.31)*mist*cloud;
    result+=vec3(.65,.78,.89)*smoothstep(.85,.96,texture2D(grain,uv*.71).g);
  }
  if(U.x< -4.5&&U.x> -5.5){
    vec3 ray=reflect(-view,n);
    float edge=.08+.44*pow(1.-sat(abs(dot(view,n))),3.);
    if(P.y<1.1&&itD<6.){
      // 暗い室内の台座には天井の木組と照明だけが映る。
      vec2 roof=itPlan+ray.xz*(8.3-P.y)/max(.1,ray.y);
      vec2 frame=abs(fract(roof/vec2(2.4,1.2))-.5);
      vec3 reflected=vec3(.21,.14,.085)*(.55+.58*smoothstep(.011,.1,min(frame.x,frame.y)));
      result=mix(result,reflected,edge*.62);
    }else result+=vec3(.31,.31,.29)*edge;
  }
  if(U.x< -6.5){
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
    float skySide=.47+.44*smoothstep(.7,7.1,P.y);
    result=mix(vec3(.72,.683,.583)*skySide,vec3(.056,.047,.039),power);
    result*=.95-.23*max(line.x,line.y)*(1.-smoothstep(.15,.51,fwidth(yarn.x)));
  }
`


const black=0x17171a,ink=0x22232a,stone=0x767371,brass=0xc99a5a,metal=0xa7a5a1,red=0xa1271b
const cedar=0xb67847,pine=0xd8a76f,linen=0xeddac7,milk=0xfff6e2,graphite=0x34353b,white=0xffffff
const tau=2*Math.PI
const wood=-1,lit=-2,tiles=-3,screen=-4,glass=-5

function visit(meshes,light,map){
  const src=meshes.find(m=>m.userData.label==='3-40-1')
  const nav=route(src.userData.italiaGarden),{block,barrier}=nav
  openShell(src)
  const material=light.material(10,map,[1,1,1],true)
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
  // 半円客席。終映後の開扉状態。客席列の奥は行き止まり、両袖に人の通れるカーテンの切れ目。
  // 既存の床は前庭側の D24.226 から。幕の陰の両袖と劇場の平場を同じ床高でつなぐ。
  top(pine,-12.94,12.94,.178,19.23,24.23,wood)
  face(0xbfa78a,[-9.75,.17,37.56],[9.75,.17,37.56],[9.75,.003,38.4],[-9.75,.003,38.4])
  for(let n=0;n<4;n++){
    const r=3.25+n*1.13,b=F+.308*n,t=b+.42
    arcs(pine,0,24.226,F,b+.035,r-.05,r+1.07,-1.56,1.56,34,wood)
    const count=15+n*5
    for(let i=0;i<count;i++){
      const a=(i/count-.5)*3.11,da=3.11/count-.005
      arcs(0xd4c3af,0,24.226,b+.045,t,r+.11,r+.73,a,a+da,2)
      arcs(linen,0,24.226,t-.04,t+.46,r+.64,r+.82,a+.002,a+da-.002,2)
    }
  }
  arcs(pine,0,24.226,1.3,4.91,7.92,7.96,-1.57,1.57,40,wood)
  arcs(cedar,0,24.226,1.36,2.85,6.9,7.99,-.23,.23,7,wood)
  box(black,-.31,.31,4.19,4.54,24.8,25.34)
  rod(0xb7e0fc,[0,4.34,24.81],[0,4.34,24.76],.086,.086,10,lit)
  for(let j=0;j<142;j++){
    const u=-8.125+j*.115
    box(pine,u,u+.062,4.84,4.95,19.22,24.2+Math.sqrt(Math.max(0,64-u*u)),wood)
  }
  top(black,-8.36,8.36,4.97,19.2,32.1)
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
    for(let i=-3;i<=3;i+=2){
      const u=i*2.09
      rod(black,[u,7.71,d],[u,8.44,d],.023)
      spot(u,7.64,d)
    }
  }
  for(const a of [-1,1]){
    const x=8.83*a
    wall(black,x-.08,x+.08,-10.52,19.3,8.53)
    side(0xffffff,x-a*.09,1.91,6.96,.85,17.83,screen)
    for(let i=0;i<7;i++){
      const u=x-a*(1.96-.151*i),h=.48+i*.326,z=4+.37*i,w=15.83-.37*i
      box(ink,Math.min(u,x),Math.max(u,x),h-.32,h,z,w)
      side(0xeddfc6,u-a*.006,h-.042,h,z,w,lit)
      for(const d of [z,w]){
        disc(ink,u,d,h-.31,h,.44,15)
        disc(milk,u,d,h-.03,h,.448,15,lit)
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
  disc(marble,0,3.35,.943,1.042,.66,23)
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
    ball(linen,...pt(-.012,1.478,0),.062,.084,.062+delta,7,5)
    ball(milk,...pt(.025,1.517,.004),.055,.066,.047-delta,7,4)
    rod(milk,pt(-.057,1.52,.015),pt(.043,1.558,.055),.029,.022,6)
    for(const [u,h,z,l,y,r] of [[.02,1.544,.016,.028,1.69,.041],[-.027,1.533,-.04,-.04,1.62,-.05],[.019,1.545,.029,-.045,1.58,.082],[.023,1.534,0,.084,1.57,.008]]){
      const end=pt(l,y,r),start=pt(u,h,z)
      rod(milk,start,end,.026,.021,6)
      rod(ink,end,pt(l+(l-u)*.021,y+(y-h)*.021,r+(r-z)*.021),.014,.014,6)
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
  // 観覧20のミラノ・コルティナの二本。足元を照らす段状の台と芯。
  for(let j=0;j<3;j++){
    const y=F+j*.135,r=.86-j*.174
    disc(ink,5.41,14.22,y,y+.126,r,22)
    disc(milk,5.41,14.22,y+.116,y+.141,r+.004,22,lit)
  }
  block(4.58,6.23,13.37,15.07)
  for(const a of [-1,1]){
    const x=5.41+a*.121
    rod(metal,[x,.579,14.22],[x,.89,14.22],.014,.014,6)
    for(let j=0;j<9;j++){
      const z=j/9,y=.88+.87*z,r=t=>.019+.059*Math.abs((t-.38)*1.57)**2
      rod(a>0?0x98553c:0x25444a,[x,y,14.22],[x,y+.097,14.22],r(z),r(z+1/9),8,glass)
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
  for(let j=0;j<3;j++){
    const h=F+j*.242,r=.729-j*.063
    disc(ink,4.645,8.65,h,h+.236,r,25)
    disc(milk,4.645,8.65,h+.228,h+.248,r+.01,25,lit)
  }
  block(3.91,5.38,7.92,9.39)
  const bronze=0x67391d
  box(0x633c1e,4.271,5.029,.965,.991,8.364,8.94)
  box(black,4.542,4.729,.899,.915,9.011,9.213)
  box(0x58301a,4.24,5.058,.906,.966,8.35,8.95)
  for(let a of [-1,1]){
    const x=4.64+a*.268
    box(0x633917,x-.096,x+.1,.991,1.072,8.54,8.76)
    carving([[x,1.044,8.63,.068,.06],[x-a*.047,1.19,8.679,.099,.122],
      [4.69+a*.245,1.275,8.692,.074,.096],[4.69+a*.13,1.41,8.651,.116,.108],
      [4.616,1.517,8.645,.097,.136]],bronze,8)
    face(0x8e5535,[x,1.11,8.576],[x-.204,1.181,8.596],[x-.083,1.265,8.516],[x+.073,1.325,8.695])
    face(bronze,[x,1.254,8.718],[x-.137,1.251,8.813],[x-.038,1.422,8.728],[4.632,1.534,8.66])
  }
  carving([[4.614,1.425,8.672,.098,.147],[4.652,1.592,8.641,.112,.114],[4.704,1.757,8.672,.132,.152],
    [4.769,1.835,8.654,.091,.162],[4.813,1.966,8.642,.093,.088],[4.826,2.026,8.661,.045,.047]],bronze,8)
  face(0x673b1f,[4.616,1.762,8.552],[4.581,1.858,8.56],[4.854,1.945,8.576],[4.978,1.822,8.67])
  // 脚から後ろへ流れる板状の張り出し、肩と顎の前縁。
  carving([[4.166,1.132,8.67,.014,.012],[4.246,1.148,8.658,.085,.061],[4.324,1.21,8.652,.094,.063],
    [4.387,1.249,8.632,.092,.107],[4.425,1.317,8.651,.055,.066]],bronze,7)
  carving([[4.368,1.327,8.64,.022,.021],[4.461,1.38,8.631,.076,.065],
   [4.568,1.396,8.664,.118,.109],[4.612,1.466,8.661,.071,.09]],0x734324,9)
  carving([[4.742,1.744,8.636,.107,.126],[4.83,1.862,8.633,.102,.079],
   [4.885,1.928,8.62,.081,.065],[4.991,1.968,8.63,.013,.018]],bronze,9)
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
    face(ink,p,q,[q[0],7,-2.231],[p[0],7,-2.231])
    const edge=(i,r,d)=>{const v=pt(i,r);v[2]=d;return v}
    face(ink,p,q,edge(j+1,1.48,-2.5),edge(j,1.48,-2.5))
    face(0xe1d9c8,edge(j,1.48,-2.19),edge(j+1,1.48,-2.19),edge(j+1,1.528,-2.19),edge(j,1.528,-2.19),lit)
  }
  top(black,-9,9,7.13,-13,2)
  batch('ピアッツァ・ファルネーゼのアトラスと吊り展示')
  wall(ink,-9,9,-11.89,-11.73)
  wall(ink,2,2.15,-11.78,-7.66)
  wall(ink,2,2.15,-4.8,-2.21)
  wall(ink,2,8.79,-2.21,-2.12)
  wall(ink,2,8.81,-10.17,-9.93)
  wall(ink,8.71,8.93,-10.19,-2.2)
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
  box(black,7.67,8.71,.17,.376,-8.33,-3.41)
  box(0x65202a,7.69,8.7,.376,.419,-8.29,-7.09)
  box(graphite,7.921,8.092,.374,.399,-6.8,-4.937)
  for(let j=0;j<3;j++){
    const d=-6.57+j*.695
    rod(black,[8.034,.393,d],[8.09,.541,d],.048,.044,8)
    rod(0xc3defa,[8.09,.54,d],[8.095,.552,d],.036,.036,8,lit)
  }
  for(let j=0;j<3;j++)spot(7.26,4.6,-6.58+j*.72)
  block(7.66,8.71,-8.37,-3.37)
  // 地域展示を抜けて左奥の手稿。紙葉と額装の幅を分離。読めない本文を新しい文にしない。
  for(let j=0;j<5;j++){
    const x=-7.5+j*1.04
    box(0x231f21,x,x+.97,.17,3.23,-4.61,-4.06)
    front([0x327256,0x9a6a32,0x32467c,0xc53424,0x355449][j],x+.07,x+.9,.81,2.96,-4.623)
    box(metal,x+.07,x+.9,1,1.08,-5.04,-4.54)
    rod(j%2?brass:milk,[x+.47,1.08,-4.86],[x+.47,1.51,-4.86],.092,.136,10)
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
    for(let j=0;j<12;j++){
      const d=-10.23+2.5*j
      for(let u of [a*10.72,a*13.32]){
        box(pine,u-.093,u+.093,F,d< -1.49?4.24:8.48,d-.101,d+.101,wood)
        block(u-.093,u+.093,d-.101,d+.101)
      }
      box(pine,a*8.9,a*10.7,3.31,3.57,d-.088,d+.088,wood)
      spot(a*9.74,3.34,d)
    }
    top(cedar,a*8.92,a*10.78,3.616,-12,19.2,wood)
    // 2階の欄干。階段からの眺めだけで、来場者用の乗り移りはない。
    box(ink,a*8.91,a*10.75,4.21,4.39,-11.86,14.05)
    box(metal,a*10.54,a*10.59,5.41,5.45,-11.86,14.05)
    for(let d=-11.85;d<14.02;d+=.205)side(black,a*10.566,4.38,5.44,d,d+.027)
    box(0x7e2319,a*8.92,a*9.03,4.39,6.95,-11.84,14.06)
  }
  wall(ink,-13.46,8.85,-12.12,-11.89,8.56)
  wall(ink,8.75,9.03,-15.72,-11.88,8.56)
  wall(black,9.04,13.55,-15.88,-15.63,8.56)
  wall(ink,9,13.51,-12.07,-11.92,3.81)
  // 特許展示側。タイヤとホイールはスポーク、ハブとリムを別にする。
  box(0xa91c11,-10.69,-10.52,F,2.91,-4.13,-2.42)
  side(white,-10.516,F+.04,2.88,-2.44,-4.11,patent)
  block(-10.69,-10.52,-4.13,-2.42)
  for(let j=0;j<11;j++){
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
      for(const w of [d,d+2.21])box(black,x-.16,x+.16,.17,2.38,w,w+.038)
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
      box(pine,12.54,13.43,F,2.54,w-.041,w+.041,wood)
      block(12.54,13.43,w-.041,w+.041,false,.145)
      box(metal,12.71,12.75,.89,1.44,w-.071,w+.071)
    }
    box(ink,13.32,13.587,2.544,2.635,d-.89,d+.89)
    top(stone,13.25,13.55,.168,d-.89,d+.89)
    face(stone,[13.55,.17,d-.905],[13.55,.17,d+.905],[13.98,.003,d+.905],[13.98,.003,d-.905])
  }
  box(black,13.497,13.591,1.347,1.889,-14.91,-14.082)
  side(white,13.595,1.353,1.88,-14.087,-14.904,liftSign)
  // 食堂へは外の独立扉から。各階で扉の前へ移動した時だけ乗降できる。
  for(const y of [F,R]){
    const d=y===F?-15.57:-15.407
    for(const a of [-1,1]){
      box(stone,9.75+a*.009,9.75+a*.693,y,y+2.29,d,d+.044)
      box(metal,9.75+a*.691,9.75+a*.759,y,y+2.36,d,d+.062)
    }
    box(metal,8.99,10.51,y+2.29,y+2.384,d,d+.064)
    for(const x of [9.43,10.07]){
      box(black,x-.107,x+.107,y+.39,y+1.886,d+.046,d+.055)
      front(graphite,x-.095,x+.095,y+.413,y+1.865,d+.056,glass)
    }
    if(y===F){
      side(white,9.033,y+1.448,y+1.577,d+.893,d+.554,[645,415,186,85])
      side(white,9.033,y+1.579,y+1.708,d+.793,d+.454,[831,415,186,85])
    }
    box(ink,8.746,9.03,y,y+2.59,d,d+.096)
    box(metal,8.814,8.934,y+.717,y+1.54,d+.097,d+.129)
    front(black,8.832,8.916,y+1.279,y+1.453,d+.131)
    front(milk,8.854,8.888,y+1.341,y+1.395,d+.133,lit)
    for(let h of [.866,1.074,1.17])rod(stone,[8.883,y+h,d+.127],[8.883,y+h,d+.145],.017)
  }
  batch('両階段・特許展示とミュージアムショップ・直通エレベーター')


  // レストランと庭園の間。両階段はテラスの外の通路でつながる。
  function fence(u,d,x,z){
    const a=[u,R+1.063,d],b=[x,R+1.063,z]
    rod(stone,a,b,.033)
    rod(stone,[u,R+.091,d],[x,R+.091,z],.025)
    const n=Math.ceil(Math.hypot(x-u,z-d)/.134)
    for(let j=0;j<=n;j++){
      const t=j/n,p=u+t*(x-u),q=d+t*(z-d)
      box(metal,p-.012,p+.012,R,R+1.06,q-.012,q+.012)
    }
    block(Math.min(u,x),Math.max(u,x),Math.min(d,z),Math.max(d,z),true,.197)
  }
  for(const a of [-1,1]){
    // 観覧72。木デッキから砂利色の舗装への横断帯。両側に下段の丸い手すり。
    const edge=a*8.5
    for(let i=0;i<17;i++){
      const u=edge-1.66+.195*i
      top(i%2?0x815845:0x845c49,u,u+.192,R+.013,-12.17,-10.21,wood)
    }
    top(0xccb48a,edge-1.656,edge+1.656,R+.009,-10.21,-1.573)
    top(0x977e82,edge-1.49,edge+1.49,R+.015,-9.97,-9.657)
    for(let i=0;i<44;i++)for(let j=0;j<4;j++){
      const u=edge-1.445+.067*i,d=-9.913+j*.067
      top(0x6d5962,u-.013,u+.013,R+.018,d-.013,d+.013)
    }
    for(const u of [a*10.09,a*6.91]){
      rod(metal,[u,R+.59,-11.58],[u,R+.59,-1.51],.021)
      for(let i=0;i<9;i++)rod(metal,[u,R+.59,-11.46+1.21*i],[u+(Math.abs(u)>8?.063:-.063)*a,R+.58,-11.46+1.21*i],.014)
    }
    fence(a*10.16,-12.32,a*10.16,-1.48)
    fence(a*6.84,-11.61,a*6.84,-1.45)
    fence(a*6.84,-1.45,0,-1.45)
    fence(a*6.84,-11.61,1.46*a,-11.61)
  }
  // ガラスの向こうの席まで。主室とテラスをつなぐ中央の建具のみ開放。
  for(const a of [-1,1]){
    const k=a*6.79
    block(Math.min(k,a*1.21),Math.max(k,a*1.21),-15.57,-15.34,true)
    for(let i=0;i<4;i++){
      const u=a*(1.22+i*1.85)
      box(black,u-.055,u+.055,R,13,-15.56,-15.34)
    }
    box(black,k-.098,k+.098,R,13,-25.29,-15.34)
    block(k-.098,k+.098,-25.29,-15.34,true)
    box(cedar,k,11.63*a,R,13.05,-15.62,-15.46,wood)
    block(Math.min(k,11.63*a),Math.max(k,11.63*a),-15.62,-15.46,true)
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
  // 植栽が見える手前のテラス。専用エレベーターを降りて横に進む。
  for(const x of [-1.28]){
    disc(black,x,-11.66,R,R+.04,.197,12)
    disc(black,x,-11.66,R,R+1.37,.026,6)
    box(cedar,x-.36,x+.36,R+.568,R+1.708,-11.68,-11.62,wood)
    front(white,x+.344,x-.344,R+.59,R+1.675,-11.685,menu)
    block(x-.33,x+.33,-11.68,-11.62,true)
  }
  for(let i=0;i<57;i++){
    const x=-6.83+i*.24
    top(i%3?0xb48766:0xa67553,x,x+.236,9.224,-15.48,-1.462,wood)
  }
  top(0x98938d,-6.86,6.86,R,-25.6,-15.46,tiles)
  beamGrid(-6.37,6.68,-25.52,-15.54,12.8)
  for(let j=0;j<7;j++){
    const u=-6.25+j*2.08
    for(const d of [-17,-21,-24])spot(u,12.29,d)
  }
  box(cedar,-6.91,6.91,R,13,-25.79,-25.4,wood)
  block(-7,7,-25.89,-25.4,true)
  for(let i=0;i<4;i++){
    const h=R+.98+i*.426
    box(cedar,-4.1,4.1,h,h+.053,-25.45,-24.98,wood)
    for(let j=0;j<32;j++){
      const x=-3.89+.248*j
      disc(j%3?0x25301e:0x5a3927,x,-25.152,h+.05,h+.28,.058,5)
      disc(linen,x,-25.152,h+.088,h+.193,.061,5)
      disc(0x303023,x,-25.152,h+.28,h+.386,.024,5)
    }
  }
  box(cedar,-4.88,4.88,R,10.23,-24.42,-23.56,wood)
  box(milk,-4.99,4.99,10.23,10.3,-24.46,-23.49)
  block(-5,5,-24.46,-23.49,true)
  function table(u,d,awning){
    const r=awning?.611:.513
    disc(ink,u,d,R,R+.043,.294,10)
    disc(stone,u,d,R,R+.755,.047,8)
    disc(linen,u,d,R+.734,R+.797,r,16)
    for(let j=0;j<4;j++){
      const a=j*tau/4,x=u+(r+.235)*Math.sin(a),z=d+(r+.235)*Math.cos(a)
      const pt=(s,t,h)=>[x+t*Math.sin(a)+s*Math.cos(a),R+h,z+t*Math.cos(a)-s*Math.sin(a)]
      disc(0xd9c7a9,x,z,R+.405,R+.459,.233,10)
      arcs(0x372d29,x,z,R+.785,R+.827,.236,.258,a-1.24,a+1.24,6)
      for(const k of [-1,1]){
        rod(ink,pt(.163*k,.17,0),pt(.163*k,.17,.8),.017)
        rod(ink,pt(.163*k,-.17,0),pt(.163*k,-.17,.44),.017)
      }
      for(let i=0;i<5;i++){
        const v=i*.4-.8
        rod(ink,pt(.24*Math.sin(v),.24*Math.cos(v),.44),pt(.24*Math.sin(v),.24*Math.cos(v),.796),.013,.013,4)
      }
    }
    block(u-r-.47,u+r+.47,d-r-.47,d+r+.47,true,.1)
    if(!awning)return
    disc(cedar,u,d,R+.8,R+2.827,.036,8)
    const tip=[u,R+2.77,d],edge=(a,h)=>[u+1.884*Math.cos(a),R+h,d+1.884*Math.sin(a)]
    for(let j=0;j<8;j++){
      const a=j*tau/8,b=a+tau/8
      face(j%2?milk:linen,tip,edge(a,2.32),edge(b,2.32))
      face(linen,edge(a,2.32),edge(b,2.32),edge(b,2.205),edge(a,2.205))
      rod(cedar,[u,R+2.696,d],edge(a,2.309),.022)
    }
  }
  for(const u of [-4.51,-1.72,1.72,4.51])for(const d of [-17.43,-20.75])table(u,d,false)
  for(const u of [-4.36,0,4.36])for(const d of [-4.08,-8.52])table(u,d,true)
  batch('屋上庭園の園路・EATALYの店内と屋外席')
  // 屋台の陳列ケースと同じガラス材を共用。空の映り込みと室内の透過を分ける。
  const pane=meshes.find(m=>m.name==='イタリア館右手・カフェの引戸と軽食の陳列ケース')
  if(pane){
    for(const a of [-1,1]){
      for(let i=0;i<3;i++){
        const l=1.22+1.85*i
        front(white,a*l,a*(l+1.85),R,12.97,-15.449,[0,4*1696,1024,1696])
      }
      if(a<0)side(white,11.99*a,.49,2.54,26,30.28,[0,2*1696,1024,1696])
    }
    batch('食堂とホールのガラス',pane.material)
  }
  return nav
}
