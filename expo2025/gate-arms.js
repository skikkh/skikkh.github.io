// 大阪・関西万博 東西ゲート。会期点群、Panasonic 建築設計REPORT vol.54 p.13、照明学会2026照明施設賞の外観・内観。
// 灯列は両門とも場内側と広場側に1列ずつ。東の高さは内観で中央柱の頭と細柱の頭が同じ高さに写ることから
// 求め、床から見て-x端へ高くなる。西の場内側の高さと位置は夜景からの推定(±0.15m)。
const eastBays=[45.94,33.94,21.94,9.94,-2.06,-14.04,-26.04,-38.04,-50.04]
const westBays=Array.from({length:13},(_,i)=>(i-6)*11.835)
const eastHeight=x=>3.5-.0098*(x+2.06)
const sort=a=>a.sort((p,q)=>p-q)
const east=[
  [-8.58,eastHeight,[-58.07,-53.59,-48.6,-46.61,-41.64,-38.12,-34.62,-29.62,-26.13,-22.62,-17.63,-14.12,-10.61,-5.61,-2.11,1.38,6.36,9.89,13.37,18.36,21.86,25.36,30.37,33.84,37.33,42.35,45.86,47.85,52.82,57.8],eastBays.map(x=>x+1.75)],
  [8.55,eastHeight,sort([-58.1,57.86,...eastBays.flatMap(x=>[x===-50.04?-53.58:x-5,x,x+5])].filter(x=>x>-58.2&&x<57.9)),eastBays.map(x=>x+6)]
]
const westPosts=[-71.23,-66.2,-64.38,-59.38,-54.39,-52.55,-47.54,-42.54,-40.71,-35.71,-30.7,-28.89,-23.89,-18.88,-17.05,-12.06,-7.03,-5.22,-0.22,4.78,6.61,11.59,16.61,18.44,23.43,28.44,30.27,35.26,40.26,42.11,47.09,52.09,53.91,58.91,63.92,65.75,70.74]
const west=[
  [8.58,()=>2.58,westPosts,westPosts.slice(1).flatMap((x,i)=>x-westPosts[i]<2.5?[(x+westPosts[i])*.5]:[])],
  [-7.42,()=>2.55,sort(westBays.flatMap(x=>[x-3.61,x-.2,x+3.21]).filter(x=>Math.abs(x)<71.6)),westBays.slice(0,-1).map(x=>x+1.51)]
]
export function gateArms({spec,box,lip,led,barrier}){
  const rows=spec.key===117?east:west
  const grey=0xc7c7c1
  for(const [z,level,posts,cuts]of rows){
    for(const x of posts){
      const y=level(x),h=y-.113
      box(x,h*.5,z,.15,h,.15,0xd7d7d2)
      box(x,y-.057,z,.092,.112,.085,grey)
      box(x,y-.112,z,.15,.005,.10,0x939795)
      barrier(x,z,.15,.15)
    }
    // 横材は1スパンごとに切れ、約0.1mの隙間に金具が見える。外形130×130mmのH形、細部は公表断面図の比率。
    const first=posts[0]-.075,last=posts.at(-1)+.075
    const ends=[first,...sort(cuts.filter(x=>x>first+.4&&x<last-.4)),last]
    for(let i=1;i<ends.length;i++){
      const a=ends[i-1]+(i>1?.05:0),b=ends[i]-(i<ends.length-1?.05:0)
      const x=(a+b)*.5,y=level(x),roll=Math.atan2(level(b)-level(a),b-a),len=(b-a)/Math.cos(roll)
      const beam=(put,dy,dz,w,h,d,color)=>put(x-dy*Math.sin(roll),y+dy,z+dz,w,h,d,color,0,0,roll)
      beam(box,.009,0,len,.007,.121,grey)
      for(const side of [-1,1]){
        beam(box,0,side*.062,len,.130,.006,grey)
        beam(lip,.053,side*.055,len,.009,.008,0xa9aba9)
        beam(lip,-.057,side*.056,len,.007,.007,0xb4b6b4)
      }
      beam(box,.021,0,len,.017,.042,0x878882)
      beam(led,.046,0,len-.01,.032,.032,0xfff3d7)
      if(i<ends.length-1)lip(ends[i],level(ends[i])-.012,z,.104,.052,.07,0x5a5d60)
      // 下面の光は細柱の頭で途切れる。
      const stops=[a,...posts.filter(q=>q>a-.08&&q<b+.08),b]
      for(let j=1;j<stops.length;j++){
        const p=stops[j-1]+(j>1?.085:.012),q=stops[j]-(j<stops.length-1?.085:.012)
        if(q-p<.06)continue
        const c=(p+q)*.5
        box(c,level(c)-.002,z,q-p,.015,.097,0x8c8d87,0,0,roll)
        led(c,level(c)-.031,z,q-p,.042,.092,0xffedcf,0,0,roll)
      }
    }
  }
}
