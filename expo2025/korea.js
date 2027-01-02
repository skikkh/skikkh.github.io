import * as T from './lib/three.module.min.js'
import {air,varying,wrap} from './light.js'
import {batch} from './scenery.js'
import {incandescent,channel} from './fixtures.js'
import {unpack} from './data.js'
import {embroidery,knot} from './silk.js'

const V=(...a)=>new T.Vector3(...a)
const width=27.0511,nx=.4972223,nz=-.8676232
const localVertex=varying+`
varying vec3 localPoint;
void main(){
  localPoint=position;
  U=uv;
  vec4 world=modelMatrix*vec4(position,1.);
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const basis=`
varying vec3 localPoint;
uniform float captureFloor;
float seam(float p,float size){
  float w=max(.00001,fwidth(p));
  return (1.-smoothstep(size-w*.53,size+w*.53,abs(fract(p+.5)-.5)))*(1.-smoothstep(.23,.9,w));
}
`
const media=`
uniform sampler2D textile;
void main(){
  if(P.y<captureFloor)discard;
  vec3 texel=texture2D(textile,U).rgb;
  vec2 pitch=vec2(27.0511,10.0835)*U;
  vec2 cells=pitch/.005;
  float mask=seam(cells.x,.105)+seam(cells.y,.105);
  float lines=seam(pitch.x*2.,.003)+seam(pitch.y*2.,.003);
  vec3 display=pow(texel,vec3(1.27,1.17,1.06))*(1.-.33*mask-.15*lines);
  // 屋外盤を斜めから見たときの黒面反射。収録色と画素の間隔は保持。
  float grazing=1.-sat(abs(dot(normalize(cameraPosition-P),normalize(cross(dFdx(P),dFdy(P))))));
  vec3 result=display*vec3(.942,.976,1.047)*mix(1.18,1.,max(after,night))+vec3(.012,.016,.022)*(1.-max(after,night))*(1.+2.8*grazing*grazing);
  gl_FragColor=vec4(haze(result,P),1.);
}`
const gauze=`
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 v=normalize(cameraPosition-P);
  vec2 p=vec2(localPoint.z< -81.94?localPoint.x:-localPoint.z,localPoint.y);
  float side=1.-sat(dot(v,n));
  float h=11.49-p.y;
  vec2 weave=p*vec2(155.,207.);
  float yarn=seam(weave.x,.146)+seam(weave.y,.15);
  float hem=seam((p.x-1.055)/2.02,.004);
  // 長辺の織地は天端直下の白い帯から下方へ減光。上端より上で増幅しない。
  h=max(h,0.);
  float exposure=.86*exp(-.32*h)+.67*exp(-2.8*h);
  float border=1.-smoothstep(.035,.19,h);
  vec3 day=vec3(.81,.804,.765)*(.84+.34*sat(dot(n,sun)));
  vec3 warm=vec3(1.,.956,.883)*(.325+.89*exposure+.13*border);
  vec3 result=mix(day,warm,max(after,night))*(.97+.13*yarn+.14*hem+.04*side);
  float alpha=.45+.23*side+.108*hem+.056*yarn+.16*sat(exposure);
  alpha+=.235*smoothstep(9.,24.,p.x);
  float lattice=max(seam((p.x-2.53)/1.0,.012),seam((p.y-1.55),.018));
  float dayK=1.-max(after,night);
  // 昼の織地はほとんど透けず、奥の骨組みは天端の約1.1mだけに見える（リング上の実写 750・751番、来場者の動画）。夜の透け方は前のまま。
  result*=1.-mix(.24,.07,dayK)*lattice;
  alpha=mix(alpha,mix(.97,.68,1.-smoothstep(1.,1.12,h)),dayK);
  gl_FragColor=vec4(haze(result,P),sat(alpha));
}`
// 観測された架構・曲面・奥の開口・屋上面を、同一測量座標で仕上げ分ける。
const body=`
void main(){
  if(P.y<captureFloor)discard;
  vec3 p=localPoint,n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 v=normalize(cameraPosition-P);
  float h=p.y,d=-p.z;
  float rim=pow(1.-sat(dot(v,n)),3.);
  vec3 base=vec3(.65,.655,.636);
  float cover=1.-smoothstep(.0,1.,d-1.);
  float joint=0.;
  if(d<.35)base=vec3(.115,.117,.12);
  if(d>14.09)base=vec3(.58,.606,.63);
  if(h>9.48&&n.y>.96&&d>14.1){
    float ridge=seam(p.x/.304,.042);
    // 大阪市の2025年の空中写真と、リング上の実写 751-3・752-0 では白い折板。
    base=vec3(.84,.87,.89)*(.95+.09*ridge-.10*seam(d/3.,.003));
  }
  bool top=h>10.4&&h<10.43&&d<14.12&&abs(n.y)>.9;
  if(top)base=vec3(.43,.526,.565)+vec3(.18*rim);
  bool lobby=d>2.27&&d<14.13&&h<3.10&&p.x>3.86&&p.x<11.2;
  bool panes=h>.518&&h<2.72&&((lobby&&abs(n.y)<.1)||(d>14.07&&d<14.13&&p.x>20.91&&p.x<25.85));
  if(lobby&&abs(n.y)<.1){
    joint=seam((d+p.x)*.92,.02);
    base=vec3(.58,.592,.59);
  }
  bool recess=d>13.85&&d<13.91&&h<2.59&&p.x>11.65&&p.x<20.87;
  if(recess)base=vec3(.686,.613,.535);
  if(panes)base=vec3(.116,.145,.149)+vec3(.14,.159,.177)*rim;
  if(d>12.85&&d<14.14&&h<2.73&&p.x>11.6&&p.x<20.95&&!recess)base=vec3(.89,.87,.817);
  float ambient=.41+.49*smoothstep(8.3,11.54,h)+.11*cover;
  // 屋上は空に開いた面で、館内の弱い環境光は当てない。
  if(h>9.48&&n.y>.96&&d>14.1)ambient=.78;
  float ao=.60+.40*smoothstep(.0,.54,h);
  float diffuse=.68+.32*n.y+.33*sat(dot(n,sun));
  vec3 day=base*(ambient*diffuse+vec3(.056,.068,.089));
  vec3 wash=vec3(1.,.925,.803)*(.153+.28*exp(-.34*(11.49-h))+.127*exp(-.16*d));
  if(h<8.66&&d<14.25)wash+=vec3(.69,.632,.504)*exp(-.24*abs(13.-d));
  if(h>8.6&&d<14.25)wash+=vec3(.57,.506,.41);
  if(h>9.48&&n.y>.96&&d>14.1)wash*=.55;
  if(d<2.8&&h<1.55)wash+=vec3(.73,.59,.35);
  vec3 result=mix(day,base*wash,max(after,night))*ao;
  if(panes){
    vec3 dir=reflect(-v,n);
    float band=1.-smoothstep(.0,.36,abs(dir.y-.12));
    vec3 skyTint=mix(vec3(.115,.149,.188),vec3(.074,.065,.051),max(after,night));
    result+=skyTint*(.45+.46*band+.65*rim);
    result=mix(result,vec3(.39,.372,.343),.61*joint);
  }
  gl_FragColor=vec4(haze(result,P),1.);
}`
const paving=`
void main(){
  if(P.y<captureFloor)discard;
  vec3 p=localPoint;
  float d=-p.z;
  float joint=seam(p.x/.9,.0026)+seam(d/.9,.0026);
  float slot=exp(-.34*d),edge=smoothstep(.0,.8,min(14.108-d,min(p.x,27.05-p.x)));
  vec3 base=vec3(.52,.492,.427)*(.82+.18*edge)*(1.-.23*joint);
  vec3 nightFloor=base*vec3(1.,.86,.67)*(.34+.68*slot+.49*exp(-.73*(14.1-d)));
  gl_FragColor=vec4(haze(mix(base*(.52+.31*slot),nightFloor,max(after,night)),P),1.);
}`

function removeOriginal(meshes,expected){
  let cut=0
  for(const m of meshes){
    if(m.userData.group!==4)continue
    const g=m.geometry,a=g.attributes.position,idx=g.index.array
    const inSite=new Uint8Array(a.count)
    for(let i=0;i<a.count;i++){
      const dx=a.getX(i)-160.42825,dz=a.getZ(i)+244.49483
      const x=nz*dx-nx*dz,z=nx*dx+nz*dz
      inSite[i]=x>-.36&&x<27.45&&z>-82.4&&z<.43
    }
    const keep=[]
    for(let i=0;i<idx.length;i+=3){
      if(inSite[idx[i]]&&inSite[idx[i+1]]&&inSite[idx[i+2]])cut++
      else keep.push(idx[i],idx[i+1],idx[i+2])
    }
    if(keep.length!==idx.length)g.setIndex(keep)
  }
  if(cut!==expected)throw Error('韓国館の差替え面数が一致しません '+cut+'/'+expected)
}

export async function seasons(scene,light,letters,low,mobile){
  const data=await unpack('korea'),view=new DataView(data)
  let offset=0
  function next(){
    const n=view.getUint32(offset,true),k=view.getUint32(offset+4,true)
    offset+=8
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(data,offset,n*3),3))
    offset+=12*n
    g.setIndex(new T.BufferAttribute(new Uint16Array(data,offset,k),1))
    offset=(offset+2*k+3)&~3
    return g
  }
  const group=new T.Group()
  group.name='韓国館'
  group.position.set(160.42825,0,-244.49483)
  group.rotation.y=Math.atan2(nx,nz)
  scene.add(group)
  function add(name,g,fragment,options={},extra={}){
    const material=new T.ShaderMaterial({
      vertexShader:localVertex,
      fragmentShader:varying+air+basis+fragment,
      uniforms:{...light.uniforms,...extra},side:T.DoubleSide,...options
    })
    const m=new T.Mesh(g,material)
    m.name=name
    group.add(m)
    return m
  }
  const face=next(),cloth=next(),shell=next()
  const rows=new Float32Array(data,offset)
  if(rows.length!==1830||face.index.count!==6)throw Error('韓国館の計測データが一致しません')
  const uv=[]
  for(let i=0;i<face.attributes.position.count;i++){
    uv.push(face.attributes.position.getX(i)>13?1:0,face.attributes.position.getY(i)>6?1:0)
  }
  face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  // 初めて画面が見えたときに一度だけ原寸で確保する。周囲への光は毎回更新。
  let picture,texture
  const textile=wrap(null)
  const panel=add('正面の発光盤',face,media,{side:T.FrontSide},{textile})
  add('白い織地',cloth,gauze,{transparent:true,depthWrite:true,side:T.FrontSide})
  add('架構・内壁・屋上',shell,body)
  add('庇下の床',new T.PlaneGeometry(width,14.108).rotateX(-Math.PI/2).translate(width*.5,.017,-7.054),paving)
  removeOriginal(low,52)
  details(group,letters,light)
  group.updateMatrixWorld(true)
  for(let i=0;i<3;i++){
    const start=group.localToWorld(V(i*width/3,1.33,-.083))
    const end=group.localToWorld(V((i+1)*width/3,1.33,-.083))
    light.rig.line(start.toArray(),end.toArray(),[1.322,1.035,.66],4.63,1.05,.922,[.133,-1,-.231])
  }
  const led=light.uniforms.koreaFlux.value
  const viewCone=new T.Frustum(),proj=new T.Matrix4(),eye=V()
  let last=-1,lastFPS=0
  function update(seconds,hi,camera){
    // 収録秒をそのまま使う。確認区間外はこの抜粋のみを反復。
    const t=1.72+(((seconds-1.72)%121.96+121.96)%121.96)
    let i=10
    while(i<rows.length-10&&rows[i]<t)i+=10
    const a=(t-rows[i-10])/(rows[i]-rows[i-10])
    for(let j=0;j<3;j++){
      const b=i+1+j*3
      const sample=k=>rows[k-10]+a*(rows[k]-rows[k-10])
      led[j].set(sample(b),sample(b+1),sample(b+2))
    }
    if(camera){
      group.worldToLocal(eye.copy(camera.position))
      camera.updateMatrixWorld()
      viewCone.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      if(eye.z<-.01||!viewCone.intersectsObject(panel))return
    }
    const fps=hi?(mobile?15:24):8
    const frame=t>=66.05&&t<77.45?-2:Math.floor(t*fps)
    if(lastFPS===fps&&frame===last)return
    lastFPS=fps
    last=frame
    if(!picture){
      picture=embroidery(mobile)
      texture=new T.CanvasTexture(picture.canvas)
      texture.minFilter=T.LinearFilter
      texture.generateMipmaps=false
      texture.anisotropy=2
      textile.value=texture
    }
    picture.draw(t)
    texture.needsUpdate=true
  }
  return {split:meshes=>removeOriginal(meshes,21286),update}
}

function details(group,letters,light){
  const ink=light.material(5,null,[.026,.03,.034])
  const finish=light.material(10,null,[1,1,1])
  const edge=batch(group,finish),strips=batch(group,incandescent(light,[1,.908,.772],1.93))
  const tube=batch(group,finish,new T.CylinderGeometry(.5,.5,1,12))
  // 現地の文字間隔と細い R の斜線に合わせて、同じ押出し処理に渡す輪郭を組む。
  const oval=(cx,cy,w,h)=>Array.from({length:56},(_,i)=>{
    const a=i*Math.PI/28
    return [cx+w*Math.cos(a),cy+h*Math.sin(a)]
  }).flat()
  const contours=[
    [[0,0,20,0,20,53,65,0,92,0,40,61,89,118,64,118,20,65,20,118,0,118]],
    [oval(149,59,57,60),oval(149,59,35,41)],
    [[220,0,241,0,241,47,255,47,285,0,312,0,279,51,292,57,302,69,306,83,304,96,298,106,288,113,276,117,256,118,220,118],
     [241,65,265,65,276,68,283,75,284,86,279,95,271,99,241,99]],
    [[327,0,395,0,395,18,348,18,348,52,390,52,390,71,348,71,348,99,394,99,394,118,327,118]],
    [[407,0,429,0,441,29,485,29,497,0,522,0,475,118,452,118],[447,47,480,47,463,93]]
  ]
  const type=channel(group,{...letters,KOREA:[522,118,contours]},light)
  const silver=0xcacac5,body=0x393f42,warm=0xefeadd
  // 文字と組紐をそれぞれ立体で外付けする。KOREA の基準点は文字の下辺。
  function sign(at,normal,w,h){
    const dir=V(normal.z,0,-normal.x)
    type('KOREA',at,normal,w,h,.065,ink)
    const size=h*.966
    for(const [x,y,b,r,color] of knot){
      const p=at.clone().addScaledVector(dir,-w*.5-.43-size*(1-x-b/2)).addScaledVector(normal,.035)
      edge(p.x,at.y+h*.5+size*(.5-y-r/2),p.z,size*b,size*r,.071,color,Math.atan2(normal.x,normal.z))
    }
  }
  for(const y of [1.391,11.507])edge(width*.5,y,-.123,width+.038,.026,.243,body)
  for(const s of [-1,1]){
    const x=s>0?width:0
    edge(x+s*.011,6.452,-.122,.021,10.089,.241,body)
    const u=x+s*.074
    sign(V(u,s>0?9.225:9.118,s>0?-7.89:-6.939),V(s,0,0),6.526,s>0?1.49:1.422)
    const a=s>0?27.051:-.046,b=s>0?27.116:.051
    const yaw=Math.atan2(a-b,81.04)
    edge((a+b)/2,11.487,-41.495,.099,.065,81.04,silver,yaw)
    strips((a+b)/2+s*.032,11.442,-41.495,.061,.036,81.028,0xfffbe9,yaw)
    for(let j=0;j<41;j++)edge(a+(b-a)*j/40,11.408,-1.055-j*2.02,.079,.046,.028,body)
  }
  sign(V(20.178,9.093,-82.082),V(0,0,-1),6.577,1.48)
  for(let j=0;j<27;j++){
    const x=width*(j+.5)/27
    strips(x,1.374,-.113,.988,.021,.043,0xffdfa3)
    edge(x+.496,1.374,-.113,.013,.021,.077,body)
  }
  // 膜の内側の縦桟・横桟。測量面の曲線下端から外れないところで止める。
  for(const s of [-1,1]){
    const x=s<0?.045:26.969
    const metal=0x888784
    for(const [d,bottom] of [[.966,1.55],[2.53,1.55],[5.53,3.41],[8.52,2.30],[11.52,1.75]]){
      edge(x,(11.46+bottom)/2,-d,.083,11.46-bottom,.093,metal)
    }
    for(let j=0;j<10;j++){
      const h=1.55+j
      edge(x,h,-1.306,.047,.041,2.46,metal)
      const start=[13.95,7.78,5.35,3.95,3.15,2.56,2.54,2.54,2.54,2.54][j]
      edge(x,h,-(14.10+start)/2,.045,.041,14.10-start,metal)
      edge(x-s*.68,h,-.996,1.38,.041,.041,metal)
      if(j>0)edge(x-s*.68,h,-2.525,1.38,.041,.041,metal)
    }
    edge(x,6.456,-.063,.075,10.05,.081,metal)
    edge(x,6.456,-.515,.058,10.05,.049,metal)
    // 画面と側面の間の開いた小口。上部見切りの端から最初の縦材まで。
    edge(x,11.456,-.604,.076,.055,.724,metal)
  }
  // 上部の淡青色屋根と屋上の方形部。段差が読めない部分は目地相当の厚みに限定。
  for(let j=0;j<=24;j++)edge(1.171+j*24.68/24,10.432,-8.425,.038,.034,11.365,silver)
  for(let j=0;j<=11;j++)edge(13.511,10.43,-2.742-j*11.365/11,24.68,.032,.035,silver)
  // 天窓は白い円いドーム（リング上の実写 751番）。数と位置は大阪市の空中写真と一致
  const dome=batch(group,finish,new T.SphereGeometry(.5,20,6,0,Math.PI*2,0,Math.PI/2))
  for(const x of [6.84,9.8,12.8,15.82]){
    for(let j=0;j<(x===9.8?17:3);j++){
      const z=-63.64+3.016*j
      edge(x,9.511,z,1.376,.045,1.376,0x888985)
      if(j===16)edge(x,9.54,z,1.302,.018,1.302,0x86817c)
      else dome(x,9.533,z,1.29,.76,1.29,0xe2e2d9)
    }
  }
  // 実測の5つの凹部の縁・見付けと下枠
  for(const x of [12.30,14.285,16.27,18.25,20.24]){
    for(const k of [-1,1])edge(x+k*.585,1.292,-12.912,.052,2.583,.045,warm)
    edge(x,2.611,-12.912,1.22,.061,.046,warm)
    edge(x,.034,-13.39,1.113,.043,.964,silver)
  }
  // 奥の腰壁の上に記録されている暗い面と方立
  for(const y of [.518,2.72])edge(23.38,y,-14.088,4.94,.058,.052,silver)
  for(let j=0;j<=4;j++)edge(20.93+1.226*j,1.62,-14.072,.047,2.2,.069,silver)
  // 庇下右の小型設備。点群で取れた輪郭のみ。表記や操作部の解釈は加えない。
  edge(23.055,.542,-4.87,1.087,1.052,.826,0x787873)
  edge(23.055,1.094,-4.87,1.115,.061,.873,0xc9c6bb)
  edge(23.0,.482,-4.452,.369,.497,.022,0x2c2d30)
  // 屋外側の列と正面右の傾いた機材
  for(let j=0;j<=13;j++){
    const x=.66+j*1.977
    tube(x,.031,2.91,.307,.062,.307,body)
    tube(x,.491,2.91,.048,.931,.048,body)
    tube(x,.94,2.91,.073,.18,.073,body)
    if(j<13)edge(x+.9885,.933,2.91,1.974,.047,.011,0x202329)
  }
  edge(24.2,.092,1.53,5.38,.165,1.022,body)
  for(let j=0;j<5;j++){
    const x=22.04+j*1.078
    edge(x,.394,1.53,1.029,.147,.947,0x24262a,0,.573)
    edge(x,.393,1.242,.962,.531,.048,body)
  }
  edge.add();strips.add();tube.add();dome.add()
}
