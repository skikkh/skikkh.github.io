// S15 オマーン館。南の斜路から水天井の回廊、発光壁の部屋、上映室を通り、回廊の北端から庭へ出る。
// 回廊の幅・勾配・両端の欄間は既存モデル、室内の寸法と順序は会期中の写真による。
import * as T from './lib/three.module.min.js'
import {print,board,lettering,etching} from './hall-s15-art.js'
import {finishes,pose,room} from './hall-s15-finish.js'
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
 const {index,attributes:{position:p,venue:v}}=base.geometry,I=index.array,found={壁:[],床:[],天井:[],屋根:[],欄間:[],庇:[]}
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1]||v&&v.getX(I[i])!==36)continue
  let key
  const y=[],u=[],d=[]
  for(let j=0;j<3;j++){const k=I[i+j],[a,b]=toLocal(p.getX(k),p.getZ(k));u.push(a);d.push(b);y.push(p.getY(k))}
  const lo=Math.min(...y),hi=Math.max(...y)
  if(lo>5.42&&hi<5.99&&Math.min(...u)>-.27&&Math.max(...u)<2.4&&Math.min(...d)>south-.02&&Math.max(...d)<8.39){found.庇.push(i);continue}
  if(Math.min(...u)<-.02||Math.max(...u)>width+.02||Math.min(...d)<north-.02||Math.max(...d)>south+.02)continue
  const long=Math.max(...d)-Math.min(...d)
  if(Math.min(...u)>width-.02){if(long>40&&hi<3.5)key='壁'}
  else if(Math.max(...u)<.02)continue
  else if(long>40){if(hi<.52)key='床';else if(lo>5.15&&hi<5.46)key='天井';else if(lo>5.78&&hi<5.99)key='屋根'}
  else if(long<.03&&lo>3.8)key='欄間'
  if(key)found[key].push(i)
 }
 if(found.壁.length!==2||found.床.length!==2||found.天井.length!==2||found.屋根.length!==2||found.欄間.length!==8||found.庇.length!==(eaves?6:18))return null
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

const inside=(u,d,[l,r,a,b])=>u>=l&&u<=r&&d>=a&&d<=b
// 通れる範囲。壁・ガラス・鏡・画面から体の幅を残す。
const ways=[
 [.32,1.77,-2.02,13.5],[.76,1.33,-2.42,-1.86],[.27,1.82,-45.72,-2.36],[.76,1.33,-46.42,-45.68],
 [.27,1.82,-58.1,-46.36],[-4.95,.3,-51.4,-46.8],
 [1.8,2.75,-7.92,-5.58],[2.7,7.76,-20.85,-4.88],[4.58,6.12,-21.62,-20.8],
 [2.7,7.9,-40.74,-21.6],[1.8,2.75,-24.45,-22.58]
]
const shut=[[-.45,8.95,-58.7,6.35],[-.12,.34,3.8,12.6],[1.75,2.3,3.8,12.6],[-.3,2.4,-60.2,-58]]
function footing(x,z,eye){
 const [u,d]=toLocal(x,z)
 if(u< -5.4||u>9||d< -60.2||d>13.6||Number.isFinite(eye)&&eye>4.6)return
 // 小室は会場の地面と同じ高さ。
 if(d> -20.2&&d< -18.1&&u< -.45){
  if(inside(u,d,[-4.32,-.75,-19.72,-18.55])||inside(u,d,[-5.4,-4.2,-19.38,-18.94]))return .012
  return u> -4.98?false:undefined
 }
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
 const A=make(),B=make(),C=make()
 C.clear.dispose()
 const parts=[hallway.mesh(A.solid,'水天井の回廊',y),rooms.mesh(B.solid,'発光壁と上映室',y),annex.mesh(C.solid,'ひろがる絆',y),clear.mesh(A.clear,'水膜とガラス',y),haze.mesh(B.clear,'映写の光',y)]
 const inner=parts[1],shaft=parts[4]
 inner.visible=shaft.visible=false
 meshes.push(...parts)
 return {
  floor:footing,
  // 二室は外から見えない。回廊か室内に入ったときだけ描く。
  update(camera){
   const p=camera.position,[u,d]=toLocal(p.x,p.z)
   inner.visible=u> -.6&&u<9&&d> -60&&d<14&&p.y<5.6
   shaft.visible=inner.visible&&u>room.west-1&&d> -42&&d<-3
  },
  dispose(){letters.dispose();etched.dispose()}
 }
}
