// 好きやねん大阪 WEST SIDE の建物の内側。床、壁、屋根裏、正面の建具、天井の設備。
import {F,side,wallQ,front,back,roof,panes,doors,wing,columns,returns,staffDoors} from './b26-wind-h-plan.js'
const PI=Math.PI
const wallC=0xaca69c,beam=0x7a7872,dark=0x2a2a2c,silver=0xb9b6b4,zinc=0xb4b6b7
// 外の貼り紙がある硝子。windFoodPrices と windMenuFrames の並びと寸法に合わせる。
const posters=[
 ...[0,3,4,7,8,9,10,11,12,13,14,15,27,30,32,35].map(j=>[panes[j]+.063,panes[j+1]-.063,.17,j===30?1.185:1.092,-.040]),
 ...[17,24,18,25,19,26,20,31,21,36,22,37,23,38].map(j=>{const a=panes[j],b=panes[j+1],w=Math.min(b-a-.077,.883)/2,m=(a+b)/2;return [m-w,m+w,.149,1.688,-.066]})
]
const edge=-16.982,end=24.94,head=2.228,cap=2.923
// 正面。4つの戸は左右へ開き、両隣の硝子の内側に重なる。
export function facade(q){
 const {box,wall,pane,face,K}=q
 const open=doors.map(d=>[d.l,d.r])
 for(let j=0;j<panes.length-1;j++){
  const a=panes[j],b=panes[j+1],way=open.some(([l,r])=>a>=l-.01&&b<=r+.01)
  pane(a,0,b,0,way?head:.05,cap)
  // 内側の方立。戸の開口の中には立てない。
  if(!open.some(([l,r])=>a>l+.01&&a<r-.01))box(a-.029,a+.029,F,cap,.004,.062,0x6a6865,K.metal,'n')
 }
 box(end-.029,end+.029,F,cap,.004,.062,0x6a6865,K.metal,'n')
 box(edge,end,head-.04,head+.04,.004,.066,0x6a6865,K.metal,'n')
 box(edge,end,cap-.05,cap+.03,.004,.09,0x6a6865,K.metal,'n')
 // 戸の間に残す下の横桟。外側は既存の横桟を縮めて使い、ここでは内側に見える枠だけを足す。
 let from=edge
 for(const to of [...doors.map(d=>[d.l,d.r]),[end]]){
  box(from,to[0],F,.13,.004,.066,0x6a6865,K.metal,'n')
  from=to[1]
 }
 for(const d of doors){
  // 敷居の金物。床と同じ高さ。
  q.flat(d.l+.05,d.r-.05,-.2,.12,F+.002,0x8b8a88,K.steel)
  q.wall(d.r-.05,-.2,d.l+.05,-.2,0,F+.002,0x77756f,K.metal)
  for(const [a,b] of [[d.l-(d.m-d.l),d.l],[d.r,d.r+(d.r-d.m)]]){
   const l=a+.02,r=b-.01,s=.052
   for(const u of [l,r-s])box(u,u+s,.04,head-.05,.078,.112,silver,K.metal)
   box(l,r,.04,.2,.078,.112,silver,K.metal);box(l,r,head-.13,head-.05,.078,.112,silver,K.metal)
   box(l+.01,r-.01,.98,1.0,.082,.108,silver,K.metal)
   pane(l+s,.095,r-s,.095,.2,head-.13)
  }
 }
 for(const [l,r,b,t,d] of posters)face([r,b,d],[l,b,d],[l,t,d],[r,t,d],0xdedbd2,K.backing)
 // 換気口につながる銀色の箱。
 for(const j of [9,17,24,37])box(panes[j]+.05,panes[j+1]-.05,2.3,2.84,.07,.55,0xc3c6c6,K.foil,'n')
}
export function shell(q){
 const {box,wall,flat,face,rod,pipe,K}=q,top=roof(0)
 // 床。
 flat(-side,side,.0,wallQ+.02,F,0xbfb9ad,K.concrete)
 flat(-side,side,wallQ+.02,back,F,0x8f8d88,K.paint)
 // 左右の妻壁。高い位置の乳白の窓を残す。
 const gable=(a,s,y0,y1,q0,list)=>{
  const put=(l,r,b,t,k,f)=>s>0?wall(a,l,a,r,b,t,k,f):wall(a,r,a,l,b,t,k,f)
  const crown=(l,r,b)=>{face([a,b,l],[a,b,r],[a,roof(r),r],[a,roof(l),l],wallC,K.plaster)}
  put(0,back,F,y0,wallC,K.plaster);crown(0,back,y1)
  let at=0
  for(const [l,r] of [...list,[back,back]]){
   if(l>at)put(at,l,y0,y1,wallC,K.plaster)
   if(l<back){
    const e=a+s*.09
    s>0?wall(e,l,e,r,y0,y1,0xf2f3f0,K.frost):wall(e,r,e,l,y0,y1,0xf2f3f0,K.frost)
    flat(Math.min(a,e),Math.max(a,e),l,r,y0,0xc9c5bc,K.paint);flat(Math.min(a,e),Math.max(a,e),l,r,y1,0x8d897f,K.paint)
    for(const v of [l,r])wall(Math.min(a,e),v,Math.max(a,e),v,y0,y1,0xb5b0a5,K.paint)
    const n=Math.max(1,Math.round((r-l)/1.8))
    for(let i=0;i<=n;i++){const v=l+(r-l)*i/n;box(Math.min(a-s*.015,e),Math.max(a-s*.015,e),y0,y1,v-.02,v+.02,0xa29f99,K.metal,'tb')}
   }
   at=r
  }
 }
 gable(side,1,2.14,2.85,0,[[.39,9.41],[9.87,12.6]])
 gable(-side,-1,1.76,2.55,0,[[.36,back-.05]])
 // 正面の左端は壁。高窓が1つ。
 wall(-side,.1,edge,.1,F,2.13,wallC,K.plaster)
 wall(-side,.1,edge,.1,2.86,top,wallC,K.plaster)
 wall(-side,.1,-25.16,.1,2.13,2.86,wallC,K.plaster);wall(-22.34,.1,edge,.1,2.13,2.86,wallC,K.plaster)
 wall(-25.16,.03,-22.34,.03,2.13,2.86,0xf2f3f0,K.frost)
 for(const y of [2.13,2.86])flat(-25.16,-22.34,.03,.1,y,0xc9c5bc,K.paint)
 for(let i=0;i<4;i++)box(-25.16+i*.927,-25.12+i*.927,2.13,2.86,.03,.112,0xa29f99,K.metal,'tb')
 wall(edge,.1,edge,.004,F,top,wallC,K.plaster);wall(end+.03,.004,end+.03,.1,F,top,wallC,K.plaster);wall(end+.03,.1,side,.1,F,top,wallC,K.plaster)
 // 硝子の上の壁。
 wall(edge,.07,end+.03,.07,cap+.03,top,0x4e4d4b,K.paint)
 // 店の並びの両側の壁。返却口と黒い両開き戸の分を抜く。
 const upper=(a,b,y)=>wall(a,wallQ,b,wallQ,y,roof(wallQ),wallC,K.plaster)
 const [[bl,br],[cl,cr]]=staffDoors
 wall(-side,wallQ,bl,wallQ,F,2.05,wallC,K.plaster);wall(br,wallQ,returns.l,wallQ,F,2.05,wallC,K.plaster)
 wall(returns.r,wallQ,-16.05,wallQ,F,2.05,wallC,K.plaster)
 upper(-side,-16.05,2.05)
 wall(16.55,wallQ,cl,wallQ,F,2.05,wallC,K.plaster);wall(cr,wallQ,side,wallQ,F,2.05,wallC,K.plaster);upper(16.55,side,2.05)
 wall(-16.05,wallQ,-16.05,back,F,2.7,wallC,K.plaster);wall(16.55,back,16.55,wallQ,F,2.7,wallC,K.plaster)
 for(const [l,r] of staffDoors){
  // 黒い両開き戸。閉じたまま。
  const m=(l+r)/2
  for(const u of [l-.045,r])box(u,u+.045,F,2.05,wallQ-.02,wallQ+.05,0x1c1c1e,K.metal);box(l-.045,r+.045,2.02,2.07,wallQ-.02,wallQ+.05,0x1c1c1e,K.metal)
  for(const [a,b,s] of [[l,m,1],[m,r,-1]]){
   box(a+.006,b-.006,F+.012,2.018,wallQ+.005,wallQ+.045,0x202124,K.paint)
   box(a+(b-a)*.28,a+(b-a)*.72,1.38,1.72,wallQ+.0,wallQ+.006,0x10151a,K.metal)
   const h=s>0?b-.075:a+.075
   box(h-.02,h+.02,.96,1.12,wallQ-.035,wallQ+.006,0xa7a7a6,K.steel)
  }
  box(l,r,F,F+.012,wallQ-.0,wallQ+.05,0x77756f,K.metal)
 }
 // 屋根の下面と、奥の見切り。
 face([-side,roof(0),0],[side,roof(0),0],[side,roof(15.2),15.2],[-side,roof(15.2),15.2],0x7d8183,K.deck,[[-side,0],[side,0],[side,15.2],[-side,15.2]])
 wall(-16.05,15.2,16.55,15.2,2.6,roof(15.2),0x57565a,K.paint)
 for(const a of [-16.05,16.55])face([a,2.6,back],[a,2.6,15.2],[a,roof(15.2),15.2],[a,roof(back),back],0x57565a,K.paint)
 for(const a of [-16.05,16.55])face([a,2.6,wallQ],[a,2.6,back],[a,roof(back),back],[a,roof(wallQ),wallQ],wallC,K.plaster)
 // 天井から下がる灰色の間仕切り。
 const [wl,wr]=wing
 for(const [a,p,r] of [[wl,11.05,.26],[wr,.26,11.05]])face([a,2.6,p],[a,2.6,r],[a,roof(r),r],[a,roof(p),p],0xa7a29a,K.plaster)
 flat(wl,wr,.26,11.05,2.6,0x928d85,K.paint);wall(wl,.26,wr,.26,2.6,roof(.26),0xa7a29a,K.plaster);wall(wr,11.05,wl,11.05,2.6,roof(11.05),0xa7a29a,K.plaster)
}
// 梁。大梁は柱の通りごとに奥へ、桁と母屋は店の並びに平行。
export function frame(q){
 const {box,face,rod,K}=q
 const H=(a0,a1,v,h,w)=>{const t=roof(v)-.09,b=t-h;box(a0,a1,t-.012,t,v-w/2,v+w/2,beam,K.paint);box(a0,a1,b,b+.012,v-w/2,v+w/2,beam,K.paint);box(a0,a1,b+.012,t-.012,v-.006,v+.006,beam,K.paint,'tb')}
 for(const v of [.42,3.9,8,11.6])H(-side,side,v,.25,.125)
 for(const v of [1.55,2.72,5.2,6.4,9.25,10.4,12.8]){const t=roof(v)-.002;box(-side,side,t-.1,t,v-.025,v+.025,beam,K.paint)}
 for(const [a] of columns){
  const y=v=>roof(v)-.35
  for(const [w,d,e] of [[.0625,0,.012],[.0625,.238,.25],[.005,.012,.238]]){
   for(const s of [-1,1])face([a+s*w,y(.1)+d,.1],[a+s*w,y(13.5)+d,13.5],[a+s*w,y(13.5)+e,13.5],[a+s*w,y(.1)+e,.1],beam,K.paint)
   if(w>.01)for(const z of [d,e])face([a-w,y(.1)+z,.1],[a+w,y(.1)+z,.1],[a+w,y(13.5)+z,13.5],[a-w,y(13.5)+z,13.5],beam,K.paint)
  }
 }
 // 水平の筋交い。
 const n=columns.map(c=>c[0])
 for(let i=0;i<n.length-1;i++)for(const [u,v] of [[3.9,8],[8,11.6]]){const y=roof(u)-.16,w=roof(v)-.16;rod([n[i]+.1,y,u],[n[i+1]-.1,w,v],.011,0x74736e,K.metal,4);rod([n[i+1]-.1,y-.03,u],[n[i]+.1,w-.03,v],.011,0x74736e,K.metal,4)}
}
const lines=[2.13,4.68,7.2,9.63]
export function ceiling(q){
 const {box,flat,face,wall,rod,pipe,lathe,at,rand,K,mobile}=q
 const spans=[[-side+.2,wing[0]-.2],[wing[1]+.2,side-.2]]
 // 直線灯。灰色の樋に入り、細い吊り棒で下がる。
 for(const v of lines)for(const [l,r] of spans){
  box(l,r,3.1,3.17,v-.055,v+.055,0xb9b8b3,K.metal,'b')
  flat(l,r,v-.034,v+.034,3.094,0xfffaf0,K.lamp)
  for(const s of [-1,1])flat(l,r,v+s*.045-.011,v+s*.045+.011,3.099,0xb0afaa,K.metal)
  for(let a=l+.4;a<r;a+=mobile?3.6:1.8)rod([a,3.17,v],[a,roof(v),v],.005,0x9b9a96,K.metal,4)
 }
 // 銀色の太いダクト。黒い吹出口が下と横に付く。
 for(const [l,r] of [[-14.9,-4.5],[-2.2,21.5]]){
  const v0=6.42,v1=7.0,y0=3.02,y1=3.5,n=Math.round((r-l)/(mobile?1.2:.6))
  const pt=(i,j)=>{const w=((i*7+j*13)%5-2)*.011;return [[y0+w,v0-w],[y0-w,v1+w],[y1+w,v1-w],[y1,v0+w]][j]}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const a=l+(r-l)*i/n,b=l+(r-l)*(i+1)/n,[p,s]=pt(i,j),[t,u]=pt(i,(j+1)%4),[c,d]=pt(i+1,(j+1)%4),[e,g]=pt(i+1,j)
   face([a,p,s],[a,t,u],[b,c,d],[b,e,g],0xc9cbca,K.foil)
  }
  for(const a of [l,r])wall(a,v0,a,v1,y0,y1,0xc4c6c5,K.foil)
  for(let a=l+1.7;a<r-1;a+=4.4){box(a,a+.62,3.13,3.32,v0-.03,v0+.02,dark,K.plaster,'f');box(a+1.6,a+2.2,3.13,3.32,v1-.02,v1+.03,dark,K.plaster,'n')}
  for(let a=l+.8;a<r;a+=2.2)for(const v of [v0+.03,v1-.03])rod([a,y1-.02,v],[a,roof(v),v],.005,0x9b9a96,K.metal,4)
 }
 // 亜鉛めっきの角ダクト。
 for(const [l,r] of spans){box(l+.6,r-.8,3.24,3.5,2.36,2.74,zinc,K.steel);for(let a=l+2;a<r-1;a+=1.2)box(a,a+.03,3.225,3.515,2.34,2.76,zinc,K.metal)}
 // 黄色い断熱を巻いた冷媒管。
 const yel=0xc7a24a
 for(const [i,v] of [3.02,3.17,3.33].entries()){
  for(const [l,r] of spans)rod([l+.3+i*.5,3.52+i*.012,v],[r-.4-i*.4,3.52+i*.012,v],.027,yel,K.cloth,mobile?4:7)
 }
 // 天井カセット形の空調機。9台は写真から求めた位置、残りは同じ間隔で置く。
 for(const [i,[a,v]] of [[8.5,5.85],[.3,5.9],[5,3.5],[2.9,1.52],[4.2,8.4],[12.3,3.5],[17.6,5.85],[20.2,3.4],[12.6,8.4],[-5.2,3.4],[-8.9,5.25],[-11.4,3.3],[-14.3,5.3],[-10.6,7.95],[-19.9,3.4],[-18.6,7.9]].entries())at(a,v,0,()=>{
  box(-.42,.42,3.06,3.36,-.42,.42,zinc,K.steel);box(-.475,.475,3.0,3.06,-.475,.475,0x242527,K.paint)
  box(-.27,.27,2.992,3.0,-.27,.27,0x101113,K.rib,'t')
  for(const [l,r,n,f] of [[-.33,.33,-.42,-.35],[-.33,.33,.35,.42],[-.42,-.35,-.33,.33],[.35,.42,-.33,.33]])flat(l,r,n,f,2.997,0x090a0b,K.paint)
  for(const s of [-1,1])for(const t of [-1,1])rod([s*.4,3.36,t*.4],[s*.4,roof(v),t*.4],.005,0x9b9a96,K.metal,4)
  const d=v<3.2?1:-1,e=i%3*.15+3.02-v
  if(Math.abs(e)<3)pipe([[.3,3.28,d*-.42],[.3,3.28,d*-.42+(e>0?.1:-.1)],[.3,3.52,e>0?.34:-.34],[.3,3.52,e]],.024,yel,K.cloth,mobile?4:6)
 })
 // 看板を照らす黒い照明の棒。3店の映像で同じ形が見える。
 for(const [l,r] of [[-15.4,-11.9],[-9.7,-6.6],[1.05,4.95]]){
  box(l,r,3.3,3.33,10.58,10.61,dark,K.metal);for(const a of [l+.2,(l+r)/2,r-.2])rod([a,3.33,10.6],[a,roof(10.6),10.6],.005,dark,K.metal,4)
  for(const a of [l+(r-l)*.24,l+(r-l)*.78])rod([a,3.29,10.6],[a+.02,3.1,10.7],.034,dark,K.metal,mobile?5:8)
 }
 // 店の並びの上を通る細い銀の丸ダクト。
 for(const [l,r,v,y] of [[-15.5,-5.2,10.35,3.55],[-1.6,6.5,10.55,3.55],[8.2,16.6,10.4,3.55]])pipe([[l,y,v],[(l+r)/2-.6,y,v],[(l+r)/2-.2,y+.06,v+.75],[r,y+.06,v+.75]],.085,0xc6c8c7,K.foil,mobile?6:9)
}
export function posts(q){
 const {box,timber,K}=q
 for(const [a,v] of columns){box(a-.125,a+.125,F,roof(v),v-.125,v+.125,0x9b9a97,K.paint,'tb');box(a-.128,a+.128,F,F+.1,v-.128,v+.128,0x6f6e6b,K.paint)}
}
