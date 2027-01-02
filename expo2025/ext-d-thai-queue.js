// タイ館の入口の前。鏡の壁の足元の植え込み、列に並ぶ人のための白い角傘6本、黄色い点字の線。
// 位置は来場者の写真（リングの上から、掬茶。Wikimedia Commons）で、像、花壇、鏡の壁の角を目印にカメラの位置を解いて測った。誤差は約0.4m。
// 同じ物が、撮影者の違う写真（あばさーの昼、夜の写真、リングの上からの別の1枚）にも写る。
import * as T from './lib/three.module.min.js'
import {field} from './ext-d-grass-field.js'
import {tuft,within,near} from './ext-d-thai-yard.js'
import {parasols} from './ext-common-p-parasol.js'
const bed=[[-25.05,-277.2],[-24.25,-277.2],[-23.75,-290.8],[-26.25,-286.5],[-25.80,-285.95]]
const shades=[[-18.5,-278.3,.10],[-16.95,-280.7,.42],[-16.5,-283.0,.30],[-16.0,-285.6,.36],[-16.15,-288.3,.34],[-17.5,-290.9,.30]]
export function thaiQueue(scene,light,ground){
 const root=new T.Group();root.name='タイ館・入口の前の植え込みと傘';scene.add(root)
 const P=[],C=[],I=[],quad=(a,b,c,d,t)=>{const n=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)C.push(...t);I.push(n,n+1,n+2,n,n+2,n+3)}
 const H=.42,W=.15,wall=[.50,.50,.485],y0=ground(-24,-284)-.03
 // 打ち放しの縁。壁に付く側には付けない
 for(let i=0;i<3;i++){
  const a=bed[i],b=bed[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[u[1],-u[0]],k=Math.max(1,Math.round(l/2.4))
  const at=(s,w,y)=>[a[0]+u[0]*s-m[0]*w,y,a[1]+u[1]*s-m[1]*w]
  for(let j=0;j<k;j++){
   const s=j*l/k+.004,e=(j+1)*l/k-.004,q=.96+.07*((j*5+i*3)%4)/3,t=wall.map(v=>v*q)
   quad(at(s,0,y0),at(e,0,y0),at(e,0,H),at(s,0,H),t);quad(at(s,0,H),at(e,0,H),at(e,W,H),at(s,W,H),t.map(v=>v*1.05));quad(at(s,W,H),at(e,W,H),at(e,W,.25),at(s,W,.25),t)
   quad(at(s,0,y0),at(s,0,H),at(s,W,H),at(s,W,y0),t);quad(at(e,0,y0),at(e,W,y0),at(e,W,H),at(e,0,H),t)
  }
 }
 // 土
 {const n=P.length/3;for(const [x,z]of bed){P.push(x,.32,z);C.push(.150,.122,.098)}for(const t of T.ShapeUtils.triangulateShape(bed.map(p=>new T.Vector2(...p)),[])){const [p,q,r]=t.map(i=>bed[i]),f=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1]);I.push(n+t[0],n+t[f>0?1:2],n+t[f>0?2:1])}}
 // 黄色い点字の線。0.3m角の板に、線状の突起4本
 for(let z=-276.6,i=0;z>-291.5;z-=.30,i++){
  const x=-22.30-(z+276.6)*.030,y=ground(x,z)+.006,t=[.62,.47,.13].map(v=>v*(.95+.08*(i%3)/2))
  quad([x-.148,y,z],[x+.148,y,z],[x+.148,y,z-.294],[x-.148,y,z-.294],t)
  for(let k=0;k<4;k++){const c=x-.105+k*.07;quad([c-.011,y+.005,z-.012],[c+.011,y+.005,z-.012],[c+.011,y+.005,z-.282],[c-.011,y+.005,z-.282],t.map(v=>v*1.12))}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(g,m);o.name='タイ館・鏡の壁の足元の縁と点字の線';o.castShadow=o.receiveShadow=true;root.add(o)
 // 細い草が主で、所々に幅の広い葉
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const kinds=[0,1,2].map(l=>[tuft(611,64,.011,.55,[[.22,.33,.12],[.28,.38,.14],[.19,.29,.11]],undefined,l),tuft(613,30,.055,.62,[[.13,.29,.09],[.19,.36,.12],[.24,.40,.14]],undefined,l)])
 const items=[[],[]];let seed=70717;const r=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 for(let x=-26.3;x<-23.6;x+=.27)for(let z=-290.8;z<-277;z+=.27){
  const X=x+(r()-.5)*.22,Z=z+(r()-.5)*.22,q=r(),k=r(),a=r()*6.283
  if(!within(bed,X,Z)||near(bed,X,Z)<.17)continue
  const end=Z<-285.2,wide=end?q<.42:Math.sin(Z*.9+1.)>.80&&q<.7
  items[wide?1:0].push([X,Z,(wide?.62:.42)*(.8+.4*k),(wide?(end?.80:.52):.46)*(.8+.4*q),a])
 }
 const u=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),size=new T.Vector3()
 items.forEach((L,i)=>{if(L.length)field(root,'タイ館・鏡の壁の足元の'+['細い草','広い葉'][i],kinds.map(q=>q[i]),leaf,L,([x,z,w,h,a],t)=>t.compose(p.set(x,.31,z),u.setFromAxisAngle(up,a),size.set(w*1.7,h*1.5,w*1.7)),240)})
 parasols(root,light,'mast',shades.map(([x,z,a])=>[x,ground(x,z),z,a,.53,.90]),'タイ館・入口の前の白い傘')
}
