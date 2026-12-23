import {waterLevel} from './woods-ascent.js'
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {air,shade,vert,varying} from './light.js'

// 正面から見て右がローカル +X、通路側が +Z。世界座標と Three.js の Y 回転角（度）。
// 1 文字が 1 台。左下の赤、下端の青、白、右下の赤、右端の青、両端の側面まで回る柄を区別。
// 7列目は同じ座標系の付属物 [種類, x, z, 相対角度(度)]、8列目は奥行きの倍率。
const rows=[
  // 東ゲート。東棟1の2台と東棟3の4台・3台。
  ['東棟一',641.011,-137.865,140.85,'左端',1.25],
  ['東棟三北',594.618,-87.799,140.85,'左青白端',1.25],
  ['東棟三南',608.6,-76.416,140.85,'左白端',1.25],
  // L77 の両側。点群正面で4台と3台。南東側は壁の折れに合わせる。
  ['西岸四',-755.817,-506.835,-123.7,'左青白端',1.27],
  ['西岸三',-744.176,-498.461,41,'左白端',1.25],
  ['森東',87.71,-104.91,180-.0829*180/Math.PI,'赤青白丸右',1.27,
    [['回収',3.53,.289,0],['給水',4.075,.336,-.19*180/Math.PI],['給水',4.075,1.385,-.56*180/Math.PI]]],
  // Mori-114 の緑の手洗い前。2列は向きが約7度ずれる。柱と樹冠は除外点に含めない。
  ['森南の青壁側',69.575,-55.675,45,'左端',1.25,[['白箱',-1.571,.043,0]]],
  ['森南の手洗い側',70.827,-53.593,-141.843,'左端',1.25],
  // Mori-113 / Mori-14。中央の一台だけの面は、反対を向いた二台と平行に合わせる。
  ['森北西',14.622,-163.304,96.10,'左端',1.25],
  ['森北中',17.247,-163.530,-84.07,'左端',1.25],
  ['森北中裏',18.083,-164.301,95.93,'右',1.25,[['給水',-.987,.201,0]]],
  ['森北東',20.679,-164.152,-83.52,'白丸',1.25],
  // Kaze-08 と Kaze-38・66。西端の背面には大型の放熱口。
  ['西端',-607.820,-663.952,67.22,'左端',1.25,[['白箱',-1.55,.01,0],['白箱',1.55,.01,0]]],
  ['西対東',-777.879,-481.319,56.67,'左青白端',1.25,
    [['白箱',-2.88,-.88,-90],['給水',-2.88,-.096,-90],['白箱',2.79,.12,0]]],
  ['西対西',-778.756,-481.910,-123.59,'左青白端',1.25],
  ['西環',-674.881,-386.406,-111.83,'左青白白白白丸端',1.24],
  ['西通',-465.336,-215.462,-5.14,'左青白白赤白青白白丸端',1.24],
  // West-46/47。東棟2の入隅、翼棟の右の壁際に5台。正面は u=-13.28、列は正面の壁から4.8～11.1m。
  ['西東棟二',-446.639,-229.318,56.3,'左青白白端',1.25],
  ['西広',-421.845,-162.012,82.09,'左青白白白白丸端',1.25,[['大型',5.49,.105,0]]],
  ['東門北',449.473,-201.039,68.16,'左青白白丸端',1.24],
  ['南通',158.305,168.796,6.43,'左青白白白白丸端',1.24],
  // リング下。背中合わせの面を別々に測定。西環一だけ両面の実測間隔は約1.55 m。
  ['北西環表',-227.646,-225.223,44.47,'左端',1.25],
  ['北西環裏',-228.404,-225.981,-134.44,'左端',1.25],
  ['西環一前表',-273.338,-173.523,57.32,'左端',1.25,[],.90],
  ['西環一前裏',-274.031,-173.973,-122.31,'左端',1.25,[],.90],
  ['西環二前表',-308.415,-98.640,71.29,'左端',1.25],
  ['西環二前裏',-309.415,-98.965,-107.85,'左端',1.25],
  ['西環二後表',-307.357,-101.746,70.61,'左端',1.25],
  ['西環二後裏',-308.376,-102.077,-108.61,'左端',1.25],
  ['東環一前表',284.464,-154.356,-63.53,'左端',1.25],
  ['東環一前裏',285.481,-154.862,118.24,'左端',1.25],
  ['東環一後表',286.177,-151.167,-63.66,'左端',1.25],
  ['東環一後裏',287.179,-151.700,117.95,'左端',1.25],
  ['東環二前表',322.532,27.479,-95.16,'左端',1.25],
  ['東環二前裏',323.620,27.517,86.18,'左端',1.25],
  ['東環四前表',288.097,150.434,64.25,'左端',1.25],
  ['東環四前裏',287.122,149.958,-116.57,'左端',1.25],
  ['東環五前表',233.253,221.007,47.99,'左端',1.25],
  ['東環五前裏',232.460,220.317,-132.99,'左端',1.25]
]

