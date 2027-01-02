// デジタルウォレットパークの人工芝。開幕前の測量では植え込みだった所で、会期中は芝の上に株は無い（来場者6人の写真）。
// 人工芝、溝蓋の帯、西の柵の内側に重なる植え床と株だけを除く。手前の植え込みは残す。
const c=.987136,s=.159881
const inside=(x,z)=>{const a=x-95.55,b=z+257.62,u=a*c+b*s,v=b*c-a*s;return u>-6.5&&u<5.7&&v>-5.75&&v<10.4}
export function walletLawn(cells){
 for(const t of cells.values()){
  if(t.shadowOnly||t.x+8<86||t.x>104||t.z+8< -265||t.z>-245)continue
  // 測量に混じった土の盛り上がりが芝を突き抜けるので、高さも落とす。
  for(let i=0;i<1600;i++)if(inside(t.x+(i%40)/5,t.z+Math.floor(i/40)/5)){t.data[4*i+2]=0;if(t.data[4*i]&&t.interior)t.interior[i]=2}
  const limit=t.bankLimit
  t.bankLimit=rows=>{
   if(limit)rows=limit(rows)
   let next=0
   for(let i=0;i<rows.length;i+=9){
    if(inside(rows[i],rows[i+2]))continue
    if(i!==next)for(let j=0;j<9;j++)rows[next+j]=rows[i+j]
    next+=9
   }
   return next===rows.length?rows:rows.slice(0,next)
  }
 }
}
