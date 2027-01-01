// C14 31-6。FP949294 の右方向を u、下方向を v、サウジ広場付近を原点とした m。
// 入口は各棟の PLATEAU 実面上。会期の歩行 lw9jYmSv__8、照明施工写真と対応。
// 2階の飲食・VIP、スークの各店、日別の中庭公演は対象外。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {air,vert,varying} from './light.js'
const c=.3759,s=.92666
const xyz=([u,v],y)=>[-76.5+c*u-s*v,y,-244+s*u+c*v]
const local=(x,z)=>[c*(x+76.5)+s*(z+244),c*(z+244)-s*(x+76.5)]
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
function line(a,b){
 const l=len(a,b),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l
 return {l,at:(d,n=0)=>[a[0]+d*x-n*z,a[1]+d*z+n*x],along:p=>(p[0]-a[0])*x+(p[1]-a[1])*z}
}
function within(u,v,p){
 let yes=false
 for(let a=p.at(-1),i=0;i<p.length;i++){
  const b=p[i]
  if((a[1]>v)!==(b[1]>v)&&u<a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]))yes=!yes
  a=b
 }
 return yes
}
// 外壁の底辺・三角形の番号・開口中心の辺上距離・間口・室内側。
// 2344 は斜壁と渡り廊下の直下。入口位置は壁面と同じ座標系で切る。
const portals=[
 [[4.24,4.54],[10.22,8.26],[2344,2345,2343,2342,2341,2340,2339,2338],[[5.17,2.25,-1,0]]],
 [[10.22,8.26],[15.29,8.43],[1835,1836],[[3.59,1.99,-1]]],
 [[22.32,6.98],[24.14,14.93],[1006,1007,1008,1009,1010,1011,1012,1013],[[2.35,2.05,-1,1]]],
 [[30.04,1.95],[38.49,11.05],[1814,1815],[[4.25,2.2,1]]],
 [[34.05,-.47],[37.25,2.54],[0,1],[[2.1,2.22,-1,2]]],
 [[31.86,-10.4],[34.05,-.47],[1272,1273,1274,1275,1276,1277,1278,1279],[[8.48,1.96,-1]]],
 [[27.69,2.58],[33.12,-.96],[421,423],[[3.48,2.42,-1,3]]],
 [[22.09,.88],[26.31,-10.78],[555,556,557,558,559,560,562,565,566],[[2.98,2.08,1]]],
 [[15.95,-7.84],[23.07,-4.16],[16,17],[[5.85,2.34,-1,4],[1.63,1.97,-1]]],
 [[12.21,-5.09],[15.13,-7.32],[1308,1309],[[1.77,2.12,-1,5]]],
 [[-2.89,-15.02],[-1.61,-5.13],[1089,1090,1091,1092,1093,1094,1095,1096,1097,1098,1099],[[6.38,2.25,-1]]]
]
// 通路・展示室だけに床を返す。開口、壁厚、什器と樹木は描画と同時に登録。
const streets=[
 [[-42,-3.2],[-31.1,-4.67],[-26.92,-4.17],[-25.55,-4.2],[-20.39,-1.98],[-18.2,-1.03],[-8.73,2.21],[-3.38,-4.35],[-1.61,-5.13],[3.31,-3.16],[4.44,-1.8],[4.24,4.54],[10.22,8.26],[15.29,8.43],[19.13,5.92],[21.71,6.48],[22.32,6.98],[23.22,10.55],[10.04,10.1],[8.91,9.75],[3.77,6.76],[-1.06,7.14],[-1.87,5.85],[-4.45,4.02],[-15.46,3.09],[-23.66,2.86],[-25.25,2.42],[-31.66,2.42],[-35.3,5.47],[-42,5.5]],
 [[3.31,-3.16],[9.41,-4.48],[12.21,-5.09],[15.13,-7.32],[15.95,-7.84],[23.07,-4.16],[23.91,-4.16],[22.09,.88],[21.26,.63],[22.02,-1.27],[15.31,-3.33],[4.44,-1.8]],
 [[27.69,2.58],[33.12,-.96],[32.53,-3.3],[33.45,-3.17],[34.05,-.47],[37.25,2.54],[36.85,5.86],[37.25,9.72],[30.04,1.95],[28.1,3.21]],
 [[-1.61,-5.13],[-2.33,-10.6],[-4.06,-10.64],[-3.75,-8.26],[-3.38,-4.35]],
 // スークに挟まれる屋外通路だけ。店舗内・扉・レストランの段差は店舗側を優先。
 [[-3.75,-8.26],[-4.06,-10.64],[-13.25,-9.54],[-16.31,-12.45],[-18.28,-10.38],[-19.25,-8.68],[-17.76,-7.39],[-20.39,-1.98],[-18.2,-1.03],[-16.07,-7.09]]
]
const rooms=[
 [[4.24,4.54],[4.44,-1.8],[15.31,-3.33],[15.29,8.43],[10.22,8.26]],
 [[22.32,6.98],[30.04,1.95],[38.49,11.05],[38.55,14.67],[24.14,14.93]],
 [[31.86,-10.4],[39.65,-9.28],[39.55,2.51],[37.25,2.54],[34.05,-.47]],
 [[22.09,.88],[26.31,-10.78],[30.75,-10.4],[33.12,-.96],[27.69,2.58],[25.62,3.84]],
 [[15.95,-7.84],[16.18,-12.5],[25.3,-11.26],[23.07,-4.16]],
 [[-1.61,-5.13],[-2.284,-10.34],[7.45,-10.35],[14.6,-11.37],[15.13,-7.32],[12.21,-5.09],[3.31,-3.16]]
]
const wallRuns=[
 [[-3.75,-8.26],[-16.07,-7.09],[-18.2,-1.03]],
 [[-4.06,-10.64],[-13.25,-9.54],[-16.31,-12.45],[-18.28,-10.38]],
 [[-19.25,-8.68],[-17.76,-7.39],[-20.39,-1.98]],
 [[-23.66,2.86],[-16.16,3.2],[-15.46,3.09],[-4.45,4.02],[-1.87,5.85],[-1.87,7.25],[-1.06,7.14],[3.77,6.76],[8.91,9.75],[10.04,10.1],[21.92,10.5]],
 [[-25.55,-4.2],[-20.39,-1.98]], [[-18.2,-1.03],[-8.73,2.21],[-3.38,-4.35],[-3.75,-8.26]],
 [[-1.61,-5.13],[3.31,-3.16],[9.41,-4.48],[12.21,-5.09]],
 [[4.24,4.54],[4.44,-1.8],[15.31,-3.33],[22.02,-1.27],[21.26,.63],[22.09,.88]],
 [[15.29,8.43],[19.13,5.92],[21.71,6.48],[22.32,6.98]],
 [[-31.39,-10.27],[-31.08,-4.67],[-26.92,-4.17],[-26.1,-10.68]],
 [[-35.3,5.47],[-31.66,2.42],[-25.25,2.42],[-28.25,5.97]],
 [[37.25,2.54],[36.85,5.86],[37.25,9.74]],[[33.12,-.96],[32.53,-3.3],[33.45,-3.17]],
 [[23.07,-4.16],[25.3,-11.26]], [[15.95,-7.84],[16.18,-12.5]], [[15.13,-7.32],[15.38,-12.41]]
]
// timber.dat の前庭中央の天端。端部だけ既存の路面判定の外に出る。
const forecourt=[[-43.51,-1.26],[-42.35,-4.75],[-39.09,-5.97],[-37.38,-2.62],[-39.82,1.52],[-41.62,1.74]]
function passage(){
 const blocks=[],solids=[],gateways=[]
 function barrier(a,b,width=.22){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  blocks.push([a[0],a[1],dx,dz,1/(dx*dx+dz*dz||1),width*width])
 }
 function fence(ps,w){for(let i=1;i<ps.length;i++)barrier(ps[i-1],ps[i],w)}
 function solid(ps,w=.2){solids.push(ps);fence([...ps,ps[0]],w)}
 for(const ps of wallRuns)fence(ps)
 for(const [a,b,,open] of portals){
  const {l,at}=line(a,b)
  let prev=0
  for(const [d,w,n] of [...open].sort((a,b)=>a[0]-b[0])){
   const lo=d-w/2,hi=d+w/2
   barrier(at(prev),at(lo));prev=hi
   for(const k of [lo,hi])barrier(at(k),at(k,.66*n),.25)
   gateways.push([at(lo,-.34*n),at(hi,-.34*n),at(hi,.78*n),at(lo,.78*n)])
  }
  barrier(at(prev),at(l))
 }
 const zones=[...streets,...rooms,...gateways]
 function level(x,z){
  if(x< -101||x> -50||z< -289||z> -204)return
  const [u,v]=local(x,z)
  if(u< -37.2&&within(u,v,forecourt))return false
  if(!zones.some(p=>within(u,v,p))){
   // 防火扉・裏方・展示装置の背面には日常の歩行を広げない。
   if(u>3.8&&u<38.8&&v> -10.7&&v<11.6)return false
   return
  }
  for(const [a,b,dx,dz,f,r] of blocks){
   const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)*f))
   if((u-a-t*dx)**2+(v-b-t*dz)**2<r)return false
  }
  if(solids.some(p=>within(u,v,p)))return false
  return .02
 }
 return {level,barrier,solid,fence}
}

