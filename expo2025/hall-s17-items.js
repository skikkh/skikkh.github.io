// S17 コモンズ-E 万博漫画展の実物展示。甲冑二領、兜、祇園車の模型、誘導ベルト。
// 局所座標は、甲冑が正面-z、祇園車が前方-x。高さは床から。寸法は写真の比率による推定を含む。
import {K,hex} from './hall-s17-parts.js'

const gold=hex(0xd0a03c),oldGold=hex(0xa07f42),navy=hex(0x1e2340),ink=hex(0x15141a),black=hex(0x17161a)
const red=hex(0xb3202a),deck=hex(0x86403a),white=hex(0xf2efe8),wood=hex(0x9a7048),paper=hex(0xf4f3ee)
const steel=hex(0xb9bcbf)

export function belt(b,points,closed=false){
 for(const [u,d] of points){
  b.lathe(u,.012,d,[[.0,.014],[.165,.012],[.17,.004],[.17,0]],steel,K.metal,20)
  b.lathe(u,.012,d,[[.031,.01],[.031,.86]],steel,K.metal,12)
  b.lathe(u,.012,d,[[.036,.86],[.036,.945],[.03,.952],[0,.952]],ink,K.steel,12)
 }
 const n=points.length-(closed?0:1)
 for(let i=0;i<n;i++){
  const [a,e]=points[i],[p,q]=points[(i+1)%points.length]
  b.face([[a,.885,e],[p,.885,q],[p,.935,q],[a,.935,e]],hex(0xb8122a))
 }
}

