import {pen2d} from './ext-l-ink.js'
import {buildVenueNormals} from './normal-fast.js'
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {printedPanel} from './panel-print.js'
import {linkLevel} from './roof-links.js'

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

// 乗降口の網の端を、既存のガラス側壁に合わせる。鉛直方向は網の上端を保つ。
export function railOffset(x,z,end){
  for(const b of sites){
    const dx=x-b.x,dz=z-b.z,u=dx*b.c+dz*b.s
    if(u<b.end-.1||u>b.end+1)continue
    const v=dz*b.c-dx*b.s
    if(Math.abs(v)>b.guard+(end?.12:0))continue
    const d=v-Math.sign(v)*b.guard
    return [b.s*d,-b.c*d]
  }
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
export function track(b){
  const a=PI/6,r=2.25,arc=r*a,rise=r*(1-cos(a))
  const run=(b.h-2*rise)/sin(a),reach=2*r*sin(a)+run*cos(a)
  const u0=(b.exit+b.comb-reach)*.5,u1=u0+reach,total=run+2*arc
  const top=total+b.exit-u1,low=b.comb-u0
  function point(d,out=[]){
    if(d<=0){out[0]=u0+d;out[1]=0}
    else if(d<arc){out[0]=u0+r*sin(d/r);out[1]=r*(1-cos(d/r))}
    else if(d<arc+run){out[0]=u0+r*sin(a)+(d-arc)*cos(a);out[1]=rise+(d-arc)*sin(a)}
    else if(d<total){out[0]=u1-r*sin((total-d)/r);out[1]=b.h-r*(1-cos((total-d)/r))}
    else{out[0]=u1+d-total;out[1]=b.h}
    return out
  }
  const lengths=[0]
  for(let i=1;i<=8;i++)lengths.push(arc*i/8)
  for(let i=0;i<=8;i++)lengths.push(arc+run+arc*i/8)
  return {point,top,low,lengths,profile:lengths.map(d=>point(d))}
}

// 対象は5か所・9列。上から見て近い乗降板だけを歩行可能にする。
// 斜路に地上歩行の平面を延長せず、降りた後は元の地面・屋上の判定に戻す。
const directions=['南東','西南西','東北東','北','北西']
// 地図の内部コードと現地の床番号は別。空の広場には下り列がない。
const plazas=['調和の広場','進歩の広場','光の広場','空の広場','大地の広場']
const numbers=[6,1,4,3,2]
const toWorld=(b,u,v,y)=>[b.x+u*b.c-v*b.s,y,b.z+u*b.s+v*b.c]
const rides=sites.flatMap((b,id)=>{
  const rail=track(b)
  return (b.lane?[1,-1]:[1]).map(dir=>{
    const up=dir>0,lane=b.lane*dir,from=up?-2.74:b.end+2.78
    const h=up?0:b.h,mode=up?'walk':'roof'
    const p=toWorld(b,from,lane,h+1.67),t=toWorld(b,from+dir*8,lane,h+(up?.41:-1.39))
    const code='lift-'+(id+1)+(up?'-up':'-down')
    const stop={code,mode,p,t,mark:p,fov:63,index:-1,zone:'大屋根リング '+directions[id],
      name:directions[id]+'エスカレーター'+(up?' 上り':' 下り'),alias:plazas[id]+' '+numbers[id]+'番 えすかれーたー エスカレータ '+(up?'登る 昇る 屋上へ スカイウォーク':'降りる 下る 地上へ')}
    const label=up?'エスカレーターで屋上へ':plazas[id]+'へ下りる'
    return {b,rail,dir,lane,mode,stop,id,label}
  })
})
export const liftStops=rides.map(r=>r.stop)

function site(x,z,roof){
  for(const b of sites){
    const dx=x-b.x,dz=z-b.z
    if(dx*dx+dz*dz>1400)continue
    const u=dx*b.c+dz*b.s
    if(roof?(u<b.exit-.09||u>b.end+2.48):(u<b.start-(b.lane?1.14:.29)||u>b.comb+.09))continue
    const v=dz*b.c-dx*b.s
    // 地上の旧障害格子は入口の最大約1m手前まで張り出す。乗降板に続く正面だけ通す。
    if(Math.abs(v)>b.guard||(!roof&&u<b.start&&Math.abs(v)>b.lane+.37))continue
    if(roof?u<b.exit+1.19:u>b.comb-1.19){
      if(Math.abs(Math.abs(v)-b.lane)>.354)continue
    }else if(Math.abs(v)>(roof?u<b.end?b.lane+.38:b.guard-.23:b.guard-.55))continue
    return b
  }
}
export function boardingHeight(x,z,roof){
  const b=site(x,z,roof)
  if(!b)return
  const u=(x-b.x)*b.c+(z-b.z)*b.s
  if(roof&&u>b.end)return linkLevel(x,z,b.h+1.67)??b.h
  if(!roof&&u<b.start)return 0
  return (roof?b.h:0)+.002+.016*frac(roof?b.end-u:u-b.start,0,.29)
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
    // 反対列や側壁越しには乗れない。列の入口で歩行判定と同じ幅まで絞る。
    if(left<-.091||left>7.9||Math.abs(pos.base.y-(roof?b.h:0)-1.67)>.55)continue
    const front=dir*((roof?b.end:b.start)-u)
    if(Math.abs(v-lane)>Math.min(b.lane?.72:.91,.354+Math.max(0,front)*.42))continue
    const error=pos.yaw-b.a-dir*PI/2
    if(cos(error)<.45)continue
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
  const [lx,,lz]=toWorld(b,end,lane,0)
  const h=up?(linkLevel(lx,lz,b.h+H)??b.h):0
  const landing={mode:up?'roof':'walk',zone:stop.zone,name:up?'リングスカイウォーク':plazas[id],index:-1,
    p:toWorld(b,end,lane,h+H),t:toWorld(b,end+dir*5,lane,h+H),fov:62,mark:toWorld(b,end,lane,h)}
  function point(now){
    let u,y,v=lane
    if(now<begin){
      const k=frac(now,time,begin)
      u=T.MathUtils.lerp(u0,uEnter,k*k*(2-k))
      // 手すりの折り返しより手前で列を合わせる。
      v=T.MathUtils.lerp(v0,lane,ease(frac(dir*(u-u0),0,Math.max(.3,dir*(uEnter-u0)-1.60))))
      y=T.MathUtils.lerp(eye.y-H,(up?0:b.h)+.006,k)
    }else if(now<=finish){
      const d=entry+dir*(now-begin)*speed
      const a=rail.point(d),c=rail.point(d+pitch)
      u=(a[0]+c[0])*.5
      y=a[1]+.006
    }else{
      const k=frac(now,finish,done)
      u=T.MathUtils.lerp(uLeave,end,.37*k+.63*k*k*(2-k))
      y=up&&u>b.end?(linkLevel(b.x+u*b.c-v*b.s,b.z+u*b.s+v*b.c,b.h+H)??h):
        (up?b.h:0)+.006*(1-k)
    }
    // 乗降板と櫛歯を視野に入れ、到着までに水平へ戻す。操作による首振りは残す。
    const gaze=ease(frac(now,begin,begin+3))*(1-ease(frac(now,finish-4,finish)))
    const feet=ease(frac(now,time,Math.min(begin,time+.92)))*(1-ease(frac(now,finish,done)))
    const tilt=(slope+.46)*gaze-.46*feet
    return {p:toWorld(b,u,v,y+H),tilt}
  }
  return {begin,finish,done,yaw,point,landing,id}
}
const aluminum=0xc0c5c9,bright=0xd3d7d8,edge=0x788188,graphite=0x45494f,black=0x202328,plinth=0x4c4e52,ledge=0x5a5d62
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
      // 画素幅は分岐の前で評価する。時間で動く手すりも各面で長手の座標差は不変。
      float beltWidth=fwidth(U.y);
      vec2 q=P.xz-vec2(265.157262,-78.182396);
      vec2 axis=vec2(.957355,-.288912);
      float s=dot(q,axis),d=dot(q,vec2(-axis.y,axis.x));
      bool below=U.x<8.5;
      float pitch=below?d:s-.397;
      float joint=pitch/.435;
      float fw=max(fwidth(joint),.001);
      // 41（南東）、871・872（西）。縦の細かい波のステンレス板。上半分は空、下は舗装と木組みを映す。
      vec3 level=normalize(vec3(-n.z,.0001,n.x));
      float across=dot(P,level),wave=across/.048,wide=fwidth(wave);
      if(U.x>9.5){
        float ripple=sin(6.2831853*wave)*(1.-smoothstep(.22,.55,wide));
        vec3 bent=normalize(ray+level*.16*ripple);
        vec3 sky=atmosphere(normalize(vec3(bent.x,max(bent.y,.03),bent.z)));
        // 細かい波で映り込みはぼける。雲の形や濃い青をそのまま写さない。
        sky=mix(sky,vec3(dot(sky,vec3(.3,.55,.15)))*vec3(.96,1.,1.07),.52);
        vec3 land=mix(vec3(.47,.475,.50),vec3(.45,.33,.255),.45*smoothstep(-.35,.0,bent.y))*mix(1.,.17,dark);
        vec3 image=mix(land,sky,smoothstep(-.05,.30,bent.y+.05*ripple));
        // 板ごとのわずかな歪みで、映り込みが縦の帯に割れる。
        float sheetId=floor(across/.59),tilt=fract(sin(sheetId*12.9898)*43758.5453)-.5;
        color=image*(.63+.035*tilt+.10*ripple)+col*lit*(.25+.02*tilt)+spec*.30;
      }else if(U.x<.5){
        color+=env*(.042+.14*grazing)+spec*.38;
      }else if(U.x<1.5){
        color+=env*(.115+.31*grazing)+spec*.58+white*dark*.077;
      }else if(U.x<2.5){
        color=white*(1.18+dark*1.04);
      }else if(U.x<4.5){
        float s=U.y-${speed.toFixed(2)}*time*(U.x<3.5?1.:-1.);
        // 移動手すりの表面の微細な粗さのみを長手方向に送る。
        float grain=sin(176.*s)*cos(97.*s)*.014*(1.-smoothstep(.004,.028,beltWidth));
        color+=env*(.053+.25*grazing+grain)+spec*.24;
      }else if(U.x>7.5){
        // 東北東。側板の中を通る拡散光と底板の木架構からの反射。外側の面で遮蔽を保つ。
        float seam=(1.-smoothstep(.008,.022+fw*.63,abs(fract(joint+.5)-.5)))*min(1.,.085/fw)*(1.-smoothstep(.55,1.55,fw));
        float rib=sin(6.2831853*joint*24.)*(1.-smoothstep(.002,.023,fw));
        float lane=clamp(.57827*(s-8.1),0.,9.9);
        float f=below?abs(d)/2.16:clamp((P.y-lane)*.318,0.,1.);
        float spread=exp(-34.*(f-.51)*(f-.51));
        float tile=.978+.019*cos(joint*3.141593)*(1.-smoothstep(.58,1.6,fw))+.021*rib;
        vec3 gauze=below?vec3(.72,.679,.65):vec3(.672,.694,.74);
        vec3 sheet=gauze*(lit+.054)+env*(.12+.24*grazing)+vec3(.033,.03,.025);
        float lift=smoothstep(3.,23.,s);
        float rear=smoothstep(-.45,.45,d);
        vec3 warm=vec3(.40,.307,.247);
        vec3 bounce=mix(vec3(.32,.312,.38),vec3(.41,.45,.686),rear)*(.58+.43*lift);
        vec3 glow=below?warm*(.69+.16*lift+.09*f):bounce+mix(vec3(.09,.082,.095),vec3(.123,.173,.31),rear)*spread;
        float fleck=1.-smoothstep(.028,.131,abs(f-.352-.046*cos(.92*s)));
        glow+=(below?0.:rear)*lift*fleck*vec3(.128,.104,.073);
        color=mix(sheet,glow+env*.11,dark)*tile+seam*(.09+.038*dark)+spec*.26;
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
    buildVenueNormals(g)
    return g
  }
  // 警告列の突起は稜線を共有し、1個7頂点。
  function dot(p){
    const [x,y,z]=p,start=xyz.length/3
    for(let j=0;j<=6;j++){
      const a=j*PI/3
      if(j===6)xyz.push(x,y,z)
      else xyz.push(x+.011*cos(a),y-.005,z+.011*sin(a))
      rgb.push(.93,.79,.48);uv.push(0,0)
      if(j<6)indices.push(start+j,start+6,start+(j+1)%6)
    }
  }
  return {face,solid,strip,pipe,geometry,dot}
}

