// 西と北のポップアップステージ。中間/第159回/西と北の舞台/資料/出典.tsv。
// 舞台前の来場者から右が u、手前が v。地盤を高さの原点とする。
import * as T from './lib/three.module.min.js'
import {stageParts} from './east-stage.js'
import {ledPar,sx300,cabinetFinish} from './stage-rig.js'
const V=(...a)=>new T.Vector3(...a)
const up=V(0,1,0),right=V(1,0,0),toward=V(0,0,1)
const both=[-1,1],tau=2*Math.PI
const black=0x141518,steel=0x9c9a95,frost=0xcac8bf,ivory=0xe7e4db,cable=0x37383b,lens=0x4a19982
const angle=Math.PI/180
function placement(name,code,x,z,deg,floor){
  const a=angle*deg,c=Math.cos(a),s=Math.sin(a)
  const world=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c]
  return {name,code,x,z,a,c,s,floor,world}
}
export const popWest=placement('西','A16',-313.673,-169.793,118.47,.915)
export const popNorth=placement('北','B4-4',76.529,-282.790,15.09,1)
function rope(m,p,q,drop,dia,shade,k=8){
  let prev=p
  for(let i=1;i<=k;i++){
    const t=i/k,b=p.clone().lerp(q,t)
    b.y-=4*drop*t*(1-t)
    m.tube(prev,b,dia,shade,5)
    prev=b
  }
}
// 実寸法のトラスに合わせて主弦と斜材を別々に渡す。
function truss(m,f,p,q,width,rod,bays,metal=steel){
  const h=q.clone().sub(p).normalize(),u=(Math.abs(h.y)>.9?right.clone():up.clone()).cross(h).normalize(),v=h.clone().cross(u)
  const pts=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>u.clone().multiplyScalar(i*width*.5).addScaledVector(v,j*width*.5))
  const at=(t,j)=>p.clone().lerp(q,t).add(pts[j%4])
  for(let j=0;j<4;j++){
    m.tube(at(0,j),at(1,j),rod,metal,7)
    for(let i=0;i<bays;i++){
      const s=i%2
      f.tube(at(i/bays,j+s),at((i+1)/bays,j+1-s),rod*.5,metal,4)
    }
    for(const t of [0,1])m.tube(at(t,j),at(t,j+1),rod*.87,metal,5)
  }
}
function stripe(m,p,q,w,h,color){
  const along=q.clone().sub(p),mid=p.clone().lerp(q,.5)
  m.box(mid,along.length(),h,w,color,Math.atan2(along.z,along.x))
}
function basePlate(m,n,x,y,z,r=.139){
  m.box(V(x,y+.01,z),r*2,.02,r*2,steel)
  for(const i of both)for(const j of both){
    const p=V(x+i*r*.77,y+.019,z+j*r*.77)
    n.tube(p,p.clone().addScaledVector(up,.022),.012,cable,6)
  }
}
function flood(m,f,x,y,z,u,v,power=0){
  const mount=V(x,y,z),center=V(x,y-.211,z)
  const aiming=V(u,-1,v).normalize()
  ledPar(m,f,center,aiming,mount,right,lens+(power<<24))
  f.tube(V(x,y+.026,z-.031),V(x,y-.052,z-.031),.008,cable,5)
}
function floorSpeaker(m,f,x,y,z,s){
  const dir=V(-s*.89,.61,-.36).normalize()
  m.box(V(x,y+.036,z),.316,.072,.482,black,.404*s)
  sx300(m,f,V(x,y+.227,z),dir,s)
  const tie=V(x+s*.126,y+.151,z+.072)
  rope(f,tie,V(x+s*.22,y+.015,z+.065),.018,.009,black)
}

