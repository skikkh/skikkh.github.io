// 2階「好きやねん大阪 フードコート EAST SIDE」と、1階から上がる共用通路・階段1・昇降機。
// 位置は協会の図面、仕上げと看板は2025年4月18日の来場写真。写真に写らない厨房の奥と設備の細部は近似。
import * as T from './lib/three.module.min.js'
import {K,IN,OUT,DECK} from './water-east-visit-kit.js'
import {entry,upper} from './ext-w-water-east-boards.js'
import {F1,F2,X,Y,P1,P2,P3,P4,P5,PB,RIM,WIDE,stair,lift,west1,west2,core,service,walls,doors,pillars,rounds,terracePosts,terraceTables,stands,court,inside,frame,toWorld} from './water-east-visit-plan.js'
export const sash=0xb3a99e // 水辺側の窓枠。日なたの写真ではやや赤みの灰色
const alloy=0xdededc,steel=0xa5a6a5,dark=0x2a2c31,plaster=0xb9b8b6,white=0xe9e8e4,oak=0xc8b094,floor2=0xa9a8a5,floor1=0xa09f9d,black=0x17181a,led=0xfff8ea
// 屋根は Y1 へ下がる片流れ。断面図の水上・水下の梁天端から床版の下面を置く。
export const roof=v=>7.93+.6*Math.min(1,Math.max(0,v/RIM))
// 室内の外形を v=一定、u=一定の線で切る。
const cutline=(axis,at,ring)=>{const o=[];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],p=a[axis]-at,q=b[axis]-at;if(p<0!==q<0)o.push(a[1-axis]+(b[1-axis]-a[1-axis])*p/(p-q))}return o.sort((a,b)=>a-b)}
const shellRing=[P1,PB,P4,P3,P2]
const spanU=v=>cutline(1,v,shellRing),spanV=u=>cutline(0,u,shellRing)
// 壁に沿う局所座標。s は会場の実寸 m、d は室内へ。
export function along(k,name,draw){
 const w=walls[name],l=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]),f=l/w.length
 k.within(w.a[0],w.a[1],Math.atan2(w.b[1]-w.a[1],w.b[0]-w.a[0]),()=>draw(s=>s*f))
}
// アルミの方立・無目・ガラスと引分け扉。heads は横桟の高さ、gate は [扉の中心, 半幅, 番号, 上端]
export function glaze(k,name,s0,s1,y0,y1,{pitch=1.06,heads=[2.2],gate,zone=OUT,tone=alloy,bars}={}){
 along(k,name,S=>k.zoned(zone,()=>{
  const w=.028,d0=-.02,d1=.075,b=y0,t=y1
  const parts=gate?[[s0,gate[0]-gate[1]-.05],[gate[0]+gate[1]+.05,s1]]:[[s0,s1]]
  const stops=[]
  for(const [a,e] of parts){if(e-a<.1)continue;const n=Math.max(1,Math.round((e-a)/pitch));for(let i=0;i<=n;i++)stops.push(a+(e-a)*i/n)}
  const xs=bars||stops
  for(const x of xs)k.box(S(x)-w,S(x)+w,b,t,d0,d1,tone,K.metal,'tb')
  k.box(S(s0)-w,S(s1)+w,t-.06,t,d0-.004,d1+.004,tone,K.metal)
  const rail=(a,e)=>{k.box(S(a),S(e),b,b+.075,d0-.004,d1+.004,tone,K.metal,'b')}
  if(gate){rail(s0,gate[0]-gate[1]);rail(gate[0]+gate[1],s1)}else rail(s0,s1)
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],e=xs[i],mid=(a+e)/2,open=gate&&Math.abs(mid-gate[0])<gate[1]
   const rows=[b+.075,...heads.map(h=>y0+h),t-.06]
   for(let j=0;j<rows.length-1;j++){
    if(j)k.box(S(a)+w,S(e)-w,rows[j]-.028,rows[j]+.028,d0,d1,tone,K.metal,'lr')
    if(open&&!j)continue
    k.quad([S(a)+w,rows[j],.02],[S(e)-w,rows[j],.02],[S(e)-w,rows[j+1],.02],[S(a)+w,rows[j+1],.02],0xf4f8f8,K.glass)
   }
  }
  if(gate){
   const [c,h,n]=gate,head=y0+heads[0]
   k.box(S(c-h)-.05,S(c+h)+.05,head-.03,head+.11,-.07,.13,tone,K.metal);k.box(S(c)-.13,S(c)+.13,head+.02,head+.075,-.1,-.07,black,K.gloss)
   k.quad([S(c-h),head+.1,.02],[S(c+h),head+.1,.02],[S(c+h),t-.06,.02],[S(c-h),t-.06,.02],0xf4f8f8,K.glass)
   k.box(S(c-h),S(c+h),y0-.03,y0+.006,-.05,.13,0x8e8f8d,K.metal,'b')
   for(const s of [-1,1])k.moving(n,s,()=>{
    const a=S(s<0?c-h+.02:c+.004),e=S(s<0?c-.004:c+h-.02)
    for(const [p,q] of [[a,a+.055],[e-.055,e]])k.box(p,q,y0+.012,head-.03,.085,.125,tone,K.metal,'b')
    k.box(a,e,y0+.012,y0+.11,.085,.125,tone,K.metal);k.box(a,e,head-.1,head-.03,.085,.125,tone,K.metal)
    k.quad([a+.055,y0+.11,.105],[e-.055,y0+.11,.105],[e-.055,head-.1,.105],[a+.055,head-.1,.105],0xf4f8f8,K.glass)
   })
  }
 }))
}
// 内壁の一枚。開口は [左,右,下,上]
export const wall=(k,a,b,y0,y1,tone,holes=[],kind=0)=>{
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),p=(t,y)=>[a[0]+(b[0]-a[0])*t/l,y,a[1]+(b[1]-a[1])*t/l],put=(s,e,m,n)=>{if(e-s>.002&&n-m>.002)k.quad(p(s,m),p(e,m),p(e,n),p(s,n),tone,kind)}
 let x=0;for(const [s,e,m,n] of [...holes].sort((q,r)=>q[0]-r[0])){put(x,s,y0,y1);put(s,e,y0,m);put(s,e,n,y1);x=e}put(x,l,y0,y1)
 return p
}
function hbeam(k,p,q,h,w=.17,tone=steel){ // 上端が床版に付く H 形鋼。p,q は [u,y,v]
 const du=q[0]-p[0],dv=q[2]-p[2],l=Math.hypot(du,dv),nu=-dv/l*w/2,nv=du/l*w/2
 const s=(o,y,m)=>[o[0]+nu*m,o[1]+y,o[2]+nv*m]
 k.quad(s(p,-h,0),s(q,-h,0),s(q,0,0),s(p,0,0),tone,K.metal)
 for(const y of [-h,-.012])k.quad(s(p,y,-1),s(q,y,-1),s(q,y,1),s(p,y,1),tone,K.metal)
}
// ---- 上下をつなぐ階段・昇降機・通路 -----------------------------------------------
export function lobby(k){
 const s=stair,{box,quad,card}=k
 // 1階 共用通路の床と天井。壁は図面、仕上げ色は来場写真の明るい灰色の壁と灰色の床。
 const room=[[west1,cAt(west1)],[P1[0],P1[1]],[P1[0],23.72],[west1,23.72]]
 k.flat(room,F1,floor1,K.floor)
 const top=3.06
 k.flat([[west1,cAt(west1)-.06],[s.u0-.12,cAt(s.u0-.12)-.06],[s.u0-.12,23.72],[west1,23.72]],top,white)
 k.flat([[s.u0-.12,cAt(s.u0-.12)-.06],[P1[0]-.02,P1[1]-.06],[P1[0]-.02,s.well],[s.u0-.12,s.well]],top,white)
 for(const [u,v] of [[39.4,31.6],[39.4,29.2],[41.6,31.3],[41.6,29.0],[44.0,31.2],[45.9,31.2]]){k.box(u-.62,u+.62,top-.03,top-.004,v-.045,v+.045,led,K.lamp,'t')}
 // トイレ側の壁。開口は女性用・男性用・多機能の三か所。扉のない二つは曲がりの奥の壁まで見せる。
 const v0=23.72,L=cAt(west1)-v0
 // 男性用とバリアフリーの位置は来場者の写真 mamamap 107828、女性用は図面。案内板の面は ext-w-water-east-boards.js。
 const [da,db]=entry.door,[ma,mb]=entry.men,top2=F1+entry.head,edge=0xc2c1be,panel=0xb4b3b0,skirt=0x9a9b9b
 const holes=[[.12,1.62,F1,2.55],[da,db,F1,top2],[ma,mb,F1,top2]]
 wall(k,[west1,v0],[west1,cAt(west1)],F1,top,plaster,holes)
 for(const [a,b,h,d] of [[.12,1.62,2.55,1.7],[ma,mb,top2,entry.deep]]){
  k.flat([[west1,v0+a],[west1,v0+b],[west1-d,v0+b],[west1-d,v0+a]],F1+.002,d<1.5?0x9c9a95:0xa9a49b,d<1.5?K.floor:K.tile);k.flat([[west1,v0+a],[west1,v0+b],[west1-d,v0+b],[west1-d,v0+a]],h,white)
  quad([west1-d,F1,v0+a],[west1-d,F1,v0+b],[west1-d,h,v0+b],[west1-d,h,v0+a],d<1.5?plaster:0xc9c6bf)
  for(const t of [a,b])quad([west1,F1,v0+t],[west1-d,F1,v0+t],[west1-d,h,v0+t],[west1,h,v0+t],d<1.5?plaster:0xd4d1ca)
 }
 k.within(west1+.02,v0+1.94,Math.PI/2,()=>card(0,1.55,0,.36,.36,'restroom'))
 // 壁の前へ1cm出る細い枠、幅木、男性用の口の左の壁の扉
 const trim=(a,b,y0,y1,t=.012,tone=edge)=>box(west1-.01,west1+t,y0,y1,v0+a,v0+b,tone,K.gloss)
 for(const [a,b] of [entry.door,entry.men]){trim(a-.035,a,F1,top2+.035);trim(b,b+.035,F1,top2+.035);trim(a,b,top2,top2+.035)}
 for(const [a,b] of [[1.62,da-.035],[db+.035,ma-.035],[mb+.035,cAt(west1)-v0-.05]])trim(a,b,F1,F1+.055,.008,skirt)
 {const v=v0+ma+.008,u=west1-.53,w=west1-1.34;quad([u,F1+.01,v],[w,F1+.01,v],[w,top2-.03,v],[u,top2-.03,v],panel,K.gloss);for(const q of [u,w])box(q-.008,q+.008,F1,top2,v-.004,v+.008,edge,K.gloss);box(u-.065,u-.02,.96,1.06,v,v+.04,alloy,K.metal)}
 // バリアフリーの引き戸。右寄りに縦長の硝子、その下に換気の格子、縦の把手と錠。
 {const a=v0+da,b=v0+db,x=west1-.03,g=[v0+4.045,v0+4.175];quad([x,F1,a],[x,F1,b],[x,top2,b],[x,top2,a],panel,K.gloss)
  quad([x+.004,F1+1.07,g[0]],[x+.004,F1+1.07,g[1]],[x+.004,F1+1.92,g[1]],[x+.004,F1+1.92,g[0]],0x26282b,K.gloss)
  for(let y=.23;y<1.05;y+=.03)quad([x+.004,F1+y,g[0]],[x+.004,F1+y,g[1]],[x+.004,F1+y+.014,g[1]],[x+.004,F1+y+.014,g[0]],0x9d9c98)
  box(x+.035,x+.06,F1+.78,F1+1.21,v0+4.215,v0+4.24,alloy,K.metal);for(const y of [.80,1.17])box(x,x+.04,F1+y,F1+y+.02,v0+4.218,v0+4.237,alloy,K.metal)
  box(x,x+.012,F1+1.38,F1+1.50,v0+4.22,v0+4.25,0x3a3b3d,K.metal)}
 // 案内板の厚みと、その前の点状ブロック（30cm角2枚ずつ）
 for(const [a,b] of Object.values(entry.boards))box(west1+.002,west1+.018,F1+entry.low,F1+entry.high,v0+a,v0+b,black,K.gloss)
 for(const [a,b] of entry.tiles)for(let i=0;i<2;i++){const s=v0+a+i*.3,[p,q]=entry.out;k.flat([[west1+p+.002,s+.002],[west1+q-.002,s+.002],[west1+q-.002,s+.298],[west1+p+.002,s+.298]],F1+.004,0xc4a866,K.floor)
  for(let m=0;m<5;m++)for(let n=0;n<5;n++){const u=west1+p+.03+m*.06,v=s+.03+n*.06;box(u-.011,u+.011,F1+.003,F1+.009,v-.011,v+.011,0xcbb06c)}}
 // 設備室の斜めの壁、昇降機の箱
 const e=[[38.67,v0],[38.67,26.52],[39.6,27.13],[lift.u0,lift.v1]]
 wall(k,e[0],e[1],F1,top,plaster);wall(k,e[1],e[2],F1,top,plaster)
 wall(k,[west1,v0],[38.67,v0],F1,top,plaster)
 for(const v of [24.35,25.55])quad([38.655,F1,v],[38.655,F1,v+.8],[38.655,2.1,v+.8],[38.655,2.1,v],0xc4c3bd,K.gloss)
 for(const [y,h,n] of [[F1,top,1],[F2,roof(lift.v1),2]]){
  const c=lift.door,w=lift.half
  wall(k,[lift.u0,lift.v1],[lift.u1,lift.v1],y,h,plaster,[[c-w-lift.u0,c+w-lift.u0,y,y+2.15]])
  k.within(c,lift.v1,Math.PI,()=>{ // 扉は 24 人乗りの両引き。ステンレスの枠
   for(const t of [-1,1]){box(t<0?-w-.09:w,t<0?-w:w+.09,y,y+2.24,-.03,.09,0xb9babb,K.metal);quad([t<0?-w:.004,y,.06],[t<0?-.004:w,y,.06],[t<0?-.004:w,y+2.15,.06],[t<0?-w:.004,y+2.15,.06],0xa9abad,K.metal)}
   box(-w-.09,w+.09,y+2.15,y+2.24,-.03,.09,0xb9babb,K.metal);box(w+.24,w+.36,y+.95,y+1.25,-.015,.005,0xb9babb,K.metal);box(w+.285,w+.315,y+1.08,y+1.11,-.024,-.014,0xffe2a0,K.lamp)
   card(-w-.34,y+1.55,-.012,.28,.28,'liftSign');card(w+.42,y+1.55,-.012,.3,.3,'floor'+n)
  })
 }
 wall(k,[lift.u1,lift.v1],[lift.u1,s.back],F1,roof(26),plaster)
 // 階段。14段で踊り場、折り返して12段。下から見える裏面も同じ勾配で付ける。
 const tread=0x8f918f,riser=0x7b7e80,nose=0x3b3d40
 const flight=(u0,u1,v,dir,y,n)=>{
  for(let i=0;i<n;i++){
   const a=v+dir*i*s.pitch,b=a+dir*s.pitch,h=y+(i+1)*s.rise,low=h-s.rise
   quad([u0,low,a],[u1,low,a],[u1,h,a],[u0,h,a],riser)
   if(i<n-1){quad([u0,h,a],[u1,h,a],[u1,h,b],[u0,h,b],tread,K.mat);quad([u0,h+.003,a],[u1,h+.003,a],[u1,h+.003,a+dir*.045],[u0,h+.003,a+dir*.045],nose,K.gloss)
    for(const [u,m] of [[u0,1],[u1,1]])quad([u,low-.19*m,a],[u,low-.19+s.rise,b],[u,h+.02,b],[u,h+.02,a],steel,K.metal)}
  }
  const end=v+dir*(n-1)*s.pitch
  quad([u0,y-.17,v],[u1,y-.17,v],[u1,y+(n-1)*s.rise-.17,end],[u0,y+(n-1)*s.rise-.17,end],0x9b9d9f,K.metal)
 }
 flight(s.u0,s.u1,s.start,-1,F1,s.first);flight(s.u2,s.u3,s.up,1,s.mid,s.second)
 quad([s.u0,s.mid,s.land],[s.u3,s.mid,s.land],[s.u3,s.mid,s.back],[s.u0,s.mid,s.back],tread,K.mat)
 quad([s.u2,s.mid,s.land],[s.u3,s.mid,s.land],[s.u3,s.mid,s.up],[s.u2,s.mid,s.up],tread,K.mat)
 quad([s.u0,s.mid-.2,s.land],[s.u3,s.mid-.2,s.land],[s.u3,s.mid-.2,s.back],[s.u0,s.mid-.2,s.back],0x9b9d9f,K.metal)
 quad([s.u0,s.mid-.2,s.land],[s.u1,s.mid-.2,s.land],[s.u1,s.mid,s.land],[s.u0,s.mid,s.land],steel,K.metal)
 // 踊り場の下は設備の収まりが資料にないので、来場者が入れない壁で閉じる。
 wall(k,[s.u0,s.land+.6],[s.u1+.09,s.land+.6],F1,s.mid-.2,plaster);wall(k,[s.u1+.09,s.land+.6],[s.u1+.09,s.start-.6],F1,F1+1.0,plaster)
 // 階段まわりの壁
 wall(k,[s.u0-.02,s.back],[P1[0]-.1,s.back],F1,roof(24),plaster)
 wall(k,[lift.u1,s.back],[lift.u1,lift.v1],F1,roof(25),plaster)
 // 手すり。踏面から .85、二本目の外側は壁付け
 const rail=(u,pts,post=true)=>{for(let i=1;i<pts.length;i++){k.tube([u,pts[i-1][0]+.85,pts[i-1][1]],[u,pts[i][0]+.85,pts[i][1]],.019,0xc7c9ca,K.metal,8);if(post)k.tube([u,pts[i-1][0]+.5,pts[i-1][1]],[u,pts[i][0]+.5,pts[i][1]],.009,0xaeb0b2,K.metal,6)}
  if(post)for(const [y,v] of pts)k.tube([u,y,v],[u,y+.85,v],.016,0xaeb0b2,K.metal,6)}
 const fall=(v0,v1,y0,y1,n)=>Array.from({length:n+1},(_,i)=>[y0+(y1-y0)*i/n,v0+(v1-v0)*i/n])
 rail(s.u1+.035,fall(s.start,s.land,F1+s.rise,s.mid,6));rail(s.u2-.035,fall(s.up,s.top,s.mid+s.rise,F2,6));rail(s.u0+.06,fall(s.start,s.land,F1+s.rise,s.mid,6),false);rail(s.u3-.05,fall(s.up,s.top,s.mid+s.rise,F2,6),false)
 quad([s.u1+.035,s.mid,s.land],[s.u2-.035,s.mid,s.land],[s.u2-.035,s.mid+.88,s.land],[s.u1+.035,s.mid+.88,s.land],0xaeb0b2,K.metal)
 // 2階の吹抜けの縁。床の小口と格子の手すり
 const guard=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.115),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  quad([a[0],top,a[1]],[b[0],top,b[1]],[b[0],F2,b[1]],[a[0],F2,a[1]],plaster)
  for(let i=0;i<=n;i++){const [u,v]=at(i/n);k.tube([u,F2,v],[u,F2+1.08,v],i%8?.007:.02,dark,K.metal,i%8?5:8)}
  k.tube([a[0],F2+1.1,a[1]],[b[0],F2+1.1,b[1]],.021,dark,K.metal,8);k.tube([a[0],F2+.09,a[1]],[b[0],F2+.09,b[1]],.011,dark,K.metal,6)}
 guard([s.u0-.1,lift.v1+.02],[s.u0-.1,s.well]);guard([s.u0-.1,s.well],[s.u1+.09,s.well]);guard([s.u1+.09,s.well],[s.u1+.09,s.top])
 quad([s.u1+.09,top,s.top],[P1[0]-.1,top,s.top],[P1[0]-.1,F2,s.top],[s.u1+.09,F2,s.top],plaster)
 // X7 の内側。1階と2階とも窓の間は階段の側桁が見える
 k.quad([P1[0]-.1,3.0,s.back],[P1[0]-.1,3.0,RIM],[P1[0]-.1,F2+.04,RIM],[P1[0]-.1,F2+.04,s.back],plaster)
 // 柱
 for(const [u,v,y,h] of [[X[6],32.95,F1,top],[X[7]-.1,Y[5]-.05,F1,roof(32)],[X[6],Y[5]-.35,F2,roof(31)]])box(u-.15,u+.15,y,h,v-.15,v+.15,steel,0,'tb')
 // 入口まわりの掲示。上の帯はガラスの内側、置き看板は窓際
 along(k,'C',S=>k.zoned(IN,()=>{
  for(const [a,b,c] of [[1.62,3.3,'seat550'],[3.5,5.05,'foodCourt'],[5.2,7.0,'takeout']])card(S((a+b)/2),F1+2.27,.055,b-a,.62,c)
  k.quad([S(4.0),F1+.004,.35],[S(6.2),F1+.004,.35],[S(6.2),F1+.004,1.25],[S(4.0),F1+.004,1.25],0x4f4f55,K.mat)
  for(const [x,c,w,h] of [[.62,'gifuya',.86,.62],[1.55,'udon',.52,.74],[2.35,'hiyoko',.8,.55]])board(k,S(x),.42,w,h,c,true)
  for(const x of [7.75,8.85])board(k,S(x),.4,.62,.98,'courtBoard',true)
 }))
}
const cAt=u=>P1[1]+(P5[1]-P1[1])*(u-P1[0])/(P5[0]-P1[0])
// 足付きの献立板。x は中央、d は奥行。
export function board(k,x,d,w,h,cell,light=false){
 const y=F1,b=y+(h>.9?.32:.62),frameTone=light?0xc9cbcc:0x17181a
 for(const s of [-1,1]){k.tube([x+s*(w/2-.03),y,d-.05],[x+s*(w/2-.03),b+h,d+.05],.014,frameTone,K.metal,6);k.tube([x+s*(w/2-.03),y,d+.42],[x+s*(w/2-.03),b+h-.1,d+.07],.012,frameTone,K.metal,6)}
 k.box(x-w/2-.025,x+w/2+.025,b-.025,b+h+.025,d-.012,d+.02,frameTone,K.gloss);k.card(x,b,d-.015,w,h,cell)
}
// ---- 2階の広間 ------------------------------------------------------------------
export function hall(k){
 const {box,quad,card}=k,s=stair
 // 床。吹抜けを除いて四つに分ける
 const cut=s.u0-.1
 k.flat([[cut,RIM],PB,P4,P3,[cut,0]],F2,floor2,K.floor);k.flat([[cut,s.well],[P1[0],s.well],[P1[0],RIM],[cut,RIM]],F2,floor2,K.floor);k.flat([[s.u1+.09,s.top],[P1[0],s.top],[P1[0],s.well],[s.u1+.09,s.well]],F2,floor2,K.floor)
 // 屋根の床版と梁
 k.flat([P1,PB,P4,P3,P2],(u,v)=>roof(v),0xd6d4cf,K.deck)
 for(const v of [.6,Y[2],Y[3],Y[4],Y[5]-.1]){const [a,b]=spanU(v);hbeam(k,[a+.1,roof(v)-.05,v],[b-.1,roof(v)-.05,v],.42,.2)}
 for(let i=0;i<19;i++){const u=1.9+i*2.4,[a,b]=spanV(Math.min(u,WIDE-.2));if(b-a<1)continue;hbeam(k,[u,roof(a)-.03,a+.1],[u,roof(b)-.03,b-.1],.24,.12,0x969795)}
 // 窓より上の内壁
 for(const [a,b] of [[P1,PB],[PB,P4],[P4,P3]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*-.1,(b[0]-a[0])/l*.1],q=p=>[p[0]+n[0],p[1]+n[1]],A=q(a),B=q(b);quad([A[0],7.2,A[1]],[B[0],7.2,B[1]],[B[0],roof(b[1]),B[1]],[A[0],roof(a[1]),A[1]],plaster);quad([a[0],7.2,a[1]],[b[0],7.2,b[1]],[B[0],7.2,B[1]],[A[0],7.2,A[1]],alloy,K.metal)}
 // 西の壁（設備室、トイレ、厨房の開口）。設備室の北は通路へ開く
 const top=v=>roof(v)-.02,w=west2
 const face=(a,b,y0,y1)=>quad([w,y0,a],[w,y0,b],[w,y1??top(b),b],[w,y1??top(a),a],plaster)
 face(core.wc[1],core.eps,F2);face(core.south,core.wc[0],F2);quad([w,F2+upper.head,core.wc[0]],[w,F2+upper.head,core.wc[1]],[w,top(24),core.wc[1]],[w,top(24),core.wc[0]],plaster)
 quad([w,F2+2.95,core.eps],[w,F2+2.95,RIM],[w,top(32),RIM],[w,top(27),core.eps],plaster)
 wall(k,[w,core.eps],[lift.u0,core.eps],F2,top(27),plaster);wall(k,[lift.u0,core.eps],[lift.u0,lift.v1],F2,top(27),plaster)
 for(const v of [25.75,24.15]){quad([w-.012,F2,v],[w-.012,F2,v+.9],[w-.012,F2+2.1,v+.9],[w-.012,F2+2.1,v],0xe8e7e2,K.gloss);box(w-.05,w-.012,F2+.98,F2+1.02,v+.08,v+.2,alloy,K.metal)}
 // トイレ前の通路。扉は閉じたまま
 {const [a,b]=core.wc,e=43.45,h=F2+2.55;wall(k,[w,a],[e,a],F2,h,0xcfcdc7);wall(k,[w,b],[e,b],F2,h,0xcfcdc7);wall(k,[e,a],[e,b],F2,h,0xcfcdc7);k.flat([[w,a],[e,a],[e,b],[w,b]],h,white);box(40.2,41.4,h-.03,h-.004,22.94,23.03,led,K.lamp,'t')
  k.within(e-.012,(a+b)/2,-Math.PI/2,()=>{box(-.45,.45,F2,F2+2.1,-.02,0,0xd8cdb9,K.gloss);card(0,F2+1.5,-.03,.3,.3,'restroom',K.print,0,0xffffff,[.5,1,0,1])})
  k.within(41.15,a+.012,Math.PI,()=>{box(-.45,.45,F2,F2+2.1,-.02,0,0xd8cdb9,K.gloss);card(0,F2+1.5,-.03,.3,.3,'restroom',K.print,0,0xffffff,[0,.5,0,1])})
  // 口の枠、敷居の暗い線、案内板の厚み（mamamap 107738）。通路の右の壁の手前の戸は、板の間取り図のバリアフリーの口の位置。戸の姿は写真が無い。
  const t=F2+upper.head,tone=0xc2c1be;box(w-.015,w+.12,F2,t,a,a+.045,tone,K.gloss);box(w-.015,w+.12,F2,t,b-.045,b,tone,K.gloss);box(w-.015,w+.12,t-.045,t,a,b,tone,K.gloss)
  k.flat([[w+.1,a],[w+.14,a],[w+.14,b],[w+.1,b]],F2+.004,0x6b6863,K.metal);box(w-.018,w,F2+upper.low,F2+upper.high,a+upper.board[0],a+upper.board[1],0x1d1d1f,K.gloss)
  k.within(w+.76,a+.012,Math.PI,()=>box(-.5,.5,F2,F2+2.1,-.02,0,0xd8cdb9,K.gloss))}
 // 壁の料理の大判。4列2段
 k.within(w-.012,core.wc[0]-.98,-Math.PI/2,()=>{for(let i=0;i<8;i++)card(i%4*1.32+.42,F2+(i<4?2.22:1.12),0,.78,.98,'plate'+i)})
 k.within(w-.014,core.south+.45,-Math.PI/2,()=>card(0,F2+1.0,0,0.01,.01,'noFood'))
 // 柱と注意書き
 for(const [i,[u,v]] of pillars.entries()){
  if(v<core.line+.2&&u>service.u0-.2&&u>w)continue
  box(u-.15,u+.15,F2,roof(v)-.4,v-.15,v+.15,0xa8abaf,0,'tb');k.shadow(u,v,.34,.34,F2+.004)
  if(v>core.line+1&&u<w-1)for(const t of [0,Math.PI])k.within(u,v,t,()=>card(0,F2+1.35,-.156,.27,.72,'share'))
  if(v>core.line+1&&u<w-1)k.within(u,v,Math.PI/2,()=>card(0,F2+1.42,-.156,.27,.17,'noFood'))
 }
 for(const [u,v] of rounds){k.tube([u,F2,v],[u,roof(v)-.05,v],.1,0xa8abaf,K.metal,14);k.shadow(u,v,.24,.24,F2+.004)}
 services(k);shops(k);kiosk(k)
 // 階段を上がった正面の献立と、注文口へ向かう途中の献立。脚付きの黒い枠
 lift2(k,()=>{
  k.within(stands[0][0],stands[0][1],Math.PI/2,()=>board(k,0,0,.94,.69,'gifuya'))
  k.within(stands[1][0],stands[1][1],Math.PI,()=>board(k,0,0,.9,.65,'yokozuna'))
  k.within(stands[2][0],stands[2][1]-.02,Math.PI/2,()=>board(k,0,0,.6,.85,'udon',true))
 })
 // 窓際の黄色い帯。外へ向く
 along(k,'Y5',S=>{for(const [i,c] of ['bandUdon','bandYoshoku','bandChuka'].entries())card(S(.75+i*3.22+1.5),F2+.1,.1,3.0,.92,c)})
 // 窓の帯の裏は白い布地
 along(k,'Y5',S=>{for(let i=0;i<3;i++){const x=S(.75+i*3.22+1.5);quad([x+1.5,F2+.1,.106],[x-1.5,F2+.1,.106],[x-1.5,F2+1.02,.106],[x+1.5,F2+1.02,.106],0xf1ecc8)}})
}
// 1階基準の献立板を2階の床へ上げる
const lift2=(k,draw)=>{const q=k.quad,t=k.tube,b=k.box,c=k.card,h=F2-F1
 const up=p=>[p[0],p[1]+h,p[2]]
 k.quad=(a,b1,c1,e,...r)=>q(up(a),up(b1),up(c1),up(e),...r);const tri=k.tri;k.tri=(a,b1,c1,...r)=>tri(up(a),up(b1),up(c1),...r)
 try{draw()}finally{k.quad=q;k.tri=tri;k.tube=t;k.box=b;k.card=c}}
