// P19 右棟の店の陰り。組み上がった店内の面から、物の寄り合う所の暗がりと、投光器の光を遮る影を、粗い升目に一度だけ求める。
// 升目の値は「その点のまわりにある面の量」。面から半径ぶん離した点で引くので、平らな面そのものは暗くならない。
import {C,S} from './hall-p19-kit.js'
// 店内を包む箱 [s, 高さ, v] と大きさ。細かい升目は手の届く高さの半分だけに置く。
export const low=[271.8,-.12,59.6],span=[9.6,8.64,7.68]
const skip=new Set([4,10,11])
const grid=(h,tall)=>{const n=[span[0]/h,span[1]/h*tall,span[2]/h].map(Math.round);return {h,n,d:new Float32Array(n[0]*n[1]*n[2])}}
// 面の一点の広さを、まわりの八つの升へ分ける。
function splat(g,s,y,v,a){
 const n=g.n,h=g.h,x=(s-low[0])/h-.5,w=(y-low[1])/h-.5,z=(v-low[2])/h-.5,i=Math.floor(x),j=Math.floor(w),k=Math.floor(z)
 if(i<0||j<0||k<0||i>=n[0]-1||j>=n[1]-1||k>=n[2]-1)return
 const p=x-i,q=w-j,r=z-k,b=a/(h*h),o=(k*n[1]+j)*n[0]+i,d=g.d,X=n[0],Y=n[0]*n[1],e=b*(1-p),f=b*p
 d[o]+=e*(1-q)*(1-r);d[o+1]+=f*(1-q)*(1-r);d[o+X]+=e*q*(1-r);d[o+X+1]+=f*q*(1-r)
 d[o+Y]+=e*(1-q)*r;d[o+Y+1]+=f*(1-q)*r;d[o+Y+X]+=e*q*r;d[o+Y+X+1]+=f*q*r
}
// 三方向を順に 1:2:1 でならす。端は外を0とみなす。
function soften(g){
 let d=g.d,o=new Float32Array(d.length);const n=d.length
 for(const e of [1,g.n[0],g.n[0]*g.n[1]]){for(let j=e;j<n-e;j++)o[j]=(d[j-e]+d[j]+d[j]+d[j+e])*.25;const t=d;d=o;o=t}
 g.d=d
}
// spots は [s, 床からの高さ, v]、power は強さ、floor は床高。何こまかに分けて進め、最後に升目を返す。
export function* shading(kit,spots,power,floor,mobile){
 const fine=grid(mobile?.12:.08,.5),wide=grid(mobile?.24:.16,1),step=fine.h*.95,{p,x,i}=kit
 for(let t=0;t<x.length;t+=3){
  if(t%13500===13497)yield
  const kind=i[x[t]*4];if(skip.has(kind))continue
  const edge=(a,b)=>Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]);let a=x[t]*3,b=x[t+1]*3,c=x[t+2]*3,A=edge(b,c),B=edge(c,a),D=edge(a,b)
  // 一番長い辺の向かいの頂点から、短い二辺に沿って点を置く。
  if(B>=A&&B>=D){[a,b,c]=[b,c,a];[A,B,D]=[B,D,A]}else if(D>=A&&D>=B){[a,b,c]=[c,a,b];[A,B,D]=[D,A,B]}
  const at=o=>[C*p[o]+S*p[o+2],p[o+1],S*p[o]-C*p[o+2]],o=at(a),f=at(b),g=at(c),u=[f[0]-o[0],f[1]-o[1],f[2]-o[2]],w=[g[0]-o[0],g[1]-o[1],g[2]-o[2]]
  const area=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2*(kind===12?.3:1),l=Math.min(B,D)<.035?step*2.6:step,M=Math.min(120,Math.ceil(D/l)),N=Math.min(120,Math.ceil(B/l)),part=area/(M*N),r=M+N>2&&l>step?t*.206%1:.5
  // 桟のような細い面は点を減らし、置き始めを面ごとにずらしてむらを消す。
  for(let j=0;j<M;j++)for(let k=0;k<N;k++){
   let c=(j+(M>1?r:.5))/M,d=(k+(N>1?r:.5))/N;if(c+d>1){c=1-c;d=1-d}else if(M===1&&N===1)c=d=1/3
   const s=o[0]+u[0]*c+w[0]*d,y=o[1]+u[1]*c+w[1]*d,v=o[2]+u[2]*c+w[2]*d;splat(fine,s,y,v,part);splat(wide,s,y,v,part)
  }
 }
 // 桟や重なった板は面が多いだけなので、一つの升の量に上限を置く。
 for(const g of [fine,wide])for(let j=0;j<g.d.length;j++)if(g.d[j]>.8)g.d[j]=.8
 // 投光器から升までの間にある面の量で、光の残りを求める。受ける面と灯の器具のすぐそばは数えない。
 const [X,Y,Z]=wide.n,h=wide.h,d=wide.d,light={n:wide.n,d:null},seen=light.d=new Float32Array(d.length).fill(1)
 yield
 for(let k=0;k<Z;k++){if(k%8===7)yield;for(let j=0;j<Y;j++){const y=low[1]+(j+.5)*h;if(y>floor+3.6)break;for(let n=0;n<X;n++){
  const s=low[0]+(n+.5)*h,v=low[2]+(k+.5)*h;let all=0,got=0
  for(let l=0;l<spots.length;l++){
   const a=spots[l][0]-s,b=spots[l][1]+floor-y,c=spots[l][2]-v,r=a*a+b*b+c*c,L=Math.sqrt(r),cone=Math.min(1,Math.max(0,(b/L-.30)/.56)),w=power[l]*cone*cone*(3-2*cone)/(1.2+r);if(w<.004)continue
   let sum=0;const from=h*1.5,to=L-.28,m=Math.ceil((to-from)/h);for(let e=0;e<m;e++){const t=(from+(e+.5)*(to-from)/m)/L/h,i0=n+a*t+.5|0,j0=j+b*t+.5|0,k0=k+c*t+.5|0;sum+=d[(k0*Y+j0)*X+i0]}
   all+=w;got+=w*Math.exp(-1.5*sum*(m>0?(to-from)/m/h:0))
  }
  if(all>0)seen[(k*Y+j)*X+n]=got/all
 }}}
 yield
 soften(fine);soften(wide);soften(wide);soften(light)
 const near=new Uint8Array(fine.d.length),far=new Uint8Array(d.length*2),byte=v=>Math.max(0,Math.min(255,Math.round(v*255)))
 for(let j=0;j<near.length;j++)near[j]=byte(fine.d[j]*1.2);for(let j=0;j<d.length;j++){far[j*2]=byte(wide.d[j]*1.2);far[j*2+1]=byte(light.d[j])}
 return {near:{data:near,size:fine.n,parts:1},far:{data:far,size:wide.n,parts:2}}
}
// 一度に求める。
export function shade(...a){const job=shading(...a);for(;;){const v=job.next();if(v.done)return v.value}}
