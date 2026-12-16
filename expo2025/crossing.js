// 大屋根リングの4つの車両横断部。測量の半径 r は内→外、u は柱番号の増加方向。
// 柱と機器のどちらも継ぎ目の両側で間隔が変わる。50番は7.2mスパンの場所も異なる。
import * as T from './lib/three.module.min.js'
import {approaches,accessMaterials} from './service-lanes.js'
const sections=[
  [8,'南西',-.9881426,-.1535392,[306.88,311.78,315.38,322.55,326.10,333.30,336.88],
   [2.68,2.79,2.91,3.14,3.26,3.49,3.60],[2.68,2.79,2.91,3.14,3.26,3.49,3.60],
   [1.33,1.31,1.35,1.35,1.38,1.32,1.31],[1.14,1.18,1.19,1.19,1.24,1.20,1.22]],
  [22,'北西',-.6365522,-.7712336,[306.70,311.55,315.14,322.30,325.93,333.06,336.70],
   [2.98,3.06,3.14,3.29,3.37,3.52,3.60],[2.99,3.06,3.14,3.29,3.37,3.52,3.60],
   [1.35,1.35,1.37,1.30,1.30,1.27,1.29],[1.13,1.27,1.29,1.32,1.34,1.33,1.31]],
  [50,'北東',.7506885,-.6606563,[306.60,311.59,318.76,322.37,329.55,333.16,336.80],
   [2.92,2.99,3.14,3.22,3.37,3.45,3.52],[2.75,2.87,3.10,3.21,3.45,3.56,3.68],
   [1.44,1.45,1.48,1.46,1.46,1.43,1.41],[1.11,1.19,1.18,1.20,1.23,1.19,1.21]],
  [74,'南東',.8110604,.5849625,[306.86,311.80,315.4,322.60,326.2,333.4,336.95],
   [2.59,2.70,2.82,3.05,3.16,3.39,3.50],[2.74,2.82,2.89,3.04,3.12,3.26,3.34],
   [1.44,1.47,1.46,1.43,1.44,1.44,1.42],[1.37,1.39,1.44,1.46,1.48,1.48,1.47]]
]
const world=(c,s,r,h,u)=>[r*c-u*s,h,r*s+u*c]
export const crossingStops=sections.map(([id,name,c,s])=>{
  const p=world(c,s,317.1,1.67,-8.98),t=world(c,s,316.64,1.27,1.1)
  return {code:'CROSS'+id,name:name+'踏切',alias:'ふみきり 遮断機 遮断棒 車両専用路 横断 車道 '+id+'番柱',
    zone:'大屋根リング下　'+id+'番柱',p,t,mark:t,street:[p,t],fov:63,mode:'walk',index:-1,crossing:id}
})
// 西ゲート側、専用車路を歩道から見る。起点は実写と点群を合わせた誘導柵の脇。
const curb=(u,v,y)=>[-310.4-(2*u+3*v)/Math.sqrt(13),y,-294.4+(3*u-2*v)/Math.sqrt(13)]
const tx=curb(-23,-2.12,1.67),tt=curb(0,4,.42)
export const taxiStop={code:'TAXI',mode:'walk',index:-1,name:'タクシー乗降場',zone:'西ゲート　夢洲第1交通ターミナル',
  alias:'西口 交通広場 車両専用路 タクシー専用路 たくしー 乗り場 降り場',p:tx,t:tt,mark:tt,street:[tx,tt],fov:58}
// 北東の実写の角度変化。地図から選んだ時だけ通行規制を1回再生する。
// 最初は開いた状態。閉鎖から解除までは同一映像の経過時間を使う。
const frames=[[0,0],[4.34,0],[5.01,10],[5.46,17],[6.02,36],[6.46,63],[7.04,83],[7.49,90],
  [99.96,90],[100.36,86],[100.82,76],[101.31,54],[101.73,30],[102.22,10],[102.73,0]]
