import * as T from './lib/three.module.min.js'
import {fireScore} from './fire-score.js'
import {wrap} from './light.js'
const tau=Math.PI*2
function generator(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
}
const kinds=['bloom','lace','willow','palm','pearl','disk']
function directions(e,quality){
  const rand=generator(e.seed)
  const kind=kinds.indexOf(e.form)
  const data=[]
  const count=Math.floor((.62+e.r*.0065)*[312,370,432,93,66,208][kind]*quality)
  const ring=kind===5
  for(let i=0;i<count;i++){
    let v=1-2*(i+.5)/count
    let a=i*2.399963+rand()*.1,r=Math.sqrt(1-v*v)
    let x=r*Math.cos(a),y=v,z=r*Math.sin(a)
    if(ring){
      const rot=.96
      x=Math.cos(a)*Math.cos(rot);y=Math.sin(a);z=Math.cos(a)*Math.sin(rot)
      const q=.58*x-.814*y
      y=x*.814+y*.58;x=q
    }
    const inner=i%5===2&&kind!==3
    const angle=.06*rand()
    let radius=e.r*(.943+rand()*.106)*(inner?.35+.21*rand():1)
    const cluster=kind===2||kind===3||kind===1
    if(cluster){
      radius*=.79+.34*rand()
      if(kind===2)y=y*.77+.086
    }
    const life=e.duration*(.77+rand()*.351)*(inner?.72:1)
    const seed=rand()
    const a1=inner?e.b:e.a,b1=inner?e.a:e.b
    data.push(...e.p,e.t+angle,radius*x,radius*y,radius*z,life,...a1,kind,...b1,seed)
    if(kind===3||kind===2&&i%3===0){
      for(let j=0;j<2;j++){
        const q=radius*(.94+.096*rand())
        data.push(...e.p,e.t+angle+.093*rand(),q*x+1.2*rand(),q*y+1.3*rand(),q*z,life*.88,...a1,kind,...b1,rand())
      }
    }
  }
  return new Float32Array(data)
}
const sparks=`
  attribute vec4 center,dir,hue,fade;
  uniform float time,pixelHeight;
  varying vec4 C;
  varying vec2 U;
  float sat(float k){return clamp(k,0.,1.);}
  float kind,seed;
  vec3 path(float t){
    if(kind>5.5){
      float u=sat(t/dir.w);
      float m=1.-(1.-u)*(1.-u*.52);
      return center.xyz+dir.xyz*m+vec3(sin(t*4.+seed)*.7,0.,0.);
    }
    float drag=kind==2.?1.14:kind==1.?1.42:kind==3.?1.19:1.95;
    float distance=1.-exp(-t*drag);
    float fall=kind==2.?4.96:3.74;
    float offset=1.4*(seed-.5);
    vec3 travel=dir.xyz*distance;
    travel.y-=fall*(t*1.48-(1.-exp(-t*1.25))*1.18);
    travel.x-=.97*t*t/(1.+.16*t);
    travel.xz+=offset*vec2(sin(seed*60.+t*5.),cos(seed*38.+t*4.))*t*.49;
    return center.xyz+travel;
  }
  void main(){
    U=uv;kind=hue.w;seed=fade.w;
    float life=dir.w,age=time-center.w;
    if(age<0.||age>life){C=vec4(0.);gl_Position=vec4(3.,-2.,2.,1.);return;}
    float progress=age/life;
    float memory=kind==2.?1.08:kind==3.?.59:kind==1.?.63:kind==4.?.183:kind>5.5?.52:.128;
    float lag=uv.y*uv.y*min(age,memory*(.48+seed*.79));
    #ifdef HEAD
    lag=0.;
    #endif
    float m=max(.0,age-lag);
    vec3 p=path(m);
    vec4 here=projectionMatrix*viewMatrix*vec4(p,1.);
    vec4 to=projectionMatrix*viewMatrix*vec4(path(m+.012),1.);
    vec2 forward=to.xy/to.w-here.xy/here.w;
    vec2 normal=normalize(forward.yx*vec2(-1.,1.)+vec2(.0000001));
    float width=kind==3.?1.65:kind>5.5?1.62:kind==4.?1.5:1.;
    width*=(.75+seed*.62)*(1.32-.54*progress);
    float q=projectionMatrix[1][1]*pixelHeight/max(40.,here.w);
    float flare=1.-smoothstep(.0,.15,uv.y);
    width*=max(1.52,.427*q)*(1.+.77*flare);
    here.xy+=normal*(uv.x-.5)*width*2./pixelHeight*here.w*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
    if(uv.y<.015)here.xy+=normalize(forward+.000001)*min(1.39,q*.39)/pixelHeight*here.w;
    #ifdef HEAD
      here=projectionMatrix*viewMatrix*vec4(path(age),1.);
      vec2 stretch=vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
      here.xy+=(uv-.5)*max(6.4,q*2.18)*(kind>5.5?1.55:1.)*2./pixelHeight*here.w*stretch;
    #endif
    gl_Position=here;
    vec3 color=mix(hue.rgb,fade.rgb,smoothstep(.14,.51,progress+.14*seed-.07));
    if(kind==2.||kind==1.)color=mix(color,vec3(1.,.535,.205),uv.y*.67);
    if(kind>5.5)color=mix(vec3(1.,.93,.73),vec3(1.,.37,.094),uv.y);
    float strobe=pow(abs(sin(time*(8.+seed*11.)+seed*300.)),7.);
    float power=(.61+.42*seed)*(1.-smoothstep(.44+.16*seed,1.,progress));
    if(kind==2.)power*=.61+.84*strobe;
    if(kind==4.||kind==0.)power*=.86+.56*strobe;
    if(kind>5.5)power*=.57;
    power*=smoothstep(.0,.075,age);
    power*=mix(1.,.31,uv.y);
    #ifdef HEAD
      C=vec4(color,power*(kind>5.5?1.3:kind==2.?.72:1.98));
    #else
      C=vec4(color*(1.+flare*.91),power);
    #endif
  }`
