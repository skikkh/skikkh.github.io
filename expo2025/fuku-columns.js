// 86-5 W76。RL-out54・55と点群で揃う広場側の柱。
// X、Z、天端の高さ、屋根のX・Z方向の勾配。既存の天蓋下面に合わせて柱頭を切る。
const posts=[
  [-341.74,69.597,4.4047,-1.0943,-1.5826],
  [-345.381,72.089,4.5595,-0.9043,-0.656],
  [-344.035,73.44,2.4946,-0.8897,-0.6276],
  [-345.417,75.975,2.9312,-0.9286,-0.1508],
  [-345.594,81.787,5.6163,-0.3725,-0.2199],
  [-346.868,84.862,4.9329,-0.0047,-0.4914],
  [-343.545,84.391,4.2728,-0.3873,-0.2144],
  [-340.512,85.839,2.6111,-0.6272,0.0193],
  [-344.503,89.337,2.7275,-0.0034,-0.4889]
]
export function fukuColumns(kit){
  const radius=.057,sides=12
  const points=[],faces=[]
  for(const [x,z,h,u,v] of posts){
    const start=points.length
    for(let i=0;i<sides;i++){
      const angle=2*Math.PI*i/sides
      const a=radius*Math.cos(angle),b=radius*Math.sin(angle)
      points.push([x+a,-.026,z+b],[x+a,h+u*a+v*b+.002,z+b])
      const p=start+2*i,q=start+2*((i+1)%sides)
      faces.push(p,p+1,q,q,p+1,q+1)
    }
    kit.collide([x-radius,z],[x+radius,z],2*radius)
  }
  kit.surface(points,faces,0xede9dc,'鋼板')
}
