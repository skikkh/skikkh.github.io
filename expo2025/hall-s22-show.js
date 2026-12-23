// S22 英国館の展示。前庭、部屋1〜5。平面は設計者の図、見え方は会期中の来場者写真と施工側の写真。
import {ground,upper,landings,laneHeight,laneBreaks,stools} from './hall-s22-plan.js'
import {kind as K,seeded} from './hall-s22-parts.js'
import {at} from './hall-s22-print.js'
// 壁の青は会期写真の壁4か所（床上1〜2mで sRGB 1,30,125 前後）に合わせた。導入の部屋だけ暗い。
const blue=0x0224a8,dim=0x010e4a,deep=0x060d4a,ink=0x090b1e,black=0x0b0c11,led=0xa9cdff,steel=0xaeb4bd,red=0xe5352b
const tiles={r:0xe03a30,t:0x1a8fb6,d:0x2b2453,n:0x0b3f8d}
// 入口の壁の格子。会期8月の正面2枚で左端から数えた色。
const left=['ttnnnrrrrddttd','dtrnnnnrrrddtt','ddnnnnnnnnnnnn','drnnnnnnnnnnnn','drnnnnnnnnnnnr','rdnnnnnnnnnnnr','ddnnnnnnnnnnnd','drnnnnnnnnnndt','dtnnnnnnnnnndt','tnnnnnnnnnnnrr','tnnnrddnnnnrrr']
const right=['ttdnnnrrnnddt','tdnnnnnrrnndt','rnnnnnnnnnnnd','rdnnnnnnnnnnr','nnnnnnnnnnnrr','dnnnnnnnnnnnd','ttnnnnnnnnnnt','rtnnnnnnnnndt','rrnnnnnnnnnrr','ndrnnnnnnnrrn','nddrrnnntnnrd']
const doorBlue=0x101f86,frame=0x26433f

function porch(b){
 b.main().floor(0)
 const wall=(rows,u0,u1)=>{
  const w=(u1-u0)/rows[0].length,h=3.03/rows.length
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
   const y=3.09-(j+1)*h;b.box(u0+i*w+.006,u0+(i+1)*w-.006,y+.006,y+h-.006,145.1,145.122,tiles[c],K.porch)
  }))
 }
 wall(left,-143.94,-140.16);wall(right,-137.81,-134.4)
 b.sign('welcome',-143.4,-140.72,.78,2.32,145.132,40)
 b.box(-143.43,-140.69,.75,2.35,145.1,145.126,0x062b62,K.porch)
 // 右の袖壁。画素状に欠けた薄緑の板。
 b.sign('great',-136.9,-135.35,1.3,2.13,145.134,40)
 for(const [x,y,w]of [[-137.04,1.42,.16],[-135.36,1.2,.19],[-136.5,2.1,.21],[-135.7,2.1,.16],[-136.8,1.16,.18],[-135.95,1.16,.17],[-135.3,1.85,.15]])b.box(x,x+w,y,y+w,145.1,145.13,0x7fc9bd,K.porch)
 // 軒裏の青い格子と光る升目。升は撮影時の一部だけが点く。
 b.flat(-143.85,-134.95,145.65,154.55,3.142,0x0a2478,K.porch,3)
 const pitch=.89,on={'1,1':0xcfd6ff,'3,1':0xf26d78,'4,2':0xd8dcff,'6,1':0xb9bdf6,'0,3':0x8f9cf2,'2,3':0xaab4fa,'7,3':0xf4f4ff,'5,4':0xe06f8e,'8,5':0xb6c2ff,'1,6':0xf2f1ff,'3,6':0x8b97f0,'6,6':0xcdd3ff,'4,8':0xf0808a,'8,8':0xdadfff,'0,8':0x9ba7f4,'2,9':0xc6ccff,'7,9':0xa3aef7}
 for(const key in on){const [i,j]=key.split(',').map(Number);b.flat(-143.8+i*pitch,-143.05+i*pitch,145.7+j*pitch,146.45+j*pitch,3.128,on[key],K.glow,.96)}
 for(let i=0;i<=10;i++){
  const u=-143.87+i*pitch,d=145.63+i*pitch
  b.box(u,u+.045,2.99,3.15,145.63,154.55,0x1236a8,K.porch,3);b.box(-143.85,-134.95,2.992,3.15,d,d+.045,0x1236a8,K.porch,3)
 }
 // 外開きのガラス戸。暗い緑の框と縦長の把手。
 for(const [u,s]of [[-140.08,-1],[-137.89,1]]){
  const x0=Math.min(u,u+.055*s),x1=Math.max(u,u+.055*s)
  for(const [d0,d1]of [[144.9,144.99],[145.9,145.99]])b.box(x0,x1,.03,2.62,d0,d1,frame,K.porch)
  for(const [y0,y1]of [[.03,.16],[2.5,2.62]])b.box(x0,x1,y0,y1,144.99,145.9,frame,K.porch)
  b.rod([u-.05*s,.75,145.82],[u-.05*s,1.95,145.82],.032,0xc49a57,K.porch)
 }
 b.box(-140.14,-140.08,.02,2.67,144.6,145.02,frame,K.porch);b.box(-137.89,-137.83,.02,2.67,144.6,145.02,frame,K.porch)
 b.box(-140.14,-137.83,2.62,3.12,144.62,144.9,frame,K.porch);b.box(-140.1,-137.87,.004,.032,144.76,145.0,0x8e9294,K.porch)
 // 案内役の立体と白い台座。会期8月の位置。実物の印刷の細部は台座正面の掲示だけに限定。
 b.box(-142.05,-141.1,.05,1.04,146.05,146.98,0xeeeef0,K.porch);b.sign('great',-141.78,-141.32,.63,.88,146.986,40)
 b.round(-141.55,146.5,1.04,1.14,.035,.035,0xd9dade,K.porch,10)
 b.box(-142.02,-141.09,1.14,1.9,146.22,146.8,red,K.porch)
 for(const x of [-141.71,-141.4])b.box(x,x+.006,1.14,1.905,146.21,146.806,0xa72019,K.porch)
 b.box(-142.024,-141.086,1.5,1.506,146.216,146.806,0xa72019,K.porch)
 for(const x of [-141.86,-141.5]){b.box(x,x+.22,1.56,1.78,146.8,146.812,0xffffff,K.porch);b.box(x+.07,x+.17,1.61,1.73,146.812,146.822,0x1d44a8,K.porch)}
 b.box(-141.95,-141.72,1.86,1.92,146.68,146.85,0x4a56ad,K.porch);b.box(-141.44,-141.2,1.82,1.88,146.68,146.85,0x4a56ad,K.porch)
 b.face([[-141.76,1.42,146.81],[-141.36,1.42,146.81],[-141.42,1.28,146.81],[-141.68,1.28,146.81]],0x141414,K.porch)
 b.face([[-141.72,1.4,146.815],[-141.4,1.4,146.815],[-141.45,1.33,146.815],[-141.67,1.33,146.815]],0xffffff,K.porch)
 for(const [x,y]of [[-142.2,1.62],[-142.27,1.5],[-142.16,1.42],[-140.98,1.52],[-140.93,1.64]])b.box(x,x+.13,y,y+.13,146.5,146.66,0x3e4a9f,K.porch)
 b.box(-140.95,-140.6,1.66,1.86,146.6,146.61,0x23408f,K.porch);b.box(-140.95,-140.6,1.735,1.785,146.61,146.614,0xffffff,K.porch);b.box(-140.795,-140.755,1.66,1.86,146.61,146.615,red,K.porch);b.box(-140.95,-140.6,1.748,1.772,146.614,146.617,red,K.porch)
 // 縦長の冷風機。
 b.box(-143.3,-142.62,.06,2.02,146.62,147.05,0xa8a49b,K.porch)
 for(let i=0;i<12;i++)for(const [y0,y1]of [[.35,1.02],[1.2,1.88]])b.box(-143.24+i*.048,-143.215+i*.048,y0,y1,147.05,147.062,0x55534d,K.porch)
 b.box(-143.3,-142.62,1.05,1.17,147.05,147.066,0x23231f,K.porch)
}