// 具足。fur=trueは熊毛植黒糸威、falseは金陀美。
export function armor(b,fur){
 const main=fur?hex(0x7a5a33):gold,kind=fur?K.fur:K.gold,cloth=fur?hex(0xd6d2c4):hex(0x6d6b3c)
 // 具足櫃
 b.box(0,.29,.1,.5,.55,.42,black,K.lacquer)
 for(const x of [-1,1])for(const y of [.06,.52])b.box(x*.225,y,-.112,.05,.05,.006,gold,K.gold)
 // 佩楯と家地
 for(const s of [-1,1]){
  b.box(s*.128,.565,-.135,.245,.17,.03,cloth)
  for(const y of [.62,.5])b.box(s*.128,y,-.153,.245,.018,.005,hex(0xd9d5c8))
  b.box(s*.13,.385,-.15,.25,.215,.03,fur?main:hex(0xb98436),fur?K.fur:K.gold)
  if(!fur)for(let i=0;i<6;i++)for(let j=0;j<5;j++)b.box(s*.13+(i-2.5)*.04,.30+.043*j,-.167,.011,.013,.004,ink)
  // 臑当と結び緒
  b.lathe(s*.088,.03,-.255,[[.04,0],[.047,.1],[.056,.22],[.06,.30],[.047,.36],[0,.375]],main,kind,14)
  for(const y of [.09,.27])b.lathe(s*.088,.03+y,-.255,[[.057+.014*(y>.2),-.011],[.057+.014*(y>.2),.011]],navy,0,14)
 }
 // 胴。前面の威し糸は帯を重ねる。
 b.lathe(0,0,0,[[.145,.62],[.158,.70],[.176,.82],[.186,.95],[.172,1.06],[.13,1.12],[.08,1.15]],main,kind,24,1.04,.76)
 const lace=fur?[]:[[.187,.965],[.187,.992],[.184,1.019],[.181,1.046]]
 for(const [r,y] of lace)b.lathe(0,y,0,[[r+.003,-.007],[r+.003,.007]],navy,0,24,1.04,.77,Math.PI*1.08,Math.PI*1.92)
 b.lathe(0,.705,0,[[.171,-.024],[.175,.024]],navy,0,24,1.04,.78)
 // 草摺
 for(const [x,z,yaw] of [[0,-.145,0],[-.15,-.1,.55],[.15,-.1,-.55],[-.19,.03,1.3],[.19,.03,-1.3]])b.at(x,.62,z,yaw,()=>{
  for(let i=0;i<3;i++){b.box(0,.03-.043*i,-.008*i,.15,.04,.012,main,kind);if(!fur)b.box(0,.008-.043*i,-.008*i-.007,.148,.009,.004,navy)}
 })
 // 籠手と袖
 for(const s of [-1,1]){
  b.tube([[s*.17,1.07,.01],[s*.235,.95,.015],[s*.245,.83,-.03],[s*.17,.72,-.13],[s*.07,.665,-.2]],[.05,.05,.046,.042,.036],cloth,0,9)
  b.tube([[s*.246,.85,-.04],[s*.175,.735,-.145],[s*.115,.69,-.185]],[.047,.046,.043],main,kind,9)
  b.box(s*.062,.668,-.215,.095,.05,.055,main,kind)
  b.at(s*.245,.985,.01,s*Math.PI*.5+.12*s,()=>{
   for(let i=0;i<7;i++){
    b.box(0,.115-.036*i,.012+.003*i,.2,.031,.014,main,kind)
    if(!fur)b.box(0,.097-.036*i,.022+.003*i,.2,.009,.004,navy)
    if(!fur)b.box(0,.097-.036*i,.0+.003*i,.2,.009,.004,navy)
   }
  })
 }
 // 垂と面頬。垂は四段で外へ広がる。
 const guard=fur?hex(0xb9bcc0):gold
 for(let i=0;i<4;i++)b.lathe(0,1.225-.032*i,-.015,[[.072+.013*i,0],[.092+.014*i,-.034]],guard,fur?K.metal:K.gold,18,1,.95,Math.PI*1.02,Math.PI*1.98)
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
  const a=Math.PI*(1.16+.17*j),r=.086+.014*i
  b.box(r*Math.cos(a),1.208-.032*i,-.015+.95*r*Math.sin(a)-.003,.011,.016,.008,navy)
 }
 b.lathe(0,1.215,-.004,[[.045,0],[.078,.03],[.086,.075]],fur?hex(0x8a3a2a):gold,fur?K.lacquer:K.gold,16,.86,1,Math.PI*1.08,Math.PI*1.92)
 b.lathe(0,1.24,.02,[[.068,0],[.074,.1]],hex(0x0b0b0d),0,14)
 if(fur)for(const s of [-1,1])b.box(s*.026,1.268,-.089,.045,.012,.008,white,0,-s*.25)
 // 錣と兜鉢
 for(let i=0;i<4;i++)b.lathe(0,1.345-.034*i,.012,[[.118+.012*i,0],[.138+.015*i,-.036]],main,kind,22,1,1.05,-.34,Math.PI+.34)
 if(!fur)for(let i=0;i<4;i++)b.lathe(0,1.318-.034*i,.012,[[.137+.014*i,-.005],[.137+.014*i,.004]],navy,0,22,1,1.05,-.34,Math.PI+.34)
 b.lathe(0,1.345,0,fur?[[.128,0],[.126,.05],[.108,.105],[.066,.14],[0,.152]]:[[.12,0],[.121,.055],[.113,.115],[.089,.155],[.05,.176],[0,.182]],main,kind,24,1,1.1)
 b.loft([.6,.3,0,-.3,-.6].map(a=>{
  const x=Math.sin(a),z=-Math.cos(a)
  return [[.119*x,1.352,.13*z],[.15*x,1.331-.02*Math.cos(a),.168*z]]
 }),main,kind,false)
 for(const s of [-1,1]){
  if(!fur)b.at(s*.137,1.352,-.052,s*.35,()=>b.plate(Array.from({length:16},(_,i)=>[.036*Math.cos(i*Math.PI/8),.036*Math.sin(i*Math.PI/8)]),0,.012,main,kind))
  else b.tube([[s*.1,1.40,-.05],[s*.19,1.45,-.06],[s*.245,1.55,-.055],[s*.25,1.68,-.04],[s*.215,1.79,-.02],[s*.18,1.86,-.005]],[.031,.031,.027,.02,.012,.002],hex(0x18161a),K.lacquer,10)
 }
}

