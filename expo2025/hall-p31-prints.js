// P31 館内の印刷面と映像の静止表現。写真は貼らず、会期の実写で読めた文と版面だけを描く。
// 肖像は人物を特定できない灰色の半身像、投稿文は記名を除いて判読できた短文だけ。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const gothic='"Noto Sans JP","Hiragino Sans","Yu Gothic",Meiryo,sans-serif'
const mincho='"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif'
const serif='Georgia,"Times New Roman",serif'
const round='"Avenir Next",Montserrat,"Century Gothic",Futura,sans-serif'
const wall='#ece9ea',red='#d3222f',deep='#9d1420',pink='#f0b3a8',pale='#f8dcd5',ink='#2c2b2e',grey='#6a686b'
// [左,上,幅,高さ]　2048四方。uvは hall-p31.js の rect() で求める。
export const P={
 title:[0,0,900,250],titleEn:[920,0,900,150],
 block:i=>[(i%4)*508+4,262+Math.floor(i/4)*492,500,480],
 list:[0,1252,300,520],tv:[312,1252,400,700],
 caption:[724,1252,860,150],power:[724,1412,480,60],quote:[1600,1252,120,500],
 cross:[724,1480,560,130],theater:[724,1612,760,130],
 shop:i=>[724+i*132,1752,128,150],tablet:[1740,1252,300,230],exit:[1740,1490,240,120],
 koto:[1300,1412,280,190],card:i=>[1500+(i%4)*132,1760+Math.floor(i/4)*92,128,88],book:i=>[1740+i*100,1620,96,130]
}
// 上段 2048×820 は肖像壁へ投影する静止画、下段は14枚の幕。
export const S={cast:[0,0,2048,820],portrait:i=>[(i%7)*292+2,824+Math.floor(i/7)*340,288,336]}
function sheet(w,h,k,fn){
 const c=document.createElement('canvas')
 c.width=Math.round(w*k);c.height=Math.round(h*k)
 const g=pen(c.getContext('2d'),letters)
 g.scale(k,k);fn(g)
 const t=new T.CanvasTexture(c)
 t.anisotropy=8;t.premultiplyAlpha=true
 return t
}
function kit(g){
 const fill=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)}
 const text=(s,x,y,size,k=ink,font=gothic,weight=500,width)=>{
  g.font=weight+' '+size+'px '+font;g.fillStyle=k;g.fillText(s,x,y,width)
 }
 const disc=(x,y,r,k,s=r,a=0)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,r,s,a,0,7);g.fill()}
 const poly=(v,k)=>{g.fillStyle=k;g.beginPath();v.forEach(p=>g.lineTo(...p));g.closePath();g.fill()}
 const line=(v,w,k)=>{g.strokeStyle=k;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();v.forEach(p=>g.lineTo(...p));g.stroke()}
 const curve=(d,k,w)=>{const p=new Path2D(d);if(w){g.strokeStyle=k;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=k;g.fill(p)}}
 return {g,fill,text,disc,poly,line,curve}
}
// 解説8節。見出し・番号付き項目は5月と会期中の2組の写真で照合した文。
// 判読できない本文は載せない（調査/返却/親への報告.md に残す）。
const blocks=[
 [1,['紛争から','いのちを救うために'],'To save lives in conflict',[],
  [['01','傷病者を搬送する'],['02','医療救護を行う'],['03','生活必需品を提供する'],['04','離散した家族の再会を支援する'],['05','自由を奪われた人々の声を聴く'],['06','国際人道法の遵守を呼びかける']]],
 [1,['コミュニティの','回復力(レジリエンス)を','高めるために'],'To strengthen resilience of communities',['災害発生時の被害を最小限に抑え、被災地の早期復興のため','地域コミュニティ全体の対応力を高めます。'],
  [['10','救急法を広める・実践する'],['11','気候変動のリスクに取り組む'],['12','感染症を予防する']]],
 [1,['日常を','取り戻すために'],'To support people recovering from crises',['緊急支援のみならず、長期的な復興を見据えた','多岐にわたる活動を通じ、被災した人々の生活を支えます。'],
  [['16','移民・避難民を支援する'],['17','生計の立て直しを支援する'],['18','子どもたちの教育を支援する']]],
 [0,['人道支援活動の','基盤を整えるために'],'To strengthen foundations for humanitarian activities',['いついかなる場合でもいのちと尊厳を守るため、','人道支援をより効果的かつ持続可能なものにしていきます。'],
  [['24','赤十字の会員を募集する'],['25','赤十字活動の研修の講師になる'],['26','赤十字の看護師になる']]],
 [0,['自然災害から','いのちを救うために'],'To save lives from natural disasters',[],
  [['07','医療救護を行う'],['08','避難生活を支援する'],['09','こころのケアを行う']]],
 [0,['災害に','備えるために'],'To prepare for disasters',['災害が起きた後だけでなく、','個人や家族が災害に対して具体的な準備を行います。'],
  [['13','災害時の炊き出しレシピを考える'],['14','防災セミナーに参加する'],['15','救急法講習に参加する']]],
 [0,['医療と福祉を','支えるために'],'To support medical and welfare services',['人々の健康と福祉の向上に貢献し、よりよい社会の実現を目指します。'],
  [['19','医療従事者を支援する'],['20','献血をする・呼びかける'],['21','子どもたちの福祉を支える'],['22','高齢者の福祉を支える'],['23','障がい者の福祉を支える']]],
 [0,['次世代に','つなぐために'],'To pass on to future generations',['「苦しんでいる人を救いたい」という人道的価値を'],[]]
]
function drawing(k,i,x,y){
 const {g,disc,poly,line,curve}=k
 g.save();g.translate(x,y)
 const hand=(u,v,s,c)=>{g.save();g.translate(u,v);g.scale(s,Math.abs(s));curve('M0 0C-4-40-34-62-34-104C-34-116-20-116-18-104L-14-78L-14-132C-14-144 0-144 0-132L2-80L6-136C7-148 20-146 20-134L18-80L26-122C29-132 40-129 38-118L30-40L30 0Z',c);g.restore()}
 const cross=(u,v,s,c)=>{g.fillStyle=c;g.fillRect(u-s,v-3*s,2*s,6*s);g.fillRect(u-3*s,v-s,6*s,2*s)}
 if(i===0){
  hand(35,178,-.98,pink);hand(150,178,.98,pink);disc(93,66,42,red,58)
  for(const d of [0,28,56])line([[58,60+d],[88,38+d],[128,18+d]],5,'#fff6f2')
 }else if(i===1){
  disc(24,30,20,pale,13);line([[26,46],[18,62],[28,62],[20,82]],3,red)
  for(const [u,r]of [[92,24],[138,30]]){disc(u,38,r,red,34);disc(u+10,70,r,deep,28)}
  curve('M20 186C26 112 60 92 96 96C140 100 168 134 172 186Z',red);disc(78,72,22,pink);curve('M56 66C60 44 96 44 100 68C86 58 70 58 56 66Z',deep);hand(84,140,.42,pink)
 }else if(i===2){
  curve('M56 40H92V14H74V4H122V14H106V40H168V74H118C104 74 100 80 100 98H66V72C66 56 56 56 56 40Z',red)
  poly([[66,120],[118,112],[126,166],[70,172]],'#ef8f83');hand(48,196,.64,pink)
 }else if(i===3){
  disc(98,96,88,red);curve('M12 104L70 70L118 98L92 128L40 132Z',pink);curve('M184 70L122 62L84 92L104 134L150 128Z','#f7cbc2')
  curve('M10 96L44 70L58 116L20 134Z','#fff');curve('M186 58L148 56L146 112L184 120Z','#fff')
 }else if(i===4){
  for(const [u,v,q]of [[50,38,16],[116,24,17]]){disc(u,v-3,q+1.5,'#5a1a22');disc(u+2,v+4,q-2,pink)}curve('M66 72C78 40 156 40 164 92V150H76Z',deep);curve('M4 188C2 110 24 74 62 78C96 84 108 118 106 188Z',red)
  poly([[110,142],[176,136],[178,186],[110,188]],pale);cross(144,164,5,red)
 }else if(i===5){
  disc(90,25,18,'#5a1a22');disc(94,32,15,pink);curve('M60 62C82 34 136 42 140 92L126 160H74L56 176L44 164Z',red);hand(140,78,.44,pink)
  poly([[82,132],[124,128],[122,176],[86,176]],'#3a1620');curve('M30 196C28 160 70 154 104 162L184 170V198Z',red)
  curve('M18 100C2 84 6 72 18 80C30 72 36 86 18 100Z',red);disc(12,184,14,'#3a1620');disc(15,180,12,pink)
 }else if(i===6){
  g.strokeStyle=red;g.lineWidth=4;g.strokeRect(20,8,44,62);poly([[42,24],[52,44],[42,54],[32,44]],red)
  hand(42,176,.62,pink);disc(104,34,17,pink);curve('M66 186C68 112 84 74 108 76C146 78 168 118 172 186Z',pale)
  curve('M42 70C40 130 92 150 104 118C116 92 142 78 158 100C172 122 146 152 132 134',red,4);disc(130,112,20,'#fff');cross(130,112,4,red)
 }else{
  disc(96,34,20,pink);disc(48,86,16,pink);disc(148,86,16,pink)
  curve('M52 124C60 62 132 62 142 124Z',red);curve('M4 188C10 108 92 104 96 188Z','#e35a55');curve('M94 188C98 108 184 106 190 188Z',deep)
 }
 g.restore()
}
// 解説写真は人物・場面を再現できないため、色面と人の位置だけの濃淡に留める。
function scene(k,x,y,w,h,seed){
 const {g,fill,disc}=k
 const tones=[['#756f69','#38343a'],['#a99e8f','#4d4644'],['#8f9a9b','#3a4148'],['#b1a08c','#70343a']][seed%4]
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
 fill(x,y,w,h,tones[0]);fill(x,y+h*.62,w,h*.38,'#5a5350')
 for(let i=0;i<4;i++){const u=x+w*(.14+.25*i+.04*Math.sin(seed*7+i*3)),v=y+h*(.42+.1*Math.sin(seed*3+i*5));disc(u,v+h*.42,w*.12,i%2?tones[1]:'#8d3b3c',h*.34);disc(u,v,w*.052,'#a98876')}
 g.restore()
}
function wallPrints(k){
 const {g,fill,text,disc,line,poly}=k
 let [x,y]=P.title
 text('想いを行動に移すために',x+4,y+92,78,red,gothic,700,880)
 text('互いを想い合うことから始まった赤十字の人道活動。',x+6,y+160,34,ink,gothic,500,820)
 text('あなたの想いと交わる活動はありますか？',x+6,y+214,34,ink,gothic,500,680);
 [x,y]=P.titleEn
 text('To turn your thoughts into action',x,y+48,46,red,round,600,780)
 text('The humanitarian mission of the Red Cross and Red Crescent began with people caring for each other.',x,y+92,20,ink,round,500,880)
 text('Are there any activities that intersect with your thoughts?',x,y+122,20,ink,round,500,560)
 blocks.forEach(([world,head,en,body,items],i)=>{
  [x,y]=P.block(i)
  const label=world?'国際｜International':'国内｜Domestic'
  if(world){fill(x,y+2,132,24,red);text(label,x+7,y+19,14,'#fff',gothic,600,118)}
  else{g.strokeStyle=red;g.lineWidth=1.3;g.strokeRect(x+1,y+3,118,22);text(label,x+8,y+19,14,red,gothic,500,104)}
  drawing(k,i,x+306,y)
  const size=head.length>2?33:39
  // 実物も、絵にかかる見出しの行は壁色の下地ごと上に重ねている。
  g.font='500 '+size+'px '+gothic
  head.forEach((s,j)=>{const v=y+68+j*(size+9);fill(x-2,v-size*.92,Math.min(316,s.length*size)+8,size*1.14,wall);text(s,x,v,size,ink,gothic,500,316)})
  let v=y+84+head.length*(size+9)
  text(en,x,v,16,ink,round,500,i===3?296:400);v+=25
  for(const s of body){text(s,x,v,13,ink,gothic,400,430);v+=18}
  v=Math.max(v+10,y+284)
  const rows=Math.ceil(items.length/2)
  items.forEach(([n,s],j)=>{const u=x+(j<rows?0:242),w=v+(j%rows)*30;text(n,u,w,17,red,round,700);text(s,u+27,w,15,ink,gothic,500,212)})
  for(let j=0;j<3;j++)scene(k,x+j*132,y+390,128,86,i*3+j)
  g.fillStyle='#fbf7f3';g.beginPath();g.moveTo(x+398,y+390);g.lineTo(x+446,y+390);g.arc(x+446,y+433,43,-1.571,1.571);g.lineTo(x+398,y+476);g.fill()
  text('Touch',x+410,y+412,15,red,round,700);text('NFC',x+444,y+446,14,red,round,700)
  line([[412,450],[424,432],[436,440],[428,456]].map(([a,b])=>[x+a,y+b-6]),2,red)
 });
 [x,y]=P.list
 disc(x+150,y+60,138,pale,46)
 text('日本赤十字社を知る',x+70,y+54,18,red,gothic,600,160);text('活動に参加する',x+92,y+80,18,red,gothic,600,120);
 // 献血キャンペーンのサイネージ。会場で読めた文だけを組み、キャラクターと連絡先は描かない。
 [x,y]=P.tv
 fill(x,y,400,700,'#0b0c10');fill(x+8,y+76,384,552,'#e9f3fa')
 text('大阪・関西万博',x+96,y+136,28,ink,gothic,700,208)
 fill(x+8,y+150,384,56,'#c2222e');text('国際赤十字・赤新月運動館',x+22,y+190,32,'#fff',gothic,700,356)
 text('献血キャンペーン',x+88,y+252,30,ink,gothic,700,224)
 text('令和7年4月13日(日)',x+88,y+304,24,ink,gothic,700,224);text('〜10月13日(月)',x+116,y+342,24,ink,gothic,700,180);
 [x,y]=P.caption
 fill(x,y,860,150,'#6f726a')
 text('石巻赤十字病院に掲げられていた赤十字旗',x+16,y+30,20,'#fff',gothic,500,390);text('（東日本大震災時）',x+8,y+52,17,'#fff',gothic,500,180);
 ['東日本大震災で津波の被害を免れた石巻赤十字病院は、発災から100日間で','1万8千人以上の患者を受け入れ、地域の人々の命を守る「最後の砦」になりました。','当時病院前に1か月間掲げられていたこの旗は、風雪にさらされ擦り切れながらも、','「すべての患者を受け入れる」という赤十字の決意の象徴でした。'].forEach((s,i)=>text(s,x+16,y+76+i*19,13,'#f4f3ec',gothic,400,390))
 text('The Red Cross flag hoisted at the Japanese Red Cross Ishinomaki Hospital',x+440,y+28,12,'#fff',round,500,395)
 text('at the time of the Great East Japan Earthquake',x+440,y+44,12,'#fff',round,500,270);
 [x,y]=P.power
 text('The Power of Humanity',x+4,y+42,42,'#fff',serif,700,470);
 [x,y]=P.quote
 Array.from('人間を救うのは、').forEach((s,i)=>text(s,x+(s==='、'?38:8),y+44+i*44-(s==='、'?22:0),42,'#fff',mincho,600))
 Array.from('人間だ。').forEach((s,i)=>text(s,x+(s==='。'?40:8),y+346+i*44-(s==='。'?22:0),42,'#fff',mincho,600));
 for(const [key,s,w]of [['cross','CROSS',540],['theater','THEATER',744]]){[x,y]=P[key];text(s,x+8,y+112,142,'#d8332f',round,600,w)}
 Array.from('SHOP').forEach((s,i)=>{const [u,v]=P.shop(i);g.textAlign='center';text(s,u+64,v+128,150,red,round,600,116);g.textAlign='left'});
 [x,y]=P.tablet
 fill(x,y,300,230,'#f1eff7');g.textAlign='center'
 text('TAP TO START',x+150,y+58,20,ink,round,700)
 const steps=[['タブレットにあなたの','メッセージを書く','Write your message','on the tablet.'],['メッセージに','指を置いて想いを込める','Place your finger on the message','to imbue it with your thoughts.'],['メッセージウォールに現れ、','想いがつながる','Your message will appear','on the message wall,']]
 steps.forEach((s,i)=>{
  const u=x+52+i*98
  fill(u-31,y+78,62,46,'#fbfaf8')
  if(i===0)line([[u-14,y+116],[u+2,y+92],[u+14,y+108]],5,grey)
  if(i===1){disc(u,y+98,12,'#c9c7ce');line([[u,y+98],[u+4,y+118]],6,grey)}
  if(i===2)disc(u,y+99,8,grey)
  text(s[0],u,y+142,8.4,ink,gothic,600,92);text(s[1],u,y+154,8.4,ink,gothic,600,92)
  text(s[2],u,y+169,6.4,grey,round,500,92);text(s[3],u,y+178,6.4,grey,round,500,92)
 })
 g.textAlign='left';
 [x,y]=P.exit
 fill(x,y,240,120,'#f4fff8');fill(x+92,y+10,60,100,'#11a05b')
 disc(x+126,y+32,8,'#fff');line([[122,46],[116,70],[128,84],[122,102]].map(([a,b])=>[x+a,y+b]),8,'#fff');line([[116,70],[102,80],[98,96]].map(([a,b])=>[x+a,y+b]),7,'#fff');line([[104,60],[122,50],[138,62]].map(([a,b])=>[x+a,y+b]),6,'#fff');
 [x,y]=P.koto
 fill(x,y,280,190,'#f3f2ee');fill(x+14,y+63,13,13,ink);fill(x+146,y+64,12,12,ink);text('コトセン',x+33,y+76,18,ink,gothic,700);text('KOTO-SEN',x+164,y+76,16,ink,round,700)
 for(let i=0;i<3;i++){g.strokeStyle='#b9b7b2';g.lineWidth=1.4;g.beginPath();g.ellipse(x+70+i*58,y+122+i*9,58,20,.18*(i-1),0,3.1);g.stroke()}
 ;[['¥3,900','(税込)'],['¥550','(税込)'],['¥660','(税込)'],['¥1,210','(税込)'],['¥1,320','(税込)'],['¥770','(税込)']].forEach(([a,b],i)=>{
  [x,y]=P.card(i);fill(x,y,128,88,'#c8202d');fill(x+5,y+5,118,78,'#fff');fill(x+5,y+5,118,42,'#c8202d');text(a,x+12,y+38,27,'#fff',gothic,700,74);text(b,x+88,y+36,11,'#fff',gothic,600)
 });
 ['#f2ead9','#efb566','#e9e9e6'].forEach((c,i)=>{[x,y]=P.book(i);fill(x,y,96,130,c);line([[x+20,y+24],[x+70,y+60],[x+30,y+104]],2,i===1?'#d2552e':'#a9a59b')})
}
// 肖像壁に映る場面。実写「ふとした時に心に浮かぶ」の版面、赤い線の通過点は壁の実寸。
function castPrint(k){
 const {g,fill}=k,X=u=>u*2048/8.95,Y=y=>(3.55-y)*820/3.55
 fill(0,0,2048,820,'#dfe5fb')
 const wash=g.createLinearGradient(0,0,2048,0)
 wash.addColorStop(0,'rgba(255,255,255,.5)');wash.addColorStop(.5,'rgba(236,240,255,.1)');wash.addColorStop(1,'rgba(158,172,226,.42)')
 g.fillStyle=wash;g.fillRect(0,0,2048,820)
 const v=[[-.1,1.47],[.54,1.81],[1.07,1.92],[1.41,1.98],[1.85,1.96],[2.54,1.83],[3.07,1.64],[3.7,1.45],[4.39,1.30],[4.98,1.17],[5.66,1.03],[6.5,.92],[7.6,.87],[9.05,.95]].map(([a,b])=>[X(a),Y(b)])
 g.strokeStyle='#d01522';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(...v[0])
 for(let i=1;i<v.length-1;i++)g.quadraticCurveTo(...v[i],(v[i][0]+v[i+1][0])/2,(v[i][1]+v[i+1][1])/2)
 g.lineTo(...v.at(-1));g.stroke()
 const t=(s,u,y,size,w,font)=>k.text(s,X(u),Y(y),size,'#272a3c',font,500,w)
 // 文の左端と字幅は、同じ場面の実写で両側の幕の縁から割り出した。
 t('ふとした時に心に浮かぶ',3.12,2.63,50,X(2.46),mincho);t('あのとき、あの人',3.68,2.35,50,X(1.72),mincho)
 t('Sudden memories that pop in to our minds',2.85,2.14,31,X(2.64),serif);t('That time, that person',3.62,2.00,31,X(1.33),serif)
}
function portraits(k){
 const {g,fill,disc,curve}=k
 // 髪・被り物・服の外形だけを変える。顔立ちは描かず、実在の人の複写にしない。
 const types=[0,1,0,2,3,4,5,4,5,2,6,7,2,4]
 types.forEach((type,i)=>{
  const [x,y,w,h]=S.portrait(i)
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  fill(x,y,w,h,'#dcdde2');fill(x+(i%2?0:w-44),y,44,h,'#eceef3')
  g.translate(x+w*(.47+.05*Math.sin(i*2.3)),y+h*.40);g.scale(1.04+.1*Math.sin(i),1.04+.1*Math.sin(i))
  const skin=['#a9a9ae','#b9b9be','#8b8b91','#c0c0c4'][(i*3)%4],hair=['#6c6c73','#77777e'][i%2],cloth=['#909097','#c7c8cd','#7c7c84','#a3a3aa'][(i*5)%4]
  curve('M-128 210C-124 116-66 104-30 92L30 92C68 104 126 118 130 210Z',cloth);curve('M-24 54H24V104C10 118-10 118-24 104Z',skin)
  if(type===4){curve('M-76 116C-92 30-74-78 0-80C76-78 92 30 78 118C40 140-40 140-76 116Z',hair);disc(0,4,42,skin,57)}
  else{
   if(type===6)curve('M-60 116C-82 60-74-84 2-84C74-84 80 40 68 120C54 112 48 90 46 60L-44 58C-46 84-50 108-60 116Z',hair)
   disc(0,2,48,skin,64)
   if(type===3)curve('M-49 14C-46 84 46 84 49 14C42 34 24 30 0 31C-24 30-42 34-49 14Z',hair)
   if(type===2)curve('M-52-2C-56-88 56-88 52-2C40-52-38-54-52-2Z',hair)
   else if(type===1)curve('M-53 10C-72-60-46-92 6-90C58-88 70-46 53 8C50-14 44-30 34-40C10-24-20-26-40-38C-48-24-50-10-53 10Z',hair)
   else if(type===7)curve('M-50-4C-58-70-34-82-14-84C-10-100 18-102 22-84C48-78 58-50 50-4C46-34 28-46 2-46C-26-46-44-34-50-4Z',hair)
   else if(type!==5)curve('M-53 4C-62-40-58-78-26-86C6-96 48-92 56-54C60-30 56-8 53 6C50-12 46-24 38-34C20-36 4-44-8-50C-20-40-36-34-46-26C-50-16-52-6-53 4Z',hair)
   else curve('M-49-10C-44-78 44-78 49-10C30-46-30-46-49-10Z',hair)
   if(type===7)for(let j=0;j<5;j++){g.strokeStyle=j%2?'#7a7a80':'#c9c9ce';g.lineWidth=5;g.beginPath();g.arc(0,66,46+j*11,.35,2.8);g.stroke()}
  }
  // 誰でもない顔。目鼻の影だけを淡く置き、表情や特徴は付けない。
  const soft=(x,y,a,b,c,k)=>{g.save();g.translate(x,y);g.scale(1,b/a);const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,'rgba(52,52,60,'+k+')');q.addColorStop(c,'rgba(52,52,60,'+k*.72+')');q.addColorStop(1,'rgba(52,52,60,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,a,0,7);g.fill();g.restore()}
  const e=type===4?14:17
  for(const q of [-1,1]){soft(q*e,-5,13,8,.2,.42);soft(q*e,-5,6,4,.5,.55);soft(q*e,-17,13,4,.5,.34);soft(q*44,20,20,46,.1,.3)}
  soft(5,14,8,16,.1,.24);soft(0,21,9,5,.3,.34);soft(0,36,16,5,.4,.42);soft(0,47,13,5,.2,.2);soft(0,70,30,16,.3,.4)
  soft(-92,190,70,60,.1,.3);soft(96,186,70,62,.1,.36)
  const l=g.createLinearGradient(-90,0,90,0)
  l.addColorStop(0,'rgba(255,255,255,.18)');l.addColorStop(1,'rgba(60,60,72,.16)');g.fillStyle=l;g.fillRect(-170,-190,340,460)
  g.restore()
 })
}
// 投稿面 8 m級。見出しと赤い線は位置まで照合。文は写真で判読できた短文、記名は載せない。
const notes=[
 [6.62,2.18,.36,['今できることを','していく']],[3.7,1.45,.42,['自分に出来る事','出来る時にする。']],[1.35,1.75,.44,['自分ができること','献血をこれからも','続けることかな']],
 [7.42,1.35,.33,['ずっとずっと','人が人のために','生きていけますように']],[4.75,2.28,.30,['今日から出来るボラン','ティアを探し、実行し','ようと思いました。']],[5.58,1.02,.35,['人生って','一体何なのか？']],
 [2.62,2.5,.27,['無関心を','やめようと','思いました']],[6.25,.62,.31,['勇気を持って、誰かの','助けになりたいと、','思いました']],[.55,2.72,.30,['私の活動が','いつか誰かを','人生を救う日が','来ますように！']],
 [2.35,.72,.28,['学推の献血活動','もっと頑張ろうと','思いました。']]
]
const plain=[[8.2,2.55,.27],[8.35,.7,.29],[4.3,.55,.25],[3.92,2.72,.2],[.75,.82,.24],[7.1,3.02,.22],[5.05,1.62,.11],[2.05,1.28,.12],[4.05,2.1,.1],[6.9,.98,.1],[8.0,1.86,.13],[1.98,2.95,.09],[3.2,1.0,.09],[7.75,2.1,.08],[.32,1.68,.12],[5.95,2.85,.12],[1.6,.45,.13],[.95,3.12,.2],[1.85,2.62,.17],[4.55,3.1,.14],[5.55,2.55,.19],[6.95,2.62,.16],[8.62,1.62,.2],[7.55,.42,.2],[4.95,.42,.18],[3.35,1.02,.12],[.42,.35,.21],[2.2,1.9,.1],[8.75,3.2,.18],[6.4,1.5,.13],[3.05,.28,.17]]
function messages(k){
 const {g,fill,text}=k,n=2048/8.95,X=u=>u*n,Y=y=>(3.52-y)*n
 fill(0,0,2048,806,'#eceaf6')
 const wash=g.createRadialGradient(1150,300,80,1150,340,1200)
 wash.addColorStop(0,'rgba(255,255,255,.95)');wash.addColorStop(1,'rgba(214,206,240,.75)')
 g.fillStyle=wash;g.fillRect(0,0,2048,806)
 const ball=(u,y,r,a=1)=>{
  const x=X(u),v=Y(y),s=r*n,b=g.createRadialGradient(x-s*.2,v-s*.25,s*.08,x,v,s)
  b.addColorStop(0,'rgba(238,98,78,'+a+')');b.addColorStop(.72,'rgba(221,52,72,'+a+')');b.addColorStop(.95,'rgba(226,88,128,'+a*.88+')');b.addColorStop(1,'rgba(238,150,190,0)')
  g.fillStyle=b;g.beginPath();g.arc(x,v,s,0,7);g.fill()
 }
 // 写真Aの投影点 (u,y)=(3.0,3.5)…(3.0,1.9) を通る線。向かって左が玄関側。
 g.strokeStyle='#cf4a42';g.lineWidth=6;g.beginPath();g.moveTo(X(2.98),0);g.bezierCurveTo(X(3.42),Y(3.0),X(3.52),Y(2.3),X(3.02),Y(1.9));g.bezierCurveTo(X(2.4),Y(1.5),X(1.9),Y(1.9),X(1.2),Y(2.0));g.stroke()
 for(const p of plain)ball(p[0],p[1],p[2],p[2]<.15?.5:.94)
 g.textAlign='center'
 for(const [u,y,r,s]of notes){
  ball(u,y,r)
  const size=Math.min(r*n*.34,r*n*1.62/Math.max(...s.map(t=>t.length)))
  s.forEach((t,i)=>text(t,X(u),Y(y)+(i-(s.length-1)/2)*size*1.36+size*.3,size,'#fff',gothic,500))
 }
 text('今のあなたの想いを言葉に紡いでみませんか？',X(2.98),Y(3.16),21.4,'#4a4858',gothic,500,X(1.98));text("Let's try and put your thoughts into words.",X(3.03),Y(3.02),13,'#5b5969',round,500,X(1.22))
}
export function prints(mobile){
 const k=mobile?.5:1
 return {
  board:sheet(2048,2048,k,g=>wallPrints(kit(g))),
  cast:sheet(2048,1504,k,g=>{const c=kit(g);castPrint(c);portraits(c)}),
  post:sheet(2048,806,k,g=>messages(kit(g)))
 }
}
