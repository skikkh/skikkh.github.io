// ハンガリー館の3階催事。座標はミシュカと同じ。会期中の見学記録を選んだときだけ地上から3階へ運行する。
// 開催日程を現在の時計から決めない。倉庫、階段の上り口、屋上の機器置場は客域に含めない。
const C=.991413,S=.130782
export const angle=-Math.atan2(S,C),ca=Math.cos(angle),sn=-Math.sin(angle)
const R=[-7.246,15.072]
export function atRoom(u,v){return [R[0]+u*ca+v*sn,R[1]-u*sn+v*ca]}
export function inRoom(a,b){return [(a-R[0])*ca-(b-R[1])*sn,(a-R[0])*sn+(b-R[1])*ca]}
export const width=5.123,depth=7.046
export const door=[2.03,3.47]
export const terraces=[[-.78,-7.67,0],[-.78,-5.57,0]]
export const workshops=[1.39,3.77].flatMap(x=>[2.39,4.19].map(z=>[...atRoom(x,z),angle]))
export const waiting=[[.36,2.03,Math.PI/2],[.36,2.69,Math.PI/2],[.36,3.35,Math.PI/2],[.36,4.01,Math.PI/2],[.36,4.67,Math.PI/2],...[.77,1.48,2.19,2.9,3.61,4.32].map(x=>[x,6.52,0])]
export const rails=[[-.29,-8.92,0,2.82],[1.12,-4.275,Math.PI/2,9.29]]
export const threshold=[-1.27,.11]
const boxes=[
 // 広間・階段室西の廊下・テラス手前。扉の手前は左右に余裕を取る。
 [-5.01,1.88,12.98,14.91],[-4.13,-1.82,4.93,13.75],
 [-4.13,.72,.375,5.53],[-1.88,1.12,-8.92,.378],
 [-1.75,-1.31,-2.21,.59]
]
const inside=(x,z,p,e=0)=>x>=p[0]+e&&x<=p[1]-e&&z>=p[2]+e&&z<=p[3]-e
const hit=(x,z,dx,dz,r=.19)=>Math.hypot(Math.max(Math.abs(x)-dx,0),Math.max(Math.abs(z)-dz,0))<r
export const lobbyCorner=[-5.01,12.98]
export function thirdFloor(a,b){
 const [u,v]=inRoom(a,b)
 // 講習室の四枚の正面窓と五枚の側窓。北面の出入口だけを通す。
 if(v>-.19&&u>-.21&&u<width+.21&&b>13){
  if(v<=.205)return u>=door[0]+.19&&u<=door[1]-.19
  if(!inside(u,v,[0,width,0,depth],.205))return false
  if(u>width-.32&&v>1.17&&v<5.66)return false
  for(const x of [1.39,3.77]){
   if(hit(u-x,v-3.29,.405,1.81))return false
   for(const side of [-.55,.55])for(const z of [1.97,2.81,3.77,4.61])if(hit(u-x-side,v-z,.234,.23))return false
  }
  // 待合席と講習席の背の間。座面間の細い隙間は列をまたげない。
  if(u<.95&&v>=1.97&&v<=4.67)return false
  for(const [x,z]of waiting)if(hit(u-x,v-z,.235,.235))return false
  return true
 }
 if(a< -5||a>1.69||b< -8.72||b>14.70)return false
 if(b>12.99&&b<13.18&&a>-2.02)return false
 if(b<13.18&&b>5.33&&(a> -2.02||a< -3.929))return false
 if(b<=5.33&&b>.36&&(a< -3.935||a>.515))return false
 if(b<=.565&&b>.175&&(a<threshold[0]+.19||a>threshold[1]-.19))return false
 if(b<=.175&&(a< -1.68||a>.92))return false
 if(b>5.33&&b<13.43&&a< -3.92)return false
 if(b<=.175)for(const [x,z] of terraces)if(hit(a-x,b-z,.36,.37)||hit(a-x,b-z-.53,.24,.24)||hit(a-x,b-z+.53,.24,.24))return false
 return boxes.some(rect=>inside(a,b,rect))
}
