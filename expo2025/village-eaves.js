// 148・150・152。各屋根の原寸端点に沿う。中庭通路24-11の更新とは独立。
// 148は設計者の竣工写真41・42の木と暗い外装。150は低い接合部、152は歩道側の蛇籠。
import * as T from './lib/three.module.min.js'
const cache=new WeakMap()
const walks=[
 [148,2187,2195],[148,2233,2249],[150,1853,1867],[152,528,538]
]
function eaves(g,light){
 const p=g.attributes.position,I=g.index.array
 const pos=[],rgb=[],uv=[],index=[],remove=[]
 function quad(a,b,c,d,color,left=-1,right=-1){
  const i=pos.length/3
  for(const [v,u]of [[a,left],[b,right],[c,right],[d,left]]){
   pos.push(...v);rgb.push(...color);uv.push(u,v[1])
  }
  index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function beam(a,b,w,h,rgb){
  const line=new T.Vector3(...b).sub(new T.Vector3(...a))
  if(line.lengthSq()<1e-7)return
  const across=line.clone().cross(Math.abs(line.y)>.9*line.length()?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).setLength(w/2)
  const upright=across.clone().cross(line).setLength(h/2)
  const end=x=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>new T.Vector3(...x).addScaledVector(across,i).addScaledVector(upright,j).toArray())
  const A=end(a),B=end(b)
  for(let j=0;j<4;j++){const k=(j+1)%4;quad(A[j],A[k],B[k],B[j],rgb)}
  quad(...A,rgb);quad(...B,rgb)
 }
 const charcoal=[.221,.237,.253],wood=[.688,.531,.351],silver=[.592,.621,.638],edge=[.322,.347,.367],rock=[.294,.318,.346]
 for(const [id,start,stop]of walks){
  let length=0
  for(let j=start;j<=stop;j+=2){
   const k=(j-1)*3
   const at=i=>new T.Vector3().fromBufferAttribute(p,I[k+i])
   const A=at(0),B=at(1)
   const normal=B.clone().sub(A).cross(at(2).sub(A)).normalize()
   if(A.y<2.2||B.y<2.2||Math.abs(normal.y)>.01||A.x> -584||A.x< -620||A.z> -590||A.z< -658)return
   const w=Math.hypot(A.x-B.x,A.z-B.z)
   const point=(q,y,d=0)=>[q.x+normal.x*d,y,q.z+normal.z*d]
   const M=(u,t)=>point(A,A.y+u,t),N=(u,t)=>point(B,B.y+u,t)
   if(id===150){
    // 周辺の幕材は既存のまま。低い付け屋根の下面と見切りの二段。
    beam(M(-.012,.036),N(-.012,.036),.115,.071,silver)
    beam(M(-.102,.008),N(-.102,.008),.07,.108,edge)
    if(j===start||j===stop)beam(M(-.16,.02),M(-.009,.02),.082,.04,edge)
    continue
   }
   remove.push(k,k+3)
   if(id===148){
    const small=j>2200
    const h=small?2.254:2.905
    for(const depth of [0,-.079]){
     quad(point(A,-.029,depth),point(B,-.029,depth),point(B,h,depth),point(A,h,depth),charcoal)
    }
    quad(point(A,h),point(B,h),point(B,h,-.079),point(A,h,-.079),edge)
    beam(M(-.059,-.004),N(-.059,-.004),.139,.122,wood)
    beam(M(.004,.032),N(.004,.032),.121,.036,silver)
    beam(point(A,h,-.033),M(-.05,-.033),.113,.108,wood)
    if(j===start)beam(point(B,h,-.033),N(-.05,-.033),.113,.108,wood)
    // 既存模型の内部は未収録。上部の隙間の向こうに近似の暗い内面を置く。
    quad(point(A,h,-.082),point(B,h,-.082),N(-.02,-.082),M(-.02,-.082),[.118,.132,.142])
   }else{
    // 歩道側で石と網が確認できる範囲だけ。棟の側面とガラスのある内側へ延長しない。
    const h=a=>Math.min(a.y-.063,5.47)
    const low=point(A,-.029),lowB=point(B,-.029),top=point(A,h(A)),topB=point(B,h(B))
    const inner=point(A,h(A),-.215),innerB=point(B,h(B),-.215)
    quad(low,lowB,topB,top,rock,length+w,length)
    quad(top,topB,innerB,inner,rock,length+w,length)
    if(j===start)quad(lowB,point(B,-.029,-.215),innerB,topB,rock,length,length+.215)
    if(j===stop)quad(low,point(A,-.029,-.215),inner,top,rock,length,length+.215)
    beam(top,topB,.041,.038,edge)
    beam(low,top,.036,.038,edge)
    if(j===start)beam(lowB,topB,.036,.038,edge)
    if(A.y>h(A)+.1||B.y>h(B)+.1){
     quad(inner,innerB,N(-.01,-.215),M(-.01,-.215),charcoal)
     beam(top,A.toArray(),.04,.03,silver)
    }
    beam(A.toArray(),B.toArray(),.084,.057,silver)
    length+=w
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  vec2 face=U*8.33,fw=max(fwidth(face),vec2(.0001));
  vec2 lattice=abs(fract(face+.5)-.5);
  vec2 ribs=mix(clamp((.035-lattice)/fw+.5,0.,1.)*min(vec2(1.),.07/fw),vec2(.07),smoothstep(.095,.32,fw));
  if(U.x>=0.&&dist<34.){
    vec2 v=face*vec2(1.06,1.26),cell=floor(v),sub=fract(v);
    float first=4.,second=4.,tone=.5;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
      vec2 off=vec2(float(x),float(y));
      vec2 h=fract((cell+off)*vec2(.1273,.1735));
      h+=dot(h,h.yx+19.173);
      h=fract(vec2(h.x*h.y,(h.x+h.y)*h.x));
      vec2 delta=off+.1+.8*h-sub;
      float d=dot(delta,delta);
      if(d<first){second=first;first=d;tone=h.y;}else second=min(second,d);
    }
    float t=smoothstep(.003,.173,second-first);
    float rock=mix((.54+t*.46)*(.71+.52*tone)*(1.091-.45*first),.88,smoothstep(.048,.27,max(fw.x,fw.y)));
    float closeUp=1.-smoothstep(23.,33.,dist);
    result*=mix(1.,rock*.84,closeUp);
    result=mix(result,vec3(.37,.39,.415)*mix(.91,.271,power),.58*max(ribs.x,ribs.y)*closeUp);
  }
  if(any(isnan(result))`)
 const mesh=new T.Mesh(geo,mat)
 mesh.name='第17便148・150・152 二つの木造軒と低い取合い、歩道の蛇籠'
 return {mesh,remove}
}
export function villageEaves(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-24-0')
 if(!src||src.getObjectByName('第17便148・150・152 二つの木造軒と低い取合い、歩道の蛇籠'))return
 if(!cache.has(light))cache.set(light,eaves(src.geometry,light))
 const next=cache.get(light)
 if(!next)return
 const I=src.geometry.index.array
 for(const j of next.remove)I[j+1]=I[j+2]=I[j]
 src.geometry.index.needsUpdate=true;src.add(next.mesh)
}
// 24-10。入口脇で既存の誘導経路が外周壁を横切った箇所。開口の位置は未確定なので壁の帯に限定。
const outer=[[-610.086,-643.119],[-611.4165,-642.3902],[-612.3165,-641.4861],[-613.28,-640.06],[-613.747,-638.6267],[-613.892,-637.089],[-613.481,-634.904],[-612.783,-633.423],[-612.039,-632.441],[-611.047,-631.534],[-610.119,-630.909]]
export function villageEavesBlocked(x,z){
 if(x< -614.2||x> -609.78||z< -643.42||z> -630.6)return false
 for(let j=1;j<outer.length;j++){
  const [a,b]=outer[j-1],[c,d]=outer[j],wx=c-a,wz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*wx+(z-b)*wz)/(wx*wx+wz*wz)))
  if((x-a-t*wx)**2+(z-b-t*wz)**2<.236**2)return true
 }
 return false
}
