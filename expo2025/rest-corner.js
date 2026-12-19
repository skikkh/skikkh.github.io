// 協会VR Chowa-07/08・06OC95991A。可動の椅子と傘はVR撮影時の並び。
// 角度は＋Xから＋Z、幅は長辺方向。西側の表示には読めない文字を足さない。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'

const rad=Math.PI/180
const seats=[
 [137.169,113.853,33.763,0x8090c0],
 [137.004,110.459,213.467,0x800e3c],
 [139.589,112.532,218.709,0x6a1037]
]
const foot=[134.74,112.25,37.5]
const fence=[[132.74,105.096],[141.93,112.147],[143.33,108.66]]
const west=[[132.74,105.096],[134.604,100.464]]
const shelter=[136.815,101.688,21.83,4.19,5.96]
const cabin=[140.953,106.15,37.5,5.89,2.37]
const cafeShade=[138.052,112.62,37.5]
const schoolShade=[124.005,101.045,21.87]
function frame(x,z,angle){
 const c=Math.cos(angle*rad),s=Math.sin(angle*rad)
 return (u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v]
}
function between([x,z],[u,v]){
 return [(x+u)*.5,(z+v)*.5,Math.atan2(v-z,u-x)/rad,Math.hypot(u-x,v-z)]
}
const runs=[between(...west),between(fence[0],fence[1]),between(fence[1],fence[2])]
const bars=[]
function outline([x,z,a,w,d],taper=false,radius=.177){
 const c=Math.cos(a*rad),s=Math.sin(a*rad)
 bars.push([x,z,c,s,w*.5,d*.5,taper,radius])
}
// 細かい断面の実体幅を維持し、歩行側の余裕は隣の鉢と同じ22cm。
outline([...foot,1.33,1.045],false,.22)
for(const [x,z,a] of seats)outline([x,z,a,2.95,1.167],true)
for(const [i,r]of runs.entries())outline([...r,i===0?.30:.107])
outline(shelter)
outline(cabin)
outline([133.61,104.10,0,.21,.21])
outline([...cafeShade,.754,.77])
outline([...schoolShade,.46,.49])
export function restCornerBlocked(x,z){
 if(x<121||x>155||z<95||z>136)return false
 for(const [u,v,c,s,w,d,taper,radius]of bars){
  const a=Math.abs((x-u)*c+(z-v)*s),b=(z-v)*c-(x-u)*s
  const excess=Math.abs(b)-d
  if(excess>radius)continue
  const side=a-w+(taper ? .31*Math.min(1,Math.max(0,.5+b/1.167)):0)
  if(side<=radius&&Math.max(0,side)**2+Math.max(0,excess)**2<radius*radius)return true
 }
 return false
}

