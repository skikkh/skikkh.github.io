// 128 ルクセンブルク館の小棟。階段・踊り場・庇・既存笠木の輪郭を残す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function luxRail(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-11-0')
 if(!base||meshes.some(m=>m.name==='C02 小棟の階段手すり'))return
 const p=base.geometry.attributes.position,I=base.geometry.index.array
 if(I.length<1549*3)return
 const X=170.397705,Z=-170.21582,s=-.51003654,b=.86015274
 const P=[],U=[],J=[],remove=[]
 // 両面の元の輪郭を複製し、ぼけた支柱の像だけを材色に置換する。
 for(const [first,last,v]of [[1499,1503,1.138],[1510,1511,1.249],[1518,1519,1.199],[1524,1548,1.088]]){
  for(let t=first;t<=last;t++){
   const j=t*3
   if(I[j]===I[j+1])return
   for(let k=j;k<j+3;k++){
    const i=I[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(Math.abs((x-X)*s+(z-Z)*b-v)>.003||y>3.943)return
    const u=(x-X)*b-(z-Z)*s
    J.push(P.length/3);P.push(x,y,z)
    U.push(0,(v<1.15?1.301+(u-3.897)*.88:3.941)-y)
   }
   remove.push(j)
  }
 }
 function quad(...corners){
  const k=P.length/3
  for(const [u,y,v]of corners){P.push(X+b*u+s*v,y,Z+b*v-s*u);U.push(1,0)}
  J.push(k,k+1,k+2,k,k+2,k+3)
 }
 function frame(l,r,low,high,back,front){
  const a=[l,low(l)],c=[r,low(r)],d=[r,high(r)],e=[l,high(l)]
  quad([...a,front],[...c,front],[...d,front],[...e,front])
  for(const [u,w]of [[a,c],[c,d],[d,e],[e,a]])quad([...u,back],[...u,front],[...w,front],[...w,back])
 }
 // 表と裏で同じ縦割り。傾斜側は踏面二段分が一区間。
 for(const sign of [-1,1])for(const rise of [false,true]){
  const edge=rise?(sign>0?1.137:1.088):(sign>0?1.249:1.199)
  const back=edge-.0015*sign,front=edge+.019*sign
  const cap=u=>rise?1.301+.88*(u-3.897):3.941
  const feet=u=>cap(u)-(rise?1.121:1.093)
  const cuts=rise?[3.898,4.396,4.893,5.39,5.887,6.384,6.896]:[6.899,7.309,8.031,8.754,sign>0?9.167:9.117]
  for(let j=0;j<cuts.length;j++){
   const x=cuts[j],last=j===cuts.length-1,l=j?x-(last?.042:.021):x,r=last?x:x+(j?.021:.042)
   const short=!rise&&j===2
   frame(l,r,feet,u=>cap(u)-(short?.169:.004),back,front)
   if(!j)continue
   const m=cuts[j-1]+(j===1?.042:.021)
   for(const drop of [.019,.155,rise?1.025:.96]){
    if(drop<.1&&!rise&&j===3)continue
    const end=drop<.1&&!rise&&j===2?cuts[3]-.021:l
    frame(m,end,u=>cap(u)-drop-.015,u=>cap(u)-drop+.015,back,front)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(J)
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float ink=1.-smoothstep(10.,27.,length(cameraPosition-P));
  float level=U.x>.5?.806:mix(.486,.674,smoothstep(.13,.21,U.y));
  if(U.x<.5)level*=1.-.24*smoothstep(1.02,1.09,U.y);
  level=mix(.666,level,ink);
  vec3 day=level*vec3(.942,.975,1.)*(.704+.289*sat(dot(n,sun)));
  vec3 shade=level*mix(vec3(.391,.127,.452),vec3(.159,.116,.281),smoothstep(1.,4.,P.y));
  // 手すりの押縁だけに視線方向で変わる鈍い反射。腰板の光沢は増やさない。
  vec3 eye=normalize(cameraPosition-P);
  float rim=pow(1.-clamp(abs(dot(eye,n)),0.,1.),4.);
  float glint=pow(max(0.,dot(reflect(-eye,n),sun)),18.);
  float metal=step(.5,U.x)*ink;
  day+=metal*vec3(.91,.94,1.)*(.062*rim+.087*glint);
  shade+=metal*rim*vec3(.029,.021,.045);
  gl_FragColor=vec4(haze(mix(day,shade,max(night,after)),P),1.);
 }`})
 const item=new T.Mesh(geo,mat);item.name='C02 小棟の階段手すり';item.userData.group=11
 for(const i of remove)I[i+1]=I[i+2]=I[i]
 base.geometry.index.needsUpdate=true
 meshes.push(item)
}
