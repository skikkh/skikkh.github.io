// P26 触知図と施工者の映像を優先。紙片・膨張体・光の分布は静止時点の近似。
// 間口と入口は52-0の寸法。棟間の開口は面番号に依存しない。
import * as T from './lib/three.module.min.js'
import {exhibitParts} from './exhibit-parts.js'
import {brazilPose,figures,baffles,cinema,guidance} from './exhibit-route.js'

function passage(base){
 const [x,z,c,s]=brazilPose,g=base.geometry,p=g.attributes.position,I=g.index.array
 const ids=[[],[],[],[]]
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  let key=-1,y0=10,y1=0
  for(let j=0;j<3;j++){
   const k=I[i+j],a=p.getX(k)-x,b=p.getZ(k)-z,u=a*c-b*s,d=-s*a-c*b,y=p.getY(k)
   const col=u>2.24&&u<4.2?1:u> -6.7&&u< -4.78?0:-1,row=Math.abs(d-27.78)<.03?0:Math.abs(d-31.28)<.03?1:-1
   if(col<0||row<0||y<.08||y>3.25||j&&key!==row*2+col){key=-1;break}
   key=row*2+col;y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  if(key>=0&&y1-y0>3)ids[key].push(i)
 }
 if(ids.some(a=>a.length!==2))return false
 for(const i of ids.flat())I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 return true
}
export function brazilInterior(meshes,light){
 const base=meshes.find(m=>m.userData.label==='3-52-0')
 if(!base?.getObjectByName('外装066')||meshes.exhibitView||!passage(base))return
 const {batch,material,xyz,add}=exhibitParts(meshes,base,light,brazilPose,52)
 lettering(batch,material)
 const room=batch(),paper=batch(),screen=batch(),foil=batch(),casework=batch()
 const white=[.86,.87,.89],grey=[.34,.32,.38],black=[.033,.026,.044],gold=[.88,.54,.15],ivory=[.97,.935,.86]
 let seed=1241
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // 触知図には第一室の隔壁二面と、奥のスクリーンを囲むハの字の壁。
 room.strip(white,[-10.22,12.62],[7.62,12.62],.063,25.24)
 room.face(white,[[-10.22,.063,25.24],[7.62,.063,25.24],[7.62,.166,27.75],[-10.22,.166,27.75]])
 for(const x of [3.2,-5.75])room.strip([.44,.44,.445],[x,27.75],[x,31.38],.166,1.86)
 room.panel(white,[-10.22,.28],[-10.22,27.71],.06,7.1)
 room.panel(white,[7.6,.28],[7.6,27.71],.06,7.75)
 // 触知図で細い横線の位置。写真で奥の映像が見えるため見通しを塞がない。
 for(const [a,b] of baffles.slice(0,2)){
  room.strip(white,a,b,.066,.053,.073)
  for(const h of [.75,1.35])room.strip([.785,.74,.92],a,b,h,.012,.012)
 }
 for(const path of baffles.slice(2))for(let i=1;i<path.length;i++)room.strip(path===baffles[3]?black:white,path[i-1],path[i],.062,.115,5.95)
 // 紙片を敷いた帯と歩道の境。山形矢印は実写150秒で見える向き。
 for(const path of guidance)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,d]=path[i],len=Math.hypot(u-a,d-b),dx=(u-a)/len,dz=(d-b)/len
  if(Math.max(b,d)>25)continue
  for(const sign of [-1,1]){
   const X=a+sign*dz*1.08,Z=b-sign*dx*1.08
   room.strip([.74,.73,.77],[X,Z],[X+len*dx,Z+len*dz],.065,.115)
  }
 }
 for(let i=0;i<9;i++){
  const d=5.7+i*.37
  for(const side of [-1,1])room.strip(grey,[2.09,d+.48],[2.09+side*.96,d],.071,.145)
 }
 // 施工写真の白い角梁、白い柱と天井の垂れ下がり。
 for(const d of [9.32,18.4]){
  room.strip(white,[-10.18,d],[7.59,d],6.3,.23,.36)
  for(const u of [-4.36,-1.22])if((d<12)===(u< -3))room.strip(white,[u-.102,d],[u+.102,d],.062,.204,6.27)
 }
 // 入口左側の消火器、右奥の案内台。
 room.strip([.71,.046,.025],[6.08,.67],[6.22,.67],.065,.15,.44)
 room.strip(black,[6.08,.67],[6.25,.67],.505,.075,.057)
 for(const u of [5.93,6.94])room.strip(white,[u,1.06],[u,1.62],.065,.038,.79)
 room.face(white,[[5.86,.82,1.04],[7,.82,1.04],[7,1.02,1.67],[5.86,1.02,1.67]])
 // 入場口内の誘導灯。施工者75秒で確認した緑の枠と走る人の側。
 room.strip(white,[2.89,.33],[3.43,.33],3.036,.143,.236)
 foil.panel([.029,.47,.305],[3.255,.407],[3.065,.407],3.066,3.244)
 foil.panel([1.28,1.4,1.38],[3.225,.41],[3.09,.41],3.075,3.227)
 const exit=[.012,.431,.262]
 for(const [x,y,u,v] of [[3.167,3.173,3.134,3.129],[3.167,3.17,3.196,3.159],[3.196,3.159,3.216,3.142],[3.167,3.177,3.123,3.171],[3.123,3.171,3.119,3.143],[3.135,3.136,3.172,3.128],[3.172,3.128,3.208,3.081],[3.135,3.134,3.105,3.102],[3.105,3.102,3.063,3.103]]){
  foil.face(exit,[[x-.008,y-.006,.413],[x+.008,y+.006,.413],[u+.008,v+.006,.413],[u-.008,v-.006,.413]])
 }
 for(let j=0;j<12;j++){
  const t=i=>[3.169+.015*Math.cos(i*.523599),3.201+.015*Math.sin(i*.523599),.413]
  foil.face(exit,[[3.169,3.201,.413],t(j),t(j+1)])
 }
 // 棟間の金色の額縁は触知図の二つの開口を避ける。
 for(const d of [27.72,31.19,31.36]){
  for(const [a,b] of [[-10.18,-6.69],[-4.77,2.24],[4.2,7.65]])room.panel(gold,[a,d],[b,d],.166,3.26)
  room.panel(gold,[-10.18,d],[7.65,d],3.26,5.13)
 }
 room.strip(gold,[-1.24,35.94],[7.56,35.94],.166,9.2)
 room.strip(black,[-10.18,35.94],[-1.24,35.94],.166,9.2)
 room.panel(gold,[7.56,31.34],[7.56,40.56],.16,6.2)
 room.panel(black,[-10.18,31.34],[-10.18,40.56],.16,6.2)
 room.strip(black,[-10.18,35.94],[7.56,35.94],6.2,9.2)
 for(const [a,b] of cinema)room.strip(black,a,b,.166,.14,5.98)
 room.panel(black,[-10.18,40.38],[-8.21,40.38],.166,6.2)
 room.panel(gold,[-1.24,40.28],[7.56,40.28],.166,6.2)
 // 手前の向きが異なる発光パネル。図柄そのものは転載しない。
 for(const [i,tone]of [[0,[1.4,1.19,.18]],[1,[.94,1.04,1.21]],[2,[.25,.79,1.22]]]){
  const l=33.1+(2-i)*1.86,r=l+1.51
  foil.panel(tone,[7.52,l],[7.52,r],.45,3.01)
  screen.panel([0,.25+i*.25,0],[7.5,r-.083],[7.5,l+.083],.677,2.77,[[0,0],[1,0],[1,1],[0,1]])
 }
 for(const [j,col]of [[0,[.815,.71,.93]],[1,[.352,.91,1.1]],[2,[1.16,.59,.44]],[3,[1.14,1.07,.91]],[4,[.21,1.05,.823]],[5,[1.16,.59,.44]],[6,[.43,.635,1.23]],[7,[.997,.663,.81]]]){
  const y=.36+.31*(7-j)
  foil.panel(col,[-1.19,40.195],[6.94,40.195],y,y+.309)
 }
 // 連絡部の暖白色の線状灯。写真で確認できる矢印と三本線の部分。
 for(const u of [-3.53,-.36]){
  for(const y of [.65,2.14,2.63]){
   foil.panel([2.5,1.98,.96],[u-.445,31.17],[u+.445,31.17],y,y+.042)
   for(const s of [-1,1]){
    const x=u+s*.33
    foil.panel([2.5,1.98,.96],[x-.02,31.17],[x+.02,31.17],y+.082,y+.284)
   }
  }
  for(const y of [1.09,1.41,1.73])for(const sign of [-1,1]){
   const x=u+.36*sign
   foil.face([2.5,1.98,.96],[[u,y,31.17],[x,y+.23,31.17],[x,y+.276,31.17],[u,y+.046,31.17]])
  }
  for(let k=0;k<3;k++)foil.panel([2.5,1.98,.96],[u-.37,31.17],[u+.37,31.17],3.6+.25*k,3.64+.25*k)
 }
 for(let j=0;j<6;j++)for(let k=0;k<3;k++){
  const a=1.65*j-5.56+.22*k
  foil.face([2.64,2.16,1.05],[[a,3.41,31.17],[a+.046,3.41,31.17],[a+.65,4.24,31.17],[a+.604,4.24,31.17]])
 }
 // 案内図の家具は二列三台。透明箱の中に金色の包み。
 for(const x of [.4,5.42])for(const d of [33.42,35.46,37.5]){
  room.strip([.72,.54,.33],[x-.42,d],[x+.42,d],.166,.8,.06)
  for(const e of [-.39,.39])for(const f of [-.39,.39])room.strip(ivory,[x+e-.01,d+f],[x+e+.01,d+f],.22,.02,.76)
  for(let k=0;k<13;k++){
   const a=x+rnd()*.64-.32,b=d+rnd()*.61-.3,y=.55+rnd()*.23
   room.face(gold,[[a-.12,y,b],[a-.07,y+.2,b-.12],[a+.13,y,b+.08]])
  }
  for(const side of [-1,1]){
   casework.panel(ivory,[x-.4,d+.4*side],[x+.4,d+.4*side],.22,.98)
   casework.panel(ivory,[x+.4*side,d-.4],[x+.4*side,d+.4],.22,.98)
  }
  casework.strip(ivory,[x-.403,d],[x+.403,d],.98,.806)
  for(const r of [-.4,0,.4])room.strip(ivory,[x-.404,d+r],[x+.404,d+r],.976,.012,.009)
 }
 // 金色の細片と白の空気膜を別々の断面で作る。
 for(let i=0;i<1670;i++){
  const x=rnd()*8.7-1.2,d=31.4+8.8*rnd(),y=2.99+.88*rnd(),k=.53+rnd()*.72
  paper.face([k,k*.66,k*.21],[[x,y,d],[x+.109,y+.04,d+.024],[x+.042,6.2,d+.06],[x-.025,6.2,d]])
 }
 const vitrine=material('tint*=.29+.69*pow(1.-abs(dot(n,eye)),2.);')
 vitrine.transparent=true;vitrine.depthWrite=false;vitrine.forceSinglePass=true
 vitrine.fragmentShader=vitrine.fragmentShader.replace('vec4(haze(tint,P),1.)','vec4(haze(tint,P),.24)')
 casework.mesh('金色の箱の透明な側面',vitrine,19)
 foil.mesh('別棟の額縁と帯状の発光面',material('tint=col;'),32)
 // 低い白い腰壁から上の膨らんだ尖端。前面を一様な板で覆わない。
 for(const sign of [-1,1])for(let j=0;j<10;j++)for(let i=0;i<43;i++){
  const x=sign<0?-10.18:7.57,d=.68+i*.515+.24*(j%2),y=.98+j*.525
  const tip=[x-sign*(.28+rnd()*.44),y+.22+rnd()*.37,d+rnd()*.21-.1]
  const rim=[[x,y-.26,d-.27],[x,y-.26,d+.27],[x,y+.29,d+.27],[x,y+.29,d-.27]]
  for(let l=0;l<4;l++)paper.face(white,[rim[l],rim[(l+1)%4],tip])
 }
 for(const [u,d]of figures)for(let i=0;i<136;i++){
  const r=Math.sqrt(rnd()),a=rnd()*6.283,x=u+Math.cos(a)*r*1.36,z=d+Math.sin(a)*r*1.27
  const y=.09+.13*rnd()*(1.34-r)
  paper.face(white,[[x-.145,y,z],[x-.036,y+.087,z+.106],[x+.156,y,z+.051],[x+.065,y-.02,z-.105]])
 }
 // 床と壁の照明は青紫の場面と夕方に外から見えた赤色。公演の時間推移は未確定。
 const wash=`
  vec2 q=P.xz-vec2(109.868526,84.299022);
  float u=dot(q,vec2(.95455247,.29804293));
  float d=dot(q,vec2(.29804293,-.95455247));
  float low=1.-smoothstep(.1,3.6,P.y);
  vec3 hue=mix(vec3(.801,.693,.913),vec3(1.032,.547,.558),on);
  float edge=abs(u+1.32);
  float pool=exp(-.46*abs(8.-edge))+.65*exp(-.56*abs(d-18.4));
  hue+=vec3(.145,.063,.32)*pool+vec3(.42,.184,.05)*smoothstep(12.,23.,d);
  hue=mix(hue,vec3(.876,.91,.974),(.89-.8*on)*(1.-smoothstep(.6,6.,d)));
  float spot=sin(.72*u+.26*d)*cos(.51*d-.38*u);
  hue+=vec3(.142,.115,.197)*spot;
  hue+=vec3(.23,.165,.35)*pow(max(0.,sin(1.7*d+.69*u)),7.)*smoothstep(2.1,4.8,P.y);
  float lightness=.68+.23*abs(n.y)+.13*dot(n,normalize(vec3(.3,.7,-.5)))+.11*low;
  tint*=hue*lightness;
  if(d<24.){
   float v=exp(-.24*abs(d-16.7));
   tint+=vec3(.09,.02,.36)*v*pow(.5+.5*cos(u*2.7+P.y),4.);
   tint+=vec3(.045,.34,.086)*on*smoothstep(3.4,5.,P.y)*pow(.5+.5*sin(.9*u+d*.58),10.);
  }
  if(d>25.)tint=col*(.68+.28*abs(n.y)+.14*abs(n.x))*(.94+.075*cos(d*2.));
 `
 room.mesh('白い展示室・案内台・二棟の通路と映像室',material(wash+`
  if(P.y<.19&&d<25.){
   float fall=exp(-.18*max(0.,d))*smoothstep(5.,9.1,edge);
   tint*=1.-.24*fall;
   tint+=vec3(.33,.133,.096)*smoothstep(11.,21.5,d)*exp(-.52*edge);
   tint+=vec3(.084,.052,.16)*pow(.5+.5*sin(u*1.3+d),9.)*smoothstep(1.,6.,d);

   tint*=.948-.12*exp(-.27*abs(8.-edge))+.073*sin(d*.85)*cos(u*1.34);
  }
  if(P.y<.2&&d>31.4){
   float s=abs(fract(u*.83)-.5),t=abs(fract(d*.83)-.5);
   tint*=.84+.15*smoothstep(.0,.014,min(s,t));
   if(u> -1.2){
    float raw=abs(fract((d-33.42)*.49+.5)-.5)*2.04;
    float dist=length(vec2(abs(abs(u-2.91)-2.51),raw));
    tint*=1.-.46*exp(-3.*dist);
    tint+=vec3(.39,.215,.071)*exp(-1.6*dist)*(.75+.25*sin(d*48.));
   }
   if(u> -1.2)tint+=vec3(.48,.343,.126)*exp(-.79*abs(u-6.4))*pow(.5+.5*cos(3.36*(d-33.84)),5.);
   tint+=vec3(.22,.126,.042)*pow(1.-abs(n.y*eye.y),4.)*exp(-.67*abs(u+1.1));
  }
 `),70)
 // 白い天井下地と吊り点。NUSSLI 23秒の面から吊元を外さない。
 roomCover(paper)
 function roomCover(sheet){
  sheet.strip(white,[-10.2,11.87],[7.59,11.87],6.89,23.2)
  for(let i=0;i<19;i++){
   const d=1.16+1.13*i
   sheet.strip(white,[-10,d],[7.54,d],6.67,.152,.22)
  }
 }
 // 垂下する白い大きな手。手掌、異なる長さの四指、親指、吊元を同一形状にまとめる。
 const form=new T.IcosahedronGeometry(1,1),source=form.attributes.position
 function oval(target,tone,a,b,r,w=r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5)
  const dir=end.sub(start),h=dir.length()/2
  const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  const vec=new T.Vector3()
  for(let i=0;i<source.count;i+=3){
   const pts=[]
   for(let j=0;j<3;j++){
    vec.fromBufferAttribute(source,i+j);vec.set(vec.x*r,vec.y*h,vec.z*w).applyQuaternion(rot).add(mid)
    pts.push(vec.toArray())
   }
   target.face(tone,pts)
  }
 }
 const sculpture=batch(),glow=[1.23,1.15,1.3]
 for(const [i,[x,d]] of figures.entries()){
  // 膨張と収縮で形の異なる時点。立っている姿、低くしぼんだ膜を区別。
  // 入口から見て中央に抱き合う像、横に手を取り合う像、手前に低い像。
  // 触知図には各造形の種類がないため、写真上の相対位置から割り当てる。
  if([8,11].includes(i)){
   for(let j=0;j<4;j++)oval(sculpture,white,[x-.58,.116,d+j*.105],[x+.58,.16+.038*j,d-.21],.094,.16)
   continue
  }
  const h=i===7?1.11:1
  const link=(a,b,r,w)=>oval(sculpture,glow,[x+a[0],.11+a[1]*h,d+a[2]],[x+b[0],.11+b[1]*h,d+b[2]],r,w)
  if(i===6){
   link([0,.43,.01],[0,.99,-.18],.204,.19)
   link([0,.87,-.17],[0,1.18,-.29],.145)
   for(const sign of [-1,1]){
    link([sign*.127,.55,0],[sign*.21,.046,-.19],.122)
    link([sign*.21,.086,-.19],[sign*.178,.048,.418],.09)
    link([sign*.168,.885,-.116],[sign*.23,.27,-.365],.086)
   }
   continue
  }
  if(i===7||i===3){
   const gap=i===7?.218:.394
   for(const side of [-1,1]){
    const a=side*gap,b=side*(gap-.044),v=side*.066,head=i===7?.112:.009
    link([a,.642,v],[b,1.483,v],.192,.163)
    link([b,1.36,v],[b,1.55,v],.089)
    link([b,1.467,v+head],[b-side*.06,1.768,v+head],.131,.124)
    for(const sign of [-1,1]){
     const z=v+sign*.113
     link([a,.82,z],[a+side*.025,.31,z],.099)
     link([a+side*.025,.43,z],[a+side*.061,.008,z+.014],.088)
     link([a+side*.104,.042,z],[a-side*.145,.037,z],.063)
     const across=i===7?-a-side*.134:sign<0?0:-side*.354
     const end=i===7?1.315:sign<0?.967:1.384
     link([b,1.39,z],[a*.46,end-.059,z+sign*.121],.072)
     link([a*.55,end-.054,z+sign*.126],[across,end,z+sign*.137],.064)
    }
   }
   continue
  }
  link([0,.61,0],[0,1.5,0],.236,.165)
  link([0,1.39,0],[.015,1.76,-.04],.144,.136)
  for(const sign of [-1,1]){
   link([sign*.09,.87,0],[sign*.138,.34,sign*.064],.117,.119)
   link([sign*.138,.45,sign*.064],[sign*.13,-.02,sign*.076],.092)
   link([sign*.13,.04,sign*.075],[sign*.13,.03,sign*.075-.2],.073)
   const front=[1,4,5,9].includes(i)
   link([sign*.16,1.39,0],[sign*.32,1.04,-.065],.086)
   link([sign*.32,1.09,-.06],[sign*(front?.17:.35),front?1.16:.765,front?-.382:-.127],.075)
   if(i===10){
    link([sign*.035,1.38,.11],[sign*.69,1.66,.27],.18,.124)
    link([sign*.15,1.42,.105],[sign*.735,1.12,.22],.108,.097)
   }
  }
 }
 const cloth=()=>material(wash+`
  vec2 t=vec2(u+.43*d,P.y+.27*d)*vec2(4.8,5.4);
  t+=.14*vec2(sin(P.y*21.4+d*8.1),sin(u*17.72+d*2.06));
  t.x+=floor(t.y)*.53;t.y+=.24*fract(t.x);
  float seam=min(abs(fract(t.x)-.5),abs(fract(t.y)-.5));
  float edgeLine=(1.-smoothstep(.003,.014+fwidth(t.x),seam))*(1.-smoothstep(.07,.28,fwidth(t.x)));
  vec2 a=vec2(u*2.19+d*.835,P.y*1.87-d*.17);
  vec2 word=fract(a);
  float printLine=step(.14,grain(floor(a)))*step(abs(word.x-.52),.24)*step(abs(word.y-.5),.27);
  float stroke=1.-smoothstep(.11,.29,abs(fract(word.y*26.)-.5));
  tint*=1.-.168*edgeLine-.42*stroke*printLine*(1.-smoothstep(.005,.029,fwidth(a.y)));
  tint+=vec3(.185,.165,.266)*pow(max(0.,sin(1.81*d+.79*u)),4.);
  tint*=.92+.11*grain(floor(vec2(u,d)*1.13));
  if(P.y<2.34)tint+=vec3(.17,.193,.442)*pow(.5+.5*sin(3.34*u+d),3.);
  tint+=vec3(.1,.092,.155)*pow(1.-abs(dot(n,eye)),2.);
 `)
 sculpture.mesh('案内図の膨張彫刻',cloth(),34)
 // 手は複製行列で配置。入口上の点群と実写で密度と高さの範囲を合わせる。
 const hand=batch()
 oval(hand,white,[0,-.22,0],[0,-1.67,0],.494,.215)
 oval(hand,white,[0,.15,0],[0,-.9,0],.295,.171)
 for(const [i,len]of [2.15,2.39,2.48,2.33].entries()){
  const u=(i-1.5)*.219
  oval(hand,white,[u,-1.08,0],[u*1.31,-len,-.105],.124,.112)
 }
 oval(hand,white,[.22,-.65,0],[.78,-1.68,-.14],.165,.12)
 const geometry=hand.geometry()
 geometry.translate(...xyz(0,0,0).map(v=>-v))
 const count=13*19,hands=add(geometry,cloth(),'白い垂下物',39,count)
 const mat=new T.Matrix4()
 for(let i=0;i<count;i++){
  const x=-9.05+i%13*1.27+.36*rnd(),d=1.16+Math.floor(i/13)*1.13+.38*rnd()
  const scale=.61+.7*rnd(),top=5.76+.73*rnd()
  paper.strip(white,[x-.067,d],[x+.067,d],top-.025,.13,6.91-top)
  for(let n=0;n<3;n++){
   const t=x+Math.cos(i*2+n)*.42,b=d+Math.sin(i*2+n)*.43
   const y=top-.28-(i*31+n*27)%100*.013
   paper.face(white,[[t,y,b],[t+.078,y+.03,b+.068],[t+.115,6.884,b],[t,6.884,b-.02]])
  }
  mat.makeRotationFromEuler(new T.Euler((rnd()-.5)*.41,rnd()*6.28,(rnd()-.5)*.36,'YXZ'))
  mat.scale(new T.Vector3(scale,scale,scale));mat.setPosition(...xyz(x,top,d));hands.setMatrixAt(i,mat)
 }
 hands.computeBoundingSphere()
 paper.mesh('側壁・床の布と垂下材・別棟の金色の吊り材',material(wash),39)
 hands.geometry.addEventListener('dispose',()=>hands.dispose())
 form.dispose()
 // 映像は転載しない。奥の発光円と別室の地球の輪郭を色と明暗で示す。
 const uv=[[0,0],[1,0],[1,1],[0,1]]
 screen.panel([1,0,0],[-6.39,23.22],[3.84,23.15],.14,5.99,uv)
 for(const [a,b] of cinema.slice(0,2)){
  const t=(a[0]+b[0])*.5
  screen.panel([0,0,1],[a[0]+(t< -4?1:-1)*.14,a[1]+.15],[b[0]+(t< -4?1:-1)*.14,b[1]-.15],.33,5.57,uv)
 }
 screen.panel([0,0,1],[-8.19,40.29],[-1.34,40.29],.33,5.57,uv)
 const map=brazilMap()
 const panel=screen.mesh('第一展示室奥の光と別室の映像面',material(`
  vec2 q=(U-.5)*vec2(col.r>.5?1.747:1.27,1.);
  float r=length(q);
  if(col.r>.5){
   vec2 p=q+.022*vec2(sin(q.y*51.+sin(q.x*67.)),cos(q.x*38.+sin(q.y*72.)));
   float k=grain(floor(p*185.))*.34+grain(floor(p*70.))*.42+grain(floor(p*35.))*.56;
   k+=.23*sin(p.x*61.)*cos(p.y*45.);
   tint=vec3(.049,.031,.056)+vec3(1.64,.736,.138)*(1.-smoothstep(.357,.367,r))*(.87+k);
   tint+=vec3(1.42,.697,.252)*exp(-56.*abs(r-.358));
  }else if(col.g>.135){
   // 施工映像39秒と見学記録29の額で同じ場所に見えた色面。印刷原画は使用しない。
   vec2 p=U-.5;
   float h=grain(floor(U*65.));
   tint=vec3(1.18,1.13,1.06)+.063*h;
   if(col.g<.4){
    float edge=.23+.116*cos(5.*p.y)+.035*h;
    if(abs(p.x)<edge&&p.y<.089+edge*.53)tint=vec3(.127,.114,.16);
    if(abs(p.x)<.176&&abs(p.y+.224)<.139)tint=mix(vec3(.963,.124,.22),vec3(.072,.694,.61),step(.01,p.x));
    if(length(vec2(p.x,p.y*1.64-.442))<.172)tint=vec3(.633,.404,.119)+vec3(1.,.831,.376)*(.56+h);
   }else if(col.g<.6){
    tint=mix(vec3(1.06,.784,.788),vec3(.702,.892,1.06),smoothstep(-.168,.17,p.x));
    if(.18<abs(p.x)&&p.y<.26)tint*=vec3(.858,.724,.85);
    if(abs(p.x)<.12&&abs(p.y+.08)<.215)tint=vec3(.052,.104,.22);
    if(abs(p.x-.13)<.068&&abs(p.y+.32)<.081)tint=vec3(.987,.152,.12);
   }else{
    float trace=abs(p.y-.31*p.x-.018*h);
    tint-=vec3(.245,.198,.123)*exp(-93.*trace);
    if(length(vec2(p.x-.124,1.3*p.y-.192))<.12+.026*h)tint=vec3(.114,.102,.16);
   }
  }else{
   float arc=smoothstep(.3,.48,r);
   tint=vec3(.017,.017,.036)+vec3(.021,.18,.91)*(1.-smoothstep(.475,.48,r))*(.67+.45*arc);
   tint+=vec3(.32,.54,.95)*exp(-49.*abs(r-.475));
   float sea=1.-smoothstep(.463,.477,r);
   tint+=vec3(.09,.137,.18)*sea*(.5+.5*sin(9.*q.x+1.4*sin(q.y*8.)));
   tint+=vec3(.116,.204,.212)*sea*grain(floor(q*112.));
   vec4 contour=texture2D(mapInk,U);
   float textureGrain=grain(floor(q*120.))*.22+grain(floor(q*47.))*.14;
   tint=mix(tint,contour.rgb*(.97+textureGrain),contour.a);

  }
 `,{mapInk:{value:map}}),36)
 panel.material.fragmentShader='uniform sampler2D mapInk;\n'+panel.material.fragmentShader
 panel.material.addEventListener('dispose',()=>map?.dispose())
}

