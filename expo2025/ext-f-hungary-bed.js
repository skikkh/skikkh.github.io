// ハンガリー館の東の坂道の脇の植え床。協会の861では、濃い灰緑の縁の壁が前の角の約13cmから奥の約55cmへ坂道に沿って高くなり、土も同じ高さで続く。
// 壁の外と舗装の間は、幅約0.85mの低い草の帯。861の立ち位置は、白い膜の柱3本、誘導ブロック、床の境から解き直した（検査/立ち位置861.py）。
// 壁の奥の端の先に見える短い濃い塊は、何か読めないので作っていない。
import * as T from './lib/three.module.min.js'
import {eastRise} from './hungary-posts.js'
// [X,Z,縁の上の高さ]。坂道の側から前の角を回り、奥で坂道へ戻る。
export const bedWall=[
 [-136.86,28.05,.15],[-137.04,28.82,.15],[-137.33,30.13,.15],[-137.535,31.096,.15],[-137.556,31.383,.15],[-137.522,31.606,.15],[-137.475,31.726,.15],[-137.387,31.805,.15],[-137.263,31.84,.15],
 [-136.1,31.93,.15],[-135.94,31.3,.19],[-135.78,30.5,.27],[-135.63,29.7,.36],[-135.55,28.9,.43],[-135.47,27.9,.50],[-135.40,26.9,.54],[-135.28,24.2,.55],[-136.42,24.3,.55]]
const end=24.2
const at=(rows,z)=>{for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];if((z<=a[0]&&z>=b[0])){const t=(a[0]-z)/(a[0]-b[0]||1);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}}}
// 西の辺 [Z,X,土の高さ]: 手前は縁、奥は坂道の床の端。東の辺は壁、壁の先は帯の外の線まで下る斜面。
const west=[[31.8,-137.4,.1],[31.38,-137.54,.1],[30.13,-137.32,.1],[28.99,-137.08,.11],...eastRise.slice(1).map(([a,b,c,d,h])=>[d,c,h+.087])].filter(p=>p[0]>18.6)
const east=[[31.93,-136.12,.1],[31.3,-135.97,.14],[30.5,-135.81,.22],[29.7,-135.66,.31],[28.9,-135.58,.38],[27.9,-135.5,.45],[26.9,-135.43,.49],[end,-135.31,.50]]
const slope=[[end,-134.44,.05],[19.3,-134.27,.05],[18.6,-134.9,.05]]
const span=z=>{const w=at(west,z),e=at(z>=end?east:slope,z);return w&&e&&[w,e]}
// 土の高さ。植え床の外（帯と舗装）は undefined、縁の上とすぐ外（株を置かない所）は null。
export function bedSoil(x,z){
 const s=span(z);if(!s)return
 const [[a,p],[b,q]]=s,t=(x-a)/(b-a)
 if(z>end-.15&&x>b-.06&&x<b+.17)return null
 if(t>=0&&t<=1)return p+(q-p)*t
}
// 壁の外の低い帯の株。縁と舗装のきわまで、0.19m間隔で詰めて植える。
export function bandRows(rim,inside,ground,rand){
 const rows=[]
 for(let z=18.8;z<32;z+=.19)for(let x=-136.6;x<-134;x+=.19){
  const X=x+(rand()-.5)*.14,Z=z+(rand()-.5)*.14
  if(![[-.05,0],[.05,0],[0,-.05],[0,.05]].every(([a,b])=>inside(X+a,Z+b,rim))||bedSoil(X,Z)!==undefined)continue
  const h=.24+.12*rand();rows.push([X,ground(X,Z)+.01,Z,h*.66,h,rand()*6.283,.9+.26*rand(),.98+.14*rand()])}
 return rows
}
export function hungaryBed(scene,light,ground){
 const P=[],C=[],I=[],base=ground(-136,29)
 const put=(x,y,z,c,q=1)=>{P.push(x,y+base,z);C.push(c[0]*q,c[1]*q,c[2]*q);return P.length/3-1}
 const steel=[.046,.052,.046],soil=[.143,.122,.107],n=bedWall.length
 // 縁。断面は banks.js の低い縁と同じ（厚さ6.6cm、角に丸み）。
 const side=j=>{const a=bedWall[j],b=bedWall[j+1],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v);return [-v/l,u/l]}
 const first=P.length/3
 bedWall.forEach(([x,z,h],i)=>{
  const a=side(Math.max(0,i-1)),b=side(Math.min(n-2,i)),k=1/(1+a[0]*b[0]+a[1]*b[1]),u=(a[0]+b[0])*k,v=(a[1]+b[1])*k
  for(const [d,y,q]of[[0,-.014,.52],[0,h-.009,1],[.009,h,1.31],[.061,h,1.19],[.066,h-.01,.82],[.066,-.014,.55]])put(x+d*u,y,z+d*v,steel,q)
 })
 for(let i=0;i<n-1;i++)for(let k=0;k<5;k++){const a=first+i*6+k,b=a+6;I.push(a,a+1,b,b,a+1,b+1)}
 for(const j of[first,first+(n-1)*6])I.push(j,j+1,j+4,j,j+4,j+5,j+1,j+2,j+3,j+1,j+3,j+4)
 // 土。奥行き約0.5mごとの横の帯。壁の端で二つに分ける。
 for(const [from,to]of[[31.79,end],[end-.001,18.75]]){
  const m=Math.ceil((from-to)/.5);let last
  for(let i=0;i<=m;i++){
   const [w,e]=span(from+(to-from)*i/m),z=from+(to-from)*i/m,row=[0,.33,.67,1].map(t=>put(w[0]+(e[0]-w[0])*t,w[1]+(e[1]-w[1])*t,z,soil,.9+.2*((i*7+t*9)%3)/3))
   if(last)for(let k=0;k<3;k++)I.push(last[k],last[k+1],row[k],row[k],last[k+1],row[k+1])
   last=row}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
 const m=light.material(5,null,[1,1,1],true);m.side=T.DoubleSide
 const mesh=new T.Mesh(g,m);mesh.name='ハンガリー館の東の植え床の縁と土';scene.add(mesh);return mesh
}
