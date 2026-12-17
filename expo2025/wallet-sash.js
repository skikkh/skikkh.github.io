// 022・17-3。赤青の縦材は別の実体なので再描画しない。3-17-1の外周と06OC95881Eの側面。
import {edgeFrames} from './edge-frames.js'
export function walletSash(meshes,light){
 const pose=[89.36450816,-199.88702676,.98723227,.15928732]
 const faces=[]
 for(const [j,l,m,r,depth] of [[46,-7.5086,-6.667,-5.8084,.068],[14,-5.7097,-4.91,-4.0095,.07],[20,-.3103,.493,1.3897,.074]]){
  const b=1.078,t=2.429
  const metal=[.381,.417,.45],sill=[.491,.522,.553]
  faces.push({pose,runs:[[j,j+1]],range:[l,r,b,t],depth,glass:[.131,.162,.184],
   ribs(strip){
    strip(l,l+.041,b,t,metal,.011)
    strip(r-.043,r,b,t,metal,.011)
    strip(l+.041,r-.043,b,b+.044,sill,.026)
    strip(l+.041,r-.043,t-.039,t,metal,.008)
    strip(m-.053,m+.045,b+.044,t-.039,metal,-.004)
    strip(m-.018,m+.021,b+.044,t-.039,sill,.012,-.009)
    // 端の窓でのみ読める斜材。交点を同一平面にしない。
    if(j===46){
     const a=l+.496,z=r-.426
     for(const side of [0,1]){
      const height=x=>b+.058+(t-b-.109)*(side?x-a:z-x)/(z-a)
      const d=side?.055:.032
      strip(a,z,x=>height(x)-.012,x=>height(x)+.012,side?[.535,.567,.579]:metal,d,d-.014)
     }
    }
   }
  })
 }
 edgeFrames(meshes,light,'3-17-1','第16便022 側面の窓3組',17,faces)
}
