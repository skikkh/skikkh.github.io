// C04 韓国館。寸法は外殻の測量面と、公式VR館内映像（3840×1920 全周）の方位・俯角から逆算した値。
import * as T from './lib/three.module.min.js'
import {M,dice,noise,rough} from './hall-c04-parts.js'
import {plates,rectUV} from './hall-c04-prints.js'

const V=(...a)=>new T.Vector3(...a),pi=Math.PI
// 第1室の織り格子。芯と一目の寸法。
export const loom={x:14.02,z:-23.75,pitch:1.6}
export const lanes={rows:[.87,2.47,4.07],ceiling:6.17,side:6.42,end:8.88}
export const islands=[[9.25,-44.9,2.05,1.45,0],[13.85,-39.05,1.62,1.35,1.9],[14.0,-51.1,1.6,1.35,.8]]
const white=0xd9d4ca,black=0x141517,steel=0x3a3c3f

export function poster(m,x,y,z,w,h,yaw,rect,gain=0,{pitch=0,cycle=0}={}){
  const [a,b,c,d]=cycle?[0,0,1,1]:rectUV(rect)
  m.at(x,y,z,yaw,m=>m.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],0xffffff,cycle,gain,[a,b,c,b,c,d,a,d]),pitch)
}
function stanchion(m,x,z){
  m.rod([x,.02,z],[x,.045,z],.155,0x18191b,M.metal,{end:.145,sides:14})
  m.rod([x,.04,z],[x,.94,z],.026,0x1b1c1e,M.metal,{sides:8})
  m.rod([x,.89,z],[x,.955,z],.036,0x1b1c1e,M.metal,{sides:8})
}
function belt(m,points,color,gain=1){
  points.forEach(p=>stanchion(m,...p))
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],l=Math.hypot(c-a,d-b)
    if(l>3.4)continue
    for(let j=0;j<4;j++){
      // 布帯は支柱間でわずかに垂れる
      const s=t=>[a+(c-a)*t,.915-.035*Math.sin(t*pi),b+(d-b)*t],p=s(j/4),q=s((j+1)/4)
      m.quad([p[0],p[1]-.024,p[2]],[q[0],q[1]-.024,q[2]],[q[0],q[1]+.024,q[2]],[p[0],p[1]+.024,p[2]],color,M.paint,gain)
    }
  }
}
const grille=(m,x,z,y=.026,r=.112)=>m.disc(x,y,z,r,0x9a9c9c,M.vent,24)
function exitSign(m,x,y,z,yaw){
  m.at(x,y,z,yaw,m=>{
    m.box(0,0,.02,.29,.27,.05,0xb9c4bc)
    m.box(0,0,.047,.27,.25,.006,0xd9fff0,M.lamp,.92)
    // 緑の人形と扉、矢の見え方を実物の大きさで
    m.box(-.045,-.005,.052,.07,.18,.004,0x06a25a,M.lamp,.8);m.box(.05,.045,.052,.045,.045,.004,0x06a25a,M.lamp,.8)
    m.box(.05,-.02,.052,.035,.085,.004,0x06a25a,M.lamp,.8,0,0,.35);m.box(.085,-.07,.052,.08,.022,.004,0x06a25a,M.lamp,.8,0,0,-.5)
  })
}
function lockerBox(m,x,y,z){
  m.box(x,y+.28,z,.26,.56,.26,0x111214,M.metal);m.box(x-.134,y+.4,z,.006,.08,.13,0xb3262a)
}

