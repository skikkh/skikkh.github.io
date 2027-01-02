// らぽっぽファームの植栽。高設のいちご棚、さつまいもの苗、西の格子のりんご。葉はまとめて1回で描く。
// 時期は公式の全景と春の店頭写真に合わせる（秋の写真では中央の棚がさつまいものつるに替わる）。
import * as T from './lib/three.module.min.js'
import {F,place} from './hall-b18-1-plan.js'
import {K,builder,hex} from './hall-b18-1-kit.js'
import {R} from './hall-b18-1-print.js'

const FILM=0x1c1c1f,POT=0x202123,GUTTER=0x4d5250,POLE=0x352c2a,BARK=0x6b5140
const noise=seed=>()=>(seed=(seed*48271)%2147483647)/2147483647
// 三つ葉の株。1株分を小さく作り、置き場所ごとに回して使う。
function clump(mobile){
  const b=builder((u,y,v)=>[u,y,v]),rnd=noise(91),n=mobile?6:9
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+rnd()*.5,lift=.25+rnd()*.75,r=.075+.075*rnd(),x=Math.cos(a)*r,z=Math.sin(a)*r,y=.03+.13*lift
    for(const q of [-1,0,1]){
      const t=a+q*1.05,l=.062+.016*rnd(),w=l*.72,dx=Math.cos(t),dz=Math.sin(t),droop=-.35+.5*lift-Math.abs(q)*.12
      const at=(f,s,h)=>[x+dx*l*f-dz*w*s,y+l*f*droop+h,z+dz*l*f+dx*w*s],c=[.90+.14*rnd(),.94+.12*rnd(),.86]
      // 丸みのある卵形の小葉。中央の筋で浅く折れ、縁は少し下がる
      const root=at(0,0,0),tip=at(1.12,0,-.006),mid=at(.62,0,-.004)
      for(const e of [1,-1]){const p=at(.34,.46*e,.013),q=at(.82,.52*e,.008),d=c.map(k=>k*(e>0?1:.90));b.face(K.leaf,d,e>0?[root,p,mid]:[root,mid,p]);b.face(K.leaf,d,e>0?[mid,p,q]:[mid,q,p]);b.face(K.leaf,d,e>0?[mid,q,tip]:[mid,tip,q])}
    }
  }
  return b.geometry()
}
function bush(list,rnd,[u,y,v],scale,tone){list.push([u,y,v,rnd()*6.28,scale,(rnd()-.5)*.7,tone])}
const GREEN=[0x5d7f35,0x749645,0x4d7232,0x88a953,0x668a40,0x97984d],FADED=[0x8f7f45,0xa08a5e,0x77813c,0x8b6b4a],APPLE=[0x6f9a45,0x84ad55,0x5c8a3c]
export function plants(b,mobile){
  const rnd=noise(4177),leaves=[],dense=mobile?.52:1
  const pick=l=>l[Math.floor(rnd()*l.length)]
  // 葉の奥の暗がり。向こう側が透けないように、葉より内側へ低い山形を通す。
  function core(a,c,y,half,h){
    const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(2,Math.round(L/.3)),nu=-(c[1]-a[1])/L,nv=(c[0]-a[0])/L
    let last=null
    for(let i=0;i<=n;i++){
      const t=i/n,k=i&&i<n?.82+.3*rnd():.3,at=(s,q)=>[a[0]+(c[0]-a[0])*t+nu*s*half*k,y+q*h*k,a[1]+(c[1]-a[1])*t+nv*s*half*k],ring=[at(-1.05,-.12),at(-.9,.45),at(-.3,.92),at(.35,.9),at(.92,.42),at(1.05,-.12)]
      if(last)for(let j=0;j<5;j++)b.face(K.paint,(i+j)%3?0x18200f:0x1f2913,[last[j],last[j+1],ring[j+1],ring[j]])
      last=ring
    }
  }
  // 棚。path は棚の両端、y は樋の高さ、ground は脚の足元。
  function shelf(a,c,y,ground,width,per,height=.36){
    const L=Math.hypot(c[0]-a[0],c[1]-a[1]),du=(c[0]-a[0])/L,dv=(c[1]-a[1])/L,yaw=Math.atan2(du,dv)
    b.at([(a[0]+c[0])/2,y,(a[1]+c[1])/2],yaw,()=>{
      b.box(K.paint,GUTTER,-L/2,L/2,-.13,-.01,-.13,.13);b.box(K.film,FILM,-L/2,L/2,-.01,.012,-.145,.145)
      const n=Math.ceil(L/.95)
      for(let i=0;i<=n;i++){const x=-L/2+.05+(L-.1)*i/n;for(const z of [-.12,.12])b.pipe(K.metal,POLE,[[x,ground-y,z],[x,-.02,z]],.0125,5);b.pipe(K.metal,POLE,[[x,-.15,-.12],[x,-.15,.12]],.011,4)}
      for(const z of [-.15,.15])b.pipe(K.metal,POLE,[[-L/2,-.05,z],[L/2,-.05,z]],.009,4)
    })
    core([a[0]+du*.1,a[1]+dv*.1],[c[0]-du*.1,c[1]-dv*.1],y,width*.33,height*.72)
    const total=Math.round(L*per*dense)
    for(let i=0;i<total;i++){
      const t=(i+rnd())/total,side=(rnd()*2-1),edge=Math.abs(side),s=side*width/2
      const h=y+.02+(1-edge*edge)*height*(.25+.75*rnd())-(edge>.6?.26*rnd():0)
      bush(leaves,rnd,[a[0]+du*L*t-dv*s,h,a[1]+dv*L*t+du*s],(mobile?1.5:1.10)+.4*rnd(),pick(GREEN))
    }
    // 樋の両脇へ垂れる古い葉。樋が隠れ、下ほど黄色や茶色が混じる（来場者の写真 4月19日と5月4日）
    const old=Math.round(L*(mobile?11:36))
    for(let i=0;i<old;i++){const t=(i+rnd())/old,q=rnd(),s=(i%2?-1:1)*(width*.40+.09*rnd());leaves.push([a[0]+du*L*t-dv*s,y+.12-.38*q*q-.06*rnd(),a[1]+dv*L*t+du*s,rnd()*6.28,(mobile?1.3:.92)+.35*rnd(),(rnd()<.5?-1:1)*(.45+.75*rnd()),pick(q>.66&&rnd()<.45?FADED:GREEN)])}
    // 樋の縁から下がる実と、葉の上の白い花
    const f=Math.round(L*(mobile?3:7))
    for(let i=0;i<f;i++){
      const t=rnd(),s=(rnd()<.5?-1:1)*(width*.44+.05*rnd()),h=y-.04-.17*rnd(),p=[a[0]+du*L*t-dv*s,h,a[1]+dv*L*t+du*s],ripe=rnd()<.72
      const r=.015+.008*rnd();b.lathe(K.paint,ripe?0xc92634:0xd9cf9c,p,[[0,-r*1.5],[r,-r*.1],[r*.8,r*.7],[0,r*.9]],5)
      b.pipe(K.paint,0x7f9a4c,[[p[0],p[1]+r,p[2]],[p[0]+dv*.02*Math.sign(s),y+.05,p[2]-du*.02*Math.sign(s)]],.0025,3)
      const q=rnd(),z=(rnd()*2-1)*width*.42,k=[a[0]+du*L*q-dv*z,y+height*(.75+.35*rnd()),a[1]+dv*L*q+du*z],w=.02
      b.face(K.paint,0xf6f4ec,[[k[0]-w,k[1],k[2]],[k[0],k[1]+.008,k[2]+w],[k[0]+w,k[1],k[2]],[k[0],k[1]+.008,k[2]-w]])
      b.face(K.paint,0xe3bf48,[[k[0]-.007,k[1]+.008,k[2]],[k[0],k[1]+.011,k[2]+.007],[k[0]+.007,k[1]+.008,k[2]],[k[0],k[1]+.011,k[2]-.007]])
    }
  }
  // 黒い敷きビニールと、その上の小さなさつまいもの苗
  function bed(u0,u1,v0,v1,y,rows,gap){
    b.face(K.film,FILM,[[u0,y,v0],[u0,y,v1],[u1,y,v1],[u1,y,v0]])
    const long=u1-u0>v1-v0,L=long?u1-u0:v1-v0
    for(const r of rows)for(let t=.25;t<L-.1;t+=gap*(mobile?1.8:1))bush(leaves,rnd,long?[u0+t,y,r]:[r,y,v0+t],.62+.3*rnd(),pick([0x6d9a44,0x86ad52,0x7a8f3f]))
  }
  bed(-8.64,-7.81,-5.04,3.31,.742,[-8.47],.42);shelf([-8.08,-4.9],[-8.08,3.2],1.04,.74,.52,42)
  // 横幕の上に並ぶ、緑の細い弓形の支柱
  for(let v=-4.75;v<3.3;v+=.98)b.pipe(K.paint,0x2c7a58,[[-8.60,.74,v],[-8.61,1.02,v+.01],[-8.55,1.26,v+.02],[-8.40,1.42,v+.03],[-8.16,1.50,v+.03],[-7.94,1.44,v+.03],[-7.84,1.26,v+.02],[-7.82,.74,v]],.0045,5)
  bed(-5.16,1.67,4.67,5.58,.742,[5.4],.46);shelf([-5.05,5.02],[1.6,5.02],1.04,.74,.5,24)
  // 中央。鉄かごの栽培箱を2列、いちごの棚を載せる。
  for(const u of [-2.52,-.88]){
    const a=-2.32,c=.52,w=.44,top=F+.62
    b.box(K.film,u<-1?0x232326:0xdadad4,u-w+.02,u+w-.02,F+.05,top-.03,a+.02,c-.02,0,'yY')
    for(const y of [F+.04,F+.33,top])for(const s of [-1,1]){b.pipe(K.metal,0x9b9f9d,[[u+s*w,y,a],[u+s*w,y,c]],.011,4);b.pipe(K.metal,0x9b9f9d,[[u-w,y,s<0?a:c],[u+w,y,s<0?a:c]],.011,4)}
    for(let v=a;v<=c+.01;v+=(c-a)/(mobile?6:14))for(const s of [-1,1])b.pipe(K.metal,0x9b9f9d,[[u+s*w,F+.03,v],[u+s*w,top,v]],.008,4)
    bed(u-w+.02,u+w-.02,a+.02,c-.02,top-.02,[u-.3,u+.3],.5);shelf([u,a+.08],[u,c-.08],F+.86,top-.02,.62,30,.4)
  }
  // 西の塀の上。鉢の列といちご、その後ろに細いりんごの木と赤い筆記体の網。
  bed(-7.46,4.1,-8.6,-7.62,1.05,[],1)
  for(let u=-7.2;u<4;u+=mobile?.7:.36)b.lathe(K.paint,POT,[u,1.05,-7.92],[[.085,0],[.115,.2],[.12,.2],[.105,.18],[0,.18]],8)
  core([-7.35,-7.92],[3.95,-7.92],1.2,.17,.36)
  const wall=Math.round(11.3*(mobile?11:21))
  for(let i=0;i<wall;i++)bush(leaves,rnd,[-7.35+11.3*(i+rnd())/wall,1.22+.42*rnd(),-7.92+(rnd()-.5)*.42],1.2+.4*rnd(),pick(GREEN))
  for(let i=0;i<=6;i++){const u=-7.42+i*1.9;b.pipe(K.metal,0x7f8a86,[[u,1.04,-8.42],[u,4.05,-8.42]],.017,6)}
  for(const y of [1.95,2.65,3.35,4.0])b.pipe(K.metal,0x9aa39f,[[-7.42,y,-8.42],[3.98,y,-8.42]],.006,3)
  for(let i=0;i<13;i++){
    const u=-7.05+i*.89+(rnd()-.5)*.2,h=2.35+rnd()*.75,v=-8.3,path=[]
    for(let j=0;j<=5;j++)path.push([u+(rnd()-.5)*.1,1.04+h*j/5,v+(rnd()-.5)*.07])
    b.pipe(K.paint,BARK,path,.014,5)
    const n=mobile?9:19
    for(let j=0;j<n;j++){const t=.12+.88*(j+rnd())/n,s=(rnd()-.5)*(.95-.6*t);if(j%3===0)b.pipe(K.paint,BARK,[[u,1.04+h*t-.1,v],[u+s,1.04+h*t,v+.05]],.006,3);bush(leaves,rnd,[u+s,1.0+h*t,v+(rnd()-.3)*.25],.85+.4*rnd(),pick(APPLE))}
    if(i%3===1)for(let j=0;j<3;j++)b.lathe(K.paint,0xb93a34,[u+(rnd()-.5)*.4,1.7+rnd()*1.1,v+.12],[[0,-.034],[.032,-.018],[.036,.008],[.02,.03],[0,.024]],8)
  }
  const net=(u,y,w,r)=>b.print([[u,y,-8.45],[u,y,-8.45],[u,y,-8.45],[u,y,-8.45]].map((p,i)=>[p[0]+(i===1||i===2?w:0),p[1]+(i>1?w*.19:0),p[2]]),r)
  net(-7.3,2.72,3.5,R.scriptA);net(-7.3,2.02,3.9,R.scriptB);net(-.25,2.72,3.5,R.scriptA);net(-.25,2.02,3.9,R.scriptB)
  // 正面の花壇に立つ品種の札
  b.box(K.paint,0x4a3a30,-8.655,-8.645,.74,.86,.92,.94);b.box(K.paint,0x4a3a30,-8.655,-8.645,.74,.86,1.40,1.42)
  b.box(K.paint,0xe9e2d4,-8.652,-8.64,.84,1.0,.85,1.49,0,'u');b.print([[-8.653,.84,.85],[-8.653,.84,1.49],[-8.653,1.0,1.49],[-8.653,1.0,.85]],R.gold)
  return leaves
}
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3(),C=new T.Color()
export function foliage(list,material,mobile){
  const mesh=new T.InstancedMesh(clump(mobile),material,list.length);mesh.name='らぽっぽファームの葉'
  list.forEach(([u,y,v,a,s,tilt,tone],i)=>{
    E.set(tilt,a,tilt*.6);M.compose(P.fromArray(place(u,y,v)),Q.setFromEuler(E),S.setScalar(s));mesh.setMatrixAt(i,M)
    const c=hex(tone);mesh.setColorAt(i,C.setRGB(c[0],c[1],c[2],T.LinearSRGBColorSpace))
  })
  mesh.computeBoundingSphere();return mesh
}
export function lamps(list,material){
  const b=builder((u,y,v)=>[u,y,v])
  b.lathe(K.paint,0x232020,[0,0,0],[[.0,.012],[.013,.01],[.014,-.03],[.0,-.03]],6)
  b.lathe(K.bulb,0xfff3d6,[0,0,0],[[.013,-.028],[.026,-.052],[.027,-.066],[.015,-.086],[0,-.09]],7)
  const mesh=new T.InstancedMesh(b.geometry(),material,list.length);mesh.name='らぽっぽファームの電球'
  list.forEach((p,i)=>mesh.setMatrixAt(i,M.makeTranslation(...place(...p))))
  mesh.computeBoundingSphere();return mesh
}
