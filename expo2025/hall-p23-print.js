// P23 の壁面文字・肖像の線画・画面。会期中の写真で読めた文だけを組み直す。写真そのものは使わない。
// 版下は 赤=文字色 緑=桃色の面 青=黒い線。縁の色がにじまないよう色は頂点側で決める。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const ja='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',en='"Avenir Next","Montserrat","Helvetica Neue",Arial,sans-serif'
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',roman='"Times New Roman","Noto Serif",serif',sans='"Helvetica Neue","Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const R='#f00',G='#0f0',B='#00f',K='#000',pi=Math.PI

const texts={
 // [行, 大きさ, 太さ, 書体, 斜体]
 日墺題:[['日本と','オーストリア！'],66,700,ja],
 日墺英:[['JAPAN AND','AUSTRIA!'],64,900,en],
 日墺独:[['JAPAN UND','ÖSTERREICH!'],56,300,en],
 日墺文:[['日本とオーストリアは150年以上にわたり緊密な関係を','維持してきました。私たちはクラシック音楽への愛だけ','でなく、責任ある持続可能な未来へのビジョンも共有し','ています。幅広いビジネス上のつながり、日本・オースト','リアの企業、研究協力、そして多くの個人的な友情など、','緊密なネットワークが両国を結びつけています。','','約30にも及ぶ日本とオーストリアにおける姉妹都市の','提携数、20近くの日墺協会、そして大学、芸術、学術の分','野における数多くのその他の協力事業が、日本とオース','トリアとの友好関係に大きく貢献しています。'],20,400,ja],
 革新題:[['イノベーション','そして世界に向けた','数々のアイデア！'],58,700,ja],
 革新独:[['INNOVATIONEN','UND IDEEN','FÜR DIE WELT!'],56,300,en],
 革新英:[['INNOVATIONS','AND IDEAS','FOR THE WORLD!'],62,900,en],
 革新文:[['探求精神と絶え間ない革新の追求が私たちを動か','します。あらゆる経済・産業分野において、オースト','リアの国民や企業は、新しいアイデアや技術を提','供しています。それはオーストリアでは研究開発に','理想的な条件や助成金を援助しているからです。','オーストリアでは対GDP比の研究開発費は3.34%','(2024年)で、その割合はEU加盟国中でもトップ3','に入っています。'],20,400,ja],
 革新文英:[['We are driven by a commitment to inno-','vation and a relentless pursuit of new','ideas. People and companies from','Austria are actively engaged in inventions','and the generation of new technologies','across a diverse range of economic','and industrial sectors. Furthermore,','our country provides an ideal environ-','ment for research and development,','with favourable general conditions and','funding opportunities. With a research','quota of 3,34% (2024), Austria is among','the top 3 countries in the European Union.'],17,500,en],
 革新文独:[['Erfindungsgeist und die stetige Suche','nach Innovationen treiben uns an.','In allen Wirtschafts- und Industrie-','bereichen steuern Menschen und Un-','ternehmen aus Österreich neue Ideen','und Technologien bei. Auch weil das','Land perfekte Rahmenbedingungen','und Förderungen für Forschung und','Entwicklung bietet. Mit einer Forschungs-','quote von 3,34 % (2024) liegt Österreich','unter den Top-3-Ländern in der Europäi-','schen Union.'],15,400,en],
 案内:[['QRコードをスキャンして','詳細をご覧ください。'],19,500,ja],
 案内英:[['SCAN THE QR CODE','TO FIND OUT MORE!'],19,800,en],
 案内独:[['SCANNE DEN QR-CODE','UND ERFAHRE MEHR!'],19,400,en],
 S文:[['「私たちは自分たちの価値を先祖たちに','見せたいのではありません。','孫たちに見せていきたいのです！」'],36,600,ja],
 S英:[['‘IT IS NOT OUR FOREFATHERS','WE WANT TO SHOW OURSELVES WORTHY OF –','NO: OUR GRANDCHILDREN!’'],36,900,en,1],
 S独:[['„NICHT UNSEREN VORVÄTERN WOLLEN','WIR TRACHTEN UNS WÜRDIG ZU ZEIGEN –','NEIN: UNSERER ENKELKINDER!“'],33,300,en,1],
 S名:[['BERTHA VON SUTTNER'],44,900,en],S年:[['1843–1914'],30,400,en],
 S歴:[['オーストリアの平和主義者および小','説家。1905年、女性で初めてノーベル','平和賞を受賞。彼女は平和運動のた','めに尽力し、アルフレッド・ノーベルの','遺言に影響を与えました。'],20,400,ja],
 S歴英:[['Austrian pacifist and writer. In 1905','she was the first woman to receive','the Nobel Peace Prize. Her commit-','ment had a significant impact on the'],17,400,en],
 F文:[['「不可能な目標を自らに課した','者だけが、不可能を可能にする」'],36,600,ja],
 F英:[['‘ONLY THOSE WHO SET THEMSELVES','THE IMPOSSIBLE AS THEIR GOAL','CAN ACHIEVE THE JUST POSSIBLE.’'],36,900,en,1],
 F独:[['„NUR WER SICH DAS UNMÖGLICHE','ZUM ZIEL SETZT, KANN DAS GERADE','NOCH MÖGLICHE ERREICHEN.“'],33,300,en,1],
 F名:[['VIKTOR FRANKL'],44,900,en],F年:[['1905–1997'],30,400,en],
 F歴:[['Austrian neurologist and psychiatrist.','He founded logotherapy, a form','of psychotherapy. As a Holocaust','survivor, he placed emphasis on the','search for meaning in life. His works','such as ‘Man’s Search for Meaning’ are','known worldwide.'],18,400,en],
 F歴独:[['Österreichischer Neurologe und Psych-','iater. Er begründete die Logotherapie,','eine Form der Psychotherapie. Als','Holocaust-Überlebender betonte er die','Suche nach dem Sinn im Leben. Seine','Werke wie „… trotzdem Ja zum Leben','sagen“ sind weltweit bekannt.'],17,300,en],
 M文:[['「科学は、驚きと感嘆をもって現実を','受け入れることを人々に教えてくれます」'],36,600,ja],
 M英:[['‘SCIENCE TEACHES PEOPLE','TO ACCEPT REALITY,','WITH WONDER AND ADMIRATION.’'],36,900,en,1],
 M独:[['„WISSENSCHAFT LEHRT DIE MENSCHEN,','DIE REALITÄT MIT STAUNEN UND','BEWUNDERUNG ANZUNEHMEN.“'],33,300,en,1],
 E文上:[['球しかないの'],36,600,ja],E文下:[['はないのです'],36,600,ja],E英上:[['‘WE ONLY HAVE T'],36,900,en,1],E英下:[['NO PLAN B.’'],36,900,en,1],E独:[['BEN NUR DIESE W'],33,300,en,1],
 E名:[['ERWIN KRÄUTLER'],44,900,en],
 Z文:[['「科学において最も重要なことは熱意で','あり、また熱意、そして熱意なのです」'],36,600,ja],
 Z英:[['‘THE MOST IMPORTANT THING IN','SCIENCE IS ENTHUSIASM, ENTHUSIASM','AND ENTHUSIASM AGAIN.’'],36,900,en,1],
 Z独:[['„DAS WICHTIGSTE IN DER WISSENSCHAFT','IST BEGEISTERUNG, BEGEISTERUNG UND','NOCH MAL BEGEISTERUNG.“'],33,300,en,1],
 Z名:[['ANTON ZEILINGER'],44,900,en],Z年:[['*1945'],30,400,en],
 Z歴:[['Austrian physicist and 2022 Nobel','Prize winner. He is renowned for his','pioneering contributions to the field of','quantum entanglement, which have','significantly advanced our understan-','ding of modern quantum physics.'],18,400,en],
 Z歴和:[['オーストリアの量子物理学者および','ノーベル賞受賞者（2022年）。彼は量子','もつれに関する画期的な研究で知ら','れ、現代量子物理学のパイオニアとみ','なされています。'],19,400,ja],
 Z歴独:[['Österreichischer Physiker und Nobel-','preisträger 2022. Er ist bekannt für','seine bahnbrechende Arbeit zur Quan-','tenverschränkung und gilt als Weg-','bereiter der modernen Quantenphysik.'],17,300,en],
 未来英:[['TOGETHER WE’LL BUILD','THE WORLD OF TOMORROW!'],48,900,en],
 未来独:[['GEMEINSAM FÜR','DIE WELT VON MORGEN!'],44,300,en],
 未来題:[['共に世界の','未来のために！'],58,700,ja],
 未来文英:[['In Austria, we adhere to the principles','of the rule of law and multilateralism,','and strive to promote justice and peace.','We are committed to implementing the','United Nations 2030 Agenda and its 17','Sustainable Development Goals (SDGs).','Austria is among the top 10 nations in','the implementation of the SDGs (2024','SDG Index Ranking). This success is at-','tributable in part to the establishment','of productive partnerships at all levels.','We firmly believe: it is in our mutual inte-','rest to collaborate in order to shape the','world of tomorrow and its society.','','But what is particularly important to you','for the world of tomorrow? Choose your','theme and let your melody flow into','composing our common future.'],16,400,en],
 未来文:[['オーストリアは法治国家主義と多国間協調主義','を信じており、正義と平和のために尽力していま','す。私たちは、国連が掲げる「持続可能な開発のた','めの2030アジェンダ」と17の「持続可能な開発目標','（SDGs）」の実施に対して支持を表明しています。','オーストリアは、SDGsの実施において世界トップ','10に入っており（2024年度SDGs達成度ランキン','グ）、これは各方面において友好的な協力関係が','築けていることを示しています。私たちは世界の未','来と社会のために尽力するだけの価値があると信','じています。','','皆さまにとって、世界の未来のために特に重要な','ことは何ですか？テーマを選択し、私たちが共有す','る未来の構図にメロディーを流してください。'],18,400,ja],
 未来文独:[['In Österreich glauben wir an Rechts-','staatlichkeit sowie Multilateralismus und','arbeiten für Gerechtigkeit und Frieden.','Wir bekennen uns zur Umsetzung der','Agenda 2030 der Vereinten Nationen','mit ihren 17 nachhaltigen Entwicklungs-','zielen (SDGs). Österreich ist bei der','Umsetzung der SDGs unter den Top-10-','Nationen (2024 SDG Index Ranking), was','unter anderem auf eine erfolgreiche','partnerschaftliche Zusammenarbeit auf','allen Ebenen zurückzuführen ist. Wir sind','überzeugt: Es lohnt sich, sich gemeinsam','für die Welt von morgen und ihre Gesell-','schaft zu engagieren.','','Aber was ist Ihnen besonders wichtig','für die Welt von morgen? Wählen Sie','Ihr Thema und lassen Sie Ihre Melodie','einfließen in die Komposition unserer','gemeinsamen Zukunft.'],16,400,en],
 M名:[['LISE MEITNER'],44,900,en],
 // 3階の飲食。品書きは入口の立て札で読めた行だけ。猪口の印章や細目は濃淡で示す。
 獺祭:[['獺','祭'],96,700,mincho],獺祭英:[['DASSAI'],44,500,roman],純米:[['純','米','大','吟','醸'],30,700,mincho],旭酒造:[['旭','酒','造','株','式','會','社'],22,500,mincho],
 品書題:[['Flavors of Austria'],58,700,'"Snell Roundhand","Brush Script MT","Segoe Script",cursive',1],
 品書:[['Restaurant of the Austria Pavilion EXPO 2025 Osaka','EXPO 2025 大阪 オーストリア館 レストラン','','Coffee&Cake from 10:00','コーヒーとケーキ10時より','LUNCH from 11:00 - 14:00 (L.O. 13:30)','ランチ11時～14時（ラストオーダー 13時30分）','','CLOSED 14:00 – 16:00','準備中 14時～16時','','DINNER from 16:00 - 20:00 (L.O. 19:30)','ディナー 16時～20時（ラストオーダー 19時30分）'],21,600,sans],
 品書下:[['Follow us on Instagram and discover the taste of Austria at','Expo 2025 Osaka.','','つながりましょう。','インスタグラムで「Flavors of Austria」をフォローして、','2025年大阪万博でオーストリアの味を発見しよう！'],17,600,sans],
 品書結:[['Let’s connect'],32,600,'"Snell Roundhand","Brush Script MT","Segoe Script",cursive',1],
 体験:[['HOW TO EXPERIENCE'],24,900,en],
 音楽:[['音楽'],104,700,ja],Music:[['Music'],104,900,en],
 ファルコ:[['ファルコ','Falco'],26,600,ja],モーツァルト:[['ヴォルフガング・アマデウス','モーツァルト','Wolfgang Amadeus','Mozart'],26,600,ja],佐渡:[['佐渡　裕','Yutaka Sado'],26,600,ja],
 人工知能:[['人工知能','テクノロジー','ARTIFICIAL','INTELLIGENCE','TECHNOLOGY'],34,800,ja,0,1],
 緑:[['グリーンテック','緑の建築','GREEN TECH','GREEN BUILDING'],34,800,ja,0,1],
 移動:[['モビリティー','スマートファクトリー','半導体','MOBILITY','SMART FACTORY','SEMICONDUCTOR'],30,800,ja,0,1],
 健康:[['ヘルスケア','ライフサイエンス','観光','HEALTH','LIFE SCIENCES','TOURISM'],30,800,ja,0,1],
 創造:[['クリエイティブ産業','研究','教育','CREATIVE INDUSTRIES','RESEARCH','EDUCATION'],30,800,ja,0,1],
 迎え:[['オーストリアへ','ようこそ！'],64,600,ja],迎え英:[['WELCOME','TO AUSTRIA!'],58,900,en],迎え独:[['WILLKOMMEN','IN ÖSTERREICH!'],54,300,en],
 落款:[['北斎改為一筆'],58,500,'"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',1],
 銘:[['Bösendorfer'],52,500,'"Old English Text MT","UnifrakturMaguntia","Luminari","Palatino",serif'],
 扉:[['未来を作曲','Composing the future'],26,500,ja],扉二:[['ドアが開くまでお待ち下さい','Please wait','until the door opens'],22,500,ja]
}
function layout(a,[lines,size,weight,font,slant,centre]){
 const face=k=>`${slant?'italic ':''}${weight} ${size*k}px ${font}`,lead=size*(font===ja?1.5:1.18)
 // 音符の分野名は、和文の下へ小さい英字を詰めて置く。
 const small=s=>centre&&!/[\u3000-\u9fff]/.test(s)?.7:1
 let width=0,y=0
 const rows=lines.map((s,i)=>{
  const k=small(s);a.font=face(k);width=Math.max(width,a.measureText(s).width)
  if(i&&k<1&&small(lines[i-1])===1)y+=size*.25
  const at=y+size*k*(font===ja&&k===1?1.12:.98);y+=k<1?size*k*1.24:lead
  return [s,at,k]
 })
 return {w:Math.ceil(width+size*.35),h:Math.ceil(y+size*.2),draw(){
  a.fillStyle=R;a.textAlign=centre?'center':'left';a.textBaseline='alphabetic'
  for(const [s,at,k] of rows){a.font=face(k);a.fillText(s,centre?width/2+size*.15:size*.12,at)}
  a.textAlign='left'
 }}
}
// 300×400の紙面に描く肖像。円、陰の面、黒い輪郭。人物ごとの髪と眼鏡、襟は写真の版面に合わせた簡略線。
function curls(a,cx,cy,rx,ry,from,to,n,r){
 a.beginPath()
 for(let i=0;i<=n;i++){
  const t=(from+(to-from)*i/n)*pi/180,x=cx+rx*Math.cos(t),y=cy+ry*Math.sin(t),d=t+(i%2?.9:-.7)
  a.moveTo(x+r*Math.cos(d),y+r*Math.sin(d));a.arc(x,y,r*(.72+.28*Math.sin(i*2.7)),d,d+3.9)
 }
 a.stroke()
}
function portrait(a,kind){
 const path=(s,w=3.4,c=B)=>{a.lineWidth=w;a.strokeStyle=c;a.stroke(new Path2D(s))}
 const fill=(s,c)=>{a.fillStyle=c;a.fill(new Path2D(s))}
 a.lineCap=a.lineJoin='round'
 const side=kind==='E'?-1:1
 a.fillStyle=G;a.beginPath();a.arc(150+side*52,150,118,0,2*pi);a.fill()
 const face='M88 142 C82 188 88 236 108 266 C122 288 138 300 154 300 C174 300 192 284 203 260 C215 232 216 186 210 142 C190 92 108 92 88 142Z'
 fill(face,K)
 if(kind==='S'||kind==='Z'||kind==='M'){
  fill(kind==='Z'?'M80 210 C50 150 74 62 150 54 C226 48 248 120 232 210 C220 176 214 150 196 132 C164 118 120 124 100 146 C90 168 90 190 80 210Z':'M86 200 C58 150 74 74 150 62 C222 56 236 120 216 196 C214 160 200 140 176 136 C146 128 112 134 100 152Z',G)
  fill('M150 62 C204 56 226 96 222 150 C208 130 178 118 158 122 C166 104 146 92 150 62Z',K)
 }else{
  fill('M92 146 C82 110 108 72 156 68 C200 66 220 100 212 146 C202 118 190 108 166 112 C140 100 112 110 92 146Z',K)
  fill('M92 146 C82 110 104 80 140 72 C128 92 150 98 168 92 C178 106 160 114 140 110 C116 114 102 124 92 146Z',G)
 }
 fill('M92 152 C86 196 94 240 112 268 C126 288 140 298 152 299 C132 280 116 246 114 214 C112 192 120 170 112 152Z',G)
 fill('M126 300 C138 314 172 312 184 296 L190 330 C170 352 146 352 128 330Z',G)
 path('M88 150 C84 192 90 238 108 266 C122 288 138 300 154 300 C174 300 192 284 203 260 C214 234 216 190 211 150',4)
 path('M112 176 C122 168 134 168 142 173 M170 173 C180 167 192 168 200 175',5)
 path('M114 192 C122 184 134 184 141 192 C134 199 122 199 114 192 M171 192 C179 184 191 184 198 192 C190 199 179 199 171 192',2.6)
 a.fillStyle=B;for(const x of [128,184]){a.beginPath();a.arc(x,191,5.4,0,2*pi);a.fill()}
 path('M153 196 C150 214 144 226 147 234 C152 240 164 240 169 233',2.8)
 path('M130 264 C142 256 150 259 156 261 C162 258 172 257 184 263',3.2);path('M136 266 C150 276 168 276 179 266',2.4)
 path('M124 286 L122 326 M192 278 L196 322',3.2)
 if(kind==='S'){a.strokeStyle=B;a.lineWidth=3.4;curls(a,150,128,72,72,176,364,17,13);curls(a,150,130,54,46,190,350,12,10);path('M84 196 C74 214 92 226 84 246 M218 190 C230 212 212 226 222 248',3);path('M118 326 C104 350 82 362 52 380 M196 322 C214 350 240 358 262 378 M112 332 C96 326 88 346 102 354 C114 350 122 340 112 332 M120 352 C110 372 116 386 112 396',3.4)}
 if(kind==='M'){path('M84 206 C60 168 70 98 118 72 C158 54 214 66 224 116 C230 148 224 176 216 200 M100 150 C112 118 148 112 158 96 M158 96 C182 122 206 118 212 150 M78 170 C92 150 84 128 104 112 M112 84 C128 78 134 92 150 86 M206 92 C216 108 208 122 220 136',4);path('M122 324 C100 346 74 356 44 372 M196 320 C222 344 246 352 268 370',3.4)}
 if(kind==='Z'){a.strokeStyle=B;a.lineWidth=3.6;curls(a,152,124,82,72,160,380,15,17);curls(a,156,120,62,50,180,360,10,13);path('M92 238 C98 292 128 322 156 322 C188 322 212 290 214 240 M108 262 C118 280 122 296 132 306 M200 256 C192 280 186 294 176 306 M142 306 C150 312 162 312 170 306',3.2);path('M122 330 C98 352 74 360 46 374 M196 326 C222 348 246 354 270 368',3.4)}
 if(kind==='F'){path('M90 150 C80 104 110 66 158 66 C204 64 222 104 212 150 M96 126 C116 92 160 86 204 100 M104 110 C126 82 172 78 196 88 M88 150 L94 172 M212 150 L206 172',3.6);path('M120 326 L96 344 L64 352 M126 330 L150 392 L190 336 L214 348 L250 352 M126 330 L112 366 M190 336 L214 372',3.6)}
 if(kind==='E'){path('M90 150 C82 104 112 62 160 64 C206 66 222 106 212 150 M98 108 C122 98 128 82 156 84 C178 86 186 100 206 104 M108 88 C122 74 132 76 142 68 M186 82 L196 72 M90 150 L96 170 M212 150 L206 172',3.6);path('M120 324 C102 346 78 352 50 366 M196 322 C216 344 240 348 266 362 M122 326 C142 350 176 350 194 324',3.4)}
 if(kind==='F'||kind==='E'||kind==='Z')path(kind==='E'?'M108 180 H146 V206 H112Z M168 180 H204 L201 206 H169Z M146 188 H168 M108 184 L88 178 M204 184 L214 178':'M127 192 m-21 0 a21 19 0 1 0 42 0 a21 19 0 1 0 -42 0 M185 192 m-20 0 a20 19 0 1 0 40 0 a20 19 0 1 0 -40 0 M148 188 C154 184 160 184 165 188 M106 188 L88 180 M205 188 L213 180',3)
}
// 端末面と蓋の絵。色のある原図。
function wave(a,w,h){
 const g=a.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#e8bb84');g.addColorStop(.5,'#efd0a2');g.addColorStop(.78,'#dcc39c');g.addColorStop(1,'#ddb58c')
 a.fillStyle=g;a.fillRect(0,0,w,h)
 a.save();a.scale(w/640,h/420)
 const fill=(s,c)=>{a.fillStyle=c;a.fill(new Path2D(s))},line=(s,c,l)=>{a.strokeStyle=c;a.lineWidth=l;a.stroke(new Path2D(s))}
 a.lineCap='round'
 line('M20 250 C80 150 170 120 250 150 C330 104 420 116 480 170 M350 70 C420 40 520 46 600 96',"#b9925f",2)
 fill('M432 292 L484 262 L540 292Z','#6e7fa0');fill('M466 272 L484 262 L504 273 L494 276 L484 270 L474 277Z','#f3ead8')
 // 大波。奥の胴、手前の面、白い縞、波頭の爪。
 fill('M0 420 L0 236 C44 214 76 170 120 128 C172 82 248 70 306 104 C338 122 352 150 342 176 C322 150 296 146 272 162 C300 172 306 194 292 210 C268 196 244 206 236 232 C262 286 330 336 430 350 C500 360 570 346 640 330 L640 420Z','#28396f')
 fill('M22 420 C46 340 84 256 142 206 C176 176 214 178 236 232 C214 236 186 262 180 304 C176 344 200 390 240 420Z','#1d2a57')
 for(let i=0;i<9;i++)line(`M${34+i*21} 420 C${52+i*19} ${352-i*4} ${84+i*15} ${276-i*7} ${142+i*9} ${218-i*4}`,i%2?'#8fa9c6':'#e9e1cc',i%2?3:4.4)
 for(let i=0;i<6;i++)line(`M${210+i*4} ${250+i*24} C${280+i*18} ${322+i*15} ${380+i*14} ${358+i*9} ${640} ${336+i*16}`,i%2?'#93adc8':'#eae2ce',i%2?2.4:3.4)
 fill('M250 420 C330 372 430 392 520 356 C566 338 604 340 640 350 L640 420Z','#34477f')
 for(let i=0;i<5;i++)line(`M${300+i*50} ${414-i*4} C${380+i*40} ${388-i*3} ${470+i*30} ${392-i*6} 640 ${362+i*12}`,'#dfe0d6',2.4)
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 function claws(x0,y0,x1,y1,n,size){
  for(let i=0;i<n;i++){
   const t=i/(n-1),x=x0+(x1-x0)*t,y=y0+(y1-y0)*t-Math.sin(t*pi)*26
   a.fillStyle='#e9eadf';a.beginPath();a.arc(x,y,size*(.7+.5*rnd()),0,2*pi);a.fill()
   for(let k=0;k<4;k++){
    const d=.35+k*.5+rnd()*.3,l=size*(1.5+rnd()*.9)
    a.strokeStyle=k%2?'#7f9cbb':'#eceee4';a.lineWidth=size*.34
    a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x+l*.8*Math.cos(d),y+l*.3,x+l*Math.cos(d),y+l*Math.sin(d));a.stroke()
   }
  }
 }
 claws(96,150,206,84,9,12);claws(206,84,330,128,11,13);claws(330,128,338,182,6,11);claws(272,160,298,214,6,9);claws(20,238,96,176,8,11);claws(440,352,560,340,9,6)
 a.fillStyle='#f0eee0'
 for(let i=0;i<150;i++){const t=rnd();a.beginPath();a.arc(210+t*230*rnd()+40*rnd(),88+150*t*rnd()+44*rnd(),1+2.2*rnd(),0,2*pi);a.fill()}
 for(const [x,y,l] of [[60,372,150],[250,396,170],[470,384,120]]){line(`M${x} ${y} C${x+l*.3} ${y+18} ${x+l*.7} ${y+16} ${x+l} ${y-12}`,'#e2b878',8);line(`M${x+8} ${y-4} C${x+l*.3} ${y+10} ${x+l*.7} ${y+8} ${x+l-10} ${y-12}`,'#7a5a3c',2)}
 a.fillStyle='#efdcb4';a.fillRect(66,40,30,104);a.strokeStyle='#8d7350';a.lineWidth=2;a.strokeRect(66,40,30,104)
 a.fillStyle='#3a3029';a.textAlign='center';a.font=`600 11px ${ja}`
 Array.from('冨嶽三十六景').forEach((s,i)=>a.fillText(s,88,54+i*15));Array.from('神奈川沖浪裏').forEach((s,i)=>a.fillText(s,74,54+i*15))
 Array.from('北斎改為一筆').forEach((s,i)=>a.fillText(s,50,54+i*16));a.textAlign='left'
 a.restore()
}
function table(a,w,h,kind){
 const g=a.createLinearGradient(0,0,w,h);g.addColorStop(0,'#12539a');g.addColorStop(1,'#1f8bd0');a.fillStyle=g;a.fillRect(0,0,w,h)
 const strings=[['#f04a8a',.12],['#8bf05a',.3],['#ff5b3c',.5],['#d9f4ff',.68]]
 for(const [c,k] of strings){a.strokeStyle=c;a.lineWidth=h*.012;a.beginPath();a.moveTo(0,h*k);a.bezierCurveTo(w*.3,h*(k+.34),w*.62,h*(k-.28),w,h*(k+.14));a.stroke()}
 if(kind){
  const hue=['#e5243b','#dda63a','#4c9f38','#c5192d','#ff3a21','#26bde2','#fcc30b','#a21942','#fd6925','#dd1367','#fd9d24','#bf8b2e','#3f7e44','#0a97d9','#56c02b','#00689d','#19486a']
  hue.forEach((c,i)=>{const t=i/17*2*pi;a.strokeStyle=c;a.lineWidth=h*.085;a.beginPath();a.ellipse(w/2,h/2,w*.2,h*.27,0,t+.02,t+2*pi/17-.02);a.stroke()})
  a.fillStyle='#fff';a.font=`800 ${h*.09}px ${en}`;a.fillText('together',w*.05,h*.24)
 }else{
  a.fillStyle='#fff';a.textAlign='center';a.font=`700 ${h*.085}px ${ja}`;a.fillText('画面をタッチ、スワイプして、',w/2,h*.3);a.fillText('演奏しよう',w/2,h*.42)
  a.font=`500 ${h*.06}px ${ja}`;a.fillText('クラリネット',w/2,h*.53);a.textAlign='left'
 }
}
function dial(a,w,kind){
 a.save();a.scale(w/256,w/256)
 if(kind===2){
  // 会期写真で読めた「Wussten Sie, dass Österreich … Platz 1」の場面。葉の背景は独自に描き、読めない行は濃淡だけにする。
  a.beginPath();a.arc(128,128,128,0,2*pi);a.clip();a.fillStyle='#12301c';a.fillRect(0,0,256,256)
  let q=5;const r=()=>(q=q*16807%2147483647)/2147483647
  for(let i=0;i<420;i++){const x=256*r(),y=256*r(),k=5+9*r();a.fillStyle=['#1c4a29','#2f6b38','#48864a','#16391f'][i%4];a.beginPath();a.ellipse(x,y,k,k*.45,r()*pi,0,2*pi);a.fill()}
  a.fillStyle='rgba(8,24,14,.42)';a.fillRect(0,0,256,256);a.fillStyle='#fff';a.textAlign='center'
  a.font=`800 25px ${en}`;a.fillText('Wussten Sie,',128,76);a.font=`600 16px ${en}`;a.fillText('dass Österreich',128,100)
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  a.fillStyle='#fff';a.font=`900 32px ${en}`;a.fillText('Platz 1',128,160);a.textAlign='left';a.restore();return
 }
 const disc=(r,c)=>{a.fillStyle=c;a.beginPath();a.arc(128,128,r,0,2*pi);a.fill()}
 if(kind<5){
  disc(128,'#1488c8');disc(94,'#eef4f6')
  a.fillStyle='#e23a30';a.beginPath();a.moveTo(128,128)
  const at=kind===1?[0,pi]:[-pi/2,0];a.arc(128,128,94,...at);a.fill();disc(62,['#9ed3df','#2d5a3a','#8fc1d8','#d8e6df','#c8b9d8'][kind])
  a.fillStyle='#fff';a.textAlign='center';a.font=`800 15px ${en}`
  const name=['Technologie','Green Tech','Health','Mobility & Automotive','Creative Industries'][kind]
  const step=.1,mid=-(name.length-1)/2
  Array.from(name).forEach((s,i)=>{a.save();a.translate(128,128);a.rotate((mid+i)*step);a.fillText(s,0,-104);a.restore()})
  a.strokeStyle='#183a55';a.lineWidth=4
  if(kind===3)for(const x of [104,146]){a.strokeRect(x,104,17,44);a.beginPath();a.arc(x+3,154,7,0,7);a.arc(x+18,154,7,0,7);a.stroke()}
  else{a.beginPath();for(let i=0;i<7;i++){const t=i*.9;a.moveTo(128,128);a.lineTo(128+42*Math.cos(t),128+42*Math.sin(t));a.arc(128+42*Math.cos(t),128+42*Math.sin(t),4,0,7)}a.stroke()}
 }else{
  disc(128,'#e9f3f5');a.save();a.beginPath();a.arc(128,128,126,0,2*pi);a.clip()
  a.fillStyle='#d9b9da';a.beginPath();a.arc(132,140,88,0,2*pi);a.fill()
  a.strokeStyle='#59637a';a.lineWidth=1.6
  for(let i=0;i<4;i++){a.beginPath();a.moveTo(0,70+i*44);a.bezierCurveTo(80,30+i*50,170,120+i*36,256,60+i*52);a.stroke()}
  // 来場者本人の似顔絵は再現せず、撮影前の輪郭だけを置く。
  a.setLineDash([7,6]);a.strokeStyle='#30303a';a.lineWidth=3
  a.beginPath();a.ellipse(128,112,38,50,0,0,2*pi);a.moveTo(56,236);a.bezierCurveTo(66,176,190,176,200,236);a.stroke();a.setLineDash([])
  a.fillStyle='#dd2f36';a.beginPath();a.arc(128,206,20,0,2*pi);a.fill();a.restore()
 }
 a.restore()
}
// 円形画面の合奏。人物を特定できる映像の複写ではなく、楽器・弓・逆光の髪・譜面台だけで演奏を描く。
function violin(a,x,y,k,r,front=true){
 a.save();a.translate(x,y);a.rotate(r);a.scale(k,k)
 const g=a.createLinearGradient(-40,-22,50,26);g.addColorStop(0,'#f3a04a');g.addColorStop(.45,'#b04a15');g.addColorStop(1,'#541a09')
 a.fillStyle=g;a.fill(new Path2D('M-60 0 C-62 -32 -28 -36 -14 -21 C-6 -14 4 -14 12 -20 C26 -31 50 -24 50 0 C50 24 26 31 12 20 C4 14 -6 14 -14 21 C-28 36 -62 32 -60 0Z'))
 a.strokeStyle='#ffd18a';a.lineWidth=1.6;a.stroke(new Path2D('M-58 -9 C-54 -31 -28 -33 -14 -19 C-6 -12 4 -12 12 -18 C24 -28 44 -24 49 -8'))
 a.fillStyle='#160806';a.fillRect(20,-4,78,8);a.fillRect(-52,-4,26,8)
 a.fillStyle='#7c3514';a.beginPath();a.arc(104,0,8,0,2*pi);a.fill()
 a.strokeStyle='#180806';a.lineWidth=2.4;a.stroke(new Path2D('M-18 -13 C-8 -16 -2 -10 6 -13 M-18 13 C-8 16 -2 10 6 13'))
 if(front){a.strokeStyle='#e8ddc5';a.lineWidth=.8;for(const j of [-2.4,-.8,.8,2.4]){a.beginPath();a.moveTo(-28,j);a.lineTo(100,j*.7);a.stroke()}a.fillStyle='#e9c792';a.fillRect(-5,-9,3,18)}
 a.restore()
}
function player(a,x,y,k,side,hair,skin,cello){
 a.save();a.translate(x,y);a.scale(k*side,k)
 const path=(s,c)=>{a.fillStyle=c;a.fill(new Path2D(s))}
 path('M-62 190 C-72 92 -58 40 -14 28 L20 28 C58 42 66 92 60 190Z','#0d0c12')
 a.strokeStyle='#39405e';a.lineWidth=3;a.stroke(new Path2D('M-60 160 C-68 92 -56 44 -16 30'))
 path('M-13 34 L-10 8 H14 L18 34 C8 44 -4 44 -13 34Z',skin[1])
 path(hair[1]?'M-34 -26 C-34 -66 34 -70 36 -24 C44 12 46 46 32 74 C22 60 26 24 22 4 L-22 4 C-28 26 -24 50 -36 66 C-46 36 -42 4 -34 -26Z':'M-32 -24 C-36 -64 36 -66 34 -20 L28 4 L-28 4Z',hair[0])
 const g=a.createLinearGradient(-26,0,28,0);g.addColorStop(0,skin[0]);g.addColorStop(.55,skin[0]);g.addColorStop(1,skin[1])
 a.fillStyle=g;a.fill(new Path2D('M-22 -28 C-16 -46 20 -44 24 -26 C28 0 18 22 2 25 C-14 22 -26 0 -22 -28Z'))
 // 伏せた目、鼻筋、口元。特定の演奏者の顔には寄せない。
 a.lineCap='round';a.strokeStyle='#4a261c';a.lineWidth=1.9;a.stroke(new Path2D('M-15 -9 C-11 -6 -7 -6 -4 -9 M7 -9 C11 -6 15 -6 19 -9'));a.lineWidth=2.4;a.stroke(new Path2D('M-16 -17 C-12 -20 -7 -20 -3 -18 M7 -18 C11 -20 16 -20 20 -17'))
 a.strokeStyle=skin[1];a.lineWidth=2;a.stroke(new Path2D('M3 -8 C5 -1 6 3 1 4'));a.strokeStyle='#a4483c';a.lineWidth=2.6;a.stroke(new Path2D('M-5 13 C-1 15 5 15 9 12'))
 path('M-25 -22 C-20 -52 24 -52 27 -20 C12 -26 0 -40 -8 -34 C-14 -32 -20 -30 -25 -22Z',hair[0])
 a.strokeStyle=hair[2];a.lineWidth=2.4;a.stroke(new Path2D('M-34 -20 C-36 -60 6 -66 24 -50 M-30 -10 C-34 -42 -10 -58 8 -56'))
 if(cello){violin(a,10,132,1.5,-1.35);a.strokeStyle='#f6ead0';a.lineWidth=4;a.beginPath();a.moveTo(-86,112);a.lineTo(92,142);a.stroke()}
 else{
  violin(a,-46,42,.86,2.62)
  a.lineCap='round';a.strokeStyle=skin[0];a.lineWidth=17;a.stroke(new Path2D('M-50 100 L-104 84 L-112 74'));a.stroke(new Path2D('M50 82 L22 116 L-18 78'))
  a.strokeStyle='#0d0c12';a.lineWidth=24;a.stroke(new Path2D('M-42 70 L-62 104'));a.stroke(new Path2D('M42 62 L54 86'))
  a.strokeStyle='#fff1d2';a.lineWidth=3;a.beginPath();a.moveTo(-6,92);a.lineTo(-74,-44);a.stroke()
  a.fillStyle=skin[0];a.beginPath();a.arc(-12,82,11,0,2*pi);a.arc(-112,74,10,0,2*pi);a.fill()
 }
 a.restore()
}
function hall(a,w,h,from=0){
 const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b0b20');g.addColorStop(.55,'#1c1236');g.addColorStop(1,'#0a0912');a.fillStyle=g;a.fillRect(0,0,w,h)
 for(let j=0;j<8;j++)for(let i=0;i<46;i++){
  const y=from+j*h*.085+Math.sin(i*.07)*8,x=i*w/44-(j%2)*12
  a.fillStyle=`rgba(${70+j*7},${34+j*3},${116+j*7},${.24+.05*((i*7+j*3)%5)})`;a.beginPath();a.roundRect(x,y,w/54,h*.066,[w/110,w/110,3,3]);a.fill()
 }
 for(let i=0;i<30;i++){a.fillStyle=i%3?'rgba(255,214,150,.85)':'rgba(150,170,255,.8)';a.beginPath();a.arc((i*137)%w,from+h*(.05+.075*(i%8)),1.8+i%3*.6,0,2*pi);a.fill()}
}
const skins=[['#f0bd95','#8e5240'],['#e6ab82','#7a4432'],['#f5cdaa','#9b6350']]
function ensemble(a,w,h){
 hall(a,w,h,-10)
 const hairs=[['#5a2f16',1,'#e6a65a'],['#1a1412',0,'#8a7a80'],['#b9772f',1,'#ffdc93'],['#33201a',1,'#c08a5a'],['#8b4a1e',0,'#f1b768']]
 for(let i=0;i<9;i++)player(a,70+i*w/8.4,h*.36+(i%2)*14,.66,i%3?1:-1,hairs[(i*2+1)%5],skins[i%3],i%4===2)
 a.fillStyle='rgba(6,6,16,.34)';a.fillRect(0,0,w,h)
 for(let i=0;i<6;i++)player(a,96+i*w/5.6,h*.5+(i%2)*26,1.13,i>2?-1:1,hairs[i%5],skins[(i+1)%3],i===4)
 for(const [x,y,r] of [[250,.78,-.1],[560,.82,.08],[820,.76,-.07]]){a.save();a.translate(x,h*y);a.rotate(r);a.fillStyle='#07070b';a.fillRect(-58,-38,116,72);a.strokeStyle='#4c5676';a.lineWidth=2;a.strokeRect(-58,-38,116,72);a.fillRect(-3,30,6,100);a.restore()}
 const g=a.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'rgba(5,5,12,0)');g.addColorStop(1,'rgba(5,5,12,.9)');a.fillStyle=g;a.fillRect(0,0,w,h)
}
function close(a,w,h){
 const g=a.createRadialGradient(w*.4,h*.35,20,w*.4,h*.4,w*.9);g.addColorStop(0,'#24243c');g.addColorStop(1,'#07070f');a.fillStyle=g;a.fillRect(0,0,w,h)
 violin(a,w*.36,h*.62,w/118,.16)
 a.strokeStyle='#fbf0d4';a.lineWidth=w*.022;a.beginPath();a.moveTo(w*.46,-10);a.lineTo(w*.36,h+10);a.stroke()
 a.strokeStyle='#7a3218';a.lineWidth=w*.012;a.beginPath();a.moveTo(w*.49,-10);a.lineTo(w*.385,h+10);a.stroke()
}
function podium(a,w,h){
 hall(a,w,h,8)
 a.save();a.translate(w*.5,h*.98);a.scale(h/300,h/300)
 a.fillStyle='#090910';a.fill(new Path2D('M-118 6 C-116 -84 -76 -126 -28 -138 H28 C76 -126 116 -84 118 6Z'))
 a.fillStyle='#b27a59';a.fill(new Path2D('M-20 -132 V-164 H20 V-132Z'));a.fillStyle='#e8e4ec';a.fillRect(-26,-142,52,9)
 a.fillStyle='#a8a4ae';a.fill(new Path2D('M-36 -190 C-40 -250 40 -250 36 -190 C34 -164 20 -150 0 -150 C-20 -150 -34 -164 -36 -190Z'))
 a.strokeStyle='#f6eee4';a.lineWidth=3;a.stroke(new Path2D('M-36 -186 C-40 -244 24 -252 34 -212 M-114 -10 C-108 -84 -76 -118 -36 -132'))
 a.restore()
}
export function artwork(mobile){
 const q=mobile?.68:1,W=2048
 const c=document.createElement('canvas'),c2=document.createElement('canvas')
 c2.width=Math.round(2048*q);c2.height=Math.round(1024*q)
 const b=pen(c2.getContext('2d',{alpha:false}),letters)
 b.scale(c2.width/2048,c2.height/1024);b.fillStyle=K;b.fillRect(0,0,2048,1024)
 // 端末の書体で寸法を測ってから、空いた段へ詰め、使う高さだけの画布を作る。
 const rect={},size={},jobs=[]
 let a=b
 const tile=(key,w,h,draw)=>jobs.push({key,w,h,draw})
 for(const k of 'SFMEZ')tile('肖像'+k,344,400,()=>{a.translate(22,0);portrait(a,k)})
 for(const [k,t] of Object.entries(texts)){const f=layout(b,t);tile(k,f.w,f.h,()=>layout(a,t).draw())}
 // 青い画面の影絵。吊灯の影と、鬘を着けた作曲家、両手を上げる歌手。顔は描かない。
 tile('灯影',300,400,()=>{
  a.strokeStyle=a.fillStyle='rgba(0,0,255,.62)';a.lineCap='round'
  a.lineWidth=9;a.stroke(new Path2D('M150 0 V360'))
  for(let i=0;i<3;i++)for(let j=0;j<9;j++){
   const m=150+(j-4)*(31-i*5),n=150+i*58-Math.abs(j-4)*4
   a.lineWidth=5;a.beginPath();a.moveTo(150,n+44);a.quadraticCurveTo((150+m)/2,n+76,m,n+30);a.stroke()
   a.lineWidth=7;a.beginPath();a.moveTo(m,n+28);a.lineTo(m,n-22);a.stroke();a.lineWidth=3;a.beginPath();a.moveTo(m,n-22);a.lineTo(m,n-32);a.stroke()
   for(let k=0;k<4;k++){a.beginPath();a.ellipse(m+(k%2?7:-6),n+44+k*15,3.4,8,0,0,2*pi);a.fill()}
  }
  a.beginPath();a.ellipse(150,64,46,22,0,0,2*pi);a.fill()
 })
 tile('作曲家',260,330,()=>{
  a.fillStyle=R;a.fill(new Path2D('M20 330 C22 250 66 214 104 206 L112 190 L164 190 L172 206 C214 214 246 250 248 330Z'))
  a.fillStyle='#070000';a.fill(new Path2D('M112 196 L138 236 L166 196 L176 330 H104Z'))
 })
 tile('鬘',260,330,()=>{
  a.fillStyle=R;a.fill(new Path2D('M86 128 C62 60 102 26 142 28 C188 26 214 66 192 130 C206 140 206 164 188 166 L176 196 C186 206 180 218 170 214 L166 176 H112 C98 184 74 178 78 158 C66 150 70 132 86 128Z M118 200 L138 226 L160 200 L170 262 L138 246 L112 262Z'))
  a.strokeStyle='#700';a.lineWidth=3.4;for(let i=0;i<4;i++){a.beginPath();a.ellipse(186-i*2,120+i*15,14,7,.1,0,2*pi);a.stroke();a.beginPath();a.ellipse(88+i*2,120+i*15,14,7,-.1,0,2*pi);a.stroke()}
  a.stroke(new Path2D('M96 84 C112 52 166 48 184 84 M104 66 C122 42 158 42 174 62'))
  a.fillStyle='#9a0000';a.fill(new Path2D('M108 92 C116 72 164 72 172 92 C176 130 164 172 140 178 C116 172 104 130 108 92Z'))
  a.strokeStyle='#3a0000';a.lineWidth=2.6;a.stroke(new Path2D('M118 114 C123 110 129 110 133 113 M148 113 C152 110 158 110 163 114 M140 118 C138 130 136 138 143 139 M130 153 C137 157 146 157 152 152'))
 })
 tile('歌手',260,330,()=>{
  a.fillStyle='rgba(0,0,255,.94)';a.fill(new Path2D('M62 330 C64 272 72 226 98 204 L62 176 L36 96 L58 88 L88 152 L118 186 H150 L184 150 L206 84 L228 92 L208 178 L170 206 C196 232 202 276 204 330Z'))
  a.fill(new Path2D('M100 116 C94 74 174 72 168 118 L160 122 C156 104 114 104 108 122Z'))
  a.fillStyle='#8a0000';a.fill(new Path2D('M108 112 C112 98 154 98 160 112 C162 144 150 176 134 180 C118 176 106 144 108 112Z M34 98 L28 54 L38 52 L42 72 L46 44 L54 44 L54 88Z M208 86 L212 42 L220 42 L222 72 L228 50 L236 54 L230 94Z'))
  a.fillStyle='rgba(0,0,255,.94)';a.fillRect(110,124,48,13)
  a.strokeStyle=R;a.lineWidth=2;for(let i=0;i<4;i++){a.strokeRect(134,216+i*28,.5,14)}
 })
 tile('音符群',280,280,()=>{
  let q=11;const r=()=>(q=q*16807%2147483647)/2147483647
  a.fillStyle=a.strokeStyle=R
  for(let i=0;i<46;i++){
   const m=14+252*r(),n=22+240*r(),z=2+5*r()*r();a.globalAlpha=.35+.65*r()
   a.beginPath();a.ellipse(m,n,z,z*.76,-.4,0,2*pi);a.fill()
   if(i%2){a.lineWidth=z*.3;a.beginPath();a.moveTo(m+z*.9,n);a.lineTo(m+z*.9,n-z*3.4);if(i%4>1)a.lineTo(m+z*2.2,n-z*2.2);a.stroke()}
  }
  a.globalAlpha=1
 })
 // 前室の赤いパネルの地図。国境の経緯度を平面へ写し、州の境は写真で見える白い抜き線にする。
 const land='9.53,47.27 9.6,47.47 9.73,47.55 9.95,47.54 10.1,47.43 10.18,47.28 10.45,47.3 10.47,47.55 10.9,47.49 11.1,47.4 11.4,47.45 11.63,47.59 12.2,47.61 12.26,47.74 12.5,47.63 12.78,47.67 13.01,47.47 13.08,47.66 12.91,47.73 13,47.85 12.86,48.01 12.76,48.12 13.02,48.26 13.32,48.32 13.44,48.55 13.73,48.52 13.81,48.77 14.06,48.67 14.37,48.57 14.7,48.58 14.8,48.73 14.98,49.01 15.3,48.99 15.75,48.86 16.1,48.75 16.45,48.8 16.9,48.71 16.95,48.55 16.86,48.35 16.98,48.17 17.1,48.02 17.08,47.87 16.8,47.68 16.45,47.7 16.71,47.54 16.65,47.45 16.45,47.4 16.5,47.2 16.45,47 16.28,46.87 15.98,46.83 15.99,46.68 15.63,46.68 15.1,46.65 14.87,46.61 14.55,46.39 14.1,46.48 13.71,46.53 13.36,46.57 12.73,46.64 12.38,46.72 12.28,46.89 12.15,46.92 12.18,47.09 11.75,46.97 11.17,46.96 11.01,46.77 10.75,46.79 10.47,46.86 10.38,47 10.1,46.84 9.87,46.94 9.87,47.02 9.6,47.06'
 const border=()=>{a.beginPath();land.split(' ').forEach((t,i)=>{const [m,n]=t.split(',');a[i?'lineTo':'moveTo'](8+(m-9.5)*39,8+(49.03-n)*57)});a.closePath()}
 tile('国土',316,168,()=>{
  border();a.fillStyle=R;a.fill();a.strokeStyle=K;a.lineWidth=2.6
  for(const line of ['10.18,47.28 10.1,46.84','12.5,47.63 12.4,47.3 12.18,47.09','12.28,46.89 13,47.05 13.8,47.1 14.9,46.95 14.87,46.61','13,47.85 13.5,47.6 13.6,47.45 13.8,47.1','13.6,47.45 14.4,47.7 14.75,47.75 14.7,48.58','14.75,47.75 15.6,47.8 16.17,47.42 16,47 15.98,46.83','16.17,47.42 16.4,47.75 16.98,48.17']){a.beginPath();line.split(' ').forEach((t,i)=>{const [m,n]=t.split(',');a[i?'lineTo':'moveTo'](8+(m-9.5)*39,8+(49.03-n)*57)});a.stroke()}
 })
 tile('国境',316,168,()=>{border();a.strokeStyle=R;a.lineWidth=2.2;a.stroke()})
 tile('印',80,80,()=>{a.fillStyle=R;a.fillRect(3,3,74,74);a.strokeStyle=K;a.lineWidth=7;a.stroke(new Path2D('M24 22 L56 58 M56 22 L24 58'));a.lineWidth=3;for(const [m,n] of [[8,8],[58,8],[8,58]])a.strokeRect(m,n,13,13)})
 for(const [k,shape] of [['竪琴',0],['鍵盤',1]])tile(k,150,150,()=>{
  // 読取りできる符号は作らず、版面にある枠・隅の目印・図柄だけを描く。
  a.strokeStyle=R;a.lineWidth=9;a.strokeRect(6,6,138,138)
  for(const [m,n] of [[18,18],[102,18],[18,102]]){a.lineWidth=5;a.strokeRect(m+2,n+2,26,26);a.fillStyle=R;a.fillRect(m+10,n+10,10,10)}
  a.fillStyle=R;a.lineWidth=6
  if(shape)a.fill(new Path2D('M58 112 V66 C60 44 88 44 90 66 C92 80 110 76 112 96 V112Z'))
  else{a.stroke(new Path2D('M56 112 V44 C72 34 88 60 106 58 L66 112Z'));a.lineWidth=2;for(let i=0;i<5;i++)a.stroke(new Path2D(`M${66+i*8} ${50+i*3} V${104-i*10}`))}
 })
 // 未来の壁の案内は、赤い地に白く抜いた鳥。
 tile('鳥',150,150,()=>{a.fillStyle=R;a.fillRect(4,4,142,142);a.fillStyle=K;a.fill(new Path2D('M22 40 L70 58 C78 44 96 44 100 58 C112 66 108 84 98 92 L122 128 L88 106 C74 108 62 100 60 86 L34 122 C36 98 44 82 58 74Z'));for(const [m,n] of [[112,16],[112,114]]){a.fillRect(m,n,20,20);a.fillStyle=R;a.fillRect(m+5,n+5,10,10);a.fillStyle=K}})
 const step=8,top=new Array(W/step).fill(6)
 for(const o of jobs.sort((m,n)=>n.h-m.h||n.w-m.w)){
  const n=Math.ceil((o.w+10)/step);let best=Infinity
  for(let i=1;i+n<top.length;i++){let y=0;for(let j=i;j<i+n;j++)y=Math.max(y,top[j]);if(y<best){best=y;o.x=i*step}}
  o.y=best;for(let j=0;j<n;j++)top[o.x/step+j]=best+o.h+9
 }
 const H=Math.ceil(Math.max(...top)/32)*32
 c.width=Math.round(W*q);c.height=Math.round(H*q)
 a=pen(c.getContext('2d',{alpha:false}),letters);a.scale(c.width/W,c.height/H);a.fillStyle=K;a.fillRect(0,0,W,H)
 for(const {key,w,h,x,y,draw} of jobs){
  a.save();a.translate(x,y);a.beginPath();a.rect(-2,-2,w+4,h+4);a.clip();draw();a.restore()
  rect[key]=[x/W,1-(y+h)/H,(x+w)/W,1-y/H];size[key]=[w,h]
 }
 const pick={}
 const image=(key,m,n,w,h,draw)=>{b.save();b.translate(m,n);b.beginPath();b.rect(0,0,w,h);b.clip();draw(b,w,h);b.restore();pick[key]=[(m+1)/2048,1-(n+h-1)/1024,(m+w-1)/2048,1-(n+1)/1024]}
 image('浪裏',0,0,640,420,wave)
 image('卓一',644,0,380,208,(k,w,h)=>table(k,w,h,1));image('卓二',644,212,380,208,(k,w,h)=>table(k,w,h,0))
 for(let i=0;i<6;i++)image('円'+i,i%4*256,430+(i>>2)*260,256,256,(k,w)=>dial(k,w,i))
 image('合奏',1032,0,1016,440,ensemble);image('楽器',1032,448,500,500,close);image('客席',1540,448,508,300,podium)
 const print=new T.CanvasTexture(c),screen=new T.CanvasTexture(c2)
 for(const m of [print,screen])m.anisotropy=8
 return {print,screen,rect,size,pick,dispose(){for(const m of [print,screen]){m.dispose();m.image.width=m.image.height=1}}}
}
