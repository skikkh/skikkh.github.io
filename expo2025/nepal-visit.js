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
const bays=[[6.9,9.54],[10.35,12.87],[13.66,16.18],[16.98,19.5],[20.26,22.73],[23.63,25.86]]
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
 atlas.width=1920*scale;atlas.height=1184*scale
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
 // style 1 金工、2 灯具、3 組積、4 床、5 木、6 印刷、7 ガラス、8 布、9 室内床、10 横葺き、12 測量金工、13 測量煉瓦、14 塔身、15 銅器、17 織物、18 発光メニュー、19 採光
 function face(a,b,c,d,color,style=0,area=null){
  const n=positions.length/3
  for(const p of [a,b,c,d]){
   if(!p)continue
   const [x,y,z]=p,[X,Z]=to(origin,...to(B,x,z))
   positions.push(X,y,Z)
   if(area){const [u,v,w,h]=area;uv.push((u+(p===b||p===c?w-1:1))/1920,1-(v+(p===a||p===b?h-1:1))/1184)}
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
 // 会期の4K映像28・60秒と金門斜めの写真から測った色。一枚ごとに赤茶・灰茶・焦げ茶が混じり、目地は明るい灰色で約9mm。
 vec3 brickN(vec2 uv){
  vec2 size=vec2(.228,.074),q=uv/size;
  q.x+=.5*mod(floor(q.y),2.);
  vec2 v=min(fract(q),1.-fract(q))*size;
  float h=min(v.x,v.y),w=min(.04,max(.0007,fwidth(h))),line=smoothstep(.0046-w,.0046+w,h);
  float n=fract(sin(dot(floor(q),vec2(4.278,56.119)))*891.57),m=fract(n*37.7),f=noiseN(floor(uv*vec2(240.,520.)));
  vec3 k=mix(vec3(.594,.443,.386),vec3(.514,.424,.383),smoothstep(.3,.62,n));
  k=mix(k,vec3(.396,.329,.305),smoothstep(.79,.85,n));
  k*=.93+.14*m;
  float near=1.-smoothstep(.0015,.006,fwidth(uv.x)+fwidth(uv.y)),far=smoothstep(.03,.09,fwidth(uv.y));
  k*=1.+near*(.1*f-.06-.13*smoothstep(.56,.9,noiseN(floor(uv*vec2(61.,150.))))*step(.4,m));
  k=mix(k,vec3(.535,.418,.371),far);
  return mix(mix(vec3(.733,.704,.676)*(.96+.06*f*near),k,line),vec3(.565,.462,.42),far);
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
   base=brickN(sheet);
  }
  if(s==3.)base=brickN(U);
  if(s==4.){
   vec2 tile=q.yx;
   vec2 e=q-vec2(25.29,11.658);
   if(dot(e,vec2(.9325,.3612))>-.15)tile=vec2(dot(e,vec2(.3612,-.9325)),dot(e,vec2(.9325,.3612)));
   base=mix(base,blockN(tile,vec2(.201,.101),base,.0029),.51);
  }
  if(s==5.){
   vec2 uv=U.yx+vec2(sin(39.*U.x+27.*U.y)*.002,.0);
   float grain=.055*sin(78.*uv.x+sin(33.*uv.y))+.043*sin(234.*uv.x+cos(64.*uv.y));
   base*=.926+grain+.094*noiseN(floor(uv*vec2(453.,123.)));
  }
  if(s==6.||s==18.)base*=texture2D(nepalPrint,U).rgb;
  if(s==9.)base=mix(base,blockN(q+vec2(.8,.6),vec2(1.12,.135),base,.0014),.48);
  if(s==10.){
   float h=abs(fract((P.y-6.54)*7.98+.5)-.5),w=clamp(fwidth(P.y)*6.,.018,.39);
   base*=.683+.317*smoothstep(.052-w,.052+w,h);
   base*=.943+.092*noiseN(floor(U*vec2(483.,320.)));
  }
  float glow=1.-smoothstep(1.,4.,abs(q.y));
  float shade=1.-smoothstep(3.2,4.2,length(ctr));
  float day=.83+sunlit*.236-.252*shade;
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
  if(s==13.||s==3.)illumination*=mix(vec3(1.),vec3(1.09,.93,.68),d); // 夜の壁付け灯は電球色
  if(u>.5){
   float drop=mod(max(0.,P.y-.136),3.562);
   float pool=.5+.5*cos(q.x*2.07)*cos(q.y*2.07);
   illumination=vec3(1.,.937,.847)*(.82+.17*pool+.10*n.y+.045*drop);
   if(u>1.5)illumination*=.79;
  }
  vec3 color=base*illumination;
  // 芯材と外皮を分け、帯は周辺の瓦・窓・桁と金工の打ち目で反射方向を変える。
  if(s==1.||s==12.||s==14.||s==15.){
   vec2 sheet=vec2(P.x+P.z*.69,P.y)+vec2(P.z,-P.x)*.278;
   float fine=1.-smoothstep(.001,.024,length(fwidth(sheet)));
   float grain=noiseN(floor(sheet*vec2(293.,323.)))-.5;
   float castN=noiseN(floor(sheet*vec2(104.,97.)))-.5;
   vec3 m=normalize(n+vec3(grain,castN,-grain)*(.008+.016*fine));
   vec3 r=reflect(-v,m);
   float f=pow(max(0.,1.-abs(dot(m,v))),3.);
   float y=r.y+.078*r.z-.038*r.x;
   float stripe=smoothstep(.08,.28,y)*(1.-smoothstep(.5,.64,y));
   float rim=pow(max(0.,dot(r,vec3(.351,.859,.37))),24.);
   float key=pow(max(0.,dot(sun,r)),48.)*(1.-d);
   float soft=.224+.295*abs(y)+.169*stripe+.158*max(m.y,0.)+.148*sunlit;
   float under=1.-smoothstep(1.31,2.23,length(ctr));
   float facet=.034*fine*(grain+castN);
   float polish=.104*smoothstep(-.71,.89,r.z-r.x*.43);
   vec3 tint=base*mix(illumination,vec3(.961,.902,.776),.51);
   float goldN=1.-smoothstep(.16,.46,abs(base.r-.85));
   if(s==15.){
    // 銅塔底部・小扉。先の試写では庇の下が黒くつぶれた。
    soft=.249+.66*soft;
    tint+=vec3(.029,.026,.023);
   }
   color=tint*(soft+.194+facet+polish)+vec3(1.,.9,.689)*(.196*f+.54*key+.279*rim);
   if(u>.5&&s==1.)color+=base*(.038+.058*max(0.,r.y));
   if(s==12.){
    float recess=texture2D(nepalSkin,U).r;
    color+=vec3(.149,.091,.041)*(.33+.48*recess+.24*d);
    color*=.842+.21*recess;
   }
   if(u<.5){
    // 金門正面の左右に当たる壁灯、中央の明るい彫刻と落ち込む小像の背景。
    float arch=1.-smoothstep(1.32,2.12,length(q-vec2(25.29,11.658)));
    float archLight=arch*(.108+.147*d)*(.76+.26*abs(m.y));
    color+=vec3(1.,.701,.281)*archLight;
    if(under>.0){
     float lit=pow(max(0.,1.-abs(abs(r.x-.63*r.z)-.606)*1.43),9.);
     float wash=.136+.182*lit+.074*stripe+.104*smoothstep(.41,.98,P.y);
     color+=under*vec3(.978,.768,.323)*(wash+.085*goldN*(1.-d));
     color+=vec3(1.,.95,.74)*under*d*(.513*exp(-3.7*max(0.,P.y-.181))+.377*lit);
    }
   }
   if(s==14.){
    vec3 pigment=texture2D(nepalPrint,U).rgb;
    float paint=smoothstep(.52,.88,pigment.b)+1.-smoothstep(.11,.3,pigment.r);
    color=mix(color*(.337+1.014*pigment.r),pigment*(.76+.24*illumination),sat(paint));
   }
   vec3 excess=max(vec3(0.),color-.823);
   color-=excess*excess/(excess+.174);
  }
  if(s==7.){
   vec3 r=reflect(-v,n);
   float f=pow(1.-abs(dot(n,v)),3.);
   vec3 env=mix(vec3(.19,.105,.055),atmosphere(r),smoothstep(-.12,.14,r.y));
   color=mix(color,env*(1.-.4*d),.17+.52*f);
  }
  if(s==0.&&u<.5&&shade>.25&&P.y>3.35){
   color*=vec3(1.,1.025,1.107);
   if(n.y<.04)color*=.68-.28*d;
  }
  if(s==2.)color=base*mix(1.22,1.73,d);
  if(s==8.||s==17.){
   float fold=.894+.121*n.z+.048*sin(191.*U.x+4.*U.y);
   color=base*fold*mix(.974,.616+.31*max(0.,n.y),d);
   if(s==17.)color*=.72+.27*smoothstep(.06,.29,P.y-3.695);
  }
  if(s==19.){
   vec3 beam=mix(vec3(.98,1.,1.),vec3(.914,.768,.567),smoothstep(5.57,5.75,P.y));
   vec3 r=reflect(-v,n);
   float wash=smoothstep(.04,.57,abs(r.y));
   color=mix(beam,vec3(.113,.126,.173),d)+.102*wash;
  }
  if(s==18.){
   color=base*vec3(1.,.974,.949)*(.898+.141*d);
   if(q.x>10.33&&q.x<12.91&&abs(q.y)<.31)color+=vec3(.011,.088,.236)*d;
  }
  if(q.x>9.95&&q.x<22.99&&abs(q.y)<.21&&P.y>2.64&&P.y<4.27){
   float u0=min(min(abs(q.x-14.92),abs(q.x-18.24)),abs(q.x-21.52));
   float cone=exp(-2.2*length(vec2(u0,P.y-3.56)));
   float left=exp(-3.2*length(vec2(q.x-10.71,P.y-3.64)));
   float amber=exp(-3.95*length(vec2(q.x-16.578,P.y-2.924)));
   color+=d*(vec3(.26,.246,.189)*amber+vec3(.967,.996,1.)*(left*.433+cone*.371));
  }
  // 中庭の柱・基壇と折返しの入隅。日射の抜けと夜間の灯りの届き方を区別。
  vec2 wall=q-vec2(25.291,11.658);
  float ga=dot(wall,vec2(.9325,.3612)),gx=dot(wall,vec2(.3612,-.9325));
  if(s==4.){
   float nearWall=min(min(abs(q.y),westWall),min(abs(ga+4.04),abs(ga)));
   vec2 inner=abs(ctr);
   float feet=length(vec2(max(inner.x,inner.y)-3.554,min(inner.x,inner.y)));
   float edge=length(inner-vec2(1.045));
   float alcove=1.-smoothstep(.67,3.28,length(ctr));
   color*=1.-.27*exp(-nearWall*5.)-.33*exp(-feet*5.1)-.33*exp(-edge*6.2);
   color*=1.-(.211-.134*d)*alcove;
   color*=vec3(.953,.977,1.011);
   color+=vec3(.37,.246,.108)*d*exp(-2.9*abs(length(ctr)-.762));
   color*=1.-.22*d*(1.-smoothstep(.19,2.21,abs(ga)));
  }
  if(s==13.||s==3.){
   float wash=0.;
   if(abs(ga)<.106){
    vec2 m=vec2(abs(gx)-3.54,P.y-2.79);
    wash=exp(-3.7*length(m))+.51*exp(-4.11*length(vec2(abs(gx)-7.775,m.y)));
    color*=1.-.37*exp(-5.8*max(0.,abs(gx)-1.074))*(1.-smoothstep(2.35,3.76,P.y));
    color*=1.-.179*exp(-6.4*abs(P.y-3.926))*(1.-smoothstep(1.4,1.79,abs(gx)));
   }
   color+=vec3(1.,.889,.651)*wash*d*.93;
   if(abs(ga)<.106)color*=1.-.104*d*(1.-smoothstep(.0,.4,wash));
   color*=1.-.23*exp(-4.6*abs(P.y-.14));
  }
  if(u>.5&&s!=2.&&s!=18.&&s!=19.){
   bool upper=P.y>3.679;
   float closeFloor=upper?3.698:.136;
   vec2 west=q-vec2(14.244,16.793);
   vec2 roomQ=vec2(dot(west,vec2(-.461759,-.887006)),dot(west,vec2(.887006,-.461759)));
   bool second=q.y>0.08&&roomQ.y<.081;
   vec2 pos=second?roomQ:q;
   float width=second?4.94:7.2;
   float corn=min(abs(pos.y),abs(pos.y+width));
   float roomEdge=min(corn,abs(pos.x-.196));
   float drop=P.y-closeFloor;
   float pool=pow(.5+.5*cos(pos.x*3.902-2.7),2.);
   float spot=smoothstep(.1,1.66,drop)*(1.-smoothstep(1.75,2.66,drop));
   float lightpool=pool*spot*(1.-smoothstep(.16,1.46,roomEdge));
   color*=.937+.177*lightpool-.163*exp(-6.*abs(drop))-.21*exp(-5.7*roomEdge);
   if(upper&&s==9.){
    vec2 pl=mat2(.707107,-.707107,.707107,.707107)*pos*8.5;
    vec2 cell=floor(pl);
    float jointN=mod(cell.x+cell.y,10.);
    bool vertical=jointN<5.;
    vec2 board=vertical?vec2(pl.x,mod(pl.y+cell.x,10.)):vec2(pl.y,mod(pl.x+cell.y+5.,10.));
    vec2 plank=vertical?vec2(cell.x,cell.y-jointN):vec2(cell.y,cell.x-jointN+5.);
    float knot=noiseN(plank);
    float vein=sin(board.x*37.+sin(board.y*.71+board.x*11.)+knot*5.);
    float seam=min(min(fract(board.x),1.-fract(board.x)),min(board.y,5.-board.y));
    float grain=1.-smoothstep(.03,.15,length(fwidth(pl)));
    color=vec3(.558,.536,.526)*illumination;
    color*=.821+.133*knot+.029*grain*vein+(vertical?.016:.0)-.116*grain*(1.-smoothstep(.0,.026,seam));
    float rear=exp(-.39*abs(pos.x-.32));
    color+=vec3(.18,.166,.14)*rear*(1.-d);
    float altar=1.-smoothstep(.34,.79,max(abs(pos.y+2.49)-.81,abs(pos.x-1.79)-.56));
    float platform=1.-smoothstep(.034,.59,max(abs(q.y+3.72)-.947,max(9.97-q.x,q.x-19.84)));
    color*=1.-.29*(second?altar:platform);
   }
   if(!upper&&s==9.&&q.y<0.&&q.x<13.32){
    float leg=min(min(abs(q.x-7.1),abs(q.x-8.5)),min(abs(q.x-10.),abs(q.x-12.05)));
    float end=min(abs(q.y+3.6),abs(q.y+5.75));
    color*=1.-.32*exp(-1.6*length(vec2(leg,end)));
   }
  }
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
  for(const [x,y,m,n]of [[116,49,1,1],[258,60,.69,2]]){
   ctx.save();ctx.translate(x,y);ctx.scale(m,m)
   ctx.fillStyle=n===1?granate:blue;ctx.fillRect(7,11,27,15)
   text(n+'F',20,19,11,'white')
   line([[2,60],[11,60],[11,53],[77,12],[87,30]],dark)
   line([[3,75],[11,75],[11,86],[81,111],[85,98]],dark)
   line([[94,1],[121,1],[121,121],[94,111],[94,89]],dark)
   ctx.strokeStyle=dark;ctx.lineWidth=.8;ctx.beginPath();ctx.arc(66,67,14,0,pi*2);ctx.stroke()
   if(n===1){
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
   // 京26・資料29〜31。昇降機は右棟の中庭側、5番の奥。階段は4番の隣と8番の隣。
   line([[94,14],[105,14],[105,28]],dark)
   ctx.fillStyle='#fff';ctx.fillRect(96,17,7,8);ctx.strokeStyle=dark;ctx.lineWidth=.6;ctx.strokeRect(96,17,7,8)
   for(const x of [98,101]){disc(x,19.2,.8,dark);line([[x,20],[x,24]],dark,1.1)}
   text('エレベーター',108,31.5,5,granate,25)
   text('階段',88,86,5,granate);text('階段',82,26,5,granate)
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
 // 下端の帯。昇降機の列の貼紙、2階の貼紙、誘導灯、消火器の札、現在地。
 function low(x,w,h,draw){
  ctx.save();ctx.translate(x,1024);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();draw();ctx.restore()
  return [x,1024,w,h]
 }
 // 資料55（7月26日）。食堂の左柱。横倒しに刷って字の大きさを確保し、読めない赤字の後半は行だけにする。
 const liftNote=low(0,226,160,()=>{
  ctx.translate(226,0);ctx.rotate(pi/2)
  ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,160,226)
  text('エレベーターをご利用のお客様は',80,40,10,'#2a2426',148)
  text('こちらにお並びください',67,66,11,'#2a2426',124)
  text('エレベーターは車椅子、ベビーカー',55,93,6,'#c33a30',92)
  for(let j=0;j<8;j++){ctx.fillStyle='#d1685e';ctx.fillRect(104+j*6,90.5,4.4,5)}
  text('If you need to use the elevator, please line up here',80,111,6,'#2a2426',148)
  text('The elevator is for wheelchairs and strollers only',78,129,6,'#2a2426',143)
  text('Nepal pavilion',100,172,8,'#2a2426')
  line([[136,154],[149,166],[141,166],[150,179],[136,179],[136,154]],'#bd1f2b',1,true)
 })
 // 252・244秒。本文は読めないので行の濃淡だけ。
 const paper=low(230,113,160,()=>{
  ctx.fillStyle='#f7f5f2';ctx.fillRect(0,0,113,160)
  for(const [j,w]of [62,38,0,70,66,58,0,44].entries()){
   ctx.fillStyle=j?'#aeb0bb':'#7f8393';ctx.fillRect(56-w/2,62+j*9,w,j?2.4:3.6)
  }
 })
 const guide=low(346,96,72,()=>{
  ctx.fillStyle='#11a35c';ctx.fillRect(0,0,96,72)
  ctx.fillStyle='#f3fff6';ctx.fillRect(52,9,27,54)
  disc(43,20,5.4,'#f3fff6')
  for(const p of [[[41,27],[35,43]],[[40,30],[51,37],[58,33]],[[40,30],[29,33],[26,41]],[[35,43],[45,50],[42,62]],[[35,43],[30,54],[19,57]]])line(p,'#f3fff6',5.4)
 })
 const extinguisher=low(446,96,40,()=>{
  ctx.fillStyle='#c5212b';ctx.fillRect(0,0,96,40);text('消火器',48,21,25,'#fff',88)
 })
 const hereLabel=low(546,60,20,()=>{
  ctx.fillStyle='#edd9a7';ctx.fillRect(0,0,60,20);text('現在地',30,10.5,17,'#8e2331',56)
 })
 // 階別図の上の現在地。u,vは図の画素。
 function here(l,r,b,t,z,u,v,a,c){
  const m=(r-l)/384,n=(t-b)/240,x=l+u*m,y=t-v*n
  for(let j=0;j<12;j++){
   const p=k=>[x+5*m*cos(k*pi/6),y+5*n*sin(k*pi/6),z]
   face([x,y,z],p(j),p(j+1),null,0x8e2331)
  }
  sign(l+(a-10)*m,l+(a+10)*m,t-(c+3.4)*n,t-(c-3.4)*n,z,hereLabel)
 }
 // 星02の壺の背の彫りと星16の織地。以前の小塔の目の領域を4分割。
 const [filigree,thread,wine,cloud]=(()=>{
  const [x,y]=print(()=>{
   for(let k=0;k<4;k++){
    ctx.save();ctx.translate(48+k*96,48)
    ctx.fillStyle=['#af7432','#1f2342','#471529','#2a4662'][k];ctx.fillRect(-48,-48,96,96)
    const inks=k?['#a97442','#305369','#77789a','#a94047','#d3856d','#dfaf75']:['#6c411e','#ad712e','#663b18','#a36e28','#e2ad53','#fbd886']
    const stroke=(pts,w)=>{
     line(pts,inks[2],w);line(pts.map(([x,y])=>[x-.5,y-.93]),inks[5],w*.44)
    }
    for(let i=0;i<4;i++){
     ctx.rotate(pi/2)
     const curve=[]
     for(let j=0;j<=28;j++){
      const a=j*.359,r=19-j*.632
      curve.push([21+r*cos(a),25+r*sin(a)])
     }
     stroke(curve,2.9)
     for(let j=0;j<7;j++){
      const x=3+j*5
      line([[x,45],[x-2,39],[x+2,41],[x,45]],inks[j%6],1,true)
      disc(x,45,1.3,inks[4])
     }
    }
    for(let i=0;i<10;i++){
     ctx.rotate(pi/5)
     line([[-4,3],[-8,17],[0,30],[8,17],[4,3]],inks[1],1,true)
     stroke([[-3,5],[-6,17],[0,29],[6,17],[3,5]],1.7)
     disc(0,17,4.4,inks[3]);disc(1,17,2.3,inks[4])
    }
    for(let j=0;j<3;j++)disc(0,0,10-3*j,inks[j+2])
    ctx.restore()
   }
  })
  return [0,1,2,3].map(k=>[x+96*k,y,96,96])
 })()
 function sign(l,r,b,t,z,art){
  front(l,r,b,t,z,0xffffff,6,art)
 }
 // 7月の正面写真「京08」。眉と目は中央半分、両隅は巻いた打出しと蓮弁。
 const sacred=[1536,0,384,384]
 ctx.save();ctx.translate(1536,0)
 ctx.fillStyle='#b4833d';ctx.fillRect(0,0,384,384)
 // 金はメタルの起伏、黒白と朱は彩色。細い縁の暗部と明部を別々に刷る。
 const incise=(pts,width=3)=>{
  line(pts,'#573516',width)
  line(pts.map(([x,y])=>[x,y-1.6]),'#f5ce80',width*.47)
 }
 for(const side of [1,-1]){
  ctx.save()
  if(side<0){ctx.translate(384,0);ctx.scale(-1,1)}
  for(const u of [0,7])incise([[49+u,375],[49+u,100],[54+u,79],[65+u,59],[84+u,45],[116,39],[136,21+u],[193,21+u]],4)
  for(let j=0;j<5;j++){
   const x=23+29*j,y=76-j*14
   const curl=[]
   for(let k=0;k<29;k++){
    const a=k*.307,r=(1-k/30)*(21-j*1.45)
    curl.push([x+cos(a)*r,y+sin(a)*r])
   }
   incise(curl,3.6)
  }
  for(let j=0;j<8;j++){
   const y=106+34*j
   incise([[4,y],[44,y]])
   for(let n=0;n<3;n++){
    const x=8+n*13
    incise([[x-6,y+3],[x,y+13],[x+7,y+4],[x+6,y+19],[x,y+26],[x-6,y+19],[x-6,y+3]],2)
   }
  }
  for(let k=0;k<3;k++)incise([[7,350+k*6],[48,350+k*6],[72,367+k*6],[193,367+k*6]],3)
  for(let j=0;j<5;j++){
   const x=9+j*15,y=12+13*(j%2)
   incise([[x,y],[x+9,y+9],[x+17,y-3],[x+25,y+7]],2)
  }
  const ink='#22131e'

  function lids(upper,lower,tint){
   ctx.fillStyle=tint;ctx.beginPath()
   ctx.moveTo(...upper.slice(0,2));ctx.bezierCurveTo(...upper.slice(2));ctx.bezierCurveTo(...lower);ctx.fill()
  }
  lids([93,154,119,150,160,106,182,155],[147,124,128,167,93,154],ink)
  lids([98,171,113,158,176,154,180,183],[164,193,127,196,98,171],ink)
  lids([108,171,119,164,163,162,175,181],[149,190,128,187,108,171],'#fff5db')
  disc(140,173,12,ink);disc(140,173,9,'#b1896e');disc(140,172,8,'#160d12')
  line([[119,191],[143,194],[172,190]],'#512425',2.2)
  ctx.restore()
 }
 for(const [r,k] of [[10,'#7a1a15'],[7,'#a93723'],[4,'#e2a755'],[2.2,'#7b1b17']])disc(192,144,r,k)
 for(const [w,k]of [[11,'#40232c'],[4,'#fff7ee']]){
  ctx.strokeStyle=k;ctx.lineWidth=w;ctx.beginPath()
  ctx.moveTo(193,205);ctx.bezierCurveTo(195,198,176,203,187,212)
  ctx.bezierCurveTo(196,219,211,202,197,196);ctx.bezierCurveTo(178,185,166,213,188,222)
  ctx.bezierCurveTo(221,238,159,245,190,282);ctx.bezierCurveTo(203,298,190,309,190,311)
  ctx.stroke()
 }
 ctx.restore()
 const painting=[]
 for(let j=0;j<3;j++){
  const x=j*384,y=640
  painting.push([x,y,384,384])
  ctx.save();ctx.translate(x+192,y+192)
  const inks=['#ddab63','#8b3023','#34756c','#b38f51','#263342','#aa482b','#e1c595','#4d572d']
  ctx.fillStyle=inks[j*2+1];ctx.fillRect(-192,-192,384,384)
  for(let i=0;i<6;i++){ctx.strokeStyle=inks[i];ctx.lineWidth=3;ctx.strokeRect(-190+i*3,-190+i*3,380-i*6,380-i*6)}
  for(const dx of [-139,139])for(const dy of [-139,139])for(let r=34;r>0;r-=5)disc(dx,dy,r,inks[(r+j)%8])
  // 資料16、17、20。四方の楼門のある環と、物語絵の帯で囲んだ橙色の坐像。
  const frameInk=(x,y,w,h,k)=>{ctx.fillStyle=k;ctx.fillRect(x,y,w,h)}
  if(j===0){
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
  }else if(j===1){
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
  // 台形の吊り紐と識別できる3種の本紙。星16右手は緑と赤の交差する三角形。
  if(j===2){
   const rose='#c56f4b',lapis='#334462',sea='#448874'
   for(const [r,k]of [[172,lapis],[160,rose],[154,'#d5ad64'],[149,'#704543'],[146,sea]])disc(0,0,r,k)
   for(const [R,r,n]of [[147,112,24],[112,85,12]]){
    for(let i=0;i<n;i++){
     ctx.rotate(2*pi/n)
     const w=r*pi/n
     line([[-w*.91,r],[.12-w*.88,R-15],[0,R-3],[w*.89,R-15],[w*.91,r]],i%2?'#e9dec3':'#e4c579',1,true)
     line([[-w*.76,r],[0,R-9],[w*.77,r]],rose,2)
     disc(0,r+8,3,'#8e342e')
    }
    disc(0,0,r,rose)
    disc(0,0,r-3,sea)
   }
   disc(0,0,79,'#f6e8be')
   for(let j=0;j<9;j++){
    const s=j%2?1:-1,w=67-5.8*j,y=34-2.67*j
    line([[-w,y*s],[0,-(75-6*j)*s],[w,y*s],[-w,y*s]],j%2?'#842f27':sea,2.3)
   }
   disc(0,0,5.1,rose)
   for(let k=0;k<4;k++){
    ctx.rotate(pi/2)
    const x=143,y=144
    for(let j=0;j<12;j++){
     const a=j*pi/6
     disc(x+21*cos(a),y+21*sin(a),9.5,j%2?lapis:rose)
     disc(x+21*cos(a),y+21*sin(a),4.3,'#d9ac65')
    }
    disc(x,y,14,sea)
   }
  }else if(j===0){
   for(let i=0;i<4;i++){
    ctx.rotate(pi/2)
    for(let j=-5;j<=5;j++){
     const a=j*.123,r=139+(j%2)*7
     const u=r*sin(a),v=r*cos(a)
     disc(u,v,10,'#573426');disc(u,v,9,'#c99654')
     line([[u-8,v+4],[u-5,v-2],[u+5,v-2],[u+8,v+4]],'#834e24',1,true)
     disc(u,v-4,3.1,'#573533')
     for(let n=0;n<7;n++)disc(u+n*2-6,v+6,1.4,n%2?'#df693c':'#8d372c')
    }
    for(let i=0;i<18;i++)for(const y of [67,78]){
     const x=i*7-60
     disc(x,y,2.48,'#e4b468')
     disc(x,y,1.38,'#5f3026')
    }
   }
  }else{
   // 資料20。眼鼻、耳、袈裟、周囲の小画面。
   for(let i=0;i<9;i++){
    for(let k=0;k<9;k++){
     const x=i*38-152,y=k*38-152
     if(Math.abs(x)<102&&Math.abs(y)<133)continue
     for(let j=0;j<9;j++){
      const u=x-13+j*3
      disc(u,y+11,2.2,j%2?'#b55728':'#d39c40')
      disc(u,y-10,1.7,j%3?'#dca341':'#684430')
     }
    }
   }
   for(const s of [-1,1]){
    line([[s*4,-68],[s*9,-71],[s*16,-67]],'#75412f',1.5)
    line([[s*4,-64],[s*11,-62],[s*16,-64]],'#442927',1.6)
    disc(s*23,-58,5,'#ecad51')
    disc(s*23,-54,2.6,'#c08539')
   }
   line([[0,-64],[-3,-57],[2,-57]],'#ab6a31',1.4)
   line([[-6,-51],[0,-50],[6,-51]],'#ac4a2b',1.9)
   for(let i=0;i<6;i++)for(let j=0;j<9;j++)disc(-33+j*8,3+i*12-j*.7,1.6,i%2?'#aa4c26':'#d6943f')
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
  const N=2*Math.ceil((r-l)*(mobile?9:13))
  const at=j=>[l+(r-l)*j/N,h-.152-.043*Math.abs(sin(3*pi*j/N))+.027*sin(4.29*j+l),z+.049*(j%2)+.013*cos(3.57*j)]
  for(let i=0;i<N;i++){
   const a=at(i),b=at(i+1)
   face(a,b,[b[0],h,z],[a[0],h,z],i%2?0xa91823:0xd9273c,8)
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
  // 外装130の残壁は次の来訪でも使う。外した壁には返却済みの材質を戻さない。
  let owner=obj
  while(owner.parent&&owner.parent!==base)owner=owner.parent
  const reset=()=>{
   mat.removeEventListener('dispose',reset)
   if(obj.material!==mat)return
   if(owner.parent===base)obj.material=old
   else if(!owner.parent)obj.material=null
  }
  mat.addEventListener('dispose',reset)
 }
 // 既存の前面の高さ2.503・3.592・3.921mで奥行き.404・.746・.849m。
 const depth=y=>.409+(y-2.52)*.3146
 // 星02の彫刻と食02の斜め。下から二段目が壺。両袖で異なる手足の位置を残す。
 function niche(x,h,j,s){
  front(x-.159,x+.159,h+.062,h+.367,.421,brass,14,filigree)
  for(const y of [h+.041,h+.066,h+.367])
   box(x-.18,x+.18,y,y+.013,.39,.455,0xb7843d,1)
  for(const d of [-1,1]){
   const u=x+d*.139
   rod([u,h+.048,.43],[u,h+.259,.43],.019,brass,1)
   for(let i=0;i<7;i++){
    const a=i*pi/14
    const f=v=>[x+d*.14*cos(v),h+.209+.158*sin(v),.448]
    rod(f(a),f(a+pi/14),.013,lightGold,1)
   }
  }
  if(j===1){
   lathe(x,.455,[[h+.068,.091],[h+.101,.063],[h+.145,.093],[h+.209,.096],[h+.247,.071],[h+.267,.085],[h+.29,.043],[h+.324,.013]],gold,9,1,.68)
   return
  }
  const c=j===0||j===3?.037*s:0
  lathe(x,.445,[[h+.064,.073],[h+.087,.094],[h+.128,.06],[h+.153,.044],[h+.218,.069],[h+.24,.044]],gold,8,1,.72)
  ball(x+c*.43,h+.268,.463,.043,.046,lightGold,1,7)
  ball(x+c*.52,h+.313,.456,.033,.029,brass,1,6)
  for(const t of [-1,1]){
   const z=.489,arm=[x+t*.097,h+.144+(s*t===1&&c?.053:0),z]
   rod([x+t*.041,h+.211,z],arm,.031,brass,1)
   rod(arm,[x+t*(c?.096:.023),h+(c?.291:.163),z+.023],.022,lightGold,1)
   rod([x+t*.022,h+.12,z-.013],[x+t*.084,h+.087,z+.019],.042,brass,1)
   rod([x+t*.084,h+.087,z+.019],[x,h+.088,z+.034],.033,gold,1)
  }
 }
 for(const s of [-1,1]){
  const x=s*.991
  stop(x-.43,x+.43,.14,.722)
  for(let j=0;j<5;j++){
   const h=.163+j*.426
   box(x-.187,x+.187,h,h+.052,.343,.446,lightGold,1)
   for(let i=-3;i<=3;i++)ball(x+i*.048,h+.057,.445,.017,.022,brass,1,5)
   niche(x,h,j,s)
  }
  // 閾と上框、内面の連続した三角の彫り
  box(s*.771-.027,s*.771+.027,.146,2.308,.251,.379,0xd29f42,1)
  for(let j=0;j<13;j++){
   const y=.195+.159*j
   for(const [u,v]of [[0,.04],[.04,.08]])rod([s*(.724+u),y,.388],[s*(.724+v),y+.071,.388],.014,brass,1)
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
    const p=t=>relief(x+s*cos(t*.7)*(.116-.0067*t),y+sin(t*.7)*(.116-.0067*t),.036)
    rod(p(i),p(i+1),.021,k,1)
   }
  }
  for(let j=0;j<3;j++){
   const u=s*(.111+.03*j),y=3.409+.057*j
   rod(relief(0,3.366,.095),relief(u*2.52,y+.075,.09),.046,0xdda338,1)
   rod(relief(u*2.52,y+.075,.09),relief(u*1.52,y-.038,.081),.024,0xb77422,1)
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
  const h=x?.393:.644,b=2.528,r=h*.153
  for(const side of [-1,1])for(let i=0;i<8;i++){
   const curve=t=>{
    const a=pi*(t/8-.5)
    return relief(x+side*.352*h*cos(a),b+.46*h+.421*h*sin(a),.019)
   }
   rod(curve(i),curve(i+1),.016,bronze,1)
   if(i%2)florets(x+side*.326*h*cos(pi*(i/8-.5)),b+.46*h+.429*h*sin(pi*(i/8-.5)),h*.053)
  }
  for(let i=-3;i<=3;i++)florets(x+i*h*.086,b+.051*h,h*.082)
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
 // 上方の細い金の軒。写真「京01」の反りと、両袖の水平方向に通る電気配管
 for(let i=-20;i<20;i++){
  const edge=(u,z)=>[u*.095,4.293+.103*(u/20)**8-.108*z,z]
  face(edge(i,.034),edge(i+1,.034),edge(i+1,.537),edge(i,.537),0x987032,1)
  rod(edge(i,.523),edge(i+1,.523),.032,lightGold,1)
  if(!(i%2))rod(edge(i,.052),edge(i,.537),.019,brass,1)
 }
 for(const [x,h]of [[-.44,.134],[0,.268],[.44,.134]])
  lathe(x,.263,[[4.269,.06],[4.285+h*.37,.045],[4.285+h*.42,.055],[4.285+h*.5,.031],[4.285+h,0]],0xbf8530,9)
 fringe(-1.799,1.799,4.247,.498)
 box(-1.808,1.808,4.218,4.251,.015,.514,brass,1)
 for(const s of [-1,1]){
  const x=2.121*s
  box(x-.087,x+.074,2.78,2.856,.149,.213,0x292423,5)
  rod([x,2.821,.198],[x-.052*s,2.78,.275],.074,ivory,7)
  rod([x-.048*s,2.78,.269],[x-.06*s,2.766,.296],.052,black)
  // 袖の小さな青銅器。台座・透かした枝の先と葉
  const u=1.329*s
  for(let i=0;i<9;i++){
   const a=i*.76,x1=u+.112*cos(a),y=1.092+.157*sin(2*a)
   rod([u,.847,.288],[x1,y,.281+.077*sin(a)],.017,0x8a622d,15)
   for(let j=0;j<3;j++)ball(x1+.032*(j-1),y-.016*(j%2),.281+.077*sin(a),.023,.034,0x9d7934,15,5)
  }
 }
 // 食02で見える左の小さな紙の案内。文字列は未判読、印字の濃淡と台だけを残す
 post(-1.816,.21,.038,1.111,.022,0x6b4a37,5)
 post(-1.816,.21,.034,.055,.172,steel,7)
 front(-2.016,-1.616,.831,1.093,.243,ivory)
 for(let j=0;j<13;j++){
  const y=1.047-.014*j
  for(let k=0;k<3;k++){
   const x=-1.984+k*.116
   front(x,x+.089+.017*sin(j+k),y,y+.0032,.244,0x9e9388)
  }
 }
 stop(-2.124,-1.601,.023,.413)
 const gateTitle=(t,k)=>print(()=>{
  ctx.fillStyle='#232252';ctx.fillRect(0,0,384,96)
  text(t,192,51,k,'#ffebbc',368)
 })
 const gateFlag=gateTitle('NEPAL PAVILION',68),gateLocal=gateTitle('नेपाल मण्डप',65)
 sign(1.28,3.38,2.054,2.329,.043,gateFlag)
 sign(1.28,2.713,1.655,1.94,.05,gateLocal)
 sign(-2.729,-1.264,1.23,2.2,.038,board);here(-2.729,-1.264,1.23,2.2,.047,167,142,167,152)
 for(const x of [-7.81,-3.39,3.55,7.73]){
  lamp(x,2.81,.056)
  post(x,.261,2.642,2.706,.09,dark,5,6)
  lathe(x,.261,[[2.901,.123],[2.924,.125],[3.019,.018],[3.038,0]],0x463525,6,15)
  for(let j=0;j<6;j++){
   const a=j*pi/3
   rod([x+.073*cos(a),2.674,.261+.073*sin(a)],[x+.105*cos(a),2.912,.261+.105*sin(a)],.011,0x351f15)
  }
 }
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
 flat(-12.31,11.76,0,4.4,.036,0xbb846d,4)
 face([-12.31,.036,4.4],[11.76,.036,4.4],[11.76,.005,4.91],[-12.31,.005,4.91],0xbb846d,4)
 face([-.82,.177,.16],[.82,.177,.16],[.82,.036,.93],[-.82,.036,.93],0xbb8a78,4)
 emit('正面・金門・案内所')
 // 資料45・52・55。一本脚の濃茶の卓と、橙か炭色の椅子。椅子は中庭側と奥側で向き合う。
 function table(x,z,tones){
  box(x-.33,x+.33,.822,.86,z-.36,z+.36,0x5b3a28,5)
  post(x,z,F,.822,.035,black);lathe(x,z,[[F,.235],[F+.024,.225],[F+.03,.03]],black,10)
  for(const [i,k]of tones.entries()){
   const s=i?-1:1,q=z+s*.6
   lathe(x,q,[[.556,.19],[.588,.2],[.592,0]],k,10,0)
   for(const t of [-1,1]){
    rod([x+t*.17,F,q-s*.17],[x+t*.13,.565,q-s*.12],.024,k)
    rod([x+t*.18,F,q+s*.2],[x+t*.15,.9,q+s*.19],.024,k)
   }
   box(x-.18,x+.18,.8,.985,q+s*.19-.014,q+s*.19+.014,k)
  }
  stop(x-.42,x+.42,z-.96,z+.96)
 }
 // 京34・388秒。天井際の大きな車輪と、鎖で下がる小さな輪。電球は輪の下に向く。
 function chime(x,z,h){
  post(x,z,h-.13,h,.05,black)
  const bulb=(a,b,y)=>{
   post(a,b,y-.09,y,.017,black,0,5)
   ball(a,y-.145,b,.031,.062,0xffde92,2,6)
  }
  for(const [y,r,n]of [[h-.14,.38,8],[h-.36,.23,7]]){
   lathe(x,z,[[y-.014,r],[y+.014,r]],black,mobile?18:24,0)
   for(let i=0;i<n;i++){
    const a=(i+.5)*2*pi/n,u=x+r*cos(a),v=z+r*sin(a)
    if(n===8)rod([x,y,z],[u,y,v],.017,black)
    else if(!(i%2))rod([u,y,v],[x+.33*cos(a),h-.14,z+.33*sin(a)],.008,black)
    bulb(u,v,y)
   }
  }
 }
 // 44、388、426、458秒。食堂に隣接した注文口・ナマステ・モモ・氷の順。
 // 京30、食08・11・13、資料38・44・49〜51。窓上、吊りメニュー、縦の注文案内、提供台は別の面。
 function food(x,y,size,j){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size*.642)
  disc(0,.116,1,'#39221da8');disc(0,0,1,'#f3ede1');disc(0,-.025,.914,'#c1b7ae')
  disc(.017,-.059,.86,['#b47622','#e6dabc','#d65520','#eddcb2'][j%4])
  for(let n=0;n<(j%4===1?6:39);n++){
   const a=n*2.397,r=.758*Math.sqrt((n+.33)/39)
   if(j%4===1){
    const u=.58*cos(n*pi/3),v=.59*sin(n*pi/3)
    disc(u,v,.273,'#a68647');disc(u-.022,v-.073,.245,'#f3dca1')
    for(let i=-1;i<2;i++)line([[u+i*.202,v+.12],[u-.07,v-.198]],'#c09860',.034)
   }else{
    const u=r*cos(a),v=r*sin(a)-.061
    const c=j%4===3?['#c3a472','#b3703e','#edd69a','#fff0ab']:['#ffbe51','#f1dfae','#a33817','#f27b2b','#754013','#ebb643','#588131']
    disc(u,v,.038+.07*Math.abs(cos(a*3)),c[n%c.length])
   }
  }
  if(j%4===1){disc(0,0,.247,'#f2d5c7');disc(.013,-.033,.185,'#bd3a28')}
  ctx.restore()
 }
 const kitchen=[1536,384,384,216]
 const labels=['ダルバートセット','モモ','ジョルモモ','セクワ','チーズチキングリル','チョーミン','サモサ','ロティーロール','スパイシーポテト','ポテトフライ','マッカンチキンカリー','ベジタブルカリー','チキンカリー','キーマカリー','チーズナン','プレーンナン','ライス','チキンビリヤニ','グラブ・ジャムン＆ヨーグルト']
 const prices=['3,800','1,500','1,800','1,100','1,200','1,500','1,100','1,100','1,000','800','1,500','1,300','1,300','1,300','1,200','750','750','2,000','1,000']
 ctx.save();ctx.translate(1536,384)
 ctx.fillStyle='#1d1c3b';ctx.fillRect(0,0,384,216)
 const pale='#f5e4c1'
 text('NEPALI KITCHEN',189,9,8,pale)
 function price(j,x,y,r){
  food(x,y,r,j===1?1:j>=10&&j<14?2:j%4)
  const a=x-r*.78,b=y+r*.566
  ctx.fillStyle='#bc2635';ctx.fillRect(a-4,b-1,10,7)
  text(String(j+1),a+1,b+3,6,'white',9)
  text(labels[j],x,b+8,5.3,'#fff',r*2)
  text('¥'+prices[j],x,b+15,j?6:9,pale,r*1.94)
  line([[x-r*.77,b+20],[x+r*.604,b+20]],'#b3aa9c',.61)
 }
 price(0,55,39,49);price(1,142,26,28);price(2,142,68,28)
 for(let j=0;j<7;j++)price(3+j,j<3?211+66*j:199+50*(j-3),j<3?26:68,21)
 for(let j=0;j<4;j++){
  ctx.strokeStyle=pale;ctx.lineWidth=.7;ctx.strokeRect(6+94*j,106,88,52)
  price(10+j,50+94*j,118,32)
 }
 for(let j=0;j<5;j++)price(14+j,21+41*j,181,16)
 text('DESSERT',168,166,5,pale)
 text('DRINK',234,166,8,pale)
 for(let k=0;k<2;k++)for(let i=0;i<6;i++){
  const x=261+k*56,y=169+7*i
  ctx.fillStyle='#b73b4b';ctx.fillRect(x,y,10,6)
  text('D'+(k*6+i+1),x+5,y+3,4,'white',10)
  text((k?['ネパールビール','生ビール','レモンチューハイ','ハイボール','ワイン 白','ワイン 赤']:['ラッシー','マンゴーラッシー','アイスマサラチャイ','コーラ','ジンジャーエール','烏龍茶'])[i],x+31,y+3,4.5,'white',35)
 }
 function glassArt(x,y,r,n){
  const c=['#e5dfbf','#efa825','#91603e','#e5c487'][n%4]
  line([[x-r,y-r],[x+r,y-r],[x+r*.72,y+1.31*r],[x-r*.72,y+1.31*r]],c,.4,true)
  line([[x-r,y-r],[x+r,y-r],[x+r*.72,y+1.31*r],[x-r*.72,y+1.31*r],[x-r,y-r]],'#cfcbc4',.7)
  line([[x-r*.6,y-.84*r],[x+.8*r,y-.84*r]],'white',1.2)
  line([[x-r*.5,y-r*.8],[x-r*.41,y+r]],'#fff8df',.9)
  line([[x,y],[x+.66*r,y-1.68*r]],'#6f4f39',.75)
 }
 for(let j=0;j<3;j++)glassArt(225+j*10,186+8*(j%2),8,j)
 ctx.restore()
 const menuTile=(i)=>[1536+i%2*192,601+105*Math.floor(i/2),192,105]
 for(let i=0;i<4;i++){
  const [x,y]=menuTile(i)
  ctx.save();ctx.translate(x,y)
  const ink=i<2?'#8b2a31':pale
  ctx.fillStyle=i<2?'#f6f0e8':'#242442';ctx.fillRect(0,0,192,105)
  if(i===0){
   text('ドリンク / Drinks　¥850',96,12,9,ink)
   const names=['ラッシー','マンゴーラッシー','ココナッツラッシー','ヒマラヤアイスコーヒー','マサラアイスチャイ','タピオカマサラチャイ','生ビール','ネパールビール','ネパーリークルフィ']
   names.forEach((n,j)=>{
    const u=12+j%3*62,v=27+Math.floor(j/3)*28
    glassArt(u,v,6,j);text(n,u+26,v,6,'#382327',39)
    line([[u+9,v+6],[u+36,v+6]],'#9b807a',1)
   })
  }else if(i===1){
   for(const [j,c]of ['ジョルモモ','ビリヤニ','グリルチキンカトマンズロール','スチームモモ','ハニーシナモンチーズナン','チキンカレー＆ライスまたはナン','チキンチリライス','キーマチーズナン'].entries()){
    const u=34+j%3*62,v=11+32*Math.floor(j/3)
    text(c,u-3,v,5.7,ink,58);food(u,v+12,14,j===3?1:j===1?0:j%4)
   }
   food(159,83,22,3)
  }else{
   text('フードメニュー　Food Menu',96,11,9,pale)
   for(let j=0;j<10;j++){
    const u=j%5*37+22,v=32+41*Math.floor(j/5),k=(i-2)*10+j
    if(k===19){text('DESSERT',u,v,6,pale);continue}
    ctx.strokeStyle='#d1aa7a';ctx.lineWidth=.52;ctx.strokeRect(u-17,v-3,34,29)
    food(u,v-2,14,k);text(labels[k],u,v+13,5.6,'white',31);text('¥'+prices[k],u,v+21,6,pale)
   }
  }
  ctx.restore()
 }
 const sideList=[1536,813,131,210]
 ctx.save();ctx.translate(1536,813);ctx.fillStyle='#fff4e6';ctx.fillRect(0,0,131,210)
 text('BIRYANI & MOMO HOUSE',66,10,9,'#492b29',123);text('ビリヤニ＆モモハウス',66,19,7,'#492b29')
 for(const [i,k]of ['ジョルモモ','スチームモモ','ビリヤニ'].entries()){
  const x=i===2?42:35+i*62,y=i===2?126:57
  food(x,y,i===2?32:26,i===2?0:1)
  text(k,x,y-23,7,'#9e2a22',59)
  text(['¥1,600','¥1,500','¥2,000'][i],x,y+23,7,'#9e2a22')
 }
 for(let j=0;j<15;j++)line([[80,104+3*j],[119-6*(j%3),104+3*j]],'#62534b',.7)
 food(32,181,21,3);food(95,181,21,0)
 ctx.restore()
 // 赤はしずく、青と黄は放射花。幅一巡ごとに黒縁と点の帯。
 const drapery=[1668,813,252,210]
 ctx.save();ctx.translate(1668,813)
 for(let i=0;i<3;i++){
  const x=42+i*84
  ctx.fillStyle=['#e88615','#bd4329','#49729d'][i];ctx.fillRect(x-42,0,84,210)
  line([[x-38,0],[x-38,210]],'#211721',8)
  for(let n=0;n<25;n++)disc(x-38,n*9,2.5,pale)
  for(const y of [35,105,175]){
   if(i===1){
    for(const [r,c]of [[26,'#f4e0b5'],[23,'#212039'],[17,'#c0831a'],[11,'#2b4c6c']]){
     disc(x,y+6,r*.789,c)
     line([[x-r*.78,y+5],[x,y-r*1.22],[x+r*.78,y+5]],c,1,true)
    }
   }else{
    for(const [r,c]of [[31,'#fff3d9'],[28,'#331927'],[24,'#c7482a']]){
     const stars=[]
     for(let j=0;j<16;j++)stars.push([x+cos(j*pi/8)*r*(j%2?.735:1),y+sin(j*pi/8)*r*(j%2?.735:1)])
     line(stars,c,1,true)
    }
    disc(x,y,16,'#201a23');disc(x,y,10,'#c37926');disc(x,y,6,'#334d5c')
    for(let n=0;n<12;n++)disc(x+13*cos(n*pi/6),y+13*sin(n*pi/6),1.6,pale)
   }
  }
 }
 ctx.restore()
 function dish(x,y,r,kind){food(x,y,r,kind)}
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
  if(!w&&i===1)return kitchen
  return print(()=>{
   const k=w?i+4:i
   const themes=['','#221941','#fff4de','#f8e5a9','#a1e7ef','#f6f7f0','#ffe7d9','#211814']
   ctx.fillStyle=themes[k];ctx.fillRect(0,0,384,96)
   ctx.strokeStyle=k===1?'#eec33d':k===6?'#d66969':'#c9a575'
   ctx.lineWidth=2;ctx.strokeRect(2,2,380,92)
   if(k===2){
    food(32,31,31,1)
    food(352,24,27,2);food(327,69,23,0);food(363,72,16,3)
    glassArt(54,66,11,1)
    disc(24,49,12,'white')
    for(const s of [-1,1]){
     disc(24+s*4,49,2,'#31242a')
     line([[24,62],[24+s*14,54]],'#31242a',2)
     line([[24,60],[24,74],[24+s*6,83]],'#31242a',2)
    }
    text('Namaste Nepal',192,32,34,'#a52f26',259)
    text('ナマステネパール',192,68,27,'#942431',255)
   }else if(k===3){
    text('BIRYANI & MOMO HOUSE',192,19,21,'#92201b')
    text('ビリヤニ & モモハウス',192,41,19,'#92201b')
    for(const x of [32,342])for(let j=0;j<3;j++)glassArt(x+j*11,74,9,j)
    for(let j=0;j<4;j++)food(98+j*64,68,29,[0,2,1,3][j])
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
 // 食11。吊りモニターは左がドリンク、右が白地三段。社名板と卓上のメニューとは分ける。
 const [stonePanel,namaste,lassi]=(()=>{
  const [x,y]=print(()=>{
   ctx.fillStyle='#f7ece1';ctx.fillRect(0,0,384,96)
   text('ヒマラヤ天然石',95,13,15,'#83432d',163)
   text('Himalayan natural stone',95,34,11,'#674438',174)
   ctx.save();ctx.translate(0,45);ctx.scale(1,.52)
   ctx.fillStyle='#fff9ee';ctx.fillRect(0,0,189,96)
   ctx.fillStyle='#942d30';ctx.fillRect(47,2,96,11)
   text('ドリンク / Drinks',95,8,7,'white',91)
   for(const [i,t]of ['ヨーグルトタピオカ','ストロベリーヨーグルト','マンゴーヨーグルトスムージー','Old Durbar Whiskey','ヒマラヤハイボール','生ビール','ネパールビール'].entries()){
    const x=i<3?30+63*i:42+(i-3)%2*93,y=i<3?27:i<5?56:81
    glassArt(x-(i<3?0:23),y,7,[0,2,1,2,1,1,2][i])
    text(t,x+(i<3?0:9),y+(i<3?12:0),5,'#32252a',54)
    if(i!==2)text(['¥850','¥850','','¥700','¥700','¥850','¥1,200'][i],x-14,y-8,5,'#952823')
   }
   ctx.restore()
   const names=['ジョルモモ','スチームモモ','Tandoori Chicken Combo','ケバブチーズロール','キーマカレー＆ライス','Paratha Set','スパイシーフライドチキン','ミックスチョウミン','ミックスバラ','サモサ']
   const prices=['1,600','1,500','1,900','1,600','1,800','1,900','1,400','1,500','1,200','1,100']
   for(let j=0;j<10;j++){
    const u=j<4?216+j*48:224+(j-4)%3*63,v=j<4?8:j<7?39:71
    ctx.fillStyle='#9a2a28';ctx.fillRect(u-22,v-5,44,8)
    text(names[j],u,v-1,5.8,'#fff',42)
    food(u,v+13,14,[1,1,2,3,0,3,2,0,3,3][j])
    text('¥'+prices[j],u-12,v+21,5.1,'#4b2c29',21)
   }
  })
  return [[x,y,189,43],[x+192,y,192,96],[x,y+45,189,51]]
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
  const x=(l+r)/2,w=r-l,hot=side&&pattern===2,iced=!side&&pattern===4,open=!side&&pattern===1
  box(l,r,F,1.04,-.54,-.01,0x826142,5)
  box(l-.04,r+.04,1.04,1.103,-.63,.065,0x5b3528)
  stop(l-.17,r+.17,-.73,.37)
  for(let j=0;j<4;j++){
   const a=l+w*j/4
   sign(a,a+w/4,F+.007,1.039,.003,drapery)
  }
  sign(l+.202,l+.584,.769,.989,.015,receive)
  sign(r-.618,r-.236,.769,.989,.015,order)
  box(x+.487,x+.834,1.104,1.344,-.32,-.129,black)
  front(x+.516,x+.807,1.143,1.329,-.127,0x8eafc8,7)
  box(x+.611,x+.733,1.34,1.388,-.306,-.151,black)
  // 資料46、388秒。大判献立の窓口は食堂の客席と一続きで、奥の壁も棚もない。
  if(!open){
  box(l,r,.857,.926,-1.987,-1.442,steel)
  front(l-.14,r+.14,F,3.24,-2.03,iced?0xe4ca93:ivory)
  box(l+.12,r-.12,2.916,3.147,-2.026,-1.708,0xd1d1c8)
  for(let t=0;t<4;t++)front(l+.206,r-.206,2.96+t*.038,2.973+t*.038,-1.694,steel)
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
  }
  if(side){
   drape(l+.023,-.12,1,0x214978);drape(r-.023,-.12,-1,0x214978)
   const [a,b]=pattern===1?[pizza,sundae]:pattern===2?[gin,beer]:[naan,chai]
   sign(x-.771,x,1.892,2.57,-.162,a);sign(x,x+.771,1.892,2.57,-.162,b)
   for(const u of [x-.693,x+.693])post(u,-.176,2.569,2.675,.01,black)
  }else if(pattern<4){
   drape(l+.016,-.066,1,0x485161);drape(r-.016,-.066,-1,0x485161)
   for(const d of [-1,1]){
    const m=x+d*.463,n=(pattern===1?2:0)+(d===1?1:0)
    box(m-.448,m+.448,1.949,2.602,-.263,-.204,0x141119)
    front(m-.429,m+.429,1.975,2.579,-.199,0xffffff,18,pattern===2?(d===1?namaste:lassi):menuTile(n))
    for(const a of [-.308,.308])post(m+a,-.235,2.592,open?2.81:3.229,.008,black,0,4)
   }
  }
  // 店の奥の保温台、ラックのボトル、換気用の横桟。客の通路には張り出させない。
  if(!open)for(const m of [l+.27,r-.32]){
   for(const h of [.937,1.378,1.891])box(m-.201,m+.201,h,h+.028,-1.933,-1.594,steel,7)
   for(const a of [m-.185,m+.185])post(a,-1.614,.928,1.913,.016,steel,7,4)
   for(let i=0;i<4;i++){
    const u=m-.132+i*.09,c=[0x923228,0xb6873d,0x73915f,0xd6b677][i]
    lathe(u,-1.69,[[1.407,.036],[1.532,.036],[1.57,.019],[1.601,.017]],c,5,7)
    post(u,-1.69,1.6,1.618,.021,ivory,0,5)
   }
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
   sign(19.626,20.127,1.23,2.666,.084,sideList)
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
    const mid=(l+r)/2,w=darkMenu?1.9:r-l
    const menuTop=!j&&i===1?4.021:darkMenu?3.51:3.573
    const rMenu=!j&&i===1?.969:w*.5
    box(mid-rMenu-.01,mid+rMenu+.01,2.955,menuTop+.011,.01,.051,0x664a39)
    sign(mid-rMenu,mid+rMenu,2.967,menuTop,.058,label)
    if(i){
     // 京19・食13と建築08。紺の大判には中央のスポットが重ならず、左脇に角形器具。
     if(!j&&i===1){
      box(l-.003,l+.173,3.712,3.879,.009,.179,black)
      front(l+.023,l+.146,3.738,3.828,.181,0x767273,7)
     }else{
     const x=mid,y=3.906
     rod([x,y,.03],[x,y-.036,.41],.026,black)
     rod([x,y-.042,.427],[x,y-.183,.288],.096,black)
     }
     if(!j&&i===2)lamp(16.578,2.924,.051)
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
 // 1F NEPALI KITCHEN。開口は渡り廊下の柱の間（資料55・59、388秒）、客席は大判献立の窓口の右まで続く。
 // 寸法は資料55と京34から同時に解いた。間仕切りの角 6.17,-2.78、天井 2.81、右壁 13.32。
 B=north;room=1
 const [KL,KR]=bays[0],lift=6.17,liftZ=-2.78,liftEnd=4.9,seatR=13.32,top1=2.81,rear=-7.08,yellow=0xf6dd9c,cream=0xfaf0d2
 drape(KL+.093,-.087,1,0x3b3441);drape(KR-.095,-.087,-1,0x3b3441)
 // 388秒。左寄りのドリンクメニュー。
 box(7.09,8.11,1.985,2.65,-.43,-.392,black)
 sign(7.11,8.09,1.997,2.638,-.386,drink)
 for(const a of [7.3,7.9])post(a,-.41,2.65,top1,.011,black)
 flat(.14,27.83,-7.18,-.01,F,0xb37b5a,9)
 flat(.14,23.24,-7.21,0,3.316,ivory)
 front(.16,23.26,F,3.34,-7.12,wall)
 for(const x of [.26,23.24,27.55])box(x-.065,x+.065,F,3.37,-7.23,0,wall)
 box(seatR,seatR+.13,F,3.37,-7.23,0,wall)
 flat(liftEnd,seatR,rear,-.22,top1,0xf3e3b8)
 front(lift,seatR,F,top1,rear,yellow)
 for(const [l,r,b]of [[liftEnd,KL,F],[KL,KR,2.65],[KR,bays[1][0],F],[bays[1][0],bays[1][1],2.65],[bays[1][1],seatR,F]])front(r,l,b,top1,-.22,yellow)
 // 開口の内側は素木の見込み。
 for(const [l,r,b]of [[KL,KR,F],[bays[1][0],bays[1][1],1.1]]){
  for(const x of [l,r])box(x-.083,x+.083,b,2.65,-.232,-.07,0xa57d57,5)
  box(l,r,2.6,2.65,-.232,-.07,0xa57d57,5)
  fringe(l,r,top1,-.29)
 }
 // 5番の入口を入って左、案内図の昇降機の側。見えるのは幅2.56mの通路と下がり壁まで。
 // 昇降機の扉・かご・表示器はどの資料にも写らないため、奥は無地の面で閉じる。
 front(liftEnd,lift,F,top1,liftZ,cream)
 face([liftEnd,F,-.22],[liftEnd,F,liftZ],[liftEnd,top1,liftZ],[liftEnd,top1,-.22],cream)
 box(5.62,5.74,2.22,top1,liftZ,-.22,cream)
 fringe(5.75,lift,top1,liftZ+.035)
 sign(6.91,7.12,1.52,1.815,.167,liftNote)
 floor(5.98,6.81,-2.48,-.45)
 // 間仕切りの客席側。資料45・52・55の棚、閉じたシャッター、木の長い台と小さな受渡口。
 turn(lift,0,pi/2,()=>{
  const a=-liftZ,b=-rear
  front(a,b,F,top1,0,yellow)
  fringe(a,b,top1,.035)
  box(a,b,F,1.4,0,.28,0xdcb988,5);box(a-.02,b,1.4,1.436,0,.34,0xd0a56c,5)
  box(a+.04,4.93,1.87,1.895,0,.24,0xf0e1b5)
  for(const x of [a+.1,4.12])face([x,1.895,0],[x,1.895,.19],[x,2.2,0],null,0xf0e1b5)
  for(const [l,r,h,t,z]of [[4.2,5.9,1.54,2.58,.012],[4.25,5.02,1.07,1.36,.284],[5.12,5.89,1.07,1.36,.284]]){
   front(l,r,h,t,z,0x9a9088)
   for(let y=h+.03;y<t;y+=.052)front(l,r,y,y+.009,z+.007,0x736a64)
   for(const x of [l,r])box(x-.022,x+.022,h,t,z-.01,z+.014,0xe9d7a8)
  }
 })
 // 右壁。京34で上端だけ見える戸は、同じ黄色の面と枠にとどめる。
 turn(seatR,0,-pi/2,()=>{
  front(rear,-.22,F,top1,0,yellow)
  fringe(rear,-.22,top1,.035)
  box(-6.72,-5.94,F,2.2,0,.012,0xf3dda4)
  for(const x of [-6.74,-5.92])box(x-.025,x+.025,F,2.24,0,.026,cream)
  box(-6.74,-5.92,2.2,2.24,0,.026,cream)
 })
 fringe(lift,seatR,top1,rear+.035)
 // 奥の二つの格子窓と、窓下の作り付けの台。
 for(const [l,r]of [[7.83,8.67],[11.17,12.02]]){
  front(l-.05,r+.05,1.24,2.29,rear+.012,dark,5)
  front(l,r,1.29,2.24,rear+.018,0xb3afa1,7)
  const m=(l+r)/2,w=(r-l)/2,h=.475,n=mobile?6:9
  for(let k=-n;k<=n;k++)for(const d of [-1,1]){
   const c=k*(w+h)/n,lo=Math.max(-h,c-w),hi=Math.min(h,c+w)
   if(hi>lo)rod([m+d*(lo-c),1.765+lo,rear+.03],[m+d*(hi-c),1.765+hi,rear+.03],.02,dark,5)
  }
  box(m-.02,m+.02,1.29,2.24,rear+.02,rear+.05,dark,5)
 }
 box(lift+.28,seatR,.825,.86,rear,rear+.36,0xd9b681,5)
 // 卓の位置は資料55の天板、灯具は京34の天井面から読んだ7卓・4輪・7灯。
 const ember=0xd25f31,ash=0x57524e
 for(const [x,z,...tones]of [[7.1,-3.6,ember,ember],[8.41,-3.58,ash,ember],[10,-3.75,ash,ember],[7.05,-5.45,ember,ash],[8.35,-5.85,ember,ash],[9.05,-5.85,ember,ash],[12.05,-5.8,ember,ash]])table(x,z,tones)
 for(const x of [8.71,11.23])for(const z of [-2.45,-5.01])chime(x,z,top1)
 for(const [x,z]of [[7.51,-1.2],[7.51,-3.7],[7.51,-6.18],[9.92,-1.18],[9.92,-3.65],[9.92,-6.12],[12.51,-6.2]]){
  post(x,z,top1-.075,top1,.03,black)
  ball(x,top1-.12,z,.047,.052,0xffde92,2,8)
 }
 floor(6.75,13.02,-6.45,-.33)
 // 展示棟から独立した西の売店
 B=west
 flat(.06,16.84,-5,0,F,0xd2aa80,9)
 flat(.06,13.24,-5,0,3.316,ivory)
 front(.06,16.84,F,3.39,-4.981,wall)
 for(const u of [.1,3.75,13.19,16.79])box(u-.05,u+.05,F,3.34,-5.03,-.04,wall)
 floor(.44,3.43,-4.62,-.23)
 // 資料32〜35。カウンターの後ろは金地の額と二列の棚。片側は天然石の連、反対の壁は額絵。
 showcase(.33,3.4,F,-4.16)
 stop(.1,.511,-3.99,-.81);stop(3.364,3.78,-3.99,-.81)
 track(.39,3.43,-1.24,3.294)
 track(.39,3.43,-3.56,3.294)
 const walnut=0x36251d
 for(const c of [.821,2.986]){
  box(c-.451,c+.451,F,2.499,-4.961,-4.919,walnut,5)
  for(const t of [-.449,0,.449])box(c+t-.016,c+t+.016,F,2.515,-4.932,-4.58,wood,5)
  for(let i=0;i<=5;i++){
   const y=.657+i*.366
   box(c-.472,c+.472,y,y+.023,-4.928,-4.579,walnut,5)
   for(const side of [-1,1]){
    const x=c+side*.22,b=y+.023,z=-4.749
    if(c>1&&i>0&&i<5){
     lathe(x,z,[[b,.117],[b+.027,.13],[b+.159,.139],[b+.215,.101],[b+.244,.053],[b+.293,.052],[b+.296,0]],0xfffcf5,9,0,.62)
     const gem=[0x5db5ac,0xd2b59f,0x753e35,0xdb9852,0x305c75][i]
     for(let j=-7;j<8;j++){
      const p=t=>[x+t*.013,b+.092+.0036*t*t,z+.095-.0007*t*t]
      reliefBead(...p(j),j?.01:.029,gem)
     }
    }else if(i%2||i===0)cup(x,b,z,.146)
    else lathe(x,z,[[b,.099],[b+.037,.089],[b+.098,.126],[b+.142,.11],[b+.19,.04],[b+.203,.068],[b+.212,0]],i===2?0xa1aaa3:brass,9)
   }
  }
 }
 box(1.315,2.485,1.127,2.505,-4.959,-4.887,walnut,5)
 front(1.376,2.424,1.19,2.444,-4.885,0xc29854,1)
 front(1.442,2.358,1.243,2.379,-4.874,0x926434,15)
 for(let j=0;j<13;j++)front(1.462,2.316,1.313+.073*j,1.319+.073*j,-4.869,0xcbac5c,1)
 turn(3.645,-2.42,-pi/2,()=>{
  for(let j=0;j<3;j++){
   art(-1.081+j*1.084,1.311,0,.938,1.332,j)
   box(-1.575+j*1.084,-.587+j*1.084,.218,1.156,-.012,.049,wood,5)
   front(-1.526+j*1.084,-.636+j*1.084,.262,1.098,.051,brass,1)
  }
 })
 turn(.179,-2.42,pi/2,()=>{
  box(-1.562,1.562,.396,2.429,-.014,.013,0xc1aa8b)
  front(-1.1,1.1,2.045,2.388,.022,wood,5)
  sign(-1.078,1.078,2.065,2.367,.029,stonePanel)
  for(let i=0;i<18;i++)for(let k=0;k<3;k++){
   const x=(i-8.5)*.165,y=1.936-k*.491
   const r=[0x72a7a9,0x702935,0xc4aa87,0x452439,0x503229,0x2f775d,0x6b5795][(i+3*k)%7]
   const pos=j=>[x+.05*sin(j*pi/6),y-.197+.184*cos(j*pi/6),.038+.01*cos(j*pi/6)]
   for(let j=0;j<12;j++){
    const [a,b,c]=pos(j),[u,v,d]=pos(j+1)
    face([a-.009,b,c],[a+.009,b,c],[u+.009,v,d],[u-.009,v,d],r,15)
    reliefBead(a,b,c,.012,j%7?r:lightGold)
   }
  }
 })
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
 turn(14.282,24.208,pi/2,()=>{sign(-.8,.8,1.08,2.2,.012,board);here(-.8,.8,1.08,2.2,.021,119,117,103,126)})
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
 const reliefHead=(x,y,z)=>ball(x,y,z,.014,.016,steel,7,5)
 const profile=[[3.352,3.623],[4.014,3.56],[4.692,3.37],[5.337,3.035],[5.92,2.57],[6.39,1.99],[6.72,1.34],[6.92,.66],[6.963,.354]]
 for(let i=0;i<32;i++){
  const a=i*pi/16,b=a+pi/16
  for(let j=1;j<profile.length;j++){
   const [h,r]=profile[j-1],[y,t]=profile[j]
   const patch=(off,k,s)=>face(dome(a,h,r+off),dome(b,h,r+off),dome(b,y,t+off),dome(a,y,t+off),k,s)
   patch(0,0xf3f0e9,0);patch(-.047,0xaaa7a1,0)
   rod(dome(a,h-.085,r-.079),dome(a,y-.085,Math.max(0,t-.079)),.063,0xb47748,5)
   if(i%4===0){
    rod(dome(a,h-.161,r-.166),dome(a,y-.161,t-.166),.135,0xd2d2cb,7)
    const mid=(h+y)*.5,at=(r+t)*.5
    rod(dome(a,mid-.187,at-.151),dome(a,mid-.143,at-.182),.149,0xaea99c,7)
   }
   if(!mobile&&j<6){
    const r0=(r+t)/2
    rod(dome(a,(h+y)/2-.093,r0-.082),dome(b,(h+y)/2-.093,r0-.082),.038,0x99643d,5)
   }
   rod(dome(a,h-.096,r-.096),dome(b,h-.096,r-.096),.063,0xb47748,5)
  }
  // 建築10。太い八本は母屋より内、天頂の小開口で止まる。桁受けにボルト列。
  if(i%4===0){
   const q=dome(a,3.324,3.48)
   turn(q[0],q[2],pi/2-a,()=>{
    box(-.093,.093,3.196,3.424,-.146,.111,0xb9b5ab)
    for(const u of [-.064,0,.064])for(const y of [3.24,3.32,3.397])
     reliefHead(u,y,-.156)
   })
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
  for(const s of [-1,1]){
   const m=a+.274*s
   rod(dome(m,3.381,2.944),dome(m,3.189,2.802),.062,steel,7)
   ball(...dome(m,3.182,2.802),.072,.046,0x514e42,7,6)
   ball(...dome(m,3.16,2.763),.059,.026,0xfff6c4,2,6)
  }
 }
 lathe(domeX,domeZ,[[6.782,.224],[6.868,.319],[6.951,.354]],0xc6c7bd,16,7)
 const X=domeX,Z=domeZ
 // 柱は計測位置のまま。鎖の支点と面を45度ずらす。角に干渉しない台幅。
 function reliefBead(x,y,z,r,k=gold){
  for(let j=0;j<5;j++){
   const a=j*2*pi/5,b=(j+1)*2*pi/5
   face([x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],[x,y,z+r*.72],null,k,1)
  }
 }
 const lotus=(x,y,z,r,k=gold)=>{
  for(let j=0;j<7;j++){
   const at=(a,t,d)=>[x+r*t*cos(a),y+r*t*sin(a),z+r*d],a=j*2*pi/7
   face(at(a,0,.1),at(a-.41,.52,.19),at(a,1,.39),at(a+.41,.52,.12),k,1)
  }
  reliefBead(x,y,z+.24*r,.292*r,lightGold)
 }
 function taper(x,y,z,w,h,k){
  const p=(u,v,r)=>[x+u*w,y+v*h,z+r*w]
  for(const side of [-1,1]){
   face(p(-1,0,side),p(1,0,side),p(.52,1,side*.52),p(-.52,1,side*.52),k,1)
   face(p(side,0,1),p(side,0,-1),p(.52*side,1,-.52),p(.52*side,1,.52),k,1)
  }
 }
 // 「京08」「建築09」の浮彫り。輪郭を抜き、像を縁より手前へ。
 const votive=(x,y,z,h,k=brass)=>{
  const p=(u,v,t=.03)=>[x+h*u,y+h*v,z+h*t]
  face(p(-.385,.06),p(.385,.06),p(.212,.286,.149),p(-.212,.286,.149),k,1)
  for(const side of [-1,1]){
   face(p(0,.3,.09),p(.28*side,.21),p(.18*side,.631),p(0,.688,.137),gold,1)
   rod(p(.13*side,.572,.07),p(.249*side,.349,.145),h*.081,lightGold,1)
   rod(p(.245*side,.349,.145),p(0,.273,.211),h*.072,brass,1)
  }
  reliefBead(...p(0,.754,.055),h*.143,lightGold)
  face(p(-.119,.856),p(.119,.856),p(0,1,.077),null,k,1)
  rod(p(-.328,.011),p(.328,.011),h*.066,brass,1)
 }
 for(let i=0;i<4;i++)turn(X,Z,i*pi/2,()=>{
  const a=1.045
  lathe(a,a,[[.13,.139],[.164,.135],[.24,.098],[.27,.036],[.823,.029],[.85,.044],[.875,.039],[.892,.057],[.925,.057],[.932,0]],0x94552e,10,15)
  const q=t=>[a*(2*t-1),.817-.213*sin(t*pi),a]
  for(let k=0;k<36;k++){
   const [x,y,v]=q(k/36),[u,h]=q((k+1)/36)
   const dz=k%2?.011:0,dy=k%2?0:.011
   face([x,y,v],[(x+u)/2,(y+h)/2+dy,v+dz],[u,h,v],[(x+u)/2,(y+h)/2-dy,v-dz],0x633622,15)
  }
 })
 turn(X,Z,pi/4,()=>{
  for(const [w,y,h,k,s] of [[.705,.13,.184,0xd0af85,0],[.685,.184,.275,0xfff3cf,2],[.674,.275,.303,brass,1],[.629,.302,1.461,gold,1],[.663,1.46,1.51,brass,1],[.749,1.51,1.641,gold,1],[.778,1.642,1.672,brass,1],[.76,1.67,1.731,lightGold,1]])box(-w,w,y,h,-w,w,k,s)
  for(let i=0;i<4;i++)turn(0,0,i*pi/2,()=>{
   front(-.626,.626,.309,1.46,.63,gold,14,sacred)
   for(const side of [-1,1]){
    const x=.562*side
    for(const y of [.33,.441,.69,.946,1.203])rod([x-.059,y,.638],[x+.059,y,.638],.013,brass,1)
    for(let j=0;j<6;j++)lotus(x,.524+j*.142,.635,.051)
    rod([x,.346,.635],[x,1.22,.635],.013,lightGold,1)
   }
   for(let j=0;j<15;j++){
    const x=.101*(j-7)
    lotus(x,1.552,.752,.058)
    face([x-.051,1.674,.762],[x+.051,1.674,.762],[x,1.751,.775],null,brass,1)
    reliefBead(x,1.69,.77,.022)
   }
   box(-.402,.402,1.689,1.734,.672,.914,brass,1)
   const outline=[[-.379,1.724],[.379,1.724],[.496,2.313],[0,2.876],[-.496,2.313]]
   for(let j=0;j<5;j++){
    const p=outline[j],q=outline[(j+1)%5],z=.894
    const at=(v,k=1,d=z)=>[v[0]*k,2.23+(v[1]-2.23)*k,d]
    face(at(p),at(q),[0,2.23,z],null,0xf0b234,1)
    face(at(p),at(q),at(q,1,.87),at(p,1,.87),brass,1)
    for(const k of [1,.894])rod(at(p,k,.903),at(q,k,.903),.013,bronze,1)
    if(j)for(let n=0;n<10;n++){
     const t=(n+.5)*.1
     const u=[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t]
     reliefBead(...at(u,.947,.909),.027)
    }
   }
   for(const a of [-.236,-.079,.079,.236])votive(a,1.863,.909,.174)
   votive(0,2.181,.911,.277)
   for(const s of [-1,1]){
    const x=.625*s
    pillar(x,.641,1.733,.63,.093,brass)
    const p=t=>[x+s*cos(t*.71)*(.138-.0081*t),1.924+sin(t*.71)*(.144-.009*t),.747]
    for(let j=0;j<14;j++)rod(p(j),p(j+1),.034,gold,1)
    rod([s*.379,1.735,.738],[s*.703,2.647,.697],.021,brass,1)
    taper(s*.703,2.643,.697,.075,.075,gold)
    post(s*.703,.696,2.715,2.819,.024,gold,1,6)
   }
  })
 })
 // 金輪は抜けた隙間の奥に斜材と細い芯。写真の膨らみに沿って半径と帯厚を変える。
 const rings=[.685,.802,.854,.859,.836,.795,.732,.657,.574,.488,.411,.344,.295,.254]
 lathe(X,Z,[[1.709,.319],[5.862,.145]],0x6e4c28,12,15)
 for(let i=0;i<13;i++){
  const y=1.792+.321*i,r=rings[i],u=r*.29+rings[i+1]*.71
  lathe(X,Z,[[y,r-.022],[y,r],[y+.012,r+.005,lightGold],[y+.217,u],[y+.228,u+.005,lightGold],[y+.23,u-.022],[y,r-.022,brass]],0xe9aa2c,mobile?24:32)
  for(let j=0;j<8;j++){
   const a=(j+.5)*pi/4
   rod(dome(a,y+.018,r-.031),dome(a+.36,y+.34,rings[i+1]-.021),.024,0x8b6536,15)
  }
 }
 for(let j=0;j<4;j++){
  const a=pi/4+j*pi/2
  const edge=(y,r,u)=>[X+r*cos(a)-u*sin(a),y,Z+r*sin(a)+u*cos(a)]
  for(let i=0;i<13;i++){
   const y=1.792+i*.321,r=rings[i]+.017,v=rings[i+1]+.017
   const w=.128-.004*i,p=.124-.004*i
   face(edge(y,r,-w),edge(y,r,w),edge(y+.321,v,p),edge(y+.321,v,-p),gold,1)
   for(const s of [-1,1])rod(edge(y,r,s*w),edge(y+.321,v,s*p),.012,lightGold,1)
   if(i>=4){
    const [x,h,z]=edge(y+.153,(r+v)/2+.009,0)
    turn(x,z,pi/2-a,()=>lotus(0,h,0,w*.76))
   }
  }
  const [x,,z]=dome(a,3,.914)
  turn(x,z,pi/2-a,()=>{
   for(let i=0;i<12;i++){
    const a=i*pi/6,p=(r,t,d)=>[r*cos(t),3.103+r*sin(t),d]
    face(p(.077,a,.05),p(.152,a-.219,.01),p(.245,a,.043),p(.152,a+.219,.004),i%2?brass:gold,1)
   }
   ball(0,3.103,.048,.118,.132,brass,1,8)
   for(const s of [-1,1])ball(.052*s,3.129,.152,.024,.017,lightGold,1,5)
   ball(0,3.08,.163,.047,.042,lightGold,1,6)
   rod([-.083,3.032,.132],[.083,3.032,.132],.021,bronze,1)
  })
 }
 lathe(X,Z,[[5.924,.22],[5.971,.299],[6.024,.326],[6.108,.242],[6.378,.185],[6.73,.078]],gold,18)
 stop(X-1.2,X+1.2,Z-1.2,Z+1.2)
 emit('仏舎利塔と白い上屋')
 // 下見12・33・34・45・47。2階の出入口は黒枠の引戸。l〜aとc〜rがガラス、a〜cが開いた幅。
 function slide(l,r,a,c,b,t,z=0){
  const k=0x22262b
  for(const x of [l+.035,r-.035])box(x-.035,x+.035,b,t,z-.065,z+.065,k)
  box(l,r,t-.09,t,z-.065,z+.065,k)
  flat(l,r,z-.06,z+.06,b+.014,steel,7)
  for(const [u,v,h]of [[l+.07,a,a+.035],[c,r-.07,c-.035]]){
   for(const x of [u,v-.06])box(x,x+.06,b+.012,t-.09,z-.022,z+.022,k)
   for(const [y,w]of [[b+.012,.13],[t-.18,.09]])box(u+.06,v-.06,y,y+w,z-.022,z+.022,k)
   pane(u+.06,v-.06,b+.142,t-.18,z)
   for(const d of [-.05,.05])post(h+(h>a+.1?.065:-.065),z+d,b+.75,b+1.4,.013,steel,7,5)
  }
 }
 function exitLight(x,y,z){
  box(x-.15,x+.15,y,y+.225,z-.035,z+.02,ivory);front(x-.14,x+.14,y+.0075,y+.2175,z+.029,0xffffff,18,guide)
 }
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
  if(reverse)floor(left-.6,left+.37,near+.22,-.32,H)
  else{
   // 下見12（92秒）と資料17。上り切ったところの引戸。左の嵌殺しに貼紙、展示室側の上に誘導灯。
   floor(left-.6,left+.37,-1.42,-.58,H)
   turn(left,-1.05,-pi/2,()=>{
    slide(-.93,.93,-.45,.47,H,6.02)
    front(-.96,.96,6.02,6.32,0,wall)
    box(.93,1.03,H,6.32,-.05,.05,wall)
    exitLight(-.02,6.05,.03)
    turn(0,0,pi,()=>sign(-.86,-.62,H+1.02,H+1.36,.03,paper))
   })
  }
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
 // 京10。半球の周に小祠、頂部の傘に斜めの支柱と小鈴。
 lathe(sx,sz,[[F,.616],[.189,.631],[.218,.607],[.252,.596],[.27,.595]],0x624438,20,15)
 lathe(sx,sz,[[.268,.563],[.317,.569],[.428,.523],[.534,.456],[.627,.361],[.68,.294],[.713,.251],[.713,.125]],0xc1c8cb,32)
 for(let i=0;i<8;i++)turn(sx,sz,i*pi/4,()=>{
  box(-.066,.066,.171,.279,.511,.631,gold,1)
  front(-.043,.043,.192,.264,.633,0x3f261c,15)
  reliefBead(0,.231,.637,.021,bronze)
  for(let j=0;j<3;j++)taper(0,.279+j*.031,.571,.087-.021*j,.038,gold)
  lathe(0,.57,[[.37,.021],[.427,0]],brass,6)
 })
 turn(sx,sz,pi/4,()=>{
  for(const [w,h,t]of [[.174,.712,.736],[.151,.736,.761],[.138,.761,.951],[.157,.951,.984]])box(-w,w,h,t,-w,w,gold,1)
  for(let j=0;j<4;j++)turn(0,0,j*pi/2,()=>{
   front(-.136,.136,.765,.949,.14,gold,14,sacred)
   face([-.097,.986,.171],[.097,.986,.171],[0,1.094,.144],null,gold,1)
   for(let k=-2;k<=2;k++)reliefBead(k*.03,1.003,.173,.011,lightGold)
  })
 })
 lathe(sx,sz,[[.98,.142],[1.46,.038]],0x281e23,13,15)
 for(let j=0;j<11;j++){
  const y=.983+j*.043,r=.168-j*.011
  lathe(sx,sz,[[y,r],[y+.029,r-.006]],gold,16)
 }
 lathe(sx,sz,[[1.449,.059],[1.504,.091],[1.524,.117],[1.548,.127],[1.584,.089],[1.593,.019],[1.728,.013],[1.765,0]],lightGold,12)
 for(let i=0;i<12;i++)turn(sx,sz,i*pi/6,()=>{
  rod([0,1.538,.12],[0,1.476,.12],.009,gold,1)
  reliefBead(0,1.468,.12,.012,brass)
  if(!(i%3))rod([0,1.579,.086],[0,1.711,.011],.007,gold,1)
 })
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
 function top(limit,left,back,run,cut1,cut2,a,c){
  room=1
  box(left,limit,H-.32,H,back,0,ivory)
  flat(left,limit,back,0,H+.002,0x978f88,9)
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
  // 下見33・34・47。渡り廊下の両端は木彫りの枠ではなく黒枠の引戸。
  slide(cut1,cut2,a,c,H,6.022,-.03);front(cut1,cut2,6.022,6.32,-.122,wall)
  for(const x of [cut1-.03,cut2+.03])box(x-.03,x+.03,H,6.32,-.135,-.01,wall)
  turn((a+c)/2,-.14,pi,()=>exitLight(0,6.055,.04))
  floor(left+.38,limit-.278,back+.37,-.33,H)
  floor(a+.08,c-.08,-.61,.58,H)
  // 立て置きの空調と吹出口
  for(const x of [B===north?6.38:left+1.03,limit-2.65]){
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
 top(23.34,.21,-7.2,27.372,7.27,9.48,7.8,8.8)
 frameWall(.35,7.23);frameWall(9.51,10.207);frameWall(22.86,23.34)
 for(const x of [12.908,16.224,19.55])frameWall(x,x+.599)
 for(const [x,w]of [[7.33,1.12],[10.31,1.394],[13.71,1.394],[17.01,1.394],[20.38,1.394]])art(x,4.36,-7.026,w,1.449,w<1.2?6:Math.floor(x))
 art(4.2,4.5,-7.026,.5,.72,3)
 // 1階の昇降機側の真上。案内図2Fの箱の口側6.26・横壁-2.98、212秒と260秒の見え方が、1階の間仕切りの角6.17と重なる。
 // 9月9日はこの口に布と衣装の展示が入り、奥の昇降機の扉は写っていない。乗降の判定は作らない。
 const innerX=3.85,sideZ=-2.97
 box(innerX,lift,H,6.32,sideZ,sideZ+.1,wall)
 front(lift,innerX,H,H+.075,sideZ-.012,dark)
 turn(lift,0,pi/2,()=>{
  for(const [l,r,b]of [[.14,.8,H],[2.82,2.97,H],[.8,2.82,5.92]])box(l,r,b,6.32,-.1,0,wall)
  for(const x of [.8,2.82])box(x-.025,x+.025,H,5.945,-.11,.014,0xfffdf7)
  box(.775,2.845,5.92,5.965,-.11,.014,0xfffdf7)
  for(const [l,r]of [[.14,.775],[2.845,2.97]])front(l,r,H,H+.075,.012,dark)
  front(.14,2.87,H,6.32,-1.27,0xe9dcc8)
  // 204・212秒。口をふさぐ赤い布掛けと、棒に下げた布。
  box(.9,1.56,H+.02,H+2.02,-.5,-.18,0x8b2029,17)
  rod([1.62,H+1.93,-.36],[2.77,H+1.93,-.36],.03,black)
  for(const x of [1.64,2.75])post(x,-.36,H,H+1.93,.017,black,0,5)
  for(let j=0;j<8;j++){
   const x=1.68+j*.133,k=[0xb59a6c,0xc7b48c,0x9a9a93,0xb59a6c,0x7f98a0,0xc7b48c,0x8b2029,0x8b2029][j],b=H+(j>5?.34:.86)
   const at=(u,y)=>[x+u*.128,y,-.36+(u===.5?.07:-.03)]
   for(const u of [0,.5])face(at(u,b),at(u+.5,b),at(u+.5,H+1.92),at(u,H+1.92),k,8)
  }
 })
 // 252秒。横壁の貼紙と額。
 turn(lift,sideZ,pi,()=>{
  sign(.15,.36,H+.95,H+1.24,.012,paper)
  art(.92,H+.92,.045,.84,1.26,1)
 })
 // 236・244秒。突き当たりの壁と、貼紙のある白い戸。戸は閉じたまま。
 turn(innerX,0,pi/2,()=>{
  front(.14,7.19,H,6.32,0,wall)
  for(const [l,r]of [[2.97,5.4],[6.52,7.19]])front(l,r,H,H+.075,.012,dark)
  box(5.44,6.48,H,5.84,0,.012,0xf2eee8)
  for(const x of [5.42,6.5])box(x-.03,x+.03,H,5.9,0,.032,ivory)
  box(5.42,6.5,5.84,5.9,0,.032,ivory)
  sign(5.52,5.73,H+1.52,H+1.81,.022,paper)
 })
 // 252・253秒の黄色い床板、260秒の消火器と札。
 box(6.52,6.82,H+.002,H+.014,-2.75,-2.45,0xf0c21f)
 lathe(6.44,-.33,[[H+.03,.07],[H+.42,.076],[H+.49,.035],[H+.53,.022]],red,10,0)
 post(6.44,-.33,H+.52,H+.6,.03,black,0,6)
 turn(6.44,-.142,pi,()=>sign(-.14,.14,H+.86,H+.975,0,extinguisher))
 stop(innerX-.1,lift+.24,sideZ-.27,.1,H-.3,H+2)
 stop(lift,6.76,-.62,.1,H-.3,H+2)
 stop(0,innerX+.27,-7.3,.1,H-.3,H+2)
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
  box(l,r,H+.016,H+.804,z-w,z+w,k,17)
  box(l-.027,r+.027,H+.804,H+.831,z-w-.026,z+w+.026,k,17)
  for(let side=0;side<4;side++)turn((l+r)/2,z,side*pi/2,()=>{
   const half=side%2?w:(r-l)*.5,d=side%2?(r-l)*.5:w,n=Math.ceil(half*15)
   const point=(j,u,v)=>[-half+2*half*(j+u)/n,H+v,d+.003+.035*sin(u*pi)]
   for(let j=0;j<n;j++)for(const [u,v,c]of [[0,.35,.022],[.35,1,.009]]){
    const m=.041+.013*cos(j*2.89)
    face(point(j,u,m),point(j,v,m),point(j,v,.79),point(j,u,.79),c>.01?k:k-0x0e0c0d,17)
   }
  })
  stop(l-.27,r+.27,z-w-.24,z+w+.24,3.22,5.8)
 }
 plinth(16.69,19.841,-3.72,.947,0xb81e39)
 lathe(18.29,-3.72,[[H+.831,1.017],[H+.878,1.017],[H+.902,.988],[H+.911,.988],[H+.911,.942],[H+.975,.942],[H+.975,.892],[H+1.014,.892],[H+1.014,.846],[H+1.097,.846],[H+1.097,0]],0x543123,24)
 // 京12・星12。下段の張り出しと連続仏龕、四隅の小塔、中央の縦長の塔。
 {
  const baseY=H+1.097,copper=0x885641,patina=0x583a36,edge=0xaa7353
  const step=(w,y,t,k)=>box(-w,w,baseY+y,baseY+t,-w,w,k,15)
  turn(18.29,-3.72,0,()=>{
   for(const [w,y,t,k]of [[.547,0,.142,copper],[.559,.142,.157,edge],[.505,.157,.183,patina],[.484,.183,.211,copper],[.45,.211,.226,edge],[.42,.226,.413,copper],[.429,.413,.433,edge],[.451,.433,.45,patina],[.246,.45,.621,copper],[.262,.621,.649,patina],[.223,.649,.683,edge]])step(w,y,t,k)
   for(let j=0;j<4;j++)turn(0,0,j*pi/2,()=>{
    const b=baseY
    box(-.198,.198,b,b+.126,.542,.683,patina,15)
    face([-.22,b+.126,.708],[.22,b+.126,.708],[.188,b+.183,.531],[-.188,b+.183,.531],copper,15)
    for(let j=-7;j<8;j++)rod([.029*j,b+.126,.708],[.025*j,b+.183,.532],.008,edge,15)
    for(let j=-1;j<=1;j++)lathe(.09*j,.57,[[b+.17,.019],[b+.20,.014],[b+.234,0]],lightGold,6)
    const niche=(x,y,z,w,height,k)=>{
     front(x-w,x+w,y,y+height*.69,z,k)
     face([x-w,y+height*.69,z],[x+w,y+height*.69,z],[x,y+height,z],null,k)
    }
    for(const [y,z,t,w]of [[.009,.685,.107,.056],[.234,.422,.173,.047],[.461,.248,.109,.041]]){
     niche(0,b+y,z,w,t,black)
     if(y!==.234)votive(0,b+y,z+.002,t*.74)
     for(const s of [-1,1]){
      rod([s*w,b+y,z],[s*w,b+y+.71*t,z],.009,edge,15)
      rod([s*w,b+y+.71*t,z],[0,b+y+t,z],.011,edge,15)
     }
    }
    for(let l=0;l<3;l++)front(-.42,.42,b+.226+.089*l,b+.237+.089*l,.423,patina,15)
    for(const s of [-1,1]){
     for(let l=0;l<2;l++)for(let t=0;t<7;t++){
      const x=s*(.083+t*.051),y=b+.24+.086*l
      niche(x,y,.422,.019,.057,0x362125)
      reliefBead(x,y+.023,.424,.011,edge)
     }
     for(const x of [.294,.416])lotus(s*x,b+.068,.549,.054,edge)
     for(let j=0;j<10;j++){
      const p=(u,r)=>[sin(u)*r,b+.002,cos(u)*r],a=(j-5)*pi/20
      const u=a+.0785
      if(s>0)for(const t of [a,a+.157])rod(p(t,.824),p(u,.756),.007,edge,15)
     }
    }
    const x=.349
    box(x-.059,x+.059,b+.45,b+.53,.29,.408,copper,15)
    niche(x,b+.456,.409,.021,.064,black)
    reliefBead(x,b+.48,.41,.017,gold)
    for(let i=0;i<4;i++)taper(x,b+.529+i*.034,.349,.072-i*.012,.053,edge)
    lathe(x,.349,[[b+.667,.021],[b+.695,.014],[b+.737,0]],gold,6)
   })
   const profile=[[.68,.244],[.715,.241],[.823,.221],[.991,.19],[1.131,.157],[1.247,.123],[1.266,.138],[1.283,.115]]
   lathe(0,0,profile.map(([u,r])=>[baseY+u,r]),patina,24,15)
   const ribs=mobile?16:24
   for(let j=0;j<ribs;j++)turn(0,0,j*2*pi/ribs,()=>{
    for(let i=0;i<profile.length-1;i++){
     const [u,r]=profile[i],[v,d]=profile[i+1]
     rod([0,baseY+u,r],[0,baseY+v,d],.016,edge,15)
    }
    if(!(j%(ribs/4))){
     for(let i=0;i<3;i++){
      const y=baseY+.759+i*.143,z=.257-i*.029
      front(-.022,.022,y,y+.052,z,black)
      face([-.025,y+.052,z],[.025,y+.052,z],[0,y+.087,z+.003],null,copper,15)
      for(const s of [-1,1])rod([s*.026,y,z],[s*.026,y+.059,z],.009,edge,15)
     }
    }
   })
   for(let j=0;j<10;j++){
    const y=baseY+.738+.054*j,r=.243-.011*j
    lathe(0,0,[[y,r],[y+.009,r]],copper,16,15)
   }
   lathe(0,0,[[baseY+1.281,.109],[baseY+1.321,.089],[baseY+1.337,.105],[baseY+1.376,.078],[baseY+1.39,.039],[baseY+1.421,.046,gold],[baseY+1.498,0,lightGold]],copper,12)
  })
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
 // 6.26,-3.1 の一枚は昇降口の箱と重なる位置だった。212秒と228秒の見え方から箱の手前へ移し、斜めに向ける。
 for(const [X,Z,k,a]of [[8.15,-4.2,2,2.31],[4.82,-4.44,0,0],[8.07,-5.76,0,0]])turn(X,Z,a,()=>{
  const x=0,z=0
  // 星16。金襴の布に小さめの本紙、上端の黄布の襞と両脇に下がる赤い紐。
  rod([x-.721,5.76,z],[x+.721,5.76,z],.037,brass,1)
  rod([x-.65,4.022,z],[x+.65,4.022,z],.026,walnut,5)
  for(const a of [x-.534,x+.534])post(a,z,5.74,6.32,.006,0xaea599,7)
  for(let dir=0;dir<2;dir++)turn(x,z,dir*pi,()=>{
   for(let i=0;i<5;i++)for(let j=0;j<7;j++){
    const u=-.614+i*.2456,v=4.027+j*.246
    front(u,u+.2456,v,v+.246,.006,0xdfd2c8,6,X<5?wine:j%3===2?cloud:thread)
   }
   front(-.489,.489,4.447,5.567,.013,0xdf8e22,17)
   front(-.469,.469,4.466,5.548,.016,0x9b1933,17)
   sign(-.436,.436,4.506,5.507,.017,painting[k])
   for(let i=0;i<20;i++){
    const point=(j,t)=>{
     const u=(j-10)*.062
     return [u,t?5.753:5.532+.267*u*u+.032*cos(j*1.85),.024+.019*(j%2)]
    }
    face(point(i,0),point(i+1,0),point(i+1,1),point(i,1),i%2?0xffc638:0xe59823,17)
   }
   for(const s of [-1,1]){
    const u=s*.485
    for(let j=0;j<6;j++){
     const v=t=>[u+t*.004*s+.032*sin(t),5.768-.251*t,.068+.015*sin(t)]
     const w=t=>{const [a,b,c]=v(t);return [a+.056,b,c]}
     face(v(j),w(j),w(j+1),v(j+1),0xd13b27,17)
    }
   }
  })
  stop(x-.944,x+.944,z-.271,z+.271,3.21,5.8)
 })
 emit('二階の工芸・寺院模型と掛軸')
 B=west
 top(13.32,.12,-4.94,16.73,14.03,15.96,14.12,15.14)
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
  const yellow='#e5ad45'
  for(let j=0;j<10;j++){
   const y=20+j*38
   for(let r=0;r<3;r++)line([[10,y-5+r*5],[28,y-5+r*5]],yellow,2)
   line([[34,y-7],[43,y],[34,y+7]],yellow,1,true)
  }
  // 長辺に沿う二匹。輪郭の毛、四肢、爪と宝珠、渦巻くひげ。
  const wave=x=>101+31*sin((x-64)*.039)
  for(let x=75;x<331;x++){
   const y=wave(x),r=14-.117*Math.max(0,x-247)
   disc(x,y,r,yellow)
   if(x%3===0)for(const side of [-1,1]){
    const c=side===1?'#cc8739':'#eec080'
    line([[x-2,y+r*side],[x+1,y+r*.71*side],[x+3,y+r*side]],c,.7)
   }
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
 // 京25・星13。祈りの間の窓、金の双塔、各塔に三つの傘蓋。
 // 測量外壁を切り抜かず、採光・映り込みだけ奥のサッシ内に描く。
 turn(.214,-2.49,pi/2,()=>{
  front(-1.96,1.96,4.437,6.033,.002,0x372b27,5)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.968
   front(x-.446,x+.446,4.502,5.965,.013,0xded6c4,19)
   box(x-.498,x-.469,4.44,6.035,.006,.082,dark,5)
   box(x-.461,x+.461,4.987,5.021,.016,.041,0x473933,5)
  }
  box(-2.004,2.004,4.397,4.458,-.01,.171,wood,5)
 })
 for(const side of [-1,1])turn(1.036,-2.49+side*.896,pi/2,()=>{
  const gold=0xf8c657,dim=0xbb8439
  const layer=(r,h,t,k)=>box(-r,r,H+h,H+t,-r,r,k,1)
  for(const [r,h,t,k] of [[.764,.002,.108,dim],[.732,.108,.192,gold],[.762,.192,.24,lightGold],[.656,.24,.284,brass],[.603,.284,1.138,gold],[.651,1.138,1.172,dim]])layer(r,h,t,k)
  for(let i=0;i<4;i++){
   const h=H+1.172+i*.157,r=.81-i*.07
   layer(r,h-H,h-H+.038,lightGold)
   layer(r-.111,h-H+.131,h-H+.157,brass)
   for(let j=0;j<4;j++)turn(0,0,j*pi/2,()=>{
    face([-r,h+.038,r],[r,h+.038,r],[r-.116,h+.132,r-.116],[-r+.116,h+.132,r-.116],gold,1)
    for(const v of [-1,1]){
     const a=v*r,b=v*(r-.116)
     rod([a,h+.048,r],[b,h+.142,r-.116],.027,lightGold,1)
    }
    if(j===0){
     const x=r*.635
     box(-x,x,h,h+.034,r,r+.062,lightGold,1)
     face([-x,h+.034,r+.062],[x,h+.034,r+.062],[x-.044,h+.13,r-.001],[-x+.044,h+.13,r-.001],gold,1)
    }
   })
  }
  layer(.55,1.8,1.847,gold)
  for(const [w,m,t,d,k]of [[.366,.281,1.039,.664,dim],[.337,.31,1.031,.702,gold],[.27,.307,.991,.725,brass],[.226,.32,.956,.732,0x684733]]){
   box(-w,w,H+m,H+t,.602,d,k,1)
   face([-w,H+t,d],[w,H+t,d],[0,H+t+.173,d+.005],null,k,1)
  }
  for(const s of [-1,1]){
   const x=.494*s
   box(x-.06,x+.06,H+.289,H+1.13,.604,.65,brass,1)
   for(let j=0;j<4;j++){
    const y=H+.415+j*.186
    front(x-.059,x+.059,y-.093,y+.093,.652,gold,14,filigree)
    lotus(x,y,.656,.05,lightGold)
   }
   rod([s*.38,H+1.034,.717],[0,H+1.247,.717],.047,lightGold,1)
   for(let j=0;j<3;j++)lotus((.055+.101*j)*s,H+1.09-.058*j,.728,.058)
  }
  front(-.418,.418,H+.979,H+1.036,.737,lightGold,1)
  lathe(0,.725,[[H+1.188,.038],[H+1.256,.095],[H+1.27,.098],[H+1.308,.034],[H+1.38,0]],gold,8)
  for(const x of [-.346,0,.346]){
   const b=H+1.847
   lathe(x,0,[[b,.135],[b+.041,.15],[b+.061,.099],[b+.111,.13],[b+.157,.101],[b+.195,.056],[b+.234,.091],[b+.267,.061],[b+.32,.047],[b+.354,.073],[b+.377,.049],[b+.534,.019],[b+.548,.103],[b+.601,.031],[b+.672,0]],gold,9)
   for(let i=0;i<8;i++){
    const t=i*pi/4
    rod([x+.094*cos(t),b+.538,.094*sin(t)],[x+.103*cos(t),b+.476,.103*sin(t)],.012,lightGold,1)
   }
   for(const s of [-1,1]){
    const edge=j=>[x+s*(.163-.158*(j/4)**2),b+.49*j/4,.045]
    for(let j=0;j<4;j++){
     rod(edge(j),edge(j+1),.023,gold,1)
     const [u,v]=edge(j)
     lotus(u,v+.043,.058,.028,lightGold)
    }
   }
  }
 })
 stop(.23,2.67,-4.57,-.55,3.23,6)
 box(1.87,2.49,H,H+.283,-3.58,-1.4,0xd49639)
 for(let i=0;i<3;i++){
  const z=-3.213+i*.727,h=i===1?4.557:4.831
  const x=2.157,b=H+.283
  // 京25。重ねた蓮弁、舟形の光背の内に三葉、中央の座位のみ衣が斜めに掛かる。
  const seated=i===1
  turn(x,z,pi/2,()=>{
   const k=0xba8f57,raised=0xeac581,tarnish=0x795237
   const edge=(j,r)=>{
    const a=(j/24-.5)*pi,c=cos(a)
    return [sin(a)*r*(1.038-.46*c**6),b+.104+(h-b+.157)*c+.101*c**29,-.162]
   }
   for(let j=0;j<24;j++){
    face(edge(j,.315),edge(j+1,.315),[0,b+.098,-.162],null,0x63422b,15)
    const at=(u,r,d)=>{const [x,y]=edge(u,r);return [x,y,d]}
    for(let k=0;k<3;k++)rod(at(j+k/3,.21,-.147),at(j+(k+1)/3,.225,-.137),.008,k%2?raised:tarnish,1)
    for(const [r,w,c]of [[.314,.015,k],[.289,.008,raised],[.232,.014,tarnish]])rod(edge(j,r),edge(j+1,r),w,c,1)
    const [a,y]=edge(j,.261)
    if(j%2)lotus(a,y,-.145,.031,k)
    else reliefBead(a,y,-.135,.021,raised)
   }
   for(let j=0;j<22;j++){
    const point=j=>[.141*cos(j*pi/11),h+.162*sin(j*pi/11),-.133]
    rod(point(j),point(j+1),.022,k,1)
   }
   lathe(0,0,[[b,.22],[b+.021,.233],[b+.04,.211],[b+.097,.213],[b+.116,.195],[b+.129,.213],[b+.129,0]],k,16,1,.832)
   for(let j=0;j<16;j++)turn(0,0,2*pi*j/16,()=>{
    const z=.184+.033*sin(2*pi*j/16)**2
    face([-.036,b+.049,z],[0,b+.036,z+.018],[.034,b+.049,z],[0,b+.114,z+.024],raised,1)
    reliefBead(0,b+.073,z+.026,.018,tarnish)
   })
   if(seated){
    lathe(0,0,[[b+.13,.175],[b+.157,.182],[b+.214,.126],[h-.202,.094],[h-.154,.136],[h-.119,.113],[h-.09,.042]],k,14,1,.809)
    for(const s of [-1,1]){
     ball(.118*s,b+.184,.071,.09,.044,k)
     rod([s*.119,b+.169,.12],[-s*.078,b+.209,.081],.065,k,1)
     ball(-s*.046,b+.213,.096,.042,.021,k)
    }
    for(let j=0;j<5;j++)rod([-.104,h-.124-j*.018,.067],[.075,h-.232-j*.019,.078],.012,j%2?k:raised,1)
   }else{
    for(const s of [-1,1]){
     ball(.061*s,b+.152,.053,.051,.028,k)
     lathe(.061*s,.005,[[b+.141,.029],[b+.191,.035],[b+.293,.052],[b+.37,.054],[b+.44,.074]],k,8)
    }
    lathe(0,0,[[b+.276,.128],[b+.351,.133],[h-.381,.115],[h-.341,.093],[h-.265,.104],[h-.177,.156],[h-.133,.119],[h-.087,.046]],k,14,1,.687)
    for(let j=0;j<4;j++)rod([-.098,h-.33-j*.019,.052],[.103,h-.386-j*.023,.074],.008,raised,1)
   }
   for(const s of [-1,1]){
    const px=j=>s*(.115-.022*cos(j*pi/5))
    for(let j=1;j<6;j++)rod([px(j),h-.17-j*.023,.039],[px(j+1),h-.193-j*.023,.034],.007,raised,1)
   }
   lathe(0,0,[[h-.109,.038],[h-.085,.055],[h-.036,.081],[h+.017,.088],[h+.067,.082],[h+.093,.073],[h+.117,.052],[h+.126,.022]],k,12,1,1.038)
   if(seated)ball(0,h+.122,-.013,.044,.05,tarnish)
   else{
    lathe(0,0,[[h+.069,.091],[h+.094,.097],[h+.141,.052],[h+.187,.036],[h+.21,0]],k,10)
    for(let j=0;j<9;j++){
     const a=j*pi/8
     reliefBead(cos(a)*.096,h+.068+sin(a)*.073,.062,.019,raised)
    }
   }
   for(const s of [-1,1]){
    const at=(a,y,v)=>[s*a,h+y,v]
    rod(at(.016,.002,.09),at(.05,.009,.078),.006,0x402919,15)
    rod(at(.012,.025,.089),at(.059,.027,.071),.009,tarnish,1)
    ball(.086*s,h-.024,.003,.018,.038,k,1,6)
    const wrist=seated?(s>0?at(.168,-.329,.097):at(.039,-.288,.106)):at(.164,-.432,.041)
    const shoulder=at(.132,-.176,.018),elbow=at(.166,-.291,.041)
    ball(...shoulder,.046,.05,k)
    rod(shoulder,elbow,.065,k,1)
    ball(...elbow,.034,.036,k)
    rod(elbow,wrist,.047,k,1)
    ball(...wrist,.028,.038,k)
   }
   face([-.017,h-.024,.088],[.017,h-.024,.088],[0,h+.029,.089],[0,h-.016,.109],raised,1)
   rod([-.023,h-.049,.077],[.023,h-.049,.077],.008,tarnish,1)
  })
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
