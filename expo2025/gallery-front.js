// 検品028。風の広場の杉板、中央の半屋外、二方向に垂れる鋼材。
// 方向は wind-forms と同じ。gallery-grade だけは奥行き u = -a を正とする。
import {along,site,side,inside,within,mix,length,buildPart} from './wind-forms.js'
import {inscription} from './front-letters.js'
import {galleryHeads} from './gallery-heads.js'
import {galleryHeight} from './gallery-grade.js'
import {faceBoards,endBoards,southBoards} from './gallery-boards.js'

const iron=0xb4aeb0,shade=0x9e9693,sole=0x504846,dark=0x36343b
const boards=[0x592823,0x682c25,0x78352c,0x8d3b2c,0xa45137,0xb76d4a,0xc58659]
const clamp=v=>Math.min(1,Math.max(0,v))
function ground([a,b]){
 const [x,,z]=site(a,b,0)
 return galleryHeight(x,z)??0
}
const box=[[-1.4,94.048],[-1.4,101.54],[3.62,101.54],[3.62,101.405],[13.092,101.429],[13.092,94.048]]
const pillars=[[-1.24,105.003],[13.159,105]]
// 柵は公式262-1の列。北棟の壁際から白い柱と奥側まで。撮影日による配置差がある。
const rope=[[-1.053,101.961],[-1.06,103.51],[-1.06,105.35],[-1.055,106.828],[-1.05,108.323],
 [-1.048,109.83],[-1.052,111.308],[-1.061,112.828],[-1.054,114.332],[-1.043,115.65]]