// 43の場面。南米の海岸線と国境、光る国名と左の三行を手描きで近似。
function brazilMap(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=384
 const ctx=canvas.getContext('2d')
 const border=(point,fill,stroke)=>{
  ctx.beginPath()
  for(const [x,y]of point)ctx.lineTo(x,y)
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke()
 }
 const coast=[[113,99],[129,94],[134,82],[159,72],[177,79],[202,73],[211,84],[228,84],[240,95],[258,93],[266,105],[285,109],[307,124],[321,129],[316,140],[311,146],[302,159],[301,166],[294,177],[292,197],[279,216],[255,228],[242,234],[237,246],[224,261],[215,273],[210,284],[198,286],[200,294],[182,308],[175,323],[156,346],[148,349],[155,334],[151,333],[157,320],[153,306],[160,269],[150,238],[147,212],[143,203],[125,193],[112,174],[104,156],[105,147],[116,132]]
 const land=ctx.createLinearGradient(127,75,238,320)
 land.addColorStop(0,'#284e77');land.addColorStop(.63,'#423765');land.addColorStop(1,'#26294b')
 border(coast,land,'#7b8ebe')
 const tone=ctx.createLinearGradient(175,96,290,203)
 tone.addColorStop(0,'#466451');tone.addColorStop(.56,'#b27651');tone.addColorStop(1,'#e78a91')
 ctx.shadowColor='#ffc155';ctx.shadowBlur=5;ctx.lineWidth=2
 border([[142,168],[155,151],[149,148],[157,132],[154,123],[168,126],[183,114],[195,111],[191,100],[205,103],[210,96],[223,106],[238,107],...coast.slice(9,28),[203,269],[217,257],[217,246],[209,245],[207,227],[196,224],[196,207],[184,203],[184,191],[170,188],[163,175],[157,181],[155,174],[142,177]],tone,'#ffe88b')
 ctx.fillStyle='#fff9ae';ctx.font='italic 22px Georgia,serif'
 ctx.fillText('Brazil',216,167)
 ctx.font='italic 12px Georgia,serif'
 for(const [i,line]of ['5ᵗʰ largest country in the world by area','8,5 million km²','Over 210 million inhabitants'].entries())ctx.fillText(line,15,241+i*15,128)
 ctx.fillStyle='#f2f7ff';ctx.font='15px sans-serif';ctx.shadowColor='#4386bb'
 ctx.fillText('You could fit Japan inside it about',63,365,213)
 return new T.CanvasTexture(canvas)
}

