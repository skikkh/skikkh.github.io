// 休憩所2の木のトイレ二棟の印、触知の案内板、庇、扉の金物（トイレ担当W）。
// 位置と字は、TOTO（トートー）の納入事例2589の写真と、来場者の写真（IMG_4705・4706、晴れた昼）から測って読んだ。
// 写真は貼らず、線と字で描く。点字は並びを読めないので描かない。
import * as T from './lib/three.module.min.js'
import {pen} from './ext-common-l-print.js'
import {record,follow} from './ext-l-ink.js'
import {guideBoard} from './ext-w-guide-maps.js'
import {icons} from './ext-w-white-details.js'

const violet='#7f738a',ink='#17161a',red='#d8362f'
// 図記号。中心(x,y)、高さh。人は、丸い頭と三角・四角の胴と1本の足。
function marks(p,col){
  const {c,shape,oval,line}=p
  const poly=(k,x,y,h)=>{const o=icons[k],q=v=>v.map(([a,b])=>(x+a*h).toFixed(2)+' '+(y+h/2-b*h).toFixed(2)).join('L')
    shape(col,[...o.body,...(o.cut||[])].map(v=>'M'+q(v)+'Z').join(''));for(const [a,b,r]of o.dots)oval(x+a*h,y+h/2-b*h,r*h,r*h,col)}
  const leg=(x,y,h)=>{c.lineCap='round';line(col,h*.09,`M${x} ${y+h*.2}V${y+h*.455}`);c.lineCap='butt'}
  return {
    女(x,y,h){oval(x,y-h*.415,h*.085,h*.085,col);shape(col,`M${x} ${y-h*.28}L${x+h*.245} ${y+h*.26}H${x-h*.245}Z`);leg(x,y,h)},
    男(x,y,h){oval(x,y-h*.415,h*.085,h*.085,col);c.fillStyle=col;c.beginPath();c.roundRect(x-h*.155,y-h*.28,h*.31,h*.54,h*.02);c.fill();leg(x,y,h)},
    子:(x,y,h)=>poly('nursery',x,y,h),オ:(x,y,h)=>poly('ostomate',x,y,h),
    車(x,y,s){c.save();c.translate(x-s/2,y-s/2);c.scale(s/300,s/300);c.lineCap=c.lineJoin='round';line(col,19,'M84 125A68 68 0 1 0 186 216');oval(115,43,22,22,col);line(col,21,'M115 72L120 167H198L230 246L257 235M121 122H174');c.restore()},
    台(x,y,s){c.save();c.translate(x,y);c.scale(s/34,s/34);oval(-1,-14,3.7,3.7,col);shape(col,'M-8 -4Q-8 -10 -2 -10H1Q6 -9 7 -3L5 1H-8Z');oval(-13,-.5,3,3,col);c.lineCap='round';line(col,4,'M-8 1H15');c.lineCap='butt';shape(col,'M-17 6H17V17H-17Z');c.restore()},
    静(x,y,s,frame=true){c.save();c.translate(x-s/2,y-s/2);c.scale(s/140,s/140);if(frame)line(col,5,'M2.5 138V2.5H137.5V138');oval(32,43,11.5,11.5,col);c.lineCap=c.lineJoin='round';line(col,21,'M44 66L58 90L92 96L108 122');line(col,8,'M26 76L38 104Q42 112 52 114L78 117');c.restore()}
  }
}
const bowl=(p,x,y,a,s=1)=>{const {c,shape}=p;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);shape(ink,'M-18 -11.5H3C13 -11.5 19 -6 19 0S13 11.5 3 11.5H-18Z');c.restore()}
const tri=(p,x,y,a,s)=>{const {c,shape}=p;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);shape(ink,'M1 0L-1 .95V-.95Z');c.restore()}
function plate(p,w,h){p.box(0,0,w,h,'#f1f1f4');p.round(11,12,w-22,h-23,8,violet)}

