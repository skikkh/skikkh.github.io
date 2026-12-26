// S15 オマーン館。南の斜路から水天井の回廊、発光壁の部屋、上映室を通り、回廊の北端から庭へ出る。
// 回廊の幅・勾配・両端の欄間は既存モデル、室内の寸法と順序は会期中の写真による。
import * as T from './lib/three.module.min.js'
import {print,board,lettering,etching} from './hall-s15-art.js'
import {finishes,pose,room,shop} from './hall-s15-finish.js'
const south=-1.93,north=-46.27,width=2.09
const level=d=>d>11.87?Math.max(0,.214*(13.5-d)/1.63):d>3.84?.214+(11.87-d)*.0359:.502+.0052*(Math.max(north,Math.min(south,d))-south)
export const toLocal=(x,z)=>{const a=x-pose.x,b=z-pose.z;return [pose.c*a-pose.s*b,pose.s*a+pose.c*b]}
export const toWorld=(u,d)=>[pose.x+pose.c*u+pose.s*d,pose.z-pose.s*u+pose.c*d]
// 室内のソファ。位置と間隔は写真の観客の列から推定。
const seats=Array.from({length:6},(_,i)=>[3.25,-27.2-2.2*i])

// 閉じていた東壁・天井の板・欄間の上半分と、入口の庇の塊だけを、座標で選んで外す。面番号には依存しない。
function open(base,eaves){
 if(eaves){
  const g=eaves.geometry,[frame,pane]=g.groups
  if(g.index.count!==276||g.groups.length!==2||frame.start!==0||frame.count!==264||frame.materialIndex!==0||pane.start!==264||pane.count!==12||pane.materialIndex!==1)return null
 }
 const {index,attributes:{position:p,venue:v}}=base.geometry,I=index.array,found={壁:[],床:[],天井:[],屋根:[],欄間:[],庇:[],店の扉:[],受渡し口:[]}
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||v&&v.getX(I[i])!==36)continue
  let key
  const y=[],u=[],d=[]
  for(let j=0;j<3;j++){const k=I[i+j],[a,b]=toLocal(p.getX(k),p.getZ(k));u.push(a);d.push(b);y.push(p.getY(k))}
  const lo=Math.min(...y),hi=Math.max(...y)
  if(lo>5.42&&hi<5.99&&Math.min(...u)>-.27&&Math.max(...u)<2.4&&Math.min(...d)>south-.02&&Math.max(...d)<8.39){found.庇.push(i);continue}
  // 西の玄関。北の側壁の扉の区画と、南の側壁の全面。
  if(hi<2.48&&Math.max(...u)<-3.52&&Math.min(...u)>-5.75){
   if(d.every(a=>Math.abs(a-shop.porch.north)<.03)&&Math.min(...u)>-5.33){found.店の扉.push(i);continue}
   if(d.every(a=>Math.abs(a-shop.porch.south)<.03)){found.受渡し口.push(i);continue}
  }
  if(Math.min(...u)<-.02||Math.max(...u)>width+.02||Math.min(...d)<north-.02||Math.max(...d)>south+.02)continue
  const long=Math.max(...d)-Math.min(...d)
  if(Math.min(...u)>width-.02){if(long>40&&hi<3.5)key='壁'}
  else if(Math.max(...u)<.02)continue
  else if(long>40){if(hi<.52)key='床';else if(lo>5.15&&hi<5.46)key='天井';else if(lo>5.78&&hi<5.99)key='屋根'}
  else if(long<.03&&lo>3.8)key='欄間'
  if(key)found[key].push(i)
 }
 if(found.壁.length!==2||found.床.length!==2||found.天井.length!==2||found.屋根.length!==2||found.欄間.length!==8||found.庇.length!==(eaves?6:18)||found.店の扉.length!==2||found.受渡し口.length!==8)return null
 // 外観が既に上下面を開いた場合、残りの小口6面は既設の枠に必要。
 if(eaves)found.庇.length=0
 for(const i of Object.values(found).flat())I[i+1]=I[i+2]=I[i]
 index.needsUpdate=true
 return found
}

function batch(){
 const P=[],U=[],F=[],I=[]
 function quad(a,b,c,d,col,k,uv){
  const j=P.length/3
  ;[a,b,c,d].forEach((v,i)=>{P.push(...v);F.push(col[0],col[1],col[2],k);U.push(uv?uv[2*i]:0,uv?uv[2*i+1]:0)})
  I.push(j,j+1,j+2,j,j+2,j+3)
 }
 function box(u0,u1,y0,y1,d0,d1,col,k){
  quad([u0,y0,d0],[u1,y0,d0],[u1,y1,d0],[u0,y1,d0],col,k);quad([u0,y0,d1],[u1,y0,d1],[u1,y1,d1],[u0,y1,d1],col,k)
  quad([u0,y0,d0],[u0,y0,d1],[u0,y1,d1],[u0,y1,d0],col,k);quad([u1,y0,d0],[u1,y0,d1],[u1,y1,d1],[u1,y1,d0],col,k)
  quad([u0,y0,d0],[u1,y0,d0],[u1,y0,d1],[u0,y0,d1],col,k);quad([u0,y1,d0],[u1,y1,d0],[u1,y1,d1],[u0,y1,d1],col,k)
 }
 // 南北に延びる壁。上下端は床の勾配に沿う。
 function wall(u,a,b,h0,h1,col,k,uv){quad([u,level(a)+h0,a],[u,level(b)+h0,b],[u,level(b)+h1,b],[u,level(a)+h1,a],col,k,uv)}
 function slab(l,r,a,b,h,col,k){quad([l,level(a)+h,a],[r,level(a)+h,a],[r,level(b)+h,b],[l,level(b)+h,b],col,k)}
 function rail(u0,u1,a,b,h0,h1,col,k){
  wall(u0,a,b,h0,h1,col,k);wall(u1,a,b,h0,h1,col,k);slab(u0,u1,a,b,h0,col,k);slab(u0,u1,a,b,h1,col,k)
 }
 // 円筒。axis 0=東西 1=上下 2=南北
 function rod(o,len,rad,axis,col,k,n=10){
  const at=(t,q)=>{const a=Math.cos(q)*rad,b=Math.sin(q)*rad,v=axis===0?[t,a,b]:axis===1?[a,t,b]:[a,b,t];return v.map((x,i)=>x+o[i])}
  const j=P.length/3
  const put=v=>{P.push(...v);F.push(col[0],col[1],col[2],k);U.push(0,0)}
  put(at(0,0).map((x,i)=>i===axis?o[i]:o[i]));put(o.map((x,i)=>i===axis?x+len:x))
  for(let i=0;i<n;i++){const q=i*2*Math.PI/n;put(at(0,q));put(at(len,q))}
  for(let i=0;i<n;i++){const a=j+2+2*i,b=j+2+2*((i+1)%n);I.push(a,b,b+1,a,b+1,a+1,j,a,b,j+1,a+1,b+1)}
 }
 // 角の丸いソファ。
 function pouf(u,d,y,a,h,b,col,k){
  const j=P.length/3,n=20,m=9,round=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e)
  for(let i=0;i<=m;i++){const t=Math.PI*(i/m-.5);for(let q=0;q<n;q++){
   const s=2*Math.PI*q/n;P.push(u+a*round(Math.cos(t),.55)*round(Math.cos(s),.62),y+h*.5*(1+round(Math.sin(t),.55)),d+b*round(Math.cos(t),.55)*round(Math.sin(s),.62));F.push(...col,k);U.push(0,0)}}
  for(let i=0;i<m;i++)for(let q=0;q<n;q++){const a0=j+i*n+q,b0=j+i*n+(q+1)%n;I.push(a0,b0,b0+n,a0,b0+n,a0+n)}
 }
 function mesh(material,name,y){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('finish',new T.Uint8BufferAttribute(F,4))
  g.setIndex(I);g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.name='S15 '+name;m.userData.group=67
  m.matrix.set(pose.c,0,pose.s,pose.x,0,1,0,y,-pose.s,0,pose.c,pose.z,0,0,0,1)
  m.matrixAutoUpdate=false
  return m
 }
 return {quad,box,wall,slab,rail,rod,pouf,mesh}
}
const grey=[158,161,163],dim=[96,99,103],steel=[186,190,194],black=[17,17,19],red=[190,24,45],white=[222,222,218],mirror=[206,209,212],spark=[205,224,255],paving=[176,177,176]