export function canopy(m,sign){
  for(let i=0;i<5;i++){
    const x=[12.30,14.285,16.27,18.25,20.24][i]
    m.box(x,1.31,-13.86,1.14,2.5,.02,0xc49a69,M.slat)
    for(const s of [-1,1])m.box(x+s*.562,1.31,-13.39,.018,2.5,.93,0xb98f5f,M.slat)
    m.box(x,.045,-13.39,1.12,.02,.95,0x57534d,M.carpet)
    m.box(x,2.555,-13.39,1.12,.02,.95,0xd3b288,M.slat)
    m.disc(x+.05,2.538,-13.32,.062,0xfff0cf,M.lamp,16,1.25)
    m.box(x-.14,1.43,-13.815,.66,.4,.05,0x0e0f11,M.metal)
    poster(sign,x-.14,1.43,-13.786,.61,.35,0,plates.booth,.95)
    m.boulder(x-.14,1.16,-13.8,.075,.075,.06,3,0x18191b,{detail:1,rough:0,kind:M.metal})
    m.rod([x-.14,1.19,-13.82],[x-.14,1.24,-13.83],.008,0x18191b)
    poster(sign,x+.583,2.13,-12.885,.047,.058,0,plates.digits[i])
  }
  // 正面右の案内画面と吊り具
  m.box(24.36,3.44,-13.87,2.52,1.46,.1,0x0d0e10,M.metal)
  poster(sign,24.36,3.44,-13.815,2.44,1.373,0,plates.pages[0],.88,{cycle:1})
  for(const x of [23.36,25.36]){m.box(x,3.42,-13.98,.07,1.7,.12,0x9ea1a3,M.metal);m.box(x,2.62,-13.9,.1,.1,.16,0x9ea1a3,M.metal)}
  m.rod([23.02,2.64,-13.86],[25.7,2.64,-13.86],.03,0x9ea1a3)
  // 黒い枠の自動扉口。開館中は両側の透明扉を屋外側へ開放。
  m.box(24.36,2.57,-14.07,2.3,.3,.15,0x101113,M.metal)
  for(const x of [23.255,25.455])m.box(x,1.21,-14.07,.09,2.42,.15,0x101113,M.metal)
  m.box(22.09,.518,-14.088,2.33,.058,.052,0xa8aaa6,M.metal);m.box(24.36,.022,-14.1,2.12,.016,.1,0x8c8e8f,M.metal)
  for(const x of [23.31,25.4])for(const y of [.09,2.3])m.box(x,y,-13.98,.03,.07,.18,0xb8babb,M.metal)
  // 自立画面
  m.at(11.98,0,-7.9,pi/2,m=>{
    m.box(0,1.63,0,1.96,1.13,.07,0x0b0c0e,M.metal)
    for(const s of [-1,1]){m.box(s*.27,.68,-.05,.07,1.3,.06,0x17181a,M.metal);m.box(s*.27,.055,.03,.07,.05,.72,0x17181a,M.metal)}
    m.box(0,.95,.12,.74,.03,.34,0x1b1c1e,M.metal)
  })
  poster(sign,12.022,1.63,-7.9,1.9,1.069,pi/2,plates.waiting,.86)
  belt(m,[[12.5,-10.55],[14.3,-10.52],[16.1,-10.53],[17.9,-10.5],[19.7,-10.51],[21.47,-10.52],[21.57,-11.53],[21.8,-12.55]],0x17181b)
  belt(m,[[13.4,-7.15],[15.3,-7.12],[17.2,-7.14],[19.0,-7.12],[20.8,-7.13]],0x17181b)
  belt(m,[[17,-11.86],[18.7,-11.8]],0x17181b)
  // 縦幕と小型の案内台
  m.box(22.05,.045,-13.62,.52,.03,.36,0x17181a,M.metal);m.rod([22.05,.05,-13.72],[22.05,1.86,-13.86],.012,0x2b2c2e)
  poster(sign,22.05,.98,-13.72,.92,1.75,0,plates.standee,0,{pitch:-.075})
  m.rod([21.42,.02,-13.35],[21.42,.045,-13.35],.14,0x151618,M.metal);m.rod([21.42,.04,-13.35],[21.42,1.1,-13.35],.014,0x151618)
  m.box(21.42,1.24,-13.35,.34,.44,.025,0x121315,M.metal,1,0,-.28);m.box(21.42,1.243,-13.334,.29,.39,.012,0xe8e8e4,M.paint,1,0,-.28)
  // 正面盤の裏にある横長画面。待機列側から見える。
  poster(sign,18.02,2.25,-2.966,15.0,1.5,pi,plates.woods,.72)
  for(const y of [1.48,3.02])m.box(18.02,y,-2.96,15.12,.05,.03,0xc9c4b4,M.metal)
}

