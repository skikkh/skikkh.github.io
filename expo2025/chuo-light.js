import * as T from './lib/three.module.min.js'
import {court} from './yumeshima.js'

// 中央線だけの後処理。描画先は従来と同じ1画素8バイト（色と奥行き）で、暗部の階調を保つため色は sRGB で持つ。
// 接触部の陰り、灯具のまわりのにじみ、斜めの縁の段差の3つを1回の合成で仕上げる。
const vertexShader=`varying vec2 xy;
 void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}`
const pick=`varying vec2 xy;
 uniform sampler2D photo;
 uniform vec2 pixel;
 void main(){
   vec3 c=vec3(0.);
   for(int j=0;j<4;j++)for(int i=0;i<4;i++){
     // alpha は発光面の強さ。白い壁や看板の地は拾わず、磨いた金属に乗る強い光だけを少し足す。
     vec4 p=texture2D(photo,xy+pixel*(vec2(float(i),float(j))*2.-3.));
     c+=p.rgb*max(p.a,.12*smoothstep(.92,1.,max(p.r,max(p.g,p.b))));
   }
   gl_FragColor=vec4(c*.0625,1.);
 }`
const blur=`varying vec2 xy;
 uniform sampler2D photo;
 uniform vec2 pixel;
 void main(){
   vec3 c=texture2D(photo,xy).rgb*.1964;
   c+=(texture2D(photo,xy+pixel*1.411).rgb+texture2D(photo,xy-pixel*1.411).rgb)*.2969;
   c+=(texture2D(photo,xy+pixel*3.294).rgb+texture2D(photo,xy-pixel*3.294).rgb)*.0945;
   c+=(texture2D(photo,xy+pixel*5.176).rgb+texture2D(photo,xy-pixel*5.176).rgb)*.0104;
   gl_FragColor=vec4(c,1.);
 }`
