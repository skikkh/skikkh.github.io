import {bankV} from './short-fans.js'
import {bankPeaks} from './bank-peaks.js'
import * as T from './lib/three.module.min.js'
import {angle,waterY,floorPlan} from './basin-layout.js'

// 対岸の灯列の八つのピークと、噴水前列の水煙を別に測光（変換/水煙と灯列.py）。
const light=`
 uniform sampler2D transfer;
 uniform float time;
 vec3 inputAt(int i){return texelFetch(transfer,ivec2(i,0),0).rgb;}
`
const air=`
 varying vec3 anchor,camera;
`
const scatter=air+light+`
 float randomAt(vec3 p){
   vec3 q=fract(p*vec3(.1028,.1109,.1071));
   q+=dot(q,q.yxz+47.71);
   return fract((q.x+q.z)*q.y);
 }
 float noise(vec3 p){
   vec3 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   vec2 d=vec2(0.,1.);
   vec4 b=vec4(randomAt(i),randomAt(i+d.yxx),randomAt(i+d.xyx),randomAt(i+d.yyx));
   vec4 t=vec4(randomAt(i+d.xxy),randomAt(i+d.yxy),randomAt(i+d.xyy),randomAt(i+1.));
   vec4 a=mix(b,t,f.z);
   return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
 }
 void main(){
   vec3 ray=normalize(anchor-camera);
   vec3 extent=vec3(65.,1.81,5.6);
   vec3 side=max((extent-anchor)/(ray+vec3(.000001)),(-extent-anchor)/(ray+vec3(.000001)));
   float path=max(.0,min(side.x,min(side.y,side.z)));
   float dt=min(path,34.)/float(SAMPLES);
   if(dt<.001)discard;
   vec3 radiance=vec3(0.);
   float tau=1.;
   for(int j=0;j<SAMPLES;j++){
     vec3 p=anchor+ray*(float(j)+.5)*dt;
     float u=clamp((p.x+.167)/8.+2.,0.,3.999);
     vec3 power=mix(inputAt(24+int(u)),inputAt(25+int(u)),fract(u));
     float l=max(max(power.r,power.g),power.b);
     if(l<.027)continue;
     float scale=smoothstep(.03,.4,l);
     float h=1.81+p.y;
     // 観測した前列は中心の5区間（各8 m）。外側の霧に端の照度を複製しない。
     float adj=1.-smoothstep(16.,24.,abs(p.x+.167));
     if(adj<=0.)continue;
     vec3 v=p*vec3(.24,.62,.28)+time*vec3(-.222,-.119,.042);
     float big=noise(v);
     float fine=noise(v*3.46-big*.9);
     float dense=smoothstep(.32,.76,.68*big+.32*fine);
     // 低く流れる飛沫は開いた水面に向けて崩れ、明るい塊ほど上まで届く。
     float mass=exp(-.245*p.z*p.z-h*(2.16-1.08*dense))*(.09+1.74*dense*dense);
     float weight=1.-exp(-mass*dt*mix(.046,.273,scale)*scale*adj);
     radiance+=power*tau*weight*(.79+.29*dense);
     tau*=1.-weight;
   }
   gl_FragColor=vec4(radiance,1.-tau);
 }`
export function lagoon(group,clock,pixelHeight,mobile){
  const lamps=new T.DataTexture(new Uint8Array(4*30),30,1,T.RGBAFormat)
  lamps.needsUpdate=true
  const uniforms={time:clock,pixelHeight,transfer:{value:lamps}}
  const common={uniforms,transparent:true,depthWrite:false}
  const low=new T.Mesh(new T.BoxGeometry(130,3.62,11.2),new T.ShaderMaterial({
    ...common,defines:{SAMPLES:mobile?7:13},premultipliedAlpha:true,
    vertexShader:air+`
      void main(){
        anchor=position;
        camera=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:scatter}))
  const [x,z]=floorPlan(0,-22.1)
  low.position.set(x,waterY+1.81,z)
  low.rotation.y=-angle
  low.renderOrder=10
  group.add(low)
  const geo=new T.BufferGeometry(),points=[]
  for(const [u,v] of [[-71.5,55.3],[0,59.2],[71.5,55.3]]){
    for(let j=0;j<8;j++){
      const [x,z]=floorPlan(u-(j-3.5)*1.12,bankV(u,v))
      points.push(x,waterY+.54,z)
    }
  }
  // 高い視点では八灯の列より上に白点が見える。透視による高さの推定。列の点滅は独立。
  const [mx,mz]=floorPlan(.15,63.)
  points.push(mx,waterY+2.96,mz)
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const banks=new T.Points(geo,new T.ShaderMaterial({...common,blending:T.AdditiveBlending,
    vertexShader:light+`
     uniform float pixelHeight;
     attribute vec3 bankDelta;
     varying vec3 intensity;
     varying float core;
     void main(){
       vec4 eye=viewMatrix*vec4(position,1.);
       vec3 source=clamp(inputAt(gl_VertexID)+bankDelta,0.,1.);
       bool center=gl_VertexID==24;
       if(center){
         vec3 dir=normalize(cameraPosition-position);
         float high=smoothstep(.033,.143,abs(dir.y))*smoothstep(.62,.94,dot(dir,vec3(.28019,0.,-.95994)));
         float opening=smoothstep(39.6,40.1,time)*(1.-smoothstep(47.5,48.1,time));
         float flare=smoothstep(59.4,59.66,time)*(1.-smoothstep(65.3,65.9,time));
         float wave=smoothstep(77.1,77.84,time)*(1.-smoothstep(85.62,86.,time));
         vec3 tint=mix(vec3(.95,.99,1.),vec3(.955,.83,1.),smoothstep(82.5,84.5,time));
         source=tint*sqrt(high*(opening+flare+wave));
       }
       float l=max(max(source.r,source.g),source.b);
       float angle=dot(normalize(cameraPosition-position),vec3(.28019,0.,-.95994));
       intensity=source*l*mix(.026,1.,smoothstep(.0,.62,angle));
       gl_Position=projectionMatrix*eye;
       gl_PointSize=clamp(pixelHeight*projectionMatrix[1][1]*6.75/max(1.,-eye.z),4.,218.);
       core=max(.023,1.31/gl_PointSize);
       if(center){
         core=max(.052,1.28/gl_PointSize);
         intensity*=1.93;
       }
       if(l<.015)gl_Position=vec4(3.,3.,0.,1.);
     }`,
    fragmentShader:`
     varying vec3 intensity;
     varying float core;
     void main(){
       float d=distance(gl_PointCoord,vec2(.5)),q=d*d;
       float light=1.91*exp(-q/(core*core))+.27*exp(-q*345.)+.055*exp(-q*52.);
       gl_FragColor=vec4(light*intensity,1.);
     }`}))
  lamps.userData.sampleBanks=bankPeaks(geo,lamps)
  banks.renderOrder=6
  group.add(banks)
  // 幕の上端。柱の内法の幅だけ、落下する水に光が当たる。
  const line=new T.Mesh(new T.PlaneGeometry(12.14,1.8),new T.ShaderMaterial({...common,
    blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 q;
     void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:light+`
     varying vec2 q;
     void main(){
       float y=1.-q.y;
       vec3 c=inputAt(29);
       gl_FragColor=vec4(c*(.98*exp(-196.*y*y)+.284*exp(-4.*y)),1.);
     }`}))
  const [xx,zz]=floorPlan(0,-1.14)
  line.position.set(xx,waterY+14.62,zz);line.rotation.y=-angle;line.renderOrder=7
  group.add(line)
  return lamps
}
