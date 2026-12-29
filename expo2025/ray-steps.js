import {rayLanding} from './ray-landing.js'
// 075 RL-out02/03。上り方向を t の負、右を s の正。現地の階段の縁は平行でない。
const ca=Math.cos(.179),sa=Math.sin(.179),A=.88448605,B=.46656664
const c=A*ca-B*sa,d=A*sa+B*ca,x0=263.810711125,z0=238.695974153
const right75=A*c-B*d,back75=B*c+A*d
const point=(s,y,t)=>[12.7+c*s+d*t,y,23.5-d*s+c*t]
const side=q=>(q[0]-12.7)*c-(q[2]-23.5)*d
export const rayPoint=(s,t)=>[x0-right75*s-back75*t,z0+back75*s-right75*t]
const sizes=[
 [-9.08,-.66,1.94],[-8.10,-.76,1.898],[-7.44,-.928,1.76],[-6.5,-1.13,1.58],[-5.5,-1.35,1.45],
 [-4.5,-1.48,1.50],[-3.5,-1.59,1.55],[-2.5,-1.66,1.7],[-1.5,-1.65,1.82],[-.5,-1.65,2.05],
 [.5,-1.59,2.34],[1.5,-1.49,2.66],[2.5,-1.33,3.00],[3.13,-1.24,3.21]]
export function width75(t,j){
 for(let i=1;i<sizes.length;i++){
   const a=sizes[i-1],b=sizes[i]
   if(t<=b[0])return a[j]+(b[j]-a[j])*(t-a[0])/(b[0]-a[0])
 }
 return sizes[sizes.length-1][j]
}
// 一段ごとの見込みは高さ格子と側面の勾配からの近似。踊り場は2段の間で連続。
const first=3.13,end=-2.978,landing=-5.021,last=-8.101,top=-9.08
const steps=[]
function flight(a,b,n,h,H){
 for(let i=0;i<n;i++)steps.push([a+(b-a)*i/n,a+(b-a)*(i+1)/n,h+(H-h)*i/n,h+(H-h)*(i+1)/n])
}
flight(first,end,18,0,2.811)
steps[steps.length-1][1]=landing
flight(landing,last,11,2.811,4.583)
steps[steps.length-1][1]=top
export function rayLevel(x,z){
 if(x<258||x>274||z<233||z>246)return
 const s=right75*(x0-x)-back75*(z0-z),t=back75*(x0-x)+right75*(z0-z)
 if(t>first+.07||t<top-.18)return
 const l=width75(t,1),r=width75(t,2)
 if(s<l-.12||s>r+.12)return
 if(s<l+.116||s>r-.116||t<top+.16)return false
 if(t>first)return 0
 for(const row of steps)if(t>row[1])return row[3]
}
// 先行のガラス面より左側、簡略形状が踊り場に食い込む部分をくり抜く。
export function opening(poly,clip,fill,color){
 if(!poly.length)return
 for(const test of [q=>q[1]-2.648,q=>5.561-q[1],q=>side(q)+1.548,q=>1.574-side(q)]){
   const [inside,out]=clip(poly,test)
   fill(out,color)
   if(!inside.length)return
   poly=inside
 }
}
export function oldPost(g){
 const p=g.attributes.position,a=g.index.array,hit=[]
 for(let i=0;i<a.length;i+=3){
   let j=0
   for(;j<3;j++){
     const k=a[i+j]
     if(Math.hypot(p.getX(k)-262.264,p.getZ(k)-237.412)>.226)break
   }
   if(j===3)hit.push(i)
 }
 return hit
}
export function rayStairs({quad,info,smooth}){
 const mark=k=>info.rayFront.push([info.count(),k])
 const face=(s,h,t)=>point(s,h,t)
 function cross(a,b,h,j,color,r=0){
  const p=(u,y,t)=>point(width75(t,u)+(u===1?r:-r),y,t)
  quad(p(1,h,a),p(2,h,a),p(2,j,b),p(1,j,b),color)
 }
 mark(7)
 const ivory=0xdddad2
 const height=t=>t>end?2.811*(first-t)/(first-end):t>landing?2.811:t>last?2.811+1.772*(landing-t)/(landing-last):4.583
 const soffit=t=>Math.max(-.019,height(t)-.235)
 for(const [t,v,h,H]of steps){
  const k=Math.min(.032,(t-v)/2)
  cross(t,t,h,H-.016,0xcac2b7)
  cross(t,t,H-.016,H,0x8e837b)
  cross(t,t-k,H,H,0xb6afa4)
  cross(t-k,v,H,H,ivory)
  const subdiv=Math.max(1,Math.ceil((t-v)/.35))
  for(let ii=0;ii<subdiv;ii++){
   const A=t+(v-t)*ii/subdiv,B=t+(v-t)*(ii+1)/subdiv
   cross(A,B,soffit(A),soffit(B),0xafa496)
   for(const j of [1,2]){
    const a=width75(A,j),b=width75(B,j)
    quad(point(a,H,A),point(b,H,B),point(b,soffit(B),B),point(a,soffit(A),A),0xbdb2a6)
   }
  }
 }
 // 下段と上段の外側の桟と握り
 function rail(s,t,low,hi,w){
  const P=(u,y,a)=>point(s+u,y,t+a)
  for(const k of [-w,w]){
   quad(P(k,low,-w),P(k,hi,-w),P(k,hi,w),P(k,low,w),ivory)
   quad(P(-w,low,k),P(-w,hi,k),P(w,hi,k),P(w,low,k),ivory)
  }
 }
 mark(8)
 const run=[first,end,landing,last,top]
 for(const j of [1,2])for(let i=1;i<run.length;i++){
  const t=run[i-1],v=run[i],n=Math.ceil((t-v)/.14)
  const bias=j===1?.042:-.042
  for(let k=0;k<n;k++){
    const at=t+(v-t)*k/n,to=t+(v-t)*(k+1)/n
    const a=width75(at,j)+bias,b=width75(to,j)+bias,y=height(at),h=height(to)
    if(!k||k%2===0)rail(a,at,Math.max(0,y-.09),y+1.086,.016)
    const e=(s,r,t)=>point(s,r,t)
    for(const w of [-.032,.032])quad(e(a+w,y+1.02,at),e(a+w,y+1.086,at),e(b+w,h+1.086,to),e(b+w,h+1.02,to),ivory)
    quad(e(a-.032,y+1.086,at),e(a+.032,y+1.086,at),e(b+.032,h+1.086,to),e(b-.032,h+1.086,to),ivory)
  }
 }
 // 柱は階段の内側ではなく左の縁に接する。点群の中心、3.4〜4.2m帯の半径。
 mark(9)
 const start=info.count()
 const F=(j,y)=>point(-1.772+.204*Math.cos(j*Math.PI/9),y,.966+.204*Math.sin(j*Math.PI/9))
 for(let j=0;j<18;j++)quad(F(j,-.02),F(j,6.04),F(j+1,6.04),F(j+1,-.02),0xb7b9b8)
 smooth.push([start,info.count()])
 rayLanding({quad,point,mark,width75,height,last,top,landing,end,first})
 mark(0)
}

// 外階段の待機表示も同じ踏み面・側端を参照する。
export {steps as loungeSteps,point as loungePoint}
