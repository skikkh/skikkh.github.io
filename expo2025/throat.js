// 円形LEDは独立した面。鏡膜で反射する光も同じ座標系、同じ時刻で評価する。
import * as T from './lib/three.module.min.js'
import {wrap,vert,varying} from './light.js'
import {iris} from './irisLight.js'
export const drive=`
attribute vec3 mechanical;
varying vec3 shiny,profile,P;
// ホルンは固定。LED、保持環と同じ座標に保ち、光の再生時刻を頂点に与えない。
void main(){
  P=position;
  shiny=normal;
  profile=mechanical;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
const program=iris+`
uniform vec3 focus,axle;
uniform mat3 basis;
uniform float radius,letter;
#ifndef SADDLE
 uniform float id;
#endif
uniform sampler2D logotype;
vec3 led(vec2 p,float area){
  float a=irisPhase(id);
  float r=length(p);
  vec3 tint=irisColor(id);
  float t=time*.57;
  vec2 q=p*1.49;
  // 滑らかな二次元の非定常流で細い帯を引き伸ばす。
  for(int i=0;i<5;i++){
    float k=float(i);
    q=mat2(.729,-.685,.685,.729)*q;
    q+=vec2(.47,.372)*sin(vec2(1.33,1.72)*q.yx+vec2(.57,-.41)*t+k*1.92);
    q+=.104*cos(vec2(4.16,5.15)*q+vec2(1.2,.92)*t-k*2.);
    q*=1.162;
  }
  float stripe=q.x+.248*sin(3.35*q.y+t*.49)+.44*cos(2.25*q.x+.32*q.y-t*.51);
  float u=sin(stripe*3.1+.84*sin(q.y*3.73-t));
  float line=1.-smoothstep(.0,.18+area,abs(u+.62));
  float ridge=1.-smoothstep(.0,.108+area,abs(u-.615));
  float satin=pow(sat(.53+.47*cos(stripe*1.62+.41*q.y)),2.);
  vec3 edge=tint*.71;
  vec3 c=vec3(.004,.008,.016)+tint*((.095+1.61*satin)*pow(sat(.49+u*.54),1.83));
  c+=edge*line*(.41+1.98*satin);
  c+=mix(tint,vec3(1.),.71)*ridge*(.17+1.09*satin);
  c+=tint*line*1.52+pow(sat(.52+.48*cos(15.8*stripe+u*2.)),12.)*edge*.31;
  float worn=smoothstep(.011,.19,area);
  c=mix(c,tint*.44,worn*.63);
  float grad=.92-.41*r*r;
  float ring=smoothstep(.86,.99,r)*(.21+.135*sin(43.*r+q.y));
  vec3 base=vec3(.009,.011,.013)*(1.-night*.81);
  vec3 shape=base+((a*(1.62+night*2.45))*grad*c+tint*ring*a);
  if(letter>.001){
    vec2 uv=vec2(.5)+p*vec2(.67,.72);
    float word=textureLod(logotype,uv,clamp(log2(area*430.),0.,7.)).r;
    shape=mix(shape,mix(base,vec3(1.17,1.18,1.23),word),letter);
  }
  float pixel=1.-smoothstep(.001,.007,area);
  vec2 cell=fract((p+1.)*radius*191.)-.5;
  shape*=1.+pixel*(.21-.66*smoothstep(.24,.57,length(cell)));
  return mix(shape,base,smoothstep(.963,.977,r));
}
`
// 横断面を実際の三角網から読む。軸方向の高さに対する内半径と傾き。
function section(id,parameters,radius){
  const count=id===1?240:144
  const z=[],r=[]
  for(let k=0;k<parameters.length;k+=3*count){
    let h=0,s=0
    for(let j=k;j<k+count*3;j+=3){s+=parameters[j+1];h+=parameters[j+2]}
    h/=count*radius
    if(z.length&&h<=z[z.length-1])break
    z.push(h)
    r.push(s/(count*radius))
  }
  function at(h){
    let i=1
    while(i<z.length-1&&z[i]<h)i++
    return r[i-1]+(r[i]-r[i-1])*Math.max(0,(h-z[i-1])/(z[i]-z[i-1]))
  }
  const data=new Uint16Array(192*2)
  for(let k=0;k<192;k++){
    const h=3.6*(k+.5)/192
    data[2*k]=T.DataUtils.toHalfFloat(at(h))
    data[2*k+1]=T.DataUtils.toHalfFloat((at(h+.027)-at(h-.027))/.054)
  }
  const tex=new T.DataTexture(data,192,1,T.RGFormat,T.HalfFloatType)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
export function lettering(){
  const c=document.createElement('canvas')
  c.width=512;c.height=512
  const ctx=c.getContext('2d')
  ctx.fillStyle='black'
  ctx.fillRect(0,0,512,512)
  // 竣工写真で読める主文字。デザイン書体と右肩の細字は未同定。
  ctx.font='bold 220px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
  ctx.fillStyle='white'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.translate(256,256)
  ctx.scale(1,1.6)
  ctx.fillText('ヌル',0,0)
  return new T.CanvasTexture(c)
}
export function instrument(group,shared,common,geometry,id,direction,center,radius){
  const axis=new T.Vector3(...direction).normalize(),focus=new T.Vector3(...center)
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),axis).normalize()
  const up=new T.Vector3().crossVectors(axis,right)
  const rot=new T.Matrix4().makeBasis(right,up,axis)
  const basis=new T.Matrix3().setFromMatrix4(rot)
  const uniforms={...shared,id:wrap(id),axle:wrap(axis),focus:wrap(focus),basis:wrap(basis),radius:wrap(radius)}
  if(radius>0){
    uniforms.sliceMap=wrap(section(id,geometry.attributes.mechanical.array,radius))
    const screen=new T.Mesh(new T.CircleGeometry(radius+.001,160),new T.ShaderMaterial({
      uniforms,vertexShader:vert,fragmentShader:varying+common+program+`
      void main(){
        if(P.y<captureFloor)discard;
        vec2 p=2.*U-1.;
        gl_FragColor=vec4(haze(led(p,max(.0001,length(fwidth(p))*.71)),P),1.);
      }`
    }))
    screen.name='null²　円形発光面 '+id
    screen.position.copy(focus)
    screen.quaternion.setFromRotationMatrix(rot)
    group.add(screen)
    const rim=new T.Mesh(new T.TorusGeometry(radius*.985,radius*.017,10,144),new T.ShaderMaterial({
      uniforms,vertexShader:vert,fragmentShader:varying+common+`
      void main(){
        if(P.y<captureFloor)discard;
        vec3 c=reflectCity(P,normalize(toolNormal),1.15);
        gl_FragColor=vec4(haze(c*.42+vec3(.012,.014,.016),P),1.);
      }`
    }))
    rim.name='null²　保持環 '+id
    rim.position.copy(focus).addScaledVector(axis,radius*.018)
    rim.quaternion.copy(screen.quaternion)
    group.add(rim)
  }else uniforms.sliceMap=wrap(null)
  const material=new T.ShaderMaterial({uniforms,defines:radius>0?{}:{SADDLE:1},side:T.DoubleSide,vertexShader:drive,fragmentShader:skin(common)})
  const membrane=new T.Mesh(geometry,material)
  membrane.name='null²　張力膜 '+id
  group.add(membrane)
}

function skin(common){
  return `
