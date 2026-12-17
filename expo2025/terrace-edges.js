import {workbench} from './facility-kit.js'
const centers={"136": [77.761, -153.564, 0.9959250700333852, 0.09018456009205095], "137": [18.464, -207.375, 0.23615400053580626, -0.971715641548974]}
// 17-2と18-0。既設の階段や斜路、細い縦材には手を加えない。
function make(n){
 const [X,Z,c,s]=centers[n],at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
 function build(scene,light,ground){
  const kit=workbench(scene,light,'移管施設 '+n,X,Z,n===136?18:11,ground)
  const line=(a,b,v,low,hi,depth,col)=>kit.strip(at(a,v),at(b,v),low,hi,depth,col)
  function rim(a,b,d,low,hi,col){
   for(const x of [a,b-.075])line(x,x+.075,d,low+.076,hi-.076,.105,col)
   line(a,b,d,hi-.076,hi,.098,col)
   line(a,b,d,low,low+.076,.132,col)
  }
  if(n===136){
   // 北面の庇下と隣接する2階窓。入口の段差と斜路は残す。
   rim(2.041,3.691,-4.681,.237,2.391,0x787a79)
   for(const [a,b] of [[4.779,6.451],[6.562,8.234],[10.179,11.852]]){
    rim(a,b,-4.682,1.197,2.969,0x807e7c)
    rim(a,b,-4.682,5.045,6.817,0x898784)
   }
   // 森側。下段は原形状に外周位置が残る2組に限定。
   for(const [a,b]of [[-13.338,-11.539],[-7.94,-6.141],[-2.542,-.743]]){
    rim(a,b,7.438,5.045,6.817,0x7b7e7c)
    if(a>-10)rim(a,b,7.438,1.197,2.969,0x727674)
   }
  }else{
   // 赤青の面を回り込んだ反対側。既存の庇と壁の間にある矩形の縁のみ。
   for(const [a,b]of [[-5.75,-4.03],[-.347,1.373]])rim(a,b,-3.89,.731,2.776,0x776f66)
   for(const [a,b]of [[-3.959,-2.239],[-2.168,-.448],[1.444,3.164]])rim(a,b,-3.89,1.568,2.968,0x888883)
  }
  const item=kit.end()
  item.update=p=>{item.group.visible=Math.hypot(p.x-X,p.z-Z,p.y)<72}
  return item
 }
 return {build}
}
export const terraceEdges=[136,137].map(make)
