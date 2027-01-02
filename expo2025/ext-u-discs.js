// U10 シンガポール館（76-0）の赤い球の近景。球の地にはぼやけた写真が貼られ、重なり合う赤い円盤の縁は西側の一部（2,512枚、所々が抜ける）にしか無かった。
// 写真の代わりに一定の赤を敷き、円盤の縁を、既存の割り付け（段の高さ1/35.8ラジアン、赤道で209枚）のまま球の全部へ並べ直す。
// 円盤の形と材質は facade-lamps.js の「第14便 091 円盤の重なり」をそのまま使う。西向きの「SG」の印（直径2.7m）には置かない。
import * as T from './lib/three.module.min.js'
const O=[-288.131,7.705,-5.126],ROW=35.8,read='if(mapped)base=texture2D(tex,U).rgb;'
export function singaporeDiscs(meshes){
 const m=meshes.find(o=>o.userData.label==='3-76-0'),old=meshes.find(o=>o.name==='第14便 091 円盤の重なり'),mat=m?.material,shell=m?.geometry.attributes.onShell
 if(!shell||!mat.fragmentShader?.includes(read)||mat.userData.discs)return
 mat.userData.discs=true
 // 球の面の印（globe-surfaces.js の shellMode）は、壁の張り替え（ext-f-walls.js）が材質を作り直した時に0へ戻っていた。球だけに効く式（昼の赤、遠くの円盤の縁、夜の灯り）が消えていたので、付け直す。
 mat.uniforms.shellMode.value=1
 mat.fragmentShader=mat.fragmentShader.replace(read,read+`
    #ifdef LUMINOUS_SHELL
    if(emitter>.5&&distance(P,vec3(${O.join()}))<9.6){
      vec3 nD=normalize(P-vec3(${O.join()}));float hD=asin(clamp(nD.y,-1.,1.))*${ROW},rD=floor(hD),cD=max(8.,floor(209.*cos((rD+.5)/${ROW})+.5));
      float iD=floor(atan(nD.x,nD.z)*.159154943*cD+rD*.5);
      base=vec3(.72,.19,.20)*(1.+(.12*fract(sin(iD*12.9898+rD*78.233)*43758.5453)-.06)*(1.-smoothstep(.10,.24,fwidth(hD))));
    }
    #endif`)
 // 段の幅が画素4つ分より細くなる距離では、縁の濃淡が画素の並びと重なって輪の模様になる。細くなるほど平均の濃さへ寄せる
 const rim='float fade=1.-smoothstep(26.,59.,dist);'
 if(mat.fragmentShader.split(rim).length===2)mat.fragmentShader=mat.fragmentShader.replace(rim,'float fineS=1.-smoothstep(.10,.24,fwidth(h)),farS=1.-smoothstep(26.,59.,dist),fade=farS*fineS;result*=1.-.075*(1.-fineS)*farS;')
 else console.warn('シンガポール館の球の縁の式が合いません')
 mat.needsUpdate=true
 if(!old)return
 const pos=m.geometry.attributes.position,I=m.geometry.index.array,found=new Map(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),ray=new T.Ray(new T.Vector3(...O)),hit=new T.Vector3(),TAU=Math.PI*2
 for(let i=0;i<I.length;i+=3){
  if(shell.getX(I[i])!==1||shell.getX(I[i+1])!==1||shell.getX(I[i+2])!==1)continue
  A.fromBufferAttribute(pos,I[i]);B.fromBufferAttribute(pos,I[i+1]);C.fromBufferAttribute(pos,I[i+2])
  const V=[A,B,C].map(p=>{const x=p.x-O[0],y=p.y-O[1],z=p.z-O[2];return[Math.atan2(x,z),Math.asin(y/Math.hypot(x,y,z)),Math.hypot(x,z)]}),polar=V.some(v=>v[2]<.4)
  const a=V.map(v=>v[0]-V[0][0]>Math.PI?v[0]-TAU:V[0][0]-v[0]>Math.PI?v[0]+TAU:v[0]),pad=.02,lo=Math.min(...V.map(v=>v[1]))-pad,hi=Math.max(...V.map(v=>v[1]))+pad
  for(let r=Math.ceil(lo*ROW);r<=hi*ROW;r++){
   if(r>54)break
   const b=(r+.035)/ROW,n=Math.max(8,Math.floor(209*Math.cos((r+.5)/ROW)+.5)),f=n/TAU,s=polar?0:Math.floor((Math.min(...a)-pad)*f),t=polar?n-1:Math.ceil((Math.max(...a)+pad)*f)
   for(let j=s;j<=t;j++){
    const q=(j+.5-(r&1)*.5)/f,k=(((j%n)+n)%n)+'|'+r;if(found.has(k))continue
    ray.direction.set(Math.sin(q)*Math.cos(b),Math.sin(b),Math.cos(q)*Math.cos(b))
    if(ray.intersectTriangle(A,B,C,false,hit)){const w=Math.atan2(ray.direction.x,ray.direction.z);if(Math.hypot((w+1.936)*Math.cos(b),b-.207)>.165)found.set(k,[w,b,hit.distanceTo(ray.origin)+.012]);else found.set(k,null)}
   }
  }
 }
 // 向きで8つに分け、見る側から見えない裏の分は描かない。24.7mより遠くでは前と同じく描かない。
 const M=new T.Matrix4(),part=Array.from({length:8},()=>[]),geo=old.geometry,full=geo.index.count
 for(const d of found.values())if(d)part[Math.min(7,Math.floor((d[0]+Math.PI)/TAU*8))].push(d)
 part.forEach((L,k)=>{
  if(!L.length)return
  const more=new T.InstancedMesh(geo,old.material,L.length),t=(k+.5)/8*TAU-Math.PI,X=Math.sin(t),Z=Math.cos(t)
  L.forEach(([a,b,r],i)=>{const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);M.set(ca,-sa*sb,sa*cb,O[0]+sa*cb*r, 0,cb,sb,O[1]+sb*r, -sa,-ca*sb,ca*cb,O[2]+ca*cb*r, 0,0,0,1);more.setMatrixAt(i,M)})
  more.name='U10 球の円盤の重なり '+k;more.userData.group=76
  more.onBeforeRender=(_,scene,camera)=>{const e=camera.position,x=e.x-O[0],y=e.y-O[1],z=e.z-O[2],w=Math.hypot(x,z);geo.setDrawRange(0,Math.hypot(w,y)<24.7&&(y>6||x*X+z*Z>-.3*w)?full:0)}
  meshes.push(more)
 })
 old.count=0
}
