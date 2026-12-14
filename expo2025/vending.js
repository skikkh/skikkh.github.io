import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {air,shade,vert,varying} from './light.js'

// 静けさの森東、Mori-55。正面から見た右が +x、通路側が +z。寸法は m。
const X=87.71,Z=-104.91,theta=.0829,c=Math.cos(theta),s=Math.sin(theta)
const machines=[-2.54,-1.27,0,1.27,2.54]
const taps=[[4.07,0,.24,-.19],[4.93,0,.68,-.56]]
const white=0xf4f5f7,edge=0xd5d9dd,metal=0xa6a9ac,black=0x191a21,ink=0x34383d
const pi=Math.PI

// uv に発光量と光沢を格納。負の光沢は筐体前板の塗装範囲。
// 本体の穴には塗装面自体がないので、色が窓や受け皿の手前に出ない。
function finish(light,glass=false){
  return new T.ShaderMaterial({
    uniforms:light.uniforms,vertexShader:vert,vertexColors:true,transparent:glass,depthWrite:!glass,
    side:T.FrontSide,fragmentShader:varying+air+shade+`
    float disc(vec2 p,float r){
      float d=length(p),w=max(fwidth(d)*.55,.0001);
      return 1.-smoothstep(r-w,r+w,d);
    }
    vec3 paint(vec2 q,vec3 enamel){
      vec3 red=vec3(.908,.035,.132),blue=vec3(.015,.328,.713);
      // 左端2台は点群で色が取れた下端だけ。
      if(q.x< -1.9)return mix(enamel,red,disc(q-vec2(-2.99,.18),.31));
      if(q.x< -.64)return mix(enamel,blue,disc(q-vec2(-1.04,.04),.236));
      if(q.x< .64)return enamel;
      if(q.x<1.91){
        vec2 p=q-vec2(1.27,0.);
        enamel=mix(enamel,blue,disc(p-vec2(.488,1.722),.11));
        enamel=mix(enamel,red,disc(p-vec2(.307,.003),.276));
        vec2 a=p-vec2(.36,.627),b=p-vec2(.502,.696);
        enamel=mix(enamel,red,disc(a,.066));
        enamel=mix(enamel,mix(vec3(1.),blue,disc(a-vec2(.052,.027),.016)),disc(a-vec2(.052,.027),.031)*disc(a,.066));
        enamel=mix(enamel,blue,disc(b,.044));
        return mix(enamel,vec3(1.),disc(b+vec2(.034,.029),.018)*disc(b,.044));
      }
      vec2 p=q-vec2(2.54,0.);
      enamel=mix(enamel,blue,disc(p-vec2(.657,.415),.597));
      enamel=mix(enamel,red,max(disc(p-vec2(.30,1.06),.316),step(.454,p.x)*step(.94,p.y)));
      enamel=mix(enamel,blue,disc(p-vec2(.596,1.92),.141));
      vec2 eye=(p-vec2(.246,.34))/vec2(.173,.249);
      eye.x+=eye.y*.16;
      enamel=mix(enamel,vec3(.988),disc(eye,1.));
      return mix(enamel,blue,disc(eye-vec2(.572,.078),.46));
    }
    void main(){
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      vec2 delta=P.xz-vec2(87.71,-104.91);
      float x=dot(delta,vec2(-.9965657,-.0828051));
      float z=dot(delta,vec2(.0828051,-.9965657));
      float facing=sat(dot(v,n)),dark=max(night,after);
      vec3 skyLight=atmosphere(reflect(-v,n));
      `+(glass?`
      float f=.042+.63*pow(1.-facing,4.);
      gl_FragColor=vec4(haze(mix(col,skyLight,.65),P),min(.87,U.x+f));
      `:`
      vec3 pigment=U.y<0.&&z>.3975?paint(vec2(x,P.y),col):col;
      float key=lightAt(P,n)*sat(dot(n,sun));
      float gloss=abs(U.y);
      vec3 daylight=vec3(.74,.775,.826)+.096*n.y+key*mix(vec3(.46,.409,.34),vec3(.79,.48,.185),dusk);
      vec3 illumination=mix(daylight,vec3(.137,.179,.25)+n.y*.048,dark);
      float localX=mod(x+.635,1.27)-.635;
      vec2 gap=max(vec2(abs(localX+.043)-.484,abs(P.y-1.35)-.412),0.);
      float spillLight=exp(-8.*length(gap)-11.*abs(z-.385))*step(abs(x),3.154);
      illumination+=vec3(.36,.417,.465)*spillLight*(.15+.85*dark);
      // 棚の奥や見本の足元で光が遮られ、端に向かって弱くなる。
      float rack=step(.946,P.y)*step(P.y,1.753)*step(abs(localX+.041),.465)*step(abs(x),3.154)*step(.204,z)*step(z,.39);
      float level=mod(P.y-.991,.272);
      float occlusion=.27*(1.-smoothstep(.0,.046,level))+.19*smoothstep(.15,.258,level)+.19*smoothstep(.367,.465,abs(localX+.041));
      vec3 result=pigment*mix(illumination,vec3(.91,.973,1.04),min(1.,U.x))*(1.-rack*occlusion);
      result*=.79+.21*smoothstep(.01,.125,P.y);
      result+=pigment*max(U.x-1.,0.);
      result+=gloss*skyLight*(.036+.39*pow(1.-facing,3.));
      result+=gloss*key*pow(sat(dot(normalize(sun+v),n)),85.);
      result+=gloss*spillLight*.41*pow(sat(dot(normalize(vec3(.42,.58,-.704)+v),n)),40.);
      gl_FragColor=vec4(haze(result,P),1.);
      `)+`
    }`
  })
}

