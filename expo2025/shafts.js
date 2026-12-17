import {bankGlints} from './bank-glints.js'
import {lowCrossings,crossingChart} from './low-crossings.js'
import {pairAxes} from './paired-lights.js'
import {crossBeams,beamClock} from './cross-beams.js'
import {rapidBeams,rapidFan,beamVolume} from './rapid-beams.js'
import {openingBeams} from './opening-beams.js'
import {measuredBeams} from './bank-observations.js'
import {bankV} from './short-fans.js'
import {waterSweep} from './water-sweep.js'
import {fanBurst} from './fan-burst.js'
import * as T from './lib/three.module.min.js'
import {unpack} from './data.js'
import {angle,waterY,floorPlan} from './basin-layout.js'

// 公式の秒を5Hzの測定番号へ。各光軸の始点、終点、半値半径、背景を引いた散乱光のみ。
function decode(buffer){
  const v=new DataView(buffer)
  let p=0
  const byte=()=>v.getUint8(p++)
  function word(){p+=2;return v.getUint16(p-2,true)}
  function coord(){p+=2;return v.getInt16(p-2,true)*.01}
  if(String.fromCharCode(byte(),byte(),byte(),byte())!=='LIT1')throw Error('水上光線の形式')
  const first=word(),rows=word(),size=word(),total=word()
  if(rows!==819||size!==501||first!==3815)throw Error('水上光線の範囲')
  const values=new Uint8Array(rows*size*2),tint=new Uint8Array(rows*24)
  for(let i=0;i<rows;i++)for(let j=0;j<2;j++){
    const a=j*rows+i
    tint.set(new Uint8Array(buffer,p,12),a*12);p+=12
    const q=a*size
    for(let k=0;k<size;k++)values[q+k]=Math.round(byte()*255/63)
  }
  const tracks=[]
  for(let j=0;j<total;j++){
    const start=word(),count=word(),origin=[coord(),coord(),coord()]
    if(count<2)throw Error('光線の標本数')
    const samples=new Float32Array(count*7)
    for(let i=0;i<count;i++)samples.set([coord(),coord(),coord(),word()*.001,byte()/255,byte()/255,byte()/255],7*i)
    tracks.push({start,count,origin,samples})
  }
  if(p!==buffer.byteLength)throw Error('光線のサイズ')
  return {first,rows,size,values,tint,tracks}
}