// 壁から浮いた暗い小片。大きさと傾きを少しずつ変える。
function scatter(b,list,z=.035,color=0x07093a){for(const [x,y,s,t=.12,c=color]of list){
 const co=Math.cos(t)*s/2,si=Math.sin(t)*s/2,p=[[-co+si,-si-co],[co+si,si-co],[co-si,si+co],[-co-si,-si+co]].map(([a,h])=>[x+a,y+h])
 b.face(p.map(([a,h])=>[a,h,z]),c,K.show,1.1)
 for(let i=0;i<4;i++){const q=p[i],r=p[(i+1)%4];b.face([[...q,.002],[...r,.002],[...r,z],[...q,z]],deep,K.show,1.6)}
}}
function ledLine(b,x0,x1,y,z=.015){b.box(x0,x1,y,y+.022,.002,z,led,K.glow,1.18)}
function lobbyWalls(b,list,y0,y1){for(const [p,q]of list)b.panel(p,q,y0,y1,blue,K.show)}
function openCeiling(b,u0,u1,d0,d1,y,step=1.05){
 b.flat(u0,u1,d0,d1,y,black,K.black)
 for(let u=u0+.5;u<u1;u+=step)b.box(u,u+.04,y-.42,y-.37,d0,d1,0x2a2d38,K.black)
 for(let d=d0+.5;d<d1;d+=step)b.box(u0,u1,y-.46,y-.42,d,d+.04,0x2a2d38,K.black)
}

function introduction(b){
 b.main().floor(ground)
 b.sheet([[-140.15,144.32],[-134.17,144.32],[-134.17,137.07],[-137.34,137.07],[-138.86,138.43],[-140.15,139.7]],ground,0x3a4053,K.dark,.8)
 b.flat(-140.11,-137.86,144.32,144.76,ground,0x3a4053,K.dark,.4)
 const top=3.42
 b.panel([-137.86,144.3],[-134.17,144.3],ground,top,dim,K.show);b.panel([-140.15,144.3],[-137.86,144.3],2.67,top,dim,K.show)
 lobbyWalls(b,[[[-134.17,144.3],[-134.17,137.07]],[[-134.17,137.07],[-137.34,137.07]],[[-140.15,144.3],[-140.15,139.7]],[[-140.15,139.7],[-138.86,138.43]]],ground,top)
 b.sheet([[-140.2,144.4],[-134.1,144.4],[-134.1,137],[-137.4,137],[-140.2,139.7]],top,black,K.black)
 for(let i=0;i<8;i++)b.box(-140.1+i*.8,-140.05+i*.8,3.06,3.4,137.1,144.3,0x0b1a62,K.show,2.6)
 for(let i=0;i<9;i++)b.box(-140.1,-134.2,3.07,3.4,137.4+i*.8,137.45+i*.8,0x0b1a62,K.show,2.6)
 // 閉じた係員用の戸。
 b.box(-140.155,-140.13,ground,2.15,142.75,143.65,0x0a1a86,K.show)
 // 東の壁の大型画面。画素状の縁だけが光る。
 b.wall(-134.18,140.75,Math.PI/2).floor(ground)
 ledLine(b,-3.68,3.52,ground+.13)
 b.sign('pub',-.92,.92,1.32,2.42,.05,10)
 b.box(-.96,.96,1.28,2.46,.002,.045,0x030510,K.show,2)
 for(let i=0;i<11;i++){const h=.05+(i*7%5)*.022;b.box(-.98+i*.18,-.82+i*.18,2.42,2.42+h,.004,.05,0xf6f1da,K.glow,.8);b.box(-.95+i*.175,-.8+i*.175,1.32-h,1.32,.004,.05,0xf6f1da,K.glow,.8)}
 scatter(b,[[-1.5,2.2,.2],[-1.75,1.75,.15,.3],[-1.32,1.5,.13,.2],[-2.1,1.4,.1,.5,red],[1.35,2.25,.17],[1.62,1.95,.22,.05],[1.9,1.5,.12,.4],[1.28,1.42,.18],[2.25,2.05,.1,.6],[-2.3,2.1,.12,.2]].map(([x,...r])=>[x,...r]))
}

const rampTop=8.3,cover=2.95
function corridor(b){
 b.ramp().floor(ground)
 b.flat(.62,2.72,.62,12.5,ground,0x363c4e,K.dark,.8)
 b.panel([.62,.62],[.62,10.42],ground,cover-.02,blue,K.show)
 b.panel([2.71,5.5],[2.71,10.43],ground,3.42,blue,K.show);b.panel([2.55,2.61],[2.55,5.6],ground,cover,blue,K.show);b.panel([2.55,5.6],[2.71,5.6],ground,cover,blue,K.show)
 b.flat(.6,2.62,.6,7.95,cover-.03,black,K.black)
 b.flat(.6,2.72,7.9,10.45,3.4,black,K.black)
 for(let i=0;i<5;i++)b.round(1.6,1.6+i*1.9,cover-.05,cover-.031,.06,.06,0xfff0d2,K.glow,10,.8)
 b.box(.625,.64,ground+.13,ground+.152,.62,10.4,led,K.glow,1.15);b.box(2.535,2.55,ground+.13,ground+.152,2.7,5.5,led,K.glow,1.15)
}