// 東北東の昇降路の下。座面・筐体・低い台は会期点群、可搬機材は191-3と192-3。
// 見通しと通行に同じ外接寸法を使う。仮設機材は撮影時に合わせ、用途は特定しない。
const seats=[
  [12.29,14.09,-1.748,-1.292],[12.29,14.09,1.533,1.984],[14.09,14.555,-1.748,1.984]
]
const cabinets=[[15.954,16.238,-.253,.555,1.322],[16.396,16.686,-.492,.525,1.663]]
const airspace=[...seats,...cabinets,[16.486,16.588,-.673,-.49],
  [19.68,20.421,-.165,.18],
  [17.197,18.115,-4.642,-3.967],[16.907,17.484,-4.369,-3.946],[17.013,18.563,-5.035,-4.741]]
export function eastLiftBlocked(x,z){
  if(x<266||x>291||z< -92||z> -75.5)return false
  const b=sites[2],r=x-b.x,t=z-b.z,u=r*b.c+t*b.s,v=t*b.c-r*b.s
  if(u<2.56||u>23.72||Math.abs(v)>5.32)return false
  if(u<b.heel+(b.crown-b.heel)*1.91/b.base+.17&&Math.abs(v)<b.w+.184)return true
  if((u-23.236)**2+(Math.abs(v-.022)-1)**2<.416**2)return true
  for(const [x,X,z,Z] of airspace){
    const s=Math.max(0,x-u,u-X),d=Math.max(0,z-v,v-Z)
    if(s*s+d*d<.19*.19)return true
  }
  return false
}