// 白檀塗合子形兜と黒塗りの箱。
export function helmet(b,face){
 const lacquer=hex(0x24100f),cloth=hex(0x2b2940)
 b.box(0,.17,0,.44,.2,.36,lacquer,K.lacquer)
 b.box(0,.292,0,.5,.026,.42,black,K.lacquer)
 b.box(0,.33,0,.42,.05,.34,lacquer,K.lacquer)
 b.box(0,.359,0,.47,.008,.39,cloth)
 b.face([[-.235,.359,-.196],[.235,.359,-.196],[.232,.322,-.2],[-.232,.322,-.2]],cloth)
 for(const s of [-1,1])for(const t of [-1,1]){
  b.box(s*.16,.14,t*.2,.042,.28,.032,black,K.lacquer)
  for(const [y,h] of [[.265,.03],[.022,.044],[.12,.018],[.17,.018],[.215,.018]])b.box(s*.16,y,t*.2,h<.02?.02:.05,h,.04,hex(0xc27a48),K.gold,h<.02?.785:0)
  b.box(s*.215,.292,t*.212,.075,.03,.006,hex(0xc27a48),K.gold)
  b.box(s*.195,.09,t*.183,.05,.05,.006,hex(0xc27a48),K.gold)
 }
 face([[-.062,.078,-.186],[.062,.078,-.186],[.062,.202,-.186],[-.062,.202,-.186]],'fuji')
 // 兜立て、緒、錣
 for(const s of [-1,1]){b.tube([[s*.03,.5,-.03],[s*.036,.44,-.05],[s*.105,.364,-.12]],.012,black,K.lacquer,6);b.tube([[s*.03,.5,.03],[s*.036,.44,.05],[s*.105,.364,.12]],.012,black,K.lacquer,6)}
 for(const s of [-1,1])b.tube([[s*.1,.49,-.06],[s*.03,.42,-.12],[0,.39,-.14],[-.02,.366,-.17]],.008,ink,0,6)
 b.lathe(-.02,.365,-.172,[[0,0],[.02,.004],[.022,.02],[0,.036]],ink,0,8)
 const lacing=hex(0xb01c26)
 for(let i=0;i<4;i++){
  b.lathe(0,.485-.03*i,.005,[[.15+.013*i,0],[.17+.015*i,-.031]],lacing,K.lacquer,20,1,1,-.5,Math.PI+.5)
  for(let j=0;j<11;j++){const a=-.4+j*(Math.PI+.8)/10,r=.164+.0145*i;b.box(r*Math.cos(a),.469-.03*i,.005+r*Math.sin(a),.012,.015,.012,ink)}
 }
 b.lathe(0,.485,0,[[.182,0],[.172,.012],[.142,.04],[.118,.095],[.104,.145],[.08,.18],[.056,.192],[.052,.2],[.072,.232],[.076,.238],[.068,.236],[.045,.205],[0,.2]],hex(0xc4202c),K.lacquer,30)
}

