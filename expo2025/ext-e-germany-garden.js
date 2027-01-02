// ドイツ館（17-0）の2階のテラスの庭。元は空中写真を引き伸ばした床1枚で、植え込みも通路もにじんだ絵だった。
// 通路と植え込みの境は、大阪市の2025年の空中写真（1画素 0.37×0.44m）を写し取り、大屋根リングの上からの360度実写 RU-in26・RU-in27（夕方）で確かめた。
// 同じ2枚で、段の縁は灰色の壁でなく細い黒い手すり、レストランの屋上に腰壁は無いことを読んだ。株の種類と1株ずつの位置は読めず、描画近似。
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
import {metalMaterial,finish} from './ext-w-metal.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
const Y=3.42,f=v=>(+v).toFixed(3)
const at=([x,y])=>[118+x/16,-240+y/16]
// 円い棟の外壁に沿う弧。角度は度、X軸から+Z側へ。
const arc=(x,z,r,a,b)=>Array.from({length:Math.max(3,Math.ceil(Math.abs(b-a)/7))+1},(_,i,n=Math.max(3,Math.ceil(Math.abs(b-a)/7)))=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+r*Math.cos(t),z+r*Math.sin(t)]})
const C=[156,-198,8.44],E=[153.31,-185.04,7.4],F=[164.67,-181.31,7.46],B=[160.9,-219.93,7.4]
const ang=(o,p)=>Math.atan2(p[1]-o[1],p[0]-o[0])*180/Math.PI
const hug=(o,p,q,turn=0)=>{let a=ang(o,at(p)),b=ang(o,at(q));if(turn>0&&b<a)b+=360;if(turn<0&&b>a)b-=360;return arc(...o,a,b)}
const line=(...p)=>p.map(at)
const beds=[
 // 西と南の縁から、南の棟の足元まで続く帯。
 [...line([516,380],[548,372],[530,398],[508,436],[490,475],[478,515],[445,565],[410,615],[385,665],[352,735],[325,800],[305,850],[285,885],[250,920],[222,965],[210,1010],[215,1055],[240,1090],[280,1112],[330,1125],[375,1118],[420,1105],[455,1112],[490,1130],[540,1150],[600,1162],[650,1155],[680,1130],[686,1100],[668,1070],[630,1045],[580,1032],[520,1022],[465,1008],[430,980],[410,945],[405,900],[413,868],[432,858]),...hug(E,[447,866],[636,985],-1),...hug(F,[640,990],[776,1052],-1),...line([779,1058],[711,1184],[86,1136])],
 [...line([437,824],[443,800],[468,776],[506,768]),...hug(E,[506,768],[447,828],-1)],
 [...line([476,742],[447,715],[437,670],[447,620],[475,575],[520,545],[582,533]),...hug(C,[582,533],[476,742],-1)],
 [...line([716,454],[680,463],[620,470],[580,490],[555,502],[530,495],[525,475],[540,440],[565,405],[580,390]),...hug(B,[580,390],[716,438],-1)],
 arc(...at([691,510]),1.15,0,350),
 line([340,868],[355,875],[368,920],[355,965],[340,980],[330,960],[338,920]),
 line([290,930],[302,950],[300,1000],[300,1060],[285,1068],[262,1030],[248,990],[262,960]),
 line([370,1005],[410,1012],[405,1045],[385,1060],[350,1050],[345,1038],[365,1025]),
 line([460,1048],[540,1050],[525,1075],[500,1097],[475,1085],[458,1065]),
 line([570,1098],[600,1098],[645,1125],[620,1135],[560,1130],[558,1115])]