function lanes(b){
 b.ramp()
 const width=[[.62,2.61],[2.94,5.15],[5.45,7.58],[7.91,10.16]]
 const spans=[[2.55,23.15],[4.86,23.15],[4.86,23.15],[2.53,23.15]]
 const points=k=>[spans[k][0],...laneBreaks(k).filter(a=>a>spans[k][0]&&a<spans[k][1]),spans[k][1]]
 // 傾きに沿う面。幅木・手すり・光の線も同じ勾配で通す。
 const along=(k,fn)=>{const p=points(k);for(let i=1;i<p.length;i++)fn(p[i-1],p[i],laneHeight(k,p[i-1]),laneHeight(k,p[i]))}
 const side=(k,z,above,color=blue)=>along(k,(a,c,h,e)=>{const up=typeof above==='function'?[above(a),above(c)]:[above,above]
  b.face([[a,h,z],[c,e,z],[c,up[1],z],[a,up[0],z]],color,K.show,[0,0,up[1]-e,up[0]-h])})
 for(let k=0;k<4;k++){
  const [z0,z1]=width[k]
  along(k,(a,c,h,e)=>{
   b.face([[a,h,z0],[c,e,z0],[c,e,z1],[a,h,z1]],0x3c4256,K.dark,.9)
   for(const [z,s]of [[z0,1],[z1,-1]]){
    b.rod([a,h+.86,z+.075*s],[c,e+.86,z+.075*s],.042,steel,K.room,1.2)
    b.face([[a,h+.12,z+.012*s],[c,e+.12,z+.012*s],[c,e+.145,z+.012*s],[a,h+.145,z+.012*s]],led,K.glow,1.2)
   }
   for(let x=Math.ceil(a/1.8)*1.8;x<c;x+=1.8)for(const [z,s]of [[z0,1],[z1,-1]]){const y=h+(e-h)*(x-a)/(c-a);b.rod([x,y+.8,z],[x,y+.84,z+.075*s],.022,steel,K.room,1.2)}
  })
 }
 const L=landings
 const flat=(a0,a1,b0,b1,y)=>b.flat(a0,a1,b0,b1,y,0x3c4256,K.dark,.9)
 flat(23.15,25.16,.62,5.15,L[1]);flat(2.85,4.86,2.94,7.58,L[2]);flat(23.15,25.16,5.45,10.16,L[3]);flat(.62,2.53,7.9,10.45,L[4]);flat(.62,2.5,10.4,11.3,L[4])
 // 1本目。両側の高い壁と、坂に平行な低い黒天井。
 const ceiling=a=>laneHeight(0,a)+2.6
 side(0,.62,ceiling);side(0,2.61,ceiling);b.floor(ground).panel([2.55,.62],[2.55,2.61],ceiling(2.55),cover,ink,K.show,2)
 along(0,(a,c)=>{b.face([[a,ceiling(a),.6],[c,ceiling(c),.6],[c,ceiling(c),2.63],[a,ceiling(a),2.63]],black,K.black)})
 for(let a=4;a<23;a+=2.4)b.round(a,1.6,ceiling(a)-.018,ceiling(a)-.004,.055,.055,0xffefd0,K.glow,10,.85)
 b.floor(L[1])
 b.panel([23.15,.62],[23.15,2.94],ceiling(23.15),rampTop,blue,K.show);b.panel([23.15,.62],[25.16,.62],L[1],rampTop,blue,K.show)
 b.panel([25.16,.62],[25.16,5.15],L[1],rampTop,blue,K.show);b.box(25.145,25.158,L[1]+.12,L[1]+.145,.62,5.15,led,K.glow,1.2);b.box(23.15,25.16,L[1]+.12,L[1]+.145,.62,.633,led,K.glow,1.2)
 // 1本目と2本目の間は背の高い展示壁。踊り場より手前は低くして、横長の映像を見渡す。
 const high=5.55
 b.panel([4.86,.62],[25.16,.62],high,rampTop,ink,K.show,2)
 side(1,2.94,high);b.floor(L[2]).panel([4.86,.62],[4.86,2.94],cover,high,blue,K.show)
 b.panel([23.15,2.61],[23.15,2.94],L[1],rampTop,blue,K.show);b.flat(4.86,23.15,.62,2.94,high,deep,K.black)
 // 2・3本目の間、3・4本目の間は手すり壁。上端は高い側の坂に合わせる。
 const mid=a=>laneHeight(2,Math.max(4.92,a))+1.02,far=a=>laneHeight(3,Math.max(2.53,a))+1.02
 side(1,5.15,mid);side(2,5.45,mid);side(2,7.58,far);side(3,7.91,far)
 along(2,(a,c)=>b.face([[a,mid(a),5.13],[c,mid(c),5.13],[c,mid(c),5.47],[a,mid(a),5.47]],0x27418c,K.show,1.2))
 along(3,(a,c)=>b.face([[a,far(a),7.56],[c,far(c),7.56],[c,far(c),7.93],[a,far(a),7.93]],0x27418c,K.show,1.2))
 b.panel([4.84,5.15],[4.84,5.45],L[2],mid(4.92),blue,K.show)
 b.floor(L[1]).panel([23.15,5.15],[25.16,5.15],L[1],L[3]+1.02,blue,K.show);b.floor(L[3]).panel([23.15,5.45],[25.16,5.45],L[3],L[3]+1.02,blue,K.show)
 b.flat(23.15,25.16,5.13,5.47,L[3]+1.02,0x27418c,K.show,1.2)
 b.panel([23.17,7.58],[23.17,7.91],L[3],L[3]+1.02,blue,K.show)
 b.panel([25.16,5.45],[25.16,10.16],L[3],rampTop,blue,K.show);b.panel([23.15,10.16],[25.16,10.16],L[3],rampTop,blue,K.show)
 b.box(25.145,25.158,L[3]+.12,L[3]+.145,5.45,10.16,led,K.glow,1.2)
 side(3,10.16,rampTop)
 b.floor(L[2]).panel([2.85,7.58],[4.86,7.58],L[2],far(4.86),blue,K.show)
 // 踊り場から見る幅広の映像。前の低い壁、黒く光る棚、折れ曲がる二面の画面。
 b.panel([2.85,2.94],[2.85,7.58],L[2],3.13,blue,K.show);b.panel([2.55,2.61],[2.55,7.9],cover,3.13,ink,K.show);b.flat(2.53,2.87,2.6,7.92,3.13,0x2b4690,K.show,1.1)
 b.panel([2.85,2.94],[4.86,2.94],L[2],3.13,blue,K.show);b.flat(2.6,4.86,2.6,2.96,3.13,0x2b4690,K.show,1.1);b.panel([2.6,2.61],[4.86,2.61],cover,3.13,ink,K.show)
 for(const [p,s]of [[[2.862,2.875,2.94,7.58],0],[[2.85,4.86,2.941,2.955],1]])b.box(p[0],p[1],L[2]+.12,L[2]+.145,p[2],p[3],led,K.glow,1.2)
 b.rod([2.95,L[2]+.8,2.98],[2.95,L[2]+.8,7.5],.042,steel,K.room,1.2)
 b.flat(.62,2.56,.62,7.9,cover,0x0a1524,K.dark,3.1);b.flat(2.5,4.86,.62,2.62,cover,0x0a1524,K.dark,2.4)
 b.floor(cover);b.panel([.62,.62],[.62,10.45],cover,rampTop,ink,K.show,2);b.panel([.62,.62],[4.86,.62],cover,rampTop,ink,K.show,2)
 // 部屋3へ折れる最上段の床。画面側は腰壁で仕切る。
 b.floor(L[4]).panel([.62,7.9],[2.53,7.9],cover,L[4]+1.02,ink,K.show,1.4);b.panel([2.53,7.9],[2.53,7.58],cover,L[4]+1.02,blue,K.show)
 b.box(.62,2.55,L[4]+1.0,L[4]+1.03,7.86,7.95,0x27418c,K.show,1.2)
 b.box(.625,.64,L[4]+.12,L[4]+.145,7.95,9.9,led,K.glow,1.2)
 film(b);exhibits(b);b.ramp()
 // 天井。黒い躯体、二本の大きな風道、空調の白い吹出し口。
 b.flat(.6,25.2,.6,10.2,rampTop,black,K.black)
 for(let a=1.9;a<25;a+=2.35)b.box(a,a+.12,7.86,8.08,.62,10.16,0x20232e,K.black)
 for(const z of [3.75,8.9]){b.box(1.2,24.8,7.36,7.76,z,z+.42,0x30333d,K.black);for(let a=2;a<24;a+=1.4)b.box(a,a+.05,7.33,7.79,z-.03,z+.45,0x3c404b,K.black)}
 for(const [a,z]of [[4,6.2],[9.6,6.3],[15.2,6.1],[20.6,6.4],[7,9.6],[13,2.2],[18,9.6]]){b.box(a,a+.85,7.5,7.56,z,z+.85,0x8a919a,K.black);for(let i=0;i<4;i++)b.box(a+.12+i*.16,a+.16+i*.16,7.48,7.505,z+.1,z+.75,0x11141c,K.black)}
 for(const [a,z]of [[6,5.3],[11,5.3],[16,5.3],[21,5.3],[5.5,7.75],[12,7.75],[19,7.75]])b.round(a,z,7.2,7.24,.05,.05,0xfff3dc,K.glow,8,1.1)
}

