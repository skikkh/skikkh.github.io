// S02 チリ館。集成材の九架構、手織りのマクン、三面の投影、展示ケースを受付から出口まで歩ける形で組む。
// 根拠は調査/返却/照合.tsv。上映は色面・水・湖・天文の独自の静止画で、人物写真と音は再現しない。
import {pen} from './outline-pen.js'
import inkLetters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {world,room,pv,hall,doors,lintel,ground,deck,slab,ramps,surface,lowerBays,showcase,tablet,monitor,bleacher,cart,totem,strips,hallFloor} from './hall-s02-plan.js'
import {materials} from './hall-s02-shade.js'

const pine=[.79,.585,.35],plank=[.81,.56,.355],panel=[.87,.63,.4],black=[.03,.03,.034],iron=[.055,.055,.06],steel=[.42,.43,.44]
const red=[.66,.024,.03],sign=[.74,.078,.026],white=[.8,.79,.76],acrylic=[.8,.86,.86]
const kinds={plain:0,wood:1,metal:2,lamp:3,steel:4,black:5,paint:6,floor:7,resin:8}

function builder(){
  const pos=[],nor=[],col=[],uv=[],ix=[]
  const A=new T.Vector3(),B=new T.Vector3(),N=new T.Vector3()
  let serial=0
  // 部屋座標の面を世界座標で記録する。法線は輪郭から求め、曲面だけ個別に渡す。
  function face(points,color,coords,normals){
    const base=pos.length/3,p=points.map(v=>world(...v))
    if(!normals){
      N.set(0,0,0)
      for(let i=2;i<p.length;i++){
        A.set(p[i-1][0]-p[0][0],p[i-1][1]-p[0][1],p[i-1][2]-p[0][2])
        B.set(p[i][0]-p[0][0],p[i][1]-p[0][1],p[i][2]-p[0][2])
        N.add(A.cross(B))
      }
      N.normalize()
    }
    for(let i=0;i<p.length;i++){
      pos.push(...p[i]);uv.push(...(coords?.[i]||[0,0]));col.push(...(Array.isArray(color[0])?color[i]:color))
      if(normals){const o=world(0,0,0),q=world(...normals[i]);nor.push(q[0]-o[0],q[1]-o[1],q[2]-o[2])}
      else nor.push(N.x,N.y,N.z)
      if(i>1)ix.push(base,base+i-1,base+i)
    }
  }
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(...v)=>v.reduce((s,q)=>[s[0]+q[0],s[1]+q[1],s[2]+q[2]])
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],len=a=>Math.hypot(...a)
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  // 面を木目の向き（g）に揃えて貼る。
  function flat(points,color,kind='plain',g){
    const o=points[0],u=g||sub(points[1],o),l=len(u)||1,e=mul(u,1/l)
    const shift=(serial++*1.713)%23
    face(points,color,points.map(p=>{
      const d=sub(p,o),x=d[0]*e[0]+d[1]*e[1]+d[2]*e[2],r=sub(d,mul(e,x))
      let k=0;for(const q of r)if(Math.abs(q)>Math.abs(k))k=q
      return [kinds[kind]*100+x,Math.sign(k)*len(r)+shift]
    }))
  }
  function box(center,ex,ey,ez,color,kind='plain',grain=0){
    const E=[ex,ey,ez],g=E[grain]
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const u=E[(i+1)%3],v=E[(i+2)%3],o=add(center,mul(E[i],s*.5))
      const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>add(o,mul(u,a*.5*s),mul(v,b*.5)))
      flat(q,color,kind,i===grain?u:g)
    }
  }
  function rod(a,b,r,color,kind='wood',n=12,caps=true){
    const d=sub(b,a),l=len(d),w=mul(d,1/l)
    const h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],u=cross(w,h),U=mul(u,1/len(u)),V=cross(w,U)
    const shift=(serial++*2.17)%19,k=kinds[kind]*100
    const ring=i=>{const t=i/n*2*Math.PI;return add(mul(U,Math.cos(t)),mul(V,Math.sin(t)))}
    for(let i=0;i<n;i++){
      const p=ring(i),q=ring(i+1)
      face([add(a,mul(p,r)),add(a,mul(q,r)),add(b,mul(q,r)),add(b,mul(p,r))],color,
        [[k,shift+i*r*6.283/n],[k,shift+(i+1)*r*6.283/n],[k+l,shift+(i+1)*r*6.283/n],[k+l,shift+i*r*6.283/n]],[p,q,q,p])
    }
    if(caps)for(const [o,s]of [[a,-1],[b,1]]){
      const pts=Array.from({length:n},(_,i)=>add(o,mul(ring(s*i),r)))
      face(pts,color.map(v=>v*1.06),pts.map(p=>{const e=sub(p,o);return [k+e[0]*.7+e[1],shift+e[2]+e[1]*.3]}))
    }
  }
  // 平面の図形。origin から横ex・縦eyへ置き、厚みがあれば小口も作る。
  function shape(shapes,origin,ex,ey,ez,color,kind='paint',segments=10){
    const depth=len(ez||[0,0,0])
    for(const s of shapes){
      const {shape:outer,holes}=s.extractPoints(segments)
      if(!T.ShapeUtils.isClockWise(outer)===false)outer.reverse()
      for(const h of holes)if(T.ShapeUtils.isClockWise(h)===false)h.reverse()
      const all=[outer,...holes].flat(),at=(p,k)=>add(origin,mul(ex,p.x),mul(ey,p.y),ez?mul(ez,k):[0,0,0])
      for(const t of T.ShapeUtils.triangulateShape(outer,holes)){
        flat(t.map(i=>at(all[i],1)),color,kind,ex)
        if(depth)flat([...t].reverse().map(i=>at(all[i],0)),color,kind,ex)
      }
      if(depth)for(const loop of [outer,...holes])for(let i=0;i<loop.length;i++){
        const p=loop[i],q=loop[(i+1)%loop.length]
        flat([at(p,0),at(q,0),at(q,1),at(p,1)],color.map(v=>v*.82),kind)
      }
    }
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeBoundingSphere()
    return g
  }
  return {face,flat,box,rod,shape,geometry,get count(){return ix.length/3}}
}
// 架構の軸に沿う箱。s は奥、t は右、y は床版からの高さ。
const span=(from,to)=>to.map((v,i)=>v-from[i])
const S=l=>span(pv(0,0,0),pv(l,0,0)),R=l=>span(pv(0,0,0),pv(0,l,0)),U=l=>[0,l,0]
const beside=(kit,s,t,y,ls,lt,ly,color,kind,grain)=>kit.box(pv(s,t,y),S(ls),U(ly),R(lt),color,kind,grain)