// 発光面の色・配列を別々の面に割り付ける。参照画像そのものは配信しない。
// 会期中の一場面の図案化。再生順・未読のキャプション・日別公演は推定しない。
function media(){
 const canvas=document.createElement('canvas')
 const scale=typeof window!=='undefined'&&innerWidth<760 ? .75 : 1
 canvas.width=2048*scale;canvas.height=1792*scale
 const g=pen(canvas.getContext('2d'),letters)
 g.scale(scale,scale)
 let seed=1147
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tile(n,top,bottom,draw){
  g.save();g.translate(n%4*512,Math.floor(n/4)*256)
  g.beginPath();g.rect(0,0,512,256);g.clip()
  if(top){
   const grad=g.createLinearGradient(0,0,0,256)
   grad.addColorStop(0,top);grad.addColorStop(1,bottom)
   g.fillStyle=grad;g.fillRect(0,0,512,256)
  }
  draw();g.restore()
 }
 function stroke(col,w,x,y,...rest){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y)
  for(let j=0;j<rest.length;j+=2)g.lineTo(rest[j],rest[j+1])
  g.stroke()
 }
 function dot(col,x,y,w,h=w,r=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,r,0,2*Math.PI);g.fill()
 }
 // 37番のヤシ林。下段は二面に分けて連続させる。
 tile(0,'#bad4e7','#84a491',()=>{
  for(let j=0;j<110;j++){
   const x=rnd()*560-30,h=110+53*rnd(),t=1+6*rnd()
   stroke('#55707c',t,x,h,x+23,-5)
   for(let k=0;k<11;k++)dot('#38515b52',x+34*rnd()-15,85*rnd(),25,3,rnd()*3.1)
  }
  g.fillStyle='#92a890';g.fillRect(0,146,512,115)
  for(let j=0;j<14;j++){
   const x=rnd()*550-20,h=134+60*rnd(),r=rnd()*54-5
   stroke('#3e4d56',8+16*rnd(),x,h,x+r,0)
   for(let k=1;k<56;k++){
    const a=x+r*k/56
    stroke('#acaca984',1.5,a-4,h-h*k/56,a+3,h-h*k/56+3)
   }
  }
  for(let k=0;k<5400;k++){
   const x=rnd()*512,y=rnd()*256
   if(y>191&&y<226)dot('#e7dccc',3+x,y,8,1.3)
   else dot(y>153?(k%2?'#2f5a2e99':'#aac73e88'):'#f0fbff84',x,y,2,.93)
  }
  stroke('#252631',13,93,203,339,178)
  stroke('#454755',14,317,182,334,166,352,189)
  for(const x of [35,300]){
   const glow=g.createRadialGradient(x,71,8,x,71,104)
   glow.addColorStop(0,'#e9ffffcf');glow.addColorStop(1,'#b2edff00')
   dot(glow,x,71,104)
  }
 })
 tile(1,'#929eab','#c3c7c6',()=>{
  // 冷白色のモノクロ画面。加工材の斜線・明暗のまとまり。
  for(let i=0;i<65;i++){
   const x=rnd()*540,y=rnd()*280
   g.save();g.translate(x,y);g.rotate(rnd()-.69)
   g.fillStyle=['#334454','#8f9da2','#485357','#b7c7cb','#dee1db'][i%5]
   g.fillRect(-46,-23,134,55);g.fillStyle='#273940';g.fillRect(-46,32,134,12)
   g.restore()
  }
 })
 // 音楽室の黒い縦帯と投影。BeWunder 42、194秒。
 tile(2,'#1b0c1b','#782840',()=>{
  for(let j=0;j<32;j++){
   const x=rnd()*556,y=rnd()*274
   const color=['#d15c3cda','#ff866590','#6e1538c2','#6e2c1690','#c87a45ab','#fdab6895'][j%6]
   for(let i=0;i<115;i++){
    const a=rnd()*6.28,r=rnd()*76
    dot(color,x+r*Math.cos(a),y+r*Math.sin(a),1+10*rnd(),1+4*rnd(),a)
   }
  }
  for(let j=0;j<8;j++){
   const x=rnd()*512
   stroke('#400b2290',3,x-44,266,x-15,169,x+27,80,x+62,25)
   for(let i=0;i<150;i++){
    const y=rnd()*266,u=x+60-.38*y+(rnd()-.5)*76
    dot(['#c12049','#feab57','#ed8c75','#fdd79f','#c43227','#421428'][i%6],u,y,1+rnd()*6,rnd()*3,rnd()*3)
   }
  }
  // 赤い投影の中に白と黄のヤシの輪郭。
  const sun=g.createRadialGradient(276,139,8,276,139,158)
  sun.addColorStop(0,'#fbeabb');sun.addColorStop(1,'#f2b59f13')
  dot(sun,276,139,161)
  stroke('#963743',14,294,268,261,135)
  for(let k=0;k<23;k++){
   const a=k*2.39,r=78+90*rnd(),dx=r*Math.cos(a)
   const q=t=>[263+dx*t,130+72*Math.sin(a)*t-26*Math.sin(t*3)]
   stroke('#83362b',3,...q(0),...q(.5),...q(1))
   for(let j=0;j<27;j++){
    const [x,y]=q(j/27)
    dot('#893334b1',x,y+8,1.8,10*rnd()+3,-.43*dx/r)
   }
  }
 })
 tile(3,'#110520','#230819',()=>{
  for(let j=0;j<200;j++)dot('#e47af49e',rnd()*512,rnd()*256,2+rnd()*5,rnd()*2+1,rnd()*3)
 })
 // 斜面の集落。都市展示の地形模型と投影面は分離。
 // 会期写真14に写るリハルアルマと煉瓦色の余白。
 tile(4,'#a95746','#a87859',()=>{
  g.save();g.beginPath();g.rect(66,15,276,223);g.clip()
  g.fillStyle='#93cfee';g.fillRect(66,15,276,223)
  for(let i=0;i<1300;i++)dot('#fffadf46',rnd()*350,15+60*rnd(),5.4,1.1)
  for(const [x,y,w] of [[52,26,55],[171,79,66],[275,31,73],[228,59,53],[99,128,51],[147,187,71]]){
   g.fillStyle='#553e39';g.fillRect(x,y,w,225)
   for(let j=0;j<760;j++)dot(['#9968587c','#5d5149aa','#debf9d6a','#3b2e36'][j%4],x+rnd()*w,y+200*rnd(),.85+rnd()*2.64,1.44)
   stroke('#e3dfd1',3,x,y,x+w,y)
   for(let k=0;k<3;k++)for(let j=0;j<5;j++){
    const a=x+6+k*(w-12)/3,b=y+10+35*j
    g.fillStyle='#e4ddcf';g.fillRect(a,b,8.9,13)
    g.fillStyle='#251c20';g.fillRect(a+1.36,b+1.36,6.1,9)
   }
  }
  for(let i=0;i<1250;i++){
   const x=66+136*rnd(),y=87+Math.abs(x-116)*.82+156*rnd()
   dot(['#445631','#65884a','#4a6d2f','#824f31','#943a57'][i%5],x,y,1+rnd()*4,2)
  }
  g.restore()
  g.fillStyle='#fff6e3';g.font='bold 14px sans-serif'
  g.fillText('リハルアルマ',356,72);g.fillText('Rijal Almaa',356,88)
  for(const [i,w] of [84,70,72,81].entries())stroke('#ffecd7a6',1.2,356,103+i*4,356+w,103+i*4)
 })
 // 紅海の青い水中と枝サンゴ。色の異なる左右の群体を分ける。
 tile(5,'#139eff','#071462',()=>{
  for(let i=0;i<200;i++){
   const x=256+(rnd()-.5)*184
   stroke('#cef6ff0e',rnd()*6,x,0,x-24,220*rnd())
   dot('#7ae0ffa9',x,rnd()*26,3,1)
  }
  for(let i=0;i<200;i++){
   const x=rnd()*512,y=265+rnd()*65-Math.pow(Math.abs(x-256)/256,1.56)*227
   const r=4+rnd()*22
   dot(i%2?'#171839':'#102644',x,y,r*1.34,r)
   const shade=x<256?['#fba29f','#964c9d','#c33775','#e98359']:['#82936e','#4e7567','#d471a7','#b58061']
   for(let j=0;j<56;j++){
    const t=3.14*rnd(),p=x+Math.cos(t)*r,q=y-.8*r*Math.sin(t)+9*rnd()
    dot(shade[i%4],p,q,2.8,1.36,rnd()*3.14)
    if(j%3===0)dot('#fff2c9ac',p,q-1.1,1.9,.8)
   }
  }
  for(let i=0;i<128;i++){
   const x=rnd()*185,y=rnd()*74+17
   dot('#0c264c',x,y,2+rnd()*2.82,1.18,.48)
  }
 })
 // 460秒。競技によって変わる画面のうち、夕方の海岸の一コマ。
 tile(6,'#ffa98e','#c3c3ca',()=>{
  const haze=g.createLinearGradient(0,0,422,0)
  haze.addColorStop(0,'#ddc5ca');haze.addColorStop(1,'#dda4a215')
  g.fillStyle=haze;g.fillRect(0,0,512,134)
  g.fillStyle='#c0aeb2';g.fillRect(0,132,512,97)
  for(let i=0;i<5500;i++){
   const x=512*rnd(),y=132+rnd()*95
   dot(i%3?'#56475249':'#fff3ec97',x,y,2+rnd()*(y-130)*.093,.12+rnd()*(y-130)*.009,.022)
  }
  for(let i=0;i<5400;i++)dot(i%4?'#8c604a99':'#5b413d80',rnd()*512,218+rnd()*53,1+rnd()*3,rnd()*1.7)
  g.save();g.translate(136,0);g.scale(.546,1)
  stroke('#584235',4,117,152,117,191,120,221,115,226)
  stroke('#3e2d2b',5,128,151,131,190,135,221,140,225)
  dot('#89858c',106,149,41,9,-.69)
  stroke('#5e5665',1,79,171,132,127)
  for(let i=0;i<3;i++)stroke('#554752',1,78+i*3,164,82+i*3,161)
  dot('#59301f',120,99,5.1,8.6)
  dot('#171721',120,95,5.5,5.8)
  stroke('#211f24',13,117,142,116,172)
  stroke('#191820',14,128,142,130,170)
  stroke('#b05325',21,119,114,122,146)
  stroke('#ed9e58',14,117,112,120,136)
  stroke('#d07732',6,110,114,109,123,115,131)
  stroke('#d7ae83',1.6,111,114,126,114)
  stroke('#b36125',7,128,111,135,129,138,155)
  g.restore()
  g.fillStyle='#0e0d257d';g.fillRect(220,121,81,17)
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 6.5px sans-serif'
  g.fillText('持てる力のすべてを注ぐこと',260,128,77)
  g.font='6.5px Arial';g.fillText("It's giving everything you have",260,135,79)
 })
 tile(7,'#02142c','#0e8597',()=>{
  for(let j=0;j<300;j++)dot('#7afff588',rnd()*512,rnd()*256,rnd()*1.8)
  for(let i=0;i<256;i+=2){
   const x=70*Math.sin(i*.045)
   for(const k of [-1,1])dot('#dcfafd',256+k*x,i,6,3)
   if(i%8===0)stroke('#b6ebf9',2,256+x,i,256-x,i)
  }
 })
 // BeWunder 56のサンダーラ島を映す曲面。左の国名と右の小見出し。
 tile(8,'#046798','#07224b',()=>{
  for(let j=0;j<2;j++){
   const x=j?121:381
   for(let k=0;k<7;k++)stroke('#85cdf755',1,x,k*43,x+128,k*43)
  }
  for(let i=0;i<8600;i++){
   const x=rnd()*512,y=rnd()*256,d=Math.hypot(x-238,.74*(y-119))
   dot(d<83?'#38c7e357':'#86a0ac27',x,y,2.5)
  }
  for(let i=0;i<5800;i++){
   const t=rnd()*6.283,r=rnd(),x=243+50*Math.cos(t)*r,y=138+31*Math.sin(t)*r-.82*(x-243)
   if(x>245&&y>117&&Math.hypot(x-276,y-164)<42)continue
   dot(r>.84?'#ffffe7':i%3?'#93a287':'#745d49',x,y,1.51)
  }
  for(const k of [-1,1])for(let i=0;i<36;i++){
   const x=240+1.27*i*k,y=129-.88*(x-240)+6*Math.sin(i*.38)
   dot('#014478',x,y,8,4,-.98)
   dot('#c0f9ef',x-3,y+6,2,1,-.87)
  }
  stroke('#fffff5',1.2,0,76,40,89,53,114,94,119,108,159,69,186,48,195,36,213,0,198)
  stroke('#f2f8ff9c',1.2,336,54,386,54,386,69,336,69)
  g.fillStyle='#001038';g.fillRect(0,226,512,30)
  for(let k=0;k<5;k++)stroke('#b7dbdf',1,24+k*100,232,80+k*100,232)
  g.fillStyle='#fff';g.font='bold 12px sans-serif'
  g.fillText('サウジアラビア',13,131);g.fillText('王国',13,147)
  g.font='12px Arial';g.fillText('The Kingdom',13,169);g.fillText('of Saudi Arabia',13,183)
  g.fillText('SINDALAH',336,65)
 })
 tile(9,'#352e48','#ce875c',()=>{
  for(let j=0;j<180;j++){
   const x=rnd()*512,w=rnd()*14+6,y=rnd()*80+120
   g.fillStyle='#202339';g.fillRect(x,y,w,152)
   for(let h=y+4;h<256;h+=5)dot('#ecaa67',x+rnd()*w,h,1)
  }
  for(let j=0;j<80;j++)stroke('#ecb362c0',1,rnd()*512,256,322,180)
 })
 // 光点の集積と、6月19日のスタジオの同心円。
 tile(10,'#083558','#10788e',()=>{
  for(let j=0;j<1400;j++){
   const x=512*rnd(),y=256*rnd()
   if(Math.cos(x*.019+y*.048)<.1)dot('#e0f3f2b5',x,y,rnd()*4.2+1,rnd()*2.5+1)
  }
 })
 tile(11,'#162341','#07224a',()=>{
  for(let k=0;k<42;k++){
   g.strokeStyle=k%3?'#bbd4ef88':'#fefefe';g.lineWidth=k%5?.63:2.1
   g.beginPath();g.ellipse(256,126,3.7*k,2.67*k,0,0,6.283);g.stroke()
   const t=6.283*k/42
   stroke('#bdddf894',.74,256,126,256+179*Math.cos(t),126+117*Math.sin(t))
   dot('#fff',256+140*Math.cos(t),126+99*Math.sin(t),rnd()*3.6)
  }
  for(let j=0;j<350;j++)dot('#fff',rnd()*512,rnd()*256,rnd()*1.56)
 })
 for(const [k,[ja,en]] of [['未来','Future'],['宇宙','Space'],['健康','Life']].entries()){
  tile(k+21,['#413531','#013459','#1b4650'][k],'#152038',()=>{
   g.fillStyle='white';g.font='bold 50px sans-serif';g.fillText(ja,30,168)
   g.font='40px Arial';g.fillText(en,30,216)
  })
 }
 // 室内の見出しと説明。会期写真13・15・22。見付けと背景を分ける。
 const titles=[
  ['進化する都市','The Evolving Cities','暮らしを形作る多様な環境を探検する','Explore the diverse environments','that shape the way we live'],
  ['持続可能な海','The Sustainable Seas','海中に眠る自然の宝物を探す','Dive into the natural treasures','hidden beneath our waves'],
  ['イノベーションの頂点','Pinnacle of Innovation','サウジアラビア王国がより良い未来への旅を','どのように導いているのか、ご覧ください','Discover how the Kingdom is leading','the journey to a better tomorrow']
 ]
 for(const [k,rows] of titles.entries())tile(24+k,null,null,()=>{
  for(const [j,label] of rows.entries()){
   const y=[51,99,142,172,201,230][j]
   g.font=j<2?'bold 40px sans-serif':'22px sans-serif'
   if(j<2){g.fillStyle=k===1?'#91817a':'#2d211e';g.fillText(label,24,y+4,464)}
   g.fillStyle=k===1?'#372b22':k?'#f9f7ea':'#ffe7b3';g.fillText(label,24,y,464)
  }
 })
 tile(27,'#072870','#010a26',()=>{
  for(let k=0;k<23;k++){
   const t=.275*k
   stroke('#689ae499',1,197,154,197+435*Math.cos(t),154+435*Math.sin(t))
  }
  for(let r=71;r<230;r+=23){
   g.strokeStyle='#7da1ffa3';g.lineWidth=1;g.beginPath();g.arc(197,154,r,0,6.29);g.stroke()
  }
  g.fillStyle='#fff';g.font='19px sans-serif'
  for(const [k,label] of ['天体観測儀（アストロラーベ）','Astrolabe','8世紀','8ᵗʰ Century CE'].entries())
   g.fillText(label,271,50+23*k,222)
 })
 const labels=[
  ['文化視覚芸術スタジオ','CULTURAL VISUAL ARTS STUDIOS'],['中庭','COURTYARD'],['進化する都市','THE EVOLVING CITIES'],
  ['持続可能な海','THE SUSTAINABLE SEAS'],['人間の無限の可能性','UNLIMITED HUMAN POTENTIAL'],['イノベーションの頂点','PINNACLE OF INNOVATION'],
  ['サウジ 広場','SAUDI COURTYARD'],['サウジ 広場','SAUDI COURTYARD','発見の旅  →','JOURNEY OF','DISCOVERY']
 ]
 for(const [i,rows] of labels.entries())tile(12+i,null,null,()=>{
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#33241a'
  rows.forEach((row,j)=>{
   g.font=j%2?'27px Arial':'500 39px sans-serif'
   if(i===7&&j===4)g.font='27px Arial'
   g.fillText(row,256,125+(j-(rows.length-1)/2)*(i===7?38:49),472)
  })
 })
 tile(20,'#009d70','#009d70',()=>{
  g.fillStyle='#fff';g.fillRect(174,30,164,196);g.fillStyle='#009d70';g.fillRect(194,48,123,178)
  dot('#fff',263,81,15);stroke('#fff',21,235,144,260,110,283,135);stroke('#fff',16,242,142,264,171,244,214)
  stroke('#fff',16,244,143,220,189,196,191)
 })
 const tex=new T.CanvasTexture(canvas)
 tex.flipY=false;tex.anisotropy=4
 if(typeof window!=='undefined')fixedPrint(tex)
 return tex
}

