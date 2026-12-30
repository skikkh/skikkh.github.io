import {inochiHaze,inochiGlare} from './inochi.js'
import {hazePass} from './haze.js'
import {modelSignal} from './resources.js'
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
  const uniforms={taxiMotion:{value:0},walkLight:{value:0},landing:{value:landing},...light.uniforms,adaptation:{value:0},lens:{value:0},exposure:{value:adapted[0].texture},eye:{value:camera.matrixWorld},mist:{value:fog.texture},mistSize:{value:new T.Vector2()},image:{value:rt.texture},depthMap:{value:rt.depthTexture},occlusion:{value:ao.texture},nearFar:{value:new T.Vector2()},size:{value:new T.Vector2()},projection:{value:new T.Vector2()},principal:{value:new T.Vector2()},sunUV:{value:new T.Vector3()},night:light.uniforms.night,fire:light.uniforms.fire,dream:light.uniforms.dream,dusk:light.uniforms.dusk,focus:{value:new T.Vector2()}}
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
  // 直前に確定した画面と今回の出力。8ビットの第4成分には対数距離を格納する。
  const history=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
  const former=new T.Matrix4(),lastEye=new T.Vector3(),lastDirection=new T.Quaternion()
  const subpixel=new T.Vector2(),viewChange=new T.Matrix4()
  const prior={value:rt.texture},cycle={value:-1}
  // 8標本で各軸の8区間を一巡。連続する二点は中心を挟む。
  const offsets=[-1,-3,1,3,5,-7,-5,7,-7,-1,7,1,-3,5,3,-5]
  let phase=0,weight=0,temporal=false,centerX=0,centerY=0,previousSun=-9,lastFocal=0,lastOffsetX=0,lastOffsetY=0,rest=0
  let keepHistoryUntil=0
  // 同寸法の復帰では resize が呼ばれない。露出と描画先を保ち、古い画面だけ混ぜない。
  const page=renderer.domElement?.ownerDocument
  if(page&&!film){
    const reset=()=>{weight=0}
    page.addEventListener('visibilitychange',reset,{signal:modelSignal})
    page.defaultView?.addEventListener('pageshow',e=>{if(e.persisted)reset()},{signal:modelSignal})
  }
  // 歩行と屋上のレンズも同じ履歴面を使う。軽量復旧時は既存の省メモリ経路を優先。
  const recovered=page?.body?.dataset?.recovery==='lite'
  let lastLens=-1
  function begin(action,low,newReflection){
    uniforms.taxiMotion.value=light.taxiMotion?1:0
    const lens=uniforms.lens.value
    temporal=!film&&!action&&!(low&&recovered)
    if(Math.abs(lens-lastLens)>.00001)weight=0
    lastLens=lens
    const mat=camera.projectionMatrix.elements
    centerX=mat[8];centerY=mat[9]
    const power=light.uniforms.sun.value.y
    const angle=Math.sqrt(Math.max(0,2-2*Math.abs(lastDirection.dot(camera.quaternion))))
    const travel=lastEye.distanceTo(camera.position)
    const pixels=rt.height*mat[5]*angle+rt.height*Math.abs(mat[5]-lastFocal)*.5+
      .5*(rt.width*Math.abs(centerX-lastOffsetX)+rt.height*Math.abs(centerY-lastOffsetY))
    if(newReflection||!temporal||pixels>48||travel>1.6||Math.abs(power-previousSun)>.015)weight=0
    rest=weight&&pixels<.003&&travel<.0001&&Math.abs(power-previousSun)<.00005?Math.min(24,rest+1):0
    lastFocal=mat[5];lastOffsetX=centerX;lastOffsetY=centerY
    previousSun=power
    prior.value=weight?history[index].texture:rt.texture
    // -1と-2は従来の撮影処理のまま。演出中と軽量復旧は現フレーム内だけで処理する。
    cycle.value=temporal?Math.min(.985,(weight+Math.max(0,rest-7)*4)/(weight+1+Math.max(0,rest-7)*4)):film?-1:-3
    if(!temporal)return
    camera.updateMatrixWorld()
    viewChange.multiplyMatrices(former,camera.matrixWorld)
    // 視点を切り替えた直後はピクセル中心。速い旋回ではぶれを残さない。
    // 4標本済みの歩行は投影を動かさず、古い輪郭の重みを小さくする。
    // cycle の整数部は 0 が標準、1 が軽量、2 が4標本の歩行。小数部が重み。
    const resolved=rt.samples>1&&lens>.001
    cycle.value+=resolved?2:low?1:0
    const amount=weight&&!resolved?Math.max(0,Math.min(1,1.25-pixels*.037-travel*.84))/16:0
    // 移動中は静止時より標本の振れ幅を抑える。
    const span=amount*(1-((low||lens>.001)?.41:.38)*Math.min(1,pixels*3.8+travel*40))
    subpixel.set(offsets[phase]*span,offsets[phase+1]*span)
    phase=weight?(phase+2)%offsets.length:0
    mat[8]+=2*subpixel.x/rt.width
    mat[9]+=2*subpixel.y/rt.height
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  function end(){
    if(!temporal)return
    const mat=camera.projectionMatrix
    mat.elements[8]=centerX
    mat.elements[9]=centerY
    camera.projectionMatrixInverse.copy(mat).invert()
    former.multiplyMatrices(mat,camera.matrixWorldInverse)
    lastEye.copy(camera.position)
    lastDirection.copy(camera.quaternion)
  }
  const present=pass(`uniform sampler2D completed;
    void main(){gl_FragColor=vec4(texture2D(completed,v).rgb,1.);}`)
  present.material.uniforms={completed:{value:null}}
  present.frustumCulled=false
  Object.assign(uniforms,{prior,cycle,subpixel:{value:subpixel},viewChange:{value:viewChange}})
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
    // 5画素の範囲で明暗が繰り返す軸にだけ混ぜる。単一の輪郭と平坦部は保つ。
    float ripple;
    float lightLevel(vec3 col){ return dot(col,vec3(.24,.65,.11)); }
    vec4 across(vec2 center,vec2 stepUV,float value,out float bend){
      vec3 a=texture2D(image,center-stepUV).rgb;
      vec3 b=texture2D(image,center+stepUV).rgb;
      float p=lightLevel(a),q=lightLevel(b);
      float u=lightLevel(texture2D(image,center-2.*stepUV).rgb);
      float w=lightLevel(texture2D(image,center+2.*stepUV).rgb);
      vec4 change=abs(vec4(p-u,value-p,q-value,w-q));
      // 両方向で同時に色が変わる段差や、孤立した1画素の先端を検出する。
      // 直線の途中、一定色、緩やかな階調は片方の方向が0になる。
      bend=abs(.5*(p+q)-value);
      float path=dot(change,vec4(1.));
      float hi=max(value,max(max(p,q),max(u,w)));
      float lo=min(value,min(min(p,q),min(u,w)));
      float rate=(path-(hi-lo))/(.009+hi-lo);
      float signal=smoothstep(.011,.08,hi-lo);
      float repeat=smoothstep(.91,2.66,rate);
      ripple=max(ripple,hi-lo);
      float amount=signal*(.04*smoothstep(.12,.82,rate)+.40*repeat);
      return vec4((a+b)*.5,amount);
    }
    // 視点が止まって標本が揃ったら4標本の入力に戻す。残る履歴の重みも同時に戻す。
    float lineMotion(float state){return 1.-smoothstep(2.889,2.947,state);}
    vec3 screenLines(vec2 uv,vec3 c,float state){
      ripple=0.;
      float bx,by;
      vec4 h=across(uv,vec2(1./size.x,0.),lightLevel(c),bx);
      vec4 v0=across(uv,vec2(0.,1./size.y),lightLevel(c),by);
      if(state!=-2.&&(lens>.001||state==-3.)){
        float corner=smoothstep(.09,.45,min(bx,by)/(.048+ripple));
        float amount=corner*smoothstep(.024,.13,ripple);
        h.a+=amount*(.16-.35*h.a);
        v0.a+=amount*(.16-.35*v0.a);
      }
      float mixLimit=max(1.,(h.a+v0.a)*1.8);
      float motion=lineMotion(state);
      float amt=state>=0.&&(state>=1.||lens>.001)?(state>=2.?.16*motion:.52):1.;
      vec3 outColor=c+amt*((h.rgb-c)*h.a+(v0.rgb-c)*v0.a)/mixLimit;
      if(state>=2.){
        // 4標本後のレンズ補間によるぼけだけを、標本間の位置と明暗差で制限して補う。
        vec2 f=fract(uv*size-.5);
        vec2 phase=f*(1.-f);
        float cap=min(.042,ripple*.077);
        outColor-=motion*clamp(.99*((h.rgb-c)*phase.x+(v0.rgb-c)*phase.y),-cap,cap);
      }
      return outColor;
    }
    uniform sampler2D prior;
    uniform mat4 viewChange;
    uniform vec2 subpixel;
    uniform float cycle,taxiMotion;
    // 前の視点に投影し、手前に現れた建物や大きな視点移動には履歴を持ち越さない。
    // 歩行時の歪みを逆に解いて、直前の画面の座標に戻す。
    // 距離rの倍率sは s*(a+b*s*s)=1。1回のNewton補正で画面隅の往復誤差も抑える。
    vec2 previousPixel(vec2 centered){
      float a=1.-lens*(.067*.51);
      float b=lens*.067*dot(centered,centered);
      float s=1./(a+b);
      float v2=b*s*s;
      return .5+centered*((1.+2.*s*v2)/(a+3.*v2));
    }
    vec3 stabilize(vec3 c,vec2 uv,float depth,float contrast,float alive){
      float history=fract(cycle);
      if(history<=0.||alive>1.5)return c;
      // principal に入っている今の標本ずれは相殺する。履歴には画素中心を用いる。
      vec3 ray=point(uv-subpixel/size,depth);
      vec4 clip=viewChange*vec4(ray,1.);
      if(clip.w<=0.||any(greaterThan(abs(clip.xy),vec2(clip.w))))return c;
      vec2 old=previousPixel(.5*clip.xy/clip.w);
      if(any(lessThan(old,vec2(.0)))||any(greaterThan(old,vec2(1.))))return c;
      vec2 delta=(old-v)*size;
      float shift=length(delta);
      if(shift<.012)old=v;
      vec4 prev=texture2D(prior,old);
      // 直前に車や遮断棒があった画素は、新しく現れた路面や空で上書きする。
      if(prev.a<.0019&&depth>.08)return c;
      float dz=abs(log2(1.+max(.0,clip.w))/13.-prev.a);
      float occlusion=smoothstep(.005,.019,dz)*smoothstep(.07,1.16,shift);
      // 再投影で生じる線幅の拡大を、移動量が画素の端数になる軸で補う。
      if(shift>.013&&shift<3.6&&contrast>.026){
        vec2 f=fract(old*size-.5);
        vec2 phase2=f*(1.-f);
        float along=smoothstep(.008,.16,min(phase2.x,phase2.y));
        vec2 k=phase2*mix(.266,.417,along)*((cycle>=1.||lens>.001)?1.87:1.);
        vec2 stepX=vec2(1./size.x,0.);
        vec2 stepY=vec2(0.,1./size.y);
        vec3 edgeX=2.*prev.rgb-texture2D(prior,old-stepX).rgb-texture2D(prior,old+stepX).rgb;
        vec3 edgeY=2.*prev.rgb-texture2D(prior,old-stepY).rgb-texture2D(prior,old+stepY).rgb;
        prev.rgb+=clamp(k.x*edgeX+k.y*edgeY,-.071,.071)*(1.-occlusion);
      }
      float scale=mix(.985,.5,smoothstep(.14,3.04,shift))*(1.-smoothstep(12.,31.,shift));
      float change=max(max(abs(c.r-prev.r),abs(c.g-prev.g)),abs(c.b-prev.b));
      float deviation=.046+1.06*contrast;
      float keep=1.-smoothstep(deviation,1.6*deviation+.038,change);
      // 視点固定時は格子の明暗を十分に平均するが、点灯・消灯など面全体の変化は追う。
      float admit=smoothstep(.78,.93,history)*(1.-smoothstep(.12,.74,shift))*smoothstep(.09,.26,contrast);
      float w=min(history+.031*smoothstep(.05,.17,shift),scale)*(1.-occlusion)*mix(.56*(1.-smoothstep(.55,3.1,shift)),1.,max(keep,admit));
      // 輪郭を横切った後の単色部に古い線が残らないよう、現在の明暗差で履歴を制限。
      if(cycle>=1.||lens>.001){
        float limit=.18+1.14*contrast;
        prev.rgb=c+clamp(prev.rgb-c,-limit,limit);
        w=min(w,mix(.985,.52,smoothstep(.02,.35,shift)));
        if(cycle>=2.)w=min(w,.30)*smoothstep(.006,.105,change)*lineMotion(cycle);
      }
      return mix(c,prev.rgb,min(w,1.-(1.-.235)*alive));
    }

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
      vec4 frame=texture2D(image,uv);
      vec3 c=frame.rgb;
      ripple=0.;
      if(lens>.01){
        vec2 shift=(uv-.5)*lens*.00156*r2;
        c.r=texture2D(image,uv+shift).r;
        c.b=texture2D(image,uv-shift).b;
      }
      if(cycle!=-1.){
        vec3 filtered=screenLines(uv,frame.rgb,cycle);
        // レンズでずらした赤・青を後から上書きせず、細い輪郭だけ色ずれを抑える。
        c=filtered+(c-frame.rgb)*(1.-.72*lineMotion(cycle)*smoothstep(.052,.24,ripple));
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
      float encodedDepth=cycle<0.?1.:log2(1.+d)/13.;
      // X02の落水は毎コマ移動する。水の通る不透明な膜だけ、保存した履歴の重みを抑える。
      float moving=0.;
      if(frame.a<.985&&cycle>=.0){
        vec3 world=(eye*vec4(point(uv,d),1.)).xyz;
        // 西の乗降場、観光外周道路、南高架橋。開門か車両の移動中だけ有効。
        // 不透明の車体と棒の印を、4標本のうち1標本だけが当たる輪郭でも拾う。
        if(taxiMotion>.5&&frame.a<.81&&world.y>-.5&&world.y<12.8&&
          (world.x>490.||world.z< -245.)){
          moving=2.;
          encodedDepth=0.;
        }
        vec2 local=abs(world.xz-vec2(19.184,51.502));
        if(world.y>.02&&world.y<12.34&&local.x<27.8&&local.y<23.8)
          moving=1.-smoothstep(.28,.985,frame.a);
        // X06の劇場・ANIMA!・宇宙の窓。動く投影の面が同じ印を付けている。
        vec3 room=vec3(length(world.xz-vec2(-85.822,84.253))-7.6,length(world.xz-vec2(-69.320,90.364))-6.5,length(world.xz-vec2(-64.134,80.827))-3.9);
        if(world.y>-1.4&&world.y<6.1&&min(room.x,min(room.y,room.z))<0.)
          moving=1.-smoothstep(.28,.985,frame.a);
      }
      gl_FragColor=vec4(stabilize(c,uv,d,ripple,moving),encodedDepth);
    }`)
  grade.material.defines={CINEMA:1}
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,2)
  shadow.frustumCulled=grade.frustumCulled=false
  function resize(w,h){
    if(rt.width===w&&rt.height===h&&uniforms.size.value.x===w&&uniforms.size.value.y===h)return
    weight=0
    keepHistoryUntil=0
    for(const target of history)target.setSize(w,h)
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
    renderer.setRenderTarget(temporal?history[index]:null)
    if(light.osakaFlowHistory)for(const update of light.osakaFlowHistory)update(grade,camera,temporal)
    renderer.render(grade,cam)
    if(temporal){
      present.material.uniforms.completed.value=history[index].texture
      renderer.setRenderTarget(null)
      renderer.render(present,cam)
      weight=Math.min(weight+1,8)
      keepHistoryUntil=now+.5
    }else if(keepHistoryUntil&&now>=keepHistoryUntil){
      // 短い切替では再利用。上演などで履歴が不要になったら等倍の2面だけ返す。
      present.material.uniforms.completed.value=null
      prior.value=rt.texture
      renderer.releaseMaterialBindings?.(grade.material)
      for(const target of history)target.dispose()
      keepHistoryUntil=0
    }
  }
  // WebGL の初回。履歴合成を切り替えると grade は画面と中間描画先で別のプログラムを使う。
  // 同じ材質に対する次の発行で currentProgram が替わっても、各リンクの完了を確認する。
  async function prepare(batch,scene,withHistory,prepareBatch,onProgress){
    const gl=renderer.getContext(),stopped=()=>modelSignal.aborted||gl.isContextLost()
    if(stopped())return
    const parallel=renderer.extensions.has('KHR_parallel_shader_compile')
    const target=renderer.getRenderTarget(),pending=new Set()
    function issue(objects,eye){
      const materials=renderer.compile(objects,eye,scene)
      // iPhone は先に発行した画面用も含めて firstPrograms が少数ずつ受け取る。
      if(prepareBatch||!parallel)return
      for(const mat of materials){
        const programs=renderer.properties.get(mat).programs
        if(programs)for(const p of programs.values())pending.add(p)
      }
    }
    let opening
    const screenOnly=!withHistory
    if(!film&&!recovered)withHistory=true
    const screen=withHistory?[present]:[]
    const effects=[adapt,...bloomPass,shadow,volume]
    if(withHistory)effects.push(grade)
    try{
      renderer.setRenderTarget(null)
      if(screenOnly||parallel)screen.push(grade)
      issue({traverse:visit=>screen.forEach(visit),traverseVisible(){}},cam)
      if(stopped())return
      renderer.setRenderTarget(rt)
      const list=batch.children
      if(!list.includes(adapt))list.push(...effects)
      if(prepareBatch)opening=prepareBatch(list,rt,onProgress)
      else{
        issue(batch,camera)
        if(!stopped()&&pending.size)gl.flush()
      }
    }finally{renderer.setRenderTarget(target)}
    if(opening)await opening
    let total=pending.size,doneCount=0
    while(pending.size&&!stopped()){
      const start=performance.now()
      let count=0
      for(const p of pending){
        if(!p.program){pending.delete(p);total--;continue}
        if(stopped())return
        if(!p.isReady())continue
        if(count===4||count&&performance.now()-start>=3)break
        p.getUniforms()
        pending.delete(p)
        doneCount++
        count++
      }
      if(count&&total>0)onProgress?.(doneCount/total)
      if(pending.size&&!stopped())await new Promise(done=>setTimeout(done,4))
    }
    // 準備後の状態照会を初回描画の途中に挟まない。リンク失敗は既存の起動時の復帰処理に渡す。
    if(stopped())return
    const checked=new Set(),passes=[...screen,...effects]
    for(const m of passes){
      const programs=renderer.properties.get(m.material).programs
      if(!programs)continue
      for(const p of programs.values()){
        if(!p.program||checked.has(p))continue
        checked.add(p)
        p.getUniforms()
        if(p.diagnostics?.runnable===false){
          // にじみの各段のように、失敗した同じリンクを参照している材質も一緒に返す。
          for(const {material} of passes){
            if(renderer.properties.get(material).programs?.get(p.cacheKey)===p)material.dispose()
          }
          throw new Error('画面の合成プログラムのリンクに失敗しました')
        }
      }
    }
  }
  return {photo:{cam,grade,shadow,volume,bloomPass,present,get temporal(){return temporal}},
    begin,end,resize,rt,composite,prepare,passes:[adapt,...bloomPass,shadow,volume,grade],hdr,landing,walkLight:uniforms.walkLight,lens:uniforms.lens,focus:uniforms.focus.value}
}