// 外板と幹が重なる地点に限定。枝葉の点が機器の上に続く場合があり、周囲の木は残す。
const conflicts=[[70.6,-56.5],[69.4,-55.9],[68.6,-54.9],[71,-53.4],[70,-52.6],
  [14.4,-162.1],[17,-162.3],[18.6,-163.4],[21.1,-162.9],[-422.017,-163.655],
  [162.987,167.956],[161.888,168.063],[160.389,168.172],[153.793,168.913]]
export function vendingTreeConflict(x,z){
  for(const [u,v] of conflicts)if(Math.abs(x-u)<.005&&Math.abs(z-v)<.005)return true
  return false
}
const white=0xf4f5f7,edge=0xd5d9dd,metal=0xa6a9ac,black=0x191a21,ink=0x34383d
const pi=Math.PI

// uv に発光量と光沢を格納。負の光沢は筐体外板の塗装範囲。
// 本体の穴には塗装面自体がないので、色が窓や受け皿の手前に出ない。
// インスタンス色の3成分で塗装の種別と、見本・ボタンの筐体内の座標を渡す。
const localVarying='varying vec4 device;\n'
const deviceVertex=localVarying+vert.replace('col=instanceColor;',
  'device=vec4(instanceColor.r-256.*step(200.,instanceColor.r),position.xz+instanceColor.gb,'+waterLevel.toFixed(3)+'*step(200.,instanceColor.r));')