const glow=`
  varying vec4 C;
  varying vec2 U;
  void main(){
    float d=abs(U.x-.5);
    float k=exp(-36.*d*d)+.247*exp(-d*d*10.);
    float twinkle=fract(56.671*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
    float alpha=C.w*k*(1.-smoothstep(.38,1.,U.y))*(1.-.7*U.y+.7*U.y*twinkle);
    #ifdef HEAD
      vec2 c=U-.5;float r=dot(c,c);
      alpha=C.w*(exp(-r*153.)*1.45+exp(-r*36.)*.255+exp(-r*15.)*.085);
    #endif
    gl_FragColor=vec4(C.xyz,alpha);
  }`
const vapor=`
  attribute vec4 origin,col,sizeInfo;
  varying vec2 v;
  varying vec4 pigment;
  varying float key,progress,age;
  uniform float time;
  void main(){
    age=time-origin.w;progress=age/sizeInfo.x;key=sizeInfo.y;
    float radius=col.w;
    float spread=radius*(.38+.57*(1.-exp(-age*1.25))+.079*age);
    vec3 p=origin.xyz+vec3(-2.53*age,-.26*age,.09*age);
    vec4 viewPos=viewMatrix*vec4(p,1.);
    viewPos.xy+=position.xy*spread*2.62;
    gl_Position=projectionMatrix*viewPos;
    v=uv-.5;
    pigment=vec4(col.rgb,sizeInfo.z);
  }`
const fog=`
  varying vec2 v;
  varying vec4 pigment;
  varying float key,progress,age;
  uniform vec3 spill;
  float hash(vec2 p){vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+31.32);return fract((r.x+r.y)*r.z);}
  float n(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0,1.)),hash(i+1.),f.x),f.y);
  }
  float cloud(vec2 p){
    float a=.53,t=.0;
    for(int i=0;i<5;i++){
      t+=a*n(p);p=mat2(1.72,1.268,-1.268,1.72)*p+key*12.;a*=.53;
    }
    return t;
  }
  void main(){
    float r=length(v);
    if(r>.5||age<.0)discard;
    vec2 p=v*6.+vec2(key,age*.12);
    float f=cloud(p);
    float d=1.-smoothstep(.05,.445,r+.15*(f-.5));
    float diffuse=pow(max(.0,f-.198),1.67)*.88*d*(1.-smoothstep(.39,1.,progress));
    vec3 c=mix(vec3(.057,.07,.096),pigment.rgb,.31*exp(-.56*age));
    c+=spill*(.092+.21*exp(-age*.036));
    float flash=exp(-age*7.6);
    vec3 hot=(.43+pigment.rgb)*flash;
    vec3 aura=hot*(exp(-r*11.)*.46+exp(-r*r*304.)*.9);
    aura+=pigment.rgb*exp(-6.2*r)*exp(-1.38*age)*.12;
    gl_FragColor=vec4((diffuse*c+aura)*pigment.a,1.);
  }`
