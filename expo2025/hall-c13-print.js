// C13 スペイン館の印刷面・映像の文字。会期中の写真で読めた文と行組みだけを描く。
// 出典は 調査/返却/出典と照合.md。読めない解説は行の位置と濃淡に留め、文を作らない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
const JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
const LATIN='"Barlow Condensed","Roboto Condensed","Arial Narrow",Arial,'+JP
export const pirates=['2012年、米国の裁判所の画期的な判決','により50万枚の硬貨を取り戻すための権','利がスペインに認められました。これらの','硬貨は1804年にイギリス軍によってジブ','ラルタル海峡で沈没させられた「ヌエスト','ラ・セニョーラ・デ・ラス・メルセデス」号の','貴重な積荷でした。こうして、難破船を略','奪し、沈没船の調査を妨げていたトレジャー','ハンター会社のオデッセイの主張が拒否','されました。この判決は大変重要な先例と','なり、スペインは国際的な水中遺産保護','の最前線に立つことになります。アイズナー','賞を受賞した漫画家パコ・ロカや米国アカ','デミー賞受賞監督アレハンドロ・アメナバ','ルなどのクリエーターがこの出来事に着','想を得ています。この物語は、私たちの相','互に複雑に絡み合った世界を理解するた','めに、必要不可欠な知識の源を保存する','べく日々働いている人々を称えています。','スペインは、「ヌエストラ・セニョーラ・デ・ラ','ス・メルセデス」号の宝物を保護するだけ','ではなく、それを展示し、さらには、このス','トーリーが結び合わせるラテンアメリカ諸','国とそれを共有するために多大の努力を','払ってきました。']
const piratesEN=['In 2012, a landmark ruling by a U.S. court affirmed Spain’s','right to reclaim the priceless cargo of 500,000 coins that','were aboard the ship Nuestra Señora de las Mercedes,','which was sunk by the British in 1804 in the waters of the','Strait of Gibraltar. In the ruling, the U.S. court denied','the request from the American treasure-hunting company','Odyssey, which had plundered the wreck and blocked','further study of the sunken ship. This ruling established an','important precedent, positioning Spain as a leader in the','protection of international underwater heritage, and has','inspired creators like Eisner Award-winning comic artist','Paco Roca and Oscar-winning director Alejandro Amenábar.','The story of this effort recognises the men and women who','work every day to conserve a source of knowledge essential','to understanding the complexity of our interrelated world.','Spain has made a great effort not only to preserve the','treasure of Nuestra Señora de las Mercedes but also to','display it and share it with the Latin American countries','that are connected to this story.']
const discs={
 rescueJP:{title:'救助',jp:1,lines:['1609年、ガレオン船「サン・フランシスコ号」が、','千葉県御宿沖で難破しました。この船は、黒潮の','流れに沿って航行した「マニラ・ガレオン」として知','られる交易路を航行中でした。村の住民、特に','伝統的な漁師である海女たちのおかげで、乗','客と乗組員の大半が救助されました。']},
 rescueEN:{title:'SALVATION',lines:['In 1609, the galleon San Francisco,','which was part of the trade route known as','the Manila Galleon and followed the Kuroshio','Current, was wrecked off the coast of Onjuku','in Chiba Prefecture. The intervention of the','villagers, especially the ama, the traditional','fisherwomen, helped save the majority','of the passengers and crew.']},
 rescueES:{title:'SALVACIÓN',lines:['En 1609, el galeón San Francisco que formaba','parte de la ruta comercial conocida como Galeón','de Manila, seguía la corriente de Kuroshio y','naufragó frente a las costas de Onjuku, en la','prefectura de Chiba. La intervención de los','habitantes del pueblo, especialmente las','ama, las pescadoras tradicionales,','permitió salvar a la mayoría de los','pasajeros y la tripulación.']},
 legacyJP:{title:'遺産',jp:1,lines:['この使節団は、慶長遣欧使節として知られ、日本','とヨーロッパの最初の外交関係を築くことになりまし','た。現在、スペインには700人近い人が「日本」を意','味するスペイン語「ハポン」の姓を名乗り、その多','くが使節団を受け入れた町、コリア・デル・リオに','住んでいます。彼らは、かつての両文化の出','会いの記憶を今日に伝え、今なお語り合','うべきことの多い二国の関係をつ','なぎ続けています。']},
 legacyEN:{title:'LEGACY',lines:['The Keicho mission, as this delegation was known,','was the first Japanese diplomatic relationship','with Europe. Today, nearly seven hundred people','in Spain live mainly in the town that welcomed','the delegation, Coria del Rio, and not only carry the','surname Japón but also keep the memory of','that cultural encounter alive. Japan and','Spain remain two countries that still','have much to share.']}
}
const bands={
 sinking:['沈没','SINKING','HUNDIMIENTO','#1d9467','#e9bd70','#ef9f82'],
 pirates:['海賊','PIRATES','PIRATAS','#d8232a','#f0a17f','#e4d468'],
 owner:['所有者の確認','IDENTIFICATION','IDENTIFICACIÓN','#3c99b0','#8ccba8','#e4d468'],
 trial:['裁判','LEGAL TRIAL','JUICIO','#e2383c','#38b489','#f4ae93'],
 proof:['証拠','TESTS','PRUEBAS','#27a077','#f0a17f','#dfe07c'],
 victory:['勝利！','VICTORY!','¡VICTORIA!','#3a93a9','#d8232a','#f0a17f'],
 treasure:['宝物','TREASURE','TESORO','#219a68','#7cc6a2','#e6d368'],
 back:['返還','RETURN','RETORNO','#d9262c','#3a9db2','#a8d8b4']
}
// TV画面の状態は Archexist の会期写真 12 と 2025-09-23 15:05 の写真に写る文字。
const cards=[['SPAIN','IS','ROOTS',1],['スペイン','は','太陽'],['ESPAÑA','ES','JALEO'],['ESPAÑA','ES','COLOR'],['スペイン','は','ガウディ',1],['SPAIN','IS','A SONG'],['SPAIN','IS','THE SEA']]
const drift=[['CURRENTS THAT LEAD US TO THE FUTURE'],['CORRIENTES QUE NOS LLEVAN AL FUTURO'],['私たちを未来へ導く流れ'],['REDUCIR EMISIONES,','RETO TRANSPORTE GLOBAL'],['CO₂排出量削減','グローバル輸送の課題'],['KUROSHIO MEETING'],['LAS ALGAS'],['HEREDEROS','ENCUENTRO'],['SPAIN'],['ESPAÑA','LÍDER ENERGÍAS RENOVABLES']]
export const postcardCount=24
function regions(){
 const list=[]
 const add=(name,w,h,draw)=>list.push({name,w,h,draw})
 return {list,add}
}
function stroke(c,pts,color,w,close=false){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
 c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()
}
function fill(c,pts,color){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(c,x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
function text(c,t,x,y,size,color,{align='center',weight=600,max,font=LATIN}={}){
 c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic'
 if(max)c.fillText(t,x,y,max);else c.fillText(t,x,y)
}
function wave(c,x,y,w,color){
 c.beginPath();c.moveTo(x-w/2,y+w*.08);c.bezierCurveTo(x-w*.2,y-w*.28,x+w*.18,y+w*.3,x+w/2,y-w*.1)
 c.strokeStyle=color;c.lineWidth=w*.1;c.lineCap='round';c.stroke()
}
let seed=1
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
// 判読できない本文。写真の行数と行長を残す。
function density(c,x,y,w,n,step,color){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
 for(let i=0;i<n;i++){
  const end=i===n-1?w*.62:w*(.93+.07*random())
  for(let j=0;j<end;j+=step*.62)if(random()>.12)void[c,x+j,y+i*step,step*.4*(0.6+.4*random()),step*.34,color]
 }
}
function turbine(c,x,y,h,color,w=3,a=0){
 fill(c,[[x-h*.018,y],[x+h*.018,y],[x+h*.01,y-h],[x-h*.01,y-h]],color)
 for(let k=0;k<3;k++){const t=a+k*Math.PI*2/3-Math.PI/2;stroke(c,[[x,y-h],[x+Math.cos(t)*h*.54,y-h+Math.sin(t)*h*.54]],color,w)}
}
// 世界の海陸。経緯度の概形で、球の海流を遮る黒い陸として使う。
export const land=[
 [[-168,66],[-156,71],[-128,70],[-95,72],[-82,68],[-94,59],[-80,52],[-79,62],[-65,59],[-56,52],[-66,45],[-75,38],[-81,31],[-81,25],[-85,30],[-97,27],[-97,21],[-90,21],[-87,16],[-83,10],[-79,8],[-86,12],[-95,16],[-106,22],[-114,31],[-124,40],[-124,48],[-134,57],[-152,59],[-165,55]],
 [[-78,8],[-62,10],[-51,3],[-35,-6],[-39,-17],[-48,-26],[-57,-37],[-66,-44],[-68,-54],[-75,-50],[-72,-32],[-70,-18],[-81,-5]],
 [[-17,15],[-16,23],[-6,35],[10,37],[20,31],[33,31],[43,12],[51,11],[40,-4],[40,-16],[32,-28],[19,-35],[12,-17],[9,3],[-7,4]],
 [[-9,37],[-9,43],[-1,44],[-4,48],[4,52],[9,57],[5,60],[14,68],[28,71],[42,67],[68,69],[100,77],[140,73],[179,69],[178,63],[163,59],[156,51],[143,59],[135,54],[141,47],[130,42],[126,34],[121,40],[122,30],[110,20],[106,10],[100,14],[104,1],[98,9],[91,22],[80,15],[77,8],[72,20],[57,26],[59,22],[45,13],[35,28],[36,36],[27,37],[22,37],[12,44],[16,39],[8,44],[0,40],[-5,36]],
 [[130,31],[132,34],[138,34],[141,36],[142,43],[145,44],[141,45],[139,38],[133,35.5]],
 [[114,-22],[115,-34],[131,-32],[140,-38],[150,-37],[153,-27],[146,-19],[142,-11],[136,-12],[130,-12]],
 [[131,-1],[141,-3],[150,-10],[141,-9],[133,-4]],[[109,1],[117,7],[118,1],[115,-4],[110,-3]],[[95,5],[106,-6],[101,-1]],
 [[173,-35],[178,-38],[172,-44],[167,-46],[173,-41]],[[-54,60],[-43,60],[-20,71],[-32,83],[-60,82],[-70,77]],[[44,-25],[50,-15],[47,-25]],[[-5,50],[1,52],[-3,58],[-5,55]],[[120,18],[122,14],[126,7],[121,14]],[[121,25],[122,24],[120,22]]
]
function draws(){
 const {list,add}=regions()
 const intro=(name,color,title,lines,jp)=>add(name,340,1040,c=>{
  rect(c,0,0,340,1040,color)
  const pink='#f3d9cf'
  if(jp){
   text(c,title[0],170,150,36,pink,{weight:600,font:JP});wave(c,170,186,46,pink)
   lines.forEach((t,i)=>text(c,t,36,240+i*21.6,14.6,pink,{align:'left',weight:500,max:268,font:JP}))
  }else{
   title.forEach((t,i)=>text(c,t,170,118+i*36,32,pink,{weight:700}));wave(c,170,186,46,pink)
   if(lines)lines.forEach((t,i)=>text(c,t,30,222+i*16.5,13,pink,{align:'left',weight:400,max:280}))
   else density(c,30,212,280,17,16.5,'rgba(243,217,207,.72)')
  }
 })
 intro('introJP','#1f8a68',['海賊物語'],pirates,1)
 intro('introEN','#3d7d9b',['A STORY','OF PIRATES'],piratesEN)
 intro('introES','#38a3ad',['UNA HISTORIA','DE PIRATAS'])
 for(const [k,[jp,en,es,a,b,d]] of Object.entries(bands))add('band-'+k,170,720,c=>{
  rect(c,0,0,170,720,a);rect(c,84,0,46,720,b);rect(c,128,0,42,720,d)
  Array.from(jp).forEach((s,i)=>text(c,s,42,108+i*66,58,'#f3e6d8',{weight:600,font:JP}))
  for(const [t,x,y,s,ink] of [[en,96,54,34,'#22283b'],[es,138,120,31,k==='trial'||k==='proof'||k==='owner'||k==='pirates'||k==='back'||k==='victory'?'#e0523e':'#a44a35']]){
   c.save();c.translate(x,y);c.rotate(Math.PI/2);text(c,t,0,0,s,ink,{align:'left',weight:700,max:520});c.restore()
  }
 })
 // 漫画の絵は転写せず、写真で確認した枠割り・色面・主要な形だけを簡略化する。
 add('comicPirates',250,720,c=>{
  rect(c,0,0,250,720,'#e9e8ea')
  rect(c,16,16,218,178,'#4d5061');fill(c,[[44,80],[78,64],[84,100],[190,96],[182,136],[64,144]],'#2e3140');rect(c,112,46,56,42,'#777a86');rect(c,122,30,34,16,'#8d9099')
  for(let i=0;i<9;i++)stroke(c,[[16,140+i*6],[72,134+i*6],[132,144+i*5],[234,136+i*6]],'rgba(178,184,200,.45)',2)
  rect(c,18,20,58,22,'#eceae4');text(c,'EN ALGÚN LUGAR DEL',47,30,6,'#252733',{max:52});text(c,'ESTRECHO DE GIBRALTAR. 2007.',47,38,6,'#252733',{max:54})
  rect(c,16,202,218,100,'#73875b')
  for(const [x,y,r,k] of [[66,250,15,'#c5916d'],[112,232,11,'#c08d69'],[148,236,13,'#cc9a78'],[190,222,13,'#d5a986']]){oval(c,x,y,r*.8,r,k);fill(c,[[x-r*1.7,302],[x-r*1.3,y+r+4],[x+r*1.3,y+r+4],[x+r*1.7,302]],'#3f7a77');rect(c,x-r,y-r*1.1,r*2,r*.6,r===13?'#b5b3a7':'#2a2726')}
  rect(c,18,238,36,62,'#22242b');oval(c,100,216,36,11,'#efede6');text(c,'EL SONAR LO HA DETECTADO',100,215,6,'#222',{max:62});text(c,'HACE UN MOMENTO.',100,222,6,'#222')
  rect(c,16,308,106,106,'#7c9165');oval(c,90,338,11,14,'#d5a986');oval(c,42,346,10,13,'#c08d69');fill(c,[[60,414],[70,356],[112,356],[122,414]],'#3f7a77');fill(c,[[56,384],[82,372],[108,402],[70,412]],'#d8cdb0')
  rect(c,128,308,106,48,'#cdbd86');fill(c,[[128,308],[190,308],[176,326],[146,322]],'#7eb6b5');oval(c,150,342,12,9,'#c08d69');rect(c,186,326,30,26,'#eceae4')
  rect(c,128,362,106,52,'#677f5b');oval(c,198,386,9,12,'#cc9a78');rect(c,190,372,17,6,'#b2342d');oval(c,164,374,28,10,'#efede6');text(c,'CABALLEROS... UNA',164,373,5.6,'#222');text(c,'POSIBILIDAD ENTRE UN MILLÓN...',164,380,5.6,'#222',{max:48})
  rect(c,16,420,218,82,'#4a4e60');fill(c,[[92,430],[110,428],[128,470],[114,486],[100,466]],'#25293a');for(let i=0;i<8;i++)stroke(c,[[16,430+i*9],[90,436+i*8],[234,428+i*9]],'rgba(170,176,196,.28)',1.4)
  oval(c,154,428,24,7,'#efede6');text(c,'...Y SIN EMBARGO...',154,430,5.6,'#222');oval(c,184,450,24,12,'#efede6');text(c,'¡EL CISNE NEGRO',184,449,5.6,'#222');text(c,'ES NUESTRO!',184,456,5.6,'#222')
  comicNote(c,510,'海賊',['トレジャーハンター会社「Ithaca（イ','サカ）」、現代の海賊たちは、難破','船を発見して遺跡を破壊するテク','ニックを使って略奪しますが、その','遺跡に敬意を払うことは全くありま','せん。彼らの唯一の関心は、財宝','を手に入れることと、そのイメージ','で利益を得る事だけなのです。'],'Pirates',['The treasure-hunting company Ithaca, a modern-day','pirate, finds and plunders the wreck using techniques','that destroy the archaeological site, showing no respect','for the remains found there. Their sole focus is to seize','the treasure and to capitalize on the publicity.'],'Piratas')
 })
 add('comicOwner',250,720,c=>{
  rect(c,0,0,250,720,'#e9e8ea')
  rect(c,16,16,218,116,'#8a5b40');rect(c,16,16,218,58,'#6d4632');for(let i=0;i<20;i++)rect(c,20+i*10.6,30,6,28,i%3?'#a87652':'#4e3325')
  rect(c,88,84,86,12,'#4a3428');rect(c,130,60,20,20,'#e2e3dc');oval(c,66,74,8,10,'#d5a07a');fill(c,[[48,124],[56,86],[80,88],[92,124]],'#57372a');fill(c,[[196,124],[200,58],[218,58],[222,124]],'#3c2a25')
  oval(c,78,32,22,8,'#efede6');text(c,'LO QUE HACE ESE',78,31,5.4,'#222');text(c,'ITHACA ES EXPOLIAR',78,37,5.4,'#222');oval(c,128,44,30,12,'#efede6');text(c,'HA EXPOLIADO SIN ESCRÚPULOS',128,42,5,'#222',{max:52});text(c,'DOCENAS DE YACIMIENTOS EN TODO EL MUNDO.',128,49,5,'#222',{max:54});oval(c,176,34,17,8,'#efede6');text(c,'¡Y ES PELIGROSO!',176,36,5.4,'#222',{max:30})
  const cell=[[16,140,70,104,'#c9ab6d'],[90,140,72,104,'#8fa59c'],[166,140,68,104,'#8fa59c'],[16,250,70,100,'#53667d'],[90,250,72,100,'#8a5b40'],[166,250,68,100,'#8a5b40'],[16,356,70,104,'#8fa59c'],[90,356,72,104,'#8a5b40'],[166,356,68,104,'#8a5b40']]
  for(const [x,y,w,h,k] of cell)rect(c,x,y,w,h,k)
  fill(c,[[44,150],[84,146],[86,204],[62,212],[46,190]],'#e0ca90');text(c,'ESPAÑA',66,156,8,'#4a3a22')
  for(let i=0;i<12;i++){const a=i*Math.PI/6;stroke(c,[[62,196],[62+Math.cos(a)*22,196+Math.sin(a)*22]],'#6d5a35',.8)}
  fill(c,[[118,190],[122,166],[140,164],[146,196],[130,210]],'#c04a37');fill(c,[[94,202],[126,202],[120,212],[98,212]],'#3a3a40')
  text(c,'?',200,186,46,'#26282d',{weight:800});fill(c,[[172,200],[226,200],[218,214],[180,214]],'#3a3a40')
  fill(c,[[26,300],[44,286],[60,292],[78,270],[74,320],[46,330]],'#22283a')
  for(const [x,y] of [[126,304],[206,306],[126,412],[206,412]]){oval(c,x,y,8,11,'#d5a07a');fill(c,[[x-18,y+38],[x-14,y+12],[x+14,y+12],[x+18,y+38]],'#5b3a2c')}
  for(const [x,y,t] of [[122,264,'¿Y TÚ CREES QUE POR FIN HAN'],[200,266,'NO PUEDO SABERLO, TENDRÍAN QUE'],[122,370,'¿500 MILLONES?'],[200,374,'NO PODEMOS AÚN. PERO HAY INDICIOS.']]){oval(c,x,y,30,9,'#efede6');text(c,t,x,y+2,4.8,'#222',{max:52})}
  text(c,'?',34,424,30,'#b2342d',{weight:800});stroke(c,[[52,440],[52,392],[34,396],[70,388]],'#8d6d33',3);oval(c,72,424,9,10,'#b38d45')
  comicNote(c,470,'所有者の確認',['スペイン政府当局は、専門家や海','事史愛好家の協力を得て、コード','名「ブラックスワン」と称する所有者','不明の船がスペイン国籍であるこ','とを突き止めました。その後、その','船がラ・メルセ号であることが確認','されました。'],'Identification',['Spanish government officials, with the help of experts','and naval history enthusiasts, discovered that the','unidentified ship, codenamed Black Swan, was of','Spanish origin. Later, they are able to determine that','it is, in fact, La Merced.'],'Identificación')
 })
 add('comicSinking',250,720,c=>{
  rect(c,0,0,250,720,'#e6cb8d');c.strokeStyle='#8f6a2c';c.lineWidth=7;c.strokeRect(20,20,210,306)
  oval(c,125,118,74,84,'#b98f45');oval(c,125,116,66,76,'#a8c4c4');fill(c,[[72,140],[178,132],[164,164],[88,166]],'#4b3524')
  for(const [x,h] of [[96,64],[124,78],[150,62]]){stroke(c,[[x,146],[x,146-h]],'#4b3524',3);fill(c,[[x-15,136-h*.1],[x+14,134-h*.1],[x+11,142-h*.86],[x-11,142-h*.86]],'#eee3c8')}
  fill(c,[[62,44],[78,58],[72,150],[54,162]],'#c33226');fill(c,[[66,72],[76,78],[73,122],[60,126]],'#e7b43a')
  oval(c,125,206,25,25,'#d2622d');oval(c,125,202,10,12,'#e0ac85');oval(c,82,206,13,16,'#ead9ae');oval(c,168,206,13,16,'#ead9ae')
  text(c,'EL HUNDIMIENTO DE',125,256,11,'#5c452a',{weight:500});text(c,'La Merced',125,286,30,'#332617',{font:'"Snell Roundhand","Brush Script MT",cursive',weight:500})
  density(c,48,296,154,4,5,'rgba(70,52,30,.7)')
  rect(c,20,338,88,122,'#20212f');text(c,'沈没',32,382,12,'#e9e4da',{align:'left',font:JP});density(c,32,392,66,8,7,'rgba(225,222,215,.75)')
  rect(c,114,338,116,58,'#20212f');text(c,'Sinking',124,354,8,'#e9e4da',{align:'left'});density(c,124,362,94,5,5.4,'rgba(225,222,215,.7)')
  rect(c,114,402,116,58,'#20212f');text(c,'Hundimiento',124,418,8,'#e9e4da',{align:'left'});density(c,124,426,94,5,5.4,'rgba(225,222,215,.7)')
  density(c,58,474,140,3,8,'rgba(70,52,30,.7)');density(c,58,506,140,2,8,'rgba(70,52,30,.7)');density(c,58,536,146,4,5,'rgba(70,52,30,.55)');density(c,58,566,146,3,5,'rgba(70,52,30,.55)')
 })
 for(const [k,{title,lines,jp}] of Object.entries(discs))add(k,440,440,c=>{
  oval(c,220,220,219,219,'#d9dcc0');oval(c,220,220,196,196,'#e3e5cb')
  wave(c,220,56,52,jp?'#2a2d2b':'#1d7f74');text(c,title,220,jp?112:104,jp?38:27,jp?'#2a2d2b':'#1d7f74',{weight:700,font:jp?JP:LATIN})
  const y0=jp?158:140,step=jp?27:25
  lines.forEach((t,i)=>{const y=y0+i*step,half=Math.sqrt(Math.max(1,205*205-(y-220)**2));text(c,t,220,y,jp?17.5:16.5,jp?'#2a2d2b':'#2c6f6a',{weight:500,max:half*1.92,font:jp?JP:LATIN})})
 })
 add('discPlain',220,220,c=>{oval(c,110,110,109,109,'#d9dcc0');oval(c,110,110,98,98,'#e3e5cb');wave(c,110,34,28,'#1d7f74');density(c,46,66,128,8,12,'rgba(44,111,106,.62)')})
 add('demosath',760,600,c=>{
  rect(c,0,0,760,600,'#07080d')
  turbineLines(c,420,150)
  text(c,'サイテック社製浮体式洋上風力発電設備DemoSATH',40,300,25,'#f1f2f4',{align:'left',weight:500,font:JP,max:560})
  text(c,'· DEMOSATH WIND TURBINE BY SAITEC',40,338,34,'#8fdcf5',{align:'left',weight:700,max:640})
  ;[['DemoSATHは、送電網に接続されるスペイン初','の浮体式洋上風力発電設備で、2500世帯分の','発電能力があります。サイテック・オフショア・テ','クノロジー社（Saitec Offshore Techonolgies）','がドイツのRWE社と関西電力株式会社と共同で','開発。出力2メガワットで、バスク地方の沿岸か','ら約3km沖に位置しています。また、このプロ','ジェクトでは環境への影響を分析する他、生物','多様性を促進する活動を推進しています。'],
    ['DemoSATH is the first floating sea wind turbine','connected to the Spanish network. It is able to','generate energy for 2,500 homes. Developed','by Saitec Offshore Technologies in collaboration','with RWE and The Kansai Electric Power Co. Inc.,','it has 2 MW of power output, and it is located','2 miles from the Basque coast. The project also','analyses environmental impact and promotes','activities to foster biodiversity.'],
    ['DemoSATH es el primer aerogenerador marino','flotante conectado a la red en España, capaz de','generar energía para 2.500 hogares. Desarrollado','por Saitec Offshore Technologies, en colaboración','con RWE y The Kansai Electric Power Co. Inc.,','tiene 2 MW de potencia, y está ubicado a dos','millas de la costa vasca. El proyecto también','analiza impactos ambientales y promueve','actividades para fomentar la biodiversidad.']].forEach((lines,k)=>lines.forEach((t,i)=>text(c,t,40+k*232,392+i*20,k?14.6:13,k===1?'#aee6f6':'#eceef0',{align:'left',weight:500,max:k?216:206,font:k?LATIN:JP})))
  for(let y=6;y<600;y+=9)rect(c,752,y,2,5,'#83d36e')
 })
 add('tableB',420,600,c=>{
  rect(c,0,0,420,600,'#07080d')
  rough(c,20,120,380,'#8fd2e8')
  for(const [x,y] of [[92,190],[130,176],[170,196],[210,186]]){oval(c,x,y,34,18,'rgba(0,0,0,0)');c.beginPath();c.ellipse(x,y+20,36,16,-.5,0,Math.PI*2);c.strokeStyle='#8fe06b';c.lineWidth=4;c.stroke()}
  for(let i=0;i<12;i++)stroke(c,[[24+i*6,262],[20+i*6+random()*8,226+random()*18]],'#d9d5cf',2)
  text(c,'TRANSE',40,318,32,'#f1f2f4',{align:'left',weight:500});text(c,'· TR',40,356,34,'#8fdcf5',{align:'left',weight:700})
  density(c,40,392,150,8,20,'rgba(236,238,240,.7)');density(c,222,392,150,8,20,'rgba(174,230,246,.66)')
 })
 add('tableC',420,600,c=>{
  rect(c,0,0,420,600,'#07080d')
  turbine(c,210,470,250,'#eceade',7,.2);turbine(c,318,480,220,'#eceade',7,.6);turbine(c,96,500,170,'#eceade',6,.9)
  c.beginPath();c.ellipse(92,200,64,40,0,0,Math.PI*2);c.strokeStyle='#7ad66a';c.lineWidth=4;c.stroke();stroke(c,[[150,216],[204,300]],'#7ad66a',3)
  for(let i=0;i<4;i++)stroke(c,[[62,182+i*12],[122,176+i*12]],'#d5dfd4',2)
 })
 add('whales',620,250,c=>{
  const g=c.createLinearGradient(0,0,620,0);g.addColorStop(0,'#2a2c66');g.addColorStop(.45,'#4a4fae');g.addColorStop(1,'#23265e');c.fillStyle=g;c.fillRect(0,0,620,250)
  const black='#090a16'
  fill(c,[[110,0],[118,14],[170,18],[222,34],[270,24],[312,40],[322,72],[340,96],[372,120],[392,122],[402,92],[430,72],[470,60],[510,56],[560,64],[572,58],[620,64],[620,0]],black)
  fill(c,[[330,250],[338,196],[352,146],[374,138],[398,132],[404,154],[424,176],[470,196],[520,196],[560,184],[570,170],[594,206],[620,214],[620,250]],black)
  stroke(c,[[118,14],[170,18],[222,34],[270,24],[312,40],[322,72],[340,96],[372,120]],'#8f97ff',3);stroke(c,[[338,196],[352,146],[374,138]],'#8f97ff',3);stroke(c,[[402,92],[430,72],[470,60],[560,64]],'#8f97ff',3);stroke(c,[[404,154],[424,176],[470,196],[560,184]],'#8f97ff',3)
  for(const line of [[[0,160],[60,150],[130,136],[190,142],[260,148],[340,132],[388,124],[430,118],[500,110],[580,126],[620,130]],[[260,100],[320,122],[388,124]],[[500,90],[560,92],[620,94]]])for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.hypot(b[0]-a[0],b[1]-a[1])/5;for(let j=0;j<n;j+=1)rect(c,a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,2.4,1.6,'#e8ebff')}
  for(let i=0;i<44;i++)rect(c,random()<.5?random()*330:430+random()*150,40+random()*130,1.7,1.7,'#e8ebff')
  text(c,'クジラ類の主なルート',50,230,10.2,'#f1f2f8',{align:'left',font:JP});text(c,'MAIN CETACEAN ROUTES',163,230,11,'#f1f2f8',{align:'left',max:104});text(c,'PRINCIPALES RUTAS DE CETÁCEOS',275,230,11,'#e8ea6c',{align:'left',max:130})
 })
 add('algae',260,480,c=>{
  const g=c.createLinearGradient(0,0,0,480);g.addColorStop(0,'#a9b4e6');g.addColorStop(1,'#6e55c9');c.fillStyle=g;c.fillRect(0,0,260,480)
  for(let i=0;i<62;i++){const x=random()*250,y=random()*470,s=9+random()*20,k=random()<.4?'#a7d63f':random()<.5?'#3c8a3c':'#3a4238';for(let j=0;j<6;j++){const a=random()*6.28;stroke(c,[[x,y],[x+Math.cos(a)*s*.6,y+Math.sin(a)*s*.6],[x+Math.cos(a+.4)*s,y+Math.sin(a+.4)*s]],k,2.4)}}
  text(c,'動物の飼料',66,226,18,'#fff',{align:'left',font:JP});text(c,'Animal Feed',66,246,18,'#fff',{align:'left'});text(c,'Alimentación Animal',66,266,18,'#fff',{align:'left'})
 })
 add('algaeB',220,400,c=>{rect(c,0,0,220,400,'#d8d66a');for(let i=0;i<70;i++){const x=random()*210,y=random()*390;stroke(c,[[x,y],[x+random()*30-15,y+random()*34],[x+random()*40-20,y+40]],random()<.5?'#5f7f2d':'#93a53a',3)}})
 add('panelLong',150,520,c=>{rect(c,0,0,150,520,'#292a4e');wave(c,75,44,18,'#d9daf0');density(c,48,66,52,1,16,'#e6e7f4');density(c,24,112,102,17,14,'rgba(225,227,244,.75)')})
 add('panelBlue',180,420,c=>{const g=c.createLinearGradient(0,0,0,420);g.addColorStop(0,'#b7d6ee');g.addColorStop(1,'#1c4d8d');c.fillStyle=g;c.fillRect(0,0,180,420);for(let i=0;i<10;i++)oval(c,20+random()*140,160+random()*220,5+random()*22,3+random()*10,'rgba(18,42,86,.55)')})
 add('panelGreen',150,520,c=>{rect(c,0,0,150,520,'#232048');wave(c,75,40,18,'#d9daf0');density(c,40,60,70,2,16,'#c9e35c');density(c,24,120,102,20,13,'rgba(201,227,92,.75)')})
 add('screenShip',340,220,c=>{
  const g=c.createLinearGradient(0,0,0,220);g.addColorStop(0,'#9fb0d8');g.addColorStop(1,'#4a4fa6');c.fillStyle=g;c.fillRect(0,0,340,220);rect(c,0,14,340,20,'#46466c')
  fill(c,[[56,36],[180,18],[262,34],[256,44],[60,46]],'#eef0ff');rect(c,62,80,196,8,'#eef0ff');rect(c,60,118,206,8,'#eef0ff');rect(c,56,150,214,16,'#eef0ff')
  for(let i=0;i<9;i++)rect(c,62+i*24.5,46,3,106,'#eef0ff')
  for(const [x,y] of [[96,76],[160,80],[226,78],[86,132],[128,134],[186,136],[236,134]]){c.beginPath();c.ellipse(x,y,8,8,0,0,Math.PI*2);c.strokeStyle='#c9514c';c.lineWidth=4;c.stroke()}
  text(c,'LUNA DEL GUADALQUIVIR',160,163,12,'#2b2a55',{weight:700,max:120})
 })
 add('screenLetter',340,220,c=>{rect(c,0,0,340,220,'#2a2f9f');['Esperamos que las','relaciones amistosas','entre tres naciones','serán pertetuas.'].forEach((t,i)=>text(c,t,i?34:54,72+i*30,21,'#dfe6ff',{align:'left',weight:400,font:'"Papyrus","Trattatello",Georgia,serif',max:270}))})
 // 肖像は特定の個人を写さない。円画面・背景色・衣服の色と画角だけを残す。
 add('portraitA',240,240,c=>{oval(c,120,120,119,119,'#23219a');fill(c,[[36,220],[58,160],[98,140],[142,140],[184,160],[206,220],[120,240]],'#a8505a');oval(c,120,86,34,44,'#c9a5a8')})
 add('portraitB',240,240,c=>{oval(c,120,120,119,119,'#2a23b8');c.beginPath();c.arc(120,120,96,-1.2,1.2);c.strokeStyle='#36c489';c.lineWidth=7;c.stroke();c.beginPath();c.arc(120,120,82,.4,2.3);c.strokeStyle='#e59a3c';c.lineWidth=7;c.stroke();fill(c,[[70,40],[96,58],[88,96],[104,134],[84,170],[62,120]],'#0d0c2b')})
 for(let k=0;k<4;k++)add('diver'+k,150,230,c=>{
  rect(c,0,0,150,230,'#17555b');for(let i=0;i<110;i++)rect(c,random()*150,random()*230,1+random()*3,1+random()*3,random()<.3?'#cfe9e6':'#2e8488')
  if(k===0){fill(c,[[150,0],[106,0],[52,96],[8,150],[72,122],[150,60]],'#4c2b2a');stroke(c,[[10,150],[72,112],[140,56]],'#eef3ee',9);fill(c,[[112,0],[150,0],[150,40],[132,24]],'#c73a42')}
  if(k===1){fill(c,[[20,230],[40,140],[92,100],[150,120],[150,210],[96,230]],'#3c7f93');oval(c,70,96,20,24,'#d7e4e0');stroke(c,[[50,78],[84,70],[104,86]],'#e0c178',10);stroke(c,[[10,150],[4,60]],'#eef3ee',8)}
  if(k===2){for(let i=0;i<20;i++){const a=i*.314;stroke(c,[[75,112],[75+Math.cos(a)*(40+random()*70),112+Math.sin(a)*(40+random()*90)]],'#e9f3ef',2+random()*6)}oval(c,75,112,24,26,'#3b1d20')}
  if(k===3){stroke(c,[[0,200],[60,130],[130,20]],'#dcefea',26);for(let i=0;i<5;i++)stroke(c,[[122,34],[150,10+i*13]],'#dcefea',6)}
  for(let i=0;i<4;i++)fill(c,[[20+i*30,28+i*42],[32+i*30,22+i*42],[36+i*30,34+i*42],[24+i*30,40+i*42]],'#6d2329')
 })
 cards.forEach(([a,b,w,tall],i)=>add('card'+i,tall?170:300,tall?300:170,c=>{
  const W=tall?170:300,H=tall?300:170,jp=/[ぁ-ん]/.test(b)
  rect(c,0,0,W,H,'#9dc92b')
  const s=tall?29:38,y=tall?120:66,font=jp?JP:LATIN
  c.font='700 '+s+'px '+font
  const one=c.measureText(a).width,two=c.measureText(b).width,gap=jp?0:s*.26,k=Math.min(1,W*.86/(one+two+gap)),x=(W-(one+two+gap)*k)/2
  text(c,a,x,y,s*k,'#f3f3f1',{weight:700,font,align:'left'});text(c,b,x+(one+gap)*k,y,s*k,'#77d3ea',{weight:700,font,align:'left'})
  text(c,w,W/2,y+(tall?48:60),tall?43:60,'#8d4617',{weight:800,font:jp?JP:LATIN,max:W*.82})
 }))
 add('cardBeauty',300,170,c=>{rect(c,0,0,300,170,'#a5ea86');text(c,'スペインは美しい',150,94,26,'#c5472b',{font:JP,weight:500})})
 add('cardBeautyEN',300,170,c=>{rect(c,0,0,300,170,'#0ba56b');['SPAIN','IS','BEAUTY'].forEach((t,i)=>text(c,t,44,64+i*28,24,'#a5e08a',{align:'left',weight:500}))})
 add('cardArte',300,170,c=>{rect(c,0,0,300,170,'#8be36a');text(c,'ARTE',206,58,22,'#9c3a24',{weight:700})})
 add('cardBlue',120,80,c=>rect(c,0,0,120,80,'#6d74e6'))
 add('cardViolet',120,80,c=>rect(c,0,0,120,80,'#8a2df0'))
 add('greetings',700,230,c=>{text(c,'GREETINGS',350,100,112,'#d8261d',{weight:800,max:560});text(c,'FROM SPAIN',350,216,112,'#d8261d',{weight:800,max:640})})
 add('notice',200,130,c=>{rect(c,0,0,200,130,'#f1c37e');density(c,16,18,80,2,14,'#8f4a1d');density(c,16,52,166,6,11,'rgba(143,74,29,.65)')})
 add('logo',420,440,c=>{
  const white='#fff6ea';oval(c,210,92,86,86,white)
  c.save();for(let k=0;k<4;k++)for(const s of [-1,1]){c.beginPath();c.moveTo(82,208+k*19);c.bezierCurveTo(140,208+k*19-s*28,166,208+k*19+s*28,210,208+k*19);c.bezierCurveTo(254,208+k*19-s*28,280,208+k*19+s*28,338,208+k*19);c.strokeStyle=white;c.lineWidth=5;c.stroke()}c.restore()
  text(c,'スペイン',210,362,66,white,{font:JP,weight:800});text(c,'EXPO OSAKA 2025',210,410,31,white,{weight:600})
 })
 add('social',240,44,c=>text(c,'ExpoSpain2025',120,31,30,'#fff',{weight:600}))
 drift.forEach((lines,i)=>add('drift'+i,520,lines.length>1?108:64,c=>lines.forEach((t,j)=>text(c,t,260,(j+1)*48-2,46,'#eef1ff',{weight:j?500:800,font:/[ぁ-ん一-龠]/.test(t)?JP:j?'Georgia,serif':LATIN,max:508}))))
 add('ocean1',400,150,c=>{text(c,'OCÉANO',200,54,58,'#eef1ff',{weight:800});text(c,'SURCADO',200,100,50,'#dfe6ff',{weight:500,font:'Georgia,serif'});text(c,'por RÍOS',200,142,44,'#dfe6ff',{weight:500,font:'Georgia,serif'})})
 add('ocean2',300,120,c=>{text(c,'命を養う',150,50,46,'#cfd6f6',{font:JP});text(c,'海洋',150,104,46,'#cfd6f6',{font:JP})})
 add('rays',420,620,c=>{
  for(const [x,y,s,a] of [[60,80,30,.2],[150,96,34,-.2],[118,160,44,.1],[196,190,52,-.35],[290,150,40,.4],[250,60,24,0],[330,72,60,.35],[92,300,40,.5],[176,318,46,-.2],[330,330,70,-.1],[44,410,52,.9]]){
   c.save();c.translate(x,y);c.rotate(a);fill(c,[[-s,0],[-s*.36,-s*.42],[s*.1,-s*.34],[s*.92,-s*.06],[s*.4,s*.34],[-s*.2,s*.36]],'rgba(203,221,240,.86)');stroke(c,[[-s*.8,s*.05],[-s*1.7,s*.28]],'rgba(203,221,240,.86)',2.4);c.restore()
  }
 })
 // 絵葉書は写真の画像を転写せず、確認した題材・構図・題字を描き起こす。
 const themes=[['TOSSA','#c4552e'],['Gaudí  SAGRADA FAMILIA','#7a3d2a'],['CADIZ','#3a9ab8'],['GRAN FERIA de JULIO  EN VALENCIA','#3b2141'],['gran canaria · spain','#d24a7e'],['Formentor','#3fa3c4'],['Barcelona','#e0d3bc'],['GALICIA TIPICA','#3d7f8d'],['Barrio Gótico  Barcelona','#dcd3c4'],['ESPAÑA','#d57e28'],['GANDIA','#cfa368'],['','#4a87a8']]
 for(let i=0;i<postcardCount;i++)add('postcard'+i,128,90,c=>{
  const [title,k]=themes[i%12],mode=i%6
  rect(c,0,0,128,90,i<12?k:['#30242a','#5f2a22','#8a3126','#2f5a62','#b2452e','#c88d3a'][mode]);rect(c,4,4,120,82,['#6fb1d0','#7fc0d8','#5b9cc4','#8a4a35','#5aa7c6','#b6402f'][mode])
  if(mode===0){fill(c,[[4,56],[40,34],[70,46],[124,28],[124,86],[4,86]],'#7a5a36');for(let j=0;j<9;j++){rect(c,10+j*13,44+random()*12,10,22,'#c9935a');rect(c,10+j*13,42+random()*10,10,4,'#8c4b2c')}}
  if(mode===1){for(let j=0;j<5;j++){const x=30+j*17,h=36+((j*13)%22);fill(c,[[x-6,86],[x-4,86-h],[x,76-h],[x+4,86-h],[x+6,86]],'#a87a4c')}}
  if(mode===2){rect(c,4,52,120,34,'#2f6f93');for(let j=0;j<8;j++){const x=12+random()*100,y=58+random()*22;fill(c,[[x-7,y],[x+7,y],[x+4,y+4],[x-5,y+4]],'#eee7da');stroke(c,[[x,y],[x,y-6]],'#eee7da',1)}for(let j=0;j<12;j++)rect(c,8+j*9.6,38+random()*8,8,12,'#efe6d6')}
  if(mode===3){oval(c,64,46,44,32,'#d9c39a');oval(c,64,46,36,25,'#b9482c');for(let j=0;j<16;j++)oval(c,36+random()*56,30+random()*32,4,3,random()<.5?'#e9a24a':'#7d9a3c')}
  if(mode===4){rect(c,4,58,120,28,'#d8b06a');fill(c,[[56,84],[62,44],[72,44],[82,84]],'#c22d33');oval(c,67,37,5,7,'#d7a27c');stroke(c,[[62,48],[48,28]],'#d7a27c',4);stroke(c,[[72,48],[88,30]],'#d7a27c',4)}
  if(mode===5){for(let j=0;j<10;j++){oval(c,18+(j%5)*23,30+Math.floor(j/5)*30,10,10,'#e58a2c');oval(c,18+(j%5)*23,30+Math.floor(j/5)*30,6,6,'#f3c069')}}
  if(i<12&&title)text(c,title,64,i%2?82:18,i===3?9:13,i%2?'#fff3d8':'#f6e7b0',{weight:700,max:116,font:i===1||i===5?'Georgia,serif':LATIN})
 })
 add('sabor',128,90,c=>{rect(c,0,0,128,90,'#efc24a');text(c,'ESPAÑA',64,38,24,'#c5371f',{weight:800});text(c,'ES SABOR',64,66,24,'#c5371f',{weight:800})})
 add('provecho',128,90,c=>{rect(c,0,0,128,90,'#efc24a');density(c,10,10,108,7,9,'rgba(90,60,20,.7)');text(c,'¡BUEN PROVECHO!',84,82,9,'#c5371f',{weight:800})})
 add('labelA',100,120,c=>{rect(c,0,0,100,120,'#ece6d6');text(c,'Marqués',50,36,20,'#23423d',{font:'Georgia,serif'});text(c,'de Cáceres',50,58,17,'#23423d',{font:'Georgia,serif'});density(c,18,70,64,4,9,'rgba(60,80,70,.6)')})
 add('labelB',100,120,c=>{rect(c,0,0,100,120,'#77b6ae');c.strokeStyle='#c9a64c';c.lineWidth=5;c.strokeRect(8,8,84,104);text(c,'Villa Conchi',50,56,17,'#1b4a48',{font:'Georgia,serif'});text(c,'CAVA',50,78,13,'#c9a64c')})
 add('labelC',60,150,c=>{rect(c,0,0,60,150,'#1f2a3c');c.save();c.translate(36,138);c.rotate(-Math.PI/2);text(c,'GORKA IZAGIRRE',0,0,16,'#d9d4c6',{align:'left',weight:500,max:126});c.restore()})
 add('labelD',90,110,c=>{rect(c,0,0,90,110,'#8b857b');for(let i=0;i<3;i++)for(let j=0;j<3;j++){c.save();c.translate(28+i*17,28+j*17);c.rotate(Math.PI/4);c.strokeStyle='#26231f';c.lineWidth=2;c.strokeRect(-5,-5,10,10);c.restore()}density(c,16,84,58,2,8,'rgba(30,26,22,.8)')})
 add('white',16,16,c=>rect(c,0,0,16,16,'#fff'))
 add('landmask',1024,512,c=>{rect(c,0,0,1024,512,'#fff');for(const p of land)fill(c,p.map(([a,b])=>[(a+180)*1024/360,(90-b)*512/180]),'#000');rect(c,0,480,1024,32,'#000')})
 menus(add)
 // 海藻の水槽の先に並ぶ、光る説明板2枚。来場者の写真で読めた題だけを組む。本文は書き写さず空ける。
 const glow=(c)=>{const g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#4b83d8');g.addColorStop(1,'#1c4d8d');c.fillStyle=g;c.fillRect(0,0,330,640)}
 add('livingEN',330,640,c=>{glow(c)
  wave(c,165,42,44,'#8fdcf5');text(c,'LIVING TECHNOLOGY',165,86,30,'#8fdcf5',{weight:700,max:248})
  wave(c,165,330,44,'#e8ea6c');text(c,'TECNOLOGÍA VIVA',165,374,30,'#e8ea6c',{weight:700,max:214})})
 add('livingJP',330,640,c=>{glow(c)
  wave(c,165,42,50,'#fff');text(c,'息づく技術',165,92,36,'#fff',{font:JP,weight:700})
  c.beginPath();c.arc(165,522,106,0,Math.PI*2);c.strokeStyle='#8fdcf5';c.lineWidth=1.4;c.stroke()
  // 円の上の小さな魚の印。上半分が黄、下半分が赤。
  for(const [k,d]of [['#efc24a',0],['#c5371f',6]]){c.beginPath();c.moveTo(138,446+d);c.bezierCurveTo(152,434+d,172,456+d,194,444+d);c.lineTo(194,450+d);c.bezierCurveTo(172,462+d,152,444+d,138,446+d);c.closePath();c.fillStyle=k;c.fill()}
  text(c,'生きているテクノロジー',165,480,15,'#fff',{font:JP,weight:600})})
 return list
}
// レストランの案内。丸い案内は 02_002・04_025、品書きは 01_006・03_034・04_026・04_027 で読めた文と値段。
// 品書きの地に薄く入る挿絵は作品なので描かない。読めない銘柄は行の濃淡だけにする。
const SPAIN=[[0,14],[9,3],[24,5],[52,9],[70,12],[84,20],[108,27],[110,33],[94,46],[82,58],[80,72],[84,79],[74,92],[66,101],[46,103],[38,111],[30,104],[24,97],[12,97],[15,82],[9,72],[14,58],[18,42],[18,28],[4,26]]
function menus(add){
 const L=(c,t,x,y,s,k,o={})=>text(c,t,x,y,s,k,{align:'left',...o})
 add('menuRound',520,520,c=>{
  c.scale(520/460,520/460);const ink='#1d1712',red='#d9251c'
  oval(c,230,230,229,229,'#e8901f')
  // 青と赤の帯が交わる魚の印。
  fill(c,[[190,34],[204,25],[220,27],[236,34],[252,32],[266,22],[264,38],[250,42],[232,41],[214,34]],'#5b6fa8');fill(c,[[190,36],[206,40],[222,37],[240,34],[254,38],[266,48],[250,45],[232,46],[214,50],[200,47]],'#d9251c');fill(c,[[222,37],[236,34],[250,38],[250,42],[232,41]],'#241d22')
  rect(c,226,90,2.4,330,ink);rect(c,44,168,370,1.6,ink);rect(c,135,251,62,1.4,ink);rect(c,135,317,62,1.4,ink)
  for(const [t,y,z,w,j,k] of [['前菜とメインを選べるコース',109,10.8,500,1],['Today’s menu',124,12.4,700],['Menú del día',139,12.4,700],['おつきだしのピンチョス',200,10.4,500,1],['Small starter',212,10,600],['Pequeño entrante',223,10,600],['A',234,10,600],['B',245,10,600],['前菜',269,10.4,500,1],['First plate',281,10,600],['Primer plato',292,10,600],['A',303,10,600],['B',313,10,600],['メインディッシュ',335,10.4,500,1],['Main plate',346,10,600],['Segundo plato',357,10,600],['3850 ¥',415,15,700,0,red]])text(c,t,197,y,z,k||ink,{align:'right',weight:w,font:j?JP:LATIN,max:150})
  for(const [t,y,z,w,j,k] of [['17自治州と2自治都市のピンチョス',109,10.4,500,1],['&タパスが食べれるコース',122,10.4,500,1],['19 pinchos & tapas special menu',138,12,700],['19 Pinchos & tapas Especial',153,12,700],['スペインを代表する19種類のピンチョス',327,10.2,500,1],['&タパスセット。',339,10.2,500,1],['Menu representing Spain with',350,9.6,600],['19 pinchos & tapas',360,9.6,600],['Menú que representa a España',371,9.6,600],['compuesto por 19 pinchos y tapas',382,9.6,600],['5500 ¥',417,15,700,0,red]])L(c,t,256,y,z,k||ink,{weight:w,font:j?JP:LATIN,max:162})
  fill(c,SPAIN.map(([x,y])=>[288+x*.92,188+y*.86]),ink);for(const [x,y,a,b] of [[386,239,5,2.4],[394,235,2.6,1.8],[374,248,2,1.4],[257,280,2,1.4],[266,281,3,1.6],[276,279,2,2],[284,275,1.6,2.4]])oval(c,x,y,a,b,ink)
 })
 const sheet=(name,heads,body)=>add(name,300,424,c=>{
  rect(c,0,0,300,424,'#eebc2c');rect(c,14,18,272,392,'#efdc58');c.strokeStyle='#c4304a';c.lineWidth=1.1;c.strokeRect(14,18,272,392)
  // 見出しを囲む雲形の吹き出しと、会場の印。
  for(const [side,title,sub] of heads){const x=side?300:0,q=v=>side?300-v:v;fill(c,[[0,0],[128,0],[128,20],[124,44],[106,60],[84,66],[60,72],[50,70],[44,88],[34,70],[14,66],[0,66]].map(([a,b])=>[q(a),b]),'#eebc2c')
   title.forEach((t,i)=>text(c,t,q(64),(title.length>1?22:31)+i*15,title.length>2?12.5:16,'#c8152f',{weight:900,max:104}));if(sub)text(c,sub,q(64),50,10.5,'#c8152f',{font:JP,weight:700,max:100})}
  oval(c,150,20,8,8,'#e08a2c');for(const [i,k] of ['#3a4f9a','#c8152f','#2f7f6a'].entries())wave(c,150,33+i*3,20,k);text(c,'SPAIN',150,50,7,'#231c16',{weight:800});text(c,'EXPO OSAKA 2025',150,55,3,'#231c16')
  body(c);c.save();c.translate(150,398);c.rotate(-.05);text(c,'etxolamar',0,0,16,'#231c16',{font:'"Snell Roundhand","Brush Script MT",cursive',weight:500});c.restore()
 })
 const ink='#2a2116',row=(c,x,y,es,jp,price,end,s=8.6)=>{L(c,es,x,y,s,ink,{weight:800,max:end-x-24});if(jp)L(c,jp,x,y+7.6,5.4,ink,{font:JP,weight:500,max:end-x-22});if(price)text(c,price,end,y+1,s,ink,{align:'right',weight:800})}
 sheet('menuCourse',[[0,['MENÚ','ESPAÑOL']],[1,['19 PINCHOS','& TAPAS','ESPECIAL']]],c=>{
  text(c,'前菜とメインが',84,106,11,ink,{font:JP,weight:700});text(c,'選べるコース',84,120,11,ink,{font:JP,weight:700})
  for(const [t,y,s,j] of [['pinchos',142,11],['おつきだしのピンチョス',152,6,1],['primer plato',174,11],['前菜',184,6,1],['segundo plato',272,11],['メイン',282,6,1],['3850',386,12]])text(c,t,84,y,s,ink,{font:j?JP:LATIN,weight:j?600:800})
  c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(30,190,110,66);c.strokeRect(30,288,110,80)
  for(const [t,j,y] of [['A) ensalada mixta','ミックスサラダ',206],['B) alubias blancas con chorizo','白いんげん豆とチョリソの煮込み',234],['A) solomillo de cerdo al whisky','豚フィレ肉のウイスキー風味',306],['B) pollo a la vasca','鶏肉のバスク風煮込み',340]]){text(c,t,85,y,7.6,ink,{weight:800,max:104});text(c,j,85,y+9,5.2,ink,{font:JP,weight:500,max:104})}
  for(const [t,y,s] of [['スペイン',104,7.5],['17自治州・2自治都市の',117,8.6],['ピンチョス、タパスが',131,8.6],['食べれるコース',143,8.6]])text(c,t,216,y,s,ink,{font:JP,weight:700,max:112});text(c,'5500',216,166,12,ink,{weight:800})
 })
 sheet('menuCarta',[[0,['A LA CARTA'],'アラカルト'],[1,['POSTRES'],'デザート']],c=>{
  row(c,28,128,'pinchos variados','ピンチョス盛り合わせ','1760',156);row(c,28,158,'embutidos variados','イベリコ豚生ハム、サラミの盛り合わせ','2200',156);row(c,28,190,'patatas bravas','ポテトフライとブラバソース','1210',156);row(c,28,220,'aceitunas','スペインのオリーブ','770',156)
  row(c,172,128,'tarta de queso','チーズケーキ','880',274);L(c,'churros con',172,158,8.6,ink,{weight:800});row(c,172,168,'chocolate','チュロスとチョコレートソース','880',274)
 })
 sheet('menuDrinks',[[0,['BEBIDAS'],'お飲み物'],[1,['CAFÉ'],'コーヒー・お茶']],c=>{
  [['cerveza “Mahou”','スペイン産生ビール“マオウ”','990',104],['sangria','サングリア','880',142],['sangria de sidra','シードルのサングリア','880',161],['sangria sin alcohol','ノンアルコールサングリア','880',180],['vermut“Biermu” blanco/rojo','スペイン産ベルモット“ビエルム”','880',199],['gin tonic','スペイン産ジントニック','1650',218],['scotch whisky “X by Glenmorangie”','スコッチウイスキー“グレンモーレンジー”','1100',237],['agua mineral con gas 750ml','ミネラルウォーター　ガス入り','1100',256],['agua mineral sin gas 500ml','ミネラルウォーター　ガスなし','660',275],['zumo de naranja','オレンジジュース','660',312],['Té oolong','ウーロン茶','660',331],['cola','コーラ','660',350],['ginger ale','ジンジャーエール','660',369]].forEach(([a,j,n,y])=>row(c,26,y,a,j,n,166,8))
  ;[['café solo','エスプレッソ','440'],['café cortado','コルタード','550'],['café con leche','カフェオレ','660'],['café americano','アメリカーノ','660'],['café con hielo','スペイン風アイスコーヒー','660'],['té','紅茶','660'],['manzanilla','カモミール','660'],['poleo menta','ミントティ','660']].forEach(([a,j,n],i)=>row(c,184,104+i*19,a,j,n,276,8))
 })
 sheet('menuWine',[[0,['VINOS'],'ワイン']],c=>{
  for(const [t,j,y] of [['Sparkling Wine','スパークリングワイン',92],['White Wine & Orange Wine','白ワイン &　オレンジワイン',164],['Rosé Wine & Red Wine','ロゼワイン &　赤ワイン',272]]){text(c,t,150,y,9.6,ink,{weight:800});text(c,j,150,y+7,4.8,ink,{font:JP,weight:500})}
  // 銘柄は手書きの貼り重ねで読めない行がある。読めた2行と値段だけを文字にする。
  ;[['Raventós Blanc de Blancs 2022','ラヴェントス　ブランドブラン',1210,7700,112],['Emendis “Cabról” nv','カブロ',990,6600,136],['','',990,5940,184],['','',1100,6600,204],['','',1650,9900,224],['','',1430,8250,244],['','',1320,7920,292],['','',990,5940,310],['','',1100,6600,328],['','',1650,9900,346],['','',1760,10560,364]].forEach(([a,j,m,n,y])=>{if(a){L(c,a,60,y,7,ink,{weight:700,max:124});L(c,j,60,y+7,4.8,ink,{font:JP,weight:500})}else density(c,60,y-5,112,2,7,'rgba(42,33,22,.62)');L(c,'Copa',200,y,6.6,ink,{weight:700});text(c,String(m),252,y,7.4,ink,{align:'right',weight:800});L(c,'Botella',200,y+8,6.6,ink,{weight:700});text(c,String(n),252,y+8,7.4,ink,{align:'right',weight:800})})
 })
 add('menuNote',300,50,c=>{rect(c,0,0,300,50,'#efcf62');text(c,'テイクアウトはできません。',150,20,13,'#33291c',{font:JP,weight:500});text(c,'おつまみ、お食事はレストランへ！',150,40,13,'#33291c',{font:JP,weight:500,max:284})})
 // テラスの丸い吊り案内。絵記号は、青い器と黄の縦線の形まで読み取れた。
 add('terraceSign',200,200,c=>{oval(c,100,100,99,99,'#efeadd');fill(c,[[70,52],[82,52],[86,76],[96,92],[106,90],[116,72],[118,52],[128,52],[126,80],[114,100],[100,106],[84,100],[72,78]],'#2f6db0');stroke(c,[[100,16],[96,30],[96,60],[100,84]],'#e0b04a',7);text(c,'テラスカフェ',100,134,15,'#2c2a28',{font:JP,weight:600});text(c,'TERRACE BAR',100,152,12,'#2c2a28',{weight:800})})
}
function turbineLines(c,x,y){
 rough(c,130,196,470,'#a6cfea')
 fill(c,[[x-3,64],[x+3,64],[x+11,184],[x-7,184]],'#ded6cb');stroke(c,[[x,64],[x-8,18]],'#eee6da',5);stroke(c,[[x,64],[x-78,88]],'#eee6da',4);stroke(c,[[x,64],[x+88,94]],'#eee6da',4)
 stroke(c,[[x-34,196],[x-8,178],[x+16,178],[x+44,196]],'#d5dd9b',4)
 for(const s of [-1,1]){c.beginPath();c.ellipse(x+4+s*22,192,16,13,0,0,Math.PI*2);c.strokeStyle='#e8e4cf';c.lineWidth=3;c.stroke()}
 for(const p of [[[x,200],[x-44,226],[x-86,214],[x-104,246],[x-146,250]],[[x+6,200],[x+40,228],[x+76,214],[x+98,244],[x+126,254]],[[x+2,202],[x-2,236],[x-8,252]],[[x+8,202],[x+20,232],[x+32,252]],[[x,202],[x-30,222],[x-68,230]],[[x+10,202],[x+48,220],[x+96,232]]])stroke(c,p,'#bfe59a',3)
}
function rough(c,x,y,w,color){for(let k=0;k<4;k++){const p=[];for(let i=0;i<=40;i++)p.push([x+w*i/40,y+(random()-.5)*11]);stroke(c,p,color,1.3)}}
function comicNote(c,y,title,lines,en,enLines,es){
 rect(c,16,y,108,142,'#20212f');text(c,title,27,y+30,12,'#e9e4da',{align:'left',font:JP})
 lines.forEach((t,i)=>text(c,t,27,y+46+i*9.6,6.7,'#d8d5cf',{align:'left',weight:400,max:88,font:JP}))
 rect(c,130,y,104,66,'#20212f');text(c,en,140,y+17,7.4,'#e9e4da',{align:'left',weight:700});enLines.forEach((t,i)=>text(c,t,140,y+28+i*6.4,5.6,'#d8d5cf',{align:'left',weight:400,max:86}))
 rect(c,130,y+72,104,70,'#20212f');text(c,es,140,y+89,7.4,'#e9e4da',{align:'left',weight:700});density(c,140,y+95,84,6,6.2,'rgba(216,213,207,.7)')
 rect(c,16,y+148,218,720-y-160,'#20212f')
}
// 一覧を高さ順に棚詰めし、1枚の画像にまとめる。返す範囲は左上原点の割合。
export function printSheet(width=4096,scale=1,make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}){
 seed=173
 const list=draws(),pad=6
 const order=[...list].sort((a,b)=>b.h-a.h||b.w-a.w)
 // 上端線を保持し、入る位置のうち最も上へ置く。
 let sky=[[0,0,width]]
 for(const e of order){
  const w=e.w+pad;let best
  for(let i=0;i<sky.length;i++){
   const x=sky[i][0];if(x+w>width)break
   let y=0,j=i;while(j<sky.length&&sky[j][0]<x+w)y=Math.max(y,sky[j++][1])
   if(!best||y<best[1])best=[x,y]
  }
  [e.x,e.y]=best
  const next=[]
  for(const [x,y,r] of sky){if(x<e.x)next.push([x,y,Math.min(r,e.x)]);if(r>e.x+w)next.push([Math.max(x,e.x+w),y,r])}
  next.push([e.x,e.y+e.h+pad,e.x+w]);sky=next.sort((a,b)=>a[0]-b[0])
 }
 const top=Math.max(...sky.map(s=>s[1]))
 const height=Math.ceil(top/4)*4
 const canvas=make(width*scale,height*scale),c=pen(canvas.getContext('2d'),letters)
 const map={}
 for(const e of list){
  c.save();c.scale(scale,scale);c.translate(e.x,e.y);c.beginPath();c.rect(0,0,e.w,e.h);c.clip()
  e.draw(c);c.restore()
  map[e.name]=[(e.x+.5)/width,(e.y+.5)/height,(e.w-1)/width,(e.h-1)/height,e.w/e.h]
 }
 return {canvas,map,width,height}
}