varying vec3 P,shiny,profile;
uniform sampler2D sliceMap;
`+common+program+`
vec2 sectionAt(float z){
  return textureLod(sliceMap,vec2(z/3.6,.5),0.).rg;
}
// 光線を局所座標へ変換し、反対側の輪郭と交わる区間を二分法で絞る。
// 入射角に応じて LED、内壁、空と地面のいずれかに至る。
vec3 throat(vec3 start,vec3 ray,float footprint){
  vec3 p=start;
  vec3 d=ray;
  float energy=1.;
  float bounce=0.;
  for(int k=0;k<4;k++){
    if(p.z>3.56&&d.z>=0.)break;
    if(p.z>3.56){
      p+=d*((3.56-p.z)/d.z);
      if(length(p.xy)>sectionAt(3.56).x+.09)break;
    }
    float travel=d.z<0.?-p.z/min(-.0001,d.z):(3.56-p.z)/max(.0001,d.z);
    vec3 hit=p+travel*d;
    if(d.z<0.&&dot(hit.xy,hit.xy)<1.){
      float px=footprint*(1.35+.91*bounce);
      return led(hit.xy,px)*energy+vec3(.003,.004,.007)*bounce;
    }
    if(d.z>.8&&length(p.xy)<1.3)break;
    float limit=min(9.,travel);
    float left=.017,right=0.;
    for(int i=1;i<=11;i++){
      float dist=limit*float(i)/11.;
      vec3 q=p+d*dist;
      if(length(q.xy)>sectionAt(q.z).x+.005){right=dist;break;}
      left=dist;
    }
    if(right<=left)break;
    for(int i=0;i<6;i++){
      float mid=.5*(left+right);
      vec3 q=p+d*mid;
      if(length(q.xy)>sectionAt(q.z).x)right=mid;else left=mid;
    }
    p+=d*left;
    vec3 n=normalize(vec3(-normalize(p.xy),sectionAt(p.z).y));
    p+=n*.017;
    d=reflect(d,n);
    energy*=.888;
    bounce++;
  }
  vec3 escaped=cityRay(focus+basis*p*radius,basis*d,.38+bounce*.44+min(1.12,footprint*27.));
  if(d.z<.0&&p.z<3.48)escaped*=.133;
  return escaped*energy;
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 view=normalize(cameraPosition-P);
  vec3 n=normalize(shiny);
  n=dot(view,n)<0.?-n:n;
  #ifdef SADDLE
    // 鞍型鏡膜と周囲の金属枠。ホルンの放射状の縫い目はここに存在しない。
    bool frame=profile.z>.5;
    float dx=max(.0001,fwidth(profile.x));
    float join=(1.-smoothstep(.002,.004+dx,profile.x))*sat(.006/dx);
    float nearEdge=1.-smoothstep(.0,.055,profile.x);
    float band=abs(fract(profile.y/.84+.5)-.5)*.84;
    float dy=max(.0001,fwidth(profile.y));
    float thread=(1.-smoothstep(.0006,.002+dy,band))*sat(.002/dy);
    vec3 ray=reflect(-view,n);
    vec3 c=cityRay(P,ray,frame?.78:.395);
    c*=frame?vec3(.857,.87,.874):vec3(.977,.982,.99);
    c*=1.-.048*nearEdge;
    c*=1.-(frame?0.:.37*thread);
    c=mix(c,vec3(.023,.029,.034),join*.97);
    gl_FragColor=vec4(haze(c,P),1.);
  #else
  vec3 pc=(P-focus)*basis;
  vec2 radial=normalize(pc.xy+vec2(.00001));
  float angle=atan(radial.y,radial.x);
  float count=id<1.5?32.:16.;
  float stepNo=angle*.15915494*count;
  float dist=(fract(stepNo+.5)-.5)*6.2831853*profile.y/count;
  float fw=max(.0006,length(fwidth(pc.xy))*.65);
  float byFold=1.-smoothstep(0.,.013+fw,abs(dist));
  float thin=sat(.0031/fw)*byFold;
  float phase=6.283185*stepNo;
  vec3 tangent=basis*vec3(-radial.y,radial.x,0.);
  vec3 side=cross(n,tangent);
  float flex=sin(phase)*(.0026+.0051*pow(sat(.5+.5*sin(pc.z*9.)),3.));
  flex+=.038*sin(dist*105.)*byFold*sat(.012/fw);
  float ring=sin(pc.z*14.+phase*.19)*.0021+.0017*cos(pc.z*29.-phase*.09);
  n=normalize(n+(tangent*flex+side*ring)*sat(profile.x*8.));
  vec3 ray=reflect(-view,n);
  float pixel=fw/max(.32,radius);
  vec3 city;
  if(radius>0.){
    city=throat(pc/radius,ray*basis,pixel);
  }else{
    city=cityRay(P,ray,.56);
  }
  vec3 result=city*vec3(.978,.979,.984);
  result=mix(result,vec3(.35,.38,.45)*(.35+.65*sat(ray.y+.4)),thin*.62);
  result*=.78+.22*smoothstep(.0,.022,profile.x);
  gl_FragColor=vec4(haze(result,P),1.);
  #endif
}
`
}
