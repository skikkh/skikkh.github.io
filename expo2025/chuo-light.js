import * as T from './lib/three.module.min.js'

// 車内と地下は地上の空・水面を前提にした現像から独立させる。
// 奥行きから角の接触影を足す。発光部はごく近傍だけににじませ、文字の芯は残す。
export function interiorLight(){
 let buffer,quad,uniforms
 const plane=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2()
 function init(w,h){
   buffer=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),depthBuffer:true})
   uniforms={photo:{value:buffer.texture},depthImage:{value:buffer.depthTexture},pixel:{value:new T.Vector2()},range:{value:new T.Vector2()}}
   const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
     vertexShader:`varying vec2 xy;
       void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}`,
     fragmentShader:`
       varying vec2 xy;
       uniform sampler2D photo,depthImage;
       uniform vec2 pixel,range;
       float metres(vec2 uv){
         float z=texture2D(depthImage,uv).x;
         return range.x*range.y/(range.y-z*(range.y-range.x));
       }
       void main(){
         float center=metres(xy),shade=0.;
         vec3 c=texture2D(photo,xy).rgb,shine=vec3(0.);
         vec2 axis=vec2(.92388,.38268);
         for(int i=0;i<6;i++){
           vec2 radius=axis*pixel*(.57+float(i)*.108)*clamp(.031/(pixel.y*max(center,.25)),2.2,22.);
           float a=metres(xy+radius),b=metres(xy-radius);
           float limit=clamp(center*.09,.065,.46);
           vec2 diff=center-vec2(a,b);
           vec2 occ=smoothstep(vec2(.004),vec2(.028),diff)*(1.-smoothstep(vec2(limit*.56),vec2(limit),diff));
           shade+=(occ.x+occ.y)*smoothstep(.007,.04,diff.x+diff.y);
           vec2 q=axis*pixel*(1.4+float(i)*1.22);
           shine+=max(texture2D(photo,xy+q).rgb-.77,0.)+max(texture2D(photo,xy-q).rgb-.77,0.);
           axis=mat2(.866025,.5,-.5,.866025)*axis;
         }
         c=c*(1.-.59*shade/12.)+shine*.049;
         gl_FragColor=vec4(c,1.);
         #include <colorspace_fragment>
       }`
   })
   quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false
 }
 function draw(renderer,scene,camera){
   if(!renderer.isWebGLRenderer||!renderer.getDrawingBufferSize)return renderer.render(scene,camera)
   renderer.getDrawingBufferSize(size)
   const w=Math.max(1,size.x),h=Math.max(1,size.y)
   if(!buffer)init(w,h)
   if(w!==buffer.width||h!==buffer.height)buffer.setSize(w,h)
   uniforms.pixel.value.set(1/w,1/h);uniforms.range.value.set(camera.near,camera.far)
   const previous=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(buffer)
     renderer.render(scene,camera)
   }finally{renderer.setRenderTarget(previous)}
   renderer.render(quad,plane)
 }
 return {draw,dispose(){buffer?.dispose();quad?.material.dispose();quad?.geometry.dispose()}}
}
