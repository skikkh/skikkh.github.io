// null²（X04）館内の座標と歩ける範囲。
// 竣工図の1階・2階・断面と、竣工写真2枚の消失点から求めた値。u は南、v は西、高さは館内の床から。
const n=Math.hypot(.367,.93),C=.367/n,S=.93/n
export const ORIGIN=[-16.434,150.559],TURN=[C,S]
// 既設の外壁下端と扉上端の高さに合う床の世界高。前面の舗装との差は約3cm。
export const LEVEL=.24
export const toWorld=(u,v)=>[ORIGIN[0]-C*u-S*v,ORIGIN[1]+S*u-C*v]
export const toLocal=(x,z)=>{const a=x-ORIGIN[0],b=z-ORIGIN[1];return [S*b-C*a,-S*a-C*b]}

// 展示室。床と天井は1.468m角のLED盤が6列、北と東は合わせガラス、西と南は鏡。
export const ROOM={u:-6.325,v:-7.395,half:4.405,top:9,glass:6.03,cell:8.81/6}
// 床の周囲100mmと天井の周囲115mmは黒い枠。
export const LAMP={floor:4.305,ceil:4.29}
export const DOOR={west:-4.069,south:-13.03,width:1.05,room:-6.055,roomWidth:1,roomTop:2.46,leaf:.53}
export const STAGE={high:1.92,north:[-14.57,-13.14],east:[-15.65,-14.22],arc:[-10.77,-11.89,2.35]}
export const STAIR={tread:.301,rise:.16,north:-4.56,east:-3.44,steps:11}
// 天井の開口はLEDの目地に接する0.5m角。支柱と箱は室の中心から南と西へ1.86m。
export const POST={at:1.86,hole:1.718,open:.25,half:.2,cap:.38,low:7.66,mid:8.01,high:8.9}
// ガラス上端に載る細長い箱。
export const SLIM={low:6.042,high:6.212,deep:.24}
export const SLAB={wide:1.92,low:.19,high:2.43,deep:.28}

const within=(x,a,b)=>x>=a&&x<=b
// 体の半径を引いた通路だけを数値で返す。壁・ガラス・展示は false、館の外は undefined。
export function levelAt(u,v){
  // 西扉。待機列の帯と開いた扉を避ける。扉前の舗装は既設の歩行格子では塞がっている。
  if(v>-.74&&v<1&&within(u,-5.3,-2.8)){
    if(within(u,-4.43,v>.32?-3.8:-3.72))return 0
    return v<.1?false:undefined
  }
  // 南扉。退出の列へ出るまでを受け持つ。
  if(u>.5&&u<2.25&&within(v,-14.2,-11.9)){
    if(within(v,-13.38,-12.68))return 0
    return u<1.1?false:undefined
  }
  if(u<-15.25||u>1.1||v<-16.3||v>.1)return
  // 西の回廊と、北の回廊への曲がり角。
  // 消毒の台と、白い板の台二つを避ける。
  if(v>-2.36)return within(u,-12.88,-2.13)&&v<=-.73&&!(v<-1.96&&within(u,-5.08,-4.06))&&Math.hypot(u+12.75,v+1.08)>.34?0:false
  if(v>-3.2){
    if(within(u,-12.88,-11.02))return 0
    return within(u,-6.31,-5.8)?0:false
  }
  // 展示室。開いた二枚の扉と、向きを変えるモノリスの回転範囲を避ける。
  if(u>-10.72&&u<-1.93&&v>-11.79){
    if(!within(u,-10.48,-2.17)||v<-11.55)return false
    if(v>-3.76&&(Math.abs(u+6.585)<.24||Math.abs(u+5.525)<.24))return false
    if(v>-3.24)return within(u,-6.31,-5.8)?0:false
    return Math.hypot(u-ROOM.u,v-ROOM.v)<1.17?false:0
  }
  // 南の退出通路。東の回廊との境は、遮光の仕切りの東側だけが開く。
  if(u>-2.18){
    if(u<-1.72)return within(v,-13.88,-12.98)?0:v<-14.02&&u<-2.12&&v>-15.45?0:false
    return within(v,-13.88,-12.33)&&u<=.5?0:false
  }
  if(u<-14.37||v<-15.45)return false
  const [cu,cv,r]=STAGE.arc,{high}=STAGE
  if(u<cu&&v<cv){
    // 円弧の内側は回廊、外側は観覧ステージ。
    const d=Math.hypot(u-cu,v-cv)
    return d<r-.2?0:d>r+.2?high:false
  }
  if(u<cu){
    if(within(u,-12.94,-10.95))return 0
    // 階段の始まりより西は、壁際まで回廊の床が続く。
    if(v>STAIR.north+.06)return within(u,-14.37,-10.95)?0:false
    if(u>-13.34)return false
    return climb(STAIR.north-v)
  }
  if(within(v,-14.02,-12.02))return 0
  if(u>STAIR.east+.06)return v<-12.02?0:false
  if(v>-14.42)return false
  return climb(STAIR.east-u)
}
function climb(run){
  if(run<=0)return 0
  return STAIR.rise*Math.min(STAIR.steps+1,Math.floor(run/STAIR.tread)+1)
}
export function floorAt(x,z){
  // 建物から離れた場所では座標変換もしない。
  if(x< -19||x>5||z<135||z>160)return
  const [u,v]=toLocal(x,z),h=levelAt(u,v)
  return typeof h==='number'?h+LEVEL:h
}
