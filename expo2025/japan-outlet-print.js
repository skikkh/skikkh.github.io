import {record,follow} from './ext-l-ink.js'
// 日本館 屋外公式ショップ。2棟の発色、各札の版、日英中の順は6月の来場記に合わせる。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'

// 6月21日掲載の正面と4つの接写。商品ごとの表示価格は当時の掲示の読み取り。
// 複数個に一つの税込表示が付く箇所は画像と同じ単位でまとめる。商品絵柄は収録しない。
const boards=[
 ['BE@RBRICK','#322e32',[
  [[90,'VCD',9900],[48,'100%',1980],[50,'400%',16500],[53,'100% + 400%',22000],[43,'5PCS SET',11000],[49,'Cedar 400%',220000]],
  [[114,'S/M/L/XL',4950,'T'],[85,'',3300,'袋']],
  [[52,'',4950,'帽子'],[141,'',3630,'袋']],
  [[45,'',2530,'下げ紐'],[85,'',2200,'布'],[65,'',1100,'布']],
  [[57,'',1320],[39,'',1100,'金具'],[81,'',3080,'ポーチ'],[69,'',2750,'丸']],
  [[79,'',6600,'傘'],[37,'',1100,'布'],[57,'',1650,'取手'],[41,'',2950,'筒']]
 ]],
 ['Japan pavilion','#ab916e',[
  [[78,'Ｔシャツ',3960,'T'],[68,'トートバッグ',2750,'袋'],[47,'ユニフォームキャップ',9350,'帽子'],[42,'ユニフォームハット',9350,'帽子']],
  [[65,'今治タオル',2200],[69,'泉州タオル',1650],[74,'今治タオルハンカチ',1320],[39,'キャップ',3960,'帽子']],
  [[45,'マチ付きポーチ',2970,'ポーチ'],[41,'フラットポーチ',2640,'ポーチ'],[39,'扇子',2750],[68,'晴雨兼用折畳み傘',6600,'傘']],
  [[53,'パビリオンキーホルダー',770],[42,'ボールペン',1110],[44,'リングノート',1100],[36,'ふせん',660],[36,'メモ帳',880],[40,'ポストカード 2P',550],[41,'クリアファイル',880]],
  [[58,'杉材 キーホルダー',1320],[70,'メッセージ キーホルダー',770],[53,'マグカップ',1650],[44,'畳コースター',1100],[43,'切手型シール',2750]],
  [[60,'ショルダーストラップ',1650],[46,'ストラップシート',770],[51,'だるま',2200],[38,'巾着',2200],[48,'風呂敷',2420],[39,'ロゴストラップ',1100]],
  [[45,'豆皿セット',2200],[59,'グラスセット',2970],[53,'箸',1100],[50,'お香',1320],[44,'冷却パック',1100]]
 ]],
 ['ドラえもん','#088ab4',[
  [[61,'Ｔシャツ 130cm',3960,'T'],[58,'S/M/L/XL',4400,'T'],[91,'トートバッグ M',3300,'袋']],
  [[38,'ソックス',2200],[47,'キーホルダー',1100],[41,'刺繍チャーム',1320],[103,'トートバッグ L',3630,'袋']],
  [[61,'フェイスタオル',2200],[46,'タオルハンカチ',1100],[49,'ミラー',1430],[47,'ぬいぐるみ',3960],[62,'マスコット キーホルダー',2640]],
  [[68,'スマホリング',1100],[58,'ピンバッチ',770],[49,'',880,'丸']],
  [[71,'マチ付ポーチ',3080,'ポーチ'],[67,'フラットポーチ',2750,'ポーチ'],[87,'ショルダーストラップ',2530]],
  [[39,'リングノート',1430],[42,'A5ノート',880],[36,'メモ帳',880],[38,'ふせん',770],[40,'ポストカード 2P',550],[34,'シール',880],[35,'シールセット',1320]],
  [[47,'クリアファイル',330],[44,'仕切り付',660],[56,'ボールペン',1110],[61,'ラバーコースター',1110],[48,'マグカップ',1650],[43,'クリアボトル',1650],[41,'タンブラー',2970]]
 ]],
 ['Algae × Hello Kitty','#306247',[
  [[58,'Ｔシャツ 130cm',3960,'T'],[58,'S/M/L/XL',4400,'T'],[41,'ソックス',2200],[37,'キーホルダー',550],[35,'ピンバッチ',770]],
  [[113,'トートバッグ L',3630,'袋'],[94,'トートバッグ M',3300,'袋']],
  [[69,'フェイスタオル',2200],[52,'タオルハンカチ',1100],[58,'バンダナハンカチ',1100],[58,'マスコット キーホルダー',2640],[45,'ぬいぐるみ',3960]],
  [[43,'刺繍チャーム',1320],[41,'スマホリング',1100],[58,'ショルダーストラップ',2750],[45,'ミラー',1430],[59,'フラットポーチ',2750,'ポーチ'],[61,'マチ付ポーチ',3080,'ポーチ']],
  [[52,'晴雨兼用折畳み傘',6600,'傘'],[51,'扇子',2750],[44,'ボールペン',1100],[52,'クリアファイル',660],[39,'リングノート',1430],[41,'A5ノート',880]],
  [[57,'シールセット',1320],[47,'シール',880],[55,'メモ帳',1100],[50,'メモ帳',880],[43,'ふせん',770]],
  [[43,'ポスター',1650],[53,'ポストカード',550],[45,'コースター',1100],[46,'マグカップ',1650],[53,'クリアボトル',1650],[45,'タンブラー',2970]]
 ]]
]