// 一つの部品群を一度だけ連結し、同じ型の繰り返しは配置行列だけを持つ。
function kit(){
  const p=[],n=[],rgb=[],uv=[],index=[]
  const v=new T.Vector3(),o=new T.Object3D(),nm=new T.Matrix3()
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  function part(g,k,x,y,z,w=1,h=1,d=1,em=0,gloss=.14,rx=0,ry=0,rz=0){
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz)
    o.updateMatrix();nm.getNormalMatrix(o.matrix)
    const start=p.length/3,a=g.attributes
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix)
      p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm)
      n.push(v.x,v.y,v.z)
      rgb.push((k>>16)/255,((k>>8)&255)/255,(k&255)/255)
      uv.push(em,gloss)
    }
    for(let i=0;i<(g.index?.count??a.position.count);i++)index.push(start+(g.index?g.index.getX(i):i))
  }
  function box(x,y,z,w,h,d,k,em=0,gloss=.14,rx=0,ry=0,rz=0){
    part(cube,k,x,y,z,w,h,d,em,gloss,rx,ry,rz)
  }
  function face(x,y,z,w,h,k,em=0,roll=0){
    part(plane,k,x,y,z,w,h,1,em,.08,0,0,roll)
  }
  function round(x,y,z,w,h,d,r,k,em=0,gloss=.26,rx=0,rz=0){
    part(new RoundedBoxGeometry(w,h,d,1,r),k,x,y,z,1,1,1,em,gloss,rx,0,rz)
  }
  function oval(x,y,z,w,h,d,k,em=0,gloss=.4,steps=20){
    part(new T.CylinderGeometry(.5,.5,1,steps),k,x,y,z,w,d,h,em,gloss,pi/2)
  }
  function ring(x,y,z,w,h,ratio,k,em=0){
    part(new T.RingGeometry(ratio*.5,.5,24),k,x,y,z,w,h,1,em,.54)
  }
  function build(parent,mat,name,at){
    if(!index.length)return
    const g=new T.BufferGeometry()
    for(const [key,data,stride] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,stride))
    g.setIndex(index)
    const m=at?new T.InstancedMesh(g,mat,at.length):new T.Mesh(g,mat)
    if(at)at.forEach(([x,y=0,z=0,angle=0],i)=>{
      m.setMatrixAt(i,new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
    })
    m.name=name;m.computeBoundingSphere?.()
    parent.add(m)
  }
  return {part,box,face,round,oval,ring,build}
}