// 横長の二面映像。施工側の正面写真の場面を、升目の色だけで独自に組む。
function film(b){
 const rng=seeded(471),y0=cover+.03,h=.31,rows=8
 const colour=(s,j,n)=>{
  const t=.86+.26*rng(),m=c=>[(c>>16&255)/255*t,(c>>8&255)/255*t,(c&255)/255*t]
  const hill=[2,2,1,1,2,3,2,1,1,3,2,2][Math.floor(s*1.3)%12]
  if(j<hill)return m(j===0?0x35b934:0x43cf3b)
  if(s<4.2&&j<rows-1&&!(s>3.2&&j>4))return m(0xa9794a)
  if(j===rows-1&&n%7===3)return m(0x141a2a)
  if((n%11===5||n%11===6)&&j===5)return m(0xe9f6fb)
  if(j>5&&n%3===0)return m(0x2f77d8)
  return m(0x39bfe6)
 }
 let n=0
 const put=(line,len,offset)=>{for(let s=0;s<len;){const w=Math.min(len-s,.27+.16*rng());for(let j=0;j<rows;j++){const c=colour(s+offset,j,n+j),g=.007;b.face([line(s+g,y0+j*h+g),line(s+w-g,y0+j*h+g),line(s+w-g,y0+(j+1)*h-g),line(s+g,y0+(j+1)*h-g)],c,K.glow,.98)}s+=w;n++}}
 put((s,y)=>[4.84-s,y,.66],4.18,0);put((s,y)=>[.66,y,.66+s],7.2,4.18)
 // 灯柱、雲、空を飛ぶ赤い積み木。人物は写真にあるが演者の再演は行わない。
 const onEnd=(z,y,w,t,c,p=1)=>b.face([[.675,y,z],[.675,y,z+w],[.675,y+t,z+w],[.675,y+t,z]],c,K.glow,p)
 for(const z of [1.9,6.35]){onEnd(z,y0+.26,.1,1.55,0x596579);onEnd(z-.05,y0+.26,.2,.34,0x4b566a);onEnd(z-.36,y0+1.72,.82,.07,0x596579);for(const k of [-.36,.36]){onEnd(z+k-.02,y0+1.79,.15,.23,0xf8fbff,1.15);onEnd(z+k-.05,y0+2.02,.21,.05,0x47536a)}}
 for(const [z,y,w]of [[4.1,1.62,.62],[4.25,1.78,.36],[7.0,1.35,.55],[2.9,1.95,.42]])onEnd(z,y0+y,w,.17,0xf5fbff,1.08)
 onEnd(3.1,y0+1.15,.36,.36,0xe53a2d,1.02);for(const z of [3.16,3.31]){onEnd(z,y0+1.31,.1,.11,0xffffff,1.08);b.face([[.68,y0+1.34,z+.03],[.68,y0+1.34,z+.07],[.68,y0+1.39,z+.07],[.68,y0+1.39,z+.03]],0x1c3f9e,K.glow,1)}
 b.face([[.68,y0+1.2,3.19],[.68,y0+1.2,3.38],[.68,y0+1.26,3.41],[.68,y0+1.26,3.17]],0x331b2a,K.glow,1)
 for(const z of [1.1,5.2])b.print('line1',[[.69,y0+2.13,z],[.69,y0+2.13,z+1.9],[.69,y0+2.44,z+1.9],[.69,y0+2.44,z]],10)
}

function redPanel(b,name,x0,x1,y0,y1,tabs){
 b.box(x0-.004,x1+.004,y0-.004,y1+.004,.002,.034,0xb3271f,K.show,1.2);b.sign(name,x0,x1,y0,y1,.037,20)
 for(const [a,c,l,h]of tabs)b.box(a,c,l,h,.002,.026,0xdc342a,K.show,1.6)
}
function exhibits(b){
 const wallAt=(a,z,flip)=>{ // 坂の座標から壁の向きへ。flip は +b 側の壁。
  const u=-144.32+(z-a)*Math.SQRT1_2,d=129.14+(a+z)*Math.SQRT1_2
  return b.wall(u,d,flip?Math.PI*3/4:-Math.PI/4)
 }
 // 1本目の両側。画素の絵と、壁に散る小片。
 const mosaic=(seed,upper1,lower)=>{
  const rng=seeded(seed),w=1.72/17,h=1.24/13
  for(let j=0;j<13;j++)for(let i=0;i<17;i++){
   const edge=(j===0||j===12)&&(i*7+j*5)%4<2||(i===0||i===16)&&(j*5+i)%3===0;if(edge)continue
   let c=j>6?upper1[Math.floor(rng()*upper1.length)]:lower[Math.floor(rng()*lower.length)];if(j===6)c=0xf4f1e2
   if(i>2&&i<5&&j>6&&j<10)c=0xf0c529;if((i===8||i===9)&&j===2)c=j%2?0x222222:0xf6f6f0
   b.box(-.86+i*w+.004,-.86+(i+1)*w-.004,-.62+j*h+.004,-.62+(j+1)*h-.004,.004,.02+.012*rng(),c,K.glow,.94)
  }
  b.box(-.9,.9,-.66,.66,.001,.004,0x030614,K.show,2)
 }
 const cloud=(seed,x0,x1,y0,y1,n)=>{const r=seeded(seed),out=[];for(let i=0;i<n;i++)out.push([x0+(x1-x0)*r(),y0+(y1-y0)*r(),.09+.16*r()*r()+.03,r()*.7-.2]);scatter(b,out,.035,0x6b6654)}
 // 局所高さは作品の中心を0にする。壁の上下はそのままの標高に戻す。
 const lift=(fn,y)=>{const old=b.face;b.face=(p,...r)=>old(p.map(([x,h,z])=>[x,h+y,z]),...r);fn();b.face=old}
 for(const [a,z,flip,seed,A,B]of [
  [6.6,.62,false,61,[0xd9412c,0xe05a35,0xcf3527,0xf2e6d2],[0x7fb52b,0x8cc238,0x6da226]],
  [8.8,2.61,true,97,[0xe9a62e,0xf0bb4a,0xd78a25,0xfff1c9],[0xc8743a,0xa95a31,0xdf9853]],
  [17.2,.62,false,133,[0x4eb6dc,0x7ccdea,0x3b9dcc,0xf4f7f2],[0x3e8a4e,0x4fa35c,0x317244]],
  [19.4,2.61,true,177,[0x4a3a86,0x6a55ad,0x38306a,0xf5d873],[0x24386e,0x31508e,0x1c2a57]]
 ]){
  wallAt(a,z,flip);b.floor(0)
  lift(()=>{mosaic(seed,A,B);cloud(seed+3,-2.4,-1.1,-.75,.8,12);cloud(seed+9,1.1,2.4,-.75,.8,12)},laneHeight(0,a)+1.46)
 }
 // 2本目の高い壁。会期写真の順序どおり、登る向きに四つの国、案内役の顔、左側通行。
 const h=laneHeight(1,11.4)
 wallAt(12.6,2.94,false);b.floor(0)
 lift(()=>{
  redPanel(b,'nations',-.92,.68,-.42,.87,[[-.8,-.42,.9,1.06],[.7,.82,-.12,.38],[.7,.8,.41,.72],[-.76,.02,-.63,-.44],[.04,.62,-.61,-.44]])
  scatter(b,[[1.05,.66,.12],[1.27,.42,.16,.4],[1.12,.1,.13],[1.18,-.2,.18],[1.42,.62,.2,.08],[1.72,.55,.26],[2.02,.66,.13],[1.36,.36,.24],[1.98,.42,.15,.3],[2.2,.48,.14],[1.62,.35,.15],[1.66,.12,.2],[1.98,.18,.12],[2.12,-.02,.16,.5],[1.7,-.32,.14],[1.95,-.35,.17,.3],[1.38,-.52,.11],[1.78,-.68,.27,.45],[2.06,-.6,.12,.6],[2.3,-.2,.2],[1.22,-.42,.12,.7],[2.4,.2,.11],[2.42,.62,.12]])
  b.box(1.36,1.76,-.16,.08,.004,.042,red,K.show,1.6);b.box(1.86,2.06,.16,.4,.004,.042,red,K.show,1.6);b.box(1.26,1.48,-.5,-.24,.004,.042,red,K.show,1.6)
  for(const [x,y]of [[1.89,.2],[1.29,-.45]]){b.box(x,x+.14,y,y+.16,.042,.046,0xf4f6ff,K.show,.3);b.box(x+.06,x+.12,y+.03,y+.1,.046,.05,0x1538a0,K.show,.3)}
  b.box(1.46,1.68,-.1,.02,.042,.046,0x10122c,K.show,.6);b.box(1.49,1.66,-.02,.006,.046,.049,0xf4f6ff,K.show,.3);b.box(1.49,1.65,-.08,-.055,.046,.049,0xf4f6ff,K.show,.3)
  scatter(b,[[.86,-.68,.2,.3,red],[1.03,-.7,.12,.2,red],[1.16,-.62,.08,.6,red],[2.62,-.28,.12,.4,red],[2.52,-.4,.07,.2,red],[2.62,-.42,.06,.5,red]])
  redPanel(b,'beep',2.7,3.72,-.2,.62,[[2.8,3.22,-.34,-.21],[3.25,3.62,-.35,-.21]])
 },h+1.66)
 // 4本目の右側。旅の投稿を模した縦長の光る掲示。
 wallAt(9.4,10.16,true);b.floor(0)
 lift(()=>{
  b.box(-.57,.57,-.82,.82,.002,.036,0xf3efd9,K.glow,.7);b.sign('mei',-.52,.52,-.77,.77,.04,10)
  const list=[];for(const s of [-1,1])for(let i=0;i<9;i++)list.push([s*(.6+(i*5%4)*.035),-.86+i*.195,.14+(i*3%4)*.03,.02*(i%3)])
  list.push([-.95,.3,.2,.02,0x8b2272],[-1.12,.42,.15,.1,0x7b1f68],[-.92,.02,.16,.1,0x2447b8],[-1.2,-.05,.13,.7],[.95,.4,.2],[1.15,.18,.2,.02],[1.1,-.15,.18,.1,0x2f55c6],[.95,-.45,.22,.06,0x731f3a],[1.05,-.72,.1],[-.85,-1.05,.32,.1,0x243aa8],[.88,-1.05,.3,.2,0x7d1c58],[-1.35,.1,.12,.2],[-.72,.92,.13,.8],[.6,.9,.16])
  scatter(b,list)
 },laneHeight(3,9.4)+1.5)
 b.main()
}

