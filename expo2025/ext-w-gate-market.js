// 西ゲートの店舗棟のトイレ入口（WC08、W35）。車いす用の扉2枚、札、男女の案内板、会場の地図、点字ブロック。
// 寸法は協会の実写947（向き0、22、40、330度の4枚）から解いた。u は棟の右端から左へ、v は壁から奥へのm（market-rooms.js と同じ）。
// 実写で読めない字と、案内板の間取り図、一覧の小さな図、地図の中身は描かない。白い角丸や無地の紙だけを置く。
import * as T from './lib/three.module.min.js'
import {letterSheet,picto} from './ext-common-l-print.js'
import {surfaces} from './ext-w-metal.js'

const W=1400,H=1400,black='#2c2d32',cream='#fbfbf2'
// 幅540×高さ1350。実写の案内板の比率。
function paint(p){
  const {box,round,text,line}=p
  box(0,0,W,H,black)
  picto(p,'男女',124,50,320)
  text('トイレ',198,398,146,44,cream,600);text('Toilets',224,460,92,25,cream,500)
  line(cream,2,'M160 525H390V748H160Z')
  for(let i=0;i<8;i++)round(112,861+i*57,44,44,5,cream)
  round(279,1103,155,116,8,cream);round(279,1254,44,44,5,cream)
  // 扉の札 400×792。左の扉は小さな図記号が2つ、右の扉は4つ。
  for(const [x,n]of [[560,1],[980,2]]){
    picto(p,'車椅子',x+66,50,268)
    for(let i=0;i<n;i++)for(const k of [50,222])round(x+k,415+i*180,128,128,14,cream)
  }
  // 二つの扉の間の上の札 400×410
  picto(p,'車椅子',560+78,860,244)
  // 会場の地図の紙 400×300。左下の赤い印だけが写真で形まで分かる。
  box(980,820,400,300,'#d9dadb');box(988,828,384,284,'#f4f4f3');box(1076,1030,64,32,'#b5323b')
  // 案内板の右上の小さな白い札
  box(980,1150,100,105,cream);line('#3a3a3c',5,'M988 1158H1072V1247H988Z')
}
const face=-.056 // 縦波の外壁の表
const plates=[
  // 左u,右u,下y,上y,v,図の左,上,幅,高さ
  [4.66,4.04,.60,2.15,face-.022,0,0,540,1350],[4.14,4.03,2.03,2.14,face-.026,980,1150,100,105],
  [7.757,7.520,1.066,1.566,1.548,560,0,400,792],[6.444,6.204,1.060,1.564,1.548,980,0,400,792],
  [7.147,6.708,1.672,2.139,1.548,560,820,400,410],
  [10.36,9.70,1.36,1.84,face-.004,980,820,400,300],[2.96,2.34,1.365,1.85,face-.004,980,820,400,300]
]
export const gateMarketBars=[[4.21,-.56],[4.21,-5.96]],barrierDoors=[[7.36,8.34],[5.55,6.54]],opening=[5.48,8.41,2.16]
const ivory=0xe0ddd3,rail=0x999994,dark=0x2b2a2c,metal=0x8d8f91
export function gateMarketEntry(kit,{pos},ground){
  const {strip,pipe,box}=kit,V=1.628,at=(u,v,y)=>{const [x,z]=pos(u,v);return [x,y,z]}
  const wall=(a,b,y0,y1,stop=false)=>strip(pos(a,V),pos(b,V),y0,y1,.115,ivory,'灯の下',stop)
  // 奥の壁。二つの引き戸の間と両脇、扉の上。
  wall(4.12,5.55,.012,2.66,true);wall(6.54,7.36,.012,2.66,true);wall(8.34,9.44,.012,2.66,true)
  for(const [a,b]of barrierDoors){
    wall(a,b,2.17,2.66)
    strip(pos(a,V+.03),pos(b,V+.03),.018,2.165,.045,ivory,'灯の下',true)
    strip(pos(a,V-.058),pos(b,V-.058),2.02,2.166,.012,0xbdbab2,'灯の下')
  }
  wall(6.54,7.36,.012,.075);strip(pos(6.54,V-.061),pos(7.36,V-.061),.012,.075,.008,0xc6c6c2,'灯の下')
  // 戸先のすき間、取手、鍵、呼び出しの札、下の換気の羽根板。
  const leaf=V-.0
  for(const [edge,s]of [[7.36,1],[6.54,-1]]){
    strip(pos(edge+s*.004,leaf),pos(edge+s*.018,leaf),.03,2.16,.02,dark)
    const h=edge+s*.055
    pipe(at(h,leaf-.045,.80),at(h,leaf-.045,1.26),.012,metal,'鋼板')
    for(const y of [.84,1.22])pipe(at(h,leaf-.045,y),at(h,leaf+.01,y),.008,metal,'鋼板')
    for(const y of [.70,1.635])pipe(at(h,leaf-.012,y),at(h,leaf+.01,y),.02,metal,'鋼板',14)
    strip(pos(edge+s*.045,leaf-.002),pos(edge+s*.102,leaf-.002),1.455,1.515,.02,dark)
  }
  for(const [a,b]of [[7.662,8.15],[5.824,6.303]]){
    strip(pos(a,leaf+.004),pos(b,leaf+.004),.175,.555,.008,0x6f6f70)
    for(let y=.19;y<.55;y+=.027)strip(pos(a+.012,leaf-.004),pos(b-.012,leaf-.004),y,y+.015,.014,0xb3b2ae)
    for(const u of [a,b])strip(pos(u-.008,leaf-.004),pos(u+.008,leaf-.004),.168,.562,.02,0xb3b2ae)
    for(const y of [.168,.548])strip(pos(a,leaf-.004),pos(b,leaf-.004),y,y+.014,.02,0xb3b2ae)
  }
  // 右奥の壁の押し釦2つ。
  for(const y of [1.76,2.07])strip(pos(5.115,V-.062),pos(5.205,V-.062),y,y+.075,.012,0x9a9282)
  // 入口の上の下がり壁の裏、枠の白い見付けと、右の黒い見込み。
  strip(pos(5.48,.10),pos(8.41,.10),2.16,2.66,.10,ivory)
  strip(pos(5.48,.065),pos(8.41,.065),2.145,2.165,.17,ivory,'灯の下')
  for(const u of [5.475,8.415])strip(pos(u,-.02),pos(u,.15),.012,2.16,.025,ivory,'灯の下')
  // 庇の下の白いカメラと器具。
  pipe(at(6.72,-.19,3.23),at(6.72,-.19,3.33),.05,0xd8d8d5,'普通',16);box(...at(6.75,-.68,3.275),.17,.075,.10,Math.PI*33.728/180,0xd8d8d5)
  // 点字ブロック。30cm角、両端が3枚の横棒、間は1枚幅。まわりに濃い灰色の縁石。
  const [u0,v0]=gateMarketBars[0],lift=(u,v,h)=>{const [x,z]=pos(u,v);return [x,ground(x,z)+h,z]}
  const quad=(u,v,a,b,h,color)=>kit.surface([[-a,-b],[a,-b],[a,b],[-a,b]].map(([s,t])=>lift(u+s,v+t,h)),[0,1,2,0,2,3,0,2,1,0,3,2],color)
  const n=19
  for(const [v,a,b]of [[v0,.55,.25],[v0-(n-1)*.3,.55,.25],[v0-(n-1)*.15,.25,(n-1)*.15]])quad(u0,v,a,b,.004,0x68686c)
  const tile=(u,v,dots)=>{
    quad(u,v,.148,.148,.007,0xb29372)
    if(dots)for(let i=0;i<5;i++)for(let j=0;j<5;j++){const p=lift(u-.12+i*.06,v-.12+j*.06,.007);pipe(p,[p[0],p[1]+.005,p[2]],.0105,0xb99a78,'普通',6)}
    else for(let i=0;i<4;i++){const s=u-.1125+i*.075,p=lift(s,v-.135,.0095),q=lift(s,v+.135,.0095);pipe(p,q,.0085,0xb99a78,'普通',6)}
  }
  for(let k=0;k<n;k++){const end=k===0||k===n-1;for(const s of end?[-.3,0,.3]:[0])tile(u0+s,v0-k*.3,end)}
}
export function gateMarketSigns(light,{pos},group){
  surfaces(group,['灯の下'])
  const origin=group.position
  const P=[],C=[],U=[],J=[]
  for(const [l,r,b,t,v,x,y,w,h]of plates){
    const i=P.length/3
    for(const [u,Y,a,d]of [[l,b,0,1],[r,b,1,1],[r,t,1,0],[l,t,0,0]]){
      const q=pos(u,v);P.push(q[0]-origin.x,Y,q[1]-origin.z);C.push(.82,.82,.82)
      U.push((x+(a?w-1:1))/W,(y+(d?h-1:1))/H)
    }
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  const print=letterSheet({w:W,h:H,draw:paint,near:3,mid:14,fine:1.2,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='西ゲートの店舗棟 化粧室の札'
  print.attach(m)
  return m
}