function cabinet(main,clear){
  const {box,round}=main
  // 外箱・扉・窓。前板を分割して陳列室と取り出し口を実際に抜く。
  round(0,.947,-.101,1.224,1.786,.598,.011,white)
  box(0,.947,.201,1.213,1.771,.006,ink)
  function panel(l,r,b,t){
    box((l+r)/2,(b+t)/2,.302,r-l,t-b,.196,white,0,-.21)
  }
  panel(-.612,.612,1.764,1.84)
  panel(-.612,-.524,.941,1.764)
  panel(.442,.612,.941,1.764)
  panel(-.612,.612,.58,.941)
  panel(-.612,-.351,.407,.58)
  panel(.287,.612,.407,.58)
  panel(-.612,.612,.054,.407)
  box(-.041,1.3525,.212,.966,.823,.016,0xe4e7e8,.61)
  for(const x of [-.516,.434])box(x,1.3525,.308,.016,.823,.176,edge,.36)
  box(-.041,1.754,.306,.934,.02,.172,edge,.53)
  box(-.041,.949,.306,.934,.016,.172,metal,.4)
  // 片持ちの受け棚にサンプルが接し、押しボタンだけがガラスより手前に出る。
  for(let j=0;j<3;j++){
    const y=.957+.272*j
    box(-.041,y+.017,.282,.932,.034,.124,0xc3c5c6,.46)
    round(-.041,y+.017,.375,.934,.043,.062,.008,white,.57)
    box(-.041,j===2?1.7415:y+.2695,.268,.864,.005,.03,0xf2fbff,1.25)
    clear.face(-.041,y+(j===2?.141:.1535),.391,.932,j===2?.205:.23,0xe1f5ff,.024)
  }
  // 奥壁、黒い側板、返しを付けた金属トレー、半透明の押し蓋。
  box(-.032,.4935,.212,.638,.173,.016,0x171a22)
  for(const x of [-.345,.281])box(x,.4935,.307,.012,.173,.174,ink)
  box(-.032,.573,.308,.614,.014,.176,black)
  box(-.032,.422,.303,.614,.03,.166,0x717782,0,.74)
  box(-.032,.438,.389,.614,.029,.008,0x525864,0,.74)
  clear.face(-.032,.51,.395,.614,.115,0x363948,.56)
  // 共通の固定板。上面から本体底までを脚でつなぐ。
  for(const x of [-.456,.456]){
    box(x,.013,0,.29,.026,.862,0xb5b3a8)
    for(const z of [-.316,.316])box(x,.04,z,.157,.028,.131,ink)
  }
  // 決済機器の大きい部材は中距離でも残す。
  box(.16,.887,.405,.112,.04,.01,black)
  round(.16,.772,.429,.124,.14,.058,.007,black)
  box(.16,.789,.46,.094,.065,.004,0x263747,.48,.5)
  box(.16,.729,.46,.098,.041,.004,edge,.31)
  round(.443,.866,.413,.13,.097,.026,.012,black)
  main.oval(.515,.879,.414,.087,.087,.028,ink)
  main.oval(.515,.879,.43,.057,.057,.004,metal)
  round(.43,.862,.435,.071,.016,.018,.006,0xf6a32e,0,.32,0,.33)
  round(.535,1.031,.405,.049,.097,.01,.005,metal)
  // Mori-14 で確認できる側面下部の放熱口。
  for(const side of [-1,1])box(side*.612,.222,.025,.002,.232,.389,ink)
}

// 参照で判別した短い表示。各線を前面上の細いポリゴンにしておく。
const strokes={
 C:['802002062888'],O:['206082866828060220'],L:['000888'],D:['00608286680800'],
 F:['080080','0464'],R:['08006081836404','4488'],E:['80000888','0464'],
 W:['0028446880'],A:['084088','2666'],T:['0080','4048'],
 '0':['206082866828060220'],'₂':['14234354552868'],
 '販':['1030361610','1232','1434','1708','3748','80404638','42827758','5288'],
 '売':['0181','2373','4043','06048486','353618','55588886'],
 '中':['0282850502','4048'],
 '食':['034083','4241','2823737626','2474','2818','2837','4688','8677'],
 'べ':['05143387','5162','7182'],
 'て':['027143353658'],
 'た':['0372','302418','4474','465778'],
 'を':['0171','4033144355','8345263767'],
 '未':['1171','0484','4048','4408','4488'],
 '来':['0181','0585','4048','4508','4588','1224','7254'],
 'の':['413526170603214171838668'],
 '資':['0021','0322','5032','418172','616243','6283','2474772724','2575','2676','3718','5788'],
 '源':['0011','0314','1608','80303628','6052','4282854542','4383','656858','4637','7687'],
 'に':['101728','4272','465788'],
 '使':['3004','2228','3181','3383853533','50564738','3688'],
 'い':['0115263755','628485'],
 'ま':['1171','1474','5057381807164678'],
 'す':['0282','50564728','542414253555'],
 '！':['4045','4748']
}
function type(k,text,x,y,z,h,color,em=0){
  const a=h/8
  let origin=x-(text.length*10.5-2.5)*a/2
  for(const ch of text){
    for(const line of strokes[ch]){
      for(let i=2;i<line.length;i+=2){
        const u=Number(line[i-2]),v=Number(line[i-1]),dx=Number(line[i])-u,dy=Number(line[i+1])-v
        if(!dx&&!dy)continue
        k.face(origin+(u+dx/2)*a,y+(4-v-dy/2)*a,z,Math.hypot(dx,dy)*a+.45*a,(ch.charCodeAt(0)<128?1.23:.87)*a,color,em,Math.atan2(-dy,dx))
      }
    }
    origin+=10.5*a
  }
}

