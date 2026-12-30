// 旗ごとに支点を固定し、風の荷重で変わる傾きと、自由端へ伝わる曲げを積分する。
// 風速計の記録はない。風の既定値・面密度・抗力・減衰は計算用の仮定。
import * as T from './lib/three.module.min.js'
import {readFold} from './flag-folds.js'

const sideHooks=new WeakMap()
export function attachHangingFlags(light,play){sideHooks.set(light,play)}
export const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function sample(i){
 let x=Math.imul(i^0x35a92d57,0x45d9f3b)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return (x^(x>>>16))/2147483648
}
export function air(t){
 const k=Math.floor(t),p=sample(k)
 return p+(sample(k+1)-p)*smooth(t-k)
}

// light.flagWind は任意の会場座標系の流速 {x,z} [m/s]。0 は無風、未指定なら観測した向きを基準とする。
// 同じ時刻の影・鏡面・主画面で二度進めない。巻戻しや遠くへの移動後は前の姿勢を持ち越さない。
export function windResponse(light,rotation,heading,speed){
 const c=Math.cos(rotation),s=Math.sin(rotation)
 const baseX=speed*Math.cos(heading),baseZ=speed*Math.sin(heading)
 let time=NaN,x=0,z=0
 const flow={speed,heading,external:false,turning:0}
 return t=>{
   const w=light.flagWind,dt=t-time
   const outside=Number.isFinite(w?.x)&&Number.isFinite(w?.z)
   const tx=outside?c*w.x-s*w.z:baseX,tz=outside?s*w.x+c*w.z:baseZ
   const blend=dt>=0&&dt<3?1-Math.exp(-dt/.39):1
   time=t
   x+=(tx-x)*blend;z+=(tz-z)*blend
   flow.speed=Math.min(30,Math.sqrt(x*x+z*z))
   const bearing=flow.speed>.001?Math.atan2(z,x):flow.heading
   // 落ち着いた向かい風では張り出せる。風が回る間は追従の遅れの分だけ、たたむ範囲が広がる。
   if(!(dt>=0&&dt<3)||!outside)flow.turning=0
   else if(dt>0){
     const rate=Math.abs(angleDelta(bearing-flow.heading))/dt
     flow.turning+=(Math.min(.7,rate)-flow.turning)*(1-Math.exp(-dt/.32))
   }
   if(flow.speed>.001)flow.heading=bearing
   else flow.speed=0
   flow.external=outside
   return flow
 }
}

