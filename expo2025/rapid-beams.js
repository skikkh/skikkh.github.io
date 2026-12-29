import {crossPoints,crossInterval,beamClock} from './cross-beams.js'
import * as T from './lib/three.module.min.js'

// アオの対岸灯。正面の個別灯と、前後・上空でも位置を照合した射出軸を分ける。
// 夜公演の読込時に1回展開。共有するのは読み取り専用の観測表だけ。
let recording
function index(stamps,ms){
  let l=0,r=stamps.length
  while(l<r){
    const m=(l+r)>>>1
    if(stamps[m]<=ms)l=m+1
    else r=m
  }
  return l-1
}
function decode(raw){
  const [version,points,fans,axes]=JSON.parse(new TextDecoder().decode(raw))
  function check(x,rows){
    if(x.length!==rows.length||!x.length||x.some((a,i)=>!Number.isInteger(a)||a<0||a>1388000||i&&a<=x[i-1]))throw Error('短時間点灯の時刻')
  }
  if(version!==1||fans.length!==4)throw Error('短時間点灯の形式')
  for(const [base,mode,x,rows] of points){
    check(x,rows)
    const n=rows[0].length
    if(base<0||base+n>24||mode<0||mode>2||rows.some(a=>a.length!==n||a.some(v=>v.length!==3||v.some(c=>!Number.isInteger(c)||c< -1||c>255))))throw Error('対岸の点灯値')
  }
  for(const [x,rows] of fans){
    check(x,rows)
    if(rows.some(a=>a.length!==3||a.some(c=>!Number.isInteger(c)||c<0||c>255)))throw Error('短い扇の測光値')
  }
  const tracks=Object.entries(axes).map(([key,[origin,x,rows]])=>{
    check(x,rows)
    const id=Number(key)
    if(!Number.isInteger(id)||id<0||id>37||origin.length!==3||!origin.every(Number.isFinite)||
       rows.some(a=>a.length!==15||!a.every(Number.isFinite)||a[1]<=100*origin[1]||a[3]<=0||a[4]<=0||a[13]<0||a[13]>24000||a[14]<0||a[14]>600||a.slice(5,13).some(c=>c<0||c>255)))throw Error('後方光束の測定値')
    return {id,origin,x,rows}
  })
  return {points,fans,tracks}
}
const clamp=x=>Math.max(0,Math.min(1,x))
function fraction(x,i,ms){return i+1<x.length?clamp((ms-x[i])/(x[i+1]-x[i])):0}
export function rapidInterval(t){
  return recording&&(crossInterval(t)||t>=469.19&&t<=480.78||t>=564.96&&t<=574.23||t>=674.52&&t<=681.58||
    t>=1063.1&&t<=1072.79||t>=1287.9&&t<=1310.96)
}
// 測光不能は -1。元の補正も含めて維持する。飽和列は芯の見えた明部だけを補う。
export function rapidPoints(t,diff,transfer){
  if(!rapidInterval(t))return false
  if(crossInterval(t))return crossPoints(t,diff,transfer)
  const ms=beamClock(t)*1000
  let active=false
  for(const [base,mode,x,rows] of recording.points){
    if(ms<x[0]||ms>x[x.length-1])continue
    const i=index(x,ms),u=fraction(x,i,ms),p=rows[i],q=rows[i+1]||p
    const w=clamp(Math.min(ms-x[0],x[x.length-1]-ms)/48)
    for(let j=0;j<p.length;j++){
      const a=p[j],b=q[j]
      if(a[0]<0&&b[0]<0)continue
      const k=3*(base+j),l=4*(base+j)
      let peak=0
      for(let c=0;c<3;c++)peak=Math.max(peak,transfer[l+c]+255*diff[k+c])
      const left=a[0]>=0&&(mode!==2||Math.max(a[0],a[1],a[2])>peak)
      const right=b[0]>=0&&(mode!==2||Math.max(b[0],b[1],b[2])>peak)
      for(let c=0;c<3;c++){
        const v=diff[k+c],src=transfer[l+c]
        const a0=left?(a[c]-src)/255:v,b0=right?(b[c]-src)/255:v
        diff[k+c]=v+w*(a0+(b0-a0)*u-v)
      }
    }
    active=true
  }
  return active
}
// 7分台の再計測で暗かった標本だけ既存の短い扇を弱める。同じ軸を追加しない。
export function rapidWings(t,used,tint){
  if(!recording||t<469.19||t>480.78)return
  const ms=t*1000
  for(const [base,mode,x,rows] of recording.points){
    if(mode!==1||ms<x[0]||ms>x[x.length-1])continue
    const i=index(x,ms),u=fraction(x,i,ms),a=rows[i],b=rows[i+1]||a
    for(let j=0;j<a.length;j++){
      const k=used[base+j]-1
      if(k<0)continue
      const w=1-(a[j][0]===0?1-u:0)-(b[j][0]===0?u:0)
      if(w<1)tint.setXYZ(k,tint.getX(k)*w,tint.getY(k)*w,tint.getZ(k)*w)
    }
  }
}
// 黄・青緑・薄紫・白の順。時刻を別の演出や水面へ流用しない。
export function rapidFan(t,cue){
  const [x,rows]=recording.fans[cue],ms=t*1000
  if(ms<x[0]||ms>x[x.length-1])return
  const i=index(x,ms),u=fraction(x,i,ms),a=rows[i],b=rows[i+1]||a
  const beam=j=>(a[j]*(1-u)+b[j]*u)/255
  return [beam(0),beam(1),beam(2)]
}