function hardware(k){
  const {box,oval,face,ring}=k
  // 取付ねじ、鍵穴とレバーの支点。硬貨投入口は作らない。
  oval(.529,1.15,.402,.017,.017,.004,ink)
  oval(.535,1.041,.409,.039,.042,.006,0x77787c)
  oval(.535,1.041,.414,.031,.031,.006,0xd6d2ca)
  face(.535,1.041,.4173,.017,.004,black)
  ring(.515,.879,.4324,.069,.069,.92,0xd6b064)
  oval(.515,.879,.433,.04,.04,.002,0x626e72)
  oval(.4,.853,.437,.029,.029,.017,0xffb035)
  // 端末の4キー、状態表示とタッチ／読み取りの窓。
  for(const a of [-1,1]){
    for(const b of [-1,1])box(.16+a*.052,.79+b*.014,.459,.008,.022,.003,ink)
    for(const t of [-1,1])face(.16+a*.052,.805+.0016*t,.461,.005,.0014,0xffb545,.85,a*t*.68)
    face(.108,.775,.461,.007,.0014,0xed343a,.7,a*.74)
  }
  ring(.212,.775,.461,.006,.006,.58,0x44ed96,.92)
  type(k,'0',.167,.891,.4105,.012,0xed342e,1.04)
  type(k,'販売中',.193,.894,.4105,.006,0x65ed8b,1.03)
  face(.16,.807,.4624,.084,.009,0x48679e,.62)
  face(.135,.789,.4624,.02,.013,0xc7d2dd,.64,.21)
  face(.14,.785,.4628,.017,.011,0x628dc7,.72,.21)
  face(.18,.788,.4624,.013,.022,0xc7d2dd,.64,-.27)
  face(.18,.788,.4628,.01,.016,0x517cbc,.82,-.27)
  face(.16,.729,.4624,.076,.028,0xfafcff,.43)
  box(.316,.825,.401,.102,.101,.002,0xbabfc6)
  box(.316,.825,.403,.097,.096,.002,white)
  // 受取口のヒンジと押し位置の丸印。
  for(const x of [-.274,.21])box(x,.559,.39,.06,.014,.012,0x737781,0,.71)
  ring(-.032,.509,.3956,.053,.053,.93,0xe5e7e8)
  ring(-.032,.509,.3956,.044,.044,.93,0xc9cbd0)
  for(let i=-1;i<=1;i++)face(-.032+.005*i,.51,.3956,.003,.022-.005*Math.abs(i),white)
  // 幅の細い通風ルーバー。下端の開口は中央ほど高い。
  for(let j=-18;j<=18;j++){
    const h=.004+.018*(1-(j/19)**2)
    box(-.03+j*.014,.113+h/2,.401,.007,h,.002,0x505863)
  }
  for(const side of [-1,1]){
    for(let i=-7;i<=7;i++)box(side*.614,.222+i*.014,.025,.003,.004,.386,0x7b8086,0,.53)
    for(const z of [-.382,.382]){
      box(side*.456,.027,z,.238,.002,.013,metal)
      k.part(new T.CylinderGeometry(.012,.012,.008,6),ink,side*.456,.032,z)
    }
  }
}

function button(k,detail){
  k.oval(0,0,.408,.057,.033,.004,0x505660,.14,.5,detail?18:8)
  k.oval(0,0,.411,.052,.028,.004,0x181d28,.13,.73,detail?18:8)
  if(!detail)return
  k.ring(0,0,.4133,.048,.025,.93,0x3b4654,.23)
  k.face(.012,-.004,.4136,.013,.004,0x279add,.88)
  k.oval(-.017,.004,.4136,.004,.004,.001,0x268aff,1.23,.66,8)
  type(k,'COLD',.012,-.004,.4139,.0023,white,.91)
}

