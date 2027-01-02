// オーストラリア館（31群）の正面。白い膜が波打つひだの壁。
// 元の形（ひだの山と谷の位置、アーチの縁）はそのまま使い、面を細かく分けて、山と谷の間がなめらかに曲がって見える向きを与える。
// 元は1枚の写真の濃淡と、面の継ぎ目に出るぎざぎざの黒い線で描かれていた。実物に黒い線はない。
// 色の根拠: 協会の360度実写526・528（朝の横からの日差し）、リングの上のRU-out22（曇り）。白い膜で、青みは空の映り込み。
import * as T from './lib/three.module.min.js'
import {register} from './ext-c-one.js'
const O=[-102.96172333,-254.71366882],E=[-.99433920747,-.10625133529],F=[.10625133529,-.99433920747]
const at=(x,z)=>[(x-O[0])*E[0]+(z-O[1])*E[1],(x-O[0])*F[0]+(z-O[1])*F[1]]
// 膜の三角形の番号。館名の立体の文字は、側面と裏面を先に除くと正面だけが離れた島になる。残る最大のまとまりが膜。
export function membraneFaces(p,U,I){
 const root=[],find=a=>{while(root[a]!==a)a=root[a]=root[root[a]];return a},ids=new Map(),faces=[]
 const id=i=>{const k=`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;let v=ids.get(k);if(v===undefined){v=root.length;root.push(v);ids.set(k,v)}return v}
 for(let i=0;i<I.length;i+=3){
  const t=[I[i],I[i+1],I[i+2]]
  if(!t.every(k=>U.getX(k)<.2115&&U.getY(k)>.7075&&U.getY(k)<.8112))continue
  const v=t.map(k=>[p.getX(k),p.getY(k),p.getZ(k)]),m=[v[1][0]-v[0][0],v[1][1]-v[0][1],v[1][2]-v[0][2]],n=[v[2][0]-v[0][0],v[2][1]-v[0][1],v[2][2]-v[0][2]],q=[m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0]]
  if(q[0]*F[0]+q[2]*F[1]<.3*Math.hypot(...q))continue
  const [a,b,c]=t.map(id);root[find(a)]=find(b);root[find(b)]=find(c);faces.push([i,a])
 }
 const size=new Map(),area=i=>{const v=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])]),m=v[1].map((q,j)=>q-v[0][j]),n=v[2].map((q,j)=>q-v[0][j]);return .5*Math.hypot(m[1]*n[2]-m[2]*n[1],m[2]*n[0]-m[0]*n[2],m[0]*n[1]-m[1]*n[0])}
 for(const [i,a]of faces){const r=find(a);size.set(r,(size.get(r)||0)+area(i))}
 let best=-1,most=0;for(const [r,s]of size)if(s>most){most=s;best=r}
 return {faces:faces.filter(([,a])=>find(a)===best).map(([i])=>i),area:most}
}
// 膜の奥行きを10cmの升に写し、ひだの向きを滑らかにして頂点の向きを作る。
export function membraneShape(p,I,faces){
 const D=.1,nx=345,ny=162,H=new Float32Array(nx*ny).fill(NaN),tri=faces.map(i=>[0,1,2].map(k=>{const j=I[i+k],[u,o]=at(p.getX(j),p.getZ(j));return [u,p.getY(j),o]}))
 for(const [a,b,c]of tri){
  const w=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(w)<1e-7)continue
  for(let j=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])/D));j<ny&&j*D<=Math.max(a[1],b[1],c[1]);j++)for(let i=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])/D));i<nx&&i*D<=Math.max(a[0],b[0],c[0]);i++){
   const s=((b[1]-c[1])*(i*D-c[0])+(c[0]-b[0])*(j*D-c[1]))/w,t=((c[1]-a[1])*(i*D-c[0])+(a[0]-c[0])*(j*D-c[1]))/w
   if(s>=-1e-4&&t>=-1e-4&&s+t<=1.0001)H[i+nx*j]=s*a[2]+t*b[2]+(1-s-t)*c[2]
  }
 }
 // 測った範囲の中だけで平均する。横は狭く、縦は長くならし、ひだに沿った細かな折れだけを消す。
 const blur=(G,r,dx,dy)=>{const R=new Float32Array(G.length).fill(NaN);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(G[i+nx*j]!==G[i+nx*j])continue;let s=0,w=0;for(let k=-r;k<=r;k++){const a=i+k*dx,b=j+k*dy;if(a<0||b<0||a>=nx||b>=ny)continue;const v=G[a+nx*b];if(v!==v)continue;const q=Math.exp(-2*k*k/(r*r));s+=q*v;w+=q}R[i+nx*j]=s/w}return R}
 const G=blur(blur(H,3,1,0),7,0,1)
 const height=(i,j)=>i<0||j<0||i>=nx||j>=ny?NaN:G[i+nx*j]
 const slope=(i,j,dx,dy)=>{const a=height(i-dx,j-dy),b=height(i+dx,j+dy),c=height(i,j);if(a===a&&b===b)return (b-a)/(2*D);if(b===b&&c===c)return (b-c)/D;if(a===a&&c===c)return (c-a)/D;return NaN}
 const tilt=(u,y)=>{
  const a=Math.floor(u/D),b=Math.floor(y/D),s=u/D-a,t=y/D-b;let gu=0,gy=0,w=0
  for(let r=0;r<4&&!w;r++)for(let j=-r;j<=1+r;j++)for(let i=-r;i<=1+r;i++){const q=(r?1:(i?s:1-s)*(j?t:1-t))+1e-6,m=slope(a+i,b+j,1,0),n=slope(a+i,b+j,0,1);if(m===m&&n===n){gu+=q*m;gy+=q*n;w+=q}}
  return w?[gu/w,gy/w]:[0,0]
 }
 const P=[],N=[],J=[],n=4
 for(const [a,b,c]of tri){
  const first=P.length/3
  for(let j=0;j<=n;j++)for(let i=0;i<=n-j;i++){
   const s=i/n,t=j/n,q=[0,1,2].map(k=>a[k]+(b[k]-a[k])*s+(c[k]-a[k])*t),[gu,gy]=tilt(q[0],q[1]),l=Math.hypot(gu,gy,1)
   P.push(O[0]+E[0]*q[0]+F[0]*q[2],q[1],O[1]+E[1]*q[0]+F[1]*q[2]);N.push((F[0]-gu*E[0])/l,-gy/l,(F[1]-gu*E[1])/l)
  }
  const id=(i,j)=>first+j*(n+1)-j*(j-1)/2+i
  for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){J.push(id(i,j),id(i+1,j),id(i,j+1));if(i<n-j-1)J.push(id(i+1,j),id(i+1,j+1),id(i,j+1))}
 }
 return {P,N,J}
}
// 角の水玉の壁画。dotAt は壁の左端からの距離と高さ(m)。離れて見る軽い形（ext-c-far-rest.js）でも使う。
export const cornerPicture=`       vec3 dotTone=vec3(.90,.86,.82);
       float dotA=length((dotAt-vec2(1.42,6.65))*vec2(1.,1.12));
       if(dotA<1.64&&dotA>1.27)dotTone=vec3(.78,.046,.25);
       if(dotA<1.04&&dotA>.73)dotTone=vec3(.76,.081,.009);
       if(length((dotAt-vec2(4.9,4.43))*vec2(1.04,.64))<1.63)dotTone=vec3(.89,.025,.313);
       if(length(dotAt-vec2(3.84,7.72))<.68)dotTone=vec3(.97,.64,.027);
       if(length(dotAt-vec2(2.78,5.01))<.24)dotTone=vec3(.93,.052,.022);
       if(length(dotAt-vec2(2.51,4.39))<.33)dotTone=vec3(.066,.24,.47);
       float dotB=length((dotAt-vec2(1.43,4.07))*vec2(.96,1.08));
       if(dotB<.58&&dotB>.218)dotTone=vec3(.81,.096,.046);
       if(length(dotAt-vec2(2.38,3.49))<.421)dotTone=vec3(.96,.63,.021);
       if(length(dotAt-vec2(1.21,2.84))<.712)dotTone=vec3(.08,.232,.46);
       if(length(dotAt-vec2(2.57,2.69))<.266)dotTone=vec3(.8,.051,.009);
       if(length(dotAt-vec2(2.86,2.09))<.277)dotTone=vec3(.15,.35,.53);
       float dotC=length(dotAt-vec2(1.83,1.74));
       if(dotC<.55&&(dotC>.389||dotC<.29&&dotC>.13))dotTone=vec3(.863,.129,.053);
       if(length((dotAt-vec2(1.52,.714))*vec2(.86,1.68))<.71)dotTone=vec3(.984,.62,.031);
       if(length(dotAt-vec2(3.71,.43))<.98)dotTone=vec3(.819,.079,.052);
`
// 正面の右の角の水玉の壁画。近くの形（australia-visit.js の id 22）は約30m離れると外れ、膜の色に塗りつぶされた古い写真が黒と黄土色の染みになって見えていた。
// 同じ絵を元の壁にも描く。形と色は近くの形と同じ。座標は館の前庭の(u,d)。
// 色を見て塗り分ける式（正面のすきま、インドネシア館の木の壁）が後に走ると壁画の色が変わるため、名前を最後の塗りに付けて、全部の塗りの後に描く。
register('farRest:corner',`
    if(mapped&&P.y<15.8&&P.y> -.1&&P.x< -128.&&P.x> -138.&&P.z> -260.&&P.z< -249.){
      vec2 cornerAt=P.xz-vec2(-102.96172333,-254.71366882);
      float cornerU=-.99433920747*cornerAt.x-.10625133529*cornerAt.y,cornerD=.10625133529*cornerAt.x-.99433920747*cornerAt.y;
      if(cornerU>29.2&&cornerU<33.6&&cornerD> -.36&&cornerD<.08&&abs(dot(n.xz,vec2(.10625133529,-.99433920747)))>.9){
        vec2 dotAt=vec2(cornerU-29.3,P.y);
${cornerPicture}        base=sqrt(dotTone)*.92;
      }
    }`,['indonesia'])
export function australiaMembrane(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-31-0');if(!base||base.userData.membrane)return
 base.userData.membrane=true
 const g=base.geometry,I=g.index.array,{faces,area}=membraneFaces(g.attributes.position,g.attributes.uv,I)
 if(area<330||area>400)throw Error('オーストラリア館の膜の面を確認 '+area)
 const {P,N,J}=membraneShape(g.attributes.position,I,faces),b=new T.BufferGeometry()
 b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setIndex(J)
 for(const i of faces)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 const mat=light.material(9,null,[.858,.862,.900]);mat.side=T.DoubleSide
 const last='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!mat.fragmentShader.includes(last))throw Error('オーストラリア館の膜の材質を確認')
 // 夜は足元から赤桃、上へ紫の灯り。元の配色を残し、明暗だけをひだの向きから作る。
 mat.fragmentShader=mat.fragmentShader.replace(last,`
  float hemRise=smoothstep(2.5,11.5,P.y+(-119.-P.x)*.12);
  vec3 hemLamp=mix(mix(vec3(.97,.27,.36),vec3(.80,.10,.68),hemRise),vec3(.44,.20,.40),smoothstep(-129.,-135.5,P.x)*smoothstep(9.,14.5,P.y));
  float hemFold=clamp(.92+.62*dot(normalize(toolNormal),vec3(-.99433921,0.,-.10625134)),.45,1.35);
  result=mix(result,hemLamp*(.55+.5*hemFold),.88*max(night,after));
  `+last)
 const m=new T.Mesh(b,mat);m.name='オーストラリア館の膜のひだ';m.position.copy(base.position).negate();base.add(m)
}