export function vestibule(m){
  const wall=0x828381
  m.floor(20.95,25.5,-17.05,-14.12,.022,0x43423d,M.carpet)
  m.ceiling(20.95,25.5,-17.05,-14.55,2.75,0x747573)
  m.wall('z',-14.55,20.95,25.5,2.75,wall,-1,[[23.3,25.42,2.42]],0,.44)
  m.wall('z',-17.05,20.95,25.5,2.75,wall,1)
  m.wall('x',25.5,-17.05,-14.55,2.75,wall,-1)
  m.wall('x',20.95,-17.05,-14.55,2.75,wall,1,[[-16.76,-14.92,2.28]],0,.2)
  const frame=0x17181a
  for(const z of [-16.79,-14.89])m.box(20.955,1.15,z,.05,2.3,.075,frame,M.metal)
  m.box(20.955,2.315,-15.84,.05,.075,1.98,frame,M.metal);m.box(20.85,.026,-15.84,.2,.012,1.84,0xa7a8a6,M.metal)
  // 第1室側へ開放した黒い両開き扉、握り棒と上部の戸閉め具
  for(const [z,s] of [[-16.73,1],[-14.95,-1]]){
    m.box(20.28,1.14,z,.9,2.23,.045,0x1d1e20,M.metal);m.box(20.28,1.14,z+s*.024,.78,2.09,.004,0x222326,M.metal)
    m.rod([19.95,.75,z+s*.07],[19.95,1.32,z+s*.07],.014,0x0c0d0e);for(const y of [.8,1.27])m.rod([19.95,y,z],[19.95,y,z+s*.07],.009,0x0c0d0e)
    m.box(20.5,2.18,z+s*.05,.24,.05,.05,0x8b8d8e,M.metal);m.box(20.68,2.21,z+s*.1,.36,.016,.02,0x8b8d8e,M.metal,1,s*.35)
  }
  for(const [x,w] of [[23.92,1.02],[24.96,.86]])m.rod([x-w/2,2.58,-14.72],[x+w/2,2.58,-14.72],.085,0x202123,M.metal,{sides:14})
  exitSign(m,23.0,2.12,-14.555,pi)
  m.box(25.475,1.28,-15.2,.04,.46,.52,0xb2ae9f);m.box(25.45,1.3,-15.2,.012,.4,.46,0xa49f8f);m.box(25.44,1.36,-15.04,.012,.13,.09,0x16171a);m.box(25.44,1.22,-15.27,.01,.2,.018,0x2b2c2e)
  m.box(25.47,1.26,-14.74,.05,.66,.3,0xb7b2a3)
  m.at(25.438,1.27,-14.74,-pi/2,m=>{for(let i=0;i<20;i++){const a=i/20*2*pi,b=(i+1)/20*2*pi;m.rod([.085*Math.cos(a),.1*Math.sin(a),0],[.085*Math.cos(b),.1*Math.sin(b),0],.013,0xff2a30,M.lamp,{sides:5,caps:false,gain:1.1})};m.rod([0,0,-.004],[0,0,.006],.066,0x5a1113,M.paint,{sides:18})})
  lockerBox(m,25.32,.02,-16.86)
  for(const y of [1.57,1.2])m.box(22.25,y,-17.035,.075,.115,.012,0xc9c7bd)
  m.box(21.7,1.42,-14.562,.07,.11,.012,0xc9c7bd)
  for(let i=0;i<13;i++)for(let j=0;j<4;j++)m.disc(21.45+j*.055,.027,-15.24-i*.1,.011,0xc8c6bf,0,6)
  for(const [x,z] of [[24.1,-15.9],[21.95,-15.8]]){m.rod([x,2.752,z],[x,2.735,z],.075,0xd7d6d0,M.paint,{sides:18});m.at(x,2.733,z,0,m=>m.disc(0,0,0,.055,0xfff4e2,M.lamp,18,1.45))}
  m.rod([21.1,2.75,-16.95],[21.1,2.68,-16.95],.055,0xd9d8d2,M.paint);m.boulder(21.1,2.65,-16.95,.1,.09,.1,1,0x141518,{detail:1,rough:0,kind:M.metal})
}