// 同じ材質の立体をまとめる。影と面の色は実体の位置に追従。
function body(){
 const pos=[],rgb=[],idx=[]
 function poly(points,paint){
  const start=pos.length/3
  for(let i=0;i<points.length;i++){
   pos.push(...points[i]);rgb.push(paint>>16,paint>>8&255,paint&255)
   if(i>=2)idx.push(start,start+i-1,start+i)
  }
 }
 function cap(map,outline,holes,paint){
  const p=[outline,...holes].map(loop=>loop.map(([x,y])=>new T.Vector2(x,y)))
  const tris=T.ShapeUtils.triangulateShape(p[0],p.slice(1)),all=p.flat()
  const start=pos.length/3
  for(const {x,y} of all){
   pos.push(...map(x,y));rgb.push(paint>>16,paint>>8&255,paint&255)
  }
  for(const t of tris)idx.push(start+t[0],start+t[1],start+t[2])
 }
 function box(f,x,y,z,w,h,d,k){
  const pts=[]
  for(let i=0;i<8;i++)pts.push(f(x+((i&1)-.5)*w,y+(((i>>1)&1)-.5)*h,z+(((i>>2)&1)-.5)*d))
  for(const q of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])poly(q.map(i=>pts[i]),k)
 }
 function tube(a,b,r,k,end=r,n=10){
  const start=new T.Vector3(...a),finish=new T.Vector3(...b)
  const v=finish.clone().sub(start).normalize()
  const u=new T.Vector3(0,1,0)
  if(Math.abs(v.y)>.94)u.set(1,0,0)
  u.cross(v).normalize()
  const w=u.clone().cross(v)
  const low=[],high=[]
  for(let i=0;i<n;i++){
   const t=2*Math.PI*i/n,h=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t))
   low.push(start.clone().addScaledVector(h,r).toArray())
   high.push(finish.clone().addScaledVector(h,end).toArray())
  }
  poly(low,k);poly(high.slice().reverse(),k)
  for(let i=0;i<n;i++){const j=(i+1)%n;poly([low[i],high[i],high[j],low[j]],k)}
 }
 function mesh(mat,name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  const obj=new T.Mesh(g,mat)
  obj.name=name
  return obj
 }
 return {poly,cap,box,tube,mesh}
}
const darker=(v,t)=>(Math.round((v>>16)*t)<<16)|(Math.round((v>>8&255)*t)<<8)|Math.round((v&255)*t)
// 線分の端を落として厚い成形品の小さな丸みを出す。
function soften(loop,r){
 const out=[]
 for(let i=0;i<loop.length;i++){
  const [x,y]=loop[i]
  const toward=j=>{
   const [u,v]=loop[(i+j+loop.length)%loop.length]
   const w=Math.min(.36,r/Math.hypot(u-x,v-y))
   return [x+(u-x)*w,y+(v-y)*w]
  }
  const a=toward(-1),b=toward(1)
  out.push(a,[(a[0]+x*2+b[0])*.25,(a[1]+y*2+b[1])*.25],b)
 }
 return out
}
// MuseumsQuartier WienのEnzo側面図・平面図を基準に、空洞4区画と水抜きの長穴を貫通させる。
function enzo({poly,cap},row,shadow){
 const [x,z,angle,k]=row,f=frame(...row),depth=.5835
 // 白い成形品は側孔の内面にも散乱光が回る。穴を塞がず内壁と座縁で反射率を分ける。
 const pale=(k>>8&255)>80,inside=pale?0xe6eef6:darker(k,.83)
 const end=w=>{
  const outer=soften([[-w,.934],[-1.05,.934],[-.5835,.467],[.5835,.467],[1.05,.934],[w,.934],[w,w-.883],[.883,0],[-.883,0],[-w,w-.883]],.037)
  const arms=[[.661,.441],[1.08,.875],[w-.061,.875],[w-.061,w-.861],[.894,.091]]
  const inner=[[.033,.056],[.778,.056],[.55,.409],[.033,.409]]
  return [outer,...[1,-1].flatMap(s=>[arms,inner].map(loop=>soften(loop.map(([x,y])=>[x*s,y]),.022)))]
 }
 const back=end(1.475),front=end(1.165)
 for(const [rim,v]of [[back,-depth],[front,depth]])cap((u,y)=>f(u,y,v),rim[0],rim.slice(1),k)
 for(let j=0;j<back.length;j++){
  const a=back[j],b=front[j]
  for(let i=0;i<a.length;i++){
   const h=(i+1)%a.length
   // 中央の水平4面と下部の中空部は下で穴をあける。
   const y=a[i][1]
   const topOrBottom=j===0&&(y===.467||y===0)
   const hollow=(j===2||j===4)&&(y===.056||y===.409)
   if(a[h][1]===y&&(topOrBottom||hollow)&&Math.abs(a[i][0]-a[h][0])>.3)continue
   poly([f(...a[i],-depth),f(...a[h],-depth),f(...b[h],depth),f(...b[i],depth)],j?inside:k)
  }
 }
 for(const sign of [-1,1]){
  const holes=[[.371,-.322,.309],[.371,.322,.309],[.137,0,.456]].map(([u,v,l])=>
   soften([[u-.011,v-l/2],[u+.011,v-l/2],[u+.011,v+l/2],[u-.011,v+l/2]].map(([x,z])=>[x*sign,z]),.01))
  for(const [y,start,w,t] of [[.467,0,.5835-.037,1],[.409,.033+.022,.55-.022,.85],[.056,.033+.022,.778-.022,1.11],[0,0,.883-.037,.5]]){
   const rect=[[start,-depth],[w,-depth],[w,depth],[start,depth]].map(([x,z])=>[x*sign,z])
   cap((u,v)=>f(u,y,v),rect,holes,pale&&y===.056?0xfefefe:pale&&y===.409?inside:darker(k,t))
  }
  for(const h of holes)for(let i=0;i<h.length;i++){
   const [u,v]=h[i],[p,q]=h[(i+1)%h.length]
   for(const [bottom,top]of [[0,.056],[.409,.467]])poly([f(u,bottom,v),f(p,bottom,q),f(p,top,q),f(u,top,v)],pale?0xaab1be:darker(k,.38))
  }
 }
 shadow(x,z,1.65,1.13,.57,-angle*rad,.006,.36)
}

