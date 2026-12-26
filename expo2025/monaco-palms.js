import {buildVenueNormals} from './normal-fast.js'
// C10 モナコ館西。06OC95880Dの反射と会期の外観1、2。座標はm、葉の分岐はcm。
// 支柱・ヤシ・植え込みを分離。羽片の数、葉痕と陰影は描画近似。
import * as T from './lib/three.module.min.js'
const stems=[[[22.6791,-0.04,-274.1507,0.2572,9.08],[22.6791,0.775,-274.1507,0.2572],[22.6863,1.375,-274.1273,0.2397],[22.7122,1.975,-274.1054,0.2493],[22.707,2.575,-274.0929,0.2587],[22.7402,3.175,-274.1024,0.2593],[22.7445,3.775,-274.1225,0.2826],[22.7794,4.375,-274.1166,0.2537],[22.8004,4.975,-274.1475,0.2337],[22.81,5.575,-274.14,0.254]],[[23.344,-0.04,-269.8342,0.2441,8.2],[23.344,0.775,-269.8342,0.2441],[23.3655,1.375,-269.8311,0.22],[23.4046,1.975,-269.8024,0.2544],[23.4288,2.575,-269.855,0.3123],[23.4348,3.175,-269.8678,0.324],[23.4344,3.775,-269.8404,0.294],[23.4703,4.375,-269.78,0.2297],[23.4332,4.975,-269.78,0.2221],[23.43,5.135,-269.78,0.24]]]
const ribs=[[[[40,582,-25,11,13],[62,596,-36,18,18],[80,613,-45,27,21],[92,643,-49,33,25],[99,678,-48,29,25],[109,706,-52,27,24],[126,726,-64,17,23],[147,741,-80,20,24],[169,753,-98,22,25],[191,765,-112,24,25],[209,781,-122,24,23],[223,799,-128,30,18]],[[54,577,-9,11,11],[76,592,-13,18,23],[97,609,-19,23,26],[117,628,-21,29,30],[139,646,-24,36,33],[164,659,-32,29,25],[194,662,-40,29,21],[222,669,-44,29,24],[249,675,-45,27,21],[275,685,-42,31,22],[297,692,-43,20,21]],[[16,581,-37,9,8],[24,594,-56,15,10],[36,610,-75,29,16],[42,638,-87,33,20],[44,670,-97,26,24],[47,691,-115,25,28],[55,705,-140,26,26],[65,718,-164,28,28],[74,734,-184,29,29],[81,754,-201,30,26],[86,778,-216,28,29],[92,794,-234,24,33]],[[41,570,29,11,14],[64,565,45,18,18],[85,571,60,25,24],[100,605,74,29,28],[112,632,84,33,27],[129,654,94,30,30],[152,671,103,29,29],[175,681,116,28,30],[197,690,132,29,32],[215,701,149,31,34],[227,714,161,29,33]],[[58,576,6,8,18],[80,588,9,11,20],[103,610,12,14,35],[115,642,19,22,33],[125,666,27,30,28],[143,688,37,31,31],[167,704,45,30,29],[195,714,51,29,26],[230,714,56,33,26],[256,720,58,31,32],[272,735,60,29,33]],[[52,555,38,17,14],[73,556,55,20,20],[95,567,71,28,28],[114,583,88,35,29],[136,587,105,32,32],[160,586,120,31,33],[185,584,136,31,37],[211,578,149,28,29],[234,565,164,27,26],[254,554,178,20,14]],[[-16,569,-40,11,12],[-25,578,-59,16,16],[-36,588,-81,20,20],[-47,598,-105,26,25],[-56,604,-130,28,31],[-67,605,-157,28,28],[-76,602,-186,27,27],[-86,596,-214,27,30],[-98,588,-240,28,30],[-107,585,-260,25,30]],[[-29,572,34,12,9],[-44,584,51,18,17],[-60,602,68,19,18],[-73,619,85,23,22],[-88,630,105,24,22],[-101,649,124,24,15],[-115,659,146,21,15],[-131,667,168,27,11],[-150,675,189,18,10],[-168,680,211,9,8],[-184,688,228,8,7]],[[1,595,-46,9,11],[-1,610,-72,9,14],[0,637,-89,18,12],[10,667,-93,23,13],[15,702,-92,15,15],[11,737,-82,15,16],[7,767,-90,14,22],[5,790,-104,13,17],[5,815,-120,13,17],[4,838,-136,22,18],[4,858,-156,23,18],[6,875,-168,18,16]],[[32,574,-36,11,11],[47,585,-54,16,20],[62,599,-71,21,21],[77,614,-87,28,23],[97,629,-103,31,26],[117,633,-124,30,29],[134,634,-151,24,32],[150,634,-174,26,24],[167,638,-189,27,22]],[[55,554,10,12,12],[80,555,14,16,18],[109,555,17,28,31],[135,551,20,30,32],[162,541,24,35,26],[188,527,33,22,24],[212,508,40,25,22],[235,487,43,26,25],[254,474,45,24,25]],[[-48,577,-4,15,12],[-70,591,-6,16,15],[-92,606,-10,21,19],[-114,623,-15,26,24],[-136,639,-18,26,23],[-164,649,-17,27,23],[-188,660,-16,25,23],[-212,677,-17,18,23],[-229,695,-18,17,23]],[[-40,576,15,11,10],[-60,589,22,14,14],[-81,604,30,20,21],[-103,618,43,22,32],[-128,626,53,23,29],[-156,627,62,28,22],[-186,625,69,30,22],[-215,623,76,20,19],[-237,623,83,17,20]],[[55,600,-6,6,6],[71,617,-11,11,10],[91,639,-7,17,17],[108,661,3,25,15],[116,689,5,27,15],[101,738,-1,24,20],[96,770,-5,18,15],[96,797,-6,15,17],[106,824,-7,13,17],[128,847,-6,15,15],[143,862,-6,16,15]],[[19,559,-45,13,14],[27,563,-68,18,17],[38,568,-92,22,23],[47,569,-118,24,31],[57,559,-144,32,28],[73,545,-169,25,20],[84,529,-194,25,25],[89,510,-218,22,21],[95,496,-237,15,17]],[[-43,572,-31,16,12],[-64,581,-48,21,16],[-83,590,-63,25,20],[-102,599,-80,30,23],[-127,604,-94,31,28],[-158,597,-106,31,33],[-183,586,-121,27,32],[-200,584,-133,28,20]],[[-8,569,47,13,10],[-13,578,71,15,16],[-15,588,95,19,21],[-16,599,121,21,25],[-18,607,148,23,23],[-21,618,173,34,24],[-31,625,199,34,25],[-40,631,219,24,27]],[[-38,595,30,7,10],[-54,611,48,14,16],[-53,643,56,14,29],[-38,680,41,12,3],[-48,761,40,13,7],[-57,774,51,14,9],[-73,795,64,16,14],[-88,816,74,13,16],[-116,833,94,14,15],[-129,845,104,12,14]],[[-26,581,-48,14,13],[-35,593,-68,22,16],[-45,607,-91,30,19],[-49,631,-108,34,19],[-57,659,-121,24,24],[-66,684,-132,22,24],[-78,708,-144,25,23],[-95,724,-164,23,24],[-109,731,-180,22,20]],[[51,556,-9,12,9],[78,558,-12,18,20],[105,560,-16,26,26],[131,557,-24,30,32],[157,547,-32,32,38],[184,529,-39,31,28],[206,502,-41,30,23],[224,490,-42,22,19]],[[-68,619,-5,15,11],[-74,637,-7,18,5],[-88,672,-10,22,11],[-82,709,-14,20,15],[-91,733,-14,16,16],[-80,766,-10,12,14],[-75,804,-8,8,14],[-88,826,-7,10,12],[-117,848,-6,18,15],[-129,861,-8,20,12]],[[-51,588,-11,12,12],[-70,600,-16,17,19],[-89,618,-21,22,26],[-89,662,-21,27,16],[-86,697,-24,32,19],[-101,722,-28,22,20],[-126,739,-33,26,21],[-155,751,-40,25,22],[-178,757,-45,17,16]],[[82,655,5,7,11],[90,670,14,14,22],[107,688,14,16,16],[115,721,11,14,25],[93,767,9,13,6],[80,799,14,13,10],[78,827,15,11,9],[74,855,14,14,9],[75,883,14,11,8],[76,908,16,7,8]],[[-22,584,52,12,12],[-29,602,74,17,18],[-35,625,89,25,24],[-39,647,102,27,31],[-45,674,118,28,35],[-55,693,137,34,34],[-65,704,163,27,34],[-75,711,181,26,25]],[[15,576,61,12,14],[23,583,85,16,21],[31,597,108,18,28],[43,608,130,22,29],[50,630,141,16,13],[36,707,136,19,10],[37,713,174,11,8],[42,717,200,9,9],[47,733,213,8,4]]],[[[-32,542,7,7,5],[-46,561,11,10,9],[-60,582,12,17,10],[-70,613,10,22,9],[-70,646,7,26,7],[-77,675,10,13,12],[-99,697,17,14,15],[-130,710,29,13,16],[-163,718,42,18,21],[-195,724,50,26,23],[-211,734,53,27,27]],[[35,543,-3,5,7],[54,559,-6,12,10],[71,581,-8,18,20],[77,612,-9,17,24],[86,642,-10,18,26],[108,664,-15,17,19],[139,672,-18,22,20],[163,686,-21,26,18],[184,703,-21,22,16],[194,732,-19,11,11],[205,755,-16,10,7]],[[-27,540,-21,10,5],[-38,559,-31,13,13],[-50,581,-41,19,14],[-58,605,-50,27,15],[-66,633,-58,24,20],[-85,653,-75,23,25],[-115,659,-97,25,25],[-147,658,-115,25,24],[-170,661,-132,26,28],[-186,669,-141,26,27]],[[-21,546,-30,7,7],[-29,564,-43,13,12],[-38,585,-58,17,19],[-46,606,-70,17,24],[-49,640,-73,19,23],[-47,671,-79,23,21],[-51,698,-92,28,19],[-64,717,-111,17,19],[-83,731,-132,15,25],[-99,745,-154,14,27],[-109,758,-169,12,17]],[[41,558,8,8,7],[57,577,12,11,13],[76,598,18,17,18],[89,624,15,11,22],[85,663,7,7,22],[76,700,8,9,6],[81,726,12,13,10],[104,749,21,10,9],[124,768,33,12,11],[146,785,41,12,11],[159,800,45,11,11]],[[18,553,-41,7,11],[23,575,-53,15,16],[26,600,-62,18,17],[29,632,-66,24,21],[34,661,-71,23,18],[42,683,-89,14,15],[52,700,-114,15,21],[62,715,-141,14,17],[70,723,-170,12,22],[73,740,-183,10,21]],[[17,544,-34,6,8],[21,565,-47,12,11],[26,588,-58,16,16],[29,616,-66,19,19],[35,645,-70,28,22],[40,673,-80,15,17],[50,692,-105,17,19],[63,701,-136,15,20],[82,700,-179,17,22],[96,701,-205,23,27],[104,713,-217,21,23]],[[-38,535,-5,9,10],[-57,550,-9,14,14],[-76,570,-16,17,15],[-93,589,-20,22,20],[-118,606,-23,25,25],[-148,615,-24,23,25],[-178,616,-27,21,22],[-211,615,-28,20,21],[-233,615,-29,15,18]],[[-16,544,28,6,4],[-19,555,30,6,4],[-22,604,32,4,7],[-25,626,40,7,7],[-33,650,56,14,12],[-48,667,78,15,17],[-59,681,103,15,17],[-72,696,127,20,21],[-89,704,154,22,21],[-102,710,172,23,20]],[[32,536,13,6,8],[50,549,17,9,12],[68,569,22,17,21],[88,589,28,23,26],[110,606,35,23,34],[136,615,48,27,27],[164,621,60,26,26],[193,622,70,25,23],[209,631,80,32,33]],[[27,542,-21,8,9],[37,560,-30,11,13],[50,583,-40,20,16],[69,599,-52,24,18],[88,612,-68,27,19],[114,619,-88,21,15],[137,621,-109,16,18],[157,628,-128,14,15],[173,634,-141,14,9]],[[19,558,-32,8,7],[28,579,-42,13,12],[36,601,-51,19,16],[41,629,-58,18,18],[39,660,-61,15,21],[42,689,-67,19,13],[46,714,-71,17,13],[44,747,-68,20,13],[49,775,-76,18,9],[58,800,-89,10,10],[62,817,-98,8,11]],[[29,542,22,4,13],[42,562,30,6,17],[52,587,36,9,26],[63,616,45,11,16],[74,639,56,17,16],[91,655,72,20,17],[106,670,93,20,19],[120,687,112,16,18],[134,703,126,10,12],[144,725,132,7,12]],[[-19,554,29,6,4],[-24,597,33,6,13],[-27,621,40,9,15],[-34,645,50,15,14],[-47,666,69,16,16],[-54,687,77,18,18],[-41,731,58,12,9],[-39,760,57,5,11],[-46,786,72,6,8],[-57,805,94,11,10],[-65,821,107,10,8]],[[-38,564,-16,10,10],[-51,585,-22,13,15],[-65,607,-26,16,16],[-79,629,-34,19,17],[-89,654,-47,22,14],[-90,684,-52,14,14],[-66,735,-36,10,9],[-79,759,-36,8,10],[-100,778,-43,12,12],[-112,794,-49,13,14]],[[15,548,25,6,5],[39,639,53,13,17],[41,664,62,20,19],[48,687,75,12,15],[62,704,100,22,18],[76,716,127,17,14],[92,725,153,13,10],[103,736,171,7,7]],[[-43,512,-2,6,5],[-67,509,-3,16,14],[-94,510,-5,19,21],[-122,508,-7,31,28],[-148,498,-10,27,28],[-175,483,-10,25,27],[-200,463,-12,26,24],[-217,449,-14,27,22]],[[-10,543,-35,7,4],[-12,560,-55,12,16],[-17,576,-74,16,19],[-24,590,-97,21,22],[-31,597,-125,28,28],[-33,605,-152,32,31],[-38,612,-180,37,27],[-43,621,-198,24,33]],[[1,528,59,12,13],[1,534,85,22,18],[3,542,113,30,20],[8,550,138,27,24],[14,556,166,31,21],[16,559,192,30,23],[18,564,223,27,23],[22,553,245,23,22]],[[8,529,57,15,16],[10,536,79,23,18],[12,545,107,31,19],[15,556,131,30,24],[23,572,156,33,31],[26,593,176,35,33],[29,610,198,23,30],[34,619,218,21,22]],[[-35,535,13,9,7],[-56,554,20,16,13],[-76,570,27,19,16],[-98,583,36,21,19],[-127,588,46,15,21],[-157,584,61,14,15],[-184,581,73,17,18],[-202,583,80,17,16]],[[-55,520,-26,13,17],[-75,527,-37,19,19],[-102,531,-51,29,25],[-125,518,-66,34,31],[-150,501,-77,35,27],[-173,485,-89,22,23],[-190,473,-97,26,23]],[[55,532,0,18,12],[80,540,1,18,12],[107,546,3,21,19],[137,544,2,20,20],[167,530,-5,17,17],[197,520,-8,26,21],[216,511,-9,22,23]],[[38,525,43,12,11],[54,530,65,17,20],[71,531,85,25,24],[90,532,106,32,31],[110,526,127,34,36],[128,515,147,40,30],[137,511,158,37,33]],[[-5,553,-41,11,9],[-8,569,-61,11,12],[-12,587,-81,16,24],[-16,599,-105,21,27],[-20,610,-132,27,30],[-24,623,-156,30,26],[-28,638,-176,26,30],[-26,668,-188,19,17],[-17,704,-202,6,9]],[[30,540,-50,11,11],[41,546,-73,24,17],[54,549,-97,27,21],[71,546,-122,27,21],[83,523,-151,18,21],[90,505,-177,15,15],[97,500,-196,23,17]],[[-28,523,48,12,11],[-45,525,70,25,17],[-61,522,92,30,23],[-77,508,114,34,25],[-89,485,136,21,22],[-97,464,159,14,19],[-103,449,175,13,17]]]]
const posts=[[25.3504,-268.4833],[23.1697,-267.5012],[21.247,-268.923],[21.501,-271.3404],[23.7029,-272.2768],[25.6533,-270.8357]]
const original=[[21.675,-276.962,0.203],[21.582,-275.762,0.158],[22.491,-274.267,0.164],[20.992,-274.158,0.119],[21.1,-272.759,0.222],[20.712,-270.856,0.208],[25.612,-270.886,0.136],[23.317,-270.072,0.188],[21.022,-269.258,0.231],[25.326,-268.485,0.119],[20.63,-267.956,0.231],[23.132,-267.571,0.136]]
const limits=[[21.54,-277.97],[21.38,-277.4],[21.36,-276.57],[21.23,-275.7],[21.04,-274.8],[21.02,-274.0],[21.07,-273.42],[21.02,-272.84],[20.99,-272.19],[20.86,-271.42],[20.76,-270.84],[20.74,-270.09],[20.67,-269.3],[20.54,-268.7],[20.46,-267.94],[20.36,-267.25],[20.33,-266.91],[24.68,-266.91],[24.92,-267.25],[25.2,-267.94],[25.38,-268.7],[25.42,-269.3],[25.42,-270.09],[25.43,-270.84],[25.41,-271.42],[25.17,-272.19],[25.01,-272.84],[24.75,-273.42],[24.46,-274.0],[24.08,-274.8],[23.77,-275.7],[23.7,-276.57],[23.42,-277.4],[23.21,-277.97]]
const bed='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'
const site=(x,z)=>x>20&&x<26.5&&z> -278.5&&z< -266.5
function inside(x,z){
 let ok=false
 for(let k=0,i=limits.length-1;k<limits.length;i=k++){
  const [x1,z1]=limits[k],[x2,z2]=limits[i]
  if(z1>z!==z2>z&&x<x1+(x2-x1)*(z-z1)/(z2-z1))ok=!ok
 }
 return ok
}
// C10 庭の展示台とその中心の木。協会の夜間写真・施工写真・06OC95880D。
// 幹候補のうち円弧の薄い断面を高さ方向にたどれた座標だけを置換する。
const gardenFrames=[[22.753,-259.008,2.895,5.248,5.487,.083,.084,[36.3,96.3,156.2,216.2,276.2,336.2]],
                    [21.94,-249.794,5.404,7.124,7.553,.183,.173,[251.1,297.2,343.5,29.2,75.8,121.9]]]