const join=`varying vec2 xy;
 uniform sampler2D photo,depthImage,near,wide;
 uniform vec2 pixel,range;
 uniform float edge;
 // 会場と改札階の共有面。改札側から見返すときも同じ開口を使う。
 uniform vec4 entranceX,entranceY,entranceZ;
 float metres(vec2 uv){
   float z=texture2D(depthImage,uv).x;
   return range.x*range.y/(range.y-z*(range.y-range.x));
 }
 float luma(vec3 c){return sqrt(dot(c,vec3(.25,.65,.1)));}
 vec3 smoothEdge(){
   vec3 c=texture2D(photo,xy).rgb;
   if(edge>.5){
    float a=luma(texture2D(photo,xy+pixel*vec2(-.5,-.5)).rgb),b=luma(texture2D(photo,xy+pixel*vec2(.5,-.5)).rgb);
    float d=luma(texture2D(photo,xy+pixel*vec2(-.5,.5)).rgb),e=luma(texture2D(photo,xy+pixel*vec2(.5,.5)).rgb),m=luma(c);
    float low=min(m,min(min(a,b),min(d,e))),high=max(m,max(max(a,b),max(d,e)));
    if(high-low<max(.028,high*.085))return c;
    vec2 dir=vec2((d+e)-(a+b),(a+d)-(b+e));
    float k=1./(min(abs(dir.x),abs(dir.y))+max((a+b+d+e)*.03125,.0078125));
    dir=clamp(dir*k,-7.,7.)*pixel;
    vec3 p=.5*(texture2D(photo,xy-dir*.1667).rgb+texture2D(photo,xy+dir*.1667).rgb);
    vec3 q=p*.5+.25*(texture2D(photo,xy-dir*.5).rgb+texture2D(photo,xy+dir*.5).rgb);
    float l=luma(q);
    return l<low||l>high?p:q;
   }
   return c;
 }
 void main(){
   float center=metres(xy),shade=0.,room=0.;
   if(entranceX.w!=0.){
     vec3 ray=vec3(xy*2.-1.,1.);
     float dz=dot(entranceZ.xyz,ray);
     float toWall=${court.wall}-entranceZ.w;
     bool outside=toWall>0.;
     if(outside&&dz<=.000001)discard;
     if(outside||dz<-.000001){
       float t=toWall/dz;
       float x=entranceX.w+t*dot(entranceX.xyz,ray);
       float y=entranceY.w+t*dot(entranceY.xyz,ray);
       bool opening=x>=${court.from.toFixed(2)}&&x<=${court.to.toFixed(2)}&&y>=5.76&&y<=${(5.76+court.head).toFixed(2)};
       if(outside&&(!opening||center>=range.y-.01||center+.015<t))discard;
       if(!outside&&opening&&center+.015>=t)discard;
     }
   }
   vec3 c=smoothEdge();
   if(center<60.){
     float fine=clamp(.030/(pixel.y*max(center,.25)),2.2,24.),broad=clamp(.150/(pixel.y*max(center,.25)),6.,96.);
     float limit=clamp(center*.09,.065,.46),deep=clamp(center*.24,.24,.95);
     vec2 axis=vec2(.92388,.38268);
     for(int i=0;i<6;i++){
       vec2 r=axis*pixel*(.57+float(i)*.108);
       vec2 u=center-vec2(metres(xy+r*fine),metres(xy-r*fine));
       vec2 o=smoothstep(vec2(.004),vec2(.028),u)*(1.-smoothstep(vec2(limit*.56),vec2(limit),u));
       shade+=(o.x+o.y)*smoothstep(.007,.04,u.x+u.y);
       vec2 v=center-vec2(metres(xy+r.yx*vec2(1.,-1.)*broad),metres(xy-r.yx*vec2(1.,-1.)*broad));
       vec2 k=smoothstep(vec2(.02),vec2(.16),v)*(1.-smoothstep(vec2(deep*.5),vec2(deep),v));
       room+=(k.x+k.y)*smoothstep(.03,.18,v.x+v.y);
       axis=mat2(.866025,.5,-.5,.866025)*axis;
     }
   }
   c*=(1.-.60*shade/12.)*(1.-.46*room/12.);
   c+=texture2D(near,xy).rgb*.50+texture2D(wide,xy).rgb*.55;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   // 8bitの段を隣り合う画素に散らす。
   gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
 }`