// 角の短い辺には幅のある下部と、その内側だけに立つ上段がある。
function boundary({box,poly,tube},shadow){
 for(const [i,row]of runs.entries()){
  const [x,z,a,l]=row,f=frame(...row),n=[5,11,4][i],b=l/n
  const face=i===0?.128:0
  if(i===0)box(f,0,.575,-.006,l,1.15,.292,0x212128)
  box(f,0,1,face,l,1.982,.052,0x131720)
  for(let j=0;j<n;j++){
   const start=-l/2+b*j
   const dark=i===0?0x10141b:0x13151f
   for(let k=0;k<9;k++){
    const u=start+(k+.5)*b/9,s=b/18-.002
    const path=[[u-s,face+.026],[u-.55*s,face+.049],[u+.55*s,face+.049],[u+s,face+.026]]
    for(let r=0;r<3;r++){
     const [a1,v]=path[r],[a2,w]=path[r+1]
     poly([f(a1,.028,v),f(a2,.028,w),f(a2,1.969,w),f(a1,1.969,v)],[0x30343d,dark,0x0d1119][r])
    }
   }
   if(i===0)box(f,start+b*.5,.55,-.156,b-.012,1.084,.03,0x1b1a21)
  }
  for(let j=0;j<=n;j++)box(f,-l/2+j*b,1,face,.052,2,.138,0x0e1016)
  for(const h of [.041,1.107,1.978])box(f,0,h,face,l,.045,.109,0x0b0e15)
  shadow(x,z,l,i===0?.42:.23,.49,-a*rad,.007,.24)
 }
 const f=frame(...foot)
 box(f,0,.108,0,1.33,.216,1.045,0x96a9c8)
 box(f,0,.642,0,1.294,.852,.316,0x65748d)
 box(f,0,1.077,0,1.273,.026,.295,0x18181b)
 box(f,0,2.316,0,1.22,2.452,.258,0x141620)
 for(const s of [-1,1]){
  box(f,0,2.323,s*.131,1.179,2.382,.006,0x11131e)
  for(const u of [-.582,.582])for(const y of [.312,.968])
   tube(f(u,y,s*.157),f(u,y,s*.165),.018,0x989997,.018,8)
 }
 shadow(foot[0],foot[1],1.35,1.08,.43,-foot[2]*rad,.006,.31)
 // 柵の内側の円盤灯。灯器下面は明るい反射材までとし、夜の光量は保留。
 const lamp=frame(133.61,104.10,21.83)
 const up=y=>lamp(0,y,0)
 tube(up(0),up(5.91),.104,0x5c5e60,.085,14)
 tube(up(5.89),up(6.006),.111,0x929397,.335,18)
 tube(up(6.006),up(6.043),.338,0x42474d,.34,20)
 tube(up(5.96),up(5.966),.265,0xbac2c8,.265,18)
 box(lamp,.028,4.73,-.104,.198,.286,.16,0x606165)
 for(const h of [4.621,4.846])tube(up(h),up(h+.024),.106,0x858789,.106,12)
}
function service({poly,box,tube},shadow){
 const ivory=0x667892,cloth=0x788aa6
 const [x,z,a,w,d]=shelter,f=frame(...shelter),h=2.66
 // 12-0/1 から見える覆い。幕の裾、開けた正面、半円の妻と縦の折れを分ける。
 const arch=(s,t)=>f(w*.5*s,h+.691*Math.sqrt(Math.max(0,1-s*s)),t)
 for(let j=0;j<24;j++){
  const u=(j-12)/12,v=(j-11)/12
  for(const s of [-1,1]){
   const t=d/2*s
   poly([f(u*w/2,h-.072,t),f(v*w/2,h-.072,t),arch(v,t),arch(u,t)],j%5?ivory:cloth)
   tube(arch(u,t),arch(v,t),.024,0xb8bcc5,.024,6)
  }
  poly([arch(u,-d/2),arch(v,-d/2),arch(v,d/2),arch(u,d/2)],ivory)
 }
 for(const s of [-1,1]){
  box(f,s*(w*.5-.094),h*.5,0,.042,h,d,0x757982)
  for(let i=0;i<=6;i++){
   const v=d*(i/6-.5)
   tube(f(s*(w*.5-.092),0,v),f(s*(w*.5-.092),h,v),.031,0x959aa1,.031,7)
  }
  let prev
  for(let j=0;j<=60;j++){
   const t=d*(j/60-.5),k=Math.sin(j*2.513)
   const a=Math.cos(j*2.513+.54)
   const cut=[f(s*(w/2+.027*k),.125+.023*a,t),f(s*(w/2+.036*k),1.46,t),f(s*(w/2+.049*a),2.38,t),f(s*w/2,h,t)]
   if(prev)for(let i=0;i<3;i++)poly([prev[i],cut[i],cut[i+1],prev[i+1]],i===2?0x7e8eab:0x8494b2)
   prev=cut
  }
 }
 box(f,0,h/2,-d*.5,w-.06,h,.032,0xaaaeb4)
 for(const s of [-1,1]){
  box(f,s*(w/2-.132),h*.47,d/2,.256,h*.94,.071,cloth)
  tube(f(s*(w/2-.072),0,d*.5+.035),f(s*(w/2-.072),h,d*.5+.035),.032,0xacaeb4,.032,8)
  box(f,s*(w/2-.17),h*.48,d/2-.15,.039,h*.96,.23,0xb9bcc3)
 }
 box(f,0,h-.084,d*.5,w,.057,.046,0x898c92)
 shadow(x,z,w,d,.62,-a*rad,.004,.37)
 // 柵越しの白い仮設棟。外形と見える開口の範囲だけを推定。
 const [cx,cz,ang,b,l]=cabin,m=frame(...cabin)
 box(m,0,1.466,0,b,2.932,l,0x707d97)
 box(m,0,2.988,0,b+.077,.117,l+.075,0x788ba2)
 for(let i=0;i<=14;i++)box(m,-b/2+i*b/14,1.488,l/2+.012,.021,2.897,.03,0x74849e)
 for(const side of [-1,1])box(m,side*(b/2-.036),1.5305,0,.092,3.061,l+.104,0x9a9ca0)
 box(m,.146,1.969,l/2+.036,1.664,1.212,.055,0x202127)
 box(m,.146,1.96,l/2+.065,1.59,1.139,.012,0x11141a)
 box(m,.155,1.96,l/2+.082,.021,1.18,.032,0x3c3e44)
 box(m,-b/2-.009,1.837,0,.027,1.16,1.08,0x191e26)
 shadow(cx,cz,b,l,.65,-ang*rad,.006,.31)
}

