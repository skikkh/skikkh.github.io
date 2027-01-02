// 文字と図記号の共通の描き方（担当L）。写真で読めた文字だけを描く。読めない文字の所には何も描かず、
// 理由と場所を「共通部品/文字の一覧.md」に残す。字に見える模様や、写真のぼけをなぞった形は使わない。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'

export const faces='"Clarimo UD PE","A P-OTF UD Shin Go Pr6N","UD Shin Go","Hiragino Sans","BIZ UDPGothic","Yu Gothic UI","Noto Sans CJK JP","Noto Sans JP",sans-serif'
// 印刷用の筆。text は、字の実際の外形を (x,y,w,h) にぴったり合わせる。書体が端末で変わっても、行の位置と長さは写真と同じになる。
export function pen(c){
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const shape=(col,d)=>{c.fillStyle=col;c.fill(new Path2D(d),'evenodd')}
  const line=(col,w,d)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))}
  const oval=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
  const round=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  const text=(s,x,y,w,h,col,weight=600)=>{
    c.save();c.font=weight+' 100px '+faces;c.textAlign='left';c.textBaseline='alphabetic'
    const m=c.measureText(s),l=m.actualBoundingBoxLeft,a=m.actualBoundingBoxAscent
    c.translate(x,y);c.scale(w/(l+m.actualBoundingBoxRight),h/(a+m.actualBoundingBoxDescent))
    c.fillStyle=col;c.fillText(s,l,a);c.restore()
  }
  const at=(x,y,w,h,W,H,draw)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/W,h/H);draw();c.restore()}
  return {c,box,shape,line,oval,round,text,at}
}

// 会場の貼り紙の台紙（協会の色の縁）。横 764×540、縦 300×430。実写 Kaze-36（281）、339-3、338-1。
const teal='#46999a',blue='#3490c8',pale='#dee9f4',plum='#85506a',pink='#e68fae',ink='#2a2e40'
function wide({box,shape,line}){
  box(0,0,764,540,'#fbfbfd')
  shape(teal,'M0 0H112C62 14 28 50 12 94L0 98Z')
  line('#b9b4d0',4,'M108 3C160 -1 215 2 262 14')
  shape(blue,'M246 0H575C535 32 480 60 415 60C345 60 295 32 246 0Z')
  shape(pale,'M556 0H764V60C735 80 640 86 556 16Z')
  shape(plum,'M764 281C735 310 726 345 726 378C726 420 742 462 764 486Z')
  shape('#cdbfcb','M146 528C175 510 210 520 262 522C390 526 445 512 505 490H700L726 536H146Z')
  shape(pink,'M430 536C480 520 510 478 600 476C665 476 700 505 724 536Z')
  shape(plum,'M512 492C540 478 570 474 604 474C640 474 668 484 686 500C630 494 565 494 512 492Z')
}
function tall({box,shape,line}){
  box(0,0,300,430,'#fafbfd')
  shape(teal,'M4 18H100C55 24 24 46 10 82L4 86Z')
  shape(blue,'M100 18H232C216 40 195 54 164 54C136 54 118 38 100 18Z')
  shape(pale,'M222 18H296V52C270 60 240 50 222 28Z')
  line('#a99aac',3,'M74 402H284')
  shape(plum,'M170 402C200 396 205 366 242 366C266 366 276 384 284 402Z')
}
// EXPOアリーナの催しのとき、トイレの扉と案内柱に貼った紙。文字は 281（方位209度）で読み、339-3・288-3 の行の並びと照合した。
export function arenaClosed(p){
  wide(p)
  for(const [s,x,y,w,h]of [['EXPOアリーナでの',158,106,488,43],['イベント実施に伴い',158,167,488,43],['このトイレは使用できません',49,226,701,44]])p.text(s,x,y,w,h,ink,500)
  for(const [s,x,y,w,h]of [['Due to an event taking place',85,300,627,33],['at the EXPO Arena,',193,343,401,33],['this toilet is unavailable.',137,389,509,27]])p.text(s,x,y,w,h,ink,500)
}
// 黒い棟の長い壁に貼った「トイレ入口」の紙。338-1（方位278度）。
export function toiletWay(p){
  tall(p)
  p.text('トイレ',78,108,170,52,ink,600);p.text('入口',107,177,115,56,ink,600)
  p.shape(ink,'M71 290H192V280L234 305L192 330V320H71Z')
}
// 扉の右の紙。赤い矢印は読めたが、その上下の1行ずつは最大の細かさでも読めないので空けてある（未確認）。
export function redArrow(p){
  tall(p)
  p.shape('#c2214f','M79 222H170V196L233 246L170 296V270H79Z')
}