// 押縁下の松葉葺き。小束ごとの軸を分散させ、両妻・軒先は白い膜より外まで垂らす。
function pineCover(m,w,d,y,mobile){
  let state=428813
  function rng(){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    return state*2.3283064365386963e-10
  }
  const tone=[0x653542b,0x6787435,0x64b5929,0x662642e,0x643532d,0x674733c,0x6394620]
  const strand=(x,z,ux,uz,fall)=>{
    const length=.153+rng()*.18,width=.026+rng()*.043
    const root=V(x,y(z)+.104+rng()*.033,z)
    const off=V(-uz,0,ux).multiplyScalar(width),end=V(ux,0,uz).multiplyScalar(length)
    const center=root.clone().addScaledVector(end,.49)
    center.y=y(center.z)+.153+rng()*.071
    const tip=root.clone().add(end)
    tip.y=y(tip.z)+.096+rng()*.052-fall
    const t=tone[Math.floor(rng()*tone.length)]
    const a=m.point(root,t)
    m.point(center.clone().sub(off),t);m.point(tip,t);m.point(center.clone().add(off),t)
    m.ids.push(a,a+1,a+2,a,a+2,a+3)
  }
  const n=mobile?1390:2560
  for(let j=0;j<n;j++){
    const x=(rng()*2-1)*w,z=(rng()*2-1)*d
    const a=tau*rng()
    strand(x,z,Math.cos(a),Math.sin(a),0)
  }
  for(const s of both)for(const ax of [0,1]){
    const n=mobile?146:224
    for(let j=0;j<n;j++){
      const z=ax?(j/n*2-1)*d:s*(d-rng()*.138),x=ax?s*(w-rng()*.138):(j/n*2-1)*w
      const yaw=(rng()-.5)*1.58+(ax?0:tau*.25)
      strand(x,z,s*Math.cos(yaw),s*Math.sin(yaw),.065+rng()*.153)
    }
  }
}

