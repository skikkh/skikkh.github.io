// E06 ノモの国　館内の平面と歩行。
// 根拠は施主の展示平面図（JID 2024-10、9頁）。図の柱間260.6画素を9mとし、西側の実柱
// X486.71 Z3.81、北の三角の入口、東西の外壁で位置を合わせた。残差は約0.3〜0.6m。
// uは図の右（ほぼ南）、vは図の下（ほぼ西）。単位はm。
export const X0=486.6,Z0=3.65,CU=.02618,CV=.99966
export const toWorld=(u,v)=>[X0-CU*u-CV*v,Z0+CV*u-CU*v]
export const toPlan=(x,z)=>{const a=x-X0,b=z-Z0;return [CV*b-CU*a,-CV*a-CU*b]}
// 北の鏡面壁。nomo-fan.js の u(a,h,d) と同じ線を平面座標で表す。
export const north=(a,d=0)=>toPlan(504-.851*a+.525*d,-8.69+.525*a+.851*d)

// 前室。三角の入口は a=3.45〜4.53。
export const vestibule=[north(3.1,.3),[-7.52,-17.07],[-6.35,-15.44],[-9.139,-13.72],north(4.95,.3)]
export const pond=[[-9.139,-13.589],[-2.781,-17.43],[2.539,-9.087],[-3.819,-5.155]]
// 森と谷はひと続きの部屋。滝の奥の細長い部屋まで含む。
export const forest=[[-4.792,-21.154],[3.317,-26.214],[10.453,-26.214],[10.453,-23.684],[14.151,-23.684],
 [18.433,-19.402],[22.715,-19.402],[22.715,-11.811],[19.601,-11.811],[19.601,-10.449],[13.438,-10.449],
 [11.816,-12.85],[8.442,-12.85],[2.76,-9.35],[-2.56,-17.57]]
// 360度の映像室は角の丸い面。縦横8.45m・7.56m、指数2.95は図の輪郭四点から。
export const sky={u:31.706,v:-13.927,a:8.45,b:7.56,n:2.95}
export function skyPoint(t,inset=0){
 const c=Math.cos(t),s=Math.sin(t),e=2/sky.n
 return [sky.u+Math.sign(c)*Math.abs(c)**e*(sky.a-inset),sky.v+Math.sign(s)*Math.abs(s)**e*(sky.b-inset)]
}
export const link=[[30.175,-6.6],[33.224,-6.6],[33.224,-4.8],[30.175,-4.8]]
export const epilogue=[[23.947,-4.935],[39.712,-4.9],[36.9,-.76],[26.69,-.76],[22.95,-4.35]]
export const earth=[[.333,-7.55],[8.55,-12.61],[11.69,-12.61],[13.31,-10.21],[18.303,-10.21],[18.303,-5.83],
 [13.68,-5.83],[8.753,.1],[.333,.1]]
// 西の凹み。既設の外形はX487.5で平らに塞がれていた。平面図と構造図の奥の壁はX491.2前後。
export const recess=[[10.898,-1.211],[14.26,-5.05],[22.03,-5.05],[25.255,-1.302]]