const round=p=>p.length>12?p:p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return [[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]]})
const plots=beds.map(round)
const inside=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}
const edge=[[174.2,-217.9],[172.4,-216.4],[170.6,-214.6],[169.2,-212.8],[168.3,-210.9],[168.35,-209.5],[169.2,-208.2],[170.7,-207],[172.8,-205.6],[175.2,-204.5]]
const nearEdge=edge.slice(1).map((q,i)=>{const p=edge[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return `(abs(dot(P.xz-vec2(${f(p[0])},${f(p[1])}),vec2(${f(-(q[1]-p[1])/l)},${f((q[0]-p[0])/l)})))<.33&&dot(P.xz-vec2(${f(p[0])},${f(p[1])}),vec2(${f((q[0]-p[0])/l)},${f((q[1]-p[1])/l)}))>-.1&&dot(P.xz-vec2(${f(p[0])},${f(p[1])}),vec2(${f((q[0]-p[0])/l)},${f((q[1]-p[1])/l)}))<${f(l+.1)})`}).join('||')
const code=read+`
    float deckE=1.;
    if(mapped&&P.x>122.&&P.x<179.&&P.z>-239.&&P.z<-165.&&n.y>.9){
      vec2 deckU=vec2(dot(P.xz,vec2(.814,-.581))/.145,dot(P.xz,vec2(.581,.814)));
      float deckW=fwidth(deckU.x),deckI=floor(deckU.x),deckL=1.-smoothstep(.25,.7,deckW);
      deckE=1.+deckL*.10*(fract(sin(mod(deckI,512.)*12.99+floor(deckU.y/3.6+fract(deckI*.37))*4.1)*4375.5)-.5)+.09*(texture2D(grain,vec2(deckU.x*.11,deckU.y*.035)).r-.5);
      deckE*=1.-.34*deckL*(1.-smoothstep(.02,.02+max(.03,deckW),.5-abs(fract(deckU.x)-.5)));
    }
    // 階段の踏み板と坂道の床。元は人や傘の影が写り込んだ、ぼやけた写真だった。
    if(mapped&&n.y>.9&&P.x>168.6&&P.x<178.6&&P.y>.3&&P.y<3.05&&P.z>-222.95&&P.z<-202.8&&(P.z<-215.3||P.z>-206.2))base=vec3(.440,.431,.415)*deckE;
    else if(mapped&&n.y>.9&&P.x>175.4&&P.x<191.5&&P.y>(P.x>181.?-.05:.1)&&P.y<1.25&&P.z>-224.&&P.z<-196.5)base=vec3(.42,.455,.465)*(.95+.10*texture2D(grain,P.xz*.9).r);
    if(mapped&&P.x>122.&&P.x<176.&&P.z>-239.&&P.z<-165.){
      float ringY=distance(P.xz,vec2(167.25,-230.));
      if(ringY<6.4&&ringY>5.7&&P.y>3.73&&P.y<5.)discard;
      if(P.y>3.50&&P.y<5.&&(${nearEdge}))discard;
      // 舞台の白い屋根は約12度の傾きがあるので、平らな床だけを塗る。
      if(n.y>.992&&P.y>3.&&P.y<3.8&&ringY>8.8){
        // 屋外の板床。元の立体に付いた真上の写真と、2025年の空中写真の両方で、灰みの木の色と、長手が約54度の板の筋が見える。
        base=vec3(.503,.493,.477)*deckE;
      }
    }`
export function germanTerrace(meshes,far=false){
 for(const root of meshes)root.traverse(m=>{
  const mat=m.material
  if(m.userData.group!==17||mat?.uniforms?.kind?.value!==0||mat.fragmentShader?.split(read).length!==2||mat.fragmentShader.includes('ringY'))return
  mat.fragmentShader=mat.fragmentShader.replace(read,()=>code);mat.needsUpdate=true
 })
 // 遠景の床は近景より高く、植え込みと縁を隠す。同じ高さへ下げる。
 if(far)for(const m of meshes){
  const p=m.geometry?.attributes?.position,I=m.geometry?.index
  if(m.userData.group!==17||!p?.array)continue
  const n=I?I.count:p.count,q=k=>I?I.getX(k):k,low=new Map(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
  for(let i=0;i<n;i+=3){
   A.fromBufferAttribute(p,q(i));B.fromBufferAttribute(p,q(i+1));C.fromBufferAttribute(p,q(i+2))
   const y=Math.max(A.y,B.y,C.y),x=(A.x+B.x+C.x)/3,z=(A.z+B.z+C.z)/3
   if(y<Y||y>4.6||x<122||x>176||z<-219||z>-165)continue
   const N=B.sub(A).cross(C.sub(A));if(Math.abs(N.y)<.992*N.length())continue
   for(const k of [0,1,2])low.set(q(i+k),p.getY(q(i+k)))
  }
  for(const [k,y]of low)if(y>Y)p.setY(k,Y)
  if(low.size){p.needsUpdate=true}
 }
}
shells.push(['17',germanTerrace])
// 植え込みの土と縁。遠くからも見える。
export function germanBeds(scene,light){
 const P=[],K=[],I=[],edgeP=[],edgeC=[],edgeU=[]
 const y=Y+.075
 for(const p of plots){
  const b=P.length/3
  for(const [x,z]of p){P.push(x,y,z);K.push(.215,.225,.12)}
  for(const [i,j,k]of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
   const [q,r,s]=[p[i],p[j],p[k]],up=(r[1]-q[1])*(s[0]-q[0])-(r[0]-q[0])*(s[1]-q[1])
   I.push(b+i,...(up>0?[b+j,b+k]:[b+k,b+j]))
  }
  // 薄い金属の見切り。
  p.forEach((q,i)=>{const r=p[(i+1)%p.length];for(const o of [[q,Y-.05],[r,Y-.05],[r,y+.03],[q,Y-.05],[r,y+.03],[q,y+.03]]){edgeP.push(o[0][0],o[1],o[0][1]);edgeC.push(.42,.42,.41);edgeU.push(0,finish.paint)}})
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(10,null,[1,1,1],true));m.name='ドイツ館 テラスの植え込みの土';scene.add(m)
// 段の縁の低い灰色の笠木。床と壁の間のすき間もふさぐ。
 edge.slice(1).forEach((q,i)=>{
  const p=edge[i]
  // 角で隣の辺とそろうように、前後の点の向きから幅の向きを決める。
  const c=(o,k,y)=>{const j=edge.indexOf(o),u=edge[Math.max(0,j-1)],v=edge[Math.min(edge.length-1,j+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1]);return [o[0]+(v[1]-u[1])/l*.24*k,y,o[1]-(v[0]-u[0])/l*.24*k]}
  for(const [A,B,C,D]of [[c(p,-1,3.53),c(q,-1,3.53),c(q,1,3.53),c(p,1,3.53)],[c(p,-1,3.2),c(q,-1,3.2),c(q,-1,3.53),c(p,-1,3.53)],[c(p,1,3.2),c(q,1,3.2),c(q,1,3.53),c(p,1,3.53)]])
   for(const v of [A,B,C,A,C,D]){edgeP.push(...v);edgeC.push(.50,.50,.49);edgeU.push(0,finish.paint)}
 })
 const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(edgeP,3));h.setAttribute('color',new T.Float32BufferAttribute(edgeC,3));h.setAttribute('uv',new T.Float32BufferAttribute(edgeU,2));h.computeVertexNormals()
 const w=metalMaterial(light);w.side=T.DoubleSide
 const k=new T.Mesh(h,w);k.name='ドイツ館 テラスの植え込みの縁';scene.add(k)
}
// 1株。broad は幅の広い葉の低木と草花、もう一方は細い葉の草。根元が原点、半径1、高さ1。
function clump(broad,far){
 let s=broad?4211:8837
 const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const P=[],K=[],N=[],U=[],I=[]
 for(let i=0,n=far?5:broad?52:26;i<n;i++){
  const r=.6*Math.sqrt((i+.5)/n),a=i*2.399963+rand()*.7,t=a+(rand()-.5)*1.7,x=r*Math.cos(a),z=r*Math.sin(a),c=Math.cos(t),d=Math.sin(t)
  const h0=broad?.10+.72*rand():0,h=broad?(far?1.8:1)*(.13+.16*rand()):.55+.45*rand(),bend=broad?.20+.17*rand():.4*(.5+rand()),w=(far?4.2:1)*(broad?.062+.035*rand():.042),dry=rand(),b=P.length/3
  const add=(k,e,v)=>{
   P.push(x+c*bend*k-d*v*e,h0+h*(k-.35*k*k*(broad?1:.3)),z+d*bend*k+c*v*e);N.push(.4*c,.88,.4*d);U.push(e,k)
   const q=(.55+.45*k)*(.62+.38*(h0+h*k)),g=broad?dry>.90&&!far?[.72,.62,.48]:[.33+.22*dry,.45+.08*dry,.18]:[.40+.24*dry,.47+.10*dry,.20]
   K.push(...g.map(o=>o*q))
  }
  // 離れて見る形は葉1枚を三角形1つにする（会場の重さのため。1株5枚）。
  if(far){add(.06,-1,w);add(.06,1,w);add(1,0,0);I.push(b,b+1,b+2);continue}
  add(0,-1,w*.3);add(0,1,w*.3);add(.5,-1,w);add(.5,1,w);add(1,0,0)
  I.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 return g
}
function spots(broad){
 let s=broad?311:733
 const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),out=[],step=broad?.52:.46
 plots.forEach((p,k)=>{
  const xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
  for(let u=Math.min(...xs);u<Math.max(...xs);u+=step)for(let v=Math.min(...zs);v<Math.max(...zs);v+=step){
   const x=u+step*rand(),z=v+step*rand(),r=.26+.12*rand()
   if(!inside(p,x,z)||![0,1,2,3].every(i=>inside(p,x+[r,-r,0,0][i]*.7,z+[0,0,r,-r][i]*.7)))continue
   // 株の種類は数mの群れで変わる。
   const patch=Math.sin(x*.9+z*.35)+Math.sin(z*.8-x*.3+k)
   if((patch>0)!==broad&&rand()<.75)continue
   // 北の端は背の高い群れ（RU-in27）。
   const high=z<-207&&x<154.5&&k===0
   out.push([x,Y+.06,z,high?1.3+1.1*rand():broad?.40+.45*rand():.35+.40*rand(),high?.42:r*1.25,rand()*6.283,.82+.36*rand()])
  }
 })
 return out
}
// 草木。離れて見る形では、同じ場所に葉の少ない株を置く。平らな緑の面にはしない。
export function germanPlants(meshes,light,scene){
 const M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color()
 for(const broad of [true,false]){
  const list=spots(broad),mat=light.material(10,null,[1,1,1],true);mat.side=T.DoubleSide
  const m=new T.InstancedMesh(clump(broad,!!scene),mat,list.length)
  list.forEach(([x,y,z,h,w,a,b],i)=>{m.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(up,a),new T.Vector3(w,h,w)));m.setColorAt(i,c.setRGB(b,b,b))})
  m.name=scene?'ドイツ館 テラスの草木（離れて見る形）':'ドイツ館 テラスの草木';m.userData.group=17;m.computeBoundingSphere();meshes.push(m);if(scene)scene.add(m)
 }
}
// 近景だけ。草木、天窓の板、段の縁の細い黒い手すり。
export function germanGarden(meshes,light){
 const M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 germanPlants(meshes,light)
 const bars=[],go=(p,q,y,w)=>bars.push([(p[0]+q[0])/2,y,(p[1]+q[1])/2,w,w,Math.hypot(q[0]-p[0],q[1]-p[1])+w,Math.atan2(q[0]-p[0],q[1]-p[1])])
 // 南の端は、前からある灰色の手すりへつなぐ。
 let left=0
 edge.slice(1,7).forEach((q,i)=>{
  const p=edge[i],l=Math.hypot(q[0]-p[0],q[1]-p[1])
  go(p,q,4.50,.034);for(const y of [3.72,3.98,4.24])go(p,q,y,.010)
  for(;left<l;left+=1.15)bars.push([p[0]+(q[0]-p[0])*left/l,3.96,p[1]+(q[1]-p[1])*left/l,.034,1.08,.034,0])
  left-=l
 })
 const m=new T.InstancedMesh(new T.BoxGeometry(),light.material(10,null,[.075,.075,.08]),bars.length)
 bars.forEach(([x,y,z,w,h,l,a],i)=>m.setMatrixAt(i,M.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(up,a),new T.Vector3(w,h,l))))
 m.name='ドイツ館 テラスの手すり';m.userData.group=17;m.computeBoundingSphere();meshes.push(m)
}
