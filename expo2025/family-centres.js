// 迷子／ベビーセンターが入る W56 と、アクセシビリティセンターが入る E41。
// 建具の各枠を点群・既存屋根端に合わせる。施設内の用便区画や開閉状態は未確定。
import {workbench} from './facility-kit.js'
import {plan,elevation,finish} from './gate-room-kit.js'
const west=plan(-500,-233,33.7),east=plan(504,-207,39.15)
function westDesk(scene,light,ground){
  const kit=workbench(scene,light,'迷子・ベビーセンター W56',-500,-233,52,ground)
  const {front,side,windowrow}=elevation(kit,west)
  const z=8.183,l=-28.496,r=8.979,top=4.278,h=2.777
  const bays=[
    [-27.71,-26.23,-25.73,-25.01,-23.92,-22.93,-22.14,-21.16,-20.48],
    [-18.45,-17.71,-16.83,-15.94,-15.02,-14.12,-13.24,-12.35,-11.56],
    [-7.66,-6.84,-5.93,-5.06,-4.16,-3.3,-2.39,-1.47,-.69],
    [1.28,2.55,3.66,4.78,5.99,7.04,8.26]
  ]
  let start=l
  for(const arr of bays){
    const a=arr[0],b=arr.at(-1)
    front(start,a,z-.06,null,h,0x615d5e,.12)
    for(const [lo,hi]of [[.044,2.031],[2.146,2.684]]){
      front(a,b,z-.044,lo,hi,0x39444e,.03,'窓')
      for(const x of arr)front(x-.023,x+.023,z-.017,lo,hi,0xb8b1a9,.092,'鋼板')
    }
    for(const [lo,hi] of [[0,.05],[2.025,2.153],[2.672,h]])front(a,b,z-.018,lo,hi,0x99938b,.11,'鋼板')
    kit.collide(west.pos(a,z),west.pos(b,z),.103)
    start=b
  }
  front(start,r,z-.06,null,h,0x615d5e,.12)
  front(l,r,z+.211,h,top,0x6b6769,.574)
  front(l,r,z+.781,top-.058,top,0x544f4d,.573,'普通')
  for(const u of [l+.051,r-.05])side(u,z-.094,9.25,null,top,0x5b5555,.1,'外壁')
  // 正面右の壁だけが奥に下がる。単独の縦面と枠はそのままの位置で整える。
  windowrow(19.27,20.59,.17,1,.27,2.67,1)
  kit.collide(west.pos(19.27,.218),west.pos(20.59,.218),.08)
  const out=finish(kit.end())
  const mat=out.group.getObjectByName('外壁').material
  mat.fragmentShader=mat.fragmentShader.replace('1.13*(q-.5)+1.42*(speck-.5)+.93*(fine-.5)', '.43*(q-.5)+.58*(speck-.5)+.29*(fine-.5)')
  out.passage=(x,z)=>{
    if(Math.abs(x+500)>34||Math.abs(z+233)>32)return false
    const [u,v]=west.uv(x,z)
    return u>l+.17&&u<r-.17&&v>z&&v<10.43
  }
  return out
}
function eastDesk(scene,light,ground){
  const kit=workbench(scene,light,'東ゲート西棟 E41',504,-207,58,ground)
  // 入場待機エリア側の柱芯、上の連窓。元の壁を背面に残す。
  const {front,windowrow}=elevation(kit,{pos:(u,d)=>east.pos(d,u)})
  const z=18.684
  for(const [a,b,n]of [[22.34,27.96,6],[29.34,32.77,4]]){
    windowrow(a,b,z,n,.077,2.036,1)
    kit.collide(east.pos(z+.047,a),east.pos(z+.047,b),.076)
  }
  windowrow(16.76,22.25,z,6,2.19,2.583,1)
  windowrow(22.34,32.77,z,12,2.19,2.583,1)
  windowrow(33.69,35.73,z,2,2.19,2.583,1)
  front(16.75,35.74,z+.041,2.671,2.734,0x746e68,.084,'鋼板')
  // 反対側の実測縦面。およそ 23 cm の引込みがあるため枠を別にする。
  windowrow(25.2,28.12,-18.865,2,.072,2.33,-1)
  front(25.17,28.15,-18.989,2.329,2.392,0x6a6761,.234,'鋼板')
  for(const a of [25.18,28.13])front(a-.025,a+.025,-18.989,null,2.34,0x8a827c,.234,'鋼板')
  kit.collide(east.pos(-18.91,25.2),east.pos(-18.91,28.12),.078)
  windowrow(33.93,35.245,-18.865,1,1.978,3.956)
  return finish(kit.end())
}
export const familyCentres=[
  {groups:[44],build:westDesk,
   replaces(x,y,z){
     if(Math.abs(x+500)>34||Math.abs(z+233)>33||y>4.32||y<-.06)return false
     const [u,v]=west.uv(x,z)
     return u> -28.58&&u<9.04&&(Math.abs(v-9.255)<.063||y>3.69&&Math.abs(v-9.01)<.059)
   }},
  {groups:[0],build:eastDesk}
]
