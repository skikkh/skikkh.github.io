// P32 パビリオン・イベント当日登録／免税センターの館内の平面と歩行域。
// 座標は registration.js と同じ。s=広場から見て右、y=高さ、v=広場側が正。単位m。
// 会期中の写真4枚を、正面の開口・看板の既知寸法とA3の掲示の実寸で同時に逆算した値。奥行きの誤差は約±0.5m。
const X0=84.76431,Z0=121.28131,C=-.9590849,S=.2831188
export const frame=[X0,Z0,C,S]
export const world=(s,v)=>[X0+C*s+S*v,Z0-S*s+C*v]
export const local=(x,z)=>[C*(x-X0)-S*(z-Z0),S*(x-X0)+C*(z-Z0)]
export const FLOOR=.02
// 白い壁の内面、壁の高さ、正面の壁、奥の壁、外壁の内側。
export const room={left:-2,right:9.86,front:-2.61,back:-16.8,high:3.64,outer:-2.3,rear:-26}
// 奥の小部屋。側面の奥寄りに扉。
export const booth={right:.85,front:-13.6,high:2.46,door:[-16.62,-15.86]}
// 正面の二つの開口と、開いた扉板の内側。
export const openings=[[1.024,3.713],[4.09,6.793]]
const passages=[[1.3,3.44],[4.366,6.517]]
// 免税の受付台。手前から1、2、3。from は広場側の端。
export const desk={front:.07,ledge:-.16,back:-.43,length:2.34,top:1.07,low:.9,foot:.11}
export const desks=[[-2.86,49],[-6.12,20],[-9.38,12]].map(([from,turn],i)=>({number:i+1,from,to:from-desk.length,turn:turn*Math.PI/180}))
// 免税側の支柱。5月8日と4月29日の写真で三列とも数cm以内に重なった。
export const lanes=[
 [[1.6,-3.93],[1.37,-4.9],[1.37,-6.5],[1.37,-8.2],[1.36,-9.85],[1.34,-11.3]],
 [[2.31,-4.7],[2.3,-6.3],[2.3,-8],[2.3,-9.7],[2.28,-11.1],[2.28,-12.2]],
 [[3.1,-2.95],[2.98,-3.89],[3.08,-5.55],[3.1,-7.2],[3.11,-8.8],[3.12,-10.4],[3.12,-11.75],[3.11,-13.2],[3.56,-14.1]]
]
// 列の先頭を示す独立した札立て。
export const route=[2.79,-3.24]
// 当日登録側の赤い帯。
export const queue=[
 [[5.04,-3.7],[4.91,-5.15],[4.9,-6.9],[5.01,-8.75],[6.13,-8.65]],
 [[6.14,-6.68],[7.27,-6.59]],
 [[6.01,-10.05],[7.1,-10.05]]
]
export const table={s:7.62,v:-4.95,w:1.8,d:.6,h:.72}
// 2枚の写真の視線が交わる、長机のすぐ後ろ。上端1.93mはA0縦の寸法と合う。
export const board={s:7.72,v:-5.42,w:.841,low:.74,high:1.93}
// 登録端末。会期の案内板の表示は16台。画面の縁、下の黒い箱、間に抜けて見える白い壁の三つが合う3台だけを置く。
// 残りは来場者に隠れ、位置を確かめられる資料がない。
export const terminals=[5.83,6.8,7.77].map(s=>({s,v:-14}))
// 庇の下の「Tax Free」の札立て。A4横2枚の寸法から求めた位置。
export const notice=[2.31,-.65]
export const extinguisher=[4.12,-16.6]

const reach=.2,box=[],ring=[],line=[]
for(const [a,b] of [[room.left-.1,desk.front]])box.push([a,b,booth.front,room.front])
box.push([room.left-.1,booth.right,room.back-.1,booth.front])
box.push([table.s-table.w/2,table.s+table.w/2,table.v-table.d/2,table.v+table.d/2])
box.push([board.s-board.w/2,board.s+board.w/2,board.v-.22,board.v+.22])
for(const {s,v} of terminals)box.push([s-.33,s+.33,v-.2,v+.2])
for(const list of [...lanes,...queue])for(const [i,p] of list.entries()){
 ring.push([...p,.13])
 if(i)line.push([...list[i-1],...p,.03])
}
ring.push([...route,.13],[...extinguisher,.14])
export function blocked(s,v){
 for(const [a,b,c,d] of box){const x=Math.max(a-s,0,s-b),y=Math.max(c-v,0,v-d);if(x*x+y*y<reach*reach)return true}
 for(const [a,b,r] of ring)if((s-a)**2+(v-b)**2<(r+reach)**2)return true
 for(const [a,b,c,d,r] of line){
  const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((s-a)*x+(v-b)*y)/(x*x+y*y)))
  if((s-a-x*t)**2+(v-b-y*t)**2<(r+reach)**2)return true
 }
 return false
}
export function floor(x,z,eye){
 const a=x-X0,b=z-Z0
 if(a*a+b*b>900||eye<.9||eye>2.7)return undefined
 const [s,v]=local(x,z)
 // 札立ての足元だけは庇の下でも避ける。他の広場側は既存の counterAccess に、隣の赤十字館は P31 の床に任せる。
 if((s-notice[0])**2+(v-notice[1])**2<(.13+reach)**2)return false
 if(s<room.outer||s>=9.9||v>-.93||v<room.rear)return undefined
 const through=passages.some(([l,r])=>s>l&&s<r)
 if(v>room.front-reach)return through&&!blocked(s,v)?FLOOR*Math.min(1,Math.max(0,(-1.6-v)/.9)):false
 if(v<room.back+reach||s>room.right-reach)return false
 return blocked(s,v)?false:FLOOR
}