// 見学記録12と入口触知図で読み取れる見出しのみ組版。写真・QR画像は使わない。
function lettering(batch,material){
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas')
 cv.width=1024;cv.height=768
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#fff';ctx.strokeStyle='#fff'
 function label(x,y,text,size,max=480){
  ctx.font=size+'px "Helvetica Neue","Hiragino Sans",sans-serif'
  ctx.fillText(text,x,y,max)
 }
 function line(a,b,y){ctx.fillRect(a,y,b-a,1.5)}
 label(16,24,'ループするパビリオン – 5つの幕で構成',19,340)
 label(16,48,'LOOPING PAVILION –',21)
 label(16,72,'CONSISTING OF 5 ACTS:',21)
 const acts=[['存在する','EXIST','EXISTIR'],['異なる','DIFFER','DIFERIR'],['合流する','CONFLUENCE','CONFLUIR'],['消え去る','EXTINGUISH','EXTINGUIR'],['再び存在する','RE-EXIST','REEXISTIR']]
 acts.forEach(([jp,en,pt],i)=>{
  const y=135+i*53
  line(16,351,y)
  label(16,y+24,'第'+(i+1)+'幕 ・ ACT '+(i+1)+' ・ ATO '+(i+1),19)
  label(16,y+48,jp+' ・ '+en+' ・ '+pt,18,335)
 })
 line(16,351,400)
 for(const [i,str] of ['展示は2つのパビリオンで体験頂けます','THE EXPERIENCE TAKES PLACE IN BOTH PAVILIONS','A EXPERIÊNCIA É REALIZADA NOS DOIS PAVILHÕES'].entries())
  label(16,414+11*i,str,10.8,318)
 for(const [i,str]of ['合計体験時間：約20分','DURATION OF THE ENTIRE EXPERIENCE:','APPROXIMATELY 20 MINUTES','TEMPO DA EXPERIÊNCIA COMPLETA:','APROXIMADAMENTE 20 MINUTOS'].entries())
  label(16,451+11*i,str,10.8,313)
 for(const [i,str]of ['クレジット','CREDITS','CRÉDITO'].entries())label(68,517+i*14,str,13)
 function marker(x,y,w){
  ctx.save();ctx.translate(x,y);ctx.scale(w/22,w/22)
  for(let a=0;a<22;a++)for(let b=0;b<22;b++){
   if((a<6||a>15)&&b<6||a<6&&b>15)continue
   if((a*13*b+41*a+3*b)%21<9)ctx.fillRect(a,b,1.06,1.06)
  }
  for(const [a,b]of [[0,0],[16,0],[0,16]]){
   ctx.lineWidth=1;ctx.strokeRect(a+.5,b+.5,5,5);ctx.fillRect(a+2,b+2,2,2)
  }
  ctx.restore()
 }
 marker(16,505,41)
 label(384,75,'ようこそ、お楽しみください！',15,237)
 for(const [i,[jp,en]]of [['禁煙','NO SMOKING'],['写真撮影可','PHOTOGRAPHY ALLOWED'],['飲食禁止','NO FOOD OR DRINK'],['ペット可','PETS ALLOWED'],['彫刻には触れないでください。','PLEASE DO NOT TOUCH']].entries()){
  const y=130+i*62
  // 画角でクリップされた末尾は補完せず、罫線と手前の記号を残す。
  for(const t of [0,21,41])line(384,616,y+t)
  label(414,y+16,jp,13,202)
  label(414,y+36,en,12,202)
  ctx.save();ctx.translate(393,y+10);ctx.lineWidth=1.28
  function icon(...path){
   ctx.beginPath();ctx.moveTo(...path[0])
   for(const v of path.slice(1))ctx.lineTo(...v)
   ctx.stroke()
  }
  if(i===0){ctx.strokeRect(-7,-1,14,2);icon([-7,-3],[-6,-5],[-7,-7])}
  if(i===1){ctx.strokeRect(-7,-5,14,10);ctx.beginPath();ctx.arc(0,0,2.7,0,Math.PI*2);ctx.stroke()}
  if(i===2){icon([-5,-7],[4,-7],[3,1],[-3,1],[-5,-7]);icon([0,1],[0,7]);icon([-4,7],[4,7])}
  if(i===3){icon([-5,-7],[0,-4],[5,-7],[5,4],[3,7],[-3,7],[-5,4],[-5,-7]);for(const n of [-2,2])icon([-8,n],[8,n])}
  if(i===4){icon([-5,-5],[-3,1],[5,-2],[5,0],[1,2],[3,6],[-2,7],[-6,3])}
  if(i%2===0)icon([-7,-8],[7,8])
  ctx.restore()
 }
 // 触知案内の二棟と誘導の折れを同じ座標から描く。
 label(659,23,'私たちが存在する目的は何でしょうか？',13,340)
 label(659,43,'EXISTING, WHAT IS THE PURPOSE?',13)
 label(659,62,'カエターノ・ヴェローゾ',12)
 marker(966,31,43)
 for(let i=0;i<4;i++){
  const x=659+72*i
  for(let j=0;j<4;j++)for(let k=0;k<16;k++){
   if((i*5+j+k)%9===0)continue
   ctx.fillRect(x+3*k,66+4*j,1+(k%2),1+(i+k)%3)
  }
 }
 ctx.fillRect(656,87,362,1.6)
 ctx.lineWidth=3
 ctx.strokeRect(660,99,66,122);ctx.strokeRect(745,99,189,122)
 const u=([x,d])=>[934-d*6.79,151-x*6.6]
 for(const lines of [baffles,guidance]){
  ctx.setLineDash(lines===baffles?[]:[2,2])
  for(const path of lines){
   ctx.beginPath();ctx.moveTo(...u(path[0]))
   for(const v of path.slice(1))ctx.lineTo(...u(v))
   ctx.stroke()
  }
 }
 for(const v of figures){
  const [x,y]=u(v)
  ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x-3,y+2);ctx.lineTo(x+3,y+2);ctx.fill()
 }
 for(const [i,text] of ['現在地','立体造形物','誘導用ブロック','壁','インテリア','出口'].entries())label(946,113+i*19,text,10,70)
 label(5,612,'ブラジル・我々の存在の真意とは。',42,1004)
 label(5,674,'EXISTING, WHAT IS THE PURPOSE?',42,1004)
 label(5,753,'A    I    R　　　空　気',73,1004)
 // 入口の案内に併記されたポルトガル語と細い罫線。
 label(16,93,'PAVILHÃO EM LOOPING –',15)
 label(16,111,'COMPOSTO POR 5 ATOS:',15)
 label(384,92,'WELCOME, ENJOY YOUR VISIT!',15,231)
 label(384,109,'BEM-VINDO, DIVIRTA-SE!',15,231)
 for(const [i,pt]of ['PROIBIDO FUMAR','PERMITIDO FOTOGRAFAR','PROIBIDO COMER E BEBER','PERMITIDO ANIMAIS DE','FAVOR NÃO TOCAR NA'].entries()){
  label(414,187+i*62,pt,11,202)
 }
 // 施工者の58秒と39秒の発光文字。断片だけ判別できる行の残りは明暗のまとまりで示す。
 const bands=['','FABRICANTE DE','A SOURCE OF WEALTH AND','RÉPTEIS','MIGUEL','HUNI KUIN','PARA','','']
 for(const [i,words] of bands.entries()){
  const y=239+i*29
  const start=words?745:657
  ctx.font='17px "Helvetica Neue",sans-serif'
  const last=start+Math.min(170,ctx.measureText(words).width*.5)+6
  for(let x=658;x<1014;x+=6){
   if((words&&x>start-5&&x<last)||((x+17*i)%49)<5)continue
   const alpha=.52+.08*((x+3*i)%6)
   ctx.globalAlpha=alpha
   const top=y+6+(x*i+3*i)%3
   ctx.fillRect(x,top,1,14);ctx.fillRect(x,top+2+(x+i*3)%11,3,1.3)
   if((i+x)%5<3)ctx.fillRect(x+3,top+1,1,8+(x%5))
  }
  ctx.globalAlpha=1
  if(words){ctx.save();ctx.translate(start,y+20);ctx.scale(.5,1);ctx.fillText(words,0,0,340);ctx.restore()}
 }
 label(653,539,'BRASIL   ブラジル',32,352)
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=4
 const ink=batch(),uv=(x,y,w,h)=>[[x/1024,1-(y+h)/768],[(x+w)/1024,1-(y+h)/768],[(x+w)/1024,1-y/768],[x/1024,1-y/768]]
 ink.panel([1,1,1],[4.91,.023],[7.01,.023],.235,2.25,uv(0,0,631,552))
 const dark=[.154,.125,.169]
 ink.face(dark,[[5.89,.831,1.053],[6.97,.831,1.053],[6.97,1.023,1.651],[5.89,1.023,1.651]],uv(645,0,379,238))
 for(const [a,b,y] of [[3.16,2.64,560],[.98,3.38,622],[-6.89,2.83,560]]){
  ink.face(dark,[[a,.074,b],[a,.074,b+3.41],[a-.16,.074,b+3.41],[a-.16,.074,b]],uv(0,y,1024,58))
 }
 for(const sign of [-1,1])for(const d of [4.2,9.15,13.62,18.26]){
  const u=sign<0?-10.14:7.53
  ink.panel(dark,[u,d+sign*3.2],[u,d-sign*3.2],.172,.726,uv(0,681,1024,87))
 }
 for(let i=0;i<8;i++){
  const y=.36+.31*(7-i)
  // 各帯の奥行は表示面より1cm手前。裏面へ日除け材のように突き出さない。
  ink.panel([.225,.169,.188],[-1.17,40.183],[6.93,40.183],y+.031,y+.278,uv(649,239+29*(i+1),375,28))
 }
 for(let i=0;i<3;i++){
  const l=33.1+i*1.86
  ink.panel([1.45,1.38,1.25],[7.49,l+1.51],[7.49,l],.465,.655,uv(650,506,373,39))
  ink.panel([1.45,1.38,1.25],[7.49,l],[7.49,l+1.51],2.995,2.8,uv(650,506,373,39))
 }
 const mat=material('tint=col;', {ink:{value:tex}})
 mat.fragmentShader='uniform sampler2D ink;\n'+mat.fragmentShader.replace('if(P.y<captureFloor)discard;','if(P.y<captureFloor||texture2D(ink,U).a<.41)discard;')
 mat.addEventListener('dispose',()=>tex.dispose())
 ink.mesh('ガラスの各幕案内・触知図と床の文字',mat,19)
}