function glowCube(b,u,y,d,s,color,p){b.lit(u-s/2,u+s/2,y,y+s,d-s/2,d+s/2,color,[.92,.98,.9,.94,1.05],p)}
function lobby(b){
 b.main().floor(upper)
 const outline=[[-138.4,138.57],[-143.8,143.88],[-143.8,144.4],[-139.73,144.4],[-139.73,142.97],[-136.82,140.16],[-136.82,137.5],[-137.36,137.0]]
 b.sheet(outline,upper,0x343a4d,K.dark,.8)
 const top=8.05
 b.sheet(outline,top,black,K.black)
 b.opened([-143.8,144.4],[-139.73,144.4],upper,top,[[1.27,3.25,upper,upper+2.35]],blue,K.show)
 lobbyWalls(b,[[[-138.4,138.57],[-143.8,143.88]],[[-143.8,143.88],[-143.8,144.4]],[[-139.73,144.4],[-139.73,142.97]],[[-139.73,142.97],[-136.82,140.16]],[[-136.82,140.16],[-136.82,137.5]],[[-136.82,137.5],[-137.36,137.0]]],upper,top)
 // スロープ側の開いた戸と見込み。
 b.ramp();b.panel([.62,10.4],[.62,10.55],upper,top,blue,K.show);b.panel([2.48,10.16],[2.48,10.85],upper,top,blue,K.show);b.panel([.7,10.3],[2.48,10.3],upper+2.35,rampTop,blue,K.show)
 b.box(.68,.73,upper,upper+2.3,10.5,11.6,doorBlue,K.show);b.main()
 // 部屋4の戸。手前へ開き、上と右の縁に青白い光。
 for(const u of [-142.56,-140.52])b.box(u-.025,u+.025,upper+.01,upper+2.3,143.42,144.36,doorBlue,K.show)
 b.box(-142.55,-140.53,upper+2.33,upper+2.37,144.36,144.39,led,K.glow,1.25);b.box(-140.55,-140.51,upper,upper+2.37,144.36,144.39,led,K.glow,1.25)
 for(const u of [-142.55,-140.55])b.panel([u,144.38],[u,144.57],upper,upper+2.35,deep,K.show);b.flat(-142.55,-140.55,144.38,144.57,upper+2.35,deep,K.show,2)
 for(let i=0;i<4;i++){b.rod([-143.5+i*1.5,7.62,138+i*1.2],[-139.2+i*1.5,7.62,142.3+i*1.2],.04,0x30333e,K.black);b.rod([-143.4+i*1.6,7.58,143.8-i*1.1],[-141.4+i*1.6,7.58,141.8-i*1.1],.04,0x30333e,K.black)}
 const cyan=0xb9f2ff,pink=0xff9fc4
 for(const [u,d,y,s,c]of [[-138.15,138.35,7.12,.34,cyan],[-137.75,138.9,7.35,.33,pink],[-138.35,139.5,7.42,.32,cyan],[-138.9,139.35,6.95,.33,cyan],[-139.35,140.15,7.18,.34,cyan],[-138.75,140.4,7.02,.31,pink],[-138.35,140.75,7.3,.32,cyan],[-139.75,141.05,7.25,.33,cyan],[-140.35,140.95,6.98,.33,pink],[-140.1,141.75,7.02,.32,cyan],[-140.9,141.75,7.28,.33,cyan],[-141.35,142.35,7.02,.32,pink],[-140.75,142.6,6.85,.31,cyan],[-141.7,142.95,7.25,.33,cyan],[-142.3,143.2,7.05,.32,cyan],[-140.4,143.3,7.2,.31,pink],[-142.85,143.7,7.35,.32,cyan],[-141.4,143.75,6.72,.3,pink]]){glowCube(b,u,y,d,s,c,1.02);b.rod([u,y+s,d],[u,8.02,d],.012,0x191b22,K.black)}
 // 東壁、斜めの壁の順に来場者へ向いた赤い掲示。
 b.wall(-136.83,138.8,Math.PI/2).floor(upper)
 redPanel(b,'film',-.4,.42,upper+.72,upper+2.3,[])
 b.wall(-138.27,141.56,Math.PI*3/4+.012).floor(upper)
 redPanel(b,'eden',-1.55,-.55,upper+.62,upper+1.99,[[-1.18,-.68,upper+2.01,upper+2.18]])
 const dog=[[.62,1.5,.32,.38],[.62,1.15,.18,.3],[.82,1.15,.14,.3],[.98,1.42,.42,.44],[.34,.98,.26,.34],[.62,.62,.42,.5],[1.06,.72,.4,.66],[.64,.2,.2,.38],[.9,.22,.16,.36],[1.22,.24,.2,.44],[1.5,1.05,.13,.42]]
 for(const [x,y,w,h]of dog)b.box(x,x+w,upper+y,upper+y+h,.002,.035,red,K.show,1.5)
 for(const x of [1.12,1.27]){b.box(x,x+.1,upper+1.2,upper+1.32,.035,.04,0xf2f4ff,K.show,.2);b.box(x+.04,x+.08,upper+1.22,upper+1.28,.04,.043,0x112a86,K.show,.4)}
 scatter(b,[[.2,upper+1.62,.09,.5],[.38,upper+1.72,.12,.7],[.12,upper+1.1,.08,.8],[.08,upper+.72,.16,.6],[.26,upper+.45,.1,.4,red],[-.12,upper+.85,.09,.7],[.5,upper+2.02,.08,.6],[.76,upper+2.1,.09,.3]])
 b.main()
}

