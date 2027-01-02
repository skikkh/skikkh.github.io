import {readModel} from './resources.js'
// 立面の原点・法線は測量座標。奥行きは写真と通行幅から推定。
// すべての寸法は m。板の厚み、取付け面、地面との接点を区別する。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {channel} from './fixtures.js'
import {commonsGray} from './ext-d-commons-f.js'
const V=(...p)=>new T.Vector3(...p)
const pi=Math.PI,white=0xf3efe6,silver=0xaab1b6,iron=0x3c4149
export function wallKit(parent,light,origin,n,name,material=5){
  const group=new T.Group()
  group.name=name
  group.position.fromArray(origin)
  group.rotation.y=Math.atan2(n[0],n[1])
  parent.add(group)
  const body=light.material(material,null,[1,1,1])
  const box=batch(group,body),pipe=batch(group,body,new T.CylinderGeometry(.5,.5,1,48))
  const bolt=batch(group,body,new T.CylinderGeometry(.5,.5,1,6))
  function panel(x,y,front,w,h,d,c,a=0){
    box(x,y,front-d*.5,w,h,d,c,0,a)
  }
  function finish(){
    box.add();pipe.add();bolt.add()
    group.updateMatrixWorld()
    return group
  }
  return {group,box,panel,bolt,pipe,finish}
}

function restriction(kit,light,letters,x,z){
  const {group,panel,box,bolt,pipe}=kit
  const text=channel(group,letters,light)
  const face=light.material(5,null,[1.04,1.03,1.0])
  const dark=0x242732,rim=0x43454b
  // ウエイト、ゴム脚、柱脚のねじ、筐体、反射シートの縁。
  for(const i of [-1,1])for(const j of [-1,1]){
    pipe(x+.211*i,.007,z+.149*j,.042,.014,.042,0x21222a)
    bolt(x+.211*i,.071,z+.149*j,.022,.013,.022,silver)
  }
  box(x,.039,z,.61,.05,.415,0x393b41)
  box(x,.07,z,.562,.012,.372,0x56575c)
  box(x,.101,z,.514,.05,.11,dark)
  box(x,.847,z,.505,1.442,.062,dark)
  for(let side of [-1,1]){
    box(x+side*.256,.85,z,.007,1.448,.064,rim)
    for(let h of [.171,1.522])bolt(x+side*.26,h,z,.012,.005,.012,silver,0,0,pi/2)
  }
  box(x,1.572,z,.52,.008,.066,rim)
  const front=z+.031
  pipe(x,1.334,front+.001,.403,.002,.403,white,0,pi/2)
  pipe(x,1.334,front+.003,.373,.002,.373,0xdd3730,0,pi/2)
  panel(x,1.334,front+.005,.304,.079,.001,white)
  for(let j=0;j<4;j++){
    text('進入禁止'[j],V(x+.084, .899-.176*j,front+.00045),V(0,0,1),.151,.151,.0019,face)
  }
  const en=text('No Entry',V(x-.149,.726,front+.0005),V(0,0,1),.538,.106,.0018,face)
  en.rotation.z=-pi/2
}
// コモンズ-F ／ 外部通路の見付け 39.785 m
export function commons(kit,light,letters){
  // D36 紺寄りの灰色を、写真の黒に近い灰色へ
  const iron=commonsGray(0x3c4149)
  const {box,panel,pipe,bolt}=kit
  const width=39.7848,height=7.585
  const sheet=commonsGray(0x535967),base=commonsGray(0x636775),mid=width*.5
  panel(mid,height*.5,.0,width,height,.032,commonsGray(0x252b34))
  const pitch=width/64
  for(let i=0;i<64;i++){
    const x=(i+.5)*pitch
    const paint=[commonsGray(0x505762),commonsGray(0x535a65),commonsGray(0x555b65),commonsGray(0x555c67)][(i*139%7)%4]
    panel(x,.245,.025,pitch-.003,.49,.025,commonsGray(0x474e59))
    panel(x,2.138,.018,pitch-.007,3.284,.018,paint)
    panel(x,5.687,.018,pitch-.007,3.786,.018,paint)
    panel(x+pitch*.5-.008,4.044,.025,.011,7.088,.008,sheet)
    for(let y of [.559,3.72,3.86,7.48])bolt(x+pitch*.42,y,.021,.014,.006,.014,commonsGray(0x71737a),0,pi/2)
  }
  for(let y of [.49,3.787,7.566])panel(mid,y,.043,width,.025,.027,base)
  panel(mid,7.552,.15,width,.063,.15,iron)
  panel(mid,7.582,.155,width,.014,.14,commonsGray(0x717382))
  for(const [u,w,count] of [[.9,2.19,0],[4.86,3.04,0],[9.25,3.17,0],[14,3.2,0],[18.4,1.82,1],[20.82,1.8,1],[23.75,4.32,0],[29.3,4.25,0],[34.94,4.05,3]]){
    const x=u+w*.5
    panel(x,6.6,.05,w,.77,.032,iron)
    panel(x,6.6,.055,w-.094,.674,.005,count?commonsGray(0x161b25):sheet)
    if(count)for(let j=1;j<=count;j++){
      const l=u+w-j*(w-.04)/count
      panel(l,6.6,.092,.03,.74,.046,base)
      for(let k=0;k<9;k++)panel(l+w*.5/count,6.308+k*.0725,.121,w/count-.067,.02,.083,commonsGray(0x787b82),.41)
    }
    for(const y of [6.223,6.976])panel(x,y,.105,w,.029,.06,base)
  }
  // 角の縦樋。取付け金具は樋の裏面から外装材に向けて渡す。
  const down=38.998
  pipe(down,3.766,.213,.20,7.532,.20,commonsGray(0x484f5b))
  for(const y of [.25,1.62,3.0,4.35,5.75,7.06]){
    pipe(down,y,.213,.219,.028,.219,0x8a9097)
    panel(down,y,.105,.063,.085,.087,silver)
    for(const side of [-1,1]){
      panel(down+side*.12,y,.216,.039,.032,.015,0x989fa6)
      bolt(down+side*.13,y,.226,.017,.009,.017,0x868993,0,pi/2)
    }
  }
  pipe(down,.103,.213,.237,.206,.237,commonsGray(0x272d33))
  pipe(down,7.479,.213,.231,.087,.231,iron)
  box(down,7.56,.185,.247,.086,.307,sheet)
  restriction(kit,light,letters,37.777,.436)
  // ダクトの芯と上端は正投影した立面から。開口は奥の黒い枠とベントキャップを分ける。
  for(const [u,w,h] of [[4.27,.59,3.23],[5.63,.59,3.22],[10.58,.6,3.23],[11.37,.57,3.21],[13.72,.58,3.23],[14.61,.59,3.23],[16.16,.47,3.2],[22.44,.55,5.77],[23.11,.54,5.77],[28.12,.55,5.77],[28.75,.55,5.77]]){
    let d=w/2+.111
    pipe(u,h*.5,d,w,h,w,base)
    pipe(u,h,d*.5,w,.019+d,w,base,0,pi/2)
    pipe(u,h-.02,d,w+.015,.112,w+.015,0x7d858b)
    for(let y=.24;y<h-.2;y+=1.4){
      pipe(u,y,d,w+.019,.03,w+.019,silver)
      panel(u,y,.108,.094,.097,.09,iron)
    }
    pipe(u,.123,d,w+.071,.246,w+.071,iron)
  }
  for(const u of [1.22,1.99,5.1,6.09,6.6,8.2,15.48,16.07,17.35]){
    pipe(u,4.53,.154,.248,.272,.248,iron,0,pi/2)
    pipe(u,4.53,.31,.266,.04,.266,base,0,pi/2)
    panel(u,4.678,.364,.38,.06,.347,0x989798,.07)
  }
  for(const [x,w] of [[8.153,16.21],[33.7,5.94]]){
    box(x,.662,.993,w,.088,.082,iron)
    for(let j=0;j<=Math.floor(w/1.8);j++){
      let u=x-w*.5+.05+(w-.1)*j/Math.floor(w/1.8)
      box(u,.32,.993,.072,.60,.072,iron)
      panel(u,.012,1.094,.193,.024,.202,commonsGray(0x484c50))
      for(let i of [-1,1])bolt(u+.069*i,.032,.993,.017,.016,.017,silver)
    }
  }
  panel(1.08,1.485,.132,1.99,2.97,.114,commonsGray(0x343841))
  panel(1.03,2.93,.862,2.06,.114,.84,commonsGray(0x373e47))
  kit.finish()
}

