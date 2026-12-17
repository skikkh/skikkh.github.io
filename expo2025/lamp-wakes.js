import * as T from './lib/three.module.min.js'
import {partners} from './lamp-pairs.js'
import {nozzles,waterY} from './basin-layout.js'

// 水中灯とその上の水柱は鏡像カメラだけでは波の一画素より細くなる。
// 同じ光源色を、観察者と光源の間にある水面の微小な傾きに沿って積分する。
// 計算領域はカメラに向けた帯に限り、水面を見下ろすほど短くする。
export function lampReflections(jets,simulation,hydrology,mobile){
  const geo=new T.InstancedBufferGeometry()
  geo.copy(new T.PlaneGeometry(2,2,1,mobile?6:12))
  const mirror=partners(nozzles)
  const a=new Float32Array(mirror.length*4)
  for(let j=0;j<mirror.length;j++){
    const p=4*j
    a[p]=nozzles[j].x
    a[p+1]=nozzles[j].z
    a[p+2]=(j+.5)/mirror.length
    a[p+3]=(mirror[j]+.5)/mirror.length
  }
  geo.setAttribute('bulb',new T.InstancedBufferAttribute(a,4))
  geo.instanceCount=mirror.length
  const vary=`
    varying vec2 water,offset,across;
    varying vec3 emission;
    varying float reach;
    uniform float time;
  `
  const beam=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...jets.material.uniforms,impactMap:simulation.uniform,hasSplash:simulation.hasSplash},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,
    vertexShader:vary+hydrology+`
      uniform sampler2D score,ledCore;
      uniform float mode,allOn;
      attribute vec4 bulb;
      void main(){
        float level=${waterY.toFixed(3)};
        vec2 toward=cameraPosition.xz-bulb.xy;
        float range=max(.1,length(toward));
        float above=cameraPosition.y-level;
        if(mode<1.5||mode>2.5||above<.08||above>range*1.88){gl_Position=vec4(2.,2.,1.,1.);return;}
        vec4 lamp=texture2D(ledCore,vec2(bulb.z,.5));
        float peak=max(lamp.r,max(lamp.g,lamp.b));
        if(peak<.045){gl_Position=vec4(2.,2.,1.,1.);return;}
        float amount=texture2D(score,vec2(bulb.z,.5)).a;
        if(allOn>.5)amount=max(amount,texture2D(score,vec2(bulb.w,.5)).a);
        float pitch=above/range;
        float steep=smoothstep(.18,1.8,pitch);
        float activeFlow=smoothstep(.006,.136,amount);
        float spreading=(.36+.64*activeFlow)*(1.-steep);
        reach=min(range*.26,clamp(2.44/(pitch+.104),.32,12.)*(.36+.64*spreading));
        toward/=range;
        across=vec2(-toward.y,toward.x);
        offset=vec2(position.x*(.47+1.36*spreading),(.5+.5*position.y)*min(3.4*reach,.54*range));
        water=bulb.xy+toward*offset.y+across*offset.x;
        float height=level+longWaves(water,.67).x+.016;
        if(hasSplash>.5)height+=impulse(localWater(water)).r;
        float wave=smoothstep(77.667,77.817,time)*(1.-smoothstep(85.718,85.868,time));
        vec3 pin=pow(lamp.rgb,vec3(1.58));
        vec3 tint=vec3(.075,.527,.93)*lamp.b;
        emission=mix(pin,tint,wave)*mix(.178,.588,wave)*(.35+.65*spreading)
           *(.72+.49*lamp.a)*(1.-steep);
        float packedLight=(1.-smoothstep(.13,.32,pitch))*smoothstep(54.2,55.,time)*(1.-smoothstep(116.,122.,time));
        // 低い客席で重なる反射だけを補正する。青い波の開始・終了でも同じ入射角を使う。
        // 点灯の位相、灯具の直射、上から見た反射、赤い波の時間帯は変えない。
        vec3 nearGain=mix(vec3(.059,.26,.37),vec3(.20),wave);
        emission*=mix(vec3(1.),nearGain,packedLight);
        gl_Position=projectionMatrix*viewMatrix*vec4(water.x,height,water.y,1.);
      }`,
    fragmentShader:vary+hydrology+`
      void main(){
        float along=offset.y;
        float extent=along/max(.04,reach);
        float width=.174+.167*min(1.,extent);
        // 毛管波・重力波の傾きと噴水の着水波。横ずれは灯具からの距離に応じて広がる。
        float pixel=max(.006,length(fwidth(water)));
        vec3 wave=longWaves(water,pixel*.58);
        wave+=osc(vec2(3.2,11.23),.0049,10.7,1.1,water,.44*pixel);
        wave+=osc(vec2(-7.08,20.14),.0033,14.47,2.2,water,.38*pixel);
        vec2 slope=wave.yz;
        if(hasSplash>.5){
          vec2 uv=localWater(water);
          vec2 stepUV=1./vec2(textureSize(impactMap,0));
          float z=impulse(uv).r;
          slope+=vec2(impulse(uv+vec2(stepUV.x,0.)).r-z,impulse(uv+vec2(0.,stepUV.y)).r-z);
        }
        float side=dot(across,slope);
        float glint=dot(vec2(across.y,-across.x),slope);
        float dx=offset.x+clamp(side*(.58+.38*along),-.66,.66);
        float crest=.52+.98*smoothstep(-.13,.115,glint);
        float sharp=exp(-dx*dx/(width*width))*crest;
        float rough=.474*exp(-abs(dx)*2.59)*(.79+.26*crest);
        float reflected=(sharp+rough)*exp(-extent)*(1.-smoothstep(2.1,3.3,extent))*smoothstep(.0,.46,along);
        gl_FragColor=vec4(emission*reflected,1.);
      }`
  }))
  beam.frustumCulled=false
  beam.renderOrder=3
  jets.add(beam)
}