// ペットボトル見本は底・胴・肩・短い口・キャップを連続した回転体で構成。
// 赤い栓の小型だけは下段の低い見本。価格とラベルの細字は推定しない。
function sample(k,id,detail,mobile){
  const small=id===3
  const h=small?.151:id===0?.216:.21,r=small?.03:id===0?.033:.0315
  const band=[0x1484c8,0x668559,0x58413a,0x3384bc][id]
  const body=[0xb8d3e4,0xa4b697,0x754b36,0xdcf0f5][id]
  const cap=[0x1481bf,0x789349,0x513125,0xca252a][id]
  const count=detail?(mobile?10:14):7
  function lathe(points,color,gloss=.42){
    const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(r*x,h*y)),count)
    k.part(g,color,0,0,0,1,1,1,.79,gloss)
  }
  lathe(detail?[[0,0],[.79,0],[.97,.02],[1,.06],[.96,.08],[1,.10],[.96,.13],[1,.15],[.96,.18],[1,.2],[1,.24]]:[[0,0],[1,.035],[1,.24]],body,.71)
  const low=id===0?.51:small?.38:.33
  lathe([[1,.24],[1,low]],band)
  lathe([[1,low],[1,.725]],id===0?0xb7daea:small?0xe9f2fc:0xe0e3d6,.23)
  lathe(detail?[[1,.725],[.98,.75],[.96,.779],[.85,.814],[.56,.858],[.405,.88],[.405,.91]]:[[1,.725],[.43,.9],[.43,.91]],body,.7)
  lathe(detail?[[.405,.91],[.51,.91],[.51,.929],[.458,.934],[.477,.941],[.477,.992],[.426,1],[0,1]]:[[.43,.91],[.43,1],[0,1]],cap)
  if(detail){
    // 帯正面の色面を曲面に沿わせる。写真から特定できない商標・字は描かない。
    const tea=id===1||id===2
    const badge=new T.BufferGeometry(),p=[],idx=[]
    const step=2*pi/count,limit=tea?.53:.68
    const angles=[-limit,limit]
    for(let j=-7;j<=7;j++)angles.push(limit*Math.sin(j*pi/16))
    for(let j=-2;j<=2;j++)if(Math.abs(j*step)<limit)angles.push(j*step)
    // 帯と全く同じ多角形で分割。円の中心から張る扇形では胴に潜る。
    for(const angle of Array.from(new Set(angles)).sort((a,b)=>a-b)){
      const u=angle/limit,i=p.length/3
      const rho=(r+.00016)*Math.cos(step/2)/Math.cos(angle-(Math.floor(angle/step)+.5)*step)
      for(const side of [-1,1]){
        const v=side*Math.sqrt(Math.max(0,1-u*u))
        p.push(rho*Math.sin(angle),h*(tea?.64:small?.581:.552)+v*.015+u*.004,rho*Math.cos(angle))
      }
      if(i)idx.push(i-2,i,i+1,i-2,i+1,i-1)
    }
    badge.setAttribute('position',new T.Float32BufferAttribute(p,3))
    badge.setIndex(idx)
    badge.computeVertexNormals()
    k.part(badge,tea?0xb62b35:small?0x5694c0:0xe8f2f5,0,0,0,1,1,1,.76,.31)
  }
}

function displays(parent,mat,detail,mobile){
  const centers=[],products=[[],[],[],[]]
  for(const m of machines){
    const tea=m===2.54?2:1
    for(let row=0;row<3;row++){
      const y=.957+row*.272
      for(let i=0;i<12;i++){
        const x=m-.041+(i-5.5)*.071
        centers.push([x,y+.017])
        if(row===1&&i>=6)continue
        const id=row===0?(i<6?tea:3):i<6?0:tea
        products[id].push([x,y+.034,.305])
      }
    }
  }
  const key=kit()
  button(key,detail)
  key.build(parent,mat,'商品選択ボタン',centers)
  products.forEach((at,id)=>{
    const k=kit()
    sample(k,id,detail,mobile)
    k.build(parent,mat,['青帯の見本','緑帯の見本','茶帯の見本','赤い栓の小型見本'][id],at)
  })
}


