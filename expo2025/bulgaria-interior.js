// S12 「現在」の展示。入口からの点群の連続線、施工側3-7とDSCF6999、
// 4Kの15秒と別撮影の50秒・100秒の順に形状を照合。寸法・照明は写真比率を含む。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {exhibitParts} from './exhibit-parts.js'
import {bulgariaPose,displays,seats,forecourt,futureWall,futureDoor} from './exhibit-route.js'

// 三本目の柱と丸椅子は竣工写真3-7から。天井の環が既知の二本の真上に来るため、その間隔と側壁で三本目を決めた。
// 通行判定は exhibit-route.js の seats が正。そちらへ三本目が加われば同じ座標を使う。
const trees=seats.length>2?seats:[...seats,[5.45,3.85]]
const stools=[[3.95,4.72],[4.62,5.42],[5.36,5.6]]
// 長椅子の中心線。来場記2の4枚目を正面の方立で測位し、床の帯とほぼ平行に置き直す。
const lounge=t=>[3.5-.33*t,5.35+3.65*t]
const hash=(i,j=0)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}
const glsl=v=>v.toFixed(4)
// 位置の同じ頂点の法線をまとめ、面を増やさずに曲面をなめらかに見せる。pickが真の頂点だけが対象。
function soften(geometry,pick){
 const {position:p,normal:n,uv}=geometry.attributes,groups=new Map()
 for(let i=0;i<p.count;i++){
  if(!pick(uv.getX(i)))continue
  const key=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(i)
 }
 for(const list of groups.values()){
  const [a]=list;let x=0,y=0,z=0
  for(const i of list){
   const s=n.getX(i)*n.getX(a)+n.getY(i)*n.getY(a)+n.getZ(i)*n.getZ(a)<0?-1:1
   x+=s*n.getX(i);y+=s*n.getY(i);z+=s*n.getZ(i)
  }
  const l=Math.hypot(x,y,z)||1
  for(const i of list)n.setXYZ(i,x/l,y/l,z/l)
 }
}
// 滑らかな濃淡。漆喰のこて跡と投影の細い筋で共用する。
const softNoise=`
 float fleck(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
 }
 float soft(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return mix(mix(fleck(i),fleck(i+vec2(1.,0.)),f.x),mix(fleck(i+vec2(0.,1.)),fleck(i+vec2(1.,1.)),f.x),f.y);
 }
`

