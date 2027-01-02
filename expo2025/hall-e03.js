// E03 NTTパビリオンの館内。西の入口からZONE1、棟間の幕屋、ZONE2、幕屋、ZONE3、北の出口、伝話の広場まで。
import * as T from './lib/three.module.min.js'
import {F,kit,local,wings,world} from './hall-e03-kit.js'
import {build,cases,chain,doors,obstacles,office,paths,phones,rails,scanners,scanV,seats,station,tables,top,belts} from './hall-e03-rooms.js'
import {materials,shows} from './hall-e03-film.js'
import {printSheet} from './hall-e03-print.js'

const D=Math.PI/180
// ---- 歩行 ----
// 部屋の範囲(粗い多角形)と、壁の芯・障害物。通れるのは範囲内で壁から離れた所だけ。
const box=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]]
const curve=(cu,cv,R,a,b,step=5)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/step)),p=[];for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*D;p.push([cu+R*Math.sin(t),cv+R*Math.cos(t)])}return p}
const swing=(u,v,deg,w)=>[[u,v],[u+w*Math.cos(deg*D),v+w*Math.sin(deg*D)]]
const plans=[
  {rooms:[box(-7.6,-2.95,-9.2,-4.95),box(-7.6,-4.95,-5.1,6.6),box(-5.1,-4.3,4.6,6.5),box(-4.45,7.35,-4.4,7.35),box(3.9,6.2,-5.1,-4.2),box(.3,7.6,-7.2,-4.9),box(2.95,6.65,-9.2,-6.9)],
   lines:[
    [[-7.6,-8],[-7.6,6.6],[-4.9,6.6]],[[-7.6,-7.15],[-7.5,-7.15],[-7.5,-8]],[[-5.5,-8],[-5.5,-7.1],[-5.0,-7.1],[-5.0,-8],[-5.5,-8]],[[-3.05,-8],[-3.05,-5.02],[-4.95,-5.02],[-4.95,4.6],[-4.45,4.6],[-4.45,-4.4],[3.9,-4.4],[3.9,-4.9],[.3,-4.9],[.3,-7.08],[2.95,-7.08],[2.95,-8]],
    [[-4.95,6.6],[-4.95,6.5],[-4.45,6.5],[-4.45,7.35],[6.55,7.35],[7.12,7.12],[7.35,6.55],[7.35,-4.4],[6.2,-4.4],[6.2,-4.9],[7.6,-4.9],[7.6,-7.08],[6.65,-7.08],[6.65,-8]],[[5.0,-8],[5.0,-7.08],[5.45,-7.08],[5.45,-8],[5.0,-8]],
    swing(-7.48,-7.30,-83,.93),swing(-5.52,-7.30,-97,.93),swing(-4.98,-7.30,-83,.93),swing(-3.07,-7.30,-97,.93),
    swing(2.97,-7.04,97,1),swing(4.98,-7.04,84,1),swing(5.47,-7.04,97,1.14),
    chain],
   things:[...cases.map(c=>({u:c.u,v:c.v,w:c.deg?.27:.36,d:c.deg?.36:.27,a:0})),...seats.map(([u,v,w])=>({u,v,w:w/2,d:.225,a:-45}))]},
  {rooms:[box(-6.3,-2.1,6.9,9.8),box(-6.95,-1.45,9.75,11),{circle:[-1.35,1.2,7.98]},[[3.6,7.2],[5.4,4.0],[6,4],[7,5],[7,2.05],[9.35,2.05],[9.35,4.9],[11,4.9],[11,8.2],[4.9,8.2]]],
   lines:[
    curve(-1.35,1.2,7.95,-123.9,-37),curve(-1.35,1.2,7.95,-6.9,43.5),curve(-1.35,1.2,7.95,66.9,123.9),
    curve(-1.35,7.8,12.9,149,211,3),[[-6.3,7.5],[-6.3,9.75],[-7.2,9.75]],[[-2.1,9],[-2.1,9.75],[-1.2,9.75]],[[-4.42,9.75],[-4.42,9.32],[-4.08,9.32],[-4.08,9.75],[-4.42,9.75]],
    swing(-6.28,9.74,82,.9),swing(-4.44,9.74,97,.9),swing(-4.06,9.74,82,.95),swing(-2.12,9.74,97,.95),
    [[5.92,4.3],[6.1,4.32],[6,4],[7,5],[7,2.05],[9.35,2.05],[9.35,4.9],[8.5,4.9],[9.75,4.98]],[[4.1,6.95],[5.25,8.2],[9.75,8.2]],[[8.42,6.95],[8.56,6.95],[8.56,7.25],[8.42,7.25]],
    swing(8.56,5.0,8,.96),swing(8.56,6.93,-7,.96),swing(8.56,8.18,-7,.92),
    ...rails],
   things:[]},
  {rooms:[box(-9.2,-7,-7.7,-5.4),box(-7.6,-3.05,-7.5,-4.95),box(-4.95,-3.1,-5.1,-2.1),box(-7.45,7.45,-2.85,7.45),box(3.1,4.95,-5.1,-2.1),box(2.9,7.6,-7.2,-4.95),box(5.6,7.5,-9.2,-7)],
   lines:[
    [[-8,-7.7],[-7.9,-7.5],[-3.05,-7.5],[-3.05,-4.9],[-3.1,-4.9],[-3.1,-2.2],[3.1,-2.2],[3.1,-4.9],[2.9,-4.9],[2.9,-7.2],[5.6,-7.2],[5.6,-8]],
    [[-8,-5.38],[-7.2,-5.38],[-7.2,-4.92],[-5,-4.9],[-5,-2.85],[-7.45,-2.85],[-7.45,7.45],[7.45,7.45],[7.45,-2.85],[5,-2.85],[5,-4.9],[7.6,-4.9],[7.6,-7.15],[7.5,-7.15],[7.5,-8]],
    swing(-7.22,-7.68,8,1.1),swing(-7.22,-5.42,-8,1.1),swing(5.62,-7.30,-82,.92),swing(7.48,-7.30,-98,.92),
    ...belts,[[-2.65,2.5],[2.65,2.5]]],
   things:scanners.map(u=>({u,v:scanV,w:.225,d:.19,a:0}))}
]
const segments=lines=>lines.flatMap(l=>l.slice(1).map((q,i)=>{const p=l[i],x=q[0]-p[0],y=q[1]-p[1];return [p[0],p[1],x,y,x*x+y*y||1]}))
for(const p of plans)p.walls=segments(p.lines)
const near=(walls,u,v,r)=>{
  r*=r
  for(const [a,b,x,y,l]of walls){
    const t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/l)),p=u-a-t*x,q=v-b-t*y
    if(p*p+q*q<r)return true
  }
  return false
}
const inside=(poly,u,v)=>{
  if(poly.circle){const [a,b,r]=poly.circle;return (u-a)**2+(v-b)**2<r*r}
  let odd=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if(b>v!==d>v&&u<(c-a)*(v-b)/(d-b)+a)odd=!odd}
  return odd
}
const touches=({u,v,w,d,a},x,y,r)=>{
  const c=Math.cos(a*D),s=Math.sin(a*D),p=Math.abs((x-u)*c+(y-v)*s)-w,q=Math.abs((y-v)*c-(x-u)*s)-d
  return Math.hypot(Math.max(0,p),Math.max(0,q))<r
}
const body=.20
const tents=Object.values(paths).map(({west,east})=>({poly:[west[0],west[1],east[1],east[0]],walls:segments([west,east])}))
export function level(x,z,eye,ground){
  if(!(x>383&&x<438&&z>-206&&z<-150)||eye>4||eye<-1)return
  for(let i=0;i<3;i++){
    const f=wings[i],[u,v]=local(f,x,z),reach=Math.max(Math.abs(u),Math.abs(v))
    // 公式の配置図の西の入口と北側の出口。40cmの通行格子が庇の縁を壁と判定している。
    // 06OC95892Dの断面・外装の支柱と開き戸を避けた帯だけを、戸口と同じ実際の地面へつなぐ。
    if(i===0&&v> -11.11&&v< -9.10&&u> -6.885&&u< -6.12)return ground(x,z)
    if(i===2&&v> -13.32&&v< -9.10&&u>6.62&&u<7.18)return ground(x,z)
    if(reach>f.h+1.3)continue
    const p=plans[i]
    if(p.rooms.some(r=>inside(r,u,v))){
      if(near(p.walls,u,v,body)||p.things.some(o=>touches(o,u,v,body)))return false
      if(reach<=f.h)return F
      if(!tents.some(t=>inside(t.poly,x,z)))return tents.some(t=>near(t.walls,x,z,.22))?false:ground(x,z)
    }else if(reach<=f.h+body)return false
  }
  for(const t of tents){
    if(near(t.walls,x,z,.22))return false
    if(!inside(t.poly,x,z))continue
    if(t===tents[0])for(const q of tables){const [u,v]=local(q.frame,x,z);if(touches({u:q.u,v:q.v,w:.66,d:.33,a:0},u,v,body))return false}
    if(t===tents[0]){const [u,v]=local(tables[0].frame,x,z);if(touches({u:1.15,v:-.34,w:.24,d:.26,a:0},u,v,body))return false}
    return F
  }
  // 事務所棟と、その南の電話・体験機
  const [u,v]=local(office,x,z)
  if(u>-.2&&u<office.length+.2&&v>-14&&v<.24)return false
  if(Math.abs(u-phones.u)<1.35&&Math.abs(v-phones.v)<.42)return false
  if(Math.abs(u-station.u)<.72&&v>.2&&v<station.v+1.1)return false
  for(const o of obstacles)if((u-o.u)**2+(v-o.v)**2<o.r*o.r)return false
}

