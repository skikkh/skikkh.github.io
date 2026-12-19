// ウーマンズ パビリオン。設計者の展開図と06OC95990C/Dの外周で照合した節点。
// 三角形の3本の弦は左右の折れに従って交互に表裏へ張る。壁の開口は柱ごと外す。
import * as T from './lib/three.module.min.js'
import {vert,varying,air,shade} from './light.js'
import {womenHouse} from './women-house.js'
// 赤紫の陰影が読めた南面の小割と、点群の反射を参照した北・西・上の分布。1字の各ビットは3つの三角形。
const membrane={"南":["551161312","041337302","417423370","326240450","650563340","030030152","041370060","124573020","344750170","270113100","164670000","066120000","630330000","206252142","527310062","531762020","260755402","227763660","616307332","350215670","340231252","334262142","210752630","371714062","572770020","215512020","271205750","451504010","645667340","731543170","554653530","612762052","534221232","541225552","066260672","264260012","073307370","623400511","167471012","440672050","244577250","261110100","271042623","365540343","171662414","516130030","647602550","504776212","000207072","000000000"],"北":["400070500","464741172","340045060","660033510","622543260","654460044","561631000","032200450","425466104","432024130","637664760","400240476","546614425","225247250","324210010","200000622","000000000"],"西":["170107010","655136360","135225620","070321252","000131030","662525000","240410000","564200000","035171362","460621152","141414000","374610062","106201240","252627732","113170610","134521343"]}
const overhead=["E00E08F00F15G00G10H00H14I00I09J00J15K00K13L00L09M00M08N00N15O00O10P00P11Q08","E00F00F10G00G14H00H14I00I14J00J10K00K08L00L14M00M15N00N08O00O08P00Q11","D00E00E14F00F15G00G14H00H12I00I12J00J13K00K10L00L10M00M09N00N11O00O14P08","D00D08E00E09F00F09G00G12H00H12I00I11J00J12K00K14L00L14M00M12N00N15O00O08","D00D08E00E10F00F13G00G13H00H08I00I09J00J13K00K10L00L09M00M13N00N13O09","E00F00F09G00G09H00H13I00I08J00J09K00K15L00L12M00M09N00N08O00O11","E00E15F00F12G00G12H00H11I00I08J00J12K00K09L12M00M08N00O13","E00F00F15G00G08H00H12I00I11J00J08K00K14L00L09M00M08N00","D00E00E09F00F14G00G14H00H12","D00E00"]
const V=(x,y,z)=>new T.Vector3(x,y,z)
const axis=.004955,c=Math.cos(axis),s=Math.sin(axis)
const place=(u,y,d)=>V(382.98+c*u+s*d,y-.714,30.13-s*u+c*d)
const span=1.810415,pace=Math.sqrt(3)*span*.5
const low=.124,depth=.49242
const surface=()=>varying+air+shade+`
void main(){
 vec3 eye=normalize(cameraPosition-P);
 vec3 n=normalize(toolNormal);
 if(dot(n,eye)<0.)n=-n;
 float lug=step(1.5,U.y);
 float membrane=step(.5,U.y)-lug;
 float direct=lightAt(P,n);
 float power=max(night,dusk*.71);
 float lambert=dot(sun,n);
 float diff=direct*max(0.,lambert);
 float see=abs(dot(n,eye));
 float edge=max(.003,fwidth(U.x));
 float seam=1.-smoothstep(.048-edge,.048+edge,U.x);
 float facing=pow(max(0.,dot(n,normalize(eye+sun))),42.);
 float back=membrane*(.11+.235*max(0.,-lambert));
 vec3 white=vec3(.939,.922,.883)*col;
 vec3 day=white*(vec3(.52,.584,.65)*(.86+.14*n.y)+vec3(.875,.815,.746)*diff+back);
 // 設計者写真07、08。逆光で空と重なる白い管の下面を、表と裏からの拡散光で分ける。
 vec3 lower=white*vec3(.79,.779,.751)*(.93+.07*n.y);
 day=mix(day,max(day,lower),(.85-.56*membrane)*(1.-smoothstep(.14,.51,diff)));
 day+=vec3(.68,.66,.62)*(1.-.7*membrane)*facing*direct;
 vec2 local=P.xz-vec2(382.98,30.13);
 float phase=local.x-1.16*min(0.,local.y+3.);
 float wash=.5+.5*cos(1.336*phase+.43*P.y);
 float foot=exp(-.44*max(0.,P.y));
 float openSky=smoothstep(6.8,9.2,P.y);
 float light=(.306+.264*wash+.16*max(n.y,0.)+.17*see)*(.94+.25*membrane);
 vec3 neutral=vec3(.996,.908,.87);
 vec3 warm=vec3(1.,.675,.36);
 vec3 lit=white*(mix(neutral,warm,.076+.216*foot+.11*wash)*light);
 lit+=warm*foot*wash*.18;
 lit*=1.-openSky*.12;
 lit*=vec3(1.192,1.303,1.404);
 vec3 color=mix(day,lit,power);
 float opacity=1.;
 #ifdef WOVEN
  // 縁は二重。網は解像する距離だけ見せ、斜めからは面積平均へ戻す。
  vec2 tex=warp/.0053;
  vec2 px=fwidth(tex);
  float fine=1.-smoothstep(.16,.43,max(px.x,px.y));
  vec2 wave=cos(6.2831853*tex);
  float pore=smoothstep(.02,.62,wave.x)*smoothstep(.02,.62,wave.y);
  // 面を重ねた所の透けを残す。浅い角度で糸の投影が重なる場合は不透明側へ寄せる。
  float mesh=mix(.727,.986,(1.-see)*(1.-see));
  opacity=mix(1.,mix(mesh,1.-pore*see,fine),membrane*(1.-seam));
  float fold=step(2.5,U.y);
  color*=1.+membrane*(.077*seam+.035*fine*(wave.x+wave.y))-.18*lug+.067*fold;
  // 曲げ戻した端面。フレームから遠い側へ移ると画素単位で縁に合流する。
  opacity*=1.-fold*smoothstep(6.5,14.,distance(cameraPosition,P));
 #endif
 gl_FragColor=vec4(haze(color,P),opacity);
}`
function cloth(){
 // 辺から中心へわずかに張り出す膜。三隅を接合球に寄せ、辺のケーブルとの隙間を残す。
 const g=new T.BufferGeometry()
 const p=[],st=[],idx=[]
 const points=[[.035,.035,0],[.463,.043,.012],[.93,.035,0],[.478,.478,.011],[.035,.93,0],[.043,.463,.013],[.333,.333,.048]]
 for(let i=0;i<points.length;i++){
  p.push(...points[i]);st.push(i===6?1:0,1)
  if(i<6)idx.push(i,(i+1)%6,6)
 }
 // 三隅の引き金具。膜の縁をまたがず球の中心まで差し込む。
 for(const [i,x,y] of [[0,0,0],[2,1,0],[4,0,1]]){
  const v=p.length/3,c=points[i]
  const arm=j=>c.map((q,k)=>q+.035*(points[(i+j)%6][k]-q))
  p.push(x,y,0,...arm(5),...c,...arm(1))
  st.push(0,2,0,2,0,2,0,2)
  idx.push(v,v+1,v+2,v,v+2,v+3)
 }
 // 写真07の三辺の折返し。透かしの外側は広げず、表面の縁から裏へ戻す。
 // 各隅の吊元は既設の小片を残す。連続する上側と裏側で座標を共有する。
 const v=p.length/3
 for(let i=0;i<6;i++){
  const [x,y,z]=points[i],j=v+2*i,k=v+2*((i+1)%6)
  p.push(x,y,z,x+(.333-x)*.015,y+(.333-y)*.015,z-.009)
  st.push(0,3,0,3)
  idx.push(j,j+1,k,k,j+1,k+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function frame(meshes,light){
 const rods=[],balls=[],sheets=[],seen=new Set(),pins=new Set()
 const key=a=>Math.round(a.x*1000)+','+Math.round(a.y*1000)+','+Math.round(a.z*1000)
 const up=V(0,1,0),quaternion=new T.Quaternion()
 function joint(a,r){
  const i=key(a)
  if(pins.has(i))return
  pins.add(i)
  balls.push(new T.Matrix4().makeScale(r,r,r).setPosition(a))
 }
 function bar(a,b,r=.022){
  const i=key(a),j=key(b)
  if(i===j)return
  const code=i<j?i+'/'+j:j+'/'+i
  if(seen.has(code))return
  seen.add(code)
  const vec=b.clone().sub(a),length=vec.length()
  if(length<.017)return
  const center=a.clone().addScaledVector(vec,.5)
  quaternion.setFromUnitVectors(up,vec.normalize())
  rods.push(new T.Matrix4().compose(center,quaternion,V(r,length,r)))
 }
 function sail(a,b,z){
  const first=b.clone().sub(a),last=z.clone().sub(a)
  const normal=V().crossVectors(first,last)
  if(normal.lengthSq()<.0001)return
  sheets.push(new T.Matrix4().makeBasis(first,last,normal.normalize()).setPosition(a))
 }
 function unit(a,b,z,peak,bits){
  joint(peak,.047)
  for(const v of [a,b,z]){joint(v,.083);bar(v,peak,.0145)}
  bar(a,b);bar(b,z);bar(z,a)
  if(bits&1)sail(b,z,peak)
  if(bits&2)sail(a,b,peak)
  if(bits&4)sail(z,a,peak)
 }
 function corner(n,ox,oz,angle){
  const i=(n%4+4)%4
  const x=pace*(Math.floor(n/4)*3+[0,.5,1.5,2][i])
  const z=i===1||i===2?-pace*.8660254:0
  return [ox+x*Math.cos(angle)-z*Math.sin(angle),oz+z*Math.cos(angle)+x*Math.sin(angle)]
 }
 function wall(name,start,x,z,rotation){
  const line=membrane[name]
  const side=(i,y)=>{
   const [u,d]=name==='西'&&i===0?corner(-1,-30.558,-14.292,-.0007854):corner(i+start,x,z,rotation)
   return place(u,y,d)
  }
  for(let i=0;i<line.length;i++)for(let k=1;k<10;k++){
   if(name==='南'&&i>=10&&i<=12&&k>=6)continue
   if(name==='西'&&i>=5&&i<=7&&(k>6||k===6&&i!==5))continue
   if(name==='北'&&i===16)continue
   const h=(10-k)*span*.5+low,j=i+((i+start+k+1)&1)
   const a=side(j,h),b=side(2*i+1-j,h+span*.5),q=side(2*i+1-j,h-span*.5)
   const normal=V(a.z-b.z,0,b.x-a.x).normalize()
   const tip=a.clone().add(b).add(q).multiplyScalar(1/3).addScaledVector(normal,depth)
   unit(a,b,q,tip,Number(line[i][k-1]))
  }
  for(let i=0;i<=line.length;i++){
   if(name==='南'&&(i===11||i===12)||name==='西'&&(i===6||i===7)||name==='北'&&i===17)continue
   const y=low+((i+start)&1?0:span*.5)
   const v=side(i,y)
   const bottom=v.clone();bottom.y=name==='西'||name==='北'?-.75:-.99
   bar(bottom,v,.032);joint(v,.083)
  }
  return side
 }
 const south=wall('南',-16,.612434,-.504882,-.001083)
 const north=wall('北',-1,-30.558,-14.292,-.0007854)
 const west=wall('西',-3,-30.29,-10.53,.784526)
 // 三辺の折れと建物端をつなぐ控え材
 for(let i=0;i<5;i++){
  const y=low+i*span
  bar(west(16,y),south(0,y+span*.5))
  bar(west(16,y+span),south(0,y+span*.5))
  bar(north(16,y),place(-12.34,y,-14.7))
  for(let j=1;j<=49;j+=2){
   if(i!==2)continue
   const a=south(j,y),t=a.clone()
   const spanToWall=(a.x-382.98)*s+(a.z-30.13)*c+2.54
   t.x-=s*spanToWall;t.z-=c*spanToWall
   bar(a,t,.024)
  }
 }
 // 上部の格子。庇の外に出た三角を除き、実測で線と面を別々に抽出。
 for(let j=0;j<overhead.length;j++){
  const row=overhead[j]
  for(let n=0;n<row.length;n+=3){
   const i=row.charCodeAt(n)-88,v=Number(row.slice(n+1,n+3)),h=v>>3
   const x=i*1.568+.36+j*1.109,z=-13.102+j*1.109
   const a=place(x+h*1.109,8.25,z+h*1.109)
   const b=place(x+h*1.109+1.568*(1-2*h),8.25,z+h*1.109)
   const q=place(x+(1-h)*1.109,8.25,z+(1-h)*1.109)
   const mid=a.clone().add(b).add(q).multiplyScalar(1/3);mid.y-=.408
   unit(a,b,q,mid,v&7)
   if((j+h)%2===0){a.y+=.75;b.y+=.75;joint(a,.061);joint(b,.061)}
   else {q.y+=.75;joint(q,.061)}
   bar(a,b,.017);bar(a,q,.017);bar(b,q,.017)
  }
 }
 // 外周と上部格子の取り合い。両端間を25分点で測り、反射が連続する位置。
 const connectors=[[0,0,0,-19,10,0],[1,1,0,-19,0,0],[1,1,0,-19,0,1],[1,5,0,-17,0,0],[1,5,0,-17,0,1],[1,5,0,-16,0,0],[1,5,0,-16,0,1],[1,9,0,-14,0,0],[1,9,0,-14,0,1],[1,9,0,-13,0,0],[1,9,0,-13,0,1],[1,13,0,-11,0,0],[1,13,0,-11,0,1],[1,13,0,-10,0,0],[1,13,0,-10,0,1],[2,1,0,-19,0,0],[2,1,0,-19,0,1],[2,1,0,-20,1,0],[2,2,0,-20,1,0],[2,3,0,-20,1,0],[2,3,0,-20,2,0],[2,3,0,-20,2,1],[2,4,0,-20,3,0],[2,4,1,-20,3,0],[2,5,0,-19,2,0],[2,5,0,-19,2,1],[2,5,0,-20,2,0],[2,5,0,-20,2,1],[2,5,0,-19,3,0],[2,5,0,-20,4,0],[2,5,0,-20,4,1],[2,5,0,-21,4,0],[2,5,0,-21,4,1],[2,6,0,-20,3,0],[2,6,0,-21,4,0],[2,6,0,-21,5,0],[2,6,1,-20,3,0],[2,6,1,-21,4,1],[2,7,0,-20,4,0],[2,7,0,-20,4,1],[2,7,0,-21,4,0],[2,7,0,-21,4,1],[2,7,0,-20,5,0],[2,9,0,-20,5,0],[2,9,0,-19,5,0],[2,9,0,-19,6,0],[2,9,0,-19,6,1],[2,9,0,-20,7,0],[2,10,0,-20,7,0],[2,11,0,-20,7,0],[2,11,0,-20,8,0],[2,11,0,-20,8,1],[2,12,0,-20,9,0],[2,12,1,-20,8,1],[2,12,1,-20,9,0],[2,13,0,-19,8,0],[2,13,0,-19,8,1],[2,13,0,-20,8,0],[2,13,0,-19,9,0],[2,13,0,-20,10,0],[2,13,0,-20,10,1],[2,13,1,-20,9,0],[2,14,0,-20,9,0],[2,14,1,-20,9,0],[2,15,0,-20,10,0],[2,15,0,-20,10,1]]
 for(const [wall,i,l,j,k,high] of connectors){
  const index=i+(wall===0?-16:wall===1?-1:-3)
  const node=[south,north,west][wall](i,low+span*(5-.5*((index+1)&1)-l))
  const target=place(j*1.568+.36+k*1.109,8.25+.75*high,-13.102+k*1.109)
  bar(node,target,.020)
 }
 const fragmentShader=surface()
 function emit(label,geometry,matrices,soft){
  if(!soft)geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*geometry.attributes.position.count),2))
  if(matrices===balls)geometry.setAttribute('normal',geometry.attributes.position)
  const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader,uniforms:{...light.uniforms},side:soft?T.DoubleSide:T.FrontSide})
  if(soft){
   // 斜交する三角形の2辺から実長に直した糸の座標と余因子行列を得る。
   mat.defines.WOVEN=1
   mat.vertexShader='varying vec2 warp;\n'+vert.replace(/normalL=frame\*[^;]+;/,`
    normalL=mat3(cross(frame[1],frame[2]),cross(frame[2],frame[0]),cross(frame[0],frame[1]))*normal;
    vec3 along=normalize(frame[0]);
    vec3 q=frame*position;
    warp=vec2(dot(q,along),dot(q,cross(frame[2],along)));
   `)
   mat.fragmentShader='varying vec2 warp;\n'+fragmentShader
   mat.transparent=true
   mat.forceSinglePass=true
   mat.depthWrite=false
  }
  const m=new T.InstancedMesh(geometry,mat,matrices.length)
  for(let i=0;i<matrices.length;i++)m.setMatrixAt(i,matrices[i])
  m.name='E09 '+label;m.userData.group=46
  if(soft)m.onBeforeRender=(renderer,scene,camera)=>{
   // 相対距離の判定は架構の外接直方体まで。反射や影は微細な折返しを省く。
   const p=camera.position,dx=Math.max(350-p.x,p.x-445,0),dz=Math.max(12-p.z,p.z-32,0)
   geometry.setDrawRange(0,!camera.isOrthographicCamera&&dx*dx+dz*dz<225?72:36)
  }
  geometry.addEventListener('dispose',()=>m.dispose())
  meshes.push(m)
 }
 emit('白い立体架構',new T.CylinderGeometry(1,1,1,5,1,true),rods,false)
 emit('球継手',new T.IcosahedronGeometry(1,0),balls,false)
 emit('フッ素樹脂膜',cloth(),sheets,true)
}
export function womenTrellis(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||meshes.some(m=>m.name==='E09 白い立体架構'))return
 // 46区画の他の施設の面番号と写真位置を維持し、当館の壁・屋根とその下の底だけを畳む。
 const replace=[]
 for(const mesh of meshes){
  const g=mesh.geometry,{venue,position:p}=g.attributes
  if(!venue||!g.index||mesh.isInstancedMesh)continue
  const ix=g.index.array,cut=[]
  for(let a=0;a<ix.length;a+=3){
   if(venue.getX(ix[a])!==101)continue
   let count=0
   for(let j=a;j<a+3;j++){
    const o=ix[j]
    if(venue.getX(o)===101&&p.getX(o)>=350.6&&p.getX(o)<=443.05&&p.getZ(o)>=13.4&&p.getZ(o)<=30.26)count++
   }
   if(count===3)cut.push(a)
  }
  if(cut.length)replace.push([g,cut])
 }
 if(replace.length!==2||!replace.some(([g,idx])=>g===base.geometry&&idx.length===1368)||!replace.some(([,idx])=>idx.length===356))return
 womenHouse(meshes,light)
 frame(meshes,light)
 for(const [g,cut] of replace){
  const ix=g.index.array
  for(const a of cut)ix[a+1]=ix[a+2]=ix[a]
  g.index.needsUpdate=true
 }
}