// 設計時の前後各7灯から、会期中は前10灯と後4灯に変更。
// 西の実測は06OC95872E。水平座標は灯体の下面で検出、角度は写真をもとに復元した。
const westFront=[-2.45,-1.95,-1.39,-.85,-.31,.25,.77,1.31,1.91,2.49]
const westRear=[-2.18,-1.42,1.44,2.17]
function west(m,f,leaves,mobile){
  const level=popWest.floor
  // 竣工写真のエッジに沿った5段。最下段から続く四周の段を角でつなぐ。
  for(let i=0;i<5;i++){
    const extent=4.8-.3*i,lo=i*level/5-.004,hi=(i+1)*level/5
    const corners=(e,y)=>[V(-e,y,-e),V(e,y,-e),V(e,y,e),V(-e,y,e)]
    const bottom=corners(extent,lo),top=corners(extent,hi),rim=corners(extent-.3,hi)
    for(let j=0;j<4;j++){
      const a=(j+1)%4
      m.quad(bottom[j],top[j],top[a],bottom[a],0x14a95b4)
      if(i===4)continue
      m.quad(top[a],top[j],rim[j],rim[a],0x164a5b6)
    }
    if(i===4)m.quad(...top.reverse(),0x179aebe)
  }
  const wood=0x26f4b33
  // ピン柱の端部は台座と丸太に向かってすぼまる。正面から透ける薄さ。
  for(const j of both){
    const x=j*3.528
    basePlate(m,f,x,level,0,.069)
    const heights=[[.02,.043],[.065,.036],[.085,.022],[.16,.026],[1.22,.044],[2.34,.053],[3.26,.042],[4.245,.019],[4.28,.026],[4.44,.034]]
    for(let i=1;i<heights.length;i++){
      const a=heights[i-1],b=heights[i]
      m.tube(V(x,level+a[0],0),V(x,level+b[0],0),a[1],0x7b5aea3,10,b[1])
    }
    for(const t of [level+.06,level+4.28])f.tube(V(x,t-.009,0),V(x,t+.009,0),.045,0x8c8377,10)
    m.box(V(x,level+4.39,0),.109,.126,.104,0x665745)
    for(const s of both){
      const a=V(x+j*.025,level+4.31,s*.023),b=V(j*10.84,3.06,s*3.62)
      m.tube(a,b,.014,0x666867,6)
      const ax=b.clone().sub(a).normalize()
      f.tube(a.clone().addScaledVector(ax,.237),a.clone().addScaledVector(ax,.75),.024,0xaba99d,7)
    }
  }
  const mid=level+4.645
  m.tube(V(-4.19,mid,0),V(4.18,mid,0),.236,wood,26,.255)
  for(const j of both){
    const x=j<0?-4.19:4.18,r=j<0?.233:.251
    m.tube(V(x,mid,0),V(x+.004*j,mid,0),r,0x3c59b67,24)
    f.box(V(j*3.46,mid+.252,0),.26,.057,.19,0x74716a)
  }
  // 屋根下面は客席側へ下がる。白い張り地、松葉、押縁、吊金物を分離。
  const under=v=>5.876-.108*v
  const membrane=0x5dedad1,fringe=0x650652f
  function skin(xa,xb,z0,z1,pad,col){
    const c=V(xa,under(z0)+pad,z0),d=V(xb,under(z0)+pad,z0)
    const e=V(xb,under(z1)+pad,z1),g=V(xa,under(z1)+pad,z1)
    m.quad(c,d,e,g,col)
    if(pad===0){
      const roof=p=>V(p.x,p.y+.087,p.z)
      for(const [a,b] of [[c,d],[d,e],[e,g],[g,c]])m.quad(a,roof(a),roof(b),b,0x838476)
    }
  }
  const xn=3.89,zn=4.61
  skin(-xn,xn,-zn,zn,0,membrane)
  skin(-xn,xn,-zn,zn,.084,fringe)
  for(let i=-3;i<=3;i++){
    const t=i*xn/3
    m.tube(V(t,under(-zn),-zn),V(t,under(zn),zn),i===0?.022:.011,i===0?steel:0xbeb9ad,6)
    const a=V(t,under(0),0)
    m.tube(V(t,mid+.077,0),a,.044,cable,7)
  }
  const along=(x,z)=>V(x,under(z)+.208,z)
  for(const j of both){
    const x=j*xn
    m.tube(along(x,-zn),along(x,zn),.022,ivory,7)
    m.tube(V(x,under(-zn),-zn),V(x,under(zn),zn),.03,cable,7)
  }
  for(const z of [-zn,-zn*.5,0,zn*.5,zn]){
    m.tube(along(-xn,z),along(xn,z),.021,ivory,7)
    for(let i=-4;i<=4;i++){
      const x=i*xn/4
      f.tube(along(x,z),V(x,under(z)+.021,z),.012,ivory,5)
    }
  }
  for(const z of [zn,-zn])m.tube(V(-xn,under(z),z),V(xn,under(z),z),.024,steel,6)
  for(const [list,z] of [[westFront,3.77],[westRear,-2.48]]){
    const y=under(z)-.103,front=z>0
    m.tube(V(-3.232,y,z),V(3.232,y,z),.026,cable,8)
    f.tube(V(-3.17,y+.034,z),V(3.17,y+.034,z),.011,black,5)
    for(const x of [-3,0,3])m.tube(V(x,y,z),V(x,under(z)+.014,z),.018,steel,6)
    for(let j=0;j<list.length;j++){
      const x=list[j]
      flood(m,f,x,y,z,-.12*x+(j%2===0?.09:-.09),front?-.78:.71)
    }
  }
  // 左右の主スピーカー。側面スピーカーは運営写真で配置を区別する。
  for(const j of both){
    const x=5.397*j,z=3.289
    basePlate(m,f,x,0,z,.312)
    f.box(V(x,.035,z),.48,.045,.47,black)
    truss(m,f,V(x,.045,z),V(x,1.948,z),.266,.023,7,0xbcbeba)
    m.box(V(x,1.978,z),.445,.052,.42,steel)
    sx300(m,f,V(x,2.292,z),V(-.083*j,0,1),0)
    const socket=V(x-.015*j,2.255,z-.17)
    rope(f,socket,V(x,1.957,z-.207),.023,.011,black)
    f.tube(V(x,1.962,z-.19),V(x,.028,z-.16),.011,black,5)
    f.tube(V(x,.02,z-.16),V(x,.02,-.2),.008,black,5)
  }
  pineCover(leaves,xn,zn,under,mobile)
}

