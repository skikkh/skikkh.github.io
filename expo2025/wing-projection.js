// 客席左が舞台 u 正、右が負。既設の側幕の面と水滴だけが同じ測光を受ける。
import * as T from './lib/three.module.min.js'
import {readArcs,arcReceiver} from './wing-arcs.js'
import {receiverLayers} from './wing-layers.js'
import {unpack} from './data.js'
import {sideScreens,angle,waterY,floorPlan} from './basin-layout.js'

const width=230,height=115,count=6941
const reserved=t=>t>=1013.25&&t<=1035.625
export function decodeWings(buffer){
  const data=new DataView(buffer),rows=new Map()
  const u32=i=>data.getUint32(i,true),u16=i=>data.getUint16(i,true)
  if(buffer.byteLength<12||u32(0)!==0x334c5057||u32(8)!==count||u32(4)>count)throw Error('左右水幕の測定形式')
  let p=12,last=-1
  for(let n=u32(4);n>0;n--){
    const tick=u16(p),left=u16(p+2),right=u16(p+4),has=data.getUint8(p+6)
    p+=7
    if(tick<=last||tick>=count||reserved(tick/5)||has>1||(!left&&!right&&!has))throw Error('左右水幕の観測時刻')
    last=tick
    let globe=null
    if(has){
      globe=new Float32Array(78)
      for(let i=0;i<78;i++,p+=4)globe[i]=data.getFloat32(p,true)
      if(!globe.every(Number.isFinite)||globe[2]<=0||globe[3]<=0||globe[5]<=0||globe[5]>1)throw Error('球の測光')
    }
    const row=[left,right].map((length,j)=>{
      const lines=new Uint8Array(buffer,p,length*7)
      p+=lines.length
      for(let k=0;k<lines.length;k+=7){
        if(lines[k]>=width||lines[k+1]>=height*2||!lines[k+3])throw Error('水幕の線の測定範囲')
      }
      return {lines,globe:j===0?globe:null}
    })
    rows.set(tick,row)
  }
  if(p!==buffer.byteLength)throw Error('左右の水幕の測定末尾')
  return rows
}

// 発光の節点を接線方向に接続する。太さは各点の法線断面から復元し、交差部で総和しない。
export function traceWings(lines,out){
  out.fill(0)
  if(!lines)return
  for(let p=0;p<lines.length;p+=7){
    const x=lines[p],y=.5*lines[p+1],theta=lines[p+2]*Math.PI/255-Math.PI*.5
    const dx=Math.cos(theta),dy=Math.sin(theta),sigma=lines[p+3]/70
    const span=Math.ceil(2.6*Math.max(1.32,sigma)),width2=.5/(sigma*sigma)
    const y0=Math.max(0,Math.floor(y)-span),y1=Math.min(height-1,Math.ceil(y)+span)
    const x0=Math.max(0,x-span),x1=Math.min(width-1,x+span)
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const across=(i-x)*dx+(j-y)*dy,along=(j-y)*dx-(i-x)*dy
      const d=across*across*width2+along*along*.287
      if(d>4.1)continue
      const strength=Math.exp(-d),k=4*(j*width+i)
      for(let c=0;c<3;c++)out[k+c]=Math.max(out[k+c],Math.round(lines[p+4+c]*strength))
    }
  }
}