const nx=16,ny=7,row=nx+1,size=3*row*(ny+1),step=nx*(ny+1)*3
const angleDelta=a=>Math.atan2(Math.sin(a),Math.cos(a))
const pitch=new Float64Array(nx+1),side=new Float64Array(nx+1),twist=new Float64Array(nx+1)
const strip=new Float64Array(size)
// 外から風向を変える時、長い列の座標を毎コマ回転すると数秒分の突風が一度に通り過ぎる。
// 両軸の正負に進む成分を位置で遅らせ、風向から混合比を求める。風向が変わっても個々の波は連続。
function alongWind(t,x,z,dx,dz,rate,phase){
 const h=rate/5.6,k=t*rate+phase
 return dx*dx*air(k+(dx<0?x:-x)*h)+dz*dz*air(k+(dz<0?z:-z)*h)
}
// 単位幅に掛かる風圧と布の自重の比で垂れを求める。風が弱まると短い折れも収まる。
// 風上の位置から同じ突風が時間差で届く。細かい折れだけは竿ごとの位相も使う。
// 無風で布を一線に押し潰さない。上の留めを頂点とする扇形のひだ。
// 各扇は前の扇との境界で連続し、扇内で直交する2軸を使うため、頂点からの実長と面内の角度を保つ。
// しわの向きは下の留めを通る鉛直の線から測る。現地写真の投影を根拠にした折り幅の近似。
const folds=[0,.198,.483,.777,1.077,1.38,Math.PI/2]
const wing=new Float64Array(36)
const ray=new Uint8Array(size/3)
for(let j=0;j<=ny;j++)for(let i=1;i<=nx;i++){
 const a=Math.atan2(1.8*i/nx,1.196*j/ny)
 let r=0
 while(r<5&&a>folds[r+1])r++
 ray[j*row+i]=r*6
}
function pleats(seed,speed,t,veer,angle,loose){
 const press=.5*1.225*speed*speed
 const gust=press/(press+2.2),phase=.09*seed
 const axis=angle+(.036+.047*gust)*air(phase+1.9)+.11*gust*veer
 foldAngle=axis
 const cos=Math.cos(axis),sin=Math.sin(axis)
 let ax=0,ay=1,az=0
 const sign=Math.sin(phase*22.1)<0?-1:1
 for(let r=0;r<6;r++){
   const a=folds[r],b=folds[r+1],m=6*r
   const spread=.128+.027*air(phase+6.2*r)+gust*(.8+.096*air(1.81*t-.25*r+phase))
   const vz=(r%2?-1:1)*sign*Math.sqrt(1-spread*spread)
   const dot=spread*ax+vz*az
   const inv=1/Math.sqrt(Math.max(.00001,1-dot*dot))
   const bx=(spread-dot*ax)*inv,by=-dot*ay*inv,bz=(vz-dot*az)*inv
   const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b-a),sb=Math.sin(b-a)
   wing[m]=ax*ca-bx*sa;wing[m+1]=ay*ca-by*sa;wing[m+2]=az*ca-bz*sa
   wing[m+3]=ax*sa+bx*ca;wing[m+4]=ay*sa+by*ca;wing[m+5]=az*sa+bz*ca
   ax=ax*cb+bx*sb;ay=ay*cb+by*sb;az=az*cb+bz*sb
 }
 for(let j=0;j<=ny;j++){
   const down=1.196*j/ny
   for(let i=1;i<=nx;i++){
     const k=j*row+i,m=ray[k],along=i*1.8/nx
     const x=down*wing[m]+along*wing[m+3],y=down*wing[m+1]+along*wing[m+4],z=down*wing[m+2]+along*wing[m+5]
     const a=k*3
     strip[a]=loose===1?cos*x-sin*z:strip[a]+loose*(cos*x-sin*z-strip[a])
     strip[a+1]=loose===1?down-y:strip[a+1]+loose*(down-y-strip[a+1])
     strip[a+2]=loose===1?sin*x+cos*z:strip[a+2]+loose*(sin*x+cos*z-strip[a+2])
   }
 }
}

// 局所的な弱風と、ときどき通る強い風を区別する。撮影された前後だけは周囲も同じ風の強さを優先。
function gatesBreeze(clock,t,heading,external){
 if(external)return 1
 const slow=air(clock*.152+2.1),wash=air(clock*.368-9.1)
 const swell=smooth((.72*slow+.28*wash-.135)/.63)
 const filmed=heading<0?smooth((t-377.9)/2)*smooth((388-t)/2):
   Math.max(smooth((t-8.2)/2)*smooth((16.6-t)/2),smooth((t-60)/3)*smooth((73-t)/3))
 const rest=.173+.037*wash+.056*slow+.74*swell*smooth((t-3.5)/5)
 return rest+(1-rest)*filmed
}

// 折り線が格子の間を横切ると、頂点同士の直線が実際の糸よりも短くなる。
// 固定辺を動かさず、隣り合う経糸・緯糸の長さに順逆で寄せる。幅方向と高さ方向で単位はm。
function tieEdge(a,b,dy,len,pin,gain){
 const x=strip[b]-strip[a],y=strip[b+1]-strip[a+1]-dy,z=strip[b+2]-strip[a+2]
 const length=Math.sqrt(x*x+y*y+z*z)
 const c=(1-len/length)*gain*(pin?1:.5)
 if(!pin){strip[a]+=x*c;strip[a+1]+=y*c;strip[a+2]+=z*c}
 strip[b]-=x*c;strip[b+1]-=y*c;strip[b+2]-=z*c
}
function holdHem(flag,baseAngle,loose,guard){
 const dy=1.196/ny,c=Math.cos(baseAngle),s=Math.sin(baseAngle),inc=3*row
 const steps=flag.passes
 for(let m=0;m<steps;m++){
   separateFolds(loose,1)
   const gain=Math.min(1,loose*10)*(m%2?.96:1.05)
   for(let r=0;r<=ny;r++){
     const j=m%2?ny-r:r
     let k=j*inc
     for(let i=1;i<=nx;i++){
       k+=3
       if(j)tieEdge(k-inc,k,dy,dy,false,gain)
       tieEdge(k-3,k,0,.1125,i===1,gain)
       if(guard||i<=3){
         const d=c*strip[k]+s*strip[k+2],e=d+.077,l=s*strip[k]-c*strip[k+2]
         if(e*e+l*l<.073*.073){
           strip[k]+=(.073-e)*c
           strip[k+2]+=(.073-e)*s
         }
       }
     }
   }
 }
}