// 原平面の4ユニットに点群06OC95880Eを重ねた材芯。各行は u, v, 下端, 上端。
// 断面では吊材は末口約200mm、2.6m。段差は会期の実測から補正。
const lumber=[
  [6.47,8.66,0,1.5],
  [-7.72,9.19,0,1.5],
  [-6.49,9.68,0,3.03],
  [-5.27,10.19,0,1.5],
  [-9.58,11.01,0,1.5],
  [-8.31,11.57,0,3.12],
  [-7.35,11.93,2.19,4.79],
  [-6.46,12.32,0,3.12],
  [-5.28,12.81,0,1.5],
  [-11.42,12.87,0,1.5],
  [-10.21,13.36,0,3.03],
  [6.18,13.52,0,1.5],
  [-9.26,13.74,2.34,4.94],
  [-8.34,14.1,4.29,6.89],
  [-8.34,14.12,0,3.03],
  [-7.41,14.52,2.19,4.79],
  [-6.47,14.91,0,3.03],
  [-5.28,15.41,0,1.5],
  [-11.38,15.48,0,1.5],
  [-10.2,15.94,0,3.12],
  [4.74,16.19,0,1.5],
  [6.06,16.27,0,3.03],
  [-9.23,16.31,2.19,4.79],
  [7.41,16.37,0,1.5],
  [-8.29,16.74,0,3.12],
  [-7.11,17.22,0,1.5],
  [-11.4,18.07,0,1.5],
  [3.58,18.5,0,1.5],
  [-10.19,18.54,0,3.03],
  [4.92,18.59,0,3.12],
  [5.9,18.67,2.12,4.72],
  [6.92,18.71,0,3.12],
  [8.26,18.78,0,1.5],
  [-8.93,19.11,0,1.5],
  [2.45,20.84,0,1.5],
  [3.75,20.92,0,3.12],
  [4.77,20.98,2.19,4.79],
  [5.8,21.04,3.99,6.59],
  [-11.2,21.05,0,1.5],
  [5.8,21.05,0,3.03],
  [6.75,21.1,2.27,4.87],
  [7.73,21.18,0,3.12],
  [9.07,21.25,0,1.5],
  [3.29,23.35,0,1.5],
  [4.59,23.38,0,3.12],
  [5.61,23.42,2.19,4.79],
  [6.62,23.5,0,3.12],
  [7.93,23.61,0,1.5],
  [-0.16,24.21,0,1.5],
  [2.42,24.41,0,1.5],
  [-9.76,24.51,0,1.5],
  [4.23,24.93,0,1.5],
  [-6.78,25.01,0,1.5],
  [0.29,25.45,0,3.12],
  [-4.25,25.6,0,1.5],
  [2.84,25.62,0,3.12],
  [5.47,25.83,0,3.12],
  [-2.11,25.89,0,1.5],
  [-7.53,26.1,0,3.03],
  [0.6,26.4,2.79,5.39],
  [3.17,26.59,2.79,5.39],
  [-5,26.66,0,3.12],
  [6.62,26.78,0,1.5],
  [-8.35,27.19,0,1.5],
  [-1.69,27.2,0,3.12],
  [0.9,27.32,0,3.03],
  [0.91,27.33,5.19,7.79],
  [-3.43,27.38,0,1.5],
  [-5.58,27.46,2.27,4.87],
  [3.5,27.54,0,3.12],
  [-1.34,28.12,2.79,5.39],
  [1.21,28.25,3.02,5.62],
  [-6.18,28.32,0,3.03],
  [3.92,28.81,0,1.5],
  [-3.64,28.89,0,3.12],
  [-1.02,29.05,0,3.12],
  [1.53,29.24,0,3.12],
  [-6.95,29.39,0,1.5],
  [-0.65,30.32,0,1.5],
  [-3.86,30.4,0,1.5],
  [1.97,30.51,0,1.5],
  [-8.3,23.68,0,1],
  [-5.45,7.12,0,1.5],
  [-4.27,7.67,0,1],
  [-3.2,25.88,0,1],
  [-0.6,4.28,0,1],
  [0.81,4.09,0,1],
  [2.4,4.37,0,1],
  [3,24.06,0,1],
  [4,4.79,0,1],
  [4.93,7.26,0,1],
  [6,6.32,0,1.5],
  [6.81,11.44,0,1]
]
const clusters=[
  [13,14,[6,15,22,12],[2,16,28,10],[7,24,19,5]],
  [37,39,[30,40,45,36],[21,41,56,35],[31,46,44,29]],
  [66,65,[59,60,71,70],[53,55,76,75],[55,69,75,64]],
  [68,null,[],[58,61,74,72],[]]
]
function postForest(m,f,mobile){
  const tops=[],feet=[]
  for(let i=0;i<lumber.length;i++){
    const [x,z,lo,hi]=lumber[i]
    const a=V(x,lo||-.032,z),b=V(x+.015*Math.sin(i*1.31),hi,z+.023*Math.cos(i*1.91))
    const c=[0x2876547,0x272543a,0x272533d,0x27e573f,0x2816750][i%5]
    const d=.112+.015*Math.cos(i*3.75)
    tops.push(b.clone().addScaledVector(up,-.096));feet.push(a.clone().addScaledVector(up,.05))
    m.tube(a,b,d+.021,c,mobile?9:13,d)
    m.tube(b,b.clone().addScaledVector(up,.006),d,0x3b3946c,10)
    if(lo){
      m.tube(a.clone().addScaledVector(up,-.015),a.clone().addScaledVector(up,.012),d+.023,0x3f4240,10)
      f.tube(a.clone().addScaledVector(right,-d-.026).addScaledVector(up,.087),a.clone().addScaledVector(right,d+.026).addScaledVector(up,.087),.018,0x676c6b,6)
    }
  }
  function wire(p,q,r=.005){
    const e=q.clone().sub(p),length=e.length()
    if(length<.27)return
    e.normalize()
    m.tube(p,q,r,0x585954,4)
    const a=p.clone().addScaledVector(e,.151)
    f.tube(a,a.clone().addScaledVector(e,.065),.017,0xa09c8e,6)
    if(length>1.15){
      f.tube(p.clone().addScaledVector(e,.267),p.clone().addScaledVector(e,.493),.013,0x969686,6)
      f.tube(p.clone().addScaledVector(e,.41),p.clone().addScaledVector(e,.45),.017,0x656765,5)
    }
  }
  function stay(i,c){
    const p=tops[i],d=p.clone().sub(tops[c]);d.y=0;d.normalize()
    const anchor=V(p.x+d.x*1.2,.07,p.z+d.z*1.2)
    wire(anchor,p,.007)
    f.box(anchor,.124,.14,.125,steel)
    f.box(V(anchor.x,.024,anchor.z),.256,.048,.246,0x75776c)
  }
  for(const [high,base,mid,outer,between] of clusters){
    const ring=mid.length?mid:outer
    for(let j=0;j<ring.length;j++){
      const i=ring[j],next=ring[(j+1)%4]
      wire(tops[i],tops[high])
      wire(feet[high],tops[i])
      if(base===null){
        stay(i,high)
        continue
      }
      for(const k of [base,outer[j],between[j],between[(j+3)%4]]){
        wire(feet[i],tops[k])
        if(k!==base)wire(tops[k],tops[i])
      }
      wire(tops[i],tops[next],.004)
      stay(outer[j],high)
      stay(between[j],high)
    }
  }
}