const ax=.5142678,az=-.8576297,cx=113.13949,cz=-229.85169
export function serviceBlock(x,z){
  if(x<112||x>136||z< -265||z> -228)return false
  const u=(x-cx)*ax+(z-cz)*az,v=(x-cx)*(-az)+(z-cz)*ax
  if(u<-.21||u>40.03||v<-.24||v>1.36)return false
  return v<.32||(u<16.6||u>30.4&&u<36.95)
    ||(u>37.25&&u<38.33&&v<.92)||(u>38.6&&u<39.4&&v<.58)
    ||(u>21.95&&u<23.62&&v<.92)||(u>27.6&&u<29.29&&v<.92)
}
export async function joinery(scene,light){
  const letters=await readModel('model/letters.json')
  const g=new T.Group()
  scene.add(g)
  commons(wallKit(g,light,[cx,0,cz],[-az,ax],'コモンズ-F　通路側の設備'),light,letters)
  g.visible=false
  function split(meshes){
    for(const m of meshes){
      if(m.userData.label!=='3-4-0')continue
      const geo=m.geometry,idx=geo.index.array,a=geo.attributes.position.array,keep=[]
      for(let i=0;i<idx.length;i+=3){
        let remove=true
        for(let j=i;j<i+3;j++){
          const k=idx[j]*3,x=a[k]-cx,z=a[k+2]-cz
          if(Math.abs(z*ax-x*az)>.007||a[k+1]>7.61)remove=false
        }
        if(!remove)keep.push(idx[i],idx[i+1],idx[i+2])
      }
      geo.setIndex(keep)
    }
  }
  return {split,letters,set active(on){g.visible=on}}
}
