// 台帳020。正面左を原点、東から見て右が u、奥が v。単位 m。
// 外周開口は b14、内側の曲線は点群の反射帯、展示列・店舗の奥行きは会期映像からの近似。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {vert,varying,air} from './light.js'
const C=.977657256,S=.210205354,X=202.49118,Z=-55.851433,F=.141
const local=(x,z)=>[-S*(x-X)-C*(z-Z),-C*(x-X)+S*(z-Z)]
const xyz=(u,y,v)=>[X-S*u-C*v,y,Z-C*u+S*v]
const aisle=(a,b)=>[8.8+.84*a+.54*b,11.4+.54*a-.84*b]
// 10cm格子で得た反射帯の二次近似。端の外挿・曲線の用途は推定。
const screenAxis=b=>6.75-.02024*(b+1.04)**2
const arc=(b,t=0)=>aisle(screenAxis(b)+t,b)
// 3-12、3-13、1_13。売店側の木壁は、陳列窓の奥行き分だけ映像の裏から離れる。端のふくらみは推定。
const ramp=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const back=b=>.22+.3*ramp(-.2,1.9,b)
const along=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
const inside=(u,v,x,z,w,d,p=.225)=>Math.abs(u-x)<w/2+p&&Math.abs(v-z)<d/2+p
const stop=(u,v,[x,z],[a,b],r)=>{
 const dx=a-x,dz=b-z,k=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)))
 return (u-x-dx*k)**2+(v-z-dz*k)**2<r*r
}
const walls=[
 [[.16,5.7],[.16,21.26]],[[.16,21.26],[10.52,21.26]],[[10.52,21.26],arc(-6)],
 [[.16,5.7],[2.08,5.7]],[[2.08,5.7],[2.08,2.32]],[[2.08,2.32],[8.76,2.32]],[[8.76,2.32],[8.76,.16]],
 [[12.37,.16],[12.37,5.7]],[[12.37,5.7],[5.61,5.7]],[[12.37,5.7],[21.03,5.7]],
 // 3-12 の後壁は u15.2 で終わり、左の奥へ HILOT の暗い開口が続く。
 [[21.03,19.28],[15.21,19.28]],[[15.21,19.28],[15.21,21.26]],[[15.21,21.26],[10.52,21.26]],
 [arc(6),[17.1,9.16]]
]
// 248秒。DANCING WITH NATURE の板2枚。映像の左端との見え方から位置を求めた。
const boards=[[[8.52,20.96],[9.5,20.93]],[[9.66,20.88],[10.55,20.56]]]
// 173、218、233秒、Tellart 1-02。入口に続く列と、両側の列の間に照明が落ちる通路を作る。
// 点群で確定できない個々の向きは写真の重なりと地上の見通しからの近似。
const rows=[
 [[.82,6.68],[.82,12.32],3],
 [[1.02,20.63],[7.83,20.63],3],
 [[7.14,6.31],[11.96,6.31],2],
 [[1.68,12.87],[9.58,15.46],4],
 [[5.32,6.89],[12.56,11.02],6]
]
const clothOrder=[0,1,8,4,14,5,3,2,9,13,16,17,6,7,10,15,11,12]
const furniture=[
 // 撮影端末、壁面の見せ棚、中央の島と籠、後壁の台、スタンプ台、HILOT の敷物と受付
 [20.66,9.235,.66,4.25],[20.72,14.29,.62,5.32],[18.42,13.54,1.3,4.85],
 [18.42,10.86,.62,.62],[16.94,18.87,3.12,.82],[19.25,18.79,1.42,.84],
 [14.35,17.86,1.9,2.52],[12.48,19.02,1.99,1.22],[13.54,16.86,3.53,1.91],
 [6.37,17.5,2.64,.7],[6.37,18.45,2.64,.7]
]
// 3-10、278秒。端末の前と、題名の板に沿う列の帯。308秒の黒い帯は島と棚の間。
const rope=[[[18.74,7],[18.74,8.75]],[[18.74,8.75],[18.74,10.42]],[[16.32,7],[18.74,7]],[[19.24,11.02],[20.4,11.6],1]]
export function philippinesLevel(x,z){
 if(x<170||x>211||z< -82||z> -49)return
 const [u,v]=local(x,z)
 // 前庭の通行指定は鉢間の幅だけ。館の外の植栽・路面と共通の判定は保持。
 if(v<-.04){
  if(v> -7.21&&u>6.97&&u<14.16){
   if(v> -5.22&&v< -1.1&&(Math.abs(u-8.09)<.255||Math.abs(u-12.92)<.255))return false
   if(u<7.35||u>13.78||v> -2.04&&u>12.48||v> -1.02&&u<9.2)return false
   return .013+.069*Math.max(0,1+v/1.5)
  }
  return
 }
 if(u>21.08){
  if(u>23.08||v<16.84||v>24.06)return
  // 織物の枠、壁から出た献立の額、窓口の棚、置き灯。棚の前縁から肩幅の半分まで寄れる。
  if(v<17.22||v>23.69||u<21.28&&v<18.3||(u<21.48&&v>18.88)||(u<21.6&&v>19.35&&v<21.41)||(u<21.55&&v>21.56)||(u-21.48)**2+(v-20.95)**2<.17)return false
  return Math.max(0,F*(23.05-u)/1.92)
 }
 if(u<0||v>26.5)return
 if(v<.5)return u>9.24&&u<11.89?.082+.059*Math.max(0,v*2):false
 if(u<.41||v>21.01||v<2.58&&u<9.22||v<5.97&&u>11.9||
    v<5.97&&v>5.42&&(u<2.35||u>5.33)||u<2.35&&v<5.97||
    u>20.8&&(v<18.3||v>18.88)||v>19.01&&u>10.24)return false
 for(const [p,q] of walls)if(stop(u,v,p,q,.275))return false
 for(const [p,q] of rows)if(stop(u,v,p,q,.53))return false
 for(const [p,q] of rope)if(stop(u,v,p,q,.24))return false
 for(const [p,q] of boards)if(stop(u,v,p,q,.3))return false
 for(const rect of furniture)if(inside(u,v,...rect))return false
 // 見本台と受付の丸卓。
 if((u-17.35)**2+(v-7.22)**2<.27||(u-15.05)**2+(v-16.85)**2<.36)return false
 const a=((u-8.8)*.84+(v-11.4)*.54)/.9972,b=((u-8.8)*.54-(v-11.4)*.84)/.9972
 const t=a-screenAxis(b)
 if(Math.abs(b)<6.34&&t>-.445&&t<back(b)+.225)return false
 // 曲面壁に沿う円筒の腰掛け。
 if(b>-1.74&&b<.38&&t>0&&t<.98)return false
 if(u<10.75&&v>19.2&&u>10.15)return false
 return F
}

// 一枚の描画面に掲示と投影の図柄を組む。実写の貼込みなし。読めない細字は行の分布のみ。
function artwork(small){
 const el=document.createElement('canvas'),w=small?1024:1536
 el.width=el.height=w
 const c=pen(el.getContext('2d'),letters)
 c.scale(w/1536,w/1536)
 let seed=159
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function txt(x,y,text,size,k='#402b2a',align='center'){
  c.font='bold '+size+'px sans-serif';c.textAlign=align;c.fillStyle=k;c.fillText(text,x,y)
 }
 function oval(x,y,a,b,k,ang=0){
  c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,ang,0,6.284);c.fill()
 }
 function poly(k,...xy){
  c.fillStyle=k;c.beginPath()
  for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  c.fill()
 }
 function grad(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t));return g
 }
 function lines(x,y,w,n,g,k){
  for(let j=0;j<n;j++){
   const end=w*(j%5===4?.42+rand()*.32:1)
   for(let i=0;i<end;i+=g*.75)rand()/* 読めない行。文字に見せかけないため描かない（未確認） */
  }
 }
 function plaque(x,y,w,h,draw){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw();c.restore()
 }
 // 協会46秒・別撮影90〜112秒。左の石灰岩、浅瀬、中州と右の深い水路が重なる場面。
 plaque(0,0,1536,384,()=>{
  rect(0,0,1536,192,grad(0,192,'#0b67bd','#3d9edf','#75c0f4','#c1dded','#b7cfe7'))
  const sky=c.createLinearGradient(0,0,1536,0)
  for(const [a,k]of [[0,'#eaffff51'],[.32,'#fffde4a2'],[.55,'#b5e6ff35'],[.71,'#00c2ffa2'],[1,'#0053bfce']])sky.addColorStop(a,k)
  rect(0,0,1536,192,sky)
  for(let j=0;j<29;j++){
   const x=rand()*1220-79,y=24+rand()*147,w=rand()*186+37
   for(let i=0;i<42;i++){
    const a=rand()*w
    oval(x+a,y+(rand()-.5)*39+a*.129,13+34*rand(),3+rand()*17,'#fff8ee15',.11)
   }
  }
  rect(0,178,1536,206,grad(178,206,'#85b4d1','#2c8ca8','#3068af','#184487','#223253'))
  const shoal=c.createLinearGradient(0,0,1536,0)
  for(const [a,k]of [[0,'#22b7b2'],[.31,'#13ae9ef7'],[.46,'#95e7da8a'],[.62,'#73e1ed1e'],[.703,'#0f337520'],[.841,'#29658cb5'],[1,'#5e8579']])shoal.addColorStop(a,k)
  rect(0,188,1536,196,shoal)
  for(let i=0;i<2100;i++){
   const x=rand()*1536,y=189+rand()*195
   const r=(y-172)/204
   rect(x,y,rand()*37*r,.5+r*.94,rand()>.7?'#b6f7f936':'#16215a26')
  }
  for(const [x,w,h,y]of [[195,192,83,186],[431,77,116,199],[118,211,109,210],[357,105,123,203],[1432,218,86,229],[1504,122,105,238]]){
   const forest=grad(y-h,h,'#536942','#6b843e','#3e5236','#1e3032')
   for(let i=-w;i<w;i+=2){
    const a=Math.max(0,1-(i/w)**2)
    const k=Math.pow(a,.33)*h*(.83+.086*Math.sin(i*.049)+.101*Math.sin(i*.071)+.039*Math.cos(i*.17)+.062*rand())
    const rock=Math.cos(i*.057)+Math.sin(i*.026)+rand()*.63
    const g=x+i
    rect(g,y-k,3,k+1,forest)
    if(rock>.04&&x<650){
     const cliff=k*Math.min(.92,.33+.325*rock)
     rect(g,y-cliff,3,cliff,rock>1.33?'#767367':'#3c4244')
     for(let j=0;j<4;j++)rect(g,y-cliff*rand(),1,rand()*23,'#e1d0bd4f')
    }
    for(let j=0;j<6;j++)oval(g,y-k*(1-rand()**2),2+rand()*5,1+rand()*4,rand()<.44?'#bdc45d67':'#17353694')
    rect(g,y+rand(),3,2+rand(),'#0a1f32ae')
    rect(g,y+2,3,k*.28*rand(),'#102d3c5a')
    rect(g,y+rand()*18,rand()*19,.79,'#b7d1a75d')
   }
  }
  for(const [x,w,y,d] of [[832,162,193,13],[771,104,215,21],[890,76,230,18],[759,88,257,21],[714,63,279,23],[1429,218,252,31],[1485,195,289,44]]){
   for(let i=-w;i<w;i+=2){
    const r=Math.sqrt(1-(i/w)**2)*d
    const t=y+r+2*Math.sin(i*.19)+3*Math.sin(i*.11),h=r*1.54+5*rand()
    rect(x+i,t,3,4+rand()*7,'#91cec9ad')
    rect(x+i,t-h,3,h,grad(t-h,h,'#635438','#85784a','#745342','#463840'))
    for(let j=0;j<3;j++)oval(x+i,t-h+rand()*h*.5,rand()*6,1+4*rand(),rand()<.49?'#42592eab':'#c6ab6599')
    rect(x+i,t+rand()*7,rand()*12,.92,'#fff8f98c')
   }
  }
  rect(0,251,1536,133,grad(251,133,'#00223700','#15324635','#122935a0'))
 })
 // 大型の手織り作品。会期に見える波、火山、家並み、花、渦、衣服などを図案化。
 const palettes=[
 ['#322047','#ffdfc6','#b73830'],['#441c3b','#ee786f','#ebc34d'],['#24123d','#31709e','#9fedcd'],
 ['#483e56','#9c73a2','#fbd67c'],['#141f43','#dac4d0','#f8c34e'],['#231443','#e34d57','#ffc042'],
 ['#4a3382','#ffdfca','#a64043'],['#004857','#5db25b','#fff3cc'],['#4c1738','#ecb39e','#b83234'],
 ['#231945','#56a1ba','#9ad1be'],['#311732','#ff8338','#f8e7c1'],['#3e2057','#d981be','#ea9c69'],
 ['#092d63','#739dda','#f89a7b'],['#431e25','#ef9677','#98ac49'],['#230f33','#e3abc3','#fdd08a'],
 ['#16414f','#785586','#def1e7'],['#481b53','#f0cedd','#dc3041'],['#321f3f','#996459','#ee3c23']
 ]
 for(let q=0;q<18;q++)plaque(q%9*168,384+Math.floor(q/9)*336,168,336,()=>{
  const [a,b,d]=palettes[q]
  rect(0,0,168,336,grad(0,336,a,b,a))
  for(let i=0;i<400;i++)oval(rand()*168,rand()*336,rand()*5,2,rand()<.5?'#fff6dd30':'#10225b27',rand()*3.14)
  if(q===12){
   // Tellart 1-03。刺し糸で泡立つ波、紺と紫の海。
   rect(0,0,168,336,grad(0,336,'#3f3572','#509bc0','#062d58','#150e3f'))
   for(let n=0;n<3;n++){
    const x0=88+35*Math.sin(n*5),y0=89+n*95
    for(let j=0;j<750;j++){
     const t=rand()*4.8,l=7+11*t+rand()*15
     const x=x0+Math.cos(t-2)*l,y=y0+Math.sin(t-2)*l*.85+rand()*13
     oval(x,y,1+rand()*4,.54+rand(),['#d8bfc4','#e3e3ff','#7bb3db','#18406f'][j%4],t-.48)
    }
   }
  }else if(q===11){
   // Tellart 1-04。赤い刺繡の長い輪郭は不均一な糸の束で浮かせる。
   rect(0,0,168,336,grad(0,336,'#745b8a','#261743','#101e43'))
   for(let i=0;i<1700;i++){
    const t=rand(),y=75+t*237,x=88+(rand()-.5)*(18+66*t)+Math.cos(y*.082)*12
    oval(x,y,1+rand()*7,.66+rand()*1.8,['#54212d','#d4432a','#8e2435','#331023','#ea994b'][i%5],rand()*3)
   }
  }else if(q===3){
   // 西ビサヤの島々の刺繡と、対面の紫の島影。
   for(let j=0;j<3;j++){
    const x=18+j*47,y=114+Math.sin(j*8)*31
    for(let i=0;i<330;i++){
     const t=rand(),u=x+t*29+(rand()-.5)*47*(1.-t)
     oval(u,y+t*127,1+rand()*2,1+rand()*2,rand()<.65?d:b)
    }
   }
   for(let j=0;j<3;j++)rect(0,48+4*j,168,1.4,d)
  }else if(q===2||q===4){
   // 海の青い魚群と、網目越しに見える橙色の丘。
   poly(d,-10,96,82,25,172,93)
   rect(0,94,168,242,grad(90,246,'#2e75a3','#002962','#182a44'))
   for(let i=0;i<693;i++){
    const y=99+rand()*242,x=89+44*Math.sin(y*.043)+(rand()-.5)*(.2*y)
    oval(x,y,2.8,.96,i%4===0?d:'#86c4d0',Math.cos(y/.045))
   }
  }else if(q===9){
   for(let j=0;j<8;j++){
    const x=20+j*18,y=94+rand()*88
    rect(x,y,5,260,'#803828')
    for(let k=0;k<19;k++)oval(x+(rand()-.5)*41,y+rand()*82,8,6,rand()<.6?'#e18855':d)
   }
  }else if(q===1){
   // 1_11、3_03、4_18で同じ三点が並ぶ。段状の地形と右下の斜面、丘の上の赤い色。
   rect(0,0,168,336,grad(0,336,'#703945','#8c535f','#93855c','#dcb9b4','#cebc93','#677337','#3d492d'))
   for(let j=0;j<32;j++)for(let x=0;x<168;x+=2){
    const y=j*7.8+3.1*Math.sin(x*.062+.16*j)+2*Math.sin(x*.16)
    const edge=153-2.3*j-67*Math.cos(j*.169)+5*Math.sin(j*2)
    if(x<edge&&j<18){
     rect(x,y,2.1,8.32,['#493848','#33422c','#504338','#59513a'][j%4])
     rect(x,y,2.2,1.4,j<7?'#92715d':'#8cab56')
    }else if(j>13)rect(x,y,2,2.27,'#eae6a89c')
   }
   for(let j=0;j<50;j++)for(let i=0;i<20;i++){
    const x=20+j*3+rand()*17,y=326-j*3.2+rand()*112
    rect(x,y,2.1,4+rand()*6,['#5f6c45','#7c5735','#c58b34','#5e7e8e','#af5255','#625f41'][i%6])
   }
  }else if(q===0||q===8){
   // 左の二重の教会と、右の大アーチ。糸で太く縁取った庇、小窓と石積みを重ねる。
   rect(0,0,168,336,grad(0,336,'#563455','#b87782','#d78889','#ce979a','#664455'))
   const church=(x,y,scale,k,detail,shadow)=>{
    c.save();c.translate(x,y);c.scale(scale,scale)
    rect(-73,0,146,139,k)
    poly(k,-75,0,-53,-9,-34,-57,0,-83,34,-57,51,-8,75,0)
    for(let j=0;j<6;j++){
     const t=-70+26*j
     rect(t-2,-3,13,144,shadow);rect(t,-2,6,137,detail)
     rect(t-5,-8,16,9,detail);rect(t-4,1,15,3,shadow)
    }
    for(let j=0;j<3;j++){
     const h=-66+j*17
     poly(shadow,-26-j*5,h,0,h-13,26+j*5,h,0,h-7)
     rect(-28-j*5,h,56+j*10,4,detail)
    }
    for(const t of [-47,-21,0,21,47]){
     oval(t,25,5,10,shadow);rect(t-5,25,10,16,shadow)
     rect(t-7,42,15,2,detail)
    }
    for(const h of [0,49,108]){
     rect(-75,h,150,6,shadow);rect(-75,h-3,150,3,detail)
    }
    for(const [r,tint]of [[25,shadow],[21,detail],[18,k],[14,shadow]]){
     oval(0,98,r,r*1.31,tint);rect(-r,98,r*2,44,tint)
    }
    for(let j=0;j<19;j++)for(let i=0;i<8;i++)rect(i*21-83+10*(j%2),4+7*j,19,1.2,'#ffffff28')
    c.restore()
   }
   if(q===0){
    church(48,91,.81,'#974e68','#b96378','#66334f')
    poly('#b12340',0,148,96,145,61,179,0,178)
    church(129,183,.97,'#915e7b','#cb9cb1','#442c47')
    poly('#9d6471',0,194,122,336,0,336)
   }else{
    for(let j=0;j<8;j++)oval(91,68,134-j*15,102-j*12,['#c44437','#ce7655','#3f234e','#a43741'][j%4],.17)
    church(86,153,.87,'#9d5956','#c28173','#652a33')
   }
   for(let j=0;j<880;j++)rect(rand()*169,rand()*333,rand()*12,rand()*3,j%2?'#eddadc37':'#43061636')
  }else if([5,10,14].includes(q)){
   for(const [x,y,r] of [[65,74,51],[134,151,49],[55,245,69]])for(let j=1;j<11;j++)
    for(let i=0;i<j*6;i++){
     const t=i*6.283/(6*j)+.16*j
     oval(x+Math.sin(t)*j*r*.1,y+Math.cos(t)*j*r*.1,1.85,2.9,[d,a,b,'#85cbec','#feb559'][j%5],-t)
    }
  }else if(q===7||q===13){
   for(let j=0;j<23;j++){
    const x=rand()*168,y=rand()*336
    oval(x,y,38,13,'#184a38',-1+2*rand())
    for(let i=0;i<6;i++)oval(x+13*Math.cos(i*1.05),y+13*Math.sin(i*1.05),14,6,d,i*1.05)
    oval(x,y,5,5,'#ffe886')
   }
  }
  // 色の境を一本ずつずらし、光が当たる糸の切り返しと刺繡の散らばりを残す。
  if(q===17){
   // 来場写真4_21。DAVAO REGION の台紙、布の袖と襟、赤い帯と粒飾り。
   rect(0,0,168,336,'#c58f79')
   for(let j=0;j<83;j++){
    const x=rand()*170,y=rand()*340
    for(let i=0;i<7;i++)oval(x+8*Math.cos(i),y+9*Math.sin(i),10,3,'#7538294a',i)
   }
   for(let j=0;j<6;j++){
    c.save();c.translate(81+Math.cos(j*.95)*13,23+54*j);c.rotate(Math.cos(j*3.03)*.113)
    const cloth=['#bc1729','#231c23','#20305b','#191521','#cb2332','#742329'][j]
    const sleeve=j===3||j===1?'#ce2030':cloth
    for(const t of [-1,1]){
     poly(sleeve,16*t,-18,64*t,-9,60*t,10,15*t,3)
     for(let i=0;i<4;i++)rect(t*(38+i*6),-11,1.9,18,i%2?'#e89339':'#41182c')
    }
    rect(-25,-19,50,50,cloth)
    poly('#dd9e4f',-19,-19,0,-5,19,-19,17,-15,0,-1,-17,-15)
    for(let i=0;i<6;i++){
     const x=-21.5+i*8.5,y=17
     poly('#e3b867',x-4,y,x,y-4,x+4,y,x,y+4)
     poly('#652130',x-2,y,x,y-2,x+2,y,x,y+2)
    }
    for(const y of [7,11,24,27])rect(-25,y,50,1.2,'#d3974f')
    for(let i=0;i<165;i++)oval((rand()-.5)*47,-15+rand()*43,.49,.8,rand()<.53?'#fff2af9c':'#d842304a')
    c.restore()
   }
  }else if(q===16){
   // 2_08。織物上部の色分けされた帆と水面。
   rect(0,0,168,336,grad(0,336,'#291841','#d39f91','#859baf','#284666'))
   for(let i=0;i<7;i++){
    const x=i*32-20
    poly(['#fdc12d','#3531ae','#c32231','#ea274f','#121b72','#bb174a','#e8573e'][i],
     x,0,x+31,0,x+8,84+i*13,x-24,71+i*13)
    poly('#c5bfda',x,0,x+31,0,x+28,22+i)
   }
   for(let j=0;j<2700;j++){
    const x=rand()*168,y=175+rand()*157
    rect(x,y,3+rand()*9,.87,rand()<.56?'#aac6d84a':'#15255852')
   }
   poly('#b77650',78,231,154,336,0,336);poly('#65392e',78,245,138,336,17,336)
  }else if(q===15){
   // 4_18と2_09。段々畑と島の輪郭。
   rect(0,0,168,336,grad(0,336,'#832a53','#954c64','#d9a6a3','#7a9aaa','#426840'))
   poly('#482a4b',0,114,62,46,108,84,168,144,0,150)
   for(let j=0;j<37;j++)for(let x=0;x<168;x+=2){
    const y=150+j*5.2+13*Math.sin(x*.046+j*.07)+18*Math.sin(x*.012+j*.32)
    rect(x,y,2,5,['#2a5534','#7f8b43','#937755','#b2bd7b'][j%4])
    rect(x,y,2,1,'#f8d384')
   }
  }else if(q===6){
   // BeWunder 5-06。対岸の建物と水面に映る赤い屋根。
   rect(0,0,168,336,grad(0,336,'#84688c','#92a1be','#ecb0bc','#735170','#35334a','#202431'))
   for(let h=0;h<3;h++){
    const x=14+h*49,y=99-h*12
    rect(x,y,46,61,'#d28e9c')
    poly('#942235',x-6,y+2,x+21,y-34,x+52,y+2)
    for(let j=0;j<5;j++)for(let m=0;m<2;m++)rect(x+4+j*8,y+6+m*18,5,10,'#523248')
   }
   for(let i=0;i<2300;i++){
    const y=166+rand()*175,x=rand()*172
    rect(x,y,3+rand()*22,.84,y<210?'#efafb89f':i%2?'#b497b138':'#2313283d')
   }
  }
  for(let j=0;j<1050;j++){
   const x=rand()*170,y=rand()*336
   rect(x,y,.52+rand()*5,.82,rand()<.53?'#10041130':'#ffeee82e')
  }
  for(let i=0;i<335;i+=3)rect(0,i,168,1,'#0a001243')
  for(let i=0;i<168;i+=4)rect(i,0,1,336,'#ffd5ac2a')
 })
 const ink='#562831',milk='#fff7ec'
 plaque(0,1056,402,280,()=>{
  const walnut=grad(0,280,'#221719','#39201e','#241917','#181415')
  rect(0,0,402,280,walnut)
  for(let j=1;j<6;j++)rect(67*j,0,.83,280,'#07070890')
  rect(0,9,402,1,'#0e0908')
  // 来場写真0_13、3_02。WOVENの切文字に貼った複数の布を、字形に沿って重ねる。
  txt(201,43,'PHILIPPINES',26,milk)
  c.save()
  c.beginPath()
  const stroke=(x,y,w,h,r)=>{
   c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
  }
  const title=()=>{
   c.beginPath()
   for(const [x,y] of [[68,54],[80,89],[86,61],[94,62],[101,89],[112,54],[125,54],[112,100],[105,105],[95,104],[90,86],[85,102],[75,105],[68,100],[56,58]])c.lineTo(x,y)
   c.closePath()
   stroke(127,54,51,51,10);stroke(141,66,23,27,3)
   c.moveTo(181,54)
   for(const [x,y]of [[195,54],[207,89],[217,54],[231,54],[216,101],[207,105],[198,101]])c.lineTo(x,y)
   c.closePath()
   stroke(234,54,14,51,5)
   for(const y of [54,74,94])stroke(247.95,y,y===74?24:31,11,3)
   stroke(284,54,14,51,5);stroke(324,54,14,51,5)
   c.moveTo(297.98,54);c.lineTo(324,84);c.lineTo(324,105);c.lineTo(297.98,76);c.closePath()
  }
  c.save();c.translate(1.8,3.2);title();c.fillStyle='#030205';c.fill('evenodd');c.restore()
  title();c.clip('evenodd')
  const thread=['#871d20','#f0a841','#156557','#ca363c','#5c8b78','#0c243e','#d2a186','#ebcb90','#ac4434']
  for(let j=0;j<3;j++)for(let i=0;i<18;i++){
   const x=54+i*16,y=53+j*18
   rect(x,y,16.5,18,thread[(i*4+j*2)%9])
   if(i%3===0)for(let a=0;a<5;a++)for(let b=0;b<5;b++){
    if((a+b)%2===0)rect(x+a*3.3,y+b*3.5,3.2,3.5,thread[(i+j+2)%9])
   }
   else for(let m=0;m<8;m++){
    if((i+j)%2===1)rect(x+m*2,y,1.1,18,thread[(m+j*3)%9])
    else rect(x,y+m*2.25,16.4,1.18,thread[(m+i*3)%9])
   }
  }
  c.restore()
  txt(201,137,'ウーブン',25,milk);txt(201,155,'Nature, Culture, & Community — Woven Together for a Better Future',10.7,milk)
  txt(201,171,'自然、文化、そして人々　― より良い未来をともに織りなす',10.5,milk)
  for(const x of [32,214])lines(x,185,150,10,6,'#ecd7bcdc')
  txt(201,268,'LOVE THE PHILIPPINES',10,'#f39b54')
 })
 // 窓口の図版は hainPrint。後に続く図柄の乱数を変えない。
 seed=-115818265
 plaque(1174,1056,362,142,()=>{
  rect(0,0,362,142,milk);rect(0,71,362,71,'#49292a')
  txt(181,32,'←  STAMP / EXIT',31);txt(181,59,'スタンプ / 出口',19)
  txt(181,105,'AI PHOTO BOOTH  ↓',28,milk);txt(181,130,'AIフォトブース',17,milk)
 })
 for(let i=0;i<3;i++)plaque(1174+i*120,1198,120,200,()=>{
  rect(0,0,120,200,milk)
  if(i===0){
   txt(60,18,'WESTERN VISAYAS',9)
   for(let j=0;j<18;j++)oval(52+19*Math.cos(j*.43),76+1.7*j-18*Math.sin(j*.3),3+rand()*9,2+rand()*5,'#d78c41',j)
   lines(10,117,99,16,4,ink)
   c.drawImage(el,0,0,w*.6,w*.24,20,166,80,30)
  }else{
   if(i===1){
    for(let j=0;j<5;j++)txt(16+13*j,55,'HILOT'[j],18,['#315a91','#ba8523','#a45633','#892243','#c09420'][j])
    txt(48,68,'WELLNESS SPACE',9);txt(48,77,'ヒロット ウェルネスエリア',6)
    lines(10,88,98,8,4,ink);lines(10,129,98,10,4,ink)
   }else{
    // 248秒。説明と別の図解を黒い目地で区切る。
    rect(0,0,120,200,milk);rect(58,0,5,200,'#191215')
    txt(29,28,'DANCING',10);txt(29,38,'WITH NATURE',6.4)
    for(let j=0;j<3;j++)lines(7,46+43*j,45,10,3.4,ink)
    for(let j=0;j<5;j++){
     const x=j%2?80:104,y=21+j*37
     oval(x,y-7,3,3,'#765a49')
     rect(x-4,y-3,8,11,'#856351')
     for(const a of [-1,1]){
      oval(x+a*2.6,y+11,1.9,6,'#856351',-.16*a)
      oval(x+a*5,y,1.1,6,'#856351',a*(j%2?.7:-1))
     }
     for(let n=0;n<10;n++)oval((j%2?105:79)+7*Math.sin(n),y+9*Math.cos(n*3.4),1,2.9,['#b75340','#ad6a36','#70814a'][n%3],n)
    }
   }
  }
 })
 for(const [i,title] of [[2,''],[3,'LOVE THE PHILIPPINES']]){
  rect(i*290,1402,290,102,i===3?milk:ink)
  txt(i*290+145,i===3?1443:1464,title,i===3?21:32,i===3?ink:milk)
 }
 seed=-574239482
 // スタンプ台の3-15。左右で異なる台紙。判読できた題字と印の位置。
 for(let j=0;j<3;j++)plaque(580+j*66,1402,66,102,()=>{
  rect(0,0,66,102,milk)
  if(j===0){
   rect(4,16,58,14,'#49b198')
   txt(33,26,'P09',8,milk);txt(33,42,'フィリピン館',8)
   oval(33,66,18,18,'#294787');oval(33,66,16,16,milk)
   for(let i=0;i<4;i++)oval(33+i*3-5,66+(i%2)*4,4,5,i%2?'#af2e31':'#294787')
  }else if(j===1){
   rect(3,3,60,96,grad(0,102,'#d04624','#942121','#681621'))
   txt(33,30,'ASEAN TRAIL',7,milk);txt(33,39,'CHALLENGE',7,milk)
   lines(10,42,48,2,3,milk)
   txt(33,59,'PASSPORT',6,milk)
   oval(48,92,5,4,'#d8a65c')
  }else{
   rect(3,3,60,96,grad(0,102,'#3d7abb','#87acc0','#b97a2d','#563922'))
   poly('#9a5e2f',40,72,45,8,50,10,54,72)
   poly('#1c467f',4,23,35,11,27,21,4,31)
   poly('#ce2522',4,31,28,21,24,30,4,38)
   rect(9,28,44,57,'#fff6df')
   poly('#bf9451',21,67,26,60,29,36,33,36,35,60,40,67)
   txt(31,75,'Philippines',6,'#064181');lines(14,78,33,2,2,ink)
  }
 })
 // 3-11 の果物でできた肖像。入力や撮影は行わない。
 plaque(778,1402,92,102,()=>{
  rect(0,0,92,102,'#052221')
  for(let j=0;j<150;j++)oval(92*rand(),rand()*87,1+rand()*4,1+rand()*4,j%2?'#4064348c':'#1464588c',j)
  for(let j=0;j<182;j++){
   const y=17+rand()*67,x=46+(rand()-.5)*(y>47?y*.91:34)
   oval(x,y,2.7+rand(),2+rand()*5,['#e5b041','#c39914','#ab2121','#128547'][j%4],j)
  }
  for(let j=0;j<6;j++)oval(46,11,1.6,9,'#498460',j*.53)
  rect(34,26,24,25,milk);oval(46,37,8,10,'#eaba87')
  for(const x of [43,49])oval(x,35,1,1.3,ink)
  oval(46,40,2.1,.82,'#9f2621')
  rect(0,84,92,18,milk);txt(46,93,'LOVE',8,'#368268');txt(46,99,'THE PHILIPPINES',4)
 })
 plaque(402,1290,300,108,()=>{
  rect(0,0,300,108,grad(0,108,'#123628','#837823','#315934'))
  txt(150,47,'AI PORTRAIT',33,milk);txt(150,83,'AIポートレート',20,milk)
 })
 // 188、203秒、別録画44、52秒で読める見出し。未読箇所は文字を推測しない。
 const heads=['ILOCOS REGION','CAGAYAN VALLEY','CENTRAL VISAYAS','EASTERN VISAYAS','MIMAROPA','NEGROS ISLAND REGION','DAVAO REGION','BICOL REGION']
 for(let i=0;i<8;i++)plaque(i*145,1505,145,31,()=>{
  rect(0,0,145,31,milk);txt(72,21,heads[i],i===5?10.9:13.8)
 })
 for(let i=0;i<3;i++)plaque(1174+i*120,1399,120,135,()=>{
  const k=['#bf5026','#dc8b36','#5f6495'][i]
  rect(0,0,120,135,milk)
  for(let j=0;j<16;j++){
   const t=rand()*6
   oval(20+rand()*13,14+rand()*31,1.5,3,k,t)
   oval(67+18*Math.sin(j*.26+i),24+5*j,2+rand()*8,6,k,t)
  }
  for(let j=0;j<3;j++)lines(j%2?81:12,50+21*j,23,2,3,k)
 })
 // 3-12の前端の案内と、BeWunder 5-09で見える葉・果実の輪郭。
 plaque(0,1337,158,64,()=>{
  rect(0,0,158,64,'#f1ebda')
  txt(79,17,'GET YOUR SHOPPING',12);txt(79,32,'BASKET HERE',13)
  poly(ink,76,38,83,38,83,47,92,47,79,59,66,47,76,47)
 })
 for(let i=0;i<4;i++)plaque(160+60*i,1336,60,64,()=>{
  c.strokeStyle='#583c3a';c.lineWidth=1.8
  const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  const loop=(x,y,a,b,t)=>{c.beginPath();c.ellipse(x,y,a,b,t,0,tau);c.stroke()}
  if(i===0){
   line(30,60,30,5)
   for(let j=0;j<6;j++)for(const a of [-1,1])loop(30+9*a,14+j*7,11,2.4,a*.58)
  }else if(i===1){
   loop(30,38,14,19,0)
   for(let j=0;j<5;j++)line(30,24,30+(j-2)*6,7+Math.abs(j-2)*3)
   for(let j=0;j<4;j++)for(let a=0;a<3;a++)loop(22+8*a,26+7*j,2,3,.35)
  }else if(i===2){
   for(let j=0;j<13;j++)loop(30+10*Math.sin(j*.48),31+10*Math.cos(j*.48),2,15,-j*.48)
   loop(30,31,4,4,0)
  }else for(let j=0;j<3;j++){
   c.beginPath();c.arc(28,15+j*7,21,.04,2.99);c.stroke()
   c.beginPath();c.arc(28,12+j*7,22,.11,2.83);c.stroke()
  }
 })
 // 10月4日 4_18。札の二段の見出し。細かい本文の復元は行わない。
 for(let j=0;j<2;j++)plaque(1513,647+198*j,23,196,()=>{
  rect(0,0,23,196,milk);c.translate(0,196);c.rotate(-Math.PI/2)
  txt(8,9,'LUZON',6.5,ink,'left')
  txt(8,18,j?'NATIONAL CAPITAL REGION':'CORDILLERA ADMINISTRATIVE REGION (CAR)',j?9.7:7.3,ink,'left')
 })
 // 来場写真3_10のイヤリングの小札。絵柄の端に残る縦長の領域に収める。
 plaque(1513,391,23,102,()=>{
  rect(0,0,23,102,milk)
  c.translate(0,102);c.rotate(-Math.PI/2)
  txt(50,10,'WOVEN EARRINGS',9);lines(17,13,27,1,3,ink);txt(58,19,'¥ 880',8)
 })
 const tex=new T.CanvasTexture(el)
 tex.anisotropy=2
 tex.addEventListener('dispose',()=>{el.width=el.height=1})
 return tex
}

