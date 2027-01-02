// ノモの国。北面と西面。GBRC 2025年10月号 p.35-39 図2～5、11、写真4、6、会場の点群と外形を併用。
import * as T from './lib/three.module.min.js'
import {eaveCut} from './nomo-lower.js'
const prepared=new WeakMap()
export function nomoShell(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 if(!base||prepared.has(base)||meshes.some(m=>m.name==='ノモの国 風の膜'))return
 const {position:p}=base.geometry.attributes,I=base.geometry.index.array
 const cut=[],lo=new Map(),hi=new Map(),P=[],C=[],V=[],J=[]
 for(let j=0;j<I.length;j+=3){
  const tri=[]
  for(let k=j;k<j+3;k++){
   const i=I[k],u=p.getZ(i)+20,y=p.getY(i),d=478-p.getX(i)
   if(u<10.63||u>48.13||d< -7.42||d>.15||y<.89||y>12.35)break
   tri.push([u,y,d])
  }
  if(tri.length!==3||Math.max(...tri.map(a=>a[1]))<8.3)continue
  if(tri.some(a=>a[1]>1.03&&a[1]<8.3))continue
  if(!tri.some(a=>a[1]<1.03)&&!tri.some(a=>Math.abs(a[0]-21.298)<.002))continue
  cut.push(j)
  for(const a of tri)if(Math.abs(a[0]-21.298)>.002)(a[1]<1.03?lo:hi).set(a[0],a)
 }
 if(cut.length!==20||lo.size!==10||hi.size!==10)return
 // 外装の内側はほぼ同じ輪郭を500mm下げた別の全面。右3枚は外側と同一のメッシュ内。
 const back=meshes.find(m=>m.userData.group===46&&m.userData.label==='')
 if(!back)return
 const rear=[],anchors=cut.map(j=>[I[j],I[j+1],I[j+2]])
 for(const source of [back,base]){
  const g=source.geometry,a=g.attributes.position,indices=g.index.array
  for(let j=0;j<indices.length;j+=3){
   const face=[]
   for(let k=0;k<3;k++){
    const i=indices[j+k],x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    if(x<477.84||x>485.43||z< -9.38||z>28.14||y<.38||y>11.86)break
    face.push([x,y,z])
   }
   if(face.length===3&&anchors.some(tri=>face.every(([x,y,z])=>tri.some(v=>
     Math.abs(p.getX(v)-x)<.007&&Math.abs(p.getY(v)-y-.5)<.005&&Math.abs(p.getZ(v)-z)<.005))))rear.push([indices,j])
  }
 }
 if(rear.length!==20)return
 // 北面の差し替え条件も満たした時点で一緒に切る。天井の上側、裏側、南小口を含む。
 const crown=[...rear,...cut.map(j=>[I,j])]
 let count=0
 for(const m of [base,back]){
  const a=m.geometry.index.array
  const test=m===base?
   i=>(i>=29893&&i<=29922)||(i>=29985&&i<=29990)||i===29992||(i>=29996&&i<=29999)||i===30047||(i>=30049&&i<=30055):
   i=>i===4498||(i>=4501&&i<=4503)||i===4505||i===4508||(i>=4517&&i<=4522)||(i>=4531&&i<=4536)||i===4548
  for(let j=0;j<a.length;j+=3){
   if(test(a[j])&&test(a[j+1])&&test(a[j+2])&&a[j]!==a[j+1]&&a[j]!==a[j+2]&&a[j+1]!==a[j+2]){
    crown.push([a,j]);count++
   }
  }
 }
 if(count!==66)return
 // 開放されている北の庇の上に旧版の張出しが残っていた。実屋根8.61m・室内面は維持。
 const fanEdge=new Set([29859,30028,30029,30035,30044]),backEdge=new Set([4477,4483,4484,4489])
 let ledge=0
 for(const m of [base,back]){
  const a=m.geometry.index.array,q=m.geometry.attributes.position
  const targets=m===base?fanEdge:backEdge
  for(let j=0;j<a.length;j+=3){
   if(!targets.has(a[j])&&!targets.has(a[j+1])&&!targets.has(a[j+2]))continue
   const ids=[a[j],a[j+1],a[j+2]]
   if(new Set(ids).size!==3||!ids.every(k=>q.getY(k)>9.9&&q.getX(k)>=492.02&&q.getX(k)<=504.45&&q.getZ(k)>-11.11&&q.getZ(k)<-.3))continue
   if(!ids.every(k=>m===base?(k>=30013&&k<=30082)||(k>=29855&&k<=29860):(k>=4469&&k<=4497)))continue
   crown.push([a,j]);ledge++
  }
 }
 if(ledge===31)prepared.set(base,crown)

}
// 北・西の点群を円弧に展開。組の端、半径、積層角。奥行きは2列で一対。
export const arches=[
 [[-.31,1.87,4.35,7.15,9.95,12.12],[10.02,11.17,12.3,12.3,12.3],.108,20],
 [[-9.3,-4.57,-2.1,3.5,8.45,12.83,17.78,23.38,28.33],[7.96,9.19,10.53,9.19,7.96,9.19,10.53,9.19],.1235,17]
]
export function nomoFoot(x,z){
 if(x<477.3||x>496.7||z< -22||z>28.9)return false
 for(let f=0;f<2;f++){
  const u=f?z-.02618*(x-490):-.799*(x-495)+.602*(z+20)
  const d=f?490.16-x-.02618*z:10.61-.602*(x-495)-.799*(z+20)
  const [edges,radii]=arches[f]
  for(let i=0;i<radii.length;i++){
   if(u<edges[i]-.21||u>edges[i+1]+.21)continue
   const width=(edges[i+1]-edges[i])/(f&&i!==1?4:2)
   if(Math.abs(d-radii[i]+.104)<width+.18)return true
  }
 }
 return false
}
// Panasonic 竣工発表 2025-02-14。鋼管1,404、膜730。割付は色別の点数と占有率から推定。
// 北西隅の上端は西の鋼管から0.1～0.3mで重なるため、最後の4段4個を西側だけにする。
// r 桃、s 銀、. 膜なし、- 鋼管なし。
export const sheets=[[[".r.r.r....","....rrrrrr","rrr.......","..rs.s.rss",".sssrrsrs.","..s.rsssrs",".srsssssss","ss...sssr.","s.sssrsss.","sssssssss.","ssssssssss","ss..sssss.","ssssss.ss.","..s.s.....","s.sss.....","..........",".....s..--","........--","........--",".s......--"],
 [".r.rrrr...",".r.rrrrrr.","...s...r..","..rss.s...","..ssr.s.s.",".s.r.ssss.",".sss.rssr.","s.ssss.ss.","rsssssrsr.",".ssssssss.","sssssssss.","s...ssssss","sss....ss.","s.........","s.........","ss........","ss......--","s.......--","s.......--","s..sss..--"]],
 [["r.r....rrrr....r.r.rr..r.r...r",".......s.r.rrr.r.r.rr..r.rr...","....rs..ss..........r.rrs.r.r.",".......s.srs....rr.....s..s..r","r.s..s.r.ssss.....rssrrsss...s",".......rsss..r.r.s.rsrsr.s.s.s","ss.srrssssr.rrssssr.ssr.ssr.s.",".s.rs..s.rsss.ss.ss.s.ssrss.rr","s.s..srrsrsssssrsr.rsssr.s.rss","ssssss.ssss.r..r.rs.rs.s.r.ssr","ssss.rsssssssrr.r.sssrrsrss.rr",".s.ss..r.sssssss.ss.ssrsssr.ss","s.....ssssssss.....r..ssss.r.s","s......ssss...s..s..s..s.r.sss","......s.s..s.ss.s.ssssr.s.srss",".................ss.ssssssr.s.","....................ssss.sssss"],
 [".....r...r..rrr.....rr...rr...","......s.rr....r...rrr.sr.rr.r.","......rrrs...r.r.r...rr..r.r.r",".ss...s.rr.r.......r.rsrrs.r..","...sssssssssssr.r...ssrsr...s.",".s.sssrrss..sr....srsrssrs.srs","ssssssrssss.ss.....ss.rs.s.r.r","sss..srss..r.r..rr.rsrsrrr.rss","ss.sssrrrsrrss......s.ssrss.ss",".s.s.rs.rs.sssr...ssrrr.s.s.r.","s.s.s..ssrssss.s.ssss..s.s.s.s","..r..ss.s.ss.s.sr.sr.ssssrsr.r","......sss.s.ss...rs.s.srsss.r.","......ssss.sss..s.srssssss..ss",".........s.........ssssssss.ss","...................s.ssss..s..","......................ssssssss"]]]