const mistaken=[[22.966,-261.97],[21.568,-261.661],[25.377,-260.185],[25.293,-257.684],[20.596,-257.055],[22.302,-256.166],[18.969,-245.145]]
const radians=Math.PI/180
const columns=gardenFrames.flatMap(([x,z,r,,,w,h,angles])=>angles.map(a=>{
 const c=Math.cos(a*radians),s=Math.sin(a*radians)
 return [x+c*r,z+s*r,c,s,w,h]
}))
function courtyardBlocked(x,z){
 const u=x-22.753,v=z+259.008,d=Math.hypot(u,v)
 if(d<1.527)return true
 if(Math.abs(d-2.895)<.307){
  const a=(Math.atan2(v,u)/radians+360)%360
  if((a>95&&a<278)||(a>20.7&&a<40))return true
 }
 for(const [a,b,c,s,w,h]of columns){
  const dx=x-a,dz=z-b
  if(Math.abs(dx)>.56||Math.abs(dz)>.56)continue
  const t=Math.max(0,Math.abs(dx*c+dz*s)-w),q=Math.max(0,Math.abs(dz*c-dx*s)-h)
  if(t*t+q*q<.0484)return true
 }
 return false
}

export function atMonaco(x,z){
 if(z> -245&&z< -242&&x>32&&x<34&&hedgeRoots.some(([a,b])=>a===x&&b===z))return true
 if(z> -263&&z< -244&&x>18&&x<26&&mistaken.some(([a,b])=>a===x&&b===z))return true
 return site(x,z)&&original.some(([a,b])=>x===a&&z===b)
}
// 06OC95880D 南西の植込み。周縁は同じ植生面で舗装へ接続。高さcm、範囲外は−1。
const southElev=[
 [0,0,0,0,0,-1,-1],
 [0,12,12,12,0,-1,-1],
 [0,12,24,15,0,0,-1],
 [0,11,11,15,15,0,0],
 [0,11,11,15,15,12,0],
 [0,11,11,15,4,0,0],
 [0,12,15,15,4,0,-1],
 [0,12,15,12,0,0,-1],
 [0,12,0,0,0,-1,-1],
 [0,0,0,-1,-1,-1,-1]
]
// G-3075の低い枝のうち高さ2.1m以下を横切る3方向。遮蔽と土の外縁は変更しない。
const lowArms=[[31.17,-242.04,.26,.19],[31.43,-241.85,.24,.18,.089],[31.05,-242.4,-.19,-.62],[31.16,-242.05,.54,-1.35],[31.7,-243.4,.24,-.20]]

// リングから見える独立緑地。06OC95880Eの低い枝を囲む支持線。
const eastEdge=[[-1.0,0.0061,-0.5509],[0.0061,1.0,-0.7977],[0.7028,-0.7114,-0.9555],[-0.9262,0.3771,-0.5292],[-0.9467,0.322,-0.5219],[0.4527,0.8917,-0.8696],[0.4527,0.8917,-0.8696],[-0.9716,-0.2366,-0.632],[-0.4527,-0.8917,-0.9191],[0.3104,-0.9506,-0.9979],[-0.0061,-1.0,-1.0022],[0.8917,-0.4527,-0.8498],[0.8917,-0.4527,-0.8498]]
function eastBase(cells,key){
 const t=cells.get(key(6,-33))
 if(!t?.interior||t.monaco||t.local||t.school||t.shadowOnly||t.vergePlacement)return
 const base={...t,data:t.data.slice(),vergePlacement:t.contact.slice()}
 // 株元の影は新位置。下草の採否は元の順序を保つ。
 for(const [i,v]of [[206,1],[207,3],[208,4],[209,2],[245,1],[246,9],[247,34],[248,45],[249,22],[250,4],[285,3],[286,35],[287,130],[288,175],[289,86],[290,15],[291,1],[325,5],[326,49],[327,182],[328,246],[329,120],[330,21],[331,1],[365,2],[366,25],[367,93],[368,125],[369,61],[370,11],[371,3],[372,4],[373,2],[406,5],[407,17],[408,23],[409,11],[410,7],[411,31],[412,43],[413,21],[414,3],[447,1],[448,2],[449,3],[450,30],[451,125],[452,176],[453,85],[454,14],[455,1],[487,0],[488,0],[489,4],[490,43],[491,175],[492,246],[493,119],[494,20],[495,1],[529,2],[530,21],[531,84],[532,118],[533,57],[534,10],[535,1],[570,3],[571,14],[572,20],[573,9],[574,2],[611,1],[612,1],[613,1]])base.vergePlacement[i]=v
 // G-3152、3164の地面は高所実景2方向と色の境界が対応する画素だけを採用。
 const soil=new Set([288,327,328,329,330,366,367,368,369,370,406,407,408,409,410,411,447,448,449,450,451,486,487,488,489,490,527,581,582,583,620,621,622,623,624,625,660,661,662,663,664,665,700,701,702,703,704,705,740,741,742,743,744,745,781,782,783,784,1091,1092,1093,1094,1131,1132,1133,1134,1135,1171,1172,1173,1174,1175,1211,1212,1213,1214,1215,1251,1252,1253,1254])
 for(const i of soil)if(t.data[4*i]&&t.interior[i]!==2){
  t.data[4*i]=4
  t.data[4*i+1]=0
 }
 t.monaco=(fn,ground,low)=>{
  const rows=fn(base,ground),kept=[]
  for(let i=0;i<rows.length;i+=9){
   const x=rows[i],z=rows[i+2],r=rows[i+3]
   const d=Math.hypot(x-49.757,z+262.010)
   if(d<r+.075||Math.hypot(x-52.469,z+260.75)<r+.078||Math.hypot(x-50.585,z+258.139)<r+.079||soil.has(Math.round((x-48)*5)+40*Math.round((z+264)*5)))continue
   for(let j=i;j<i+9;j++)kept.push(rows[j])
  }
  return new Float32Array(kept)
 }
}
// 高所実景72・施工9の独立した緑地。点群06OC95880Eの北端と両脇。南の装置の周囲は外す。
// Z=-267.2から20cmごとの西端・東端（X=45を基準に20cm単位）。
const lawnEnds=[30,34,28,38,27,40,24,42,23,43,21,44,20,44,20,45,18,46,17,46,17,47,16,47,15,47,15,47,14,48,14,48,13,48,13,47,13,47,12,47,12,47,12,48,11,47,10,48,10,47,10,47,9,47,9,46,9,46,8,46,8,46,8,46,8,45,8,45,7,45,7,45,7,44,7,44,7,44,7,44,6,43,6,43,7,43,7,42,6,42,6,42,7,42,6,41,6,41,6,41,6,41,7,40,7,40,7,40,7,41,7,40,7,40,7,40,7,39,7,39,7,38,7,38,7,38,7,37,7,37]
const lawnEdge=new Uint8Array(49*73)
function northLawn(cells,key){
 let n0=0
 const shades=atob('iJyYlKCQmJisoJjIrKCQhJignKSsoJzEtKiwqJiEgJCcoKCkqKigoMC0oKSsrJSYiICUoJyYoKSgoJywrKikpKiYmJiMgIykrKigpKSsrLSkpKicnKCMiICUrLC0sLi0tKSgpJyIkIyIlLC0tLi4tJygoJCMkIyIhJC0uLS0pJycnJCQlIyEgJSwvLykoKColJSYmIyQuLzArLi0oJikpJSEjKzAwJigtLSwpJyYmJiMiKi8xJigpJiMkKCYlLTEnKCorIyMjJiQiKy4xJycpKiciIyMiJC0vKCkoJSUlISgvMikqKCUkJCUiIyswJiUlJCcmJi40KCYoJCEqMTcnJSIlNzMmIisrJiAkLCYgJyooICEvKSUjMy8lICg0MiAiLTcsJTE1LCApNzw8LyIsNzw7JyMvNzw3ICYwPDQoLzw8MiA3Nzw8KyI3Nzw8ISM3Nzw8Jjc3PDonMDwwJy88ISApLzwhKTA8PCowNzw1KTA3PCAqNzc4ISo3NzwvKjA3PDAhKzc3PCAoNzc8ICguNzkhKC43MCguMicuMiMuMS0hLTc3NyAhLTc5OiUjLTE4NyEiLTE3OTciIi0yPDwnIi0zPDwkISwxPDYhLDc8PDAiKS4xPDwnIjcuMDo8ICcuMjk6A==')
 for(let j=0;j<lawnEnds.length;j+=2){
  const v=-1336+j/2
  for(let u=225+lawnEnds[j];u<=225+lawnEnds[j+1];u++){
   const id=key(Math.floor(u/40),Math.floor(v/40))
   let t=cells.get(id)
   if(!t&&id===key(5,-34)){
    t={x:40,z:-272,data:new Uint8Array(6400),interior:new Uint8Array(1600),contact:new Uint8Array(1600)}
    cells.set(id,t)
   }
   if(!t?.interior||t.shadowOnly||t.school||t.local)continue
   const n=u-5*t.x+(v-5*t.z)*40
   if(t.data[4*n]||t.interior[n]===2)continue
   t.data[4*n]=shades.charCodeAt(n0++)||128
  }
 }
 const kernel=[1,4,6,4,1]
 for(let k=0;k<lawnEdge.length;k++){
  const u=227+k%49,v=-1340+Math.floor(k/49)
  let value=0
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   const x=u+a,z=v+b,t=cells.get(key(Math.floor(x/40),Math.floor(z/40)))
   if(!t)continue
   const n=x-t.x*5+(z-t.z*5)*40
   if(t.data[4*n]&&t.interior?.[n]!==2)value+=kernel[a+2]*kernel[b+2]
  }
  lawnEdge[k]=(255*value+128)>>8
 }
}
// 06OC95880E。低い層に加え標高8.475mにも反射のある草の範囲。草丈は描画近似。
function westGrasses(cells,key){
 const data=atob('PhQOOEEUDkAyRgtAMkkLWChYC1MrWgtQKFoLTiZaC0ooXQtYLV0LRytfC0goXwtRJl8LSS1fC00tYgtRKGQLWChnClgrZAtOLWQLVi1nC1MoaQpTLWkLSCtpC1HYbQ851XAPN9hwDzcrhwxGLocMMC6KDEMpjAtTKY8LTiuMDEUujwxGKZELSSuPDEsukQxFK5EMRC6UDEYrlAxILpYMQC6ZDEfLlQ45y5gOOM6YDjgpmQtHKZ4LWCuZDE0rmwxDLpsMQi6eDEgmngtYK54MUiugDEwuoAxILqMMTCujDE4upQxBLqgMPyuqDEEsvgxOLr4MSC7BDEfEwA4sx70OOcm9Dj3HwA47ycAONyzDDEouwwxFLsYMR7/FDj3Ewg0+wsINNsTFDUXCxQ1Jv8cNRL3HDTq/yg1MvcoNOcTHCljCxwpNwsoKVsTKCli6zA08us8NQL3MDEG/zAxLvc8MQ7/PDE7CzAZYxMwGWMLPBli40Q0lutENQ7rUDUe41A1AvdEJRb/RCVi/1AlYvdQJS7rWDEq41gxDutkMSrjZDEq92QdQv9YHWL3WB1C/2QdYuN4MQLjbDEO62wxOut4MQy7fCkMs4QpNLuEKTrPjDSe14w0/uOAMRbrgDEe44wxOuuUJWLjlCUe46AlDKekISynrCEk='),read=i=>data.charCodeAt(i)
 for(let u=5;u<=6;u++)for(let v=-33;v<=-32;v++){
   const t=cells.get(key(u,v))
   if(!t?.interior||t.school||t.local||t.shadowOnly||t.lawnTufts)continue
   const add=[]
   for(let i=0;i<data.length;i+=4){
     const x=45+read(i)*.04,z=-264+read(i+1)*.04,a=Math.round(x*5),b=Math.round(z*5)
     if(Math.floor(a/40)!==u||Math.floor(b/40)!==v)continue
     const k=a-40*u+40*(b-40*v)
     if(t.interior[k]===2||!t.data[4*k]||t.data[4*k+1])continue
     add.push(x,z,read(i+2)*.01,read(i+3)*.001)
   }
   if(!add.length)continue
   t.lawnTufts=true
   const source={...t}
   t.monaco=(make,ground,low)=>{
     const prev=make(source,ground)
     if(!low)return prev
     const rows=Array.from(prev)
     for(let i=0;i<add.length;i+=4){
       const x=add[i],z=add[i+1],h=add[i+2],r=add[i+3]
       rows.push(x,ground(x,z)-.009,z,r,h+.009,(i*.59999+1.17)%6.283185,1.11+.07*Math.sin(11*x-14*z),1.097,2)
     }
     return new Float32Array(rows)
   }
 }
}

