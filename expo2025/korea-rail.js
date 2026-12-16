// C04。RL-in21 のKOREA斜面サイン。既設の五つの台と同じ角度・基準点を使う。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {knot} from './silk.js'
export function koreaRail(meshes,light){
 if(!meshes.some(m=>m.userData.group===4)||meshes.some(m=>m.name==='C04 前面の斜め館名'))return
 const x=160.42825,z=-244.49483,s=.4972223,c=-.8676232,a=Math.sin(.573),b=Math.cos(.573)
 const P=[],U=[],I=[],C=[]
 function vertex(u,v,d,k){
  const i=P.length/3,h=.394+a*v+b*d,w=1.53-b*v+a*d
  P.push(x+c*u+s*w,h,z+c*w-s*u);U.push(v,u)
  C.push((k>>16)/255,((k>>8)&255)/255,(k&255)/255)
  return i
 }
 function plate(rings,k,base=.11,depth=.163,sides=null){
  const shapes=rings.map(r=>r.map(([u,v])=>new T.Vector2(u,v)))
  const tri=T.ShapeUtils.triangulateShape(shapes[0],shapes.slice(1))
  const ids=shapes.flat().map(v=>vertex(v.x,v.y,depth,k))
  for(const [i,j,t]of tri)I.push(ids[i],ids[j],ids[t])
  for(const shape of shapes){
   const edge=shape.map(v=>vertex(v.x,v.y,base,k))
   const front=shape.map(v=>vertex(v.x,v.y,depth,k))
   for(let i=0;i<shape.length;i++){
    if(sides&&!sides[i])continue
    const j=(i+1)%shape.length
    I.push(edge[i],edge[j],front[j],edge[i],front[j],front[i])
   }
  }
 }
 function panel(u,v,w,h,k,base,depth,sides){
  plate([[[u,v],[u+w,v],[u+w,v+h],[u,v+h]]],k,base,depth,sides)
 }
 panel(21.51,-.4735,5.378,.947,0xc3cbd1,.0735,.11)
 // 組紐の部材が重なる箇所は接合端を揃え、同一面のちらつきを防ぐ。
 const blocks=knot.map(([x,y,w,h,color])=>[x,y,x+w,y+h,color])
 const coords=i=>[...new Set(blocks.flatMap(r=>[r[i],r[i+2]]))].sort((a,b)=>a-b)
 const xs=coords(0),ys=coords(1)
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
  const l=xs[i-1],r=xs[i],t=ys[j-1],bottom=ys[j]
  if(Math.min(r-l,bottom-t)<.00001)continue
  const found=blocks.find(([x,y,u,v])=>l>=x&&r<=u&&t>=y&&bottom<=v)
  if(!found)continue
  const open=(a,b)=>!blocks.some(([x,y,u,v])=>a>=x&&a<=u&&b>=y&&b<=v)
  const m=(l+r)/2,n=(t+bottom)/2
  panel(22.126+.704*l,.355-.704*bottom,.704*(r-l),.704*(bottom-t),found[4],.11,.163,
   [open(m,bottom+.00001),open(r+.00001,n),open(m,t-.00001),open(l-.00001,n)])
 }
 // 既設のkorea.jsで照合した外壁サインと同じ字形。
  const oval=(cx,cy,w,h)=>Array.from({length:56},(_,i)=>{
    const a=i*Math.PI/28
    return [cx+w*Math.cos(a),cy+h*Math.sin(a)]
  }).flat()
  const contours=[
    [[0,0,20,0,20,53,65,0,92,0,40,61,89,118,64,118,20,65,20,118,0,118]],
    [oval(149,59,57,60),oval(149,59,35,41)],
    [[220,0,241,0,241,47,255,47,285,0,312,0,279,51,292,57,302,69,306,83,304,96,298,106,288,113,276,117,256,118,220,118],
     [241,65,265,65,276,68,283,75,284,86,279,95,271,99,241,99]],
    [[327,0,395,0,395,18,348,18,348,52,390,52,390,71,348,71,348,99,394,99,394,118,327,118]],
    [[407,0,429,0,441,29,485,29,497,0,522,0,475,118,452,118],[447,47,480,47,463,93]]
  ]

 for(const glyph of contours){
  const rings=glyph.map(loop=>{
   const ring=[]
   for(let i=0;i<loop.length;i+=2)ring.push([23.021+3.277*loop[i]/522,-.31+.62*loop[i+1]/118])
   return ring
  })
  plate(rings,0x182843)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform vec3 koreaFlux[3];
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float face=abs(dot(n,vec3(.26957,.84027,-.47045)));
  float diffuse=.58+.18*face+.21*sat(dot(n,sun));
  vec3 reflected=vec3(.12)+.087*min(koreaFlux[2],vec3(1.5));
  vec3 tint=mix(vec3(diffuse),reflected,max(after,night));
  gl_FragColor=vec4(haze(col*tint,P),1.);
 }`})
 const item=new T.Mesh(geo,mat);item.name='C04 前面の斜め館名';item.userData.group=4
 meshes.push(item)
}
