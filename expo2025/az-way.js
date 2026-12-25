// C07。3-4-1の水盤の縁。前庭から見ると v が大きい側が右手。
export const azBanks=[
 [[-3.06,-4.076],[.275,-4.626],[3.21,-2.878],[5.88,-4.626],[8.79,-3.939],[11.683,-5.176],[14.612,-4.589],[17.27,-5.95],[20.183,-5.95]],
 [[-3.06,-10.504],[.382,-11.121],[3.302,-9.764],[6.303,-11.266],[8.996,-10.364],[11.795,-10.654],[14.596,-9.506],[17.683,-8.999],[20.183,-8.999]]
]
export const azFigures=[
 [2.075,-2.832],[4.873,-11.584],[7.68,-2.852],[10.482,-12.075],
 [13.275,-3.378],[16.075,-11.205],[18.795,-4.122]
]
// 入口の二枚戸・劇場の縦幕・展示と物販の間の開口は描画と共有。
export const room=[26.43,-7.22,4.05,4.64,2.6]
export function theatreEdge(u,v){
 const [x,z,a,b,r]=room
 const dx=Math.abs(u-x)-a+r,dz=Math.abs(v-z)-b+r
 return Math.min(0,Math.max(dx,dz))+Math.hypot(Math.max(dx,0),Math.max(dz,0))-r
}
export function opening(u,v){
 return u<22.8&&v> -9.86&&v< -8.23||u>30.1&&v> -7.84&&v< -6.16
}
function clearBank(u,v,bank,dir){
 for(let i=0;i<bank.length-1;i++){
  if(u>=bank[i][0]-.245&&u<bank[i+1][0]+.245&&dir*(v-bank[i][1])<.298)return false
 }
 return true
}
// 1階の昇降口。売店の棚が並ぶ壁の開口から入り、正面に扉、左右の壁に額がある。
// 幅と奥行きは会期の正面写真と館内映像611秒の場面から推定。u,v は扉のある壁の左端。
export const landing={u:34.6,v:-10.246,w:2.56,d:4.62,h:2.83,door:1.29,gate:[.6,1.745]}
function liftWay(u,v){
 const x=u-landing.u,z=v-landing.v
 if(z>landing.d-.28)return x>landing.gate[0]+.24&&x<landing.gate[1]-.22
 return x>.26&&x<landing.w-.26&&z>.646
}
// 前庭の勾配。既設の舗装高と水盤縁の高さに合わせ、劇場側を水平にする。
export const pathHeight=u=>.012+.104*Math.min(1,Math.max(0,(u+3.06)/15.2))
export function azFloor(x,z,eye){
 if(x<59.3||x>86||z< -239||z> -191)return
 const u=-(x-69.757835)*.16132155+(z+234.61142)*.98690190
 const v=-(x-69.757835)*.98690190-(z+234.61142)*.16132155
 if(u>42&&u<42.48&&v> -2.44&&v<2.82||u>42&&u<43.06&&v>2.4&&v<2.82)return false
 if(u>=-3.06&&u<34.4&&v< -14.19&&v> -15.26)return false
 if(u< -3.36||u>38.04||v< -14.56||v>2.82)return
 if(eye>7&&eye<10&&u>19.55&&v<0)return cafeFloor(u,v)
 if(u<31.1&&v>=0)return v<2.61-.044*u?false:undefined
 if(u>=19.55&&u<34.98&&v< -13.59)return false
 if(u<19.55){
  if(v< -14.44)return
  if(!clearBank(u,v,azBanks[0],-1)||!clearBank(u,v,azBanks[1],1))return false
  for(const [x,z]of stands)if(u>x-.18&&u<x+1.08&&Math.abs(v-z)<.18+.55*Math.max(0,Math.min(1,1-(u-x)/.921)))return false
  if(u<.59)for(const z of [-5.90,-6.99,-8.13,-9.49])if(Math.abs(v-z)<.16)return false
  return pathHeight(u)
 }
 if(v>-.22&&u>30.99){
  if(v>1.5||u>37.8)return
  return .114-.097*Math.min(1,Math.max(0,(v-.48)/1.01))
 }
 if(u>37.69||v< -13.68)return
 if(u<=20.48)return v> -8.25&&v< -6.69?.116:false
 if(v>=-.69)return u>33.1&&u<34.82?.116:false
 if(u>37.12||v< -12.86)return false
 if(Math.abs(u-35.13)<.51&&v> -5.1&&v< -4.4)return false
 if(u>33.5&&v< -4.82)return liftWay(u,v)?.116:false
 if(u<30.8){
  if(opening(u,v)&&v< -8.42||u>30.1&&v> -7.62&&v< -6.4)return .116
  if(theatreEdge(u,v)<-.265)return .116
  if(u<21.71&&v> -9.61&&v< -6.56&&Math.hypot(u-18.56,v+7.63)<3.32)return .116
  if(u>30.04&&v> -7.59&&v< -6.4)return .116
  return false
 }
 if(v< -5.24){
  if(v< -11.78||u>33.26||u<31.19&&(v< -7.55||v> -6.4))return false
  if(v> -5.84&&(u<31.815||u>32.425))return false
 }else{
  if(u<31.25||v< -4.82&&u>32.43||u>36.49)return false
  if(u>32.24&&u<34.57&&v> -4.668&&v< -3.47||u>35.28&&v> -3.9&&v< -2.5)return false
 }
 return .116
}
export const stands=[[4.08,-6.41],[6.78,-8.12],[9.5,-6.41],[12.21,-8.12],[15,-6.41]]