function shell(kit){
  const {left,right,rear,front,screen,plinth,top,ceiling}=hall,a0=.4,a1=12.2
  // 灰色の床、左右の斜面、奥の床。段差は架構の両脇だけに現れる。
  const line=(s,a)=>{const [x,,c]=pv(s,0,0);return [a,c+(a-x)*(.08643/.99626)]}
  const at=(s,a,y)=>{const [u,c]=line(s,a);return [u,y,c]}
  const edge=(s,t)=>{const p=pv(s,t,0);return [p[0],p[2]]}
  const grey=[.21,.2,.205]
  kit.flat([[a0,ground,front],[a1,ground,front],at(slab.s0,a1,ground),at(slab.s0,a0,ground)],grey,'resin',[1,0,0])
  kit.flat([[doors[0][0],ground+.001,front],[doors[0][1],ground+.001,front],[doors[0][1],ground+.001,-.02],[doors[0][0],ground+.001,-.02]],grey,'resin',[1,0,0])
  kit.flat([[doors[1][0],ground+.001,front],[doors[1][1],ground+.001,front],[doors[1][1],ground+.001,-.02],[doors[1][0],ground+.001,-.02]],grey,'resin',[1,0,0])
  for(const [side,wall,[from,to]]of [[-1,left,ramps.left],[1,right,ramps.right]]){
    const t=side*slab.t,near=(s,y)=>{const [a,c]=edge(s,t);return [a,y,c]}
    const strip=(s0,y0,s1,y1,color,kind)=>{
      const p=[near(s0,y0),near(s1,y1),at(s1,wall,y1),at(s0,wall,y0)]
      kit.flat(side<0?p.reverse():p,color,kind,S(1))
    }
    strip(slab.s0,ground,from,ground,grey,'resin')
    strip(from,ground,to,deck,plank,'floor')
    const p=[near(to,deck),[...edge(slab.s1,t)].toSpliced(1,0,deck),[edge(slab.s1,t)[0],deck,rear],[wall,deck,rear],at(to,wall,deck)]
    kit.flat(side<0?p.reverse():p,plank,'floor',S(1))
    // 床版の三層の小口。斜面が床版と揃う所で消える。
    for(let i=0;i<3;i++){
      const y0=ground+i*.0667,y1=y0+.0662,at0=slab.s0,end=from+(to-from)*(y0-ground)/(deck-ground)
      kit.flat([[...edge(at0,t)].toSpliced(1,0,y0),[...edge(end,t)].toSpliced(1,0,y0),[...edge(end+(to-from)*.331,t)].toSpliced(1,0,y1),[...edge(at0,t)].toSpliced(1,0,y1)],panel.map(v=>v*(i===1?.88:1.02)),'wood')
    }
    // 斜面の手前の点字帯は正面の壁と平行、上端の帯は架構と直角（公式VR）。
    const yellow=[.72,.49,.035],dot=yellow.map(v=>v*1.14),[z0,a0s,a1s]=side<0?strips.left:strips.right
    const tile=(o,u,v)=>{
      const at=(x,z,y)=>[o[0]+u[0]*x+v[0]*z,o[1]+y,o[2]+u[2]*x+v[2]*z],k=(q,l)=>q.map(n=>n*l)
      kit.box(at(0,0,.004),k(u,.297),U(.008),k(v,.297),yellow,'plain')
      for(let x=0;x<5;x++)for(let z=0;z<5;z++)kit.box(at((x-2)*.057,(z-2)*.057,.011),k(u,.023),U(.007),k(v,.023),dot,'plain')
    }
    for(let a=a0s+.15;a<a1s-.1;a+=.3)tile([a,ground,z0],[1,0,0],[0,0,1])
    if(side<0)for(let i=0;i<9;i++){
      const p=pv(strips.upper,t-.34-i*.3,0)
      if(p[0]<left+.28)break
      tile(p,R(1),S(1))
    }
  }
  kit.flat([pv(slab.s0,-slab.t,0),pv(slab.s0,slab.t,0),pv(slab.s1,slab.t,0),pv(slab.s1,-slab.t,0)],plank,'floor',S(1))
  const [ra,,rc]=pv(slab.s1,-slab.t,0),[rb,,rd]=pv(slab.s1,slab.t,0)
  kit.flat([[ra,deck,rc],[rb,deck,rd],[rb,deck,rear],[ra,deck,rear]],plank,'floor',S(1))
  for(let i=0;i<3;i++)beside(kit,slab.s0+.012,0,-.0333-i*.0667,.024,slab.t*2,.0655,panel.map(v=>v*(i===1?.87:1.02)),'wood',2)
  // 腰壁の木、上の黒布。投影面は別の材質で薄く前へ出す。
  const along=(a,b,y0,y1,color,kind)=>kit.flat([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],color,kind)
  const L=[left,screen],LR=[left,rear],RR=[right,rear],RF=[right,screen]
  for(const [p,q]of [[L,LR],[LR,RR],[RR,RF]]){
    along(p,q,ground,plinth,panel,'wood');along(p,q,top,ceiling,black,'black')
  }
  // 腰壁の継目と、奥の隠し扉の縦筋。
  const seams=[]
  for(let c=screen-1.8;c>rear+.4;c-=1.8)seams.push([left+.003,c,[0,0,.007]],[right-.003,c,[0,0,.007]])
  for(let a=left+1.85;a<right-.3;a+=1.8)seams.push([a,rear+.003,[.007,0,0]])
  for(const a of [2.82,3.8])seams.push([a,rear+.004,[.009,0,0]])
  for(const [a,c,w]of seams)kit.box([a,(plinth+deck)*.5,c],w[0]?w:[.004,0,0],U(plinth-deck-.05),w[0]?[0,0,.004]:w,[.27,.175,.09],'plain')
  // 足元の線灯。左右は床の高さに沿い、奥は一定。
  const lamp=[2.35,1.13,.29]
  const glow=(p,q)=>{
    const ys=[p,q].map(([a,c])=>surface(a,c)+.012),in0=.014
    const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),n=[-dz/l*in0,dx/l*in0]
    kit.flat([[p[0]+n[0],ys[0],p[1]+n[1]],[q[0]+n[0],ys[1],q[1]+n[1]],[q[0]+n[0],ys[1]+.034,q[1]+n[1]],[p[0]+n[0],ys[0]+.034,p[1]+n[1]]],lamp,'lamp')
  }
  for(let i=0;i<18;i++){
    const c0=screen+(rear-screen)*i/18,c1=screen+(rear-screen)*(i+1)/18
    glow([left,c0],[left,c1]);glow([right,c1],[right,c0])
  }
  glow(LR,RR)
  // 床版の縁の下の線灯。斜面が床版と揃う所まで。
  for(const side of [-1,1]){
    const [from,to]=side<0?ramps.left:ramps.right,t=side*(slab.t+.004),end=to-.45
    for(let i=0;i<8;i++){
      const y=s=>ground+(deck-ground)*Math.max(0,Math.min(1,(s-from)/(to-from)))-deck+.01
      const a=slab.s0+(end-slab.s0)*i/8,b=slab.s0+(end-slab.s0)*(i+1)/8,q=[pv(a,t,y(a)),pv(b,t,y(b)),pv(b,t,y(b)+.018),pv(a,t,y(a)+.018)]
      kit.flat(side<0?q.reverse():q,lamp.map(v=>v*.8),'lamp')
    }
  }
  // 灰色の床を囲む袖壁と、入口側の赤い壁。
  along([a0,front],[a0,screen],ground,ceiling,[.05,.05,.055],'black');along([a0,screen],[left,screen],ground,ceiling,[.05,.05,.055],'black')
  along([right,screen],[a1,screen],ground,ceiling,[.05,.05,.055],'black');along([a1,screen],[a1,front],ground,ceiling,[.05,.05,.055],'black')
  for(const [a,b]of [[a0,doors[0][0]],[doors[0][1],doors[1][0]],[doors[1][1],a1]])along([b,front],[a,front],ground,lintel,red,'paint')
  along([a1,front],[a0,front],lintel,top,red,'paint');along([a1,front],[a0,front],top,ceiling,black,'black')
  // 見込みの赤い面と天井。扉と枠は公式VRで白。
  const ivory=[.7,.66,.59]
  for(const [a,b]of doors){
    along([a+.012,front],[a+.012,-.03],ground,lintel-.05,red,'paint');along([b-.012,-.03],[b-.012,front],ground,lintel-.05,red,'paint')
    kit.flat([[a,lintel-.012,front],[b,lintel-.012,front],[b,lintel-.012,-.03],[a,lintel-.012,-.03]],[.06,.06,.065],'black')
    for(const x of [a+.03,b-.03])kit.box([x,(ground+lintel)*.5,front+.02],[.05,0,0],U(lintel-ground),[0,0,.13],ivory,'paint')
    kit.box([(a+b)*.5,lintel-.045,front+.02],[b-a,0,0],U(.06),[0,0,.13],ivory,'paint')
  }
  // 出口は写真で左半分の鋼製扉が閉じ、右半分から外へ抜ける。
  const leaf=[7.67,8.82],mid=(leaf[0]+leaf[1])*.5
  kit.box([mid,(ground+lintel)*.5-.02,front+.01],[leaf[1]-leaf[0],0,0],U(lintel-ground-.09),[0,0,.045],ivory,'paint')
  kit.box([leaf[1]-.12,1.18,front-.05],[.024,0,0],U(.42),[0,0,.024],steel,'steel')
  for(const y of [1.0,1.36])kit.box([leaf[1]-.12,y,front-.028],[.02,0,0],U(.02),[0,0,.045],steel,'steel')
  // 天井、梁、空調、照明用の管、両脇の投影機。位置は完成写真の列、寸法は梁間からの推定。
  kit.flat([[a0,ceiling,front],[a0,ceiling,rear],[a1,ceiling,rear],[a1,ceiling,front]],[.032,.034,.038],'black')
  for(let i=0;i<10;i++)kit.box([(a0+a1)*.5,ceiling-.11,front-1.75-i*1.8],[a1-a0,0,0],U(.2),[0,0,.11],[.04,.04,.043],'black')
  for(const a of [2.55,3.05,10.15,10.65]){
    kit.rod([a,5.62,front-1.1],[a,5.62,rear+.7],.024,iron,'metal',8)
    for(let i=0;i<6;i++)kit.rod([a,5.62,front-1.75-i*3.2],[a,ceiling,front-1.75-i*3.2],.009,iron,'metal',6,false)
  }
  for(let i=0;i<9;i++)for(const [a,b]of [[2.4,3.2],[10.,10.8]])kit.rod([a,5.67,front-1.6-i*1.98],[b,5.67,front-1.6-i*1.98],.019,iron,'metal',6)
  for(let i=0;i<5;i++)for(const [a,s]of [[2.8,-1],[10.4,1]]){
    const c=-5.6-i*3.25
    for(const [x,z]of [[-.21,-.2],[.21,-.2],[-.21,.2],[.21,.2]])kit.rod([a+x,4.56,c+z],[a+x,5.66,c+z],.012,iron,'metal',6)
    for(const y of [4.58,5.1,5.55])for(const z of [-.2,.2])kit.rod([a-.21,y,c+z],[a+.21,y,c+z],.01,iron,'metal',6)
    kit.box([a,4.84,c],[.37,0,0],U(.46),[0,0,.34],[.041,.041,.045],'metal')
    kit.box([a+s*.235,4.72,c],[.11,0,0],U(.12),[0,0,.13],[.075,.075,.085],'metal')
    kit.rod([a+s*.29,4.72,c],[a+s*.31,4.72,c],.046,[.17,.2,.25],'steel',12)
    kit.box([a,4.93,c+.174],[.05,0,0],U(.022),[0,0,.004],[.5,.72,1.15],'lamp')
  }
  for(const [a,c]of [[5.1,-3.4],[7.9,-3.3],[1.7,-6.6],[11.2,-7.2],[1.8,-13.7],[11.1,-14.4]]){
    kit.box([a,ceiling-.24,c],[.95,0,0],U(.05),[0,0,.95],[.115,.12,.125],'plain')
    kit.box([a,ceiling-.268,c],[.52,0,0],U(.012),[0,0,.52],[.05,.052,.055],'plain')
    for(const s of [-1,1]){kit.box([a+s*.365,ceiling-.27,c],[.06,0,0],U(.01),[0,0,.72],[.026,.026,.028],'plain');kit.box([a,ceiling-.27,c+s*.365],[.72,0,0],U(.01),[0,0,.06],[.026,.026,.028],'plain')}
  }
  for(const a of [1.35,11.3]){ // 壁上を通る丸ダクト
    kit.rod([a,5.75,front-.5],[a,5.75,rear+.3],.17,[.05,.052,.056],'black',14)
    for(let i=0;i<7;i++)kit.box([a+(a<6?-.2:.2),4.62,-5.1-i*2.35],[.11,0,0],U(.17),[0,0,.24],[.04,.04,.043],'plain') // 小型の拡声器
  }
}
function pavilion(kit){
  const n=9,feet=2.218,head=1.234
  const lean=y=>feet-(feet-head)*y/4.71
  for(let k=0;k<n;k++){
    const s=k*1.5
    for(const side of [-1,1]){
      // 柱100×200。脚元は床版へ差し込み、梁下で止める。
      const a=pv(s,side*lean(0),0),b=pv(s,side*lean(4.71),4.71),d=span(a,b)
      const c=a.map((v,i)=>v+d[i]*.5),w=Math.hypot(...d),e=d.map(v=>v/w),r=R(1)
      const dot=r[0]*e[0]+r[2]*e[2],q=r.map((v,i)=>v-e[i]*dot),ql=Math.hypot(...q)
      kit.box(c,d,S(.1),q.map(v=>v/ql*.2),pine,'wood',0)
      // 下の丸棒を受ける小さな木口。
      if(side>0||k<=lowerBays.left)beside(kit,s,side*2.47,.055,.1,.13,.11,pine.map(v=>v*.95),'wood')
    }
    // 端だけ下側を削いだ梁100×200。
    const top=4.92,half=2.505,inner=2.02
    const profile=[[-half,top],[half,top],[half,top-.09],[inner,top-.205],[-inner,top-.205],[-half,top-.09]]
    const at=(j,z)=>{const [t,y]=profile[j];return pv(s+z,t,y)}
    kit.flat(profile.map((_,j)=>at(j,-.05)).reverse(),pine,'wood',R(1));kit.flat(profile.map((_,j)=>at(j,.05)),pine,'wood',R(1))
    for(let j=0;j<6;j++)kit.flat([at(j,-.05),at((j+1)%6,-.05),at((j+1)%6,.05),at(j,.05)],pine,'wood')
  }
  for(const side of [-1,1]){
    const long=(t,y,from,to)=>kit.rod(pv(from,side*t,y),pv(to,side*t,y),.05,pine,'wood',14)
    long(1.19,4.95,-.27,12.24)
    long(1.44,3.15,-.88,12.95)
    long(1.9,2.12,-.36,12.3)
    long(2.52,.17,-.36,side>0?12.25:lowerBays.left*1.5+.17)
  }
  kit.rod(pv(-.76,-2.56,3.25),pv(-.76,2.56,3.25),.055,pine,'wood',14)
  // 架構の間に浮く横棒と、両端から隣の柱へ降りる黒い張り材。
  for(let k=0;k<n;k++){
    const s=k*1.5+.75
    kit.rod(pv(s,-2.54,3.35),pv(s,2.54,3.35),.05,pine,'wood',14)
    for(const side of [-1,1]){
      const end=pv(s,side*2.44,3.33)
      kit.rod(pv(s,side*2.4,3.35),pv(s,side*2.49,3.35),.054,black,'metal',12)
      for(const j of [k,k+1]){
        if(j>=n)continue
        const foot=pv(j*1.5+(j===k?.055:-.055),side*1.985,2.2),d=span(end,foot),at=f=>end.map((v,i)=>v+d[i]*f)
        kit.rod(end,foot,.0064,iron,'metal',6,false)
        kit.rod(at(.03),at(.17),.015,iron,'metal',7);kit.rod(at(.77),at(.985),.017,iron,'metal',7)
        kit.rod(at(.8),at(.86),.024,iron,'metal',8)
      }
    }
  }
  for(let k=0;k<n;k++)for(const side of [-1,1])beside(kit,k*1.5,side*1.975,2.15,.112,.05,.1,iron,'metal')
  // 手すりの内側に載る細い線灯。左右を互い違いに配置。
  for(let k=0;k<8;k++){
    const side=k%2?1:-1
    beside(kit,k*1.5+.72,side*1.345,3.235,.62,.05,.05,[.24,.25,.26],'metal')
    beside(kit,k*1.5+.72,side*1.327,3.268,.58,.03,.016,[2.5,2.05,1.37],'lamp')
    for(const x of [-.2,.2])beside(kit,k*1.5+.72+x,side*1.375,3.205,.03,.07,.05,iron,'metal')
  }
  // 裏面が標識の背板になる三段の階段席。
  const {s0,s1,half}=bleacher,front=.42
  beside(kit,s0+front*.5,0,.88,front,half*2,1.76,panel,'wood',2)
  for(let i=0;i<3;i++){
    const h=[1.32,.88,.44][i],from=s0+front+i*(s1-s0-front)/3,to=from+(s1-s0-front)/3
    beside(kit,(from+to)*.5,0,h*.5,to-from,half*2,h,panel,'wood',2)
    beside(kit,to+.002,0,h-.022,.004,half*2,.004,[.35,.23,.12],'plain')
  }
  beside(kit,s0-.006,0,1.735,.016,half*2+.03,.05,pine,'wood',2)
  for(const side of [-1,1])beside(kit,s0-.006,side*(half-.012),.86,.016,.05,1.7,pine,'wood',1)
}

