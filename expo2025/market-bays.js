// 169、くら寿司・団体休憩所側。元の上部標章と端部、反対側の入口は維持。
// 圧縮後の三角形2枚を照合し、標章の矩形だけ元のUVで残す。軒下の壁は実測の奥行差で後退。
import * as T from './lib/three.module.min.js'
const X=-728.809,Z=-524.317,dx=-.55555464,dz=.83148003
const eave=4.405,edge=11.154,wall=edge-.72,half=20.383
const mark=[.56,1.91,5.35,6.69],top=7.25
function recess(g){
  const p=g.attributes.position,ix=g.index.array,cut=[],corners=new Map()
  function corner(i){
    const x=p.getX(i)-X,z=p.getZ(i)-Z
    const u=x*dx+z*dz,v=z*dx-x*dz,h=p.getY(i)
    if(Math.abs(v-edge)>.017||Math.abs(Math.abs(u)-half)>.012||Math.min(Math.abs(h-top),Math.abs(h+.025))>.015)return
    return (h>0?2:0)+(u>0?1:0)
  }
  for(let j=0;j<ix.length;j+=3){
    const ids=[ix[j],ix[j+1],ix[j+2]],c=ids.map(corner)
    if(c.includes(undefined)||new Set(c).size!==3)continue
    cut.push(j)
    c.forEach((k,i)=>corners.set(k,ids[i]))
  }
  if(cut.length!==2||corners.size!==4)return false
  const [a,b,l,h]=mark,rect=[[a,l],[b,l],[a,h],[b,h]]
  for(const [name,attr] of Object.entries(g.attributes)){
    const n=attr.itemSize,v=attr.array,data=new v.constructor(v.length+n*4)
    data.set(v)
    let i=v.length
    for(const [u,y] of rect){
      if(name==='position'){
        data.set([X+dx*u-dz*edge,y,Z+dz*u+dx*edge],i)
        i+=3
      }else for(let j=0;j<n;j++){
        const value=k=>v[corners.get(k)*n+j],t=(u+half)/(half*2),r=(y+.025)/(top+.025)
        data[i++]=name==='venue'?value(0):(value(0)*(1-t)+value(1)*t)*(1-r)+(value(2)*(1-t)+value(3)*t)*r
      }
    }
    g.setAttribute(name,new T.BufferAttribute(data,n,attr.normalized))
  }
  const index=Array.from(ix),n=p.count
  index.splice(cut[0],3,n,n+1,n+2)
  index.splice(cut[1],3,n+2,n+1,n+3)
  g.setIndex(index)
  return true
}
export function marketBays(key,meshes,light){
  if(key!=='27'||meshes.some(m=>m.name==='くら寿司・休憩所側'))return
  const src=meshes.find(m=>m.userData.label==='3-27-0')
  if(!src||!recess(src.geometry))return
  const pos=[],colors=[]
  const color=new T.Color(),lime=0xeee9e4,porcelain=0x1f2230,metal=0xd3d1cf
  function face(a,b,c,col){
    pos.push(...a,...b,...c)
    color.setHex(col).convertLinearToSRGB()
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b)
  }
  function quad(a,b,c,d,col){
    face(a,b,c,col);face(c,d,a,col)
  }
  function front(a,b,l,h,z,col){
    quad([a,l,z],[b,l,z],[b,h,z],[a,h,z],col)
  }
  function trim(a,b,l,h,z,w,col){
    front(a,b,l,h,w,col)
    for(const x of [a,b])quad([x,l,z],[x,l,w],[x,h,w],[x,h,z],col)
    for(const y of [l,h])quad([a,y,z],[b,y,z],[b,y,w],[a,y,w],col)
  }
  // 元写真の窓の残像が軒先の白面に重ならないよう標章の四方を実体化。
  const [left,right,low,high]=mark
  front(-half,half,eave,low,edge,lime)
  front(-half,half,high,top,edge,lime)
  front(-half,left,low,high,edge,lime)
  front(right,half,low,high,edge,lime)
  // 庇下面から壁まで。高窓の反射と白い閉鎖面で桟の見付けを分ける。
  quad([-half,eave,wall],[half,eave,wall],[half,eave,edge],[-half,eave,edge],0xd9d4d0)
  front(-half,half,-.026,eave,wall,lime)
  function frame(a,b,l,h,z,r,w,col){
    front(a,b,l,l+r,z,col)
    front(a,b,h-r,h,z,col)
    for(const [x,y] of [[a,a+r],[b-r,b]])front(x,y,l+r,h-r,z,col)
    for(const x of [a,b])quad([x,l,z-w],[x,l,z],[x,h,z],[x,h,z-w],col)
    for(const y of [l,h])quad([a,y,z-w],[b,y,z-w],[b,y,z],[a,y,z],col)
    for(const x of [a+r,b-r])quad([x,l+r,z-w],[x,l+r,z],[x,h-r,z],[x,h-r,z-w],col)
    for(const y of [l+r,h-r])quad([a+r,y,z-w],[b-r,y,z-w],[b-r,y,z],[a+r,y,z],col)
  }
  const banks=[[-13.04,-8.29,5],[-7.33,-2.58,5],[-1.63,3.12,5],[6,8.26,3],[9.28,14.85,6]]
  for(const [a,b,n]of banks){
    const high=n===5,l=high?3.405:2.11,h=high?4.235:2.81
    const w=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+w*i
      frame(x+.002,x+w-.002,l,h,wall+.034,.008,.034,0x625f60)
      frame(x+.01,x+w-.01,l+.008,h-.008,wall+.065,.054,.046,metal)
      front(x+.064,x+w-.064,l+.062,h-.062,wall+.022,high?0x67737e:0xdedbd7)
    }
  }
  // Kaze-34 の軒下。フードの半円形の開口を下に向け、壁まで戻す。
  for(const x of [4.81,6.54,7.96,8.54,17.16,17.81]){
    const rim=(k,t)=>{
      const angle=k*Math.PI/12
      return [x+.139*Math.cos(angle),3.57+.31*t+.023*t*Math.sin(angle),wall+.185*(1-t)*Math.sin(angle)]
    }
    for(let i=0;i<12;i++){
      quad(rim(i,0),rim(i,1),rim(i+1,1),rim(i+1,0),lime)
      face([x,3.57,wall],rim(i,0),rim(i+1,0),0x39383a)
    }
  }
  // 有効長40mで約74周期。上下端と端部の菱形は見切りで切る。
  const pitch=.54,d=.218
  function clip(poly,k,val,s){
    const next=[]
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length]
      const m=(a[k]-val)*s,n=(b[k]-val)*s
      if(m>=0)next.push(a)
      if(m*n<0)next.push(a.map((v,i)=>v+(b[i]-v)*m/(m-n)))
    }
    return next
  }
  trim(-half,half,.072,1.473,wall,wall+.02,0xf9f7f5)
  for(let j=0;j<=5;j++)for(let k=-1;k<77;k++){
    const x=-half+(k+(j%2)*.5)*pitch,y=.097+j*pitch/2,z=wall+.031
    let poly=[[x-d,y,z],[x,y-d,z],[x+d,y,z],[x,y+d,z]]
    for(const args of [[0,-half+.029,1],[0,half-.029,-1],[1,.097,1],[1,1.447,-1]])poly=clip(poly,...args)
    for(let i=2;i<poly.length;i++)face(poly[0],poly[i-1],poly[i],porcelain)
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length]
      quad(a,b,[b[0],b[1],wall+.02],[a[0],a[1],wall+.02],0x484651)
    }
  }
  // 縦樋。端部は目視できる範囲に限定する。
  for(const x of [-13.33,-7.82,-1.90,3.68,9.05,15.46,20.14]){
    function tube(a,b,r,col){
      const point=(i,y)=>[x+r*Math.sin(i*Math.PI/6),y,wall+.112+r*Math.cos(i*Math.PI/6)]
      for(let j=0;j<12;j++)quad(point(j,a),point(j+1,a),point(j+1,b),point(j,b),col)
    }
    tube(-.025,eave,.071,lime)
    for(const y of [.47,1.53,2.93,4.15]){
      tube(y-.013,y+.013,.081,0xa09c9a)
      trim(x-.026,x+.026,y-.012,y+.012,wall,wall+.045,metal)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const obj=new T.Mesh(geo,light.material(9,null,[1,1,1],true))
  obj.name='くら寿司・休憩所側'
  obj.position.set(X,0,Z);obj.rotation.y=Math.atan2(-dz,dx)
  meshes.push(obj)
}
