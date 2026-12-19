// ポーランド館の前庭。会期初週の案内の見出しだけを活字で組む。背景映像と再生周期は未収録。
import * as T from './lib/three.module.min.js'
const cache=new WeakMap()
function front(pos,light){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=400
 const g=canvas.getContext('2d')
 g.fillStyle='#000';g.fillRect(0,0,768,400);g.fillStyle='#fff'
 g.font='bold 35px Arial,sans-serif'
 g.fillText('PODLASIE REGION WEEK',82,88,440)
 g.font='bold 33px "Hiragino Sans","Yu Gothic",sans-serif'
 g.fillText('ポドラシェ県ウィーク',82,147,342)
 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=4
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const uv=[]
 for(let j=0;j<pos.length;j+=3){
  const s=-(pos[j]+130.88883)*.967715-(pos[j+2]-65.93477)*.25203
  uv.push(.5+s/4,(pos[j+1]-.93)/2.07)
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const mat=light.material(10,tex,[.28,.3,.32])
 mat.side=T.FrontSide
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   vec2 edge=min(U,1.-U),aa=max(.5*fwidth(U),vec2(.00001));
   vec2 taper=smoothstep(-aa,aa,edge);
   float text=texture2D(tex,U).r;
   vec3 pixel=mix(vec3(.169,.207,.264),vec3(.91,.945,.99),text);
   vec3 lit=mix(pixel,vec3(.847,.898,1.),power*.78);
   vec3 bezel=mix(vec3(.245,.265,.287),vec3(.083,.091,.107),power);
   result=mix(bezel,lit,taper.x*taper.y);
   if(any(isnan(result))`)
 const panel=new T.Mesh(geo,mat)
 panel.name='第18便088 ポーランド館の屋外案内'
 return panel
}
export function podlasiePanel(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-69-0')
 if(!src||src.getObjectByName('第18便088 ポーランド館の屋外案内'))return
 const {index,attributes:{position:p}}=src.geometry
 if(!index||index.count<33755*3)return
 const I=index.array,ids=[33750*3,33754*3],pos=[]
 for(const k of ids)for(let j=k;j<k+3;j++){
  const i=I[j],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x< -133||x> -128.78||z<65.38||z>66.49||y<.85||y>3.08)return
  pos.push(x,y,z)
 }
 if(!cache.has(light))cache.set(light,front(pos,light))
 for(const j of ids)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 src.add(cache.get(light))
}