// ---- 外壁の開口 ----
const faceAt=(f,side,w,d)=>[[w,d],[d,-w],[-w,-d],[-d,w]][side]
// 既存の外壁は一面の四角。扉のある5面だけ、開口を抜いた面へ置き換える。
function facade(light){
  const xyz=[],nor=[],rgb=[],uv=[],ids=[]
  const sides=new Map()
  for(const [w,f,a,b,t=top]of doors){const key=w+'/'+f;if(!sides.has(key))sides.set(key,{w,f,holes:[]});sides.get(key).holes.push(f===2?[-b,-a,t]:f===1?[-b,-a,t]:[a,b,t])}
  for(const {w,f,holes}of sides.values()){
    const o=wings[w],n=[0,1,2,3].map(i=>[[0,1],[1,0],[0,-1],[-1,0]][i])[f]
    const N=[n[0]*o.c-n[1]*o.s,0,n[0]*o.s+n[1]*o.c]
    const rect=(p,q,y,Y)=>{
      if(q-p<.001)return
      const at=xyz.length/3
      for(const [s,h]of [[p,y],[q,y],[q,Y],[p,Y]]){const [x,z]=world(o,...faceAt(o,f,s,o.h));xyz.push(x,h,z);nor.push(...N);rgb.push(0xe2,0xe0,0xda);uv.push(0,0)}
      ids.push(at,at+1,at+2,at,at+2,at+3)
    }
    holes.sort((a,b)=>a[0]-b[0])
    let s=-o.h
    for(const [a,b,t]of holes){rect(s,a,0,o.H);rect(a,b,t,o.H);s=b}
    rect(s,o.h,0,o.H)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));g.setIndex(ids);g.computeBoundingSphere()
  const m=light.material(9,null,[1,1,1],true),before='if(any(isnan(result))'
  m.userData.tubes=true
  m.fragmentShader=m.fragmentShader.replace(before,'result+=power*base*vec3(.162,.147,.131);\n'+before)
  const mesh=new T.Mesh(g,m);mesh.name='NTTパビリオン 扉を開いた外壁'
  return mesh
}
// 元の外壁のうち、置き換える面の三角形だけを畳む。戻す時は元の番号を書き戻す。
function openWalls(primary){
  const g=primary.geometry,p=g.attributes.position,I=g.index,saved=[]
  if(!I?.array?.length||!p.array?.length)return null
  const wanted=[...new Set(doors.map(([w,f])=>w+'/'+f))].map(k=>k.split('/').map(Number))
  for(let i=0;i<I.count;i+=3){
    const v=[I.getX(i),I.getX(i+1),I.getX(i+2)]
    for(const [w,f]of wanted){
      const o=wings[w],n=[[0,1],[1,0],[0,-1],[-1,0]][f]
      if(!v.every(j=>{const y=p.getY(j);if(Math.abs(y)>.003&&Math.abs(y-o.H)>.003)return false;const [a,b]=local(o,p.getX(j),p.getZ(j));return Math.abs(a*n[0]+b*n[1]-o.h)<.003&&Math.abs(Math.abs(a*n[1]-b*n[0])-o.h)<.003}))continue
      saved.push([i,...v]);break
    }
  }
  if(saved.length!==2*wanted.length)return null
  const write=open=>{for(const [i,a,b,c]of saved){I.setX(i,a);I.setX(i+1,open?a:b);I.setX(i+2,open?a:c)}I.needsUpdate=true}
  write(true)
  return ()=>write(false)
}

