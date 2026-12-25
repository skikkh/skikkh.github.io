// P16 ミャクミャクハウスの壁面印刷。会期中の来場者写真で読めた文字・枠・地色だけを描き直す。
// キャラクターの図像、写真、まんがは描かない。該当する枠は無地か、実写の範囲ごとの中央値の色だけにする。
// 座標は各面の左下を原点にしたメートル。左右は館内から見た向き。
const SANS='"Hiragino Sans","Noto Sans JP","Noto Sans",sans-serif'
const ROUND='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP",sans-serif'
const LATIN='Montserrat,"Avenir Next","Helvetica Neue",Arial,sans-serif'
const NAVY='#123f96',RED='#c1161f',BLUE='#0b43ad',INK='#23232a',GRAY='#a3a3a0'
// [x,y,w,h,実幅,実高] 基準の画素数。PCは0.75倍、携帯は0.5倍で描く。
export const regions={
 data:[0,0,1560,1440,2.6,2.4],
 story:[1568,0,2430,1296,4.5,2.4],
 red:[0,1448,2652,816,7.8,2.4],
 blue:[2660,1448,1125,1200,2.25,2.4],
 welcome:[0,2272,1096,1056,2.49,2.4],
 board:[1104,2272,1096,1056,2.49,2.4],
 yellow:[2208,2656,835,792,2.53,2.4],
 photo:[3050,2656,1005,840,2.87,2.4],
 page:[0,3336,296,472,.846,1.35],
 poster:[304,3336,331,468,.6,.85],
 baton:[643,3336,232,328,.21,.297],
 inside:[883,3336,320,160,.4,.2],
 outside:[1211,3336,320,160,.4,.2],
 wifi:[1539,3336,200,200,.2,.2],
 badge:[1747,3336,240,240,.4,.4]
}
export const extent=[4096,3816]
export function placeUV(name,x,y){
 const [a,b,w,h,W,H]=regions[name]
 return [(a+.5+(w-1)*x/W)/extent[0],1-(b+.5+(h-1)*(1-y/H))/extent[1]]
}
export function drawPrint(canvas,scale){
 canvas.width=Math.round(extent[0]*scale);canvas.height=Math.round(extent[1]*scale)
 const c=canvas.getContext('2d')
 c.fillStyle='#ececea';c.fillRect(0,0,canvas.width,canvas.height)
 let ox=0,oy=0,sx=1,sy=1,top=1
 const X=x=>ox+x*sx,Y=y=>oy+(top-y)*sy
 function on(name,back,draw){
  const [x,y,w,h,W,H]=regions[name]
  ox=x*scale;oy=y*scale;sx=w*scale/W;sy=h*scale/H;top=H
  c.save();c.beginPath();c.rect(ox,oy,w*scale,h*scale);c.clip()
  c.fillStyle=back;c.fillRect(ox,oy,w*scale,h*scale)
  draw();c.restore()
 }
 function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(X(x),Y(y+h),w*sx,h*sy)}
 function poly(points,k){
  c.fillStyle=k;c.beginPath()
  points.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)))
  c.closePath();c.fill()
 }
 // 先頭は始点、以後は3次曲線の制御点2つと終点。長さ2の組は直線。
 function curve(k,start,...parts){
  c.fillStyle=k;c.beginPath();c.moveTo(X(start[0]),Y(start[1]))
  for(const p of parts)p.length===2?c.lineTo(X(p[0]),Y(p[1])):c.bezierCurveTo(X(p[0]),Y(p[1]),X(p[2]),Y(p[3]),X(p[4]),Y(p[5]))
  c.closePath();c.fill()
 }
 function disc(x,y,r,k){c.fillStyle=k;c.beginPath();c.arc(X(x),Y(y),r*sx,0,Math.PI*2);c.fill()}
 // em は文字の大きさ、w は実写で測った行の長さ。揃えは c 中央、l 左。
 function text(s,x,y,em,{w,k=INK,f=SANS,b=600,a='c',r=0,o,ow=0}={}){
  c.save()
  c.font=b+' '+(em*sy).toFixed(2)+'px '+f
  c.textBaseline='middle';c.textAlign='left'
  const n=c.measureText(s).width||1,q=w?w*sx/n:1
  c.translate(X(x),Y(y));if(r)c.rotate(r*Math.PI/180);c.scale(q,1)
  const at=a==='c'?-n/2:a==='r'?-n:0
  if(o){c.lineJoin='round';c.lineWidth=ow*sy/Math.min(1,q);c.strokeStyle=o;c.strokeText(s,at,0)}
  c.fillStyle=k;c.fillText(s,at,0);c.restore()
 }
 // 上から下への濃淡。写真の中身は描かず、範囲ごとの中央値の色だけを置く。
 function tone(x,y,w,h,list){
  const g=c.createLinearGradient(0,Y(y+h),0,Y(y))
  list.forEach((k,i)=>g.addColorStop((i+.5)/list.length,'#'+k))
  c.fillStyle=g;c.fillRect(X(x),Y(y+h),w*sx,h*sy)
 }
 const seeded=n=>{let s=n;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}

 // 出生や特技を並べた壁。400px/mの正面写真から中心と行長を写した。中央の切り抜きは空ける。
 on('data','#ebebe9',()=>{
  const at=(x,y)=>[x/415,(1018-y)/424],S=1/415
  const O='#ee900d',B='#1280d8',R='#c2122b',G='#5dab14'
  const groups=[
   [411,131,39,O,['特徴','その１','Special Feature','1'],[['何でも見られる６つの目を持つ',411,188,168],['Has six eyes that see everything',411,204,122]]],
   [705,133,39,B,['興味の','あること','Interested In'],[['「いのち」の輝きを感じることすべて',703,190,195],['Everything it feels from the radiance of life',703,206,160]]],
   [552,236,38,R,['名前','Name'],[['ミャクミャク',552,292,68],['MYAKU-MYAKU',552,307,60]]],
   [186,321,39,O,['特徴','その２','Special Feature','2'],[['感情によってかたちを変える',187,377,157],['Changes shape depending on its feeling',188,392,154]]],
   [359,307,39,R,['棲息場所','Habitat'],[['水の都・大阪のどこか',360,363,118],['Somewhere in the City of Water,',360,377,124],['Osaka',360,388,24]]],
   [742,314,37,R,['出生地','Birthplace'],[['関西のどこかにある小さな湧水地',741,369,172],['A small spring somewhere in Kansai',741,384,130]]],
   [914,330,37,B,['元気の源','Gets Energy','From'],[['太陽の光をあびること。',913,383,120],['雨の日も大好きで、',913,399,92],['雨を体に取り込むことができる',911,415,157],['Sunlight. Also likes rainy days',910,428,102],['and can absorb rain into its body',910,439,112]]],
   [262,489,38,R,['性別','Sex'],[['なし',263,542,22],['None',263,557,20]]],
   [818,493,37,R,['身長','Height'],[['自由自在',816,546,45],['Whatever it likes',815,560,60]]],
   [142,605,38,O,['特徴','その３','Special Feature','3'],[['色を変えてメッセージを発信。',144,657,160],['人間の言葉も修得',145,673,92],['Changes color to communicate.',143,688,118],['It is learning to talk.',145,698,74]]],
   [949,606,36,B,['好きなこと','Favorite Thing','to Do'],[['あらゆる生き物や',947,657,88],['物事とふれあうこと',946,672,98],['Interacting with all kinds of living',945,686,115],['beings and things',945,697,59]]],
   [305,681,37,R,['性格','Personality'],[['好奇心旺盛。人懐っこく、',305,732,134],['おっちょこちょいでよくポカをする',305,747,184],['Full of curiosity. Friendly but goofy,',305,761,130],['often making silly mistakes.',305,771,100]]],
   [802,684,36,R,['体重','Weight'],[['不明',801,733,23],['Unknown',800,748,33]]],
   [327,854,37,G,['特技','その１','Special Ability','1'],[['踊ること',327,902,45],['Dancing',328,918,29]]],
   [551,932,36,G,['特技','その２','Special Ability','2'],[['雨上がりに虹を見つけること',550,980,143],['Finding rainbows after the rain',550,994,107]]],
   [805,839,35,B,['大切に','しているもの','Cares About'],[['自然界の水とすべての「いのち」。',803,885,163],['あらゆる「いのち」がともだち',801,900,150],['Water in nature and all life in water',802,914,120],['Life is its friend',803,924,52]]]
  ]
  const latin=s=>/^[\x20-\x7e’]+$/.test(s)
  for(const [x,y,r,k,inner,lines] of groups){
   disc(...at(x,y),r*S,k)
   const heights=inner.map(s=>latin(s)?11:16),sum=heights.reduce((p,q)=>p+q,0)
   let h=y-sum/2
   inner.forEach((s,i)=>{
    const l=latin(s),[u,v]=at(x,h+heights[i]/2)
    text(s,u,v,(l?9.2:13)/424,{k:'#fff',f:l?LATIN:SANS,b:l?600:500,w:l&&s.length>12?r*1.56*S:!l&&s.length>5?r*1.66*S:undefined})
    h+=heights[i]
   })
   for(const [s,u,v,w] of lines){
    const l=latin(s)
    text(s,...at(u,v),(l?8.4:13.2)/424,{w:w*S,f:l?LATIN:SANS,b:l?600:500,k:'#29292e'})
   }
  }
  text('ミャクミャク',...at(553,810),40/424,{w:195*S,k:NAVY,f:ROUND,b:900,o:NAVY,ow:.008})
  text('MYAKU-MYAKU',...at(552,848),14/424,{w:122*S,k:NAVY,f:ROUND,b:900,o:NAVY,ow:.0035})
  text('D A T A',...at(552,875),15/424,{w:66*S,k:NAVY,f:LATIN,b:600})
  text('Download audio',...at(683,729),7/424,{w:40*S,f:LATIN})
  rect(...at(647,752),70*S,17/424,'#b9202b')
  text('イヤホンをつけて、お聞きください。',...at(682,740),5.5/424,{w:60*S,k:'#fff'})
  text('Please listen with earphones.',...at(676,747),5/424,{w:48*S,k:'#fff',f:LATIN})
  text('©Expo 2025',...at(44,1003),7.5/424,{w:42*S,f:LATIN})
 })

 // 物語の壁。11組の見開きは枠・見出し・行の配置まで。本文は判読できる解像度の資料がなく行だけを置く。
 on('story','#e8e8e6',()=>{
  const x=p=>.88+p/540,y=p=>2.4-p/540
  curve(RED,[0,2.4],[.87,2.4],[.62,2.2,.35,1.98,0,2.02])
  curve(GRAY,[0,2.03],[.12,1.95,.17,1.62,0,1.4])
  curve(BLUE,[0,0],[1.02,0],[.85,.09,.66,.16,.4,.31],[.27,.38,.13,.42,0,.43])
  curve(BLUE,[x(1762),2.4],[x(1748),y(120),x(1790),y(290),4.5,y(530)],[4.5,2.4])
  curve('#a9aaa7',[x(1195),0],[x(1300),y(1155),x(1490),y(1140),x(1690),y(1178)],[x(1690),0])
  curve(RED,[x(1505),0],[x(1700),y(1190),x(1800),y(1075),4.5,y(1003)],[4.5,0])
  text('ミャクミャク',x(352),y(112),.155,{w:.915,k:NAVY,f:ROUND,b:900,o:NAVY,ow:.012})
  text('STORY',x(875),y(114),.215,{w:.89,k:NAVY,f:LATIN,b:700})
  text('MYAKU-MYAKU',x(344),y(188),.053,{w:.578,k:NAVY,f:ROUND,b:900,o:NAVY,ow:.0055})
  text('OSAKA, KANSAI, JAPAN',x(1650),y(89),.015,{w:.16,k:'#4b4b52',f:LATIN})
  text('EXPO',x(1650),y(107),.046,{w:.158,k:'#c4253a',f:LATIN,b:600})
  text('2025',x(1650),y(132),.046,{w:.158,k:'#2c3557',f:LATIN,b:600})
  text('©Expo 2025',x(1893),y(1245),.018,{w:.11,k:'#fff',f:LATIN})
  const books=[
   ['58c37b335','#fff',.5,.55,['起源は水の中。'],[5,7]],['acc25925a','#fff',.5,.87,['誕生は関西・大阪。'],[9,8]],
   ['bbcabbaab','#24356d',.5,.17,['人間たちがつけた名は、','ミャクミャク。'],[13,13]],['cbbcbb775','#a83a35',.5,.4,['すべての','「いのち」が','ともだち。'],[13,13]],
   ['6ad8ad79b','#fff',.26,.12,['６つの目で','なんでも','お見通し。'],[11,13]],['69c8ac8bb','#24356d',.27,.56,['こころの動きは','かたちに','あらわれる。'],[13,14]],
   ['dd8877985','#b0372f',.5,.09,['色の変化でメッセージを発信。'],[10,13]],['9aa998634','#24356d',.29,.1,['人間と','言葉でも','つながりたい。'],[11,10]],
   ['886dc5cb6','#24356d',.45,.42,['にぎわいで、','からだが','自然に踊りだす。'],[12,12]],['47b899359','#fff',.3,.1,['大阪・関西万博に','ワクワク、ドキドキ。'],[11,11]],
   ['57936a259','#fff',.76,.76,['ミャクミャクは','ずっとずっと','そばにいる。'],[10,9]]]
  const cols=[334,828,1330],rows=[254,477,701,960]
  books.forEach(([ground,ink,u,v,head,count],i)=>{
   const L=x(cols[i/4|0]),T=y(rows[i%4]),W=.757,H=.36,m=.014
   rect(L+.006,T-H-.008,W,H,'#bfc3c4')
   rect(L,T-H,W,H,'#7bb0cd')
   tone(L+m,T-H+m,W/2-m,H-2*m,ground.match(/.../g))
   rect(L+W/2,T-H+m,W/2-m,H-2*m,'#f2f2f0')
   const w=W/2-m,h=H-2*m
   head.forEach((s,j)=>text(s,L+m+w*u,T-m-h*v-j*.03,.0195,{k:ink,b:600,f:ROUND}))
   rect(L+m+w*u-.05,T-m-h*v-head.length*.03+.008,.1,.003,ink)
   const random=seeded(83+i*17);let at=T-m-.026
   count.forEach((n,language)=>{
    for(let j=0;j<n;j++){
     const pitch=language?.0092:.0118,width=(.42+.5*random())*(w-.06)
     rect(L+W/2+.03,at,width,language?.0034:.0052,language?'#a3a3a6':'#85858a')
     at-=pitch+(j%3===2&&!language?.0045:0)
    }
    at-=.012
   })
   text(String(i+1),L+W/2,T-H-.021,.017,{f:LATIN})
  })
 })

 // 赤い壁。左端が南の角。まんが8枚と水彩原画8枚は無地、額と題札は寸法・傾き・文字まで。
 on('red','#c0161d',()=>{
  const x=p=>2.83+p/440,y=p=>2.4-p/440,paper='#e9e8e5'
  const blanks=[
   [[0,2.38],[.3,2.4],[1.05,2.22],[.87,1.54],[0,1.84]],[[1.09,2.25],[1.47,2.375],[1.55,2.165],[1.15,2.055]],
   [[.42,.588],[1.537,.395],[1.47,.07],[.33,.07]],[[1.6,.236],[2.517,.433],[2.6,.16],[2.58,.07],[1.62,.07]],
   ...[[[232,10],[287,205],[-58,298],[-104,103]],[[1275,42],[1565,130],[1515,298],[1230,208]],
    [[1565,28],[2020,-30],[2150,-10],[2160,250],[1617,358]],[[742,908],[1252,787],[1325,1056],[780,1056]],
    [[1450,803],[1782,858],[1745,1050],[1415,990]],[[1858,850],[2140,770],[2165,985],[1885,1052]],
    [[127,935],[303,990],[290,1056],[98,1048]]].map(l=>l.map(([a,b])=>[x(a),y(b)]))]
  for(const p of blanks)poly(p,paper)
  // 映像の上下の説明。10月の来場者写真を画面の四隅で正面へ直し、行の高さと長さを測った。
  ;[['35億年前に誕生した不思議ないきもの“ミャクミャク”が、',2.018,.857],['“いのちや未来について”誰かに話してみたくなり、おっちゃんの住む街にやってきました。',1.948,1.342],
   ['過去や未来が見える６つの目を通して、',1.877,.575],['おっちゃんといのち輝く未来社会についていろんな話をしていきます。',1.807,1.04]]
   .forEach(([s,h,w])=>text(s,1.795,h,.034,{w,k:'#fff',b:600}))
  ;[['A mysterious creature named MYAKU-MYAKU, born 3.5 billion years ago,',.76,1.078],['feels a desire to communicate with people about life and the future,',.7,1.003],
   ['so it travels to the neighborhood where Occhan lives.',.642,.788],['Using its six eyes to peer into the past and the future, it has many conversations with Occhan',.58,1.38],
   ['about the society of tomorrow, where life shines brightly.',.52,.85]]
   .forEach(([s,h,w])=>text(s,1.805,h,.031,{w,k:'#fff',f:LATIN,b:600}))
  // 題字は一字ずつ傾きが違う。水滴形の専用書体は丸ゴシックで代えている。
  const title=[['は',495,205,.17,-20],['ー',572,176,.13,-18],['い',624,140,.15,-18],['！',682,98,.17,-14],
   ['ミ',575,318,.24,-13],['ャ',676,298,.24,-13],['ク',772,246,.31,-13],['ミ',884,196,.24,-13],['ャ',984,178,.24,-13],['ク',1096,112,.32,-13],['で',1108,238,.13,-5],['す',1163,224,.13,-5]]
  for(const [s,a,b,e,r]of title)text(s,x(a),y(b),e,{f:ROUND,b:900,r,k:'#fff',o:'#f4f3f0',ow:.105})
  for(const [s,a,b,e,r]of title)text(s,x(a),y(b),e,{f:ROUND,b:900,r,k:'#1550b8',o:'#1550b8',ow:e*.085})
  // 登場人物の札。人物の絵は空ける。
  rect(x(15),y(927),.72,1.375,paper)
  const cast=[
   [176,394,['主人公','The hero','of the story'],['ミャクミャク',252,384,64],['MYAKU-MYAKU',252,401,64],148,448,['細胞と水がひとつになったことで','生まれた、ふしぎな生き物。６つの目で','過去や未来を見ることができる。'],['MYAKU-MYAKU is a mysterious creature','born when cells and water came together.','It can see the past and the future with its','six eyes.']],
   [185,580,['メイン','キャスト','Main cast'],['おっちゃん',254,571,54],['Occhan',243,588,30],158,634,['ぐーたらな生活を送っていたところ、','ミャクミャクと路地で出会い、一緒','に暮らすことになった。','職業はタクシードライバー。'],['Occhan is a man who was living aimlessly','when he met MYAKU-MYAKU in the','neighborhood and invited it to live with him.','Occhan drives a taxi.']],
   [194,777,['メイン','キャスト','Main cast'],['ナオヤ',253,767,34],['NAOYA',251,784,31],167,829,['ある日、ミャクミャクを街で見てから','気になってしょうがない“ミャクミャク','推し”の青年。'],['Naoya is a young man who has been','fascinated by MYAKU-MYAKU since he saw','it in the neighborhood one day.','He’s MYAKU-MYAKU’s fan.']]]
  for(const [a,b,inner,ja,en,left,line,body,latin]of cast){
   disc(x(a),y(b),31/440,'#c2141d')
   inner.forEach((s,i)=>text(s,x(a),y(b-13+i*11.5+(i&&inner.length===3&&inner[1]==='キャスト'?1:0)),(/[A-Z]/.test(s)||s.startsWith('of')?7.5:11)/440,{k:'#fff',f:/[A-Z]/.test(s)||s.startsWith('of')?LATIN:SANS}))
   text(ja[0],x(ja[1]),y(ja[2]),12/440,{w:ja[3]/440});text(en[0],x(en[1]),y(en[2]),9/440,{w:en[3]/440,f:LATIN})
   body.forEach((s,i)=>text(s,x(left),y(line+i*14),10/440,{a:'l',w:s.length*8.2/440}))
   latin.forEach((s,i)=>text(s,x(left+2),y(line+body.length*14+5+i*8.6),7/440,{a:'l',f:LATIN,w:s.length*3.35/440}))
  }
  const names=[['おっちゃん','MYAKU-MYAKU and Occhan'],['未来','MYAKU-MYAKU and the Future'],['生き物','MYAKU-MYAKU and Living Creatures'],['フードロス','MYAKU-MYAKU and Food Loss'],
   ['温暖化','MYAKU-MYAKU and Climate Change'],['SDGs','MYAKU-MYAKU and SDGs'],[null,'MYAKU-MYAKU and Friends'],['さよなら？','Goodbye MYAKU-MYAKU?']]
  const lefts=[697,1006,1319,1633]
  names.forEach(([ja,en],i)=>{
   const a=lefts[i%4]+(i>3?3:0),b=i<4?418:605
   rect(x(a+7),y(b+138),178/440,131/440,'#eceae4')
   rect(x(a+38),y(b+175),121/440,27/440,'#f0efed')
   if(ja)text('「ミャクミャクと'+ja+'」',x(a+98),y(b+157),8/440,{w:(ja.length*6+48)/440})
   text('“'+en+'”',x(a+98),y(b+167),6.6/440,{f:LATIN,w:en.length*3.1/440})
  })
 })

 // 公式商品の青い壁。会場案内の絵地図・店舗写真、二つの許諾印は空ける。
 on('blue','#0b3fa8',()=>{
  text('Official Licensed Products',.07,2.24,.112,{a:'l',w:1.36,k:'#f2f2f4',f:LATIN,b:500})
  text('Collaboration goods',.07,2.12,.112,{a:'l',w:1.02,k:'#f2f2f4',f:LATIN,b:500})
  text('公式ライセンス商品　コラボグッズ',.07,2.02,.038,{a:'l',w:.62,k:'#f2f2f4'})
  const L=.07,B=1.34,W=.841,H=.594,mx=p=>L+W*(p-735)/752,my=p=>B+H*(1-(p-12)/520)
  rect(L,B,W,H,'#eff0ee')
  text('ミャクミャクグッズが購入できる',mx(1106),my(55),.043,{w:.5,k:'#1a4b9f',b:800})
  text('オフィシャルストア会場マップ',mx(1153),my(103),.052,{w:.6,k:'#c33138',b:800})
  text('Official store venue map where you can purchase MYAKU-MYAKU goods',mx(1146),my(139),.018,{w:.58,f:LATIN})
  for(const [a,b,w,h,k,l,s]of [[727,163,160,168,'#c6426a','西ゲート店','JR西日本グループ'],[750,345,152,168,'#c6426a','西ゲート店','KINTETSU'],[1330,166,124,200,'#3a83b9','東ゲート店','MARUZEN JUNKUDO'],[1283,388,180,120,'#3a83b9','東ゲート店','大丸松坂屋百貨店']]){
   const u=mx(a+6),v=my(b+h),q=W*w/752,z=H*h/520
   rect(u,v,q,z,k);rect(u+.004,v+.004,q-.008,z-.008,'#f6f6f4')
   text(l,u+.014,v+z-.026,.017,{a:'l',k});text(s,u+.014,v+z-.045,.017,{a:'l',k,w:Math.min(q-.03,s.length*.014)})
  }
  // 抽選の告知。上から読めた4行。下段の細字は行だけ。
  rect(1.02,1.284,.37,.271,'#eeeeec');rect(1.036,1.3,.338,.235,'#1b3c87');rect(1.05,1.312,.31,.196,'#edeeee')
  ;[['Ｘ(旧Twitter)アカウントお持ちのお客様限定‼',1.475,.0165,.24],['各ストアで毎日200名様に',1.45,.021,.18],['「ミャクミャクアニメ」',1.422,.028,.225],['オリジナルピンバッジが当たる！',1.395,.021,.2]]
   .forEach(([s,h,e,w])=>text(s,1.205,h,e,{w,k:'#24418f',b:800}))
  for(let i=0;i<4;i++)rect(1.13,1.366-i*.012,.17,.004,'#76798a')
 })

 // 帯の右側の街並みの影絵。中央に立つ図像と、その足で隠れた部分は空ける。
 function skyline(){
  const P=([p,q])=>[(1040+p/3)/560,2.4-(620+q/3)/560],k='#f1ebe9',h='#d79c9b',shape=(l,z=k)=>poly(l.map(P),z)
  const block=(a,b,c1,d,z)=>shape([[a,b],[c1,b],[c1,d],[a,d]],z)
  const arc=(l,z)=>{const [s,...q]=l;curve(z,P(s),...q.map(v=>v.length===2?P(v):[...P(v),...P(v.slice(2)),...P(v.slice(4))]))}
  const framed=(a,b,c1,d)=>{block(a,b,c1,d);block(a+5,b+8,c1-5,d,h)}
  shape([[25,336],[45,319],[1540,319],[1556,337]])
  shape([[82,322],[93,274],[60,267],[40,249],[93,258],[96,206],[91,192],[99,181],[106,167],[113,181],[121,192],[116,206],[120,258],[152,254],[145,268],[121,274],[131,322]])
  block(159,222,187,322);block(171,197,175,224)
  for(const [y,w]of [[224,21],[243,25],[263,28],[288,31],[309,33]])shape([[173-w,y+6],[173-w*.6,y-4],[173+w*.6,y-4],[173+w,y+6]])
  const [cx,cy]=P([285,237]);disc(cx,cy,71/1680,k);disc(cx,cy,67/1680,'#d08684');disc(cx,cy,47/1680,k);disc(cx,cy,43/1680,'#d58f8d');disc(cx,cy,14/1680,k)
  shape([[285,226],[318,322],[307,322],[285,255],[263,322],[252,322]])
  shape([[343,322],[350,290],[376,274],[400,257],[412,239],[424,257],[446,262],[450,322]])
  arc([[440,322],[440,281],[540,262,650,262,730,284],[730,322]],k);arc([[513,319],[545,281,640,281,674,319]],'#c5171d')
  block(690,158,717,322);block(731,140,786,264);block(729,262,795,322)
  shape([[800,322],[809,290],[809,110],[804,102],[813,94],[815,84],[830,84],[832,94],[837,102],[835,110],[835,290],[846,322]])
  block(849,166,893,322);framed(900,144,951,322);block(935,232,953,322);block(954,160,979,322);block(978,75,1000,322)
  shape([[1003,104],[1033,104],[1040,125],[1040,322],[1003,322]])
  arc([[1044,322],[1044,150],[1048,118,1088,118,1092,150],[1092,322]],k);arc([[1050,322],[1050,152],[1054,128,1082,128,1086,152],[1086,322]],h);block(1044,240,1092,245)
  framed(1158,118,1216,322);shape([[1100,322],[1100,198],[1118,181],[1172,181],[1190,198],[1190,322],[1165,322],[1165,204],[1123,204],[1123,322]])
  const stay=(x,y,a,b,w)=>{shape([[x-3,y],[x+3,y],[a+w,b],[a,b]])}
  for(const [x,y,l,q,b]of [[1250,158,1226,1274,276],[1352,198,1336,1368,290]]){stay(x,y,l,b,7);stay(x,y,q-7,b,7);shape([[l,b],[q,b],[q-9,322],[l+9,322]])}
  arc([[1180,257],[1260,257,1330,268,1385,287],[1385,295],[1330,277,1260,266,1180,266]],k)
  framed(1383,152,1438,322)
  shape([[1418,322],[1422,274],[1431,262],[1436,236],[1446,226],[1452,212],[1466,204],[1480,212],[1487,226],[1497,238],[1501,262],[1513,274],[1513,322]])
 }

 // 全国巡回写真。17列、帯の上下に10段ずつ。縦横比3:2の基本寸法と、2・3枚分の大判の位置を写真から採った。
 on('photo','#d9d9d5',()=>{
  const cw=2.87/17,rh=.1124,upper=2.4,lower=1.0675
  const big=[[[1,1,2],[4,1,2],[8,0,2],[4,3,3],[1,4,2],[11,2,2],[15,1,2],[12,4,3],[6,6,2],[0,7,2],[3,8,2],[9,7,2],[14,8,2]],
   [[0,1,2],[6,0,3],[12,1,2],[15,2,2],[3,4,2],[10,4,2],[5,6,3],[13,6,3],[1,8,2],[9,8,2]]]
  // 各コマの上半・下半の中央値。大判、残りの順。図像の赤と青は除いて採った。
  const tones=['caaeee8957648999aaabc887aefdc9bbbaa9333332dddddc563453ddacb8336111423a99feedb756699b554dcb556edb654a97544887755996111543755c96876654866877532532764764423535766655322654edc766974765cccba899877579a87489a543332654988765655655b73edbefe999abbb96ffdefbffaeca4ad8859aa779aaba989cddefbbaedaadfcefcd9ddeceeff879a785feccaa7a66745436552238acfffab6ddddb8766543cb9ca5fe7cb8fffcbafffcededc988562a97743965c95da5bbb887ca8a87effeddfffffefffddcffffffcdc665ddecde977978666433642753659338d85886fffffffff854ceffc7dffbdafededc877dddf95e76fedecbecc879fffee8ea6963bbaa98cc97758efb95a75854edecaa325537743545225759dbb983dda775dee8a4fffccbbd4bc7fff444cba65413a928fdeb68977976db8edba87ba6bb5dcbccba88effbbaffc954cffcef127127786564897443a55637636447c75933',
   '643ba95ae766431b83554442acdcddabc997abb564c73a85cccccb987886baa765adfcbaeed888788677111322eddbbb9a5775ccdaab221111f727329538335529769ac754655655754644aa5885c95532bcda99453bc5ba9988332432887767322633987877eeecb7cbb754556336ccc88849dbbb45456299976679c432421421a638558be48cccaccb334578c77533bddbbaaa89978ac996a98aa9986876bbcaa9433433433546777543643433b96ca7687442cddb98999567a9a88869a663e92a64a99654332332a76987987654632422431433eeda964346539cdbab6ac5548ac665773876966855655555544665baba73b99766b99866665544a73a74bba9a9995653421532443553cccaa8732743ca8667abc777a89a99433543b97a98bddaa943154265466569a663542654bbb79a555563986777854744876444443443acdaabcddaaa221654bb9795211543432644986874743743cddcdd942843444544766654cccccc673453222223233333a98987976987']
  big.forEach((list,half)=>{
   const taken=new Set(),start=half?lower:upper,shade=tones[half].match(/.{6}/g)
   let q=0
   const tile=(i,j,n)=>{
    const t=Math.max(0,start-(j+n)*rh)
    tone(i*cw,t,cw*n,start-j*rh-t,shade[q++].match(/.../g))
   }
   for(const [i,j,n]of list){
    tile(i,j,n)
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)taken.add((i+a)+17*(j+b))
   }
   for(let j=0;j<10;j++)for(let i=0;i<17;i++)if(!taken.has(i+17*j))tile(i,j,1)
  })
  rect(0,1.069,2.87,.208,'#c5171d')
  skyline()
  text('日本のいろんな場所に行ってきたよ！',.79,1.175,.068,{w:1.0,k:'#f7f5f3',b:700})
  text('I’ve traveled all over Japan!',1.545,1.172,.034,{w:.445,k:'#f7f5f3',f:LATIN,b:600})
 })

 // 多言語の歓迎。家の印と文字。中央の図像は空ける。
 on('welcome','#e9e8e6',()=>{
  const x=p=>1.245+(p-579)/680,y=p=>.83+(860-p)/680
  curve(BLUE,[.72,2.4],[.78,2.3,1.02,2.29,1.17,2.4]);curve(BLUE,[1.38,2.4],[1.5,2.16,1.86,2.1,2.12,2.4])
  disc(1.195,-.07,.9,'#9d9d9a')
  curve(RED,[1.5,0],[1.8,.55,2.1,.82,2.49,1.02],[2.49,0])
  const hx=v=>x(215+(v-291)*.782),hy=v=>y(137+(v-106)*.85),part=(k,...p)=>{
   const q=[];for(let i=0;i<p.length;i+=2)q.push([hx(p[i]),hy(p[i+1])]);poly(q,k)
  }
  const dim='#77777a'
  part(BLUE,291,172,386,106,415,106,319,172);part(dim,415,106,476,146,472,149)
  part(dim,319,172,352,150,352,235,319,235);part(dim,423,182,532,106,541,106,476,154,476,235,442,235,442,170)
  part(RED,541,106,569,106,660,172,633,172);part(dim,604,166,611,170,611,228,670,228,670,168,716,136,724,136,676,171,676,235,604,235)
  for(const [a,b]of [[391,175],[526,175],[545,175],[526,194],[545,194],[486,116]])part(dim,a,b,a+16,b,a+16,b+16,a,b+16)
  text('ミャクミャク',x(275),y(305),.108,{w:.505,k:'#1147a8',f:ROUND,b:900,o:'#1147a8',ow:.008})
  text('HOUSE',x(572),y(308),.122,{w:.312,k:'#17171b',f:'"DIN Condensed","Arial Narrow",Arial,sans-serif',b:700})
  text('へようこそ',x(885),y(302),.098,{w:.478,k:'#17171b',f:SANS,b:500})
  text('MYAKU-MYAKU',x(284),y(354),.028,{w:.193,k:'#17171b',f:LATIN,b:600})
  rect(x(125),y(399),909/680,.0075,'#19191c')
  for(const [s,a,b,w,f]of [['Welcome',331,461,192,LATIN],['欢迎',791,461,80,SANS],['स्वागत है',262,570,152,'"Kohinoor Devanagari","Noto Sans Devanagari",sans-serif'],['환영합니다',908,570,162,'"Apple SD Gothic Neo","Noto Sans KR",sans-serif'],['Willkommen',342,680,228,LATIN],['Bienvenido',824,674,198,LATIN]])
   text(s,x(a),y(b),.062,{w:w/680,f,b:500,k:'#1d1d21'})
 })

 // 伝言板。7月30日の協会写真で読めた決まり文句だけを、色と位置を合わせて並べる。人名と落書きの絵は写さない。
 // 左下に印刷された図像は空け、その頭を囲む円弧の題字を残す。
 on('board','#eceded',()=>{
  const inks=['#c23a44','#2f55a8','#2f9672','#26262a','#5c5c60'],PEN='"Klee","Klee One","YuKyokasho","Yomogi",'+SANS
  const ring=(s,t0,t1,r,em,k,f)=>[...s].forEach((q,i)=>{
   const t=t0+(t1-t0)*i/(s.length-1),a=t*Math.PI/180
   text(q,.4+r*Math.cos(a),.9+r*Math.sin(a),em,{k,f,b:800,r:90-t})
  })
  ring('にメッセージを',74,34,.36,.04,'#bd2832',SANS);ring('てね！',9,-6,.36,.04,'#bd2832',SANS);ring('Write me a',72,40,.305,.031,'#2f5597',LATIN)
  for(const u of [.9,1.8])rect(u,0,.003,2.4,'#c9cbcb')
  for(const [s,k,u,v,w]of [['ミャクミャク',3,1.65,1.99,0.168],['ありがとう♡',3,1.67,1.92,0.144],['ミャクミャクまた',2,1.9,1.89,0.186],['遊びにくるよー!!',2,1.91,1.84,0.23],['ミャクミャク',1,1.56,1.85,0.124],['会いにきたよー！',1,1.63,1.79,0.267],
   ['LOVE♡',0,1.38,1.76,0.114],['Thanks',4,1.22,1.73,0.24],['グッズ',0,1.68,1.74,0.089],['どんどん',0,1.69,1.71,0.091],['増えてます！',0,1.75,1.67,0.144],['ミャクミャクありがとー',2,1.47,1.62,0.302],
   ['ミャクミャクくん好き!!!',1,1.55,1.57,0.369],['ミャクミャクかわいい',1,1.59,1.51,0.199],['ミャクミャク',0,1.68,1.47,0.197],['LOVE & PEACE',0,1.82,1.43,0.331],['ありがとう',0,1.89,1.35,0.271],['Thanks',3,1.68,1.17,0.179],
   ['ミャクミャク',0,1.74,1.02,0.102],['LOVE',0,1.75,0.96,0.082],['いつも',2,1.45,0.93,0.105],['ありがとう',2,1.51,0.89,0.187],['ガンバレ!!',3,1.29,1.16,0.126],['暑いですけど',0,1.45,1.13,0.164],
   ['がんばって下さい',0,1.48,1.08,0.217],['ミャクミャク',2,1.09,1.96,0.185],['ありがとうネ',2,1.11,1.87,0.211],['また来たよ。',3,1.08,0.94,0.113]])text(s,u,v,Math.min(.075,w/s.length*(k===4||/[A-Z]/.test(s)?1.5:1.08)),{w,k:inks[k],f:PEN,b:600,r:-5})
  const heart=[[1.75,1.045],[1.79,1.09,1.86,1.07,1.85,1.0],[1.84,.95,1.78,.92,1.755,.89],[1.72,.92,1.66,.96,1.655,1.0],[1.65,1.07,1.72,1.09,1.75,1.045]]
  c.strokeStyle=inks[0];c.lineWidth=.005*sx;c.beginPath();c.moveTo(X(1.75),Y(1.045))
  for(const q of heart.slice(1))c.bezierCurveTo(X(q[0]),Y(q[1]),X(q[2]),Y(q[3]),X(q[4]),Y(q[5]))
  c.stroke()
  // 遠くて読めない小さな書き込み。行の長さと色の混じり方だけ。
  const random=seeded(730)
  for(let i=0;i<58;i++){
   const u=i<40?.82+.42*random():.08+.55*random(),v=i<40?.5+1.72*random():1.42+.62*random(),w=.05+.075*random(),k=inks[random()*3|0]
   c.strokeStyle=k;c.lineWidth=.0028*sx;c.globalAlpha=.62;c.beginPath()
   for(let j=0;j<=12;j++){const x=u+w*j/12,y=v+.01*(random()-.5)+.05*(x-u);j?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y))}
   c.stroke();c.globalAlpha=1
  }
 })
 // 壁の上端に重なる円い札。中央の一行だけ読める。
 on('badge','#c32029',()=>{
  disc(.2,.2,.152,'#eff0ef');text('MESSAGE BOARD',.2,.17,.026,{w:.23,k:'#22458f',f:LATIN,b:700})
  for(const [y,w]of [[.255,.13],[.225,.17],[.125,.18],[.1,.12]])rect(.2-w/2,y,w,.006,'#8d9cc0')
 })

 // いのちのポーズの幕。二枚の別写真で文字と心形の位置が4cm以内で合う。
 on('yellow','#d5cb12',()=>{
  const glow=(x,y,r,k,z)=>{
   const g=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*sx)
   g.addColorStop(0,k);g.addColorStop(.55,k);g.addColorStop(1,z);c.fillStyle=g;c.fillRect(X(x-r),Y(y+r),2*r*sx,2*r*sy)
  }
  glow(1.3,1.5,1.4,'rgba(226,216,26,.75)','rgba(226,216,26,0)')
  for(const [a,b,r]of [[.1,1.32,.24],[.2,1.05,.23],[2.4,.98,.24],[2.33,.72,.27],[2.46,.5,.2],[.03,.75,.14]])glow(a,b,r,'rgba(139,186,26,.72)','rgba(139,186,26,0)')
  for(const [a,b]of [[.32,.83],[2.36,.71],[2.1,1.42]])glow(a,b,.13,'rgba(233,226,120,.75)','rgba(233,226,120,0)')
  const heart=[[1.24,1.435],[1.32,1.6,1.5,1.66,1.7,1.64],[2.0,1.6,2.17,1.42,2.17,1.18],[2.16,.8,1.72,.5,1.365,.3],[.98,.44,.42,.78,.37,1.15],[.36,1.42,.52,1.62,.8,1.65],[1.0,1.655,1.16,1.6,1.24,1.435]]
  curve('#d8626c',...heart)
  c.save();c.beginPath();c.moveTo(X(1.24),Y(1.435))
  for(const p of heart.slice(1))c.bezierCurveTo(X(p[0]),Y(p[1]),X(p[2]),Y(p[3]),X(p[4]),Y(p[5]))
  c.clip()
  const g=c.createRadialGradient(X(1.18),Y(1.12),.05*sx,X(1.3),Y(1.0),1.0*sx)
  g.addColorStop(0,'rgba(236,150,120,.95)');g.addColorStop(.42,'rgba(222,112,114,.8)');g.addColorStop(1,'rgba(198,66,84,.9)')
  c.fillStyle=g;c.fillRect(X(0),Y(2.4),2.53*sx,2.4*sy);c.restore()
  // 縁の粉っぽいかすれ。輪郭上の点を法線方向へ細かく散らす。
  const random=seeded(20250413);let p=heart[0]
  for(const q of heart.slice(1)){
   for(let j=0;j<230;j++){
    const t=random(),s=1-t,at=i=>s*s*s*p[i]+3*s*s*t*q[i]+3*s*t*t*q[i+2]+t*t*t*q[i+4]
    const a=random()*Math.PI*2,r=.036*Math.sqrt(random())
    c.fillStyle=random()<.6?'rgba(211,88,98,.72)':'rgba(219,196,36,.6)'
    c.fillRect(X(at(0)+r*Math.cos(a)),Y(at(1)+r*Math.sin(a)),.0085*sx,.0065*sy)
   }
   p=[q[4],q[5]]
  }
  const word=[['い',.36,1.62,.23,-28],['の',.68,1.805,.23,-19],['ち',.957,1.914,.24,-11],['の',1.269,1.914,.19,0],['ポ',1.62,1.906,.29,9],['ー',1.857,1.768,.24,22],['ズ',2.145,1.63,.29,30]]
  for(const [s,a,b,e,r]of word)text(s,a,b,e,{f:ROUND,b:900,r,k:'#e8f2ef',o:'#e8f2ef',ow:.034})
  for(const [s,a,b,e,r]of word)text(s,a,b,e,{f:ROUND,b:900,r,k:'#62b4dc',o:'#62b4dc',ow:.016})
 })

 // 本の右の頁。左の頁は人物だけなので無地の部材で足りる。
 on('page','#e4e4e1',()=>{
  const cloud=(k,list)=>{for(const [x,y,r]of list)disc(x,y,r,k)}
  cloud(BLUE,[[.38,1.1,.13],[.2,1.0,.085],[.52,.98,.14],[.33,.88,.2],[.18,.87,.1],[.5,.82,.13],[.61,.76,.045]])
  curve(BLUE,[.14,.86],[.2,.74,.18,.66,.09,.63],[.2,.63,.29,.66,.32,.76])
  curve(BLUE,[.7,1.1],[.79,1.05,.81,.97,.755,.9],[.775,.98,.76,1.05,.7,1.1]);curve(BLUE,[.02,.87],[.025,.84,.04,.82,.065,.81],[.05,.83,.035,.85,.02,.87])
  curve('#b71a22',[.2,.135],[.25,.075,.34,.06,.4,.085],[.33,.07,.26,.09,.2,.135])
  cloud('#b71a22',[[.32,.46,.13],[.19,.38,.09],[.42,.4,.12],[.32,.28,.16],[.47,.27,.085],[.21,.24,.08],[.36,.17,.09],[.32,.55,.05]])
  curve('#b71a22',[.12,.42],[.13,.47,.12,.52,.09,.55],[.13,.54,.18,.5,.21,.45])
  ;['生い立ちや誕生のヒミツ等、','みんなの知らない','ミャクミャクの情報がいっぱい！','みんな読んでね！'].forEach((s,i)=>text(s,.345,1.02-i*.068,.031,{k:'#f5f5f4',b:600,w:[.35,.225,.42,.215][i]}))
  ;['There’s lots of things','about MYAKU-MYAKU','that people don’t know,','like the secrets of my birth','and my early years!','Be sure to read them!'].forEach((s,i)=>text(s,.325,.455-i*.045,.026,{k:'#f5f5f4',f:LATIN,w:[.235,.245,.265,.33,.225,.25][i]}))
  text('Download audio',.67,.445,.013,{f:LATIN,w:.12})
  rect(.57,.36,.2,.055,'#b9202b');text('イヤホンをつけて、お聞きください。',.67,.396,.012,{k:'#fff',w:.17});text('Please listen with earphones.',.665,.376,.011,{k:'#fff',f:LATIN,w:.14})
 })
 // 撮影場所右側の掲示。二枚の写真で見えた左半分の枠と色帯。写真と細字は空ける。
 on('poster','#e8e8e4',()=>{
  rect(0,.28,.6,.29,'#4fb0a6');rect(0,0,.6,.4,'#262e3e');rect(0,.4,.6,.02,'#4fb0a6')
  text('FUJIFILM',.09,.79,.021,{w:.105,f:LATIN,b:700})
  rect(.13,.68,.06,.075,'#3fa89c');text('instax',.3,.735,.062,{w:.17,f:LATIN,b:600})
  rect(.03,.44,.2,.21,'#dededa')
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){rect(.03+i*.19,.3-j*.17,.17,.018,'#4fb0a6');rect(.065+i*.19,.19-j*.17,.09,.095,'#eeeeec')}
 })
 on('baton','#f1f1ef',()=>{
  rect(0,.24,.21,.057,'#3f8c4c');rect(0,.062,.21,.03,'#5b9d3c');rect(0,.088,.21,.156,'#d9d5c6')
  ;['モリゾーキッコロが、2005年愛・地球博の理念を','大阪・関西万博に継承するため、','2024年10月31日、会期500日前イベントで','ミャクミャクにバトンを渡しました！'].forEach((s,i)=>text(s,.012,.052-i*.0115,.0088,{a:'l',b:700,w:[.183,.128,.182,.135][i]}))
 })
 for(const [name,word]of [['inside','Entrance'],['outside','Exit']])on(name,'#24272e',()=>{
  rect(.13,.075,.115,.115,'#e4e4e0');rect(.155,.098,.065,.068,'#24272e');rect(.168,.11,.04,.04,'#e4e4e0')
  text(word,.19,.038,.05,{k:'#e4e4e0',f:LATIN,b:700})
 })
 on('wifi','#1a4fa0',()=>{
  text('Wi-Fi',.1,.172,.032,{k:'#f0f0ee',f:LATIN,b:700})
  c.strokeStyle='#f0f0ee';c.lineWidth=.011*sx
  for(const r of [.03,.056,.082]){c.beginPath();c.arc(X(.1),Y(.06),r*sx,-Math.PI*.75,-Math.PI*.25);c.stroke()}
  disc(.1,.062,.009,'#f0f0ee')
 })
}
