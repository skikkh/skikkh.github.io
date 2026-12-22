// 台帳020。正面左を原点、東から見て右が u、奥が v。単位 m。
// 外周開口は b14、内側の曲線は点群の反射帯、展示列・店舗の奥行きは会期映像からの近似。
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
 [[21.03,19.28],[14,19.28]],[[14,19.28],[10.52,21.26]],
 [arc(6),[17.1,9.16]],[[9.34,20.23],[10.31,19.61]]
]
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
 // 撮影ブース前、売店の中央島と壁棚、スタンプ、ウェルネス前の衝立と受付
 [20.68,8, .87,4.45],[20.68,13.45,.88,6.31],[18.42,13.54,1.3,4.85],
 [18.42,10.86,.62,.62],[19.12,18.87,3.31,.76],[16.35,18.84,2.12,.81],
 [14.35,17.86,1.9,2.52],[12.48,19.02,1.99,1.22],[13.54,16.86,3.53,1.91],
 [6.37,17.5,2.64,.7],[6.37,18.45,2.64,.7]
]
const rope=[[[18.74,6.01],[18.74,9.32]],[[18.74,9.32],[19.28,9.32]],[[15.48,16.15],[15.48,18.39]]]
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
  if(v<17.22||v>23.69||(u<21.48&&v>18.88)||(u<21.91&&v>21.56))return false
  return Math.max(0,F*(23.05-u)/1.92)
 }
 if(u<0||v>26.5)return
 if(v<.5)return u>9.24&&u<11.89?.082+.059*Math.max(0,v*2):false
 if(u<.41||v>21.01||v<2.58&&u<9.22||v<5.97&&u>11.9||
    v<5.97&&v>5.42&&(u<2.35||u>5.33)||u<2.35&&v<5.97||
    u>20.8&&(v<17.22||v>18.88)||v>19.01&&u>10.24)return false
 for(const [p,q] of walls)if(stop(u,v,p,q,.275))return false
 for(const [p,q] of rows)if(stop(u,v,p,q,.53))return false
 for(const [p,q] of rope)if(stop(u,v,p,q,.24))return false
 for(const rect of furniture)if(inside(u,v,...rect))return false
 const a=((u-8.8)*.84+(v-11.4)*.54)/.9972,b=((u-8.8)*.54-(v-11.4)*.84)/.9972
 if(Math.abs(b)<6.34&&Math.abs(a-screenAxis(b))<.445)return false
 if(u<10.75&&v>19.2&&u>10.15)return false
 return F
}