function finish(light,art){
 return new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{...light.uniforms,art:{value:art}},
  vertexShader:'attribute float finishId; varying float surface;\n'+vert.replace('U=uv;','U=uv;surface=finishId;'),
  fragmentShader:varying+air+`
  uniform sampler2D art;
  uniform float captureFloor;
  varying float surface;
  float seed(vec2 p){
   vec3 v=fract(p.xyx*vec3(.103,.0973,.1057));
   v+=dot(v,v.yzx+31.32);return fract((v.x+v.y)*v.z);
  }
  vec3 stone(vec2 uv){
   vec2 g=uv*vec2(1.61,1.75);
   vec2 r=fract(g);
   float d=4.,d2=4.,tone=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 h=vec2(float(i),float(j)),k=floor(g)+h;
    float q=seed(k);
    vec2 a=h+.17+.66*vec2(q,seed(k+vec2(23.,7.)))-r;
    float w=dot(a,a);
    if(w<d){d2=d;d=w;tone=q;}else d2=min(d2,w);
   }
   float b=max(.002,fwidth(g.x)+fwidth(g.y));
   float seam=1.-smoothstep(.001,.018+b*.65,d2-d);
   return vec3(1.-.46*seam*min(1.,.024/b)+.064*(tone-.5)-.062*step(.96,tone));
  }
  vec3 screenLight(float id,vec2 uv){
   vec2 t=(vec2(mod(id,4.),floor(id/4.))+clamp(uv,.016,.984))/vec2(4.,7.);
   return textureLod(art,t,3.8).rgb;
  }
  void main(){
   if(P.y<captureFloor)discard;
   float power=max(after,night);
   vec3 N=normalize(toolNormal),V=normalize(cameraPosition-P);
   if(dot(N,V)<0.)N=-N;
   vec2 q=vec2(dot(P.xz+vec2(76.5,244.),vec2(.3759,.92666)),dot(P.xz+vec2(76.5,244.),vec2(-.92666,.3759)));
   vec3 base=col;
   float f=floor(surface+.5);
   float grain=seed(floor((q+P.y)*215.))-.5;
   if(f==1.||f==2.||f==3.){
    float up=max(.0,P.y),u=U.x;
    float pool=exp(-1.8*pow(abs(sin(u*1.1)),2.)-.24*up);
    vec3 day=vec3(.74,.748,.77)*(.92+.14*smoothstep(1.,10.,up)+.29*max(0.,dot(sun,N)));
    vec3 evening=vec3(.394,.316,.254)+vec3(.743,.52,.274)*pool;
    if(f==1.){
     // 文字は継ぎ目をまたがず、同一の石材に入る。
     float printArea=min(length((q-vec2(4.111,3.187))*vec2(2.55,1.36)),
                        min(length(q-vec2(20.58,10.46))*2.1,length(q-vec2(-7.656,1.067))*2.1));
     float ink=(1.-smoothstep(.43,.62,printArea))*(1.-smoothstep(.17,.27,abs(P.y-1.633)));
     base*=mix(stone(U),vec3(.99),ink);
     float edge=min(length(q-vec2(3.77,6.76)),length(q-vec2(4.24,4.54)));
     float under=1.-smoothstep(2.6,4.9,edge);
     day*=1.-.215*under;
     evening+=vec3(.72,.36,.11)*exp(-.84*length(q-vec2(8.61,7.2))-.55*up);
    }
    if(f==2.){
     vec2 joint=abs(fract(q*.83)-.5);
     float edge=min(joint.x,joint.y);
     base*=1.-.35*(1.-smoothstep(.0007,.003+fwidth(edge),edge))*min(1.,.006/max(.001,fwidth(edge)));
     day=vec3(.78,.804,.836);
     float plaza=1.-smoothstep(3.9,6.8,length(q));
     day*=.849+.17*plaza+.26*smoothstep(0.,.08,dot(q,vec2(.83,-.56))+.6)*plaza;
     day*=1.-.16*(1.-smoothstep(0.,.41,abs(q.y-1.5)))*exp(-.33*abs(q.x+8.59));
     evening=vec3(.45,.349,.281)+.051*vec3(1.,.61,.28)*cos(q.x*1.32);
     // 出入口から磨き床に映る光の範囲
     vec3 spill=vec3(.37,.155,.05)*exp(-.46*dot(q-vec2(8.2,7.8),q-vec2(8.2,7.8)))
               +vec3(.15,.032,.29)*exp(-.61*dot(q-vec2(22.45,9.2),q-vec2(22.45,9.2)))
               +vec3(.03,.19,.38)*exp(-.62*dot(q-vec2(31.,1.1),q-vec2(31.,1.1)));
     evening+=spill;
    }
    base*=mix(day,evening,power)*(.79+.21*smoothstep(.0,.35,up)+.18*step(.5,N.y));
    base+=(f==2.?.078:.036)*grain;
   }else if(f>=10.){
    float id=f-10.;
    vec2 t=(vec2(mod(id,4.),floor(id/4.))+clamp(U,.005,.995))/vec2(4.,7.);
    vec4 a=texture2D(art,t);
    if(a.a<.37)discard;
    base*=a.rgb;
   }else if(f==4.){
    float wood=q.x*.61+q.y*.78;
    float sw=sin(wood*48.+sin(wood*5.2+P.y*.93)*2.45+.48*sin(P.y*4.1));
    float fine=sin(wood*246.+sw*3.+P.y);
    float side=.015*sw+.021*fine;
    if(abs(N.y)>.8){
     vec2 plank=vec2(wood*6.1,(q.y*.61-q.x*.78)*.5);
     plank.y+=seed(vec2(floor(plank.x),.0))*3.;
     side+=.07*(seed(floor(plank))-.5)-.16*(1.-smoothstep(.002,.017,fract(plank.x)));
    }
    base*=.84+side+.045*grain+.108*max(.0,N.y);
    if(q.x>33.&&q.y< -1.){
     float glow=exp(-1.47*length(vec3(q-vec2(34.4,-2.61),P.y-1.2)));
     base*=.63;
     base+=vec3(.392,.23,.066)*glow;
     base+=vec3(.24,.112,.044)*exp(-16.*abs(P.y-.147));
    }
    if(q.x<15.){
     float wall=exp(-.65*abs(q.x-14.11));
     base*=vec3(.864,.933,1.)*(.755+.26*smoothstep(.0,1.4,P.y));
     base+=vec3(.375,.221,.116)*wall*exp(-.25*abs(P.y-1.35));
    }
   }else if(f==5.){
    // 地面反射。視線を床で反転し、展示面の高さと範囲内だけ映像色を返す。
    vec3 R=reflect(-V,N);
    vec2 d=vec2(dot(R.xz,vec2(.3759,.92666)),dot(R.xz,vec2(-.92666,.3759)));
    float gloss=.17+.437*pow(1.-max(0.,dot(N,V)),2.);
    vec3 reflection=vec3(0.);
    if(q.x<15.5){
     if(q.x<7.45&&d.y>.001){
      float t=(-6.6-q.y)/d.y;
      for(int i=0;i<2;i++){
       float u=clamp((7.45-q.x-d.x*t)/8.57,.0,1.);
       t=(-7.37+1.09*sin(3.14159*u)+.72*u-q.y)/d.y;
      }
      vec2 uv=vec2((7.45-q.x-d.x*t)/8.57,1.-(R.y*t-.14)/3.99);
      if(t>0.&&abs(uv.x-.5)<.5&&abs(uv.y-.5)<.5)
       reflection=screenLight(8.,uv+grain*.035);
     }
     if(q.x>7.45&&d.y<-.001){
      float t=(-10.68-q.y)/d.y;
      vec2 uv=vec2((q.x+d.x*t-7.45)/7.15,R.y*t/4.09);
      if(t>.0&&abs(uv.x-.5)<.5&&abs(uv.y-.5)<.5){
       vec2 id=floor(uv*vec2(10.,6.));
       reflection=vec3(.22,.576,.721)*step(.31,seed(id))*(.45+.55*seed(id.yx));
      }
     }
     reflection+=vec3(1.,.56,.2)*exp(-1.86*abs(q.y+8.77)-.392*abs(q.x+2.1));
    }else if(q.x>32.6){
     reflection=vec3(.96,.45,.195)*exp(-.54*abs(q.y+6.81));
    }else if(q.x>23.1){
     reflection=vec3(.14,.32,.712)*(.62+.17*grain);
    }else reflection=vec3(.245,.332,.412);
    base+=reflection*gloss+.013*grain;
   }else if(f==8.){
    base*=.88+.168*grain+.104*seed(floor(q*85.));
    vec2 st=q-vec2(-41.01,-.99);
    float dist=length(st);
    float halo=0.;
    if(q.x< -38.){
     halo=min(length(q-vec2(-42.05,-1.38)),length(q-vec2(-41.09,.11)));
     halo=min(halo,min(length(q-vec2(-41.42,-3.52)),length(q-vec2(-39.12,-3.58))));
     halo=min(halo,length(q-vec2(-40.2,-2.48)));
    }else if(q.x> -29.&&q.x< -21.){
     halo=min(length(q-vec2(-25.18,-1.14)),length(q-vec2(-24.58,-.85)));
     halo=min(halo,length(q-vec2(-23.71,-.46)));
     dist=length(q-vec2(-26.53,-.86));
    }else{
     halo=min(length(q-vec2(-34.95,-.45)),length(q-vec2(-34.18,.38)));
     halo=min(halo,min(length(q-vec2(-36.57,3.94)),length(q-vec2(-35.19,3.3))));
     dist=min(length(q-vec2(-34.39,-.22)),length(q-vec2(-35.72,3.8)));
    }
    base*=mix(vec3(.94,.94,1.),vec3(.578,.423,.295)+vec3(1.25,.98,.52)*exp(-5.3*halo*halo),power);
    base*=.46+.54*smoothstep(.17,.56,dist);
   }else if(f==9.){
    base=mix(base,vec3(1.45,1.13,.59),power);
   }else if(f==6.){
    float foot=exp(-1.08*abs(P.y-1.43));
    base*=1.+.163*grain;
    if(q.x< -29.&&P.y>2.3)base*=mix(vec3(1.),vec3(1.12,.99,.86),power);
    base*=mix(vec3(.92,.96,1.),vec3(.83,.59,.41)+foot*vec3(1.,.81,.43),power)*(.72+.42*max(0.,dot(N,sun)));
   }else if(f==0.)base*=.82+.17*max(.0,N.y)+.1*dot(N,normalize(vec3(.3,.4,.74)))+.03*grain;
   if(f==0.||f==4.){
    if(q.x>23.&&q.y>5.8){
     float beam=exp(-.23*length(q-vec2(29.21,10.76)));
     base*=vec3(.849,.774,.878)*(.6+beam);
     base+=vec3(.09,.009,.11)*(.25+beam);
    }
   }
   gl_FragColor=vec4(haze(max(base,vec3(.0)),P),1.);
  }`})
}
const stone=[.91,.89,.86],cream=[.93,.895,.837],dark=[.073,.065,.072],pale=[.83,.78,.72],oak=[.72,.49,.32],white=[1,1,1]
function batch(){
 const pos=[],C=[],U=[],ids=[],idx=[]
 function face(list,col,kind=0,uv){
  const start=pos.length/3
  for(let j=0;j<list.length;j++){
   pos.push(...list[j]);C.push(...col);ids.push(kind);U.push(...(uv?.[j]||[0,0]))
   if(j>1)idx.push(start,start+j-1,start+j)
  }
 }
 function wall(a,b,lo,hi,col,kind=0,uv){
  face([xyz(a,lo),xyz(b,lo),xyz(b,hi),xyz(a,hi)],col,kind,uv)
 }
 function image(a,b,y,h,n,u=0,v=1){
  wall(a,b,y,y+h,white,10+n,[[u,1],[v,1],[v,0],[u,0]])
 }
 function plate(p,y,col,kind=0){
  const tri=T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])
  for(const t of tri)face(t.map(i=>xyz(p[i],y)),col,kind)
 }
 function beam(a,b,y,h,w,col,kind=0){
  const {l,at}=line(a,b),r=w*.5
  const p=[at(0,-r),at(l,-r),at(l,r),at(0,r)]
  face(p.map(q=>xyz(q,y+h)),col,kind)
  if(h){
   face(p.map(q=>xyz(q,y)),col,kind)
   for(let k=0;k<4;k++)wall(p[k],p[(k+1)%4],y,y+h,col,kind)
  }
 }
 function rod(a,y,b,h,r,col,kind=0,n=6,end=r){
  const A=new T.Vector3(...xyz(a,y)),B=new T.Vector3(...xyz(b,h))
  const D=B.clone().sub(A).normalize()
  const e=new T.Vector3(0,Math.abs(D.y)>.95?0:1,Math.abs(D.y)>.95?1:0).cross(D).normalize()
  const f=D.clone().cross(e)
  let q,k
  for(let j=0;j<=n;j++){
   const t=j*2*Math.PI/n,offset=e.clone().multiplyScalar(Math.cos(t)).addScaledVector(f,Math.sin(t))
   const u=A.clone().addScaledVector(offset,r).toArray(),v=B.clone().addScaledVector(offset,end).toArray()
   if(j)face([q,k,v,u],col,kind)
   q=u;k=v
  }
 }
 function mesh(name,mat){
  const g=new T.BufferGeometry()
  for(const [label,data,size] of [['position',pos,3],['color',C,3],['uv',U,2],['finishId',ids,1]])
   g.setAttribute(label,new T.Float32BufferAttribute(data,size))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name='C14 '+name;m.userData.group=31
  return m
 }
 return {face,wall,image,plate,beam,rod,mesh}
}

