// C01　開館後の9月9日。11-2 の中庭壁を原点にし、11-1と11-5の実測壁を別の軸に取る。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {attachDetail} from './detail-assets.js'
const north=[0,0,1,0],west=[14.24387,16.793005,-.46175879,.88700554],gate=[25.290606,11.658396,.36117345,.93249865]
const to=([a,b,c,s],x,z)=>[a+c*x+s*z,b-s*x+c*z]
const from=([a,b,c,s],x,z)=>[c*(x-a)-s*(z-b),s*(x-a)+c*(z-b)]
const origin=[215.0770569,-161.8961487,.5411655,.84091611]
const H=3.698,F=.136,pi=Math.PI,cos=Math.cos,sin=Math.sin
const domeX=16.25,domeZ=6.71,R=3.56
const bays=[[4.23,9.32],[10.35,12.87],[13.66,16.18],[16.98,19.5],[20.26,22.73],[23.63,25.86]]
const stalls=[[.65,3.41],[4.12,6.69],[7.27,9.84],[10.41,12.72],[13.62,16.49]]
const openings=[...bays.map(([a,b])=>[a,b,.102,2.65]),[7.27,9.48,3.65,6.02]]
const shops=[...stalls.map(([a,b])=>[a,b,.102,2.65]),[14.03,15.96,3.65,6.02]]
const hall=[[-.79,.79,.11,2.24],[-6.97,-4.04,.1,2.42],[3.98,7.09,.1,2.48]]
// 窓の切出し後に残る三角形の属性を補間。指定した壁の同一平面に限る。
function openWalls(base,edge){
 const g=base.geometry,I=g.index.array,P=g.attributes.position
 if(!edge||I.length<7097*3||!base.getObjectByName('外装130'))return false
 const A=Object.entries(g.attributes),more=A.map(()=>[]),add=[]
 const side=(p,j,t,sign)=>{
  const out=[]
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],u=sign*(a[j]-t),v=sign*(b[j]-t)
   if(u>=0)out.push(a)
   if(u*v<0)out.push(a.map((n,k)=>n+(b[k]-n)*u/(u-v)))
  }
  return out
 }
 function keep(p){
  if(p.length<3)return
  const n=more[0].length/A[0][1].itemSize
  p.forEach((v,i)=>{
   let k=2
   for(let j=0;j<A.length;j++)for(let l=0;l<A[j][1].itemSize;l++)more[j].push(v[k++])
   if(i>1)add.push(n,n+i-1,n+i)
  })
 }
 const point=(i,basis)=>from(basis,...from(origin,P.getX(i),P.getZ(i)))
 const marked=[]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  const j=i/3
  if(j>=4778&&j<=4789){
   if([0,1,2].every(k=>Math.abs(point(I[i+k],north)[1]-20.23)<.1))marked.push(i)
   continue
  }
  if(j===302||j===303){
   if([0,1,2].every(k=>Math.abs(point(I[i+k],gate)[0])<1.18))marked.push(i)
   continue
  }
  if((j<1248||j>1254)&&j!==3796&&j!==3800&&j<7097)continue
  for(const [basis,z,holes]of [[north,0,openings],[west,0,shops],[gate,-4.0475,hall]]){
   const ix=[I[i],I[i+1],I[i+2]],qs=ix.map(id=>point(id,basis))
   if(qs.some(v=>Math.abs(v[1]-z)>.006))continue
   let poly=ix.map((id,k)=>[qs[k][0],P.getY(id),...A.flatMap(([,a])=>Array.from(a.array.subarray(id*a.itemSize,(id+1)*a.itemSize)))])
   let hit=false,pieces=[poly]
   for(const [l,r,b,t]of holes){
    const rest=[]
    for(poly of pieces){
     if(poly.every(v=>v[0]<=l)||poly.every(v=>v[0]>=r)||poly.every(v=>v[1]<=b)||poly.every(v=>v[1]>=t)){rest.push(poly);continue}
     hit=true
     for(const [axis,limit,sign] of [[0,l,1],[0,r,-1],[1,b,1],[1,t,-1]]){
      const part=side(poly,axis,limit,-sign)
      if(part.length>2)rest.push(part)
      poly=side(poly,axis,limit,sign)
     }
    }
    pieces=rest
   }
   if(hit){pieces.forEach(keep);marked.push(i)}
   break
  }
 }
 if(marked.length<14)return false
 for(const i of marked)I[i+1]=I[i+2]=I[i]
 // 同じ11群の他館が保持する索引参照を変えない。切出した残りの壁だけを子部材にする。
 g.index.needsUpdate=true
 const wall=new T.BufferGeometry()
 for(const [i,[key,a]]of A.entries())wall.setAttribute(key,new T.BufferAttribute(new a.array.constructor(more[i]),a.itemSize,a.normalized))
 wall.setIndex(add)
 const trim=new T.Mesh(wall,base.material)
 trim.name='C01 開口周囲の既存壁';trim.userData.group=11
 attachDetail(base,trim)
 // 第16便の金門の奥の閉じた板だけを外す。左右欄間の造作は維持。
 edge.geometry.setDrawRange(6,edge.geometry.index.count-6)
 return true
}
const gold=0xeab13a,lightGold=0xffdb72,bronze=0x956028,wood=0x673720,dark=0x371d16,
 ivory=0xffefd6,wall=0xfff1d8,red=0xc21a32,black=0x292123,brass=0xc48d3a,steel=0x66636a
