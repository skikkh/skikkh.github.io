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
  const h=level(x,z)
  const mid=at([x,h+.027,z],0,5,lens)
  let last
  for(let j=0;j<=32;j++){
   const a=j*Math.PI/16,u=Math.cos(a),v=Math.sin(a)
   const point=(r,y,type,color)=>at([x+r*u,h+y,z+r*v],r,type,color)
   const now=[point(.148,0,4,inner),point(.148,.027,4,rim),point(.144,.032,4,rim),point(.121,.032,4,rim),point(.118,.027,4,inner),point(.118,.027,5,lens)]
   if(last){
    for(let k=0;k<4;k++)idx.push(last[k],last[k+1],now[k],now[k],last[k+1],now[k+1])
    idx.push(mid,now[5],last[5])
   }
   last=now
  }
 }
}

function build(light,near,ground){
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
   return at([x+l*u-r*v,y,z+r*u+l*v],u-w/2,kind,color)
  }
  // 3D都市モデルの上端は斜めに切られている。板同士のすき間を埋めない。
  const total=Math.min(h,H),levels=near?[-.025,7.54,12.98,total]:[-.025,total]
  for(let j=1;j<levels.length;j++){
   const top=j===levels.length-1,b=levels[j-1],t=levels[j]
   function cap(u){return top?h+(H-h)*u/w:t}
   let old
   for(const [u,v] of (near?[[0,0],[.005,.004],[w-.005,.004],[w,0]]:[[0,0],[w,0]])){
    const a=p(u,b,v),d=p(u,cap(u),v)
    if(old)face(old[0],a,d,old[1])
    old=[a,d]
   }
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
    for(const a of points)p(w/2+shift+a.x*width,y+a.y*height,.00484,1,charcoal)
    for(const t of faces)idx.push(t+offset)
   }
  }
 }
 for(const points of sides)for(const p of points)idx.push(at(p,0,2,honey))
 if(!near)for(const points of back)for(const p of points)idx.push(at(p,0,2,[.413,.322,.225]))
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
    float along=U.y<.1?U.x:P.x*.832+P.z*.51;
    float footprint=max(.0005,fwidth(along));
    float joinWidth=max(.0001,fwidth(P.y));
    float fiber=texture2D(grain,vec2(along*2.92,P.y*.118)).r;
    float fine=texture2D(grain,vec2(along*10.15,P.y*.25)).g;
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
      base*=.909+.185*fiber+.126*fine;
      float joinY=min(abs(P.y-7.54),abs(P.y-12.98));
      float joinAlpha=min(1.,.009/joinWidth);
      float joint=1.-smoothstep(.003,.007+joinWidth,joinY);
      base*=1.-.43*joint*joinAlpha;
      base*=1.-.18*(1.-smoothstep(.0,.02+footprint,.398-abs(along)))*float(U.y<.1);
      gloss=.071;
    }`)
 mat.fragmentShader=mat.fragmentShader.replace('fixtures=facadeLight(P,n,view,base,sampleGrit);',`
     float ray=peak(U.x/(.127+.129*max(P.y,0.)))*peak((P.y-1.05)*.358);
     float up=(U.y>1.5?.44:1.)*(.662+.652*ray+.18*peak((P.y-12.53)*.43));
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
 const replacement=build(light,near,ground),a=m.geometry.index.array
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
