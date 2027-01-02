// マルタ館の前の、写真を撮るための門形の枠（赤い「MALTA」の札、下に街並みの切り抜き）と、道の角の白い塔「MALTA マルタ」。
// 文面、位置、寸法: 協会の360度実写39（枠はVRの方位318〜324度、塔は66〜70度）。立ち位置は水盤の角、旗の柱3本、北欧館の館名と旗から (31.90,190.40)、向きの補正9.5度と解いた（合わない1点を除き、残差は1度以内）。
// 空けた所: 枠の面のタイル柄、下の白い札の小さい字、切り抜きの中の細い線。最大の細かさでも形が決められないので無地。裏の面は写っていない。1枚の写真だけなので、会期中ずっと有ったかは未確認。
import * as T from './lib/three.module.min.js'
import {outline} from './ext-l-ink.js'
import {fit,one} from './ext-l-serbia.js'
const X=26.99,Z=181.86,A=Math.atan2(.3044,.9526),u=[Math.cos(A),Math.sin(A)],n=[-u[1],u[0]]
const W=1.52,TOP=1.97,BAND=.31,POST=.105
const at=(a,b)=>[X+u[0]*a+n[0]*b,Z+u[1]*a+n[1]*b]
const pill=(c,l,t,r,b,col)=>{const h=(b-t)/2,k=h*.4477;outline(c,`M${l+h} ${t}H${r-h}C${r-k} ${t} ${r} ${t+k} ${r} ${t+h}C${r} ${b-k} ${r-k} ${b} ${r-h} ${b}H${l+h}C${l+k} ${b} ${l} ${b-k} ${l} ${t+h}C${l} ${t+k} ${l+k} ${t} ${l+h} ${t}Z`,col)}
// 下の板の上の縁。[左端からの幅, 床からの高さ]
const town=[[.27,.38],[.27,.47],[.3,.47],[.3,.4],[.32,.4],[.32,.48],[.355,.53],[.395,.55],[.405,.6],[.415,.55],[.455,.53],[.48,.485],[.48,.385],[.56,.385],[.56,.4],[.62,.4],[.62,.385],[.74,.385],[.74,.4],[.8,.4],[.8,.385],[.975,.385],[.975,.455],[1.0,.49],[1.012,.63],[1.024,.49],[1.05,.455],[1.05,.385],[1.1,.395],[1.16,.385],[1.24,.395],[1.3,.38],[1.38,.39],[W,.38]]
export const maltaGate=site=>{let y=0
 const sheet=(a,b,t,w,h,draw)=>{const [x,z]=at(a,b);return {at:[x,y+t,z],right:[u[0]*w,0,u[1]*w],down:[0,-h,0],size:[Math.round(w*1000),Math.round(h*1000)],draw}}
 return site('マルタ館の前の門形の枠',X,Z,1,ground=>{y=ground(X,Z)||0;return [
  sheet(-W/2,.0235,TOP,W,BAND,p=>{pill(p.c,332,38,1082,234,'#b8202c');fit(p,'MALTA',437,952,190,152,'#f3f4f5',800)}),
  sheet(-W/2,.0565,.25,.49,.13,p=>outline(p.c,'M0 4H425C459 4 486 31 486 65C486 99 459 126 425 126H0Z','#e6e9f0'))]},k=>{
  const face=0xb9c2d0,box=(a,b,c,d,h,e,col)=>{const [x,z]=at(a,b);k.box(x,y+c,z,d,h,e,A,col)}
  box(0,0,TOP-BAND/2,W,BAND,.04,face)
  for(const s of [-1,1]){box(s*(W-POST)/2,0,(TOP-BAND)/2,POST,TOP-BAND,.04,face);for(const e of [-.0505,.0505])box(s*(W-POST)/2+e,0,(TOP-BAND)/2,.004,TOP-BAND,.041,0xe9ebee)
   // 後ろの支え
   const [p,q]=[at(s*.7,-.02),at(s*.7,-.42)];k.pipe([p[0],y+.4,p[1]],[q[0],y+.015,q[1]],.012,0xe4e6e8);k.pipe([p[0],y+.015,p[1]],[q[0],y+.015,q[1]],.012,0xe4e6e8)}
  const s=new T.Shape();s.moveTo(0,0);s.lineTo(W,0);for(const q of [...town].reverse())s.lineTo(...q);s.lineTo(0,.385)
  const [x,z]=at(-W/2,.021);k.mesh(new T.ExtrudeGeometry(s,{depth:.034,bevelEnabled:false}).rotateY(-A).translate(x,y,z),'普通',0xb0946c)
  k.collide(at(-W/2,0),at(W/2,0),.06)
 })}
// 白い塔。銀色の切り文字は道の側の面だけに写っている。反対の面は未確認なので無地。
const TX=46.74,TZ=187.1,B=Math.atan2(.343,.939),tu=[Math.cos(B),Math.sin(B)],tn=[-tu[1],tu[0]],WIDE=1.1,DEEP=.65,HIGH=4.07
export const maltaTower=site=>{let y=0
 return site('マルタ館の前の白い塔',TX,TZ,2,ground=>{y=ground(TX,TZ)||0;const k=DEEP/2+.004;return [{at:[TX-tu[0]*WIDE/2+tn[0]*k,y+HIGH,TZ-tu[1]*WIDE/2+tn[1]*k],right:[tu[0]*WIDE,0,tu[1]*WIDE],down:[0,-HIGH,0],size:[1100,4070],draw:p=>{
  const col='#6d7b91';[...'MALTA'].forEach((ch,i)=>fit(p,ch,ch==='L'?495:470,ch==='L'?735:770,650+415*i,462,col,700));[...'マルタ'].forEach((ch,i)=>one(p,ch,620,2792+300*i,290,col,700))}}]},k=>{
  k.box(TX,y+HIGH/2,TZ,WIDE,HIGH,DEEP,B,0xbdc0c4)
  const e=s=>[TX+tu[0]*s,TZ+tu[1]*s];k.collide(e(-.4),e(.4),DEEP)
 })}
