import {inochiHaze,inochiGlare} from './inochi.js'
import {hazePass} from './haze.js'
import * as T from './lib/three.module.min.js'
/* 深度から接地影を求め、逆光と焦点の処理を最後に合成する。 */
export function finish(renderer,camera,light,mobile,film){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const type=hdr?T.HalfFloatType:T.UnsignedByteType
  const rt=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1),samples:mobile?0:4})
  const adapted=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}))
  let index=0,lastFrame=0,initialized=false
  const ao=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const fog=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
  const landing=new T.Vector4(0,0,0,0)
  const uniforms={walkLight:{value:0},landing:{value:landing},...light.uniforms,adaptation:{value:0},lens:{value:0},exposure:{value:adapted[0].texture},eye:{value:camera.matrixWorld},mist:{value:fog.texture},mistSize:{value:new T.Vector2()},image:{value:rt.texture},depthMap:{value:rt.depthTexture},occlusion:{value:ao.texture},nearFar:{value:new T.Vector2()},size:{value:new T.Vector2()},projection:{value:new T.Vector2()},principal:{value:new T.Vector2()},sunUV:{value:new T.Vector3()},night:light.uniforms.night,fire:light.uniforms.fire,dream:light.uniforms.dream,dusk:light.uniforms.dusk,focus:{value:new T.Vector2()}}
  const highlights=Array.from({length:5},()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
  highlights.forEach((target,i)=>uniforms['glow'+i]={value:target.texture})
  const quad=new T.PlaneGeometry(2,2)
  const common=`
    uniform sampler2D image,depthMap,occlusion,exposure;
    uniform float adaptation,lens,after,rain,time;
    uniform vec2 nearFar,size,projection,principal,focus;
    uniform vec3 sunUV;
    uniform float dusk,night,dream,fire,waterNight;
    uniform sampler2D glow0,glow1,glow2,glow3,glow4;
    varying vec2 v;
    float z(vec2 q){
      float d=texture2D(depthMap,q).r;
      return nearFar.x/(1.-d*(1.-nearFar.x/nearFar.y));
    }
    vec3 point(vec2 q,float depth){return vec3((q*2.-1.+principal)*projection,-1.)*depth;}
    float hash(vec2 a){return fract(52.982*.9999*fract(dot(a,vec2(.06711056,.00583715))));}
  `
  const pass=fragmentShader=>new T.Mesh(quad,new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:common+fragmentShader,depthTest:false,depthWrite:false}))
  const adapt=pass(`
    void main(){
      // 中央を重くした対数平均測光。夕日そのものは抑え、空と暗部の両方を残す
      float meter=0.,total=0.;
      for(int y=0;y<8;y++)for(int x=0;x<12;x++){
        vec2 at=vec2((float(x)+.48)/12.,(float(y)+.51)/8.);
        float w=.23+exp(-dot(at-.5,at-.5)*13.);
        vec3 rgb=clamp(texture2D(image,at).rgb,.032,2.4);
        meter+=log(.012+dot(rgb*rgb,vec3(.219,.689,.092)))*w;
        total+=w;
      }
      float linear=exp(meter/total);
      float target=mix(mix(.219,.153,after),.058,night);
      float ev=clamp(pow(target/linear,.159),.789,mix(1.247,1.113,night));
      if(night>.5)ev=mix(1.,ev,.61);
      float preceding=texture2D(exposure,vec2(.5)).r*2.;
      gl_FragColor=vec4(mix(preceding,ev,adaptation)*.5,0.,0.,1.);
    }`)
  adapt.frustumCulled=false
  const bloomPass=highlights.map((target,i)=>{
    const m=pass(`uniform sampler2D feed;
      void main(){
        vec2 t=1./vec2(textureSize(feed,0));
        vec3 color=texture2D(feed,v).rgb*.15625;
        for(int j=0;j<4;j++){
          vec2 dir=vec2(j<2?1.:-1.,j==0||j==2?1.:-1.);
          color+=texture2D(feed,v+dir*t*.86).rgb*.1171875;
          color+=texture2D(feed,v+dir*t*2.01).rgb*.03125;
          color+=texture2D(feed,v+vec2(dir.x*1.9,0.)*t).rgb*.03125;
          color+=texture2D(feed,v+vec2(0.,dir.y*1.9)*t).rgb*.03125;
        }
        #ifdef THRESHOLD
          float h=max(color.r,max(color.g,color.b));
          float top=max(max(texture2D(feed,v).r,texture2D(feed,v).g),texture2D(feed,v).b);
          float threshold=mix(.762,.724,night);
          color*=smoothstep(threshold*.76,threshold*1.42,h*.51+top*.49);
        #endif
        gl_FragColor=vec4(color,1.);
      }`)
    if(!i)m.material.defines={THRESHOLD:1}
    m.material.uniforms={...uniforms,feed:{value:(i?highlights[i-1]:rt).texture}}
    return m
  })
  const shadow=pass(`
    void main(){
      // 縮小した接地影の位置・法線は同じ深度テクセル中心から復元する。
      vec2 uv=(floor(v*size)+.5)/size;
      float d=z(uv);
      if(d>1300.){gl_FragColor=vec4(1.);return;}
      vec3 p=point(uv,d);
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec3 n=normalize(cross(dx,dy));
      float radius=clamp(d*.032,.93,21.);
      float pixels=clamp(radius*size.y/(2.*projection.y*d),6.,95.);
      float a=hash(gl_FragCoord.xy)*6.283;
      vec2 dir=vec2(cos(a),sin(a));
      float sum=0.;
      const int N=${film?32:mobile?9:15};
      for(int i=0;i<N;i++){
        dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        float f=(float(i)+.42)/float(N);
        vec2 q=(floor(uv*size+dir*(2.+pixels*f*f))+.5)/size;
        vec3 delta=point(q,z(q))-p;
        float ds=length(delta);
        sum+=max(0.,dot(n,delta)/max(ds,.0001)-.08)*max(0.,1.-ds/radius);
      }
      float factor=1.-min(.64,sum*2.55/float(N));
      gl_FragColor=vec4(vec3(factor),1.);
    }`)
  const volume=pass(inochiHaze(hazePass,mobile))
  volume.material.defines={STEPS:film?56:mobile?19:28}
  volume.frustumCulled=false
  const grade=pass(`
    ${inochiGlare}
    uniform sampler2D mist;
    uniform vec2 mistSize;
    uniform vec4 landing;
    uniform float walkLight;
    vec3 groundMark(vec3 rgb,vec2 uv,float depth){
      // 描画済みの前面を世界座標に戻す。舗装やスロープの起伏・段差と遮蔽を共有する。
      vec3 p=(eye*vec4(point(uv,depth),1.)).xyz-landing.xyz;
      vec3 dx=dFdx(p),dy=dFdy(p),normal=cross(dx,dy);
      float r=length(p.xz);
      float width=clamp(.55*fwidth(r),.001,.45*abs(landing.w));
      float radius=abs(landing.w);
      float delta=r-radius;
      if(delta>radius*.46||abs(p.y)>.14+r*.55||abs(normal.y)<.66*length(normal))return rgb;
      float stroke=max(radius*.057,min(width*1.22,radius*.16));
      float line=1.-smoothstep(stroke-width,stroke+width,abs(delta));
      float going=step(0.,landing.w);
      vec3 tint=mix(vec3(.51,.86,.97),vec3(.258,.826,1.),going);
      float fill=1.-smoothstep(-width,width,delta);
      float glow=exp(-abs(delta)*10./radius);
      vec3 lit=mix(rgb,tint,(.21+.16*going)*fill+.19*glow);
      return mix(lit,vec3(1.),line*.98);
    }
    vec4 gather(vec2 uv,float depth){
      vec4 value=vec4(0.);float count=0.;
      vec2 origin=floor(uv*mistSize)+.5;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 p=origin+vec2(i,j);
        vec2 diff=p-uv*mistSize;
        vec2 at=p/mistSize;
        float w=exp(-dot(diff,diff)*.57)/(1.+abs(z(at)-depth)*16./max(.01,depth));
        count+=w;value+=texture2D(mist,at)*w;
      }
      return value/max(count,.018);
    }
    void main(){
      vec2 screen=v-.5;
      float r2=dot(screen,screen);
      vec2 uv=.5+screen*(1.-lens*.067*(.51-r2));
      vec3 c=texture2D(image,uv).rgb;
      if(lens>.01){
        vec2 shift=(uv-.5)*lens*.00156*r2;
        c.r=texture2D(image,uv+shift).r;
        c.b=texture2D(image,uv-shift).b;
      }
      float d=z(uv);
      float local=texture2D(occlusion,uv).r*2.;
      float weight=2.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 q=uv+vec2(i,j)*1.7/size;
        float w=1./(1.+abs(z(q)-d)*20./max(d,.01));
        local+=texture2D(occlusion,q).r*w;weight+=w;
      }
      c*=mix(vec3(1.),vec3(local/weight),vec3(.96,.94,.88));
      #ifdef CINEMA
        if(focus.y>0.){
          float coc=min(1.,abs(1.-focus.x/max(.01,d)))*focus.y;
          if(coc>.5){
            vec3 b=c;float total=1.;
            for(int j=1;j<=28;j++){
              float f=float(j);
              vec2 q=uv+vec2(sin(f*2.4),cos(f*2.4))*sqrt(f/28.)*coc/size;
              float k=smoothstep(.1,1.1,abs(1.-focus.x/z(q))*focus.y);
              b+=k*texture2D(image,q).rgb;total+=k;
            }
            c=b/total;
          }
        }
      #endif
      vec4 air=gather(uv,d);
      float mistLight=parkTransmission(uv,d,air.a);
      float spark=mistLight*smoothstep(.54,.96,max(c.r,max(c.g,c.b)));
      c=c*(1.-air.a*(1.-spark*.64*night))+air.rgb*(1.-.46*night*spark);
      float gain=texture2D(exposure,vec2(.5)).r*2.;
      c*=gain;
      // 夜間探索時のみ。発光面と遠景を保ち、視点より下の近い暗部を最大約0.4段補う。
      if(walkLight>0.&&night>0.&&d<15.){
        vec3 relative=mat3(eye)*point(uv,d);
        float feet=smoothstep(.17,1.14,-relative.y)*(1.-smoothstep(6.,15.,length(relative)));
        float low=1.-smoothstep(.105,.42,max(c.r,max(c.g,c.b)));
        c*=1.+.32*walkLight*night*feet*low;
      }
      float shoulder=mix(.73,.638,night);
      vec3 excess=max(vec3(0.),c-shoulder);
      c=min(c,vec3(shoulder))+(1.-shoulder)*(1.-exp(-excess/(1.-shoulder)));
      float lum=dot(c,vec3(.23,.67,.1));
      c=mix(vec3(lum),c,1.063);
      float aqua=(1.-smoothstep(.048,.494,lum))*(1.-night);
      c+=aqua*vec3(-.009,.014,.026);
      c+=vec3(.012,.006,-.008)*smoothstep(.42,.8,lum)*dusk;
      c=clamp(c,0.,1.);
      c=c*c*(3.-2.*c)*.46+c*.54;
      c=c*vec3(1.02,1.,.974)+vec3(.004,.008,.023);
      vec2 toSun=(v-sunUV.xy)*vec2(size.x/size.y,1.);
      vec3 halo=texture2D(glow0,v).rgb*.205+texture2D(glow1,v).rgb*.24
        +texture2D(glow2,v).rgb*.265+texture2D(glow3,v).rgb*.207+texture2D(glow4,v).rgb*.14;
      halo*=mistLight;
      if(night>.5){
        float luminous=max(c.r,max(c.g,c.b));
        c+=min(halo,vec3(.88))*(.371+.094*dream+.157*fire)*(1.06-.663*luminous);
        c+=mix(vec3(.011,.014,.026),vec3(.012,.009,-.002),waterNight)*(1.-smoothstep(.031,.332,luminous));
      }else c+=min(halo,vec3(.96))*(.071+.104*dusk+.072*after)*(1.-c);
      if(night<.5)c+=sunUV.z*vec3(1.,.73,.4)*(.064+.139*dusk)*(1.-after)*exp(-length(toSun)*3.4);
      c*=1.-.31*dot(screen,screen);
      c+=(hash(gl_FragCoord.xy+floor(mod(time,23.)*22.))-.5)*(.0085+.009*lens);
      if(landing.w!=0.)c=groundMark(c,uv,d);
      gl_FragColor=vec4(c,1.);
    }`)
  grade.material.defines={CINEMA:1}
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,2)
  shadow.frustumCulled=grade.frustumCulled=false
  function resize(w,h){
    rt.setSize(w,h)
    highlights.forEach((target,i)=>target.setSize(Math.max(1,Math.ceil(w/(2**(i+1)))),Math.max(1,Math.ceil(h/(2**(i+1))))))
    ao.setSize(Math.round(w*(film?.85:.6)),Math.round(h*(film?.85:.6)))
    const scale=film?.465:mobile?.293:.383
    fog.setSize(Math.ceil(w*scale),Math.ceil(h*scale))
    uniforms.mistSize.value.set(fog.width,fog.height)
    uniforms.size.value.set(w,h)
  }
  const inverse=new T.Quaternion()
  function composite(){
    const m=camera.projectionMatrix.elements,h=1/m[5]
    uniforms.principal.value.set(m[8],m[9])
    uniforms.nearFar.value.set(camera.near,camera.far)
    uniforms.projection.value.set(h*camera.aspect,h)
    const s=uniforms.sunUV.value
    s.copy(light.uniforms.sun.value).applyQuaternion(inverse.copy(camera.quaternion).invert())
    if(s.z<-.2)s.set(.5*(1-m[8])-s.x/(2*h*camera.aspect*s.z),.5*(1-m[9])-s.y/(2*h*s.z),1)
    else s.set(0,0,0)
    const now=performance.now()*.001
    uniforms.adaptation.value=!initialized||film?1:1.-Math.exp(-Math.min(.2,now-lastFrame)*2.41)
    lastFrame=now;initialized=true
    index=1-index
    renderer.setRenderTarget(adapted[index])
    renderer.render(adapt,cam)
    uniforms.exposure.value=adapted[index].texture
    for(let i=0;i<highlights.length;i++){
      renderer.setRenderTarget(highlights[i]);renderer.render(bloomPass[i],cam)
    }
    renderer.setRenderTarget(ao);renderer.render(shadow,cam)
    renderer.setRenderTarget(fog);renderer.render(volume,cam)
    renderer.setRenderTarget(null);renderer.render(grade,cam)
  }
  return {resize,rt,composite,hdr,landing,walkLight:uniforms.walkLight,lens:uniforms.lens,focus:uniforms.focus.value}
}
