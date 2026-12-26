// C19 の掲示。来場写真で読めた文言と行組みだけを描き起こす。写真は貼らない。
// 読み取れない行は文字の並びの濃淡だけを残し、文言は作らない。
import * as T from './lib/three.module.min.js'
import {murals,MURAL,sketches} from './hall-c19-murals.js'
const latin='"Avenir Next","Poppins","Century Gothic","Futura","Helvetica Neue",sans-serif'
const kana='"Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif'
export const SHEET=[2048,2624]
// 版面の配置 [x,y,幅,高さ]
export const cells={
 serbia:[0,0,760,1130],shine:[768,0,860,760],grow:[768,768,860,760],enjoy:[0,1136,760,560],
 life:[1636,0,412,500],wide:[0,1704,1100,344],black:[1108,1536,940,512],
 listen:[1636,508,200,150],speak:[1844,508,204,150],entrance:[1636,666,200,80],mascot:[1844,666,204,80],
 tv:[1636,754,412,250],clock:[1636,1012,412,130],stamp:[1636,1150,200,260],nft:[1844,1150,204,260],
 blackja:[0,2500,940,92],here:[1636,1418,412,110],
 pirot:[0,2060,360,130],sirogojno:[368,2060,360,130],fortress:[736,2060,360,130],vinca:[1104,2060,400,130],studenica:[1512,2060,400,130],
 uvac:[0,2198,360,64],felix:[368,2198,360,64],ramonda:[736,2198,360,64],marble:[1104,2198,400,64],
 kilim:[0,2270,190,225],house:[198,2270,210,225],tower:[416,2270,250,225],figure:[674,2270,180,225],church:[862,2270,260,225],
 flower:[1130,2270,190,225],bird:[1328,2270,250,225],mosaic:[1586,2270,230,225],zone:[1824,2270,220,150],
 human:[948,2500,1096,30],power:[948,2534,540,26],together:[948,2564,540,26],innov:[1496,2534,548,26],togetherK:[0,2594,1000,28],powerK:[1020,2594,1000,28]
}
const place=(set,[W,H])=>(name,part=[0,0,1,1])=>{
 const [x,y,w,h]=set[name]
 return [(x+part[0]*w)/W,(y+part[1]*h)/H,part[2]*w/W,part[3]*h/H]
}
export const at=place(cells,SHEET)
// 一階の飲食の版。壁の線画は 1m を 190 画素、品書きは A4 を 262×371 で持つ。
export const CAFE=[2048,1184]
export const cafeCells={
 forest:[0,0,621,701],tree:[629,0,507,551],bough:[1144,0,361,494],food:[1513,0,262,371],drink:[1783,0,262,371],
 hop:[1513,379,236,342],order:[1757,379,250,340],river:[1144,502,162,300],town:[0,709,796,422],
 tag0:[1312,729,180,124],tag1:[1496,729,180,124],tag2:[1680,729,180,124],tag3:[1864,729,180,124],
 tag4:[1312,857,180,124],tag5:[1496,857,180,124],tag6:[1680,857,180,124],next:[1864,857,88,124],
 kilim:[1312,989,380,190],cushion:[1700,989,190,190],exit:[1898,989,146,116],
 screenA:[804,810,300,166],screenB:[804,984,300,190]
}
export const cafeAt=place(cafeCells,CAFE)
export function sheets(mobile){
 if(typeof document==='undefined')return {text:null,mural:null,cafe:null,dispose(){}}
 const list=[]
 const page=(w,h,scale,draw)=>{
  const c=document.createElement('canvas');c.width=Math.round(w*scale);c.height=Math.round(h*scale)
  const g=c.getContext('2d');if(!g)return null
  g.scale(scale,scale);draw(g)
  const t=new T.CanvasTexture(c);t.anisotropy=mobile?4:8;t.premultiplyAlpha=true
  // 静止した版なので、転送が済めば描画用の画布を手放す。
  t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1}
  list.push(t);return t
 }
 return {
  text:page(...SHEET,1,words),
  mural:page(...MURAL,mobile?.5:1,murals),
  cafe:page(...CAFE,mobile?.75:1,menus),
  dispose(){for(const t of list){t.onUpdate=null;t.dispose()}}
 }
}
function pen(g,name,set=cells){
 const [x,y,w,h]=set[name]
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
 const say=(t,px,py,size,color,{font=latin,weight=500,max,align='left',track=0}={})=>{
  g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign=align
  if('letterSpacing' in g)g.letterSpacing=track+'px'
  max?g.fillText(t,px,py,max):g.fillText(t,px,py)
  if('letterSpacing' in g)g.letterSpacing='0px'
 }
 const lines=(all,px,py,step,size,color,o={})=>all.forEach((t,i)=>{if(t){
  const [s,m]=Array.isArray(t)?t:[t,o.max];say(s,px,py+i*step,size,color,{...o,max:m})
 }})
 // 文字の存在だけ分かる行。字の幅と行長の濃淡を残す。
 const trace=(widths,px,py,step,size,color)=>{
  g.fillStyle=color;g.globalAlpha=.42
  widths.forEach((m,i)=>{for(let a=0,k=i*7;a<m;k++){const l=size*(.9+((k*37)%23)/9);g.fillRect(px+a,py+i*step-size*.52,Math.min(l,m-a),size*.44);a+=l+size*.36}})
  g.globalAlpha=1
 }
 return {g,w,h,say,lines,trace,end:()=>g.restore()}
}
const box=(g,c,...r)=>{g.fillStyle=c;g.fillRect(...r)}
const J={font:kana,weight:500}
function words(g){
 g.textBaseline='alphabetic'
 {
  const {say,lines,end}=pen(g,'serbia'),c='#dcc29a'
  say('セルビア',14,212,186,c,{font:kana,weight:800,max:732});say('SERBIA',14,410,196,c,{weight:800,max:732})
  say('SOCIETY OF PLAY',16,504,84,c,{weight:700,max:726});say('EXPO 2025 OSAKA',18,592,72,c,{weight:500,max:722,track:3})
  say('遊びの社会',14,688,72,c,{...J,max:392})
  lines(['The moments that shape our journey and the ways we engage','with the world reveal that play is more than just a way to pass',
   'the time — it’s a transformative force woven into every aspect','of life. It blends creativity with structure, helping us connect',
   'with the world, grow, explore, and adapt. Play is how we learn,','discover, and build resilience, turning even the simplest','moments into something extraordinary.'],
   14,752,29,24.5,c,{max:736})
  box(g,c,14,944,150,8)
  lines(['私たちの旅路を形作り、世界との関わり方を示す瞬間は、遊びが単なる','暇つぶしではなく、人生のあらゆる側面に深く根付いた変革の力である',
   'ことを教えて くれます。遊びは創造性と構造を組み合わせ、私たちが','世界とつながり、成長し、探求し、適応するのを助けます。遊びを通じて',
   '私たちは学び、発見し、回復力を養い、最もシンプルな瞬間さえも特別な','ものに変えるのです。'],14,988,26,21.4,c,{...J,max:736})
  end()
 }
 const panel=(name,ink,title,jt,en,ja,step=29,pale='#f2f1ee')=>{
  const {say,lines,end}=pen(g,name)
  const plate=(rows,x,y,h,size,pad,font,weight)=>rows.forEach(([t,w],i)=>{
   box(g,pale,x,y+i*h,w,h+1);say(t,x+pad,y+i*h+h*.73,size,ink,{font,weight,max:w-pad*2})
  })
  plate(title,8,8,68,58,22,latin,700);plate(jt,500,64,58,44,16,kana,600)
  lines(en,8,step<29?250:264,step,step<29?22.6:25,pale,{max:470});lines(ja,500,292,25,17.6,pale,{...J,max:354})
  end()
 }
 panel('shine','#e01b33',[['With Play',330],['Everyone can',450],['Shine',240]],[['遊びで',196],['誰もが輝ける',322]],
  ['Play enables us to push boundaries,','create new forms of expression, and','develop mastery in the arts, sports','and beyond. By engaging with the','world playfully, we not only refine our','skills but also cultivate a deep sense','of purpose and identity.','',
   'Play celebrates the thrill of','breakthroughs and the dedication to','mastering something meaningful,','making space for personal','achievements and contributions that','leave a lasting impact. It is through','play that we express our true selves,','recognise our talents, and refine','them to achieve brilliance.'],
  ['遊びは限界を超え、新しい表現の形を生み','出し、芸術やスポーツなどで熟練を習得する','ことを可能にする。遊び心を持って世界に','関わることで、技術を磨くだけでなく、深い','目的意識やアイデンティティを育むことが','できます。遊びは、突破のスリルや、何か','意義あるものを習得するための献身を称え、','個人の達成や長く影響を与える貢献の','ための場を提供します。遊びを通じて','私たちは真の自分を表現し、才能を認識し、','それを磨いて輝かしい成果を手にする','ことができるのです。'])
 panel('grow','#1763dc',[['With Play',340],['Everyone can',450],['Grow',232]],[['遊びで誰もが',322],['成長できる',272]],
  ['From childhood curiosity to','groundbreaking scientific','discoveries, play lies at the core of','invention and learning. Creative','problem-solving comes to life','through playful engagement,','experimentation, and the process of','trial and error. By embracing play, we','expand our abilities and knowledge.','It fuels our growth, driven by a desire','to explore and the discipline to','persist.','',
   'These processes turn abstract ideas','into practical innovations, allowing','us to test limits, embrace failures,','and uncover new possibilities,','driving both personal development','and societal progress.'],
  ['遊びは幼少期の好奇心から画期的な科学的','発見まで、発明や学習の中心にあります。','創造的な問題解決は、遊びを通じた関わり、','実験、そして試行錯誤によって実現','します。遊びを取り入れることで、私たちは','能力や知識を広げていきます。探求への','欲 求と、粘り強く続ける躾によって成長を','促進します。抽象的なアイデアが実用的な','革新に 変わるプロセスが限界に挑戦し、','失敗を受け入れ、新しい可能性を見出す','ことを可能にし、個人の成長と社会の','発展を後押しします。'],26.4)
 {
  const {say,lines,trace,end}=pen(g,'enjoy'),ink='#34526f',pale='#e9ecee'
  box(g,ink,8,8,262,62);box(g,ink,8,69,330,62)
  say('Everyone',26,54,50,pale,{weight:700,max:226});say('Enjoys Play',26,115,50,pale,{weight:700,max:296})
  box(g,ink,410,32,206,54);box(g,ink,410,85,304,54)
  say('みんなが',428,72,42,pale,{font:kana,weight:600,max:172});say('遊びを楽しめる',428,125,42,pale,{font:kana,weight:600,max:270})
  // 英文の本文は映像でも字形まで読めないため、行の長さだけを残す。
  trace([326,340,318,346,336,310,342,330,322,346,334,340,328,318,336],8,196,23,19,ink)
  lines(['遊びを通じて私たちは世界と関わり、好奇心を','知識に、驚きを理解へと変えていきます。','遊びは物理的な世界を探求する助けて、','社会的な交流を通じて共感や自己認識を','育み、身体の限界に挑むことで強靭さを','養います。遊びは想像力を具体的な成果に','結びつけ、適応力や創造力や個人の成長を','促進する動的な学習方法です。人生のあらゆる','段階で、遊びは私たちの可能性を発見し、','周囲の世界と積極的に関わるための','重要な力であり続けます。'],410,200,23.5,16.2,'#33465a',{...J,max:342})
  end()
 }
 {
  const {say,lines,trace,end}=pen(g,'life'),ink='#d89a12',pale='#efe7da'
  box(g,pale,206,30,198,36);say('全生命体の遊び',218,57,25,ink,{font:kana,weight:600,max:174})
  lines(['動物界では、遊びは生存を超え、生命の','エネルギーと喜びを伝えます。幼い哺乳類の','じゃれ合いや鳥の空中アクロバットまで、','動物たちは遊びを通じて学び、絆を深め、','必要なスキルを培います。この動的な','相互作用は互いや環境との関係を通じて','柔軟性や強さを育み、自然界の活力と調和を','象徴しています。動物たちは遊びを通じて、','単に生き延びるだけでなく、繁栄し、','生命の創造的な本質を体現しているのです。'],204,142,15.2,10.1,pale,{...J,max:204})
  // 英題は後半の「… All Life」だけ、扉越しの写真で確認できる。
  box(g,pale,6,26,92,34);box(g,pale,6,59,106,34);say('All Life',16,85,26,ink,{weight:700,max:88})
  trace([150,146,158,152,150,154,148,0,156,150,154,146,152,150,140],8,142,16,12.5,pale)
  end()
 }
 {
  const {say,lines,end}=pen(g,'wide'),k='#17171b'
  emblem(g,46,20,1);say('EXPO',30,214,50,k,{weight:900,max:138});say('2027',30,258,50,k,{weight:900,max:138})
  say('BELGRADE',34,286,25,k,{weight:400,max:134,track:2});say('SERBIA',36,310,25,k,{weight:400,max:104,track:2})
  say('PLAY',214,88,104,k,{weight:400,max:300,track:12});say('FOR',214,198,104,k,{weight:400,max:226,track:12});say('HUMANITY',214,308,104,k,{weight:400,max:690,track:12})
  say('人類のための遊び',216,338,26,k,{font:kana,weight:400,max:206})
  lines([['The essence of play is both a spontaneous and disciplined act. It is through the',420],['balance of these two forces that play becomes the ultimate tool for engaging with the',420],['world. Whether it be through the dedicated practice of a craft or the spontaneous',420],['exploration of unknown territories, play serves as the universal language of life and',420],'existence.'],482,96,14.2,11.3,k)
  box(g,k,482,166,52,4)
  lines(['遊びの本質は即興性と規律が融合した行為です。この二つの力のバランスで、遊びは　世界と関わる','ための究極の手段となります。職人技を磨くための献身的な練習であれ、未知の領域への自発的な','探索であれ、遊びは人生と存在の普遍的な言語として機能します。'],482,190,14,9.1,k,J)
  end()
 }
 {
  const {say,lines,end}=pen(g,'black'),c='#e9e6df'
  say('EXPO',20,52,52,c,{weight:900,max:150});say('2027',20,98,52,c,{weight:900,max:150})
  say('PLAY FOR',20,190,88,c,{weight:400,max:500,track:7});say('HUMANITY',22,282,88,c,{weight:400,max:556,track:9})
  say('人類のための遊び',24,342,38,c,{font:kana,weight:400,max:302})
  lines(['Belgrade will host its very own celebration of play in 2027, exploring its origins, evolution and its significance in the','contemporary society. Through a series of curated experiences, EXPO 2027 aims to showcase how play, far from being',
   'a mere leisure activity, plays a pivotal role in shaping resilient individuals and communities. As visitors immerse','themselves in the various exhibits and activities, they will witness first-hand the transformative force of play in',
   'fostering a harmonious balance between personal growth and interconnected societal resilience, making play the',['ultimate human superpower. Join us in the shared landscape of play!',506]],24,372,15.2,13.6,c,{max:800})
  box(g,c,24,461,96,4)
  end()
 }
 {
  const {lines,end}=pen(g,'blackja'),c='#e9e6df'
  lines(['2027年、ベオグラードは遊びを祝う特別な場となり、その起源、進化、そして現代社会における重要性を探求します。企画された体験の','数々を通じて、エキスポ2027では遊びが単なる余暇活動ではなく、強靭な個人やコミュニティを形成する上で枢要な役割を果たして','いることを示します。来場者は様々な展示やアクティビティに没入することで、個人の成長と社会の回復力との調和を促進する遊びの','変革的な力を目の当たりにし、遊びが人間にとって究極の力であることを実感するでしょう。私たちと共に、遊びの共有の場に',['参加しましょう。',108]],24,15,16.4,13.2,c,{...J,max:800})
  end()
 }
 {const {say,end}=pen(g,'listen');say('Listen',8,62,60,'#191716',{max:176});say('聴こう',6,132,58,'#191716',{...J,max:172});end()}
 {const {say,end}=pen(g,'speak');say('Speak',8,62,58,'#191716',{max:172});say('話そう',6,132,58,'#191716',{...J,max:172});end()}
 {const {say,end}=pen(g,'entrance');say('Entrance',6,34,34,'#f1eee8',{weight:600,max:160});say('入口',6,70,30,'#f1eee8',{font:kana,weight:600,max:64});end()}
 {const {say,end}=pen(g,'mascot');say('Design your own mascot!',6,32,17,'#2a2726',{weight:600,max:190});say('自分だけのマスコットをデザインしよう!',6,56,12,'#2a2726',{...J,max:192});end()}
 {const {say,end}=pen(g,'here');say('Get your stamp here!',8,34,30,'#efece5',{weight:600,max:300});say('BELGRADE SERBIA',8,92,34,'#efece5',{weight:400,max:330,track:2});end()}
 {const {say,lines,end}=pen(g,'marble');box(g,'#f5f4f0',0,0,400,64)
  lines(['こちらの記念品（GIFT）を1個お持ち帰り下さい。','（セルビア国旗を表現しています。）'],8,15,14,11,'#222',{...J,max:384})
  lines(['Please feel free to take 1 marble home.','(Each marble represents the colours of the Serbian flag.)'],8,45,13,11,'#222',{max:384});end()}
 {const {say,end}=pen(g,'zone');box(g,'#f5f4f0',0,0,220,150);const q={...J,align:'center',max:204}
  say('セルビア館',110,24,13,'#222',q);say('ゾーン名：コネクティング・ライブズ・ゾーン',110,42,10,'#222',q);say('パビリオン番号：C19（ブルー）',110,58,10,'#222',q)
  say('Serbia Pavilion',110,90,12,'#222',{weight:700,align:'center'});say('Zone Name: Connecting Lives Zone',110,108,11,'#222',{weight:700,align:'center',max:204});say('Pavilion Number: C19 (Blue)',110,125,11,'#222',{weight:700,align:'center',max:204});end()}
 // 円に沿って曲げて使う一行の文字
 for(const [n,t,c]of [['human','Play is a Human Superpower. Power of Play Sports. Play Music. Play for Progress. ','#8a6257'],['power','Power of Play  •  Power of Play  •  ','#e8dc2a'],['together','Play together  •  Play together  •  ','#d98fae'],['innov','Play for innovation  •  Play for innovation  •  ','#2a2a5c'],['togetherK','Play together  •  Play together  •  Play together  •  ','#1b1a16'],['powerK','Power of Play  •  Power of Play  •  Power of Play  •  ','#2a0f1e']]){
  const {w,h,say,end}=pen(g,n);g.font=`500 ${h*.8}px ${latin}`;const long=g.measureText(t).width;g.scale(w/long,1);say(t,0,h*.76,h*.8,c,{weight:500});end()
 }
 television(g);clock(g);desk(g);heritage(g);icons(g)
}
// 2027年の標章。色の重なる丸い枝を曲線で描く。
export function emblem(g,x,y,k){
 g.save();g.translate(x,y);g.scale(k,k)
 const petal=(c,p,r)=>{g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=r;g.beginPath();g.moveTo(...p[0]);g.quadraticCurveTo(...p[1],...p[2]);g.stroke()}
 petal('#7ea4d8',[[46,16],[46,40],[56,66]],24);petal('#ef3f67',[[14,18],[18,44],[38,74]],27)
 petal('#efd81f',[[116,14],[120,50],[108,78]],29);petal('#f2962f',[[60,72],[84,80],[104,80]],20)
 petal('#7a2b8f',[[22,98],[40,92],[66,88]],26);petal('#8bb63c',[[120,98],[96,86],[80,86]],27)
 petal('#6f8fd4',[[30,136],[44,120],[52,106]],34);petal('#8d8a50',[[94,138],[84,118],[78,100]],23)
 g.fillStyle='#f0efec';g.beginPath();g.arc(56,58,12,0,7);g.fill();g.restore()
}
// 前室の三連画面。上映は写し取らず、応援席の色の粒と来場写真で確認できた字幕・注意帯で表す。
function television(g){
 const {w,h,say,end}=pen(g,'tv')
 box(g,'#1f3a4c',0,0,w,h)
 const tone=['#c93a3f','#e8e2dc','#7fb2d6','#2a5f97','#d9b9a2','#40434c','#b7ccd8','#8f2430']
 for(let i=0;i<620;i++){
  const a=(i*.61803%1)*w,b=(i*.7549%1)*h*.62,r=3.2+((i*13)%5)
  g.fillStyle=tone[(i*7)%8];g.beginPath();g.ellipse(a,b,r,r*1.35,0,0,7);g.fill()
  if(i%2){g.fillStyle='#d6a98c';g.beginPath();g.arc(a,b-r*1.5,r*.55,0,7);g.fill()}
 }
 box(g,'#b52a33',0,h*.60,w,h*.07);box(g,'#1f9a9c',0,h*.67,w,h*.24)
 say('TAR',6,h*.885,58,'#d7ebea',{weight:800,max:120});say('HIS',w*.69,h*.885,58,'#d7ebea',{weight:800,max:112})
 say('TO NAVIGATE',w-7,h*.735,19,'#ffffff',{weight:800,align:'right',max:130});say('LIFE’S',w-7,h*.80,19,'#ffffff',{weight:800,align:'right'});say('COMPLEXITIES.',w-7,h*.865,19,'#ffffff',{weight:800,align:'right',max:132})
 box(g,'#12306a',0,h*.91,w,h*.09)
 // 三面それぞれに同じ注意帯が流れる。写真で切れている前後は足さない。
 for(let i=0;i<3;i++){
  const a=w*i/3
  say('で保護されています。ビー玉用カプセルの',a+w/6,h*.952,9,'#fff',{font:kana,weight:600,align:'center',max:w/3-22})
  say('FUL WHEN LIFTING YOUR HEAD NEA',a+w/6,h*.99,8,'#5fb0ff',{weight:700,align:'center',max:w/3-22})
  for(const d of [7,w/3-7])box(g,'#e9d23c',a+d-2,h*.93,4,h*.05)
 }
 for(const i of [1,2])box(g,'#08090b',w*i/3-1.6,0,3.2,h)
 end()
}
// 秒読み。会期後半の映像で読める 732 日 00 時間 46 分 32 秒。
const segments={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}
function clock(g){
 const {w,h,say,end}=pen(g,'clock')
 box(g,'#0b0c0f',0,0,w,h)
 const digit=(n,x,y,a,b)=>{
  const t=a*.17,line={a:[t,0,a-2*t,t],d:[t,b-t,a-2*t,t],g:[t,b/2-t/2,a-2*t,t],f:[0,t*.7,t,b/2-t],b:[a-t,t*.7,t,b/2-t],e:[0,b/2+t*.3,t,b/2-t],c:[a-t,b/2+t*.3,t,b/2-t]}
  for(const k of 'abcdefg'){const r=line[k];box(g,segments[n].includes(k)?'#f4f6ef':'#1b1d22',x+r[0],y+r[1],r[2],r[3])}
 }
 let x=14
 for(const [s,l,j]of [['732','Days','日'],['00','Hours','時間'],['46','Minutes','分'],['32','Seconds','秒']]){
  const from=x
  for(const n of s){digit(n,x,42,31,70);x+=36.5}
  say(l,(from+x-6)/2,18,12,'#e8e6df',{align:'center'});say(j,(from+x-6)/2,34,12,'#e8e6df',{font:kana,align:'center'})
  x+=17
 }
 end()
}
function desk(g){
 {
  const {say,end}=pen(g,'stamp')
  box(g,'#f4f3f0',0,0,200,260)
  g.fillStyle='#d9283a';g.beginPath();g.moveTo(108,0);g.quadraticCurveTo(150,20,200,16);g.lineTo(200,0);g.fill()
  g.beginPath();g.moveTo(200,60);g.quadraticCurveTo(166,130,188,240);g.lineTo(200,250);g.fill()
  g.fillStyle='#1c74b8';g.beginPath();g.moveTo(0,40);g.quadraticCurveTo(26,130,8,200);g.lineTo(34,260);g.lineTo(0,260);g.fill()
  say('EXPO2025',72,52,17,'#d9283a',{weight:600,max:84})
  box(g,'#1c74b8',34,76,132,20);say('C19',100,92,15,'#fff',{weight:700,align:'center'})
  g.strokeStyle='#2d3036';g.lineWidth=1.5;g.strokeRect(34,96,132,42);say('セルビア館',100,117,14,'#222',{font:kana,weight:600,align:'center'});say('Serbia Pavilion',100,132,9,'#222',{align:'center'})
  // 円内の公式キャラクターは、向きと形を確認できる版が無いので描かない。
  g.strokeStyle='#d9283a';g.lineWidth=2;g.beginPath();g.arc(100,196,46,0,7);g.stroke()
  say('おすそ!万博!',100,172,10,'#1c74b8',{font:kana,weight:700,align:'center',max:58});say('STAMP! EXPO!',100,229,11,'#d9283a',{weight:700,align:'center',max:62})
  end()
 }
 {
  const {say,end}=pen(g,'nft')
  box(g,'#1c74b8',0,0,204,260);say('スタンプをNFTで',102,34,22,'#fff',{font:kana,weight:700,align:'center',max:184});say('もらおう!',14,62,22,'#fff',{font:kana,weight:700,max:96})
  box(g,'#f3f1ec',22,76,160,142)
  // 印刷コードは読み取り用に複製しない。位置の三つの角印だけを描く。
  for(const [a,b]of [[32,86],[142,86],[32,178]]){box(g,'#24303d',a,b,30,30);box(g,'#f3f1ec',a+5,b+5,20,20);box(g,'#24303d',a+10,b+10,10,10)}
  say('GET the',102,138,15,'#c03045',{weight:700,align:'center'});say('STAMP',102,155,15,'#c03045',{weight:700,align:'center'});say('as NFT!',102,172,15,'#c03045',{weight:700,align:'center'})
  say('Get the stamp as NFT!',102,246,17,'#fff',{weight:700,align:'center',max:182})
  end()
 }
}
// 前室の遺産紹介。正面に直した写真で読めた行だけを文字にし、残りは行の濃淡にする。
function heritage(g){
 const W='#f6f1ea',P='#a5a2a4'
 const put=(name,rows,color)=>{
  const {say,trace,end}=pen(g,name);let y=15
  for(const r of rows){
   if(typeof r==='number'){y+=r;continue}
   if(r.trace){trace([r.trace],4,y,14,10,color);y+=14;continue}
   let x=4
   for(const [t,size,weight,max,ja]of r.parts){say(t,x,y,size,color,{font:ja?kana:latin,weight,max});x+=max+5}
   y+=r.step??14.5
  }
  end()
 }
 const H=(t,m,...rest)=>({parts:[[t,13.5,700,m],...rest]}),E=(t,m)=>({parts:[[t,10.5,500,m]]}),K=(t,m)=>({parts:[[t,13,600,m,1]],step:16}),N=(t,m)=>({parts:[[t,10,500,m,1]],step:14})
 put('pirot',[H('Felting and Wool Processing (Pirot)',292),E('Traditional techniques for processing wool and',268),E('creating handwoven kilims (carpets) are passed',272),E('down for generations, especially in the town of Pirot.',292),6,K('フェルト製作とウール加工（ピロト）',262),N('ウールや手織りキリム（カーペット）製作の伝統技術は特にピロトの',326),N('町で何世代にも わたって受け継がれています。',226)],W)
 put('sirogojno',[{parts:[['Sirogojno',13.5,700,74],['is a picturesque village in Serbia, renowned',10.5,500,234]]},E('for its traditional wooden architecture and artisanal',292),E('crafts, especially distinctive woolen garments.',266),8,{parts:[['シログイノは',13,600,92,1],['セルビアの風光明媚な村で、伝統的な木造建築と',10,500,232,1]],step:16},N('職人技に優れ、特に独特のウール製衣服が有名です。',262)],W)
 put('fortress',[{parts:[['Belgrade Fortress (1-18 cent.)',13.5,700,216],['Situated at the',10.5,500,80]]},E('confluence of the Sava and Danube, the Belgrade Fortress',304),E('has endured 115 sieges in more than two thousand years.',296),8,{parts:[['ベオグラード要塞（1～18世紀）',13,600,208,1],['サヴァ川とドナウ川の',10,500,96,1]],step:16},N('合流点に位置するベオグラード要塞は2,000年以上にわたって115回の',330),N('包囲を耐え抜いてきました。',138)],W)
 put('vinca',[{parts:[['VINČA (5300 - 4300 BC)',13.5,700,176],['During the Neolithic period, the',10.5,500,166]]},E('Vinča culture thrived with urban settlements featuring organized',328),E('streets and buildings, rich craftsmanship and communication systems.',352),8,K('ヴィンチャ文化（紀元前5300年 - 4300年）',268),N('新石器時代、ヴィンチャ文化は都市的な集落で栄え、組織された街路や',340),N('建物や豊かな 職人技やコミュニケーションシステムが存在していました。',346)],W)
 put('studenica',[H('UNESCO - STUDENICA MONASTERY,',262),E('a 12th-cent. Serbian Orthodox monastery in the Raška region,',318),E('is renowned for its stunning architecture and beautiful frescoes.',330),10,K('ユネスコ - ストゥデニツァ修道院',204),{trace:330},{trace:300}],P)
 put('uvac',[H('UVAC SPECIAL NATURE RESERVE’S',246),E('winding river meanders and deep canyons are',246),E('home to one of the Balkans’ largest Griffon vulture colonies.',312)],W)
 put('felix',[H('UNESCO FELIX ROMULIANA (ZAJEČAR 4TH CENT.)',330),{trace:330},{trace:290}],P)
 put('ramonda',[H('RAMONDA SERBICA,',140),E('the Serbian Phoenix Flower, is a rare plant native',262),E('to Serbia’s southern mountains that symbolizes hope, resilience and renewal after WWI.',330)],W)
}
// 遺産紹介の線画。写真から輪郭と主な線を取った簡略図。
function icons(g){
 const W='#f7f3ec',line=(pts,close)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath()}
 const fill=(pts,c=W)=>{line(pts,1);g.fillStyle=c;g.fill()}
 const cut=draw=>{g.save();g.globalCompositeOperation='destination-out';g.strokeStyle=g.fillStyle='#000';draw();g.restore()}
 {
  const {end}=pen(g,'kilim');box(g,W,4,6,180,212)
  cut(()=>{
   for(const y of [40,62,160,182])g.fillRect(4,y,180,4)
   for(const y of [50,170])for(let x=8;x<180;x+=9)g.fillRect(x,y,5,6)
   for(const y of [22,201])for(let x=20;x<184;x+=30){for(const r of [13,6]){g.lineWidth=2.6;line([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],1);g.stroke()}}
   g.lineWidth=5;for(const r of [44,31,18]){line([[94-r*1.5,112],[94,112-r],[94+r*1.5,112],[94,112+r]],1);g.stroke()}
   line([[86,112],[94,106],[102,112],[94,118]],1);g.fill()
   for(const s of [-1,1])for(let i=0;i<5;i++)for(let k=0;k<5-i;k++)g.fillRect(94+s*(82-k*9)-3,76+i*8+(k%2)*2,6,4),g.fillRect(94+s*(82-k*9)-3,144-i*8+(k%2)*2,6,4)
  });end()
 }
 {
  const {end}=pen(g,'house');fill([[6,98],[70,34],[124,20],[204,102],[190,110],[178,98],[178,176],[40,186],[26,176],[26,106]]);box(g,W,64,14,14,30)
  cut(()=>{g.lineWidth=2;for(let i=0;i<9;i++){line([[16+i*12,100-i*1.2],[78+i*5,38-i*2]]);g.stroke()}
   for(let y=112;y<176;y+=8){line([[44,y],[176,y-4]]);g.stroke()}
   for(let i=1;i<6;i++){line([[128-i*8,28+i*11],[128+i*9,28+i*11]]);g.stroke()}
   g.lineWidth=3;line([[44,184],[44,102],[124,30],[190,100]]);g.stroke();for(const x of [84,138]){g.strokeRect(x,122,24,30);line([[x+12,122],[x+12,152]]);g.stroke()}});end()
 }
 {
  const {end}=pen(g,'tower')
  fill([[8,206],[8,130],[30,118],[96,118],[96,84],[122,62],[146,82],[146,60],[152,36],[160,20],[168,36],[172,60],[196,50],[222,52],[222,92],[240,92],[240,204],[206,196],[150,190],[70,206]])
  box(g,W,46,72,8,48);g.fillStyle=W;g.beginPath();g.arc(50,66,7,0,7);g.fill()
  cut(()=>{g.beginPath();g.arc(134,160,15,Math.PI,0);g.lineTo(149,190);g.lineTo(119,190);g.fill();g.beginPath();g.arc(134,122,7,0,7);g.fill()
   for(let x=98;x<146;x+=8)g.fillRect(x,92,4,7);for(let x=12;x<92;x+=9)g.fillRect(x,126,5,5)
   for(const [x,y]of [[156,48],[164,48],[184,76],[204,76],[214,120],[226,120],[190,130]])g.fillRect(x,y,5,13)
   g.lineWidth=2;line([[8,150],[96,142]]);g.stroke();line([[150,184],[238,168]]);g.stroke();line([[180,52],[180,190]]);g.stroke()});end()
 }
 {
  const {end}=pen(g,'figure');g.strokeStyle=W;g.lineCap='round'
  const oval=(x,y,a,b,r,w)=>{g.lineWidth=w;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.stroke()}
  oval(76,34,19,24,.35,9);oval(76,34,6,9,.35,6);oval(80,82,17,20,.3,8);g.fillStyle=W;g.beginPath();g.arc(80,82,7,0,7);g.fill()
  g.lineWidth=9;for(const [i,l]of [[0,18],[1,31],[2,46],[3,60]]){g.beginPath();g.moveTo(92-l,214);g.lineTo(92-l,168-i*13);g.quadraticCurveTo(92-l,128-i*12,92-l*.1,122-i*15);g.quadraticCurveTo(92+l,122-i*16,92+l,168-i*13);g.lineTo(92+l,214);g.stroke()}
  g.beginPath();g.arc(168,212,6,0,7);g.fill();end()
 }
 {
  const c='#aaa7a9',{end}=pen(g,'church')
  fill([[10,214],[14,136],[30,120],[70,118],[70,92],[96,84],[98,52],[112,30],[130,22],[148,30],[162,52],[164,84],[190,92],[190,118],[232,122],[246,138],[250,214]],c);box(g,c,128.5,4,3,20);box(g,c,124,10,12,3)
  cut(()=>{g.lineWidth=2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(130+i*3,26);g.quadraticCurveTo(130+i*12,40,130+i*10,56);g.stroke()}
   for(let x=102;x<160;x+=10){g.beginPath();g.arc(x+3,66,3,Math.PI,0);g.lineTo(x+6,82);g.lineTo(x,82);g.fill()}
   for(const r of [36,28]){g.beginPath();g.arc(130,124,r,Math.PI,0);g.stroke()}
   const win=(x,y,w,h)=>{g.beginPath();g.arc(x+w/2,y,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.fill()}
   win(117,168,26,46);for(const x of [24,42,60,184,204,226])win(x,158,9,26);for(const x of [112,126,140])win(x,124,8,18)
   for(const y of [132,148,194]){line([[14,y],[248,y]]);g.stroke()}});end()
 }
 {
  const {end}=pen(g,'flower'),x=95,y=112
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const p=(r,d)=>[x+Math.cos(a+d)*r,y+Math.sin(a+d)*r];fill([p(30,-.5),p(62,-.33),p(70,-.2),p(80,-.18),p(92,0),p(80,.18),p(70,.2),p(62,.33),p(30,.5)])}
  cut(()=>{g.lineWidth=2;for(let i=0;i<16;i++){const a=i*Math.PI/8;line([[x+Math.cos(a)*16,y+Math.sin(a)*16],[x+Math.cos(a)*(i%2?50:72),y+Math.sin(a)*(i%2?50:72)]]);g.stroke()}
   for(let i=0;i<5;i++){const a=i*1.257;g.beginPath();g.ellipse(x+Math.cos(a)*30,y+Math.sin(a)*30,18,13,a,0,7);g.stroke()}
   g.beginPath();g.arc(x,y,7,0,7);g.fill()});end()
 }
 {
  const {end}=pen(g,'bird');fill([[20,96],[36,70],[62,62],[74,80],[92,70],[150,34],[232,14],[240,120],[196,182],[92,214],[34,140],[48,120]])
  cut(()=>{g.lineWidth=2.4;for(let i=0;i<9;i++){g.beginPath();g.moveTo(104+i*8,84+i*5);g.quadraticCurveTo(160+i*7,60+i*8,226,34+i*13);g.stroke()}
   for(let i=0;i<5;i++){g.beginPath();g.moveTo(70+i*8,190-i*5);g.quadraticCurveTo(120+i*10,150+i*3,190-i*6,172-i*7);g.stroke()}
   g.lineWidth=5;g.beginPath();g.moveTo(70,86);g.quadraticCurveTo(58,112,82,128);g.stroke();g.beginPath();g.arc(44,82,3,0,7);g.fill()});end()
 }
 {
  // 白地の角い図は、写真で格子状の濃淡までしか読めない。
  const {end}=pen(g,'mosaic');g.fillStyle='#bbb8b9'
  for(let j=0;j<10;j++)for(let i=0;i<12;i++)if((i*7+j*5+i*j)%5<3){g.globalAlpha=.35+.13*((i*3+j*7)%5);g.fillRect(10+i*17,12+j*20,15,17)}
  g.globalAlpha=1;end()
 }
}

