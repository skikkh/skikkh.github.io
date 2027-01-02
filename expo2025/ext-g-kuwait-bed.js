// クウェート館（P27）と中国館の間の、白い低い壁に囲まれた曲線の植え床と、館の前庭の砂色の床。座標は P27 の正面軸（kuwait-parts.js）。
// 根拠: 協会の360度実写 9・10（低い白い壁、中に低い草、両側で続く砂色の床）、大阪市の2025年の空中写真（緑の細い帯）、
// 歩行動画 lhGfq82y92s の3112〜3134秒（前庭の床の色と、道との境の直線）。
// 壁の線は元の台の輪郭（約60点）を通す。高さも元のまま。草の丈と株の位置は推定。
import * as T from './lib/three.module.min.js'
import {x0,z0} from './kuwait-parts.js'
import {west27,east27} from './kuwait-path.js'
import {cafeEdge27} from './kuwait-level.js'
import {longTuft,turfTuft} from './ext-common-s-turf.js'
const c=.95252088,s=-.30447328,world=(x,z)=>[x0+x*c+z*s,z0-x*s+z*c]
const at=(row,d)=>{for(let i=1;i<row.length;i++)if(d<=row[i][0]){const [a,b]=row[i-1],[e,f]=row[i],t=Math.max(0,(d-a)/(e-a));return b+(f-b)*t}return row.at(-1)[1]}
// 前庭の床。道との境は一本の直線、西の縁は中国館の車路と並ぶ緩い線。壁や台の下へは少し入れて隙間を作らない。
const front=x=>65.4-.0529*(x+14.4)
export function kuwaitFloors(){
 const court=[[-14.5,28.6],[-14.5,40],[-14.45,52],[-14.4,front(-14.4)],[15.84,front(15.84)],[15.51,57.2],[15.4,48.3],[14.91,42.2],[11.8,42.65]]
 const inner=[[11.21,52.3],[9.2,53.5]]
 for(let d=52;d>=41;d--)inner.push([at(cafeEdge27,d)-.737,d])
 inner.push([-9.95,40]);for(let d=39;d>=28;d--)inner.push([at(east27,d)+1.23,d])
 court.push(...inner)
 const path=[]
 for(let d=6;d<=29;d++)path.push([Math.min(d<20?-11.84:-12.2,at(west27,d)-.47),d])
 path.unshift([-11.87,4.8],[-8.92,2.94])
 const back=[];for(let d=29;d>=7;d--)back.push([at(east27,d)+1.23,d])
 back.push([-4.4,6],[-3.43,4.8],[-3.46,2.94])
 return [court,[...path,...back],[[13.135,34.79],[13.54,34.79],[13.65,56],[13.135,56]]].map(r=>r.map(p=>world(...p)))
}
// 元の台（リングの部材の束、205番）。中まで詰まった無地の台で、両端が四角く欠けていた。全部の頂点がこの範囲にある時だけ消す。
export function kuwaitBedCut(ring){
 const g=ring.find(o=>o.geometry?.attributes.position?.count===51185)?.geometry,p=g?.attributes.position,ix=g?.index?.array,a=44531*3,b=44791*3
 if(!ix||ix.length<b)return 0
 for(let j=a;j<b;j++){const v=ix[j],x=p.getX(v),y=p.getY(v),z=p.getZ(v);if(!(x>=67.6&&x<=72.3&&y>=-.05&&y<=.7&&z>=71.3&&z<=85.5))return 0}
 ix.fill(ix[a],a,b)
 return (b-a)/3
}
const line=[[-13.9,51.22],[-14.07,51.36],[-14.1,51.75],[-14.01,52.46],[-13.78,53.64],[-13.49,54.81],[-13.08,55.94],[-12.6,57.04],[-12.15,58.15],[-11.78,59.29],[-11.59,60.47],[-11.58,61.67],[-11.75,62.86],[-12.0,64.03],[-12.22,64.95],[-11.95,65.2],[-11.2,64.85],[-10.7,64.4],[-10.35,63.35],[-9.97,62.21],[-9.66,61.06],[-9.51,59.87],[-9.65,58.67],[-10.15,57.59],[-10.88,56.65],[-11.67,55.74],[-12.3,54.72],[-12.81,53.63],[-13.3,52.45],[-13.55,51.75],[-13.7,51.36]]
export function kuwaitBed(scene,light,mobile){
 const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal'),n=mobile?130:260,rim=[],top=.662,wide=.12,soil=.57
 for(let i=0;i<n;i++){const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n);rim.push([p.x,p.z,t.z,-t.x])}
 let area=0;for(let i=0;i<n;i++){const [a,b]=rim[i],[e,f]=rim[(i+1)%n];area+=a*f-e*b}
 const side=area>0?1:-1,P=[],N=[],C=[],U=[],J=[]
 // side*(法線) が外向き
 const white=[.66,.65,.61],earth=[.27,.216,.163]
 const strip=(profile,tone)=>{for(let k=1;k<profile.length;k++){
  const [o,y]=profile[k-1],[q,h]=profile[k],l=Math.hypot(q-o,h-y),b=P.length/3,out=(h-y)/l,up=-(q-o)/l
  for(let i=0;i<=n;i++){const [x,z,u,v]=rim[i%n];for(const [w,e] of [[o,y],[q,h]]){P.push(x+side*u*w,e,z+side*v*w);N.push(side*u*out,up,side*v*out);C.push(...tone);U.push(0,0)}}
  for(let i=0;i<n;i++){const d=b+2*i;J.push(...(side>0?[d,d+1,d+2,d+2,d+1,d+3]:[d,d+2,d+1,d+2,d+3,d+1]))}
 }}
 strip([[0,-.01],[0,top-.012],[-.012,top],[-wide+.012,top],[-wide,top-.012],[-wide,soil-.03]],white)
 {const b=P.length/3,r=rim.map(([x,z,u,v])=>new T.Vector2(x-side*u*(wide-.005),z-side*v*(wide-.005)))
  for(const q of r){P.push(q.x,soil,q.y);N.push(0,1,0);C.push(...earth);U.push(0,0)}
  for(const [e,f,g] of T.ShapeUtils.triangulateShape(r,[])){const d=(r[f].x-r[e].x)*(r[g].y-r[e].y)-(r[f].y-r[e].y)*(r[g].x-r[e].x);J.push(b+e,...(d<0?[b+f,b+g]:[b+g,b+f]))}}
 const turnTo=(a,k)=>{for(let i=0;i<a.length;i+=3){const x=a[i],z=a[i+2];a[i]=x*c+z*s+(k?x0:0);a[i+2]=-x*s+z*c+(k?z0:0)}}
 turnTo(P,1);turnTo(N,0)
 const g=new T.BufferGeometry();for(const [k,d,m] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,m));g.setIndex(J)
 const mat=light.material(5,null,[1,1,1],true);mat.side=T.DoubleSide
 // 雨だれの模様は面の向きから座標を作るので、曲がった壁では縦縞になる。模様の付かない種類（17）にする
 const paint=light.material(17,null,[1,1,1],true)
 const wall=new T.Mesh(g,paint);wall.name='クウェート館の西の植え床の壁';scene.add(wall)
 let q=5171;const r=()=>((q=(Math.imul(1664525,q)+1013904223)>>>0)/4294967296)
 const gap=mobile?.15:.05,poly=rim.map(([x,z,u,v])=>[x-side*u*(wide+gap),z-side*v*(wide+gap)])
 const inside=(x,z)=>{let k=false;for(let i=0,j=n-1;i<n;j=i++){const [a,b]=poly[i],[e,f]=poly[j];if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a)k=!k}return k}
 // 携帯は株数を減らす分、株の幅を広げて土が見えすぎないようにする
 const low=[],tall=[],step=mobile?.14:.115,fill=mobile?1.7:1
 for(let z=50.8;z<65.6;z+=step)for(let x=-14.3;x<-9.3;x+=step){
  const a=x+step*.8*(r()-.5),b=z+step*.8*(r()-.5),k=r(),h=r();if(!inside(a,b))continue
  if(k<.24)tall.push([a,b,.17+.15*h,r()*6.283]);else low.push([a,b,.09+.09*h,r()*6.283])
 }
 const m=new T.Matrix4(),o=new T.Quaternion(),up=new T.Vector3(0,1,0),sets=[]
 for(const [name,geo,list,w] of [['クウェート館の西の植え床の草',longTuft(false,true),tall,.55],['クウェート館の西の植え床の低い草',turfTuft(mobile?7:13),low,0]]){
  for(let i=list.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  const mesh=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([a,b,h,t],i)=>{const [x,z]=world(a,b);mesh.setMatrixAt(i,m.compose(new T.Vector3(x,soil,z),o.setFromAxisAngle(up,t),new T.Vector3(w?h*w*fill:.13*fill,h,w?h*w*fill:.13*fill)))})
  mesh.name=name;mesh.computeBoundingSphere();scene.add(mesh);sets.push([mesh,list.length])
 }
 // 約60mより遠くでは株を3分の1に間引く
 return {update(p){const d=Math.hypot(p.x-70,p.z-78);for(const [mesh,k] of sets)mesh.count=d>60?Math.ceil(k/3):k}}
}
