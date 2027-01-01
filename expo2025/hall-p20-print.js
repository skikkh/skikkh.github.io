// P20 の文字と地球儀の版面。会期写真で読めた文字だけを描き直す。
// 読めない箇所は字を作らず、同じ位置と長さの光の帯または淡い行だけを残す。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
const W=2048,H=2048
// 各版面の [x, y, 幅, 高さ]
export const area={
  words:[0,0,1200,760],feed:[0,780,1100,300],cantino:[0,1100,1500,64],cantinoEn:[0,1172,900,48],cantinoPt:[0,1226,900,44],
  techPt:[0,1290,1500,56],techEn:[0,1354,1500,64],techJa:[0,1426,1100,80],stamp:[1230,0,420,560],book:[1670,0,150,240],bookPale:[1830,0,150,240],
  gauge:[1230,580,420,420],nft:[1670,260,300,420],clear:[1990,1990,48,48]
}
export const rect=k=>{const [x,y,w,h]=area[k];return [x/W,1-(y+h)/H,(x+w)/W,1-y/H]}
const sans='"Helvetica Neue",Arial,"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif'
const narrow='"DIN Alternate","DIN Condensed","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
function put(c,text,x,y,size,color,{weight=500,family=sans,align='left',width}={}){
  c.font=`${weight} ${size}px ${family}`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color
  c.fillText(text,x,y,width)
}
function sheet(){
  const b=document.createElement('canvas');b.width=W;b.height=H
  const c=pen(b.getContext('2d'),letters)
  // 硝子の色だけを載せるための白い余白。
  c.fillStyle='#ffffff';c.fillRect(...area.clear)
  // 日葡で音の似た言葉。P06 の写真と来場者の写真の両方で同じ行に確認した語。
  const row=(y,size,...list)=>{
    let x=list.shift()
    for(const word of list){
      if(typeof word==='number'){c.fillStyle='rgba(190,245,255,.55)';c.fillRect(x,y-size*.66,word,size*.52);x+=word+size*.55;continue}
      const latin=/^[A-ZÃÁÇ]+$/.test(word)
      c.save();c.shadowColor='#37c4ff';c.shadowBlur=size*.28
      put(c,word,x,y,size,latin?'#8df0ff':'#ecfdff',{weight:latin?500:600})
      const wide=c.measureText(word).width;c.restore();x+=wide+size*.45
    }
  }
  row(720,118,150,'シャボン','SABÃO')
  row(588,106,60,'CARAMELO','カラメル')
  row(464,82,90,'コップ','COPO','クルス','CRUZ')
  row(350,80,170,'MARMELO','マルメロ',150)
  // 六文字目の後は写真で判別できないため帯で残す。
  row(244,78,270,'天ぷら','TEMPER',36,150)
  row(146,70,370,'アルコール',230)
  // 第2室の壁。
  put(c,'あなたに食べ物を与え',550,930,104,'#f4ffff',{weight:500,align:'center'})
  put(c,'I feed you.',550,1040,84,'#f4ffff',{weight:400,align:'center'})
  // 地球儀の台と海洋技術の台の刻字。
  put(c,'カンティーノによるポルトガル製世界地図は最も古い航海図の一つ',6,1150,48,'#3a3a55',{family:narrow})
  put(c,'The Portuguese Cantino Plani',6,1208,36,'#3a3a55',{family:narrow})
  put(c,'O planisfério português de',6,1258,32,'#3a3a55',{family:narrow})
  put(c,'Portugal é líder em energias renováveis, pesquisa oceânica, sistemas robóti',6,1332,42,'#3a3a55',{family:narrow,width:1486})
  put(c,'renewable energy, ocean research vessels, robotic systems,',6,1402,50,'#3a3a55',{family:narrow,width:1486})
  put(c,'査、ロボットシステム、航空航法の分',6,1490,62,'#3a3a55',{family:narrow})
  // スタンプ台の案内。中央下の円形の図柄は公式キャラクターを含むため描かず、枠だけを残す。
  const [x,y,w,h]=area.stamp
  c.fillStyle='#fbfbf8';c.fillRect(x,y,w,h)
  c.fillStyle='#d3212b';c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w,y+130);c.quadraticCurveTo(x+w-30,y+20,x+w-210,y);c.fill()
  c.fillStyle='#1b5ea8';c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h-210);c.quadraticCurveTo(x+26,y+h-60,x+110,y+h);c.fill()
  put(c,'EXPO2025',x+238,y+92,42,'#20242a',{weight:700,align:'center'})
  c.strokeStyle='#20242a';c.lineWidth=5;c.strokeRect(x+62,y+130,296,140)
  c.fillStyle='#168a7d';c.fillRect(x+62,y+130,296,40)
  put(c,'P20',x+210,y+162,32,'#ffffff',{weight:700,align:'center'})
  put(c,'ポルトガル館',x+210,y+220,43,'#20242a',{weight:700,align:'center'})
  put(c,'Portugal Pavilion',x+210,y+254,25,'#20242a',{align:'center'})
  c.strokeStyle='#d3212b';c.lineWidth=9;c.beginPath();c.arc(x+210,y+412,112,0,7);c.stroke()
  const [a,d,f,g]=area.nft
  c.fillStyle='#1f6fc0';c.fillRect(a,d,f,g);c.fillStyle='#fdfdfb';c.fillRect(a+12,d+12,f-24,g-24)
  put(c,'スタンプをNFTで',a+f/2,d+58,33,'#1f4f98',{weight:700,align:'center'});put(c,'もらおう！',a+f/2,d+98,33,'#1f4f98',{weight:700,align:'center'})
  // 読取り用の図形は再現せず、外枠と隅の位置だけを示す。
  c.strokeStyle='#22252b';c.lineWidth=4;c.strokeRect(a+50,d+124,200,200);c.lineWidth=9
  for(const [p,q] of [[62,136],[196,136],[62,270]])c.strokeRect(a+p,d+q,40,40)
  put(c,'Get the stamp as NFT!',a+f/2,d+372,25,'#1f4f98',{weight:700,align:'center'})
  // 手帳の表紙。
  for(const [k,back,ink] of [['book','#24262a','#e9e9e4'],['bookPale','#b4602a','#fbf4e8']]){
    const [p,q,m,n]=area[k];c.fillStyle=back;c.fillRect(p,q,m,n)
    c.fillStyle='rgba(10,10,12,.75)';c.fillRect(p,q+n*.52,m,3)
    c.save();c.translate(p+m-14,q+16);c.rotate(Math.PI/2);put(c,'ポルトガル',0,0,19,ink,{weight:600});c.restore()
    c.save();c.translate(p+m-20,q+138);c.rotate(Math.PI/2);put(c,'PORTUGAL',0,4,18,ink,{weight:700});put(c,'EXPO 2025 OSAKA',0,16,8,ink);c.restore()
  }
  // 海洋技術の画面の縁。点線と三本線の目盛、丸い触点。
  const [i,j,k]=area.gauge
  c.strokeStyle=c.fillStyle='#f2fbff';c.lineWidth=4;c.setLineDash([2,11]);c.lineCap='round'
  for(const s of [0,1]){c.beginPath();c.moveTo(i+(s?k-70:70),j+60);c.quadraticCurveTo(i+(s?k-12:12),j+220,i+(s?k-44:44),j+392);c.stroke()}
  c.setLineDash([]);c.lineWidth=5
  for(const s of [0,1])for(let r=0;r<5;r++)for(let m=0;m<3;m++){
    const X=i+(s?k-96+r*7:70-r*9),Y=j+66+r*72+m*10;c.beginPath();c.moveTo(X,Y);c.lineTo(X+24-m*6,Y);c.stroke()
  }
  for(const [p,q] of [[150,118],[300,96],[286,170],[196,262],[96,322]]){c.beginPath();c.arc(i+p,j+q,8,0,7);c.stroke();c.beginPath();c.arc(i+p,j+q,3,0,7);c.fill()}
  return b
}
// 経緯度の粗い海岸線。1502年の図の写しではなく、写真に見える現在の輪郭線の簡略。
const coast=[
  [[-168,66],[-156,71],[-128,70],[-110,68],[-95,69],[-82,67],[-94,59],[-82,55],[-79,52],[-76,62],[-64,59],[-56,52],[-66,49],[-60,46],[-70,42],[-76,36],[-81,31],[-80,25],[-84,30],[-91,29],[-97,26],[-97,20],[-91,18],[-87,21],[-88,16],[-83,10],[-79,9],[-86,12],[-95,16],[-105,20],[-110,24],[-114,31],[-118,34],[-124,40],[-124,48],[-133,56],[-150,60],[-162,58],[-168,66]],
  [[-78,9],[-72,12],[-61,10],[-50,1],[-35,-6],[-39,-15],[-48,-26],[-57,-36],[-65,-42],[-69,-52],[-74,-50],[-72,-32],[-70,-18],[-79,-8],[-80,1],[-78,9]],
  [[-6,36],[-9,37],[-9,43],[-2,43],[-1,48],[4,52],[9,55],[12,55],[20,55],[24,59],[29,60],[22,64],[18,61],[12,56],[5,60],[12,66],[24,71],[40,67],[60,69],[80,73],[105,77],[140,73],[170,69],[180,66],[163,60],[156,51],[142,59],[135,44],[128,39],[122,39],[121,30],[110,21],[106,11],[100,13],[104,1],[98,9],[91,22],[80,15],[77,8],[72,20],[60,25],[50,30],[56,24],[45,13],[39,21],[34,28],[35,36],[27,37],[23,37],[19,42],[12,45],[17,40],[10,44],[3,43],[-1,37],[-6,36]],
  [[-6,35],[10,37],[20,31],[32,31],[37,21],[43,11],[51,12],[40,-4],[40,-16],[33,-26],[26,-34],[18,-34],[12,-17],[13,-6],[9,4],[-5,5],[-13,9],[-17,15],[-16,23],[-10,31],[-6,35]],
  [[114,-22],[122,-18],[131,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[140,-38],[131,-32],[116,-35],[114,-22]],
  [[-45,60],[-52,65],[-58,75],[-40,83],[-20,80],[-22,70],[-38,65],[-45,60]],[[-6,50],[1,51],[-2,56],[-5,58],[-5,54],[-6,50]],[[131,31],[136,34],[141,36],[142,40],[145,43],[141,45],[139,38],[131,34],[131,31]]
]
function globe(){
  const b=document.createElement('canvas');b.width=1536;b.height=768
  const c=pen(b.getContext('2d'),letters)
  const wash=c.createLinearGradient(0,0,0,768);wash.addColorStop(0,'#1f62f2');wash.addColorStop(1,'#0c3fd8')
  c.fillStyle=wash;c.fillRect(0,0,1536,768)
  const at=([a,h])=>[(a+180)/360*1536,(90-h)/180*768]
  c.lineJoin='round'
  for(const list of coast){
    // 点の間を滑らかにつなぐ。
    const q=list.slice(0,-1).map(at),m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.beginPath();c.moveTo(...m(q.at(-1),q[0]))
    q.forEach((p,i)=>c.quadraticCurveTo(...p,...m(p,q[(i+1)%q.length])));c.closePath()
    c.fillStyle='rgba(20,86,222,.55)';c.fill();c.strokeStyle='#cfe9ff';c.lineWidth=3.2;c.stroke()
  }
  // 写真で緑に塗られた、グリーンランド・カリブ海・南米北岸付近。
  c.fillStyle='rgba(126,196,74,.88)'
  for(const list of [[[-46,60],[-40,66],[-36,74],[-46,72],[-50,64]],[[-84,22],[-76,20],[-70,19],[-75,23]],[[-74,11],[-60,9],[-48,0],[-36,-6],[-42,-8],[-58,2],[-70,7]]]){
    c.beginPath();list.forEach((p,i)=>i?c.lineTo(...at(p)):c.moveTo(...at(p)));c.closePath();c.fill()
  }
  // 経線に沿う赤い文字列の読めない字は描かない（未確認。読めたら字を入れる）。
  c.fillStyle='rgba(214,54,120,.55)'
  put(c,'1502',at([-96,0])[0],at([0,3.5])[1],54,'#f4fbff',{weight:700,family:narrow})
  put(c,'Cantino Planisphere',at([-40,0])[0],at([0,3])[1],20,'#e9f5ff',{family:narrow})
  put(c,'Mapa de Cantino',at([-40,0])[0],at([0,8.5])[1],20,'#e9f5ff',{family:narrow})
  return b
}
export function printing(){
  const make=(source,aniso)=>{const t=new T.CanvasTexture(source);t.anisotropy=aniso;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
  const one=make(sheet(),8),two=make(globe(),4)
  two.wrapS=T.RepeatWrapping
  return {sheet:one,globe:two,dispose(){one.dispose();two.dispose()}}
}
