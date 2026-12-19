// P28 南端。正面の列と巻き込む壁を共通の基準に置き、文字・継ぎ目と見付けを分ける。
import * as T from './lib/three.module.min.js'
import {courtBlocked,bambooCourt} from './bamboo-court.js'
import {bambooRows,bambooEdges} from './bamboo-type.js'
import {boards,cut,sides,back} from './bamboo-frame.js'
const origin=[68.39,67.02],c=.9526/(.9526**2+.3043**2),s=-.3043/(.9526**2+.3043**2)
function letters(){
 const a=atob(bambooEdges),items=[]
 let k=0
 const next=()=>a.charCodeAt(k++)
 while(k<a.length){
  const m=next(),points=[],faces=[]
  for(let i=0;i<m;i++){
   const n=next(),rings=[]
   for(let j=0;j<n;j++){
    const l=next()+256*next(),q=[]
    for(let t=0;t<l;t++)q.push(new T.Vector2(next()/255-.5,next()/255-.5))
    rings.push(q)
   }
   const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),offset=points.length
   for(const [a,b,c] of tris)faces.push(a+offset,b+offset,c+offset)
   for(const r of rings)points.push(...r)
  }
  items.push({points,faces})
 }
 return items
}
const honey=[.805,.596,.394],cutEnd=[.643,.425,.274],charcoal=[.141,.117,.106]
// 実写の据付位置と点群の段差を対応付けた埋込灯。左5灯は欠測のため写真の逆投影を優先。
const feet=[[-13.232,-7.202],[-12.301,-7.065],[-11.596,-6.927],[-10.798,-6.712],[-10.011,-6.447],[-9.085,-6.045],[-8.305,-5.715],[-7.695,-5.375],[-7.025,-4.935],[-6.435,-4.505],[-5.865,-4.075],[-5.145,-3.575],[-4.475,-3.105],[-3.945,-2.535],[-3.375,-1.895],[-2.825,-1.235]]
function lights(at,idx,ground){
 const level=(x,z)=>ground(origin[0]+c*x+s*z,origin[1]-s*x+c*z)
 const contour=[]
 for(const [i,[x,z,h,e,f]]of boards.slice(0,16).entries()){
  const a=i===0?x:Math.max(x,boards[i-1][3]-.004)
  contour.push(new T.Vector2(a,z-.002),new T.Vector2(e,f-.002))
 }
 const edge=[]
 for(let i=0;i<feet.length;i++){
  const [x,z]=feet[i],k=feet[Math.min(i+1,15)],j=feet[Math.max(i-1,0)]
  const angle=Math.atan2(k[1]-j[1],k[0]-j[0])
  const t=i===0?-.37:i===15?.359:0
  edge.push(new T.Vector2(x-Math.sin(angle)*.221+Math.cos(angle)*t,z+Math.cos(angle)*.221+Math.sin(angle)*t))
 }
 contour.push(...edge.reverse())
 const tris=T.ShapeUtils.triangulateShape(contour,[])
 const ids=contour.map(({x,y:z})=>at([x,level(x,z)+.011,z],0,3,[.821,.795,.731]))
 for(const [i,j,k]of tris)idx.push(ids[i],ids[k],ids[j])
 const rim=[.389,.349,.294],inner=[.164,.147,.126],lens=[.24,.219,.189]
 for(const [x,z]of feet){
  const h=level(x,z)+.011
  const mid=at([x,h+.024,z],0,5,lens)
  let last
  for(let j=0;j<=32;j++){
   const a=j*Math.PI/16,u=Math.cos(a),v=Math.sin(a)
   const point=(r,y,type,color)=>at([x+r*u,h+y,z+r*v],r,type,color)
   const now=[point(.148,0,4,inner),point(.136,.009,4,rim),point(.125,.015,4,rim),point(.119,.019,4,rim),point(.118,.0185,4,inner),point(.118,.0185,5,lens)]
   if(last){
    for(let k=0;k<4;k++)idx.push(last[k],last[k+1],now[k],now[k],last[k+1],now[k+1])
    idx.push(mid,now[5],last[5])
   }
   last=now
  }
 }
}

