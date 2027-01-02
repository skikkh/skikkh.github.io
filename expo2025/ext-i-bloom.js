// 東ゲート広場、NTT（エヌ・ティ・ティ）館の東の花の立体。公式の作品「Bloom Paradise. Flower of Hope」（作者 Jun T. Lai）。元の3Dには無かった。
// 協会の360度実写 133-3（北から）、134-2・134-3（西から）、協会の作品紹介の写真（東から）の3方向で、形、色の並び、寸法を決めた。
// 台の外径3.67m・高さ0.14m、花びら12枚（先端の半径1.82m・高さ1.68m）、つぼみ12個（半径0.97m）は133-3の画素から計算。中心は大阪市の空中写真とも一致（差0.5m）。
// 写っていない所: 冠の胴の10枚の色のうち、向き160度と-128度の2枚は推定。
import * as T from './lib/three.module.min.js'
import {varying,air,vert} from './light.js'
export const bloom=[456.4,-159.0]
export const bloomAt=(x,z)=>(x-bloom[0])**2+(z-bloom[1])**2<2.02**2
const deg=Math.PI/180,FX=.3258,FZ=.9454
// 向き0は北の地点133の方向。正は、そこから見て右（西）。
const dir=a=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [-FX*c-FZ*s,-FZ*c+FX*s]}
const K={blue:[.10,.21,.64],teal:[.06,.47,.54],orange:[.86,.21,.05],green:[.22,.60,.19],sky:[.10,.58,.69],lime:[.49,.71,.08],crimson:[.78,.12,.24],amber:[.90,.50,.04],purple:[.27,.13,.57],pink:[.80,.17,.42],red:[.76,.06,.14],magenta:[.64,.06,.40],indigo:[.15,.14,.52],stem:[.62,.02,.24],drum:[.20,.10,.40],gold:[.78,.52,.06],spike:[.34,.03,.06],rim:[.23,.26,.30]}
// 画面では色が強く出るので、写真の色に寄るまで淡くする。
for(const n in K)if(n!=='rim')K[n]=K[n].map(v=>.80*v**.58)
const petals=['blue','magenta','red','pink','purple','amber','crimson','lime','sky','green','orange','teal']
const buds=[['purple','teal'],['amber','purple'],['sky','blue'],['red','green'],['crimson','lime'],['green','green'],['magenta','indigo'],['lime','teal'],['magenta','green'],['blue','lime'],['orange','teal'],['teal','magenta']]
const gores=['blue','amber','teal','lime','magenta','purple','blue','amber','teal','green']
const TOP=.14,MIRROR=1.589,OUT=1.834
export function bloomShape(){
 const P=[],N=[],C=[],I=[]
 const put=(p,n,k)=>{const l=Math.hypot(...n)||1;P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);C.push(...k);return P.length/3-1}
 // 格子状の面。at(i,j) は位置。法線は隣の差から求める。向きは out で外へそろえる。
 const grid=(m,n,at,k,out,wrap)=>{
  const s=P.length/3,e=1e-3
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const u=i/m,v=j/n,p=at(u,v),a=at(Math.max(0,u-e),v),b=at(Math.min(1,u+e),v),c=at(u,wrap?v-e:Math.max(0,v-e)),d=at(u,wrap?v+e:Math.min(1,v+e))
   const x=b.map((q,t)=>q-a[t]),y=d.map((q,t)=>q-c[t]);let q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
   const o=out(u,v,p);if(Math.hypot(...q)<1e-12)q=o;if(q[0]*o[0]+q[1]*o[1]+q[2]*o[2]<0)q=q.map(t=>-t)
   put(p,q,typeof k==='function'?k(u,v):k)
  }
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const a=s+i*(n+1)+j,b=a+1,c=a+n+1,d=c+1
   for(const t of [[a,b,d],[a,d,c]]){
    const [p,q,r]=t.map(h=>P.slice(3*h,3*h+3)),x=q.map((g,h)=>g-p[h]),y=r.map((g,h)=>g-p[h]),w=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
    const f=t.reduce((g,h)=>g+w[0]*N[3*h]+w[1]*N[3*h+1]+w[2]*N[3*h+2],0);I.push(...(f<0?[t[0],t[2],t[1]]:t))
   }
  }
 }
 // 折れ線をなめらかに通る曲線。
 const curve=L=>t=>{const x=Math.min(.99999,Math.max(0,t))*(L.length-1),i=Math.floor(x),f=x-i,g=q=>L[Math.max(0,Math.min(L.length-1,q))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return b.map((v,h)=>v+.5*f*(c[h]-a[h]+f*(2*a[h]-5*v+4*c[h]-d[h]+f*(3*(v-c[h])+d[h]-a[h]))))}
 // 花びら。外側は丸く、内側は縁のある平たい舟形。
 const line=curve([[.30,.44],[.62,.475],[.95,.555],[1.25,.705],[1.51,.93],[1.69,1.20],[1.79,1.47],[1.82,1.69]])
 const wide=curve([[.075],[.09],[.112],[.136],[.156],[.168],[.170],[.160],[.150]])
 petals.forEach((name,i)=>{
  const [dx,dz]=dir(-10+30*i),k=K[name],inner=k.map(v=>v*1.06)
  const mid=u=>{const [r,y]=line(u),[a,b]=line(Math.max(0,u-.01)),[c,d]=line(Math.min(1,u+.01)),l=Math.hypot(c-a,d-b);return [r,y,(d-b)/l,-(c-a)/l]}
  const at=(u,v)=>{
   const [r,y,nr,ny]=mid(u),q=2*Math.PI*v,s=Math.sin(q),c=Math.cos(q),w=wide(u)[0]*(u>.86?Math.sqrt(Math.max(0,1-((u-.86)/.14)**2)):1)
   const h=c>0?w*.95*c:w*.24*c,o=r+nr*h,e=y+ny*h
   return [dx*o-dz*w*s,e,dz*o+dx*w*s]
  }
  grid(28,20,(u,v)=>at(1-(1-u)**1.5,v),(u,v)=>Math.cos(2*Math.PI*v)>0?k:inner,(u,v)=>{const [,,nr,ny]=mid(1-(1-u)**1.5),c=Math.cos(2*Math.PI*v),s=Math.sin(2*Math.PI*v);return [dx*nr*c-dz*s,ny*c,dz*nr*c+dx*s]},true)
 })
 // 幹。南北にゆるく曲がる。北への寄りは、東と西の写真で左右が逆になることから。
 const lean=curve([[0],[-.07],[-.09],[.01],[.17],[.225],[.22]]),shift=y=>lean((y-.46)/(2.12-.46))[0],[nx,nz]=dir(0)
 const lathe=(rows,k,n=24,m=rows.length-1,flute=0)=>{const f=curve(rows);grid(m*2,n,(u,v)=>{const [r,y]=f(u),a=2*Math.PI*v,s=shift(Math.min(2.12,Math.max(.46,y))),q=r*(1+flute*Math.cos(12*a));return [nx*s+Math.cos(a)*q,y,nz*s+Math.sin(a)*q]},k,(u,v)=>{const a=2*Math.PI*v,[r0,y0]=f(Math.max(0,u-.01)),[r1,y1]=f(Math.min(1,u+.01));return [Math.cos(a)*(y1-y0),-(r1-r0),Math.sin(a)*(y1-y0)]},true)}
 lathe([[.205,.44],[.19,.62],[.172,.85],[.162,1.1],[.158,1.35],[.155,1.58],[.165,1.8],[.19,1.98],[.21,2.05]],K.stem,72,8,.035)
 lathe([[.20,2.03],[.245,2.04],[.255,2.075],[.245,2.115],[.20,2.12]],K.gold,28)
 // 冠の胴。10枚の色。境目は浅い溝。
 {const f=curve([[.20,2.11],[.285,2.18],[.35,2.29],[.372,2.41],[.345,2.53],[.265,2.63],[.12,2.685],[.0,2.69]]),n=60,s=.20,B=dir(-20)
  const base=Math.atan2(B[1],B[0])
  for(let g=0;g<10;g++){const a0=base-(g-.5)*36*deg,k=K[gores[g]]
   grid(12,6,(u,v)=>{const [r,y]=f(u),a=a0-v*36*deg,q=r*(1-.045*Math.abs(2*v-1)**6);return [nx*s+Math.cos(a)*q,y,nz*s+Math.sin(a)*q]},k,(u,v)=>{const a=a0-v*36*deg,[r,y]=f(u);return [Math.cos(a)*r,(y-2.38)*1.2,Math.sin(a)*r]})}
  // 先の暗い赤の星形。
  for(let i=0;i<14;i++){const a=i/14*2*Math.PI,w=.055,o=(r,y,b)=>[nx*s+Math.cos(a)*r-Math.sin(a)*b,y,nz*s+Math.sin(a)*r+Math.cos(a)*b],q=[o(.10,2.66,-w),o(.10,2.66,w),o(.31+.02*(i%2),2.80+.03*(i%2),0),o(.13,2.70,0)]
   for(const [x,y,z] of [[0,3,2],[3,1,2],[0,1,2],[0,1,3]]){const p=[q[x],q[y],q[z]],u=p[1].map((v,h)=>v-p[0][h]),v=p[2].map((t,h)=>t-p[0][h]);let e=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const up=z===2&&(y===3||x===3)?1:-1;if(e[1]*up<0){e=e.map(t=>-t);p.reverse()};I.push(...p.map(t=>put(t,e,K.spike)))}}
 }
 // つぼみと茎。北が少し高い。
 buds.forEach(([name,stalk],i)=>{
  const a=5+30*i,[dx,dz]=dir(a),y=2.38+.17*Math.cos(a*deg),bx=dx*.97,bz=dz*.97
  const f=curve([[.0,-.20],[.075,-.19],[.15,-.12],[.178,-.02],[.158,.09],[.105,.18],[.045,.25],[.0,.28]])
  grid(14,18,(u,v)=>{const [r,h]=f(u),q=2*Math.PI*v;return [bx+Math.cos(q)*r,y+h,bz+Math.sin(q)*r]},K[name],(u,v)=>{const q=2*Math.PI*v,[r0,y0]=f(Math.max(0,u-.01)),[r1,y1]=f(Math.min(1,u+.01));return [Math.cos(q)*(y1-y0),-(r1-r0),Math.sin(q)*(y1-y0)]},true)
  const s=.18,A=[nx*s+dx*.07,1.53,nz*s+dz*.07],M=[nx*s*.8+dx*.55,1.50,nz*s*.8+dz*.55],Q=[dx*.93,y-.62,dz*.93],Z=[bx,y-.17,bz],g=t=>A.map((q,h)=>q*(1-t)**3+3*M[h]*t*(1-t)**2+3*Q[h]*t*t*(1-t)+Z[h]*t**3)
  grid(12,10,(u,v)=>{const p=g(u),a=g(Math.max(0,u-.02)),b=g(Math.min(1,u+.02)),t=b.map((q,h)=>q-a[h]),l=Math.hypot(...t),h=[-dz,0,dx],e=t.map(q=>q/l),w=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],q=2*Math.PI*v,r=.05;return p.map((x,j)=>x+r*(Math.cos(q)*h[j]+Math.sin(q)*w[j]))},K[stalk],(u,v,p)=>{const c=g(u);return p.map((x,j)=>x-c[j])},true)
 })
 // 付け根の太鼓と留めねじ。
 const disc=(r0,r1,y,k,n=64)=>grid(1,n,(u,v)=>{const a=2*Math.PI*v,r=r0+(r1-r0)*u;return [Math.cos(a)*r,y,Math.sin(a)*r]},k,()=>[0,1,0],true)
 const wall=(r,y0,y1,k,n=64)=>grid(1,n,(u,v)=>{const a=2*Math.PI*v;return [Math.cos(a)*r,y0+(y1-y0)*u,Math.sin(a)*r]},k,(u,v)=>[Math.cos(2*Math.PI*v),0,Math.sin(2*Math.PI*v)],true)
 wall(.43,TOP,.45,K.drum,40);disc(0,.43,.45,K.drum,40)
 for(let i=0;i<16;i++){const a=i/16*2*Math.PI,c=Math.cos(a),s=Math.sin(a);grid(2,8,(u,v)=>{const q=2*Math.PI*v,r=.014*Math.sin(u*Math.PI/2),d=.432+.007*Math.cos(u*Math.PI/2);return [c*d-s*r*Math.cos(q),.27+r*Math.sin(q),s*d+c*r*Math.cos(q)]},[.42,.36,.55],()=>[c,0,s],true)}
 const cut=I.length
 // 灰色の台。映り込みには入れない。
 wall(OUT,-.05,TOP-.008,K.rim,96);disc(MIRROR,OUT-.008,TOP,K.rim,96);grid(1,96,(u,v)=>{const a=2*Math.PI*v,r=OUT-.008*u;return [Math.cos(a)*r,TOP-.008+.008*u,Math.sin(a)*r]},K.rim,(u,v)=>[Math.cos(2*Math.PI*v),1,Math.sin(2*Math.PI*v)],true)
 return {P,N,C,I,cut}
}
export function flowerOfHope(scene,light,ground){
 const {P,N,C,I,cut}=bloomShape(),[x,z]=bloom,y=ground(x,z)||0,G=(index)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(index);g.computeBoundingSphere();return g}
 // 透明な上塗りのつや。空と床の映り込みと、太陽の照り返し。
 const paint=light.material(10,null,[1,1,1],true),end='if(any(isnan(result))'
 if(!paint.fragmentShader.includes(end))throw Error('花の立体の塗装')
 paint.fragmentShader=paint.fragmentShader.replace(end,`if(P.y>${(y+TOP+.02).toFixed(3)}){
  vec3 coatR=reflect(-view,n);float coatF=.045+.80*pow(1.-sat(dot(n,view)),5.);
  vec3 coatS=mix(vec3(.40,.40,.42)*(1.-.86*max(after,night)),atmosphere(normalize(vec3(coatR.x,max(coatR.y,.03),coatR.z))),smoothstep(-.06,.10,coatR.y));
  result=mix(result,coatS,coatF)+vec3(1.,.94,.82)*vis*(1.-after)*(.75*pow(sat(dot(coatR,sun)),260.)+.06*pow(sat(dot(coatR,sun)),24.));
 }
 `+end)
 const body=new T.Mesh(G(I),paint);body.position.set(x,y,z);body.name='東ゲート広場の花の立体';scene.add(body)
 // 台の鏡。空と、低い角度では周りの木立の暗い色を映す。
 const own={uniforms:light.uniforms,side:T.DoubleSide,allowOverride:false}
 const look=`
 uniform float captureFloor;
 vec3 shine(vec3 R){
  vec3 s=atmosphere(normalize(vec3(R.x,max(R.y,.02),R.z)));
  float tree=1.-smoothstep(.10,.30,R.y+.05*sin(atan(R.z,R.x)*9.)+.03*sin(atan(R.z,R.x)*23.));
  return mix(s,mix(vec3(.20,.24,.19),vec3(.035,.045,.06),max(after,night)),tree*.72);
 }`
 const plate=new T.Mesh(new T.CircleGeometry(MIRROR,96).rotateX(-Math.PI/2),new T.ShaderMaterial({...own,vertexShader:vert,fragmentShader:varying+air+look+`
 void main(){
  if(P.y<captureFloor)discard;
  vec3 R=reflect(normalize(P-cameraPosition),vec3(0.,1.,0.));
  gl_FragColor=vec4(haze(shine(R)*.90,P),1.);
 }`}))
 plate.position.set(x,y+TOP-.002,z);plate.name='花の立体の鏡の台';scene.add(plate)
 // 映り込み。像を鏡の面で折り返し、視線と面の交点に置く（az-court.js の水鏡と同じ方法）。
 const h=(y+TOP).toFixed(4)
 const twin=new T.Mesh(G(I.slice(0,cut)),new T.ShaderMaterial({...own,vertexColors:true,vertexShader:vert.replace('P=world.xyz;',`
  vec3 target=vec3(world.x,2.*${h}-world.y,world.z);
  float level=${h}+.002+.12/(1.+distance(target,cameraPosition));
  if(cameraPosition.y>level+.05)world.xyz=mix(cameraPosition,target,(cameraPosition.y-level)/(cameraPosition.y-target.y));
  P=world.xyz;`),fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(cameraPosition.y<${(y+TOP+.1).toFixed(3)}||cameraPosition.y>40.||P.y<captureFloor||distance(P.xz,vec2(${x.toFixed(2)},${z.toFixed(2)}))>${MIRROR})discard;
  vec3 n=normalize(toolNormal),v=normalize(P-cameraPosition);v.y=-v.y;if(dot(n,v)>0.)n=-n;
  float d=sat(dot(n,sun));
  vec3 day=col*(vec3(.60,.63,.67)+.20*n.y+vec3(.62,.57,.50)*d);
  vec3 c=mix(day,col*vec3(.12,.13,.17),max(after,night));
  gl_FragColor=vec4(haze(c*.88,P),1.);
 }`}))
 twin.position.set(x,y,z);twin.name='花の立体の映り込み';twin.castShadow=false
 const far=new T.LOD();far.position.set(x,y,z);twin.position.set(0,0,0);far.addLevel(twin,0);far.addLevel(new T.Object3D(),55);scene.add(far)
 return body
}
