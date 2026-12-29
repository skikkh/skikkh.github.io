// 第228回の低詳細と近景の組。別の専用表示と干渉する区画と負荷の大きい組は遠方から要求しない。
// 外形の元データは1区画3万面以下・圧縮合計750KiB以内。通常の近景と同じ解放経路を使う。
const eligible=new Set('1 3 7 13 18 19 20 24 25 26 29 30 34 35 38 50 57 64 66 68 70 71 73 80 82 84 86'.split(' '))
export function distantFacade(){
 let last=null,confirmed=null
 return function choose(groups,selected,camera,count,mobile,allow,target,loading){
  if(!allow||camera.position.y>75){last=confirmed=null;return}
  const m=camera.matrixWorldInverse.elements,p=camera.projectionMatrix.elements
  const visible=(g,center)=>{
   let value=0
   for(const {min:a,max:b} of g.boxes){
    const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5
    const depth=-(m[2]*x+m[6]*y+m[10]*z+m[14])
    const w=b.x-a.x,h=b.y-a.y,d=b.z-a.z
    if(!center){
     // 保守的に、外接球が完全に視野外の棟だけを後回しにする。
     const r=.5*Math.hypot(w,h,d)
     if(depth+r<=0)continue
     const tx=Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])
     if((tx-r)*p[0]<=depth+r)return 1
     continue
    }
    if(depth<35||h<4||depth>(mobile?212:315))continue
    const u=(m[0]*x+m[4]*y+m[8]*z+m[12])*p[0]/depth
    const v=(m[1]*x+m[5]*y+m[9]*z+m[13])*p[5]/depth
    const keep=g===confirmed
    if(Math.abs(u)>(keep ? .72 : .5)||Math.abs(v)>(keep ? .78 : .62))continue
    const width=(Math.abs(m[0])*w+Math.abs(m[8])*d)*p[0]/depth
    const height=h*p[5]/depth
    if(width<.14||height<.075)continue
    const score=Math.min(.8,width)*Math.min(.45,height)/(1+6*u*u+v*v)*(keep?1.6:1)
    value=Math.max(score,value)
   }
   return value
  }
  let best=null,score=0
  for(const g of groups){
   if(g.d>(mobile?151:242))break
   // 13は外壁2枚、PCでは縮小後もミップマップ込みで約96 MiB。携帯専用の縮小版だけを使う。
   if(!mobile&&g.key==='13')continue
   if(g.d<(mobile?88:150)||g.hi&&!g.hi.exteriorOnly||g.exteriorRetry>performance.now()||!eligible.has(g.key)||selected.includes(g)||g.retryAt>performance.now())continue
   const s=visible(g,true)
   if(s>score){score=s;best=g}
  }
  // 2回の近景選択で正面が一致したときだけ。旋回して通り過ぎる棟は追加しない。
  if(best!==last){last=best;confirmed=null;return}
  if(!best){confirmed=null;return}
  if(selected.length>=count){
   // 手前・直行先・読み込み中は確保し、携帯では空き枠だけを使う。
   if(mobile)return
   let i=selected.length-1
   for(;i>0;i--){
    const g=selected[i]
    if(g!==target&&g!==loading&&g.d>64&&!visible(g,false))break
   }
   if(i<1)return
   selected.splice(i,1)
  }
  selected.push(best)
  confirmed=best
  return best
 }
}
