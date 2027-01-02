// 区域Fの館の外壁に付ける物の共用の道具。壁の面は、外向きの向き(nx,nz)と原点からの距離dで表す。
// s は壁沿いの座標（s=-nz*x+nx*z）。外から見て右が負になる。
export const iron=0x4b4c51
export function onWall(kit,ground,[nx,nz,d]){
  const yaw=Math.atan2(nx,-nz)
  const spot=(s,o)=>[nx*(d+o)-nz*s,nz*(d+o)+nx*s]
  // 壁沿いs0〜s1、高さy0〜y1、壁からの出o0〜o1の箱。
  const box=(s0,s1,y0,y1,o0,o1,c)=>{const [x,z]=spot((s0+s1)/2,(o0+o1)/2);kit.box(x,(y0+y1)/2,z,s1-s0,y1-y0,o1-o0,yaw,c)}
  const floor=s=>{const [x,z]=spot(s,.3);return ground(x,z)}
  // 鋼の戸。枠、戸当たりの隙間、縦長の引手、蝶番、下の沓摺。
  const doors=(a,b,top,leaves,c,sign,pull=.42,base=0)=>{
   const y=floor((a+b)/2)+base
   box(a-.05,b+.05,y,top+.05,-.05,.045,c===0?iron:0x5d6066)
   box(a,b,y,top,-.05,.052,0x2b2c30)
   const w=(b-a)/leaves
   for(let i=0;i<leaves;i++){
    const p=a+w*i+.008,q=a+w*(i+1)-.008
    box(p,q,y+.012,top-.008,-.05,.062,c)
    const inner=leaves>1&&i===0?q-.14:p+.14
    if(pull){box(inner-.035,inner+.035,y+.92,y+.92+pull,.05,.07,0x3a3b3f);box(inner-.012,inner+.012,y+.95,y+.89+pull,.07,.105,0x1f2023)}
    const hinge=leaves>1&&i===0?p+.012:q-.012
    for(const h of[.3,(top-y)/2,top-y-.3])box(hinge-.012,hinge+.012,y+h-.06,y+h+.06,.05,.075,0x6d7076)
   }
   box(a-.12,b+.12,top+.10,top+.13,-.05,.16,iron)
  }
  // 丸い竪樋と受け金物。
  const pipe=(s,y0,y1,r,c,o=.09)=>{const [x,z]=spot(s,o);kit.pipe([x,y0,z],[x,y1,z],r,c,'普通',10);for(let y=y0+.7;y<y1;y+=1.35)box(s-r-.025,s+r+.025,y,y+.03,-.02,o+r*.4,0x606268)}
  return {spot,box,floor,doors,pipe}
}