// 一枚の描画面に掲示と投影の図柄を組む。実写の貼込みなし。読めない細字は行の分布のみ。
function artwork(small){
 const el=document.createElement('canvas'),w=small?1024:1536
 el.width=el.height=w
 const c=el.getContext('2d')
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
   for(let i=0;i<end;i+=g*.75)rect(x+i,y+j*g,g*(.3+.38*rand()),g*.35,k)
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
 plaque(402,1056,300,234,()=>{
  rect(0,0,300,234,milk)
  txt(150,51,'PHILIPPINE PAVILION',15,ink)
  const fabric=c.createLinearGradient(42,62,258,90)
  for(let j=0;j<48;j++){
   const k=['#67362b','#312539','#956232','#bf594b','#5d2328','#3f695e','#29253a','#745536'][Math.floor(j/3)%8]
   fabric.addColorStop(j/48,k);fabric.addColorStop((j+.74)/48,j%3?'#463e4d':'#a88272')
  }
  txt(150,135,'HAIN',87,fabric)
  txt(150,176,'T A K E O U T',27,'#8c3030')
  txt(150,205,'ハインテイクアウト',14,ink)
 })
 plaque(702,1056,472,343,()=>{
  // 3-20 の貼紙時点。覆われた品名は書かず、価格とテープだけを残す。
  const tape='#ba916d',maroon='#6c2b29'
  rect(0,0,472,343,'#f4f3f3')
  const label=(x,y,n,t,price)=>{
   oval(x-7,y-1.5,4.6,4.6,maroon)
   txt(x-7,y,String(n).padStart(2,'0'),4,'#fff')
   txt(x,y,t,5.4,ink,'left')
   lines(x,y+3,45,1,3,ink)
   txt(x,y+14,price,5.6,maroon,'left')
   lines(x,y+17,66,2,4,'#473424b2')
  }
  txt(153,24,'A P P E T I Z E R S   前菜',6.7)
  label(77,39,1,'LUMPIANG BINONDO','¥1,200')
  label(214,39,2,'','¥800')
  for(let j=0;j<3;j++)oval(40+j*3,42+j*4,20,2,['#a67537','#dcbb72','#8f5e28'][j],-.48)
  for(let j=0;j<4;j++)oval(170+j*7,59-j*5,5,6,'#978135')
  rect(197,33,45,12,tape)
  txt(161,94,'E N T R É E　メイン料理',7)
  txt(85,102,'RICE SETS',5.6,ink,'left');txt(85,109,'ごはんセット',5.2,ink,'left')
  lines(125,99,116,2,6,ink)
  const plates=['ADOBONG MANOK SA GATA','','LECHON BISAYA','RELLENONG TALONG','BAM I GUISADO']
  for(let j=0;j<5;j++){
   const x=j===4?51:37+j%2*136,y=j===4?257:134+Math.floor(j/2)*48
   oval(x,y,22,15,'#c2b7ad');oval(x,y-2,21,14,'#fff')
   for(let i=0;i<33;i++)oval(x+rand()*26-14,y-8+rand()*14,4,2.6,['#9d6222','#8f4e24','#75342b','#6f4925','#d4a563'][j],rand()*2.3)
   if(j<4)oval(x+9,y-8,8,5.5,'#9e77ad')
   label(j===4?25:x+28,j===4?279:y-8,j+3,plates[j],['¥2,900','¥2,900','¥1,900','¥1,600','¥1,900'][j])
  }
  rect(186,119,103,12,tape)
  txt(60,236,'N O O D L E S　麺類',6.5)
  txt(185,216,'J U I C E S　ジュース　¥700',6.5)
  for(let j=0;j<4;j++){
   const x=155+54*(j%2),y=231+47*(j>>1),k=['#dbc899','#d89912','#efb237','#577432'][j]
   poly(k,x-9,y,x+9,y,x+6,y+21,x-6,y+21)
   oval(x,y,9,3,k);oval(x+7,y+16,6,5,k)
   txt(x,y+31,['Buko Juice','Calamansi Juice','Mangga Juice',''][j],4.8)
   lines(x-16,y+34,32,2,3,ink)
   if(j===3){rect(x-9,y+4,21,9,tape);rect(x-12,y+24,23,8,tape)}
  }
  txt(402,14,'Prices inclusive of Japanese consumption tax',4.8,maroon)
  lines(351,17,65,1,4,maroon)
  txt(375,35,'D E S S E R T S   &   S N A C K S　デザート＆スナック',5.9)
  label(387,53,8,'BIBINGKA GALAPONG','1,800')
  oval(359,59,19,14,'#afaf8b');oval(359,58,15,12,'#cd9855')
  for(let j=0;j<15;j++)oval(350+rand()*19,51+rand()*12,3,2,'#ffe1a3')
  label(348,87,9,'PALITAW','¥800')
  for(let j=0;j<6;j++)oval(299+j*6,111-j*4,5,5,'#bcbaa9')
  label(378,132,10,'HALO-HALO','¥1,900')
  for(let j=0;j<5;j++)oval(356,158-j*5,6+j,4,[ink,'#bc8b44','#822632','#b87f28','#865358'][j])
  label(369,179,11,'SOFT ICE CREAM','')
  txt(402,207,'Wafer Cone　¥550',5.7);txt(402,215,'Sweet Cone　¥900',5.7)
  poly('#c2984c',332,199,351,199,340,216)
  for(let j=0;j<5;j++)oval(341,199-j*4,10-j*1.5,3.3,j%2?'#765788':'#bbaacc')
  rect(311,180,19,35,tape)
  txt(354,229,'ICE CREAM SCOOP　アイスクリーム・スクープ　¥650',5.5)
  for(let j=0;j<11;j++){
   const x=j<5?287+j*35:267+(j-5)*35,y=j<5?257:303
   poly('#bd7a25',x-9,y,x+9,y,x+7,y+13,x-7,y+13)
   oval(x,y,10,3,'#ae692d');oval(x,y-3,8,6,['#dd972f','#824997','#d4ae73','#663426','#ecc062','#cfa57c','#c58375','#e2a427','#a67a51','#deb941','#f1d9aa'][j])
   oval(x+7,y-7,1,8,'#7d3c18',.55)
   txt(x,y+8,'HAIN',4)
   lines(x-13,y+16,26,3,3,ink)
  }
  txt(79,322,'A L L E R G Y',4.8)
  for(let j=0;j<9;j++){
   oval(18+j*15,331,5,5,j<4||j===8?'#5e794d':'#985945')
   oval(18+j*15,331,4,4,'#f9f3ec')
  }
 })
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
 for(const [i,title] of ['CLAIM HERE','ORDER HERE','','LOVE THE PHILIPPINES'].entries()){
  rect(i*290,1402,290,102,i===3?milk:ink)
  txt(i*290+145,i===3?1443:1464,title,i===3?21:32,i===3?ink:milk)
 }
 // 3_13の4杯は横一列。文字を読めなかった4杯目は印字の行を残す。
 plaque(870,1469,290,35,()=>{
  rect(0,0,290,35,milk)
  txt(145,7,'JUICES   ジュース   ¥700',6.3)
  for(let j=0;j<4;j++){
   const x=44+j*66,k=['#ddbc8c','#e8a62e','#efb332','#789844'][j]
   poly(k,x-8,10,x+8,10,x+5,23,x-5,23)
   oval(x,10,8,1.64,k)
   if(j<3)txt(x,28,['Buko Juice','Calamansi Juice','Mangga Juice'][j],5.4)
   else lines(x-16,25,32,1,3,ink)
   lines(x-16,30,32,1,3,ink)
  }
 })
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
 // 3_13の中央メニュー。壁面の覆いを外さず、卓上の判読できる行だけ別に描く。
 plaque(1513,503,23,134,()=>{
  rect(0,0,23,134,'#f4f3f3')
  c.translate(0,134);c.rotate(-Math.PI/2)
  txt(51,9,'UKOY',6.1,ink,'left');txt(82,9,'¥800',6.1)
  lines(51,12,65,2,3,ink)
  for(let j=0;j<6;j++)oval(15+3*j,16-j*1.5,6,4,'#a17c31')
 })
 const tex=new T.CanvasTexture(el)
 tex.anisotropy=2
 tex.addEventListener('dispose',()=>{el.width=el.height=1})
 return tex
}

