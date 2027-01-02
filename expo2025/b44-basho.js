// 菓匠芭蕉堂 和スイーツカフェの店内。近づいたときだけ b44-basho-plan.js から読む。
// 2025年10月4日の店内写真を基準に、同年4〜9月の写真で隠れた面を補った。人は置かない。
// 寸法は b44-basho-plan.js の plan だけで決まる。x は右、d は店内への奥行き、y は高さ（m）。
import {print} from './b44-basho-print.js?v=704c933698'
const quarter=Math.PI/2
const pine=0xe0b987,top=0xd9ab7c,pale=0xe9cfa4,oak=0xa98564,steel=0x8f8b86,sash=0xc9c7c2,black=0x1b1b1d,white=0xeeece6
const lowWall=0xb1ab99,highWall=0xbcae8e

export function bashoStore(plan){
 function build(k){
  const {quad,tri,box,card,tube,post,ball,shadow,pane,within,belt,random,mobile,page}=k
  const {left,right,deep,ceil,door,mat,row,grey,wood,wing,chest,counter,take,store,stand,column}=plan
  const level=(l,r,f,q,y,tone,kind=0,cell)=>quad([l,y,f],[r,y,f],[r,y,q],[l,y,q],tone,kind,cell)
  // 店先と平行な面、奥行き方向の面
  const face=(l,r,b,h,d,tone,kind=0,cell)=>quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],tone,kind,cell)
  const side=(x,f,q,b,h,tone,kind=0,cell)=>quad([x,b,f],[x,b,q],[x,h,q],[x,h,f],tone,kind,cell)
  const rod=(x,d,b,h,w=.006,tone=0x9a9a98)=>{quad([x-w,b,d],[x+w,b,d],[x+w,h,d],[x-w,h,d],tone,1);quad([x,b,d-w],[x,b,d+w],[x,h,d+w],[x,h,d-w],tone,1)}
  const turn=(x,d,draw)=>within(x,d,-quarter,draw),turnRight=(x,d,draw)=>within(x,d,quarter,draw)

  // ---- 床・壁・天井 ----
  // 茶色い染みの残る打ち放しの床。一枚の柄を向きを変えて並べる。
  function paving(l,r,f,q){
   const s=2.6,n=Math.ceil((r-l)/s),m=Math.ceil((q-f)/s),[u,v,U,V]=page.cells.floor
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=l+i*s,c=f+j*s,e=Math.min(r,a+s),g=Math.min(q,c+s),flip=i+j&1,w=(e-a)/s*(U-u),h=(g-c)/s*(V-v)
    level(a,e,c,g,.03,0xe9e4da,2,flip?[U,v+h,U-w,v]:[u,v+h,u+w,v])
   }
  }
  paving(left,wing[0],0,grey.q);paving(wing[0],right,0,wood.q)
  side(left,.05,grey.q,.03,2.55,lowWall);side(left,.05,deep,2.55,ceil,highWall)
  side(left+.004,.05,grey.q,.03,.11,0x6d685c)
  side(right,.0,deep,.03,ceil,0xcdb98f);side(right-.004,0,wood.q,.03,.11,0x6d685c)
  // 灰色の間仕切り。上は開き、厨房の天井が続いて見える。
  box(grey.l,grey.r,.03,grey.h,grey.q,grey.q+.1,lowWall,0,'blr');face(grey.l,grey.r,.03,.11,grey.q-.004,0x6d685c)
  box(-31.2,-30.85,.03,3.1,5.85,grey.q,lowWall,0,'blk')
  face(left,right,2.4,ceil,deep,0x5c574e)
  for(const x of [-26.85,-30])box(x-.05,x+.05,grey.h,ceil,grey.q,grey.q+.1,steel,0,'tb')
  // 木目の袖壁と、天井まで届く細い柱
  box(wing[0],wing[1],.03,2.68,wing[2]+.03,wing[3],oak,13,'b');box(wing[0]-.01,wing[1]+.01,.03,ceil,wing[2],wing[2]+.13,0x9c7857,6,'tb')
  quad([wing[1]+.004,1.98,4.72],[wing[1]+.004,1.98,4.8],[wing[1]+.004,2.06,4.8],[wing[1]+.004,2.06,4.72],black)
  // 木目の壁。左端に配膳口、その上に小窓。右の小窓は献立の左脇に見える。右端は紺の布の口。
  {
   const q=wood.q,[a,b]=[wood.l,wood.r],h=wood.h,l=a+.02,r=-20.4,[L,R]=[-19.58,-18.95],[y,Y]=[2.33,2.55]
   for(const [x,X,v,V]of [[a,l,.03,h],[l,r,.03,1.15],[l,r,2.02,y],[l,r,Y,h],[r,L,.03,h],[L,R,.03,y],[L,R,Y,h],[R,b,.03,h]])face(x,X,v,V,q,oak,13)
   box(a,b,h,h+.02,q,q+.12,0x8a6b4c,0,'k')
   // 配膳口の奥は客が入れない。見える棚と木の盆立てだけ。
   box(l,r,1.15,2.02,q,q+.6,0xd8cdb8,0,'f');box(l,r,1.13,1.16,q-.03,q+.12,pine,6);box(l+.05,r,1.79,1.81,q+.3,q+.56,0xb7b2a6,1)
   for(let i=0;i<(mobile?3:6);i++)box(l+.07+i*(mobile?.09:.045),l+.095+i*(mobile?.09:.045),1.81,1.93,q+.34,q+.5,0xd9a851,6,'b')
   // 小窓は奥の部屋の明るい天井と灯りが見える。
   for(const [x,X]of [[l,r],[L,R]]){box(x,X,y,Y,q,q+.12,0xd9dedd,0,'f');box(x+.05,X-.06,y+.1,y+.13,q+.08,q+.11,0xfff6e2,4,'k')}
   // 紺の布は木目の壁の右端から始まる。
   const c=b+.02,e=-16.74,t=1.93
   face(b,c,.03,3.1,q,0xc9b58d);face(e,right,.03,3.1,q,0xc9b58d);face(c,e,t+.02,3.1,q,0xc9b58d);face(c,e,.03,t+.02,q+.9,0x3a3631)
   tube([c-.02,t+.01,q-.02],[e+.02,t+.01,q-.02],.012,steel)
   const n=mobile?8:16;for(let i=0;i<n;i++){const x=c+(e-c)*i/n,u=c+(e-c)*(i+1)/n,z=i%2?.05:0;quad([x,.06,q-.04+z],[u,.06,q+.01-z],[u,t,q+.02-z],[x,t,q-.03+z],i%2?0x25355c:0x1d2b4d)}
  }
  // 折板の天井と鉄骨。母屋の間隔は写真から1.03m。
  level(left,right,.0,deep,ceil,0xb4afa8,17)
  for(let x=-30.8;x<right;x+=1.03)box(x-.045,x+.045,4.18,4.32,.28,mobile?6.4:deep,0x7f7973,0,'fkt')
  box(-24.27,-24.03,4.0,4.3,.28,deep,0x837d77,0,'fkt');box(left,right,4.2,4.44,4.72,4.9,0x6f6a65,0,'lrt')
  // 窓の上は黒い鉄骨と耐火被覆。
  face(left,right,3.3,ceil,.27,0x241d1a);level(left,right,.04,.27,3.31,0x2b2421)
  {const [a,b,f,q]=column;box(a,b,.03,ceil,f,q,steel,0,'tb');for(const [x,X]of [[a-.07,a],[b,b+.07]])box(x,X,1.02,1.39,.25,.42,0xe2ded5,0)}

  // ---- 店先の硝子 ----
  // 既存の枠は表と横だけなので、数mm大きい枠で包み、内側の面も作る。
  {
   const w=.034,z=[-.104,.075],H=[[.052,.152],[2.36,2.46],[3.23,3.33]],inDoor=x=>x>door.l-.1&&x<door.r+.1
   for(const x of plan.bars.flat())box(x-w,x+w,inDoor(x)?2.366:.045,3.33,...z,sash,1,inDoor(x)?'':'b')
   for(const x of [door.l-.05,door.r+.047])box(x-.052,x+.052,.03,2.372,-.156,.076,sash,1,'b')
   for(const [i,[b,h]]of H.entries())for(const [l,r]of i?[[plan.edge[0],-23.18],[-23.04,right]]:[[plan.edge[0],-23.18],[-23.04,door.l],[door.r,right]])box(l,r,b,h,-.13,.07,sash,1,'lr')
   box(-23.18,-23.04,.03,3.33,-.01,.09,0x4a4a4e,1,'fbt')
   for(const [l,r]of [[plan.edge[0],door.l],[door.r,right]])box(l,r,-.02,.054,-.09,.07,0x7d7b77,1,'b')
   box(plan.edge[0],left,.03,3.33,-.02,.1,0x77756f,0,'b')
   box(door.l,door.r,.0,.034,-.12,.1,0x8e8f8d,1,'b')
   for(const list of plan.bars)for(let i=0;i<list.length;i++){
    const l=i?list[i-1]+w:list===plan.bars[0]?left:0,r=list[i]-w;if(!l)continue
    if(!(l>door.l-.06&&r<door.r+.06))pane(l,r,.15,2.362,.012);pane(l,r,2.458,3.232,.012)
   }
   // 開けたままの引戸。左右とも固定硝子の内側に重なる。
   for(const [a,b,s]of [[-20.87,-19.76,1],[-17.8,-16.69,-1]]){
    for(const x of [a,b-.05])box(x,x+.05,.04,2.34,.086,.124,sash,1,'b')
    for(const [y,Y]of [[.04,.15],[2.24,2.34]])box(a+.05,b-.05,y,Y,.086,.124,sash,1,'lr')
    pane(a+.05,b-.05,.15,2.24,.105)
    const x=s>0?b-.1:a+.1;for(const d of [.06,.15]){tube([x,.95,d],[x,1.45,d],.013,0xb9bab8);for(const y of [.98,1.42])tube([x,y,.105],[x,y,d],.009,0xb9bab8,1,5)}
   }
   // 店先の掲示の裏側。表の絵は既存の面のまま。
   for(const [i,x]of [-29.25,-28.15,-27.05,-25.94,-24.84,-23.73,-17.18,-16.11].entries()){const w=[.93,.957,.913,1.005,1.034,1.012,.982,.996][i]/2,h=i<3?1.236:i===7?1.826:2.148;face(x-w,x+w,.13,.117+h,.02,0xd8d4dc,2,'back')}
  }

  // ---- 吊り物と明かり ----
  function lights(q,y,l,r,pitch,strip){
   box(l,r,y,y+.03,q-.015,q+.015,black,0,'lr')
   if(strip)box(l,r,y-.012,y,q-.012,q+.012,0xfff1d6,4,'tlr')
   const n=Math.floor((r-l)/pitch)
   for(let i=0;i<=n;i++){const x=l+.25+i*pitch;if(x>r)break;post(x,q,y-.17,y-.01,.048,black,0,.048,mobile?6:10);level(x-.03,x+.03,q-.03,q+.03,y-.172,0xffe6bd,4);if(!mobile||i%2===0)rod(x+.4,q,y+.03,4.2)}
  }
  lights(3.02,3.16,-30.7,-17.2,1.45,true);lights(1.14,3.08,-30.6,-19.6,1.45);lights(4.8,3.1,-30.4,-21.2,1.9)
  tube([-26.1,3.36,3.08],[-15.9,3.36,3.08],.1,0xb3afa8,1,mobile?7:12);tube([-26.1,3.36,3.08],[-26.1,3.36,2.5],.1,0xb3afa8,1,mobile?7:12);box(-26.4,-25.8,3.2,3.3,2.0,2.6,0xe9e7e1)
  box(-30.6,-27.9,2.7,3.15,.42,1.5,0xc9cccd,21)
  box(-29,-27.5,2.98,3.24,3.4,4.7,0xdeded8);for(const d of [3.46,4.52])level(-28.9,-27.6,d,d+.1,2.977,0x4c4d4d)
  for(const x of [-28.9,-27.6])for(const d of [3.5,4.6])rod(x,d,3.24,4.2)
  box(-30.9,-20.4,2.46,2.485,.3,.325,0x5a5552,0,'lr');if(!mobile)for(let x=-30.4;x<-20.4;x+=1.03)rod(x,.312,2.48,4.2,.004)
  for(const x of plan.pennants){const [l,t,r,b]=page.cells.pennant,c=(l+r)/2,m=t+(b-t)*.76,y=2.46
   quad([x-.19,y-.39,.34],[x+.19,y-.39,.34],[x+.19,y,.34],[x-.19,y,.34],0xffffff,2,[l,t,r,m]);tri([x-.19,y-.39,.34],[x+.19,y-.39,.34],[x,y-.53,.34],0xffffff,2,[[l,m],[r,m],[c,b]])}
  // 配線の棚
  if(!mobile){for(const d of [4.55,5.5])box(-20.75,-16.2,3.38,3.46,d-.012,d+.012,0xb5b1a8,1,'lr');for(let x=-20.6;x<-16.2;x+=.32)box(x,x+.03,3.385,3.41,4.55,5.5,0xb5b1a8,1,'fk');for(const [d,t]of [[4.75,0x2b2a28],[4.95,0xcfcabd],[5.2,0x2b2a28]])box(-20.75,-16.2,3.41,3.44,d-.07,d+.07,t,0,'lrb')}
  else box(-20.75,-16.2,3.38,3.44,4.55,5.5,0x77736b,0,'lr')
  // 誘導灯は戸口の内側の上、店内を向く
  within(-18.2,.62,Math.PI,()=>{box(-.19,.19,2.8,3.0,.004,.07,0xe6e6e0);card(0,2.81,0,.36,.18,'exit',5)});rod(-18.2,.6,3,4.2)

  // ---- 野点席 ----
  {
   const s=(mat.r-mat.l)/10,h=mat.h,{near:f,far:q}=mat
   for(let i=0;i<10;i++){
    const l=mat.l+s*i,r=l+s
    box(l+.004,r-.004,h-.055,h-.003,f,q,0xb79c5e,0,'tb');level(l+.036,r-.036,f,q,h,0xffffff,2,'mat')
    const [u,v,U,V]=page.cells.hem,m=(u+U)/2;level(l,l+.036,f,q,h,0xffffff,2,[m,v,U,V]);level(r-.036,r,f,q,h,0xffffff,2,[u,v,m,V])
    for(const d of [f+.02,q-.06])box(l+.01,r-.01,h-.15,h-.055,d,d+.04,pine,6,'t')
    for(const x of [l+.02,r-.11])for(const d of [f+.03,q-.12])box(x,x+.09,.03,h-.15,d,d+.09,pine,6,'tb')
   }
   level(mat.l+.05,mat.r-.05,f+.1,q-.1,.036,0x4c463d)
   shadow((mat.l+mat.r)/2,(f+q)/2,(mat.r-mat.l)/2+.25,1.15)
  }
  // 石臼。木の台に黒い滑り止めを敷き、受け皿の上で上臼を回す。
  function mill(x,y,d,rot){
   within(x,d,rot,()=>{
    const n=mobile?8:14,[u,v,U,V]=page.cells.granite
    box(-.21,.21,y+.045,y+.075,-.18,.18,pine,6,'b');for(const a of [-.19,.13])box(a,a+.06,y,y+.045,-.17,.17,pine,6,'tb');level(-.2,.2,-.17,.17,y+.077,0x2b2a2a)
    const drum=(r,b,h,hollow=0)=>{for(let i=0;i<n;i++){
     const a=2*Math.PI*i/n,e=2*Math.PI*(i+1)/n,p=[Math.cos(a),Math.sin(a)],q=[Math.cos(e),Math.sin(e)],s=[u+(U-u)*i/n,v,u+(U-u)*(i+1)/n,V]
     quad([p[0]*r,b,p[1]*r],[q[0]*r,b,q[1]*r],[q[0]*r,h,q[1]*r],[p[0]*r,h,p[1]*r],0xffffff,2,s)
     tri([p[0]*r,h,p[1]*r],[q[0]*r,h,q[1]*r],[0,h-hollow,0],0xffffff,2,[[s[0],v],[s[2],v],[(s[0]+s[2])/2,(v+V)/2]])
    }}
    drum(.195,y+.078,y+.128,.012);box(.16,.25,y+.082,y+.12,-.05,.05,0xa19a8f,15,'l');drum(.135,y+.125,y+.275,.012)
    tube([-.12,y+.2,0],[-.235,y+.2,0],.026,0xa9703a,6,mobile?5:8);tube([-.205,y+.2,0],[-.205,y+.35,0],.017,0xa05f2c,6,mobile?5:8,true,.022)
   })
  }
  const menu=(x,y,d,rot)=>within(x,d,rot,()=>{box(-.06,.06,y,y+.1,-.014,.022,0x201f20,8,'b');card(0,y+.02,-.017,.14,.19,'card',2,.03);quad([.07,y+.02,-.005],[-.07,y+.02,-.005],[-.07,y+.21,.026],[.07,y+.21,.026],0xd8d2c4)})
  const seat=(x,d,y)=>{const n=mobile?8:14,r=.19;tube([x,y,d],[x,y+.045,d],r,0xb3262b,0,n)}
  for(let i=0;i<mat.units;i++){
   const c=mat.l+.91*(2*i+1),y=mat.top,[f,q]=mat.table,w=.71
   box(c-w,c+w,y-.035,y,f,q,top,6)
   for(const s of [-1,1]){const x=c+s*(w-.12);for(const d of [f+.03,q-.12])box(x-.02,x+.02,mat.h,y-.035,d,d+.09,pine,6,'tb');box(x-s*.045-.012,x-s*.045+.012,mat.h+.07,mat.h+.2,f+.02,q-.02,pale,6)}
   // 戸口側の端の卓は2025-09-30夜の写真どおり、臼を奥へ寄せて献立を立てない。
   if(i===mat.units-1)mill(c-.5,y,2.35,-2.1)
   else{mill(c+(i%2?.12:-.24),y,2.34,i%2?0:Math.PI);menu(c-.42,y,2.5,i%2?.2:-.15)}
   for(const s of [-.46,0,.46]){seat(c+s,3.06,mat.h);seat(c+s,1.72,mat.h)}
  }

  // ---- 間仕切り沿いの木の卓 ----
  {
   const {backs,near:f,far:q}=row,cushion=0xffffff
   // 背もたれ1枚と、その前の腰掛け。s は腰掛けの向き。
   const bench=(x,s)=>{
    const e=x+s*.045,a=Math.min(e,e+s*.44),b=Math.max(e,e+s*.44),Q=f+1.5
    for(const d of [f,Q-.09])box(x+(s>0?0:-.09),x+(s>0?.09:0),.03,.93,d,d+.09,pine,6,'b')
    for(const y of [.55,.76])box(x+s*.09+(s>0?0:-.025),x+s*.09+(s>0?.025:0),y,y+.14,f,Q,pale,6)
    box(a,b,.4,.44,f+.02,Q-.02,pine,6);for(const d of [f+.06,Q-.15])box(s>0?b-.1:a+.01,s>0?b-.01:a+.1,.03,.4,d,d+.09,pine,6,'tb')
    for(let i=0;i<3;i++)level(a+.03+(s>0?.05:0),b-.03-(s<0?.05:0),f+.08+i*.47,f+.5+i*.47,.448,cushion,2,'mat')
   }
   backs.forEach((x,i)=>{if(i<backs.length-1)bench(x-(i?.01:0),-1);if(i)bench(x+(i<backs.length-1?.01:0),1)})
   for(let i=0;i<backs.length-1;i++){
    const c=(backs[i]+backs[i+1])/2,h=.74
    box(c-.375,c+.375,h-.04,h,f+.02,q,top,6)
    for(const d of [f+.12,q-.2]){for(const x of [-.27,.18])box(c+x,c+x+.09,.03,h-.04,d,d+.09,pine,6,'tb');box(c-.18,c+.18,.17,.25,d+.025,d+.065,pine,6,'lr')}
    mill(c,h,f+.95,i%2?quarter:-quarter);menu(c+.05,h,q-.2,Math.PI);shadow(c,(f+q)/2,1,.95)
   }
  }
  // 掛け物。間仕切りの左から赤い紙、書、麻の葉。奥の壁は簀の子2枚と小さな額2枚。
  for(const [l,r,b,h,c]of [[-29.95,-29.05,1.72,2.4,'red'],[-27.8,-25.95,1.8,2.25,'writing'],[-25,-24.2,1.7,2.4,'hemp']])box(l,r,b,h,grey.q-.025,grey.q,0x9a968d,0,'fk'),face(l,r,b,h,grey.q-.026,0xffffff,2,c)
  turnRight(left+.03,0,()=>{for(const [a,b,y,h,c]of [[.42,2.42,1.01,2.33,'blind'],[3.85,5.83,1.01,2.33,'blind'],[2.93,3.29,1.55,1.97,'frame'],[3.43,3.76,1.7,2.12,'frame']]){card((a+b)/2,y,0,b-a,h-y,c)}})
  // 消火器と札
  post(-23.75,.38,.06,.46,.072,0xc02a26,8,.066,mobile?6:10);post(-23.75,.38,.46,.55,.02,black,0);face(-23.88,-23.62,.66,.81,.3,0xffffff,2,'safe');rod(-23.75,.305,.03,.66,.006,0x9a9a98)

  // ---- 会計と持ち帰りの台 ----
  {
   const [a,b,f,q]=chest,h=.85
   box(a,b,.1,h-.07,f,q,white,8,'b');box(a+.03,b-.03,.03,.1,f+.04,q-.03,black,0,'tb');box(a-.01,b+.01,h-.07,h,f-.012,q+.01,0xd3d8da,1);face(a+.02,b-.02,.12,h-.09,f-.006,0xffffff,2,'frozen')
   for(const [l,r,y]of [[a+.04,(a+b)/2+.03,h+.012],[(a+b)/2-.03,b-.04,h+.022]])box(l,r,h,y,f+.05,q-.05,0xbcd9e4,8,'b')
   // 紫と緑の台。木の盆に包みを並べ、奥に透明の覆い。
   const [l,r,F,Q]=counter
   box(l,r,.03,.86,F,Q,0x5c2a72,0,'bf');face(l,r,.03,.86,F,0xffffff,2,'brand');box(l-.02,r+.02,.86,.9,F-.03,Q+.02,pine,6)
   box(l+.05,l+.75,.9,.95,F+.02,F+.4,0xc18b4c,6,'b');const n=mobile?4:7;for(let i=0;i<n;i++)for(let j=0;j<2;j++){const x=l+.1+i*.62/n;box(x,x+.06,.95,.99,F+.05+j*.17,F+.19+j*.17,i%3?0xd9b98a:0x7a8a45,0,'b')}
   for(const z of [F+.1,Q-.08])pane(l+.85,r-.1,.9,1.28,z);level(l+.85,r-.1,F+.1,Q-.08,1.28,0xdfeeee,10);for(const x of [l+.85,r-.1])side(x,F+.1,Q-.08,.9,1.28,0xdfeeee,10)
   for(let i=0;i<(mobile?3:6);i++)ball(l+.95+i*(mobile?.16:.08),.93,F+.3,.03,i%2?0xf3e3e2:0xe9d8b8,8,.026,6)
   // 店内の会計。写真に写らない面なので、台の続きの無地の台と小さな画面だけ。
   box(a,a+.5,.03,.88,q,wood.q-.1,0xb99467,6,'bf');box(a-.02,a+.52,.88,.92,q,wood.q-.08,pine,6)
   turn(a+.2,3.1,()=>{box(-.03,.03,.92,1.06,.02,.08,black,8,'b');box(-.13,.13,1.04,1.22,0,.025,black,8);face(-.115,.115,1.055,1.205,-.002,0xdfe8ea,4);box(-.28,-.17,.92,.97,-.02,.12,0x2b2c30,8,'b')})
   shadow((a+r)/2,(F+Q)/2,(r-a)/2+.2,.55)
  }
  // 吊り下げた献立。持ち帰りは戸口を、店内用は待つ客の側を向く。
  {
   const m=(take.l+take.r)/2,h=take.h,b=take.low
   box(take.l,take.r,b-.02,b+h+.02,take.q+.004,take.q+.03,0x23352b,0,'f');card(m,b,take.q,take.r-take.l,h,'take')
   for(const x of [take.l+.1,m,take.r-.15])rod(x,take.q+.015,b+h+.02,4.2,.004)
   turn(store.a,(store.near+store.far)/2,()=>{const w=(store.far-store.near)/2,H=store.h,B=store.low,e=-w+1.72;box(-w,w,B-.02,B+H+.02,.004,.03,0x23352b,0,'f');card((e-w)/2,B,0,e+w,H,'store');card((e+w)/2+.01,B,0,w-e-.02,H,'dish');for(const x of [-w+.1,w-.1])rod(x,.015,B+H+.02,4.2,.004)})
   let x=take.l+.02;for(const [c,w,H]of [['reco',.4,.28],['soft',.4,.28],['notice',.5,.152],['mango',.24,.396],['ice',.24,.36],['ame',.24,.36]]){card(x+w/2,b-.03-H,take.q-.002,w,H,c);x+=w+(c==='soft'?.18:c==='notice'?.2:.06)}
  }
  // 木目の壁の前。棚、黒い縦長の機器を載せた棚、給水機、額。
  {
   const q=wood.q,[a,c,b]=[-20.78,-20.36,-19.94]
   for(const x of [a,c-.04,c,b-.04])for(const d of [q-.42,q-.05])box(x,x+.04,.03,1.12,d,d+.04,pine,6,'b')
   for(const [l,r]of [[a,c],[c,b]])for(const y of [.36,.74,1.12])box(l,r,y,y+.03,q-.42,q-.01,pine,6)
   for(const y of [.77,.9])for(let i=0;i<(mobile?1:2);i++)box(a+.05+i*.17,a+.2+i*.17,y,y+.1,q-.38,q-.1,0x3b2a22,0,'b')
   box(c+.05,b-.01,1.15,1.83,q-.38,q-.03,0xd9d9d6,8,'b');box(c+.12,b-.1,1.27,1.81,q-.388,q-.38,0x1d1e20,8,'k');box(c+.07,b-.04,1.15,1.26,q-.42,q-.38,0x1d1e20,8,'kb')
   box(-19.93,-19.66,.03,.74,q-.36,q-.02,white,8,'b');box(-19.93,-19.66,.74,1.28,q-.35,q-.02,0xd8c39a,8,'b');box(-19.915,-19.675,.78,1.07,q-.36,q-.35,0x2d5f9e,8,'k');box(-19.86,-19.73,1.12,1.23,q-.36,q-.35,0x20262f,8,'k')
   box(-19.7,-18.98,.81,1.83,q-.03,q-.004,0x8a6636,6,'fk');card(-19.34,.815,q-.031,.71,1.01,'gaku')
  }
  // 右の壁沿いのソフトクリームの置物
  {
   const [x,d]=plan.cone,n=mobile?8:14
   post(x,d,.03,.09,.17,black,8,.16,n);post(x,d,.09,.55,.085,0xd98a2b,0,.135,n);post(x,d,.55,.64,.165,0xe09a3a,0,.165,n)
   for(const [r,y,h]of [[.16,.64,.14],[.135,.76,.13],[.105,.87,.12],[.07,.97,.11]])post(x,d,y,y+h,r,0xf4f1ea,8,r*.8,n);ball(x+.01,1.12,d,.045,0xf4f1ea,8,.07)
   if(!mobile)for(let i=0;i<4;i++)post(x,d,.16+i*.095,.168+i*.095,.097+i*.0115,0xb96f1f,0,.099+i*.0115,n)
   shadow(x,d,.3,.3)
  }
  // 赤い布のみやげ台と野点傘
  {
   const [a,b,f,q]=stand,h=.5,red=0xb9242c,n=mobile?6:14
   level(a,b,f,q,h,red);for(const [l,r,z,s]of [[a,b,f,-1],[a,b,q,1]])for(let i=0;i<n/2;i++){const u=l+(r-l)*i*2/n,v=l+(r-l)*(i+1)*2/n;quad([u,.05,z+s*.03*(i%2)],[v,.05,z+s*.03*((i+1)%2)],[v,h,z],[u,h,z],i%2?red:0xa81f27)}
   for(const [x,s]of [[a,-1],[b,1]])for(let i=0;i<n;i++){const u=f+(q-f)*i/n,v=f+(q-f)*(i+1)/n;quad([x+s*.03*(i%2),.05,u],[x+s*.03*((i+1)%2),.05,v],[x,h,v],[x,h,u],i%2?red:0xa81f27)}
   turnRight(b+.035,0,()=>{for(const d of [.75,1.35,1.95])card(d,.1,0,.11,.39,'ship')});card(a+.36,h+.36,f+.04,.3,.087,'omiyage')
   const tone=[0x27201f,0x5d7a2e,0xd8b23c,0x4f93a8,0x8e2f2c],m=mobile?5:9
   for(let i=0;i<m;i++)for(let j=0;j<3;j++){const d=f+.1+i*(q-f-.2)/m,x=a+.06+j*.2,H=h+[.3,.2,.11][j]*(.85+.3*random());box(x,x+.17,h,H,d,d+(q-f-.2)/m-.03,tone[(i+j*2)%5],8,'b')
    if(j===2)turnRight(x+.172,0,()=>card(d+(q-f-.2)/m/2-.015,h+.005,0,(q-f-.2)/m-.04,H-h-.01,'gift',7))}
   box(a+.2,a+.52,h+.34,h+.37,f+.05,f+.07,0xb9b9b6,1);rod(a+.36,f+.06,h,h+.35,.005)
   const [x,d,r]=plan.umbrella,y=2.03,t=2.27,N=mobile?12:24
   for(let i=0;i<N;i++){const u=2*Math.PI*i/N,v=2*Math.PI*(i+1)/N,p=[x+r*Math.cos(u),y,d+r*Math.sin(u)],g=[x+r*Math.cos(v),y,d+r*Math.sin(v)];tri(p,g,[x,t,d],i%2?0xb3202a:0xc42b33);quad([p[0],y-.05,p[2]],[g[0],y-.05,g[2]],g,p,0x9c1b24);if(!mobile&&i%2)tube(p.map((c,j)=>j===1?c-.004:c),[x,t-.02,d],.005,0x3a2320,0,4,false)}
   post(x-.02,d,h,t+.05,.018,0x3b2a22,0);shadow((a+b)/2,(f+q)/2,.6,1.2)
  }
  // 戸口の敷物、列を分ける支柱と赤い帯、持ち帰りの案内札
  k.quad([-19.73,.036,.11],[-17.95,.036,.11],[-17.95,.036,1.23],[-19.73,.036,1.23],0x4a4a54,15);for(const [l,r,f,q]of [[-19.76,-17.92,.08,.11],[-19.76,-17.92,1.23,1.26],[-19.76,-19.73,.11,1.23],[-17.95,-17.92,.11,1.23]])level(l,r,f,q,.037,0x232428)
  belt(plan.posts,{tone:0xc3c4c2,kind:1,h:.92,base:.165});k.strap(plan.posts[0],plan.posts[1],0xc22a30,.94)
  {const [l,r,f,q]=plan.board,x=(l+r)/2,d=(f+q)/2;post(x,d,.0,.03,.15,0x4a3524,0,.15);post(x,d,.03,.98,.02,0x5b4029,6);box(l,r,.96,1.34,d-.012,d+.012,pine,6,'f');card(x,.975,d-.013,r-l-.03,.35,'sign')}
 }
 return {side:2048,lamp:()=>[1.05,.975,.83],print,build}
}
