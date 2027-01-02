// ベルギー館の屋上。会場モデルの独立した6球と2組の連結体だけを置き換える。
// 連結体はくびれを残し、単球だけを既存の両極から復元した球面で細分化する。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
export function belgiumEdge(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-40-0')
 if(!base||base.geometry.index.count!==16289*3||meshes.some(m=>m.name==='S08 屋上球体'))return
 const index=base.geometry.index.array,p=base.geometry.attributes.position
 const pos=[],faces=[],mapped=new Map(),gore=[]
 // 縫い目の軸。連結した2球は2球を結ぶ向き、1つの球は縦。軸に直交する2方向と、端の丸い当て布を数えるための軸方向の値を頂点に持たせる。
 const pairs={15553:[[-264.83,15.65,-103.47],[-265.79,15.65,-99.52]],5195:[[-251.87,15.65,-104.95],[-253.45,15.65,-102.11]]}
 function vertex(x,y,z){
  const key=x+','+y+','+z
  if(!mapped.has(key)){mapped.set(key,pos.length/3);pos.push(x,y,z);gore.push(...frame(x,y,z))}
  return mapped.get(key)
 }
 let frame
 const parts=[[15553,736],[5195,736],[7831,224],[13341,224],[10877,224],[4323,224],[10105,224],[8967,224]]
 for(const [id,n]of parts){
  const list=index.subarray(id*3,(id+n)*3)
  let lo=list[0],hi=lo
  for(const i of list){
   if(p.getY(i)<12.48||p.getY(i)>17.76||p.getX(i)<-270||p.getX(i)>-242)return
   if(p.getY(i)<p.getY(lo))lo=i
   if(p.getY(i)>p.getY(hi))hi=i
  }
  const cx=(p.getX(lo)+p.getX(hi))*.5,cy=(p.getY(lo)+p.getY(hi))*.5,cz=(p.getZ(lo)+p.getZ(hi))*.5
  const radius=(p.getY(hi)-p.getY(lo))*.5
  const two=pairs[id]
  if(two){
   const [a,b]=two,l=Math.hypot(b[0]-a[0],b[2]-a[2]),s=(b[0]-a[0])/l,t=(b[2]-a[2])/l
   frame=(x,y,z)=>[(x-a[0])*t-(z-a[2])*s,y-a[1],((x-a[0])*s+(z-a[2])*t-l*.5)/l*2]
  }else frame=(x,y,z)=>[x-cx,z-cz,(y-cy)/radius*1.4]
  const point=i=>vertex(p.getX(i),p.getY(i),p.getZ(i))
  function mid(i,j){
   const x=(p.getX(i)+p.getX(j))*.5-cx,y=(p.getY(i)+p.getY(j))*.5-cy,z=(p.getZ(i)+p.getZ(j))*.5-cz
   const f=radius/Math.hypot(x,y,z)
   return vertex(cx+f*x,cy+f*y,cz+f*z)
  }
  for(let k=0;k<list.length;k+=3){
   const i=list[k],j=list[k+1],l=list[k+2],a=point(i),b=point(j),c=point(l)
   if(n===736){faces.push(a,b,c);continue}
   const ab=mid(i,j),bc=mid(j,l),ca=mid(l,i)
   faces.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(faces);geo.computeVertexNormals()
 geo.setAttribute('gore',new T.Float32BufferAttribute(gore,3))
 const mat=new T.ShaderMaterial({vertexShader:vert.replace('void main(){','attribute vec3 gore;\nvarying vec3 seamAt;\nvoid main(){\n seamAt=gore;'),uniforms:{...light.uniforms},fragmentShader:varying+air+`
 uniform float captureFloor;
 varying vec3 seamAt;
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
  float lightSide=sat(.5+.5*dot(sun,n));
  float edge=1.-sat(dot(v,n));
  // 空気で張った白いつやのある膜。16枚の布の縫い目と、端の丸い当て布。
  float around=length(seamAt.xy),turn=atan(seamAt.y,seamAt.x)*2.5464791,wide=length(fwidth(P))*.6;
  float gap=(.5-abs(fract(turn)-.5))*.3926991*around;
  float line=(1.-smoothstep(.005,.005+wide,gap))*step(.36,around);
  line=max(line,(1.-smoothstep(.007,.007+wide,abs(around-.37)))*step(1.,abs(seamAt.z)));
  line*=min(1.,.012/(.006+wide));
  vec3 day=vec3(.955,.965,.955)*(.66+.10*n.y+.27*lightSide);
  vec3 ray=reflect(-v,n);
  day=mix(day,atmosphere(vec3(ray.x,abs(ray.y)+.02,ray.z)),.03+.30*edge*edge*edge);
  day+=vec3(1.,.97,.90)*.42*pow(sat(dot(ray,sun)),90.)*(1.-max(night,dusk));
  vec3 white=vec3(.881,.935,.969)*(.99-.088*edge*edge+.023*n.y);
  gl_FragColor=vec4(haze(mix(day,white,max(night,after))*(1.-.24*line),P),1.);
 }`})
 for(const [id,n]of parts)for(let k=id*3;k<(id+n)*3;k+=3)index[k+1]=index[k+2]=index[k]
 base.geometry.index.needsUpdate=true
 const item=new T.Mesh(geo,mat);item.name='S08 屋上球体';item.userData.group=40
 meshes.push(item)
 fascia(meshes,light,base,p,index)
}

// 正面の実在の切文字から、背後の光が当たる部分だけを求める。書体の代替や文字面の重複なし。
function fascia(meshes,light,base,p,index){
 const mat=base.material
 const anchor='if(mapped)base=texture2D(tex,U).rgb;'
 const finish='if(any(isnan(result))'
 if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(anchor)||!mat.fragmentShader.includes(finish))return
 const x=-269.65168,z=-109.10539,s=-.95809329,c=-.28645636
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#000';ctx.fillRect(0,0,1024,256)
 ctx.fillStyle='#fff';ctx.beginPath()
 let count=0
 const depth=i=>s*(p.getX(i)-x)+c*(p.getZ(i)-z)
 for(let j=0;j<index.length;j+=3){
   const a=index[j]
   if(p.getY(a)<8.43||p.getY(a)>9.58||depth(a)<.048||depth(a)>.052)continue
   const u=c*(p.getX(a)-x)-s*(p.getZ(a)-z)
   if(u<13.42||u>18.78)continue
   const b=index[j+1],d=index[j+2]
   if(depth(b)<.048||depth(d)<.048||depth(b)>.052||depth(d)>.052)continue
   for(let k=0;k<3;k++){
     const i=index[j+k]
     const h=180*(c*(p.getX(i)-x)-s*(p.getZ(i)-z)-16.096)+512
     const v=128-180*(p.getY(i)-9)
     if(k===0)ctx.moveTo(h,v);else ctx.lineTo(h,v)
   }
   ctx.closePath()
   count++
 }
 if(count!==1164)return
 ctx.fill()
 const mask=new T.CanvasTexture(canvas)
 mask.minFilter=T.LinearMipmapLinearFilter
 mat.uniforms.belgianType={value:mask}
 mat.addEventListener('dispose',()=>mask.dispose())
 mat.fragmentShader='uniform sampler2D belgianType;\n'+mat.fragmentShader.replace(anchor,anchor+`
    if(building==30.&&P.y>3.19&&P.y<11.24){
      vec2 r=P.xz-vec2(-269.65168,-109.10539);
      float u=dot(r,vec2(-.28645636,.95809329));
      float d=dot(r,vec2(-.95809329,-.28645636));
      if(abs(d)<.003&&u>= -8.369&&u<19.614){
        // 実施設計者写真4と10。目地間隔は館名の横幅から。遠方と斜めは線を弱める。
        float gap=abs(fract((u-16.739)/.628+.5)-.5)*.628;
        float aa=max(.002,fwidth(u)*.54);
        float line=(1.-smoothstep(.003,.005+aa,gap))*.008/(.008+aa);
        float y=9.994+clamp(u+8.369,0.,25.108)*.04886;
        base*=1.-.22*line;
        base*=.79+.21*smoothstep(.02,.131,y-P.y);
      }
    }
 `).replace(finish,`
  if(building==30.&&P.y>8.29&&P.y<9.71){
    vec2 r=P.xz-vec2(-269.65168,-109.10539);
    float u=dot(r,vec2(-.28645636,.95809329));
    float d=dot(r,vec2(-.95809329,-.28645636));
    if(u>13.26&&u<18.93){
      if(d>.003&&d<.052){
        // 黒い正面と、壁に向けて白く光る小口。既設の投影色は壁で保つ。
        float front=abs(dot(n.xz,vec2(-.958093,-.286456)));
        result=mix(vec3(.074,.078,.091),vec3(.016,.019,.027),front);
        result+=night*vec3(.412,.44,.474)*(1.-front)*smoothstep(0.,.045,.05-d);
      }else if(abs(d)<.003){
        vec2 st=(vec2(u,P.y)-vec2(16.096,9.))*vec2(.17578125,.703125)+.5;
        float a=textureLod(belgianType,st,2.9).r;
        float b=textureLod(belgianType,st,3.9).r;
        float fade=1.-smoothstep(35.,89.,dist);
        result*=1.-.34*a*fade;
        result+=vec3(.949,1.,1.078)*(2.27*a+1.245*b)*max(night,after)*fade;
      }
    }
  }
  `+finish)
 // 斜めの笠木の後方から立ち上がる上端材。湾曲部は終点が写らないため直線の範囲に限定。
 const geo=new T.BoxGeometry(),bars=[]
 const rail=(a,b)=>{for(let u=a;u<b-.1;u+=1.005)bars.push([u,0,.032,.251,.032]);bars.push([(a+b)/2,.141,b-a,.036,.044])}
 rail(-8.36,16.739);rail(16.739,19.59)
 const m=new T.InstancedMesh(geo,light.material(10,null,[.791,.799,.818]),bars.length)
 const o=new T.Object3D()
 bars.forEach(([u,y,l,h,w],i)=>{
   const t=u<16.739&&l>1?.04886:0
   const roof=9.994+Math.max(0,Math.min(25.108,u+8.369))*.04886
   o.position.set(x+c*u-s*.145,roof+y+.121,z-s*u-c*.145)
   o.rotation.set(0,Math.atan2(s,c),Math.atan(t),'YXZ')
   o.scale.set(l*Math.hypot(t,1),h,w);o.updateMatrix();m.setMatrixAt(i,o.matrix)
 })
 m.name='S08 外壁上端の細い手すり';m.userData.group=40
 m.computeBoundingSphere();meshes.push(m)
}
