// 会場の灯籠。山車の台、瓶と缶の灯籠、囲いの帯、提灯の群れ。
// 山車「鬼子母神」（北村麻子 作）は作品と人物を写さず、台・大きさ・色の並び・光だけを、名札とともに示す。
import {F as F0,CEIL,at,float,coke,malt,ropes} from './hall-n03-plan.js'
import {frame,plate,tube,curve,lathe} from './hall-n03-kit.js'
import {Q} from './hall-n03-light.js'
import {rnd} from './hall-n03-print.js'
const base=(o,turn=0)=>{const a=o.a+turn,w=turn?o.d:o.w,d=turn?o.w:o.d,c=Array.isArray(o.c)?o.c:[o.s,o.t];return {o:at({o:c,a},-w/2,-d/2),a,w,d}}
// 波。太い根元から細い先へ、青・水色・白の筋を重ねる。
function wave(F,list,r,mobile,{tips=5,pal=[0x3f86d6,0x79bdea,0xdff1fa]}={}){
  const p=curve(list,mobile?9:18),n=p.length-1
  pal.forEach((c,k)=>{const q=p.map(([x,y,z],i)=>[x+.10*k*Math.sin(i*.9),y+r*.55*k*(1-i/n*.6),z-.05*k]);tube(F,q,q.map((_,i)=>r*(1-.24*k)*(1-.78*i/n)),c,Q.washi,1,mobile?6:8)})
  for(let i=0;i<tips;i++){const f=.35+.6*i/Math.max(1,tips-1),a=p[Math.round(f*n)],d=r*(1.2-.5*f);F.rod([a[0],a[1]+d*.4,a[2]],[a[0]+d*(rnd(i+9)-.2)*2.2,a[1]+d*1.5,a[2]-d*.4],d*.5,i%2?0xeaf6fb:0x9ad2ef,Q.washi,1.05,5,.01)}
}
function mass(B,p,s,mobile){
  const b=base(float),F=frame(B,p,b),m=1.75
  F.box(b.w/2,b.d/2,F0,.36,b.w,b.d,0x1b1a1d,Q.panel,1.1,15|16);F.box(b.w/2,b.d/2,.36,.44,b.w-.3,b.d-.3,0xc9a878,Q.washi,.62,15|16)
  // 金色の円盤と、放射する黄の光。
  const gold=[7.0,2.78,m+.42];for(const [r,c,k] of [[1.34,0xb98a1e,0],[1.24,0xf0cf45,.02],[1.02,0xb9921f,.04],[.94,0xf3da63,.06],[.52,0xc79c25,.08],[.44,0xf7e58a,.10]])F.disc(gold[0],gold[1],gold[2]-k,r,r,.10+2*k,c,Q.washi,1.02,{n:mobile?20:36})
  if(!mobile)for(let i=0;i<40;i++){const a=i/40*Math.PI*2;for(const v of [gold[2]-.055,gold[2]+.165])F.rod([gold[0]+Math.cos(a)*1.05,gold[1]+Math.sin(a)*1.05,v],[gold[0]+Math.cos(a+.09)*1.21,gold[1]+Math.sin(a+.09)*1.21,v],.022,0x6f5a12,Q.washi,.8,4,.010)}
  for(const [a,z,r] of [[[2.9,3.96,m-.5],[5.7,3.34,m-.7],.17],[[3.1,3.52,m-.55],[5.6,3.06,m-.75],.13],[[3.2,.86,m-1.1],[5.6,2.30,m-1.2],.19],[[4.0,.78,m-1.15],[5.9,2.02,m-1.25],.14],[[8.9,4.10,m-.1],[7.9,3.5,m],.15],[[9.5,3.62,m],[8.1,3.1,m],.13],[[7.6,4.32,m+.1],[7.3,3.9,m+.2],.13],[[9.6,2.96,m+.1],[8.2,2.7,m+.1],.11]])F.rod(a,z,r,0xf7d93a,Q.washi,1.08,7,.025)
  // 布のうねり。朱・濃緑・紫・臙脂の帯を重ねる。形は写さない。
  const cloth=[[[[.3,.9,m-.4],[1.1,1.5,m-.7],[1.9,1.0,m-.9],[2.8,1.6,m-.8]],.34,0xc93a1e],[[[.5,1.7,m-.1],[1.3,2.5,m-.3],[2.3,2.1,m-.5],[3.3,2.7,m-.5]],.36,0xe0602a],[[[1.0,3.2,m+.1],[1.8,3.6,m],[2.8,3.2,m-.1],[3.6,3.7,m-.1]],.26,0xa81f2a],[[[2.4,1.2,m-.6],[3.2,2.1,m-.7],[4.0,1.5,m-.8],[4.8,2.3,m-.6]],.38,0x1f5a3e],[[[.4,2.5,m+.5],[1.4,1.8,m+.6],[2.4,2.6,m+.6],[3.6,2.0,m+.6]],.44,0x2a6a48],[[[.2,1.2,m+.9],[1.5,1.0,m+1.1],[3.0,1.3,m+1.1],[4.6,1.0,m+1.1]],.34,0x7c4686],[[[3.6,3.1,m+.2],[4.4,2.6,m],[5.0,3.2,m-.1],[5.6,2.7,m-.1]],.24,0x6a3a78],[[[.2,.75,m-1.2],[1.4,.95,m-1.4],[2.6,.72,m-1.4],[3.8,.95,m-1.35]],.22,0xb32a22],[[[5.6,1.2,m+.6],[6.6,1.6,m+.7],[7.8,1.2,m+.7],[9.0,1.5,m+.6]],.36,0xe07a34]]
  // 帯の奥を埋める大きな塊。
  for(const [x,y,z,a,h,d,c] of [[1.2,1.5,.35,1.1,.85,.6,0x9c2a24],[2.7,1.7,.4,1.4,1.05,.6,0x1f4f38],[4.3,1.7,.45,1.2,.95,.55,0x274a3a],[1.9,2.9,.35,1.2,.62,.42,0xb8391f],[3.6,2.85,.35,1.1,.60,.42,0x5e2f6a],[5.6,1.35,.55,1.1,.62,.5,0xc4541f],[8.3,1.4,.6,1.1,.6,.45,0x3a78bd]])F.ball(x,y,m+z,a,h,d,c,Q.washi,.80,mobile?9:16,mobile?6:9)
  for(const [q,r,c] of cloth){const g=curve(q,mobile?8:16);tube(F,g,g.map((_,i)=>r*(.62+.38*Math.sin(i*1.05))),c,Q.washi,.92,mobile?7:10);if(!mobile)tube(F,g.map(([x,y,z],i)=>[x,y+r*.55*Math.sin(i*.8),z-r*.92]),g.map(()=>.028),0xf2d9a0,Q.washi,.9,4)}
  for(let i=0;i<(mobile?6:12);i++)F.ball(.7+i*(8.6/(mobile?6:12)),.56+.12*rnd(i),m-.9+1.8*rnd(i+3),.55+.2*rnd(i+5),.24+.1*rnd(i),.42,i%3?0xd8b27a:0xc79a5c,Q.washi,.82,9,5)
  // 青い波。下の大きな弧と、上から回り込む弧。
  wave(F,[[4.5,1.75,m-1.2],[5.3,1.0,m-1.4],[6.6,.92,m-1.4],[7.9,1.35,m-1.3],[8.9,1.7,m-1.1],[9.6,1.3,m-1]],.26,mobile,{tips:7});wave(F,[[8.7,.8,m-.9],[9.3,1.9,m-.7],[9.2,3.0,m-.6],[8.3,3.75,m-.5],[7.0,4.02,m-.4],[5.9,3.72,m-.4]],.30,mobile,{tips:8})
  wave(F,[[6.0,.75,m-1.1],[7.2,1.45,m-1.2],[8.2,2.1,m-1.1],[8.5,2.8,m-1.0]],.20,mobile,{tips:5})
  // 名札。内側から光る黄色い箱。
  F.box(3.95,-.62,.16,.68,.86,.20,0xd9a81c,Q.washi,.95);F.hang(s.nebuta,3.54,4.36,.18,.66,-.72,.006,1)
}
const stand=(F,b,h,col,top)=>{F.box(b.w/2,b.d/2,F0,h-.05,b.w,b.d,col,Q.matte,0,15);F.box(b.w/2,b.d/2,h-.05,h,b.w+.02,b.d+.02,top,Q.washi,.8,15|16)}
function bottle(B,p,s,mobile){
  const b=base(coke,Math.PI/2),F=frame(B,p,b),h=coke.h,c=[b.w/2+.08,h+.10,b.d*.52],k=[-.19,.98,-.03],n=mobile?10:16
  stand(F,b,h,0xa82a22,0xd9e4e6)
  const P=f=>[c[0]+k[0]*f,c[1]+k[1]*f,c[2]+k[2]*f],body=[[0,.24,0x5b2616],[.10,.30,0x6e2f1b],[.34,.31,0x7d3a22],[.62,.265,0x7d3a22],[.95,.30,0x86422a],[.98,.315,0xcf1f22],[1.38,.315,0xcf1f22],[1.40,.30,0x6e2f1b],[1.62,.245,0x74331d],[1.66,.235,0xcfe2ec],[1.98,.135,0xdcebf2],[2.0,.165,0xd4191c],[2.17,.160,0xe02a28]]
  for(let i=1;i<body.length;i++)F.rod(P(body[i-1][0]),P(body[i][0]),body[i-1][1],body[i][2],Q.washi,1,n,body[i][1]);F.rod(P(2.17),P(2.175),.16,0xe02a28,Q.washi,.9,n,.01)
  const u=P(1.29);F.hang(s.taste,u[0]-.17,u[0]+.17,u[1]-.03,u[1]+.03,u[2]-.318,.035,1)
  F.quad([[b.w/2-.52,h+.02,.10],[b.w/2+.52,h+.02,.10],[b.w/2+.52,h+.30,.20],[b.w/2-.52,h+.30,.20]],0xc23a22,Q.washi,.7);F.hang(s.bottle,b.w/2-.46,b.w/2+.46,h+.03,h+.285,.09,.004,.85)
  for(const [l,r] of [[[[.25,h+.05,.9],[.15,h+.45,1.0],[.42,h+.85,.95],[.62,h+1.05,.8]],.24],[[[1.55,h+.05,.9],[1.62,h+.6,1.0],[1.42,h+1.1,1.0],[1.62,h+1.36,.85]],.22],[[[.5,h+.04,.5],[.9,h+.16,.42],[1.4,h+.10,.5]],.18],[[[.3,h+.05,1.4],[.9,h+.4,1.5],[1.5,h+.2,1.4]],.24]])wave(F,l,r,mobile,{tips:4})
}
function can(B,p,s,mobile){
  const b=base(malt,Math.PI/2),F=frame(B,p,b),h=malt.h,c=[b.w*.56,b.d*.55]
  stand(F,b,h,0xb9b4a0,0xcfd8d4)
  lathe(F,c[0],h+.38,c[1],[[.26,0],[.31,.06],[.31,.92],[.27,1.02],[.25,1.04],[.02,1.03]],1,[0xe9e4cc,0xf4c71c,0xf4c71c,0xe9e6d8,0xd8d8d2],Q.washi,1.04,mobile?12:20)
  for(const [x,k] of [[-.10,1],[.16,-1]]){const q=curve([[c[0]+x,h+1.30,c[1]-.30],[c[0]+x+.05*k,h+1.0,c[1]-.31],[c[0]+x-.05*k,h+.78,c[1]-.31],[c[0]+x+.03*k,h+.52,c[1]-.30]],8);tube(F,q,q.map((_,i)=>.006+.028*Math.sin(i/8*Math.PI)),0x24509e,Q.washi,.95,4)}
  F.hang(s.can,c[0]-.13,c[0]+.17,h+1.02,h+1.17,c[1]-.31,.012,1)
  for(const [l,r] of [[[[.2,h+.05,.8],[.3,h+.5,.7],[.52,h+.95,.6],[.62,h+1.15,.55]],.22],[[[.3,h+.05,.4],[.8,h+.28,.42],[1.25,h+.08,.5]],.20],[[[.3,h+.05,1.3],[.8,h+.35,1.35],[1.25,h+.1,1.2]],.20]])wave(F,l,r,mobile,{tips:4})
}
export function lanterns(B,p,s,mobile){
  mass(B,p,s,mobile);bottle(B,p,s,mobile);can(B,p,s,mobile)
  // 銀の柱と赤い帯。
  for(const line of ropes)line.forEach(([x,z],i)=>{
    B.cyl(x,z,F0,.03,.16,.15,0xa9acae,Q.metal,0,mobile?8:14,1);B.cyl(x,z,.03,.94,.027,.027,0xb5b8ba,Q.metal,0,mobile?6:8,1);B.cyl(x,z,.86,.96,.035,.035,0x2a2a2c,0,0,mobile?6:8,1)
    if(i){const [a,b]=line[i-1],m=[(a+x)/2,(b+z)/2];B.quad([a,.875,b],[m[0],.855,m[1]],[m[0],.905,m[1]],[a,.925,b],0xa61e1e,Q.cloth);B.quad([m[0],.855,m[1]],[x,.875,z],[x,.925,z],[m[0],.905,m[1]],0xa61e1e,Q.cloth)}
  })
}
// 天井から下がる白い提灯の群れ。高さは写真に写る上下の幅、位置は撮影位置から逆算した推定（±約3m）。
export const swarm=[[[-19,-15.1],[-2.9,1.9]],[[-52.2,-46.6],[-18.9,-15.6]]].flatMap(([[a,b],[c,d]],k)=>{const m=[6,8][k],n=[7,5][k],r=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++)r.push([a+(b-a)*(i+.5+.22*(j%2?1:-1))/m,c+(d-c)*(j+.5)/n,2.55+.86*rnd(i*13+j*7+k*31)]);return r})
export const cords=(B)=>{for(const [s,t,y] of swarm)B.rod([s,y+.55,t],[s,CEIL-.01,t],.005,0x2a2a2c,0,0,3)}
