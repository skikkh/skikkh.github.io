// 062 東面。2025-05-23 の散策動画 5208 / 5214 / 5221 秒、3-47-0 の庇と縦材に合わせた位置。
// 白看板第三＋白看板裏第一に追加。既設庇の矩形の端面と下面だけを折板に置き換える。
import * as T from './lib/three.module.min.js'
export function myakuEave(meshes,light){
 const src=meshes.find(o=>o.userData.label==='3-47-0')
 const wall=meshes.find(o=>o.name==='添付7 白い館名板と建具')
 if(!src||!wall||meshes.some(o=>o.name==='添付7 東側の折板と丸口'))return
 const g=src.geometry,p=g.attributes.position,I=g.index.array
 if(p.count!==32070)return
 const cut=[]
 for(let j=0;j<I.length;j+=3){
  const i=I[j]
  if(i<11192||i>11204)continue
  const lo=Math.min(i,I[j+1],I[j+2]),hi=Math.max(i,I[j+1],I[j+2])
  if((lo>=11192&&hi<=11195)||(lo>=11200&&hi<=11204))cut.push(j)
 }
 if(cut.length!==5||Math.abs(p.getY(11192)-3.16)>.062)return
 const P=[],C=[],U=[],J=[]
 function vertex(d,y,off,c,k=0){
  const z=25.89-d,a=.958534,b=.284978
  P.push(296.75+a*off-b*z,y,25.39+b*off+a*z)
  C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
  U.push(k,0)
 }
 function face(points,c,k){
  const i=P.length/3
  for(const pt of points)vertex(pt[0],pt[1],pt[2],c,k)
  J.push(i,i+1,i+2)
  if(points.length===4)J.push(i,i+2,i+3)
 }
 // 見付と下面。上の天端・後ろの壁付梁・支持枠はGMLのまま。
 const start=2.071,end=25.895,cycles=180,pitch=(end-start)/cycles
 const shape=[[0,0],[.48,0],[.62,.026],[.86,.026],[1,0]]
 for(let j=0;j<cycles;j++){
  for(let i=0;i<4;i++){
   const [a,h]=shape[i],[b,q]=shape[i+1]
   const x=start+pitch*(j+a),y=start+pitch*(j+b)
   const h0=3.106+h,h1=3.106+q
   face([[x,h0,1.525],[y,h1,1.525],[y,h1,.326],[x,h0,.326]],0x38393c,1)
   face([[x,h0,1.525],[y,h1,1.525],[y,3.213,1.525],[x,3.213,1.525]],0x666664,2)
  }
 }
 // 丸口の縁・短い筒・上半のフード。暗い内部に発光を与えない。
 for(const d of [2.444,3.221,6.964,7.852]){
  const y=2.79
  const pt=(i,r,w)=>[d+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10),w]
  for(let i=0;i<20;i++){
   face([pt(i,.089,.001),pt(i+1,.089,.001),pt(i+1,.089,.026),pt(i,.089,.026)],0x828589)
   face([pt(i,.089,.026),pt(i+1,.089,.026),pt(i+1,.076,.028),pt(i,.076,.028)],0xc1c1be,3)
   face([pt(i,.076,.028),pt(i+1,.076,.028),pt(i+1,.076,.009),pt(i,.076,.009)],0x454545)
   face([pt(i,.076,.009),pt(i+1,.076,.009),[d,y,.009]],0x17191a)
   if(i<10){
    const rim=j=>[d+.076*Math.cos(j*Math.PI/10),y+.008,.031+.061*Math.sin(j*Math.PI/10)]
    face([pt(i,.076,.028),pt(i+1,.076,.028),rim(i+1),rim(i)],0x868786,3)
    face([rim(i),rim(i+1),[d,y+.008,.027]],0x454749)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [tag,values,count] of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(tag,new T.Float32BufferAttribute(values,count))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 const hook='vec4 world=vec4(position,1.);',shade='vec3 base=tint*col;'
 if(!mat.vertexShader.includes(hook)||!mat.fragmentShader.includes(shade)){geo.dispose();mat.dispose();return}
 // 小さい投影の段差を潰す。低い画角や斜め視点でも高周波の濃い線を加えない。
 mat.vertexShader=mat.vertexShader.replace(hook,hook+`
   if(uv.x>.5&&uv.x<2.5&&position.y<3.15){
    world.y=mix(position.y,3.114,smoothstep(6.,15.,distance(cameraPosition,position)));
   }
 `)
 mat.fragmentShader=mat.fragmentShader.replace(shade,shade+`
   if(U.x>.5&&U.x<1.5)gloss=.004;
   if(U.x>2.5)gloss=.083;
 `)
 // 横からの4Kで確認できる東壁の石状の濃淡と目地だけを既存の面に加える。
 const body=wall.material
 const mark='gloss=.023;'
 if(body.fragmentShader.includes(mark)){
  body.fragmentShader=body.fragmentShader.replace(mark,mark+`
    if(U.x>1.5&&dot(P.xz-vec2(296.75,25.39),vec2(.958534,.284978))>-.08){
     float at=25.89-along;
     float rib=min(abs(at-7.65),abs(at-21.97));
     float seam=(1.-smoothstep(.006,.021+px.x,rib))*min(1.,.031/px.x);
     vec2 st=vec2(at*.42,P.y*1.63);
     float grainA=texture2D(grain,st).r-.5;
     float grainB=texture2D(grain,st*.34).g-.5;
     base*=vec3(1.059,1.029,.974)*(1.+(.27*grainA+.17*grainB)*(1.-smoothstep(.013,.078,max(px.x,px.y)))-.51*seam);
    }
   `)
  body.needsUpdate=true
 }
 const mesh=new T.Mesh(geo,mat)
 mesh.name='添付7 東側の折板と丸口';mesh.userData.group=47
 for(const j of cut)I[j+1]=I[j+2]=I[j]
 g.index.needsUpdate=true
 meshes.push(mesh)
}