// 元の三角形ごとに切断。上部の傾き・庇・窓周りは動かさず、離脱時は元の索引に戻す。
function shell(base,batch,restore){
 const I=base.geometry.index.array,p=base.geometry.attributes.position
 const {face,wall,beam,image,plate}=batch
 function clip(poly,fn){
  const out=[]
  let a=poly.at(-1),v=fn(a)
  for(const b of poly){
   const w=fn(b)
   if((v<0)!==(w<0))out.push(a.map((n,j)=>n+(b[j]-n)*v/(v-w)))
   if(w>=0)out.push(b)
   a=b;v=w
  }
  return out
 }
 function replace(tris,axis,doors=[]){
  function add(poly){
   if(poly.length>=3)face(poly,stone,1,poly.map(q=>[axis(q),q[1]]))
  }
  for(const i of tris){
   const k=i*3
   if(I[k]===I[k+1])continue
   let q=[I[k],I[k+1],I[k+2]].map(j=>[p.getX(j),p.getY(j),p.getZ(j)])
   restore.push([k,I[k+1],I[k+2]])
   for(const [d,w,lo=0,hi=3.42] of doors){
    add(clip(q,v=>d-w/2-axis(v)))
    q=clip(q,v=>axis(v)-d+w/2)
    if(!q.length)break
    const mid=clip(q,v=>d+w/2-axis(v))
    if(mid.length){
     add(clip(mid,v=>v[1]-hi))
     if(lo>0)add(clip(mid,v=>lo-v[1]))
    }
    q=clip(q,v=>axis(v)-d-w/2)
    if(!q.length)break
   }
   add(q)
  }
 }
 for(const [a,b,tris,open] of portals){
  const {at,along}=line(a,b)
  replace(tris,([x,,z])=>along(local(x,z)),open.map(([d,w])=>[d,w]).sort((a,b)=>a[0]-b[0]))
  for(const [d,w,n,label] of open){
   const l=d-w/2,r=d+w/2
   for(const j of [l,r]){
    wall(at(j,-.014*n),at(j,.65*n),0,3.43,cream,3)
    beam(at(j,.64*n),at(j,.76*n),.015,3.43,.09,oak,4)
    beam(at(j,.76*n),at(j,.83*n),.015,3.43,.055,dark)
    for(const h of [1.2,2.4])beam(at(j,.02*n),at(j,.625*n),h,.004,.004,pale)
   }
   plate([at(l,-.016*n),at(l,.72*n),at(r,.72*n),at(r,-.016*n)],3.417,stone,3)
   beam(at(l,.64*n),at(r,.64*n),3.32,.115,.11,oak,4)
   beam(at(d-.18,.44*n),at(d+.18,.44*n),3.406,.01,.047,dark)
   beam(at(l,.34*n),at(r,.34*n),.019,.006,.74,pale,3)
   if(label!==undefined&&label!==1){
    const side=d+n*(w/2-.008)
    image(at(side,.055*n),at(side,.595*n),1.43,.27,12+label)
   }
   if(label===undefined){
    const a=at(l,1.01*n),b=at(r,1.01*n)
    beam(a,b,3.4,.38,.5,dark)
    image(at(d-n*.22,1.27*n),at(d+n*.22,1.27*n),3.47,.213,20)
   }
   for(let i=0;i<4;i++)for(let j=-5;j<=5;j++){
    const pt=at(d+j*.065,(-.06-.059*i)*n)
    beam([pt[0]-.012,pt[1]],[pt[0]+.012,pt[1]],.02,.008,.024,dark)
   }
  }
 }
 // 路地から見える隣棟。家型の中央壁は上部ほど張り出す。
 // 6月9日の広場、上部の二つの投射窓と頂部5灯。点灯内容は固定しない。
 const apertures=[[-.41,.61,12.04,12.74],[2.26,.61,12.04,12.74]]
 replace([2135,2136],([x,,z])=>local(x,z)[1],apertures)
 for(const [v,w,y,h] of apertures){
  const front=(z,k)=>[4.3834-.03264*z-.1071*(k+.024)-.012,z]
  const frame=[[v-w/2,y],[v+w/2,y],[v+w/2,h],[v-w/2,h]]
  const inner=frame.map(([z,k])=>xyz([3.51,z],k))
  const outer=frame.map(([z,k])=>xyz(front(z,k),k))
  face(inner,dark)
  for(let i=0;i<4;i++)face([outer[i],outer[(i+1)%4],inner[(i+1)%4],inner[i]],i===0?pale:[.215,.186,.171])
  batch.rod([3.51,v],12.33,[3.28,v],12.33,.177,dark,0,10,.14)
  beam([3.273,v-.082],[3.273,v+.082],12.25,.16,.006,[.32,.421,.413],7)
 }
 beam([2.98,-1.12],[2.852,3.04],15.53,.049,.145,dark)
 for(const v of [-.93,-.13,.65,1.43,2.71]){
  const x=2.946-.032*v
  for(const j of [-1,1])beam([x-.1,v+.139*j],[x+.09,v+.139*j],15.56,.343,.041,dark)
  batch.rod([x+.088,v],15.91,[x-.262,v],15.77,.139,dark,0,9,.121)
  batch.rod([x-.264,v],15.77,[x-.273,v],15.766,.087,[.39,.374,.324],0,9,.004)
 }
 for(const ids of [[2101,2102],[1215,1216],[426,427],[47,48],[1100,1101],[2056,2057],[926,927],[2300,2301],[1445,1444],[849,842,843,844,845,846,847,848,850,851,852,853],[1888,1887],[1307,1306],[122,121],[620,624],[621,622],[636,635],[792,793,785,786,787,788,789,790,791,794]]){
  const i=ids[0],a=I[3*i],b=I[3*i+1],d=I[3*i+2]
  const [e,f]=[a,b,d].sort((a,b)=>p.getY(a)-p.getY(b))
  const point=j=>local(p.getX(j),p.getZ(j))
  if(len(point(e),point(f))<.1)continue
  const {along}=line(point(e),point(f))
  replace(ids,([x,,z])=>along(local(x,z)))
 }
 for(const ps of wallRuns)for(let j=1;j<ps.length;j++){
  const a=ps[j-1],b=ps[j]
  if(a[0]< -20||a[1]>10.6)continue
  beam(a,b,.021,.006,.21,dark)
 }
}
// 中庭。93秒の敷布と透かしのある木製衝立。人物・演目は含めない。
function court(B,walk){
 const {beam,wall,plate,rod,image}=B
 for(const p of streets)plate(p,.02,[.84,.78,.69],2)
 const wine=[.41,.053,.064],thread=[.83,.52,.32],trim=[.135,.076,.083]
 const screen=line([3.36,-.82],[3.29,2.46]),{at}=screen
 const place=(j,d)=>at(j,d)
 const mat=[place(-.62,.07),place(3.7,.07),place(3.7,2.84),place(-.62,2.84)]
 walk.solid(mat,.17);plate(mat,.029,wine)
 for(let j=0;j<6;j++){
  const r=.23+j*.46
  beam(at(-.62,r),at(3.7,r),.031,0,.129,trim)
  for(const sign of [-1,1]){
   beam(at(-.62,r+.087*sign),at(3.7,r+.087*sign),.032,0,.013,thread)
   for(let k=0;k<24;k++){
    const p=k*.18-.57
    beam(at(p,r+.017*sign),at(p+.045,r+.056*sign),.034,0,.015,thread)
   }
  }
 }
 // 93秒。衝立は中央の花と周囲の四弁を板の両面から抜き、側面をふさぐ。
 const folds=[at(-.22,.38),at(.18,-.01),at(.99,.046),at(1.21,-.025),at(2.02,.033),at(2.23,.39)]
 walk.fence(folds,.22)
 for(let i=1;i<folds.length;i++){
  const {at:f,l}=line(folds[i-1],folds[i]),x=l*.5
  const wood=[.407,.234,.176],rim=[.235,.113,.086]
  for(const d of [.017,l-.017])beam(f(d,-.022),f(d,.022),.028,1.922,.031,rim,4)
  for(const y of [.034,1.918])beam(f(.025),f(l-.025),y,.023,.042,rim,4)
  if(l<.65){
   beam(f(.031),f(l-.031),.045,1.875,.029,wood,4)
   continue
  }
  const outline=[[.03,.056],[l-.03,.056],[l-.03,1.918],[.03,1.918]]
  const holes=[]
  function flower(x,y,n,r,off){
   for(let j=0;j<n;j++){
    const t=j*6.283185/n+off,c=Math.cos(t),s=Math.sin(t)
    holes.push([[.145,0],[.58,-.17],[1.,0],[.58,.17]].map(([u,v])=>[x+r*(u*c-v*s),y+r*(u*s+v*c)]))
   }
  }
  flower(x,1,9,.178,0)
  for(let k=0;k<12;k++){
   const t=k*Math.PI/6
   holes.push([[.208,t],[.236,t],[.229,t+.229],[.236,t+.43],[.208,t+.43]].map(([r,a])=>[x+r*Math.cos(a),1+r*Math.sin(a)]))
  }
  for(const d of [-1,1])for(const t of [-1,1]){
   flower(x+.189*d,1+t*.435,4,.126,.7854)
   flower(x+.268*d,1+t*.753,4,.091,.7854)
  }
  const toVec=r=>r.map(p=>new T.Vector2(...p))
  const tri=T.ShapeUtils.triangulateShape(toVec(outline),holes.map(toVec)),all=[outline,...holes].flat()
  const point=([d,h],k)=>xyz(f(d,k),h)
  for(const sign of [-1,1])for(const ids of tri)B.face(ids.map(j=>point(all[j],sign*.014)),wood,4)
  for(const hole of holes)for(let j=0;j<hole.length;j++){
   const a=hole[j],b=hole[(j+1)%hole.length]
   B.face([point(a,-.014),point(a,.014),point(b,.014),point(b,-.014)],rim)
  }
 }
 // 厚手の赤い座布団、左右の飾り糸。
 for(let i=0;i<4;i++){
  const a=.77*i,b=a+.74
  for(let j=0;j<9;j++){
   const h=.108*Math.sin(Math.PI*(j+.5)/9)
   beam(at(a,.307+j*.071),at(b,.307+j*.071),.036,.106+h,.072,j===3||j===7?trim:wine)
  }
  for(const d of [a+.158,a+.201,b-.187,b-.068]){
   rod(at(d,.402),.201,at(d,.58),.261,.008,thread,0,4)
   rod(at(d,.58),.261,at(d,.824),.192,.008,thread,0,4)
  }
 }
 for(const d of [-.62,3.7])for(let j=0;j<28;j++)
  rod(at(d,.076+j*.099),.032,at(d+Math.sign(d)*.093,.081+j*.099),.028,.009,trim,0,4,.016)
 for(let j=0;j<3;j++){
  const q=at(.37+j*.56,1.71)
  const brass=[.899,.649,.271]
  rod(q,.042,q,.185,.126,trim,0,10,.131)
  for(const [h,r,h2,r2] of [[.185,.111,.242,.141],[.242,.141,.331,.056],[.331,.056,.398,.092],[.398,.092,.484,.021],[.484,.021,.532,.009]])
   rod(q,h,q,h2,r,brass,0,12,r2)
  rod(q,.239,[q[0],q[1]+.198],.348,.031,brass,0,6,.023)
  rod([q[0],q[1]+.198],.348,[q[0],q[1]+.226],.402,.023,brass,0,6,.009)
  for(let k=0;k<8;k++){
   const u=t=>[[q[0],q[1]-.101-.081*Math.cos(t)],.325+.088*Math.sin(t)]
   rod(...u(k*.45-1.81),...u((k+1)*.45-1.81),.012,brass,0,5)
  }
 }
 // 広場側と進行右側の壁に読める範囲の案内。
 // 文字面を傾斜壁の三頂点に合わせる。斜めからも上段が壁に埋まらないようにする。
 function inscription(a,b,y,h,id,lean){
  const {at,l}=line(a,b)
  const pt=(d,k)=>xyz(at(d,.008+lean*(k+.024)),k)
  B.face([pt(0,y),pt(l,y),pt(l,y+h),pt(0,y+h)],white,id+10,[[0,1],[1,1],[1,0],[0,0]])
 }
 inscription([4.294,2.74],[4.2646,3.64],1.36,.534,19,.10698)
 // 6月19日、文化音楽スタジオ手前の右手。
 inscription([20.94,10.47],[20.21,10.445],1.48,.364,13,0)
 inscription([-7.993,1.2996],[-7.49,.6844],1.44,.336,18,.06849)
 // 会期実写52・98秒。壁際の白い砕石と黒い見切りを描き分ける。
 const gravel=line([4.44,-1.8],[4.24,4.54])
 beam(gravel.at(.12,.224),gravel.at(gravel.l,.224),.022,.006,.191,[.90,.885,.844],8)
 const side=line([-4.45,4.02],[-1.87,5.85])
 plate([side.at(0,-.114),side.at(side.l,-.114),side.at(side.l,-.361),side.at(.448,-.403)],.031,cream,8)
 // 渡り廊下下の格子天井。底面の4.76mに沿う。
 for(let j=0;j<21;j++){
  const q=j/20
  beam(mix([7.26,6.42],[9.86,8.04],q),mix([6.21,8.22],[8.9,9.75],q),4.65,.103,.059,[.26,.15,.094],4)
 }
 // 庭から中庭へ続く点状鋲。
 const guides=[[-3.37,-1.61],[-3.37,1.78],[-2.424,3.05],[-.931,3.84]]
 for(let i=1;i<guides.length;i++){
  const edge=line(guides[i-1],guides[i])
  for(let j=0;j<4;j++)for(let k=.054;k<edge.l-.036;k+=.064){
   const p=edge.at(k,j*.065-.096)
   beam([p[0]-.013,p[1]],[p[0]+.013,p[1]],.021,.006,.026,[.328,.278,.229])
  }
 }
}

