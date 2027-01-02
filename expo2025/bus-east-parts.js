// 東ゲートと同じ座標。x は駅側へ、q は広場からカルバートへ。単位 m。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {fixedPrint} from './static-memory.js'

const a=Math.atan2(.63085,.77591),c=Math.cos(a),s=Math.sin(a)
export const yaw=Math.PI-a
export const at=(x,q,y=0)=>new T.Vector3(556.63-c*x+s*q,y,-147.41-s*x-c*q)
export const local=(x,z)=>[-c*(x-556.63)-s*(z+147.41),s*(x-556.63)-c*(z+147.41)]
export const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
export const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
export function offset(path,r){
 const n=path.slice(1).map((p,i)=>{
  const q=path[i],d=dist(p,q)
  return [(q[1]-p[1])/d,(p[0]-q[0])/d]
 })
 return path.map(([x,z],i)=>{
  const p=n[Math.max(0,i-1)],q=n[Math.min(i,n.length-1)]
  const k=r/(1+p[0]*q[0]+p[1]*q[1])
  return [x+k*(p[0]+q[0]),z+k*(p[1]+q[1])]
 })
}
// 不整形の外周と塗膜をそれぞれ一つのメッシュにする。側溝、鋼板や誘導ブロックは別部材。
export function pavement(S,light,label,paint=false,lights=[],cover=null){
 const pos=[],idx=[],col=[]
 function area(pts,hex,level=paint?.014:.009){
  const first=pos.length/3,shade=new T.Color(hex).convertLinearToSRGB()
  const polygon=pts.map(([x,q])=>new T.Vector2(x,q))
  const faces=T.ShapeUtils.triangulateShape(polygon,[])
  for(const {x,y} of polygon){
   const p=at(x,y)
   pos.push(p.x,level,p.z)
   col.push(shade.r,shade.g,shade.b)
  }
  for(const [a,b,c] of faces)idx.push(first+a,first+c,first+b)
 }
 function line(path,w=.14,color=0xdddcd6){
  const p=offset(path,w/2),q=offset(path,-w/2)
  for(let i=1;i<path.length;i++)area([p[i-1],p[i],q[i],q[i-1]],color)
 }
 function add(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',
   `vec2 laneTurn=mat2(.829,.559,-.559,.829)*P.xz;
    // 同じ画像を違う向きと大きさで重ね、上から見ても升目に並ばないようにする。平均の明るさは元と同じ。
    float laneNear=1.-smoothstep(.02,.16,length(fwidth(P.xz)));
    vec3 base=tint*col*(1.+laneNear*(.14*(texture2D(grain,P.xz*.87).g-.548)+.164*(texture2D(grain,laneTurn*3.1).r-.466))+.16*(.5*texture2D(grain,laneTurn*.0531,-1.).g+.5*texture2D(grain,laneTurn.yx*.127+.3,-1.).r-.507));`)
  if(paint){m.polygonOffset=true;m.polygonOffsetFactor=-.24;m.polygonOffsetUnits=-4}
  // 駅脇の夜間写真で確認した灯柱からの減衰。経路の外まで照度を持ち込まない。
  const station=label==='交通路・駅と乗車口の間'
  const pools=lights.map(([x,q],i)=>{
   const p=at(x,q)
   const gain=station?'vec3(1.52,1.498,1.437)':'vec3(.98,.932,.845)'
   const radius=station?'104.':'83.'
   const shine=paint||station?'':'float specBus'+i+'=pow(max(0.,dot(normalize(vec3(-busD'+i+'.x,8.32,-busD'+i+'.y)),reflect(-view,n))),23.);result+=vec3(.49,.465,.401)*rain*power*specBus'+i+'/busL'+i+';'
   return 'vec2 busD'+i+'=P.xz-vec2('+p.x.toFixed(3)+','+p.z.toFixed(3)+'); float busL'+i+'=1.+dot(busD'+i+',busD'+i+')/'+radius+';result+=base*power*'+gain+'/(busL'+i+'*busL'+i+');'+shine
  })
  if(cover)pools.push(cover)
  if(pools.length)m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',pools.join('\n')+'\n if(any(isnan(result))')
  const o=new T.Mesh(g,m)
  o.name=label;o.renderOrder=paint?1:0;S.plot.add(o)
 }
 return {area,line,add}
}
export function kit(S,light,lights=[]){
 const put=(fn,x,q,y,w,d,h,k,heading=0,pitch=0)=>{
  const p=at(x,q)
  fn(p.x,y,p.z,w,h,d,k,yaw-heading,pitch)
 }
 const box=(...args)=>put(S.bar,...args),fine=(...args)=>put(S.wire,...args)
 const pole=(x,q,y,r,h,k)=>put(S.post,x,q,y,r,r,h,k)
 const stop=(a,b,r)=>S.stop(at(...a),at(...b),r)
 function shade(x,q,w,d,alpha=.32,heading=0,spread=.19){
  const p=at(x,q)
  S.contact(p.x,p.z,w,d,alpha,yaw-heading,.021,spread)
 }
 function along(a,b,h,w,rise,k,small=false){
  const [x,q]=lerp(a,b,.5)
  put(small?S.wire:S.bar,x,q,h,dist(a,b),w,rise,k,Math.atan2(b[1]-a[1],b[0]-a[0]))
 }
 function lamps(list,h,angle=0){
  const leds=batch(S.plot,incandescent(light,[1,.933,.816],2.42,.91))
  for(const [x,q] of list){
   const dx=.455*Math.cos(angle),dq=.455*Math.sin(angle)
   pole(x,q,.064,.323,.128,0x646469);pole(x,q,h*.5,.134,h,0x303039)
   box(x,q,.046,.416,.416,.092,0x999996)
   for(const i of [-1,1])for(const j of [-1,1])fine(x+i*.144,q+j*.144,.111,.036,.036,.052,0x555259)
   box(x+dx*.38,q+dq*.38,h,.52,.094,.089,0x343437,angle)
   box(x+dx,q+dq,h+.042,.577,.298,.116,0x7f7d7b,angle)
   put(leds,x+dx,q+dq,h-.021,.498,.251,.018,0xfff5e8,angle)
   shade(x,q,.357,.357);stop([x,q],[x,q],.167)
  }
  leds.add().name='駅脇の道路灯・下面'
 }
 // ペーパーは近づいたときだけ生成。印字縮小時も固定の原稿に戻す。
 function sheet(name,point,heading,w,h,pixels,draw,flat=false){
  const t=new T.Texture(),mat=follow(light.material(10,t,[1,1,1]),t)
  mat.side=T.FrontSide
  if(!flat){
   // パウチの縁の反射。正面では印字を覆わず斜めから細いハイライトだけを足す。
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
    float edgeBus=min(min(U.x,1.-U.x),min(U.y,1.-U.y));
    float paperBus=pow(1.-clamp(abs(dot(view,n)),0.,1.),3.);
    float glintBus=pow(max(0.,cos(38.*U.x+2.8*U.y+5.*dot(view,n))),31.);
    result+=vec3(.95,.98,1.)*(.012+.22*paperBus)*(.12+.39*glintBus+1.-smoothstep(.003,.014,edgeBus));
    if(any(isnan(result))`)
  }
  if(lights.length&&name.startsWith('東西シャトル・')){
   // 主たる光源は駅側の灯具。紙別に遮蔽物のない近傍の照射を減衰させる。
   const distance=Math.min(...lights.map(p=>dist(p,point)))
   const lit=(.369/Math.pow(1+distance*distance/175,1.65)).toFixed(5)
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))','result+=power*base*vec3(.985,.947,.88)*'+lit+'; if(any(isnan(result))')
  }
  const face=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  face.name=name;face.position.copy(at(...point));face.rotation.set(flat?-Math.PI/2:0,yaw-heading,0,'YXZ')
  face.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mat||t.image)return
   const paper=document.createElement('canvas')
   paper.width=pixels;paper.height=Math.round(pixels*h/w)
   const ctx=record(paper,paper.getContext('2d',{alpha:flat}))
   draw(ctx,paper.width,paper.height)
   t.image=paper;t.anisotropy=4;fixedPrint(t);t.needsUpdate=true
  }
  S.near.add(face)
  return face
 }
 return {box,fine,pole,shade,stop,along,put,lamps,sheet}
}
// 線状・警告用の板。小片と溝を遠景に常駐させない。
export function tactile(F,a,b,alerts=[],baseY=.012){
 const length=dist(a,b),n=Math.max(1,Math.round(length/.3)),dx=(b[0]-a[0])/length,dq=(b[1]-a[1])/length
 const angle=Math.atan2(dq,dx),pitch=length/n
 // 台座の上面を保ち、夢洲駅横では下面だけを舗装に合わせる。
 const topY=.028
 F.along(a,b,(baseY+topY)*.5,.301,topY-baseY,0xc8993b)
 for(let i=0;i<n;i++){
  const [x,q]=lerp(a,b,(i+.5)/n)
  F.fine(x,q,.029,pitch-.004,.296,.007,0xe6b744,angle)
  if(alerts.some(m=>Math.abs(m-(i+.5)*pitch)<=pitch*.5)){
   for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
    F.fine(x+.055*(dx*j-dq*k),q+.055*(dq*j+dx*k),.035,.021,.021,.005,0xf2c85a,angle)
  }else for(const r of [-.092,-.031,.031,.092])F.fine(x-dq*r,q+dx*r,.035,pitch-.026,.022,.005,0xf0c559,angle)
 }
}