// 窓の代表点 u,h,v。点群の壁面と施工写真から推定した有効光源で、個々のレンズ位置は未確定。
export const wingWindows=[[75.271,2.580,59.930],[-73.147,2.730,55.369]]
const optics=`
uniform sampler2D wingA,wingB;
uniform vec3 wingWeights;
uniform vec4 wingDisk;
uniform vec2 wingAxis;
uniform vec3 wingColor[16];
uniform vec4 wingSpots[12];
uniform vec4 wingStyle;
uniform vec3 wingEmitter,wingCenter;
uniform vec2 wingTurn;
uniform vec3 wingBank;
vec4 wingHit=vec4(0.);
// 光源から水滴を通る半直線と、測光の基準面 z=k*x*x の手前の交点を求める。
// d は規格化しない。Q=P+t*d なので光源からの距離比は 1+t となる。
vec4 wingRay(vec3 P,vec3 N,float tau){
  const float k=1.7/(23.*23.);
  vec3 d=P-wingEmitter;
  float f=P.z-k*P.x*P.x;
  float b=2.*k*P.x*d.x-d.z;
  float t=2.*f/(b+sqrt(max(0.,b*b+4.*k*d.x*d.x*f)));
  vec2 q=P.xy+t*d.xy;
  vec3 toward=normalize(-d);
  float gain=(1.+t)*(1.+t);
  WING_INCIDENCE
  // 視点・鏡像の方向は滴ごとに舞台座標へ戻す。散乱の強さは既存の前後係数。
  vec3 v=cameraPosition-wingCenter;
  v.xz=mat2(wingTurn.x,-wingTurn.y,wingTurn.y,wingTurn.x)*v.xz;
  float back=smoothstep(-.24,.79,dot(toward,normalize(v-P)));
  return vec4(q,gain,back);
}
vec3 wingLight(vec2 p,vec3 base){
  if(wingWeights.x+wingWeights.y==0.){
    // 白青の掃引が側幕の測光にも写り込む。専用の投影のない間だけ白い重複を抑える。
    float sweep=smoothstep(529.6,529.8,time)*(1.-smoothstep(530.4,530.6,time));
    float white=smoothstep(.008,.12,min(base.r,min(base.g,base.b)));
    if(sweep*white<=0.)return base;
    // 後方の白の散乱は対岸の列、受光部、視点がほぼ一直線にあるときに強い。
    vec3 v=cameraPosition-wingCenter;
    v.xz=mat2(wingTurn.x,-wingTurn.y,wingTurn.y,wingTurn.x)*v.xz;
    vec3 hit=vec3(p,1.7*p.x*p.x/(23.*23.));
    float forward=dot(normalize(hit-wingBank),normalize(v-hit));
    return base*(1.-white*sweep*mix(.96,.37,smoothstep(.945,.988,forward)));
  }
  bool ray=wingEmitter.z>0.;
  if(ray)p=wingHit.xy;
  vec2 st=p/vec2(46.,23.)+vec2(.5,0.);
  vec2 fine=(p-vec2(0.,1.))/vec2(20.7,10.35)+vec2(.5,0.);
  float inside=float(all(greaterThanEqual(fine,vec2(0.)))&&all(lessThanEqual(fine,vec2(1.))));
  vec3 a=texture2D(wingA,mix(st,fine,wingStyle.x)).rgb*mix(1.,inside,wingStyle.x);
  vec3 b=texture2D(wingB,mix(st,fine,wingStyle.w)).rgb*mix(1.,inside,wingStyle.w);
  vec3 ridge=mix(a,b,wingWeights.z);
  float green=smoothstep(.04,.29,ridge.g-max(ridge.r,ridge.b));
  vec3 light=(1.06+.42*green+.27*wingStyle.y)*pow(ridge,vec3(1.32));
  float replace=wingWeights.x*(.81-.32*wingStyle.y-.45*wingStyle.z);
  if(wingWeights.y>0.){
    // 濡れた幕の局所座標で投影楕円を評価。海陸や雲の輪郭は推測しない。
    vec2 d=p-wingDisk.xy;
    vec2 uv=vec2(dot(d,wingAxis),dot(d,vec2(-wingAxis.y,wingAxis.x)))/wingDisk.zw;
    float r2=dot(uv,uv);
    vec2 q=uv*uv;
    vec3 color=wingColor[0]+uv.x*wingColor[1]+uv.y*wingColor[2]+uv.x*uv.y*wingColor[3]
      +uv.x*uv.x*wingColor[4]+uv.y*uv.y*wingColor[5]
      +q.x*(uv.x*wingColor[6]+uv.y*wingColor[7])+q.y*(uv.x*wingColor[8]+uv.y*wingColor[9])
      +q.x*q.x*wingColor[10]+q.x*uv.x*uv.y*wingColor[11]+q.x*q.y*wingColor[12]
      +q.y*uv.x*uv.y*wingColor[13]+q.y*q.y*wingColor[14]+wingColor[15]*exp(-43.48*(r2-.91)*(r2-.91));
    for(int j=0;j<12;j++){
      vec4 spot=wingSpots[j];
      vec2 offset=uv-spot.xy;
      color+=spot.w*exp(-dot(offset,offset)*spot.z);
    }
    float disk=1.-smoothstep(.85,1.13,r2);
    light+=1.02*pow(clamp(color,0.,1.),vec3(1.52))*disk*wingWeights.y;
    replace=max(replace,.94*wingWeights.y);
  }
  float spray=mix(1.,WING_GAIN,clamp(wingWeights.x+wingWeights.y,0.,1.));
  return max((1.-replace)*base,light*(ray?wingHit.z:1.)*mix(1.,.24,ray?wingHit.w:rearScatter()))*spray;
}
`
function layer(right,arcs){
  const drawArcs=arcReceiver(arcs,right)
  const layers=receiverLayers(right)
  const texture=()=>{
    const t=new T.DataTexture(new Uint8Array(4*width*height),width,height,T.RGBAFormat)
    t.minFilter=t.magFilter=T.LinearFilter
    t.needsUpdate=true
    return t
  }
  const frames=[texture(),texture()],stamp=[-1,-1]
  const weights=new T.Vector3(),disk=new T.Vector4(),axis=new T.Vector2(),color=new Float32Array(48)
  const spots=new Float32Array(48)
  const [u0,v0]=sideScreens[right?0:1],[x,z]=floorPlan(u0,v0)
  const source=new T.Vector3(...wingWindows[right?1:0]).sub(new T.Vector3(u0,.06,v0))
  const u={wingEmitter:{value:new T.Vector3()},wingCenter:{value:new T.Vector3(x,waterY+.06,z)},
    wingBank:{value:new T.Vector3((right?-71.5:71.5)-u0,.48,(right?50.7:52.7)-v0)},
    wingTurn:{value:new T.Vector2(Math.cos(angle),Math.sin(angle))},wingStyle:{value:new T.Vector4()},wingSpots:{value:spots},wingA:{value:frames[0]},wingB:{value:frames[1]},wingWeights:{value:weights},
    wingDisk:{value:disk},wingAxis:{value:axis},wingColor:{value:color}}
  function read(i,lines){
    const k=i&1
    if(i!==stamp[k]){
      traceWings(lines,frames[k].image.data)
      frames[k].needsUpdate=true
      stamp[k]=i
    }
    return layers(i,frames[k])
  }
  function sample(i,f,a,b,ms){
    const fade=!a&&!b&&drawArcs(ms,frames[0].image.data)
    if(fade){
      // 専用測定のない2秒間だけ。既存の左右の幕と滴が同じ光を受ける。
      stamp[0]=-1
      frames[0].needsUpdate=true
      u.wingA.value=u.wingB.value=frames[0]
      u.wingEmitter.value.set(0,0,0)
      // 既存の受光と弧の大きい側を使い、無関係な背景は減光しない。
      u.wingStyle.value.set(0,0,.81/.45,0)
      weights.set(fade,0,0)
      return
    }
    const wa=a?.lines.length?1-f:0,wb=b?.lines.length?f:0
    const l=a?.globe,r=b?.globe
    const weight=(l?l[5]*(1-f):0)+(r?r[5]*f:0)
    if(wa+wb>0||weight>0){
      u.wingA.value=read(i,a?.lines)
      u.wingB.value=read(i+1,b?.lines)
    }
    if(weight>0){
      const avg=j=>l&&r?l[j]+(r[j]-l[j])*f:(l||r)[j]
      disk.set(avg(0),avg(1),avg(2),avg(3))
      axis.set(Math.cos(avg(4)),Math.sin(avg(4)))
      for(let j=0;j<48;j++)color[j]=avg(j+6)
      for(let k=0;k<48;k++){
        const body=k<24?l:r
        spots[k]=body?body[54+k%24]*(k%4===3?(k<24?1-f:f):1):0
      }
    }
    const coil=right&&i>=957*5-1&&i<=972.4*5
    // 同じ窓で連続して明部を追えた球と巻き線のみ。低い筋には光源を割り当てない。
    if(weight>0||coil&&wa+wb>0)u.wingEmitter.value.copy(source)
    else u.wingEmitter.value.set(0,0,0)
    const fine=tick=>(coil||(tick>=721.8*5&&tick<=723.6*5))?1:0
    const broad=i>=598*5&&i<=604.2*5?1.44:(i>=718*5-1&&i<=733.8*5)||(i>=1219*5-1&&i<=1222*5)?1:0
    u.wingStyle.value.set(fine(i),coil?1:0,broad,fine(i+1))
    weights.set(wa+wb,weight,f)
  }
  return {u,sample}
}