// 1階の折れた壁に沿う天井・埋込器具と床。側壁の開口位置は外皮と共通。
function room(B,i,h,floor,color,lights){
 const {plate,beam,wall}=B
 plate(rooms[i],.024,floor,i<2?4:5)
 plate(rooms[i],h,color)
 const ranges=[[0,1],[2,3],[4,5],[6,7],[8],[9,10]]
 for(const f of ranges[i]){
  const [a,b,,open]=portals[f],{at,l}=line(a,b)
  const n=open[0][2],w=i<1?[.61,.43,.29]:i===3?[.215,.25,.32]:dark
  let prev=-.04
  // 洞口背後の内張り。外装内側に4cm逃がし、木枠位置は奥へ。
  for(const [d,width] of [...open].sort((a,b)=>a[0]-b[0])){
   const A=d-width/2,D=d+width/2
   wall(at(prev,.04*n),at(A,.04*n),0,h,w)
   wall(at(A,.04*n),at(D,.04*n),3.42,h,w)
   prev=D
  }
  wall(at(prev,.04*n),at(l+.04,.04*n),0,h,w)
 }
 for(const [a,b,count] of lights){
  beam(a,b,h-.075,.075,.088,[.04,.04,.047])
  for(let k=0;k<count;k++){
   const q=mix(a,b,(k+.24)/count)
   B.rod(q,h-.07,q,h-.22,.061,dark,0,8,.083)
   beam([q[0]-.04,q[1]],[q[0]+.04,q[1]],h-.222,.002,.083,i===1?[1,.42,.86]:[1.4,1.17,.89],7)
  }
 }
}
function studio(B,walk){
 const {wall,beam,rod,image,plate}=B
 room(B,0,8.41,oak,[.36,.235,.161],[[[6.9,.4],[13.7,.4],6],[[6.9,3.8],[13.7,3.8],6]])
 const glow=[1.7,1.19,.76],panel=[.74,.536,.393]
 function oakWall(a,b,cols,high){
  const {at,l}=line(a,b)
  wall(a,b,.02,high,panel,4);walk.barrier(a,b,.32)
  for(let k=0;k<=cols;k++)beam(at(k*l/cols,-.02),at(k*l/cols,.205),.02,high,.077,oak,4)
  for(const y of [0.14,2.4,4.42,6.45,high-.17])beam(at(0,.093),at(l,.093),y,.093,.204,oak,4)
  for(let k=0;k<cols;k++)for(let j=0;j<3;j++){
   const left=l*k/cols+.084,right=l*(k+1)/cols-.084,y=[.23,2.49,4.51][j]
   if((a[0]<7&&k<2&&j<2)||(a[0]>=7&&k>=1&&j>0)){
    beam(at(left,.122),at(right,.122),y,(j?1.875:2.115),.11,dark)
    image(at(left+.026,.18),at(right-.026,.18),y+.027,(j?1.875:2.115)-.054,j?1:0,(k%2)*.5,(k%2+1)*.5)
   }else{
    beam(at(left,.06),at(right,.06),y+.019,.03,.048,glow,7)
    if(j>0)beam(at((left+right)/2-.21,.11),at((left+right)/2+.21,.11),y+.32,1.21,.12,dark)
   }
  }
  for(let j=0;j<cols;j++){
   const k=(j+.5)*l/cols
   beam(at(k-.16,.27),at(k+.16,.27),6.75,.58,.32,dark)
  }
 }
 oakWall([5.25,-.97],[10.68,-1.23],3,7.95)
 oakWall([10.68,-1.23],[14.65,-.2],3,7.95)
 // 棟内の黒い間仕切りと奥の低い天井、左右の燈箱。
 beam([9.42,1.82],[9.82,2.09],.02,8.35,.275,[.18,.112,.071],4)
 walk.barrier([9.42,1.82],[9.82,2.09],.4)
 beam([9.09,1.89],[9.74,2.24],.03,.021,.18,glow,7)
 wall([4.82,4.84],[5.25,-.97],0,8.5,panel,4)
 wall([14.65,-.2],[14.94,6.96],.02,8.45,oak,4)
 wall([14.94,6.96],[14.94,8.76],.02,8.45,oak,4)
 walk.fence([[4.8,4.9],[5.25,-.97],[10.68,-1.23],[14.65,-.2],[14.94,6.96],[14.94,8.76]],.24)
 plate([[10.8,4.17],[15.2,3],[15.2,8.44],[10.38,8.25]],3.93,panel,4)
 wall([10.8,4.17],[15.2,3],3.93,8.41,oak,4)
 wall([10.8,4.17],[10.38,8.25],3.93,8.41,oak,4)
 for(const [a,b] of [[[14.52,.41],[14.73,6.95]],[[4.96,4.36],[5.42,-.64]]]){
  const {at,l}=line(a,b)
  walk.barrier(a,b,.725)
  for(let j=0;j<3;j++){
   const u=.14+l*j/3,v=l*(j+1)/3-.14
   beam(at(u,.13),at(v,.13),.24,2.7,.24,pale,4)
   for(const d of [u,v]){
    beam(at(d,.27),at(d,.55),.2,2.81,.065,oak,4)
    beam(at(d,.51),at(d,.542),.27,2.6,.016,glow,7)
   }
   beam(at(u,.34),at(v,.34),.29,.11,.39,oak,4)
   beam(at(u,.34),at(v,.34),2.92,.12,.39,oak,4)
   // 焦げ茶のレリーフ。正面の不規則な縁と厚みを分ける。
   for(let k=0;k<13;k++){
    const d=(u+v)/2+(.035*Math.cos(k*1.2+j*42))
    const r=.13+.043*Math.sin(k*.68+j*4)
    rod(at(d,.308),.62+.145*k,at(d+.027,.34),.81+.144*k,r,[.19,.136,.096],0,7,r*.96)
    for(let t=-1;t<=1;t++)rod(at(d+t*.042,.418),.67+.146*k,at(d+.03+t*.042,.435),.817+.146*k,.018,[.095,.074,.062],0,4,.01)
   }
  }
 }
 // 37番の二本の縦材と足元の光、天井の吹出口、埋め込みの展示灯。
 beam([9.59,2.36],[9.99,2.63],.02,8.35,.26,[.14,.094,.061],4)
 walk.barrier([9.59,2.36],[9.99,2.63],.38)
 for(const x of [11.38,12.73,14.16]){
  beam([x-.196,5.53],[x+.196,5.53],3.875,.056,.29,dark)
  rod([x,7],3.93,[x,7],3.872,.111,dark,0,12)
  beam([x-.042,7],[x+.042,7],3.86,.014,.082,glow,7)
 }
 // 木製資料卓と枠。
 for(const d of [4.53,6.1]){
  beam([11.12,d],[12.92,d],.82,.081,.76,oak,4)
  for(const x of [11.21,12.83])for(const z of [d-.29,d+.29])rod([x,z],.03,[x,z],.83,.026,dark,0,5)
  beam([11.23,d],[12.83,d],.91,.016,.58,pale)
  walk.barrier([11.12,d],[12.92,d],.61)
 }
}
function music(B,walk){
 const {beam,wall,rod,image,plate}=B
 room(B,1,4.81,[.68,.355,.247],[.055,.043,.077],[[[26.2,12.5],[34.6,12.5],6],[[26.6,7],[33.45,7.96],4]])
 const violet=[.092,.037,.122],rose=[.75,.23,.36]
 const a=[25.04,11.38],b=[30.56,6.22],edge=line(a,b)
 wall([22.37,7.06],[30.03,2.08],.024,4.85,violet)
 walk.barrier([22.37,7.06],[30.03,2.08],.33)
 plate([[22.46,7.21],[29.98,2.02],[33.52,5.69],[30.56,6.22],[25.04,11.38],[23.22,10.88]],.031,[.192,.065,.254])
 for(const [p,q] of [[[23.49,11.37],[24.9,13.83]],[[24.9,13.83],[36.62,13.83]],[[36.62,13.83],[36.78,10.42]],[[36.78,10.42],[33.88,7.29]]]){
  const {at,l}=line(p,q),n=Math.max(1,Math.round(l/3))
  for(let k=0;k<n;k++){
   const m=k*l/n,h=(k+1)*l/n
   image(at(m),at(m+.57),.03,4.47,3)
   image(at(m+.57),at(h),.03,4.47,2,k%2,1-k%2)
  }
  wall(p,q,4.5,4.85,dark)
 }
 // 入口からは正面の扉の奥へ続かない。
 walk.barrier([22.77,7.1],[28.12,3.56])
 // 入口から奥の壁面に続く赤と藍の幾何文。
 const border=line([22.74,7.13],[29.63,2.57])
 beam(border.at(.36),border.at(5.3),.92,1.41,.09,[.84,.73,.74])
 for(let j=0;j<16;j++){
  const q=j*.302+.43
  for(let k=-1;k<=1;k+=2){
   rod(border.at(q,.061),1.61,border.at(q+.144,.061),1.61+k*.26,.048,j%2?rose:violet,0,4)
   rod(border.at(q+.144,.061),1.61+k*.26,border.at(q+.288,.061),1.61,.048,j%2?rose:violet,0,4)
  }
 }
 // 194秒のギターの上にある横長の映像面。柱の投影と同じ花弁の場面。
 beam([25.22,13.75],[27.55,13.75],1.68,1.28,.125,dark)
 image([27.52,13.68],[25.25,13.68],1.72,1.197,3)
 // 観覧帯から演奏側への立入りを止め、段鼻と手摺・丸い腰掛を分ける。
 walk.solid([a,b,[33.9,7.45],[38.9,10.5],[38.8,15.5],[23.3,15.3],[23.35,11.3]])
 for(let k=0;k<3;k++){
  const r=.21+.36*k,y=.42-.136*k
  beam(edge.at(.18,r),edge.at(edge.l-.19,r),.03,y,.359,oak,4)
  beam(edge.at(.18,r-.169),edge.at(edge.l-.19,r-.169),y+.03,.014,.014,[1.8,.54,.17],7)
 }
 beam(a,b,1.04,.072,.155,dark)
 for(let j=0;j<10;j++){
  const pt=edge.at(edge.l*j/9)
  rod(pt,.03,pt,1.05,.029,dark)
  if(j>0&&j<9){
   const x=edge.l*j/9
   rod(edge.at(x,.51),.36,edge.at(x,.51),.493,.197,dark,0,12)
   rod(edge.at(x,.51),.493,edge.at(x,.51),.5,.197,dark,0,12,.0001)
   beam(edge.at(x-.142,0),edge.at(x+.142,0),1.119,.018,.168,[.29,.56,.81],7)
  }
 }
 // 194秒。電子鍵盤の黒鍵、交差脚、中央卓、椅子とマイク、吊りモニタ。
 const instrument=line([26.85,11.97],[28.02,11.17])
 const {at,l}=instrument
 for(const x of [.1,l-.1])rod(at(x),.05,at(l-x),.86,.024,dark)
 beam(at(0),at(l),.836,.092,.32,dark)
 for(let j=0;j<36;j++){
  const x=l*j/36
  beam(at(x,.075),at(x+.036,.075),.932,.016,.136,pale)
  if(![2,6].includes(j%7))beam(at(x+.036,.05),at(x+.054,.05),.953,.021,.084,dark)
 }
 for(const [x,z] of [[29.22,11.29],[31.63,9.93]]){
  beam([x-.82,z],[x+.82,z],.82,.098,.67,rose,4)
  for(const d of [-.75,.75])beam([x+d,z-.28],[x+d,z+.28],.04,.8,.045,dark)
  beam([x-.3,z],[x+.3,z],.92,.05,.45,dark)
  beam([x-.286,z-.12],[x+.286,z-.12],.971,.356,.026,dark)
  image([x-.261,z-.142],[x+.261,z-.142],.992,.322,11)
  const chair=[x,z+.83]
  rod(chair,.03,chair,.49,.044,dark);beam([x-.23,z+.83],[x+.23,z+.83],.5,.08,.4,dark)
  const mic=[x+.5,z-.37]
  rod(mic,.03,mic,1.38,.019,dark);rod(mic,1.38,[x+.05,z-.09],1.54,.018,dark)
 }
 for(const [x,z] of [[24.34,9.22],[32.13,5.19]]){
  for(let j=0;j<13;j++){
   const pt=[x+.6*Math.cos(j*2.04),z+.67*Math.sin(j*1.84)],h=2.52+.38*Math.sin(j*5.4)
   rod(pt,h+.51,pt,4.79,.005,dark)
   rod(pt,h,pt,h+.51,.02,[1,1.21,1.78],7)
  }
 }
 // 42番のギター、卓から引き出した配線と天井プロジェクター。
 const shoulder=[26.12,13.46]
 for(let k=0;k<18;k++){
  const r=.128+.041*Math.cos(k*.42)-.059*Math.cos(k*.17+2.97)
  beam([26.12-r,13.46],[26.12+r,13.46],.21+.03*k,.034,.086,[.523,.185,.106],4)
 }
 rod(shoulder,.68,[26.135,13.47],1.24,.037,dark,0,5)
 rod([26.12,13.368],.562,[26.12,13.369],.562,.065,dark,0,10,.001)
 for(let j=-1;j<=1;j++)rod([26.12+j*.006,13.394],.363,[26.12+j*.006,13.395],1.17,.0015,pale,0,3)
 for(const t of [-1,1])rod([26.12+.174*t,13.231],.03,shoulder,.34,.016,dark)
 for(let j=0;j<19;j++){
  const q=t=>[29.13+.126*t,10.72-.065*t+.124*Math.sin(t*.77)]
  rod(q(j),.043,q(j+1),.043,.011,dark,0,4)
 }
 for(const [x,z] of [[27.16,10.3],[31.7,9.2]]){
  rod([x,z],4.38,[x,z],4.78,.043,dark)
  beam([x-.27,z],[x+.27,z],4.23,.151,.439,[.38,.341,.376])
  rod([x,z+.21],4.31,[x,z+.27],4.31,.053,dark)
 }
 rod([29.4,10.7],3.4,[29.4,10.7],4.8,.045,dark)
 beam([28.58,11.13],[30.22,10.27],2.69,1.05,.084,dark)
 image([30.18,10.22],[28.56,11.06],2.73,.954,3)
}