// 閉じた筒の出口側で視線と光軸の最近点を評価。反射カメラを含め常に舞台の3次元座標を使用。
const vertexShader=`
uniform float pixelHeight;
attribute vec3 source,tip,tint;
attribute vec4 section,shape;
#ifdef MEASURED
attribute vec4 middle;
varying vec4 odd;
#endif
attribute vec2 extension;
varying vec3 eye,base,direction,energy;
varying vec4 sizes,profile;
varying vec4 endAndCore;
void main(){
  vec3 end=tip-source;
  float len=length(end);
  vec3 d=end/len;
  vec3 a=normalize(cross(d,abs(d.y)<.94?vec3(0.,1.,0.):vec3(1.,0.,0.)));
  vec3 b=cross(d,a);
  vec3 q=source+position.z*end;
  vec3 p=(modelViewMatrix*vec4(q,1.)).xyz;
  float pixel=2./(pixelHeight*projectionMatrix[1][1]);
  float radius=3.72*(mix(section.x,section.y,position.z)+max(-p.z,0.)*pixel*.5);
  vec3 pt=q+radius*(a*position.x+b*position.y);
  eye=(modelViewMatrix*vec4(pt,1.)).xyz;
  base=(modelViewMatrix*vec4(source,1.)).xyz;
  direction=mat3(modelViewMatrix)*d;
  energy=tint;
  profile=shape;
#ifdef MEASURED
  odd=middle;
#endif
  sizes=vec4(section.xy,len,pixel);
  endAndCore=vec4(section.zw,extension);
  gl_Position=projectionMatrix*vec4(eye,1.);
}`
// 視線に最も近い光軸の断面を、手前から実際に通る幅の中心へ寄せる。
// 軸に平行なら目の前に残る区間の中央。横向きのときは最近点をそのまま使う。
export const beamSection=`
vec2 beamSection(vec3 b,vec3 a,vec3 ray,float c,float len,vec2 radii,float pixel,float limit){
  vec3 n=cross(a,ray);
  float s2=dot(n,n),q=max(s2,1.e-10);
  float eyeAt=clamp(-dot(b,a),0.,len);
  float lo=c>0.?eyeAt:0.,hi=c>0.?len:eyeAt;
  float h=clamp(-dot(cross(b,ray),n)/q,lo,hi);
  float width=max(mix(radii.x,radii.y,h/len),-pixel*(b.z+h*a.z));
  float reach=abs(c)*width*inversesqrt(q);
  // 目から軸までの距離で視線と光軸が半径以上離れるときは、実測した端の減衰を保つ。
  vec3 offset=b+eyeAt*a;
  float overlap=1.-smoothstep(0.,width*width,s2*dot(offset,offset));
  h+=.5*overlap*(min(reach,hi-h)-min(reach,h-lo));
  // 軸の延長から見ると射出口が遠くても奥の広い断面が重なる。
  h=mix(.5*(lo+hi),h,smoothstep(.000001,limit,s2));
  return vec2(h,s2);
}
// 近クリップ面を横切るときだけ出口面の寄与を下げる。接写と通常の両方で手前の距離の2倍まで。
float exitWeight(){
  return smoothstep(0.,.5,gl_FragCoord.z);
}`
const fragmentShader=`
${beamSection}
#ifdef MEASURED
varying vec4 odd;
#endif
varying vec3 eye,base,direction,energy;
varying vec4 sizes,profile;
varying vec4 endAndCore;
void main(){
  vec3 ray=normalize(eye);
  float c=clamp(dot(ray,direction),-1.,1.);
  vec2 slice=beamSection(base,direction,ray,c,sizes.z,sizes.xy,sizes.w*.43,.0001);
  float h=slice.x,s2=slice.y;
  vec3 p=base+h*direction;
  float depth=dot(p,ray);
  float u=h/(sizes.z*endAndCore.z);
  float w=mix(sizes.x,sizes.y,min(1.35,u));
  float pixel=sizes.w*max(0.,-p.z)*.43;
  float sigma=sqrt(w*w+pixel*pixel);
  vec3 e=p-max(depth,0.)*ray;
  float r=dot(e,e)/(sigma*sigma);
  // 中心の半値径と外周の霧を分ける。幅が画素未満になった芯を霧で置き換えない。
  float fine=1.-smoothstep(.12,.29,w);
  float mistWidth=mix(1.98,1.63,fine);
  float haloSigma=sqrt(w*w*mistWidth*mistWidth+pixel*pixel);
  float bright=exp(-.693*r);
  float mist=exp(-.693*dot(e,e)/(haloSigma*haloSigma));
  float density=bright*w/sigma+mix(.072,.024,fine)*mist*w*mistWidth/haloSigma;
  // 遠景の細線を1画素より細い線幅で二度減衰させない。近距離は実測径を維持。
  float coverage=clamp(w/sigma,.001,1.);
  density*=mix(1.,min(2.8,inversesqrt(coverage)),fine);
  float k=clamp(4.*u,0.,4.);
  float brightness=k<1.?mix(profile.x,profile.y,k):k<2.?mix(profile.y,profile.z,k-1.):
                   k<3.?mix(profile.z,profile.w,k-2.):mix(profile.w,endAndCore.x,k-3.);
#ifdef MEASURED
  float mid=k<1.?odd.x:k<2.?odd.y:k<3.?odd.z:odd.w;
  float halfStep=fract(k)*2.;
  float even0=k<1.?profile.x:k<2.?profile.y:k<3.?profile.z:profile.w;
  float even1=k<1.?profile.y:k<2.?profile.z:k<3.?profile.w:endAndCore.x;
  brightness=k>=4.?endAndCore.x:halfStep<1.?mix(even0,mid,halfStep):mix(mid,even1,halfStep-1.);
#else
  // 空を背景に背面から確認できた区間だけ、正面の有効長の先へつなぐ。
  brightness=mix(brightness,max(0.,endAndCore.w),smoothstep(.88,1.06,u));
#endif
  float visibility=smoothstep(-sigma,sigma,depth)*smoothstep(0.,.42,h)*(1.-smoothstep(.94,1.,h/sizes.z));
  float scatter=mix(1.,.12,smoothstep(.1,.7,c))*min(2.8,inversesqrt(max(.0001,s2)));
#ifndef MEASURED
  // 黄は光軸に近い視線のときだけ手前の霧が長く重なる。正面から見た別の軸には掛けない。
  if(endAndCore.w<0.)scatter*=1.-endAndCore.w*2.53*smoothstep(.979,.999,-c)*smoothstep(.15,.48,u);
#endif
  // 白・金の射出口は同じ筒の中で一度だけ。黄の24灯には既存の点光を使う。
  float lamp=dot(base,ray);
  vec3 radial=base-ray*lamp;
  float d2=dot(radial,radial)/(.0144+pixel*pixel);
  float light=endAndCore.y*smoothstep(0.,.12,lamp)*(exp(-.693*d2)+.045*exp(-.15*d2));
  gl_FragColor=vec4((energy*density*brightness*visibility*scatter+light)*exitWeight(),1.);
}`
export function beamVolume(group,pixelHeight,mobile,capacity,measured=false){
  const geo=new T.InstancedBufferGeometry(),v=[],sides=mobile?6:10
  const pos=(i,h)=>[Math.cos(i*Math.PI*2/sides),Math.sin(i*Math.PI*2/sides),h]
  for(let i=0;i<sides;i++){
    const a=pos(i,0),b=pos(i+1,0),c=pos(i,1),d=pos(i+1,1)
    v.push(...a,...b,...c,...b,...d,...c,0,0,0,...b,...a,0,0,1,...c,...d)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  function attr(name,n){
    const a=new T.InstancedBufferAttribute(new Float32Array(n*capacity),n)
    geo.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
  }
  const source=attr('source',3),tip=attr('tip',3),tint=attr('tint',3),section=attr('section',4),shape=attr('shape',4)
  const extension=attr('extension',2)
  const middle=measured?attr('middle',4):null
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    defines:measured?{MEASURED:1}:{},uniforms:{pixelHeight},transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader,fragmentShader
  }))
  mesh.name=measured?'対岸の交差と散乱':'対岸の高速点灯と細線'
  mesh.renderOrder=5;mesh.frustumCulled=false;mesh.visible=false
  group.add(mesh)
  return {mesh,geo,source,tip,tint,section,shape,extension,middle}
}
export function rapidBeams(group,pixelHeight,raw,mobile){
  recording??=decode(raw)
  const tracks=recording.tracks
  const {mesh,geo,source,tip,tint,section,shape,extension}=beamVolume(group,pixelHeight,mobile,tracks.length)
  const axes=new Float32Array(tracks.length*3)
  const strength=new Float32Array(tracks.length),maxima=new Float32Array(4),first=new Int8Array(4)
  return t=>{
    mesh.visible=false
    if(!(t>=565.7&&t<575.31||t>=675.1&&t<681.58||t>=977.2&&t<994.9||t>=1303.6&&t<1310.96))return
    maxima.fill(0);first.fill(-1)
    let count=0
    const ms=1000*beamClock(t)
    for(const {id,origin,x,rows} of tracks){
      if(ms<=x[0]-33||ms>=x[x.length-1]+33)continue
      const i=index(x,ms)
      let p=rows[i],q=rows[i+1]
      const span=x[i+1]-x[i]
      let f=0,weight=1
      if(p&&q&&span<=(id>=35?45:79)){
        f=clamp((ms-x[i])/span)
      }else{
        // 1コマを超える空白はたどらない。各側の最後の1コマで消灯。
        if(p&&ms-x[i]<33)weight=1-(ms-x[i])/33
        else if(q&&x[i+1]-ms<33){p=q;weight=1-(x[i+1]-ms)/33}
        else continue
        q=p
      }
      const lerp=j=>p[j]+(q[j]-p[j])*f
      const yellow=id<24,thin=id!==30&&!yellow
      const column=yellow?-1:id===30?3:id===24||id===25||id===31?0:id===28||id===29||id===34?2:1
      const level=weight*(yellow?.69:thin?(id>=35?.24:column===1?.55:.168):.35)*Math.pow(lerp(4)/900,yellow?1.22:1.38)
      const yellowMix=yellow?clamp(Math.min(t-678.75,681.48-t)*5):0
      const whiteMix=column===1&&id<35?clamp(Math.min(t-571.59,571.90-t)*12):0
      const factor=1+yellowMix*(id===14?.25:id===15?-.82:id===8||id===9?-.59:0)+whiteMix*.38
      const power=j=>factor*level*Math.pow(lerp(j)/255,1.85)
      let a=.01*lerp(0),b=.01*lerp(1),c=.01*lerp(2)
      // 11分台の中央右。公式の低い2本を正面と交会し、手前の水煙の明部まで同じ軸を伸ばす。
      const fog=id===13||id===14?yellowMix:0
      if(fog){
        const end=id===14?[-12.17,14.42,-4.64]:[-19.22,7.38,8.59]
        a+=(end[0]-a)*fog;b+=(end[1]-b)*fog;c+=(end[2]-c)*fog
      }
      let k=count
      if(column>=0){
        if(first[column]<0)first[column]=k
        maxima[column]=Math.max(maxima[column],weight)
      }
      let amount=1,sky=0
      if(thin){
        const dx=a-origin[0],dy=b-origin[1],dz=c-origin[2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)
        if(p[13]||q[13]){
          amount=1+((1-f)*Math.max(0,p[13]*.01-l)+f*Math.max(0,q[13]*.01-l))/l
          sky=Math.min(.34,.0028*lerp(14))
        }
        // 3次元で1.5度以内に重なった補間軸の加算を避ける。実測同時刻の最小開きは2度以上。
        for(let j=0;j<count;j++){
          if(Math.abs(source.getX(j)-origin[0])>.01)continue
          if(axes[3*j]*dx+axes[3*j+1]*dy+axes[3*j+2]*dz>l*.9996573){k=j;break}
        }
        if(k<count&&strength[k]>=level)continue
        axes[3*k]=dx/l;axes[3*k+1]=dy/l;axes[3*k+2]=dz/l
        strength[k]=level
      }
      source.setXYZ(k,...origin)
      tip.setXYZ(k,origin[0]+(a-origin[0])*amount,origin[1]+(b-origin[1])*amount,origin[2]+(c-origin[2])*amount)
      extension.setXY(k,1/amount,id===14?-fog:sky)
      tint.setXYZ(k,power(5),power(6),power(7))
      const radius=.001*lerp(3)
      section.setXYZW(k,yellow?.082:.072,radius+(id===14?1.045-radius:.49)*fog,lerp(12)/255,0)
      shape.setXYZW(k,lerp(8)/255,lerp(9)/255,lerp(10)/255,lerp(11)/255)
      if(fog>0){
        const prior=id===14?[.22,.55,1.,.64]:[.14,.23,.83,.64]
        for(let m=0;m<4;m++)shape.array[4*k+m]=Math.max(shape.array[4*k+m],fog*prior[m])
      }
      // 背面でも空へ抜けた中央の細線。門に隠れる区間の輝度欠測を、両側の断面で補う。
      if(whiteMix>0&&column===1&&b>18){
        const fill=Math.min(shape.getY(k),.36)*whiteMix
        shape.setZ(k,Math.max(fill,shape.getZ(k)))
        shape.setW(k,Math.max(.75*fill,shape.getW(k)))
      }
      if(k===count)count++
    }
    for(let i=0;i<4;i++)if(first[i]>=0)section.setW(first[i],maxima[i]*1.14)
    geo.instanceCount=count
    if(!count)return
    mesh.visible=true
    source.needsUpdate=tip.needsUpdate=tint.needsUpdate=shape.needsUpdate=section.needsUpdate=extension.needsUpdate=true
  }
}