// L81の広場側の扉の紙。赤い左向きの矢印。327-1（方位118度）。上の1行は読めないので空けてある（未確認）。
export function redArrowLeft(p){
  tall(p)
  p.shape('#c2214f','M221 222H130V196L67 246L130 296V270H221Z')
}
// L82の裏の扉の大きな紙。296-3（方位127度）。左向きの矢印と縦の棒、右下の赤い印だけ見分けられる。ほかの図と字は未確認。
export function backDoorSheet({box,shape}){
  box(0,0,460,640,'#eef0f7')
  shape(ink,'M46 130L92 92V121H160V52H182V214H160V139H92V168Z');box(306,528,92,72,'#b5433f')
}

// 図記号。300×300の中に描く。
const cream='#fcfbf4',dark='#29282b'
export function picto(p,kind,x,y,size){
  const {c,line,oval,shape,box,round}=p
  c.save();c.translate(x,y);c.scale(size/300,size/300);round(0,0,300,300,19,cream);c.lineCap=c.lineJoin='round'
  if(kind==='車椅子'){
    line(dark,13,'M84 125A68 68 0 1 0 186 216');oval(115,53,17,17,dark);line(dark,15,'M115 61L120 167H198L230 246L257 235M121 140H174')
  }else if(kind==='男女'){
    oval(97,61,15,15,dark);oval(203,61,15,15,dark)
    shape(dark,'M56 159L65 98Q68 81 91 81H103Q125 81 130 99L137 159L127 161L114 120L113 130L130 184H111L106 255H87L81 184H63L81 127L80 115L68 161Z')
    shape(dark,'M161 169L162 111Q162 83 191 83H216Q245 83 246 111V169H234L231 115L226 116L219 256H205L202 176L199 256H184L179 115L175 114L174 169Z')
  }else if(kind==='オストメイト'){
    oval(151,50,26,25,dark);round(77,84,148,174,18,dark);line(cream,7,'M109 117V258M194 117V258')
    for(let k=0;k<3;k++){c.save();c.translate(136,169);c.rotate(k*Math.PI/3);line(cream,5,'M-17 0H17');c.restore()}
  }else if(kind==='ベビーチェア'){
    oval(183,58,24,24,dark);line(dark,13,'M50 241L94 61M95 61L131 241');line(dark,25,'M183 98L199 159H153L142 220')
    line(dark,18,'M107 129H151M121 193H196Q237 195 236 160V100M195 198L210 245')
  }else if(kind==='おむつ交換'){
    oval(167,52,21,21,dark);oval(61,155,14,14,dark);line(dark,12,'M36 187H137V253M43 189V253M82 168H123L131 144')
    line(dark,23,'M206 132L170 89L131 136M206 134L218 241M206 134L179 242')
  }else if(kind==='介助ベッド'){
    oval(167,43,18,18,dark);oval(58,139,17,17,dark);line(dark,21,'M110 125L164 79L222 119M167 81V119');line(dark,18,'M88 148H221')
    line(dark,12,'M36 171H258M57 178V217M238 178V217');for(const u of [58,239])oval(u,229,13,13,dark)
  }else if(kind==='こども'){
    oval(101,70,19,19,dark);oval(196,70,19,19,dark);line(dark,18,'M57 143L100 106L143 143M153 142L196 106L240 142')
    for(const u of [101,196]){box(u-25,102,49,80,dark);box(u-23,169,18,73,dark);box(u+5,169,18,73,dark)}
    shape(dark,'M78 122L59 195H146L124 125Z')
  }
  c.restore()
}
// オールジェンダートイレの縦長の案内板。540×1694（実物 0.622×1.95m、下端 0.66m、上端 2.61m）。L81（288-3）と L82（339-3、338-1）が同じ版。
// 一覧7行は、339-3 で測った行の長さと0〜9%の差で一致。間取り図の凡例の字と「現在地」の字は読めないので描かない（未確認）。
export function allGenderGuide(p){
  const {c,box,line,oval,round,shape,text}=p,g=c.createLinearGradient(11,39,323,1195)
  g.addColorStop(0,'#494342');g.addColorStop(.5,'#363235');g.addColorStop(1,'#2c2729');box(0,0,540,1694,g)
  for(const r of [18,900,1676])for(const u of [10,530]){oval(u,r,4,4,'#100f13');oval(u,r-1,2,2,'#97928a')}
  picto(p,'男女',113,71,311);picto(p,'車椅子',113,521,311)
  text('オールジェンダートイレ',24,403,492,46,cream,600);text('All gender toilet',132,464,275,32,cream,500)
  text('バリアフリートイレ',49,855,443,50,cream,600);text('Accessible Toilet',121,914,296,30,cream,500)
  for(let j=0;j<2;j++){
    c.save();c.translate(j?350:187,964);if(j)c.scale(-1,1)
    const ends=j?[0,47,108,156,190,212,231]:[0,45,95,147,183,208,231]
    line(cream,2.3,'M0 0V231H54')
    for(let k=0;k<6;k++){
      const up=ends[k],low=ends[k+1],mid=(up+low)/2
      line(cream,2.3,'M0 '+up+'H54V'+(mid-4));box(52,mid+6,2,low-mid-6,cream);round(3,mid-5,14,10,4,cream);oval(10,mid,3.2,2.6,dark)
    }
    c.restore()
  }
  shape('#e6554c','M211 1197L202 1212H220Z')
  // 凡例の図記号の位置。中の形は見分けられないので、白い角丸だけ。
  for(const [y,row]of [[1226,[17,112,215,362,443]],[1254,[17,100,187,261,320]]])for(const u of row)round(u,y,18,19,3,'#c9c7c0')
  const rows=[['車椅子','バリアフリートイレ',137,'Accessible Toilet',75],['男女','オールジェンダートイレ',135,'All gender toilet',69],
    ['オストメイト','オストメイト用設備／オストメイト',234,'Facilities for Ostomy or Ostomate',158],['ベビーチェア','ベビーチェア',90,'Baby chair',46],
    ['おむつ交換','おむつ交換台',95,'Diaper changing table',96],['介助ベッド','介助用ベッド',88,'Care bed',39],['こども','こども用トイレ',101,"Children's toilet",71]]
  rows.forEach(([id,ja,w,en,v],k)=>{const y=1295+56*k;picto(p,id,104,y,40);text(ja,146,y+3,w,15,cream,600);text(en,146,y+23,v,9.5,cream,500)})
}

