import {britishGarden} from './uk-garden.js'
import {seatBritishBed} from './uk-planting.js'
import {bambooBeds} from './pavilion-bamboo.js'
import {womenGarden} from './women-garden.js'
import {womenSouthBase} from './women-ground.js'
import {womenCourt as westPlants} from './women-west-plants.js'
import {womenCourt} from './women-courts.js'
import {philippinePots} from './philippine-pots.js'
import {readModel} from './resources.js'
import {replacedPlate} from "./tactile.js"
import {ringWalk} from './ring-walk.js'
import {port} from './port.js'
import {coast} from './yume-coast.js'
import {southRails} from './south-quay.js'
import {crossedBamboo} from './crossed-bamboo.js'
import {seatRows} from './seat-rows.js'
import {plazaLamps} from './plaza-lamps.js'
import {ringStreet} from './ring-street.js'
import * as T from './lib/three.module.min.js'
import {philippineWalk} from './philippine-walk.js'
import {treeView} from './tree-view.js'
import {garden} from './garden.js'
const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos,V=(...v)=>new T.Vector3(...v)
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}}
const rand=rng(4601)
function color(hex){return new T.Color(hex).convertLinearToSRGB()}
export function batch(scene,material,geo=new T.BoxGeometry()){
  // 行列の成分は転送先と同じ単精度で記録。各部材にMatrix4と配列を複製しない。
  // 色は登録完了まで書き換わる場合があるため、元の参照を持つ。
  const pages=[],palette=[]
  // 棒の向きを求めたあと、表示に使わないオイラー角に再変換しない。
  const position=V(),scale=V(),rotation=new T.Euler(),turn=new T.Quaternion()
  const matrix=new T.Matrix4(),up=V(0,1,0),dir=V(),tone=new T.Color()
  let page,offset=0,next=16*8
  function save(k){
    if(!page||offset===page.length){
      page=new Float32Array(next)
      pages.push(page)
      offset=0
      next=Math.min(16*512,next*2)
    }
    matrix.compose(position,turn,scale).toArray(page,offset)
    offset+=16
    palette.push(k)
  }
  function put(x,y,z,w,h,d,k,a=0,pitch=0,roll=0){
    position.set(x,y,z);scale.set(w,h,d);turn.setFromEuler(rotation.set(pitch,a,roll,'YXZ'))
    save(k)
  }
  put.bar=(a,b,w,k,d=w)=>{
    position.copy(a).lerp(b,.5);scale.set(w,a.distanceTo(b)+.008,d)
    turn.setFromUnitVectors(up,dir.copy(b).sub(a).normalize())
    save(k)
  }
  put.add=()=>{
    const m=new T.InstancedMesh(geo,material,palette.length)
    let written=0
    for(const p of pages){
      const values=p===page?p.subarray(0,offset):p
      m.instanceMatrix.array.set(values,written)
      written+=values.length
    }
    // 同じ数値色が繰り返される列柱、桟、柵は最初の変換結果を使い回す。
    // 材料調整で書き換わるColorは登録が終わった時点の値を従来どおり読む。
    const colors=palette.length>16?new Map():null
    for(let i=0;i<palette.length;i++){
      const k=palette[i]
      if(typeof k!=='number')m.setColorAt(i,k)
      else{
        const index=colors?.get(k)
        if(index===undefined){
          m.setColorAt(i,tone.set(k).convertLinearToSRGB())
          if(colors&&colors.size<512)colors.set(k,i*3)
        }else{
          const rgb=m.instanceColor.array,p=i*3
          rgb[p]=rgb[index];rgb[p+1]=rgb[index+1];rgb[p+2]=rgb[index+2]
        }
      }
    }
    m.computeBoundingSphere();scene.add(m)
    return m
  }
  // 完成した配列を保持する入口専用。複数回addする組立には使わない。
  put.close=()=>{
    pages.length=palette.length=offset=0
    page=undefined
    next=16*8
  }
  return put
}
function horizon(scene,light){
  const distant=new T.Group()
  const add=batch(distant,light.material(6,null,[1,1,1]))
  const red=0xb74129,white=0xe1d8bf
  function crane(x,z,a){
    const point=(u,v,w)=>V(x+c(a)*u-s(a)*w,v,z+s(a)*u+c(a)*w)
    for(const side of [-8,8]){
      for(const dir of [-1,1]){
        add.bar(point(dir*14,0,side),point(dir*8,45,side),2.6,red)
        add.bar(point(dir*8,45,side),point(0,75,side),1.25,white)
        add.bar(point(dir*32,45,side),point(0,75,side),.68,red)
      }
      add.bar(point(-35,45,side),point(31,45,side),2.6,red)
      add.bar(point(31,45,side),point(69,79,side),2.2,red)
      add.bar(point(0,75,side),point(69,79,side),.48,white)
    }
    let b=point(-23,49,0);add(b.x,b.y,b.z,14,8,18,white,-a)
  }
  for(const [x,z] of [[1095,410],[1131,369],[1163,318],[1372,77],[1407,36],[1444,-16]])crane(x,z,.681)
  // 遠景の手前の縁を、同じ方向に最も張り出す護岸の外へ。島と対岸の間に海面を残す。
  function rim(a){
    const x=c(a),z=s(a)
    let near=1402.5
    for(const [u,v] of coast)near=Math.max(near,u*x+v*z+180)
    return near
  }
  for(let i=0;i<930;i++){
    const a=rand()*4.05-3.22,r=Math.max(1670+rand()*952+48*Math.sin(a*17.),rim(a)+38)
    const h=7+rand()**4*(67+52*Math.sin(a*8.1)**4)
    const x=c(a)*r,z=s(a)*r
    add(x,h*.5-3,z,11+rand()*23,h,17+rand()*24,[0x8193a4,0x576882,0x728090,0xb7b4aa][i%4],a)
    if(h>65)add(x,h-1,z,14,14,14,0x9a9ea0)
  }
  // 湾岸の稜線。東から北にかけて奥行きの異なる山並みを重ねる
  for(let j=0;j<3;j++){
    const pos=[],idx=[]
    for(let i=0;i<=860;i++){
      let a=i/860*tau
      const r=2090+j*340
      const h=(66+23*s(a*9+j)+12*s(a*23+j*4)+28*s(a*3+j)+7*rand()+j*42+4*s(a*37)+5*s(a*55+j))*(.71-.37*s(a))
      pos.push(r*c(a),-21,r*s(a),r*c(a),h,r*s(a))
      if(i>0)idx.push(i*2-2,i*2-1,i*2,i*2-1,i*2,i*2+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(idx)
    distant.add(new T.Mesh(g,light.material(4,null,[.12,.24,.32])))
  }
  for(let i=0;i<88;i++){
    const a=i*.048-3.3,near=rim(a),far=2177.5,r=(near+far)*.5
    add(c(a)*r,-.3,s(a)*r,far-near,3.8,106,0x435463,-a)
  }
  add.add();scene.add(distant)
  return distant
}
function rails(scene,light,nav){
  const add=batch(scene,light.material(5,null,[1,1,1]))
  const steel=0x827e76,silver=0xaba9a4,stone=0xc5baad,wood=0xb1845c
  // 網と開口を共用。端部と折れ点の柱を笠木の内側まで立て、斜路の床に合わせる。
  const post=new Set()
  for(const line of nav.sky.rails){
    for(let j=1;j<line.length;j++){
      const p=V(...line[j-1]),q=V(...line[j])
      const span=p.distanceTo(q),n=Math.max(1,Math.round(span/1.52))
      for(let i=0;i<=n;i++){
        const a=p.clone().lerp(q,i/n)
        const id=Math.round(a.x*20)+'/'+Math.round(a.z*20)+'/'+Math.round(a.y*20)
        if(post.has(id))continue
        post.add(id)
        const top=nav.sky.high(a.x,a.z)??nav.sky.slab(a.x,a.z)
        const h=top!==undefined&&Math.abs(a.y-top-1.15)<.16?a.y-top:1.17
        add(a.x,a.y-h*.5-.012,a.z,.056,h-.024,.048,silver,-Math.atan2(a.z,a.x))
      }
      // 局所Xを長手にし、折れ点で断面がねじれたり網が上に抜けたりしないようにする。
      const m=p.clone().lerp(q,.5),yaw=-Math.atan2(q.z-p.z,q.x-p.x),slope=Math.asin((q.y-p.y)/span)
      const bar=(offset,h,d,color)=>add(m.x,m.y+offset,m.z,span+Math.min(.068,d+.006),h,d,color,yaw,0,slope)
      // 曲面の上面には折れ点をまたぐ対角辺がある。軸からの最大の張り出し約41 mmを覆う。
      bar(-.019,.056,.084,silver)
      bar(-.34,.034,.034,steel)
      bar(-1.03,.032,.032,steel)
    }
  }
  // 海上部の連絡路と基礎
  const span=tau/612
  for(let i=0;i<612;i++){
    const a=span*(i+.5),x=322*c(a),z=322*s(a)
    // 78番は陸上の樹床と園路。海側のフェンスは横断通路から約9m先で始まる。
    if(z-202-.292*x < -18||i>=84&&i<=86)continue
    add(x,-.39,z,30.4,.765,3.51,0x90877e,-a)
    // 南西の5区間は実測の柱脚が連絡路の外側へ張り出す。
    if(i>=264&&i<=268)add(337.6*c(a),-.38625,337.6*s(a),.8,.7725,3.51,0x90877e,-a)
    for(let r of [306.95,337.1]){
      add(r*c(a),.49,r*s(a),.056,1.12,.064,steel,-a)
      for(let h of [.09,.57,1.03])add(r*c(a),h,r*s(a),.078,.065,span*r+.01,steel,-a)
    }
    if(i%3===0)for(let r of [309,321,335]){
      add(r*c(a),-1.28,r*s(a),1.33,1.38,1.52,0x665e59,-a)
    }
  }
  southRails(add)
  // 西棟、段床、M棟とレイガーデン車道は各々の柵を持つ。
  // 旧柵を残す区間は X=-409〜-282.1 と 157.82〜211.4。終端は柱だけ。
  for(const [first,last] of [[0,45],[201,220]])for(let i=first;i<=last;i++){
    const x=i*2.82-409,z=200.5+.292*x
    add(x,.56,z,.09,1.16,.09,steel)
    if(i===last)continue
    for(let y of [.12,.5,.8,1.11])
      add(x+1.41,y,z+.412,2.99,y===1.11?.092:.03,.073,y===1.11?wood:steel,-.284)
  }
  for(let i=0;i<105;i++){
    const a=i*tau/105
    const r=305.8
    if(r*s(a)>196+.292*r*c(a))continue
    // 61・02・40番柱側の横断路は座板も台座もない。柱間の実測席は seatRows で描く。
    if(i===0||i===49||i===84)continue
    // 内周の縁石と木製ベンチ
    const x=r*c(a),z=r*s(a)
    for(const d of [-1,1])add(x-d*1.8*s(a),.23,z+d*1.8*c(a),.48,.45,.32,stone,-a)
    for(let j=-2;j<=2;j++)add(x+j*.119*c(a),.47,z+j*.119*s(a),.105,.075,4.6,wood,-a)
  }
  add.add()
}
// 実在の列間隔が変化するユニット境界で、主通路の両側にある柱から取り付け面を計算。
async function bases(scene,light){
  const {cols,numbers}=await readModel('model/bases.json')
  const mat=light.material(5,null,[1,1,1])
  const disc=batch(scene,mat,new T.CylinderGeometry(.5,.5,1,36))
  const glyphs=numbers.map(([w,h,loops])=>{
    const shapes=loops.map(paths=>{
      const parts=paths.map(coords=>{
        let xy=[]
        for(let i=0;i<coords.length;i+=2)xy.push(new T.Vector2((coords[i]-w/2)/h,(coords[i+1]-h/2)/h))
        return xy
      })
      let shape=new T.Shape(parts[0])
      shape.holes=parts.slice(1).map(pts=>new T.Path(pts))
      return shape
    })
    return batch(scene,mat,new T.ExtrudeGeometry(shapes,{depth:1,steps:1,bevelEnabled:false}))
  })
  for(const [id,col] of cols.entries()){
    const digits=String(id+1).padStart(2,'0')
    for(const [x,z,t,d,side] of col){
      if(replacedPlate(x,z))continue
      const cx=c(t)*side,cz=s(t)*side
      const a=Math.atan2(cx,cz)
      const at=(u,dep)=>[x+(d+dep)*cx+u*cz,z+(d+dep)*cz-u*cx]
      const [u,v]=at(0,.0065)
      disc(u,2.173,v,.274,.0125,.274,0x343d43,a,pi*.5)
      const [m,n]=at(0,.0134)
      disc(m,2.173,n,.269,.0013,.269,0x555e64,a,pi*.5)
      for(let j=0;j<2;j++){
        const [px,pz]=at((j-.5)*.084,.0142)
        glyphs[+digits[j]](px,2.173,pz,.115,.115,.00064,0xf5f4ed,a)
      }
    }
  }
  const collection=[disc,...glyphs].map(q=>q.add())
  return p=>{for(const m of collection)m.visible=p.y<31&&Math.abs(Math.hypot(p.x,p.z)-323)<79}
}
export async function scenery(scene,light,nav,mobile,ring){
  // 進歩のトイレ標1基。元データの帯が地上1.806mに浮く。点群の上端と地際に戻す。
  const sign=ring.find(m=>m.userData.group===103&&m.userData.label==='signs')
  const p=sign?.geometry.attributes.position
  seatBritishBed(p)
  if(p){
    const ids=[]
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getX(i)+218.31)<.52&&Math.abs(p.getZ(i)-83.886)<.42)ids.push(i)
    }
    if(ids.length===24&&ids.every(i=>Math.abs(p.getY(i)-(p.getY(i)<2?1.80592:4.08971))<.001)){
      for(const i of ids)p.setY(i,p.getY(i)<2?0:3.30)
      p.needsUpdate=true
    }
  }
  nav.sky=ringWalk(ring,scene,light)
  philippineWalk(scene,light,nav,batch,ring)
  const view=horizon(scene,light)
  port(scene,light,mobile)
  rails(scene,light,nav)
  const updateBamboo=crossedBamboo(scene,light,nav,mobile)
  const updateSouth=womenGarden(scene,light,{base:womenSouthBase})
  const updateWest=westPlants(scene,light,'west',-.714)
  const updateUpper=womenCourt(scene,light,'upper',3.156)
  const updateWA=womenCourt(scene,light,'wa',3.156)
  const updateSeats=seatRows(scene,light,mobile,nav.park.ground)
  const updatePots=philippinePots(scene,light,ring)
  bambooBeds(scene,light,ring,nav.park.ground)
  const updateBritish=britishGarden(scene,light,ring)
  const updateStreet=ringStreet(scene,light,nav,batch,mobile)
  const [plants,feet]=await Promise.all([garden(scene,light,nav,mobile),bases(scene,light)])
  const updatePlaza=plazaLamps(scene,light,nav,batch)
  treeView(scene,light.cutouts)
  return {view,trees:plants.trees,loadRoof:plants.loadRoof,update(p,fov){plants.update(p);feet(p);updateBamboo(p);updateBritish?.(p,fov);updateSouth(p);updateWest(p);updateUpper(p);updateWA(p);updateSeats(p);updateStreet(p);updatePlaza(p);updatePots?.(p)}}
}