// 正面写真（570×550）の標識を4倍に拡大して座標化。単位は344画素で1m。
const px=(x,y)=>new T.Vector2((x-602)/344,(725-y)/344)
const poly=points=>new T.Shape(points.map(([x,y])=>px(x,y)))
function ring(cx,cy,ro,ri,from,to,tail){
  const s=[],n=30
  for(let i=0;i<=n;i++){const t=(from+(to-from)*i/n)*Math.PI/180;s.push([cx+ro*Math.cos(t),cy-ro*Math.sin(t)])}
  for(let i=n;i>=0;i--){const t=(from+(to-from)*i/n)*Math.PI/180;s.push([cx+ri*Math.cos(t),cy-ri*Math.sin(t)])}
  if(tail)s.push(...tail)
  return poly(s)
}
function wordmark(){
  const arch=[[392,725],[342,725],[342,475],[392,452],[392,538]]
  for(let i=0;i<=14;i++){const t=(128-128*i/14)*Math.PI/180;arch.push([456+72*Math.cos(t),594-72*Math.sin(t)])}
  arch.push([528,725],[480,725],[480,600])
  for(let i=0;i<=12;i++){const t=(180*i/12)*Math.PI/180;arch.push([436+44*Math.cos(t),603-38*Math.sin(t)])}
  const e=[[765,645],[765,606],[866,606]]
  for(let i=0;i<=14;i++){const t=(20+140*i/14)*Math.PI/180;e.push([818+53*Math.cos(t),624-57*Math.sin(t)])}
  // e は外周と横棒を一筆で囲む。右下の切れ目を残す。
  const eo=[]
  for(let i=0;i<=34;i++){const t=(-10+325*i/34)*Math.PI/180;eo.push([818+99*Math.cos(t),628-103*Math.sin(t)])}
  const inner=[]
  for(let i=0;i<=14;i++){const t=(315-130*i/14)*Math.PI/180;inner.push([818+54*Math.cos(t),628-58*Math.sin(t)])}
  const hole=new T.Path([[764,606],...Array.from({length:13},(_,i)=>{const t=(166-152*i/12)*Math.PI/180;return [818+54*Math.cos(t),624-57*Math.sin(t)]}),[870,606]].map(([x,y])=>px(x,y)))
  const E=poly([...eo,...inner,[764,646],[917,646]]);E.holes.push(hole)
  return [ring(221,580,132,83,40,322),poly(arch),poly([[562,725],[562,546],[610,543],[610,725]]),poly([[562,539],[562,522],[610,501],[610,537]]),
    poly([[642,725],[642,479],[690,456],[690,725]]),E]
}
function star(points){
  const c=points.reduce((s,p)=>[s[0]+p[0]/5,s[1]+p[1]/5],[0,0]),out=[]
  for(let i=0;i<5;i++){
    const p=points[i],q=points[(i+1)%5]
    out.push(p,[c[0]+((p[0]+q[0])*.5-c[0])*.47,c[1]+((p[1]+q[1])*.5-c[1])*.47])
  }
  return poly(out)
}
const starPoints=[
  [[712,25],[820,22],[932,150],[873,256],[720,166]],
  [[1015,205],[1048,236],[1052,300],[1020,292],[978,250]],
  [[773,251],[838,283],[866,342],[818,343],[763,288]],
  [[925,318],[1003,364],[995,478],[920,490],[876,398]],
  [[1092,362],[1138,475],[1097,607],[1030,577],[1028,427]],
  [[1036,628],[1075,627],[1064,690],[1027,727],[1007,688]]]
