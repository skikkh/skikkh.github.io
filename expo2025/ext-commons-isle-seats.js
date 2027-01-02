// コモンズBとコモンズCの間、植え込みの島に沿う木の長椅子12台と、西の島の白い片持ちの傘2張（1張は畳んだ姿）。
// 協会の360度実写 62・63・64・65・68（5地点）の脚の足元を、両館の壁の角と旗の位置を基準に解いた。
import {workbench} from './facility-kit.js'
import {sunned,benchRows} from './ext-common-p-bench.js'
import {edgeParasols,parasols} from './ext-common-p-parasol.js'
const deg=Math.PI/180
// [X,Z,長手の角度（度）]。角材4本とU字の脚の型（63番と64番の木口の継ぎ目3本で確認）。
export const isleBenches=[[-170.43,-120.53,30],[-168.70,-119.47,20],[-163.30,-116.05,30],[-161.15,-115.55,0],[-155.10,-118.62,27.1],[-150.18,-118.70,-32],
 [-124.63,-119.23,-8.5],[-122.09,-119.37,12.1],[-120.17,-117.85,55.8],[-118.26,-116.13,28.9],[-104.69,-117.19,7.5],[-102.77,-117.70,-15.1]]
// [支柱X,Z,支柱から布の中心への角度（度）,高さの倍率]。開いた1張は62-3と63-0、畳んだ1張は62-3から。
export const isleParasol=[-164.72,-117.99,233.2,.92],isleFolded=[-168.64,-119.74,160]
const box=(x,z,a,u,v)=>{const c=Math.cos(a*deg),s=Math.sin(a*deg);return [[-u,-v],[u,-v],[u,v],[-u,v],[-u,-v]].map(([p,q])=>[x+p*c-q*s,z+p*s+q*c])}
export const isleBlocks=[...isleBenches.map(([x,z,a])=>({points:box(x,z,a,.89,.2),h:.44})),
 ...[isleParasol,isleFolded].map(([x,z,a])=>({points:box(x+.25*Math.cos(a*deg),z+.25*Math.sin(a*deg),a,.31,.56),h:.4}))]
export function isleSeats(scene,light,ground){
  const X=-137,Z=-118,set=workbench(scene,light,'コモンズBの前の長椅子',X,Z,36,ground).end()
  benchRows(set.group,light,isleBenches.map(([x,z,a])=>[x-X,z-Z,a*deg,'K',sunned,ground(x,z)]),{name:'コモンズBの前・木の長椅子',auto:true,open:true})
  const at=([x,z,a,h=1])=>[x-X,ground(x,z),z-Z,a*deg,1,h],open=[at(isleParasol)]
  edgeParasols(set.group,light,open,[at([...isleParasol.slice(0,3)])],'コモンズBの前・白い片持ちの傘','half')
  parasols(set.group,light,'fold',[at(isleFolded)],'コモンズBの前・畳んだ傘')
  return set
}
