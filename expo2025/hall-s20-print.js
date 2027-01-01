// S20 の文字と図版。文字は会期中の実写で読めた行だけを組み、読めない行は書かない。
// 植物は本館の展示と同じく、茎・葉・花の数値から育てる（写真や元作品の画像は使わない）。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {seeded} from './hall-s20-kit.js'

const face='"Avenir Next","Century Gothic",Futura,"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
const both=(jaHead,ja,enHead,en)=>({jaHead,ja:ja.split('/'),enHead,en:en?en.split('/'):[]})
const notes={
 cloud:both('雲','この形は、ポーランドの多くの地域で見られる伝統工芸品/の装飾「pająki」（「蜘蛛」）にインスパイアされています。こ/れらは、伝統的に祝祭の時期に集団作業で作られます。/透かし彫りの構造を通り抜ける光の魅惑の演出に身を委/ね、民俗文化と現代的な遺産保存のアプローチが融合す/る体験を楽しみましょう。','The Cloud','The shapes are inspired by folk craft decorations/known as “pająki” (“spiders”), which are typical/of the handicraft traditions of many Polish/regions. They are traditionally crafted through/collective effort, during festive periods. Immerse/yourself in the mesmerizing play of light filtering/through the openwork structures, combining/folklore with a modern approach to heritage/preservation.'),
 harvest:both('収穫前','ポーランドの植物を納めたこの球体は、そのライフサイクルを見/せるだけでなく、自然界の調和と絶え間ない変化を思わせる、ひと/つの隠喩的なタイムカプセルでもあります。変容の瞬間を捉えた/植物を見てみましょう。','Pre-Spring','The spheres encapsulating fragments of Polish/plants serve as metaphorical time capsules, revealing/not only the cycle of their lives but also reminding/us of the harmony and perpetual motion that define/the natural world. Take a look at these plants, captured/in a fleeting moment of metamorphosis.'),
 matter:both('ものの響き','グラディアヴェルク（塩水濃縮施設）のビジュアル・フォルムと共同/体験の慣習から着想を得たこの多感覚的なインスタレーション/は、五感を刺激するようにデザインされた没入体感型の世界へと/来館者を誘います。ポーランドで人気のあるグラディアヴェルク/は、訪れた人が吸入療法を楽しむことができる場所です。これは、/塩水が滴り落ちるスピノサスモモの枝で作られています。','Sound Of Matter',''),
 aura:both('オーラ','そっと近づいてマズルカやポロネーズのリズムを聴いてみ/てください。このユニークな楽器は、伝統的な職人技と最/新のテクノロジーを融合し、民俗音楽や自然の音からイン/スピレーションを得たショパンの作品の本質を表現してい/ます。このインタラクティブ・オーケストラは140のパーツか/ら構成されています。','',''),
 generations:both('歴世','来館者が自由に作ったパラメトリック植物から誕生するダ/イナミックなギャラリーです。パビリオンを訪れた人々全員/の創造力と連帯感を示しています。QRコードをスキャンし/て、ポーランドパビリオンにあなたの足跡を残しましょう。','Generations',''),
 landscape:both('ポーランドの原風景','生成AIを駆使してポーランドの風景を創造し、アルゴリズムの目/を通してその景色の本質を見てみましょう。このインスタレーショ/ンでは、AIによって生成されたポーランドの風景が、来館者の動き/に応じて絶えず変化し進化していきます。','The Most Polish Landscape','Create Polish landscapes with the help of generative/artificial intelligence and experience the essence/of Poland’s scenery through the eyes of an algorithm./In this installation, AI-generated Polish landscapes/continuously evolve and transform in response to/visitor traffic.'),
 garden:both('未来につながる創意の園','ポーランド経済の様々な分野について学べるラボへようこそ。/自然から着想を得たものから科学者と革新者の協力によって/生み出されたものまで、さまざまなイノベーションを紹介します。/ここは、未来を築く学際的なソリューションを創造するために、/アイデアが集まる場所です。','Plantation of Ideas/For the Future','Welcome to the laboratory where you will learn/about different sectors of the Polish economy./Discover innovations inspired by nature, as well/as those developed in cooperation with scientists/and groundbreakers. This is where ideas come/together to create the interdisciplinary solutions/of tomorrow.')
}
const titleJa='たった一つのアイデアが、時に大きな変化を生み出すことがあり/ます。ポーランドでは国民が自分たちの遺産を大胆に活かし、/ビジョンを現実のものにしています。ポーランド人はその開かれた/姿勢、連帯感、確固たる意志、そして協力の精神に基づく近代/国家のイメージを創り出し、個人として、また社会全体として計り/知れない創造力を発揮しています。世代から世代へと受け継がれる/ポーランドの「創造の遺伝子」は、より良い未来を探求する力と/なり、グローバルな変化に際し柔軟に対応し、新たな技術的・/社会的な解決策を創出する手助けとなります。'.split('/')
const titleEn='One idea is enough to spark change. In Poland, people/boldly embrace their heritage, transforming vision into/action. Together, they create an image of a modern country/based on openness, solidarity, steadfastness and a spirit/of cooperation, showing the immense creative power of both/individuals and society as a whole. The Polish “gene of/creativity”, passed on from generation to generation, supports/the quest for a better future and helps to be flexible in the/face of global changes, generating new ideas for techno-/logical and social solutions.'.split('/')
// 組木の板に刻まれた協賛者名。実写で判読できた札だけ。
export const partners=[['PARTNERS'],['LOT POLISH','AIRLINES'],['BGK','','PESA'],['MASPEX GROUP','','VASCO'],['MANUFAKTURA','W BOLESŁAWCU','','SEEDIA'],['POLISH CREATIVE','INDUSTRIES','DEVELOPMENT','CENTER']]
export const neon={feed:['FEEDING DIVERSITY','食の多様性'],soothe:['NATURAL SOOTHING','自然の癒やし'],life:['SECRETS OF LIFE','生命の秘密'],pattern:['NATURAL PATTERNS'],program:['PROGRAMMING TOMORROW','明日をプログラムする'],game:['OH! THIS GAME IS FROM POLAND','そうか、ポーランド生まれの ゲームだったのか!']}
// 札の詩。読めた6編だけを組む。作者名は1編のみ判読できた。
const poems=[['','the jittery border','on a rose petal','for one more moment'],['','Intoxicated','on the first spring rain half-withered','rosemary'],['The cows are back','Smoke rolled down at parched','dusk. The cows return from the forest.','A lady with a bucket, a rustle.','JAKUB KORNHAUSER'],['','on a yellowed leaf','a lifeline runs –','I close my hand'],['','listen! someone’s knocking','the future is a draft from the door','a child’s curiosity'],['','this spruce is lovely in spring','it’s already shooting words','starting a poem']]

