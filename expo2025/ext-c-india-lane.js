// インド館とウズベキスタン館の間の車路。舗装の色の境、両脇の縁石、インド館側の褐色の帯、低い柵、灯りの柱、低い壁。
// 位置: 360度実写537（会場の方位142度と158度の高精細の切り出し）で柱や縁の足元を読み、大阪市の2025年の空中写真の舗装の境に重ねて向きを合わせた。誤差は手前で約0.3m、奥で約1m。
// u は道に沿って南へのm、v はインド館側が負。u=0 はリング側の口の少し内側。
// 色: 手前は奥より明るい青灰色で、縁石は手前の舗装より明るく、帯は縁石の約半分の明るさ。360度実写537と空中写真の両方で同じ順と比。
// 同じ2種類の舗装の境は、来場者の写真 2025-07-16（撮影者 武田信徳）の館の南側にも写り、手前が明るい灰色、奥が暗い。
import * as T from './lib/three.module.min.js'
import {plainFloor} from './ext-c-uzbek-front.js'
import {workbench} from './facility-kit.js'
export const at=(u,v)=>[-189.5+u*.483-v*.876,-233+u*.876+v*.483]
export const near=[.405,.455,.525],kerb=[.590,.595,.610],band=[.437,.417,.433]
export const END=52.5
// 面 [角の並び(u,v), 色, 高さ]。手前の舗装の端は、リング側が扉の線、奥が色の境（少し斜め）。
export function faces(){
 return [[[[-2.3,.45],[-1.45,5.65],[20.1,5.65],[20,.45]],near,.016],
  [[[-1.6,-.42],[-2.3,.45],[END,.45],[END,-.42]],kerb,.020],
  [[[-1.4,5.65],[-1.3,5.95],[41,5.95],[41,5.65]],kerb,.020],
  [[[.2,-1.5],[-.6,-.42],[END,-.42],[END,-1.5]],band,.018]]
}
export const lamps=Array.from({length:8},(_,i)=>[5.8+i*6.67,-1]),height=3.6
// 太い柵（service-lanes.js）が終わる所から先は、1mおきの細い柱と上の1本だけ。
export const posts=Array.from({length:46},(_,i)=>[7+i,-.42]),fence=1.05
export const wall={v:-1.62,top:.95,ledge:.25,from:6.2}
export function indiaLane(scene,light,ground){
 const P=[],U=[],C=[],J=[]
 // 地面の起伏に沿うよう、長い面は約3mごとに分ける。
 for(const [q,tone,y]of faces()){
  const [a,b,c,d]=q,n=Math.max(1,Math.ceil((c[0]-b[0])/3)),mix=(s,t,k)=>s.map((v,i)=>v+(t[i]-v)*k),from=P.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<=2;j++){const [x,z]=at(...mix(mix(a,d,i/n),mix(b,c,i/n),j/2));P.push(x,ground(x,z)+y,z);U.push(11+x*.001,z);C.push(...tone)}
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){const k=from+i*3+j;for(const t of [[k,k+1,k+3],[k+1,k+4,k+3]]){const [p,r,s]=t.map(m=>[P[m*3],P[m*3+2]]),up=(r[1]-p[1])*(s[0]-p[0])-(r[0]-p[0])*(s[1]-p[1]);J.push(...(up>0?t:[t[0],t[2],t[1]]))}}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=plainFloor(light);m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-18
 const floor=new T.Mesh(g,m);floor.name='インド館の西の車路の舗装と縁石';scene.add(floor)
 const [X,Z]=at(27,-1),kit=workbench(scene,light,'インド館の西の低い柵と灯りの柱',X,Z,32,ground),black=0x23282b,pale=0xb9babd
 const stand=(u,v,h)=>{const [x,z]=at(u,v),y=ground(x,z);return [x,y+h,z]}
 for(const [u,v]of posts)kit.pipe(stand(u,v,0),stand(u,v,fence),.017,black,'普通',8)
 for(let i=1;i<posts.length;i++)kit.pipe(stand(...posts[i-1],fence),stand(...posts[i],fence),.008,black,'普通',6)
 kit.pipe(stand(6.1,-.36,fence),stand(...posts[0],fence),.008,black,'普通',6)
 for(const [u,v]of lamps){
  kit.pipe(stand(u,v,0),stand(u,v,height),.04,black,'普通',10)
  kit.pipe(stand(u,v,0),stand(u,v,.02),.13,black,'普通',12)
  // 花びらを照らす投光器が3台、館の側へ向く。
  for(const h of [.08,.36,.64])kit.pipe(stand(u,v-.05,height-h),stand(u,v-.27,height-h-.07),.055,black,'普通',12)
 }
 const low=[at(wall.from,wall.v),at(END,wall.v)],step=[at(wall.from,wall.v+.13),at(END,wall.v+.13)]
 for(let i=0;i<16;i++){
  const cut=(l,k)=>l[0].map((p,j)=>p+(l[1][j]-p)*k),a=cut(low,i/16),b=cut(low,(i+1)/16),y=ground(...a)
  kit.strip(a,b,y,y+wall.top,.10,pale,'普通',true);kit.strip(cut(step,i/16),cut(step,(i+1)/16),y,y+wall.ledge,.16,0xc9cacb)
 }
 return kit.end()
}
