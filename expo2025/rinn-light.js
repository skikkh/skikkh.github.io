// 019。現行の立体文字と輪の頂点、面、UVを継承。輪は signs の範囲にあり建物本体と別に読み込まれる。
import * as T from './lib/three.module.min.js'
const textRuns=[[1042,1070],[2066,2090],[2774,2902],[3246,3258],[3426,3486],[3558,3610],[4554,4574],[4622,4698],[5914,5958],[6462,6490],[6526,6598],[6634,6690],[9926,9978],[10038,10102],[11398,11410],[11566,11622],[12138,12158],[12182,12366],[12414,12598],[13042,13118],[13142,13154],[13518,13594],[14662,14674],[14900,14968]]
const end='if(any(isnan(result))'
const coating=`
 // Arupの構造図と制作写真。表面の金箔と下からの照り返し。
 vec2 d=P.xz-vec2(269.12,-115.48);
 float u=dot(d,vec2(.623277,-.782)),along=dot(d,vec2(.782,.623277));
 vec2 relief=vec2(u+along*.63,P.y+along*.33);
 float fold=smoothstep(.21,.81,texture2D(grain,relief*.32).r);
 float k=mix(.53+.86*fold,.95,smoothstep(6.,16.,dist));
 float pool=exp(-.94*P.y);
 float side=.43+.57*abs(dot(n.xz,vec2(.782,.623277)));
 float edge=pow(1.-sat(abs(dot(n,view))),2.);
 float reflectance=.5+.5*sat(n.y+.5);
 float glint=pow(sat(dot(normalize(view+vec3(.48,-.76,.44)+.0001),n)),12.);
 result+=vec3(1.,.726,.303)*k*power*((.202+.61*pool)*side+.145*edge+.085*reflectance+.59*glint);
 result*=mix(1.,.83+.28*k,1.-smoothstep(6.,16.,dist));
`
// 丸筒と前面は別色。光点を筒の向きに合わせる。足元の点群と会期写真で見分けられる範囲。
function spots(light){
 const pos=[],col=[],idx=[]
 function pt(u,y,d){return new T.Vector3(269.12+.623277*u+.782*d,y,-115.48+.623277*d-.782*u)}
 const body=[.69,.69,.656],dark=[.218,.207,.201],lens=[1,.98,.86]
 function tube(a,b,r,color,front=color){
  const dir=b.clone().sub(a).normalize()
  const x=new T.Vector3(1,0,0).cross(dir).normalize(),z=dir.clone().cross(x)
  const count=12
  function disc(origin,paint){
   const k=pos.length/3
   for(let i=0;i<count;i++){
    const angle=i*Math.PI/6
    pos.push(...origin.clone().addScaledVector(x,r*Math.cos(angle)).addScaledVector(z,r*Math.sin(angle)).toArray())
    col.push(...paint)
   }
   return k
  }
  const near=disc(a,color),far=disc(b,color),lid=front===color?far:disc(b,front)
  for(let i=0;i<count;i++){
   let j=(i+1)%count
   idx.push(near+i,near+j,far+j,near+i,far+j,far+i)
   if(i>0&&j>0)idx.push(near,near+j,near+i,lid,lid+i,lid+j)
  }
 }
 for(const [u,d,h] of [[-4.27,1.03,2.1],[-4.64,-2.51,3.65],[-2.42,-2.38,1.81],[-.16,-2.32,.67],[2.08,-2.7,2.8]]){
  const base=pt(u,.02,d),center=pt(u,.336,d)
  tube(pt(u,-.013,d),base,.123,dark);tube(base,center,.031,body)
  const angle=pt(Math.sign(u)*Math.min(2.34,Math.abs(u)*.45),h,.1).sub(center).normalize()
  const tip=center.clone().addScaledVector(angle,.173)
  tube(center.clone().addScaledVector(angle,-.148),tip,.058,body,dark)
  tube(tip,tip.clone().addScaledVector(angle,.003),.047,lens)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace(end,'if(col.r>.95)result+=power*vec3(5.14,4.89,4.03);'+end)
 const m=new T.Mesh(geo,mat);m.name='第17便019 上向きの灯具と前面'
 return m
}
export function rinnLight(meshes,light,art=false){
 const name=art?'第17便019 金箔の輪':'第17便019 ÉIRE アイルランド IRELAND'
 const src=meshes.find(m=>art?m.userData.group===103&&m.userData.label==='signs':m.userData.label==='3-13-0')
 if(!src||src.getObjectByName(name)||meshes.some(m=>m.name===name))return
 const {index,attributes:{position:p,uv}}=src.geometry,tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex||!p.array)return
 const I=index.array,ids=new Map(),pos=[],U=[],J=[],skip=[]
 for(const [a,b] of art?[[51587,51995]]:textRuns)for(let j=a*3;j<b*3;j++){
  const i=I[j]
  if(!ids.has(i)){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(!(art?x>266.89&&x<271.44&&z> -117.76&&z< -112.72&&y>-.02&&y<6.08:
          x>258.08&&x<260.62&&z> -115.38&&z< -110.89&&y>5.29&&y<7.66))return
   ids.set(i,pos.length/3);pos.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
  }
  J.push(ids.get(i))
  if(j%3===0)skip.push(j)
 }
 if(skip.length!==(art?408:1416))return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const mat=light.material(0,tex)
 mat.fragmentShader=mat.fragmentShader.replace(end,(art?coating:'result+=power*vec3(1.97,1.96,1.88)*(.43+.57*abs(dot(n,view)));')+end)
 const m=new T.Mesh(g,mat);m.name=name
 for(const j of skip)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true
 if(art)meshes.push(m)
 else{src.add(m);src.add(spots(light))}
}
