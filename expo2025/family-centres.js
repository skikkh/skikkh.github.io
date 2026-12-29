// 迷子／ベビーセンターが入る W56 と、アクセシビリティセンターが入る E41。
// 建具の各枠を点群・既存屋根端に合わせる。施設内の用便区画や開閉状態は未確定。
import {workbench} from './facility-kit.js'
import {yumeshimaRestroom} from './yumeshima-restroom.js'
import {plan,elevation,finish} from './gate-room-kit.js'
const west=plan(-500,-233,33.7),east=plan(504,-207,39.15)
// 遠景用の窓。近景（service-west-family.js）が出ている間は隠す。
export const westFront={far:null}
function westDesk(scene,light,ground){
  const kit=workbench(scene,light,'迷子・ベビーセンター W56',-500,-233,52,ground)
  const {front,side}=elevation(kit,west)
  const z=8.183,l=-28.496,r=8.979,top=4.278,h=2.777
  const bays=[
    [-27.72,-26.5,-25.27,-24.07,-22.88,-21.68,-20.5],
    [-18.45,-17.71,-16.83,-15.94,-15.02,-14.12,-13.24,-12.35,-11.56],
    [-7.66,-6.84,-5.93,-5.06,-4.16,-3.3,-2.39,-1.47,-.69],
    [1.28,2.55,3.66,4.78,5.99,7.04,8.26]
  ]
  // 端の壁は庇の先より内側に立つ（左0.45m、右0.31m）。
  const west0=-28.05,east0=8.67,brick=0x5f5f62,eave=0x6c6d71
  let start=west0
  for(const arr of bays){
    const a=arr[0],b=arr.at(-1)
    front(start,a,z-.06,null,h,brick,.12)
    for(const [lo,hi]of [[.044,2.031],[2.146,2.684]]){
      front(a,b,z-.044,lo,hi,0x39444e,.03,'窓')
      for(const x of arr)front(x-.023,x+.023,z-.017,lo,hi,0xb8b1a9,.092,'鋼板')
    }
    for(const [lo,hi] of [[0,.05],[2.025,2.153],[2.672,h]])front(a,b,z-.018,lo,hi,0x99938b,.11,'鋼板')
    // 案内所の自動扉（方立3〜5本目の間）は通れるように分ける。
    const gap=arr===bays[0]?[arr[2],arr[4]]:null;for(const [p,q]of gap?[[a,gap[0]],[gap[1],b]]:[[a,b]])kit.collide(west.pos(p,z),west.pos(q,z),.103)
    start=b
  }
  front(start,east0,z-.06,null,h,brick,.12)
  // 庇は下端2.9m、窓の面から1.06m前まで（West-01の軒裏の見え幅と一致）。先端は上から下まで1枚の面。
  front(west0,east0,z-.06,h,2.92,brick,.12);front(l,r,z+.5,2.9,top,eave,1.13);front(l,r,z+1.05,top-.03,top+.012,0x4b4b4e,.05,'普通')
  // 左の側面。角の柱の先に窓が4枚続く（West-01）。奥の壁は写真が無く、同じ仕上げを続ける。
  side(l+.16,8.1,-10.37,2.9,top,eave,.32,'外壁')
  for(const [a,b]of [[8.13,6.58],[1.58,-10.37]])side(west0+.05,a,b,null,2.92,brick,.1,'外壁')
  side(west0+.05,6.58,1.58,h,2.92,brick,.1,'外壁');side(west0+.04,6.58,1.58,.04,2.68,0x39444e,.03,'窓');for(let i=0;i<5;i++)side(west0+.03,6.605-i*1.25,6.555-i*1.25,.0,h,0xb8b1a9,.09,'鋼板');for(const [a,b]of [[0,.05],[2.025,2.153],[2.672,h]])side(west0+.02,6.58,1.58,a,b,0x99938b,.1,'鋼板')
  kit.collide(west.pos(west0+.03,6.58),west.pos(west0+.03,1.58),.1)
  // 右の側面。
  side(r-.16,8.1,.2,2.9,top,eave,.32,'外壁');side(east0-.05,8.13,-.9,null,2.92,brick,.1,'外壁')
  // 正面右の翼。庇は1.06m前へ出て、外壁と応急手当所の扉はその奥（VR West-08・09の2地点で2cm以内に一致）。
  const e=.163,w=e-1.06,sash=0xb8b1a9
  front(9,28.79,e-.53,2.9,top,eave,1.06)
  front(8.6,19.26,w-.06,null,2.92,brick,.12);front(21.6,28.46,w-.06,null,2.92,brick,.12);front(19.26,21.6,w-.06,2.26,2.92,brick,.12)
  side(28.63,e-1.06,-10.37,2.9,top,eave,.32,'外壁');side(28.41,w-.12,-10.37,null,2.92,brick,.1,'外壁')
  front(19.43,20.42,w-.05,.29,1.995,0x39444e,.03,'窓')
  front(20.53,21.55,w-.045,.02,2.06,0xc9c5c6,.05,'普通');front(19.26,20.53,w-.05,.02,.29,sash,.07,'鋼板')
  for(const [a,b]of [[19.26,19.43],[20.42,20.58],[21.55,21.6]])front(a,b,w-.045,.02,2.06,sash,.09,'鋼板')
  front(19.26,21.6,w-.04,2.05,2.26,sash,.11,'鋼板')
  kit.collide(west.pos(19.26,w-.05),west.pos(21.6,w-.05),.12)
  const out=finish(kit.end())
  westFront.far=out.group.getObjectByName('窓')
  const mat=out.group.getObjectByName('外壁').material
  mat.fragmentShader=mat.fragmentShader.replace('1.13*(q-.5)+1.42*(speck-.5)+.93*(fine-.5)', '.43*(q-.5)+.58*(speck-.5)+.29*(fine-.5)')
  out.passage=(x,worldZ)=>{
    if(Math.abs(x+500)>34||Math.abs(worldZ+233)>32)return false
    const [u,v]=west.uv(x,worldZ)
    return u>l+.17&&u<r-.17&&v>z&&v<10.43||u>9.1&&u<28.4&&v>w&&v<2.4
  }
  return out
}
// 近景（service-east-gate.js）が出ている間は隠す、東ゲート西棟の南西の面の窓。
export const eastGate={far:null}
// 近景（visitor-east-back.js）が出ている間は隠す、団体休憩所側（北西）の面の窓。
export const eastBack={far:[]}
function eastDesk(scene,light,ground){
  const kit=workbench(scene,light,'東ゲート西棟 E41',504,-207,58,ground)
  // 南東の面（チケットエラー改札室）。East-005 から平均0.05°で解いた。南の角から19.5mまでが引込みのある壁で、その先は写っておらず元の1枚の面を保つ。
  const {front}=elevation(kit,{pos:(u,d)=>east.pos(d,u)}),e=36.24
  for(const [a,b,y]of [[16.74,e-13.24,null],[e-13.24,e-2.5,2.66],[e-2.5,e-.46,null]])front(a,b,18.13,y,2.98,0x57545a,.12)
  front(16.74,e,18.44,2.96,4.41,0x656369,.44);front(16.74,e+.02,18.635,4.39,4.44,0x494747,.07,'鋼板');front(16.74,e,18.645,2.945,2.985,0x39373a,.04,'鋼板')
  front(16.68,16.74,18.42,null,2.98,0x57545a,.5);front(-37.1,16.7,18.6,null,4.41,0x57545a,.08)
  front(e-13.24,e-2.5,18.16,.1,2.66,0xa09486,.03,'窓口')
  // 反対側の実測縦面。およそ 23 cm の引込みがあるため枠を別にする。
  const rear=workbench(scene,light,'東ゲート西棟 E41 裏',504,-207,58,ground),back=elevation(rear,{pos:(u,d)=>east.pos(d,u)})
  back.windowrow(25.2,28.12,-18.865,2,.072,2.33,-1)
  back.front(25.17,28.15,-18.989,2.329,2.392,0x6a6761,.234,'鋼板')
  for(const a of [25.18,28.13])back.front(a-.025,a+.025,-18.989,null,2.34,0x8a827c,.234,'鋼板')
  kit.collide(east.pos(-18.91,25.2),east.pos(-18.91,28.12),.078)
  back.windowrow(33.93,35.245,-18.865,1,1.978,3.956)
  // 南西の面。軒の上端4.41m・下端2.96m、壁の引込み0.44mは East-039 から。窓の左半分は暗い室内、右半分は白い布。
  const wide=elevation(kit,{pos:(u,d)=>east.pos(u,d)}).front,v=35.74
  wide(-18.85,-8.97,v,null,2.98,0x57545a,.12);wide(8.92,18.19,v,null,2.98,0x57545a,.12);wide(-8.97,8.92,v,2.66,2.98,0x57545a,.12)
  wide(-18.85,18.64,36.02,2.96,4.41,0x656369,.44);wide(-18.87,18.66,36.215,4.39,4.44,0x494747,.07,'鋼板');wide(-18.85,18.64,36.225,2.945,2.985,0x39373a,.04,'鋼板')
  wide(-8.97,0,35.77,.1,2.66,0x2b2f31,.03,'窓口');wide(0,8.92,35.77,.1,2.66,0x9da19d,.03,'窓口')
  const out=finish(kit.end()),far=out.group.getObjectByName('窓口')
  const behind=finish(rear.end()).group;eastBack.far=[...behind.children];out.group.add(...eastBack.far);behind.removeFromParent()
  far.material=eastBack.far.find(m=>m.name==='窓').material;eastGate.far=far
  return out
}
export const familyCentres=[
  {groups:[44],build:westDesk,
   replaces(x,y,z){
     if(Math.abs(x+500)>34||Math.abs(z+233)>33||y>4.32||y<-.06)return false
     const [u,v]=west.uv(x,z)
     return u> -28.58&&u<28.9&&v<9.32
   },
   // 3頂点が同じ外壁の面にそろう面だけを外す。屋根と北側の壁は残す。
   vertical(pos,...tri){
     const q=tri.map(i=>[...west.uv(pos.getX(i),pos.getZ(i)),pos.getY(i)]),on=f=>q.every(f)
     return on(([u,v])=>u<9.04&&Math.abs(v-9.255)<.063)||on(([u,v,y])=>u<9.04&&y>3.69&&Math.abs(v-9.01)<.059)||on(([u,v])=>u>8.9&&Math.abs(v-.163)<.07)||
       [28.775,8.985,-28.485].some(k=>on(([u])=>Math.abs(u-k)<.07))
   }},
  yumeshimaRestroom,
  {groups:[0],build:eastDesk,
   // 仮の外形は上端が5.12mで、実写の4.41mより高い。この棟の上端だけを下げる。
   cut(m){
     const pos=m.geometry.attributes.position;let hit=0
     for(let i=0;i<pos.count;i++){const y=pos.getY(i);if(y<4.6||y>5.4)continue;const [d,u]=east.uv(pos.getX(i),pos.getZ(i));if(d> -18.95&&d<18.75&&u> -37.2&&u<36.4){pos.setY(i,4.4);hit++}}
     if(hit)pos.needsUpdate=true
   },
   // 南西の1枚の面と、そこに貼られていた仮の窓枠を外す。
   replaces(x,y,z){const [d,u]=east.uv(x,z);return y<5.3&&(Math.abs(u-36.24)<.04&&d> -18.95&&d<18.75||Math.abs(d-18.665)<.05&&u> -37.2&&u<36.4)},
   // 南東の面は、角から19.5mより先の仮の窓（長方形の2枚組）だけを残して外す。
   vertical(pos,...tri){
     const q=tri.map(i=>{const [d,u]=east.uv(pos.getX(i),pos.getZ(i));return [d,u,pos.getY(i)]})
     if(q.every(p=>Math.abs(p[1]-36.24)<.04))return true
     if(!q.every(p=>Math.abs(p[0]-18.665)<.05))return false
     const same=k=>q.some((p,i)=>Math.abs(p[k]-q[(i+1)%3][k])<.006),w=q.map(p=>p[1])
     return !(same(1)&&same(2)&&Math.max(...w)<16&&Math.max(...w)-Math.min(...w)<8)
   }}
]
