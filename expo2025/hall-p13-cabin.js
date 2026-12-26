// P13 光の広場の体験型イベントブース①②の室内と、既設外装の戸口の開閉。
// 室内は 5.6×2.4m（内寸）。会期中の什器は写真が無く、図面にある空調1台・室内灯・床だけを置く。
import * as T from './lib/three.module.min.js'
import {CABINS,CABIN,FL,ENTRY,FACE,HALF,toHall} from './hall-p13-plan.js'
import {METAL,LAMP,GLOSS} from './hall-p13-kit.js'
import {ALUMI,WHITE} from './hall-p13-room.js'
const sides=[-1,1],{half,depth,floor,top,open}=CABIN,SHIFT=.93
// 白い内張りに室内灯が回る明るさ。日中の外光はガラス越しに材質側で足す。
const room=(p,n)=>{const v=.50+.16*n.y+.05*Math.abs(n.z);return [v*.94,v*.97,v,v]}
export function cabins(k){
  const {quad,box,rod,lit,mobile}=k
  for(const c of CABINS){
    const turn=Math.atan2(c.f[0],c.f[1])
    // 局所座標は x=a（正面へ向かって右手）、y=舗装からの高さ、z=b（正面側）。
    k.at(c.u,-FL,c.s,turn,()=>lit(room,()=>{
      const r=.46,n=mobile?4:8,path=[]
      // 正面から見える角丸の断面を奥へ引き延ばした内張り。
      for(let i=0;i<=n;i++){const t=Math.PI/2*i/n;path.push([half-r+r*Math.cos(t),top-r+r*Math.sin(t),Math.cos(t),Math.sin(t)])}
      const ring=[[half,floor,1,0],...path,...path.map(([a,b,x,y])=>[-a,b,-x,y]).reverse(),[-half,floor,-1,0]]
      for(let i=1;i<ring.length;i++){const [a,b,x,y]=ring[i-1],[e,f,z,w]=ring[i];quad([.80,.80,.785],[[a,b,-depth],[a,b,depth],[e,f,depth],[e,f,-depth]],{n:[-(x+z),-(y+w),0],ny:1,nx:3})}
      quad([.77,.77,.755],[[-half,floor,-depth+.002],[half,floor,-depth+.002],[half,top,-depth+.002],[-half,top,-depth+.002]],{n:[0,0,1],nx:6,ny:3})
      for(let i=-2;i<=2;i++)box([.60,.605,.60],i*.93,(floor+top)/2,-depth+.012,.03,top-floor,.02,{skip:[2,3,4]})
      quad([.44,.445,.45],[[-half,floor,-depth],[half,floor,-depth],[half,floor,depth+.13],[-half,floor,depth+.13]],{n:[0,1,0],nx:6,ny:3,kind:GLOSS})
      // 四隅の柱と柱脚。
      for(const a of [-2.33,2.33])for(const b of [-1,1]){box(ALUMI,a,(floor+top)/2,b*1.06,.09,top-floor,.09,{kind:METAL,skip:[2,3]});box(ALUMI,a,floor+.008,b*1.02,.28,.016,.28,{kind:METAL,skip:[2]})}
      // 天井の線状灯と、壁掛けの空調（8畳用1台）。
      for(const a of [-1.25,1.25]){box(WHITE,a,top-.035,0,1.24,.05,.09,{skip:[3]});lit([2.5,2.5,2.4,2.6],()=>box(WHITE,a,top-.064,0,1.2,.01,.06,{kind:LAMP,skip:[3]}))}
      box(WHITE,-half+.13,2.45,-.28,.22,.29,.80);box([.55,.555,.56],-half+.235,2.35,-.28,.02,.035,.70)
      // 正面の床際。既設の2本の下桟は戸口を横切るので、両脇だけを残して引き直す。
      for(const d of sides){
        const a0=open+.06,a1=2.63
        for(const y of [.611,.693])box([.61,.66,.70],d*(a0+a1)/2,y,1.386,a1-a0,.033,.081,{kind:METAL})
        // 引き戸の框。二枚とも脇のガラスの内側へ引いた位置。
        const m=d*(.816+SHIFT)
        for(const e of [-.76,.76])box(ALUMI,m+e,1.80,1.262,.045,2.40,.04,{kind:METAL})
        for(const y of [.63,2.98])box(ALUMI,m,y,1.262,1.52,.05,.04,{kind:METAL})
        box([.16,.17,.18],m-d*.70,1.50,1.292,.035,.46,.03,{kind:METAL})
        rod(ALUMI,[d*2.6,.62,1.33],[d*2.6,2.95,1.33],.022,{n:4})
      }
      box(ALUMI,0,floor+.012,1.30,2*open+.1,.024,.16,{kind:METAL})
    }))
    k.into('glass')
    k.at(c.u,-FL,c.s,turn,()=>lit([.6,.6,.6,.6],()=>{
      for(const d of sides){
        const m=d*(.816+SHIFT)
        quad([.80,.90,.88],[[m-.74,.655,1.262],[m+.74,.655,1.262],[m+.74,2.955,1.262],[m-.74,2.955,1.262]],{n:[0,0,1]})
        quad([.80,.90,.88],[[d*1.62,.62,1.326],[d*2.59,.62,1.326],[d*2.59,2.95,1.326],[d*1.62,2.95,1.326]],{n:[0,0,1]})
      }
    }))
    k.into('shell')
  }
}