// 西側階段の列。元の角柱の面を長手に裁ち、両端だけ面を落とす。
// 柱脚・頂部・梁との接続位置を保つため、下2mと上端で面取りをゼロへ戻す。
function westPiers(src,at,idx){
 const {index:{array:I},attributes:{position:p}}=src.geometry
 const groups=[[3675,3676,4096,4100,31322,31323,31877,31878],[3683,4259,4731,4732,4736,28993,28994,31374],[3684,3685,4737,4738,4740,28991,28992,31367],[3690,3691,4742,4744,7865,7866,31357,31364],[3692,3693,4746,4748,4749,28989,28990,31356],[3225,3226,4751,4753,4754,28987,28988,31349],[3700,3701,4756,4757,4762,28985,28986,31342],[3704,3705,4766,4769,28983,28984,31334,31340],[3710,3711,4503,4504,4506,29163,29164,31663],[3712,3713,4508,4509,4512,4513,29161,29162],[3718,3719,4516,4518,4519,29159,29160,31652],[3720,3721,4522,4524,4525,29157,29158,31648],[3726,3727,4528,4530,29155,29156,31639,31640],[3728,3729,4532,4534,7782,7783,31631,31634],[3741,3742,4536,4537,4538,29153,29154,31627]]
 const staged=[]
 for(const [k,faces] of groups.entries()){
  const x=-26.787-.01545*k,z=-1.082-1.2003*k
  for(const j of faces){
   const poly=[]
   for(let a=0;a<3;a++){
    const id=I[3*j+a],X=p.getX(id)-origin[0],Z=p.getZ(id)-origin[1]
    const u=.9526*X+.3043*Z-x,v=.9526*Z-.3043*X-z
    if(Math.abs(u)>.141||Math.abs(v)>.141)return
    poly.push([u,p.getY(id),v])
   }
   const span=a=>Math.max(...poly.map(p=>p[a]))-Math.min(...poly.map(p=>p[a]))
   const axis=span(0)>span(2)?0:2
   if(span(1)<8||span(axis)<.236||span(2-axis)>.009)return
   staged.push({j,poly,axis,x,z,k})
  }
 }
 for(const {j,poly,axis,x,z,k:pier} of staged){
  function clip(path,d,b,sign){
   const out=[]
   for(let i=0;i<path.length;i++){
    const a=path[i],q=path[(i+1)%path.length]
    if((a[d]-b)*sign>=0)out.push(a)
    if((a[d]-b)*(q[d]-b)<0)out.push(a.map((v,t)=>v+(q[t]-v)*(b-a[d])/(q[d]-a[d])))
   }
   return out
  }
  const tone=axis===0?[.618,.396,.244]:[.459,.286,.176]
  const top=Math.max(...staged.filter(a=>a.k===pier).flatMap(a=>a.poly.map(q=>q[1])))
  const stops=[-1,-.112,.112,1],levels=[-1,2,2.17,top-.55,top+1]
  for(let h=1;h<levels.length;h++)for(let col=1;col<stops.length;col++){
   const a=clip(clip(poly,axis,stops[col-1],1),axis,stops[col],-1)
   const b=clip(clip(a,1,levels[h-1],1),1,levels[h],-1)
   if(b.length<3)continue
   const row=b.map(([u,y,v])=>{
    const e=Math.abs(axis===0?u:v)>.113
    const k=e?Math.max(0,Math.min(1,(y-2)/.17,(top-y-.25)/.3)):0
    return at([x+u*(1-.046*k),y+src.position.y,z+v*(1-.046*k)],axis===0?u:v,2.36+.008*pier,e?[.522,.337,.206]:tone)
   })
   for(let t=2;t<row.length;t++)idx.push(row[0],row[t-1],row[t])
  }
  I[3*j+1]=I[3*j+2]=I[3*j]
 }
 src.geometry.index.needsUpdate=true
}