export const vents1=[[-107,57],[-40,46],[21,51],[98,38.5],[164,40.5],[59,35],[-97,32.5],[-152,38],[-64,30],[-21,29],[10,30.5],[36,26],[-126,27.5],[133,31],[-142,23.4],[72,24.4],[-9,17.6]].map(([a,e])=>{
  // 34秒の画面の方位と俯角。方位0が正面側、右回り。
  const r=1.68/Math.tan(e*pi/180),t=a*pi/180
  return [loom.x-r*Math.sin(t),loom.z+r*Math.cos(t)]
})
// 灯体は全数を実際の格子に置く。天井48、壁84、計132。
export function lamps(){
  const top=[],side=[],q=loom.pitch
  for(let j=0;j<8;j++)for(let i=0;i<6;i++)top.push({i:i-2.5,j:j-3.5,p:V(loom.x+(i-2.5)*q,lanes.ceiling,loom.z+(j-3.5)*q)})
  lanes.rows.forEach((y,row)=>{
    for(const s of [-1,1]){
      for(let j=0;j<8;j++)side.push({row,wall:'x',s,k:j-3.5,p:V(loom.x+s*lanes.side,y,loom.z+(j-3.5)*q),n:V(-s,0,0)})
      for(let i=0;i<6;i++)side.push({row,wall:'z',s,k:i-2.5,p:V(loom.x+(i-2.5)*q,y,loom.z+s*lanes.end),n:V(0,0,-s)})
    }
  })
  return {top,side}
}
export function weaving(m){
  const x0=7.3,x1=20.75,z0=-33.1,z1=-14.4,top=7.45,ink=0x303133
  m.floor(x0,x1,z0,z1,.02,0xffffff,M.checker)
  m.ceiling(x0,x1,z0,z1,top,0x686a69)
  m.wall('x',x0,z0,z1,top,ink,1);m.wall('x',x1,z0,z1,top,ink,-1,[[-16.76,-14.92,2.28]])
  m.wall('z',z1,x0,x1,top,ink,-1);m.wall('z',z0,x0,x1,top,ink,1,[[7.7,9.55,2.3]],0,.15)
  vents1.forEach(([x,z])=>grille(m,x,z,.025))
  const {top:high,side}=lamps()
  for(const {p} of high){
    m.box(p.x,p.y+.44,p.z,.24,.1,.22,0x1b1c1e,M.metal)
    for(const s of [-1,1])m.box(p.x+s*.125,p.y+.25,p.z,.03,.32,.1,0x1b1c1e,M.metal)
    m.rod([p.x,p.y+.33,p.z],[p.x,p.y+.01,p.z],.075,0x202124,M.metal,{end:.092,sides:12})
  }
  for(const {p,n} of side){
    const q=p.clone().addScaledVector(n,-.2)
    m.at(q.x,q.y,q.z,Math.atan2(n.x,n.z),m=>{
      m.box(0,.2,.02,.27,.12,.22,0x1b1c1e,M.metal)
      for(const s of [-1,1])m.box(s*.125,.03,.04,.028,.28,.1,0x1b1c1e,M.metal)
      m.rod([0,-.01,-.04],[0,0,.2],.072,0x212225,M.metal,{end:.09,sides:12})
    })
  }
  // 灯体を留める水平管と天井の格子
  for(const y of lanes.rows){
    for(const s of [-1,1]){
      const wx=loom.x+s*(lanes.side+.22),wz=loom.z+s*(lanes.end+.22)
      m.rod([wx,y+.27,s>0?-17:z0+.15],[wx,y+.27,z1-(s>0?2.6:.15)],.024,0x17181a,M.metal,{sides:7})
      m.rod([s>0?x0+.15:9.72,y+.27,wz],[x1-.15,y+.27,wz],.024,0x17181a,M.metal,{sides:7})
    }
  }
  for(let i=0;i<6;i++){const x=loom.x+(i-2.5)*1.6;m.rod([x,6.72,z0+.2],[x,6.72,z1-.2],.026,0x222325,M.metal,{sides:7})}
  for(let j=0;j<8;j++){const z=loom.z+(j-3.5)*1.6;m.box(loom.x,top-.004,z+.8,x1-x0,.006,.018,0x454746)}
  for(let i=0;i<5;i++)m.box(loom.x+(i-2)*2.7,top-.005,loom.z,.018,.006,z1-z0,0x454746)
  for(const [u,v] of [[-2.35,3.2],[2.35,3.2],[-2.35,-3.2],[2.35,-3.2]])m.disc(loom.x+u,top-.012,loom.z+v,.085,0xffe7c8,M.lamp,16,.9)
  const yellow=0xe0a522
  belt(m,[[-4.96,-5],[-4.96,-3],[-4.96,-1],[-4.96,1],[-4.96,3.1]].map(([x,z])=>[loom.x+x,loom.z+z]),yellow)
  belt(m,[[4.96,-5.7],[4.96,-3.6],[4.96,-1.6],[4.96,.4],[4.96,2.5],[4.96,4.6]].map(([x,z])=>[loom.x+x,loom.z+z]),yellow)
  belt(m,[[-2.8,7],[-.55,7],[1.75,7]].map(([x,z])=>[loom.x+x,loom.z+z]),yellow)
  belt(m,[[-2.8,-7],[-.25,-7],[2.3,-7]].map(([x,z])=>[loom.x+x,loom.z+z]),yellow)
  // 東側中央、黒布を掛けた操作卓
  m.box(loom.x+5.85,.42,loom.z,.62,.8,1.55,0x15161a,M.carpet);m.box(loom.x+5.85,.835,loom.z,.7,.02,1.63,0x1a1b1f,M.carpet)
  for(let i=0;i<13;i++)m.rod([loom.x+5.53,.03,loom.z-.74+i*.123],[loom.x+5.55,.82,loom.z-.74+i*.123],.024,0x111217,M.carpet,{sides:6,caps:false})
  m.box(loom.x+5.8,.89,loom.z-.25,.32,.1,.46,0x24262a,M.metal);m.box(loom.x+5.9,.96,loom.z+.36,.1,.24,.38,0x1b1c1f,M.metal)
  exitSign(m,20.72,2.62,-15.84,-pi/2);exitSign(m,8.62,2.62,-33.06,0)
}
