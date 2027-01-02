// モナコ館の店（5-1）の屋上の庭。砕いた木片の床に、三日月形の低い緑、淡い色の石、細い葉の木が1本。
// 位置は、写真を貼っていた時の絵（真上から、1画素約1.4cm）から読み取った値。高さと樹形は HETGALLERY（ヘットギャラリー）のモナコ館 1b・4枚目。
import * as T from './lib/three.module.min.js'
const Y=4.388
// 写真の絵の向きは、実物より約68度回っていた。空中写真（真上）と、リングの上の協会753番（木が左、石が右）で合わせる。
const turn=68*Math.PI/180,pivot=[32.6,-256.2]
const place=(x,z)=>{const a=x-pivot[0],b=z-pivot[1];return [pivot[0]+a*Math.cos(turn)-b*Math.sin(turn),pivot[1]+a*Math.sin(turn)+b*Math.cos(turn)]}
// 三日月の外の縁と内の縁 [X, Z]
const outer=[[31.04,-256.15],[31.35,-255.42],[31.83,-254.90],[32.49,-254.56],[33.20,-254.55],[33.95,-254.78],[34.55,-255.12],[34.95,-255.54]]
const inner=[[31.04,-256.15],[31.55,-255.98],[32.10,-255.84],[32.65,-255.72],[33.25,-255.62],[33.85,-255.55],[34.42,-255.52],[34.95,-255.54]]
// 石 [X, Z, 幅, 奥行, 高さ, 向き]
const stones=[[33.46,-257.34,.86,.62,.42,.5],[31.87,-257.51,.32,.26,.20,1.1],[32.68,-257.54,.26,.21,.15,2.2],[33.17,-257.30,.24,.20,.16,.2],[33.30,-256.42,.36,.27,.18,1.8],[33.16,-255.93,.32,.25,.17,2.7]]
const tree=[34.08,-256.85]
const bark=[.235,.195,.150]
export function monacoGarden(scene,light){
 const P=[],C=[],I=[];let seed=41
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const put=(p,c)=>{const q=place(p[0],p[2]);P.push(q[0],p[1],q[1]);C.push(...c);return P.length/3-1}
 // 緑の低い盛り上がり。断面は中央が高さ9cm
 const n=outer.length,m=5,g0=P.length/3
 for(let i=0;i<n;i++)for(let j=0;j<=m;j++){const t=j/m,h=.004+.09*Math.sin(Math.PI*t)*Math.sin(Math.PI*(i+.3)/(n-.4));put([outer[i][0]*(1-t)+inner[i][0]*t,Y+h,outer[i][1]*(1-t)+inner[i][1]*t],[.085,.125,.040])}
 for(let i=0;i<n-1;i++)for(let j=0;j<m;j++){const a=g0+i*(m+1)+j,b=a+m+1;I.push(a,a+1,b,a+1,b+1,b)}
 // 葉。1枚は細い三角
 for(let k=0;k<2600;k++){
  const s=rnd()*(n-1),i=Math.floor(s),f=s-i,t=.04+.92*rnd(),e=q=>q[i].map((v,w)=>v*(1-f)+q[i+1][w]*f),o=e(outer),d=e(inner)
  const x=o[0]*(1-t)+d[0]*t,z=o[1]*(1-t)+d[1]*t,y=Y+.09*Math.sin(Math.PI*t)*Math.sin(Math.PI*(s+.3)/(n-.4)),a=rnd()*6.283,w=.008+.006*rnd(),h=.045+.05*rnd(),l=.05*rnd(),v=.75+.5*rnd(),c=[.150*v,.215*v,.062*v]
  const q=put([x-w*Math.cos(a),y,z-w*Math.sin(a)],c.map(u=>u*.6));put([x+w*Math.cos(a),y,z+w*Math.sin(a)],c.map(u=>u*.6));put([x+l*Math.sin(a),y+h,z-l*Math.cos(a)],c);I.push(q,q+1,q+2)
 }
 for(const [x,z,w,d,h,r]of stones){
  const g=new T.IcosahedronGeometry(1,2),a=g.attributes.position,b=P.length/3,ph=rnd()*9
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getY(i),s=a.getZ(i),k=.86+.10*Math.sin(u*3.1+ph)*Math.cos(s*2.7+ph)+.07*Math.sin(v*5.3+u*2.+ph)
   // 上は平たく、角のある割れ石
   const X=Math.sign(u)*Math.min(Math.abs(u*k),.80)*w*.62,S=Math.sign(s)*Math.min(Math.abs(s*k),.78)*d*.62,H=(Math.min(v*k,.72)*.62+.30)*h,q=.92+.14*Math.sin(u*4.+v*7.+ph)
   put([x+X*Math.cos(r)-S*Math.sin(r),Y+Math.max(-.02,H),z+X*Math.sin(r)+S*Math.cos(r)],[.56*q,.52*q,.44*q])
  }
  for(let i=0;i<a.count;i+=3)I.push(b+i,b+i+1,b+i+2)
 }
 // 木。短い幹から細い枝が上へ開き、細長い葉が茂る
 const stick=(a,b,r,s)=>{
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),u=Math.abs(d[1]/l)>.95?[1,0,0]:[0,1,0]
  let e=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const el=Math.hypot(...e);e=e.map(v=>v/el)
  const w=[(d[1]*e[2]-d[2]*e[1])/l,(d[2]*e[0]-d[0]*e[2])/l,(d[0]*e[1]-d[1]*e[0])/l],k=P.length/3
  for(let i=0;i<6;i++){const c=Math.cos(i*Math.PI/3),t=Math.sin(i*Math.PI/3);put(a.map((v,j)=>v+(e[j]*c+w[j]*t)*r),bark);put(b.map((v,j)=>v+(e[j]*c+w[j]*t)*s),bark)}
  for(let i=0;i<6;i++){const p=k+i*2,q=k+((i+1)%6)*2;I.push(p,q,p+1,q,q+1,p+1)}
 }
 const [tx,tz]=tree,fork=[tx+.03,Y+.42,tz-.02];stick([tx,Y-.02,tz],fork,.052,.040)
 for(let b=0;b<9;b++){
  const a=b*2.4+.3*rnd(),o=.16+.30*rnd(),h=.45+.42*rnd(),mid=[fork[0]+Math.cos(a)*o*.55,fork[1]+h*.5,fork[2]+Math.sin(a)*o*.55],tip=[fork[0]+Math.cos(a)*o,fork[1]+h,fork[2]+Math.sin(a)*o]
  stick(fork,mid,.020,.012);stick(mid,tip,.012,.004)
  for(let k=0;k<150;k++){
   const t=.15+.9*rnd(),q=t<.5?fork.map((v,j)=>v+(mid[j]-v)*t*2):mid.map((v,j)=>v+(tip[j]-v)*(t-.5)*2),r=.15*Math.sqrt(rnd()),p=[0,1,2].map(j=>q[j]+(rnd()-.5)*2*r)
   const e=rnd()*6.283,el=-.3+1.3*rnd(),L=.075+.05*rnd(),w=.0065+.003*rnd(),D=[Math.cos(e)*Math.cos(el),Math.sin(el),Math.sin(e)*Math.cos(el)],v=.7+.6*rnd(),c=[.165*v,.190*v,.085*v]
   const z=put(p,c);put([p[0]+D[0]*L*.5-Math.sin(e)*w,p[1]+D[1]*L*.5,p[2]+D[2]*L*.5+Math.cos(e)*w],c);put(p.map((u,j)=>u+D[j]*L),c);put([p[0]+D[0]*L*.5+Math.sin(e)*w,p[1]+D[1]*L*.5,p[2]+D[2]*L*.5-Math.cos(e)*w],c);I.push(z,z+1,z+2,z,z+2,z+3)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
 const mat=light.material(9,null,[1,1,1],true);mat.side=T.DoubleSide
 const o=new T.Mesh(g,mat);o.name='モナコ館・店の屋上の庭';scene.add(o);return o
}
