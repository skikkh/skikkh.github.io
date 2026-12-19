// 11-5 金色の門の両側。案内所と右扉の既設枠はそのまま使う。
// 11-2既設の切り出しと元の門上彫刻は維持。展示・人物・細かい絵柄は描き加えない。
import * as T from './lib/three.module.min.js'
import {edgeFrames} from './edge-frames.js'
export function valleyGate(meshes,light){
 const pose=[242.881176,-170.930697,.808352672,-.588698529]
 const wood=[.262,.177,.137],dark=[.129,.092,.071],glass=[.223,.204,.196],gold=[.723,.51,.193]

 const base=meshes.find(m=>m.userData.label==='3-11-0')
 const run=base?.getObjectByName('外装130')
 const rest=run?.children.find(m=>m.material===base.material&&!m.geometry.index)
 if(!rest||meshes.some(m=>m.name==='第16便130 中庭の対の窓と金門'))return
 // window-runsが置換した煉瓦面は実行時の外装130から取得する。
 const [x0,z0,s,c]=pose
 const sc=Math.sin(run.rotation.y),cc=Math.cos(run.rotation.y)
 function local(a,b){
   const x=run.position.x+cc*a+sc*b-x0,z=run.position.z-sc*a+cc*b-z0
   return [x*c-z*s,x*s+z*c]
 }
 const gate=[x0+.0481*s,z0+.0481*c,s,c]
 const faces=[{pose:gate,runs:[[318,319]],range:[6.629,8.027,.164,2.177],depth:.96,glass:[.118,.079,.052],ribs(strip){
    for(const l of [0,11.039]){
      const b=4.569,r=l+3.618,h=5.921
      strip(l,r,b,h,glass,-.131,-.147)
      for(const x of [l,r-.085,l+1.165,l+2.363])strip(x,x+.085,b,h,wood,-.022,-.133)
      for(const y of [b,h-.064])strip(l+.085,r-.085,y,y+.064,dark,-.03,-.133)
    }
    strip(.178,3.505,2.485,2.782,[.053,.084,.231],.091,-.054)
    for(const [l,r]of [[6.629,6.697],[7.96,8.028]])strip(l,r,.164,2.177,gold,.018,-.669)
    for(const [l,r]of [[6.629,6.697],[7.96,8.028]])strip(l,r,.164,2.177,dark,-.669,-.962)
    strip(6.629,8.027,.155,.177,[.481,.392,.294],.025,-.96)
    strip(6.629,8.027,2.15,2.177,wood,.012,-.96)
    for(const x of [6.721,7.869])strip(x,x+.089,.18,2.15,wood,-.87,-.963)
    strip(6.72,7.96,2.065,2.15,wood,-.87,-.963)
 }}]
 const start=meshes.length
 edgeFrames(meshes,light,'3-11-0','第16便130 中庭の対の窓と金門',11,faces)
 if(start===meshes.length)return

 if(!rest.userData.cut130){
  const g=rest.geometry
  const p=g.attributes.position
  const attrs=Object.entries(g.attributes),more=attrs.map(()=>[])
  function point(i){
   const [x,d]=local(p.getX(i),p.getZ(i))
   return [x,p.getY(i),d,...attrs.flatMap(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))]
  }
 function slice(p,axis,val,sign){
   const arr=[]
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],f=(a[axis]-val)*sign,h=(b[axis]-val)*sign
    if(f>=0)arr.push(a)
    if(f*h<0)arr.push(a.map((k,i)=>k+(b[i]-k)*f/(f-h)))
   }
   return arr
 }

  function keep(poly){
   for(let i=2;i<poly.length;i++)for(const v of [poly[0],poly[i-1],poly[i]]){
     let k=3
     attrs.forEach(([,a],j)=>{for(let l=0;l<a.itemSize;l++)more[j].push(v[k++])})
   }
  }
  const openings=[[6.629,8.027,.164,2.177],[0,3.618,4.569,5.921],[11.039,14.657,4.569,5.921]]
  for(let i=0;i<p.count;i+=3){
    let poly=[point(i),point(i+1),point(i+2)]
    for(const [a,b,l,h] of openings){
     if(poly.every(v=>v[0]<=a)||poly.every(v=>v[0]>=b)||poly.every(v=>v[1]<=l)||poly.every(v=>v[1]>=h))continue
     for(const [k,d,sign]of [[0,a,1],[0,b,-1],[1,l,1],[1,h,-1]]){
       keep(slice(poly,k,d,-sign));poly=slice(poly,k,d,sign)
       if(poly.length<3)break
     }
     // 4辺の外側は保存済み。窓・入口の内側はここで捨てる。
     poly=[];break
    }
    keep(poly)
  }
  attrs.forEach(([key,a],i)=>g.setAttribute(key,new T.BufferAttribute(new a.array.constructor(more[i]),a.itemSize,a.normalized)))
  g.computeBoundingSphere()
  rest.userData.cut130=true
 }
 const mat=meshes[start].material
 // 短い距離でだけ案内所の文字を解像させる。
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=80
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='54px serif';ctx.fillText('INFORMATION CENTER',384,42,726)
 mat.uniforms.courtTitle={value:new T.CanvasTexture(canvas)}
 mat.fragmentShader='uniform sampler2D courtTitle;\n'+mat.fragmentShader.replace('if(any(isnan(result))',`
  vec2 ct=vec2(dot(P.xz-vec2(242.881176,-170.930697),vec2(-.588698529,-.808352672)),P.y);
  // 図3。上部の窓は枠内に埋めた板ポリゴン。ガラス表面だけに反射を付ける。
  float paneDepth=dot(P.xz-vec2(242.881176,-170.930697),vec2(.808352672,-.588698529));
  if(P.y>4.569&&P.y<5.921&&abs(paneDepth+.0829)<.003&&abs(n.y)<.12){
   vec3 ray=reflect(-view,n);
   vec3 env=mix(vec3(.136,.109,.093),atmosphere(ray),smoothstep(-.13,.27,ray.y));
   result=mix(result,env*mix(.72,.154,power),.15+.41*pow(1.-sat(abs(dot(view,n))),4.));
  }
  if(U.x<.5&&ct.x>.18&&ct.x<3.505&&P.y>2.49&&P.y<2.78){
    float printed=texture2D(courtTitle,(ct-vec2(.178,2.485))/vec2(3.327,.297)).a;
    result=mix(result,vec3(.693,.601,.382)*mix(1.,.265,power),printed*(1.-smoothstep(12.,24.,distance(P,cameraPosition))));
  }
  if(any(isnan(result))`)
}
