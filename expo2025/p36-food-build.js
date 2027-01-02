// 北欧館3階の立体。座標は [右u, 高さy, 奥w]。部品の作り方は既存の maker() を使う。
// 屋上の外形（床板・傘・棚屋根・厨房棟・側壁）は空からも見えるので、室内や家具とは別の組にする。
import * as T from './lib/three.module.min.js'
import {maker} from './hall-p36-build.js'
import {inner,room,F,G,deck,left,right,kitchen,windows,boards,pergola,posts,curtains,umbrellas,teak,bistro,facade,fold,bars,seats,ropes,tray,fence,shed,service,stand,cab,lobby} from './p36-food-plan.js'
import {at,size} from './p36-food-print.js'
const ply=0xdcb581,board=0x9d8b78,char=0x4c423b,black=0x222326,teakwood=0xc89a63,pine=0xb98450,moss=0x5a5c40,mossTop=0x868a6c,cloth=0xe9dcc4,steel=0x9a9ea2,white=0xf1efe9,grey=0x6f7173
const add=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]),sub=(a,b)=>add(a,b,-1),unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
// 既存の maker() に、丸い棒と布のなめらかな面の向き（bend）を足したもの。
function crafted(){
 const m=maker(),{rod,mesh,P}=m,bend=[]
 const put=(i,v)=>{const n=unit(v);bend[4*i]=n[0]*127;bend[4*i+1]=n[1]*127;bend[4*i+2]=n[2]*127;bend[4*i+3]=127}
 // 平らな木部だけ bend の負の w で長手方向を渡す。法線と陰の UV は変えない。
 const grain=(j,axis)=>{
  const [x,y,z]=unit(axis).map(v=>Math.round(127*v))
  for(let i=j;i<P.length/3;i++){
   bend[4*i]=x;bend[4*i+1]=y;bend[4*i+2]=z;bend[4*i+3]=-127
  }
 }
 m.timber=(a,b,width,height,col)=>{
  const j=P.length/3
  m.beam(a,b,width,height,col,8)
  grain(j,sub(b,a))
 }
 m.counter=(x0,x1,y0,y1,z0,z1,col)=>{
  const j=P.length/3
  m.box(x0,x1,y0,y1,z0,z1,col,8)
  grain(j,x1-x0>y1-y0?[1,0,0]:[0,1,0])
 }
 m.rod=(a,b,r,col=0x17181a,k=0,n=6,cap=true,R=r)=>{
  const j=P.length/3;rod(a,b,r,col,k,n,cap,R)
  const e=sub(b,a),l=Math.hypot(...e),rise=e.map(x=>x/l*(r-R)/l),from=r>=R?[a,0]:[b,1]
  for(let i=0;i<n;i++){const o=(j+2*i+from[1])*3,v=add(unit([P[o]-from[0][0],P[o+1]-from[0][1],-P[o+2]-from[0][2]]),rise);put(j+2*i,v);put(j+2*i+1,v)}
 }
 // 行ごとの点の並びから、縁を共有する一枚の布を作る。向きは隣の点との差から求める。
 m.sheet=(rows,col,k,folds)=>{
  const j=P.length/3,c=rows[0].length
  rows.forEach((row,a)=>row.forEach((v,b)=>{
   const x=sub(row[Math.min(c-1,b+1)],row[Math.max(0,b-1)]),y=sub(rows[Math.min(rows.length-1,a+1)][b],rows[Math.max(0,a-1)][b]);m.point(v,col,k);put(P.length/3-1,cross(x,y))
   // 幕の表側への出を格納。補間後も w > .5 なので従来の曲面法線が使える。
   if(folds)bend[4*(P.length/3-1)+3]=folds[a*c+b]
  }))
  for(let a=1;a<rows.length;a++)for(let b=1;b<c;b++){const q=j+a*c+b,p=q-c,same=(x,y)=>Math.hypot(...sub(x,y))<.0005;if(!same(rows[a-1][b-1],rows[a-1][b]))m.I.push(p-1,p,q);if(!same(rows[a][b-1],rows[a][b]))m.I.push(p-1,q,q-1)}
 }
 // 縦の軸まわりに断面 [半径,高さ] を回した形。
 m.turn=(u,y,w,profile,col,k,n)=>m.sheet(profile.map(([r,h])=>Array.from({length:n+1},(_,i)=>{const q=2*Math.PI*(i%n)/n;return [u+r*Math.cos(q),y+h,w+r*Math.sin(q)]})),col,k)
 m.mesh=(...a)=>{const o=mesh(...a),b=new Int8Array(P.length/3*4);for(let i=0;i<b.length;i++)b[i]=bend[i]||0;o.geometry.setAttribute('bend',new T.BufferAttribute(b,4,true));return o}
 return m
}
// 印刷面。turn のときは、横に組んだ文字を右へ90度回して上から下へ読む向きで貼る。
function plate(m,a,b,up,[x,y,w,h],k=6,col=0xffffff,turn=false){
 const l=x/size[0],r=(x+w)/size[0],t=1-y/size[1],d=1-(y+h)/size[1]
 m.quad(a,b,add(b,up),add(a,up),col,k,turn?[r,d,r,t,l,t,l,d]:[l,d,r,d,r,t,l,t])
}
// ---- 会場の外殻と既存の館内の、塞いでいる面だけを外す ----
const gone=(I,test)=>{let n=0;for(let j=0;j<I.length;j+=3)if(I[j]!==I[j+1]&&test(I[j],I[j+1],I[j+2])){I[j+1]=I[j+2]=I[j];n++}return n}
// 実測の外殻では傘・棚屋根・厨房が中の詰まった柱なので、同じ位置に作り直す分を外す。背面の壁（別の専用処理）と床、屋根は残す。
export function openShell(base,localAt){
 const {index,attributes:{position:p,venue}}=base.geometry,at=v=>{const [u,w]=localAt(p.getX(v),p.getZ(v));return [u,p.getY(v),w]}
 const count={傘:0,棚屋根:0,厨房:0,小屋:0,南面:0}
 const flat=(a,b,i,v,e)=>b[i]-a[i]<.04&&Math.abs(a[i]-v)<e
 gone(index.array,(i,j,k)=>{
  if(venue.getX(i)!==73)return false
  const low=p.getY(i),q0=at(i);if(low<8.8||q0[0]<-7||q0[0]>13.2||q0[2]<17||q0[2]>28.9)return false
  const v=[q0,at(j),at(k)],a=[0,1,2].map(n=>Math.min(...v.map(q=>q[n]))),b=[0,1,2].map(n=>Math.max(...v.map(q=>q[n])))
  if(a[1]<8.8||b[1]<8.9)return false
  const put=name=>{count[name]++;return true}
  if(b[1]<11.26)for(const [u,w,,r] of umbrellas)if(a[0]>u-r-.05&&b[0]<u+r+.05&&a[2]>w-r-.05&&b[2]<w+r+.05)return put('傘')
  if(a[2]>17.45&&b[2]<21.75&&a[0]>-1.7&&b[0]<9.4&&b[1]<11.9)return put('棚屋根')
  if(flat(a,b,2,24.96,.05)&&a[0]>-2.1&&b[0]<8.5&&b[1]<11.9)return put('厨房')
  if(b[1]-a[1]>2.5&&(flat(a,b,0,-1.95,.05)||flat(a,b,0,8.4,.05))&&a[2]>24.9)return put('厨房')
  if(b[0]<-1.9&&a[0]>-5&&(flat(a,b,2,25.5,.03)||flat(a,b,2,27.91,.03)||flat(a,b,0,-4.92,.03)&&b[1]-a[1]>2.3))return put('小屋')
  if(flat(a,b,2,deck.w0,.05))return put('南面')
  return false
 })
 if(Object.values(count).some(n=>n))index.needsUpdate=true
 return count
}
// 既存の館内（まだ mesh にする前の部材）から、3階の左を塞ぐ壁、昇降機と小部屋の扉の位置の壁、扉に重なる案内だけを外し、2階と階段から見える壁を戻す。
export function openHall(solid){
 const {P,I}=solid,v=i=>[P[3*i],P[3*i+1],-P[3*i+2]],same=(a,b)=>Math.abs(a-b)<.0015
 const box=(a,b,c,d,e,f)=>gone(I,(i,j,k)=>[i,j,k].every(n=>{const [u,y,w]=v(n);return (same(u,a)||same(u,b))&&(same(y,c)||same(y,d))&&(same(w,e)||same(w,f))}))
 const within=(a,b,c,d,e,f)=>gone(I,(i,j,k)=>[i,j,k].every(n=>{const [u,y,w]=v(n);return u>a&&u<b&&y>c&&y<d&&w>e&&w<f}))
 const count={左の壁:box(4.62,4.76,2.72,13.6,.36,2.54),昇降路の前:box(4.76,7.7,2.72,13.62,2.42,2.54),芯壁:box(7.56,7.86,G,13.4,5.4,9.4),旧い扉の線:within(7.859,7.94,G-.01,2.14,6.5,8),扉に重なる案内:within(5.6,6.3,F+.9,F+3.5,2.4,2.42)}
 let n=0;for(let j=0;j<I.length;j+=3)if(I[j]!==I[j+1]){I[n]=I[j];I[n+1]=I[j+1];I[n+2]=I[j+2];n+=3}
 I.length=n
 // 外した壁のうち、残すべき所を同じ部材の組へ戻す。2階の廊下の左端と昇降路の前は3階の床の下まで、芯壁は扉口だけを開ける。
 const {door0,door1,lintel}=lobby
 solid.box(4.62,4.76,2.72,F-.3,.36,2.54);solid.box(4.76,7.7,2.72,F-.03,2.42,2.54)
 solid.box(7.56,7.86,G,13.4,5.4,door0);solid.box(7.56,7.86,G,13.4,door1,9.4);solid.box(7.56,7.86,lintel,13.4,door0,door1)
 return count
}
// ---- 家具 ----
const place=(u,w,q)=>{const c=Math.cos(q),s=Math.sin(q);return (a,b,y)=>[u+a*c+b*s,y,w-a*s+b*c]}
function lampAt(m,u,y,w,mobile){// きのこ形。台、軸、丸い笠、笠の内の明るい面。
 const n=mobile?10:20,dome=mobile?[0,40,90]:[0,18,38,60,90]
 m.rod([u,y,w],[u,y+.012,w],.05,0xe9e2d4,14,n);m.rod([u,y+.012,w],[u,y+.13,w],.036,0xfff1d6,14,n,false)
 m.turn(u,y+.128,w,[[.111,-.010],...dome.map(d=>[.115*Math.cos(d*Math.PI/180),.082*Math.sin(d*Math.PI/180)])],0xe9e2d4,14,n)
 m.rod([u,y+.122,w],[u,y+.124,w],.108,0xfff1d6,14,n)
}
function tableWood(m,[u,w,,,lit,h=.46,t=0],mobile){
 const p=place(u,w,-t),bar=(a,b,x,k)=>m.timber(a,b,x,k,teakwood),y=F+.74,n=mobile?0:Math.round(h/.051),g=(2*h-.06)/(n||1)
 for(const a of [-1,1])for(const b of [-1,1])bar(p(a*(h-.035),b*(h-.035),F),p(a*(h-.035),b*(h-.035),y-.03),.07,.07)
 for(const s of [-1,1]){bar(p(-h,s*(h-.012),y-.052),p(h,s*(h-.012),y-.052),.028,.096);bar(p(s*(h-.012),-h,y-.052),p(s*(h-.012),h,y-.052),.028,.096)}
 if(n)for(let i=0;i<n;i++){const b=-h+.03+g*(i+.5);bar(p(-h+.028,b,y-.012),p(h-.028,b,y-.012),g-.0076,.024)}
 else bar(p(-h+.02,0,y-.012),p(h-.02,0,y-.012),2*h-.04,.024)
 if(lit)lampAt(m,u,y,w,mobile)
}
function chairWood(m,u,w,q,mobile){
 const p=place(u,w,q),bar=(a,b,x,h,col=teakwood)=>m.timber(a,b,x,h,col)
 for(const a of [-.2,.2]){
  bar(p(a,.2,F),p(a,.2,F+.43),.036,.036);bar(p(a,-.19,F),p(a,-.21,F+.44),.036,.036);bar(p(a,-.21,F+.44),p(a,-.29,F+.80),.036,.036)
  bar(p(a,-.2,F+.40),p(a,.2,F+.40),.022,.05)
 }
 const n=mobile?2:5
 for(let i=0;i<n;i++){const b=-.17+.36*(i+.5)/n;bar(p(-.215,b,F+.44),p(.215,b,F+.44),.36/n-.012,.018)}
 for(const [y,b,h] of [[.56,-.232,.045],[.67,-.256,.045],[.775,-.279,.06]])bar(p(-.21,b,F+y),p(.21,b,F+y),.018,h)
}
function chairGreen(m,u,w,q,high,mobile){
 const p=place(u,w,q),t=high?.74:.44,n=mobile?4:7,r=.011,bar=(a,b,k=r)=>m.rod(a,b,k,moss,0,mobile?4:6,false)
 for(const a of [-.22,.22]){bar(p(a,.22,F),p(a*.92,.2,F+t));bar(p(a*.92,.2,F+t),p(a*.92,-.2,F+t-.02));bar(p(a,-.27,F),p(a*.92,-.2,F+t-.02));bar(p(a*.92,-.2,F+t-.02),p(a*.92,-.29,F+t+(high?.24:.36)))}
 for(let i=0;i<n;i++){const b=.19-.37*i/(n-1);m.beam(p(-.21,b,F+t+.006),p(.21,b,F+t+.006),.03,.012,moss,0)}
 for(let i=0;i<n-1;i++){const f=(i+1)/n,h=(high?.24:.36)*(f+.1);m.beam(p(-.205,-.2-.09*(f+.1),F+t+h),p(.205,-.2-.09*(f+.1),F+t+h),.012,.03,moss,0)}
 if(high)bar(p(-.215,.21,F+.3),p(.215,.21,F+.3))
}
function coneTable(m,u,w,h,col,n,square,r){
 m.rod([u,F+.004,w],[u,F+.40,w],.165,col,0,n,true,.05);m.rod([u,F+.40,w],[u,F+h-.01,w],.045,col,0,n,false)
 if(square)m.box(u-square,u+square,F+h-.014,F+h,w-square,w+square,col===moss?mossTop:col,0)
 else m.rod([u,F+h-.02,w],[u,F+h,w],r,col===moss?mossTop:col,0,n*2)
}
function folding(m,[u,w,list],lit,mobile){
 const y=F+fold.high,h=fold.half,n=mobile?3:7,along=list==='lr'
 for(let i=0;i<n;i++){const a=-h+2*h*(i+.5)/n;along?m.box(u-h,u+h,y-.018,y,w+a-h/n+.006,w+a+h/n-.006,pine,8):m.box(u+a-h/n+.006,u+a+h/n-.006,y-.018,y,w-h,w+h,pine,8)}
 for(const s of [-1,1])for(const e of [-1,1])along?m.rod([u+e*.24,F,w+s*.25],[u-e*.2,y-.02,w+s*.25],.009,black,0,4,false):m.rod([u+s*.25,F,w+e*.24],[u+s*.25,y-.02,w-e*.2],.009,black,0,4,false)
 for(const s of [-1,1])along?m.rod([u+s*.24,F+.01,w-.25],[u+s*.24,F+.01,w+.25],.008,black,0,4,false):m.rod([u-.25,F+.01,w+s*.24],[u+.25,F+.01,w+s*.24],.008,black,0,4,false)
 if(lit)lampAt(m,u,y,w,mobile)
}
function chairFold(m,u,w,q,mobile){
 const p=place(u,w,q),leg=(a,b)=>m.rod(a,b,.009,black,0,4,false),n=mobile?2:5
 for(const a of [-.23,.23]){leg(p(a,.2,F),p(a,-.2,F+.80));leg(p(a,-.22,F),p(a,.17,F+.45))}
 for(const [b,y] of [[.2,.01],[-.22,.01]])leg(p(-.23,b,F+y),p(.23,b,F+y))
 for(let i=0;i<n;i++){const b=-.15+.34*(i+.5)/n;m.beam(p(-.24,b,F+.455),p(.24,b,F+.455),.34/n-.012,.014,pine,8)}
 for(const y of [.63,.75])m.beam(p(-.24,-.2+(.8-y)*.5+.008,F+y),p(.24,-.2+(.8-y)*.5+.008,F+y),.014,.06,pine,8)
}
// ---- 屋上の外形 ----
function umbrella(m,[u,w,deg,r],mobile){
 const q=deg*Math.PI/180,top=F+2.6,rim=F+2.02,grey36=0x6d675e
 const at=(a,f,y)=>[u+r*f*Math.cos(q+a),y,w+r*f*Math.sin(q+a)],n=mobile?2:5,c=mobile?2:4
 for(let i=0;i<6;i++){// 骨と骨の間の布は、中ほどが少したるみ、縁が内へ弧を描く
  const a=i*Math.PI/3,p=at(a,1,rim),o=at(a+Math.PI/3,1,rim),rows=[]
  for(let j=0;j<=n;j++){const f=.03+.97*j/n,row=[];for(let k=0;k<=c;k++){const s=k/c,sag=4*s*(1-s),v=add(p,sub(o,p),s),e=f*(1-.013*sag);row.push([u+(v[0]-u)*e,top+(rim-top)*f-.035*Math.sin(Math.PI*f)*sag+.03*f*sag,w+(v[2]-w)*e])}rows.push(row)}
  m.sheet(rows,cloth,15)
  m.beam(add(at(a,.02,top),[0,-.03,0]),add(at(a,.99,rim),[0,-.012,0]),.02,.024,grey36,0)
  m.beam([u,F+2.08,w],add(at(a,.5,top+(rim-top)*.5),[0,-.03,0]),.014,.018,grey36,0)
 }
 m.rod([u,F+.05,w],[u,top+.05,w],.021,grey36,0,8);m.rod([u,F+2.03,w],[u,F+2.13,w],.034,grey36,0,8);m.rod([u,F+1.44,w],[u,F+1.5,w],.027,grey36,0,8)
 m.rod([u,F,w],[u,F+.05,w],.27,0x3b3c3e,0,mobile?8:16);m.rod([u,F+.05,w],[u,F+.24,w],.032,0x3b3c3e,0,8)
}
// 柱の脇に束ねた幕。s は柱から離れる向き、d は布の厚みの向き。
function curtain(m,u,w,[a,b,most,open],mobile){
 const n=mobile?9:21,rows=[...(open?[[2.70,.84,.05],[2.35,.83,.055],[1.95,.81,.06],[1.6,.62,.058],[1.36,.34,.055],[1.18,.13,.05]]:[[2.70,.52,.05],[2.35,.47,.055],[2.0,.40,.06],[1.6,.27,.058],[1.18,.13,.05]]),[1.08,.12,.05],[.62,.25,.07],[.05,.30,.07]]
 // ひだは4つ。上端の幅から帯の所で寄り、下でまた広がる。
 const folds=[],levels=mobile&&!open?rows.filter((_,i)=>i!==1&&i!==3):rows
 m.sheet(levels.map(([y,l,d])=>Array.from({length:n},(_,i)=>{
  const f=i/(n-1),s=.05+Math.min(l,most)*f
  const wave=Math.cos(8*Math.PI*f+.35*Math.sin(y*2.1)),t=d*wave*(.80+.20*Math.sin(i*2.3+y))
  folds.push(96+Math.round(30*(b*b-a*a)*wave))
  return [u+a*s+b*t,F+y,w+b*s+a*t]
 })),cloth,9,folds)
 m.beam([u+a*.03,F+1.13,w+b*.03],[u+a*.2,F+1.13,w+b*.2],.13,.035,0xd9cbb0,9)
}
function shade(m,mobile){
 const {box,quad}=m,{w0,w1,top,bays}=pergola
 for(const [a,b] of bays){
  for(const u of [a,b])box(u-(u===b?.14:0),u+(u===b?0:.14),top-.22,top,w0,w1,black,0)
  for(const w of [w0,w1])box(a+.14,b-.14,top-.22,top,w-(w===w1?.14:0),w+(w===w1?0:.14),black,0)
  // 羽板。閉じた状態で、少し傾けて端を重ねる。
  for(let i=0,n=24,s=(w1-w0-.28)/n;i<n;i++){const z=w0+.14+s*i,e=z+s*1.06;quad([a+.14,top-.075,z],[b-.14,top-.075,z],[b-.14,top-.115,e],[a+.14,top-.115,e],0x3a3733,11);quad([a+.14,top-.115,e],[b-.14,top-.115,e],[b-.14,top-.074,e],[a+.14,top-.074,e],0x3a3733,11)}
 }
 for(const [u,w,...c] of curtains)curtain(m,u,w,c,mobile)
 for(const [u,w] of posts){
  box(u-.06,u+.06,F,top-.2,w-.06,w+.06,black,0);box(u-.13,u+.13,F,F+.2,w-.13,w+.13,0x202124,0)
 }
}
// 厨房棟。屋根と背面は会場の外殻を残し、壁・注文口・軒下を作り直す。
function kitchenFace(m,g,mobile){
 const {box,quad,rod}=m,{u0,u1,front:w,back,eave,r0,r1,low,high,shelf}=kitchen,[[a0,a1,a2],[b0,b1,b2,b3]]=windows
 const sill=F+.95,head=F+2.42
 box(u0,u1,F,F+.86,w,w+.1,char,16)
 for(const [a,b] of [[u0,a0-.06],[a1,b0],[b1,u1]])box(a,b,F+.86,F+2.95,w,w+.1,char,16)
 for(const [a,b] of [[a0-.06,a1],[b0,b1]]){
  box(a,b,F+.86,sill-.04,w,w+.1,char,16);m.counter(a-.02,b+.02,sill-.04,sill,shelf,w+.3,0xc7a06a);m.counter(a-.02,b+.02,sill-.13,sill-.04,shelf+.02,shelf+.05,0xc7a06a)
  box(a,b,head,F+2.95,w-.012,w+.1,ply,1)
 }
 box(a1-.25,a1,sill,head,w-.02,w+.1,ply,1);m.counter(b0-.03,b0+.03,sill,head,w-.02,w+.1,0xc7a06a);m.counter(a0-.06,a0,sill,head,w-.02,w+.1,0xc7a06a);m.counter(b1-.03,b1+.03,sill,head,w-.02,w+.1,0xc7a06a)
 // 黒い枠。左の引違いは注文の側（左半分）が開き、右は閉じている。
 const frame=(a,b,z)=>{for(const u of [a,b])box(u-.022,u+.022,sill,head,z-.02,z+.02,black,0);for(const y of [sill,head])box(a,b,y-.02,y+.02,z-.02,z+.02,black,0)}
 frame(a2,a1-.25,w+.05);frame(a2+.34,a1-.25,w+.09)
 for(const [a,b] of [[b0+.03,b2],[b2,b3],[b3,b1-.03]])frame(a,b,w+.05)
 g.quad([a2,sill,w+.05],[a1-.25,sill,w+.05],[a1-.25,head,w+.05],[a2,head,w+.05],0xffffff,5);g.quad([b0,sill,w+.05],[b1,sill,w+.05],[b1,head,w+.05],[b0,head,w+.05],0xffffff,5)
 // 壁の品書きと店名板、注文口の白い札。右の札は文字が読めないので無地。
 const sign=(a,b,y0,y1,z,r,k=6)=>{box(a,b,y0,y1,z,w,0xe9e6df,0);plate(m,[a,y0,z-.004],[b,y0,z-.004],[0,y1-y0,0],r,k)}
 sign(...boards.left,boards.low,boards.high,w-.03,at.boardLeft);sign(...boards.right,boards.low,boards.high,w-.03,at.boardRight)
 {const [a,b]=boards.logo,h=(b-a)*330/400;box(a,b,boards.low,boards.high,w-.03,w,0x191a1c,0);plate(m,[a,F+1.17,w-.034],[b,F+1.17,w-.034],[0,h,0],at.logo)}
 plate(m,[.3,F+2.5,25.3],[1.6,F+2.5,25.3],[0,.312,0],at.order);box(.3,1.6,F+2.5,F+2.812,25.304,25.32,white,0)
 box(4.8,6.1,F+2.5,F+2.812,25.3,25.32,white,0)
 // 軒。黒い格子の屋根裏、段々に突き出した梁、軒先の投光器。
 quad([r0,low-.01,eave],[r1,low-.01,eave],[r1,low-.01,w],[r0,low-.01,w],char,18);box(r0,r1,low-.02,high+.015,eave-.03,eave,char,3)
 for(let u=u0+.12;u<u1;u+=1.04){box(u-.06,u+.06,F+2.66,low-.02,25.25,w,char,3);box(u-.06,u+.06,F+2.42,F+2.66,25.72,w,char,3)}
 for(const z of [24.78,25.5])box(r0,r1,low-.12,low-.02,z-.03,z+.03,char,3)
 for(let i=0;i<9;i++){const u=r0+.75+i*1.28;rod([u,low-.06,eave+.05],[u,low-.17,eave+.12],.036,black,0,mobile?6:10);rod([u,low-.172,eave+.121],[u,low-.176,eave+.124],.028,0xffdfae,4,mobile?6:10)}
 for(const u of [u0,u1])quad([u,F,w+.1],[u,F,back],[u,low,back],[u,low,w+.1],char,3)
 // 左の塀と、返却台の上の小さな屋根の柱。
 box(fence.u0,fence.u1,F,fence.high,fence.w,fence.w+.05,0x5d4a39,16)
 for(const u of [-5.9,-4.62,-3.3])box(u-.05,u+.05,F,fence.high,fence.w+.05,fence.w+.15,char,3)
 const pent=u=>Math.min(low,11.23+(u+4.92)*.3825)-.012
 for(const [u,z] of [...shed,[-4.86,27.85],[-2.12,27.85]])box(u-.055,u+.055,F,pent(u),z-.055,z+.055,0x3a322b,3)
 quad([-4.92,pent(-4.92),25.5],[-3.35,pent(-3.35),25.5],[-3.35,pent(-3.35),27.91],[-4.92,pent(-4.92),27.91],char,3);quad([-3.35,pent(-3.35),25.5],[r0,low-.012,25.5],[r0,low-.012,27.91],[-3.35,pent(-3.35),27.91],char,3);quad([r0,low-.012,w],[u0,low-.012,w],[u0,low-.012,27.91],[r0,low-.012,27.91],char,3)
}
function southWall(m){
 // 屋根の下と屋上の境。左の通路だけが開く。右の外周は側壁の傾きに合わせる。
 const w=deck.w0,v=[[inner,F],[12.5,F],[11.66,11.39],[11.72,12.7],[inner,12.7]]
 for(const z of [w,w-.12])for(let i=1;i<v.length-1;i++)m.tri([...v[0],z],[...v[i],z],[...v[i+1],z],char,3)
 m.quad([inner,F,w-.12],[inner,F,w],[inner,12.7,w],[inner,12.7,w-.12],char,3)
 m.box(-5.3,inner,12.08,12.7,w-.12,w,char,3)
}
// ---- 屋上の床と厨房の中 ----
function terrace(m,g,mobile){
 const {box,quad,rod}=m
 quad([deck.u0,F,deck.w0-.12],[deck.u1,F,deck.w0-.12],[deck.u1,F,deck.w1],[deck.u0,F,deck.w1],board,2)
 for(const t of teak)tableWood(m,t,mobile)
 bistro.forEach((t,i)=>folding(m,t,i===1,mobile))
 for(const [k,u,w,q] of seats){if(w<deck.w0)continue;k==='teak'?chairWood(m,u,w,q,mobile):chairFold(m,u,w,q,mobile)}
 const post=([u,w])=>{rod([u,F,w],[u,F+.018,w],.165,black,0,mobile?8:16);rod([u,F,w],[u,F+.94,w],.026,black,0,8);rod([u,F+.80,w],[u,F+.95,w],.034,black,0,8)}
 const belt=(list)=>{list.forEach(post);for(let i=1;i<list.length;i++){const [a,b]=list[i-1],[c,d]=list[i];m.beam([a,F+.865,b],[c,F+.865,d],.004,.048,0x262a33,0)}}
 belt(ropes);belt(service)
 {// 食器とごみの返却台。背板の丸い印は色だけ。
  const {u0,u1,w0,w1}=tray,n=3
  for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n;const c=a+.07,d=b-.07,skin=0xa6a59f
   // 投入口は奥行きのある穴。まわりの板と、奥の暗い面。
   box(a+.006,b-.006,F+.06,F+.62,w0,w1,skin,0);box(a+.006,b-.006,F+.80,F+.93,w0,w1,skin,0);box(a+.006,c,F+.62,F+.80,w0,w1,skin,0);box(d,b-.006,F+.62,F+.80,w0,w1,skin,0);quad([c,F+.62,w0+.2],[d,F+.62,w0+.2],[d,F+.80,w0+.2],[c,F+.80,w0+.2],0x17181a,0);box(a+.006,b-.006,F,F+.06,w0+.03,w1,0x3a3b3d,0)
   rod([(a+b)/2,F+1.24,w1-.046],[(a+b)/2,F+1.24,w1-.05],.125,0xe8b830,0,mobile?10:20)}
  box(u0,u1,F+.93,F+.955,w0-.02,w1,0xb9b8b2,17);box(u0,u1,F+.955,F+1.5,w1-.044,w1,0xd9d6cc,0)
 }
 {// 注文口の左の小さな立札。文面は読めないので行の濃淡だけ。
  plate(m,[-.56,F+.78,25.79],[-.24,F+.78,25.79],[0,.44,.03],at.note);box(-.57,-.23,F+.75,F+1.24,25.83,25.85,0x8b6a42,8);for(const u of [-.55,-.25])box(u-.012,u+.012,F,F+.78,25.82,25.85,black,0)
 }
 {// 飲み物の表。8月9日撮影の北訪06 で、注文口の台に置かれていたもの。
  const u=1.02,w=25.98,y=F+.95;plate(m,[u-.105,y+.004,w-.05],[u+.105,y+.004,w-.05],[0,.285,.085],at.drink);m.quad([u-.108,y+.002,w-.040],[u+.108,y+.002,w-.040],[u+.108,y+.29,w+.046],[u-.108,y+.29,w+.046],0xd8dadd,0)
 }
 // 厨房の中。窓越しに見える範囲だけの概形。白い壁、奥の作業台と棚、食器。
 const {u0,u1,front,back,low}=kitchen,a=u0+.05,b=u1-.05,w0=front+.1,w1=back-.12,y0=F+.012,y1=low-.03,wall=0xe4e6e4
 quad([a,y0,w0],[b,y0,w0],[b,y0,w1],[a,y0,w1],0x8d9192,12);quad([a,y1,w0],[b,y1,w0],[b,y1,w1],[a,y1,w1],0xeceeec,12);quad([a,y0,w1],[b,y0,w1],[b,y1,w1],[a,y1,w1],wall,12)
 for(const u of [a,b,3.3])quad([u,y0,w0],[u,y0,w1],[u,y1,w1],[u,y1,w0],wall,12)
 for(const [c,d] of [[a+.05,3.2],[3.4,b-.05]]){box(c,d,F+.86,F+.9,w1-.68,w1-.01,0xb4b8ba,12);box(c,d,F+.1,F+.86,w1-.62,w1-.01,0x858a8d,12);for(const y of [1.42,1.8])box(c+.2,d-.2,F+y,F+y+.025,w1-.36,w1-.01,0xa9adaf,12);quad([c+.4,y1-.01,w0+.7],[d-.4,y1-.01,w0+.7],[d-.4,y1-.01,w0+.95],[c+.4,y1-.01,w0+.95],0xffffff,4)}
 box(a+.02,a+.8,y0,F+1.95,w1-.75,w1-.02,0xc3c7c9,12);rod([a+.72,F+.9,w1-.78],[a+.72,F+1.3,w1-.78],.012,0x5a5d60,12,6)
 let seed=77;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const count=mobile?12:30
 for(let i=0;i<count;i++){// 重ねた皿・器・瓶
  const right=i%2,u=right?3.8+4.1*((i>>1)+rnd()*.5)/(count/2):.1+2.8*((i>>1)+rnd()*.5)/(count/2),y=F+[.9,1.445,1.825][i%3],w=w1-.2-(i%3?0:.18*rnd()),t=i%5
  t===0?rod([u,y,w],[u,y+.17,w],.10,0x34383b,12,10):t===1?rod([u,y,w],[u,y+.10,w],.085,0xf0efe9,12,10):t===2?rod([u,y,w],[u,y+.24,w],.035,[0x3f5a39,0x6b3f22,0xb9c4c6][i%3],12,8,true,.018):t===3?rod([u,y,w],[u,y+.12,w],.06,0xcfd2d2,12,10,true,.085):box(u-.1,u+.1,y,y+.16,w-.09,w+.09,[0xb98a55,0xd9d5ca,0x4a5a63][i%3],12)
 }
 box(5.1,5.9,F+.9,F+1.36,w1-.6,w1-.2,0x3a3e42,12);box(4.05,6.85,F+.86,F+.9,w0+.02,w0+.5,0xb4b8ba,12);box(4.05,6.85,F+.05,F+.86,w0+.02,w0+.06,0x858a8d,12);box(-.3,2.6,F+.5,F+.86,w0+.24,w0+.28,0x858a8d,12)
 // レジ。画面は無地。
 m.beam([1.55,F+.98,w0+.28],[1.55,F+1.2,w0+.36],.26,.012,0x2a2d30,12);box(1.5,1.6,F+.95,F+1.02,w0+.28,w0+.38,0x2a2d30,12)
}
// ---- 屋根の下の回廊 ----
function aisle(m,g,mobile){
 const {box,quad,rod,beam}=m,step=mobile?.62:.31,B0=12.06
 const wall=y=>y<B0?left(y)+.03:-5.0+(y-B0)*1.25
 const plane=(a,b,c,d,y=F)=>{const n=Math.ceil((b-a)/step),l=Math.ceil((d-c)/step),j=m.P.length/3
  for(let k=0;k<=l;k++)for(let i=0;i<=n;i++)m.point([a+(b-a)*i/n,y,c+(d-c)*k/l],board,2)
  for(let k=0;k<l;k++)for(let i=0;i<n;i++){const p=j+k*(n+1)+i,q=p+n+1;m.I.push(p,p+1,q+1,p,q+1,q)}}
 plane(-6.2,4.76,.36,2.42);plane(-6.2,room.u0,2.42,room.back);plane(room.u0,room.core,2.42,room.w);plane(-6.2,inner,room.back,deck.w0-.12)
 for(const [a,b,c,d] of [[-6.24,4.728,.36,2.42],[-6.24,room.u0,2.42,room.back],[room.u0,room.core,2.42,room.w+.32],[-6.24,inner,room.back,deck.w0-.12]])box(a,b,F-.3,F-.012,c,d,char,3)
 // 階段の口まで続く床板。既存の3階の床の上へ薄く張る。
 plane(4.76,12.27,.36,2.42,F+.006);plane(7.7,12.27,2.42,3.74,F+.006)
 // 正面の横材を裏から見る。割付は階段側と同じ高さで続ける。
 for(let i=0;i<55;i++){
  const y=2.72+i*.2;if(y<F-.1||y>13.55)continue
  const a=wall(Math.max(F,y)),slit=y>9.2&&y<12.2
  quad([a,y,.3],[4.7,y,.3],[4.7,y+(slit?.12:.195),.36],[a,y+(slit?.12:.195),.36],char,3);if(slit)quad([a,y+.12,.27],[4.7,y+.12,.27],[4.7,y+.2,.27],[a,y+.2,.27],0xffffff,10)
 }
 for(const u of [-2.37,-.45,1.39,3.24])box(u-.14,u+.14,F,13.55,.36,.6,0x3c332d,3)
 // 左の側壁。20cm幅の板を、床から1.2〜4.0mだけ約0.32m間隔に離して張り、8段の大きな隙間から外が見える（北席03と北訪03で同じ高さ）。
 const end=deck.w0-.12,roofAt=w=>w<9.94?13.55:w<12.28?13.25:w<14.64?12.55:12.08,far=y=>y<12.0?end:y<12.5?14.64:y<13.2?12.28:9.94
 const gaps=[[.985,.03],[1.215,.07],...[0,1,2,3,4,5,6].map(i=>[1.465+.316*i,.11]),[3.677,.07],[3.96,.04]].map(([y,h])=>[F+y-h/2,F+y+h/2]),laps=[]
 for(let y=F-.05;y<F+.9;y+=.2)laps.push([y,Math.min(y+.196,gaps[0][0])]);laps[laps.length-1][1]=gaps[0][0]
 gaps.forEach(([,y],i)=>i<gaps.length-1&&laps.push([y,gaps[i+1][0]]));for(let y=gaps[gaps.length-1][1];y<13.45;y+=.2)laps.push([y,Math.min(y+.196,13.55)])
 for(const [a,b] of laps){const c=far(a);quad([wall(a),a,.36],[wall(a),a,c],[wall(b)+.03,b,c],[wall(b)+.03,b,.36],char,3)}
 for(const [a,b] of gaps)quad([wall(a)-.02,a,.36],[wall(a)-.02,a,end],[wall(b)-.02,b,end],[wall(b)-.02,b,.36],0xffffff,10)
 const frames=[.5,2.96,5.22,7.58,9.94,12.28,14.64,16.82]
 for(const w of frames){const r=roofAt(w+.1),c=w===2.96?0x6e5e53:0x3c332d;beam([left(F)+.21,F,w],[left(B0)+.21,B0,w],.27,.40,c,3);if(r>12.2)beam([left(B0)+.21,B0,w],[-5.0+(r-B0)*1.25+.16,r,w],.27,.40,c,3)}
 // 前から2本目の枠だけは、暗い芯の両脇に木色の板が付いた太い1本（北席03 の x417〜444、床まで同じ幅）。
 for(const s of [-1,1])beam([left(F)+.20,F,2.96+s*.248],[left(B0)+.20,B0,2.96+s*.248],.225,.36,0x9e846c,3)
 // 枠の間を結ぶ細い引張材。
 for(let i=1;i<5;i++){const a=frames[i-1]+.14,b=frames[i]-.14,c=(a+b)/2;for(const [p,q] of [[a,c],[b,c]])rod([wall(12)+.06,12,p],[wall(10.1)+.06,10.1,q],.012,black,0,5,false)}
 // 天井は屋根の段に沿う黒い板。
 for(const [a,b] of [[.3,9.94],[9.94,12.28],[12.28,14.64],[14.64,end]]){const y=roofAt((a+b)/2);if(a<room.back)quad([wall(y),y,a],[4.76,y,a],[4.76,y,Math.min(b,room.back)],[wall(y),y,Math.min(b,room.back)],char,3);if(b>room.back)quad([wall(y),y,Math.max(a,room.back)],[inner,y,Math.max(a,room.back)],[inner,y,b],[wall(y),y,b],char,3)
  if(b<end){const z=roofAt(b+.1);quad([wall(z)-.1,z,b],[inner,z,b],[inner,y,b],[wall(y),y,b],char,3)}}
 // 奥の壁。左から、奥まった案内の合板、VIP の部屋の硝子（w=2.77）、手前へ出た昇降機の壁（w=2.42）。
 const b=2.54,top=13.6,f=room.back,s=room.w,{u0,u1,core}=room
 quad([inner,F,f],[inner,F,end],[inner,12.08,end],[inner,12.08,f],ply,1);quad([inner,12.08,f],[inner,12.08,14.64],[inner,13.6,9.94],[inner,13.6,f],ply,1)
 box(inner,u0,F,top,f,f+.12,ply,1);box(u0,u0+.1,F,top,s+.1,f,ply,1);box(u0,core,11.75,top,s,s+.12,ply,1);box(u1,core,F,11.75,s,s+.12,ply,1);box(core,core+.1,F,top,b,s+.12,ply,1)
 box(core,cab.door0-.04,F,top,2.42,b,ply,1);box(cab.door1+.04,7.7,F,top,2.42,b,ply,1);box(cab.door0-.04,cab.door1+.04,F+2.14,top,2.42,b,ply,1)
 // 硝子は白い膜の2枚。間の枠は二重で、細い隙間から光が漏れる。
 for(const [a,c,col] of [[u0-.02,u0+.1,black],[1.83,1.95,black],[2.02,2.16,0x34363a],[u1-.1,u1+.02,black]])box(a,c,F,11.75,s-.012,s+.07,col,0)
 for(const [a,c] of [[u0+.1,1.83],[2.16,u1-.1]]){box(a,c,F,F+.04,s-.024,s+.07,0xc4c4be,0);box(a,c,11.67,11.75,s-.012,s+.07,black,0)}
 // 硝子の足元。下枠は明るい灰色で、その手前の床に幅13cmの黒い帯が通る（北席03で測定）。
 quad([u0,F+.005,s-.17],[core,F+.005,s-.17],[core,F+.005,s-.024],[u0,F+.005,s-.024],0x2a2a28,0)
 for(const [a,c] of [[u0+.08,1.85],[1.94,2.03],[2.14,u1-.08]])g.quad([a,F+.03,s+.03],[c,F+.03,s+.03],[c,11.7,s+.03],[a,11.7,s+.03],0xffffff,5);quad([u0+.1,F,s+.3],[u1,F,s+.3],[u1,11.75,s+.3],[u0+.1,11.75,s+.3],0x6b6f68,0)
 // 右の硝子の札。上は VIP Meeting Room、すぐ下に Winter（北席03 の x606〜639・y43〜105）。
 plate(m,[3.07,F+1.58,s-.016],[3.367,F+1.58,s-.016],[0,.168,0],at.vip);plate(m,[3.07,F+1.454,s-.016],[3.367,F+1.454,s-.016],[0,.117,0],at.winter)
 // 合板の案内。英文・和文とも上から下へ読む向きに回した白い立体文字と、左向きの矢印。
 for(const d of mobile?[.022]:[.006,.014,.022]){
  const col=d<.02?0xb9b2a6:0xffffff
  plate(m,[-1.72,F+.14,f-d],[-1.447,F+.14,f-d],[0,2.655,0],at.en,6,col,true);plate(m,[-1.394,F+.115,f-d],[-1.121,F+.115,f-d],[0,2.655,0],at.ja,6,col,true);plate(m,[-2.318,F+2.55,f-d],[-1.828,F+2.55,f-d],[0,.245,0],at.arrow,6,col)
 }
 // 正面と側壁の足元の線状の灯り。
 quad([-5.7,F+.012,.38],[4.7,F+.012,.38],[4.7,F+.012,.42],[-5.7,F+.012,.42],0xfff0d4,13);quad([-5.72,F+.012,.42],[-5.68,F+.012,.42],[-5.68,F+.012,16.6],[-5.72,F+.012,16.6],0xfff0d4,13)
 for(const [u,w,,lit] of facade)folding(m,[u,w,'lr'],lit,mobile)
 for(const [k,u,w,q] of seats)if(w<deck.w0)k==='stool'?chairGreen(m,u,w,q,true,mobile):chairFold(m,u,w,q,mobile)
 for(const [u,w,r,col,,h] of bars){coneTable(m,u,w,h,col==='green'?moss:0x4f514b,mobile?8:16,0,r);col==='green'&&lampAt(m,u-.05,F+h,w,mobile)}
}
// ---- 1階の昇降機前の小部屋と、階段室の扉口 ----
function hallway(m,mobile){
 const {box,quad,rod}=m,{u0,u1,w0,w1,high,wall,door0,door1,lintel}=lobby,{door0:a,door1:b}=cab
 quad([u0,G,w0],[7.64,G,w0],[7.64,G,w1],[u0,G,w1],0xa88968,8);quad([u0,high,w0],[wall,high,w0],[wall,high,w1],[u0,high,w1],0xe8e2d6,0)
 box(u0-.1,u0,G,high,w0,w1,ply,1);box(u0-.1,wall-.01,G,high,w1,w1+.1,ply,1)
 box(u0-.1,a-.04,G,high,w0-.1,w0,ply,1);box(b+.04,7.69,G,high,w0-.1,w0,ply,1);box(a-.04,b+.04,G+2.14,high,w0-.1,w0,ply,1)
 // 両開きの扉口の枠と、小部屋の側へ開いた扉。
 for(const w of [door0,door1])box(7.55,7.87,G,lintel,w-.014,w+.014,0x24272c,0);box(7.55,7.87,lintel-.014,lintel+.014,door0,door1,0x24272c,0)
 for(const [w,d] of [[door0+.03,-1],[door1-.03,1]]){box(6.88,7.56,G+.01,lintel-.02,w-.02,w+.02,ply,1);rod([6.98,.95,w-d*.055],[6.98,1.3,w-d*.055],.012,0x24272c,0,6)}
 // 関係者用の片開き扉は閉じたまま。
 for(const [p,q] of [[[u0+.006,w0+1.19],[u0+.006,w0+2.21]],[[4.88,w1-.006],[5.82,w1-.006]]]){
  const e=(s,t,y0,y1)=>quad([p[0]+(q[0]-p[0])*s,y0,p[1]+(q[1]-p[1])*s],[p[0]+(q[0]-p[0])*t,y0,p[1]+(q[1]-p[1])*t],[p[0]+(q[0]-p[0])*t,y1,p[1]+(q[1]-p[1])*t],[p[0]+(q[0]-p[0])*s,y1,p[1]+(q[1]-p[1])*s],0x24272c,0)
  e(0,.012,G,2.1);e(.988,1,G,2.1);e(0,1,2.09,2.105);e(.86,.88,.95,1.2)
 }
 for(const u of [5.6,6.8])rod([u,high-.02,6.2],[u,high-.005,6.2],.06,0xffe9c8,4,mobile?8:14)
 // 専用入口の脇の品書き。黒い枠の立て看板。
 const s=stand.u,z=stand.w
 plate(m,[s-.40,.42,z-.02],[s+.40,.42,z-.02],[0,1.143,.06],at.menu);m.quad([s-.44,.38,z-.017],[s+.44,.38,z-.017],[s+.44,1.6,z+.047],[s-.44,1.6,z+.047],0x1d1e20,0);m.quad([s-.44,.38,z+.02],[s+.44,.38,z+.02],[s+.44,1.6,z+.08],[s-.44,1.6,z+.08],0x1d1e20,0)
 rod([s,.02,z+.04],[s,.6,z+.04],.02,0x1d1e20,0,8);box(s-.3,s+.3,G,G+.03,z-.2,z+.24,0x1d1e20,0)
}
// 昇降機の口まわり。両階の三方枠・敷居・呼びボタン（印は付けない）。
function portal(m,level){
 const {box,rod}=m,{door0:a,door1:b}=cab,y=level?F:G,f=level?2.42:4.94,t=level?2.76:4.70,z0=Math.min(f,t)-(level?.012:0),z1=Math.max(f,t)+(level?0:.132)
 box(a-.05,a,y,y+2.14,z0,z1,steel,17);box(b,b+.05,y,y+2.14,z0,z1,steel,17);box(a-.05,b+.05,y+2.1,y+2.15,z0,z1,steel,17)
 box(a,b,y-.03,y+.002,z0,z1,0x7d8184,17)
 const s=level?-1:1,z=level?2.42:5.06;box(a-.24,a-.16,y+.92,y+1.14,z+Math.min(0,s*.012),z+Math.max(0,s*.012),steel,17);rod([a-.2,y+1.03,z+s*.012],[a-.2,y+1.03,z+s*.02],.017,0xe8e4d8,4,10)
}
// かご。床を高さ0として組み、動かすときは姿勢の行列だけを変える。
function car(m,mobile){
 const {box,quad,rod}=m,{u0,u1,w0,w1,door0:a,door1:b,high:h}=cab,skin=0xb9bbb9
 quad([u0,0,w0],[u1,0,w0],[u1,0,w1],[u0,0,w1],0x55585a,12);quad([u0,h,w0],[u1,h,w0],[u1,h,w1],[u0,h,w1],0xe6e6e2,12)
 for(const u of [u0,u1])quad([u,0,w0],[u,0,w1],[u,h,w1],[u,h,w0],skin,12)
 for(const w of [w0,w1]){box(u0,a,0,h,w-.02,w+.02,skin,12);box(b,u1,0,h,w-.02,w+.02,skin,12);box(a,b,2.1,h,w-.02,w+.02,skin,12)}
 for(const u of [u0,u1]){box(u-.012,u+.012,0,.12,w0,w1,0x6c7072,12);const s=u===u0?1:-1;rod([u+s*.06,.9,w0+.2],[u+s*.06,.9,w1-.2],.018,0xd8dad8,12,8);for(const w of [w0+.3,w1-.3])rod([u,.9,w],[u+s*.06,.9,w],.01,0xd8dad8,12,6)}
 // 操作盤。階名や製造者は資料に無いので、釦の形だけ。
 for(const [w,s] of [[w0+.024,1],[w1-.024,-1]]){box(b+.12,b+.36,.8,1.5,w-.004,w+.004,0xcfd1cf,12);for(const y of [.95,1.08,1.21])rod([b+.24,y,w],[b+.24,y,w+s*.012],.017,0xfff3dc,4,mobile?6:10)}
 for(const u of [5.55,6.5])quad([u-.16,h-.004,w0+.4],[u+.16,h-.004,w0+.4],[u+.16,h-.004,w1-.4],[u-.16,h-.004,w1-.4],0xffffff,4)
}
// 片側へ重なって畳まれる扉。右端を原点にして、開くと幅だけが縮む。
function leaf(m,k){m.box(-1.01,0,0,2.1,-.018,.018,k===12?0xb9bbb9:steel,k);m.box(-.508,-.502,0,2.1,-.021,.021,0x5e6264,k)}
export function build(mobile){
 const m=Object.fromEntries(['shape','roof','aisle','hallway','car','leaf0','leaf1','clear','pane'].map(n=>[n,crafted()]))
 for(const u of umbrellas)umbrella(m.shape,u,mobile)
 shade(m.shape,mobile);kitchenFace(m.shape,m.clear,mobile);southWall(m.shape)
 terrace(m.roof,m.clear,mobile);aisle(m.aisle,m.pane,mobile);hallway(m.hallway,mobile)
 portal(m.aisle,1);portal(m.hallway,0);car(m.car,mobile);leaf(m.leaf0,12);leaf(m.leaf1,17)
 return m
}
// 印刷面以外の uv は使わないので、y に陰（負）を焼き付ける。灯りは材質の式で画素ごとに計算する。
export function bake(mesh,shade){
 const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv,k=mesh.geometry.attributes.finish
 for(let i=0;i<p.count;i++){const kind=k.getW(i);if(kind!==6&&kind!==7)uv.setXY(i,0,shade?-shade(p.getX(i),p.getY(i),-p.getZ(i)):0)}
}
// 家具の下の床の陰。
const dim=(u,w,[a,b,c,d],r)=>Math.max(0,1-Math.hypot(Math.max(a-u,0,u-b),Math.max(c-w,0,w-d))/r)
export const under=(u,y,w)=>{
 if(y>F+.03)return 0
 let s=0;for(const [a,b,,,,h=.46] of teak)s=Math.max(s,.34*dim(u,w,[a-h+.08,a+h-.08,b-h+.08,b+h-.08],.5))
 for(const [,a,b] of seats)s=Math.max(s,.20*dim(u,w,[a-.14,a+.14,b-.14,b+.14],.32))
 return Math.max(s,.36*dim(u,w,[kitchen.u0,kitchen.u1,kitchen.front,30],.5),.3*dim(u,w,[tray.u0,tray.u1,tray.w0,30],.4))
}
