// EXPOメッセ「WASSE」（ワッセ）の上段の壁、外へ開いた黒い軒、側面の銀色の金属板。
// 協会の360度実写 567-1、569-2、571-3、573-4 で、正面は上段まで同じ割り石、その上に外へ傾いた黒い板の軒が回り、側面は縦に継ぐ銀色の金属板だと確かめた。
// 軒の高さ約1.7mと張り出し約0.8mは573-4の端の見え方から。側面の板の幅0.9mは567-1から（誤差0.1m前後）。南の側面と裏は写真に写らず、北の側面と同じと推定。
// 座標は messe.js の局所座標。x は正面に沿い、z の負が裏。
import {sheet} from './join.js'
export function wasseShell(S,stone,L){
 const {box,metal}=S,silver=0xaeb4b8,seam=0x7d848a,F=-6.412,B=-64.578
 const roof=z=>10.943+(z-F)*(10.943-9.088)/(F-B)
 const rake=Math.atan((10.943-9.088)/(F-B)),band=1.7,out=.8
 // 正面の上段は下段と同じ割り石。下段の屋根との境に影の目地。
 stone(-L/2,7.86,-6.52,L,3,.24,0xffffff)
 box(-L/2,6.60,-6.36,L-.1,.09,.12,0x1d1f22)
 // 側面。下段は高さ一定、上段は屋根の勾配に沿う。
 const skin=S.light.material(9,null,[.62,.645,.665])
 for(const [x,s]of [[-L,-1],[0,1]]){
  metal(x-s*.147,3.217,-32.574,.294,6.601,64.065,silver)
  const a=[x+s*.004,6.4,F],b=[x+s*.004,roof(F),F],c=[x+s*.004,roof(B),B],d=[x+s*.004,6.4,B]
  sheet(S,s>0?[a,d,c,b]:[a,b,c,d],skin)
  // 縦の継ぎ目。立ち上がった細い線と、足元の水切り。
  for(let z=-.9;z>B;z-=.9){
   const h=z>F?6.5:roof(z)-.1
   metal(x+s*.008,h/2+.06,z,.022,h-.12,.026,seam)
  }
  metal(x+s*.02,.09,-32.57,.05,.18,64.06,0x565c61)
  metal(x+s*.02,6.545,-3.3,.07,.1,6.5,0x8b9297)
  metal(x+s*.016,(6.5+roof(F))/2,F,.05,roof(F)-6.5,.09,0x8b9297)
 }
 // 外へ傾いた軒。正面、両側面、裏を一続きに回す。
 const dark=S.light.material(9,null,[.111,.112,.113])
 const under=(x,z,k)=>[x,roof(z)-band,z],top=(x,z)=>[x,roof(z)+.07,z]
 const low=[[-L-.01,F+.02],[.01,F+.02],[.01,B-.02],[-L-.01,B-.02]],high=[[-L-out,F+out],[out,F+out],[out,B-out],[-L-out,B-out]]
 for(let i=0;i<4;i++){
  const j=(i+1)%4,p=under(...low[i]),q=under(...low[j]),r=top(...high[j]),t=top(...high[i])
  sheet(S,[p,q,r,t],dark)
  // 天端の笠木。屋根の縁まで。
  sheet(S,[t,r,[low[j][0],roof(low[j][1])+.07,low[j][1]],[low[i][0],roof(low[i][1])+.07,low[i][1]]],dark)
 }
 // 正面の軒の板の継ぎ目と、上下の見切り
 const lean=Math.atan(out/(band+.07)),len=Math.hypot(out,band+.07),y=roof(F)-band/2+.035,z=F+.02+out/2
 for(let i=1;i<24;i++)metal(-L*i/24,y,z+.004,.016,len-.03,.012,0x2a2d31,0,lean)
 metal(-L/2,roof(F+out)+.075,F+out,L+2*out+.02,.05,.06,0x3b3f44)
 metal(-L/2,roof(F)-band,F+.03,L+.04,.05,.05,0x24272b)
 for(const s of [0,1]){
  const x=s?out:-L-out
  metal(x,(roof(F)+roof(B))/2+.075,(F+B)/2,.06,.05,F-B+2*out,0x3b3f44,0,-rake)
 }
}
