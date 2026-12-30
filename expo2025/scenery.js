import {thinParts} from './thin-parts.js'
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
import {innerSkyBeds} from './sky-inner-beds.js'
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
  // 建物用の格子窓とその夜灯は対岸の棟だけに付ける。海岸線と荷役設備は通常の不透明材。
  const building=batch(distant,light.material(6,null,[1,1,1]))
  const solid=light.material(5,null,[1,1,1])
  const add=batch(distant,solid)
  // 阪神国際港湾の2025年4月配置図。C12に4基、C11に2基、C10に3基。
  // 岸壁上を走るため位置は時点ごとに変わる。南西端からの測線とレール間だけを固定。
  // 51357371 / 81、右端は地理院の空中写真で読んだ一配置。高さは写真からの近似。
  const span=Math.hypot(1078.45,1315.98),dx=1078.45/span,dz=1315.98/span,turn=Math.atan2(dx,dz)
  const steel=0x696664,rail=0xaaa594,gantry=0xbb432d,ivory=0xece4cf,glass=0x283944
  const parts=batch(distant,solid)
  function crane(station){
    const x=850+dx*station-dz*21.7,z=794-dz*station-dx*21.7
    const here=(u,y,w=0)=>V(x+dz*u-dx*w,y,z+dx*u+dz*w)
    function piece(put,u,y,w,b,h,d,k){
      const p=here(u,y,w)
      put(p.x,p.y,p.z,b,h,d,k,-turn)
    }
    function beam(put,p,q,w,k,d=w){put.bar(p,q,w,k,d)}
    for(const j of [-1,1]){
      const a=j*8.45
      for(const k of [-1,1]){
        const foot=k*15.24,neck=k>0?12.9:-7.45
        piece(add,foot,1.6,a,2.72,3.2,8.44,steel)
        beam(add,here(foot,2.84,a),here(neck,43.6,a),2.44,k<0?ivory:gantry,2.08)
        beam(add,here(neck,43.4,a),here(6.4,72.3,a),1.42,k<0?gantry:ivory)
        for(const end of [-16.2,16.2]){
          piece(parts,foot,1.02,a+end*.17,2.97,1.32,2.49,gantry)
        }
        beam(parts,here(foot,12.57,a),here(neck*.5,27.65,a),.69,k<0?gantry:ivory)
      }
      // 交互塗装したガーダーと吊り材。海側の脚の上でヒンジを折らない荷役時。
      beam(add,here(-33.6,43.55,a),here(17.95,43.55,a),2.64,gantry,1.65)
      for(let n=0;n<4;n++){
        const start=17.95+n*13.75
        beam(add,here(start,43.55,a),here(start+13.75,43.55,a),2.25,n%2?gantry:ivory,1.57)
      }
      beam(add,here(6.4,71.93,a),here(-30.84,44.7,a),.6,ivory)
      beam(add,here(6.4,71.93,a),here(64.12,44.62,a),.57,ivory)
      beam(parts,here(6.4,71.93,a),here(37.33,44.62,a),.53,steel)
      for(const foot of [-15.24,15.24]){
        const v=a>0?-1:1
        beam(parts,here(foot,3.43,a+3.19*v),here(foot*.95,15.61,0),.69,ivory)
      }
      piece(parts,-12.15,46.08,a,46.25,.37,1.42,rail)
      beam(parts,here(15.12,38.84,a),here(20.38,43.2,a),1.53,gantry)
      beam(parts,here(-15.2,4.69,a),here(-9.15,45.28,a),.86,rail)
      for(let n=0;n<6;n++)piece(parts,-14.79+n*.994,8.4+6.58*n,a,3.45,.45,3.7,steel)
    }
    // 上梁・下梁は左右の走行装置をつなぐ。トロリ室と吊り具は別部材。
    for(const p of [-1,1]){
      piece(add,p*14.42,16.05,0,2.14,2.94,18.83,p<0?ivory:gantry)
      piece(add,p>0?12.88:-7.41,42.16,0,2.25,2.46,19.45,gantry)
    }
    for(const u of [-32.55,71.9])piece(add,u,43.55,0,1.98,2.14,18.81,gantry)
    piece(add,6.4,72.03,0,1.7,1.52,18.54,gantry)
    piece(add,-17.35,48.71,0,13.15,8.03,14.78,ivory)
    piece(parts,-17.26,52.86,0,14.47,.56,15.42,rail)
    piece(parts,-13.39,49.43,0,5.45,1.7,14.88,glass)
    piece(add,6.2,40.36,0,6.35,2.82,15.95,steel)
    piece(parts,7.1,37.72,5.4,3.18,2.81,3.48,ivory)
    piece(parts,7.2,37.77,5.47,3.29,1.24,3.61,glass)
    for(const i of [-1,1]){
      beam(parts,here(5.95,39.25,5.1*i),here(6.21,27.12,5.1*i),.18,steel)
      beam(parts,here(6.01,39.25,4.11*i),here(6.3,27.12,4.11*i),.18,steel)
    }
    piece(parts,6.24,26.83,0,2.69,1.21,12.12,0xb5983e)
  }
  for(const s of [442.6,473.1,502.65,533.35,892.45,935.7,1366.1,1540.6,1616.9])crane(s)
  // 2本の軌条。給電箱等の細部は遮蔽されない遠景の線幅まで。
  for(const d of [6.46,36.94]){
    const p=s=>V(850+dx*s-dz*d,.126,794-dz*s-dx*d)
    parts.bar(p(334),p(1666),.25,steel,.45)
  }
  const hardware=parts.add()
  parts.close()
  hardware.name='夢洲 C10〜12 トロリと台車・タラップ'
  const faces=hardware.geometry.index.count
  hardware.onBeforeRender=(_r,_s,camera)=>{
    const e=camera.matrixWorld.elements,u=e[12]-850,v=e[14]-794
    const station=u*dx-v*dz,a=station-Math.min(1617,Math.max(442,station)),b=u*dz+v*dx+21.7
    hardware.geometry.setDrawRange(0,a*a+b*b<1120*1120?faces:0)
  }
  // 遠景の手前の縁を、同じ方向に最も張り出す護岸の外へ。島と対岸の間に海面を残す。
  function rim(a){
    const x=c(a),z=s(a)
    let near=1402.5
    for(const [u,v] of coast)near=Math.max(near,u*x+v*z+180)
    return near
  }
  // 夢舞大橋の架橋部。係留部は島と切り離し、昇降架構の足元まで海面を通す。
  // 地理院海岸線を橋の測線（橋軸s、横断u）に移す。舞洲の端は (417.6,-73.9)〜(475.1,103.6)。
  const L=Math.hypot(12.906,23.716),A=12.906/L,B=23.716/L,K=57.5/177.5
  const start=417.6+73.9*K
  for(let i=0;i<930;i++){
    const a=rand()*4.05-3.22,r=Math.max(1670+rand()*952+48*Math.sin(a*17.),rim(a)+38)
    const h=7+rand()**4*(67+52*Math.sin(a*8.1)**4)
    const x=c(a)*r,z=s(a)*r
    const w=11+rand()*23,d=17+rand()*24
    // 既存の遠景が海面や橋の取付に入り込むところだけ省く。遠景の並びは変えない。
    if(x>1410&&x<1870&&z< -1100){
      const s=(x-1379.2)*A-(z+911.9)*B,u=(x-1379.2)*B+(z+911.9)*A
      if(Math.abs(u)<127&&s<start+u*K+34||Math.abs(u)<48&&s<530)continue
    }
    building(x,h*.5-3,z,w,h,d,[0x8193a4,0x576882,0x728090,0xb7b4aa][i%4],a)
    if(h>65)building(x,h-1,z,14,14,14,0x9a9ea0)
  }
  // 湾岸の稜線。東から北にかけて奥行きの異なる山並みを重ねる
  for(let j=0;j<3;j++){
    const pos=[],idx=[]
    for(let i=0;i<=860;i++){
      let a=i/860*tau
      const r=Math.max(2090,rim(a)+102)+j*340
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
    const a=i*.048-3.3,near=rim(a),far=Math.max(2177.5,near+124),r=(near+far)*.5
    if(i===54||i===55){
      const nx=(A-B*K)/Math.hypot(1,K),nz=(-B-A*K)/Math.hypot(1,K)
      const side=i===54?-55:71
      add(1379.2+start*A+nx*104-nz*side,-.3,-911.9-start*B+nz*104+nx*side,
        208,3.8,i===54?110.04:142.04,0x435463,Math.atan2(-nz,nx))
    }else add(c(a)*r,-.3,s(a)*r,far-near,3.8,106,0x435463,-a)
  }
  add.add().name='港の荷役設備と対岸の地盤'
  building.add().name='対岸の建物'
  add.close();building.close()
  scene.add(distant)
  return distant
}
// 細線の色を付ける前に、近い横材の内側だけで裏の網と草地の接地影を遮る。
// 長手方向が局所Xの笠木・中段・下段を1組とし、最長の笠木から周辺16m区画を引く。
function nearRailDepth(scene,light,source,sky){
  const m=source.instanceMatrix.array,grid=new Map(),cell=x=>Math.floor(x/16)
  // 片側だけが歩廊なら、その側から見下ろす横材は背後の地上まで奥行きが飛ぶ。
  // 実際の床を両側1mずつで調べる。790px・縦59度で32mmの横材が約1pxになる22mから、0.75pxの30mへと絞る。
  const side=new Float32Array(source.count/3*2)
  const floor=(x,y,z)=>Math.abs((sky.high(x,z)??sky.slab(x,z))-y+1.13)<.6
  let capacity=0,inner=Infinity,outer=0
  for(let i=0;i<source.count;i+=3){
    const k=i*16,x=m[k+12],y=m[k+13],z=m[k+14],len=Math.hypot(m[k],m[k+2])||1
    const nx=m[k+2]/len,nz=-m[k]/len,dir=Number(floor(x+nx,y,z+nz))-Number(floor(x-nx,y,z-nz))
    side[i/3*2]=nx*dir;side[i/3*2+1]=nz*dir
    const ring=Math.hypot(x,z)
    inner=Math.min(inner,ring);outer=Math.max(outer,ring)
    const radius=dir?30:26,dx=Math.abs(m[k])*.5+radius,dz=Math.abs(m[k+2])*.5+radius
    for(let a=cell(x-dx);a<=cell(x+dx);a++)for(let b=cell(z-dz);b<=cell(z+dz);b++){
      const key=a*256+b
      let list=grid.get(key)
      if(!list)grid.set(key,list=[])
      list.push(i)
      capacity=Math.max(capacity,list.length*3)
    }
  }
  const mat=light.material(5,null,[1,1,1])
  mat.colorWrite=false;mat.depthWrite=true
  mat.transparent=true;mat.forceSinglePass=true
  const depth=new T.InstancedMesh(source.geometry,mat,capacity)
  depth.name='大屋根リング・近い横材の奥行き'
  // 不透明物の後、菱網と横材の色の前に描く。
  depth.renderOrder=-1;depth.visible=false;depth.count=0
  // 支柱の既存プログラムと同じ属性構成にそろえる。色の書き込みは行わない。
  depth.setColorAt(0,new T.Color())
  depth.instanceMatrix.setUsage(T.DynamicDrawUsage)
  depth.frustumCulled=false
  scene.add(depth)
  const last=V(Infinity,0,0),attr=depth.instanceMatrix,input=source.instanceMatrix
  return p=>{
    // 描画停止時に属性から切り離される配列を更新関数に持ち続けない。
    const m=input.array,out=attr.array
    if(!m||!out||last.equals(p))return
    last.copy(p)
    const list=grid.get(cell(p.x)*256+cell(p.z))
    depth.visible=false;depth.count=0
    if(!list)return
    // 歩廊側の延長は縁から2mで戻し、地上から見上げる遠景に適用しない。
    const ring=Math.hypot(p.x,p.z),deck=1-T.MathUtils.smoothstep(Math.max(inner-ring,ring-outer),0,2)
    let n=0
    for(const first of list){
      const j=first/3*2,k0=first*16
      const across=(p.x-m[k0+12])*side[j]+(p.z-m[k0+14])*side[j+1]
      const open=deck*T.MathUtils.smoothstep(across,0,2)*T.MathUtils.smoothstep(p.y-m[k0+13],-1.13,.35)
      const full=5.5+16.5*open,radius=9+21*open
      for(let i=first;i<first+3;i++){
        const k=i*16,dx=m[k],dy=m[k+1],dz=m[k+2]
        const x=p.x-m[k+12],y=p.y-m[k+13],z=p.z-m[k+14]
        const t=Math.max(-.5,Math.min(.5,(x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz)))
        const d2=(x-t*dx)**2+(y-t*dy)**2+(z-t*dz)**2
        // 横からは手前の笠木に奥の横材や草の影が重なる。目線の高さに近い56mmの笠木だけを対象に、
        // 縦790px・59度で正面から2〜1.5pxになる区間で断面を絞る。中段・下段の奥行きは変えない。
        const cap=i===first&&Math.abs(y)<2.3&&d2<26*26
        if(!cap&&d2>=radius*radius)continue
        const d=Math.sqrt(d2)
        let w=1-T.MathUtils.smoothstep(d,full,radius)
        if(cap)w=Math.max(w,(1-T.MathUtils.smoothstep(Math.abs(y),1.15,2.3))*(1-T.MathUtils.smoothstep(d,19.5,26)))
        if(w<.001)continue
        const at=n++*16
        for(let j=0;j<16;j++)out[at+j]=m[k+j]*(j>=4&&j<12?w:1)
      }
    }
    depth.count=n
    if(!n)return
    attr.clearUpdateRanges();attr.addUpdateRange(0,n*16);attr.needsUpdate=true
    depth.visible=true
  }
}
function rails(scene,light,nav){
  const box=new T.BoxGeometry()
  const add=batch(scene,light.material(5,null,[1,1,1]),box)
  // 屋上の横材だけを分離。支柱、足元、照明、移動判定は従来通り。
  const rail=batch(scene,thinParts(light.material(5,null,[1,1,1]),'rail'),box)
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
      const bar=(offset,h,d,color)=>rail(m.x,m.y+offset,m.z,span+Math.min(.068,d+.006),h,d,color,yaw,0,slope)
      // 曲面の上面には折れ点をまたぐ対角辺がある。軸からの最大の張り出し約41 mmを覆う。
      bar(-.019,.056,.084,silver)
      bar(-.34,.034,.034,steel)
      bar(-1.03,.032,.032,steel)
    }
  }
  const beams=rail.add()
  beams.name='大屋根リング・笠木と横材'
  const updateRailDepth=nearRailDepth(scene,light,beams,nav.sky)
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
  return updateRailDepth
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
  const updateInnerSky=innerSkyBeds(scene,light,ring,nav.sky,mobile)
  philippineWalk(scene,light,nav,batch,ring)
  const view=horizon(scene,light)
  port(scene,light,mobile)
  const updateRailDepth=rails(scene,light,nav)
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
  return {view,trees:plants.trees,loadRoof:plants.loadRoof,update(p,fov){updateRailDepth(p);updateInnerSky(p,fov);plants.update(p);feet(p);updateBamboo(p);updateBritish?.(p,fov);updateSouth(p);updateWest(p);updateUpper(p);updateWA(p);updateSeats(p);updateStreet(p);updatePlaza(p);updatePots?.(p)}}
}