const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending}
// 水面すれすれの扇。広がりの角度ごとに輝度を測った。立体内での視線の通過長と高さで積分する。
// 両翼に共通な座標で z は灯列から観客へ進む距離、x は中央へ寄る距離。
const lowVertex=`
 varying vec3 pos,eye;
 void main(){
   pos=position;
   eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const lowFragment=`
 varying vec3 pos,eye;
 uniform sampler2D distribution;
 uniform float row,thickness,signU,fill;
 uniform vec4 rise,fade;
 uniform vec3 hue;
 float along(float r){
   if(r<.375)return mix(rise.x,rise.y,smoothstep(.175,.375,r));
   if(r<.575)return mix(rise.y,rise.z,smoothstep(.375,.575,r));
   if(r<.725)return mix(rise.z,rise.w,smoothstep(.575,.725,r));
   if(r<.825)return mix(rise.w,fade.x,smoothstep(.725,.825,r));
   if(r<.90)return mix(fade.x,fade.y,smoothstep(.825,.90,r));
   if(r<.95)return mix(fade.y,fade.z,smoothstep(.90,.95,r));
   return mix(fade.z,fade.w,smoothstep(.95,1.,r));
 }
 void main(){
   vec3 d=normalize(pos-eye);
   #ifdef SWEEP
   const float lo=0.,hi=1.37638192,range=89.1;
   #else
   const float lo=.06992681,hi=.96568877,range=89.1;
   #endif
   const float tilt=.76/range;
   vec3 p=pos;
   float h=p.y+tilt*p.z;
   float stepY=d.y+tilt*d.z;
   bool inside=abs(eye.y+tilt*eye.z)<.26&&eye.z>0.&&eye.z<range&&eye.x>lo*eye.z&&eye.x<hi*eye.z;
   if(inside==gl_FrontFacing)discard;
   vec4 span=vec4(p.x-lo*p.z,hi*p.z-p.x,range-p.z,p.z);
   vec4 dv=vec4(lo*d.z-d.x,d.x-hi*d.z,d.z,-d.z);
   vec4 until=mix(vec4(180.),span/max(dv,vec4(.00001)),greaterThan(dv,vec4(.00001)));
   float len=min(min(until.x,until.y),min(until.z,until.w));
   len=min(len,(.26-sign(stepY)*h)/max(.00001,abs(stepY)));
   if(inside){len=distance(p,eye);p=eye;}
   if(len<=.00001)discard;
   // 前後の水面反射まで含む見かけの幅から、散乱の芯を中心に積分する。
   float center=p.y+tilt*p.z;
   if(abs(stepY)>.0001){
     float reach=2.04*thickness;
     float a=(-reach-center)/stepY;
     float b=(reach-center)/stepY;
     float start=max(0.,min(a,b));
     len=min(len,max(a,b))-start;
     if(len<=0.)discard;
     p+=d*start;
   }
   #ifdef SWEEP
   vec3 beam=vec3(0.);
   #else
   float sum=0.;
   #endif
   float dt=len/float(N);
   for(int i=0;i<N;i++){
     vec3 q=p+d*(dt*(float(i)+.5));
     #ifndef SWEEP
     float a=(degrees(atan(q.x,max(.0001,q.z)))-4.)*.025;
     float power=texture2D(distribution,vec2((.5+500.*a)/501.,row)).r;
     #endif
     float r=clamp(q.z/range,0.,1.);
     // plaza.js の前列機器。黒い箱で遮られた方向へ光を通さない。
     if(q.z>79.64){
       float atBox=signU*(71.5-80.4*q.x/q.z);
       if(abs(mod(atBox+.25,13.)-6.5)<1.23)continue;
     }
     float dy=(q.y+tilt*q.z)/mix(.009,thickness,r);
     #ifdef SWEEP
     if(r<.08||r>.8)continue;
     float th=degrees(atan(q.x,max(.0001,q.z)));
     vec2 uv=vec2((.5+180.*clamp(th/54.,0.,1.))/181.,row+(.5+17.*clamp((r-.105)/.68,0.,1.))/36.);
     vec3 intensity=texture2D(distribution,uv).rgb;
     float density=exp(-.693*dy*dy)*smoothstep(.025,.13,r)*(1.-smoothstep(.696,.81,r));
     beam+=intensity*sqrt(intensity)*density;
     #else
     sum+=along(r)*power*sqrt(power)*exp(-.693*dy*dy)*smoothstep(0.,.037,r)*(1.-smoothstep(.964,1.,r));
     #endif
   }
   #ifdef SWEEP
   float forward=clamp(-dot(d,normalize(pos+vec3(0.,0.,.001))),0.,1.);
   vec3 integrated=beam*min(dt,16./float(N));
   // 近くで水平に見ると散乱体を長く通り、真上からは薄い層だけを通過する。
   vec3 emission=(.72+1.34*pow(forward,5.))*(1.-exp(-.54*integrated));
   gl_FragColor=vec4(emission,1.);
   #else
   float opacity=sum*min(dt,16./float(N));
   float forward=clamp(-dot(d,normalize(pos+vec3(0.,0.,.001))),0.,1.);
   float flux=(.37+mix(2.18,.54,fill)*pow(forward,6.))*(1.-exp(-.96*opacity));
   gl_FragColor=vec4(hue*flux,1.);
   #endif
 }`
function bank(sign,texture,mobile,sweep=false){
  const r=89.1,x=sweep?0:.06992681*r,z=(sweep?1.37638192:.96568877)*r
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([
    0,-.26,0,x,-1.02,r,z,-1.02,r,
    0,.26,0,x,-.5,r,z,-.5,r
  ],3))
  geo.setIndex([0,2,1, 3,4,5, 0,1,4,0,4,3, 1,2,5,1,5,4, 2,0,3,2,3,5])
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({...common,side:T.DoubleSide,forceSinglePass:true,
    defines:sweep?{N:mobile?12:20,SWEEP:1}:{N:mobile?8:14},uniforms:{distribution:{value:texture},row:{value:0},rise:{value:new T.Vector4()},fade:{value:new T.Vector4()},fill:{value:0},signU:{value:sign},hue:{value:new T.Vector3()},thickness:{value:.1}},
    vertexShader:lowVertex,fragmentShader:lowFragment}))
  mesh.position.set(sign*71.5,1.03,55.3)
  mesh.scale.set(-sign,1,-1)
  mesh.visible=false
  mesh.renderOrder=5
  return mesh
}

// 上向きの光束は実測した太さで開く。点光源は lagoon.js のまま。
const vertex=`
 uniform float pixelHeight;
 attribute vec3 origin,tip,tint;
 attribute float width,run;
 varying vec3 point,base,axis,flux;
 varying float lengthM,spread,zoom,measured;
 void main(){
   vec3 end=tip-origin;
   // 上向きの筋の観測終端より先は細い光を減衰させる。水面上の投影は従来どおり。
   measured=run<0.?run:length(end);
   float scale=1.+max(0.,run);
   end*=scale;
   lengthM=length(end);
   vec3 d=end/lengthM;
   vec3 a=normalize(cross(d,d.x==0.&&d.z==0.?vec3(1.,0.,0.):vec3(0.,1.,0.)));
   vec3 b=cross(d,a);
   float k=position.z;
   // 画素未満になる始端でも、補正後の断面を立体の側面で切らない。
   float depth=max(0.,-(modelViewMatrix*vec4(origin+k*end,1.)).z);
   float pixel=2.*depth/(pixelHeight*projectionMatrix[1][1]);
   float rad=max(mix(.092,max(width*scale*2.65,.19),k),1.55*pixel);
   vec3 q=origin+k*end+rad*(a*position.x+b*position.y);
   point=(modelViewMatrix*vec4(q,1.)).xyz;
   base=(modelViewMatrix*vec4(origin,1.)).xyz;
   axis=mat3(modelViewMatrix)*d;
   flux=tint;
   spread=width*scale;
   zoom=projectionMatrix[1][1];
   gl_Position=projectionMatrix*vec4(point,1.);
 }`
const fragment=`
 varying vec3 point,base,axis,flux;
 varying float lengthM,spread,zoom,measured;
 uniform float pixelHeight;
 uniform bool blueEnd,fanCue;
 void main(){
   vec3 d=normalize(point);
   float c=dot(axis,d);
   vec3 normal=axis-c*d;
   float denom=max(.000001,dot(normal,normal));
   float h=mix(.5*lengthM,-dot(base,normal)/denom,smoothstep(.000001,.0001,denom));
   float depth=dot(base,d)+h*c;
   if(h<=0.||h>=lengthM||depth<=0.)discard;
   vec3 delta=depth*d-base-axis*h;
   float k=h/lengthM;
   float r=mix(.029,spread,k);
   float w=max(r,.94*max(.0,-(base+axis*h).z)/(pixelHeight*zoom));
   float side=dot(delta,delta)/(w*w);
   float scatter=exp(-.693*side)+.095*exp(-.245*side);
   float phase=.54+.46*pow(max(0.,-c),4.);
   float profile=smoothstep(.18,1.18,h)*(1.-smoothstep(.74,1.,k));
   if(measured<0.){
     // 序章の交差は中央を越えて急減。頭上へ向く光は空気中でより長く残る。
     if(measured< -1.5)profile*=(.034+2.8*exp(-.044*h))*(1.-smoothstep(.46,.84,k));
     else profile*=(.115+.94*exp(-h*.047));
   }else if(lengthM>measured+.01){
     profile*=exp(-max(0.,h-measured*.54)/max(7.,.54*measured));
   }
   if(fanCue)profile*=.384+.639*exp(-91.*(k-.77)*(k-.77));
   // 正面の青成分の中央値。水煙に届いた先の明部は mist.js に任せる。
   if(blueEnd){
     float nearLamp=.19*(1.-smoothstep(.08,.23,k))*smoothstep(.04,.10,k);
     float tail=.13*smoothstep(.42,.70,k)+.35*smoothstep(.70,.91,k);
     profile=(nearLamp+tail)*(1.-smoothstep(.89,.98,k));
   }
   float gain=min(3.25,inversesqrt(denom))*phase*profile*scatter*r/w;
   gl_FragColor=vec4(flux*gain*.36,1.);
 }`
function uplights(n,pixelHeight,mobile){
  const geo=new T.InstancedBufferGeometry()
  const v=[],sides=mobile?8:12
  const ring=(i,h)=>[Math.cos(i*Math.PI*2/sides),Math.sin(i*Math.PI*2/sides),h]
  for(let i=0;i<sides;i++){
    v.push(...ring(i,0),...ring(i+1,0),...ring(i,1),...ring(i+1,0),...ring(i+1,1),...ring(i,1),
      0,0,0,...ring(i+1,0),...ring(i,0),0,0,1,...ring(i,1),...ring(i+1,1))
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  for(const name of ['origin','tip','tint','width','run']){
    const size=name==='width'||name==='run'?1:3
    geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(n*size),size).setUsage(T.DynamicDrawUsage))
  }
  const m=new T.Mesh(geo,new T.ShaderMaterial({...common,side:T.BackSide,uniforms:{pixelHeight,blueEnd:{value:false},fanCue:{value:false}},vertexShader:vertex,fragmentShader:fragment}))
  m.renderOrder=5
  m.frustumCulled=false
  m.visible=false
  return m
}
export async function shafts(stage,light,pixelHeight,mobile){
  const [lighting,colors,rapid,extra]=await Promise.all([unpack('lagoon-shafts'),unpack('sweep-runs'),unpack('rapid-beams'),unpack('cross-beams')])
  const {first,rows,size,values,tint,tracks}=decode(lighting)
  // 暗い外縁の細い筋だけ、量子化で消えたコントラストを戻す。測光値0には触れない。
  for(let j=0;j<2;j++)for(let i=30;i<155;i++){
    const k=j*rows+i
    const weight=Math.min(1,(i-30)/4,(155-i)/10)
    for(let n=0;n<size;n++){
      const p=k*size+n,v=values[p]/255
      values[p]=Math.round(255*(v+weight*.39*(Math.sqrt(v)-v)))
    }
  }
  const inner=crossingChart(values,first,rows,size)
  const chart=new T.DataTexture(inner.all,size,inner.count,T.RedFormat)
  chart.minFilter=chart.magFilter=T.LinearFilter
  chart.unpackAlignment=1
  chart.needsUpdate=true
  const group=new T.Group(),[x,z]=floorPlan(0,0)
  group.position.set(x,waterY,z)
  group.rotation.y=-angle
  group.name='水上舞台・水際と上空の光線'
  const pair=[bank(1,chart,mobile),bank(-1,chart,mobile)]
  // 鏡像を含む測光だった白い扇。鏡像カメラに同じ直射をもう一度入れない。
  const reflected=pair.map(mesh=>{
    const direct=new T.Vector3()
    const z=mesh.position.x<0?bankV(mesh.position.x,55.3):55.3
    // 右の白線の起点のみ再測定した右列へ。左と前列機器側の終点は維持。
    mesh.userData.sourceDepth=z
    mesh.onBeforeRender=(_renderer,_scene,camera)=>{
      const color=mesh.material.uniforms.hue.value
      color.copy(direct)
      if(camera.position.y<waterY)color.multiplyScalar(mesh.userData.reflectionGain)
    }
    return direct
  })
  const high=uplights(tracks.length+39,pixelHeight,mobile)
  group.add(...pair,high)
  const sweep=waterSweep(colors,group,bank,mobile)
  const flash=rapidBeams(group,pixelHeight,rapid,mobile)
  const crossing=crossBeams(group,pixelHeight,extra,mobile,beamVolume)
  stage.add(group)
  const attrs=high.geometry.attributes,vec=new Float32Array(7)
  let last=NaN
  function update(t){
    if(t===last)return
    last=t
    sweep(t)
    flash(t)
    const step=t*5
    // 公式映像の編集点でカメラの時刻が約1秒飛ぶ。両側の観測をつながない。
    const q=(step>4399&&step<4400?4399:step)-first
    for(let i=0;i<2;i++){
      const mesh=pair[i]
      mesh.visible=q>=0&&q<=rows-1
      if(!mesh.visible)continue
      const y=rows*i+q,k=Math.min(rows*(i+1)-2,Math.floor(y)),f=y-k
      const u=mesh.material.uniforms
      const read=j=>tint[k*12+j]*(1-f)+tint[k*12+12+j]*f
      u.row.value=inner.index(t,i,y)
      u.hue.value.set(read(0),read(1),read(2)).multiplyScalar(1/255)
      u.rise.value.set(read(4),read(5),read(6),read(7)).multiplyScalar(1/255)
      u.fade.value.set(read(8),read(9),read(10),read(11)).multiplyScalar(1/255)
      let cover=0
      for(let j=280;j<size;j++){
        const h=k*size+j
        cover+=Math.min(1,(values[h]*(1-f)+values[h+size]*f)/95)
      }
      const fill=Math.max(0,Math.min(1,(cover-52)/92))
      // 白の細線は、正面の投影断面に対して光源の直近だけ明るくなりすぎる。
      // 水際の既測の山と谷、左右差を保持したまま手前までの散乱を戻す。
      const white=Math.min(read(0),read(1),read(2))/255
      const thin=Math.max(0,Math.min(1,(t-768.6)*2,(794-t)*.5,(white-.76)*6))*(1-fill)
      if(thin>0){
        u.hue.value.multiplyScalar(1+thin*(i===0?.13:.51))
        u.hue.value.x*=1-.11*thin
        u.hue.value.y*=1+.04*thin
        u.rise.value.x*=1-.19*thin
        u.rise.value.z*=1+.13*thin
        u.rise.value.w*=1+.07*thin
        u.fade.value.multiplyScalar(1+.12*thin)
      }
      const spread=Math.max(0,Math.min(1,(t-792)*.5,(926.4-t)*.5,(white-.8)*7))*fill
      if(spread>0){
        u.hue.value.multiplyScalar(1+spread*(i===0?.16:.22))
        u.rise.value.w*=1+.28*spread
        u.fade.value.multiplyScalar(1+.35*spread)
      }
      const shift=(mesh.userData.sourceDepth-55.3)*Math.max(0,Math.min(1,(t-768.6)*2,(794-t)*.5))
      mesh.position.z=55.3+shift
      mesh.scale.z=-(1+shift/89.1)
      reflected[i].copy(u.hue.value)
      mesh.userData.reflectionGain=1-.68*thin-.32*spread
      u.fill.value=fill
      u.thickness.value=Math.min(.056,Math.max(.025,read(3)/271))*(.74+fill*.55+thin*.04+spread*.2)
    }
    let count=fanBurst(beamClock(t),attrs,rapidFan)
    high.material.uniforms.fanCue.value=count>0
    for(let j=0;j<count;j++)attrs.origin.setZ(j,bankV(attrs.origin.getX(j),attrs.origin.getZ(j)))
    for(const track of tracks){
      const {samples,start,origin}=track
      const s=step-start
      if(s<0||s>track.count-1)continue
      // 1:44〜1:49は同じ中央灯を正面からも追跡した。二重加算せず奥行きの観測値だけ使う。
      if(t>=104.2&&t<=109.8&&origin[1]===.54&&origin[2]===59.2)continue
      const k=Math.min(track.count-2,Math.floor(s)),u=s-k
      for(let j=0;j<7;j++)vec[j]=samples[7*k+j]*(1-u)+samples[7*k+7+j]*u
      // 中央の両端は rear-rays の長い同一光軸と重なる。旧測定を同時加算しない。
      if(step>4685&&step<4731&&origin[1]===.54&&Math.abs(origin[0])===3.92){
        const weight=Math.max(0,4686-step,step-4730)
        if(!weight)continue
        for(let j=4;j<7;j++)vec[j]*=weight
      }
      attrs.origin.setXYZ(count,origin[0],origin[1],bankV(origin[0],origin[2]))
      attrs.tip.setXYZ(count,vec[0],vec[1],vec[2])
      attrs.width.setX(count,vec[3])
      attrs.tint.setXYZ(count,vec[4],vec[5],vec[6])
      count++
    }
    const begin=count
    const opening=openingBeams(t,attrs,count,tracks)
    count=opening??measuredBeams(step,attrs,count)
    attrs.run.array.fill(0,0,opening===null?count:begin)
    if(opening===null)for(let i=begin;i<count;i++){
      const h=attrs.tip.getY(i)-attrs.origin.getY(i)
      const u=attrs.tip.getX(i)-attrs.origin.getX(i)
      if(h>2.8)attrs.run.setX(i,Math.min(3.2,37/Math.hypot(u,h)))
    }
    attrs.run.needsUpdate=true
    count=crossing(t,attrs,count)
    pairAxes(t,attrs,count)
    count=lowCrossings(t,attrs,count)
    count=bankGlints(t,attrs,count)
    high.visible=count>0
    if(count){
      high.material.uniforms.blueEnd.value=t>=1315.8
      high.geometry.instanceCount=count
      attrs.origin.needsUpdate=attrs.tip.needsUpdate=attrs.width.needsUpdate=attrs.tint.needsUpdate=true
    }
  }
  return {update}
}