function lawnBlocked(x,z){
 const u=x*5-227,v=z*5+1340,a=Math.floor(u),b=Math.floor(v)
 if(a<0||a>=48||b<0||b>=72)return false
 const i=u-a,j=v-b,k=a+b*49
 return (1-j)*((1-i)*lawnEdge[k]+i*lawnEdge[k+1])+j*((1-i)*lawnEdge[k+49]+i*lawnEdge[k+50])>=148
}

export function westBed(x,z){
 if(x>45.5&&x<55&&z> -267.8&&z< -253.8&&lawnBlocked(x,z))return true
 // 低い枝の周囲に頭の余裕を残し、通路側へは広げない。
 if(x>48.9&&x<51.21&&z> -263.3&&z< -260.92){
  const u=x-49.757,v=z+262.010
  if(eastEdge.every(([a,b,c])=>a*u+b*v+c<.218))return true
 }
 // 06OC95881D。低木・標識の並ぶ細い植栽帯内。旧幹近傍の立上りは引き続き避ける。
 if(x>30.47&&x<32.83&&z> -239.56&&z< -237.31){
  // 地上約1.7〜2.0mで歩行者に当たる東の枝と案内側の枝に限る。
  if(((x-32.10)/.69)**2+((z+238.12)/.64)**2<1||((x-31.53)/.36)**2+((z+238.38)/.52)**2<1)return true
  if((x-31.307)**2+(z+239.024)**2<.48**2)return true
  const u=x-31.115,v=z+239.130
  if(Math.abs(.964*u+.267*v)<.65&&Math.abs(.267*u-.964*v)<.33)return true
  if(z> -239.1&&z< -237.45&&x>31.42&&x<32.04)return true
 }
 if(x>30.60&&x<32.20&&z> -243.86&&z< -241.41){
  for(const [u,v,a,b,limit=.218]of lowArms){
   const h=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
   if((x-u-h*a)**2+(z-v-h*b)**2<limit*limit)return true
  }
 }
 // 20cm格子の外周のうち、立上りに近い2辺には半格子分の余裕を取る。
 if((x>=31.7&&x<=32.7&&z>= -246.01&&z<= -245.89)||(x>=32.1&&x<=32.7&&z>= -241.91&&z<= -241.79))return true
 if(x>29.1&&x<33.7&&z> -245.91&&z< -241.69){
  const u=Math.round(x*5),v=Math.round(z*5)
  if(blackBeds.some(([w,a,b])=>v===w&&u>=a&&u<=b))return true
 }
 if(stoneBlocked(x,z))return true
 if(x>17.9&&x<19.3&&z> -244.9&&z< -242.9&&southElev[Math.round(z*5)+1224]?.[Math.round(x*5)-90]>=0)return true
 // この木に接する低木帯の内側だけを避ける。植生越しに見える歩道は空ける。
 if(x>=31.7&&x<32.7&&z> -253.1&&z< -252.3-Math.max(0,x-32.2)*.51)return true
 if(x>30.1&&x<31.7&&z> -253.5&&z< -252.3){
  if(z< -253.1)return x>=31.3
  return z< -252.5||x<31.3
 }
 if(x>16&&x<28&&z> -263&&z< -243&&courtyardBlocked(x,z))return true
 if(!site(x,z))return false
 return inside(x,z)||posts.some(([a,b])=>(x-a)**2+(z-b)**2<.293**2)
}
export function monacoPalms(scene,light,trees){
 trees.push([22.753,-259.008,5.55,0,0,.106])
 for(const s of stems){
  const [x,,z,r]=s[0]
  trees.push([x,z,s[0][4],0,0,2*r])
 }
 const color=hex=>new T.Color(hex).convertLinearToSRGB()
 const obj=new T.Group()
 obj.name='モナコ館西・植栽と環状架構'
 obj.position.set(23,0,-272)
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 // 各形状の実測した頂点数と索引数を初期容量に使う。形状の変更時は拡張し、余りは残さない。
 function resize(attr,count,Type=attr.constructor){
  if(count===attr.count&&Type===attr.constructor)return attr
  const out=new Type(count*attr.itemSize,attr.itemSize,attr.normalized)
  out.array.set(attr.array.subarray(0,out.array.length))
  return out
 }
 let normalScratch=new Float32Array(0)
 function builder(kind,name,[vertices,indices]){
  let P=new T.Float32BufferAttribute(3*vertices,3)
  let C=new T.Uint8BufferAttribute(3*vertices,3,true)
  let I=new T.Uint16BufferAttribute(indices,1)
  let v=0,i=0
  function mark(p,color,brightness=1){
   if(v===P.count){
    P=resize(P,2*v)
    C=resize(C,2*v)
   }
   const scale=255*brightness,k=3*v
   C.array[k]=Math.min(255,Math.round(color.r*scale))
   C.array[k+1]=Math.min(255,Math.round(color.g*scale))
   C.array[k+2]=Math.min(255,Math.round(color.b*scale))
   P.array[k]=p.x-23;P.array[k+1]=p.y;P.array[k+2]=p.z+272
   return v++
  }
  function face(a,b,c){
   if(i+3>I.count)I=resize(I,2*I.count)
   if((a>=65535||b>=65535||c>=65535)&&I.array instanceof Uint16Array)I=resize(I,I.count,T.Uint32BufferAttribute)
   I.array[i++]=a;I.array[i++]=b;I.array[i++]=c
  }
  function quad(a,b,c,d){face(a,b,c);face(a,c,d)}
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',resize(P,v))
   geo.setAttribute('color',resize(C,v))
   geo.setIndex(resize(I,i))
   // 法線の計算領域はこの生成中だけ共用し、各メッシュには独立した量子化結果だけを渡す。
   const n=3*v
   if(normalScratch.length<n)normalScratch=new Float32Array(n)
   geo.setAttribute('normal',new T.BufferAttribute(normalScratch.subarray(0,n),3))
   buildVenueNormals(geo)
   const normal=new T.Int8BufferAttribute(n,3,true)
   for(let j=0;j<n;j++)normal.array[j]=Math.round(127*normalScratch[j])
   geo.setAttribute('normal',normal)
   geo.computeBoundingSphere()
   const m=new T.Mesh(geo,light.material(kind,null,[1,1,1],true))
   m.name=name
   obj.add(m)
   return m
  }
  return {mark,face,quad,finish}
 }
 const bar=builder(10,'モナコ館西・ヤシの環と支柱6本',[304,1680]),metal=color(0x262425)
 // 25層全てに続く6本。水盤の環や隣の円筒棟は含めない。
 const circle=(ang,r,y)=>vec(23.4233+r*Math.cos(ang),y,-269.9221+r*Math.sin(ang))
 function ringSection(a,b){
  for(let j=0;j<4;j++)bar.quad(a+j,a+(j+1)%4,b+(j+1)%4,b+j)
 }
 let begin,last
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,l=bar.mark(circle(t,2.335,5.333),metal,.67)
  bar.mark(circle(t,2.45,5.333),metal,.78)
  bar.mark(circle(t,2.45,5.467),metal)
  bar.mark(circle(t,2.335,5.467),metal)
  if(i)ringSection(last,l)
  else begin=l
  last=l
 }
 ringSection(last,begin)
 for(const [x,z]of posts){
  const t=Math.atan2(z+269.9221,x-23.4233),c=Math.cos(t)*.063,s=Math.sin(t)*.063
  let k
  for(const y of [-.045,5.356]){
   const l=bar.mark(vec(x+c-s,y,z+s+c),metal)
   bar.mark(vec(x-c-s,y,z-s+c),metal)
   bar.mark(vec(x-c+s,y,z-s-c),metal)
   bar.mark(vec(x+c+s,y,z+s-c),metal)
   if(k!==undefined)ringSection(k,l)
   k=l
  }
 }
 bar.finish()
 const wood=builder(12,'モナコ館西・ヤシの幹2本',[1504,8736])
 const leaf=builder(12,'モナコ館西・ヤシの羽状葉',[18646,34554])
 for(const [tree,profile] of stems.entries()){
  let prev
  const bark=color(0x563c2c),base=color(0x342318)
  for(let k=1;k<profile.length;k++){
   const [x0,y0,z0,r0]=profile[k-1],[x1,y1,z1,r1]=profile[k]
   const n=Math.max(1,Math.round((y1-y0)/.114))
   for(let i=k===1?0:1;i<=n;i++){
    const u=i/n,y=y0+u*(y1-y0),r=r0+u*(r1-r0),x=x0+u*(x1-x0),z=z0+u*(z1-z0)
    let first
    for(let j=0;j<16;j++){
     const a=(j+.5*(i%2))*Math.PI/8,shade=.92+.13*Math.sin(9*a+13*y)
     const radius=r*(1+.04*Math.sin(5*a+9*y))
     const t=wood.mark(vec(x+Math.cos(a)*radius,y,z+Math.sin(a)*radius),y<.27?base:bark,shade)
     if(j===0)first=t
    }
    for(let j=0;j<16&&prev!==undefined;j++){
     const t=(j+1)%16
     wood.quad(prev+j,prev+t,first+t,first+j)
    }
    prev=first
   }
  }
  const [x,y,z]=profile.at(-1)
  for(let j=0;j<16;j++)wood.face(prev+j,prev+(j+1)%16,wood.mark(vec(x,y+.035,z),bark))
  for(const [id,row]of ribs[tree].entries()){
   const [a,,b]=row.at(-1),side=vec(-b,0,a).normalize()
   const start=vec(x,y-.066,z),axis=color(0x62562f)
   let L=leaf.mark(start.clone().addScaledVector(side,-.024),axis),R=leaf.mark(start.clone().addScaledVector(side,.024),axis)
   const tint=color(0x3e562e).multiplyScalar(.76+.154*Math.sin(2.1*id)+.119*(row.at(-1)[1]*.01-y))
   let q=start
   for(let k=0;k<row.length;k++){
    const [u,h,v,l,r]=row[k],p=vec(x+u*.01,h*.01,z+v*.01)
    const d=p.clone().sub(q),portion=(k+1)/row.length,wd=.022-.018*portion
    const A=leaf.mark(p.clone().addScaledVector(side,-wd),axis),B=leaf.mark(p.clone().addScaledVector(side,wd),axis)
    leaf.quad(L,R,B,A);L=A;R=B
    if(k>0)for(const w of [-l,r]){
     if(!w)continue
     for(let n=0;n<4;n++){
      const phase=Math.sin(id*2.76+k*2.13+n*1.66+w*.85)
      const f=n*.25+(n?.038*phase:0),root=q.clone().addScaledVector(d,f)
      const tip=root.clone().addScaledVector(d,Math.min(.89+.244*phase,row.length-k-f)).addScaledVector(side,.0103*w*(1+.124*phase-.47*(k===row.length-1?f:0)))
      tip.y-=(.0035+.0011*phase)*Math.abs(w)
      const brightness=.59+.54*portion+.11*Math.sin(id+8*k+n*5)
      const mid=root.clone().lerp(tip,.5);mid.y+=.0014*Math.abs(w)
      const h1=leaf.mark(root,tint,brightness*.83),h2=leaf.mark(root.clone().addScaledVector(d,Math.min(.22+.018*phase,1-f)),tint,brightness*.70)
      const m1=leaf.mark(mid,tint,brightness),m2=leaf.mark(mid.clone().addScaledVector(d,.17+.032*phase),tint,brightness*1.08)
      leaf.quad(h1,h2,m2,m1);leaf.face(m1,m2,leaf.mark(tip,tint,brightness*1.15))
     }
    }
    q=p
   }
  }
 }
 wood.finish()
 leaf.finish()
 courtyard(builder,vec,color)
 stoneLod(builder,vec,color)
 windowGrowth(builder,vec,color)
 if(trees.some(t=>t.parkFork&&t[0]===32.306&&t[1]===-245.148))blackGarden(builder,vec,color)
 if(trees.some(t=>t.parkFork&&t[0]===31.748&&t[1]===-237.809))entranceSapling(builder,vec,color)
 if(trees.some(t=>t.parkFork&&t[0]===31.088&&t[1]===-242.019))southernCrown(builder,vec,color)
 scene.add(obj)
}