// 隅を丸めた映像面。制御点を通る2次曲線で各折返しに見付けを作る。
function projection(B,points,y,h,tiles,radius,walk,clearance){
 const path=[points[0]]
 for(let j=1;j<points.length-1;j++){
  const a=points[j-1],b=points[j],c=points[j+1]
  const p=mix(b,a,Math.min(.48,radius/len(b,a))),q=mix(b,c,Math.min(.48,radius/len(b,c)))
  for(let i=0;i<=12;i++){
   const t=i/12
   path.push(mix(mix(p,b,t),mix(b,q,t),t))
  }
 }
 path.push(points.at(-1))
 const distances=[0]
 for(let i=1;i<path.length;i++)distances.push(distances[i-1]+len(path[i-1],path[i]))
 const span=distances.at(-1)/tiles.length
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],l=distances[i-1],r=distances[i]
  for(let k=0;k<tiles.length;k++){
   const from=Math.max(l,k*span),to=Math.min(r,(k+1)*span)
   if(to-from<=.0001)continue
   B.image(mix(a,b,(from-l)/(r-l)),mix(a,b,(to-l)/(r-l)),y,h,tiles[k],from/span-k,to/span-k)
  }
  B.wall(a,b,.019,y,[.083,.072,.063])
  B.wall(a,b,y+h,y+h+.37,dark)
 }
 walk.fence(path,clearance)
 return path
}
function cities(B,walk){
 room(B,2,4.34,[.123,.066,.057],dark,[[[34.52,-6.77],[38.74,-6.71],4],[[34.9,-2.07],[38.9,-2.07],4]])
 projection(B,[[33.45,-3.66],[32.77,-8.87],[39.14,-8.46],[39.22,-.47],[37.59,2.11]],1.08,3.02,[4,0,4],1.38,walk,.56)
 walk.barrier([37.59,2.11],[37.25,2.54]);walk.barrier([33.45,-3.66],[33.34,-3.72])
 // 292・313秒の積層等高線。高さの異なる三つの隆起、床から浮かせた発光縁。
 for(const [x,z,rx,rz,h] of [[36.1,-7.79,2.96,1.36,1.09],[38.91,-3.25,1.26,2.93,1.41],[34.39,-5,1.41,2.41,1.77]]){
  const steps=Math.round(h/.044)
  function ring(i){
   const r=Math.sqrt(1-.92*i/steps)
   return Array.from({length:38},(_,j)=>{
    const a=j*Math.PI/19,v=r*(1+.065*Math.cos(3*a+i*.014))
    return [x+rx*v*Math.cos(a),z+rz*v*Math.sin(a)+.31*i/steps]
   })
  }
  walk.solid(ring(0),.22)
  for(let i=0;i<steps;i++){
   const pts=ring(i),y=.11+i*.044
   const next=ring(i+1)
   for(let j=0;j<pts.length;j++){
    const k=(j+1)%pts.length
    B.wall(pts[j],pts[k],y,y+.044,[.47,.237,.152],4)
    if(i===0)B.wall(pts[j],pts[k],.045,.11,[1.9,.82,.26],7)
    B.face([pts[j],pts[k],next[k],next[j]].map(t=>xyz(t,y+.044)),[.841,.482,.304],4)
   }
   if(i===steps-1)B.plate(next,y+.044,[.745,.429,.273],4)
  }
 }
 // 進化する都市の入口側にある説明面と地形模型上の操作表示。
 const slope=line([33.69,-2.26],[35.04,-3.04])
 // 表示面は低い側から段状に立ち上がり、背面の積層へつながる。
 const contour=[0,0,.018,.046,.055,.055,.057,.098,.14,.18,.221,.253,.277,.302,.311,.315,.31,.273,.241,.197]
 for(let k=0;k<contour.length;k++){
  const u=k*slope.l/contour.length,v=(k+1)*slope.l/contour.length
  B.beam(slope.at(u,-.153),slope.at(v,-.153),.108,1.385+contour[k],.488,[.565,.352,.204],4)
  B.wall(slope.at(u,.091),slope.at(v,.091),.051,.109,[1.39,.663,.276],7)
 }
 B.image(slope.at(.018,.096),slope.at(slope.l-.018,.096),.678,.787,24)
 walk.barrier(slope.at(0,-.153),slope.at(slope.l,-.153),.448)
 const panel=[[35.53,-7.04],[36.46,-7.04],[36.46,-7.54],[35.53,-7.54]]
 B.face(panel.map((p,i)=>xyz(p,i<2?1.209:1.234)),white,21,[[0,1],[1,1],[1,0],[0,0]])
}
function sea(B,walk){
 const {beam,rod,wall,image}=B
 room(B,3,4.56,[.037,.047,.065],dark,[[[26.7,-7.22],[30.21,-7.34],4],[[25.04,-3.61],[30.34,-3.63],4]])
 walk.barrier([26.31,-10.78],[30.75,-10.4],.22)
 walk.fence([[25.62,3.84],[27.69,2.58],[28.1,3.21],[30.04,1.95]],.23)
 const curve=projection(B,[[23.87,-3.75],[26.74,-9.92],[30.34,-9.6],[32.35,-1.79]],.88,3.47,[5],1.51,walk,.68)
 // 水平な操作面・窓・縁と底。403秒で見える埋め込み表示と模型。
 for(let j=1;j<curve.length;j++){
  const a=curve[j-1],b=curve[j],{at,l}=line(a,b)
  beam(at(0,.251),at(l,.251),.083,.781,.505,[.57,.65,.72])
  if(l>1.18)for(let k=.82;k<l-.43;k+=1.64){
   if(k+1.22<l){
    beam(at(k+.456,.244),at(k+1.219,.244),.868,.012,.421,pale)
    for(let i=0;i<18;i++){
     const t=.581+i*.025
     beam(at(k+t,.136),at(k+t,.269+.065*Math.sin(i*.93)),.878,.023+.018*Math.cos(i*.561),.022,cream)
    }
   }
   beam(at(k-.331,.244),at(k+.331,.244),.866,.01,.423,dark)
   B.face([[k-.31,.45],[k+.31,.45],[k+.31,.04],[k-.31,.04]].map(([u,v])=>xyz(at(u,v),.88)),white,18,[[0,1],[1,1],[1,0],[0,0]])
  }
 }
 // 369秒、会期写真15・16。入口脇の弧状のケース。白い見込みと浅い棚を作る。
 const niche=line([29.09,.654],[26.04,2.21])
 const reach=(d,n=0)=>niche.at(d,n+.35*Math.sin(d/niche.l*3.14))
 const panels=[0,.742,1.34,1.84,2.37,2.93,niche.l]
 for(let i=0;i<panels.length-1;i++){
  const edge=line(reach(panels[i]),reach(panels[i+1])),{at,l}=edge
  const skin=[.805,.832,.847],brass=[.945,.73,.289],terra=[.846,.54,.269]
  const lip=(u,v,y,h,depth=.24,d=.113,col=skin)=>beam(at(u,d),at(v,d),y,h,depth,col)
  walk.barrier(at(0),at(l),.44)
  lip(-.015,l+.015,.025,.6,.28,-.07,[.31,.32,.355])
  lip(-.015,l+.015,.62,.28)
  lip(-.015,l+.015,2.04,2.58)
  for(const j of [0,1]){
   const y=.9+j*.57,y2=y+.57,a=l*.14,b=l-a
   const h=y+.04+(i%2&&j?.082:0),top=y2-.046-(i%2&&j?.087:0)
   lip(0,a,y,.57);lip(b,l,y,.57);lip(a,b,y,h-y);lip(a,b,top,y2-top)
   lip(a,b,h,top-h,.022,-.034,dark)
   lip(a+.01,b-.01,top-.014,.013,.199,.094,[1.05,1.13,1.19])
   const m=.5*l,o=at(m,.08)
   image(at(a,-.017),at(b,-.017),h,top-h,i===1&&j?27:[5,7,1,10,5,0][i])
   if(i===1&&j){
    // 台座の上の天体観測儀。回転尺と盤を分ける。
    const x=m-.076,z=h+.123,R=.091
    const pt=(k,r)=>[at(x+r*Math.cos(k),.088),z+r*Math.sin(k)]
    rod(at(x,.079),h,at(x,.079),z,.008,pale)
    rod(at(x,.077),z,at(x,.084),z,R,[.514,.315,.135],0,22,.001)
    for(let k=0;k<24;k++){
     const q=Math.PI*k/12
     for(const r of [R,.069])rod(...pt(q,r),...pt(q+.262,r),.0048,brass,0,4)
     if(k%3===0)rod(...pt(q,.015),...pt(q,.067),.0036,brass,0,4)
    }
    rod(at(x-.064,.102),z+.084,at(x+.064,.102),z-.084,.0069,brass)
    rod(at(x,.093),z+.093,at(x,.093),z+.128,.014,brass,0,6,.003)
   }else if(!i&&!j){
    // 木造の帆船。竜骨、マストと帆。
    rod(o,h,o,h+.09,.015,oak)
    lip(m-.146,m+.146,h+.083,.052,.064,.086,terra)
    for(const d of [-.121,0,.118]){
     rod(at(m+d,.079),h+.11,at(m+d,.079),h+.319,.004,oak)
     B.face([xyz(at(m+d,.082),h+.316),xyz(at(m+d+.086,.091),h+.176),xyz(at(m+d-.021,.087),h+.173)],cream)
    }
    for(const k of [-1,1])rod(at(m+k*.126,.079),h+.11,at(m+k*.205,.079),h+.141,.021,terra,0,6,.006)
   }else if(i===2&&!j){
    // 壺の口・肩・胴と高台。
    for(const [y,r,t,w] of [[0,.04,.045,.063],[.045,.063,.12,.098],[.12,.098,.21,.04],[.21,.04,.287,.05],[.287,.05,.31,.065]])
     rod(o,h+y,o,h+t,r,terra,0,14,w)
    for(const k of [0,.013,.025,.052])rod(o,h+.103+k,o,h+.109+k,.097-k*.47,oak,0,16)
   }else if(i===3&&!j){
    rod(o,h,o,h+.12,.011,pale)
    for(let k=-1;k<=1;k+=2){
     rod(at(m,.014),h+.18,at(m,.185),h+.18+.073*k,.022,terra,0,9,.094)
    }
    rod(at(m,.103),h+.165,at(m,.106),h+.221,.035,cream,0,10,.001)
   }
  }
 }
 const start=line(reach(0),reach(.742))
 image(start.at(.016,.244),start.at(start.l-.01,.244),2.077,.409,25)
 // 水平な浮き天井と埋込灯。
 const hood=[[26.88,-6.91],[29.65,-6.68],[30.36,-4.55],[29.93,-4.06],[26.56,-4.46],[26.42,-5.76]]
 B.plate(hood,4.024,[.113,.13,.166])
 for(let k=0;k<hood.length;k++)wall(hood[k],hood[(k+1)%hood.length],4.024,4.22,dark)
 for(const x of [27.14,28.33,29.46])rod([x,-5.39],4.026,[x,-5.39],3.994,.058,dark)
 // 出口の青白い曲面に並ぶ、形の異なるサンゴ。414秒。
 const bend=[]
 for(let j=0;j<=27;j++){
  const t=j/27,p=[27.22-4.02*t,.093-.85*Math.sin(t*3.14)+1.087*t]
  if(j){
   wall(bend.at(-1),p,.02,3.73,[.46,.681,.958],7)
   wall(bend.at(-1),p,3.73,4.61,dark)
   beam(bend.at(-1),p,.02,.42,.54,[.39,.46,.56])
  }
  bend.push(p)
  for(let k=0;k<6;k++){
   if(k<2&&j%16+k*3<5)continue
   const h=2.08+k*.228,pt=[p[0],p[1]-.066]
   rod(p,h,pt,h,.028,[.653,.54,.428],0,5)
   const kind=(k*11+j*7+k*j)%5
   if(kind===0){
    rod(pt,h,[pt[0],pt[1]-.044],h,.051,pale,0,9,.04)
    rod([pt[0],pt[1]-.044],h,[pt[0],pt[1]-.058],h,.042,stone,0,9,.001)
   }else{
    const count=kind===1?13:kind===2?4:7
    for(let m=0;m<count;m++){
     const a=m*6.283/count+j*.17,r=.066+.019*Math.cos(j*m+k)
     const b=[pt[0]+r*Math.cos(a),pt[1]-.04],y=h+r*Math.sin(a)
     rod(pt,h,b,y,kind===4?.023:.013,pale,0,4,kind===4?.014:.004)
     if(kind===2)rod([pt[0]+r*.6*Math.cos(a),pt[1]-.024],h+.6*r*Math.sin(a),[b[0]+.047*Math.sin(a),b[1]],y-.047*Math.cos(a),.009,cream,0,3,.006)
    }
   }
  }
 }
 walk.fence(bend,.51)
 wall(bend[0],reach(niche.l),0,4.61,[.61,.681,.768])
 walk.barrier(bend[0],reach(niche.l));walk.barrier(bend.at(-1),[22.09,.88])
 walk.barrier([32.35,-1.79],[33.11,-.96])
 for(let j=0;j<bend.length-1;j++){
  const {at,l}=line(bend[j],bend[j+1])
  beam(at(0,-.108),at(l,-.108),3.61,.139,.273,pale)
  if(j%5===0)beam(at(0,-.003),at(.007,-.003),.46,3.15,.004,[.375,.58,.843])
  for(let k=0;k<7;k++){
   const y=.49+k*.228
   rod(at(0),y,at(0,-.016),y,.012,[.32,.48,.67],0,4,.004)
  }
 }
 // 入口横のガラス越しの苗木。
 const pane=line([32.18,-.51],[31.86,-1.77])
 beam(pane.at(0),pane.at(pane.l),.03,.64,.45,pale)
 for(let i=0;i<3;i++){
  const p=pane.at(.19+.36*i)
  rod(p,.66,p,1.78,.019,oak)
  for(let j=0;j<11;j++){
   const a=j*2.41,y=1.01+j*.071
   const b=[p[0]+.19*Math.cos(a),p[1]+.22*Math.sin(a)]
   rod(p,y,b,y+.12,.011,[.22,.31,.122])
   rod(b,y+.12,[b[0]+.117*Math.cos(a),b[1]+.12*Math.sin(a)],y+.24,.047,[.314,.625,.24],0,4,.006)
  }
 }
 for(const k of [0,pane.l])beam(pane.at(k,-.24),pane.at(k,.24),.69,1.59,.025,dark)
 beam(pane.at(0),pane.at(pane.l),2.29,.042,.48,white,7)
 walk.barrier(pane.at(0),pane.at(pane.l),.48)
}
function sports(B,walk){
 room(B,4,4.09,[.064,.066,.073],dark,[[[17.22,-9.04],[22.91,-7.82],6]])
 for(let j=0;j<3;j++)for(const x of [18.31,21.34]){
  const v=-8.13-j*1.21
  B.rod([x,v],4.09,[x,v],4.065,.113,[.16,.18,.21],0,12,.029)
  B.beam([x+.61,v-.213],[x+.61,v+.21],4.05,.04,.34,dark)
 }
 projection(B,[[16.58,-8.2],[16.8,-11.93],[24.51,-10.9],[22.81,-4.63]],.12,3.68,[6],.6,walk,.36)
}
function innovation(B,walk){
 const {beam,wall,image}=B
 room(B,5,4.39,[.033,.036,.057],dark,[[[8.14,-6.97],[12.43,-8.61],4],[[.28,-7.42],[6.49,-6.47],4]])
 wall([12.3,-5.17],[3.34,-3.24],0,4.5,dark)
 wall([3.34,-3.24],[-1.53,-5.19],0,4.5,dark)
 wall([15.02,-7.46],[15.26,-12.36],0,4.5,dark)
 // 入り口の左、黒い壁の白抜き見出しと二言語の説明（494秒）。
 const intro=line([12.224,-6.125],[10.527,-5.498])
 const sign=intro.at
 beam(sign(0),sign(intro.l),.025,4.38,.111,[.067,.068,.083])
 image(sign(.164,.066),sign(1.713,.066),1.07,.816,26)
 walk.barrier(sign(0),sign(intro.l),.23)
 wall(sign(intro.l),[10.4,-4.79],.024,4.38,dark)
 walk.barrier(sign(intro.l),[10.4,-4.79])
 const wallMap=[
  [-1,-1,22,-1,10,23,10,-1,-1,-1],
  [11,11,-1,11,-1,-1,10,5,5,5],
  [11,9,11,-1,1,10,10,7,-1,1],
  [11,11,11,11,10,1,10,-1,10,-1],
  [-1,9,5,-1,10,-1,10,10,-1,-1],
  [-1,-1,5,-1,5,-1,10,-1,-1,-1]
 ]
 // BeWunder 54。光る升と非発光の升はそれぞれ奥行きを変え、黒い目地を残す。
 for(const [a,b,cols] of [[[7.45,-10.35],[14.6,-11.37],10],[[14.6,-11.37],[14.83,-7.98],5],[[7.15,-4.49],[7.4,-7.16],4]]){
  const {at,l}=line(a,b)
  walk.barrier(a,b,.66)
  wall(a,b,.02,4.53,dark)
  for(let k=0;k<cols;k++)for(let j=0;j<6;j++){
   const u=k*l/cols,v=(k+1)*l/cols,y=.087+j*.675
   const z=k===7&&j===3?.046:.103+.057*(1+Math.cos(k*3.91+j*2.41))
   beam(at(u+.011,z/2),at(v-.011,z/2),y,.658,z,[.023,.039,.052])
   const n=cols===10?wallMap[5-j][k]:cols===4?
    [[21,-1,9,-1],[-1,9,8,8],[9,9,8,8],[9,5,9,-1],[9,-1,9,-1],[-1,-1,-1,9]][5-j][k]:
    [[10,5,-1,10,-1],[5,-1,10,1,5],[5,10,-1,10,-1],[-1,1,10,5,10],[5,10,-1,10,5],[-1,-1,-1,10,-1]][5-j][k]
   if(n>=0)image(at(u+.023,z+.006),at(v-.023,z+.006),y+.014,n===7?1.298:.621,n)
  }
 }
 // 最終映像は一枚の内湾曲面。向かい側に反射抑えの縦リブ。
 const arc=[]
 for(let j=0;j<=22;j++){
  const t=j/22
  arc.push([7.45-8.57*t,-7.37+1.09*Math.sin(Math.PI*t)+t*.72])
 }
 projection(B,arc,.14,3.99,[8],.23,walk,.37)
 const back=line([-1.88,-10.34],[7.45,-10.35])
 wall(back.at(0),back.at(back.l),0,4.62,dark);walk.barrier(back.at(0),back.at(back.l),.35)
 wall([-1.12,-6.65],[-1.96,-7.72],0,4.4,dark)
 walk.barrier([-1.12,-6.65],[-1.96,-7.72])
 walk.fence([[7.45,-7.37],[7.4,-7.16],[7.15,-4.49],[7.2,-4.08]])
 walk.barrier([14.83,-7.98],[15.13,-7.32])
 walk.barrier([-1.88,-10.34],[-2.31,-10.49])
 for(let k=.18;k<back.l;k+=.39)beam(back.at(k,.02),back.at(k,.162),.05,4.3,.062,[.124,.106,.132])
}