const vec=(...a)=>new T.Vector3(...a)
function unit(path){
 const p=[],n=[],j=[],far=[]
 const smooth=new T.CatmullRomCurve3(path,true,'centripetal')
 path=smooth.getPoints(32)
 for(let i=0;i<32;i++){
  const t=path[(i+1)%32].clone().sub(path[(i+31)%32]).normalize()
  const a=t.clone().cross(vec(0,0,1)).normalize(),b=t.clone().cross(a)
  for(const v of [a,b,a.clone().negate(),b.clone().negate()]){
   n.push(...v.toArray())
   p.push(...path[i].clone().addScaledVector(v,.01765).toArray())
  }
  for(let k=0;k<4;k++){
   const s=i*4,e=(i+1)%32*4,m=(k+1)%4
   j.push(s+k,e+k,s+m,s+m,e+k,e+m)
   if(!(i%2)){
    const b=(i+2)%32*4
    far.push(s+k,b+k,s+m,s+m,b+k,b+m)
   }
  }
 }
 // 写真5の平行な接合部。近くでのみ上端の4本を見せる。
 for(const d of [-.062,-.021,.021,.062]){
  const start=p.length/3
  for(let i=0;i<4;i++){
   const a=Math.PI*.5*i,x=Math.cos(a),z=Math.sin(a)
   p.push(.009*x,.453,d+.009*z,.009*x,.547,d+.009*z)
   n.push(x,0,z,x,0,z)
   const l=start+2*i,b=start+2*((i+1)%4)
   j.push(l,l+1,b,b,l+1,b+1)
  }
  j.push(start+1,start+3,start+5,start+1,start+5,start+7)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setIndex([...j,...far])
 g.userData.near=j.length;g.userData.far=far.length
 g.setDrawRange(j.length,far.length)
 return g
}
// 見付の固定側は半周。中央から自由端へ行くにつれ弛みが増える。
function organza(path){
 const p=[],u=[],j=[],fixed=[],roll=[]
 const bend=[[0,0],[.548,1.049],[.559,1.088],[.547,1.098],[.54,1.1],[.55,1.101],[.577,1.093],[.496,1.15],[0,0]]
 for(let k=0;k<=8;k++){
  const f=path[(k+12)%16],b=path[(12-k+16)%16]
  const root=p.length/3
  for(let i=0;i<=(k===0||k===8?0:5);i++){
   const v=i/5,a=f.clone().lerp(b,v)
   // 外側の裁ち幅と曲がり方を両側で変え、反転した隣の鋼管への張り出しを抑える。
   const d=Math.min(k,8-k)
   a.x-=b.x*v*[0,.177,.223,.13,0][d]
   a.z-=b.z*v*[0,.12,.25,0,0][d]
   roll.push(...bend[k],...bend[8-k])
   fixed.push(.957*f.x,.956*f.y,.96*f.z)
   p.push(.957*a.x,.956*a.y,.96*a.z)
   u.push(k/8,v)
   if(k===0||k===8)break
   if(i){
    const l=root+i
    if(k===1)j.push(0,l-1,l)
    else j.push(l-7,l-1,l,l-7,l,l-6)
    if(k===7)j.push(l-1,43,l)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('fixedEnd',new T.Float32BufferAttribute(fixed,3))
 g.setAttribute('turn',new T.Float32BufferAttribute(roll,4))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(j)
 return g
}
function clothMaterial(light,cue){
 const mat=light.material(0,null,[1,1,1])
 mat.uniforms.nomoLight=cue
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true
 // 鋼管で支える半周を固定。風は隣の膜に時間差で伝わり、下端が持ち上がって戻る。
 // 6KWVFwTohpw 6.88～9.36秒の下縁の動き。連続する風と細かな反射は近似。
 mat.vertexShader='uniform float time;attribute vec3 fixedEnd;attribute vec4 turn;varying float silkTone;varying vec2 ripple;\n'+mat.vertexShader.replace('mat3 frame=mat3(instanceMatrix);',`
  mat3 frame=mat3(instanceMatrix);
  silkTone=instanceColor.g;
  vec3 c=instanceMatrix[3].xyz;
  float u=uv.x,v=uv.y;
  float nearWind=1.-smoothstep(32.,85.,length(cameraPosition-c));
  float seed=6.283185*instanceColor.r;
  float side=sin(3.141593*u);
  vec3 delta=c-vec3(479.05,2.23,2.51);
  float t=time-8.91-dot(delta,vec3(-.141,.102,-.09));
  float strength=.83+.136*sin(seed+dot(delta,vec3(.48,.32,.688)));
  float offset=sin(seed+2.);
  t+=.29*offset+.11*(u-.5);
  float gust=.5+.5*cos(1.46*t+.27*sin(1.27*t+offset));
  float breeze=(.75+.25*cos(.96*t+.71*offset))*sqrt(.045+.955*gust);
  float flick=sin(t*5.42+seed+u*3.5)+.37*sin(t*8.74-seed-u*6.);
  // 強くあおられる場所では、縁が一度戻ってから大きくめくれる。
  float wake=smoothstep(.76,.935,strength);
  float eddy=.5+.5*cos(3.52*t+3.08+.25*offset);
  // 西面の銀の下縁は持ち上がる直前にいったん戻る。強い吹き返しの範囲を連続的に絞る。
  float localReturn=1.-smoothstep(.42,3.24,length(delta+vec3(-.072,0.,2.8)));
  // 6KWVFwTohpw 7.52〜9.36秒。銀276は8.4秒で戻り、9.36秒まで持ち上がる。
  // 同じ風の近傍だけ短周期の応答を遅らせる。遠景と固定側は従来のまま。
  float response=localReturn*wake;
  float recoil=response*(.18*eddy*eddy*eddy+.065*breeze);
  float lift=mix(.24,strength*breeze*(1.-.94*wake*eddy*eddy)+.011*flick-.041*sin(5.76*(t-.12*response)+seed)-recoil,nearWind);
  // 縦の5区間を円弧に沿わせる。実寸空間で積分し、軸に平行な長さは維持。
  vec3 axis=normalize(frame[0]+frame[2]);
  vec3 freeRay=frame*(position-fixedEnd);
  vec3 radial=freeRay-axis*dot(axis,freeRay);
  vec2 bend=dot(cross(frame[0],frame[1]),frame[2])>0.?turn.xy:turn.zw;
  float angle=bend.y*lift;
  float arc=angle*v;
  float halfAngle=bend.x*lift-arc+.013*side*flick*nearWind;
  float a2=arc*arc;
  float sinc=1.-a2*(.16666667-a2*(.00833333-.00019841*a2));
  sinc*=1.+.00666667*angle*angle;
  world.xyz+=radial*(sinc*cos(halfAngle)-1.)+cross(axis,radial)*(sinc*sin(halfAngle));
  ripple=vec2(sin(3.6*t-3.*v+seed+5.*u),flick)*nearWind;
 `)
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader='uniform vec3 nomoLight;varying float silkTone;varying vec2 ripple;\n'+mat.fragmentShader
  .replace('void main(){','void main(){'+eaveCut)
  .replace('vec3 base=tint*col;',`
   vec3 base=mix(vec3(.748,.746,.798),vec3(.905,.553,.624),silkTone);
   float across=sin(3.141593*U.x);
   float fade=1.-smoothstep(.035,.125,length(fwidth(U)));
   float crease=30.*U.x+1.48*sin(5.*U.y+4.7*U.x+ripple.x)+1.7*silkTone;
   crease+=fade*across*(.74*ripple.y+1.16*sin(10.*U.y+4.*U.x+ripple.x));
   float ribbon=cos(crease)*.118+.063*sin(2.52*crease);
   vec3 tangent=normalize(cross(n,vec3(.19,1.,.08))+vec3(.000001));
   n=normalize(n+tangent*ribbon*across*fade);
   gloss=.119;`)
  .replace(end,`
   float on=max(after,night);
   float beam=abs(dot(n,normalize(vec3(.31,-.843,.471))));
   float acrossView=abs(dot(n,view));
   float edge=max(.0,1.-smoothstep(.004,.016+fwidth(U.y),min(U.y,1.-U.y)))*fade;
   float lightBand=.67+.33*cos(crease+1.15)*fade;
   // 位置と向きで折り目の反射が移る。細い部分は画素幅でなだらかに消す。
   float detail=1.-smoothstep(.006,.031,length(fwidth(U)));
   vec2 wrinkleUV=vec2(U.x,U.y+.065*sin(4.7*U.x+1.2*ripple.x)+.036*ripple.y);
   wrinkleUV=wrinkleUV*vec2(5.4,14.)+ripple*vec2(.31,.24)+silkTone*12.;
   float wave=noise2(wrinkleUV)+.21*noise2(wrinkleUV*3.97)+.12*sin(crease+2.*ripple.y);
   float slope=abs(wave+.093*dot(view,vec3(.7,-1.1,1.3)));
   float glitter=(1.-smoothstep(.004,.071+fwidth(slope)*.58,slope))*across*detail;
   glitter*=1.-smoothstep(.08,.24,fwidth(wave));
   lightBand+=glitter*.28;
   vec3 sheen=mix(vec3(1.,.905,.838),vec3(.827,.887,1.),.5+.5*n.y);
   float toe=1.-smoothstep(.65,2.36,P.y);
   float led=1.-smoothstep(.3,2.11,abs(P.y-5.15));
   result=result*.67+(1.-on)*(.185+.25*beam)*sheen*base;
   result+=nomoLight*on*(.329+.526*beam+.402*toe+.214*led)*(.66+.34*lightBand);
   result+=mix(sheen,nomoLight,on)*(.112+.39*edge)*lightBand;
   result+=mix(sheen,nomoLight,on)*glitter*(.44-.32*on);
   float alpha=.182+detail*(.104+.245*glitter)*(1.-.72*on)+.068*silkTone+.224*(1.-acrossView)+.275*edge+.093*lightBand;
   gl_FragColor=vec4(clamp(haze(result,P),0.,16.),clamp(alpha,.2,.78));`)
 return mat
}
export function nomoCloth(base,back,light,cue){
 const cuts=prepared.get(base)
 if(!cuts||!cue)return
 // GBRC図2。上から見ると対角方向の8の字、正面・側面から見ると上下が逆の滴形。
 const half=[[0,.485,0],[.018,.441,.251],[.078,.351,.427],[.215,.2,.485],[.382,0,.382],[.485,-.2,.215],[.427,-.351,.078],[.251,-.441,.018],[0,-.485,0]]
 const path=Array.from({length:16},(_,i)=>{
  const [x,y,d]=half[i<=8?i:16-i],s=i<=8?1:-1
  return vec(s*x,y,s*d)
 })
 const metal=light.material(12,null,[.365,.378,.402])
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 metal.uniforms.nomoLight=cue
 // 西の最も北の組は点群から推定した半径が小さく、実高に直した庇の厚みに重なる。そこだけ描かない。
 metal.fragmentShader='uniform vec3 nomoLight;\n'+metal.fragmentShader.replace('void main(){','void main(){'+eaveCut).replace(end,`
   result+=nomoLight*max(night,after)*(.091+.274*abs(n.y)+.112*pow(max(0.,1.-abs(dot(n,view))),3.));
   `+end)
 const rows=sheets.flat(2)
 const pipes=new T.InstancedMesh(unit(path),metal,rows.join('').replaceAll('-','').length)
 const veil=new T.InstancedMesh(organza(path),clothMaterial(light,cue),rows.join('').replace(/[.-]/g,'').length)
 const tube=pipes.geometry,range=tube.userData
 pipes.onBeforeRender=(renderer,scene,camera)=>{
  const {x,y,z}=camera.position
  const dist=Math.hypot(Math.max(0,479-x,x-495),Math.max(0,-19-z,z-28),Math.max(0,y-12))
  if(!scene.overrideMaterial&&dist<(renderer?.domElement?.width<560?3.8:8.6))tube.setDrawRange(0,range.near)
  else tube.setDrawRange(range.near,range.far)
 }
 const ties=[],M=new T.Matrix4()
 let count=0,fabric=0
 for(let f=0;f<2;f++){
  const [edges,radii,pitch,rows]=arches[f]
  const u=f?vec(.0,0,1):vec(-.799,0,.602)
  const inward=f?vec(1,0,.02618):vec(.602,0,.799)
  if(f)u.x=-.02618
  let column=0
  for(let i=0;i<radii.length;i++){
   const width=f&&i!==1?4:2
   const h=(edges[i+1]-edges[i])/width,R=radii[i]
   for(let k=0;k<width;k++,column++){
    const side=f?vec(490.16, .165,0):vec(495,.165,-20).addScaledVector(inward,10.61)
    side.addScaledVector(u,edges[i]+h*(k+.5))
    for(let layer=0;layer<2;layer++){
     const r=R+(.5-layer)*h
     const foot=side.clone().addScaledVector(inward,-r)
     ties.push([foot.clone().setY(-.035),foot.clone().setY(.21),.071])
     for(let j=0;j<rows;j++){
      if(sheets[f][layer][j][column]==='-')continue
      const t=pitch*(j+.5),c=Math.cos(t),s=Math.sin(t),sign=(column+j+layer)%2===0?1:-1
      const v=inward.clone().multiplyScalar(s);v.y=c
      const w=inward.clone().multiplyScalar(-c);w.y=s
      const center=side.clone().addScaledVector(w,r)
      M.makeBasis(u.clone().multiplyScalar(h),v.multiplyScalar(2*r*Math.tan(pitch/2)),w.multiplyScalar(sign*h))
      M.setPosition(center)
      pipes.setMatrixAt(count++,M)
      const tone=sheets[f][layer][j][column]
      if(tone==='.'){continue}
      veil.setMatrixAt(fabric,M)
      veil.setColorAt(fabric,new T.Color().setRGB((count*.618033989)%1,tone==='r'?1:0,0))
      fabric++
     }
    }
   }
  }
 }
 for(const [mesh,label]of [[pipes,'曲げ鋼管'],[veil,'風の膜']]){
  mesh.name='ノモの国 '+label;mesh.userData.group=46
  mesh.geometry.addEventListener('dispose',()=>mesh.dispose())
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.55
 }
 for(const [a,j]of cuts)a[j+1]=a[j+2]=a[j]
 back.geometry.index.needsUpdate=base.geometry.index.needsUpdate=true
 prepared.delete(base)
 // 分岐支柱の上端は近い内側の管の中心線に合わせる。
 function arch(f){
  const i=Math.max(0,Math.min(9,Math.floor(10*f)))
  const n=i<8?(i*2+1)*20+13:320+((i-8)*2+1)*16+13
  pipes.getMatrixAt(n,M)
  return path[4].clone().applyMatrix4(M)
 }
 return {pipes,veil,arch,ties,mist:nomoMist(light,cue,ties)}
}
// Panasonic の納入写真08、三和の施工写真003、8AV4bEVLAdk 9秒。
// 北の前庭側と西の内側で、根元から上がる霧。流速・気流は映像からの近似。
function nomoMist(light,cue,ties){
 const pts=[],params=[]
 const origins=[]
 for(let f=0;f<2;f++){
  const [edges,radii]=arches[f]
  for(let i=0;i<radii.length;i++){
   const n=f&&i!==1?2:1
   for(let k=0;k<n;k++){
    const h=(edges[i+1]-edges[i])/(2*n)
    const u=edges[i]+(2*k+1)*h
    const d=radii[i]+(f?-1:1)*(h+.098)
    const anchor=f?vec(490.16-.02618*u-d,.13,u-.02618*d):vec(495-.799*u+.602*(10.61-d),.18,-20+.602*u+.799*(10.61-d))
    origins.push(anchor)
    ties.push([anchor.clone().setY(-.025),anchor,.022])
    ties.push([anchor.clone().add(vec(0,-.045,0)),anchor.clone().add(vec(0,.031,0)),.033])
   }
  }
 }
 let n=0
 for(const a of origins)for(let i=0;i<48;i++){
  pts.push(...a.toArray())
  params.push((i+.5)/48,(n*.618033989)%1,(n*.3141593)%1)
  n++
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('plume',new T.Float32BufferAttribute(params,3))
 geo.computeBoundingSphere();geo.boundingSphere.radius+=2.4
 const height={value:600}
 const u=light.uniforms||{}
 const mat=new T.ShaderMaterial({
  uniforms:{time:u.time,night:u.night,after:u.after,nomoLight:cue,height},
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec3 plume;
   uniform float time,night,after,height;
   uniform vec3 nomoLight;
   varying vec4 mist;
   void main(){
    float seed=6.283185*plume.y;
    float phase=(position.x-490.)*.39+.58*position.z;
    // 一つの吹出口では霧の粒を等間隔に保ち、時間経過で白く固まるのを防ぐ。
    float age=fract(plume.x+time*(.52+.044*sin(phase*2.86)));
    float a=age*(1.78-.78*age);
    vec3 air=vec3(.36+.27*sin(time*1.71-phase),1.08+.48*plume.z,.21+.24*cos(time*1.03-phase));
    vec3 drift=vec3(cos(seed+.96*time),.17*sin(seed+age*6.),sin(seed-1.16*time));
    vec3 p=position+air*a+drift*a*(.112+.27*age);
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_Position=clip;
    float s=(.052+1.138*a)*.5*height*projectionMatrix[1][1]/max(.35,clip.w);
    gl_PointSize=clamp(s,1.,140.);
    float ramp=smoothstep(0.,.081,age)*(1.-smoothstep(.23,1.,age));
    float dist=smoothstep(.33,1.3,clip.w)*(1.-smoothstep(37.,72.,clip.w));
    float density=.74+.23*sin(phase+time*1.71);
    vec3 color=mix(vec3(1.03,1.054,1.082),.93*nomoLight+vec3(.082,.107,.138),max(night,after));
    mist=vec4(color,.149*ramp*dist*density);
   }`,
  fragmentShader:`
   varying vec4 mist;
   void main(){
    vec2 uv=2.*gl_PointCoord-1.;
    float f=max(0.,1.-dot(uv,uv));
    gl_FragColor=vec4(mist.rgb,mist.a*f*f);
   }`
 })
 const mist=new T.Points(geo,mat)
 mist.name='ノモの国 膜の足元のミスト';mist.userData.group=46
 const view=new T.Vector4()
 mist.onBeforeRender=r=>{height.value=Math.max(1,r.getCurrentViewport(view).w)}
 return mist
}
