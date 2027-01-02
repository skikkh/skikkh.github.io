// registration.js の原点から右へ x、鉛直 y、広場側 z。単位 m。
// 案内上は P31。P32 と同棟で、登録済みの近景グループにまとめる。
import {movement,shape} from './institution-flags.js'
import {record,sheet} from './ext-l-ink.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {printContours} from './red-cross-lettering.js'
import {incandescent} from './fixtures.js'

// 左端の一組は当日登録側との境界で2回生成されていた。点群の同じ位置に一組だけ置く。
const lamps=[9.905,12.908,15.911,18.908]
const bays=[[13.0355,15.7113],[16.1012,18.7553]]
const steel=0x797f87,edge=0x9da2a5,black=0x272a31,iron=0x434750
const V=(...v)=>new T.Vector3(...v)

// 同棟の共通建具生成から、扉2組、投光器4組と軒天4間だけを外す。
export function redCrossBay(s,x,z,awning){
 if(s.group!=='60')return false
 const [X,,Z]=s.world(x,0,z)
 const dx=X-84.76431,dz=Z-121.28131
 const u=-.9590849*dx-.2831188*dz,v=.2831188*dx-.9590849*dz
 if(awning)return Math.abs(v-.851)<.02&&u>9.895&&u<21.8
 return Math.abs(v+2.591)<.02&&bays.some(([start])=>Math.abs(start-u)<.01)
}

// 右掲示、中央方立、左右見込み、上の看板表面。背面・取付梁と隣接区画は残す。
// 共通の sills.split が既に扉奥の4面を除いている。頂点番号と面数を保つ。
export function removeRedCrossPrint(g){
 const index=g.index.array
 if(index.length!==13315*3)throw Error('赤十字館の面番号を再照合してください')
 for(const i of [61,67,78,85,84,89,115,116,117,118,123,124,158,159,160,161,195,196,197,198,206,207,
   ...Array.from({length:14},(_,j)=>1986+j)]){
  index[3*i+1]=index[3*i+2]=index[3*i]
 }
 g.index.needsUpdate=true
}

