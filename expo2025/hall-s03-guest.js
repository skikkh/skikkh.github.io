// 出口の前室と、窓・開いた扉から見えるタイル張りの客間。20250606_091341、IMG_8821、映像01:01〜01:05。
import {rooms,doors,level as Y} from './hall-s03-plan.js'
import {K,tau} from './hall-s03-kit.js'
import {windows} from './hall-s03-light.js'
const plaster=0xe6e2da,frame=0xe9e8e4,green=0x2c6a4c
export function guest(b,random){
 // 前室。既設の開口から花の回廊へ直進し、左に客間の緑の扉、右の壁に額。
 {
  const [a0,a1,c0,c1,top]=rooms.lobby,d=doors.guestDoor
  b.room([.44,.42,.38],[[14.2,3.05,-2.7,.9,.78,.6,null,0],[17,3.05,-2.7,.9,.78,.6,null,0]])
  b.flat(a0,a1,c0,c1,Y,0x8a898b,{kind:K.floor,seg:.4});b.flat(a0,a1,c0,c1,top,0xb9b4ab,{down:true,seg:.6})
  b.wall([a0,c0],[a1,c0],Y,top,plaster,{seg:.4,open:[[d[0]-a0,d[1]-a0,Y+d[4]],[15.78-a0,a1-a0-.001,top-.12]]})
  b.wall([a0,c1],[a0,c0],Y,top,plaster,{seg:.4});b.wall([a1,c0],[a1,c1],Y,top,plaster,{seg:.4});b.wall([15.73,c1],[a0,c1],Y,top,plaster,{seg:.4})
  // IMG_8712：開口の右壁に額が二列。画面の中身は読めないので台紙の濃淡だけ。
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){const y=1.02+j*.4,c=c0+.42+i*.44;b.box(a1-.012,y,c,.02,.3,.24,0x1b1a1c);b.box(a1-.024,y,c,.004,.24,.18,[.3+.05*j,.27+.05*i,.24])}
  for(const a of [14.2,17]){b.lathe(a,top-.004,-2.7,[[0,-.006],[.05,-.006],[.056,0]],[1.2,1.1,.92],{n:14,raw:true,kind:K.glow})}
  b.box(16.95,Y+.004,-.16,.78,.004,.05,0x4a4a4e)
 }
 const [a0,a1,c0,c1,top]=rooms.guest,d=doors.guestDoor
 const w=windows
 b.room([.5,.49,.46],[[13.95,2.35,-5.4,1.35,1.08,.72,null,0],[15.3,2,-4.4,.8,.86,.92,null,0],[15.3,2,-6.3,.6,.64,.7,null,0]])
 b.flat(a0,a1,c0,c1,Y,0x77787c,{kind:K.floor,seg:.4})
 b.flat(a0,a1,c0,c1,top,plaster,{down:true,seg:.6});for(let i=0;i<7;i++)b.box((a0+a1)/2,top-.07,c1-.35-i*.57,a1-a0,.14,.16,0xf0ede6)
 // 緑の角タイル、黄の縁取り、星形の連続柄、黒い見切り。窓と扉を避けて割る。
 const tiled=(S,E,open=[])=>{
  const L=Math.hypot(E[0]-S[0],E[1]-S[1]),at=(s,o=.004)=>{const x=(E[0]-S[0])/L,z=(E[1]-S[1])/L;return [S[0]+x*s-z*o,S[1]+z*s+x*o]}
  const clear=(s0,s1,l,h)=>{ // 開口で切り分けて残りの矩形を返す
   let parts=[[s0,s1,l,h]]
   for(const [o0,o1,ol,oh] of open)parts=parts.flatMap(([p,q,y,t])=>{
    if(o0>=q||o1<=p||ol>=t||oh<=y)return [[p,q,y,t]]
    const r=[];if(o0>p)r.push([p,o0,y,t]);if(o1<q)r.push([o1,q,y,t]);const m=Math.max(p,o0),n=Math.min(q,o1);if(ol>y)r.push([m,n,y,ol]);if(oh<t)r.push([m,n,oh,t]);return r
   })
   return parts
  }
  const run=(name,s0,s1,l,h,tw,th,kind)=>{
   for(let y=l;y<h-.004;y+=th)for(let s=s0;s<s1-.004;s+=tw)for(const [p,q,yy,t] of clear(s,Math.min(s1,s+tw),y,Math.min(h,y+th))){
    const A=at(p),B=at(q),R=[(p-s)/tw,(q-s)/tw,(yy-y)/th,(t-y)/th]
    b.tile([[A[0],yy,A[1]],[B[0],yy,B[1]],[B[0],t,B[1]],[A[0],t,A[1]]],name,R,kind)
   }
  }
  const strip=(l,h,color,s0=0,s1=L)=>{for(const [p,q,y,t] of clear(s0,s1,l,h)){const A=at(p,.007),B=at(q,.007);b.quad([[A[0],y,A[1]],[B[0],y,B[1]],[B[0],t,B[1]],[A[0],t,A[1]]],color,{kind:K.gloss,seg:.6})}}
  run('edge',0,L,Y,Y+.15,1.2,.15,K.gloss)
  run('glaze',0,L,Y+.15,Y+.99,1.12,.56,K.gloss)
  strip(Y+.99,Y+1.02,0x17151a);run('edge',0,L,Y+1.02,Y+1.17,1.2,.15,K.gloss);strip(Y+1.17,Y+1.2,0x17151a)
  run('edge2',0,.15,Y+1.2,Y+2.82,.15,1.2,K.gloss);run('edge2',L-.15,L,Y+1.2,Y+2.82,.15,1.2,K.gloss)
  strip(Y+1.2,Y+2.7,0x17151a,.15,.19);strip(Y+1.2,Y+2.7,0x17151a,L-.19,L-.15)
  run('star',.19,L-.19,Y+1.2,Y+2.64,.6,.6,K.gloss)
  strip(Y+2.64,Y+2.68,0x17151a,.15,L-.15);run('edge',.15,L-.15,Y+2.68,Y+2.83,1.2,.15,K.gloss);strip(Y+2.83,Y+2.86,0x17151a)
  for(const [p,q,l,h] of clear(0,L,Y+2.86,top)){const A=at(p),B=at(q);b.quad([[A[0],l,A[1]],[B[0],l,B[1]],[B[0],h,B[1]],[A[0],h,A[1]]],plaster,{seg:.5})}
 }
 tiled([a0,c1],[a0,c0]);tiled([a0,c0],[a1,c0])
 tiled([a1,c0],[a1,c1],w.map(([p,q,l,h])=>[p-c0,q-c0,l,h]))
 tiled([a1,c1],[a0,c1],[[a1-d[1],a1-d[0],Y,Y+d[4]]])
 // 奥の壁の生命樹のタイル画
 const mid=(a0+a1)/2
 b.quad([[mid-.32,Y+1.2,c0+.012],[mid+.32,Y+1.2,c0+.012],[mid+.32,Y+2.64,c0+.012],[mid-.32,Y+2.64,c0+.012]],[1,1,1],{art:'mural',kind:K.tile,seg:.4})
 for(const u of [-.335,.335])b.box(mid+u,Y+1.92,c0+.012,.022,1.44,.01,0x17151a)
 // 回廊側の白い窓枠。壁厚と両面の額。
 for(const [p,q,l,h] of w){
  const A=a1-.03,B=15.77,m=(A+B)/2
  for(const c of [p,q])b.box(m,(l+h)/2,c,B-A,h-l+.12,.06,frame);for(const y of [l,h])b.box(m,y,(p+q)/2,B-A,.06,q-p+.06,frame)
 }
 // 緑の両開き扉。開いた状態で室内側へ。格子と真鍮の打ち物。
 for(const s of [-1,1]){
  const a=s<0?d[0]+.02:d[1]-.02,z=d[2]-.36
  b.box(a,Y+d[4]/2,z,.045,d[4]-.02,.7,green)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)b.box(a-s*.028,Y+.42+i*.54,z-.16+j*.32,.012,.44,.24,0x3d8161)
  b.lathe(a-s*.05,Y+1.28,z-.2,[[.03,0],[.045,.012],[.03,.024],[.016,.012]],0x8b6b3a,{n:12,kind:K.gloss,pitch:Math.PI/2,turn:Math.PI/2})
 }
 for(const a of [d[0]-.05,d[1]+.05])b.box(a,Y+d[4]/2,d[3]+.0255,.1,d[4]+.1,.05,green);b.box((d[0]+d[1])/2,Y+d[4]+.05,d[3]+.0255,d[1]-d[0]+.2,.1,.05,green)
 b.quad([[d[0],Y,d[3]],[d[0],Y,d[2]],[d[0],Y+d[4],d[2]],[d[0],Y+d[4],d[3]]],plaster);b.quad([[d[1],Y,d[2]],[d[1],Y,d[3]],[d[1],Y+d[4],d[3]],[d[1],Y+d[4],d[2]]],plaster)
 b.flat(d[0],d[1],d[2],d[3],Y+.001,0x808185);b.flat(d[0],d[1],d[2],d[3],Y+d[4],plaster,{down:true})
 // 金色の円筒の吊り灯
 b.lathe(mid,2.62,-5.45,[[.3,-.23],[.3,.23]],0x9a8145,{n:32,kind:K.gloss,band:(j,i)=>[.62+.06*Math.sin(i*2.1),.52+.05*Math.sin(i*1.7),.27]});b.lathe(mid,2.62,-5.45,[[.29,.23],[.29,-.22]],[1.02,.86,.72],{n:32,raw:true,kind:K.glow});b.lathe(mid,2.5,-5.45,[[0,0],[.285,0]],[1.05,.9,.76],{n:32,raw:true,pitch:Math.PI,kind:K.glow});b.rod([mid,2.85,-5.45],[mid,top,-5.45],.006,0x2b2b2e)
 // 絨毯
 b.quad([[mid-.86,Y+.014,-4.05],[mid+.86,Y+.014,-4.05],[mid+.86,Y+.014,-6.5],[mid-.86,Y+.014,-6.5]],[1,1,1],{art:'rug',kind:K.cloth,seg:.4});for(const c of [-4.02,-6.53])b.box(mid,Y+.007,c,1.7,.008,.06,0xcdbfa6)
 // 二人掛け、四脚の木肘椅子、ひび焼きの円卓と銅盆。
 const linen=0xb9b2a9,wood=0x2a1c17
 b.box(mid,Y+.33,-7.02,2.02,.2,.78,linen,{kind:K.cloth});for(const u of [-.48,.48]){b.box(mid+u,Y+.46,-6.98,.94,.13,.72,0xc1bab1,{kind:K.cloth});b.box(mid+u,Y+.69,-7.3,.94,.44,.17,0xbdb6ad,{kind:K.cloth,pitch:-.16})}
 for(const s of [-1,1]){b.box(mid+s*1.04,Y+.47,-7.02,.13,.44,.8,linen,{kind:K.cloth,roll:-s*.12});for(const c of [-6.7,-7.3])b.box(mid+s*.86,Y+.12,c,.05,.24,.05,wood)}
 for(const [a,c,t] of [[12.86,-6.02,Math.PI/2-.2],[12.84,-4.6,Math.PI/2+.12],[15.04,-6.02,-Math.PI/2+.2],[15.06,-4.6,-Math.PI/2-.12]]){
  const k=Math.cos(t),s=Math.sin(t),P=(u,y,v)=>[a+u*k+v*s,Y+y,c-u*s+v*k]
  b.box(...P(0,.4,.02),.56,.12,.58,0xc3bcb4,{turn:t,pitch:.08,kind:K.cloth});b.box(...P(0,.67,-.3),.56,.52,.12,0xc3bcb4,{turn:t,pitch:-.28,kind:K.cloth})
  for(const u of [-.31,.31]){b.rod(P(u,0,.3),P(u,.56,.24),.019,wood);b.rod(P(u,0,-.36),P(u,.56,-.24),.019,wood);b.rod(P(u,.57,.32),P(u,.55,-.3),.022,wood);b.rod(P(u,.3,.26),P(u,.26,-.3),.016,wood)}
 }
 for(const [a,c,small,flag] of [[mid-.3,-5.55,0,'tunisia'],[mid+.34,-5.6,0,'japan'],[12.78,-5.32,1],[15.12,-5.32,1]]){
  const s=small?.84:1
  b.lathe(a,Y,c,[[.13*s,0],[.165*s,.03],[.17*s,.2*s],[.12*s,.3*s],[.055*s,.34*s],[.05*s,.42*s]],0xd9d1c4,{n:20,kind:K.gloss,band:(j,i)=>(i*7+j*3)%5===0?[.6,.56,.5]:null})
  b.lathe(a,Y,c,[[.05*s,.4*s],[.05*s,.455*s],[.19*s,.46*s],[.198*s,.475*s],[.18*s,.468*s],[0,.466*s]],0xb27047,{n:24,kind:K.gloss})
  if(flag){b.lathe(a,Y+.468,c,[[.03,0],[.028,.012],[.004,.02],[.004,.33],[0,.34]],0xbfa25a,{n:8,kind:K.gloss});b.quad([[a+.006,Y+.56,c],[a+.15,Y+.52,c+.03],[a+.15,Y+.72,c+.03],[a+.006,Y+.78,c]],[1,1,1],{art:flag,kind:K.cloth,raw:true,n:[0,0,1]})}
 }
}
