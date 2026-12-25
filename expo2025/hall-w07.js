// W07 GUNDAM NEXT FUTURE PAVILION。正面ガラスの戸口から入り、庇下の退出口まで一方向に抜ける。
// 館内の部材、棟の出口の開口、通行できる床を、この館の範囲だけで扱う。
import {local,front,along,lettering} from './hall-w07-kit.js'
import {rooms,doors,lifts,partitions,rows,escapes,deck,slope,screen,F,D,C} from './hall-w07-rooms.js'

const {abs,max,min,hypot}=Math
const clamp=t=>max(0,min(1,t))
const outline=[[-12.31,23.16],[0,0],[42.87,0],[42.87,4.03],[72.8,4.03],[72.8,23.16]]
const exitDoor=[52.45,54.15],entryPane=[1.03,2.98]
function within(u,v,poly){
  let inside=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))inside=!inside
  }
  return inside
}
function close(u,v,[[a,b],[c,d]],r){
  const x=c-a,y=d-b,t=clamp(((u-a)*x+(v-b)*y)/(x*x+y*y))
  return hypot(u-a-t*x,v-b-t*y)<r
}
// 八角の面までの距離。面の向きは長辺と平行・直交・45度。
const octagon=(u,v)=>max(abs(u),abs(v),(abs(u)+abs(v))*Math.SQRT1_2)

export function level(u,v,ground=0){
  const [s,t]=along(u,v)
  if(s>entryPane[0]+.24&&s<entryPane[1]-.24&&t>-.75&&t<=.62)return ground+(F-ground)*clamp((t+.7)/.6)
  if(u>43.14&&u<54.9&&v>-1.2&&v<3.76)return ground
  if(u>exitDoor[0]+.28&&u<exitDoor[1]-.28&&v>=3.76&&v<4.8)return ground+(F-ground)*clamp((v-3.76)/.4)
  if(u>screen[0]-.26&&u<screen[1]+.4&&abs(v-screen[2])<=.3||u>=54.9&&u<55.5&&v>-1.8&&v<4.03)return false
  if(!within(u,v,outline))return
  if(t>.6&&t<4.93&&s>.45&&s<18.3)return u<2.35||v>3.05?F:false
  if(s>16.58&&s<17.62&&t>=4.93&&t<6.1)return F
  if(u<24){
    for(const [a,b]of lifts){
      const x=u-a,y=v-b
      if(abs(x)>3.7||abs(y)>3.4)continue
      if(octagon(x,y)<2.2||abs(y)<.41&&abs(x)<3.7)return F
      if(octagon(x,y)<2.99||x>2.6&&abs(y)<.95)return false
    }
    if(t<6.02||v<.72||v>22.44||u>23.92&&!doors.some(d=>abs(v-d)<.5))return false
    if(partitions.some(p=>close(u,v,p,.3)))return false
    return hypot(s-5.2,t-5.9)<.42?false:F
  }
  if(u<24.72)return doors.some(d=>abs(v-d)<.5)?F:false
  if(u<41.26)return abs(v-C)<6.42?F:false
  if(u<42.46)return doors.some(d=>abs(v-d)<.44)?deck(u):false
  if(u<51.74)return v>6.92&&v<9.09||v>12.91&&v<14.09||v>17.91&&v<20.08?deck(u):false
  if(v>6.95){
    if(u<52.92)return doors.some(d=>abs(v-d)<.46)?D:false
    if(u<65.55&&v>7.3&&v<19.7){
      for(const r of rows)if(abs(u-r)<.24&&abs(v-C)>.98&&abs(v-C)<5.2)return false
      return D
    }
  }
  if(v>=5.95&&v<=7.3)return escapes.some(e=>abs(u-e)<.33)?D:false
  if(u>52.62&&u<64.7&&v>=4.8&&v<5.95)return slope(u)
  return false
}

