// P03 コモンズ-A の平面。館内に掲示された案内図(撮影 2025-07-20)の画素座標をそのまま持ち、
// 外殻の幅 75.32m と奥行 48.9m に合わせて換算する。u は正面の西端から東へ、d は正面から奥へ。
const X=99.79714,Z=-105.06486,C=.995993,S=.0894308
export const world=(u,d)=>[X+C*u+S*d,Z+S*u-C*d]
export const local=(x,z)=>[C*(x-X)+S*(z-Z),S*(x-X)-C*(z-Z)]
export const axis=[X,Z,C,S]
export const wide=75.3221,deep=48.9,rear=42
export const level=.03
// 両開き戸の内法。東側が入口、西側が出口。既設の戸 u=47.925 と 27.405 に対応する。
export const gates=[{name:'入口',u:47.925,a:46.27,b:49.58},{name:'出口',u:27.405,a:25.75,b:29.06}]
// 閉じたままの避難口の中心。既設の正面の戸と同じ位置。
export const shut=[15.64,17.45,19.26,21.07,22.88,24.69,50.64,52.45,54.26,56.06,57.87,59.68]
export const bay=[29.32,46.01]
// 拡大図(3倍、左上 285,200)の画素から館の座標へ。
const at=(px,py)=>[(783-py/3)*.0797,(362-px/3)*.0789]
const list=a=>a.map(p=>at(...p))

// 識別名、国名、英名、吊り看板の地図、経度と緯度、展示区画、島の区画
export const nations=[
 ['tonga','トンガ','Tonga','as',184.8,-21,1,29],
 ['eswatini','エスワティニ','Eswatini','af',31.5,-26.5,2,3],
 ['vanuatu','バヌアツ','Vanuatu','as',168,-16,3,2],
 ['guineabissau','ギニアビサウ','Guinea Bissau','af',-15,12,4,4],
 ['palau','パラオ','Palau','as',134.5,7.5,5,1],
 ['seychelles','セーシェル','Seychelles','af',55.5,-4.6,6,5],
 ['samoa','サモア','Samoa','as',187.6,-13.7,7,7],
 ['bolivia','ボリビア','Bolivia','am',-65,-17,8,6],
 ['kenya','ケニア','Kenya','af',38,0,9,26],
 ['suriname','スリナム','Suriname','am',-56,4,10,23],
 ['malawi','マラウイ','Malawi','af',34,-13.5,11,24],
 ['trinidad','トリニダード・トバゴ','Trinidad and Tobago','am',-61.2,10.5,12,22],
 ['ghana','ガーナ','Ghana','af',-1,8,13,25],
 ['burundi','ブルンジ','Burundi','af',30,-3.4,14,21],
 ['saintlucia','セントルシア','Saint Lucia','am',-61,13.9,15,19],
 ['yemen','イエメン','Yemen','af',47.5,15.5,16,20],
 ['mauritius','モーリシャス','Mauritius','af',57.6,-20.3,17,27],
 ['srilanka','スリランカ','Sri Lanka','as',80.7,7.6,18,15],
 ['kyrgyz','キルギス','Kyrgyzstan','as',74.7,41.5,19,14],
 ['rwanda','ルワンダ','Rwanda','af',30,-2,20,13],
 ['comoros','コモロ','Comoros','af',43.5,-12,21,12],
 ['grenada','グレナダ','Grenada','am',-61.7,12.1,22,11],
 ['solomon','ソロモン','Solomon Islands','as',160,-9.5,23,28],
 ['kosovo','コソボ','Kosovo','af',21,42.6,24,8],
 ['png','パプアニューギニア','Papua New Guinea','as',145,-6.5,25,9],
 ['uganda','ウガンダ','Uganda','af',32.4,1.3,26,10],
 ['barbados','バルバドス','Barbados','am',-59.5,13.2,27,16],
 ['stkitts','セントクリストファー・ネービス','Saint Kitts and Nevis','am',-62.7,17.3,28,17],
 ['nmacedonia','北マケドニア','North Macedonia','af',21.7,41.6,29,18]
].map(([id,jp,en,map,lon,lat,main,island])=>({id,jp,en,map,lon,lat,main,island}))
// 吊り看板の地図の範囲: 西端、東端、北端、南端
export const windows={af:[-24,64,72,-42],am:[-118,-30,56,-58],as:[60,192,58,-50]}
export const pin=n=>{const [w,e,a,b]=windows[n.map];return [(n.lon-w)/(e-w),(a-n.lat)/(a-b)]}