// 正面の木は竣工時の落葉期。株立ちの本数と最初の屈曲を各路地で変える。
// 木口が細くなるところだけ三角断面にし、枝の曲がりごとに分岐を作る。
function deciduous(B,o,ground,top,roots,direction,width){
 const {rod}=B
 const bark=[.486,.409,.338],height=top-ground
 const polar=(p,d,r)=>[p[0]+Math.cos(d)*r,p[1]+Math.sin(d)*r]
 function fork(a,y,dir,k,d,r,phase){
  const angle=dir+.35*Math.cos(phase*3.1)
  const side=(.53+.28*Math.sin(phase))*width
  const end=polar(a,angle,side*d),mid=polar(a,angle+.33*Math.sin(phase*4),.53*side*d)
  const dy=d*(.96+.04*Math.cos(phase))
  const n=k<2?3:5,col=bark.map(x=>x*(.82+.145*Math.cos(phase)))
  rod(a,y,mid,y+.43*dy,r,col,6,n,r*.788)
  rod(mid,y+.43*dy,end,y+dy,r*.81,col,6,n,r*.59)
  if(!k)return
  fork(end,y+dy,angle+.37,k-1,d*.732,r*.609,phase*1.86+.5)
  fork(end,y+dy,angle-1.13,k-1,d*(.616+.123*Math.cos(phase)),r*.506,phase*2.1+.25)
  if(k===3)fork(mid,y+.43*dy,angle+1.31,1,d*.46,r*.381,phase+2.7)
 }
 for(let j=0;j<roots;j++){
  const angle=direction+j*2.399
  const r=roots===1?.116:.079-.012*j
  const a=polar(o,angle,roots===1?0:.064)
  const b=polar(a,angle,.086+.016*j),d=polar(b,angle+.88,.104+.02*j)
  const y=ground+height*.16,h=ground+height*(.337-.021*j)
  rod(a,ground-.012,b,y,r,bark,6,8,r*.91)
  rod(b,y,d,h,r*.94,bark,6,8,r*.727)
  if(o[0]===-15.97&&o[1]===-9.52)windowCrown(B,d,h)
  const count=roots===1?5:roots===2?3:2
  for(let k=0;k<count;k++){
   const t=k===0?1:.9-.12*(k-1)
   const p=mix(b,d,t)
   fork(p,y+(h-y)*t,angle+2.4*k,4,height*(.247-.013*k-.009*j),r*(k?.425:.74),angle+1.94*k)
  }
 }
}
// 路地の610秒の幹から続く上部。9月の窓際2・6・7で左窓にだけ透ける羽状の葉。
// 左の幹の上に延長し、店舗側の鉢や客席側に別の幹は増やさない。
function windowCrown(B,root,level){
 const wood=[.326,.288,.215]
 const a=[-15.921,-8.966],b=[-15.479,-8.891],c=[-15.217,-8.831]
 B.rod(root,level,a,4.524,.067,wood,6,6,.049)
 B.rod(a,4.524,b,6.407,.05,wood,6,5,.032)
 B.rod(b,6.407,c,7.476,.033,wood,6,5,.021)
 const end=[[-14.171,-8.128,8.024],[-15.135,-8.695,8.681],[-14.556,-9.111,8.348],
            [-15.907,-8.328,8.427],[-15.959,-9.012,7.778],[-14.689,-8.543,7.517]]
 for(const [j,[x,z,h]] of end.entries()){
  const t=[x,z],q=j%2?c:b,k=j%2?7.476:6.407
  const bend=mix(q,t,.71),y=k+(h-k)*.43
  B.rod(q,k,bend,y,.022,wood,6,4,.013)
  B.rod(bend,y,t,h,.014,wood,6,4,.006)
  for(let i=0;i<9;i++){
   const angle=i*2.4+j*1.17,w=.294+.28*(1+Math.sin(i*3.46+j))*.5
   const p=(d,r=0)=>[x+d*Math.cos(angle)-r*Math.sin(angle),z+d*Math.sin(angle)+r*Math.cos(angle)]
   const lift=.24*Math.sin(i*6.94+j)
   B.rod(t,h,p(w),h+lift,.006,wood,6,3,.002)
   for(let n=0;n<5;n++)for(const side of [-1,1]){
    const d=w*(.14+.177*n),l=side*(.163-.013*n)
    const m=h+lift*d/w,f=.5+.5*Math.sin(i*7+j*9+n*6.7+side)
    const col=[.243+.24*f,.442+.239*f,.128+.11*f]
    const p0=xyz(p(d),m),tip=xyz(p(d+.115,l),m-.024+.052*f)
    B.face([p0,xyz(p(d+.002,l*.56),m+.008),tip,xyz(p(d+.119,l*.42),m+.046)],col,6)
   }
  }
 }
}
function streetTrees(B,walk){
 // 157、都市入口竣工写真、436、610秒。カフェ前は店舗側も半径41cmを除外。
 for(const [u,v,top,roots,angle,width] of [[17.22,7.57,5.67,1,1.41,.76],[33.99,2.59,5.15,2,2.41,.78],[17.98,-3.08,6.15,3,1.19,.79],[-15.97,-9.52,6.08,1,1.17,.82]]){
  const o=[u,v]
  walk.barrier(o,o,.41)
  B.beam([u-.246,v],[u+.246,v],.0205,.004,.492,[.45,.412,.38],8)
  for(let j=-9;j<=9;j++)
   B.beam([u-.244,v+.025*j],[u+.244,v+.025*j],.025,.003,.009,[.257,.237,.214],6)
  deciduous(B,o,.025,top,roots,angle,width)
 }
}

