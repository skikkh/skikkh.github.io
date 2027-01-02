// 北西の裏にある設備棟（30-3、30-5）、宴の側面（30-2）、飯田グループ館の三角の別棟（30-0）、
// ガスパビリオンの裏の平屋（29-2）、TECH WORLD（テックワールド、29-1）の事務棟の裏。
// 元はぼやけた写真を引き伸ばした面だった。同じ写真から窓、庇、換気口、ダクトの位置と大きさを読み、板と部品で作り直す。
// u は壁を外から見て左端からの距離、y は地面からの高さ（m）。ガラスの奥と扉の取っ手の細部は写真で読めず未確認。
import {part,registerPart} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
import {utageSidePrint} from './ext-c-feast.js'
import {firstPrint} from './panel-print.js'
import * as T from './lib/three.module.min.js'
// 色は元の写真面の中央値（面積で平均）。宴の白は日の当たる側の値で、青みのない白であることを360度実写531-1でも確かめた。
const slate=0x42535f,office=0x516372,pale=0xbfc5c6,band=0x8d979b,cream=0xc3cccd,fold=0x717d84,white=0xe4e6e3,alloy=0xa9aeae,dark=0x23282c,duct=0xb9bfc0
// 棟ごとに束を分ける。[中心X, 中心Z, 半径]。34-2は隣の30-1と一つにする。
const yards={'30-3':[-227,-337,34],'30-5':[-222,-365,24],'30-2':[-198,-303,24],'30-0':[-161,-374,18],'29-2':[-138,-373,22],'29-1':[-108,-387,18],'35-3':[-130,-154,46],'36-1':[-187,-164,26],'36-2':[-213,-166,18],'34-2':[-230,-295,28],'32-1':[-237,-282,8]}
// 幅12cm未満の金具、管、羽根、継ぎ目は、この距離より遠いと1画素に満たないので描かない。壁、窓、扉、太いダクト、室外機は常に描く。
const fineReach=200
// [種類, 左, 右, 下, 上]
const walls=[
 '30-3',
 // 30-3 南面。高窓18連、白い庇3枚、大きなシャッター。
 {a:[-250.6,-339.6],b:[-216.2,-317.1],h:8.5,c:slate,k:'角波',o:[
  ...Array.from({length:11},(_,i)=>['w',3.86+1.804*i,5.55+1.804*i,6.05,7.92,i%3===0?1:0]),...Array.from({length:7},(_,i)=>['w',24.5+1.812*i,26.19+1.812*i,6.05,7.92,i%3===1?1:0]),
  ['c',5.3,13,2.6,2.86,.9],['c',14.45,20.25,2.6,2.86,.9],['c',31.45,39.15,2.6,2.86,.9],
  ['w',7.52,9.23,.41,2.55],['w',9.35,11.06,.41,2.55],['w',15.65,17.36,.37,2.56],['w',17.48,19.18,.37,2.56],['d',20.6,21.8,0,2.3],['w',22,23.6,1.28,2.7],['w',33.62,35.35,.47,2.5],['w',37.23,38.96,.42,2.45],
  ['s',26.3,31.1,0,4.05],['b',24.55,25.1,3.35,3.95,.28],['b',32.3,32.75,4.1,4.5,.24],['b',23.6,24.45,0,1.05,.55],['p',2,.05,8.2],['p',40.55,.05,8.2]]},
 // 30-3 北面。屋根から降りる丸ダクト6本と、束ねて外へ出る太いダクト。
 {e:[.05,-.04],a:[-204.3,-335.3],b:[-238.7,-357.9],h:8.5,c:slate,k:'角波',o:[['p',5.7,.05,8.2],['p',22.85,.05,8.2],
  ['v',[[8.33,8.15],[8.33,3.45],[8.75,2.95],[9.45,2.6],[9.6,1.8],[9.6,.1]],.29],['v',[[10.2,8.15],[10.2,2.8],[10.42,2.3],[10.42,.1]],.29],
  ['v',[[13.7,8.15],[13.7,1.7]],.30],['v',[[15.55,8.15],[15.55,3.0]],.30],['v',[[16.9,8.15],[16.9,3.0]],.33],['v',[[20.05,8.15],[20.05,3.0]],.38],['v',[[36.2,8.15],[36.2,5.0]],.45],
  ['v',[[12.3,.1],[12.5,.95],[13.2,1.25],[17.2,1.28],[19,2.35],[21,2.55]],.50,.75],['v',[[14.6,2.05],[16.6,2.6],[17.8,3.05],[20.4,3.05]],.42,.45],
  ['b',5.8,6.55,2.45,3.3,.35],['b',6.65,7.4,2.45,3.3,.35],['b',5.8,7.4,1.35,1.5,.55]]},
 {a:[-216.2,-317.1],b:[-204.3,-335.3],h:8.6,c:slate,k:'角波',o:[...Array.from({length:4},(_,i)=>['w',3.2+1.78*i,4.89+1.78*i,1.2,2.95,1]),['w',14.05,15.85,1.2,2.95,1],['w',14.05,15.85,6.15,7.0,1],
  ...[2.7,7.6,9.55,11.2].map(u=>['h',u,4.15]),...[3.75,4.2,5.4,5.85,7.35,7.75,9.45].map(u=>['h',u,7.75])]},
 {e:[-.02,.04],a:[-238.7,-357.9],b:[-250.6,-339.6],h:8.6,c:slate,k:'角波',o:[['w',6.05,7.7,6.45,7.25],['v',[[6.75,4.2],[6.75,.1]],.45],['w',7.75,9.5,1.3,3.1],['w',11.6,13.2,1.3,3.1],['w',17,18.55,1.3,3.1],...[10.4,12,14,15.9].map(u=>['h',u,4.3]),...[11.9,14.4,17.3].map(u=>['h',u,7.9]),['p',20,.05,8.2]]},
 '30-5',
 // 30-5
 {a:[-222.2,-348.6],b:[-207.1,-371.7],h:5.8,c:slate,k:'角波',o:[['w',11.16,12.89,1.7,2.68],['w',18.33,20.05,1.72,2.71],['w',21.94,23.67,1.7,2.69],['b',2.95,4.35,0,2.45,.9],['b',4.4,5.8,0,2.45,.9],['b',5.85,7.7,0,2.2,.9],['h',19.1,4.8],['h',22.75,4.8],['l',.35,2,1,4.3]]},
 {e:[.72,.05],a:[-222.2,-382.1],b:[-238.1,-359],h:5.8,c:slate,k:'角波',o:[['w',22,23.75,1.67,2.66],['w',18.4,20.1,1.67,2.66],['w',14.75,16.5,1.67,3.13],['d',11.2,12.95,.05,2.7],['d',9.4,10.25,.05,2.7],['w',7.6,9.3,1.71,2.7],['w',4,5.7,1.68,2.67],['p',.3,.05,5.6],['p',27.2,.05,5.6]]},
 {a:[-238.1,-359],b:[-222.2,-348.6],h:5.8,c:slate,k:'角波',o:[]},{e:[-.01,-.45],a:[-207.1,-371.7],b:[-222.2,-382.1],h:5.8,c:slate,k:'角波',o:[]},
 '30-2',
 // 30-2 宴の側面と裏。北西と北の壁の上の端は ext-c-feast-roof.js。白い板壁に横長のガラリ、角から3.7mだけ絵が回り込む。
 {a:[-211,-305.3],b:[-201,-283.7],h:10.3,c:cream,k:'宴の板',o:[['l',7.25,9.1,7.2,7.9],['l',10.2,12.05,7.2,7.9],['l',4,5.1,2.65,3.25],['l',8,9.15,2.65,3.25],['l',13,14.2,2.65,3.25],['t',.6,16.6,4.2,4.36,.32],...[18.4,20.6].map(u=>['f',u,u+1.9,1.0,2.25]),['a',20.35,23.55,4.5,10.05,0]]},
 {a:[-185.2,-294.2],b:[-197.7,-321.2],h:10.3,c:cream,k:'宴の板',o:[['w',9.13,10.9,6.87,7.65,3],['w',12.16,13.94,6.88,7.7,3],['w',15.21,16.99,6.9,7.68,3],['w',18.22,20.03,6.95,7.72,3],['w',20.83,21.78,5.83,6.6,3],['w',22.38,23.68,5.84,6.6,3],
  // 上の段の窓、曲がったダクト、換気口、管は、来場者の写真 2025-08-31 で読んだ位置。以前は窓をガラリと読み違えていた。
  ['x',4.97,7.68,.39,.62,.72,.40],['x',17.21,7.68,.39,.62,.72,.40],...[24.55,25.15,25.65,26.25].map(u=>['x',u,7.42,.26,.28,.42,.26]),
  ['o',[[22.08,6.43],[22.08,3.14],[24.35,3.14]],.055,0xcfd0ca],['o',[[20.3,4.93],[20.75,4.88],[20.75,4.0]],.02],
  ['a',.25,3.75,4.4,10.0,1],
  // 東の面の下半分。扉、上の小窓、庇、室外機、換気口、配管。360度実写527、来場者の写真 2025-08-31、会場の測量の3つで読んだ位置。
  // 高さは棟の足元から。足元は会場の床より約0.76m高く、以前は会場の床から測った高さをそのまま入れていたので、全部が約0.8m高かった。
  ...[[3.88,4.92],[8.98,9.94],[12.88,13.98],[18.6,19.7]].flatMap(([l,r])=>[['d',l,r,0,2.06,0x5d6b74],['w',l,r,2.23,2.82,3],['c',l-.13,r+.13,2.12,2.18,.58]]),
  ['u',5.3,6.08,2.06,2.65],['u',10.15,10.95,2.05,2.62],['u',14.75,15.55,1.96,2.6],['u',20.1,20.88,2.06,2.66],['u',22.65,23.45,2.04,2.64],
  ...[3.95,5.3,10.65,13.15,15.45].map(u=>['n',u,3.15,.17]),['x',14.06,2.68,.30,.40,.60,.45],['x',16.1,2.68,.30,.40,.60,.45],['h',22.35,2.85],['h',22.62,2.85],
  ['o',[[5.86,4.0],[29.65,4.0]],.03],...Array.from({length:13},(_,i)=>['c',6.2+1.84*i,6.34+1.84*i,3.92,3.96,.19]),['o',[[3.8,4.38],[6.6,4.33]],.018],
  ['o',[[5.86,4.0],[5.86,2.65]],.018],['o',[[6.4,3.21],[6.4,.1]],.018],['o',[[10.57,4.0],[10.57,2.62]],.018],['o',[[11.45,3.23],[11.45,.1]],.018],['o',[[14.63,4.0],[14.63,2.1]],.018],['o',[[20.7,4.0],[20.7,2.66]],.018],
  ['o',[[15.75,3.1],[15.75,.02]],.05,0xcfd0ca],['o',[[19.9,2.95],[20.02,2.95],[20.02,.02]],.045,0xcfd0ca],['i',24.0,.02,3.4,.12],['i',24.85,.02,3.3,.06],
  ['r',10.1,10.24,1.33,1.51,0x30343a],['b',28.3,28.9,1.85,2.7,.25],['o',[[28.6,1.85],[28.6,.02]],.05]]},
 {a:[-197.7,-321.2],b:[-201.6,-319.4],h:8.65,open:1,c:cream,k:'宴の板',o:[]},{a:[-201.6,-319.4],b:[-211,-305.3],h:8.65,open:1,c:cream,k:'宴の板',o:[]},
 '30-0',
 // 30-0
 {a:[-159.8,-382.9],b:[-170.9,-365.8],h:12.8,top:11.4,c:pale,k:'横板',o:[...[[3.38,4.68],[8.34,9.66],[10.42,11.74]].flatMap(([l,r])=>[['w',l,r,8.44,9.72],['w',l,r,5.91,7.19]]),['q',.3,14.1,2.2,4.7],['d',1.45,2.7,0,2.1]]},
 {a:[-151.3,-364.4],b:[-159.8,-382.9],h:11.4,c:pale,k:'横板',o:[['q',11.6,20,2.6,4.9],['h',10.6,9.6],['h',15.7,9.6]]},
 {a:[-170.9,-365.8],b:[-151.3,-364.4],h:11.4,c:pale,k:'横板',o:[['h',4.2,9.4],['h',4.2,6.9],['h',8.8,9.6],['d',3.4,5.3,0,2.1],['d',6.8,8.8,0,2.1],['d',16.5,17.5,0,2.1]]},
 '29-2',
 // 29-2
 {a:[-129,-385.65],b:[-153.25,-374.35],h:6.5,c:fold,k:'角波',o:[['w',4.5,5.8,2.9,3.9],['w',7.6,8.8,2.9,3.9],['w',9.5,10.25,2.9,3.9],['w',17,18,2.9,3.9],['p',.3,.05,6.2],['p',12.9,.05,6.2]]},
 {e:[-.1,-.13],a:[-122.2,-371.1],b:[-129,-385.65],h:6.5,c:fold,k:'角波',o:[['w',.8,1.6,2.65,3.6],['w',4.3,5.1,2.65,3.6],['w',9.8,10.7,2.65,3.6],['w',13.4,14.3,2.65,3.6]]},
 {e:[-.16,-.1],a:[-153.25,-374.35],b:[-146.5,-360],h:6.5,c:fold,k:'角波',o:[['w',4.3,5.3,2.6,3.6]]},
 '29-1',
 // 29-1 三階建ての事務棟。窓は縦長で白い水切りが付く。
 {e:[.02,.33],a:[-97.4,-391.7],b:[-117.95,-381.8],h:12.4,c:office,k:'角波',o:[...[5.2,8.9,13,16.1,20.2].flatMap(u=>[['w',u,u+1.75,8.95,10.85,2],['w',u,u+1.75,5.25,7.2,2]]),['w',8.9,10.65,1.2,3.2,2],['s',2,6.9,0,2.8],['c',1.9,7,2.85,3.05,1.1],
  ...[4.8,5.2,5.9,9.1,9.5,9.9,14.1,14.6,15.1,15.6,16.2,20.3,20.8].map(u=>['h',u,3.95]),...[13.4,14,14.5,15.6,16.5].map(u=>['h',u,11.45]),['p',.6,.05,12],['p',11.6,.05,12],['p',22.2,.05,12]]},
 '35-3',
 // 35-3 コモンズ-B の北と西。10.7mごとに縦目地の入る灰色の塗り壁。
 {a:[-92.2,-170.85],b:[-164.6,-176.6],h:7.3,c:0x737c85,k:'塗り壁',o:[['d',.97,2,0,2.7],['d',41.7,43.5,0,3.4],['d',45.7,46.6,0,2.6],['w',50.7,52.3,1.25,2.5],['s',54.9,59.2,0,3.69,1],['e',55.22,59.62,3.68,4.34,.29],['e',54.3,55.27,3.68,4.34,.61],...[47.7,48,52,53.6].map(u=>['h',u,4.05])]},
 // 西の色: 上の段と舗装の比が、来場者の写真2025-06-20（Abasaa）.36、2025-07-28（Beixepo）.14、実写62で.34。前は.57で、青緑に寄っていた。
 {a:[-164.75,-176.6],b:[-168.3,-131.8],h:7.3,c:0x68696e,k:'割り肌',o:[['d',7.2,8.7,0,2.95],['g',39.39],['g',36.15],['g',29.67]]},
 '36-1',
 // 36-1 バングラデシュ・セネガル・エジプトの棟の裏。割り肌の黒い煉瓦、室外機、籠つきのはしご。
 {a:[-167.5,-175.95],b:[-204.1,-178.85],h:7.15,c:0x55565a,k:'割り肌',o:[
  ...[3.17,4.93,6.73,8.53,10.33,13.94,15.74,17.53,19.34,21.13,24.73,26.53,28.33,30.12,31.93].map(u=>['w',u,u+1.51,5.4,6.4]),
  ...[.8,1.4,3.56,4.19,9,9.58,10.84,11.49,14.34,14.97,16.16,16.8,18.5,18.9,20.4,21.65,22.3,23.5,25.3,25.9,27.2,27.85,33.3,34,35.3,35.9].map(u=>['h',u,4.78]),
  ['i',.84,0,4,.055],['i',3.7,1.3,4,.055],['i',5.27,.7,4,.055],['i',6.7,1.3,4,.055],['i',7.9,1.1,4,.055],['i',9.54,.7,4,.055],['i',3.07,1.3,3.85,.028],['i',8.3,1.1,3.85,.028],
  ['m',.05,.62,.42,1],['m',2.7,3.8,1.32,2],['m',4.25,5.3,.7,1],['m',5.84,6.9,1.36,2],['m',7.25,8.3,1.1,1],['m',8.9,10.06,.76,1],
  ['d',10.27,11.9,0,3.15],['d',21.15,22.75,0,3.15],['d',34.6,36.2,0,3.15],...[8.43,15.66,21.0,26.6,32.2].map(u=>['p',u,.05,6.9]),['y',1.93,2.75,1.8,7.4]]},
 '36-2',
 // 36-2 セルビア館の裏の低い側。
 {a:[-206.3,-178.15],b:[-221.75,-179.41],h:10.5,c:0xb9b7b4,k:'灰板',o:[['j',1.1,4.4,.16,3.08],['d',10.48,11.6,.2,2.41],...[4,4.2,5.4,5.9,6.15,8.95,9.2,9.45,11.7].map(u=>['h',u,3.9,.075]),...[12.05,12.35,13.05,13.4,13.75,14.7].map(u=>['h',u,3.9,.15])]},
 '35-3',
 // 35-3 コモンズ-Bの東。割り肌の煉瓦、両開き扉、換気フード。
 {a:[-95.68,-127.3],b:[-92.24,-170.8],h:7.1,c:0x898c8f,k:'割り肌',o:[['d',34.85,36.45,0,3.3],['h',37.2,2.75],['h',37.85,2.75],['h',42.6,2.75],...[3.95,15.1,20.55,26,31.45].map(u=>['r',u,u+.014,.1,7,0x4c4a47])]},
 '36-1',
 // 36-1 の南。戸口と刺しゅうの絵の間の割り肌の煉瓦。
 {part:[3.1],a:[-206.20,-152.90],b:[-169.61,-150.00],h:7.15,c:0x55565a,k:'割り肌',o:[]},{part:[-0.02],a:[-193.64,-151.90],b:[-190.50,-151.66],h:3.1,c:0x55565a,k:'割り肌',o:[]},{part:[-0.02],a:[-185.32,-151.25],b:[-177.99,-150.66],h:3.1,c:0x55565a,k:'割り肌',o:[]},{part:[-0.02],a:[-172.75,-150.25],b:[-169.61,-150.00],h:3.1,c:0x55565a,k:'割り肌',o:[]},
 // 36-1 の東西。元の写真は無地の塗りつぶしで、扉などの有無は未確認。裏と同じ煉瓦を続ける。
 {e:[.24,.02],a:[-169.84,-149.9],b:[-167.55,-175.95],h:7.2,c:0x55565a,k:'割り肌',o:[]},
 {a:[-204.12,-178.79],b:[-206.19,-152.87],h:7.2,c:0x55565a,k:'割り肌',o:[]},
 '36-2',
 // 36-2 セルビア館の東。1.5m幅の淡い灰色の板と、二段の横の見切り。
 {a:[-208.38,-152.85],b:[-206.32,-178],h:10.6,c:0xa3a8ae,k:'鋼板',o:[...Array.from({length:16},(_,i)=>['r',1.5+i*1.5,1.513+i*1.5,.1,10.5,0x787e80]),['r',0,25.2,8.38,8.62,0xd4d6d3],['r',0,25.2,4.78,5.02,0xc9cbc8]]},
 '34-2',
 // 34-2、30-1 茶色い縦板の小さな棟。庇、扉、窓の位置は写真から。
 {e:[.06,-.02],a:[-243.2,-297.9],b:[-251,-301.2],h:6.85,c:0x7d7370,k:'木板',o:[]},
 {a:[-254,-293.8],b:[-246.2,-290.6],h:6.85,c:0x7d7370,k:'木板',o:[['w',6.75,7.95,4.1,6.1],['w',6.6,7.95,1.05,2.3]]},
 {a:[-246.2,-290.6],b:[-243.2,-297.9],h:6.85,c:0x7d7370,k:'木板',o:[]},
 {a:[-251,-301.2],b:[-254,-293.8],h:6.85,c:0x7d7370,k:'木板',o:[['c',3.1,4.85,3.1,3.22,.9],['d',3.45,4.55,0,2.5],['w',6.2,7.5,1.5,2.7],['w',6.2,7.5,5.4,6.5]]},
 {e:[.04,-.02],a:[-213.6,-287.6],b:[-206.7,-290.6],h:2.95,c:0x666667,k:'木板',o:[['f',3.75,5.25,.15,1.25]]},
 {e:[.06,-.01],a:[-206.7,-290.6],b:[-211.9,-302.5],h:2.95,c:0x666667,k:'木板',o:[['d',4.1,5.6,0,2.3]]},
 {a:[-218.9,-299.4],b:[-213.6,-287.6],h:2.95,c:0x666667,k:'木板',o:[['c',3.65,5.6,2.1,2.2,.8],['d',4.1,5.15,0,2]]},
 {a:[-211.9,-302.5],b:[-218.9,-299.4],h:2.95,c:0x666667,k:'木板',o:[['c',2.85,4.75,2.1,2.2,.8],['d',3.3,4.35,0,2]]},
 '32-1',
 // 32-1 休憩所2の円い室の脇の棟。道路側に室外機3台、白い板、濃い青の扉。壁の色は同じ棟のほかの面（stone-edges.js）に合わせる。白い板が何かは未確認。
 {a:[-241.3,-285.2],b:[-236.5,-280.1],h:2.72,c:0xad7049,k:'合板',o:[['r',.05,1.82,.68,1.75,0xe3e2da],['m',1.23,1.93,.65,1],['m',2.0,2.83,.68,1],['m',3.52,4.3,.68,1],['r',4.95,6.40,.03,2.55,0x3b4a5e],['r',5.665,5.685,.05,2.5,0x232c38],['r',5.56,5.60,.95,1.25,0xb9bfc0]]},
 {a:[-236.5,-280.1],b:[-233.9,-282.5],h:2.72,c:0xad7049,k:'合板',o:[]},
]
// 部品の素材の式。1本の式の中で番号で選ぶ（ext-c-one.js）。
const looks={
 // 縦に山の付いた鋼板。山の間隔15cm、板の幅0.9m。細かくなったら平均の明るさへ移す。
 角波:`
      float ribAt=dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.)))/.15,ribPx=fwidth(ribAt),ribNear=1.-smoothstep(.25,.8,ribPx);
      float ribIn=abs(fract(ribAt)-.5)*2.,ribSoft=ribPx*.7,ribFace=mix(smoothstep(.42-ribSoft,.52+ribSoft,ribIn)-smoothstep(.80-ribSoft,.90+ribSoft,ribIn),.38,smoothstep(.14,.38,ribPx));
      float ribJoin=abs(fract(ribAt/6.)-.5)*.9,ribSeam=1.-smoothstep(.0,.006+ribPx*.15,.45-ribJoin);
      base*=(.93+.10*sampleGrit.r)*(1.-.34*ribNear*ribFace+.06*ribNear)*(1.-.22*ribSeam);
      base*=1.-.10*smoothstep(.45,.7,texture2D(grain,vec2(ribAt*.031,P.y*.045)).g);
      gloss=.10;`,
 // セルビア館の裏。継ぎ目のほとんど見えない淡い灰色の板。
 灰板:`
      float ashU=dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.))),ashPx=max(fwidth(ashU),.0004),ashGap=(.5-abs(fract(ashU/1.55)-.5))*1.55;
      base*=(.96+.06*sampleGrit.r)*(1.-.12*clamp((.004+.5*ashPx-ashGap)/ashPx,0.,1.));gloss=.05;`,
 横板:`
      vec2 slabAt=vec2(dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.))),P.y-1.12),slabPx=max(fwidth(slabAt),vec2(.0004));
      vec2 slabGap=(.5-abs(fract(slabAt/vec2(7.44,1.15))-.5))*vec2(7.44,1.15);
      vec2 slabLine=clamp((vec2(.0055)+.5*slabPx-slabGap)/slabPx,0.,1.);
      base*=(.95+.07*sampleGrit.r)*(1.-.50*max(slabLine.x,slabLine.y));
      base*=1.-.07*smoothstep(.42,.7,texture2D(grain,vec2(slabAt.x*.19,P.y*.021)).g);
      gloss=.05;`,
 // 宴（30-2）の壁の板。来場者の写真で、縦の目地は6.05m、横は0.92mごと。東の壁は写真の位置に合わせた。ほかの3面の縦目地の位置は未確認。
 宴の板:`
      vec2 feastAt=vec2(dot(P.xz-vec2(-185.2,-294.2),normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.)))+8.40,P.y-.44),feastPx=max(fwidth(feastAt),vec2(.0004));
      vec2 feastGap=(.5-abs(fract(feastAt/vec2(6.05,.92))-.5))*vec2(6.05,.92),feastLine=clamp((vec2(.0055)+.5*feastPx-feastGap)/feastPx,0.,1.);
      base*=(.95+.07*sampleGrit.r)*(1.-.50*max(feastLine.x,feastLine.y));
      base*=1.-.07*smoothstep(.42,.7,texture2D(grain,vec2(feastAt.x*.19,P.y*.021)).g);gloss=.05;`,
 木板:`
      float boardAt=dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.)))/.135,boardPx=max(fwidth(boardAt),.001),boardId=floor(boardAt),boardTone=fract(sin(boardId*78.233)*43758.5453);
      float boardGap=.5-abs(fract(boardAt)-.5),boardNear=1.-smoothstep(.35,1.1,boardPx),boardLine=clamp((.045+.5*boardPx-boardGap)/boardPx,0.,1.);
      float boardGrain=texture2D(grain,vec2(boardAt*.41+boardTone*7.,P.y*.07)).r;
      base*=(.72+.5*boardGrain)*(1.+boardNear*(.30*(boardTone-.5)))*(1.-.55*boardLine*max(boardNear,.25));gloss=.04;`,
 // 60・61・62・64の高精細: 目地の線は見えず、高さ3〜5cmの細長い割り肌が横に流れる。列ごとに長さと濃さが違うだけで、濃淡は弱い。
 割り肌:`
      vec2 rockAt=vec2(dot(P.xz,normalize(vec2(-toolNormal.z,toolNormal.x)+vec2(.00001,0.))),P.y/.042);float rockRow=floor(rockAt.y),rockSeed=fract(sin(rockRow*12.9898)*43758.5453);
      float rockU=rockAt.x/(.34+.42*rockSeed)+rockSeed*17.;vec2 rockPx=max(vec2(fwidth(rockAt.x)/.55,fwidth(rockAt.y)),vec2(.001));
      float rockTone=fract(sin(dot(vec2(floor(rockU),rockRow),vec2(127.1,311.7)))*43758.5453),rockNear=1.-smoothstep(.35,1.1,max(rockPx.x,rockPx.y));
      float rockFine=texture2D(grain,vec2(rockAt.x*2.3,P.y*11.3)).r,rockLong=texture2D(grain,vec2(rockAt.x*.47,P.y*2.9)).r,rockEdge=smoothstep(.5,.0,fract(rockAt.y));
      base*=(.52+.62*rockFine+.32*rockLong)*(1.+rockNear*(.06*(rockTone-.5)-.02*rockEdge));gloss=.03;`,
 塗り壁:`
      vec2 renderAt=P.xz-vec2(-99.87,-171.46);float renderU=abs(n.x)>.7?P.z+168.97:dot(renderAt,vec2(-.99686,-.0792));
      float renderPx=max(fwidth(renderU),.0004),renderGap=(.5-abs(fract(renderU/10.72+.5)-.5))*10.72;renderGap=5.36-renderGap;
      float renderLine=clamp((.012+.5*renderPx-abs(renderGap))/renderPx,0.,1.);
      float renderFine=texture2D(grain,vec2(renderU*1.7,P.y*1.9)).r,renderBroad=texture2D(grain,vec2(renderU*.043,P.y*.061)).g;
      base*=(.86+.24*renderFine)*(1.-.16*smoothstep(.40,.7,renderBroad))*(1.-.5*renderLine);gloss=.02;`,
 シャッター:`
      float slatAt=P.y/.08,slatNear=1.-smoothstep(.3,.9,fwidth(slatAt));
      base*=(.95+.08*sampleGrit.r)*(1.-.30*slatNear*smoothstep(.55,1.,abs(fract(slatAt)-.5)*2.));gloss=.14;`,
 ダクト:`
      vec3 ductSky=atmosphere(reflect(-view,n));
      base*=(.90+.14*texture2D(grain,vec2(P.x*.23+P.z*.29,P.y*.31)).r);base=mix(base,base*.55+.42*ductSky,.35);gloss=.22;`,
 ガラス:`
      vec3 paneSky=atmosphere(reflect(-view,n));
      base=mix(base,paneSky*.62,.20+.55*pow(1.-clamp(dot(view,n),0.,1.),3.));gloss=.5;`
}
for(const [name,code]of Object.entries(looks))registerPart(name,code)
export function cornerBacks(scene,light,ground){
 const prints=[],benches=new Map(),shared=new Map()
 const open=k=>{if(!benches.has(k)){const [X,Z,R]=yards[k];benches.set(k,['','・金具'].map(s=>workbench(scene,light,'北西の裏の棟の外装 '+k+s,X,Z,R,ground)))}return benches.get(k)}
 let kit,fit
 for(const w of walls){
  if(typeof w==='string'){const [a,b]=open(w);kit=a;fit=b;continue}
  const [ax,az]=w.a,L=Math.hypot(w.b[0]-ax,w.b[1]-az),dx=(w.b[0]-ax)/L,dz=(w.b[1]-az)/L,h=w.top??w.h
  const [e0,e1]=w.e??[0,0],at=(u,o)=>{o+=e0+(e1-e0)*u/L;return[ax+dx*u-dz*o,az+dz*u+dx*o]},line=(l,r,b,t,o,d,c,k)=>{if(r>l&&t>b)(Math.min(r-l,t-b)<.12&&d<.13?fit:kit).strip(at(l,o),at(r,o),b,t,d,c,k)}
  // part は壁の一部だけを覆う面。戸口や絵の間に使い、上端や隅の見切りを付けない。
  if(w.part)line(0,L,w.part[0],h,.03,.06,w.c,w.k)
  else{
  line(-.05,L+.05,-.02,h,.03,.06,w.c,w.k)
  if(!w.open)line(-.09,L+.09,h-.12,h+.05,.055,.13,w.k==='角波'?0x59656c:w.k==='木板'?0x4f423b:w.k==='割り肌'?0x8b9196:0xc4c8c5)
  line(-.05,L+.05,-.02,.16,.05,.10,0x8b8c88)
  for(const u of [0,L])line(u-.07,u+.07,.16,h-.12,.05,.10,w.k==='角波'?0x4d5a62:w.k==='木板'?0x4f423b:w.k==='割り肌'?w.c:0xcfd1cc)}
  const frame=(l,r,b,t,k,o=.10,c=alloy)=>{for(const y of [b,t-k])line(l,r,y,y+k,o,.09,c);for(const u of [l,r-k])line(u,u+k,b+k,t-k,o,.09,c)}
  for(const e of w.o){
   const [k,l,r,b,t,x]=e
   if(k==='w'){
    if(x===3){frame(l,r,b,t,.06,.09,0x565b5e);line(l,r,b,b+.11,.11,.10,0x565b5e);line(l+.055,r-.055,b+.1,t-.055,.065,.02,0x2c363d,'ガラス');continue}
    frame(l,r,b,t,.065);line(l+.06,r-.06,b+.06,t-.06,.07,.02,0x2c363d,'ガラス')
    if(x===1)for(let y=b+.14;y<t-.1;y+=.12)line(l+.07,r-.07,y,y+.07,.09,.03,0x9da5a6)
    else line((l+r)/2-.022,(l+r)/2+.022,b+.06,t-.06,.10,.05,alloy)
    line(l-.05,r+.05,b-.07,b,.13,.16,x===2?white:0x9aa1a2);line(l-.03,r+.03,t,t+.035,.10,.11,0x6a757b)
   }else if(k==='c'){
    line(l,r,b,t,x/2+.03,x,white);line(l+.04,r-.04,b-.02,b,x/2+.03,x-.1,0x9a9f9f);for(let u=l+.25;u<r;u+=1.9)kit.strip(at(u,.05),at(u,x-.1),t,t+.07,.05,alloy)
    line(l,r,t,t+.05,x+.03,.05,0xc4c8c7)
   }else if(k==='s'){
    line(l,r,b,t,.08,.04,0xa7afaf,'シャッター');if(!x)line(l-.05,r+.05,t,t+.42,.20,.32,0x8f989b);for(const u of [l,r])line(u-.06,u+.06,b,t,.11,.12,0x7d888d);line(l,r,b,b+.09,.11,.05,0x6d777b)
   }else if(k==='e'){
    // シャッターの巻き取りの箱と、端の駆動部。元の形より2cm大きくし、元の写真の面を中へ隠す。色は元の写真面の中央値。
    line(l,r,b,t,x/2,x,0x5c6f87)
   }else if(k==='d'){
    frame(l,r,b,t,.05,.09,0x7f898d);line(l+.05,r-.05,b+.02,t-.05,.08,.04,x??(w.c===0x55565a?0x46545e:0x8c969a));if(r-l>1.3)line((l+r)/2-.008,(l+r)/2+.008,b,t-.05,.103,.01,dark)
    const g=r-l>1.3?(l+r)/2+.1:r-.17;line(g-.012,g+.012,.95,1.15,.15,.03,0xd0d3d2);line(l-.1,r+.1,b-.02,b+.04,.3,.5,0x8d8e8a)
   }else if(k==='u'){
    // 壁に掛けた室外機。受けの腕、丸い吹き出し口、右の端の継ぎ目。
    line(l,r,b,t,.32,.3,0xd6d7d2);for(const u of [l+.12,r-.12])line(u-.02,u+.02,b-.05,b,.25,.46,0x8f989b);line(r-.17,r-.165,b+.03,t-.03,.472,.004,0x8c8e89)
    const u=l+(r-l-.17)/2,y=(b+t)/2,g=Math.min((r-l-.17)/2,(t-b)/2)-.04,p=at(u,.468),q=at(u,.478);fit.pipe([p[0],y,p[1]],[q[0],y,q[1]],g,0x3a4042,'普通',24)
    for(const e of [.35,.68,.97]){const z=at(u,.484),P=v=>[z[0]+dx*g*e*Math.cos(v),y+g*e*Math.sin(v),z[1]+dz*g*e*Math.cos(v)];for(let i=0;i<16;i++)fit.pipe(P(i*Math.PI/8),P((i+1)*Math.PI/8),.006,0xc9cbc7,'普通',5)}
   }else if(k==='n'){
    line(l-b,l+b,r-b,r+b,.19,.27,0xb9bfc0);line(l-b+.02,l+b-.02,r-b-.006,r-b+.004,.2,.23,dark)
   }else if(k==='o'){
    for(let i=1;i<l.length;i++){const p=at(l[i-1][0],.085),q=at(l[i][0],.085);fit.pipe([p[0],l[i-1][1],p[1]],[q[0],l[i][1],q[1]],r??.028,b??0xa3aaac,'普通',8)}
   }else if(k==='x'){
    // 壁から出て下へ曲がる角ダクト。l=手前の側板の位置、r=上端、b=口の高さ、t=出、x=下がり、e[6]=幅。側板は四分円。
    const wide=e[6],top=r,P=[],F=[],n=8
    for(const u of [l,l+wide])for(const inner of [0,1])for(let i=0;i<=n;i++){const f=i/n*Math.PI/2,o=inner?(t-b)*.62*Math.sin(f):t*Math.sin(f),y=inner?top-b-(x-b)*(1-Math.cos(f)):top-x*(1-Math.cos(f)),p=at(u,.06+o);P.push([p[0],y,p[1]])}
    const m=n+1,add=(a,b,c,d,out)=>{const u=P[b].map((v,i)=>v-P[a][i]),v=P[c].map((q,i)=>q-P[a][i]),z=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];z[0]*out[0]+z[1]*out[1]+z[2]*out[2]>0?F.push(a,b,c,a,c,d):F.push(a,c,b,a,d,c)}
    for(let i=0;i<n;i++){const f=(i+.5)/n*Math.PI/2,o=[-dz*Math.sin(f),Math.cos(f),dx*Math.sin(f)];add(i,i+1,m+i+1,m+i,[-dx,0,-dz]);add(2*m+i,2*m+i+1,3*m+i+1,3*m+i,[dx,0,dz]);add(i,i+1,2*m+i+1,2*m+i,o);add(m+i,m+i+1,3*m+i+1,3*m+i,o.map(v=>-v))}
    fit.surface(P,F,0xb4b8ba,'普通')
    fit.strip(at(l-.03,.07),at(l+wide+.03,.07),top-b-.03,top+.03,.03,0x9aa0a2)
   }else if(k==='l'){
    frame(l,r,b,t,.05);line(l+.04,r-.04,b+.04,t-.04,.066,.01,0x4d565a);for(let y=b+.08;y<t-.06;y+=.075)line(l+.05,r-.05,y,y+.035,.09,.05,0x9ba3a4)
   }else if(k==='h'){
    // 36-1 は箱形の防雨フード。
    if(w.c===0x55565a){line(l-.15,l+.15,r-.17,r+.17,.19,.27,0xa9b1b3);line(l-.13,l+.13,r-.175,r-.165,.2,.23,dark);continue}
    const g=b??.115,p=at(l,.05),q=at(l,.23);fit.pipe([p[0],r,p[1]],[q[0],r-.02,q[1]],g,0xc4c9c9,'鋼板',14);const s=at(l,.24);fit.pipe([q[0],r-.02,q[1]],[s[0],r-.03,s[1]],g*.74,dark,'普通',12)
   }else if(k==='p'){
    const p=at(l,.12);fit.pipe([p[0],r,p[1]],[p[0],b,p[1]],.052,0x8d979b,'普通',12);for(let y=.7;y<b;y+=1.6)line(l-.075,l+.075,y,y+.035,.10,.11,0x737d82);line(l-.14,l+.14,b-.05,b+.22,.13,.18,0x7e898e)
   }else if(k==='v'){
    const rad=r,o=(b??0)+rad+.12,P=l.map(([u,y])=>{const p=at(u,o);return [p[0],y,p[1]]})
    for(let i=1;i<P.length;i++){
     kit.pipe(P[i-1],P[i],rad,duct,'ダクト',22)
     const A=P[i-1],B=P[i],D=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),n=Math.max(1,Math.round(D/1.2)),m=(t)=>A.map((v,j)=>v+(B[j]-v)*t)
     for(let j=0;j<=n;j++){const t=Math.min(1-.03/D,Math.max(0,j/n)),e=Math.min(1,t+.035/D);fit.pipe(m(t),m(e),rad+.022,0xa3aaab,'普通',22)}
    }
    if(!b){const top=l[0];if(top[1]>7)line(top[0]-rad-.12,top[0]+rad+.12,top[1]-.05,top[1]+.3,rad+.1,rad*2+.24,0xa9b0b1);for(let i=1;i<l.length;i++)if(l[i][0]===l[i-1][0])for(let y=l[i][1]+.8;y<l[i-1][1];y+=1.7)line(l[i][0]-rad-.05,l[i][0]+rad+.05,y,y+.05,rad+.1,rad*2+.16,0x6d777b)}
   }else if(k==='b'){
    line(l,r,b,t,x/2+.06,x,0xc7cccb);line(l+.06,r-.06,b+.08,t-.08,x+.065,.012,0xaeb5b5);if(t-b>.9)for(let y=b+.25;y<t-.25;y+=.09)line(l+.14,r-.14,y,y+.035,x+.075,.012,0x737d82);line(l+.02,r-.02,t,t+.03,x/2+.06,x+.05,0xb4babb)
   }else if(k==='g'){
    // コモンズ-Bの西の縦樋。上の柱3.24mごとの1、2、4本目の下にだけある（実写61・62）。壁から離した受けを2か所。色は元の鉄骨の樋（commons-front.js）と同じ。
    const p=at(l,.125);fit.pipe([p[0],.10,p[1]],[p[0],3.12,p[1]],.046,0x42444a,'普通',12);for(const y of [.42,1.62])line(l-.20,l+.02,y,y+.03,.075,.04,0x42444a)
   }else if(k==='t'){
    for(const q of [.08,x])line(l,r,b,t,q+.04,.025,0xb0b6b6);for(let u=l+.3;u<r;u+=.3)kit.strip(at(u,.08),at(u,x),b+.02,b+.045,.03,0xb0b6b6);for(let i=0;i<3;i++)line(l,r,b+.06,b+.12,.14+i*.075,.055,0xe3e3df);for(let u=l+.6;u<r;u+=2)kit.strip(at(u,.05),at(u,x+.05),b-.05,b,.05,0x8f989b)
   }else if(k==='f'){
    line(l,r,b,t,.32,.5,0xd9dbd7);line(l,r,b-.12,b,.32,.56,0x7e898e)
    for(const s of [.27,.73]){const u=l+(r-l)*s,y=(b+t)/2,p=at(u,.565),q=at(u,.585);kit.pipe([p[0],y,p[1]],[q[0],y,q[1]],.40,dark,'普通',26);for(const g of [.13,.23,.33]){const c=at(u,.59),z=at(u,.60);for(let i=0;i<20;i++){const f=i*Math.PI/10,m=f+Math.PI/10,P=(a,s)=>[s[0]+dx*g*Math.cos(a),y+g*Math.sin(a),s[1]+dz*g*Math.cos(a)];fit.pipe(P(f,z),P(m,z),.007,0xaab0b0,'普通',5)}}}
   }else if(k==='i'){
    const p=at(l,.10);fit.pipe([p[0],r,p[1]],[p[0],b,p[1]],t,0xb7bdbd,'普通',12);const q=at(l,.0);fit.pipe([p[0],b,p[1]],[q[0],b+.02,q[1]],t*1.25,0xb7bdbd,'普通',12);for(let y=r+.5;y<b;y+=1.2)line(l-t-.03,l+t+.03,y,y+.03,.08,.12,0x7a8488)
   }else if(k==='m'){
    line(l,r,.08,b,.32,.34,0xd6d5cc);for(const u of [l+.08,r-.16])line(u,u+.08,0,.08,.32,.36,0x70777a);line(l,r,b,b+.015,.32,.36,0xc6c6be);line(r-.16,r-.155,.1,b-.02,.492,.004,0x8c8e89)
    const g=Math.min((r-l-.16)/2-.05,(b-.12)/t/2-.03);for(let j=0;j<t;j++){const u=l+(r-l-.14)/2,y=.10+(b-.12)*(j+.5)/t,p=at(u,.488),q=at(u,.497);kit.pipe([p[0],y,p[1]],[q[0],y,q[1]],g,0x3a4042,'普通',26);for(const e of [.32,.62,.95]){const z=at(u,.505);for(let i=0;i<18;i++){const f=i*Math.PI/9,m=f+Math.PI/9,P=v=>[z[0]+dx*g*e*Math.cos(v),y+g*e*Math.sin(v),z[1]+dz*g*e*Math.cos(v)];fit.pipe(P(f),P(m),.006,0xb9bcb6,'普通',5)}}for(let i=0;i<6;i++){const v=i*Math.PI/6,z=at(u,.507);fit.pipe([z[0]-dx*g*Math.cos(v),y-g*Math.sin(v),z[1]-dz*g*Math.cos(v)],[z[0]+dx*g*Math.cos(v),y+g*Math.sin(v),z[1]+dz*g*Math.cos(v)],.005,0xb9bcb6,'普通',5)}}
   }else if(k==='y'){
    const metal=0xaab1b2,mid=(l+r)/2;for(const u of [mid-.2,mid+.2]){const p=at(u,.22);fit.pipe([p[0],b,p[1]],[p[0],t+.4,p[1]],.022,metal,'普通',10)}
    for(let y=b+.15;y<t;y+=.3){const p=at(mid-.2,.22),q=at(mid+.2,.22);fit.pipe([p[0],y,p[1]],[q[0],y,q[1]],.012,metal,'普通',8)}
    for(let y=b+.2;y<t;y+=1.6)for(const u of [mid-.2,mid+.2])line(u-.02,u+.02,y,y+.03,.11,.22,metal)
    const R=(r-l)/2,ring=(a,y)=>{const p=at(mid+R*Math.cos(a),.24+R*1.5*Math.sin(a));return [p[0],y,p[1]]};for(let y=b+1.5;y<=t+.3;y+=.9)for(let i=0;i<12;i++)fit.pipe(ring(i*Math.PI/12,y),ring((i+1)*Math.PI/12,y),.016,metal,'普通',6);for(let i=0;i<=6;i++)fit.pipe(ring(i*Math.PI/6,b+1.5),ring(i*Math.PI/6,t+.3),.013,metal,'普通',6)
   }else if(k==='r'){
    line(l,r,b,t,.065,r-l>1?.07:.012,x)
   }else if(k==='j'){
    // 開いた搬入口。奥は暗い。以前は縦樋と同じ記号だったので、細い樋になっていた。
    frame(l-.08,r+.08,b,t+.08,.09,.10,0x6f787b);line(l,r,b,t,.065,.01,0x1c1e20)
   }else if(k==='q'){
    const n=Math.round((r-l)/1.15);for(let i=0;i<n;i++)line(l+(r-l)*i/n+.012,l+(r-l)*(i+1)/n-.012,b,t,.075,.03,band)
   }else if(k==='a')prints.push([at((l+r)/2,.075),r-l,t-b,(b+t)/2,Math.atan2(-dz,dx),x])
  }
 }
 const parts=[]
 for(const pair of benches.values())pair.forEach((bench,fine)=>{const item=bench.end();for(const m of item.group.children){m.userData.fine=!!fine;parts.push(m)}})
 for(const m of parts){
  // 同じ種類の面は棟をまたいで材質を1つにする。
  if(shared.has(m.name)){m.material.dispose();m.material=shared.get(m.name);continue}
  shared.set(m.name,m.material)
  if(Object.hasOwn(looks,m.name))part(m.material,m.name)
 }
 for(const m of parts)if(m.userData.fine){
  m.geometry.computeBoundingSphere();const c=m.geometry.boundingSphere,{x,z}=m.parent.position,reach=c.radius+fineReach
  m.onBeforeRender=(_,__,camera)=>{if(!camera.isPerspectiveCamera)return;const p=camera.position,d=Math.hypot(p.x-x-c.center.x,p.y-c.center.y,p.z-z-c.center.z);m.geometry.setDrawRange(0,d>reach?0:Infinity)}
 }
 // 角を回り込む絵。左右で同じ図柄、並びは反転しない。
 let mat
 for(const [p,w,h,y,a] of prints){
  if(!mat){const tex=new T.CanvasTexture(null);tex.anisotropy=8;mat=light.material(10,tex,[1,1,1]);firstPrint(mat,tex,utageSidePrint)}
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.name='宴の側面の絵';m.position.set(p[0],y,p[1]);m.rotation.y=a;scene.add(m)
 }
 return parts
}

