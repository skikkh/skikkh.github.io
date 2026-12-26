// らぽっぽファームの注文口と厨房。既存の写真板4枚と扉1枚だけを外し、窓の奥を作る。
// 機器の並びは夜の注文口（東の窓）と昼の店頭（西の窓）の写真から。商品の商標や読めない銘板は入れない。
import {local,F,SKIN,bins,rack} from './hall-b18-1-plan.js'
import {K} from './hall-b18-1-kit.js'
import {R} from './hall-b18-1-print.js'

const WALL=0xe6e8e4,STEEL=0xb9bcbc,DARK=0x2a2b2e,WHITE=0xeeeeea,FRAME=0xd9d6cb,RED=0xb3222a,BLUE=0x2d4f9e
// 注文窓 [西端, 東端, 面の u]
export const windows=[[-3.35,-1.65,4.02],[-1.57,.13,4.02],[.80,2.53,4.01],[2.61,4.34,4.01]]
const LOW=1.42,HIGH=2.52,door=[-4.31,-3.52]

// 該当する面だけを点へつぶす。頂点・材質・棟番号は触らない。
export function openCounter(meshes){
  let removed=0
  for(const mesh of meshes){
    const g=mesh.geometry,index=g?.index?.array,p=g?.attributes?.position,near=mesh.userData?.label
    if(!index||!p||near!=='3-18-0')continue
    for(let i=0;i<index.length;i+=3){
      if(index[i]===index[i+1])continue
      let u0=9,u1=-9,v0=99,v1=-99,y0=9,y1=-9
      for(let k=0;k<3;k++){
        const j=index[i+k],x=p.getX(j),z=p.getZ(j)
        if(x<-40||x>-24||z<-164||z>-148){u0=9;u1=-9;break}
        const [u,v]=local(x,z),y=p.getY(j)
        u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);y0=Math.min(y0,y);y1=Math.max(y1,y)
      }
      if(u1<u0||u1-u0>.03)continue
      const pane=windows.some(([a,b,u])=>Math.abs(u0-u)<.03&&Math.abs(v0-a)<.03&&Math.abs(v1-b)<.03&&Math.abs(y0-LOW)<.03&&Math.abs(y1-HIGH)<.03)
      const leaf=Math.abs(u0-4.195)<.02&&Math.abs(v0-door[0])<.03&&Math.abs(v1-door[1])<.03&&Math.abs(y0-.5)<.03&&Math.abs(y1-2.4)<.03
      if(pane||leaf){index[i+1]=index[i+2]=index[i];removed++}
    }
    if(removed)g.index.needsUpdate=true
  }
  return removed
}
const S=4.21,N=6.46,W0=-4.44,E0=4.4,FL=.5,CL=2.74
function room(b){
  b.face(K.room,0xc9c7bf,[[S,FL,W0],[S,FL,E0],[N,FL,E0],[N,FL,W0]])
  b.face(K.room,0xf1f1ec,[[S,CL,E0],[S,CL,W0],[N,CL,W0],[N,CL,E0]])
  b.face(K.room,WALL,[[N,FL,W0],[N,FL,E0],[N,CL,E0],[N,CL,W0]])
  b.face(K.room,WALL,[[S,FL,W0],[N,FL,W0],[N,CL,W0],[S,CL,W0]])
  b.face(K.room,WALL,[[N,FL,E0],[S,FL,E0],[S,CL,E0],[N,CL,E0]])
  // 天井の岩綿板の目地
  for(let v=W0+.6;v<E0;v+=.6)b.box(K.room,0xd2d2cc,S,N,CL-.004,CL,v-.008,v+.008,0,'Y')
  for(const u of [S+.6,S+1.2,S+1.8])b.box(K.room,0xd2d2cc,u-.008,u+.008,CL-.004,CL,W0,E0,0,'Y')
  // 南北2列の直管灯。写真では東の窓から2本が見える。
  for(const u of [4.86,5.62])for(const [a,c] of [[-4.0,-1.9],[-1.6,.5],[.9,2.9]]){
    b.box(K.room,0xf4f4f0,u-.09,u+.09,CL-.05,CL,a-.04,c+.04)
    b.box(K.tube,0xf7fbff,u-.022,u+.022,CL-.086,CL-.05,a,c)
  }
}
function shade(b){
  for(const [a,c,u] of windows){
    // 巻上げの収納箱、枠、引違いの框
    b.box(K.paint,FRAME,u-.09,S,2.35,2.53,a-.015,c+.015)
    b.box(K.paint,0xb8b4a8,u-.092,u-.088,2.375,2.385,a,c)
    b.box(K.paint,FRAME,u-.03,S,LOW-.03,LOW+.025,a-.02,c+.02)
    for(const v of [a+.005,c-.005])b.box(K.paint,FRAME,u-.03,S,LOW,2.36,v-.03,v+.03)
    const m=(a+c)/2
    for(const [x,s,e] of [[u+.05,a+.03,m+.03],[u+.09,m-.03,c-.03]]){
      for(const v of [s+.018,e-.018])b.box(K.metal,0xc5c5bf,x-.012,x+.012,LOW+.02,2.35,v-.018,v+.018)
      for(const y of [LOW+.04,2.33])b.box(K.metal,0xc5c5bf,x-.012,x+.012,y-.018,y+.018,s,e)
    }
  }
}
export function panes(g){
  // 西の2枚は東半分、東の2枚は西半分を開けて受け渡す。
  windows.forEach(([a,c,u],i)=>{
    const m=(a+c)/2,[s,e,x]=i<2?[a+.04,m,u+.05]:[m,c-.04,u+.09]
    g.face(0,0xffffff,[[x,LOW+.05,s],[x,LOW+.05,e],[x,2.32,e],[x,2.32,s]])
  })
  g.face(0,0xffffff,[[4.10,.62,-3.50],[3.42,.62,-3.50],[3.42,2.32,-3.50],[4.10,2.32,-3.50]])
  g.face(0,0xffffff,[[5.03,.72,-4.34],[5.03,.72,-3.74],[5.03,2.18,-3.74],[5.03,2.18,-4.34]])
}
function cups(b,u,y,v,n,c){for(let i=0;i<n;i++)b.lathe(K.room,c,[u,y+i*.026,v],[[.03,0],[.042,.11],[.045,.112],[.041,.108]],10)}
function cartons(b,u,y,v,n,s){for(let i=0;i<n;i++){const j=i*.012;b.box(K.room,0xc9b184,u-.16+j,u+.16+j,y+i*.17,y+i*.17+.165,v-s-j,v+s-j);b.box(K.room,0x4f8a55,u-.162+j,u-.158+j,y+i*.17+.05,y+i*.17+.12,v-s*.6-j,v+s*.35-j)}}
function fridge(b,u,v,w,lit){
  // 硝子扉の冷蔵庫。棚に瓶と容器。
  b.box(K.room,WHITE,u+.52,u+.56,FL,2.3,v-w/2,v+w/2)
  for(const s of [-1,1])b.box(K.room,WHITE,u,u+.54,FL,2.3,v+s*(w/2-.02)-.02,v+s*(w/2-.02)+.02)
  b.box(K.room,WHITE,u,u+.54,2.2,2.36,v-w/2,v+w/2);b.box(K.room,0xd5d6d3,u,u+.54,FL,.72,v-w/2,v+w/2)
  for(const y of [1.02,1.34,1.66,1.94]){
    b.box(K.room,0xc9cccc,u+.05,u+.52,y,y+.012,v-w/2+.04,v+w/2-.04)
    for(let i=0;i<4;i++){const q=v-w/2+.1+i*(w-.2)/3,c=[0xd8a23c,0xc34a4a,0xe6e2d6,0x7fa052][(i+Math.round(y*10))%4];b.lathe(K.room,c,[u+.16,y+.012,q],[[.0,0],[.042,0],[.042,.13],[.02,.17],[.02,.19],[.0,.19]],8)}
  }
  if(lit)b.box(K.tube,0xf7fbff,u+.06,u+.075,.78,2.16,v+w/2-.055,v+w/2-.043)
}
// 青と白のソフトクリーム機
function softServe(b,u,v,y,tall){
  b.box(K.room,WHITE,u,u+.5,y+(tall?0:.24),y+.5,v-.17,v+.17)
  b.box(K.room,BLUE,u-.004,u+.5,y+(tall?.06:.17),y+(tall?.44:.25),v-.172,v+.172)
  if(!tall)b.box(K.room,STEEL,u+.18,u+.5,y,y+.2,v-.14,v+.14)
  b.box(K.room,0x23407f,u+.2,u+.28,y+.5,y+.74,v-.035,v+.035)
  b.box(K.room,DARK,u-.05,u,y+.28,y+.36,v-.06,v+.06);b.lathe(K.room,STEEL,[u-.03,y+.21,v],[[.012,0],[.02,.02],[.02,.07]],8)
}
// 赤い飲料機。正面の選択ボタンは色の面だけ。
function drinks(b,u,v,y){
  b.box(K.room,RED,u,u+.52,y+.1,y+.72,v-.24,v+.24)
  b.box(K.room,DARK,u-.06,u+.5,y,y+.1,v-.24,v+.24)
  b.box(K.room,0x3a3032,u-.004,u,y+.12,y+.36,v-.2,v+.2)
  const c=[0x2f8a4e,0xe8e6df,0xd8842e,0x2f8a4e,0xd23c3c,0xe8e6df,0x2f8a4e,0xe8c23e]
  for(let i=0;i<8;i++){const q=v-.15+(i%4)*.1,h=y+.44+(i>3?.12:0);b.box(K.room,c[i],u-.012,u,h,h+.075,q-.034,q+.034)}
  for(let i=0;i<4;i++)b.lathe(K.room,STEEL,[u-.03,y+.33,v-.15+i*.1],[[.012,0],[.014,.05]],6)
}
function appliances(b){
  // 奥の排気フードと調理台
  const a=-3.05,c=2.55,sec=[[5.72,1.98],[5.72,2.08],[6.05,2.62],[N,2.62],[N,1.98]]
  for(let i=1;i<sec.length;i++)b.face(K.metal,0xc8bfa4,[[sec[i-1][0],sec[i-1][1],a],[sec[i][0],sec[i][1],a],[sec[i][0],sec[i][1],c],[sec[i-1][0],sec[i-1][1],c]])
  for(const v of [a,c])b.face(K.metal,0xb9b096,v===a?sec.map(q=>[q[0],q[1],v]).reverse():sec.map(q=>[q[0],q[1],v]))
  for(let v=a+.7;v<c;v+=.7)b.box(K.metal,0x9e9680,5.712,5.724,1.98,2.08,v-.01,v+.01)
  b.face(K.room,0x74706a,[[5.74,1.985,a],[5.74,1.985,c],[N-.01,1.985,c],[N-.01,1.985,a]])
  b.box(K.metal,STEEL,5.76,N,FL+.08,1.36,-3.0,2.5);b.box(K.metal,0x8a8d8d,5.755,5.76,FL+.12,1.3,-2.95,2.45)
  for(let v=-2.5;v<2.4;v+=.62){b.box(K.metal,0xcacccb,5.735,5.755,1.14,1.18,v-.12,v+.12);b.box(K.room,0x54585a,5.84,6.3,1.36,1.366,v-.2,v+.2)}
  // 揚げ物のかごと鍋
  for(const v of [-2.45,-2.05,-.7])b.box(K.metal,0x8f9292,5.86,6.2,1.36,1.52,v-.14,v+.14);
  for(const v of [.35,1.5])b.lathe(K.metal,0x9da0a0,[6.0,1.36,v],[[.15,0],[.16,.2],[.165,.2],[.15,.03]],16)
  // 窓の内側の作業台
  b.box(K.metal,STEEL,4.24,4.78,1.33,1.38,-3.38,4.36);b.box(K.room,0x9b9e9e,4.3,4.74,FL,1.33,-3.34,4.34)
  // 西の扉の奥と、西の窓の左の冷蔵庫
  fridge(b,5.04,-4.04,.62,true);fridge(b,5.1,-3.0,.66,false)
  drinks(b,4.98,-1.92,1.38);b.box(K.metal,STEEL,4.9,5.6,FL,1.38,-2.3,-1.5)
  // 東の窓の青白のソフトクリーム機2台、紙コップ、赤い飲料機、皿
  b.box(K.metal,STEEL,4.86,5.6,FL,1.34,.72,2.62)
  softServe(b,4.98,1.06,1.34,false);softServe(b,4.98,1.5,1.34,true)
  cups(b,4.62,1.38,1.79,8,0xeeeae0);cups(b,4.7,1.38,1.9,10,0xc43a3c);cups(b,4.6,1.38,1.93,6,0xeeeae0)
  drinks(b,4.98,2.22,1.38)
  b.box(K.room,WHITE,5.0,5.4,2.1,2.26,1.7,2.05)
  for(let i=0;i<9;i++)b.lathe(K.room,0xe6e2d4,[4.46,1.38+i*.012,2.12],[[.07,0],[.1,.014],[.096,.014]],14)
  for(let i=0;i<7;i++)b.lathe(K.room,0xe6e2d4,[4.48,1.38+i*.012,2.36],[[.07,0],[.1,.014],[.096,.014]],14)
  // いちばん東の窓。棚の段ボール箱
  b.box(K.metal,STEEL,5.0,5.5,1.92,1.95,2.72,4.3);b.box(K.metal,STEEL,5.0,5.5,1.5,1.53,2.72,4.3)
  for(const v of [2.74,4.28])for(const u of [5.02,5.48])b.box(K.metal,0x9a9d9d,u-.015,u+.015,FL,2.3,v-.015,v+.015)
  cartons(b,5.24,1.95,3.0,2,.2);cartons(b,5.24,1.95,3.45,2,.2);cartons(b,5.24,1.95,3.9,1,.2);cartons(b,5.24,1.53,3.2,1,.24)
  for(let i=0;i<5;i++)b.box(K.room,[0xe9e6dc,0xb8bcbf,0xe9e6dc,0xc9a35f,0xe9e6dc][i],5.06,5.36,1.53,1.7,3.52+i*.15,3.64+i*.15)
  // 会計の端末と品物の受渡し
  const till=(u,v)=>{b.box(K.room,DARK,u,u+.22,1.38,1.42,v-.12,v+.12);b.face(K.room,0x303338,[[u+.02,1.44,v-.13],[u+.02,1.44,v+.13],[u+.13,1.62,v+.13],[u+.13,1.62,v-.13]]);b.face(K.room,0x9fb7c4,[[u+.018,1.455,v-.115],[u+.018,1.455,v+.115],[u+.122,1.612,v+.115],[u+.122,1.612,v-.115]]);b.box(K.room,0xd9dcdc,u-.02,u+.1,1.38,1.44,v+.18,v+.27)}
  till(4.34,-.28);till(4.34,3.5)
  for(const v of [-2.75,-2.2]){b.box(K.room,0x8a4a36,4.36,4.66,1.38,1.392,v-.2,v+.2);b.box(K.room,0x9c5a43,4.36,4.38,1.392,1.41,v-.2,v+.2)}
}
// 開いたままの白枠の硝子扉と、足元の踏み台
function entrance(b){
  const v=-3.5,fr=(a,c,y,t)=>b.box(K.metal,0xe3e2da,a,c,y,t,v-.02,v+.02)
  fr(3.36,3.42,.52,2.38);fr(4.10,4.16,.52,2.38);fr(3.42,4.10,2.31,2.38);fr(3.42,4.10,.52,.62);fr(3.42,4.10,1.36,1.4)
  b.box(K.metal,0x9b9b96,3.46,3.48,1.3,1.56,v-.055,v-.04);b.box(K.paint,0xf2f1eb,3.55,3.76,1.62,1.92,v-.024,v-.021)
  for(const q of [door[0],door[1]])b.box(K.metal,0xe3e2da,4.17,4.24,.5,2.42,q-.025,q+.025)
  b.box(K.metal,0xe3e2da,4.17,4.24,2.38,2.43,door[0],door[1])
  b.box(K.metal,0x9a9c9c,4.12,4.24,.47,.5,door[0],door[1])
  b.box(K.room,0x3b3d40,4.18,4.22,F,.48,door[0],door[1])
}
function shelfTop(b){
  // 窓下の棚。紙の箱、ストロー、取り皿。
  const y=1.342
  for(const v of [.62,-1.45,2.3]){b.box(K.paint,0xe4ded0,3.9,4.0,y,y+.075,v-.12,v+.12);b.face(K.paint,0xf7f7f2,[[3.935,y+.076,v-.05],[3.935,y+.13,v-.03],[3.965,y+.12,v+.04],[3.965,y+.076,v+.05]])}
  for(const v of [-.02,2.0]){
    b.lathe(K.paint,RED,[3.94,y,v],[[.0,0],[.045,0],[.052,.075],[.046,.075],[.042,.01]],12)
    for(let i=0;i<5;i++)b.pipe(K.paint,i%2?0xf1efe8:0xcc3d3d,[[3.94+.012*Math.cos(i),y+.01,v+.012*Math.sin(i)],[3.94+.035*Math.cos(i*1.3),y+.19,v+.035*Math.sin(i*1.3)]],.003,3)
  }
  b.box(K.paint,DARK,3.9,3.98,y,y+.01,-.62,-.4);b.box(K.paint,0x3d4a4a,3.9,3.97,y+.01,y+.035,-.6,-.42)
}
function boards(b){
  const sign=(u,v,y,w,h,r,back=.012)=>{b.box(K.paint,0xe9e6de,u,u+back,y,y+h,v-w/2,v+w/2,0,'u');b.print([[u-.001,y,v-w/2],[u-.001,y,v+w/2],[u-.001,y+h,v+w/2],[u-.001,y+h,v-w/2]],r)}
  // 窓の間の献立。上が食事、下が甘い物。
  for(const v of [-1.61,2.57]){sign(3.885,v,1.80,.46,.293,R.food);sign(3.885,v,1.5,.46,.293,R.sweets)}
  // 会計の番号札は窓の上枠から直角に張り出す。読み取れた1と3だけ。
  const flag=(v,r)=>{
    const quad=(a,c,q)=>[[a,2.06,q],[c,2.06,q],[c,2.35,q],[a,2.35,q]]
    b.box(K.paint,0x9c1c25,3.62,3.88,2.06,2.35,v-.005,v+.005)
    b.print(quad(3.88,3.62,v-.006),r);b.print(quad(3.62,3.88,v+.006),r)
  }
  flag(2.60,R.one);flag(-.72,R.three)
  // 外壁の横断幕と縦の幕
  sign(3.93,5.24,1.2,1.5,1.3,R.poster,.006);sign(3.93,-4.92,.5,.74,2.02,R.tall,.006)
}
function service(b){
  const y=F+SKIN
  bins.forEach(([u,v],i)=>{
    const c=i<2?0x2b2c2e:0xcfc7b2,w=.19,h=i<2?.72:.62
    b.box(K.paint,c,u-w,u+w,y,y+h,v-w-.01,v+w+.01);b.box(K.paint,i<2?0x3a3b3d:0xdcd5c2,u-w-.015,u+w+.015,y+h,y+h+.07,v-w-.02,v+w+.02)
    if(i<2)b.box(K.paint,0xe9ebe4,u-w-.004,u-w,y+.44,y+.64,v-.12,v+.12)
  })
  // 返却の棚
  const [u,v]=rack
  for(const du of [-.22,.22])for(const dv of [-.3,.3])b.box(K.metal,0x8f9292,u+du-.012,u+du+.012,y,y+1.05,v+dv-.012,v+dv+.012)
  for(const h of [.3,.66,1.02]){b.box(K.metal,STEEL,u-.23,u+.23,y+h,y+h+.02,v-.31,v+.31);if(h<1)for(const s of [-.15,.15])b.box(K.paint,0x8a4a36,u-.17,u+.17,y+h+.02,y+h+.034,v+s-.12,v+s+.12)}
}
export function kitchen(b){room(b);shade(b);appliances(b);entrance(b);shelfTop(b);boards(b);service(b)}
