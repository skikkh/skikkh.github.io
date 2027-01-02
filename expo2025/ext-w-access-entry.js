// 東ゲート西棟（E41）のゲート側の面にある、アクセシビリティセンターの入口と、その先の高い窓、消火栓の箱、縦樋。
// 個人の動画2本（kiO41JQfgIE の37.5秒と68秒、SazT90CFWFY の191〜211秒）と、協会の360度実写 East-005 から測った。
// 座標は service-east-gate.js の ticketPlace と同じ。u は南の角から右（駅側）へ、z は軒の帯の面が0。
import {serviceKit} from './service-kit.js'
import {pen} from './ext-common-l-print.js'
const wall=-.472,glassZ=-.452,metal=0xb9a89c,dark=0x17171b
export const access={
  bars:[21.44,22.26,23.09,23.93,26.54,27.42,28.28],door:[23.93,25.235,26.54],
  sign:[26.842,27.148,1.655,1.965],name:[26.965,27.075,.48,1.61],english:[26.888,26.955,1.03,1.61],
  board:[27.585,28.095,1.178,1.885],
  // 高い窓の組。4組目の右端は、同じ幅として置いた。
  high:[[38.6,40.37],[40.6,42.37],[42.6,44.37],[44.53,46.3]],cabinet:[36.8,37.58],pipes:[20.9,28.6]
}
const pale='#d9e4e2',ink='#1b1f22'
// 両手を上げた人の印。元の画素は 110×114。
export function person(p,x,y,s){
  const {c}=p;c.save();c.translate(x,y);c.scale(s,s)
  p.round(0,0,110,110,7,pale);p.oval(55,27,8.5,8.5,ink)
  c.strokeStyle=ink;c.lineCap='round';c.lineJoin='round';c.lineWidth=8
  c.stroke(new Path2D('M30 27L49 43L45 66L37 95M80 27L61 43L65 66L73 95'));p.shape(ink,'M44 40Q55 47 66 40L69 66Q55 73 41 66Z')
  c.restore()
}
// 縦書き。のばす棒だけ縦に直す。字の大きさは、枠の幅と1字の送りから決める。
export function vertical(p,s,x,w,y,h,col){
  const n=[...s],q=h/n.length,{c}=p
  n.forEach((t,i)=>{
    const mid=y+q*(i+.5)
    if(t==='ー'){c.fillStyle=col;c.fillRect(x+w*.46,mid-q*.4,w*.085,q*.8);return}
    const k={'ィ':[.62,.66],'リ':[.66,.86],'シ':[.86,.84],'ビ':[.84,.86],'ン':[.86,.82]}[t]||[.88,.86],a=w*k[0],b=q*k[1]
    p.text(t,x+(w-a)/2+(t==='ィ'?w*.08:0),mid-b/2+(t==='ィ'?q*.06:0),a,b,col,600)
  })
}
// 案内の黒い板。版は 640×880（枠の中の割合は動画のコマから）。小さい注記2行と図4つの中身は、読み切れないので描かない。
export function board(c,w,h){
  c.scale(w/640,h/880);const p=pen(c),{box,text}=p,white='#dfe3e4'
  box(0,0,640,880,'#2b3033');box(0,470,640,112,'#121317');box(636,470,4,112,'#b9bdbf')
  text('アクセシビリティセンター',112,68,424,36,white,600);text('取扱い備品・サービス',148,110,352,40,white,600)
  text('Accessibility Center Equipment and Services',146,154,356,19,white,500)
  text('取扱い備品（無料貸出）',66,186,288,32,white,600);text('Equipment (Free rental)',364,190,204,20,white,500)
  box(64,252,524,2,white)
  for(const [t,a,e,b,y]of [['車いす',80,'Wheelchair',70,268],['歩行補助器具',164,'Walking aids',80,322],['杖',28,'Cane',32,376],['高齢者用イヤホン',220,'Earphones for the elderly',162,428]]){
    p.round(64,y-2,44,43,3,'#d5dadb');text(t,118,y,a,24,white,600);text(e,118,y+29,b,11,white,500)
  }
  text('各種サービス',70,600,164,28,white,600);text('Services provided by Accessibility Center',248,603,340,17,white,500);box(70,634,524,2,white)
  for(const [t,a,e,b,y]of [['各種マップ',138,'Various maps',86,652],['遠隔手話通訳サービス',280,'Remote sign language interpretation service',296,706],['ヘルプマーク',164,'The Help Mark',92,762]]){
    p.oval(92,y+13,14,14,'#e3e7e8');text(t,124,y,a,27,white,600);text(e,124,y+32,b,11,white,500)
  }
}
export function accessEntry(meshes,light,mobile,place){
  const A=access,b=serviceKit(meshes,light,'東ゲート西棟 アクセシビリティセンター',place,{kind:5,size:2048,mobile}),{skin:s,room:q,glass,print,on}=b
  const [L,R]=[A.bars[0],A.bars.at(-1)],w=wall,g=glassZ,[d0,d1,d2]=A.door,look={mirror:.5,film:.05,tint:0xaab0ae}
  // 枠と硝子。上の段の横枠は、自動扉の所だけ太くて低い。
  for(const u of A.bars)s.box(u-.034,u+.034,.03,2.66,w-.05,w+.045,metal)
  s.box(L-.034,R+.034,2.615,2.66,w-.04,w+.045,metal)
  for(let i=0;i<A.bars.length-1;i++){
    const l=A.bars[i]+.034,r=A.bars[i+1]-.034;if(A.bars[i]===d0)continue
    s.box(l,r,2.05,2.115,w-.04,w+.035,metal);s.box(l,r,.03,.12,w-.04,w+.04,metal);glass(l,r,2.115,2.615,g,look);glass(l,r,.12,2.05,g,look)
  }
  s.box(d1-.034,d1+.034,2.24,2.62,w-.04,w+.035,metal);s.box(d0+.034,d2-.034,2.05,2.24,w-.05,w+.045,metal)
  glass(d0+.034,d1-.034,2.24,2.615,g,look);glass(d1+.034,d2-.034,2.24,2.615,g,look)
  // 左は動かない硝子、右が引き戸。戸は一枚奥のレールに乗る。
  s.box(d0+.034,d1-.02,.03,.12,w-.04,w+.04,metal);glass(d0+.034,d1-.05,.12,2.05,g,look);s.box(d1-.05,d1+.02,.03,2.05,w-.04,w+.045,metal)
  const z=w-.075;for(const u of [d1+.02,d2-.1])s.box(u,u+.066,.03,2.05,z-.02,z+.02,metal);s.box(d1+.02,d2-.034,1.98,2.05,z-.02,z+.02,metal);s.box(d1+.02,d2-.034,.03,.19,z-.02,z+.02,metal);glass(d1+.086,d2-.1,.19,1.98,z,look)
  s.box(25.74,26,2.1,2.15,w+.045,w+.1,0x2a2a2d);s.box(L,R,0,.03,w-.05,w+.06,0x77726c)
  // 室内。動画の44〜64秒に写る、白い壁と灰色の床、白い長椅子、受付の台。奥行きは推定。
  const back=-7.2,front=w-.1
  on(1.02,1.12);q.panel(L,R,.02,2.68,back,0xd4d5d4);q.side(L,.02,2.68,back,front,0xc9cbca);q.side(R,.02,2.68,back,front,0xd0d1d0);q.slab(L,R,2.7,back,front,0xc3c5c5)
  on(.82,.95,1);q.slab(L,R,.02,back,front,0xa9acad)
  on(1.3,1.8,2);for(const u of [22.6,24.9,27.2])for(const k of [-2,-4,-6])q.disc(u,2.69,.07,k,.002,0xfff6e8,12)
  on(.95,.95);q.slab(25.35,26.35,.024,-3.4,front,0xe0a02c);on(.7,.7);q.slab(24.2,25.25,.026,-2.1,-.8,0x35373a);q.slab(26.45,27.5,.026,-2.1,-.8,0x35373a)
  on(.95,1);for(const [u,k]of [[22.7,-3.3],[22.7,-4.9]]){q.box(u-.35,u+.35,.32,.44,k-.72,k+.72,0xe1e1df);for(const i of [-1,1])for(const j of [-1,1])q.box(u+i*.3-.025,u+i*.3+.025,.02,.32,k+j*.64-.025,k+j*.64+.025,0xb98a5b)}
  q.box(24.4,27,.02,.98,-6.4,-5.8,0xdedfde);q.box(24.35,27.05,.98,1.02,-6.45,-5.7,0xeceded);on(.8,1.1);q.box(25.9,26.6,1.25,1.68,-5.55,-5.5,0x1d2126);q.panel(25.94,26.56,1.29,1.64,-5.495,0x7fa3c4);on(.8,.8);q.box(26.22,26.28,.05,1.25,-5.56,-5.51,0x26282b)
  // 入口の右の灰色の柱と、傘を入れる銀の筒5本。
  on(.85,.85);q.box(27.46,27.62,.02,2.66,-1.05,-.86,0x8b9499)
  for(let i=0;i<5;i++){const u=27.78+i*.085;q.tube([[u,.05,-.78],[u,.82,-.78]],.032,0xa3a7a9,10);q.tube([[u,.8,-.78],[u,.86,-.78]],.036,0x4a4d50,10)}
  // 硝子の白い印と字、内側の黒い板、目の高さの丸い点。
  const sheet=(box,k,draw)=>b.cell((box[1]-box[0])*k,(box[3]-box[2])*k,draw)
  on(1.0,.75)
  print(sheet(A.sign,1400,(c,W)=>person(pen(c),0,0,W/110)),[...A.sign,g+.012])
  print(sheet(A.name,1500,(c,W,H)=>vertical(pen(c),'アクセシビリティセンター',0,W,0,H,pale)),[...A.name,g+.012])
  print(sheet(A.english,1500,(c,W,H)=>{c.translate(W,0);c.rotate(Math.PI/2);pen(c).text('Accessibility Center',0,W*.1,H,W*.8,pale,500)}),[...A.english,g+.012])
  const dot=b.cell(36,36,c=>{c.fillStyle='#e8ecec';c.beginPath();c.arc(18,18,17,0,7);c.fill()})
  for(let i=0;i<A.bars.length-1;i++){const l=A.bars[i],n=A.bars[i]===d0?5:2,p=(A.bars[i+1]-l)/n;for(let j=0;j<n;j++){const u=l+p*(j+.5);if(u>d1-.1&&u<d2)continue;print(dot,[u-.016,u+.016,1.115,1.147,g+.01])}}
  on(.98,.85);print(sheet(A.board,1900,board),[...A.board,-.62],{outside:false});s.box(A.board[0],A.board[1],A.board[2],A.board[3],-.65,-.625,0x202326,{back:true})
  // 軒下の黒い灯、縦樋2本、投光器、足元の水切り。
  s.box(23.6,26.95,2.87,2.95,-.42,-.12,dark);on(.7,1.5,2);q.box(23.8,26.75,2.862,2.87,-.31,-.23,0xd9d6d4)
  for(const u of A.pipes){s.tube([[u,2.95,w+.075],[u,.02,w+.075]],.045,0x55565a,12);s.tube([[u,.0,w+.075],[u,.16,w+.075]],.054,0x77797d,12);for(const y of [.55,1.6,2.45])s.box(u-.06,u+.06,y,y+.025,w,w+.13,0x47484c)}
  s.tube([[20.72,2.52,w],[20.72,2.52,w+.13]],.04,dark,8);s.tube([[20.68,2.53,w+.13],[20.9,2.49,w+.2]],.055,dark,10)
  for(const [l,r]of [[19.5,L-.04],[R+.04,73.2]])s.box(l,r,0,.1,w,w+.02,0x26262a)
  // 高い窓。2枚で1組。
  for(const [l,r]of A.high){const m=(l+r)/2;s.box(l,r,2.03,2.66,w,w+.03,metal);for(const [a,e]of [[l,m],[m,r]])s.box(a+.07,e-.07,2.11,2.58,w+.025,w+.034,0x33302e)}
  // 消火栓の箱と、左の水色の管、右の黒い線。
  const [l,r]=A.cabinet,f=w+.38,body=0x6d737b
  s.box(l,r,.1,1.525,w,f,body);s.box(l-.015,r+.015,1.525,1.55,w,f+.02,0x5b6169);s.box(l+.01,r-.01,.02,.1,w,f-.04,0x26272b);s.box(l,r,1.245,1.255,f,f+.004,0x4c5158);s.tube([[l+.385,1.38,f],[l+.385,1.38,f+.05]],.055,0xc23a3a,14);s.box(l+.045,l+.07,.62,.76,f,f+.02,0xc3c7cc)
  s.box(l-.15,r+.15,0,.03,w,f+.1,0x9b9c9b);s.tube([[l-.09,.02,w+.2],[l-.09,.86,w+.2],[l-.07,.94,w+.2],[l,.97,w+.2]],.045,0x93a5b2,12)
  s.tube([[r+.2,2.95,w+.025],[r+.2,1.24,w+.025],[r+.15,1.12,w+.03],[r+.06,1.12,w+.05],[r,1.3,w+.08]],.017,0x232327,6);s.box(r+.24,r+.38,2.72,2.88,w,w+.12,0x55575b)
  s.box(42.9,43.2,2.72,2.93,w,w+.17,0x55575b)
  const hose=b.cell(300,120,c=>{const p=pen(c);p.text('消火栓',36,8,228,50,'#e3e6e8',600);p.text('ホース格納箱',18,72,264,36,'#e3e6e8',600)},1.4)
  on(.95,.4);print(hose,[l+.24,l+.54,.93,1.05,f+.006]);print(hose,[1.125,1.425,.93,1.05,w+.386])
  b.done()
}
