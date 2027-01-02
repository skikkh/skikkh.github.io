// 三菱未来館の道路側の土手。元の3Dは平らで、床下が丸見えになり建物が浮いて見えた。
// wood.jp の昼の写真 P1211108 のカメラを、棟の角と窓の実測値7点から解き（ずれ約2画素）、土手の高さ約0.9m、
// 駐車場の擁壁の角の高さ約1.05m、小さなコンクリートの段の位置を読んだ。外側の縁は大阪市の2025年の空中写真。
// 西と北の端がどこで低くなるかは写っていないので、なだらかに0へ落とす推定。
import * as T from './lib/three.module.min.js'
import {faces} from './ext-i-mirai-back.js'
const TOP=.92
const arms=[[2.0,[[526,20.8],[551.8,21.3],[555.4,16.9],[564,16.8]]],[3.6,[[570.2,14.1],[574.4,12.4],[580.4,9],[583,2.6]]],[3,[[583,2.6],[577,-4.5],[566,-14.5]]]]
const edge=[...arms[0][1],[565.3,14.7],...arms[1][1],...arms[2][1].slice(1),[552,-22],[540.6,10],[526,9]]
const [S,E]=faces
// 擁壁2面。kept は駐車場でない側が正。
const walls=[[[564,16.8],[565.3,14.7]],[[565.3,14.7],[570.2,14.1]]]
const out=(f,x,z)=>(x-f.a[0])*f.n[0]+(z-f.a[1])*f.n[1]
const inside=(x,z)=>{let hit=false;for(let i=0,j=edge.length-1;i<edge.length;j=i++){const [a,b]=edge[i],[c,d]=edge[j];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit}return hit}
// 外周までの距離。内側が正。
const rim=(x,z)=>{let d=1e9;for(let i=0,j=edge.length-1;i<edge.length;j=i++){const [a,b]=edge[j],[c,e]=edge[i],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}return inside(x,z)?d:-d}
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function rise(x,z){
 let k=1
 for(const [w,line] of arms){
  let d=1e9
  for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,e]=line[i],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}
  k=Math.min(k,d/w)
 }
 const north=out(E,x,z)>-.2?(x-E.a[0])*E.e[0]+(z-E.a[1])*E.e[1]:0
 return TOP*(.35*Math.min(1,k)+.65*smooth(k))*smooth((x-527)/9)*(1-smooth((north-14)/10))
}
export const miraiBerm=(x,z)=>x<526||x>583||z< -16||z>21.3||!inside(x,z)||out(S,x,z)<-.1&&out(E,x,z)<-.1?null:rise(x,z)
const GLSL=`
float mbH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float mbN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mbH(i),mbH(i+vec2(1,0)),f.x),mix(mbH(i+vec2(0,1)),mbH(i+vec2(1,1)),f.x),f.y);}
vec3 mbSoil(vec3 b,float turf,vec3 P){
 float w=length(fwidth(P.xz)),near=1.-smoothstep(.01,.06,w),mid=1.-smoothstep(.15,.9,w);
 float g=mbN(P.xz*.55)*.6+mbN(P.xz*1.9)*.4,fine=mbN(P.xz*46.),blade=mbN(P.xz*vec2(31.,83.));
 float k=smoothstep(.40,.62,turf+(g-.5)*.9+(blade-.5)*.35*near);
 vec3 soil=b*(1.+.16*(g-.5)*mid+.26*(fine-.5)*near);
 vec3 lawn=vec3(.255,.285,.135)*(1.+.34*(g-.5)*mid+.55*(blade-.5)*near);
 return mix(soil,lawn,k);
}`
export function miraiYard(scene,light){
 const name='三菱未来館の道路側の土手と擁壁'
 if(scene.getObjectByName(name))return
 const P=[],C=[],U=[],SOIL=[.50,.43,.365],CON=[.60,.60,.595],CAP=[.66,.66,.655]
 const tri=(a,b,c,k,u)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...k);U.push(...(u?u[i]:[-1,0]))}}
 const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)}
 const clip=(poly,f)=>{const r=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],p=f(...a),q=f(...b);if(p>=0)r.push(a);if((p>=0)!==(q>=0)){const t=p/(p-q);r.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return r}
 const split=(poly,f,g)=>[clip(poly,f),clip(clip(poly,(x,z)=>-f(x,z)),g)].filter(q=>q.length>2)
 const wall=walls.map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return (x,z)=>-((x-a[0])*n[0]+(z-a[1])*n[1])})
 const step=.5
 // 草: 南西の塊と、頂きの帯（空中写真と写真）。
 const turf=(x,z)=>Math.max(smooth((548-x)/9)*smooth((z-9.5)/2)*.95,.85*smooth(1.25-Math.abs(out(S,x,z)-1.7)/1.6)*smooth((x-556)/3)*(1-smooth((x-574)/3)),.85*smooth(1.25-Math.abs(out(E,x,z)-2.6)/2.4)*smooth((3-z)/3))
 // 平らな頂きは0.5m、傾いた所は半分の升にする。粗いままだと、斜面の折れ目が陰影の計算で菱形の縞になる。
 const cells=[]
 for(let x=526;x<583;x+=step)for(let z=-16;z<21.5;z+=step){
  const flat=[0,.5,1].every(i=>[0,.5,1].every(j=>rise(x+i*step,z+j*step)>TOP-.002)),k=flat?1:2,w=step/k
  for(let i=0;i<k;i++)for(let j=0;j<k;j++)cells.push([x+i*w,z+j*w,w])
 }
 for(const [x,z,step] of cells){
  // 外周の線で升を切る。升ごとに残すと縁が鋸の歯になる。
  const cell=clip([[x,z],[x,z+step],[x+step,z+step],[x+step,z]],rim);if(cell.length<3)continue
  for(const a of split(cell,(p,q)=>out(S,p,q)+.08,(p,q)=>out(E,p,q)+.08))
   for(const q of split(a,wall[0],wall[1])){
    const V=q.map(([p,r])=>[p,rise(p,r)+.004,r]);if(V.every(v=>v[1]<.012))continue
    for(let i=2;i<V.length;i++)tri(V[0],V[i-1],V[i],SOIL,[V[0],V[i-1],V[i]].map(v=>[1,turf(v[0],v[2])]))
   }
 }
 // 床下へ落ちる内側の面（建物の下からも見える）
 for(const f of faces)for(let s=0;s<f.l-.01;s+=.5){
  const w=s=>[f.a[0]+f.e[0]*s-f.n[0]*.08,f.a[1]+f.e[1]*s-f.n[1]*.08],a=w(s),b=w(Math.min(f.l,s+.5)),i=[a[0]-f.n[0]*.7,a[1]-f.n[1]*.7],j=[b[0]-f.n[0]*.7,b[1]-f.n[1]*.7]
  const p=rise(...a),q=rise(...b);if(p<.03&&q<.03)continue
  const Q=[[a[0],p+.004,a[1]],[b[0],q+.004,b[1]],[j[0],-.35,j[1]],[i[0],-.35,i[1]]];quad(...Q,SOIL);quad(...Q.reverse(),SOIL)
 }
 // すり鉢の縁石。館内の楕円（hall-e05-plan の bowl）と同じ位置で、土手の上に出る。
 {const X0=514.410461,Z0=-17.280861,ex=.94129,ez=.33757,at=(t,k)=>{const u=33.55+(33.55+k)*Math.cos(t),v=(17.15+k)*Math.sin(t);return [X0+u*ex-v*ez,Z0+u*ez+v*ex]}
 for(let i=-30;i<62;i++){
  const t=i*.03,r=(i+1)*.03,[a,b,c,d]=[at(t,0),at(r,0),at(r,.15),at(t,.15)],M=[a,b,c,d]
  if(!M.every(p=>inside(...p)&&(out(S,...p)>0||out(E,...p)>0)&&rise(...p)>.08))continue
  const y=M.map(p=>rise(...p)+.05),v=M.map((p,k)=>[p[0],y[k],p[1]]),o=M.map((p,k)=>[p[0],y[k]-.07,p[1]])
  quad(v[0],v[1],v[2],v[3],CON);quad(o[3],v[3],v[2],o[2],CON);quad(o[1],v[1],v[0],o[0],CON)
 }}
 // 擁壁。天端は角で1.05m、両端で地面。下に水抜き穴、縦の目地。
 for(const [i,[a,b]] of walls.entries()){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-e[1],e[0]],h=s=>.05+1.0*(i?1-s/l:s/l)
  const p=(s,y,o)=>[a[0]+e[0]*s+n[0]*o,y,a[1]+e[1]*s+n[1]*o]
  quad(p(0,0,.02),p(l,0,.02),p(l,h(l),.02),p(0,h(0),.02),CON);quad(p(0,h(0),.02),p(l,h(l),.02),p(l,h(l),-.18),p(0,h(0),-.18),CAP);quad(p(l,0,-.18),p(0,0,-.18),p(0,h(0),-.18),p(l,h(l),-.18),CON)
  for(const s of i?[1.65,3.3]:[1.2])quad(p(s-.006,0,.024),p(s+.006,0,.024),p(s+.006,h(s),.024),p(s-.006,h(s),.024),[.40,.40,.395])
  for(const s of i?[.45,1.4,2.35,3.4]:[1.8])for(let k=0;k<12;k++){const t=k*Math.PI/6,r=t+Math.PI/6,q=x=>p(s+.04*Math.cos(x),.16+.04*Math.sin(x),.025);tri(p(s,.16,.025),q(t),q(r),[.10,.10,.10])}
 }
 // 駐車場から土手へ上がる段6段と、車止め4つ
 const box=(x0,x1,y0,y1,z0,z1,k)=>{
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k);quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],k);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k)
  quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],k);quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],k)}
 for(let i=0;i<6;i++)box(555.7,556.8,0,.155*(i+1),16.75-.33*(i+1),16.75-.33*i,CAP)
 for(const [x,z] of [[559.2,17.7],[560.9,17.7],[566.3,15.6],[568.1,15.4]])box(x-.3,x+.3,0,.11,z-.07,z+.07,[.70,.70,.69])
 const n=P.length/3,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(n),1));g.setIndex(Array.from({length:n},(_,i)=>i));g.computeVertexNormals()
 // 土の面は高さの式から向きを出す。三角形ごとの向きのままだと、斜面に菱形の縞が出る。
 for(let i=0,q=g.attributes.normal,h=.2;i<n;i++)if(U[2*i]>.5){const x=P[3*i],z=P[3*i+2],a=(rise(x+h,z)-rise(x-h,z))/(2*h),b=(rise(x,z+h)-rise(x,z-h))/(2*h),k=1/Math.hypot(a,1,b);q.setXYZ(i,-a*k,k,-b*k)}
 const mat=light.material(0,null,[1,1,1],true,true,46),a='vec3 base=tint*col;'
 if(mat.fragmentShader?.includes(a))mat.fragmentShader=mat.fragmentShader.replace('void main(',GLSL+'\nvoid main(').replace(a,a+'\n if(U.x>.5)base=mbSoil(base,U.y,P);')
 else console.warn('三菱未来館の土手 材質の式が変わりました')
 const m=new T.Mesh(g,mat);m.name=name;scene.add(m)
}
