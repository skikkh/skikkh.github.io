// 水辺側の岸。灰色の通路、人工芝と絵の板、食卓を囲む黒い柵、溝の蓋、換気の覆い。
// 寸法は大屋根リング上からの外観写真を A 面の窓割りで較正し、地面へ投影した値（柵の支柱は2m間隔、角から10m）。
import {K,OUT} from './water-east-visit-kit.js'
import {P3,P4,P5,walls,F1,F2} from './water-east-visit-plan.js'
import {shore} from './water-east-visit-ground-plan.js'
import {along} from './water-east-visit-court.js'
const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(P3[1]-P4[1],P3[0]-P4[0])
const paler=c=>[16,8,0].reduce((a,b)=>a|Math.round((c>>b&255)*.62+92)<<b,0)
const S=s=>s*span(P4,P3)/walls.A.length,O=o=>-o*span(P5,P4)/walls.B.length
const black=0x33363a,pave=0xb4b6ba,stone=0xaeb0b1
// 柵。端の間を約2mで割り、細い横線を通す
function fence(k,[a,b],[c,d]){
 const x0=S(a),z0=O(b),x1=S(c),z1=O(d),l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/2)),y=shore.y
 const e=o=>o<shore.edge?0:y
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,h=e(b+(d-b)*i/n);k.box(x-.025,x+.025,h,h+1.25,z-.025,z+.025,black,K.metal,'b');k.box(x-.07,x+.07,h,h+.012,z-.07,z+.07,black,K.metal,'b')}
 for(let j=0;j<9;j++){const h=.12+j*.135;k.tube([x0,e(b)+h,z0],[x1,e(d)+h,z1],j===8?.012:.0045,black,K.metal,4)}
}
// 絵の板。実物の絵は写さず、明るい色の丘・空・虹・花だけの図にする
const sky=[0x9fd0e8,0xf2d27a,0xcfe6ef,0xf4c9a4,0x8fc4e6,0xf1e6c4,0xb7dcc3,0xf3b7a0,0xa9cfe9,0xf6dfa0],land=[[0x7fb071,0xe08a4c],[0xe59a55,0xd9675b],[0x5f9fc2,0x86b877],[0xf0a9b8,0x8cc0a0],[0x74b3a4,0xf0d9a2],[0x79a9d6,0xd98a63]]
function picture(k,i,w,h){
 const {quad,tri}=k,y=shore.y+.034,c=land[i%6],p=(x,z,e=0)=>[x*w,y+e,-z*h],wave=(x,a)=>a+.07*Math.sin(x*5+i*1.7)+.04*Math.sin(x*11+i)
 quad(p(0,1),p(1,1),p(1,0),p(0,0),paler(sky[i%10]),0)
 for(const [m,base,q] of [[0,.62,.002],[1,.34,.004]])for(let j=0;j<8;j++){const a=j/8,b=(j+1)/8;quad(p(a,wave(b*0+a,base),q),p(b,wave(b,base),q),p(b,0,q),p(a,0,q),paler(c[m]),0)}
 const disc=(x,z,r,t,e,n=12,a0=0,a1=Math.PI*2)=>{for(let j=0;j<n;j++){const a=a0+(a1-a0)*j/n,b=a0+(a1-a0)*(j+1)/n,g=w/h;tri(p(x,z,e),p(x+r*Math.cos(a),z+r*g*Math.sin(a),e),p(x+r*Math.cos(b),z+r*g*Math.sin(b),e),paler(t),0)}}
 if(i%3===0)[0xe46a5e,0xf0b34e,0xf4e58a,0x74b98f,0x6fa3d6].forEach((t,j)=>disc(.52,.36,.36-j*.045,t,.0055+j*.0012,14,0,Math.PI));if(i%3===0)disc(.52,.36,.13,sky[i%10],.0118,14,0,Math.PI)
 if(i%3!==0)disc(.16+.13*(i%5),.8,.055,i%2?0xe25b4d:0xf6d65c,.006,14)
 for(let j=0;j<5;j++){const x=.12+j*.19+.03*Math.sin(i*3+j),z=.13+.09*((i+j)%3),t=[0xf6f0e4,0xe5748d,0xf3cf55,0x5d83c6,0xef9a57][(i+j)%5];disc(x,z,.03,t,.013,7);disc(x,z,.012,0xf5e6a0,.0142,6)}
}
export function bank(k){
 const {box,quad,tube}=k,{left,edge,lift,green,turf,drain,out,right,y}=shore
 k.within(P4[0],P4[1],turn,()=>k.zoned(OUT,()=>{
  const flat=(poly,h,t,m)=>k.flat(poly.map(([s,o])=>[S(s),O(o)]),h,t,m)
  // 既存の岸から続く舗装。わずかに上がって揃う
  const {strip,slab}=shore,bend=23.4,cut=9.6
  quad([S(left),slab,O(edge)],[S(-.02),slab,O(edge)],[S(-.02),y,O(lift)],[S(left),y,O(lift)],pave,K.floor)
  // B 面の前は広場と同じ灰色の舗装。淡い帯で会場の舗装と切り替わる
  flat([[left,strip+.3],[-.02,strip+.3],[-.02,edge],[left,edge]],slab,pave,K.floor)
  quad([S(left),.004,O(strip)],[S(-.02),.004,O(strip)],[S(-.02),slab,O(strip+.3)],[S(left),slab,O(strip+.3)],0xd3d2cc)
  quad([S(left-.06),.0,O(strip)],[S(left),slab,O(strip+.3)],[S(left),slab,O(edge)],[S(left-.06),.0,O(edge)],0xd3d2cc)
  flat([[left,lift],[-.02,lift],[-.02,turf],[left,turf]],y,pave,K.floor)
  flat([[drain,turf],[right,turf],[right,green],[drain,green]],y,pave,K.floor);flat([[-.02,0],[right,0],[right,turf],[-.02,turf]],y,pave,K.floor)
  // 芝。右の端はリングの手前で斜めに切る
  const turfY=y+.022,tone=0x93a45c
  flat([[left-.5,turf],[drain,turf],[drain,green],[right,green],[right,cut],[bend,out],[left-.5,out]],turfY,tone,K.turf)
  const lip=(a,b,t=stone,w=.05)=>{const p=[S(a[0]),O(a[1])],q=[S(b[0]),O(b[1])],l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=(q[0]-p[0])/l*w,n=(q[1]-p[1])/l*w,h=turfY+.004;quad([p[0]-n,h,p[1]+m],[q[0]-n,h,q[1]+m],[q[0]+n,h,q[1]-m],[p[0]+n,h,p[1]-m],t)}
  lip([left-.5,turf],[drain,turf]);lip([drain,green],[right,green],0x8d9094);lip([drain,turf],[drain,green])
  // 溝の蓋
  const g0=S(drain+.02),g1=S(drain+.62);quad([g0,y+.003,O(5.1)],[g1,y+.003,O(5.1)],[g1,y+.003,O(-.3)],[g0,y+.003,O(-.3)],0x54575a)
  for(let i=0;i<36;i++){const o=O(-.25+i*.15);box(g0+.03,g1-.03,y+.003,y+.012,o-.045,o+.045,0xb4b6b7,K.metal,'b')}
  for(const x of [g0,g1-.06])box(x,x+.06,y,y+.014,O(5.1),O(-.3),0xc3c5c5,K.metal,'b')
  // 岸壁。芝の外側と、建物の足元から水面の下まで
  const side=(a,b,h=turfY)=>quad([S(a[0]),-2.4,O(a[1])],[S(b[0]),-2.4,O(b[1])],[S(b[0]),h,O(b[1])],[S(a[0]),h,O(a[1])],0x9a9c98)
  const ring=[[left-.5,edge+1.2],[left-.5,out],[bend,out],[right,cut],[right,-.05]];for(let i=1;i<ring.length;i++)side(ring[i-1],ring[i])
  for(let s=left;s<bend-.1;s+=.66)box(S(s)-.05,S(s)+.05,-2.4,turfY+.01,O(out+.07),O(out),0x7c6a58,K.wood,'b')
  for(let i=0;i<9;i++){const t=(i+.5)/9,s=bend+(right-bend)*t,o=out+(cut-out)*t+.05;box(S(s)-.05,S(s)+.05,-2.4,turfY+.01,O(o)-.04,O(o)+.04,0x7c6a58,K.wood,'b')}
  // 食卓を囲む柵
  fence(k,[-2.05,0],[-10,0]);fence(k,[-10,0],[-10,-9.6]);fence(k,[-10,0],[left,0]);fence(k,[left,0],[left,out-.2]);fence(k,[left,0],[left,-6.34]);fence(k,[left,-6.34],[-14.83,-6.34])
  // 角の門扉
  for(const s of [-.16,-1.62,-1.78,-1.95])box(S(s)-.03,S(s)+.03,y,y+1.16,O(0)-.03,O(0)+.03,black,K.metal,'b')
  for(const h of [.1,.34,.58,.82,1.1])tube([S(-1.62),y+h,O(0)],[S(-.16),y+h,O(0)],h>1?.022:.012,black,K.metal,6)
  // 絵の板。夜の写真で数えられる8列2段
  for(let i=0;i<8;i++)for(const [j,o] of [[0,9.4],[1,13.15]]){const s=-8.55+i*4,w=S(3.6),h=-O(3.2);k.within(S(s),O(o),0,()=>{
   box(-.03,w+.03,y+.01,y+.032,-h-.03+h,h+.03,0xf0efea,0,'b');k.within(0,h,0,()=>picture(k,i*2+j,w,h))})}
 }))
 // 南の壁の足元（岸との取り合い）
 k.zoned(OUT,()=>quad([P3[0],-2.4,-.03],[25.6,-2.4,-.03],[25.6,.02,-.03],[P3[0],.02,-.03],0x9a9c98))
 // 換気の覆い。A 面の一階窓の上に三つ
 along(k,'A',X=>k.zoned(OUT,()=>{for(const [a,b] of [[2.35,4.95],[8.2,8.8],[9.75,12.45]]){
  const p=[[0,3.66],[-.42,3.62],[-.74,3.5],[-.95,3.3],[-1,3.24],[-1,3.06]],l=X(a),r=X(b)
  for(let i=1;i<p.length;i++)quad([l,p[i-1][1],p[i-1][0]],[r,p[i-1][1],p[i-1][0]],[r,p[i][1],p[i][0]],[l,p[i][1],p[i][0]],i>3?0x878c92:0xc4c7c9,K.metal)
  for(const x of [l,r])for(let i=1;i<p.length;i++)k.tri([x,3.06,0],[x,p[i-1][1],p[i-1][0]],[x,p[i][1],p[i][0]],0x9a9ea2,K.metal)
  quad([l,3.1,0],[r,3.1,0],[r,3.1,-.98],[l,3.1,-.98],0x2c2e31)
 }}))
}
// 二階の窓の外向きの掲示と、下半分の塞ぎ板
export function banners(k){
 along(k,'A',X=>{
  const y=F2+2.3,h=.76,crop=[0,1,.2,.86],back=(a,b)=>k.quad([X(b),y,.066],[X(a),y,.066],[X(a),y+h,.066],[X(b),y+h,.066],0xf1ecc8)
  const put=(a,b,c,clip=crop)=>{k.card((X(a)+X(b))/2,y,.06,X(b)-X(a),h,c,K.print,0,0xffffff,clip);back(a,b)}
  // 一階の両端の塞ぎ板。上の欄間はガラスのまま
  for(const [a,b,n] of [[.06,1.86,2],[23.86,26.56,3]])for(let i=0;i<n;i++){const l=X(a+(b-a)*i/n)+.03,r=X(a+(b-a)*(i+1)/n)-.03;k.zoned(OUT,()=>k.quad([l,F1+.075,.012],[r,F1+.075,.012],[r,F1+2.25,.012],[l,F1+2.25,.012],0xb3a99e,K.metal));k.quad([r,F1+.075,.03],[l,F1+.075,.03],[l,F1+2.25,.03],[r,F1+2.25,.03],0xc4bfb7)}
  k.quad([X(.12),y,.06],[X(.9),y,.06],[X(.9),y+h,.06],[X(.12),y+h,.06],0xf4e43c);back(.12,.9)
  put(.9,1.78,'bandUdon',[.02,.29,.06,.96]);put(1.9,4.45,'foodCourt',[0,1,.08,.92])
  put(4.75,8.1,'bandChuka');put(8.4,11.75,'bandYoshoku');put(12.0,15.35,'bandUdon')
  k.zoned(OUT,()=>{for(const [a,b] of [[.95,1.84],[1.87,2.76],[13.81,14.7],[14.73,15.62]]){k.box(X(a),X(b),F2+.07,F2+1.15,-.004,.05,0xb3a99e,K.metal,'b');k.box(X(a),X(b),F2+1.15,F2+1.21,-.02,.07,0xb3a99e,K.metal)}})
  for(const [a,b] of [[.95,1.84],[1.87,2.76],[13.81,14.7],[14.73,15.62]])k.quad([X(b),F2+.08,.054],[X(a),F2+.08,.054],[X(a),F2+1.15,.054],[X(b),F2+1.15,.054],0xbdb8b0)
 })
}