function geometry(length,attrs,segments){
  const g=new T.InstancedBufferGeometry()
  g.copy(new T.PlaneGeometry(1,1,1,segments))
  const data=new Float32Array(length*attrs.length*4)
  const stream=new T.InstancedInterleavedBuffer(data,attrs.length*4)
  stream.setUsage(T.DynamicDrawUsage)
  attrs.forEach((n,i)=>g.setAttribute(n,new T.InterleavedBufferAttribute(stream,4,i*4)))
  g.instanceCount=0
  return {data,g,commit(n){
    g.instanceCount=n
    stream.clearUpdateRanges()
    if(n)stream.addUpdateRange(0,n*stream.stride)
    stream.needsUpdate=true
  }}
}
export function fireworks(light,pixel,mobile=false,film=false){
  const group=new T.Group(),score=fireScore(),quality=film?1.14:mobile?.58:1
  const uniforms={time:light.uniforms.time,pixelHeight:pixel,spill:light.uniforms.spill}
  const fly=geometry(31500,['center','dir','hue','fade'],mobile?8:13)
  const heads={g:new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())}
  for(const key of ['center','dir','hue','fade'])heads.g.setAttribute(key,fly.g.getAttribute(key))
  heads.g.instanceCount=0
  const plume=geometry(125,['origin','col','sizeInfo'],1)
  function add(geo,vertexShader,fragmentShader,order){
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})
    if(geo===heads)material.defines={HEAD:1}
    const m=new T.Mesh(geo.g,material)
    m.frustumCulled=false;m.renderOrder=order
    group.add(m)
  }
  add(fly,sparks,glow,13)
  add(heads,sparks,glow,14)
  add(plume,vapor,fog,11)
  let signature=''
  function update(time){
    const glow=uniforms.spill.value
    glow.set(0,0,0)
    let puff=0,key='',active=[]
    for(const e of score){
      const age=time-e.t,climb=1.65+e.p[1]*.0085
      if(age< -climb)break
      if(age>e.duration+4.11){e.paths=null;continue}
      if(age>=0){
        const power=e.r/76
        const bright=(Math.exp(-age*4.6)*.72+.31*Math.exp(-age*.95))*power
        glow.x+=bright*e.a[0];glow.y+=bright*e.a[1];glow.z+=bright*e.a[2]
        if(puff<125){
          plume.data.set([...e.p,e.t,...e.a,e.r,e.duration+4.1,e.seed%101,.47+power*.31,0],puff*12)
          puff++
        }
      }
      if(age>e.duration*1.16+.08)continue
      if(age<-.035&&e.r<34)continue
      if(age<0){
        const [x,y,z]=e.p,k=e.seed%7,jump=(x+166)*.23
        const v=[x-jump,.3,z,e.t-climb,jump,y-.3,.0,climb,1,.73,.423,6,1,.52,.17,k/7]
        active.push(v);key+=e.seed+'r'
      }else{
        if(!e.paths)e.paths=directions(e,quality)
        active.push(e.paths);key+=e.seed+'b'
      }
    }
    glow.multiplyScalar(.71/(1.+glow.length()*.19))
    plume.commit(puff)
    if(signature!==key){
      let count=0
      for(const data of active){
        if(count+data.length>fly.data.length)break
        fly.data.set(data,count);count+=data.length
      }
      fly.commit(count/16);heads.g.instanceCount=count/16;signature=key
    }
  }
  return {group,score,update}
}