const front=new Float64Array(size/3),downY=new Float64Array(size/3)
let foldAngle=0
function orient(a,b,d,fixedA,fixedD,target){
 const bx=front[b]-front[a],by=downY[b]-downY[a],dx=front[d]-front[a],dy=downY[d]-downY[a]
 const area=bx*dy-by*dx
 if(area>=target)return
 const ax=by-dy,ay=dx-bx
 const corr=1.08*(target-area)/(dx*dx+dy*dy+(fixedD?0:bx*bx+by*by)+(fixedA?0:ax*ax+ay*ay)+1e-10)
 if(!fixedA){front[a]+=ax*corr;downY[a]+=ay*corr}
 front[b]+=dy*corr;downY[b]-=dx*corr
 if(!fixedD){front[d]-=by*corr;downY[d]+=bx*corr}
}
// 折り目の投影が逆になる三角形だけ、竿を固定して面の表裏が保持されるまで押し戻す。
function separateFolds(loose,times=2){
 const x=Math.cos(foldAngle),z=Math.sin(foldAngle),h=1.196/ny
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const k=j*row+i,o=3*k
   front[k]=strip[o]*x+strip[o+2]*z
   downY[k]=h*j-strip[o+1]
 }
 const limit=.0011
 for(let pass=0;pass<times;pass++){
   for(let r=0;r<ny;r++){
     const j=pass%2?ny-1-r:r
     for(let i=0;i<nx;i++){
       const a=j*row+i,d=a+row
       orient(a,a+1,d+1,i===0,false,limit)
       orient(a,d+1,d,i===0,i===0,limit)
     }
   }
 }
 for(let j=0;j<=ny;j++)for(let i=1;i<=nx;i++){
   const k=j*row+i,o=k*3
   const along=loose*(front[k]-strip[o]*x-strip[o+2]*z)
   strip[o]+=along*x;strip[o+2]+=along*z
   strip[o+1]+=loose*(h*j-downY[k]-strip[o+1])
 }
}