function lettering(kit){
  const letters=wordmark(),stars=starPoints.map(star)
  const place=(s,t,y,scale)=>[pv(s,t,y),R(scale),U(scale)]
  const [o,ex,ey]=place(-.51,0,.03,1)
  kit.shape(letters,o,ex,ey,S(-.12),sign,'paint',18)
  kit.shape(stars,pv(-.57,0,.03),ex,ey,S(-.045),sign,'paint',2)
  beside(kit,-.56,0,.015,.34,2.97,.03,[.045,.043,.047],'plain')
  // 星をつなぐ黒い角棒二本。
  const rod=(path)=>{for(let i=1;i<path.length;i++){
    const p=px(...path[i-1]),q=px(...path[i]);kit.rod(pv(-.55,p.x,p.y+.03),pv(-.55,q.x,q.y+.03),.0175,black,'metal',4)
  }}
  rod([[815,160],[815,290],[1034,455],[1030,728]]);rod([[890,150],[1081,285],[1080,728]])
  // 階段席の背に載る赤い立方体。普段の日の来場写真と7月の公開写真は三個（9月の行事の日だけ四個）。
  const mark=(origin,u,scale)=>kit.shape([...letters,...stars],origin,u.map(v=>v*scale),U(scale),null,[.86,.84,.82],'plain',5)
  const cube=(center,u,w,size)=>{
    kit.box(center,u.map(v=>v*size),U(size),w.map(v=>v*size),red,'paint')
    const e=size*.503,move=(v,k)=>v.map(x=>x*k),plus=(...v)=>v.reduce((a,b)=>a.map((x,i)=>x+b[i]))
    for(const [d,x]of [[move(w,-1),u],[w,move(u,-1)],[u,w],[move(u,-1),move(w,-1)]])mark(plus(center,move(d,e),move(x,-size*.03),[0,-size*.16,0]),x,size*.232)
  }
  const u=R(1),w=S(1)
  for(const t of [-.9,-.02,.9])cube(pv(1.17,t,1.76+.23),u,w,.46)
  // 前室：壁の白い札と、屋台の胴の標。
  kit.box([4.605,2.52,hall.front-.012],[.35,0,0],U(.32),[0,0,.014],[.76,.72,.66],'plain')
  const red2=[.5,.02,.035],stamp=(o,u,k)=>kit.shape([...letters,...stars],o,u.map(v=>v*k),U(k),null,red2,'plain',5)
  stamp([4.60,2.45,hall.front-.022],[-1,0,0],.1)
  const cu=[cart.u[0],0,cart.u[1]],cw=[cart.w[0],0,cart.w[1]]
  stamp([cart.at[0]+cu[0]*.62-cw[0]*.004,ground+.45,cart.at[1]+cu[2]*.62-cw[2]*.004],cu,.105)
  // 階段席の脇の画面。公式VRの場面に合わせ、赤紫の地に白い標。
  kit.shape([...letters,...stars],pv(monitor.s+.034,monitor.t,1.57),R(-.085),U(.085),null,[.9,.88,.88],'plain',5)
  // 中央の展示ケースの胴。
  stamp(pv(showcase.at[1],showcase.t-showcase.depth*.5-.008,.43),S(-1),.115)
  // 奥の角の案内用の箱二個。
  cube([1.7,deck+.24,hall.rear+.85],[.97,0,.243],[.243,0,-.97],.48)
  cube([1.64,deck+.72,hall.rear+.8],[.995,0,-.1],[-.1,0,-.995],.48)
}
// 入口まわりの前室。公式VR（会期中の360度映像）の原寸から位置を解いた。
function foyer(kit){
  const {left,front}=hall,pole=[.33,.165,.09]
  // 左の黒い壁の掛け具。銅色と赤の小片を糸で吊った五段。
  const at=(c,y,d=0)=>[left+.05+d,y,c],bar=(p,q,r)=>kit.rod(p,q,r,pole,'wood',8)
  bar(at(-3.04,2.6,.05),at(-4.12,2.61,.05),.022)
  for(const [a,b,m]of [[-3.13,-3.22,.0],[-4.02,-3.93,.0]])bar(at(a,ground,.2),at(b,2.6,.05),.013)
  bar(at(-3.18,1.42,.13),at(-3.97,1.42,.13),.009);bar(at(-3.14,.36,.18),at(-4.01,.36,.18),.009)
  const tones=[[.4,.075,.05],[.34,.05,.045],[.52,.16,.08],[.3,.055,.05],[.62,.27,.13]],pale=[.5,.42,.36],mint=[.35,.46,.4]
  for(let b=0;b<5;b++){
    const top0=2.5-b*.43
    for(let r=0;r<7;r++)for(let k=0;k<10;k++){
      const h=((b*71+r*37+k*53+(r*k)%7*19)%97)/97,mid=k>1&&k<8,y=top0-r*.049,c=-3.255-k*.064
      const light=mid&&(b===2?r>1&&r<5:r===(b+3)%5+1)
      const tone=light?(b===2?mint:pale):!mid&&h>.45?tones[4]:tones[Math.floor(h*4)]
      const d=.05+(2.6-y)*.062
      kit.flat([at(c,y-.043,d),at(c-.061,y-.043,d),at(c-.061,y,d-.002),at(c,y,d-.002)],tone.map(v=>v*(.82+.36*h)),'plain')
    }
    for(let k=0;k<11;k++)kit.rod(at(-3.255-k*.064,top0-.33,.07+b*.027),at(-3.255-k*.064,top0-.43,.076+b*.027),.0022,[.09,.05,.045],'plain',3,false)
  }
  kit.box([left+.012,1.61,-4.14],[.012,0,0],U(.065),[0,0,.1],[.66,.6,.55],'plain')
  kit.box([left+.006,1.3,-2.5],[.01,0,0],U(2.4),[0,0,.74],[.028,.028,.032],'metal')
  // 火災報知器の白い盤、消火器と立て札。
  kit.box([2.56,1.41,front-.02],[.24,0,0],U(.48),[0,0,.03],[.6,.57,.52],'paint')
  kit.rod([2.56,1.33,front-.035],[2.56,1.33,front-.06],.05,[1.5,.17,.06],'lamp',18);kit.rod([2.56,1.33,front-.05],[2.56,1.33,front-.068],.034,[.32,.012,.012],'paint',16)
  const x=2.42,z=-2.27
  kit.rod([x,ground,z],[x,ground+.03,z],.13,[.62,.6,.56],'paint',20);kit.rod([x,ground+.03,z],[x,ground+.43,z],.068,[.52,.012,.016],'paint',18)
  kit.rod([x,ground+.43,z],[x,ground+.5,z],.03,[.52,.012,.016],'paint',12);kit.box([x,ground+.54,z],[.035,0,0],U(.03),[0,0,.13],[.04,.04,.042],'metal')
  kit.rod([x+.04,ground+.5,z-.05],[x+.085,ground+.2,z-.02],.009,[.03,.03,.032],'plain',6)
  kit.rod([x+.1,ground+.02,z+.06],[x+.1,ground+.74,z+.06],.006,steel,'steel',6);kit.box([x+.1,ground+.71,z+.05],[.27,0,0],U(.16),[0,0,.008],[.74,.72,.68],'plain')
  // 右前の屋台。白木の箱に車輪、右半分が棚、上に切妻の小屋根。
  const [ca,cc]=cart.at,u=cart.u,w=cart.w,W0=cart.wide,D0=cart.deep,wood=[.72,.54,.36]
  const q=(p,y,d)=>[ca+u[0]*p+w[0]*d,ground+y,cc+u[1]*p+w[1]*d],ex=l=>[u[0]*l,0,u[1]*l],ez=l=>[w[0]*l,0,w[1]*l]
  const part=(p,y,d,l,h,t,color=wood,kind='wood',g=0)=>kit.box(q(p,y,d),ex(l),U(h),ez(t),color,kind,g)
  part(W0*.5,.5,D0*.5,W0-.1,.56,D0-.06);part(W0*.5-.03,.795,D0*.5-.05,W0+.12,.03,D0+.16,[.66,.6,.52]);part(W0+.05,.73,D0*.5,.14,.035,.3)
  for(const p of [.09,.42,W0-.09])for(const d of [.06,D0-.06])part(p,1.18,d,.05,.76,.05,wood,'wood',1)
  part(W0*.72,1.18,D0-.05,.5,.76,.02);part(W0*.5+.0,1.18,D0*.5,.02,.76,D0-.12,wood,'wood',1)
  for(const y of [1.05,1.29,1.5])part(W0*.72,y,D0*.5,.5,.02,D0-.1)
  for(const s of [-1,1]){ // 屋根の二面
    const a=q(-.12,1.52,D0*.5+s*(D0*.5+.16)),b=q(W0+.12,1.52,D0*.5+s*(D0*.5+.16)),c=q(W0+.12,1.75,D0*.5),d=q(-.12,1.75,D0*.5),up=.022
    kit.flat(s<0?[a,b,c,d]:[b,a,d,c],wood,'wood')
    kit.flat([[a[0],a[1]+up,a[2]],[b[0],b[1]+up,b[2]],[c[0],c[1]+up,c[2]],[d[0],d[1]+up,d[2]]],[.7,.65,.58],'wood')
    kit.flat([a,b,[b[0],b[1]+up,b[2]],[a[0],a[1]+up,a[2]]],wood,'wood')
  }
  part(W0*.5,1.775,D0*.5,W0+.26,.03,.06)
  const hub=q(.03,.23,-.035),spoke=(k,r)=>{const t=k*Math.PI/12;return [hub[0]+u[0]*Math.cos(t)*r,hub[1]+Math.sin(t)*r,hub[2]+u[1]*Math.cos(t)*r]}
  for(let k=0;k<24;k++){kit.rod(spoke(k,.215),spoke(k+1,.215),.013,[.03,.03,.032],'plain',6,false);kit.rod(spoke(k,.198),spoke(k+1,.198),.006,steel,'steel',5,false);kit.rod(hub,spoke(k,.198),.0015,steel,'steel',3,false)}
  for(const p of [.5,W0-.1])for(const d of [.08,D0-.08]){kit.rod([...q(p,.06,d-.015)],[...q(p,.06,d+.015)],.055,[.05,.05,.052],'plain',12);part(p,.16,d,.04,.12,.04,steel,'steel')}
  // 台の上の瓶一本と、棚の青果。品名は読めないため形だけ。
  kit.rod(q(.36,.81,.16),q(.36,1.02,.16),.037,[.025,.05,.03],'metal',14);kit.rod(q(.36,1.02,.16),q(.36,1.12,.16),.014,[.03,.02,.02],'metal',10);kit.rod(q(.36,.86,.16),q(.36,.96,.16),.0376,[.62,.58,.5],'plain',14,false)
  for(let i=0;i<14;i++){const row=i%3,p=.58+(i*37%40)/100;kit.rod(q(p,[.82,1.07,1.31][row],.13+(i%2)*.12),q(p+.055,[.82,1.07,1.31][row],.14+(i%2)*.12),.03,[[.1,.2,.03],[.17,.23,.05],[.24,.1,.04]][(i*5)%3],'plain',8)}
  // 縦長の案内画面。
  const [ta,tc]=totem.at,tq=(p,y,d)=>[ta+u[0]*p+w[0]*d,ground+y,tc+u[1]*p+w[1]*d]
  kit.box(tq(0,1.02,0),ex(.62),U(1.72),ez(.055),black,'metal');kit.box(tq(0,.02,-.05),ex(.68),U(.03),ez(.42),iron,'metal');kit.box(tq(0,.1,0),ex(.5),U(.16),ez(.04),iron,'metal')
}
function furniture(kit){
  // 右の織物の前に並ぶ白木の展示台三台。中央の台だけ赤い枠と標が付く。覆いは glass で別に張る。
  const {at:bays,t:ct,depth,wide}=showcase,near=ct-depth*.5,pale=[.8,.72,.64]
  for(const s of bays){
    beside(kit,s,ct,.49,wide,depth,.94,pale,'wood',1);beside(kit,s,ct,.012,wide-.05,depth-.05,.024,[.1,.08,.07],'plain')
    beside(kit,s,ct,.966,wide+.006,depth+.006,.012,[.62,.53,.46],'plain')
  }
  const mid=bays[1],frame2=[.6,.02,.04]
  for(const y of [.24,.75])beside(kit,mid,near-.006,y,.54,.014,.018,frame2,'plain')
  for(const x of [-.261,.261])beside(kit,mid+x,near-.006,.495,.018,.014,.51,frame2,'plain')
  // 両脇の台は畳んだ手織り。緑の地に黒白の帯。
  const green=[[.3,.4,.08],[.22,.32,.07],[.34,.42,.1],[.05,.05,.05],[.3,.38,.09]]
  for(const [s,k]of [[bays[0],0],[bays[2],1]]){
    for(let i=0;i<4;i++)beside(kit,s+(k?-.08:.06)+.02*(i%2),ct-.02*(i%2),.99+i*.03,.5-.03*i,.34,.028,green[(i+k*2)%5],'plain')
    beside(kit,s+(k?-.08:.06),ct-.01,1.095,.14,.345,.004,[.5,.46,.38],'plain')
    for(const x of [-.05,0,.05])beside(kit,s+(k?-.08:.06)+x,ct-.01,1.098,.022,.346,.004,[.05,.045,.05],'plain')
    kit.rod(pv(s+(k?.2:-.32),ct-.17,1.01),pv(s+(k?.36:-.3),ct+.16,1.01),.036,k?[.3,.07,.08]:[.12,.1,.1],'plain',10)
  }
  // 中央の台：開いた本、グイーニャ（小型の山猫）二頭とプドゥの置物。形は写真の姿勢に合わせた簡略。
  const ball=(s,t,y,ls,lt,ly,color)=>{
    const O=pv(s,t,y),n=9,m=6,P=(i,j)=>{const a=i/n*Math.PI*2,b=(j/m-.5)*Math.PI,x=Math.cos(b)*Math.cos(a),z=Math.cos(b)*Math.sin(a),v=Math.sin(b),q=pv(s+x*ls,t+z*lt,y+v*ly),e=pv(s+x/ls,t+z/lt,y+v/ly),d=e.map((w,k)=>w-O[k]),l=Math.hypot(...d);return [q,d.map(w=>w/l)]}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const c=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],k=j===0?[c[0],c[2],c[3]]:j===m-1?[c[0],c[1],c[2]]:c
      kit.face(k.map(v=>v[0]),color,null,k.map(v=>v[1]))
    }
  }
  const page=(s0,s1,color)=>kit.flat([pv(s0,ct+.1,.985),pv(s1,ct+.1,.985),pv(s1,ct+.2,1.18),pv(s0,ct+.2,1.18)],color,'plain')
  page(mid+.18,mid,[.7,.7,.67]);page(mid,mid-.18,[.72,.71,.68]);
  kit.flat([pv(mid+.145,ct+.118,1.02),pv(mid+.01,ct+.118,1.02),pv(mid+.01,ct+.157,1.095),pv(mid+.145,ct+.157,1.095)].map(v=>[v[0],v[1]+.004,v[2]]),[.28,.3,.27],'plain')
  const fur=[.23,.155,.085],mark2=[.05,.035,.025],cream=[.55,.45,.33],cs=mid+.26
  ball(cs+.02,ct+.02,1.065,.12,.06,.05,fur);ball(cs-.06,ct-.02,1.05,.055,.05,.06,fur);ball(cs-.055,ct-.075,1.09,.036,.034,.034,[.34,.22,.11]);ball(cs-.055,ct-.103,1.079,.015,.012,.012,cream)
  ball(cs+.13,ct-.06,1.035,.034,.034,.031,[.32,.21,.11]);ball(cs+.125,ct-.088,1.024,.015,.012,.012,cream)
  for(const [x,z,y]of [[-.08,-.07,1.122],[-.032,-.07,1.122],[.108,-.055,1.064],[.152,-.055,1.064]])ball(cs+x,ct+z,y,.011,.006,.013,mark2)
  for(const [x,z]of [[.09,-.03],[-.02,0],[-.08,-.05],[-.04,-.05]])kit.rod(pv(cs+x,ct+z,.975),pv(cs+x,ct+z,1.05),.013,fur,'plain',7)
  kit.rod(pv(cs+.17,ct-.02,.985),pv(cs+.13,ct+.02,1.06),.012,mark2,'plain',7)
  for(let i=0;i<11;i++)ball(cs+.11-.019*i,ct-.036+.004*(i%3),1.078+.014*(i%2),.006,.005,.006,mark2)
  const ps=mid-.25,dark=[.035,.03,.028],brown=[.15,.075,.045]
  ball(ps+.035,ct,1.035,.095,.07,.06,dark);ball(ps-.045,ct-.045,1.09,.045,.045,.042,brown);ball(ps-.06,ct-.09,1.072,.02,.028,.02,brown)
  ball(ps-.012,ct-.03,1.142,.014,.007,.026,brown);ball(ps-.102,ct-.03,1.124,.026,.007,.016,brown)
  for(let i=0;i<9;i++)ball(ps+.105-.017*i,ct-.045+.012*(i%2),1.068+.014*((i*2)%3),.0055,.005,.0045,[.7,.68,.62])
  for(const x of [-.03,.0,.08])kit.rod(pv(ps+x,ct-.02,.975),pv(ps+x,ct-.02,1.02),.01,dark,'plain',6)
  // 階段席の赤い座布団。
  for(let i=0;i<3;i++){const {s0,s1}=bleacher,l=(s1-s0-.42)/3;beside(kit,s0+.42+(i+.5)*l,0,[1.32,.88,.44][i]+.016,.34,.36,.03,[.42,.012,.022],'plain')}
  // 階段席の両脇の画面台と縦長の案内画面。どちらも奥を向く。
  const m=monitor,p2=tablet
  beside(kit,m.s,m.t,1.63,.055,1.12,.67,black,'metal');for(const x of [-.23,.23]){beside(kit,m.s-.05,m.t+x,.87,.045,.05,1.66,iron,'metal');beside(kit,m.s,m.t+x,.05,.56,.05,.05,iron,'metal')}
  beside(kit,m.s+.02,m.t,.62,.26,.54,.03,iron,'metal');beside(kit,m.s+.02,m.t,.11,.34,.54,.03,iron,'metal');beside(kit,m.s+.02,m.t,.3,.28,.36,.34,[.02,.02,.022],'metal')
  beside(kit,p2.s,p2.t,1.0,.06,.62,1.9,black,'metal');beside(kit,p2.s,p2.t,.02,.44,.72,.035,black,'metal')
  // 案内用の支柱と帯。入口左の倉庫前、右脇、奥の角。
  const post=(a,c)=>{
    const y=surface(a,c)
    kit.rod([a,y,c],[a,y+.022,c],.165,steel,'steel',22);kit.rod([a,y+.022,c],[a,y+.026,c],.15,black,'metal',22)
    kit.rod([a,y+.03,c],[a,y+.93,c],.026,steel,'steel',14);kit.rod([a,y+.9,c],[a,y+.98,c],.033,black,'metal',14)
  }
  const belt=(p,q)=>{
    const y=Math.max(surface(...p),surface(...q))+.92
    kit.flat([[p[0],y-.027,p[1]],[q[0],y-.027,q[1]],[q[0],y+.027,q[1]],[p[0],y+.027,p[1]]],[.6,.022,.03],'plain')
  }
  post(1.36,-4.5);post(1.36,-2.55);belt([1.36,-4.5],[1.36,-2.55])
  const [ra,,rc]=pv(9.35,3.02,0);post(ra,rc)
  post(1.32,hall.rear+1.42);post(2.42,hall.rear+1.3);belt([1.32,hall.rear+1.42],[2.42,hall.rear+1.3])
}
// 正面の木口に立つ国旗と織物。会期の来場写真二枚の位置。
function standards(kit,cloth){
  const gold=[.68,.41,.12]
  const f=pv(.38,-1.42,0)
  kit.rod([f[0],deck,f[2]],[f[0],deck+.03,f[2]],.17,gold,'steel',24);kit.rod([f[0],deck+.03,f[2]],[f[0],deck+.07,f[2]],.07,gold,'steel',18)
  kit.rod([f[0],deck+.05,f[2]],[f[0],deck+2.28,f[2]],.014,gold,'steel',10);kit.rod([f[0],deck+2.28,f[2]],[f[0],deck+2.37,f[2]],.022,gold,'steel',10)
  const blue=[.012,.045,.19],pale=[.72,.71,.7],crimson=[.56,.012,.026]
  const point=(i,j)=>{ // 吊り元から垂れて下へ開く旗。i は竿から外、j は下。
    const u=i/12,v=j/16,out=(.05+.47*v**.85)*u,fold=.075*Math.sin(u*13+v*2.1)*u**.4*(.35+.65*v)
    return pv(.38+fold-.02,-1.42+out,2.22-1.42*v-.34*u*(1-.55*v))
  }
  for(let i=0;i<12;i++)for(let j=0;j<16;j++)
    kit.flat([point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j)],j<8?(i<5?blue:pale):crimson,'plain')
  const five=Array.from({length:10},(_,i)=>{const r=i%2?.03:.075,t=Math.PI/2+i*Math.PI/5;return new T.Vector2(r*Math.cos(t),r*Math.sin(t))})
  kit.shape([new T.Shape(five)],pv(.27,-1.3,1.78),R(1),U(1),null,[.8,.8,.79],'plain',2)
  // 掛け台と白地の織物。
  const p=pv(.55,-.08,0)
  kit.rod([p[0],deck,p[2]],[p[0],deck+.012,p[2]],.17,iron,'metal',22);kit.rod([p[0],deck,p[2]],[p[0],deck+1.68,p[2]],.013,iron,'metal',10)
  kit.rod(pv(.55,-.57,1.68),pv(.55,.41,1.68),.016,pine,'wood',10)
  cloth.panel(v=>[.535-.012*Math.sin(v*5),0,1.7-.98*v],{along:'t',from:-.55,to:.39,steps:6,length:.98,stripes:poncho})
}

