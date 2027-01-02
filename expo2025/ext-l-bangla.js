// バングラデシュ館（36-1の西端）の布と右の看板の字。360度実写57-0（方位-31、35、46度を最大の細かさ）で読んだ文面。
// 前の字は fronts.js の札にあったが、C24の新しい看板の絵（ext-c-bangla.js）の裏に隠れて見えなくなっていた。
// 描く座標は、絵の面の幅1000、高さ942。絵の札や青い丸角の位置にそのまま合う。
// 布の右下の札の2行目は、画角34度の切出しで読んだ（最大の細かさではぼけるが、語の幅の比は合う）。
import {panels} from './ext-c-bangla.js'
import {fit,one} from './ext-l-serbia.js'
import {outline} from './ext-l-ink.js'
const line=[-206.2,-152.9],along=[.99687,.07901],out=[-.07901,.99687]
const board=(name,panel,draw)=>{
 const [l,r,b,t]=panels[panel],o=.056
 return {name,at:[line[0]+along[0]*l+out[0]*o,t,line[1]+along[1]*l+out[1]*o],dir:along,w:r-l,h:t-b,size:[1000,942],draw}
}
const row=(p,s,x0,x1,base,cap,color,weight)=>fit(p,s,x0,x1,base,cap/.733,color,weight)
const ink='#182635',pale='#fff'
export const banglaBoards=[
 board('バングラデシュ館の看板の字','board',p=>{
  // 青い丸角は、絵のデータでは白い面より奥の層にあって見えない。同じ場所と色で、字と一緒に置く。
  outline(p.c,'M77.5 211H138.5A37.5 37.5 0 0 1 138.5 286H77.5A37.5 37.5 0 0 1 77.5 211Z','#008ce2')
  row(p,'C 20',59,157,266,35,pale,700)
  p.c.save();p.c.translate(59,311);p.c.rotate(Math.PI/2);row(p,'BANGLADESH',0,199,0,20,ink,500);p.c.restore()
  ;[...'バングラデシュ'].forEach((ch,i)=>one(p,ch,112,345+i*47,40,ink,500))
  row(p,'EXPLORE THE',245,451,448,24,ink,500)
  row(p,"WORLD'S LONGEST UNBROKEN SEA BEACH AND",245,948,489,24,ink,500)
  row(p,"WORLD'S LARGEST MANGROVE FOREST",245,836,529,24,ink,500)
  row(p,"COX'S BAZAR",757,957,352,34,pale,700)
  row(p,'UNESCO World Heritage Site',745,957,844,16,pale,700)
  row(p,'SUNDARBANS',745,960,890,33,pale,700)}),
 board('バングラデシュ館の布の字','cloth',p=>{
  for(const [s,x0,x1,y]of [['DISCOVER A',368,604,415],['LAND OF INFINITE',315,667,457],['HARMONY AND SERENITY',245,752,499]]){
   const {c}=p;c.save();c.font=`700 ${33/.733}px sans-serif`;c.textAlign='left';c.textBaseline='alphabetic';c.strokeStyle='#ebedf2';c.lineWidth=9
   c.translate(x0,y);c.scale((x1-x0)/c.measureText(s).width,1);c.strokeText(s,0,0);c.restore()
   row(p,s,x0,x1,y,33,'#6b4058',700)}
  row(p,'NAKSHI KANTHA',707,912,815,23,'#5d5b75',400);row(p,'A centuries-old Bengali art tradition',709,912,831,8,'#6a6883',400)})
]
