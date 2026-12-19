import * as T from './lib/three.module.min.js'
import {parkNonTree} from './park-seats.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'

// 10 cm 方眼の柱断面。最後の値は照明の付く面の内向き法線（+X から +Z へ）。
const columns=[
  [-23.917,42.279,1.347],[-17.167,44.468,2.461],[-30.557,46.952,.763],
  [-14.467,52.073,3.119],[-35.295,53.551,.481],[-14.401,60.205,3.258],
  [-38.844,60.984,.429],[-15.768,68.32,3.367],[-41.309,68.804,.215],
  [-18.245,76.136,-2.743],[-42.689,76.929,.115],[-21.776,83.567,-2.583],
  [-42.60,85.042,-.101],[-26.505,90.179,-2.38],[-39.909,92.659,-.665],
  [-33.134,94.838,-1.846]
]
const X=-28.54,Z=68.55,turn=.3062,cs=Math.cos(turn),sn=Math.sin(turn)
const A=14.35,B=30.2,channelA=6.2,channelB=13.15,N=256,tau=Math.PI*2
const V=(...v)=>new T.Vector3(...v)
const toWorld=(u,y,v)=>V(X+cs*u-sn*v,y,Z+sn*u+cs*v)
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
function radius(x,z){
  return Math.hypot(((x-X)*cs+(z-Z)*sn)/A,((z-Z)*cs-(x-X)*sn)/B)
}
// 基準地盤を外周の高さに合わせる。測量は高さ15cm刻みのため等高線間を補間。
function height(r){
  return .153*(Math.hypot(r,.075)-Math.hypot(1,.075))+.348*(ease(.28,1,r)-1)
}
function level(x,z){
  if(!(Math.abs(x-X)<19&&Math.abs(z-Z)<31))return
  const r=radius(x,z)
  if(r<=1)return Math.min(0,height(r))
}
function blocked(x,z){
  if(!(Math.abs(x-X)<17&&Math.abs(z-Z)<29))return false
  for(const [a,b,r] of columns){
    const u=x-a,v=z-b
    if(u*u+v*v>1)continue
    const dx=Math.max(0,Math.abs(u*Math.cos(r)+v*Math.sin(r))-.30)
    const dz=Math.max(0,Math.abs(v*Math.cos(r)-u*Math.sin(r))-.30)
    if(dx*dx+dz*dz<.24*.24)return true
  }
  return false
}
export function inochiTree(x,z){
  if(parkNonTree(x,z))return true
  return Math.abs(x-X)<17&&Math.abs(z-Z)<29&&columns.some(([u,v])=>(x-u)**2+(z-v)**2<.5**2)
}
// island の外周と影用深度パスが同じ開口を使う。輪郭は下の床の最終列と一致。
function rim(i){
  const t=tau*i/N
  return toWorld(A*Math.cos(t),0,B*Math.sin(t))
}
// 島の複数の穴と楕円を一括で三角形分割すると長い対角線が広場を横切る。
// 島には四角い開口だけを設け、その内側の舗装は別に分割する。
const windowCorners=[[-47,37],[-10,37],[-10,100],[-47,100]].map(([x,z])=>new T.Vector2(x,-z))
export function inochiOpening(shape){
  shape.holes.push(new T.Path(windowCorners))
}
export const inochiGLSL=`
  vec2 inochiLocal(vec2 xz){
    vec2 d=xz-vec2(${X},${Z});
    return mat2(${cs},${-sn},${sn},${cs})*d;
  }
  bool inochiInside(vec2 xz){return length(inochiLocal(xz)/vec2(${A},${B}))<1.;}
  float inochiSlot(vec2 p){
    vec2 q=p/vec2(${channelA},${channelB});
    float r=length(q);
    return (r-1.)*max(.001,r)/max(.0001,length(q/vec2(${channelA},${channelB})));
  }
`
const lamps=`
  float parkLight=max(night,smoothstep(.15,.82,after));
  vec3 lampColor=mix(vec3(1.,.663,.186),vec3(.993,.948,.90),night);
`
function mesh(group,geometry,material,name){
  const m=new T.Mesh(geometry,material)
  m.name=name;group.add(m)
  return m
}
function batch(group,geometry,material,name){
  const transforms=[]
  function add(p,w,h,d,axis){
    const q=new T.Quaternion()
    if(typeof axis==='number')q.setFromAxisAngle(V(0,1,0),axis)
    else if(axis)q.setFromUnitVectors(V(0,1,0),axis)
    transforms.push(new T.Matrix4().compose(p,q,V(w,h,d)))
  }
  add.finish=()=>{
    const m=new T.InstancedMesh(geometry,material,transforms.length)
    transforms.forEach((matrix,i)=>m.setMatrixAt(i,matrix))
    m.name=name;m.computeBoundingSphere();group.add(m)
    return m
  }
  return add
}
function surface(group,light){
  // 201～216。目地が止まる輪郭は傾斜の端と異なる。段差は加えず、両面の頂点を共有する。
  const seam=[],outer=[],c=Math.cos(.3053),s=Math.sin(.3053)
  for(let i=0;i<N;i++){
    const t=tau*i/N,u=13.38*Math.cos(t),v=30.62*Math.sin(t)
    const x=-28.56+c*u-s*v,z=68.61+s*u+c*v
    seam.push(V(x,level(x,z)??0,z))
    outer.push(toWorld(1.03*A*Math.cos(t),0,1.03*B*Math.sin(t)))
  }
  const surround=new T.Shape(windowCorners)
  surround.holes.push(new T.Path(outer.map(p=>new T.Vector2(p.x,-p.z))))
  const flat=new T.ShapeGeometry(surround)
  flat.rotateX(-Math.PI/2)
  // 外周の小割を同じ勾配に沿って延ばす。外側の水平面と一括描画。
  const xyz=Array.from(flat.attributes.position.array),faces=Array.from(flat.index.array)
  const start=xyz.length/3
  for(let j=0;j<=4;j++)for(let i=0;i<N;i++){
    const p=seam[i],q=outer[i],x=p.x+(q.x-p.x)*j/4,z=p.z+(q.z-p.z)*j/4
    xyz.push(x,level(x,z)??0,z)
    if(j){
      const a=start+j*N+i,b=start+j*N+(i+1)%N
      faces.push(a-N,b,a,b,a-N,b-N)
    }
  }
  const apron=new T.BufferGeometry()
  apron.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  apron.setIndex(faces);apron.computeVertexNormals()
  mesh(group,apron,light.material(1),'いのちパーク・外周舗装')
  const pos=[],index=[],illum=[]
  const steps=60
  function vertex(p){
    pos.push(p.x,p.y,p.z)
    let pool=0
    for(const [x,z,a] of columns){
      const dx=p.x-x,dz=p.z-z,u=dx*Math.cos(a)+dz*Math.sin(a),v=dz*Math.cos(a)-dx*Math.sin(a)
      pool+=Math.exp(-.195*(u-2.72)**2-.111*v*v)*ease(-.8,1.1,u)
    }
    illum.push(pool,1,1)
  }
  vertex(V(X,height(0),Z))
  for(let j=1;j<=steps;j++)for(let i=0;i<N;i++){
    const p=rim(i),r=j/64
    if(j<=55)vertex(V(X+(p.x-X)*r,height(r),Z+(p.z-Z)*r))
    else{
      const q=seam[i],x0=X+(p.x-X)*55/64,z0=Z+(p.z-Z)*55/64
      const x=x0+(q.x-x0)*(j-55)/(steps-55),z=z0+(q.z-z0)*(j-55)/(steps-55)
      vertex(V(x,level(x,z)??0,z))
    }
    const a=1+(j-1)*N+i,b=1+(j-1)*N+(i+1)%N
    if(j===1)index.push(0,b,a)
    else index.push(a-N,b,a,b,a-N,b-N)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(illum,3))
  g.setIndex(index);g.computeVertexNormals()
  const mat=light.material(1,null,[1,1,1],true)
  // 専用メッシュは外部舗装のタイル法線を引き継がない。既存の照明、濡れ、影を再利用する。
  const src=mat.fragmentShader
  const to=src.indexOf('  #elif !defined(FACADES)',src.indexOf('void main(){'))
  const from=src.lastIndexOf('  #ifdef PAVING',to)
  if(from<0||to<0)throw Error('いのちパークの舗装シェーダーを確認してください')
  mat.fragmentShader=(src.slice(0,from)+`
  #ifdef PAVING
    vec2 localPark=inochiLocal(P.xz);
    float edge=abs(inochiSlot(localPark));
    float aa=max(.001,fwidth(edge));
    vec2 grainAt=localPark*1.783;
    vec3 fines=texture2D(grain,grainAt).rgb;
    vec3 wash=texture2D(grain,localPark*.213).rgb;
    float tintGrit=noise2(localPark*174.);
    float closeGrit=1.-smoothstep(.004,.021,length(fwidth(localPark)));
    // 207～216。外周の小割との相対色を合わせる。噴霧・灯具と粒の座標は共通。
    // 柱際の両面。公式201～216と点群の内外で粒側がやや暗い。陰影と霧は従来の計算を使う。
    base=walkFine*.96*(.912+.049*fines.g+.083*wash.r+.05*sampleGrit.r);
    // 207-1、208-1、214-0。近距離の粒が消える距離で、表面の明暗のまとまりを残す。
    float clump=1.-smoothstep(.016,.049,length(fwidth(localPark)));
    base+=vec3(tintGrit*.296*closeGrit+noise2(localPark*78.)*.208*clump);
    base*=mix(.66,1.,smoothstep(.19,.31+aa,edge));
    if(dist<48.)washAggregate(base,n,P.xz,.48,length(fwidth(P.xz)),rain);
    vitrified=.42;
  `+src.slice(to)).replace('void main(){',inochiGLSL+'void main(){')
    .replace('openCrack*=boards||mapped?0.:(1.-ring)*(1.-apron);','openCrack=0.;')
    .replace('if(any(isnan(result))',lamps+`
      result+=parkLight*lampColor*(base*(.133+col.r*.95)+.15*exp(-edge*3.7));
      if(any(isnan(result))`)
  mesh(group,g,mat,'いのちパーク・洗い出しの斜面')
}
function lit(light,strength){
  return new T.ShaderMaterial({
    uniforms:light.uniforms,
    vertexShader:`void main(){
      vec4 v=vec4(position,1.);
      #ifdef USE_INSTANCING
        v=instanceMatrix*v;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*v;
    }`,
    fragmentShader:`uniform float night,after;
      void main(){${lamps}
        gl_FragColor=vec4(mix(vec3(.32,.31,.28),${strength.toFixed(3)}*lampColor,parkLight),1.);
      }`
  })
}
function pillars(group,light){
  const wood=light.material(16)
  wood.vertexShader=wood.vertexShader.replace('world=instanceMatrix*world;',
    'world=instanceMatrix*world; U.y+=fract(dot(instanceMatrix[3].xz,vec2(.237,.821)));')
  wood.fragmentShader=wood.fragmentShader.replace('float lambert=sat',`
    vec2 board=vec2(U.y*1.84,U.x*.143);
    float strip=board.y*13.;
    vec2 sampleAt=vec2(board.x,(floor(strip)+.092+.816*fract(strip))/13.);
    vec3 timber=textureGrad(wood,sampleAt,dFdx(board),dFdy(board)).rgb;
    base=vec3(.823,.672,.543)*(.326+1.04*dot(timber,vec3(.22,.69,.09)));
    gloss=.032;
    float lambert=sat`).replace('if(any(isnan(result))',lamps+`
    result+=parkLight*base*lampColor*(.188+.515*exp(-2.4*abs(P.y-6.67)));
    if(any(isnan(result))`)
  const post=batch(group,new RoundedBoxGeometry(.60,8.15,.60,1,.008),wood,'いのちパーク・木柱')
  const cream=light.material(5,null,[.80,.76,.67])
  const mount=batch(group,new T.BoxGeometry(),cream,'いのちパーク・照明支持部')
  const tube=batch(group,new T.CylinderGeometry(.5,.5,1,16),cream,'いのちパーク・スポット')
  const glass=batch(group,new T.CylinderGeometry(.5,.5,1,16),lit(light,3.2),'いのちパーク・光源')
  const beams=[]
  for(const [x,z,a] of columns){
    const dx=Math.cos(a),dz=Math.sin(a),foot=level(x,z),top=foot+8.12
    const at=(h,d)=>V(x+d*dx,top-h,z+d*dz)
    post(at(4.075,0),1,1,1,-a)
    for(let j=0;j<3;j++){
      const down=.98+j*.38,inward=[.59,.39,.25][j]
      const axis=V(inward*dx,-1,inward*dz).normalize()
      mount(at(down,.381),.18,.071,.084,-a)
      tube(at(down,.49),.157,.267,.157,axis)
      const lens=at(down,.49).addScaledVector(axis,.136)
      glass(lens,.132,.006,.132,axis)
      beams.push({lens,axis})
    }
  }
  for(const f of [post,mount,tube,glass])f.finish()
  return beams
}
// 側溝の幅は楕円の法線方向にとる。等弧長で格子と噴射口を配列。
function channel(group,light,mobile){
  const pieces=352
  const angles=[0],sums=[0]
  for(let i=1;i<=2048;i++){
    const t=tau*(i-.5)/2048
    sums.push(sums[i-1]+tau/2048*Math.hypot(channelA*Math.sin(t),channelB*Math.cos(t)))
  }
  for(let i=1,j=1;i<pieces;i++){
    const arc=i*sums[2048]/pieces
    while(sums[j]<arc)j++
    angles.push(tau/2048*(j-(sums[j]-arc)/(sums[j]-sums[j-1])))
  }
  const pitch=sums[2048]/pieces
  function point(t,d,h){
    const u=channelA*Math.cos(t),v=channelB*Math.sin(t)
    const a=Math.atan2(channelA*Math.sin(t),channelB*Math.cos(t))
    const p=toWorld(u+d*Math.cos(a),0,v+d*Math.sin(a))
    p.y=level(p.x,p.z)+h
    return p
  }
  const steel=light.material(5,null,[.318,.315,.30])
  const dark=light.material(5,null,[.068,.069,.074])
  const slot=batch(group,new T.BoxGeometry(),dark,'いのちパーク・側溝')
  const strip=batch(group,new T.BoxGeometry(),lit(light,1.63),'いのちパーク・側溝の照明')
  const rim=batch(group,new T.BoxGeometry(),steel,'いのちパーク・側溝の縁')
  const bars=batch(group,new T.BoxGeometry(),steel,'いのちパーク・格子')
  const tip=batch(group,new T.CylinderGeometry(.5,.5,1,10),steel,'いのちパーク・噴射口')
  const bore=batch(group,new T.CylinderGeometry(.5,.5,1,10),dark,'いのちパーク・開口')
  for(let i=0;i<pieces;i++){
    const t=angles[i],next=angles[i+1]??tau
    const angle=-(turn+Math.atan2(channelA*Math.sin(t),channelB*Math.cos(t)))
    slot(point(t,0,.005),.332,.006,pitch*1.09,angle)
    strip(point(t,0,.010),.19,.004,pitch*.986,angle)
    for(const r of [-1,1]){
      rim(point(t,.168*r,.012),.019,.018,pitch*1.076,angle)
      rim(point(t,.104*r,.016),.007,.011,pitch*1.064,angle)
    }
    const step=mobile?4:6
    for(let j=0;j<step;j++){
      const a=t+(next-t)*(j+.5)/step
      bars(point(a,0,.019),.324,.006,j===0&&i%4===0?.023:.0045,angle)
    }
    tip(point(t,0,.017),.026,.012,.026)
    bore(point(t,0,.024),.012,.003,.012)
  }
  slot.finish();strip.finish();rim.finish()
  return [bars.finish(),tip.finish(),bore.finish()]
}
// 点光源を全サンプルで走査せず、街灯からの光だけを局所格子に蓄積。
// 本体、光軸、霧の中で見える光芒が同一の器具位置を参照する。
function beamField(beams,mobile){
  const width=mobile?64:96,height=mobile?24:36,depth=mobile?112:160
  const data=new Uint8Array(width*height*depth)
  for(const {lens,axis} of beams){
    const sx=(lens.x-X)*cs+(lens.z-Z)*sn,sz=(lens.z-Z)*cs-(lens.x-X)*sn
    const dx=(axis.x*cs+axis.z*sn)/-axis.y,dz=(axis.z*cs-axis.x*sn)/-axis.y
    for(let y=0;y<height;y++){
      const h=lens.y+1-(y+.5)*10/height
      if(h<=0)continue
      const x0=sx+h*dx,z0=sz+h*dz
      const r=.16+.276*h,r2=r*r
      const loX=Math.max(0,Math.floor(((x0-1.6*r)/36+.5)*width))
      const hiX=Math.min(width,Math.ceil(((x0+1.6*r)/36+.5)*width))
      const loZ=Math.max(0,Math.floor(((z0-1.6*r)/64+.5)*depth))
      const hiZ=Math.min(depth,Math.ceil(((z0+1.6*r)/64+.5)*depth))
      for(let k=loZ;k<hiZ;k++)for(let i=loX;i<hiX;i++){
        const dist=((i+.5)*36/width-18-x0)**2+((k+.5)*64/depth-32-z0)**2
        const off=i+width*(y+height*k)
        data[off]=Math.min(255,data[off]+Math.round(303*Math.exp(-1.6*dist/r2)/(1+.14*h*h)))
      }
    }
  }
  const tex=new T.Data3DTexture(data,width,height,depth)
  tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
}