// 29-2の壁は、実測のゆがみで足元が最大1.6m前へふくらみ、板壁の前に元の写真の面が残る。板壁が覆う範囲のその面だけを外す。
export function backsFlush(meshes){
 const A=[-129,-385.65],L=26.754,D=[-.90642,.42237],bulge=(x,y,z)=>{const u=(x-A[0])*D[0]+(z-A[1])*D[1],o=-(x-A[0])*D[1]+(z-A[1])*D[0];return [u>-.1&&u<L+.1&&Math.abs(o)<1.7&&y>-.1&&y<5.8,o>.05,y>.15]}
 for(const m of meshes)m.traverse(q=>{
  const p=q.geometry?.attributes?.position,ix=q.geometry?.index;if(!p?.array||!ix?.array||q.userData.backsFlush)return
  q.userData.backsFlush=true;q.updateMatrixWorld();const e=q.matrixWorld.elements,I=ix.array;let n=0
  const at=i=>{const x=p.getX(i),y=p.getY(i),z=p.getZ(i);return bulge(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}
  for(let i=0;i<I.length;i+=3){const t=[at(I[i]),at(I[i+1]),at(I[i+2])];if(t.every(v=>v[0])&&t.some(v=>v[1])&&t.some(v=>v[2])){I[i+1]=I[i+2]=I[i];n++}}
  if(n)ix.needsUpdate=true
 })
}
