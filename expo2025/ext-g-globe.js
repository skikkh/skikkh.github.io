// いのちめぐる冒険の前の、地球の球の足元。実物は淡い桃色の舗装がそのまま盛り上がった丘。区域G。
// 高さは協会の360度実写220と221から読んだ（球の中心と直径が3Dと一致する向きで換算。頂上は2地点とも1.08m前後）。
import * as T from './lib/three.module.min.js'
import {lifeGlobe,goldLeaf} from './ext-g-globe-shell.js'
import {cellSign} from './ext-g-cell-sign.js'

// 丘の色は、隣に既にある舗装と画面で同じになる値
const centre=[-61.97,97.58],paving=[.590,.537,.500],steel=[.63,.64,.65],lamp=[.66,.665,.66],lens=[.36,.13,.10]
const slope=[[0,1.08],[.6,1.06],[1.3,.94],[2,.78],[2.6,.65],[3.3,.53],[4.3,.31],[5.2,.14],[6.1,.035],[6.8,.004]]
// 北側は木の腰掛けの先で灰色の舗装に変わるので、裾を短くする
const spread=t=>1-.25*Math.max(0,Math.sin(t))**2
const rise=r=>{let i=1;while(i<slope.length-1&&slope[i][0]<r)i++;const [a,b]=[slope[i-1],slope[i]],t=Math.min(1,Math.max(0,(r-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t}
export function globeHill(scene,light){
 const P=[],K=[],J=[],U=[],skin=goldLeaf(light),put=(p,c)=>{P.push(...p);K.push(...c);U.push(c===lens?6:5,0);return P.length/3-1}
 const N=64,R=26,top=put([centre[0],1.08,centre[1]],paving),rows=[]
 for(let j=1;j<=R;j++){const r=6.8*j/R,row=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI,q=r*spread(t);row.push(put([centre[0]+q*Math.cos(t),rise(r),centre[1]+q*Math.sin(t)],paving))}rows.push(row)}
 for(let i=0;i<N;i++){const k=(i+1)%N;J.push(top,rows[0][k],rows[0][i]);for(let j=1;j<R;j++)J.push(rows[j-1][i],rows[j-1][k],rows[j][k],rows[j-1][i],rows[j][k],rows[j][i])}
 const rod=(a,b,r,c,n=8)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);u.cross(d).normalize();const v=d.clone().cross(u)
  const ring=[a,b].map(p=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI,x=r*Math.cos(t),y=r*Math.sin(t);return put([p[0]+u.x*x+v.x*y,p[1]+u.y*x+v.y*y,p[2]+u.z*x+v.z*y],c)}))
  for(let i=0;i<n;i++){const k=(i+1)%n;J.push(ring[0][i],ring[0][k],ring[1][k],ring[0][i],ring[1][k],ring[1][i])}}
 rod([centre[0],1,centre[1]],[centre[0],1.34,centre[1]],.12,steel,16)
 // 低い手すりの輪。半径と高さは測量（半径2.5m、上端0.92m）。支柱8本、投光器は2灯1組の灰色の灯具で、前面は赤い。会場の写真（箔一とドコモの記事）で6か所の位置を解くと30度おきに乗るので、12組とした。写らない裏側の5組ほどは推定
 const at=(t,y)=>[centre[0]+2.5*Math.cos(t),y,centre[1]+2.5*Math.sin(t)],M=48
 const foot=t=>rise(2.5/spread(t))
 for(let i=0;i<M;i++)rod(at(i/M*2*Math.PI,.905),at((i+1)/M*2*Math.PI,.905),.017,steel,6)
 for(let i=0;i<8;i++){const t=(i+.5)/8*2*Math.PI;rod(at(t,foot(t)-.03),at(t,.905),.015,steel,6)}
 for(let i=0;i<12;i++){const t=.279+i/6*Math.PI,out=(u,r,y)=>[centre[0]+r*Math.cos(u),y,centre[1]+r*Math.sin(u)],y=rise(2.78/spread(t))
  rod(out(t,2.78,y-.02),out(t,2.78,y+.10),.018,steel,6);rod(out(t-.05,2.78,y+.10),out(t+.05,2.78,y+.10),.014,steel,6)
  for(const e of [-.026,.026]){const p=out(t+e,2.84,y+.09),q=out(t+e,2.74,y+.20);rod(p,q,.043,lamp,12);const c=put(q,lens),d=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize(),n=P.length/3-1-12,o=put(p,lamp);for(let k=0;k<12;k++)J.push(c,n+k,n+(k+1)%12,o,n-12+(k+1)%12,n-12+k)}}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,skin);m.name='地球の球の下の丘';scene.add(m)
 // 測量の時の平らな輪（組204、手すりを1枚の板と読み違えた物）を外す。後から読まれた時は、次に描く時に外す
 let left=true,wait=0;m.onBeforeRender=()=>{if(left)left=!flatRing(scene);if(wait--<=0){wait=40;oldGlobe(scene)}}
 lifeGlobe(scene,skin)
 cellSign(scene,skin,goldLeaf(light))
}
// 流れた写真を貼った前の球を外す。近い形は後から読まれるので、描く合間に見つけた時だけ外す
const seen=new WeakSet()
function oldGlobe(scene){
 scene.traverse(m=>{const g=m.geometry,I=g?.index;if(!m.isMesh||m.isInstancedMesh||!I||seen.has(g)||!(m.userData.group===101||/屋根膜/.test(m.name)))return
  seen.add(g);const p=g.attributes.position,on=i=>Math.abs(Math.hypot(p.getX(i)+61.965,p.getY(i)-3.025,p.getZ(i)-97.585)-1.755)<.03;let n=0
  for(let i=0;i<I.count;i+=3)if(on(I.getX(i))&&on(I.getX(i+1))&&on(I.getX(i+2))){I.setX(i+1,I.getX(i));I.setX(i+2,I.getX(i));n++}
  if(n)I.needsUpdate=true})
}
function flatRing(scene){
 let n=0;scene.traverse(m=>{const I=m.geometry?.index;if(!m.isMesh||!I||m.userData.group!==204)return
  const p=m.geometry.attributes.position,on=i=>Math.hypot(p.getX(i)-centre[0],p.getZ(i)-centre[1])<2.75&&p.getY(i)<1
  for(let i=0;i<I.count;i+=3)if(on(I.getX(i))&&on(I.getX(i+1))&&on(I.getX(i+2))&&I.getX(i)!==I.getX(i+1)){I.setX(i+1,I.getX(i));I.setX(i+2,I.getX(i));n++}
  if(n)I.needsUpdate=true})
 return n
}
