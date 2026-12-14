import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {air,wrap} from './light.js'
import {baselines,worldOcean,seaColour} from './inlet.js'
import {waterLight} from './cascades.js'
const tau=Math.PI*2
const V=(...v)=>new T.Vector3(...v)
const point=([x,z,a,b],u,v,h)=>V(x+a*u-b*v,h,z+b*u+a*v)
const vert=`
 varying vec3 P;
 varying vec2 Q;
 void main(){
   P=position;
   Q=uv;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
const poolShader=air+waterLight+seaColour+`
 uniform sampler2D reflection;
 uniform mat4 mirrored;
 uniform float kind;
 varying vec3 P;
 varying vec2 Q;
 float wave(vec2 p){
   return sin(dot(p,vec2(3.41,11.45))-time*10.81)*.0026+
          sin(dot(p,vec2(-5.56,18.26))-time*13.42)*.00165+
          sin(dot(p,vec2(18.38,4.5))-time*13.31)*.00091+
          sin(dot(p,vec2(11.3,-33.1))-time*18.37)*.00054+
          turbulence(p*vec2(8.1,22.)+time*.82)*.0017;
 }
 void main(){
   vec2 p=P.xz;
   vec3 view=normalize(cameraPosition-P);
   float r=distance(cameraPosition,P);
   float power=max(night,smoothstep(.05,.91,after));
   float v=Q.y;
   vec2 q=Q;
   float amp=kind==0.?(.452+.634*exp(-v*2.)):kind==1.?.391:kind==2.?.264:kind==4.?.182:.077;
   float fall=smoothstep(.67,1.,sin(v*82.-time*18.1));
   float h=wave(p);
   vec2 gradient=(vec2(wave(p+vec2(.004,.0)),wave(p+vec2(.0,.004)))-h)*250.;
   gradient*=amp*(1.-.84*smoothstep(15.,65.,r));
   vec3 n=normalize(vec3(-gradient.x,1.,-gradient.y));
   float reflectance=fresnelWater(view,n);
   vec3 ray=reflect(-view,n);
   vec4 screen=mirrored*vec4(P+ray*5.,1.);
   vec2 uv=screen.xy/screen.w*.5+.5;
   vec3 capture=textureLod(reflection,clamp(uv,.002,.998),.15+max(.0,r-18.)*.026).rgb;
   vec3 c=mix(vec3(.064,.102,.125),vec3(.005,.009,.024),power);
   float pebbles=turbulence(p*17.);
   c+=pebbles*.048*(1.-power);
   vec2 seam=abs(fract(p*4.)-.5);
   c*=.88+.12*smoothstep(.001,.019,min(seam.x,seam.y));
   float edge=1.-smoothstep(.037,.17,v);
   if(kind==0.){
     vec3 light=waterReading(q.x);
     float unit=abs(fract(q.x*13.369015+.3)-.5)*1.54;
     c+=light*power*(.087+.896*pulse(unit*9.)*pulse(v*12.1));
     c+=vec3(.55,.68,.81)*(.73+.27*pebbles)*fall*edge*.19;
   }
   if(kind==1.){
     vec3 led=poolLight(q.x*.076);
     float zone=exp(-3.*abs(v-.132));
     c+=power*led*(.135+.379*zone+.11*pulse(v*8.));
     c*=.86+.73*turbulence(p*3.7+h*14.);
   }
   if(kind==2.)c+=power*vec3(1.,.628,.345)*(.058+.094*edge);
   if(kind==3.)c*=.29;
   float f=mix(.29,.58,power)+.64*reflectance;
   if(kind==4.){
     vec2 uo=Q-vec2(.842,-.67);
     float along=atan(uo.x,-uo.y)*21.;
     float offset=length(uo)-21.817;
     float lamp=abs(fract(along/2.061+.5)-.5)*2.061;
     float intensity=exp(-offset*offset*131.)*exp(-lamp*lamp*85.);
     vec3 cone=cobaltBeam(along);
     float drop=exp(-abs(offset)*2.)*exp(-lamp*lamp*2.48);
     c*=.51;
     c+=cone*power*(.212*drop+2.351*intensity);
     f=min(.966,mix(.28,.535,power)+.665*reflectance);
     f*=1.-.71*intensity;
   }
   c=sqrt(mix(c*c,capture*capture,min(.983,f)));
   c+=vec3(1.,.917,.73)*pow(sat(dot(ray,sun)),1300.)*1.58*(1.-power);
   gl_FragColor=vec4(haze(c,P),1.);
 }
