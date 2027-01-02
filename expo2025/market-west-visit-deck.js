// 西市場の外側。元の躯体から塞いだ面だけを除き、2階デッキ・手すり・軒天・建具・日よけを実構造で作る。
// 外階段、AFRICAN FOOD&GOODS の立体文字、窓の方立、窓の既存看板、屋外席、北面はそのまま残す。
import {plan,deck,door,kappa,shopDoors,stair,kyo,alley,F1,F2,SOFFIT,HEAD,RAIL,SILL} from './market-west-visit-plan.js'
import {K} from './market-west-visit-kit.js'
export const names={shell:'一般施設120',baked:'リング側の店舗・うどんからビール醸造所まで',block:'3-3-0'}
const TRIM=0x727276,TAUPE=0x8d837b,BRONZE=0x8f8078,DARK=0x292a2f,SILVER=0xa9acae,IRON=0x5c5350,RAILS=0xaab2b7

// 三角形ごとに平面座標の範囲を渡し、該当する面をつぶす。戻り値はつぶした数。
export function drop(mesh,toPlan,test){
  // 壁に上張りした板（userData.clad）があれば、同じ範囲を一緒に切る。
  const g=mesh?.geometry;if(!g)return 0
  if(mesh.userData.clad)drop(mesh.userData.clad,toPlan,test)
  const p=g.attributes.position,ix=g.index?.array,n=(ix?ix.length:p.count)/3;let count=0
  for(let j=0;j<n;j++){
    const v=[0,1,2].map(k=>{const i=ix?ix[3*j+k]:3*j+k;return toPlan(p.getX(i),p.getY(i),p.getZ(i))})
    const lo=[0,1,2].map(a=>Math.min(v[0][a],v[1][a],v[2][a])),hi=[0,1,2].map(a=>Math.max(v[0][a],v[1][a],v[2][a]))
    if(hi[0]-lo[0]+hi[1]-lo[1]+hi[2]-lo[2]<1e-6||!test(lo,hi))continue
    if(ix)ix[3*j+1]=ix[3*j+2]=ix[3*j]
    else for(const k of [1,2])p.setXYZ(3*j+k,p.getX(3*j),p.getY(3*j),p.getZ(3*j))
    count++
  }
  if(count)(ix?g.index:p).needsUpdate=true
  return count
}
export const fromWorld=(x,y,z)=>{const [s,t]=plan(x,z);return [s,y,t]}
export const fromLocal=(x,y,z)=>[-x,y,z-10.846-.00633*x]
// 塞いだ面を開く。範囲は [s,y,t] の下限・上限。
export function openShell(meshes){
  const find=n=>meshes.find(m=>m.name===n),near=(a,b,e=.03)=>Math.abs(a-b)<e
  const block=meshes.find(m=>m.userData?.label===names.block),shell=find(names.shell),baked=find(names.baked),out={}
  // 隣棟の前面（1階の店先から軒の上まで）と、階段の上端がある東側面。
  out.block=drop(block,fromWorld,(a,b)=>
    a[0]>26.2&&b[0]<53.3&&near(a[2],deck.front,.04)&&near(b[2],deck.front,.04)||
    a[0]>53.17&&b[0]<53.25&&a[2]>deck.front-.04&&b[2]<.03&&b[1]>.3)
  // 2階の窓の奥を塞いだ暗い板と、1階の店先の板・建具。建具は開口と戸を分けて作り直す。
  out.shell=drop(shell,fromLocal,(a,b)=>
    near(a[2],0,.003)&&near(b[2],0,.003)&&b[0]-a[0]>20&&near(a[1],5.35)&&near(b[1],8.72)||
    a[0]>64.7&&b[0]<80.6&&a[2]>-.17&&b[2]<.003&&a[1]>-.03&&b[1]<3.325)
  // 平らな面へ焼き込んだ店内（AFRICAN棟の1階・2階）と、隣棟の1階の店先・2階の窓・柱・手すりの絵。
  out.baked=drop(baked,fromLocal,(a,b)=>
    a[0]>53&&b[0]<80.6&&a[2]>-.06&&b[2]<.01||
    a[0]>26.33&&b[0]<43.5&&a[2]>-5.72&&b[2]<-5.3)
  return out
}