// 売店の前。13-2の列を14-1/2/3の反対側とつなぐ。開閉と並びはVR撮影時。
const covers=[
 [142.19,113.19,42,2.228],[141.386,115.948,112.04,2.594],
 [147.71,117.76,50.43,2.55],[147.14,121.16,50.43,2.55],[147.905,124.833,50.43,2.55]
]
const screen=[[141.817,112.093],[143.013,113.177],[143.455,112.083]]
const shortSides=[between(screen[0],screen[1]),between(screen[1],screen[2])]
const rail=[
 [142.21,116.798],[141.768,118.072],[142.603,119.371],
 [143.57,120.90],[144.648,122.021],[145.117,122.612],[145.939,123.535]
]
const entrance=[[142.854,113.467],[143.11,113.737],[142.952,114.948]]
const rear=[[147.59,121.86],[148.32,123.041],[148.488,124.221]]
const ropes=[[rail,0],[entrance,1],[rear,1]]
const tapes=[]
for(const [row,kind]of ropes){
 for(const [i,[x,z]]of row.entries()){
  outline([x,z,0,.288,.288])
  if(i===0)continue
  const r=between(row[i-1],row[i])
  tapes.push([r,kind&&(!(row===entrance&&i===1)),row===rail?i:0])
  outline([...r,.032])
 }
}
for(const [x,z,a]of covers)outline([x,z,a,.761,.708])
for(const [x,z,a,w]of shortSides)outline([x,z,a,w,.066])