`
// 屋外の水盤、黒いメッシュ膜の足元のミスト、庇から落ちる水。
function spray(group,light,b,curve){
 const geo=new T.InstancedBufferGeometry()
 geo.copy(new T.PlaneGeometry(1,1))
 const props=[],positions=[]
 for(let i=0;i<curve.length;i+=3){
  const [x,z]=curve[i]
  if(z>15.&&x> -3.&&x<9.8||x< -7.&&x> -12.&&z>12.)continue
  let angle=Math.atan2(z,x)
  const d=1+.71/Math.hypot(x,z)
  positions.push(...point(b,x*d,z*d,.083).toArray())
  props.push(angle,i*.7329)
 }
 geo.instanceCount=positions.length/3
 geo.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(positions),3))
 geo.setAttribute('phase',new T.InstancedBufferAttribute(new Float32Array(props),2))
 const mist=new T.Mesh(geo,new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  uniforms:light.uniforms,
  vertexShader:`
   attribute vec3 base;attribute vec2 phase;
   uniform float time;
   varying vec2 Q,A;
   varying vec3 P;
   void main(){
     float t=fract(time*.192+phase.y);
     float h=uv.y*(1.68+1.61*t);
     float drift=sin(phase.y*1.12+time*.67);
     P=base+vec3(viewMatrix[0][0],.0,viewMatrix[2][0])*position.x*(2.41+h*.86);
     P+=vec3(.16*drift-h*.21,h,h*.155);
     A=phase;
     Q=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:air+waterLight+`
    varying vec2 Q,A;varying vec3 P;
    void main(){
     float timeOffset=fract(time*.192+A.y);
     float fade=smoothstep(.0,.15,timeOffset)*(1.-smoothstep(.7,1.,timeOffset));
     vec2 x=Q*vec2(2.,2.4)+A.y+time*vec2(.14,-.403);
     float a=turbulence(x);
     float f=.48*a+.38*turbulence(x*2.28+a)+.14*turbulence(x*6.48+a*2.);
     float edge=smoothstep(.012,.27,min(Q.x,1.-Q.x))*(1.-smoothstep(.14,.994,Q.y));
     float density=edge*smoothstep(.237,.76,f)*(.336+.663*fade);
     float power=max(night,after);
     float wind=.5+.5*sin(time*.275+A.x*2.+1.7);
     float pulse=.15+.78*smoothstep(.161,.79,wind);
     vec3 c=mix(vec3(.801,.854,.923),waterReading(A.x)*vec3(.68,.79,.995)*(.729+.27*f),power);
     gl_FragColor=vec4(c,min(.68,density)*pulse);
    }`}))
 mist.frustumCulled=false;mist.renderOrder=2
 group.add(mist)
}