// 東列(1〜8)、西列(9〜16)、奥列(17〜23)。区切りは案内図の線。
const px=x=>(647-x)*.0789,py=y=>(983-y)*.0797
const eastCuts=[138,200,260,321,381,441,500,560,626].map(px)
const westCuts=[138,198,258,316,376,435,495,554,619].map(px)
const backCuts=[284,351,416,482,547,612,677,743].map(py)
export const eastFace=63.2,eastEnd=74.36,westFace=11.72,westEnd=.88,backFace=29.9,backEnd=40.2
export const cuts={east:eastCuts,west:westCuts,back:backCuts}
// 各区画の枠: 入って左手前の角 o、右方向 r、奥方向 f、幅 w、奥行 l
export const rooms={}
for(let i=0;i<8;i++){
 rooms[i+1]={o:[eastFace,eastCuts[i]],r:[0,-1],f:[1,0],w:eastCuts[i]-eastCuts[i+1],l:eastEnd-eastFace}
 rooms[i+9]={o:[westFace,westCuts[i+1]],r:[0,1],f:[-1,0],w:westCuts[i]-westCuts[i+1],l:westFace-westEnd}
}
for(let i=0;i<7;i++)rooms[23-i]={o:[backCuts[i+1],backFace],r:[1,0],f:[0,1],w:backCuts[i]-backCuts[i+1],l:backEnd-backFace}

export const ovals={
 upper:list([[30,250],[40,160],[90,100],[190,88],[300,98],[385,135],[418,195],[405,255],[380,318],[345,410],[310,500],[250,560],[170,577],[95,558],[50,490],[28,390]]),
 middle:list([[25,945],[32,850],[62,745],[110,676],[177,652],[244,676],[292,745],[322,850],[329,945],[322,1045],[292,1147],[244,1214],[177,1238],[110,1214],[62,1147],[32,1045]]),
 lower:list([[22,1590],[28,1470],[55,1375],[100,1325],[165,1313],[240,1325],[300,1370],[335,1465],[378,1580],[408,1660],[395,1730],[340,1775],[240,1792],[130,1785],[55,1750],[25,1690]])
}
export const splits={upper:list([[30,312],[380,318]]),middle:list([[27,950],[329,953]]),lower:list([[24,1586],[380,1586]])}
export const islands=[
 {id:'A',edge:list([[487,250],[510,195],[570,135],[650,80],[760,58],[850,68],[920,120],[955,210],[925,300],[850,340],[740,348],[640,355],[560,350],[510,315]]),
  walls:[[575,190,655,325],[628,270,755,195],[705,110,828,312],[780,228,890,158]],marks:{1:[800,130],2:[650,165],3:[560,280],4:[720,277],5:[866,236]}},
 {id:'B',edge:list([[525,530],[545,460],[610,428],[690,424],[780,445],[870,505],[930,570],[948,640],[910,725],[830,762],[740,755],[640,700],[560,620]]),
  walls:[[628,472,692,585],[610,636,826,510],[785,540,883,707],[685,703,828,618]],marks:{6:[860,574],7:[722,492],8:[609,546],9:[726,615],10:[805,695]}},
 {id:'C',edge:list([[348,680],[365,625],[410,605],[470,625],[530,685],[580,760],[606,860],[590,945],[540,975],[480,955],[420,890],[370,790]]),
  walls:[[405,775,515,720],[452,872,562,818]],marks:{11:[432,690],12:[484,793],13:[537,894]}},
 {id:'D',edge:list([[338,1200],[355,1120],[400,1050],[460,1025],[515,1050],[537,1120],[520,1210],[470,1285],[400,1315],[350,1285]]),
  walls:[[390,1162,494,1197]],marks:{14:[460,1116],15:[417,1230]}},
 {id:'E',edge:list([[500,1365],[530,1300],[600,1225],[700,1178],[780,1168],[870,1190],[930,1255],[930,1340],[880,1415],[800,1475],[700,1490],[600,1470],[530,1430]]),
  walls:[[680,1230,810,1332],[600,1283,795,1438],[878,1250,757,1405],[672,1345,595,1445]],marks:{16:[797,1238],17:[707,1304],18:[585,1355],19:[687,1425],20:[860,1350]}},
 {id:'F',edge:list([[480,1600],[500,1555],[570,1535],[680,1542],[800,1550],[880,1580],[935,1640],[930,1720],[880,1790],[790,1828],[690,1815],[590,1770],[510,1690]]),
  walls:[[645,1580,562,1715],[618,1632,740,1710],[818,1597,692,1790],[768,1678,876,1750]],marks:{21:[856,1655],22:[711,1610],23:[554,1602],24:[641,1720],25:[787,1755]}}
]
for(const o of islands){
 o.walls=o.walls.map(([a,b,c,d])=>[at(a,b),at(c,d)])
 for(const k in o.marks)o.marks[k]=at(...o.marks[k])
}
// 奥の台形の売店。案内図の 28・29 と 26・27。
export const corners=[
 {ids:[29,28],pts:[[px(138),py(225)],[px(207),py(225)],[px(240),py(277)],[px(138),py(277)]].map(([d,u])=>[u,d]),mid:[[py(251),px(138)],[py(251),px(224)]]},
 {ids:[26,27],pts:[[px(138),py(800)],[px(207),py(800)],[px(240),py(748)],[px(138),py(748)]].map(([d,u])=>[u,d]),mid:[[py(774),px(138)],[py(774),px(224)]]}
]
export const stage={c:at(795,950),r:2.94,board:at(794,1052)}
export const extinguishers=[[618,207],[127,281],[280,282],[417,328],[127,515],[280,515],[415,701],[127,743],[279,743],[612,822],[512,564]].map(([x,y])=>[py(y),px(x)])
export const aed=[py(564),px(493)]

