import {feastCase} from './feast-case.js'
import {counterSigns,counterLocation} from './feast-displays.js'
import {utageWall,wallWhite,utageShapes,utageBanner} from './ext-c-feast.js'
import {UTAGE,BUBBLE,sailAt,utageBackdrop,utageGoodsArt,utageForm} from './ext-c-utage-art.js'
import {firstPrint} from './panel-print.js'
import * as T from './lib/three.module.min.js'
import {ornament} from './ornament.js'
import {parts,axis,V,forward,attach,brushed,panes,sheet,meshBatch,studs,guiding} from './join.js'
const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin
const iron=0x393538,silver=0xb3b4b4,snow=0xf1efee
const floor=.472
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)))
function mural(S){
  // 壁の面の印刷と、手前へ出る立体。位置は写真3種類を壁の面へ重ねた図から（ext-c-utage-art.js）。
  const print=(name,geo,make)=>{const tex=new T.CanvasTexture(null);tex.anisotropy=8;const mat=S.light.material(10,tex,[1,1,1]);firstPrint(mat,tex,make);return attach(S,name,geo,mat)}
  print('宴の壁画',new T.PlaneGeometry(UTAGE.w,UTAGE.top-UTAGE.low),utageBackdrop).position.set(UTAGE.w/2,(UTAGE.top+UTAGE.low)/2,.018)
  print('宝船と魚の立体',utageForm(),utageGoodsArt).position.set(0,0,.02)
  // 帆の筆文字は輪郭の形。帆の曲がりに沿わせる。
  const word=new T.ShapeGeometry(utageShapes(T),9),at=word.attributes.position
  for(let i=0;i<at.count;i++){const [x,y,z]=sailAt(.13+.76*at.getX(i)/545,.93-.73*at.getY(i)/301);at.setXYZ(i,x,y,z+.035)}
  for(let i=0;i<word.index.count;i+=3){const k=word.index.getX(i);word.index.setX(i,word.index.getX(i+1));word.index.setX(i+1,k)}
  word.computeVertexNormals();word.computeBoundingSphere()
  attach(S,'帆の筆文字',word,S.light.material(10,null,[.72,.055,.065]))
  const O=ornament(S,'帆の桁と泡',brushed(S,[1,1,1],'gloss=.42;','',10,true))
  O.cord(Array.from({length:9},(_,i)=>{const [x,y,z]=sailAt(i/8,1);return [x,y+.02,z-.02]}),.05,0xe9e2d2,28,8)
  O.cord([[7.68,10.5,.42],[7.86,10.6,.46]],.12,0xc79a55,3,10);O.cord([[10.98,10.6,.44],[11.55,10.43,.44]],.13,0xc79a55,4,12);O.bead(11.56,10.43,.44,.03,.125,.125,0xe0bd7c,0,12)
  O.cord([[9.62,11.0,.6],[9.66,11.14,.6]],.12,0xd8b377,3,10)
  for(const [x,y,q]of BUBBLE){O.bead(x,y,.30,q,q,q,(u,v)=>v>.62?[.97,.98,1]:v>.3?[.62,.76,.93]:[.42,.60,.86],0,14);O.cord([[x,y,.02],[x,y,.28]],.012,0x8fa6c4,2,5)}
  O.end()
  // 壁の天端の見切り。写真では灯りの器具も金物も見えない。
  S.metal(9.478,10.66,-.02,18.99,.085,.17,0xd9d4c6)
  for(const x of [2.35,4.041,7.772,12.363,15.945,17.18])S.beam(x,10.244,.986,.192,[2.132,1.874,1.796],7.82,1.073,[0,-.823,-.238])
}
// 実測では中央から右半分に4段、左は階段に平行な勾配路。
export function feastGround(x,z){
  if(x< -203||x> -179||z< -296||z> -277)return
  const u=.8310775*(x+200.99362)-.5561566*(z+283.66358)
  const v=.5561566*(x+200.99362)+.8310775*(z+283.66358)
  if(u< -1.045||u>19.503||v<.003||v>6.574)return
  if(u<8.214&&v>4.852)return u<.028?floor:ramp(u,7.14,.028)*(floor-.003)+.003
  if(u<8.214)return floor
  return floor*(1-ramp(v,4.951+.025*(u-8.214),6.444+.009*(u-8.214)))
}
function dais(S,block){
  const {metal,box,pipe}=S
  const x0=8.214,x1=19.482
  const stone=S.light.material(5,null,[.772,.739,.691])
  sheet(S,[[-1.05,floor,-.013],[x1,floor,-.013],[x1,floor,5.233],[x0,floor,4.951],[x0,floor,4.854],[-1.05,floor,4.854]],stone,floor+.008,'正面の床')
  sheet(S,[[-1.05,floor,4.854],[.028,floor,4.854],[.028,floor,6.574],[-1.05,floor,6.574]],stone,floor+.008)
  sheet(S,[[.028,floor,4.856],[7.14,.003,4.856],[7.14,.003,6.574],[.028,floor,6.574]],stone,.082,'横断スロープ')
  for(let j=0;j<4;j++){
    const h=floor*(4-j)/4
    const a=4.951+.37325*j,b=5.233+.328*j
    sheet(S,[[x0,h,a],[x1,h,b],[x1,h,b+.328],[x0,h,a+.3732]],stone,h+.006)
    const line=axis(S,x0,a+.371,x1,b+.326)
    line.metal(line.len/2,h-.042,0,line.len,.078,.013,0x85888c)
    for(let l of [.041,.063,.084])line.metal(line.len/2,h+.002,-l,line.len,.004,.011,0x444348)
  }
  for(let j=0;j<10;j++)metal(8.235+1.113*j,floor+.001,2.426,.006,.004,4.856,0x888484)
  for(let j=1;j<5;j++)metal(9.337,floor+.001,j*1.038,19.414,.004,.006,0x96948f)
  function railing(u,v,w,k,y,r,detail=false){
    const len=Math.hypot(w-u,k-v)
    const frames=Math.ceil(len/1.573)
    const at=t=>V(u+(w-u)*t,y+(r-y)*t,v+(k-v)*t)
    for(const h of [0,.236])pipe.bar(at(0).add(V(0,.812-h,0)),at(1).add(V(0,.812-h,0)),.041,silver)
    for(let j=0;j<=frames;j++){
      const p=at(j/frames)
      metal(p.x,p.y+.409,p.z,.042,.82,.04,detail?0xa7a4a0:silver)
      pipe(p.x,p.y+.016,p.z,.091,.034,.091,silver)
    }
    block(u,v,w,k,.165)
  }
  for(let x of [8.203,11.826,15.456,19.397])railing(x,4.824,x,6.7,floor,0)
  railing(.011,4.782,8.06,4.782,floor,floor,true)
  railing(-.968,6.491,.011,6.491,floor,floor)
  railing(.025,6.491,7.197,6.491,floor,0)
  block(7.201,4.779,8.088,4.779,.183)
  for(let x of [9.993,13.609,17.385]){
    studs(S,x,4.496,floor,9,1,-.02,silver)
    studs(S,x,6.898,0,9,1,-.013,silver)
  }
  guiding(S,3.693,4.093,floor,21,pi*.5)
  guiding(S,6.735,2.112,floor,12)
  studs(S,6.731,4.103,floor,2,2,0,0xe9ae34)
  studs(S,.556,4.096,floor,2,2,0,0xe9ae34)
  block(-1.059,.05,-1.059,6.476,.178)
  block(19.491,.6,19.491,5.267,.217)
}
function awnings(S,block){
  const {box,metal,pipe}=S
  const tarp=ornament(S,'仮設天幕・庇のたわみ',S.light.material(14,null,[1,1,1],true))
  // 白テントは2張りが並ぶ（2025年6月20日の来場者の写真と、360度実写531）。
  for(let x of [6.42,10.46]){
    for(let sign of [-1,1])for(let dir of [-1,1]){
      const px=x+1.928*sign,pz=2.465+1.123*dir
      block(px,pz,px,pz,.197)
      metal(px,floor+1.202,pz,.038,2.392,.039,0xeae8df)
      metal(px,floor+.631,pz,.046,1.241,.046,zinc)
      for(let k=0;k<2;k++)pipe(px,floor+.056+.103*k,pz,.32,.104,.32,0xbbb8b0)
      metal(px-.032*sign,2.663,pz,.056,.173,.059,iron)
      metal.bar(V(px,2.526,pz),V(px-.584*sign,2.856,pz),.021,silver)
      metal.bar(V(px,2.527,pz),V(px,2.85,pz-.396*dir),.021,silver)
    }
    for(let dir of [-1,1]){
      metal(x,2.848,2.465+1.123*dir,3.887,.067,.034,0xc0c0bc)
      box(x,2.901,2.465+1.21*dir,4.028,.207,.019,0xfaf9fb)
      box(x+2*dir,2.901,2.465,.017,.207,2.417,0xfaf9fb)
      tarp.grid(26,6,(t,b)=>[x+(2*t-1)*(2.02-b*.914),3+.544*b-.04*sin(pi*b)*sin(pi*t),2.465+1.209*(1-b)*dir],0xfcfcff)
      tarp.grid(15,6,(t,b)=>[x+(2.02-b*.914)*dir,3+.544*b-.042*sin(pi*b)*sin(pi*t),2.465+(2*t-1)*1.209*(1-b)],0xf4f5f6)
    }
    metal(x,3.464,2.465,2.282,.047,.054,silver)
  }
  tarp.end()
  const chain=ornament(S,'待機列の白い鎖')
  for(let x of [4.217,8.957,12.425]){
    for(let i=0;i<3;i++){
      const z=.658+1.739*i
      pipe(x,.499,z,.323,.026,.323,0xd8d8d6)
      pipe(x,.945,z,.041,.878,.041,snow)
      if(i)chain.cord([[x,1.36,z-1.739],[x,1.124,z-.871],[x,1.36,z]],.011,0xe9e9ea,22,6,.912,.189)
    }
    block(x,.681,x,4.128,.155)
  }
  chain.end()
}
const zinc=0x969599
// 風除室のガラス越しに見える土間、立ち席と提灯。奥の店の間隔は館内写真に基づく補間。
function room(S){
  const {metal,box,lens,pipe,beam}=S
  const palette=brushed(S,[1,1,1],`
    float jointsF=max(0.,(1.-smoothstep(.002,.011+fwidth(localP.x),abs(fract(localP.x)-.5))));
    base*=.96+.083*sampleGrit.r-.11*jointsF;
    gloss=.042;
  `,`
    float crossF=.82+.18*cos(localP.x*1.037);
    float lineF=.85+.15*sin(localP.z*1.733);
    result=result*.451+base*vec3(.922,.796,.616)*crossF*lineF*(.55+.465*power);
  `,10,true)
  const paint=meshBatch(S,palette)
  const tube=meshBatch(S,palette,new T.CylinderGeometry(.5,.5,1,18))
  // 平面図上の通路と両側の区画。額と同じ回転角で、斜めの外壁からはみ出さない範囲。
  const yaw=-Math.atan2(44,281)
  function run(u,v,h,w,t,l,col,draw=paint){
    const [x,z]=counterLocation(u,v)
    draw(x,h,z,w,t,l,col,yaw)
  }
  paint(10.194,.451,-1.659,17.461,.046,3.47,0xb0a58f)
  paint(10.194,4.913,-1.77,17.461,.116,3.24,0x363337)
  // 右前の角が正面の壁より0.25m前へ出ていたので、奥へ寄せる。
  run(294.6,190,.45,17.72,.048,23.1,0xb5ab99)
  run(294.6,190,4.91,17.72,.114,23.1,0x2b292c)
  run(290,190,.478,2.147,.005,14.571,0x4b889e)
  run(466,197,2.648,7.598,4.36,.064,0x59432b)
  for(const u of [187,381]){
    const [x,z]=counterLocation(u,190)
    tube(x,.484,z,4.03,.007,4.03,0x918573)
    tube(x,.49,z,3.68,.007,3.68,0xd3c3ab)
  }
  for(let i=0;i<14;i++){
    const u=128+23*i
    run(u,190,4.708,16.561,.166,.104,0x322f30)
    run(u,190,4.557,16.369,.037,.067,0x625b54)
    for(const v of [124,190,256])run(u,v,4.558,.202,.028,.186,0xffedca,lens)
  }
  // 屋根の演出物と映像を分離。柱の液晶に重なる旧三連提灯と仮のメニュー列は残さない。
  counterSigns(S,paint)
  paint.add();tube.add()
  for(let i=0;i<6;i++){
    let x=4.246+2.337*i
    beam(x,2.358,-.446,1.386,[2.747,2.202,1.557],5.417,.682,[0,-.781,.674],.262)
    beam(x,3.386,-3.524,1.168,[3.947,3.117,2.22],5.113,.44,[0,-.85,.27],.741)
  }
}
function hall(S,block,panels){
  const {box,metal,lens,beam,print,pipe}=S
  const wall=wallWhite,red=0xc41420,clad=utageWall(S)
  const glass=panes(S,[.192,.219,.25],.142)
  clad(9.476,3.922,-.088,18.961,.056,.174,wall)
  clad(9.476,2.989,-.088,18.961,.264,.174,wall)
  clad(9.475,.216,-.135,18.96,.457,.211,wall)
  // 上の窓は2枚ずつの組。間は0.24mと0.53mが交互（360度実写531と報道写真の正面から）。
  const upper=[[4.56,6.2],[6.72,8.4],[8.64,10.32],[10.54,12.2],[12.73,14.4],[14.65,16.35]]
  upper.forEach(([a,b],j)=>{
    const x=(a+b)/2,w=b-a
    for(const s of [-1,1])metal(x+s*(w/2-.03),3.53,-.067,.06,.82,.099,iron)
    for(const h of [3.15,3.92])metal(x,h,-.069,w,.061,.099,iron)
    glass(x,3.53,-.077,w-.06,.76,.032,snow)
    if(j){const p=upper[j-1][1];clad((p+a)/2,3.51,-.137,a-p,.796,.271,wall)}
  })
  for(const [a,b]of [[0,4.56],[16.35,18.955]])clad((a+b)*.5,3.493,-.13,b-a,.794,.258,wall)
  for(const [a,b]of [[0,3.38],[4.677,6.137],[6.248,6.406],[12.501,12.738],[16.652,18.962]])clad((a+b)*.5,1.606,-.14,b-a,2.487,.28,wall)
  for(const [a,b,n]of [[3.371,4.696,1],[6.119,12.516,6],[12.724,16.651,4]]){
    for(let j=0;j<n;j++){
      const w=(b-a)/n,x=a+(j+.5)*w
      for(const side of [-1,1]){
        const c=x+(w-.057)*side*.5
        metal(c,1.659,-.096,.058,2.344,.077,0xb1b0ac)
      }
      glass(x,1.634,-.111,w-.115,2.088,.016,snow)
      metal(x,.531,-.098,w,.124,.099,alloy)
      metal(x,2.728,-.095,w,.218,.108,alloy)
      const px=x+(j%2===1?-1:1)*(w*.5-.162)
      pipe(px,1.48,.027,.029,.631,.029,0x9a9692)
      for(let h of [1.195,1.752])metal(px,h,-.019,.022,.035,.103,alloy)
    }
  }
  glass.add();clad.add()
  // 庇、天井、店頭と柱の液晶
  metal(10.127,2.951,.387,13.718,.087,1.137,0x858082)
  for(let j=0;j<13;j++)metal(3.544+1.105*j,2.894,.382,.029,.032,1.093,iron)
  room(S)
  block(0,.055,18.956,.055,.231)
  let flag
  for(let x of [2.12,17.841]){
    box(x,1.668,.208,1.32,2.017,.035,red)
    for(let y of [.709,2.619])pipe(x,y,.211,.041,1.438,.041,silver,0,0,pi/2)
    if(!flag){const tex=new T.CanvasTexture(null);tex.anisotropy=8;flag=S.light.material(10,tex,[1,1,1]);firstPrint(flag,tex,utageBanner)}
    attach(S,'赤い幕',new T.PlaneGeometry(1.32,2.31),flag).position.set(x,1.76,.229)
    for(const q of [-1,1]){pipe(x+q*.70,1.55,.19,.034,2.62,.034,silver);box(x+q*.70,.56,.19,.24,.18,.24,0xc9c5ba)}
    block(x-.62,.219,x+.62,.219)
  }
  const redFin=ornament(S,'軒先の紅い暖簾',S.light.material(5,null,[1,1,1],true))
  // 開幕6日目の中継37秒・61秒。紅い5群の中央に白抜きのUTAGE。
  for(const [x,w]of [[3.305,2.471],[5.91,2.635],[8.663,3.211],[12.011,2.39],[14.553,2.835]]){
    redFin.grid(40,6,(t,b)=>[x+w*t,2.913-.733*b+.004*sin(t*43+x)*b,.793+(.013+.009*b)*sin(34*t+x)],(t,b)=>[.706+.038*cos(31*t+x),.052,.104])
  }
  redFin.end()
  feastCase(S,block)
  for(const x of [4.828,8.142,11.762,15.421]){
    lens(x,2.881,.29,1.788,.028,.074,0xffe8ba)
    beam(x,2.754,.444,1.286,[1.878,1.541,1.122],4.198,.697,[0,-.831,.261],.077)
    beam(x,3.411,2.164,1.224,[7.213,6.333,5.535],9.416,1.531,[0,.942,-.325])
    beam(x,2.39,2.677,1.231,[2.617,2.145,1.816],5.531,.916,[0,.043,-.913],.045)
    beam(x,2.804,.117,1.549,[2.73,2.235,1.946],5.17,.847,[0,-.321,.881],.11)
  }
}
const alloy=0x9e9e9c
export function feast(S,block){
  mural(S)
  dais(S,block)
  hall(S,block,S.light.material(5,null,[.971,.958,.931]))
  awnings(S,block)
}