function pixRoom(b){
 b.main().floor(upper)
 const top=8.55
 b.flat(-143.78,-134.0,144.4,154.36,upper,0x2c3040,K.dark,.75)
 b.opened([-143.78,144.55],[-134.17,144.55],upper,top,[[1.25,3.23,upper,upper+2.35]],blue,K.show)
 b.opened([-134.17,144.55],[-134.17,154.36],upper,top,[[3.8,5.71,upper,upper+2.3]],blue,K.show)
 lobbyWalls(b,[[[-134.17,154.36],[-143.78,154.36]],[[-143.78,154.36],[-143.78,144.55]]],upper,top)
 openCeiling(b,-143.8,-134.1,144.5,154.4,top,1.24)
 b.box(-143.76,-143.745,upper+.27,upper+.295,144.6,154.3,led,K.glow,1.2);b.box(-143.7,-134.2,upper+.27,upper+.295,154.33,154.345,led,K.glow,1.2)
 b.box(-134.2,-134.185,upper+.12,upper+.145,144.6,148.2,led,K.glow,1.2);b.box(-134.2,-134.185,upper+.12,upper+.145,150.4,154.3,led,K.glow,1.2)
 // 部屋5の戸を縁取る光。
 b.box(-134.2,-134.165,upper,upper+2.34,148.3,148.34,led,K.glow,1.3);b.box(-134.2,-134.165,upper,upper+2.34,150.27,150.31,led,K.glow,1.3);b.box(-134.2,-134.165,upper+2.3,upper+2.34,148.3,150.31,led,K.glow,1.3)
 for(const d of [148.36,150.25])b.box(-134.14,-133.2,upper+.01,upper+2.26,d-.022,d+.022,doorBlue,K.show)
 b.panel([-134.17,148.35],[-133.94,148.35],upper,upper+2.3,blue,K.show);b.panel([-134.17,150.26],[-133.94,150.26],upper,upper+2.3,blue,K.show);b.flat(-134.17,-133.94,148.35,150.26,upper+2.3,deep,K.show,2)
 const U=-138.98,D=149.45
 // 床の投影。大きさの違う敷石と、段々に欠けた外周。
 const rng=seeded(2025),n=18,cell=.31,used=new Set(),stone=[0xaec6ff,0x9ab4f4,0xc7d2ff,0x8fa8ec,0xb7b2f5,0xd6defc]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  if(used.has(i+','+j))continue
  let w=1+Math.floor(rng()*3),h=1+Math.floor(rng()*2.2);while(w>1&&(i+w>n||used.has((i+w-1)+','+j)))w--;if(j+h>n)h=1
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)used.add((i+x)+','+(j+y))
  if((i===0||j===0||i+w===n||j+h===n)&&rng()<.22)continue
  const x=U-n*cell/2+i*cell,z=D-n*cell/2+j*cell,c=rng()<.07?0x6b2f73:stone[Math.floor(rng()*6)]
  b.flat(x+.012,x+w*cell-.012,z+.012,z+h*cell-.012,upper+.012,c,K.glow,.88)
 }
 b.flat(U-2.79,U+2.79,D-2.79,D+2.79,upper+.006,0x3b2a78,K.glow,.7)
 // 中央の四面立体。入口側の二面は顔と煉瓦、奥の二面は遊びの終わりの国旗。どちらも同じ会期写真で並んで写る組。
 const r=1.3,y0=upper+1.32,y1=y0+2.6
 b.box(U-r+.02,U+r-.02,y0,y1-.01,D-r+.02,D+r-.02,0x5c1f3a,K.glow,.6)
 const bricks=()=>stones.forEach(([x0,x1,l,h],i)=>{const m=y0+r;b.face([[x0+.008,m+l,.004],[x1-.008,m+l,.004],[x1-.008,m+h-.012,.004],[x0+.008,m+h-.012,.004]],[0xf2583c,0xee4f3b,0xf56445][i%3],K.glow,.98)})
 const stones=[[-1.3,.34,.62,.98],[.65,1.3,.62,.98],[-1.3,-.02,-.02,.6],[0,1.3,.18,.6],[-1.3,-.4,-.62,-.04],[-.38,.62,-.62,.16],[.64,1.3,-.62,.16],[-1.3,-.68,-1.02,-.64],[-.66,.36,-1.02,-.64],[.38,1.3,-1.02,-.64],[.36,.63,.62,.98],[-1.3,-.02,1,1.3],[0,1.3,1,1.3]]
 b.wall(U-r,D,Math.PI/2).floor(upper);bricks();b.sign('line2',-1.3,1.3,y0,y0+.29,.02,10)
 b.wall(U,D-r,Math.PI);bricks()
 {
  const m=y0+r
  for(const x of [-.78,.2]){b.face([[x-.05,m+.12,.012],[x+.55,m+.12,.012],[x+.62,m+.82,.012],[x,m+.76,.012]],0x5a2a56,K.glow,.9);b.face([[x,m+.17,.018],[x+.5,m+.17,.018],[x+.56,m+.76,.018],[x+.05,m+.71,.018]],0xf4f2ff,K.glow,1.05);b.face([[x+.17,m+.3,.024],[x+.38,m+.3,.024],[x+.38,m+.54,.024],[x+.17,m+.54,.024]],0x3b3fc6,K.glow,1);b.face([[x+.3,m+.44,.028],[x+.36,m+.44,.028],[x+.36,m+.51,.028],[x+.3,m+.51,.028]],0xe9ebff,K.glow,1)}
  b.face([[-.74,m+.9,.02],[-.2,m+1.02,.02],[-.23,m+1.16,.02],[-.77,m+1.04,.02]],0x5a66d8,K.glow,1);b.face([[.24,m+1.04,.02],[.78,m+.98,.02],[.79,m+1.12,.02],[.25,m+1.18,.02]],0x5a66d8,K.glow,1)
  b.face([[-.66,m-.18,.014],[.6,m-.12,.014],[.44,m-.56,.014],[-.5,m-.56,.014]],0x4c2348,K.glow,.9);b.face([[-.52,m-.24,.02],[.47,m-.19,.02],[.43,m-.31,.02],[-.48,m-.34,.02]],0xf6f4ff,K.glow,1);b.face([[-.45,m-.4,.02],[.41,m-.37,.02],[.37,m-.48,.02],[-.41,m-.5,.02]],0xf6f4ff,K.glow,1)
  b.sign('line2',-1.3,1.3,y0,y0+.29,.02,10)
 }
 for(const [ang,x,z]of [[0,U,D+r],[-Math.PI/2,U+r,D]]){b.wall(x,z,ang).floor(upper);b.print('playing',[[-1.3,y0,.012],[1.3,y0,.012],[1.3,y1,.012],[-1.3,y1,.012]],10)}
 b.main()
 for(const x of [-.9,.9])for(const z of [-.9,.9])b.rod([U+x,y1-.02,D+z],[U+x,top,D+z],.02,0x24262f,K.black)
 // 四辺の操作台。8つずつの押しボタンと点字板。
 for(let s=0;s<4;s++){
  b.wall(U,D,s*Math.PI/2).floor(upper)
  b.box(-2.62,2.62,upper+.86,upper+.96,2.66,2.98,0x0d0e16,K.show,1.2);b.box(-2.62,2.62,upper+.7,upper+.86,2.7,2.76,0x0d0e16,K.show,1.2)
  for(const x of [-2.5,-.9,.9,2.5])b.box(x-.04,x+.04,upper,upper+.86,2.76,2.86,0x11131d,K.show,1)
  b.box(-2.6,2.6,upper+.2,upper+.222,2.86,2.875,led,K.glow,1.15);b.box(-2.6,2.6,upper+.17,upper+.23,2.78,2.86,0x0b0c14,K.show,1)
  for(let i=0;i<8;i++){const x=-2.28+i*.65,y=upper+.961
   b.flat(x-.06,x+.06,2.75,2.89,y,0xc79ad0,K.show,.15);b.box(x-.036,x+.036,y,y+.018,2.77,2.842,0xffd6f0,K.glow,.92)
   b.flat(x-.26,x-.09,2.76,2.88,y+.001,0x2c2838,K.show,.2);for(let k=0;k<18;k++)b.flat(x-.25+(k%6)*.026,x-.243+(k%6)*.026,2.775+Math.floor(k/6)*.034,2.782+Math.floor(k/6)*.034,y+.003,0xb0a7c8,K.show,.1)
  }
 }
 // 吊られた発光立方体。中央ほど大きく、外側ほど小さい。
 b.main().floor(upper);const pitch=.66
 for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
  const ring=Math.max(Math.abs(i),Math.abs(j));if(ring<2)continue
  const edge=Math.min(1,(ring-2)/5),s=.46-.31*edge,u=U+i*pitch,d=D+j*pitch
  if(u< -143.6||u> -134.35||d<144.75||d>154.2)continue
  const y=upper+3.36+.42*edge+((i+j)&1?.1:0),c=[1,.55-.2*edge+.08*((i*3+j)&1),.98-.36*edge]
  b.lit(u-s/2,u+s/2,y,y+s,d-s/2,d+s/2,c,[.8,.94,.86,.9,1.02],.98)
 }
 // 東の壁の首長竜と、天皇陛下のスコットランド訪問の掲示。
 b.wall(-134.18,146.45,Math.PI/2).floor(upper)
 redPanel(b,'nessie',.1,1.42,upper+.62,upper+2.2,[[.25,.6,upper+.5,upper+.61]])
 for(const [x,y,w,h,t]of [[-.32,1.78,.36,.42,0],[-.42,1.52,.17,.22,0],[-.5,1.28,.17,.22,0],[-.52,1.03,.18,.22,0],[-.58,.76,.24,.25,0],[-.82,.7,.22,.3,0],[-1.05,.72,.2,.28,0],[-1.22,.86,.14,.18,0],[-1.28,1.06,.11,.16,0],[-1.25,1.24,.12,.1,0],[-.2,1.42,.08,.18,0],[-.09,1.38,.08,.17,0],[-.84,.48,.2,.2,0],[-.55,.5,.2,.22,0]])b.box(x,x+w,upper+y,upper+y+h,.002,.034,red,K.show,1.5+t)
 for(const x of [-.27,-.13]){b.box(x,x+.1,upper+2.0,upper+2.12,.034,.04,0xf3f4ff,K.show,.2);b.box(x+.05,x+.09,upper+2.02,upper+2.08,.04,.044,0x15308f,K.show,.3)}
 b.box(-.24,-.04,upper+1.86,upper+1.875,.034,.04,0x3c1010,K.show,.8)
 scatter(b,[[-1.35,upper+.5,.09,.5],[-1.2,upper+.36,.11,.3],[-.98,upper+.42,.12,.7],[-.72,upper+.34,.1,.4],[-.5,upper+.36,.12,.8],[-.3,upper+.5,.08,.2],[-1.45,upper+.7,.07,.6],[-.85,upper+.24,.08,.5]])
 b.box(1.62,1.8,upper+1.42,upper+1.68,.01,.14,0x111217,K.show,1)
 b.main()
}

