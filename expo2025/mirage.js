import * as T from './lib/three.module.min.js'

// 描画方向から天球の経緯度を求める。月は球面上の経緯度で月面を参照する。
export const heavens=`
uniform sampler2D stars,curtain,moon;
uniform float spectacle;
vec3 dreamSky(vec3 d,vec3 c){
  if(dream<.5||night<.5)return c;
  float y=max(0.,d.y),a=atan(d.x,d.z);
  float lon=a*.159154943;
  float alt=asin(min(y,1.))*.63661977;
  float fade=smoothstep(-.06,.07,d.y);
  vec2 uv=vec2(lon+.12+.00018*time,1.-alt);
  vec3 star=textureLod(stars,uv,.1).rgb;
  float twinkle=sin(1553.*d.x+1342.*d.z+time*2.)*sin(677.*d.y-1.37*time);
  star*=.71+.34*twinkle*smoothstep(.23,.86,star.r);
  float horizon=pow(1.-y,5.);
  vec3 space=vec3(.009,.025,.097)+vec3(.028,.043,.095)*pow(1.-y,2.);
  space+=horizon*(vec3(.147,.057,.102)+vec3(.082,.093,.067)*cos(3.*a-.37));
  space+=star*smoothstep(-.08,.32,y)*(.93-.27*spectacle);
  float t=time*.051;
  float u=lon-.136+.003*sin(9.*a+t)+.00052*time;
  float v=alt*(1.24+.21*sin(3.*a-.7*t))-.042*sin(4.*a+1.25*t)-.047;
  float flow=.004*cos(a*21.-t*1.7)+.0015*sin(a*30.+t*1.3);
  vec3 veils=texture2D(curtain,vec2(u+flow*v,clamp(v,.001,.999))).rgb;
  float pulse=sin(a*4.+t)*.32+.83;
  veils+=texture2D(curtain,vec2(-u*.999-.355,clamp(v*1.39+.121+.018*sin(a*2.-t),.001,.999))).brg*vec3(.15,.2,.64);
  space+=veils*vec3(.71,1.18,.92)*pulse*.585*(1.-.58*spectacle);
  vec3 polar=normalize(vec3(-.61,.213,-1.));
  vec3 right=normalize(cross(polar,vec3(0.,1.,0.)));
  vec3 up=cross(right,polar);
  float r=distance(d,polar);
  vec3 moonC=vec3(1.,.906,.748);
  const float radius=.029;
  space+=moonC*(.16*exp(-r*6.7)+.21*exp(-r*27.)+.33*exp(-abs(r-radius)*119.));
  if(r<radius+.002){
    vec2 xy=vec2(dot(d,right),dot(d,up))/radius;
    vec3 norm=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
    vec2 atlas=vec2(.508+atan(norm.x,norm.z)*.159155,.5-asin(clamp(norm.y,-1.,1.))*.31831);
    vec3 texel=textureLod(moon,atlas,0.).rgb;
    vec3 luna=moonC*(.086+1.10*pow(texel,vec3(1.55)))*(.09+.92*sqrt(sat(dot(norm,normalize(vec3(.68,.25,.68))))));
    space=mix(space,luna+.064,1.-smoothstep(radius-.0006,radius+.00045,r));
  }
  return mix(c,space+spill*.077,fade*(1.-spectacle*.19));
}`

// 三次元の軌道を公転する光の粒と、地上の木立・水際を漂う粒子
export function stardust(scene,light,pixels,mobile){
  let seed=725178
  const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  function field(count,kind){
    const data=[]
    for(let i=0;i<count;i++)data.push(next(),next(),next(),next(),next(),next())
    const a=new T.InterleavedBuffer(new Float32Array(data),6)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.InterleavedBufferAttribute(a,3,0))
    g.setAttribute('randoms',new T.InterleavedBufferAttribute(a,3,3))
    const m=new T.Points(g,new T.ShaderMaterial({
      depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      uniforms:{...light.uniforms,pixels},defines:{LOOP:kind},
      vertexShader:`
      uniform float time,pixels,spectacle;
      attribute vec3 randoms;
      varying vec3 color;
      void main(){
        float t=time;
        float a=position.x*6.2831853;
        float b=randoms.z*6.2831853;
        float phase=b+t*.91;
        float h,r,size,alpha;
        vec3 p;
        float twist=.5+.5*sin(phase+17.*position.z);
        #if LOOP==1
          a+=t*.016;
          float speed=.013*t;
          float theta=a*3.+time*.127;
          float wind=sin(2.*a+1.+speed)*.5+.5;
          float band=floor(randoms.x*5.);
          float width=1.+31.*pow(position.y,5.)+band*.66;
          r=307.+17.*sin(theta*.6666667)+9.*cos(5.*a+time*.148)+width*(position.z-.5);
          h=31.+wind*21.+pow(.5+.5*cos(a-.4-speed),7.)*52.;
          h+=6.*cos(theta+band*.24)+(randoms.y-.35)*width*.7;
          p=vec3(cos(a)*r,h+sin(phase)*.47,sin(a)*r);
          float wave=pow(.5+.5*sin(theta*2.-time*.49),3.);
          color=mix(vec3(.19,.71,1.),vec3(1.,.546,.16),smoothstep(.07,.51,randoms.x));
          color=mix(color,vec3(1.,.94,.66),wave*.79);
          size=.11+pow(randoms.y,7.)*.38;
          alpha=(.31+twist*.77)*(.16+.83*wave)*(1.-spectacle*.94);
        #else
          r=265.*sqrt(position.y);
          p=vec3(cos(a)*r,position.z*position.z*13.+.53,sin(a)*r);
          if(randoms.y>.75){
            p.xz=vec2(-75.,225.)+vec2(140.,56.)*sqrt(position.y)*vec2(cos(a),sin(a));
            p.y*=.53;
          }else if(randoms.y>.48){
            p.xz=vec2(7.,-89.)+vec2(67.,92.)*sqrt(position.y)*vec2(cos(a),sin(a));
          }else if(randoms.y<.22){
            p.xz=vec2(cos(a),sin(a))*(304.+position.y*36.);
            p.y+=randoms.x>.65?13.:0.;
          }
          p+=vec3(cos(t*.44+b),sin(phase)*.69,sin(t*.76+b))*vec3(.83,.62,.93);
          color=mix(vec3(1.,.46,.062),vec3(.092,.88,.91),smoothstep(.32,.76,randoms.x));
          size=.036+.065*randoms.z;
          alpha=(.066+pow(twist,2.))*2.6*(1.-.62*spectacle);
        #endif
        vec4 mv=viewMatrix*vec4(p,1.);
        float r0=size*pixels*projectionMatrix[1][1]/max(.1,-mv.z);
        gl_PointSize=clamp(r0*3.65,3.1,52.);
        color*=alpha*min(1.,.21+r0*1.3)*smoothstep(1.,3.,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader:`
      varying vec3 color;
      void main(){
        vec2 xy=gl_PointCoord-.5;
        float q=dot(xy,xy);
        float energy=exp(-q*165.)+.23*exp(-q*22.);
        gl_FragColor=vec4(color*energy,1.);
      }`
    }))
    m.frustumCulled=false
    m.renderOrder=7
    return m
  }
  const particles=new T.Group()
  particles.add(field(mobile?18500:39400,1),field(mobile?3300:9270,0))
  particles.visible=false
  scene.add(particles)
  return particles
}