// 近景でだけ生成。床・吊材・印字・照明は面の種別とUVを分ける。
function finish(light,tex){
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
  uniforms:{...light.uniforms,printing09:{value:tex}},
  vertexShader:'attribute float finish09;varying float part09;\n'+vert.replace('U=uv;', 'U=uv;part09=finish09;'),
  fragmentShader:varying+air+`
 varying float part09;
 uniform float captureFloor;
 uniform sampler2D printing09;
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
      if(p.x>21.2){
        r*=1.-.24*dim;
        if(p.y>19.38&&p.y<21.48&&p.x>21.348){
          float shine09=.17*(1.-dim)*smoothstep(.15,.75,eye.y+1.7*(h-1.1));
          vec2 glass09=vec2(p.y+eye.z*.68,h+eye.y*.361);
          float canopy09=noise09(floor(glass09*43.))*.38+noise09(floor(glass09*11.))*.32;
          float shade09=smoothstep(.54,.94,canopy09+.18*sin(6.*glass09.x)+.14*cos(8.*glass09.y));
          vec3 mirror09=mix(vec3(.726,.835,.906),vec3(.195,.303,.212),shade09);
          r=mix(r,mirror09,shine09+.19*rim);
          r*=.975-.17*shade09*(1.-dim);
        }
      }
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
    // 3-19。窓脇の金属枠の内側、織り込まれた細い菱形と面に映る空。
    float y09=h*7.3+.021*grain;
    float x09=p.y*13.+.061*sin(211.*p.y)+.029*grain;
    float fold09=abs(fract(y09)-.5);
    float zig09=max(line09(x09+fold09,.076),line09(x09-fold09,.076));
    float stitch09=line09(4.*x09,.12);
    float gloss09=.62*smoothstep(.59,1.07,h+eye.y*.76-.915)+rim*.42;
    r=mix(r*vec3(.56,.58,.61),vec3(.786,.635,.469),.719*zig09+.18*stitch09);
    r*=mix(.94,.61,dim)*(.88+.19*grain);
    r+=mix(vec3(.32,.396,.489),vec3(.162,.114,.092),dim)*gloss09;
  }else if(k<12.5){
    r=mix(vec3(.60,.585,.56),vec3(.234,.168,.114),dim)*(.89+.18*grain);
    r+=vec3(.39,.172,.086)*exp(-abs(p.x-10.56)*.34-abs(p.y)*.35)*dim;
    r+=vec3(.43,.28,.176)*exitlight;
    r*=1.-.18*max(line09(p.x*2.,.005),line09(p.y*2.,.005));
  }else if(k<13.5){
    r*=vec3(.85,.92,1.)*(.84+.25*grain)+rim*.26;
    if(h<.704&&p.y<0.)r*=(1.-.58*dim)*(.832+.194*abs(N.y));
    if(p.x>21.05&&p.y>19.15){
     float soft09=.5+.5*cos(8.*eye.z+1.4*p.y);
     float hair09=noise09(floor(vec2(p.x*346.+h*242.,p.y*6.)));
     r+=vec3(.358,.386,.439)*(.12+soft09*.42+hair09*.23);
     r=mix(r,r*vec3(.51,.39,.339)+.066*soft09,dim);
    }
  }else if(k<14.5){
    float alpha09=texture2D(printing09,U).a;
    if(alpha09<.34)discard;
    r=vec3(.44,.324,.257)*(.94-.379*alpha09);
  }else{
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
  }
  if(p.x>17.61&&p.x<21.08&&p.y>10.28&&p.y<16.96&&h>.42&&h<3.1&&k<9.5){
   float pool09=.5+.5*cos((p.y-6.2)*9.52);
   float lit09=exp(-1.34*abs(p.x-19.71));
   r*=vec3(.984,.93,.884)*(.85+.27*lit09+.4*pool09*lit09);
   if(p.x>20.43&&h>.83)r*=.61+.41*smoothstep(.04,.63,1.-fract((h-.864)*1.96));
   if(p.x<19.09&&h<.925)r*=.55+.4*smoothstep(.0,.41,.94-h);
   r+=vec3(.174,.128,.067)*lit09*pow(pool09,3.);
  }
  gl_FragColor=vec4(haze(max(r,vec3(.0)),P),1.);
 }`})
 mat.addEventListener('dispose',()=>tex.dispose())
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
   pos.push(...xyz(...points[j]));col.push(...color);kind.push(k);uvs.push(...(coords[j]||uv[0]))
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
 const pole=(x,z,y,h,r,col,k=0)=>profile(x,z,[[y,r],[h,r],[h,0]],col,k,7)
 function build(mat,name){
  const g=new T.BufferGeometry()
  for(const [a,f,n] of [['position',pos,3],['color',col,3],['uv',uvs,2],['finish09',kind,1]])g.setAttribute(a,new T.Float32BufferAttribute(f,n))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='P09 '+name;m.userData.group=14
  return m
 }
 return {face,panel,box,top,profile,pole,build}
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
 for(let j=0;j<walls.length;j++){
  const [a,b]=walls[j],warm=j>=9&&j<12
  panel(a,b,F,7.99,warm?wood:dark,warm?1:0)
 }
 panel([20.98,5.71],[20.98,16.951],F,7.95,wood,1)
 panel([20.98,16.945],[20.98,19.28],2.92,7.95,wood,1)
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
  panel(a,e,F,7.9,black)
  panel(arc(b,-.024),arc(c,-.024),.292,3.66,white,6,[[i/48,.751],[(i+1)/48,.751],[(i+1)/48,.998],[i/48,.998]])
  panel(arc(b,.22),arc(c,.22),F,7.93,wood,1)
  if(!i||i===47)panel(arc(i?c:b,-.024),arc(i?c:b,.22),F,7.87,dark)
  // 円弧に沿った足もとの葉形。
  for(let j=0;j<3;j++){
   const a=screenAxis(b)-1.67-j*.54
   const w=.225+.044*Math.cos(i*2.44+j),t=.032*Math.sin(i*.83+j)
   const leaf=(d,z)=>{const [x,v]=aisle(a+.092+d*w-z*t,b+.121+z*w+d*t);return [x,F+.003,v]}
   face([leaf(-.5,-.46),leaf(-.5,.46),leaf(.5,.46),leaf(.5,-.46)],paper,14,tile(160+60*((i+3*j)%4),1336,60,64))
  }
 }
 panel([9.34,20.19],[10.31,19.57],F,3.54,paper,4,tile(1414,1198,120,200))
}
function shop({face,panel,box,top,pole,profile}){
 // 右側の写真ブースと売店の下がり天井、縁の手摺とライン照明。
 box(20.016,12.46,3.03,2.035,13.5,.335,[.625,.537,.426],9)
 for(const y of [3.54,4.19])box(19.03,12.46,y,.034,13.37,.044,silver)
 for(let i=0;i<=12;i++)pole(19.03,5.78+i*1.11,3.36,4.19,.017,silver)
 box(19.54,12.36,3.006,.054,12.96,.026,paper,10)
 for(let j=0;j<19;j++){
  const z=6.2+j*.66
  pole(20.02,z,2.83,3.06,.063,dark)
  pole(20.02,z,2.817,2.83,.056,paper,10)
 }
 for(const [a,b] of rope){
  for(const [x,z] of [a,b])profile(x,z,[[F,.16],[F+.024,.16],[F+.061,.019],[1.064,.019],[1.091,.042],[1.114,0]],silver)
  panel(a,b,.974,1.04,red)
 }
 for(const z of [7.04,8.92]){
  box(20.82,z,.24,.38,1.16,2.11,paper)
  panel([20.624,z+.452],[20.624,z-.452],.396,2.186,white,4,tile(778,1402,92,102))
  panel([20.619,z+.45],[20.619,z-.45],1.865,2.18,white,4,tile(402,1290,300,108))
  for(const t of [z-.476,z+.476])box(20.623,t,.394,.026,.038,1.8,paper,10)
  box(20.635,z,F,.325,1.04,.1,wood,1)
  box(20.534,z,.976,.21,.98,.041,silver)
  pole(20.577,z,1.017,1.063,.04,red)

 }
 panel([18.976,9.27],[18.976,7.61],3.073,3.72,white,4,tile(1174,1056,362,142))
 // 陳列台。袋の襠と提げ手、籠、菓子缶、折り重ねた織物、器。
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

 const bag=(x,z,y,j)=>{
  const k=j%3?paper:colors[(j+1)%6]
  // 胴の張り、口の折返し、左右の襠は形状を分ける。
  const pt=(i,h,side)=>{
   const a=i/6-.5,t=h/.313
   return [x+side*(.065+.04*Math.sin(Math.PI*i/6)-.038*t),y+h-.018*t*Math.sin(Math.PI*i/6),z+a*(.326+t*.093)]
  }
  for(const side of [-1,1]){
   for(let i=0;i<6;i++){
    face([pt(i,0,side),pt(i+1,0,side),pt(i+1,.313,side),pt(i,.313,side)],i===0||i===5?colors[j%6]:k,9)
    face([pt(i,.293,side),pt(i+1,.293,side),pt(i+1,.313,side),pt(i,.313,side)],colors[(j+3)%6])
   }
   const i=side===1?6:0
   face([pt(i,0,-1),pt(i,0,1),pt(i,.313,1),pt(i,.313,-1)],k,9)
  }
  panel([x-.104,z+.128],[x-.104,z-.128],y+.103,y+.196,paper,4,tile(870,1402,290,67))
  for(let i=0;i<10;i++){
   const at=(j,r)=>[x-.051,y+.307+r*Math.sin(Math.PI*j/10),z+r*Math.cos(Math.PI*j/10)]
   face([at(i,.09),at(i+1,.09),at(i+1,.104),at(i,.104)],oak)
  }
 }
 box(20.772,13.56,F,.426,6.37,.71,wood,1)
 for(let i=0;i<11;i++){
  const z=10.69+i*.57
  box(20.862,z,.854,.183,.045,2.16,oak,1)
  if(i<10)for(let k=0;k<4;k++){
   const y=.86+.511*k
   box(20.73,z+.285,y,.469,.55,.039,wood,1)
   if((i+2*k)%7===4){
    for(let j=0;j<2;j++){
     const t=z+.161+j*.241
     profile(20.687,t,[[y+.039,.065],[y+.167,.099],[y+.179,.084],[y+.19,.075],[y+.055,0]],j===1?oak:wood,16,10)
     for(let a=0;a<8;a++){
      const grip=(v,r)=>[20.676,y+.17+r*Math.sin(v*Math.PI/8),t+r*Math.cos(v*Math.PI/8)]
      face([grip(a,.078),grip(a+1,.078),grip(a+1,.092),grip(a,.092)],paper,16)
     }
    }
   }else if((i+k)%5===2){
    for(let j=0;j<4;j++)box(20.68,z+.282+.017*Math.sin(j*2),y+.039+j*.051,.309,.396,.05,j%2?paper:colors[(i+j)%6],j===2?17:9)
   }else if((i+2*k)%4===1){
    for(let j=0;j<3;j++)box(20.63,z+.29,y+.04+j*.052,.24,.36,.049,colors[(i+j)%6],9)
    panel([20.49,z+.526],[20.49,z+.056],y+.041,y+.384,paper,5,tile(168*((i+k)%9),720,168,328))
   }else bag(20.659,z+.28,y+.04,k*2+i)
   box(20.49,z+.287,y,.011,.139,.035,paper)
   for(let j=0;j<2;j++)panel([20.483,z+.335],[20.483,z+.257],y+.009+j*.011,y+.012+j*.011,oak)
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
 // 柱面の掛け織物とスタンプ3台。窓上の文字とスタンプ類の細字は未確定。
 // 3-12、338秒。左の長い縞布と、右の短冊を止める横棒。
 for(let i=0;i<8;i++){
  const x=16.37+i*.121
  panel([x,19.223],[x+.121,19.223],1.471,4.61,[rose,red,gold,oak,red,blue,red,paper][i],16)
 }
 for(let i=0;i<=8;i++)box(18.055,19.177,2.035+i*.22,1.04,.016,.014,gold)
 for(let i=0;i<8;i++)for(const x of [17.84,18.27]){
  const y=2.043+i*.22
  box(x,19.199,y,.202,.022,.219,i%3===0?paper:dark,9)
  box(x,19.171,y+.043,.082,.024,.092,(i+(x<18?0:1))%2?gold:red)
 }
 box(18.13,18.895,F,5.43,.753,.831,oak,1)
 box(18.13,18.895,.964,5.48,.794,.072,paper)
 panel([18.73,19.227],[20.09,19.227],1.421,2.22,white,4,tile(0,0,700,384))
 for(let i=0;i<6;i++){
  const x=15.88+i*.37
  box(x,18.762,1.038,.318,.18,.363,i%2===0?wood:oak,9)
  panel([x-.133,18.668],[x+.133,18.668],1.205,1.322,paper,4,tile(870,1402,290,67))
 }
 // 3-15。赤い二つの印と別の高さの手帳台、黒い敷物とインク台。
 box(19.31,18.846,1.036,.772,.643,.168,wood,1)
 box(19.31,18.846,1.204,.772,.643,.014,paper)
 box(19.521,19.001,1.218,.283,.186,.017,dark)
 for(const x of [19.45,19.585]){
  box(x,18.99,1.237,.114,.114,.043,red)
  profile(x,18.99,[[1.279,.046],[1.324,.024],[1.368,.045],[1.401,.045],[1.407,0]],red,0,9)
 }
 for(const [j,x] of [19.483,19.848,20.203].entries()){
  const y=j===0?1.218:1.036
  box(x,19.123,y,.344,.017,.435,paper)
  panel([x-.169,19.112],[x+.169,19.112],y+.004,y+.431,white,4,tile(580+j*66,1402,66,102))
 }
 box(20.23,18.727,1.036,.431,.356,.009,dark)
 for(const z of [18.695,18.907])box(19.838,z,1.036,.203,.204,.031,dark)
 box(19.849,18.906,1.067,.09,.087,.048,silver)
 profile(19.849,18.906,[[1.111,.029],[1.154,.016],[1.162,.036],[1.185,.04],[1.201,.032],[1.211,0]],red,0,10)
 // HILOT。会期写真で見える波打つ細材の間仕切りと椅子。受付の先は非通行。
 // 解説はスクリーン裏側の湾曲した間仕切りに沿わせる。
 panel(arc(1.36,.31),arc(.48,.31),.91,2.59,paper,4,tile(1294,1198,120,200))
 for(const z of [16.89,18.03]){
  profile(14.878,z,[[F,.31],[F+.066,.317],[.477,.049],[.545,.291],[.66,.303],[.673,0]],wood,9,12)
  box(14.553,z,.611,.123,.448,.72,paper,9)
  profile(14.556,z,[[1.236,.051],[1.342,.161],[1.435,.15],[1.486,0]],paper,9,10)
 }
 // 3-14 の上部から下がる三条と、下から立ち上がる三条は連結しない。
 for(let l=0;l<6;l++){
  const upper=l%2===1,row=Math.floor(l/2)
  const at=(i,j)=>{
   const t=j/24
   const u=upper?14.972+.515*Math.cos(6.6*t+.28*row)-.35*t:
    14.24-.151*Math.cos(7.95*t)-.214*Math.sin(Math.PI*t)
   const y=upper?2.25+row*.27+3.59*t-.31*Math.sin(t*6.76):
    F+3.02*t-.168*Math.sin(t*6.64)
   return [u+.168*(i-.5),y,16.47+row*.902+i*.736+.185*t]
  }
  for(let j=0;j<24;j++){
   for(let i=0;i<15;i++)face([at(i/15,j),at(i/15,j+1),at(i/15+.036,j+1),at(i/15+.036,j)],upper?[.733,.477,.295]:wood,9)
   if(j%2===0)face([at(0,j),at(1,j),at(1,j+.082),at(0,j+.082)],paper,9)
  }
  for(const i of [0,1]){
   const [x,y,z]=at(i,24)
   if(upper)pole(x,z,y,7.14,.006,dark)
  }
  face([at(0,23.82),at(1,23.82),at(1,24),at(0,24)],paper,9)
 }
}
function takeaway({panel,box,face,profile,pole}){
 // 2.215 m の出口と別に、北側壁の嵌め殺しパネル間にある 2.19 m の販売窓口。
 face([[21.068,F,16.99],[21.068,F,23.95],[23.05,.007,23.95],[23.05,.007,16.99]],paper,12)
 topExit()
 function topExit(){
  box(21.049,18.05,F-.037,.21,2.221,.037,silver)
  for(const v of [16.96,19.145,21.763,23.933])box(21.206,v,.14,.112,.062,2.801,silver)
  box(21.212,20.453,2.821,.11,7.04,.107,silver)
  box(21.18,18.062,2.616,.132,.413,.14,green,10)
 }
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const v=19.204+i*.84,y=.151+j*.664
  panel([21.254,v],[21.254,v+.791],y,y+.619,i===1?oak:[.26,.154,.101],11)
  box(21.256,v,y,.041,.044,.675,silver)
  box(21.256,v+.417,y,.046,.846,.044,silver)
  for(const edge of [v+.037,v+.766])box(21.259,edge,y+.023,.025,.011,.61,silver)
  for(const h of [y+.037,y+.614])box(21.261,v+.402,h,.025,.738,.012,silver)
 }
 box(21.307,20.432,1.09,.084,2.19,.898,silver,13)
 panel([21.353,19.386],[21.353,20.441],1.126,1.948,white,4,tile(402,1056,300,234))
 panel([21.353,20.482],[21.353,21.473],1.126,1.948,white,4,tile(702,1056,472,343))
 box(21.276,22.846,1.012,.592,2.175,.099,silver,13)
 box(21.257,22.839,.156,.072,2.151,.853,oak,11)
 panel([20.051,21.735],[20.051,23.971],F,2.946,[.363,.342,.306],13)
 // 3-19のガラス窓の引違い枠と背後の縦目地。注文口と受取口を開けておく。
 for(const z of [21.794,21.859,21.956,23.806,23.899])box(21.247,z,1.111,.057,.021,1.706,silver,13)
 for(const z of [22.319,22.864,23.399])box(20.064,z,1.283,.015,.014,1.536,[.191,.195,.209],13)
 box(21.226,22.839,2.768,.062,2.154,.042,silver,13)
 box(21.184,22.839,1.111,.058,2.154,.015,silver,13)
 for(const z of [21.74,23.971])panel([20.041,z],[21.214,z],F,2.945,oak,1)
 box(20.146,22.852,1.233,.218,2.192,.045,silver)
 box(20.421,22.852,2.82,1.342,2.199,.118,dark)
 box(20.492,22.852,2.785,.098,1.761,.036,paper,10)
 for(let j=0;j<2;j++){
  const z=22.31+j*1.05
  panel([21.21,z-.203],[21.21,z+.203],2.17,2.32,white,4,tile(j*290,1402,290,102))
  box(21.223,z,2.321,.025,.009,.53,silver)
  box(20.356,z,1.283,.19,.283,.295,paper)
 }
 // 3_13の別紙三枚。壁の大判とは氷菓・揚げ物・主菜の順も異なる。
 const card=(i,y1,y2,tex)=>{
  const z=22.517+i*.25
  panel([21.422,z-.114],[21.422,z+.114],1.125+y1,1.125+y2,white,4,tex)
 }
 const paperMenu=(i,y1,y2,x,y,w,h)=>card(i,y1,y2,tile(702+x,1056+y,w,h))
 for(let j=0;j<3;j++){
  const z=22.517+j*.25
  box(21.402,z,1.111,.125,.243,.013,silver,13)
  box(21.412,z,1.122,.016,.241,.362,[.891,.887,.874],13)
  box(21.42,z,1.129,.001,.235,.348,white)
 }
 paperMenu(0,.283,.348,331,172,137,52)
 paperMenu(0,.114,.283,251,224,218,116)
 card(0,.012,.114,tile(870,1469,290,35))
 card(1,.206,.349,tile(402,1056,300,234))
 paperMenu(1,.14,.206,8,30,136,41)
 const ukoy=tile(1513,503,23,134)
 card(1,.081,.14,[ukoy[1],ukoy[2],ukoy[3],ukoy[0]])
 paperMenu(1,.009,.081,9,159,128,47)
 paperMenu(2,.281,.348,148,159,136,47)
 paperMenu(2,.194,.281,5,223,116,89)
 paperMenu(2,.009,.194,276,29,192,145)
 // 紙袋を構成する底、折り襠、左右の取手。
 box(21.359,23.382,1.111,.149,.193,.199,[.717,.519,.317],9)
 for(let i=0;i<2;i++)for(let j=0;j<10;j++){
  const at=(u,v)=>[21.314+i*.092,1.307+.072*Math.sin(u*Math.PI/10)+v,23.382+.056*Math.cos(u*Math.PI/10)]
  face([at(j,0),at(j+1,0),at(j+1,.008),at(j,.008)],wood)
 }
 for(let j=0;j<5;j++)profile(21.369,21.953,[[1.111+j*.025,.067],[1.169+j*.025,.084],[1.171+j*.025,.08],[1.156+j*.025,.062]],paper)
}

// 区画が外れたら detail-assets が子と材質を解放する。閉じた元扉は近接時だけ退ける。
export function philippinesVisit(meshes,light,mobile){
 const base=meshes.find(m=>m.userData.label==='3-14-0')
 if(!base||!meshes.some(m=>m.name==='P09 入口の編み材'))return
 const index=base.geometry.index
 if(index.count!==278379)return
 const doors=[0,1,2,3,43,44,45,46]
 let built=false
 meshes.philippinesView=p=>{
  if(built||p.y>31||(p.x-190)**2+(p.z+66)**2>43*43)return
  const tex=artwork(mobile),mat=finish(light,tex),b=parts()
  forecourt(b);entrance(b);exhibition(b);shop(b);takeaway(b)
  const m=b.build(mat,'開口・織物の森と映像・売店・ハイン')
  attachDetail(base,m)
  for(const j of doors)index.array[j*3+1]=index.array[j*3+2]=index.array[j*3]
  index.needsUpdate=true
  meshes.philippinesReady=built=true
 }
}