// 外周と閉曲線の点を滑らかにつなぐ。
export function smooth(p,n=4){
 const q=[]
 for(let i=0;i<p.length;i++){
  const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],e=p[(i+2)%p.length]
  for(let j=0;j<n;j++){
   const t=j/n,t2=t*t,t3=t2*t
   q.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3)))
  }
 }
 return q
}

// 歩行。壁と什器を 8cm 格子に焼き、体の半径 0.24m を加えて判定する。
const cell=.08,U0=-1,D0=-3.2,NU=970,ND=580,body=.24
export function walkway(solids){
 const map=new Uint8Array(NU*ND)
 function stamp(ua,ub,da,db,hit){
  const i0=Math.max(0,Math.floor((ua-U0)/cell)),i1=Math.min(NU-1,Math.ceil((ub-U0)/cell))
  const j0=Math.max(0,Math.floor((da-D0)/cell)),j1=Math.min(ND-1,Math.ceil((db-D0)/cell))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(!map[j*NU+i]&&hit(U0+(i+.5)*cell,D0+(j+.5)*cell))map[j*NU+i]=1
 }
 for(const s of solids){
  if(s.r!==undefined&&s.b===undefined){
   const R=s.r+body
   stamp(s.a[0]-R,s.a[0]+R,s.a[1]-R,s.a[1]+R,(u,d)=>(u-s.a[0])**2+(d-s.a[1])**2<R*R)
  }else{
   // 芯線 a→b と半幅 h の矩形
   const [u0,d0]=s.a,[u1,d1]=s.b,L=Math.hypot(u1-u0,d1-d0)||1e-6,x=(u1-u0)/L,y=(d1-d0)/L,h=s.h,R=h+body
   stamp(Math.min(u0,u1)-R,Math.max(u0,u1)+R,Math.min(d0,d1)-R,Math.max(d0,d1)+R,(u,d)=>{
    const p=(u-u0)*x+(d-d0)*y,q=Math.abs((u-u0)*y-(d-d0)*x)
    const dx=Math.max(0,-p,p-L),dy=Math.max(0,q-h)
    return dx*dx+dy*dy<body*body
   })
  }
 }
 const blocked=(u,d)=>{
  const i=Math.floor((u-U0)/cell),j=Math.floor((d-D0)/cell)
  return i<0||j<0||i>=NU||j>=ND||map[j*NU+i]===1
 }
 return {blocked,map,size:[NU,ND,cell,U0,D0]}
}