// 既存バッファの座標と材質を共用。実写で読めない展示面の文字・器具は入れない。
function courtyard(builder,vec,color){
 const [,main]=courtyardShape(builder,vec,color,0)
 const parent=main.parent
 const lod=new T.LOD()
 lod.name='モナコ館中庭・中央樹と台の距離切替'
 lod.position.set(-.247,2.7,12.992)
 for(let i=0;i<3;i++){
  const m=i?courtyardShape(builder,vec,color,i)[1]:main
  m.position.sub(lod.position)
  lod.addLevel(m,[0,20,46][i],.09)
  m.visible=i===0
 }
 parent.add(lod)
}
function courtyardShape(builder,vec,color,level){
 const frame=level?null:builder(10,'モナコ館中庭・展示樹周りの縦材と弧',[1088,5544])
 const tree=builder(12,'モナコ館中庭・中央の木と木製展示台',[[16752,43224],[8037,15351],[2735,7686]][level])
 const tau=2*Math.PI,red=color(0xb52a31),black=color(0x27272c)
 const oak=color(0xba854d),umber=color(0x735030)
 const at=(r,y,a)=>vec(22.753+r*Math.cos(a),y,-259.008+r*Math.sin(a))
 function bridge(part,i,j){
  for(let k=0;k<4;k++){
   const l=(k+1)%4
   part.quad(i+k,i+l,j+l,j+k)
  }
 }
 function band(part,x,z,r,w,bottom,top,start,end,n,col){
  let prev
  for(let i=0;i<=n;i++){
   const a=start+(end-start)*i/n
   const pt=(l,y)=>vec(x+l*Math.cos(a),y,z+l*Math.sin(a))
   const k=part.mark(pt(r-w,bottom),col,.71)
   part.mark(pt(r+w,bottom),col,.83)
   part.mark(pt(r+w,top),col,1.036)
   part.mark(pt(r-w,top),col,.96)
   if(i)bridge(part,prev,k)
   if(end-start<tau-.0001&&(i===0||i===n))part.quad(k,k+1,k+2,k+3)
   prev=k
  }
 }
 let metal
 if(frame){
 let count=0
 for(const [i,[x,z,r,lo,hi,w,,angles]]of gardenFrames.entries()){
  const col=i?red:black
  band(frame,x,z,r,w,lo,hi,i?245.3*radians:0,i?487.6*radians:tau,i?70:64,col)
  for(let j=0;j<angles.length;j++){
   const [a,b,c,s,m,h]=columns[count++]
   let first
   for(const y of [-.035,lo+.016]){
    const k=frame.mark(vec(a+c*m-s*h,y,b+s*m+c*h),col)
    frame.mark(vec(a-c*m-s*h,y,b-s*m+c*h),col,.91)
    frame.mark(vec(a-c*m+s*h,y,b-s*m-c*h),col,.8)
    frame.mark(vec(a+c*m+s*h,y,b+s*m-c*h),col,.92)
    if(first!==undefined)bridge(frame,first,k)
    first=k
   }
  }
 }
 // 吊り材より反射の密な帯を展示面とする。協会の夜景では上端と環の間から背景が見える。
 const panels=[[106.9,2.925],[114.5,2.325],[122.4,2.775],[130,2.925],[137.9,2.925],[145.7,2.625],[166.5,2.775],[174.5,2.625],[182.4,2.625],[190.4,2.775],[198.6,2.775],[206.8,2.475],[226.9,2.625],[234.6,2.775],[242.5,2.925],[250.1,2.925],[257.2,2.475],[265.2,2.775]]
 for(const [a,h]of panels){
  band(frame,22.753,-259.008,2.9,.024,.31,h,(a-3.12)*radians,(a+3.12)*radians,1,color(0x887e69))
  for(const k of [-2.57,2.57]){
   const u=(a+k)*radians
   band(frame,22.753,-259.008,2.9,.004,h-.01,5.26,u-.00147,u+.00147,1,color(0x524e47))
  }
 }
 band(frame,22.753,-259.008,2.884,.068,-.016,5.253,25.3*radians,34.64*radians,3,black)
 metal=frame.finish()
 }
 // 木製台の支持板。半径と傾きは高さごとの反射、分割数と材色は写真からの描画近似。
 const pieces=level===2?16:32
 for(let i=0;i<pieces;i++){
  const a=tau*i/pieces,half=2.304/pieces
  let first
  for(const [y,r]of [[-.02,.51],[.755,.854]]){
   const k=tree.mark(at(r,y,a-half),oak,.94)
   tree.mark(at(r,y,a+half),oak)
   tree.mark(at(r-.057,y,a+half),umber,.7)
   tree.mark(at(r-.057,y,a-half),umber,.73)
   if(first!==undefined)bridge(tree,first,k)
   first=k
  }
 }
 // 外周の段と開口は同一断面を回転し、重複する水平面を作らない。
 const sections=level===2?20:40
 const span=[[.178,.748],[1.28,.748],[1.28,.833],[1.299,.837],[1.299,.911],[.536,.911],[.536,1.008],[.176,1.008]]
 const n=span.length
 for(let j=0;j<=sections;j++){
  const a=tau*j/sections
  let i
  for(const [r,y]of span)i=tree.mark(at(r,y,a),y<.84||y>.95?umber:oak,r>1?.95:1)
  if(j)for(let k=i-n+1;k<=i;k++)tree.quad(k-n,k-n+1-(k===i?n:0),k+1-(k===i?n:0),k)
 }
 const center=tree.mark(at(0,.975,0),umber,.6)
 for(let i=0;i<=24;i++){
  const k=tree.mark(at(.178,.975,tau*i/24),umber,.7)
  if(i)tree.face(center,k,k-1)
 }
 // 1節は親番号、水平2cm、鉛直2.5cm、径mm、枝先。枝分かれと葉量は反射からの描画近似。
 const nodes=[],source=atob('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'),b=i=>source.charCodeAt(i)
 const bark=color(0x8c7554),green=color(0x64803a)
 const v=vec(0,1,0),e=vec(1,0,0)
 function branch(p,q,r0,r1,n){
  const d=q.clone().sub(p).normalize()
  const u=d.clone().cross(Math.abs(d.y)<.89?v:e).normalize(),s=d.clone().cross(u)
  const start=p.clone().addScaledVector(d,-Math.min(.015,r0))
  const end=q.clone().addScaledVector(d,Math.min(.008,r1))
  let head
  for(let j=0;j<n;j++){
   const a=j*tau/n,dir=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(s,Math.sin(a))
   const k=tree.mark(start.clone().addScaledVector(dir,r0),bark,.83+.16*Math.cos(a))
   tree.mark(end.clone().addScaledVector(dir,r1),bark,.89+.15*Math.cos(a))
   if(!j)head=k
   if(j)tree.quad(k-2,k,k+1,k-1)
   if(j===n-1)tree.quad(k,head,head+1,k+1)
   if(!level&&j>1){
    tree.face(head,k,k-2)
    tree.face(head+1,k-1,k+1)
   }
  }
 }
 // 各先端から約38cm以内の反射の方向と密度。小枝先の向きは1cm単位。
 const spread=atob('8OgI8AAY6AwAAAwQ8PT4+PQQ+OjwEOgIEAAY+PQY8ADw+OgIGAAICOjw8OgI8ADoEADo6PT4+Oj4AOgQ8OgIAOjw6ADw6AAQ+PQQ6PQA+PT48ADoAPTw8AD4APQACOjw8OgI8PTwEOgA+Oj46PQACOjw8ADoCAzoAPTo+Azw+PT4CBjw8ADoAPTo+Azw+Ojw+OgQ6ADw6AAI8OgAAOgACOjwCOgQGPQAAOgACPT48Oj4EOj4APToEPQQ8PQIAOgA+Ojw6ADwAADo6PQA+OgAAPT48OgI8AAY6AwAAAwYCOgQGPQAAOj4CAAY+PQYEOj4+BgQ6Az48AAY6AAIABgA+Az48BgI6ADwABjw8PQQ+PTo+Azo8BgI8Oj46AAQ+AwY+BjwEOj48Oj46AAQGADw6ADwCOjwGADwAAzoAPToCAz4COgQ8Oj48AAYGPQAAPTo6AAACOj48Bj48ADoCPQY6AAI8PT4AAzw8Oj4EOj46ADwAPTo+AzwCADw+OgQ+Ojw6AAQ6ADwAAwY8PQAAOgA+BgQ+Ojw+Bjw6ADwCADoCBgA8AwAEOgI8OgIAOjw8AAYCPQYAAwYEOgI8BgI8AAYCAwY6AAIABgQCOjw+OgQ6PT4EOgICPQYAOgA8PQI+OgQ+OjwEADo+AzoGAAAAPToCPT48Oj4+AwY8PQQAOgIAPQY+BjwEADo6ADw6AAQCBgI8PQA+Bjw8ADo6AwACBj4AAzoGAAQEAwAGPQAEPQQEOgI8OgIEAAY8AAY6Az4APQYAAwY8OgI8AAY+Azo6PQA8Bj4EBgI6AAQ+BgQ8AwI+Bjw8Oj4+BgQ6AD4AAAYCOjw8ADoEADo+PTwEBgAGADwCPToCAzoEPQA+PTw8Oj4EOgIEADoGAAICOjw+ADoEPT4+Ojw6ADwGAAQ6PQIAPQYCAwY+OgQEPQQCOgIAPQYEPQA+OgQ+Ojw6AAQ+AwY6PT48OgACOgQCOjwGAAQ8OgIAAAYGPT4AOgA+BgQGAAQ6AAQ6ADwAAAYCBgA8BgI8OgI8AAY8Azw6AAIGAAQCPQYEAwICPQIEOgIEADoGAAAEPT4+OgQGAAQ6Az46PQACAwYCBjwEOgI8PTwAPQYAADoEBgI8AAYEADoGAz48PQQ+AwIAAAQ8BgIEBj4+Azo6AAI+Bj4CBjwGADw+ADoEAwACADw8ADo6PQIAAzw6AD4AADo6ADwCAzo+PToAADw8ADoCBjwCBgQGAwAABgAEAD48Oj46ADw6PQI+PTo6AAA+Bjw6ADw6AwI+ADo8BgA8AAACPQYCPQIAPQA')
 let offset=0
 const next=()=>.01*(spread.charCodeAt(offset++)<<24>>24)
 function spray(q,seed,parts){
  // 一つ一つの葉を枝先上の節から出す。葉の裏面は両面材で受ける。
  for(let k=0;k<parts;k++){
   const dx=next(),dy=next(),dz=next()
   const a=Math.atan2(dz,dx)
   const t=q.clone().add(vec(dx,dy,dz))
   const phase=seed+2.4*k
   const tint=green.clone().multiplyScalar(.94+.15*Math.sin(phase)+.04*(q.y-3))
   if(level===2){
    // 遠方も節位置を保ち、各小枝を起点から折れた稜線でつなぐ。
    const c=Math.cos(a),s=Math.sin(a),mid=q.clone().lerp(t,.56)
    const v=tree.mark(q,bark,.8)
    tree.mark(mid.clone().add(vec(-.093*s,.005,.093*c)),green,.83)
    tree.mark(t.clone().add(vec(.061*c,.016,.061*s)),green,1.14)
    tree.mark(mid.clone().add(vec(.093*s,-.038,-.093*c)),green,.97)
    tree.mark(mid.clone().add(vec(0,.069,0)),green,1.1)
    for(let j=0;j<4;j++)tree.face(v+j,v+(j+1)%4,v+4)
    continue
   }
   if(!level)branch(q,t,.0038,.0011,3)
   else{
    const m=tree.mark(q,bark,.78)
    tree.mark(q.clone().add(vec(-.011*Math.sin(a),0,.011*Math.cos(a))),bark,.8)
    tree.mark(t,bark,1)
    tree.face(m,m+1,m+2)
   }
   for(let j=level?2:1;j<=8;j+=level?2:1){
    const root=q.clone().lerp(t,j/8),dir=a+j*2.4+phase
    const c=Math.cos(dir),s=Math.sin(dir),l=.09+.031*Math.cos(3.42*dir)
    const tip=root.clone().add(vec(c*l,l*(-.64+.64*Math.sin(a+j)),s*l))
    const mid=root.clone().lerp(tip,.48);mid.y+=.016
    const span=level?.039:.022
    const u=tree.mark(root,tint,.71+.11*Math.cos(dir))
    tree.mark(mid.clone().add(vec(-span*s,.012*Math.sin(dir*2),span*c)),tint,.89+.2*c)
    tree.mark(tip,tint,1.13+.12*s)
    tree.mark(mid.clone().add(vec(span*s,-.012*Math.sin(dir*2),-span*c)),tint,.92+.14*s)
    tree.quad(u,u+1,u+2,u+3)
   }
  }
 }
 const keep=new Uint8Array(source.length/7)
 for(let i=7;i<source.length;i+=7)keep[b(i)+256*b(i+1)]++
 for(let i=0;i<source.length;i+=7){
  const a=b(i)+256*b(i+1)
  const p=vec(22.753+.02*(b(i+2)<<24>>24),.025*b(i+3),-259.008+.02*(b(i+4)<<24>>24)),r=.0005*b(i+5)
  if(a===65535){nodes.push([p,r]);continue}
  const [prev,h]=nodes[a]
  if(level&&keep[i/7]===1&&prev.distanceTo(p)<(level===2?.92:.445)&&p.y>1.5){
   nodes.push(nodes[a])
   continue
  }
  branch(prev,p,Math.min(h,1.34*r),r,level===2?3:level?(h>.026?6:3):h>.021?8:h>.01?5:3)
  if(b(i+6))spray(p,i*.43,b(i+6))
  nodes.push([p,r])
 }
 return [metal,tree.finish()]
}

