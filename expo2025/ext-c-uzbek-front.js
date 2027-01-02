// ウズベキスタン館（C18、36群）の正面の外まわり。床、館名の低い塀、入口の坂の手すり。
// 低い塀: 街の小物をまとめた元の形の中に、ぼやけた土色の箱が一回り大きく残り、煉瓦の周りにはみ出していた。
//  その箱を抜き、1階平面図の位置と縦断面図の高さで、離れても見える煉瓦の塀に置き換える。二つの壁が同じ煉瓦で、笠も煉瓦なのは、
//  360度実写541と読売テレビの動画（2025年10月6日10時ごろ、536〜539秒）の両方で見える。
// 床: 元は青みの灰色で、リングとの境に実物に無い橙色の帯があった。実物は壁の足元からリングの縁まで一続きの土色。
//  赤:緑:青は、360度実写539 1.10:1:.96、541 1.08:1:.95、動画539秒 1.06:1:.92（日なた）、写真 7月16日 1.18:1:.71、8月5日 1.08:1:.79。形は大阪市の2025年の空中写真（誤差0.5〜1m）。
//  リング寄りの一段濃い継ぎ足しの帯は、360度実写539・540・541の3地点から逆算した（誤差約1m）。
// 手すり: 360度実写539の画素から、柱の間隔約1.2m、坂の面から約0.8m。色は館の金具と同じ灰色のまま。
import {road} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {workbench} from './facility-kit.js'
import {frame,fromFront,apronLevel,APRON} from './hall-c18-plan.js'
import {brickPaint} from './ext-c-uzbek-brick.js'
export const at=(t,d)=>{const [u,v]=fromFront(t,d);return [frame.X0+u*frame.C+v*frame.S,frame.Z0+u*frame.S-v*frame.C]}
const world=([u,v])=>[frame.X0+u*frame.C+v*frame.S,frame.Z0+u*frame.S-v*frame.C]
// 館名の塀の四隅（館の図面座標）と高さ。近づいたときの塀より6mmだけ外に置き、同じ面のちらつきを防ぐ。
export const plate={ring:[[-3.09,0],[-2.67,0],[8.79,13.6],[8.46,13.86]],top:2.636,out:.006}
export const RING=302.6,seam=300.4,gap=[16.2,18.3],ground0=[.515,.495,.475],patch=.955
export function plateRing(grow=plate.out){
 const P=plate.ring.map(world),c=[0,1].map(i=>P.reduce((s,p)=>s+p[i]/4,0)),out=[]
 for(let i=0;i<4;i++){
  const line=j=>{const a=P[j%4],b=P[(j+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if(n[0]*(a[0]-c[0])+n[1]*(a[1]-c[1])<0)n=[-n[0],-n[1]];return [n,n[0]*a[0]+n[1]*a[1]+grow]}
  const [m,p]=line(i+3),[n,q]=line(i),k=m[0]*n[1]-m[1]*n[0];out.push([(p*n[1]-q*m[1])/k,(m[0]*q-n[0]*p)/k])
 }
 return out
}
// 元の土色の箱だけを、位置と高さで選んで抜く。
export function dropOld(scene){
 const src=scene.children.find(m=>m.userData.group===103),g=src?.geometry;if(!g?.index?.array||!g.attributes.position.array)return 0
 const p=g.attributes.position,I=g.index,R=plateRing(.55);let n=0
 const inside=i=>{const x=p.getX(i),z=p.getZ(i);if(p.getY(i)>3||x<-226||x>-208||z<-214||z>-194)return false
  return R.every((a,k)=>{const b=R[(k+1)%4],s=v=>Math.sign((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]));return s([x,z])===s(R[(k+2)%4])})}
 for(let k=0;k<I.count;k+=3){const [a,b,c]=[I.getX(k),I.getX(k+1),I.getX(k+2)];if(a!==b&&inside(a)&&inside(b)&&inside(c)){I.setX(k+1,a);I.setX(k+2,a);n++}}
 if(n)I.needsUpdate=true
 return n
}
export function floorRings(){
 const arc=(a,b,r)=>{const f=p=>Math.atan2(p[1],p[0]),s=f(a),e=f(b);return Array.from({length:25},(_,i)=>{const q=s+(e-s)*i/24;return [r*Math.cos(q),r*Math.sin(q)]})}
 const south=[-231,-195.4],north=[-191.4,-234.6],wall=[at(-1.2,-.02),at(38.78,-.02)]
 const main=[...wall,...arc(north,south,RING)],cut=(t0,t1)=>{const a=at(t0,-6),b=at(t1,-6);return [...arc(a,b,seam),...arc(b,a,RING)]}
 return [[main,ground0,.012],[cut(gap[1],36),ground0.map(v=>v*patch),.022],[cut(2,gap[0]),ground0.map(v=>v*patch),.022]]
}
// 目地の無い、骨材の見える床。
export function plainFloor(light,sink=0){
 const m=road(accessMaterials(light).pavement,0,0,1,sink)
 return m
}
function floors(scene,light,ground){
 const P=[],U=[],C=[],J=[]
 for(const [ring,tone,y]of [...floorRings(),...westRings()]){
  const from=P.length/3;for(const [x,z]of ring){P.push(x,ground(x,z)+y,z);C.push(...tone);U.push(11+x*.001,z)}
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1]);J.push(from+a,...(up>0?[from+b,from+c]:[from+c,from+b]))
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J)
 g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3))
 const m=plainFloor(light)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const floor=new T.Mesh(g,m);floor.name='ウズベキスタン館の前の土色の床';scene.add(floor)
}
// 西側（館の図面の v=0 の壁）。扉6か所、換気口、縁石の濃い石の位置は、壁の四隅などの点で立ち位置を解いた
// リング上からの写真（2025-07-16、撮影者 武田信徳）から。写真 2025-08-05（撮影者 Beixepo）にも扉、銘板、砂色の歩道が写る。
// u は南西の角から東へのm。扉は煉瓦と同じ面で、縁の細い線と上の水切り、取手だけが見える。
export const west={doors:[[2.38,3.40],[8.42,10.0,9.2],[15.28,16.31],[25.50,26.62],[36.80,37.84],[41.30,42.35]],top:2.02,vent:[32.40,33.20,1.88,2.34],
 walk:[-1.65,-2.40],stone:.5814,dark:29.57,every:4.07}
