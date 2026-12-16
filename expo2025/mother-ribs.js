// E05 三菱未来館。East-062で店舗の右に見える面。架構と折板を別々に描く。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const sign=[1028,196,[[[0,156,0,182,14,180,185,181,185,156]],[[212,147,223,163,243,157,262,148,282,164,278,167,249,173,208,176,217,195,268,188,303,177,344,189,391,194,393,185,399,174,359,172,330,166,330,164,354,148,367,135,354,124,296,125,308,110,288,103,274,119,260,129,236,141],[281,141,332,141,322,149,306,157]],[[28,82,28,106,157,106,157,82]],[[206,115,216,132,244,124,263,113,275,102,283,90,312,90,314,109,321,114,341,116,380,115,390,111,393,106,394,96,376,92,375,97,370,101,339,102,333,99,333,91,395,91,395,73,312,74,312,64,378,65,378,48,312,49,312,38,289,38,289,49,226,48,226,65,289,64,290,73,210,73,210,91,260,91,254,98,239,107]],[[14,13,14,38,170,38,170,13]],[[875,2,866,16,852,30,834,43,841,66,848,61,850,62,850,167,837,169,841,191,902,174,905,175,910,189,928,180,920,160,905,134,888,141,896,155,895,157,875,163,870,162,871,130,919,130,919,57,896,58,894,56,895,40,876,40,875,58,854,57,887,23,898,37,914,52,924,37,924,62,932,63,934,66,933,195,954,195,955,185,999,185,1000,195,1022,195,1021,125,955,125,954,110,1014,110,1013,64,1027,63,1027,19,985,20,985,2,962,2,962,20,924,20,924,32,904,14,896,2],[954,145,999,144,1000,165,955,166],[870,102,898,101,899,112,897,114,872,114,870,112],[870,75,898,74,899,84,897,86,871,86],[954,73,992,72,993,90,991,92,956,92,954,90],[945,40,1006,39,1007,53,1005,55,946,55]],[[639,22,639,44,710,44,710,88,708,90,676,89,691,82,674,46,656,54,668,79,670,90,629,89,629,111,696,111,685,125,668,141,647,156,626,167,639,187,651,181,676,163,698,141,709,125,710,176,708,194,733,194,732,124,746,143,766,162,784,175,807,187,820,166,796,155,777,143,745,111,817,111,817,89,772,90,771,88,788,54,767,48,762,62,746,90,732,89,733,43,807,44,807,22,733,23,733,1,709,1,709,23]],[[432,27,432,50,498,49,499,78,421,78,421,101,488,101,477,116,457,136,431,155,415,163,428,184,465,158,485,138,498,120,498,194,523,194,521,174,522,118,535,137,555,157,574,172,597,185,610,163,585,151,565,137,547,120,532,101,604,101,604,78,521,78,521,51,523,49,593,50,593,27,522,28,522,1,498,1,498,28]],[[209,13,209,32,256,31,256,42,279,42,279,31,324,31,324,42,346,42,347,31,397,32,397,13,346,14,346,1,324,1,324,14,279,14,279,1,256,1,256,14]]]]
export function motherRibs(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base?.geometry.index||meshes.some(m=>m.name==='E05 表架構'))return
 const p=base.geometry.attributes.position,I=base.geometry.index.array
 const x=551.785828,z=-21.944029,s=-.12385663,c=-.99230012,w=37.66514
 // 住友館の除外処理で索引数が変わるため、面番号を固定しない。
 const marks=[[7.75046,7.06442],[31.46950,8.74392],[.41175,4.07055],[19.32620,5.53616],[36.68584,6.97258]]
 const old=new Set()
 for(let t=0;t<I.length;t+=3){
  let u=0,h=0,n=0
  for(let k=0;k<3;k++){
   const i=I[t+k],dx=p.getX(i)-x,dz=p.getZ(i)-z
   if(Math.abs(dx*s+dz*c)>.003||dx*c-dz*s<-.001||dx*c-dz*s>w+.001)break
   u+=dx*c-dz*s;h+=p.getY(i);n++
  }
  if(n!==3)continue
  const m=marks.find(([a,b])=>Math.abs(u/3-a)<.003&&Math.abs(h/3-b)<.003)
  if(m){old.add(t/3);marks.splice(marks.indexOf(m),1)}
 }
 if(marks.length)return
 function edge(points){
  return u=>{
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[r,h]=points[i]
    if(u<=r||i===points.length-1)return b+(h-b)*(u-a)/(r-a)
   }
  }
 }
 const upper=edge([[0,9.39378],[22.01614,10.3779],[w,11.04487]])
 const lower=edge([[0,1.39629],[1.23524,1.42158],[34.72723,4.809],[w,5.06388]])
 const P=[],U=[],J=[]
 function point(u,y,d,k){
  const i=P.length/3
  P.push(x+c*u+s*d,y,z+c*d-s*u);U.push(k,u)
  return i
 }
 function quad(k,...corners){
  const [a,b,c,d]=corners.map(q=>point(...q,k))
  J.push(a,b,c,a,c,d)
 }
 function section(k,a,b,low,hi,back,front){
  const l=[a,low(a)],r=[b,low(b)],t=[a,hi(a)],h=[b,hi(b)]
  quad(k,[...l,front],[...r,front],[...h,front],[...t,front])
  quad(k,[...l,back],[...t,back],[...h,back],[...r,back])
  for(const [m,n]of [[l,r],[r,h],[h,t],[t,l]])quad(k,[...m,back],[...n,back],[...n,front],[...m,front])
 }
 // 写真の見付けから18区画。折板の枚数は拡大時の反復から1区画8山と近似。
 const bay=w/18
 for(let j=0;j<=18;j++){
  const a=j*bay
  section(0,Math.max(0,a-.077),Math.min(w,a+.077),u=>lower(u)+.154,u=>upper(u)-.139,-.181,0)
 }
 for(const [a,b]of [[0,1.23524],[1.23524,22.01614],[22.01614,34.72723],[34.72723,w]]){
  section(0,a,b,lower,u=>lower(u)+.154,-.181,0)
  section(0,a,b,u=>upper(u)-.139,upper,-.181,0)
 }
 // 横材は下の傾斜を横切らず、写真で確認できる縦材間で止める。
 const rails=[[3.39,0,5],[4.92,0,13],[6.44,0,18],[7.98,0,18],[9.51,8,18]]
 for(const [y,start,end]of rails){
  for(let i=start;i<end;i++){
   const a=i*bay+.077,b=(i+1)*bay-.077,mid=u=>y-.0178*u
   section(0,a,b,u=>mid(u)-.057,u=>mid(u)+.057,-.13,-.018)
  }
 }
 const [W,H,shapes]=sign
 function letter(paths){
  const loops=paths.map(path=>{
   const a=[]
   for(let i=0;i<path.length;i+=2)a.push(new T.Vector2(1.736+2.604*path[i]/W,8.725-.52*path[i+1]/H))
   return a
  })
  const front=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
  const ids=loops.flat().map(v=>point(v.x,v.y,.168,1))
  for(const [a,b,c]of front)J.push(ids[a],ids[b],ids[c])
  for(const loop of loops)for(let j=0;j<loop.length;j++){
   const a=loop[j],b=loop[(j+1)%loop.length]
   quad(2,[a.x,a.y,.083],[b.x,b.y,.083],[b.x,b.y,.168],[a.x,a.y,.168])
  }
 }
 for(const paths of shapes)letter(paths)
 for(let i=0;i<3;i++){
  const angle=i*2*Math.PI/3
  const path=[[0,0],[-.0915,.1585],[0,.317],[.0915,.1585]].map(([u,v])=>[1.142+u*Math.cos(angle)+v*Math.sin(angle),8.406+v*Math.cos(angle)-u*Math.sin(angle)])
  quad(1,...path.map(q=>[...q,.168]))
  for(let j=0;j<4;j++){
   const a=path[j],b=path[(j+1)%4]
   quad(2,[...a,.083],[...b,.083],[...b,.168],[...a,.168])
  }
 }
 // 館名直下の取付線は写真で判読可能な範囲に限定。
 section(2,.834,4.334,()=>8.362,()=>8.414,.078,.083)
 for(const j of [1,2])section(2,bay*j-.022,bay*j+.022,()=>8.365,()=>8.411,0,.078)
 function add(name,clear,frag){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(J.slice())
  const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:clear,depthWrite:!clear,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    float dark=max(after,night);
    vec3 n=normalize(cross(dFdx(P),dFdy(P)));
    `+frag+`
   }`})
  if(clear)mat.forceSinglePass=true
  const item=new T.Mesh(geo,mat);item.name=name;item.userData.group=46
  meshes.push(item)
  P.length=U.length=J.length=0
 }
 add('E05 表架構',false,`
   vec3 steel=vec3(.472,.485,.505)*(.68+.42*max(0.,dot(sun,n)));
   vec3 col=mix(steel,vec3(.114,.095,.078),dark);
   if(U.x==1.)col=mix(vec3(.84,.854,.87),vec3(.91,.94,.967),dark);
   if(U.x==2.)col*=.54;
   gl_FragColor=vec4(haze(col,P),1.);
 `)
 const pitch=bay/8
 for(let i=0;i<144;i++){
  const steps=[[0,.005],[.33,.005],[.48,.078],[.8,.078],[1,.005]]
  for(let j=0;j<4;j++){
   const [a,d]=steps[j],[b,e]=steps[j+1],u=(i+a)*pitch,r=(i+b)*pitch
   quad(0,[u,lower(u),d],[r,lower(r),e],[r,upper(r),e],[u,upper(u),d])
  }
 }
 // 実際に作った鋼材の直前は内部の光が遮られる。視線を柱面・横材へ戻して判定する。
 const projected=rails.map(([y,a,b])=>`
   if(crossU>=${(a*bay).toFixed(5)}&&crossU<=${(b*bay).toFixed(5)})
    dim=max(dim,1.-smoothstep(.033,.09+blurY,abs(crossY-${y.toFixed(2)})));`).join('')
 add('E05 折板',true,`
   float detail=1.-smoothstep(.035,.129,fwidth(U.y));
   vec3 faceNormal=vec3(-.123857,0.,-.9923);
   float reflection=dot(n,faceNormal);
   float fac=.5+.5*dot(sun,mix(faceNormal,n,detail));
   vec3 day=vec3(.666,.706,.766)*(.76+.27*fac+detail*.155*(reflection-.65));
   vec3 tangent=vec3(-.9923,0.,.123857);
   float depth=dot(P.xz-vec2(551.785828,-21.944029),faceNormal.xz);
   vec3 back=(P-cameraPosition)/max(.1,dot(cameraPosition-P,faceNormal));
   float atPost=U.y+depth*dot(back,tangent);
   float crossU=U.y+(depth+.018)*dot(back,tangent);
   float crossY=P.y+(depth+.018)*back.y+.0178*crossU;
   float blurX=min(.095,.46*fwidth(atPost)),blurY=min(.095,.46*fwidth(crossY));
   float dim=1.-smoothstep(.046,.097+blurX,abs(fract(atPost/${bay}+.5)-.5)*${bay});
   ${projected}
   float occlusion=dim*smoothstep(.09,.43,dot(normalize(cameraPosition-P),faceNormal));
   float glow=exp(-.034*pow(abs(P.y-6.9),2.))*(.84+.16*smoothstep(6.,23.,U.y))*(1.-.46*occlusion);
   vec3 col=mix(day,vec3(1.17,.942,.646)*glow*(1.+detail*.125*(reflection-.65)),dark);
   gl_FragColor=vec4(haze(col,P),mix(.52,.638,dark)+.07*detail*(1.-reflection));
 `)
 for(const t of old)I[t*3+1]=I[t*3+2]=I[t*3]
 base.geometry.index.needsUpdate=true
}