function canvas(size){
 const c=document.createElement('canvas');c.width=c.height=size
 const g=pen(c.getContext('2d'),letters);g.scale(size/2048,size/2048)
 return [c,g]
}
function texture(c,format){
 const t=new T.CanvasTexture(c)
 t.anisotropy=8;t.flipY=true;if(format)t.format=format
 return t
}
// 1枚に文字をまとめる。白い所がインク。返り値のboxは[u0,v0,u1,v1,幅m,高さm]。
export function lettering(mobile){
 const [c,g]=canvas(2048),box={}
 g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.fillStyle='#fff';g.textBaseline='alphabetic'
 const mark=(name,x,y,w,h,W,H)=>{box[name]=[x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048,W,H]}
 // 句読点は実物の組みと同じく半角送り。収まらない行は横につぶさず、文字の大きさで合わせる。
 const parts=s=>s.match(/[^、。]*[、。]?/g).filter(Boolean),stop=q=>/[、。]$/.test(q)
 const width=(s,size,weight)=>{g.font=weight+' '+size+'px '+face;return parts(s).reduce((a,q)=>a+g.measureText(q).width-(stop(q)?size*.5:0),0)}
 const line=(s,x,y,size,weight=500,max)=>{
  if(max)size*=Math.min(1,max/width(s,size,weight))
  g.font=weight+' '+size.toFixed(2)+'px '+face
  for(const q of parts(s)){g.fillText(q,x,y);x+=g.measureText(q).width-(stop(q)?size*.5:0)}
 }
 const para=(rows,x,y,size,pitch,weight,max)=>{const k=Math.min(1,max/Math.max(...rows.map(s=>width(s,size,weight))));rows.forEach((s,i)=>line(s,x,y+i*pitch,size*k,weight))}
 // 題字は右端が本文の右端にそろう。
 const fit=(s,x,y,size,weight,w)=>line(s,x,y,size*Math.max(.7,Math.min(1.15,w/width(s,size,weight))),weight)
 mark('title',0,0,1300,700,3.35,1.804)
 fit('ポーランド。未来を切り拓く遺産',46,112,58,600,850)
 fit('Poland. Heritage that drives the future',46,206,62,600,1218)
 para(titleJa,46,362.5,22.5,36.5,500,512)
 para(titleEn,646,326,24.5,36.5,500,618)
 g.fillRect(596,308,2,330)
 mark('garden',1320,0,520,700,.86,1.158)
 {const n=notes.garden;let y=58
  line(n.jaHead,1344,y,38,600,380);y+=66
  para(n.ja,1344,y,20,30,500,470);y+=30*n.ja.length+24;g.fillRect(1344,y,430,2);y+=66
  n.enHead.split('/').forEach(s=>{line(s,1344,y,38,600);y+=44});y+=28
  para(n.en,1344,y,20.5,30,500,470)}
 ;['cloud','harvest','matter','aura','generations','landscape'].forEach((name,k)=>{
  const n=notes[name],x=(k%5)*408,y0=712+(k>4?468:0)
  mark(name,x,y0,400,460,.52,.598)
  let y=y0+40;line(n.jaHead,x+18,y,20,600);y+=34
  para(n.ja,x+18,y,14.6,20.5,500,364);y+=20.5*n.ja.length
  y+=8
  if(n.enHead){g.fillRect(x+18,y,364,1.6);y+=34;line(n.enHead,x+18,y,20,600);y+=30}
  para(n.en,x+18,y,14.8,19,500,364)
 })
 partners.forEach((r,k)=>{
  const x=416+(k%3)*270,y=1190+Math.floor(k/3)*130
  mark('partner'+k,x,y,260,122,.5,.235)
  r.forEach((s,i)=>line(s,x+10,y+28+i*26,22,600,240))
 })
 Object.entries(neon).forEach(([name,r],k)=>{
  const x=k%2*1024,y=1650+Math.floor(k/2)*132
  mark(name,x,y,1016,126,name==='game'?2.95:2.3,name==='game'?.366:.285)
  g.font='400 52px '+face
  const wide=name==='game'?990:760
  line(r[0],x+12,y+52,54,400,wide)
  if(r[1])line(r[1],x+(name==='game'?46:20),y+110,46,400,name==='game'?900:420)
 })
 poems.forEach((r,k)=>{
  const x=1236+(k%4)*200,y=1190+Math.floor(k/4)*170
  mark('poem'+k,x,y,190,160,.1,.084)
  r.slice(0,4).forEach((s,i)=>{if(s)line(s,x+30,y+(i?62+i*14.5:56),i?9.2:9.6,i?500:700,146)})
  // 作者名は判読できた1編だけ文字にし、他は描かない（未確認）。
  if(r[4])line(r[4],x+30,y+142,6.6,500)
 })
 mark('lift',1236,1540,300,84,.42,.118);line('エレベーター',1246,1572,29,500);line('Elevator',1246,1610,29,500)
 mark('scan',1560,1540,460,104,.6,.136)
 ;['QRコードをスキャンして、壁にあるあなたの心象の緑を見つけましょう。','Scan the QR code to find your Spirit Plant on the wall.'].forEach((s,i)=>line(s,1566,1574+i*38,17,500,448))
 mark('tablet',416,1460,480,172,.3,.1075)
 line('あなたの心象の緑を上のスクリーンで見てみましょう！',500,1478,12,500)
 line('EN / 日本語',500,1526,12,500);line('心象の緑',498,1566,24,500)
 g.fillRect(484,1590,140,28);g.fillStyle='#000';line('あなたの植物を作りましょう',494,1608,9.6,600,122);g.fillStyle='#fff'
 const map=texture(c)
 return {map,box}
}

