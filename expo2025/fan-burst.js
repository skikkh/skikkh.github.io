// 水上の灯列から出る短い扇。正面と上空の門で位置合わせした光路。
// 変換/白い扇の測定.py。数値は世界座標ではなく舞台の (横,水面からの高さ,奥)。
// 外側の2筋は正面画角の外。上空から読めた散乱位置までに限る。
const lateral=[
 [52.3,3.60,-8.6],[52.1,3.60,4.0],[46.1,8.1,4.3],[45.2,9.9,11.3],
 [41.1,9.8,13.1],[39.4,8.6,19.0],[36.6,3.9,27.9],[16.0,3.6,7.2]
]
// 正面動画の点灯区間は0.033秒間隔で照合。左右の次に門の奥が光る。
// 公式のカット切替ではフェードさせず、暗く写った単独フレームは参照しない。
const fans=[
 [565.16,565.48,565.80,[1.,.914,.204]],
 [567.86,568.21,568.59,[.21,.866,.833]],
 [570.45,570.87,571.24,[.784,.714,1.]],
 [573.26,573.59,573.96,[.998,.903,.733]]
]
export function fanBurst(t,attrs,readFan){
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 let n=0
 const ray=(x,z,u,y,v,amplitude,c)=>{
   if(amplitude<.0004)return
   const dx=u-x,dy=y-.54,dz=v-z
   const l=Math.hypot(dx,dy,dz)
   attrs.origin.setXYZ(n,x,.54,z)
   attrs.tip.setXYZ(n,x+dx*1.29,.54+dy*1.29,z+dz*1.29)
   attrs.tint.setXYZ(n,c[0]*amplitude,c[1]*amplitude,c[2]*amplitude)
   attrs.width.setX(n,l*.0218)
   n++
 }
 for(let cue=0;cue<fans.length;cue++){
   const [a,b,d,col]=fans[cue]
   const power=readFan?.(t,cue)
   if(!power&&(t<a||t>d+.15))continue
   const wing=power?0:smooth((t-a)/.073)*smooth((b+.095-t)/.196)
   const core=power?power[1]:smooth((t-b+.058)/.083)*smooth((d+.079-t)/.172)
   for(let j=0;j<8;j++){
     const [u,y,v]=lateral[j]
     const m=j-3.5
     for(const side of [-1,1]){
       ray(side*(71.5-m*1.12),55.3,side*u,y,v,(power?power[side<0?0:2]:wing)*.71,col)
     }
     // 中央は、門の左右の柱に隠れる内側からの放射
     const spread=(71.5-u)*Math.sign(m)
     ray(m*1.12,59.2,spread,y,59.2-(55.3-v),core*.66,col)
   }
 }
 return n
}