// 入口の庇。写真では鏡面の枠が回廊の幅の外を囲み、中は水の流れる一枚のガラス。
function canopy(g,clear,eaves){
 if(eaves){
  // omanEnds の枠と見切り、袖壁の突出部を残し、ガラス2枚だけを同じ位置の水膜に替える。
  for(const [a,b]of [[.194,5.974],[6.092,8.101]])clear.quad([0,5.473,a],[2.088,5.473,a],[2.088,5.473,b],[0,5.473,b],white,30)
  eaves.geometry.groups.pop()
  return
 }
 const low=5.44,high=5.97,front=8.37,inside=front-.32,east=6.04,l=-.25,r=2.38
 // 枠：西・東・南。下面と外の小口が見え、内側はガラスの受けになる。
 for(const [a,b,c,d]of [[l,0,0,front],[width,r,east,front],[0,width,inside,front]])g.box(a,b,low,high,c,d,mirror,24)
 // 枠が無い範囲は、既存の赤い壁の上端までを塞ぐ。
 for(const [u,b]of [[0,0],[width,east]])g.quad([u,low,south],[u,low,b],[u,high+.01,b],[u,high+.01,south],red,21)
 // ガラスの両縁の樋と細い押さえ。
 for(const [u,s]of [[0,1],[width,-1]]){
  g.box(u+s*.004,u+s*.085,low-.03,low+.05,south,inside,black,4)
  g.box(u+s*.085,u+s*.10,low-.034,low+.01,south,inside,steel,3)
 }
 for(const d of [1.4,4.7])g.box(.1,width-.1,low-.004,low+.012,d-.008,d+.008,steel,3)
 clear.quad([.02,low+.02,south],[width-.02,low+.02,south],[width-.02,low+.02,inside],[.02,low+.02,inside],white,30)
}