// 色の割付は横幅を1とする境界。赤の一番は正面写真、二番は内側の来場写真から読んだ。
const K=[.026,.023,.029],Rr=[.53,.013,.027],O=[.65,.045,.022],W=[.62,.57,.485],G=[.32,.3,.265],D=[.35,.025,.03]
const lime=[.31,.43,.075],olive=[.36,.35,.08],ochre=[.43,.31,.075],beige=[.5,.46,.38],yellow=[.52,.45,.075],navy=[.028,.034,.055]
const redOne=[[.014,K],[.049,Rr],[.058,K],[.088,Rr],[.098,G,1],[.137,Rr,5],[.146,G,1],[.179,Rr],[.188,K],[.221,O],[.246,K],[.281,O],[.292,W],[.33,O],[.385,G,2],[.421,O],[.432,W],[.463,O],[.495,K],[.532,O],[.542,W],[.581,K],[.641,Rr,4],[.674,K],[.686,W],[.723,O],[.756,K],[.789,Rr],[.804,W],[.839,Rr],[.898,G,3],[.93,Rr],[.947,W],[.981,Rr],[1,K]]
const redTwo=[[.073,D,6],[.083,G,1],[.121,Rr],[.143,W],[.184,Rr],[.212,K],[.252,O],[.264,K],[.303,O],[.379,G,2],[.42,Rr],[.432,K],[.476,O],[.507,W],[.537,K],[.558,Rr],[.594,K],[.687,G,2],[.721,K],[.743,Rr],[.777,K],[.823,Rr],[.837,K],[.874,Rr],[.947,G,2],[.987,Rr],[1,K]]
const redThree=[[.07,D,6],[.15,Rr],[.168,W],[.235,Rr],[.27,K],[.33,Rr],[.35,W],[.41,K],[.47,D,5],[.53,K],[.55,Rr],[.6,K],[.62,W],[.68,Rr],[.755,G,3],[.8,Rr],[.82,K],[.85,Rr],[.862,W],[.92,K],[.95,Rr],[1,G,3]]
const gold=[[.06,K],[.115,yellow],[.135,W],[.19,K],[.25,yellow],[.315,W,3],[.37,yellow],[.44,K],[.47,W],[.53,yellow],[.6,yellow,9],[.65,K],[.675,W],[.74,ochre],[.8,W,3],[.86,yellow],[.93,K],[1,yellow]]
const goldTwo=[[.08,yellow],[.14,K],[.17,W],[.25,ochre],[.32,W,3],[.4,ochre],[.47,K],[.52,yellow],[.56,W],[.64,yellow,9],[.7,yellow],[.77,K],[.8,W],[.88,ochre],[.95,K],[1,yellow]]
const lower=[
  [[.17,olive],[.325,beige],[.4,olive],[.63,G,2],[.705,olive],[.86,beige],[1,olive]],
  [[.15,lime],[.27,beige],[.42,navy],[.61,lime,9],[.745,navy],[.88,beige],[1,lime]],
  [[.14,lime],[.265,beige],[.385,lime],[.6,G,2],[.7,lime],[.85,beige],[1,lime]],
  [[.12,navy],[.25,[.52,.4,.28]],[.38,lime],[.64,W,7],[.83,lime],[.93,beige],[1,olive]],
  [[.14,ochre],[.27,beige],[.4,ochre],[.6,W,4],[.72,ochre],[.86,beige],[1,ochre]]]
