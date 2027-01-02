import * as T from './lib/three.module.min.js'
import {base,low,high,strokes,leaves} from './ext-g-globe-plan.js'

// いのちめぐる冒険の前の「いのち球」。動物、植物、人を切り抜いた金属の球で、外は金箔、内は灰色の塗り。区域G。
// 輪郭は、撮影者の違う写真を球の図へ重ねて起こした線（画像は使っていない）。緯度62度より上と、写真で斜めにしか見えない所の葉は推定。葉は、写真で葉のある所へ星形の板を1枚ずつ当てはめた物。
const C=[-61.965,3.025,97.585],R=1.755,grey=[.315,.31,.31],dark=[.34,.34,.345],cut=[.50,.455,.37]
const unpack=s=>{const b=atob(s),a=new Uint16Array(b.length/2);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;return a}
function shapes(s,each){
 const a=unpack(s);let i=0
 while(i<a.length){const x=a[i++],y=a[i++];for(let k=a[i++];k--;){const loops=[];for(let l=a[i++];l--;){const n=a[i++],p=[];for(let j=0;j<n;j++){p.push(new T.Vector2(x*480+a[i],y*480+a[i+1]));i+=2}loops.push(p)}each(loops,x,y)}}
}
export function lifeGlobe(scene,skin){
 const P=[],N=[],K=[],U=[],J=[]
 // 手前の面から先に描き、隠れる所の塗りを省く。外の面（外側の板から）、内の面、切り口の順
 const outer=[],edge=[],inner=[]
 const dir=(x,y)=>{const o=x/23040*2*Math.PI-Math.PI,a=Math.PI/2-y/11520*Math.PI,c=Math.cos(a);return [c*Math.cos(o),Math.sin(a),c*Math.sin(o)]}
 const put=(d,r,n,c,f,k=0)=>{P.push(C[0]+d[0]*r,C[1]+d[1]*r,C[2]+d[2]*r);N.push(...n);K.push(...c);U.push(f,k);return P.length/3-1}
 const flip=d=>[-d[0],-d[1],-d[2]]
 // 1枚の板。r=外側の半径、t=厚み、k=斑の強さ
 const cells=[{},{},{}]
 const plate=(code,r,t,k,level)=>shapes(code,(loops,x,y)=>{
  const all=loops.flat(),D=all.map(p=>dir(p.x,p.y)),f=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
  const o=D.map(d=>put(d,r,d,[1,1,1],2,k)),i=D.map(d=>put(d,r-t,flip(d),grey,0))
  for(const [a,b,c] of f){
   const s=(all[b].x-all[a].x)*(all[c].y-all[a].y)-(all[b].y-all[a].y)*(all[c].x-all[a].x);if(!s)continue
   const [q,r]=s>0?[b,c]:[c,b];(cells[level][y*48+x]||=[]).push([all[a],all[b],all[c],o[a],o[b],o[c],s]);outer.push(o[a],o[q],o[r]);inner.push(i[a],i[r],i[q])}
  // 板の切り口。区画の境の線には付けない
  const face=T.ShapeUtils.area(loops[0])>0?1:-1;let at=0
  for(const l of loops){for(let j=0;j<l.length;j++){const k=(j+1)%l.length,a=l[j],b=l[k];
    if(a.x===b.x&&a.x%480===0||a.y===b.y&&a.y%480===0)continue
    const da=D[at+j],db=D[at+k],e=[db[0]-da[0],db[1]-da[1],db[2]-da[2]],n=[e[1]*da[2]-e[2]*da[1],e[2]*da[0]-e[0]*da[2],e[0]*da[1]-e[1]*da[0]],h=Math.hypot(...n)||1;n.forEach((v,q)=>n[q]=face*v/h)
    const w=[put(da,r,n,cut,0),put(db,r,n,cut,0),put(db,r-t,n,cut,0),put(da,r-t,n,cut,0)];face>0?edge.push(w[0],w[2],w[1],w[0],w[3],w[2]):edge.push(w[0],w[1],w[2],w[0],w[2],w[3])}
   at+=l.length}
 })
 // 奥から、地面と草木の板、葉、動物、人の順に重なる。描くのは手前から
 plate(high,R+.007,.007,.12,2);plate(low,R-.001,.009,.12,1)
 const a=unpack(leaves);let count=0
 for(let i=0;i<a.length;){
  const x=a[i++],y=a[i++],n=a[i++],s=Math.max(.10,Math.sin(Math.PI*y/11520)),r=R-.0115+(count++*3%5)*.0016,k=.15+.75*(count*7%11)/11
  const pts=[[x,y]];for(let j=0;j<n;j++,i+=2)pts.push([x+(a[i]-2000)/s,y+a[i+1]-2000])
  // 1枚ずつ少し反らせ、中心を持ち上げる
  const D=pts.map(p=>dir(...p)),mid=D[0],nor=d=>{const v=d.map((q,e)=>q+(q-mid[e])*2.2),h=Math.hypot(...v);return v.map(q=>q/h)}
  const o=D.map((d,j)=>put(d,r+(j?0:.003),j?nor(d):d,[1,1,1],2,k)),b=D.map((d,j)=>put(d,r-.002+(j?0:.005),flip(d),grey,0))
  for(let j=1;j<=n;j++){const q=j%n+1;outer.push(o[0],o[j],o[q]);inner.push(b[0],b[q],b[j])}
 }
 plate(base,R-.012,.008,.75,0)
 // 彫り線。なめらかな帯で、下の板の平らな面に沿わせて0.7mmだけ上に置く（浮かせると、近くで線の脇に影の点が出る）
 const lay=(level,x,y)=>{
  for(const [a,b,c,i,j,k,s] of cells[level][Math.floor(y/480)*48+Math.floor(x/480)]||[]){
   const v=((x-a.x)*(c.y-a.y)-(y-a.y)*(c.x-a.x))/s,w=((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x))/s,u=1-v-w;if(v<-.02||w<-.02||u<-.02)continue
   return Math.hypot(...[0,1,2].map(e=>u*P[3*i+e]+v*P[3*j+e]+w*P[3*k+e]-C[e]))+.0007}
  return [R-.0117,R-.0007,R+.0073][level]}
 const b=unpack(strokes)
 for(let i=0;i<b.length;){
  const level=b[i++],m=b[i++],p=[];for(let j=0;j<m;j++,i+=3)p.push([b[i],b[i+1],b[i+2]/10])
  let last
  for(let j=0;j<m;j++){const [x,y,w]=p[j],s=Math.max(.1,Math.sin(Math.PI*y/11520)),e=p[Math.max(0,j-1)],f=p[Math.min(m-1,j+1)],u=(f[0]-e[0])*s,v=f[1]-e[1],h=Math.hypot(u,v)||1
   const q=[-1,1].map(k=>{const X=x-k*v/h*w/s,Y=y+k*u/h*w,d=dir(X,Y);return put(d,lay(level,X,Y),d,[1,1,1],3)});if(last)outer.push(last[0],q[1],last[1],last[0],q[0],q[1]);last=q}
 }
 // 中心の柱
 const n=20,ring=y=>Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI,d=[Math.cos(t),0,Math.sin(t)];P.push(C[0]+d[0]*.105,y,C[2]+d[2]*.105);N.push(...d);K.push(...dark);U.push(0,0);return P.length/3-1})
 const lo=ring(C[1]-R+.01),hi=ring(C[1]+R-.02);for(let i=0;i<n;i++){const k=(i+1)%n;J.push(lo[i],hi[i],hi[k],lo[i],hi[k],lo[k])}
 for(const l of [outer,inner,edge])for(const v of l)J.push(v)
 const g=new T.BufferGeometry()
 for(const [k,a,z] of [['position',P,3],['normal',N,3],['color',K,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,z))
 g.setIndex(J)
 const m=new T.Mesh(g,skin);m.name='いのち球';m.castShadow=true;scene.add(m)
 // 30mより遠くでは、厚さ8mmの切り口は1画素より細いので描かない
 const near=J.length,far=near-edge.length;m.onBeforeRender=(r,s,c)=>g.setDrawRange(0,Math.hypot(c.position.x-C[0],c.position.y-C[1],c.position.z-C[2])>30?far:near)
 return m
}
// 金箔。上は白銀、下へ行くほど金。色は撮影者2人の写真を高さごとに測った比。夜は足元の赤い投光器で光る。丘と投光器も同じ塗りを使い、式を増やさない（U.x: 0内側 2金箔 3彫り線 4壁の館名 5丘 6灯）
export function goldLeaf(light){
 const mat=light.material(17,null,[1,1,1],true),first=mat.onBeforeCompile,key=mat.customProgramCacheKey
 mat.side=T.FrontSide // 閉じた形だけなので、裏側は塗らない
 mat.onBeforeCompile=(s,r)=>{
  first.call(mat,s,r)
  const swap=(a,b)=>{if(!s.fragmentShader.includes(a))throw Error('いのち球の塗り: '+a);s.fragmentShader=s.fragmentShader.replace(a,()=>b)}
  swap('void main(){',`float leafCell(vec3 p){p=fract(p*vec3(.1031,.1137,.0973));p+=dot(p,p.yzx+33.3);return fract((p.x+p.y)*p.z);}
float leafNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(leafCell(i),leafCell(i+vec3(1,0,0)),f.x),mix(leafCell(i+vec3(0,1,0)),leafCell(i+vec3(1,1,0)),f.x),f.y),mix(mix(leafCell(i+vec3(0,0,1)),leafCell(i+vec3(1,0,1)),f.x),mix(leafCell(i+vec3(0,1,1)),leafCell(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){`)
  // 板は三角の面でなく球の向きで光らせる。葉だけは1枚ずつの傾きを残す
  swap('vec3 view=normalize(cameraPosition-P);',`if(U.x>1.5&&U.x<3.5){vec3 q=normalize(P-vec3(${C.join()}));n=normalize(mix(n,q*sign(dot(q,n)),U.y>.14&&U.y<.92?.55:1.));}
  vec3 view=normalize(cameraPosition-P);`)
  swap('float lambert=sat(dot(n,sun));',`float leafed=step(1.5,U.x)*step(U.x,3.5);
  if(leafed>.5){
    vec3 d=normalize(P-vec3(${C.join()}));
    float high=smoothstep(-.42,.62,d.y);
    vec3 foil=mix(vec3(.855,.735,.545),vec3(.705,.708,.680),high);
    foil=mix(foil,vec3(.660,.578,.405),smoothstep(-.70,-.86,d.y));
    vec3 G=P-vec3(${C.join()});float worn=leafNoise(G*9.+40.)*.6+leafNoise(G*31.+90.)*.4;
    vec2 q=vec2(atan(d.z,d.x)*max(.25,sqrt(1.-d.y*d.y)),asin(d.y))*16.1;
    vec2 e=abs(fract(q)-.5);
    float fine=1.-smoothstep(4.,16.,dist);
    foil*=.965+.06*worn+.035*(leafCell(vec3(floor(q),7.))-.5)+.03*fine*smoothstep(.48,.497,max(e.x,e.y));
    if(U.y>.14)foil*=mix(vec3(1.),vec3(.84,.81,.75),U.y*(.35+.65*smoothstep(.42,.66,worn*.5+(leafNoise(G.yzx*61.+G.zxy*38.+170.)*.6+leafNoise(G.zxy*150.-G*70.+60.)*.4)*.5)));
    base=foil*(U.x>2.5?vec3(.68,.65,.60):vec3(1.));
  }
  float lambert=sat(dot(n,sun));`)
  swap('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`if(leafed>.5&&U.x<2.5){
    vec3 G=(P-vec3(${C.join()}))*46.+90.;float grain=leafNoise(G)-.5;
    vec3 m=normalize(n+.05*vec3(grain,.7*fract(grain*7.)-.35,-grain)),b=reflect(-view,m);
    vec3 above=atmosphere(normalize(vec3(b.x*.14,max(b.y,.0)*.4+.5,b.z*.14)));
    vec3 seen=mix(vec3(.76,.72,.67)*mix(vec3(1.),light,.6),above,smoothstep(-.30,.42,b.y));
    float lobe=pow(sat(dot(m,normalize(view+sun))),26.)*vis;
    result=mix(result,base*1.55*seen,.46)+base*key*lobe*.95;
  }
  float lit=max(after,night);
  // 内側と柱は、すき間から入る光で真っ黒にならない（会場2人と移設後1人の写真）
  if(U.x>3.5&&U.x<4.5)result+=base*vec3(.163,.151,.132)*occ*(1.-after); // 後ろの壁と同じ、日陰の空の光
  if(U.x<.5)result+=base*vec3(.125,.120,.118)*(1.-min(1.,lit));
  if(lit>.01){
    vec3 d=normalize(P-vec3(${C.join()})),lamp=vec3(1.55,.27,.035);float turn=atan(d.z,d.x);
    if(U.x>5.5)result+=vec3(1.7,.85,.40)*lit;
    else if(U.x>4.5)result+=base*lamp*.42*exp(-dot(P.xz-vec3(${C.join()}).xz,P.xz-vec3(${C.join()}).xz)*.16)*lit;
    else if(U.x>3.5)result+=base*vec3(.02,.012,.006)*lit;
    else if(U.x>1.5){float spot=pow(.5+.5*cos(turn*12.-3.351),5.)*exp(-pow((d.y+.42)*4.6,2.));result+=base*(lamp*(.05+.80*pow(sat(.34-.62*n.y),1.5))+vec3(1.5,.62,.10)*spot*.75)*lit;}
    else result+=base*lamp*(.18+.30*sat(-d.y+.2))*lit;
  }
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);`)
 }
 mat.customProgramCacheKey=()=>(key?key.call(mat):'')+'いのち球'
 return mat
}