// 文字の厚み。同じ字形を重ね、前面だけ明るくして切文字の小口を作る。
function raised(g,clear,side,at,len,h0,region){
 const [x,y,w,h]=region,high=len*h/w,dir=side==='西'?-1:1,b=at+dir*len
 const uv=[x/board,1-(y+h)/board,(x+w)/board,1-(y+h)/board,(x+w)/board,1-y/board,x/board,1-y/board]
 const U=off=>side==='西'?.02+off:width-.02-off
 const put=(m,off,k,drop=0)=>m.quad([U(off),level(at)+h0-drop,at],[U(off),level(b)+h0-drop,b],[U(off),level(b)+h0+high-drop,b],[U(off),level(at)+h0+high-drop,at],grey,k,uv)
 put(clear,.002,32,.016)
 for(let i=0;i<6;i++)put(g,.003+.003*i,7)
 put(g,.021,6)
}
function corridor(g,clear){
 const top=4.64,sky=4.935,{entry,leave,door}=room
 g.slab(0,width,north,south,.001,paving,2)
 // 南端は斜路の先が会場の地面まで0.21m残る。自館の幅だけ短い斜面で取り合う。
 g.quad([-.08,.216,11.87],[2.23,.216,11.87],[2.23,.004,13.5],[-.08,.004,13.5],paving,9)
 for(const u of [-.08,2.23])g.quad([u,-.02,11.87],[u,.216,11.87],[u,.004,13.5],[u,-.02,13.5],paving,9)
 g.wall(.02,south,north,0,top,grey,1)
 const e=width-.02
 for(const [a,b]of [[south,entry[1]],[entry[0],leave[1]],[leave[0],north]])g.wall(e,a,b,0,door,grey,1)
 g.wall(e,south,north,door,top,grey,1)
 for(const [u,s]of [[0,1],[width,-1]]){
  // 上端の黒い受けと投光器。上は赤い外壁が水越しに見える。
  g.rail(u+s*.012,u+s*.10,south-.36,north+.39,4.60,4.77,black,4)
  g.wall(u+s*.008,south,north,top,5.50,red,21)
  for(let i=0;i<19;i++){const d=-4-2.2*i;g.rod([u+s*.13,level(d)+4.52,d-.09],.18,.042,2,black,4,8)}
 }
 for(const d of [-10.6,-18,-25.35,-32.7,-40])g.rod([.08,level(d)+4.84,d],width-.16,.026,0,steel,3)
 g.box(.03,.15,level(-17)+4.38,level(-17)+4.52,-17.1,-16.95,white,21)
 // 吹出しは西壁沿い、約2.1m間隔。
 for(let i=0;i<20;i++){
  const d=-3.55-2.1*i,y=level(d)+.004
  g.quad([.11,y,d+.5],[.225,y,d+.5],[.225,y,d-.5],[.11,y,d-.5],white,19,[0,0,1,0,1,1,0,1])
 }
 // 西壁の濃い扉。用途は未確認で、閉じた外観だけ。東壁の隠し扉の目地は仕上げ側で引く。
 g.box(.02,.027,level(-23.2),level(-23.2)+2.3,-23.85,-22.6,[58,60,64],4)
 for(const d of [-23.87,-22.58])g.box(.02,.045,level(d),level(d)+2.33,d-.022,d+.022,dim,4)
 g.box(.02,.045,level(-23.2)+2.3,level(-23.2)+2.34,-23.87,-22.58,dim,4)
 g.box(.02,.13,level(-22.4)+2.52,level(-22.4)+2.62,-22.45,-22.35,white,21)
 // 東壁上部の通気口。写真で下端と南端の角だけ確認。
 g.box(e-.012,e,level(-11.8)+2.86,level(-11.8)+3.62,-12.95,-10.85,[196,196,190],4)
 for(let i=0;i<15;i++)g.box(e-.018,e-.012,level(-11.8)+2.9+i*.048,level(-11.8)+2.918+i*.048,-12.92,-10.88,dim,4)
 // 両端の欄間と引戸。
 for(const [a,b,low,mid,sign]of [[south,south-.36,3.47,3.97,1],[north+.39,north,3.33,3.88,-1]]){
  const c=(a+b)/2,y=level(c),up=y+sky
  g.box(0,width,low,mid,b-.006,a+.006,steel,3)
  g.box(0,width,up-.05,y+5.48,b,a,steel,3)
  clear.quad([.02,mid,c],[width-.02,mid,c],[width-.02,up-.05,c],[.02,up-.05,c],[168,190,200],31)
  for(const [l,r]of [[.03,.57],[1.52,2.06]]){
   clear.quad([l,y+.03,c],[r,y+.03,c],[r,low-.03,c],[l,low-.03,c],[168,190,200],31)
   for(const u of [l,r])g.box(u-.016,u+.016,y,low,c-.02,c+.02,steel,3)
   g.box(l,r,y,y+.05,c-.02,c+.02,steel,3)
  }
  g.box(.88,1.21,low+.21,low+.27,sign>0?a+.006:a+.006,a+.03,black,4)
 }
 const s=print.exit,uv=[s[0]/board,1-(s[1]+s[3])/board,(s[0]+s[2])/board,1-(s[1]+s[3])/board,(s[0]+s[2])/board,1-s[1]/board,s[0]/board,1-s[1]/board]
 const y=3.45,d=north+.39+.04
 g.quad([.72,y,d],[1.12,y,d],[1.12,y+.2,d],[.72,y+.2,d],[0,137,86],8,uv)
 clear.slab(.03,width-.03,south-.36,north+.39,sky,white,30)
 // 壁の言葉。位置は回廊の透視から求め、南北とも約±1.5m。
 raised(g,clear,'西',-9.1,3.25,1.40,print.moon)
 raised(g,clear,'西',-14.1,1.72,1.20,print.well)
 raised(g,clear,'西',-41.2,1.5,1.50,print.kindness)
 raised(g,clear,'東',-12.3,1.25,1.47,print.rain)
 raised(g,clear,'東',-32.9,1.35,1.04,print.sieve)
 raised(g,clear,'東',-34.95,1.1,1.32,print.fear)
 // 二つの開口の見込み。入口は五枚の引戸、上映室側は黒い蛇腹の間仕切り。
 for(const [a,b]of [entry,leave]){
  g.slab(e,room.west,a,b,.002,dim,4);g.slab(e,room.west,a,b,door,dim,4)
  for(const d of [a,b])g.quad([e,level(d),d],[room.west,level(d),d],[room.west,level(d)+door,d],[e,level(d)+door,d],dim,4)
 }
 for(let i=0;i<5;i++){
  const u=2.125+i*.062,y=level(entry[0])
  g.box(u,u+.036,y+.012,y+door-.01,entry[0],entry[0]+.10,[118,121,126],4)
  g.box(u+.036,u+.062,y,y+door,entry[0],entry[0]+.03,[52,38,31],4)
  g.quad([u,y+.006,entry[0]],[u+.018,y+.006,entry[0]],[u+.018,level(entry[1])+.006,entry[1]],[u,level(entry[1])+.006,entry[1]],steel,3)
 }
 for(let i=0;i<14;i++){
  const a=leave[0]+i*.04,b=a+.04,l=i%2?2.13:2.42,r=i%2?2.42:2.13,y=level(a)
  g.quad([l,y+.01,a],[r,y+.01,b],[r,y+door-.02,b],[l,y+door-.02,a],[16,16,20],17)
 }
}
function side(g,u,a,b,gap,high,col,k){
 for(const [p,q]of [[a,gap[1]],[gap[0],b]])g.wall(u,p,q,0,room.door,col,k)
 g.wall(u,a,b,room.door,high,col,k)
}
// 妻壁。中央の開口は発光壁の部屋から上映室へ。
function partition(g,d,l,r,high,col,k){
 const y=level(d),[a,b]=room.pass,t=room.passTop
 for(const [p,q,m,n]of [[l,a,0,high],[b,r,0,high],[a,b,t,high]])g.quad([p,y+m,d],[q,y+m,d],[q,y+n,d],[p,y+n,d],col,k)
}
function crystal(g){
 const {west,glass,mirror,part,ceiling,plinth,rail,top,pass,passTop}=room
 g.slab(west,glass,part,mirror,.001,black,10)
 g.slab(west,glass,part,mirror,ceiling,black,12)
 g.wall(glass,mirror,part,plinth,top,black,11)
 g.wall(glass,mirror,part,top,ceiling,black,12)
 g.rail(glass-.07,glass+.02,mirror,part,0,plinth,[11,12,15],4)
 g.rail(glass-.03,glass-.001,mirror,part,rail-.013,rail+.013,[11,12,15],4)
 for(let i=0;i<=14;i++){
  const d=mirror+(part-mirror)*i/14,w=i===0?.06:.03
  g.box(glass-.05,glass,level(d)+plinth,level(d)+top,d-w,Math.min(mirror-.001,d+w),[11,12,15],4)
 }
 g.quad([west,level(mirror),mirror],[glass,level(mirror),mirror],[glass,level(mirror)+ceiling,mirror],[west,level(mirror)+ceiling,mirror],black,13)
 side(g,west,mirror,part,room.entry,ceiling,black,12)
 partition(g,part,west,glass,ceiling,black,12)
 for(const u of pass)g.quad([u,level(part),part],[u,level(part),room.film],[u,level(part)+passTop,room.film],[u,level(part)+passTop,part],black,4)
 for(const h of [.002,passTop])g.quad([pass[0],level(part)+h,part],[pass[1],level(part)+h,part],[pass[1],level(part)+h,room.film],[pass[0],level(part)+h,room.film],black,4)
 // 天井の映写機。写真の青い光条の起点に、小さな発光点が列をなす。
 for(let i=0;i<8;i++){
  const d=-5.8-2.02*i,y=level(d)+4.58
  g.box(5.05,5.37,y,y+.17,d-.2,d+.2,black,4);g.rod([5.21,y+.17,d],.21,.02,1,black,4,6)
  g.rod([5.21,y-.02,d],.03,.034,1,spark,5,10)
  for(const z of [-.62,.62])g.rod([6.9,y+.23,d+z*.5],.02,.016,1,spark,5,6)
 }
}
// 映写機から床へ広がる光の筋。一台ごとに向きを変えた細い三角形を重ねる。
function beams(clear){
 for(let i=0;i<8;i++){
  const d=-5.8-2.02*i,y=level(d)+4.56,u=5.21
  for(let j=0;j<11;j++){
   const q=j*2.399+i*.7,r=1.1+1.9*((j*7+i*3)%11)/11,w=.16+.05*(j%4),a=u+r*Math.cos(q)*.9,b=Math.max(room.part+.1,Math.min(room.mirror-.1,d+r*Math.sin(q))),
    du=-Math.sin(q)*w,dd=Math.cos(q)*w,low=level(d)+.05,tint=j%3===0?[190,214,205]:j%3===1?[120,140,232]:[168,190,240]
   clear.quad([u,y,d],[u,y,d],[Math.min(room.glass-.1,a+du),low,b+dd],[a-du,low,b-dd],tint,33,[0,0,1,0,1,1,0,1])
  }
 }
}
function cinema(g){
 const {west,screen,film,north:end,pass,passTop,leave}=room,high=4.62,long=film-end
 g.slab(west,screen,end,film,.001,black,15)
 g.slab(west,screen,end,film,high,[9,9,11],4)
 g.quad([screen,level(film)+.03,film],[screen,level(end)+.03,end],[screen,level(end)+high+.01,end],[screen,level(film)+high+.01,film],black,14,[0,0,long,0,long,1,0,1])
 const y=level(end),tail=long+screen-west
 g.quad([screen,y+.03,end],[west,y+.03,end],[west,y+high+.01,end],[screen,y+high+.01,end],black,14,[long,0,tail,0,tail,1,long,1])
 g.box(screen-.03,screen,level(film),level(end)+.035,end,film,black,4);g.box(west,screen,y,y+.035,end,end+.03,black,4)
 side(g,west,film,end,leave,high,grey,16)
 partition(g,film,west,screen,high,grey,16)
 // 開いた二枚戸は南の妻壁に沿わせる。
 const f=level(film)
 for(const [a,b]of [[pass[0]-1.05,pass[0]],[pass[1],pass[1]+1.05]])g.box(a,b,f+.01,f+passTop-.01,film-.055,film-.01,[150,152,155],16)
 for(const [u,d]of seats)g.pouf(u,d,level(d)+.004,.36,.42,.72,[26,26,33],18)
 // 丸い拡声器、映写機、細い吊り材。
 for(let i=0;i<8;i++){
  const d=-22.9-2.25*i,b=level(d)+high
  g.rod([4.55,b-.34,d],.13,.19,1,[23,23,26],4,18);g.rod([4.55,b-.345,d],.006,.15,1,[44,44,49],4,18);g.rod([4.55,b-.21,d],.21,.018,1,black,4,6)
  g.box(5.5,5.86,b-.33,b-.14,d-1.27,d-.89,[30,30,34],4);g.rod([5.86,b-.24,d-1.08],.03,.045,0,spark,5,10);g.rod([5.68,b-.14,d-1.08],.14,.018,1,black,4,6)
  g.box(5.02,5.14,b-.19,b-.12,d-.3,d-.12,[142,144,150],4)
 }
 for(const u of [4.55,5.68])g.rail(u-.02,u+.02,film,end,high-.07,high-.03,black,4)
}
// 西の塊の小室「ひろがる絆」。既存の室形の内側を仕上げる。
function links(g){
 const l=-4.52,r=-.53,a=-20.01,b=-18.33,h=2.51,dark=[25,20,23]
 g.quad([-4.95,.012,-19.6],[r,.012,-19.6],[r,.012,-18.72],[-4.95,.012,-18.72],[120,120,121],23)
 g.quad([l,.013,a],[r,.013,a],[r,.013,b],[l,.013,b],[120,120,121],23)
 g.quad([l,h,a],[r,h,a],[r,h,b],[l,h,b],dark,23)
 for(const d of [a,b])g.quad([l,0,d],[r,0,d],[r,h,d],[l,h,d],dark,23)
 g.quad([r,0,a],[r,0,b],[r,h,b],[r,h,a],dark,23)
 for(const u of [-3.65,-2.6,-1.55]){
  g.box(u-.30,u+.30,.72,1.96,a,a+.06,black,4)
  g.quad([u-.275,.745,a+.062],[u+.275,.745,a+.062],[u+.275,1.935,a+.062],[u-.275,1.935,a+.062],black,20,[0,0,1,0,1,1,0,1])
 }
 g.rod([-3.3,h-.03,-19.15],.03,.075,1,[255,236,205],5,14)
 const [x,y,w,t]=print.links
 g.quad([-4.962,1.50,-18.67],[-4.962,1.50,-18.05],[-4.962,1.79,-18.05],[-4.962,1.79,-18.67],[236,232,228],22,[x/board,1-(y+t)/board,(x+w)/board,1-(y+t)/board,(x+w)/board,1-y/board,x/board,1-y/board])
}

