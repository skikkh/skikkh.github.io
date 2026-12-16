// E10。平面詳細と歩行者側の実写が対応する幅約360mmの34組。
// 原形状の左右の側板はそのまま。幅いっぱいに塞がっていた端部だけを2枚のCLTと奥の金属面に分ける。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const units=[[10178,[10174,10175,10176,10177],[10180,10181,10182,10183]],[10192,[10188,10189,10190,10191],[10194,10195,10196,10197]],[10234,[10230,10231,10232,10233],[10236,10237,10238,10239]],[11237,[11233,11234,11235,11236],[11229,11230,11231,11232]],[14831,[14827,14828,14829,14830],[14823,14824,14825,14826]],[14859,[14855,14856,14857,14858],[14851,14852,14853,14854]],[14869,[14865,14866,14867,14868],[14871,14872,14873,14874]],[14887,[14883,14884,14885,14886],[14879,14880,14881,14882]],[14901,[14897,14898,14899,14900],[14893,14894,14895,14896]],[14971,[14967,14968,14969,14970],[14963,14964,14965,14966]],[15027,[15023,15024,15025,15026],[15019,15020,15021,15022]],[15042,[15037,15038,15039,15040,15041],[15033,15034,15035,15036]],[15056,[15052,15053,15054,15055],[15048,15049,15050,15051]],[15066,[15062,15063,15064,15065],[15068,15069,15070,15071]],[15105,[15098,15099,15100,15101,15102,15103,15104],[15089,15090,15091,15092,15093,15094,15095]],[15133,[15129,15130,15131,15132],[15125,15126,15127,15128]],[17291,[17287,17288,17289,17290],[17283,17284,17285,17286]],[17339,[17335,17336,17337,17338],[17331,17332,17333,17334]],[17387,[17383,17384,17385,17386],[17389,17390,17391,17392]],[17405,[17401,17402,17403,17404],[17397,17398,17399,17400]],[21431,[21427,21428,21429,21430],[21423,21424,21425,21426]],[21459,[21455,21456,21457,21458],[21451,21452,21453,21454]],[21533,[21529,21530,21531,21532],[21525,21526,21527,21528]],[21579,[21575,21576,21577,21578],[21571,21572,21573,21574]],[21621,[21617,21618,21619,21620],[21613,21614,21615,21616]],[21635,[21632,21633,21634],[21627,21628,21629,21630]],[22365,[22361,22362,22363,22364],[22357,22358,22359]],[22375,[22371,22372,22373,22374],[22377,22378,22379,22380]],[23582,[23578,23579,23580,23581],[23584,23585,23586,23587]],[23825,[23821,23822,23823,23824],[23817,23818,23819,23820]],[23837,[23831,23832,23833,23834,23835,23836],[23839,23840,23841,23842,23843,23844]],[23904,[23899,23900,23901,23902,23903],[23906,23907,23908,23909,23910]],[23951,[23947,23948,23949,23950],[23943,23944,23945,23946]],[25157,[25153,25154,25155,25156],[25149,25150,25151,25152]]]
export function japanBoard(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-46-0')
 if(!m||m.geometry.index.count!==29060*3)return
 const g=m.geometry,p=g.attributes.position,a=g.index.array,at=j=>new T.Vector3().fromBufferAttribute(p,a[j])
 const pos=[],uv=[],idx=[],remove=[]
 const put=(p,u,v)=>{pos.push(p.x,p.y,p.z);uv.push(u,v)}
 for(const [id,left,right]of units){
  const f=3*id,q=at(f),r=at(f+1),s=at(f+2)
  const n=r.clone().sub(q).cross(s.clone().sub(q)).normalize()
  const axis=new T.Vector3(n.z,0,-n.x).normalize()
  const points=[0,1,2,3,4,5].map(i=>at(f+i))
  const base=points.slice().sort((a,b)=>a.dot(axis)-b.dot(axis))
  const origin=base[0].clone()
  const w=base[5].clone().sub(origin).dot(axis)
  const lo=Math.min(...points.map(v=>v.y)),hi=Math.max(...points.map(v=>v.y))
  if(w<.329||w>.387||Math.abs(n.y)>.003||hi-lo<2.3||lo>.14)return
  const corner=(u,y,z)=>origin.clone().setY(y).addScaledVector(axis,u).addScaledVector(n,-z)
  const rect=(a,b,u,z,channel)=>{
   const i=pos.length/3
   for(const [x,d,y]of [[a,u,lo],[b,z,lo],[b,z,hi],[a,u,hi]])put(corner(x,y,d),x+d,channel)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // 先端の積層部。板間に見えるアルミ面を下げる。
  const firstWide=axis.x*(origin.x-397)+axis.z*(origin.z-82)<0
  const x=firstWide?.12:.09,y=w-(firstWide?.09:.12)
  for(const [l,r] of [[0,x],[y,w]]){
   const count=Math.round((r-l)/.03)
   for(let j=0;j<count;j++)rect(l+j*.03,l+(j+1)*.03,0,0,j===0||j===count-1?1:2)
  }
  rect(x,x,0,.185,0);rect(y,y,.185,0,0);rect(x,y,.185,.185,3)
  remove.push(f,f+3)
  for(const side of [left,right])for(const j of side){
   for(let i=0;i<3;i++){
    const v=at(j*3+i)
    idx.push(pos.length/3);put(v,Math.abs(v.clone().sub(q).dot(n)),0)
   }
   remove.push(j*3)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,side:T.DoubleSide,fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D wood;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  float graze=abs(dot(n,normalize(cameraPosition-P)));
  float on=max(night,smoothstep(.15,.8,after));
  vec2 face=vec2(P.y,U.x);
  if(U.y>1.5)face=face.yx;
  vec3 fibre=texture2D(wood,face*vec2(.161,.51)).rgb;
  float tone=clamp(.7+.56*dot(fibre,vec3(.44,.42,.14)),.58,1.27);
  if(U.y>1.5)tone*=.804;
  vec3 day=vec3(.761,.679,.567)*tone*(.667+.39*max(0.,dot(n,sun)));
  float foot=exp(-.55*max(P.y,0.));
  vec3 lit=vec3(.836,.573,.328)*tone*(.274+.82*foot);
  vec3 panel=mix(day,lit,on);
  if(U.y>2.5)panel=vec3(.155,.141,.122)*(.74+.18*graze-.44*on);
  gl_FragColor=vec4(haze(panel,P),1.);
 }`})
 const result=new T.Mesh(geo,mat)
 result.name='E10 CLT木口';result.userData.group=46
 for(const i of remove)a[i+1]=a[i+2]=a[i]
 g.index.needsUpdate=true
 meshes.push(result)
}