// ガラス戸。hinge は蝶番の [s,t]、a は戸先の向き（s軸から）。
export function leafDoor(ext,glass,hinge,a,w,l,h,col=TAUPE){
  const c=Math.cos(a),e=Math.sin(a),at=(u,v=0)=>[hinge[0]+c*u-e*v,hinge[1]+e*u+c*v],mid=u=>at(u)
  const bar=(u0,u1,y0,y1,d,col)=>{const m=mid((u0+u1)/2);ext.box(m[0],m[1],y0,y1,u1-u0,d,col,0,0,a)}
  bar(.01,.085,l,h,.045,col);bar(w-.085,w-.01,l,h,.045,col);bar(.085,w-.085,h-.09,h,.045,col)
  bar(.085,w-.085,l,l+.30,.048,SILVER)
  // 両面描画の一枚ガラス。二面を重ねると斜めから見たときに反射が二重にかかる。
  const g=mid(w/2);glass.box(g[0],g[1],l+.30,h-.09,w-.17,.012,0xffffff,0,.02,a,hinge[0]>=31.3?1:5)
  // 上下で折れる縦の取っ手。内外に一本ずつ。
  for(const v of [-.075,.075]){const u=w-.135,p=(y,k)=>{const q=at(u,k);return [q[0],y,q[1]]};ext.line([p(l+.72,.02*Math.sign(v)),p(l+.78,v),p(l+1.42,v),p(l+1.48,.02*Math.sign(v))],.0135,0xc5c9cb,0,0,8)}
}
// 建具の一面。a→b は外から見て左→右。marks は方立の位置（a からの距離）、gates は戸の区間。
export function sash(ext,glass,a,b,base,marks,{gates=[],top=2.98,rail=2.34,sill=.11,out=.1,back=.06,col=TAUPE,clear=.02}={}){
  const m=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/m,(b[1]-a[1])/m],n=[d[1],-d[0]],r=Math.atan2(d[1],d[0])
  const bar=(u0,u1,y0,y1,o=out,i=back,c=col)=>{const u=(u0+u1)/2,v=(o-i)/2;ext.box(a[0]+d[0]*u+n[0]*v,a[1]+d[1]*u+n[1]*v,base+y0,base+y1,u1-u0,o+i,c,0,0,r)}
  const pane=(u0,u1,y0,y1)=>{const p=u=>[a[0]+d[0]*u,a[1]+d[1]*u],x=p(u0),y=p(u1);glass.quad([x[0],base+y0,x[1]],[y[0],base+y0,y[1]],[y[0],base+y1,y[1]],[x[0],base+y1,x[1]],0xffffff,0,clear)}
  const gate=u=>gates.some(([x,y])=>u>x+.02&&u<y-.02)
  marks.forEach((u,i)=>{const w=gates.some(g=>Math.abs(g[0]-u)<.03||Math.abs(g[1]-u)<.03)?.055:.034;bar(Math.max(0,u-w),Math.min(m,u+w),gate(u)?rail:0,top)
    if(i<marks.length-1){const v=marks[i+1],inGate=gate((u+v)/2);if(!inGate){bar(u,v,0,sill,out-.01,back-.01);pane(u,v,sill,rail)}pane(u,v,rail,top)}})
  bar(0,m,rail-.045,rail+.045,out-.005,back-.005);bar(0,m,top-.06,top,out-.005,back-.005)
}

// 既設踏面の防滑帯に続く明るい折返し。段割りは ringMarketStairs と同じ。
// 踊り場には付けず、最初の3段だけ側桁の手前まで全幅に通す。
function nosings(room){
  const {a,b,c,d,low,mid,t0,t1}=stair
  for(const [start,end,y0,y1,count,inset] of [[a+.84,a,0,low,3,0],[a,b,low,mid,16,.11],[c,d,mid,F2,16,.11]]){
    const left=t0+inset,right=t1-inset
    for(let j=0;j<count;j++){
      const s=start+(end-start)*j/count,y=y0+(y1-y0)*(j+1)/count
      const edge=(x,h,X,H,col)=>room.quad([x,h,left],[x,h,right],[X,H,right],[X,H,left],col,K.nosing)
      edge(s+.006,y-.023,s+.006,y-.004,0xac9784)
      edge(s+.006,y-.004,s,y,0xbea996)
      edge(s,y-.023,s+.006,y-.023,0x595957)
    }
  }
}