export async function basins(scene,light,shared){
 const plans=await fetch('model/basins.json').then(r=>r.json())
 const layer=new T.Group(),water=new T.Group()
 scene.add(layer,water)
 const curb=batch(layer,light.material(5,null,[.88,.92,.98]))
 const stands=batch(layer,light.material(5,null,[.82,.87,.99]),new T.SphereGeometry(.5,20,15))
 const led=[],zones=[]
 function apron(kind,paths){
   const pos=[],idx=[],uv=[]
   for(const {inner,outer,along} of paths){
     let previous=pos.length/3
     for(let i=0;i<inner.length;i++){
       const a=inner[i],b=outer[i]
       let j=pos.length/3
       pos.push(...a.toArray(),...b.toArray());uv.push(along[i],0,along[i],1)
       if(j!==previous){
         idx.push(j-2,j,j-1,j,j+1,j-1)
         curb.bar(outer[i-1],b,.071,0x444848,.12)
       }
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
   const mesh=new T.Mesh(geo,new T.ShaderMaterial({
     side:T.DoubleSide,vertexShader:vert,fragmentShader:poolShader,uniforms:{...shared,...light.uniforms,kind:wrap(kind)}
   }))
   water.add(mesh)
   geo.computeBoundingSphere()
   zones.push({mesh,bounds:geo.boundingSphere})
 }
 function edge(){return {inner:[],outer:[],along:[]}}
 {
   const pos=[],uv=[],idx=[]
   // 名称サインと橋脚も反射カメラに入れる。歩道・橋・前室は水面の外。
   for(const ring of baselines){
     const base=pos.length/3
     for(const [u,v]of ring){
       pos.push(...worldOcean(u,.036,v).toArray());uv.push(u,v)
     }
     for(const tri of T.ShapeUtils.triangulateShape(ring.map(a=>new T.Vector2(...a)),[]))idx.push(...tri.map(i=>base+i))
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:poolShader,uniforms:{...shared,...light.uniforms,kind:wrap(4)}}))
   m.name='海の蘇生　水盤と水中灯'
   water.add(m);g.computeBoundingSphere()
   zones.push({mesh:m,bounds:g.boundingSphere})
 }
 {
   let {b,c}=plans.X02
   let paths=[],path=null,length=0,next=0,last=null,phase=0
   for(let i=0;i<=c.length;i++){
     let [x,z]=c[i%c.length]
     let radius=Math.hypot(x,z),theta=Math.atan2(z,x)
     if(theta<-.01&&phase>0.)theta+=tau
     if(i===c.length)theta=tau
     phase=theta
     let entrance=z>14.25&&x> -3.25&&x<10.
     let side=x< -7.&&x> -12.5&&z>12.1
     if(entrance||side){path=null;continue}
     if(!path){path=edge();paths.push(path)}
     const a=c[(i+c.length-1)%c.length],v=c[(i+1)%c.length]
     let dx=v[1]-a[1],dz=a[0]-v[0],d=Math.hypot(dx,dz)
     dx/=d;dz/=d
     const reach=Math.min(4.48,Math.max(1.71,(22.65-Math.abs(x))/Math.max(.1,Math.abs(dx))),(22.93-Math.abs(z))/Math.max(.1,Math.abs(dz)))
     let boundary=point(b,x+dx*reach,z+dz*reach,.038)
     path.inner.push(point(b,x-dx*.86,z-dz*.86,.038))
     path.outer.push(boundary);path.along.push(theta)
     if(last)length+=last.distanceTo(boundary)
     if(length>=next){
      const p=point(b,x+dx*.57,z+dz*.57,.083)
      led.push([p,theta,0])
      curb(p.x,.052,p.z,.184,.074,.135,0x242729,theta)
      next=length+1.403
     }
     if(i%25===0&&reach>2.12){
       let p=point(b,x+dx*(reach-.58),z+dz*(reach-.58),.092)
       stands(p.x,p.y,p.z,.846,.67,.652,0x161f29,i*.253,.35*Math.cos(i))
     }
     last=boundary
   }
   apron(0,paths)
   spray(layer,light,b,c)
 }
 {
   // 大阪ヘルスケア。公開された水中照明の総数に従い曲面の外周に沿って配置
   const {b,c}=plans.E02
   const curve=new T.CatmullRomCurve3(c.map(([u,v])=>point(b,u,v,.038)),false)
   const points=curve.getSpacedPoints(344),path=edge()
   let distance=0
   points.forEach((p,i)=>{
     const t=curve.getTangentAt(i/344)
     const out=V(t.z,0,-t.x).normalize()
     if(i)distance+=p.distanceTo(points[i-1])
     path.inner.push(p.clone().addScaledVector(out,-3.4))
     path.outer.push(p.clone().addScaledVector(out,2.94+Math.sin(i*.038)*.52))
     path.along.push(distance)
     if(i%2===1){
       const lamp=p.clone().addScaledVector(out,1.073)
       lamp.y=.071
       led.push([lamp,distance,1])
       curb(lamp.x,.041,lamp.z,.17,.033,.21,0x697481)
     }
   })
   apron(1,[path])
 }
 {
   const {b}=plans.P34
   let outlines=[-1,1].map(s=>{
     let path=edge()
     for(let i=0;i<=70;i++){
       const u=-17.12+.489*i
       path.inner.push(point(b,u,4.23*s,.037))
       path.outer.push(point(b,u,s*(10.77-.146*(u+17.12)),.037))
       path.along.push(u)
     }
     return path
   })
   apron(2,outlines)
 }
 {
   const {b}=plans.E10,path=edge()
   for(let i=0;i<=160;i++){
     const a=tau*i/160
     path.inner.push(point(b,-3.2,-.74,.036))
     path.outer.push(point(b,-3.2+12.19*Math.cos(a),-.74+12.19*Math.sin(a),.036))
     path.along.push(a)
   }
   apron(3,[path])
 }
 const lights=new T.BufferGeometry()
 lights.setAttribute('position',new T.Float32BufferAttribute(led.flatMap(o=>o[0].toArray()),3))
 lights.setAttribute('source',new T.Float32BufferAttribute(led.flatMap(o=>o.slice(1)),2))
 const glow=new T.Points(lights,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:light.uniforms,
  vertexShader:air+waterLight+`
   attribute vec2 source;
   varying vec3 c;
   void main(){
     float power=max(night,smoothstep(.0,.81,after));
     c=power*(source.y>.5?poolLight(source.x*.076):waterReading(source.x));
     gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
     gl_PointSize=clamp(204.*projectionMatrix[1][1]/max(.01,gl_Position.w),1.,51.);
   }`,
  fragmentShader:`varying vec3 c;void main(){
    float r=distance(gl_PointCoord,vec2(.5));
    gl_FragColor=vec4(c*(exp(-r*7.5)+1.4*exp(-r*r*151.)),1.-smoothstep(.15,.5,r));
  }`}))
 glow.renderOrder=1
 layer.add(glow)
 curb.add();stands.add()
 water.visible=false;layer.visible=false
 return {water,layer,update(p,frustum){
   let on=false
   for(const {mesh,bounds} of zones){
    mesh.visible=bounds.distanceToPoint(p)<136&&frustum.intersectsSphere(bounds)
    on||=mesh.visible
   }
   layer.visible=on
   return on
 }}
}
