// インドネシア館の塔の間の前の屋根（31群）。館内の部品が出る近さでは、元の屋根が外れて透明なガラスになり、輪の上や上空から中が丸見えだった。
// 実物は光を通す淡い波板（館内の写真では明るく透け、輪の上からの動画と360度実写では白い波板）。上から見た時だけ見える片面の波板を、館内の屋根の骨の上に重ねる。
// 塗りは離れて見る形（ext-c-indonesia-roof.js の tipSheet）と同じ式。館内からの見え方は変えない。
import {registerPart,part} from './ext-c-one.js'
import {tipSheet} from './ext-c-indonesia-roof.js'
import {workbench} from './facility-kit.js'
import {at} from './ext-c-indonesia-recess.js'
// 館内の屋根の骨（indonesia-visit.js の ridge）と同じ勾配。骨の太さ8.2cmより上に置く。t は奥から先端、s は棟から軒。
export const LIFT=.10,cover=(t,s)=>[-.86-.12*t+s*(6.72-6.24*t),10.17+LIFT+.04*t-.137*Math.abs(s)*(1-t),41.15+t*17.62-.05*s*(1-t)]
// 裏は描かない。館内から見上げた空と光を隠さないため。材質の side で片面にすると塗りの式が1種類増えるので、式の中で捨てる。
registerPart('前の屋根',`
      if(!gl_FrontFacing)discard;
      {vec2 tipGrid=P.xz-vec2(-124.228,-194.357);float garudaU=-.88621*tipGrid.x+.46329*tipGrid.y,garudaD=-.46329*tipGrid.x-.88621*tipGrid.y;
      ${tipSheet}
      gloss=.05;}`)
export function sheet(){
 const P=[],F=[],N=8,S=[-1,-.5,0,.5,1],w=S.length
 for(let i=0;i<=N;i++)for(const s of S){const [u,y,d]=cover(i/N,s),[x,z]=at(u,d);P.push([x,y,z])}
 for(let i=0;i<N;i++)for(let j=0;j<w-1;j++){const k=i*w+j;F.push(k,k+1,k+w,k+w,k+1,k+w+1)}
 // 上を向く並びにそろえる。
 const [a,b,c]=F.slice(0,3).map(i=>P[i]);if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)for(let i=0;i<F.length;i+=3)[F[i+1],F[i+2]]=[F[i+2],F[i+1]]
 return [P,F]
}
export function indonesiaTip(scene,light,ground){
 const [X,Z]=at(-1,50),kit=workbench(scene,light,'インドネシア館の前の屋根の波板',X,Z,16,ground),[P,F]=sheet()
 kit.surface(P,F,0xb6bec2,'前の屋根')
 const item=kit.end();for(const m of item.group.children){part(m.material,'前の屋根');m.castShadow=false}
 return item
}