export function nepalVisit(meshes,light,mobile,ring){
 const base=meshes.find(m=>m.userData.label==='3-11-0'),edge=meshes.find(m=>m.name==='第16便130 中庭の対の窓と金門')
 if(!base||meshes.nepalAccess||!openWalls(base,edge))return
 let B=north,room=0,positions=[],uv=[],rgb=[],flags=[],index=[]
 const atlas=document.createElement('canvas')
 const scale=mobile?.75:1
 atlas.width=1536*scale;atlas.height=1024*scale
 const ctx=atlas.getContext('2d')
 ctx.scale(scale,scale)
 const blockers=[],floors=[],glass=[]
 // x,zは各棟のローカル座標。通れる矩形と障害物は造作と同時に定義する。
 function floor(l,r,a,b,y=F){floors.push([B,l,r,a,b,y])}
 function stop(l,r,a,b,lo=-1,hi=3){blockers.push([B,l,r,a,b,lo,hi])}
 function turn(x,z,angle,fn){
  const prev=B,[a,b]=to(B,x,z),c=cos(angle),s=sin(angle)
  B=[a,b,B[2]*c-B[3]*s,B[3]*c+B[2]*s];fn();B=prev
 }
 // style 1 金工、2 灯具、3 組積、4 床、5 木、6 印刷、7 ガラス、8 布、9 室内床、10 横葺き、12 測量金工、13 測量煉瓦
 function face(a,b,c,d,color,style=0,area=null){
  const n=positions.length/3
  for(const p of [a,b,c,d]){
   if(!p)continue
   const [x,y,z]=p,[X,Z]=to(origin,...to(B,x,z))
   positions.push(X,y,Z)
   if(area){const [u,v,w,h]=area;uv.push((u+(p===b||p===c?w-1:1))/1536,1-(v+(p===a||p===b?h-1:1))/1024)}
   else if(style===12)uv.push(p[3],p[4])
   else uv.push(x+z,y)
   rgb.push(color>>16,(color>>8)&255,color&255)
   flags.push(style,room)
  }
  index.push(n,n+1,n+2)
  if(d)index.push(n,n+2,n+3)
 }
 function front(l,r,h,t,z,k,style=0,area){
  face([l,h,z],[r,h,z],[r,t,z],[l,t,z],k,style,area)
 }
 function pane(l,r,h,t,z){
  for(const [x,y]of [[l,h],[r,h],[r,t],[l,h],[r,t],[l,t]]){
   const [X,Z]=to(origin,...to(B,x,z))
   glass.push(X,y,Z)
  }
 }
 function flat(l,r,a,b,h,k,s=0,area){
  face([l,h,b],[r,h,b],[r,h,a],[l,h,a],k,s,area)
 }
 function box(l,r,h,t,a,b,k,s=0){
  front(l,r,h,t,b,k,s);front(r,l,h,t,a,k,s)
  flat(l,r,a,b,t,k,s);flat(l,r,b,a,h,k,s)
  for(const x of [l,r])face([x,h,a],[x,h,b],[x,t,b],[x,t,a],k,s)
 }
 function lathe(x,z,profile,color,segments=12,style=1,ratio=1){
  let old
  if(mobile&&segments>5&&segments<24)segments=Math.max(5,Math.round(segments*.72))
  for(const [y,r,k=color]of profile){
   const ring=[]
   for(let i=0;i<segments;i++){
    const a=2*pi*i/segments
    ring.push([x+r*cos(a),y,z+r*ratio*sin(a)])
   }
   if(old)for(let i=0;i<segments;i++){
    const j=(i+1)%segments
    if(!r)face(old[i],old[j],ring[i],null,k,style)
    else if(old[i][0]===old[j][0]&&old[i][2]===old[j][2])face(old[i],ring[j],ring[i],null,k,style)
    else face(old[i],old[j],ring[j],ring[i],k,style)
   }
   old=ring
  }
 }
 function post(x,z,a,b,r,k,s=0,n=8){lathe(x,z,[[a,r],[b,r],[b,0]],k,n,s)}
 function rod(a,b,w,k,s=0){
  const [x,y,z]=a,[u,v,d]=b,len=Math.hypot(u-x,d-z)
  if(len<.001){post(x,z,y,v,w*.52,k,s,5);return}
  const t=w/(2*Math.hypot(len,v-y)),dx=(u-x)/len,dz=(d-z)/len
  const at=(p,i,j)=>[p[0]+dz*w*i*.5+dx*(v-y)*j*t,p[1]-len*j*t,p[2]-dx*w*i*.5+dz*(v-y)*j*t]
  for(const [i,j]of [[1,1],[-1,1],[-1,-1],[1,-1]])face(at(a,i,j),at(b,i,j),at(b,-j,i),at(a,-j,i),k,s)
 }
 function ball(x,y,z,r,h,k,s=1,n=8){
  lathe(x,z,[[y-h,0],[y-h*.68,r*.72],[y,r],[y+h*.68,r*.72],[y+h,0]],k,n,s)
 }
 function emit(name){
  if(!index.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
  g.setAttribute('nepal',new T.Uint8BufferAttribute(flags,2))
  g.setIndex(index)
  const mesh=new T.Mesh(g,mat);mesh.name='C01 '+name;mesh.userData.group=11
  meshes.push(mesh)
  positions=[];index=[];flags=[];rgb=[];uv=[]
 }
 const tex=new T.CanvasTexture(atlas)
 tex.anisotropy=4
 const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,nepalPrint:{value:tex},nepalSkin:base.material.uniforms?.tex||{value:tex}},
 vertexShader:'attribute vec2 nepal; varying vec2 surface;\n'+vert.replace('U=uv;','U=uv;surface=nepal;'),
 fragmentShader:varying+air+`
 uniform float captureFloor;
 uniform sampler2D nepalPrint,nepalSkin;
 varying vec2 surface;
 float noiseN(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
 vec3 blockN(vec2 uv,vec2 size,vec3 k,float joint){
  vec2 q=uv/size;
  q.x+=.5*mod(floor(q.y),2.);
  vec2 v=min(fract(q),1.-fract(q))*size;
  float h=min(v.x,v.y),w=min(.04,max(.0002,fwidth(h)));
  float line=smoothstep(joint-w,joint+w,h);
  float n=fract(sin(dot(floor(q),vec2(4.278,56.119)))*891.57);
  return mix(k*1.25+vec3(.05),k*(.77+.39*n),line)*(.95+.1*noiseN(floor(uv*700.)));
 }
 void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(cross(dFdx(P),dFdy(P))),v=normalize(cameraPosition-P);
  vec2 q=P.xz-vec2(215.077057,-161.896149);
  q=mat2(.5411655,.84091611,-.84091611,.5411655)*q;
  vec2 ctr=q-vec2(16.215,6.72);
  float s=surface.x,u=surface.y,d=max(after,night),sunlit=max(0.,dot(n,sun));
  vec3 base=col;
  if(s==12.)base=mix(base,texture2D(nepalSkin,U).rgb,.55);
  if(s==13.){
   vec2 w=q-vec2(25.29,11.658);
   float gate=dot(w,vec2(.9325,.3612));
   vec2 sheet=vec2(q.x,P.y);
   if(min(abs(gate),abs(gate+4.047))<.035)sheet.x=dot(w,vec2(.3612,-.9325));
   else if(abs(q.y)>.04)sheet.x=dot(q,vec2(-.461759,-.887006));
   vec3 skin=texture2D(nepalSkin,U).rgb;
   vec3 tint=vec3(.67,.38,.24)*(skin*.46+.65);
   vec3 core=blockN(sheet,vec2(.228,.074),mix(skin,tint,.68),.00355);
   float mortar=abs(fract(sheet.y/.074+.5)-.5);
   base=mix(core,vec3(.86,.77,.66),.56*(1.-smoothstep(.012,.075,mortar)));
  }
  if(s==3.)base=blockN(U,vec2(.223,.073),base,.0036);
  if(s==4.){
   vec2 tile=q.yx;
   vec2 e=q-vec2(25.29,11.658);
   if(dot(e,vec2(.9325,.3612))>-.15)tile=vec2(dot(e,vec2(.3612,-.9325)),dot(e,vec2(.9325,.3612)));
   base=mix(base,blockN(tile,vec2(.201,.101),base,.0029),.51);
  }
  if(s==5.)base*=.907+.065*sin(57.*U.x+sin(31.*U.y))+.065*noiseN(floor(U*vec2(133.,20.)));
  if(s==6.)base*=texture2D(nepalPrint,U).rgb;
  if(s==9.)base=mix(base,blockN(q+vec2(.8,.6),vec2(1.12,.135),base,.0014),.48);
  if(s==10.){
   float h=abs(fract((P.y-6.54)*7.98+.5)-.5),w=clamp(fwidth(P.y)*6.,.018,.39);
   base*=.683+.317*smoothstep(.052-w,.052+w,h);
   base*=.943+.092*noiseN(floor(U*vec2(483.,320.)));
  }
  float glow=1.-smoothstep(1.,4.,abs(q.y));
  float shade=1.-smoothstep(3.2,4.2,length(ctr));
  float day=.78+sunlit*.29-.19*shade;
  float artificial=.319+.448*glow+.66*shade+.22*(1.-smoothstep(0.,1.8,abs(dot(q-vec2(25.291,11.658),vec2(.9325,.3612)))));
  float westWall=abs(dot(q-vec2(14.244,16.793),vec2(.887006,-.461759)));
  float counterLight=(1.-smoothstep(.15,2.98,westWall))*(1.-smoothstep(3.73,5.09,P.y))*step(.1,q.y);
  float portal=1.-smoothstep(.08,1.58,abs(dot(q-vec2(25.291,11.658),vec2(.9325,.3612))));
  artificial+=.48*counterLight+.24*portal;
  if(s==6.&&P.y<4.24)artificial+=.138;
  vec3 illumination=mix(vec3(day),vec3(1.,.82,.63)*artificial,d);
  if(s==13.){
   vec2 w=q-vec2(25.29,11.658);
   float gate=dot(w,vec2(.9325,.3612)),u0=abs(dot(w,vec2(.3612,-.9325)));
   float halo=0.;
   if(abs(gate)<.074){
    float delta=min(abs(u0-3.68),abs(u0-7.73));
    halo=exp(-2.18*length(vec2(delta,P.y-2.81)));
   }
   float entry=1.-smoothstep(.19,1.94,P.y);
   illumination=mix(illumination,illumination*.86,entry);
   illumination+=vec3(1.,.779,.542)*(.13+halo*1.76+.282*(1.-smoothstep(1.2,3.55,abs(P.y-1.7))))*d;
  }
  if(u>.5){
   float drop=mod(max(0.,P.y-.136),3.562);
   float pool=.5+.5*cos(q.x*2.07)*cos(q.y*2.07);
   illumination=vec3(1.,.937,.847)*(.82+.17*pool+.10*n.y+.045*drop);
   if(u>1.5)illumination*=.79;
  }
  vec3 color=base*illumination;
  if(s==1.||s==7.||s==12.){
   vec3 r=reflect(-v,n);
   float f=pow(1.-abs(dot(n,v)),3.);
   vec3 env=mix(vec3(.19,.105,.055),atmosphere(r),smoothstep(-.12,.14,r.y));
   float spot=pow(max(0.,dot(r,normalize(vec3(.43,.76,.49)))),28.);
   if(s==1.||s==12.){
    color=base*(.50+.50*abs(r.y)+.19*sin(r.y*13.)+.13*n.y)*mix(illumination,vec3(1.,.87,.61),.46)
     +vec3(1.,.88,.51)*(.36*f+.57*spot+.49*pow(max(0.,dot(sun,r)),36.)*(1.-d))+.095*env;
   }else color=mix(color,env*(1.-.4*d),.17+.52*f);
  }
  if(s==12.){
   float tool=.83+.18*noiseN(floor(U*932.));
   color=(color+vec3(.184,.092,.016)*(.42+.63*d))*tool;
  }
  if(s==1.&&u<.5&&length(ctr)<1.36){
   float pitch=abs(normalize(P.xz-vec2(229.515,-171.928)).x);
   color+=vec3(1.,.825,.437)*(.078+.117*d+(.042+.119*d)*pow(pitch,7.));
  }
  if(s==0.&&u<.5&&shade>.25&&P.y>3.35)color*=vec3(1.,1.05,1.19);
  if(s==1.||s==12.){
   vec3 excess=max(vec3(0.),color-.82);
   color-=excess*excess/(excess+.19);
  }
  if(s==2.)color=base*mix(1.18,1.56,d);
  if(s==8.)color=base*mix(.97,.72+.25*max(0.,n.y),d);
  gl_FragColor=vec4(haze(color,P),1.);
 }`})
 const release=()=>{tex.dispose();edge.material.uniforms?.courtTitle?.value?.dispose();mat.removeEventListener('dispose',release)}
 mat.addEventListener('dispose',release)
 // 既設連窓の桟・房・壁面を残し、ガラスだけを半透明の反射面に分ける。
 for(const m of meshes){
  if(m.name!=='C01 中庭窓'&&m.name!=='第16便127 連窓と赤い下飾り')continue
  const {position:p,uv}=m.geometry.attributes,I=m.geometry.index.array
  for(let j=0;j<I.length;j+=3){
   if(uv.getX(I[j])!==1||p.getY(I[j])<4.23)continue
   for(const i of [I[j],I[j+1],I[j+2]])glass.push(p.getX(i),p.getY(i),p.getZ(i))
   I[j+1]=I[j+2]=I[j]
  }
  m.geometry.index.needsUpdate=true
 }
 // 印刷面。判読できた表題と、壁飾りの円環・格子を図形として描く。
 let next=0
 function print(draw){
  const a=next<2?[1152,next*96,384,96]:[(next-2)%4*384,248+Math.floor((next-2)/4)*96,384,96];next++
  ctx.save();ctx.translate(a[0],a[1]);ctx.beginPath();ctx.rect(0,0,384,96);ctx.clip();draw();ctx.restore()
  return a
 }
 function text(str,x,y,size,k,w=361){
  ctx.fillStyle=k;ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(str,x,y,w)
 }
 function disc(x,y,r,k){
  ctx.fillStyle=k;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()
 }
 function panel(lines,bg='#281e49',ink='#ffe4a0',menu=false){
  return print(()=>{
   ctx.fillStyle=bg;ctx.fillRect(0,0,384,96)
   ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(5,5,374,86)
   if(menu)for(const x of [38,345]){
    disc(x,48,31,'#ac673c');disc(x,48,29,'#fff4cd');disc(x,48,24,'#b54118')
    for(let i=0;i<8;i++)disc(x+14*cos(i*.79),48+14*sin(i*.79),6,i%3?'#ffcf73':'#629a4c')
   }
   lines.forEach((l,i)=>text(l,192,(i+.5)*87/lines.length+6,lines.length===1?55:33,ink,menu?228:362))
  })
 }
 // 写真15、28〜31。案内と階別図には表札より大きな印刷領域を割り当てる。
 function tall(col,draw){
  const a=[384*col,0,384,240]
  ctx.save();ctx.translate(a[0],0);ctx.beginPath();ctx.rect(0,0,384,240);ctx.clip();draw();ctx.restore()
  return a
 }
 function line(points,k,w=1,fill=false){
  ctx.strokeStyle=k;ctx.fillStyle=k;ctx.lineWidth=w;ctx.beginPath()
  for(const [i,[x,y]] of points.entries())if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)
  if(fill)ctx.fill();else ctx.stroke()
 }
 function stupa(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  for(const i of [-1,1])line([[0,47],[37*i,37],[52*i,50],[38*i,48],[17*i,52]],'#c3bede',1,true)
  for(let i=0;i<14;i++){
   const w=2+(i+1)*1.42
   line([[2-w,i*4],[w-2,i*4],[w,(i+1)*4+1],[-w,(i+1)*4+1]],['#cc4226','#f6d23a','#6eb29e','#39335d'][i%4],1,true)
  }
  ctx.fillStyle='#edc24b';ctx.fillRect(-21,55,42,22)
  line([[0,-3],[22,54],[22,77],[-22,77],[-22,54],[0,-3]],'#171321',2)
  for(const i of [-1,1]){
   line([[i*3,65],[i*10,61],[i*19,64],[i*11,67],[i*3,65]],'#3a1723',1,true)
   disc(i*11,64,1.9,'#fff')
  }
  disc(0,60,2,'#da2324');ctx.restore()
 }
 const way=tall(0,()=>{
  ctx.fillStyle='#fffcf4';ctx.fillRect(0,0,384,240)
  stupa(186,10,.91)
  text('⬅',76,98,67,'#181421')
  text('展 示 室',248,92,25,'#181421')
  text('EXHIBITION ROOM',248,116,15,'#181421')
  ctx.strokeStyle='#514c44';ctx.lineWidth=7;ctx.strokeRect(4,132,376,104)
  text('2階展示体験エリアへ',192,155,18,'#242024')
  text('順路',192,181,26,'#242024')
  text('2F Art Exhibition This way',192,208,23,'#242024')
 })
 const [exit,stampFlag]=(()=>{
  const [x,y]=print(()=>{
   ctx.fillStyle='#fff9ed';ctx.fillRect(0,0,384,96)
   text('⬅',129,11,23,'#843951')
   for(const [j,v]of ['◆ 出口　Exit','◆ スタンプ','◆ デジタルスタンプ'].entries())
    text(v,127,31+j*21,19,j?'#2a2538':'#aa3652')
   text('Nepal pavilion',181,88,9,'#353441')
   ctx.strokeStyle='#433558';ctx.lineWidth=4;ctx.strokeRect(291,2,91,92)
   line([[302,10],[373,44],[333,44],[373,84],[302,84],[302,10]],'#204b98',2,true)
   line([[305,14],[359,41],[324,41],[365,81],[305,81]],'#d82648',1,true)
   for(const y of [32,64])for(let j=0;j<12;j++){
    const a=j*pi/6
    line([[317,y],[317+9*cos(a),y+8*sin(a)],[317+6*cos(a+.52),y+6*sin(a+.52)]],'#fff',1,true)
   }
  })
  return [[x,y,254,96],[x+290,y,94,96]]
 })()
 const path=tall(1,()=>{
  ctx.fillStyle='#fff8eb';ctx.fillRect(0,0,384,240)
  text('売店・レストランはこちら',166,32,25,'#242024',312)
  text('➡',351,31,41,'#243681')
  text('Please enter here for the shop and restaurant.',192,62,16,'#242024')
  text('※２Ｆの展示場にはお入りいただけません',192,89,17,'#a4251f')
  text('正面の入口からお入り下さい',192,117,17,'#a4251f')
  line([[26,99],[358,99]],'#a4251f',1.4);line([[80,127],[304,127]],'#a4251f',1.4)
  text('The exhibition on the 2nd floor is not accessible',192,146,15,'#242024')
  text('from this entrance. For the exhibition, please use',192,168,15,'#242024')
  text('the main entrance at the front.',125,190,15,'#242024')
  text('Nepal pavilion',277,214,15,'#242024')
  const flag=[[335,188],[359,202],[347,202],[360,218],[335,218],[335,188]]
  line(flag,'#bd1f2b',1,true);line(flag,'#202449',1.6)
  disc(341,198,2.4,'white');disc(342,211,3.1,'white')
 })
 const board=tall(2,()=>{
  const dark='#272126',granate='#8e2331',blue='#28195b'
  ctx.fillStyle='#edd9a7';ctx.fillRect(0,0,384,240)
  ctx.strokeStyle=blue;ctx.lineWidth=12;ctx.strokeRect(0,0,384,240)
  for(let i=0;i<2;i++){
   ctx.save();if(i){ctx.translate(384,240);ctx.rotate(pi)}
   for(let j=7;j<375;j+=15)line([[j,5],[j+7,1],[j+14,5]],j%2?'#eb9b29':'#309674',2)
   for(let j=4;j<230;j+=15)line([[5,j],[1,j+7],[5,j+14]],j%2?'#eb9b29':'#309674',2)
   ctx.restore()
  }
  text('NEPAL PAVILION  2025 EXPO OSAKA',192,23,13,dark)
  text('FLOOR GUIDE',192,37,10,granate)
  stupa(66,78,.83)
  text('現在地',103,117,6.5,granate)
  for(const [x,y,m,n]of [[116,49,1,1],[258,60,.69,2]]){
   ctx.save();ctx.translate(x,y);ctx.scale(m,m)
   ctx.fillStyle=n===1?granate:blue;ctx.fillRect(7,11,27,15)
   text(n+'F',20,19,11,'white')
   line([[2,60],[11,60],[11,53],[77,12],[87,30]],dark)
   line([[3,75],[11,75],[11,86],[81,111],[85,98]],dark)
   line([[94,1],[121,1],[121,121],[94,111],[94,89]],dark)
   ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.beginPath();ctx.arc(66,67,14,0,pi*2);ctx.stroke()
   if(n===1){
    disc(3,68,5,granate)
    for(const i of [45,57,69,82])line([[94,i],[121,i]],dark)
    for(const k of [0,1,2,3])line([[33+12*k,41-7*k],[39+12*k,53-7*k]],dark)
    for(const k of [0,1,2,3])line([[24+17*k,90+6*k],[29+17*k,78+6*k]],dark)
    const pts=[[22,53],[42,42],[53,34],[65,26],[98,43],[98,53],[98,65],[98,78],[68,99],[34,87],[17,81]]
    for(const [k,[a,b]]of pts.entries()){
     disc(a,b,3.8,k===0||k===8?'#c0812d':k>8?blue:granate)
     text(String(k+1),a,b,5,'#fff')
    }
   }else{
    line([[10,53],[76,13],[87,31],[45,53]],'#d1c750',1,true)
    ctx.fillStyle='#d1c750';ctx.fillRect(94,2,26,109)
    line([[12,76],[86,97],[81,111],[11,86]],'#ad917e',1,true)
    for(const [a,b]of [[59,34],[107,58]])text('展示室',a,b,7,dark)
   }
   ctx.restore()
  }
  line([[284,188],[264,155],[265,166]],dark,1.7);text('N',261,147,7,dark)
  const shops=['Nepalese Cultural','仏舎利塔パフェ','タンドリくんと','Nepal Bread','NEPALI KITCHEN','Namaste Nepal','ビリヤニ & モモハウス','ヒマラヤかき氷','インフォメーション','オフィス']
  for(const [i,name]of shops.entries()){
   const x=17+(i%7)*33,y=i<7?173:199
   ctx.fillStyle=i>7?blue:granate;ctx.fillRect(x,y,32,7)
   text(String(i===0?'① ⑨':i>7?i+2:i+1),x+16,y+3.5,5,'white')
   text(name,x+16,y+14,4.6,dark,30)
   if(i===0||i===2||i===3||i===8)text(i===0?'gift shop':i===2?'あげモモちゃん':i===3?'パンかま':'センター',x+16,y+19,4.6,dark,29)
  }
 })
 const eyes=print(()=>{
  ctx.fillStyle='#ffc638';ctx.fillRect(0,0,384,96)
  for(const x of [111,273]){
   ctx.fillStyle='#23192b';ctx.beginPath();ctx.ellipse(x,44,71,16,x<192?.11:-.11,0,2*pi);ctx.fill()
   ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,45,67,13,x<192?.11:-.11,0,2*pi);ctx.fill()
   disc(x,44,14,'#263146');disc(x,44,10,'#140b16');disc(x-5,39,4,'white')
   ctx.strokeStyle='#3c1723';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-72,26);ctx.quadraticCurveTo(x,4,x+72,26);ctx.stroke()
  }
  disc(192,23,9,'#a61422')
  ctx.strokeStyle='#273567';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(175,66);ctx.bezierCurveTo(191,40,233,68,185,76);ctx.lineTo(212,87);ctx.stroke()
 })
 function sign(l,r,b,t,z,art){
  front(l,r,b,t,z,0xffffff,6,art)
 }
 const painting=[]
 for(let j=0;j<3;j++){
  const x=j*384,y=640
  painting.push([x,y,384,384])
  ctx.save();ctx.translate(x+192,y+192)
  const inks=['#f6cf71','#8f3021','#248480','#d19e4b','#182343','#c04828','#ece9bc','#4b572f']
  ctx.fillStyle=inks[j*2+1];ctx.fillRect(-192,-192,384,384)
  for(let i=0;i<6;i++){ctx.strokeStyle=inks[i];ctx.lineWidth=3;ctx.strokeRect(-190+i*3,-190+i*3,380-i*6,380-i*6)}
  for(const dx of [-139,139])for(const dy of [-139,139])for(let r=34;r>0;r-=5)disc(dx,dy,r,inks[(r+j)%8])
  // 資料16、17、20。四方の楼門のある環と、物語絵の帯で囲んだ橙色の坐像。
  const frameInk=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)}
  if(j!==1){
   for(let i=0;i<9;i++){
    const r=169-i*10
    disc(0,0,r,inks[(i+j*2)%8])
    for(let k=0;k<64;k++){
     ctx.rotate(pi/32);ctx.fillStyle=inks[(i+k%2+j+4)%8];ctx.fillRect(-2,r-9,4,8)
     disc(0,r-4,1.6,'#ffedaf')
    }
   }
   for(let i=0;i<8;i++){
    const w=85-i*6
    frameInk(-w,-w,2*w,2*w,inks[(j+i)%8])
   }
   for(let k=0;k<4;k++){
    ctx.rotate(pi/2)
    for(let i=0;i<6;i++){
     const w=31-i*4
     frameInk(-w,41+i*5,2*w,67-i*6,inks[(j+i+2)%8])
     frameInk(-w-11,103-i*3,2*w+22,3,inks[(j+i)%8])
    }
    for(let v=0;v<3;v++){
     const y=113+v*8
     line([[-31,y],[0,y+12],[31,y]],inks[(v+5)%8],6)
     line([[-31,y+2],[0,y+14],[31,y+2]],inks[0],2)
    }
   }
   for(let i=0;i<8;i++){ctx.rotate(pi/4);disc(0,17,9,'#ffe79b')}
   disc(0,0,10,'#78261b')
  }else{
   for(let i=0;i<9;i++)for(let j=0;j<9;j++){
    const x=i*38-152,y=j*38-152
    frameInk(x-19,y-19,37,37,inks[(i+j*7)%8])
    for(const u of [-10,9]){
     disc(x+u,y-3,6,inks[0]);disc(x+u,y-3,4,inks[3])
     line([[x+u-7,y+11],[x+u,y],[x+u+7,y+11]],inks[(i+6)%8],1,true)
    }
    frameInk(x-15,y+13,27,2,inks[0])
   }
   frameInk(-96,-134,192,268,inks[1])
   disc(0,0,95,'#f3a62f');disc(0,-64,64,'#f5a12d')
   disc(0,-66,41,inks[2]);disc(0,-73,28,inks[4]);disc(0,-62,25,'#f3c06c')
   line([[-61,83],[-33,-31],[17,-42],[73,79]],'#da5421',1,true)
   for(let i=0;i<7;i++)line([[-39,-19+i*13],[-13,1+i*12],[44,-3+i*12]],i%2?inks[0]:inks[3],3)
   for(const k of [-1,1]){
    line([[42*k,4],[48*k,55],[14*k,75]],inks[0],10)
    disc(38*k,77,26,inks[5])
   }
   for(let i=0;i<4;i++)frameInk(-81+i*3,97+i*6,162-i*6,5,inks[i])
  }
  ctx.restore()
 }
 function frame(l,r,t,z=0,b=F){
  for(const x of [l,r]){
   box(x-.083,x+.083,b,t+.13,z-.075,z+.115,wood,5)
   for(const y of [b+.09,b+.23,t-.26,t-.16,t-.095,t-.018,t+.11])
    box(x-.112,x+.112,y,y+.042,z-.095,z+.153,dark,5)
   for(const y of [b+.18,t-.205,t-.059])ball(x,y,z+.123,.058,.054,bronze,1,5)
  }
  box(l-.14,r+.14,t,t+.115,z-.06,z+.16,dark,5)
 }
 function fringe(l,r,h,z){
  const N=2*Math.ceil((r-l)*11)
  const at=j=>[l+(r-l)*j/N,h-.18-.056*Math.abs(sin(3*pi*j/N)),z+.035*(j%2)]
  for(let i=0;i<N;i++){
   const a=at(i),b=at(i+1)
   face(a,b,[b[0],h,z],[a[0],h,z],i%2?0xba1027:0xe12543,8)
   face(a,b,[b[0],b[1]-.015,b[2]],[a[0],a[1]-.015,a[2]],gold,1)
  }
 }
 function lamp(x,y,z){
  rod([x,y+.14,z],[x,y+.1,z+.23],.036,dark)
  lathe(x,z+.205,[[y-.12,.022],[y-.08,.067],[y+.08,.096],[y+.134,.012]],0xffdc94,6,2)
  post(x,z+.205,y+.076,y+.099,.107,dark)
 }
 function awning(l,r){
  frame(l,r,2.65);fringe(l-.09,r+.09,2.81,.17)
  box(l-.11,r+.11,2.807,2.843,.01,.2,wood,5)
  for(const x of [l+.067,r-.067])lathe(x,.122,[[2.37,.038],[2.399,.047],[2.46,.022],[2.67,.009]],brass,7)
 }
 function art(x,b,z,w,h,i=0){
  box(x-w/2-.055,x+w/2+.055,b-.06,b+h+.06,z-.04,z+.005,bronze,1)
  front(x-w/2-.032,x+w/2+.032,b-.034,b+h+.034,z+.009,ivory)
  sign(x-w/2,x+w/2,b,b+h,z+.013,painting[i%3])
 }
 function showcase(l,r,b,z){
  box(l,r,b,b+.82,z-.345,z+.345,0x221d25)
  box(l-.018,r+.018,b+.028,b+.05,z-.351,z+.351,red)
  box(l-.022,r+.022,b+.82,b+.86,z-.36,z+.36,dark,5)
  stop(l-.2,r+.2,z-.57,z+.57,b-.5,b+1)
 }
 function cup(x,y,z,r){
  lathe(x,z,[[y,.53*r],[y+.32*r,.86*r],[y+.73*r,r],[y+.88*r,.98*r],[y+.89*r,.88*r,lightGold],[y+.64*r,.84*r],[y+.15*r,.47*r],[y+.13*r,0]],brass,12)
 }
 function pillar(x,z,b,h,r,k){
  lathe(x,z,[[b,r],[b+h*.06,r],[b+h*.11,r*.78],[b+h*.17,r],[b+h*.28,r*.55],[b+h*.79,r*.5],[b+h*.84,r*.88],[b+h*.92,r*.58],[b+h*.98,r]],k,8)
 }
 // 11-5 金門。9/9 28秒の開いた菱格子、吹抜け、正面と中庭の別の枠。
 B=gate
 // 金門の輪郭と写真面は11-5から残し、傾いた破風に沿って巻き毛と列像の深さを付ける。
 const P=base.geometry.attributes.position,T0=base.geometry.attributes.uv,J=base.geometry.index.array
 for(let i=278;i<=489;i++){
  if(i===302||i===303||J[3*i]===J[3*i+1])continue
  const p=[0,1,2].map(k=>{
   const j=J[3*i+k],[x,z]=from(gate,...from(origin,P.getX(j),P.getZ(j)))
   return [x,P.getY(j),z,T0.getX(j),T0.getY(j)]
  })
  if(!p.every(([x,y,z])=>Math.abs(x)<1.23&&z>=-.01&&z<.87&&y>.108&&y<4.01))continue
  face(...p,null,0xffce51,12)
  J[3*i+1]=J[3*i+2]=J[3*i]
 }
 for(const obj of [base.getObjectByName('C01 開口周囲の既存壁'),base.getObjectByName('外装130')?.children.find(m=>m.userData.cut130)]){
  if(!obj)continue
  const g=obj.geometry,n=g.attributes.position.count
  if(!g.attributes.nepal){
   const fl=new Uint8Array(n*2)
   for(let k=0;k<n;k++)fl[k*2]=13
   g.setAttribute('nepal',new T.Uint8BufferAttribute(fl,2))
   g.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(n*3).fill(255),3,true))
  }
  const old=obj.material
  obj.material=mat
  const reset=()=>{obj.material=old;mat.removeEventListener('dispose',reset)}
  mat.addEventListener('dispose',reset)
 }
 const depth=y=>.457+(y-2.52)*.287
 for(const s of [-1,1]){
  const x=s*.991
  stop(x-.43,x+.43,.14,.722)
  for(let j=0;j<5;j++){
   const h=.163+j*.426
   box(x-.187,x+.187,h,h+.052,.343,.408,lightGold,1)
   for(let i=-3;i<=3;i++)ball(x+i*.048,h+.057,.394,.017,.028,brass,1,5)
   pillar(x,.398,h+.058,.285,.087,gold)
   ball(x,h+.292,.41,.064,.073,lightGold,1,6)
   for(const side of [-1,1])rod([x,h+.249,.401],[x+.093*side,h+.128,.426],.043,brass,1)
  }
  for(let j=0;j<18;j++){
   const a=j*1.43/18,b=(j+1)*1.43/18
   const p=(t,len=.96)=>[s*len*cos(t),2.503+len*1.22*sin(t),depth(2.503+len*1.22*sin(t))+.022]
   rod(p(a,.81),p(b,.81),.025,lightGold,1)
   ball(...p(a,.845),.026,.029,brass,1,5)
   if(j%3===1){
    const [u,y,z]=p(a,.943)
    ball(u,y,z,.071,.075,gold,1)
    ball(u,y,z+.045,.039,.045,lightGold,1,5)
   }
  }
 }
 for(const h of [2.361,2.41,2.461]){
  box(-1.182,1.182,h,h+.025,.345,.416,gold,1)
  for(let k=0;k<41;k++)rod([k*.057-1.173,h,.42],[k*.057-1.136,h+.043,.42],.019,lightGold,1)
 }
 // 建築06。斜めに前傾する破風に三重の縁と左右の巻き、中央の像と小像を立体で重ねる。
 const relief=(x,y,h=.018)=>[x,y,depth(y)+h]
 const florets=(x,y,r)=>{
  for(let k=0;k<8;k++){
   const a=k*pi/4,tip=relief(x+cos(a)*r,y+sin(a)*r,.049)
   const p=t=>relief(x+cos(t)*r*.65,y+sin(t)*r*.65,.027)
   face(relief(x,y,.048),p(a-.408),tip,p(a+.408),k%2?0xba741c:0xe9b448,1)
  }
  ball(...relief(x,y,.052),r*.307,r*.311,brass,1,6)
 }
 for(const s of [-1,1]){
  const ring=[[.691,2.536],[.664,2.711],[.627,2.833],[.554,2.906],[.468,2.927],[.433,3.011],[.352,3.104],[.188,3.231],[.022,3.306],[0,3.303]]
  for(const t of [0,.042,.066])for(let j=1;j<ring.length;j++){
   const v=([x,y])=>relief((x+t)*s,y+t*.61,.026)
   rod(v(ring[j-1]),v(ring[j]),j===1?.037:.024,t===.042?0x885013:0xd3982d,1)
  }
  for(let j=0;j<19;j++){
   const a=(j+.18)*1.48/19,r=.778+.022*cos(a*18)
   const x=r*s*cos(a),y=2.522+r*1.17*sin(a)
   florets(x,y,.051)
  }
  for(let j=0;j<8;j++){
   const a=.077+j*.153
   const x=s*.982*cos(a),y=2.526+1.101*sin(a),k=j%2?brass:gold
   for(let i=0;i<14;i++){
    const p=t=>relief(x+s*cos(t*.7)*(.099-.0059*t),y+sin(t*.7)*(.105-.006*t),.054)
    rod(p(i),p(i+1),.021,k,1)
   }
  }
  for(let j=0;j<3;j++){
   const u=s*(.111+.03*j),y=3.409+.057*j
   rod(relief(0,3.366,.095),relief(u*2.52,y+.075,.09),.046,0xdda338,1)
   rod(relief(u*2.52,y+.075,.09),relief(u*1.52,y-.038,.081),.024,0xb77422,1)
  }
  for(let j=0;j<5;j++){
   const x=s*.994,y=.16+j*.426
   for(let i=0;i<11;i++){
    const a=i*pi/10
    const p=t=>[x+.141*cos(t),y+.204+.166*sin(t),.389]
    rod(p(a),p(a+.317),.022,brass,1)
   }
   for(const d of [-1,1]){
    rod([x+d*.057,y+.123,.416],[x+d*.119,y+.17,.426],.037,gold,1)
    rod([x+d*.108,y+.17,.426],[x+d*.139,y+.266,.45],.024,gold,1)
   }
  }
  const x=1.342*s
  lathe(x,.281,[[.036,.128],[.09,.149],[.115,.108],[.167,.061],[.202,.079],[.563,.039],[.605,.109],[.638,.128],[.657,.067],[.715,.103],[.76,.098],[.78,.052]],brass,10)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   ball(x+.069*cos(a),.884+.074*sin(a),.288,.049,.05,bronze,1,5)
  }
  post(x,.288,.721,.928,.026,gold,1)
 }
 for(const x of [-.402,0,.402]){
  const h=x?.338:.575,b=2.537,r=h*.153
  const p=(u,t,d=.084)=>relief(x+u*h,b+t*h,d)
  ball(...p(0,.434),r,r*1.39,brass,1,7)
  ball(...p(0,.723),r*.798,r,gold,1,7)
  ball(...p(0,.933),r*.486,r*.71,lightGold,1,6)
  florets(x,b+.362*h,r*.72)
  for(const s of [-1,1]){
   rod(p(.077*s,.509,.123),p(.243*s,.194,.13),r*.42,lightGold,1)
   rod(p(.243*s,.194,.13),p(0,.123,.147),r*.671,brass,1)
   for(let i=0;i<(x?2:4);i++){
    rod(p(.055*s,.49),p(.321*s,.296+.123*i),r*.246,lightGold,1)
    rod(p(.321*s,.296+.123*i),p(.423*s,.217+.185*i),r*.176,lightGold,1)
    ball(...p(.424*s,.214+.185*i),r*.237,r*.298,gold,1,5)
   }
  }
 }
 florets(0,3.443,.117)
 for(let j=0;j<5;j++)ball(...relief(0,3.677+j*.057,.009),.119-j*.02,.046,brass,1,8)
 for(const side of [-1,1]){
  rod([side*1.22,2.838,.037],[side*3.752,2.838,.037],.021,black)
  box(side*2.274-.114,side*2.274+.114,2.786,2.872,.05,.161,black)
 }
 // 建築06の上部の赤い下飾り。
 fringe(-1.747,1.747,4.227,.099)
 box(-1.798,1.798,4.224,4.278,.014,.133,brass,1)
 const gateFlag=panel(['NEPAL PAVILION']),gateLocal=panel(['नेपाल मण्डप'])
 sign(1.28,3.38,2.054,2.329,.043,gateFlag)
 sign(1.28,2.713,1.655,1.94,.05,gateLocal)
 sign(-2.729,-1.264,1.23,2.2,.038,board)
 for(const x of [-7.81,-3.39,3.55,7.73])lamp(x,2.81,.056)
 for(const s of [-1,1]){
  turn(s*.61,-.16,s*pi/2,()=>{
   const l=s>0?0:-.68
   box(l,l+.68,.177,2.15,-.04,.04,gold,1)
   for(let i=0;i<3;i++)for(let j=0;j<8;j++){
    const x=l+i*.208+.13,y=.31+j*.24
    face([x-.105,y,-s*.045],[x,y-.116,-s*.045],[x+.105,y,-s*.045],[x,y+.116,-s*.045],i%2===j%2?lightGold:bronze,1)
    if((i+j)%2===0)ball(x,y,-s*.047,.047,.055,gold,1,5)
   }
  })
  if(s>0)box(1.777,1.923,F,4.33,-4.04,-.031,0xb97e5d,3)
  else{
   box(-1.923,-1.777,F,4.33,-4.04,-3.12,0xb97e5d,3)
   box(-1.923,-1.777,F,4.33,-1.38,-.028,0xb97e5d,3)
   box(-1.923,-1.777,2.51,4.33,-3.12,-1.38,0xb97e5d,3)
   turn(-1.78,-2.25,pi/2,()=>awning(-.87,.87))
  }
 }
 frame(-.79,.79,2.24,-4.05)
 flat(-1.85,1.85,-4.09,.18,F,0xdbaf97,4)
 floor(-.415,.415,-4.51,-.96)
 floor(-.415,.415,-.96,.16,.177)
 floor(-.415,.415,.16,.93,d=>.036+.141*(.93-d)/.77)
 floor(-1.52,1.52,-3.62,-1.22)
 // 案内所と両側のギフトショップ
 function crafts(l,r,z){
  showcase(l,r,F,z)
  for(let j=0;j<6;j++){
   const u=l+.23+(r-l-.46)*j/5
   if(j%3===1)cup(u,F+.86,z,.14)
   else pillar(u,z,F+.86,.24+j*.036,.075,j%2?bronze:gold)
  }
 }
 function scarves(l,r,z){
  rod([l,1.91,z],[r,1.91,z],.048,black)
  for(const x of [l,r])post(x,z,F,1.91,.024,black)
  const colors=[0x792241,0xdb5b20,0x067f90,0x204b88,0xcd903c,0xde576d]
  for(let i=0;i<19;i++){
   const x=l+.05+(r-l-.1)*i/19,y=.56+.14*sin(i*2.6)
   front(x,x+.095,y,1.935,z+.045*cos(i),colors[i%6],8)
   for(const d of [.03,.092])front(x,x+.095,y+d,y+d+.02,z+.045*cos(i)+.01,gold,1)
  }
  stop(l-.2,r+.2,z-.35,z+.35)
 }
 room=1
 for(const [a,b]of [[-8.75,-2.04],[2.06,8.765]]){
  flat(a,b,-4.045,-.007,F,0xcaa880,9);flat(a,b,-4.045,-.002,3.22,ivory)
  for(const x of [a,b])if(x!==-2.04)box(x-.046,x+.046,F,3.23,-4.045,-.008,wall)
  for(let i=a+.64;i<b;i+=1.4)post(i,-2.5,3.145,3.215,.086,ivory,2)
 }
 frame(-6.97,-4.04,2.42,-4.045)
 frame(3.98,7.09,2.48,-4.08)
 const gift=panel(['ネパール工芸品 ギフトショップ','NEPALI HANDICRAFT AND GIFT SHOP'],'#ffe6b3','#642619')
 sign(6.53,4.54,2.677,3.113,-4.133,gift)
 floor(2.37,8.42,-3.69,-.33)
 floor(4.28,6.78,-4.57,-3.48)
 floor(-2.673,-1.38,-2.846,-1.684)
 flat(-2.27,-1.83,-3.15,-1.37,F,0xb78564,9)
 // 案内所と本棟の間の開口。中庭から入る引き戸の中央枠。
 for(const x of [5.1,5.94])box(x-.037,x+.037,F,2.46,-4.099,-4.028,black)
 pane(5.12,5.92,F,2.46,-4.093)
 stop(4.92,6.12,-4.28,-3.82)
 floor(-8.43,-2.38,-3.76,-.32)
 floor(-6.58,-4.46,-4.49,-3.5)
 floor(-5.77,-5.24,-.65,.62)
 // 案内所の中央のガラス戸1枚を左へ引く。共通窓のキャッシュで二度動かさない。
 const glazing=base.getObjectByName('外装130')?.children.find(m=>m.isInstancedMesh&&m.count===7)
 if(glazing&&!glazing.userData.nepalOpen){
  const pane=new T.Matrix4()
  glazing.getMatrixAt(5,pane)
  if(Math.abs(pane.elements[12]+.955)<.004){
   pane.elements[12]-=1.218;pane.elements[14]-=.085
   glazing.setMatrixAt(5,pane);glazing.instanceMatrix.needsUpdate=true
   glazing.userData.nepalOpen=true
  }
 }
 crafts(-4.96,-2.89,-1.01);scarves(-8.32,-6.81,-2.82)
 front(-8.71,-7.16,F,3.21,-.26,wall);front(-3.86,-2.07,F,3.21,-.26,wall)
 front(-8.65,-7.05,F,3.21,-3.99,wall);front(-3.97,-2.06,F,3.21,-3.99,wall)
 crafts(2.63,6.79,-1.13)
 scarves(2.52,3.612,-3.51)
 for(const x of [2.19,8.48]){
  for(const z of [-3.64,-.54])post(x,z,F,2.56,.026,ivory,0,4)
  for(const y of [.57,1.08,1.59,2.1]){
   box(x-.153,x+.153,y,y+.039,-3.66,-.54,ivory)
   for(let j=0;j<5;j++){
    const z=-3.33+.611*j
    if((j+Math.round(y*10))%2)cup(x,y+.039,z,.136)
    else pillar(x,z,y+.039,.28,.092,j%2?brass:bronze)
   }
  }
  stop(x-.429,x+.429,-3.88,-.27)
 }
 art(7.72,1.146,-3.987,.79,1.37,2)

 room=0
 if(glazing){
  const M=new T.Matrix4(),v=new T.Vector3()
  glazing.updateWorldMatrix(true,false)
  for(let i=0;i<glazing.count;i++){
   glazing.getMatrixAt(i,M);M.premultiply(glazing.matrixWorld)
   for(const [x,y]of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    v.set(x*.5,y*.5,.5).applyMatrix4(M);glass.push(v.x,v.y,v.z)
   }
  }
  glazing.visible=false
  const show=()=>{glazing.visible=true;mat.removeEventListener('dispose',show)}
  mat.addEventListener('dispose',show)
 }
 // 2列の折り返し。映像の金門正面と案内所前の横断動線を空ける。
 function chain(a,b){
  const [x,z]=a,[u,d]=b,N=Math.ceil(Math.hypot(u-x,d-z)/1.72)
  for(let j=0;j<=N;j++){
   const at=t=>[x+(u-x)*t/N,z+(d-z)*t/N],[X,Z]=at(j)
   lathe(X,Z,[[.03,.15],[.061,.153],[.12,.094],[.15,.035],[.82,.023],[.83,.05],[.884,.039],[.899,0]],0x693b33,8,5)
   if(j<N)for(let k=0;k<6;k++){
    const p=f=>{const [x,z]=at(j+f);return [x,.79-.189*sin(pi*f),z]}
    rod(p(k/6),p((k+1)/6),.014,0x523328)
   }
  }
  stop(Math.min(x,u)-.19,Math.max(x,u)+.19,Math.min(z,d)-.19,Math.max(z,d)+.19)
 }
 for(const [l,r,z]of [[1.23,10.72,1.15],[1.23,9.12,2.54],[1.23,10.68,3.88],[-1.48,-1.48,0]]){
  if(z)chain([l,z],[r,z]);else chain([l,.49],[l,3.85])
 }
 // 前庭から組積の舗装に変わる範囲。外の通路へなだらかに接ぐ。
 flat(-12.31,11.76,0,4.4,.036,0xd89d86,4)
 face([-12.31,.036,4.4],[11.76,.036,4.4],[11.76,.005,4.91],[-12.31,.005,4.91],0xd89d86,4)
 face([-.82,.177,.16],[.82,.177,.16],[.82,.036,.93],[-.82,.036,.93],0xbb8a78,4)
 emit('正面・金門・案内所')
 function chairs(x,z){
  box(x-.66,x+.66,.843,.9,z-.38,z+.38,0x875033,5)
  for(const a of [x-.49,x+.49]){
   for(const s of [-1,1]){
    post(a,z+s*.28,F,.85,.041,black)
    const p=x+(a-x)*.72,q=z+s*.62
    post(p,q,.548,.601,.217,s>0?0xc65733:0x633931,0,10)
    for(const t of [-1,1]){
     rod([p+t*.16,F,q-s*.136],[p+t*.122,.569,q-s*.12],.032,black)
     rod([p+t*.16,F,q+s*.14],[p+t*.14,.96,q+s*.19],.03,black)
    }
    box(p-.175,p+.175,.739,.951,q+s*.18-.019,q+s*.18+.019,0x9f452b)
   }
  }
  stop(x-.95,x+.95,z-1.07,z+1.07)
 }
 function chime(x,z){
  post(x,z,2.85,3.29,.022,brass,1)
  lathe(x,z,[[2.85,.42],[2.92,.42],[2.93,.02]],bronze,12)
  for(let i=0;i<8;i++){
   const a=x+.341*cos(i*pi/4),b=z+.341*sin(i*pi/4)
   rod([x,2.93,z],[a,2.89,b],.041,brass,1)
   ball(a,2.79,b,.058,.104,0xffde92,2,6)
  }
 }
 // 44、388、426、458秒。食堂に隣接した注文口・ナマステ・モモ・氷の順。
 function dish(x,y,r,kind){
  disc(x,y,r,'#463532');disc(x,y,r*.936,'#fbf0d7');disc(x,y,r*.776,kind===0?'#d47135':'#b44d26')
  for(let i=0;i<42;i++){
   const t=2.4*i,u=r*.677*Math.sqrt(i/42)
   disc(x+cos(t)*u,y+sin(t)*u,.106*r,['#ffdb7c','#f7a239','#ab561f','#faebbe','#d2742f'][i%5])
  }
  for(let i=0;i<7;i++){
   const t=i*.897
   disc(x+r*.551*cos(t),y+r*.551*sin(t),r*(kind?.182:.136),kind?'#fbe6b3':'#458c36')
  }
 }
 function snack(x,y,i){
  if(i<2){
   line([[x-16,y],[x+16,y],[x,y+38]],i?'#432a23':'#d4974e',1,true)
   for(let j=0;j<7;j++)disc(x+3*sin(j*3),y-4.3*j,15-j*1.63,i?'#d8f1cc':'#fff1d6')
   disc(x+2,y-29,3,'#9b2e21')
  }else{
   line([[x-18,y],[x+18,y],[x+13,y+31],[x-13,y+31]],'#fbf1d6',1,true)
   disc(x,y,17,i===2?'#f7b633':'#ce2944')
   for(let j=0;j<17;j++)disc(x+sin(j*2.4)*14,y-3-j*.95,3.7,j%2?'#ffeeb8':'#ed9e38')
  }
 }
 function shopBoard(i,w){
  return print(()=>{
   const k=w?i+4:i
   const themes=['','#221941','#fff4de','#f8e5a9','#a1e7ef','#f6f7f0','#ffe7d9','#211814']
   ctx.fillStyle=themes[k];ctx.fillRect(0,0,384,96)
   ctx.strokeStyle=k===1?'#eec33d':k===6?'#d66969':'#c9a575'
   ctx.lineWidth=2;ctx.strokeRect(2,2,380,92)
   if(k===1){
    text('NEPALI KITCHEN',192,11,13,'#f7d475')
    for(let j=0;j<7;j++){
     dish(31+j*52,33,15,j%2);dish(31+j*52,68,13,(j+1)%2)
     line([[14+j*52,52],[49+j*52,52]],'#ede6dd',2)
    }
    text('DRINK',192,89,10,'#f7cf69')
   }else if(k===2){
    for(const x of [33,351])dish(x,55,27,1)
    text('Namaste Nepal',192,32,34,'#a52f26',259)
    text('ナマステネパール',192,68,27,'#942431',255)
   }else if(k===3){
    text('BIRYANI & MOMO HOUSE',192,19,21,'#92201b')
    text('ビリヤニ & モモハウス',192,41,19,'#92201b')
    for(let j=0;j<7;j++)dish(43+j*49,71,19,j%2)
   }else if(k===4){
    for(let j=0;j<4;j++)snack(57+j*95,36,j)
    text('HIMALAYA 氷　　　果茶',192,80,22,'#9b222a')
   }else if(k===5){
    for(const x of [0,384]){
     const r=x?1:-1
     for(const [j,c]of ['#c6263d','#244175','#b52232'].entries()){
      const x1=x-r*(21-9*j)
      line([[x1,1],[x1-r*38,40],[x1,81]],c,8)
     }
    }
    disc(191,34,30,'#c1243c');text('☀',192,37,38,'white')
    for(const [i,x]of [57,104,147,239,287,328].entries())snack(x,35,i%2)
    text('仏舎利塔パフェ　ソフトクルフィー',192,82,20,'#8a4515')
   }else if(k===6){
    for(let j=0;j<3;j++)dish(71+j*117,67,23,j%2)
    text('ネパール　ワンハンド　スナック',192,18,17,'#4f2022')
    text('タンドリくんとあげモモちゃん',192,36,12,'#953230')
   }else{
    text('Nepal Bread',192,12,16,'#fff9d3')
    for(let j=0;j<4;j++){
     const x=46+96*j
     ctx.fillStyle='#765040';ctx.fillRect(x-39,22,79,50)
     for(let n=0;n<7;n++)disc(x-25+n*8,53-n*2,11,n%2?'#cf823e':'#dfa463')
    }
    text('パンかま',192,84,15,'#ffffff')
   }
  })
 }
 function cards(list){
  const [x,y]=print(()=>{
   for(const [j,[label,bg,ink,kind]]of list.entries()){
    ctx.fillStyle=bg;ctx.fillRect(j*96,0,96,96)
    ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.strokeRect(j*96+3,3,90,90)
    const a=j*96+48
    text(label,a,15,12,ink,83)
    if(kind<2)dish(a,54,27,kind)
    else snack(a,49,kind-2)
   }
  })
  return list.map((_,j)=>[x+96*j,y,96,96])
 }
 const [pizza,sundae,ice,juice]=cards([['Pizza','#432721','#fcdfad',0],['ミルクソフト サンデー','#74483e','#fff5d0',2],['氷ラッシー','#c3edf0','#9c1850',4],['果茶','#f6eac8','#bc1f38',5]])
 const [naan,ramen,chai,biryani]=cards([['生チョコナン','#3b2627','#fff',0],['WAI WAI','#f4c535','#bf2629',0],['CHAI  LASSI','#a95726','#ffe49c',4],['ビリヤニ','#ffe1ae','#80241e',0]])
 const [drink,gin,momo,beer]=cards([['ドリンクメニュー','#282139','#f5be46',4],['翠ジンソーダ','#c0e4ec','#173753',4],['モモ','#fdf2da','#952d29',1],['ハイボール','#4b372b','#f3d69d',4]])
 const [order,receive]=(()=>{
  const [x,y]=print(()=>{
   ctx.fillStyle='#fff3d7';ctx.fillRect(0,0,384,96)
   text('注文口',96,48,44,'#331f13',177)
   text('受渡口',288,48,44,'#331f13',177)
  })
  return [[x,y,192,96],[x+192,y,192,96]]
 })()
 function drape(x,z,side,k){
  for(let j=0;j<9;j++){
   const t=j/9,u=t+1/9
   const p=(v,y,w)=>[x+side*w*v,y,z+.039*(j%2)+.023*cos(v*29)]
   face(p(t,1.703,.15),p(u,1.703,.15),p(u,2.63,.331),p(t,2.63,.331),j%2?k:k+0x090909,8)
   face(p(t,.59,.265),p(u,.59,.265),p(u,1.703,.15),p(t,1.703,.15),j%2?k:k+0x090909,8)
  }
  box(Math.min(x,x+.17*side),Math.max(x,x+.17*side),1.665,1.725,z-.02,z+.081,0x497b8e)
 }
 function counter(l,r,pattern,side,label){
  const x=(l+r)/2,w=r-l,hot=side&&pattern===2,iced=!side&&pattern===4
  box(l,r,F,1.04,-.54,-.01,0x826142,5)
  box(l-.04,r+.04,1.04,1.103,-.63,.065,0x5b3528)
  stop(l-.17,r+.17,-.73,.37)
  for(let j=0;j<12;j++){
   const a=l+w*j/12,b=a+w/12
   front(a,b,F+.01,1.04,.002,[0x254368,0xc2773a,0xab3533][j%3])
   const m=(a+b)*.5
   if(j%3===2){
    for(let k=0;k<5;k++){
     const y=.206+k*.184
     face([m,y-.082,.006],[m+.039,y,.006],[m,y+.082,.006],[m-.041,y,.006],0x411b28)
     face([m,y-.041,.008],[m+.023,y,.008],[m,y+.041,.008],[m-.022,y,.008],0xf7d079)
    }
   }else for(const y of [.3,.57,.84]){
    for(let k=0;k<8;k++){
     const a=k*pi/4,t=a+.393
     const point=(a,r)=>[m+cos(a)*r,y+sin(a)*r,.006]
     face(point(a,.084),point(t,.061),point(a+.785,.084),[m,y,.006],0xf1bd67)
    }
    front(m-.032,m+.032,y-.032,y+.032,.008,0x732326)
   }
  }
  sign(l+.202,l+.584,.769,.989,.015,receive)
  sign(r-.618,r-.236,.769,.989,.015,order)
  box(x+.487,x+.834,1.104,1.344,-.32,-.129,black)
  front(x+.516,x+.807,1.143,1.329,-.127,0x8eafc8,7)
  box(x+.611,x+.733,1.34,1.388,-.306,-.151,black)
  box(l,r,.857,.926,-1.987,-1.442,steel)
  front(l-.14,r+.14,F,3.24,-2.03,iced?0xd1ae7b:ivory)
  for(const a of [l-.085,r+.085])box(a-.052,a+.052,F,3.24,-2.14,-.02,wall)
  flat(l-.1,r+.1,-2.14,0,3.23,ivory)
  post(x,-1.27,3.16,3.22,.091,0xfff0af,2)
  if(!iced){
   box(x-.31,x+.31,1.45,2.046,-2.012,-1.968,wood)
   for(let j=0;j<8;j++){
    front(x-.297+j*.076,x-.24+j*.076,1.48,2.017,-1.96,0x2a1d19)
    front(x-.286,x+.29,1.47+j*.074,1.482+j*.074,-1.945,wood)
   }
  }
  for(const a of [l+.307,r-.307]){
   box(a-.177,a+.177,2.424,2.71,-2.013,-1.853,ivory)
   for(let j=0;j<4;j++)front(a-.117,a+.117,2.46+j*.022,2.466+j*.022,-1.851,steel)
  }
  if(side){
   drape(l+.023,-.12,1,0x214978);drape(r-.023,-.12,-1,0x214978)
   const [a,b]=pattern===1?[pizza,sundae]:pattern===2?[gin,beer]:[naan,chai]
   sign(x-.771,x,1.892,2.57,-.162,a);sign(x,x+.771,1.892,2.57,-.162,b)
   for(const u of [x-.693,x+.693])post(u,-.176,2.569,2.675,.01,black)
  }else if(pattern<4){
   sign(x-.943,x+.943,2.088,2.601,-.351,label)
   for(const u of [x-.788,x+.788])post(u,-.372,2.6,3.229,.009,black)
  }
  if(hot){
   // 紙包みを並べた保温ケース。
   for(const a of [x-.736,x+.242]){
    for(const v of [-.505,-.038])post(a,v,1.106,1.668,.017,steel,7,4)
   }
   for(const h of [1.108,1.374,1.622])box(x-.751,x+.256,h,h+.027,-.532,-.017,steel,7)
   for(const h of [1.138,1.402])for(let j=0;j<5;j++){
    const u=x-.64+j*.19
    lathe(u,-.253,[[h,.04],[h+.167,.084],[h+.172,.071]],0xdcb877,6,0)
    ball(u,h+.156,-.253,.056,.037,0x914118,0,5)
   }
   pane(x-.735,x+.239,1.114,1.631,-.04)
  }else if(iced){
   for(let j=0;j<5;j++){
    const u=x-.959+j*.273,v=-.244,c=[0xc5293a,0xf0cb52,0x629a41,0xaf3247,0xea6636][j]
    lathe(u,v,[[1.104,.048],[1.289,.072],[1.309,.074,ivory],[1.313,0,c]],c,8,7)
    ball(u,1.323,v,.068,.069,c,0,6)
    rod([u,1.31,v],[u+.063,1.509,v],.012,ivory)
   }
   box(x+.039,x+.416,.94,1.797,-1.893,-1.311,steel,7)
   front(x+.097,x+.347,1.156,1.487,-1.305,black)
   post(x+.22,-1.255,1.216,1.43,.039,steel,1)
  }else{
   for(const u of [x-.834,x-.29]){
    lathe(u,-.27,[[1.106,.162],[1.304,.189],[1.33,.196],[1.396,.074],[1.41,0]],steel,10,7)
    post(u,-.27,1.404,1.453,.043,black)
   }
   if(side&&pattern===3)for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const a=x+.034+j*.092
    box(a,a+.084,1.105+.132*i,1.236+.132*i,-.31,-.145,0xa82c29)
    front(a+.019,a+.062,1.124+.132*i,1.186+.132*i,-.14,ivory)
   }
  }
 }
 for(const [j,list]of [bays,stalls].entries()){
  B=j?west:north
  if(j){
   sign(3.591,4.039,2.96,3.764,.063,ramen)
   sign(6.721,7.161,2.96,3.764,.063,naan)
   sign(7.118,7.521,1.48,2.446,.112,ice)
   sign(9.863,10.28,2.96,3.764,.064,juice)
  }else{
   sign(19.626,20.127,1.859,2.663,.063,momo)
   sign(19.626,20.127,1.057,1.859,.063,biryani)
   sign(22.796,23.426,1.851,2.595,.063,juice)
   sign(22.796,23.426,1.099,1.851,.063,chai)
  }
  for(const [i,[l,r]]of list.entries()){
   room=0;awning(l,r)
   let label
   if(i<list.length-1){
    const darkMenu=!j&&!i
    label=darkMenu?print(()=>{
     ctx.fillStyle='#201841';ctx.fillRect(0,0,384,96)
     ctx.strokeStyle='#f4bc59';ctx.lineWidth=1.7;ctx.strokeRect(163,7,58,34)
     for(const side of [-1,1]){
      const x=192+13*side
      line([[x-11,28],[x,24],[x+11,28],[x,32],[x-11,28]],'#f4bc59',1)
      disc(x,28,2.2,'#f4bc59')
     }
     line([[190,33],[194,33],[190,39],[194,42]],'#f4bc59')
     text('NEPALI KITCHEN',192,69,30,'#ffda7d')
    }):i?shopBoard(i,j):gift
    const mid=(l+r)/2,w=darkMenu?3.26:r-l
    sign(mid-w*.5,mid+w*.5,2.968,!j&&i===1?3.854:3.573,.058,label)
    if(i){
     const x=mid,y=3.906
     rod([x,y,.03],[x,y-.036,.41],.026,black)
     rod([x,y-.042,.427],[x,y-.183,.288],.096,black)
    }
   }
   if(i===list.length-1){
    floor(l+.3,r-.3,-.62,.58)
    continue
   }
   room=1
   if(i){counter(l,r,i,j,label);continue}
   floor(l+.3,r-.31,-.59,.6)
  }
  emit(j?'物販・軽食・パフェ':'中庭の食堂と飲食窓口')
 }
 // 会期映像297.5秒。立像手前の二枚の札と工芸台の白い解説。
 const [notice,giftInfo,objLabel]=(()=>{
  const [x,y]=print(()=>{
   ctx.fillStyle='#fffcf8';ctx.fillRect(0,0,384,96)
   for(const x of [24,104]){
    disc(x,31,16,'#951a37');disc(x,31,14,'#fff')
    for(let j=0;j<4;j++)line([[x-4+j*3,32],[x-4+j*3,21]],'#2b1b29',2)
    ctx.fillStyle='#2b1b29';ctx.fillRect(x-6,28,12,12)
    line([[x-11,20],[x+10,42]],'#951a37',3)
   }
   for(let i=0;i<9;i++)line([[64-i,10+i*2],[64+i,10+i*2]],'#a44755')
   const ink='#302838'
   text('nepal pavilion',64,35,6,ink,42)
   text('展示品',64,51,9,ink)
   text('手を触れないでご覧下さい。',64,66,10,ink,120)
   text('please do not touch',64,81,9,ink,119)
   for(const [a,b]of [[151,83],[270,12]])for(let j=0;j<18;j++)disc(a+13*cos(j*2.5),b+9*sin(j),3,j%2?'#bbd0ba':'#dcdece')
   const lines=['シンギングボールを奏でてみたい方は','1階のギフトショップで','お試ししていただけます','If you would like to try playing','the singing ball','You can try it in our gift store','on the first floor.']
   for(const [j,t]of lines.entries())text(t,208,j<3?16+j*11:54+(j-3)*9,j<3?9:8,ink,146)
   // 194秒。本文の判読できない展示解説は行、濃淡、右下の赤い印だけ残す。
   for(let j=0;j<14;j++){
    if([3,8,12].includes(j))continue
    for(let i=0;i<12-(j===0?5:j%3);i++){
     ctx.fillStyle=j===0?'#493d31':'#9f8e79'
     ctx.fillRect(298+6.4*i,8+j*5.2,5.4,j===0?3.4:2)
    }
   }
   disc(368,85,3,'#963335')
  })
  return [[x,y,128,96],[x+129,y,158,96],[x+290,y,94,96]]
 })()
 // 375秒。階段小窓左側。判読箇所だけ組み、二つの小さなコードは形のみにとどめる。
 const stairPoster=[1152,192,57,55]
 ctx.save();ctx.translate(1152,192)
 ctx.fillStyle='#e2985b';ctx.fillRect(0,0,57,55)
 ctx.fillStyle='#57a9bc';ctx.fillRect(1,1,38,18)
 ctx.fillStyle='#bb3a48';ctx.fillRect(39,0,18,19)
 for(const [i,a]of [...'友達になる'].entries())text(a,49,i*3+2,3,'#311730')
 for(const h of [13,44]){
  ctx.fillStyle='#e8eddd';ctx.fillRect(43,h,10,9)
  for(let j=0;j<4;j++){
   ctx.fillStyle='#45847a';ctx.fillRect(44,h+1+j*2,4+j%2,1)
  }
 }
 line([[1,30],[24,24],[36,22]],'#f9e562',4)
 line([[1,31],[24,25],[36,23]],'#26759c',2)
 line([[23,45],[11,51],[6,45],[14,41],[23,45]],'#f2dfb9',1,true)
 line([[32,42],[38,28],[43,42]],'#bd4039',1,true)
 ctx.restore()
 // 1F NEPALI KITCHEN　7月写真の橙の背もたれ、照明、壁面。
 B=north;room=1
 drape(4.24,-.087,1,0x3b3441);drape(9.3,-.087,-1,0x3b3441)
 sign(4.66,5.743,1.995,2.64,-.386,drink)
 for(const a of [4.69,5.7])post(a,-.392,2.64,3.314,.011,black)
 flat(.14,27.83,-7.18,-.01,F,0xb37b5a,9)
 flat(.14,23.24,-7.21,0,3.316,ivory)
 front(.16,23.26,F,3.34,-7.12,wall)
 for(const x of [.26,9.72,23.24,27.55])box(x-.065,x+.065,F,3.37,-7.23,0,wall)
 floor(.61,9.4,-6.82,-.33)
 for(const z of [-2.13,-5.29])for(const x of [1.93,4.8,8.42])chairs(x,z)
 for(const x of [2.25,7.34])chime(x,-3.58)
 for(const x of [2,4.8,8.18]){
  front(x-.71,x+.71,1.17,2.4,-7.065,wood,5)
  for(let k=-9;k<10;k++){
   const n=.128*k
   for(const d of [-1,1]){
    const lo=Math.max(-.61,n-.663),hi=Math.min(.61,n+.663)
    rod([x+d*(lo-n),1.78+lo,-7.049],[x+d*(hi-n),1.78+hi,-7.049],.026,dark,5)
   }
  }
 }
 fringe(.38,9.68,3.31,-7.04)
 for(const [a,s]of [[.344,1],[9.63,-1]])turn(a,-3.64,s*pi/2,()=>{
  fringe(-3.42,3.42,3.31,.089)
  if(s===1){
   box(-1.73,1.74,1.044,2.946,.027,.061,0x8c7e6e)
   for(let k=0;k<29;k++)front(-1.73,1.74,1.069+k*.064,1.079+k*.064,.077,0x65584f)
  }
 })
 art(6.37,1.06,-7.024,1.13,1.67)
 // 展示棟から独立した西の売店
 B=west
 flat(.06,16.84,-5,0,F,0xd2aa80,9)
 flat(.06,13.24,-5,0,3.316,ivory)
 front(.06,16.84,F,3.39,-4.981,wall)
 for(const u of [.1,3.75,13.19,16.79])box(u-.05,u+.05,F,3.34,-5.03,-.04,wall)
 floor(.44,3.43,-4.62,-.23)
 crafts(.33,3.4,-4.16)
 scarves(.34,.58,-1.69)
 for(const x of [.45,3.43]){
  box(x-.14,x+.14,F,2.54,-3.66,-1.1,wood,5);stop(x-.35,x+.35,-3.92,-.83)
  for(const y of [.65,1.21,1.73,2.25]){
   box(x-.221,x+.221,y,y+.052,-3.73,-1.08,dark)
   for(let i=0;i<5;i++)cup(x+(x<1?.19:-.19),y+.052,-1.24-i*.49,.136)
  }
 }
 art(1.87,1.27,-4.899,1.24,1.26,2)
 // 資料33の卓上の銀色の小物、天井に沿う連旗。
 for(let j=0;j<9;j++){
  const x=.4+.324*j
  box(x,x+.297,.997,1.029,-4.01,-3.838,j%2?steel:ivory)
  for(let i=0;i<4;i++)post(x+.037+i*.067,-3.92,1.029,1.048,.019,j%3?bronze:steel,1,5)
 }
 for(let k=0;k<2;k++)for(let j=0;j<21;j++){
  const x=.22+.165*j,y=3.254-.119*sin(j*pi/20),z=-4.62+(k?3.35-.14*j:0)
  front(x,x+.161,y-.171,y,z,[0x101733,ivory,red,0x183628,0xe9b62f][j%5],8)
  front(x+.049,x+.112,y-.125,y-.056,z+.001,j%5===1?dark:bronze)
 }
 emit('飲食の客席と販売棚')
 // 出口からの別動線。待機中の覆い板を外し、床案内・赤い傘とスタンプの台を置く。
 B=north;room=2
 // 資料27〜29。奥の煉瓦壁と出口上屋の下の縦目地を分けて同じ金物に階別図と注意書きを掛ける。
 for(const side of [-1,1]){
  const x=side<0?14.262:18.244
  turn(x,23.142,-side*pi/2,()=>{
   const l=side<0?-3.726:0,r=side<0?0:3.726
   front(l,r,.13,4.271,0,0xbebeb9,7)
   for(let j=0;j<23;j++){
    const u=l+.162*j
    front(u,u+.005,.138,4.263,.005,0x746f69)
    front(u+.006,u+.013,.138,4.263,.006,0xd2cfc8,7)
   }
   box(l,r,2.397,2.422,.005,.041,0x473630)
  })
  for(const z of [23.757,26.253]){
   post(x-side*.652,z,4.204,4.246,.078,ivory,2)
   post(x-side*.652,z,4.245,4.284,.014,steel)
  }
 }
 turn(14.282,24.208,pi/2,()=>sign(-.8,.8,1.08,2.2,.012,board))
 turn(14.283,18.39,pi/2,()=>sign(-.417,.417,1.233,1.845,.013,exit))
 // 建築12。図と注意書きは左壁に並び、その奥の椅子横に似顔絵の見本。
 turn(14.282,25.536,pi/2,()=>sign(-.375,.375,1.245,1.776,.013,path))
 const sample=[1220,192,308,55]
 ctx.save();ctx.translate(1220,192)
 ctx.fillStyle='#f6ede2';ctx.fillRect(0,0,308,55)
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(39+(i%2)*78,13+Math.floor(i/2)*28);ctx.scale(2.6,1)
  disc(0,-2,10,i<2?'#524239':'#97553e');disc(0,1,8,i<2?'#ebe2d1':'#f2be94')
  for(const j of [-1,1])disc(j*3,0,1,'#312633')
  line([[-4,4],[1,6],[4,3]],'#482f22');line([[-8,12],[0,9],[7,12]],i%2?'#894b32':'#37342c',4)
  ctx.restore()
 }
 ctx.restore()
 box(14.926,15.493,.131,.983,22.178,22.229,black)
 sign(14.938,15.484,.174,.973,22.234,[sample[0],192,156,55])
 post(14.565,22.015,.13,.561,.038,steel,1);post(14.565,22.015,.56,.615,.207,black)
 stop(14.18,15.748,21.591,22.516)
 // 建築02・04。出口の上屋に二本の旗竿。静止した布の折れをつける。
 for(const side of [-1,1]){
  const x=16.25+1.956*side
  post(x,26.77,4.209,5.981,.018,steel,1)
  ball(x,5.982,26.77,.041,.039,brass)
  if(side<0){
   const point=(u,v)=>[x-u*.51-.121*v,5.88-.83*u-.606*v,26.77+.068*sin(11*u)+.077*v]
   for(let i=0;i<8;i++){
    const a=i/8,b=a+.125
    face(point(a,1),point(b,1),point(b,0),point(a,0),0xfaf5f0)
   }
   for(let i=0;i<12;i++){
    const p=a=>{const v=point(.51+.171*cos(a),.5+.22*sin(a));v[2]+=.014;return v}
    face(p(i*pi/6),p((i+1)*pi/6),[x-.32,5.16,26.823],null,0xc12239)
   }
  }else{
   for(const [h,w]of [[5.89,.38],[5.36,.457]]){
    face([x,h,26.76],[x-w,h-.679,26.83],[x,h-.484,26.77],null,0x1344a3)
    face([x-.013,h-.058,26.785],[x-w+.052,h-.627,26.847],[x-.013,h-.454,26.787],null,0xbc1941)
    ball(x-.124,h-.364,26.826,.037,.041,ivory,0,6)
   }
  }
 }
 flat(14.495,17.973,26.259,26.58,.134,0xf4b236)
 for(let i=0;i<110;i++){
  const x=14.507+i*.0314
  front(x,x+.012,.134,.143,26.575,0xc4972e)
  flat(x,x+.012,26.286,26.546,.143,0xffce4c)
 }
 // 1327・1328の陸屋根と二台の室外機。
 function condenser(u,h,w,floorY){
   for(const a of [u-.315,u+.315])box(a-.043,a+.043,floorY,floorY+.088,.25,.858,steel)
   box(u-w*.5,u+w*.5,floorY+.08,floorY+.08+h,.314,.804,0xd2d2c9)
   const y=floorY+.08+.5*h
   turn(u-.052,.815,0,()=>{
    const r=.338*w
    for(let i=0;i<20;i++){
     const p=t=>[r*cos(t),y+r*sin(t),0]
     face(p(i*pi/10),p((i+1)*pi/10),[0,y,.001],null,0x55595c)
     rod(p(i*pi/10),[0,y,.006],.011,0x9b9d97)
    }
    ball(0,y,.017,.059,.059,steel,0)
   })
 }
 turn(18.262,18.601,-.369,()=>{
  condenser(.954,.767,.87,3.842);condenser(2.728,1.044,1.021,3.842)
 })
 // 建築01の搬入側。窓の下に並ぶ室外機と配管。車両や仮置きの荷は含めない。
 B=west
 for(const [u,h]of [[1.84,.79],[3.49,1.03],[5.598,.867],[7.73,.832],[9.973,1.183],[12.18,.918]]){
  turn(u,-4.917,pi,()=>{
   condenser(0,h,1.04,.014)
   rod([.42,h*.5,.412],[.626,h*.5,.229],.049,steel)
   post(.626,.229,h*.5,2.619,.024,0xb3a799)
   rod([.626,2.62,.229],[.626,2.62,.022],.046,0xada294)
  })
  stop(u-.744,u+.748,-5.934,-5.011)
 }
 B=north
 fringe(18.264,20.846,3.876,23.16)
 // 476秒。傘下の棚は細い線材、二つの支柱に青と赤の布、透ける箱に色違いの球。
 showcase(14.38,15.13,F,17.46)
 post(14.69,17.46,F,2.78,.027,brass,1)
 lathe(14.69,17.46,[[2.28,.935],[2.46,.848],[2.62,.656],[2.73,.36],[2.787,0]],0xd43044,16,8)
 for(let j=0;j<96;j++){
  const a=j*pi/48,b=a+pi/48
  const p=(v,y,r)=>[14.69+cos(v)*r,y,17.46+sin(v)*r]
  const hem=v=>p(v,2.137+.023*cos(v*8),.93+.014*sin(24*v))
  face(hem(a),hem(b),p(b,2.28,.935),p(a,2.28,.935),j%2?0xc9122b:0xaa1425,8)
  if(j%8===0)rod([14.69,2.622,17.46],p(a,2.28,.935),.012,steel)
 }
 for(const x of [14.43,15.07])for(const z of [17.19,17.73]){
  post(x,z,.99,1.933,.016,steel,1)
  for(const y of [1.1,1.849,1.894])post(x,z,y,y+.024,.023,steel,1)
 }
 for(const z of [17.19,17.73]){
  for(const y of [1.85,1.9])rod([14.43,y,z],[15.07,y,z],.012,steel,1)
  for(let i=0;i<12;i++){
   const a=14.43+i*.053
   rod([a,1.85+.05*(i%2),z],[a+.053,1.9-.05*(i%2),z],.008,steel,1)
  }
  for(const dir of [-1,1])face([15.071,1.51,z],[15.074,1.5,z+.036],[15.094,1.052,z+.04+dir*.085],[15.062,1.031,z-.045+dir*.085],dir===1?0x1258ae:0xd72347,8)
 }
 for(let i=0;i<9;i++){
  const x=14.43+.08*i
  rod([x,1.895,17.19],[x,1.895,17.73],.012,steel,1)
 }
 for(const y of [1.01,1.706])box(14.536,14.964,y,y+.045,17.257,17.654,black)
 for(const x of [14.546,14.954])for(const z of [17.265,17.646])post(x,z,1.041,1.725,.019,steel,1)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  ball(14.616+i*.115,1.126+j*.132,17.559-.019*(j%2),.069,.071,[0xcb2c53,0x2958c8,0x60bd41,0xf7ae36][(i+3*j)%4],7,6)
 }
 pane(14.55,14.95,1.054,1.706,17.649)
 turn(14.96,17.459,pi/2,()=>sign(-.182,.182,1.095,1.692,.006,stampFlag))
 room=0
 face([2.8,.13,.008],[24.91,.13,.008],[18.26,.13,18.66],[14.244,.13,16.8],0xc98c77,4)
 face([14.244,.13,16.8],[18.26,.13,18.66],[18.26,.13,26.87],[14.244,.13,26.87],0xc98c77,4)
 face([14.244,.13,26.87],[18.26,.13,26.87],[18.26,.01,27.84],[14.244,.01,27.84],0xc98c77,4)
 emit('出口・案内と中庭の舗装')
 // frn_15417d27 の屋根。柱と頂部は元のまま。隣の C02 は 26219 から。
 const old=ring.find(m=>m.userData.group===101&&m.userData.label==='signs')?.geometry
 if(old?.index.count===46251*3){
  const p=old.attributes.position,i=old.index.array,begin=25367*3,end=26219*3
  const prev=i.slice(begin,end)
  if(prev.every(n=>Math.hypot(p.getX(n)-229.515,p.getZ(n)+171.928)<3.68)){
   for(let k=begin;k<end;k+=3){
    const low=Math.min(p.getY(i[k]),p.getY(i[k+1]),p.getY(i[k+2]))
    if(low>3.3&&low<6.94)i[k+1]=i[k+2]=i[k]
   }
   old.index.needsUpdate=true
   const restore=()=>{i.set(prev,begin);old.index.needsUpdate=true;mat.removeEventListener('dispose',restore)}
   mat.addEventListener('dispose',restore)
  }
 }
 // 木の母屋、鉄骨の斜材、下面と白い外皮を分ける。房の並びは44・426・458秒。
 const dome=(angle,h,r)=>[domeX+r*cos(angle),h,domeZ+r*sin(angle)]
 const profile=[[3.352,3.623],[4.014,3.56],[4.692,3.37],[5.337,3.035],[5.92,2.57],[6.39,1.99],[6.72,1.34],[6.92,.66],[6.972,.076]]
 for(let i=0;i<32;i++){
  const a=i*pi/16,b=a+pi/16
  for(let j=1;j<profile.length;j++){
   const [h,r]=profile[j-1],[y,t]=profile[j]
   const patch=(off,k,s)=>face(dome(a,h,r+off),dome(b,h,r+off),dome(b,y,t+off),dome(a,y,t+off),k,s)
   patch(0,0xf3f0e9,0);patch(-.047,0xaaa7a1,0)
   rod(dome(a,h-.085,r-.079),dome(a,y-.085,Math.max(0,t-.079)),.063,0xb47748,5)
   if(i%4===0)rod(dome(a,h-.161,r-.166),dome(a,y-.161,Math.max(0,t-.166)),.133,0xd8d5ce,7)
   rod(dome(a,h-.096,r-.096),dome(b,h-.096,r-.096),.063,0xb47748,5)
  }
  const A=dome(a,3.36,3.605),C=dome(b,3.36,3.605)
  rod(A,C,.127,0xedddd0)
  const r0=(a+b)/2
  turn(domeX+3.593*cos(r0),domeZ+3.593*sin(r0),pi/2-r0,()=>fringe(-.357,.357,3.405,0))
 }
 for(let i=0;i<4;i++){
  const a=i*pi/2,b=a+pi/2
  const [x,,z]=dome(a,3.29,R)
  stop(x-.29,x+.29,z-.29,z+.29)
  rod(dome(a,3.32,R),dome(b,3.32,R),.161,0xd8c9bb)
  rod(dome(a,3.41,3.45),dome(a+.39,3.45,3.04),.091,ivory)
  rod(dome(a,3.41,3.45),dome(a-.39,3.45,3.04),.091,ivory)
  const [cx,cz]=[[19.799,6.728],[16.236,10.264],[12.698,6.701],[16.262,3.166]][i]
  lathe(cx,cz,[[.13,.122],[.17,.122],[.183,.108],[3.21,.108],[3.23,.136],[3.313,.136],[3.326,.059]],0xeeeae0,16,7)
  post(x,z,3.241,3.37,.132,0xe1d5c5)
  ball(...dome(a+.38,3.19,2.827),.086,.032,0xfff6c4,2,6)
 }
 const X=domeX,Z=domeZ
 for(let i=0;i<4;i++)turn(X,Z,i*pi/2,()=>{
  const a=1.045
  lathe(a,a,[[.13,.139],[.164,.135],[.24,.043],[.822,.029],[.889,.056],[.925,0]],0x8a4824,8)
  const q=t=>[a*(2*t-1),.817-.18*sin(t*pi),a]
  for(let k=0;k<12;k++)rod(q(k/12),q((k+1)/12),.022,0x754434)
 })
 box(X-.744,X+.744,.13,.3,Z-.744,Z+.744,ivory)
 box(X-.675,X+.675,.3,1.482,Z-.675,Z+.675,gold,1)
 for(const [y,w]of [[.29,.7],[1.366,.698],[1.421,.72],[1.52,.735],[1.635,.682]])
  box(X-w,X+w,y,y+.063,Z-w,Z+w,lightGold,1)
 for(let i=0;i<4;i++)turn(X,Z,i*pi/2,()=>{
  sign(-.62,.62,.636,1.185,.68,eyes)
  face([-.67,1.574,.661],[.67,1.574,.661],[0,2.414,.661],null,gold,1)
  for(const side of [-1,1]){
   rod([side*.665,1.607,.677],[0,2.42,.677],.052,lightGold,1)
   for(let k=0;k<8;k++)ball(side*.08*k,2.413-.102*k,.69,.036,.041,lightGold,1,5)
  }
  for(let j=0;j<7;j++)pillar(j*.172-.516,.69,1.407,.217,.045,gold)
  pillar(0,.692,1.797,.26,.092,lightGold)
  pillar(-.67,.67,1.54,.62,.078,gold)
 })
 for(let i=0;i<13;i++){
  const y=1.86+.315*i,r=.97-.054*i
  lathe(X,Z,[[y,r-.046],[y+.018,r,lightGold],[y+.222,r-.033],[y+.226,r-.095,lightGold]],gold,24)
  lathe(X,Z,[[y+.219,r-.033],[y+.311,r-.088]],0x493225,24,5)
 }
 for(let i=0;i<4;i++)rod(dome(i*pi/2,1.87,.992),dome(i*pi/2,5.875,.297),.066,brass,1)
 lathe(X,Z,[[5.93,.28],[6.12,.34],[6.18,.25],[6.42,.2],[6.83,.072]],gold,16)
 stop(X-1.2,X+1.2,Z-1.2,Z+1.2)
 emit('仏舎利塔と白い上屋')
 // エントランス側の折返しと西棟の下り。高さは渡り廊下と共通、段の奥行きは棟ごとに調整。
 function stairs(left,right,near,far,end,reverse){
  room=2
  const mid=(left+right)*.5,M=(F+H)*.5
  for(const x of [left,right])box(x-.054,x+.054,F,6.36,end,near+.015,wall)
  box(left,right,F,6.36,end-.05,end,wall)
  box(left,right,M-.16,M,end,far,0xc6afa2)
  floor(left+.25,right-.25,end+.25,far,M)
  box(left,right,H-.227,H,near,-.009,0xa48c7c)
  flat(left,right,near,0,H+.002,0xd6b99b,9)
  floor(left+.23,right-.23,near,-.27,H)
  floor(left+.23,right-.23,near,-.27,F)
  floor(left-.6,left+.37,near+.22,-.32,H)
  if(!reverse)front(left,right,H,6.32,-.021,wall)
  front(left,right,2.67,H-.22,-.021,wall)
  const gap=.115
  const runs=[[left,mid-gap],[mid+gap,right]]
  if(reverse)runs.reverse()
  runs.forEach(([l,r],i)=>{
   const fy=z=>i?M+(H-M)*(z-far)/(near-far):F+(M-F)*(near-z)/(near-far)
   floor(l+.203,r-.203,far,near,fy)
   for(let j=0;j<10;j++){
    const a=far+j*(near-far)/10,b=a+(near-far)/10,y=fy((a+b)/2)
    box(l,r,y-.211,y,a,b,0xc7b09c)
    const z=i?a:b
    box(l,r,y-.034,y+.006,z-.013,z+.013,0x564c47)
   }
   for(const x of [l+.09,r-.09]){
    rod([x,fy(far)+.88,far],[x,fy(near)+.88,near],.045,0x453934,5)
    for(let j=0;j<5;j++){
     const z=far+(j+.1)*(near-far)/4.23,y=fy(z)
     post(x,z,y-.074,y+.88,.016,steel,1)
    }
   }
  })
  box(mid-gap,mid+gap,F,H+.904,far,near,wall)
  box(mid-.127,mid+.127,H+.904,H+.94,far,near,0x78645a)
  stop(mid-.408,mid+.408,near-.2,near+.244,-.4,H+.2)
  const over=reverse?mid+gap:left
  // 上階で下段へ踏み外さないように、床の切欠きに沿う腰壁。
  box(over,over+(right-left)*.5-gap,H, H+.914,near,near+.09,wall)
  box(over,over+(right-left)*.5-gap,H+.914,H+.953,near,near+.103,wood)
  stop(over-.1,over+(right-left)*.5-gap+.1,near-.17,near+.25,H-.22,H+.4)
  art(mid,2.41,end+.068,1.36,1.57,reverse?2:0)
  if(reverse){
   front(14.59,15.48,4.28,5.43,end+.11,wood,5)
   front(14.63,15.44,4.35,5.38,end+.114,0xb5a593,7)
   screen(15.034,4.356,.798,.432,end+.147,.083)
   box(14.99,15.028,4.35,5.39,end+.119,end+.193,dark)
   sign(13.811,14.376,3.993,4.756,end+.121,stairPoster)
  }else{
   sign(mid-.272,mid+.272,1.29,1.874,near+.015,way)
   sign(25.93,26.52,1.24,1.89,.022,way)
  }
  for(const z of [end+.88,near+.64])post(mid,z,6.252,6.33,.106,ivory,2)
 }
 B=north
 stairs(23.34,27.34,-1.997,-5.19,-7.062,false)
 // 1階の階段脇。写真09の小塔は中庭本体と違い、銀色の丸い基壇を持つ。
 const sx=26.487,sz=-1.082
 lathe(sx,sz,[[F,.52],[.213,.61],[.318,.608],[.332,.565],[.49,.536],[.621,.439],[.702,.29],[.714,.15]],0xd6cbb3,18)
 for(let i=0;i<8;i++){
  const x=sx+.54*cos(i*pi/4),z=sz+.54*sin(i*pi/4)
  lathe(x,z,[[.201,.065],[.335,.058],[.379,.077],[.484,.022],[.501,0]],brass,6)
 }
 box(sx-.179,sx+.179,.702,1.022,sz-.179,sz+.179,gold,1)
 sign(sx-.156,sx+.156,.791,.927,sz+.18,eyes)
 box(sx-.199,sx+.199,.967,1.014,sz-.199,sz+.199,lightGold,1)
 for(let j=0;j<10;j++){
  const y=1.014+j*.048,r=.162-j*.0113
  lathe(sx,sz,[[y,r],[y+.039,r-.008],[y+.048,r-.0113,0x453224]],gold,12)
 }
 lathe(sx,sz,[[1.494,.049],[1.551,.099],[1.602,.086],[1.685,.036],[1.757,0]],lightGold,10)
 stop(sx-.812,sx+.812,sz-.816,sz+.809)
 art(26.484,.42,-1.863,1.02,1.53,1)
 for(const x of [26.15,26.83])post(x,-1.873,F,.49,.029,wood,5)
 stop(25.71,27.25,-2.037,-1.61)
 B=west
 stairs(13.32,16.724,-1.482,-3.657,-4.93,true)
 emit('上りと下りの二つの階段')
 function track(l,r,z,y){
  box(l,r,y-.035,y,z-.018,z+.018,black)
  for(let x=l+.49;x<r;x+=1.61){
   post(x,z,y-.135,y,.018,black)
   post(x,z,y-.253,y-.125,.058,black)
   post(x,z,y-.266,y-.252,.05,ivory,2)
  }
 }
 function top(limit,left,back,run,cut1,cut2){
  room=1
  box(left,limit,H-.32,H,back,0,ivory)
  flat(left,limit,back,0,H+.002,0xbda58c,9)
  flat(left,run,back,0,6.32,ivory)
  box(left,left+.09,H,6.32,back,0,wall)
  const panes=B===north?[2.52,5.23,8.63,12.06,15.35,18.76,22.06,25.28]:[1.18,4.54,7.82,11.23]
  front(left,run,H,6.32,back+.012,wall)
  for(const x of panes){
   box(x-.66,x+.66,4.42,5.85,back+.02,back+.092,dark,5)
   front(x-.614,x+.614,4.49,5.8,back+.094,0xb3afa1,7)
   box(x-.023,x+.023,4.5,5.81,back+.09,back+.13,wood)
   for(let j=0;j<13;j++){
    const l=x-.602+j*.091
    front(l,l+.027,4.49,5.04,back+.097,dark)
   }
   for(let j=0;j<6;j++)front(x-.612,x+.612,4.54+j*.094,4.56+j*.094,back+.099,dark)
   box(x-.684,x+.684,4.411,4.461,back+.022,back+.17,wood,5)
  }
  const rails=B===north?[back+1.56,-1.65]:[back+.94,-.93]
  for(const z of rails)track(left+.19,limit-.14,z,6.31)
  for(let x=left+.86;x<limit;x+=2.33)post(x,back*.5,6.28,6.318,.056,ivory,2)
  for(const [a,b]of [[left,cut1],[cut2,limit]])if(b>a){
   front(a,b,H,4.263,-.141,wall)
   front(a,b,6.211,6.32,-.141,wall)
   front(a,b,H,H+.072,-.166,dark)
  }
  frame(cut1,cut2,6.022,-.047,H)
  floor(left+.38,limit-.278,back+.37,-.33,H)
  floor(cut1+.29,cut2-.29,-.61,.58,H)
  // 立て置きの空調と吹出口
  for(const x of [left+1.03,limit-2.65]){
   box(x-.35,x+.35,H,5.84,back+.127,back+.57,ivory)
   for(let j=0;j<6;j++)front(x-.29,x+.29,5.46+j*.05,5.487+j*.05,back+.577,steel)
   stop(x-.59,x+.59,back+.1,back+.77,H-.2,5)
  }
 }
 function frameWall(a,b,z=-.122){
  front(a,b,H,6.32,z,wall)
  front(a,b,H,H+.075,z-.02,dark)
 }
 B=north
 top(23.34,.21,-7.2,27.372,7.27,9.48)
 frameWall(.35,7.23);frameWall(9.51,10.207);frameWall(22.86,23.34)
 for(const x of [12.908,16.224,19.55])frameWall(x,x+.599)
 for(const x of [3.4,6.96,10.31,13.71,17.01,20.38])art(x,4.36,-7.026,1.394,1.449,Math.floor(x))
 // 2F中央。赤布上の多重の寺院模型と紺布上の金工・水晶・銅器。
 function temple(x,z,b,w,k){
  const t=(h,r,top,s)=>box(x-r*w,x+r*w,b+h*w,b+top*w,z-r*w,z+r*w,s,1)
  for(let j=0;j<5;j++)t(.064*j,.617-.046*j,.064*j+.064,k)
  for(let j=0;j<3;j++){
   const y=.32+j*.252,r=.371-j*.068
   t(y,r-.035,y+.252,k);t(y+.196,r+.026,y+.224,k)
   for(const u of [-1,0,1])for(const side of [-1,1]){
    const c=x+u*r*.58*w
    front(c-.047*w,c+.047*w,b+(y+.025)*w,b+(y+.169)*w,z+side*r*w,0x382420)
    pillar(c-.065*w,z+side*r*w,b+y*w,.206*w,.021*w,k)
   }
  }
  lathe(x,z,[[b+w*1.026,.212*w],[b+1.38*w,.122*w],[b+1.49*w,.137*w],[b+1.74*w,0]],k,8)
  for(const s of [-1,1])for(const v of [-1,1])pillar(x+.274*s*w,z+.274*v*w,b+.796*w,.285*w,w*.061,k)
 }
 function plinth(l,r,z,w,k){
  box(l,r,H,H+.804,z-w,z+w,k)
  box(l-.027,r+.027,H+.804,H+.831,z-w-.026,z+w+.026,k)
  for(let i=0;i<(r-l)*5;i++){
   const x=l+.19*i
   front(x,x+.02,H+.027,H+.787,z+w+.005,k-0x0e0000)
  }
  stop(l-.27,r+.27,z-w-.24,z+w+.24,3.22,5.8)
 }
 plinth(16.69,19.841,-3.72,.947,0xb81e39)
 lathe(18.29,-3.72,[[H+.831,1.017],[H+.878,1.017],[H+.902,.988],[H+.911,.988],[H+.911,.942],[H+.975,.942],[H+.975,.892],[H+1.014,.892],[H+1.014,.846],[H+1.097,.846],[H+1.097,0]],0x543123,24)
 temple(18.29,-3.72,H+1.097,.859,0x79523b)
 // 写真18。銅色の大模型には四面の小扉、庇の縦桟、四隅の屋根と塔身の帯が見える。
 for(let side=0;side<4;side++)turn(18.29,-3.72,side*pi/2,()=>{
  const b=H+1.097,k=0x915f42
  box(-.204,.204,b,b+.186,.397,.625,0x653822,1)
  front(-.063,.063,b+.007,b+.103,.627,black)
  face([-.063,b+.103,.627],[.063,b+.103,.627],[0,b+.148,.627],null,black)
  ball(0,b+.045,.631,.022,.034,brass,1,6)
  box(-.239,.239,b+.166,b+.184,.398,.678,k,1)
  face([-.239,b+.184,.678],[.239,b+.184,.678],[.181,b+.243,.413],[-.181,b+.243,.413],0x8f5b3c,1)
  for(let j=-6;j<7;j++)rod([j*.036,b+.184,.678],[j*.028,b+.243,.414],.01,k,1)
  for(const u of [-1,1])for(let j=0;j<5;j++){
   const x=u*(.261+.046*j)
   ball(x,b+.035,.517,.019,.032,k,1,5)
  }
  for(let j=0;j<3;j++){
   const y=b+(.536+j*.252)*.859,r=(.397-.068*j)*.859
   face([-r,y,r],[r,y,r],[r*.64,y+.045,.64*r],[-r*.64,y+.045,.64*r],k,1)
   for(let i=-6;i<=6;i++){
    const x=r*i/6
    rod([x,y,r],[x*.64,y+.045,r*.64],.011,k,1)
    front(x-.009,x+.009,y-.021,y-.002,r+.003,0xbc8253,1)
   }
  }
 })
 for(let i=0;i<6;i++){
  const y=H+2.008+i*.048
  post(18.29,-3.72,y,y+.019,.192-.011*i,0x905e3e,1,10)
 }
 // 194秒。中央の細長い台。
 temple(21.05,-6.13,H,1.364,gold)
 stop(19.9,22.17,-7.2,-5.13,3.22,5.8)
 plinth(9.97,16.486,-3.72,.941,0x242e64)
 for(let j=0;j<7;j++){
  const x=10.38+j*.941,y=H+.833,z=-3.68
  for(const side of [-1,1]){
   const c=z+side*.724
   flat(x-.141,x+.141,c-.164,c+.164,y+.005,0xffffff,6,objLabel)
  }
  if(j===6||j===1)cup(x,y,z,.32)
  else if(j===5){
   for(const t of [-.2,.2]){
    post(x,z+t,y,y+.132,.137,brass,1);ball(x,y+.29,z+t,.184,.184,0xe4e4da,7,12)
   }
  }else{
   const h=5.45+.12*(j%3)
   for(const x1 of [x-.31,x+.31])for(const z1 of [z-.36,z+.36])post(x1,z1,y,h,.008,0xa9b6b5,7,4)
   for(const dz of [-.36,.36])pane(x-.31,x+.31,y,h,z+dz)
   turn(x,z,pi/2,()=>{for(const dx of [-.31,.31])pane(-.36,.36,y,h,dx)})
   flat(x-.326,x+.326,z-.37,z+.37,h,0xbeb49a,7)
   if(j%2)temple(x,z,y,.44,0x9e6031)
   else lathe(x,z,[[y,.25],[y+.074,.255],[y+.14,.191],[y+.32,.193],[y+.39,.232],[y+.56,.151],[y+.706,.057],[y+.81,.021]],j?0x366860:bronze,12)
  }
 }
 for(const [x,z,k]of [[6.26,-3.1,0],[4.26,-4.44,1],[8.07,-5.76,2]]){
  rod([x-1,5.76,z],[x+1,5.76,z],.034,brass)
  for(const a of [x-.71,x+.71])post(a,z,5.74,6.32,.012,black)
  for(const dir of [-1,1]){
   front(x-.88,x+.88,4.003,5.736,z+dir*.013,k?0x8a3932:0x234256)
   sign(x-.696,x+.696,4.187,5.615,z+dir*.018,painting[k])
  }
  stop(x-1.139,x+1.139,z-.24,z+.24,3.21,5.8)
 }
 emit('二階の工芸・寺院模型と掛軸')
 B=west
 top(13.32,.12,-4.94,16.73,14.03,15.96)
 // 渡り廊下は階段上端の踊り場に面する。上窓の外周だけを塞ぐ。
 frameWall(.16,.92);frameWall(12.62,14.015);frameWall(15.981,16.73)
 for(const x of [2.66,6.26,9.47,12.35])art(x,4.28,-4.766,1.08,1.57,Math.floor(x))
 // 297秒と夜の体験写真。紺地に黄色の二筋、端に繰り返される花と宝珠。
 const carpet=[1152,640,384,384]
 ctx.save();ctx.translate(1152,640)
 ctx.fillStyle='#11193f';ctx.fillRect(0,0,384,384)
 for(let k=0;k<2;k++){
  ctx.save()
  if(k){ctx.translate(384,384);ctx.rotate(pi)}
  const yellow='#f6d75a'
  for(let j=0;j<10;j++){
   const y=20+j*38
   for(let r=0;r<3;r++)line([[10,y-5+r*5],[28,y-5+r*5]],yellow,2)
   line([[34,y-7],[43,y],[34,y+7]],yellow,1,true)
  }
  // 長辺に沿う二匹。輪郭の毛、四肢、爪と宝珠、渦巻くひげ。
  const wave=x=>97+31*sin((x-64)*.039)
  for(let x=75;x<331;x++){
   const y=wave(x),r=14-.117*Math.max(0,x-247)
   disc(x,y,r,yellow)
   if(x%4===0)line([[x,y-7],[x+1,y-r-5],[x+3,y-8]],'#ffe68f',1,true)
  }
  for(let j=0;j<4;j++){
   const x=111+j*54,y=wave(x),dy=(j%2?-1:1)*37
   const z=y+dy
   line([[x,y],[x+12,y+dy*.57],[x-7,z]],yellow,9)
   disc(x-8,z,8,yellow);disc(x-16,z,6,j%2?'#619bad':'#d14a31')
   for(let i=0;i<4;i++)line([[x-5,z],[x-13,z-8+i*5],[x-23,z-8+i*6]],yellow,1.5)
  }
  disc(78,103,20,yellow)
  for(let i=0;i<10;i++)line([[81,109],[96+i*2,74+i*6],[78,87]],yellow,1,true)
  line([[78,93],[54,88],[58,102],[80,107]],yellow,1,true)
  line([[56,100],[74,105],[63,113]],'#be3328',5)
  disc(65,89,3,'white');disc(65,89,1.7,'#291312')
  for(let j=1;j<36;j++)disc(57+cos(j*.31)*j*.33,73+sin(j*.31)*j*.36,.82,'#efdeb6')
  for(let j=0;j<6;j++){
   const x=64+j*51,y=22
   for(let a=0;a<6;a++)disc(x+cos(a*pi/3)*10,y+sin(a*pi/3)*10,5.9,'#e6b142')
   disc(x,y,6.5,j%2?'#cf4e20':'#509e9f')
  }
  ctx.restore()
 }
 ctx.restore()
 flat(2.4,7.67,-3.75,-1.22,H+.01,0xffffff,6,carpet)
 for(let i=0;i<2;i++){
  const z=-2.49+(i-.5)*1.89
  temple(1.07,z,H,1.31,gold)
 }
 stop(.23,2.67,-4.57,-.55,3.23,6)
 box(1.87,2.49,H,H+.283,-3.58,-1.4,0xd49639)
 for(let i=0;i<3;i++){
  const z=-3.213+i*.727,h=i===1?4.531:4.831
  const x=2.157,b=H+.283
  // 297秒。中央は座位、両脇は立位。背面の舟形の光背。
  turn(x,z,pi/2,()=>{
   const edge=(j,r)=>{
    const a=(j/18-.5)*pi
    return [sin(a)*r,b+.186+(h-b+.132)*cos(a),-.151]
   }
   for(let j=0;j<18;j++){
    face(edge(j,.294),edge(j+1,.294),[0,b+.18,-.151],null,0x775037,1)
    rod(edge(j,.297),edge(j+1,.297),.031,brass,1)
    rod(edge(j,.253),edge(j+1,.253),.017,bronze,1)
    const [a,y]=edge(j,.272)
    ball(a,y,-.13,.018,.023,brass,1,5)
   }
  })
  lathe(x,z,[[b,.22],[b+.046,.223],[b+.058,.205],[b+.101,.211],[b+.126,.165],[b+.126,0]],brass,12,1,1.21)
  if(i===1)lathe(x,z,[[b+.126,.173],[b+.169,.19],[b+.24,.117],[h-.224,.107],[h-.144,.14],[h-.089,.057]],bronze,10,1,1.23)
  else{
   for(const s of [-1,1]){
    ball(x+.043,b+.154,z+.074*s,.071,.032,brass)
    rod([x,b+.156,z+.074*s],[x,h-.388,z+.066*s],.079,brass,1)
   }
   lathe(x,z,[[b+.249,.136],[b+.311,.156],[h-.371,.104],[h-.252,.116],[h-.163,.149],[h-.083,.069]],bronze,10)
  }
  ball(x,h,z,.097,.113,brass)
  ball(x-.014,h+.111,z,.067,.074,bronze)
  for(const s of [-1,1]){
   ball(x+.087,h+.009,z+.036*s,.009,.006,dark,1,5)
   ball(x,h-.014,z+.094*s,.019,.043,gold,1,5)
   const elbow=[x+.074,h-.307,z+.169*s],hand=[x+.17,h-(i===1?.303:.436),z+s*(i===1?.06:.16)]
   rod([x,h-.186,z+.118*s],elbow,.069,brass,1)
   rod(elbow,hand,.056,brass,1)
   ball(...hand,.036,.042,brass)
  }
  for(let j=0;j<3;j++)rod([x+.084,h-.136-j*.021,z+.081],[x+.141,h-.198-j*.018,z-.068],.014,gold,1)
  face([2.799,H+.026,z+.096],[2.799,H+.026,z-.096],[2.452,b+.009,z-.096],[2.452,b+.009,z+.096],0xffffff,6,objLabel)
 }
 for(const side of [-1,1]){
  const z=-2.49+side*.403
  box(2.852,3.284,H+.012,H+.093,z-.207,z+.207,0xb11027)
  if(side===1){
   box(3.025,3.097,H+.093,H+.316,z-.126,z+.126,0x212d57)
   face([3.098,H+.31,z-.126],[3.098,H+.31,z+.126],[3.098,H+.414,z],null,0x1f3259)
   for(let j=-3;j<4;j++)rod([3.099,H+.134,z+.033*j],[3.099,H+.368-.021*Math.abs(j),z+.03*j],.009,0x325378,7)
  }else{
   for(let j=0;j<2;j++)for(let k=0;k<10;k++){
    const a=k*pi/5
    ball(3.075,H+.165+.058*cos(a),z+(j-.5)*.14+.061*sin(a),.032,.032,0xe7eaf7,7,5)
   }
  }
 }
 stop(2.46,3.96,-3.83,-1.15,H-.25,5.7)
 for(const [i,[x,z,r]]of [[2.88,-1.471,.141],[2.884,-2.504,.129],[2.91,-3.461,.14],[3.529,-1.495,.117],[3.55,-2.448,.151],[4.48,-3.119,.19],[5.693,-1.793,.172]].entries()){
  post(x,z,H+.012,H+.054,r*.75,[red,0x1a553a,0x303581][i%3])
  cup(x,H+.054,z,r)
  if(i===4)rod([x-.098,H+.174,z-.064],[x+.053,H+.162,z+.083],.032,dark)
  stop(x-.35,x+.35,z-.35,z+.35,H-.25,5.7)
 }
 for(const [x,z,label]of [[3.458,-1.849,notice],[3.685,-2.183,giftInfo],[3.805,-3.21,notice]])
  turn(x,z,pi/2,()=>flat(-.142,.142,-.11,.11,H+.014,0xffffff,6,label))
 emit('祈りの展示とシンギングボウル')
 B=north;room=0
 // 11-1 の測量床4561〜4563。足元を含め開口間だけを通す。
 for(const [x,d]of [[6.828,2.39],[9.975,4.11]]){
  rod([x,4.709,.03],[x,4.709,d],.071,black)
  for(let z=.2;z<d;z+=.35)post(x,z,3.74,4.69,.012,0xa19585,7,4)
 }
 emit('渡り廊下')
 for(const [x,z]of [[6.824,2.325],[9.986,4.069],[8.18,5.024],[6.824,.225],[9.986,.225]])
  stop(x-.27,x+.27,z-.27,z+.27)
 // 屋根面は11-1、11-2、11-5の測量頂点をそのまま使用。横葺きと棟包みは図9。
 const roofIndex=base.geometry.index.array,roofP=base.geometry.attributes.position
 const spans=[1257,1258,1259,1260,1261,1276,1277,1278,1279,1318,1329,1330,
  3759,3760,3761,3762,3803,3804,3805,3806,3964,3965,3966,3967,4058,4059,4060,4061,5716,5717,5735,5773,5774,5791]
 const roofs=spans.map(t=>[0,1,2].map(k=>{
  const i=roofIndex[3*t+k],[x,z]=from(origin,roofP.getX(i),roofP.getZ(i))
  return [x,roofP.getY(i),z]
 }))
 if(roofs.every(tri=>tri.every(([x,y,z])=>x> -1&&x<29.6&&y>6.12&&y<9.59&&z> -7.8&&z<21.13))){
  B=north
  for(const [i,[a,b,c]]of roofs.entries()){
   const j=spans[i]*3
   roofIndex[j+1]=roofIndex[j+2]=roofIndex[j]
   face(a,b,c,null,0x814f55,10)
  }
  base.geometry.index.needsUpdate=true
  const ridge=(a,b,w=.093)=>rod(a,b,w,0x934856)
  for(const [basis,l,r,near,far,h,m,n,y]of [
   [west,-.83,17.723,.33,-5.433,6.547,2.13,14.77,8.733],
   [gate,1.208,9.855,.415,-4.293,6.14,3.55,7.51,7.96],
   [gate,-9.842,-1.205,.331,-4.377,6.14,-7.5,-3.55,7.96]
  ]){
   B=basis
   const v=(near+far)/2
   ridge([m,y,v],[n,y,v],.128)
   for(const d of [near,far]){
    ridge([l,h,d],[m,y,v]);ridge([r,h,d],[n,y,v])
    ridge([l,h,d],[r,h,d],.053)
   }
   for(const u of [l,r])ridge([u,h,near],[u,h,far],.053)
  }
  B=north
  ridge([.76,9.565,-3.69],[27.19,9.565,-3.69],.13)
  for(const [x,u]of [[-.6,.76],[28.55,27.19]])for(const [z,v]of [[.33,-.9],[-7.71,-6.47]]){
   ridge([x,6.54,z],[u,7.469,v])
   ridge([u,7.469,v],[u,9.565,-3.69])
  }
  emit('三棟の屋根の横葺きと棟包み')
 }
 // 左の張出しは金門から見て案内所の先。実測した軒、上下桟の内側に格子を組む。
 B=gate
 function screen(x,y,w,h,d,pitch){
  const r=w/2
  for(const side of [-1,1]){
   box(x+side*r-.019,x+side*r+.019,y-.04,y+h+.04,d-.032,d+.027,wood,5)
   for(let i=-h+.02;i<w;i+=pitch){
    const a=Math.max(0,-i),b=Math.min(h,w-i)
    if(b-a<.01)continue
    const z=d+(side>0?.012:0)
    rod([x+side*(i+a-r),y+a,z],[x+side*(i+b-r),y+b,z],.019,dark,5)
   }
  }
  for(const k of [y,y+h])box(x-r-.049,x+r+.049,k-.023,k+.023,d-.033,d+.039,wood,5)
 }
 for(const x of [-8.002,-3.04,3.052,8.015])screen(x,1.112,.42,.831,.102,.123)
 for(const x of [-6.93,-4.13,4.12,6.97])screen(x,3.117,.679,.35,.147,.12)
 for(const x of [-11.25,-10.306,-9.362]){
  screen(x,.814,.79,.89,.592,.092)
  for(const side of [-1,1]){
   const u=x+side*.436
   box(u-.033,u+.033,.55,1.84,.564,.641,dark,5)
   for(const y of [.603,.757,1.67,1.79])box(u-.061,u+.061,y,y+.053,.56,.667,wood,5)
   rod([u,1.487,.637],[x,1.764,.637],.071,wood,5)
  }
 }
 for(let i=0;i<11;i++){
  const x=-11.808+.301*i
  rod([x,2.012,.668],[x,2.55,.018],.036,0x542f26,5)
 }
 stop(-12.05,-8.56,-.19,.86)
 emit('木彫りの張出しと菱格子')
 // RL-in17の砂利帯。点群06OC95891Bの3本は既存の樹木。幹を増やさず根張りと下枝を足す。
 // 後二列は既存樹の枝元の高さで幹の曲がりを補正した世界座標の差。
 const roots=[[221.413,-203.386,4.65,.056,-.055],[220.116,-202.978,5.1,.036,.018],[221.421,-202.086,4.2,-.007,-.052]]
 const [x0,z0]=from(origin,192.891,-201.804)
 const c=.86015*origin[2]-.51004*origin[3],s=-.86015*origin[3]-.51004*origin[2]
 B=[x0,z0,c,s]
 let seed=4701
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
 // C02の近景連携時は同じ位置の地被と縁を隣館に委ねる。
 if(!meshes.luxUpdate){
  flat(22.31,24.92,-16.68,-14.1,.022,0x635d55)
  for(const u of [22.31,24.92])box(u-.021,u+.021,.002,.034,-16.68,-14.1,0x8d9088)
  for(const v of [-16.68,-14.1])box(22.33,24.9,.001,.034,v-.023,v+.023,0x92938f)
  for(let i=0;i<(mobile?420:820);i++){
   const x=22.39+2.46*rand(),z=-16.594+2.42*rand(),a=.011+.027*rand(),y=.024+.013*rand()
   const tone=[0x625954,0x433f38,0x7e7b76,0x938984][i%4]
   face([x-a,.022,z],[x,.022,z+a],[x+a,y,z],[x,.023,z-a],tone)
  }
 }
 seed=12271
 B=north
 for(const [X,Z,h,dx,dz]of roots){
  const [x,z]=from(origin,X,Z)
  for(let j=0;j<5;j++){
   const a=2*pi*j/5+rand()*.36,r=.15+.17*rand()
   rod([x,.139,z],[x+cos(a)*r,.024,z+sin(a)*r],.057,0x5a4734,5)
  }
  const [u,v]=from(origin,X+dx,Z+dz)
  for(let j=0;j<4;j++){
   const a=pi*.5*j+rand(),r=.43+.19*rand(),y=h*(.285+rand()*.137)
   const end=[x+cos(a)*r,y+.74,z+sin(a)*r]
   rod([u,y,v],end,.027,0x65523d,5)
   for(let f=0;f<3;f++){
    const angle=a+(f-1)*.59,p=[end[0]+.29*cos(angle),end[1]+.36*rand(),end[2]+.29*sin(angle)]
    rod(end,p,.011,0x756443,5)
    for(let k=0;k<13;k++){
     const b=k*2.39,t=.16+.84*k/12,xx=end[0]+(p[0]-end[0])*t,zz=end[2]+(p[2]-end[2])*t,yy=end[1]+(p[1]-end[1])*t
     face([xx,yy,zz],[xx+.057*sin(b)-.033*cos(b),yy+.025,zz+.057*cos(b)+.033*sin(b)],[xx+.109*sin(b),yy+.056,zz+.109*cos(b)],[xx+.057*sin(b)+.034*cos(b),yy+.011,zz+.057*cos(b)-.034*sin(b)],[0x678a35,0x899e3d,0x4c773b,0xa1ad57][k%4])
    }
   }
  }
 }
 emit('隣館境界の植樹ます')
 if(glass.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(glass,3))
  g.setIndex(Array.from({length:glass.length/3},(_,i)=>i))
  const coat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{...light.uniforms},
   vertexShader:vert,fragmentShader:varying+air+`
   uniform float captureFloor;
   void main(){
    if(P.y<captureFloor)discard;
    vec3 normal=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(cameraPosition-P);
    vec3 ray=reflect(-eye,normal);
    float f=pow(1.-abs(dot(normal,eye)),3.),d=max(night,after);
    vec3 sky=atmosphere(ray),floorCol=mix(vec3(.28,.20,.154),vec3(.135,.077,.041),d);
    vec3 refColor=mix(floorCol,sky,smoothstep(.015,.42,ray.y));
    vec3 reflected=refColor*.8+vec3(.033,.055,.064);
    gl_FragColor=vec4(haze(reflected,P),.188+.465*f+.12*(1.-d));
   }`})
  coat.forceSinglePass=true
  const panel=new T.Mesh(g,coat)
  panel.name='C01 展示窓と引戸のガラス';panel.userData.group=11;meshes.push(panel)
 }
 const inRange=(q,l,r)=>q>=l&&q<=r
 meshes.nepalAccess=(X,Z,eye)=>{
  if(X>218.7&&X<223.2&&Z> -205&&Z< -200){
   if(roots.some(([x,z])=>(X-x)**2+(Z-z)**2<.135))return false
   if(!meshes.luxUpdate){
    const u=.86015*(X-192.891)+.51004*(Z+201.804),v=.86015*(Z+201.804)-.51004*(X-192.891)
    if(inRange(u,22.26,24.97)&&inRange(v,-16.73,-14.05))return false
   }
   return
  }
  const [x,z]=from(origin,X,Z)
  if(x< -4.4||x>36||z< -7.95||z>28.1)return
  const [g,d]=from(gate,x,z),[w,v]=from(west,x,z)
  const u=b=>b===north?x:b===gate?g:w,t=b=>b===north?z:b===gate?d:v
  const h=eye-1.67
  for(const [b,l,r,a,c,p,q]of blockers){
   if(h>p&&h<q&&inRange(u(b),l,r)&&inRange(t(b),a,c))return false
  }
  for(const [b,l,r,a,c,k]of floors){
   if(inRange(u(b),l,r)&&inRange(t(b),a,c)){
    const y=typeof k==='function'?k(t(b)):k
    if(Math.abs(h-y)<.303)return y
   }
  }
  if(h>2.9&&x>7.16&&x<9.61&&z>=.248&&z<4.05&&v>=.22&&z<2.21+(x-6.84)*1.91)return H
  const exitLane=z>16.2&&z<27.86&&x>14.57&&x<17.925
  if(h<.56){
   if(exitLane)return .13-.12*Math.min(1,Math.max(0,z-26.87))
   if(g> -12.34&&g<11.76&&d>.385&&d<4.42)return .036
   if(z>.29&&v>.292&&d< -4.39&&x>3.25&&z<16.97&&!(x<14.55&&z>16.4)&&!(x>17.94&&z>16.56)){
    return .13
   }
  }
  // 閉鎖壁を越えて旧地盤や別階に復帰しない。棟外は会場の経路に委ねる。
  if((z>-.25&&z<17.05&&x>2.65&&d<.39&&v>-.29)||
    (x>-.15&&x<28.06&&z>=-7.47&&z<=.37)||
    (d<=.39&&d> -4.4&&g> -12.51&&g<9.18)||
    (w>-.12&&w<17&&v>=-5.22&&v<.32)||
    (x>14.1&&x<18.44&&z>16&&z<26.99))return false
 }
}
