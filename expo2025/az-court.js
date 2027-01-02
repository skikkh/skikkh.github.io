import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {azBanks,azFigures,pathHeight} from './az-way.js'
import {buildVenueNormals} from './normal-fast.js'

// 4203 にはフランス館の彫刻なども含まれる。C07 の7基だけを一時的に縮退させる。
function hideProxies(ring,local){
 const g=ring.find(m=>m.userData.group===208)?.geometry
 if(!g?.index?.array)return
 const idx=g.index.array,p=g.attributes.position,save=[]
 const inside=Array.from({length:p.count},(_,j)=>{
  const [u,y,v]=local([p.getX(j),p.getY(j),p.getZ(j)])
  return u>1&&u<20&&v> -13&&v< -1.9&&y<3.4
 })
 for(let j=0;j<idx.length;j+=3)if(inside[idx[j]]&&inside[idx[j+1]]&&inside[idx[j+2]])save.push([j,idx[j+1],idx[j+2]])
 if(save.length!==996)return
 for(const [j] of save)idx[j+1]=idx[j+2]=idx[j]
 g.index.needsUpdate=true
 return ()=>{
  for(const [j,a,b] of save){idx[j+1]=a;idx[j+2]=b}
  g.index.needsUpdate=true
 }
}
const patina=`
uniform sampler2D carving;
float reliefAt(vec2 uv,float cloth,float num){
 // 右肩のヴェール、胴着、裾で糸目と縁の図柄を変える。
 vec2 q=uv;
 float amplitude=0.,rows=1.;
 if(cloth==1.){
  float count=num==0.?7.:num==1.?13.:num==4.?8.:num==6.?6.:9.;
  float repeatY=num==4.?1.2:num==1.?3.12:num==2.?2.41:1.79;
  q=vec2(q.x*count,(q.y-.051)*repeatY);
  amplitude=(num==1.||num==6.)?1.-smoothstep(.28,.395,uv.y):1.;
  rows=num==2.||num==3.?1.:0.;
 }else if(cloth==2.){
  q*=vec2(5.,1.7);
  amplitude=1.-smoothstep(.355,.46,abs(uv.x-.5));
  rows=num==0.||num==4.?0.:1.;
 }else if(cloth==3.){
  q*=vec2(6.,2.);
  amplitude=1.-smoothstep(.035,.17,min(uv.y,min(uv.x,1.-uv.x)));
 }
 vec2 tile=.012+.474*fract(q*vec2(1.,-1.))+vec2(.5*rows,0.);
 vec2 freq=fwidth(q);
 if(uv.y<.052&&cloth>0.&&cloth<4.){
  tile=vec2(.494*fract(q.x),.506+uv.y*4.68);
  amplitude=1.;
 }
 if(cloth==2.&&abs(uv.y-.266)<.026){
  tile=vec2(.494*fract(q.x),.77+(uv.y-.24)*4.17);
  amplitude=1.;
 }
 float relief=texture2D(carving,tile).r-.525;
 // 遠くでは微細な溝だけを弱める。
 return relief*amplitude*(1.-smoothstep(.065,.25,max(freq.x,freq.y)));
}
void main(){
 if(P.y<captureFloor)discard;
 vec3 V=normalize(cameraPosition-P),N=normalize(toolNormal);
 if(dot(N,V)<0.)N=-N;
 float k=floor(part+.5),id=floor(k*.125),cloth=k-id*8.;
 float cut=reliefAt(U,cloth,id);
 vec3 dx=dFdx(P),dy=dFdy(P);
 vec3 tx=cross(dy,N),ty=cross(N,dx);
 float area=dot(dx,tx);
 vec3 offset=tx*dFdx(cut)+ty*dFdy(cut);
 N=normalize(N-.0075*sign(area)*offset/max(.00000012,abs(area)));
 vec3 R=reflect(-V,N);
 float edge=pow(1.-sat(dot(V,N)),3.);
 float sky=sat(dot(normalize(vec3(.12,.79,.6)),N));
 float wash=.68+.16*N.y+.13*sky;
 float portal=pow(sat(abs(R.x*.9869+.1613*R.z)),13.);
 float rim=pow(sat(abs(R.x*.1613-.9869*R.z)),17.);
 float sparkle=pow(sat(dot(normalize(vec3(.34,.81,-.53)),R)),55.);
 float fill=pow(sat(dot(normalize(vec3(-.26,.48,.84)),R)),40.);
 float contact=mix(.5,1.,smoothstep(.25,.42,P.y));
 float shade=col.r*contact*(1.+.35*cut);
 float comb=cloth==4.?1.21:cloth==5.?.87:1.;
 float shine=(.42*portal+.32*rim+.19*edge+.58*sparkle+.42*fill)*comb;
 // 昼は赤みの強い茶色。来場者の写真3枚（撮影者3人）と協会の実写で、白い床を1とした緑/赤 .32〜.63、青/赤 .25〜.38
 vec3 body=vec3(.47,.285,.178)*wash;
 vec3 c=body+vec3(.94,.565,.350)*shine*.34;
 float skirt=1.-smoothstep(.78,2.48,P.y);
 vec3 uplight=id==0.?vec3(.262,.196,.954):id==1.?vec3(.391,.154,.772):
  id==2.?vec3(.562,.122,.468):id==3.?vec3(.373,.069,.283):
  id==4.?vec3(.368,.108,.724):id==5.?vec3(.944,.073,.216):vec3(.675,.098,.274);
 vec3 gold=vec3(.734,.368,.206)*(wash-.042)+vec3(1.07,.933,.73)*shine*1.14;
 gold+=skirt*(.49+.735*sat(-N.y)+.342*edge)*uplight;
 gold+=uplight*.175*sat(-N.y+.41*portal+.16*rim);
 gold+=pow(sat(dot(normalize(vec3(-.48,.759,.45)),R)),58.)*vec3(1.39,1.2,.711);
 c=mix(c,gold,max(after,night))*shade;
 gl_FragColor=vec4(haze(c,P),1.);
}
`
// 水鏡は七像の形状を共有する。水面と視線の交点に投影して水盤内だけに制限。
// 地面より低い仮想像を通常の深度で描くと舗装に隠れるため、実際の反射面に置く。
const reflected=`
void main(){
 if(cameraPosition.y<.16||cameraPosition.y>13.||P.y<captureFloor)discard;
 vec2 delta=P.xz-vec2(69.757835,-234.61142);
 float u=dot(delta,vec2(-.16132155,.9869019)),v=dot(delta,vec2(-.9869019,-.16132155));
 float bankR=u<.275?-4.076:u<3.21?-4.626:u<5.88?-2.878:u<8.79?-4.626:u<11.683?-3.939:u<14.612?-5.176:u<17.27?-4.589:-5.95;
 float bankL=u<.382?-10.504:u<3.302?-11.121:u<6.303?-9.764:u<8.996?-11.266:u<11.795?-10.364:u<14.596?-10.654:u<17.683?-9.506:-8.999;
 if(u< -3.046||u>20.18||v>2.39-.044*u||v< -14.19||v<bankR&&v>bankL)discard;
 vec3 eye=normalize(cameraPosition-P),n=normalize(toolNormal);
 float f=abs(dot(eye,n));
 vec3 c=mix(vec3(.303,.164,.106),vec3(.38,.175,.069),max(after,night));
 gl_FragColor=vec4(haze(c*(.37+.45*f)+.068*pow(1.-f,3.),P),1.);
}`
// 変わらない支点に対して像と水鏡だけを回す。3体目は格子で手ぶれを除き、手の振幅から周期を約36秒と推定。
// 5と7は背面から右プロフィールを経て正面へ。2は横顔からの短い範囲での推定。
// 個々の位相は固定資料がなく、同一時点で衣装と姿勢を見比べられる向きとした。
const phase=[.11,-.17,.075,.21,-.12,.164,-.113].map((a,j)=>a+(j%2?Math.PI:0)+1.40877)
const direction=[1,1,1,1,-1,1,-1]
function shapeData(buf,detail){
 const items=[]
 let at=0
 for(let id=0;id<7;id++){
  const view=new DataView(buf,at),n=view.getUint32(0,true),f=view.getUint32(4,true)
  if(!n||!f||n>32000||f>60000||at+8+10*n+6*f>buf.byteLength)throw Error('C07 七像の形状データ')
  at+=8
  const v=new Int16Array(buf,at,n*3),b=new Uint8Array(buf,at+n*6,n*4)
  const pos=new Float32Array(n*3),uv=new Uint8Array(n*2),kind=new Uint8Array(n)
  for(let k=0;k<3;k++){
   let x=0
   for(let i=0;i<n;i++)pos[3*i+k]=(x+=v[k*n+i])/7500
  }
  for(let i=0;i<n;i++){kind[i]=8*id+b[i];uv[2*i]=b[2*n+i];uv[2*i+1]=b[3*n+i]}
  at+=10*n
  const idx=new Uint16Array(buf,at,3*f)
  for(let i=1;i<idx.length;i++)idx[i]+=idx[i-1]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  g.setAttribute('kind',new T.BufferAttribute(kind,1))
  g.setAttribute('tone',new T.BufferAttribute(b.slice(n,2*n),1))
  g.setIndex(new T.BufferAttribute(idx,1))
  buildVenueNormals(g)
  items.push(g)
  at+=6*f
 }
 if(at+(detail?512*512:0)!==buf.byteLength)throw Error('C07 彫りの寸法')
 if(detail){
  const texture=new T.DataTexture(new Uint8Array(buf,at).slice(),512,512,T.RedFormat)
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  items.relief=texture
 }
 return items
}
function mirror(parts,pivots,material,light){
 let vertexCount=0,count=0
 for(const g of parts){vertexCount+=g.attributes.position.count;count+=g.index.count}
 const positions=new Float32Array(vertexCount*3),centers=new Float32Array(vertexCount*2)
 const kind=new Uint8Array(vertexCount),idx=new Uint16Array(count)
 let k=0,t=0
 for(let j=0;j<7;j++){
  const g=parts[j],v=g.attributes.position.array,p=pivots[j]
  const c=Math.cos(phase[j]),s=Math.sin(phase[j])
  for(const i of g.index.array)idx[t++]=k+i
  for(let i=0;i<v.length;i+=3){
   positions[3*k]=c*v[i]+s*v[i+2]+p.x
   positions[3*k+1]=v[i+1]+p.y
   positions[3*k+2]=c*v[i+2]-s*v[i]+p.z
   centers[2*k]=p.x;centers[2*k+1]=p.z
   kind[k++]=direction[j]<0?1:0
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setAttribute('uv',new T.BufferAttribute(centers,2))
 g.setAttribute('kind',new T.BufferAttribute(kind,1))
 g.setIndex(new T.BufferAttribute(idx,1))
 buildVenueNormals(g)
 const mat=material(light,reflected,{allowOverride:false})
 mat.uniforms.spin={value:new T.Vector2(1,0)}
 mat.vertexShader='uniform vec2 spin;\n'+mat.vertexShader.replace('P=world.xyz;',`
  vec2 cs=vec2(spin.x,spin.y*(1.-kind*2.));
  mat2 turn=mat2(cs.x,-cs.y,cs.y,cs.x);
  world.xz=uv+turn*(world.xz-uv);
  toolNormal.xz=turn*toolNormal.xz;
  float h=.1165+.0032/(1.+world.y);
  vec3 target=vec3(world.x,.227-world.y,world.z);
  world.xyz=mix(cameraPosition,target,(cameraPosition.y-h)/max(.01,cameraPosition.y-target.y));
  P=world.xyz;
 `)
 const m=new T.Mesh(g,mat)
 m.name='C07 水盤に映る七像'
 return m
}
export async function sculpture({xyz,material,light,local,ring,signal}){
 const buf=await unpack('az-figures',signal)
 if(signal.aborted)return
 const restore=hideProxies(ring,local)
 if(!restore)return
 let low
 try{low=shapeData(buf,false)}catch(err){restore();throw err}
 const pivots=azFigures.map(([x,z])=>new T.Vector3(...xyz([x,.243,z])))
 const m=mirror(low,pivots,material,light)
 const finish=material(light,patina)
 finish.vertexShader='attribute float tone;\n'+finish.vertexShader.replace('col=vec3(1.);','col=vec3(tone/183.);')
 finish.uniforms.carving={value:null}
 const figures=low.map((g,j)=>{
  const q=new T.Mesh(g,finish)
  q.name='C07 水盤の七像 '+(j+1);q.userData.group=4
  q.position.copy(pivots[j]);m.add(q)
  return q
 })
 let high,req,ready,distances=[]
 function release(){
  req?.abort();req=ready=undefined
  if(!high)return
  for(let j=0;j<7;j++){figures[j].geometry=low[j];high[j].dispose()}
  high.relief.dispose();finish.uniforms.carving.value=null
  high=undefined
 }
 function choose(){
  if(high)for(let j=0;j<7;j++){
   const q=figures[j],close=distances[j]<(q.geometry===high[j]?7.1:6.25)
   q.geometry=close?high[j]:low[j]
  }
 }
 m.geometry.addEventListener('dispose',()=>{
  release();restore();finish.dispose()
  for(const g of low)g.dispose()
 })
 m.azView=(pos,seconds,visible)=>{
  const spin=m.material.uniforms.spin.value
  const angle=((seconds-73)%36)*Math.PI/18
  spin.set(Math.cos(angle),Math.sin(angle))
  let nearest=Infinity
  for(let j=0;j<7;j++){
   const p=pivots[j],a=direction[j]*angle+phase[j]
   figures[j].rotation.y=a
   distances[j]=Math.hypot(pos.x-p.x,pos.z-p.z,Math.max(0,pos.y-3.6))
   nearest=Math.min(nearest,distances[j])
  }
  m.material.visible=visible
  if(nearest<7.3&&!req&&!signal.aborted){
   const token=(req=new AbortController()).signal
   ready=unpack('az-gowns',token).then(data=>{
    if(token.aborted||signal.aborted)return
    high=shapeData(data,true);finish.uniforms.carving.value=high.relief
    choose()
    light.refresh()
   }).catch(err=>{if(!token.aborted&&!signal.aborted)console.warn('C07 衣紋',err)})
  }
  if(nearest>11&&req)release()
  choose()
  return ready
 }
 return m
}
const paving=`
uniform mat4 nearTransform;
uniform sampler2D closeShadow;
float stripe(vec2 q,float width){
 vec2 w=max(fwidth(q),vec2(.0001)),d=abs(fract(q+.5)-.5);
 vec2 line=clamp((width-d)/w+.5,0.,1.);
 return max(line.x,line.y);
}
float shadeAt(vec3 p){
 vec3 a=(nearTransform*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(a.x-.5),abs(a.y-.5))>.493)return .3;
 vec2 px=1./vec2(textureSize(closeShadow,0));
 float answer=0.;
 for(int i=0;i<4;i++)answer+=smoothstep(-.00005,.00004,texture2D(closeShadow,a.xy+vec2(float(i%2)-.5,float(i/2)-.5)*px).r-a.z+.000073);
 return .25*answer;
}
void main(){
 if(P.y<captureFloor)discard;
 float power=max(night,after);
 vec3 V=normalize(cameraPosition-P),N=normalize(cross(dFdx(P),dFdy(P)));
 vec2 q=U;
 float f=pow(1.-sat(dot(N,V)),4.);
 vec3 c;
 if(part<.5){
  float cloud=sin(6.2*q.y+sin(5.*q.x)+1.6*sin(2.*q.x+q.y))*.5+.5;
  float vein=sin(22.*q.x-14.*q.y+6.*cloud+sin(14.*q.x))*.5+.5;
  float seams=stripe(q/vec2(1.2,.6),.002);
  float shade=mix(shadeAt(P),.85,power);
  float arch=abs(fract((q.x-.65)/2.8+.5)-.5)*2.8;
  float tone=.74+.28*shade-.088*seams-.03*cloud-.034*pow(vein,6.)*cloud;
  vec3 day=vec3(.931,.935,.953)*tone*mix(1.,.78+.15*shade,smoothstep(-.6,2.4,q.x)); // azUnder 弧の中は格子に空を遮られて暗い
  vec3 dark=vec3(.422,.414,.458)*tone+vec3(.109,.095,.123)*arch;
  c=mix(day,dark,power)+.094*f;
 }else if(part<1.5){
  // 水平面上で反射した視線を最寄りのアーチ面と交差させる。
  vec3 R=reflect(-V,vec3(0.,1.,0.));
  vec2 ray=vec2(dot(R.xz,vec2(-.16132155,.9869019)),dot(R.xz,vec2(-.9869019,-.16132155)));
  float side=sign(ray.x);
  float x0=side>0.?max(0.,ceil((q.x-3.1)/2.8)*2.8+3.1):floor((q.x-1.)/2.8)*2.8+1.;
  if(q.x<0.&&side>0.)x0=0.;
  if(q.x>1.1&&q.x<3.1&&side<0.)x0=1.1;
  float a=(x0-q.x)/max(abs(ray.x),.0001)*side;
  float b=(ray.y>0.?0.-q.y:-13.79-q.y)/max(abs(ray.y),.0001)*sign(ray.y);
  float u=q.x+b*ray.x;
  float col=min(abs(u-.55)-.55,abs(fract((u-.65)/2.8+.5)-.5)*2.8-.35);
  bool end=b>0.&&b<a&&col<=.0&&u>0.&&u<18.;
  float d=end?b:a;
  float h=P.y+d*R.y,z=q.y+d*ray.y;
  vec2 at=vec2(h,end?u:z)/.231;
  float grid=max(stripe(at,.073),stripe(vec2(at.x+at.y,at.x-at.y)*.7071,.069));
  float lattice=(1.-smoothstep(11.5,12.1,h))*smoothstep(.32,.45,h);
  if(!end)lattice*=smoothstep(-13.85,-13.71,z)*(1.-smoothstep(-.13,0.,z))*step(0.,x0)*step(x0,20.);
  if(!end&&(z< -1.6&&z> -11.2))lattice*=smoothstep(2.4,8.2,h);
  c=mix(vec3(.027,.032,.048)+mix(.094,.31,f)*vec3(.78,.89,1.)*(.46+.54*R.y),vec3(.022,.019,.027),power);
  float inside=step(q.x,20.2);
  vec3 metallic=mix(vec3(.28,.297,.319),vec3(.338,.243,.162),power);
  c=mix(c,mix(vec3(.027,.033,.042),metallic,grid),.71*lattice*inside);
  float base=length(vec2(abs(fract((q.x-.65)/2.8+.5)-.5)*2.8,min(abs(q.y+.73),abs(q.y+13.05))));
  c*=.49+.51*smoothstep(.16,.69,base);
 }else if(part<2.5)c=vec3(.036,.031,.041)+.1*f;
 else if(part<3.5)c=mix(vec3(.738,.736,.722),vec3(.355,.344,.32),power);
 else if(part<4.5)c=vec3(.266,.275,.292)+.39*f+.234*max(N.y,.0);
 else if(part<5.5)c=vec3(.57,.038,.060)*(.54+.44*abs(N.y));
 else c=vec3(.092,.095,.099);
 gl_FragColor=vec4(haze(c,P),1.);
}`
function floor(g,x1,x2,z1,z2,y1,y2){
 const q=[[x1,y1,z1],[x2,y2,z1],[x2,y2,z2],[x1,y1,z2]]
 g.face(0,q,q.map(([u,,v])=>[u,v]))
}
export function court({Parts,material,light},pools){
 const g=new Parts()
 for(const tri of pools){
  const top=tri.every(q=>q[1]>.107&&q[1]<.119)
  g.face(top?1:3,tri,tri.map(([u,,v])=>[u,v]))
 }
 // 水盤の左右で異なる折れに沿って白い床を張る。
 const steps=[...new Set(azBanks.flatMap(a=>a.map(q=>q[0])))].sort((a,b)=>a-b)
 const edge=(a,x)=>a.filter(row=>row[0]<=x).at(-1)[1]
 const y=pathHeight
 for(let i=1;i<steps.length;i++){
  const a=steps[i-1],b=steps[i],l=edge(azBanks[1],a),r=edge(azBanks[0],a)
  floor(g,a,b,l,r,y(a),y(b))
  for(const z of [l,r])g.beam(3,[a,y(a)+.013,z],[b,y(b)+.013,z],.115,.079)
 }
 for(const bank of azBanks)for(let j=1;j<bank.length-1;j++){
  const [a,z]=bank[j]
  g.beam(3,[a,y(a)+.013,bank[j-1][1]],[a,y(a)+.013,z],.115,.079)
 }
 for(let i=0;i<7;i++){
  const [a,c]=azFigures[i]
  g.box(2,a,.111,c,1.004,.089,1.004)
  g.box(6,a,.2,c,.988,.014,.988)
  g.box(2,a,.214,c,.998,.009,.998)
  // 固定の黒い角台と裾の境。回転部の機構は見える円弧だけにとどめる。
  for(let j=0;j<32;j++){
   const at=(n,y,r)=>[a+r*Math.cos(Math.PI*n/16),y,c+r*Math.sin(Math.PI*n/16)]
   g.face(6,[at(j,.223,.455),at(j+1,.223,.455),at(j+1,.243,.436),at(j,.243,.436)])
   g.face(2,[at(j,.243,.436),at(j+1,.243,.436),[a,.243,c]])
  }
 }
 floor(g,30.96,37.64,-.42,.48,.114,.114)
 g.face(0,[[30.96,.114,.48],[37.64,.114,.48],[37.64,.018,1.49],[30.96,.018,1.49]],[[30.96,.48],[37.64,.48],[37.64,1.49],[30.96,1.49]])
 return g.mesh('回廊の床・二つの水盤',material(light,paving))
}
