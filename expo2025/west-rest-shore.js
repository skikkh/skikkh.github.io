// 団体休憩所 西の海側の縁。低木の植え込み、手前の草、黒い網の柵。
// 形はVR Kaze-07・39と来場者写真から。樹種と一株ごとの位置は特定できていないため、密度・高さ・色の幅だけを合わせる。
// 海側の舗装・車道・護岸は別の担当なので扱わない。
import * as T from './lib/three.module.min.js'
import {serviceKit,frame} from './service-kit.js'
import {roofs,hedge,figure} from './west-rest-plan.js'
import {seaHedge} from './ext-sea-hedge.js'
const {sin,cos,PI,atan2,floor}=Math
const random=seed=>()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
const leafy=[0x46692b,0x557a30,0x385626,0x648637,0x6f8c3a],autumn=[0x87883a,0x8c7a3a]

// 葉の群れ。枝の先に小さな葉を付ける。葉は二枚の三角形で、中央を少し持ち上げる。
function shrub(s,seed,leaves){
  const r=random(seed),P=(x,y,z)=>[x,y,z]
  for(let i=0;i<6;i++){const a=i*PI/3+r(),h=.38+r()*.3;s.tube([[0,0,0],[cos(a)*.08,h*.5,sin(a)*.08],[cos(a)*.2,h,sin(a)*.2]],.006,0x5a4a35,3)}
  for(let i=0;i<leaves;i++){
    const a=r()*2*PI,y=.07+r()*.66,w=.34*(1-.5*y)*(.35+.65*r()),x=cos(a)*w,z=sin(a)*w,b=a+(r()-.5)*1.9,l=.055+r()*.045,k=.02+r()*.014,up=.012+r()*.05
    const c=cos(b),d=sin(b),hex=r()<.035?autumn[floor(r()*2)]:leafy[floor(r()*5)]
    s.quad(P(x,y,z),P(x+c*l*.5-d*k,y+up,z+d*l*.5+c*k),P(x+c*l,y+up*.6,z+d*l),P(x+c*l*.5+d*k,y+up,z+d*l*.5-c*k),hex)
  }
}
function tuft(s,seed){
  const r=random(seed)
  for(let i=0;i<34;i++){
    const x=(r()-.5)*.62,z=(r()-.5)*.36,h=.05+r()*.11,a=r()*2*PI,w=.006+r()*.005,b=(r()-.5)*.08
    s.quad([x-cos(a)*w,0,z-sin(a)*w],[x+cos(a)*w,0,z+sin(a)*w],[x+b,h,z+b*.5],[x+b,h,z+b*.5],[0x6f8d38,0x7f9a42,0x5c7a30][i%3])
  }
}
export function westRestShore(name){
  return (meshes,light,mobile)=>{
    const {at}=roofs[name],title='団体休憩所 西'+name+' 海側'
    if(meshes.some(m=>m.name.startsWith(title)))return
    const {to,near,far,fence,top}=hedge,from=name==='A'?-56.5:hedge.from
    const b=serviceKit(meshes,light,title,frame(...at),{kind:9,mobile}),s=b.skin
    // 網の柵。2.05mごとの柱、上下の胴縁、細い縦線。
    const n=Math.round((to-from)/2.04),step=(to-from)/n
    for(let i=0;i<=n;i++){const u=from+step*i;s.box(u-.028,u+.028,0,top+.045,fence-.028,fence+.028,0x202226,{back:true,bottom:false})}
    for(const y of [.03,.27,.5,top])s.box(from,to,y-.006,y+.006,fence-.006,fence+.006,0x202226,{back:true})
    const wires=mobile?.16:.08
    for(let u=from+.04;u<to;u+=wires)s.panel(u-.0028,u+.0028,0,top,fence,0x25272b)
    // 植え込みの土。周囲の舗装と重ねて光らないよう6mmだけ上に置く。
    s.slab(from,to,.006,fence+.03,near+.2,0x4c4a35)
    b.done()
    const place=(label,list,build)=>{
      const parts=[],k=serviceKit(parts,light,label,frame(0,0,1,0),{kind:9});build(k.skin);k.done()
      const q=new T.Matrix4(),e=new T.Euler(),p=new T.Vector3(),o=new T.Quaternion(),z=new T.Vector3(),tone=new T.Color()
      for(const part of parts){
        const m=new T.InstancedMesh(part.geometry,part.material,list.length)
        list.forEach(([u,v,a,f,h,c],i)=>{m.setMatrixAt(i,q.compose(p.set(u,0,v),o.setFromEuler(e.set(0,a,0)),z.set(f,h,f)));m.setColorAt(i,tone.setRGB(c,c,c*.95))})
        m.position.set(at[0],0,at[1]);m.rotation.y=atan2(-at[3],at[2]);m.name=label;m.computeBoundingSphere()
        part.geometry.addEventListener('dispose',()=>m.dispose());meshes.push(m)
      }
    }
    const r=random({A:811,B:1973,C:3301}[name]),kinds=[[],[],[]],grass=[]
    // 像の囲いの中には植えない。
    const clear=(u,v)=>name!=='B'||u<figure.pen[0]-.2||u>figure.pen[1]+.2||v<figure.pen[2]-.1
    for(let u=from+.2;u<to;u+=.33+r()*.15){
      const high=.78+.3*sin(u*.41)+.34*r()
      const v=near-.28-r()*(near-far-.5),k=floor(r()*3);if(!clear(u,v))continue
      kinds[k].push([u,v,r()*6.28,.82+r()*.5,Math.max(.55,Math.min(1.3,high)),.78+r()*.3])
    }
    for(let u=from+.1;u<to;u+=.3+r()*.12)if(clear(u,near))grass.push([u,near+.08+r()*.12,r()*.8-.4,.9+r()*.5,.8+r()*.7,.82+r()*.3])
    seaHedge(meshes,light,title,at,kinds.flat(),mobile)
    place(title+' 草',grass,k=>tuft(k,331))
  }
}