// 3階の窓は3-4-1で高さ7.28～10.16m。鉢・丸椅子・テーブルは写真からの配置推定。
export const teaHeight=7.224
export const planters=[[34.91,-2.717,1.68],[31.348,-5.431,1.21],[31.504,-2.094,1.263]]
export const tables=[[33.657,-4.499],[32.983,-5.293],[35.694,-4.768],[36.916,-3.242],[33.313,-1.192],[29.798,-2.216],[31.28,-3.766],[30.093,-4.095],[36.334,-1.196]]
export const stools=[[33.297,-3.983],[33.493,-5.728],[32.781,-5.909],[36.297,-4.823],[35.228,-5.207],[36.864,-3.906],[36.85,-2.622],[32.742,-1.021],[29.981,-1.61],[29.709,-2.849],[31.964,-3.754],[29.624,-3.735],[36.893,-1.295]]
function cafeFloor(u,v){
 if(v< -7.55){
  if(u<27.89||u>32.455||v< -10.91)return false
  if(v> -8.067&&(u<28.31||u>29.182))return false
  return teaHeight
 }
 if(u<28.18&&v< -5.13||u<27.747||u>37.05||v>-.746)return false
 if(v> -1.008&&Math.abs(u-28.93)<1.06)return false
 for(const [x,z,r]of planters)if(Math.hypot(u-x,v-z)<r+.21)return false
 for(const [x,z]of tables)if(Math.hypot(u-x,v-z)<.537)return false
 for(const [x,z]of stools)if(Math.hypot(u-x,v-z)<.368)return false
 return teaHeight
}
// 昇降ボタンは扉の前にだけ表示。非公開階を移動先に含めない。face は降りた後の向き（u,v）。
const cafeUp={az:true,dir:1,label:'3階のカフェへ上がる',to:[28.738,teaHeight,-9.893],face:[.308,.951]}
const cafeDown={az:true,dir:-1,label:'1階の売店へ下りる',to:[landing.u+landing.door,.116,-9.2],face:[0,1]}
// 到着した階の扉前も乗り場なので、続けて押しても直後には折り返さない。
let settled=0
export function cafeLift({x,y,z}){
 if(x<60||x>76||z< -214||z> -195||performance.now()<settled)return
 const u=-(x-69.757835)*.16132155+(z+234.61142)*.98690190
 const v=-(x-69.757835)*.98690190-(z+234.61142)*.16132155
 if(y>7&&y<10&&u>27.86&&u<29.58&&Math.abs(v+9.893)<.761)return cafeDown
 if(y<2.6&&u>34.8&&u<36.95&&v> -9.7&&v< -8.55)return cafeUp
}
export function changeFloor(aim,view,choice){
 const [u,h,v]=choice.to,[a,b]=choice.face
 aim.base.set(69.757835-.16132155*u-.9869019*v,h+1.67,-234.61142+.9869019*u-.16132155*v)
 view.base.copy(aim.base)
 aim.pitch=view.pitch=0
 aim.yaw=view.yaw=Math.atan2(-.16132155*a-.9869019*b,.16132155*b-.9869019*a)
 settled=performance.now()+650
}