// 会期に見える布端の軌道を参照する。角度は各門の局所座標。単眼像から推定した方向・仰角・曲げ。
// 東の夜と西の昼の短区間だけ。測定外へは連続に戻し、外部指定の風とは混ぜない。
const gateRecord={"E163":[[9.2,-2.82531,-0.35719,0.02937,1.065,0.1925],[10,-3.23125,-0.14125,-0.015,1.1825,0.16625],[10.5,-2.62469,-0.36219,0.51375,1.72,0.62],[11,-2.8475,-0.02563,0.4125,0.5375,0.01375],[11.6,-2.56063,-0.3525,0.25688,0.83125,0.4475],[12,-2.29375,-0.34625,-0.12,0.71625,0.2025],[12.5,-2.52375,-0.33375,0.26,0.855,0.5475]],"E164":[[9.2,-3.00375,-0.31531,0.805,1.2325,-0.08],[10,-3.07469,-0.41,0.31375,1.0975,-0.02125],[10.5,-2.87219,-0.23313,0.10375,0.9975,0.0825],[11,-2.87407,-0.26844,0.11625,1.48875,0.09125],[11.6,-2.73625,-0.25812,-0.78937,0.47625,-0.17125],[12,-2.8375,-0.34406,-0.29375,1.41,-0.13625],[12.5,-2.6275,-0.17406,0.00688,1.33125,-0.1925]],"E165":[[9.2,-2.95,-0.42844,0.245,1.6925,-0.275],[10,-2.93625,-0.33313,-0.22687,1.72,-0.0725],[10.5,-2.85625,-0.24125,0.055,1.4175,-0.4825],[11,-2.89625,-0.17,0.02062,1.6825,-0.44125],[11.6,-3.11281,-0.33094,-0.00813,1.225,0],[12,-3.22156,-0.46125,0.00313,1.72,0.005],[12.5,-2.98781,-0.26469,0.01188,1.72,0.19]],"E166":[[9.2,-2.67094,-0.38531,0.005,0.5125,-0.2475],[10,-2.82375,-0.28906,0.68687,1.38875,-0.08125],[10.5,-2.37875,-0.49812,0.2175,0.94,-0.2375],[11,-2.70531,-0.49281,-0.01188,1.72,0.15125],[11.6,-2.40781,-0.30344,0.00125,0.5725,-0.59875],[12,-2.81438,-0.41313,0.01187,0.88,-0.15125],[12.5,-2.47375,-0.32656,-0.22937,1.72,-0.04]],"W161":[[64.1,0.39375,0.52656,-0.2225,0.31125,-0.03625],[65,0.90094,0.76781,-0.145,0.405,0.4575],[65.6,1.04562,0.50469,0.2425,0.11625,-0.27625],[66.2,0.84937,0.63219,-0.62625,0.09375,0.2125],[66.5,1.37,-0.20125,1.01563,0.11625,-0.60125]],"W162":[[64.1,0.24125,0.24687,0.1525,1.2075,0.2725],[65,0.28844,0.20937,0.135,0.41375,0.02],[65.6,0.09875,0.49156,0.0875,0.725,0.3725],[66.2,-0.37031,1.12969,-0.86875,1.06,0.62]],"W163":[[64.1,0.43219,0.48031,0.3225,1.3875,-0.29875],[65,0.98187,0.24281,0.17625,1.72,0.10875],[65.6,0.26094,0.18187,-0.17125,1.64125,-0.62],[66.2,0.60187,0.33406,0.0625,1.72,0.04375],[66.5,0.33562,0.47875,-0.3225,1.64625,-0.0925],[66.85,0.06375,0.37219,-0.235,1.72,-0.0975],[67.2,-0.19969,0.51688,-0.1425,1.72,-0.1725],[67.7,-0.89187,0.82969,-1.0525,1.72,-0.59],[68.25,-1.05,0.825,-1.24938,1.35625,-0.48125]],"W164":[[65.6,0.01156,0.38531,-0.3925,1.71625,-0.62],[66.2,-0.46469,0.03344,-0.115,1.72,0.01375],[66.5,-0.16344,0.04281,-0.02438,1.72,0.12625],[66.85,-0.03969,0.30031,0.1225,1.61125,-0.025],[67.2,0.04594,0.50906,-0.0325,1.72,0.03625],[67.7,0.22062,1.12969,-1.01437,1.72,0.405]],"W165":[[65.6,0.84187,-0.00063,0,1.68625,-0.1625],[66.2,0.49625,0.30031,-0.1925,1.5775,0.155],[66.5,0.43625,0.38906,-0.14063,1.37125,-0.15125],[66.85,0.13594,0.31594,-0.17,1.6875,-0.425],[67.2,0.11531,0.37407,-0.14,1.0625,-0.19625],[67.7,0.44344,0.70437,-0.1675,0.1175,0.06625],[68.25,0.39531,0.835,-0.3825,0.2325,-0.24]],"W166":[[66.5,0.47187,0.47187,-0.2725,1.72,-0.13875],[66.85,0.04937,0.45625,-0.2425,1.295,-0.5125],[67.2,-0.27969,0.49437,-0.3825,1.32,0.1825],[67.7,-0.01969,0.44719,-0.2525,1.69125,-0.16125],[68.25,-0.05594,0.38906,-0.3475,1.10375,0.41]]}
function curvature(track,t,amount){
 const m=track.length-1
 let a=0
 while(a<m&&t>=track[a+1][0])a++
 const b=Math.min(m,a+1),A=track[a],B=track[b]
 const q=b>a?Math.max(0,(t-A[0])/(B[0]-A[0])):0
 const mix=smooth(1+Math.min(0,t-track[0][0],track[m][0]-t)/.82)*amount
 if(!mix)return null
 // 隣の区間が逆向きの時は接線を水平にして、観測の間で行き過ぎないようにする。
 const slope=(j,i)=>{
   if(j===0||j===m)return 0
   const r=track[j-1],s=track[j],t=track[j+1]
   const left=(s[i]-r[i])/(s[0]-r[0]),right=(t[i]-s[i])/(t[0]-s[0])
   return left*right<=0?0:2*left*right/(left+right)
 }
 const val=i=>A[i]+(B[i]-A[i])*smooth(q)+(B[0]-A[0])*q*(1-q)*((1-q)*slope(a,i)-q*slope(b,i))
 return [mix,val(1),val(2),val(3),val(4),val(5)]
}