const upper=[
  [[.13,olive],[.27,beige],[.39,K],[.63,yellow,9],[.755,K],[.89,beige],[1,olive]],
  [[.16,ochre],[.28,beige],[.4,ochre],[.6,W,8],[.72,ochre],[.86,beige],[1,ochre]],
  [[.12,navy],[.25,beige],[.36,lime],[.58,G,2],[.68,lime],[.87,beige],[1,navy]],
  [[.1,lime],[.22,navy],[.34,beige],[.6,W,7],[.73,ochre],[.88,navy],[1,lime]]]
const poncho=[[.05,W],[.075,ochre],[.105,Rr],[.23,W],[.35,W,3],[.39,W],[.415,olive],[.445,Rr],[.56,W],[.58,ochre],[.605,Rr],[.72,W],[.84,W,3],[.91,W],[.93,Rr],[.955,olive],[1,W]]

// 縞ごとに面を分け、模様の帯だけを材質側で織る。遠くでも境界がにじまない。
function weaver(kit){
  return {panel(curve,{along,from,to,steps,length,stripes,flip}){
    const rows=Array.from({length:steps+1},(_,j)=>curve(j/steps))
    const at=(j,x)=>{const [p,q,y]=rows[j],w=from+(to-from)*(flip?1-x:x);return along==='t'?pv(p,w+q,y):pv(w+p,q,y)}
    let start=0
    for(const [end,color,kind=0]of stripes){
      for(let j=0;j<steps;j++){
        const y0=length*j/steps,y1=length*(j+1)/steps
        kit.face([at(j,start),at(j,end),at(j+1,end),at(j+1,start)],color,[[kind*4-1,y0],[kind*4+1,y0],[kind*4+1,y1],[kind*4-1,y1]])
      }
      start=end
    }
  }}
}
function textiles(cloth){
  const roofs=[redOne,redTwo,redThree]
  for(let k=0;k<9;k++){
    // 梁の上から正面側の横棒へ赤、奥側の横棒へ黄。下端は棒を包む。
    const s=k*1.5,rest=k?3.35:3.25
    const hang=(sign,reach)=>v=>{
      const u=Math.min(1,v/.94),out=.055+(reach-.055)*u**1.75,y=4.935-(4.935-rest-.045)*u
      if(v<=.94)return [s+sign*out,0,y]
      const t=(v-.94)/.06;return [s+sign*(reach+.062*Math.sin(t*2)),0,rest+.045-.1*t]
    }
    const half=1.875
    cloth.panel(hang(-1,k?.75:.76),{along:'t',from:-half,to:half,steps:11,length:1.87,stripes:roofs[k?1+(k%2):0]})
    cloth.panel(hang(1,.75),{along:'t',from:-half,to:half,steps:11,length:1.8,stripes:k%2?goldTwo:gold,flip:k%3===1})
  }
  // 右脇の奥の端は、来場写真で手前に写る鍵形の一枚。
  const order=[0,3,2,1,0,4,2,3]
  for(let k=0;k<8;k++)for(const side of [-1,1]){
    const from=k*1.5+.085,to=(k+1)*1.5-.085,pick=side<0?k:(k*3+3)
    // 上段は内側の丸棒から外側の丸棒へ。上端の折返しと下端の巻きを含める。
    cloth.panel(v=>{
      if(v<.06)return [0,side*(1.4+v*1.2),3.17+v*.6]
      if(v>.94)return [0,side*(1.965-(v-.94)*.45),2.1-(v-.94)*1.1]
      const u=(v-.06)/.88;return [0,side*(1.475+.49*u**1.5),3.205-1.1*u]
    },{along:'s',from,to,steps:10,length:1.25,stripes:upper[pick%4],flip:side>0})
    if(side<0&&k>=lowerBays.left)continue
    cloth.panel(v=>{
      if(v>.965)return [0,side*(2.58-(v-.965)*1.2),.155-(v-.965)*1.6]
      const u=v/.965;return [0,side*(1.96+.62*u**1.28),2.09-1.935*u]
    },{along:'s',from,to,steps:12,length:2.06,stripes:lower[side<0?k:order[k]],flip:side>0})
  }
}
function screens(kit){
  const {left,right,rear,screen,plinth,top}=hall,h=top-plinth,long=screen-rear,wide=right-left,e=.012
  const wall=(a,b,l0,l1)=>{
    const n=16
    for(let i=0;i<n;i++){
      const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n]
      const x=l0+(l1-l0)*i/n,y=l0+(l1-l0)*(i+1)/n
      kit.face([[p[0],plinth,p[1]],[q[0],plinth,q[1]],[q[0],top,q[1]],[p[0],top,p[1]]],[1,1,1],[[x,0],[y,0],[y,h],[x,h]])
    }
  }
  wall([left+e,screen],[left+e,rear+e],0,long)
  wall([left+e,rear+e],[right-e,rear+e],long,long+wide)
  wall([right-e,rear+e],[right-e,screen],long+wide,long*2+wide)
}
function glazing(kit){
  const {at,t,depth,wide}=showcase,h=.33,y=.974,w=wide*.5-.012,d=depth*.5-.012,uv=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(const s of at){
    const side=(a,b)=>kit.face([pv(a[0],a[1],y),pv(b[0],b[1],y),pv(b[0],b[1],y+h),pv(a[0],a[1],y+h)],acrylic,uv)
    side([s-w,t-d],[s-w,t+d]);side([s-w,t+d],[s+w,t+d]);side([s+w,t+d],[s+w,t-d]);side([s+w,t-d],[s-w,t-d])
    kit.face([pv(s-w,t-d,y+h),pv(s-w,t+d,y+h),pv(s+w,t+d,y+h),pv(s+w,t-d,y+h)],acrylic,uv)
  }
}
const chileEnglish=["Chile stretches along South America's Pacific coast","with uniquely diverse geography—from Easter","Island's moai to the world's driest Atacama","Desert. Our 20 million people form a vibrant","democracy blending indigenous heritage with","innovation. After 128 years of diplomatic relations,","Japan is Chile's third-largest trading partner. \"We","Care / Nos Importa\" reflects our commitment to","sustainability, democracy, and diversity."]
const makunEnglish=["At our pavilion's heart is the Makün — a","stunning mantle handwoven by 200 Mapuche","women, one of Chile's 11 Indigenous peoples.","Makün means \"protective cloak\" symbolizing","ancestral wisdom and our vision for an inclusive","future. Located in the \"Saving Lives\" area, our","pavilion showcases Chile's contributions to","sustainable development and global innovation."]
const chileJapanese=['チリは南米の太平洋沿岸に細長く広がる国です。イースター島','のモアイ像から世界一乾燥したアタカマ砂漠に至るまで、他に','類を見ない多様な地理的特徴があります。約2,000万人の','国民は、先住民の伝統とイノベーションを融合させながら、活','気ある民主主義社会を築いています。128年にわたる外交関','係を経て、日本はチリにとって第3の貿易相手国です。「We','Care / Nos Importa(私たちは大切に思う)」という言葉は、「','持続可能性」、「民主主義」、「多様性」に対する私たちの取り組','みを表しています。']
const makunJapanese=['当パビリオンの中心にあるのは、チリに存在する11の先住民','族の一つであるマプチェの女性200人によって手織りされた','、美しいマント「マクン」です。「マクン」は「保護する外套」を意','味し、祖先から受け継がれてきた知恵と、私たちの包摂的なビ','ジョンを象徴しています。持続可能な木造構造で建設された','当パビリオンは、「命を救う」エリアにおいて、チリの持続可能','な開発およびイノベーションにおいて果たしてきた貢献を紹','介しています。']
// 読めた字句だけを組む。果物の標は欄外の細字が読めないため赤い旗形と二語に留める。
function inkSheet(mobile){
  if(typeof document==='undefined')return null
  const cv=document.createElement('canvas');const k=mobile?.5:1;cv.width=2048*k;cv.height=2048*k
  const c=pen(cv.getContext('2d'),inkLetters),sans='"Helvetica Neue","Hiragino Sans","Noto Sans JP",sans-serif'
  const text=(s,x,y,size,color,max,weight=500,align='left')=>{c.font=weight+' '+size+'px '+sans;c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)}
  if(k!==1)c.scale(k,k)
  // 場面名。白い札に位置の印。
  c.fillStyle='#f1f4f1';c.fillRect(0,0,1000,150)
  c.strokeStyle='#d8481f';c.lineWidth=11;c.beginPath();c.arc(72,60,25,0,7);c.moveTo(72,87);c.lineTo(72,126);c.stroke()
  text('水の力 ・ La fuerza del agua',128,77,60,'#28343b',840,500)
  text('天文学的イノベーション',24,232,74,'#26262b',940,500)
  text('国際協力',24,372,92,'#26262b',460,500)
  // 展示ケースの切り文字。
  text('Wines',1050,82,120,'#080808',330,500);text('of',1392,92,72,'#080808',80,500);text('Chile',1480,74,150,'#080808',500,500)
  c.fillStyle='#0b0a10';c.beginPath();c.ellipse(1190,380,170,170,0,0,7);c.fill()
  c.strokeStyle='#d8232e';c.lineWidth=16;c.lineCap='round';c.beginPath();c.arc(1190,322,58,3.6,5.9);c.stroke();c.beginPath();c.moveTo(1178,318);c.quadraticCurveTo(1236,322,1192,372);c.stroke()
  text('Salmón',1190,418,70,'#eceaea',260,600,'center');text('de Chile',1190,478,56,'#eceaea',230,600,'center')
  c.font='700 92px '+sans;c.textAlign='left';c.fillStyle='#a9c2dc';c.fillText('Chile',1420,330);const w=c.measureText('Chile').width;c.fillStyle='#de1f2b';c.fillText('Pork',1424+w,330)
  c.fillStyle='#d3202c';c.beginPath();c.moveTo(1480,430);c.lineTo(1700,410);c.lineTo(1676,590);c.lineTo(1466,610);c.fill()
  text('Frutas',1584,480,58,'#fff',180,700,'center');text('de Chile',1580,542,44,'#fff',180,600,'center')
  // 避難口の灯具。
  c.fillStyle='#f4fff7';c.fillRect(0,480,460,230);c.fillStyle='#0a9650'
  c.fillRect(280,500,160,190);c.fillStyle='#f4fff7';c.fillRect(300,520,120,170);c.fillStyle='#0a9650'
  c.beginPath();c.arc(232,528,21,0,7);c.fill();c.strokeStyle='#0a9650';c.lineWidth=25;c.lineJoin='round'
  c.beginPath();c.moveTo(214,562);c.lineTo(190,618);c.lineTo(236,642);c.lineTo(224,690);c.moveTo(190,618);c.lineTo(150,662);c.lineTo(104,664);c.moveTo(214,566);c.lineTo(268,590);c.moveTo(208,566);c.lineTo(152,572);c.stroke()
  // 画面台の赤紫の地。白い標は lettering で重ねる。
  const g=c.createLinearGradient(0,740,504,1024);g.addColorStop(0,'#e0245f');g.addColorStop(1,'#c4145c')
  c.fillStyle=g;c.fillRect(0,740,504,284)
  // 赤い壁の解説文。公式VRの原寸から起こし、改行も実物に合わせた。行末は語間で揃える。
  const tint='#f2dcd5'
  const row=(line,x,y,w,size)=>{
    c.font='400 '+size+'px '+sans;c.fillStyle=tint;c.textAlign='left'
    const words=line.split(' ').map(s=>s.replace(/_/g,' ')),l=words.map(s=>c.measureText(s).width),n=words.length-1,sum=l.reduce((a,b)=>a+b,0),gap=size*.2
    const z=w?Math.min(1,(w-gap*n)/sum):.86,space=w?(w-sum*z)/n:gap
    words.forEach((s,i)=>{if(s==='Makün'&&n>6&&i===n-2)c.font='700 '+size+'px '+sans;c.fillText(s,x,y,l[i]*z);c.font='400 '+size+'px '+sans;x+=l[i]*z+space})
  }
  chileEnglish.forEach((s,i)=>row(s,0,1064+i*61,i<8?911:0,45))
  makunEnglish.forEach((s,i)=>row(s,0,1617+i*56.4,911,45))
  const kana=(list,y,pitch)=>list.forEach((s,i)=>text(s,1000,y+i*pitch,33,tint,921,400))
  kana(chileJapanese,1058,50.2);kana(makunJapanese,1530,58)
  // 「MAKÜN」の角ばった標。
  c.strokeStyle=tint;c.lineWidth=33;c.lineJoin='miter';c.lineCap='butt'
  const path=(x,...p)=>{c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(1040+(x+a)*.62,700+b*.62):c.moveTo(1040+(x+a)*.62,700+b*.62));c.stroke()}
  c.lineWidth=20.5
  c.lineJoin='bevel';path(0,[17,160],[17,2],[65,68],[113,2],[113,160]);path(505,[17,160],[17,2],[94,72]);path(505,[94,0],[94,160]);c.lineJoin='miter'
  path(142,[17,160],[17,46],[53,16],[90,46],[90,160]);path(142,[17,104],[90,104])
  path(262,[17,0],[17,160]);path(262,[93,0],[93,34],[34,80],[93,126],[93,160]);path(384,[17,0],[17,143],[91,143],[91,0])
  c.fillStyle=tint;c.fillRect(1040+385*.62,666,20,15);c.fillRect(1040+459*.62,666,20,15)
  c.textBaseline='middle';text('THE  MANTLE  OF  CHILE',1042,816,21,tint,378,400)
  text('消火器',1500,740,60,'#c3262b',200,700)
  // 展示ケースの名札。下段の片仮名はにじんで読めないため省く。
  for(const [y,name]of [[480,'GATO GÜIÑA'],[620,'PUDÚ']]){
    c.fillStyle='#ece7e2';c.fillRect(780,y,200,130);c.fillStyle='#e3aeb0'
    for(let i=0;i<6;i++){c.fillRect(784,y+8+i*20,12,11);c.fillRect(964,y+8+i*20,12,11)}
    text(name,880,y+66,24,'#3c3a3c',160,600,'center')
  }
  // 階段席の脇の縦長画面。和文の二行目は読み切れないため省く。
  const sky=c.createLinearGradient(0,480,0,1020);sky.addColorStop(0,'#3a6fb8');sky.addColorStop(.35,'#23407f');sky.addColorStop(1,'#1a2f63')
  c.fillStyle=sky;c.fillRect(520,480,232,540);c.fillStyle='#c42745';c.beginPath();c.moveTo(520,480);c.lineTo(640,480);c.lineTo(590,540);c.lineTo(520,590);c.fill()
  c.fillStyle='#d3203a';c.fillRect(562,690,58,25)
  text('Makün:',566,703,17,'#fff',50,600);text('"mantle"',626,703,17,'#fff',90,600);text('or  "protective garment"',636,732,17,'#fff',200,600,'center');text('in the Mapuche language.',636,760,17,'#fff',200,600,'center')
  text('マクン：マプチェ語で「マント」',636,880,14,'#fff',200,500,'center')
  // 案内画面。上部の細字は読めないため省き、地球の図だけを独自に描く。
  c.fillStyle='#c6d6df';c.fillRect(1800,630,150,400);c.fillStyle='#1f519d';c.beginPath();c.arc(1875,850,70,0,7);c.fill()
  c.fillStyle='#4f9a4e';c.beginPath();c.moveTo(1862,800);c.quadraticCurveTo(1895,802,1908,832);c.quadraticCurveTo(1897,858,1886,872);c.quadraticCurveTo(1880,896,1870,910);c.quadraticCurveTo(1864,880,1862,856);c.quadraticCurveTo(1846,836,1862,800);c.fill()
  const t=new T.CanvasTexture(cv);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
  return t
}
function prints(kit){
  const uv=(x,y,w,h)=>[[x/2048,1-(y+h)/2048],[(x+w)/2048,1-(y+h)/2048],[(x+w)/2048,1-y/2048],[x/2048,1-y/2048]]
  const rect=(o,u,h,box,color)=>kit.face([o,o.map((v,i)=>v+u[i]),[o[0]+u[0],o[1]+h,o[2]+u[2]],[o[0],o[1]+h,o[2]]],color,uv(...box))
  const {left,right,rear,plinth}=hall,scene=n=>[1,(n+1)/8,1],e=.024
  // 水の場面名は奥の左角と両脇。天文と国際協力は右脇の色面。
  rect([left+e,plinth+.55,rear+1.9],[0,0,-1.18],.177,[0,0,1000,150],scene(1))
  rect([left+2.4,plinth+.5,rear+e],[1.18,0,0],.177,[0,0,1000,150],scene(1))
  rect([right-e,plinth+.55,-11.7],[0,0,1.18],.177,[0,0,1000,150],scene(1))
  rect([right-e,plinth+1.45,-13.1],[0,0,1.5],.176,[0,176,980,115],scene(3))
  rect([right-e,plinth+1.2,-7.15],[0,0,.62],.152,[0,310,490,120],scene(3))
  // 展示ケースの名札二枚、階段席の両脇の画面。
  const card=showcase.t-showcase.depth*.5+.07,m=monitor,p2=tablet
  rect(pv(showcase.at[1]+.28,card,.98),S(-.14),.091,[780,480,200,130],[1,0,0]);rect(pv(showcase.at[1]-.165,card,.98),S(-.14),.091,[780,620,200,130],[1,0,0])
  rect(pv(m.s+.03,m.t+.54,1.325),R(-1.08),.609,[0,740,504,284],[1,0,1])
  rect(pv(p2.s+.032,p2.t+.28,.62),R(-.56),1.3,[520,480,232,540],[1,0,1])
  // 前室：赤い壁の解説文と標、消火器の札、屋台の標、案内画面。
  const wall=hall.front-.012,board=(a,y,w,h,box)=>rect([a,y,wall],[-w,0,0],h,box,[1,0,0])
  board(4.79,1.745,.93,.565,[0,1030,911,553]);board(4.79,.9,.93,.465,[0,1588,911,456]);board(3.75,1.79,.94,.46,[1000,1030,921,451]);board(3.76,.895,.94,.48,[1000,1500,921,470])
  board(4.79,1.44,.4,.205,[1036,655,392,201])
  rect([2.64,.765,-2.226],[-.24,0,0],.09,[1490,700,200,75],[1,0,0])
  const cu=[cart.u[0],0,cart.u[1]],on=(p,y,d)=>[cart.at[0]+cu[0]*p+cart.w[0]*d,ground+y,cart.at[1]+cu[2]*p+cart.w[1]*d],tilt=(p,w,box)=>{
    const a=on(p,1.565,-.1),b=on(p+w,1.565,-.1),h=w*box[3]/box[2],k=h*.79,c=on(p+w,1.565+h*.61,-.1+k),d=on(p,1.565+h*.61,-.1+k)
    kit.face([a,b,c,d].map(v=>[v[0],v[1]+.03,v[2]]),[1,0,0],uv(...box))
  }
  tilt(.0,.15,[1460,400,250,224]);tilt(.24,.24,[1410,268,500,112]);tilt(.55,.17,[1010,200,360,360]);tilt(.78,.3,[1040,0,960,154])
  const at=(p,y)=>[totem.at[0]+cu[0]*p-cart.w[0]*.031,ground+y,totem.at[1]+cu[2]*p-cart.w[1]*.031]
  rect(at(-.29,.2),cu.map(v=>v*.58),1.6,[1800,630,150,400],[1,0,1])
  // 出口の上の灯具。
  for(const a of [9.7,6.36])kit.face([[a,3.26,hall.front-.052],[a-.44,3.26,hall.front-.052],[a-.44,3.48,hall.front-.052],[a,3.48,hall.front-.052]],[1,0,1],uv(0,480,460,230))
}

