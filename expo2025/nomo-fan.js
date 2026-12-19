// 055 北の軒・柱・鏡面。北面と西面の鋼管・膜と同時に組む。
// 06OC95894E・06OC95990E・06OC96900A、East-058～060、GBRC 202 p35-36。
import * as T from './lib/three.module.min.js'
import {nomoCloth,nomoFoot} from './nomo-shell.js'
const forks=[[486.71,3.81],[486.47,12.89],[486.11,21.92]]
const columns=[[499.51,-13.57],[492.34,-7.83]]
export function nomoFanBlocked(x,z){
 if(x>473.69&&x<476.94&&z> -15.8&&z< -12.16){
  const u=-.695*(x-475.26)+.719*(z+13.93),d=-.719*(x-475.26)-.695*(z+13.93)
  if(Math.abs(d)<.315&&Math.abs(u)<1.71)return true
 }
 for(const [u,v]of columns)if((x-u)**2+(z-v)**2<.262)return true
 for(const [u,v]of forks)if((x-u)**2+(z-v)**2<.1225)return true
 return nomoFoot(x,z)
}
export function nomoFan(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-46-0'),b=meshes.find(o=>o.userData.group===46&&o.userData.label==='')
 if(!m||!b||meshes.some(o=>o.name==='添付1 北のアーチ'))return
 const source=m.material.uniforms.nomoRGB
 if(!source||m.geometry.attributes.position.count!==34752)return
 // 会期中の gX1Ikgll3Zg。色の変化と位相は既存の60秒に追随させる。
 // 膜の重なりで黄橙が赤、青が紫に寄るため、外装の投光と照り返しで中間色だけを補う。
 const rgb=new T.Vector3()
 const cue={get value(){
  const {x:r,y:g,z:b}=source.value,hi=Math.max(.0001,r,g,b)
  const x=r/hi,y=g/hi,z=b/hi
  const yellow=x*Math.min(1,3.4*y)*(1.-z)
  const green=y*(1.-x)*(1.-z)
  const violet=x*z*(1.-y)
  return rgb.set(Math.pow(x,.74-.267*green),Math.pow(y,.76-.481*yellow-.268*z),Math.pow(z,.666+.181*green-.411*violet)).multiplyScalar(hi)
 }}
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
 const metal=0x888791
 const frame=nomoCloth(m,b,light,cue)
 if(!frame)return
 const {arch,ties}=frame
 shadeBetween(frame.veil)
 for(const [a,b,r]of ties)tube([a,b],r,metal,0,6)
 // 西の三本は06OC95894E等の分岐採寸。枝先は点群の支持位置に最も近い鋼管へ。
 const heads=[[[483.839,7.368,3.934],[488.316,8.547,3.762]],
  [[484.379,5.539,12.671],[487.708,7.704,12.645]],
  [[483.269,7.854,21.917],[487.669,9.928,22.032]]]
 for(const [i,[x,z]]of forks.entries()){
  const joint=V(x,4.146,z)
  tube([V(x,-.032,z),joint],.147,0xa8a9ad,0,12)
  for(const q of heads[i])tube([joint,V(...q)],.129,0xafb2b8,0,10)
  tube([V(x,4.06,z),V(x,4.19,z)],.171,0x747783,0,12)
 }
 // 鋼管越しの折板、庇と柱。外装の波板は南側と同じ仕上げ。
 const u=(a,h,d=0)=>V(504-.851*a-.525*d,h,-8.69+.525*a-.851*d)
 function panel(a,b,h1,h2,d,col,k=0){
  quad(u(a,h1,d),u(b,h1,d),u(b,h2,d),u(a,h2,d),col,k)
 }
 const mirror=0xc4bbb0
 // East-060の三角開口。施工正面は軒下高さの約半分。着色点群では足元に約1.08mの抜け。
 const l=3.45,r=4.53,top=2.61
 panel(-.05,l,-.04,5.18,.014,mirror,3)
 panel(r,16.79,-.04,5.18,.014,mirror,3)
 const tip=u(3.63,top,.014),ll=u(l,-.04,.014),rr=u(r,-.04,.014)
 quad(ll,tip,u(l,5.18,.014),null,mirror,3)
 quad(tip,rr,u(r,5.18,.014),u(l,5.18,.014),mirror,3)
 const lt=u(l,-.04,-.28),rt=u(r,-.04,-.28),high=u(3.63,top,-.28)
 quad(ll,lt,high,tip,0x332f32)
 quad(rr,tip,high,rt,0x29262b)
 quad(lt,rt,high,null,0x100f16)
 panel(-.05,16.79,5.18,8.61,.013,0x99999d,4)
 // 既設内壁と西の折り返し。
 panel(16.79,20.91,-.04,4.96,.085,mirror,3)
 const q=V(486.15,-.04,2.2),e=V(485.84,-.04,13.02)
 quad(q,e,e.clone().setY(4.9),q.clone().setY(4.9),mirror,3)
 const corner=V(487.525,-.04,14.576)
 quad(e,corner,corner.clone().setY(4.9),e.clone().setY(4.9),mirror,3)
 const canopy=[[500,-15.21],[488.98,-7.19],[489.78,.24],[504.06,-8.7]]
 for(let j=0;j<4;j++){
  const [x,z]=canopy[j],[a,c]=canopy[(j+1)%4]
  quad(V(x,5.12,z),V(a,5.12,c),V(a,6.28,c),V(x,6.28,z),0xacaeb5,4)
 }
 // 公式動画 TsKHUxbsGLg 9秒。暖色のダウンライトは発光面、縁、鏡面天井を分ける。
 quad(...canopy.map(([x,z])=>V(x,6.28,z)),0xbcbac0,0)
 quad(...canopy.map(([x,z])=>V(x,5.12,z)),0xa9a9af,6)
 // 天井の逆投影で位置が読める点。奥の壁付近は保留。
 const down=[[501.35,-11.55],[499.61,-12.56],[498.48,-13.16],
  [501.85,-9.84],[500.38,-10.31],[498.29,-11.16],[496.45,-10.87],
  [499.32,-8.54],[499.73,-7.21],[495.4,-8.58],[493.06,-7.02],[494.48,-9.91]]
 for(const [x,z]of down){
  const disc=(r,a,dy)=>V(x+r*Math.cos(a),5.12-dy,z+r*Math.sin(a))
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=(i+1)*Math.PI/4
   quad(disc(.067,a,.002),disc(.067,b,.002),disc(.046,b,.016),disc(.046,a,.016),0x5a534b)
   quad(disc(.046,a,.013),disc(.046,b,.013),V(x,5.107,z),null,0xeeece3,7)
  }
 }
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
 // 三和施工写真、Panasonic img_09 の角型フード。長手の西側は会期夜の2列のうち壁肩で位置を読める列。
 function flood(x,y,z){
  const center=V(x,y,z)
  const axis=V(-.834,.552,0),rise=V(.552,.834,0)
  function corners(depth,s){
   return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>center.clone().addScaledVector(axis,depth).addScaledVector(rise,a*s).add(V(0,0,b*s)))
  }
  const root=corners(-.092,.123),lip=corners(.117,.134),face=corners(.058,.115)
  tube([V(x,4.9,z),center],.031,0x686a71,0,6)
  quad(...root,0x565963)
  quad(...face,0xe0dfd9,5)
  for(let i=0;i<4;i++){
   const j=(i+1)%4
   quad(root[i],root[j],lip[j],lip[i],0x686a70)
  }
 }
 for(let i=0;i<11;i++){
  const z=3.04+i*2.27
  flood(z<13?486.42-.024*z:487.98-.024*z,5.128,z)
 }
 // East-059の白いアーチ型館名板。左右の見付から位置を逆投影。
 const u0=(w,h,d)=>V(475.26-.695*w-.719*d,h,-13.93+.719*w-.695*d)
 const layer=document.createElement('canvas')
 layer.width=1024;layer.height=512
 const ctx=layer.getContext('2d')
 ctx.fillStyle='#f9f8f7';ctx.fillRect(0,0,1024,512)
 ctx.textAlign='center';ctx.fillStyle='#393d47'
 ctx.font='28px Arial,sans-serif';ctx.fillText('Panasonic Group Pavilion',512,118)
 // 三和001_02、East-059の読み順と弧を基に半円内の「ノモの国」を描く。
 if(typeof Path2D==='function'){
  const word=new Path2D(
    'M174 319 C230 331 261 259 279 188 '+
    'M340 186 Q377 194 446 189 M330 249 Q402 242 458 251 M391 185 Q380 260 391 289 Q395 329 452 317 '+
    'M565 215 C545 313 499 312 494 268 C491 220 550 196 596 218 C648 244 618 305 577 314 '+
    'M676 318 C666 274 657 222 685 190 C715 157 787 163 818 192 C849 219 850 283 831 314 Q819 345 757 343 Q712 344 691 335 ')
  const inside=new Path2D(
    'M712 213 Q755 209 795 213 M715 252 L792 252 M749 213 L746 297 M705 300 Q756 295 803 298 M782 269 L790 279')
  ctx.lineJoin='round';ctx.lineCap='round'
  for(const [width,ink]of [[26,'#ad828a'],[22,'#d7afb0'],[18,'#cea1a8'],[12,'#ddb8b8'],[5,'#e2bfc3']]){
   ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke(word)
   ctx.lineWidth=width*.606;ctx.stroke(inside)
  }
 }else{
  ctx.fillStyle='#aa818a';ctx.font='bold 164px "Hiragino Maru Gothic ProN",sans-serif';ctx.fillText('ノモの国',512,327,715)
 }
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
 // 公式 East-061 154-0、三和 pana_004。東から左がP、庇の白い折板に独立した青い文字。
 const type=document.createElement('canvas')
 type.width=1024;type.height=152
 const pen=type.getContext('2d')
 pen.fillStyle='#fff';pen.font='900 181px "Arial Black",Arial,sans-serif'
 pen.textAlign='center';pen.fillText('Panasonic',512,142,1000)
 const eastText=new T.CanvasTexture(type);eastText.anisotropy=4
 function fascia(s,y){return V(504.06-.529*s+.027,y,-8.70-.849*s-.017)}
 const ix=emit(fascia(.824,5.259),0xffffff,11,0)
 emit(fascia(6.583,5.259),0xffffff,12,0)
 emit(fascia(6.583,6.116),0xffffff,12,1)
 emit(fascia(.824,6.116),0xffffff,11,1)
 J.push(ix,ix+1,ix+2,ix,ix+2,ix+3)
 const geo=new T.BufferGeometry()
 for(const [key,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(key,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true)
 mat.uniforms.northRGB=cue;mat.uniforms.eastText={value:eastText};mat.uniforms.northSign={value:letters}
 const hook='vec3 base=tint*col;',end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 // Panasonic 建築設計REPORT 54 p.11 の点灯例。閉場表示は会期動画35秒の暗い例。切替時刻は未特定。
 mat.uniforms.northEntry={get value(){return light.closing?0:1}}
 mat.fragmentShader='uniform sampler2D eastText;uniform float northEntry;uniform sampler2D northSign;uniform vec3 northRGB;\n'+mat.fragmentShader.replace(hook,hook+`
   // 庇は細かい銀の折板。遠方は谷を平均化。
   if(U.x>3.5&&U.x<4.5&&P.y>5.1&&P.y<6.29&&abs(n.y)<.18){
    float t=dot(P.xz,vec2(n.z,-n.x))/.074;
    float f=1.-smoothstep(.115,.41,fwidth(t));
    base=vec3(.751,.753,.783)*(.974+.112*f*cos(6.283185*t));
    gloss=.076;
   }
   float northWord=0.;
   float underside=0.;
   if(U.x>10.5){
    northWord=texture2D(eastText,vec2(U.x-11.,U.y)).a;
    if(northWord<.33)discard;
    base=vec3(.047,.251,.682);
   }else if(U.x>8.5){
    base=texture2D(northSign,vec2(U.x-9.,1.-U.y)).rgb;
    float line=smoothstep(.244,.285,U.y)*(1.-smoothstep(.718,.754,U.y));
    northWord=line*clamp((.97255-base.g)*2.72,0.,1.);
   }else if(U.x>5.5&&U.x<6.5){
    vec2 axis=P.xz-vec2(500.,-15.21);
    float along=dot(axis,vec2(-.809,.588));
    float across=dot(axis,vec2(.588,.809));
    float q=along/.412;
    float pix=fwidth(q);
    float seam=smoothstep(.006,.032+pix,abs(fract(q+.5)-.5));
    float fade=1.-smoothstep(.115,.52,pix);
    float wave=cos(6.283185*q+.12*sin(across*2.))*.5+.5;
    float tilt=.77+.23*sin(across*1.03+1.16*view.x+1.7*sin(1.9*along));
    underside=mix(.56,.25+.75*wave*seam,fade)*tilt;
    base=vec3(.59,.574,.567)*(.59+.51*underside);
    gloss=.119;
   }else if(U.x>4.5){
    base=vec3(.813);
   }else if(U.x>2.5&&U.x<3.5){
    // 三和施工写真9の西面折返し、6KWVFwTohpw 8〜12秒。縦継ぎと上下のゆがみを分ける。
    bool westReturn=P.x<486.16 && P.z>=2.19 && P.z<=13.03;
    float span=westReturn?dot(P.xz-vec2(486.15,2.2),vec2(-.02864,.99959)):dot(P.xz,vec2(-.851,.525));
    vec2 q=vec2(span/.479,(P.y+.022)/.619);
    q.y+=.119*sin(1.19*q.x+.56*sin(.65*q.y));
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
    base=mix(vec3(.703,.665,.646),(silver*(.55+.45*rim)+.11*glow)*(1.-.27*max(seam.x,westReturn?.0:seam.y)),fade);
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
   if(U.x>4.5&&U.x<5.5)result+=northRGB*on*9.46;\n   float incidence=.35+.65*abs(dot(n,normalize(vec3(.39,-.81,.45))));
   if(U.x>5.5&&U.x<6.5){
    vec2 axis=P.xz-vec2(500.,-15.21);
    float along=dot(axis,vec2(-.809,.588));
    float across=dot(axis,vec2(.588,.809));
    float rim=(1.-smoothstep(1.2,6.2,across))*(1.-smoothstep(2.,10.,along));
    result+=entryOn*underside*((.13+.48*rim)*vec3(1.,.481,.172)+.09*northRGB);
   }else if(U.x>6.5&&U.x<7.5){
    result+=entryOn*vec3(4.8,2.56,.973);
   }else if(U.x>10.5){
    result+=on*northWord*vec3(.052,.665,2.274);
   }else if(U.x>8.5){
    result+=entryOn*northWord*vec3(.59,1.48,1.66);
   }else if(U.x>.5&&U.x<2.5){
    float film=step(1.5,U.x);
    float fold=.45+.55*abs(dot(n,view));
    float gain=mix(.47,.62,film)*(.6+.4*fold)*(.78+.22*U.y);
    result+=northRGB*on*(gain+.35*fixture)*incidence;
   }else if(U.x>2.5&&U.x<3.5){
    vec3 ray=reflect(-view,n);
    float sky=smoothstep(-.14,.36,ray.y+.13*sin(ray.x*18.36)+.053*sin(14.*ray.z));
    vec3 reflected=mix(vec3(.194,.161,.133),vec3(.249,.327,.416),sky);
    result+=base*reflected*(1.-on);
    if(P.x<486.16 && P.z>=2.19 && P.z<=13.03){
     // 西の上には管と半透明の二列の幕。鏡面で、開けた空より幕とその陰が強く映る。
     vec2 gap=P.xz-vec2(486.15,2.2);
     float f=dot(gap,vec2(-.02864,.99959))/.479;
     float px=max(fwidth(f),.0001);
     float edge=1.-smoothstep(.014,.042+px,abs(fract(f+.5)-.5));
     float line=edge*(1.-smoothstep(.08,.44,px));
     vec3 wallLight=vec3(.159,.147,.165)+vec3(.097,.113,.153)*sky;
     float gleam=smoothstep(.48,.89,sky)*smoothstep(.34,.86,abs(ray.z));
     vec3 behind=mix(result*.219,wallLight,.533)*(1.-.55*line)+base*(.086*gleam);
     result=mix(result,behind,1.-on);
    }
    result+=northRGB*on*(.048+.092*fixture)*base;
    vec2 wall=P.xz-vec2(504.,-8.69);
    float along=dot(wall,vec2(-.851,.525));
    float reach=smoothstep(6.3,7.4,along)*(1.-smoothstep(13.4,14.6,along));
    float toe=1.-smoothstep(.107,.224,P.y);
    result+=entryOn*reach*(toe*vec3(2.17,1.09,.332)+base*vec3(.39,.188,.059)*fixture);
   }
  `+end)
 const part=new T.Mesh(geo,mat)
 mat.addEventListener('dispose',()=>{letters.dispose();eastText.dispose()})
 part.name='添付1 北のアーチ';part.userData.group=46
 // 奥の庇と裏側に回り込んだ旧版の色を除く。
 for(const src of [m,b]){
  const mat=src.material,mark='fixtures=facadeLight(P,n,view,base,sampleGrit);'
  if(mat.fragmentShader.includes(mark))mat.fragmentShader=mat.fragmentShader.replace(mark,mark+`
    if(P.x>479. && P.x<505. && P.z<29. && P.z> -20. && P.y>5.){
      float shield=(1.-smoothstep(27.5,29.,P.z))*smoothstep(5.,5.8,P.y);
      fixtures*=1.-.971*shield;
    }
    // 旧外皮の投影が西の扉脇に残るのを止める。鏡面と開口自体は残す。
    if(P.x>485.3&&P.x<491.8&&P.z>12.73&&P.z<29.&&P.y<=5.13)fixtures*=.072;`)
 }
 for(const [a,j]of cuts)a[j+1]=a[j+2]=a[j]
 b.geometry.index.needsUpdate=m.geometry.index.needsUpdate=true
 meshes.push(frame.mist,part,frame.pipes,frame.veil)
}

// 055の膜だけ。取付順ではなく実在するインスタンス中心から上下の近接面を選ぶ。
// 空き枠を遮光に使わず、頂点が風で動いた分だけ受け側の影が変化する。
function shadeBetween(veil){
 const geo=veil.geometry,mat=veil.material,M=veil.instanceMatrix.array
 const mark='P=world.xyz;',band='result=result*.67+(1.-on)*(.185+.25*beam)*sheen*base;'
 if(!mat.vertexShader.includes(mark)||!mat.fragmentShader.includes(band))return
 const n=veil.count
 const upper=new Float32Array(4*n),lower=new Float32Array(4*n)
 const centres=[]
 for(let i=0;i<n;i++){
   const k=16*i,h=Math.hypot(M[k],M[k+1],M[k+2])
   const v=Math.hypot(M[k+4],M[k+5],M[k+6])
   centres.push([M[k+12],M[k+13],M[k+14],.469*Math.sqrt(h*v)])
 }
 for(let i=0;i<n;i++){
   const [x,y,z,r]=centres[i]
   let up=4.21*r,down=up
   for(let k=0;k<n;k++){
     const centre=centres[k],dy=centre[1]-y
     if(Math.abs(dy)<.41*r||Math.abs(dy)>3.4*r)continue
     const dx=centre[0]-x,dz=centre[2]-z
     const distance=(dx*dx+dz*dz)*1.4+dy*dy
     if(distance>3.51*(r+centre[3])**2)continue
     const score=distance/(r+centre[3])
     if(dy>0&&score<up){upper.set(centre,4*i);up=score}
     if(dy<0&&score<down){lower.set(centre,4*i);down=score}
   }
 }
 geo.setAttribute('nomoAbove',new T.InstancedBufferAttribute(upper,4))
 geo.setAttribute('nomoBelow',new T.InstancedBufferAttribute(lower,4))
 mat.vertexShader=`
   attribute vec4 nomoAbove,nomoBelow;
   uniform vec3 sun;
   varying vec2 nomoShade;
   float nomoFilter(vec3 p,vec4 other,vec3 lightDir){
     if(other.w<=.02)return 0.;
     vec3 ray=other.xyz-p;
     float along=dot(ray,lightDir);
     float miss=length(ray-lightDir*along);
     float r=other.w;
     return (1.-smoothstep(.36*r,1.25*r,miss))*smoothstep(.02,r,along)
       *(1.-smoothstep(1.7*r,4.4*r,along));
   }
 `+mat.vertexShader.replace(mark,mark+`
   vec3 lamp=normalize(vec3(.31,-.843,.471));
   float local=1.-smoothstep(24.,55.,length(cameraPosition-P));
   nomoShade=local*vec2(nomoFilter(P,nomoAbove,sun),nomoFilter(P,nomoBelow,lamp));
 `)
 mat.fragmentShader='varying vec2 nomoShade;\n'+mat.fragmentShader.replace(band,
   band+'\n   result*=1.-.236*nomoShade.x*(1.-on);')
   .replace('result+=nomoLight*on*(.329+.526*beam+.402*toe+.214*led)',
            'result+=nomoLight*on*(.329+(.526*beam+.402*toe+.214*led)*(1.-.274*nomoShade.y))')
}
