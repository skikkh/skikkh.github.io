// 平面はすべて会場の X,Z(m)。元図の軸はここだけで変換し、描画・通行・台帳に同じ折線を渡す。
// 「右」は観客から見た舞台右。開いた門の中央は線分を作らない。
import {isleBlocksD} from './ext-f-isle-seats.js'
import {coolFence,coolRails} from './ext-cool-spot.js'
const frame=(x,z,c,s)=>([u,v])=>[x+u*c-v*s,z+u*s+v*c]
import {squareShadeBlocks} from './ext-e-square-shades.js'
const stage=frame(-797.72516712,-368.59151510,-.83121507,-.55595099)
import {domeBlocks} from './ext-paper-domes.js'
const north=frame(-17.092,-355.799,.95975052,.28085396)
import {groveBlocks} from './ext-grove-dining.js'
import {studioMastBlocks} from './ext-f-studio-side.js'
import {italyShadeBlocks} from './ext-f-italy-front.js'
import {plazaDiningBlocks} from './ext-f-plaza-dining.js'
import {usaTentBlocks} from './ext-usa-tents.js'
import {forestBlocks} from './ext-forest-seats.js'
import {courtBlocks} from './ext-west-shades.js'
import {binRowBlocks} from './ext-bin-row-shades.js'
import {westFrontBlocks} from './ext-i-west-front.js'
import {germanyBlocks} from './ext-germany-shades.js'
import {womenShadeBlocks} from './ext-women-shades.js'
import {plazaBenchBlocks,plazaLoadBlocks} from './ext-electric-plaza-seats.js'
import {queueTentBlocks} from './ext-philippine-tents.js'
import {romaniaTentBlocks} from './ext-romania-tent.js'
import {omanShadeBlocks} from './ext-oman-shades.js'
import {rearTentBlocks} from './ext-robot-rear-tents.js'
import {squareBenchBlocks} from './ext-e-square-seats.js'
import {isleBlocks} from './ext-commons-isle-seats.js'
import {westSquareBlocks} from './ext-west-square-seats.js'
import {shopTerraceBlocks} from './ext-i-shop-terrace.js'
import {vendorBlocks} from './ext-vendor-rest.js'
import {eastPlazaBlocks} from './ext-east-plaza-seats.js'
import {ringEastBlocks} from './ext-ring-east-seats.js'
import {kansaiBlocks} from './ext-kansai-shades.js'
import {dutchBlocks} from './ext-dutch-shades.js'
import {octagonBlocks} from './ext-octagon-shades.js'
import {liftBlocks} from './ext-lift-dining.js'
import {sumitomoBenchBlocks} from './ext-sumitomo-benches.js'
import {ukShadeBlocks} from './ext-uk-shades.js'
import {spainShadeBlocks} from './ext-spain-shades.js'
import {saudiShadeBlocks} from './ext-saudi-shades.js'
import {thatchBlocks} from './ext-thatch-shades.js'
import {australiaBlocks} from './ext-australia-shades.js'
import {kuwaitBlocks,kuwaitSeatBlocks} from './ext-kuwait-parasols.js'
import {romaniaBlocks,romaniaSeatBlocks,romaniaDiningBlocks} from './ext-romania-seats.js'
import {bedBlocks,binBlocks,shinpoBlocks} from './ext-shinpo-seats.js'
const market=frame(-462.411,-168.344,.98878098,.14937262)
import {yardBlocks} from './ext-belgium-yard.js'
const n=Math.hypot(.775496,.631353)
import {canadaSeatBlocks} from './ext-h-canada-plaza.js'
const alley=frame(609.7478,-74.8318,-.775496/n,-.631353/n)
import {fenceBlocks} from './ext-arena-fence.js'
const line=(id,area,kind,place,uv,extra={})=>({id,area,kind,points:uv.map(place),h:2,...extra})
const domeWalls=domeBlocks.map((q,i)=>({id:'PD'+(i+1),kind:'built',...q}))
const shore=(first,last)=>[first,last].map(i=>{const x=i*2.82-409;return [x,200.5+.292*x]})
import {civilBlocks} from './ext-g-civil.js'
// scenery.js の3段桟で、中心が通行域に残っていた区間だけ。曲面で近似せず既設と同じ接線を使う。
// 78番の横断・01番の分岐は延長しない。屋上の手すりは別の階。
import {miraiRailBlocks} from './ext-i-mirai-entry.js'
import {foreRailBlocks} from './ext-i-mirai-fore.js'
import {yardFenceBlocks} from './ext-i-yard.js'
import {nomoYardBlocks} from './ext-i-nomo-yard.js'
import {serviceYardBlocks} from './ext-i-service-yard.js'
import {northRoadBlocks} from './ext-i-north-road.js'
import {nttRearBlocks} from './ext-i-ntt-rear.js'
import {nomoStoneBlocks} from './ext-i-nomo-stones.js'
import {rearYardBlocks} from './ext-i-rear-yard.js'
import {shadeBlocks} from './ext-plaza-shades.js'
function railEnds(prefix,r,first,last){
 const step=2*Math.PI/612,m=(r*step+.01)/2
 const rows=[]
 for(let i=first;i<=last;i++){
   const angle=step*(i+.5),c=Math.cos(angle),s=Math.sin(angle)
   rows.push({id:prefix+i,kind:'built',arc:true,h:1.0625,points:[[r*c+m*s,r*s-m*c],[r*c-m*s,r*s+m*c]]})
 }
 return rows
}
import {eastYardBlocks} from './ext-j-yard.js'
import {eastLotBlocks} from './ext-j-lots.js'
import {gateBlocks} from './ext-j-gate.js'
import {chargerBlocks} from './ext-j-charger.js'
import {biogasBlocks} from './ext-j-biogas.js'
import {guestCourtBlocks} from './ext-j-court.js'
// 調整室裏。既存 arc の10枚目の端から判定だけの区間を経て、植え込みの内側で測量列に戻す。
// 終端は高さ1.2mの反射が曲がる直前。端の外側の通路を横断しない。
const norm=Math.hypot(.8328,.5535),yard=frame(-717.6,-453.7,.8328/norm,.5535/norm)
import {pasonaBlocks} from './ext-b-pasona-yard.js'
import {wasseBlocks} from './ext-b-wasse-yard.js'
import {benchBlocks} from './ext-b-benches.js'
import {ringBoxBlocks} from './ext-b-lawn-details.js'
import {westDoorBlocks} from './ext-b-west-doors.js'
import {pergolaBlocks} from './ext-b-pergola.js'
import {gateSeatBlocks} from './ext-b-gate-seats.js'
import {lawnShadeBlocks} from './ext-b-lawn-shades.js'
import {diningBlocks} from './ext-wind-dining.js'
import {roomWalls} from './ext-r-slats.js'
import {postKitWalls} from './ext-r-post-kit.js'
import {trailerWalls} from './ext-r-trailer.js'
function wing(id,sign,deltas,stop){
 const p=(d,q=0)=>yard([(81.2+q)*Math.sin(sign*d/81.2),62.2-(81.2+q)*Math.cos(d/81.2)])
 const points=[p(21.27),...deltas.map((q,i)=>p(i===10?stop:(i+11)*1.985,q))]
 return {id,points,kind:'yard',area:11,h:1.22,bridge:p(19.85)}
}
// 西のD-7降車場。gate-approach.js の柱と同じ単位回転。黄線横断と第1交通ターミナルの既設ベルトは含めない。
const d7Norm=Math.hypot(.83236,.55424)
import {eastBlocks} from './ext-arena-east.js'
const d7=frame(-589.42,-286.1,-.83236/d7Norm,-.55424/d7Norm)
import {polandBlocks} from './ext-f-poland.js'
import {yardFBlocks} from './ext-f-singapore-yard.js'
// 9月に帯の見えた乗降場寄りだけを結ぶ。それ以外は正射画像から個々の台座位置を採る。
const dropLine=[-136,-134.30,-132.30,-130.40,-128.50,-126.45]
import {northBlocks} from './ext-arena-north.js'
const dropPosts=[
 [-136.15,106.82],[-134.30,106.75],[-132.85,106.70],[-131.35,106.80],[-129.35,106.80],[-127.95,106.95],[-126.30,106.75],[-124.52,106.80],[-123.10,106.90],
 [-134,108.45],[-132.10,108.65],[-130.65,108.50],[-128.62,108.60],[-127.10,108.50],[-125.30,108.65],[-123.45,108.75],
 [-131.35,112.40],[-129.65,112.60],[-128.25,112.75],[-127.10,112.50],[-125.40,112.70],
 [-135.45,116.45],[-134.35,116.80],[-132.55,116.55],[-130.95,116.65],[-128.95,116.65],[-127.10,116.50],[-125.55,116.80],[-123.80,116.45],
 [-124.50,119.00],[-122.70,119.15]
]
export const fences=[
 ...arborBlocks.map((q,i)=>({id:'WR'+(i+1),kind:'built',...q})),
 line('WD1',12,'stanchion',d7,[[-136,118.97],[-126.45,118.97]],{h:.925,stands:[...dropLine.map(u=>[u,118.97]),...dropPosts].map(d7),linked:dropLine.length}),
 wing('FY1',-1,[0,-.182,-.241,-.346,-.396,-.513,-.572,-.660,-.716,-.836,-.950],41.90),
 wing('FY2',1,[0,.083,-.010,-.130,-.262,-.398,-.540,-.620,-.815,-.925,-1.260],42.49),
 line('AR1',0,'screen',stage,[[7.412,3.49],[8.44,3.50],[19.63,13.51],[22.08,13.53]],{face:1}),
 line('AR2',0,'leaf',stage,[[30,13.53],[31.58,13.53],[31.58,3.5]],{face:1}),
 ...eastBlocks.map((q,i)=>({id:'AE'+(i+1),kind:'built',...q})),
 line('AL1',0,'screen',stage,[[-46.267,3.49],[-47.11,3.49],[-58.21,13.52],[-60.55,13.52]],{face:-1}),
 line('AL2',0,'leaf',stage,[[-67.65,13.52],[-69.65,13.52],[-69.74,1.12],[-73.02,1.12]],{face:-1}),
 // Kaze-47。出口側は地上の箱の反射と天端を分け、横桟のない角をv=1.07まで戻す。
 line('AB1',1,'screen',stage,[[-84.69,1.07],[-85.42,1.07],[-85.42,-26.23],[-84.44,-26.32],[-84.44,-45.25]]),
 ...eastCourtBlocks.map((q,i)=>({id:'JC'+(i+1),kind:'built',...q})),
 // 292-0、292-4の白い支柱、黄色いひも、札。臨時の線だけ独立して外せる。
 line('AB2',7,'cord',stage,[[-87.42,-4.58],[-85.69,-5.07]],{h:.71}),
 ...eastYardBlocks.map((q,i)=>({id:'JY'+(i+1),kind:'built',...q})),
 ...eastLotBlocks.map((q,i)=>({id:'JL'+(i+1),kind:'built',...q})),
 ...gateBlocks.map((q,i)=>({id:'JG'+(i+1),kind:'built',...q})),
 ...chargerBlocks.map((q,i)=>({id:'JBC'+(i+1),kind:'built',...q})),
 ...biogasBlocks.map((q,i)=>({id:'JBG'+(i+1),kind:'built',...q})),
 ...guestCourtBlocks.map((q,i)=>({id:'JCW'+(i+1),kind:'built',...q})),
 line('AW1',2,'mesh',stage,[[47.13,30.77],[49.46,30.77],[49.46,55.40],[46.76,55.40]]),
 // Kaze-84と反対側のKaze-40。両脇の白い幕は固定。輪付きの中央は開放時にだけ取り外す。
 line('AW2',2,'sheet',stage,[[46.76,55.40],[46.73,57.48]],{startPost:false}),
 line('AW3',6,'partition',stage,[[46.73,57.48],[46.76,62.91]],{h:1.97}),
 ...civilBlocks.map((q,i)=>({id:'GF'+(i+1),kind:'built',...q})),
 line('AW4',2,'sheet',stage,[[46.76,62.91],[46.81375,64.93390]],{endPost:false}),
 line('WE1',1,'mesh',stage,[[-120.34,-29.85],[-120.34,-29.27],[-114.93,-29.27],[-114.97,-40.76],[-120.34,-40.88]]),
 // Kaze-44。戸の根元は閉鎖時の反射列を利用。見えている二枚は開放時の向きにする。
 line('WL2',1,'mesh',stage,[[-114.97,-40.76],[-110.74,-40.77]],{h:1.20,startPost:false,posts:[2.24]}),
 line('WL3',1,'swing',stage,[[-110.74,-40.77],[-113.18,-39.06]],{h:1.20,startPost:false}),
 line('WL4',1,'swing',stage,[[-104.87,-40.61],[-101.90,-40.59]],{h:1.20,sign:true,hinge:'WL1'}),
 line('WL1',1,'mesh',stage,[[-104.76,-40.77],[-84.44,-40.75]],{h:1.20,posts:[2,4,6,8,10,12,14,16,18]}),
 // 手前と東の辺は ext-b-west-doors.js の網の柵が受け持つ。奥の一辺だけ残す。
 line('WM1',3,'mesh',market,[[33.45,6.70],[27.39,6.70]]),
 ...fenceBlocks.map((q,i)=>({id:'AF'+(i+1),kind:'built',...q})),
 // RL-out26〜28。5月10日の駐車場側は開放。両側の框と、赤色舗装の脇の高い網を分けた。
 line('NR1',4,'mesh',north,[[86.41,-23.92],[124.47,-23.72]],{h:1.20,startPost:false}),
 line('NR2',4,'mesh',north,[[128.94,-23.86],[128.94,-14.40],[137.75,-14.29]],{h:1.20}),
 ...northBlocks.map((q,i)=>({id:'AN'+(i+1),kind:'built',...q})),
 // 赤色舗装側の高網は西の棟から離し、黒い柱と紅色の壁の間を通す。間の歩行口を横断しない。
 line('NR3',4,'mesh',north,[[86.33,-10.71],[86.41,-23.92]],{h:1.8}),
 line('NR4',4,'swing',north,[[124.47,-23.72],[126.50,-23.71]],{h:1.20,startPost:false}),
 ...polandBlocks.map((q,i)=>({id:'FP'+(i+1),kind:'built',...q})),
 ...yardFBlocks.map((q,i)=>({id:'FS'+(i+1),kind:'built',...q})),
 line('NR5',4,'swing',north,[[130.35,-24.49],[128.44,-23.73]],{h:1.20}),
 ...miraiRailBlocks.map((q,i)=>({id:'ME'+(i+1),kind:'built',...q})),
 ...foreRailBlocks.map((q,i)=>({id:'MF'+(i+1),kind:'built',...q})),
 ...yardFenceBlocks.map((q,i)=>({id:'IY'+(i+1),kind:'built',...q})),
 ...rearYardBlocks.map((q,i)=>({id:'IR'+(i+1),kind:'built',...q})),
 ...nomoStoneBlocks.map((q,i)=>({id:'IS'+(i+1),kind:'built',...q})),
 ...nttRearBlocks.map((q,i)=>({id:'IR'+(i+1),kind:'built',...q})),
 ...northRoadBlocks.map((q,i)=>({id:'IN'+(i+1),kind:'built',...q})),
 ...serviceYardBlocks.map((q,i)=>({id:'IV'+(i+1),kind:'built',...q})),
 ...nomoYardBlocks.map((q,i)=>({id:'IN'+(i+1),kind:'built',...q})),
 ...shadeBlocks.map((q,i)=>({id:'PS'+(i+1),kind:'built',...q})),
 // Kaze-05〜07。団体休憩所C海側の最終柱から見学通路の角まで。二つの折返しの間は伸縮柵。
 line('WN1',5,'low',stage,[[63.11574,334.47917],[62.28,336.35],[62.34,363.14]],{h:.77,startPost:false}),
 line('WN2',8,'fold',stage,[[61.91,363.14],[61.92,369.97],[61.94,376.76]],{h:1.12}),
 line('WN3',5,'low',stage,[[62.39,376.76],[62.39,378.75],[60.75994,378.74178]],{h:1.12,endPost:false}),
 // 主柵終端を共用して道路沿いへ。海側の白い帯の外縁に沿い、紅白の吹流しを越えた最後の反射位置で止める。
 line('WN4',5,'air',stage,[[60.75994,378.74178],[60.91,382.74],[60.88,398.74],[60.89,410.74],[60.84,416.74]],{h:2.343,startPost:false}),
 // Orika 17の円から求めた画角と正射画像の舗装端。v=430.74から4間だけ曲線を追える。
 // 先の道路の黒柵の像と重なるところまで。角柱の重複を避け、WN4の最後の1本を共用。
 line('WN5',5,'air',stage,[[60.84,416.74],[60.84,430.74],...Array.from({length:4},(_,j)=>{
   const a=2*(j+1)/22.1
   return [60.84+22.1*(Math.cos(a)-1),430.74+22.1*Math.sin(a)]
 })],{h:2.343,startPost:false}),
 // Kaze-42・43。白い機器箱は休憩所の外。手前の低い銀柵は既設の休憩所端から1.9m離す。
 line('WA1',2,'portable',stage,[[49.46,35.28],[53.67,35.20],[53.68,41.33],[49.46,41.49]],{h:1.065}),
 line('WA2',2,'mesh',stage,[[58.53,23.02],[61.23,23.02],[61.25,29.95]],{h:2.25}),
 ...lawnShadeBlocks.map((q,i)=>({id:'BL'+(i+1),kind:'built',...q})),
 ...gateSeatBlocks.map((q,i)=>({id:'BS'+(i+1),kind:'built',...q})),
 ...pergolaBlocks.map((q,i)=>({id:'BG'+(i+1),kind:'built',...q})),
 ...ringBoxBlocks.map((q,i)=>({id:'BX'+(i+1),kind:'built',...q})),
 ...westDoorBlocks.map((q,i)=>({id:'BW'+(i+1),kind:'built',...q})),
 ...benchBlocks.map((q,i)=>({id:'BL'+(i+1),kind:'built',...q})),
 ...wasseBlocks.map((q,i)=>({id:'BW'+(i+1),kind:'built',...q})),
 ...pasonaBlocks.map((q,i)=>({id:'BP'+(i+1),kind:'built',...q})),
 ...diningBlocks.map((q,i)=>({id:'WD'+(i+1),kind:'built',...q})),
 line('WA3',2,'mesh',stage,[[61.25,29.95],[61.31,31.20],[62.13,31.20]],{h:1.96,startPost:false}),
 // 海側の扉は通常の来場者向けの閉鎖状態。前の規制帯は写真にある三本だけで別扱い。
 line('WA4',2,'low',stage,[[62.13,31.20],[62.13,31.46]],{h:.98,startPost:false,endPost:false}),
 line('WA5',9,'pair',stage,[[62.13,31.46],[62.13,33.44]],{h:.98}),
 line('WA6',2,'low',stage,[[62.13,33.44],[62.13,38.47],[62.51154,40.45034]],{h:.98,startPost:false,endPost:false}),
 ...artworkBlocks.map((q,i)=>({id:'AA'+(i+1),kind:'built',...q})),
 line('WA7',10,'belt',stage,[[61.13,31.15],[61.13,33.24]],{h:.74}),
 ...domeWalls,
 // 既設の旧護岸手すりは柱間の中心線だけを補う。段床ほか別の施設へは延ばさない。
 {id:'SW1',kind:'built',points:shore(0,45),h:1.16},
 ...groveBlocks.map((q,i)=>({id:'GD'+(i+1),kind:'built',...q})),
 ...studioMastBlocks.map((q,i)=>({id:'FS'+(i+1),kind:'built',...q})),
 ...italyShadeBlocks.map((q,i)=>({id:'FI'+(i+1),kind:'built',...q})),
 ...plazaDiningBlocks.map((q,i)=>({id:'FD'+(i+1),kind:'built',...q})),
 ...squareShadeBlocks.map((q,i)=>({id:'ES'+(i+1),kind:'built',...q})),
 ...usaTentBlocks.map((q,i)=>({id:'UT'+(i+1),kind:'built',...q})),
 ...shinpoBlocks.map((q,i)=>({id:'SH'+(i+1),kind:'built',...q})),
 ...bedBlocks.map((q,i)=>({id:'BDB'+(i+1),kind:'built',...q})),
 ...isleBlocksD.map((q,i)=>({id:'ISL'+(i+1),kind:'built',...q})),
 ...romaniaBlocks.map((q,i)=>({id:'RMW'+(i+1),kind:'built',...q})),
 ...romaniaSeatBlocks.map((q,i)=>({id:'RMB'+(i+1),kind:'built',...q})),
 ...romaniaDiningBlocks.map((q,i)=>({id:'RMD'+(i+1),kind:'built',...q})),
 ...binBlocks.map((q,i)=>({id:'BP'+(i+1),kind:'built',...q})),
 ...kuwaitSeatBlocks.map((q,i)=>({id:'KB'+(i+1),kind:'built',...q})),
 ...kuwaitBlocks.map((q,i)=>({id:'KW'+(i+1),kind:'built',...q})),
 ...binRowBlocks.map((q,i)=>({id:'BRP'+(i+1),kind:'built',...q})),
 ...westFrontBlocks.map((q,i)=>({id:'IWF'+(i+1),kind:'built',...q})),
 ...rearTentBlocks.map((q,i)=>({id:'RBT'+(i+1),kind:'built',...q})),
 ...romaniaTentBlocks.map((q,i)=>({id:'RMT'+(i+1),kind:'built',...q})),
 ...omanShadeBlocks.map((q,i)=>({id:'OMS'+(i+1),kind:'built',...q})),
 ...queueTentBlocks.map((q,i)=>({id:'PHT'+(i+1),kind:'built',...q})),
 ...plazaBenchBlocks.map((q,i)=>({id:'EPB'+(i+1),kind:'built',...q})),
 ...plazaLoadBlocks.map((q,i)=>({id:'EPU'+(i+1),kind:'built',...q})),
 ...womenShadeBlocks.map((q,i)=>({id:'WMS'+(i+1),kind:'built',...q})),
 ...germanyBlocks.map((q,i)=>({id:'GMS'+(i+1),kind:'built',...q})),
 ...squareBenchBlocks.map((q,i)=>({id:'SQB'+(i+1),kind:'built',...q})),
 ...isleBlocks.map((q,i)=>({id:'CBI'+(i+1),kind:'built',...q})),
 ...westSquareBlocks.map((q,i)=>({id:'WSQ'+(i+1),kind:'built',...q})),
 ...shopTerraceBlocks.map((q,i)=>({id:'STB'+(i+1),kind:'built',...q})),
 ...vendorBlocks.map((q,i)=>({id:'VR'+(i+1),kind:'built',...q})),
 ...eastPlazaBlocks.map((q,i)=>({id:'EPS'+(i+1),kind:'built',...q})),
 ...ringEastBlocks.map((q,i)=>({id:'REI'+(i+1),kind:'built',...q})),
 ...kansaiBlocks.map((q,i)=>({id:'KSP'+(i+1),kind:'built',...q})),
 ...dutchBlocks.map((q,i)=>({id:'DSQ'+(i+1),kind:'built',...q})),
 ...octagonBlocks.map((q,i)=>({id:'OCS'+(i+1),kind:'built',...q})),
 ...liftBlocks.map((q,i)=>({id:'LFD'+(i+1),kind:'built',...q})),
 ...saudiShadeBlocks.map((q,i)=>({id:'SAS'+(i+1),kind:'built',...q})),
 ...spainShadeBlocks.map((q,i)=>({id:'ESP'+(i+1),kind:'built',...q})),
 ...ukShadeBlocks.map((q,i)=>({id:'UKS'+(i+1),kind:'built',...q})),
 ...thatchBlocks.map((q,i)=>({id:'EMS'+(i+1),kind:'built',...q})),
 ...sumitomoBenchBlocks.map((q,i)=>({id:'SMB'+(i+1),kind:'built',...q})),
 ...australiaBlocks.map((q,i)=>({id:'AUP'+(i+1),kind:'built',...q})),
 ...courtBlocks.map((q,i)=>({id:'WC'+(i+1),kind:'built',...q})),
 ...forestBlocks.map((q,i)=>({id:'FS'+(i+1),kind:'built',...q})),
 {id:'SE1',kind:'built',points:shore(201,220),h:1.16},
 ...roomWalls.map((q,i)=>({id:'RR'+(i+1),kind:'built',...q})),
  ...postKitWalls.map((q,i)=>({id:'RP'+(i+1),kind:'built',...q})),
  ...trailerWalls.map((q,i)=>({id:'RT'+(i+1),kind:'built',...q})),
 ...[coolFence,...coolRails].map((points,i)=>({id:'CS'+(i+1),kind:'built',points,h:i?.82:2.45})),
 ...railEnds('RE',306.95,87,93),...railEnds('RW',306.95,267,276),...railEnds('RO',337.1,274,276),
 // E33 の銀柵は棟の詳細モデルと同時に出入りする。脚は幅54cm、格子本体は長さ2m。
 ...canadaSeatBlocks.map((q,i)=>({id:'CC'+(i+1),kind:'built',...q})),
 line('EG1',-1,'alley',alley,[[-16.9,7.35],[-16.9,9.35]],{h:1}),
 ...yardBlocks.map((q,i)=>({id:'BY'+(i+1),kind:'built',...q})),
 ...[7.65,9.05].map((v,i)=>line('EG'+(i+2),-1,'alley',alley,[[-17.17,v],[-16.63,v]],{h:.031}))
]
export const clearance=f=>f.kind==='fold'?.41:f.kind==='partition'?.40:f.kind==='sheet'?.32:f.kind==='leaf'?.335:f.kind==='alley'?.245:.27
import {eastCourtBlocks} from './ext-j-southeast.js'
// 銀柵の横脚と三つの台座。芯の通行判定を一律に太くすると、横脚の間まで通れなくなる。
export const cordHeight=t=>.651-.544*t*(1-t)
import {artworkBlocks} from './ext-arena-artwork.js'
export function supports(f,length){
 if(f.kind==='belt')return [0,length/2,length]
 if(f.kind!=='portable')return []
 const n=Math.round(length/2),w=length/n
 return Array.from({length:n},(_,j)=>[j*w+.30,(j+1)*w-.30]).flat()
}
export function* contactParts(f){
 // 細いテープの芯と、直径約33cmの台座を別々に処理する。外したテープの跡は通行可能。
 if(f.stands)for(const [x,z]of f.stands)yield {i:1,x,z,a:0,b:0,r:.377,foot:true}
 for(let i=1;i<f.points.length;i++){
  const [x,z]=f.points[i-1],[u,v]=f.points[i],a=u-x,b=v-z,L=Math.hypot(a,b)
  yield {i,x,z,a,b,r:clearance(f)}
  if(f.kind==='cord')for(const t of [0,1])yield {i,x:x+t*a,z:z+t*b,a:0,b:0,r:.374,foot:true}
  for(const t of supports(f,L)){
   const m=f.kind==='belt'?.145:.228
   const X=x+t*a/L,Z=z+t*b/L
   yield {i,x:X+b*m/L,z:Z-a*m/L,a:-2*b*m/L,b:2*a*m/L,r:f.kind==='belt'?.35:.253,leg:true}
  }
 }
}
import {arborBlocks} from './ext-wind-arbor.js'
export function fenceContacts(hasAlley=()=>false,visible=()=>true){
 const cells=new Map()
 const key=(i,j)=>i+j*512
 for(const f of fences)for(const {x,z,a,b,r} of contactParts(f)){
   const u=x+a,v=z+b
   const s={x,z,a,b,inv:1/(a*a+b*b||1),r2:r*r,alley:f.kind==='alley',toggle:f.area===12||f.area>=6&&f.area<=10?f.area:0}
   for(let j=Math.floor((Math.min(z,v)-r)/16);j<=Math.floor((Math.max(z,v)+r)/16);j++)
    for(let k=Math.floor((Math.min(x,u)-r)/16);k<=Math.floor((Math.max(x,u)+r)/16);k++){
     const t=key(k,j)
     if(!cells.has(t))cells.set(t,[])
     cells.get(t).push(s)
    }
 }
 return function blocked(x,z,from){
   const list=cells.get(key(Math.floor(x/16),Math.floor(z/16)))
   if(!list)return false
   for(let i=0;i<list.length;i++){
    const q=list[i],dx=x-q.x,dz=z-q.z,t=Math.max(0,Math.min(1,(dx*q.a+dz*q.b)*q.inv))
    const d=(dx-t*q.a)**2+(dz-t*q.b)**2
    if(d>q.r2)continue
    if(q.alley&&!hasAlley()||q.toggle&&!visible(q.toggle))continue
    // 詳細表示や復帰の瞬間に脚に重なっていた場合。同じ側へ抜ける一歩だけ許す。
    if(from){
      const a=from.x-q.x,b=from.z-q.z,u=Math.max(0,Math.min(1,(a*q.a+b*q.b)*q.inv))
      const X=a-u*q.a,Z=b-u*q.b
      if(d>X*X+Z*Z+1e-9&&X*(dx-t*q.a)+Z*(dz-t*q.b)>=-1e-9)continue
    }
    return true
   }
   return false
 }
}
