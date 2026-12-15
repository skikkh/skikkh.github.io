import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'

// 木取り済みの steps 中の f5030。長手 +u は地上→屋上、幅 +v は上りを向いて右。
// 各軸は両側の壁と屋上デッキ端に合わせて補正済み。単位は m、rad。
const sites=[
  {x:190.920773,z:199.733012,a:.827123,first:0,n:3528,
    red:1.88,band:[.90,1.20,-1.35,1.5],start:.95,end:30.354,h:12.52635,w:2.30,guard:2.03,lane:.793,heel:8.96,crown:26.03,base:9.90,post:24.8,span:.99,comb:2.68,exit:27.25},
  {x:-265.412641,z:75.707113,a:2.857684,first:12838,n:2429,
    red:2.24,band:[.96,1.26,-1.47,1.3],start:0,end:30.613,h:12.571,w:2.21,guard:1.97,lane:.777,heel:8.9,crown:25.85,base:9.75,post:26.26,span:1,comb:3,exit:27.6},
  {x:265.157262,z:-78.182396,a:-.293090,first:15267,n:3308,
    red:1.42,start:.2,end:30.173,h:12.506,w:2.16,guard:1.97,lane:.832,heel:8.1,crown:25.22,base:9.9,post:23.26,span:1,comb:2.47,exit:27.05},
  {x:55.060289,z:-270.436303,a:-1.36318,first:38649,n:1466,
    start:0,end:30.634,h:11.626,w:1.43,guard:1.20,lane:0,heel:8.77,crown:25.7,base:9.75,post:24.94,span:.76,comb:2.65,exit:27.45},
  {x:-239.020074,z:-138.00884,a:-2.624277,first:43819,n:2432,
    red:2.07,band:[.94,1.22,-1.24,1.1],start:0,end:30.614,h:12.571,w:2.22,guard:1.97,lane:.777,heel:8.61,crown:25.79,base:9.9,post:26.135,span:.99,comb:2.86,exit:27.6}
]
const {sin,cos,PI}=Math, pitch=.4, speed=.5
for(const s of sites){s.c=cos(s.a);s.s=sin(s.a)}

// 点群の樹冠判定と重なっていた側板・支柱。隣接する実際の植え込みは除外しない。
const liftFootprints=[
  [194.83,207.46],[195.64,208.35],[198.61,204.74],[199.41,205.63],[196.54,209.35],
  [-282.64,78.18],[-273.43,80.33],[-274.83,80.74],[274.77,-78.82],
  [58.65,-280.89],[55.55,-279.97],[-248.48,-140.82]
]
export function liftRegistration(x,z){
  return liftFootprints.some(([a,b])=>Math.abs(x-a)<.022&&Math.abs(z-b)<.022)
}

// 内周手すりに取り付ける灯具は、乗降口にあたる柵の開口内には置かない。
export function overLiftLanding(x,z){
  return sites.some(b=>{
    const dx=x-b.x,dz=z-b.z,u=dx*b.c+dz*b.s
    return u>=b.end-.1&&u<=b.end+2.5&&Math.abs(dz*b.c-dx*b.s)<b.guard+.1
  })
}

// scenery.js の半径 307.88 m の柵だけに使う。p/q はその区間専用の Vector3。
export function fitEscalatorRail(p,q){
  for(const b of sites){
    const u=(p.x-b.x)*b.c+(p.z-b.z)*b.s
    if(u<b.end-.1||u>b.end+2.5)continue
    const v=(p.z-b.z)*b.c-(p.x-b.x)*b.s
    if(Math.abs(v)>b.guard+2)continue
    const w=(q.z-b.z)*b.c-(q.x-b.x)*b.s
    const a=Math.abs(v)<b.guard,d=Math.abs(w)<b.guard
    if(a&&d)return false
    if(a||d){
      const t=((a?Math.sign(w):Math.sign(v))*b.guard-v)/(w-v)
      const end=a?p.lerp(q,t):q.lerp(p,1-t)
      end.y=b.h+.01
    }
    return p.distanceToSquared(q)>.0016
  }
  return true
}

