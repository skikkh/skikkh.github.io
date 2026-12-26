// P13 館内の部材をまとめ、二通りの灯りを頂点へ焼く。
// 一つは客席灯だけの平時、もう一つは 2025年9月の仕込み写真（来場者記事 20250922-35）に写る青い舞台照明。
import * as T from './lib/three.module.min.js'
import {deck,FACE,VEIL,ENTRY} from './hall-p13-plan.js'
export const PAINT=0,FLOOR=1,CLOTH=2,PANEL=3,ROOF=4,METAL=5,LAMP=6,SCREEN=7,BOARDS=8,GLOSS=9
export const rgb=k=>Array.isArray(k)?k:[(k>>16&255)/255,(k>>8&255)/255,(k&255)/255]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// 客席灯。黒い円筒形の灯具を高さ6.1mの管に並べる。列の間隔は写真の見え掛かり、奥行き方向は推定。
export const HOUSE_Y=6.05,houseRows=[17.4,21,25.2,29.6,34],foyerRows=[39.6,43.8,48,52.4],houseCols=[-8.6,-6.7,-4.8,-2.9,-1,.9,2.8,4.7,6.6,8.5]
// 舞台の灯具。[u,y,s,狙いu,y,s,色,強さ,開き]。吊り位置は照明基本プランのY3・Y3.5・Y4の三本。
const DEEP=[.10,.20,1],SKY=[.16,.48,1],VIOLET=[.42,.34,1],WHITE=[.86,.93,1]
export const PIPES=[11.31,14.01,16.71,27.51,32.91],PIPE_Y=5.25
export const wash=[]
for(const [u,a,b] of [[11.31,[-4.67,-2.8,-.93,.93,2.8,4.67],[-3.73,-1.87,0,1.87,3.73]],[14.01,[-4.67,-2.8,-.93,.93,2.8,4.67],[-3.73,-1.87,0,1.87,3.73]]]){
  for(const s of a)wash.push({kind:'mover',u,s,to:[u<12?10.4:12.6,.9,s*.42],c:Math.abs(s)>4?DEEP:VIOLET,e:9,k:.965})
  for(const s of b)wash.push({kind:'par',u,s,to:[u-.35,.9,s*1.06],c:Math.abs(s)>3?DEEP:SKY,e:9,k:.95})
}
// LED脇の三連灯。上手側だけが白く舞台の中央手前へ向く。
export const trios=[-1,1].flatMap(d=>[4.15,4.65,5.15].map(s=>({kind:'trio',u:8.95,y:4.35,s:d*s,to:[13.1,.9,d<0?-.4:3.6],c:d<0?WHITE:DEEP,e:d<0?15:2,k:.945})))
export const beams=[...wash,...trios].map(l=>{
  const p=[l.u,l.y??PIPE_Y-.42,l.s],d=l.to.map((x,i)=>x-p[i]),n=Math.hypot(...d)
  return {...l,p,d:d.map(x=>x/n),far:n}
})
const nearest=(list,x)=>{let best=list[0];for(const v of list)if(Math.abs(v-x)<Math.abs(best-x))best=v;return best}
// 平時。最寄りの灯具と隣の列だけを数え、残りは間接光へまとめる。
function house(u,y,s,a,b,c){
  const foyer=u>VEIL[0]+.15,list=foyer?foyerRows:houseRows
  // 舞台の上は作業灯がある明るさとする（推定）。黒幕、消灯したLED、平台の継ぎ目を見分けられる程度。
  const low=clamp((5.4-y)/.9,0,1)
  if(u<8.6)return .34+.12*Math.max(0,b)+.56*low
  let v=foyer?.62+.10*b+.05*Math.abs(a):.54+.10*b+.05*Math.abs(a)
  if(y>5.6)v*=clamp(1.1-(y-5.6)*.38,.5,1)
  const r0=nearest(list,u),step=r0<u?1:-1,r1=list[list.indexOf(r0)+step],c0=nearest(houseCols,s)
  for(const r of [r0,r1]){
    if(r===undefined)continue
    for(const q of [c0-1.9,c0,c0+1.9]){
      if(Math.abs(q)>8.7)continue
      const x=r-u,h=HOUSE_Y-.3-y,z=q-s,d2=x*x+h*h+z*z
      if(h<.05||d2>90)continue
      const d=Math.sqrt(d2),cone=h/d,lit=(x*a+h*b+z*c)/d
      if(cone>.55&&lit>0)v+=lit*Math.min(1,(cone-.55)*4)*(foyer?7.6:7)/(d2+2)
    }
  }
  return u<16?v*(1+low*clamp(.6-(u-8.6)*.085,0,.6)):v
}
function show(u,y,s,a,b,c,out){
  // 幕と客席へ回る青い返り。舞台から離れるほど弱い。
  const back=u<8?1:Math.exp(-Math.max(0,u-13)/7.5),k=u>VEIL[1]-.05?0:back*(.72+.28*Math.max(0,-a)+.12*b)
  let r=.018+.020*k,g=.024+.075*k,l=.045+.40*k
  if(u<20&&u>7.6)for(const q of beams){
    const x=u-q.p[0],h=y-q.p[1],z=s-q.p[2],d2=x*x+h*h+z*z,d=Math.sqrt(d2)+1e-4
    const cone=(x*q.d[0]+h*q.d[1]+z*q.d[2])/d
    if(cone<q.k)continue
    const lit=-(x*a+h*b+z*c)/d
    if(lit<=0)continue
    const e=q.e*Math.min(1,(cone-q.k)/(1-q.k)*2.2)*(.3+.7*lit)/(d2+4)
    r+=q.c[0]*e;g+=q.c[1]*e;l+=q.c[2]*e
  }
  // 舞台上の霞が背後の黒幕を青く見せる。
  if(u<9.3&&y>.9&&y<6){const e=.62*Math.exp(-((s/5.6)**2))*Math.exp(-(((y-2.6)/2.3)**2));r+=e*.12;g+=e*.42;l+=e*1.05}
  out[0]=r;out[1]=g;out[2]=l
}
const got=[0,0,0]
export function kit(mobile){
  const bins={},m=new T.Matrix4(),nm=new T.Matrix3(),stack=[],q=new T.Vector3(),o=new T.Vector3()
  let bin,steady=null
  const into=name=>{bin=bins[name]??={p:[],n:[],t:[],g:[],i:[]}}
  into('shell')
  // steady を渡すと、焼き込みの代わりにその明るさを使う（ブースの室内灯、点灯面、座席の雛形）。
  function lit(value,fn){const old=steady;steady=value;fn();steady=old}
  function vert(x,y,z,a,b,c,color,kind=PAINT,gain=1){
    q.set(x,y,z).applyMatrix4(m);o.set(a,b,c).applyMatrix3(nm).normalize()
    const k=bin.p.length/3
    bin.p.push(q.x,q.y,q.z);bin.n.push(o.x,o.y,o.z);bin.t.push(color[0],color[1],color[2],kind)
    if(steady){
      const v=typeof steady==='function'?steady(q,o):steady
      bin.g.push(v[0]*gain,v[1]*gain,v[2]*gain,v[3]*gain)
    }else{
      show(q.x,q.y,q.z,o.x,o.y,o.z,got)
      bin.g.push(got[0]*gain,got[1]*gain,got[2]*gain,house(q.x,q.y,q.z,o.x,o.y,o.z)*gain)
    }
    return k
  }
  const tri=(a,b,c)=>bin.i.push(a,b,c)
  function at(x,y,z,turn,fn,pitch=0,roll=0){
    stack.push(m.clone())
    m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,turn,roll,'YXZ')).setPosition(x,y,z));nm.getNormalMatrix(m)
    fn();m.copy(stack.pop());nm.getNormalMatrix(m)
  }
  // p は四隅を一周する順。n は法線、nx・ny は灯りの濃淡を残す分割数。
  function quad(k,p,{n,nx=1,ny=1,kind=PAINT,gain=1}={}){
    const color=rgb(k)
    if(!n){const e=p[1].map((x,i)=>x-p[0][i]),f=p[3].map((x,i)=>x-p[0][i]);n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]}
    const first=bin.p.length/3
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const a=i/nx,b=j/ny,w=[(1-a)*(1-b),a*(1-b),a*b,(1-a)*b]
      const [x,y,z]=[0,1,2].map(t=>p[0][t]*w[0]+p[1][t]*w[1]+p[2][t]*w[2]+p[3][t]*w[3])
      vert(x,y,z,...n,color,kind,gain)
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=first+j*(nx+1)+i;tri(a,a+1,a+nx+2);tri(a,a+nx+2,a+nx+1)}
  }
  // 中心と寸法で置く箱。skip は省く面（x-,x+,y-,y+,z-,z+ の順の番号）。
  function box(k,x,y,z,w,h,d,{kind=PAINT,turn=0,pitch=0,roll=0,skip=[],gain=1}={}){
    const go=()=>{
      const a=w/2,b=h/2,c=d/2,face=[
        [[-1,0,0],[[-a,-b,-c],[-a,-b,c],[-a,b,c],[-a,b,-c]]],[[1,0,0],[[a,-b,c],[a,-b,-c],[a,b,-c],[a,b,c]]],
        [[0,-1,0],[[-a,-b,-c],[a,-b,-c],[a,-b,c],[-a,-b,c]]],[[0,1,0],[[-a,b,c],[a,b,c],[a,b,-c],[-a,b,-c]]],
        [[0,0,-1],[[a,-b,-c],[-a,-b,-c],[-a,b,-c],[a,b,-c]]],[[0,0,1],[[-a,-b,c],[a,-b,c],[a,b,c],[-a,b,c]]]]
      face.forEach(([n,p],i)=>{if(!skip.includes(i))quad(k,p,{n,kind,gain})})
    }
    at(x,y,z,turn,go,pitch,roll)
  }
  const A=new T.Vector3(),B=new T.Vector3(),ax=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
  function rod(k,a,b,r,{n=mobile?4:6,kind=METAL,r1=r,caps=false,gain=1}={}){
    const color=rgb(k)
    A.fromArray(a);B.fromArray(b);ax.subVectors(B,A).normalize()
    side.set(Math.abs(ax.y)>.9?1:0,Math.abs(ax.y)>.9?0:1,0).cross(ax).normalize();up.crossVectors(ax,side)
    const x=side.toArray(),y=up.toArray(),w=ax.toArray(),first=bin.p.length/3
    for(let i=0;i<n;i++){
      const t=2*Math.PI*i/n,c=Math.cos(t),s=Math.sin(t),v=[0,1,2].map(j=>x[j]*c+y[j]*s)
      vert(a[0]+v[0]*r,a[1]+v[1]*r,a[2]+v[2]*r,...v,color,kind,gain);vert(b[0]+v[0]*r1,b[1]+v[1]*r1,b[2]+v[2]*r1,...v,color,kind,gain)
    }
    for(let i=0;i<n;i++){const p=first+2*i,j=first+2*((i+1)%n);tri(p,j,p+1);tri(p+1,j,j+1)}
    if(caps)for(const [e,rr,g] of [[a,r,-1],[b,r1,1]]){
      const s=bin.p.length/3
      for(let i=0;i<n;i++){const t=2*Math.PI*i/n,v=[0,1,2].map(j=>(x[j]*Math.cos(t)+y[j]*Math.sin(t))*rr);vert(e[0]+v[0],e[1]+v[1],e[2]+v[2],w[0]*g,w[1]*g,w[2]*g,color,kind,gain)}
      for(let i=2;i<n;i++)tri(s,s+i-1,s+i)
    }
  }
  const chain=(k,list,r,o)=>{for(let i=1;i<list.length;i++)rod(k,list[i-1],list[i],r,o)}
  // 300mm角のアルミトラス。4本の主管と斜材。
  function truss(a,b,size=.29,k=0xaeb3b8){
    const d=b.map((x,i)=>x-a[i]),l=Math.hypot(...d),w=d.map(x=>x/l)
    const p=Math.abs(w[1])>.9?[1,0,0]:[0,1,0],r=Math.abs(w[1])>.9?[0,0,1]:[w[2],0,-w[0]],h=size/2
    const c=[[-h,-h],[h,-h],[h,h],[-h,h]].map(([i,j])=>[0,1,2].map(t=>p[t]*i+r[t]*j))
    const on=(q,v)=>[0,1,2].map(t=>a[t]+w[t]*v+q[t])
    for(const q of c)rod(k,on(q,0),on(q,l),.025,{n:mobile?4:6})
    const n=Math.max(1,Math.round(l/(mobile?.6:.42)))
    for(let i=0;i<n;i++)for(let f=0;f<4;f++){
      if(mobile&&f%2)continue
      const e=c[f],g=c[(f+1)%4],s=l*i/n,t=l*(i+1)/n
      rod(k,on(i%2?e:g,s),on(i%2?g:e,t),.01,{n:mobile?3:4})
    }
    for(const s of [.004,l-.004])for(let f=0;f<4;f++)rod(k,on(c[f],s),on(c[(f+1)%4],s),.02,{n:4})
  }
  // 変換は数千頂点ごとに区切り、近づく途中のコマを止めない。
  function* geometry(name){
    const b=bins[name],n=b.p.length/3,g=new T.BufferGeometry()
    const nor=new Int8Array(n*4),tone=new Uint8Array(n*4),glow=new Uint16Array(n*4)
    for(let i=0;i<n;i++){
      if(i%3000===2999)yield
      for(let j=0;j<3;j++){nor[i*4+j]=Math.round(b.n[i*3+j]*127);tone[i*4+j]=Math.round(clamp(b.t[i*4+j],0,1)*255)}
      tone[i*4+3]=b.t[i*4+3]
      for(let j=0;j<4;j++)glow[i*4+j]=Math.round(clamp(b.g[i*4+j]/4,0,1)*65535)
    }
    yield
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.p),3))
    g.setAttribute('normal',new T.BufferAttribute(nor,4,true))
    g.setAttribute('tone',new T.BufferAttribute(tone,4,true))
    g.setAttribute('glow',new T.BufferAttribute(glow,4,true))
    g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(b.i):new Uint16Array(b.i),1))
    yield
    g.computeBoundingSphere()
    delete bins[name]
    return g
  }
  return {mobile,into,lit,vert,tri,at,quad,box,rod,chain,truss,geometry,bins,deck,FACE,ENTRY}
}
