// EXPO Vertiport 027。風の広場の座標。立体文字と駐機円のさらに奥にある青い離着陸標識を区別。
import {site,along} from './wind-forms.js'

const p=site(-7.65,7.3,1.67),t=site(-7.65,2.28,1.36)
export const port={index:-1,code:'VTOL',name:'空飛ぶクルマの乗り場',zone:'フューチャーライフゾーン',
  alias:'EXPO Vertiport バーティポート 空飛ぶ車 離着陸場 発着場 乗車 仮想飛行 SD-05',
  mode:'walk',p,t,street:[p,t],mark:t,fov:globalThis.innerWidth<globalThis.innerHeight?85:58}
// island.webp の (1616,360.67) 付近を light.js の変換式で地上に戻す。読取誤差約1 m。
export const pad=[-567.43,0,-731.08]
export const bearing=Math.atan2(-.83082827,.55652887)
export function besidePort({mode,base}){
  if(mode!=='walk'||base.y>3)return false
  const [u,v]=along(base.x,base.z)
  return u>=-13&&u<=-3.4&&v>=2.6&&v<=10.3
}

// アプリ内の制限。公演の準備中と一時停止を含む。
export function restricted(act){return Boolean(act)}

// 会場図の場内側とリング南側の水面を含む仮想飛行の範囲。実際の運航経路ではない。
const perimeter=[[-606,-764],[-510,-712],[-600,-560],[-523,-500],[-400,-427],
  [-215,-440],[-146,-442],[410,-276],[466,-267],[550,-347],[580,-347],
  [695,-245],[556,-78],[481,167],[388,301],[242,339],[0,366],
  [-159,319],[-270,234],[-346,124],[-523,40],[-410,-169],
  [-503,-181],[-730,-246],[-865,-356]]
// 7/31発表の最大巡航対気速度100km/hを無風の仮想飛行の水平上限にする。
export const floor=26,ceiling=120,topSpeed=100/3.6
export function inBounds(x,z){
  let inside=false
  for(let i=0,j=perimeter.length-1;i<perimeter.length;j=i++){
    const [a,b]=perimeter[j],[c,d]=perimeter[i]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
    const s=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
    if((x-a-s*(c-a))**2+(z-b-s*(d-b))**2<64)return false
  }
  return inside
}

// timber.dat の最高点は木組み22.59m、金網等23.42m。機体周囲の建物も確認。
// 高さを表す格子は西端で切り替わる。屋根の密な格子の西端を越えて行を折り返さない。
export function clearance({terrainMap:map,db}){
  const high=Object.values(db).flat().filter(b=>b.max[1]>floor-4)
  return (x,z)=>{
    let y=floor
    for(const {min,max} of high){
      if(x>min[0]-9&&x<max[0]+9&&z>min[2]-9&&z<max[2]+9)y=Math.max(y,max[1]+4)
    }
    for(let i=-8;i<=8;i+=1.6)for(let j=-8;j<=8;j+=1.6){
      const a=x+i,b=z+j
      y=Math.max(y,map.elevation(a,b)*.2+4)
      if(a>=-815)y=Math.max(y,map.height(a,b)+4)
    }
    return y
  }
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const ease=v=>v*v*(3-2*v)
export function flight(world){
  const safe=clearance(world)
  let x=pad[0],z=pad[2],y=pad[1]+world.terrainMap.ground(x,z)
  let min=safe(x,z)
  const initial=y,cruise=Math.max(34,min)
  // 直線で中心を向くと北側の境界に当たる。最初は西ゲート側への通路を向く。
  const course=Math.atan2(-690-x,z+400)
  let yaw=course,time=0,speed=0,side=0,climb=0,bank=0,nod=0
  function turn(dx){yaw+=dx}
  function halt(){speed=side=climb=0}
  function update(dt,{forward=0,right=0,vertical=0,rotate=0,fast=false}={}){
    const seconds=clamp(dt,0,.1)
    if(time>=5)turn(rotate*seconds*1.19)
    let blocked=false
    if(time<5){
      time=Math.min(5,time+seconds)
      y=initial+(cruise-initial)*ease(time/5)
    }else{
      const gain=1-Math.exp(-seconds*2.25),rate=(fast?topSpeed:14)/Math.max(1,Math.hypot(forward,right))
      speed+=(rate*forward-speed)*gain
      side+=(rate*right-side)*gain
      climb+=(vertical*6-climb)*gain
      const dx=(Math.sin(yaw)*speed+Math.cos(yaw)*side)*seconds
      const dz=(-Math.cos(yaw)*speed+Math.sin(yaw)*side)*seconds
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.8))
      const previousX=x,previousZ=z
      for(let i=0;i<n;i++){
        const a=x+dx/n,b=z+dz/n
        if(!inBounds(a,b)){speed=side=0;blocked=true;break}
        x=a;z=b
      }
      // 地形と屋根は固定。昇降中や境界で水平位置が変わらない間は同じ格子を読み直さない。
      if(x!==previousX||z!==previousZ)min=safe(x,z)
      const next=y+climb*seconds
      // 機首方向が変わった直後も、実際の移動方向の前方にある高い屋根を先読みする。
      const length=Math.hypot(dx,dz)
      let lead=min
      if(length>.005)for(const d of [10,20,30,40]){
        const a=x+dx*d/length,b=z+dz*d/length
        if(inBounds(a,b))lead=Math.max(lead,safe(a,b)-Math.max(0,d-10)*.14)
      }
      y=clamp(Math.max(next,Math.min(lead,y+6*seconds)),min,ceiling)
      if(y!==next)climb=0
    }
    const blend=1-Math.exp(-seconds*4)
    bank+=(-side*.0026-bank)*blend
    nod+=(-speed*.0018-nod)*blend
    const delta=Math.atan2(Math.sin(yaw-bearing),Math.cos(yaw-bearing))
    const direction=time<5?bearing+delta*ease(clamp((time-1)/4,0,1)):yaw
    return {x,y,z,yaw:direction,bank,nod,blocked,takingOff:time<5,rate:clamp(time*1.4,0,1)}
  }
  return {update,turn,halt}
}