const vivid=[['#ff9a1f','#ff5a2a','#ffd54a'],['#6fe3c0','#3bb58d','#ff7a5c'],['#a36bff','#5d63ff','#f0a6ff'],['#ff4f8a','#ff8a5a','#ffd35a'],['#35b8ff','#2f6bff','#8be8ff'],['#b7ec3b','#4fd16a','#fff06b'],['#ff57d0','#8a5bff','#ffc1f2'],['#5fd0ff','#b07bff','#ffe08a']]
function plant(g,x,y,w,h,tones,rand){
 // 茎の曲がり、葉序、葉形、花序を乱数で決め、根元から先へ描く。
 // 実物の投影は数種の花を束ねた多色の茂み。茎ごとに種類と色を変え、低い茎ほど外へ開く。
 const heads=5+Math.floor(rand()*3)
 for(let s=0;s<heads;s++){
  const side=(s+.5)/heads*2-1,low=Math.abs(side),bx=x+w*(.46+.08*rand()),tx=x+w*(.5+.37*side+.06*(rand()-.5)),ty=y+h*(.1+.36*low*low+.17*rand()),by=y+h*.985
  const cx=bx+(tx-bx)*.2,cy=by-(by-ty)*.55,point=t=>{const u=1-t;return [u*u*bx+2*u*t*cx+t*t*tx,u*u*by+2*u*t*cy+t*t*ty]}
  const mine=s%2?tones:vivid[Math.floor(rand()*8)],tone=mine[s%3],second=mine[(s+1)%3]
  g.strokeStyle=tone;g.lineWidth=w*.012;g.globalAlpha=.9;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(cx,cy,tx,ty);g.stroke()
  const pairs=6+Math.floor(rand()*5),long=w*(.12+.13*rand()),wide=.24+.3*rand(),lean=.5+.6*rand()
  for(let i=0;i<pairs;i++)for(const q of [-1,1]){
   const t=.12+.68*i/pairs+.03*rand(),[px,py]=point(t),k=long*(1.15-.65*t)
   petal(g,px,py,-Math.PI/2+q*(lean+.25*rand()),k,k*wide,rand()>.3?tone:second,.62+.3*rand())
  }
  const type=Math.floor(rand()*5)
  if(type===0)for(let i=0;i<34;i++){const t=.62+.38*i/34,[px,py]=point(t),r=w*.03*(1.25-t*.75);for(const q of [-1,1])petal(g,px,py,-Math.PI/2+q*(1.1+.4*rand()),r*2.2,r*1.2,second,.85)}
  else if(type===1)for(let r=3;r>0;r--){const n=11+r*3;for(let i=0;i<n;i++)petal(g,tx,ty,i/n*6.283+r*.2,w*.055*r+w*.02,w*.026,r>1?second:tones[2],.75)}
  else if(type===2){for(let i=0;i<13;i++){const a=-2.6+2.05*i/12,l=w*(.13+.05*rand());g.strokeStyle=tone;g.lineWidth=w*.006;g.beginPath();g.moveTo(tx,ty+w*.06);g.lineTo(tx+Math.cos(a)*l,ty+Math.sin(a)*l);g.stroke();for(let j=0;j<7;j++)dot(g,tx+Math.cos(a)*l+(rand()-.5)*w*.055,ty+Math.sin(a)*l+(rand()-.5)*w*.045,w*.011,second)}}
  else if(type===3)for(let i=0;i<26;i++){const t=.45+.55*rand(),[px,py]=point(t),a=rand()*6.283,l=w*.1*rand();dot(g,px+Math.cos(a)*l,py+Math.sin(a)*l*.8,w*(.014+.016*rand()),rand()>.4?second:tones[2])}
  else for(let i=0;i<9;i++){const t=.5+.06*i,[px,py]=point(Math.min(1,t));for(let j=0;j<5;j++)petal(g,px+(i%2?1:-1)*w*.05,py,j*1.2566+i,w*.05,w*.03,second,.85);dot(g,px+(i%2?1:-1)*w*.05,py,w*.012,'#fff')}
 }
 g.globalAlpha=1
}
function petal(g,x,y,a,l,w,color,alpha){
 g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=alpha;g.fillStyle=color
 g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill()
 g.globalAlpha=alpha*.3;g.strokeStyle='#fff';g.lineWidth=Math.max(.6,w*.05);g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()
}
const dot=(g,x,y,r,c)=>{g.globalAlpha=.9;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
export const flora=16
// 上半分は投影用の植物16株（黒地）、下半分は薬草窓4種と札の植物影。
export function botany(mobile){
 const [c,g]=canvas(mobile?1024:2048),rand=seeded(20250413)
 g.fillStyle='#000';g.fillRect(0,0,2048,2048)
 for(let i=0;i<flora;i++){
  const x=i%8*256,y=Math.floor(i/8)*512
  g.save();g.beginPath();g.rect(x+2,y+2,252,508);g.clip();plant(g,x,y,256,512,vivid[(i*3+Math.floor(i/8))%8],rand);g.restore()
 }
 // 薬草窓。明るい地に大きな葉と細い草本を重ねる。名札は実写で読めたセイヨウアブラナとイラクサだけ。
 for(let k=0;k<4;k++){
  const x=k*512,y=1024
  g.save();g.beginPath();g.rect(x,y,512,512);g.clip()
  const q=g.createRadialGradient(x+240,y+190,20,x+256,y+256,270);q.addColorStop(0,'#fbfffb');q.addColorStop(1,'#d9e8dd');g.fillStyle=q;g.fillRect(x,y,512,512)
  const leaf=(u,v,a,l,w,s)=>petal(g,x+u,y+v,a,l,w,s,.92)
  if(k===0){
   for(const [u,v,a,l,w,s] of [[150,20,2.5,150,52,'#8aa39c'],[60,190,-1.9,70,17,'#c9505a'],[70,220,-1.2,64,16,'#d8686a'],[20,330,.6,110,44,'#5f8f7c'],[90,440,.2,120,40,'#6f8f8a'],[330,500,-.5,150,48,'#5c7d74'],[480,210,2.3,120,50,'#b98a70'],[470,400,-2.6,110,46,'#7f9a8a']])leaf(u,v,a,l,w,s)
   for(const [u,v,r,s] of [[190,330,30,'#7fa892'],[300,300,34,'#86a98f'],[345,360,32,'#c79a78'],[250,250,28,'#9bb7a4'],[160,250,26,'#7aa08c'],[395,300,28,'#c08c74']]){g.strokeStyle='#5f8574';g.lineWidth=5;g.globalAlpha=.9;g.beginPath();g.moveTo(x+u,y+v);g.quadraticCurveTo(x+240,y+400,x+250,y+440);g.stroke();for(let j=0;j<3;j++)petal(g,x+u,y+v,-1.57+j*2.09,r*1.5,r*.85,s,.95)}
   g.globalAlpha=1;g.fillStyle='#43504a';g.textAlign='center';g.font='600 17px '+face;g.fillText('ノブを回す',x+262,y+214);g.font='500 14px '+face;g.fillText('rotate the knob',x+262,y+234);g.textAlign='left'
  }else if(k===1){
   for(const [u,v,a,l,w,s] of [[20,170,.1,150,60,'#8d9bb4'],[30,260,.35,130,54,'#a9b6c6'],[360,190,-1.9,60,15,'#c84a4c'],[380,200,-1.2,58,15,'#c84a4c'],[350,390,-1.25,170,58,'#b3634a'],[400,420,-.8,150,42,'#c57f58'],[470,430,-1.7,190,50,'#5f8a70'],[455,300,-.7,110,40,'#6f9a7c']])leaf(u,v,a,l,w,s)
   g.globalAlpha=1;g.fillStyle='#5f86a0';g.fillRect(x+248,y+250,17,130)
   for(let j=0;j<7;j++){g.strokeStyle=j%2?'#8f4a38':'#b8694c';g.lineWidth=11-j;g.beginPath();g.moveTo(x+256,y+300+j*14);g.bezierCurveTo(x+256+(j%2?1:-1)*60,y+290+j*18,x+256+(j%2?1:-1)*90,y+340+j*12,x+256+(j%2?1:-1)*(150-j*9),y+330+j*22);g.stroke()}
   for(let j=0;j<9;j++)petal(g,x+256,y+250-j*3,-1.57+(j-4)*.34,58,11,'#4f7f6c',.95)
   for(let j=0;j<3;j++)petal(g,x+236+j*20,y+186,-1.57+(j-1)*.12,64,10,'#e8803a',.95)
  }else{
   const u=x+345,v=y+400,ink='#3c4240'
   g.globalAlpha=1;g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u-14,v-150,u+8,v-300);g.stroke()
   const shade=(px,py,a,l,w)=>{petal(g,px,py,a,l,w,'#767d79',.9);g.globalAlpha=.8;g.strokeStyle=ink;g.lineWidth=1;for(let i=1;i<7;i++){const e=i/7*l;g.beginPath();g.moveTo(px+Math.cos(a)*e,py+Math.sin(a)*e);g.lineTo(px+Math.cos(a+.5)*(e+w*.5),py+Math.sin(a+.5)*(e+w*.5));g.stroke()}}
   if(k===2){for(let i=0;i<5;i++)shade(u-6+i,v-40-i*38,i%2?-.7:-2.4,74-i*7,13);for(let i=0;i<30;i++)dot(g,u+8+(rand()-.5)*58*(1-i/60),v-300+(rand()-.5)*60,4.6,'#6c736f');for(let i=0;i<6;i++)shade(u+2,v-200-i*12,i%2?-.9:-2.2,46,3)}
   else for(let i=0;i<6;i++)for(const s of [-1,1])shade(u-6,v-60-i*42,-1.57+s*(1.25-i*.05),88-i*9,24-i*2)
   g.globalAlpha=1;g.fillStyle=ink;g.textAlign='right';g.font='600 23px '+face;g.fillText(k===2?'セイヨウアブラナ':'イラクサ',x+262,y+246)
   g.font='500 12px '+face;g.fillStyle='#8a918d';g.fillText(k===2?'Brassica napus L.':'Urtica dioica L.',x+262,y+270);g.textAlign='left'
  }
  g.restore()
 }
 // 札の裏の植物影4種。
 for(let k=0;k<4;k++){
  const x=k*256,y=1536;g.save();g.beginPath();g.rect(x,y,256,216);g.clip();g.globalAlpha=1;g.fillStyle='#efe6db';g.fillRect(x,y,256,216)
  const s=['#8a8178','#a57f86','#7f8b93','#8b8a6d'][k]
  for(let i=0;i<5;i++){const u=x+40+i*44,v=y+216;g.strokeStyle=s;g.globalAlpha=.8;g.lineWidth=2.5;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+8,v-60,u+(i%2?14:-10),v-100-24*(i%3));g.stroke();for(let j=0;j<8;j++)petal(g,u+(i%2?14:-10),v-100-24*(i%3),j*.785,k%2?14:22,k%2?8:5,s,.7);for(let j=0;j<3;j++)petal(g,u+4,v-30-j*24,j%2?-.6:-2.5,26,7,s,.65)}
  g.restore()
 }
 const map=texture(c)
 return map
}
// レストランの品書き。黒の墨を赤成分、赤の墨を緑成分に描き、紙と二色の墨は材質側で付ける。
// 店頭の2枚は2025-08-27と06-28、飲物は08-27の実写。飲物の値段は数字を判読しきれないので入れない。!は赤の行。
const bill=`!トマトスープ|なめらかなトマトベースのスープ。日によってパスタまたはご飯付き。野菜ブロスで調理され、|仕上げに角切りのにんじんとパセリをトッピング。|完全ベジタリアン対応。|!Tomato Soup|A smooth tomato-based soup served with pasta or rice – depending on the day.|Cooked on a vegetable broth, topped with a small portion of diced carrot|(added at the end) and fresh parsley as garnish.|100% vegetarian.||!ビゴス（ポーランド風キャベツ煮込み）|当店自慢の温かい料理。じっくり煮込んで深い味わいに仕上げています。|・肉入り：ザワークラウト、キャベツ、豚肩肉、スモークソーセージ、干しキノコとプルーン、玉ねぎ、|トマトペースト。ローレル、胡椒、オールスパイスで味付け。|→ 豚肉、ソーセージ、キノコを含む。|・ベジタリアン：ベースは同じで、キノコとプルーンを増量。肉なしでも旨味たっぷり。|ヴィーガン対応。キノコとドライフルーツ入り。|!Bigos – Traditional Polish Sauerkraut Stew|Our signature hot dish, slowly simmered for deep flavor.|• With meat: Includes sauerkraut, white cabbage, pork shoulder, smoked sausage,|dried mushrooms and plums, onion, tomato paste. Seasoned with bay leaf, pepper, and allspice.|Contains pork, sausage, mushrooms.|• Vegetarian: Same base with extra mushrooms and dried plums. Rich and meat-free.|Vegan. Contains mushrooms and dried fruit.||!緑レンズ豆ときのこのピエロギ|緑レンズ豆、きのこ、玉ねぎ、バターを使った塩味のピエロギ。|塩とこしょうで味付けしています。||!Pierogi with green lentils and mushrooms|Savory dumplings filled with green lentils, mushrooms, onion, and butter.|Seasoned simply with salt and pepper.|||!サワードウブレッドとハーブクリームチーズ|ライ麦サワードウブレッドにパセリとディル入りのハーブクリームチーズ添え。|ベジタリアン対応。乳製品とグルテンを含む。|!Sourdough Bread with Herb Cream Cheese|Rye sourdough bread with herb cream cheese (parsley & dill).|Vegetarian. Contains dairy and gluten.||!キャロットサラダ|生のにんじんをすりおろし、オリーブオイル、塩、胡椒で味付け。甘みとして少量のすりおろしリンゴを使用。|主役はにんじん。|ヴィーガン対応。さっぱりとした味わい。|!Carrot Salad|Grated raw carrot salad with olive oil, salt, pepper, and a bit of grated apple for sweetness.|Carrot is the main ingredient.|Vegan. Fresh and light.||!レモンヨーグルトケーキ|ヨーグルトとレモン果汁で作ったしっとりケーキ。ふわっとしたスポンジのような軽さ。|卵、小麦粉、乳製品を含む。|!Lemon Yogurt Cake|Soft, moist cake made with yogurt and lemon juice. Light and airy like sponge cake.|Contains egg, flour, dairy.`.split('|')
export function menus(mobile){
 const [c,g]=canvas(mobile?768:1024),box={},black='#f00',red='#0f0'
 g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.textBaseline='alphabetic'
 const mark=(name,x,y,w,h,W,H)=>{box[name]=[x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048,W,H]}
 // 同じ行の赤と黒を続けて置く。収まらない行は文字の大きさで合わせる。
 const put=(parts,x,y,size,max,align='center')=>{
  const wide=()=>parts.reduce((a,[t,,w=600])=>{g.font=w+' '+size.toFixed(2)+'px '+face;return a+g.measureText(t).width},0)
  size*=Math.min(1,max/wide())
  let u=align==='center'?x-wide()/2:x
  for(const [t,ink,w=600] of parts){g.font=w+' '+size.toFixed(2)+'px '+face;g.fillStyle=ink;g.fillText(t,u,y);u+=g.measureText(t).width}
 }
 mark('dishes',0,0,1360,1984,.42,.613)
 bill.forEach((t,i)=>{if(t)put([[t[0]==='!'?t.slice(1):t,t[0]==='!'?red:black]],680,62+i*34.2,25,1290)})
 mark('sets',1380,0,660,934,.42,.594)
 for(const [y,size,...parts] of [[545,29,['メニューから１セットを選んでください',red]],[583,23,['Please select one version of menu',black]],[616,24,['テイスティング　セット A',red],[' - ベジタリアン　セット',black,500]],[653,23,['Tasting Set A',red],[' - vegetarian',black,500]],[684,21,['4900¥',red],[' with tax',black,500]],[706,17,['(税込)',black,500]],[741,24,['テイスティング　セット B',red],[' -肉セット',black,500]],[781,23,['Tasting Set B',red],[' - meat',black,500]],[813,21,['4900¥',red],[' with tax',black,500]],[834,17,['(税込)',black,500]]])put(parts,1710,y,size,620)
 mark('drinks',1380,954,640,914,.28,.4)
 const column=(x,rows)=>rows.forEach(([y,t,ink=black])=>put([[t,ink]],x,y,ink===red?23:18,300,'left'))
 column(1410,[[1040,'Soft drinks',red],[1070,'Polish fruits compote'],[1120,'Still water'],[1170,'Sparkling water'],[1220,'Coffee'],[1270,'Iced coffee'],[1390,'Alcohols',red],[1420,'Wiśniewski Liquor'],[1510,'Vodka Żubrówka'],[1590,'Bison Grass Vodka with apple'],[1614,'juice']])
 column(1700,[[1040,'ドリンクメニュー',red],[1070,'ポーランドのフルーツコンポート'],[1120,'ミネラルウォーター（静水）'],[1170,'炭酸水（スパークリングウォーター）'],[1220,'コーヒー'],[1270,'アイスコーヒー'],[1390,'アルコールメニュー',red],[1420,'ウィシニェフスキ リキュール'],[1510,'ズブロッカ ウォッカ'],[1590,'バイソングラスウォッカとりんごジュース']])
 put([['Poland.',red],['Taste',black]],1890,1832,28,220)
 return {map:texture(c),box}
}
export const plantCell=i=>[i%8/8+.002,1-(Math.floor(i/8)+1)/4+.002,(i%8+1)/8-.002,1-Math.floor(i/8)/4-.002]
export const herbCell=i=>[i/4+.004,.254,(i+1)/4-.004,.496]
export const shadowCell=i=>[i/8+.002,1-1752/2048,(i+1)/8-.002,.248]
