// トイレ棟の案内板と貼り紙。文字と図記号は担当Lの共通部品（ext-common-l-print.js）が描く。
// 実写で読めない札と紙は、板や紙の地だけを置き、文字も図記号も描かない。
import * as T from './lib/three.module.min.js'
import {toiletBoard} from './ext-w-toilet-board.js'
import {allGenderGuide,arenaClosed,backDoorSheet,letterSheet,redArrow,redArrowLeft,toiletGuide,toiletWay} from './ext-common-l-print.js'

const W=1024,H=3000
function sheet(p){
  const {box,round,at}=p
  box(0,0,W,H,'#2d2a2b')
  at(0,0,540,1694,540,1694,()=>allGenderGuide(p))
  // 扉の左の紙。両端より長い上下の透明な帯で留めてある。
  at(560,0,464,330,464,330,()=>{
    box(0,0,464,330,'#e9eef6')
    at(14,9,436,308,764,540,()=>arenaClosed(p))
    box(0,2,464,20,'rgba(214,226,243,.72)');box(0,306,464,20,'rgba(214,226,243,.72)')
  })
  at(560,340,300,430,300,430,()=>redArrow(p))
  at(560,780,300,430,300,430,()=>toiletWay(p))
  box(560,1220,300,430,'#f1f3f7')
  // 左向きの赤い矢印の紙と、裏側の扉の大きな紙。
  at(560,2060,300,430,300,430,()=>redArrowLeft(p))
  at(560,2500,350,487,460,640,()=>backDoorSheet(p))
  // 男女のトイレの案内板。右上の札は中の図が読めないので、白い枠と黒い地だけ。
  at(0,1720,540,1271,540,1271,()=>toiletGuide(p,'L82'))
  box(880,1220,130,140,'#f1efeb');box(898,1240,94,100,'#2b2320')
  // 片側だけ開く戸の文字。
  box(880,1400,140,86,'#33353a')
  p.text('出口専用',886,1408,128,36,'#f3f4f6',700);p.text('Exit Only',906,1450,88,22,'#f3f4f6',600)
  // 2枚目の案内板。白い角丸が1つあることだけ確かめられる。
  at(560,1660,300,380,540,684,()=>{box(0,0,540,684,'#332f30');round(113,71,311,311,18,'#f4f3ee')})
}
// 案内板が1枚だけの棟（L77）。
const single={w:540,h:1271,draw:plan=>p=>toiletBoard(p,plan)}
// 行: [左v, 右v, 下y, 上y, 図の左, 上, 幅, 高さ, 壁からの出]
export const signRows={
  L77:[[4.071,4.675,.51,1.985,0,0,540,1271,.022]],
  L82:[
    [-22.725,-22.103,.66,2.61,0,0,540,1694,.022],
    [-20.235,-19.735,1.415,1.775,560,0,464,330,-.035],
    [-19.50,-19.205,1.36,1.785,560,340,300,430,-.035],
    [-9.40,-9.095,1.45,1.89,560,780,300,430,.018],[.76,1.065,1.47,1.91,560,780,300,430,.018],
    [11.22,11.52,1.44,1.87,560,1220,300,430,-.035],
    [8.093,8.715,1.23,2.02,560,1660,300,380,.022]
  ],
  L82裏:[
    [-22.31,-21.69,.66,2.61,0,0,540,1694,.022],[-21.98,-21.73,1.30,1.66,560,1220,300,430,.026],
    [-20.52,-19.86,1.10,2.02,560,2500,350,487,-.035],[14.38,14.99,.71,2.095,0,1720,540,1271,.022],
    [14.29,14.48,1.93,2.10,880,1220,130,140,.035],[21.71,21.99,1.45,1.622,880,1400,140,86,.057]
  ],
  L81:[
    [-22.66,-22.04,.66,2.61,0,0,540,1694,.022],[-19.13,-18.80,1.23,1.71,560,2060,300,430,.056]
  ],
  L81裏:[
    [-22.57,-21.95,.66,2.61,0,0,540,1694,.022],[-20.41,-19.90,1.40,1.76,560,0,464,330,-.035]
  ]
}
// flip=true は、v の増える向きが外から見て左になる壁。文字は裏返さない。
export function toiletSigns(light,at,wall,key,flip=false){
  const P=[],C=[],U=[],J=[],lone=signRows[key].length===1,w=lone?single.w:W,h=lone?single.h:H
  const face=(a,b,lo,hi,u,uv,col)=>{
    const i=P.length/3
    for(const [v,y,p,q]of flip?[[b,lo,0,1],[a,lo,1,1],[a,hi,1,0],[b,hi,0,0]]:[[a,lo,0,1],[b,lo,1,1],[b,hi,1,0],[a,hi,0,0]]){
      const [x,z]=at(u,v);P.push(x,y,z);C.push(col,col,col)
      U.push((uv[0]+(p?uv[2]-1:1))/w,(uv[1]+(q?uv[3]-1:1))/h)
    }
    J.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(const [a,b,lo,hi,x,y,m,n,out]of signRows[key])face(a,b,lo,hi,wall-out,[x,y,m,n],.80)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
  const print=letterSheet({w,h,draw:lone?single.draw(key):sheet,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='トイレの案内板と紙'
  print.attach(m)
  return m
}