// 411 の中央と右2台。真ん中の棚は板の前に緑色の掲示が入る。
function notices(k){
  for(const x of [0,1.27,2.54]){
    k.box(x-.295,.752,.4015,.405,.26,.003,0x438561)
    type(k,'食べたCO₂を',x-.343,.833,.4034,.028,0xe0f4de)
    type(k,'未来の資源に使います',x-.295,.788,.4034,.027,0xf3f8dc)
    k.oval(x-.154,.677,.4033,.086,.086,.0006,0xe7ece5)
    k.oval(x-.385,.682,.4033,.108,.072,.0006,0xc3cd76)
    k.box(x+.171,1.35,.226,.421,.21,.012,0xd8cbbc,.53)
    const narrow=x===1.27
    const w=narrow?.117:.362
    k.box(x+.174,1.3615,.292,w,.181,.005,0x398863,.68)
    k.box(x+.174,1.2665,.295,w,.009,.026,edge,.59)
    // 掲示の脚は棚上に載る。
    if(narrow)type(k,'CO₂',x+.174,1.385,.295,.021,0xeaf2db,.72)
    else{
      k.oval(x+.046,1.395,.295,.088,.079,.001,0xe0ede1,.61)
      type(k,'CO₂',x+.046,1.395,.296,.017,ink,.5)
      type(k,'食べてます！',x+.219,1.392,.295,.031,0xeaf2db,.72)
    }
    k.box(x+.173,1.181,.226,.425,.059,.012,edge,.51)
  }
}

function dispenser(k,glass){
  const {box,round,oval}=k
  // Mori-55の2基と、扉を開けた場面で確認した給水ノズルと奥の検出窓。
  box(0,.012,0,.392,.024,.414,ink)
  box(0,.664,-.116,.432,1.28,.214,0x9bc5d8)
  for(const side of [-1,1]){
    box(.191*side,.664,.104,.05,1.28,.226,0x9bc5d8)
    box(.191*side,.664,.223,.05,1.28,.012,white)
  }
  box(0,.335,.11,.332,.622,.238,white)
  box(0,1.181,.11,.332,.246,.238,white)
  round(0,1.319,.018,.472,.03,.518,.006,white)
  box(0,1.251,.232,.135,.072,.006,black)
  // 扉の背後は空洞。底板の排水格子まで見通せる。
  box(0,.852,0,.332,.412,.018,0x6e7478,0,.63)
  for(const side of [-1,1])box(side*.151,.852,.119,.03,.412,.22,metal,0,.61)
  box(0,.659,.119,.272,.026,.22,0x72787c,0,.71)
  box(0,.999,.119,.272,.118,.22,0x949da1,0,.69)
  box(0,.872,.014,.101,.129,.01,0x465962)
  box(0,.87,.022,.063,.087,.006,0xa1d7e0)
  oval(0,.851,.027,.019,.019,.004,black)
  k.part(new T.CylinderGeometry(.022,.012,.032,16),metal,0,.924,.102)
  k.part(new T.CylinderGeometry(.009,.009,.019,16),ink,0,.8985,.102)
  k.part(new T.CylinderGeometry(.093,.093,.009,24),black,0,.6765,.118)
  for(let i=-5;i<=5;i++)box(i*.015,.682,.118,.004,.002,2*Math.sqrt(.0084-(i*.015)**2),0x535960)
  for(const side of [-1,1]){
    box(side*.15,.852,.235,.016,.438,.012,ink)
    box(0,.852+side*.211,.235,.284,.016,.012,ink)
    box(-.158,.852+side*.141,.24,.022,.062,.024,0x686969,0,.73)
  }
  round(.146,.855,.251,.018,.124,.021,.004,0x3b3d43)
  glass.face(0,.852,.239,.284,.406,0x586c76,.22)
  type(k,'FREE',0,.812,.2393,.021,0x71c6ea,.56)
  type(k,'WATER',0,.781,.2393,.021,0x71c6ea,.56)
}