const crimson=[205,22,38],stone=[62,58,58],bronze=[128,104,82],gold=[205,160,72],cream=[238,226,212],navy=[27,31,52],oak=[196,152,98],full=[255,255,255],brushed=[186,150,154],tint=[92,26,34],edge=[74,112,102],alloy=[196,178,178]
const region=(key,turn)=>{
 const [x,y,w,h]=print[key],l=x/board,r=(x+w)/board,a=1-(y+h)/board,b=1-y/board
 // turn は、上から下へ読む文字と、倒して収めた品書き。
 return turn?[r,a,r,b,l,b,l,a]:[l,a,r,a,r,b,l,b]
}
// 見る側から左下、右下、右上、左上の順。toWest は西向き、toNorth は北向きの面。
const toWest=(g,u,a,b,y0,y1,col,k,uv)=>g.quad([u,y0,a],[u,y0,b],[u,y1,b],[u,y1,a],col,k,uv)
const toNorth=(g,d,a,b,y0,y1,col,k,uv)=>g.quad([b,y0,d],[a,y0,d],[a,y1,d],[b,y1,d],col,k,uv)
const flat=(g,y,a,b,c,d,col,k)=>g.quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],col,k)
// 角の丸い壁龕。at(s,y,奥行) は壁に沿う長さと高さから位置を返す。
function alcove(g,at,from,to,high,{a,b,top,r},deep){
 const steps=9,edge=[[a,b,0],[a,b,top-r]]
 for(let i=1;i<=steps;i++){const q=i*Math.PI/2/steps,x=r*(1-Math.cos(q));edge.push([a+x,b-x,top-r+r*Math.sin(q)])}
 const face=(p,q,y0,y1,z=0,k=34)=>g.quad(at(p,y0,z),at(q,y0,z),at(q,y1,z),at(p,y1,z),crimson,k)
 face(from,a,0,high);face(b,to,0,high);face(a,b,top,high)
 for(let i=0;i<edge.length-1;i++){
  const [l,m,y]=edge[i],[p,q,t]=edge[i+1]
  g.quad(at(l,y,deep),at(m,y,deep),at(q,t,deep),at(p,t,deep),full,35)
  for(const [s,e,c]of [[l,p,a],[m,q,b]]){
   g.quad(at(s,y,0),at(s,y,deep),at(e,t,deep),at(e,t,0),crimson,34)
   if(i)g.quad(at(c,y,0),at(s,y,0),at(e,t,0),at(c,t,0),crimson,34)
  }
 }
 // 上端の見込みと、床から続く足元。
 g.quad(at(a+r,top,0),at(b-r,top,0),at(b-r,top,deep),at(a+r,top,deep),crimson,34)
 g.quad(at(a,shop.floor,0),at(b,shop.floor,0),at(b,shop.floor,deep),at(a,shop.floor,deep),full,40)
}
// 楕円に近い台の側面と天板。under は下面も見える上段の棚。
function island(g,u,d,half,r,y0,y1,col,k,top,under){
 const n=9,P=[]
 for(const s of [1,-1])for(let i=0;i<=n;i++){const q=-Math.PI/2+i*Math.PI/n;P.push([u+s*(half+r*Math.cos(q)),d+s*r*Math.sin(q)])}
 for(let i=0;i<P.length;i++){
  const [a,b]=P[i],[c,e]=P[(i+1)%P.length]
  if(col)g.quad([a,y0,b],[c,y0,e],[c,y1,e],[a,y1,b],col,k)
  if(top&&i<n){const [p,q]=P[2*n-i],[v,w]=P[2*n+1-i];for(const y of under?[y0,y1]:[y1])g.quad([a,y,b],[c,y,e],[p,y,q],[v,y,w],top,41)}
 }
}
// 西の庭に開く玄関。左が売店の扉、奥が二つの看板、右が喫茶の受渡し口。
function porch(g,clear){
 const {front,back,north:n,south:s,top}=shop.porch,face=back-.008,sill=1.04,head=2.40,left=-3.76,right=-5.03
 toWest(g,face,n,s,0,top,crimson,34)
 toNorth(g,n+.008,front+.004,-5.30,0,top,crimson,34)
 flat(g,top-.008,front+.004,back,n,s,crimson,34)
 for(const d of [-34.55,-33.62,-32.69]){g.rod([-4.2,top-.014,d],.008,.052,1,[255,246,226],5,12);g.rod([-4.2,top-.012,d],.006,.062,1,white,41,12)}
 // 看板。磨いた金属の切文字を壁から少し浮かせる。
 for(const [key,a]of [['store',-34.405],['cafe',-33.265]])for(const [off,k,col]of [[.004,37,[70,8,14]],[.009,37,[70,8,14]],[.014,38,full]])toWest(g,face-off,a,a+.45,1.635-(k===37?.004:0),2.028-(k===37?.004:0),col,k,region(key))
 // 受渡し口の壁。幕板、腰壁、品書きの壁、折戸の陰。
 for(const [d,a]of [[s,front],[shop.bar,shop.west]]){
  const h=d===s?top:shop.cafe,e=d===s?back:shop.inner
  toNorth(g,d,a,right,0,h,crimson,34);toNorth(g,d,left,e,0,h,crimson,34)
  toNorth(g,d,right,left,0,sill,crimson,34);toNorth(g,d,right,left,head,h,crimson,34)
 }
 for(const u of [left,right])g.quad([u,sill,s],[u,sill,shop.bar],[u,head,shop.bar],[u,head,s],crimson,34)
 flat(g,head,right,left,s,shop.bar,black,4);g.box(right,left,head-.045,head,s-.012,s+.03,black,4)
 g.box(right-.02,-4.02,sill-.035,sill+.015,s-.27,shop.bar+.06,crimson,34)
 // 折り畳んだ五枚の戸。アルミ枠の間に硝子が入る。
 for(let i=0;i<5;i++){
  const u=-3.80-.043*i,a=s-.36,b=s-.005,y0=.99,y1=head-.03
  for(const [m,q]of [[a,a+.045],[b-.045,b]])g.box(u-.017,u+.017,y0,y1,m,q,alloy,41)
  for(const [m,q]of [[y0,y0+.06],[y1-.06,y1]])g.box(u-.017,u+.017,m,q,a+.045,b-.045,alloy,41)
  for(const y of [y0-.012,y1])g.box(u-.019,u+.019,y,y+.012,a,b,black,41)
  if(i===4||i===0)clear.quad([u,y0+.06,a+.045],[u,y0+.06,b-.045],[u,y1-.06,b-.045],[u,y1-.06,a+.045],[168,190,200],31)
 }
 toWest(g,-3.996,s-.30,s-.075,1.065,1.255,full,37,region('bin'))
 toNorth(g,s-.006,-5.692,-5.052,.52,2.39,full,37,region('menu',true))
 toNorth(g,s-.004,-4.67,-4.27,.60,.786,full,37,region('notice'))
 // 棚の上の備品。紙ナプキン、棒、赤いストロー、手前の黒い筒。
 for(const u of [-4.60,-4.76]){
  g.box(u-.07,u+.07,sill+.015,sill+.22,s-.21,s-.05,[28,26,28],41)
  g.box(u-.06,u+.06,sill+.22,sill+.25,s-.13,s-.06,[232,232,236],41)
  for(let i=0;i<5;i++)g.box(u-.05+.022*i,u-.04+.022*i,sill+.10,sill+.245-.008*(i%3),s-.225,s-.215,u<-4.7?[232,146,40]:[214,120,112],41)
 }
 for(let i=0;i<6;i++)g.rod([-4.47+.012*(i%3),sill+.015,s-.16+.014*i],.23+.012*(i%2),.005,1,[205,30,36],41,5)
 g.rod([-4.93,sill+.015,s-.13],.19,.065,1,[44,34,38],41,12);g.rod([-4.18,sill+.015,shop.bar-.02],.25,.05,1,[36,33,38],41,12)
 g.rod([-4.14,sill+.015,s-.15],.006,.075,1,[176,170,164],3,14)
 // 売店の両開き戸。西の一枚は閉じ、東の一枚は奥の壁に沿って開く。
 const gate=-35.03,low=2.26,rail=2.365,pull=(u,d,axis)=>{
  for(const z of [-.045,.045]){
   const at=axis?[u+z,.93,d]:[u,.93,d+z];g.rod(at,.64,.012,1,steel,3,8)
   for(const y of [.96,1.54])axis?g.rod([u-.045,y,d],.09,.009,0,steel,3,6):g.rod([u,y,d-.045],.09,.009,2,steel,3,6)
  }
 }
 for(const [a,b]of [[-5.30,-5.296],[-3.559,back]])for(const d of [n,shop.door])g.box(a,b,0,top,Math.min(d,gate),Math.max(d,gate),crimson,34)
 g.box(-5.30,back,rail,top,shop.door,n,crimson,34)
 for(const u of [-4.78,-4.36])g.rod([u,2.41,n],.035,.024,2,steel,3,12)
 for(const [y0,y1,col]of [[low,rail,brushed],[.012,.11,[112,104,106]]]){g.box(-5.292,-4.432,y0,y1,gate-.02,gate+.02,col,3);g.box(-3.68,-3.64,y0,y1,n+.02,n+.88,col,3)}
 clear.quad([-5.292,.11,gate],[-4.432,.11,gate],[-4.432,low,gate],[-5.292,low,gate],tint,31)
 clear.quad([-3.66,.11,n+.02],[-3.66,.11,n+.88],[-3.66,low,n+.88],[-3.66,low,n+.02],tint,31)
 pull(-4.50,gate,false);pull(-3.66,n+.81,true)
 toWest(g,-3.712,-34.575,-34.325,1.515,1.65,full,37,region('open'));toWest(g,-3.668,-34.235,-34.145,1.645,1.735,full,37,region('push'))
 for(const [a,b]of [[-34.56,-34.45],[-34.34,-34.45]])g.quad([-3.711,1.65,a],[-3.711,1.655,a],[-3.70,1.765,b],[-3.70,1.76,b],[60,44,36],41)
 g.quad([-5.32,.017,-34.90],[-3.86,.017,-34.90],[-3.86,.017,-34.02],[-5.32,.017,-34.02],[47,49,57],41)
 // 右の外壁の、押印台を収めた縦の箱。
 const o=front-.095,l=-31.60,r=-31.28,i0=-31.565,i1=-31.335,y0=.89,y1=1.30
 for(const [a,b,c,e]of [[l,r,0,y0],[l,r,y1,2.33],[l,i0,y0,y1],[i1,r,y0,y1]])toWest(g,o,a,b,c,e,crimson,34)
 for(const d of [l,r])g.quad([o,0,d],[front,0,d],[front,2.33,d],[o,2.33,d],crimson,34)
 g.quad([o,2.33,l],[front,2.33,l],[front,2.33,r],[o,2.33,r],crimson,34)
 toWest(g,front-.006,i0,i1,y0,y1,[150,18,34],34)
 for(const d of [i0,i1])g.quad([o,y0,d],[front,y0,d],[front,y1,d],[o,y1,d],crimson,34)
 for(const y of [y0,y1])flat(g,y,o,front,i0,i1,crimson,34)
 toWest(g,o-.004,-31.455,-31.365,1.90,2.27,full,37,region('stamp',true))
 toWest(g,front-.012,-31.47,-31.38,1.20,1.292,[214,176,160],41);toWest(g,front-.012,-31.468,-31.378,1.10,1.19,[240,222,222],41)
 g.box(o-.01,front-.01,y0,y0+.018,-31.51,-31.37,black,41);g.box(o+.012,front-.02,y0+.018,y0+.15,-31.475,-31.40,crimson,34);g.box(o+.008,o+.012,y0+.03,y0+.10,-31.472,-31.403,white,41)
}
// 品の小さな形。
function goods(g,clear){
 const pack=(u,y,d)=>{g.box(u-.055,u+.055,y,y+.018,d-.042,d+.042,[196,36,34],41);g.box(u-.056,u+.056,y+.002,y+.0195,d-.02,d+.02,cream,41)}
 const jar=(u,y,d,r,h,col)=>{g.rod([u,y,d],h*.72,r,1,col,41,10);g.rod([u,y+h*.72,d],h*.28,r*.55,1,col,41,8)}
 // 札は客の立つ南から読む。
 const label=(key,u,y,d,w=.12)=>{g.quad([u-w/2,y+.02,d],[u+w/2,y+.02,d],[u+w/2,y+.02+w*.75,d-.03],[u-w/2,y+.02+w*.75,d-.03],full,37,region(key));g.rod([u,y,d-.012],.03,.022,1,gold,41,8)}
 const z=shop.back
 // 岩肌の壁の硝子棚。黒い受けは板の目地に付く。
 for(const y of [1.81,1.47,1.15,.84]){
  clear.box(shop.niche.a+.12,shop.niche.b-.09,y-.009,y,z-.11,z+.13,edge,34)
  for(let u=-4.89;u<-1.7;u+=.96)for(const a of [u,u+.386])if(a<-1.7)g.box(a-.006,a+.006,y-.03,y-.010,z-.115,z+.09,black,41)
 }
 g.box(-4.24,-3.96,1.81,1.97,z-.07,z+.06,[196,128,40],41);g.box(-4.22,-3.98,1.835,1.945,z+.06,z+.063,[122,42,28],41)
 jar(-3.61,1.81,z,.05,.17,[204,132,36]);jar(-3.43,1.81,z,.056,.18,[74,38,26]);g.box(-3.26,-3.14,1.81,1.90,z+.02,z+.026,cream,41)
 jar(-2.49,1.81,z,.042,.18,[206,92,28]);g.box(-2.13,-1.95,1.81,2.0,z-.03,z+.04,[150,34,26],41);g.box(-2.10,-1.98,1.84,1.93,z+.04,z+.043,cream,41)
 g.box(-4.24,-3.96,1.47,1.63,z-.06,z+.05,[188,88,84],41);g.box(-4.20,-4.0,1.50,1.60,z+.05,z+.053,[222,176,92],41)
 g.box(-2.42,-2.30,1.47,1.56,z+.02,z+.026,cream,41);g.box(-2.12,-2.02,1.47,1.60,z-.02,z+.04,[70,26,24],41)
 // 金糸の刺繍がある紺の巾着。
 for(const u of [-3.78,-3.62,-3.46]){g.rod([u,1.15,z],.15,.062,1,navy,41,10);g.rod([u,1.30,z],.045,.044,1,navy,41,10);g.rod([u,1.292,z],.010,.050,1,gold,41,10);g.box(u-.034,u+.034,1.235,1.242,z+.060,z+.064,gold,41)}
 label('pouch',-3.96,1.15,z+.10,.13)
 for(const [u,w,col]of [[-4.3,.24,[120,48,30]],[-2.56,.18,cream],[-2.28,.15,[222,190,180]],[-2.0,.16,cream]])g.box(u-w/2,u+w/2,1.15,1.15+w*.55,z-.05,z+.05,col,41)
 for(const [u,col]of [[-4.36,[52,60,96]],[-4.12,[150,60,52]],[-3.2,[88,42,30]],[-2.2,[196,150,120]]]){g.box(u-.10,u+.10,.84,.95,z-.06,z+.06,black,41);g.box(u-.085,u+.085,.95,.985,z-.05,z+.05,col,41)}
 // 東の小さな壁龕。棚は二枚の写真で高さが揃う三段だけ。
 for(const y of [1.81,1.49,1.13])clear.box(shop.east-.12,shop.east+.10,y-.009,y,shop.arch.a+.04,shop.arch.b-.04,edge,34)
 g.box(shop.east-.06,shop.east+.05,1.81,1.95,-38.62,-38.30,[206,158,86],41);g.box(shop.east-.05,shop.east+.05,1.49,1.55,-38.56,-38.36,[170,32,34],41);g.box(shop.east-.05,shop.east+.05,1.55,1.59,-38.54,-38.40,[196,60,50],41)
 for(const d of [-38.48,-38.28,-38.08])g.box(shop.east-.03,shop.east+.03,1.13,1.25,d-.06,d+.06,cream,41)
 // 中央の二段の台。下段の手前に乳香の飴、右に缶バッジの金の盆。
 const {u,d}=shop.counter,t=.925,h=1.165
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)pack(u+.02+.125*j,t+.018*((i+j)%2),d+.20+.095*i)
 label('candy',u-.10,t,d+.40);g.rod([u+.98,t,d+.12],.035,.19,1,gold,41,18)
 for(let i=0;i<13;i++){const q=i*2.4,r=.045*Math.sqrt(i);g.rod([u+.98+r*Math.cos(q),t+.030+.004*(i%3),d+.12+r*Math.sin(q)],.010,.034,1,i%4?[202,30,36]:[226,92,84],41,8)}
 label('badge',u+.80,t,d+.33,.14)
 g.box(u-.56,u-.22,t,t+.05,d+.20,d+.42,oak,41);for(let i=0;i<6;i++)g.box(u-.54+.05*i,u-.505+.05*i,t+.05,t+.075,d+.23,d+.39,i%2?[186,40,40]:cream,41)
 g.quad([u-.92,t,d+.26],[u-.72,t,d+.34],[u-.70,t+.30,d+.16],[u-.90,t+.30,d+.08],[182,28,34],41)
 for(let i=0;i<5;i++)g.box(u-.52,u-.30,h+.025*i,h+.022+.025*i,d-.16,d+.02,i%2?cream:[226,206,196],41)
 for(const [a,col]of [[-.12,[204,196,192]],[.02,[232,170,176]],[.16,cream],[.30,[176,200,196]]])g.quad([u+a-.055,h,d+.05],[u+a+.055,h,d+.05],[u+a+.055,h+.14,d],[u+a-.055,h+.14,d],col,41)
 label('post',u+.46,h,d+.08);for(const a of [.62,.70])g.rod([u+a,h,d-.02],.045,.036,1,[196,24,32],41,12)
}
// 売店の室。扉の正面に楕円の台、北と東に灯で縁取った岩肌の棚。
function store(g,clear){
 const {west:w,east:e,back:b,door:o,bar,rear,inner,floor:y,low,high,step,cafe,porch:p}=shop
 flat(g,y,w,e,b,o,full,40);flat(g,y,inner,e,o,bar,full,40);flat(g,y,-5.30,p.back,o,p.north,full,40);flat(g,y,w,e,bar,rear,[190,186,190],41)
 alcove(g,(s,h,z)=>[s,h,b-z],w,e,high,shop.niche,.12)
 alcove(g,(s,h,z)=>[e+z,h,s],b,o,high,shop.arch,.10)
 toWest(g,w,b,o,0,low,crimson,34)
 toNorth(g,o,w,-5.30,0,low,crimson,34);toNorth(g,o,-5.30,p.back,p.top,low,crimson,34);toNorth(g,o,p.back,inner,0,high,crimson,34)
 toNorth(g,o,step,e,cafe,high,crimson,34)
 toWest(g,step,b,o,low,high,crimson,34);flat(g,low,w,step,b,o,crimson,34);flat(g,high,step,e,b,o,crimson,34);flat(g,cafe,inner,e,o,bar,crimson,34)
 toWest(g,inner,o,bar,0,cafe,crimson,34);toWest(g,e,o,rear,0,cafe,crimson,34)
 // 北東の隅の赤い扉と、その左の白い盤。
 for(const [a,c,l,m]of [[-.99,-.972,0,2.33],[-.19,-.172,0,2.33],[-.99,-.172,2.33,2.348]])g.box(a,c,l,m,b,b+.012,[96,10,22],34)
 g.box(-1.21,-1.11,1.56,1.74,b,b+.012,white,41)
 // 灯具と吹出し。
 for(const [u,d]of [[-3.94,-38.0],[-3.72,-37.0],[-3.94,-36.0]]){g.rod([u,low-.16,d],.13,.035,1,black,41,10);g.rod([u,low-.166,d],.006,.028,1,[255,244,224],5,10)}
 for(const [u,d]of [[-2.7,-36.2],[-1.0,-36.2],[-2.7,-37.6],[-1.0,-37.6]]){g.rod([u,high-.010,d],.01,.055,1,white,41,12);g.rod([u,high-.014,d],.006,.043,1,[255,244,224],5,12)}
 g.box(-1.87,-.84,high-.008,high,-38.70,-38.58,black,41)
 // 中央の台。黒い台輪、銅色の腰板、黒い石の天板、上段は四本足。
 const {u,d,half,r}=shop.counter
 island(g,u,d,half,r-.05,y,.11,black,41);island(g,u,d,half,r-.012,.11,.885,bronze,39);island(g,u,d,half,r,.885,.925,stone,41,stone)
 island(g,u-.10,d-.08,.52,.26,1.14,1.165,stone,41,stone,true)
 for(const a of [-.62,.42])for(const z of [-.20,.04])g.rod([u+a,.925,d+z],.215,.018,1,black,41,8)
 g.rod([u-.62,.76,d+r+.045],1.24,.012,0,[118,100,92],3,8);for(const a of [-.58,.58])g.rod([u+a,.76,d+r-.02],.07,.009,2,[118,100,92],3,6)
 goods(g,clear)
}
// 喫茶。注文は店内の台、受渡しは玄関に開く窓で行う。
function bar(g){
 const {west:w,east:e,rear,bar:front,inner,cafe:h,panel,floor}=shop,edge=panel.u+panel.r,n=9
 flat(g,h,w,e,front,rear,crimson,34);toWest(g,w,front,rear,0,h,crimson,34)
 g.quad([w,0,rear],[edge,0,rear],[edge,h,rear],[w,h,rear],full,36)
 // 弧で抜いた赤い前板。
 let l=edge,y=panel.y
 toNorth(g,rear-.18,edge,e,0,y,crimson,34);g.quad([l,0,rear-.18],[l,0,rear],[l,y,rear],[l,y,rear-.18],crimson,34)
 for(let i=1;i<=n;i++){
  const q=i*Math.PI/2/n,m=panel.u+panel.r*Math.cos(q),t=panel.y+panel.r*Math.sin(q)
  g.quad([e,y,rear-.18],[l,y,rear-.18],[m,t,rear-.18],[e,t,rear-.18],crimson,34);g.quad([l,y,rear-.18],[l,y,rear],[m,t,rear],[m,t,rear-.18],crimson,34);l=m;y=t
 }
 toNorth(g,rear-.012,-3.905,-2.785,1.72,2.27,full,37,region('oman'))
 // 角柱と、紙袋を置く低い棚。
 g.box(inner,-3.28,0,h,-32.78,-32.24,crimson,34)
 g.box(inner,-3.0,floor,.90,-33.46,-32.80,[166,24,38],41);g.box(inner,-2.985,.90,.93,-33.475,-32.79,stone,41)
 g.box(-3.34,-3.10,.93,1.25,-33.32,-32.98,[242,232,230],41)
 g.quad([-3.097,.932,-32.98],[-3.097,.932,-33.24],[-3.097,1.03,-33.14],[-3.097,1.248,-32.98],[206,22,42],41)
 for(const u of [-3.29,-3.15])for(const [a,b,c,e]of [[-.05,1.25,-.03,1.32],[-.03,1.32,0,1.345],[0,1.345,.03,1.32],[.03,1.32,.05,1.25]])g.quad([u,b,-33.15+a],[u+.007,b,-33.15+a],[u+.007,e,-33.15+c],[u,e,-33.15+c],[176,52,58],41)
 // 注文の台。会計、冷蔵の陳列台、東の石の台。
 const a=-32.34,b=-31.72,top=.98
 g.box(inner,e,floor,top-.03,a+.03,b,[40,36,38],41);g.box(inner,-2.34,top-.03,top,a,b,stone,41);g.box(-1.16,e,top-.03,top,a,b,stone,41)
 g.box(-2.34,-1.16,top-.05,top+.012,a-.012,b,[14,14,17],41)
 toNorth(g,a-.014,-2.31,-1.19,.16,top-.07,full,42,[0,0,1,0,1,1,0,1])
 g.box(-3.02,-2.80,top+.09,top+.27,a+.24,a+.27,[24,24,27],41);g.box(-2.95,-2.87,top,top+.10,a+.24,a+.30,[24,24,27],41)
 g.box(-2.74,-2.56,top+.10,top+.17,a+.14,a+.17,[20,26,34],41);toNorth(g,a+.138,-2.72,-2.58,top+.115,top+.155,[44,104,128],5);g.box(-2.68,-2.62,top,top+.10,a+.13,a+.18,white,41)
 g.quad([-2.96,top+.01,a+.08],[-2.80,top+.01,a+.08],[-2.80,top+.04,a+.21],[-2.96,top+.04,a+.21],[22,22,26],41)
 // 木の盆の焼き菓子と、白い小袋の大福餅。
 const tray=(u,y,w,kind)=>{
  g.box(u-w/2,u+w/2,y,y+.05,a+.08,a+.40,oak,41)
  for(let i=0;i<2;i++)for(let j=0;j<Math.floor(w/.075);j++){
   const x=u-w/2+.045+.075*j,z=a+.16+.15*i
   if(kind)g.rod([x,y+.05,z],.034,.034,1,[240,234,230],41,8)
   else{g.box(x-.012,x+.012,y+.05,y+.135,z-.055,z+.055,[226,204,162],41);toNorth(g,z-.057,x-.012,x+.012,y+.08,y+.11,[198,30,38],41)}
  }
 }
 tray(-2.08,top+.012,.38,1);tray(-1.62,top+.012,.44,0);tray(-.86,top,.44,0)
 for(const [key,x]of [['mochi',-2.06],['date',-1.60]])toNorth(g,a+.05,x-.075,x+.075,top+.03,top+.142,full,37,region(key))
 // 奥の作業台と機械。写真の並びは東から軟らかい氷菓の機械、抽出器、豆挽き、エスプレッソ、紙杯、湯沸し、流し。
 const c=rear-.62,k=.90,z=c+.10
 g.box(w,-2.52,floor,k-.03,c+.02,rear-.01,[70,68,72],41);g.box(w,-2.52,k-.03,k,c,rear-.01,[34,32,35],41)
 for(const u of [-3.1,-3.72,-4.34,-4.96])g.box(u-.004,u+.004,.10,k-.05,c+.014,c+.02,black,41)
 g.box(-2.88,-2.56,k,1.70,z,rear-.06,[150,146,150],41);g.box(-2.86,-2.58,1.52,1.68,z-.006,z,[26,26,30],41);g.box(-2.78,-2.66,1.30,1.42,z-.09,z,[222,220,220],41)
 for(const u of [-3.06,-3.24]){g.box(u-.07,u+.07,k,1.42,z+.06,rear-.10,[30,30,34],41);g.box(u-.035,u+.035,1.28,1.36,z+.052,z+.06,[72,120,170],41);g.rod([u,k+.06,z+.02],.17,.05,1,[196,196,198],41,10)}
 g.box(-3.62,-3.46,k,1.32,z+.10,z+.32,[34,33,36],41);g.rod([-3.54,1.32,z+.21],.20,.075,1,[52,42,38],41,12);g.rod([-3.54,1.52,z+.21],.02,.085,1,black,41,12)
 g.box(-4.14,-3.74,k+.04,1.36,z+.04,z+.42,[146,142,146],3);g.box(-4.16,-3.72,k,k+.05,z-.02,z+.44,[26,26,30],41);g.box(-4.02,-3.86,1.27,1.34,z+.032,z+.04,[52,92,122],5)
 for(const u of [-4.04,-3.84])g.rod([u,1.13,z-.07],.12,.018,2,black,41,6);for(let i=0;i<4;i++)g.rod([-4.08+.095*i,1.36,z+.2],.10,.036,1,[222,212,204],41,8)
 for(const [u,h]of [[-4.30,.34],[-4.38,.30],[-4.46,.33]])g.rod([u,k,z+.16],h,.040,1,[226,206,200],41,10)
 g.rod([-4.68,k+.02,z+.2],.44,.105,1,[172,168,172],3,18);g.rod([-4.68,k+.46,z+.2],.03,.110,1,black,41,18);g.rod([-4.68,k+.09,z+.06],.05,.022,2,black,41,10)
 g.box(-5.26,-4.90,k-.002,k+.004,z+.02,z+.36,[120,118,122],3);g.rod([-5.08,k,z+.42],.24,.011,1,steel,3,8);g.rod([-5.08,k+.24,z+.27],.15,.010,2,steel,3,8)
 // 天井の二連の灯、格子、丸い拡声器、見張りの半球。
 for(const [u,d]of [[-2.45,-30.95],[-3.85,-30.85],[-4.85,-30.75],[-2.3,-32.6],[-1.0,-32.6],[-1.0,-33.9],[-2.3,-33.9]]){g.box(u-.12,u+.12,h-.006,h,d-.06,d+.06,black,41);for(const x of [-.06,.06])g.rod([u+x,h-.012,d],.008,.038,1,[255,246,228],5,10)}
 g.box(-4.0,-3.76,h-.008,h,-31.35,-31.17,white,41);for(let i=0;i<6;i++)g.box(-3.98,-3.78,h-.011,h-.007,-31.335+.027*i,-31.325+.027*i,[70,60,62],41)
 g.rod([-3.0,h-.012,-31.35],.012,.11,1,[226,220,222],41,18);g.rod([-2.3,h-.05,-31.0],.05,.045,1,[232,230,232],41,12)
}

