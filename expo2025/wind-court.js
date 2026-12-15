// 風の広場マーケットプレイス H 棟。壁面の座標系で測った設備外形。
import * as T from './lib/three.module.min.js'

// 前版で確かめた下段の機器13台。丸い面の中心は確認できたものだけ。
const ground=[
   [-32.08,-30.86,1.2,1.25,.55,[]],[-30.67,-29.45,1.2,1.22,.45,[]],
   [-16.88,-15.83,1.35,1.45,.47,[.72]],[-15.61,-14.58,1.95,1.44,.37,[.58,1.30]],
   [-14.30,-13.25,1.95,1.45,.39,[.58,1.30]],[-13.03,-12,1.95,1.45,.41,[.58,1.30]],
   [-8.48,-7.48,1.95,1.27,.41,[.58,1.30]],[-7.2,-6.18,1.95,1.90,.44,[.58,1.30]],
   [-4.53,-3.49,1.95,1.94,.44,[.60,1.32]],[-3.29,-2.27,1.95,1.40,.46,[.58,1.30]],
   [2.64,3.67,1.95,1.21,.35,[.62,1.36]],[3.82,4.86,.91,1.18,.39,[.54]],[5.2,6.20,.91,1.2,.38,[.54]]]
// 支柱の左右、後列・前列、下の梁上端・上の梁上端、機器両端、前面、上端、丸い部分の中心。
const racks=[
  [-27.58,-26.37,.913,1.385,.315,1.856,-27.45,-26.49,1.334,3.31,[]],
  [-22.89,-21.70,1.36,1.835,.31,1.846,-22.79,-21.79,1.762,3.30,[[-22.48,.655],[-22.49,1.364],[-22.45,2.226],[-22.44,2.938]]],
  [-21.48,-20.27,1.38,1.852,.315,1.85,-21.39,-20.38,1.788,3.31,[[-21.06,.64],[-21.03,1.323],[-21.03,2.235],[-21.02,2.944]]],
  [-20.01,-18.80,1.40,1.882,.32,1.864,-19.90,-18.90,1.828,3.32,[[-19.59,.639],[-19.60,1.337],[-19.54,2.239],[-19.54,2.939]]]
]

export function windBlocked(x,z){
  if(x< -609||x> -576||z< -489||z> -441)return false
  const dx=x+589.29172883,dz=z+472.45450506
  const a=dx*.55384355-dz*.83262075,h=dx*.83262075+dz*.55384355
  if(h<-.14||h>2.16)return false
  for(const [l,r,,f,d]of ground)if(a>l-.13&&a<r+.13&&h>f-d-.14&&h<f+.16)return true
  for(const [l,r,b,f]of racks)if(a>l-.17&&a<r+.17&&h>b-.17&&h<f+.19)return true
  if(a> -21.87&&a< -20.9&&h<.53)return true
  if(a>10.8&&a<13.59&&h>.58&&h<1.59)return true
  return false
}

export function windYard(box,metal,pieces,left,right,b,top){
  windWall(pieces,left,right,b,top)
  corners(pieces,b)
  const inset=pieces(10,new T.CylinderGeometry(.5,.5,1,24))
  const edge=pieces(10,new T.TorusGeometry(.5,.022,6,24))
  function ring(x,y,z,w=.62,hub=false){
    inset(x,y,z+.006,w*.974,.014,w*.974,0x645f54,0,Math.PI/2)
    edge(x,y,z+.017,w,w,w,0x8a8175)
    if(hub)inset(x,y,z+.019,.142,.012,.142,0x80796f,0,Math.PI/2)
  }
  for(const [a,e,y,z,depth,levels]of ground){
    box(a,e,b,y,z-depth,z,0xa69f90,metal)
    for(const k of levels)ring(a+.424,k,z)
  }
  for(const [l,r,p,f,s,t,a,e,z,y,centers]of racks){
    for(const x of [l,r])for(const k of [p,f]){
      box(x-.031,x+.031,b,s-.08,k-.031,k+.031,0x84817c,metal)
      box(x-.031,x+.031,s,t-.08,k-.031,k+.031,0x84817c,metal)
    }
    for(const h of [s,t]){
      for(const k of [p,f])box(l-.038,r+.038,h-.08,h,k-.035,k+.035,0x858684,metal)
      for(const x of [l,r])box(x-.03,x+.03,h-.08,h,p+.035,f-.035,0x858684,metal)
      if(l> -25)for(const x of [a+.20,e-.20])box(x-.042,x+.042,h-.073,h,p+.035,f-.035,0x80817e,metal)
    }
    box(a,e,s,t-.08,p+.004,z,0x999894,metal)
    box(a,e,t,y,p+.004,z,0xaaa9a5,metal)
    for(const [x,k]of centers){
      const m=k<t?s:t,n=k<t?t-.08:y
      const w=Math.min(.584,(Math.min(x-a,e-x,k-m,n-k)-.01)/.522)
      ring(x,k,z,w,true)
    }
  }
  // 3つは前面に傾斜が現れない別の箱。奥行きは隣の曲げ板とは異なる。
  for(const [a,e,c,t,f]of [[-29.19,-28.2,2.54,3.13,.405],[-20.87,-20.46,2.69,3.12,.30],[14.21,14.72,2.60,3.10,.407],[-21.72,-21.04,.15,2.13,.38]])
    box(a,e,c,t,-.003,f,0x606368,metal)
}

