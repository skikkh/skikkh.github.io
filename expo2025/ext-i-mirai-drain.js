// 三菱未来館の前、広場との境の溝にある、コンクリートの桝のふた3枚。協会の360度実写 153・154 の床の真上図。
// 位置は点字ブロックの線（tactile.js）からの距離1.685mで決めた。2地点で一致（1.68mと1.69m）。溝は ext-i-grounds.js、格子のふたは設備の担当の表。
import {workbench} from './facility-kit.js'
// [X, Z]、向き、一辺
export const boxes=[[501.66,-31.457],[514.2,-33.12],[527.09,-34.83]],turn=-.1319,size=.634
export function miraiDrain(scene,light){
 const kit=workbench(scene,light,'三菱未来館の前の溝の桝のふた',514.4,-33.1,14,()=>0)
 const c=Math.cos(turn),s=Math.sin(turn),pale=0xb4b7b9,lid=0xa3a7aa,dark=0x3c3f41
 for(const [X,Z] of boxes){
  const at=(u,v,y)=>[X+u*c-v*s,y,Z+u*s+v*c]
  // 角を落とした四角
  const ring=(a,r)=>[[-a+r,-a],[a-r,-a],[a,-a+r],[a,a-r],[a-r,a],[-a+r,a],[-a,a-r],[-a,-a+r]]
  const flat=(p,y,k)=>{const F=[];for(let i=2;i<p.length;i++)F.push(0,i,i-1);kit.surface(p.map(([u,v])=>at(u,v,y)),F,k)}
  const h=size/2,R=ring(h,.02)
  R.forEach((p,i)=>{const q=R[(i+1)%R.length];kit.surface([at(...p,-.01),at(...q,-.01),at(...q,.022),at(...p,.022)],[0,2,1,0,3,2],pale)})
  flat(R,.022,pale);flat(ring(h-.045,.035),.0226,dark);flat(ring(h-.052,.032),.0232,lid)
  for(const u of [-.13,.13])flat(ring(.055,.012).map(([a,b])=>[u+a*.26,b]),.0238,dark)
 }
 return kit.end()
}
