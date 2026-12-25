// 10月8日の公開の展示。衝立・幕・画面・銘板・柵は来場写真の床位置を館の座標へ直した。
import {K} from './hall-l04-parts.js'
import {tile} from './hall-l04-print.js'
const light=0x1a62b8,deep=0x0b1f82,ivory=0xdfe0da,alu=0x9da3a8,rubber=0x1c1e21
const W=0,N=1,S=2 // 白い衝立、濃紺の幕、青い幕
// 床の折れ線。向きは見学者が左から右に読む順。
export const screens=[
 [W,[[-17.62,-1.25],[-17.92,-3.55]]],[N,[[-17.92,-3.55],[-18.05,-5.62]]],[W,[[-18.05,-5.62],[-17.86,-8.95],[-18.15,-10.95],[-18.85,-11.97]]],
 [S,[[-18.85,-11.97],[-20.62,-16.76]]],[N,[[-20.62,-16.76],[-18.33,-21.33]]],
 [W,[[-18.33,-21.33],[-17.55,-22.45],[-16.17,-25.31],[-13.39,-25.1],[-11.34,-24.5],[-7.8,-24.0],[-5.2,-23.55]]],
 [S,[[-5.2,-23.55],[-2.62,-20.6]]],[S,[[-2.62,-20.6],[-2.2,-16.13],[-1.98,-13.48]]],[N,[[-1.98,-13.48],[-1.62,-7.68],[-1.46,-5.35]]]
]
const HIGH=1.87,LOW=.10
export const tv={at:[-2.36,-8.05],turn:[.07,.9975],w:2.0,h:1.125,y:1.215}
export const rear={at:[-7.35,-21.7],turn:[.9995,.03],w:1.45,h:.82,y:1.18}
export const belts=[[[-17.55,-8.6],[-14.38,-7.11],[-12.20,-10.57],[-10.52,-13.13],[-8.80,-14.10]],[[-13.98,-24.36],[-11.70,-22.20],[-9.55,-21.95],[-7.55,-22.35]]]
export const silver=[[-11.6,-15.68],[-10.86,-16.14],[-11.55,-16.86]]
export const chairs=[[-12.45,-23.55],[-11.72,-23.36],[-11.0,-23.2],[-10.28,-23.06],[-9.56,-22.96]]
export const plate=[[-11.88,-7.40],[-10.28,-8.52]]
export const boards=[[-17.65,-1.72],[-17.74,-2.34],[-17.75,-2.42],[-17.83,-3.04]]
const seg=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l,l]}
// n は衝立の裏側が正、見学者側が負。
const go=(a,t,x,n=0)=>[a[0]+t[0]*x+t[1]*n,a[1]+t[1]*x-t[0]*n]
const at=([x,z],y)=>[x,y,z]
function partition(p,type,a,b){
 const t=seg(a,b),n=Math.max(1,Math.round(t[2]/.75)),w=t[2]/n
 for(let i=0;i<=n;i++){
  const c=go(a,t,Math.max(.018,Math.min(t[2]-.018,i*w)))
  p.beam(at(c,LOW-.03),at(c,HIGH),.034,.034,alu,K.steel,[t[0],0,t[1]],true)
  // 前後に開くT脚と双輪
  if(i<n||n===1){
   const f=i*w+.09;for(const s of [-1,1]){const e=go(a,t,f,s*.24);p.beam(at(go(a,t,f),.085),at(e,.085),.03,.03,alu);p.tube([e[0]-t[0]*.012,.032,e[1]-t[1]*.012],[e[0]+t[0]*.012,.032,e[1]+t[1]*.012],.031,rubber,K.rubber,10)}
  }
 }
 if(type===W){
  for(let i=0;i<n;i++)for(const s of [1,-1]){
   const l=go(a,t,i*w+.018,s*.013),r=go(a,t,(i+1)*w-.018,s*.013)
   p.face([at(l,LOW),at(r,LOW),at(r,HIGH-.02),at(l,HIGH-.02)],ivory,K.paint)
  }
  p.beam(at(a,HIGH-.012),at(b,HIGH-.012),.03,.024,alu)
  return
 }
 // 布を衝立の前へ掛け、上端で裏に折り返す。
 const color=type===N?deep:light,m=Math.max(2,Math.ceil(t[2]/.6))
 for(let i=0;i<m;i++){
  const x=t[2]*i/m,X=t[2]*(i+1)/m,bow=v=>.033+.007*Math.sin(v*4.1)
  p.face([at(go(a,t,x,-bow(x)),LOW),at(go(a,t,X,-bow(X)),LOW),at(go(a,t,X,-.030),HIGH+.012),at(go(a,t,x,-.030),HIGH+.012)],color,K.cloth)
  p.face([at(go(a,t,x,-.030),HIGH+.012),at(go(a,t,X,-.030),HIGH+.012),at(go(a,t,X,.030),HIGH+.012),at(go(a,t,x,.030),HIGH+.012)],color,K.cloth)
  p.face([at(go(a,t,X,.030),HIGH-.36),at(go(a,t,x,.030),HIGH-.36),at(go(a,t,x,.030),HIGH+.012),at(go(a,t,X,.030),HIGH+.012)],color,K.cloth)
 }
 p.face([at(go(a,t,t[2],.014),LOW),at(go(a,t,0,.014),LOW),at(go(a,t,0,.014),HIGH-.05),at(go(a,t,t[2],.014),HIGH-.05)],ivory,K.paint)
}
// 幕の見学者側が正面になるよう、読む向きの右手を手前として文字を置く。
function lettering(p,a,b,x,w,y,Y,t){
 const s=seg(a,b),l=go(a,s,x,-.050),r=go(a,s,x+w,-.050)
 p.face([at(l,y),at(r,y),at(r,Y),at(l,Y)],0xffffff,K.cloth,[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]])
}
function graphics(p){
 lettering(p,[-18.85,-11.97],[-20.62,-16.76],.193,2.925,1.384,1.818,tile.dream)
 lettering(p,[-20.62,-16.76],[-18.33,-21.33],.20,2.83,.93,1.827,tile.sky)
 // 濃紺の幕。写真で読める語と、画面下に見える線画。
 const a=[-1.98,-13.48],b=[-1.62,-7.68]
 lettering(p,a,b,1.245,2.287,1.157,1.857,tile.built)
 {const s=seg(a,b);p.face([at(go(a,s,3.04,-.050),1.247),at(go(a,s,4.79,-.050),1.247),at(go(a,s,4.79,-.050),1.253),at(go(a,s,3.04,-.050),1.253)],0xb9c4e2,K.cloth)}
 lettering(p,a,b,4.10,1.66,.14,1.36,tile.line)
 // 青い幕の右端に縫い分けた白い三角と橙の矩形
 const c=[-2.2,-16.13],d=[-1.98,-13.48],s=seg(c,d),q=(x,y)=>at(go(c,s,x,-.052),y)
 p.face([q(2.12,.16),q(2.64,.16),q(2.64,.70),q(2.12,.70)],0xc8421f,K.cloth)
 p.face([q(2.17,.78),q(2.64,.78),q(2.64,1.80),q(2.55,1.80)],0xdfe5ec,K.cloth)
 // A1判の説明板2枚。白い衝立の枠に掛ける。
 for(const [i,t] of [[0,tile.taxi],[2,tile.steps]]){
  const l=boards[i],r=boards[i+1],v=seg(l,r),f=n=>[at(go(l,v,0,n),.93),at(go(l,v,v[2],n),.93),at(go(l,v,v[2],n),1.80),at(go(l,v,0,n),1.80)]
  p.face(f(-.05),0xffffff,K.print,[[t[0],t[3]],[t[2],t[3]],[t[2],t[1]],[t[0],t[1]]])
  const g=f(-.05),h=f(-.03);for(let j=0;j<4;j++){const k=(j+1)%4;p.face([h[j],h[k],g[k],g[j]],0xf0f0ee,K.paint)}
 }
}
function monitor(p,{at:c,turn:t,w,h,y},on){
 // t は見学者から見た画面の右方向。n は見学者側が正。
 const q=(x,v,n=0)=>[c[0]+t[0]*x-t[1]*n,v,c[1]+t[1]*x+t[0]*n]
 const box=(x,X,v,V,n,M,color,k=K.paint)=>{
  const f=(z)=>[q(x,v,z),q(X,v,z),q(X,V,z),q(x,V,z)],A=f(M),B=f(n)
  p.face(A,color,k);p.face([...B].reverse(),color,k);for(let i=0;i<4;i++){const j=(i+1)%4;p.face([B[i],B[j],A[j],A[i]],color,k)}
 }
 box(-w/2-.018,w/2+.018,y-.03,y+h+.018,-.05,.02,0x0b0c0e,K.black)
 const z=.0225,s=on?tile.slide:null
 p.face([q(-w/2,y,z),q(w/2,y,z),q(w/2,y+h,z),q(-w/2,y+h,z)],on?0xffffff:0x050608,on?K.screen:K.black,on&&[[s[0],s[3]],[s[2],s[3]],[s[2],s[1]],[s[0],s[1]]])
 if(on){box(-.13,.13,y+h-.006,y+h+.022,.0,.034,0x2b2d31);box(-.05,.05,y-.028,y-.014,.02,.0235,0xb9bcc0)}
 // 二本柱と前後に長い脚、キャスター
 for(const x of [-.17,.17])box(x-.035,x+.035,.11,y+h*.72,-.14,-.06,on?0xc7cacb:0x1c1e21,K.steel)
 for(const x of [-w*.27,w*.27]){box(x-.035,x+.035,.075,.125,-.42,.42,0x17191c,K.steel);for(const n of [-.38,.38]){const e=q(x,.036,n);p.tube([e[0]-.014*t[0],e[1],e[2]-.014*t[1]],[e[0]+.014*t[0],e[1],e[2]+.014*t[1]],.036,rubber,K.rubber,12)}}
 box(-w*.27,w*.27,.085,.12,-.12,-.05,0x17191c,K.steel)
 if(!on)return
 // 白い機器箱、丸い音の出口、左右の取っ手
 box(-.215,.215,.30,y-.19,-.045,.075,0xd9dbda);box(-.255,-.215,.30,y-.02,-.045,.02,0xd0d3d3);box(.215,.255,.30,y-.02,-.045,.02,0xd0d3d3)
 for(const v of [.80,.56]){const e=q(0,v,.075),f=q(0,v,.081);p.tube(e,f,.04,0x26282b,K.rubber,18)}
 for(const s of [-1,1]){
  p.path([q(s*.215,.90,.05),q(s*.38,.90,.05),q(s*.38,.98,.05)],.014,0xdadcdb,K.gloss,8);p.path([q(s*.38,.98,.05),q(s*.38,.46,.05),q(s*.215,.42,.05)],.014,0xdadcdb,K.gloss,8)
  for(let i=0;i<4;i++){const e=q(s*.18,.86-i*.055,.076),f=q(s*.18,.86-i*.055,.078);p.tube(e,f,.005,0x26282b,K.rubber,6)}
 }
 p.path([q(-.56,y+.02,-.055),q(-.53,.72,-.05),q(-.6,.3,-.04),q(-.52,.03,-.03)],.009,rubber,K.rubber,5);p.path([q(.36,.96,.02),q(.41,.6,.02),q(.4,.12,.0),q(.7,.02,-.25)],.009,rubber,K.rubber,5)
 // 右下の案内札。符号は読めないので札だけ。
 box(w*.42,w*.42+.17,y-.29,y-.05,-.02,-.012,0xf1f2f1)
}
function pole(p,[u,d],black,h=1.02){
 if(black){p.lathe(u,d,[[.013,.178],[.03,.178],[.045,.15],[.075,.05],[.085,.031],[h-.05,.031],[h-.05,.034],[h,.034],[h+.001,.001]],0x15161a,K.rubber,18)}
 else{p.lathe(u,d,[[.013,.165],[.02,.165],[.032,.06],[.045,.028],[.7,.028],[.7,.034],[.80,.034],[.801,.001]],0xaeb2b4,K.steel,18);p.lathe(u,d,[[.70,.0345],[.795,.0345]],0x2c2e33,K.rubber,14)}
}
function strap(p,a,b,y,color,sag=.02){
 const t=seg(a,b),n=6
 for(let i=0;i<n;i++){
  const g=j=>{const x=.034+(t[2]-.068)*j/n;return [go(a,t,x),y-sag*Math.sin(Math.PI*j/n)]}
  const [l,k]=g(i),[r,m]=g(i+1);p.face([at(l,k-.024),at(r,m-.024),at(r,m+.024),at(l,k+.024)],color,K.cloth)
 }
}
function chair(p,[u,d],turn=0,back=0x17181c){
 const c=Math.cos(turn),s=Math.sin(turn),q=(x,y,z)=>[u+x*c-z*s,y,d+x*s+z*c]
 for(const x of [-.215,.215]){
  p.path([q(x,.012,.24),q(x,.44,-.02),q(x,.80,-.17)],.0095,0x8f9498,K.steel,7);p.path([q(x,.012,-.24),q(x,.44,.16)],.0095,0x8f9498,K.steel,7)
 }
 p.tube(q(-.215,.80,-.17),q(.215,.80,-.17),.0095,0x8f9498,K.steel,7);for(const z of [.24,-.24])p.tube(q(-.215,.03,z),q(.215,.03,z),.0085,0x8f9498,K.steel,6)
 const seat=[[-.2,.445,-.18],[.2,.445,-.18],[.2,.455,.2],[-.2,.455,.2]].map(v=>q(...v)),under=[[-.2,.415,-.18],[.2,.415,-.18],[.2,.425,.2],[-.2,.425,.2]].map(v=>q(...v))
 p.face([...seat].reverse(),back,K.rubber);p.face(under,back,K.rubber);for(let i=0;i<4;i++){const j=(i+1)%4;p.face([under[i],under[j],seat[j],seat[i]],back,K.rubber)}
 const f=[[-.2,.55,-.115],[.2,.55,-.115],[.2,.79,-.185],[-.2,.79,-.185]].map(v=>q(...v)),g=[[-.2,.545,-.135],[.2,.545,-.135],[.2,.785,-.205],[-.2,.785,-.205]].map(v=>q(...v))
 p.face(f,back,K.rubber);p.face([...g].reverse(),back,K.rubber);for(let i=0;i<4;i++){const j=(i+1)%4;p.face([g[i],g[j],f[j],f[i]],back,K.rubber)}
}
function souvenir(p){
 // 撮影用の銘板。脚で少し後ろへ倒す。
 const [a,b]=plate,t=seg(a,b),h=.447,k=.075,l=.03,T=tile.plate
 const f=n=>[at(go(a,t,0,n),l),at(go(a,t,t[2],n),l),at(go(a,t,t[2],n+k),l+h),at(go(a,t,0,n+k),l+h)],g=f(-.02),q=f(0)
 p.face(g,0xffffff,K.print,[[T[0],T[3]],[T[2],T[3]],[T[2],T[1]],[T[0],T[1]]]);p.face([...q].reverse(),0xf0f0ee,K.paint)
 for(let i=0;i<4;i++){const j=(i+1)%4;p.face([q[i],q[j],g[j],g[i]],0xf0f0ee,K.paint)}
 for(const x of [.3,t[2]-.3]){p.beam(at(go(a,t,x,.02),.02),at(go(a,t,x,.075),l+h-.05),.03,.02,0x8a8e92);p.beam(at(go(a,t,x,.075),l+h-.08),at(go(a,t,x,.31),.02),.025,.02,0x8a8e92);p.beam(at(go(a,t,x,-.03),.030),at(go(a,t,x,.32),.030),.03,.018,0x8a8e92)}
}
export function exhibits(p){
 for(const [type,line] of screens)for(let i=1;i<line.length;i++)partition(p,type,line[i-1],line[i])
 graphics(p);monitor(p,tv,true);monitor(p,rear,false);souvenir(p)
 belts.forEach((line,j)=>{line.forEach((c,i)=>{if(i||j)pole(p,c,true)});for(let i=1;i<line.length;i++)strap(p,line[i-1],line[i],.985,0xb01522)})
 for(const c of silver)pole(p,c,false)
 strap(p,silver[0],silver[1],.75,0x1450b4);strap(p,silver[1],silver[2],.75,0x1450b4)
 for(const c of chairs)chair(p,c,.24)
 chair(p,[-2.85,-9.62],1.5)
 // 運搬台から床を這う電線と途中の黒い変換器
 {const w=[[-12.98,.06,-16.6],[-12.72,.022,-16.72],[-12.75,.022,-16.95],[-13.0,.022,-17.03],[-13.35,.022,-17.32],[-14.1,.022,-17.9],[-15.3,.022,-18.25],[-16.6,.022,-18.6],[-17.6,.022,-19.4],[-18.3,.022,-19.7],[-19.0,.022,-19.55]],l=[]
  for(let i=0;i<w.length-1;i++){const a=w[Math.max(0,i-1)],b=w[i],c=w[i+1],e=w[Math.min(w.length-1,i+2)]
   for(let j=0;j<5;j++){const t=j/5;l.push([0,1,2].map(k=>{const v=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t*t+(3*b[k]-a[k]-3*c[k]+e[k])*t*t*t);return k===1?Math.max(.0195,v):v}))}}
  l.push(w.at(-1));p.path(l,.0065,0x15161a,K.rubber,5)}
 p.block([-13.09,.013,-17.08],[-12.93,.06,-16.98],0x15161a,K.rubber);p.block([-14.15,.013,-17.94],[-14.0,.045,-17.86],0x3d6f87,K.rubber)
}