// 既設20cm格子の内側を修正。元の株の乱数列と他区画での陰影を保持する。
const small=[[3012,23.478,-276.473,4.14,-0.229,-0.347,0.203,0.768,0.804,0.709,0.842,0.65,0.61,0.652,0.684],[3020,24.3,-272.778,3.68,0.245,0.07,0.213,0.74,0.741,0.679,1.009,1.009,0.647,0.896,0.829]]
// C10 石のそば。高さcm、X=22、Z=−254から20cmごと。先頭は各行の横位置。
// 反射の追える面だけ。石と土の目地、枝葉の反りと色は描画近似。
const stoneSection=[
 [3,81,45],
 [2,85,77,60,48,43,46,38,30,26,15],
 [3,80,79,71,60,43,30,30,24,15,10],
 [3,96,76,76,73,53,36,30,25,18,15],
 [2,110,103,76,76,78,57,39,30,28,16,15],
 [1,109,120,105,96,75,69,63,43,31,24,16,14],
 [0,104,107,115,120,95,68,49,53,44,32,21,16,15],
 [-1,117,100,105,101,96,75,54,45,42,30,28,26,21,12],
 [-1,118,103,90,86,84,75,44,42,38,29,19,25,18,9],
 [0,102,95,104,81,76,40,33,30,23,15,15,15,6],
 [0,105,98,120,85,75,39,30,28,16,15,15,15,11],
 [1,101,90,85,76,30,26,18,15,15,15,15],
 [2,96,83,64,36]
]
const stoneTone={"42":79,"102":89,"135":118,"194":90,"199":88,"201":97,"223":91,"234":104,"235":108,"236":118,"256":93,"262":97,"263":85,"265":115,"266":108,"267":105,"268":106,"293":118,"294":109,"295":92,"296":95,"297":111,"298":114,"299":105,"300":109,"322":83,"325":111,"329":107,"330":106,"331":112,"332":116,"356":94,"357":104,"362":92,"363":108,"387":87}
function stoneBlocked(x,z){
 if(x<21.5||x>24.53||z< -254.3||z> -251.3)return false
 const u=(x-22)*5,v=(z+254)*5
 for(let j=Math.max(0,Math.ceil(v-1.26));j<=Math.min(12,v+1.26);j++){
  const a=stoneSection[j]
  if(u>=a[0]-1.26&&u<=a[0]+a.length-2+1.26)return true
 }
 return false
}
function stonePlant(m,vec,color,level){
 const neutral=color(0x938a7c),edge=color(0xada18e),earth=color(0x806947)
 const sections=new Map()
 function height(i,j){
  const row=stoneSection[j]
  return row&&i>=row[0]?row[i-row[0]+1]||0:0
 }
 function vertex(i,j){
  const k=i+32*j
  if(sections.has(k))return sections.get(k)
  // 24.46〜24.57mの低層と床の両方を観測。外側の床へ延ばさない。
  const h=height(i,j),X=i===13?24.53:22+i*.2,Z=-254+j*.2
  const shade=(h<7?.63:h>96?.98:h>72?.82:h>43?.85:1)*(stoneTone[k]||100)*.01
  const tag=m.mark(vec(X,h?h*.01:-.026,Z),h<6?earth:h<30?edge:neutral,shade)
  sections.set(k,tag)
  return tag
 }
 for(let j=-1;j<13;j++)for(let i=-2;i<13;i++){
  const a=height(i,j),b=height(i,j+1),c=height(i+1,j+1),d=height(i+1,j)
  if(!(a||b||c||d))continue
  const p=vertex(i,j),q=vertex(i,j+1),r=vertex(i+1,j+1),s=vertex(i+1,j)
  if(Math.abs(a-c)<Math.abs(b-d)){
   if(a||b||c)m.face(p,q,r)
   if(a||c||d)m.face(p,r,s)
  }else{
   if(a||b||d)m.face(p,q,s)
   if(b||c||d)m.face(q,r,s)
  }
 }
 // 足元の夜景に見える傾き。Y90〜135cmは4断面、葉の下で枯れた部分は幅を広げる。
 const core=vec(22.848,2.007,-253.028)
 const bark=color(0x775337),straw=color(0x8d6842),inner=color(0x84905c),dry=color(0x795136)
 const rings=[[22.92,.62,-253.31,.101],[22.925,.9,-253.306,.105],[22.940,1.05,-253.315,.091],[22.962,1.2,-253.299,.087],[22.968,1.35,-253.279,.082],[22.939,1.53,-253.2,.098],[22.891,1.738,-253.109,.114],[core.x,core.y,core.z,.084]]
 const n=[11,8,6][level]
 let last
 for(const [i,[x,y,z,r]]of rings.entries()){
  let first
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n
   const t=m.mark(vec(x+r*Math.cos(a),y,z+r*Math.sin(a)),i>4?straw:bark,i===0?.52:(i%2?.83:1))
   if(!j)first=t
   if(i){const k=(j+1)%n;m.quad(last+j,first+j,first+k,last+k)}
  }
  last=first
 }
 const center=m.mark(core,inner,.62)
 for(let j=0;j<n;j++)m.face(last+j,center,last+(j+1)%n)
 // 相対位置、葉脈の制御点の変位、見付幅。複数方向の実写で対応候補のあるものに限る。
 const points=[
 [62,20,-32,4,-7,3,9,-70],
 [48,19,-35,3,16,13,7,-48],
 [30,49,-21,11,-5,5,12,-38],
 [7,53,-8,1,0,1,8,-33],
 [-15,61,56,0,-4,4,7,5],
 [-34,47,0,6,4,-1,13,70],
 [-40,36,-48,-3,3,5,10,45],
 [-47,38,39,-13,-8,-8,5,-63],
 [-71,3,-9,0,12,4,8,70],
 [-40,-34,-30,2,-4,2,7,-70],
 [56,-37,-20,-3,-6,1,6,70],
 [-23,-38,-2,-5,3,1,13,70],
 [-22,-28,-75,-15,-10,8,7,-57],
 [-1,-22,-66,-2,-1,0,15,-10],
 [-1,-46,34,0,10,12,-7,0],
 [-47,-54,17,-11,10,4,-7,0],
 [-28,-45,-21,-9,10,-7,-7,0],
 [-10,-39,-53,-2,10,-11,-7,0]
]
 for(const [x,y,z,a,b,c,w,roll]of points){
  const v=vec(x,y,z).multiplyScalar(.01),q=vec(a,b,c).multiplyScalar(.01)
  const axis=v.clone().normalize()
  const side=vec(-v.z,0,v.x).normalize().applyAxisAngle(axis,-roll*radians),bend=side.clone().cross(v).normalize()
  const shade=w<0?.73:y<0?.82:y>40?1.06:.98
  const steps=[8,5,3][level]
  let origin
  for(let k=0;k<=steps;k++){
   const t=k/steps
   const p=core.clone().addScaledVector(v,t).addScaledVector(q,2*t*(1-t))
   if(k===steps){
    const top=m.mark(p,dry,.92)
    for(let j=0;j<4;j++)m.face(origin+j,origin+(j+1)%4,top)
    break
   }
   const h=Math.abs(w)*.005*Math.min(1,.46+2*t,(1-t)*3.1)
   const tint=w<0?(t<.51?bark:straw):t>.845?straw:inner
   const start=m.mark(p.clone().addScaledVector(side,-h).addScaledVector(bend,.21*h),tint,shade*1.07)
   m.mark(p.clone().addScaledVector(bend,-.06*h),tint,shade*(k?1:.6))
   m.mark(p.clone().addScaledVector(side,h).addScaledVector(bend,.21*h),tint,shade*1.13)
   m.mark(p.clone().addScaledVector(bend,-.36*h),tint,shade*.76)
   if(k)for(let j=0;j<4;j++){
    const next=(j+1)%4
    m.quad(origin+j,origin+next,start+next,start+j)
   }
   origin=start
  }
 }
}

// 他の植物の材質を変えず、既存の中庭3段階だけで会場共通の岩・粒度を使う。
function stoneSurface(part){
 const mat=part.material
 const at='float lambert=sat(dot(n,sun));'
 mat.fragmentShader=mat.fragmentShader.replace(at,`
 if(P.z> -254.35&&P.z< -251.3&&P.x>21.5&&P.x<24.72){
  vec2 rk=P.xz+P.y*vec2(.47,.79);
  float distFade=1.-smoothstep(13.,32.,dist);
  vec3 fine=texture2D(grain,rk*2.83).rgb;
  vec3 rawStone=texture2D(stone,rk*.97).rgb;
  float stem=length(P.xz-vec2(22.945,-253.296));
  if(P.y<1.222&&(P.y<.77||stem>.139)){
   n=normalize(mix(n,normalize(cross(dFdx(P),dFdy(P))),.63));
   float rockValue=dot(rawStone,vec3(.34,.46,.2));
   float grainValue=texture2D(grain,rk*6.382).r;
   base*=mix(.94,.224+.82*rockValue+.42*fine.r+.29*grainValue,distFade);
   base*=vec3(.952,.993,1.049);
   occ*=.68+.32*smoothstep(.083,.259,stem);
   gloss=.009;
  }else if(P.y<1.942&&stem<.23){
   float r0=sin(113.*P.y+34.*fine.r+19.*P.z+14.*P.x);
   float skin=texture2D(grain,vec2(P.x+P.z*.67,P.y)*vec2(2.6,4.7)).r;
   base*=.25+.53*fine.r+.61*skin+.107*sampleGrit.g+.035*distFade*r0;
   gloss=.012;
  }else{
   base*=.89+.26*fine.b;
   gloss=.054;
  }
 }
 `+at)
 return part
}


// 円窓の脇。10cm格子の高さ別重心と頂部の三方向に沿った描画近似。
// 分枝と個々の葉は推定。G-3052および灯具側の面は既存のまま。
// 旧抽出で上の枝を別の高木に割り当てた部分。下に独立して計測した低木を再現する。
const hedgeRoots=[[33.166,-244.832],[32.178,-243.726],[32.387,-242.327]]
// 北から20cmごと。南へ回り込む地被のみ。黒い上屋の内側は含めない。
const blackBeds=[
 [-1229,152,154],[-1228,149,155],[-1227,147,154],[-1226,146,153],[-1225,146,153],[-1224,146,153],[-1223,147,153],
 [-1229,159,163],[-1228,159,164],[-1227,158,167],[-1226,158,167],[-1225,159,168],[-1224,159,168],[-1223,160,168],[-1222,160,167],
 [-1221,160,165],[-1220,160,165],[-1219,159,165],[-1218,159,165],[-1217,159,164],[-1216,160,164],[-1215,161,164],
 [-1214,161,163],[-1213,160,164],[-1212,154,164],[-1211,153,164],[-1210,153,164],[-1209,154,156]
]
function underBranches(cells,key){
 // 草の乱数列を保ったまま、新しい株元に合わせる。
 for(const ix of [3,4]){
  const t=cells.get(key(ix,-31))
  if(!t?.interior||t.shadowOnly||t.local||t.school||t.monaco)continue
  for(const [v,start,end]of blackBeds)for(let u=start;u<=end;u++){
   if(Math.floor(u/40)!==ix)continue
   const k=u-ix*40+40*(v+1240)
   if(t.interior[k]===2||t.data[4*k])continue
   t.data[4*k]=u===start||u===end?144:u<160?168:192
  }
  // 旧抽選の入力77点のみ。地表の接触影は新しい幹に残す。
  const oldMask=atob('IQwAIA0AIQ0AHg4gHw4DIA4AIQ4AHw8EIA8AJhcBJxcIJxgBJxwBJx0BKw0ALA0BLQ0DLg0FLw0CKw4BLA4JLQ4iLg4vLw4YKw8DLA8iLQ+ALg+xLw9bKxAFLBAwLRCzLhD4LxCAKxECLBEZLRFdLhGBLxFCLBIFLRISLhIZKxMBLRMBLhMCKxQHKhV2KxUTLBUBKRbLKhZmKxYRLBYBKBclKRc5KhcdKxcFKBgDKRgFKhgDKBoBKRoEKhoHKxoEKBsHKRstKhtOKxsmKBwWKRyHKhzqKxxyKB0SKR1yKh3FKB4EKR4b')
  const mask=(t.vergePlacement||t.contact).slice()
  for(let i=0;i<oldMask.length;i+=3){
   const u=oldMask.charCodeAt(i)-(ix-3)*40
   if(u>=0&&u<40)mask[u+40*oldMask.charCodeAt(i+1)]=oldMask.charCodeAt(i+2)
  }
  const base={...t,vergePlacement:mask}
  t.monaco=(fn,ground,low)=>{
   const prev=fn(base,ground)
   const rows=[]
   for(const [x,z,w,h,a,kind]of [
    [29.67,-245.163,.169,.182,3.7,2],[29.882,-244.94,.139,.145,4.49,2],
    [30.496,-244.709,.187,.266,2.51,0],[30.509,-244.564,.174,.327,4.99,0],
    [31.78,-245.372,.142,.17,1.73,2],[31.954,-245.55,.144,.34,3.11,0],
    [32.036,-245.492,.161,.166,4.39,2],[32.224,-244.841,.176,.195,1.97,2],
    [32.523,-245.503,.165,.182,3.53,2],[32.612,-245.662,.141,.2,5.45,2],
    [33.105,-244.568,.417,1.86,4.85,1],[32.936,-244.276,.39,1.755,2.95,1],
    [32.679,-243.805,.408,1.818,4.18,1],[32.525,-243.483,.376,1.612,2.23,1],
    [32.458,-242.34,.322,1.022,5.89,1],[32.222,-242.604,.296,.991,1.69,1]
   ]){
    if(Math.floor(x/8)!==ix||(kind===2)!==low)continue
    rows.push(x,ground(x,z)-.009,z,w,h+.009,a,.91,1.06,kind)
   }
   const result=new Float32Array(prev.length+rows.length)
   result.set(prev)
   result.set(rows,prev.length)
   return result
  }
 }
}

