// C棟の店内。座標を会場に変換してから一括描画。軒内・昼夜の混合は専用材質に限定する。
import * as T from './lib/three.module.min.js'
import {vert,varying,air} from './light.js'
import {C,S,X,Z,toWorld} from './saigon-plan.js'
export const tau=2*Math.PI
export function batch(){
  const pos=[],ink=[],uv=[],index=[]
  function quad(a,b,c,d,tone,k=0,p=1,map){
    const n=pos.length/3
    for(const v of [a,b,c,d]){
      pos.push(...toWorld(...v))
      ink.push(tone>>16,(tone>>8)&255,tone&255)
      if(!map)uv.push(k,p)
    }
    if(map)uv.push(...map)
    index.push(n,n+1,n+2,n,n+2,n+3)
  }
  function box(s,y,d,w,h,b,color,k,p,angle=0,faces=63){
    const x=.5*w*Math.cos(angle),z=.5*w*Math.sin(angle),u=-.5*b*Math.sin(angle),v=.5*b*Math.cos(angle)
    const corners=[[s-x-u,d-z-v],[s+x-u,d+z-v],[s+x+u,d+z+v],[s-x+u,d-z+v]]
    const lo=corners.map(([a,b])=>[a,y-h*.5,b]),hi=corners.map(([a,b])=>[a,y+h*.5,b])
    for(let i=0;i<4;i++)if(faces>>i&1){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],color,k,p)}
    if(faces&16)quad(...hi,color,k,p)
    if(faces&32)quad(...lo,color,k,p)
  }
  function rod(a,b,r,color,k=0,p=1,n=8,r2=r,lid=0){
    const t=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3().crossVectors(t,Math.abs(t.y)<.9?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize()
    const v=new T.Vector3().crossVectors(t,u)
    const e=pos.length/3
    for(let i=0;i<n;i++){
      const a0=tau*i/n,dx=Math.cos(a0),dy=Math.sin(a0),x=u.x*dx+v.x*dy,y=u.y*dx+v.y*dy,z=u.z*dx+v.z*dy
      pos.push(...toWorld(a[0]+x*r,a[1]+y*r,a[2]+z*r),...toWorld(b[0]+x*r2,b[1]+y*r2,b[2]+z*r2))
      ink.push(color>>16,(color>>8)&255,color&255,color>>16,(color>>8)&255,color&255)
      uv.push(k,p,k,p)
      const j=e+2*i,l=e+2*((i+1)%n)
      index.push(j,j+1,l+1,j,l+1,l)
      if(i>0&&i<n-1){
        if(lid&1)index.push(e,j,l)
        if(lid&2)index.push(e+1,l+1,j+1)
      }
    }
  }
  const tub=(x,z,h,H,r,col,k=0,p=1,n=10,q=r,lid=0)=>rod([x,h,z],[x,H,z],r,col,k,p,n,q,lid)
  function geometry(){
    const g=new T.BufferGeometry()
    g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(ink,3,true))
    g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {box,quad,tub,rod,geometry}
}
const header=varying+air+`
uniform float captureFloor,seatEye;
const vec2 gateCorner=vec2(${X.toFixed(7)},${Z.toFixed(7)});
const vec2 alongShop=vec2(${C},${S});
const vec2 backShop=vec2(${S},-${C});
float mottled(vec2 v){
  vec3 w=fract(v.xyx*vec3(.1013,.0991,.1067));
  w+=dot(w,w.yzx+17.3);
  return fract((w.x+w.y)*w.z);
}
float dye(vec2 v){
  vec2 g=floor(v);vec2 a=fract(v);
  a=a*a*(3.-2.*a);
  return mix(mix(mottled(g),mottled(g+vec2(1.,0.)),a.x),mix(mottled(g+vec2(0.,1.)),mottled(g+1.),a.x),a.y)-.5;
}
vec3 localGlow(vec2 q,float y,vec3 n){
  float side=dot(n.xz,alongShop),front=dot(n.xz,backShop);
  float sunlight=(1.-night)*(1.-.65*dusk)*(1.-.48*rain);
  float window=(1.-smoothstep(0.,7.5,q.y))*sunlight;
  vec3 warm=vec3(.956,.865,.731);
  float down=max(0.,n.y),away=max(0.,-n.y);
  float base=.72+.26*down-.29*away+.045*side-.037*front;
  vec2 v=vec2(mod(q.x+7.08,3.60)-1.8,mod(q.y-1.62,3.12)-1.56);
  float shaded=1.-smoothstep(.05,1.97,length(v));
  float stripe=1.-smoothstep(0.,1.9,abs(q.x-3.19));
  float pointLamp=(.072+.27*down)*shaded+.16*stripe;
  vec3 warmLight=warm*(base+pointLamp);
  float edgeFalloff=smoothstep(.0,.83,min(min(6.35-q.x,q.x+7.54),min(18.08-q.y,q.y+.09)));
  float contact=.66+.34*min(1.,edgeFalloff+smoothstep(0.,.32,y));
  float daylight=.47+.24*down-.25*front;
  vec3 radiance=warmLight+vec3(.47,.62,.85)*window*daylight;
  radiance*=contact*(.675+.289*seatEye+.094*night);
  return radiance;
}
`
const first=`void main(){
  if(P.y<captureFloor)discard;
  vec2 q=vec2(dot(P.xz-gateCorner,alongShop),dot(P.xz-gateCorner,backShop));
  vec3 n=normalize(toolNormal),viewRay=normalize(cameraPosition-P);
  if(dot(n,viewRay)<0.)n=-n;
  float fresnel=pow(1.-clamp(dot(n,viewRay),0.,1.),3.);
`
const solid=`
  float kind=floor(U.x+.5);
  vec3 diffuse=localGlow(q,P.y,n);
  vec2 wall=vec2(dot(n.xz,alongShop),dot(n.xz,backShop));
  vec2 p=abs(n.y)>.54?q:vec2(dot(q,vec2(-wall.y,wall.x)),P.y);
  vec3 c=col;
  float d=max(fwidth(p.y),fwidth(p.x));
  float narrow=1.-smoothstep(.004,.045,d);
  float gloss=0.;
  if(kind==1.){
    vec2 tile=q*.99;
    vec2 joints=abs(fract(tile+.5)-.5);
    float seam=1.-smoothstep(.001,.003+min(.046,d),min(joints.x,joints.y));
    c*=1.+dye(q*3.1)*.107+.077*narrow*dye(q*140.)-.19*seam*(.17+.83*narrow)+.022*dye(q*22.);
    gloss=.077;
  }else if(kind==2.){
    float r=dye(vec2(p.y*4.,p.x*9.))*1.5;
    c*=.94+.23*dye(vec2(p.x*6.,p.y*53.+r))+.11*dye(vec2(p.x*2.,p.y*12.+r));
    gloss=.051;
  }else if(kind==3.){
    gloss=.41;
    c*=.78+.27*abs(n.y)+.14*dot(n.xz,alongShop);
  }else if(kind==4.){
    diffuse=vec3(1.);
  }else if(kind==5.){
    float pick=sin(391.*P.y)*sin(dot(P.xz,vec2(164.,236.)));
    c*=(.957+.17*pick*narrow)*(.89+.17*max(0.,n.y));
    diffuse=vec3(1.08,1.04,1.01);
  }else if(kind==6.){
    vec2 joints=abs(fract(p*vec2(4.,8.)+.5)-.5);
    c*=.88+.14*smoothstep(.009,.055+min(d,.065),min(joints.x,joints.y));
    gloss=.19;
  }else if(kind==7.){
    c*=1.+.075*narrow*dye(p*80.);
    gloss=.25;
  }
  vec3 reflection=reflect(-viewRay,n);
  float shine=.072+fresnel*.42+.50*pow(max(0.,reflection.y),24.);
  float y=P.y;
  float shadeUnder=(1.-smoothstep(.038,.235,y));
  float beamShade=(1.-smoothstep(.021,.15,abs(y-3.548)))*smoothstep(2.7,3.3,y);
  diffuse*=1.-.115*beamShade;
  if(kind==1.){
    float edge=1.-smoothstep(.03,.76,min(q.x+7.49,18.03-q.y));
    float counterShade=(1.-smoothstep(.03,.91,abs(q.x-3.209)))*smoothstep(.82,2.,q.y);
    diffuse*=1.-.26*edge-.245*counterShade;
  }else if(kind!=4.&&kind!=5.)diffuse*=1.-.17*shadeUnder;
  vec3 value=c*diffuse*U.y+vec3(1.,.905,.735)*(gloss*shine);
  gl_FragColor=vec4(haze(max(value,vec3(0.)),P),1.);
}`
export function finishes(light){
  const near={value:0}
  const make=(b,o={},u={},extra='')=>new T.ShaderMaterial({vertexShader:vert,fragmentShader:header+extra+first+b,side:T.DoubleSide,vertexColors:true,uniforms:{...light.uniforms,seatEye:near,...u},...o})
  const print=tex=>make(`
    vec4 ink=texture2D(saigonSheet,U);
    if(ink.a<.34)discard;
    vec3 illumination=mix(localGlow(q,P.y,n),vec3(1.),col.r);
    gl_FragColor=vec4(haze(ink.rgb*illumination,P),1.);
  }`,{},{saigonSheet:{value:tex}},'uniform sampler2D saigonSheet;\n')
  const shadow=()=>make(`
    vec2 f=abs(2.*U-1.);
    float a=1.-smoothstep(.27,1.,dot(f,f)*.62);
    gl_FragColor=vec4(vec3(.113,.081,.057),a*col.r);
  }`,{transparent:true,depthWrite:false})
  const glass=()=>make(`
    vec3 ray=reflect(-viewRay,n);ray.y=abs(ray.y);
    vec3 skyTint=atmosphere(normalize(ray+vec3(.01,.07,0.)));
    float mirror=(.09+.084*(1.-night)+.445*fresnel)*(1.-seatEye*.39);
    float rim=1.-smoothstep(.02,.24,abs(P.y-1.917-.38*viewRay.y));
    vec3 value=mix(vec3(.34,.431,.49)*(1.-night*.71),skyTint,.45)+vec3(.156*rim);
    // 軒先と舗装が引き戸に映る位置を目線で移動。窓に描く光は2層のガラスに限定。
    float belt=(.22-.18*night)*(1.-smoothstep(.005,.145,abs(P.y-1.45+.39*ray.y)));
    value+=vec3(.64,.67,.69)*belt;
    gl_FragColor=vec4(haze(value,P),mirror);
  }`,{transparent:true,depthWrite:false})
  return {near,room:make(solid),glass:glass(),shade:shadow(),print}
}