// 縦方向にも布をたたむ。単眼から読めるのは両端の間隔と傾きまでで、折返しの位相は推定。
// 7分割の横断面で糸長を保ちつつ、竿から来る風に遅れて自由端の一部が裏へ巻く。
const rollX=new Float64Array(8),rollY=new Float64Array(8)
function ripple(flag,t,track){
 const [amount,bearing,,,fold,bank]=track
 if(!fold&&!bank)return
 const dy=1.196/ny,inc=3*row
 // 強く立ち上がるとき、縦の巻き過ぎで隣接する折り目が反転するのを抑える。
 const slack=1-.43*smooth((Math.abs(track[2])-.61)/.46)
 const phase=t*3.8+flag.seed*.16
 for(let i=1;i<=nx;i++){
   const u=i/nx,r=amount*u*u*(1.84-.84*u)
   const a=bearing+.3*(side[i]-bearing),dx=-Math.sin(a),dz=Math.cos(a)
   for(let j=1;j<=ny;j++){
     const angle=Math.max(-1.53,Math.min(1.53,r*slack*(bank+fold*Math.sin(2*Math.PI*(j-.5)/ny+phase-3.45*u))))
     rollX[j]=rollX[j-1]+dy*Math.sin(angle)
     rollY[j]=rollY[j-1]+dy*(1-Math.cos(angle))
   }
   for(let j=0;j<=ny;j++){
     const k=3*i+inc*j,d=rollX[j]-.5*rollX[ny]
     strip[k]+=dx*d;strip[k+1]+=rollY[j]-.5*rollY[ny];strip[k+2]+=dz*d
   }
 }
 for(let n=0;n<5;n++)for(let z=0;z<=ny;z++){
   const j=n%2?ny-z:z
   for(let i=1;i<=nx;i++){
     const k=inc*j+3*i
     if(j)tieEdge(k-inc,k,dy,dy,false,1)
     tieEdge(k-3,k,0,.1125,i===1,1)
   }
 }
}