function removeOld(ring){
  const g=ring.find(m=>m.userData.group===101)?.geometry
  if(g?.index?.count!==138753)throw Error('timber 101 の昇降設備の範囲を再確認してください')
  const p=g.attributes.position,idx=g.index.array
  for(const b of sites){
    const first=3*b.first,end=first+3*b.n
    for(let i=first;i<end;i++){
      const dx=p.getX(idx[i])-b.x,dz=p.getZ(idx[i])-b.z
      const u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
      if(u<-.1||u>31.6||Math.abs(v)>2.5)throw Error('timber 101 の昇降設備が移動しています')
    }
  }
  // festival.js の switchShed も同じ配列の面番号を参照するので、詰め替えない。
  for(const b of sites)idx.fill(idx[3*b.first],3*b.first,3*(b.first+b.n))
  g.index.needsUpdate=true
}

// 踏段のピンを弧長で送り、水平区間→円弧→等勾配→円弧→水平区間をつなぐ。
function track(b){
  const a=PI/6,r=2.25,arc=r*a,rise=r*(1-cos(a))
  const run=(b.h-2*rise)/sin(a),reach=2*r*sin(a)+run*cos(a)
  const u0=(b.exit+b.comb-reach)*.5,u1=u0+reach,total=run+2*arc
  const top=total+b.exit-u1,low=b.comb-u0
  function point(d){
    if(d<=0)return [u0+d,0]
    if(d<arc)return [u0+r*sin(d/r),r*(1-cos(d/r))]
    if(d<arc+run)return [u0+r*sin(a)+(d-arc)*cos(a),rise+(d-arc)*sin(a)]
    if(d<total)return [u1-r*sin((total-d)/r),b.h-r*(1-cos((total-d)/r))]
    return [u1+d-total,b.h]
  }
  const lengths=[0]
  for(let i=1;i<=8;i++)lengths.push(arc*i/8)
  for(let i=0;i<=8;i++)lengths.push(arc+run+arc*i/8)
  return {point,top,low,lengths,profile:lengths.map(point)}
}

// 対象は5か所・9列。上から見て近い乗降板だけを歩行可能にする。
// 斜路に地上歩行の平面を延長せず、降りた後は元の地面・屋上の判定に戻す。
const directions=['南東','西南西','東北東','北','北西']
const toWorld=(b,u,v,y)=>[b.x+u*b.c-v*b.s,y,b.z+u*b.s+v*b.c]
const rides=sites.flatMap((b,id)=>{
  const rail=track(b)
  return (b.lane?[1,-1]:[1]).map(dir=>{
    const up=dir>0,lane=b.lane*dir,from=up?-2.74:b.end+2.78
    const h=up?0:b.h,mode=up?'walk':'roof'
    const p=toWorld(b,from,lane,h+1.67),t=toWorld(b,from+dir*8,lane,h+(up?2.37:-1.39))
    const code='lift-'+(id+1)+(up?'-up':'-down')
    const stop={code,mode,p,t,mark:p,fov:63,index:-1,zone:'大屋根リング '+directions[id],
      name:directions[id]+'エスカレーター'+(up?' 上り':' 下り'),alias:'えすかれーたー エスカレータ '+(up?'登る 昇る 屋上へ スカイウォーク':'降りる 下る 地上へ')}
    return {b,rail,dir,lane,mode,stop,id}
  })
})
export const liftStops=rides.map(r=>r.stop)

function site(x,z,roof){
  for(const b of sites){
    const dx=x-b.x,dz=z-b.z
    if(dx*dx+dz*dz>1400)continue
    const u=dx*b.c+dz*b.s
    if(roof?(u<b.exit-.09||u>b.end+2.48):(u<b.start-.29||u>b.comb+.09))continue
    const v=dz*b.c-dx*b.s
    if(Math.abs(v)>b.guard)continue
    if(roof?u<b.exit+1.19:u>b.comb-1.19){
      if(Math.abs(Math.abs(v)-b.lane)>.354)continue
    }else if(Math.abs(v)>b.guard-.23)continue
    return b
  }
}
export function boardingHeight(x,z,roof){
  const b=site(x,z,roof)
  if(b)return roof?b.h+.013:.013
}

export function onLanding(pos){
  const roof=pos.mode==='roof'
  if(!roof&&pos.mode!=='walk')return
  const {x,z}=pos.base
  for(const ride of rides){
    if(pos.mode!==ride.mode)continue
    const {b,lane,dir}=ride,dx=x-b.x,dz=z-b.z
    if(dx*dx+dz*dz>1400)continue
    const u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
    const left=dir*((roof?b.exit:b.comb)-u)
    if(left<-.08||left>7.9||Math.abs(v-lane)>(left<1.52?.38:2.74))continue
    if(left<3.6&&Math.abs(v)>b.guard-.16)continue
    if(Math.abs(Math.atan2(Math.sin(pos.yaw-b.a-dir*PI/2),Math.cos(pos.yaw-b.a-dir*PI/2)))>1.45)continue
    return ride
  }
}