// 既存の2面だけに組み込む。中央・上部と共有している測光データは書き換えない。
export async function wingProjection(basin,surface,raw,arcRaw){
  const [w,c]=await Promise.all([raw??unpack('wing-projection'),arcRaw??unpack('wing-arcs')])
  const rows=decodeWings(w),arcs=readArcs(c)
  const sides=[layer(false,arcs),layer(true,arcs)]
  const edits=[]
  for(const obj of basin.children){
    const m=obj.material,u=m?.uniforms
    if(!u?.tones)continue
    const j=u.tones===surface.wash[2]?0:u.tones===surface.wash[1]?1:-1
    if(j<0)continue
    const key=obj.isPoints?'vertexShader':'fragmentShader',src=m[key]
    const head='vec3 received(vec2 xy){',tail='return field*feather;'
    if(u.curtain.value!==0||u.extent.value.x!==46||u.extent.value.y!==23||
       src.split(head).length!==2||src.split(tail).length!==2||u.wingWeights)throw Error('左右水幕の受光部を確認')
    // 基準面で測った相対光量から、逆二乗と面の余弦の比だけを適用する。
    // 球状の滴の受光断面積は入射方向に依存しない。
    const incidence=obj.isPoints?'':`
      vec3 reference=normalize(vec3(-2.*k*q.x,0.,1.));
      float enter=max(0.,dot(toward,N)),nominal=max(1.e-5,dot(toward,reference));
      // 同じ面密度の薄い層で傾きに応じて変わる光路長。散乱に回る割合を基準面で割る。
      float passed=1.-exp(-tau/max(1.e-5,enter));
      float unit=1.-exp(-tau/nominal);
      gain*=enter*passed/(nominal*unit);`
    const body=optics.replace('WING_GAIN',obj.isPoints?'.17':'1.').replace('WING_INCIDENCE',incidence)
    let code=src.replace(head,body+head)
      .replace(tail,'return wingLight(xy,field)*feather;')
    if(obj.isPoints){
      const energy='energy=received(p.xy)'
      if(!src.includes(energy))throw Error('左右の水滴の受光位置を確認')
      code=code.replace(energy,'if(wingEmitter.z>0.)wingHit=wingRay(p,vec3(0.),0.);\n  '+energy)
    }else{
      // 実測線のある場合だけ、膜面の入射位置と散乱の範囲を分離する。
      const sample='vec3 irradiance=received(through);'
      if(!src.includes(sample)||!src.includes('light*=mix(1.,water*1.21,sheet);')||
         !src.includes('opacity=max(opacity,sheet*(1.-exp(-mass)));'))throw Error('左右の水幕の散乱処理を確認')
      code=code.replace(sample,`
        float sharpWing=clamp(wingWeights.x+wingWeights.y,0.,1.);
        depth=mix(depth,1.,.47*sharpWing);
        if(wingEmitter.z>0.){
          vec3 n=cross(dFdx(loc),dFdy(loc));
          n*=inversesqrt(max(1.e-18,dot(n,n)));
          wingHit=wingRay(loc,n.z<0.?-n:n,1.2*depth);
        }
        vec3 irradiance=received(mix(through,p,sharpWing*.89));`)
       .replace('opacity=max(opacity,sheet*(1.-exp(-mass)));','opacity=max(opacity,sheet*(1.-exp(-mass*(1.+1.75*wingWeights.y))));')
       .replace('light*=mix(1.,water*1.21,sheet);','light*=mix(1.,water*1.21,sheet*(1.-.79*sharpWing));')
    }
    edits.push({obj,m,key,code,j})
  }
  for(let j=0;j<2;j++)for(const points of [true,false]){
    if(edits.filter(e=>e.j===j&&!!e.obj.isPoints===points).length!==1)throw Error('左右の面と水滴を確認')
  }
  for(const {m,key,code,j}of edits){
    Object.assign(m.uniforms,sides[j].u)
    m[key]=code
    m.needsUpdate=true
  }
  let enabled=true
  function update(t){
    const pos=Math.min(count-1,Math.max(0,t*5)),i=Math.min(count-2,Math.floor(pos))
    const active=enabled&&Number.isFinite(t)&&t>=0&&t<=1388&&!reserved(t)
    const a=active?rows.get(i):null,b=active?rows.get(i+1):null
    for(let j=0;j<2;j++)sides[j].sample(i,active?pos-i:0,a?.[j],b?.[j],active?1000*t:0)
  }
  return {update,objects:edits.map(e=>e.obj),get enabled(){return enabled},set enabled(v){enabled=!!v}}
}