// 天井の設備。線状の灯り、空調、銀色のダクト、提灯
function services(k){
 const {box}=k,y=F2+3.12
 for(let j=0;j<7;j++){
  const v=10.9+j*3,[a,b]=spanU(v),end=Math.min(b,west2)-.7
  for(let u=a+1.3;u+2.2<end;u+=5.6){const e=Math.min(end,u+5.35);box(u,e,y,y+.055,v-.035,v+.035,0xdfe0de,K.metal,'b');k.quad([u,y,v-.032],[e,y,v-.032],[e,y,v+.032],[u,y,v+.032],led,K.lamp);k.quad([u,y+.002,v-.036],[e,y+.002,v-.036],[e,y+.03,v-.036],[u,y+.03,v-.036],led,K.lamp);k.quad([u,y+.002,v+.036],[e,y+.002,v+.036],[e,y+.03,v+.036],[u,y+.03,v+.036],led,K.lamp);for(const x of [u+.5,e-.5])k.tube([x,y+.05,v],[x,roof(v)-.1,v],.006,0x9da0a3,K.metal,4)}
 }
 const put=(u,v)=>inside(court,u,v)&&u<west2-1&&u>1.6
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
  const u=5.6+i*4.8,v=12.4+j*5.1,h=F2+3.3
  if(!put(u-.6,v-.6)||!put(u+.6,v+.6))continue
  box(u-.42,u+.42,h,h+.29,v-.42,v+.42,0xa9abac,K.metal);box(u-.5,u+.5,h-.045,h,v-.5,v+.5,0x222326,K.gloss);for(let t=-3;t<4;t++)box(u-.3,u+.3,h-.052,h-.045,v+t*.085-.012,v+t*.085+.012,0x3a3b3f,0,'t')
  k.tube([u+.42,h+.17,v],[u+2.0,h+.36,v],.1,0xcfd1d2,K.duct,10);for(const [a,b] of [[-.36,-.36],[.36,.36]])k.tube([u+a,h+.29,v+b],[u+a,roof(v)-.05,v+b],.007,0x9da0a3,K.metal,4)
 }
 for(const [v,r,h] of [[13.2,.23,3.62],[22.6,.19,3.72],[27.6,.16,3.6]]){const [a,b]=spanU(v),e=Math.min(b,west2)-.1;for(let u=a+1;u<e-1;u+=2.4){const q=Math.min(e,u+2.38);k.tube([u,F2+h,v],[q,F2+h,v],r,0xd2d4d5,K.duct,14);k.tube([u-.02,F2+h,v],[u+.05,F2+h,v],r+.014,0xb9bbbd,K.metal,14)}}
 box(service.u0+.4,west2-.2,F2+3.42,F2+3.86,10.05,10.85,0xc4c7c9,K.metal);for(let u=service.u0+1.6;u<west2-1;u+=1.5)box(u,u+.05,F2+3.4,F2+3.88,10.03,10.87,0xa9acae,K.metal)
 for(const u of [9.2,15.4,24.1,30.3]){const [a,b]=spanV(u);k.tube([u,F2+3.95,Math.max(a+.6,11)],[u,F2+3.95,b-.5],.085,0xcfd1d2,K.duct,10);k.tube([u+.26,F2+3.99,Math.max(a+.6,11)],[u+.26,F2+3.99,b-.5],.06,0xcfd1d2,K.duct,8)}
 let n=0
 for(let j=0;j<5;j++)for(let i=0;i<9;i++){
  const v=11.6+j*4.05,u=4+i*4.15+(j%2)*1.9;if(!put(u,v)||!put(u+.3,v+.3))continue
  const red=(i+j)%2===0,h=F2+2.62,r=.155,prof=[[.06,h-.17],[.115,h-.145],[.15,h-.07],[r,h],[.15,h+.07],[.115,h+.145],[.06,h+.17]],N=12
  for(let q=1;q<prof.length;q++)for(let a=0;a<N;a++){const [r0,y0]=prof[q-1],[r1,y1]=prof[q],f=a/N*Math.PI*2,g=(a+1)/N*Math.PI*2,cy=t=>(t-h+.17)/.34;k.quad([u+r0*Math.cos(f),y0,v+r0*Math.sin(f)],[u+r0*Math.cos(g),y0,v+r0*Math.sin(g)],[u+r1*Math.cos(g),y1,v+r1*Math.sin(g)],[u+r1*Math.cos(f),y1,v+r1*Math.sin(f)],0xffffff,K.lantern,red?'lanternRed':'lanternBlue',[(a/N+n*.37)%1,(a/N+n*.37)%1+1/N,cy(y0),cy(y1)])}
  for(const t of [-1,1])k.tube([u,h+t*.165,v],[u,h+t*.2,v],.065,red?0xb3202a:0x2c3f8c,K.gloss,12,true);k.tube([u,h+.2,v],[u,roof(v)-.1,v],.004,0x2a2b2d,K.metal,4);n++
 }
 return n
}
// 注文口。Y2 の線に面して右から、ぎふや、返却口、日本一の串かつ横綱、万福うどん。左の壁の続きがひよこ飯店。
function shops(k){
 const {box,quad,card,tube}=k,y=F2,L=core.line,front=L+1.06
 // 厨房の床・奥壁。奥は資料がないため、白い壁と金属の棚だけに留める
 const deep=3.4
 quad([service.u0,y+.003,L-deep],[WIDE-.2,y+.003,L-deep],[WIDE-.2,y+.003,L+.9],[service.u0,y+.003,L+.9],0x8b8c8a,K.tile);quad([west2,y+.003,L],[west2+3.6,y+.003,L],[west2+3.6,y+.003,core.south],[west2,y+.003,core.south],0x8b8c8a,K.tile)
 wall(k,[service.u0,L-deep],[WIDE-.1,L-deep],y,roof(5),0xdcdcd8);wall(k,[west2+3.6,L-deep],[west2+3.6,core.south],y,roof(14),0xdcdcd8);wall(k,[west2,core.south],[west2+3.6,core.south],y,roof(14),0xdcdcd8);wall(k,[service.u0,0],[service.u0,L+.02],y,roof(6),plaster)
 wall(k,[service.u0,0],[P3[0]+.2,.12],y,roof(1),plaster)
 // 厨房の灯り、棚、寸胴
 for(let u=service.u0+1.2;u<west2+2;u+=2.9)box(u,u+1.3,y+2.75,y+2.79,L-1.75,L-1.6,led,K.lamp,'t')
 for(let u=service.u0+.5;u<west2+2;u+=2.05){const v=L-deep+.32;for(const h of [.86,1.42,1.86])box(u,u+1.75,y+h-.03,y+h,v-.25,v+.25,0xb6b9bb,K.metal);for(const [a,b] of [[.03,-.22],[1.72,-.22],[.03,.22],[1.72,.22]])tube([u+a,y,v+b],[u+a,y+1.9,v+b],.014,0xa7aaac,K.metal,5)
  for(let i=0;i<4;i++){const x=u+.24+i*.42,z=i%3;if(z===0)k.turned(x,v,[[.12,y+.86],[.13,y+1.1],[0,y+1.1]],0xc3c6c8,K.metal,12);else if(z===1)box(x-.16,x+.16,y+.86,y+1.05,v-.17,v+.17,0xb7bbbe,K.metal);else for(let q=0;q<4;q++)k.turned(x,v,[[.05,y+.86+q*.035],[.1,y+.91+q*.035]],0xe9e7df,K.gloss,12);box(x-.15,x+.15,y+1.42,y+1.42+.1+.08*(i%2),v-.16,v+.16,[0xd9d3c4,0xb98a52,0xdfe0de][i%3])}}
 // 店ごとの間口。x は客から見て右
 const bay=(u1,w,draw)=>k.within(u1,L,Math.PI,()=>draw(w)) // 局所 d は厨房側へ正、客側は負
 const counter=(a,b,tone=oak,kind=K.wood,h=.96,tag=true)=>{box(a,b,y,y+h-.045,-1.04,-.38,tone,kind,'b');box(a-.02,b+.02,y+h-.045,y+h,-1.07,-.34,0xb7bbbe,K.metal);box(a,b,y,y+.09,-1.045,-1.03,dark,0,'b')}
 const fascia=(a,b,y0,y1,tone,kind=K.wood,d=-.55)=>{box(a,b,y+y0,y+y1,d,d+.12,tone,kind);quad([a,y+y1,d],[b,y+y1,d],[b,roof(L)-.42,d+.1],[a,roof(L)-.42,d+.1],plaster)}
 const hang=(x,cell)=>{for(const s of [-.15,.15])tube([x+s,y+2.36,-1.0],[x+s,y+2.62,-.6],.003,0x55585b,K.metal,4);card(x,y+2.13,-1.0,.4,.235,cell);quad([x+.2,y+2.13,-.996],[x-.2,y+2.13,-.996],[x-.2,y+2.365,-.996],[x+.2,y+2.365,-.996],0xf6f6f3)}
 const register=x=>{box(x-.17,x+.17,y+.96,y+1.0,-.82,-.5,0x2b2d30,K.gloss);quad([x+.15,y+1.0,-.62],[x-.15,y+1.0,-.62],[x-.15,y+1.27,-.7],[x+.15,y+1.27,-.7],0x9cc3d8,K.lamp);quad([x-.15,y+1.0,-.61],[x+.15,y+1.0,-.61],[x+.15,y+1.27,-.69],[x-.15,y+1.27,-.69],0x25272a,K.gloss)
  k.turned(x+.34,-.72,[[.045,y+.96],[.045,y+1.07],[0,y+1.07]],0x2b2d30,K.gloss,10)}
 const trays=x=>{for(let i=0;i<9;i++)box(x-.21,x+.21,y+.96+i*.016,y+.97+i*.016,-.98,-.66,0xeae4d2,K.gloss)}
 // 新世界ぎふや
 bay(37.6,3.4,w=>{
  counter(0,w,0xe7e2d6,K.gloss);fascia(0,w,2.42,3.86,0xe9eef2,0);card(w/2,y+2.5,-.565,w-.1,1.33,'gifuyaSign',K.board)
  // 赤白の日よけ。面ごとに折り、下端は波形
  for(let i=0;i<22;i++){const a=i*w/22,b=(i+1)*w/22,t=i%2?0xfaf6ee:0xc4202e;quad([a,y+2.42,-.56],[b,y+2.42,-.56],[b,y+2.17,-1.0],[a,y+2.17,-1.0],t);k.tri([a,y+2.17,-1.0],[b,y+2.17,-1.0],[(a+b)/2,y+2.06,-1.0],t);k.tri([a,y+2.17,-1.0],[a,y+2.42,-.56],[a,y+2.17,-.56],i===0?0xc4202e:t)}
  hang(.75,'order');hang(2.65,'pickup');register(.75);trays(2.4)
 })
 // 返却口
 bay(34.05,2.5,w=>{
  fascia(0,w,2.3,3.3,0xb9bec1,K.metal);card(w/2,y+2.36,-.565,w-.16,.86,'returnSign',K.board)
  box(0,.08,y,y+3.3,-1.0,-.4,oak,K.wood);box(w-.08,w,y,y+3.3,-1.0,-.4,oak,K.wood);counter(.08,w-.08,oak,K.wood,.86);card(w/2,y+1.62,-.98,.86,.47,'trayReturn')
  for(let i=0;i<3;i++)for(let j=0;j<6;j++)box(.32+i*.66,.32+i*.66+.46,y+.86+j*.022,y+.872+j*.022,-.92,-.56,0xeae4d2,K.gloss)
  for(const x of [.4,1.1,1.8])k.turned(x,-.5,[[.0,y+.99],[.05,y+.99],[.08,y+1.05],[.078,y+1.05],[.045,y+1.0]],0xe9e7df,K.gloss,12)
 })
 // 日本一の串かつ横綱
 bay(31.4,5.8,w=>{
  counter(0,w);fascia(0,w,2.36,3.95,0xcdb18f)
  for(let i=0;i<30;i++)box(i*w/30,i*w/30+.012,y+2.36,y+3.95,-.556,-.55,0xa57c50,K.wood)
  card(.95,y+2.6,-.575,1.36,1.22,'yokozunaMenu',K.board);card(4.72,y+2.6,-.575,1.36,1.22,'yokozunaMenu2',K.board);box(1.98,3.76,y+2.86,y+3.9,-.62,-.55,black,K.gloss);card(2.87,y+2.9,-.626,1.7,.96,'screenKushi',K.board)
  card(2.87,y+2.42,-.64,2.35,.4,'yokozunaName',K.decal);for(const x of [1.8,3.94])for(const h of [2.92,3.34])card(x,y+h,-.6,.3,.3,'crest',K.decal)
  // 長い提灯
  const N=16,lx=5.52;for(let q=0;q<6;q++)for(let a=0;a<N;a++){const R=[.12,.155,.165,.165,.165,.155,.12],y0=y+2.34+q*.25,f=a/N*Math.PI*2,g=(a+1)/N*Math.PI*2;k.quad([lx+R[q]*Math.cos(f),y0,-.78+R[q]*Math.sin(f)],[lx+R[q]*Math.cos(g),y0,-.78+R[q]*Math.sin(g)],[lx+R[q+1]*Math.cos(g),y0+.25,-.78+R[q+1]*Math.sin(g)],[lx+R[q+1]*Math.cos(f),y0+.25,-.78+R[q+1]*Math.sin(f)],0xffffff,K.lantern,'osakaLantern',[(a/N+.25)%1,(a/N+.25)%1+1/N,q/6,(q+1)/6])}
  for(const h of [2.32,3.84])tube([lx,y+h-.02,-.78],[lx,y+h+.02,-.78],.125,0x1b1918,K.gloss,14,true)
  hang(1.0,'pickup');hang(4.2,'order');register(4.2);trays(1.7)
  // 紙コップと給水機
  box(.12,.42,y+.96,y+1.5,-.86,-.5,0x2a6f8f,K.gloss);box(.15,.39,y+1.5,y+1.72,-.82,-.54,0xd8dadb,K.gloss)
 })
 // 万福うどん
 bay(25.4,5.6,w=>{
  counter(0,w,0xc2a582);fascia(0,w,2.36,3.95,0xcbb08d)
  for(let j=0;j<5;j++)box(0,w,y+2.36+j*.32,y+2.372+j*.32,-.556,-.55,0xa0764a,K.wood)
  for(const [x,a,h,c] of [[1.05,1.6,.97,'udonMenuA'],[4.5,1.95,.92,'udonMenuB']])card(x,y+2.86,-.575,a,h,c,K.board)
  box(2.0,3.44,y+2.98,y+3.84,-.62,-.55,black,K.gloss);card(2.72,y+3.01,-.626,1.38,.8,'screenUdon',K.board);card(2.76,y+2.4,-.64,2.0,.47,'manpuku',K.decal)
  hang(.95,'pickup');hang(4.35,'order');register(4.35);trays(3.4)
  for(const x of [2.0,2.35,2.7]){tube([x,y+1.62,-.62],[x,y+2.36,-.62],.004,0x9da0a3,K.metal,4);k.turned(x,-.62,[[.085,y+1.4],[.03,y+1.6],[0,y+1.62]],0xc9ccce,K.metal,12)}
  // 薬味の台
  for(let i=0;i<4;i++)box(2.05+i*.24,2.25+i*.24,y+.96,y+1.02,-.95,-.72,[0xe8c053,0xb7472a,0xb23a4a,0x567a35][i],0)
  // 厨房側の板壁
  quad([0,y+.9,.9],[w,y+.9,.9],[w,y+2.4,.9],[0,y+2.4,.9],0xd3c0a3,K.wood)
 })
 // ひよこ飯店。左の壁の続きに開く
 k.within(west2,core.south-.05,-Math.PI/2,()=>{
  const w=core.south-L-1.2
  box(0,.1,y,y+3.6,-.02,.3,plaster);box(.1,w,y,y+.92,.02,.6,0xc4202e,K.gloss);box(.1,w+.02,y+.92,y+.96,-.02,.64,0xb7bbbe,K.metal)
  box(.05,2.35,y+2.3,y+3.72,-.06,.06,0x7d1218,K.gloss);card(1.2,y+2.33,-.066,2.26,1.36,'hiyokoSign');quad([.05,y+3.72,.0],[w,y+3.72,.0],[w,roof(11)-.1,.0],[.05,roof(14)-.1,.0],plaster)
  box(2.4,w,y+2.36,y+3.5,-.04,.06,0xe9eef2,0);card((2.4+w)/2,y+2.5,-.045,w-2.5,.86,'gifuyaBox',K.board)
  for(let i=0;i<8;i++)quad([.3+i*.27,y+1.92,.05],[.5+i*.27,y+1.92,.05],[.5+i*.27,y+2.26,.05],[.3+i*.27,y+2.26,.05],0xf4d62a)
  card(.62,y+1.1,.02,.86,.6,'hiyoko');card(2.0,y+2.05,-.03,.4,.235,'order');card(3.3,y+2.05,-.03,.4,.235,'pickup')
 })
 // 行列の帯
 for(const [u,n] of [[27.4,3],[21.6,3]])for(let i=0;i<n;i++){const a=u+i*1.5,v=L+2.35;k.turned(a,v,[[.16,y+.01],[.15,y+.03],[.024,y+.05],[.024,y+.92],[0,y+.94]],0xb9bbbd,K.metal,12);if(i<n-1)quad([a,y+.8,v],[a+1.5,y+.8,v],[a+1.5,y+.85,v],[a,y+.85,v],0xc4202e)}
}
// 窓側の売場。温蔵ケース3台と値札、飲料の平台。4月18日の写真 20〜22
function kiosk(k){
 const {box,quad,card,tube}=k,y=F2
 k.within(26.2,30.1,0,()=>{
  for(const x of [-1.85,0,1.85]){box(x-.9,x+.9,y+.7,y+.73,0,.62,0xe9e4da,0);quad([x-.9,y+.3,-.005],[x+.9,y+.3,-.005],[x+.9,y+.73,-.005],[x-.9,y+.73,-.005],0xf0ece3);for(const s of [-.7,.7])for(const d of [.08,.54])tube([x+s,y,d],[x+s,y+.7,d],.017,0x2a2b2d,K.metal,6)
   // ケース。赤い枠と三段の棚
   box(x-.62,x+.62,y+.73,y+.87,.08,.58,0xb3202a,K.gloss);box(x-.6,x+.6,y+1.4,y+1.44,.26,.56,0xb3202a,K.gloss);box(x-.62,x+.62,y+.87,y+1.4,.55,.58,0xc9ccce,K.metal)
   for(const s of [-.61,.61])box(x+s-.012,x+s+.012,y+.87,y+1.42,.2,.56,0xb3202a,K.gloss)
   quad([x-.6,y+.87,.09],[x+.6,y+.87,.09],[x+.6,y+1.28,.12],[x-.6,y+1.28,.12],0xffffff,K.glass);quad([x-.6,y+1.28,.12],[x+.6,y+1.28,.12],[x+.6,y+1.42,.27],[x-.6,y+1.42,.27],0xffffff,K.glass)
   for(const h of [.885,1.07,1.24]){box(x-.58,x+.58,y+h,y+h+.008,.16,.53,0xbfc2c4,K.metal);for(let i=0;i<9;i++){const a=x-.5+i*.125,t=(i+Math.round(h*10))%4;if(t===0)k.turned(a,.34,[[.0,y+h+.01],[.05,y+h+.02],[.055,y+h+.05],[0,y+h+.075]],0xb8702a,0,8);else if(t===1)tube([a,y+h+.03,.22],[a,y+h+.03,.44],.022,0x9a4a22,0,7,true);else if(t===2)box(a-.045,a+.045,y+h+.008,y+h+.05,.24,.45,0xd9a24a,0);else for(let q=0;q<5;q++)k.turned(a+(q%2-.5)*.045,.25+q*.045,[[0,y+h+.01],[.024,y+h+.03],[0,y+h+.055]],0xc58338,0,6)}}
  }
  for(let i=0;i<8;i++)card(-2.45+i*.44,y+.24,-.014,.17,.46,'snack'+i);card(1.62,y+.36,-.014,.27,.32,'cashless')
 })
 // 平台の冷蔵庫と常温の飲み物、置き看板
 const [u,v,a,b]=[31.9,29.9,.9,.42]
 k.within(u,v,0,()=>{box(-a,a,y+.08,y+.62,-b,b,0xdfe1e2,K.gloss);box(-a,a,y,y+.08,-b+.05,b-.05,dark);for(const [p,q,m,n] of [[-a,a,-b,-b+.05],[-a,a,b-.05,b],[-a,-a+.05,-b,b],[a-.05,a,-b,b]])box(p,q,y+.62,y+.84,m,n,0xb7bbbe,K.metal);quad([-a,y+.6,-b],[a,y+.6,-b],[a,y+.6,b],[-a,y+.6,b],0xf2f2ee)
  for(let i=0;i<13;i++)for(let j=0;j<5;j++){const x=-a+.16+i*.122,d=-b+.13+j*.14,t=i<4?0x3a1d12:i<7?0xb8791f:i<9?0xdfe9da:0xbcd7ea;k.turned(x,d,[[.031,y+.6],[.032,y+.74],[.013,y+.785],[.013,y+.81],[0,y+.81]],t,K.gloss,8);tube([x,y+.795,d],[x,y+.82,d],.015,i<7?0xf2f2ee:i<9?0x8cc63f:0xf5f5f5,K.gloss,8,true)}
 })
 lift2(k,()=>k.within(stands[3][0],stands[3][1]-.2,0,()=>board(k,0,0,.62,1.0,'drinkBoard',true)))
 // 段ボール箱
 for(let i=0;i<9;i++){const x=28.95+(i%3)*.42,h=Math.floor(i/3)*.31;box(x,x+.4,y+h,y+h+.3,31.05,31.45,[0xb98a58,0x4d8fc2,0xc99a63,0x2f8f86][i%4])}
}
// 外の窓とテラス
export function facade(k){
 const D=doors
 glaze(k,'C',.03,9.96,F1,3.04,{bars:[.03,.92,1.81,2.71,3.9,5.11,6.32,7.22,8.12,9.04,9.96].filter(x=>Math.abs(x-5.11)>.1),gate:[D.main.at,D.main.half,1]})
 glaze(k,'X7',24.78,32.55,F1,3.04,{pitch:1.08})
 glaze(k,'X7',25.33,32.55,F2,7.22,{pitch:.92})
 const mid=(D.east.at+D.west.at)/2
 glaze(k,'Y5',.03,mid,F2,7.22,{pitch:1.02,gate:[D.east.at,D.east.half,2],zone:DECK});glaze(k,'Y5',mid,33.15,F2,7.22,{pitch:1.02,gate:[D.west.at,D.west.half,3],zone:DECK})
 glaze(k,'B',7.45,25.86,F2,7.22,{pitch:.92,heads:[2.3],tone:sash});glaze(k,'A',.03,26.6,F2,7.22,{pitch:.92,heads:[2.3],tone:sash})
 // テラスの卓と椅子は席と同じ形で別に並べる。床の排水目地だけを足す
 k.zoned(DECK,()=>{for(const [u,v] of terraceTables)k.shadow(u,v,.75,.5,F2+.008)})
}
// ---- 繰り返す家具 ---------------------------------------------------------------
export function tableShape(k){k.local(()=>{const {box}=k
 box(-.35,.35,.70,.735,-.595,.595,0xcebba3,K.wood);for(const v of [-.36,.36]){box(-.03,.03,.03,.7,v-.03,v+.03,black,K.metal,'tb');box(-.28,.28,.0,.03,v-.032,v+.032,black,K.metal,'b')}
 box(-.03,.03,.655,.7,-.4,.4,black,K.metal);k.shadow(0,0,.5,.78,.004)
})}
// 灰茶の樹脂椅子。背の抜きと、上端の凸形の欠きを写真16に合わせる。前は +x。
export function chairShape(k){k.local(()=>{const {box,quad}=k,c=0x8e8780,g=K.gloss
 box(-.2,.2,.425,.45,-.2,.2,c,g)
 for(const [x,v] of [[.18,-.18],[.18,.18]])box(x-.014,x+.014,0,.43,v-.014,v+.014,c,g,'tb')
 for(const v of [-.185,.185]){for(const [a,b,y0,y1] of [[-.235,-.19,0,.44],[-.19,-.245,.44,.80]])for(const d of [-.014,.014])quad([a-.014,y0,v+d],[a+.014,y0,v+d],[b+.014,y1,v+d],[b-.014,y1,v+d],c,g)
  for(const [a,b,y0,y1] of [[-.235,-.19,0,.44],[-.19,-.245,.44,.80]])for(const s of [-.014,.014])quad([a+s,y0,v-.014],[a+s,y0,v+.014],[b+s,y1,v+.014],[b+s,y1,v-.014],c,g)}
 const back=(v0,v1,y0,y1)=>{const x=y=>-.19-(y-.44)*.153;for(const s of [-.009,.009])quad([x(y0)+s,y0,v0],[x(y0)+s,y0,v1],[x(y1)+s,y1,v1],[x(y1)+s,y1,v0],c,g);quad([x(y1)-.009,y1,v0],[x(y1)+.009,y1,v0],[x(y1)+.009,y1,v1],[x(y1)-.009,y1,v1],c,g)}
 back(-.185,.185,.765,.815);back(-.085,.085,.45,.70);back(-.085,-.045,.70,.735);back(.045,.085,.70,.735);back(-.02,.02,.70,.72)
 k.shadow(0,0,.27,.27,.004)
})}
export const placing=(u,y,v,turn=0)=>{
 const {ex,ey,su,sv}=frame,[x,z]=toWorld(u,v),c=Math.cos(turn),s=Math.sin(turn)
 const at=(p,q)=>[ex[0]*su*p+ey[0]*sv*q,ex[1]*su*p+ey[1]*sv*q],a=at(c,s),b=at(-s,c)
 return new T.Matrix4().set(a[0],0,b[0],x, 0,1,0,y, a[1],0,b[1],z, 0,0,0,1)
}
