// 共通の手本「竹のような背の高い株」。細い稈が立ち、上の4分の3に細い葉の房が付いて、向こうが透ける。葉姿と本数は描画近似。
// 根拠: 公式VRのリング上 807・808 から見える迎賓館の列。塀（約2.2m）の上へ3m余り、西の壁では軒より上まで出る黄緑の株。種類は未確認。
import * as T from './lib/three.module.min.js'
import {hedges} from './ext-j-southeast.js'
import {scrubFar} from './ext-west-scrub.js'
import {shrubTuft} from './ext-common-s-shrub.js'
// 写真で竹が見える範囲だけ [hedges の番号, 始まり, 終わり]（列に沿った割合）。
export const groves=[[0,0,1],[1,0,1],[2,0,.18],[2,.3,.63]]
// 空中写真で緑だが、姿の分かる写真が無い範囲。低木を植え、背の高い株は足さない。
export const lows=[[2,.18,.3],[2,.63,1],[3,0,1]]
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
// 半径1、高さ1。約360面。far=true は約150面で、葉を減らして1枚を大きくし、横からも見えるように立てる。
export function bambooTuft(far=false){
  const rand=random(90217),pos=[],color=[],uv=[],normal=[],index=[]
  const put=(p,n,c,u,v)=>{pos.push(...p);normal.push(...n);color.push(...c);uv.push(u,v);return pos.length/3-1}
  for(let i=0;i<6;i++){
    const a=i*2.399963+rand(),r=.55*Math.sqrt((i+.4)/6),h=.74+.26*rand(),la=rand()*6.283,lean=.10+.30*rand()
    const at=t=>[r*Math.cos(a)+lean*t*t*Math.cos(la),h*t,r*Math.sin(a)+lean*t*t*Math.sin(la)]
    const w=.022,g=[.36,.40,.17],n=[Math.sin(la),.2,-Math.cos(la)],k=[]
    for(const t of [0,.55,1]){const p=at(t),e=w*(1-.75*t);k.push(put([p[0]-n[0]*e,p[1],p[2]-n[2]*e],n,g,0,-1),put([p[0]+n[0]*e,p[1],p[2]+n[2]*e],n,g,0,-1))}
    if(far)index.push(k[0],k[1],k[4]);else index.push(k[0],k[1],k[3],k[0],k[3],k[2],k[2],k[3],k[5],k[2],k[5],k[4])
    const N=far?12:28,up=far?.036:.012
    for(let j=0;j<N;j++){
      const t=.26+.74*(j+rand())/N,p=at(t),b=rand()*6.283,l=(.27+.25*rand())*(1.15-.55*t)*(far?1.3:1),v=(.72+.32*rand())*(.78+.26*t),x=Math.cos(b),z=Math.sin(b)
      const c=[.54*v,.59*v,.27*v],m=[x*.35,.86,z*.35],y=h*(.03-.10*rand()),q=.17*l
      const o=put(p,m,c,0,0),L=put([p[0]+x*l*.45-z*q,p[1]+y*.2+up,p[2]+z*l*.45+x*q],m,c,-1,.45),R=put([p[0]+x*l*.45+z*q,p[1]+y*.2-up,p[2]+z*l*.45-x*q],m,c,1,.45),e=put([p[0]+x*l,p[1]+y,p[2]+z*l],m,c,0,1)
      index.push(o,L,e,o,e,R)
    }
  }
  let top=0,wide=0
  for(let i=0;i<pos.length;i+=3){top=Math.max(top,pos[i+1]);wide=Math.max(wide,Math.hypot(pos[i],pos[i+2]))}
  for(let i=0;i<pos.length;i+=3){pos[i]/=wide;pos[i+2]/=wide;pos[i+1]/=top}
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2],['normal',normal,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index)
  return g
}
// x, y, z, 幅, 高さ, 向き, 明るさ
function along(spans,step,make){
  const rand=random(55117),rows=[]
  for(const [id,from,to] of spans){
    const [q,w,tall]=hedges[id],total=q.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-q[i][0],b[1]-q[i][1]),0)
    for(let i=1,done=0;i<q.length;i++){
      const [a,b]=[q[i-1],q[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l
      const s0=Math.max(0,from*total-done),s1=Math.min(l,to*total-done),n=Math.round((s1-s0)/step)
      for(let j=0;j<n;j++)for(const side of [-1,1]){
        const s=s0+(j+.5+(rand()-.5)*.7)/n*(s1-s0),o=side*w*(.12+.16*rand())
        rows.push(a[0]+ux*s-uz*o,0,a[1]+uz*s+ux*o,...make(rand,tall),rand()*6.2831853,.86+.26*rand())
      }
      done+=l
    }
  }
  return rows
}
export const bambooRows=()=>along(groves,.5,rand=>[.55+.2*rand(),5+1.1*rand()])
export const lowRows=()=>along(lows,.75,(rand,tall)=>[.58+.16*rand(),tall*(.82+.26*rand())])
// 離れるほど粗い形に替える。[距離m, 形] を近い順に並べ、最後より遠くは描かない。
export function bamboo(scene,material,skyView,mobile){
  const steps=[[[mobile?120:200,bambooTuft()],[mobile?220:330,bambooTuft(true)]],[[mobile?0:40,shrubTuft(1)],[mobile?80:130,shrubTuft(0)]]].map((list,i)=>[...list.filter(q=>q[0]),[i?260:450,scrubFar(list.at(-1)[1],1)]].map(([d,g])=>[d,skyView(g)])),all=[]
  const m4=new T.Matrix4(),tint=new T.Color()
  for(const [name,step,rows] of [['迎賓館の竹',steps[0],bambooRows()],['迎賓館の低木',steps[1],lowRows()]]){
    const m=new T.InstancedMesh(step[0][1],material,rows.length/7)
    m.name=name
    for(let k=0,i=0;k<rows.length;k+=7,i++){
      const w=rows[k+3],c=w*Math.cos(rows[k+5]),d=w*Math.sin(rows[k+5]),v=rows[k+6]
      m4.set(c,0,-d,rows[k],0,rows[k+4],0,rows[k+1],d,0,c,rows[k+2],0,0,0,1)
      m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v,v,v))
    }
    m.computeBoundingSphere();m.matrixAutoUpdate=false
    scene.add(m)
    all.push({m,step,c:m.boundingSphere.center,r:m.boundingSphere.radius})
  }
  return p=>{
    for(const {m,step,c,r} of all){
      const d=Math.max(0,Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z)-r),q=step.find(s=>d<s[0])
      m.visible=!!q
      if(q&&m.geometry!==q[1])m.geometry=q[1]
    }
  }
}