// 棟の外壁のうち、退出口の矩形だけを抜く。面番号を保ち、分割した面は末尾へ足す。
export function openWall(mesh,[a,b],top){
  const g=mesh.geometry,p=g.attributes.position,index=g.index
  if(!p||!index)return 0
  const added=[],faces=[]
  for(let i=0;i<index.count;i+=3){
    const ids=[0,1,2].map(k=>index.getX(i+k)),q=ids.map(k=>{const [u,v]=local(p.getX(k),p.getZ(k));return [u,p.getY(k),v]})
    if(q.some(([,,v])=>abs(v-4.026)>.09))continue
    const U=q.map(r=>r[0]),Y=q.map(r=>r[1])
    if(max(...U)<=a||min(...U)>=b||min(...Y)>=top||max(...Y)-min(...Y)<.01)continue
    if(ids[0]===ids[1]||ids[1]===ids[2])continue
    faces.push([i,ids,q])
  }
  const cut=(poly,axis,at,side)=>{
    const out=[]
    poly.forEach((m,i)=>{
      const n=poly[(i+1)%poly.length],x=(m[axis]-at)*side,y=(n[axis]-at)*side
      if(x>=0)out.push(m)
      if(x>=0!==y>=0){const t=x/(x-y);out.push(m.map((v,k)=>v+(n[k]-v)*t))}
    })
    return out
  }
  for(const [i,ids,q]of faces){
    const whole=q.map(([u,y],k)=>[u,y,+(k===0),+(k===1),+(k===2)])
    const middle=cut(cut(whole,0,a,1),0,b,-1)
    for(const piece of [cut(whole,0,a,-1),cut(whole,0,b,1),cut(middle,1,top,1)])
      for(let k=2;k<piece.length;k++)added.push([ids,[piece[0],piece[k-1],piece[k]]])
    index.setX(i+1,index.getX(i));index.setX(i+2,index.getX(i))
  }
  if(!faces.length)return 0
  const old=p.count,total=old+added.length*3
  for(const [key,attribute]of Object.entries(g.attributes)){
    const {itemSize:n,array,normalized}=attribute
    if(attribute.isInterleavedBufferAttribute||array.length!==old*n)throw Error('W07 出口の頂点形式 '+key)
    const next=new array.constructor(total*n),whole=!(array instanceof Float32Array)
    next.set(array)
    let at=old*n
    for(const [ids,tri]of added)for(const w of tri)for(let k=0;k<n;k++){
      next[at++]=whole?array[ids[0]*n+k]:w[2]*array[ids[0]*n+k]+w[3]*array[ids[1]*n+k]+w[4]*array[ids[2]*n+k]
    }
    const fresh=new attribute.constructor(next,n,normalized)
    fresh.name=attribute.name;g.setAttribute(key,fresh)
  }
  const list=total>65535?new Uint32Array(index.count+added.length*3):new Uint16Array(index.count+added.length*3)
  list.set(index.array)
  for(let k=0;k<added.length*3;k++)list[index.count+k]=old+k
  g.setIndex(new index.constructor(list,1))
  return faces.length
}

// 正面ガラスの内側にある仮の発光板と、戸口のガラス2枚だけを館内の表示中に外す。解放時に元へ戻す。
function threshold(){
  const saved=[]
  let done=false,tries=0
  function hidden(u,y,v){
    if(y<.1||y>3.72)return false
    if(abs(v-3.498)<.12&&u>-1.95&&u<4.5)return true
    const [s,t]=along(u,v)
    return y<3.56&&abs(t)<.21&&s>1.2&&s<2.8
  }
  return {
    open(scene){
      if(done||!scene||tries>600)return
      tries++
      const kit=scene.children.find(o=>o.name==='庇と入口　W07')
      if(!kit)return
      done=true
      for(const m of kit.children){
        if(!m.isInstancedMesh||!m.instanceMatrix?.array?.length)continue
        const a=m.instanceMatrix.array
        for(let i=0;i<m.count;i++){
          const j=i*16
          if(!hidden(33.965-a[j+14],a[j+13],13.902-a[j+12]))continue
          saved.push([m,j,a.slice(j,j+12)]);a.fill(0,j,j+12);m.instanceMatrix.needsUpdate=true
        }
      }
    },
    restore(){
      for(const [m,j,values]of saved.splice(0))if(m.instanceMatrix?.array){m.instanceMatrix.array.set(values,j);m.instanceMatrix.needsUpdate=true}
      done=true
    },
    get count(){return saved.length}
  }
}

const views={
  outside:['entry','porch','arrival'],entry:['entry','lobby','cabins','porch'],lobby:['entry','lobby','cabins','terminal'],
  link:['lobby','cabins','terminal','passage','pod'],terminal:['lobby','cabins','terminal','passage','pod'],
  passage:['lobby','terminal','passage','pod'],pod:['terminal','passage','pod','arrival'],arrival:['pod','arrival','porch']
}
export function place(u,v,y){
  if(y>9.7||!within(u,v,outline))return 'outside'
  const [,t]=along(u,v)
  if(t<5.5&&u<8)return 'entry'
  if(u<24.3)return u>16.5?'link':'lobby'
  if(u<41.8)return 'terminal'
  if(u<52.3&&v>6)return 'passage'
  return v>6.9?'pod':'arrival'
}

export function installHall({meshes,light,terrainMap}){
  const shell=meshes.find(m=>m.userData.label==='3-34-0'),plain=meshes.find(m=>m.userData.group===34&&m!==shell)
  if(!shell)throw Error('W07 の棟がありません')
  for(const m of [shell,plain])if(m)openWall(m,exitDoor,2.6)
  const art=lettering(),parts=rooms(shell,light,art),gate=threshold()
  let shown=''
  function update(camera){
    const p=camera.position
    if(hypot(p.x+320,p.z+254)>150){
      if(shown!=='far'){shown='far';for(const m of Object.values(parts))m.visible=false}
      return
    }
    gate.open(shell.parent)
    const [u,v]=local(p.x,p.z),now=place(u,v,p.y)
    if(now===shown)return
    shown=now
    for(const [key,m]of Object.entries(parts))m.visible=views[now].includes(key)
  }
  return {
    floor(x,z,eye){
      if(x<-362||x>-284||z<-296||z>-212||eye>3.4||eye<.6)return
      const [u,v]=local(x,z)
      return level(u,v,terrainMap?.ground?.(x,z)||0)
    },
    update,
    dispose(){gate.restore();art.release()}
  }
}
export {front}
