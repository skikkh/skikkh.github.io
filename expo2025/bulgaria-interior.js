// S12 「現在」の展示。入口からの点群の連続線、施工側3-7とDSCF6999、
// 4Kの15秒と別撮影の50秒・100秒の順に形状を照合。寸法・照明は写真比率を含む。
import * as T from './lib/three.module.min.js'
import {exhibitParts} from './exhibit-parts.js'
import {bulgariaPose,displays,seats,forecourt,futureWall,futureDoor} from './exhibit-route.js'

export function bulgariaInterior(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-77-0')
 if(!base||!meshes.some(m=>m.name==='S12 入口二枚戸の押縁とガラス')||meshes.exhibitView)return
 const {batch,material}=exhibitParts(meshes,base,light,bulgariaPose,77)
 const wall=batch(),show=batch(),furn=batch(),roof=batch()
 const white=[.96,.939,.894],red=[.875,.06,.107],metal=[.255,.241,.243],grey=[.78,.79,.788],dark=[.088,.083,.108]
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
   wall.face(kind===0?dark:[.59,.52,.51],[...front,back[1],back[0]])
   if(kind===0){
    const uv=j=>[Math.cos(j*Math.PI*2/steps),Math.sin(j*Math.PI*2/steps)]
    show.face([count/24,.1,.9],[toRoom(s,y,depth),...back],[[0,0],uv(i),uv(i+1)])
   }else{
    for(let j=0;j<6;j++){
     const arc=(k,l)=>sample(k,.96*Math.cos(l*Math.PI/12),depth+r*.82*Math.sin(l*Math.PI/12))
     const pts=[arc(i,j),arc(i+1,j),arc(i+1,j+1)]
     if(j<5)pts.push(arc(i,j+1))
     const shade=.53+.48*Math.sin((j+.6)*Math.PI/12)
     wall.face((kind===1?red:white).map(v=>v*shade),pts)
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
 wall.panel(white,[6.69,.05],[6.69,14.8],.26,6.39)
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
    float shine=(.62+.19*sin(d*6.3)+.17*cos(u*12.+d*2.7))*(.54+.59*on);
    tint=mix(vec3(.322,.33,.38),vec3(.039,.053,.126),on);
    tint+=vec3(.151,.229,.386)*shine*(exp(-1.63*edge)+.4*(1.-abs(eye.y)));
    vec2 grid=abs(fract(vec2(u,d)*.81)-.5);
    tint*=.86+.14*smoothstep(.0,.01,min(grid.x,grid.y));
   }else{
    // 12、17枚目の細かい粒列。大きな明暗に沿って密度が変わる。
    vec2 p=U;
    float a=sin(.84*p.x+.84*cos(1.89*p.y))+.43*cos(2.41*p.x-.71*p.y);
    float b=sin(1.74*p.y+.68*a)+.3*cos(2.1*p.x+3.4*p.y);
    float field=.53+.24*a+.16*b;
    float mist=exp(-6.5*abs(field-.62));
    float ridge=exp(-15.*abs(field-.74));
    vec2 v=p+vec2(.092*b+.013*sin(18.*p.y+3.*a),.42*a+.15*b);
    // 画素より小さくなる粒は平均へ移す。floor後の微分は使わない。
    vec2 footprint=abs(dFdx(v))+abs(dFdy(v));
    float dustFade=1.-smoothstep(.35,1.,max(footprint.x*154.,footprint.y*206.));
    float lineFade=1.-smoothstep(.35,1.,max(footprint.x*37.,footprint.y*2.1));
    float dust=grain(floor(v*vec2(154.,206.)))*dustFade;
    float line=grain(floor(v*vec2(37.,2.1)))*lineFade;
    float strands=abs(fract(v.x*41.+dust*.39+.21*sin(24.*v.y))-.5);
    float strandFade=1.-smoothstep(.35,1.,footprint.x*41.+footprint.y*5.04);
    float dots=mix(.1976,(1.-smoothstep(.06,.32,strands))*(.52+dust),min(strandFade,dustFade));
    float light=.09+.21*mist+.25*ridge+(.35+1.94*mist+1.16*ridge)*(dots+.22*line);
    vec3 ink=vec3(.47,.64,.99)*light;
    tint=mix(vec3(.193,.185,.208),vec3(.021,.039,.114),on)+ink;
    tint+=vec3(.26,.219,.153)*(1.-on)*smoothstep(3.45,4.1,U.y);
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
   }
  `,{captionMap:{value:caption}}),22)
 cinema.material.fragmentShader='uniform sampler2D captionMap;\n'+cinema.material.fragmentShader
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
 for(let i=-1;i<=1;i++){
  const u=1.04+i*.067
  wall.strip(metal,[u,.37],[u,6.45],.274,.024)
  wall.strip(metal,[u,6.45],[u+1.2,10.8],.274,.024)
 }
 const surface=()=>material(`
  vec2 v=P.xz-vec2(-286.45,15.12);
  float u=dot(v,vec2(.07565,.997132));
  float d=dot(v,vec2(.997132,-.07565));
  vec3 hue=mix(vec3(.996,.982,.974),vec3(.901,.296,.481),on);
  hue+=vec3(.074,-.048,-.032)*smoothstep(1.,5.,u+.42*P.y);
  if(d<.1)hue=mix(vec3(.91,.95,1.),vec3(.355,.28,.29),on);
  float l=.863+.065*n.y+.063*dot(n,normalize(vec3(-.7,.85,.6)));
  l*=.77+.23*smoothstep(.26,1.02,P.y)+.16*(1.-smoothstep(.3,2.9,d));
  float grainSize=grain(floor(vec2(u+d,P.y)*189.))*.054+grain(floor(vec2(u+d,P.y)*54.))*.026;
  l+=grainSize*(1.-smoothstep(4.,11.,distance(P,cameraPosition)));
  if(col.g>.79&&col.b<.67){
   hue=mix(vec3(.858,.915,.696),vec3(.94,.429,.303),on);
   l=.63+.27*n.y+.15*dot(n,normalize(vec3(-.48,.6,.89)))+grain(floor(vec2(d+u,P.y)*278.))*.14;
   l-=.17*exp(-78.*abs(fract(d*2.12)-.5));
  }
  if(col.g<.09)l*=.64+.33*abs(dot(n,eye))+.18*n.y;
  if(P.y<.29&&d>0.){
   l+=.068;
   float bench=length(vec2(u-3.65+.168*(clamp(d,5.62,8.59)-5.62),d-clamp(d,5.62,8.59)));
   l-=.44*exp(-3.86*max(bench-.32,0.));
   float side=min(abs(6.68-u),abs(u+.38-.42*(d-6.5)));
   l-=.178*exp(-side*2.5)*smoothstep(3.,6.,d);
   float beam=exp(-.72*abs(u-1.57+.074*d))*exp(-.27*d);
   hue+=vec3(.54,.65,.78)*beam*(1.-on);
   vec2 span=vec2(u-1.39-.22*(d-6.),d);
   float bounce=exp(-1.36*abs(span.x))*(.5+.5*cos(4.127*span.y+.61*u));
   hue+=on*vec3(.015,.46,.84)*bounce;
   hue*=1.-.38*on;
   vec2 v2=abs(fract(vec2(u,d)*1.12)-.5);
   l-=.12*(1.-smoothstep(0.,.006+fwidth(u),min(v2.x,v2.y)));
   l-=.35*exp(-1.31*max(0.,distance(vec2(u,d),vec2(5.18,7.24))-1.));
   l-=.34*exp(-1.31*max(0.,distance(vec2(u,d),vec2(4.32,10.62))-1.));
  }
  tint*=hue*l;
 `)
 wall.mesh('入口内側の展示壁',surface(),63)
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
 for(const [u,d]of seats){
  const profile=[[0,.88],[.4,1.15],[.44,1.15],[.46,.55],[.96,.36],[1.25,.46],[1.56,.41],[1.79,.31],[2.15,.39],[2.44,.36],[2.73,.235],[3.29,.22]]
  for(let j=0;j<26;j++){
   const a=j*Math.PI/13,b=a+Math.PI/13
   const at=(r,h,t=a)=>[u+r*Math.cos(t),.27+h,d+r*Math.sin(t)]
   furn.face(red,[at(0,.44),at(1.15,.44),at(1.15,.44,b)])
   furn.face(red,[at(1.15,.4),at(1.15,.44),at(1.15,.44,b),at(1.15,.4,b)])
   for(let i=1;i<profile.length;i++){
    const [h,r]=profile[i-1],[k,t]=profile[i]
    furn.face(red,[at(.145,h),at(r,h),at(t,k),at(.145,k)])
    furn.face(red,[at(r,h),at(t,k),at(t,k,a+.044),at(r,h,a+.044)])
   }
   roof.strip(red,[u+.203*Math.cos(a),d+.203*Math.sin(a)],[u+.237*Math.cos(a),d+.237*Math.sin(a)],3.54,.033,3.84)
  }
 }
 // 黄緑色の張り地は腰と背の高低がつながる。両端を丸め、通行判定内に収める。
 const contour=[[0,.02,.01],[.025,.14,.59],[.065,.37,.96],[.131,.394,1.01],[.181,.402,.92],[.228,.412,.62],[.287,.416,.48],[.365,.42,.456],[.435,.42,.52],[.526,.402,.76],[.58,.39,.8],[.66,.396,.644],[.718,.391,.49],[.79,.382,.52],[.87,.39,.78],[.915,.38,.85],[.96,.302,.76],[.99,.14,.43],[1,.02,.01]]
 const fabric=(i,j)=>{
  const [t,w,h]=contour[i],a=Math.PI*j/10
  const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.69)
  return [3.71-.66*t+w*f(Math.sin(a)),.287+h*(.5+.5*f(Math.cos(a))),5.24+3.73*t]
 }
 for(let i=1;i<contour.length;i++)for(let j=0;j<20;j++)
  furn.face([.801,.845,.593],[fabric(i-1,j),fabric(i,j),fabric(i,j+1),fabric(i-1,j+1)])
 furn.mesh('放射状の赤い腰掛けと黄緑の椅子',surface(),41)
 // 屋根下面、上下弦材、斜材、壁際の角形照明。投影室の上には赤白の吊り材を落とさない。
 const steel=[.75,.75,.75],fixture=[.01,0,0]
 for(let j=0;j<10;j++){
  const d=.58+j*1.52
  for(const y of [6.53,7.23])roof.strip(steel,[-6.54,d],[6.61,d],y,.104,.1)
  for(let i=0;i<16;i++){
   const x=-6.52+i*.82,y=i%2===0?6.59:7.22,k=13.81-y
   for(const z of [d-.033,d+.033])roof.face(steel,[[x,y-.048,z],[x+.82,k-.048,z],[x+.82,k+.048,z],[x,y+.048,z]])
  }
  for(const [x,z,a,b]of [[6.44,d,6.32,d+.05],[.53,Math.max(8.6,d),.68,d]]){
   if(z!==d)continue
   roof.strip(fixture,[x-.13,d],[x+.13,d],6.03,.25,.49)
   roof.panel([1,.5,.05],[a,b-.102],[a,b+.102],6.079,6.28,[[0,0],[1,0],[1,1],[0,1]])
  }
 }
 for(let i=0;i<=12;i++){
  const x=-6.4+i*1.068
  roof.strip(steel,[x,.18],[x,14.96],6.445,.065,.084)
 }
 for(const x of [-3.3,2.5,5.46])for(const d of [3.,7.33,11.72]){
  const edge=(r,j,y)=>[x+r*Math.cos(j*Math.PI/12),y,d+r*Math.sin(j*Math.PI/12)]
  for(let i=0;i<24;i++){
   roof.face(white,[edge(.31,i,6.406),edge(.31,i+1,6.406),edge(.186,i+1,6.401),edge(.186,i,6.401)])
   roof.face(metal,[edge(.186,i,6.411),edge(.186,i+1,6.411),[x,6.43,d]])
  }
 }
 for(let j=0;j<37;j++){
  const d=.55+j*.344
  for(let i=0;i<32;i++){
   const x=-3.94+i*.331
   if(d>2&&x<Math.min(.84,-2.35+.51*d))continue
   const k=(i*29+j*71+i*j*19)%101/101
   const delta=Math.min(Math.hypot(x-5.18,d-7.24),Math.hypot(x-4.32,d-10.62))
   const low=3.66+1.81*k+.76*Math.min(1,delta/3)
   const color=delta<1.94||k<.18?red:white
   roof.strip(color,[x-.016,d],[x+.016,d],low,.032,6.52-low)
  }
 }
 roof.mesh('吊り材と屋根トラス・壁際の照明',material(`
  vec2 v=P.xz-vec2(-286.45,15.12);
  float u=dot(v,vec2(.07565,.997132));
  float d=dot(v,vec2(.997132,-.07565));
  float skylight=smoothstep(0.,2.45,-u)*smoothstep(2.4,4.1,d);
  if(col.b>.59&&col.r<.24){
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
 const ctx=canvas.getContext('2d')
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