// 「トイレ」の縦長の案内板。540×1271（実物の幅 約0.62m）。plan は 'L77'（309・310）か 'L82'（292の裏側）。
// 間取り図は線の位置まで。凡例の字と、9項目の図記号の中の形は最大の細かさでも読めないので、白い角丸の位置だけ（未確認）。
export function toiletGuide(p,plan='L77'){
  const {c,box,line,oval,round,shape,text}=p,g=c.createLinearGradient(20,0,420,1271)
  g.addColorStop(0,'#363a40');g.addColorStop(1,'#23272d');box(0,0,540,1271,g)
  round(116,31,312,312,19,cream)
  // 女性は裾の広い服で足をそろえた形、男性は両足。黒い棟の車椅子の板の男女とは別の版。
  oval(221,92,15,15,dark);oval(330,92,15,15,dark)
  shape(dark,'M203 112H239Q252 113 256 126L268 190Q262 198 256 191L243 145L253 220H233V281Q221 297 209 281V220H189L199 145L186 191Q180 198 174 190L186 126Q190 113 203 112Z')
  shape(dark,'M307 112H353Q370 113 371 130V194Q365 202 359 194V139H354V286Q344 295 334 286V205H326V286Q316 295 306 286V139H301V194Q295 202 289 194V130Q290 113 307 112Z')
  text('トイレ',199,360,143,45,cream,600);text('Toilets',224,416,91,24,cream,500)
  c.lineCap=c.lineJoin='round'
  if(plan==='L82'){
    line(cream,3,'M66 492H186V630H66ZM210 492H508V630H210Z');line(cream,2,'M210 512H410M210 612H410M428 492V630M470 492V630M66 546H120V630M120 560H186')
    box(246,538,166,42,'#8d8a86');for(const [x,y]of [[90,546],[160,572],[238,560],[416,560]])oval(x,y,8,8,cream)
  }else{
    line(cream,3,'M196 628H125V490H428L404 628H330');line(cream,2,'M250 490V566M272 490V556M166 566H352M184 544H250M300 512H424M222 582V622M302 582V622')
    for(const [x,y]of [[186,520],[378,550],[262,606]])oval(x,y,9,9,cream)
    line(cream,2.5,'M124 674H380M124 668V680M380 668V680')
  }
  for(const [y,row]of [[731,[48,140,284,360,442]],[758,[48,128]]])for(const u of row)round(u,y,18,18,3,'#c9c7c0')
  for(const [x,n]of [[114,5],[304,4]])for(let j=0;j<n;j++)round(x,798+55*j,40,40,5,cream)
  round(288,1083,154,112,8,cream);line('#8d8a92',3,'M312 1134H346V1168H312Z')
}