const inside=(u,d,[l,r,a,b])=>u>=l&&u<=r&&d>=a&&d<=b
// 通れる範囲。壁・ガラス・鏡・画面から体の幅を残す。
const ways=[
 [.32,1.77,-2.02,13.5],[.76,1.33,-2.42,-1.86],[.27,1.82,-45.72,-2.36],[.76,1.33,-46.42,-45.68],
 [.27,1.82,-58.1,-46.36],[-4.95,.3,-51.4,-46.8],
 [1.8,2.75,-7.92,-5.58],[2.7,7.76,-20.85,-4.88],[4.58,6.12,-21.62,-20.8],
 [2.7,7.9,-40.74,-21.6],[1.8,2.75,-24.45,-22.58]
]
const shut=[[-.45,8.95,-58.7,6.35],[-.12,.34,3.8,12.6],[1.75,2.3,3.8,12.6],[-.3,2.4,-60.2,-58]]
// 玄関、扉、売店、注文口の前。外周は既存の塊の中を全て塞ぐ。
const sales=[[-6.15,-3.95,-34.68,-32.88],[-4.26,-3.86,-35.62,-34.6],[-5.34,-.40,-39.0,-35.38],[-2.76,-.40,-35.5,-32.62],[-3.14,-2.7,-35.5,-33.72]]
const mass=[[-6.40,0,-37.28,-34.97],[-5.79,0,-39.74,-37.28],[-3.56,0,-35,-32.2],[-5.71,0,-32.26,-30.01]]
function parlour(u,d){
 if(u>0||d< -39.8||d> -29.95)return
 for(const way of sales)if(inside(u,d,way)){
  const {counter:c}=shop
  if(d< -36&&Math.hypot(Math.max(0,Math.abs(u-c.u)-c.half),d-c.d)<c.r+.2)return false
  return shop.floor
 }
 for(const area of mass)if(inside(u,d,area))return false
 // 玄関の床の残り。看板の壁、開いた戸、受渡し口の棚の際。
 if(inside(u,d,[-5.71,-3.5,-34.98,-32.25]))return false
}
function footing(x,z,eye){
 const [u,d]=toLocal(x,z)
 if(u< -6.75||u>9||d< -60.2||d>13.6||Number.isFinite(eye)&&eye>4.6)return
 // 小室は会場の地面と同じ高さ。
 if(d> -20.2&&d< -18.1&&u< -.45){
  if(inside(u,d,[-4.32,-.75,-19.72,-18.55])||inside(u,d,[-5.4,-4.2,-19.38,-18.94]))return .012
  return u> -4.98?false:undefined
 }
 const sale=parlour(u,d)
 if(sale!==undefined)return sale
 for(const way of ways)if(inside(u,d,way)){
  if(d< -21.3&&u>1.9)for(const [a,b]of seats)if(Math.abs(u-a)<.56&&Math.abs(d-b)<.92)return false
  if(u<0&&d< -46)return .271+.0212*u
  return level(d)
 }
 for(const area of shut)if(inside(u,d,area))return false
}
export function installHall({meshes,light,mobile}){
 const base=meshes.find(m=>m.userData.label==='3-67-0'),y=base?.position.y||0
 if(!base)throw Error('S15 の建物が見つかりません')
 const eaves=meshes.find(m=>m.name==='S15 通路入口の透明庇')
 if(!open(base,eaves))throw Error('S15 の回廊の面が想定と異なります')
 const image=canvas=>{const t=new T.CanvasTexture(canvas);t.anisotropy=mobile?2:8;return t}
 const letters=image(lettering(mobile?.5:1)),etched=image(etching(mobile?.5:1))
 const make=()=>finishes(light,letters,etched)
 const hallway=batch(),clear=batch(),rooms=batch(),annex=batch(),haze=batch()
 corridor(hallway,clear);canopy(hallway,clear,eaves);crystal(rooms);cinema(rooms);beams(haze);links(annex)
 const sale=batch(),panes=batch()
 porch(sale,panes);store(sale,panes);bar(sale)
 const A=make(),B=make(),C=make(),D=make()
 C.clear.dispose()
 const parts=[hallway.mesh(A.solid,'水天井の回廊',y),rooms.mesh(B.solid,'発光壁と上映室',y),annex.mesh(C.solid,'ひろがる絆',y),clear.mesh(A.clear,'水膜とガラス',y),haze.mesh(B.clear,'映写の光',y),sale.mesh(D.solid,'売店と喫茶',y),panes.mesh(D.clear,'売店の硝子',y)]
 const inner=parts[1],shaft=parts[4],trade=parts[5],glazing=parts[6]
 inner.visible=shaft.visible=false
 meshes.push(...parts)
 return {
  floor:footing,
  // 二室は外から見えない。回廊か室内に入ったときだけ描く。
  update(camera){
   const p=camera.position,[u,d]=toLocal(p.x,p.z)
   inner.visible=u> -.6&&u<9&&d> -60&&d<14&&p.y<5.6
   shaft.visible=inner.visible&&u>room.west-1&&d> -42&&d<-3
   // 売店と喫茶は西の庭にだけ開く。回廊と東の二室からは見えない。
   trade.visible=glazing.visible=u<.1||p.y>6
  },
  dispose(){letters.dispose();etched.dispose()}
 }
}