// 館内の大判案内、床の線画、棚の布見本。読めない本文は行の分布だけを残す。
// 人物、公式キャラクター、来場者の作例は描かず、画面と見本は色の広がりに置き換える。
function notices(small){
 const el=document.createElement('canvas'),w=small?768:1024
 el.width=el.height=w
 const c=pen(el.getContext('2d'),letters)
 c.scale(w/1024,w/1024)
 let seed=209
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const milk='#f8f0e4',ink='#3b2a27',brown='#4a2423'
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,k,t=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,t,0,tau);c.fill()}
 const poly=(k,...q)=>{
  c.fillStyle=k;c.beginPath()
  for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1])
  c.fill()
 }
 const txt=(x,y,t,size,k=ink,max=190,align='left',weight='bold')=>{
  c.font=weight+' '+size+'px sans-serif';c.textAlign=align;c.fillStyle=k;c.fillText(t,x,y,max)
 }
 const rows=(x,y,w,n,gap,k,last=.6)=>{
  for(let j=0;j<n;j++)for(let i=0,end=j===n-1?w*last:w*(.93+.07*rand());i<end;i+=gap*.55)rand()/* 読めない行。文字に見せかけないため描かない（未確認） */
 }
 const part=(x,y,w,h,draw)=>{
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()
 }
 // 切文字に貼った布の配色。HILOT、AI PHOTO BOOTH、DANCING WITH NATURE に共通。
 const cloth=(x,w)=>{
  const g=c.createLinearGradient(x,0,x+w,w*.14)
  for(let i=0;i<26;i++){
   const k=['#a32a25','#2d4b70','#cf9330','#3d2a31','#5a7c4a','#d05c34'][i*5%6]
   g.addColorStop(i/26,k);g.addColorStop((i+.72)/26,i%3?k:'#ead6a8')
  }
  return g
 }
 // 幅1.02 m、縦2.58 m の白い板4枚。3-14、3-10、248秒。
 const sheet=(i,draw)=>part(i*200,0,200,508,()=>{rect(0,0,200,508,milk);draw()})
 const body=(y,lines,gap,size=5.5)=>lines.forEach((t,j)=>t&&txt(19,y+j*gap,t,size,'#574642',172,'left','normal'))
 sheet(0,()=>{
  txt(18,182,'HILOT',41,cloth(18,92),92)
  txt(18,198,'WELLNESS SPACE',11.6,ink,92);txt(18,208,'ヒロット ウェルネスエリア',7,ink,72)
  body(222,['Step into our tranquil massage area and experience hilot, a traditional Filipino',
   'healing practice. Enjoy a moment of serenity as skilled therapists use techniques',
   'rooted in local culture to melt away your stress and rejuvenate your spirit.','',
   'Each session is designed to provide relaxation and harmony, celebrating',
   'the Filipino Brand of Wellness.','',
   'Take a deep breath, unwind, and let the essence of Filipino relaxation embrace you!'],9.6)
  body(312,['マッサージエリアへようこそ。フィリピンの伝統的な癒しの手法であるヒロットを体験',
   'いただけます。熟練したセラピストが、ローカルの文化に根ざしたテクニックで体の',
   'ストレスを解きほぐし、精神をよみがえらせます。静寂に包まれて、深い癒しの時間を',
   'お楽しみください。','',
   'フィリピン流ウェルネスが、あなたを調和の旅へと導きます。セッションごとに心身の',
   'バランスを整え、より深いリラックスへ。','',
   '深呼吸して心を解き放ち、フィリピンのリラクゼーションの真髄を味わってください。'],11.6)
 })
 sheet(1,()=>{
  txt(17,172,'AI',36,cloth(17,34),30);txt(17,205,'PHOTO BOOTH',36,cloth(17,168),168)
  txt(17,226,'AIフォトブース',11,ink,52)
  body(250,['A memory from the islands: Your AI Art Portrait','',
   'Step up, strike a pose, and let AI turn you into a generative art piece.',
   'Choose from vibrant styles inspired by the lush beauty of the Philippines’',
   'flora and fauna. Simply scan your face, and let AI craft your unique portrait.','',
   'More than just a picture, it’s a keepsake of your time at the Philippine Pavilion',
   '—a blend of technology, nature, and culture in a spirit of celebration.','',
   'Share your unique artwork with friends and family!'],9.8)
  rows(19,366,98,1,7,'#574642');rows(19,384,166,4,11,'#574642');rows(19,436,120,1,8,'#574642')
 })
 sheet(2,()=>{
  txt(13,86,'DANCING',27,cloth(13,112),112);txt(13,111,'WITH NATURE',27,cloth(13,172),172)
  txt(14,127,'自然のリズムに身をゆだねて',9,ink,112,'left','600')
  for(const [y,n] of [[138,3],[166,5],[199,1],[213,2],[235,3],[264,2]])rows(14,y,170,n,7.2,'#6c5750',n===1?.7:.5)
 })
 sheet(3,()=>{
  const herb=(x,y,k)=>{
   for(let i=0;i<120;i++){
    const t=rand(),s=(rand()-.5)*(t<.2?14:t<.5?34:22)
    oval(x+s,y-36+72*t,1.4+2.4*rand(),1+1.5*rand(),k[i%k.length],rand()*3)
   }
  }
  // 見出しと花・果物・魚・木・サンゴの名は、会期の写真で読めたとおり。
  for(const [y,side,en,jp] of [[63,'left','Transform into blooming flowers','咲き誇る花へと変わる'],[137,'right','Celebrate the richness of Filipino harvest','フィリピンの豊かな収穫を祝おう'],
    [224,'left','Immerse yourself in the Philippines’ diverse marine world','フィリピンの多様な海の世界に浸る'],[313,'right','Connect with the lush mountains and forests of the Philippines','フィリピンの緑豊かな山や森とつながる'],
    [399,'left','Step into the beauty of the Philippines’ coral reefs','フィリピンの美しいサンゴ礁に足を踏み入れる']]){
   const x=side==='left'?18:181;txt(x,y+2,en,4.9,ink,136,side);txt(x,y+7.2,jp,3.9,'#574642',110,side,'normal')
  }
  herb(138,96,['#8d8a52','#a98d58','#b56b7b']);herb(50,180,['#8e7a45','#6f6f3f','#a75c43'])
  herb(144,270,['#7d766c','#9a9184']);herb(48,357,['#6d8a62','#4f7354','#86a07a'])
  const names=[['Sampaguita','サンパギータ'],['Waling-Waling','ワリンワリン'],['Ylang-Ylang','イランイラン'],['Bougainvillea','ブーゲンビリア'],['Kiping (Rice Wafers)','キピン（米のウエハース）'],['Mango','マンゴー'],['Coffee Berries','コーヒーベリー'],
    ['Pineapple','パイナップル'],['Banana','バナナ'],['Orange Clownfish','カクレクマノミ'],['Threadfin Butterflyfish','トゲチョウチョウウオ'],['Flame Angelfish','フレームエンジェルフィッシュ'],['Clown Triggerfish','モンガラカワハギ'],['Spotted Sardinella','スポッテッド・サーディネラ'],['Emperor Angelfish','タテジマキンチャクダイ'],['Bannerfish','ハタタテダイ'],
    ['Anahaw Palm Leaf','アナハウの葉'],['Sword Fern','タマシダ'],['Anahaw Palm Tree','アナハウヤシ'],['Bubble Coral','バブル・コーラル'],['Sea Fan Coral','ウミウチワ'],['Elkhorn Coral','エルクホーンサンゴ'],['Nepthea Coral','チヂミトサカ'],['Toadstool Coral','ウミキノコ'],['Tayabak','ヒスイカズラ'],['Mangrove Fern','マングローブシダ']]
  for(const [x,y,k] of [[48,86,'#8f9150'],[80,90,'#b13a3a'],[48,112,'#b5a531'],[79,116,'#a02f36'],[100,160,'#a83e37'],[131,160,'#c2a43a'],[147,181,'#ab2f33'],
    [103,193,'#b8892f'],[134,205,'#ddc879'],[64,242,'#c8483f'],[38,256,'#a49b4b'],[101,252,'#c13e39'],[71,266,'#6d6a62'],[34,281,'#5b5850'],[90,284,'#5f5f58'],[62,291,'#77736a'],
    [95,335,'#7b8a4b'],[128,334,'#90a05c'],[95,370,'#7d8b72'],[38,427,'#4f9f85'],[66,417,'#d98a68'],[90,435,'#7c6a5a'],[46,462,'#8f7aa0'],[82,464,'#9a9080'],[166,350,'#3f8f9a'],[138,374,'#7f9a4e']]){
   for(let i=0;i<7;i++)oval(x+(rand()-.5)*13,y+(rand()-.5)*8,2.6+2*rand(),1.8+rand(),k,rand()*3)
   const [en,jp]=names.shift();txt(x,y+11.5,en,3.3,'#4a3f3c',48,'center','normal');txt(x,y+14.4,jp,2.4,'#4a3f3c',48,'center','normal')
  }
 })
 // 3-10。回廊の手摺から下がる標識。上段は左向き、下段は下向きの矢。
 part(800,0,224,156,()=>{
  rect(0,0,224,80,'#f1f0ef');rect(0,79,224,77,brown)
  poly(brown,11,40,38,15,38,31,80,31,80,54,38,54,38,68)
  txt(88,42,'STAMP/EXIT',25,brown,126);txt(91,64,'スタンプ/出口',19,'#54474a',118)
  txt(25,107,'AI PHOTO BOOTH',24,'#ece4de',176);txt(28,127,'AIフォトブース',16,'#ece4de',112)
  poly('#ece4de',148,114,199,114,199,139,207,139,190,154,174,139,181,139,181,129,148,129)
 })
 // 353秒、3-12。緑帯の二行は読み取れないので行だけにする。
 part(800,158,112,84,()=>{
  rect(0,0,112,84,'#efeceb');rect(3,3,106,42,'#6b5358');rect(3,45,106,36,'#1f8a5e')
  txt(56,24,'STAMP',19,'#f8f1ea',72,'center');txt(56,39,'スタンプ',12,'#f8f1ea',56,'center')
  rows(8,56,94,1,8,'#d9efe3',1);rows(13,69,84,1,6,'#b4dbc7',1)
 })
 part(914,158,110,78,()=>{
  rect(0,0,110,78,'#eef1f2');c.strokeStyle='#6f8597';c.lineWidth=1.2;c.strokeRect(3,3,104,72)
  rows(12,13,86,4,7.6,'#40505c',.4);rows(16,48,78,3,7.4,'#40505c',.6)
 })
 // 338秒の飲食禁止札。
 part(800,246,84,60,()=>{
  rect(0,0,84,60,'#eef2f7');rows(6,5,14,3,5,'#8c9db4');rows(64,46,13,2,5,'#8c9db4')
  poly('#35323a',30,28,40,28,38,43,32,43);rect(33,20,1.8,8,'#35323a')
  for(let i=0;i<3;i++)oval(50,31+i*4,7,2.2,'#35323a')
  c.strokeStyle='#cb2c37';c.lineWidth=4.2;c.beginPath();c.ellipse(42,31,21,21,0,0,tau);c.stroke()
  c.beginPath();c.moveTo(27,17);c.lineTo(57,46);c.stroke()
 })
 // 308・338秒の青い案内。見出しと本文は未読。
 part(886,246,60,82,()=>{
  const g=c.createLinearGradient(0,0,0,82)
  g.addColorStop(0,'#5fb2dd');g.addColorStop(.55,'#a9d6ea');g.addColorStop(1,'#dcecf0');rect(0,0,60,82,g)
  rows(6,10,48,2,6,'#f6fbff');rows(6,28,48,5,5,'#3c6c8a')
  rect(5,56,22,17,'#7f9d5a');oval(16,65,7,5,'#c26b5a')
 })
 // 誘導灯の一般的な図記号。
 part(948,246,74,44,()=>{
  rect(0,0,74,44,'#0f9a5e');rect(43,5,22,34,'#f1fbf4')
  c.strokeStyle='#f1fbf4';c.lineWidth=4;c.beginPath()
  c.moveTo(24,16);c.lineTo(33,27);c.lineTo(24,38);c.moveTo(24,16);c.lineTo(13,23);c.moveTo(31,26);c.lineTo(39,37);c.stroke()
  oval(29,10,4,4,'#f1fbf4')
 })
 // 値札と品名札。
 part(948,292,74,36,()=>{rect(0,0,74,36,'#f6efda');rows(9,8,40,1,6,ink,1);rows(9,17,55,2,5,'#7b6a5c');rows(26,29,22,1,5,ink,1)})
 // 353秒。帆布の袋の正面。小さな帯の印と LOVE の黒い刷り。
 part(800,332,150,94,()=>{
  rect(0,0,150,94,'#efe6d6')
  for(let i=0;i<500;i++)rect(rand()*150,rand()*94,2+4*rand(),.7,rand()<.5?'#ffffff50':'#b9a78f38')
  for(const [x,y,w] of [[34,42,14],[28,48,11],[43,48,11],[30,52,8],[44,52,8]])rect(x,y,w,2.4,'#4a4144')
  txt(62,54,'LOVE',21,'#3d3638',46);txt(63,61,'THE PHILIPPINES',6,'#3d3638',44)
 })
 // POL2GYlhrpQ 128秒。床の外縁に沿う一文。先頭と一字は来場者の脚に隠れ、板の題名と文意で補った。
 const print='#38180f'
 txt(512,556,'(((  DANCING WITH NATURE  さあ、自然のリズムに身を委ねよう  )))',38,print,1000,'center')
 // 5-09、3-09、135秒。線画と塗りつぶしの12種。実写の輪郭を手で起こした。
 const glyph=(i,draw)=>part(i*85,578,84,84,()=>{
  c.fillStyle=c.strokeStyle=print;c.lineWidth=1.9;c.lineJoin=c.lineCap='round';draw()
 })
 const wire=(...q)=>{c.beginPath();for(let i=0;i<q.length;i+=2)i?c.lineTo(q[i],q[i+1]):c.moveTo(q[i],q[i+1]);c.stroke()}
 const leaf=(x,y,l,w,a,fill)=>{
  c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0)
  c.quadraticCurveTo(l*.42,-w,l,0);c.quadraticCurveTo(l*.42,w,0,0);fill?c.fill():c.stroke();c.restore()
 }
 const twig=(x,y,l,a,n,width)=>{
  const u=x+l*Math.cos(a),v=y+l*Math.sin(a)
  c.lineWidth=width;wire(x,y,u,v)
  if(n)for(const t of [-.55,.12,.62])twig(u,v,l*(.62+.14*rand()),a+t+.25*(rand()-.5),n-1,Math.max(1.3,width*.76))
 }
 glyph(0,()=>{wire(42,80,42,8);for(let j=0;j<9;j++)for(const s of [-1,1])leaf(42,72-j*7,24-1.9*j,4.4,-Math.PI/2+s*(1.02-.03*j),1);leaf(42,14,11,3,-Math.PI/2,1)})
 glyph(1,()=>{for(let j=0;j<13;j++)leaf(42,60,j%2?38:44,3.4,-Math.PI*(j-.8)/10.4,1);wire(42,60,45,80)})
 glyph(2,()=>twig(42,78,20,-Math.PI/2,3,7))
 glyph(3,()=>{
  c.beginPath();c.ellipse(42,56,17,23,0,0,tau);c.stroke()
  c.save();c.clip();c.lineWidth=1.2;for(let j=-5;j<6;j++){wire(42+j*8,30,42+j*8+26,82);wire(42+j*8,30,42+j*8-26,82)}c.restore()
  for(let j=0;j<7;j++)leaf(42,35,j===3?31:25-Math.abs(j-3)*2,4.6,-Math.PI/2+(j-3)*.36)
 })
 glyph(4,()=>{c.beginPath();c.moveTo(14,44);c.quadraticCurveTo(12,14,44,20);c.quadraticCurveTo(78,30,72,52);c.quadraticCurveTo(62,74,36,64);c.quadraticCurveTo(18,60,14,44);c.stroke();leaf(12,58,58,11,.26);wire(12,58,68,73);for(let j=1;j<6;j++)wire(12+j*9,58+j*2.4,17+j*9,53+j*3.6)})
 glyph(5,()=>{for(let j=0;j<4;j++){c.beginPath();c.moveTo(10+4*j,20+7*j);c.quadraticCurveTo(22+4*j,72-2*j,74-3*j,54-7*j);c.stroke()}wire(10,20,14,16,22,41);wire(74,54,78,48,65,33)})
 glyph(6,()=>{
  c.save();c.translate(42,42);c.rotate(-.7);leaf(-36,0,62,15,0);wire(24,0,38,-10,34,0,38,10,24,0);oval(-27,-2,1.8,1.8,print)
  for(let j=0;j<9;j++)wire(-16+j*4,-5+Math.abs(j-4)*.7,-14+j*4,5-Math.abs(j-4)*.7);wire(-4,-7,2,-13,8,-6);c.restore()
 })
 glyph(7,()=>{for(let j=0;j<5;j++){const a=j*tau/5-.4;leaf(42,38,29,17,a);wire(42,38,42+19*Math.cos(a),38+19*Math.sin(a))}for(let j=0;j<5;j++)oval(42+5*Math.cos(j*1.3),38+5*Math.sin(j*1.3),1.5,1.5,print);leaf(50,58,28,8,.72)})
 glyph(8,()=>{for(let j=0;j<7;j++)twig(42,46,11,j*tau/7,2,2)})
 glyph(9,()=>{for(const [x,y,r] of [[30,20,11],[52,24,11],[26,42,11],[48,46,12]]){for(let j=0;j<5;j++)leaf(x,y,r,6,j*tau/5+x);oval(x,y,1.7,1.7,print)}wire(48,56,58,80);leaf(54,70,24,7,-.6);leaf(54,70,22,7,2.6)})
 glyph(10,()=>{c.beginPath();c.ellipse(38,44,25,18,-.25,0,tau);c.stroke();wire(60,38,76,26,72,42,78,54,61,47);oval(24,42,3.2,3.2,print);c.beginPath();c.moveTo(33,29);c.quadraticCurveTo(42,44,35,61);c.stroke();for(let j=0;j<4;j++)wire(44+j*4,32+j,46+j*4,54-j*2);wire(28,28,40,17,52,28)})
 glyph(11,()=>{for(let j=0;j<16;j++)leaf(42+((j*7)%5-2)*3,44+((j*3)%5-2)*3,20+j%4*4,7,j*2.4);wire(42,60,42,80)})
 // 293・308・353秒で棚の裏板に張られた布。無地の織り、絣、格子の12種。
 const swatches=['#d0958f','#c96f97','#5e6f5e','#a9b9a2','#23222a','#ece2d2','#d8c7b2','#7d2f4a','#c9a13c','#7c2b30','#5b2f66','#8f8a90']
 for(let j=0;j<12;j++)part(j*85,666,84,84,()=>{
  rect(0,0,84,84,swatches[j])
  if(j===4||j===5||j===7){
   // 縦の絣。黒地に白、生成りに黒、紅地に黒。
   const k=j===4?'#cfc9bd':j===5?'#5a4a48':'#e4b9b4'
   for(let x=0;x<6;x++)for(let y=0;y<84;y+=1.5){
    const s=3.4+2.6*Math.cos(y*.3+x*(j===7?0:3.14))
    rect(7+x*14-s+rand()*1.4,y,2*s,1.1,k)
    if(j===7)rect(7+x*14-s*.4,y,s*.8,1.1,'#2e1c26')
   }
  }else if(j===6||j===11){
   for(let i=0;i<7;i++){rect(i*12,0,5,84,j===6?'#6f6d7a90':'#3b414e90');rect(0,i*12,84,4,j===6?'#6f6d7a60':'#dfe2e570')}
  }else if(j===9){
   for(let i=0;i<14;i++)rect(i*6,0,3,84,['#d8473c','#2a1a24','#e2a24a'][i%3])
  }else if(j===10){
   // 353秒の右端。紫と黄の縦帯に黒い鋸歯。
   for(let i=0;i<3;i++){rect(12+i*28,0,13,84,'#c8a52e');for(let y=0;y<84;y+=12)poly('#251b2a',12+i*28,y,25+i*28,y,18.5+i*28,y+8)}
  }else if(j===8){
   for(let y=0;y<84;y+=14)for(let x=0;x<84;x+=14)poly('#6a4a2a',x+7,y+1,x+12,y+7,x+7,y+13,x+2,y+7)
  }
  for(let i=0;i<84;i+=2){rect(0,i,84,.8,'#00000018');rect(i,0,.7,84,'#ffffff14')}
 })
 // 3-12、338秒。橙と紫の縞を三段に継いだ掛け布。金糸の列は段ごとにずれる。
 part(0,752,110,268,()=>{
  const k=['#6d4a86','#a389a8','#e05327','#5b3f79','#9a86a6','#e2572b']
  for(let j=0;j<3;j++){
   const y=[0,81,176][j],b=[81,95,86][j]
   for(let i=0;i<6;i++)rect(i*18.4,y,18.6,b,k[(i+(j===1?2:0))%6])
   for(const x of j===1?[14,58]:[43,89])for(let i=0;i<260;i++){
    const t=rand(),s=6+4*Math.sin(t*17+x)
    rect(x+(rand()-.5)*2*s,y+t*b,1+3*rand(),1.2,rand()<.7?'#e7b04a':'#f3d48c')
   }
   rect(0,y,110,1.4,'#f0c37a')
  }
  for(let i=0;i<268;i+=3)rect(0,i,110,1,'#1d0f2438')
  rect(0,260,110,8,'#efe3cc')
 })
 // 3-12。細い棒に通した二列の帯。1列9枡の並びは写真の順。
 for(const [x,order] of [[114,'srwgswgrp'],[148,'rwgrpgswg']])part(x,752,32,268,()=>{
  for(let j=0;j<9;j++){
   const y=j*29.8,k=order[j]
   rect(0,y,32,30,k==='w'||k==='p'?'#e6dfd2':'#24222a')
   if(k==='w')for(let i=0;i<4;i++)rect(0,y+4+i*7,32,3,'#24222a')
   const tint={s:'#d9dbe0',r:'#c3202b',g:'#d3a144'}[k]
   if(tint)for(let i=0;i<5;i++)leaf09(16,y+16,12,5,-1.6+(i-2)*.62,tint)
  }
  function leaf09(u,v,l,b,a,tint){c.fillStyle=tint;leaf(u,v,l,b,a,1)}
 })
 // 338秒。卓上の孔あき板3枚。編み飾り、房付き、輪の小物。
 for(let j=0;j<3;j++)part(184+104*j,752,100,100,()=>{
  rect(0,0,100,100,'#3a2720')
  for(let x=0;x<9;x++)for(let y=0;y<9;y++)oval(10+x*10,10+y*10,.9,.9,'#17100e')
  const cols=j===1?2:3
  for(let y=0;y<2;y++)for(let x=0;x<cols;x++){
   const u=j===1?28+x*44:19+x*31,v=j===1?18+y*44:27+y*40
   if(j===0){rect(u-10,v-15,20,9,'#d9c9b4');for(const s of [-6,6])oval(u+s,v+4,6.5,7.5,'#d2ac68');for(const s of [-6,6])oval(u+s,v+4,2.4,3,'#8a6233')}
   if(j===1){oval(u,v,16,5,'#dcc79c');for(let i=0;i<34;i++)rect(u-13+rand()*26,v+3+rand()*4,1.6,18+rand()*13,['#8fa5b8','#b9a24a','#a9b7c4','#7a6a9a'][i%4])}
   if(j===2)for(let i=0;i<22;i++)oval(u+10*Math.cos(i*.286),v+11*Math.sin(i*.286),2.7,2.7,['#e6dcc4','#c9ad78','#8d8f98'][(i+x+y)%3])
  }
 })
 // 3-15。スタンプ台の札4枚。印影は輪と行だけを残す。
 const card=(i,draw)=>part(184+98*i,856,96,136,()=>{rect(0,0,96,136,'#f4f3f1');draw()})
 card(0,()=>{
  for(let i=0;i<12;i++)rect(i*8,0,7,9,['#3a5f9f','#c2413d','#dfe3ea'][i%3])
  txt(50,30,'PHILIPPINES',8.5,'#2d4a86',66,'center');txt(50,40,'EXCLUSIVE STAMP',8.5,'#2d4a86',74,'center');rows(24,46,52,2,6,'#5a6c94')
  c.strokeStyle='#3c5fa4';c.lineWidth=2.2;for(const r of [27,20]){c.beginPath();c.ellipse(48,87,r,r,0,0,tau);c.stroke()}
  rows(22,122,52,2,6,'#5a6c94')
 })
 card(1,()=>{
  c.fillStyle='#c2333b';c.beginPath();c.moveTo(66,0);c.lineTo(96,0);c.lineTo(96,34);c.fill();rect(0,40,4,96,'#2f5f9f')
  rect(12,34,72,11,'#4aa58f');txt(48,43,'P09',9,'#fff',30,'center')
  txt(48,60,'フィリピン館',12,'#34353c',66,'center');txt(48,69,'Philippine Pavilion',6,'#34353c',56,'center')
  c.strokeStyle='#b43a42';c.lineWidth=2;c.beginPath();c.ellipse(48,101,24,24,0,0,tau);c.stroke();rows(33,94,30,3,7,'#6b7aa2')
 })
 card(2,()=>{
  rect(5,6,86,124,'#a3201d');poly('#c9762f55',5,6,44,6,24,58,5,70)
  txt(48,46,'ASEAN TRAIL',11.5,'#f6ead9',76,'center');txt(48,59,'CHALLENGE',11.5,'#f6ead9',68,'center')
  rows(20,65,56,1,6,'#e9cfb4');txt(48,84,'PASSPORT',9,'#f6ead9',48,'center');rows(33,89,30,1,5,'#e9cfb4');oval(72,117,6,6,'#c79a4a')
 })
 card(3,()=>{
  const g=c.createLinearGradient(0,0,0,136);g.addColorStop(0,'#3f7dbd');g.addColorStop(.5,'#b9c8cf');g.addColorStop(1,'#4b4326');rect(5,5,86,126,g)
  poly('#9a7440',70,30,79,30,84,100,64,100);poly('#1c4684',10,62,48,34,46,44,10,74);poly('#c12a2c',10,74,46,44,44,56,10,86)
  rect(18,44,52,74,'#f1ead6');rows(28,49,32,1,5,'#a04a40')
  poly('#a57f45',42,58,46,58,49,82,53,90,35,90,39,82)
  txt(22,101,'Philippines',9,'#1d4b93',42);txt(22,109,'José Rizal National Monument',4.4,'#3e567f',44);rect(18,114,52,4,'#1c4684')
 })
 // 3-15。台に敷かれた茶色の紙と、試し押しの四角い枠。
 part(580,752,220,130,()=>{
  rect(0,0,220,130,'#b98a53')
  for(let i=0;i<900;i++)rect(rand()*220,rand()*130,3+9*rand(),.8,rand()<.5?'#8f653638':'#e3bd8742')
  for(let i=0;i<260;i++)oval(20+rand()*88,20+rand()*88,3+9*rand(),2+6*rand(),i%3?'#a7504a0f':'#5b6aa612')
  c.strokeStyle='#4a3a35';c.lineWidth=1
  for(let i=0;i<11;i++){
   c.save();c.translate(136+rand()*66,16+rand()*98);c.rotate(rand()*2-1);c.strokeRect(-8,-8,16,16);wire(0,-5,-3,4,3,4,0,-5);wire(-6,6,6,6);c.restore()
  }
 })
 // 3-10、278秒。待機中の画面。水色と桃色、黄緑のぼけた光だけが流れる。
 part(804,752,110,166,()=>{
  rect(0,0,110,166,'#3fb3a6')
  for(let i=0;i<120;i++){
   const x=rand()*110,y=rand()*166,r=9+22*rand(),g=c.createRadialGradient(x,y,0,x,y,r)
   const k=['#7fe3da','#2f9c9a','#c9f1e6','#d987bd','#8fce6a','#e9e58a','#4a86c4'][Math.floor(rand()*7)]
   g.addColorStop(0,k+'b0');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
 })
 const tex=new T.CanvasTexture(el)
 tex.anisotropy=4
 tex.addEventListener('dispose',()=>{el.width=el.height=1})
 return tex
}