// 既設の不透明な詰め物・ガラス板だけを、館内が見えている間外す。枠、庇、手摺、斜路、段は残す。
const MARK=[['box',0,1.533,0,5.296,3.066,2.622,'back'],['box',0,1.592,0,5.346,3.183,2.622,'back'],
  ...sides.flatMap(d=>[[0,d*.816,1.811,1.347,1.564,2.423,.069],[0,d*.025,1.794,1.403,.044,2.427,.069],[0,d*.111,1.507,1.408,.036,.457,.057],
    [0,d*2.116,1.578,1.326,.993,2.963,.023],[0,d*2.116,1.642,1.326,.993,3.091,.023],[0,d*1.053,1.593,1.389,.035,1.784,.016],[0,d*1.082,1.593,1.391,.023,1.784,.023]]),
  [0,0,.611,1.386,5.264,.033,.081],[0,0,.693,1.386,5.264,.033,.081]]
export function cabinDoors(){
  let saved=null
  const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),none=new T.Matrix4().makeScale(0,0,0)
  function open(scene){
    if(saved)return
    const g=scene?.children.find(o=>o.name==='庇と入口　P13')
    if(!g)return
    saved=[]
    // 既設の束の座標は、棟の角を原点とする (u,y,v)。v=s-11.235。
    for(const mesh of g.children){
      if(!mesh.isInstancedMesh)continue
      let changed=false
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m);m.decompose(p,q,s)
        for(const c of CABINS){
          const x=p.x-c.u,z=p.z+HALF-c.s,a=c.f[1]*x-c.f[0]*z,b=c.f[0]*x+c.f[1]*z
          if(Math.abs(a)>3||Math.abs(b)>1.6)continue
          const hit=MARK.find(k=>Math.abs(a-k[1])<.004&&Math.abs(p.y-k[2])<.004&&Math.abs(b-k[3])<.004&&Math.abs(s.x-k[4])<.004&&Math.abs(s.y-k[5])<.004&&Math.abs(s.z-k[6])<.004)
          if(!hit)continue
          saved.push([mesh,i,m.clone()]);changed=true
          if(hit[7]){
            // 詰め物は同じ材質のまま背面の壁まで薄くする。
            const d=-1.286;p.set(c.u+c.f[0]*d,p.y,c.s-HALF+c.f[1]*d);s.z=.05
            mesh.setMatrixAt(i,m.compose(p,q,s))
          }else mesh.setMatrixAt(i,none)
        }
      }
      if(changed)mesh.instanceMatrix.needsUpdate=true
    }
  }
  function close(){
    if(!saved)return
    for(const [mesh,i,old] of saved){mesh.setMatrixAt(i,old);mesh.instanceMatrix.needsUpdate=true}
    saved=null
  }
  return {open,close,get count(){return saved?.length??0}}
}

// 外殻3-47-0のうち、入口①②の扉だけでできた4枚の三角形を畳む。壁・庇・看板・隣館の面には触れない。
export function openEntries(meshes){
  const base=meshes.find(m=>m.userData.label==='3-47-0'),p=base?.geometry.attributes.position,index=base?.geometry.index
  if(!p||!index)return false
  const I=index.array,found=ENTRY.map(()=>[])
  for(let i=0;i<I.length;i+=3){
    if(I[i]===I[i+1])continue
    const x=p.getX(I[i]),z=p.getZ(I[i])
    if(x<218||x>240||z<0||z>28)continue
    const v=[0,1,2].map(j=>{const n=I[i+j];return [...toHall(p.getX(n),p.getZ(n)),p.getY(n)]})
    if(v.some(q=>Math.abs(q[0]-FACE)>.02))continue
    ENTRY.forEach(([a,b,top],j)=>{if(v.every(q=>q[1]>a-.02&&q[1]<b+.02&&q[2]<top+.02))found[j].push(i)})
  }
  // 扉は一か所につき三角形2枚。数が違えば外殻の版が変わっているので何もしない。
  if(found.some(l=>l.length!==2))return false
  for(const i of found.flat())I[i+1]=I[i+2]=I[i]
  index.needsUpdate=true
  return true
}
