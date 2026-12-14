import * as T from './lib/three.module.min.js'
import {surface} from './statues.js'
import {channel,incandescent} from './fixtures.js'
import {batch} from './scenery.js'
const V=(...p)=>new T.Vector3(...p)
const poses=[
  [417.42978,-94.47561,-106,1.032,3.436,3.005,3.56,.038],
  [-354.36663,-174.52598,100.2,.54,2.744,2.566,3.2,-.018]
]

export function monumentAt(x,z){
  for(let i=0;i<2;i++){
    const [px,pz,theta,,d,,,cx]=poses[i]
    if(Math.abs(px-x)>6||Math.abs(pz-z)>6)continue
    const a=T.MathUtils.degToRad(theta),c=Math.cos(a),s=Math.sin(a)
    const u=(x-px)*c+(z-pz)*s,v=(z-pz)*c-(x-px)*s
    if(Math.abs(u)<d*.5+.224&&Math.abs(v)<d*.5+.224)return true
    const sign=i?3.2:3.56
    if(Math.abs(u-cx)<1.044&&v>sign-.718&&v<sign+.177)return true
  }
  return false
}
export async function monuments(scene,light,letters){
  const statues=await Promise.all(['welcome','joy'].map(surface))
  const entries=[]
  const film=light.material(13,null,[1,1,1],true)
  const craft=light.material(10,null,[1,1,1])
  const solid=light.material(5,null,[1,1,1])
  const wood=light.material(15,null,[1,1,1])
  const paint=light.material(5,null,[.056,.076,.118])
  const near=V()
  for(let i=0;i<2;i++){
    const [x,z,theta,h,bottom,top,depth,cx]=poses[i]
    const g=new T.Group()
    g.position.set(x,0,z);g.rotation.y=-T.MathUtils.degToRad(theta)
    g.name=i?'ミャクミャク　ワクワク（二次創作）':'ミャクミャク　いらっしゃい（二次創作）'
    const face=new T.Mesh(statues[i],film)
    face.position.y=h
    g.add(face)
    const base=light.material(5,null,i?[.931,.933,.926]:[.09,.115,.163])
    // 各台座の上下の外形は異なる。四角錐台の上端の四辺を照明架台に合わせる。
    const deck=.018
    const taper=new T.Mesh(new T.CylinderGeometry(top/Math.SQRT2,bottom/Math.SQRT2,h-deck,4,1,false,Math.PI/4),base)
    taper.position.y=(h-deck)*.5
    g.add(taper)
    const frame=batch(g,craft),boards=batch(g,wood),blocks=batch(g,solid)
    const source=batch(g,incandescent(light,i?[.842,.942,1.]:[1.,.794,.528],3.37,.889))
    blocks(0,h-deck*.5,0,top,deck,top,i?0xf1f2ee:0xbb1b38)
    for(const sign of [-1,1]){
      frame(sign*(top-.021)*.5,h-.01,0,.021,.02,top,0x60646b)
      frame(0,h-.01,sign*(top-.021)*.5,top-.042,.02,.021,0x60646b)
    }
    const emit=(a,b,p,q,r,d,angle)=>{
      const point=pos=>g.localToWorld(V(...pos)).toArray()
      const ax=V(...angle).applyQuaternion(g.quaternion).toArray()
      light.rig.line(point(a),point(b),p,q,r,d,ax)
    }
    // 天端にある上向きの灯具。色味・光量は現地の昼夜写真から推定。
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=a*(i?.917:1.096),v=b*(i?.931:1.114)
      const size=i?.315:.42,ang=Math.PI*.25
      frame(u,h+.009,v,size,.018,size,0x535860,ang)
      frame(u,h+.021,v,size-.024,.006,size-.024,0xafaeb4,ang)
      source(u,h+.029,v,size-.066,.01,size-.066,0xfffcf7,ang)
      const flux=i?[1.733,1.934,2.304]:[2.989,1.821,.958]
      emit([u-.108,h+.062,v],[u+.108,h+.062,v],flux,7.105,.682,0,[-a*.689,1.28,-b*.821])
      for(const du of [-1,1])for(const dv of [0,1]){
        frame(u+du*(1-dv)*(size*.5-.018)*Math.SQRT2,h+.025,v+du*dv*(size*.5-.018)*Math.SQRT2,.009,.003,.01,0x545459,ang)
      }
    }
    if(i===0){
      // 木札の前面に文字を組む。短い名称と札の文言を区別する。
      const u=1.127,v=.493,w=.385,a=1.199
      boards(u,h+a*.5,v,w,a,.164,0xe4b477)
      const sign=channel(g,letters,light)
      Array.from('いらっしゃいませ').forEach((s,j)=>{
        const sm=s==='っ'||s==='ゃ'
        sign(s,V(u+(sm?.014:0),h+1.023-.134*j+(sm?.013:0),v+.0828),V(0,0,1),sm?.134:.171,sm?.103:.13,.004,paint)
      })
    }
    const panel=new T.Group()
    const height=i?.764:.798,angle=i?-.214:-.196
    // 前後の脚は板の傾きに合わせる。座標原点は正面下端。
    panel.position.set(cx,.006,depth)
    panel.rotation.x=angle
    g.add(panel)
    const topY=height/Math.cos(angle),thick=.066
    const slab=new T.Mesh(new T.BoxGeometry(1.618,topY,thick),i?light.material(5,null,[.964,.966,.957]):wood)
    slab.position.set(0,topY*.5,-thick*.5)
    panel.add(slab)
    const mark=channel(panel,letters,light)
    mark('OSAKA,KANSAI,JAPAN',V(0,topY*.568,.0007),V(0,0,1),.876,.057,.0014,paint)
    mark('EXPO2025',V(0,topY*.367,.0007),V(0,0,1),.986,.141,.0018,paint)
    // ゲート側からの反射光を広い面光源として近似。案内板の下と日陰に届く弱い光だけを足す。
    emit([-1.36,2.27,depth+1.69],[1.36,2.27,depth+1.69],i?[.985,1.044,1.169]:[1.112,.981,.825],9.5,1.96,0,[0,-.27,-1])
    const shelf=.524
    for(const u of [-.693,.693]){
      const top=panel.localToWorld(V(u,topY*.839,-thick))
      g.worldToLocal(top)
      const mounting=V(u+cx,.026,depth-shelf)
      frame.bar(mounting,top,.039,0x777a83,.037)
      frame(u+cx,.016,depth-.288,.071,.028,.512,0x888b8f)
    }
    blocks(cx,.006,depth-.035,1.613,.012,.081,i?0xd5d7d7:0x9f815e)
    for(const part of [frame,boards,blocks,source])part.add()
    g.visible=false
    scene.add(g)
    entries.push(g)
  }
  function update(p){
    let close=false
    for(const g of entries){
      const d=g.getWorldPosition(near).distanceTo(p)
      g.visible=d<174
      close||=d<36
    }
    return close
  }
  return {entries,update}
}
