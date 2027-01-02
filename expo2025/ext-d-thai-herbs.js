// タイ館の東の通路沿いの細長い植え込み3つ。元の3Dには無く、床だけだった。
// 位置と広がりは大阪市の2025年の空中写真、形と色はTECTURE MAG（テクチャーマガジン、2025-06-11、晴れの昼、大屋根リングの上から）と空中写真の両方。
// 高さはリングの上の視点から割り出した推定。Z -238 より南の小さな飾りは、色の点しか読めないので置かない。
import * as T from './lib/three.module.min.js'
import {field} from './ext-d-grass-field.js'
import {tuft} from './ext-d-thai-yard.js'
// 外周（X,Z）。北、中、南。西側は通路、東側は柱の並ぶ縁。
const beds=[
 [[1.40,-265.4],[1.38,-262],[1.28,-256],[1.10,-250],[.88,-244],[.62,-238.6],[-.70,-237.0],[-1.75,-236.7],[-2.62,-238.2],[-2.62,-263.2],[-2.05,-264.6],[-.60,-265.4]],
 [[-.20,-235.9],[-.35,-231],[-.55,-226],[-.82,-220.9],[-2.72,-220.5],[-2.72,-233.2],[-1.70,-235.2]],
 [[-1.42,-218.8],[-1.62,-213],[-2.10,-205.4],[-3.15,-205.2],[-3.02,-212],[-2.90,-217.8]]
]
const soil=[.36,.295,.225],curb=[.74,.64,.56],blue=[.045,.10,.36],sky=[.27,.48,.78],lime=[.42,.63,.07],orange=[.83,.30,.055],amber=[.86,.47,.09],cream=[.80,.76,.62],white=[.80,.80,.79],wood=[.50,.35,.19],post=[.14,.14,.15]
const inside=(R,x,z)=>{let c=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[d,e]=R[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
const edge=(R,x,z)=>Math.min(...R.map(([a,b],i)=>{const [c,d]=R[(i+1)%R.length],k=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));return Math.hypot(x-a-k*(c-a),z-b-k*(d-b))}))
const rand=n=>()=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296}
function pile(){
 const P=[],N=[],C=[],I=[],m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0)
 const add=(g,c,mat,tone)=>{const p=g.attributes.position,n=g.attributes.normal,k=P.length/3;nm.getNormalMatrix(mat);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mat);P.push(v.x,v.y,v.z);const t=tone?tone(p.getX(i),p.getY(i),p.getZ(i)):1;v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c[0]*t,c[1]*t,c[2]*t)}for(const i of g.index.array)I.push(k+i);g.dispose()}
 return {P,N,C,I,add,
  // 両端を結ぶ回転体。rows=[[半径,0〜1の位置],…]
  spin(a,b,rows,c,sides=20,tone){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length();q.setFromUnitVectors(Y,d.normalize());m.compose(A,q,new T.Vector3(1,1,1));add(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h*L)),sides),c,m,tone)},
  ball(x,y,z,rx,ry,rz,c,tone,w=24,h=16){m.compose(new T.Vector3(x,y,z),q.identity(),new T.Vector3(rx,ry,rz));add(new T.SphereGeometry(1,w,h),c,m,tone)},
  box(x,y,z,w,h,d,c,turn=0){m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(Y,turn),new T.Vector3(1,1,1));add(new T.BoxGeometry(w,h,d),c,m)},
  tube(points,r,c){m.identity();add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*5,r,8),c,m)},
  mesh(name,mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);const o=new T.Mesh(g,mat);o.name=name;o.castShadow=o.receiveShadow=true;return o}}
}
export function thaiHerbs(scene,light,ground){
 const root=new T.Group();root.name='タイ館の東の植え込み';scene.add(root)
 const k=pile(),top=(x,z)=>ground(x,z)+.13
 // 土と、淡い桃灰の低い縁石
 for(const R of beds){
  const tri=T.ShapeUtils.triangulateShape(R.map(p=>new T.Vector2(...p)),[]),n=k.P.length/3
  for(const [x,z]of R){k.P.push(x,top(x,z),z);k.N.push(0,1,0);k.C.push(...soil)}
  for(const [a,b,c]of tri){const [p,q,r]=[R[a],R[b],R[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0;k.I.push(n+a,n+(up?b:c),n+(up?c:b))}
  R.forEach(([x,z],i)=>{const [u,w]=R[(i+1)%R.length],L=Math.hypot(u-x,w-z),m=Math.max(1,Math.round(L/2));for(let j=0;j<m;j++){const a=x+(u-x)*(j+.5)/m,b=z+(w-z)*(j+.5)/m;k.box(a,ground(a,b)+.08,b,.14,.20,L/m-.008,curb,Math.atan2(u-x,w-z))}})
 }
 // 東の縁の木の柱（約5m）と、通路側の細い杭
 for(const [x,z]of[[1.30,-257.6],[1.12,-250.7],[.92,-245.3],[.70,-240.4],[-.18,-235.1],[-.36,-230.7],[-.55,-225.3],[-.75,-221.2]])k.spin([x,ground(x,z)-.05,z],[x,ground(x,z)+5,z],[[0,0],[.085,0],[.075,1],[0,1]],wood,12)
 for(let z=-262.6;z<-238;z+=2.05)k.box(-2.5,ground(-2.5,z)+.46,z,.035,.92,.035,post)
 for(let z=-232.6;z<-221;z+=2.05)k.box(-2.6,ground(-2.6,z)+.46,z,.035,.92,.035,post)
 const g=top(-1,-255),leg=(x,z,h)=>k.spin([x,g-.05,z],[x,g+h,z],[[0,0],[.03,0],[.03,1],[0,1]],white,8)
 // 青い編み目の胴。白い二本の脚で立ち、前へ青い羽根と淡い水色の皿が広がる
 const weave=(x,y,z)=>.80+.32*(Math.abs(Math.sin(Math.atan2(z,x)*12+y*14))>.45?1:0)
 leg(-.35,-261.3,.62);leg(-.72,-261.5,.62)
 k.ball(-.50,g+1.05,-261.3,.55,.52,.78,blue,weave,48,24)
 for(const [x,z,h,r]of[[-.95,-262.0,.92,.30],[-1.18,-262.35,.76,.27],[-1.42,-262.1,.66,.24],[-1.30,-261.7,.86,.25]])k.ball(x,g+h,z,r,r*.8,r*1.15,blue.map(v=>v*1.25),weave,20,12)
 k.spin([-1.85,g+.50,-262.5],[-1.85,g+.57,-262.5],[[0,0],[.42,0],[.46,.6],[.42,1],[0,1]],sky,28);leg(-1.85,-262.5,.5)
 // 橙と黄緑の円筒を重ねた物、足元の丸い実
 k.spin([-.62,g+.95,-259.2],[-.62,g+1.45,-259.2],[[0,0],[.25,.02],[.28,.5],[.25,.98],[0,1]],amber,24);k.spin([-.62,g+1.45,-259.2],[-.62,g+1.98,-259.2],[[0,0],[.23,.02],[.25,.5],[.22,.98],[0,1]],lime,24);leg(-.62,-259.2,.96)
 k.ball(-.10,g+1.05,-259.0,.26,.24,.26,lime);leg(-.10,-259,.85)
 const gourd=(x,z,r,c)=>k.ball(x,g+r*.72,z,r,r*.74,r,c,(a,b,d)=>.86+.18*Math.abs(Math.cos(Math.atan2(d,a)*6)),36,14)
 gourd(-1.45,-258.6,.42,orange);gourd(-1.90,-259.2,.38,cream);gourd(-1.80,-260.0,.30,lime)
 // 黄緑と白の長い実。白い杭の上に斜めに載る
 const pod=(a,b,r,c)=>k.spin(a,b,[[0,0],[r*.45,.06],[r*.82,.2],[r,.42],[r*.88,.66],[r*.52,.88],[0,1]],c,24)
 pod([.78,g+2.0,-255.6],[-.42,g+1.22,-257.0],.30,lime);for(const [x,z,h]of[[.45,-256.0,1.55],[.15,-256.35,1.35],[-.1,-256.6,1.2]])leg(x,z,h)
 pod([1.0,g+2.7,-250.2],[-.62,g+1.35,-251.9],.34,white);for(const [x,z,h]of[[.55,-250.7,2.0],[-.2,-251.45,1.5]])leg(x,z,h)
 // 白い円い鉢と中の土
 k.spin([-.35,g-.03,-254.2],[-.35,g+.42,-254.2],[[0,0],[1.02,0],[1.10,1],[1.02,1],[1.0,.82],[0,.82]],white,40)
 // 橙の塊。根生姜のように節がいくつも立つ
 const r=rand(7717);for(let i=0;i<13;i++){const x=-1.1+(r()-.5)*1.0,z=-246.2+(r()-.5)*2.2,h=.7+r()*1.15,w=.17+.10*r();k.spin([x,g+.35,z],[x+(r()-.5)*.2,g+h+.25,z+(r()-.5)*.2],[[0,0],[w*.8,.05],[w,.3],[w*.85,.55],[w*1.05,.8],[w*.6,.96],[0,1]],orange,14)}
 for(const [x,z]of[[-1.4,-246.9],[-.8,-245.4],[-1.0,-246.4]])leg(x,z,.45)
 // 青い帯の輪と緑の丸い塊、その先の橙と黄緑
 k.tube([[-.5,g,-242.2],[-.35,g+1.3,-242],[-.8,g+2.1,-241.6],[-1.35,g+1.5,-241.2],[-1.2,g+.5,-241],[-.8,g,-240.9]],.07,blue.map(v=>v*1.3))
 k.ball(-.9,g+.95,-241.4,.42,.45,.42,lime.map(v=>v*.8));leg(-.9,-241.4,.6);gourd(-1.2,-239.6,.55,orange);gourd(-1.75,-239.0,.42,lime)
 const paint=light.material(9,null,[1,1,1],true);paint.side=T.DoubleSide
 root.add(k.mesh('タイ館の東の植え込み・縁と野菜形の飾り',paint))
 // 香草。横に並ぶ短い畝。色は緑と赤紫、北の鉢は明るい緑
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const kinds=[0,1,2].map(l=>[tuft(611,40,.030,.50,[[.17,.31,.10],[.22,.37,.13],[.28,.40,.15]],undefined,l),tuft(612,34,.040,.46,[[.17,.11,.12],[.23,.13,.13],[.14,.17,.09]],undefined,l)]),items=[[],[]],q=rand(4411)
 beds.forEach((R,b)=>{for(let z=-265.2;z<-205;z+=.27)for(let x=-3.1;x<1.4;x+=.27){
  const X=x+(q()-.5)*.2,Z=z+(q()-.5)*.14,row=Math.floor((Z+266)/.95),f=(Z+266)/.95-row,a=q(),s=q(),h=q()
  if(!inside(R,X,Z)||edge(R,X,Z)<.24)continue
  const tub=b===0&&Math.hypot(X+.35,Z+254.2)<.92;if(b===0&&!tub&&(Math.hypot(X+.35,Z+254.2)<1.25||f>.66||X>-.1&&a<.6))continue
  items[!tub&&b<2&&row%3===1?1:0].push([X,Z,(b===2?.42:.36)*(.8+.4*a),(tub?.42:b===2?.72:.52)*(.75+.5*s),h*6.28,tub?.36:0])
 }})
 const u=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 items.forEach((L,i)=>field(root,'タイ館の東の植え込み・'+['緑の草','赤紫の草'][i],kinds.map(s=>s[i]),leaf,L,([x,z,w,h,a,y],t)=>t.compose(at.set(x,top(x,z)+y-.01,z),u.setFromAxisAngle(up,a),size.set(w*1.7,h*1.5,w*1.7)),200))
}
