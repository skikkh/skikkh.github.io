// 東ゲートの店舗棟（46番の棟。u は北向き、v は通り向き）の前の、コンクリートの斜路2本、階段、細い手すり。区域I。
// 位置と高さは公式VR 151番（溝蓋4枚で向きを解き直した。(467.51,-.25) off 52.68）の画素から読み、150番と大阪市の空中写真で確かめた。
// 前は、縁台の縁から0.3mの所に厚みだけの板が立ち、上を歩く面が無かった。
const DARK=0x25252c,WALL=0xc3c1ba,CAP=0xd3d2ca,FLOOR=0x969591,MAT=0xd9ae6c
export const deck=.509,lip=4.073,outer=6.90
// 低い端の u と、上る向き。2本は休み場をはさんで向かい合う。
export const ramps=[[15.0,1],[-.6,-1]]
export const long=14.5,rise=11,curbEnd=12.55
export const floorAt=t=>deck*Math.min(1,Math.max(0,t/rise))
export const wallTop=t=>.09+floorAt(t)*.98
const curbTop=t=>.10+floorAt(t)*1.08
export const stair=[2.27,4.46]
const step=1.155
export function shopFront({block,quad},a,b){
  // 上の線が斜めの板。左右の高さが違う。
  const slab=(l,r,y,Y,z,Z,side,top)=>{
    quad([l,-.02,Z],[r,-.02,Z],[r,Y,Z],[l,y,Z],side);quad([l,y,Z],[r,Y,Z],[r,Y,z],[l,y,z],top)
    quad([r,-.02,z],[l,-.02,z],[l,y,z],[r,Y,z],side)
    quad([l,-.02,z],[l,-.02,Z],[l,y,Z],[l,y,z],side);quad([r,-.02,Z],[r,-.02,z],[r,Y,z],[r,Y,Z],side)
  }
  const wire=(l,r,y,Y,z)=>{const h=.006
    quad([l,y-h,z+h],[r,Y-h,z+h],[r,Y+h,z+h],[l,y+h,z+h],DARK);quad([l,y+h,z+h],[r,Y+h,z+h],[r,Y+h,z-h],[l,y+h,z-h],DARK);quad([r,Y-h,z-h],[l,y-h,z-h],[l,y+h,z-h],[r,Y+h,z-h],DARK)
  }
  const lines=[.045,.29,.53,.70],post=(u,z,y,h=.80)=>block(u-.012,u+.012,y-.02,y+h,z-.028,z+.028,DARK)
  for(const [low,way]of ramps){
    // t は低い端からの距離。u の小さい側を必ず左にする。
    const run=(t,T,f)=>{const p=low+way*t,q=low+way*T;return way>0?f(p,q,t,T):f(q,p,T,t)}
    const part=(t,T,top,z,Z,side,cap)=>run(t,T,(l,r,p,q)=>slab(l,r,top(p),top(q),z,Z,side,cap))
    part(0,rise,wallTop,outer-.2,outer,WALL,CAP);part(rise,long,wallTop,outer-.2,outer,WALL,CAP)
    part(long-.2,long,wallTop,lip+.03,outer-.2,WALL,CAP)
    part(0,rise,curbTop,5,5.2,WALL,CAP);part(rise,curbEnd,curbTop,5,5.2,WALL,CAP)
    run(.02,rise,(l,r,p,q)=>{const y=t=>.012+(deck-.012)*t/rise;quad([l,y(p),outer-.2],[r,y(q),outer-.2],[r,y(q),5.2],[l,y(p),5.2],FLOOR)})
    run(rise,curbEnd,(l,r)=>quad([l,deck,outer-.2],[r,deck,outer-.2],[r,deck,5.2],[l,deck,5.2],FLOOR))
    run(curbEnd,long-.2,(l,r)=>quad([l,deck,outer-.2],[r,deck,outer-.2],[r,deck,lip],[l,deck,lip],FLOOR))
    // 斜路の下り口と、縁台の上がり口の警告の帯
    run(-.42,-.12,(l,r)=>block(l,r,.004,.012,5.25,6.65,MAT))
    run(12.6,13.8,(l,r)=>block(l,r,deck,deck+.007,3.62,3.92,MAT))
    // 外の壁の目地、型枠の筋、丸い穴の跡
    const n=Math.round(long/step),pitch=long/n
    for(let i=0;i<=n;i++){
      const t=i===0?.05:i===n?long-.05:i*pitch,u=low+way*t,y=wallTop(t)
      post(u,outer-.1,y)
      if(i&&i<n)block(u-.006,u+.006,-.01,y-.004,outer,outer+.0025,0x7f7d77)
      if(i===n)break
      for(const k of [.32,.80]){const s=(i+k)*pitch;block(low+way*s-.003,low+way*s+.003,-.01,wallTop(s)-.006,outer,outer+.0015,0xa8a69f)}
      for(const k of [.10,.90]){const s=(i+k)*pitch,x=low+way*s,h=wallTop(s)-.14;if(h>.08)block(x-.013,x+.013,h-.013,h+.013,outer,outer+.002,0x6b6964)}
    }
    for(const h of lines)for(const [t,T]of [[.05,rise],[rise,long-.05]])run(t,T,(l,r,p,q)=>wire(l,r,wallTop(p)+h,wallTop(q)+h,outer-.1))
    // 折れて縁台へ向かう短い手すり
    for(const z of [lip+.16,5.45])post(low+way*(long-.1),z,wallTop(long))
    run(long-.106,long-.094,(l,r)=>{for(const h of lines)block(l,r,wallTop(long)+h-.006,wallTop(long)+h+.006,lip+.16,outer-.1,DARK)})
    const m=Math.round(curbEnd/step),gap=(curbEnd-.12)/m
    for(let i=0;i<=m;i++){const t=.06+i*gap;post(low+way*t,5.1,curbTop(t))}
    for(const h of lines)for(const [t,T]of [[.06,rise],[rise,curbEnd-.06]])run(t,T,(l,r,p,q)=>wire(l,r,curbTop(p)+h,curbTop(q)+h,5.1))
  }
  // 縁台の手すり。細い平鋼の柱と4本の線。
  for(const [u,v]of [[a,-21.38],[-20.07,-14.61],[-12.96,stair[0]],[stair[1],27.38],[28.98,b]]){
    const count=Math.round((v-u)/step),pitch=(v-u)/count
    for(let i=0;i<=count;i++){post(u+i*pitch,4.0,deck,.87);block(u+i*pitch-.03,u+i*pitch+.03,deck-.12,deck-.06,4.074,4.082,0x35353b)}
    for(const h of [.10,.34,.58,.82])wire(u,v,deck+h,deck+h,4.0)
  }
  // 休み場へ下りる黒い2段の階段
  const [l,r]=stair
  for(const [y,z]of [[.17,4.42],[.34,4.12]]){block(l+.03,r-.03,y-.03,y,z,z+.30,DARK)}
  for(const u of [l,(l+r)/2-.015,r-.03]){
    quad([u+.03,.0,4.74],[u+.03,.0,4.60],[u+.03,.47,4.08],[u+.03,.50,4.12],DARK);quad([u,.0,4.60],[u,.0,4.74],[u,.50,4.12],[u,.47,4.08],DARK)
    quad([u,.0,4.74],[u+.03,.0,4.74],[u+.03,.50,4.12],[u,.50,4.12],DARK)
  }
}