function shide(b,x,y,z,s=1){
 for(const [i,dx] of [0,.022,0,.022].entries())b.at(x,y,z,0,()=>b.plate([[dx*s,-.032*i*s],[(dx+.03)*s,(-.032*i-.006)*s],[(dx+.012)*s,(-.032*(i+1)-.006)*s],[(dx-.018)*s,-.032*(i+1)*s]],0,0,paper))
}
function tassel(b,x,y,z){
 b.lathe(x,y,z,[[.012,0],[.028,-.03],[.034,-.075]],hex(0xe9dfc3),0,10)
 b.lathe(x,y,z,[[.034,-.075],[.039,-.11]],red,0,10)
 b.lathe(x,y,z,[[.039,-.11],[.045,-.2],[.02,-.215]],hex(0x2a1a17),0,10)
}
function lantern(b,x,y,z,region,r=.052){
 b.lathe(x,y,z,[[r*.6,-.056],[r*.93,-.034],[r,0],[r*.93,.034],[r*.6,.056]],[1,1,1],K.print,16,1,1,0,Math.PI*2,region)
 for(const t of [-1,1])b.lathe(x,y+t*.062,z,[[r*.62,-.008],[r*.62,.009],[0,.009*t]],black,K.lacquer,12)
}
// 唐破風。横断面のz方向に高さが変わり、前縁に金色の破風板を重ねる。
const gable=z=>{const t=Math.min(1,Math.abs(z)/.44);return .155*(.5+.5*Math.cos(Math.PI*Math.min(1,t*1.12)))+.028*t*t}
function hafu(b,x0,x1,y){
 const Z=Array.from({length:19},(_,i)=>-.44+.88*i/18)
 b.loft([x0,x1].map(x=>Z.map(z=>[x,y+gable(z),z])),deck,K.wood,false)
 b.loft([x0+.01,x1].map(x=>Z.map(z=>[x,y-.018+gable(z),z])),hex(0x4a1d1b),0,false)
 for(const [x,w] of [[x0,.03]])b.at(x,0,0,Math.PI/2,()=>{
  const outline=(lo,hi)=>[...Z.map(z=>[z,y+gable(z)+hi]),...Z.slice().reverse().map(z=>[z,y+gable(z)+lo-.022*Math.abs(z)])]
  b.plate(outline(-.055,.012),0,w,oldGold,K.gold)
  b.plate(outline(-.075,-.05),0,w*.7,red,0)
  b.plate([[-.12,y+.16],[-.17,y+.205],[-.10,y+.215],[-.075,y+.255],[-.03,y+.25],[-.02,y+.285],[.02,y+.285],[.03,y+.25],[.075,y+.255],[.10,y+.215],[.17,y+.205],[.12,y+.16]],0,.05,oldGold,K.gold)
  b.plate([[-.12,y+.088],[-.055,y+.095],[0,y+.102],[.055,y+.095],[.12,y+.088],[.075,y+.052],[.028,y+.048],[0,y+.02],[-.028,y+.048],[-.075,y+.052]],-.01,.02,gold,K.gold)
 })
 // 上げ板。赤漆に黒い桟。端は金色の板で留める。
 for(const s of [-1,1]){
  const z=s*.455,n=Math.round((x1-x0)/.095)
  b.box((x0+x1)/2,y+.095,z,x1-x0-.04,.16,.012,red,K.lacquer)
  for(let i=0;i<=n;i++)b.box(x0+.03+(x1-x0-.06)*i/n,y+.095,z+s*.011,.014,.165,.012,black,K.lacquer)
  b.box((x0+x1)/2,y+.178,z,x1-x0-.03,.012,.018,oldGold,K.gold)
  b.box(x0+.012,y+.098,z+s*.004,.045,.23,.03,oldGold,K.gold,.1)
 }
}
function railing(b,x0,x1,z,y,front){
 for(const h of [.03,.075,.12])b.box((x0+x1)/2,y+h,z,x1-x0,.016,.016,red,K.lacquer)
 const n=Math.max(1,Math.round((x1-x0)/.17))
 for(let i=0;i<=n;i++)b.box(x0+(x1-x0)*i/n,y+.075,z,.018,.12,.018,red,K.lacquer)
 for(const x of front?[x0]:[x0,x1])b.lathe(x,y+.13,z,[[.017,0],[.019,.012],[.011,.02],[.018,.035],[0,.056]],gold,K.gold,10)
}

