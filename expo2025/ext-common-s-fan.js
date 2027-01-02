// 屋上の草の束。株はまわり全部に植わるが、画面に入るのは前だけなので、見る人を中心に8方向へ分け、画面の外の束を描かない。数m以内の株は、どの向きでも画面に掛かるので分けない。株の数、位置、形、色は変えない。
export const WAYS=8
const none={count:0,instanceMatrix:{count:0}}
export function fan(make,cap){
  // 1方向に偏っても入りきるよう、合計の余裕を2倍取る。それでもあふれた株は、となりの束へ入れる。
  const part=Array.from({length:WAYS},(_,i)=>make(Math.ceil(cap*.25),i))
  return {part,cap,
    pick(dx,dz){
      let n=0;for(const m of part)n+=m.count
      if(n>=cap)return none
      const k=Math.floor((Math.atan2(dz,dx)/(2*Math.PI)+1)*WAYS)%WAYS
      for(let i=0;i<WAYS;i++){const m=part[(k+(i&1?-(i+1>>1):i>>1)+WAYS)%WAYS];if(m.count<m.instanceMatrix.count)return m}
      return none
    }}
}
export const one=m=>{m.pick=()=>m;return m}
// 束に入った株を囲む球。葉先は半径の1.9倍まで開き、風でも揺れるので、その分を足す。
export function wrapSphere(m,sphere){
  const e=m.instanceMatrix.array;let ax=1/0,ay=1/0,az=1/0,bx=-1/0,by=-1/0,bz=-1/0,w=0
  for(let i=0;i<m.count;i++){const k=16*i,x=e[k+12],y=e[k+13],z=e[k+14],h=e[k+5];w=Math.max(w,Math.hypot(e[k],e[k+2]));ax=Math.min(ax,x);bx=Math.max(bx,x);ay=Math.min(ay,y);by=Math.max(by,y+h);az=Math.min(az,z);bz=Math.max(bz,z)}
  sphere.center.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);sphere.radius=Math.hypot(bx-ax,by-ay,bz-az)/2+2.1*w+.35
  return sphere
}
