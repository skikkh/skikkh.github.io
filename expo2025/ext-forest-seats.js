// 文明の森の向かい、植え床に沿って並ぶ木の長椅子24台と、白い片持ちの傘6張。
// 協会の360度実写 27-0・28-0・28-1・28-2・29-1・29-2（3地点）と空中写真の植え床の縁を、一度に解いて位置と向きを決めた。写真とのずれは中央値0.7画素、ほとんどが5画素以内。
import {isleSeatsD} from './ext-f-isle-seats.js'
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols,parasolCrowd} from './ext-common-p-parasol.js'
import {binShades,bedSeats} from './ext-shinpo-seats.js'
import {kuwaitShades} from './ext-kuwait-parasols.js'
import {romaniaShades} from './ext-romania-seats.js'
import {westShades} from './ext-west-shades.js'
import {binRowShades} from './ext-bin-row-shades.js'
import {westSquareSeats} from './ext-west-square-seats.js'
import {eastPlazaSeats,eastFlowerSeats,eastTowerSeats,eastWestSeats,eastStoreSeats} from './ext-east-plaza-seats.js'
import {shopTerrace} from './ext-i-shop-terrace.js'
import {ringEastSeats} from './ext-ring-east-seats.js'
import {kansaiSeatShades} from './ext-kansai-shades.js'
import {luxFrontShades} from './ext-lux-shades.js'
import {dutchSquare} from './ext-dutch-shades.js'
import {octagonSets} from './ext-octagon-shades.js'
import {liftDining} from './ext-lift-dining.js'
import {ukShadeSet} from './ext-uk-shades.js'
import {spainShadeSet} from './ext-spain-shades.js'
import {saudiShadeSet} from './ext-saudi-shades.js'
import {thatchSet} from './ext-thatch-shades.js'
import {sumitomoSeats} from './ext-sumitomo-benches.js'
import {vendorRest} from './ext-vendor-rest.js'
import {isleSeats} from './ext-commons-isle-seats.js'
import {squareSeats} from './ext-e-square-seats.js'
import {germanyShades} from './ext-germany-shades.js'
import {electricPlaza} from './ext-electric-plaza-seats.js'
import {philippineQueue} from './ext-philippine-tents.js'
import {romaniaFrontTent} from './ext-romania-tent.js'
import {omanShadeSet} from './ext-oman-shades.js'
import {robotRear} from './ext-robot-rear-tents.js'
import {womenShades} from './ext-women-shades.js'
import {australiaShades} from './ext-australia-shades.js'
const deg=Math.PI/180,X=129,Z=131
// [X,Z,長手の角度（度）]。角材4本とU字の脚の型（28-1の天面の溝3本、28-0の脚で確認）。
export const forestBenches=[[130.46,135.03,129.7],[131.35,135.96,124.3],[132.32,136.57,130.4],[133.34,137.08,122.4],[134.46,137.53,128.5],[135.54,138.79,142.1],
 [136.09,140.23,147.1],[136.46,141.58,151.3],[137.49,142.66,147.3],[138.29,143.71,147.9],[138.89,144.83,149.1],[139.15,145.97,146.9],
 [127.26,128.43,51.6],[127.14,126.47,55.8],[128.13,128.01,47.6],[126.15,126.61,64.0],[126.84,123.10,115.7],[122.03,118.10,20.5],
 [124.27,118.08,163.4],[118.72,115.71,75.6],[119.71,115.06,67.9],[120.59,114.80,71.4],[119.71,118.20,71.9],[128.56,122.45,5.7]]
// [支柱X,Z,支柱から布の中心への角度（度）]。最後の2本は1つの重しに並んで立つ。
export const forestParasols=[[129.36,128.47,63],[126.65,124.63,282],[137.64,140.82,148],[140.51,145.66,148],[119.72,117.80,148],[120.15,117.75,246]]
const loads=[...forestParasols.slice(0,4),[119.93,117.78,148]]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const forestBlocks=[...forestBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),...loads.map(([x,z,a])=>({points:box(x,z,a,.56,.56),h:.4}))]
export function forestSeats(scene,light,ground){
  parasolCrowd(scene,light)
  kuwaitShades(scene,light,ground)
  binShades(scene,light,ground)
  romaniaShades(scene,light,ground)
  bedSeats(scene,light,ground)
  isleSeatsD(scene,light,ground)
  westShades(scene,light,ground)
  australiaShades(scene,light,ground)
  binRowShades(scene,light,ground)
  westSquareSeats(scene,light,ground)
  eastPlazaSeats(scene,light,ground)
  eastFlowerSeats(scene,light,ground)
  eastTowerSeats(scene,light,ground)
  eastWestSeats(scene,light,ground)
  shopTerrace(scene,light,ground)
  eastStoreSeats(scene,light,ground)
  vendorRest(scene,light,ground)
  isleSeats(scene,light,ground)
  squareSeats(scene,light,ground)
  germanyShades(scene,light,ground)
  electricPlaza(scene,light,ground)
  ringEastSeats(scene,light,ground)
  kansaiSeatShades(scene,light,ground)
  luxFrontShades(scene,light,ground)
  dutchSquare(scene,light,ground)
  octagonSets(scene,light,ground)
  liftDining(scene,light,ground)
  sumitomoSeats(scene,light,ground)
  thatchSet(scene,light,ground);ukShadeSet(scene,light,ground);spainShadeSet(scene,light,ground);saudiShadeSet(scene,light,ground)
  philippineQueue(scene,light,ground);romaniaFrontTent(scene,light,ground);omanShadeSet(scene,light,ground)
  robotRear(scene,light,ground)
  womenShades(scene,light,ground)
  const set=workbench(scene,light,'文明の森の向かいの長椅子と傘',X,Z,24,ground).end(),at=([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg]
  benchRows(set.group,light,forestBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'文明の森の向かい・木の長椅子',auto:true,open:true})
  edgeParasols(set.group,light,forestParasols.map(at),loads.map(at),'文明の森の向かい・白い傘')
  return set
}