function finale(b){
 b.main().floor(upper)
 const top=8.55,rim=upper+.84,U=-127.3,D=151.3
 b.flat(-133.94,-124.33,144.4,154.36,upper,0x2a2f42,K.dark,.8)
 b.opened([-133.94,144.55],[-124.33,144.55],upper,top,[[5.15,7.08,upper,upper+2.3]],blue,K.show)
 b.opened([-133.94,144.55],[-133.94,154.36],upper,top,[[3.8,5.71,upper,upper+2.3]],blue,K.show)
 // 画面のある二つの壁は床上2.85mまで青く、その上は設備のある黒い天井裏へ続く。
 for(const [p,q]of [[[-124.33,144.55],[-124.33,154.36]],[[-124.33,154.36],[-133.94,154.36]]]){b.panel(p,q,upper,upper+2.85,blue,K.show);b.panel(p,q,upper+2.85,top,black,K.black)}
 b.flat(-134,-124.3,144.5,154.4,top,black,K.black)
 for(const u of [-128.8,-126.88])b.box(u-.022,u+.022,upper+.01,upper+2.26,143.5,144.42,doorBlue,K.show)
 b.box(-128.84,-126.84,upper+2.3,upper+2.335,144.56,144.58,led,K.glow,1.2)
 // 画面へ向く低い仕切り。角は斜めに落とし、来場者側の足元を青い線がなぞる。
 const cut=1.1,edge=[[-133.94,D],[U-cut,D],[U,D-cut],[U,146.6],[-124.33,146.6]]
 for(let i=0;i<4;i++){
  const [p,q]=[edge[i],edge[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*.12,(q[0]-p[0])/l*.12],s=n[0]*(U+1-p[0])+n[1]*(D+1-p[1])<0?-1:1,m=(o,t)=>[o[0]+n[0]*t*s,o[1]+n[1]*t*s]
  b.panel(p,q,upper,rim,0x090a10,K.show,1);b.sheet([p,q,m(q,1),m(p,1)],rim,0x11131c,K.show,1)
  b.panel(m(p,-.12),m(q,-.12),upper+.2,upper+.222,led,K.glow,1.2)
 }
 b.box(-133.93,-133.915,upper+.12,upper+.145,144.6,148.3,led,K.glow,1.2);b.box(-133.9,-128.9,upper+.12,upper+.145,144.57,144.585,led,K.glow,1.2)
 // 画面に近いほど夕日の色、離れるほど青い光。
 const centre=[-125.5,153.2],near=(u,d)=>Math.min(1,Math.hypot(u-centre[0],d-centre[1])/6),blend=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
 const grade=(list,u,d)=>{const t=near(u,d);return t<.45?blend(list[0],list[1],t/.45):blend(list[1],list[2],(t-.45)/.55)}
 const wave=[[1,.74,.44],[.62,.66,.84],[.07,.45,.86]],stoneLight=[[1,.56,.34],[.95,.62,.88],[.44,.52,1]]
 // 波の投影。0.65×0.5mごとに折り返して貼り、継ぎ目を出さない。
 const turnBack=t=>1-Math.abs((t-2*Math.floor(t/2))-1)
 const water=(u0,u1,d0,d1,y,skip)=>{
  for(let i=Math.floor(u0/.65);i*.65<u1;i++)for(let j=Math.floor(d0/.5);j*.5<d1;j++){
   const l=Math.max(u0,i*.65),r=Math.min(u1,i*.65+.65),n=Math.max(d0,j*.5),f=Math.min(d1,j*.5+.5)
   if(r-l<.002||f-n<.002||skip&&skip(r,f))continue
   const q=[[l,n],[r,n],[r,f],[l,f]]
   b.face(q.map(([u,d])=>[u,y,d]),q.map(([u,d])=>grade(wave,u,d)),0,0,q.map(([u,d])=>{const [x,v]=at('sea',turnBack(u/2.6),turnBack(d/1.5));return [50+x,v]}))
  }
 }
 const sea=rim-.03
 water(U,-124.33,146.72,D-cut,sea);water(-133.94,-124.33,D,154.36,sea);water(U,-124.33,D-cut,D,sea)
 b.face([[U-cut,sea,D],[U,sea,D-cut],[U,sea,D]],[[U-cut,D],[U,D-cut],[U,D]].map(([u,d])=>grade(wave,u,d)),0,0,[[0,0],[.42,0],[.42,.7]].map(([s,t])=>{const [x,v]=at('sea',s,t);return [50+x,v]}))
 // 45度振った立方体の段積み。前列から奥へ一段ずつ高く、半個ずつずれて並ぶ。
 const half=.35,tops=[.2,.46,.80,1.26]
 const cube=(u,d,r,east)=>{
  const y=rim+tops[r],low=r?rim+tops[r-1]-.02:rim-.05,c=grade(stoneLight,u,d),tint=t=>c.map(v=>v*t)
  const L=[u-half,d],F=[u,d-half],R=[u+half,d],B=[u,d+half]
  const seen=east?[[B,L,.90],[L,F,.55]]:[[L,F,.57],[F,R,.92]]
  for(const [p,q,t]of seen)b.face([[p[0],low,p[1]],[q[0],low,q[1]],[q[0],y,q[1]],[p[0],y,p[1]]],tint(t),K.glow,1)
  b.face([L,F,R,B].map(([x,z])=>[x,y,z]),c.map(v=>v*.78+.27),K.glow,1)
 }
 const clear=(u,d)=>u+d<27.45-half*1.2&&!(u> -126.95&&d>151.75)
 for(let r=0;r<4;r++){
  const back=.05+(3-r)*half,shift=(r&1)*half
  for(let i=0;i<8;i++){const u=-124.33-back,d=147.75+shift+i*2*half;if(clear(u,d))cube(u,d,r,true)}
  for(let i=0;i<11;i++){const u=-133.56+shift+i*2*half,d=154.36-back;if(clear(u,d))cube(u,d,r,false)}
 }
 // 角を切る画面と、その前へ三角に突き出す低い台。
 const P=[-126.86,154.31],Q=[-124.38,151.83]
 b.face([[P[0],rim-.02,P[1]],[Q[0],rim-.02,Q[1]],[Q[0],rim+1.96,Q[1]],[P[0],rim+1.96,P[1]]],0x05060c,K.show,2)
 const ang=Math.atan2(P[1]-Q[1],P[0]-Q[0]);b.wall((P[0]+Q[0])/2,(P[1]+Q[1])/2,ang).floor(upper)
 b.sign('finale',-1.73,1.73,rim-.05,rim+1.94,.03,10);b.main()
 const prow=[[-126.6,152.1],[-124.66,152.1],[-126.6,154.04]],lip=rim+.22
 b.panel(prow[0],prow[1],rim-.03,lip,[.80,.50,.42],K.glow,1);b.panel(prow[0],prow[2],rim-.03,lip,[.62,.44,.52],K.glow,1);b.sheet(prow,lip,[1.02,.60,.34],K.glow,1)
 b.face([[-126.44,152.26],[-125.06,152.26],[-126.44,153.64]].map(([u,d])=>[u,lip+.004,d]),[.36,.62,.80],0,0,[[0,.1],[.6,.1],[0,.9]].map(([s,t])=>{const [x,v]=at('sea',s,t);return [50+x,v]}))
 // 東の壁の端、立方体が途切れた先に残る平らな映写面。
 b.panel([-124.36,146.74],[-124.36,147.36],rim-.02,rim+1.62,0x05060c,K.show,2)
 {const c=[[0,.05],[.13,.05],[.13,.94],[0,.94]].map(([s,t])=>{const [x,v]=at('finale',s,t);return [10+x,v]});b.face([[-124.38,rim+.02,147.32],[-124.38,rim+.02,146.78],[-124.38,rim+1.56,146.78],[-124.38,rim+1.56,147.32]],[.9,.88,.95],0,0,c)}
 // 白い角椅子。壁際の通路と二つの戸の前は空ける。
 for(const [u,d]of stools)b.box(u-.21,u+.21,upper,upper+.44,d-.21,d+.21,0x9ba3c4,K.show,.75)
 // 黒い天井の設備。白灰色の映写機、斜めの吊り軌条、折れ曲がる風道。
 b.rod([-133.6,7.55,145.2],[-124.8,7.55,153.6],.09,0x545b66,K.black);b.rod([-133.6,7.62,152.6],[-126,7.62,145],.06,0x3c424c,K.black)
 for(let i=0;i<9;i++){b.box(-133.9,-124.4,7.86,7.9,145.1+i*1.08,145.14+i*1.08,0x262a34,K.black);b.box(-133.5+i*1.12,-133.46+i*1.12,7.9,7.94,144.6,154.3,0x262a34,K.black)}
 for(const [u,d]of [[-128.7,149.5],[-128.0,148.8],[-129.4,150.3],[-127.3,150.2]]){b.rod([u,7.02,d],[u,8.5,d],.045,0x3c404a,K.black);b.box(u-.27,u+.27,6.78,7.02,d-.23,d+.23,0xb8bcc4,K.black);b.round(u+.17,d+.17,6.84,6.96,.07,.07,0x14161c,K.black,10)}
 for(const [p,q]of [[[-133.4,7.3,150.4],[-131.6,7.3,151.6]],[[-131.6,7.3,151.6],[-130.4,7.35,151.2]],[[-130.4,7.35,151.2],[-128.6,7.4,152.8]]])b.rod(p,q,.3,0x343842,K.black)
}
export function showRooms(b){porch(b);introduction(b);corridor(b);lanes(b);lobby(b);pixRoom(b);finale(b)}