// ---- 一階の飲食。品書きと札は会期中の写真で読めた品名と価格だけ ----
function menus(g){
 for(const name of ['forest','tree','bough','hop','river','town']){
  const {w,h,end}=pen(g,name,cafeCells);sketches[name](g,w,h);end()
 }
 const serif='"Times New Roman","Hiragino Mincho ProN","Yu Mincho",serif',ming='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif',red='#8a2b33',ink='#2a2624'
 // 赤い見出し、二重線、右上の国名の印
 const head=(say,w,en,ja)=>{
  say(en,14,27,17,red,{font:serif,weight:'italic 700',max:86});say(ja,103,26,8.5,ink,{font:ming,weight:600,max:44})
  say('表記の金額は全て税込価格です。',150,20,4.6,ink,{font:ming,max:62});say('All prices are tax included.',150,27,4.8,ink,{font:latin,max:62})
  box(g,red,13,32,w-26,1.4);box(g,red,13,34.6,w-26,.6);brand(g,w-43,11,.155)
 }
 const item=(say,x,y,m,ja,en,price,size=8.2)=>{
  say(ja,x,y,size,ink,{font:ming,weight:600,max:m-24});if(en)say(en,x,y+7.4,6,ink,{font:serif,weight:'italic 400',max:m-26})
  say(price,x+m,y,8.2,ink,{font:serif,align:'right'});say('(税込 / including tax)',x+m,y+6.6,3.8,ink,{font:ming,align:'right'})
 }
 {
  const {w,h,say,end}=pen(g,'food',cafeCells),title=(en,ja,y)=>{say(en,15,y,11,red,{font:serif,weight:'italic 700'});say(ja,19+{Recommend:56,'Bread & Pie':62,Salad:32,Dessert:42}[en],y,6.2,ink,{font:ming})}
  box(g,'#f3f1ec',0,0,w,h);head(say,w,'Food Menu','料理メニュー')
  title('Recommend','おすすめ',54)
  item(say,18,70,226,'チェヴァピ','Ćevap','480',10);say('セルビアのケバブ風料理',18,84.5,5,ink,{font:ming})
  item(say,18,99,226,'チェヴァピ サンド','Ćevap sando','880',10);say('チェバピをピタで挟みました',18,113.5,5,ink,{font:ming})
  title('Bread & Pie','パン&パイ',134)
  item(say,18,149,105,'ピタ サ シロム','Pita sa Sirom','780');item(say,137,149,107,'ピタ サ メソム','Pita sa Mesom','780')
  item(say,18,175,105,'プロヤ プレーン','Proja plain','250');item(say,137,175,107,'プロヤ ベジタブル','Proja vegetables','250');say('オリジナルコーンブレット',18,190,4.8,ink,{font:ming})
  title('Salad','サラダ',211)
  item(say,18,226,105,'ヨーグルトサラータ','','780');item(say,137,226,107,'ヨーグルトサラータ','','780')
  say('（トマト&キュウリ）',18,235,7,ink,{font:ming,weight:600});say('（トマト&アボガド）',137,235,7,ink,{font:ming,weight:600})
  say('Yogurt Salata (tomato & cucumber)',18,243,5.6,ink,{font:serif,weight:'italic 400',max:92});say('Yogurt Salata (tomato & avocado)',137,243,5.6,ink,{font:serif,weight:'italic 400',max:92})
  title('Dessert','デザート',268)
  item(say,18,283,105,'ベリーヨーグルト','Berry Yogurt','880');item(say,137,283,107,'ヴァニリツェ(3個)','Vanilice (3 pieces)','300')
  item(say,18,312,105,'マンゴーヨーグルト','Mango Yogurt','880')
  say('2025.5.5',w-14,h-12,5,ink,{font:serif,align:'right'});end()
 }
 {
  const {w,h,say,end}=pen(g,'drink',cafeCells)
  box(g,'#f3f1ec',0,0,w,h);head(say,w,'Drink Menu','ドリンクメニュー')
  say('Cocktail',15,54,11,red,{font:serif,weight:'italic 700'});say('カクテル',62,54,6.4,ink,{font:ming,weight:600})
  const list=[['ジントニック','Gin And Tonic'],['フレーバージントニック','Flavored Gin And Tonic'],['ジンバック','Gin Buckwheat'],['ジンライム','Gin And Lime'],['オレンジブロッサム','Orange Blossom'],['ジンリッキー','Gin Rickey'],['ジンコーク','Gin And Coke'],['モスコミュール','Moscow Mule'],['スクリュードライバー','Screwdriver'],['ブラックベリーウォッカトニック','Blackberry Vodka Tonic'],['ジンジャーハイボール','Ginger Highball'],['サングリア','Sangria']]
  list.forEach(([ja,en],i)=>{const y=71+i*24;say(ja,18,y,8,ink,{font:ming,weight:600,max:118});say(en,140,y,6.6,ink,{font:serif,weight:'italic 400',max:74});say('1,000',w-18,y,8.4,ink,{font:serif,align:'right'});say('(税込 / including tax)',w-18,y+6.6,3.8,ink,{font:ming,align:'right'})})
  end()
 }
 // 値札。価格の読めない一枚は品名だけにする。
 const tags=[['ヨーグルトサラータ','(トマト&キュウリ)','Yogurt Salata (tomato & cucumber)','¥780'],['ヨーグルトサラータ','(トマト&アボガド)','Yogurt Salata (tomato & avocado)','¥780'],['ベリーヨーグルト','','Berry Yogurt','¥880'],['マンゴーヨーグルト','','Mango Yogurt','¥880'],['ホームメイド','アイスティ(ピーチ)','Homemade Iced Tea (Peach)','¥600'],['ホームメイド','アイスティ(アップル)','Homemade Iced Tea (Apple)','']]
 tags.forEach(([a,b,en,price],i)=>{
  const {w,h,say,end}=pen(g,'tag'+i,cafeCells),o={align:'center',max:w-14}
  box(g,'#d9b18f',0,0,w,h)
  say(a,w/2,b?34:44,17,ink,{...o,font:ming,weight:700});if(b)say(b,w/2,54,15,ink,{...o,font:ming,weight:700})
  say(en,w/2,b?71:66,10.5,ink,{...o,font:serif,weight:'italic 600'});if(price)say(price,w/2,97,22,ink,{...o,font:serif,weight:600});end()
 })
 {
  const {w,h,say,end}=pen(g,'tag6',cafeCells),o={align:'center',max:w-14}
  box(g,'#dcae8e',0,0,w,h);say('セルビアで人気の洋菓子',w/2,20,10,ink,{...o,font:ming})
  say('ヴァニリツェ(3個)',w/2,43,17,ink,{...o,font:ming,weight:700});box(g,'#6d4a3b',18,50,w-36,.9)
  say('Vanilice (3pieces)',w/2,64,11.5,ink,{...o,font:serif,weight:'italic 700'});say('¥300',w/2,87,21,ink,{...o,font:serif,weight:600});say('(税込 / including tax)',w/2,99,8,ink,{...o,font:ming});end()
 }
 {
  const {w,h,say,lines,end}=pen(g,'order',cafeCells)
  box(g,'#f4f2ee',0,0,w,h)
  lines(['飲み物だけを','注文したい場合は、','こちらでも','ご注文できます。'],24,44,30,25,ink,{font:kana,weight:700,max:204})
  lines(['If you want to','order drink,','you can also','order here.'],24,172,30,28,ink,{weight:800,max:204});brand(g,w/2-31,290,.32);end()
 }
 {
  const {w,h,say,end}=pen(g,'next',cafeCells)
  box(g,'#f1efe9',0,0,w,h);emblem(g,30,56,.42)
  say('DISCOVER',8,20,10,ink,{weight:800});say('EXPO',8,36,16,ink,{weight:900});say('2027',8,51,16,ink,{weight:900});end()
 }
 {
  // 赤地に白と黒の階段状の菱。織りの密度だけを写した簡略。
  const {w,h,end}=pen(g,'kilim',cafeCells);box(g,'#9c1f22',0,0,w,h)
  box(g,'#efe6d6',0,0,w,14);box(g,'#efe6d6',0,h-14,w,14);box(g,'#efe6d6',0,0,14,h);box(g,'#efe6d6',w-14,0,14,h)
  for(let x=4;x<w-8;x+=16)for(const y of [3,h-11])box(g,'#1c1716',x,y,8,8)
  for(let y=18;y<h-20;y+=16)for(const x of [3,w-11])box(g,'#1c1716',x,y,8,8)
  for(const cx of [w*.2,w*.5,w*.8])for(const [c,n]of [['#efe6d6',7],['#1c1716',5],['#9c1f22',4],['#efe6d6',2]])for(let i=-n;i<=n;i++){const k=n-Math.abs(i);box(g,c,cx-(k+.5)*8,h/2+(i-.5)*9,(k*2+1)*8,9.4)}
  end()
 }
 {
  const {w,h,end}=pen(g,'cushion',cafeCells);g.clearRect(0,0,w,h)
  for(const [c,n]of [['#f0ebe2',9],['#b01c26',7],['#f0ebe2',4],['#b01c26',3],['#231d1d',1]])for(let i=-n;i<=n;i++){const k=n-Math.abs(i);box(g,c,w/2-(k+.5)*6.4,h/2+(i-.5)*6.4,(k*2+1)*6.4,6.7)}
  end()
 }
 {
  // 誘導灯の避難口の絵記号
  const {w,h,end}=pen(g,'exit',cafeCells);box(g,'#0e9a55',0,0,w,h);box(g,'#f4fbf4',w*.40,h*.12,w*.42,h*.76)
  g.strokeStyle='#0e9a55';g.lineWidth=11;g.lineCap='round';g.lineJoin='round'
  const go=p=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.stroke()}
  go([[.60,.36],[.55,.58],[.66,.70],[.64,.86]]);go([[.55,.58],[.47,.72],[.36,.74]]);g.lineWidth=8;go([[.60,.38],[.70,.50],[.77,.46]]);go([[.60,.38],[.50,.42],[.45,.54]])
  g.fillStyle='#0e9a55';g.beginPath();g.arc(w*.65,h*.24,9,0,7);g.fill();end()
 }
 // 二つの画面。上映は写し取らず、写真の色合いだけの静かな面にする。
 for(const [name,base,tone]of [['screenA','#b9d3e6',['#e8eef2','#8db4d2','#d9a7b4','#c4574f','#f1e9e2']],['screenB','#241c5a',['#3e57c4','#c33a86','#7a3bb0','#f0883e','#58b7d8']]]){
  const {w,h,end}=pen(g,name,cafeCells);box(g,base,0,0,w,h);g.globalAlpha=.34
  for(let i=0;i<26;i++){const a=(i*.618%1)*w,b=(i*.7549%1)*h,l=60+(i*37%70);g.strokeStyle=tone[i%5];g.lineWidth=10+(i*13%22);g.lineCap='round';g.beginPath();g.moveTo(a-l,b+l*.2);g.quadraticCurveTo(a,b-l*.35,a+l,b+l*.1);g.stroke()}
  g.globalAlpha=1;end()
 }
}
// 品書きの右上の印。円の中の赤・青・白の波と国名。
function brand(g,x,y,k){
 g.save();g.translate(x,y);g.scale(k,k)
 g.fillStyle='#1d3f7d';g.beginPath();g.arc(50,50,48,0,7);g.fill()
 g.lineCap='round'
 for(const [c,a,b]of [['#c8313a',34,15],['#f2efe9',55,11],['#4f8fc4',74,12]]){g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(14,a);g.quadraticCurveTo(38,a-22,54,a);g.quadraticCurveTo(68,a+16,86,a-6);g.stroke()}
 g.fillStyle='#2a2624';g.textAlign='left';g.font='700 28px '+kana;g.fillText('セルビア',112,46,92);g.font='800 34px '+latin;g.fillText('SERBIA',112,80,98)
 g.restore()
}
