// ブルネイ・ダルサラーム。通路に面した木の尖頭アーチ、国名の木壁と受付、三方の画面、中央の円い腰掛け。
import {M,tau,unit} from './hall-c05-kit.js'
import {R,S} from './hall-c05-print.js'
import {lining,line,end,feet,seat} from './hall-c05-route.js'
import {ink,black} from './hall-c05-shell.js'
import {film} from './hall-c05-kz.js'
const ahead=Math.PI/2,down=-Math.PI/2
const timber=0xd2ab78,dark=0x232326
// 襞のある幕。p→q の線に沿って折り、襞ごとに法線を回す。
function curtain(k,p,q,y0,y1,col,folds,depth=.06){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1],d[0]],m=folds*8
 let last
 for(let i=0;i<=m;i++){
   const t=i/m,a=i/8*tau,w=depth*(1+.22*Math.sin(i*.37)),x=p[0]+d[0]*l*t+n[0]*w*Math.sin(a),z=p[1]+d[1]*l*t+n[1]*w*Math.sin(a)
   const s=w*Math.cos(a)*tau*folds/l,r=unit([n[0]-d[0]*s,0,n[1]-d[1]*s])
   const e=[k.vert([x,y0,z],r,col,M.curtain,t,0),k.vert([x,y1,z],r,col,M.curtain,t,1)]
   if(last)k.join(last[0],e[0],e[1],last[1])
   last=e
 }
}
// 奥行1.1mに並ぶ薄い板を同じ円弧へ沿わせ、隙間のある反った面にする。
const H=4.3,D=1.8375
function blade(k,v0,s,x0,reach,top,shift,ribs=10,peg=false){
 const pitch=peg?.081:.112,wide=peg?.047:.07
 const d=reach-x0,rad=(d*d+H*H)/(2*d),n=11,at=y=>x0+rad-Math.sqrt(rad*rad-y*y)
 const pts=Array.from({length:n+1},(_,i)=>{const y=.015+(top-.015)*i/n;return [at(y),y,y/Math.sqrt(rad*rad-y*y)]})
 for(let r=0;r<ribs;r++){
   const u0=3.88+shift+r*pitch,u1=u0+wide,t=peg?(r%(ribs-1)?.075:.16):.05
   for(let i=0;i<n;i++){
     const [a,b,g]=pts[i],[c,e,h]=pts[i+1],o=(x,y,g,m)=>{const l=Math.hypot(1,g);return [x-m*t/l,y+m*t*g/l]}
     const A=o(a,b,g,0),B=o(c,e,h,0),C=o(c,e,h,1),E=o(a,b,g,1),q=(p,u)=>[u,p[1],v0+s*p[0]]
     k.quad(q(A,u0),q(A,u1),q(B,u1),q(B,u0),timber,M.wood);k.quad(q(E,u0),q(E,u1),q(C,u1),q(C,u0),timber,M.wood)
     k.quad(q(A,u0),q(B,u0),q(C,u0),q(E,u0),timber,M.wood,null,[-1,0,0]);k.quad(q(A,u1),q(B,u1),q(C,u1),q(E,u1),timber,M.wood,null,[1,0,0])
     if(i===n-1&&top<H)k.quad(q(B,u0),q(B,u1),q(C,u1),q(C,u0),timber,M.wood)
   }
 }
 // 板どうしを貫く丸い込み栓
 for(const f of peg?[.2,.36,.52,.68,.84]:[.45,.78]){const y=top*f,x=at(y)-.025,v=v0+s*x;k.tube([[3.86+shift,y,v],[3.88+shift+ribs*pitch-.02,y,v]],.017,0xb98650,M.wood,7)}
}
export function brunei(k,g){
 const u1=lining(21.1)
 k.quad([line-.02,.015,17.4],[lining(17.4),.015,17.4],[lining(end),.015,end],[line-.02,.015,end],0x303033,M.felt,null,[0,1,0])
 for(const [v,n] of [[17.4,1],[end,-1]])k.quad([line+.21,.015,v+n*.02],[lining(v),.015,v+n*.02],[lining(v),4.6,v+n*.02],[line+.21,4.6,v+n*.02],dark,M.paint,null,[0,0,n])
 k.quad([lining(17.4),.015,17.4],[lining(end),.015,end],[lining(end),4.6,end],[lining(17.4),4.6,17.4],dark,M.paint)
 // 連なる二つの束と、両端の半分の束。
 for(const c of feet)for(const s of [-1,1]){
   blade(k,c,s,.27,D,H,0,14,true)
   for(let i=0;i<5;i++)blade(k,c,s,-.25+.1*i,.4+.27*i,[3.95,3.82,3.7,3.58,3.44][i],.056*((i+(s>0?1:0))%2),i%2?9:8)
 }
 for(const [c,s] of [[17.42,1],[24.83,-1]]){blade(k,c,s,.16,D-.12,H,.02,14,true);for(let i=1;i<4;i++)blade(k,c,s,-.09+.08*i,.36+.27*i,[0,3.85,3.72,3.6][i],.05*(i%2),8)}
 // 奥と左右の画面。上下の黒い枠の脇を黄緑の幕が覆う。
 const w=4.28,h=3.08,y=2.0,yel=0xc6b21c
 k.sign(u1-.07,y,21.1,w,h,.1387,film(S.mosque),M.screen)
 k.sign(8.9,y,17.47,w,h,down,film(S.forest),M.screen);k.sign(8.9,y,end-.07,w,h,ahead,film(S.facet),M.screen)
 for(const [p,q,f] of [[[u1+.24,18.0],[u1+.13,18.92],7],[[u1-.13,23.28],[u1-.27,24.3],7],[[5.35,17.56],[6.72,17.56],10],[[11.08,17.56],[12.3,17.56],9],[[5.35,24.76],[6.72,24.76],10],[[11.08,24.76],[11.72,24.76],5]])curtain(k,p,q,.03,4.05,yel,f)
 // 通路側の右端、間仕切りの袖に寄せた黄の幕
 curtain(k,[3.8,17.95],[3.8,17.44],.03,4.45,0xd3b81a,5,.06)
 for(const z of [17.56,24.76])k.tube([[5.2,4.08,z],[12.2-(z>20?.7:0),4.08,z]],.02,black,M.steel,8)
 k.tube([[u1+.23,4.08,17.9],[u1-.29,4.08,24.4]],.02,black,M.steel,8)
 // 白い曲線の天井飾り。中央の高い点から裾へ広がり、縁で輪になる。
 for(const [cu,r] of [[6.55,1.28],[8.75,1.42],[10.95,1.2]]){
   for(let i=0;i<8;i++){const a=i/8*tau+.2;k.tube(Array.from({length:19},(_,j)=>{const t=j/18*tau,x=r*(.54-.46*Math.cos(t)),z=r*.24*Math.sin(t)*(1-.35*Math.cos(t));return [cu+x*Math.cos(a)-z*Math.sin(a),3.93+.92*Math.pow(Math.max(0,1-x/r),1.9),21.1+x*Math.sin(a)+z*Math.cos(a)]}),.018,0x8f8c84,M.glow,4,false)}
   k.tube(Array.from({length:33},(_,j)=>[cu+r*.62*Math.cos(j/32*tau),4.075,21.1+r*.62*Math.sin(j/32*tau)]),.018,0x8f8c84,M.glow,4,false)
   for(const s of [0,2.09,4.19])k.bar([cu+r*.62*Math.cos(s),4.02,21.1+r*.62*Math.sin(s)],[cu+r*.62*Math.cos(s),6.03,21.1+r*.62*Math.sin(s)],.004,.004,0x77777a,M.steel)
 }
 for(const v of [18.5,23.7]){k.box(4.9,12.1,4.3,4.33,v-.015,v+.015,black,M.steel);for(const [u,a] of [[5.2,-.6],[7.4,.3],[10.2,.3]]){k.tube([[u,4.28,v],[u+a*.2,4.14,v+(v<20?.1:-.1)]],.045,black,M.steel,10);k.tube([[u+a*.2,4.139,v+(v<20?.1:-.1)],[u+a*.202,4.137,v+(v<20?.101:-.101)]],.034,0xffd9a0,M.light,10)}}
 // 投影機は通路側の梁から三方へ向く
 for(const [u,v] of [[5.6,21.1],[8.9,20.1],[8.9,22.1]]){k.box(u-.2,u+.2,4.16,4.32,v-.16,v+.16,0x17181a,M.steel);k.bar([u,4.32,v],[u,6.04,v],.03,.03,black,M.steel)}
 lounge(k);welcome(k)
}
function lounge(k){
 const [u,v,r]=seat
 k.lathe(u,v,[[r-.06,.015],[r-.05,.07],[r,.09],[r,.37],[r-.045,.43],[.56,.435],[.5,.41]],0x4b4844,M.felt,{seg:48});k.lathe(u,v,[[.5,.4],[.49,.66],[.44,.68],[.42,.6],[0,.58]],0x38352f,M.felt,{seg:36})
 for(let i=0;i<8;i++){const a=i/8*tau;k.bar([u+.55*Math.cos(a),.437,v+.55*Math.sin(a)],[u+(r-.05)*Math.cos(a),.432,v+(r-.05)*Math.sin(a)],.008,.004,0x2f2d2a,M.felt)}
 // 中央の観葉植物。幹を分け、葉柄の先に折れた葉を付ける。
 let n=7;const rnd=()=>((n=(n*16807)%2147483647)/2147483647)
 for(let i=0;i<11;i++){
   const a=rnd()*tau,q=.08+rnd()*.25,o=[u+q*Math.cos(a),.58,v+q*Math.sin(a)],h=.42+rnd()*.72,e=[o[0]+.26*Math.cos(a),.6+h,o[2]+.26*Math.sin(a)],m=[o[0]+.05*Math.cos(a),.6+h*.6,o[2]+.05*Math.sin(a)]
   k.tube([o,m,e],[.012,.009,.005],0x65543a,M.model,5,false)
   for(let j=0;j<14;j++){
     const t=.3+.7*j/13,b=a+(j%2?1:-1)*(1.1+rnd()*.7),c=[m[0]+(e[0]-m[0])*t,m[1]+(e[1]-m[1])*t,m[2]+(e[2]-m[2])*t],l=.12+rnd()*.09,s=.032+rnd()*.018,g=[0x3f6b2e,0x55833a,0x2f5627][j%3]
     const f=[Math.cos(b),.1-rnd()*.5,Math.sin(b)],x=[-Math.sin(b),0,Math.cos(b)],P=(p,w,d)=>[c[0]+f[0]*l*p+x[0]*w*s,c[1]+f[1]*l*p-d*s*.5,c[2]+f[2]*l*p+x[2]*w*s]
     for(const w of [-1,1])k.quad(P(0,0,0),P(.45,w,1),P(1,0,.4),P(.5,0,0),g,M.model)
   }
 }
}
function welcome(k){
 // 奥の壁の左寄りに、濃い木目の壁と国名。両脇に黄の幕が天井から下がる。
 const v=end-.06
 k.box(1.42,3.12,.015,4.5,v-.05,v,0x4e4238,M.wood,'-y+z')
 for(let i=1;i<14;i++)k.box(1.42+i*.1215-.003,1.42+i*.1215+.003,.015,4.5,v-.052,v-.049,0x2e211b,M.paint,'-y+y+z')
 k.raised(2.27,3.42,v-.05,1.3,.855,ahead,ink(R.brunei),.03,M.gold,0xd8c09a)
 curtain(k,[.86,v-.12],[1.46,v-.12],.03,4.5,0xd3c01a,5,.07);curtain(k,[3.08,v-.12],[3.6,v-.12],.03,4.5,0xd3c01a,5,.07)
 // 正方形の木枠を花の形に並べた飾り。枠の中身は判読できず、織物風の淡い面に留める。
 const m=[2.27,1.63],frame=(a,r,s,o)=>{
   const c=[m[0]+r*Math.cos(a),m[1]+r*Math.sin(a)],z=v-.05
   const p=(x,y,d)=>[c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a),z-d]
   for(const [x0,x1,y0,y1] of [[-s,s,-s,-s+.018],[-s,s,s-.018,s],[-s,-s+.018,-s,s],[s-.018,s,-s,s]]){
     const q=d=>[p(x0,y0,d),p(x1,y0,d),p(x1,y1,d),p(x0,y1,d)],f=q(.085),b=q(0)
     k.quad(...f,timber,M.wood,null,[0,0,-1]);for(let i=0;i<4;i++)k.quad(b[i],b[(i+1)%4],f[(i+1)%4],f[i],timber,M.wood)
   }
   k.quad(p(-s,-s,.012),p(s,-s,.012),p(s,s,.012),p(-s,s,.012),o?0x7a5836:0x8b8374,M.felt,null,[0,0,-1])
   if(!o)k.quad(p(-s*.6,-s*.6,.016),p(s*.6,-s*.6,.016),p(s*.6,s*.6,.016),p(-s*.6,s*.6,.016),[0xc9c2b2,0x6d7f6a,0xa6764f][Math.round(a*7)%3],M.felt,null,[0,0,-1])
 }
 for(let i=0;i<12;i++){frame(i/12*tau+.131,.605,.112,0);frame(i/12*tau+.131+Math.PI/12,.44,.07,1)}
 {const face=(r,d,col,mat,n=24)=>{for(let i=0;i<n;i+=2){const p=j=>[m[0]+r*Math.cos(j/n*tau),m[1]+r*Math.sin(j/n*tau),v-d];k.quad([m[0],m[1],v-d],p(i),p(i+1),p(i+2),col,mat,null,[0,0,-1])}}
  face(.52,.012,0xa9824f,M.wood);face(.355,.07,timber,M.wood);face(.075,.094,0x3a3226,M.paint)
  const o=16;for(let i=0;i<o;i++){const a=i/o*tau,b=(i+1)/o*tau;k.quad([m[0],m[1],v-.09],[m[0]+.115*Math.cos(a),m[1]+.115*Math.sin(a),v-.09],[m[0]+.115*Math.cos(b),m[1]+.115*Math.sin(b),v-.09],[m[0],m[1],v-.09],0xc8a24a,M.gold,null,[0,0,-1]);k.quad([m[0]+.115*Math.cos(a),m[1]+.115*Math.sin(a),v-.09],[m[0]+.115*Math.cos(b),m[1]+.115*Math.sin(b),v-.09],[m[0]+.115*Math.cos(b),m[1]+.115*Math.sin(b),v-.05],[m[0]+.115*Math.cos(a),m[1]+.115*Math.sin(a),v-.05],0x8c6a33,M.wood)}}
 // 黒い布を掛けた受付台と、見る人へ向けた資料
 const [a,b,c,d]=[1.66,3.5,23.08,23.96]
 k.box(a-.03,b+.03,.733,.765,c-.03,d+.03,0x17171a,M.felt);for(const [p,q,f] of [[[a,c],[b,c],15],[[b,c],[b,d],7],[[a,d],[a,c],7],[[b,d],[a,d],15]])curtain(k,p,q,.02,.742,0x141417,f,.018)
 for(const [r,x,z,w,h,t] of [[R.sea,2.0,23.36,.4,.3,.2],[R.guide,1.95,23.72,.38,.27,-.1],[R.doc,2.52,23.62,.42,.29,.12],[R.doc,2.95,23.38,.5,.34,-.2],[R.guide,2.5,23.28,.3,.21,.32]])k.sheet(x,.769+.0006*(w*10%3),z,w,h,ahead+t,ink(r))
 k.box(2.72,3.0,.767,.785,23.68,23.88,0xe9e7e1,M.paint);k.tube([[2.72,.788,23.88],[3.0,.788,23.88]],.007,0x9a9a9a,M.steel,6)
 for(const [x,z,s] of [[1.83,23.86,.16]]){for(const [e,f,i,j] of [[-s,s,-.09,-.08],[-s,s,.08,.09],[-s,-s+.01,-.09,.09],[s-.01,s,-.09,.09]])k.box(x+e,x+f,.77,.9,z+i,z+j,0x1f2a22,M.paint);k.box(x-s,x+s,.77,.775,z-.09,z+.09,0x1f2a22,M.paint)}
 k.lathe(3.3,23.72,[[.1,.767],[.1,.85],[0,.855]],0x0f0f12,M.felt,{seg:24})
 // 壁際の換気口
 k.box(.8,.83,2.95,3.45,22.7,23.75,0x26272a,M.steel);for(let i=0;i<9;i++)k.box(.83,.85,2.985+i*.05,3.0+i*.05,22.74,23.71,0x0f1011,M.steel)
}
