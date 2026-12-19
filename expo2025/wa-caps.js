// 案内所正面。短辺の両端を使い、屋根外周までの距離だけ折り返す。
export function waCaps(box,points){
 for(const i of [1,3,5,7,9]){
  const [x,z]=points[i],[u,v]=points[i+1]
  const X=(x+u)/2,Z=(z+v)/2,a=Math.atan2(u-x,v-z)
  const nx=Math.cos(a),nz=-Math.sin(a),w=Math.hypot(u-x,v-z)
  const dx=X-190.230536,dz=Z+215.211237
  const side=dx*nz-dz*nx
  const depth=dx*nx+dz*nz-Math.sqrt(3.095**2-side**2)
  // 明色の上面と軒先への折り下げ。発光帯の前面には出さない。
  box(X-nx*(depth-.018)/2,3.539,Z-nz*(depth-.018)/2,depth+.018,.014,w,0xbebbb2,a)
  box(X+nx*.011,3.511,Z+nz*.011,.014,.042,w,0xa39e94,a)
 }
}