// 表示原稿は読める見出しだけ。白い紙が傾いた一枚は二つの吊元の長さが異なる。
function notices(group,light,data){
 const canvas=document.createElement('canvas')
 canvas.width=384;canvas.height=272
 const c=canvas.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,384,272)
 c.textAlign='center';c.font='bold 34px sans-serif'
 c.fillStyle='#293248';c.fillText('テイクアウト',192,44)
 c.fillStyle='#ecc2c9'
 c.beginPath();c.moveTo(49,76);c.lineTo(333,72);c.lineTo(299,126);c.lineTo(92,148);c.fill()
 c.fillStyle='#d58896';c.fillRect(126,107,126,6)
 // 掲示写真の下段の赤・茶色の小図は形と配色だけを合わせる。
 for(const [i,x]of [51,121,195,265,332].entries()){
  c.fillStyle='#eadde0';c.beginPath();c.ellipse(x,225,29,9,0,0,Math.PI*2);c.fill()
  c.fillStyle=i===2?'#c4766e':'#936d5b';c.beginPath();c.ellipse(x,212-i*3,16,11,-.31,0,Math.PI*2);c.fill()
  c.fillStyle=i%2?'#c5927e':'#d2bab2';c.fillRect(x-17,173,29,19)
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4
 const g=new T.BufferGeometry()
 const positions=[],uv=[],indices=[]
 for(const points of data){
  const n=positions.length/3
  for(const p of points)positions.push(...p)
  uv.push(0,0,1,0,1,1,0,1)
  indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 // 掲示は吊った用紙。照明付きの表示面とは分け、周囲の明かりだけで読む。
 const m=new T.Mesh(g,light.material(10,map,[.965,.966,.996]))
 m.name='売店の列・案内の表'
 group.add(m)
}
function counterLine(b,shadow,group,light){
 const {box,tube,poly}=b,dark=0x16151c
 for(const [x,z,a,h]of covers)folded(b,shadow,[x,z,a],h)
 for(const row of shortSides){
  const [x,z,a,l]=row,f=frame(...row)
  box(f,0,.533,0,l,1.062,.056,dark)
  box(f,0,1.05,0,l,.056,.074,0x2c2d36)
  box(f,0,.06,0,l,.11,.094,0x111018)
  shadow(x,z,l,.122,.45,-a*rad,.006,.25)
 }
 for(const [row,kind] of ropes)for(const [i,[x,z]]of row.entries()){
  const black=kind||i===6,k=black?dark:0xa7acb6
  const up=h=>[x,h,z]
  tube(up(0),up(.026),.15,k,.149,14)
  tube(up(.026),up(.047),.149,k,.034,14)
  tube(up(.047),up(.944),.024,k,.024,9)
  tube(up(.888),up(.978),.035,black?0x21232b:0x707783,.034,9)
  tube(up(.978),up(.984),.035,i===3&&!kind?0xb9222f:k,.035,9)
  shadow(x,z,.295,.295,.49,0,.005,.125)
 }
 const labels=[]
 for(const [r,red,idx]of tapes){
  const [x,z,a,w]=r,f=frame(...r)
  const high=u=>.939-(.009+.008*w)*(1-(u*2/w)**2)
  const c=red?0xb61535:0x1b1a24
  for(let j=0;j<6;j++){
   const u=j/6*w-w/2,v=u+w/6
   for(const s of [-.004,.004])
    poly([f(u,high(u),s),f(v,high(v),s),f(v,high(v)+.044,s),f(u,high(u)+.044,s)],c)
   poly([f(u,high(u)+.044,-.004),f(v,high(v)+.044,-.004),f(v,high(v)+.044,.004),f(u,high(u)+.044,.004)],c)
  }
  if(![1,2,4,6].includes(idx))continue
  const h=idx===6?.493:.803,angle=idx===6?-.297:0
  const off=idx===6?-.033:0
  const pt=(u,y,v)=>f(off+u*Math.cos(angle)-y*Math.sin(angle),h+u*Math.sin(angle)+y*Math.cos(angle),v)
  for(const s of [-.149,.149])tube(f(off+s*Math.cos(angle)-.146*Math.sin(angle),.957,.008),pt(s,.115,.026),.005,0xc3c1b9,.005,6)
  box(pt,0,0,.023,.42,.294,.006,0xabb0be)
  labels.push([pt(-.208,-.145,.0275),pt(.208,-.145,.0275),pt(.208,.145,.0275),pt(-.208,.145,.0275)])
 }
 notices(group,light,labels)
}
// 正面・側面の両方から見える小型のコーンと列の折返し。
const counterPosts=[[149.502,127.404],[149.646,127.58]]
const conePos=[151.184,128.958]
for(const p of counterPosts)outline([...p,50.43,.254,.254])
outline([...conePos,50.43,.366,.366])

// 14-3、15-2と会期の歩行映像。欧州旗と国旗は屋上の文字の左右。
function counterRoof(buf,group,light){
 const f=frame(151.30,126.904,50.43),{tube,box,poly}=buf
 const z=1.873,y=2.625
 for(const s of [-1,1]){
  const u=s*.838
  tube(f(u,2.375,z),f(u,2.872,z),.009,0x363748,.009,7)
  box(f,u,2.393,z,.053,.026,.052,0x37374a)
  if(s===1){
   for(const j of [-1,0,1])box(f,u+.21,y+j*.088,z,.421,.088,.008,j===0?0xc1c6d7:0xaa1122)
  }else{
   box(f,u-.21,y,z,.42,.273,.008,0x112c79)
   for(let j=0;j<12;j++){
    const angle=j*Math.PI/6
    const a=u-.21+.091*Math.cos(angle),h=y+.091*Math.sin(angle)
    const point=(k,v)=>f(a+Math.sin(k*Math.PI/5)*(k%2?.006:.014),h+Math.cos(k*Math.PI/5)*(k%2?.006:.014),z+v)
    for(const v of [-.0047,.0047])for(let k=0;k<10;k++)
     poly([f(a,h,z+v),point(k,v),point(k+1,v)],0xe6bc2c)
   }
  }
 }
 for(const [x,z]of counterPosts){
  tube([x,0,z],[x,.028,z],.127,0x1a1a1f,.124,12)
  tube([x,.028,z],[x,.917,z],.022,0x15151a,.022,9)
  tube([x,.864,z],[x,.944,z],.035,0x1b1a21,.035,9)
 }
 const [ax,az]=counterPosts[0],[bx,bz]=counterPosts[1]
 box(frame((ax+bx)/2,(az+bz)/2,50.43),0,.9,0,.222,.047,.017,0xae1029)
 const [cx,cz]=conePos
 box(frame(cx,cz,50.43),0,.017,0,.365,.034,.365,0x202127)
 tube([cx,.034,cz],[cx,.682,cz],.143,0xd32927,.026,12)
 tube([cx,.646,cz],[cx,.699,cz],.033,0xad101a,.028,10)
 // 窓口のビニールの縦のひだ。頂点で裾位置と透明度を変え、両面を一度に描画。
 const pos=[],colors=[],idx=[]
 const strips=(fn,n)=>{
  for(let i=0;i<n;i++){
   const q=pos.length/3
   for(let j=0;j<5;j++){
    const t=(i+j/4)/n
    const [x,z,dx,dz]=fn(t)
    const w=[.35,.11,.19,.22,.36][j],v=[-.009,.009,.014,.007,-.009][j]
    const floor=1.049+.009*Math.sin(i*3.21+.7*j)
    pos.push(...f(x+v*dx,floor,z+v*dz),...f(x,2.188,z))
    colors.push(.47,.56,.74,w+.08,.63,.705,.78,w+.12)
    if(j){const a=q+2*j;idx.push(a-2,a,a+1,a-2,a+1,a-1)}
   }
  }
 }
 for(const s of [-1,1]){
  strips(t=>[2.272*(t-.5),s*1.19,0,s],15)
  strips(t=>[s*1.678,1.296*(t-.5),s,0],9)
  for(const r of [-1,1])strips(t=>{
   const a=t*Math.PI*.5
   return [s*(1.136+.542*Math.sin(a)),r*(.648+.542*Math.cos(a)),s*Math.sin(a),r*Math.cos(a)]
  },6)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4));g.setIndex(idx)
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false})
 mat.forceSinglePass=true
 const m=new T.Mesh(g,mat);m.name='案内カウンターの透明な幕';group.add(m)
 return p=>{
  m.visible=(p.x-151.3)**2+(p.z-126.904)**2+(p.y-1.6)**2<55**2
  if(m.visible)mat.color.setScalar(.69-.654*Math.max(light.uniforms.night.value,light.uniforms.after.value))
 }
}

