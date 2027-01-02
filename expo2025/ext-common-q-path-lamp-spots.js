// 静けさの森の足元灯の置き場所（共通部品Q）。形は ext-common-q-path-lamp.js。
// 早い段階で読み込まれるので、ほかの部品を読み込まない（読み込むと初期化の順が崩れて起動しない）。
// [前の位置, 写真で確かめた位置]
const moved=[[32.053,-85.925,30.16,-84.18],[21.767,-81.24,20.44,-80.97],[17.147,-76.813,16.31,-76.58],[-11.323,-78.432,-13.53,-78.19],[-6.888,-74.32,-8.53,-74.3],[-20.475,-75.911,-18.96,-75.91],
  // 測量点群の床では舗装の上だったので、灯の向きの反対へ縁の外まで下げた2本
  [-23.868,-99.334,-24.44,-99.17],[43.305,-108.93,43,-108.93]]
// 前の一覧に無かった、写真で確かめた3本 [x, z, 道への向き]
const added=[[27.1,-79.63,.05,-1],[-1.31,-77.27,.15,.99],[18.34,-67.73,0,1]]
// 灯の一覧を直し、変わった灯の周りだけ、地面に焼いた明るさ（上位5ビット）を同じ式で計算し直す。
export function forestLamps(plan,landscape){
  const spot=([a,b,c,d])=>[Math.round((a+.32*c)*10),Math.round((b+.32*d)*10)],changed=[]
  for(const [x,z,p,q] of moved){
    const l=plan.lights.find(v=>v[0]===x&&v[1]===z)
    if(!l)continue
    changed.push(spot(l));l[0]=p;l[1]=q;changed.push(spot(l))
  }
  for(const l of added){plan.lights.push([...l]);changed.push(spot(l))}
  const lamps=plan.lights.map(spot),seen=new Set()
  for(const [cx,cz] of changed){const near=lamps.filter(([x,z])=>Math.abs(x-cx)<151&&Math.abs(z-cz)<151);for(let j=cz-75;j<=cz+75;j++)for(let i=cx-75;i<=cx+75;i++){
    if((i-cx)**2+(j-cz)**2>5625||i<-660||i>860||j<-1660||j>-340)continue
    const k=4*(i+660+(1660+j)*1521)+3
    if(k>=landscape.length||seen.has(k))continue
    seen.add(k)
    let d=Infinity
    for(const [x,z] of near)d=Math.min(d,(i-x)**2+(j-z)**2)
    landscape[k]=(landscape[k]&7)|8*Math.round(31/(1+d*.0109))
  }}
}
