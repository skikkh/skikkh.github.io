import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {batch} from './scenery.js'

// 47-2 の2棟の内壁。各面の上端にある切り欠きから、筐体の幅と高さを採寸。
const left=[216.17262,-30.34924,-.9853223,.1707044]
const right=[128.34857+89.0906*.9020579,-15.2692-89.0906*.431615,-.9020579,.431615]
export function displayFilter(){return `
#ifdef FACADES
bool frontLED(vec3 p,vec2 n){
  vec2 d=p.xz-vec2(216.17262,-30.34924);
  vec2 a=vec2(-.9853223,.1707044);
  vec2 e=p.xz-vec2(208.711,-53.722);
  vec2 b=vec2(-.9020579,.431615);
  vec2 delta=vec2(dot(d,vec2(-a.y,a.x)),dot(e,vec2(b.y,-b.x)));
  vec2 u=vec2(dot(d,a),dot(e,b));
  return (abs(delta.x)<.024&&u.x>.001&&u.x<27.32&&abs(dot(n,a))<.048)
    || (abs(delta.y)<.024&&u.y>.001&&u.y<27.32&&abs(dot(n,b))<.048);
}
#endif
`}
const program=`
uniform float flip;
uniform float captureFloor;
float pointStar(vec2 p){
  float phi=atan(p.x,p.y)+.62831853;
  phi=mod(phi,1.25663706)-.62831853;
  float ang=abs(phi);
  float a=length(p)*(cos(ang)+3.0776835*sin(ang));
  float dx=max(.003,fwidth(a)*.62);
  return 1.-smoothstep(1.-dx,1.+dx,a);
}
vec3 fabric(vec2 uv){
  // 会場で映っていた、対向する二面に流れる星条旗。
  float t=time*1.42;
  float u=uv.x;
  float fold=u*16.2-uv.y*1.74-t;
  float second=u*29.+uv.y*3.7-.87*t;
  vec2 f=vec2(u+.009*sin(fold)+.0031*sin(second),
     uv.y*.81+.091+(.02+.016*u)*sin(9.5*u-t)+.022*sin(fold+.23)+.007*sin(second));
  float stripe=f.y*13.;
  float aa=clamp(fwidth(stripe),.001,.21);
  float red=1.-smoothstep(.50-aa,.50+aa,abs(mod(stripe,2.)-.5));
  if(mod(stripe,2.)>1.5)red=smoothstep(2.-aa,2.,mod(stripe,2.));
  vec3 col=mix(vec3(.884,.937,1.),vec3(.893,.018,.046),red);
  // 三角形ごとに切り替わらない連続した映像座標。星は交互に6・5個を9段。
  vec2 canton=vec2(f.x/.355,stripe/7.);
  vec2 v=canton*vec2(12.,10.);
  float row=floor(v.y+.5);
  float x=mod(v.x+1.-mod(row,2.),2.)-1.;
  vec2 pt=vec2(x,v.y-row);
  float mask=pointStar(pt*vec2(2.34,2.11));
  mask*=step(.51,v.x)*step(v.x,11.49)*step(.51,row)*step(row,9.3);
  if(max(canton.x,canton.y)<1.)col=mix(vec3(.011,.104,.563),vec3(.971,.98,1.),mask);
  float light=.754+.19*sin(fold+.86)+.084*cos(second+.31)+.044*sin(3.*fold);
  return col*light;
}
void main(){
  if(P.y<captureFloor)discard;
  vec2 st=vec2(mix(U.x,1.-U.x,flip),1.-U.y);
  vec3 c=fabric(st);
  vec2 pixel=st*vec2(3072.,768.);
  vec2 aa=fwidth(pixel);
  float weight=1.-smoothstep(.18,.74,max(aa.x,aa.y));
  c*=1.-weight*(.27-.135*cos(pixel.x*6.283)-.135*cos(pixel.y*6.283));
  c*=mix(1.05,.864,night);
  gl_FragColor=vec4(haze(c,P),1.);
}`
export function canyon(scene,light){
  const group=new T.Group()
  group.name='アメリカ館　対向する二面の映像装置'
  const mat=light.material(5,null,[1,1,1])
  for(const [side,[x,z,ax,az]] of [left,right].entries()){
    const wall=new T.Group()
    const sign=side?-1:1
    wall.rotation.y=Math.atan2(-az*sign,ax*sign)
    wall.position.set(x,0,z)
    group.add(wall)
    const set=batch(wall,mat)
    const w=25.86,h=6.64,mid=sign*(1.45+w*.5)
    set(mid,7.302,.046,w+.023,h,.092,0x181920)
    for(const dir of [-1,1])set(mid+dir*(w*.5+.034),7.302,.056,.05,h,.112,0x2b3036)
    set(mid,3.95,.061,w+.12,.065,.122,0x303139)
    const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({
      vertexShader:vert,fragmentShader:varying+air+program,
      uniforms:{...light.uniforms,flip:{value:side}}
    }))
    board.position.set(mid,7.302,.094)
    wall.add(board)
    // 日本建築総合試験所 No.20の木製ルーバー。木材の背後は暗い取付下地。
    const wood=batch(wall,light.material(3,null,[.55,.41,.31]))
    set(13.655*sign,1.961,-.017,27.31,3.922,.034,0x282425)
    for(let i=0;i<33;i++)wood(13.655*sign,.064+.1188*i,.043,27.306,.072,.086,0x957155)
    for(let i=0;i<17;i++)set(sign*(i+.5)*1.602,1.96,.008,.046,3.92,.015,0x25242a)
    set(.72*sign,7.272,-.015,1.445,6.691,.03,0x453b35)
    for(let i=0;i<56;i++)wood(.72*sign,3.964+.1188*i,.043,1.44,.072,.086,0x957155)
    set.add();wood.add()
  }
  scene.add(group)
  return group
}
