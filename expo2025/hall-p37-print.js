// P37 の掲示・作品・献立・映像室の文字を1枚の版に描く。文言は会期写真と原寸映像で読めたもの。
// 読めない行は長さと濃淡だけを残し、文字を作らない。QRは三隅と濃淡だけでリンクにしない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {stone,cippus} from './hall-p37-marks.js'
export const SIZE=4096
// [x,y,w,h] は 4096 の版での位置
export const area={
 knight:[0,0,1400,1336],samurai:[1400,0,1400,1560],menu:[2800,0,1010,1360],
 mari:[0,1360,1040,1100],
 cip:[1060,1580,960,576],maj:[2030,1580,960,576],fat:[3000,1580,960,576],glass:[1060,2170,960,576],
 borg:[2030,2170,960,576],ear:[3000,2170,960,576],bags:[1060,2760,960,760],lutz:[2030,2760,960,860],
 stamp:[0,2480,420,280],left:[430,2480,200,290],right:[640,2480,380,250],
 notice:[0,2780,420,594],mark:[430,2780,384,280],kufic:[0,3380,304,320],
 disc1:[3000,2760,480,480],disc2:[3490,2760,480,480],disc3:[3000,3250,480,480],
 face1:[3490,3250,290,470],face2:[3790,3250,290,470],
 tile:[430,3070,576,192],ring:[430,3270,480,90],weave:[430,3370,300,90],leaflet:[740,3370,150,200],
 cisk:[3820,0,270,400],exit:[3820,410,270,136],
 screen:[0,3730,3060,366],unread:[3070,3732,600,360],tall:[3685,3732,300,360],
 earthen:[1060,3535,300,180],painting:[1370,3535,300,180]
}
const ink='#1d1c1e',soft='#7b777c',paper='#eceaf0'
export function printing(small){
 const board=document.createElement('canvas')
 const scale=small?.5:1
 board.width=board.height=SIZE*scale
 const c=pen(board.getContext('2d',{willReadFrequently:false}),letters)
 c.scale(scale,scale)
 let seed=2025
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sans='"Noto Sans JP","Noto Sans","Hiragino Sans","Yu Gothic",sans-serif'
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function say(t,x,y,size,{w=0,weight=400,color=ink,align='left',font=sans}={}){
  c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align
  w?c.fillText(t,x,y,w):c.fillText(t,x,y)
 }
 // 実写の改行位置を保つ段落
 function lines(list,x,y,size,step,o){
  for(const t of list){
   // 行頭の [幅] は読めない一語。その幅だけ空ける（未確認）。
   const g=/^\[(\d+)\] /.exec(t),d=g?+g[1]:0
   if(t)say(g?t.slice(g[0].length):t,x+(d?d+size*.3:0),y,size,o);y+=t?step:step*.86}
  return y
 }
 function grey(x,y,w,n,step,size=6){/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。乱数の順番だけ進める。 */
  for(let i=0;i<n;i++){
   const end=i===n-1?w*.55:w*(.9+.1*rnd())
   for(let a=0;a<end;){const l=6+rnd()*22;void[x+a,y+i*step,Math.min(l,end-a),size,'rgba(60,57,64,'+(.3+.22*rnd())+')'];a+=l+5}
  }
 }
 function code(x,y,s){
  rect(x,y,s,s,'#f2f0f3')
  const q=s/25
  for(let i=0;i<25;i++)for(let j=0;j<25;j++)if(rnd()>.52)rect(x+i*q,y+j*q,q,q,'rgba(34,33,38,.68)')
  for(const [a,b]of [[0,0],[18,0],[0,18]]){
   rect(x+(a-.5)*q,y+(b-.5)*q,8*q,8*q,'#f2f0f3');rect(x+a*q,y+b*q,7*q,7*q,ink);rect(x+(a+1)*q,y+(b+1)*q,5*q,5*q,'#f2f0f3');rect(x+(a+2)*q,y+(b+2)*q,3*q,3*q,ink)
  }
 }
 // 掲示下端と外壁に共通する6種のタイル
 function motif(k,x,y,s,palette=['#d8d2d4','#5b5257','#a98f7c','#7d2f2a','#c98f62']){
  const [bg,dark,mid,red,warm]=palette,h=s/2
  c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.translate(x+h,y+h)
  rect(-h,-h,s,s,bg)
  const petal=(n,r,d,f,a0=0)=>{c.fillStyle=f;for(let i=0;i<n;i++){const a=a0+i*2*Math.PI/n;c.beginPath();c.arc(Math.cos(a)*d*s,Math.sin(a)*d*s,r*s,0,7);c.fill()}}
  const ring=(r,w,f)=>{c.strokeStyle=f;c.lineWidth=w*s;c.beginPath();c.arc(0,0,r*s,0,7);c.stroke()}
  const star=(n,r1,r2,f,a0=0)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<2*n;i++){const a=a0+i*Math.PI/n,r=(i%2?r2:r1)*s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill()}
  if(k===0){petal(4,.19,.5,mid,Math.PI/4);c.fillStyle='#f0ecec';c.beginPath();c.arc(0,0,.34*s,0,7);c.fill();ring(.34,.035,dark)
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle=dark;c.beginPath();c.moveTo(0,0);c.lineTo(-.12*s,-.27*s);c.lineTo(0,-.2*s);c.lineTo(.12*s,-.27*s);c.fill()}}
  if(k===1){petal(4,.22,.2,dark);petal(4,.18,.2,mid);petal(4,.1,.2,warm);petal(1,.12,0,dark);petal(1,.07,0,bg)}
  if(k===2){petal(4,.17,.24,mid,Math.PI/4);petal(4,.12,.5,warm);star(8,.24,.11,red)}
  if(k===3){ring(.38,.05,dark);petal(8,.075,.31,mid);ring(.2,.05,dark);petal(1,.13,0,warm)}
  if(k===4){c.save();c.rotate(Math.PI/4);for(const [r,f]of [[.62,dark],[.54,bg],[.42,mid],[.35,bg]])rect(-r*s*.72,-r*s*.72,r*s*1.44,r*s*1.44,f);c.restore();star(4,.25,.09,red)}
  if(k===5){c.strokeStyle=dark;c.lineWidth=.055*s;for(let i=0;i<4;i++){c.rotate(Math.PI/2);for(const g of [-1,1]){c.beginPath();c.arc(g*.15*s,-.3*s,.1*s,0,Math.PI*1.5,g<0);c.stroke()}}star(4,.28,.08,mid);petal(1,.08,0,red)}
  c.restore()
 }
 function border([x,y,w,h],size){
  for(let i=0,p=x-size*.4;p<x+w;p+=size,i++){
   c.save();c.beginPath();c.rect(x,y+h-size,w,size);c.clip();motif([5,0,1,2,3,4][i%6],p,y+h-size,size);c.restore()
  }
 }
 // 版面の地。灯具の照りは描かず材質側で受ける。
 function sheet(a){rect(...a,paper);return a}
 // 端末の書体が違っても隣の段へ重ならない字の大きさ
 function fit(list,w,max,weight=400){
  c.font=weight+' 100px '+sans;return Math.min(max,100*w/Math.max(1,...list.map(t=>c.measureText(t).width)))
 }
 // 横長の解説板。78秒台の写真で測った余白・行間（板幅の2.8%）に合わせる。
 function short(key,en,ja,sub,body,text,wide){
  const a=sheet(area[key]),[x,y]=a,L=x+68,R=x+518,n=en.length-1,bold=fit(en,430,21,700)
  en.forEach((t,i)=>say(t,L,y+100-n*13+i*25,bold,{weight:700}))
  say(sub[0],L,y+130+n*12,14.5,{color:soft})
  const top=y+178+n*10
  lines(body,L,top,fit(body,424,16.5),27.2)
  say(ja,R,y+97+n*4,fit([ja],404,21,700),{weight:700});say(sub[1],R,y+126+n*4,14.5,{color:soft})
  lines(text,R,top-5,fit(text,408,15.5),27.2)
  const q=y+(body.length>6?396:372)
  if(wide){code(x+80,q,66);say(wide[0],x+166,q+39,fit([wide[0]],420,13,600),{weight:600});say(wide[1],x+166,q+58,fit([wide[1]],420,12.5,600),{weight:600})}
  border(a,44)
 }
 rect(0,0,SIZE,SIZE,'#8b8580')
 // 甲冑二枚。会期映像 18.6 秒と来場写真で全文を判読。
 {
  const a=sheet(area.knight),l=184,r=770
  say('Armour of a Knight of Malta with Blued',l,212,28,{weight:700,w:540});say('and Gilt Decoration',l,240,28,{weight:700})
  lines(['(Includes historic 19th century mannequin)','c.1610','Attributed to French workshop'],l,264,14,17)
  let y=lines(['An early seventeenth century cuirassier half armour of fine workmanship and elegance','most probably made in a French workshop. Its style indicates the ownership of a high','official Knight of the Order of St. John with possible French connections. The armour was','intended to be worn for battle on horseback but could have been use during peacetime for','official parades. Its shape and decoration give a sense of monumentality and sturdiness','while at the same time, its sinuous gilt-line decoration and bare simplicity gives a sense of','elegance and assertiveness. Such an armour would have been the equivalent of the noble','Samurai clad in his armour while riding on horseback.','',
   'The cuirassier’s armour close helmet is decorated with a gilt fleur-de-lys on either side.','The helmet was standard for heavy cavalry which was in use until the end of the 17th','century.  The whole suit is decorated with a blued surface and highlighted with fire-gilt','bands. The base of the breastplate and backplate are extended by a wide flange used as a','fauld to which are attached, in the French style, wide fastenings that hold up the large','cuisses by means of butterfly nuts. Unfortunately, over time, the armour has lost its left','gauntlet as well as the finger protection of the right one.','',
   'The shape of armour, particularly the form of the breastplate, generally followed the','fashion criteria in vogue at the time found in civilian clothing. This evolved into a ‘high','waist’ shirt or corset that was adopted in Western Europe around 1630. This indicates that','this armour was definitely manufactured before this date, around the first decade of the','17th century.'],l,330,13.4,16.6,{w:500})
  say('Military Swept-Hilt Guard Rapier',l,752,27,{weight:700})
  lines(['Mid-16th century','Solingen/Passau Workshop, Germany','','A swept-hit rapier with a long wide blade of shallow oval section. A fuller groove is on','either side. On one side of the blade is an engraved mark inlayed with copper wire','showing a running wolf symbol of the German sword manufacturing centres of Solingen','and Passau.','','In the 15th and 16th centuries, Passau was one of the most important centres to produce','sword and bladed weapons in Germany. Passau swordsmiths marked their blades with the','Passau running wolf which was derived from the wolf on the city’s coat-of-arms.','Superstitious soldiers believed that the Passau wolf gave its bearer invulnerability against','harm and so Passau blades were well sought after by warriors and the nobility.','','Later on, other cities with a smithing tradition such as Solingen adopted the Passau','running wolf as their mark for selling better their products. Ironically, by the 17th century,','Solingen was producing more wolf-stamped blades than Passau.'],l,776,13.4,16.6,{w:500})
  say('マルタ騎士団の甲冑',r,212,26,{weight:700})
  lines(['フランス製キュイラッシェ（胸甲騎兵）の甲冑','（19世紀の歴史的なマネキン付属）','1610年頃制作','フランス工房作と帰属'],r,238,13.6,18.6)
  lines(['17世紀初頭に制作された優美な職人技が光るキュイラシエ用半具足。その様式から、フランスとの','関わりが想定される聖ヨハネ騎士団の高位騎士所有品と推察されます。馬上戦闘用として設計され','ながら、平時の公式パレードでも使用可能な甲冑です。重厚な威容を感じさせる形状と装飾の中に、','流麗な金線装飾と無駄を排した簡素さが優雅な風格を醸し出しており、馬上の高貴な侍が纏う鎧に','も比せられる存在感を備えています。','','特徴的な閉鎖式ヘルム（近世兜）には両側に金鍍金のフルール・ド・リス（百合紋）が施され、17世紀','末まで重騎兵の標準装備として用いられました。甲冑全体には青味を帯びた表面処理が施され、火','鍍金の帯装飾がアクセントとなっています。胸甲と背甲の基部には広いフランジ（腰鎧接続部）が延','長されており、フランス式の蝶ナットを用いた大型腿甲固定機構を備えています。経年劣化により左','手甲と右手甲の指部防具は失われています。','','甲冑の形状（特に胸甲のフォルム）は当時の市民服流行を反映しており、1630年頃西欧で普及した「','ハイウエスト」型胴衣の登場以前のデザインであることから、本作は確実に17世紀最初の10年間に','制作されたことが判明します。'],r,330,13,18,{w:470})
  say('軍用スウェプト・ヒルト・ガード・レイピア',r,752,25,{weight:700,w:400})
  lines(['16世紀中頃制作','ドイツ・ゾーリンゲン／パッサウ工房製'],r,778,13,17)
  lines(['楕円断面の幅広刀身を持つ、スウェプト・ヒルト（帰流し鍔）式のレイピア。両面に樋（ひ）が施され、片','側にはドイツの刀剣生産地・ゾーリンゲンとパッサウを象徴する「走る狼」の紋が銅線象嵌（ぞうがん','）で刻まれています。','','15～16世紀、パッサウはドイツ有数の刀剣生産地でした。当地の刀匠は市の紋章に由来する「走る','狼」を刻印。兵士の間では「この刻印が不死身の力を与える」と信じられ、騎士や貴族に珍重されま','した。','','その後、ゾーリンゲンなど他の産地も製品の価値を高めるためこの刻印を採用。17世紀にはゾーリ','ンゲン産の「狼印刀剣」がパッサウを上回るほどになりました。'],r,828,13,18,{w:470})
  code(690,1090,88);say('Explore more.',796,1130,14,{weight:600});say('さらに詳しく見る',796,1152,14,{weight:600})
  border(a,58)
 }
 {
  const a=sheet(area.samurai),l=1500,r=2060,o={w:480}
  say('Samurai Armour Gifted to Malta',l,170,31,{weight:700,w:440});say('Late Edo Period',l,196,14)
  say('Historical Background',l,234,14.5,{weight:700})
  lines(['In 1862, the Tokugawa Shogunate of Japan sent a high-ranking delegation to Europe. The','mission aimed to observe Western civilization, ratify treaties, negotiate the postponement','of port openings, and participate in the International Exhibition of 1862 in London. This','delegation is now known as the “Bunkyu Mission to Europe,” and among its members was','a young Yukichi Fukuzawa, who would later become one of Japan’s most influential','thinkers.','','During their journey by sea, the delegation visited Malta—then a British colony—from','March 28 to 31, 1862. They were warmly received by the local governor, Sir John Gaspard','Le Marchant, and as a token of gratitude, the delegates presented him with three sets of','samurai armour they had brought from Japan.','','This particular armour is one of those three sets. Initially displayed and stored in the','Palace Armoury in Valletta, the armour suffered significant damage due to air raids during','World War II and poor storage conditions. Historical photographs show that parts from the','three armours were mixed and assembled into a single suit for display. This reflects the','difficulty of preserving and understanding Japanese armour in an era of scarce','information. A wooden mannequin, made in Malta, was used to display the armour.'],l,254,13.6,20,o)
  say('Restoration Project',l,666,14.5,{weight:700})
  lines(['After 163 years, in 2023, the long-awaited restoration of this valuable armour finally began.','Thanks to the coordination of H.E. André Spiteri, the Ambassador of Malta to Japan, the','armour was sent to Kyoto Art and Craft Restoration Studio (Miyaobi Publishing Co., Ltd.) in','Kyoto. Under the supervision of Mr. Harumasa Miyashita—director of both the restoration','studio and the Furuta Oribe Museum—comprehensive research, reconstruction of missing','parts, and repairs were carried out until 2025.'],l,686,13.6,20,o)
  say('Historical Significance',l,830,14.5,{weight:700})
  lines(['This suit of armour serves as a valuable artifact that illustrates Japan’s diplomatic efforts','with Europe during the final years of the Edo period. It is also one of the few works crafted','in the Myōchin armour style.','','After its restoration, Malta will continue to preserve it as a symbol of the enduring','friendship between Japan and Malta.'],l,850,13.6,20,o)
  say('江戸幕府の使節団から贈られた日本の甲冑',r,170,29,{weight:700,w:600});say('江戸時代後期',r,196,14)
  const j={w:590}
  say('歴史的背景',r,234,14.5,{weight:700})
  lines(['1862年、当時の日本の江戸幕府は西洋文明の視察、条約の批准、開港延期の交渉、そしてロンドン','万国博覧会への参加を目的として幕府の要人を中心に使節団を組みヨーロッパへ派遣しました。','今日、文久遣欧使節団と呼ばれておりますが、その中には若き日の福沢諭吉も参加していたことが','知られております。','','その海路の途上、当時イギリス領だったマルタを訪れます（1862年3月28日～31日）。彼らは、現地の','ジョン・ガスパール・ル・マルシャン総督らから厚いもてなしを受け、その感謝のしるしとして持参して','いた甲冑の内から三領を総督へ贈り物として渡しました。','','本品はその三領のうちの一領です。それらはバレッタの宮殿武器庫に保管・展示されておりましたが','第二次世界大戦中の空襲とそれを避ける為に不適切な保管場所に置かれていたため、著しく劣化','が進み深刻なダメージを受けました。また、現在残る古写真を見ても、3領の甲冑のパーツが入り混','じって1領の甲冑として展示された様子が伺えます。今日と違って情報量の極端に少ない時代、日本','の甲冑についてほとんど知識が得られない状況のなか、苦心して展示していた様子が伺えます。古','写真ではマルタにおいて作られたマネキンのような木の人形に甲冑を着せて展示されていました。'],r,256,13.6,22,j)
  say('修復プロジェクト',r,628,14.5,{weight:700})
  lines(['163年の時を経て、長年の念願であった甲冑修復のため、この貴重な甲冑は2023年に日本へ送られ','ることとなりました。駐日マルタ大使のアンドレ・スピテリ閣下のコーディネートにより、京都市にある','京都美術品修復所（株式会社 宮帯）に修復作業が託され、修復は2025年まで続きました。作業全般','については、古田織部美術館館長・同修復所所長の宮下玄覇氏の指導のもと、各種調査および、失','われた部品の復元と損傷部分の修復が行われました。'],r,650,13.6,22,j)
  say('歴史的意義',r,790,14.5,{weight:700})
  lines(['この甲冑は幕末における日欧外交を物語る貴重な品であり、甲冑づくりの名工 明珍流の現存する','数少ない作品の一つとして、学術的価値が非常に高いものです。','','今回の修復を経て、マルタ共和国としては両国の友好の証として末永く大切に保管して参ります。'],r,812,13.6,22,j)
  code(2690,900,72);say('Explore more.',2726,862,12.5,{weight:600,align:'center'});say('さらに詳しく見る',2726,880,12.5,{weight:600,align:'center'})
  // 三枚の記録写真は複写せず、写っている甲冑の置き方と背景の明暗だけを示す。
  for(const [x,w,t,back] of [[l,290,'1880’s~','#8d8279'],[l+366,380,'2023','#2c3040'],[l+826,330,'2025','#37322c']]){
   say(t,x,1032,19,{weight:700});rect(x,1050,w,424,back)
   const g=c.createLinearGradient(x,1050,x,1474);g.addColorStop(0,'rgba(255,240,215,.2)');g.addColorStop(1,'rgba(0,0,0,.4)');rect(x,1050,w,424,g)
   const m=x+w/2
   if(t==='2023'){for(let i=0;i<6;i++)for(let k=0;k<4;k++){rect(m-140+k*76,1120+i*54,50-rnd()*12,30+rnd()*12,['#6d3a24','#9a5a34','#19181b','#54504a'][(i+k)%4])}}
   else{
    c.fillStyle='#1c1b1d';c.beginPath();c.ellipse(m,1172,34,26,0,0,7);c.fill();c.beginPath();c.moveTo(m-46,1204);c.lineTo(m+46,1204);c.lineTo(m+66,1330);c.lineTo(m+34,1440);c.lineTo(m-34,1440);c.lineTo(m-66,1330);c.fill()
    if(t==='2025'){rect(m-8,1192,16,84,'#ddd8cc');rect(m-30,1200,7,40,'#c75727');rect(m+23,1200,7,40,'#c75727')}
    else for(const g of [-1,1]){c.strokeStyle='#4a423c';c.lineWidth=5;c.beginPath();c.moveTo(m+g*110,1060);c.lineTo(m+g*40,1470);c.stroke()}
   }
  }
  border(a,56)
 }
 // 考古三点と造形・工芸
 const more=['Explore more in Japanese, English, and Maltese languages.','英語・日本語・マルタ語でさらに詳しくご覧いただけます。'],brief=['Explore more.','さらに詳しく見る']
 short('cip',['Cippus of Malta'],'マルタのキップス',['2nd Century BC','紀元前2世紀'],['The Cippus is a symbolic icon for the Maltese Islands, considered as','important as the Rosetta Stone for deciphering Phoenician Script.  The','bilingual Phoenician and Greek inscriptions on its base show an offering','made by two brothers to an important god of the city of Tyre.'].map(t=>t),['キップスはマルタ諸島を象徴する遺物で、フェニキア文字解読においてロゼッタ','ストーン同様の重要性を持ちます。基部のフェニキア語とギリシャ語の二言語碑','文は、ティルス市の主要な神に捧げられた2人兄弟の奉納文が記されています。'],more)
 short('maj',['Majmuna Stone Replica'],'マジュマの石（複製）',['1174 AD','西暦1179年'],['The “Majmuna Stone” represents one of the most important Islamic','artifacts from the Arab period in Malta and dates to 1174 AD. This','tombstone of a young Muslim woman named Maimūnah is beautifully','carved in Kufic script with a memorial prayer together with Qur’anic','verses on the subject of death.'],['この「マジュマの石」は、マルタにおけるアラブ支配時代（1174年）を代表する重','要なイスラム遺物の一つです。マイムーナという名の若いムスリム女性の石碑','で、クーフィー文字で美しく刻まれた追悼の祈りと、死を関するクルアーンの一','節が見られます。'],more)
 short('fat',['Neolithic Seated Figure','(Commonly known as “The Fat Lady”)'],'新石器時代の座像（通称"ふくよかな女性"）',['Neolithic Period 3800 – 2500 BC','紀元前3800-2500年'],['Referred to as ‘The Fat Ladies’, ‘Mother Goddess’, or ‘Goddess of fertility’,','these statues were very probably carved to portray abundance. The fact','that most of them have a socket instead of a head means that the head','was interchangeable.'],['「太った女性像」「母なる女神」「豊穣の女神」と呼ばれるこれらの像は、豊かさを','表現したものと考えられています。多くの像に頭部がなく差し替え可能な構造','から、儀式的な用途に使われた可能性が示唆されます。'],more)
 short('glass',['Glass Ornaments'],'ガラス製オーナメント',['Paul Said – Valletta Glass','ポール・サイドーヴァレッタ・グラスv'],['These handcrafted wooden earrings are fun and abstract','interpretations of Malta’s most iconic symbols – the famous Maltese','cross, the island’s colorful doors as well as its iconic fishing boats called','Luzzu, with their decorative eyes offering protection to the fishermen.','All earrings are cut from sustainably grown birch wood, hand painted in','acrylic and adorned with sparkly zirconia stones. The results of this','specialized wood crafting process are colorful jewelry creations that','instantly trigger memories.'],['これらの美しいガラス製オーナメントは、洗練されたデザインとさりげない高級','感を兼ね備えている。ブルーラグーン・ベースは、その美しい色合いと優雅なフォ','ルムで、花を活けるのに最適。滑らかな曲線と鮮やかな色彩が目を引き、空間の','中心となる存在感を放つ。','','ブルーラグーン・デコラティブプレートは、豊かな色合いと洗練された形が印象','的なアートピースで、どんな空間にも上質な彩りを添える。','どちらの作品にも25カラットの金があしらわれており、その華やかさに一層の輝','きを加えている。'],brief)
 {
  const a=sheet(area.mari),l=86,r=570,y=1360
  say('MARÌ',l,y+106,29,{weight:700});say('Christian Bezzina',l,y+142,19.5,{color:'#4c494d'})
  lines(['MARÌ is a unique artistic project that breathes new life into the','traditional ‘għonnella’ (women’s headdress/cloak), a historical Maltese','garment worn for centuries by women of all social classes. While the','wealthy and the poor wore the ‘għonnella’, the richer garments were','often adorned with elegant decorations that set them apart. This iconic','piece of Maltese heritage began to decline after World War II and had','completely vanished by the end of the 20th century. Through MARÌ, this','tradition is reimagined with a contemporary touch, using more durable','materials to ensure its legacy continues.','','More than just a revival, MARÌ is a work of art crafted from scrap metal,','shaped into unique pieces that honour history and personal heritage.','The name pays tribute to the creator’s grandmother, Marì Emanuela,','with Marì inscribed on the base and the letter E on the ‘għonnella’,','symbolising a deep connection between past and present. By merging','innovation with tradition, MARÌ transforms the ‘għonnella’ into a lasting','piece of cultural and artistic significance.'],l,y+200,19,36,{w:420})
  say('マリー',r,y+106,27,{weight:700});say('クリスティアン・ベッジーナ',r,y+142,18.5,{color:soft})
  lines(['マリー（MARÌ）は、伝統的なマルタの衣装「オネッラ（għonnella）」に新たな命を','吹き込む、ユニークなアートプロジェクトである。オネッラは何世紀にもわたり、','マルタのすべての社会階層の女性たちに着用されてきた象徴的な衣服であり、','裕福な女性たちはその装いに華やかな装飾を加えて、貧しい女性たちとの差別','化を図っていた。第二次世界大戦後、この衣装は徐々に姿を消し、20世紀末に','は完全に見られなくなった。','','マリーはこの伝統を、より耐久性のある素材を用いて現代的に再解釈したもの','で、単なる復刻ではなく、個人のルーツと歴史に敬意を表する芸術作品として生','まれた。本作は廃材から成形された一点物であり、その名称は制作者の祖母「','マリー・エマヌエラ」に捧げられたものである。台座には「Marì」の名が、オネッラ','には「E」の文字が刻まれ、過去と現在の深い絆を象徴している。革新と伝統が','交差するこの作品は、オネッラを文化的かつ芸術的に意義ある形で未来へとつ','なぐ、永続的なメッセージとなっている。'],r,y+200,18.5,36,{w:416})
  code(l+16,y+892,84);say('Explore more.',l+122,y+940,15.5,{weight:600});say('さらに詳しく見る',l+122,y+965,15,{weight:600})
  border(a,54)
 }
 // 陳列棚の右と左下。見出しは写真で読め、本文は行の長さと濃淡だけ。
 const guide=(x,y)=>brief.forEach((s,i)=>say(s,x,y+i*20,13,{weight:600}))
 for(const [k,t,n,m,ja,by]of [['borg','Stephanie Borg® Mediterranea Collection',11,8,'ステファニー・ボージュ®地中海コレクション',['Stephanie Borg','ステファニー・ボージュ']],['ear','Handcrafted Wooden Earrings',9,7,'ハンドメイドの木製イヤリング',['Theresa Boerschlein','テリーザ・ボーシュライン']],['bags','Merkaba Bags Collection',15,12,'マカババッグコレクション'],['lutz','Luzzu',18,16,'ルッツ',['Mark Borg','マーク・ボージュ']]]){
  const a=sheet(area[k]),[x,y,w,h]=a
  say(t,x+66,y+86,24,{weight:700,w:400});if(ja)say(ja,x+500,y+86,24,{weight:700,w:390}) /* 和文の題が読めない板は空ける（未確認） */
  grey(x+66,y+134,390,n,27,8);grey(x+500,y+134,390,m,27,8)
  if(by)by.forEach((s,i)=>say(s,x+[66,500][i],y+112,14.5,{color:soft}))
  code(x+66,y+h-132,66);guide(x+148,y+h-104);border(a,44)
 }
 // 右壁の作品横、左通路の奥、黒い表示器の脇にある未読の掲示。読めない字は描かない（未確認。読めたら字を入れる）。
 {const [x,y]=area.unread;c.save();c.translate(x,y);c.scale(.625,.625);rect(0,0,960,576,paper);grey(66,134,390,10,29,9);grey(500,134,390,9,29,9);code(66,444,66);border([0,0,960,576],44);c.restore()}
 {const [x,y]=area.tall;c.save();c.translate(x,y);c.scale(.3125,.3125);rect(0,0,960,1152,paper);grey(66,134,390,24,30,11);grey(500,134,390,20,30,11);code(66,980,70);say('Glass Ornaments',66,86,24,{weight:700});say('ガラス製オーナメント',500,86,24,{weight:700});say('Olivia Said – Mdina Glass',66,112,14.5,{color:soft});say('Agape Large Dimi Vase',66,150,14.5,{weight:700});say('アガペ・ラージ・ディミ・ベース',500,150,14.5,{weight:700});guide(152,1010);border([0,0,960,1152],48);c.restore()}
 // 絵皿の右の柱にある2枚。上が陶器、下が絵画。本文は空ける。後の絵が変わらないよう、乱数は元へ戻す。
 {const keep=seed
  for(const [k,en,ja,by,subs]of [['earthen','Glazed Earthenware','釉薬仕上げの陶器',['Christopher Saliba'],[]],['painting','Paintings','絵画',['Michelle Gialanze','ミシェル・ジャランセ'],[['Earthen Echoes: Healing Vessels (the lady painting)','大地からの響き：癒しの器（絵を描く女性）'],['Life Etched in Stone (the eye painting)','石に刻まれた命（目の絵）']]]]){
   const [x,y]=area[k];c.save();c.translate(x,y);c.scale(.3125,.3125);rect(0,0,960,576,paper)
   say(en,66,86,24,{weight:700});say(ja,500,86,24,{weight:700});by.forEach((s,i)=>say(s,[66,500][i],112,14.5,{color:soft}))
   subs.forEach((q,i)=>q.forEach((s,j)=>say(s,[66,500][j],150+i*140,14.5,{weight:700,w:390})))
   code(66,444,66);guide(148,472);border([0,0,960,576],44);c.restore()}
  seed=keep}
 {const a=sheet(area.stamp);rect(160,2510,22,18,'#b83a3a');rect(226,2510,16,16,'#7e2736');say('Stamp Station',210,2592,37,{weight:700,align:'center'});say('スタンプコーナー',210,2642,34,{weight:700,align:'center'});border(a,34)}
 for(const k of ['left','right']){
  const a=sheet(area[k]),[x,y,w,h]=a,m=x+w/2,n=y+h/2,g=k==='left'?-1:1,d=k==='left'?58:86
  for(const q of [y,y+h-32]){c.save();c.beginPath();c.rect(x,q,w,32);c.clip();for(let i=0;i*32<w;i++)motif(i%6,x+i*32,q,32);c.restore()}
  c.strokeStyle='#111';c.lineWidth=k==='left'?15:19;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(m-g*d,n);c.lineTo(m+g*d,n);c.moveTo(m+g*d*.38,n-d*.6);c.lineTo(m+g*d,n);c.lineTo(m+g*d*.38,n+d*.6);c.stroke();c.lineCap='butt'
 }
 {
  const [x,y]=sheet(area.notice);rect(x+132,y+44,28,24,'#c23a4b');rect(x+240,y+44,20,20,'#8a2438')
  say('Notice of Filming',x+210,y+122,40,{weight:700,align:'center'});say('撮影のお知らせ',x+210,y+168,38,{weight:700,align:'center'});grey(x+36,y+206,348,9,18,7);grey(x+36,y+392,348,9,18,7)
 }
 // 献立。94.6秒の画像で全行を判読。
 {
  const a=sheet(area.menu),[x,y]=a,red='#5b2230',m=x+500,serif='Georgia,"Times New Roman",serif',l=x+66,r=x+540
  c.fillStyle='#dcbba4';c.beginPath();c.moveTo(x,y+128);c.lineTo(x+80,y+92);c.lineTo(x+52,y+158);c.lineTo(x+84,y+216);c.lineTo(x,y+180);c.fill()
  say('THE',m,y+110,27,{weight:700,color:red,align:'center',font:serif})
  c.fillStyle='#d2a583';c.fillRect(m-38,y+122,76,54);c.fillStyle='#f3ecec';c.fillRect(m-32,y+126,64,46)
  c.save();c.translate(m,y+148);c.fillStyle='#4a4245';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,0);c.lineTo(-9,-21);c.lineTo(0,-15);c.lineTo(9,-21);c.fill()}c.restore()
  rect(m-150,y+163,96,3,'#d2a583');rect(m+58,y+163,96,3,'#d2a583')
  say('MALTA',m,y+258,86,{weight:700,color:red,align:'center',font:serif,w:300});say('T A B L E',m,y+302,33,{color:red,align:'center',font:serif,w:134})
  rect(m-154,y+290,80,3,'#d2a583');rect(m+76,y+290,64,3,'#d2a583')
  say('BEERS',l,y+376,29,{weight:700,color:red,font:serif});say('FOOD MENU',r,y+376,28,{weight:700,color:red,font:serif})
  rect(l,y+406,392,310,'#6a262f');rect(l+22,y+424,348,274,'#1f4d97')
  c.save();c.beginPath();c.rect(l+22,y+424,348,274);c.clip();c.translate(l+170,y+560);c.rotate(-.42);rect(-108,-220,214,470,'#d9d9dd');rect(-108,-62,214,92,'#f0ca2b');rect(-108,30,214,50,'#28407c');say('CISK',0,18,84,{weight:900,color:'#c5202c',align:'center'});say('EXCEL',0,69,40,{weight:700,color:'#eee',align:'center'});say('LOW-CARB LAGER',0,104,17,{weight:700,color:'#28407c',align:'center'});c.restore()
  const item=(px,py,name,desc,price)=>{say(name,px,py,23.5,{weight:700,w:400});let k=py+26;for(const t of desc){say(t,px,k,16,{w:392});k+=17.4}say(price,px,k+22,22,{weight:700,color:red})}
  item(l,y+762,'Cisk Lager',['Cisk Lager is a golden, bottom-fermented lager with','a balanced character, rich hop aroma, and pleasant','bitterness, staying true to its original 1929 recipe.','ゴールデンカラーの下面発酵ラガーで、バランスの','取れた味わい、豊かなホップの香り、心地よい','苦味が特徴。'],'¥1,200')
  item(l,y+956,'Cisk Excel',['Cisk Excel is Malta’s first low-carb lager, retains Cisk','Lager’s taste and alcohol level with 50% fewer carbs.','チスク・エクセルはマルタ初の低糖質ラガー。'],'¥1,200')
  item(l,y+1096,'Draft Lager Beer',['生ビール'],'¥700')
  item(r,y+450,'Spaghetti biz-Zalza tal-Fenek',['Spaghetti with Traditional','Maltese Bone-in Rabbit Stew Sauce','マルタ伝統の骨付きウサギシチューのスパゲッティ'],'¥2,500')
  item(r,y+612,'Spaghetti biz-Zalza tal-Qarnit',['Spaghetti with Traditional','Maltese Octopus Stew Sauce','マルタ伝統のタコシチューのスパゲッティ'],'¥2,500')
  item(r,y+770,'Ravjul tan-Nanna',['Traditional Ravioli with Tomato & Basil Sauce','リコッタのラビオリ トマトとバジルソース'],'¥2,200')
  item(r,y+898,'Imqaret bil-Ġelat',['Date Fritters with Ice Cream','デーツフリッターとアイスクリーム'],'¥1,200')
  item(r,y+1026,'Ġelat tan-Nanna',['Traditional Maltese cinnamon ice-cream','served with Savoiardi biscuits and chocolate syrup','マルタ風ジェラート'],'¥1,000')
  say('EXPO',m-46,y+1262,19,{weight:700,color:'#c44',w:42});say('2025',m-46,y+1280,17,{weight:700,color:'#48a',w:42});rect(m+34,y+1246,22,28,'#a02335');say('MALTA',m+64,y+1260,15,{weight:700});say('マルタ',m+64,y+1278,15)
 }
 // 円形作品三点と額二点。色の配置を参照した描き起こし。写真は使わない。
 const disc=(k,fn)=>{const [x,y,w]=area[k];c.save();c.beginPath();c.rect(x,y,w,w);c.clip();c.translate(x+w/2,y+w/2);fn(w/2);c.restore()}
 const blot=(x,y,r,f,s=1)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r*s,rnd()*3,0,7);c.fill()}
 // 左：左右の黒い弧、中央の黒い楕円と上下の細い切れ目、間に残る黄。縁に暗赤の擦れ。
 disc('disc1',r=>{rect(-r,-r,2*r,2*r,'#dfb912')
  const scrape=(n,fx)=>{for(let i=0;i<n;i++){const [x,y]=fx();c.save();c.translate(x,y);c.rotate(1.57+(rnd()-.5)*.7);c.globalAlpha=.3+.4*rnd();rect(0,0,8+rnd()*34,1.5+rnd()*3.5,rnd()>.35?'#8d1a22':'#4b1120');c.restore()}c.globalAlpha=1}
  c.fillStyle='#150e19'
  for(const g of [-1,1]){c.beginPath();c.moveTo(g*r,-r);c.lineTo(g*.44*r,-r);c.bezierCurveTo(g*.27*r,-.45*r,g*.27*r,.4*r,g*.47*r,r);c.lineTo(g*r,r);c.fill()}
  c.beginPath();c.ellipse(0,0,.34*r,.5*r,0,0,7);c.fill()
  c.fillStyle='#dfb912';for(const g of [-1,1]){c.beginPath();c.moveTo(-.035*r,g*.53*r);c.lineTo(.012*r,g*.27*r);c.lineTo(.04*r,g*.53*r);c.fill()}
  scrape(150,()=>{const g=rnd()>.5?1:-1,y=(rnd()*2-1)*r;return [g*(.36+.13*(y/r)**2+Math.abs(rnd()-.35)*.3)*r,y]});scrape(70,()=>{const a=rnd()*6.283,q=.55+.42*rnd();return [Math.cos(a)*.31*r*q,Math.sin(a)*.47*r*q]})
 })
 disc('disc2',r=>{rect(-r,-r,2*r,2*r,'#e6be4a')
  for(let i=0;i<1900;i++){const a=rnd()*6.283,q=Math.sqrt(rnd()),x=Math.cos(a)*q*r,y=Math.sin(a)*q*r,s=Math.sin(a),k=Math.cos(a),t=rnd(),h=s>.3?(t>.45?'#2f6f96':t>.2?'#7fa483':'#d8d1a0'):s<-.2&&k<.15?(t>.5?'#d23a4a':t>.25?'#e2705f':'#f0a23a'):k<-.3?(t>.5?'#df5a2c':'#f1c23c'):(t>.5?'#f2c93c':'#e9a13a');c.globalAlpha=.16+.55*q;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=q<.4?(t>.7?'#f7ecb4':'#f0cf45'):h;c.beginPath();c.ellipse(0,0,9+20*q,3.5+5*rnd(),0,0,7);c.fill();c.restore()}c.globalAlpha=1})
 // 右：左上の赤紫から右下の暗い葡萄色へ移り、中央やや左に淡黄の形。
 disc('disc3',r=>{rect(-r,-r,2*r,2*r,'#8c2f3c')
  for(let i=0;i<2100;i++){const a=rnd()*6.283,q=Math.sqrt(rnd()),x=Math.cos(a)*q*r,y=Math.sin(a)*q*r,t=(x+.45*y)/r,m=rnd();c.globalAlpha=.2;blot(x,y,6+rnd()*24,t<-.35?(m>.4?'#b8587a':'#c97b6b'):t<.12?(m>.45?'#a73b45':'#c4623e'):m>.4?'#4a1f36':'#6b2a3e',.7)}
  for(let i=0;i<420;i++){const a=rnd()*6.283,q=Math.sqrt(rnd());c.globalAlpha=.25;blot(-.12*r+Math.cos(a)*q*.36*r,.12*r+Math.sin(a)*q*.5*r,6+rnd()*13,q<.72?'#e7c65a':'#d98740',.8)}
  c.globalAlpha=1;c.strokeStyle='#c4772f';c.lineWidth=.035*r;c.beginPath();c.arc(0,0,.975*r,1.9,4.4);c.stroke()})
 for(const k of ['face1','face2']){
  const [x,y,w,h]=area[k],X=t=>x+t*w,Y=t=>y+t*h
  const daub=(n,fx,list,a=.28,z=9)=>{for(let i=0;i<n;i++){const [u,v]=fx();c.globalAlpha=a*(.6+.6*rnd());blot(X(u),Y(v),z*(.4+rnd()),list[rnd()*list.length|0],.35+.4*rnd())}c.globalAlpha=1}
  const curve=(pts,col,z,a=1)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=z;c.lineCap='round';c.beginPath();c.moveTo(X(pts[0]),Y(pts[1]));for(let i=2;i<pts.length;i+=4)c.quadraticCurveTo(X(pts[i]),Y(pts[i+1]),X(pts[i+2]),Y(pts[i+3]));c.stroke();c.lineCap='butt';c.globalAlpha=1}
  const fill=(pts,col,a=1)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.moveTo(X(pts[0]),Y(pts[1]));for(let i=2;i<pts.length;i+=4)c.quadraticCurveTo(X(pts[i]),Y(pts[i+1]),X(pts[i+2]),Y(pts[i+3]));c.fill();c.globalAlpha=1}
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
  if(k==='face1'){
   // 渦模様の頭布、額から下を画面いっぱいに占める顔、右の赤い布。
   rect(x,y,w,h,'#4b3f39');daub(520,()=>[rnd(),rnd()*.52],['#2f2a2a','#66564a','#7e5b4a','#8b4d42','#54524a'],.3,20)
   for(let i=0;i<15;i++){const u=.08+.21*(i%5)+.07*(i%2),v=.05+.13*(i/5|0)+.03*(i%3),g=i%2?1:-1;c.strokeStyle=i%3?'#241f20':'#94705a';c.lineWidth=5;c.globalAlpha=.62;c.beginPath();for(let a=0;a<8.2;a+=.35){const q=5+a*3.6;c.lineTo(X(u)+g*Math.cos(a)*q,Y(v)+Math.sin(a)*q*1.25)}c.stroke()}c.globalAlpha=1
   fill([.8,.42,1.02,.6,1.05,1.02,.9,1.05,.7,1.04,.86,.7,.8,.42],'#8e4436');daub(130,()=>[.8+.2*rnd(),.45+.55*rnd()],['#a9523f','#6d3029','#b86a50'],.3,12)
   fill([.13,.52,.3,.4,.52,.41,.78,.42,.87,.55,.9,.82,.72,1.02,.5,1.1,.28,1.02,.08,.84,.13,.52],'#a88e72')
   daub(380,()=>[.2+.58*rnd(),.46+.52*rnd()],['#b69b7d','#a4896d','#bfa88a','#998067'],.24,17);daub(170,()=>[.12+.14*rnd(),.52+.46*rnd()],['#7a5a49','#8d6551','#6c5546'],.26,14);daub(130,()=>[.74+.12*rnd(),.55+.4*rnd()],['#7f6a55','#8b6b54'],.25,13)
   fill([.1,.5,.3,.36,.52,.4,.76,.37,.9,.53,.7,.455,.5,.46,.28,.45,.1,.5],'#3a302e',.85)
   for(const g of [-1,1]){const u=.5+g*.185
    curve([u-.13,.553+(g>0?-.004:.012),u,.515,u+.13,.553+(g>0?.012:-.004)],'#3d2f29',9,.85)
    daub(60,()=>[u-.11+.22*rnd(),.565+.045*rnd()],['#5f4a40','#73594a'],.3,9)
    fill([u-.105,.597,u-.02,.563,u+.105,.597,u,.624,u-.105,.597],'#d3c5b2');blot(X(u+.004),Y(.594),12.5,'#2b211e',1);blot(X(u+.018),Y(.589),2.6,'#efe6d8',1)
    curve([u-.115,.6,u-.02,.555,u+.115,.6],'#241b1a',6.5);curve([u-.09,.607,u,.631,u+.095,.605],'#4d3a32',3,.8)}
   curve([.44,.6,.455,.69,.425,.735],'#7c6350',6,.6);curve([.57,.62,.56,.69,.585,.735],'#87705a',5,.4);curve([.425,.742,.455,.762,.485,.749],'#4a342c',5,.85);curve([.53,.749,.56,.762,.585,.742],'#4a342c',5,.85);daub(45,()=>[.47+.07*rnd(),.62+.11*rnd()],['#c9b396'],.3,8)
   fill([.355,.862,.43,.826,.505,.842,.575,.826,.655,.862,.5,.874,.355,.862],'#8d3f3a');fill([.37,.868,.5,.877,.64,.868,.61,.925,.5,.93,.4,.925,.37,.868],'#a9544a');curve([.375,.866,.5,.878,.64,.866],'#3b1f1f',4.5);curve([.45,.905,.5,.912,.56,.904],'#cb8a78',4,.6)
   daub(150,()=>[.22+.5*rnd(),.93+.07*rnd()],['#96705a','#a37b63'],.3,12)
  }else{
   // 写真では反射のため上左が読めない。確認できた褐色・灰緑・淡紅の広がりだけを示す。
   rect(x,y,w,h,'#7b6d5c');daub(420,()=>[rnd(),rnd()],['#6a5747','#8a7560','#75705f','#5f6257'],.3,24)
   daub(230,()=>[.42+.25*rnd(),.15+.85*rnd()],['#8f927f','#7c8577','#a19c87'],.28,17);daub(150,()=>[.6+.4*rnd(),.05+.4*rnd()],['#9c6a55','#82523f','#a98370'],.28,17);daub(120,()=>[.05+.35*rnd(),.55+.4*rnd()],['#8d5a55','#a2736c','#6b4c3d'],.28,16);daub(70,()=>[.72+.25*rnd(),.6+.35*rnd()],['#55483b','#7d4a3d'],.3,17)
   curve([.4,.13,.5,.1,.6,.15],'#3f3a35',6,.55);curve([.68,.3,.76,.27,.84,.31],'#3f3a35',5,.45);daub(26,()=>[.47+.1*rnd(),.14+.05*rnd()],['#3d3a37'],.4,7);daub(22,()=>[.3+.06*rnd(),.82+.05*rnd()],['#4e6276'],.4,8)
  }
  c.restore()
 }
 // 字形の写し取り。文字の濃度を起伏として石に使う。
 for(const [k,m]of [['kufic',stone],['mark',cippus]]){
  const [x,y,w,h]=area[k],raw=typeof atob==='function'?atob(m.bits):'';rect(x,y,w,h,'#000')
  for(let j=0;j<m.h;j++)for(let i=0;i<m.w;){
   const on=q=>raw.charCodeAt((j*m.w+q)>>3)>>(7-((j*m.w+q)&7))&1
   if(!on(i)){i++;continue}
   let e=i+1;while(e<m.w&&on(e))e++
   rect(x+i,y+j,e-i,1,'#fff');i=e
  }
 }
 // 陳列棚の小物
 {const [x,y]=area.tile,sets=[['#efe9df','#7b2f36','#9a5a4a','#6a2c4a','#c78f62'],['#ece8e2','#a34b3a','#d08a70','#8c2f2c','#e0b48a'],['#e9e6e2','#345d86','#7f9bb1','#a3466a','#d7b95d']];for(let j=0;j<2;j++)for(let i=0;i<6;i++)motif((i*2+j*3+1)%6,x+i*96+2,y+j*96+2,92,sets[(i+j)%3])}
 {const [x,y]=area.ring;for(let i=0;i<6;i++){rect(x+i*80,y,78,90,'#efece5');if(i<4){c.fillStyle=['#58b0ae','#e0b53b','#4f9fb7','#cf3b34'][i];c.beginPath();c.moveTo(x+i*80+8,y+72);c.lineTo(x+i*80+39,y+26);c.lineTo(x+i*80+70,y+72);c.fill();c.strokeStyle=i===3?'#cf3b34':'#c5352f';c.lineWidth=6;c.beginPath();c.moveTo(x+i*80+6,y+58);c.lineTo(x+i*80+39,y+20);c.lineTo(x+i*80+72,y+58);c.stroke();c.fillStyle='#f0d24d';c.fillRect(x+i*80+16,y+60,46,16);for(const g of [28,50]){c.fillStyle='#222';c.beginPath();c.arc(x+i*80+g,y+67,3.6,0,7);c.fill()}}else for(let k=0;k<44;k++){c.fillStyle=i===4?['#b88746','#4a3a2c'][k%2]:['#4e84a8','#cbb68b'][k%2];const a=k*2.4;c.beginPath();c.arc(x+i*80+39+Math.cos(a)*k*.62,y+48+Math.sin(a)*k*.62,3.6,0,7);c.fill()}}}
 {const [x,y,w,h]=area.weave;rect(x,y,w,h,'#c9b69a');for(let j=0;j<9;j++)for(let i=0;i<30;i++){c.save();c.translate(x+i*10+5,y+j*10+5);c.rotate(Math.PI/4);rect(-3,-3,6,6,['#6f3f3a','#4c4a52','#a07a4b'][j%3]);c.restore()}}
 {const [x,y,w,h]=area.leaflet;rect(x,y,w,h,'#d9d3cb');rect(x,y,w*.42,h,'#1f1d1e');['VISIT THE','STUDIO','BOUTIQUE','OR SHOP','ONLINE'].forEach((t,i)=>say(t,x+6,y+62+i*13,11,{weight:700,color:'#e9e4dc',w:54}));for(let i=0;i<9;i++)rect(x+w*.47+(i%3)*27,y+12+(i/3|0)*34,23,29,['#a48f77','#746a62','#c2ad8e'][i%3])}
 {const [x,y,w,h]=area.cisk;rect(x,y,w,h,'#dcdce0');rect(x,y+130,w,116,'#f0ca2b');rect(x,y+246,w,60,'#28407c');say('CISK',x+w/2,y+222,92,{weight:900,color:'#c5202c',align:'center',w:w-20});say('EXCEL',x+w/2,y+292,46,{weight:700,color:'#fff',align:'center'})}
 {const [x,y,w,h]=area.exit;rect(x,y,w,h,'#0a7d4d');rect(x+150,y+18,64,100,'#f4f7f1');c.strokeStyle='#0a7d4d';c.lineWidth=11;c.beginPath();c.moveTo(x+192,y+50);c.lineTo(x+176,y+76);c.lineTo(x+198,y+96);c.moveTo(x+176,y+76);c.lineTo(x+158,y+104);c.stroke();c.fillStyle='#0a7d4d';c.beginPath();c.arc(x+194,y+36,8,0,7);c.fill();c.fillStyle='#f4f7f1';c.beginPath();c.moveTo(x+28,y+68);c.lineTo(x+66,y+34);c.lineTo(x+66,y+56);c.lineTo(x+122,y+56);c.lineTo(x+122,y+80);c.lineTo(x+66,y+80);c.lineTo(x+66,y+102);c.fill()}
 // 上映前後の待機画面。38.4秒の画像の全文と中央の振り分け。
 {
  const [x,y,w,h]=area.screen,m=x+w/2,font='"Futura","Jost","Century Gothic",'+sans;rect(x,y,w,h,'#000')
  const o={color:'#fff',weight:500}
  const ja=['波をとらえよ。','','太陽と海、それはいのちの源。','海の緑藻は、地球上のすべての熱帯雨林よりも多くの酸素をこの惑星にもたらす。','碧き海なくして、緑は生まれない。','','マルタは、日本と同じく海に抱かれし島国。','地中海の中央に位置し、過去・現在・未来を通じて巡りくる機会の波を巧みにとらえてきた。']
  const en=['Catch the wave.','','The Sun and the Sea, givers of life.','Green algae in the sea creating more oxygen on the planet than all the rainforests.','There is no green without blue.','','Malta, like Japan, is an island nation in the middle of the Mediterranean Sea,','catching the wave of opportunity throughout the past, present and future.']
  let q=y+46;for(let i=0;i<8;i++){if(ja[i]){say(ja[i],m-34,q,33,{...o,align:'right'});say(en[i],m+34,q,35,{...o,font})}q+=ja[i]?48:26}
 }
 const map=new T.CanvasTexture(board)
 map.flipY=false;map.anisotropy=small?4:8;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 return map
}