// 3-19の店名板と札、3-20の献立板、3_13の卓上献立。文字の位置は写真を板の面へ戻して測った。
// 写真は貼らず、料理は皿と具の色と形だけを描く。テープで覆われた品名は補わない。
function hainPrint(small){
 const el=document.createElement('canvas'),w=small?896:1280
 el.width=el.height=w
 const c=pen(el.getContext('2d'),letters);c.scale(w/1024,w/1024)
 let seed=271
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const ink='#40302f',wine='#7d2829',soft='#5e5152',milk='#f4f3f3',card='#b98f67',leaf='#5a9a4a',amber='#dc8242'
 const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,k,t=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,t,0,tau);c.fill()}
 const poly=(k,...q)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);c.fill()}
 const area=(x,y,w,h,draw)=>{c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw();c.restore()}
 // wide を渡すと、書体の差を字幅の伸縮で吸収して実測の右端に合わせる。
 function txt(x,y,s,size,k=ink,wide=0,bold=true,align='left'){
  c.font=(bold?'bold ':'')+size+'px sans-serif';c.textAlign=align;c.fillStyle=k
  if(!wide){c.fillText(s,x,y);return}
  const r=Math.max(.6,Math.min(1.4,wide/c.measureText(s).width))
  c.save();c.translate(x,y);c.scale(r,1);c.fillText(s,0,0);c.restore()
 }
 // 字間を空けた見出し。
 function spread(x,end,y,s,size,k=ink){
  c.font='bold '+size+'px sans-serif';c.textAlign='left';c.fillStyle=k
  const each=[...s].map(t=>c.measureText(t).width),gap=(end-x-each.reduce((a,b)=>a+b,0))/(each.length-1)
  let at=x;[...s].forEach((t,i)=>{c.fillText(t,at,y);at+=each[i]+gap})
 }
 const marks=(x,y,w,size,k=soft)=>{for(let i=0;i<w;){const g=size*(.45+.4*rand());/* 読めない行。文字に見せかけないため描かない（未確認） */i+=g+size*.2}}
 const ring=(x,y,k,r=6)=>{c.strokeStyle=k;c.lineWidth=r*.17;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();oval(x,y,r*.48,r*.34,k,.3)}
 const strand=(x,y,a,b,n,keys,l=9)=>{for(let i=0;i<n;i++){const t=rand()*tau,q=Math.sqrt(rand());oval(x+a*q*Math.cos(t),y+b*q*Math.sin(t),l*(.6+.6*rand()),1,keys[i%keys.length],rand()*3.1)}}
 const heap=(x,y,a,b,n,keys,r=3)=>{for(let i=0;i<n;i++){const t=rand()*tau,q=Math.sqrt(rand());oval(x+a*q*Math.cos(t),y+b*q*Math.sin(t),r*(.7+.6*rand()),r*(.5+.4*rand()),keys[i%keys.length],rand()*3)}}
 const purple=['#8a5cb0','#a67fc6','#71459a'],brown=['#a9713d','#c9975c','#7d4a28']
 function plate(x,y,a,b){oval(x+1,y+3,a,b,'#cfcaca');oval(x,y,a,b,'#e3dfde');oval(x,y,a*.82,b*.8,'#efecea')}
 function ricePlate(x,y,kind){
  plate(x,y,47,31)
  strand(x-17,y-7,15,8,28,['#d9a441','#8ea23f','#c4602e'],7)
  heap(x+14,y-15,12,9,40,purple,3)
  if(kind===0)heap(x+4,y+7,22,10,26,['#c39b6c','#dcc096','#8f6237'],6)
  if(kind===1)for(let i=0;i<3;i++){oval(x-3+i*9,y+4+i*3,24,5,'#4b2a1c',-.22);oval(x-3+i*9,y+2.6+i*3,19,1.3,'#a4643c',-.22)}
  if(kind===2)for(let i=0;i<4;i++){oval(x-17+i*12,y+5+i*2,11,7,'#70351d',.42);oval(x-18+i*12,y+4+i*2,8,4.4,'#cf9f78',.42)}
  if(kind===3)for(let i=0;i<2;i++){oval(x-14+i*20,y+3+i*5,17,10,'#5f2f1d',-.35);heap(x-14+i*20,y+3+i*5,13,7,22,brown,2.4)}
  if(kind)heap(x+31,y-1,6,6,9,['#c5332c','#dd6a45'],2.6)
 }
 // 印字のある紙の杯。前の丸い氷菓と、添え物の棒や葉だけを描き分ける。
 function cup(x,y,k,stick,extra){
  if(stick)for(let i=0;i<stick;i++){c.save();c.translate(x+9+i*5,y-34);c.rotate(.42+i*.1);rect(-1.4,-24,2.8,30,'#8a512b');c.restore()}
  if(extra)oval(x-9,y-45,5.5,9,extra,-.5)
  oval(x,y-37,16,12,k);oval(x-4,y-42,8,5,'#ffffff30')
  poly('#c9995f',x-21,y-32,x+21,y-32,x+16.5,y,x-16.5,y);oval(x,y-32,21,3.4,'#dcb583');oval(x,y-34,15,4,k)
  txt(x,y-11,'HAIN',10,'#6a4325',0,true,'center')
 }
 function drink(x,y,h,k,top){
  poly('#e9e6e2',x-17,y,x+17,y,x+13,y+h,x-13,y+h);poly(k,x-16,y+5,x+16,y+5,x+12.4,y+h-1,x-12.4,y+h-1)
  oval(x,y+5,16,3,top);oval(x,y,17,3.4,'#f7f5f266');rect(x-10,y+9,3,h-15,'#ffffff45')
 }
 function dish(n,x,y,name,wide,kana,price,en,run,ja,dot=[x-14,y-5]){
  if(n){oval(...dot,7.4,7.4,wine);txt(dot[0],dot[1]+3.1,n,8.4,'#fff',0,true,'center')}
  if(name)txt(x,y,name,13.6,ink,wide)
  txt(x,y+12.8,kana,8.4,ink,0,false);txt(x,y+27.8,price,13.4,wine)
  en.forEach((s,i)=>txt(x,y+41+10.6*i,s,10.4,ink,i?0:run,false))
  ja.forEach((s,i)=>txt(x,y+42.6+10.6*en.length+8.6*i,s,7.6,soft,0,false))
 }
 const tape=(x,y,u,v)=>{rect(x,y,u-x,v-y,card);rect(x,v-2,u-x,2,'#a27a54');rect(x,y,u-x,1.4,'#cda67c')}
 // 献立板、1024×724。
 area(0,0,1024,724,()=>{
  rect(0,0,1024,724,milk)
  spread(237,340,52,'APPETIZERS',16);txt(349,52,'前菜',15,ink,42)
  spread(260,327,189,'ENTRÉE',17);txt(335,189,'メイン料理',13,ink,65)
  txt(172,203,'RICE SETS',13,ink,65);txt(242,205,'-Served with Steamed purple yam or white rice and vegetables',10.4,ink,258,false)
  txt(172,218,'ごはんセット',12.6,ink,66,false);txt(242,218,'-蒸した紫芋または白ごはん＋野菜付き',10.4,ink,164,false)
  spread(69,157,477,'NOODLES',17);txt(168,477,'麺類',13.5,ink,27)
  oval(291,437,9,9,wine);txt(291,441,'13',10,'#fff',0,true,'center')
  spread(305,372,442,'JUICES',17);txt(383,442,'ジュース',11.6,ink,41);txt(431,442,'¥700',13.4,wine,31)
  spread(663,868,76,'DESSERTS & SNACKS',16);txt(878,76,'デザート＆スナック',11.6,ink,97)
  c.strokeStyle='#b98386';c.lineWidth=1;c.strokeRect(729,7,289,42)
  txt(744,25,'PriceS inclusive of Japanese consumption tax',11.4,wine,263);txt(744,38,'消費税込みの価格です',9.4,wine,0,false)
  // 品目。番号は板の丸印のとおり。
  dish('01',165,84,'LUMPIANG BINONDO',132,'ルンピアン・ビノンド','¥1,200',['Eggrolls of minced shrimps and pork'],149,['エビと豚肉のひき肉巻き'])
  dish('',443,89,'',0,'ウコイ','¥800',['Crispy deep-fried vegetable fritters'],140,['カリカリに揚げた野菜のフリッター'])
  dish('03',145,253,'ADOBONG MANOK SA GATA',169,'鶏肉のアドボ（ココナッツミルク煮）','¥2,900',['Chicken stewed with coconut cream'],149,['鶏肉のココナッツクリーム煮込み'])
  dish('',427,255,'',0,'イニハウ・ナ・ティナパン・バンガス','¥2,900',['Grilled boneless milk fish with sweet and salty glaze'],197,['骨なし燻製ミルクフィッシュのグリル'])
  dish('04',145,343,'LECHON BISAYA',101,'レチョン・ビサヤ','¥1,900',['Crispy, deep-fried pork belly'],115,['カリカリ豚バラ肉の唐揚げ'])
  dish('06',426,345,'RELLENONG TALONG',124,'レレノン・タロン','¥1,600',['Eggplant stuffed with minced pork'],136,['豚ひき肉入りのナス'])
  dish('07',61,562,'BAM I GUISADO',92,'バム・ギサド','¥1,900',['Stir-fried egg noodles with mung bean'],154,['緑豆入りの焼き中華麺'],[59,540])
  dish('08',816,104,'BIBINGKA GALAPONG',137,'ビビンカ・ガラポン','1,800',['Rice cake with white cheese','and salted duck egg'],111,['白チーズと塩漬けアヒル卵の米粉ケーキ'])
  dish('09',723,173,'PALITAW',48,'パリタウ','¥800',['Poached rice patties with grated coconut','and toasted sesame seeds'],165,['ゆでた餅のココナッツ＆ごままぶし'])
  dish('10',800,267,'HALO-HALO',76,'ハロハロ','¥1,900',['Shaved ice dessert with sweetened beans,','fruits, tubers and egg custard'],174,['甘く煮た豆・果物・芋入りのかき氷、紫芋と','エッグカスタードのトッピング'])
  oval(766,364,7.4,7.4,wine);txt(766,367.1,'11',8.4,'#fff',0,true,'center')
  txt(780,368,'SOFT ICE CREAM',13.6,ink,105);txt(780,381,'ソフトクリーム',8.4,ink,0,false)
  txt(780,395,'Smooth and creamy soft-serve ice cream',10.4,ink,163,false);txt(780,405,'なめらかでクリーミーなソフトタイプのアイス',7.6,soft,0,false)
  txt(782,425,'Wafer Cone',13,ink,72);txt(861,425,'ウェハーコーン',9,ink,62,false);txt(930,425,'¥550',13,wine,30)
  txt(782,441,'Sweet Cone',13,ink,72);txt(861,441,'シュガーコーン',9,ink,62,false);txt(930,441,'¥900',13,wine,30)
  oval(606,467,9,9,wine);txt(606,471,'12',10,'#fff',0,true,'center')
  txt(621,471,'ICE CREAM SCOOP',13.6,ink,113);txt(740,471,'アイスクリーム・スクープ',10.4,ink,106,false);txt(852,471,'¥650',13.4,wine,31)
  txt(621,483,'Toppings may vary based on availability',9.4,ink,160,false);txt(786,483,'トッピングは在庫状況により変更になる場合があります',7.4,ink,169,false)
  for(const [x,y,...k] of [[258,93,leaf,amber],[494,98,leaf],[313,263,leaf],[474,279,leaf],[226,352,leaf,amber],[499,355,leaf,leaf,amber],[124,573,leaf,amber,leaf,amber,leaf],[917,114,amber,amber,leaf],[850,277,amber,amber]])k.forEach((v,i)=>ring(x+i*16,y,v))
  // 揚げ物。
  poly('#3b5429',49,112,60,122,133,92,122,76)
  for(let i=0;i<4;i++){oval(88+i*4,102-i*8,40,5,'#8e5826',-.36+(i===3?-.42:0));oval(88+i*4,100.6-i*8,37,3,'#c08a47',-.36+(i===3?-.42:0))}
  poly('#e2dedb',327,112,341,130,442,92,428,73)
  strand(384,99,42,10,70,['#c58b2f','#e1b34e','#7c8a34','#a25a22'],8)
  ricePlate(82,266,0);ricePlate(369,269,1);ricePlate(82,373,2);ricePlate(373,374,3)
  plate(111,514,48,31);strand(111,511,33,17,95,['#e4bd59','#c9962f','#f0d389'],9);heap(111,505,17,7,10,['#d8c3a5','#6d8b39','#c56a32'],4)
  oval(748,117,46,37,'#48602f');oval(748,115,41,33,'#e0ac4c');heap(748,114,32,24,28,['#f2d9a0','#c98228','#f7ead0'],7);oval(720,92,17,12,'#f4efe6')
  c.save();c.translate(655,197);c.rotate(-.42);rect(-54,-15,108,30,'#6d7470');rect(-50,-12,100,24,'#828985');for(let i=0;i<5;i++){oval(-34+i*17,0,9,8,'#ecebe2');heap(-34+i*17,-1,5,4,5,['#b9a68a','#fff'],1.4)};c.restore()
  // かき氷とソフトクリーム。
  poly('#e8e4e0',732,287,774,287,768,334,738,334)
  for(const [i,k] of ['#f0dfc4','#b52c2f','#ecc353','#4b2a22','#caa06b'].entries())rect(736+i*.6,289+i*8.6,34-i*1.2,8.8,k)
  heap(752,284,16,7,16,['#f3efe9','#e5c26a','#c25a45'],4);oval(766,276,10,8,'#6a4390')
  oval(694,397,52,52,'#d8d1d8')
  for(let i=0;i<5;i++)oval(718-i*.8,418-i*10,19-i*3.6,8-i*.8,i%2?'#a98dd0':'#8f72bd',-.14)
  oval(716,371,3,7,'#9d80c8',.4);poly('#c98f4b',701,421,736,421,727,452,711,452)
  // 杯。上段は五つ、下段は六つ。
  const scoops=[
   [588,567,'#e9a63a',2,'#e0a23b','Melon and Nata','メロンとナタデココ'],[664,567,'#8d64b4',0,'#7b4a2a','Ube','ウベ'],[740,567,'#cfa67d',1,'#d99a36','Kape(Coffee)','カペ（コーヒー）'],
   [828,567,'#5a3524',1,'#d99a36','Tsokolate','チョコレート'],[912,567,'#e6a57e',2,'#e2a83c','Nangkasuy','(Jackfruit&Cashew)','ナンカスイ','（ジャックフルーツ&カシューナッツ）'],
   [546,667,'#eadcb9',1,'#a5642f','Durian','ドリアン'],[627,667,'#e08a86',2,'#c33a35','Baguio Strawberry','バギオ・ストロベリー'],[708,667,'#efc02f',1,'#dba437','Mangga','マンゴー'],
   [785,667,'#dcc3a2',1,'#b9322d','Coco Sugar','ココナッツシュガー'],[867,667,'#efc94c',2,'#cf3a34','Manila Vanilla','マニラ・バニラ'],[946,667,'#efe6d3',0,'#6d3f26','Macapuno','マカプノ','（ココナッツの実）']]
  for(const [x,y,k,n,e,name,...more] of scoops){
   cup(x,y,k,n,e);txt(x,y+12.5,name,10,ink,0,true,'center')
   more.forEach((s,i)=>txt(x,y+22.5+8*i,s,7.6,ink,0,false,'center'))
  }
  // 飲料。四杯目の名は二枚のテープで隠れている。
  drink(316,470,45,'#ece2d8','#f4ece2');oval(340,509,14,11,'#7d9a48');oval(340,508,10,7.6,'#f5f2ea')
  drink(432,466,49,'#e8b834','#f0cf63');oval(432,466,11,4.6,'#f3d75c');oval(446,511,7,6,'#7ea13a')
  drink(320,571,46,'#eeb02c','#f3c657');oval(343,609,15,9,'#eaa12d',.3);oval(351,614,9,6,'#f3c04a')
  drink(432,569,48,'#79bb62','#9fd48a');heap(446,602,11,10,22,['#3f7c35','#5b9b47'],2.8)
  tape(409,588,463,597);tape(413,626,465,637)
  for(const [x,y,a,b,d] of [[316,535,'Buko Juice','ココナッツジュース'],[434,535,'Calamansi Juice','カラマンシージュース','（シークワーサー風味）'],[320,633,'Mangga Juice','マンガジュース','（マンゴージュース）']]){
   txt(x,y,a,11,ink,0,true,'center');txt(x,y+10.6,b,8,ink,0,false,'center');if(d)txt(x,y+19,d,8,ink,0,false,'center')
  }
  txt(436,652,'（栄養豊富な青汁風）',8,ink,0,false,'center')
  // 食物の印。絵は小さく、色分けと下の名称を優先する。
  c.strokeStyle='#8d8482';c.lineWidth=1;c.strokeRect(14,674,300,41);rect(120,668,90,12,milk);spread(136,195,680,'ALLERGY',10.6,soft)
  for(const [i,s] of ['VEGETABLE','FISH','CHICKEN','PORK','SHRIMP','MILK','PEANUT','EGG','CHEESE'].entries()){
   const x=38+i*32,k=i>3&&i<8?amber:leaf
   ring(x,692,k,11.5);txt(x,711,s,4.4,k,0,true,'center')
  }
  tape(408,69,503,94);tape(396,236,621,265);tape(647,365,697,441)
 })
 // 店名板、424×300。字の縦画は左上と右下だけが丸い。
 area(0,724,424,300,()=>{
  rect(0,0,424,300,milk)
  spread(125,281,88,'PHILIPPINE PAVILION',11)
  const stem=(x,w)=>{c.moveTo(x,104+w);c.quadraticCurveTo(x,104,x+w,104);c.lineTo(x+w,176-w);c.quadraticCurveTo(x+w,176,x,176);c.closePath()}
  const cloth=(shape,draw)=>{c.save();c.beginPath();shape();c.clip('evenodd');draw();c.restore()}
  const swirl=(x,y,n)=>{rect(x-40,y-40,80,80,'#d3d3da');c.lineWidth=1.3;c.strokeStyle='#23202a';for(let i=1;i<n;i++){c.beginPath();c.ellipse(x+3*Math.sin(i),y,2.5*i,3.3*i,.5,0,tau);c.stroke()}}
  const rhombs=(x,y,w,h,a,b,s)=>{rect(x,y,w,h,a);for(let j=0;j*s<h+s;j++)for(let i=0;i*s<w+s;i++){const q=x+i*s+(j%2)*s/2,r=y+j*s;poly(b,q,r-s*.44,q+s*.36,r,q,r+s*.44,q-s*.36,r);oval(q,r,s*.12,s*.16,a)}}
  cloth(()=>{stem(87,18.5);stem(127.5,18.5);c.rect(105.5,131,22,17)},()=>{
   rect(87,104,60,72,'#231c24')
   for(const [x,w,k] of [[90,7,'#8ea5d4'],[100,2.5,'#c7a24a'],[128.5,2,'#6b3a2c'],[131,3,'#8b4a36'],[137,6,'#a9bbe0'],[144.5,2,'#b69a4c']]){rect(x,104,w,36,k);for(let j=0;j<18;j++)rect(x+w*.3,105+j*2,w*.4,.8,'#3a3f63')}
   rect(87,139,60,17,'#7d8f4e');rect(98,141,30,15,'#b7cf3c');rect(112,138,35,5,'#d98a3c');rect(127,143,20,13,'#8f7345')
   for(let j=0;j<11;j++)for(let i=0;i<20;i++)rect(87+i*3,156+j*2,2.2,1.1,['#c3533a','#5c86b8','#d8a94a','#2b2632','#b9c4d8'][Math.floor(rand()*5)])
  })
  cloth(()=>{
   c.moveTo(158,176);c.lineTo(178,113);c.quadraticCurveTo(181,104,189,104);c.quadraticCurveTo(197,104,200,113);c.lineTo(216.5,175)
   c.quadraticCurveTo(203,176,199.5,160);c.lineTo(179,160);c.quadraticCurveTo(174,176,158,176);c.closePath();c.moveTo(188.5,122);c.lineTo(196,143);c.lineTo(181.5,143);c.closePath()
  },()=>{
   rect(158,104,60,72,'#7b513c');for(let i=0;i<40;i++)for(let j=0;j<24;j++)rect(158+i*1.5,104+j*3+(i%2),.8,1.9,i%3?'#b88a66':'#4a2c22')
   rect(158,141,29,36,'#4d3530');for(let i=0;i<18;i++)rect(159+i*1.5,141+rand()*12,.8,34,['#8d5a44','#c3a184','#2e2023'][i%3])
   for(let i=0;i<4;i++)rect(158+i*3,150,1.5,26,'#d2c445')
   c.save();c.beginPath();c.rect(191,141,30,40);c.clip();swirl(205,156,16);c.restore()
  })
  cloth(()=>stem(229,17.5),()=>{
   rect(229,104,18,72,'#2c1a20');for(let j=0;j<36;j++)rect(231,104+j*2,2,.9,j%4?'#d9d2cd':'#a23a34')
   rect(235,104,12,28,'#c98434');rect(235,120,12,12,'#9a6a2e');rhombs(235,132,12,46,'#221b16','#bfa23d',9)
  })
  cloth(()=>{
   c.moveTo(261,176);c.lineTo(261,121);c.quadraticCurveTo(261,104,271,104);c.quadraticCurveTo(278,104,283,112);c.lineTo(308.5,148);c.lineTo(308.5,122);c.quadraticCurveTo(309,104,326,104)
   c.lineTo(326,158);c.quadraticCurveTo(326,176,309,176);c.lineTo(279,133);c.lineTo(279,158);c.quadraticCurveTo(279,176,261,176);c.closePath()
  },()=>{
   rhombs(261,104,65,72,'#5c4430','#9b8a74',11);rect(261,104,20,24,'#a88a3e');strand(271,116,10,12,40,['#e0bf62','#2d2418','#cba04b'],3)
   rhombs(261,128,18.5,50,'#1f1a15','#cbb05c',10)
   c.save();c.beginPath();c.rect(288,141,40,40);c.clip();swirl(312,156,18);c.restore()
  })
  spread(132,269,205,'TAKEOUT',23,wine);txt(170,221,'ハインテイクアウト',9.6,ink,74,false)
 })
 // 卓上の献立、212×300。二つの写真で同じと読めた品名と価格だけを字にする。
 area(424,724,212,300,()=>{
  rect(0,0,212,300,milk);rect(0,0,212,11,'#e3a9a5');rect(0,292,212,8,'#e3a9a5')
  txt(25,39,'HAIN',25,wine,46);rect(98,19,90,31,'#efc63b');marks(106,31,72,7,ink);marks(106,43,56,7,ink)
  const row=(x,y,s,p,w)=>{txt(x,y,s,7.6,ink,w);txt(x,y+9,p,7.4,wine);marks(x+24,y+9,w*.7,5)}
  strand(40,76,14,6,18,brown,6);row(64,70,'LUMPIANG BINONDO','¥1200',76);heap(168,76,18,9,20,brown,4)
  for(const [y,s,p,w,k] of [[100,'LECHON BISAYA','¥1900',56,2],[128,'RELLENONG TALONG','¥1600',70,3]]){
   c.save();c.translate(38,y);c.scale(.36,.36);ricePlate(0,0,k);c.restore();row(64,y-3,s,p,w);marks(64,y+14,82,4.6)
  }
  c.save();c.translate(172,112);c.scale(.5,.5);plate(0,0,48,31);strand(0,-2,33,17,50,['#e4bd59','#c9962f'],9);c.restore();txt(148,137,'BAM I GUISADO',6,ink,50)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){c.save();c.translate(28+i*32,169+j*28);c.scale(.48,.48);cup(0,0,['#e9a63a','#8d64b4','#cfa67d','#5a3524','#efc02f','#e08a86','#eadcb9','#dcc3a2','#efc94c','#efe6d3'][i+5*j],1);c.restore()}
  txt(176,158,'¥650',7.4,wine);txt(112,243,'SOFT ICE CREAM',6.6,ink,48);txt(166,243,'¥550',7.4,wine)
  for(const [x,s,p,w] of [[18,'BIBINGKA GALAPONG','¥1800',62],[86,'PALITAW','¥800',28],[132,'HALO-HALO','¥1900',38]]){txt(x,214,s,6.6,ink,w);txt(x,223,p,7,wine)}
  txt(18,243,'JUICES',8.4,ink);txt(52,243,'¥700',7.8,wine)
  for(const [i,k] of ['#ece2d8','#e8b834','#eeb02c','#79bb62'].entries()){c.save();c.translate(36+i*46,250);c.scale(.55,.55);drink(0,0,46,k,k);c.restore();marks(22+i*46,284,30,4.6)}
 })
 // 受取と注文の札。和文の一行目は読めないため、字の並びだけを残す。
 for(const [i,s] of ['CLAIM HERE','ORDER HERE'].entries())area(636,724+150*i,212,150,()=>{
  rect(0,0,212,150,'#e6d9bd');rect(3,3,206,144,milk);rect(3,3,206,69,'#74302b')
  txt(20,52,s,35,'#fff',172)
  marks(38,90,136,13,'#4c3b3a');txt(106,108,'こちら',15,'#4c3b3a',0,false,'center')
  poly('#a5343a',84,114,128,114,106,141)
 })
 // 消毒液の札と、上の紙包みの印字。商標は写さず、色と行だけにする。
 area(848,724,70,90,()=>{rect(0,0,70,90,milk);rect(0,0,70,34,'#3b7fc4');marks(10,22,50,12,'#fff');rect(8,42,54,16,'#79b4dd');marks(8,72,54,6);marks(8,84,40,5)})
 area(918,724,106,90,()=>{rect(0,0,106,90,'#f1f0ee');marks(22,40,62,17,'#4d5257');marks(30,56,46,6,'#8a8f94')})
 const tex=new T.CanvasTexture(el)
 tex.anisotropy=4
 tex.addEventListener('dispose',()=>{el.width=el.height=1})
 return tex
}
const print=(x,y,w,h)=>uv.map(([i,j])=>[(x+1+(w-2)*i)/1024,1-(y+1+(h-2)*(1-j))/1024])

