// 大屋根リングの下の階段8か所。位置と段の割りは元の測量の形（timber.dat の202番）を0.02mの精度で読み直した。
// 仕上げは協会の360度実写 545・542（北西）、575（西）、603・601（東）、619・621（北東）、657・659（北）。
// 黒い鉄の側桁と蹴込み、灰色の踏み面、折れ板のまま見える裏、踊り場の根太、亜鉛めっきの手すり。
import * as T from './lib/three.module.min.js'
import {thinParts} from './thin-parts.js'
import {zinc,plate,wire} from './ext-r-landing-rails.js'
const steel=0x9b9896,under=0x8b8886,tread=0xc8c9ca,GO=.3,V=(x,y,z)=>new T.Vector3(x,y,z)
// 上る向きを +s にそろえた寸法。a,b=往きと返しの幅の範囲、s1=途中の床の手前、l=その長さ、n=各区間の段の数、
// p=踊り場1の返し側の手前と奥、q=踊り場2の返し側の手前、往き側の手前、奥。
const X={a:[-.30,2.54],b:[-3.91,-1.06],s1:-2.48,l:1.10,p:[3.52,7.20],q:[-3.08,-2.77,-6.45]}
const Y={a:[-.55,2.45],b:[-4.15,-1.16],s1:-2.27,l:1.50,p:[4.04,7.71],q:[-2.56,-2.27,-6.01]}
const Z={a:[-.21,2.47],b:[-3.81,-1.13],s1:-2.72,l:1.10,p:[3.73,7.64],q:[-2.87,-2.56,-5.87]}
// 中心、s 軸の向き、床の高さ（途中の床、踊り場1、踊り場2、上端）、段の数。
// 途中の床の位置と高さは、603・619・545・657 の実写の角から逆算した（床から1.62mか1.90m）。3Dの木組みは床から約0.5m高い所と
// 0.35m低い所があるので、上の踊り場は木組みに合わせ、差は途中の床から踊り場1までの段の数で合わせる。
const sites=[
  [X,-330.939,45.115,-.1340,-.9910,[1.90,5.20,8.88,12.56],[11,20,22,22]],
  [X,-255.891,-214.658,.6429,-.7659,[1.90,5.09,8.77,12.45],[11,19,22,22]],
  [X,9.039,-333.879,-.9996,-.0282,[1.90,4.27,7.95,11.63],[11,14,22,22]],
  // 南西と南は近い実写がなく、元の形のまま。南東は、下端が他と同じく浮いていた形なので北西にならう（推定）。
  [Y,-235.517,237.075,-.7071,-.7071,[2.47,5.23,8.96,12.53],[14,16,22,21]],
  [Y,80.719,324.282,-.9707,.2402,[2.47,5.23,8.96,12.53],[14,16,22,21]],
  [{...Y,s1:-2.49,l:1.10,a:[-.52,2.47],b:[-4.12,-1.13],p:[3.82,7.47],q:[-2.78,-2.49,-6.24]},225.714,246.382,.7366,-.6763,[1.90,5.23,8.96,12.53],[11,20,22,21]],
  [Z,283.929,-175.886,-.5276,-.8495,[1.62,5.01,8.69,12.37],[9,20,22,22]],
  [Z,333.790,11.583,-.0375,.9993,[1.62,5.14,8.82,12.50],[9,21,22,22]]
]
// 最下段までの段の数。床との差が1段分に収まるよう決める。
const lowSteps=y=>Math.max(1,Math.round(y/.16)-1)
// 階段の前の点状ブロック。幅2.7m（9枚）、奥行き30cm。下は最初の段の45cm手前（657、545、619、603）、
// 上は最後の段から渡した板の先（758-3）。西、南西、南、南東は近い実写がなく、同じ形とした推定。
export const stairPads=upper=>sites.map(([k,x,z,ux,uz,[y0,,,top]],i)=>{
  const turn=-uz*x+ux*z>0?1:-1,rx=-uz*turn,rz=ux*turn,r=(k.a[0]+k.a[1])/2
  const s=upper?k.q[1]+GO*sites[i][6][3]+.70:k.s1-GO*lowSteps(y0)-.45
  return {pos:[x+ux*s+rx*r,z+uz*s+rz*r],along:[ux,uz],lateral:[rx,rz],tiles:9,detached:true,level:upper?top+.006:undefined}
})
export function ringStairs(scene,light,ring){
  const old=ring.find(m=>m.userData.group===202)
  if(old?.geometry.index.count!==5984*3)throw Error('リング下の階段の位置を再照合してください')
  old.removeFromParent()
  clearNet(ring.find(m=>m.userData.group===200).geometry)
  const solid=light.material(5,null,[1,1,1]),thin=thinParts(light.material(5,null,[1,1,1]),'rail')
  const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,8,1),prism=new T.CylinderGeometry(.5,.5,1,4,1,true),color=new T.Color()
  for(const [k,x,z,ux,uz,[y0,y1,y2,top],n]of sites){
    // r 軸はリングの外向き。
    const o=Math.hypot(x,z),turn=(-uz*x+ux*z)/o>0?1:-1,rx=-uz*turn,rz=ux*turn
    const at=(s,y,r)=>V(x+ux*s+rx*r,y,z+uz*s+rz*r),U=V(ux,0,uz),R=V(rx,0,rz),up=V(0,1,0)
    const lots={solid:[],grip:[],mesh:[]}
    // 中心 c、3軸の向きと長さ。右手系にそろえる。
    const box=(c,a,la,b,lb,hex,to='solid')=>{
      const n=a.clone().cross(b)
      lots[to].push([new T.Matrix4().makeBasis(a.clone().multiplyScalar(la[0]),b.clone().multiplyScalar(la[1]),n.multiplyScalar(lb)).setPosition(c),hex])
    }
    // s 方向 [s0,s1]、r 方向 [r0,r1]、上面 y、厚さ h の水平な板。
    const slab=(s0,s1,r0,r1,y,h,hex)=>box(at((s0+s1)/2,y-h/2,(r0+r1)/2),U,[Math.abs(s1-s0),h],up,Math.abs(r1-r0),hex)
    const rod=(a,b,d,hex,to='grip')=>{
      const y=b.clone().sub(a),L=y.length();y.divideScalar(L)
      const q=Math.abs(y.y)>.95?U.clone():up.clone();q.addScaledVector(y,-q.dot(y)).normalize()
      lots[to].push([new T.Matrix4().makeBasis(q.clone().multiplyScalar(d),y.clone().multiplyScalar(L),q.clone().cross(y).multiplyScalar(d)).setPosition(a.clone().lerp(b,.5)),hex])
    }
    // 段の列。手前の縁 s、手前の床の高さ y、奥の床の高さ yn、向き d、段の数 n、幅。
    function flight(s,y,yn,d,n,[r0,r1]){
      const rise=(yn-y)/(n+1)
      for(let i=0;i<=n;i++){
        const f=s+d*GO*i,h=y+rise*(i+1)
        box(at(f+d*.008,h-rise/2-.012,(r0+r1)/2),U,[.012,rise-.024],up,r1-r0-.03,steel)
        if(i<n)slab(f-d*.012,f+d*(GO+.012),r0+.012,r1-.012,h,.024,tread)
      }
      // 側桁。段鼻の線の少し上から、下へ30cm。
      const a=at(s-d*.05,y+rise,0),b=at(s+d*GO*n,y+rise*(n+1),0),t=b.clone().sub(a),L=t.length();t.divideScalar(L)
      const w=t.clone().cross(R).normalize();if(w.y<0)w.negate()
      for(const r of [r0,r1])box(a.clone().lerp(b,.5).addScaledVector(R,r).addScaledVector(w,-.125),t,[L+.10,.31],w,.016,steel)
    }
    // 床。上面、周りの桁、裏の板と根太。
    function floor(s0,s1,r0,r1,y){
      slab(s0,s1,r0,r1,y,.024,tread);slab(s0,s1,r0+.02,r1-.02,y-.03,.016,under)
      for(const s of [s0,s1])slab(s-.008,s+.008,r0,r1,y-.02,.27,steel)
      for(const r of [r0,r1])slab(s0,s1,r-.008,r+.008,y+.03,.32,steel)
      const n=Math.max(1,Math.round((r1-r0)/.45))
      for(let i=1;i<n;i++)slab(s0,s1,r0+(r1-r0)*i/n-.03,r0+(r1-r0)*i/n+.03,y-.045,.11,under)
    }
    const [,n1,n2,n3]=n,[a0,a1]=k.a,[b0,b1]=k.b
    // 南西と南は元の形で最下段が高さ0.2m。床（高さ0）との差が1段分に収まるよう数を決める。
    const m=lowSteps(y0),s1=k.s1,s0=s1-GO*m,low=y0/(m+1),s2=s1+k.l,s3=s2+GO*n1,end=k.q[1]+GO*n3
    flight(s0,0,y0,1,m,k.a);floor(s1,s2,a0,a1,y0)
    flight(s2,y0,y1,1,n1,k.a);floor(Math.max(s3,k.p[0]),k.p[1],b0,a1,y1)
    if(s3-k.p[0]>.05)floor(k.p[0],s3,b0,b1,y1);else if(k.p[0]-s3>.05)floor(s3,k.p[0],a0,a1,y1)
    flight(k.p[0],y1,y2,-1,n2,k.b);floor(k.q[2],Math.min(k.q[0],k.q[1]),b0,a1,y2);if(k.q[1]-k.q[0]>.05)floor(k.q[0],k.q[1],a0,a1,y2)
    flight(k.q[1],y2,top,1,n3,k.a);floor(end,end+.33,a0,a1,top)
    // 手すりの線。段の区間は段鼻の線に沿う。
    const e=.03,turnS=Math.max(s3,k.p[0])+.08,inner=[[s0,low,a0-e],[s1,y0,a0-e],[s2-.15,y0,a0-e],[s3,y1,a0-e],[turnS,y1,a0-e],[turnS,y1,b1+e],[k.p[0]+.15,y1,b1+e],[k.q[0],y2,b1+e],[k.q[0]-.08,y2,b1+e],[k.q[0]-.08,y2,a0-e],[k.q[1]-.15,y2,a0-e],[end,top,a0-e],[end+.62,top,a0-e]]
    const outer=[[s0,low,a1+e],[s1,y0,a1+e],[s2-.15,y0,a1+e],[s3,y1,a1+e],[k.p[1]+e,y1,a1+e],[k.p[1]+e,y1,b0-e],[k.p[0]+.15,y1,b0-e],[k.q[0],y2,b0-e],[k.q[2]-e,y2,b0-e],[k.q[2]-e,y2,a1+e],[k.q[1]-.15,y2,a1+e],[end,top,a1+e]]
    for(const [line,side]of [[inner,1],[outer,-1]])for(let i=1;i<line.length;i++){
      const p=line[i-1],q=line[i],a=at(...p),b=at(...q),run=Math.hypot(b.x-a.x,b.z-a.z);if(run<.05)continue
      // 握り棒は歩く側へ9cm。踊り場の奥と吹抜けの側は s 方向へ寄せる。
      const cross=Math.abs(p[2]-q[2])>.1,mid=(p[0]+q[0])/2,off=cross?U.clone().multiplyScalar(side*(mid>0?1:-1)*.09):R.clone().multiplyScalar(side*(p[2]>-.8?1:-1)*.09)
      const lift=(v,h,o=0)=>v.clone().addScaledVector(up,h).addScaledVector(off,o)
      rod(lift(a,1.10),lift(b,1.10),.034,zinc);rod(lift(a,.12),lift(b,.12),.022,zinc)
      for(const h of [.85,.65])rod(lift(a,h,1),lift(b,h,1),.034,zinc)
      const posts=Math.max(1,Math.round(run/1.3)),cells=Math.max(1,Math.round(run/.085)),t=V(b.x-a.x,0,b.z-a.z).divideScalar(run),n=off.clone().normalize()
      for(let j=0;j<=posts;j++){
        if(j===posts&&i<line.length-1)continue
        const c=a.clone().lerp(b,j/posts)
        box(lift(c,.42),t,[.012,1.36],up,.065,plate)
        for(const h of [.85,.65])box(lift(c,h-.03,.5),t,[.010,.012],up,.09,plate)
      }
      // 菱形の網。下の横材から上の横材へ斜めに渡し、両端で切る。
      const lean=.49/run
      for(let j=-Math.floor(lean*cells);j<cells;j++)for(const flip of [0,1]){
        const u=j/cells,v=u+lean,f0=Math.max(0,-u/lean),f1=Math.min(1,(1-u)/lean)
        if(f1-f0<.03)continue
        const point=f=>{const w=u+(v-u)*f;return lift(a.clone().lerp(b,flip?1-w:w),.12+.98*f)}
        rod(point(f0),point(f1),.0026,wire,'mesh')
      }
    }
    const g=new T.Group(),near=new T.Group();g.name='大屋根リングの階段';g.add(near)
    for(const [name,list]of Object.entries(lots)){
      const m=new T.InstancedMesh(name==='solid'?cube:name==='grip'?pipe:prism,name==='solid'?solid:thin,list.length)
      list.forEach(([matrix,hex],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color.setHex(hex))})
      m.computeBoundingBox();m.computeBoundingSphere();m.name='大屋根リングの階段・'+{solid:'鋼材',grip:'手すり',mesh:'網'}[name]
      if(name!=='solid')m.renderOrder=name==='grip'?.02:.01
      // 網は離れると見えないので、40mより遠い所では描かない。
      if(name==='mesh'){const lod=new T.LOD(),c=m.boundingSphere.center.clone();lod.position.copy(c);m.position.copy(c).negate();lod.addLevel(m,0);lod.addLevel(new T.Object3D(),40);g.add(lod)}
      else g.add(m)
    }
    scene.add(g)
  }
}
// 階段の手すりにあった、ほぼ不透明の古い網の面を外す。屋上の高さの柵は残す。
function clearNet(geometry){
  const p=geometry.attributes.position,index=geometry.index.array,keep=new index.constructor(index.length)
  let m=0
  for(let i=0;i<index.length;i+=3){
    const v=[index[i],index[i+1],index[i+2]]
    const drop=sites.some(([k,x,z,ux,uz,[,,,top]])=>{
      if(Math.abs(p.getX(v[0])-x)>10||Math.abs(p.getZ(v[0])-z)>10)return false
      const o=Math.hypot(x,z),turn=(-uz*x+ux*z)/o>0?1:-1
      let low=99
      for(const j of v){
        const dx=p.getX(j)-x,dz=p.getZ(j)-z,s=dx*ux+dz*uz,r=(-dx*uz+dz*ux)*turn
        if(s<-7||s>8.2||r<-4.7||r>3||p.getY(j)>top+1.4)return false
        low=Math.min(low,p.getY(j))
      }
      return low<top-.3
    })
    if(!drop)for(const j of v)keep[m++]=j
  }
  const n=(index.length-m)/3
  if(n<1000||n>1700)throw Error('階段の古い網の位置を再照合してください '+n)
  geometry.setIndex(new T.BufferAttribute(keep.slice(0,m),1))
}