function shape(flag,flow,t,baseAngle,night){
 const {x,z,seed}=flag
 const east=baseAngle<0
 const seen=flow.external?0:east?night*smooth((t-7.5)/1.7)*smooth((14.4-t)/1.9):1-night
 const track=seen&&flag.track?curvature(flag.track,t,seen):null
 const passageTurn=east?seen:0
 const mean=flow.heading-1.78*passageTurn
 const dx=Math.cos(mean),dz=Math.sin(mean)
 // 一時的に風が回る時も、同じ突風の到着順を変えない。
 const fetch=passageTurn?x*Math.cos(baseAngle)+z*Math.sin(baseAngle):x*dx+z*dz
 const passage=t-fetch/5.6
 const broad=flow.external?alongWind(t,x,z,dx,dz,.51,8):air(.51*passage+8)
 const buffet=flow.external?alongWind(t,x,z,dx,dz,1.24,-35):air(passage*1.24-35)
 const veer=flow.external?alongWind(t,x,z,dx,dz,.42,51):air(.42*passage+51)
 const weather=gatesBreeze(passage,t,baseAngle,flow.external)
 const gust=east&&!flow.external?night*smooth((t-5.15)/2.35)*smooth((16.75-t)/2.35):0
 const nominal=flow.speed*(weather+(1-weather)*gust)
 const speed=nominal*(1+.29*broad+.14*buffet+.09*air(.83*t+seed))
 const loose=1-smooth((nominal-1.34)/1.32)
 if(loose>=1){
   pleats(seed,speed,t,veer,baseAngle+Math.sin(mean-baseAngle)*.39*smooth(speed/1.32),1)
   holdHem(flag,baseAngle,1,flow.external)
   separateFolds(1)
   return
 }
 const pressure=.5*1.225*speed*speed,weight=.115*9.81
 const lift=pressure/(pressure+weight)
 const sag=Math.atan2(weight,pressure+.085)
 // 固定金具を竿の裏へ通さない。逆風時も竿寄りは取付方向から曲がる。
 // 金具の回転角が不明。取付の真裏から吹く区間では、竿を突き抜ける代わりに下へたたむ近似。
 // +π と −π の境で自由端を飛ばさず、横の張りが落ちてから巻く方向を戻す。
 const delta=angleDelta(mean-baseAngle)
 const width=Math.min(1,(Math.PI-Math.abs(delta))/(.226+.59*flow.turning))
 const tension=smooth(width)
 const turn=delta*lift*smooth(width*3.2)
 const drop=sag+(1.515-sag)*(1-tension)
 const yaw=baseAngle+turn+.115*lift*veer
 const velocity=1.04+.62*speed
 const bend=t*(2.46+.21*air(.007*seed))+seed
 const wave=t*(4.88+.28*air(.018*seed))+seed*.24
 for(let i=1;i<=nx;i++){
   const u=(i-.5)/nx,lag=1.8*u/velocity
   const f=air(bend-3.9*lag)
   const w=air(wave-8.1*lag)
   const h=air(4.6*(t-lag)+.13*seed)
   side[i]=yaw+tension*lift*((.21+.44*u)*f+(.12+.21*u)*w+.09*buffet)-turn*Math.max(0,1-u*8)
   pitch[i]=-drop+tension*lift*(.076*broad+.132*buffet+(.16+.24*u)*h+.085*f)
   twist[i]=tension*lift*(.046*w-.038*f+.022*air(bend-3.9*lag+1.4))
 }
 // 芯から77 mmの索。逆風で竿へ食い込む区間は、金具の外側の接線へ沿わせる。
 if(track){
   const [amount,bearing,slope,curve]=track
   for(let i=1;i<=nx;i++){
     const u=(i-.5)/nx
     const target=bearing+curve*(2*u-1)+.65*(side[i]-yaw+turn*Math.max(0,1-u*8))
     // 第一節だけは留具に沿って出てから風下へ。中央より先では元の風の細かい振れも残す。
     side[i]+=amount*(target+(baseAngle-target)*Math.max(0,1-u*9)-side[i])
     pitch[i]+=amount*(slope+.53*(pitch[i]+drop)-pitch[i])
   }
 }
 const guard=!!track||passageTurn>0||flow.external&&Math.abs(delta)>1.38
 const rootX=guard?.077*Math.cos(baseAngle):0,rootZ=guard?.077*Math.sin(baseAngle):0
 const clearance=.073*.073
 // 各糸の区間長を維持。行ごとに振れ角をずらし、両面が同じひだを共有する。
 for(let j=0;j<=ny;j++){
   const v=j/ny-.5
   let a=j*row*3,X=0,Y=0,Z=0
   for(let i=1;i<=nx;i++){
     const k=side[i]+twist[i]*v,d=pitch[i]+twist[i]*v*.23
     const ds=1.8/nx,dx=ds*Math.cos(d)
     let rx=dx*Math.cos(k),rz=dx*Math.sin(k)
     if(guard){
       const ax=X+rootX,az=Z+rootZ,r2=ax*ax+az*az,dot=ax*rx+az*rz
       if(dot<0&&dot*dot>dx*dx*(r2-clearance)&&r2+2*dot<clearance){
         const normal=-Math.abs(dx)*Math.sqrt(Math.max(0,r2-clearance))/r2
         const tangent=(ax*rz>=az*rx?1:-1)*Math.abs(dx)*.073/r2
         rx=ax*normal-az*tangent;rz=az*normal+ax*tangent
       }
     }
     X+=rx;Y+=ds*Math.sin(d);Z+=rz
     a+=3;strip[a]=X;strip[a+1]=Y;strip[a+2]=Z
   }
 }
 if(track)ripple(flag,t,track)
 if(loose>0)pleats(seed,speed,t,veer,baseAngle+Math.sin(delta)*.39*smooth(speed/1.32),loose)
 if(loose>0){holdHem(flag,baseAngle,loose,guard);separateFolds(loose)}
}

