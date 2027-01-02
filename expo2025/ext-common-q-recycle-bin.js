// 自動販売機の横の回収箱。三角屋根の蓋、灰色の半円筒の投入口、緑と黄の札、内袋の端。
// 形と寸法は協会の実写282番（約4m、正面）、311番（約6m、真横）、870番（3台）。札の字は読めないので描かず、色の面と矢印の印だけ。
// 原点は床の上、胴の真ん中。正面は +z。
import * as T from './lib/three.module.min.js'
const pi=Math.PI,flat=p=>new T.ShapeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))))
const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/n),y+r*Math.sin(a+(b-a)*i/n)])
const pill=(x0,x1,y0,y1,r)=>[...arc(x1-r,y1-r,r,0,pi/2,4),...arc(x0+r,y1-r,r,pi/2,pi,4),...arc(x0+r,y0+r,r,pi,1.5*pi,4),...arc(x1-r,y0+r,r,1.5*pi,2*pi,4)]
export const size={w:.39,d:.46,rim:.715,h:.955}
// 輪を下から上へつなぐ。輪は [x,y,z] の列で、上から見て反時計回り（x→-z の向き）
function loft(rings,cap=true){
  const p=[],tri=(a,b,c)=>p.push(...a,...b,...c)
  for(let i=0;i+1<rings.length;i++){const A=rings[i],B=rings[i+1],n=A.length;for(let j=0;j<n;j++){const k=(j+1)%n;tri(A[j],A[k],B[k]);tri(A[j],B[k],B[j])}}
  if(cap){const R=rings[rings.length-1];for(let j=1;j+1<R.length;j++)tri(R[0],R[j],R[j+1])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
}
const ring=(w,d,y,r)=>pill(-w/2,w/2,-d/2,d/2,r).map(([x,z])=>[x,y,-z])
const F0=[.715,.226],F1=[.955,.08],L=Math.hypot(F1[0]-F0[0],F1[1]-F0[1]),lean=-Math.atan2(F0[1]-F1[1],F1[0]-F0[0])
export function recycleBin(k){
  const {part,box}=k,BODY=0xdedcda,LID=0xe4e4e1,GREY=0xb7bac0
  // 胴。下がすぼまり、縦の角は丸い
  part(loft([ring(.29,.355,.004,.03),ring(.3,.366,.05,.03),ring(.352,.428,.66,.035)]),BODY,0,0,0,1,1,1,0,.16)
  // 内袋の端。蓋の縁の下から少しはみ出し、下の端が波打つ
  const bag=(e,y0,a)=>ring(.352+e,.428+e,0,.04).map(([x,,z],i)=>[x,y0+a*Math.sin(i*.95)+a*.5*Math.sin(i*.55+1),z])
  part(loft([bag(-.001,.548,.018),bag(.02,.6,.008),bag(.016,.662,0)],false),0xdfe0e1,0,0,0,1,1,1,0,.45)
  // 蓋の縁と三角屋根
  part(loft([ring(.382,.452,.658,.03),ring(size.w,size.d,.668,.03),ring(size.w,size.d,.706,.03),ring(.374,.45,.716,.03)]),LID,0,0,0,1,1,1,0,.2)
  const A=[[-.183,.715,.226],[.183,.715,.226],[.183,.715,-.222],[-.183,.715,-.222]],B=[[-.152,.955,.08],[.152,.955,.08],[.166,.834,-.206],[-.166,.834,-.206]]
  part(loft([A,B]),LID,0,0,0,1,1,1,0,.2)
  // 前の斜面の上に置く。s=斜面の下の縁からの長さ
  const c=Math.cos(lean),n=-Math.sin(lean),at=(s,e)=>[F0[0]+s*c+e*n,F0[1]-s*n+e*c]
  const on=(p,col,e,gl=.3)=>{const [y,z]=at(0,e*2);part(flat(p),col,0,y,z,1,1,1,0,gl,lean)}
  // 真ん中の継ぎ目
  on([[-.012,.0],[-.009,.0],[-.009,L],[-.012,L]],0xa9a7a1,.0012)
  // 投入口。半円筒の下の端が黒い口で、その下は浅いくぼみの板
  const X=-.087,r=.056
  on(pill(X-.062,X+.062,.008,.15,.008),0xc6c9ce,.0014);on(pill(X-.05,X+.05,.02,.13,.006),0xa5a9b0,.0024)
  const s0=.118,s1=L+.022,[ym,zm]=at((s0+s1)/2,.006)
  part(new T.CylinderGeometry(r,r,s1-s0,20),GREY,X,ym,zm,1,1,1,0,.4,lean)
  const [yb,zb]=at(s0-.0008,.006);part(new T.CylinderGeometry(r*.86,r*.86,.001,20),0x17181a,X,yb,zb,1,1,1,0,.1,lean)
  // 札。上が緑、下が黄。白い行は字の代わりではなく付けない
  const Y=.076;on(pill(Y-.053,Y+.053,.028,.25,.008),0xd9e86a,.0014);on(pill(Y-.053,Y+.053,.028,.098,.008),0xf2df45,.0022);on(pill(Y-.047,Y+.047,.1,.244,.007),0x2f9a68,.003)
  // 三本の矢印の輪
  for(let i=0;i<3;i++){const t=pi/2+i*2*pi/3,q=a=>rr=>[Y+rr*Math.cos(a),.063+rr*Math.sin(a)],a=q(t-.75),b=q(t+.35),h=q(t+.95);on([a(.027),b(.027),b(.033),h(.021),b(.01),b(.016),a(.016)].reverse(),0x5fae55,.003)}
}