function finish(light,glass=false){
  return new T.ShaderMaterial({
    uniforms:light.uniforms,vertexShader:deviceVertex,vertexColors:true,transparent:glass,depthWrite:!glass,
    side:T.FrontSide,fragmentShader:localVarying+varying+air+shade+`
    float disc(vec2 p,float r){
      float d=length(p),w=max(fwidth(d)*.55,.0001);
      return 1.-smoothstep(r-w,r+w,d);
    }
    vec3 paint(vec2 p,vec3 enamel,float style){
      vec3 red=vec3(.908,.035,.132),blue=vec3(.015,.328,.713);
      if(style<.5)return enamel;
      if(style>7.5)return mix(enamel,red,disc(p-vec2(.502,1.996),.232));
      if(style<1.5)return mix(enamel,red,disc(p-vec2(-.45,.18),.31));
      if(style<2.5)return mix(enamel,blue,disc(p-vec2(.23,.04),.236));
      if(style>5.5&&style<6.5){
        // West-17。上端の青い角から左縁を通り、下端が赤く回り込む。
        enamel=mix(enamel,blue,max(disc(p-vec2(-.58,1.54),.31),disc(p-vec2(-.773,1.04),.39)));
        enamel=mix(enamel,red,disc(p-vec2(-.394,1.566),.255));
        enamel=mix(enamel,blue,disc(p-vec2(-.447,.739),.057));
        vec2 a=p-vec2(-.604,.469);
        enamel=mix(enamel,red,disc(p-vec2(-.613,.025),.584));
        enamel=mix(enamel,vec3(1.),disc(a,.081));
        return mix(enamel,blue,disc(a+vec2(.012,.01),.042));
      }
      if(style>4.5&&style<5.5){
        enamel=mix(enamel,red,disc(p-vec2(-.392,2.057),.318));
        enamel=mix(enamel,blue,disc(p-vec2(.312,-.107),.196));
        vec2 a=p-vec2(.378,.643);
        enamel=mix(enamel,red,disc(a,.107));
        enamel=mix(enamel,vec3(.99),disc(a-vec2(.031,.044),.046));
        return mix(enamel,blue,disc(a-vec2(.039,.055),.027));
      }
      if(style<3.5){
        enamel=mix(enamel,blue,disc(p-vec2(.488,1.722),.11));
        enamel=mix(enamel,red,disc(p-vec2(.307,.003),.276));
        vec2 a=p-vec2(.36,.627),b=p-vec2(.502,.696);
        enamel=mix(enamel,red,disc(a,.066));
        enamel=mix(enamel,mix(vec3(1.),blue,disc(a-vec2(.052,.027),.016)),disc(a-vec2(.052,.027),.031)*disc(a,.066));
        enamel=mix(enamel,blue,disc(b,.044));
        return mix(enamel,vec3(1.),disc(b+vec2(.034,.029),.018)*disc(b,.044));
      }
      enamel=mix(enamel,blue,disc(p-vec2(.657,.415),.597));
      enamel=mix(enamel,red,max(disc(p-vec2(.30,1.06),.316),step(.454,p.x)*step(.94,p.y)));
      enamel=mix(enamel,blue,disc(p-vec2(.596,1.92),.141));
      vec2 eye=(p-vec2(.246,.34))/vec2(.173,.249);
      eye.x+=eye.y*.16;
      enamel=mix(enamel,vec3(.988),disc(eye,1.));
      return mix(enamel,blue,disc(eye-vec2(.572,.078),.46));
    }
    // Kaze-08 の背板、Kaze-38 とリング下の側板。塗装は各板の座標で評価。
    vec3 enamelAt(float x,float y,float z,vec3 color,float style){
      vec3 red=vec3(.908,.035,.132),blue=vec3(.015,.328,.713);
      if(z>.3975)return paint(vec2(x,y),color,mod(style,10.));
      if(style<9.)return color;
      if(z<-.398){
        if(style<19.)return color;
        vec2 p=vec2(-x,y);
        color=mix(color,blue,disc(p-vec2(-.453,1.829),.318));
        color=mix(color,blue,disc(p-vec2(.022,1.24),.274));
        color=mix(color,vec3(.986),disc(p-vec2(.112,1.295),.211));
        color=mix(color,blue,disc(p-vec2(.083,.383),.354));
        color=mix(color,vec3(.974),disc(p-vec2(-.073,.433),.204));
        color=mix(color,red,disc(p-vec2(.39,1.704),.31));
        color=mix(color,vec3(.98),disc(p-vec2(.112,1.827),.112));
        color=mix(color,blue,disc(p-vec2(.087,1.849),.082));
        color=mix(color,red,disc(p-vec2(-.665,.459),.252));
        color=mix(color,red,max(disc(p-vec2(.563,.907),.366),disc(p-vec2(.028,.923),.204)));
        return color;
      }
      if(abs(x)<.611)return color;
      vec2 p=vec2(z,y);
      if(x>0.){
        color=mix(color,red,disc(p-vec2(.162,1.592),.502));
        color=mix(color,blue,disc(p-vec2(.293,.155),.74));
        color=mix(color,blue,disc(p-vec2(-.179,1.871),.244));
        color=mix(color,vec3(.988),disc(p-vec2(-.31,.77),.455));
        color=mix(color,blue,disc(p-vec2(-.458,.511),.379));
        return color;
      }
      color=mix(color,blue,disc(p-vec2(.207,1.562),.465));
      color=mix(color,red,disc(p-vec2(-.253,.887),.483));
      color=mix(color,red,disc(p-vec2(.385,.075),.359));
      color=mix(color,vec3(.988),disc(p-vec2(-.089,1.135),.165));
      return mix(color,blue,disc(p-vec2(-.044,1.164),.091));
    }
    void main(){
      vec3 n=normalize(toolNormal),v=normalize(cameraPosition-P);
      float x=device.y,z=device.z;
      float facing=sat(dot(v,n)),dark=max(night,after);
      vec3 skyLight=atmosphere(reflect(-v,n));
      `+(glass?`
      float f=.042+.63*pow(1.-facing,4.);
      gl_FragColor=vec4(haze(mix(col,skyLight,.65),P),min(.87,U.x+f));
      `:`
      float rackHeight=P.y-device.w;
      vec3 pigment=U.y<0.?enamelAt(x,rackHeight,z,col,floor(device.x+.5)):col;
      // 判読できるのは列ごとの色域のみ。銘柄不明の見本には字やマークを付けない。
      if(device.x>100.5){
        vec3 tint=device.x<101.5?vec3(.115,.535,.821):
          device.x<102.5?vec3(.406,.636,.294):
          device.x<103.5?vec3(.91,.66,.23):
          device.x<104.5?vec3(.756,.192,.172):vec3(.488,.322,.203);
        if(U.y>.3&&U.y<.5)pigment=tint;
        else if(U.y>.5)pigment=mix(pigment,tint,.38);
      }
      float key=lightAt(P,n)*sat(dot(n,sun));
      float gloss=abs(U.y);
      vec3 daylight=vec3(.74,.775,.826)+.096*n.y+key*mix(vec3(.46,.409,.34),vec3(.79,.48,.185),dusk);
      vec3 illumination=mix(daylight,vec3(.137,.179,.25)+n.y*.048,dark);
      float localX=x;
      vec2 gap=max(vec2(abs(localX+.043)-.484,abs(rackHeight-1.35)-.412),0.);
      float spillLight=exp(-8.*length(gap)-11.*abs(z-.385))*step(-.5,device.x);
      illumination+=vec3(.36,.417,.465)*spillLight*(.15+.85*dark);
      // 棚の奥や見本の足元で光が遮られ、端に向かって弱くなる。
      float rack=step(.946,rackHeight)*step(rackHeight,1.753)*step(abs(localX+.041),.465)*step(-.5,device.x)*step(.204,z)*step(z,.39);
      float level=mod(rackHeight-.991,.272);
      float occlusion=.27*(1.-smoothstep(.0,.046,level))+.19*smoothstep(.15,.258,level)+.19*smoothstep(.367,.465,abs(localX+.041));
      vec3 result=pigment*mix(illumination,vec3(.91,.973,1.04),min(1.,U.x))*(1.-rack*occlusion);
      result*=.79+.21*smoothstep(.01,.125,rackHeight);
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
  function build(){
    if(!index.length)return
    const g=new T.BufferGeometry()
    for(const [key,data,stride] of [['position',p,3],['normal',n,3],['color',rgb,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,stride))
    g.setIndex(index)
    return g
  }
  return {part,box,face,round,oval,ring,build}
}

function cabinet(main,clear,alternate=false){
  const {box,round}=main
  // 外箱・扉・窓。前板を分割して陳列室と取り出し口を実際に抜く。
  round(0,.947,-.101,1.224,1.786,.598,.011,white,0,-.26)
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
  if(alternate){
    // Kaze-66、West-15 の右端。赤い縦型の端末と小さな表示窓。
    round(.53,1.175,.415,.138,.297,.03,.008,0xbe222a)
    box(.53,1.226,.433,.11,.082,.006,black)
    box(.53,1.226,.437,.098,.07,.002,0x6390b5,.56)
    box(.53,1.127,.435,.085,.064,.01,edge)
    round(.332,.858,.411,.135,.057,.022,.007,0x631a1e)
    round(.453,.866,.413,.105,.054,.026,.007,0x91282d)
    main.oval(.519,.886,.414,.07,.07,.028,metal)
    round(.448,.865,.435,.065,.017,.018,.006,0xf6a32e,0,.32,0,.33)
  }else{
    box(.16,.887,.405,.112,.04,.01,black)
    round(.16,.772,.429,.124,.14,.058,.007,black)
    box(.16,.789,.46,.094,.065,.004,0x263747,.48,.5)
    box(.16,.729,.46,.098,.041,.004,edge,.31)
    round(.443,.866,.413,.13,.097,.026,.012,black)
    main.oval(.515,.879,.414,.087,.087,.028,ink)
    main.oval(.515,.879,.43,.057,.057,.004,metal)
    round(.43,.862,.435,.071,.016,.018,.006,0xf6a32e,0,.32,0,.33)
  }
  if(!alternate)round(.535,1.031,.405,.049,.097,.01,.005,metal)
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

function hardware(k,alternate=false,original=false){
  const {box,oval,face,ring}=k
  // 取付ねじ、鍵穴とレバーの支点。硬貨投入口は作らない。
  if(!alternate){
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
    if(original){
      type(k,'0',.167,.891,.4105,.012,0xed342e,1.04)
      type(k,'販売中',.193,.894,.4105,.006,0x65ed8b,1.03)
    }
    face(.16,.807,.4624,.084,.009,0x48679e,.62)
    face(.135,.789,.4624,.02,.013,0xc7d2dd,.64,.21)
    face(.14,.785,.4628,.017,.011,0x628dc7,.72,.21)
    face(.18,.788,.4624,.013,.022,0xc7d2dd,.64,-.27)
    face(.18,.788,.4628,.01,.016,0x517cbc,.82,-.27)
    face(.16,.729,.4624,.076,.028,0xfafcff,.43)
    box(.316,.825,.401,.102,.101,.002,0xbabfc6)
    box(.316,.825,.403,.097,.096,.002,white)
  }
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
  const band=[0x1484c8,0x668559,0x58413a,0x3384bc,0x8fa7b6][id]
  const body=[0xb8d3e4,0xa4b697,0x754b36,0xdcf0f5,0xb1c5cd][id]
  const cap=[0x1481bf,0x789349,0x513125,0xca252a,0x8da4ae][id]
  const count=detail?(id===4?(mobile?8:11):(mobile?10:14)):7
  function lathe(points,color,gloss=.42){
    const g=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(r*x,h*y)),count)
    k.part(g,color,0,0,0,1,1,1,.79,gloss)
  }
  lathe(detail?[[0,0],[.79,0],[.97,.02],[1,.06],[.96,.08],[1,.10],[.96,.13],[1,.15],[.96,.18],[1,.2],[1,.24]]:[[0,0],[1,.035],[1,.24]],body,.71)
  const low=id===0?.51:small?.38:.33
  lathe([[1,.24],[1,low]],band)
  lathe([[1,low],[1,.725]],id===0?0xb7daea:small?0xe9f2fc:id===4?0xdce7ec:0xe0e3d6,.23)
  lathe(detail?[[1,.725],[.98,.75],[.96,.779],[.85,.814],[.56,.858],[.405,.88],[.405,.91]]:[[1,.725],[.43,.9],[.43,.91]],body,.7)
  lathe(detail?[[.405,.91],[.51,.91],[.51,.929],[.458,.934],[.477,.941],[.477,.992],[.426,1],[0,1]]:[[.43,.91],[.43,1],[0,1]],cap)
  if(detail&&id!==4){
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

// 411 の中央と右2台。真ん中の棚は板の前に緑色の掲示が入る。
function notices(k,narrow,letters=true){
  k.box(-.295,.752,.4015,.405,.26,.003,0x438561)
  if(letters){
    type(k,'食べたCO₂を',-.343,.833,.4034,.028,0xe0f4de)
    type(k,'未来の資源に使います',-.295,.788,.4034,.027,0xf3f8dc)
  }
  k.oval(-.154,.677,.4033,.086,.086,.0006,0xe7ece5)
  k.oval(-.385,.682,.4033,.108,.072,.0006,0xc3cd76)
  k.box(.171,1.35,.226,.421,.21,.012,0xd8cbbc,.53)
  const w=narrow?.117:.362
  k.box(.174,1.3615,.292,w,.181,.005,0x398863,.68)
  k.box(.174,1.2665,.295,w,.009,.026,edge,.59)
  // 掲示の脚は棚上に載る。
  if(narrow)type(k,'CO₂',.174,1.385,.295,.021,0xeaf2db,.72)
  else{
    k.oval(.046,1.395,.295,.088,.079,.001,0xe0ede1,.61)
    if(letters){
      type(k,'CO₂',.046,1.395,.296,.017,ink,.5)
      type(k,'食べてます！',.219,1.392,.295,.031,0xeaf2db,.72)
    }
  }
  k.box(.173,1.181,.226,.425,.059,.012,edge,.51)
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
}
function tapSign(k){
  type(k,'FREE',0,.812,.2393,.021,0x71c6ea,.56)
  type(k,'WATER',0,.781,.2393,.021,0x71c6ea,.56)
}

function collector(k,plain=false){
  // 上端が丸く、投入口の下で前面が内側に引っ込む回収箱。
  const side=new T.Shape()
  side.moveTo(0,0);side.lineTo(0,.958)
  side.quadraticCurveTo(.014,1.14,.176,1.14)
  side.lineTo(.255,1.14);side.quadraticCurveTo(.336,1.14,.398,1.019)
  side.lineTo(.512,.737);side.lineTo(.458,.624);side.lineTo(.458,0);side.closePath()
  const g=new T.ExtrudeGeometry(side,{depth:.036,bevelEnabled:false,curveSegments:7})
  for(const x of [-.187,.223])k.part(g,plain?edge:0xc99478,x,.019,.033,1,1,1,0,.13,0,-pi/2)
  k.box(0,.0095,.258,.425,.019,.448,0x4b4640)
  k.box(0,.331,.262,.374,.624,.458,0xdedcda)
  k.box(0,.852,.207,.374,.418,.348,plain?0xdedcda:ink)
  const arc=new T.Shape()
  arc.moveTo(.03,.94);arc.lineTo(.03,1.029)
  arc.quadraticCurveTo(.061,1.134,.176,1.134)
  arc.lineTo(.255,1.134);arc.quadraticCurveTo(.336,1.134,.392,1.016)
  arc.lineTo(.323,.94);arc.closePath()
  k.part(new T.ExtrudeGeometry(arc,{depth:.374,bevelEnabled:false,curveSegments:7}),plain?white:0x646062,.187,.019,.033,1,1,1,0,.4,0,-pi/2)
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

// West-15。森東の給水機より幅があり、白い正面と空色の側板、中央の開口。
function broadTap(k){
  const {round,box}=k
  box(0,.027,0,.852,.054,.716,0x737a7e)
  round(0,.834,-.106,.802,1.56,.454,.009,0x9acddb)
  box(0,.396,.22,.802,.684,.198,white)
  box(0,1.449,.22,.802,.33,.198,white)
  for(const side of [-1,1]){
    box(side*.267,1.011,.22,.268,.546,.198,white)
    box(side*.402,.834,.22,.002,1.56,.198,0x91c7d7)
    box(side*.126,1.011,.22,.014,.546,.198,metal)
    for(const y of [.31,1.236])for(let j=0;j<8;j++)
      box(side*.402,y+j*.014,-.043,.004,.006,.193,0xd5edf0)
  }
  box(0,1.011,.135,.238,.546,.028,ink)
  box(0,1.205,.225,.238,.158,.194,0x767c82)
  box(0,.786,.225,.238,.096,.194,0x8d9497)
  box(0,1.421,.322,.183,.042,.006,0x39414f)
  k.part(new T.CylinderGeometry(.02,.013,.041,14),metal,0,1.1055,.218)
  k.part(new T.CylinderGeometry(.104,.104,.006,24),black,0,.837,.218)
  for(let i=-5;i<=5;i++)box(i*.016,.841,.218,.004,.002,2*Math.sqrt(.01-(i*.016)**2),0x747882)
}

function rear(k){
  k.box(0,.289,-.413,.571,.311,.026,ink)
  for(let j=-8;j<=8;j++)k.box(0,.289+.016*j,-.428,.551,.005,.004,0x697079,0,.51)
  for(let i=-7;i<=7;i++)k.box(i*.036,.289,-.432,.004,.291,.004,0x4b5258)
}

// 各段の左・右の見本の大まかな色。上段から2文字ずつ。淡は銘柄不詳、空は掲示の位置。
// 森東、West-15 / 17 と Kaze-66 では写真を優先。他の列は点群で色が読める範囲。
const tones={
  // 手洗いの向かい。上・中・下段の左右を会期写真の帯色に合わせる（個々の商品は未確定）。
  森南の青壁側:['淡青緑黄青青','淡青緑青淡青'],
  森南の手洗い側:['淡青緑青淡青','淡青緑黄青青'],
  森北西:['淡緑青黄青淡','黄淡黄淡淡淡'],
  森北東:[null,'淡青淡淡淡淡'],
  西端:[null,'青青青淡青黄'],
  西対東:['淡青淡淡青淡','青茶青淡淡赤','茶青茶空青赤','茶青淡青茶青'],
  西対西:['青淡淡青淡黄'],
  西環:['青淡淡青淡黄',null,null,'青青青淡青黄','淡淡淡青淡黄'],
  西通:['淡青淡淡青淡','青淡淡青淡青','青青青青淡青','淡青青青青淡','淡青青淡青淡','青青淡淡淡青','淡青淡青淡淡','青青青青淡青','青淡青青青青','青青青青青緑','青淡青淡青淡'],
  西広:['青緑青緑青青','茶青茶青青黄','茶青茶空緑赤','赤青赤青淡青','青青青青青緑','茶緑青緑淡黄','茶青青空緑赤','茶青茶青茶赤'],
  東門北:['淡淡淡緑淡淡','淡淡淡緑淡淡','淡淡淡緑淡淡',null,'緑淡緑淡淡黄','青淡青淡淡黄'],
  南通:[null,null,null,null,null,null,null,'青淡青淡淡淡'],
  北西環表:['淡青淡青青青','緑淡緑淡青青'],
  東環五前表:[null,'青淡淡淡淡淡'],
  西環二前表:['淡黄淡淡淡淡','淡黄淡淡淡淡'],
  西環二後表:[null,'黄黄淡淡淡淡'],
  東環二前表:['青青青青淡淡','青淡淡淡淡淡'],
  東環四前裏:['青青青青青青','淡黄青黄青淡']
}

const paintId={白:0,赤:1,青:2,丸:3,右:4,左:6,端:7}
function machines(){
  const parts=[]
  for(const [key,x,z,angle,pattern,pitch,extras=[],depth=1] of rows){
    const rad=angle*pi/180,s=Math.sin(rad),c=Math.cos(rad)
    function put(type,u,w,a,width,length,style=-1,index=0){
      const yaw=rad+a*pi/180
      const center=new T.Vector3(x+u*c+w*s,key==='森東'?waterLevel:0,z+w*c-u*s)
      const matrix=new T.Matrix4().makeRotationY(yaw).setPosition(center)
      if(type==='本体')matrix.scale(new T.Vector3(1,1,depth))
      parts.push({key,type,index,style,center,matrix,cos:Math.cos(yaw),sin:Math.sin(yaw),
        half:width/2,back:length/2,front:type==='本体'?.4628*depth:length/2,lod:0})
    }
    for(let i=0;i<pattern.length;i++){
      const mark=pattern[i]
      let id=paintId[mark]
      if(key==='西広'&&i===1||key==='西対東'&&i===1)id=5
      if(key==='西広'&&i===4)id=8
      const side=mark==='左'||mark==='端'
      const back=key==='森南の手洗い側'||key==='森南の青壁側'||key==='森北西'||key==='西端'||(key==='西環'||key==='南通')&&[0,3,4,7].includes(i)
      put('本体',pitch*(i-(pattern.length-1)/2),0,0,1.231,.862*depth,id+(back?20:side?10:0),i)
    }
    for(const [kind,u,w,a] of extras){
      const dims=kind==='大型'?[.852,.716]:kind==='給水'?[.472,.556]:[.446,.512]
      put(kind,u,w,a,...dims)
    }
  }
  return parts
}

function library(mobile){
  const stock=new Map()
  function make(label,draw){
    const k=kit()
    draw(k)
    stock.set(label,k.build())
  }
  for(const [kind,alt] of [['筐体',false],['縦端末',true]]){
    const base=kit(),clear=kit()
    cabinet(base,clear,alt)
    stock.set(kind,base.build())
    if(!alt)stock.set('陳列窓と受け取り口の蓋',clear.build())
  }
  make('回収',k=>collector(k))
  make('白箱',k=>collector(k,true))
  make('大型',broadTap)
  make('給水の文字',tapSign)
  make('背面通風口',rear)
  const tap=kit(),door=kit()
  dispenser(tap,door)
  stock.set('給水',tap.build())
  stock.set('給水機の扉',door.build())
  make('回収掲示',k=>notices(k,false))
  make('回収掲示小',k=>notices(k,true))
  make('緑の掲示',k=>notices(k,false,false))
  function racks(detail){
    const suffix=detail?'近':'中'
    make('押しボタン'+suffix,k=>button(k,detail))
    for(let i=0;i<=4;i++)make('見本'+suffix+i,k=>sample(k,i,detail,mobile))
    if(detail){
      make('金具',k=>hardware(k))
      make('縦端末の金具',k=>hardware(k,true))
      make('森東の金具',k=>hardware(k,false,true))
    }
  }
  racks(false)
  return label=>{
    if(!stock.has(label))racks(true)
    return stock.get(label)
  }
}

function fill(part,add){
  const {key,index:i,style,type,lod}=part
  if(type!=='本体'){
    if(type==='白箱'||type==='回収')add(type,-1,0,0,-.289)
    else add(type)
    if(type==='給水'){
      add('給水機の扉')
      if(key==='森東')add('給水の文字')
    }
    return
  }
  const east=key==='森東'
  const alternate=key==='西広'&&(i===3||i===7)||key==='西対東'&&i===3||key==='北西環表'&&i===1
  add(alternate?'縦端末':'筐体',style)
  add('陳列窓と受け取り口の蓋')
  if(key==='西端'||key==='森北東')add('背面通風口')
  const colors=tones[key]?.[i]??'淡淡淡淡淡淡'
  if(east&&i>=2)add(i===3?'回収掲示小':'回収掲示')
  if(colors.includes('空'))add(key==='西広'&&i===2?'回収掲示':'緑の掲示')
  if(lod<2)return
  const close=lod===3,level=close?'近':'中'
  if(close)add(east?'森東の金具':alternate?'縦端末の金具':'金具')
  const tea=i===4?2:1
  for(let row=0;row<3;row++){
    const y=.957+row*.272
    for(let j=0;j<12;j++){
      const x=-.041+(j-5.5)*.071
      add('押しボタン'+level,0,x,y+.017)
      if(east){
        if(row===1&&j>=6)continue
        const id=row===0?(j<6?tea:3):j<6?0:tea
        add('見本'+level+id,0,x,y+.034,.305)
      }else{
        const tint=colors[(2-row)*2+(j<6?0:1)]
        if(tint!=='空')add('見本'+level+4,100+'淡青緑黄赤茶'.indexOf(tint),x,y+.034,.305)
      }
    }
  }
}

// 同じ部材は全地点で同じ頂点・インデックスと同じインスタンスバッファを使う。
// 距離の境界を越えた場合だけ描画対象の行列を詰め直し、裏側から見えない見本は省く。
export function vending(scene,light,mobile){
  const parts=machines(),solid=finish(light),glass=finish(light,true)
  const shape=library(mobile),meshes=new Map(),root=new T.Group()
  root.name='会場内の自動販売機と給水機'
  scene.add(root)
  const temp=new T.Matrix4(),tint=new T.Color()
  const far=mobile?78:112,range=mobile?24:36,near=mobile?2.45:3.45
  // 同時表示の上限を配置から求める。カメラから同じ半径に入る二台の間隔は直径以下。
  const limit=Math.max(...parts.map(a=>parts.filter(b=>a.center.distanceToSquared(b.center)<=4*range*range).length))
  function batch(label){
    const clear=label==='給水機の扉'||label==='陳列窓と受け取り口の蓋'
    const many=label.startsWith('見本')||label.startsWith('押しボタン')
    const count=many?limit*36:parts.length
    const mesh=new T.InstancedMesh(shape(label),clear?glass:solid,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    mesh.name=label
    mesh.count=0
    meshes.set(label,mesh)
    root.add(mesh)
    return mesh
  }
  let active
  function add(label,code=0,x=0,y=0,z=0){
    const m=meshes.get(label)??batch(label)
    temp.makeTranslation(x,y,z).premultiply(active.matrix)
    m.setMatrixAt(m.count,temp)
    m.setColorAt(m.count++,tint.setRGB(active.center.y>0?code+256:code,x,z))
  }
  function update(p){
    let changed=false
    for(const part of parts){
      const dx=p.x-part.center.x,dz=p.z-part.center.z
      const d2=dx*dx+dz*dz+Math.max(0,p.y-1.84)**2
      const face=part.type==='本体'&&dx*part.sin+dz*part.cos>.2
      const lod=d2>far*far?0:!face||d2>range*range?1:d2>near*near?2:3
      if(lod!==part.lod){changed=true;part.lod=lod}
    }
    if(!changed)return
    for(const m of meshes.values())m.count=0
    for(const part of parts)if(part.lod){active=part;fill(part,add)}
    for(const m of meshes.values()){
      m.visible=m.count>0
      if(!m.visible)continue
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
      m.computeBoundingSphere()
    }
  }
  function blocked(x,z){
    for(const part of parts){
      const dx=x-part.center.x,dz=z-part.center.z
      if(Math.abs(dx)>1.2||Math.abs(dz)>1.2)continue
      const u=dx*part.cos-dz*part.sin,w=dx*part.sin+dz*part.cos
      if(Math.abs(u)<part.half+.19&&w> -part.back-.17&&w<part.front+.20)return true
    }
    return false
  }
  return {update,blocked}
}