// 窓口は天井と側壁のある凹みの奥にある。反射の行き先が凹みの面か、外の空・木立・舗装かを分ける。
const recess=`
 vec3 recess10(vec2 p,float h,vec3 ray){
  float d=max(night,after);
  float ru=max(.001,dot(ray.xz,vec2(-.210205354,-.977657256))),rv=dot(ray.xz,vec2(-.977657256,.210205354));
  float t=max(0.,22.757-p.x)/ru,y=h+ray.y*t,v=p.y+rv*t,az=atan(rv,ru),el=ray.y;
  float leaf=.5+.5*sin(az*21.+2.*sin(el*13.))*sin(el*27.+2.*sin(az*11.));
  float top=.24+.08*sin(az*6.+1.)+.05*sin(az*15.+.4)+.03*sin(az*37.);
  float tree=1.-smoothstep(top-.1,top+.13,el+.17*leaf);
  vec3 seen=mix(atmosphere(ray),mix(mix(vec3(.13,.18,.085),vec3(.38,.42,.21),leaf),vec3(.045,.05,.045),d),tree);
  seen=mix(mix(vec3(.60,.585,.55),vec3(.13,.115,.10),d),seen,smoothstep(-.05,.02,el));
  float open=(1.-smoothstep(2.88,2.97,y))*smoothstep(16.88,17.02,v)*(1.-smoothstep(23.88,24.02,v));
  return mix(mix(vec3(.55,.55,.53),vec3(.31,.245,.17),d),seen,open);
 }
`
// 引違い窓の二枚と、棚上の包みの透明な袋。
function glazing(light){
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{...light.uniforms},
  vertexShader:'attribute float finish09;varying float part09;\n'+vert.replace('U=uv;','U=uv;part09=finish09;'),
  fragmentShader:varying+air+recess+`
 varying float part09;
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec2 q=P.xz-vec2(202.49118,-55.851433);
  vec2 p=vec2(dot(q,vec2(-.210205354,-.977657256)),dot(q,vec2(-.977657256,.210205354)));
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);
  if(dot(N,eye)<0.)N=-N;
  float c=dot(N,eye),slope=pow(1.-c,5.);
  vec3 seen=recess10(p,P.y,normalize(reflect(-eye,N)));
  vec3 tint=mix(vec3(.24,.285,.26),vec3(.20,.17,.11),max(night,after));
  float a=.10,f=min(.92,2.5*(.04+.96*slope));
  if(part09>.5){
   // 皺の寄った薄い袋。縁と皺だけが白く見える。
   float fold=pow(.5+.5*sin(U.x*52.+5.*sin(P.y*41.)+2.*sin(U.x*19.)),9.);
   tint=vec3(.86,.89,.92)*mix(1.,.5,max(night,after));a=.07+.42*fold+.30*pow(1.-c,2.);f*=.34;
  }
  float cover=1.-(1.-a)*(1.-f);
  gl_FragColor=vec4(haze((tint*a*(1.-f)+seen*f)/cover,P),cover);
 }`})
 mat.forceSinglePass=true
 return mat
}