function eastUnderside(body,detail){
  const {solid,pipe,face}=body
  for(const [x,X,z,Z] of seats){
    const end=x>14
    solid(x,.325,z,X,.419,Z,0x876a52)
    for(let j=0;j<5;j++){
      const g=(end?X-x:Z-z)/5,t=j*g
      solid(end?x+t:x,.418,end?z:z+t,end?x+t+g-.004:X,.452,end?Z:z+t+g-.004,[0xb49270,0xb89777,0xb48f73,0xaf8a6e,0xb6916d][j])
    }
    if(end)for(const v of [z+.191,.073,Z-.191])solid(x+.05,0,v-.054,X-.05,.325,v+.054,0x80807f)
    else for(const u of [x+.167,X-.201])solid(u-.057,0,z+.036,u+.057,.325,Z-.036,0x858381)
  }
  for(const [x,X,z,Z,y] of cabinets){
    solid(x+.046,0,z+.053,X-.043,.286,Z-.054,0x48474a)
    solid(x,.259,z,X,y-.031,Z,0x606268)
    solid(x-.014,y-.032,z-.018,X+.017,y,Z+.017,0x4c4e55)
    for(const t of [x-.007,X+.007]){
      solid(t-.007,.309,z+.035,t+.007,y-.075,Z-.035,0x61646b)
      detail.solid(t-.012,.797,z+.111,t+.012,.938,z+.145,0x393a3c)
    }
  }
  solid(16.488,0,-.662,16.58,1.03,-.492,0x4c5054)
  // 地上約0.75mの天板と片側の脚。
  solid(19.703,0,-.128,19.964,.651,.146,0xb8b7b4)
  solid(19.668,.607,-.164,20.421,.736,.18,0xc6c3bf)
  solid(19.697,.736,-.139,20.395,.755,.155,0xd5d3cd)
  solid(20.26,.755,-.121,20.314,.82,-.063,0xa6a6a5)
  // 手前の二輪が見える機材。上部の暗い角箱と、下の箱にかかる青白の横棒。
  const dark=0x22232a,mid=0x32333b
  solid(17.197,.122,-4.637,18.113,.192,-3.967,dark)
  solid(17.236,.18,-4.611,18.083,.916,-4.005,mid)
  solid(17.211,.897,-4.642,18.115,.947,-3.988,dark)
  for(const s of [17.28,18.025])for(const t of [-4.551,-4.07]){
    solid(s-.039,.074,t-.03,s+.039,.161,t+.03,graphite)
    const edge=(a,d)=>[s+.069*cos(a*PI/6),.069+.069*sin(a*PI/6),t+d]
    for(let j=0;j<12;j++){
      face(edge(j,-.034),edge(j,.034),edge(j+1,.034),edge(j+1,-.034),black)
      for(const d of [-.034,.034]){
        const cap=[s,.069,t+d]
        face(edge(j,d),edge(j+1,d),cap,cap,dark)
      }
    }
  }
  pipe(17.214,-4.125,.033,.931,1.239,black)
  solid(16.907,1.213,-4.351,17.484,1.796,-3.946,0x252630)
  solid(16.928,1.249,-4.362,17.467,1.728,-4.35,0x1b1c24)
  for(let i=0;i<4;i++)detail.solid(16.969,1.411+.042*i,-4.369,17.421,1.421+.042*i,-4.361,0x555559)
  for(const s of [17.161,18.415]){
    solid(s-.148,0,-5.035,s+.148,.027,-4.741,0xc3c5ce)
    for(let i=0;i<12;i++){
      const rim=(n,h)=>[s+(.126-h*.153)*cos(n*PI/6),h,-4.888+(.126-h*.153)*sin(n*PI/6)]
      face(rim(i,.025),rim(i+1,.025),rim(i+1,.653),rim(i,.653),0xeaeaec)
    }
  }
  for(let i=0;i<7;i++){
    const a=17.153+1.27*i/7
    solid(a,.573,-4.914,a+1.27/7,.605,-4.88,i%2?0x294391:0xf4f4f4)
  }
}