// 女性棟の案内板。711×715（写真の画素。実物は約42cm角）。
export function womenMap(p){
  const {c,line,oval,text}=p,m=marks(p,ink);plate(p,711,715)
  c.save();c.translate(-325,-324)
  const say=(s,a,b,y,h,w=500,col=ink)=>text(s,a,y-h/2,b-a,h,col,w)
  const row=(ja,a,b,y,en,d,e)=>{say(ja,a,b,y,17);say(en,d,e,y+21.5,/[yp]/.test(en)?11:9)}
  oval(458,466,12,12,red);row('現在地',493,552,459,'You are here',493,559)
  row('大便器',497,555,517,'Toilet bowl',496,553);row('手洗い',490,547,574,'Hand wash basin',490,579)
  row('ベビーチェア',762,881,516,'Baby chair',762,816);row('女性用トイレ',760,888,575,'Women',760,802)
  bowl(p,458,524,Math.PI);m.子(725,525,23);m.女(725,584,50)
  const basin=(x,y)=>{line('#a89fb2',1.6,`M${x-17} ${y-17}H${x+17}V${y+17}H${x-17}Z`);oval(x,y,16,16,'#a89fb2');oval(x,y,14.4,14.4,violet);oval(x,y,11,11,ink)}
  basin(458,574)
  const wall=d=>line(ink,8,d),thin=d=>line(ink,4.5,d)
  wall('M367 674H990');wall('M371 674V873');wall('M371 834H466V871H371');wall('M988 734V940');wall('M365 936H990')
  for(let k=0;k<8;k++){bowl(p,395+52.4*k,701,Math.PI/2);if(k)thin(`M${368.5+52.4*k} 678V765M${360.5+52.4*k} 765H${376.5+52.4*k}`)}
  thin('M371 765H383M789 678V765H774M924 678V765');m.子(500,745,23);m.子(552,745,23)
  for(const [x,y]of [[818,699],[818,743],[896,699],[896,743],[871,860],[871,904],[957,860],[957,904]])basin(x,y)
  for(let k=0;k<7;k++){const x=525+52.6*k;thin(`M${x} 830V936M${k?x-8:x-2} 831H${k<6?x+8:x+2}`);if(k<6)bowl(p,x+26,908,-Math.PI/2)}
  m.女(683,797,50);tri(p,370,905,0,7);tri(p,981,705,0,7)
  oval(389,958,12,12,red);say('現在地',408,468,959,20,700,red);c.restore()
}
// 男性・バリアフリー・オールジェンダー棟の案内板。713×707。
export function menMap(p){
  const {c,line,oval,text}=p,m=marks(p,ink);plate(p,713,707)
  c.save();c.translate(-655,-329)
  const say=(s,a,b,y,h,w=500,col=ink)=>text(s,a,y-h/2,b-a,h,col,w)
  const L=[['現在地',800,'You are here',806,444],['大便器',800,'Toilet bowl',799,487],['小便器',800,'Urinal',777,529],['手洗い',800,'Hand wash basin',824,572],['オストメイト用設備',897,'Facilities for Ostomy or Ostomate',892,615],
    ['ベビーチェア',848,'Baby chair',796,657],['介助用ベッド',848,'Care bed',789,700],['男性用トイレ',848,'Men',770,743],['オールジェンダートイレ',928,'All gender toilet',820,786],['バリアフリートイレ',896,'Accessible toilet',818,828.5]]
  for(const [ja,x,en,u,y]of L){say(ja,752,x,y,15);say(en,752,u,y+16,/[gpy]/.test(en)?9.5:7.5)}
  say('カームダウン /',752,853,865,14.5);say('クールダウンルーム',752,889,881,14.5);say('Quiet room',752,801,893,7.5)
  oval(725,450,9,9,red);bowl(p,725,492,Math.PI,.82);tri(p,725,535,Math.PI,10);oval(725,572,9,9,ink)
  m.オ(725,620,36);m.子(725,664,20);m.台(725,705,34);m.男(725,748,37);m.女(716,790,39);m.男(737,790,39);m.車(726,834,38);m.静(725.5,875.5,39)
  const wall=d=>line(ink,6,d),thin=d=>line(ink,4,d)
  wall('M980 485V868M976 488H1121M1170 485V867M1166 488H1299M1296 485V502M1296 547V625M1170 598H1300M1170 676H1297M1170 755H1300M1296 727V806M1130 865H1300M1296 855V868M1028 865H1088M1085 780V865M1083 780H1170')
  thin('M1121 488V567M1118 600H1170M983 815H1043');for(const y of [570,612,655,697])thin(`M983 ${y}H1066M1066 ${y-(y===697?5:0)}V${y+(y===697?0:5)}`)
  const basin=(x,y)=>{line('#a89fb2',1.2,`M${x-13} ${y-13}H${x+13}V${y+13}H${x-13}Z`);oval(x,y,9,9,ink)}
  for(const x of [1002,1034,1066,1098])basin(x,512);for(const y of [502,613,738,850])basin(1242,y)
  for(const y of [592,634,676])bowl(p,1003,y,0,.82);for(const y of [517,652,699,835])bowl(p,1193,y,0,.82)
  m.子(1037,634,20)
  for(const y of [717,751,786])tri(p,999,y,0,9.5);for(const y of [621,655,690,725,759])tri(p,1151,y,Math.PI,9.5)
  m.男(1075,742,40);m.静(1128,823,40);tri(p,1007,864,-Math.PI/2,6.5);tri(p,1145,491,-Math.PI/2,6.5)
  for(const y of [558,790]){m.オ(1198,y,36);m.車(1234,y,38);m.台(1270,y,33)}
  for(const y of [647,706]){m.女(1238,y,40);m.男(1258,y,40)}m.子(1282,696,20)
  oval(1044,883,9.5,9.5,red);say('現在地',1021,1069,907,15);say('You are here',1021,1075,922,8);c.restore()
}

