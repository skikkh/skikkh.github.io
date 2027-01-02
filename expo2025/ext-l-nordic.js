// 北欧館（59-2）の館名「Nordic Circle」「ノルディック・サークル」。戸口の縦の案内は館内の側（hall-p36-print.js）にある。
// 元の館名は点群から起こした粗い立体で、縁が崩れ、一部が横の羽板に隠れていた。
// 字の端の位置は、協会の360度実写38を、正面の白い方形（nordic-screen.js の表）172個に重ねて壁の真正面へ直した図から測った（重なりの差の中央値1.5cm）。
import * as T from './lib/three.module.min.js'
import {solidText} from './ext-l-more.js'
import {incandescent} from './fixtures.js'
// 壁の座標。u=見る人の右、v=壁から手前
const [cx,cz,nx,nz]=[58.673305,184.997736,-.28521289,.95846419],right=[nz,0,-nx],out=[nx,0,nz]
const at=(u,y,v)=>[cx+u*nz+nx*v,y,cz-u*nx+nz*v]
// 1行の字ごとの [字, 左端, 右端]。図の画素（1画素5mm、左端 u=-7.5）
const kana=[['ノ',192,292],['ル',295,428],['デ',432,552],['ィ',548,640],['ッ',655,752],['ク',778,868],['・',893,930],['サ',950,1070],['ー',1085,1200],['ク',1232,1338],['ル',1330,1452]]
const name=[['N',188,265],['o',277,345],['r',359,396],['d',402,471],['i',486,502],['c',513,583],['C',614,706],['i',718,735],['r',749,787],['c',793,862],['l',872,886],['e',896,962]]
const lamps=new WeakMap()
function join(list){
  const pos=[],nor=[];for(const g of list){const q=g.index?g.toNonIndexed():g;pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g
}
// 文字列を幅 wide に合わせ、left の点から along の向きへ置く。
function put(text,{left,along,up,wide,cap,deep}){
  const g=solidText(text,{org:[0,0,0],right:[1,0,0],up:[0,1,0],out:[0,0,1],cap,deep});g.computeBoundingBox();const b=g.boundingBox
  g.translate(-b.min.x,0,0).scale(wide/(b.max.x-b.min.x),1,1)
  return g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(...along),new T.Vector3(...up),new T.Vector3(...out)).setPosition(...left))
}
// 元の粗い字の点を、壁の奥の1点へ集めて隠す。
function hideOld(host){
  const p=host.geometry.attributes.position,q=at(-3,3.4,-.3);let hit=0
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)-cx,y=p.getY(i),z=p.getZ(i)-cz,u=x*nz-z*nx,v=x*nx+z*nz
    if(u>-6.7&&u<-.2&&y>2.8&&y<4.3&&v>-.01&&v<.25){p.setXYZ(i,...q);hit++}
  }
  if(hit)p.needsUpdate=true
  return hit
}
export function nordicWords(host,light){
  if(!hideOld(host))return false
  const row=(list,base,em)=>list.map(([ch,a,b])=>put(ch,{left:at(-7.5+a*.005,base,.05),along:right,up:[0,1,0],wide:(b-a)*.005,cap:.733*em,deep:.14}))
  if(!lamps.has(light))lamps.set(light,incandescent(light,[.93,1,1],1.62,.73))
  const lit=lamps.get(light)
  const sign=new T.Mesh(join([...row(name,3.765,.61),...row(kana,3.04,.70)]),lit);sign.name='北欧館の館名の字'
  host.geometry.addEventListener('dispose',()=>sign.geometry.dispose())
  sign.position.copy(host.position).negate();host.add(sign)
  return true
}
export function nordicFar(meshes,light){
  let made=false
  for(const m of [...meshes])if(m.geometry?.attributes.position?.array)made=made?!!hideOld(m)||made:nordicWords(m,light)
}
