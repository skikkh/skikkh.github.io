// C07。3-4-1の水盤の縁。前庭から見ると v が大きい側が右手。
export const azBanks=[
 [[-3.06,-4.076],[.275,-4.626],[3.21,-2.878],[5.88,-4.626],[8.79,-3.939],[11.683,-5.176],[14.612,-4.589],[17.27,-5.95],[20.183,-5.95]],
 [[-3.06,-10.504],[.382,-11.121],[3.302,-9.764],[6.303,-11.266],[8.996,-10.364],[11.795,-10.654],[14.596,-9.506],[17.683,-8.999],[20.183,-8.999]]
]
export const azFigures=[
 [2.14,-2.86],[4.835,-11.589],[7.64,-2.84],[10.43,-12.15],
 [13.19,-3.47],[15.97,-11.36],[18.81,-4.2]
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
  if(u>32.24&&u<34.57&&v> -4.668&&v< -3.47||u>35.28&&v< -3.08)return false
 }
 return .116
}
export const stands=[[4.08,-6.41],[6.78,-8.12],[9.5,-6.41],[12.21,-8.12],[15,-6.41]]

// 3階の窓は3-4-1で高さ7.28～10.16m。鉢・丸椅子・テーブルは写真からの配置推定。
export const teaHeight=7.224
export const planters=[[34.53,-2.989,1.68],[30.323,-5.21,1.21],[27.824,-2.353,1.263]]
export const tables=[[32.063,-2.458],[31.978,-4.478],[34.03,-5.31],[36.451,-4.12],[33.322,-1.077],[30.19,-2.177],[28.2,-5.484],[29.43,-3.69],[26.355,-1.213]]
export const stools=[[31.457,-2.226],[32.185,-1.845],[32.523,-4.91],[32.346,-3.965],[33.406,-5.442],[34.64,-5.335],[36.661,-4.724],[32.729,-1.074],[30.412,-1.57],[30.307,-2.79],[28.16,-6.09],[29.037,-4.155],[26.12,-1.736]]
function cafeFloor(u,v){
 if(u<25.83||u>37.16||v>-.676||v< -7.59||u<28.04&&v< -5.63)return false
 for(const [x,z,r]of planters)if(Math.hypot(u-x,v-z)<r+.21)return false
 for(const [x,z]of tables)if(Math.hypot(u-x,v-z)<.537)return false
 for(const [x,z]of stools)if(Math.hypot(u-x,v-z)<.368)return false
 return teaHeight
}
// 既存の昇降ボタンを店舗の奥にだけ表示。非公開階を移動先に含めない。
const cafeUp={az:true,dir:1,label:'3階のカフェへ上がる',to:[26.482,teaHeight,-4.649]}
const cafeDown={az:true,dir:-1,label:'1階の売店へ下りる',to:[31.534,.116,-2.653]}
export function cafeLift({x,y,z}){
 if(x<60||x>74||z< -214||z> -198)return
 const u=-(x-69.757835)*.16132155+(z+234.61142)*.98690190
 const v=-(x-69.757835)*.98690190-(z+234.61142)*.16132155
 if(y>7&&y<10&&u>25.78&&u<27.32&&Math.abs(v+4.649)<.922)return cafeDown
 if(y<2.6&&u>31.21&&u<32.92&&Math.abs(v+2.653)<1.095)return cafeUp
}
export function changeFloor(aim,view,choice){
 const [u,h,v]=choice.to
 aim.base.set(69.757835-.16132155*u-.9869019*v,h+1.67,-234.61142+.9869019*u-.16132155*v)
 view.base.copy(aim.base)
 aim.pitch=view.pitch=0
 aim.yaw=view.yaw=Math.atan2(-.16132155,-.9869019)
}
