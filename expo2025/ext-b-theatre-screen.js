// よしもと館の屋外舞台の南にある楽屋の囲い。3Dでは四方とも暗い青灰色の壁だった。
// 協会の360度実写 565-2・3、567-1で、東の面は緑と白の太い縦縞、道に向く南の面は白、東の足元の低い箱は濃い緑だと確かめた。
// 縞の幅は写真の見える角度と距離から約1.02m。東の面を15等分し、南の角を緑で始める。
// 壁の形と高さ4.2mは既存のまま、1.5cm手前に面を重ねる。写真に写らない西、北、内側は変えていない。
import {workbench} from './facility-kit.js'
const SW=[-353.2,-63.2],SE=[-345.6,-61],NE=[-341.3,-75.7]
const low=[[-344.6,-64.3],[-342.5,-63.7],[-338.6,-76.9]]
const green=0x1c7a45,white=0xe3e7e8,deep=0x1f4a3b
export function theatreScreen(scene,light,ground){
 const kit=workbench(scene,light,'よしもと館の楽屋の囲い',-346,-68,14,ground)
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 // 面 a→b を外（進む向きの左）へ out だけずらす。
 const shift=(a,b,out)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l*out,z=-(b[0]-a[0])/l*out;return [[a[0]-x,a[1]-z],[b[0]-x,b[1]-z]]}
 const y=Math.min(ground(...SE),ground(...SW))
 {
  const [a,b]=shift(SE,NE,.02)
  for(let i=0;i<15;i++)kit.strip(mix(a,b,i/15),mix(a,b,(i+1)/15),y,y+4.24,.05,i%2?white:green)
 }
 {
  const [a,b]=shift(SW,SE,.02)
  for(let i=0;i<8;i++)kit.strip(mix(a,b,i/8+.0006),mix(a,b,(i+1)/8-.0006),y,y+4.24,.05,white)
 }
 for(const [p,q]of [[low[0],low[1]],[low[1],low[2]]]){const [a,b]=shift(p,q,.02);kit.strip(a,b,y,y+1.42,.05,deep);kit.strip(a,b,y+1.36,y+1.45,.07,0x18382e)}
 kit.slab([[-344.6,-64.3],[-342.5,-63.7],[-338.6,-76.9],[-341.0,-76.6]],y+1.40,y+1.43,0x275443)
 return kit.end()
}