const cones=[[-1.619,89.52],[-1.631,91.811],[-1.507,93.725]]
export function galleryPassage(x,z){
 if(x< -661||x> -615||z< -611||z> -554)return
 const [a,b]=along(x,z)
 if(a< -4.7||a>21.17||b<88.33||b>136.62)return
 if(a< -3.385&&b>125.33&&b<126.18&&within(a,b,[-4.284,125.752],[-3.818,125.752],.211))return false
 if(a>12.25&&a<13.57&&b>90.30&&b<91.52&&within(a,b,stakes[13],[13.291,91.31],.203))return false
 if(b>=115.445&&b<=133.55&&a>5.585&&a<20.728)return false
 if(b>115.5&&b<124.26&&a> -1.64&&a<3.69)return false
 if(b>130.28&&b<135.82&&a>3.28&&a<6.35)return false
 if(b>90.22&&b<93.1&&a> -1.29&&a<12.31)return false
 if(b>=90.16&&b<=90.98&&within(a,b,stakes[0],stakes[13],.226))return false
 if(a> -1.26&&a<6.19&&(Math.abs(b-105.35)<.226||Math.abs(b-115.65)<.226))return false
 if(b>115.68&&b<134.53&&a>4.97&&a<20.75)return true
 if(b>93.79&&b<101.795&&inside(a,b,box,.168))return false
 if(b>104.49&&b<105.51)for(const p of pillars)if((p[0]-a)**2+(p[1]-b)**2<.394**2)return false
 if(a< -.68&&b>101.61&&within(a,b,rope[0],rope[rope.length-1],.313))return false
 if(a< -.83&&b<94.1&&within(a,b,cones[0],cones[2],.372))return false
 // 旧棟が手前にはみ出していた場所と両柱の旧位置だけを戻す。
 if(b>=94.38&&b<103.14&&a> -2.686&&a<13.33)return true
 if(b>104.41&&b<106.631&&(a> -2.58&&a< -.558||a>11.951&&a<13.71))return true
}
function cedar(part){
 const {wall,lid,polygon,bar}=part
 function face(p,q,data,bottom,top,code=30){
  const list=data.split('.'),l=length(p,q),u=l/list.length
  const pos=side(p,q)
  for(let i=0;i<list.length;i++){
   const z=list[i]
   let y=bottom
   for(let j=0;j<z.length;j+=2){
    const v=bottom+(top-bottom)*(1+parseInt(z[j],16))/16
    wall(pos(i*u),pos((i+1)*u),y,v,boards[Number(z[j+1])],code)
    y=v
   }
  }
  bar(pos(0,-.024),pos(l,-.024),-.021,bottom,.046,sole)
 }
 // 266-3。南棟の街路側は109列の先で約1.36m低くなる。
 const o=[5.783,115.667],a=[5.783,130.484],b=[5.783,133.346]
 const c=[20.534,133.346],d=[20.534,115.667]
 face(o,a,southBoards[0],.254,5.078)
 face(a,b,southBoards[1],.254,3.702)
 face(o,d,southBoards[2],.254,4.524,31)
 face(b,c,southBoards[3],.254,3.702,31)
 face(d,c,southBoards[4],.254,3.736)
 bar(o,d,4.51,4.66,.106,iron)
 bar(b,c,3.683,3.81,.093,iron)
 bar([5.811,115.7],[5.811,130.46],5.056,5.116,.083,shade)
 bar([5.811,130.46],[5.811,133.32],3.687,3.736,.072,shade)
 // 両端の上にある低い屋根を木壁の内側でつなぐ。
 polygon([[...o,5.072],[...a,5.072],[20.516,130.484,3.73],[...d,3.73]],shade)
 polygon([[...a,3.696],[...b,3.696],[...c,3.696],[20.516,130.484,3.696]],shade)
 polygon([[...a,3.697],[...a,5.073],[20.515,130.484,3.733]],dark)
 polygon([[...o,4.523],[...o,5.073],[11.87,115.667,4.523]],boards[3])
 polygon([[11.87,115.667,4.523],[...d,4.523],[...d,3.73]],shade)
 // 奥の大開口は開閉のある面。点群では外壁より約12cm引っ込んだ木の面で閉じている。
 function alternate(start,end,count,btm,top){
  const run=endBoards.split('.').slice(0,count).reverse().join('.')
  face(start,end,run,btm,top,31)
 }
 const [p,q,r,s,t,v]=box
 face(p,q,faceBoards,.377,4.57)
 face(p,v,endBoards,.377,4.57,31)
 alternate(q,r,37,.377,4.57)
 wall(r,s,.363,3.725,shade)
 alternate(s,t,70,.373,3.725)
 wall(r,[t[0],r[1]],3.725,4.57,boards[1],31)
 lid([r[0],101.46],[t[0],101.46],.154,3.725,shade)
 alternate(t,v,54,.371,4.57)
 polygon([p,q,r,[t[0],r[1]],v].map(a=>[...a,4.57]),shade)
 // 上端は南側の高い部分に向けて鋼材が離れていく。
 for(const d of [94.05,101.54]){
  bar([-1.42,d],[13.104,d],4.556,4.617,.089,iron)
 }
 for(const a of [-1.39,13.084])bar([a,94.035],[a,101.57],4.556,4.614,.075,iron)
 // 公式259-0・262-0及び板の接写。文字の補間を避け、右側の赤い図、左の凡例と下辺のみ。
 const rect=(b,y,w,h,c,o=0)=>wall([-1.443-o,b],[-1.443-o,b+w],y,y+h,c,32)
 bar([-1.422,99.892],[-1.422,100.461],1.484,1.858,.038,iron)
 rect(99.892,1.484,.569,.373,0xeee8dd)
 rect(100.222,1.609,.178,.21,0xc77674,.004)
 rect(99.957,1.608,.245,.123,0xb8ab9d,.004)
 rect(100.059,1.547,.221,.059,0xb2a090,.004)
 rect(99.93,1.793,.182,.015,0x736966,.004)
 rect(99.972,1.511,.387,.009,0x807777,.004)
 for(let j=0;j<5;j++)rect(99.94,1.721+j*.014,.113-.013*(j%2),.005,0x998d80,.006)
 // Kaze-14。北壁の4か所。点群の上下はこの壁の上端を基準にした。
 for(const a of [1.006,4.621,8.956,11.992]){
  const at=(i,d,r)=>[a+r*Math.cos(i*Math.PI/8),d,4.037+r*Math.sin(i*Math.PI/8)]
  for(let j=0;j<16;j++){
   const ring=(d,r,e,t,color)=>polygon([at(j,d,r),at(j+1,d,r),at(j+1,e,t),at(j,e,t)],color)
   ring(94.051,.102,93.949,.102,0x635758)
   ring(93.949,.102,93.94,.113,0x847c7a)
   ring(93.94,.113,93.922,.113,0x9c9a9b)
   ring(93.922,.113,93.918,.098,0xbcb9bb)
  }
  // 遠景でも一本ずつの細線が立たないように、判別できる淡灰の面までを作る。
  polygon(Array.from({length:16},(_,i)=>at(i,93.918,.098)),0xada9af)
 }
}