// ---- 取付 ----
export function installHall({meshes,light,renderer,mobile,terrainMap}){
  const {own,solid,clear}=materials(light),added=[]
  const solids=new Map(),clears=new Map()
  // 区画ごとに別の頂点列へ分け、見えない棟を描画から外す。
  const split=(map)=>{
    let now=null
    const route={}
    const pick=z=>{if(!map.has(z))map.set(z,kit());return map.get(z)}
    for(const name of ['quad','box','plate','tube','bar','lathe','disc','rounded','print','turned'])route[name]=(...a)=>now[name](...a)
    route.within=(f,z,run,up)=>{const old=now;now=pick(z);now.within(f,z,run,up);now=old}
    return route
  }
  build(split(solids),split(clears))
  const titles=['','ZONE1 通信の歴史','ZONE2 空間伝送','ZONE3 もうひとりの自分','棟間の幕屋','伝話の広場と事務所棟']
  for(const [z,k]of solids)added.push(k.mesh(solid,'NTTパビリオン '+titles[z]))
  for(const [z,k]of clears)if(k.count)added.push(k.mesh(clear,'NTTパビリオン '+titles[z]+' 透明板'))
  const front=facade(light);front.visible=false
  meshes.push(...added,front)
  const ground=(x,z)=>terrainMap.ground(x,z)
  let restore=null,looked=false,sheet=null,gone=false
  const size=new T.Vector2(),target=new T.Vector3()
  const parts=[1,2,3].map(z=>({z,list:shows[z],total:shows[z].reduce((s,r)=>s+r[1],0),from:null,seen:-99,
    stage:own['stage'+'ABC'[z-1]].value,glow:own['glow'+'ABC'[z-1]].value,f:wings[z-1]}))
  let last=null
  function update(camera,seconds){
    if(gone)return
    if(!looked&&front.parent){
      let root=front
      while(root.parent)root=root.parent
      const primary=root.getObjectByName('NTTパビリオン　3棟と幕')?.getObjectByName('白い外壁、テンション架構と地際灯')
      looked=true
      restore=primary&&openWalls(primary)
      front.visible=!!restore
    }
    const p=camera.position
    if(Math.hypot(p.x-409,p.z+177)>70||p.y>60)return
    if(!sheet){
      sheet=new T.CanvasTexture(printSheet(mobile?.5:1))
      sheet.generateMipmaps=true;sheet.minFilter=T.LinearMipmapLinearFilter;sheet.anisotropy=mobile?4:8
      own.printE03.value=sheet
    }
    if(renderer.getDrawingBufferSize)renderer.getDrawingBufferSize(size)
    else size.set(renderer.domElement.width,renderer.domElement.height)
    own.pxAngle.value=2*Math.tan(camera.fov*D/2)/Math.max(1,size.y)
    const still=seconds===last,step=last===null?0:Math.min(.2,Math.max(0,seconds-last));last=seconds
    for(const o of parts){
      const [u,v]=local(o.f,p.x,p.z),here=Math.max(Math.abs(u),Math.abs(v))<o.f.h+.2&&p.y<6
      // 入室で最初から始まり、館内にいる間は繰り返す。離れて12秒たつと次の来場に備える。
      if(here){if(o.from===null||seconds-o.seen>12||seconds<o.from)o.from=seconds;o.seen=seconds}
      // 時刻を止めた静止撮影では、その秒に当たる場面を明るいまま出す。
      if(still&&here)o.from=seconds-seconds%o.total
      let t=o.from===null?0:Math.max(0,seconds-o.from)%o.total,k=0
      while(k<o.list.length-1&&t>=o.list[k][1])t-=o.list[k++][1]
      const [id,length,glow,lit]=o.list[k],fade=o.from===null||still?1:Math.min(1,.12+t/.8,.12+(length-t)/.6)
      o.stage.set(id,t,fade)
      target.set(...glow).multiplyScalar(.35+.65*fade)
      const pulse=o.z===2&&id===5?.82+.18*Math.sin(seconds*6.8)*Math.sin(seconds*.9):1
      target.multiplyScalar(pulse)
      const rate=step?1-Math.exp(-step*5):1
      o.glow.lerp(target,rate)
      if(o.z===2)own.lines.value+=(lit-own.lines.value)*rate
    }
  }
  return {
    floor:(x,z,eye)=>level(x,z,eye,ground),
    update,
    dispose(){
      gone=true
      restore?.();restore=null
      own.printE03.value=null;sheet?.dispose();sheet=null
    }
  }
}