function build(light,near,ground,src){
 const xyz=[],uv=[],rgb=[],idx=[]
 function at([x,y,z],u=0,v=2,col=cutEnd){
  xyz.push(origin[0]+x*c+z*s,y,origin[1]-x*s+z*c)
  uv.push(u,v);rgb.push(...col)
  return xyz.length/3-1
 }
 function face(a,b,c,d){
  idx.push(a,b,d,b,c,d)
 }
 const glyphs=near?letters():[]
 for(const [i,[x,z,h,X,Z,H]]of boards.entries()){
  const w=Math.hypot(X-x,Z-z),l=(X-x)/w,r=(Z-z)/w
  function p(u,y,v=0,kind=0,color=honey){
   return at([x+l*u-r*v,y,z+r*u+l*v],u-w/2,kind===0?-(i+1):kind,color)
  }
  // 3D都市モデルの上端は斜めに切られている。板同士のすき間を埋めない。
  const total=Math.min(h,H),levels=near?[-.025,7.531,7.54,7.549,12.971,12.98,12.989,total]:[-.025,total]
  for(let j=1;j<levels.length;j++){
   const top=j===levels.length-1,b=levels[j-1],t=levels[j]
   function cap(u){return top?h+(H-h)*u/w:t}
   let old
   // 竹簡の両端を面取りし、墨書の下は平らに保つ。実景b1・b19。
   const rim=near?[[0,0,.57],[.006,.008,.76],[.015,.013,.95],[.029,.016,1.04],[.063,.016,1]]:[[0,0,.72],[.034,.016,1]]
   const strip=[...rim,...rim.slice().reverse().map(([u,v,k])=>[w-u,v,k])]
   function sample(u,y,v,k){
    const joint=y===7.54||y===12.98
    // 上下の木口と長手の溝が交差する所でも隣の板に張り出さない。
    return p(u,y,joint?v*.37:v,0,honey.map(a=>a*k*(joint?.72:1)))
   }
   for(const [u,v,k] of strip){
    const a=sample(u,b,v,k),d=sample(u,cap(u),v,k)
    if(old)face(old[0],a,d,old[1])
    old=[a,d]
   }
  }
  // 西階段の曲面。実景b1と板30の前の測点。首と筒、奥に下がる開口を分ける。
  if(near&&i===30){
   const body=[.858,.834,.791],metal=[.562,.534,.501],dark=[.172,.171,.183]
   let prev
   for(const [d,h,R,tint] of [[.014,3.92,.063,metal],[.046,3.92,.063,metal],[.053,3.92,.039,body],[.113,3.906,.039,body],[.113,3.906,.102,body],[.212,3.88,.102,body],[.221,3.878,.108,metal],[.264,3.867,.108,body],[.269,3.866,.097,body],[.269,3.866,.084,dark],[.245,3.872,.081,dark]]){
    const row=[]
    for(let j=0;j<16;j++){
     const a=j*Math.PI/8,b=R*Math.sin(a)
     row.push(p(.405+R*Math.cos(a),h+b*.971,d+b*.241,4,tint))
    }
    if(prev)for(let j=0;j<16;j++)face(prev[j],row[j],row[(j+1)%16],prev[(j+1)%16])
    prev=row
   }
   const center=p(.405,3.872,.245,4,dark)
   for(let j=0;j<16;j++)idx.push(center,prev[j],prev[(j+1)%16])
  }
  if(i===0){
   // 点群で旧前面と別に確認した最左端。背後の壁までを小口で閉じる。
   for(const u of [0,w]){
    const y=u?H:h,d=-8.194-(u?Z:z)
    face(p(u,-.025,0,2,cutEnd),p(u,-.025,d,2,cutEnd),p(u,y,d,2,cutEnd),p(u,y,0,2,cutEnd))
   }
  }
  if(!near)continue
  for(const [row,seq,y0,y1,width,height,shift]of bambooRows)if(row===i){
   for(const [j,g]of seq.entries()){
    const {points,faces}=glyphs[g],offset=xyz.length/3
    const y=T.MathUtils.lerp(y0,y1,j/(seq.length-1))
    for(const a of points)p(w/2+shift+a.x*width,y+a.y*height,.01684,1,charcoal)
    for(const t of faces)idx.push(t+offset)
   }
  }
 }
 // 164面の小口。板ごとの前縁からの距離で奥に入るほど暗くする。
 for(const points of sides){
  let nearest=null,best=.006
  for(const [x,z,h,X,Z] of boards.slice(1,16)){
   const w=Math.hypot(X-x,Z-z),l=(X-x)/w,r=(Z-z)/w
   for(const end of [0,w]){
    const d=points.map(([a,y,b])=>[(a-x)*l+(b-z)*r-end,(a-x)*r-(b-z)*l])
    const err=Math.max(...d.map(([u])=>Math.abs(u)))
    if(err<best&&d.every(([,v])=>v>-.004&&v<.255)){
     best=err;nearest=d
    }
   }
  }
  for(const [j,p] of points.entries()){
   const depth=nearest?Math.max(0,nearest[j][1]):0
   const tone=nearest?honey.map(v=>v*(.86-.32*Math.min(1,depth/.25))):honey
   idx.push(at(p,depth,nearest?2.2:2,tone))
  }
 }
 if(!near)for(const points of back)for(const p of points)idx.push(at(p,0,2,[.413,.322,.225]))
 if(near&&src)westPiers(src,at,idx)
 // 実景b1。西列上部の淡い面は既存の弧を保ち、柱との取り合いを暗くする。
 if(near&&src){
  const {index:{array:I},attributes:{position:p}}=src.geometry
  // 西階段の角柱の上に続く縦目地。上下を既存の弧の内側へ収める。
  for(const [k,[lo,hi]] of [[10.642,16.316],[10.279,15.943],[9.941,15.579],[9.639,15.225],[9.378,14.882],[9.163,14.548],[8.997,14.224],[8.874,13.91],[8.793,13.606],[8.748,13.312],[8.738,13.027],[8.76,12.752],[8.812,12.486],[8.889,12.23]].entries()){
   const z=-1.082-1.2003*k,x=-26.567+.01288*z
   let last
   for(const [u,d,b] of [[-.037,-.005,.36],[-.028,.011,.53],[.028,.011,.53],[.037,-.005,.36]]){
    const point=y=>at([x+d,y,z+u],0,2.54,[b*.86,b*.91,b])
    const bottom=point(lo),top=point(hi)
    if(last)face(last[0],last[1],top,bottom)
    last=[bottom,top]
   }
  }
  const panels=[3632,3634,3635,3639,3642,3643,10332,10333,10334,10335,10473,10474,10475,10476,10477,10478,10479,10480,10481,10482,10483,10484,10485,10486,10487,10488,10489,10490,10491,10492,10493,10494,10495,10496,10497,10498,10499,10500,10501,10502,10503,10504,10505,10506,10507,10508,10509,10510,10511,10512,10513,10514,10515,10516,10517,10518,10519,10520,10521,10522,10523,10524,10525,10526,10527,10528,10529,10530,10531,10532,10533,10534,10535,10536,10537,10538,10539,10540,10541,11347,11348,13252,13253,13254,13255,13256,13257,13258,13259,13260,13261,13262,13263,13264,13265,13266,13267]
  for(const j of panels){
   const a=3*j
   for(let k=a;k<a+3;k++){
    const i=I[k],x=p.getX(i),z=p.getZ(i)
    const v=.9526*(z-origin[1])-.3043*(x-origin[0])
    const u=Math.abs((v+1.082)/1.2003-Math.round((v+1.082)/1.2003))
    const t=.73+.27*Math.max(0,Math.min(1,(u-.105)*4))
    idx.push(xyz.length/3)
    xyz.push(x,p.getY(i)+src.position.y,z)
    uv.push(0,2.54);rgb.push(.77*t,.683*t,.636*t)
   }
   I[a+1]=I[a+2]=I[a]
  }
 }
 if(near)lights(at,idx,ground)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(xyz.length/3).fill(66),1))
 geo.setIndex(idx);geo.computeBoundingSphere()
 const mat=light.material(0,null,[1,1,1],true,true)
 // 近くの文字だけを4深度単位手前に寄せる。遠方の同一画素で下地との順番が入れ替わるのを防ぐ。
 mat.vertexShader=mat.vertexShader.replace('gl_Position=projectionMatrix*viewMatrix*world;',
  'gl_Position=projectionMatrix*viewMatrix*world; if(uv.y>.5&&uv.y<1.5) gl_Position.z-=4.768372e-7*gl_Position.w;')
 // 板目の長手と継ぎ目。格子や文字の画像はサンプルしない。
 mat.fragmentShader=mat.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;',`
    vec2 a=P.xz*25.74;
    float chipWidth=length(fwidth(a));
    // 西の角柱は正面も側面も柱芯から測る。投影方向による木目の伸びを防ぐ。
    bool pier28=U.y>2.34&&U.y<2.49;
    float along=(U.y<.1||pier28)?U.x:P.x*.832+P.z*.51;
    float footprint=max(.0005,fwidth(along));
    float joinWidth=max(.0001,fwidth(P.y));
    // 実景b1。板ごとに繊維の始点をずらし、長手は継ぎ目で切る。
    float board28=pier28?floor((U.y-2.36)*125.+.5)+36.:max(-U.y,0.);
    float course28=(U.y<2.3?step(7.54,P.y)+step(12.98,P.y):0.);
    vec2 start28=fract(vec2(board28*.61803+course28*.347,board28*.41421+course28*.219));
    float fiber=texture2D(grain,start28+vec2(along*2.92,P.y*.118)).r;
    float fine=texture2D(grain,start28.yx+vec2((along+.006*fiber)*12.5,P.y*.194)).g;
    if(abs(U.y-3.)<.1){
      float nearD=2.,nextD=2.,tone=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 cell=floor(a)+vec2(float(i),float(j));
        vec2 stone=cell+.19+.62*vec2(woodSeed(cell),woodSeed(cell+3.22));
        float d=length(a-stone);
        if(d<nearD){nextD=nearD;nearD=d;tone=woodSeed(cell-.91);}
        else nextD=min(d,nextD);
      }
      float chip=.811+.23*tone+.187*(1.-smoothstep(.15,.7,nearD));
      chip*=.726+.274*smoothstep(.012,.13,nextD-nearD);
      base*=mix(chip,.948,smoothstep(.27,1.14,chipWidth));
    }else if(U.y<2.5&&abs(U.y-1.)>.1){
      fine=mix(fine,.5,smoothstep(.024,.112,footprint));
      float detail28=1.-smoothstep(.009,.066,footprint);
      float line28=(fine-.5)*detail28;
      base*=.968+.188*fiber+vec3(.192,.247,.293)*line28;
      float joinY=min(abs(P.y-7.54),abs(P.y-12.98));
      float joinAlpha=min(1.,.009/joinWidth);
      float joint=1.-smoothstep(.003,.007+joinWidth,joinY);
      if(U.y<2.3)base*=1.-.43*joint*joinAlpha;
      base*=1.-.18*(1.-smoothstep(.0,.02+footprint,.398-abs(along)))*float(U.y<.1);
      gloss=clamp(.071+.075*line28,.036,.108);
    }`)
 mat.fragmentShader=mat.fragmentShader.replace('fixtures=facadeLight(P,n,view,base,sampleGrit);',`
     float ray=peak(U.x/(.127+.129*max(P.y,0.)))*peak((P.y-1.05)*.358);
     float up=(U.y>2.1&&U.y<2.3?.57:U.y>1.5?.44:1.)*(.662+.652*ray+.18*peak((P.y-12.53)*.43));
     if(U.y>2.34&&U.y<2.49){
       // 柱の長辺に沿う面と直交面の間で照り返しを連続させる。
       float across28=abs(dot(n.xz,vec2(.9526,.3043)));
       float rim28=4.*across28*(1.-across28);
       up*=.99-.21*across28+.14*rim28;
     }
     fixtures=base*vec3(1.11,.87,.593)*up;
     if(U.y>2.5)fixtures=base*vec3(.623,.417,.264);
     if(U.y>4.5)fixtures=vec3(1.622,1.14,.527)*(.72+.28*(1.-smoothstep(.056,.118,U.x)));`)
 const m=new T.Mesh(geo,mat)
 m.name='P28 竹簡'
 m.userData.group=48
 return m
}
export function southSlips(meshes,light,near,ground){
 const m=meshes.find(m=>m.userData.group===48&&m.userData.label===(near?'3-48-0':'2-2-0'))
 if(!m||m.geometry.index.count!==(near?35694:379)*3)return
 const replacement=build(light,near,ground,m),a=m.geometry.index.array
 for(const j of (near?cut:[63,64]))a[3*j+1]=a[3*j+2]=a[3*j]
 m.geometry.index.needsUpdate=true
 meshes.push(replacement)
 if(near)meshes.push(bambooCourt(light,m))
}
// 入口の屋根の下を通路として扱う粗い歩行地図では、個別の竹簡が抜ける。
// 板ごとに端まで距離を測る。階段・回廊・敷石上の空き領域を一括では塞がない。
export function bambooBlocked(X,Z){
 if(courtBlocked(X,Z))return true
 if(X<45||X>74||Z<45||Z>69)return false
 const dx=X-origin[0],dz=Z-origin[1]
 const u=dx*.9526+dz*.3043,v=dz*.9526-dx*.3043
 if(u< -23.3||u>.12||v< -13.66||v>.36)return false
 for(const [x,z,h,r,q]of boards){
   if(u<Math.min(x,r)-.55||u>Math.max(x,r)+.55||v<Math.min(z,q)-.55||v>Math.max(z,q)+.55)continue
   const a=r-x,b=q-z,d=Math.hypot(a,b)
   const l=((u-x)*a+(v-z)*b)/d,w=((v-z)*a-(u-x)*b)/d
   const face=Math.max(0,w,-w-.25),end=Math.max(0,-l,l-d)
   if(face*face+end*end<.081225)return true
 }
 return (u+14.86)**2+(v+1.067)**2<1.17**2||(u+1.35)**2+(v+1.073)**2<1.17**2
}