// 既設の入口模型（sills.js）が扉の内側2.5mに置く仮の壁と縞板だけを隠し、離れる時に戻す。
function provisional(){
  let undo=null
  const inner=(a,c)=>a>4.55&&a<10.45&&c<hall.front-.02&&c> -4.75
  return {
    hide(scene){
      if(undo||!scene)return undo!==null
      const group=scene.getObjectByName('庇と入口　S02')
      if(!group)return false
      const changed=[],hidden=[]
      for(const m of group.children){
        if(m.isInstancedMesh){
          const v=m.instanceMatrix.array
          if(!v)continue
          let dirty=false
          for(let i=0;i<m.count;i++){
            const j=i*16
            if(!inner(v[j+12],v[j+14]))continue
            changed.push([m,j,v.slice(j,j+12)]);v.fill(0,j,j+12);dirty=true
          }
          if(dirty)m.instanceMatrix.needsUpdate=true
        }else if(m.isMesh&&inner(m.position.x,m.position.z)&&m.visible){m.visible=false;hidden.push(m)}
      }
      undo=()=>{
        for(const [m,j,v]of changed)if(m.instanceMatrix?.array){m.instanceMatrix.array.set(v,j);m.instanceMatrix.needsUpdate=true}
        for(const m of hidden)m.visible=true
      }
      return true
    },
    restore(){undo?.();undo=null}
  }
}
const tones=[[.8,.76,.7],[.36,.79,.86],[.7,.87,.95],[.66,.42,.55]],period=26
export function installHall({meshes,light,mobile,terrainMap}){
  const shade=materials(light),near=[],texture=inkSheet(mobile)
  const add=(name,kit,material,range,order=0)=>{
    const m=new T.Mesh(kit.geometry(),material)
    m.name='S02 '+name;m.userData.group=38;m.userData.label='';m.renderOrder=order
    m.matrixAutoUpdate=false
    meshes.push(m);near.push([m,range]);return m
  }
  const room0=builder(),timber=builder(),goods=builder(),cloth=builder(),show=builder(),glass=builder(),ink=builder()
  const loom=weaver(cloth)
  shell(room0);pavilion(timber);lettering(goods);foyer(goods);furniture(goods);standards(goods,loom);textiles(loom);screens(show);glazing(glass)
  const solid=shade.solid
  add('床・腰壁・天井と投影機',room0,solid(),70);add('集成材の架構と階段席',timber,solid(),70);add('標識・什器・国旗',goods,solid(),46)
  add('手織りのマクン',cloth,shade.cloth(),70);add('三面の投影',show,shade.screen(),70)
  add('展示台の透明な覆い',glass,shade.glass(),30,6)
  if(texture){prints(ink);add('場面名と切り文字',ink,shade.print(texture),34,7)}
  const cover=provisional(),glow=shade.uniforms.screenGlow.value
  let hidden=false
  return {
    floor:hallFloor(terrainMap?.ground?(x,z)=>terrainMap.ground(x,z):undefined),
    update(camera,seconds=0){
      if(!hidden)hidden=cover.hide(near[0][0].parent)
      const p=camera.position,[a,c]=room(p.x,p.z)
      const d=Math.hypot(Math.max(0,.3-a,a-12.3),Math.max(0,hall.rear-c,c),Math.max(0,p.y-6))
      // 外からは正面の二つの開口だけが見通し。側面と裏、上空では描かない。
      const seen=c>-2.3?p.y<9:c>hall.rear&&a>.2&&a<12.4&&p.y<7
      for(const [m,range]of near)m.visible=seen&&d<range
      if(!seen||d>70)return
      const s=(seconds/period+.02)%4,i=Math.floor(s),k=Math.max(0,Math.min(1,(s-i-.9)*10))
      shade.uniforms.sequence.value=s
      glow.fromArray(tones[i].map((v,j)=>v+(tones[(i+1)%4][j]-v)*k*k*(3-2*k)))
    },
    dispose(){cover.restore();texture?.dispose()}
  }
}