export function inclination(t){
  if(t<0||t>=102.73)return 0
  let i=1
  while(t>frames[i][0])i++
  const [a,p]=frames[i-1],[b,q]=frames[i]
  return (p+(q-p)*(t-a)/(b-a))*Math.PI/180
}
const yellow=0xf4bf25,black=0x17191d,metal=0x90959a,steel=0x686c70,white=0xf0f0ee
// 制御箱の二種の標識。細字のつぶれを避けるため独立した図形で描く。
function labels(){
  const page=document.createElement('canvas')
  page.width=512;page.height=512
  const g=page.getContext('2d'),red='#dc3733'
  g.fillStyle='#fdfbf8';g.fillRect(0,0,512,512)
  function path(d,c='#181e25',a=8){
    g.strokeStyle=c;g.lineWidth=a;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))
  }
  g.textAlign='center';g.fillStyle='#111722'
  path('M99 218 L51 136 Q46 120 61 126 L95 153 L89 78 Q90 65 102 70 L112 131 L114 60 Q122 46 130 60 L132 128 L140 65 Q150 55 156 68 L153 135 L168 89 Q178 81 182 95 L169 176 L152 218 Z','#393f48',4)
  g.beginPath();g.arc(128,135,105,0,Math.PI*2);g.lineWidth=12;g.strokeStyle=red;g.stroke()
  path('M52 62 L205 206',red,12)
  g.font='700 51px sans-serif';g.fillText('接触禁止',128,306,220)
  g.fillStyle=red;g.fillRect(266,10,236,282);g.fillStyle='white';g.fillRect(288,33,192,236)
  path('M282 28 L486 271',red,26)
  path('M390 92 L460 48 L460 107','#1a1b1f',18)
  path('M347 171 L375 146 L403 165 M375 148 L379 195 L348 236 M379 195 L414 229','#16181a',20)
  g.fillStyle='#14171b';g.beginPath();g.arc(375,119,20,0,Math.PI*2);g.fill()
  path('M337 112 L360 107 L340 87 L372 99 L374 70 L387 100 L407 91 L396 107','#ecae09',9)
  g.font='700 50px sans-serif';g.fillText('車路歩行',384,353,224)
  g.font='700 58px sans-serif';g.fillText('禁　止',384,428)
  const m=new T.CanvasTexture(page)
  m.anisotropy=4
  return m
}
// 横桿と支持桿の継手を基準に、反対側の柱に届く向きを選ぶ。数値は全長 m。
const standard=[[3.78,0],[4.40,0],[2.90,3.38],[3.34,0],[2.90,3.32],[3.29,2.88],[0,3.16]]
const east=[[3.68,0],[4.43,3.27],[3.27,2.89],[0,3.25],[3.25,2.88],[0,3.10],[0,3.20]]
const forward=new T.Vector3(0,1,0)
function assembly(scene,shared,row){
  const [id,name,c,s,radii]=row
  const group=new T.Group()
  group.name=name+'踏切'
  group.rotation.y=-Math.atan2(s,c)
  scene.add(group)
  const columns=id===50?east:standard
  const slabs=[],posts=[],bars=[],batch=new Map()
  const transform=new T.Object3D(),direction=new T.Vector3()
  function part(kind,x,y,z,dx,dy,dz,k,ry=0){
    const b=batch.get(kind)||[]
    batch.set(kind,b)
    transform.position.set(x,y,z)
    transform.scale.set(dx,dy,dz)
    transform.rotation.set(0,ry,0)
    transform.updateMatrix()
    b.push([transform.matrix.clone(),new T.Color(k).convertLinearToSRGB()])
  }
  function box(x,y,z,dx,dy,dz,k){part('base',x,y,z,dx,dy,dz,k)}
  function tube(r,y,u,d,h,k,kind='post'){part(kind,r,y,u,d,h,d,k)}
  function casing(x,u,d,sign){
    // 機器の背面は柱と反対側、赤枠の警告と接触禁止は別の面。
    box(x,.611,u,.355,.975,.458,steel)
    box(x,1.1,u,.36,.024,.462,metal)
    box(x,1.166,u,.247,.118,.29,0x4c5257)
    box(x,1.236,u,.209,.026,.274,0x32383d)
    box(x,1.104,u-d*.222,.126,.125,.103,black)
    const z=u+d*.232
    box(x,.621,z,.337,.927,.012,0x54595c)
    for(let l=0;l<10;l++)box(x-.081*sign,.879+l*.018,z+d*.012,.087,.008,.013,0x343b40)
    box(x+.133*sign,.546,z+d*.013,.012,.063,.015,metal)
    part('stop',x,.617,z+d*.008,.192,.301,1,0xffffff,d>0?0:Math.PI)
    part('hand',x+.179*sign,.945,u,.15,.202,1,0xffffff,sign*Math.PI/2)
  }
  for(let j=0;j<2;j++){
    const d=j*2-1
    for(let i=0;i<radii.length;i++){
      const r=radii[i],a=row[j+5][i],u=d*(a+row[j+7][i])
      const [left,right]=columns[i],both=!!(left&&right),w=both?1.38:1.09
      slabs.push([r,u,w*.5,.545])
      box(r,.064,u,w,.128,1.09,0xb9b7ae)
      box(r,.125,u,w-.02,.018,1.068,0xc4c3b8)
      const lamp=r+(both?0:left?.325:-.325)
      tube(lamp,.189,u+.213*d,.19,.096,0x565e63)
      tube(lamp,1.197,u+.213*d,.051,2.026,0x747b80)
      tube(lamp,.3,u+.213*d,.091,.15,metal)
      for(const k of [-1,1])for(const l of [-1,1])tube(lamp+k*.068,.164,u+.213*d+l*.068,.022,.058,0x757475)
      box(lamp,2.159,u+.213*d,.201,.161,.209,steel)
      tube(lamp,2.30,u+.213*d,.149,.123,white)
      tube(lamp,2.366,u+.213*d,.153,.016,black)
      tube(lamp,2.425,u+.213*d,.132,.114,0xaa2118,'lamp')
      tube(lamp,2.485,u+.213*d,.104,.013,0x791810,'lamp')
      for(const e of [-1,1]){
        const length=e===-1?left:right
        if(!length)continue
        const x=r+(both?.328*e:0)
        casing(x,u,d,e)
        const z=u-d*.291
        bars.push({x,z,e,length,y:1.114})
      }
      // 二本一組の反射ポールは梁間の歩道でなく、危険域の柱の脇。
      const end=id===50||id===74
      const pr=(id===50?[308.16,311.76,318.96,322.56,329.75,333.35,336.95]:
        [308.16,311.76,315.36,322.55,326.15,333.35,336.95])[i]+(end?(j===0?-.03:.03)*(id===50?1:-1):id===8?.03:-.03)
      for(const dx of [-.169,.169]){
        const x=pr+dx,z=d*(a-.691)
        posts.push([x,z])
        tube(x,.015,z,.115,.03,steel)
        tube(x,.312,z,.074,.598,0xb8bab9)
        for(let t=0;t<3;t++)tube(x,.417+.074*t,z,.076,.032,0xf6f6f1)
        tube(x,.611,z,.074,.013,white)
      }
    }
  }
  const fence=approaches(group,shared,id,c,s,part)
  function instances(geo,mat,count,label){
    const mesh=new T.InstancedMesh(geo,mat,count)
    mesh.name=label
    group.add(mesh)
    return mesh
  }
  const lamps=shared.light.material(9,null,[1,1,1])
  // 昼間でも回転灯の光が直接届く。周囲の金属へは広げない。
  lamps.uniforms.flare={value:0}
  lamps.fragmentShader='uniform float flare;\n'+lamps.fragmentShader.replace('if(kind==10){','result+=flare*vec3(.93,.209,.046);\n  if(kind==10){')
  for(const [kind,parts] of batch){
    const m=instances(shared[kind],kind==='lamp'?lamps:kind==='hand'||kind==='stop'?shared.print:shared.coat,parts.length,kind)
    parts.forEach(([mat,k],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,k)})
  }
  // 可動部分を1描画にまとめ、静止時の行列アップロードを行わない。
  const motion=instances(shared.post,shared.coat,22*bars.length,'折り曲げ式遮断棒')
  const cache=new Map()
  let index=0,setup=true,old=-1
  motion.instanceMatrix.setUsage(T.DynamicDrawUsage)
  function rod(x,y,z,x1,y1,z1,d,k){
    direction.set(x1-x,y1-y,z1-z)
    const len=direction.length()
    transform.position.set((x+x1)*.5,(y+y1)*.5,(z+z1)*.5)
    transform.scale.set(d,len,d)
    transform.quaternion.setFromUnitVectors(forward,direction.normalize())
    transform.updateMatrix()
    motion.setMatrixAt(index,transform.matrix)
    if(setup){
      if(!cache.has(k))cache.set(k,new T.Color(k).convertLinearToSRGB())
      motion.setColorAt(index,cache.get(k))
    }
    index++
  }
  function fold(q){
    if(old===q)return
    old=q
    index=0
    const sn=Math.sin(q),cs=Math.cos(q)
    for(const b of bars){
      const {x,y,z,e,length}=b
      const L=1.246,ux=e*sn,uy=cs,mx=x+L*ux,my=y+L*uy
      const tip=length-L
      b.tipX=mx+e*tip;b.tipY=my
      rod(x,y,z-.073,x,y,z+.073,.117,black)
      rod(x,y,z,x+.35*ux,y+.35*uy,z,.075,black)
      rod(x+.35*ux,y+.35*uy,z,x+.745*ux,y+.745*uy,z,.095,yellow)
      rod(x+.745*ux,y+.745*uy,z,x+1.134*ux,y+1.134*uy,z,.094,black)
      rod(x+1.134*ux,y+1.134*uy,z,mx,my,z,.079,metal)
      rod(mx,my,z-.055,mx,my,z+.055,.093,0x323335)
      // 折れた先の横桿を水平に保つ短いレバーと細い連結索
      const ex=mx-.216*e,ey=my+.113
      rod(mx,my,z,ex,ey,z,.041,yellow)
      rod(ex,ey,z,x-.216*e,y+.113,z,.008,0x81807c)
      rod(x-.216*e,y+.113,z,x,y,z,.031,metal)
      const step=(tip-.05)/Math.max(4,Math.round((tip-.05)/.346))
      for(let j=0;j<Math.round((tip-.05)/step);j++){
        rod(mx+e*j*step,my,z,mx+e*(j+1)*step,my,z,.089,j%2?yellow:black)
      }
      rod(mx+e*(tip-.05),my,z,b.tipX,my,z,.098,black)
    }
    motion.count=index;motion.instanceMatrix.needsUpdate=true
    if(setup)motion.boundingSphere=new T.Sphere(new T.Vector3(322,1.51,0),21)
    setup=false
  }
  fold(0)
  group.visible=false
  let start=null,held=false
  function update(p,t){
    const dx=p.x-322*c,dz=p.z-322*s
    group.visible=dx*dx+dz*dz+p.y*p.y<197*197
    if(start==null)return
    // 横断中に閉じて歩行者が取り残されることを防ぐ。
    if(t-start>=4.3&&old===0&&p.y<3.4&&Math.abs(p.z*c-p.x*s)<5.49&&Math.abs(p.x*c+p.z*s-321.7)<19.85){
      start=t-4.26;held=true
    }else if(held){start=t-4.26;held=false}
    const age=t-start
    lamps.uniforms.flare.value=age>.35&&age<103.76?.24+.67*Math.pow(.5+.5*Math.sin(age*10.5),3):0
    fold(inclination(age))
    if(age>=103.76||age<0)start=null
  }
  function blocked(x,z){
    const u=z*c-x*s
    if(Math.abs(u)>28)return false
    const r=x*c+z*s
    if(fence(r,u))return true
    if(Math.abs(u)>6)return false
    if(r<302||r>341)return false
    for(const [a,b,w,h] of slabs){
      if(Math.abs(a-r)<w+.156&&Math.abs(b-u)<h+.156)return true
    }
    for(const [a,b] of posts)if((a-r)**2+(b-u)**2<.043)return true
    if(old>.04)for(const b of bars){
      if(Math.abs(b.z-u)>.231)continue
      const dx=(r-b.x)*b.e
      if(dx<-.14||dx>(b.tipX-b.x)*b.e+.106)continue
      if(Math.min(b.tipY,b.y+Math.max(dx,0)/Math.tan(old))<1.93)return true
    }
    return false
  }
  return {id,group,blocked,update,begin(t){start=t;held=false;fold(0)}}
}
export function ringCrossings(scene,light,ground){
  const access=accessMaterials(light)
  const post=new T.CylinderGeometry(.5,.5,1,12)
  const plate=i=>{
    const plane=new T.PlaneGeometry(),uv=plane.getAttribute('uv')
    for(let j=0;j<4;j++)uv.setXY(j,(i+.01+.98*uv.getX(j))*.5,1-(1-uv.getY(j))*(i?.901:.66))
    return plane
  }
  const shared={light,access,ground,post,lamp:post,base:new T.BoxGeometry(),hand:plate(0),stop:plate(1),
    coat:light.material(9,null,[1,1,1]),print:light.material(10,labels(),[1,1,1])}
  const systems=sections.map(row=>assembly(scene,shared,row))
  return {
    visit(id,t){systems.find(b=>b.id===id)?.begin(t)},
    blocked(x,z){return systems.some(b=>b.blocked(x,z))},
    update(p,t){for(const b of systems)b.update(p,t)}
  }
}
