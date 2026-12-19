import {air,vert,varying} from './light.js'
import {attachDetail} from './detail-assets.js'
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
 entryLetters(src,light)
 entryBay(src,light)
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

// 波0。入口の梁や背面を含めず、既設切文字の表面だけを取り分ける。
function entryLetters(src,light){
 const {index,attributes:{position:p}}=src.geometry
 if(!index||index.count!==489147||src.getObjectByName('S20 入口の切文字'))return
 const I=index.array,faces=[],pos=[]
 for(let j=125893*3;j<127465*3;j+=3){
  const a=[]
  for(let k=j;k<j+3;k++){
   const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const d=.41715104*x-.90883718*z
   if(d> -122.25&&d< -122.22&&y>9.25&&y<9.8)a.push(x,y,z)
  }
  if(a.length===9){faces.push(j);pos.push(...a)}
 }
 if(faces.length!==316)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.computeVertexNormals()
 const mat=light.material(10,null,[.79,.78,.736])
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   result=mix(result,vec3(1.46,1.19,.78),max(night,smoothstep(.15,.8,after)));
   if(any(isnan(result))`)
 const letters=new T.Mesh(g,mat)
 letters.name='S20 入口の切文字'
 for(const j of faces)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 attachDetail(src,letters)
}

// 波0・1の入口のガラス。848〜854・189〜190の面を残し、実写で見える外側の桟を分ける。
function entryBay(src,light){
 const {index,attributes:{position:p}}=src.geometry
 if(!index||index.count!==489147||src.getObjectByName('S20 入口ガラスの桟'))return
 const X=-154.94,Z=63.85,c=.908837,s=.417151
 for(const f of [189,190,848,849,850,851,852,853,854])for(let i=3*f;i<3*f+3;i++){
  const v=index.array[i],x=p.getX(v)-X,z=p.getZ(v)-Z
  if(Math.abs(s*x-c*z-.01)>.009||p.getY(v)>9.04)return
 }
 const P=[],U=[],I=[]
 function face(kind,...points){
  const k=P.length/3
  for(const [x,y,d] of points){
   const w=.004+.00214*x+d
   P.push(X+c*x+s*w,y,Z+s*x-c*w);U.push(kind,y)
  }
  I.push(k,k+1,k+2,k,k+2,k+3)
 }
 function frame(l,r,a,b){
  const v=[[l,a],[l,b],[r,b],[r,a]]
  face(0,...v.map(q=>[...q,.078]))
  for(let i=0;i<4;i++){
   const m=v[i],n=v[(i+1)%4]
   face(0,[...m,.004],[...n,.004],[...n,.078],[...m,.078])
  }
 }
 const x=[.038,1.85,3.713,5.534]
 for(const u of x)frame(u-.036,u+.036,2.815,9.016)
 for(const y of [2.877,7.23,8.932])for(let i=1;i<x.length;i++)
  frame(x[i-1]+.036,x[i]-.036,y-.059,y+.059)
 for(const u of [1.096,2.907,4.72])frame(u-.04,u+.04,.114,2.815)
 // 波1。各竪枠の奥、上端と階床の暗い帯。元の窓面の前で桟より奥に置く。
 for(const [a,b] of [[3.48,4.48],[8.11,8.872]]){
  for(let j=1;j<x.length;j++){
   const l=x[j-1]+.036,r=x[j]-.036
   face(-1,[l,a,.005],[l,b,.005],[r,b,.005],[r,a,.005])
   for(const h of [a,b])face(-1,[l,h,.005],[r,h,.005],[r,h,.008],[l,h,.008])
  }
 }
 const solid=I.length
 // 展示物の合成はしない。既存室内面を残し、屋外の反射と暖色の透過光を重ねる。
 face(1,[.005,2.815,.009],[.005,9.016,.009],[5.57,9.016,.009],[5.57,2.815,.009])
 face(1,[1.096,.114,.009],[1.096,2.815,.009],[4.72,2.815,.009],[4.72,.114,.009])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+ `
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 v=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));
   float on=max(night,smoothstep(.15,.8,after));
   vec3 r=reflect(-v,n);
   vec3 env=mix(vec3(.22,.203,.16),atmosphere(r),smoothstep(-.075,.23,r.y));
   float edge=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
   vec3 inside=vec3(1.35,1.06,.673)*(.32+.68*smoothstep(2.6,5.2,U.y));
   vec3 frame=vec3(.084,.065,.045)*(.65+.37*n.y+.22*on);
   if(U.x<-.5){
    vec3 band=mix(vec3(.068,.062,.053),vec3(.255,.115,.029),on);
    gl_FragColor=vec4(haze(band*(.88+.12*n.y),P),1.);
    return;
   }
   // 暗い帯の前は室内光の透過を止め、前面の反射だけを残す。
   float covered=(step(3.48,U.y)-step(4.48,U.y))+(step(8.11,U.y)-step(8.872,U.y));
   vec3 glass=mix(env,inside,on*(1.-.74*edge)*(1.-covered));
   gl_FragColor=vec4(haze(mix(frame,glass,U.x),P),mix(1.,.15+(.13+.29*smoothstep(2.6,4.6,U.y))*on*(1.-covered)+.14*edge,U.x));
  }`})
 const pane=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:mat.fragmentShader})
 pane.uniforms=light.uniforms;pane.transparent=true;pane.depthWrite=false;pane.forceSinglePass=true
 const panes=new T.BufferGeometry()
 for(const key of ['position','uv'])panes.setAttribute(key,g.attributes[key])
 panes.setIndex(I.slice(solid))
 g.setIndex(I.slice(0,solid))
 for(const [geo,m,name]of [[g,mat,'S20 入口ガラスの桟'],[panes,pane,'S20 入口ガラスの反射']]){
  const obj=new T.Mesh(geo,m);obj.name=name;attachDetail(src,obj)
 }
}