// 壁直交断面の最小二乗近似。山間隔125mm、振幅8.57mm、原点からの山のずれ−36mm。
// 棟の角度を二重に変えず、既存面からの凹凸だけを入れる。
function windWall(pieces,l,r,b,t){
  const p=[],n=[],i=[],count=Math.ceil((r-l)/.125*8),k=2*Math.PI/.125
  for(let a=0;a<=count;a++){
    const x=l+(r-l)*a/count,phase=k*(x+.03626)
    const z=.00857*(1+Math.cos(phase))
    const slope=.00857*k*Math.sin(phase),length=Math.hypot(1,slope)
    p.push(x,b,z,x,t,z)
    n.push(slope/length,0,1/length,slope/length,0,1/length)
    if(a<count){
      const v=2*a
      i.push(v,v+2,v+1,v+1,v+2,v+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setIndex(i)
  pieces(10,g)(0,0,0,1,1,1,0x455260)
  // 軒の下面・折れ上がる前縁。見通せない内側は作らない。
  const gutter=[],rim=[[0,t-.033],[.102,t-.041],[.254,t-.109],[.372,t-.114],[.407,t-.108],[.439,t],[0,t]]
  for(let j=1;j<rim.length;j++){
    const [z0,y0]=rim[j-1],[z1,y1]=rim[j]
    gutter.push(l,y0,z0,r,y0,z0,r,y1,z1,l,y0,z0,r,y1,z1,l,y1,z1)
  }
  const edge=new T.BufferGeometry()
  edge.setAttribute('position',new T.Float32BufferAttribute(gutter,3))
  edge.computeVertexNormals()
  pieces(10,edge)(0,0,0,1,1,1,0x566273)
  const shell=[],faces=[]
  for(const x of [-8.61,-.34,8.65]){
    const points=[[b,.14],[3.16,.14],[3.25,.163],[3.36,.247],[3.45,.285],[t-.083,.299]]
    // 連続する断面の輪を共用し、曲がり部にすき間を残さない。
    for(let j=0;j<points.length;j++){
      const [y,z]=points[j],prev=points[Math.max(j-1,0)],next=points[Math.min(j+1,points.length-1)]
      const pitch=Math.atan2(next[1]-prev[1],next[0]-prev[0])
      const start=shell.length/3
      for(let k=0;k<16;k++){
        const theta=k*Math.PI/8,s=.095*Math.sin(theta)
        shell.push(x+.095*Math.cos(theta),y-s*Math.sin(pitch),z+s*Math.cos(pitch))
        if(j){
          const a=start+k,b=start+(k+1)%16
          faces.push(a-16,a,b,b,b-16,a-16)
        }
      }
    }
  }
  const pipe=new T.BufferGeometry()
  pipe.setAttribute('position',new T.Float32BufferAttribute(shell,3))
  pipe.setIndex(faces)
  pipe.computeVertexNormals()
  pieces(10,pipe)(0,0,0,1,1,1,0x505968)
}

// 右の二つの低い外形。高さ別の前面奥行きと各々の実測方向。
function corners(pieces,b){
  const positions=[]
  for(const [x,z,angle,back]of [[11.55,1.369,.058,.765],[12.814,1.376,.143,.886]]){
    const norm=Math.hypot(1,angle)
    const q=[[back-z,b],[-.012,b],[0,.18],[0,.70],[.016,.862],[-.024,.931],[-.102,1.059],[-.182,1.15],[back-z,1.15]]
    const side=u=>q.map(([d,y])=>[x+(u-angle*d)/norm,y,z+(angle*u+d)/norm])
    const l=side(-.604),r=side(.604)
    for(let i=1;i<q.length-1;i++)positions.push(...l[0],...l[i],...l[i+1],...r[0],...r[i+1],...r[i])
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length
      positions.push(...l[i],...r[i],...r[j],...r[j],...l[j],...l[i])
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.computeVertexNormals()
  pieces(10,g)(0,0,0,1,1,1,0x969592)
}