const frac=(x,lo,hi)=>Math.min(1,Math.max(0,(x-lo)/(hi-lo)))
const ease=k=>k*k*(3-2*k)
export function journey(ride,eye,time){
  const {b,dir,lane,rail,id,stop}=ride
  const up=dir===1,H=1.67
  const entry=up?rail.low:rail.top-pitch,exit=up?rail.top-pitch:rail.low
  const u0=(eye.x-b.x)*b.c+(eye.z-b.z)*b.s,v0=(eye.z-b.z)*b.c-(eye.x-b.x)*b.s
  const uEnter=(up?b.comb:b.exit)+dir*pitch*.5
  const uLeave=(up?b.exit:b.comb)-dir*pitch*.5
  const end=up?b.end+2.81:-2.12
  const walk=Math.max(.68,Math.hypot(u0-uEnter,v0-lane)/1.34)
  // 同じ時刻に描画される踏段を1つ特定。櫛歯の下から現れるタイミングに乗せる。
  const phase=T.MathUtils.euclideanModulo(dir*(entry-rail.low)-speed*(time+walk),pitch)
  const begin=time+walk+phase/speed
  const finish=begin+Math.abs(exit-entry)/speed
  const duration=Math.abs(end-uLeave)/1.27
  const done=finish+duration
  const slope=up?.28:-.515
  const yaw=b.a+dir*PI/2
  const h=up?b.h:0
  const landing={mode:up?'roof':'walk',zone:stop.zone,name:up?'スカイウォーク':'リンググラウンドウォーク',index:-1,
    p:toWorld(b,end,lane,h+H),t:toWorld(b,end+dir*5,lane,h+H),fov:62,mark:toWorld(b,end,lane,h)}
  function point(now){
    let u,y,v=lane
    if(now<begin){
      const k=frac(now,time,begin)
      u=T.MathUtils.lerp(u0,uEnter,k*k*(2-k))
      v=T.MathUtils.lerp(v0,lane,ease(Math.min(1,k*1.82)))
      y=T.MathUtils.lerp(eye.y-H,(up?0:b.h)+.006,k)
    }else if(now<=finish){
      const d=entry+dir*(now-begin)*speed
      const a=rail.point(d),c=rail.point(d+pitch)
      u=(a[0]+c[0])*.5
      y=a[1]+.006
    }else{
      const k=frac(now,finish,done)
      u=T.MathUtils.lerp(uLeave,end,.37*k+.63*k*k*(2-k))
      y=h+.006*(1-k)
    }
    const tilt=slope*ease(frac(now,begin-1,begin+3))*(1-ease(frac(now,finish-4,finish+1)))
    return {p:toWorld(b,u,v,y+H),tilt}
  }
  return {begin,finish,done,yaw,point,landing,id}
}
const aluminum=0xc0c5c9,bright=0xd3d7d8,edge=0x788188,graphite=0x45494f,black=0x202328
// 頂点の U.x は仕上げ、U.y はベルトの弧長または踏面の幅座標。
function finish(light,glass){
  const material=new T.ShaderMaterial({
    uniforms:light.uniforms,vertexColors:true,side:T.DoubleSide,
    transparent:glass,depthWrite:!glass,vertexShader:vert,fragmentShader:varying+air+shade+`
    uniform float captureFloor;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 v=normalize(cameraPosition-P);
      vec3 n=normalize(toolNormal);
      if(dot(n,v)<0.)n=-n;
      float grazing=pow(1.-sat(dot(n,v)),4.);
      float dark=max(night,after);
      vec3 ray=reflect(-v,n);
      vec3 env=atmosphere(ray)*mix(.47,1.,smoothstep(-.38,.35,ray.y));
      `+(glass?`
      vec3 pane=mix(col*mix(.89,.23,dark),env,.41+.55*grazing);
      gl_FragColor=vec4(haze(pane,P),.14+.45*grazing);
      `:`
      float sunlit=lightAt(P,n)*sat(dot(n,sun));
      vec3 lit=vec3(.64,.67,.705)+.10*n.y+sunlit*vec3(.39,.372,.33);
      lit=mix(lit,vec3(.22,.207,.188)+.045*n.y,dark);
      vec3 color=col*lit;
      float spec=pow(sat(dot(ray,sun)),56.)*sunlit*(1.-dark);
      vec3 white=vec3(1.,.94,.8);
      if(U.x<.5){
        color+=env*(.042+.14*grazing)+spec*.38;
      }else if(U.x<1.5){
        color+=env*(.115+.31*grazing)+spec*.58+white*dark*.077;
      }else if(U.x<2.5){
        color=white*(1.18+dark*1.04);
      }else if(U.x<4.5){
        float s=U.y-${speed.toFixed(2)}*time*(U.x<3.5?1.:-1.);
        // 移動手すりの表面の微細な粗さのみを長手方向に送る。
        float grain=sin(176.*s)*cos(97.*s)*.014*(1.-smoothstep(.004,.028,fwidth(s)));
        color+=env*(.053+.25*grazing+grain)+spec*.24;
      }else if(U.x>6.5){
        float lightBand=exp(-21.*abs(U.y-.193));
        color+=env*(.096+.33*grazing)+white*(.22+.76*dark)*lightBand;
      }else if(U.x>5.5){
        color=vec3(.02,1.,.52);
      }else{
        float side=exp(-10.*(.5-abs(U.y)));
        vec3 avg=U.x>5.25?vec3(.965,.671,.133):U.x>5.15?vec3(.288,.284,.271):vec3(.404,.404,.392);
        float b=smoothstep(1.1,3.04,distance(cameraPosition,P));
        vec3 tone=mix(col,avg,b);
        color=tone*(mix(lit,vec3(.74-.50*dark),b*.44)+white*(.12+.86*dark)*(.29+side))+env*.035+spec*.14;
      }
      gl_FragColor=vec4(haze(color,P),1.);
      `)+`}`
  })
  if(glass){material.forceSinglePass=true;material.allowOverride=false}
  return material
}