const W=2304,H=2048
const slots=[
 [4,4,704,1016],[718,4,704,1016],[4,1028,704,1016],[718,1028,704,1016],
 [1432,4,864,1450],[1432,1463,856,402],[1432,1878,244,114],[1689,1878,183,117],
 [1882,1878,172,69],[1882,1959,172,66],[2068,1878,224,158]
]
const paper='#fafaf5',ink='#1e1d20',jp='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif',zh='"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif'
function gfx(c){
 function fill(tone,x,y,w,h,r=0){
  c.fillStyle=tone
  if(!r)return c.fillRect(x,y,w,h)
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function text(t,x,y,px,w,col=ink,weight=600,font='Arial,'+jp,align='left'){
  if(!t)return
  c.save()
  c.font=weight+' '+px+'px '+font
  c.fillStyle=col;c.textBaseline='alphabetic';c.textAlign=align
  const measure=c.measureText(t).width
  c.translate(x,y);c.scale(w/Math.max(.1,measure),1);c.fillText(t,0,0)
  c.restore()
 }
 function poly(col,...p){
  c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
 }
 function disc(tone,x,y,r){
  c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function arc(col,x,y,r,lo,hi,w){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,lo,hi);c.stroke()
 }
 function line(col,w,...p){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.stroke()
 }
 return {text,fill,disc,poly,line,arc}
}

function warnings(c){
 const {text,fill,disc,poly,line,arc}=gfx(c)
 fill(paper,0,0,864,1450)
 text('Welcome to',28,102,65,391,ink,700)
 text('Japan Pavilion Official Shop',28,173,46,605,ink,700)
 // 日本館の館内版にある再入場の1項目は館外の板には無い。
 const block=(y,title,tw,rows,font)=>{
  text(title,22,y,34,tw,ink,700,font)
  for(const [i,[t,w]] of rows.entries()){
   const b=y+71+43.5*i
   disc(ink,30,b-9,2.8)
   text(t,42,b,25,w,ink,600,font)
  }
 }
 block(284,'日本館オフィシャルショップよりご案内',531,[
  ['お会計時は、スタッフの誘導に従い列に並んでお待ちください',600],
  ['混雑時には会計をお待ちいただく場合がございます',514],
  ['ショップ内は飲食禁止となります',344],
  ['安全と防犯上の観点から、カメラによる録画を行っております',613]
 ],jp)
 block(584,'Notes from the Japan Pavilion Official Shop',668,[
  ["Please follow the staff's instructions at the register and wait in line.",760],
  ['During busy periods, you may experience a wait at the register.',719],
  ['No food or drink is allowed in the shop.',460],
  ['For safety and security purposes, we are recording with cameras.',741]
 ],'Arial,sans-serif')
 block(915,'日本馆官方商店公告声明',331,[
  ['请听从工作人员引导，按照顺序排队结账',444],
  ['店内人流拥挤时请耐心等候',286],
  ['店内全面禁止饮食、拍照和录像',342],
  ['为保障顾客安全，店内设有监控摄像头',416]
 ],zh)
 text('皆さまの、ご理解とご協力をお願い申し上げます',222,1277,27,543,ink,600,jp)
 text('Thank you for your understanding and cooperation.',222,1325,25,601)
 text('感谢您的理解与配合',222,1374,27,225,ink,600,zh)
 // 左はハンバーガー、ストローとカップに赤斜線。右は黄色いCCTV。
 c.save();c.translate(697,390)
 disc('#fff',0,0,43)
 poly(ink,0,-14,26,-14,23,22,3,22);fill(ink,-2,-18,30,3)
 line(ink,3,13,-18,14,-28,22,-31)
 disc('#fff',-12,12,19)
 disc(ink,-13,11,16);fill('#fff',-32,10,35,19)
 fill(ink,-30,12,34,4,2);fill(ink,-29,18,32,6,3)
 arc('#b0192c',0,0,40.5,0,Math.PI*2,6)
 line('#fff',9,-28,28,28,-28);line('#b0192c',6,-28,28,28,-28)
 c.restore()
 c.save();c.translate(752,348)
 fill(ink,0,0,78,86,6);fill('#f4be15',3,19,72,63,2)
 text('CCTV',39,15,13,41,'#f7c31d',700,'Arial','center')
 for(let i=0;i<5;i++)poly(ink,4+14*i,82,11+14*i,82,17+14*i,74,10+14*i,74)
 poly(ink,10,43,50,27,64,34,57,46,23,57);disc(ink,18,49,8)
 arc('#f7be12',18,49,5,0,Math.PI*2,1.5);line(ink,6,39,49,48,61,58,59,68,57)
 fill(ink,63,50,6,17);c.restore()
}
// 個々の図の大きさを変え、価格の共用範囲を画面上で分ける。
const en={
 'Ｔシャツ':'T-shirt','トートバッグ':'Tote bag','ユニフォームキャップ':'Uniform cap','ユニフォームハット':'Uniform hat',
 '今治タオル':'Imabari towel','泉州タオル':'Sensyu towel','今治タオルハンカチ':'Imabari hand towel','キャップ':'Cap',
 'マチ付きポーチ':'Wide bottom pouch','マチ付ポーチ':'Wide bottom pouch','フラットポーチ':'Flat pouch','扇子':'Fan','晴雨兼用折畳み傘':'All-weather umbrella',
 'パビリオンキーホルダー':'Metallic Keychain','ボールペン':'Ballpoint pen','リングノート':'Ring notebook','ふせん':'Sticky note',
 'メモ帳':'Memo pad','ポストカード 2P':'Postcards set','クリアファイル':'L-shaped clear file',
 '杉材 キーホルダー':'CLT woody Key chain','メッセージ キーホルダー':'Pavilion message keychain','マグカップ':'Mug cup','畳コースター':'Coaster','切手型シール':'Ukiyoe Sticker',
 'ショルダーストラップ':'Shoulder strap','ストラップシート':'Strap sheet','だるま':'Daruma','巾着':'Purse','風呂敷':'Wrapper','ロゴストラップ':'Logo strap',
 '豆皿セット':'Mini plates set','グラスセット':'Glasses set','箸':'Chopsticks','お香':'Incense','冷却パック':'Cold pack',
 'Ｔシャツ 130cm':'T-shirt','トートバッグ M':'Tote bag M','ソックス':'Socks','キーホルダー':'Key chain','刺繍チャーム':'Embroidery charms','トートバッグ L':'Tote bag L',
 'フェイスタオル':'Face towel','タオルハンカチ':'hand towel','ミラー':'compact mirror','ぬいぐるみ':'stuffed toy','マスコット キーホルダー':'Mascot keychain',
 'スマホリング':'smartphone ring','ピンバッチ':'Pin badge','A5ノート':'Notebook','シール':'Stickers','シールセット':'Stickers set','仕切り付':'Multi pockets',
 'ラバーコースター':'Rubber coaster','クリアボトル':'Water bottle','タンブラー':'Vacuum bottle','バンダナハンカチ':'Bandana','ポスター':'Poster(A3)','コースター':'Coaster'
}

function art(c,id,name,pic,x,y,w,h,count){
 const {fill,poly,disc,line,arc}=gfx(c)
 const dark='#494549',clay='#aa9379',edge='#82776f',cream='#faf8ee',pale='#ddd7cd'
 const theme=[['#e1c48f','#8298a2','#d7b99b','#ac3929','#314977'],['#907e62','#b7a796','#c4bdad','#735844'],['#5a99bd','#ebd3bf','#ce8d82','#6788ac'],['#719465','#adc7a4','#6e8c6b','#b8c4c4']][id]
 const chosen=theme[(Math.round(x)+Math.round(y))%theme.length]
 const gap=w/count,size=Math.min(h,gap*.96)
 for(let j=0;j<count;j++){
  c.save()
  c.translate(x-w*.5+gap*(.5+j),y)
  c.scale(size/40,size/40)
  const col=count>1?(j%2?dark:cream):chosen
  c.strokeStyle=edge;c.lineWidth=.55
  function box(a,b,d,e,r=1){
   fill(col,a,b,d,e,r);c.beginPath();c.roundRect(a,b,d,e,r);c.strokeStyle=edge;c.lineWidth=.5;c.stroke()
  }
  function motif(z=0,v=0,g=1){
   c.save();c.translate(z,v);c.scale(g,g)
   const n=id===1?5:3
   for(let i=0;i<n;i++)for(let k=0;k<3;k++){
    const a=(i-(n-1)*.5)*3.9,b=(k-1)*3.9
    disc(theme[(i+k)%theme.length],a,b,id===1?.8:1.6)
    if(id!==1)disc(col===dark?clay:paper,a-.35,b-.3,.6)
   }
   c.restore()
  }
  if(pic==='T'||/Ｔシャツ|^S\/M/.test(name)){
   c.beginPath()
   c.moveTo(-7,-17);c.quadraticCurveTo(0,-11,7,-17)
   for(const [u,v]of [[15,-13],[21,-4],[13,-1],[11,-6],[11,18],[-11,18],[-11,-6],[-13,-1],[-21,-4],[-15,-13]])c.lineTo(u,v)
   c.closePath();c.fillStyle=col;c.fill();c.stroke();arc(dark,0,-18,6,.12,3.02,.8);motif(0,-4,.96)
  }else if(pic==='袋'||/トート/.test(name)){
   arc(edge,0,-5,7,Math.PI,Math.PI*2,.68)
   box(-15,-6,30,23);motif(0,4,.97)
  }else if(/帽子|キャップ|ハット/.test(name+pic)){
   disc(col,0,0,13);poly(col,-16,3,17,2,21,8,11,9,-1,6,-16,7);arc(edge,0,0,13,3.04,6.5,.5);motif(0,-5,.67)
  }else if(/傘/.test(name+pic)){
   for(let i=0;i<6;i++){
    const f=k=>[Math.cos(k*Math.PI/3)*15-3,Math.sin(k*Math.PI/3)*15]
    poly(i%2?paper:pale,-3,0,...f(i),...f(i+1))
    line(edge,.55,...f(i),...f(i+1));disc(chosen,...f(i),1)
   }
   line(edge,2,16,-11,16,17);line(dark,.6,16,-18,16,-11)
  }else if(/扇子/.test(name)){
   for(let z=-8;z<=8;z++)line(z%2?pale:chosen,1.7,0,10,19*Math.sin(.174*z),10-19*Math.cos(.174*z))
  }else if(/タンブラー|ボトル|マグカップ|グラス/.test(name)){
   if(/マグ/.test(name))arc(edge,9,0,6,-1.6,1.6,1.1)
   const tall=/ボトル|タンブラー/.test(name)
   box(-9,tall?-15:-11,19,tall?30:22,3);if(tall)fill(dark,-9,-16,19,5,1)
   motif()
  }else if(/キーホルダー|チャーム|ダルマ|だるま|マスコット|VCD|100%|400%|ぬいぐるみ|5PCS|HELLO|ドラえもん|BE@R/.test(name)){
   if(/キー|チャーム/.test(name))arc(chosen,0,-11,4.4,0,7,1.1)
   disc(chosen,0,-3,10);fill(chosen,-8,2,16,14,6);motif(0,3)
  }else if(/ペン|箸|ストラップ|下げ紐|お香/.test(name+pic)){
   c.rotate(-.24)
   for(let z=0;z<2;z++){
    fill(z?chosen:pale,-17,-5+z*7,34,3,1.4);fill(edge,-18,-5+z*7,3,3,1)
   }
  }else if(/ソックス/.test(name)){
   line(edge,11,-3,-14,-3,4,10,16);line(col,10,-3,-14,-3,4,10,16);motif(-3,-8,.76)
  }else if(/丸|鏡|ミラー|コースター|スマホ|ピンバ|皿/.test(pic+name)){
   disc(col,0,0,14);arc(edge,0,0,14,0,7,.5);motif()
  }else{
   if(/タオル|風呂敷|布/.test(name+pic))c.rotate(-.22)
   if(/ポーチ|タオル|コースター|布/.test(name+pic)){
    box(-17,-9,34,18,3);if(/ポーチ/.test(name))line(edge,.69,-17,-7,17,-7)
   }else{
    box(-12,-15,24,31)
    if(/ノート/.test(name))for(let i=-13;i<14;i+=2)fill(dark,-13,i,3,.8)
   }
   motif()
  }
  c.restore()
 }
}
function prices(c,n){
 const [title,col,rows]=boards[n]
 const {text,fill,line}=gfx(c)
 const center=(s,x,y,h,w,col=ink,bold=500)=>text(s,x,y,h,w,col,bold,'Arial,'+jp,'center')
 fill(col,0,0,704,1016)
 fill('#f9f6ef',24,n===0?20:64,656,n===0?923:879,25)
 if(n>0){
  center(title,352,n===1?38:46,n===2?36:35,[0,256,180,341][n],n===2?'#4775b1':'#fff',700)
  if(n===1)center('Expo 2025',352,55,14,76,'white',700)
  if(n===2)center(title,352,43,35,175,'#f7ddea',900)
 }
 center('Japan Pavilion Official Shop',352,988,30,472,'#fff',700)
 const tax=y=>'¥'+y.toLocaleString('en-US')+'(tax inc)'
 const edge=[
  [27,167,337,479,627,767,911],
  [76,211,345,459,586,697,806,912],
  [76,202,327,451,544,654,783,913],
  [76,209,336,463,578,711,804,913]
 ][n]
 for(const [j,row]of rows.entries()){
  const top=edge[j],bottom=edge[j+1]
  if(!n&&!j){
   // トップ3枠はそれぞれ価格がある。下の衣類は色違いをまとめて一つの価格。
   const names=['ドラえもん','BE@RBRICK','HELLO KITTY']
   for(let g=0;g<3;g++){
    const x=82+g*93
    center(names[g],x,59,11.3,68,'#655f59',800)
    art(c,n,names[g],'',x,93,76,55,1)
    center('Japan pavilion VCD '+['DORAEMON','BE@RBRICK','HELLO KITTY'][g],x,131,5.5,84)
    center(tax(row[0][2]),x,145,8.9,61)
    line('#a19d91',.44,x+46,35,x+46,155)
   }
   for(let g=1;g<6;g++){
    const x=344+(g-1)*71,item=row[g]
    center('Japan pavilion '+(g===3?'Manekineko':g===4?'Element':item[1]),x,48,6.1,66)
    if(g===3||g===4)center(item[1],x,57,6,37)
    art(c,n,item[1],'',x,g===1||g===4?115:92,66,g===1?30:76,g===4?5:g===3?2:1)
    center(tax(item[2]),x,144,8.2,62)
   }
   line('#636363',1.55,42,162,665,162)
   center(title,355,202,29,154,'#284b78',900);center(title,351,199,29,154,'#be342d',900)
   continue
  }
  let u=35
  const mul=634/row.reduce((a,x)=>a+x[0],0)
  for(const [l,raw,price,pic=''] of row){
   const w=l*mul,x=u+w*.5
   u+=w
   const name=raw
   const eng=en[name]||''
   const cap=eng?42:name?31:19
   const lo=top+(!n&&j===1?35:1),h=bottom-lo-cap-5
   const count=pic==='T'?(!n?6:2):pic==='袋'?(!n?6:2):/丸|布|ポーチ|マグカップ|ボトル|ソックス|グラス|豆皿/.test(name+pic)?2:/マスコット|ぬいぐるみ/.test(name)&&n===3?3:1
   art(c,n,name,pic,x,lo+h*.5,w-5,Math.max(24,h),count)
   let label=name
   if(name==='Ｔシャツ 130cm')label='Ｔシャツ'
   const sx=s=>[...s].reduce((a,q)=>a+(q.charCodeAt(0)>255?1:.54),0)
   const narrow=w-5
   if(eng){
    center(label,x,bottom-30,12.9,Math.min(narrow,sx(label)*12.35))
    center(eng,x,bottom-17.5,12.6,Math.min(narrow,sx(eng)*12.6))
   }else if(label)center(label,x,bottom-18,12.3,Math.min(narrow,sx(label)*12.8))
   const notes=(name.includes('130cm')?'130cm ':!/トートバッグ [LM]/.test(name)?'':'White, Black ')+tax(price)
   center(notes,x,bottom-3.2,14.2,Math.min(narrow,7.05*sx(notes)*1.94))
  }
 }
 center('©Japan Pavilion Expo2025',n===2?468:482,933,8.7,112)
 if(n===2)center('©Fujiko-Pro',591,933,8.7,59)
 if(n===0)center('© 2025 MEDICOM TOY',603,933,8.6,89)
}
export function outletArt(scale){
 const canvas=document.createElement('canvas')
 canvas.width=W*scale;canvas.height=H*scale
 const c=record(canvas),{text,fill}=gfx(c)
 c.scale(scale,scale)
 for(const [i,[x,y,w,h]]of slots.entries()){
  c.save();c.translate(x,y)
  c.beginPath();c.rect(0,0,w,h);c.clip()
  if(i<4)prices(c,i)
  if(i===4)warnings(c)
  if(i===5){
   text('Japan Pavilion',14,122,127,820,'#fff',700)
   text('Official Shop',14,256,128,762,'#fff',700)
   text('日本館公式ショップ',14,372,79,599,'#fff',700)
  }
  if(i===6||i===7){
   fill(i===6?'#303b7c':'#a42e31',0,0,w,h)
   text(i===6?'入口':'出口',w/2,64,58,113,'white',700,jp,'center')
   text(i===6?'Entrance':'Exit',w/2,105,37,i===6?210:74,'white',700,'Arial','center')
  }
  if(i===8||i===9){
   fill('#faf9f2',0,0,w,h)
   text('open',w/2,47,52,133,ink,600,'Arial','center')
  }
  if(i===10){
   fill('#fafaf8',0,0,w,h)
   text('Welcome to',12,66,24,115,ink,700)
   text('Japan Pavilion Official Shop',12,91,17,199)
  }
  c.restore()
 }
 return canvas
}

export function japanOutletPrint(light,orders){
 const p=[],v=[],index=[],bounds=new T.Box3(),panes=[],point=new T.Vector3()
 for(const [j,list]of orders){
  const [x,y,w,h]=slots[j],base=p.length/3
  const box=new T.Box3()
  for(const [i,a]of list.entries()){
   box.expandByPoint(point.fromArray(a));p.push(...a)
   v.push((x+(i===1||i===2?w-1.75:1.75))/W,1-(y+(i<2?h-1.75:1.75))/H)
  }
  bounds.union(box);panes.push(box)
  index.push(base,base+1,base+2,base+2,base+3,base)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(v,2))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture()
 const m=new T.ShaderMaterial({
  uniforms:{...light.uniforms,jpOutlet:{value:tex}},
  side:T.FrontSide,vertexShader:vert,
  fragmentShader:varying+air+`
   uniform sampler2D jpOutlet;
   uniform float captureFloor;
   void main(){
    vec4 t=texture2D(jpOutlet,U);
    if(P.y<captureFloor||t.a<.41)discard;
    gl_FragColor=vec4(haze(t.rgb*mix(.99,.83,max(night,after)),P),1.);
   }`
 })
 const compact=innerWidth<800||navigator.maxTouchPoints>1
 const face=new T.Mesh(g,m)
 face.name='E10 公式ショップの三言語と四つの価格表'
 follow(m,tex)
 m.addEventListener('dispose',()=>tex.dispose())
 face.userData.group=46
 let state=0
 face.onBeforeRender=(_r,_s,camera,_g,active)=>{
  if(active!==m)return
  point.setFromMatrixPosition(camera.matrixWorld)
  const reach=state===2?4.85:3.6
  const level=bounds.distanceToPoint(point)<reach&&panes.some(b=>b.distanceToPoint(point)<reach)?2:1
  if(level===state)return
  if(state)tex.dispose()
  tex.image=outletArt(level===1?.25:compact?.75:1)
  tex.anisotropy=compact?4:8
  tex.needsUpdate=true
  state=level
 }
 return face
}
