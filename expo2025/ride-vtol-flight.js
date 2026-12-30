// EXPO Vertiport 027。風の広場の座標。立体文字と駐機円のさらに奥にある青い離着陸標識を区別。
import {pad,onPad} from './vertiport-pad.js'
import {coast} from './yume-coast.js'
import {site,along} from './wind-forms.js'

const p=site(-7.65,7.3,1.67),t=site(-7.65,2.28,1.36)
export const port={index:-1,code:'VTOL',name:'空飛ぶクルマの乗り場',zone:'フューチャーライフゾーン',
  alias:'EXPO Vertiport バーティポート 空飛ぶ車 離着陸場 発着場 乗車 仮想飛行 SD-05 SkyDrive スカイドライブ JX0187 Joby S4 ジョビー ANA N542JX HEXA ヘクサ 丸紅 JX0194',
  mode:'walk',p,t,street:[p,t],mark:t,fov:globalThis.innerWidth<globalThis.innerHeight?85:58}
// island.webp の (1616,360.67) 付近を light.js の変換式で地上に戻す。読取誤差約1 m。
export {pad}
export const bearing=Math.atan2(-.83082827,.55652887)
export function besidePort({mode,base}){
  if(mode!=='walk'||base.y>3)return false
  if(onPad(base.x,base.z))return true
  const [u,v]=along(base.x,base.z)
  return u>=-13&&u<=-3.4&&v>=2.6&&v<=10.3
}

// アプリ内の制限。公演の準備中と一時停止を含む。
export function restricted(act){return Boolean(act)}

// 万博会場を含む夢洲全体。北の離岸部（約90m）と浮桟橋を含め、海上は海岸から96mまで。
// ここでの範囲は仮想散策用。実際の航空路や飛行許可とは無関係。
export const offshore=96
const perimeter=coast
// 夢洲の移動用。速度は仮想散策の設定で、実機各型の性能や当日の実績ではない。
export const floor=26,ceiling=120,topSpeed=300/3.6
const cruiseSpeed=135/3.6,fineSpeed=36/3.6
export function inBounds(x,z){
  let inside=false
  for(let i=0,j=perimeter.length-1;i<perimeter.length;j=i++){
    const [a,b]=perimeter[j],[c,d]=perimeter[i]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
    const s=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
    if((x-a-s*(c-a))**2+(z-b-s*(d-b))**2<=offshore*offshore)return true
  }
  return inside
}

// timber.dat の最高点は木組み22.59m、金網等23.42m。機体周囲の建物も確認。
// 高さを表す格子は西端で切り替わる。屋根の密な格子の西端を越えて行を折り返さない。
export function clearance({terrainMap:map,db}){
  const high=Object.values(db).flat().filter(b=>b.max[1]>floor-4)
  // 地表の格子外の構造物。共通の立体から測った外接範囲と最高点、機体幅の余裕を使う。
  // 最高速度でも1秒間に必要な上昇が操縦の上昇速度を超えないよう手前から持ち上げる。
  const raised=[[38,-963,316,-650,32],[793,528,883,747,36]]
  return (x,z)=>{
    let y=floor
    for(const [l,t,r,b,peak] of raised){
      const dist=Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b))
      y=Math.max(y,peak+5-.18*Math.max(0,dist-12))
    }
    // 夢舞大橋。斜めの橋軸の周りだけにアーチの余裕を加える。
    const a=x-1360,b=z+900,at=clamp((a*235-b*428)/(235**2+428**2),0,1)
    const span=Math.hypot(a-235*at,b+428*at)
    y=Math.max(y,63-.18*Math.max(0,span-54))
    for(const {min,max} of high){
      if(x>min[0]-9&&x<max[0]+9&&z>min[2]-9&&z<max[2]+9)y=Math.max(y,max[1]+4)
    }
    for(let i=-8;i<=8;i+=1.6)for(let j=-8;j<=8;j+=1.6){
      const a=x+i,b=z+j
      // 行を折り返すと反対端の建物を拾う。西の別格子も両軸を検査する。
      const col=Math.round(a/1.6+(a< -815?688:512)),row=Math.round(b/1.6+512)
      if(col>=0&&col<(a< -815?192:1024)&&row>=0&&row<1024){
        const h=map.elevation(a,b)
        if(Number.isFinite(h))y=Math.max(y,h*.2+4)
      }
      if(a>=-815&&a<819&&b>=-819.2&&b<819){
        const h=map.height(a,b)
        if(Number.isFinite(h))y=Math.max(y,h+4)
      }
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
  // 従来と同じく最初は西ゲート側の通路を向く。
  const course=Math.atan2(-690-x,z+400)
  let yaw=course,time=0,speed=0,side=0,climb=0,bank=0,nod=0
  function turn(dx){yaw+=dx}
  function halt(){speed=side=climb=0}
  function update(dt,{forward=0,right=0,vertical=0,rotate=0,fast=false,slow=false}={}){
    const seconds=clamp(dt,0,.1)
    if(time>=5)turn(rotate*seconds*1.19)
    let blocked=false
    if(time<5){
      time=Math.min(5,time+seconds)
      y=initial+(cruise-initial)*ease(time/5)
    }else{
      const input=Math.hypot(forward,right),limit=fast?topSpeed:slow?fineSpeed:cruiseSpeed
      // スティックの小さい倒し量は低速のまま。離したときの慣性を抑える。
      const gain=1-Math.exp(-seconds*(input<.01?6.2:3.4))
      const rate=limit*Math.min(1,.35+.65*input)/Math.max(1,input)
      speed+=(rate*forward-speed)*gain
      side+=(rate*right-side)*gain
      climb+=(vertical*(slow&&!fast?5:fast?16:11)-climb)*gain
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
      y=clamp(Math.max(next,Math.min(lead,y+16*seconds)),min,ceiling)
      if(y!==next)climb=0
    }
    const blend=1-Math.exp(-seconds*4)
    bank+=(-clamp(side*.0026,-.14,.14)-bank)*blend
    nod+=(-clamp(speed*.0018,-.085,.085)-nod)*blend
    const delta=Math.atan2(Math.sin(yaw-bearing),Math.cos(yaw-bearing))
    const direction=time<5?bearing+delta*ease(clamp((time-1)/4,0,1)):yaw
    return {x,y,z,yaw:direction,bank,nod,forwardSpeed:speed,groundSpeed:Math.hypot(speed,side),blocked,takingOff:time<5,rate:clamp(time*1.4,0,1)}
  }
  return {update,turn,halt}
}