// 黒い円形上屋と高さ7mの主木の間。06OC95880D/Eと夜景2方向。
// 点群に連続する幹は1.5m付近から東に曲がる。枝先の葉序・太さは描画近似。
function blackGarden(builder,vec,color){
 const pivot=vec(32.3,0,-245.17)
 const trunk=[
  [32.306,-.018,-245.148,.113],[32.299,.45,-245.143,.087],[32.305,.75,-245.172,.079],
  [32.298,1.2,-245.257,.069],[32.304,1.5,-245.229,.066],[32.343,1.65,-245.21,.065],
  [32.43,1.8,-245.228,.063],[32.538,1.95,-245.239,.06],[32.593,2.1,-245.235,.053],
  [32.667,2.25,-245.22,.049],[32.69,2.4,-245.191,.043],[32.84,2.68,-245.024,.034]
 ]
 const lod=new T.LOD(),wood=color(0x705948),leaf=[0x384622,0x4e602d,0x657541,0x516432].map(color)
 lod.position.set(pivot.x-23,2.4,pivot.z+272)
 lod.name='モナコ館・案内板奥の曲がる木'
 for(let l=0;l<3;l++){
  const mesh=builder(12,'モナコ館・黒い上屋の横の幹と枝',[[10646,17709],[4032,7140],[1302,2646]][l])
  function rod(a,b,w,t,n){
   const axis=b.clone().sub(a).normalize(),side=vec(axis.y,-axis.x,0).normalize()
   const other=axis.clone().cross(side)
   let k
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const turn=i*2*Math.PI/n,r=j?t:w
    const v=(j?b:a).clone().addScaledVector(side,r*Math.cos(turn)).addScaledVector(other,r*Math.sin(turn))
    const m=mesh.mark(v,wood,.74+.17*Math.sin(5*turn)+.027*v.y)
    if(!i&&!j)k=m
   }
   for(let i=0;i<n;i++)mesh.quad(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i)
  }
  function spray(a,b,id){
   rod(a,b,.009,.003,3)
   const steps=[22,13,7][l]
   for(let i=0;i<steps;i++){
    const phase=i*2.39996+id*1.74,c=Math.cos(phase),s=Math.sin(phase)
    const p=a.clone().lerp(b,.07+.93*i/(steps-1))
    const span=(.072+.024*Math.sin(7*phase))*(1+.23*l),h=.013+.056*Math.cos(phase*3)
    const w=(.019+.005*Math.cos(phase*5))*(1+.71*l)
    const col=leaf[(id*5+i)%4],v=.55+.1*p.y+.064*c
    const k=mesh.mark(p,col,v*.83),x=p.x+.48*c*span,z=p.z+.48*s*span
    mesh.mark(vec(x-w*s,p.y+h*.6+.016,z+w*c),col,v)
    mesh.mark(vec(p.x+c*span,p.y+h,p.z+s*span),col,v*1.09)
    mesh.mark(vec(x+w*s,p.y+h*.6+.011,z-w*c),col,v*.96)
    mesh.quad(k,k+1,k+2,k+3)
   }
  }
  const sides=[9,6,4][l]
  let previous
  for(const [x,y,z,r]of trunk){
   let base
   for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides
    const v=vec(x+r*Math.cos(a),y,z+r*Math.sin(a))
    const k=mesh.mark(v,wood,.72+.178*Math.cos(3*a)+.035*y)
    if(!i)base=k
   }
   if(previous!==undefined)for(let i=0;i<sides;i++){
    const j=(i+1)%sides
    mesh.quad(previous+i,base+i,base+j,previous+j)
   }
   previous=base
  }
  for(let i=1;i<sides-1;i++)mesh.face(previous,previous+i,previous+i+1)
  for(const [i,[x,y,z]]of [
   [31.808,2.55,-245.403],[32.513,2.7,-244.708],[33.511,2.85,-244.914],
   [33.508,3.45,-245.414],[32.905,3.45,-245.91],[32.01,3.6,-245.204],
   [32.313,3.75,-244.706],[32.813,4.2,-244.609],[33.511,4.2,-244.914],
   [32.208,3.9,-245.406],[33.013,4.2,-244.711]
  ].entries()){
   const a=vec(...trunk[i===0?8:i<3?10:11]),b=vec(x,y,z)
   const bend=a.clone().lerp(b,.62)
   bend.y-=.051+.079*Math.sin(i*2.4)
   rod(a,bend,.023,.016,l?3:5)
   rod(bend,b,.016,.007,l?3:4)
   const count=[10,6,3][l]
   for(let j=0;j<count;j++){
    const base=bend.clone().lerp(b,.14+.86*j/(count-1))
    const theta=j*2.4+1.31*i
    const r=(.2+.119*Math.cos(3*theta))*(l===2?1.13:1)
    const tip=vec(base.x+r*Math.cos(theta),base.y+.115+.092*Math.sin(theta*7),base.z+r*Math.sin(theta))
    spray(base,tip,i*11+j)
   }
  }
  const m=mesh.finish()
  if(!l)m.parent.add(lod)
  m.position.sub(lod.position)
  lod.addLevel(m,[0,10,24][l],.09)
  m.visible=!l
 }
}


// G-3075。会期の南端、葉が疎らな時の姿。黒い輪と赤い案内は樹冠に含めない。
// 幹はcm、枝は5cm、半径はmm。枝は点群の連続と写真からの近似で葉序は未確定。
function southernCrown(builder,vec,color){
 const stems=[[9,-2,-2,129],[18,30,-3,75],[17,90,-3,72],[16,150,-3,68],[16,165,-5,67],[17,180,-4,66],[17,210,-2,64],[17,225,-6,63],[17,255,-6,60],[22,270,-7,59],[21,285,-11,57],[20,300,-11,56],[19,330,-9,53],[25,375,-8,48],[26,405,-10,45],[28,420,-7,44],[26,435,-3,42],[27,450,-10,40],[21,480,-5,37],[19,510,-6,34],[6,540,10,30],[2,570,20,27],[6,600,28,23],[-2,660,11,15],[0,690,7,11],[-4,720,11,7]]
 const twigs=atob('BQBdMlEJGgBkNFIJGwBrOVQEBwBEL0gZHQBDOVgZHgBHPF4UHwBJPmAPIABWRmwMIQBbRXAEHwBHQmYMIwBJRXIECAA/NkQmJQAzO04UJgAqP1kMJwApQmYEJwAhRWIEJgAxPE4PKgApPE0JKwAhPEYECQA2PzUULQApRjQMBABBITgZLwA9LSoZMAA5OB0UMQA7PREJMgA+PwoEBABOJCQJNABaMxoECQBeNzYJNgBmPzAECgBWRT8hOABhTEQMOQB1Y0wECABKPUglOwBOSFAZPABQSlMUPQBTTFcMPgBhXWQEIQBdTnIEIwA/UXIEJQA9PEklQgA4QUsiQwA1SE4hRAAxTVMURQAsU1QJRgAmVVcJRwAZY2AEKgAqQVEMSQAeSVQJSgATV1gELgAmSDUMTAAVWjIEMQA0QhkSTgA1RRYPTwAzSBQMUAAqVAgEUAAwYwoECgBIPywSUwBJQCQMVABLSRcMVQBSVAwEOABeTj0dVwBgUTwbWABjVDwUWQBtYDcMWgBxYzQEEABMXkIeXABPYEMPXQBYbEoMXgBrflYEPQBTT1kPYABTWGEMYQBTaXIEOwBLP0wZYwBKR1MWZABEU1wUZQBCXWMSZgA5aW4ERAAmW1EMaAAbbFgEaAAdbE4EDwA8XjMSawA3bScPbAAyciIMbQAoex4EbQAuexYEDABITDEZcABJSy4WcQBJUSgScgBOWh4PcwBSbwoEWgB1aTYEXgBnhFgEXABTb0oWdwBScksPeABTdU4MeQBPkFgEFAA3d0cJewAnhEwEbAA1eyIJfQAwhCAEDgBLYDIdfwBScCcWgABSfSAMgQBWihwEEwBMbTkSgwBPbzYPhABbezEJhQBghCwEFgA/e0QPhwA5kDoEEAA3Wz4MiQArZj0MigAlaTgEEQBAXkQZjABDdVwELQAyQy8PjgAvTCcMjwAmWiIEWABhXDMMkQBiXSQEjAA9YEYWkwA7Y0gSlAAxcVUMlQAte2AEFQBCeEYSlwBHhEYMmABNkEIEkQBiayoJmgBociYEEwBGajUMnABHeCsMnQBEhyoEUwBLQSgMnwBRQyMJoABcSyIElAA4ZkgMogAzb0kJowArgTgEfwBKYTAPpQBGaScMpgBEcB8MpwBEbxwEQwAtRksJqQAfTkQEFQA9hFQEMAA7NyMMrAA+WhYEcwBRXRwMrgBgaRgERQAtWl4PsAAtXWIMsQArYGgEPABNVFYMswBNYFYEdwBVcksPtQBee0oJtgBlhEYEWQBkVzoMuABrdTYEHgA7RWYMugA3RWoEhABQezMMvABVijYEigAfdT4EEwBAbzcWvwBAcjYSwAA7fTQPwQA8gTIMwgA2iiwEEABNY0cMxABOak0MxQBLgV4EDQA9TzUSxwA6UTIPyAA1UzQMgABMexYEWABlWkQJywBhYEwExQBXclwEgABWdCEMzgBgex4EhwA9fkQM0AA7kEgESQAnR1UJ0gAkSVoJ0wAhVGYEeQBUe1cJ1QBZgV4EOQBfUVAEDQA9V1IEyAAwYx4EswBJaWQEawAxZC0J2wAqbCwEXABUYUEJ3QBdbDwEYwBSQFkJ3wBhSGQEXQBVaUEJ4QBcb0IJ4gBfeD4EVwBpXUQJ5ABpaUoEgwBPe0AEIABORmcJ5wBRVG4EZgBHY24EnwBOQyMJ6gBaURgElQAnclQEZgA/Y2QM7QA5b2IEVQBEVA4ERAAzTk4S8AAuWUsP8QAxXUwEQgA7RFYM8wA3SFwETgAwRxkJ9QAqSBwEogAjdUoEvwA/cjQM+AA8dDMJ+QAzdTQEcgBEWh8J+wA8YxwEcQBRTycM/QBWTyYJ/gBaVCgEDQBSUjsMAAFVVDwE7QA/cmwEwABJhDYErAA5QiEJBAEyVBwElwBDe0gMBgFFkEwE8AAzYFYETwA8Sw4ECgBAPUUMCgE7R04MCwE2UlgMDAE3VFwEuABqZiwEPgBYTFgJDwFjWloEtQBXgUYE8wA+RlsJEgFBS2AEkwA8ak8JFAE5e1gEAAFXVzcJFgFWYC4EWQBnXT8JGAFnbEAEvABQhyoERQArUWYEnQBGhyAEyQArVzwEwgA6ky4EmABOj0sJHwFRkEwEZQBAVWIJIQE9Wm4EwQAxjTQEsQAvaWgEEQBYbTUJJQFnfjYEpwBCeBoEjwAsXRYEZABKSV0JKQFJTmQEgQBOhxgEsAAqX18JLAEnY1wEYABYVmUJLgFbV2wEeABNe0oETAAlTjwEkwA2aEMJMgErcjgE/QBaWiAEyQAmYzAEDAE3XV4EtQBdhFYEBgFGgE0JOAFJgVIEYQBZbGgE+AA8figE8QApXUYEugA5TmwEgABeeCgEzgBYexYExwA8Uy8JQAE7VSUJQQE6WiIEpQBMbBoEEwA5bzwEjgAgUSoE0AAzikAEcABGVy4EDQBHTkMJSAFIUUkJSQFLVEoErgBcaRAE8QAoXkoJTAEjZkYE'),ends=atob('IgA8UDwkADxQMiQACkEyKAAyIzwpAB5QMikAKCMyLAAyIygzADxBKDMAHjIoNQBGUCg1AB5BMjoAKEEyPwAoQTxAAB5QHkEAKEEyQQAeIzJIAEZQPEgAKCM8SwBGQTJNADxBKFEAMlAyUgA8QUZWAChQRlYAFDIoWwA8QTJbAB5BHl8AMkE8XwAyQQpiAChBMmIARkEeZwAyQTxnADJBHmkAPEE8agBGUChqAB4yPG4AKEEybwAyUDJvADIjKHQAMlAydQAUUDJ6ADJBKHwAPEEyfgA8Mh6CABQyKIYAMhQUiAAoQSiIAEZBUIsAMlAyiwA8MgqNADxQPI0AFEEekAAyQR6QAB4jKJIAMkEekgAUIyiWADJBKJYAHjIymQAeUDyZACgyHpsAMkE8mwAUQR6eAApBMp4APDIKoQAyUEahADIyHqQAMlAopABQMiioAChQKKgARjIoqgAoQSiqAB4yRqsAMkE8qwAeQR6tADJBKK0APEFGrwAyQRSvADIyRrIAKEEysgBGQTK0AChQRrcARjJGuQAyQSi5AB4yMrsAKFA8vgAyQSi+AEZBUMMAHlA8wwA8QR7GADxBMsYAHiM8ygAoQTLKAEZBPMwACkEyzABGMjzNADJQMs0AHjI8zwA8QTzPAChBKNEAPEEe0QAeMjLWAEZBKNcAMkFa1wAyQSjYADJBPNgACjIy2QAoQTLZAFBBMtoAMkE82gAoQR7cADxQMtwAHjJG3gAyQSjeAEZBRuAAHlA84AAyIzzjAChBMuMAUEEo5QAoQRTlAEYyPOYAKFBG5gBQMkboAEZQHukAPFAy6QBQIyjrADJQKOsAMkFa7AAeQRTsADJBPO4AKEEy7gAyMh7vADxBKO8AFDIe8gA8QTLyAB5BMvQAKFAo9ABGQUb2AChQPPYAKCMy9wAyUB73ACgyRvoAKEE8+gA8I1D8AB5QPP8APFA8/wAeQR4BAUZBKAIBHjIyAwE8QTIDAR5BRgUBKFAoBQEyQVoHATxQHgcBHjI8CAEyQTwIAR4yMgkBPFAoCQE8IxQNATJQUA0BRjIyDgE8QSgOAR5QRhABKEFQEAEyMhQRAQoyKBEBUDJQEwE8UDwTAVAyHhUBMlA8FQEUMjwXATJQKBcBRjIyGQEoQTIZAVBBHhoBKEEyGgEoIxQbATxBMhsBCiMyHAEyQTwcAVAyHh0BHlAoHQEyQVoeAQoyMiABUDJQIgEeUCgiAVAyMiMBMkE8IwEyQR4kAShBMiQBWjIyJgEyQSgnARQyPCcBWjIoKAEyQSgoAUYyMioBPFBGKgEeQSgrATJBPC0BKEEyLQEoIxQvATxBMi8BHkEyMAEeUDwwATwyCjEBMkE8MQEeMjIzAShBKDMBFCM8NAFGUB40AUYyRjUBKEEyNQFGQR42ATJQPDYBWjI8NwE8QTI3ATIyRjkBMkE8OQFQI0Y6ARRBPDoBMiNQOwEyQSg7ATJBRjwBHlAoPAE8Mh49ATxQRj0BKCNGPgFGUDI+AR5BPD8BPEEyQgE8UB5CAR4yPEMBMkEKQwE8UDxEAShBMkQBHhRGRQEeQTxFATxQHkYBMkE8RgE8QRRHATJBKEcBPEFQSwE8QTJLATIyHk0BKFAyTQEyMgo=')
 const V=[],radius=[],parent=[]
 for(const [x,y,z,r]of stems){
  parent.push(V.length-1)
  V.push(vec(31+x*.01,y*.01,-242+z*.01))
  radius.push(r*.001)
 }
 const t=i=>twigs.charCodeAt(i),e=i=>ends.charCodeAt(i)
 for(let i=0;i<twigs.length;i+=6){
  parent.push(t(i)+256*t(i+1))
  V.push(vec(31+.05*(t(i+2)-64),.05*t(i+3),-242+.05*(t(i+4)-64)))
  radius.push(t(i+5)*.001)
 }
 const lod=new T.LOD(),bark=color(0x706051),leaves=[0xbd9359,0xaa8653,0x856f44,0xa7955f].map(color)
 lod.name='モナコ館・南端の木'
 lod.position.set(8.16,3.4,29.96)
 for(let l=0;l<3;l++){
  const mesh=builder(12,'モナコ館・南端の実測樹形',[[9968,21840],[5446,13914],[2242,5826]][l])
  function rod(a,b,w,r,n){
   const axis=b.clone().sub(a).normalize()
   const side=(Math.abs(axis.z)>.92?vec(0,axis.z,-axis.y):vec(axis.y,-axis.x,0)).normalize()
   const normal=axis.clone().cross(side)
   if(l===2&&r<.011){
    const k=mesh.mark(b,bark,.87)
    for(let i=0;i<3;i++){
     const theta=i*Math.PI*2/3
     mesh.mark(a.clone().addScaledVector(side,w*Math.cos(theta)).addScaledVector(normal,w*Math.sin(theta)),bark,.78+.05*i)
    }
    mesh.face(k+1,k+2,k)
    mesh.face(k+2,k+3,k)
    mesh.face(k+3,k+1,k)
    return
   }
   let start
   for(let k=0;k<2;k++)for(let i=0;i<n;i++){
    const theta=2*Math.PI*i/n,R=(k?r:w)
    const v=(k?b:a).clone().addScaledVector(side,R*Math.cos(theta)).addScaledVector(normal,R*Math.sin(theta))
    const m=mesh.mark(v,bark,.78+.033*v.y+.11*Math.cos(3*theta+.12*v.y))
    if(!i&&!k)start=m
   }
   for(let i=0;i<n;i++){
    const j=(i+1)%n
    mesh.quad(start+i,start+j,start+n+j,start+n+i)
   }
  }
  // 主幹各段は同じ輪郭を共有。枝の付け根は必ず1つ前の節または主幹上。
  const n=[10,7,5][l]
  for(let i=0;i<stems.length;i++){
   const a=V[i]
   for(let j=0;j<n;j++){
    const angle=j*Math.PI*2/n
    const v=vec(a.x+radius[i]*Math.cos(angle),a.y,a.z+radius[i]*Math.sin(angle))
    mesh.mark(v,bark,.72+.026*v.y+.148*Math.cos(4*angle+v.y*.51))
   }
   if(i>0)for(let j=0;j<n;j++){
    const k=(i-1)*n,u=(j+1)%n
    mesh.quad(k+j,k+n+j,k+n+u,k+u)
   }
  }
  const limit=V.length
  for(let i=stems.length;i<limit;i++){
   const p=parent[i],r=radius[i],w=Math.min(radius[p],r*1.44+.002)
   rod(V[p],V[i],w*(1+.13*l),r*(1+.24*l),l===0&&w>.014?5:3)
  }
  for(let i=0;i<ends.length;i+=5){
   const k=e(i)+e(i+1)*256
   if(k>=limit||(l===2&&i>0&&k===e(i-5)+e(i-4)*256))continue
   const a=V[k],b=vec(a.x+.01*(e(i+2)-50),a.y+.01*(e(i+3)-50),a.z+.01*(e(i+4)-50))
   if(l!==2)rod(a,b,.003,.0015,3)
   const count=l===0?6:l===1?2:1
   for(let j=0;j<count;j++){
    const s=i*2.421+j*2.399,u=Math.cos(s),v=Math.sin(s)
    const base=l===2?a:a.clone().lerp(b,1-j*.92/count)
    const span=(.057+.016*Math.sin(7*s))*(1+.34*l)
    const w=span*(.22+.08*l),h=.037*Math.sin(2.3*s)
    const col=leaves[(i+j)%4],tone=.77+.017*a.y+.068*v
    const x=base.x+u*span*.54,z=base.z+v*span*.54
    const m=mesh.mark(base,col,tone*.75)
    mesh.mark(vec(x-v*w,base.y+.013+.54*h,z+u*w),col,tone)
    mesh.mark(vec(base.x+u*span,base.y+h,base.z+v*span),col,tone*1.06)
    mesh.mark(vec(x+v*w,base.y+.008+.54*h,z-u*w),col,tone*.91)
    mesh.quad(m,m+1,m+2,m+3)
   }
  }
  const m=mesh.finish()
  if(!l)m.parent.add(lod)
  m.position.sub(lod.position)
  lod.addLevel(m,[0,10,27][l],.1)
  m.visible=!l
 }
}