// 縁の段差は、画素数が少ない時だけ多重標本で、高精細な画面や写真の撮影では合成側の計算で消す。
const FINE=2.6e6
export function interiorLight(samples=0){
 let buffer=null,quad=null,mats=null,glow=[]
 const plane=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2()
 const target=(w,h,opts={})=>{
   const t=new T.WebGLRenderTarget(w,h,{depthBuffer:false,...opts})
   t.texture.colorSpace=T.SRGBColorSpace
   return t
 }
 const level=(w,h)=>w*h>FINE?0:samples
 const eighth=(w,h)=>[Math.max(2,Math.ceil(w/8)),Math.max(2,Math.ceil(h/8))]
 function init(w,h){
   buffer=target(w,h,{depthTexture:new T.DepthTexture(w,h),depthBuffer:true,samples:level(w,h)})
   glow=[0,1,2].map(()=>target(...eighth(w,h)))
   const vec=()=>({value:new T.Vector2()}),opts={vertexShader,depthTest:false,depthWrite:false}
   mats={
     pick:new T.ShaderMaterial({...opts,uniforms:{photo:{value:buffer.texture},pixel:vec()},fragmentShader:pick}),
     blur:new T.ShaderMaterial({...opts,uniforms:{photo:{value:null},pixel:vec()},fragmentShader:blur}),
     join:new T.ShaderMaterial({...opts,fragmentShader:join,uniforms:{
       entranceX:{value:new T.Vector4()},entranceY:{value:new T.Vector4()},entranceZ:{value:new T.Vector4()},
       edge:{value:1},photo:{value:buffer.texture},
       depthImage:{value:buffer.depthTexture},near:{value:glow[0].texture},wide:{value:glow[1].texture},pixel:vec(),range:vec()}})
   }
   quad=new T.Mesh(new T.PlaneGeometry(2,2),mats.join);quad.frustumCulled=false
 }
 function pass(renderer,mat,to){
   quad.material=mat;renderer.setRenderTarget(to);renderer.render(quad,plane)
 }
 // 1/8の大きさで明るい所だけを抜き、狭いにじみと広いにじみを作る。
 function bleed(renderer){
   const [a,b,c]=glow,u=mats.blur.uniforms
   pass(renderer,mats.pick,a)
   const soften=(from,to,mid,k)=>{
     u.photo.value=from.texture;u.pixel.value.set(k/a.width,0);pass(renderer,mats.blur,mid)
     u.photo.value=mid.texture;u.pixel.value.set(0,k/a.height);pass(renderer,mats.blur,to)
   }
   soften(a,a,c,.55);soften(a,b,c,2.3)
   u.photo.value=null
 }
 function draw(renderer,scene,camera,joined=false,overlay=false){
   if(!renderer.isWebGLRenderer||!renderer.getDrawingBufferSize)return renderer.render(scene,camera)
   const target=joined&&renderer.getRenderTarget()
   if(target)size.set(target.width,target.height)
   else renderer.getDrawingBufferSize(size)
   const w=Math.max(1,size.x),h=Math.max(1,size.y)
   if(!buffer)init(w,h)
   if(w!==buffer.width||h!==buffer.height){
     const n=level(w,h)
     if(n!==buffer.samples){buffer.dispose();buffer.samples=n}
     buffer.setSize(w,h);for(const t of glow)t.setSize(...eighth(w,h))
   }
   mats.join.uniforms.edge.value=buffer.samples?0:1
   mats.pick.uniforms.pixel.value.set(1/w,1/h)
   mats.join.uniforms.pixel.value.set(1/w,1/h);mats.join.uniforms.range.value.set(camera.near,camera.far)
   const previous=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(buffer)
     renderer.render(scene,camera)
     bleed(renderer)
   }finally{renderer.setRenderTarget(previous)}
   quad.material=mats.join
   const u=mats.join.uniforms,m=camera.matrixWorld.elements,p=camera.projectionMatrix.elements
   if(joined){
     u.entranceX.value.set(m[0]/p[0],m[4]/p[5],-m[8],m[12])
     u.entranceY.value.set(m[1]/p[0],m[5]/p[5],-m[9],m[13])
     u.entranceZ.value.set(m[2]/p[0],m[6]/p[5],-m[10],m[14])
   }else u.entranceX.value.set(0,0,0,0)
   // 通常は同じ描画先の会場を保持。展開は透明な駅用描画先を毎回消してから重ねる。
   const clear=renderer.autoClear
   try{
     if(joined&&!overlay)renderer.autoClear=false
     renderer.render(quad,plane)
   }finally{renderer.autoClear=clear}
 }
 // 初回の描画で止まらないよう、描画先を合わせてからプログラムだけ先に用意する。
 async function warm(renderer,scene,camera){
   if(!renderer.isWebGLRenderer||!renderer.compileAsync)return
   renderer.getDrawingBufferSize(size)
   if(!buffer)init(Math.max(1,size.x),Math.max(1,size.y))
   const previous=renderer.getRenderTarget(),wait=[]
   try{
     renderer.setRenderTarget(buffer);wait.push(renderer.compileAsync(scene,camera))
     for(const m of [mats.pick,mats.blur]){quad.material=m;renderer.setRenderTarget(glow[0]);wait.push(renderer.compileAsync(quad,plane))}
     renderer.setRenderTarget(previous);quad.material=mats.join;wait.push(renderer.compileAsync(quad,plane))
   }finally{renderer.setRenderTarget(previous)}
   await Promise.all(wait)
 }
 return {draw,warm,dispose(){
   buffer?.dispose();buffer?.depthTexture?.dispose();for(const t of glow)t.dispose()
   if(mats)for(const m of Object.values(mats))m.dispose()
   quad?.geometry.dispose();buffer=quad=mats=null;glow=[]
 }}
}