const along=([a,b],[c,d],s,r=0)=>{
 const l=Math.hypot(c-a,d-b),x=(c-a)/l,y=(d-b)/l
 return [a+x*s-y*r,b+y*s+x*r]
}
export {along}
// 扉。at は壁沿いの距離、w は通行幅。cross は壁を直角に抜ける前後の長さ。
const door=(line,s0,s1,back,front)=>{
 const m=(s0+s1)/2
 return {from:along(...line,m,-back),to:along(...line,m,front),half:(s1-s0)/2,line,s0,s1}
}
export const doors={
 // 開口は上へ細くなる。目の高さで三角の中を通る a=3.76 を中心にする。
 entry:{from:north(3.76,-1.2),to:north(3.76,1.35),half:.38},
 pond:door([pond[0],pond[1]],.9,2.4,.75,.75),
 forest:door([pond[1],pond[2]],6.95,8.4,.75,.85),
 sky:{from:[22.2,-15.607],to:[24.3,-15.607],half:1.005},
 exit:{from:[31.68,-7.3],to:[31.68,-5.2],half:.86},
 link:{from:[31.7,-5.4],to:[31.7,-4.1],half:1.3},
 leave:door([epilogue[4],epilogue[3]],.6,2.2,.95,.8),
 // 大地と凹みの間は厚さ約0.8mの壁。扉の幅は図の開き勝手の弧から2.0m。
 enter:{from:[16.52,-4.3],to:[16.52,-6.8],half:1.0},
 out:door([[13.68,-5.83],[8.753,.1]],1.79,3.8,1.4,.8)
}
// 通れない物。円は [u,v,半径]、箱は [u,v,向き,長さの半分,奥行きの半分]。各部屋の制作時に追加する。
export const round=[],boxes=[]
// 高精細の図や形状を作り直しても重複しないよう、名前ごとに一度だけ登録する。
const seen=new Set()
export function solid(key,list){
 if(seen.has(key))return
 seen.add(key)
 for(const o of list)(o.length===3?round:boxes).push(o)
}
export function inside(p,u,v){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if((b>v)!==(d>v)&&u<a+(v-b)*(c-a)/(d-b))hit=!hit
 }
 return hit
}
function edge(p,u,v){
 let best=1e9
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[j],x=p[i][0]-a,y=p[i][1]-b
  const t=Math.max(0,Math.min(1,((u-a)*x+(v-b)*y)/(x*x+y*y)))
  best=Math.min(best,Math.hypot(u-a-x*t,v-b-y*t))
 }
 return best
}
const body=.26
const rooms=[vestibule,pond,forest,epilogue,earth]
const inSky=(u,v,r)=>Math.abs((u-sky.u)/(sky.a-r))**sky.n+Math.abs((v-sky.v)/(sky.b-r))**sky.n<1
function pass(d,u,v){
 const x=d.to[0]-d.from[0],y=d.to[1]-d.from[1],l=Math.hypot(x,y)
 const s=((u-d.from[0])*x+(v-d.from[1])*y)/l,t=((v-d.from[1])*x-(u-d.from[0])*y)/l
 return s>=0&&s<=l&&Math.abs(t)<=d.half-body
}
export function blockedByExhibit(u,v,r=body){
 for(const [a,b,c]of round)if((u-a)**2+(v-b)**2<(c+r)**2)return true
 for(const [a,b,t,l,w]of boxes){
  const x=u-a,y=v-b,c=Math.cos(t),s=Math.sin(t)
  if(Math.abs(x*c+y*s)<l+r&&Math.abs(y*c-x*s)<w+r)return true
 }
 return false
}
// 膜の下から奥までの建物。係員用の区画も通行不可に含める。
const shell=[north(0,-.2),north(20.91,-.2),[9.387,.5],[14.26,-5.05],[22.03,-5.05],[26.74,.4],[36.47,.37],[41.3,-4.6],[41,-22.4],
 [19,-22.6],[18.2,-27.3],[3.1,-26.9]]
// 庇下。入口の選択直後に既存の地図の屋根高さで屋外へ戻されないよう、通れる所だけ床を返す。
const porch=[north(.3,-.05),north(20,-.05),north(16.6,-7.4),north(.6,-7.4)]
const forecourt=[[10.898,-1.211],[14.26,-5.05],[22.03,-5.05],[25.255,-1.302],[25.9,.2],[10,.2]]
export function roomAt(u,v){
 if(u< -14||u>42||v< -28||v>3)return ''
 if(inside(earth,u,v))return 'earth'
 if(inside(epilogue,u,v)||inside(link,u,v))return 'epilogue'
 if(inSky(u,v,0))return 'sky'
 if(inside(forest,u,v))return u>12?'valley':'forest'
 if(inside(pond,u,v))return 'pond'
 if(inside(vestibule,u,v))return 'vestibule'
 return ''
}
export function levelAt(u,v){
 if(u< -20||u>42||v< -28||v>3)return
 let open=false
 for(const p of rooms)if(inside(p,u,v)&&edge(p,u,v)>=body){open=true;break}
 if(!open&&inSky(u,v,body))open=true
 if(!open&&inside(link,u,v)&&u>30.175+body&&u<33.224-body)open=true
 if(!open)for(const k in doors)if(pass(doors[k],u,v)){open=true;break}
 if(open)return blockedByExhibit(u,v)?false:0
 if(inside(forecourt,u,v)&&edge(recess,u,v)>=0){
  // 凹みの三方の壁から体の幅を離す。西側の開いた辺は制限しない。
  for(let i=0;i<3;i++)if(edge([recess[i],recess[i+1]],u,v)<body)return false
  return 0
 }
 if(inside(shell,u,v))return false
 if(inside(porch,u,v))return 0
}