// 静止部分は基ごとに不透明とガラスをまとめる。両面の色は同じ。
function batch(){
  const xyz=[],rgb=[],uv=[],indices=[]
  function face(a,b,c,d,color,kind=0,t=0,end=t){
    const k=xyz.length/3
    for(const p of c===d?[a,b,c]:[a,b,c,d]){
      xyz.push(...p)
      rgb.push((color>>16)/255,((color>>8)&255)/255,(color&255)/255)
      uv.push(kind,kind>=5&&kind<6?p[2]:kind===7?(p===a||p===b?t:end):(p===a||p===d?t:end))
    }
    indices.push(k,k+1,k+2)
    if(c!==d)indices.push(k,k+2,k+3)
  }
  function solid(x,y,z,X,Y,Z,color,kind=0){
    const a=[x,y,z],b=[X,y,z],c=[X,y,Z],d=[x,y,Z]
    const e=[x,Y,z],f=[X,Y,z],g=[X,Y,Z],h=[x,Y,Z]
    face(a,b,c,d,color,kind)
    face(h,g,f,e,color,kind)
    face(a,e,f,b,color,kind)
    face(b,f,g,c,color,kind)
    face(c,g,h,d,color,kind)
    face(d,h,e,a,color,kind)
  }
  function strip(path,z,Z,h,H,color,kind=0){
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[X,Y]=path[j]
      face([x,y+h,z],[X,Y+h,z],[X,Y+H,Z],[x,y+H,Z],color,kind,h,H)
    }
  }
  function pipe(x,z,r,y,Y,color){
    const n=24
    for(let j=0;j<n;j++){
      const a=2*PI*j/n,b=2*PI*(j+1)/n
      const u=x+r*cos(a),v=z+r*sin(a),U=x+r*cos(b),V=z+r*sin(b)
      face([u,y,v],[U,y,V],[U,Y,V],[u,Y,v],color)
    }
  }
  function geometry(){
    const g=new T.BufferGeometry()
    for(const [name,data,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }
  return {face,solid,strip,pipe,geometry}
}

function casing(b,rail,body,glass,detail){
  const {start,end,h,w,guard,span,post}=b
  const {face,solid,strip,pipe}=body
  const path=[[start,0],...rail.profile,[end,h]]
  const sill=[[start,.002],[start+.29,.014],...rail.profile.map(([x,y])=>[x,y+.014]),[end-.29,h+.014],[end,h+.001]]
  function level(u){
    const j=path.findIndex(p=>p[0]>=u)
    if(j<=0)return j===0?0:h
    const [x,y]=path[j-1],[X,Y]=path[j]
    return y+(Y-y)*(u-x)/(X-x)
  }
  const {heel,crown}=b,soffit=u=>b.base*T.MathUtils.clamp((u-heel)/(crown-heel),0,1)
  const base=[[start,0],[heel,0],[crown,soffit(crown)],[end,soffit(end)]]
  strip(base.slice(1),-w,w,0,0,edge)
  const joints=[start,heel,crown,end,...rail.profile.map(p=>p[0])].sort((a,b)=>a-b)
  const fields=Math.round((end-start)/.59)
  for(const sign of [-1,1]){
    const z=sign*w,v=sign*guard
    for(let j=1;j<joints.length;j++){
      const x=joints[j-1],X=joints[j]
      face([x,soffit(x),z],[X,soffit(X),z],[X,level(X)+.46,z],[x,level(x)+.46,z],aluminum)
    }
    strip(base,z+.003*sign,z+.003*sign,0,.08,graphite)
    for(let j=1;j<fields;j++){
      const x=start+j*(end-start)/fields,t=z+sign*.002
      detail.face([x,soffit(x)+.08,t],[x+.012,soffit(x+.012)+.08,t],
                  [x+.012,level(x+.012)+.46,t],[x,level(x)+.46,t],0x979ea3)
    }
    strip(path,z,v-sign*.08,.46,.46,bright,1)
    strip(path,v-sign*.08,v-sign*.08,.46,0,aluminum)
    strip(sill,v-sign*.08,sign*(b.lane+.502),0,0,edge)
    // 側壁の上に独立したガラス柵。上端は内周柵への取り合いまで延長。
    const side=b.x*b.c+b.z*b.s,cross=b.z*b.c-b.x*b.s+v
    const stop=Math.sqrt(307.88**2-cross**2)-side
    const cap=[...path,[stop,h]]
    glass.strip(cap,v,v,.46,1.155,0xb9d1d2)
    strip(cap,v-sign*.024,v+sign*.024,1.155,1.155,graphite)
    strip(cap,v-sign*.024,v-sign*.024,1.126,1.155,graphite)
    strip(cap,v+sign*.024,v+sign*.024,1.126,1.155,graphite)
    strip(cap,v-sign*.026,v+sign*.026,.48,.48,graphite)
    strip(cap,v,v,.44,.48,graphite)
    solid(end,h-.024,v-.04,stop,h+.46,v+.04,aluminum)
    const bays=Math.round((stop-start)/1.65)
    for(let j=0;j<=bays;j++){
      const u=start+(stop-start)*j/bays,y=level(u)
      solid(u-.011,y+.448,v-.018,u+.011,y+1.15,v+.018,edge)
    }
    solid(start,0,sign*(guard-.08),start+.035,.46,z,aluminum)
    solid(end-.025,b.base,sign*(guard-.08),end,h+.46,z,aluminum)
    const c=sign*span
    pipe(post,c,.197,0,soffit(post)-.11,graphite)
    for(const y of [4,4.31,soffit(post)-.5]){
      pipe(post,c,.213,y,y+.03,black)
      pipe(post,c,.209,y+.03,y+.116,graphite)
    }
  }
  solid(post-.123,4.05,-span,post+.123,4.37,span,graphite)
  const low=soffit(post-.34)
  solid(post-.34,low-.23,-span-.29,post+.34,low,span+.29,graphite)
  for(const sign of [-1,1]){
    const z=sign*(span+.29)
    face([post-.34,low,z],[post+.34,low,z],[post+.34,soffit(post+.34),z],[post-.34,low+.001,z],graphite)
  }
  face([post+.34,low,-span-.29],[post+.34,low,span+.29],[post+.34,soffit(post+.34),span+.29],[post+.34,soffit(post+.34),-span-.29],graphite)
  solid(end-.03,b.base,-guard,end,h,guard,edge)
  // 見切りと踏板。地面から降り口まで踏段以外の隙間を塞ぐ。
  // 地上左側の進入禁止表示と、点群で帯状の黄が読める入口だけ。
  if(b.red){
    const x=b.red,z=-b.lane,y=.0205
    const rim=a=>[x+.302*cos(a),y,z+.302*sin(a)]
    const mid=[x,y,z]
    for(let i=0;i<48;i++)face(mid,rim(i*PI/24),rim((i+1)*PI/24),mid,0xcc3335)
    face([x-.053,y+.001,z-.203],[x+.053,y+.001,z-.203],
         [x+.053,y+.001,z+.203],[x-.053,y+.001,z+.203],0xf6f4ec)
  }
  if(b.band){
    const [x,X,z,Z]=b.band
    const rows=Math.round((Z-z)/.3)
    for(let j=0;j<rows;j++){
      const a=z+j*(Z-z)/rows
      solid(x,.001,a,X,.023,a+(Z-z)/rows-.004,0xe4b443)
    }
  }
  const inner=guard-.08
  face([start,.002,-inner],[start,.002,inner],[start,0,inner],[start,0,-inner],graphite)
  solid(b.exit,h-.12,-inner,end+.015,h+.001,inner,edge)
  if(b.lane)strip(sill,.502-b.lane,b.lane-.502,0,0,edge)
  for(const [u,y,d] of [[b.comb,0,-1],[b.exit,h,1]]){
    const outer=d<0?start:end
    for(const z of b.lane?[-b.lane,b.lane]:[0]){
      const stop=outer-.29*d
      strip([[u,y+.018],[stop,y+.018],[outer,y+(d>0?.001:.002)]],z-.502,z+.502,0,0,0x777c82)
      // 踏面の両脇と揃える端部の見切り。
      for(const v of [z-.502,z+.502]){
        strip([[u,y],[stop,y]],v,v,.012,.018,graphite)
        face([stop,y+.012,v],[outer,y+.001,v],[outer,y+.002,v],[stop,y+.018,v],edge)
      }
      solid(u,y+.015,z-.502,u+.095*d,y+.023,z+.502,aluminum,1)
      for(let i=0;i<100;i++){
        const v=z-.5+i*.01
        detail.face([u,y+.022,v],[u-.042*d,y+.014,v],[u-.042*d,y+.014,v+.005],[u,y+.022,v+.005],bright)
      }
    }
  }
}

// ガラス欄干とゴム手すり。折り返しの曲面も含め、左右で同じ経路を使う。
function handrails(b,rail,lane,dir,body,glass,detail){
  const R=.364,H=.977,base=H-R
  const x=b.comb-.27,X=b.exit+.27,h=b.h
  const path=[[x,0],...rail.profile,[X,h]]
  const belt=[]
  function push(u,y,theta){
    const prev=belt.at(-1)
    belt.push([u,y,theta,prev?prev[3]+Math.hypot(u-prev[0],y-prev[1]):0])
  }
  for(let j=0;j<=18;j++){
    const a=PI*(1-j/18)
    push(x-R*sin(a),base+R*cos(a),a)
  }
  for(let j=0;j<rail.lengths.length;j++){
    const s=rail.lengths[j],p=rail.profile[j]
    const [a,c]=rail.point(s-.0001),[A,C]=rail.point(s+.0001)
    push(p[0],p[1]+H,Math.atan2(C-c,A-a))
  }
  for(let j=0;j<=18;j++){
    const a=-PI*j/18
    push(X-R*sin(a),h+base+R*cos(a),a)
  }
  const profile=[[-.039,-.014],[-.039,.012],[-.032,.023],[-.021,.026],
    [.021,.026],[.032,.023],[.039,.012],[.039,-.014],[.027,-.019],[-.027,-.019]]
  for(const side of [-1,1]){
    const v=lane+side*.596,edge0=lane+side*.502,outer=lane+side*.70
    function wrap([u,y,a],[z,q]){
      return [u-q*sin(a),y+q*cos(a),v+z]
    }
    for(let j=1;j<belt.length;j++){
      const p=belt[j-1],q=belt[j]
      for(let k=0;k<profile.length;k++){
        const f=profile[k],g=profile[(k+1)%profile.length]
        body.face(wrap(p,f),wrap(q,f),wrap(q,g),wrap(p,g),black,dir===1?3:4,p[3],q[3])
      }
      const l=[-.018,-.046],r=[.018,-.046]
      body.face(wrap(p,l),wrap(q,l),wrap(q,r),wrap(p,r),edge,1)
      for(const z of [-.018,.018])
        body.face(wrap(p,[z,-.018]),wrap(q,[z,-.018]),wrap(q,[z,-.046]),wrap(p,[z,-.046]),edge,1)
      if(j<=18||j>belt.length-19){
        const center=j<=18?[x,base,v]:[X,h+base,v]
        glass.face(wrap(p,[0,-.046]),wrap(q,[0,-.046]),center,center,0xacc8ce)
      }
    }
    glass.strip(path,v,v,base-R+.046,H-.046,0xacc8ce)
    const panels=Math.round((X-x)/1.45)
    for(let j=1;j<panels;j++){
      const u=x+(X-x)*j/panels,k=path.findIndex(p=>p[0]>u)
      const [a,c]=path[k-1],[A,C]=path[k],y=c+(C-c)*(u-a)/(A-a)
      detail.solid(u-.003,y+.314,v-.007,u+.003,y+.934,v+.007,edge)
    }
    const skirt=[[x-.226,0],...rail.profile,[X+.226,h]]
    body.strip(skirt,edge0,edge0,-.226,.285,0x67686b,7)
    body.strip(skirt,edge0,v,.285,.321,bright,1)
    body.strip(skirt,v,outer,.321,.281,aluminum,1)
    body.strip(skirt,outer,outer,.281,.012,graphite,1)
    body.strip(skirt,edge0-side*.002,edge0-side*.002,.17,.217,graphite)
    body.strip(skirt,edge0-side*.004,edge0-side*.004,.175,.213,bright,2)
    body.strip(skirt,edge0-side*.002,edge0-side*.002,.022,.053,black)
    for(const [u,y,d] of [[x,0,-1],[X,h,1]]){
      body.solid(u+d*.226,y+.012,edge0,u,y+.285,outer,graphite,1)
      body.solid(u+d*.118,y+.191,v-.058,u-d*.085,y+.326,v+.058,black)
      if(side===-1&&d===-1&&dir===1){
        // 地上の上り入口で確認できる小さな進行表示。
        const a=u-.228
        detail.solid(a-.003,y+.085,v-.053,a,y+.188,v+.053,black)
        const q=(z,t)=>[a-.004,y+.135+t,v+z]
        detail.face(q(-.007,-.033),q(.007,-.033),q(.007,.016),q(-.007,.016),0x52ff96,6)
        for(const k of [-1,1])
          detail.face(q(0,.035),q(.033*k,0),q(.024*k,-.009),q(0,.016),0x52ff96,6)
      }
    }
  }
}

// ピッチの変化は踏面の奥行と蹴上げ高さで吸収。縦溝は近距離だけ実形状に切り替える。
function tread(fine){
  const {face,geometry}=batch()
  const yellow=0xf6ab22
  function top(a,b,z,Z,y,color,rim=false){face([a,y,z],[b,y,z],[b,y,Z],[a,y,Z],color,color===yellow||rim?5.3:5.1)}
  function front(z,Z,y,Y,x,color,rim=false){face([x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z],color,color===yellow||rim?5.3:5.2)}
  if(fine){
    top(0,.083,-.5,.5,-.02,0xad7014,true)
    top(.083,.961,-.5,.5,-.02,0x373738)
    top(.961,1,-.5,.5,-.02,0xad7014,true)
    front(-.5,.5,-1,-.08,.009,0x25262a)
    front(-.5,.5,-.08,0,.009,0xad7014,true)
  }
  const n=fine?100:1
  for(let i=0;i<n;i++){
    const z=i/n-.5,Z=z+(fine?.0057:1)
    const side=fine&&(i<3||i>=n-3)
    top(0,.083,z,Z,0,yellow)
    top(.083,.961,z,Z,0,side?yellow:fine?0x888985:0x676764)
    top(.961,1,z,Z,0,yellow)
    front(z,Z,-1,-.08,0,fine?0x63635e:0x494848)
    front(z,Z,-.08,0,0,yellow)
    if(fine){
      for(const x of [z,Z])face([0,0,x],[1,0,x],[1,-.02,x],[0,-.02,x],0x4a4845,5.1)
    }else{
      for(const a of [-.5,.47])top(.083,.961,a,a+.03,.001,yellow)
    }
  }
  return geometry()
}

// 乗降板の滑り止め。小さい突起をまとめた一区画を上下の乗降口で共用。
function studs(){
  const {face,geometry}=batch()
  for(let j=0;j<12;j++)for(let k=0;k<54;k++){
    const x=.011+.021*j,z=(k-26.5)*.018
    const p=[x,.0019,z]
    const rim=[[x+.009,0,z],[x,0,z-.008],[x-.009,0,z],[x,0,z+.008]]
    for(let i=0;i<4;i++)face(rim[i],rim[(i+1)%4],p,p,0x999c9e)
  }
  return geometry()
}

function bank(b,materials,treads,mobile){
  const rail=track(b),body=batch(),glass=batch(),detail=batch()
  const sides=b.lane?[-1,1]:[1]
  casing(b,rail,body,glass,detail)
  for(const dir of sides)handrails(b,rail,dir*b.lane,dir,body,glass,detail)
  const root=new T.Group()
  root.position.set(b.x,0,b.z)
  root.rotation.y=-b.a
  const near=new T.Mesh(detail.geometry(),materials.solid)
  const count=Math.ceil((rail.top-rail.low)/pitch)+3
  const buffers=treads.map((tread,i)=>{
    const m=new T.InstancedMesh(tread,materials.solid,(i?26:count)*sides.length)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return m
  })
  const [steps,ribs]=buffers
  root.add(new T.Mesh(body.geometry(),materials.solid),new T.Mesh(glass.geometry(),materials.glass),near,steps,ribs)
  const matrix=new T.Matrix4()
  const plates=[]
  for(const d of [-1,1]){
    const x=d===1?b.exit:b.comb,y=d===1?b.h:0
    const panels=Math.floor(((d===1?b.end-x:x-b.start)-.405)/.252)
    const grip=new T.InstancedMesh(materials.studs,materials.solid,panels*sides.length)
    let j=0
    for(const dir of sides)for(let k=0;k<panels;k++){
      const u=x+d*(.098+.252*k)
      matrix.makeRotationY(d===1?0:PI).setPosition(u,y+.018,dir*b.lane)
      grip.setMatrixAt(j++,matrix)
    }
    grip.visible=false
    root.add(grip)
    plates.push({grip,x,y})
  }
  function move(seconds,eyeU=Infinity,eyeV=Infinity,eyeY=Infinity){
    steps.count=ribs.count=0
    for(const dir of sides){
      const offset=T.MathUtils.euclideanModulo(seconds*speed*dir,pitch)
      const first=rail.low-2*pitch+offset
      let [u,y]=rail.point(first),previous=y
      for(let i=1;i<=count;i++){
        const [x,h]=rail.point(first+i*pitch)
        matrix.makeScale(x-u,Math.max(.04,y-previous),1)
        matrix.setPosition(u,y+.006,dir*b.lane)
        const near=(u-eyeU)**2+(dir*b.lane-eyeV)**2+(y-eyeY)**2<(mobile?6.25:12.25)
        const mesh=near?ribs:steps
        mesh.setMatrixAt(mesh.count++,matrix)
        previous=y;u=x;y=h
      }
    }
    for(const mesh of buffers){
      mesh.visible=mesh.count>0
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
    }
  }
  move(0)
  steps.computeBoundingSphere()
  steps.boundingSphere.radius+=pitch
  ribs.boundingSphere=steps.boundingSphere.clone()
  near.visible=false
  function update(p,seconds){
    const x=p.x-b.x,z=p.z-b.z
    const u=x*b.c+z*b.s,v=z*b.c-x*b.s
    const t=T.MathUtils.clamp((u-b.comb)/(b.exit-b.comb),0,1)
    const d=Math.hypot(u-b.comb-t*(b.exit-b.comb),v,p.y-t*b.h)
    near.visible=d<(mobile?10:16)
    for(const {grip,x,y} of plates)grip.visible=Math.hypot(u-x,v,p.y-y)<(mobile?3.8:5.5)
    if(d<(mobile?48:85))move(seconds,u,v,p.y)
    else if(ribs.visible)move(seconds)
  }
  return {root,update}
}

export function escalators(scene,light,ring,mobile){
  removeOld(ring)
  const materials={solid:finish(light,false),glass:finish(light,true),studs:studs()}
  const treads=[tread(false),tread(true)]
  const banks=sites.map(b=>bank(b,materials,treads,mobile))
  for(const {root} of banks)scene.add(root)
  return {update(p,seconds){for(const b of banks)b.update(p,seconds)}}
}
