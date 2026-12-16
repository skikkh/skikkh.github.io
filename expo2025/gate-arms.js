// 大阪・関西万博 東西ゲート。会期点群、Panasonic 建築設計REPORT vol.54 p.13。
// 横材の奥行、柱脚基準の中心高、支持位置。柱の軸は10cm格子、上下は15cm格子から推定。
const east=[[-8.58,4.3,[-58.07,-53.59,-48.6,-46.61,-41.64,-38.12,-34.62,-29.62,-26.13,-22.62,-17.63,-14.12,-10.61,-5.61,-2.11,1.38,6.36,9.89,13.37,18.36,21.86,25.36,30.37,33.84,37.33,42.35,45.86,47.85,52.82,57.8]]]
const west=[[8.58,2.58,[-71.23,-66.2,-64.38,-59.38,-54.39,-52.55,-47.54,-42.54,-40.71,-35.71,-30.7,-28.89,-23.89,-18.88,-17.05,-12.06,-7.03,-5.22,-0.22,4.78,6.61,11.59,16.61,18.44,23.43,28.44,30.27,35.26,40.26,42.11,47.09,52.09,53.91,58.91,63.92,65.75,70.74]]]
export function gateArms({spec,box,lip,led,barrier}){
  // 逆側は既存の誘導柵と支持材の取合いが未確定。従来の灯列を保つ。
  const rows=spec.key===117?east:west
  for(const [z,y,posts]of rows){
    const start=posts[0],end=posts.at(-1),span=end-start,center=(start+end)*.5
    // 外形130×130mmのH形。細部は公表断面図の比率。
    const grey=0xc7c7c1
    box(center,y+.009,z,span,.007,.121,grey)
    for(const side of [-1,1]){
      box(center,y,z+side*.062,span,.130,.006,grey)
      lip(center,y+.053,z+side*.055,span,.009,.008,0xa9aba9)
      lip(center,y-.057,z+side*.056,span,.007,.007,0xb4b6b4)
    }
    for(const x of posts){
      const h=y-.113
      box(x,h*.5,z,.15,h,.15,0xd7d7d2)
      box(x,y-.057,z,.092,.112,.085,grey)
      box(x,y-.112,z,.15,.005,.10,0x939795)
      barrier(x,z,.15,.15)
    }
    for(let i=1;i<posts.length;i++){
      const x=(posts[i-1]+posts[i])*.5,len=posts[i]-posts[i-1]
      box(x,y+.021,z,len,.017,.042,0x878882)
      box(x,y-.002,z,len-.15,.015,.097,0x8c8d87)
      led(x,y+.046,z,len-.01,.032,.032,0xfff3d7)
      led(x,y-.031,z,len-.15,.042,.092,0xffedcf)
    }
  }
}