// LIu9pPpwCt8 3.93 / 100.03 / 104.02、9X8qC1s_sw4 25.92 / 84.46、協会RU-in02等。
// 乗る側から見た図。両端で組版全体を半回転し、人物と文字は反転させない。
function landingPrint(){
  const page=document.createElement('canvas')
  page.width=512;page.height=512
  const c=pen2d(page)
  const white='#faf9ee',ink='#30333a',red='#bd352e'
  function line(color,w,...p){
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function circle(x,y,r,color,w=0){
    c.beginPath();c.arc(x,y,r,0,2*PI)
    if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  c.lineCap=c.lineJoin='round';c.textAlign='center'
  for(const [i,n] of numbers.entries()){
    c.save();c.translate(64+128*(i%4),64+128*(i>>2))
    circle(0,0,59,'#797b80');circle(0,0,58,white,2.8)
    line(white,14,-30,7,-17,7,14,-20,30,-20)
    line('#797b80',7,-30,7,-17,7,14,-20,30,-20)
    circle(-3,-25,4.6,white);line(white,7,-3,-17,-3,-10)
    c.fillStyle=white;c.font='bold 34px sans-serif';c.fillText(String(n),0,46)
    c.restore()
  }
  // 右の透明柵の三図。注記の字は読めないため描かない（未確認）。
  rect(132,132,244,112,'#efeee8')
  function person(x,y,h){
    circle(x,y,h*.094,ink);line(ink,h*.16,x,y+h*.2,x,y+h*.55)
    for(const k of [-1,1])line(ink,h*.09,x+k*h*.06,y+h*.50,x+k*h*.08,y+h*.86)
  }
  person(154,159,43);person(180,173,27)
  line(ink,3,152,168,144,182);line(ink,3,156,168,169,184,179,179,189,186)
  for(const x of [251,333]){
    circle(x,177,27,red,5)
    line(red,5,x-19,158,x+19,196)
  }
  // 側板の白い二段組、上段3群・下段2群。細字や禁止対象の推測はしない。
  for(const [x,y,w] of [[23,293,91],[160,293,146],[343,293,127],[23,343,86],[160,343,150]]){
    circle(x,y,15,white);circle(x,y,13,red,3);line(red,3,x-9,y-9,x+9,y+9)
  }
  // RU-in30の左右二面。夜の接写「旅人のブログ」IMG_7603 と照合。
  rect(4,388,250,120,'#f4f4ef')
  for(const [i,color] of ['#24739f',red,'#2472ba'].entries()){
    const x=46+64*i
    rect(x,402,43,9,color)
    c.beginPath();c.moveTo(x+42,395);c.lineTo(x+60,406);c.lineTo(x+42,417);c.fill()
  }
  rect(22,418,214,22,'#d54d44')
  const type=(text,x,y,w,size,color)=>{
    c.fillStyle=color;c.font='bold '+size+'px "Hiragino Sans","Noto Sans JP",sans-serif'
    c.fillText(text,x,y,w)
  }
  type('降り口は、60m先　右側',129,436,210,18,'#1b1b21')
  line(ink,1,25,438,233,438)
  type('エレベーター　・　階段',112,457,182,16,ink)
  line(ink,1,22,459,203,459)
  type('To go downstairs',114,480,184,19,ink)
  type('60meters ahead on your right.',129,498,218,14,ink)
  for(const [y,color] of [[451,'#3386ad'],[473,red]]){
    rect(215,y-3,10,7,color)
    c.beginPath();c.moveTo(224,y-7);c.lineTo(232,y);c.lineTo(224,y+7);c.fill()
  }
  // 727-2・777-0・764-4の同版の札を照合。8月26日の接写とは英文の段組が異なる。
  rect(268,386,240,124,'#bb2c35')
  type('リング通路での',388,407,158,17,white)
  type('座り込み・場所取り',388,429,189,20,white)
  type('禁　止',388,450,83,19,white)
  rect(271,455,234,51,'#f3f1e8')
  type('DO NOT SIT OR RESERVE SEATS',388,469,216,13,'#922933')
  type('IN THE RING PASSAGE',388,485,162,13,'#922933')
  type('THANK YOU',388,501,92,13,'#922933')
  return page
}

function landingMarks(b,body,detail,material){
  const id=sites.indexOf(b),pos=[],uv=[],idx=[]
  const {lane,guard,start,end,h}=b
  // 原稿の左下、右下、右上、左上を順に局所空間へ。
  function print(x,y,w,H,p){
    const i=pos.length/3
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
      pos.push(...p(s,t))
      uv.push((x+s*w)/512,1-(y+(1-t)*H)/512)
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const d of [1,-1]){
    const up=d>0,y=up?0:h,base=up?start:end
    const mark=up?(b.red??1.69):[28.54,28.85,28.30,28.76,28.85][id]
    if(lane||!up){
      const z=-d*lane
      const rim=a=>[mark+.303*cos(a),y+.022,z+.303*sin(a)]
      const mid=[mark,y+.022,z]
      for(let i=0;i<40;i++){
        const a=i*PI/20,A=(i+1)*PI/20
        const tip=rim(A)
        body.face(mid,rim(a),tip,tip,0xca3138)
        const border=t=>[mark+.316*cos(t),y+.022,z+.316*sin(t)]
        body.face(rim(a),border(a),border(A),rim(A),0xf4f3ed)
      }
      body.face([mark-.051,y+.023,z-.213],[mark+.051,y+.023,z-.213],
        [mark+.051,y+.023,z+.213],[mark-.051,y+.023,z+.213],0xf8f7ee)
    }
    if(lane||up){
      print(128*(id%4),128*(id>>2),128,128,(s,t)=>
        [mark+d*(t-.5)*.67,y+.022,d*(lane+(s-.5)*.67)])
    }
    // 屋上は内側へ下がる斜めの腰壁。地上はガラスを載せる平らな台。
    const foot=lane+.525,outer=guard-.08
    if(up)for(const side of [-1,1]){
      const inner=side*(outer-.30),lip=side*outer
      const endU=b.comb-.54,cap=[[start,0],[endU,0]]
      body.strip(cap,lip,inner,.46,.46,id===2?0x3b3c42:0x5a5d62)
      body.strip(cap,inner,inner,.46,0,id===2?0x393a3e:0x4c4e52)
      for(const u of [start,endU])
        body.face([u,0,lip],[u,0,inner],[u,.46,inner],[u,.46,lip],id===2?0x303136:0x4c4e52)
    }else for(const side of [-1,1]){
      const p=(u,k)=>[u,h+.018+k*.444,side*(foot+(outer-foot)*k)]
      const lip=b.exit+.63
      body.face(p(lip,0),p(end,0),p(end,1),p(lip,1),0x595d67)
      for(const x of [lip,end]){
        const top=p(x,1)
        body.face(p(x,0),[x,h+.018,side*outer],top,top,0x343840)
      }
      const j=end-1.32
      const seam=(x,k)=>{const a=p(x,k);a[2]-=.002*side;return a}
      detail.face(seam(j,0),seam(j+.011,0),seam(j+.011,1),seam(j,1),0x333339)
    }
    // 上り側の右の台から、屋上でそのまま右の斜面へ。下りの乗り手からは左。
    if(!up||id!==0)print(0,256,512,120,(s,t)=>{
      if(up)return [base+1.03-.91*s,.463,outer-.26+.18*t]
      const k=.57+.30*t
      return [base-.11-1.04*s,h+.021+k*.444,foot+(outer-foot)*k-.002]
    })
    if((up&&id!==0)||(!up&&lane)){
      // 乗り口右のガラス。紙の読み方向は通路内から。
      print(128,128,252,120,(s,t)=>[base+d*(.54-.42*s),y+.695+.20*t,d*(guard-.005)])
    }
  }
  // timber 200 の網の芯は金属見切りの外端。左右の折れを短い区間で近似。
  for(const side of [-1,1]){
    const endU=end+[.719,.721,.723,.716,.719][id]
    const rail=v=>endU+(id===3&&v< -1.95?.021*(v+1.95):
      id===4&&v>1.97?-.021*(v-1.97):id===0&&v< -2.11?.032*(v+2.11):0)
    function notice(left,w,H,origin){
      const top=[1.0798,1.1499,1.1002,1.15,1.1499][id]
      // 網の両面のうち通路側の面より約4mm手前。厚み・曲がりは地点で異なる。
      const offset=(side<0?[.0316,.0301,.0300,.0279,.0297]:[.0253,.0299,.0285,.0309,.0331])[id]
      const point=(s,t,off=offset)=>{
        const v=left-w*s
        return [rail(v)+off,h+top-.072-H*(1-t),v]
      }
      print(origin,384,origin?244:258,128,point)
      // 屋上に向けた印刷の裏から逆向きの案内が透けないようにする。
      print(143,143,0,0,(s,t)=>point(s,t,offset-.002))
    }
    const a=side<0?[1.57,1.50,1.25,1.12,1.37]:[1.39,1.21,1.24,1.13,1.39]
    notice(side*(guard+a[id])+.21,.42,.264,266)
    if(!lane)notice(side*(guard+(side>0?.52:2.13))+.235,.47,.269,0)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);buildVenueNormals(g)
  const m=new T.Mesh(g,material)
  m.name=plazas[id]+'・エスカレーターの床印と注意表示'
  m.visible=false
  return m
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
  const east=b===sites[2]
  strip(base.slice(1),-w,w,0,0,east?edge:aluminum,east?8:10)
  const joints=[start,heel,crown,end,...rail.profile.map(p=>p[0])].sort((a,b)=>a-b)
  const fields=Math.round((end-start)/.59)
  for(const sign of [-1,1]){
    const z=sign*w,v=sign*guard
    for(let j=1;j<joints.length;j++){
      const x=joints[j-1],X=joints[j]
      face([x,soffit(x),z],[X,soffit(X),z],[X,level(X)+.46,z],[x,level(x)+.46,z],aluminum,east?9:10)
    }
    if(!east){
      // 側板の上端と下端の黒い見切り、足元の黒い幅木（33-4、41、871）。
      const t=z+sign*.008,x=heel+.34*(crown-heel)/b.base,tip=[x,soffit(x),t]
      strip(base,z,t,0,0,black);strip(base,t,t,0,.085,black);strip(path,t,t,.40,.462,graphite)
      face([start,0,t],[heel,0,t],[heel,.34,t],[start,.34,t],plinth)
      face([heel,0,t],tip,tip,[heel,.34,t],plinth)
    }
    if(east){
      const corner=[9.88,soffit(9.88),z]
      face([heel,0,z],[9.88,0,z],corner,corner,0x57585b)
      const t0=z+sign*.009
      face([start,0,t0],[9.88,0,t0],[9.88,.354,t0],[start,.354,t0],0x46454a)
      strip([[start,.354],[8.62,.354],[9.9,soffit(9.9)]],t0,t0,0,.047,0x28292b)
      // 191-2、192-3の鋼製見切り。狭い小口は別面で閉じる。
      const t=z+sign*.007
      strip(base,z,t,0,0,black)
      strip(base,t,t,0,.071,black)
      strip(path,t,t,.413,.462,graphite)
      for(const x of [8.14,23.25,30.09]){
        const r=x===23.25?.063:.029
        face([x-r,soffit(x-r),t],[x+r,soffit(x+r),t],
             [x+r,level(x+r)+.46,t],[x-r,level(x-r)+.46,t],graphite)
      }
    }else for(let j=1;j<fields;j++){
      const x=start+j*(end-start)/fields,t=z+sign*.002
      detail.face([x,soffit(x)+.08,t],[x+.012,soffit(x+.012)+.08,t],
                  [x+.012,level(x+.012)+.40,t],[x,level(x)+.40,t],0x7d858b)
    }
    const breakU=b.comb-.54
    strip([[start,0],[breakU,0]],z,v-sign*.08,.46,.46,east?0x3b3c42:ledge)
    strip([[breakU,0],...path.slice(1)],z,v-sign*.08,.46,.46,bright,1)
    strip(path,v-sign*.08,v-sign*.08,.46,0,aluminum)
    strip(sill,v-sign*.08,sign*(b.lane+.502),0,0,edge)
    // 側壁の上に独立したガラス柵。上端は内周柵への取り合いまで延長。
    const side=b.x*b.c+b.z*b.s,cross=b.z*b.c-b.x*b.s+v
    const stop=Math.sqrt(307.35**2-cross**2)-side
    const cap=[...path,[stop,h]]
    glass.strip(cap,v,v,.46,1.155,0xb9d1d2)
    const thin=(line,r,low,tone)=>{
      strip(line,v-sign*r,v+sign*r,1.155,1.155,tone);strip(line,v-sign*r,v-sign*r,low,1.155,tone);strip(line,v+sign*r,v+sign*r,low,1.155,tone)
    }
    if(east)thin(cap,.024,1.126,graphite)
    else{
      thin(cap,.011,1.140,0xa9b2b6)
      if(b===sites[1])thin([[start,0],[breakU,0]],.024,1.126,graphite)
    }
    strip(cap,v-sign*.026,v+sign*.026,.48,.48,graphite)
    strip(cap,v,v,.44,.48,graphite)
    solid(end,h-.024,v-.04,stop,h+.46,v+.04,aluminum)
    const bays=Math.round((stop-start)/1.65)
    for(let j=0;j<=bays;j++){
      const u=start+(stop-start)*j/bays,y=level(u)
      if(east||b===sites[1]&&u<breakU)solid(u-.011,y+.448,v-.018,u+.011,y+1.15,v+.018,edge)
      else solid(u-.005,y+.448,v-.009,u+.005,y+1.15,v+.009,0x93a0a4)
    }
    solid(start,0,sign*(guard-.08),start+.035,.46,z,east?0x303136:plinth)
    solid(end-.025,b.base,sign*(guard-.08),end,h+.46,z,aluminum)
    const c=sign*span
    if(east){
      const X=23.236,V=sign+.022
      pipe(X,V,.226,0,soffit(X)-.36,0x353842)
      for(const y of [4.04,4.42,7.98]){
        pipe(X,V,.251,y,y+.043,0x22232a)
        pipe(X,V,.24,y+.043,y+.127,0x4f5055)
      }
      for(const s of [-1,1]){
        solid(X+.164*s-.016,4.09,V-.22,X+.164*s+.016,4.442,V+.22,0x464750)
        solid(X-.136,4.042,V+s*.224-.02,X+.136,4.51,V+s*.224+.02,0x242832)
      }
      const top=soffit(X-.34)-.23
      solid(X-.276,top-.077,V-.288,X+.276,top,V+.288,0x343539)
      solid(X-.161,top-.145,V-.136,X+.161,top-.066,V+.136,0x343642)
      for(const h of [4.047,4.414]){
        if(sign>0)solid(X-.148,h,-.982,X+.148,h+.046,1.022,black)
        for(const k of [-.096,.096])for(const j of [-.26,.26]){
          detail.pipe(X+k,V+j,.019,h-.009,h+.057,aluminum)
        }
      }
      continue
    }
    pipe(post,c,.197,0,soffit(post)-.11,graphite)
    for(const y of [4,4.31,soffit(post)-.5]){
      pipe(post,c,.213,y,y+.03,black)
      pipe(post,c,.209,y+.03,y+.116,graphite)
    }
  }
  if(east){
    solid(23.219,4.09,-.98,23.253,4.42,1.022,0x393b42)
  }else solid(post-.123,4.05,-span,post+.123,4.37,span,graphite)
  const low=soffit(post-.34)
  solid(post-.34,low-.23,-span-.29,post+.34,low,span+.29,graphite)
  for(const sign of [-1,1]){
    const z=sign*(span+.29)
    face([post-.34,low,z],[post+.34,low,z],[post+.34,soffit(post+.34),z],[post-.34,low+.001,z],graphite)
  }
  face([post+.34,low,-span-.29],[post+.34,low,span+.29],[post+.34,soffit(post+.34),span+.29],[post+.34,soffit(post+.34),-span-.29],graphite)
  if(east){
    solid(9.818,0,-w,9.88,soffit(9.82),w,0x4b4a4c)
    for(let j=0;j<3;j++){
      const x=4.425+j*1.798
      detail.solid(x,.018,w+.01,x+.009,.338,w+.013,0x252428)
    }
  }
  solid(end-.03,b.base,-guard,end,h,guard,edge)
  // 見切りと踏板。地面から降り口まで踏段以外の隙間を塞ぐ。
  // 横断する点状の警告列。地上は色点と映像が揃う3地点、屋上は5地点。
  function tiles(x,amount,gap,roof){
    function p(u,v,dy){
      if(!roof)return [u,dy,v]
      const y=linkLevel(b.x+u*b.c-v*b.s,b.z+u*b.s+v*b.c,h+1.67)
      return [u,y+dy,v]
    }
    for(let j=0;j<amount;j++){
      const z=.3*(j-amount/2)+(j<amount/2?-gap:gap)
      const y=roof?.005:.024
      const a=x-.148,A=x+.148,l=z+.002,L=z+.298
      const floor=roof?-.002:0
      const corners=[[a,l],[a,L],[A,L],[A,l]]
      for(let i=0;i<4;i++){
        const r=corners[i],s=corners[(i+1)%4]
        body.face(p(...r,floor),p(...s,floor),p(...s,y),p(...r,y),0xac8645)
      }
      body.face(...corners.map(q=>p(...q,y)),roof?0xd3b97b:0xe2b445)
      for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){
        const u=x+i*.06,v=z+.15+k*.06
        const q=p(u,v,y+.005)
        detail.dot(q)
      }
    }
  }
  if(b.band)tiles((b.band[0]+b.band[1])*.5,8,.15,false)
  tiles(end+[1.14,1.01,1.03,1.24,1.00][sites.indexOf(b)],b.lane?12:5,0,true)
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
      // 踏段まで黄が続く櫛板。溝の山と歯の中心は半ピッチずらす。
      solid(u,y+.015,z-.502,u+.095*d,y+.023,z+.502,0xedac35)
      for(let k=-4;k<=4;k++){
        const x=u+.064*d,t=z+k*.109
        detail.face([x-.005,y+.024,t-.005],[x+.005,y+.024,t-.005],
          [x+.005,y+.024,t+.005],[x-.005,y+.024,t+.005],0x786c51)
      }
      for(let i=0;i<100;i++){
        const v=z-.494+i*.01
        detail.face([u,y+.023,v],[u-.042*d,y+.009,v],[u-.042*d,y+.009,v+.0037],[u,y+.023,v+.0037],0xeeb744)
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
    body.strip(skirt,edge0,edge0,-.226,.285,0x303237)
    body.strip(skirt,edge0,v,.285,.321,bright,1)
    body.strip(skirt,v,outer,.321,.281,aluminum,1)
    body.strip(skirt,outer,outer,.281,.012,graphite,1)
    // 暗い側板の上縁の細い線光源。発光材を幅全体に広げない。
    body.strip(skirt,edge0-side*.002,edge0-side*.002,.251,.285,graphite)
    const glow=[[b.comb-.055,0],...rail.profile,[b.exit+.055,h]]
    body.strip(glow,edge0-side*.004,edge0-side*.004,.263,.279,bright,2)
    body.strip(skirt,edge0-side*.002,edge0-side*.002,.022,.053,black)
    for(const [u,y,d] of [[x,0,-1],[X,h,1]]){
      body.solid(u+d*.226,y+.012,edge0+side*.001,u,y+.285,outer-side*.001,graphite,1)
      body.solid(u+d*.118,y+.191,v-.058,u-d*.085,y+.326,v+.058,black)
      if(d===-dir){
        // LIu9pPpwCt8 104.02。両脇の内面で矢印が踏段の進行方向を指す。
        const a=u+d*.147
        detail.solid(a-.052,y+.081,edge0-side*.004,a+.052,y+.184,edge0-side*.001,black)
        const q=(z,t)=>[a+dir*t,y+.133+z,edge0-side*.006]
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
    front(-.5,.5,-1,-.08,.009,0x19191b)
    front(-.5,.5,-.08,0,.009,0xad7014,true)
  }
  const n=fine?100:1
  for(let i=0;i<n;i++){
    const z=i/n-.5,Z=z+(fine?.0057:1)
    const side=fine&&(i<3||i>=n-3)
    top(0,.083,z,Z,0,yellow)
    if(fine)top(.083,.961,z,Z,0,side?yellow:0x858680)
    else{
      top(.083,.961,-.47,.47,0,0x676764)
      for(const a of [-.5,.47])top(.083,.961,a,a+.03,0,yellow)
    }
    top(.961,1,z,Z,0,yellow)
    front(z,Z,-1,-.08,0,fine?0x3c3c39:0x303033)
    front(z,Z,-.08,0,0,yellow)
    if(fine){
      for(const x of [z,Z])face([0,0,x],[1,0,x],[1,-.02,x],[0,-.02,x],0x4a4845,5.1)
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
  if(b===sites[2])eastUnderside(body,detail)
  for(const dir of sides)handrails(b,rail,dir*b.lane,dir,body,glass,detail)
  const root=new T.Group()
  root.position.set(b.x,0,b.z)
  root.rotation.y=-b.a
  const signs=landingMarks(b,body,detail,materials.print)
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
  root.add(signs)
  const sample=[0,0]
  function move(seconds,eyeU=Infinity,eyeV=Infinity,eyeY=Infinity){
    steps.count=ribs.count=0
    for(const dir of sides){
      const offset=T.MathUtils.euclideanModulo(seconds*speed*dir,pitch)
      const first=rail.low-2*pitch+offset
      rail.point(first,sample)
      let u=sample[0],y=sample[1],previous=y
      for(let i=1;i<=count;i++){
        rail.point(first+i*pitch,sample)
        const x=sample[0],h=sample[1]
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
    signs.visible=d<(mobile?14:21)
    for(const {grip,x,y} of plates)grip.visible=Math.hypot(u-x,v,p.y-y)<(mobile?3.8:5.5)
    if(d<(mobile?48:85))move(seconds,u,v,p.y)
    else if(ribs.visible)move(seconds)
  }
  return {root,update}
}

export function escalators(scene,light,ring,mobile){
  removeOld(ring)
  const materials={solid:finish(light,false),glass:finish(light,true),studs:studs(),print:printedPanel(light,10,landingPrint)}
  const treads=[tread(false),tread(true)]
  const banks=sites.map(b=>bank(b,materials,treads,mobile))
  for(const {root} of banks)scene.add(root)
  return {update(p,seconds){for(const b of banks)b.update(p,seconds)}}
}