function plants(B,walk){
 const {plate,beam,rod,face}=B
 const soil=[.813,.785,.731],bark=[.464,.353,.274],bronze=[.178,.161,.141]
 const scale=(c,f)=>c.map(a=>a*f)
 const at=(p,a,r,b=0)=>[p[0]+r*Math.cos(a)-b*Math.sin(a),p[1]+r*Math.sin(a)+b*Math.cos(a)]
 function disc(p,y,r,col,f=6){
  face(Array.from({length:12},(_,k)=>xyz(at(p,k*Math.PI/6,r),y)),col,f)
 }
 // 各段に残る菱形の葉柄、曲率の異なる葉軸、左右で伏せ方の違う羽片。
 function palm(p,y0,lean,base,height,radius,spread,phase){
  const top=[p[0]+lean[0],p[1]+lean[1]]
  const n=Math.ceil((base-y0)/.137)
  for(let i=0;i<n;i++){
   const f=i/n,y=y0+(base-y0)*f,step=(base-y0)/n
   const o=mix(p,top,f),b=mix(p,top,f+1/n)
   const r=radius*(1+.12*Math.exp(-7*f)+.21*Math.max(0,5*f-4))
   rod(o,y,b,y+step+.008,r*.931,bark,6,8,r*.94)
   for(let k=0;k<8;k++){
    const a=(k+(i%2)*.5)*.7854+phase
    const q=(t,v,h)=>xyz(at(o,a+t,r*v),y+step*h)
    const m=q(.04,1.12+.18*f,.88)
    const poly=[q(0,1,0),q(.39,1,.57),q(0,1.04,1.36),q(-.39,1,.57)]
    const tint=.818+.18*Math.sin(7*i+k)+.062*Math.cos(i*.247)
    for(let j=0;j<4;j++)face([poly[j],poly[(j+1)%4],m],scale(bark,tint+.064*j),6)
   }
  }
  for(let j=0;j<30;j++){
   const a=phase+j*2.4,f=j/29,w=spread*(.185+.828*Math.pow(f,.56))*(.94+.104*Math.cos(a*4))
   const rise=(height-base)*(.995-1.27*f+.04*Math.sin(a*1.39))
   const q=(t,b=0)=>at(top,a,w*t,b+.17*Math.sin(a*3)*t*t)
   const h=t=>base+rise*t+(.33+1.12*f)*Math.sin(Math.PI*t)
   const green=[.338+.118*f,.418+.062*f,.187+.076*f]
   for(let i=0;i<12;i++){
    const t=i/12,d=(i+1)/12
    rod(q(t),h(t),q(d),h(d),.033-.024*t,scale(green,1.02),6,3,.033-.024*d)
    if(!i)continue
    for(const side of [-1,1])for(let k=0;k<3;k++){
     const u=t+(k+.23*side)/36
     const f1=.5+.5*Math.cos(71*u+j*3+side),r=Math.sin(Math.PI*u)
     const b=side*r*(.28+.204*f1)
     const down=r*(.178+.39*f+.073*f1)
     const color=scale(green,.84+.39*f1)
     face([xyz(q(u),h(u)),xyz(q(u+.025),h(u+.025)),xyz(q(u+.092,b),h(u)-down)],color,6)
    }
   }
  }
 }
 // 会期の手前7秒と前庭竣工写真。緑、灰青、黄縁の肉厚な葉を根元から折る。
 function rosette(o,y,h,w,style){
  const green=[[.25,.37,.154],[.361,.462,.402],[.5,.55,.27]][style]
  for(let i=0;i<24;i++){
   const a=2.4*i+o[0],f=i/24,d=w*(.23+.76*f),dy=h*(1-.84*f+.097*Math.sin(a*1.5))
   const tip=xyz(at(o,a,d),y+dy),root=xyz(o,y)
   const m=xyz(at(o,a,.49*d),y+dy*.63+h*.19)
   for(const side of [-1,1]){
    const e=xyz(at(o,a,.56*d,side*w*(style===0?.056:.147)),y+dy*.63+h*.146)
    const col=scale(green,.93+.139*Math.sin(a)+.065*side)
    face([root,e,m],col,6)
    face([m,e,tip],col,6)
    if(style===2)face([tip,e,xyz(at(o,a,.56*d,side*w*.115),e[1]+.018)],[.87,.809,.47],6)
   }
  }
 }
 function lamps(ps,y){
  for(const p of ps){
   rod(p,y,p,y+.373,.012,bronze,6,4)
   rod(p,y+.362,p,y+.399,.075,[.935,.899,.774],9,9,.093)
   rod(p,y+.399,p,y+.414,.109,bronze,6,10,.099)
   disc(p,y+.414,.099,bronze)
  }
 }
 // 砂利は天端から5〜8mm上げ、側面を既存の天端までつなぐ。
 function gravel(outline,y){
  plate(outline,y,soil,8)
  for(let i=0;i<outline.length;i++)B.wall(outline[i],outline[(i+1)%outline.length],y-.01,y,soil,8)
 }
 // timber.dat 天端 0.86。既存の低木2本は再配置しない。
 walk.solid(forecourt,.136)
 const middle=[[-42.56,-1.48],[-41.96,-3.45],[-41.24,-3.68],[-40.43,-3.32],[-40.02,-4.14],[-39.16,-3.98],[-38.86,-3.12],[-39.27,-2.47],[-39.79,-2.13],[-39.88,-1.42],[-40.22,-.73],[-40.25,.07],[-41.29,.38],[-42.04,-.35]]
 gravel(middle,.868)
 palm([-40.97,-1.11],.859,[-.172,.246],8.08,11.91,.219,3.86,2.15)
 for(const spec of [[-41.87,-1.98,.78,.53,1],[-41.6,-2.63,.58,.381,1],[-41.12,-2.92,.86,.52,2],[-40.73,-2.23,.53,.4,0],[-40.48,-1.7,.73,.52,0],[-40.64,-.52,.67,.393,0],[-41.68,-.77,.19,.155,0],[-41.94,-1.16,.22,.173,0],[-40.04,-2.96,.29,.227,0]]){
  const [u,v,h,w,k]=spec
  rosette([u,v],.866,h,w,k)
 }
 lamps([[-42.05,-1.38],[-41.09,.11],[-41.42,-3.52],[-39.12,-3.58],[-40.2,-2.48]],.86)
 // 31-5。既存三角形3699〜3717、多角形の白砂利とその間の板座。
 const bed=[[-34.8,-1.49],[-37.83,3.7],[-35.42,5.34],[-31.79,2.26]]
 walk.solid(bed)
 const {at:seat}=line(bed[0],bed[1])
 for(let i=0;i<7;i++)beam(seat(1.87,-.064-i*.076),seat(4.46,-.064-i*.076),.869,.023,.071,[.267,.179,.117],4)
 gravel([[-34.77,-1.01],[-35.13,-.41],[-35.11,.12],[-34.61,.53],[-34.08,.55],[-33.8,-.04],[-34.22,-.6]],.881)
 gravel([[-37.24,3.17],[-36.39,3.07],[-35.63,2.69],[-35.02,3.18],[-35.05,3.88],[-35.41,4.66],[-36.21,4.51],[-36.82,4.06]],.881)
 palm([-34.39,-.22],.867,[-.08,-.056],5.68,8.61,.186,2.94,.14)
 deciduous(B,[-35.72,3.8],.876,7.39,1,3.66,1.16)
 for(const [u,v,h,w,k] of [[-34.54,.29,.57,.37,0],[-34.04,-.04,.85,.44,2],[-35.87,3.28,.86,.49,0],[-36.68,3.68,.35,.328,1],[-35.36,3.83,.64,.36,0],[-36.89,3.47,.23,.226,0]])
  rosette([u,v],.875,h,w,k)
 lamps([[-34.95,-.45],[-34.18,.38],[-36.57,3.94],[-35.19,3.3]],.869)
 // 前庭左側と入館路。既存の天端は1.201m。写真11〜17秒の白い縁と粗い砂利。
 // 街路を向く辺から奥へ約45cmは白い天端を残す。
 const courtLeft=[[-37.1,-5.96],[-35.1,-7.73],[-33.08,-7.1],[-32.99,-2.87],[-35.48,-2.81]]
 const entryLeft=[[-28.83,-1.28],[-26.98,-3.09],[-21.02,-1.05],[-21.48,.11],[-28.23,.21]]
 walk.solid(courtLeft,.17);walk.solid(entryLeft,.17)
 const top=1.208
 gravel([[-36.51,-5.93],[-35.42,-6.48],[-34.27,-5.14],[-33.47,-5.01],[-33.38,-4.12],[-34.43,-3.74],[-35.77,-4.43]],top)
 gravel([[-28.26,-1.06],[-27.17,-2.07],[-25.33,-1.79],[-22.02,-.84],[-21.88,-.39],[-23.6,-.37],[-25.68,-.23],[-27.76,-.386]],top)
 for(const [u,v,h,w,k] of [[-35.6,-4.61,.65,.43,0],[-35.78,-5.61,.262,.208,1],[-34.6,-4.08,.26,.22,1],[-33.8,-4.74,.46,.354,0],[-27.51,-.85,.72,.54,1],[-26.03,-.73,.42,.351,1],[-25.21,-.54,.352,.27,0],[-24.63,-.54,.21,.16,0],[-23.91,-.66,.285,.211,0]]){
  rosette([u,v],top,h,w,k)
 }
 // 17秒。壁と反対側の白い砕石に覗く緑の筒形の器具。
 for(const p of [[-25.18,-1.14],[-24.58,-.85],[-23.71,-.46]]){
  const b=[p[0]-.034,p[1]-.024]
  rod(p,top-.003,b,top+.163,.052,[.13,.198,.16],6,8,.056)
  rod(b,top+.16,b,top+.164,.047,[.61,.53,.412],9,8,.001)
 }
 // 11、14、17秒。既存の幹の奥に小葉が茂る株とその奥の低木。
 for(const [x,z,h,r] of [[-25.71,-1.24,1.96,.618],[-24.26,-.49,.973,.424],[-23.42,-.71,.72,.38],[-35.21,-5.57,.72,.354]]){
  const p=[x,z]
  for(let j=0;j<5;j++){
   const d=j*2.4+x
   const a=at(p,d,r*.31)
   rod(p,top,a,top+h*.43,.023,bark,6,4,.014)
   for(let k=0;k<5;k++){
    const dir=d+1.84*k,l=h*(.41-.056*k)
    const b=at(a,dir,r*(.224+.13*k)),y=top+h*.43+l
    rod(a,top+h*.43,b,y,.013,bark,6,3,.005)
    rod(b,y,b,y+l*.45,.005,bark,6,3,.002)
    for(let i=0;i<14;i++){
     const t=i/14,az=d+2.4*i,v=.45-.78*t
     const q=v>=0?b:mix(b,a,-v)
     const height=y+l*v
     const D=.12+.09*r
     const col=scale([.226,.387,.131],.706+.322*Math.cos(i+dir))
     const m=xyz(at(q,az,D),height+.08),root=xyz(q,height),tip=xyz(at(q,az,D*1.31),height+.044)
     for(const side of [-1,1])face([root,xyz(at(q,az,.62*D,side*D*.23),height+.047),tip,m],col,6)
    }
   }
  }
 }
 // 路地の入口左側、軒先の幹。隣の既存樹の幹はそのまま残す。
 const left=[-30.48,-2.66]
 disc(left,.026,.423,soil,8)
 palm(left,.018,[.152,.138],7.32,10.92,.164,2.56,-1.1)
 walk.barrier(left,left,.495)
 for(const p of [[-26.53,-.86],[-41.17,4.82],[-36.06,-5.31],[-34.37,-4.42]])walk.barrier(p,p,1.23)
}

export function saudiVisit(meshes,light,renderer){
 const base=meshes.find(m=>m.userData.label==='3-31-0')
 if(!base||base.geometry.index.count!==9725*3||meshes.saudiVisit)return
 const parts=[],restore=[]
 let mat,walk
 function release(){
  if(!mat)return
  const index=base.geometry.index
  for(const [k,b,c] of restore){index.array[k+1]=b;index.array[k+2]=c}
  index.needsUpdate=true;restore.length=0
  renderer.releaseDetails?.(parts)
  for(const m of parts){m.removeFromParent();m.geometry.dispose()}
  parts.length=0
  const tex=mat.uniforms.art.value
  tex.dispose();tex.image.width=tex.image.height=1
  mat.dispose();mat=null;walk=null
 }
 base.material.addEventListener('dispose',release)
 function build(){
  walk=passage()
  mat=finish(light,media())
  const B=batch()
  shell(base,B,restore);court(B,walk);streetTrees(B,walk)
  parts.push(B.mesh('広場・庭と路地の開口',mat))
  const names=['視覚芸術','音楽','進化する都市','持続可能な海','スポーツ','イノベーション']
  for(const [j,create] of [studio,music,cities,sea,sports,innovation].entries()){
   const room=batch()
   create(room,walk)
   parts.push(room.mesh(names[j],mat))
  }
  const garden=batch()
  plants(garden,walk)
  parts.push(garden.mesh('前庭のヤシと植えます',mat))
  const index=base.geometry.index
  for(const [k] of restore)index.array[k+1]=index.array[k+2]=index.array[k]
  index.needsUpdate=true
  base.add(...parts)
 }
 // 区画31は他館と共有する。区画が残っても館を離れたら個別に解放する。
 meshes.saudiVisit=pos=>{
  const [u,v]=local(pos.x,pos.z)
  const d=Math.hypot(Math.max(0,Math.abs(u)-39),Math.max(0,Math.abs(v)-13),Math.max(0,pos.y-17))
  if(d>48){release();return}
  if(!mat&&d<35)build()
  for(let i=1;i<parts.length;i++){
   const m=parts[i],b=m.geometry.boundingSphere
   m.visible=pos.distanceTo(b.center)<b.radius+16
  }
 }
 meshes.saudiLevel=(x,z)=>walk?.level(x,z)
}
