// 西ゲート東棟2（W55）のトイレの案内板3枚と、バリアフリートイレの戸の札（トイレ担当W）。
// 板の並び、図記号、字は、会期中の来場者の昼の写真を正面に直して読み、公式VR West-47 と照合した。座標は板の左上からのmm。
// 読めない凡例の字と間取りの細部は描かず、白い角丸だけを置く（未確認）。写真は貼らない。
import {guideBoard,tools} from './ext-w-guide-maps.js'
import {picto} from './ext-common-l-print.js'
import {boards} from './w55-front.js'
const ink='#2b2a2e',cream='#eef0ee',soft='#d9dbd9',size=[610,1560]
const words={女:['女性用トイレ',100,388,'Women',215,120],車椅子:['バリアフリートイレ',34,520,'Accessible Toilet',140,330],男:['男性用トイレ',114,378,'Men',264,76]}
function guide(kind,p){
  const {box,round,line,text}=p,{figure}=tools(p),[ja,x,w,en,ex,ew]=words[kind]
  box(0,0,...size,ink);round(122,42,366,382,18,cream)
  if(kind==='車椅子'){p.c.save();p.c.beginPath();p.c.rect(130,50,350,366);p.c.clip();picto(p,'車椅子',122,50,366);p.c.restore()}
  else figure(kind,305,75,318,kind==='女'?'#d2264a':'#2f7fd6')
  text(ja,x,446,w,58,cream,600);text(en,ex,522,ew,kind==='車椅子'?30:27,cream,500)
  // 右上に貼り足した小さな札。色の四角の並びは読めないので白い枠と黒い地だけ。
  const code=()=>{box(508,2,102,98,cream);box(522,15,74,72,'#1b1b1f')}
  if(kind==='男'){
    line(soft,5,'M131 616V833M245 616V833M131 780H245M252 624H515V765M271 838H487V806')
    for(const [a,b]of [[158,813],[213,812],[103,722]])round(a-11,b-11,22,22,4,soft)
    for(const a of [123,230,324,422])round(a-15,898,30,28,4,soft)
    for(const b of [1013,1078,1147])round(119,b-24,50,48,5,cream)
    code()
  }else if(kind==='女'){for(const b of [1021,1087,1152])round(125,b-24,50,48,5,cream);code()}
  else{for(const b of [1041,1104,1173,1236,1306,1366])round(108,b-23,46,46,5,cream);round(280,1296,208,134,10,cream)}
}
const doorSize=[250,520]
function doorPlate(p){
  const {box,round}=p;box(0,0,...doorSize,ink);round(52,28,150,172,8,cream);picto(p,'車椅子',57,42,140)
  // 下の4つの図記号は写真で読み切れないので白い角丸だけ（未確認）。
  for(const x of [30,138])for(const y of [276,392])round(x,y,88,98,7,cream)
}
// 戸の札の中心 u、面の奥行き。左の戸は右寄り、右の戸は左寄り。
export const doorPlates=[[7.09,.324],[8.13,.364]]
// 男性用の案内板の前の、黒い縁の点字ブロック2枚。u12.2〜12.8、壁から30〜60cm。
export function boardTiles(kit,pos,ground){
  const quad=(a,b,c,d,lift,color)=>kit.surface([[a,c],[b,c],[b,d],[a,d]].map(([u,w])=>{const [x,z]=pos(u,-w);return [x,ground(x,z)+lift,z]}),[0,1,2,0,2,3,0,2,1,0,3,2],color)
  quad(12.17,12.83,.27,.63,.012,0x26262a)
  for(const s of [12.2,12.5]){quad(s+.002,s+.298,.302,.598,.016,0xb99a7a)
    for(let e=0;e<5;e++)for(let g=0;g<5;g++){const [x,z]=pos(s+.03+e*.06,-(.33+g*.06)),y=ground(x,z)+.016;kit.pipe([x,y,z],[x,y+.005,z],.0105,0xc1a282,undefined,6)}}
}
export function westSigns(light,pos,group){
  const add=(l,r,y0,y1,d,s,draw,name)=>{const P=(u,y)=>{const [x,z]=pos(u,d);return [x,y,z]};group.add(guideBoard(light,[P(l,y0),P(r,y0),P(r,y1),P(l,y1)],s,draw,name,group.position))}
  for(const [i,k]of ['女','車椅子','男'].entries()){const [l,r]=boards[i];add(l+.003,r-.003,.573,2.127,-.0405,size,p=>guide(k,p),'東棟2の案内板 '+k)}
  for(const [i,[u,d]]of doorPlates.entries())add(u-.125,u+.125,.99,1.51,d-.006,doorSize,doorPlate,'東棟2の戸の札 '+(i+1))
}