const sandTone=[.605,.592,.545],stoneTone=[.590,.595,.610]
export function westRings(){
 const [a,b]=west.walk,w=(u,v)=>world([u,v]),R=[]
 const box=(u0,u1,v0,v1,c,y)=>R.push([[w(u0,v0),w(u1,v0),w(u1,v1),w(u0,v1)],c,y])
 R.push([[at(-1.2,-.02),w(0,-.02),w(3.40,-.02),w(3.40,a),w(-4.03,a)],ground0,.014])
 // 扉の前は、前の床と同じ土色。ほかは砂色。
 let u=3.40;for(const [p,q]of west.doors.slice(1)){box(u,p-.05,-.02,a,sandTone,.014);box(p-.05,q+.05,-.02,a,ground0,.014);u=q+.05}
 box(u,44.24,-.02,a,sandTone,.014)
 // 縁石。約0.58mの石が並び、7枚に1枚が濃い。
 const n0=Math.ceil((-5.6-west.dark)/west.stone),n1=Math.floor((44.2-west.dark)/west.stone)
 for(let k=n0;k<n1;k++){const s=west.dark+k*west.stone,t=((k%7)+7)%7?1.02-.035*(((k*5)%3+3)%3):.62;box(s-west.stone/2+.004,s+west.stone/2-.004,a-.004,b,stoneTone.map(v=>v*t),.016)}
 return R
}
function westSide(scene,light,ground){
 const [x,z]=world([22,-.1]),kit=workbench(scene,light,'ウズベキスタン館の西側の扉と設備',x,z,24,ground),turn=Math.atan2(frame.S,frame.C),dark=0x4a4238,steel=0x9a9c9c
 const put=(u,v,y,w,h,d,c)=>{const [p,q]=world([u,v]);kit.box(p,y,q,w,h,d,turn,c,'普通')}
 for(const [p,q,mid]of west.doors){
  const top=west.top
  for(const u of mid?[p,mid,q]:[p,q])put(u,-.001,top/2+.01,.010,top,.012,dark)
  put((p+q)/2,-.001,.03,q-p,.022,.014,dark)
  put((p+q)/2,-.022,top+.035,q-p+.12,.026,.05,steel)
  const h=mid?mid-.07:p+.07;put(h,-.012,.90,.035,.15,.03,dark)
 }
 {const [p,q,y0,y1]=west.vent,n=6,s=(y1-y0)/n;put((p+q)/2,-.002,(y0+y1)/2,q-p,y1-y0,.012,0x24211d);for(let i=0;i<n;i++)put((p+q)/2,-.012,y0+(i+.5)*s,q-p,s*.42,.03,0xb9a98a)}
 // 白い箱が2つ並ぶ非常用の設備。形は 2025-07-16 の写真1枚から。銘の字は文字の担当。
 put(30.45,-1.14,.06,2.10,.12,.72,0xb4b4b0)
 put(30.20,-1.12,.92,.55,1.60,.42,0xe6e3da);put(30.20,-1.12,1.735,.60,.03,.47,0xe6e3da);put(30.80,-1.12,.67,.36,1.10,.36,0xe6e3da);put(30.80,-1.12,1.235,.40,.03,.40,0xe6e3da)
 put(30.20,-1.12,1.785,.10,.07,.08,0xc23a30);put(30.20,-1.345,1.48,.08,.08,.03,0xc23a30)
 {const p=(u,y,v)=>{const [a,b]=world([u,v]);return [a,y,b]};kit.pipe(p(29.72,.10,-1.2),p(29.72,.85,-1.2),.045,steel,'普通',10);kit.pipe(p(29.72,.85,-1.2),p(29.93,.85,-1.2),.045,steel,'普通',10)}
 // 正面の壁の、角に近い銘板。2枚の写真で黄みの真鍮色。
 {const [a,b]=at(1.30,-.012),[p,q]=at(0,0),[r,s]=at(1,0);kit.box(a,1.42,b,.45,.48,.016,Math.atan2(s-q,r-p),0xaa9869,'普通')}
 return kit.end()
}
export function uzbekFront(scene,light,ground){
 dropOld(scene)
 floors(scene,light,ground);westSide(scene,light,ground)
 const R=plateRing(),P=[],quad=(a,b,c,d)=>P.push(...a,...b,...c,...a,...c,...d),top=plate.top
 for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4];quad([a[0],-.03,a[1]],[b[0],-.03,b[1]],[b[0],top,b[1]],[a[0],top,a[1]])}
 quad(...R.map(p=>[p[0],top,p[1]]))
 const g=new T.BufferGeometry(),n=P.length/3;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n).fill(17),1))
 const m=brickPaint(light);m.side=T.DoubleSide
 const wall=new T.Mesh(g,m);wall.name='ウズベキスタン館の館名の塀';wall.userData.group=36;scene.add(wall)
 // 坂の外の縁の手すり。上の握り棒と、間の細い棒2本。
 const [x,z]=at(27,-1.8),kit=workbench(scene,light,'ウズベキスタン館の坂の手すり',x,z,8,ground),metal=0x9a9ca4
 const spots=Array.from({length:8},(_,i)=>22.6+i*1.2),p=(t,h)=>{const [a,b]=at(t,-(APRON-.07));return [a,apronLevel(t)+h,b]}
 for(const t of spots)kit.pipe(p(t,0),p(t,.8),.019,metal,'普通',10)
 for(const [h,r]of [[.8,.021],[.54,.008],[.28,.008]]){const L=[spots[0],27.13,spots.at(-1)];for(let i=1;i<L.length;i++)kit.pipe(p(L[i-1],h),p(L[i],h),r,metal,'普通',10)}
 return kit.end()
}