export function outside(ext,room,glass,mobile){
  const {west,east,front,ramen,turn,posts}=deck,E=53.21
  nosings(room)
  // 隣棟の上の箱。折板・下端の水切り・白い軒天。
  ext.folded([26.3,front],[E,front],SOFFIT-.02,11.33);ext.folded([E,front],[E,0],SOFFIT-.02,11.33)
  ext.box((26.3+E)/2,front+.02,SOFFIT-.05,SOFFIT+.03,E-26.3+.04,.06,0x2f3036);ext.box(E-.01,front/2,SOFFIT-.05,SOFFIT+.03,.06,-front,0x2f3036)
  // 軒天と床は、らーめん店の店内（ガラスより北）へ重ねない。西の端の細い隙間は残す。
  const plates=[[26.3,turn,front,ramen],[turn,E,front,0],[26.3,west,ramen,0]]
  for(const [a,b,c,d] of plates)room.quad([a,SOFFIT,d],[b,SOFFIT,d],[b,SOFFIT,c],[a,SOFFIT,c],0xd9d7d4)
  for(let i=0;i<14;i++)for(let j=0;j<3;j++){const s=27.6+i*1.95+(j%2)*.6,t=-4.75+j*1.72;if(s<turn&&t>ramen-.2||s>E-.3)continue;room.cyl(s,t,SOFFIT-.012,SOFFIT-.002,.075,.075,0xf2f0ec,0,0,10,2);room.cyl(s,t,SOFFIT-.016,SOFFIT-.011,.05,.05,0xfff4df,K.glow,1.25,10,2)}
  // 腰の折板と床。
  ext.folded([26.3,front],[E,front],4.6,F2-.02);ext.folded([E,front],[E,0],-.02,F2-.02)
  ext.box((26.3+E)/2,front+.07,F2-.05,F2+.035,E-26.3+.02,.17,0x35363c)
  for(const [a,b] of [[front,stair.t0-.03],[stair.t1+.03,0]])ext.box(E-.07,(a+b)/2,F2-.05,F2+.035,.17,b-a,0x35363c)
  for(const [a,b,c,d] of plates){const r=b===E?E+.02:b,l=c===front?front+.1:c;room.quad([a,F2,l],[r,F2,l],[r,F2,d],[a,F2,d],0xcdbda7,K.deck)}
  // 角柱。前面の線に四本。
  for(const s of posts)ext.box(s,front+.23,F2-.02,SOFFIT,.34,.34,0xaeb6bc)
  // 縦格子の手すり。
  const run=(a,b)=>{
    const m=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]),n=Math.round(m/.125),at=u=>[a[0]+(b[0]-a[0])*u/m,a[1]+(b[1]-a[1])*u/m],c=at(m/2)
    ext.box(c[0],c[1],F2+1.055,F2+1.1,m,.05,RAILS,0,0,r);ext.box(c[0],c[1],F2+.085,F2+.12,m,.032,RAILS,0,0,r)
    for(let i=0;i<=n;i++){const q=at(m*i/n),post=i%14===0||i===n;ext.box(q[0],q[1],F2+(post?.0:.1),F2+1.06,post?.045:.012,post?.045:.034,RAILS,0,0,r,post||!mobile?15:5)}
  }
  const line=front+.23;for(let i=1;i<posts.length;i++)run([posts[i]+.18,line],[posts[i-1]-.18,line])
  run([E-.17,line+.18],[E-.17,stair.t0]);run([E-.17,stair.t1],[E-.17,-.14])
  // デッキの西の端は、market-west-visit-brew-shell.js の外廊下へ続く。

  // PANAF' の入口の壁。戸は二枚とも外へ直角に開く。
  const L=turn,marks=[0,47.07-L,48.13-L,door.l-L,door.m-L,door.r-L,52.37-L,53.1-L]
  sash(room,glass,[L,0],[53.1,0],F2,marks,{gates:[[door.l-L,door.r-L]]})
  room.wall([L,.03],[53.1,.03],HEAD,SOFFIT+.02,.12,0x4b4a4c)
  leafDoor(room,glass,[door.l+.03,-.06],-Math.PI/2,door.out,F2+.015,F2+2.29);leafDoor(room,glass,[door.r-.03,-.06],-Math.PI/2,door.out,F2+.015,F2+2.29)
  room.box(door.m,.0,F2,F2+.012,door.r-door.l,.16,0xa6a7a7)
  // ステンレスの消火器箱。
  room.box(52.72,-.2,F2+.02,F2+.78,.3,.2,0xc9cdcf,K.metal);room.box(52.72,-.305,F2+.12,F2+.68,.21,.012,0xb02c2c)
  // 階段の上端の脇にある、入口の壁とAFRICAN棟の窓のあいだの柱形。
  ext.folded([53.1,-.13],[53.97,-.13],F2-.19,8.72);ext.box(53.96,-.065,F2-.19,8.72,.02,.13,IRON)

  // らーめん店の前面。.9mの窓割り。東の側面にも窓がある。
  const span=turn-west,pitch=.9,list=[0];for(let u=span%pitch;u<span+.01;u+=pitch)if(u>.05)list.push(u)
  sash(room,glass,[west,ramen],[turn,ramen],F2,list,{gates:[[kappa.door.l-west,kappa.door.r-west]]})
  sash(room,glass,[turn,ramen],[turn,0],F2,[0,.8,1.6,2.4])
  room.wall([west,ramen+.03],[turn,ramen+.03],HEAD,SOFFIT+.02,.12,0x4b4a4c);room.wall([turn-.03,ramen],[turn-.03,0],HEAD,SOFFIT+.02,.12,0x4b4a4c)
  // 店の戸。営業中の姿として二枚とも外廊下側へ直角に開く。戸の幅は窓割りの二枚分。
  {const d=kappa.door;for(const q of [d.l+.03,d.r-.03])leafDoor(room,glass,[q,ramen-.06],-Math.PI/2,d.out,F2+.015,F2+2.29)
    room.box(d.m,ramen,F2,F2+.012,d.r-d.l-.1,.18,0xa6a7a7,0,0,0,31)}

  storefront(ext,glass);lowerFront(ext,room,glass)
  // AFRICAN棟の2階の窓。既存の方立の内側に透けるガラスと、室内側の枠・床の小口を足す。
  glass.quad([53.97,5.35,-.012],[80.519,5.35,-.012],[80.519,8.72,-.012],[53.97,8.72,-.012],0xffffff,0,.02)
  const N=30,at=j=>53.221+27.298*j/N
  // 2階の上端、右寄りの横長の換気口。方立を基準に位置を近似。
  const ventL=at(17),ventR=at(28),ventW=ventR-ventL
  ext.box((ventL+ventR)/2,-.031,8.72,9.38,ventW,.04,0x17181b)
  // 仕切りは下の窓の方立と同じ割り。
  for(let j=0;j<=11;j++)ext.box(ventL+j*ventW/11,-.082,8.72,9.38,.044,.11,0x303138)
  for(let i=0;i<7;i++){
    const y=8.745+i*.089
    ext.quad([ventL,y,-.13],[ventR,y,-.13],[ventR,y+.066,-.055],[ventL,y+.066,-.055],0x3c3c43)
  }
  for(let j=1;j<=N;j++)ext.box(Math.min(80.48,at(j)),.035,F2,HEAD+.02,.06,.07,0x8e8782)
  for(const [y,h] of [[F2,.11],[RAIL-.04,.09],[HEAD-.05,.09]])ext.box(67.24,.032,y,y+h,26.55,.075,0x8e8782)
  room.quad([53.97,5.3,.004],[80.519,5.3,.004],[80.519,F2+.02,.004],[53.97,F2+.02,.004],0x34353a)
  room.quad([53.97,HEAD,.09],[80.519,HEAD,.09],[80.519,9.5,.09],[53.97,9.5,.09],0x8f9092)

  // 日よけ。巻き取った二連の白い布と前枠。通気口の下の薄い庇と丸い灯り。
  for(const [a,b] of [[65.45,72.72],[72.82,80.36]]){
    const c=(a+b)/2,w=b-a;ext.box(c,-.13,4.72,4.9,w,.2,0xc9cbca)
    ext.quad([a,4.60,-.62],[b,4.60,-.62],[b,4.84,-.2],[a,4.84,-.2],0xe9e9e6);ext.quad([a,4.585,-.62],[a,4.825,-.2],[b,4.825,-.2],[b,4.585,-.62],0xb9b9b8)
    ext.box(c,-.63,4.56,4.63,w,.05,0xdfe0de);ext.quad([a,4.36,-.645],[b,4.36,-.645],[b,4.57,-.65],[a,4.57,-.65],0xe4e4e1);for(const s of [a+.6,b-.6])ext.line([[s,4.62,-.6],[s,4.7,-.1]],.02,0xd6d8d8,0,0,6)
  }
  ext.box(72.05,-.07,3.47,4.03,11.9,.12,0x1f2024);for(let i=0;i<7;i++)for(let j=0;j<6;j++)ext.quad([66.15+j*1.985,3.5+i*.075,-.17],[68.03+j*1.985,3.5+i*.075,-.17],[68.03+j*1.985,3.55+i*.075,-.125],[66.15+j*1.985,3.55+i*.075,-.125],0x3a3b41)
  ext.box(72.05,-.32,3.415,3.455,11.9,.5,0x26272b)
  for(const s of [67.96,71.9,76.33]){room.cyl(s,-.36,3.40,3.414,.06,.06,0xe8e6e0,0,0,10,2);room.cyl(s,-.36,3.394,3.401,.045,.045,0xfff2dc,K.glow,1.2,10,2)}
}
// 1階の店先。既存と同じ15割りの方立に、開いた戸口を作る。
function storefront(ext,glass){
  const l=stair.a+.009,r=80.519,n=15,p=(r-l)/n,marks=Array.from({length:n+1},(_,j)=>j*p),gates=shopDoors.map(d=>[d.l-l,d.r-l])
  sash(ext,glass,[l,0],[r,0],F1,marks,{gates,top:3.30,rail:2.596,sill:.16,out:.098,back:.05,col:TRIM})
  let a=l;for(const [x,y] of [...gates,[r-l,r-l]]){ext.box((a+l+x)/2,-.06,-.02,.18,l+x-a,.12,DARK);a=l+y}
  for(const d of shopDoors){
    ext.box(d.m,-.04,F1-.03,F1+.006,d.r-d.l,.26,0x9a9b9b);ext.box(d.m,-.055,2.36,2.6,d.r-d.l,.15,TRIM)
    if(d.open[0])leafDoor(ext,glass,[d.l+.035,-.08],-Math.PI/2,1,F1+.015,2.35);else leafDoor(ext,glass,[d.l+.03,-.03],0,d.m-d.l-.03,F1+.015,2.35)
    if(d.open[1])leafDoor(ext,glass,[d.r-.035,-.08],-Math.PI/2,1,F1+.015,2.35);else leafDoor(ext,glass,[d.r-.03,-.03],Math.PI,d.r-d.m-.03,F1+.015,2.35)
  }
}
// 隣棟の1階の正面。西からうどん店の窓と閉じた戸、京の小路の飾り窓と戸口、折板、便所への通路口、折板。
function lowerFront(ext,room,glass){
  const f=deck.front,{l,r,marks,door:d,shut:q}=kyo,H=F1+2.98,{l:a,r:b,t1,h}=alley,BACK=0x35363c
  sash(ext,glass,[l,f],[r,f],F1,marks.map(v=>v-l),{gates:[[q.l-l,q.r-l],[d.l-l,d.r-l]],top:2.98,rail:2.36,sill:.12,out:.07,back:.06,col:BRONZE})
  for(const [x,y] of [[l,d.l],[d.r,r]])ext.box((x+y)/2,f-.03,-.02,F1+.03,y-x,.1,DARK)
  // 欄間は内側にもう一重の枠が見える開き窓。
  for(let i=5;i<8;i++)for(const [y,k] of [[2.40,.05],[2.88,.05]])ext.box((marks[i]+marks[i+1])/2,f-.05,F1+y,F1+y+k,marks[i+1]-marks[i]-.1,.05,0xa3948b)
  leafDoor(ext,glass,[q.l+.03,f],0,q.m-q.l-.03,F1+.015,F1+2.31,BRONZE);leafDoor(ext,glass,[q.r-.03,f],Math.PI,q.r-q.m-.03,F1+.015,F1+2.31,BRONZE)
  leafDoor(room,glass,[d.l+.035,f+.07],Math.PI/2,1,F1+.015,F1+2.31,BRONZE);leafDoor(room,glass,[d.r-.035,f+.07],Math.PI/2,1,F1+.015,F1+2.31,BRONZE)
  ext.box(d.m,f-.02,-.01,F1+.004,d.r-d.l,.2,0x9a9b9b);ext.box(d.m,f-.4,-.01,.012,2.3,.56,0x77787b)
  // 窓の上の折板、閉じた壁、通路口の上。
  ext.box((26.3+40.34)/2,f-.02,H,H+.05,14.04,.12,BACK);ext.box(40.27,f-.02,-.02,H+.05,.12,.12,0x5b5c62)
  ext.folded([26.3,f],[40.34,f],H+.05,4.6);ext.folded([40.34,f],[a,f],-.02,4.6);ext.folded([a,f],[b,f],h+.03,4.6);ext.folded([b,f],[53.21,f],-.02,4.6)
  ext.box((40.34+a)/2,f+.03,-.03,.05,a-40.34,.12,DARK);ext.box((b+53.2)/2,f+.03,-.03,.05,53.2-b,.12,DARK)
  // 飾り窓の上の黒い換気口三枚。
  for(let i=5;i<8;i++){const x=marks[i]+.03,y=marks[i+1]-.03;ext.box((x+y)/2,f-.03,3.07,3.79,y-x,.08,0x18191c);for(let k=0;k<9;k++)ext.quad([x+.05,3.12+k*.073,f-.12],[y-.05,3.12+k*.073,f-.12],[y-.05,3.165+k*.073,f-.075],[x+.05,3.165+k*.073,f-.075],0x3b3c42);for(const [u,v,w,z] of [[x,x+.05,3.07,3.79],[y-.05,y,3.07,3.79],[x,y,3.07,3.11],[x,y,3.75,3.79]])ext.box((u+v)/2,f-.09,w,z,v-u,.08,0x2a2b30)}
  // 戸口の上の薄い黒い庇と丸い灯り。
  ext.box(38.35,f-.5,3.06,3.14,4,1,0x25262b);ext.box(38.35,f-1.0,3.02,3.16,4.02,.03,0x2f3036);for(const s of [37.4,39.3]){room.cyl(s,f-.5,3.045,3.06,.06,.06,0xe8e6e0,0,0,10,2);room.cyl(s,f-.5,3.038,3.046,.045,.045,0xfff2dc,K.glow,1.2,10,2)}
  // 便所へ続く通路。灰茶色の壁、灰色の縦枠、東の壁の黒い額。
  const WALL=0xa1968b,x0=f-.01;room.quad([a,0,x0],[a,0,t1],[a,h,t1],[a,h,x0],WALL,K.panel,.91);room.quad([b,0,t1],[b,0,x0],[b,h,x0],[b,h,t1],WALL,K.panel,.91);room.quad([a,0,t1],[b,0,t1],[b,h,t1],[a,h,t1],0x8f857b,K.panel,.91);room.quad([a,h,t1],[b,h,t1],[b,h,x0],[a,h,x0],0xd6d2cb)
  room.quad([a,.006,x0],[b,.006,x0],[b,.006,t1],[a,.006,t1],0x8f8f8d,K.concrete);for(const s of [a-.03,b+.03])ext.box(s,f-.03,-.02,h+.05,.09,.14,0x8f9094);ext.box((a+b)/2,f-.03,h,h+.06,b-a,.14,0x8f9094)
  room.box(b-.03,-4.25,1.15,1.7,.03,.42,0x1d1e20);room.box(b-.05,-4.25,1.2,1.65,.012,.34,0x4a4d50);for(const t of [-4,-1.8])room.cyl((a+b)/2,t,h-.012,h-.004,.06,.06,0xfff3de,K.glow,1.2,10,2)
}
