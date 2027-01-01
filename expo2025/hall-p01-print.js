// アイルランド館の印字面。英文は公式の展示解説と写真の行が一致したもの、和文は写真で読めた三枚だけを組む。
// 読めない行は言葉を作らず、行の位置と濃淡だけを残す。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {random} from './hall-p01-kit.js'

const SIZE=2048
// [左,上,幅,高さ]
const place={
 hogan:[0,0,440,440],lambe:[440,0,440,440],kumagai:[880,0,440,440],tweed:[1320,0,440,440],
 curam:[0,440,440,440],harp:[440,440,440,440],saloon:[880,440,440,440],walsh:[1320,440,440,440],
 film:[0,880,560,813],world:[560,880,300,508],welcome:[876,898,680,479],
 sketches:[1768,0,280,436],sign:[1768,440,280,112],touch:[1768,560,280,100],
 screen:[1580,880,440,440],
 name:[584,1407,536,329],theme:[1130,1400,546,280]
}
const texts={
 hogan:{jp:['ジョー・ホーガン',['アイルランドの籠編みは、日本の工芸技術と驚くほど多くの共通点を持っています。アイルランドの頑丈なクリール籠と、日本の繊細に編み込まれた竹製花籠のように、それぞれの文化に根ざした工芸品には、持続可能性や機能性、地域の特性、そして芸術的な表現が反映されています。本展示では、ロッホ・ナ・フーイー湖の柳を使った籠編みで知られる名匠、ジョー・ホーガンによる作品をご紹介します。']],
  en:['JOE HOGAN',['Irish basket weaving shares striking parallels with Japanese craftsmanship as reflected in objects such as the sturdy Irish creel and Hanakago, the finely woven Japanese bamboo baskets. These time-honoured crafts reflect sustainability, functionality, regional identity, and artistic evolution. Featuring the work of master weaver Joe Hogan, known for his natural willow baskets from Loch na Fooey, this craft highlights the similarity of techniques, materials, and cultural significance of both traditions.']]},
 lambe:{jp:['フランシス・ラム',10],en:['FRANCES LAMBE',['Japanese and Irish ceramics have a long tradition of reflecting their natural and cultural heritage. Both traditions share a respect for nature, craftsmanship, and imperfection often celebrating individuality over industrial precision. Frances Lambe’s ceramics draw inspiration from the resilience of seaweed and the power of the ocean.']]},
 kumagai:{jp:['クララ・クマガイ',['アイルランドと日本の文学には、民間伝承や神秘的なものに対する深い親和性があります。小泉八雲（パトリック・ラフカディオ・ハーン）は、アイルランドとギリシャの血を引く作家で、明治時代の日本に深く身を投じ、『怪談』や文化的な考察を通じて、この二つの文化の共通点を捉えました。現代作家であるクララ・クマガイは、アイルランド、日本、カナダの血を引き、こうした異文化間の対話を続けています。彼女の次回作『Songs for Ghosts(幽霊に捧げる歌)』は、ハーンの『知られぬ日本の面影』からインスピレーションを受け、アイルランドと日本の物語伝統が響き合う幽霊の物語を織り成しています。2人の作品は、文学が国境を越えてどのように二つの島国を神話、記憶、謎を通じて結びつけるかを示しています。']],
  en:['CLARA KUMAGAI',['The literary traditions of Ireland and Japan share a deep affinity for folklore and the supernatural. Koizumi Yakumo, born Patrick Lafcadio Hearn, was an Irish-Greek writer who immersed himself in Meiji era Japan and captured these parallels in his haunting collections of ghost stories and cultural reflections. Contemporary writer Clara Kumagai, of Irish-Japanese-Canadian heritage, continues this cross-cultural dialogue. Her upcoming novel, Songs for Ghosts, draws inspiration from Hearn’s Glimpses of Unfamiliar Japan, weaving spectral tales that echo both Irish and Japanese storytelling traditions. Their works highlight how literature can transcend borders, uniting two island nations through myth, memory, and mystery.']]},
 tweed:{jp:['ツイード・プロジェクト',12],en:['THE TWEED PROJECT',['The Tweed Project embodies this philosophy, blending heritage fabrics with modern tailoring, echoing Japan’s appreciation for tradition in contemporary design. Here we see a mix of Emblem Weaver’s linen and Molloy & Sons Donegal Tweed utilised by the designers to create something new.']]},
 curam:{jp:['クーラム',['日本はロボット手術、再生医療、AIを活用した診断技術において世界をリードしています。一方、アイルランドはバイオ医薬品の製造や医療機器の革新において卓越した実績を誇ります。その代表例のひとつが、SFI（アイルランド科学財団）の医療機器研究センターであるクーラムです。クーラムでは、慢性疾患の治療や健康長寿を支えるために、生体適合性材料の開発を行っています。心疾患の治療に用いられる注射可能なハイドロゲルや、パーキンソン病の治療に用いられるコーティング電極など、その研究は日本の精密医療や患者中心の取り組みと共鳴します。本展示では、クーラムが開発した繊維、メッシュ、スポンジ、電極、フィルムなど、多様なバイオマテリアルをご紹介します。']],
  en:['CÚRAM',['While Japan excels in robotic surgery, regenerative medicine, and AI-driven diagnostics, Ireland is a global leader in biopharmaceutical manufacturing and medical device innovation. A standout example is CÚRAM, the Research Ireland funded Centre for Medical Devices who develop biocompatible materials that enhance the performance of medical treatments, particularly for chronic illness and healthy ageing. From injectable hydrogels to treat heart damage to coated electrodes for Parkinson’s therapy, their work mirrors Japan’s commitment to precision medicine and patient-centered design. This display showcases a range of biomaterials developed at CÚRAM, including fibres, meshes, sponges, electrodes, and films.']]},
 harp:{jp:['ハープ',11],en:['HARP',['The harp (cláirseach) is one of Ireland’s most enduring national symbols, representing the country’s rich musical heritage, resilience, and cultural identity. The harp here is handcrafted by Tomás Mac Uileagóid who learned the craft from Colm Ó Meachair, a renowned figure in the revival of the instrument.']]},
 saloon:{jp:['カートゥーン・サルーン',12],en:['CARTOON SALOON',['At the heart of this movement is Cartoon Saloon, whose films – The Secret of Kells, Song of the Sea, and Wolfwalkers – draw from Celtic mythology and nature-infused storytelling, much like Japan’s reverence for folklore and environmental themes.']]},
 walsh:{jp:['ジョセフ・ウォルシュ',17],en:['JOSEPH WALSH',['Joseph Walsh is an Irish designer and maker from County Cork, where he established his studio and workshop in 1999. With no formal training, he developed his mastery of woodworking while from the outset pursuing innovation based on traditional techniques. This site specific work symbolises the relationship between man and nature throughout the passage of time and nature’s cycles.']]},
 // 黒い壁の西側に立つ一枚。背面しか写っておらず本文は未読のため、行の配置だけを置く。
 screen:{jp:['',17],en:['',16]}
}
// 緯度経度から起こした島の外形。0〜1の枠に収め、上が北。
const coast=[[-7.3,55.38],[-6.95,55.2],[-6.45,55.25],[-6.1,55.2],[-6.0,54.95],[-5.7,54.75],[-5.55,54.5],[-5.5,54.3],[-5.85,54.2],[-6.1,54.0],[-6.35,54.0],[-6.35,53.85],[-6.1,53.6],[-6.05,53.35],[-6.0,53.0],[-6.05,52.75],[-6.3,52.4],[-6.4,52.18],[-6.95,52.15],[-7.6,52.0],[-7.95,51.83],[-8.5,51.65],[-9.2,51.5],[-9.8,51.45],[-9.6,51.65],[-10.15,51.65],[-9.75,51.87],[-10.35,51.82],[-10.2,52.02],[-9.85,52.12],[-10.45,52.14],[-9.95,52.28],[-9.7,52.58],[-9.2,52.62],[-9.9,52.56],[-9.45,52.88],[-9.0,53.2],[-9.55,53.23],[-10.0,53.42],[-10.15,53.6],[-9.75,53.62],[-9.95,53.88],[-9.6,53.9],[-10.1,54.1],[-9.9,54.28],[-9.2,54.3],[-8.6,54.25],[-8.45,54.45],[-8.15,54.6],[-8.75,54.65],[-8.4,54.85],[-8.4,55.0],[-7.95,55.18],[-7.6,55.18],[-7.3,55.38]]
const island=coast.map(([a,b])=>[(a+10.5)/5.1,(b-51.4)/4.03])
// 太平洋を中央に置く世界図。写真の楕円の中で読み取れる大陸の並びだけを粗い多角形で残す。
const lands=[
 [[-10,36],[-9,43],[-2,44],[2,51],[8,54],[10,58],[5,60],[12,66],[25,71],[42,67],[70,73],[105,77],[140,73],[179,69],[178,64],[162,60],[156,52],[142,59],[136,54],[140,48],[129,42],[126,35],[121,39],[122,31],[110,20],[106,10],[104,2],[99,10],[94,18],[88,21],[80,14],[77,8],[72,20],[60,25],[51,28],[57,18],[44,13],[35,28],[36,36],[27,37],[22,38],[14,42],[4,43]],
 [[-17,15],[-10,31],[10,37],[32,31],[43,11],[51,11],[40,-4],[40,-16],[32,-28],[19,-35],[12,-17],[9,4],[-8,5]],
 [[114,-22],[122,-18],[131,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[139,-37],[131,-32],[116,-35]],
 [[192,66],[205,71],[232,70],[262,70],[280,63],[284,58],[296,60],[304,52],[294,45],[285,41],[279,31],[279,25],[270,30],[263,26],[262,19],[273,15],[280,9],[268,14],[254,20],[247,30],[236,40],[236,49],[222,59],[204,58],[193,60]],
 [[282,8],[290,11],[308,5],[325,-6],[320,-22],[303,-35],[295,-41],[292,-53],[286,-50],[289,-30],[289,-18],[279,-6]],
 [[315,60],[337,69],[340,77],[325,83],[300,80],[292,76]],[[130,32],[132,35],[140,38],[142,44],[145,43],[141,35],[136,33]]
]

function sheet(mobile){
 if(typeof document==='undefined')return null
 const c=document.createElement('canvas'),scale=mobile?.75:1
 c.width=c.height=SIZE*scale
 const g=pen(c.getContext('2d',{alpha:false}),inkLetters)
 g.scale(scale,scale);g.fillStyle='#000';g.fillRect(0,0,SIZE,SIZE)
 g.textBaseline='alphabetic'
 const sans='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif',latin='"Gill Sans","Fira Sans","Trebuchet MS",sans-serif'
 const rnd=random(31)
 const paper=([x,y,w,h])=>{
  // 額縁灯の光は紙の縁で落ちる。
  g.fillStyle='#ece4d2';g.fillRect(x,y,w,h)
  for(const [a,b,p,q] of [[x,y,x+w*.09,y],[x+w,y,x+w*.91,y],[x,y,x,y+h*.09],[x,y+h,x,y+h*.91]]){
   const f=g.createLinearGradient(a,b,p,q);f.addColorStop(0,'rgba(34,31,27,.62)');f.addColorStop(1,'rgba(34,31,27,0)');g.fillStyle=f;g.fillRect(x,y,w,h)
  }
 }
 const lines=(text,width,jp)=>{
  const out=[];let row=''
  for(const word of jp?[...text]:text.split(' ')){
   const next=row?row+(jp?'':' ')+word:word
   if(g.measureText(next).width>width&&row&&!(jp&&'、。）』」'.includes(word))){out.push(row);row=word}else row=next
  }
  out.push(row);return out
 }
 const block=(value,x,y,width,limit,jp)=>{
  if(typeof value==='number'){
   // 未読の和文。読めない字は描かない（未確認。読めたら字を入れる）。乱数の順番だけ進める。
   for(let i=0;i<value;i++){g.fillStyle='rgba(60,54,48,.30)';let u=x+(i?0:14);while(u<x+width*(i===value-1?.6:1)-6){const w=Math.min(9+rnd()*26,x+width-u);u+=w+3}}
   return
  }
  let size=jp?15:15.5,rows
  for(;size>7;size-=.25){g.font=`${size}px ${jp?sans:latin}`;rows=value.flatMap(v=>lines((jp?'　':'')+v,width,jp));if(rows.length*size*1.42<=limit)break}
  g.fillStyle='#38332d';rows.forEach((r,i)=>g.fillText(r,x,y+i*size*1.42))
 }
 for(const [id,{jp,en}] of Object.entries(texts)){
  const [x,y,w,h]=place[id];paper(place[id])
  g.fillStyle='#8d705a';g.font=`21px ${sans}`;g.fillText(jp[0],x+38,y+54,w*.42);g.font=`600 20px ${latin}`;g.fillText(en[0],x+w*.535,y+53,w*.40)
  g.strokeStyle='#9b8b78';g.lineWidth=1.2;g.beginPath();g.moveTo(x+w*.505,y+36);g.lineTo(x+w*.505,y+h-34);g.stroke()
  block(jp[1],x+38,y+84,w*.395,h-120,true);block(en[1],x+w*.535,y+84,w*.395,h-120,false)
 }
 {
  // 最後の部屋の縦長の解説。見出しと三部の名は公式の表記、和文の本文は未読。
  const [x,y,w,h]=place.film;paper(place.film)
  g.fillStyle='#8d705a';g.font=`19px ${sans}`;g.fillText('マリアンヌ・キーティングと',x+40,y+52,w*.40);g.font=`600 18px ${latin}`;g.fillText('MARIANNE KEATING &',x+w*.53,y+50);g.fillText('CAOIMHÍN Ó RAGHALLAIGH',x+w*.53,y+74,w*.42)
  g.strokeStyle='#9b8b78';g.beginPath();g.moveTo(x+w*.505,y+34);g.lineTo(x+w*.505,y+h-40);g.stroke()
  const part=[['You are invited to experience a new collaborative work by artists Marianne Keating and Caoimhín Ó Raghallaigh, created for Expo 2025. This work invites us to retreat from the noise and pace of everyday life – a space where we can reflect, slow down, and attune ourselves to something more essential beyond us.',104,140,8],['Cuimhní Talún / The Land Remembers',270,20,1],['Set in mist-laced boglands and sacred landscapes, the film is a meditation on loss, memory, and the fragile relationship between humanity and the land.',294,92,6],['An tAer / The Air',414,20,1],['The recorded score embodies the movement between worlds, creating a musical environment in which the musicians can connect in the present.',438,86,5],['An Spré / The Spark',550,20,1],['Three live musicians step into the space, asked simply to give the gift of their attention to you and to each other. Each performance is unique, shaped by the moment and their shared history with traditional Irish music.',574,120,8]]
  for(const [t,top,limit,rows] of part){block([t],x+w*.53,y+top,w*.41,limit,false);block(rows,x+40,y+top,w*.40,300,true)}
 }
 {
  const [x,y,w,h]=place.world;g.fillStyle='#8a8279';g.fillRect(x,y,w,h);g.save();g.beginPath()
  g.roundRect(x+4,y+4,w-8,h-8,w*.46);g.fillStyle='#1b1a1c';g.fill();g.clip();g.fillStyle='#b9ab97'
  for(const l of lands){g.beginPath();l.forEach(([a,b],i)=>g.lineTo(x+w*.5+(a-172)*w/300,y+h*.45-b*w/235));g.fill()}
  g.restore()
 }
 const white=(t,x,y,size,weight='600',spacing=0,family=latin)=>{g.fillStyle='#fff';g.font=`${weight} ${size}px ${family}`;if('letterSpacing'in g)g.letterSpacing=spacing+'px';g.fillText(t,x,y);if('letterSpacing'in g)g.letterSpacing='0px'}
 {
  const [x,y,w]=place.name;g.textAlign='center'
  white('ÉIRE',x+w/2,y+112,104,'700',14);white('アイルランド',x+w/2,y+210,84,'700',4,sans);white('IRELAND',x+w/2,y+322,108,'700',9)
 }
 {
  const [x,y,w]=place.theme;g.textAlign='right'
  ;['創造力が','人と人を','つなぐ'].forEach((t,i)=>white(t,x+w*.46,y+76+i*82,58,'400',0,sans));g.textAlign='left'
  ;g.textAlign='right';['Creativity','Connects','People'].forEach((t,i)=>white(t,x+w*.97,y+76+i*82,54,'400'));g.textAlign='left';g.fillRect(x+w*.503,y+20,2.5,236)
 }
 {
  // 紹介文。見出しの英文だけが読め、本文は二列の行配置を残す。
  const [x,y,w]=place.welcome;g.textAlign='left'
  g.fillStyle='#d9b06a';g.font=`600 23px ${latin}`;g.fillText('Welcome to Ireland’s Expo Pavilion.',x+w*.47,y+34,w*.5)
  g.fillStyle='#fff';const row=(u,v,width)=>{let p=u;while(p<u+width-4){const q=4+rnd()*15;p+=q+5}/* 読めない行。文字に見せかけないため描かない（未確認） */}
  g.fillStyle='#d9b06a';row(x+4,y+24,w*.31);g.fillStyle='#fff'
  let v=y+58;for(const n of [4,3,5,3,4]){for(let i=0;i<n;i++){row(x+4,v,w*(i===n-1?.27:.37));v+=17.5}v+=16}
  v=y+58;for(const n of [4,8,4]){for(let i=0;i<n;i++){row(x+w*.47,v,w*(i===n-1?.33:.49));v+=20}v+=20}
 }
 {
  // アニメーションの下絵三枚。写しではなく、余白と線の密度、暗さだけを合わせた筆致。
  const [x,y,w,h]=place.sketches;g.fillStyle='#d8d6c8';g.fillRect(x,y,w,h);const cell=(a,b,c,d,n,tone,dark)=>{g.save();g.beginPath();g.rect(a,b,c,d);g.clip();if(dark){g.fillStyle=dark;g.fillRect(a,b,c,d)}for(let i=0;i<n;i++){g.strokeStyle=`rgba(${tone},${.25+.5*rnd()})`;g.lineWidth=.7+rnd()*1.7;g.beginPath();let u=a+c*rnd(),z=b+d*rnd(),t=rnd()*6.3;g.moveTo(u,z);for(let j=0;j<4;j++){t+=(rnd()-.5)*1.6;u+=Math.cos(t)*c*.09;z+=Math.sin(t)*d*.09;g.lineTo(u,z)}g.stroke()}g.restore()}
  cell(x+34,y+22,w-68,112,70,'70,68,62');cell(x+24,y+152,w-48,128,420,'28,27,26','#8d8c83');cell(x+34,y+298,w-68,116,300,'34,33,32','#b9b7aa')
 }
 {
  const [x,y,w,h]=place.sign;g.fillStyle='#0e9f63';g.fillRect(x,y,w,h);g.fillStyle='#f4fff6';g.fillRect(x+10,y+10,92,h-20);g.fillStyle='#0e9f63';g.beginPath();g.arc(x+58,y+31,9,0,7);g.fill()
  g.strokeStyle='#0e9f63';g.lineWidth=9;g.lineCap='round';for(const l of [[[56,45],[47,66]],[[54,48],[36,54],[30,66]],[[56,48],[72,58],[82,51]],[[47,66],[62,76],[58,94]],[[47,66],[36,80],[20,82]]]){g.beginPath();l.forEach(([a,b])=>g.lineTo(x+a,y+b));g.stroke()}
  g.textAlign='left';white('非常口',x+114,y+62,46,'700',0,sans);white('EXIT',x+126,y+97,31,'700',4)
 }
 {
  const [x,y,w,h]=place.touch;g.fillStyle='#e8e6df';g.fillRect(x,y,w,h);g.fillStyle='#2d2b29';g.textAlign='center';g.font=`26px ${latin}`;g.fillText('Don’t touch please',x+w/2,y+42);g.font=`22px ${sans}`;g.fillText('さわらないでください',x+w/2,y+76);g.textAlign='left'
 }
 return c
}

export function printSheet(light,mobile){
 const P=[],N=[],C=[],U=[],J=[]
 function quad(id,center,normal,w,h,style){
  const n=new T.Vector3(...normal).normalize(),up=new T.Vector3(0,1,0).addScaledVector(n,-n.y).normalize(),r=up.clone().cross(n)
  const [x,y,iw,ih]=place[id],o=new T.Vector3(...center),k=P.length/3
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   P.push(...o.clone().addScaledVector(r,a*w/2).addScaledVector(up,b*h/2).toArray());N.push(...n.toArray());C.push(...style)
   U.push((x+iw*(a+1)/2)/SIZE,(y+ih*(1-b)/2)/SIZE)
  }
  J.push(k,k+1,k+2,k,k+2,k+3)
 }
 let texture
 const release=()=>{texture?.dispose();texture=null}
 return {
  island,
  // style は [明るさ, 切り抜き, 側面の暗さ]
  panel:(id,p,n,w,h,bright=.74)=>quad(id,[p.x,p.y,p.z],n,w,h,[bright,0,1]),
  sign:(p,n,w)=>{quad('sign',p,n,w,w*.4,[1.25,0,1]);const l=Math.hypot(...n);quad('sign',p.map((v,i)=>v-n[i]/l*.03),n.map(v=>-v),w,w*.4,[.12,0,1])},
  // 数mmずつ重ねて切り文字の厚みを出す。
  letters(id,p,n,w,h,layers=1,step=.004){for(let i=0;i<layers;i++)quad(id,p.map((v,j)=>v+n[j]*i*step),n,w,h,[.86,1,i===layers-1?1:.42])},
  mesh(){
   const source=sheet(mobile)
   texture=source?new T.CanvasTexture(source):new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
   texture.flipY=false;texture.anisotropy=mobile?4:8
   if(source){texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;if(mobile)texture.onUpdate=()=>{texture.onUpdate=null;source.width=source.height=1}}
   texture.needsUpdate=true
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
   g.computeBoundingSphere();g.computeBoundingBox()
   const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...light.uniforms,sheet:{value:texture}},vertexColors:true,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+`
    uniform sampler2D sheet;
    uniform float captureFloor;
    void main(){
     if(P.y<captureFloor)discard;
     vec3 t=texture2D(sheet,U).rgb,c=t*t*col.r;
     if(col.g>.5){
      float a=max(t.r,max(t.g,t.b));
      if(a<.46)discard;
      c=vec3(.90,.88,.80)*mix(vec3(1.),t/max(a,.01),step(t.b,.6)*.85)*col.r*col.b;
     }
     gl_FragColor=vec4(haze(c,P),1.);
    }`}))
   m.name='P01 アイルランド館・解説と誘導灯';m.userData={group:13,hall:'P01'}
   return m
  },
  dispose:release
 }
}