// p3NV3L9IQOo の映像時刻から最初の噴霧の推定時刻（18.5秒）を引いた値。
// 視界変化は風と残留霧を含む。弁の制御信号と区別し、画面内の濃さを補間する。
const visibility=[
  [0,0],[1.5,.068],[4,.178],[7,.31],[10,.47],[13,.81],[18.5,.96],[24.3,1],
  [27,.79],[32.8,.42],[38.5,.83],[41.3,.99],[47.1,.57],[50,.83],[55.5,.62],
  [58.5,.92],[64.2,.52],[69.9,.94],[72.6,1],[78.5,.65],[84.1,.91],[87,.72],
  [90,.59],[98,.30],[107,.19],[110,.16],[113,.24],[118,.40],[127,.77],
  [129.7,.98],[136,.64],[141,.46],[147,.66],[153,.92],[158,1],[164,.94],
  [170,.78],[174,.39],[178,.63],[184,.91],[190,.93],[195,.85],[201,.53],
  [207,.30],[212.4,.16],[218,.042],[223.7,0]
]
function profile(t){
  if(t<=0||t>=223.7)return 0
  for(let i=1;i<visibility.length;i++){
    const [a,x]=visibility[i-1],[b,y]=visibility[i]
    if(t<=b)return x+(y-x)*ease(a,b,t)
  }
  return 0
}
export function inochi(scene,light,mobile){
  const group=new T.Group()
  group.name='いのちパーク';scene.add(group)
  surface(group,light)
  const beams=pillars(group,light)
  const detail=channel(group,light,mobile)
  const phase=new T.Vector4()
  light.uniforms.inochiPhase={value:phase}
  light.uniforms.inochiBeams={value:beamField(beams,mobile)}
  let origin=0,strength=0
  function clock(seconds){
    const t=seconds>=origin?(seconds-origin)%900:-1
    const output=ease(0,.65,t)*(1-ease(87,89,t))+ease(109,112,t)*(1-ease(183,187,t))
    const density=profile(t)
    strength=Math.max(density,.21*output)
    phase.set(t,output,density,strength)
  }
  return {
    level,blocked,
    get strength(){return strength},
    get performing(){return phase.x>=0&&phase.x<210},
    start(seconds){origin=seconds;clock(seconds)},
    quiet(seconds){origin=seconds-210;clock(seconds)},
    update(p,seconds){
      clock(seconds)
      const close=Math.hypot(p.x-X,p.y,p.z-Z)<(mobile?38:62)
      for(const m of detail)m.visible=close
    }
  }
}

