// ノモの国を離れて見る軽い形の、鋼管の輪と布。近景（nomo-shell.js）と同じ並びの表から置く。
// 元は、輪の模様を描いた不透明な壁だった（実写151・157では、輪のすき間から奥の壁が見える）。
import * as T from './lib/three.module.min.js'
import {arches,sheets} from './nomo-shell.js'
import {northPoint,westWall,HIGH,CORNER,SOFFIT,ROOF,PITCH,eave} from './nomo-lower.js'
import {recess,toWorld} from './hall-e06-plan.js'
const vec=(...a)=>new T.Vector3(...a)
// 1本ずつの置き方。nomo-shell.js の nomoCloth と同じ式。each(行列, 'r' 桃・'s' 銀・'.' 布なし)
export function nomoLayout(each){
 for(let f=0;f<2;f++){
  const [edges,radii,pitch,rows]=arches[f],u=f?vec(-.02618,0,1):vec(-.799,0,.602),inward=f?vec(1,0,.02618):vec(.602,0,.799)
  let column=0
  for(let i=0;i<radii.length;i++){
   const width=f&&i!==1?4:2,h=(edges[i+1]-edges[i])/width,R=radii[i]
   for(let k=0;k<width;k++,column++){
    const side=f?vec(490.16,.165,0):vec(495,.165,-20).addScaledVector(inward,10.61)
    side.addScaledVector(u,edges[i]+h*(k+.5))
    for(let layer=0;layer<2;layer++)for(let j=0;j<rows;j++){
     const tone=sheets[f][layer][j][column];if(tone==='-')continue
     const r=R+(.5-layer)*h,t=pitch*(j+.5),c=Math.cos(t),s=Math.sin(t),sign=(column+j+layer)%2===0?1:-1
     const v=inward.clone().multiplyScalar(s);v.y=c
     const w=inward.clone().multiplyScalar(-c);w.y=s
     const center=side.clone().addScaledVector(w,r)
     each(new T.Matrix4().makeBasis(u.clone().multiplyScalar(h),v.multiplyScalar(2*r*Math.tan(pitch/2)),w.multiplyScalar(sign*h)).setPosition(center),tone)
    }
   }
  }
 }
}
const half=[[0,.485,0],[.018,.441,.251],[.078,.351,.427],[.215,.2,.485],[.382,0,.382],[.485,-.2,.215],[.427,-.351,.078],[.251,-.441,.018],[0,-.485,0]]
const path=Array.from({length:16},(_,i)=>{const [x,y,d]=half[i<=8?i:16-i],s=i<=8?1:-1;return vec(s*x,y,s*d)})
// 輪1本。sides 本の側面、every 点おき。
function hoop(P,J,every,sides,radius){
 const from=P.length/3,n=16/every
 for(let i=0;i<n;i++){
  const c=path[i*every],t=path[(i*every+every)%16].clone().sub(path[(i*every+16-every)%16]).normalize(),a=t.clone().cross(vec(0,0,1)).normalize(),b=t.clone().cross(a)
  for(let k=0;k<sides;k++){const q=k/sides*2*Math.PI;P.push(...c.clone().addScaledVector(a,Math.cos(q)*radius).addScaledVector(b,Math.sin(q)*radius).toArray())}
 }
 for(let i=0;i<n;i++)for(let k=0;k<sides;k++){const A=from+i*sides,B=from+(i+1)%n*sides,m=(k+1)%sides;J.push(A+k,B+k,A+m,A+m,B+k,B+m)}
}
// 膜の奥の鏡面の外壁。近景（nomo-lower.js）と同じ線と高さ。板1枚（幅0.35m）ごとに明るさを変え、手で打った凹凸の反射に見せる。
const at=(a,d=0)=>{const [x,,z]=northPoint(a,0,d);return [x,z]}
export const farWalls=[[[at(-.05),at(HIGH)],SOFFIT],[[at(HIGH),at(CORNER)],4.91],[westWall,4.91],[recess.map(q=>toWorld(...q)),4.91]]
function mirror(light){
 const P=[],C=[],N=[]
 const quad=(a,b,y0,y1,n,k)=>{for(const [q,y] of [[a,y0],[b,y0],[b,y1],[a,y0],[b,y1],[a,y1]]){P.push(q[0],y,q[1]);N.push(...n);C.push(...k)}}
 let seed=7;const dice=()=>(seed=(seed*16807)%2147483647)/2147483647
 for(const [path,top] of farWalls)for(let i=1;i<path.length;i++){
  const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/PITCH)),m=Math.round(top/PITCH),o=[-(b[1]-a[1])/l,0,(b[0]-a[0])/l]
  const p=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]
  for(let k=0;k<n;k++)for(let j=0;j<m;j++){const t=.40+.34*dice()*dice()+.10*j/m;quad(p(k),p(k+1),top*j/m,top*(j+1)/m,o,[t,t*1.005,t*1.03])}
 }
 // 庇。軒天7.38m、上端8.61m。
 const e=[eave.A,eave.B,eave.C,eave.D].map(([a,d])=>at(a,d))
 for(let i=1;i<5;i++){if(i===3)continue;const [a,b]=[e[i-1],e[i%4]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);quad(a,b,SOFFIT,ROOF,[-(b[1]-a[1])/l,0,(b[0]-a[0])/l],[.70,.71,.735])}
 for(const [y,n,k] of [[SOFFIT,-1,[.42,.425,.44]],[ROOF,1,[.72,.73,.74]]])for(const q of [[0,1,2],[0,2,3]])for(const i of q){P.push(e[i][0],y,e[i][1]);N.push(0,n,0);C.push(...k)}
 // 二階の外壁と、その手前の一段低い屋根、上の屋根。線は近い形の壁から。
 const back=[[489.78,.235],[491.4,14.85],[490.9,28.3]]
 for(let i=1;i<3;i++){const [a,b]=[back[i-1],back[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);quad(a,b,4.91,ROOF,[-(b[1]-a[1])/l,0,(b[0]-a[0])/l],[.66,.67,.69])}
 const sheet=(ring,y,k)=>{for(const f of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]))for(const i of f){P.push(ring[i][0],y,ring[i][1]);N.push(0,1,0);C.push(...k)}}
 sheet([at(HIGH),...westWall,recess.map(q=>toWorld(...q)).at(-1),back[2],back[1],back[0]],4.9,[.60,.605,.61])
 sheet([...back,[495,28.7],[495.6,14],[495.6,-1],e[3]],ROOF-.01,[.72,.73,.74])
 const g=new T.BufferGeometry();for(const [k,v] of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 const mat=light.material(0,null,[1,1,1],true);mat.side=T.DoubleSide
 return new T.Mesh(g,mat)
}
export const farTone={r:[.80,.53,.59],s:[.70,.70,.74],pipe:[.365,.378,.402]}
export function nomoFar(light){
 const P=[],J=[];hoop(P,J,1,3,.021);const near=J.length;hoop(P,J,2,2,.03)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(J);g.computeVertexNormals()
 const rings=[],cloth=[];nomoLayout((m,k)=>{rings.push(m);if(k!=='.')cloth.push([m,k])})
 const pipes=new T.InstancedMesh(g,light.material(0,null,farTone.pipe),rings.length);rings.forEach((m,i)=>pipes.setMatrixAt(i,m))
 // 近くでは3面の管、約60mより先は平たい帯で描く（三角形は約13分の1ではなく3分の1）。
 pipes.onBeforeRender=(_,scene,camera)=>{const {x,y,z}=camera.position,d=Math.hypot(Math.max(0,479-x,x-495),Math.max(0,-19-z,z-28),Math.max(0,y-12));d<60&&!scene.overrideMaterial?g.setDrawRange(0,near):g.setDrawRange(near,J.length-near)}
 // 布は、輪の上半分に固定した側から、反対の縁の手前までの1枚。
 const Q=[],K=[];for(let k=0;k<=8;k+=2){const f=path[(k+12)%16],b=path[(12-k+16)%16];for(const v of [0,.45,.86]){const a=f.clone().lerp(b,v);a.z*=1-.35*v;Q.push(.957*a.x,.956*a.y,.96*a.z)}}
 for(let k=0;k<4;k++)for(let i=0;i<2;i++){const a=k*3+i;K.push(a,a+3,a+1,a+1,a+3,a+4)}
 const sheet=new T.BufferGeometry();sheet.setAttribute('position',new T.Float32BufferAttribute(Q,3));sheet.setIndex(K);sheet.computeVertexNormals()
 const veil=[]
 for(const k of ['r','s']){const list=cloth.filter(q=>q[1]===k),mat=light.material(0,null,farTone[k]);mat.side=T.DoubleSide;const m=new T.InstancedMesh(sheet,mat,list.length);list.forEach((q,i)=>m.setMatrixAt(i,q[0]));veil.push(m)}
 const all=[pipes,...veil];all.forEach((m,i)=>{m.name='ノモの国 離れて見る'+(i?'布':'鋼管');m.userData.group=46;m.computeBoundingSphere()})
 const wall=mirror(light);wall.name='ノモの国 離れて見る壁';wall.userData.group=46;all.push(wall)
 return all
}
