// EARTH TABLE の椅子・卓・照明器具・稲穂・木の造形。寸法は会期中の写真の人と建具の比から取った概数。
import {K,M,random,circle,rounded} from './hall-b37-0-kit.js'
import {FLOOR as F} from './hall-b37-0-plan.js'
const {sin,cos,PI,hypot,min,max}=Math,TAU=2*PI
const turn=(s,v,t)=>(a,b)=>[s+a*cos(t)+b*sin(t),v-a*sin(t)+b*cos(t)]
// 白い食卓椅子。t は座った人の向き(0 が奥向き)。
export function chair(B,s,v,t,{seat=M(0xeceae6,K.gloss),leg=M(0xe6e4e0,K.steel),h=.45,back=.36,wide=.42}={}){
 const at=turn(s,v,t),q=wide/2,n=4
 B.slab(rounded(-q,q,-q,q,.07,2).map(p=>at(...p)),F+h-.022,F+h,seat)
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [x,z]=at(a*q*.82,b*q*.8),[e,f]=at(a*q*.98,b*q*1.02);B.tube([x,F+h-.02,z],[e,F,f],.011,leg,n)}
 // 背もたれ。人の背の側(-v)に緩く湾曲した板。
 const row=y=>[-1,-.5,0,.5,1].map(a=>{const [x,z]=at(a*q*.98,-q*(1.02+.10*(1-a*a)));return [x,F+h+y,z]}),lo=row(.12),hi=row(.12+back*.62),[nx,nz]=[sin(t),cos(t)]
 for(let i=0;i<4;i++)B.quad([lo[i],lo[i+1],hi[i+1],hi[i]],[nx,0,nz],[[0,0],[.1,0],[.1,.2],[0,.2]],seat)
 for(const a of [0,4])B.tube([lo[a][0],F+h-.02,lo[a][2]],hi[a],.010,leg,n)
}
// 背の低い高椅子。座は木、骨は白。
export function stool(B,s,v,t,{seat=M(0xe2c9a0,K.wood,.3),frame=M(0xf0efec,K.gloss),h=.66,pad=.022,back=.17,arm=0,thick=.013}={}){
 const at=turn(s,v,t),q=.195
 B.slab(rounded(-q,q,-q,q,.06,2).map(p=>at(...p)),F+h-pad,F+h,seat)
 const foot=[];for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [x,z]=at(a*q*.82,b*q*.82),[e,f]=at(a*q*1.12,b*q*1.12);B.tube([x,F+h-.02,z],[e,F,f],thick,frame,5);const [i,j]=at(a*q*1.02,b*q*1.02);foot.push([i,F+.22,j])}
 for(let i=0;i<4;i++)B.tube(foot[i],foot[(i+1)%4],.009,frame,4)
 const bend=arm?[-1.15,-1,-.5,0,.5,1,1.15]:[-1,-.5,0,.5,1]
 const row=y=>bend.map(a=>{const e=Math.abs(a)>1,[x,z]=at((e?Math.sign(a)*1.1:a)*q,-q*(e?.15:1.05+.14*(1-a*a)));return [x,F+h+y,z]}),lo=row(.13),hi=row(.13+back),m=arm?arm:frame
 for(let i=0;i<bend.length-1;i++)B.quad([lo[i],lo[i+1],hi[i+1],hi[i]],[sin(t),0,cos(t)],[[0,0],[.1,0],[.1,.2],[0,.2]],m)
 for(const a of [arm?1:0,arm?5:4])B.tube([lo[a][0],F+h-.02,lo[a][2]],lo[a],thick,frame,5)
}
export function roundTable(B,s,v,r,{h=.73,top=M(0xf2f1ee,K.gloss),pole=M(0xb9babb,K.steel)}={}){
 B.slab(circle([s,v],r,22),F+h-.026,F+h,top);B.tube([s,F+.03,v],[s,F+h-.026,v],.032,pole,8);B.lathe([s,F,v],[[.25,0],[.25,.012],[.05,.035]],pole,16)
}
// 埋込みの下向き灯。枠と光る面だけの小さな円。
export function spots(B,list,y,{glow=M([1.25,1.08,.82],K.glow,1.5),r=.045,rim=M(0xd9d8d4)}={}){
 for(const [s,v] of list){B.slab(circle([s,v],r*1.35,10),null,y-.004,rim);B.slab(circle([s,v],r,10),null,y-.007,glow)}
}
// 黒い配線路と筒形の灯具。
export function track(B,s0,s1,v0,v1,y,n,aim=[0,0]){
 const black=M(0x16171a,K.steel);B.box(min(s0,s1)-.016,max(s0,s1)+.016,y,y+.03,min(v0,v1)-.016,max(v0,v1)+.016,black)
 for(let i=0;i<n;i++){const t=(i+.5)/n,s=s0+(s1-s0)*t,v=v0+(v1-v0)*t,e=[s+aim[0]*.10,y-.17,v+aim[1]*.10];B.tube([s,y,v],[s,y-.06,v],.008,black,4);B.tube([s,y-.05,v],e,.035,black,7);B.ball([e[0],e[1]+.008,e[2]],.024,M([1.3,1.05,.74],K.glow,1.6),6)}
}
export function cassette(B,s,v,y,c=0xdcdad5){const m=M(c);B.box(s-.44,s+.44,y-.03,y,v-.44,v+.44,m,{skip:'Y'});B.box(s-.24,s+.24,y-.036,y-.03,v-.24,v+.24,M(0x55565a),{skip:'Y'});for(const e of [-1,1]){B.box(s-.3,s+.3,y-.034,y-.03,v+e*.36-.02,v+e*.36+.02,M(0x3f4145),{skip:'Y'})}}
// 縛った稲。茎の束、縄、垂れた穂。
export function sheaf(B,o,h,r,count,seed,{stem=0x6f8a45,ear=0xc6c492}={}){
 const R=random(seed),[s,y,v]=o,body=M(stem,K.brush),rope=M(0x9a7a44,K.wood,.2)
 B.lathe(o,[[r*1.05,0],[r*.98,h*.30],[r*.80,h*.62],[r*.72,h*.80]],M(0x7d9f4a,K.woven),12)
 for(const [e,w] of [[.13,1.03],[.16,1.03],[.72,.80],[.75,.80]])B.lathe([s,y+h*e,v],[[r*w,-.008],[r*w+.010,0],[r*w,.008]],rope,12)
 for(let i=0;i<count;i++){
  const a=TAU*R(),spread=.35+.9*R(),up=h*(.30+.30*R()),x=cos(a),z=sin(a),c=M(R()<.55?ear:R()<.6?stem:0x8fa653,K.plain)
  let p=[s+x*r*.45*R(),y+h*.78,v+z*r*.45*R()];const wave=[]
  for(let j=1;j<=4;j++){const t=j/4,q=[s+x*(r*.3+spread*.20*t+.13*t*t*spread),y+h*.78+up*(t*1.35-.62*t*t*(.7+.5*R())),v+z*(r*.3+spread*.20*t+.13*t*t*spread)];wave.push([p,q]);p=q}
  for(const [j,[a0,b0]] of wave.entries()){
   const w=j<2?.0042:.0036,n=[x*.5,.866,z*.5],e=[-z*w,0,x*w];B.quad([[a0[0]-e[0],a0[1],a0[2]-e[2]],[a0[0]+e[0],a0[1],a0[2]+e[2]],[b0[0]+e[0],b0[1],b0[2]+e[2]],[b0[0]-e[0],b0[1],b0[2]-e[2]]],n,[[0,0],[w,0],[w,.1],[0,.1]],c)
   if(j>1)for(let k=0;k<3;k++){const t=(k+.4)/3,g=[a0[0]+(b0[0]-a0[0])*t,a0[1]+(b0[1]-a0[1])*t,a0[2]+(b0[2]-a0[2])*t],d=k%2?1:-1,f=[-z*.012*d,-.008,x*.012*d];B.quad([g,[g[0]+f[0]*.7+x*.004,g[1]+.004,g[2]+f[2]*.7+z*.004],[g[0]+f[0],g[1]-.014,g[2]+f[2]],[g[0]+f[0]*.3,g[1]-.011,g[2]+f[2]*.3]],n,[[0,0],[0,0],[0,0],[0,0]],c)}
  }
 }
}
// 白い木の造形。幹から四方へ伸び、枝先ほど水平に広がる。
export function whiteTree(B,o,mobile){
 const R=random(4177),m=M(0xf1ece4),[s,y,v]=o,cap=2.93
 const grow=(p,d,l,r,n)=>{
  const line=[p],rad=[r],steps=mobile?4:6;let q=p,e=d
  for(let i=1;i<=steps;i++){e=[e[0]+(R()-.5)*.62,e[1]*.86+(R()-.5)*.42,e[2]+(R()-.5)*.62];const k=hypot(...e)||1;e=e.map(x=>x/k);const x=q[0]+e[0]*l/steps,z=q[2]+e[2]*l/steps;let h=q[1]+e[1]*l/steps;if(h>cap){e[1]*=-.3;h=cap}
   // 卓の外へ出た枝は、立つ人の頭より上を通す。
   h=max(h,min(2.14,1.5+1.05*hypot(x-s,z-v)));q=[x,h,z];line.push(q);rad.push(r*(1-.74*i/steps))}
  B.path(line,rad,m,n>1?6:4)
  if(n>0)for(let j=0;j<(n>1?4:2);j++){const b=line[2+(j%(steps-1))],t=TAU*R();grow(b,[e[0]*.9+cos(t)*.8,.10+.22*R(),e[2]*.9+sin(t)*.8],l*(.34+.22*R()),r*.46,n-1)}
 }
 B.path([[s,y,v],[s+.03,y+.22,v-.02],[s-.02,y+.44,v+.02],[s+.01,y+.62,v],[s,y+.86,v]],[.125,.095,.10,.12,.09],m,10)
 for(let i=0;i<10;i++){const a=TAU*(i+.45*R())/10;grow([s+cos(a)*.03,y+.50+.28*R(),v+sin(a)*.03],[cos(a),.75+.35*R(),sin(a)],1.05+.75*R(),.050,mobile?1:2)}
}
// 天然石。角の立った塊を面の向きごとに塗り分ける。
export function rock(B,o,size,seed){
 const R=random(seed),n=9,m=5,[s,y,v]=o,p=[]
 for(let j=0;j<=m;j++){const row=[];for(let i=0;i<n;i++){const t=TAU*i/n,e=j/m,w=(1-e*e*.72)*(.78+.34*R());row.push([s+cos(t)*size[0]*w+e*.05,y+size[1]*e*(.94+.1*R()),v+sin(t)*size[2]*w])}p.push(row)}
 const face=(a,b,c)=>{const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);let q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hypot(...q)||1;q=q.map(x=>x/l);if(q[0]*(a[0]-s)+q[1]*.2+q[2]*(a[2]-v)<0)q=q.map(x=>-x);const k=.8+.4*R(),g=M([.36*k,.325*k,.25*k],K.slab),i=[a,b,c].map(z=>B.v(z,q,[z[0],z[1]+z[2]],g));B.tri(...i)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(i+1)%n;face(p[j][i],p[j][k],p[j+1][k]);face(p[j][i],p[j+1][k],p[j+1][i])}
 for(let i=1;i<n-1;i++)face(p[m][0],p[m][i],p[m][i+1])
}
