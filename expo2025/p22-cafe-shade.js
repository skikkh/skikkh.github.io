// 4階カフェの床に落ちる、家具・長椅子・カウンター・壁の影。店を組み立てる時に一度だけ計算し、離れたら返す。
// r は空の明かりのさえぎり（1 が開けた床）。g・b・a は日差しをさえぎる天板と座面で、高さは順に castAt の値。
// 濃さは、9月の写真（瑞訪05・07・08）の床を家具からの距離ごとに読んだ値に合わせた。
import * as T from './lib/three.module.min.js'
import {room,ball,bench,counter,cabinet,columns,tables,seats,letters} from './p22-cafe-plan.js'
const {hypot,min,max,floor,ceil,sqrt,exp,cos,sin,PI}=Math
// 床の範囲 [左, 奥, 幅, 奥行き]
export const shadeArea=[-.35,-16,10.9,10.9]
export const castAt=[.73,1.06,.45]
export function* shadeSteps(mobile=false){
  const n=mobile?128:256,[x0,z0,w,d]=shadeArea,cell=w/n,sky=new Float32Array(n*n).fill(1),cast=[0,1,2].map(()=>new Float32Array(n*n))
  const each=(u,v,reach,f,z=-99,y=99)=>{
    const i0=max(0,floor((u-reach-x0)/cell)),i1=min(n-1,ceil((u+reach-x0)/cell)),j0=max(0,floor((max(z,v-reach)-z0)/cell+1e-6)),j1=min(n-1,ceil((min(y,v+reach)-z0)/cell-1e-6)-1)
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(x0+(i+.5)*cell,z0+(j+.5)*w/n,j*n+i)
  }
  // 頭の上の円板、立ち上がる面、床に触れる所
  const over=(q,r,h)=>{const s=q*q+h*h+r*r;return .5*(1-(q*q+h*h-r*r)/sqrt(s*s-4*r*r*q*q))}
  const beside=(q,h)=>q<=0?.5:.5*(1-q/hypot(q,h)),soft=max(.045,cell*.8),touch=q=>exp(-q*q/(soft*soft))
  const dim=(i,k)=>{sky[i]*=1-min(.9,k)}
  const segment=(u,v,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=min(1,max(0,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y)));return hypot(u-a[0]-t*x,v-a[1]-t*y)}
  const cover=(k,i,q)=>{cast[k][i]=max(cast[k][i],min(1,max(0,.5-q/(cell*1.6))))}
  for(const {p:[a,c],r,k} of tables){
    const h=k==='high'?1.06:.73,ring=min(.21,r*.5)
    each(a,c,r+1.1,(u,v,i)=>{
      const q=hypot(u-a,v-c);dim(i,.46*over(q,r,h));cover(k==='high'?1:0,i,q-r)
      if(k==='wire')dim(i,.26*touch(q-ring))
      else if(k==='high')dim(i,.42*exp(-q*q/.03)+.10*touch(q-.30))
      else for(let m=0;m<4;m++){const e=PI/4+m*PI/2;dim(i,.34*touch(hypot(u-a-r*.8*cos(e),v-c-r*.8*sin(e))))}
    })
  }
  yield
  let made=0
  for(const {p:[a,c],a:e,k} of seats){
    if(++made%11===0)yield
    const f=[cos(e),sin(e)],at=(x,z)=>[a+f[0]*x-f[1]*z,c+f[1]*x+f[0]*z]
    if(k==='stool'){
      const foot=[[.20,.19],[.20,-.19],[-.20,-.19],[-.20,.19]].map(q=>at(...q))
      each(a,c,1,(u,v,i)=>{dim(i,.6*over(hypot(u-a,v-c),.21,.755));for(const [x,z] of foot)dim(i,.28*touch(hypot(u-x,v-z)))})
    }else{
      const m=at(-.03,0),b0=at(-.29,-.20),b1=at(-.29,.20),s=at(.04,0)
      each(a,c,1,(u,v,i)=>{dim(i,.62*over(hypot(u-m[0],v-m[1]),.23,.25));dim(i,.36*touch(segment(u,v,b0,b1)));cover(2,i,hypot(u-s[0],v-s[1])-.21)})
    }
  }
  for(const {p:[a,c]} of letters)each(a,c,.9,(u,v,i)=>dim(i,.8*over(hypot(u-a,v-c),.22,.10)))
  yield
  // 曲線の長椅子、カウンター、戸棚、柱、壁、自立看板
  const rect=([a,b,c,e],u,v)=>hypot(max(a-u,0,u-b),max(c-v,0,v-e))
  const board=[[9.45,-10.73],[10.19,-11.07]]
  const large=(u,v,i)=>{
    const x=u-ball.c[0],z=v-ball.c[2],q=hypot(x,z),t=Math.atan2(z,x)*180/PI
    if(q>2.2&&q<4.4&&t>bench.from-6&&t<bench.to+6){
      const end=min(1,max(0,(min(t-bench.from,bench.to-t)+6)/12)),toe=bench.seat+.17-q
      dim(i,end*(.80*beside(toe,.62)+.16*min(1,max(0,(q-bench.seat+.05)/.12))))
    }
    dim(i,.40*beside(segment(u,v,counter.a,counter.b)-counter.r+.10,1))
    dim(i,.40*beside(rect(cabinet,u,v),1.86)*(1.2/(1.2+rect(cabinet,u,v))))
    for(const c of columns){const r=rect(c,u,v);dim(i,.62*beside(r,2.26)*(.32/(.32+r))+.14*touch(r))}
    for(const r of [u-room.u0,room.u1-u,v-room.v0])dim(i,.15*beside(max(0,r),1.6)+.10*touch(r))
    if(u>room.jamb)dim(i,.15*beside(max(0,room.v1-v),1.6))
    const r=segment(u,v,...board);dim(i,.50*beside(r,2)*(.5/(.5+r))+.30*touch(r))
  }
  // 1コマに詰め込まないよう、奥から8回に分ける。升の行の数が割り切れる数にして、同じ行を2度通らない
  for(let k=0;k<8;k++){const h=shadeArea[3]/8;each(room.u0+5,z0+h*(k+.5),6,large,z0+h*k,z0+h*(k+1));yield}
  const data=new Uint8Array(4*n*n),byte=q=>Math.round(255*min(1,max(0,q)))
  for(let i=0;i<n*n;i++){data[4*i]=byte(sky[i]);for(let k=0;k<3;k++)data[4*i+1+k]=byte(cast[k][i])}
  const t=new T.DataTexture(data,n,n)
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true
  return t
}
export function floorShade(mobile){const w=shadeSteps(mobile);let r;do r=w.next();while(!r.done);return r.value}
// 作る前と返した後に置く、影のない1点
export function noShade(){const t=new T.DataTexture(new Uint8Array([255,0,0,0]),1,1);t.needsUpdate=true;return t}
