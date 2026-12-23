// 枝分かれした木を、一続きの滑らかな面として彫り出す。
// 骨（先細りの棒）を距離でなめらかに混ぜ、格子ごとに頂点を1つ置いて面を張る。
import {noise,mix,rgb,wave} from './satellite-timber.js'
// 二つの距離を幅 k でなめらかに混ぜる
export const melt=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
// 先細りの棒までの距離。p・q は [u,y,v]
export const rod=(p,q,r,R)=>{const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];return (x,y,z)=>{const a=x-p[0],b=y-p[1],c=z-p[2],t=Math.min(1,Math.max(0,(a*d[0]+b*d[1]+c*d[2])/L));return Math.hypot(a-d[0]*t,b-d[1]*t,c-d[2]*t)-mix(r,R,t)}}
// 平らな切り口。c を通り n の向きを切り落とす
export const saw=(f,c,n)=>{const l=Math.hypot(...n),m=n.map(x=>x/l);return (x,y,z)=>Math.max(f(x,y,z),(x-c[0])*m[0]+(y-c[1])*m[1]+(z-c[2])*m[2])}
export function carve(B,f,lo,hi,h,{tex='grey',end='dull',cuts=[],paint}){
 const n=lo.map((a,m)=>Math.ceil((hi[m]-a)/h)),W=n[0]+1,H=n[1]+1,id=(i,j,k)=>i+W*(j+H*k),val=new Float32Array(W*H*(n[2]+1)),P=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]
 // 面から遠いかたまりは中央の一点だけで内外を決め、近い所だけ格子点ごとに測る
 const S=4,far=h*(S-1)*.5*Math.sqrt(3)*1.35+.03
 for(let K=0;K<=n[2];K+=S)for(let J=0;J<=n[1];J+=S)for(let I=0;I<=n[0];I+=S){
  const m=(S-1)/2,d=f(...P(I+m,J+m,K+m)),near=Math.abs(d)<far
  for(let k=K;k<Math.min(K+S,n[2]+1);k++)for(let j=J;j<Math.min(J+S,n[1]+1);j++)for(let i=I;i<Math.min(I+S,W);i++)val[id(i,j,k)]=near?f(...P(i,j,k)):d}
 const e=.006,slope=(p,d)=>B.unit([0,1,2].map(m=>{const a=[...p];a[m]+=e;return f(...a)-d})),spot=new Map()
 const ends=[];for(let a=0;a<8;a++)for(const m of [1,2,4])if(!(a&m))ends.push([a,a|m])
 for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){
  const v=[];let s=0;for(let a=0;a<8;a++){const x=val[id(i+(a&1),j+(a>>1&1),k+(a>>2))];v.push(x);if(x<0)s++}
  if(!s||s===8)continue
  const c=[0,0,0];let m=0;for(const [a,b]of ends)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);c[0]+=mix(a&1,b&1,t);c[1]+=mix(a>>1&1,b>>1&1,t);c[2]+=mix(a>>2,b>>2,t);m++}
  let p=[lo[0]+(i+c[0]/m)*h,lo[1]+(j+c[1]/m)*h,lo[2]+(k+c[2]/m)*h],d=f(...p),g=slope(p,d);d=Math.max(-h*.5,Math.min(h*.5,d));p=p.map((x,q)=>x-g[q]*d)
  spot.set(id(i,j,k),{p,g,col:null,seen:new Map()})}
 const cell=B.cells
 // 面ごとに、向きに合う平面から木目を写す。切り口だけは木口の模様にする
 const quad=q=>{
  if(q.some(x=>!x))return
  const m=B.unit(q.reduce((a,x)=>a.map((y,i)=>y+x.g[i]),[0,0,0])),mid=[0,1,2].map(i=>q.reduce((a,x)=>a+x.p[i],0)/4),cut=cuts.find(({c,n:d,r})=>{const l=Math.hypot(...d);const w=B.sub(mid,c);return (m[0]*d[0]+m[1]*d[1]+m[2]*d[2])/l>.55&&(w[0]*d[0]+w[1]*d[1]+w[2]*d[2])/l>-h*.2&&Math.hypot(...w)<r*1.04})
  const side=Math.abs(m[0])>Math.abs(m[2])?2:0,t=cell[cut?cut.tex||end:tex],uv=x=>cut?[(x.p[0]-cut.c[0])/cut.r/2.1+.5,(x.p[2]-cut.c[2])/cut.r/2.1+.5]:[x.p[side]/t[4]+side*.31+(m[side?0:2]>0?.17:0),x.p[1]/t[5]],w=q.map(uv),A=cut?0:Math.floor(w.reduce((a,x)=>a+x[0],0)/4),C=cut?0:Math.floor(w.reduce((a,x)=>a+x[1],0)/4),key=(cut?'c'+cuts.indexOf(cut):side+(m[side?0:2]>0?'+':'-'))+A+','+C
  const v=q.map((x,i)=>{let r=x.seen.get(key);if(r===undefined){x.seen.set(key,r=B.add(x.p,x.g,t[0]+t[2]*Math.min(1,Math.max(0,w[i][0]-A)),t[1]+t[3]*(1-Math.min(1,Math.max(0,w[i][1]-C))),paint(x.p,x.g,cut)))}return r})
  const z=B.cross(B.sub(q[1].p,q[0].p),B.sub(q[2].p,q[0].p)),up=z[0]*m[0]+z[1]*m[1]+z[2]*m[2]>0
  if(up)B.tri(v[0],v[1],v[2],v[0],v[2],v[3]);else B.tri(v[0],v[2],v[1],v[0],v[3],v[2])}
 const at=(i,j,k)=>i<0||j<0||k<0?null:spot.get(id(i,j,k))
 for(let k=0;k<=n[2];k++)for(let j=0;j<=n[1];j++)for(let i=0;i<=n[0];i++){const a=val[id(i,j,k)]<0
  if(i<n[0]&&a!==val[id(i+1,j,k)]<0)quad([at(i,j-1,k-1),at(i,j,k-1),at(i,j,k),at(i,j-1,k)])
  if(j<n[1]&&a!==val[id(i,j+1,k)]<0)quad([at(i-1,j,k-1),at(i,j,k-1),at(i,j,k),at(i-1,j,k)])
  if(k<n[2]&&a!==val[id(i,j,k+1)]<0)quad([at(i-1,j-1,k),at(i,j-1,k),at(i,j,k),at(i-1,j,k)])}
}
// 縦の軸（u,v）から外へ向かう面の位置。銘板の針金や割れ目を沿わせる時に使う
export const outline=(f,u,v,far=.7)=>({at:()=>[u,v,.3],point:(y,g,extra=0)=>{const c=Math.cos(g),s=Math.sin(g);let a=.05,b=far;for(let i=0;i<18;i++){const m=(a+b)/2;if(f(u+c*m,y,v+s*m)<0)a=m;else b=m}return [u+c*(a+extra),y,v+s*(a+extra)]}})
export {noise,mix,rgb,wave}
