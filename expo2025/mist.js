import * as T from './lib/three.module.min.js'
import {wrap} from './light.js'
// 光を投射する扇形の霧。高周波のノイズは距離とともに減らす
const mist=`
uniform float time,show,opacity;
uniform vec3 eventColor;
varying vec2 q;
float hash(vec2 p){
  vec3 r=fract(p.xyx*.1031);r+=dot(r,r.yzx+31.32);return fract((r.x+r.y)*r.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
  float k=.0,a=.56;
  for(int i=0;i<4;i++){
    k+=a*noise(p);
    p=mat2(1.68,1.2,-1.2,1.68)*p+.2;
    a*=.5;
  }
  return k;
}
float sat(float x){return clamp(x,.0,1.);}
`
function projector(w,h,n,uniforms,fragmentShader){
  const geo=new T.PlaneGeometry(w,h,48,12)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)
    pos.setZ(i,(1-Math.cos(x/w*2))*w*.13)
  }
  const material=new T.ShaderMaterial({
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,transparent:true,blending:T.AdditiveBlending,
    uniforms:{...uniforms,show:wrap(n),opacity:wrap(0)},
    vertexShader:`varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:mist+fragmentShader})
  const p=new T.Mesh(geo,material)
  p.renderOrder=6;p.rotation.y=-.284
  return p
}
export function waterScreen(group,light){
  const spectral=projector(103,48,0,light.uniforms,`
    void main(){
      vec2 p=(q-vec2(.5,0.))*vec2(2.146,1.);
      float radius=length(p);
      float n=cloud(p*vec2(13.,9.)+time*vec2(.48,.27));
      float f=noise(p*vec2(250.,56.)+time*vec2(.24,4.));
      float a=atan(p.y,p.x);
      float u=radius+.023*(n-.51);
      vec3 d=(u-vec3(.857,.808,.757))*vec3(26.,26.,24.);
      vec3 band=exp(-d*d)+vec3(.17,.12,.16)*exp(-d*d*.13);
      band+=vec3(.14,.03,.26)*exp(-pow(abs(u-.708)*38.,2.));
      float lit=.52+.63*n+.37*f;
      float reach=smoothstep(-.1,.2,opacity-a*.207);
      float edge=smoothstep(0.,.087,p.y+.02)*smoothstep(.0,.15,1.-p.y);
      float halo=exp(-abs(u-.799)*8.);
      gl_FragColor=vec4((band*.46+vec3(.08,.096,.115)*halo)*lit,opacity*edge*reach);
    }`)
  spectral.position.set(-80.93,22.8,239)
  group.add(spectral)
  const screens=[]
  for(let i=-1;i<=1;i++){
    const middle=i===0
    const screen=projector(middle?15:53,middle?16:20,i,light.uniforms,`
      void main(){
        float h=q.y;
        vec2 p=vec2((q.x-.5)*(show==0.?1.:2.2),q.y*.93);
        float n=cloud(p*7.+vec2(time*.32,time*.9));
        float grain=hash(floor(p*430.)+floor(time*22.));
        float a=atan(p.x,p.y);
        float e=length(p);
        float ray=.56+.56*noise(vec2(a*93.+time*.053,h*2.-time*2.));
        float edge=1.-smoothstep(.48,.92,e+n*.09);
        if(show==0.)edge=smoothstep(0.,.16,q.x)*smoothstep(0.,.16,1.-q.x);
        float streak=smoothstep(.4,.98,noise(vec2(q.x*130.+n*.78,h*1.8+time*1.8)));
        float v=noise(p*41.+time*vec2(.47,2.6));
        float density=(.25+.42*n+.18*v+.13*grain+streak*.41)*ray;
        vec3 tint=eventColor+vec3(.075,.103,.132);
        float sweep=.25+.1*sin(time*.83+p.x*6.);
        float ring=length(vec2(p.x,p.y-.48)+.08*(n-.5));
        vec3 pool=vec3(.28,.7,.89)*exp(-abs(ring-sweep)*38.);
        float swirl=sin(12.*a+e*16.-time*.92);
        vec3 lens=tint*smoothstep(.45,.99,swirl+n*.18)*.48;
        vec3 c=mix(pool,lens,.5+.49*sin(time*.086));
        float lum=.06+.08*(1.-h)+.23*streak;
        float base=exp(-h*11.);
        if(show!=0.)base*=exp(-abs(p.x)*6.);
        c+=tint*(lum+.29*base);
        if(show==0.){
          c+=vec3(.27,.6,.88)*.27*exp(-abs(ring-.12-.047*cos(time*.94))*16.);
          c+=vec3(.17,.39,.58)*pow(max(.0,sin(p.y*8.+time+p.x)),5.)*.42;
        }
        gl_FragColor=vec4(c*density,opacity*edge*(1.-smoothstep(.89,1.,h)));
      }`)
    screen.position.set(-78-i*38,middle?7:9,229.48-i*11.08)
    screens.push(screen)
    group.add(screen)
  }
  const burners=[]
  const fireProgram=`
    void main(){
      float h=q.y;
      vec2 p=vec2(q.x-.5,h);
      float phase=time+show*4.6;
      float rip=cloud(p*vec2(7.,4.)-vec2(phase,-phase)*vec2(.45,-4.8));
      float f=noise(p*vec2(17.,11.)-vec2(0.,phase*6.));
      float l=abs(p.x+(.09+h*.24)*(rip-.5));
      float wide=(.29-h*.17)*(.47+rip);
      float d=l/wide+h*1.12+(rip-.5)*.76+f*.16;
      float inner=1.-smoothstep(.24,.89,d);
      vec3 c=mix(vec3(1.,.09,.004),vec3(1.,.85,.47),inner);
      c+=vec3(.37,.148,.025)*exp(-2.*d);
      gl_FragColor=vec4(c,(1.-smoothstep(.84,1.38,d))*opacity);
    }`
  for(let i=0;i<17;i++){
    const sprite=projector(4.2,1,i,light.uniforms,fireProgram)
    sprite.position.set(-80-10.34*(i-8),5,236-3.015*(i-8))
    burners.push(sprite)
    group.add(sprite)
  }
  function set(m,a){m.visible=a>.003;m.material.uniforms.opacity.value=a}
  return (t,night)=>{
    const fade=(a,b,d=4)=>Math.min(1,Math.max(0,Math.min((t-a)/d,(b-t)/d)))
    const arc=night?Math.max(fade(1113,1148,8),fade(1330,1366,10)):0
    set(spectral,arc)
    const curtain=night?Math.max(fade(2,38),fade(108,445),fade(772,946),fade(1121,1192),fade(1251,1296)):0
    const fan=night?Math.max(fade(199,363),fade(458,555),fade(576,709),fade(943,1061),fade(1090,1135),fade(1187,1353)):0
    screens.forEach((m,i)=>set(m,i===1?curtain*.97:fan*.89))
    burners.forEach((m,i)=>{
      const pulse=.5+.5*Math.sin(i*.73+3.4*t)
      const power=night?Math.max(fade(570,591,2),fade(706,771,2)):0
      set(m,power*(.26+.74*pulse))
      m.scale.y=.1+power*(1.3+9*pulse+.66*Math.sin(t*13+i))
      m.position.y=m.scale.y*.5-.8
    })
  }
}