// 売店とスイス館の間。Chowa-09 / 10 の反対からの見えを優先し、
// 幅の狭い横材は座面・列の仕切りのどちらかまでは特定しない。
const queueFront=[[151.514,129.017],[152.389,130.206],[152.177,131.144],[153.283,132.211]]
const queueTurn=[[153.855,131.916,.016],[153.567,133.314],[153.015,134.392],[153.366,134.942],[153.721,134.936],[154.268,134.533]]
const queueSegments=[[0,1],[2,3],[3,4],[3,5],[5,6],[6,7],[7,9]]
const darkShade=[153.72,134.155,44.28]
const crossbar=between([152.38,131.43],[153.675,130.212])
const turns=[...queueFront,...queueTurn]
outline([...darkShade,.823,.811])
outline([...crossbar,.235])
for(const [x,z]of turns)outline([x,z,0,.268,.268])
for(const [a,b]of queueSegments)outline([...between(turns[a],turns[b]),.017])

function crowdLine(buf,shadow,group,material){
 const {tube,box,poly}=buf
 const black=0x15151b,band=0x9c142d
 const f=frame(...darkShade)
 box(f,0,.077,0,.818,.154,.802,black)
 tube(f(0,.15,0),f(0,2.45,0),.052,0x0f1118,.041,10)
 // 閉じた黒い布。下端の束ね、上の折り返しと不揃いの脇を独立した断面で作る。
 const rings=[[.272,.11],[.425,.219],[.82,.167],[1.28,.273],[1.48,.214],[2.052,.155],[2.362,.112],[2.443,.055]]
 const edge=(i,j)=>{
  const [y,r]=rings[i],t=j*Math.PI/12+i*.118
  const w=r*(j%2?.769:1)*(.988+.102*Math.sin(t*3-i*.57))
  return f(w*Math.cos(t),y+.024*Math.sin(t*2),w*Math.sin(t))
 }
 for(let i=1;i<rings.length;i++)for(let j=0;j<24;j++)
  poly([edge(i-1,j),edge(i-1,j+1),edge(i,j+1),edge(i,j)],j%2?0x191b25:0x23232b)
 tube(f(0,2.421,0),f(0,2.467,0),.056,0x16141b,.034,9)
 shadow(darkShade[0],darkShade[1],.816,.81,.49,-darkShade[2]*rad,.005,.203)
 // Chowa-10 15-4。入口側の列は仮設。通行判定に加えない。
 function belts(rows,spans,short,parts,contact){
 const {tube,box,poly}=parts
 for(const [i,[x,z,base=0]]of rows.entries()){
  const up=h=>[x,(short?.964:1)*h+base,z]
  tube(up(0),up(.022),.134,black,.133,12)
  tube(up(.022),up(.046),.133,black,.029,12)
  tube(up(.045),up(.889),.022,0x15151c,.024,9)
  tube(up(.809),up(.918),.036,black,.036,10)
  tube(up(.918),up(.925),.032,0x797985,.033,9)
  contact(x,z,.263,.263,.42,0,base+.005,.093)
  if(!short&&i<2){
   const m=frame(x,z,50.43)
   box(m,0,.973,0,.014,.117,.026,black)
   box(m,0,1.101,0,.197,.213,.022,0xb8c1d2)
   for(const s of [-1,1]){
    box(m,0,1.161,s*.012,.16,.011,.003,0xb73345)
    box(m,0,1.048,s*.012,.094,.04,.003,0x6f7891)
   }
  }
 }
 for(const [a,b]of spans){
  const u=rows[a],v=rows[b]
  const r=between(u,v),m=frame(...r),l=r[3]
  const line=(t,d,h)=>m((t-.5)*l,(short?.798:.829)+h-.012*4*t*(1-t)+(u[2]||0)*(1-t)+(v[2]||0)*t,d)
  for(let i=0;i<7;i++){
   const j=i/7,k=(i+1)/7
   for(const s of [-.004,.004])poly([line(j,s,0),line(k,s,0),line(k,s,.049),line(j,s,.049)],band)
   poly([line(j,-.004,.049),line(k,-.004,.049),line(k,.004,.049),line(j,.004,.049)],0xbc243d)
  }
 }
 }
 belts(turns,queueSegments,false,buf,shadow)
 function nearLine(){
 const local=new T.Group(),parts=body(),contact=contacts(local)
 belts([[157.547,138.26],[157.262,138.472],[156.707,138.181],[156.378,138.341],[156.549,138.611],[156.931,138.523],[157.298,139.272],[157.584,139.955]],[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7]],true,parts,contact)
 local.add(parts.mesh(material,'スイス館入口の列'))
 contact.add()
 group.add(local)
 return local
 }
 const [x,z,a,l]=crossbar,m=frame(...crossbar)
 box(m,0,.446,0,l,.073,.215,0x463e3d)
 box(m,0,.393,0,l-.073,.043,.142,0x201e24)
 for(const s of [-1,1]){
  box(m,s*(l/2-.228),.191,0,.115,.382,.168,0x231f24)
  box(m,s*(l/2-.228),.014,0,.15,.028,.196,0x171519)
 }
 shadow(x,z,l,.238,.48,-a*rad,.006,.21)
 return nearLine
}