// 北。竣工後の配置は協会VR RL-in25、点群、機材納入例に合わせる。
// ガイドは5+5+2+2の計画図。取付写真では前縁に4+4、奥に3+3。
function north(m,f,grove,mobile){
  // 床は組立足場上。横から見える筋交いと裏の抜けを残す。
  m.box(V(0,.947,0),9,.106,5.4,0x948179)
  for(const x of [-4.455,-2.72,-.9,.9,2.72,4.455]){
    m.box(V(x,.854,0),.088,.083,5.396,steel)
    for(const z of [-2.644,-.89,.89,2.644]){
      const p=V(x,.031,z)
      basePlate(m,f,x,0,z,.097)
      m.tube(p,V(x,.849,z),.027,steel,7)
      f.tube(V(x,.03,z),V(x,.209,z),.034,cable,7)
      for(const y of [.168,.78])f.tube(V(x,y-.013,z),V(x,y+.014,z),.047,steel,6)
    }
    for(const y of [.211,.797])m.tube(V(x,y,-2.65),V(x,y,2.65),.015,steel,5)
  }
  for(const z of [-2.64,-.89,.89,2.64]){
    for(const y of [.199,.815])m.tube(V(-4.48,y,z),V(4.48,y,z),.018,steel,6)
    for(let k=0;k<5;k++){
      const x=-4.446+1.784*k
      m.tube(V(x,.187,z),V(x+1.784,.784,z),.015,frost,5)
      m.tube(V(x,.784,z),V(x+1.784,.187,z),.015,frost,5)
    }
  }
  for(const side of both){
    const z=side*2.697
    m.box(V(0,.909,z),9,.045,.023,cable)
    m.box(V(0,.984,z),9,.028,.022,0xb1aca3)
    for(let j=1;j<5;j++)f.box(V(-4.5+j*1.8,.95,z),.006,.098,.022,0x594f48)
    f.box(V(0,1.0005,side*.91),8.991,.001,.004,0x635d59)
  }
  const tauRoof=z=>4.925+.202*z
  const frame=0x7b0b0aa
  for(const x of [-4.82,-1.82,1.82,4.82]){
    const edge=Math.abs(x)>2
    for(const z of edge?[-2.953,3.07]:[-2.953]){
      basePlate(m,f,x,0,z,.25)
      truss(m,f,V(x,.03,z),V(x,tauRoof(z)-.073,z),.258,.024,z>0?14:11,frame)
    }
    truss(m,f,V(x,tauRoof(-2.986)-.215,-2.986),V(x,tauRoof(3.09)-.215,3.09),.252,.023,16,frame)
    if(edge)truss(m,f,V(x,3.612,-2.96),V(x,3.612,3.06),.255,.024,15,frame)
  }
  for(const z of [-2.986,3.097]){
    truss(m,f,V(-4.825,tauRoof(z)-.201,z),V(4.825,tauRoof(z)-.201,z),.274,.024,25,frame)
    if(z<0)truss(m,f,V(-4.816,3.61,z),V(4.816,3.61,z),.254,.022,23,frame)
  }
  // 勾配のあるテント。トラス間だけわずかにたわむ。
  const roof=[-4.985,-1.82,1.82,4.985]
  for(let k=0;k<3;k++){
    const pt=(s,z)=>V(roof[k]+(roof[k+1]-roof[k])*s,tauRoof(z)-.074*s*(1-s),z)
    for(let j=0;j<8;j++){
      const a=j/8,b=a+.125
      m.quad(pt(a,-3.134),pt(a,3.242),pt(b,3.242),pt(b,-3.134),0x5e9e7e0)
    }
    for(const s of k?[1]:[0,1])m.tube(pt(s,-3.14),pt(s,3.241),.021,0xada99d,6)
  }
  for(const x of both){
    const pt=(j,y)=>V(x*4.986,tauRoof(j)+y,j)
    m.quad(pt(-3.13,0),pt(3.24,0),pt(3.24,-.382),pt(-3.13,-.382),0x5d8d5d5)
  }
  for(const z of both){
    const v=z<0?-3.138:3.243,y=tauRoof(v)
    m.box(V(0,y-.047,v),9.97,.094,.038,frost)
  }
  for(const s of both){
    // 舞台袖へ降りる階段。全体高さ1m、5段、幅900mm。
    for(let j=0;j<4;j++){
      const x=s*(4.65+.3*j),y=.8-.2*j
      m.box(V(x,y-.037,0),.301,.074,.9,0x806b5c)
      m.box(V(x+s*.137,y-.021,0),.027,.04,.908,steel)
      for(const z of [-.41,.41])f.box(V(x,y-.088,z),.295,.042,.038,steel)
    }
    for(const t of both){
      const a=V(4.49*s,.867,t*.43),b=V(5.697*s,.084,t*.43)
      m.tube(a,b,.048,steel,6)
      basePlate(m,f,5.662*s,0,t*.43,.072)
      m.tube(V(5.66*s,.02,t*.43),V(5.66*s,1.101,t*.43),.021,steel,7)
      m.tube(V(4.475*s,.851,t*.43),V(4.475*s,1.891,t*.43),.021,steel,7)
      m.tube(V(5.735*s,1.051,t*.43),V(4.475*s,1.894,t*.43),.024,cable,9)
    }
    // 主音響は正面隅、演者用は内側のバトンにつり分ける。
    const x=4.808*s
    const p=V(x,3.604,3.09),out=V(5.17*s,3.604,3.09)
    m.tube(p,out,.031,black,7)
    m.tube(V(x,3.932,3.09),out,.022,black,7)
    sx300(m,f,V(5.143*s,3.14,3.09),V(.13*s,-.19,1),0,{pos:out,bar:right})
    const mount=V(4.729*s,3.507,1.647)
    sx300(m,f,V(4.729*s,3.126,1.647),V(-s,-.463,-.28),-s,{pos:mount,bar:toward})
    for(const [z,xx] of [[3.034,[2.405,2.982,3.57,4.176]],[-2.778,[1.98,2.624,3.265]]]){
      const y=tauRoof(z)-.409
      m.tube(V(s*1.694,y,z),V(s*4.47,y,z),.026,black,8)
      for(const dx of [1.74,4.407])m.tube(V(s*dx,y,z),V(s*dx,y+.205,z),.02,steel,6)
      for(const t of xx)flood(m,f,t*s,y,z,-s*(.105*t+.26),z>0?-.812:.68)
    }
  }
  // 背面の単管足場、控え脚とウエイト。会期のイベント固有の懸垂幕は常設しない。
  for(const x of [-4.44,-2.65,-.89,.89,2.65,4.44]){
    basePlate(m,f,x,0,-3.27)
    m.tube(V(x,.014,-3.27),V(x,3.617,-3.27),.023,steel,7)
    for(const y of [.36,1.868,3.223])f.tube(V(x,y,-3.245),V(x,y,-2.825),.023,steel,7)
  }
  for(const y of [.361,1.872,3.226])m.tube(V(-4.7,y,-3.27),V(4.7,y,-3.27),.025,steel,7)
  for(const x of [-3.635,0,3.635]){
    m.tube(V(x,.02,-3.709),V(x,.491,-3.709),.397,0xc1bfb4,16)
    for(const t of both)m.tube(V(x,.323,-3.709),V(x+.756*t,3.234,-3.274),.017,steel,6)
  }
  postForest(grove,f,mobile)
}

