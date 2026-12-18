// 中庭側の低い軒。歩道側の入口と北の三棟は同じ材質を共有。
import {alignCourt,courtFront,entranceEdges} from './village-court.js'
import {galleryFront} from './gallery-front.js'
import {northVillage} from './village-north.js'
import * as T from './lib/three.module.min.js'
const cache=new WeakMap()
const walks=[[1853,1867]]
function eaves(g,light){
 const p=g.attributes.position,I=g.index.array
 const pos=[],rgb=[],uv=[],index=[]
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
 const silver=[.592,.621,.638],edge=[.322,.347,.367]
 for(const [start,stop]of walks){
  for(let j=start;j<=stop;j+=2){
   const k=(j-1)*3
   const at=i=>new T.Vector3().fromBufferAttribute(p,I[k+i])
   const A=at(0),B=at(1)
   const normal=B.clone().sub(A).cross(at(2).sub(A)).normalize()
   if(A.y<2.2||B.y<2.2||Math.abs(normal.y)>.01||A.x> -584||A.x< -620||A.z> -590||A.z< -658)return
   const point=(q,y,d=0)=>[q.x+normal.x*d,y,q.z+normal.z*d]
   const M=(u,t)=>point(A,A.y+u,t),N=(u,t)=>point(B,B.y+u,t)
    // 周辺の幕材は既存のまま。低い付け屋根の下面と見切りの二段。
    beam(M(-.012,.036),N(-.012,.036),.115,.071,silver)
    beam(M(-.102,.008),N(-.102,.008),.07,.108,edge)
    if(j===start||j===stop)beam(M(-.16,.02),M(-.009,.02),.082,.04,edge)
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
  if(U.x< -1.5){
    if(U.y>29.5&&U.y<31.5){
      float a=dot(P.xz,vec2(.83082827,.55652887)),b=dot(P.xz,vec2(-.55652887,.83082827));
      float wood=U.y<30.5?b:a;
      float grain=wood*230.+sin(P.y*2.71+wood*7.4)*.72;
      float resolve=1.-smoothstep(.64,2.84,fwidth(grain));
      result*=vec3(.981,.998,1.)*(.992+.067*sin(grain)*resolve);
    }else if(abs(U.y-33.)<.1){
      vec2 net=vec2(dot(P.xz,vec2(.83082827,.55652887)),P.y+dot(P.xz,vec2(-.55652887,.83082827)))*24.;
      vec2 r=abs(fract(net)-.5),t=fwidth(net);
      if(min(r.x,r.y)>.13+.39*smoothstep(.19,.69,max(t.x,t.y)))discard;
    }else if(abs(U.y-1.)<.1){
      float phase=U.x*27.,width=max(.002,27.*fw.x/8.33);
      float stripe=(1.-smoothstep(.06,.35,width))*cos(6.283185*phase);
      result*=.956+.116*stripe;
    }else if(abs(U.y-3.)<.1)result+=vec3(.71,.51,.32)*power;
    else if(abs(U.y-6.)<.1){
      float stripe=.88+.19*clamp(dot(view,n),0.,1.);
      vec3 look=reflect(-view,n);
      float sky=smoothstep(-.12,.327,look.y);
      float fade=1.-smoothstep(13.,27.,dist);
      float sheen=smoothstep(.16,.65,abs(look.x-look.z*.23));
      result*=stripe*(.704+.194*sky);
      result+=(1.-power)*fade*mix(vec3(.026,.042,.088),vec3(.174,.212,.241),sky)*(.14+.42*sheen);
      result+=power*vec3(.644,.572,.448)*(.76+.24*smoothstep(.1,1.91,P.y));
    }else if(abs(U.y-4.)<.1&&dist<30.){
      vec2 f=P.xz*vec2(17.,18.)+P.y*vec2(24.,-21.);
      vec2 v=fract(f)-.5;
      float r=fract(dot(fract(floor(f)*vec2(.233,.479)),vec2(18.1,14.6)));
      result*=mix(1.,(.91+.39*r)*(.76+.35*smoothstep(.04,.24,dot(v,v))),1.-smoothstep(3.,13.,dist));
    }
  }else if(U.x>=0.&&dist<34.){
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
 mesh.name='中庭側の低い取合い'
 return {mesh}
}
export function villageEaves(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-24-0')
 if(!src||src.getObjectByName('中庭側の低い取合い'))return
 if(!alignCourt(meshes,src))return
 if(!cache.has(light))cache.set(light,eaves(src.geometry,light))
 const next=cache.get(light)
 if(!next)return
 src.add(next.mesh)
 entranceEdges(src,light,next.mesh.material)
 galleryFront(meshes,src,next.mesh.material)
 northVillage(meshes,src,light,next.mesh.material)
}
export function villageEavesBlocked(x,z){return courtFront(x,z)===false}
