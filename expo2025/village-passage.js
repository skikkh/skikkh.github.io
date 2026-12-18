// 台帳153、24-11。中庭南の通り抜け。外周の蛇籠は既存の膜の裾24辺に合わせ、内側にも見込みを取る。
import * as T from './lib/three.module.min.js'
const x0=-615.29812,z0=-626.68567,s=-.945444,c=-.325918
const stock=new WeakMap()
function local(x,z){
 return [(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
}
// 元の歩行輪郭に閉じられた開口内だけ床高を返す。壁面・端柱側は通さない。
export function villagePassageLevel(x,z){
 if(x< -621.99||x> -609||z< -632.18||z> -621)return
 const [u,d]=local(x,z)
 // 中庭床の実測木床の層と同じ高さ。左右は柱、奥は他の建物の判定を維持。
 if(Math.abs(u)<1.51&&Math.abs(d)<5.9)return 0
}
export function villagePassageBlocked(x,z){
 if(x< -621.99||x> -609||z< -632.18||z> -621)return false
 const [u,d]=local(x,z),r=u*u/12.194+d*d/12.733
 return Math.abs(u)>=1.51&&r>.525&&r<1.199
}
// 竣工時の開放した写真と区別し、公式258-3の入口側だけに半透明の二つの垂れを置く。
function entranceSheets(light){
 const p=[],col=[],i=[]
 for(const sign of [-1,1]){
  const start=p.length/3
  for(let j=0;j<=48;j++){
   const t=j/48,u=1.864*t
   const elevation=2.979-Math.max(0,u-.94)*1.064
   const wave=.016*Math.sin(j*1.13)+.016*Math.cos(j*.53+sign)
   const d=3.312-.224*u*u
   for(let k=0;k<4;k++){
    const q=k/3,w=u+(.054+.027*(1-q))*Math.pow(1-t,2)
    const v=d+wave*(2-q)-.022+.06*Math.sin(q*3.14)
    const h=.022+(elevation-.022)*q
    p.push(x0+c*w*sign+s*v,h,z0+c*v-s*w*sign)
    const shade=.25+.25*q+.103*Math.cos(j*.47+2*q)+.119*Math.sin(j*1.16+sign)
      +.27*Math.pow(.5+.5*Math.cos(j*.926+q*2+sign),6)+(k===3?.32:0)
      +(j%12===0?.12:0)
    col.push(.831*shade,.906*shade,shade)
    if(k&&j){
     const a=start+j*4+k
     i.push(a-5,a-4,a,a-5,a,a-1)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(i);g.computeVertexNormals()
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.474,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const m=new T.Mesh(g,mat)
 m.name='中庭入口の透ける垂れ'
 m.onBeforeRender=()=>mat.color.setScalar(.786-.627*light.uniforms.night.value)
 return m
}
function wall(light,edge,ground){
 const pos=[],col=[],uv=[],ix=[]
 function quad(a,b,e,f,color,z=0,w=1){
  const j=pos.length/3
  for(const [p,l] of [[a,z],[b,w],[e,w],[f,z]]){
   pos.push(x0+c*p[0]+s*p[2],p[1],z0+c*p[2]-s*p[0])
   uv.push(l,p[1]);col.push(...color)
  }
  ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 const steel=[.295,.294,.282],rim=[.565,.568,.561],rock=[.305,.307,.346]
 function rail(a,b,t,k=steel){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  if(v.lengthSq()<.000001)return
  const n=Math.abs(v.y)>.9*v.length()?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
  const one=v.clone().cross(n).setLength(t*.5),two=one.clone().cross(v).setLength(t*.5)
  function ring(x){return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>new T.Vector3(...x).addScaledVector(one,i).addScaledVector(two,j).toArray())}
  const A=ring(a),B=ring(b)
  for(let j=0;j<4;j++){const i=(j+1)%4;quad(A[j],A[i],B[i],B[j],k,-1,-1)}
  quad(...A,k,-1,-1);quad(...B,k,-1,-1)
 }
 const outside=(p,h,f=1)=>[p[0]*1.005*f,h,p[2]*.822*f]
 const top=p=>Math.min(p[1]-.083,3.81+.061*p[2])
 const soffit=p=>Math.abs(p[0])<1.09?3.01:Math.abs(p[0])<1.66?2.68:2.023
 let z=0
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length]
  // 前は4面、奥は6面。出隅の下から上に続く筋を途中で切らない。
  const opening=i<=5||i>=13&&i<=16
  const L=opening?soffit(a):-.044,H=opening?soffit(b):-.044
  const A=top(a),B=top(b)
  const w=z+Math.hypot(a[0]-b[0],a[2]-b[2])*.93
  const p=outside(a,L),q=outside(b,H),r=outside(b,B),u=outside(a,A)
  const P=outside(a,L,.884),Q=outside(b,H,.884),R=outside(b,B,.884),U=outside(a,A,.884)
  quad(p,q,r,u,rock,z,w);quad(P,Q,R,U,rock,z,w)
  quad(u,r,R,U,rock,z,w)
  if(opening){
   quad(p,q,Q,P,rock,z,w)
   rail(p,q,.042);rail(P,Q,.042);rail(p,P,.039)
  }
  if(i===0||i===5||i===13||i===16){
   const j=i===0||i===13?a:b
   const l=outside(j,-.044),h=outside(j,soffit(j)),v=outside(j,soffit(j),.884),k=outside(j,-.044,.884)
   quad(l,k,v,h,rock,z,z+.38)
   rail(l,h,.045);rail(k,v,.045)
  }
  rail(u,r,.035);rail(U,R,.035);rail(p,u,.027);rail(P,U,.027)
  // 弓形の壁上部から屋根側への細い支持材。白い縁は実測モデルの屋根に沿わせる。
  rail(a,b,.04,rim)
  if((i&1)===0&&a[1]>A+.09)rail(u,a,.037,rim)
  z=w
 }
 // KOMPAS 図6・13・40。右内側の縦材の付いた二面と、頭上に見える下向きの小さな光点。
 const louver=[.388,.352,.306]
 for(const [x,z,turn] of [[2.78,-.79,.31],[2.65,1.26,-.43]]){
   const at=(u,y,r=0)=>[x+Math.sin(turn)*u-r,y,z+Math.cos(turn)*u]
   const w=.42
   quad(at(-w,.21),at(w,.21),at(w,2.66),at(-w,2.66),steel,-1,-1)
   for(let i=0;i<10;i++){
     const u=(i+.5)*.084-w
     rail(at(u,.22,.025),at(u,2.65,.025),.038,louver)
   }
   for(const u of [-w,w])rail(at(u,.21),at(u,2.66),.042,rim)
   for(const y of [.21,2.66])rail(at(-w,y),at(w,y),.042,rim)
 }
 for(const [x,y,z]of [[.84,2.97,3.42],[1.31,2.73,-3.12]]){
   rail([x,y-.035,z],[x,y+.052,z],.102,steel)
   rail([x,y-.048,z],[x,y-.032,z],.086,[1,.93,.82])
 }
 // 正面の縁の小さな下向き灯。数と点灯の様子はKOMPASの竣工夕景40を参照。
 for(let i=13;i<=16;i++){
   const a=edge[i],b=edge[i+1]
   for(const f of [.2,.5,.8]){
    const mix=k=>a[k]+(b[k]-a[k])*f
    const v=outside([mix(0),0,mix(2)],soffit(a)+(soffit(b)-soffit(a))*f,.944)
    rail([v[0],v[1]-.033,v[2]],[v[0],v[1]+.013,v[2]],.045,[.988,.882,.742])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 // 石と溶接網。粒ごとの位置は合成。遠景では面積平均になじませて細線の反復を抑える。
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  vec2 wireUV=U*vec2(8.33,8.33),fw=max(fwidth(wireUV),vec2(.001));
  vec2 lattice=abs(fract(wireUV+.5)-.5);
  vec2 wires=mix(clamp((.032-lattice)/fw+.5,0.,1.)*min(vec2(1.),.064/fw),vec2(.064),smoothstep(.1,.31,fw));
  if(U.x>=0.&&distance(P,cameraPosition)<34.){
   vec2 grit=wireUV*vec2(1.06,1.26);
   vec2 cell=floor(grit),sub=fract(grit);
   float first=4.,second=4.,tone=.5;
   for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 off=vec2(float(x),float(y));
    vec2 h=fract((cell+off)*vec2(.1273,.1735));
    h+=dot(h,h.yx+19.173);
    h=fract(vec2(h.x*h.y,(h.x+h.y)*h.x));
    vec2 delta=off+.1+.8*h-sub;
    float d=dot(delta,delta);
    if(d<first){second=first;first=d;tone=h.y;}
    else second=min(second,d);
   }
   float face=smoothstep(.003,.173,second-first);
   float rough=mix((.54+face*.46)*(.71+.52*tone)*(1.091-.45*first),.88,smoothstep(.048,.27,max(fw.x,fw.y)));
   result*=mix(rough*.724,1.,smoothstep(23.,33.,distance(P,cameraPosition)));
   result=mix(result,vec3(.37,.39,.415)*mix(.91,.271,power),.74*max(wires.x,wires.y));
  }
  vec2 passage=P.xz-vec2(-615.29812,-626.68567);
  float outside=dot(passage,vec2(-.945444,-.325918));
  float sideways=dot(passage,vec2(-.325918,.945444));
  float pool=exp(-.26*(outside-2.6)*(outside-2.6));
  float radial=length(vec2(sideways,outside*.91));
  float inner=1.-smoothstep(2.94,3.25,radial);
  float spot=exp(-1.34*(outside-2.03)*(outside-2.03))+exp(-1.42*(outside+.35)*(outside+.35));
  float roof=smoothstep(3.23,4.3,P.y);
  result+=power*vec3(.447,.276,.112)*(.164*pool+inner*(.25+.94*spot)*(.45+.55*smoothstep(0.,2.85,P.y))+.52*pool*roof);
  if(col.r>.96&&U.x<0.)result+=power*vec3(3.16,2.09,1.28);
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,mat);mesh.name='第17便153 中庭入口の二つの開口と蛇籠'
 // 開口内の反射だけを地表高に沿わせる。既設地形は参照のみ。
 mesh.add(entranceSheets(light))
 const g2=new T.PlaneGeometry(6.7,9.7,12,18).rotateX(-Math.PI/2)
 const p=g2.attributes.position
 for(let i=0;i<p.count;i++){
   const u=p.getX(i),d=p.getZ(i),x=x0+c*u+s*d,z=z0+c*d-s*u
   const y=ground(x,z)
   if(!Number.isFinite(y)||Math.abs(y)>.24)return mesh
   p.setXYZ(i,x,y+.009,z)
 }
 const {night,after,captureFloor,grain}=light.uniforms
 const spill=new T.ShaderMaterial({
   uniforms:{night,after,captureFloor,grain},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
    varying vec2 m,road;
    void main(){
     vec4 v=modelMatrix*vec4(position,1.);
     m=(uv-.5)*vec2(6.7,-9.7);
     road=v.xz;
     gl_Position=projectionMatrix*viewMatrix*v;
    }`,
   fragmentShader:`
    varying vec2 m,road;
    uniform float night,after,captureFloor;
    uniform sampler2D grain;
    void main(){
     if(captureFloor>.002)discard;
     float strength=max(night,smoothstep(.2,.8,after))*(1.-smoothstep(16.,37.,distance(road,cameraPosition.xz)));
     float radial=length(vec2(m.x,m.y*.904));
     float amount=max(1.-smoothstep(1.5,2.91,radial),(1.-smoothstep(1.12,2.02,abs(m.x)))*(1.-smoothstep(3.21,4.74,abs(m.y))));
     float pool=.39+.68*exp(-.154*(m.y-2.)*(m.y-2.));
     gl_FragColor=vec4(vec3(.64,.496,.286)*strength*pool*amount*(.85+.14*texture2D(grain,road*1.5).r),1.);
    }`})
 const groundGlow=new T.Mesh(g2,spill)
 groundGlow.name='第17便153 内側の足元の暖色反射'
 groundGlow.renderOrder=-8
 mesh.add(groundGlow)
 return mesh
}
export function villagePassage(meshes,light,ground){
 const m=meshes.find(a=>a.userData.label==='3-24-0')
 if(!m||m.getObjectByName('第17便153 中庭入口の二つの開口と蛇籠'))return
 const mat=m.material
 if(!mat.userData.passageRim){
   mat.userData.passageRim=true
   mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   if(P.y>3.37&&P.y<5.61&&abs(P.x+615.29812)<4.5&&abs(P.z+626.68567)<4.5){
     vec2 edge=P.xz-vec2(-615.29812,-626.68567);
     float aim=dot(edge,vec2(-.945444,-.325918));
     float arc=length(vec2(dot(edge,vec2(-.325918,.945444)),.86*aim));
     result+=power*(1.-smoothstep(.035,.57,n.y))*vec3(.46,.29,.114)*(1.-smoothstep(3.16,4.08,arc))*(.26+.66*smoothstep(1.,3.8,aim));
   }
   if(any(isnan(result))`)
   mat.needsUpdate=true
 }
 const g=m.geometry,P=g.attributes.position,I=g.index.array
 const edge=[]
 for(let i=306;i<354;i+=2){
  const j=I[3*i],y=P.getY(j),[u,d]=local(P.getX(j),P.getZ(j))
  if(!(y>3.4&&y<5.56&&Math.hypot(u,d)<4.65&&Math.hypot(u,d)>3.1))return
  edge.push([u,y,d])
 }
 if(!stock.has(light))stock.set(light,wall(light,edge,ground))
 for(let j=3*306;j<3*354;j+=3)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 m.add(stock.get(light))
}