// 施設の番号の丸札（番号は公式の地図と同じ。色は区域の色）。
export function codePill({c,round,text},code,x,y,w,h,col){round(x,y,w,h,Math.min(w,h)*.46,col);text(code,x+w*.17,y+h*.29,w*.66,h*.42,'#fcfcf8',600)}
// 休憩所などの白い柱の札（縦書き）。300×1100。880-3 は code 'S19'、col '#d2502f'、ja '団体休憩所'。281 は 'L78'、'#76bd3c'、'休憩所'。
export function restPost(p,{code,col,ja,en}){
  const {c,box,text}=p;box(0,0,300,1100,'#f5f6f8');codePill(p,code.replace(/^([A-Z])(?=\d)/,'$1 '),64,42,176,112,col)
  const n=[...ja].length;[...ja].forEach((s,i)=>text(s,160,184+i*(n>4?72:84),58,58,'#34373f',500))
  c.save();c.translate(140,186);c.rotate(Math.PI/2);text(en,0,0,n*(n>4?70:80)-20,32,'#34373f',500);c.restore()
}
// ロボット＆モビリティステーションの入口の右の白い横札。168-1（方位62度）。2070×480（写真は斜めなので、丸札の縦横の比から横を戻した）。
export function robotStation(p){
  const {box,text}=p;box(0,0,2070,480,'#f2f3f8');codePill(p,'P 14',52,150,348,222,'#1c8f50')
  text('ロボット＆モビリティステーション',484,186,1476,74,'#4a4c55',500);text('ROBOT & MOBILITY STATION',484,324,1222,38,'#4a4c55',500)
}

// 近くでは細かく、離れると小さく描き直す印刷面。draw(pen) は w×h の座標で描く。
// near より近いと原寸×fine、mid までは原寸、それより遠くは1/4。画面に入った時だけ作り、段が変わると前の画像を捨てる。
// 使い方: const print=letterSheet({w:1024,h:2048,draw}); mesh.material=light.material(10,print.texture,[1,1,1]); print.attach(mesh)
export function letterSheet({w,h,draw,near=2.5,mid=12,fine=1.75,flipY=true}){
  const texture=new T.Texture(),point=new T.Vector3(),inverse=new T.Matrix4();let state=-1
  const compact=innerWidth<800||navigator.maxTouchPoints>1
  texture.flipY=flipY;texture.anisotropy=compact?4:8
  function paint(k){
    const a=document.createElement('canvas');a.width=Math.round(w*k);a.height=Math.round(h*k)
    const c=record(a,a.getContext('2d',{alpha:false}));c.scale(k,k);draw(pen(c));return a
  }
  function attach(mesh){
    const g=mesh.geometry,m=mesh.material,q=g.attributes.position;if(!g.index&&!q.count)return
    // 離れた場所の面を1つの形にまとめても近さを正しく測れるよう、三角形2枚（四隅）ごとの箱を使う。
    const cells=[];for(let i=0;i<q.count;i+=4){const b=new T.Box3();for(let j=i;j<Math.min(i+4,q.count);j++)b.expandByPoint(new T.Vector3().fromBufferAttribute(q,j));cells.push(b)}
    m.addEventListener('dispose',()=>texture.dispose());follow(m,texture)
    mesh.onBeforeRender=(_r,_s,camera,_g,active)=>{
      if(active!==mesh.material)return
      point.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inverse.copy(mesh.matrixWorld).invert())
      let d=Infinity;for(const b of cells)d=Math.min(d,b.distanceToPoint(point))
      const next=d<near*(state===2?1.3:1)?2:d<mid*(state>=1?1.2:1)?1:0
      if(next===state)return
      if(state>=0)texture.dispose()
      texture.image=paint(next===2?(compact?1:fine):next===1?(compact?.5:1):.25);texture.needsUpdate=true;state=next
    }
  }
  return {texture,attach,paint}
}