// 点群で柱を通る断面を取得。d=105 の棟木から両側へ垂れ、外端の高さは同じではない。
const slope=[[94.17,5.42],[95.63,5.61],[97.17,5.86],[98.49,6.23],[99.84,6.62],[101.13,7.03],[102.49,7.57],[103.78,8.22],[105.005,8.874],[106.24,8.37],[107.61,7.99],[109.03,7.63],[110.34,7.34],[111.62,7.14],[113.06,7.0],[114.44,7.0],[115.7,6.97]]
function roof(part){
 const {bar,round,lid,wall,polygon}=part
 const hi=(a,y)=>y-.039*(a-3)
 for(const [a,d] of pillars){
  const y=ground([a,d]),h=hi(a,8.87)
  const p=[a,d],q=[a+.006*(h-y),d]
  round(p,y-.064,y+.124,.211,.211,0x928a83,16)
  for(let i=0;i<18;i++){
   const x=i*Math.PI/9,b=x+Math.PI/9
   const pt=(c,r,t)=>[c[0]+.18*Math.cos(r),c[1]+.18*Math.sin(r),t]
   polygon([pt(q,x,h),pt(q,b,h),pt(p,b,y+.075),pt(p,x,y+.075)],iron)
  }
 }
 const shaft=(a,b,y,t,w,c)=>bar(a,b,y,t,w,c,0,-.039*(b[0]-a[0]))
 shaft([-3.6,105],[15.6,105],hi(-3.6,8.387),hi(-3.6,8.865),.184,iron)

 // 100×50 mmの溝形鋼は屋根の両側で始点が異なる。曲率に沿う白い小梁の間を残す。
 for(let wing=0;wing<2;wing++){
  const left=wing?-1.20:-3.60,right=left+16.8
  const list=slope.slice(8*wing,8*wing+9)
  for(let j=0;j<8;j++){
   const [d,y]=list[j],[b,h]=list[j+1]
   for(let n=0;n<=42;n++){
    const a=left+n*.40
    const u=hi(a,y),v=hi(a,h)
    wall([a-.025,d],[a-.025,b],u-.1,u,iron,0,v,v-.1)
    wall([a+.025,b],[a+.025,d],v-.1,v,iron,0,u,u-.1)
    lid([a,d],[a,b],.05,u-.1,0xbdb7af,0,v-.1,true)
    lid([a,d],[a,b],.05,u,iron,0,v)
   }
   // 協会写真では小梁の間の褐色の横桟の向こうに空が見える。
   for(let i=0;i<6;i++){
    const t=(i+.5)/6,f=d+(b-d)*t,m=hi(left,y+(h-y)*t)+.004
    shaft([left,f],[right,f],m,m+.047,.099,i%3===2?0x8a6546:0xa37f5d)
   }
   if(j===0||j===4||!wing&&j===7){
    const m=hi(left,y)
    if(d!==105.005)shaft([left,d],[right,d],m-.358,m-.098,.116,iron)
   }
  }
 }
}
// 南棟の天井上。点群の南北断面を、棟ごとに異なる幅と横断勾配でつなぐ。
function southEaves(part){
 const {bar,lid,wall}=part
 const levels=[[115.72,6.775],[117.5,6.67],[119,6.63],[120.5,6.566],[122,6.515],[123.5,6.523],[125,6.566],[126.5,6.633],[128,6.725],[129.5,6.765],[130.44,6.79],[131.34,6.197],[132.29,5.51],[133.37,4.79]]
 for(let j=1;j<levels.length;j++){
  const [d,y]=levels[j-1],[e,h]=levels[j],start=j<4?-1.19:3.55
  const left=j<4&&d>115.8?3.55:start,right=20.36
  const m=(x,a)=>a-.044*(x-8.0)
  for(let i=0;i<=42;i++){
   const a=3.55+i*.40,u=m(a,y),v=m(a,h)
   wall([a-.025,d],[a-.025,e],u-.095,u,iron,0,v,v-.095)
   wall([a+.025,e],[a+.025,d],v-.095,v,iron,0,u,u-.095)
   lid([a,d],[a,e],.05,u-.1,0x9a8f88,0,v-.1,true)
   lid([a,d],[a,e],.05,u,iron,0,v)
  }
  if(j===6||j===13){
   bar([left,d],[right,d],m(left,y)-.386,m(left,y)-.106,.13,iron,0,-.044*(right-left))
  }
  const count=Math.round((e-d)/.23)
  for(let i=0;i<count;i++){
   const t=(i+.55)/count,f=d+(e-d)*t,k=m(3.55,y+(h-y)*t)+.01
   bar([3.55,f],[20.36,f],k,k+.047,.089,i%3===0?0x77533b:0x936c4e,0,-.044*16.81)
  }
 }
}
// 網の上端と下辺は撮影時期で異なる。低い覆いが写る公式259-0を基準とし、
// 直線の支柱位置と、光を通す細い網のたわみを別々に扱う。
const stakes=[[-2.264,90.567],[-1.052,90.629],[.13,90.636],[1.291,90.642],[2.547,90.679],[3.758,90.69],[4.927,90.696],[6.131,90.666],[7.364,90.667],[8.575,90.647],[9.768,90.645],[10.941,90.604],[12.043,90.602],[13.291,90.512]]
function shades(part){
 const {bar,round,polygon}=part
 const Y=[[1.115,1.192,1.326,1.757,2.25,2.855],[1.09,1.175,1.283,1.622,2.098,2.702],[1.04,1.109,1.205,1.502,1.91,2.445],[1.049,1.113,1.229,1.485,1.895,2.43],[1.055,1.128,1.188,1.423,1.971,2.607],[1.072,1.101,1.183,1.382,1.779,2.378],[1.028,1.083,1.117,1.281,1.645,2.207],[1.036,1.108,1.116,1.343,1.724,2.251],[1.063,1.106,1.174,1.404,1.811,2.356],[1.067,1.126,1.219,1.469,1.907,2.448],[1.044,1.078,1.213,1.548,1.976,2.49],[1.097,1.163,1.347,1.687,2.151,2.673]]
 const steps=[0,.20,.5,1,1.5,2]
 for(let i=0;i<stakes.length;i++){
  const p=stakes[i],y=Y[Math.min(11,Math.max(0,i-1))][0]
  round(p,ground(p)-.028,y,.018,.015,0x8f8372,6)
  if(!i)continue
  const q=stakes[i-1],z=Y[Math.max(0,i-2)][0]
  bar(q,p,z-.012,z+.013,.029,shade,0,y-z)
  const hang=i===1||i===13||i===7
  if(hang)bar(p,[p[0],94.062],y-.012,y+.009,.017,dark,0,5.38-.032*p[0]-y)
  if(i===1||i>12)continue
  function node(t,j){
   const a=mix(q,p,t),b=a[1]+steps[j]
   return [a[0],b,Y[i-2][j]*(1-t)+Y[i-1][j]*t-.29*t*(1.-t)*(j*.21+.33)]
  }
  for(let j=0;j<5;j++){
   for(let x=0;x<2;x++){
    const u=x*.5,v=u+.5
    polygon([node(u,j),node(u,j+1),node(v,j+1),node(v,j)],(i+j)%3===0?0x372f33:0x29272e,33)
   }
   const a=node(1,j),b=node(1,j+1)
   bar(a,b,a[2]-.013,a[2]+.008,.016,0x413b36,0,b[2]-a[2])
  }
 }
 // 263-1、266-3では南の網には緑が絡む。厚みと被覆は近似。
 function vine(a,b,lo,hi,curve,hue){
  let n=0
  const pt=t=>[a+(b-a)*t,lo+(hi-lo)*t,curve(t)]
  for(let i=0;i<12;i++){
   const p=pt(i/12),q=pt((i+1)/12)
   bar(p,q,p[2]-.014,p[2]+.013,.023,0x363630,0,q[2]-p[2])
   for(let j=0;j<18;j++){
    const t=(i+j/18)/12,[x,z,y]=pt(t),s=2.40*(++n),r=(.154+.057*Math.cos(n))*(.21+1.4*t)
    const u=x+Math.cos(s)*r,v=z+Math.sin(s)*r,w=y+Math.cos(n*2.19)*r
    polygon([[u-.038,v,w],[u,v+.062,w+.108],[u+.099,v+.057,w+.054],[u+.067,v,w-.07]],hue[n%hue.length])
   }
  }
 }
 for(const a of [-.897,.15,1.21,2.32,3.47]){
  const k=(a+.9)/4.37
  vine(a,a-.24,115.69,122.85+1.19*k,t=>.09+(6.95-.19*k)*Math.pow(1.-t,1.67-.17*k),[0x48582c,0x35532a,0x516526,0x596334])
 }
 for(const a of [3.73,4.92,6.14])vine(a,a-.2,130.3,135.46,t=>.098+6.96*Math.pow(1.-t,1.36),[0x394722,0x453f21,0x5c653f])
}
// 柱は 06OC95674A と 06OC95770A の黒い縦板。263-2 と266-3 で両面を照合。
function guide(part){
 const x=-4.051,b=125.752,ivory=0xf3f2ef
 part.bar([x-.233,b],[x+.233,b],-.016,2.074,.083,0x373538)
 for(const d of [-1,1]){
  const pt=(u,v,s=.043)=>[x+u*d,b+s*d,v]
  const pos=(u,v,w,h)=> (l,k)=>pt(u+w*l,v+h*k,.046)
  const ring=[]
  for(let i=0;i<24;i++){
   const t=i*Math.PI/12
   ring.push(pt(Math.cos(t)*.128,1.879+Math.sin(t)*.101))
  }
  part.polygon(d===1?ring:ring.reverse(),0x85bb35)
  inscription(part,2,pos(-.091,1.845,.182,.067),ivory)
  inscription(part,3,(u,v)=>pt(v*.042-.123,1.730-u*.519,.045),ivory)
  for(let i=0;i<4;i++){
   const h=i===1?.073:.102
   inscription(part,i+4,pos(.046-h*.5,1.72-(i+1)*.114,h,h),ivory)
  }
  part.polygon([pt(.04,1.146),pt(.051,1.155),pt(.058,1.247),pt(.041,1.249)],ivory)
  for(let i=0;i<4;i++)inscription(part,i+8,pos(i===0?-.009:.002,1.015-i*.108,i===0?.112:.093,.094),ivory)
 }
}
function barriers(part){
 const {round,bar,wall,polygon}=part
 const rails=[[-1.03,105.35],[-1.048,106.99],[-1.056,108.83],[-1.04,110.63],[-1.047,112.39],[-1.061,114.125],[-1.05,115.651]]
 const blue=0x222650
 function grid(arr,feet){
  for(let i=0;i<arr.length;i++){
   const p=arr[i],h=ground(p)
   round(p,h-.015,h+.938,.021,.021,blue,8)
   if(feet)bar([p[0]-.175,p[1]],[p[0]+.175,p[1]],h-.015,h+.041,.072,blue)
   for(const y of [.33,.57,.902]){
    round(p,h+y-.04,h+y+.04,.045,.045,blue,8)
    if(i){
     const q=arr[i-1],v=ground(q)
     bar(q,p,v+y-.018,v+y+.018,.026,blue,0,h-v)
    }
   }
  }
 }
 grid(rails,true)
 for(const s of [105.35,115.651])grid(Array.from({length:5},(_,i)=>[-1.045+1.719*i,s]),true)
 // 柵中央の小さな掲示。文字の確認が取れないので縁と記号の位置まで。
 wall([-1.098,109.624],[-1.098,109.936],.417,.889,0xe5e0de)
 for(let i=0;i<12;i++){
  const x=i*Math.PI/6,y=x+Math.PI/6
  const pt=(t,r)=>[-1.104,109.78+r*Math.cos(t),.747+r*Math.sin(t)]
  polygon([pt(x,.075),pt(x,.059),pt(y,.059),pt(y,.075)],0x9c413a)
 }
 for(let i=0;i<3;i++)wall([-1.104,109.684],[-1.104,109.873],.504+.03*i,.515+.03*i,0x726871)
 for(let i=0;i<cones.length;i++){
  const p=cones[i],h=ground(p)
  round(p,h-.019,h+.036,.20,.195,0x374748,8)
  round(p,h+.026,h+.311,.159,.095,0x177262,12)
  round(p,h+.311,h+.422,.095,.073,0xd9dfd4,12)
  round(p,h+.422,h+.654,.073,.023,0x16594b,12)
  if(!i)continue
  const q=cones[i-1],v=ground(q)
  for(let j=0;j<12;j++){
   const y=h+.504+(v-h)*j/12
   bar(mix(p,q,j/12),mix(p,q,(j+1)/12),y,y+.034,.035,j%2?0x317669:0xe5e4df,0,(v-h)/12)
  }
 }
}
const name='木の壁前の列と杉板・屋根'
const cache=new WeakMap()
export function galleryFront(meshes,parent,mat){
 const base=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===4224)
 if(!base||parent.geometry?.index?.count!==10536||parent.getObjectByName(name))return
 if(!cache.has(mat)){
  const part=buildPart()
  cedar(part)
  roof(part)
  guide(part)
  southEaves(part)
  galleryHeads(part)
  shades(part)
  barriers(part)
  cache.set(mat,part.mesh(mat,name))
 }
 // 同じ地図セルの中庭やほかの建物には触れず、実照合した面だけを差し替える。
 for(const [g,...ranges]of [[base.geometry,[0,93]],[parent.geometry,[0,305]]]){
  const I=g.index.array
  for(const [first,last]of ranges)for(let j=first*3;j<=last*3;j+=3)I[j+1]=I[j+2]=I[j]
  g.index.needsUpdate=true
 }
 parent.add(cache.get(mat))
}