// kind: 0=唐破風二段と社紋の赤幕、1=黒い入母屋と三色幕。print(points,name)は印刷面を貼る。
export function festivalCar(b,kind,print,regions,flags=true){
 for(const x of [-.62,.62])for(const s of [-1,1])b.at(x,.17,s*.33,0,()=>{
  b.plate(Array.from({length:28},(_,i)=>[.165*Math.cos(i*.2244),.165*Math.sin(i*.2244)]),0,.075,hex(0x6d5f58),K.wood)
  b.plate(Array.from({length:18},(_,i)=>[.045*Math.cos(i*.349),.045*Math.sin(i*.349)]),s*.045,.02,hex(0x9b8757),K.gold)
  for(let i=0;i<8;i++){const a=i*.7854;b.box(.112*Math.cos(a),.112*Math.sin(a),s*.04,.05,.02,.008,hex(0x8a3a3a),0,a+1.57)}
 })
 b.box(0,.285,0,1.88,.15,.72,black,K.lacquer)
 b.box(0,.376,0,1.95,.034,.86,deck,K.wood)
 print([[-.945,.215,.3],[-.945,.215,-.3],[-.945,.335,-.3],[-.945,.335,.3]],'scroll')
 // 綱を巻いた梶棒
 for(const s of [-1,1]){
  b.box(-1.06,.25,s*.31,.34,.1,.075,hex(0x8a6f45),K.wood)
  for(let i=0;i<7;i++)b.tube(Array.from({length:11},(_,j)=>[-1.13+.027*i+.002*j,.25+.07*Math.sin(j*.6283),s*.31+.058*Math.cos(j*.6283)]),.0145,hex(0xe9e8e4),0,6)
  b.tube([[-1.0,.31,s*.34],[-1.09,.16,s*.38],[-1.13,.03,s*.36]],.012,hex(0xe9e8e4),0,6)
 }
 // 高欄と柱、金具
 for(const s of [-1,1]){
  railing(b,-.93,-.36,s*.435,.392,true)
  if(kind)railing(b,.45,.95,s*.435,.392,false)
  for(const x of [-.84,-.3,.3,.86]){
   b.box(x,.71,s*.335,.052,.66,.052,black,K.lacquer)
   b.box(x-.029,.5,s*.335,.006,.15,.046,gold,K.gold)
   b.box(x,.5,s*.363,.05,.15,.006,gold,K.gold)
  }
  b.box(0,1.0,s*.34,1.78,.05,.05,black,K.lacquer)
  // 注連縄と紙垂
  b.tube(Array.from({length:13},(_,i)=>[-.88+.147*i,.955-.012*(i%2),s*.385]),.009,hex(0xc9a866),0,6)
  for(let i=0;i<6;i++)shide(b,-.8+.31*i,.948,s*.392,1.15)
  for(let i=0;i<5;i++)for(let j=-1;j<2;j++)b.tube([[-.65+.31*i,.95,s*.39],[-.65+.31*i+.02*j,.86,s*.392]],.0028,hex(0xcaa65e),0,4)
 }
 for(const s of [-1,1])b.box(-.865,.80,s*.18,.02,.024,.36,black,K.lacquer)
 b.box(-.95,.985,0,.024,.024,.78,black,K.lacquer);b.box(-.95,.815,0,.024,.024,.78,black,K.lacquer)
 for(const s of [-1,1])b.box(-.95,.9,s*.38,.024,.18,.024,black,K.lacquer)
 for(const s of [-1,1])b.box(-.9,.912,s*.405,.11,.075,.055,oldGold,K.gold,.15)
 for(const [i,name] of ['lampTomoe','lampCrest','lampTomoe','lampText','lampTomoe'].entries())b.at(-.95,.9,-.29+.145*i,0,()=>lantern(b,0,0,0,regions[name]))
 // 巻いた簾と錦、房
 b.box(-.5,.845,0,.05,.05,.6,hex(0x8a5a34),K.wood);b.box(-.53,.885,0,.012,.06,.62,hex(0x9a2a34))
 for(const s of [-1,1])tassel(b,-.56,.86,s*.17)
 if(!kind){
  // 舞台の小神輿
  b.box(-.48,.42,0,.24,.06,.24,black,K.lacquer);railing(b,-.6,-.36,.12,.445,false);railing(b,-.6,-.36,-.12,.445,false)
  b.box(-.47,.53,0,.13,.13,.13,gold,K.gold)
  b.loft([[.15,.585],[.1,.64],[.03,.7],[0,.71]].map(([r,y])=>[[-.48-r,y,-r],[-.48+r,y,-r],[-.48+r,y,r],[-.48-r,y,r]]),black,K.lacquer)
  for(const s of [-1,1]){b.tube([[-.75,.415,s*.075],[-.3,.415,s*.075]],.014,wood,K.wood,8);b.tube([[-.63,.59,s*.15],[-.6,.66,s*.09],[-.5,.72,0]],.009,oldGold,K.gold,6)}
 }
 hafu(b,-1.0,-.02,.985)
 for(const s of [-1,1]){
  // 祓い具。白紙と木札を屋根の前へ立てる。
  if(!kind)b.at(-.82,1.13,s*.145,-Math.PI/2,()=>{
   b.box(0,.15,0,.034,.36,.008,wood,K.wood,0);print([[-.0165,-.02,-.0055],[.0165,-.02,-.0055],[.0165,.325,-.0055],[-.0165,.325,-.0055]],'shrine')
   // 左右へ折れて垂れる白紙。中央に木札を見せる。
   for(const t of [-1,1])for(const [i,q] of [[[t*.014,.27],[t*.062,.285],[t*.05,.15],[t*.016,.13]],[[t*.016,.15],[t*.055,.16],[t*.098,.05],[t*.04,.02]],[[t*.03,.05],[t*.085,.055],[t*.07,-.055],[t*.012,-.04]]].entries())b.plate(q,-.008-.006*i,.003,paper)
  })
 }
 if(!kind){
  // 後ろの一段高い唐破風、赤い高欄、紫の布
  b.box(.45,1.05,0,.92,.1,.8,black,K.lacquer)
  for(const s of [-1,1]){
   railing(b,.0,.5,s*.43,1.09,false)
   for(let i=0;i<3;i++)b.lathe(.12+.12*i,1.05,s*.403,[[.016,-.004],[.016,.004],[0,.004]],gold,K.gold,10)
   for(const x of [.02,.88])b.box(x,1.17,s*.335,.045,.2,.045,black,K.lacquer)
   b.tube([[.06,1.2,s*.42],[.17,1.165,s*.43],[.28,1.2,s*.42],[.38,1.165,s*.43],[.48,1.2,s*.42]],[.012,.03,.012,.03,.012],hex(0x4d3a86),0,7)
  }
  hafu(b,-.03,.96,1.22)
  for(const s of [-1,1]){
   // 赤幕。縦の襞と社紋、白い組紐。
   const z=s*.39
   for(const [a,e] of [[-.24,.0],[.02,.27]]){b.loft([.42,.93].map(y=>Array.from({length:9},(_,i)=>[a+(e-a)*i/8,y,z+.012*Math.sin(i*1.9)+(y<.5?s*.02:0)])),hex(0xc21f24),0,false);const m=(a+e)/2;print([[m-.05,.68,z+s*.018],[m+.05,.68,z+s*.018],[m+.05,.78,z+s*.018],[m-.05,.78,z+s*.018]],'kamon')}
   for(const x of [-.19,.2]){b.tube([[x,.93,z+s*.02],[x+.01,.66,z+s*.03]],.0045,paper,0,5);b.lathe(x+.01,.66,z+s*.03,[[.008,0],[.017,-.03],[.02,-.075]],paper,0,8)}
   b.loft([.42,.93].map(y=>Array.from({length:7},(_,i)=>[.36+.46*i/6,y,z+.01*Math.sin(i*2)])),hex(0x1f5b3f),0,false)
   if(flags)b.at(.02,1.32,s*.40,Math.PI/2,()=>{
    // 赤い小旗。上辺と縦の竹竿。
    const lean=s*.16,q=(x,y)=>[x+lean*y,y,0]
    b.tube([q(s*.075,-.05),q(s*.075,.44)],.006,hex(0xc9b48a),K.wood,6);b.tube([q(-.09,.435),q(.095,.435)],.005,hex(0xc9b48a),K.wood,6)
    print([q(-.075,0),q(.075,0),q(.075,.43),q(-.075,.43)],'flag')
   })
  }
 }else{
  // 黒い入母屋、金の紋、反った棟先
  const y=1.36,slope=t=>.26*Math.pow(t,1.45)
  for(const s of [-1,1]){
   b.loft([0,.2,.4,.6,.8,1].map(t=>[[.03-.0*t+.09*t,y+slope(t),s*(.44-.4*t)],[.93-.09*t,y+slope(t),s*(.44-.4*t)]]),hex(0x3a3638),K.wood,false)
   b.box(.48,y-.012,s*.43,.94,.024,.02,black,K.lacquer);b.box(.48,y-.03,s*.425,.9,.01,.012,red,K.lacquer)
   for(const x of [.16,.8]){b.tube([[x,y+.02,s*.40],[x,y+.12,s*.22],[x,y+.265,s*.05]],.016,black,K.lacquer,7);b.box(x,y+.045,s*.40,.07,.07,.03,gold,K.gold)}
   for(const x of [.36,.6]){const p=.52,w=.072,a=y+slope(p),h=.069
    print([[x-w,a-h*.62+.008,s*(.24+h*.78)],[x+w,a-h*.62+.008,s*(.24+h*.78)],[x+w,a+h*.62+.008,s*(.24-h*.78)],[x-w,a+h*.62+.008,s*(.24-h*.78)]],'kamon')}
   b.box(.48,1.255,s*.35,.74,.12,.012,hex(0x4a2b28))
   for(const x of [.27,.69])print([[x-.045,1.21,s*.358],[x+.045,1.21,s*.358],[x+.045,1.3,s*.358],[x-.045,1.3,s*.358]],'kamon')
   for(const h of [1.165,1.19])b.box(.48,h,s*.37,.72,.012,.012,red,K.lacquer)
   for(const x of [.1,.86]){b.box(x,1.27,s*.35,.04,.2,.04,black,K.lacquer);b.lathe(x+(x<.5?-.06:.06),1.27,s*.4,[[.012,-.036],[.03,-.02],[.03,.02],[.012,.036]],hex(0xc01d25),0,10)}
   // 三色幕と紫の水引
   for(const [i,color] of [0x1c6a45,0xe2bb1e,0xc32520].entries()){
    const a=.86-.185*i,z=s*.392
    b.loft([.4,.9].map(h=>Array.from({length:6},(_,j)=>[a-.185*j/5,h,z+.007*Math.sin(j*2.2+i)])),hex(color),0,false)
    print([[a-.135,.7,z+s*.016],[a-.05,.7,z+s*.016],[a-.05,.785,z+s*.016],[a-.135,.785,z+s*.016]],'kamon')
   }
   b.box(.58,.905,s*.4,.58,.08,.01,hex(0x6b4654))
  }
  b.box(.48,y+.285,0,.82,.05,.06,black,K.lacquer);b.box(.48,y+.312,0,.8,.01,.05,gold,K.gold)
  b.tube([[.1,y+.3,0],[.0,y+.32,0],[-.09,y+.365,0]],[.02,.016,.004],black,K.lacquer,8);b.tube([[.86,y+.3,0],[.97,y+.32,0],[1.06,y+.365,0]],[.02,.016,.004],black,K.lacquer,8)
  for(const x of [.05,.91]){b.at(x,0,0,Math.PI/2,()=>b.plate([[-.4,y+.02],[-.2,y+.115],[0,y+.27],[.2,y+.115],[.4,y+.02],[.18,y+.06],[0,y+.1],[-.18,y+.06]],0,.02,black,K.lacquer));b.box(x,y+.19,0,.03,.1,.08,gold,K.gold)}
  for(const s of [-1,1]){
   const n=11;b.box(.47,1.08,s*.455,.96,.16,.012,red,K.lacquer)
   for(let i=0;i<n;i++)b.box(-.0+.094*i,1.08,s*.467,.014,.165,.012,black,K.lacquer)
   b.box(.47,1.163,s*.455,.96,.012,.018,oldGold,K.gold)
  }
  // 錦の幕板
  b.box(-.25,.875,0,.012,.12,.62,hex(0x9b6a48))
 }
}