// 近景でだけ生成。床・吊材・印字・照明は面の種別とUVを分ける。
function finish(light,tex,sign,hain){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
  uniforms:{...light.uniforms,printing09:{value:tex},printing09b:{value:sign},printing09c:{value:hain}},
  vertexShader:'attribute float finish09;varying float part09;\n'+vert.replace('U=uv;', 'U=uv;part09=finish09;'),
  fragmentShader:varying+air+recess+`
 varying float part09;
 uniform float captureFloor;
 uniform sampler2D printing09,printing09b,printing09c;
 float noise09(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float line09(float x,float width){
   float aa=max(.001,fwidth(x));
   return mix(1.-smoothstep(width-aa*.5,width+aa*.5,abs(fract(x)-.5)),2.*width,smoothstep(.4,1.,aa));
 }
 // 協会46秒と来場映像70〜112秒の花の粒。横位置のみ歩行者に追従し、身体検出は行わない。
 float stem09(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;
  return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
 }
 vec3 flowers09(vec3 bg){
  vec2 e=cameraPosition.xz-vec2(202.49118,-55.851433);
  vec2 eye=vec2(dot(e,vec2(-.210205354,-.977657256)),dot(e,vec2(-.977657256,.210205354)))-vec2(8.8,11.4);
  float b=dot(eye,vec2(.54,-.84));
  float reach=dot(eye,vec2(.84,.54));
  if(reach<-.7||reach>6.27||abs(b)>5.8)return bg;
  vec2 st=vec2((U.x-.5)*12.-b,(U.y-.751)*13.55-.17);
  st+=.011*vec2(sin(st.y*44.),cos(st.x*32.));
  vec2 grid=floor(st*22.);
  vec2 dot09=(grid+.5)/22.;
  float n09=noise09(grid);
  dot09+=.074*vec2(sin(grid.y+time*.82),cos(grid.x-time*.86))*(.39+n09);
  dot09.x=abs(dot09.x);
  float d=min(length(dot09-vec2(0.,1.728))-.15,stem09(dot09,vec2(.0,1.423),vec2(.0,.82))-.238);
  d=min(d,stem09(dot09,vec2(.12,1.49),vec2(.473,1.19))-.106);
  d=min(d,stem09(dot09,vec2(.085,.89),vec2(.194,.085))-.102);
  vec3 leaf=mix(vec3(.083,.17,.064),vec3(.48,.681,.138),n09);
  float pink09=smoothstep(1.3,1.61,st.y)+.38*pow(.5+.5*cos(st.y*9.),3.);
  vec3 flower=mix(leaf,mix(vec3(.986,.094,.587),vec3(.996,.739,.237),step(.961,n09)),step(.98,n09+pink09));
  vec2 petal=fract(st*22.)-.5;
  float fleck=1.-smoothstep(.29,.54,length(petal)-.143*cos(5.*atan(petal.x,petal.y)+n09));
  vec3 bud=mix(flower,vec3(1.,.739,.315),1.-smoothstep(.035,.149,length(petal)));
  vec3 dense09=mix(vec3(.16,.106,.105),bud*(.64+.67*noise09(grid.yx)),fleck);
  return mix(bg,dense09,(.72+.28*fleck)*(1.-smoothstep(-.034,.072,d)));
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec2 q=P.xz-vec2(202.49118,-55.851433);
  vec2 p=vec2(dot(q,vec2(-.210205354,-.977657256)),dot(q,vec2(-.977657256,.210205354)));
  vec3 N=normalize(toolNormal),eye=normalize(cameraPosition-P);
  float h=P.y,k=part09,dim=max(night,after);
  float grain=noise09(floor((p+vec2(h*.156,h))*122.));
  float rim=pow(1.-abs(dot(N,eye)),3.);
  vec3 r=col;
  float exitlight=exp(-.33*length((p-vec2(21.13,18.03))*vec2(1.,1.56)));
  float shop=smoothstep(13.,17.8,p.x+.44*(p.y-12.));
  vec3 warm=vec3(1.12,.86,.68);
  float beam=.52+.4*pow(.5+.5*sin(p.x*2.56+p.y*3.1),4.);
  float side=.73+.16*abs(N.y)+.11*abs(N.z);
  if(p.x>15.48&&p.x<21.1)side*=.83+.17*pow(.5+.5*sin(p.y*2.19),2.);
  if(k<.5){
    r*=side*(.96+.075*grain);
    r+=.09*rim*r;
  }else if(k<1.5){
    float u=p.x+p.y;
    float seam=line09((u+.002)*4.5,.012);
    float wood=.036*sin(74.*u+2.*sin(u*13.+.6*h))+.12*grain+.019*sin(311.*u);
    float light09=.52+.48*pow(.5+.5*sin(u*4.16),3.);
    side*=.7+.27*light09+.12*cos(h*1.97);
    if(h>3.2)side*=.87;
    if(h>7.85&&abs(N.y)>.87){
     float pipe09=max(line09((p.x-.64)/1.63,.044),line09((p.y-1.24)/1.57,.047));
     side*=(.74+.53*beam)*(1.-.53*pipe09);
    }
    if(p.x>20.21)side+=.16*light09;
    r*=side*(.87+wood-.26*seam)*(.84+beam*.37+.48*exitlight)*(1.-.35*exp(-3.*h));
  }else if(k<2.5){
    float tile=max(line09(p.x*.89,.0025),line09(p.y*.89,.0025));
    float shafts=pow(.5+.5*cos(p.x*1.32-p.y*2.61),8.);
    float across09=abs(.54*(p.x-8.8)-.84*(p.y-11.4));
    float taper09=smoothstep(2.8,6.,p.x)*(1.-smoothstep(9.8,11.88,p.x));
    float rail09=abs(p.y-.57*p.x-3.85);
    float mat09=abs(p.y-.328*p.x-12.31);
    float cover09=max(exp(-4.*mat09),exp(-4.*rail09))*taper09;
    float pattern09=smoothstep(.18,.3,abs(fract(p.x*.42+p.y*.17)-.5));
    float pool=pow(.5+.5*cos(p.x*2.1+p.y*.61),2.);
    float a=dot(p-vec2(8.8,11.4),vec2(.84,.54));
    float b=dot(p-vec2(8.8,11.4),vec2(.54,-.84));
    float dance=exp(-.215*pow(abs(a-4.48+.02024*(b+1.04)*(b+1.04)),2.))*(1.-smoothstep(4.8,6.6,abs(b)));
    r=mix(vec3(.134,.105,.167)+vec3(.099,.071,.121)*shafts+vec3(.124,.066,.061)*pool,vec3(.685,.57,.46)*(.88+.22*beam),shop);
    r+=vec3(.26,.175,.204)*taper09*(.82+.19*pattern09)*exp(-across09*.35);
    r*=1.-.70*cover09;
    r+=vec3(.425,.32,.24)*dance+vec3(.12,.267,.291)*dance*rim;
    r+=vec3(.085,.196,.167)*smoothstep(4.8,6.67,a)*dance;
    float strands09=abs(fract(p.y*.925+p.x*.61)-.5);
    r+=vec3(.17,.135,.156)*exp(-32.*strands09)*exp(-.43*abs(a))*(1.-shop);
    if(p.y<5.71&&p.x<12.4){
     vec2 ray09=p-vec2(6.2,2.23);
     float flash09=pow(.5+.5*cos(atan(ray09.y,ray09.x)*71.+.46*sin(3.*p.x)),8.);
     float slat09=line09(31.*p.x,.117)+line09(23.*p.y,.131);
     r=vec3(.343,.257,.181)*(.74-.096*slat09+.175*grain);
     r+=vec3(.43,.167,.056)*exp(-2.1*max(0.,p.y-2.38))*exp(-.45*abs(p.x-6.2));
     r+=vec3(.154,.192,.241)*(.18+flash09)*pow(noise09(floor(p*38.)),3.);
    }
    r=r*(.95+.09*grain-.31*tile)+mix(vec3(.4,.48,.52),vec3(.19,.112,.069),dim)*exitlight;
    float edge=abs(p.x-18.42)-.68;
    r*=1.-.54*exp(-4.*max(0.,max(edge,abs(p.y-13.54)-2.42)));
    if(p.x>15.46&&p.y>8.5){
     float strip09=exp(-1.49*abs(p.x-19.55));
     float floor09=max(0.,min(p.y-10.48,16.65-p.y));
     r*=1.-.46*exp(-4.*abs(p.x-20.54))*smoothstep(0.,.3,floor09);
     r+=vec3(.289,.24,.199)*strip09*(.41+.54*rim+.12*cos(9.52*p.y));
    }
  }else if(k<3.5){
    float f=noise09(floor(vec2(U.x*8.,U.y*165.)));
    float l=pow(.5+.5*cos(p.x*4.+p.y*3.+h*1.7),3.);
    float fold09=.5+.5*cos(U.x*6.283+.59*sin(h*.85));
    float lit09=.48+.36*l+.29*rim+.13*f;
    r*=(.52+.54*fold09)*lit09*(.66+.34*smoothstep(.19,2.6,h));
    r+=vec3(.77,.88,1.)*smoothstep(.914,1.,f)*(.32+.95*l);
    vec2 lamp09=p-vec2(6.71,2.49);
    float glint09=pow(.5+.5*cos((p.x+p.y)*45.7+.63*h),6.);
    float flare09=noise09(floor(vec2(U.x*11.,U.y*282.)));
    vec3 splash09=mix(vec3(1.11,.436,.084),vec3(.12,.49,.811),smoothstep(.07,.93,.5+.5*sin(time*.17+p.y*.71)));
    r+=splash09*exp(-.58*length(lamp09))*(.3+fold09);
    r+=vec3(.58,.68,.704)*glint09*step(.953,flare09);
    r+=splash09*glint09*.19;
    r*=.79+.29*smoothstep(.4,2.9,h);
  }else if(k<6.5){
    vec3 t=texture2D(printing09,U).rgb;
    if(k<4.5){
      r=t*col*(.94+.08*grain);
      if(p.y>2.46&&p.y<2.53&&p.x>4.2&&p.x<7.88){
        float bulb09=exp(-1.04*length((vec2(p.x,h)-vec2(6.42,3.12))*vec2(1.,1.18)));
        float warmth09=.55+.45*sin(.17*time+1.82);
        vec3 lamp09=mix(vec3(.17,.393,.819),vec3(1.,.411,.087),warmth09);
        r*=.75+.485*bulb09;
        r+=bulb09*lamp09*(.41+.139*cos(32.*p.x+.041*h));
        r+=vec3(.33,.28,.18)*pow(grain,8.)*bulb09;
      }
      if(p.x<15.7&&p.y>5.8)r*=vec3(.92,.78,.89)*(.72+.48*exp(-abs(h-2.26)*1.21));
    }else if(k<5.5){
      float thread=.09*line09(h*95.,.16)+.105*line09((p.x+p.y)*126.,.12);
      float tuft09=noise09(floor(U*vec2(544.,871.)));
      float fade09=.58+.29*pow(.5+.5*sin(h*1.51+p.x*2.+p.y*.61),2.);
      float pin09=1.-.29*smoothstep(2.79,5.4,h)-.18*(1.-smoothstep(.36,1.06,h));
      vec2 texel09=vec2(.00084,.00076);
      vec3 weft09=texture2D(printing09,U+texel09).rgb;
      vec3 warp09=texture2D(printing09,U-texel09).rgb;
      float emboss09=dot(weft09-warp09,vec3(.21,.59,.20));
      float stripe09=.61+.39*pow(.5+.5*cos(h*4.6+p.y*1.37+time*.33),3.);
      float pool09=exp(-.77*abs(h-2.87-.93*sin(1.84*p.x+.34*time)));
      r=t*(.78+thread+.16*grain+.27*beam+.23*tuft09)*fade09*pin09;
      r*=1.+.48*emboss09+.23*pool09+.18*stripe09;
      r+=vec3(.045,.016,.08)*h*.12;
    }else{
      float surf09=1.-smoothstep(.791,.854,U.y);
      vec2 wave09=vec2(sin(U.y*436.+time*1.9),cos(U.x*81.+time*1.62)+sin(U.y*113.+time*.74));
      vec2 at09=U+surf09*vec2(.0019,.0011)*wave09;
      vec3 sea09=texture2D(printing09,clamp(at09,vec2(.002,.751),vec2(.998,.998))).rgb;
      r=flowers09(pow(sea09,vec3(1.27,1.15,1.08))*.99);
      r+=vec3(.014,.035,.033)*sin((U.x+U.y)*260.+time*1.9)*surf09;
    }
  }else if(k<7.5){
    // 入口上方映像の深紅の緯糸。協会の18秒、cat の薄暮写真。
    float x=U.x,y=U.y;
    float row=y+.72*x+.028*sin(9.*x)+.037*sin(time*.47);
    float drift09=.018*sin(3.9*x-2.4*y+time*.75);
    float filament09=noise09(floor(vec2((row+drift09)*204.,0.)));
    float glow09=exp(-4.2*abs(x-.42+.18*y));
    float bias=x-.73*y+.032*sin(8.*y)+.067*sin(time*.375);
    float high09=noise09(floor(vec2(row*450.,1.)));
    float strands=line09(row*19.,.09);
    float warp=line09(row*12.,.245);
    float bundle=line09(36.*row+2.*x,.23);
    float red=smoothstep(.11,.61,.5+.5*sin(37.*row+time*.67+x*4.));
    r=mix(vec3(.122,.045,.07),vec3(1.22,.061,.15),warp*red);
    r+=vec3(.67,.26,.12)*bundle*red+.042*grain;
    r*=(.48+1.08*dim)*(.49+.86*high09);
    float run09=sin(.9*time+13.*x-7.*y)*.5+.5;
    float pick09=line09(bias*12.,.103)*.66+line09(bias*28.,.032);
    float split09=.21+.79*smoothstep(.23,.77,run09+.16*grain);
    r*=.42+.85*split09;
    float spark09=.28+.83*smoothstep(.36,.88,.5+.5*sin(14.*bias+4.*row+time*.28));
    r+=vec3(1.14,.712,.527)*(pick09*(1.21-.87*split09)+strands*split09)*dim*spark09;
    r*=.32+.725*filament09+.42*glow09;
    r+=vec3(.997,.192,.124)*line09((row+drift09)*108.,.078)*glow09;
    r=mix(r,vec3(.324,.273,.26),.56*(1.-dim));
  }else if(k<8.5){
    // 1_09・0_12。細い縦縞、幾何柄の濃紺の帯、紅色の菱と黄土の端布。
    float f09=fract((p.x-7.085)*.91);
    float idx09=floor((p.x-7.085)*.91);
    float che09=abs(fract(h*4.35)-.5);
    vec3 copper09=mix(vec3(.27,.097,.064),vec3(.861,.418,.079),step(.5,fract(idx09*.5)));
    r=mix(copper09,vec3(.583,.16,.113),step(.174,f09));
    if(f09>.225&&f09<.358||f09>.764&&f09<.839){
     float v09=fract((p.x-7.085)*7.02);
     float tri09=step(.484,v09+che09);
     r=mix(vec3(.079,.10,.156),vec3(.726,.198,.134),tri09*step(.49,fract(h*2.175)));
     r=mix(r,vec3(.153,.389,.329),step(.48,che09+abs(v09-.5))*step(.5,fract(h*4.35)));
     r+=vec3(.365,.284,.162)*line09(v09+che09,.073);
    }else if(f09>.41&&f09<.589||f09>.919){
     r=mix(vec3(.818,.081,.077),vec3(.927,.292,.174),step(.51,fract(5.57*f09+che09)));
     r+=vec3(.41,.285,.146)*line09(f09*10.+che09*1.6,.063);
    }else{
     r=mix(r,vec3(.125,.165,.236),line09(f09*23.,.121));
     r+=vec3(.502,.351,.253)*line09(f09*33.,.146);
    }
    r*=(.78+.10*grain+.12*line09(h*116.,.24))*(.83+.21*cos(103.*p.x));
    r+=vec3(.168,.178,.212)*rim;
    if(p.y>5.53)r*=.225;
  }else if(k<9.5){
    float basket=abs(fract(h*4.5)-.5);
    float pick=line09((p.x+p.y)*43.+basket*4.,.21);
    r*=side*(.81+.22*pick+.15*grain)*(.77+.27*pow(.5+.5*cos(p.y*6.52),2.));
    if(p.x<15.72&&p.x>13.6&&p.y>16.3&&p.y<19.4){
      float amber09=exp(-.94*abs(h-3.86)-.36*abs(p.y-18.));
      r+=vec3(.45,.085,.031)*amber09;
    }
  }else if(k<10.5){
    r*=1.79;
  }else if(k<11.5){
    // 3-19、3-20。濃茶の地に生成りの絣。U は枠の左下からの距離、色の欄は柄の種類とずれ。
    float fine11=1.-smoothstep(.3,1.,fwidth(U.x*340.)),wide11=1.-smoothstep(.22,.62,fwidth(U.x*13.));
    float thread11=floor(U.x*340.),group11=floor(U.x*121.);
    float slip11=(noise09(vec2(thread11,7.+col.g*31.))-.5)*fine11+(noise09(vec2(group11,3.+col.g*17.))-.5)*1.3*wide11;
    float type11=floor(col.r+.5),pitch11=type11>2.5?.052:type11>.5?.047:.083;
    float side11=abs(fract(U.x/pitch11+col.g)-.5)*2.;
    float at11=U.y+(type11>2.5?.009:.026)*slip11,web11,core11=0.;
    if(type11<.5){
     // 矢羽が縦に重なる柄。
     float bow11=fract((at11+.074*side11)/.163+col.g);
     web11=max(smoothstep(.0,.16,bow11)*(1.-smoothstep(.33,.58,bow11)),.85*(1.-smoothstep(.05,.21,side11)));
     core11=smoothstep(.72,.95,side11)*step(.6,bow11);
    }else if(type11<1.5){
     // 横に並ぶ紡錘形と、その芯の赤茶。
     float lens11=abs(fract(at11/.112+col.g)-.5)*2.;
     float eye11=side11*side11*1.15+lens11*lens11*1.45;
     web11=smoothstep(.46,.80,eye11);core11=1.-smoothstep(.05,.13,side11*side11+lens11*lens11*.7);
    }else if(type11<2.5){
     // 長い炎形に赤茶の筋が混じる柄。
     float flame11=fract((at11+.045*side11*sin(U.x*31.))/.235+.37*floor(U.x/.047+col.g));
     web11=1.-smoothstep(-.20,.17,side11-.80*sin(3.14159*flame11)+.22);
     web11=max(web11*(1.-.62*(1.-smoothstep(.06,.20,side11))),.7*smoothstep(.86,.97,side11));core11=1.-smoothstep(.0,.17,side11);
    }else{
     // 棚下。細長い鋸の歯。二枚目と三枚目は暗く沈む。
     float tooth11=fract(at11/.25+col.g);
     web11=1.-smoothstep(-.16,.12,side11-1.05*(1.-tooth11));
    }
    float streak11=noise09(vec2(thread11,floor(at11*41.)));
    web11=mix(web11,1.-web11,.30*fine11*step(.72,streak11));
    // 糸を束ねて染めた跡。縁が縦に途切れる。
    float tie11=noise09(vec2(floor(U.x*203.)+col.g*97.,floor(at11*27.)));
    web11=mix(.42,smoothstep(.22,.78,web11*.72+.50*(tie11-.5)*(1.-smoothstep(.35,1.1,fwidth(U.x*203.)))+.14),wide11);
    vec3 ground11=mix(vec3(.345,.215,.170),vec3(.17,.125,.115),step(2.5,type11)),pale11=vec3(.72,.605,.425);
    if(col.b>.5){
     float cloud11=.5+.5*sin(U.x*17.+2.3*sin(U.y*9.+col.b))*sin(U.y*13.+col.b*2.);
     pale11=mix(vec3(.43,.33,.24),vec3(.52,.42,.29),cloud11);ground11=mix(vec3(.10,.09,.125),vec3(.205,.115,.09),cloud11);web11*=col.b>1.5?.42:.62;
    }
    r=mix(ground11,pale11,web11);
    r=mix(r,vec3(.50,.20,.125),.42*sat(core11)*(1.-.5*web11)*wide11);
    r*=.90+.16*fine11*(noise09(floor(U*vec2(340.,620.)))-.5);
    if(h<.905)r*=.93-.42*exp(-9.*(.905-h));
    else r*=1.-.24*(1.-smoothstep(.0,.13,max(abs(p.y-20.38)-.80,abs(h-1.58)-.29)));
    r*=mix(vec3(1.),vec3(.50,.41,.30),dim);
    // 布の前の透明板。
    vec3 out11=faceforward(N,-eye,N);
    float sheen11=.05+.86*pow(1.-abs(dot(N,eye)),4.4);
    r=mix(r,recess10(p,h,normalize(reflect(-eye,out11))),sheen11);
  }else if(k<12.5){
    r=mix(vec3(.60,.585,.56),vec3(.234,.168,.114),dim)*(.89+.18*grain);
    r+=vec3(.39,.172,.086)*exp(-abs(p.x-10.56)*.34-abs(p.y)*.35)*dim;
    r+=vec3(.43,.28,.176)*exitlight;
    r*=1.-.18*max(line09(p.x*2.,.005),line09(p.y*2.,.005));
  }else if(k<13.5){
    r*=vec3(.85,.92,1.)*(.84+.25*grain)+rim*.26;
    if(h<.704&&p.y<0.)r*=(1.-.58*dim)*(.832+.194*abs(N.y));
  }else if(k<14.5){
    float alpha09=texture2D(printing09,U).a;
    if(alpha09<.34)discard;
    r=vec3(.44,.324,.257)*(.94-.379*alpha09);
  }else if(k<18.5){
    // 織布、籠、編み扇。1_13・3_09で見える細い縞と、角を折った山形の帯を区別する。
    float weft09=line09(h*105.,.143);
    float warp09=line09((p.x+p.y)*121.,.139);
    float fine09=.71+.19*weft09+.18*warp09+.16*grain;
    if(k>17.5){
      float braid09=length(U-vec2(.5,.13));
      float polar09=atan(U.x-.5,U.y-.13);
      float rim09=line09(braid09*26.+polar09*2.,.19);
      float rib09=line09(polar09*8.+1.33*braid09,.216);
      r*=.58+.24*rim09+.28*rib09+.31*U.y;
    }else if(k>16.5){
      float coil09=p.y*1.92;
      float shift09=abs(fract(p.x*8.)-.5);
      float slant09=fract(coil09+shift09*.326);
      float repeat09=fract(coil09);
      vec3 ribbon09=mix(vec3(.88,.56,.215),vec3(.09,.252,.224),step(.53,slant09));
      if(repeat09>.69){
       r=mix(vec3(.51,.028,.11),vec3(.116,.147,.276),line09(coil09*14.,.247));
       r+=vec3(.67,.52,.318)*line09(coil09*31.,.189);
      }else{
       r=mix(vec3(.56,.086,.103),ribbon09,line09(slant09*4.,.331));
       r+=vec3(.549,.313,.242)*line09(slant09*7.,.154);
      }
    }else if(k<15.5){
      vec2 dia09=abs(fract(vec2((p.x-18.42)*2.56,(h-.537)*2.41))-.5);
      r=mix(vec3(.89,.682,.301),vec3(.537,.095,.191),step(.512,dia09.x+dia09.y));
    }
    r*=fine09*(.62+.37*abs(dot(N,normalize(vec3(.4,1.,-.16)))));
    r+=vec3(.32,.19,.082)*rim;
  }else if(k<19.5){
    // 3-10、308秒。節のある明るい縦張りの板と柱。
    float x19=(p.x+p.y)*8.1;
    float id19=floor(x19);
    float n19=noise09(vec2(id19,3.));
    float cell19=h*1.25+n19*7.;
    vec2 knot19=vec2(fract(x19)-.5-.34*(n19-.5),(fract(cell19)-.5)*5.6);
    float ring19=length(knot19*vec2(1.,1.3));
    float has19=step(.5,noise09(vec2(id19,floor(cell19))));
    float grain19=.5+.5*sin(6.283*(x19*4.6+.8*sin(h*2.1+n19*20.)+has19*.3/(ring19+.16)));
    r*=(.78+.26*n19)*(.89+.13*grain19+.05*grain)*(1.-.34*line09(x19+.5,.016));
    r=mix(r,vec3(.23,.105,.045),.82*has19*(1.-smoothstep(.055,.13,ring19)));
    float wash19=exp(-.42*abs(h-2.05));
    r*=.5+.42*wash19+.19*pow(.5+.5*cos(9.52*(p.y-11.9)),2.)*wash19*step(11.6,p.y);
    r*=1.-.34*step(3.5,h);
    r+=mix(vec3(.12,.15,.16),vec3(.03,.017,.01),dim)*exitlight;
  }else if(k<20.5){
    // 5-08、248秒。映像の上と脇を囲む黒い襞幕。
    float w20=U.x*5.6+.31*sin(U.x*2.3)+.08*sin(h*1.4+U.x*3.);
    float fold20=.5+.5*cos(6.283*w20);
    r=vec3(.021,.017,.021)+vec3(.052,.041,.045)*pow(fold20,3.);
    r+=vec3(.05,.017,.012)*pow(fold20,6.)*exp(-.55*h);
    r+=vec3(.02,.036,.045)*pow(fold20,5.)*exp(-1.3*abs(h-3.9));
  }else if(k<21.5){
    // 3-12。目地で割り付けた赤みのある合板。高さ2.58 m と4.09 m で継ぐ。
    float s21=U.x/.747;
    float seam21=max(line09(s21,.0065),max(1.-smoothstep(.004,.012,abs(h-2.58)),1.-smoothstep(.004,.012,abs(h-4.09))));
    float id21=floor(s21+.5)+17.*step(2.58,h)+31.*step(4.09,h);
    float n21=noise09(vec2(id21,5.));
    float streak21=.5+.5*sin(U.x*57.+3.2*sin(h*1.6+n21*9.)+4.*n21);
    float fine21=noise09(floor(vec2(U.x*190.,h*5.)));
    r*=(.76+.11*streak21+.12*fine21+.13*n21)*(1.-.5*seam21);
    r*=.63+.44*exp(-.5*abs(h-2.1))+.17*pow(.5+.5*cos(U.x*2.05+1.1),2.)*exp(-.45*abs(h-3.3));
    float cove21=max(smoothstep(19.35,20.2,p.y)*step(p.x,15.3),0.);
    r=mix(r,r*vec3(1.16,.56,.37),.72*cove21);
    r+=mix(vec3(.05,.08,.1),vec3(.015,.008,.004),dim)*exitlight*step(15.4,p.x);
    r*=1.-.32*exp(-5.*max(0.,h-.14));
  }else if(k<22.5){
    // 5-01、3-14。細い籐を縦に並べ、約27 cmごとに横の籐で縛る。隙間は背後まで抜く。
    float cane22=U.x*25.,aa22=fwidth(cane22);
    float across22=abs(fract(cane22)-.5);
    float tie22=1.-smoothstep(.016,.034,abs(fract(U.y*3.7)-.5));
    float inner22=step(abs(U.x-.5),.476);
    if(across22>.345&&inner22>.5&&tie22<.5&&aa22<.62)discard;
    float round22=sqrt(max(0.,1.-3.7*across22*across22));
    float vein22=noise09(floor(vec2(cane22,U.y*8.)));
    r*=(.34+.68*round22)*(.84+.24*vein22);
    r=mix(r,vec3(.76,.6,.4),.62*tie22*inner22);
    r=mix(r,r*.7,smoothstep(.45,1.,aa22));
    r*=.52+.36*abs(N.y)+.34*smoothstep(1.2,4.4,h)+.12*abs(N.x);
    float red22=exp(-.8*abs(h-3.95))*smoothstep(13.1,14.5,p.x)+.5*smoothstep(19.6,20.6,p.y);
    r=mix(r,r*vec3(1.3,.55,.36)+vec3(.09,.012,.004),.62*sat(red22));
  }else if(k<23.5){
    vec3 t23=texture2D(printing09b,U).rgb;
    r=t23*col*(.95+.06*grain)*(.74+.2*exp(-.5*abs(h-2.2))+.1*abs(N.y));
    r*=mix(vec3(1.),vec3(.88,.77,.74),step(p.x,12.));
  }else if(k<24.5){
    // 床の刷り。遠くでは平均した濃さへ寄せ、線がちらつかないようにする。
    float a24=texture2D(printing09b,U).a;
    if(a24<.15)discard;
    r=mix(vec3(.4,.292,.246),vec3(.112,.05,.036),smoothstep(.15,.72,a24));
    r*=.86+.16*noise09(floor(p*31.));
  }else if(k<25.5){
    float drift25=.018*sin(time*.21+U.y*5.);
    r=texture2D(printing09b,U+vec2(drift25*.24,0.)).rgb*col*1.18;
  }else if(k<26.5){
    // 5-01。中心から同心円に編んだ敷物。首の部分も円の続きで編む。
    float d26=length(p-vec2(13.7,19.2));
    float row26=d26*31.;
    float step26=noise09(floor(vec2(row26,atan(p.y-19.2,p.x-13.7)*d26*21.)));
    r*=.7+.22*step26+.17*line09(row26,.2)+.06*grain;
    float pool26=exp(-1.05*length((p-vec2(13.35,18.75))*vec2(1.,1.15)));
    r*=.5+.86*pool26;
    r=mix(r,r*vec3(1.4,.56,.3),.5*smoothstep(13.9,14.7,p.x)*smoothstep(17.,18.2,p.y));
  }else if(k<27.5){
    // 3-12、3-10。木毛を固めた軒裏と腰壁。細かい繊維の陰影。
    vec2 at27=p+vec2(h*.7,h*1.3);
    float chip27=.55*noise09(floor(at27*88.))+.45*noise09(floor(at27*33.));
    float under27=step(h,3.09);
    r*=.72+.4*chip27;
    r*=mix(.6,.66+.62*exp(-2.4*abs(p.x-19.49)),under27);
    r+=mix(vec3(.1,.18,.22),vec3(.02,.013,.009),dim)*exp(-.42*length(p-vec2(20.7,18.2)))*under27;
  }else if(k<28.5){
    // 353秒の引戸下半分。曇りガラスに外の明るさが回る。
    r=mix(vec3(.66,.88,.87),vec3(.16,.195,.2),dim)*(.93+.1*grain)*(.8+.25*smoothstep(.1,.95,h))+.12*rim;
  }else if(k<29.5){
    // 籐の敷物、円筒の腰掛け。糸の畝を一方向に並べる。
    float row29=U.x*43.;
    r*=.62+.36*line09(row29,.24)+.17*noise09(floor(vec2(row29,U.y*26.)))+.05*grain;
    r*=.76+.25*abs(N.y)+.1*abs(N.x);
  }else{
    // 販売窓口。凹みの中なので、開いた正面を向く面ほど明るい。
    vec3 out10=faceforward(N,-eye,N);
    float front10=dot(out10.xz,vec2(-.210205354,-.977657256));
    float lit10=(.80+.13*front10+.09*out10.y)*(1.-.10*smoothstep(1.9,2.95,h));
    vec3 bulb10=mix(vec3(1.),vec3(.60,.49,.35)*(.74+.42*exp(-1.1*length(vec3((p.x-21.2)*.8,h-2.,max(0.,abs(p.y-22.86)-1.1))))),dim);
    vec2 skin10=vec2(p.x+p.y,h);
    // 共通の grain は鉛直面で斜めの縞になるため、縦横に揃えて使い、遠くでは平らにする。
    float dust10=mix(noise09(floor(skin10*181.)),.5,smoothstep(.3,1.,fwidth(skin10.x*181.)+fwidth(h*181.)));
    if(k<30.5){
      // 亜鉛めっきの鋼。数ミリの結晶のむらと、斜めから見たときの鈍い照り。
      float near10=1.-smoothstep(.3,1.,fwidth(skin10.x*250.)+fwidth(h*250.));
      float flake10=noise09(floor(skin10*vec2(231.,263.)+.8*sin(skin10.yx*97.)))-.5;
      float cloud10=sin(skin10.x*9.+2.*sin(h*7.))*sin(h*11.+1.7*sin(skin10.x*5.));
      r*=lit10*(1.+.075*flake10*near10+.028*cloud10);
      r=mix(r*bulb10,recess10(p,h,normalize(reflect(-eye,out10))),.06+.34*pow(1.-abs(dot(N,eye)),4.));
    }else if(k<31.5){
      // 店名と献立の板。白い紙の前の透明板に、木立と空が薄く重なる。
      r=texture2D(printing09c,U).rgb*(.985+.012*dust10)*lit10*1.09*bulb10;
      r=mix(r,recess10(p,h,normalize(reflect(-eye,out10))),.075+.85*pow(1.-abs(dot(N,eye)),4.6));
    }else if(k<32.5){
      // 塗装した金属板、窓枠、紙。端壁と天井だけに写真で見える継ぎ目を引く。
      r*=lit10*(.985+.03*dust10);
      float gap10=9.;
      if(p.y>23.94&&p.x>21.2){gap10=min(abs(h-1.685),abs(h-.473));if(h>1.685)gap10=min(gap10,abs(p.x-21.438));}
      if(h>2.932)gap10=min(gap10,abs(p.x-21.57));
      float edge10=max(.0012,fwidth(gap10));
      r*=1.-.34*(1.-smoothstep(.0015,.0015+edge10,gap10))*min(1.,.004/edge10);
      r*=bulb10;
    }else if(k<33.5){
      // 壁際の砕石。1.6 cmほどの粒の境を暗くする。
      vec2 rock33=p*61.,cell33=floor(rock33);
      float a33=9.,b33=9.,id33=0.;
      for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){
       vec2 at33=cell33+vec2(float(i),float(j));
       vec2 gap33=at33+.16+.68*vec2(noise09(at33),noise09(at33+41.))-rock33;
       float d33=dot(gap33,gap33);
       if(d33<a33){b33=a33;a33=d33;id33=noise09(at33+7.);}else b33=min(b33,d33);
      }
      float soft33=smoothstep(.35,1.1,fwidth(rock33.x)+fwidth(rock33.y));
      r*=mix((.62+.62*id33)*smoothstep(.0,.30,sqrt(b33)-sqrt(a33))*(1.12-.45*a33),.72,soft33)*bulb10;
    }else if(k<34.5){
      // 窓下の淡い木の横板。
      float grain34=.5+.5*sin(h*330.+3.*sin(p.y*2.7+h*21.)+1.4*sin(p.y*9.));
      float away34=1.-smoothstep(.4,1.2,fwidth(h*330.)/3.14);
      r*=lit10*(.93+.10*grain34*away34)*(1.-.4*line09((h-.93)/.085+.5,.012))*bulb10;
    }else if(k<35.5){
      r=texture2D(printing09c,U).rgb*(.975+.02*dust10)*lit10*1.05*bulb10;
    }else if(k<36.5){
      // 白い樹脂の置き灯。滑らかな面の向きは色の欄に持たせ、点灯は写真から決めない。
      vec3 skin36=normalize(col);
      float open36=dot(skin36.xz,vec2(-.210205354,-.977657256));
      r=vec3(.90,.92,.955)*(.79+.15*open36+.14*skin36.y)*(1.-.11*pow(1.-abs(dot(skin36,eye)),2.));
      r*=.80+.20*smoothstep(.1,.95,h);
      r*=bulb10;
    }else{
      // 窓の中。昼は薄暗く、夜は 0-14、0-15 のとおり開口がクリーム色に明るい。
      r*=mix(.26+.14*smoothstep(20.3,21.1,p.x),1.24,dim)*mix(vec3(1.),vec3(1.12,.97,.72),dim)*(.96+.04*dust10);
    }
  }
  if(p.x>17.61&&p.x<21.08&&p.y>10.28&&p.y<16.96&&h>.42&&h<3.1&&k<9.5){
   float pool09=.5+.5*cos((p.y-6.2)*9.52);
   float lit09=exp(-1.34*abs(p.x-19.71));
   r*=vec3(.984,.93,.884)*(.85+.27*lit09+.4*pool09*lit09);
   if(p.x<19.09&&h<.925)r*=.55+.4*smoothstep(.0,.41,.94-h);
   r+=vec3(.174,.128,.067)*lit09*pow(pool09,3.);
  }
  gl_FragColor=vec4(haze(max(r,vec3(.0)),P),1.);
 }`})
 mat.addEventListener('dispose',()=>{tex.dispose();sign.dispose();hain.dispose()})
 return mat
}
const dark=[.046,.038,.052],silver=[.56,.552,.52],paper=[.953,.848,.71],wood=[.66,.375,.183],oak=[.425,.225,.116],black=[.018,.014,.023]
const red=[.675,.064,.059],gold=[.895,.598,.23],rose=[.932,.345,.326],blue=[.087,.26,.57],green=[.235,.48,.22]
const white=[1,1,1],tau=2*Math.PI
const uv=[[0,0],[1,0],[1,1],[0,1]]
const tile=(x,y,w,h)=>uv.map(([i,j])=>[(x+2+(w-4)*i)/1536,1-(y+2+(h-4)*(1-j))/1536])
function parts(){
 const pos=[],col=[],idx=[],uvs=[],kind=[]
 function face(points,color,k=0,coords=uv){
  const start=pos.length/3
  for(let j=0;j<points.length;j++){
   pos.push(...xyz(...points[j]));col.push(...(color[0].length?color[j]:color));kind.push(k);uvs.push(...(coords[j]||uv[0]))
   if(j>=2)idx.push(start,start+j-1,start+j)
  }
 }
 const panel=([u,v],[s,t],y,h,color,k=0,coords)=>face([[u,y,v],[s,y,t],[s,h,t],[u,h,v]],color,k,coords)
 const top=(x,z,y,w,d,color,k=0)=>face([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],color,k)
 function box(x,z,y,w,d,h,color,k=0){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
  panel([a,c],[b,c],y,y+h,color,k);panel([b,c],[b,e],y,y+h,color,k)
  panel([b,e],[a,e],y,y+h,color,k);panel([a,e],[a,c],y,y+h,color,k)
  top(x,z,y+h,w,d,color,k);top(x,z,y,w,d,color,k)
 }
 function profile(x,z,levels,color,k=0,count=10,ratio=1){
  const at=(i,[y,r])=>[x+r*Math.cos(tau*i/count),y,z+r*ratio*Math.sin(tau*i/count)]
  for(let j=1;j<levels.length;j++)for(let i=0;i<count;i++){
   const a=levels[j-1],b=levels[j]
   face([at(i,a),at(i+1,a),at(i+1,b),at(i,b)],color,k)
  }
 }
 // 傾いた丸棒と、三方向の半幅で決まる板。
 function rod(a,b,r,color,k=0,n=6){
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  const size=(p,s)=>{const m=s/Math.hypot(...p);return p.map(v=>v*m)}
  const p=size(cross(d,Math.abs(d[1])>.9*l?[1,0,0]:[0,1,0]),r),q=size(cross(d,p),r)
  const at=(o,i)=>{const c=Math.cos(tau*i/n),s=Math.sin(tau*i/n);return [0,1,2].map(j=>o[j]+p[j]*c+q[j]*s)}
  for(let i=0;i<n;i++)face([at(a,i),at(a,i+1),at(b,i+1),at(b,i)],color,k)
  if(r>.009)for(const o of [a,b])face(Array.from({length:n},(_,i)=>at(o,i)),color,k)
 }
 function slab(o,p,q,r,color,k=0){
  const at=(a,b,c)=>[0,1,2].map(j=>o[j]+p[j]*a+q[j]*b+r[j]*c)
  for(const s of [-1,1]){
   face([at(-1,s,-1),at(1,s,-1),at(1,s,1),at(-1,s,1)],color,k)
   face([at(s,-1,-1),at(s,1,-1),at(s,1,1),at(s,-1,1)],color,k)
   face([at(-1,-1,s),at(1,-1,s),at(1,1,s),at(-1,1,s)],color,k)
  }
 }
 const pole=(x,z,y,h,r,col,k=0)=>profile(x,z,[[y,r],[h,r],[h,0]],col,k,7)
 function build(mat,name){
  const g=new T.BufferGeometry()
  for(const [a,f,n] of [['position',pos,3],['color',col,3],['uv',uvs,2],['finish09',kind,1]])g.setAttribute(a,new T.Float32BufferAttribute(f,n))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='P09 '+name;m.userData.group=14
  return m
 }
 return {face,panel,box,top,profile,pole,rod,slab,build}
}
function forecourt({face,panel,box,top,pole,profile}){
 // 協会 Hikari-10、両脇の鉢・入口中央の3条・帯柱。入場時なので仮閉鎖の横断帯は張らない。
 top(10.565,-4.222,.013,7.01,5.444,[.719,.699,.67],12)
 for(const u of [7.05,14.08])box(u,-4.26,-.014,.049,5.496,.043,silver)
 for(const u of [10.473,10.566,10.659]){
  for(let j=0;j<12;j++)box(u,-6.28+j*.414,.013,.028,.383,.006,[.906,.663,.176])
  face([[u-.014,.018,-1.5],[u+.014,.018,-1.5],[u+.014,.087,0],[u-.014,.087,0]],gold)
 }
 for(const x of [8.09,12.92]){
  for(const z of [-4.91,-3.08,-1.41]){
   profile(x,z,[[.013,.168],[.035,.169],[.066,.032],[.92,.032],[.926,.05],[1.012,.05],[1.017,0]],dark)
  }
  panel([x,-4.91],[x,-1.41],.927,.992,dark)
 }
 // 協会動画3秒の右手前の鉢口に白い小石。既成の61鉢と稈は追加しない。
 for(let j=1;j<=7;j++){
  const [x,z]=local(203.03732+2*.787743+j*.166317,-76.55907-2*.167152+j*.783794)
  for(let i=0;i<58;i++){
   const a=i*2.39996+.031*Math.cos(i*19+j),r=.0292*Math.sqrt(i+.25)
   const u=x+r*Math.sin(a),v=z+r*Math.cos(a),y=.647-.006*r/.257
   const radius=.028+.006*Math.sin(59*i+j),shade=.649+.188*Math.cos(a*31+j)
   const p=k=>[u+radius*Math.sin(a+k*tau/5),y-.003,v+.79*radius*Math.cos(a+k*tau/5)]
   for(let k=0;k<5;k++)face([p(k),p((k+1)%5),[u,y+.014+.006*Math.cos(a),v]],[shade*.914,shade*.98,shade],13)
  }
 }
 // 4月26日の接写で見える4鉢程度の石の立ち上がり。入口脇の2列、既成の端部4鉢とは別。
 for(const [l,j] of [[-1,17],[0,17],[-1,18],[0,18]]){
  const [x,z]=local(202.967305+l*.786842+j*.170481,-76.64159-l*.171337+j*.782899)
  for(let i=0;i<36;i++){
   const a=i*2.39996+.15*Math.cos(i*17+j),r=.035*Math.sqrt(i+.25)
   const u=x+r*Math.sin(a),v=z+r*Math.cos(a),y=.647-.006*r/.257
   const radius=.032+.007*Math.sin(i*59+j+l),shade=.563+.172*Math.cos(a*31+j+l)
   const pt=k=>[u+radius*Math.sin(a+k*tau/5),y-.005,v+.82*radius*Math.cos(a+k*tau/5)]
   for(let k=0;k<5;k++){
    const t=shade*(.83+.16*Math.cos(a+k*tau/5))
    face([pt(k),pt((k+1)%5),[u+.008,y+.016+.009*Math.sin(a),v-.009]],[t*.784,t*.911,t],13)
   }
  }
 }
 // 1_07の鉢間の薄い金属桟と留め。側面の既設帯に突き当て、通路上に延ばさない。
 for(const [j0,j1,y] of [[3,7,.462],[17,21,.417]]){
  const uv=(i,j)=>j<12?local(203.03732+i*.787743+j*.166317,-76.55907-i*.167152+j*.783794):
   local(202.967305+i*.786842+j*.170481,-76.64159-i*.171337+j*.782899)
  const a=uv(1.5,j0-.5),b=uv(1.5,j1+.5)
  panel(a,b,y,y+.053,silver)
  for(let j=j0;j<j1;j++){
   const c=uv(1.5,j+.5),d=uv(2.48,j+.5)
   panel(c,d,y,y+.053,silver)
   face([[c[0]-.009,y+.053,c[1]],[c[0]+.009,y+.053,c[1]],[d[0]+.009,y+.053,d[1]],[d[0]-.009,y+.053,d[1]]],paper)
   pole(c[0],c[1],y,y+.061,.015,silver)
  }
 }
 // 協会3・18秒。E の真下だけ標の横桟、両端は鉢前の銀灰の帯の天端に載る。
 for(const [u,v,y]of [[18.958,-6.886,.586],[21.33,-6.86,.513],[.33,-6.852,.468]]){
  profile(u,v,[[y,.062],[y+.03,.062],[y+.046,.03],[y+.103,.03],[y+.104,.053],[y+.171,.056],[y+.171,0]],paper)
  pole(u,v,y+.171,y+.177,.05,paper,10)
 }
}
function entrance({face,panel,box,top,pole,profile}){
 // 向かって左右の固定袖と重ねた引戸。正面の円弧、鉢、壁の鋼製下地は既設。
 panel([7.071,-1.727],[14.059,-1.727],2.688,8.141,white,7)
 for(const [a,b] of [[7.08,8.964],[12.164,14.05]]){
  panel([a,.134],[b,.134],.079,2.599,white,8)
  for(const u of [a,b])box(u,.102,.075,.058,.08,2.52,silver)
  const t=a<10?b-.28:a
  panel([t,.071],[t+.28,.071],.083,2.59,white,8)
  box(t,.085,.078,.026,.073,2.53,silver)
 }
 box(10.57,.088,2.536,7.02,.125,.071,silver)
 face([[7.08,.013,-1.5],[14.05,.013,-1.5],[14.05,.082,0],[7.08,.082,0]],paper,12)
 face([[8.96,.082,0],[12.17,.082,0],[12.17,F,.5],[8.96,F,.5]],paper,12)
 // 4月26日の開口左の点検扉、上下の蝶番と軒裏カメラ。
 const steel=[.566,.571,.592]
 panel([7.077,-1.704],[7.077,-.035],.079,2.612,steel)
 panel([14.05,-1.704],[14.05,-.035],.079,2.612,steel)
 box(7.085,-.782,.185,.014,.974,1.534,dark)
 box(7.093,-.782,.197,.014,.948,1.51,steel)
 for(const y of [.369,1.496])pole(7.108,-.304,y,y+.136,.013,silver)
 profile(7.427,-1.07,[[2.456,.012],[2.478,.046],[2.509,.062],[2.548,.064]],black,0,10)
 profile(7.427,-1.07,[[2.511,.062],[2.548,.088],[2.609,.092]],paper,0,10)
 // 入口は銀色の細長い吊布。歩行芯を空け、中央の長さは高く保つ。
 let seed=310
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const clear=(x,z)=>{
  const [a,,b]=xyz(x,0,z)
  return philippinesLevel(a,b)!==false
 }
 for(let i=0;i<585;i++){
  const u=2.24+rnd()*9.98,v=.68+rnd()*4.93
  if(u<8.9&&v<2.38||u>4.14&&u<8.61&&v>2.31&&v<2.84)continue
  const side=Math.min(v-2.36,5.65-v)
  const gap=u<8.85?side:u>10.59?12.36-u:v>2.44?Math.min(5.65-v,Math.hypot(u-8.8,v-2.36)):u-8.8
  // 左に折れて展示へ出る開口と、壁から帯が張り出す部分の頭上を確保。
  const roll=rnd()
  const w=.044+.034*rnd(),a=rnd()*2.9,l=w*Math.cos(a),m=w*Math.sin(a)
  const low=gap<.29&&!clear(u,v)&&!clear(u-w,v-w)&&!clear(u+w,v-w)&&!clear(u-w,v+w)&&!clear(u+w,v+w)
  const h=low?.24+.62*roll:2.36+(.96*roll+.47)*Math.min(1.56,Math.max(.37,gap))
  const col=[[.76,.76,.82],[.38,.51,.57],[.57,.59,.655],[.74,.695,.71]][i%4]
  const k=Math.max(h+.072,4.92+h*.18)
  const f=[u-l,h,v-m],g=[u+l,h,v+m],j=[u+w*.52,k,v-w],b=[u+w*.52,k,v+w]
  face([f,g,b,j],col,3);face([j,b,[u+w,7.9,v],[u-w,7.9,v]],col,3)
 }
 // Tellart 1-01。主題パネル横から曲がり角の内外まで、下端の異なる銀の帯を重ねる。
 // 縦材は壁面から0.19m以内。通行の余裕を残して中央には垂らさない。
 for(const [u,v,x,z]of [[2.15,2.51,2.15,5.53],[2.24,2.42,4.17,2.42],[7.92,2.42,8.56,2.42],
   [5.72,5.61,12.06,5.61],[8.994,.57,8.994,2.24],[12.117,.57,12.117,5.51]]){
  const length=Math.hypot(x-u,z-v),across=(x-u)/length,back=(z-v)/length
  for(let i=0;i<Math.ceil(length/.038);i++){
   const a=rnd()*1.3-.65,skew=.015+.019*rnd(),d=.038*i
   const h=.189+.54*rnd()**3,offset=.11*(rnd()-.5)
   const at=(y,r)=>[u+d*across+(across*Math.cos(a)*r+back*(offset+Math.sin(a)*r))+
      .012*Math.sin(i+.9*y),y,v+d*back+back*r+across*offset+.013*Math.sin(i-y)]
   const top=v<1&&d<1.55?2.614:7.92
   const k=.55+.24*rnd()
   face([at(h,-skew),at(h+.06*rnd(),skew),at(top,skew),at(top,-skew)],[k,k+.028,k+.063],3)
  }
 }
 panel([7.82,2.469],[4.24,2.469],.19,3.66,white,4,tile(0,1056,402,280))
 // 帯の隙間に重なる赤い縞の出口側の暗幕。主題前の視線を遮らない。
 panel([5.62,5.663],[12.152,5.663],F,4.234,[.24,.08,.05],8)
 // 吊布際の壁と扉の戻り。
 panel([8.96,.16],[8.96,2.26],F,4.1,dark)
 panel([12.16,.16],[12.16,5.66],F,4.1,dark)
 top(10.54,1.21,2.614,3.54,2.15,black)
 for(const x of [9.52,11.54])pole(x,1.03,2.58,2.603,.047,paper,10)
}
function exhibition({face,panel,box,top,pole,profile}){
 top(10.625,10.89,F,20.86,20.78,dark,2)
 top(10.55,3.94,7.94,20.81,7.66,black)
 top(10.55,14.54,7.94,20.81,13.55,[.297,.214,.193],1)
 for(let j=0;j<walls.length;j++)if(j<9||j>12){
  const [a,b]=walls[j]
  panel(a,b,F,7.99,dark)
 }
 // 278秒の右手。題名の板が掛かる合板壁と、売店側の節のある板壁。
 panel([12.37,5.7],[21.03,5.7],F,7.99,ply,21,span(0,8.66,0,1))
 panel([20.98,5.71],[20.98,16.951],F,7.95,cedar,19)
 panel([20.98,16.945],[20.98,19.28],2.92,7.95,cedar,19)
 panel([20.98,19.15],[20.98,19.28],F,2.93,cedar,19)
 for(let j=0;j<13;j++){
  box(10.58,1.24+j*1.57,6.98,20.91,.058,.115,black)
  box(.64+j*1.63,10.9,7.15,.06,20.46,.097,dark)
  for(let k=0;k<4;k++){
   const x=1.86+4.95*k,z=1.24+j*1.57
   pole(x,z,6.68,7.08,.037,silver)
   profile(x,z,[[6.49,.17],[6.57,.164],[6.75,.09],[6.75,0]],dark,0,8)
   pole(x,z,6.48,6.49,.094,paper,10)
  }
 }
 // 吊織物、ワイヤ、金具、別面の解説板と下部の映像小窓。
 let n=0
 for(const [a,b,count] of rows){
  const span=Math.hypot(a[0]-b[0],a[1]-b[1]),du=(b[0]-a[0])/span,dv=(b[1]-a[1])/span
  const normal=(du*(11-a[1])-dv*(8-a[0]))<0?-1:1
  for(let i=0;i<count;i++,n++){
   const at=(t,r=0)=>{
    const [x,z]=along(a,b,(i+(normal<0?t:1-t))/count)
    return [x-dv*r*normal,z+du*r*normal]
   }
   const work=clothOrder[n]
   const tex=tile(work%9*168,384+Math.floor(work/9)*336,168,336)
   for(let j=0;j<8;j++){
    const t=j/8,q=(j+1)/8,pt=s=>at(.04+.92*s,.026*Math.sin(s*13+n))
    panel(pt(t),pt(q),.258,5.53,white,5,[along(tex[0],tex[1],t),along(tex[0],tex[1],q),along(tex[3],tex[2],q),along(tex[3],tex[2],t)])
   }
   for(const t of [.04,.96]){
    const [x,z]=at(t)
    pole(x,z,F,7.17,.0055,silver)
    profile(x,z,[[F,.033],[F+.01,.032],[F+.013,.012],[.221,.01],[.225,.005]],silver,0,6)
    const [u,v]=at(t,.135)
    pole(u,v,F,7.1,.0035,silver)
    pole(u,v,F,.215,.019,silver)
    box(x,z,.259,.065,.063,.045,dark)
   }
   panel(at(.04),at(.96),5.53,5.56,dark)
   const label=(s,r)=>at(.036+.322*s,r)
   panel(label(0,.18),label(1,.18),.72,2.69,paper)
   for(const t of [0,1]){
    panel(label(t,.18),label(t,.22),.72,2.69,silver)
    const [x,z]=label(t,.199);pole(x,z,2.68,7.08,.005,silver)
   }
   const region=work===3?tile(1174,1198,120,200):tile(1174,1231,120,167)
   panel(label(0,.22),label(1,.22),.72,2.69,[.979,.853,.814],4,region)
   panel(label(.15,.224),label(.85,.224),.83,1.053,white,4,tile(50+n*47,78,342,248))
   if(work!==3)panel(label(.018,.226),label(.984,.226),1.974,2.596,[1,.87,.82],4,tile(1174+n%3*120,1399,120,135))
   const place=({0:0,15:1,4:2,7:3,11:4,17:6,12:7})[work]
   if(work===1||work===8){
    const labelUV=tile(1513,work===1?647:845,23,196)
    panel(label(.01,.229),label(.997,.229),2.52,2.636,[1,.87,.82],4,[labelUV[1],labelUV[2],labelUV[3],labelUV[0]])
   }
   if(place!==undefined)panel(label(.01,.229),label(.997,.229),2.521,2.635,[1,.87,.82],4,tile(place*145,1505,145,31))
  }
 }
 // 布張りの丸いベンチ。
 for(const [x,z,w,d]of furniture.slice(-2)){
  for(let i=0;i<14;i++){
   const pt=(j,s)=>[x+s*w/2,.516+.36*Math.cos(j*tau/14),z+d*.5*Math.sin(j*tau/14)]
   face([pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1)],[.32,.25,.27],9)
   for(const s of [-1,1])face([[x+s*w/2,.516,z],pt(i,s),pt(i+1,s)],[.39,.32,.33],9)
  }
 }
 for(let i=0;i<48;i++){
  const b=i/4-6,c=b+.25,a=arc(b),e=arc(c)
  panel(a,e,F,7.9,white,20,span(6+b,6+c,0,1))
  panel(arc(b,-.024),arc(c,-.024),.292,3.66,white,6,[[i/48,.751],[(i+1)/48,.751],[(i+1)/48,.998],[i/48,.998]])
  panel(arc(b,-.018),arc(c,-.018),F,.292,[.13,.066,.06])
 }
}
function shop(p){
 const {face,panel,box,top,pole,profile}=p
 // 3-12、3-10、278秒。木毛板の下がり天井は右壁から2.4 m、腰壁の高さ0.77 m。
 box(19.805,12.49,3.03,2.45,13.56,.77,[.67,.62,.54],27)
 for(const y of [4.17,4.58])box(18.63,12.49,y,.03,13.5,.042,silver)
 for(let i=0;i<=12;i++)box(18.63,5.82+i*1.11,3.8,.018,.05,.8,silver)
 box(19.49,12.75,3.012,.06,12.2,.022,paper,10)
 // 陳列台。籠、菓子缶、折り重ねた織物、器。
 const colors=[red,blue,gold,rose,green,oak]
 // 323秒の幾重にも重なる赤金の浅籠。外周を少し反らせ、厚みと縁を分ける。
 function tray(x,z,y,k,width=.32){
  const a=k*.73
  const at=(i,r,h)=>{
   const t=tau*i/14,l=r*width
   return [x+l*Math.sin(t),y+h+.026*Math.sin(t+a)*r+.013*r*Math.cos(t*3+a),z+l*.91*Math.cos(t)]
  }
  for(let i=0;i<14;i++){
   const tint=(i+k)%5?red:gold
   face([at(i,.52,.02),at(i+1,.52,.02),at(i+1,1,.079),at(i,1,.079)],tint,16)
   face([at(i,1,.079),at(i+1,1,.079),at(i+1,.94,.094),at(i,.94,.094)],gold,16)
   face([at(i,.94,.094),at(i+1,.94,.094),[x,y+.033,z]],tint,16)
  }
 }
 // 黒い首飾り台とその上のV字のビーズ。
 for(let i=0;i<2;i++){
  const x=18.53,z=12.66+i*.343
  profile(x,z,[[1.344,.131],[1.374,.126],[1.577,.066],[1.739,.098],[1.775,.069],[1.779,0]],dark,0,9,1.39)
  for(let j=0;j<18;j++){
   const t=j/17-.5,y=1.554+.29*Math.abs(t),dz=t*.204
   const radius=y<1.577?.066+.06*(1.577-y)/.203:.066+.032*(y-1.577)/.162
   // 九角の台の外周に沿わせ、両肩へ回す。
   const a=Math.asin(dz/(1.39*radius)),sector=Math.round(a*9/tau)*tau/9
   const dx=(radius*Math.cos(Math.PI/9)-dz/1.39*Math.sin(sector))/Math.cos(sector)
   pole(x-dx-.002,z+dz,y,y+.018,.0095,(j+i)%3===0?red:gold,10)
  }
 }
 box(18.42,13.54,F,1.306,4.856,.73,oak,1)
 box(18.42,13.54,.864,1.341,4.89,.065,paper)
 box(18.61,13.54,.921,.762,4.74,.418,wood,1)
 // 4月1_13と5月の3_09。生成りの天板と上段の織り敷物、角に垂れる端布、組紐の引き手。
 top(18.61,13.54,1.344,.744,4.736,red,17)
 panel([18.234,11.164],[18.992,11.164],1.072,1.344,red,17)
 for(let j=0;j<31;j++)panel([18.235+j*.024,11.165],[18.246+j*.024,11.165],1.014+.019*Math.sin(j*2),1.073,j%2?red:oak,16)
 for(let i=0;i<7;i++){
  const z=11.54+i*.66
  for(const [x,y] of [[17.76,.733],[18.223,1.225]]){
   for(let j=0;j<8;j++){
    const at=(v,h)=>[x-.031*Math.sin(v*Math.PI/8),y+h-.036*Math.sin(v*Math.PI/8),z+.0167*(v-4)]
    face([at(j,-.009),at(j+1,-.009),at(j+1,.01),at(j,.01)],j%2?paper:gold,16)
   }
  }
  if(i===0){
   profile(18,z,[[.929,.115],[1.016,.188],[1.042,.182],[1.038,.162],[.951,0]],gold,16,10,1.46)
   for(let j=0;j<8;j++){
    const t=z-.148+(j%4)*.094,x=17.946+.11*Math.floor(j/4)
    box(x,t,.986,.082,.085,.156,j%4===0?red:[.026,.45,.337],16)
    box(x,t,1.13,.086,.088,.021,gold)
   }
  }
  if(i===1||i===3){
   for(let j=0;j<(i===1?6:4);j++)tray(18.57+.041*Math.sin(j+i),z,1.323+j*.058,j+3*i)
  }else if(i>4)for(let j=0;j<2;j++)profile(18.59,z+.149-j*.313,[[1.344,.082],[1.407,.148],[1.51,.151],[1.51,.14],[1.42,.122],[1.363,0]],paper,9,16)
 }
 // 3_09の透明な円筒は縁と筋の反射だけ描き、中の小袋の折りと縦筋を残す。
 const packets=[[.739,.116,.374],[.363,.481,.092],[.954,.651,.116],[.192,.57,.861],[.42,.196,.477]]
 for(let j=0;j<15;j++){
  const z=11.995+j*.251,x=17.991,r=j%5>2?.112:.092,y=j%5>2?1.146:1.097
  const pigment=packets[4-j%5]
  profile(x,z,[[.929,0],[.935,r],[.942,r]],silver,0,12)
  profile(x,z,[[y-.004,r],[y,r+.003],[y+.003,r-.003]],paper,13,12)
  for(let i=0;i<9;i++){
   const a=tau*i/9,cs=Math.cos(a),sn=Math.sin(a)
   const at=(d,h,u)=>[x+cs*d-sn*u,h,z+sn*d+cs*u]
   const h=y+.007+.023*Math.cos(j+i)+.011*(i%2)
   const pt=(u,v)=>at(r*(.66+.133*v),.941+v*(h-.941),u*.272*r)
   face([pt(-1,0),pt(1,0),pt(1,1),pt(-1,1)],pigment)
   face([pt(-1,.91),pt(1,.91),pt(1,.98),pt(-1,.98)],i%3===0?paper:gold)
   face([pt(-1,1),pt(1,1),at(.015,h-.017,.01),at(.015,h-.017,-.01)],i%3?pigment:colors[j%5])
   if(i%3===1)face([at(r,.94,.002),at(r,.94,-.002),at(r,y,-.002),at(r,y,.002)],silver,13)
  }
 }
 // 3_10、0_25。黄銅色の孔あき桟、編みイヤリング、厚い木台と値札。
 box(18.565,11.399,1.344,.464,.174,.027,wood,1)
 for(const x of [18.342,18.788])pole(x,11.38,1.371,1.836,.005,gold,13)
 for(let j=0;j<3;j++){
  const y=1.81-j*.129
  box(18.565,11.38,y,.452,.012,.019,gold,13)
  for(let i=0;i<8;i++){
   if(j===2&&i>1&&i<6)continue
   const x=18.378+i*.054
   panel([x-.008,11.372],[x+.008,11.372],y-.017,y+.012,oak,13)
   const loop=(v,r)=>[x+.024*r*Math.sin(tau*v/10),y-.052+.038*r*Math.cos(tau*v/10),11.366+.002*Math.sin(3*tau*v/10)]
   for(let a=0;a<10;a++)face([loop(a,.27),loop(a,1),loop(a+1,1),loop(a+1,.27)],(a+i)%2?oak:wood,16)
  }
 }
 const tag=tile(1513,391,23,102)
 panel([18.483,11.306],[18.647,11.306],1.344,1.395,white,4,[tag[1],tag[2],tag[3],tag[0]])
 // ぽんちゃんの編み扇の柄と、売店の奥に見える立て掛けた赤い扇。
 for(let i=0;i<3;i++){
  const x=18.63,z=14.042+i*.237
  const at=(t,r)=>[x+.235*r*Math.sin(t),1.672+.212*r*Math.cos(t),z+.053*r*Math.cos(t)-.036*r*r]
  for(let j=0;j<24;j++){
   const a=tau*j/24,b=tau*(j+1)/24
   const chart=t=>[.5+.496*Math.sin(t),.5+.496*Math.cos(t)]
   face([at(a,1),at(b,1),at(a,0)],i===1?red:[.79,.058,.231],18,[chart(a),chart(b),[.5,.5]])
   face([at(a,1),at(b,1),at(b,.96),at(a,.96)],rose,16)
  }
  for(const dx of [-.018,.018])pole(x+dx,z-.083,1.344,1.494,.009,paper,16)
  box(x,z-.085,1.344,.175,.093,.032,oak)
 }
 profile(18.42,10.854,[[F,.18],[.25,.142],[.48,.156],[.53,.268],[.55,0]],wood,9)
 profile(18.42,10.854,[[.544,.176],[.94,.287],[.961,.277],[.956,.26],[.573,.16],[.572,0]],gold,15,20,.74)
 for(const z of [10.761,10.944])for(let i=0;i<13;i++){
  const pt=(j,r)=>[18.42+r*Math.cos(j*Math.PI/13),.919+.155*Math.sin(j*Math.PI/13),z]
  face([pt(i,.222),pt(i+1,.222),pt(i+1,.248),pt(i,.248)],oak,16)
 }
 for(const x of [18.31,18.53])box(x,11.12,.929,.022,.022,.113,oak)
 box(18.42,11.112,1.026,.338,.043,.168,oak)
 panel([18.251,11.086],[18.589,11.086],1.037,1.181,paper,4,tile(0,1337,158,64))
 backWall(p,tray)
}
const mark=(x,y,w,h)=>uv.map(([i,j])=>[(x+1+(w-2)*i)/1024,1-(y+1+(h-2)*(1-j))/1024])
const span=(a,b,y,h)=>[[a,y],[b,y],[b,h],[a,h]]
const cedar=[.83,.585,.318],ply=[.7,.385,.185],panelDark=[.235,.142,.085],laminate=[.86,.79,.72],cane=[.69,.475,.27]
// 3-10 の端末の額と 3-13 の陳列窓の奥は、周りの板より明るい白。
const beige=[.8,.755,.685],bright=[1.08,1.035,.965],canvas=[.93,.885,.79],chrome=[.62,.62,.61]
function stanchion({profile},x,z,k=chrome){
 profile(x,z,[[F,.16],[F+.024,.16],[F+.061,.019],[1.064,.019],[1.091,.042],[1.114,0]],k)
}
// 曲面映像の床の線画と一文、題名の板、襞幕、陳列窓。
function dancing({face,panel,box,top,rod}){
 // 5-09。画面から約1.5 m離れた帯に散らし、両端は丸く収める。
 for(let j=0;j<6;j++)for(let i=0;i<29;i++){
  const wob=n=>.5+.5*Math.sin(n*12.9898+i*4.1414+j*7.233)
  const b=-5.02+(i+.5*(j%2))*.345+.09*(wob(1)-.5),t=-1.67-j*.35+.09*(wob(2)-.5)
  if(((b+.15)/4.95)**2+((t+2.54)/1.12)**2>1.02)continue
  const a=tau*wob(3),r=.148+.02*wob(4),kind=(i*5+j*7)%12
  const at=(s,q)=>{const [x,z]=aisle(screenAxis(b)+t+r*(s*Math.cos(a)-q*Math.sin(a)),b+r*(s*Math.sin(a)+q*Math.cos(a)));return [x,F+.004,z]}
  face([at(-1,-1),at(-1,1),at(1,1),at(1,-1)],white,24,mark(kind*85,578,84,84))
 }
 // 画面に向かって左から右へ読む。
 for(let i=0;i<12;i++){
  const m=mark(0,514,1024,60),b=-2.32+i*.352,q=i/12,s=(i+1)/12
  const at=(b,t)=>{const [x,z]=arc(b,t);return [x,F+.004,z]}
  face([at(b,-3.98),at(b+.352,-3.98),at(b+.352,-3.7),at(b,-3.7)],white,24,[along(m[0],m[1],q),along(m[0],m[1],s),along(m[3],m[2],s),along(m[3],m[2],q)])
 }
 // 248秒。別々の白い板2枚を黒い幕の前に下げる。
 for(const [j,[a,b]] of boards.entries()){
  const du=b[0]-a[0],dv=b[1]-a[1],l=Math.hypot(du,dv),off=([x,z],r)=>[x+dv/l*r,z-du/l*r]
  panel(off(a,.03),off(b,.03),.86,3.44,white,23,mark(400+200*j,0,200,508))
  panel(a,b,.86,3.44,beige)
  for(const p of [a,b])panel(p,off(p,.03),.86,3.44,beige)
 }
 panel([7.95,21.2],[10.5,21.2],F,7.9,white,20,span(0,2.55,0,1))
 panel([10.5,21.2],arc(-6),F,7.9,white,20,span(0,1.4,0,1))
 // 3-12、3-13、1_13。売店側の木壁に掘り込んだ、上辺が光る陳列窓。
 const low=.93,high=2.05,inner=b=>back(b)-.3
 for(let i=0;i<48;i++){
  const b=i/4-6,c=b+.25,p=arc(b,back(b)),q=arc(c,back(c)),open=b>2.2&&c<4.8,u=span(6+b,6+c,0,1)
  if(!open){panel(p,q,F,7.93,ply,21,u);continue}
  panel(p,q,F,low,ply,21,u);panel(p,q,high,7.93,ply,21,u)
  const s=arc(b,inner(b)),t=arc(c,inner(c)),lip=arc(b,back(b)+.035),mouth=arc(c,back(c)+.035)
  panel(s,t,low,high,bright)
  const flat=(y,a,b,c,d,k,kind=0)=>face([[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]]],k,kind)
  flat(low,s,t,mouth,lip,laminate);panel(lip,mouth,low-.032,low,panelDark);flat(low-.032,p,q,mouth,lip,panelDark)
  flat(high,s,t,q,p,bright)
  flat(high-.012,arc(b,back(b)-.055),arc(c,back(c)-.055),arc(c,back(c)-.02),arc(b,back(b)-.02),paper,10)
 }
 for(const b of [2.25,4.75])panel(arc(b,inner(b)),arc(b,back(b)),low,high,bright)
 for(const b of [-6,6])panel(arc(b,-.024),arc(b,back(b)),F,7.9,b<0?dark:ply,b<0?0:21,span(0,.54,0,1))
 // 3-13 の右半分。広口の硝子鉢、丸い焼菓子、茶袋、黄色い小袋。黒い首飾り台は3-12 の左端。
 const glass=(b,r,h,rise)=>{
  const [x,z]=arc(b,back(b)-.145)
  const ring=(y,s,w)=>{for(let i=0;i<16;i++){const p=(j,d)=>[x+(s+d)*Math.cos(tau*j/16),y+(d?w:0),z+(s+d)*Math.sin(tau*j/16)];face([p(i,0),p(i+1,0),p(i+1,.0045),p(i,.0045)],[.78,.83,.82],13)}}
  ring(low+.004,r*.82,.002);ring(low+rise,r,.006)
  for(let i=0;i<16;i+=4)rod([x+r*.82*Math.cos(i*tau/16),low+.004,z+r*.82*Math.sin(i*tau/16)],[x+r*Math.cos(i*tau/16),low+rise,z+r*Math.sin(i*tau/16)],.0016,[.8,.85,.84],13,3)
  return h(x,z)
 }
 const sweets=(n,r,y,colors,size)=>(x,z)=>{
  for(let i=0;i<n;i++){
   const a=i*2.39996,d=r*Math.sqrt((i%11+.4)/11),h=low+.012+y*Math.floor(i/11)+.007*(i%3)
   box(x+d*Math.cos(a),z+d*Math.sin(a),h,size*(1+.3*Math.sin(i*7)),size*.62,size*.45,colors[i%colors.length])
  }
 }
 glass(2.62,.122,sweets(22,.088,.022,[[.43,.15,.09],[.87,.84,.81],[.5,.2,.11]],.036),.13)
 glass(3.06,.13,(x,z)=>{for(let i=0;i<9;i++){const a=i*.72,u=x+.062*Math.cos(a),v=z+.062*Math.sin(a);rod([u,low+.075+.009*(i%3),v],[u+.012*Math.cos(a),low+.077+.009*(i%3),v+.012*Math.sin(a)],.064,i%2?[.44,.235,.08]:[.53,.31,.125],9,10)}},.15)
 {const [x,z]=arc(3.45,back(3.45)-.15);box(x,z,low,.11,.13,.2,[.62,.44,.29]);box(x,z,low+.2,.09,.135,.022,[.55,.38,.25])}
 glass(3.86,.106,sweets(55,.076,.031,[[.9,.68,.06],[.93,.74,.13],[.55,.38,.58]],.044),.22)
 glass(4.3,.115,sweets(33,.08,.026,[[.72,.62,.47],[.85,.77,.63],[.42,.28,.2]],.04),.2)
 for(const b of [2.62,3.06,3.86,4.3]){
  const p=arc(b-.05,back(b)+.005),q=arc(b+.05,back(b)+.005)
  panel(q,p,low,low+.052,paper,23,mark(948,292,74,36))
 }
 {
  const [x,z]=arc(2.35,back(2.35)-.13)
  rod([x,low,z],[x,low+.3,z],.062,black,0,9);rod([x,low+.3,z],[x,low+.34,z],.035,black,0,8)
 }
}
// 3-10、278秒、308秒。白い額の端末2台、籐の敷物、標識、題名の板、列の帯、作例の見本台。
function photoBooth(p){
 const {panel,box,top,pole,rod,face}=p
 face([[18.95,F+.012,5.76],[20.98,F+.012,5.76],[20.98,F+.012,11.61],[18.95,F+.012,11.61]],[.72,.57,.38],29,[[0,0],[2.03,0],[2.03,5.85],[0,5.85]])
 panel([18.95,5.76],[18.95,11.61],F,F+.012,[.46,.35,.23])
 for(const z of [7.85,10.62]){
  const w=.73,o=.6,low=.76,high=2.12,front=20.7,rear=20.79
  const slice=(a,b,y,h)=>panel([front,z+a],[front,z+b],y,h,bright)
  slice(w,o,F,2.3);slice(-o,-w,F,2.3);slice(o,-o,F,low);slice(o,-o,high,2.3)
  for(const s of [-w,w])panel([front,z+s],[20.98,z+s],F,2.3,bright)
  face([[front,2.3,z-w],[front,2.3,z+w],[20.98,2.3,z+w],[20.98,2.3,z-w]],bright)
  for(const s of [-o,o])panel([front,z+s],[rear,z+s],low,high,red)
  for(const y of [low,high])face([[front,y,z-o],[front,y,z+o],[rear,y,z+o],[rear,y,z-o]],beige)
  panel([rear,z+.47],[rear,z-.47],low,high,white,25,mark(804,752,110,166))
  // 左は淡い紅、右は黄味の縦灯。レンズの黒い点は中ほど。
  panel([rear-.02,z+o],[rear-.02,z+.485],low,high,[.63,.3,.27],10)
  panel([rear-.02,z-.485],[rear-.02,z-o],low,high,[.63,.51,.24],10)
  for(const s of [.545,-.545])rod([rear-.027,1.45,z+s],[rear-.022,1.45,z+s],.021,black,0,10)
 }
 // 4月以降の写真で共通の、上段が白、下段が茶の標識。軒の腰壁から少し離して吊る。
 panel([18.545,9.21],[18.545,8.45],3.07,3.6,white,23,mark(800,0,224,156))
 panel([18.552,8.45],[18.552,9.21],3.07,3.6,beige)
 for(const z of [8.51,9.15])rod([18.55,3.59,z],[18.61,4.17,z],.004,chrome,0,4)
 // 278秒の消失点から、右の合板壁の u16.52〜17.54。
 panel([17.54,5.735],[16.52,5.735],.62,3.2,white,23,mark(200,0,200,508))
 for(const x of [16.52,17.54])panel([x,5.705],[x,5.735],.62,3.2,beige)
 for(const y of [.62,3.2])face([[16.52,y,5.705],[17.54,y,5.705],[17.54,y,5.735],[16.52,y,5.735]],beige)
 for(const [a,b,k] of rope){
  for(const [x,z] of [a,b])stanchion(p,x,z,k?black:chrome)
  panel(a,b,.974,1.04,k?black:red)
 }
 // 3-10 手前の見本台。人物の作例は描かず、色の枠と白い帯の割付だけを残す。
 const at=(s,y)=>[17.35-.31*s*.94+.16*(y-.5)*.34,y,7.22-.31*s*.34-.16*(y-.5)*.94]
 const quad=(a,b,y,h,k,kind=0,m)=>face([at(a,y),at(b,y),at(b,h),at(a,h)],k,kind,m)
 quad(-1.03,1.03,.28,1.1,black)
 const shift=(s,y)=>{const q=at(s,y);return [q[0]-.004,q[1],q[2]+.011]}
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const a=-1+i*.5,b=a+.49,y=.3+j*.265
  face([shift(b,y+.05),shift(a,y+.05),shift(a,y+.258),shift(b,y+.258)],[[.7,.5,.4],[.35,.55,.95],[.9,.75,.3],[.45,.75,.5]][(i+j)%4],25,mark(808+i*24,760+j*50,26,40))
  face([shift(b,y),shift(a,y),shift(a,y+.05),shift(b,y+.05)],[.67,.76,.82])
 }
 rod(shift(-.55,1.1),shift(.55,1.1),.021,[.32,.5,.55],10,6)
 for(const s of [-.8,.8])rod([at(s,.3)[0],F,at(s,.3)[2]+.05],at(s,.6),.012,black,0,5)
}
// 293・308・353秒。2区画に分かれた見せ棚。上段から袋、襟巻、掛け衣、帽子を並べる。
function racks({face,panel,box,top,pole,profile,rod}){
 for(const [z,w] of [[5.83,.2],[9.24,.17],[11.78,.25],[14.23,.25],[16.83,.2]])box(20.85,z,F,.26,w,3.03-F,cedar,19)
 for(const [a,b] of [[11.92,14.09],[14.37,16.71]]){
  box(20.745,(a+b)/2,F+.06,.47,b-a,.77,[.7,.5,.29],0)
  box(20.765,(a+b)/2,F,.41,b-a,.06,black)
  box(20.735,(a+b)/2,.971,.49,b-a+.02,.034,cedar)
  for(let i=1;i<4;i++)box(20.508,a+(b-a)*i/4,.22,.004,.006,.73,[.23,.14,.07])
 }
 // 裏板は42 cm角。実写の4列4段の割付で、棚板は必要な枡だけに付く。
 const cloth=(z,y,i)=>{box(20.964,z,y,.026,.43,.43,[.5,.42,.36]);panel([20.95,z+.215],[20.95,z-.215],y,y+.43,white,23,mark(i*85,666,84,84))}
 const shelf=(z,y,w=.5)=>box(20.83,z,y-.022,.3,w,.022,cedar)
 // 台形の帆布袋。口が広く、底の色帯と黒い持ち手を付ける。
 const tote=(z,y,w,h,base,u=20.77)=>{
  const at=(s,t,d)=>[u-d*(.055+.03*t)+(d<0?.05:0),y+h*t,z-s*w*(.42+.08*t)]
  face([at(-1,0,1),at(1,0,1),at(1,.15,1),at(-1,.15,1)],base)
  face([at(-1,.15,1),at(1,.15,1),at(1,1,1),at(-1,1,1)],white,23,mark(800,332,150,94))
  for(const s of [-1,1]){face([at(s,0,1),at(s,0,-1),at(s,.15,-1),at(s,.15,1)],base);face([at(s,.15,1),at(s,.15,-1),at(s,1,-1),at(s,1,1)],canvas)}
  face([at(-1,1,-1),at(1,1,-1),at(1,.15,-1),at(-1,.15,-1)],canvas)
  for(let j=0;j<8;j++){
   const g=(i,r)=>[u-.05,y+h-.012+r*1.1*Math.sin(Math.PI*i/8),z+r*Math.cos(Math.PI*i/8)]
   face([g(j,w*.17),g(j+1,w*.17),g(j+1,w*.17+.014),g(j,w*.17+.014)],base)
  }
 }
 // 三角に垂らした襟巻。襞を7段に重ね、縁に房玉を下げる。
 const scarf=(z,y,k,fringe=k)=>{
  const at=(i,j)=>{const x=i/8*2-1,s=.2-.012*j;return [20.93-.012*(j%2)-.008*j*(1-x*x),y+.43-.018*j-(.02+.054*j)*(1-Math.abs(x)**1.35),z-x*s]}
  for(let j=0;j<7;j++)for(let i=0;i<8;i++){const t=(j%2?.72:1.04)*(.92+.08*Math.cos(i*2.3));face([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],k.map(v=>v*t))}
  for(let i=0;i<=8;i++){const q=at(i,7);rod(q,[q[0]-.004,q[1]-.035,q[2]],.011,fringe,0,4)}
 }
 const books=(z,y,n,w=.2)=>{for(let j=0;j<n;j++)box(20.79,z+.008*Math.sin(j*3),y+j*.021,.15,w,.018,[.9,.88,.84])}
 const bucket=(z,y,k,brim,u=20.76)=>{
  profile(u,z,[[y+.018,.155],[y+.006,.15],[y+.05,.095],[y+.13,.078],[y+.142,.05],[y+.144,0]],k,0,14)
  profile(u,z,[[y+.004,.158],[y+.02,.157]],brim,0,14)
 }
 // 壁に掛かる帽子は、つばの円と膨らんだ山を手前へ出す。
 const hung=(z,y,k,shade)=>{
  for(const [r,d,t] of [[.15,0,shade],[.093,.05,k]])for(let i=0;i<14;i++){
   const p=(j,s,e)=>[20.935-d-e,y+s*Math.sin(tau*j/14),z+s*.93*Math.cos(tau*j/14)]
   face([p(i,r,0),p(i+1,r,0),p(i+1,r*.55,.03)],t);face([p(i,r,0),p(i+1,r*.55,.03),p(i,r*.55,.03)],t);face([p(i,r*.55,.03),p(i+1,r*.55,.03),p(i,0,.04)],t)
  }
 }
 const navy=[.055,.075,.2],sea=[.07,.2,.42],crimson=[.6,.05,.09],tan=[.55,.4,.25]
 const row=[2.42,1.93,1.45,.985]
 // 撮影端末に近い区画。308秒の左から右を v の大きい側から置く。
 const near=[13.7,13.2,12.7,12.21]
 cloth(near[0],row[0],3);cloth(near[1],row[0],2);shelf(13.4,row[0]);tote(13.42,row[0],.26,.29,[.62,.5,.33])
 cloth(near[2],row[0],1);cloth(near[3],row[0],4);shelf(12.34,row[0]);tote(12.4,row[0],.27,.28,black)
 cloth(near[0],row[1],11);shelf(13.76,row[1],.55);tote(13.84,row[1],.4,.33,[.55,.44,.3])
 scarf(near[1],row[1],[.16,.14,.15],[.5,.5,.52]);cloth(near[2],row[1],9);shelf(12.76,row[1],.58);tote(12.8,row[1],.5,.35,black)
 cloth(near[3],row[1],6);hung(near[3],row[1]+.22,[.59,.41,.24],[.44,.29,.17])
 cloth(near[0],row[2],11);scarf(near[0],row[2],[.75,.67,.05],[.48,.39,.13]);cloth(near[1],row[2],1);shelf(13.24,row[2]);books(13.25,row[2],4)
 cloth(near[2],row[2],6);scarf(near[2],row[2],[.02,.43,.46],[.03,.52,.56]);cloth(near[3],row[2],5);shelf(12.24,row[2]);books(12.33,row[2],3,.14);books(12.14,row[2],3,.14)
 // 青緑の房紐は裏板より下まで垂れる。
 for(const s of [-.2,.2])for(let j=0;j<3;j++)rod([20.92,row[2]+.13-j*.13,near[2]+s],[20.92,row[2]+.02-j*.13,near[2]+s+.01],j?.017:.009,[.03,.5,.54],0,5)
 cloth(near[0],row[3]+.02,7);shelf(13.78,row[3]+.13);books(13.78,row[3]+.13,5,.26);cloth(near[1],row[3]+.02,8);hung(near[1],row[3]+.25,[.2,.13,.08],[.14,.09,.055])
 cloth(near[2],row[3]+.02,7);shelf(12.72,row[3]+.13);bucket(12.72,row[3]+.13,[.035,.11,.6],[.03,.09,.5]);cloth(near[3],row[3]+.02,1);hung(near[3],row[3]+.25,[.87,.84,.79],[.66,.63,.6])
 for(const [z,r] of [[13.31,.062],[13.12,.056]]){profile(20.66,z,[[1.006,r],[1.16,r],[1.163,0]],silver,13,14);profile(20.66,z,[[1.16,r+.003],[1.175,r+.003],[1.178,0]],silver,0,14)}
 bucket(12.23,1.006,crimson,[.5,.03,.07],20.67);bucket(12.17,1.06,[.88,.86,.83],[.8,.77,.73],20.72)
 // 出口寄りの区画。353秒の左から右。
 const far=[16.36,15.84,15.32,14.8]
 cloth(far[0],row[0],0);cloth(far[1],row[0],4);shelf(far[1],row[0]);tote(far[1],row[0]+.002,.3,.26,sea)
 cloth(far[2],row[0],1);cloth(far[3],row[0],9);shelf(far[3],row[0]);tote(far[3],row[0]+.002,.29,.27,crimson)
 cloth(far[0],row[1],9);shelf(far[0]+.01,row[1],.56);tote(far[0]+.01,row[1],.47,.34,sea)
 cloth(far[1],row[1],11);scarf(far[1],row[1],[.79,.24,.07],[.76,.06,.08])
 cloth(far[2],row[1],2);shelf(far[2]+.02,row[1],.6);tote(far[2]+.02,row[1],.5,.36,crimson)
 cloth(far[3],row[1],3);scarf(far[3],row[1],[.47,.43,.5],[.27,.27,.36])
 cloth(far[1],row[2],8);cloth(far[3],row[2],10);cloth(far[3],row[3]+.02,10)
 // 掛け衣の横棒。白の長袖2着、緑と青の染め柄2着。人形の付属品は作らない。
 rod([20.62,1.8,16.6],[20.62,1.8,15.18],.011,black,0,6)
 for(const z of [16.6,15.18])rod([20.62,1.8,z],[20.97,1.8,z],.011,black,0,6)
 for(const [j,z,k] of [[0,16.38,[.88,.86,.86]],[1,16.1,[.87,.85,.86]],[2,15.76,[.29,.39,.33]],[3,15.48,[.13,.23,.4]]]){
  const u=20.56+.022*j,at=(s,y)=>[u-.018*Math.cos(s*9+j),y,z-s]
  for(let i=0;i<6;i++){const s=-.2+i/15,t=k.map(v=>v*(i%2?.86:1.));face([at(s,1.12),at(s+1/15,1.12),at(s+1/15,1.735-.12*Math.abs(s+1/15)),at(s,1.735-.12*Math.abs(s))],t)}
  for(const s of [-1,1])face([at(.17*s,1.71),at(.215*s,1.69),at(.275*s,1.13),at(.2*s,1.13)],k.map(v=>v*.9))
  for(const s of [-1,1])rod([20.62,1.79,z],[u,1.72,z+.13*s],.004,silver,0,4)
  if(j>1)for(let i=0;i<9;i++){const s=-.15+.15*(i%3),y=1.22+.17*Math.floor(i/3);face([[u-.022,y-.024,z-s],[u-.022,y,z-s-.03],[u-.022,y+.024,z-s],[u-.022,y,z-s+.03]],[.75,.74,.66])}
 }
 tote(14.94,1.13,.5,.37,crimson,20.6)
 for(const s of [-.1,.1])rod([20.56,1.49,14.94+s],[20.62,1.79,14.94+.02*Math.sign(s)],.008,crimson,0,4)
 for(let j=0;j<4;j++)box(20.68,14.6+j*.17,1.006,.17,.15,.05+.03*(j%2),j%2?[.86,.83,.78]:tan)
 // 308秒。棚を向いた黒い円筒灯が並ぶ軌条。
 rod([20.0,3.012,11.75],[20.0,3.012,16.75],.012,black,0,4)
 for(let j=0;j<10;j++){
  const z=11.95+j*.51,d=.05*Math.sin(j*2.1)
  rod([20.0,3.0,z],[20.03,2.93,z],.012,black,0,5);rod([20.0,2.95,z],[20.13,2.77,z+d],.036,[.05,.052,.058],0,9);rod([20.13,2.77,z+d],[20.133,2.766,z+d],.029,paper,10,9)
 }
}
// 3-12、338秒、353秒。後壁の窓、掛け布、棒に通した帯、受像機、卓上、段差のあるスタンプ台。
function backWall(p,tray){
 const {face,panel,box,top,pole,profile,rod}=p
 panel([15.21,19.28],[21.0,19.28],F,5.44,ply,21,span(0,5.79,0,1))
 panel([15.21,19.28],[21.0,19.28],5.44,7.93,black)
 // 縦引きの幕が見える2枚の窓。幅1.86 m、高さ1.29 m。
 for(const [a,b] of [[16.9,17.79],[17.83,18.72]]){
  for(let i=0;i<12;i++){const x=a+(b-a)*i/12,w=(b-a)/12,t=.55+.4*(i%2);panel([x,19.255-.018*(i%2)],[x+w,19.237+.018*(i%2)],3.62,4.82,[.33*t,.3*t,.275*t])}
 }
 for(const [x,z,y,w,h] of [[17.81,0,4.82,1.9,.05],[17.81,0,3.57,1.9,.05],[16.885,0,3.57,.05,1.3],[18.735,0,3.57,.05,1.3],[17.81,0,3.6,.045,1.24]])box(x,19.235+z,y,w,.06,h,[.76,.5,.26])
 // 橙と紫の掛け布。裾は床から1.40 m。
 for(let j=0;j<6;j++){
  const m=mark(0,752,110,268),x=16.355+j*.14,q=j/6,s=(j+1)/6,d=n=>19.19+.012*Math.sin(n*2.2)
  panel([x,d(j)],[x+.14,d(j+1)],1.4,4.16,white,23,[along(m[0],m[1],q),along(m[0],m[1],s),along(m[3],m[2],s),along(m[3],m[2],q)])
 }
 rod([16.3,4.17,19.2],[17.25,4.17,19.2],.013,[.42,.25,.12],0,6)
 for(const [x,k] of [[18.045,114],[18.5,148]])panel([x-.105,19.2],[x+.105,19.2],1.97,3.52,white,23,mark(k,752,32,268))
 for(let i=0;i<12;i++){
  const y=3.38-i*.158,s=.05*Math.sin(i*5.3)
  if(i<9||i%2)rod([17.62+s,y+.012*Math.sin(i*3),19.18],[18.91+s*.7,y-.01*Math.cos(i*2),19.18],.0065,[.48,.29,.14],0,4)
 }
 // 受像機の映像は番組の特定ができない。館内映像の海を静止で置き、黒い枠と奥行きを付ける。
 box(19.31,19.225,1.515,1.22,.05,.7,black)
 panel([18.72,19.196],[19.9,19.196],1.533,2.197,white,4,tile(0,0,700,384))
 panel([19.87,19.17],[20.24,19.17],1.41,1.69,white,23,mark(800,158,112,84))
 rod([20.05,1.41,19.18],[20.05,1.1,19.2],.006,silver,0,4)
 // 上部の照明軌条と釣鐘形の拡声器。
 rod([15.3,5.03,17.9],[19.9,5.03,17.9],.018,black,0,5)
 for(const x of [15.47,16.47,17.45,18.35,19.17]){rod([x,5.02,17.9],[x,4.82,17.92],.035,black,0,8);rod([x,4.82,17.92],[x,4.816,17.92],.028,paper,10,8);rod([x,5.03,17.9],[x,7.9,17.9],.005,black,0,3)}
 for(const [x,z,y] of [[17.05,16.4,3.75],[14.75,16.9,3.95],[15.3,12.9,3.9]]){
  profile(x,z,[[y,.13],[y+.02,.145],[y+.05,.148],[y+.29,.1],[y+.36,.05],[y+.37,0]],black,0,12)
  profile(x,z,[[y,.13],[y+.012,0]],[.05,.05,.055],0,12);pole(x,z,y+.36,7.9,.004,dark)
 }
 // 縄で結んだ茶色の合板の台。上面は白、小口は合板。
 const desk=(a,b,z,d,h)=>{
  const c=(a+b)/2,w=b-a
  box(c,z,F,w-.03,d-.04,h-F-.04,panelDark,1);box(c,z,h-.04,w,d,.04,[.72,.56,.38]);top(c,z,h+.001,w-.012,d-.012,laminate)
  for(let i=0;i<=Math.round(w/.72);i++){
   const x=a+.045+(w-.09)*i/Math.round(w/.72)
   for(const y of [h-.13,h*.52,.24])for(let j=0;j<4;j++)box(x-.026+j*.0175,z-d/2+.012-.004*(j%2),y+.004*(j%2),.017,.016,.022,[.83,.74,.58])
  }
 }
 desk(15.39,18.49,18.88,.8,1.036)
 // 338秒。左端に扇の山、孔あき板3枚、硝子の筒、青い案内。
 for(let j=0;j<5;j++)tray(15.62+.03*Math.sin(j*2),18.83+.03*Math.cos(j*3),1.015+j*.042,j*3+1,.2)
 rod([15.62,1.28,18.83],[15.63,1.36,18.83],.012,paper,0,6)
 const easel=(x,y,w,h,m,k=black)=>{
  face([[x-w/2,y,18.68],[x+w/2,y,18.68],[x+w/2,y+h,18.76],[x-w/2,y+h,18.76]],white,23,m)
  face([[x-w/2,y,18.688],[x+w/2,y,18.688],[x+w/2,y+h,18.768],[x-w/2,y+h,18.768]],k)
  for(const s of [-.3,.3])rod([x+s*w,y-.018,18.655],[x+s*w,y+h*.6,18.79],.007,k,0,4)
 }
 face([[15.96,1.04,18.66],[16.18,1.04,18.66],[16.18,1.29,18.76],[15.96,1.29,18.76]],[.07,.065,.075])
 for(let j=0;j<3;j++){easel(16.4+j*.36,1.06,.31,.31,mark(184+104*j,752,100,100));panel([16.34+j*.36,18.585],[16.44+j*.36,18.585],1.038,1.085,paper,23,mark(948,292,74,36))}
 for(const [x,r,k] of [[17.5,.075,[.72,.58,.4]],[17.76,.085,[.5,.16,.17]]]){
  profile(x,18.72,[[1.04,0],[1.043,r],[1.13,r*.98],[1.14,0]],k,9,12);profile(x,18.72,[[1.2,r],[1.206,r+.004]],[.78,.83,.82],13,14)
  for(let i=0;i<4;i++)rod([x+r*Math.cos(i*1.571),1.04,18.72+r*Math.sin(i*1.571)],[x+r*Math.cos(i*1.571),1.2,18.72+r*Math.sin(i*1.571)],.0015,[.8,.85,.84],13,3)
 }
 easel(18.02,1.045,.21,.28,mark(886,246,60,82),paper)
 // 3-15。売り台より低いスタンプ台。白い仕切り板2枚で三つに分ける。
 const h=.8
 desk(18.55,19.95,18.79,.82,h)
 face([[18.57,h+.005,18.4],[19.93,h+.005,18.4],[19.93,h+.005,19.18],[18.57,h+.005,19.18]],white,23,mark(580,752,220,130))
 for(const x of [18.93,19.36])box(x,18.74,h,.022,.66,.17,[.8,.77,.69])
 const notice=(x,z,i,w=.21)=>{
  const t=w*1.414;box(x,z+.03,h,w+.02,.09,.012,[.72,.76,.78],13)
  face([[x-w/2,h+.012,z],[x+w/2,h+.012,z],[x+w/2,h+t,z+.045],[x-w/2,h+t,z+.045]],white,23,mark(184+98*i,856,96,136))
  face([[x-w/2,h+.012,z+.007],[x+w/2,h+.012,z+.007],[x+w/2,h+t,z+.052],[x-w/2,h+t,z+.052]],[.84,.84,.83])
 }
 notice(18.74,19.02,0);notice(19.15,18.98,1,.2);notice(19.53,19.0,2,.23);notice(19.8,18.98,3,.23)
 const seal=(x,z,k,clear)=>{
  box(x,z,h+.02,.05,.05,.052,k);rod([x,h+.07,z],[x,h+.108,z],.012,k,0,6)
  profile(x,z,[[h+.104,.014],[h+.112,.024],[h+.128,.026],[h+.14,.016],[h+.142,0]],clear?[.72,.75,.76]:k,0,10)
 }
 box(18.72,18.7,h+.006,.15,.1,.016,[.06,.13,.4]);seal(18.69,18.7,[.08,.16,.46],1);seal(18.76,18.71,[.08,.16,.46],1)
 box(19.15,18.83,h+.006,.26,.2,.012,black);seal(19.09,18.8,red,1);seal(19.2,18.79,red,1)
 box(19.5,18.72,h+.006,.14,.17,.02,black);box(19.5,18.63,h+.026,.14,.012,.1,[.035,.035,.04]);seal(19.47,18.74,[.6,.62,.63],1);seal(19.53,18.75,red)
 box(19.77,18.62,h+.006,.26,.2,.004,[.03,.03,.034])
 // 仕切りの奥のティッシュ箱と消毒液、充電器へ伸びる細い棒。
 box(18.4,18.98,1.037,.12,.22,.07,[.8,.82,.86]);face([[18.36,1.107,18.93],[18.44,1.107,18.93],[18.41,1.18,19.],[18.38,1.17,18.99]],[.93,.93,.94])
 profile(18.42,18.72,[[1.037,.035],[1.17,.035],[1.19,.014],[1.215,.014],[1.217,0]],[.86,.9,.93],0,10);rod([18.42,1.215,18.72],[18.42,1.232,18.67],.006,[.9,.92,.94],0,5)
 profile(19.88,19.13,[[h,.06],[h+.02,.05],[h+.03,.01],[h+.6,.006],[h+.6,0]],dark,0,6)
}
// 5-01、3-14、338秒。籐の帯、立ち衝立、円い敷物、施術椅子、受付。敷物より先は立ち入らない。
function wellness(p){
 const {face,panel,box,top,pole,profile,rod,slab}=p
 // 後壁の左端から先の奥。床から2.6 m は暗い開口、その上に赤い光を受ける合板の帯。
 for(const [a,b,s] of [[[10.52,21.24],[15.19,21.24],4.67],[[15.19,21.24],[15.19,19.28],1.96]]){
  panel(a,b,2.6,3.9,ply,21,span(0,s,0,1));panel(a,b,3.9,7.93,black)
  panel(a,b,F,2.6,white,20,span(0,s,0,1))
 }
 panel([10.75,21.2],[12.35,21.2],F,2.6,ply,21,span(0,1.6,0,1))
 box(14.4,21.12,F,.14,.14,2.6-F,[.5,.27,.12],1)
 const O=[13.7,19.2],e=[.498,-.867],n=[.867,.498]
 const half=s=>(Math.max(0,1.47*1.47-s*s)**3+Math.max(0,.3844-(s-2.71)**2)**3+(s>1&&s<2.9?.36**6*Math.sin(Math.PI*(s-1)/1.9)**2:0))**(1/6)
 const mat=(s,w)=>[O[0]+s*e[0]+w*n[0],F+.007,O[1]+s*e[1]+w*n[1]]
 for(let i=0;i<44;i++){
  const s=-1.47+i*4.795/44,t=s+4.795/44
  face([mat(s,-half(s)),mat(s,half(s)),mat(t,half(t)),mat(t,-half(t))],[.72,.455,.245],26)
 }
 // 面の縁を太い籐、横材を結び目で示す。隙間は描画側で抜く。
 const sweep=(line,ax,w,k=cane)=>{
  let d=0
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],l=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
   const side=(q,r)=>[q[0]+ax[0]*r,q[1],q[2]+ax[1]*r]
   face([side(a,-w/2),side(a,w/2),side(b,w/2),side(b,-w/2)],k,22,[[0,d],[1,d],[1,d+l],[0,d+l]]);d+=l
  }
 }
 const smooth=(q,count)=>{
  const out=[]
  for(let i=0;i<=count;i++){
   const v=i/count*(q.length-1),j=Math.min(q.length-2,Math.floor(v)),t=v-j
   const g=m=>q[Math.max(0,Math.min(q.length-1,m))]
   out.push([0,1].map(d=>.5*(2*g(j)[d]+(g(j+1)[d]-g(j-1)[d])*t+(2*g(j-1)[d]-5*g(j)[d]+4*g(j+1)[d]-g(j+2)[d])*t*t+(3*g(j)[d]-g(j-1)[d]-3*g(j+1)[d]+g(j+2)[d])*t*t*t)))
  }
  return out
 }
 // 吊った帯。垂直に下り、横へ張り出し、長く下って裾が水平に跳ねる。4枚目だけ裾が垂れたまま終わる。
 const long=[[0,5.55],[.01,4.98],[.08,4.58],[.32,4.37],[.62,4.42],[.87,4.38],[1.02,4.06],[1.08,3.58],[1.13,3.1],[1.25,2.67],[1.51,2.42],[1.8,2.37],[2.02,2.43]]
 const drop=[[0,5.15],[.01,4.62],[.12,4.2],[.42,4.02],[.77,4.12],[1.03,3.92],[1.14,3.45],[1.16,2.9]]
 const small=[[0,4.35],[.08,3.95],[.32,3.72],[.6,3.62],[.75,3.22],[.83,2.8],[1.02,2.52],[1.26,2.48]]
 for(const [shape,a,b,w,y,m] of [[long,[13.2,19.15],[14.88,18.56],.6,0,46],[long,[13.02,19.62],[13.76,17.98],.58,.12,46],[long,[12.36,20.36],[12.47,19.1],.52,.2,42],
   [drop,[13.78,20.36],[14.84,19.94],.56,0,30],[small,[12.22,20.76],[13.42,20.62],.5,0,28],[small,[13.1,20.62],[14.12,20.3],.46,.26,28]]){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,reach=l/shape.at(-1)[0]
  const line=smooth(shape,m).map(([s,h])=>[a[0]+u*s*reach,h+y,a[1]+v*s*reach]),end=line.at(-1)
  sweep(line,[-v,u],w)
  for(const q of [line[0],end,line[Math.round(m*.36)]])for(const s of [-1,1])pole(q[0]-v*s*w*.47,q[2]+u*s*w*.47,q[1],7.9,.002,[.2,.19,.19])
 }
 // 敷物の奥から右手前へ並ぶ7枚。左の低い板から右へ高く、右端は外へ大きくふくらむ。
 for(const [deg,r,h,w,bend] of [[139,1.45,1.8,.56,.05],[116,1.46,2.33,.56,.07],[92,1.46,2.6,.56,.13],[68,1.45,2.55,.54,.16],[44,1.42,2.5,.52,.17],[20,1.33,2.72,.42,.14],[-13,1.2,2.36,.5,.3]]){
  const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),line=[]
  for(let i=0;i<=14;i++){
   const q=i/14,out=bend*(deg<0?Math.sin(Math.PI*q)*1.02:Math.sin(q*5.1)*.62-.3*q*q)
   line.push([O[0]+(r+out)*c,F+q*(h-F),O[1]+(r+out)*s])
  }
  sweep(line,[-s,c],w,[.58,.37,.2])
 }
 // 前屈みの施術椅子。白い布の胸当て、馬蹄形の顔当て、膝当て2個。
 for(const [x,z,a] of [[13.12,19.28,1.95],[13.98,19.46,1.5]]){
  const f=[Math.cos(a),Math.sin(a)],s=[-f[1],f[0]],maple=[.72,.5,.3]
  const at=(d,y,q)=>[x+f[0]*d+s[0]*q,y,z+f[1]*d+s[1]*q],vec=(d,y,q)=>[f[0]*d+s[0]*q,y,f[1]*d+s[1]*q]
  for(const q of [-.19,.19])slab(at(0,F+.045,q),vec(.31,.012,0),vec(0,.026,0),vec(0,0,.028),maple)
  for(const d of [-.24,.22])slab(at(d,F+.05,0),vec(.026,0,0),vec(0,.022,0),vec(0,0,.2),maple)
  for(const q of [-.15,.15])rod(at(-.04,.27,q),at(.03,.45,q),.082,[.6,.42,.27],9,10)
  rod(at(-.06,F+.06,0),at(.2,.92,0),.03,maple,0,6)
  slab(at(-.17,.55,0),vec(.12,-.03,0),vec(.006,.026,0),vec(0,0,.15),[.62,.44,.29])
  slab(at(.12,.83,0),vec(.07,.18,0),vec(-.03,.012,0),vec(0,0,.145),[.86,.84,.83])
  slab(at(.31,.7,0),vec(.09,.02,0),vec(-.004,.018,0),vec(0,0,.19),maple)
  for(let i=0;i<8;i++){
   const g=j=>{const q=-2.45+j*4.9/8;return at(.27+.02*Math.cos(q),1.1+.085*Math.cos(q),.1*Math.sin(q))}
   rod(g(i),g(i+1),.034,[.74,.6,.5],0,7)
  }
 }
 // 木の桶、右奥の小机と籠。
 profile(13.52,20.2,[[F,.19],[.22,.24],[.3,.235],[.44,.25],[.55,.23],[.55,.2],[.47,0]],[.44,.175,.075],9,16)
 profile(14.5,18.72,[[F,.26],[.9,.29],[.9,0]],[.6,.34,.17],1,14,.8)
 profile(14.5,18.72,[[.9,.33],[.935,.33],[.935,0]],[.36,.17,.09],1,16,.8)
 profile(14.58,18.78,[[.936,.085],[1.05,.092],[1.05,.075],[.96,0]],[.68,.5,.31],16,12)
 // 受付の丸卓、断り書き、黒い止まり木。
 profile(15.05,16.85,[[1.0,.35],[1.03,.36],[1.034,.35],[1.034,0]],[.28,.115,.07],0,24)
 pole(15.05,16.85,F,1.,.032,black)
 for(const a of [.4,1.97])slab([15.05,F+.024,16.85],[.29*Math.cos(a),0,.29*Math.sin(a)],[0,.014,0],[-.03*Math.sin(a),0,.03*Math.cos(a)],black)
 {
  const c=[15.12,16.77],r=[.763,.646],q=s=>[c[0]+r[0]*s,c[1]+r[1]*s]
  panel(q(-.2),q(.2),1.036,1.32,white,23,mark(914,158,110,78));panel([q(-.2)[0]-.02,q(-.2)[1]+.024],[q(.2)[0]-.02,q(.2)[1]+.024],1.036,1.32,beige)
 }
 rod([14.68,.74,17.3],[14.68,.78,17.3],.17,black,0,14)
 for(let i=0;i<4;i++){const a=i*1.571+.4,c=Math.cos(a),s=Math.sin(a);rod([14.68+.12*c,.74,17.3+.12*s],[14.68+.2*c,F,17.3+.2*s],.011,black,0,5);rod([14.68+.17*c,.3,17.3+.17*s],[14.68-.17*s,.3,17.3+.17*c],.008,black,0,4)}
 // 帯は壁際の支柱から卓の後ろを通る。飲食禁止札は手前の支柱。
 stanchion(p,14.06,16.94);stanchion(p,15.2,17.86);panel([14.06,16.94],[15.2,17.86],.974,1.04,red)
 {const r=[.763,.646],q=(s,d)=>[14.06+r[0]*s+.646*d,16.94+r[1]*s-.763*d];panel(q(-.17,.035),q(.17,.035),1.1,1.34,white,23,mark(800,246,84,60));panel(q(-.17,.028),q(.17,.028),1.1,1.34,beige)}
 // 円筒の腰掛け。小口まで同じ畝の布。
 const [ax,az]=arc(.14,.51),[bx,bz]=arc(-1.5,.51),l=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l
 for(let i=0;i<24;i++){
  const g=(j,q)=>{const t=tau*j/24;return [ax+ux*q-uz*.235*Math.cos(t),F+.238+.235*Math.sin(t),az+uz*q+ux*.235*Math.cos(t)]}
  const s=i*.0615,t=s+.0615
  face([g(i,0),g(i,l),g(i+1,l),g(i+1,0)],[.5,.43,.35],29,[[s,0],[s,l],[t,l],[t,0]])
  for(const q of [0,l]){const c=[ax+ux*q,F+.238,az+uz*q],y=j=>g(j,q)[1];face([c,g(i,q),g(i+1,q)],[.46,.41,.37],29,[[c[1],0],[y(i),0],[y(i+1),0]])}
 }
 // 案内板は曲面壁から離して2.58 mの全高を見せる。左から右へ読む向き。
 {
  const a=arc(1.42,back(1.42)+.075),b=arc(.4,back(.4)+.075),q=arc(1.42,back(1.42)),r=arc(.4,back(.4))
  panel(a,b,.62,3.2,white,23,mark(0,0,200,508));panel(q,a,.62,3.2,beige);panel(b,r,.62,3.2,beige)
  for(const y of [.62,3.2])face([[a[0],y,a[1]],[b[0],y,b[1]],[r[0],y,r[1]],[q[0],y,q[1]]],beige)
 }
}
// 353秒。右半分は動かない引戸、左半分だけが通れる。内側の誘導灯と金属の幕板を添える。
function exitDoor({panel,box}){
 panel([20.972,19.16],[20.972,16.95],2.64,2.93,[.5,.49,.47],13)
 box(20.925,18.62,2.655,.075,.62,.255,[.84,.83,.79]);panel([20.885,18.72],[20.885,18.35],2.69,2.88,white,25,mark(948,246,74,44))
 const u=21.03,a=16.985,b=18.075
 for(const [z,w] of [[b-.02,.045],[b-.12,.022],[a+.02,.045]])box(u,z,F,.045,w,2.6-F,chrome,13)
 for(const [y,h] of [[F,.075],[.985,.028],[2.555,.05]])box(u,(a+b)/2,y,.05,b-a,h,chrome,13)
 panel([u-.004,b-.13],[u-.004,a+.045],F+.075,.985,white,28);panel([u+.004,a+.045],[u+.004,b-.13],F+.075,.985,white,28)
 // 内側から裏返しに見える小さな札。文字は未読のため帯だけ。
 panel([u-.006,17.9],[u-.006,17.67],1.86,1.99,[.35,.5,.47]);panel([u-.008,17.89],[u-.008,17.68],1.93,1.975,[.21,.3,.29])
}
// 3-19。白い樹脂の置き灯。頂 1.18 m、写真に入る上の二段と輪になった先端を、同じ角度の鉛直面へ戻した。
// 二段目より下は枠外。形を決められないため、飾りのない円い台だけで受ける。
function softLamp({face,profile,rod}){
 const x=21.470,z=20.946,e=[-.927,-.375],d=[.375,-.927]
 const aim=([a,y,b])=>[-S*a-C*b,y,-C*a+S*b]
 const skin=(rows,n,at)=>{
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const q=[at(rows[j-1],i),at(rows[j-1],i+1),at(rows[j],i+1),at(rows[j],i)]
   face(q.map(p=>p[0]),q.map(p=>aim(p[1])),36)
  }
 }
 // 折れ目では面の向きを共有しない。
 for(const list of [
  [[.862,.117],[.868,.138],[.880,.149],[.897,.154],[.915,.153],[.935,.148],[.955,.139],[.974,.126],[.990,.107],[.998,.092]],
  [[.996,.090],[1.003,.098],[1.013,.101],[1.026,.096],[1.042,.084],[1.060,.069],[1.078,.056],[1.096,.045],[1.108,.038]]
 ]){
  const rows=list.map(([y,r],j)=>{
   const a=list[Math.max(0,j-1)],b=list[Math.min(list.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])
   return [y,r,(b[0]-a[0])/l,-(b[1]-a[1])/l]
  })
  skin(rows,28,([y,r,h,v],i)=>{const t=tau*i/28,c=Math.cos(t),s=Math.sin(t);return [[x+r*c,y,z+r*s],[h*c,v,h*s]]})
 }
 profile(x,z,[[.108,.118],[.864,.118]],[.60,.60,.585],32,24)
 // 先端。細くなりながら一周し、首の脇へ戻る。[横、高さ、太さ]
 const key=[[-.002,1.07,.046],[-.002,1.108,.0355],[.010,1.139,.026],[.026,1.155,.022],[.0445,1.1615,.0195],[.0625,1.152,.0155],[.0755,1.134,.011],[.078,1.112,.0085],[.0735,1.092,.0068],[.064,1.076,.005]]
 const path=[]
 for(let j=0;j<key.length-1;j++)for(let i=0;i<3;i++){
  const t=i/3,g=n=>key[Math.max(0,Math.min(key.length-1,j+n))],[o,a,b,c]=[-1,0,1,2].map(g)
  path.push([0,1,2].map(m=>.5*(2*a[m]+(b[m]-o[m])*t+(2*o[m]-5*a[m]+4*b[m]-c[m])*t*t+(3*a[m]-o[m]-3*b[m]+c[m])*t*t*t)))
 }
 path.push(key[key.length-1])
 const tube=path.map(([s,y,r],j)=>{
  const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])
  return [s,y,r,-(b[1]-a[1])/l,(b[0]-a[0])/l]
 })
 skin(tube,12,([s,y,r,a,b],i)=>{
  const t=tau*i/12,c=Math.cos(t),k=Math.sin(t),n=[e[0]*a*c+d[0]*k,b*c,e[1]*a*c+d[1]*k]
  return [[x+e[0]*s+r*n[0],y+r*n[1],z+e[1]*s+r*n[2]],n]
 })
 // 首に巻いた黒いコードと、宙に下がった差込み。長い方の行き先は写真の枠外。
 const at=([s,y,f])=>[x+e[0]*(s-.0105)+d[0]*f,y,z+e[1]*(s-.0105)+d[1]*f]
 for(const line of [
  [[-.012,1.14,-.012],[-.006,1.143,.018],[.028,1.097,.046],[.068,1.091,.02]],
  [[.068,1.091,.02],[.05,1.101,.026],[.036,1.112,.014]],
  [[.068,1.091,.02],[.088,1.079,.02],[.118,1.04,.03],[.137,1.004,.034]],
  [[.068,1.091,.02],[.086,1.052,.045],[.106,1.012,.055],[.12,.975,.077],[.134,.93,.096],[.137,.895,.098],[.12,.862,.07]]
 ])for(let j=1;j<line.length;j++)rod(at(line[j-1]),at(line[j]),.0024,black,0,6)
 rod(at([.137,1.004,.034]),at([.141,.980,.035]),.0062,black,0,7);rod(at([.141,.980,.035]),at([.149,.946,.037]),.0105,black,0,7)
 for(const s of [-.004,.004])rod(at([.149+s,.946,.037]),at([.1505+s,.930,.037]),.0016,silver,0,4)
}
// 3-19。持ち帰り専用の窓口。写真を撮った位置と向きを b14 の割付から解き、部品の寸法を戻した。
// 屋内の客席、列の仕切り、立て看板は会期写真に見当たらないので置かない。
function takeaway(p,pane){
 const {panel,box,face,profile,rod,slab}=p
 const zinc=[.615,.62,.615],alloy=[.74,.74,.715],plate=[.80,.80,.775],kraft=[.80,.61,.415],fade=[.17,.172,.17]
 face([[21.068,F,16.99],[21.068,F,23.95],[23.05,.007,23.95],[23.05,.007,16.99]],paper,12)
 // 出口まわりの沓摺、方立、梁は従来の位置のまま。
 box(21.049,18.05,F-.037,.21,2.221,.037,silver)
 for(const v of [16.96,19.145])box(21.206,v,.14,.112,.062,2.801,silver)
 box(21.212,18.066,2.821,.11,2.266,.107,silver)
 // 角を落とした額縁。[左、右、下、上]、幅、奥の面、手前の面。
 const ring=([l,r,b,t],w,back,front,color,k=30,e=0)=>{
  const at=(i,s,u)=>[u,i>1?t-s:b+s,i===1||i===2?r-s:l+s]
  const strip=(s,u,q,v)=>{for(let i=0;i<4;i++){const j=(i+1)%4;face([at(i,s,u),at(j,s,u),at(j,q,v),at(i,q,v)],color,k)}}
  strip(0,back,0,front-e);strip(e,front,w-e,front);strip(w,front-e,w,back)
  if(e){strip(0,front-e,e,front);strip(w-e,front,w,front-e)}
 }
 const cloth=([l,r,b,t],u,type,shift,sink=0)=>face([[u,b,l],[u,b,r],[u,t,r],[u,t,l]],[type,shift,sink],11,[[0,0],[r-l,0],[r-l,t-b],[0,t-b]])
 panel([21.142,19.176],[21.142,21.767],.12,2.947,fade,32);panel([21.142,21.767],[21.142,23.955],.12,.93,fade,32)
 // 出口と窓口の間、3列4段。鋼の角枠の中に、布を張った枠を金物で吊る。
 const kinds=[[2,1,0],[3,1,1],[2,2,0],[0,0,0]]
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const l=19.159+.8693*i,b=.239+.677*j,q=s=>[l+s,l+.8693-s,b+s,b+.677-s]
  ring(q(.023),.052,21.17,21.232,zinc,30,.006);ring(q(.092),.015,21.185,21.222,alloy,30)
  cloth(q(.104),21.194,kinds[j][i],.137*i+.31*j)
  for(const v of [l+.22,l+.65])for(const y of [b+.077,b+.588])box(21.2,v,y,.026,.032,.012,fade,32)
  box(21.2,l+.4346,b+.664,.03,.02,.026,zinc,30)
 }
 for(let i=1;i<3;i++)box(21.192,19.159+.8693*i,.239,.05,.013,2.708,alloy,30)
 for(let j=1;j<4;j++)for(const g of [-.007,.007])box(21.192,20.4715,.2345+.677*j+g,.05,2.59,.008,alloy,30)
 box(21.187,21.7585,.141,.09,.021,2.806,zinc,30);box(21.187,19.1875,.141,.09,.017,2.806,zinc,30)
 // 棚下の三枚と、ボルトで留めた裾の板。
 for(let i=0;i<3;i++){
  const l=21.767+.7293*i,r=l+.7293
  ring([l+.009,r-.009,.239,.905],.046,21.17,21.232,zinc,30,.006);ring([l+.057,r-.057,.287,.857],.03,21.18,21.214,[.42,.43,.425],30)
  cloth([l+.08,r-.08,.31,.834],21.196,3,.19+.27*i,i)
  for(const v of [l+.03,r-.03])rod([21.232,.262,v],[21.239,.262,v],.0095,alloy,30,6)
 }
 panel([21.236,19.176],[21.236,23.949],.112,.241,zinc,30);face([[21.142,.241,19.176],[21.236,.241,19.176],[21.236,.241,23.949],[21.142,.241,23.949]],fade,32)
 for(let i=0;i<7;i++)rod([21.236,.187,19.35+.729*i],[21.243,.187,19.35+.729*i],.0095,alloy,30,6)
 face([[21.236,.136,21.767],[21.236,.136,23.949],[21.375,.127,23.949],[21.375,.127,21.767]],[.43,.45,.46],33);box(21.379,22.858,.104,.008,2.182,.026,zinc,30)
 // 店名と献立は、B2 判の横二枚を並べた一つの鋼の額。壁から少し離す。
 ring([19.565,21.165,1.296,1.903],.05,21.305,21.375,zinc,30,.003)
 panel([21.308,19.567],[21.308,21.163],1.298,1.901,fade,32)
 box(21.35,20.3675,1.346,.05,.055,.507,zinc,30);panel([21.3765,20.3667],[21.3765,20.3683],1.297,1.902,fade,32)
 panel([21.366,19.615],[21.366,20.34],1.346,1.853,white,31,print(0,724,424,300))
 panel([21.366,20.395],[21.366,21.115],1.346,1.853,white,31,print(0,0,1024,724))
 for(const v of [19.85,20.92])for(const y of [1.36,1.80])box(21.26,v,y,.09,.05,.04,zinc,30)
 // 凹みの端壁と天井。元の面は無地で、実物の継ぎ目と淡い灰色がない。
 panel([21.142,23.949],[22.757,23.949],0,2.936,plate,32)
 face([[21.142,2.936,16.95],[22.757,2.936,16.95],[22.757,2.936,23.95],[21.142,2.936,23.95]],plate,32);box(21.2245,22.861,2.9,.165,2.176,.035,plate,32)
 // 引違い窓。左が受取、右が注文の開き。奥の障子は手前の後ろへ重なる。
 box(21.085,22.861,1.1,.11,2.188,.06,alloy,32)
 for(const u of [21.047,21.102])box(u,22.835,1.16,.012,2.07,.015,alloy,32)
 box(21.0925,21.7835,1.1,.125,.033,1.785,alloy,32);box(21.0925,23.911,1.1,.125,.088,1.785,alloy,32)
 box(21.11,22.861,2.82,.15,2.188,.058,alloy,32);box(21.183,22.861,2.88,.022,2.182,.013,[.83,.74,.54],32);panel([21.166,21.767],[21.166,23.949],2.876,2.947,zinc,30)
 for(const [l,r,a,b] of [[22.456,23.60,21.082,21.122],[22.31,23.454,21.027,21.067]]){
  ring([l,r,1.178,2.812],.066,a,b,alloy,32,.004);box((a+b)/2,(l+r)/2,1.24,b-a-.006,r-l-.128,.036,alloy,32)
  pane.panel([b-.015,l+.064],[b-.015,r-.064],1.272,2.748,white,0)
 }
 for(const y of [1.207,1.651,2.344])box(21.047,22.306,y,.03,.01,.05,black)
 for(const y of [2.70,1.205])box(21.082,22.444,y,.026,.026,.026,alloy,32)
 // 窓の中。左の開きから見える紙箱のほかは厨房の設備を読めないため、囲いと台だけにとどめる。
 const room=[.60,.585,.54]
 panel([20.051,21.735],[20.051,23.971],F,2.946,room,37);for(const v of [21.74,23.971])panel([20.041,v],[21.05,v],F,2.945,room,37)
 face([[20.05,2.90,21.74],[21.05,2.90,21.74],[21.05,2.90,23.971],[20.05,2.90,23.971]],room,37);box(20.79,22.855,1.075,.49,2.228,.042,[.55,.55,.53],37)
 box(20.88,22.66,1.119,.25,.30,.10,kraft,37);box(20.62,23.3,1.119,.28,.36,.25,[.52,.36,.22],37)
 // 鋼板の棚と、窓までの淡い木の板。
 box(21.23,22.86,.905,.19,2.17,.025,zinc,30);panel([21.1375,21.775],[21.1375,23.945],.93,1.10,[.80,.655,.455],34)
 // 手前のガラスの外側へ貼った札。
 panel([21.1095,22.534],[21.1095,22.831],1.95,2.16,white,35,print(636,724,212,150));panel([21.1095,23.234],[21.1095,23.531],1.95,2.16,white,35,print(636,874,212,150))
 // 棚の上。A4の献立三枚。障子の下へ立て掛ける。
 for(const l of [22.82,23.153,23.498]){
  const t=.225,c=Math.cos(t),s=Math.sin(t),on=(a,b,d)=>[21.202-s*b+c*d,.932+c*b+s*d,l+a]
  const flat=(a,b,w,h,d,color,k,q)=>face([on(a,b,d),on(a+w,b,d),on(a+w,b+h,d),on(a,b+h,d)],color,k,q)
  slab(on(.109,.153,-.003),[0,0,.109],[-s*.153,c*.153,0],[c*.003,s*.003,0],[.47,.165,.15],32)
  flat(.005,.005,.208,.296,.002,white,35,print(424,724,212,300))
 }
 // 焦茶の盆と、畳んだ襠のある紙袋、撚り紐の取手。
 {
  const [a,b,l,r]=[21.12,21.31,22.42,22.79],i=.014,q=(s,y)=>[[a+s,y,l+s],[b-s,y,l+s],[b-s,y,r-s],[a+s,y,r-s]],o=q(0,.946),n=q(i,.935),m=q(i*.8,.9305),brown=[.27,.125,.075]
  face(n,brown,32);for(let j=0;j<4;j++){const k=(j+1)%4;face([o[j],o[k],n[k],n[j]],brown,32);face([m[j],m[k],o[k],o[j]],brown,32)}
 }
 {
  const x=21.2225,z=22.655,lo=.937,hi=1.142,at=(u,v,y)=>[x+.0775*u,y,z+.11*v]
  for(const s of [-1,1]){
   face([at(s,-1,lo),at(s,1,lo),at(s,1,hi),at(s,-1,hi)],kraft,32)
   for(const g of [-1,1])face([at(g,s,lo),at(0,s*.985,lo),at(0,s*.965,hi),at(g,s,hi)],kraft.map(v=>v*(g<0?.97:1)),32)
   const cord=i=>[x+s*.071,1.10+.13*Math.sin(Math.PI*i/14)**.6,z-.047*Math.cos(Math.PI*i/14)]
   for(let i=0;i<14;i++)rod(cord(i),cord(i+1),.0031,[.90,.75,.56],32,6)
  }
  face([at(-.99,-.95,1.09),at(.99,-.95,1.09),at(.99,.95,1.09),at(-.99,.95,1.09)],kraft.map(v=>v*.55),32)
 }
 // 消毒液。胴の前側だけに青い札を巻く。
 profile(21.275,22.918,[[.93,.027],[1.066,.028],[1.082,.022],[1.09,.012],[1.104,.012],[1.104,.018],[1.121,.018],[1.121,.006],[1.147,.006]],[.93,.94,.95],32,14)
 slab([21.291,1.151,22.918],[.024,0,0],[0,.005,0],[0,0,.008],[.93,.94,.95],32)
 {const g=(i,y)=>[21.275+.0288*Math.cos(-1.3+.325*i),y,22.918+.0288*Math.sin(-1.3+.325*i)],t=print(848,724,70,90),x=i=>t[0][0]+(t[1][0]-t[0][0])*i/8;for(let i=0;i<8;i++)face([g(i,.955),g(i+1,.955),g(i+1,1.055),g(i,1.055)],white,35,[[x(i),t[0][1]],[x(i+1),t[0][1]],[x(i+1),t[2][1]],[x(i),t[2][1]]])}
 // 透明な袋に入った紙の杯の重ねと、その上の白い紙の包み。
 for(let j=0;j<6;j++){const y=.932+j*.0235;profile(21.25,21.885,[[y,.041],[y+.02,.048],[y+.024,.05],[y+.027,.048]],kraft,32,14)}
 box(21.25,21.885,1.083,.075,.098,.074,[.93,.93,.92],32);panel([21.2885,21.838],[21.2885,21.932],1.088,1.152,white,35,print(918,724,106,90));panel([21.214,21.8355],[21.286,21.8355],1.088,1.152,white,35,print(918,724,106,90))
 {
  const levels=[[.931,.058],[.97,.061],[1.05,.063],[1.12,.066],[1.166,.058],[1.19,.03],[1.215,.036]],g=(i,[y,r])=>{const t=tau*i/16,q=r*(1+.055*Math.sin(3*t+y*60)+.03*Math.sin(7*t));return [21.25+q*Math.cos(t),y,21.885+q*Math.sin(t)]}
  for(let j=1;j<levels.length;j++)for(let i=0;i<16;i++)pane.face([g(i,levels[j-1]),g(i+1,levels[j-1]),g(i+1,levels[j]),g(i,levels[j])],white,1,[[i/16,0],[(i+1)/16,0],[(i+1)/16,1],[i/16,1]])
 }
 softLamp(p)
}