// ネパールは短い左辺を基準に、二つの辺を同じ連続曲面で標本化する。
function pennants(f,p,rest){
 for(let part=0;part<2;part++)for(let j=0;j<=6;j++){
   const v=part?.511+.489*j/6:.511*j/6
   const span=part?.193+.375*j/6:.011+.568*j/6
   const y=v*ny,k=Math.min(ny-1,Math.floor(y)),b=y-k
   const left=f.offset+30*(part*7+j)
   for(let i=1;i<=9;i++){
     const x=i*span*nx/9,r=Math.floor(x),a=x-r
     const m=(k*row+r)*3
     for(let l=0;l<3;l++){
       const h=m+l,g=h+row*3
       const top=strip[h]+a*(strip[h+3]-strip[h])
       const below=strip[g]+a*(strip[g+3]-strip[g])
       p[left+3*i+l]=rest[left+l]+top+b*(below-top)
     }
   }
 }
 // 上側最終行と下側先頭行の重なる範囲で縫い目を共有。
 const h=f.offset+180
 for(let j=1;j<=9;j++){
   const u=j/3,k=Math.floor(u)
   for(let l=0;l<3;l++){
     const a=h+3*k+l
     p[h+30+3*j+l]=p[a]+(p[a+3]-p[a])*(u-k)
   }
 }
}

// 6面の昼の収録区間は既存の10 Hz標本をそのまま通る。前後の短い区間で曲げ計算へ接続。
// 別の門・別の旗へ複製したり、末尾から頭へループしたりしない。
function cloth(f,p,rest,t,observed){
 const c=f.clip,o=f.offset
 let blend=0,A=0,B=0,q=0
 if(c&&observed){
   const last=c.samples.length/step-1,s=(t-c.start)*10
   blend=smooth(1+Math.min(0,s,last-s)/7)
   const n=Math.min(last,Math.max(0,s)),a=Math.floor(n)
   A=a*step;B=Math.min(last,a+1)*step;q=n-a
 }
 for(let j=0;j<=ny;j++){
   const start=o+j*row*3
   let lastX=0,lastY=0,lastZ=0,dx=0,dy=0,dz=0
   for(let i=3;i<row*3;i++){
     const k=start+i
     let v=rest[start+i%3]+strip[k-o]
     if(blend){
       const a=c.samples[A++],b=c.samples[B++]
       v+=blend*(rest[k]+.00025*(a+(b-a)*q)-v)
     }
     if(blend>0&&blend<1){
       // 2姿勢の直線補間でひだが潰れ、布が縮むのを防ぐ。区間長を復元してから次の列へ。
       if(i%3===0){dx=v-(i===3?rest[start]:lastX);lastX=v;continue}
       if(i%3===1){dy=v-(i===4?rest[start+1]:lastY);lastY=v;continue}
       dz=v-(i===5?rest[start+2]:lastZ);lastZ=v
       const scale=1+.72*Math.min(1,12*blend*(1-blend))*(.1125/Math.sqrt(dx*dx+dy*dy+dz*dz)-1)
       p[k-2]=p[k-5]+dx*scale;p[k-1]=p[k-4]+dy*scale;p[k]=p[k-3]+dz*scale
     }else p[k]=v
   }
 }
 // 観測への移行中だけ、支持辺を動かさず縦糸の伸縮も抑える。
 if(blend>0&&blend<1){
   const gain=Math.min(1,20*blend*(1-blend))
   for(let pass=0;pass<8;pass++)for(let j=0;j<=ny;j++)for(let i=1;i<=nx;i++){
     const k=o+3*(j*row+i)
     if(j)relax(p,k,k-3*row,1.196/ny,gain,false)
     relax(p,k,k-3,1.8/nx,gain,i===1)
   }
 }
}
function relax(p,k,h,d,gain,fixed){
 const x=p[k]-p[h],y=p[k+1]-p[h+1],z=p[k+2]-p[h+2]
 const s=gain*(fixed?1:.5)*(1-d/Math.sqrt(x*x+y*y+z*z))
 p[k]-=s*x;p[k+1]-=s*y;p[k+2]-=s*z
 if(!fixed){p[h]+=s*x;p[h+1]+=s*y;p[h+2]+=s*z}
}