function collector(k){
  // 上端が丸く、投入口の下で前面が内側に引っ込む回収箱。
  const side=new T.Shape()
  side.moveTo(0,0);side.lineTo(0,.958)
  side.quadraticCurveTo(.014,1.14,.176,1.14)
  side.lineTo(.255,1.14);side.quadraticCurveTo(.336,1.14,.398,1.019)
  side.lineTo(.512,.737);side.lineTo(.458,.624);side.lineTo(.458,0);side.closePath()
  const g=new T.ExtrudeGeometry(side,{depth:.036,bevelEnabled:false,curveSegments:7})
  for(const x of [-.187,.223])k.part(g,0xc99478,x,.019,.033,1,1,1,0,.13,0,-pi/2)
  k.box(0,.0095,.258,.425,.019,.448,0x4b4640)
  k.box(0,.331,.262,.374,.624,.458,0xdedcda)
  k.box(0,.852,.207,.374,.418,.348,ink)
  const arc=new T.Shape()
  arc.moveTo(.03,.94);arc.lineTo(.03,1.029)
  arc.quadraticCurveTo(.061,1.134,.176,1.134)
  arc.lineTo(.255,1.134);arc.quadraticCurveTo(.336,1.134,.392,1.016)
  arc.lineTo(.323,.94);arc.closePath()
  k.part(new T.ExtrudeGeometry(arc,{depth:.374,bevelEnabled:false,curveSegments:7}),0x646062,.187,.019,.033,1,1,1,0,.4,0,-pi/2)
  // 斜めの枠の内側には黒い奥板を置き、投入口そのものを凹ませる。
  const a=Math.atan2(.114,.282),cos=Math.cos(a),sin=Math.sin(a)
  function slab(x,y,z,w,h,d,col){
    k.box(x,.897+y*cos+z*sin,.488-y*sin+z*cos,w,h,d,col,0,.22,-a)
  }
  for(const side of [-1,1]){
    slab(.161*side,0,-.024,.052,.304,.048,edge)
    slab(0,.093*side,-.024,.27,.056,.048,edge)
  }
  slab(0,0,-.054,.27,.13,.012,black)
  slab(0,.136,-.024,.27,.032,.048,edge)
  slab(0,-.136,-.024,.27,.032,.048,edge)
  k.box(0,.6995,.51,.374,.126,.024,edge,0,.17,.447)
}

function bank(group,mat,glazing){
  const base=kit(),windows=kit(),art=kit(),bin=kit(),tap=kit(),doors=kit()
  cabinet(base,windows)
  notices(art)
  collector(bin)
  dispenser(tap,doors)
  const centers=machines.map(x=>[x])
  base.build(group,mat,'自動販売機の筐体・棚・端末',centers)
  art.build(group,mat,'二酸化炭素の回収に関する掲示')
  windows.build(group,glazing,'陳列窓と受け取り口の蓋',centers)
  bin.build(group,mat,'回収箱',[[3.53]])
  tap.build(group,mat,'給水機',taps)
  doors.build(group,glazing,'給水機の扉',taps)
}

export function vending(scene,light,mobile){
  const group=new T.Group()
  group.name='静けさの森東の自動販売機と給水機'
  group.position.set(X,0,Z)
  group.rotation.y=pi-theta
  const mat=finish(light),glazing=finish(light,true)
  bank(group,mat,glazing)
  scene.add(group)
  const medium=new T.Group(),near=new T.Group()
  group.add(medium,near)
  displays(medium,mat,false,mobile)
  const close=mobile?6:10,range=mobile?32:48
  function update(p){
    const dx=p.x-X,dz=p.z-Z
    const u=-c*dx-s*dz,w=s*dx-c*dz
    const distance=Math.hypot(Math.max(-3.15-u,0,u-5.2),Math.max(0,p.y-1.84),w)
    group.visible=distance<(mobile?105:170)
    near.visible=distance<close
    medium.visible=!near.visible&&distance<range
    if(near.visible&&!near.children.length){
      const parts=kit()
      hardware(parts)
      parts.build(near,mat,'鍵・端末・通風口・固定金具',machines.map(x=>[x]))
      displays(near,mat,true,mobile)
    }
  }
  function blocked(x,z){
    const dx=x-X,dz=z-Z
    if(Math.abs(dx)>6||Math.abs(dz)>2)return false
    const u=-c*dx-s*dz,w=s*dx-c*dz
    // 歩行カメラが決済端末や開口部にめり込まないだけの余裕を取る。
    if(Math.abs(u)<3.35&&w>-.59&&w<.66)return true
    if(Math.abs(u-3.53)<.414&&w>-.155&&w<.74)return true
    for(const [x,,z,yaw] of taps){
      const a=u-x,b=w-z,cs=Math.cos(yaw),sn=Math.sin(yaw)
      if(Math.abs(cs*a-sn*b)<.43&&Math.abs(sn*a+cs*b)<.46)return true
    }
    return false
  }
  near.visible=medium.visible=group.visible=false
  return {update,blocked}
}
