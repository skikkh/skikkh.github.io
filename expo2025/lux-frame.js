// C02の前面で、規格型枠の重ね継ぎ、見切り、既存の立体館名を除く足元の線灯を個別に取り出す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
const place=(x,y,z)=>[192.891+.86015*x+.51004*z,y,-201.804+.51004*x-.86015*z]
export function luxFrame(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-11-0')
 if(!src||src.geometry.index.count!==7097*3)return
 const g=src.geometry,a=g.index.array,p=g.attributes.position
 const pos=[],uv=[],idx=[],removed=[]
 function quad(id,l,r,s,t){
  const k=pos.length/3
  for(const q of [l,r,s,t]){pos.push(...q);uv.push(id,0)}
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 for(const [face,x,z,w,n,east,foot,count=2] of [
  [5990,14.683,9.079,6.374,6,0,1],[6078,8.309,7.275,3.901,4,0,1],
  [5936,4.407,11.929,5.451,5,0,1],[5903,17.371,-10.972,10.882,7,1,1],
  [6023,14.683,4.472,4.607,6,1,1,3],[6028,16.465,-.09,4.562,5,1,1],
  [6052,8.309,9.079,4.607,6,-1,1,4],
  [5965,16.465,4.472,1.782,5,0,0]
 ]){
  const at=(u,y,d)=>east?place(x+d*east,y,z+u*east):place(x-u,y,z+d)
  const b=at(0,0,0)
  for(let j=face*3;j<face*3+count*3;j++){
   const k=a[j],dx=p.getX(k)-b[0],dz=p.getZ(k)-b[2]
   if(Math.abs(east?.86015*dx+.51004*dz:.51004*dx-.86015*dz)>.008)return
  }
  for(let j=0;j<count;j++)removed.push((face+j)*3)
  function segment(kind,l,r,lo,hi,out,depth){
   if(face===6052&&hi<=3.73){if(l>=1.804)return;r=Math.min(1.804,r)}
   const q=(u,h,d)=>at(u,h,d)
   const R=[q(l,lo,out),q(r,lo,out),q(r,hi,out),q(l,hi,out)]
   quad(kind,...R)
   if(!depth)return
   const B=[q(l,lo,out-depth),q(r,lo,out-depth),q(r,hi,out-depth),q(l,hi,out-depth)]
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(1,R[j],R[k],B[k],B[j])}
  }
  const top=[0,0,0,0,3.717,4.63,5.52,6.411][n],step=(top-.135)/n
  segment(1,0,w,-.025,.135,0,0)
  if(foot)segment(2,.016,w-.016,.082,.148,.032,.034)
  for(let row=0;row<n;row++){
   const lo=.135+row*step,hi=lo+step
   // 元立面の赤線・青線の組が各段で半枚ずれる。
   const origin=(n-1-row)%2?.39:1.292
   const joints=[0]
   for(let u=origin-.20;u<w-.02;u+=1.79)joints.push(u)
   joints.push(w)
   for(let j=1;j<joints.length;j++){
    const l=joints[j-1],r=joints[j],f=(j%2)*.011
    segment(0,l,r,lo,hi,f,.016)
    for(const [k,u]of [[3,l+.2],[4,l+.57]]){
     if(u+.025>=r||j===1)continue
     segment(k,u-.024,u+.024,lo+.045,hi-.044,f+.003,0)
    }
   }
   segment(1,0,w,hi-.043,hi+.006,.048,.05)
   for(let u=.2;u<w-.048;u+=.895)segment(1,u-.036,u+.036,hi-.066,hi+.018,.067,.019)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:light.uniforms,side:T.DoubleSide,vertexShader:vert,fragmentShader:varying+air+`
 uniform float captureFloor;
 void main(){
  if(P.y<captureFloor)discard;
  float on=max(night,smoothstep(.15,.8,after));
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  vec3 color=vec3(.415,.481,.55);
  if(U.x>.5)color=vec3(.178,.193,.221);
  if(U.x>2.5)color=U.x<3.5?vec3(.589,.317,.329):vec3(.317,.457,.603);

  color*=.72+.36*max(0.,dot(n,sun))+.09*pow(1.-abs(dot(n,v)),3.);
  color=mix(color,color*vec3(.195,.197,.284)+vec3(.093,.064,.021)*exp(-3.3*P.y),on);
  if(U.x>1.5&&U.x<2.5)color=mix(vec3(.48,.45,.39),vec3(2.7,2.26,1.52),on);
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const m=new T.Mesh(geo,mat)
 m.userData.group=11;m.name='C02 外壁'
 for(const j of removed)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true;meshes.push(m)
}

// 既存の膜だけを分離。WyuyGVx_cTA の20.76秒に見える青い状態を固定して使う。
export function luxRoof(ring,light){
 const src=ring.find(m=>m.userData.group===101&&m.userData.label==='signs')
 if(!src||src.geometry.index.count!==46251*3)return
 const g=src.geometry,p=g.attributes.position,a=g.index.array
 const idx=[],removed=[]
 const at=k=>new T.Vector3().fromBufferAttribute(p,a[k])
 for(let f=26219;f<=37902;f++){
  const j=f*3,l=at(j),r=at(j+1),t=at(j+2)
  if(Math.min(l.y,r.y,t.y)<5)continue
  if(l.x<174||l.x>215||l.z< -211||l.z> -164)return
  const n=r.sub(l).cross(t.sub(l))
  if(n.lengthSq()<.0004||Math.abs(n.normalize().y)<=.35)continue
  idx.push(a[j],a[j+1],a[j+2]);removed.push(j)
 }
 if(removed.length<8700||removed.length>8750)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',p);geo.setAttribute('uv',g.attributes.uv);geo.setIndex(idx)
 const mat=light.material(0,src.material.uniforms.tex.value)
 const marker='gl_FragColor=vec4(clamp(haze(result,P)'
 if(!mat.fragmentShader.includes(marker))return
 mat.fragmentShader=mat.fragmentShader.replace(marker,`
  vec3 tilt=normalize(cross(dFdx(P),dFdy(P)));
  float spread=.57+.29*abs(tilt.y)+.12*smoothstep(7.,11.6,P.y);
  result=mix(result,vec3(.094,.182,.815)*spread+result*.17,max(night,smoothstep(.15,.8,after)));
  `+marker)
 const m=new T.Mesh(geo,mat);m.name='C02 屋根膜'
 for(const j of removed)a[j+1]=a[j+2]=a[j]
 g.index.needsUpdate=true;ring.push(m)
}