// 規則格子の接線から法線を求める。他の旗や静止中の銘板の法線は再計算しない。
export function clothNormals(p,n,at,w,h){
 const row=3*w
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=at+j*row+i*3,u=i?k-3:k,v=i<w-1?k+3:k,a=j?k-row:k,b=j<h-1?k+row:k
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
   const r=p[v]-p[u],s=p[v+1]-p[u+1],t=p[v+2]-p[u+2]
   const X=y*t-z*s,Y=z*r-x*t,Z=x*s-y*r,inv=1/Math.sqrt(Math.max(1e-25,X*X+Y*Y+Z*Z))
   n[k]=X*inv;n[k+1]=Y*inv;n[k+2]=Z*inv
 }
}

export function flagPlayback(g,east,panels,light,group){
 const {position,normal}=g.attributes,p=position.array,n=normal.array
 const rest=p.slice(),a=east?-.87:1.21
 const wind=windResponse(light,group.rotation.y,a,east?4.2:4.7)
 const flags=panels.map(([id,first,code])=>{
   const offset=first*3,x=p[offset],z=p[offset+2]
   const sphere=new T.Sphere(new T.Vector3(x,7.248,z),2.52)
   return {offset,x,z,sphere,track:gateRecord[(east?'E':'W')+id],seed:x*18.91+z*7.13,clip:readFold((east?'東':'西')+id,code),passes:5,np:code==='np',time:null}
 })
 g.computeBoundingBox()
 g.boundingBox.expandByScalar(3.75)
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 for(const attr of [position,normal])attr.setUsage(T.DynamicDrawUsage)
 const scene=group.parent,mesh=group.children.find(m=>m.geometry===g)
 const mat=new T.Matrix4(),eye=new T.Vector3(),view=new T.Frustum()
 let pending=null
 function apply(t,camera){
   const fl=wind(t??NaN)
   const observed=!light.uniforms.night.value&&!fl.external
   const test=camera&&!camera.isArrayCamera&&t!==null
   if(test){
     mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
     view.setFromProjectionMatrix(mat,camera.coordinateSystem,camera.reversedDepth)
     if(!view.intersectsBox(g.boundingBox))return
     eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(mat.copy(mesh.matrixWorld).invert())
   }
   let lo=Infinity,hi=0
   for(const f of flags){
     // 影の遠景を先に描いた時も、同じ時刻の近景でひだを粗いまま残さない。
     const same=t===f.time&&observed===f.observed
     const priority=same&&f.shadow&&!camera?.isOrthographicCamera
     if(same&&!priority)continue
     if(test){
       if(!view.intersectsSphere(f.sphere))continue
       const d=eye.distanceToSquared(f.sphere.center)
       const detail=d>85*85?1:d>40*40?2:5
       if(priority&&f.passes>=detail)continue
       const rate=d>180*180?8:d>85*85?16:d>40*40?30:0
       if(!priority&&rate&&f.time!=null&&t>=f.time&&t-f.time<1/rate-1e-6&&observed===f.observed)continue
       f.passes=detail
     }else f.passes=5
     f.shadow=!!camera?.isOrthographicCamera
     const o=f.offset,end=o+(f.np?420:size)
     f.time=t;f.observed=observed
     if(t===null)p.set(rest.subarray(o,end),o)
     else{
       shape(f,fl,t,a,light.uniforms.night.value)
       if(f.np)pennants(f,p,rest)
       else cloth(f,p,rest,t,observed)
     }
     if(f.np){
       clothNormals(p,n,o,10,7);clothNormals(p,n,o+210,10,7)
     }else clothNormals(p,n,o,row,ny+1)
     lo=Math.min(lo,o);hi=Math.max(hi,end)
   }
   if(!hi)return
   for(const attr of [position,normal]){
     // 影と主画面で転送の間に別の旗が見えた場合、まだ転送していない区間を失わない。
     for(const r of attr.updateRanges){lo=Math.min(lo,r.start);hi=Math.max(hi,r.start+r.count)}
     attr.clearUpdateRanges()
     attr.addUpdateRange(lo,hi-lo)
     attr.needsUpdate=true
   }
 }
 if(!scene?.isScene||!mesh)return t=>apply(Number.isFinite(t)?t:null)
 const before=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,root,camera,target){
   before.call(this,renderer,root,camera,target)
   if(east)sideHooks.get(light)?.(camera)
   if(group.visible&&mesh.visible&&mesh.parent===group)apply(pending,camera)
 }
 return t=>{pending=Number.isFinite(t)?t:null}
}