// 銀色の箔の切り抜き。壁に直に貼る。1つの面に4枚を並べ、字と形の外は抜く。単位はmm。
const tile={女:[0,0,300,520],男:[300,0,210,320],共:[510,0,310,340],静:[0,520,460,300]},AW=820,AH=820
function foilSheet(c,k){
  c.scale(k,k);const p=pen(c),col='#8b8d94',m=marks(p,col),word=(s,x,y,w,h)=>p.text(s,x-w/2,y-h/2,w,h,col,700)
  const at=(n,f)=>{c.save();c.translate(tile[n][0],tile[n][1]);f();c.restore()}
  // 女性。左向きの三角と印、2行の字。
  at('女',()=>{m.女(170,175,322);p.shape(col,'M16 188L98 141V235Z');word('女性用トイレ',168,400,250,40);word('Women',165,463,133,30)})
  at('男',()=>{m.男(105,115,210);word('男性用トイレ',105,257,186,33);word('Men',105,300,56,22)})
  at('共',()=>{m.女(75,105,190);m.男(157,105,190);m.子(259,158,84);word('オールジェンダートイレ',155,223,286,21);word('（ベビーチェアあり）',155,255,196,20);word('All gender toilet',155,286,174,18);word('(Baby chair)',155,313,136,18)})
  at('静',()=>{m.静(230,102,187);word('カームダウン / クールダウンルーム',230,227,440,27);word('Quiet room',230,268,126,19)})
  // しわの寄った箔。暗い切片と明るい切片が細かく混じる。
  let seed=37;const r=()=>(seed=seed*16807%2147483647)/2147483647
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<15000;i++){const x=r()*AW,y=r()*AH,l=2+r()*7,a=(r()-.5)*1.1,t=r();c.save();c.translate(x,y);c.rotate(a);c.fillStyle=t<.3?'#55525a':t<.45?'#322f36':t<.75?'#7d818a':'#c4c8ce';c.globalAlpha=.75;c.fillRect(0,0,l,1+r()*2.2);c.restore()}
  c.globalAlpha=1
}
function foil(light,quads,at){
  const P=[],U=[],C=[],J=[]
  for(const [name,q]of quads){const [x,y,w,h]=tile[name],n=P.length/3
    for(const v of q){P.push(v[0]-at.x,v[1]-at.y,v[2]-at.z);C.push(.95,.95,.95)}
    U.push(x/AW,(y+h)/AH,(x+w)/AW,(y+h)/AH,(x+w)/AW,y/AH,x/AW,y/AH);J.push(n,n+1,n+2,n,n+2,n+3)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere()
  const small=innerWidth<800||navigator.maxTouchPoints>1,texture=new T.Texture();texture.flipY=false;texture.anisotropy=small?4:8
  const m=new T.Mesh(g,follow(light.material(10,texture,[1,1,1],true),texture));m.name='休憩所2のトイレの銀色の印'
  // 近づいて初めて描く。
  m.onBeforeRender=()=>{if(texture.image)return;const a=document.createElement('canvas');a.width=a.height=Math.round(AW*(small?1:2));foilSheet(record(a),a.width/AW);texture.image=a;texture.needsUpdate=true}
  return m
}

export function stoneSigns(kit,light,at){
  const {to,strip,surface,pipe}=kit,K=.0670116
  // 面ごとの置き方。s=向かって右、y=高さ、o=壁の面からの出（m）。
  const south=(s,y,o)=>{const [x,z]=to([84.9+s/K,310+(.0745+o)/K]);return [x,y,z]}
  const east=(s,y,o)=>{const [x,z]=to([437+(.0745+o)/K,354-s/K]);return [x,y,z]}
  const west=(s,y,o)=>{const [x,z]=to([313-(.0745+o)/K,325+s/K]);return [x,y,z]}
  const quiet=(s,y,o)=>{const [x,z]=to([437+(.024+o)/K,329.5-s/K]);return [x,y,z]}
  const all=(s,y,o)=>{const [x,z]=to([384-s/K,266-(.024+o)/K]);return [x,y,z]}
  const quad=(f,s,y,w,h,o)=>[f(s-w/2,y-h/2,o),f(s+w/2,y-h/2,o),f(s+w/2,y+h/2,o),f(s-w/2,y+h/2,o)]
  // 直方体。面の向きに合わせて置く。
  const block=(f,s,y,w,h,o1,o2,col,kind)=>{const a=f(s-w/2,0,(o1+o2)/2),b=f(s+w/2,0,(o1+o2)/2);strip([a[0],a[2]],[b[0],b[2]],y-h/2,y+h/2,o2-o1,col,kind)}
  const extra=[],white=0xeeeef2
  // 案内板2枚。
  block(south,.76,1.39,.42,.42,0,.012,white);extra.push(guideBoard(light,quad(south,.76,1.39,.42,.42,.0275),[711,715],womenMap,'休憩所2の女性用トイレの案内板',at))
  block(east,.85,1.38,.42,.42,0,.012,white);extra.push(guideBoard(light,quad(east,.85,1.38,.42,.42,.0275),[713,707],menMap,'休憩所2の男性用トイレの案内板',at))
  // 箔の印。
  const put=(n,f,s,top)=>[n,quad(f,s,top-tile[n][3]/2000,tile[n][2]/1000,tile[n][3]/1000,.015)]
  extra.push(foil(light,[put('女',south,.755,2.082),put('男',east,.137,1.486),put('男',west,.137,1.60),put('共',all,.02,1.725),put('静',quiet,.01,1.494)],at))
  // 監視カメラと、円い絵の右の小さい白い板。
  block(south,.10,2.64,.05,.10,0,.05,0xe6e6e4);block(south,.10,2.62,.075,.075,.05,.23,0xe9e9e7);block(south,.10,2.62,.05,.05,.23,.236,0x1d1d20)
  block(south,5.25,.93,.22,.25,0,.012,0xe9e9ec)
  // 男性の入口からカームダウンの扉の先まで続く薄い庇と、出口の庇。
  const roof=(f,a,b,d)=>{const q=[f(a,0,0),f(b,0,0),f(b,0,d),f(a,0,d)].map(v=>[v[0],v[2]]);kit.slab(q,2.265,2.315,0xd8d2ca)}
  roof(east,-1.2,2.4,1.0);roof(west,-1.22,.1,.6)
  // カームダウンの扉。丸い鍵、横の取っ手、3つの蝶番、左下の白い箱。
  const steel=0x9b9a97,rod=(f,a,b,r)=>pipe(f(...a),f(...b),r,steel,'鋼板')
  rod(quiet,[-.34,1.06,0],[-.34,1.06,.012],.025);rod(quiet,[-.34,.986,0],[-.34,.986,.012],.027);rod(quiet,[-.34,.986,.01],[-.34,.986,.052],.009);rod(quiet,[-.35,.986,.052],[-.21,.986,.052],.010)
  for(const y of [1.90,1.135,.38])rod(quiet,[.408,y-.06,.045],[.408,y+.06,.045],.009)
  block(quiet,-.555,.345,.09,.115,.05,.11,0xf0efec)
  // 出口の奥の壁の進入禁止。
  const disc=(cx,y,r,o,col)=>{const f=(s,h,d)=>{const [x,z]=to([350-(.0475+d)/K,309+s/K]);return [x,h,z]},n=40,v=[f(cx,y,o),...Array.from({length:n},(_,i)=>f(cx+r*Math.cos(i*Math.PI*2/n),y+r*Math.sin(i*Math.PI*2/n),o))]
    surface(v,Array.from({length:n},(_,i)=>[0,1+i,1+(i+1)%n]).flat(),col)
    const b=[f(cx-.135,y-.027,o+.004),f(cx+.135,y-.027,o+.004),f(cx+.135,y+.027,o+.004),f(cx-.135,y+.027,o+.004)];surface(b,[0,1,2,0,2,3],0xf2eee4)}
  disc(.37,1.54,.17,.006,0x1c1b1d)
  // 引き戸4枚の縦の取っ手と鍵、上の見切り。右上の2つの表示灯は、写真のある1室だけ。
  for(const u of [321.5,367.5,384,428.5]){
    const f=(s,y,o)=>{const [x,z]=to([u-s/K,266-(.024+o)/K]);return [x,y,z]},r=.4735
    rod(f,[r-.05,1.37,.05],[r-.05,1.02,.05],.013);for(const y of [1.355,1.035])rod(f,[r-.05,y,0],[r-.05,y,.05],.010)
    block(f,r-.045,.945,.066,.066,0,.008,0x8f9296);block(f,0,2.145,1.02,.045,.03,.062,0xcbbdab)
  }
  for(const y of [2.01,1.88]){block(all,.5535,y,.06,.10,.034,.046,0xecebe8);block(all,.5535,y,.024,.062,.046,.049,0xa9adb0)}
  return extra
}