function finish(light){
  const m=light.material(9,null,[1,1,1],true)
  const a=popWest,b=popNorth
  m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  if(U.x>9.5){
    ${cabinetFinish}
  }else if(U.x>.5){
    bool western=P.x<0.;
    vec2 within=western?mat2(${a.c},${-a.s},${a.s},${a.c})*(P.xz-vec2(${a.x},${a.z})):
      mat2(${b.c},${-b.s},${b.s},${b.c})*(P.xz-vec2(${b.x},${b.z}));
    if(U.x<1.5){
      vec2 pStage=abs(n.y)>.52?within:vec2((abs(n.x)>.67?P.z:P.x),P.y);
      vec2 q=pStage*4.33;
      vec2 dir=vec2(noise2(q*2.2),noise2(q*2.7+14.))-.5;
      float mask=1.-smoothstep(.011,.086,length(fwidth(pStage)));
      float swirl=noise2(q+dir)+.36*(noise2(q*4.82+2.*dir)-.5)*mask;
      float g=1.-smoothstep(.04,.19,abs(swirl-.56));
      result*=.49+smoothstep(.23,.79,swirl)*.98+g*.08;
      result+=vec3(.038,.063,.069)*g*mask;
    }else if(U.x<2.5){
      vec2 woodLine=western?vec2(within.y+P.y*.69,within.x):vec2(within.x+within.y*.78,P.y);
      float detail=1.-smoothstep(.008,.044,length(fwidth(woodLine)));
      float fibre=noise2(woodLine*vec2(39.,3.7))-.5;
      result*=1.+.53*fibre*detail+.26*(noise2(woodLine*vec2(7.2,1.2))-.5);
    }else if(U.x<3.5){
      if(western){
        vec2 ring=vec2(within.y,P.y-5.56);
        float r=length(ring)+noise2(ring*10.)*.01;
        result*=1.+.15*cos(r*595.)*(1.-smoothstep(.003,.010,fwidth(r)))-.14*exp(-21.*r);
      }
    }else if(U.x<4.5){
      result*=.54;
    }else if(U.x<5.5){
      result+=base*(.037*max(0.,-n.y)+power*.051);
    }else if(U.x<6.5){
      float lay=noise2(within*15.);
      result*=.74+.48*lay;
    }else if(U.x<7.5){
      vec3 rayStage=normalize(cameraPosition-P);
      float k=pow(1.-abs(dot(rayStage,n)),3.);
      result+=vec3(.101,.115,.137)*k*(1.-power*.91);
    }
  }
  if(any(isnan(result))`)
  return m
}

function stageFloor(s,u,v){
  const x=Math.abs(u)
  if(s===popWest){
    if(v< -5.3||v>5.3||x>6.2)return
    if((x-5.397)**2+(v-3.289)**2<.469**2||Math.abs(x-3.528)<.211&&Math.abs(v)<.213)return false
    const r=Math.max(x,Math.abs(v))
    if(r<=4.8)return s.floor*Math.min(5,1+Math.floor((4.8-r+.000001)/.3))/5
    if(x<5.32&&Math.abs(v)<5.32)return 0
  }else{
    if(x>12.2||v< -4.5||v>31.4)return
    if(v>3.6){
      for(const [px,pz,h] of lumber)if(h<1.93&&(u-px)**2+(v-pz)**2<.294**2)return false
      return
    }
    if(v< -2.66&&v> -3.62&&x<5.19||Math.abs(x-4.82)<.319&&v>2.772&&v<3.369)return false
    for(const dx of [-3.635,0,3.635])if((u-dx)**2+(v+3.709)**2<.551**2)return false
    if(x>=4.36&&x<5.801&&Math.abs(Math.abs(v)-.43)<.114)return false
    if(x<=4.5&&v>=-2.7&&v<=2.7)return 1
    if(x>4.5&&x<5.7&&Math.abs(v)<.449)return .2*(4-Math.floor((x-4.5)/.3))
    if(x<6.07&&Math.abs(v)<.58)return 0
  }
}
export function portableStages(scene,light,guide,mobile){
  const group=new T.Group()
  group.name='ポップアップステージ 西・北'
  scene.add(group)
  const mat=finish(light)
  const stages=[popWest,popNorth].map(s=>{
    const node=new T.Group()
    node.name='ポップアップステージ '+s.name
    node.position.set(s.x,0,s.z);node.rotation.y=-s.a
    const item=guide.find(k=>k.code===s.code)
    const westside=s===popWest
    if(item)Object.assign(item,{at:[s.x,s.z],door:[s.world(0,1.67,westside?14.2:13.6),s.world(0,2.94,0)],fov:mobile?82:44,rise:.012})
    group.add(node)
    let trim,stuff
    function build(){
      const m=stageParts(),f=stageParts(),p=stageParts()
      if(westside)west(m,f,p,mobile)
      else north(m,f,p,mobile)
      m.mesh(node,mat,s.name+'・舞台床と屋根、照明、音響')
      trim=f.mesh(node,mat,s.name+'・桟と吊り金物、灯具の細部')
      stuff=p.mesh(node,mat,westside?'西・軒先と上面の松葉':'北・広場の丸太とワイヤー')
    }
    return p=>{
      const d=(p.x-s.x)**2+(p.z-s.z)**2+(p.y-3)**2
      node.visible=d<(mobile?187:326)**2
      if(!node.visible)return
      if(!trim)build()
      trim.visible=d<(mobile?30:54)**2
      stuff.visible=!westside||d<(mobile?59:95)**2
    }
  })
  function access(x,z){
    const s=x<0?popWest:popNorth,dx=x-s.x,dz=z-s.z
    if(dx*dx+dz*dz>(s===popWest?87:1135))return
    return stageFloor(s,dx*s.c+dz*s.s,dz*s.c-dx*s.s)
  }
  return {group,access,update:p=>{for(const stage of stages)stage(p)}}
}
