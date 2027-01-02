import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'
import {fixedPrint} from './static-memory.js'

// ORA「宴」開幕週。最上段は各区画の表記。下段は柱の映像と、写真で掲示を確認した品目表。
const red='#b6161b',ink='#22202a',cream='#fffbef',paper='#f8f6f0',blue='#213061'
const areas=Array.from({length:9},(_,i)=>[10+i%3*840,9+174*Math.floor(i/3),820,156])
areas.push([12,540,800,450],[842,540,1650,437],[12,1014,600,923],[630,1014,585,862],
 [1234,1014,679,790],[1928,1014,580,209],[1928,1240,580,174],[1928,1430,580,188],
 [1928,1635,580,351],[1240,1820,665,170])
export function counterPaper(scale){
 const a=document.createElement('canvas')
 a.width=2560*scale;a.height=2048*scale
 const c=record(a)
 c.scale(scale,scale)
 c.textBaseline='middle';c.textAlign='center'
 function box(x,y,w,h,color,r=0){
  c.fillStyle=color
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function dot(x,y,r,color,h=r){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()
 }
 function path(s,color){c.fillStyle=color;c.fill(new Path2D(s),'evenodd')}
 function text(s,x,y,h,w,color=ink,weight=700,font='Arial, "Hiragino Kaku Gothic ProN", sans-serif'){
  c.font=weight+' '+h+'px '+font;c.fillStyle=color
  c.fillText(s,x,y,w)
 }
 function fixed(s,x,y,w,h,color=ink){
  const chars=Array.from(s),d=w/chars.length
  chars.forEach((k,i)=>text(k,x+d*(i+.5),y,h,d,color,800))
 }
 function zone(i,bg,draw){
  const [x,y,w,h]=areas[i]
  c.save();c.translate(x,y);box(-5,-5,w+10,h+10,bg)
  c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
 }

 function loaf(x,y,r,kind){
  c.save();c.translate(x,y);c.scale(r,r)
  dot(0,41,84,'#bd9467',15)
  for(let k=0;k<3;k++){
   const u=-60+46*k,v=15-9*k
   path('M'+u+' '+v+'l40 -52 43 19 -38 50Z','#e2a563')
   box(u,v,45,28,'#f9e6ca',5)
   box(u+2,v+8,41,12,['#a2431a','#6a2e18','#edaf34'][kind],2)
   for(let j=0;j<7;j++)dot(u+3+6*j,v+12+j%3,2.3,'#e4973d')
   box(u,v+25,44,4,'#b36127')
  }
  c.restore()
 }
 zone(0,'#e6f8ff',()=>{
  fixed('名古屋名物',44,52,153,24,'#44342c')
  text('みそかつ',127,98,49,216,'#663808',900,'serif')
  text('矢場とん',508,79,135,535,'#e1181c',900,'"Hiragino Mincho ProN",serif')
 })
 zone(1,'#e4eeec',()=>{
  text('翁豆腐 と 白イチゴ',408,57,69,664,'#2b2721',800,'serif')
  path('M350 103h9v9h9v9h-9v9h-9v-9h-9v-9h9Z',ink)
  box(714,93,33,26,red)
 })
 zone(2,'#f8f7ef',()=>{
  box(47,25,97,105,'#143869',12)
  path('M48 79L82 31H108L145 74L105 125H79Z','#d91a39')
  path('M90 61H101V103H90Z',cream)
  text('伊藤ハム',299,79,87,277,'#2a4683',900)
  text('yonekyu',625,79,92,341,'#433425',800)
 })
 // 4丁目は主催者の当該週のロゴ原版。個々の注文札は別期間のものを流用しない。
 zone(3,cream,()=>{
  dot(132,78,66,'#cf1429');dot(132,78,56,cream)
  path('M75 71H190L175 102H91ZM85 63Q127 8 180 61ZM95 109H171V115H95Z','#cf1429')
  text('RAMEN MAKOTOYA',493,56,62,536,ink,900)
  fixed('SINCE 1999',237,111,513,43)
 })
 zone(4,'#fff7df',()=>{
  for(let k=0;k<8;k++){
   const x=103+59*Math.cos(k*.785398),y=78+54*Math.sin(k*.785398)
   dot(x,y,16,'#bdb398')
   if(k%4)dot(x,y,12,cream)
  }
  dot(103,78,15,'#e3c742')
  fixed('日本のおいしいスイーツ大集合！',283,30,427,24,'#47362d')
  text('全国菓子工業組合連合会',489,79,49,584,'#4f4034',500)
  text('ALL JAPAN CONFECTIONERY INDUSTRY ASSOCIATION since 1965',489,126,17,576,'#54483c',500)
 })
 zone(5,'#fff8ee',()=>{
  path('M121 71C113 23 184 5 197 63L208 112C159 112 175 47 121 71ZM127 83Q147 61 166 104L175 124Q134 129 127 83ZM171 26Q201 1 218 48L220 83Q204 30 171 26Z','#e01935')
  text('NISSEI',463,84,126,442,'#12256a',800)
 })
 zone(6,'#f4fafa',()=>{
  for(const x of [82,129])for(const y of [31,82])box(x,y,42,44,x===129&&y===31?'#2860a1':'#e73c39',2)
  text('タマノイ酢',476,79,116,566,'#283e56',900,'serif')
 })
 zone(7,'#fff7e0',()=>{
  for(let k=0;k<23;k++){
   const x=k<11?60+12*(k%9):658+10*(k%10)
   dot(x,21+k*29%110,7+k%11,[red,'#c4a120','#778a30','#734429'][k%4])
  }
  text('ONIGIRI',411,51,76,413,ink,900)
  text('WOW!',414,116,68,332,ink,900)
 })
 zone(8,'#771116',()=>{
  for(let i=0;i<4;i++)for(let k=0;k<9;k++)dot(26+27*k+184*i,29+(k%3)*11,20,'#be7371',7)
  text('LAKANTO',410,79,126,730,'#ff6324',900)
 })
 // 4面のうち2分8秒の出展社表示。切替の間隔は未確認につき固定。
 zone(9,'#852436',()=>{
  for(let i=0;i<43;i++){
   const l=i*19
   path('M400 240L'+l+' 0H'+(l+7)+'Z','#a65c63')
   for(let j=0;j<4;j++)dot(l+j*6,22+j*13,3,'#d59191')
  }
  box(0,83,800,367,'#6e8592')
  box(8,79,784,362,'#f4f8fc',23)
  // 赤帯の小さなマークは輪郭だけを採取。
  for(const [j,k]of Array.from('出展企業・団体').entries()){
   const x=222+j*59
   text(k,x+2,45,62,62,'#481424',900)
   text(k,x,41,56,56,j===1||j===5?cream:'#e7d747',900)
  }
  for(let j=0;j<4;j++)box(297+23*(j%2),229+20*Math.floor(j/2),20,17,[red,red,red,'#9bcbd3'][j])
  text('タマノイ酢',423,250,32,147,'#243249',900)
  text('タマノイ酢株式会社',402,303,21,238,'#252f44',600)
 })
 zone(10,'#43261b',()=>{
  const dishes=[['Miso','Cutlet','Rice','Burger','みそかつ','ライスバーガー','1,100'],
   ['Fillet','Sandwich','','','ひれかつ','サンド','1,200'],
   ['Fillet','&','Shrimp','Sandwich','ひれえび','かつサンド','1,200'],
   ['Shrimp','cutlet','Sandwich','','えびかつ','サンド','1,200']]
  function slat(x,w){
   box(x,13,w,423,'#f6e4cb')
   for(let i=0;i<9;i++)box(x+11+(w-22)*i/9,17,1,418,'#e5d1b9')
   for(let i of [x+19,x+w-41])box(i,0,21,38,'#171619')
  }
  function label(n,x,y){
   dot(x,y,16,ink);text(n.toString().padStart(2,'0'),x,y+1,19,28,cream)
  }
  for(const [j,row]of dishes.entries()){
   const u=2+207*j
   slat(u,201);label(j+1,u+178,58)
   const dx=u+(j%2?13:104),en=u+(j%2?148:50)
   for(let k=0;k<4;k++)text(row[k],en,(j%2?96:66)+k*30,31,91,ink,900)
   for(let k=0;k<2;k++)Array.from(row[k+4]).forEach((r,l)=>{
    const x=dx+54-k*39,y=87+l*35
    if(r==='ー'){c.save();c.translate(x,y);c.rotate(Math.PI/2);text(r,0,0,36,36,ink,800,'serif');c.restore()}
    else text(r,x,y,36,36,ink,800,'serif')
   })
   if(j){
    loaf(en,322,.49,j===3?2:1)
   }else{
    for(let k=0;k<3;k++)dot(en,332-24*k,43,k===1?'#7d361e':'#dba96c',20)
   }
   text('¥'+row[6],u+(j%2?64:133),384,39,95,'#b43422',900)
   text('TAX included',u+(j%2?64:133),418,16,95,'#87321e',500)
  }
  slat(831,394);slat(1230,418)
  text('DRINK',906,70,39,118);text('／お飲み物',1036,72,27,137)
  text('GOODS',1317,70,39,138);text('／グッズ',1440,71,27,99)
  const drink=[['ホッピングシャチ','クラフトビール','craft beer','600'],['アサヒ','生ジョッキ缶','draft beer','450'],['','アサヒ ZERO','non-alcoholic beer','360'],['','妙香園 ほうじ茶','roasted green tea','300'],['中北薬品','ドラ勝めい茶','blended tea','300'],['蒲郡ギュッとしぼった','みかんのじゅーす','mandarin orange juice','300']]
  for(const [j,[small,jp,en,price]]of drink.entries()){
   const y=127+j*55
   label(j+5,855,y);text(small,931,y-18,11,109)
   text(jp,962,y+1,24,175);text(en,955,y+20,14,159,ink,600,'serif')
   if(!j||j===3){dot(1060,y,13,red);text('万博',1060,y-5,9,20,cream);text('限定',1060,y+5,9,20,cream)}
   text('¥'+price,1124,y,36,94,'#c33b1b')
   text('TAX included',1196,y+7,9,52,'#9a3125')
  }
  for(let j=0;j<2;j++){
   const y=125+168*j
   label(11+j,1256,y);text('EXPO2025',1350,y,26,140)
   dot(1437,y,14,red);text('万博',1437,y-5,10,23,cream);text('限定',1437,y+5,10,23,cream)
   text('オリジナル'+(j?'キャップ':'Tシャツ'),1395,y+32,28,230)
   text('EXPO2025 Original '+(j?'Cap':'T-shirts'),1390,y+61,21,220,ink,500)
   text(j?'size: FREE':'size: M   L   XL   XXL',1350,y+92,17,163)
   if(!j)text('color: White / Black',1348,y+118,16,162)
   text('¥'+(j?'4,000':'3,500'),1501,y+112,42,130,'#c23b20')
   text('TAX included',1604,y+121,10,76,'#9f3a29')
   if(!j){
    for(const u of [1514,1548]){
     box(u,y-8,57,85,'#e6ddce');box(u-15,y-6,86,25,cream)
     dot(u+25,y+14,8,red);dot(u+39,y+14,7,blue)
    }
   }else{
    dot(1560,y+49,48,'#bc9b6e',32);dot(1520,y+71,44,'#936f48',10);dot(1541,y+52,10,red)
   }
  }
 })
 zone(11,'#18171a',()=>{
  box(7,7,586,900,cream)
  text('ZOJIRUSHI',310,54,60,473)
  const rows=[
   ['定番のおにぎり','4/13〜10/13',450,'#c7843c',['','','',''],['ごはんを味わう塩','塩引鮭','ツナマヨ','南高梅']],
   ['日本のおにぎり','4/13〜5/13',550,'#bd372a',['北海道','青森','山形','福島'],['ごま紫蘇ほっけ','帆立りんごバター','米沢牛芋煮','くるみ油味噌']],
   ['世界のおにぎり','4/13〜5/13',650,'#187457',['スイス','インドネシア','タイ','韓国'],['チーズフォンデュ','ルンダン','ナンプリックオーン','チャプチェ']]
  ]
  for(const [j,[title,date,cost,col,labels,names]] of rows.entries()){
   const y=96+266*j
   box(11,y,578,266,col)
   box(18,y+56,564,202,'#fefbf0',9)
   text(date,86,y+13,14,121,cream,500)
   text(title,122,y+37,27,211,cream,500)
   if(j){box(317,y+14,108,32,red,4);text('期間限定',371,y+30,21,97,cream)}
   dot(451,y+30,20,ink);text('税込',451,y+23,12,31,cream);text('価格',451,y+37,12,31,cream)
   text(cost+'円',528,y+30,30,89,j?ink:cream)
   for(let k=0;k<4;k++){
    const x=89+141*k,u=y+150
    c.save();c.translate(x,u);c.rotate(.63)
    box(-11,-73,51,101,'#22231c')
    c.restore()
    if(j){dot(x-33,u-59,32,j===1?'#1f7950':'#eabb29');text(labels[k],x-33,u-53,14,63)}
    c.save();c.translate(x,u);path('M-44 17Q-44 -6 -13 -40Q0 -51 15 -40Q51 4 43 21Q38 43 -25 36Q-46 35 -44 17','#dfca9e')
    for(let b=0;b<12;b++){
     const n=5+Math.floor(b>8?4:b*.67)
     for(let e=0;e<n;e++)dot((e-(n-1)/2)*8,b*6-36,5.8,(e+b)%3?'#ede5cc':'#fff2d6',5)
    }
    if(j||k)dot(0,3,19,[['','#cf643c','#9b6755','#b13226'],['#814833','#d48727','#895036','#bd4735'],['#d88552','#78452b','#bf4324','#b9885e']][j][k])
    c.restore()
    text(names[k],x,y+210,15,130)
   }
  }
 })
 zone(12,'#f7ebc9',()=>{
  text('Menu',288,59,73,265)
  text('メニュー',286,14,19,100)
  box(4,108,577,332,'#e5b73d')
  box(4,323,577,119,cream)
  text('ソイミートの',154,152,30,230,'#8d1e14')
  text('OKONOMIYAKI風',155,198,28,266)
  text('BURGER',151,238,38,202)
  for(let i=0;i<5;i++)dot(421,331-i*40,127-i*3,['#d18c31','#6f3319','#629230','#e2b548','#db983d'][i],i===4?53:29)
  for(let i=0;i<39;i++)dot(335+i*23%171,146+i*31%52,4,'#ffe8b7',2)
  text('¥1,300',497,406,40,146,red)
  box(4,447,577,410,'#9e351b')
  for(let j=0;j<2;j++){
   const x=149+287*j
   text('包みピザ',x-74,485,26,123,cream)
   box(x-8,472,139,28,cream,7)
   text(j?'ソイタコスソース':'ソイミートソース',x+60,486,14,132,red)
   box(x-133,519,269,301,cream)
   dot(x,699,114,'#c48135',59);dot(x+29,709,46,j?'#a3280c':'#963c18',37)
   text('¥700',x+70,792,24,95,red)
  }
 })
 zone(13,'#f5e8ce',()=>{
  for(let k=0;k<7;k++){
   const u=k*21+12
   dot(u,57+Math.sin(k)*13,25,red,11);dot(u,57+Math.sin(k)*13,22,cream,8)
   dot(680-u,57+Math.sin(k)*13,25,red,11);dot(680-u,57+Math.sin(k)*13,22,cream,8)
  }
  text('LAKANTO',339,80,62,370,'#9f1824',900)
  text('Food',313,152,43,138,'#a22518',500,'serif')
  text('お食事',431,152,21,82,red)
  box(3,214,673,492,'#a1151b')
  const labels=[
   ['瀬戸内フィッシュカツサンド','Setouchi Fish Katsu Sandwich','瀬戸内の小魚をふんだんに使用し、ラカント低糖質','万能すき焼のたれで味付けをした万博オリジナル','フィッシュカツサンドです。','1,400'],
   ['神戸牛メンチカツサンド','Kobe Beef Menchikatsu Sandwich','神戸牛100%のジュワっとメンチカツにラカント','低糖質万能すき焼のたれを合わせました。','','1,600'],
   ['関西だし巻きたまごサンド','Kansai Dashimaki Tamago Sandwich','ラカントアルロースブレンドを使用した','厚い出汁巻き卵をサンドしました。','','1,200']
  ]
  labels.forEach(([jp,en,l,m,n,cost],i)=>{
   const u=i*224+116
   box(u-110,215,220,199,'#bd7d41')
   loaf(u-22,346,1.19,i)
   text(jp,u,445,18,208,cream);text(en,u,474,13,208,cream,500,'serif')
   for(const [q,s]of [l,m,n].entries())text(s,u,500+q*17,11,207,cream,500)
   const enLines=[
    ['An umami-filled sandwich made from small-sized','fish from the Setouchi area.'],
    ['A juicy 100% Kobe beef minced cutlet in a Sukiyaki','sauce sweetened with Lakanto.'],
    ['Thick dashi-infused omelette roll sandwich made','with Lakanto Allulose Blend.']
   ]
   enLines[i].forEach((z,j)=>text(z,u,571+j*15,10,202,cream,500,'serif'))
   text('¥'+cost,u,654,39,170,cream,900);text('（税込）',u+86,665,11,40,cream)
   text('tax included',u+54,687,11,74,cream,500,'serif')
  })
 })
 zone(14,'#f1d4b8',()=>{
  for(let k=0;k<27;k++){
   const x=17+k*49%560,y=20+k*29%167
   dot(x,y,17,'#df9081',21)
   for(let r=0;r<4;r++)dot(x-9+6*r,y+4-r%2*8,2,cream)
  }
  text('Farm to table,',138,83,42,261,'#882d21',800,'serif')
  text('Table to farm.',138,130,42,261,'#882d21',800,'serif')
 })
 zone(15,'#8b1720',()=>{
  dot(68,86,59,'#fff6dc');text('ラカントS',339,80,71,413,cream,900)
  text('LAKANTO',336,142,22,256,cream)
 })
 zone(16,'#47251d',()=>{
  box(5,7,570,171,'#faf6ed')
  text('YABATON',292,70,65,465,'#37231e')
  fixed('NAGOYA',160,134,262,29,'#432c27')
 })
 zone(17,'#85bed1',()=>{
  text('CREMIA',207,117,76,343,blue,500,'serif')
  text('CREMIA',207,185,35,182,blue,500,'serif')
  path('M385 170L523 170L454 331Z','#cd8b43')
  for(let i=0;i<6;i++)dot(454+(i%2)*6,163-i*24,72-i*9,i%2?'#fbf0cf':'#fff7da',29)
 })
 zone(18,'#fbf0db',()=>{
  text('SARAYA',339,80,108,555,'#4e803d',600)
 })
 return a
}

// 運営者の1階平面。正面の左右端 (75,49) ↔ (119,330) を W05 の既存敷居に合わせる。
// 図面の奥行方向は正面の法線から約9度右へ向く。旧展示室の12mの壁は使わない。
const pi=Math.PI,turn=-Math.atan2(44,281),px=18.956/Math.hypot(44,281)
export function counterLocation(u,v){
 return [px*((v-49)*Math.cos(turn)-(u-75)*Math.sin(turn)),px*((u-75)*-Math.cos(turn)-(v-49)*Math.sin(turn))]
}
function labelSheet(S){
 const positions=[],uv=[],idx=[]
 function panel(i,x,y,z,a,w,h){
  const b=positions.length/3,C=Math.cos(a),D=Math.sin(a)
  const [l,t,r,s]=areas[i]
  for(const [u,v]of [[0,1],[1,1],[1,0],[0,0]]){
   positions.push(x+(u-.5)*w*C,y+(.5-v)*h,z-(u-.5)*w*D)
   uv.push((l+r*u)/2560,1-(t+s*v)/2048)
  }
  idx.push(b,b+1,b+2,b,b+2,b+3)
 }
 function end(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const tex=new T.Texture(),small=innerWidth<800||navigator.maxTouchPoints>1
  tex.anisotropy=small?4:8
  const mat=follow(S.light.material(10,tex,[1,1,1]),tex)
  mat.side=T.FrontSide
  // 高い位置の電飾と紙。柱の四面だけに動画表示面の輝度。
  mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    float foodScreen=step(U.x,.323)*step(.515,U.y)*step(U.y,.74);
    float fascia=step(.744,U.y);
    result=result*.24+base*vec3(.982,.947,.901)*(.58+.44*fascia+.41*foodScreen);
    if(any(isnan(result))`)
  const mesh=new T.Mesh(g,mat)
  mesh.name='宴のあかりと店頭の組版'
  const pos=S.world(9.476,2,0)
  let hi=0
  mesh.onBeforeRender=(renderer,scene,camera,geometry,material)=>{
   if(material!==mat)return
   const eye=camera.matrixWorld.elements
   const r=(eye[12]-pos[0])**2+(eye[13]-2)**2+(eye[14]-pos[2])**2
   const next=r<(hi===2?34*34:25*25)?2:1
   if(next===hi)return
   if(hi)tex.dispose()
   tex.image=counterPaper(next===1?.25:small?.75:1)
   hi=next
   fixedPrint(tex)
   tex.needsUpdate=true
  }
  S.g.add(mesh)
 }
 return {panel,end}
}
export function counterSigns(S,paint){
 const {panel,end}=labelSheet(S)
 function place(u,v,a){
  const [x,z]=counterLocation(u,v),A=turn+a,C=Math.cos(A),D=Math.sin(A)
  function coord(l,b){return [x+C*l+D*b,z-D*l+C*b]}
  function part(l,h,b,w,y,d,col,roll=0,fn=paint){
   const [X,Z]=coord(l,b)
   fn(X,h,Z,w,y,d,col,A,0,roll)
  }
  function print(i,l,h,b,w,y,r=.027,col=0x313034){
   const [X,Z]=coord(l,b)
   part(l,h,b-r*.5-.003,w+.032,y+.032,r,col)
   panel(i,X,h,Z,A,w,y)
  }
  return {part,print}
 }
 const black=0x252327,brown=0x674938,wood=0xb18c5e,milk=0xf5efdf
 // 左右の店頭は通路に向ける。5丁目だけ折れた奥壁。
 for(const [id,u,v,a,w]of [
  [1,181,112,.47,2.86],[2,236,103,pi/2,4.92],[3,312,103,pi/2,4.93],
  [4,389,103,pi/2,4.90],[5,444,130,.53,3.65],
  [5,461,193,0,5.23],[6,404,276,-pi/2,4.86],[7,327,276,-pi/2,4.91],
  [8,251,276,-pi/2,4.88],[9,175,276,-pi/2,4.90]
 ]){
  const {part,print}=place(u,v,a),roof=id===9?brown:id===6?milk:0xb5a899
  const base=[0,wood,0xdbc9ab,0xc9b69f,0x585351,0x987551,milk,0xf0e9dd,0xcab59e,0xa51d23][id]
  part(0,2.55,-1.34,w+.07,4.14,.1,id===9?0x8c1922:0xa39179)
  part(0,1.036,-.37,w,1.132,.74,base)
  part(0,1.598,-.33,w,.072,.89,milk)
  part(0,3.979,-.06,w,.956,.12,id===9?0x8b1b24:0x534940)
  part(0,3.51,-.407,w,.056,.76,milk)
  for(const s of [-1,1]){
   part(s*(w/2-.064),2.07,-.28,.128,3.2,.712,roof)
   part(s*w*.25,3.768,.069,Math.hypot(w*.5,.65),.138,.175,roof,-s*Math.atan2(.65,w*.5))
   part(s*w*.25,3.39,-.142,w*.41,.032,.073,0xffefca,0,S.lens)
  }
  const h=id===1?3.56:id===6||id===9?3.42:3.29
  const sw=[0,2.43,2.12,2.24,2.18,2.76,2.24,2.37,2.29,2.75][id]
  print(id-1,0,h,.225,sw,sw/(id===1?4:id===2?4.25:id===5?5.63:5.18),.114)
  if(id===1){
   part(0,3.106,.112,2.78,.084,.20,wood)
   for(let j=0;j<12;j++)part((j-5.5)*.215,2.99,.181,.027,.202,.028,black)
   print(10,.084,2.605,.203,2.45,.664,.012,wood)
   print(16,.08,1.176,.039,1.51,.436,.01,wood)
   for(let l=0;l<6;l++)part(-1.22+l*.15,2.246,-1.16,.063,1.5,.09,wood)
  }
  if(id===2){
   part(.327,2.674,-.519,2.95,.588,.03,0x921e24)
   print(14,0,1.052,.018,w-.24,.971,.01,base)
  }
  if(id===3){
   part(0,2.698,-.608,2.33,.657,.03,0xdc6919)
   print(12,-1.674,2.437,-.638,.777,1.155,.05)
   part(1.532,1.138,.69,.066,1.32,.07,black)
   print(12,1.532,1.69,.743,.781,1.131,.041,wood)
  }
  if(id===5){
   for(let k=0;k<3;k++){
    part(0,1.682+k*.241,-.235,w-.28,.042,.42,wood)
    for(let j=0;j<11;j++)part((j-5)*.294,1.802+k*.241,-.24,.263,.185,.295,[0x9c572e,0xe2cab0,0x964535,0xb0764c,0xf0ddc2][(k+j)%5])
   }
  }
  if(id===6){
   print(17,-1.382,2.517,-.87,1.093,.609,.059)
   print(17,1.343,2.517,-.87,1.093,.609,.059)
  }
  if(id===7)part(0,2.644,-.48,2.417,.617,.073,0x80172a)
  if(id===8){
   part(-1.058,1.152,.54,.041,1.362,.07,black)
   print(11,-1.058,1.757,.586,.683,1.049,.045)
  }
  if(id===9){
   print(13,.963,2.126,.035,.737,.856,.03,wood)
   print(15,.968,1.095,.026,.812,.374,.01,base)
   print(18,-1.22,1.194,.029,1.141,.319,.01,base)
   part(0,2.614,-.184,1.101,.743,.027,0x79191f)
   for(let s of [-1,1])part(s*.52,3.645,.046,.026,.563,.024,black)
  }
 }
 // 柱の正面に取り付けた二列。背面は板金と金具。手前の柱に複製しない。
 for(const u of [130,244,335,427])for(const v of [144,235]){
  const {part}=place(u,v,0)
  part(0,2.689,0,.337,4.398,.337,black)
  part(0,1.495,0,.403,1.54,.406,0x343235)
  if(u!==244&&u!==335)continue
  part(0,3.29,.26,.226,.188,.306,black)
  const {print}=place(u,v,v===144?.197:-.197)
  print(9,0,3.257,.452,1.606,.917,.081,0x131116)
 }
 end()
}