function saplingBed(cells,key){
 const t=cells.get(key(3,-30))
 if(!t?.interior||t.shadowOnly||t.local||t.school||t.monaco)return
 // 元の草の採否は実装前の位置の入力から保ち、接触影だけを新しい幹に合わせる。
 const same=(t.vergePlacement||t.contact).slice()
 for(const [i,v]of [[194,8],[195,56],[234,11],[235,81],[236,220],[237,228],[238,89],[277,125],[278,49],[279,7],[317,26],[318,10],[319,2],[358,1],[398,0],[399,0],[438,0],[478,0],[479,0],[518,0],[519,0],[558,0]])same[i]=v
 const base={...t,vergePlacement:same}
 // 道路側の舗装と次の40点区画は触らない。案内の足元、幹、草の接する縁の範囲。
 for(const [v,a,b]of [[5,155,157],[6,156,159],[7,157,159],[8,157,159],[9,157,159],[10,158,159],[11,158,159],[12,158,159]]){
  for(let u=a;u<=b;u++){
   const i=40*v+u-120
   if(!t.data[i*4]&&t.interior[i]!==2)t.data[i*4]=u===a?152:184
  }
 }
 t.monaco=(fn,ground,low)=>{
  const stock=fn(base,ground),extra=[]
  for(const [x,z,r,h,a,t]of [
   [31.516,-238.945,.169,.194,1.43,2],[31.721,-238.851,.167,.202,3.81,2],
   [31.583,-238.684,.143,.286,4.03,1],[31.74,-238.515,.204,.228,4.86,1],
   [31.673,-238.247,.188,.167,2.73,2],[31.845,-238.178,.171,.195,1.64,1],
   [31.626,-237.934,.129,.141,5.13,2],[31.847,-237.679,.16,.139,3.09,2]
  ]){
   if((t===2)!==low)continue
   extra.push(x,ground(x,z)-.009,z,r,h+.009,a,.954,1.02,t)
  }
  const joined=new Float32Array(stock.length+extra.length)
  joined.set(stock);joined.set(extra,stock.length)
  return joined
 }
}

// 案内板の横の小木。側方の反射帯と64・72の投影から分岐先端を近似。
function entranceSapling(builder,vec,color){
 const lod=new T.LOD(),wood=color(0x706049),leaf=[0x647338,0x465625,0x5d672f,0x81854b].map(color)
 lod.name='モナコ館・南の案内脇の小木'
 lod.position.set(8.748,1.33,34.191)
 const stem=[vec(31.748,-.019,-237.809),vec(31.734,.59,-237.802),vec(31.759,1.17,-237.80),
  vec(31.762,1.49,-237.807),vec(31.789,1.79,-237.837),vec(31.777,2.06,-237.82)]
 for(let level=0;level<3;level++){
  const mesh=builder(12,'モナコ館・南端の小木の枝',[[5432,9384],[1850,3534],[736,1632]][level])
  function rod(a,b,s,t,n){
   const axis=b.clone().sub(a).normalize()
   const side=(Math.abs(axis.z)>.94?vec(0,axis.z,-axis.y):vec(axis.y,-axis.x,0)).normalize()
   const normal=axis.clone().cross(side)
   let first
   for(let e=0;e<2;e++)for(let i=0;i<n;i++){
    const u=2*Math.PI*i/n,r=e?t:s
    const v=(e?b:a).clone().addScaledVector(side,r*Math.cos(u)).addScaledVector(normal,r*Math.sin(u))
    const k=mesh.mark(v,wood,.76+.08*v.y+.15*Math.cos(2*u))
    if(!i&&!e)first=k
   }
   for(let i=0;i<n;i++){
    const k=(i+1)%n
    mesh.quad(first+i,first+k,first+n+k,first+n+i)
   }
  }
  const rad=[.066,.043,.036,.028,.017,.009]
  for(let i=1;i<stem.length;i++)rod(stem[i-1],stem[i],rad[i-1],rad[i],[8,5,4][level])
  for(const [i,[s,x,y,z]]of [
   [3,32.354,1.8,-237.907],[3,31.959,2.1,-237.504],[4,31.659,2.1,-237.6],
   [3,31.458,1.95,-238.499],[3,31.645,2.24,-238.8],[4,31.752,2.69,-238.807],
   [4,31.902,2.55,-238.61],[4,32.355,2.1,-238.404],[4,32.252,2.4,-238.209],
   [5,31.85,2.4,-237.807],[5,31.55,2.4,-238.503],[3,32.449,1.95,-238.407]
  ].entries()){
   const a=stem[s],b=vec(x,y,z),c=a.clone().lerp(b,.51)
   c.y+=.073
   rod(a,c,.015,.009,4);rod(c,b,.009,.003,3)
   const n=[8,4,2][level]
   for(let j=0;j<n;j++){
    const angle=i*1.08+j*2.4
    const v=c.clone().lerp(b,.12+.88*j/(n-1)),r=.103+.049*Math.cos(angle*3)
    const tip=vec(v.x+Math.cos(angle)*r,v.y+.05+.062*Math.sin(7*angle),v.z+Math.sin(angle)*r)
    rod(v,tip,.0035,.0018,3)
    const count=[12,7,4][level]
    for(let p=0;p<count;p++){
     const f=p*2.4+angle,u=Math.cos(f),w=Math.sin(f)
     const base=v.clone().lerp(tip,.12+.88*p/(count-1))
     const col=leaf[(i*3+j+p)%4]
     const d=(.059+.018*Math.cos(2*f))*(1+.32*level),h=.044*Math.cos(f*3),g=.29*d*(1+.28*level)
     const xx=base.x+d*.46*u,zz=base.z+d*.46*w,y0=base.y+.6*h
     const k=mesh.mark(base,col,.67)
     mesh.mark(vec(xx-g*w,y0+.013,zz+g*u),col,.96+.13*w)
     mesh.mark(vec(base.x+d*u,base.y+h,base.z+d*w),col,1+.1*u)
     mesh.mark(vec(xx+g*w,y0+.009,zz-g*u),col,.98+.09*w)
     mesh.quad(k,k+1,k+2,k+3)
    }
   }
  }
  const model=mesh.finish()
  if(!level)model.parent.add(lod)
  model.position.sub(lod.position)
  lod.addLevel(model,[0,7,18][level],.11)
  model.visible=!level
 }
}

function windowGrowth(builder,vec,color){
 const lod=new T.LOD()
 lod.name='モナコ館・円窓脇の低木'
 lod.position.set(8.98,.525,19.15)
 const bark=color(0x625037),tones=[0x425822,0x677b31,0x879044,0x536e29].map(color)
 for(let l=0;l<3;l++){
  const part=builder(12,'モナコ館・円窓の枝先',[[3186,7776],[1122,1926],[408,774]][l])
  function twig(p,q,r){
   let base
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,d=r*(j?.47:1),v=j?q:p
    const k=part.mark(vec(v.x+d*Math.cos(a),v.y,v.z+d*Math.sin(a)),bark,.62+.3*v.y)
    if(!i&&!j)base=k
   }
   for(let i=0;i<3;i++)part.quad(base+i,base+(i+1)%3,base+3+(i+1)%3,base+3+i)
  }
  function spray(p,q,id){
   twig(p,q,l===2?.005:.0038)
   const n=[18,10,5][l]
   for(let i=0;i<n;i++){
    const t=.14+.86*i/(n-1),a=id*1.329+i*2.4
    const o=p.clone().lerp(q,t),c=Math.cos(a),s=Math.sin(a)
    const h=(.048+.019*Math.sin(3*a))*(1+.21*l),r=(.036+.021*Math.cos(7*a))*(1+.19*l)
    const u=(.012+.004*Math.sin(2*a))*(1+.58*l)
    const mid=vec(o.x+c*r*.54,o.y+h*.63,o.z+s*r*.54)
    const dye=tones[(id+i)%4],k=.55+.39*o.y+.1*Math.cos(a)
    const base=part.mark(o,dye,k*.74)
    const left=part.mark(vec(mid.x-s*u,mid.y-.007,mid.z+c*u),dye,k)
    const tip=part.mark(vec(o.x+c*r,o.y+h,o.z+s*r),dye,k*1.11)
    const right=part.mark(vec(mid.x+s*u,mid.y-.005,mid.z-c*u),dye,k*.91)
    if(l)part.quad(base,left,tip,right)
    else{
     const ridge=part.mark(mid,dye,k*1.05)
     part.face(base,left,ridge);part.face(left,tip,ridge)
     part.face(tip,right,ridge);part.face(right,base,ridge)
    }
   }
  }
  for(const [i,[x,z,u,v,h]]of [
   [31.965,-252.917,31.968,-253.001,.982],
   [31.978,-252.809,32.058,-252.716,.967],
   [31.91,-252.818,31.78,-252.853,.853]
  ].entries()){
   const a=vec(x,-.009,z),b=vec(u,h,v)
   twig(a,b,.011)
   spray(a.clone().lerp(b,.69),b,i)
   for(let j=0;j<[10,7,4][l];j++){
    const t=(j+.56)/[10,7,4][l],theta=2.4*j+i*1.92
    const p=a.clone().lerp(b,.093+.56*t),r=.109+.046*Math.sin(theta*7)
    const q=a.clone().lerp(b,.45+.49*t)
    q.x+=r*Math.cos(theta)
    q.z+=r*Math.sin(theta)
    spray(p,q,3+11*i+j)
   }
  }
  const m=part.finish()
  if(!l)m.parent.add(lod)
  m.position.sub(lod.position)
  lod.addLevel(m,[0,4.3,10.4][l],.12)
  m.visible=!l
 }
 lod.addLevel(new T.Group(),26,.1)
}