export function bulgariaInterior(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-77-0')
 if(!base||!meshes.some(m=>m.name==='S12 入口二枚戸の押縁とガラス')||meshes.exhibitView)return
 const {batch,material}=exhibitParts(meshes,base,light,bulgariaPose,77)
 const wall=batch(),show=batch(),furn=batch(),roof=batch()
 const white=[.96,.939,.894],red=[.875,.06,.107],metal=[.255,.241,.243],grey=[.78,.79,.788],dark=[.088,.083,.108],steel=[.75,.75,.75]
 // 吊り棒。上から見る場所はないので、側面と下の小口だけを描く。
 function bar(into,color,x,d,low,high,w){
  const h=w*.5,c=[[x-h,d-h],[x+h,d-h],[x+h,d+h],[x-h,d+h]]
  for(let i=0;i<4;i++)into.panel(color,c[i],c[(i+1)%4],low,high)
  into.face(color,c.map(([u,v])=>[u,low,v]))
 }
 // 二点を結ぶ細い丸鋼（四角断面で近似）。
 function rod(into,color,a,b,w){
  const e=b.map((v,i)=>v-a[i]),l=Math.hypot(...e),f=e.map(v=>v/l)
  const s=Math.abs(f[1])>.9?[1,0,0]:[0,1,0],cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]
  const m=cross(f,s),k=Math.hypot(...m),r=m.map(v=>v/k*w*.5),t=cross(f,r)
  const at=(p,i)=>p.map((v,n)=>v+(i&1?-1:1)*r[n]+(i&2?-1:1)*t[n])
  for(const [i,j] of [[0,1],[1,3],[3,2],[2,0]])into.face(color,[at(a,i),at(b,i),at(b,j),at(a,j)])
 }
 const length=[0]
 for(let i=1;i<displays.length;i++){
  const [u,d]=displays[i-1],[x,z]=displays[i]
  length.push(length[i-1]+Math.hypot(x-u,z-d))
 }
 const total=length.at(-1),shape=new T.Shape()
 shape.moveTo(0,.27);shape.lineTo(total,.27);shape.lineTo(total,6.2);shape.lineTo(0,6.2);shape.closePath()
 function toRoom(a,y,out=0){
  let j=1;while(j<length.length-1&&a>length[j])j++
  const [u,d]=displays[j-1],[x,z]=displays[j],w=length[j]-length[j-1]
  const t=(a-length[j-1])/w
  return [u+t*(x-u)+out*(z-d)/w,y,d+t*(z-d)-out*(x-u)/w]
 }
 // 円の間隔は壁に沿う展開長。小径と大径を同列でずらす。上下の半球も穴の奥から立ち上げる。
 const rows=[
  [1.48,[[1.84,.23],[2.84,.355]]],
  [2.73,[[1.65,.25],[2.33,.22],[3.14,.39]]],
  [3.97,[[1.55,.21],[2.18,.4],[3.22,.235]]],
  [5.17,[[1.98,.43],[2.9,.225]]],
  [6.39,[[2.57,.44],[3.48,.24]]],
  [7.59,[[2.03,.25],[2.96,.43]]],
  [8.81,[[2.12,.43],[3.06,.23]]],
  [10.0,[[1.55,.22],[2.25,.235],[3.12,.4]]],
  [11.2,[[1.8,.39],[2.72,.223]]],
  // 別撮影100秒では壁の右端に大きな円、その下に小窓が縦に二つ並ぶ。
  [12.55,[[1.01,.188],[1.56,.213],[2.33,.36],[3.12,.203]]]
 ]
 let count=0
 function aperture(s,y,r,kind){
  const hole=new T.Path(),steps=32
  hole.absarc(s,y,r,0,2*Math.PI,true);shape.holes.push(hole)
  // 曲面に沿う穴の周と奥の画面を接続する。点群線の折れ目で隙間が開かないよう内周を共有。
  const sample=(i,k,h)=>{
   const a=2*Math.PI*i/steps
   return toRoom(s+k*r*Math.cos(a),y+k*r*Math.sin(a),h)
  }
  const depth=kind===0?-.066:-.098
  for(let i=0;i<steps;i++){
   const front=[sample(i,1,0),sample(i+1,1,0)],back=[sample(i,.96,depth),sample(i+1,.96,depth)]
   wall.face(kind===0?dark:kind===1?[.6,.33,.33]:[.74,.69,.68],[...front,back[1],back[0]])
   if(kind===0){
    const uv=j=>[Math.cos(j*Math.PI*2/steps),Math.sin(j*Math.PI*2/steps)]
    show.face([count/24,.1,.9],[toRoom(s,y,depth),...back],[[0,0],uv(i),uv(i+1)])
   }else{
    // 4Kの15秒と来場記2の4枚目。球の径は穴の約86%で、周りに見込みの底が輪になって残る。
    wall.face(kind===1?[.5,.23,.235]:[.7,.65,.635],[...back,sample(i+1,.86,depth),sample(i,.86,depth)])
    for(let j=0;j<4;j++){
     const arc=(k,l)=>sample(k,.86*Math.cos(l*Math.PI/8),depth+r*.82*Math.sin(l*Math.PI/8))
     const pts=[arc(i,j),arc(i+1,j),arc(i+1,j+1)],mark=[[1+j/4,0],[1+j/4,0],[1.25+j/4,0]]
     if(j<3){pts.push(arc(i,j+1));mark.push([1.25+j/4,0])}
     wall.face(kind===1?red:white,pts,mark)
    }
   }
  }
  if(kind===0)count++
 }
 for(const [s,row] of rows)for(const [y,r]of row)aperture(s,y,r,0)
 for(const [s,y,r]of [[13.26,1.55,.274],[.79,1.1,.35],[2.15,.88,.27],[3.47,1.01,.34],[4.72,.76,.26],[5.98,1.07,.405],[7.39,.72,.263],[8.84,1.17,.36],[10.51,.85,.25],[11.85,1.37,.31]])aperture(s,y,r,1)
 for(const [s,y,r]of [[1.16,3.8,.28],[2.29,4.2,.33],[3.46,3.99,.228],[4.39,4.42,.33],[5.39,3.8,.245],[6.6,4.37,.315],[7.87,3.93,.25],[9.03,4.43,.384],[10.45,4.04,.29],[11.62,3.59,.33]])aperture(s,y,r,2)
 // 展開図の三角形は点群線の区切りごとに切り分けてから曲面へ移す。
 function clip(poly,edge,side){
  const result=[]
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],inside=side*(p[0]-edge)>=0,next=side*(q[0]-edge)>=0
   if(inside)result.push(p)
   if(inside!==next){const t=(edge-p[0])/(q[0]-p[0]);result.push([edge,p[1]+t*(q[1]-p[1])])}
  }
  return result
 }
 const plane=new T.ShapeGeometry(shape,16),a=plane.attributes.position,I=plane.index.array
 for(let i=0;i<I.length;i+=3){
  const tri=[0,1,2].map(j=>[a.getX(I[i+j]),a.getY(I[i+j])])
  const lo=Math.min(...tri.map(p=>p[0])),hi=Math.max(...tri.map(p=>p[0]))
  for(let j=1;j<length.length;j++){
   if(hi<=length[j-1]||lo>=length[j])continue
   const v=clip(clip(tri,length[j-1],1),length[j],-1)
   if(v.length>=3)wall.face(white,v.map(([x,y])=>toRoom(x,y)))
  }
 }
 plane.dispose()
 // 奥の低い回り壁は施工写真で無地。正面越しに別の円が見えても同じ展示を重ねない。
 const rear=[[-.54,15.05],[.55,14.95],[1.25,14.75],[1.56,14.36],[3.13,14.32],[4.11,14.03],[5.54,13.78],[6.68,13.04]]
 for(let i=1;i<rear.length;i++)wall.panel(white,rear[i-1],rear[i],.27,4.86)
 // 4Kの24秒の灰色の戸と把手。奥の面との間に通路を取る。
 wall.panel(white,[.52,10.8],[.52,11.37],.27,4.9)
 wall.panel(white,[.52,11.37],[.52,12.91],2.58,4.9)
 wall.panel(white,[.52,12.91],[.52,14.92],.27,4.9)
 for(const d of [11.37,12.91])wall.panel(grey,[.13,d],[.52,d],.27,2.58)
 wall.strip(dark,[.13,12.14],[.52,12.14],2.58,1.54)
 wall.strip([.504,.489,.506],...futureDoor,.27,.049,2.29)
 wall.strip(white,[1.216,11.418],[1.277,11.427],1.31,.072,.232)
 // 端の赤い半球は、開いた戸より手前で曲壁と同時に見える。
 wall.panel(white,[-.54,15.05],[-6.59,15.05],.27,4.86)
 wall.panel(white,[-6.58,.05],[-6.58,15.07],.26,6.39)
 // 来場記2の10枚目と外装の公式形状。内張りは窓の下で止まり、奥の外壁に同じ幅の高窓が七枚並ぶ。
 wall.panel(white,[6.69,.05],[6.69,14.8],.26,5.35)
 const sill=[.6,.585,.58],bays=[[2.22,3.592],[3.98,5.352],[5.74,7.112],[7.449,8.795],[9.261,10.633],[11.073,12.445],[12.859,14.231]]
 roof.face(sill,[[6.69,5.35,.05],[6.69,5.35,14.8],[7.24,5.35,14.8],[7.24,5.35,.05]])
 roof.panel(sill,[7.24,.05],[7.24,14.8],5.35,5.7)
 roof.panel([.4,.375,.37],[7.24,.05],[7.24,14.8],6.322,7.38)
 for(let i=0;i<=bays.length;i++){
  const a=bays[i-1]?.[1]??.05,b=bays[i]?.[0]??14.8
  roof.panel(sill,[7.24,a],[7.24,b],5.7,6.322)
  if(!bays[i])continue
  roof.panel([0,1,0],[7.24,b],[7.24,bays[i][1]],5.7,6.322)
  roof.panel(metal,[7.225,(b+bays[i][1])*.5-.02],[7.225,(b+bays[i][1])*.5+.02],5.7,6.322)
  if(i)roof.strip(sill,[7.12,(a+b)*.5-.1],[7.12,(a+b)*.5+.1],5.35,.2,1.1)
 }
 // 来場記2の4枚目を測位した正面の筋かい。二間ごとに斜めに渡る。写っていない右半分と戸口の下は描かない。
 for(const [a,b]of [[-1.75,1.842],[-3.54,.052],[-5.335,-1.75],[-7.1,-3.54],[.052,-3.54],[-1.75,-5.335]])
  rod(roof,steel,[a,.3,.12],[b,7.19,.12],.016)
 wall.strip(grey,[-7.09,7.84],[7.12,7.84],.27,15.64)
 roof.strip([.2,.4,.6],[-6.57,7.61],[6.65,7.61],7.38,15.02)
 // 内側の投影面は24、30、45、60秒、施工側のDSCF7096で角と床、天井の位置を比較。
 const projection=batch()
 let arc=0
 for(let i=1;i<futureWall.length;i++){
  const a=futureWall[i-1],b=futureWall[i],t=arc+Math.hypot(b[0]-a[0],b[1]-a[1])
  projection.panel([1,0,0],a,b,.27,4.29,[[arc,0],[t,0],[t,4.02],[arc,4.02]])
  const triangle=y=>[[-2.84,y,10.9],[a[0],y,a[1]],[b[0],y,b[1]]]
  projection.face([0,1,0],triangle(.276))
  projection.panel([0,0,1],a,b,4.29,6.16)
  arc=t
 }
 const doorFront=[.13,11.37],doorBack=[.13,12.91]
 projection.panel([1,0,0],doorBack,doorFront,2.58,4.29,[[arc,2.31],[arc+1.54,2.31],[arc+1.54,4.02],[arc,4.02]])
 projection.face([0,1,0],[[-2.84,.276,10.9],[.13,.276,11.37],[.13,.276,12.91]])
 projection.panel([0,0,1],doorBack,doorFront,4.29,6.16)
 // 来場記1の12・17枚目とDSCF7096。突き当たりの平らな面に両開きの戸の目地が通り、上端と左下から光が漏れる。
 // 引手や表示は読み取れないため付けない。開いた姿の資料もないので閉じたままにする。
 // 目地は面を重ねず投影面の描画に含める。壁の展開長で左縁・合わせ目・右縁の位置を渡す。
 let far=0
 for(let i=1;futureWall[i][0]!==-2.39;i++)far+=Math.hypot(futureWall[i][0]-futureWall[i-1][0],futureWall[i][1]-futureWall[i-1][1])
 far+=Math.hypot(-2.39+4.19,14.91-14.67)
 // 来場記の見上げでは上部の黒帯の先に屋根が見える。細い吊りパイプと金具を分ける。
 const rail=[.02,.03,1],body=[.55,.08,1],lens=[1,1,1],speaker=[.18,.01,1]
 for(const x of [-4.45,-3.02,-1.61]){
  projection.strip(rail,[x,5.09],[x,14.02],5.64,.043,.035)
  for(const d of [6.02,8.62,11.22,13.76])projection.strip(rail,[x-.008,d],[x+.008,d],5.66,.015,1.3)
 }
 for(const [d,l,r]of [[5.41,-5.86,-1.58],[6.82,-6.13,-.76],[9.07,-6.13,.04],[11.31,-6.13,.07],[13.68,-5.5,-.24]]){
  projection.strip(rail,[l,d],[r,d],5.58,.048,.054)
 }
 function projector(x,d,angle,box=false){
  const c=Math.cos(angle),s=Math.sin(angle)
  const pt=(a,h,b)=>[x+c*a+s*b,h,d-s*a+c*b]
  const bar=(ink,w,low,high,z,thick)=>{
   const p=pt(-w*.5,low,z),q=pt(w*.5,low,z)
   projection.strip(ink,[p[0],p[2]],[q[0],q[2]],low,thick,high-low)
   projection.face(ink,[pt(-w*.5,low,z-thick*.5),pt(w*.5,low,z-thick*.5),pt(w*.5,low,z+thick*.5),pt(-w*.5,low,z+thick*.5)])
  }
  bar(rail,.034,5.26,5.63,0,.034)
  bar(rail,.215,5.21,5.31,0,.14)
  if(box){
   bar(speaker,.29,4.66,5.22,0,.33)
   projection.face([.22,0,1],[pt(-.129,4.68,.168),pt(.129,4.68,.168),pt(.129,5.2,.168),pt(-.129,5.2,.168)])
   return
  }
  bar(body,.266,4.74,5.22,0,.45)
  for(let i=0;i<5;i++)bar(rail,.268,4.78+.024*i,4.79+.024*i,-.108,.144)
  bar(rail,.225,4.96,5.198,.237,.038)
  projection.face(lens,[pt(-.105,4.969,.258),pt(.105,4.969,.258),pt(.105,5.179,.258),pt(-.105,5.179,.258)],[[-1,-1],[1,-1],[1,1],[-1,1]])
 }
 for(const [d,left,right]of [[6.82,-5.18,-1.45],[9.07,-5.27,-.83],[11.31,-5.27,-.83],[13.68,-4.51,-1.34]]){
  projector(left,d,1.51);projector(right,d,-1.5)
 }
 for(const [x,d,a]of [[-4.73,5.41,.45],[-2.49,5.41,-.16],[-3.04,13.68,3.14],[-5.56,11.31,1.57],[-.49,9.07,-1.57]])projector(x,d,a,true)
 const caption=showCaption()
 const cinema=projection.mesh('映像室の曲面・暗い天井と投影器',material(`
   vec2 delta=P.xz-vec2(-286.45,15.12);
   float u=dot(delta,vec2(.07565,.997132));
   float d=dot(delta,vec2(.997132,-.07565));
   if(col.r>.5&&col.g>.5){
    float r=length(U);
    tint=vec3(.037,.047,.096)+vec3(.154,.238,.872)*exp(-r*2.5)+vec3(.56,.74,1.18)*exp(-8.*r*r);
    tint+=vec3(.71,.76,1.)*(1.-smoothstep(.12,.26,r));
   }else if(col.b>.5){
    float k=.41+.46*abs(dot(n,normalize(vec3(-.18,.63,.69))))+.19*smoothstep(4.4,5.8,P.y);
    tint=mix(vec3(.12,.119,.14),vec3(.025,.03,.064),on)*k;
    if(col.r>.4)tint=vec3(.71,.723,.78)*k*(1.-.62*on);
    else if(col.g>.01||col.r>.12)tint*=.31;
    tint+=vec3(.04,.09,.25)*exp(-3.3*abs(P.y-4.29))*(.48+.46*sin(d*4.11+u));
   }
   else if(col.g>.5){
    float edge=min(4.,min(abs(u+6.14),abs(u-.04)));
    // DSCF7096の床。壁の映像が視線の方向へ縦にぼけて伸びる。
    vec2 gaze=normalize(P.xz-cameraPosition.xz+vec2(.0001,0.));
    float streak=soft(gaze*9.+17.)*.65+soft(gaze*23.+5.)*.35;
    float shine=(.24+.92*streak*streak*smoothstep(.6,3.2,distance(P,cameraPosition)))*(.54+.59*on);
    tint=mix(vec3(.322,.33,.38),vec3(.039,.053,.126),on);
    tint+=vec3(.151,.229,.386)*shine*(exp(-1.63*edge)+.4*(1.-abs(eye.y)));
    vec2 grid=abs(fract(vec2(u,d)*.81)-.5);
    tint*=.86+.14*smoothstep(.0,.01,min(grid.x,grid.y));
   }else{
    // 12、17枚目。暗い地に縦の細い毛筋が流れ、白い塊は網目のようにつながって所々に集まる。
    vec2 p=U;
    float a=soft(p*vec2(.62,.47)+vec2(3.1,7.4)),b=soft(p*vec2(1.33,1.02)+vec2(11.,4.));
    vec2 v=vec2(p.x+.34*(b-.5)+.17*sin(2.1*p.y+6.*a),p.y);
    // 画素より細くなる筋は平均の明るさへ移す。
    vec2 footprint=abs(dFdx(v))+abs(dFdy(v));
    float fine=1.-smoothstep(.6,1.7,max(footprint.x*27.,footprint.y*7.));
    float coarse=1.-smoothstep(.6,1.7,max(footprint.x*24.,footprint.y*13.));
    float broken=soft(vec2(v.x*23.+v.y*3.,v.y*8.)+4.7);
    float strand=mix(.15,smoothstep(.72,.98,1.-abs(2.*soft(vec2(v.x*29.+1.1*broken,v.y*4.6))-1.))*smoothstep(.34,.7,broken),fine);
    // 白い塊の中は、縦長の細かい網目。格子に沿わないよう座標を傾けて揺らす。
    float net=mix(.33,smoothstep(.55,.96,1.-abs(2.*soft(vec2(v.x*23.+v.y*5.,v.y*12.5-v.x*7.)+.9*broken)-1.))*(.5+.75*broken),coarse);
    // 塊は縦に長く、縁が細かくほつれる。
    float cluster=smoothstep(.53,.65,.6*soft(vec2(p.x*.83+.5*b,p.y*.39)+vec2(5.3,1.7))+.4*b+.16*(soft(p*vec2(6.3,3.1))-.5)+.09*(soft(p*vec2(21.,9.))-.5));
    float drift=.35+.9*soft(p*vec2(.8,.34)+vec2(21.,2.));
    // 上端の30cmほどには映像が届かず、下へ向かって徐々に濃くなる。
    float reach=1.-smoothstep(3.3,3.84,U.y);
    float light=(.03+1.05*strand*drift+cluster*(.17+1.02*net+.2*strand))*reach;
    vec3 ink=mix(vec3(.4,.52,.98),vec3(.62,.8,1.05),cluster)*light;
    float mist=cluster*.7,field=.4+.35*a;
    tint=mix(vec3(.2,.206,.268),vec3(.012,.026,.094),on)+ink;
    tint=mix(tint,vec3(.335,.336,.342),(1.-on)*smoothstep(3.1,4.02,U.y));
    // 設計事例の別の場面。中央上の矩形、右の英語と青紫の映り込み。
    vec2 box=(U-vec2(9.18,2.87))/.642;
    vec2 word=(U-vec2(13.68,2.28))/vec2(1.21,.236);
    float cloud=1.-smoothstep(.39,1.06,abs(p.y-2.21+.26*sin(p.x*2.)));
    vec3 hue=mix(vec3(.019,.4,.904),vec3(.535,.131,.884),.51+.48*cos(2.8*p.x));
    vec3 nightImage=tint+hue*cloud*(field+.267*mist+.56);
    if(abs(box.x)<.5&&abs(box.y)<.5){
     vec2 task=vec2(.25,.529)+box*vec2(.269,.541);
     nightImage=mix(vec3(.033,.061,.129),vec3(1.),texture2D(captionMap,task).a);
    }
    if(abs(word.x)<.5&&abs(word.y)<.5){
     vec2 task=vec2(.75,.105)+word*vec2(.44,.137);
     nightImage=mix(nightImage*.43,vec3(1.09),texture2D(captionMap,task).a);
    }
    tint=mix(tint,nightImage,on);
    tint*=.79+.22*smoothstep(.02,.82,U.y);
    // 突き当たりの両開き戸。左縁・合わせ目・右縁と上端の目地、向こう側から漏れる細い光。
    vec2 leaf=vec2(U.x-${glsl(far+.76)},U.y),thin=fwidth(U);
    if(abs(leaf.x)<.8&&leaf.y<2.12){
     float rail=min(abs(leaf.x),abs(abs(leaf.x)-.75));
     float seam=(1.-smoothstep(.004,.005+thin.x,rail))*min(1.,.011/max(thin.x,.0001))*(1.-step(2.07,leaf.y));
     tint*=1.-.62*seam;
     float head=(1.-smoothstep(.005,.006+thin.y,abs(leaf.y-2.07)))*min(1.,.014/max(thin.y,.0001))*(1.-step(.75,abs(leaf.x)));
     float foot=(1.-smoothstep(.007,.008+thin.y,leaf.y))*(1.-smoothstep(.16,.27,abs(leaf.x+.5)));
     tint=mix(tint,mix(vec3(.63,.6,.56),vec3(.05,.035,.06),on),.8*head);
     tint=mix(tint,vec3(.42,.25,.15),.75*foot);
    }
   }
  `,{captionMap:{value:caption}}),22)
 cinema.material.fragmentShader='uniform sampler2D captionMap;\n'+softNoise+cinema.material.fragmentShader
 // 点群の色と標高に現れる白い前庭。舗装の端とガラス前の砂利を分ける。
 const court=batch()
 const surfacePoint=(x,d,y=0)=>[x,forecourt(x,-d)+y,-d]
 const sections=[0,.51,.84,1.42,2.35,3.5,5.4,9.22,12,13.5,15.32]
 function tile(t,a,b,l,r,y=0){
  court.face(t,[surfacePoint(a,l,y),surfacePoint(b,l,y),surfacePoint(b,r,y),surfacePoint(a,r,y)])
 }
 const tactile=[.965,.659,.195]
 for(let i=1;i<sections.length;i++){
  const l=sections[i-1],r=sections[i]
  const edges=[-6.35,-4.9,-3.56,-1.78,-.02,.14,3.56,5.28,6.93]
  for(let j=1;j<edges.length;j++){
   const a=edges[j-1],b=edges[j]
   tile(l<1.42&&(b<=.14||a>=3.56)?[.36,.365,.378]:[.855,.86,.855],a,b,l,r)
  }
  for(const u of [-6.35,6.93])court.face([.5,.51,.5],[[u,.001,-l],[u,.001,-r],surfacePoint(u,r),surfacePoint(u,l)])
  if(l<.84)continue
  tile(tactile,1.703,2.016,l,r,.004)
  for(let k=-2;k<=2;k++)tile([1.,.767,.302],1.84+k*.061,1.874+k*.061,l,r,.009)
 }
 tile(tactile,.55,3.13,.51,.84,.005)
 for(const u of [-5.43,-3.54,-1.75,5.43]){
  court.strip(dark,[u-.25,-.99],[u+.25,-.99],forecourt(u,-.99),.26,.16)
  court.strip(metal,[u-.2,-.99],[u+.2,-.99],forecourt(u,-.99)+.16,.18,.024)
 }
 court.mesh('前庭の白い舗装と点字の帯・窓下の器具',material(`
  float d=dot(P.xz-vec2(-286.45,15.12),vec2(-.997132,.07565));
  float u=dot(P.xz-vec2(-286.45,15.12),vec2(.07565,.997132));
  float k=.73+.23*smoothstep(.3,4.1,d)-.12*smoothstep(10.,13.,d);
  float rough=grain(floor(P.xz*142.));
  if(col.r<.4)k+=.35*rough;
  else k+=.069*rough;
  if(col.g<.8&&col.r>.9)tint=mix(tint,vec3(.954,.858,.67),.245);
  vec3 edge=mix(vec3(.29,.47,.29),vec3(.674,.164,.173),smoothstep(.73,3.12,u));
  tint*=mix(vec3(k),mix(edge,vec3(.236,.212,.235),smoothstep(.3,5.5,d)),on);
 `),62)
 const surface=()=>material(`
  vec2 v=P.xz-vec2(-286.45,15.12);
  float u=dot(v,vec2(.07565,.997132));
  float d=dot(v,vec2(.997132,-.07565));
  vec3 hue=mix(vec3(.957,.968,1.005),vec3(.901,.296,.481),on);
  // 昼の桃色は曲面壁の上ほど強い。奥と右の壁は竣工写真・来場記1の6枚目とも白から灰色。
  float curved=1.-smoothstep(.1,.9,u-.52-.44*min(0.,d-8.8));
  hue+=vec3(.05,-.052,-.03)*mix(.12*smoothstep(1.,5.,u+.42*P.y),smoothstep(1.7,5.6,P.y),curved)*(1.-on);
  hue+=vec3(.074,-.048,-.032)*smoothstep(1.,5.,u+.42*P.y)*on;
  if(d<.1)hue=mix(vec3(.91,.95,1.),vec3(.355,.28,.29),on);
  float l=.863+.065*n.y+.063*dot(n,normalize(vec3(-.7,.85,.6)));
  l*=.77+.23*smoothstep(.26,1.02,P.y)+.16*(1.-smoothstep(.3,2.9,d));
  vec2 fibre=P.y<.29&&d>0.?vec2(u,d):vec2(u+d,P.y);
  float grainSize=grain(floor(fibre*189.))*.054+grain(floor(fibre*54.))*.026;
  l+=grainSize*(1.-smoothstep(4.,11.,distance(P,cameraPosition)));
  if(U.x>.99){
   // 半球。縁から頂へ連続して明るくする。
   // 白い球は来場記1の6枚目で壁と同じ明るさ、下側だけがわずかに沈む。
   float crown=sin((U.x-1.)*1.5708);
   l*=col.g>.5?.84+.17*crown+.07*n.y:.5+.53*crown;
  }else if(curved>.5&&d>.7&&P.y>.3&&col.r>.95){
   // 4Kの15秒に見える漆喰のこて跡。斜めに短い起伏を重ね、離れると消す。
   vec2 q=vec2(u+d,P.y);
   float trowel=soft(vec2(q.x*7.+q.y*3.1,q.y*4.6-q.x*1.7))+.6*soft(vec2(q.x*19.-q.y*8.,q.y*13.+q.x*5.));
   l+=.05*(trowel-.8)*(1.-smoothstep(2.6,7.5,distance(P,cameraPosition)));
  }
  if(col.g>.79&&col.b<.67){
   // 竣工写真の明部は黄みの強い薄い緑、陰は枯草色。濃い緑には寄せない。
   hue=mix(vec3(1.03,.985,.9),vec3(.94,.429,.303),on);
   // 布の面はすべて外向き。輪郭の画素で裏返すと黒い点になるため、元の法線を使う。
   n=normalize(toolNormal);
   l=.6+.27*n.y+.2*dot(n,normalize(vec3(-.48,.6,.89)))+grain(floor(vec2(d+u,P.y)*278.))*.13*(1.-smoothstep(3.,8.,distance(P,cameraPosition)));
   // 谷の縫い目。背と山の境に合わせる。
   float along=(d-5.35)/3.65,seat=abs(u-3.5+.33*along);
   if(seat<.5)l-=.2*(exp(-90.*abs(along-.262))+exp(-90.*abs(along-.548))+exp(-90.*abs(along-.795)));
   l-=.2*(1.-smoothstep(.27,.5,P.y));
  }
  if(col.g<.09)l*=.64+.33*abs(dot(n,eye))+.18*n.y;
  if(P.y<.29&&d>0.){
   l+=.068;
   float bench=length(vec2(u-3.5+.0904*(clamp(d,5.6,8.8)-5.35),d-clamp(d,5.6,8.8)));
   float shadow=.42*exp(-3.86*max(bench-.32,0.));
`+stools.map(([a,b])=>`   shadow=max(shadow,.3*exp(-7.*max(0.,distance(vec2(u,d),vec2(${glsl(a)},${glsl(b)}))-.2)));
`).join('')+`
   float side=min(abs(6.68-u),abs(u+.38-.42*(d-6.5)));
   l-=.178*exp(-side*2.5)*smoothstep(3.,6.,d);
   float beam=exp(-.72*abs(u-1.57+.074*d))*exp(-.27*d);
   hue+=vec3(.54,.65,.78)*beam*(1.-on);
   vec2 span=vec2(u-1.39-.22*(d-6.),d);
   float bounce=exp(-1.36*abs(span.x))*(.5+.5*cos(4.127*span.y+.61*u));
   hue+=on*vec3(.015,.46,.84)*bounce;
   hue*=1.-.38*on;
   // 来場記2の4枚目を測位した目地。横は3.73mおき、縦は帯の右の一本だけが読める。
   float pixel=fwidth(u)+fwidth(d);
   float joint=min(abs(u-1.8),abs(fract((d-7.18)/3.73+.5)-.5)*3.73);
   l-=.3*(1.-smoothstep(.003,.004+pixel,joint))*min(1.,.009/max(pixel,.0001)+.06);
`+trees.map(([a,b])=>`   shadow=max(shadow,.36*exp(-2.1*max(0.,distance(vec2(u,d),vec2(${glsl(a)},${glsl(b)}))-.95)));
`).join('')+`   l-=shadow;
   // 誘導の帯。幅26cm、32.5cmごとに切れる五本の溝。遠くでは溝の平均の濃さへ移す。
   // 来場記2で d=3.7〜8.9m の直線、竣工写真で奥の右折れを確認。
   vec2 band=vec2(u-.99,d);
   if(d>10.6&&u>.86)band=vec2(d-11.78,u);
   if(abs(band.x)<.13&&d>.45&&d<11.92&&u<2.24){
    float groove=abs(fract((band.x+.13)/.0585+.11)-.5)*.0585;
    float line=1.-smoothstep(.004,.0075+pixel*.7,groove);
    float gap=smoothstep(.008,.016+pixel*.5,abs(fract(band.y/.325+.32)-.5)*.325);
    l-=mix(.34*line*gap,.075,smoothstep(.012,.04,pixel));
   }
  }
  tint*=hue*l;
 `)
 const wallMesh=wall.mesh('入口内側の展示壁',surface(),63)
 soften(wallMesh.geometry,k=>k>.99)
 wallMesh.material.fragmentShader=softNoise+wallMesh.material.fragmentShader
 // DSCF6999・7055で白青の輪や黄緑の粒状像、4K 15秒で青い空と稜線を確認。
 // 15秒で判別できる日英の見出しを別に組む。動画・実コードを埋め込まない。
 const screens=show.mesh('円形表示面',material(`
   float k=floor(col.r*24.+.5);
   vec2 p=U;
   float ridge=.06+.24*sin(k*1.27)+.114*sin(4.1*p.x+k)+.042*sin(9.*p.x+k*1.6)+.035*grain(floor(p*43.));
   vec3 skyTint=mix(vec3(.498,.799,1.09),vec3(.067,.361,.763),smoothstep(.2,1.,p.y));
   vec3 land=mix(vec3(.063,.154,.285),vec3(.19,.372,.246),.5+grain(floor(p*85.)));
   float clouds=.42+.18*sin(3.*p.x+k)+.11*sin(5.*p.x+3.*k)+.05*grain(floor(23.*p));
   skyTint+=vec3(.414,.31,.22)*exp(-17.*abs(p.y-clouds));
   land+=vec3(.15,.173,.148)*(.55+.45*cos(5.1*p.x+1.27*k+p.y*7.));
   if(fract(k*.43)>.47)land=mix(land,vec3(.093,.38,.596),1.-smoothstep(.0,.042,abs(p.x-.16*sin(4.*p.y+k))-.105+.092*p.y));
   vec3 landscape=mix(land,skyTint,smoothstep(ridge,ridge+.026,p.y));
   float r=length(p);
   float stars=pow(max(.0,grain(floor(p*85.))+.5),18.);
   vec3 space=vec3(.093,.088,.218)+vec3(.653,.762,.944)*stars;
   space+=vec3(.094,.059,.179)*exp(-6.*abs(p.y-.34*p.x+.19*sin(4.*p.x)));
   vec2 q=p*(1.22+fract(k*.62))+vec2(k,.52*k);
   q+=vec2(.226*sin(3.65*p.y+k),.176*cos(4.*p.x-k));
   vec2 cell=fract(q)-.5;
   float ring=abs(length(cell)-(.305+.112*grain(floor(q))));
   float detail=exp(-38.*ring);
   vec3 cells=mix(vec3(.141,.36,.68),vec3(.742,1.14,1.33),detail+.36*stars+.3*exp(-3.5*ring));
   float snow=smoothstep(.12,.46,p.y+.214*grain(floor(p*39.)));
   landscape+=vec3(.55,.56,.57)*snow*(1.-smoothstep(ridge-.27,ridge,p.y));
   float slope=p.y-ridge;
   float trees=grain(floor(vec2(p.x*66.,p.y*25.)));
   landscape+=vec3(.16,.162,.232)*trees*(1.-smoothstep(-.23,0.,slope));
   float ridge2=.05+.08*cos(4.*p.x+1.9*k)-.14*p.x;
   float band=1.-smoothstep(.0,.085,abs(slope+.164+ridge2*.24));
   landscape+=vec3(.144,.157,.218)*band;
   // 前後の稜線、雪の沢、森の粒と湖。上映素材は使用しない。
   float peak=.35+.12*cos(3.34*p.x+k)+.04*cos(13.*p.x+2.*k)+.02*sin(21.*p.x+k);
   float ledge=.18*p.x+.11*cos(4.73*p.x-k)-.07+.045*trees;
   float fissure=sin(26.*p.x+4.*cos(5.5*p.x+k)+11.*p.y)+.5*cos(7.*p.x+8.*p.y);
   vec3 rock=mix(vec3(.322,.406,.56),vec3(.92,.951,1.),smoothstep(.18,.46,p.y+.12*fissure+.09*trees));
   vec3 peaks=mix(rock,skyTint,smoothstep(peak-.015,peak+.012,p.y));
   vec3 spruce=mix(vec3(.075,.134,.14),vec3(.261,.396,.231),.47+trees+.31*sin(7.*p.x+3.*p.y));
   peaks=mix(spruce,peaks,smoothstep(ledge-.034,ledge,p.y));
   peaks=mix(vec3(.103,.39,.565)+.113*grain(floor(p*vec2(19.,182.))),peaks,smoothstep(-.47,-.435,p.y+.15*sin(3.*p.x+k)));
   vec3 image=mix(landscape,peaks,step(.28,fract(k*.382)));
   if(k==2.||k==18.)image=space;
   float glow=exp(-7.1*abs(r-.847));
   cells+=vec3(.03,.238,.295)*(glow+.74*fract(.37*k));
   // 入口側から三つ目以降の小窓。文字・二次元コードの配置は映像の一瞬を近似。
   if(k==9.||k==12.){
    float second=step(12.,k);
    vec2 pos=vec2(.25+.5*second,.5)+p*vec2(.25,.5);
    vec4 ink=texture2D(captionMap,pos);
    vec3 bg=mix(vec3(.245,.135,.151),vec3(.03,.261,.46),second);
    image=mix(bg*(.89+.1*cos(5.*p.x+3.*p.y)),ink.rgb,ink.a*step(-.589,p.y));
   }
   if(k==8.)image=mix(peaks,vec3(.031,.335,.61),.17);
   if(k==14.)image=mix(vec3(.181,.057,.069),vec3(.973,.463,.172),smoothstep(.33,.67,stars+.44*(1.-p.y)));

   tint=mix(image,cells,on)*(.67+.36*(1.-smoothstep(.92,1.,r)));
 `,{captionMap:{value:caption}}),57)
 screens.material.fragmentShader='uniform sampler2D captionMap;\n'+screens.material.fragmentShader
 screens.material.addEventListener('dispose',()=>caption?.dispose())
 screens.userData.apertures=count
 // 放射状の赤い腰掛けと黄緑の椅子。吊り材は上部の横架材に揃える。
 // 羽根の上端は竣工写真と来場記2の10枚目の両方に収まる高さ。羽根ごとに起伏の位置がずれ、上端も揃わない。
 // 座面は来場記2の4枚目の左下に写らない範囲で、竣工写真の丸椅子とほぼ同じ高さに合わせる。
 const profile=[[0,.5],[.13,.49],[.27,.43],[.4,.34],[.56,.27],[.78,.31],[1.02,.255],[1.33,.345],[1.58,.3]]
 trees.forEach(([u,d],tree)=>{
  const seat=.47,rim=1.08
  for(let j=0;j<26;j++){
   const a=j*Math.PI/13,b=a+Math.PI/13,top=seat+1.9+.26*(hash(j,tree)-.5)
   const at=(r,h,t=a)=>[u+r*Math.cos(t),.27+h,d+r*Math.sin(t)]
   // 小口は半径によらず18mmほど。
   const edge=(r,h,s,k,w=.018)=>furn.face(red,[at(r,h),at(s,k),at(s,k,a+w/s),at(r,h,a+w/r)])
   furn.face(red,[at(0,seat),at(rim,seat),at(rim,seat,b)])
   furn.face(red,[at(rim,seat-.04),at(rim,seat),at(rim,seat,b),at(rim,seat-.04,b)])
   furn.face(red,[at(.145,0),at(.76,0),at(rim-.04,seat-.04),at(.145,seat-.04)])
   edge(.76,0,rim-.04,seat-.04,.03)
   const wave=.13*Math.sin(a+tree*2.1+.6),fin=profile.map(([h,r],i)=>[seat+h+(i>1?wave*Math.min(1,h/.6):0),r+(i>3?.022*Math.sin(2*a+tree):0)])
   fin.push([top,fin.at(-1)[1]])
   for(let i=1;i<fin.length;i++){
    const [h,r]=fin[i-1],[k,t]=fin[i]
    furn.face(red,[at(.12,h),at(r,h),at(t,k),at(.12,k)])
    edge(r,h,t,k)
   }
   // 羽根の上から赤と白の棒が段違いに続き、白い棒の一部は羽根の間まで下がる。
   const r=.3,x=u+r*Math.cos(a),z=d+r*Math.sin(a),white1=j%3===1,k=hash(j+31,tree)
   const low=.27+(white1?seat+1.36+.42*k:top),high=low+(white1?1.45:.55+.75*k)
   bar(roof,white1?white:red,x,z,low,high,.036)
   bar(roof,hash(j,tree+9)<.42?white:red,x+.03*Math.sin(j),z,high+.05,Math.min(6.4,high+1.35+.5*k),.036)
  }
  // 羽根をつなぐ二段の輪と、天井に下がる白い環。環は来場記2の10枚目で柱の真上に来る。
  for(let j=0;j<13;j++){
   const p=(r,y,i)=>[u+r*Math.cos(i*Math.PI/6.5),y,d+r*Math.sin(i*Math.PI/6.5)]
   for(const y of [.27+seat+.67,.27+seat+1.36]){
    furn.face(red,[p(.19,y,j),p(.19,y,j+1),p(.19,y+.018,j+1),p(.19,y+.018,j)])
    furn.face(red,[p(.19,y,j),p(.19,y,j+1),p(.165,y,j+1),p(.165,y,j)])
   }
  }
  for(let j=0;j<20;j++){
   const p=(r,y,i)=>[u+r*Math.cos(i*Math.PI/10),y,d+r*Math.sin(i*Math.PI/10)]
   roof.face(white,[p(.25,6.4,j),p(.25,6.4,j+1),p(.14,6.4,j+1),p(.14,6.4,j)])
   roof.face(white,[p(.25,6.4,j),p(.25,6.4,j+1),p(.25,6.43,j+1),p(.25,6.43,j)])
  }
 })
 // 竣工写真と来場記2の4枚目に共通する、独立した丸椅子。座面と同じ布。
 const fabricInk=[.801,.845,.593]
 for(const [u,d]of stools){
  const side=[[.2,0],[.225,.035],[.225,.385],[.205,.43],[.16,.45],[0,.452]]
  const at=([r,h],j)=>[u+r*Math.cos(j*Math.PI/9),.27+h,d+r*Math.sin(j*Math.PI/9)]
  for(let i=1;i<side.length;i++)for(let j=0;j<18;j++){
   const pts=[at(side[i-1],j),at(side[i-1],j+1),at(side[i],j+1)];if(side[i][0])pts.push(at(side[i],j))
   furn.face(fabricInk,pts,[[2,0],[2,0],[2,0],[2,0]])
  }
 }
 // 黄緑色の張り地は腰と背の高低がつながる。両端を丸め、通行判定内に収める。
 // 竣工写真と来場記2の4枚目とも、高い両端の間に山が二つある。
 // 値は[位置,半幅,高さ,下端の浮き]。両端は小口の中ほどへ丸くすぼめる。
 const key=[[0,.33,.97,0],[.08,.355,1,0],[.14,.36,.95,0],[.2,.385,.58,0],[.262,.385,.43,0],[.332,.39,.66,0],[.405,.39,.78,0],[.478,.39,.68,0],[.548,.38,.42,0],[.61,.385,.66,0],[.672,.39,.785,0],[.734,.385,.68,0],[.795,.375,.43,0],[.85,.37,.74,0],[.9,.36,1,0],[.95,.355,1.02,0],[1,.33,.98,0]]
 const contour=[[-.011,0,0,.485],[-.0095,.17,.6,.19],[-.005,.27,.86,.06]]
 for(let i=0;i<=30;i++){
  const t=i/30;let k=1;while(k<key.length-1&&t>key[k][0])k++
  const a=key[Math.max(0,k-2)],b=key[k-1],c=key[k],e=key[Math.min(key.length-1,k+1)],s=(t-b[0])/(c[0]-b[0])
  contour.push([t,...[1,2,3].map(n=>{
   const m=(c[n]-a[n])/(c[0]-a[0])*(c[0]-b[0]),q=(e[n]-b[n])/(e[0]-b[0])*(c[0]-b[0])
   return (1+2*s)*(1-s)**2*b[n]+s*(1-s)**2*m+s*s*(3-2*s)*c[n]+s*s*(s-1)*q
  })])
 }
 contour.push([1.005,.27,.87,.06],[1.0095,.17,.61,.19],[1.011,0,0,.49])
 const fabric=(i,j)=>{
  const [t,w,h,lift]=contour[i],a=Math.PI*j/8,[u,d]=lounge(t)
  const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.69)
  return [u+w*f(Math.sin(a)),.287+lift+h*(.5+.5*f(Math.cos(a))),d]
 }
 for(let i=1;i<contour.length;i++)for(let j=0;j<16;j++){
  const pts=[fabric(i-1,j+1),fabric(i,j+1)]
  if(i<contour.length-1)pts.push(fabric(i,j))
  if(i>1)pts.push(fabric(i-1,j))
  furn.face(fabricInk,pts,[[2,0],[2,0],[2,0],[2,0]])
 }
 const furniture=furn.mesh('放射状の赤い腰掛けと黄緑の椅子',surface(),41)
 soften(furniture.geometry,k=>k>1.99)
 furniture.material.fragmentShader=softNoise+furniture.material.fragmentShader
 // 屋根下面、上下弦材、斜材、壁際の角形照明。投影室の上には赤白の吊り材を落とさない。
 const fixture=[.01,0,0]
 for(let j=0;j<10;j++){
  const d=.58+j*1.52
  for(const y of [6.53,7.23])roof.strip(steel,[-6.54,d],[6.61,d],y,.104,.1)
  for(let i=0;i<16;i++){
   const x=-6.52+i*.82,y=i%2===0?6.59:7.22,k=13.81-y
   for(const z of [d-.033,d+.033])roof.face(steel,[[x,y-.048,z],[x+.82,k-.048,z],[x+.82,k+.048,z],[x,y+.048,z]])
  }
 }
 // 角形灯具は高窓の柱の両脇に一組ずつ。もう一列は曲面壁の頂部の裏に並ぶ。
 for(const z of [3.57,4.01,5.33,5.77,7.06,7.5,8.81,9.25,10.63,11.07,12.43,12.87,14.12]){
  roof.strip(fixture,[6.78,z],[7.02,z],6.24,.27,.29)
  roof.panel([1,.5,.05],[6.772,z-.102],[6.772,z+.102],6.285,6.488,[[0,0],[1,0],[1,1],[0,1]])
 }
 for(const s of [6.3,7.9,9.5,11.1,12.6]){
  const a=toRoom(s,0,-.14),b=toRoom(s,0,-.38),l=toRoom(s-.102,0,-.132),r=toRoom(s+.102,0,-.132)
  roof.strip(fixture,[a[0],a[2]],[b[0],b[2]],6.2,.27,.29)
  roof.panel([1,.5,.05],[l[0],l[2]],[r[0],r[2]],6.245,6.448,[[0,0],[1,0],[1,1],[0,1]])
 }
 // 来場記2の10枚目を測位した三列の細いレールと白い筒形灯。前方は写っていないので足さない。
 for(const [x,list]of [[2.1,[7.21,10.95]],[3.86,[5.25,7.77,8.94,11.65]],[5.56,[5.16,5.91,7.75,8.86,9.49,10.69,11.47,12.33,13.16]]]){
  roof.strip(white,[x,4.6],[x,13.6],6.4,.034,.03)
  for(const d of list){
   roof.strip(white,[x,d-.1],[x,d+.1],6.362,.032,.036)
   const e=j=>[x+.043*Math.cos(j*Math.PI/4),d+.07+.043*Math.sin(j*Math.PI/4)],lean=.05
   for(let j=0;j<8;j++){
    const [a,b]=e(j),[c,f]=e(j+1)
    roof.face(white,[[a,6.362,b],[c,6.362,f],[c-lean,6.17,f],[a-lean,6.17,b]])
    roof.face(metal,[[a-lean,6.172,b],[c-lean,6.172,f],[x-lean,6.172,d+.07]])
   }
  }
 }
 // 同じ写真で高窓の手前に下がる黒い箱二台。機種は読めない。
 for(const d of [7.27,12.54]){
  roof.strip(dark,[5.72,d-.1],[6.05,d+.08],5.86,.3,.46)
  roof.strip(dark,[5.86,d-.02],[5.92,d+.02],6.32,.05,.12)
 }
 for(let i=0;i<=12;i++){
  const x=-6.4+i*1.068
  roof.strip(steel,[x,.18],[x,14.96],6.445,.065,.084)
 }
 for(let j=0;j<37;j++){
  const d=.55+j*.344
  for(let i=0;i<32;i++){
   const x=-3.94+i*.331
   if(d>2&&x<Math.min(.84,-2.35+.51*d))continue
   const k=(i*29+j*71+i*j*19)%101/101
   const delta=Math.min(...trees.map(([a,b])=>Math.hypot(x-a,d-b)))
   if(delta<.42)continue
   // 棒は長さ1.1〜1.5mで上下とも宙にあり、細い線で吊られる。赤は柱の近くと低い段に多く、曲面壁の側は白い。
   const crimson=hash(i,j)<(delta<1.2?.72:delta<2.1?.42:.13)*Math.min(1,Math.max(0,(x-.4)/1.6))
   const low=3.38+1.92*k+.86*Math.min(1,delta/3)-(crimson?.3:0)
   bar(roof,crimson?red:white,x,d,low,Math.min(6.42,low+1.1+.4*hash(j,i)),.03)
  }
 }
 roof.mesh('吊り材と屋根トラス・壁際の照明',material(`
  vec2 v=P.xz-vec2(-286.45,15.12);
  float u=dot(v,vec2(.07565,.997132));
  float d=dot(v,vec2(.997132,-.07565));
  float skylight=smoothstep(0.,2.45,-u)*smoothstep(2.4,4.1,d);
  if(col.g>.95&&col.r<.05){
   // 高窓。昼は空の明るさがそのまま抜け、細い縦筋が見える。夜は暗い。
   float rib=.95+.05*cos(d*62.);
   tint=mix(vec3(1.13,1.19,1.21)*rib,vec3(.035,.045,.075),on);
  }else if(col.b>.59&&col.r<.24){
   float seams=smoothstep(.02,.06,abs(fract(d*1.31)-.5));
   tint=mix(vec3(.61,.626,.64),vec3(1.22,1.168,.992),skylight)*(.91+.09*seams)*(1.-.89*on);
  }else if(col.g>.49&&col.g<.51){
   vec2 p=fract(U*3.)-.5;
   tint=vec3(1.,.21,.02)*(.48+3.*exp(-16.*dot(p,p)));
  }else{
   float light=.58+.12*n.y+.27*abs(dot(n,vec3(.63,.41,-.61)))+.13*cos(d*4.12);
   tint*=light*mix(vec3(1.),vec3(.966,.158,.248),on)*(1.-.57*skylight*on);
  }
 `),48)
}