function structure({g:parent,light,metal,wall,rod}){
 // 看板の外周・奥行きはPLATEAUの鋼製枠に合わせ、見付けだけを継目で分割。
 const seams=[13.65,15.157,15.924,16.669,18.204]
 // 実写で読める縦継ぎの見付けのみ。未測定の溝を掘らず、1画素の被覆率で細線を描く。
 const paint=light.material(9,null,[1.068,1.078,1.154])
 const joints=seams.map(t=>'joint=min(joint,abs(panelX-'+t+'));').join('\n')
 paint.fragmentShader=paint.fragmentShader.replace('vec3 base=tint*col;',`
  float panelX=12.4285+U.x*6.9963;
  float joint=7.;
  ${joints}
  float dpx=max(.00001,fwidth(panelX));
  float cover=clamp((.0015-joint)/dpx+.5,0.,1.)*min(1.,.003/dpx);
  vec3 base=tint*col*(1.-.19*cover);`)
 const panel=new T.Mesh(new T.PlaneGeometry(6.9963,2.9525),paint)
 panel.position.set(15.92665,5.08795,.16)
 panel.name='看板の白地と縦継ぎ'
 parent.add(panel)
 // 白い面の中央の、国際赤十字・赤新月運動の丸い印（協会のVR 23番。直径は面の高さの約6割）。
 const mark=document.createElement('canvas');mark.width=1400;mark.height=590
 const ink=record(mark);ink.translate(690,305);ink.scale(11.6,11.6);ink.translate(-16,-16)
 for(const [d,color]of movement)shape(ink,d,color)
 sheet(panel,mark,light,{name:'国際赤十字・赤新月運動の印'})
 // 共通壁の上端。写真1で3mごとの縦継ぎ、5、8で外壁の水平目地。
 const limits=[...lamps,21.905]
 for(let i=1;i<limits.length;i++){
  const a=limits[i-1],b=limits[i],x=(a+b)/2
  metal(x,7.57,-.85,b-a-.006,.419,.127,0x727984)
  for(const dx of [-1,0,1])for(const y of [7.417,7.687])
   rod(x+dx,y,-.778,.025,.018,.025,edge,0,Math.PI/2)
  if(i<4)for(let j=0;j<8;j++)
   rod(b-.014,7.385+.053*j,-.781,.016,.013,.016,edge,0,Math.PI/2)
  metal(x,7.352,-.86,b-a,.017,.105,iron)
  // 写真1・6の水平目地を壁面に逆投影。中央の約0.45 m間隔と上下の端数を分ける。
  const levels=[3.369,3.494,3.944,4.394,4.844,5.294,5.744,6.194,6.644,7.094,7.344]
  for(let j=1;j<levels.length;j++){
   const lo=levels[j-1],hi=levels[j]
   wall(x,(lo+hi)/2,-.912,b-a-.001,hi-lo-.004,.016,0x9c9b9c)
   if(j>1)wall(x,lo,-.913,b-a-.001,.004,.014,0x66676a)
  }
 }
 // 庇は棟全体に連続する元の勾配面を残し、その直下で山と谷を折る。
 const pos=[],indices=[]
 const vertex=(x,z,h)=>pos.push(x,3.305+.0415*(z+.597)-h,z)
 for(let i=1;i<limits.length;i++){
  const a=limits[i-1],b=limits[i]
  const n=Math.round((b-a)/.114),pitch=(b-a)/n
  for(let j=0;j<=4*n;j++){
   const k=pos.length/3
   const x=a+(Math.floor(j/4)+[0,.23,.56,.79][j%4])*pitch
   const h=[0,.031,.031,0][j%4]
   vertex(x,-.596,h);vertex(x,.487,h)
   if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
  }
  metal((a+b)*.5,3.341,.494,b-a,.047,.014,steel)
  for(const d of [-1,1]){
   const l=d===1?a+.075:b-.075,r=d===1?b-.075:a+.075
   rod.bar(V(l,3.495,.805),V(r,3.515,-.183),.009,steel)
  }
  // 立面と斜めの2画像で確認できる上下の支持位置。
  metal(a,3.243,-.055,.065,.093,1.083,iron,0,-.0415)
  metal(a,3.191,-.055,.085,.012,1.083,steel,0,-.0415)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(indices)
 const folds=new T.Mesh(g.toNonIndexed(),light.material(10,null,[.202,.231,.273]))
 folds.geometry.computeVertexNormals()
 folds.name='折板の軒天'
 parent.add(folds)
}

function cases({box,metal,white,wall,rod}){
 // 掲示写真・標章そのものは入れない。実写で見える白い面、下端の見切り、両側の角材。
 wall(20.302,1.572,-.95,3.094,3.198,.056,0x797b81)
 for(const [l,r,u] of [[10.282,12.977,12.849],[18.84,21.536,18.968]]){
  const x=(l+r)/2
  box(x,1.671,-.9075,r-l,3.0,.029,iron)
  white(x,1.688,-.884,r-l,2.966,.018,0xf3f5fa)
  metal(x,.188,-.884,r-l,.034,.024,0x363942)
  metal(u,1.584,-.746,.075,3.172,.075,0xaaa69d)
  const d=u<15?-1:1
  for(const y of [.243,1.68]){
   metal(u+d*.027,y,-.828,.021,.045,.093,steel)
   metal(u+d*.06,y,-.868,.085,.045,.013,steel)
   rod(u+d*.081,y,-.855,.019,.013,.019,iron,0,Math.PI/2)
  }
 }
 // 外壁と側面の折り返し、中央の細い柱の濃色見切り。
 wall(15.906,1.671,-1.756,.39,3.396,1.669,0x82838a)
 for(const s of [-1,1]){
  metal(15.906+s*.139,1.581,-.883,.083,3.171,.077,0x494e58)
  metal(15.906+s*.084,1.581,-.903,.023,3.171,.036,steel)
 }
}

function entries({box,metal,rod}){
 for(const [left,right] of bays){
  const x=(left+right)/2,w=right-left
  box(x,3.31,-1.745,w,.116,1.57,iron)
  for(let j=0;j<23;j++)metal(x+(j-11)*.112,3.24,-1.81,.048,.026,1.422,0x363a42)
  metal(x,3.183,-1.009,w,.138,.175,0x383f49)
  metal(x,3.151,-2.592,w,.204,.142,iron)
  // 実写1・5・6・7で上枠の前に見える横金物。内部の機構は未確認。
  const track=x<16?14.375:17.334
  metal(track+.226,3.18,-2.509,.452,.019,.024,edge)
  metal(track+.085,3.199,-2.508,.027,.022,.026,steel)
  metal(x,.012,-2.592,w,.024,.19,edge)
  // 点群の左の奥壁上端、右の最奥部の上端までは外から見通せる。
  const cap=x<16?3.435:3.92
  for(const s of [-1,1]){
   const side=x+s*w/2
   if(side<13.1||side>18.7)box(side+s*.038,1.67,-1.7815,.076,3.394,1.719,0x555964)
   metal(side-s*.046,1.549,-.953,.091,3.13,.111,0x616771)
   metal(side-s*.045,1.522,-2.592,.09,3.054,.142,0x454951)
   // 扉は点群で見える開いた状態のまま。開閉の演出はしない。
   const u=side-s*.153,len=(w-.19)*.5
   const z=-2.515+len*.5
   box(u,1.543,z,.065,2.999,len,0x464b53)
   metal(u,1.543,z+len*.5,.069,2.999,.009,0x555c62)
   for(const y of [.218,1.474,2.855]){
    rod(u+s*.049,y,-2.515,.044,.133,.044,edge)
    metal(u-s*.015,y,z+len*.5+.008,.029,.126,.007,steel)
   }
   const handle=z+len*.5-.108
   for(const y of [.954,1.315])rod(u-s*.066,y,handle,.081,.025,.025,edge,0,0,Math.PI/2)
   rod(u-s*.103,1.136,handle,.031,.389,.031,edge)
   box(side+s*.038,(cap+.024)/2,-3.7055,.076,cap-.024,2.125,0x181a1f)
  }
  if(x<16)box(x,.012,-3.7255,w,.024,2.085,0x31333b)
  box(x,cap+.02,-3.7155,w,.04,2.105,black)
  box(x,(3.253+cap)/2,-2.642,w,cap-3.253,.042,0x14141b)
  box(x,.005,-1.703,w,.01,1.596,0x747677)
 }
 box(14.373,.065,-4.677,2.676,.081,.046,iron)
 metal(14.373,.028,-4.472,2.676,.008,.053,steel)
}

const poles=[[17.74,-6.69],[17.449,-8.689],[17.158,-10.69]]
const basket=[-.256,-.402]
function floorReflection(g,light,x,z,w,d){
 // 鏡像を床以外に描かない。床から反射した視線と各支柱の距離、交点高から
 // 細い縦反射を求める。実写1・6で輪郭が消える幅を参照した近似。
 const mat=light.material(5,null,[1.05,1.,.93])
 mat.uniforms.standPos={value:poles.map(([u,v])=>new T.Vector2(u,v))}
 mat.uniforms.binOffset={value:new T.Vector2(...basket)}
 mat.fragmentShader=mat.fragmentShader.replace('void main(){',`
 uniform vec2 standPos[3],binOffset;
 void main(){`).replace('if(any(isnan(result))',`
 if(n.y>.9&&dist<32.){
   vec2 axisX=vec2(-.9590849,-.2831188),axisZ=vec2(.2831188,-.9590849);
   vec2 dp=P.xz-vec2(84.76431,121.28131);
   vec2 xy=vec2(dot(dp,axisX),dot(dp,axisZ));
   vec2 r=-vec2(dot(view.xz,axisX),dot(view.xz,axisZ));
   float rr=max(.0001,dot(r,r)),shadow=0.,glint=0.;
   for(int j=0;j<3;j++){
     vec2 q=standPos[j]-xy;
     float t=dot(q,r)/rr;
     float h=t*view.y;
     float radius=.031+.046*max(t,0.);
     float atten=.031/radius;
     float across=length(q-r*t)/radius;
     glint+=atten*exp(-across*across)*step(0.,t)*(1.-smoothstep(.72,1.07,h));
     shadow+=exp(-dot(q,q)*93.);
     if(j==2)continue;
     q+=binOffset;
     t=dot(q,r)/rr;
     h=t*view.y;
     vec2 b=abs(q-r*t);
     glint+=.68*step(0.,t)*(1.-smoothstep(.126,.253,b.x))*
            (1.-smoothstep(.109,.218,b.y))*(1.-smoothstep(.16,.34,h));
     vec2 delta=max(vec2(0.),abs(q)-vec2(.183,.134));
     shadow+=exp(-dot(delta,delta)*91.);
   }
   float fresnel=.04+.96*pow(1.-sat(view.y),5.);
   result*=1.-.34*sat(shadow);
   result+=vec3(.095,.091,.084)*sat(glint)*(.34+.66*fresnel)*(1.-smoothstep(23.,32.,dist));
 }
 if(any(isnan(result))`)
 const floor=batch(g,mat)
 floor(x,.012,z,w,.024,d,0x343438)
 floor(17.42825,.012,-3.7255,2.6541,.024,2.085,0x343438)
 floor.add().name='右開口の床と反射'
}

// 屋外から開いた扉越しに見える範囲。閉じていた右開口を実測した奥の面まで通す。
function reveals({g,light,box}){
 // 実写3・5に共通する左奥壁上部の暖色の明暗。光源座標・光度は仮定しない。
 const paint=light.material(9,null,[1.077,1.114,1.169])
 paint.fragmentShader=paint.fragmentShader.replace('if(any(isnan(result))',`
  float bayX=dot(P.xz-vec2(84.76431,121.28131),vec2(-.9590849,-.2831188));
  vec2 spread=vec2((bayX-14.22)/.92,(P.y-2.99)/1.09);
  result+=base*vec3(.518,.381,.26)*power*exp(-dot(spread,spread));
  if(any(isnan(result))`)
 const wall=batch(g,paint)
 wall(14.373,1.7295,-4.727,2.676,3.411,.054,0x77736c)
 wall.add().name='左開口の奥壁'
 // 側面の襞。公式VRで追える谷の数と点群の見込みから、上下に連続する曲面を組む。
 const position=[],index=[]
 const samples=12*12
 for(let j=0;j<=samples;j++){
  const t=j/samples,x=15.552+.051*Math.cos(t*24*Math.PI),z=-2.795-1.89*t
  position.push(x,.043,z,x,3.435,z)
  const k=2*j
  if(j)index.push(k-2,k-1,k,k,k-1,k+1)
 }
 const pleats=new T.BufferGeometry()
 pleats.setAttribute('position',new T.Float32BufferAttribute(position,3))
 pleats.setIndex(index)
 pleats.computeVertexNormals()
 const fabric=new T.Mesh(pleats,light.material(5,null,[.177,.173,.194]))
 fabric.name='左奥のカーテン'
 g.add(fabric)
 // 奥壁は z=-14.24 付近に集中。左右端・上部は観測の途切れるところを暗く遮蔽。
 const l=15.49,r=21.39,front=-4.768,back=-14.24
 const x=(l+r)/2,z=(front+back)/2,w=r-l,d=front-back
 box(x,1.97,back-.025,w,3.9,.05,0x26242b)
 floorReflection(g,light,x,z,w,d)
 box(x,3.94,z,w,.04,d,0x0e0c12)
 for(const side of [l-.021,r+.021])box(side,1.97,z,.042,3.9,d,0x111116)
 for(const [a,b] of [[l,16.45],[18.755,r]])box((a+b)/2,1.972,front-.021,b-a,3.896,.042,0x15141c)
 // 入口に見える暗色の敷物。端と閾の間を床面として残す。
 for(const u of [14.373,17.428])box(u,.027,-3.108,1.852,.006,.733,0x14151c)
 // 実写1・6の白い支柱。実写1の籠は足元にも点群のある手前2個だけ。
 const aluminium=light.material(5,null,[.665,.654,.66])
 aluminium.fragmentShader=aluminium.fragmentShader.replace('if(any(isnan(result))',`
   result+=base*vec3(.254,.227,.198)*power;
   if(any(isnan(result))`)
 const stands=batch(g,aluminium)
 for(const [i,[u,v]] of poles.entries()){
  stands(u,.483,v,.062,.918,.062,0x99989a)
  stands.bar(V(u,.929,v),V(u-.244,1.031,v),.057,0xb2afb1,.061)
  if(i>1)continue
  const cx=u+basket[0],cz=v+basket[1]
  // 四辺、上下の縁と格子は別部材。奥の不明瞭な内容物は置かない。
  stands(cx,.032,cz,.372,.016,.273,0x898a92)
  for(const sign of [-1,1]){
   for(let j=0;j<7;j++){
    const h=.046+.036*j
    const depth=.135+j*.003,width=.185+j*.004
    stands(cx,h,cz+sign*depth,width*2,.009,.01,0xacabb1)
    stands(cx+sign*width,h,cz,.01,.009,depth*2,0xacabb1)
   }
   for(let j=-5;j<=5;j++){
    const t=j/5
    stands.bar(V(cx+t*.183,.044,cz+sign*.135),V(cx+t*.209,.27,cz+sign*.153),.008,0xb6b5ba)
   }
   for(let j=-3;j<=3;j++){
    const t=j/4
    stands.bar(V(cx+sign*.185,.044,cz+t*.135),V(cx+sign*.209,.27,cz+t*.153),.008,0xb6b5ba)
   }
   stands(cx,.277,cz+sign*.156,.444,.024,.022,0xb4b2b7)
   stands(cx+sign*.211,.277,cz,.022,.024,.294,0xb4b2b7)
  }
 }
 stands.add().name='右開口から見える支柱と籠'
}

// 点群で地表から上まで連続した案内板と、待機列の外側2列。
// 可動物の位置は計測時に固定。中央は足元の幅と列間隔が両立する確証を得られず保留。
const lanes=[
 [[13.11,.794],[13.099,2.337],[13.102,3.9],[13.084,5.357]],
 [[16.012,.985],[16.021,2.475],[16.007,3.834],[16.045,5.176]]
]
function forecourt({g,light,metal,white}){
 const x=17.424,z=.452
 const face=z+.019
 // 実写1、3、5、7の白い縦板と床に載る平板。追加の貼り紙は日で違う。
 metal(x,.008,z,.24,.016,.286,0xbec1c3)
 white(x,.733,z,.222,1.434,.038,0xf4f5fa)
 // 汎用の斜線入り円。赤十字標章、小さな英文と臨時の貼り紙は含めない。
 const sign=new T.Shape()
 const r=.0525
 sign.absarc(0,0,r,0,Math.PI*2,false)
 // 印刷の交差部分が二重にならないよう、斜線の両側をそれぞれくり抜く。
 const hole=r-.006,a=Math.asin(.003/hole)
 for(const side of [0,Math.PI]){
  const p=new T.Path()
  p.absarc(0,0,hole,side-Math.PI/4+a,side+3*Math.PI/4-a,false)
  p.closePath()
  sign.holes.push(p)
 }
 const red=light.material(9,null,[.714,.185,.189])
 red.polygonOffset=true;red.polygonOffsetFactor=-1;red.polygonOffsetUnits=-2
 const stamp=new T.Mesh(new T.ShapeGeometry(sign,32),red)
 stamp.name='出口の案内板の斜線入り円'
 stamp.position.set(x,1.345,face+.0004)
 g.add(stamp)
 // 円盤、軸、ベルトの巻取り部。接触位置は既存地面の実ジオメトリを使用。
 const inox=light.material(10,null,[1,1,1])
 // 実写3で丸い台座の中心を通る細長い反射と、軸に沿う縦長の明暗が確認できる。
 // 平らな台座のヘアラインを同心円とし、既存の金属反射関数へ接線を渡す。
 inox.vertexShader='varying vec3 radial;\n'+inox.vertexShader.replace('U=uv;',`
    radial=mat3(modelMatrix)*vec3(position.x,0.,position.z);
    U=uv;`)
 inox.fragmentShader='varying vec3 radial;\n'+inox.fragmentShader
   .replace('vec3(.623,0.,.782):cross(n,vec3(0.,1.,0.))','vec3(radial.z+1e-6,0.,-radial.x):cross(n,vec3(0.,1.,0.))')
   .replace('if(any(isnan(result))',`
    vec3 tangent=normalize(vec3(radial.z+1e-6,0.,-radial.x));
    if(n.y>.95){
      vec3 reflected=reflect(-view,n);
      float lobe=dot(tangent,reflected);
      float polish=exp(-lobe*lobe*53.)*(1.-smoothstep(.036,.153,fwidth(lobe)));
      result+=mix(vec3(.26,.254,.236),vec3(.082,.064,.04),power)*polish;
    }else if(abs(n.y)<.09){
      float f=abs(dot(view,n));
      result*=.79+.31*smoothstep(.03,.78,f);
      result+=vec3(.166,.157,.14)*exp(-abs(f-.814)*19.)*(1.-smoothstep(.08,.4,fwidth(f)));
    }
    if(any(isnan(result))`)
 const post=batch(g,inox,new T.CylinderGeometry(.5,.5,1,32))
 const belt=batch(g,light.material(5,null,[1,1,1]))
 for(const line of lanes){
  for(const [i,[u,v]] of line.entries()){
   post(u,.008,v,.326,.016,.326,0xbab8b1)
   post(u,.359,v,.046,.686,.046,0xbcb9b2)
   post(u,.757,v,.073,.110,.073,0xada99f)
   if(!i)continue
   const [u0,v0]=line[i-1]
   const dx=u-u0,dz=v-v0
   const span=Math.hypot(dx,dz)
   const yaw=Math.atan2(dx,dz)
   belt((u+u0)/2,.753,(v+v0)/2,.006,.052,span-.072,0x222325,yaw)
  }
 }
 post.add().name='待機列の外側の支柱'
 belt.add().name='待機列の外側の帯'
}

function fixtures({box,metal,rod,lens}){
 for(const x of lamps)for(const s of [-1,1]){
  // 上は梁の広場側、下は庇の付け根に近い位置。器具座標で発光面と筐体を分離。
  const bracket=x+s*.126
  metal(bracket,3.538,.86,.065,.156,.028,steel)
  metal(bracket,3.628,.816,.153,.031,.083,iron)
  for(const y of [3.497,3.572])rod(bracket,y,.881,.023,.014,.023,edge,0,Math.PI/2)
  metal(x+s*.095,3.157,-.345,.189,.023,.062,iron)
  // 吊り棒と折板の交点は山側・谷側で異なる。
  const top=x===lamps[0]&&s<0 ? 3.318 : s<0 ? 3.301 : 3.285
  rod(x+s*.153,(top+3.165)/2,-.345,.021,top-3.165,.021,edge)
  for(const up of [false,true]){
   const o=V(x+s*(up ? .157 : .165),up ? 3.752 : 3.024,up ? .809 : -.346)
   const yaw=s*(up ? .51 : .44),pitch=up ? 1.012 : .482
   const angle=new T.Euler(pitch,yaw,0,'YXZ')
   const forward=up?-1:1
   function part(fn,u,v,w,dx,dy,dz,c){
    const p=V(u,v,w*forward).applyEuler(angle).add(o)
    fn(p.x,p.y,p.z,dx,dy,dz,c,yaw,pitch)
   }
   part(box,0,0,0,.245,.192,.087,black)
   part(metal,0,0,.049,.252,.201,.011,iron)
   part(lens,0,0,.056,.219,.169,.004,0xfff9e8)
   for(const dir of [-1,1]){
    part(metal,dir*.129,0,0,.009,.17,.095,steel)
    const pivot=V(dir*.12,0,0).applyEuler(angle).add(o)
    const base=up?V(bracket+dir*.069,3.639,.816):V(x+s*.153+dir*.036,3.151,-.345)
    metal.bar(base,pivot,.013,up?steel:iron,.017)
    for(const offset of [-.032,.032])part(box,dir*.135,offset,0,.004,.016,.016,black)
   }
   if(!up)for(let j=-4;j<=4;j++)part(metal,0,j*.017,.059,.214,.0016,.002,0xb9b9b3)
  }
 }
}

function lettering({g,light,letters}){
 // 文字は写真から切り出さず輪郭を三角形化。ケース前面と同じ高さに置いた印刷層。
 const red=light.material(9,null,[.873,.108,.162])
 const ink=light.material(9,null,[.155,.14,.158])
 for(const mat of [red,ink]){
  mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 }
 const labels=[
  // 実写1・3・7で比較できる2行。英語の行は未収録。
  ['出口/こちらは',17.424,1.256,.119,.027,ink,.4714],
  ['出口/出口です',17.424,1.219,.122,.027,ink,.4714],
  ['奥壁/International Red Cross and Red Crescent',14.493,1.62,1.056,.042,ink,-4.6994],
  ['奥壁/Movement Pavilion',14.493,1.534,.482,.042,ink,-4.6994],
  ['奥壁/April 13-October 13, 2025',14.493,1.464,.628,.042,ink,-4.6994],
  ['P31',11.536,2.63,.179,.093,red],
  ['国際赤十字・赤新月運動館',11.536,2.319,2.218,.168,red],
  ['International Red Cross and Red Crescent',11.536,2.144,2.207,.099,red],
  ['Movement Pavilion',11.536,2.033,1.048,.092,red],
  ['人間を救うのは、人間だ。',20.261,1.747,1.458,.125,ink],
  ['The Power of Humanity',20.261,1.597,.941,.078,ink],
 ]
 function add(geometry,mat,name,z=-.8744){
  const m=new T.Mesh(geometry,mat)
  m.name=name
  m.position.z=z
  g.add(m)
 }
 for(const [label,x,y,w,h,mat,z] of labels){
  const [width,height,contours]=printContours[label]||letters[label]
  const shapes=contours.map(path=>{
   const [outer,...inner]=path.map(values=>{
    const pts=[]
    for(let i=0;i<values.length;i+=2)pts.push(new T.Vector2(
      x+(values[i]/width-.5)*w,y+(values[i+1]/height-.5)*h))
    return pts
   })
   const shape=new T.Shape(outer)
   shape.holes=inner.map(loop=>new T.Path(loop))
   return shape
  })
  add(new T.ShapeGeometry(shapes),mat,label,z)
 }
 for(const y of [2.562,2.698])add(new T.PlaneGeometry(.206,.004).translate(11.536,y,0),red,'区画番号の罫線')
 // 公式VRと実写1・5で見える奥壁上部の線。下部の標章・細字は含めない。
 const band=light.material(9,null,[.534,.046,.082])
 for(const [a,b,c,w] of [
  [[13.04,3.04],[14.324,3.163],[15.7,2.415],.035],
  [[14.221,3.424],[14.801,3.035],[15.7,2.847],.016]
 ]){
  const line=new T.QuadraticBezierCurve(...[a,b,c].map(v=>new T.Vector2(...v)))
  const path=new T.Shape()
  path.moveTo(a[0],a[1]+w/2)
  for(const p of line.getPoints(32))path.lineTo(p.x,p.y+w/2)
  for(const p of line.getPoints(32).reverse())path.lineTo(p.x,p.y-w/2)
  path.closePath()
  const m=new T.Mesh(new T.ShapeGeometry(path),band)
  m.position.z=-4.698
  g.add(m)
 }
}

function illuminate({light,local}){
 // 光色は点灯実写からの相対調整。時刻・配光の製品仕様は未確認。
 const axis=(y,z)=>[.2831188*z,y,-.9590849*z]
 for(const x of lamps){
  light.rig.line(local(x-.19,3.795,.769),local(x+.19,3.795,.769),[1.68,1.29,.79],4.45,.716,0,axis(.85,-.54))
  light.rig.line(local(x-.174,2.986,-.303),local(x+.174,2.986,-.303),[1.7,1.336,.864],4.06,.63,0,axis(-.9,.38))
 }
}

export function redCrossFacade(parent,light,local,letters){
 const g=new T.Group()
 g.name='国際赤十字・赤新月運動館　外装'
 parent.add(g)
 const steelMat=light.material(10,null,[1,1,1])
 const box=batch(g,light.material(5,null,[1,1,1]))
 const metal=batch(g,steelMat)
 const cladding=light.material(9,null,[1.18,1.175,1.19])
 // 写真1・5・6で外壁に見える濃淡。模様そのものを転写せず、粒度とコントラストだけを近似する。
 const grain=`
 float grainHash(vec2 p){
  vec3 t=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z)-.5;
 }
 float variation(vec2 h){
  vec2 i=floor(h),q=fract(h);
  q=q*q*(3.-2.*q);
  return mix(mix(grainHash(i),grainHash(i+vec2(1,0)),q.x),
     mix(grainHash(i+vec2(0,1)),grainHash(i+vec2(1)),q.x),q.y);
 }
 `
 cladding.fragmentShader=cladding.fragmentShader.replace('void main(){',grain+'void main(){').replace('vec3 base=tint*col;',`
  vec2 along=vec2(-.9590849,-.2831188);
  vec2 depth=vec2(.2831188,-.9590849);
  vec2 tileUV=abs(n.y)>.5?P.xz:vec2(dot(P.xz,abs(dot(n.xz,along))>.6?depth:along),P.y*1.19);
  float pixel=max(fwidth(tileUV.x),fwidth(tileUV.y));
  float roughWall=.211*variation(tileUV*8.)+.276*variation(tileUV*24.)*(1.-smoothstep(.014,.048,pixel))
                 +.279*variation(tileUV*55.)*(1.-smoothstep(.004,.016,pixel));
  vec3 base=tint*col*(1.+roughWall*(1.-smoothstep(.056,.153,pixel)));`)
 const wall=batch(g,cladding)
 const white=batch(g,light.material(9,null,[1.086,1.147,1.255]))
 const rod=batch(g,steelMat,new T.CylinderGeometry(.5,.5,1,12))
 const lens=batch(g,incandescent(light,[1,.798,.479],2.37,1.21))
 const kit={g,light,letters,local,box,metal,wall,white,rod,lens}
 structure(kit)
 cases(kit)
 entries(kit)
 reveals(kit)
 forecourt(kit)
 fixtures(kit)
 lettering(kit)
 illuminate(kit)
 for(const [name,fn] of Object.entries({外装:box,取付金具:metal,外壁:wall,掲示面:white,丸金物:rod,投光器:lens}))fn.add().name=name
}