function folded({poly,tube,box},shadow,[x,z,a],height=2.54){
 const f=frame(x,z,a),k=0x1a1b20
 box(f,0,.071,0,.761,.142,.708,k)
 tube(f(0,.12,0),f(0,height-.1,0),.035,k,.026,10)
 const border=[[-1.353,.065],[-1.288,.286],[-1.087,.225],[-.828,.166],[-.245,.21],[-.093,.145],[-.046,.052]]
 const ring=(j,r)=>{
  const [y,w]=border[r], t=j*Math.PI/12+r*.042
  const s=w*(j%2?.79:1)
  return f(Math.cos(t)*s,height+y+(r<2?.033*Math.sin(t*4):0),Math.sin(t)*s)
 }
 for(let j=0;j<24;j++)for(let i=0;i+1<border.length;i++)
  poly([ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1)],j%2?0x879cc0:0x91a4c0)
 tube(f(0,height-.845,0),f(0,height-.807,0),.176,0xb1b4bf,.175,12)
 tube(f(0,height-.055,0),f(0,height,0),.058,0xc8c9cf,.042,9)
 shadow(x,z,.75,.71,.43,-a*rad,.004,.22)
}
function umbrella({poly,tube,box},shadow){
 const [x,z,a]=schoolShade,f=frame(x,z,a),dark=0x242629
 // 既存のベンチの二列の間。基礎を低く納める。
 box(f,0,.06,0,.456,.12,.483,dark)
 tube(f(0,.12,0),f(0,2.999,0),.064,dark,.047,12)
 tube(f(0,2.276,0),f(0,2.412,0),.117,0x33353b,.097,12)
 const corners=[[-2.51,-2.51],[0,-2.51],[2.51,-2.51],[2.51,0],[2.51,2.51],[0,2.51],[-2.51,2.51],[-2.51,0]]
 for(let i=0;i<8;i++){
  const [u,v]=corners[i],[s,t]=corners[(i+1)%8]
  poly([f(0,3.047,0),f(u,2.743,v),f(s,2.743,t)],i%2?0xd0d1d9:0xc7c9d2)
  tube(f(0,2.984,0),f(u,2.72,v),.022,dark,.018,6)
  tube(f(0,2.336,0),f(u*.56,2.834,v*.56),.017,dark,.017,6)
 }
 shadow(x,z,.495,.492,.58,-a*rad,.005,.2)
}
export function restCorner(parent,light){
 const group=new T.Group(),shadow=contacts(group),buf=body()
 for(const row of seats)enzo(buf,row,shadow)
 boundary(buf,shadow)
 service(buf,shadow)
 folded(buf,shadow,cafeShade)
 umbrella(buf,shadow)
 counterLine(buf,shadow,group,light)
 const material=light.material(10,null,[1,1,1],true)
 const makeLine=crowdLine(buf,shadow,group,material)
 let line
 const curtain=counterRoof(buf,group,light)
 group.add(buf.mesh(material,'休憩所の東・中空の椅子と表示柱、囲い、傘'))
 shadow.add()
 parent.add(group)
 return p=>{
  const close=(p.x-157)**2+(p.z-139)**2+p.y*p.y<(line?.visible?47:43)**2
  if(close&&!line)line=makeLine()
  if(line)line.visible=close
  curtain(p);group.visible=(p.x-137)**2+(p.z-109)**2<142**2&&p.y<92}
}
