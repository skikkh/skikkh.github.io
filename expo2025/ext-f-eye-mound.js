// 団体休憩所の前の「目玉の遊具」。
// 根拠: 協会の360度実写 861・862 に写る輪郭35点から解いた形（実写とのずれは中央値で約3画素）と、大阪市の2025年の空中写真。
// 赤は、360度実写と空中写真の両方で緑と青の成分がほぼ等しい（前の値は青へ寄り、桃色に見えた）。
// 頂上は1.08m。斜面はほぼまっすぐで、裾の外側だけ薄く広がる。白目と瞳は、赤い山の中心より通りの側へ寄る。
// 瞳の中に写る小さな明るい青は、資料が1種類で形も決められないため作らない。
import * as T from './lib/three.module.min.js'
export const eyeSpot={x:-100.17,z:36.897,angle:9.7,mat:[6.527,4.505],red:[4.692,2.51]}
const white=[1.956,1.144,0,.524],pupil=[1.075,.613,-.024,.172],knee=.88,top=1.076,kneeY=.134,power=2.264
export const eyeHeight=(u,w)=>{const r=Math.hypot(u/eyeSpot.red[0],w/eyeSpot.red[1])
 return r<knee?kneeY+(top-kneeY)*(1-(r/knee)**power):.021+(kneeY-.021)*Math.max(0,1-r)/(1-knee)}
export function eyeMound(){
 const P=[],C=[],N=[],J=[],n=80
 const tint={sea:[0,125,213],red:[209,48,56],white:[243,243,235],iris:[0,115,217]}
 const [A,B]=eyeSpot.red,at=([a,b,u,w],t)=>[u+a*Math.cos(t),w+b*Math.sin(t)]
 const slope=(u,w)=>{const e=.02,x=(eyeHeight(u-e,w)-eyeHeight(u+e,w))/(2*e),z=(eyeHeight(u,w-e)-eyeHeight(u,w+e))/(2*e),l=Math.hypot(x,1,z);return [x/l,1/l,z/l]}
 // 2本の輪の間を張る。steps は内側の輪からの割合。
 const band=(inner,outer,steps,color,flat)=>{const k=P.length/3
  for(const s of steps)for(let i=0;i<=n;i++){const t=i/n*2*Math.PI,[a,b]=at(inner,t),[c,d]=at(outer,t),u=a+(c-a)*s,w=b+(d-b)*s
   P.push(u,flat?flat(s):eyeHeight(u,w),w);N.push(...flat?[0,1,0]:slope(u,w));C.push(...color)}
  for(let r=0;r<steps.length-1;r++)for(let i=0;i<n;i++){const a=k+r*(n+1)+i,b=a+n+1;if(r||inner[0])J.push(a,a+1,b);J.push(a+1,b+1,b)}}
 const ring=r=>[A*r,B*r,0,0]
 band([0,0,pupil[2],pupil[3]],pupil,[0,.5,1],tint.iris)
 band(pupil,white,[0,.34,.67,1],tint.white)
 band(white,ring(knee),[0,.25,.5,.75,1],tint.red)
 band(ring(knee),ring(1),[0,.12,1],tint.red)
 band(ring(1),[...eyeSpot.mat,0,0],[0,.997,1],tint.sea,s=>s===1?0:.021)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3))
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),3,true));g.setIndex(J)
 return g
}