// 小窓に映った二つの説明。コードは位置と階調だけを描き、リンクを持たせない。
function showCaption(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=256
 const ctx=pen(canvas.getContext('2d'),letters)
 ctx.textAlign='center';ctx.fillStyle='#e1e7f5'
 for(let i=0;i<21;i++)for(let j=0;j<21;j++){
  if((i<6||i>14)&&j<6||i<6&&j>14)continue
  if((i*j*29+7*j+17*i)%17<8)ctx.fillRect(65+6*i,57+6*j,6,6)
 }
 for(const [x,y] of [[65,57],[155,57],[65,147]]){
  ctx.strokeStyle='#d7deee';ctx.lineWidth=4;ctx.strokeRect(x+3,y+3,30,30);ctx.fillRect(x+11,y+11,14,14)
 }
 ctx.fillStyle='#bc7a86';ctx.beginPath();ctx.arc(128,120,16,0,Math.PI*2);ctx.fill()
 ctx.fillStyle='#ecedf9';ctx.font='bold 13px sans-serif';ctx.fillText('#DiscoverBulgaria',128,201,147)
 ctx.shadowColor='#001933';ctx.shadowBlur=3;ctx.shadowOffsetY=2
 for(const [y,h,str]of [[91,14,'ラクトちゃんの紹介'],[110,13,'ブルガリアのマスコットキャラクター'],[140,21,'Meet Lacto-chan'],[159,15,'the Bulgarian mascot']]){
  ctx.font='bold '+h+'px sans-serif';ctx.fillText(str,384,y,208)
 }
 ctx.font='bold 27px sans-serif';ctx.fillText('Protect nature',384,239,216)
 return new T.CanvasTexture(canvas)
}
