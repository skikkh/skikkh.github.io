import * as T from './lib/three.module.min.js'
import {parts27,location27} from './kuwait-parts.js'

// 205の下端を側面の稜線順にたどる。左の行列の奥と右のカフェ脇だけ。
// 右端は設計写真 RH3219_0002 の段差、0093 の光と影を基準にした近似。
function planterFeet(ring,light){
 const src=ring.find(m=>m.userData.group===205&&m.geometry.attributes.position.count===51185)
 if(!src)return
 const p=src.geometry.attributes.position
 const footprints=[
  [8542,8543,8773,8774,8775,8776,8777,8778,8735,8736,8737,8738,8739,8740,8741,8742,
   8743,8744,8745,8746,8747,8748,8749,8750,8751,8752,8753,8754,8755,8756,8757,8758,
   8759,8779,8760,8761,8762,8763,8780,8764,8765,8766,8767,8768,8781,8769,8770,8771,
   8772,8545,8546,8723,8725,8727,8729,8731,8733,8552,8551,8555,8557,8559,8561,8563,
   8565,8567,8569,8571,8573,8575,8577,8579,8581,8583,8585,8587,8589,8591,8593,8595,
   8597,8599,8601,8603,8605,8607,8610,8611,8613,8615,8617,8619,8621,8623,8625,8627,
   8629,8631,8633,8635,8637,8640,8641,8644,8645,8648,8649,8651,8654],
  [16084,16085,16103,16100,16088,16089,16104,16105,16106,16107,16108,16109,16110,16111,16112,16113,
   16114,16115,16116,16117,16118,16119,16120,16121,16122,16123,16124,16125,16126,16127,16128,16129,
   16130,16131,16132,16133,16134,16135,16136,16137,16138,16101,16102]
 ]
 const {face,box,finish}=parts27(ring,light,src)
 for(const ids of footprints){
  const pts=ids.map(i=>location27(p.getX(i),p.getZ(i)))
  const right=pts[0][0]>0
  if(ids.some((i,j)=>{
   const [x,z]=pts[j]
   return Math.abs(p.getY(i)-.26742)>.001||(right?x<11.56||x>13.67||z<34.78||z>58.77:x< -14.1||x> -10.97||z<21.4||z>46.65)
  }))continue
  const n=ids.length
  const index=src.geometry.index
  if(right){
   if(!index||index.count<3*32310||index.getX(32002*3)!==16084)continue
   if(index.array.subarray(32002*3,32310*3).some(i=>i<16084||i>16239))continue
  }
  // 各辺から内側へ平行移動。出隅と入隅で隣接辺を同一点に結ぶ。
  const normals=pts.map(([x,z],i)=>{
   const [a,b]=pts[(i+1)%n],r=Math.hypot(a-x,b-z)
   return [(z-b)/r,(a-x)/r]
  })
  const foot=pts.map(([x,z],i)=>{
   const [a,b]=normals[(i+n-1)%n],[u,v]=normals[i]
   const w=(right?.043:.028)/(1+a*u+b*v)
   return [x+w*(a+u),Math.min(58.626,z+w*(b+v))]
  })
  const plinth=[.786,.78,.751,right?1:0]
  const point=(j,h)=>[foot[j][0],h,foot[j][1]]
  for(let i=0;i<n;i++){
   p.setY(ids[i],.134)
   const j=(i+1)%n
   face(plinth,point(i,-.022),point(j,-.022),point(j,.135),point(i,.135))
  }
  if(right){
   // 外壁をこの一周に限り台座と同じ局所照明へ移す。端面は両側だけが手前に出る。
   const stone=[.954,.948,.906,2]
   const outer=i=>{
    const [x,z]=location27(p.getX(i),p.getZ(i))
    return [x,p.getY(i),Math.min(58.669,z)]
   }
   for(let j=32002*3;j<32310*3;j+=3){
    const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2)
    face(stone,outer(a),outer(b),outer(c))
    index.setX(j+1,a);index.setX(j+2,a)
   }
   index.needsUpdate=true
   for(const x of [13.266,13.595]){
    box(stone,x,.485,58.707,.125,.702,.098)
    box(plinth,x,.056,58.67,.053,.158,.1)
   }
  }
 }
 // 6月の昼の映像と建築写真の弧を描く客席。209の6台に限り、白い台と薄い木口に分離。
 const seats=ring.find(m=>m.userData.group===209&&m.geometry.attributes.position.count===1992)
 if(seats&&seats.geometry.index?.count===3596*3){
  const {index,attributes:{position}}=seats.geometry
  const top=[.807,.592,.352,4],base=[.953,.947,.918,3]
  for(const first of [628,1452,1692,2608,2652,2784]){
   const ids=index.array.subarray(first*3,(first+44)*3)
   const pts=new Map()
   for(const i of ids){
    if(pts.has(i))continue
    const [x,z]=location27(position.getX(i),position.getZ(i))
    const y=position.getY(i)
    if(x<.55||x>8.59||z<56.56||z>61.01||Math.min(Math.abs(y-.621),Math.abs(y+.007))>.002)break
    pts.set(i,[x,y,z])
   }
   if(pts.size!==24)continue
   for(let i=0;i<ids.length;i+=3){
    const tri=[pts.get(ids[i]),pts.get(ids[i+1]),pts.get(ids[i+2])]
    if(tri.every(p=>p[1]>.6)){face(top,...tri);continue}
    const [a,b]=tri.filter(p=>p[1]>.6)
    if(!b)continue
    const at=(p,h)=>[p[0],h,p[2]]
    face(base,at(a,-.007),at(b,-.007),at(b,.553),at(a,.553))
    face(top,at(a,.553),at(b,.553),b,a)
   }
   for(let i=0;i<ids.length;i+=3)ids[i+1]=ids[i+2]=ids[i]
   index.needsUpdate=true
  }
 }
 p.needsUpdate=true
 finish('花壇左右の台座',190,`
  float foot27=smoothstep(.004,.05,y)*(1.-.39*smoothstep(.085,.135,y));
  rgb=col*(.59+.26*diffuse)*(.65+.35*foot27)*mix(vec3(1.),vec3(.366,.348,.366),late);
  float strip27=exp(-abs(y-.119)*27.);
  if(k>.5&&k<1.5)rgb+=vec3(1.,.757,.461)*late*(.417+strip27*1.33);
  if(k>1.5){
   float occlusion27=.86+.14*smoothstep(.124,.359,y);
   vec3 wall27=col*(.77+.183*diffuse+.054*N.y);
   vec3 spill27=vec3(.263,.256,.309)+vec3(.23,.116,.042)*exp(-abs(y-.13)*8.);
   rgb=mix(wall27,spill27,late)*occlusion27;
   if(k>2.5){
    float joint27=exp(-38.*abs(y-.553));
    float toe27=exp(-16.*abs(y-.03));
    vec3 lamp27=vec3(.34,.227,.113)*exp(-.363*(z-56.));
    rgb=(rgb+lamp27*late)*(.995-.286*joint27-.205*toe27);
    if(k>3.5){
     float ring27=length(vec2(x-4.83,z-51.783));
     float wav27=sin(7.3*x+.39*sin(1.99*x));
     float fiber27=sin((ring27+1.9*y)*117.+wav27*1.55);
     float end27=1.-smoothstep(.003,.009,abs(fract((ring27+y)*7.)-.5));
     rgb*=.924+.047*wav27+(.058*fiber27-.213*end27)*(1.-smoothstep(4.,13.,length(P-cameraPosition)));
    }
   }
  }
 `)
}

