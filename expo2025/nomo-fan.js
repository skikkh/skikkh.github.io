// 055 北のアーチ。既設の西側、南側、60秒の照明キューは共有する。
// 06OC95894E・06OC95990E・06OC96900A、East-058～060、GBRC 202 p35-36。
import * as T from './lib/three.module.min.js'
const foot=[[495,.165,-18.7],[490,.165,-17.95],[487.55,.165,-16.55],[484.65,.165,-14.65]]
const columns=[[499.51,-13.57],[492.34,-7.83]]
export function nomoFanBlocked(x,z){
 if(x>473.69&&x<476.94&&z> -15.8&&z< -12.16){
  const u=-.695*(x-475.26)+.719*(z+13.93),d=-.719*(x-475.26)-.695*(z+13.93)
  if(Math.abs(d)<.315&&Math.abs(u)<1.71)return true
 }
 if(z> -6.7||z< -20.1||x<483||x>501)return false
 for(const [u,v] of columns)if((x-u)**2+(z-v)**2<.262)return true
 for(let j=1;j<foot.length;j++){
  const [u,,v]=foot[j-1],a=foot[j][0]-u,b=foot[j][2]-v
  const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
  if((x-u-t*a)**2+(z-v-t*b)**2<.847)return true
 }
 return false
}
export function nomoFan(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-46-0'),b=meshes.find(o=>o.userData.group===46&&o.userData.label==='')
 if(!m||!b||meshes.some(o=>o.name==='添付1 北のアーチ'))return
 const cue=m.material.uniforms.nomoRGB
 if(!cue||m.geometry.attributes.position.count!==34752)return
 const P=[],C=[],U=[],J=[],cuts=[]
 const V=(...a)=>new T.Vector3(...a),mix=(a,b,t)=>a.clone().lerp(b,t)
 function emit(p,c,k,t=0){
  P.push(p.x,p.y,p.z);C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);U.push(k,t)
  return U.length/2-1
 }
 function quad(a,b,c,d,col,k=0){
  const i=emit(a,col,k)
  emit(b,col,k);emit(c,col,k)
  J.push(i,i+1,i+2)
  if(d){emit(d,col,k);J.push(i,i+2,i+3)}
 }
 // 元の面番号は組み換えがあるため、頂点番号と件数の両方で制限する。
 const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
 function strip(mesh,indices,trim,expected){
  const p=mesh.geometry.attributes.position,I=mesh.geometry.index.array,kill=new Set(indices),edges=new Set(trim)
  const fold=new Set((mesh===m?[[29985,30014,30046],[29985,30046,30047],[30046,30048,30049],[30046,30047,30049]]:
   [[4497,4498,4515],[4498,4515,4517],[4515,4517,4531],[4515,4530,4531]]).map(t=>t.join('/')))
  let full=0
  for(let j=0;j<I.length;j+=3){
   const i=I[j],a=I[j+1],b=I[j+2]
   if(i===a||a===b||b===i)continue
   if(((mesh===m?i>=29985:i>=4497)&&fold.has([i,a,b].sort((u,v)=>u-v).join('/')))||(mesh===m&&((i===29953&&a===29954&&b===29955)||(i===30035&&a===30045&&b===30046)||(i===30014&&a===30035&&b===30046)))||
      (mesh!==m&&((i===4515&&a===4489&&b===4497)||(i===4489&&a===4515&&b===4516)||(i===4528&&a===4516&&b===4515)||(i===4530&&a===4528&&b===4515)))){
    cuts.push([I,j]);full++;continue
   }
   if(kill.has(i)&&kill.has(a)&&kill.has(b)){
    if(i===4529&&a===4528&&b===4540)continue
    cuts.push([I,j]);full++
   }else if(edges.has(i)&&edges.has(a)&&edges.has(b)){
    const pts=[i,a,b].map(i=>V().fromBufferAttribute(p,i))
    const dist=q=>.851*(q.z+8.69)+.525*(q.x-504)
    if(pts.every(q=>dist(q)>=-.002))continue
    const kept=[]
    for(let k=0;k<3;k++){
     const u=pts[k],v=pts[(k+1)%3],d=dist(u),e=dist(v)
     if(d>=0)kept.push(u)
     if((d<0)!==(e<0))kept.push(mix(u,v,d/(d-e)))
    }
    if(kept.length>=3)quad(...kept.slice(0,3),kept[3],0xc7c6c6,4)
    cuts.push([I,j])
   }
  }
  return full===expected
 }
 if(!strip(m,[29542,29545,29547,29548,29549,29855,29858,...seq(29860,29892),...seq(29935,29947),...seq(29956,29984),...seq(30020,30029),30035,30044,30045],
 [29533,29534,29535,29536,29537,...seq(29539,29547),29565,29566,29567,29570],70))return
 if(!strip(b,[4477,4483,4484,4489,4511,4512,4513,4514,4516,...seq(4523,4529),4540,4541,4542],[4408,4420,4430,4449,4450,4451],28))return
 const up=V(0,1,0)
 function tube(pts,r,col,k,num,closed=false){
  const origin=P.length/3,N=pts.length
  for(let i=0;i<N;i++){
   const z=pts[closed?(i+1)%N:Math.min(i+1,N-1)].clone().sub(pts[closed?(i+N-1)%N:Math.max(i-1,0)]).normalize()
   const a=z.clone().cross(closed?V(-.6,0,-.8):V(1,0,0)).normalize(),b=z.clone().cross(a)
   for(let n=0;n<num;n++){
    const t=2*Math.PI*n/num
    emit(pts[i].clone().addScaledVector(a,r*Math.cos(t)).addScaledVector(b,r*Math.sin(t)),col,k)
    if(!closed&&i===N-1)continue
    const j=origin+i*num,l=origin+(i+1)%N*num,h=(n+1)%num
    J.push(j+n,l+n,j+h,j+h,l+n,l+h)
   }
  }
 }
 const top=[[496.8,9.72,-17.76],[492.72,12.18,-15.48],[490.14,13.3,-13.75],[487.02,13.74,-11.96]]
 const rear=[[502.32,11.81,-11.08],[498.16,12.3,-8.11],[495.19,12.3,-6.12],[488.93,13.82,-3.97]]
 function along(line,q){
  const u=[0,.425,.659,1],i=q<=u[1]?0:q<=u[2]?1:2
  return mix(V(...line[i]),V(...line[i+1]),(q-u[i])/(u[i+1]-u[i]))
 }
 function arch(q,t,d){
  const a=along(foot,q),b=along(top,q),c=along(rear,q)
  if(t<=10){
   const f=t/10,p=mix(a,b,Math.pow(f,1.8));p.y=a.y+f*(b.y-a.y)
   return p.addScaledVector(V(-.58*(1-f*.4),.68*f,-.815*(1-f*.4)),d)
  }
  const f=(t-10)/7,p=mix(b,c,f)
  p.y+=(.94+1.2*q)*Math.sin(Math.PI*f)
  return p.addScaledVector(up,d)
 }
 const metal=0x87838a
 // 膜と空隙は点群の色差による。頂部の膜は遮蔽のため鋼管のみ。
 const rows=['r.rr.rr...','r....r.rrr','..........','...sss...s','ss..rss..s','ssss.sssss','.sssssssss','.r..sss.s.','ssssss....','.s..s.....']
 const half=[[0,1,0],[.175,.838,.019],[.326,.667,.074],[.45,.485,.151],[.5,.31,.254],[.468,.163,.391],[.361,.061,.471],[.201,.012,.353],[0,0,0]]
 function cell(i,j,point,kind){
  const pts=[]
  for(let l=0;l<16;l++){
   const [x,y,d]=half[l>8?16-l:l],s=l>8?-1:1
   pts.push(point(i+.5+x*s,j+(j%2?1-y:y),d*s*(i%2?-1:1)))
  }
  tube(pts,i>=4&&i<=7?.0243:.01905,metal,1,4,true)
  if(!kind||kind==='.')return
  const center=point(i+.5,j+.5,-.105),c=kind==='r'?0xdf8d93:0xb6afbb
  const start=emit(center,c,2,.12)
  for(let l=0;l<16;l++)emit(mix(pts[l],center,l%4?.057:.025),c,2,1)
  for(let l=0;l<16;l++)J.push(start,start+1+l,start+1+(l+1)%16)
 }
 for(let i=0;i<10;i++){
  for(let j=0;j<17;j++)cell(i,j,(u,t,d)=>arch(u*.1,t,d*1.206),rows[j]?.[i])
  const A=arch(.1*i+.05,0,0)
  tube([V(A.x,-.028,A.z),A],.081,metal,1,6)
 }
 // 持ち上がる右脚を既存西側の起点へ戻す。
 for(let i=0;i<5;i++)for(let j=0;j<9;j++)cell(i,j,(u,v,d)=>{
  const f=u/5
  const a=arch(1,6+11*v/9,0)
  const b=v<3?mix(V(484.27,6.81,-7.89),V(485.41,10.35,-7.34),v/3):
   v<6?mix(V(485.41,10.35,-7.34),V(483.28,12.34,-1.21),(v-3)/3):
   mix(V(483.28,12.34,-1.21),V(487.7,12.92,-1.02),(v-6)/3)
  const p=mix(a,b,f);p.y+=1.08*Math.sin(Math.PI*f)
  return p.addScaledVector(V(-.86,.46,-.37),d)
 },j===2&&i===2?'r':null)
 // 上端の膜を誤って閉じていた西側との折り返し。
 for(let i=0;i<5;i++)for(let j=0;j<8;j++)cell(i,j,(u,v,d)=>{
  const a=mix(V(483.28,12.34,-1.21),V(483.05,11.25,4.12),u/5)
  const c=mix(V(492.10,12.30,-.8),V(491.8,12.3,4.5),u/5)
  const mid=mix(a,c,v/8)
  mid.y+=.716*Math.sin(v*Math.PI/8)+d
  return mid
 },null)
 // 鋼管越しの折板、庇と柱。外装の波板は南側と同じ仕上げ。
 const u=(a,h,d=0)=>V(504-.851*a-.525*d,h,-8.69+.525*a-.851*d)
 function panel(a,b,h1,h2,d,col,k=0){
  quad(u(a,h1,d),u(b,h1,d),u(b,h2,d),u(a,h2,d),col,k)
 }
 const mirror=0xc4bbb0
 panel(-.05,3.55,-.04,5.18,.014,mirror,3)
 panel(4.01,16.79,-.04,5.18,.014,mirror,3)
 const tip=u(3.68,2.86,.014)
 quad(u(3.55,-.04,.014),tip,u(3.55,5.18,.014),null,mirror,3)
 quad(tip,u(4.01,-.04,.014),u(4.01,5.18,.014),u(3.55,5.18,.014),mirror,3)
 panel(3.53,4.03,-.04,3,-.09,0x231f24)
 panel(-.05,16.79,5.18,8.61,.013,0x99999d,4)
 // 既設内壁と西の折り返し。
 panel(16.79,20.91,-.04,4.96,.085,mirror,3)
 const q=V(486.15,-.04,2.2),e=V(485.84,-.04,13.02)
 quad(q,e,e.clone().setY(4.9),q.clone().setY(4.9),mirror,3)
 const canopy=[[500,-15.21],[488.98,-7.19],[489.78,.24],[504.06,-8.7]]
 for(let j=0;j<4;j++){
  const [x,z]=canopy[j],[a,c]=canopy[(j+1)%4]
  quad(V(x,5.12,z),V(a,5.12,c),V(a,6.28,c),V(x,6.28,z),0xacaeb5,4)
 }
 for(const y of [5.12,6.28])quad(...canopy.map(([x,z])=>V(x,y,z)),0xbcbac0,0)
 for(const [x,z]of columns){
  tube([V(x,-.04,z),V(x,5.14,z)],.263,0xa09fa3,0,16)
  tube([V(x,-.04,z),V(x,.14,z)],.309,0x71737c,0,16)
 }
 // 庇上の支柱、二股の分岐と外向きの投光。視認できた範囲に限る。
 for(const [x,z]of columns){
  const root=V(x,6.28,z),joint=V(x,9.08,z)
  tube([root,joint],.103,0x858490,1,8)
  for(const s of [-1,1])tube([joint,arch(x>495?(s>0?0:.167):(s>0?.7:.917),x>495?14:16,0)],.091,0x898893,1,8)
 }
 for(const t of [.075,.285,.495,.705,.915]){
  const base=V(500-11.02*t,6.28,-14.91+8.02*t)
  const axis=V(-.484,.541,-.681),a=base.clone().addScaledVector(up,.143)
  tube([base,a],.047,0x25252e,0,6)
  for(const s of [-1,1]){
   const h=a.clone().add(V(.096*s,0,-.072*s)),tip=h.clone().addScaledVector(axis,.13)
   tube([h,tip],.088,0x292834,0,8)
   tube([tip,tip.clone().addScaledVector(axis,.023)],.079,0xd0c8bf,5,8)
   const dx=V(.062,0,-.044),dy=V().crossVectors(axis,dx)
   quad(tip.clone().sub(dx).sub(dy),tip.clone().add(dx).sub(dy),tip.clone().add(dx).add(dy),tip.clone().sub(dx).add(dy),0xe2dfd0,5)
  }
 }
 // East-059の白いアーチ型館名板。左右の見付から位置を逆投影。
 const u0=(w,h,d)=>V(475.26-.695*w-.719*d,h,-13.93+.719*w-.695*d)
 const layer=document.createElement('canvas')
 layer.width=1024;layer.height=512
 const ctx=layer.getContext('2d')
 ctx.fillStyle='#f9f8f7';ctx.fillRect(0,0,1024,512)
 ctx.textAlign='center';ctx.fillStyle='#393d47'
 ctx.font='28px Arial,sans-serif';ctx.fillText('Panasonic Group Pavilion',512,118)
 ctx.fillStyle='#75777e';ctx.font='bold 164px "Hiragino Maru Gothic ProN",sans-serif';ctx.fillText('ノモの国',512,327,715)
 ctx.fillStyle='#323740';ctx.font='bold 47px Arial,sans-serif';ctx.fillText('The Land of NOMO',512,450)
 const letters=new T.CanvasTexture(layer);letters.anisotropy=4
 const center=emit(u0(0,0,.098),0xffffff,9.5,1),back=emit(u0(0,0,-.098),0xeae9ed,0)
 for(let i=0;i<=40;i++){
  const arc=i*Math.PI/40,x=1.47*Math.cos(arc),h=1.47*Math.sin(arc)
  const front=emit(u0(x,h,.098),0xffffff,9+.5+x/2.94,1-h/1.47)
  const rear=emit(u0(x,h,-.098),0xeae9ed,0)
  if(i>0){
   J.push(center,front-2,front,back,rear,rear-2)
   const a=V().fromArray(P,(front-2)*3),b=V().fromArray(P,(rear-2)*3)
   quad(a,b,u0(x,h,-.098),u0(x,h,.098),0xd8d5d4)
   if(i!==40){
    emit(u0(x,h,.098),0xffffff,9+.5+x/2.94,1-h/1.47)
    emit(u0(x,h,-.098),0xeae9ed,0)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 mat.uniforms.northRGB=cue;mat.uniforms.northSign={value:letters}
 const hook='vec3 base=tint*col;',end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 // Panasonic 建築設計REPORT 54 p.11 の点灯例。閉場表示は会期動画35秒の暗い例。切替時刻は未特定。
 mat.uniforms.northEntry={get value(){return light.closing?0:1}}
 mat.fragmentShader='uniform float northEntry;uniform sampler2D northSign;uniform vec3 northRGB;\n'+mat.fragmentShader.replace(hook,hook+`
   float northWord=0.;
   if(U.x>8.5){
    base=texture2D(northSign,vec2(U.x-9.,1.-U.y)).rgb;
    float line=smoothstep(.263,.318,U.y)*(1.-smoothstep(.672,.744,U.y));
    northWord=line*clamp((.97647-base.r)*1.932,0.,1.);
   }else if(U.x>4.5){
    base=vec3(.813);
   }else if(U.x>2.5&&U.x<3.5){
    vec2 q=vec2(dot(P.xz,vec2(-.851,.525))/.479,(P.y+.022)/.619);
    vec2 pix=fwidth(q);
    float fade=1.-smoothstep(.15,.49,max(pix.x,pix.y));
    vec2 bend=q*6.283185;
    vec2 wave=sin(bend+vec2(.225*sin(q.y*2.1),.281*cos(2.7*q.x)));
    wave.y*=.69+.37*cos(bend.x+.15*sin(3.215*q.y));
    wave.x+=.283*sin(2.59*q.y+q.x*1.316)+.2*cos(bend.y-.3*bend.x);
    wave.y+=.11*sin(q.x*1.45+q.y*.76);
    vec3 tangent=vec3(-n.z,0.,n.x);
    n=normalize(n+fade*(tangent*wave.x*.189+vec3(0.,1.,0.)*(wave.y*.268+.062*wave.x)));
    vec3 ray=reflect(-view,n);
    float rim=smoothstep(.017,.317,abs(ray.y+.052+.164*sin(10.*ray.x)+.088*cos(18.*ray.z)));
    float glow=smoothstep(.05,.42,ray.y)*(.47+.53*sin(10.*ray.x+2.*ray.y));
    vec3 silver=mix(vec3(.56,.524,.47),vec3(.978,.932,.913),smoothstep(-.145,.167,ray.y));
    vec2 edge=abs(fract(q+.5)-.5);
    vec2 seam=1.-smoothstep(vec2(.002),.008+pix,edge);
    base=mix(vec3(.703,.665,.646),(silver*(.55+.45*rim)+.11*glow)*(1.-.27*max(seam.x,seam.y)),fade);
    base=base*.73+vec3(.242,.206,.184);
    gloss=.123;
   }else if(U.x>3.5){
    float q=dot(P.xz,vec2(-.851,.525))/.117;
    float amp=1.-smoothstep(.135,.48,fwidth(q));
    base*=.948-.054*cos(q*6.28318)*amp;
    gloss=.041;
   }else if(U.x>.5){
    float edge=pow(1.-abs(dot(n,view)),2.);
    base=mix(base,vec3(.93,.91,.94),.41*edge);
    gloss=.117;
   }`).replace(end,`
   float on=max(night,after);
   float entryOn=northEntry*on;
   float fixture=1.-smoothstep(.03,1.75,P.y);
   if(U.x>4.5&&U.x<5.5)result+=northRGB*on*3.12;\n   float incidence=.35+.65*abs(dot(n,normalize(vec3(.39,-.81,.45))));
   if(U.x>8.5){
    result+=entryOn*northWord*vec3(.98,2.38,2.66);
   }else if(U.x>.5&&U.x<2.5){
    float film=step(1.5,U.x);
    float fold=.45+.55*abs(dot(n,view));
    float gain=mix(.47,.62,film)*(.6+.4*fold)*(.78+.22*U.y);
    result+=northRGB*on*(gain+.35*fixture)*incidence;
   }else if(U.x>2.5&&U.x<3.5){
    result+=northRGB*on*(.048+.092*fixture)*base;
    vec2 wall=P.xz-vec2(504.,-8.69);
    float along=dot(wall,vec2(-.851,.525));
    float reach=smoothstep(6.3,7.4,along)*(1.-smoothstep(13.4,14.6,along));
    float toe=1.-smoothstep(.107,.224,P.y);
    result+=entryOn*reach*(toe*vec3(2.17,1.09,.332)+base*vec3(.39,.188,.059)*fixture);
   }
  `+end)
 const part=new T.Mesh(geo,mat)
 mat.addEventListener('dispose',()=>letters.dispose())
 part.name='添付1 北のアーチ';part.userData.group=46
 // 奥の庇と裏側に回り込んだ旧版の色を除く。西面の鋼管は既存の制御を保持。
 for(const src of [m,b]){
  const mat=src.material,mark='fixtures=facadeLight(P,n,view,base,sampleGrit);'
  if(mat.fragmentShader.includes(mark))mat.fragmentShader=mat.fragmentShader.replace(mark,mark+`
    if(P.x>479. && P.x<505. && P.z<12. && P.z> -20. && P.y>5.){
      float shield=(1.-smoothstep(6.5,12.,P.z))*smoothstep(5.,5.8,P.y);
      fixtures*=1.-.971*shield;
    }`)
 }
 for(const [a,j]of cuts)a[j+1]=a[j+2]=a[j]
 b.geometry.index.needsUpdate=m.geometry.index.needsUpdate=true
 meshes.push(part)
}