// 区画が外れたら detail-assets が子と材質を解放する。閉じた元扉は近接時だけ退ける。
export function philippinesVisit(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label==='3-14-0')
 if(!base||!meshes.some(m=>m.name==='P09 入口の編み材'))return
 const index=base.geometry.index
 if(index.count!==278379)return
 const doors=[0,1,2,3,43,44,45,46]
 // 窓口まわりの平らな織物の面と、その裏で壁に重なる面。実寸の枠と布へ替える。
 for(let j=58;j<78;j++)doors.push(j)
 let built=false
 meshes.philippinesView=p=>{
  if(built||p.y>31||(p.x-190)**2+(p.z+66)**2>43*43)return
  const tex=artwork(mobile),sign=notices(mobile),mat=finish(light,tex,sign,hainPrint(mobile)),b=parts(),pane=parts()
  forecourt(b);entrance(b);exhibition(b);dancing(b);shop(b);photoBooth(b);racks(b);wellness(b);exitDoor(b);takeaway(b,pane)
  const m=b.build(mat,'開口・織物の森と映像・撮影端末・売店・ヒロット・ハイン')
  attachDetail(base,m)
  attachDetail(base,pane.build(glazing(light),'販売窓口のガラス'))
  for(const j of doors)index.array[j*3+1]=index.array[j*3+2]=index.array[j*3]
  index.needsUpdate=true
  meshes.philippinesReady=built=true
 }
}