function stoneLod(builder,vec,color){
 const lod=new T.LOD()
 lod.name='モナコ館・石際の放射葉'
 lod.position.set(-.09,1.28,18.86)
 for(let i=0;i<3;i++){
  const part=builder(12,'モナコ館・石際の一株',[[880,4680],[640,3249],[480,2295]][i])
  stonePlant(part,vec,color,i)
  const m=stoneSurface(part.finish())
  if(!i)m.parent.add(lod)
  m.position.sub(lod.position)
  lod.addLevel(m,[0,13,36][i],.09)
  m.visible=i===0
 }
}

export function sizeMonaco(trees){
 // 東の独立した植栽帯。樹冠の二つの山から地上まで連続する幹は一つ。
 const east=trees[3148],offshoot=trees[3149]
 if(east?.[0]===49.559&&east[1]===-262.433&&offshoot?.[0]===50.364&&offshoot[1]===-261.637){
  east.splice(0,14,49.757,-262.01,4.5,0.089,0.05,0.061,0.762,0.851,0.79,0.745,0.747,0.787,0.791,0.757)
  // 旧枝の乱数消費は残し、単独の幹と接触判定は重ねない。
  offshoot.hallFork=true
 }
 // G-3224は旧位置が赤い板。隣で鉛直の幹が1.5mまで続く小木へ合わせる。
 const slim=trees[3224]
 if(slim?.[0]===31.307&&slim[1]===-239.024){
  slim.splice(0,14,31.748,-237.809,2.70,.04,-.81,.079,.61,.365,.32,.22,.31,.76,1.12,1.07)
  slim.parkFork=true
 }
 const mainTree=trees[3075]
 if(mainTree?.[0]===31.088&&mainTree[1]===-242.019)mainTree.parkFork=true
 // 旧候補G-3065、3067。反射の続く幹と、奥の樹冠から離れた低い樹形。
 const bent=trees[3065]
 if(bent?.[0]===31.867&&bent[1]===-245.524){
  bent.splice(0,6,32.306,-245.148,4.35,.51,.08,.151)
  bent.parkFork=true
 }
 const lower=trees[3067]
 if(lower?.[0]===29.67&&lower[1]===-245.011){
  lower.splice(0,14,30.217,-245.404,2.7,.253,-.117,.097,.588,.611,.679,1.066,1.107,.957,.909,.753)
 }
 // 下部60〜90cmの反射重心に合わせ、連続した樹冠を既存の2群で分担。上の赤い環の柱は樹高に入れない。
 for(const [id,x,z,u,v,h,dx,dz,...extent]of [
  [3069,18.176,-243.94,18.257,-243.996,4.24,-0.436,-0.097,0.841,1.22,1.29,1.01,0.838,0.803,1.329,1.273],
  [3070,19.178,-243.746,19.038,-243.702,4.2,-0.09,-0.025,0.385,0.66,0.93,0.999,0.229,0.249,1.2,0.841]
 ]){
  const t=trees[id]
  if(t?.[0]===x&&t[1]===z)t.splice(0,14,u,v,h,dx,dz,t[5],...extent)
 }
 // C10のガラス窓脇。幹の上の空隙で軒を分ける。06OC95880D、協会記事の夜景。
 const tree=trees[3052]
 if(tree?.[0]===31.224&&tree[1]===-252.52&&tree[2]===4.8){
  tree[2]=3.3
  // 下枝が窓前の幹を覆わない既存の高い分岐を使い、1m断面と樹冠を近似。
  tree.hallCrown=[0,6.108652]
  tree.splice(6,8,1.338,0.999,0.979,1.155,1.362,1.208,1.045,1.298)
 }
 for(const [id,x,z,h,dx,dz,d,...radius] of small){
  const s=trees[id]
  if(s?.[0]===x&&s[1]===z)s.splice(2,12,h,dx,dz,d,...radius)
 }
}
function restore(planting,x,z){
 let q=0
 for(const [u,v,d]of planting){
  const l=(x-u)**2+(z-v)**2
  if(l<.8)q=Math.max(q,Math.round(255*Math.exp(-l/(.047+.78*d*d))))
 }
 return q
}
function supplement(base,patch,fn,ground,low){
 const prev=fn(base,ground),rows=[]
 for(let j=0;j<prev.length;j+=9){
  const x=prev[j],z=prev[j+2]
  if(site(x,z)&&inside(x,z))continue
  for(let i=0;i<9;i++)rows.push(prev[j+i])
 }
 for(let j=0;j<patch.length;j+=4){
  const x=patch[j],z=patch[j+1],dense=patch[j+2],clear=patch[j+3]
  if(!dense||clear<.068)continue
  let state=Math.floor(x*5+.5)*173753+Math.floor(z*5+.5)*1907
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const shrub=!low&&dense>.515
  if(rand()>(low?.66:shrub?.463:.36))continue
  const width=Math.min(clear*.87,low?.093+.055*rand():shrub?.373+.162*rand():.164+.105*rand())
  const height=Math.min(dense*(.84+.16*rand()),width*(low?1.36:shrub?4.62:2.03))
  const hue=.86+.28*rand()
  rows.push(x,ground(x,z)-.01,z,width,height+.01,rand()*Math.PI*2,.76+.29*rand(),hue,low?2:+shrub)
 }
 return new Float32Array(rows)
}
export function monacoSoil(cells,key){
 northLawn(cells,key)
 eastBase(cells,key)
 westGrasses(cells,key)
 saplingBed(cells,key)
 underBranches(cells,key)
 const soil=cells.get(key(2,-31))
 if(soil?.interior&&!soil.shadowOnly&&!soil.monaco){
  for(let v=0;v<10;v++)for(let u=0;u<7;u++){
   const k=10+u+40*(16+v),h=southElev[v][u]
   if(h<0||soil.data[4*k]||soil.interior[k]===2)continue
   soil.data[4*k]=h>0?192:136
   soil.data[4*k+2]=h
  }
  // 縁と幹の間の複数の高さで反射が続く箇所。既存の草とは別に乱数を消費。
  const base={...soil},part=[]
  for(const [u,v,h,r]of [[17,2,68,16],[35,4,68,18],[55,2,38,16],[-1,19,68,13],[17,21,56,28],[35,21,56,28],[55,22,26,28],[55,42,23,28],[79,42,68,24],[93,42,68,17],[57,63,37,17],[79,65,52,28],[93,61,68,28],[58,80,52,13],[76,81,52,21],[-1,123,68,13],[37,128,23,28],[57,124,23,28],[37,143,23,28],[55,142,40,28],[97,141,68,13],[21,166,40,28],[34,159,38,27]]){
   const k=10+Math.round(u/20)+40*(16+Math.round(v/20))
   if(soil.interior[k]!==2&&!soil.data[4*k+1])part.push(18+u*.01,-244.8+v*.01,h*.01,r*.01)
  }
  soil.monaco=(fn,ground,low)=>supplement(base,part,fn,ground,low)
 }
 // 同じ窓脇に続く植え込み。通路側の舗装と柱状の点は外す。
 // X,Zは20cm単位。以降はXに沿って被覆、草丈、使える幅の順。旧株の抽選を変えない。
 const windowCell=cells.get(key(3,-32))
 if(windowCell?.interior&&!windowCell.monaco&&!windowCell.local&&!windowCell.school){
  const t=windowCell,extra=[]
  for(const [v,start,...line] of [
   [-1267,157,208,45,27,208,30,22],
   [-1266,157,208,30,30,208,30,25],
   [-1265,151,208,60,30,208,45,30,204,15,30,128,0,30,136,0,30,156,0,30,156,0,30,172,0,15],
   [-1264,151,184,30,30,208,45,30,208,45,30,200,15,30,160,0,22,200,0,14,208,0,19,184,0,14],
   [-1263,154,208,15,29,208,0,10,208,0,0,208,0,5,160,0,21],
   [-1262,154,184,15,16,204,0,11,208,0,0]
  ]){
   for(let i=0;i<line.length;i+=3){
    const u=start+i/3,k=u-120+40*(v+1280)
    if(t.data[4*k]||t.interior[k]===2)continue
    t.data[4*k]=line[i]
    if(line[i+1])extra.push(u/5,v/5,line[i+1]/100,line[i+2]/100)
   }
  }
  const base={...t}
  t.monaco=(fn,ground,low)=>supplement(base,extra,fn,ground,low)
 }
 // G-3052と円窓の間。06OC95880Dと東からの夜景で見える縦長の低木と地被。
 // 区画をまたぐ下層だけを描画近似。葉束は実株数ではない。灯具の手前で止める。
 for(const ix of [3,4]){
  const t=cells.get(key(ix,-32))
  if(!t?.interior||t.local||t.school||t.shadowOnly)continue
  const base={...t},extra=[]
  for(const [u,v,density,x,z,w,h,a,tone,hue]of [
   [159,-1266,148,31.813,-253.157,.133,.139,2.67,.85,1.1],
   [159,-1265,180,31.773,-252.98,.176,.169,2.7,.88,1.09],
   [159,-1264,208],
   [159,-1263,204,31.79,-252.63,.185,.19,4.78,.89,1.02],
   [159,-1262,188,31.876,-252.474,.119,.118,3.89,.84,1.04],
   [160,-1266,124,32.01,-253.16,.113,.133,2.13,.82,1.06],
   [160,-1265,216],
   [160,-1264,216],
   [160,-1263,204,32.008,-252.607,.164,.203,4.19,.85,1.08],
   [160,-1262,200,32.027,-252.462,.131,.124,5.05,.83,1.11],
   [161,-1265,160,32.181,-252.968,.171,.137,3.22,.86,1.02],
   [161,-1264,188],
   [161,-1263,200,32.191,-252.667,.203,.169,5.37,.93,1.01],
   [161,-1262,168,32.16,-252.476,.117,.139,3.45,.9,1.04],
   [162,-1265,124,32.37,-252.955,.14,.096,2.11,.88,1.12],
   [162,-1264,172,32.389,-252.773,.151,.155,3.68,.91,1.1],
   [162,-1263,204,32.35,-252.631,.128,.144,4.84,.87,1.07],
   [163,-1265,156,32.55,-252.989,.168,.126,3.28,.87,1.07],
   [163,-1264,160,32.542,-252.811,.19,.171,4.46,.84,1.03],
   [163,-1263,176,32.535,-252.656,.152,.131,3.19,.87,1.08]
  ]){
   if(Math.floor(u/40)!==ix)continue
   const k=u-ix*40+40*(v+1280)
   if(t.data[k*4]||t.interior[k]===2)continue
   t.data[k*4]=density
   if(h)extra.push([x,z,w,h,a,tone,hue])
  }
  if(extra.length)t.monaco=(fn,ground,low)=>{
   const prev=fn(base,ground),rows=[]
   if(!low)return prev
   for(const [x,z,w,h,a,tone,hue]of extra)rows.push(x,ground(x,z)-.009,z,w,h+.009,a,tone,hue,2)
   const result=new Float32Array(prev.length+rows.length)
   result.set(prev)
   result.set(rows,prev.length)
   return result
  }
 }
 const rows=atob(bed)
 for(let j=0;j<rows.length;j+=4){
  const u=rows.charCodeAt(j)+100,v=rows.charCodeAt(j+1)-1400
  const x=u*.2,z=v*.2
  const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
  if(!t?.interior||t.shadowOnly)continue
  if(!t.monaco){
   const base={x:t.x,z:t.z,data:t.data.slice(),interior:t.interior.slice(),contact:t.contact.slice()}
   for(let i=0;i<1600;i++){
    const a=t.x+(i%40)*.2,c=t.z+Math.floor(i/40)*.2
    if(a<19.6||a>26.7||c< -278.4||c> -266.2)continue
    for(const s of stems)if(Math.hypot(a-s[0][0],c-s[0][2])<.9)base.contact[i]=0
    base.contact[i]=Math.max(base.contact[i],restore(original,a,c))
   }
   const patch=[]
   t.monaco=(fn,ground,low)=>supplement(base,patch,fn,ground,low)
   t.monaco.rows=patch
  }
  const k=u-t.x*5+40*(v-t.z*5)
  let h=rows.charCodeAt(j+2),free=rows.charCodeAt(j+3)*.01
  for(const [a,c]of posts)free=Math.min(free,Math.hypot(x-a,z-c)-.108)
  for(const s of stems)free=Math.min(free,Math.hypot(x-s[0][0],z-s[0][2])-s[0][3]-.023)
  for(const [,a,c,,, ,d]of small)free=Math.min(free,Math.hypot(x-a,z-c)-d*.5)
  t.data[4*k]=255
  t.data[4*k+1]=h
  t.data[4*k+3]=Math.max(0,Math.round(free*100))
  t.interior[k]=+(free>=.143)
  t.monaco.rows.push(x,z,h*.01,free)
 }
}
