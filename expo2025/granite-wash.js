// S72。座標は竣工図を点群と重ね、既設躯体の長辺方向に合わせた m。
import {ceramicFixtures} from './wall-ware.js'
const X=-226.365,Z=83.47,c=.795,s=-.607,k=c*c+s*s
const at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
const point=(u,y,v)=>[X+c*u-s*v,y,Z+s*u+c*v]
const from=(x,z)=>[((x-X)*c+(z-Z)*s)/k,((z-Z)*c-(x-X)*s)/k]
const vertex=(p,i)=>from(p.getX(i),p.getZ(i))
// 男性入口を壁で塞ぐ旧内張りと18cm上がっていた敷居の部分に限定。
export const rockMask={
  replaces(x,y,z){
    if(y>2.241||z<80||z>90||x< -230||x> -220)return false
    const [u,v]=from(x,z)
    return u>=-3.02&&u<=3.02&&v>=-.31&&v<=1.93
  },
  vertical(p,i,j,k){
    const a=[i,j,k].map(n=>[...vertex(p,n),p.getY(n)])
    if(a.every(([u,v,h])=>u>=-2.804&&u<=-1.171&&v>-.275&&v<1.922&&(h>.16||Math.abs(h-.003)<1e-4)))return true
    return a.every(([,v,h])=>v>1.88&&v<1.92&&h<.21)
  }
}
// 洗面を表す既存の箱だけを置換する。距離や面番号を使わず、各面の3頂点を確認。
function oldCounter(scene){
  const faces=[]
  for(const mesh of scene.children){
    if(mesh.userData.group!==205)continue
    const geometry=mesh.geometry,index=geometry.index
    const p=geometry.attributes.position,mask=new Uint8Array(p.count)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),h=p.getY(i)
      if(x< -225||x> -221||z<85||z>90||h>1.422||h<-.21)continue
      const [u,v]=from(x,z)
      if(u>-.812&&u<1.475&&v>5&&v<5.899)mask[i]=1
    }
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i)
      if(!mask[a]||!mask[index.getX(i+1)]||!mask[index.getX(i+2)])continue
      faces.push([index,i,a])
    }
  }
  // 異なる版のデータを受けた場合には旧台を残す。
  if(faces.length!==20)return false
  for(const [index,i,a]of faces){index.setX(i+1,a);index.setX(i+2,a)}
  for(const index of new Set(faces.map(f=>f[0])))index.needsUpdate=true
  return true
}
// 南の庭側の壁と戸の下端は、元の形では18cm浮いている。同じ高さの点だけを地面へ下ろす。
// 詳しい形は近づいてから届くので、届いたときに1度だけ直す。
export function lowerSouthWall(mesh){
  if(!mesh.geometry?.index||mesh.userData.southWallDown)return 0
  const p=mesh.geometry.attributes.position;let n=0
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);if(y<.178||y>.19)continue
    const [u,v]=vertex(p,i);if(v<1.765||v>1.905||u<-2.06||u>2.80)continue
    p.setY(i,.003);n++
  }
  if(n){p.needsUpdate=true;mesh.userData.southWallDown=true}
  return n
}
export function rockDetails(kit,scene){
  const {strip,slab,pipe,collide}=kit
  const {pottery,urinals}=ceramicFixtures(kit,([x,z])=>at(x,z),(x,y,z)=>[x,y,z])
  const white=0xf5f3eb,black=0x3c3839,silver=0x9b9b99
  const wall=(x,z,u,v,a,b,d,col,stop=true)=>strip(at(x,z),at(u,v),a,b,d,col,'普通',stop)
  const panel=(x,z,u,v,y,h,col)=>slab([[x,z],[u,z],[u,v],[x,v]].map(([a,b])=>at(a,b)),y,h,col)
  // 内側の短い白い間仕切と外壁を分ける。
  // 外壁と戸は地面まで続く。足元の帯は実物に無いので、面の下端を lowerSouthWall で下ろして、ここでは当たりだけを残す。
  collide(at(-2.971,1.865),at(-2.043,1.865),.062);collide(at(-1.201,1.865),at(2.969,1.865),.062)
  // 戸4枚のくぼみの内側。左右と上の暗い枠（TOTOの納入事例2581と、協会の実写884番）。
  for(const [l,r]of [[-.999,-.184],[-.008,.806],[.982,1.796],[1.972,2.787]]){
    for(const u of [l+.004,r-.004])strip(at(u,1.777),at(u,1.893),.004,2.201,.007,0x16191b)
    strip(at(l,1.835),at(r,1.835),2.194,2.201,.116,0x16191b)
  }
  wall(-2.891,-1.795,-2.891,1.797,0,2.221,.13,white)
  wall(-2.921,-1.797,-1.085,-1.797,0,2.221,.132,white)
  wall(-1.134,-1.82,-1.134,1.849,0,2.221,.126,white)
  wall(-2.897,1.811,-2.068,1.811,0,2.221,.145,white)
  wall(-2.069,1.715,-2.069,1.889,0,2.205,.071,black)
  wall(-1.182,1.713,-1.182,1.889,0,2.205,.051,black)
  wall(-1.165,.921,-1.902,.921,0,2.209,.076,white)
  wall(-1.229,-1.747,-1.229,.886,0,1.115,.084,white)
  wall(-1.245,-1.746,-1.245,.883,1.113,1.153,.127,black,false)
  panel(-2.913,-1.812,-1.098,1.878,2.204,2.23,0xc9c7c1)
  panel(-2.927,-1.817,-1.131,1.898,0,.009,0xcfc7b8)
  urinals([-1.271,-1.665],[-1.271,.858],3,0)
  for(const v of [.108,.764]){
    const pt=(a,y)=>point(a,y,v)
    const tube=(u,v)=>pipe(u,v,.016,0x282827,'鋼板')
    tube(pt(-1.273,.656),pt(-1.79,.656))
    tube(pt(-1.79,.656),pt(-1.79,1.072))
    tube(pt(-1.79,1.072),pt(-1.273,1.072))
    collide(at(-1.261,v),at(-1.797,v),.034)
  }
  // 竣工図の対面3口と石の間の2口。天板は鉢の周囲だけに面を張る。
  const removed=oldCounter(scene)
  function washing(x,z,dx,dz,width,count,back){
    const pos=(a,y,b)=>point(x+a*dx-b*dz,y,z+a*dz+b*dx)
    const flat=(a,b)=>at(x+a*dx-b*dz,z+a*dz+b*dx)
    const box=(a,b,y,h,w,t,c,stop=false)=>strip(flat(a,t),flat(b,t),y,h,w,c,'普通',stop)
    const l=width/2,step=width/count
    box(-l,l,0,.667,.581,0,0x383638,true)
    if(back)box(-l,l,0,1.402,.214,.398,0x332e2c,true)
    for(const sign of [-1,1])box(-l,l,.655,.827,.019,sign*.288,0x3e3b3a)
    for(const side of [-l,l])box(side-.009,side+.009,.656,.827,.582,0,0x3e3b3a)
    for(let j=0;j<count;j++){
      const d=-l+(j+.5)*step
      const ring=(r,y,rectangle=false)=>Array.from({length:32},(_,n)=>{
        const a=n*Math.PI/16,C=Math.cos(a),S=Math.sin(a)
        const scale=rectangle?1/Math.max(Math.abs(C),Math.abs(S)):r
        return pos(d+scale*C*(rectangle?step*.5:1),y,scale*S*(rectangle?.297:1))
      })
      pottery([ring(0,.827,true),ring(.18,.827),ring(.179,.85),ring(.158,.85),
        ring(.15,.831),ring(.119,.743),ring(.018,.709)],0x474341)
      pipe(pos(d,.703,0),pos(d,.711,0),.021,0x161514)
      const bar=(a,b)=>pipe(a,b,.014,silver,'鋼板')
      bar(pos(d,.827,.205),pos(d,.964,.205))
      bar(pos(d,.964,.205),pos(d,.964,.053))
    }
  }
  if(removed)washing(.336,5.334,1,0,2.218,3,true)
  stoneWash()
  // 残念石Aと石Bの間の洗面。焼いた黒い板の箱に、丸い置き鉢と背の高い水栓が二組。水栓と鉢の平面位置はTOTO写真b01・b02・b05の方位の交点、高さは3枚の読み（天板75〜83cm）の中ほど。両端は石の輪郭まで延びる。
  function stoneWash(){
    const u=3.130,v0=-4.05,v1=-1.92,top=.80
    strip(at(u,v0),at(u,v1),0,top-.042,.51,0x3b3b3d,'普通',true)
    strip(at(u,v0),at(u,v1),top-.042,top-.024,.535,0x29292b,'普通')
    strip(at(u,v0),at(u,v1),top-.024,top-.018,.51,0x111112,'普通')
    strip(at(u,v0),at(u,v1),top-.018,top,.55,0x303032,'普通')
    // 東側の板の継ぎ目
    strip(at(u+.256,-2.529),at(u+.256,-2.523),.02,top-.044,.004,0x1b1b1c,'普通')
    for(const v of [-2.935,-3.605]){
      const steel=0x3a3835
      const ring=(r,y)=>Array.from({length:32},(_,n)=>point(u-.04+r*Math.cos(n*Math.PI/16),y,v+r*Math.sin(n*Math.PI/16)))
      pottery([ring(.118,top),ring(.128,top+.010),ring(.139,top+.040),ring(.133,top+.041),ring(.116,top+.014),ring(.020,top+.008)],0x232325)
      pipe(point(u-.04,top+.006,v),point(u-.04,top+.010,v),.020,0x111111)
      pipe(point(u+.12,top,v),point(u+.12,1.070,v),.0185,steel,'普通',16)
      pipe(point(u+.12,top,v),point(u+.12,top+.008,v),.027,steel,'普通',16)
      pipe(point(u+.12,1.050,v),point(u-.03,1.036,v),.0115,steel,'普通',12)
      pipe(point(u+.13,1.072,v),point(u+.02,1.082,v),.006,steel,'普通',8)
    }
  }
  return (x,z)=>{
    if(x< -230||x> -221||z<82||z>89)return false
    const [u,v]=from(x,z)
    return u> -2.874&&u< -1.196&&v> -1.794&&v<1.796||
      u> -2.024&&u< -1.212&&v>=1.795&&v<2.41
  }
}