// 公式10-3に見える仮設だけ。通行判定に使わない。
export function kuwaitQueue(ring,light){
 const name='P27 前庭・10-3の案内列'
 if(ring.some(m=>m.name===name))return
 planterFeet(ring,light)
 const P=[],C=[],I=[],v=(x,y,z)=>new T.Vector3(x,y,z)
 const r=2.652454*Math.PI/180,f=324/Math.tan(77.5575*Math.PI/360)
 function ground(u,y){
  const t=1.579415/((y-324)/f+.0005),s=(u-576)/f
  return v(83.057741+t*(Math.sin(r)+Math.cos(r)*s),0,92.60767+t*(-Math.cos(r)+Math.sin(r)*s))
 }
 function face(c,...points){
  const start=P.length/3
  for(const p of points){P.push(p.x,p.y,p.z);C.push(...c)}
  for(let j=2;j<points.length;j++)I.push(start,start+j-1,start+j)
 }
 function lathe(p,profile,steps){
  const point=(k,j)=>v(p.x+Math.cos(k*2*Math.PI/steps)*profile[j][0],profile[j][1],p.z+Math.sin(k*2*Math.PI/steps)*profile[j][0])
  for(let k=0;k<steps;k++)for(let j=1;j<profile.length;j++){
   const a=point(k,j-1),b=point(k,j),c=point(k+1,j),d=point(k+1,j-1)
   if(profile[j][0]===0)face(profile[j][2],a,b,d)
   else face(profile[j][2],a,b,c,d)
  }
 }
 const steel=[.529,.548,.579],dark=[.089,.092,.106],edge=[.34,.352,.371]
 const feet=[[16,466],[114,477],[136,482],[255,488],[281,494],[441,507],[492,511],[598,521],[642,520],[840,540]]
 const poles=feet.map(([u,y])=>ground(u,y))
 for(const p of poles){
  lathe(p,[[.174,0],[.174,.014,edge],[.159,.023,steel],[.022,.026,steel],[.022,.877,steel],[.035,.884,edge],[.035,.984,dark],[.028,.993,steel],[0,.993,steel]],12)
 }
 const green=[.222,.628,.428],pale=[.607,.773,.801]
 function tape(a,b,h,sag,tint,width){
  const start=poles[a],end=poles[b]
  function point(t){const p=start.clone().lerp(end,t);p.y=h-4*t*(1-t)*sag;return p}
  const n=sag>.03?18:3
  for(let i=0;i<n;i++){
   const p=point(i/n),q=point((i+1)/n),dy=v(0,width,0)
   face(tint,p,q,q.clone().add(dy),p.clone().add(dy))
  }
 }
 for(const [a,b] of [[0,2],[2,4],[4,5],[5,7],[7,9],[1,3],[3,6],[6,8]])tape(a,b,.907,.009,pale,.048)
 for(const [a,b,h] of [[0,2,.017],[2,3,.501],[4,5,.018],[5,7,.516],[7,9,.026]])tape(a,b,.568,h,green,.041)
 const red=[.815,.144,.17],white=[.893,.904,.91]
 const cones=[[146,382.8],[193,389],[235,381],[255,374],[263,390],[281,361],[294,365],[301,380],[310,373],[332,393],[340,367],[353,363],[366,382],[397,355],[34,414,1],[99,399,1],[115,401,1],[172,412,1],[213,399,1],[244,388,1],[347,389,1]]
 for(const [u,y,w] of cones){
  const p=ground(u,y),col=w?white:red
  const a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>v(p.x+.18*x,.026,p.z+.18*z))
  face(col,...a)
  for(let j=0;j<4;j++){
   const b=a[j],e=a[(j+1)%4]
   face(col,b,e,v(e.x,0,e.z),v(b.x,0,b.z))
  }
  lathe(p,[[.151,.026],[.127,.079,col],[.024,.679,col],[.022,.692,col],[0,.692,col]],10)
 }
 // 公式10-3。白帯から吊るした二枚。緑の帯は手前を通る。下の絵と判読できる英字だけ。
 for(const [a,b,t,w] of [[4,5,.138,.334],[7,9,.374,.409]]){
  const A=poles[a],B=poles[b],axis=B.clone().sub(A).normalize()
  const cen=A.clone().lerp(B,t),up=v(0,1,0),normal=axis.clone().cross(up)
  const at=(x,y,z)=>cen.clone().addScaledVector(axis,w*(x-.5)).addScaledVector(up,.948-w*y).addScaledVector(normal,z-.018)
  function strip(col,x,y,u,r,h,z){
   const k=h*.5/Math.hypot(u-x,r-y),dx=k*(r-y),dy=k*(x-u)
   face(col,at(x+dx,y+dy,z),at(x-dx,y-dy,z),at(u-dx,r-dy,z),at(u+dx,r+dy,z))
  }
  const ink=[.088,.104,.152],paper=[.879,.901,.934]
  strip(paper,.5,0,.5,.688,1,0)
  for(const u of [.036,.964])strip(ink,u,.031,u,.656,.014,.001)
  for(const y of [.031,.656])strip(ink,.036,y,.964,y,.014,.001)
  strip(green,.5,-.022,.5,.049,.257,.021)
  const glyphs=['00063655513000','124253554616050312','0602 0312425356','2012','20253646 0242','5140100102435455461605','20253646 0242','124253554616050312','0802 03124253554606']
  for(let i=0;i<glyphs.length;i++)for(const path of glyphs[i].split(' ')){
   const x=.191+i*.071
   for(let j=2;j<path.length;j+=2)strip(ink,x+path[j-2]*.01,.158+path[j-1]*.011,x+path[j]*.01,.158+path[j+1]*.011,.011,.002)
  }
  for(const x of [.237,.413,.589,.765]){
   const bar=(u,y,q,h,w)=>strip(ink,x+u,y,x+q,h,w,.003)
   bar(0,.366,0,.422,.071);bar(0,.43,0,.529,.079)
   for(const s of [-1,1]){
    bar(s*.02,.511,s*.05,.621,.037)
    bar(s*.02,.442,s*.077,x===.237?.382:.51,.028)
   }
  }
  for(const u of [.31,.69])strip([.705,.108,.119],u,.352,1-u,.623,.053,.004)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 // 固定案内面の転送後解放で position・uv・index を揃える。
 g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(P.length/3*2),2))
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setIndex(I);g.computeVertexNormals();g.computeBoundingBox()
 const m=new T.Mesh(g,light.material(10,null,[1,1,1],true))
 m.name=name;m.userData.group=103
 const eye=new T.Vector3()
 m.onBeforeRender=(_r,_s,camera)=>{eye.setFromMatrixPosition(camera.matrixWorld);g.setDrawRange(0,g.boundingBox.distanceToPoint(eye)<34?I.length:0)}
 ring.push(m)
}