// post.js の既存の深度付き低解像度パスを共用。眼から最初の不透明面までを積分。
// 時刻だけで任意のフレームを再生でき、カメラ移動を気流に混ぜない。
export function inochiHaze(hazePass,mobile){
  return hazePass.replace('void main()', 'void ambientHaze()')+inochiGLSL+`
  uniform vec4 inochiPhase;
  uniform highp sampler3D inochiBeams;
  void main(){
    ambientHaze();
    if(inochiPhase.w<=0.)return;
    vec3 view=point(v,1.);
    vec3 ray=mat3(eye)*normalize(view);
    vec3 o=vec3(inochiLocal(eye[3].xz),eye[3].y+.41);
    vec3 d=vec3(inochiLocal(ray.xz+vec2(${X},${Z})),ray.y);
    vec3 inv=mix(vec3(1.),vec3(-1.),lessThan(d,vec3(0.)))/max(abs(d),vec3(.000001));
    vec3 l=(vec3(-26.,-35.,-.28)-o)*inv,r=(vec3(26.,35.,13.)-o)*inv;
    vec3 lo=min(l,r),hi=max(l,r);
    float a=max(max(lo.x,lo.y),max(.01,lo.z));
    float b=min(min(hi.x,hi.y),min(z(v)*length(view),hi.z));
    if(b<=a)return;
    float t=inochiPhase.x,jet=inochiPhase.y,bank=inochiPhase.z;
    float age=t<109.?t:t-109.;
    float rising=smoothstep(0.,13.,age);
    float carry=1.-smoothstep(89.,109.,t)*(1.-smoothstep(109.,124.,t))-smoothstep(187.,223.7,t);
    float drift=1.-carry;
    float spread=max(rising,1.-jet);
    float loft=.42+(bank*5.55+drift*1.24)*spread;
    float stage=smoothstep(1.,9.,age);
    vec2 wind=vec2(.72,.21);
    vec3 flow=vec3(wind*t,t*.216);
    float sunward=pow(max(0.,dot(ray,sun)),8.);
    float jitter=hash(gl_FragCoord.xy);
    ${lamps}
    vec3 ambient=mix(vec3(.759,.786,.816),vec3(.425,.514,.626),after);
    ambient=mix(ambient,vec3(.304,.30,.327),night);
    vec3 lightColor=mix(vec3(1.,.976,.91),vec3(1.,.742,.498),dusk);
    vec3 color=vec3(0.);
    float transmission=1.;
    const int COUNT=${mobile?32:60};
    float prev=a;
    float bias=1.-smoothstep(0.,8.,a);
    for(int i=0;i<COUNT;i++){
      float f=(float(i)+1.)/float(COUNT);
      float next=mix(a,b,mix(f,f*f,bias*.81));
      float stepLength=next-prev;
      float s=prev+jitter*stepLength;
      prev=next;
      vec3 p=o+d*s;
      float y=max(0.,p.z);
      vec3 uv=(p-flow)*vec3(.017,.020,.031);
      float bulk=textureLod(vapor,uv,0.).r;
      float swirl=textureLod(vapor,uv.yzx*2.63+vec3(t*.009,.17,-t*.01),0.).r;
      vec3 curl=vec3(bulk,swirl,1.-bulk)-.5;
      vec3 fineUVW=(p-vec3(.39,.105,.49)*t)*.163+curl*.23;
      float billow=textureLod(vapor,fineUVW,0.).r;
      float wave=.53*bulk+.30*swirl+.17*billow;
      float rim=abs(inochiSlot(p.xy));
      // 最初は細い列が立ち上がり、横風を受けて隣の列と混じる。
      float young=0.;
      if(jet>.001&&y<2.4&&rim<3.8){
        vec2 foot=p.xy-y*(wind*.52+curl.xy*1.62);
        float dist=abs(inochiSlot(foot));
        float cap=(.72+1.33*stage)*(.11+billow*1.33+swirl*.53);
        cap*=smoothstep(0.,.74,age);
        float k=dist/(.04+y*.557+.125*stepLength);
        float plumes=textureLod(vapor,vec3(p.xy*.361,p.z*.48-t*.43),0.).r;
        float ribbons=textureLod(vapor,vec3(foot*.9,y*.45-t*.57),0.).r;
        young=exp(-1.28*k*k)*jet*(1.-smoothstep(cap*.21,cap,y))*
          smoothstep(.13,.60,plumes*.47+ribbons*.53)*(.42+plumes*1.74);
        if(y<.34&&s<13.&&dist<.44){
          // 楕円の弧長のフーリエ近似。格子の下の等間隔の噴射口と位相を合わせる。
          float theta=atan(foot.y/13.15,foot.x/6.2);
          float arc=theta+.1710784*sin(2.*theta)-.0075517*sin(4.*theta)
                    +.0008963*sin(6.*theta)-.0001501*sin(8.*theta);
          float jetDist=abs(fract(arc*56.02254+.5)-.5);
          float jetCore=1.-smoothstep(.05+y,.14+y*1.45,jetDist);
          young*=mix(.15+jetCore*3.5,1.,max(smoothstep(.09,.34,y),smoothstep(7.,13.,s)));
        }
      }
      // 霧の移流と上昇。側溝から離れた霧は、噴射が弱まった後にも残る。
      float width=.45+spread*(1.1+bank*5.6+drift*1.9);
      vec2 shifted=p.xy-(wind*(.93*spread+y*.73+drift*8.2)+curl.xy*(1.+4.7*spread))*spread;
      float dist=abs(inochiSlot(shifted));
      float surround=exp(-dist*dist/(width*width));
      float core=length(shifted/vec2(6.2,13.15));
      surround=max(surround,(1.-smoothstep(.48,1.38,core))*spread*bank);
      float rolling=loft*max(.13,.85+2.21*(wave-.5)+.29*(billow-.5));
      float vertical=1.-smoothstep(.22*rolling,rolling*1.42,y);
      float cloud=surround*vertical*bank*mix(bank,1.,.28*drift)*(.026+1.07*smoothstep(.313,.705,wave+.094*(billow-.5)));
      float absorb=cloud+young*2.38;
      if(absorb<.0002)continue;
      float scatter=transmission*(1.-exp(-stepLength*absorb));
      vec3 source=ambient;
      if(parkLight>.001){
        vec3 beamUV=vec3(p.x/36.+.5,(p.z+.59)/10.,p.y/64.+.5);
        float beams=textureLod(inochiBeams,beamUV,0.).r;
        float slot=exp(-1.29*rim*rim-1.74*y);
        source+=lampColor*parkLight*(.116+2.47*beams+slot*.78);
      }
      source*=1.-.39*parkLight*(1.-night)*exp(-rim*rim*.41-y*.75);
      source+=lightColor*(1.-parkLight)*(.079+.081*sunward+.075*(1.-wave));
      float shadow=textureLod(vapor,uv+vec3(-.025,.012,.048),0.).r;
      source*=.72+.153*smoothstep(0.,3.5,y)+.235*swirl+.18*billow+.18*(.5-shadow);
      source*=1.-.13*cloud;
      color+=scatter*source;
      transmission-=scatter;
      if(transmission<.009)break;
    }
    gl_FragColor=vec4(color,1.-transmission)+gl_FragColor*transmission;
  }`
}

// 通常の夜景で遠い高輝度部を保護する補正を、広場の濃霧を通った視線だけ弱める。
export const inochiGlare=`
  uniform vec4 inochiPhase;
  uniform mat4 eye;
  float parkTransmission(vec2 uv,float depth,float opacity){
    if(inochiPhase.w<.001||opacity<.48)return 1.;
    vec3 view=point(uv,1.);
    vec3 dir=mat3(eye)*normalize(view);
    vec3 toPark=vec3(${X},2.,${Z})-eye[3].xyz;
    float t=clamp(dot(toPark,dir),0.,depth*length(view));
    float near=1.-smoothstep(19.,31.,length(toPark-dir*t));
    return 1.-near*smoothstep(.48,.94,opacity)*smoothstep(.04,.29,inochiPhase.w);
  }`
