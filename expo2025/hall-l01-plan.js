// L01 ギャラリーWEST（建物24-12）の寸法と通行。座標はwind-formsのa（街路から奥）とb（通りを南西へ）、単位m。
// 2025年10月9日の実写から逆算した値。大阪府の催事資料は古い計画なので、広さの確認だけに使う。
import {along,site} from './wind-forms.js'
import {galleryHeight} from './gallery-grade.js'
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
// 小さい方の展示室。扉列は b=101.42、左の内壁は折れ戸の収まりの分だけ厚い。
export const small={a0:-1.25,a1:12.95,b0:94.20,b1:101.36,thick:100.85,pier:3.62,floor:.42,ceiling:3.74,door:3.70,line:101.417,
 openings:[[3.72,9.98],[11.60,12.97]],stack:[9.98,10.13],panel:[10.13,11.60]}
// 大きい方の展示室。四隅の柱が内側に出ないように、仕上げ面を柱の内側に置く。
export const large={a0:6.22,a1:20.02,b0:115.82,b1:130.08,back:116.06,wing:15.07,floor:.30,ceiling:4.18,door:3.97,line:115.667,
 openings:[[6.30,7.70],[13.60,14.90]],stack:[14.92,15.07],panel:[7.70,13.60]}
// 外へ90度開いた端の扉。[蝶番, 先端, 厚さ]
export const leaves=[
 {p:[3.657,101.47],q:[3.657,102.92],w:.075,y0:.47,y1:3.68,white:1},
 {p:[13.022,101.47],q:[13.022,102.92],w:.075,y0:.47,y1:3.68,white:-1},
 {p:[6.25,115.64],q:[6.25,114.22],w:.075,y0:.34,y1:3.95,white:1}
]
export const stacks=[{p:[10.055,101.40],q:[10.055,101.90],w:.15,y0:.45,y1:3.70},{p:[14.995,115.69],q:[14.995,115.20],w:.15,y0:.33,y1:3.95}]
// 展示の仕切り。根拠のある範囲と、継ぎ目の間隔1.5mから足した1枚ぶんだけ。
export const partitions=[
 {p:[11.95,119.16],q:[16.45,119.16],w:.12,top:3.72},
 {p:[9.00,121.06],q:[12.00,121.06],w:.12,top:3.72}
]
export const columns=[[-1.24,105.003,.211],[13.159,105,.211],[5.988,115.793,.179],[20.282,115.793,.179]]
export const trailers=[
 {c:[1.375,103.775],u:[1,0],length:3.45,width:1.45,front:1,hue:0xc9607c,ink:'#d8458a',base:.40},
 {c:[13.36,107.40],u:[.549,.836],length:3.45,width:1.45,front:1,hue:0x1a5a38,ink:'#23744a',base:.33}
]
export const bench={c:[12.8,114.25],a:.87,b:1.80,h:.735}
export const reception={c:[10.6,114.48],a:.45,b:1.45,h:.70}
export const courtBench={c:[5.2,107.3],a:1.80,b:.80,h:.735}
export const stools=[[13.39,114.76,0],[13.23,114.24,1],[13.41,113.63,0],[13.17,113.20,1],[12.65,113.08,0],[12.20,113.22,1],[11.98,114.86,0],[12.04,114.23,0],[12.10,113.72,1],
 [4.55,106.62,0],[5.15,106.56,1],[5.80,106.64,0],[4.58,108.02,1],[5.22,108.06,0],[5.82,107.98,0]]
export const notice={c:[-3.6,112.3],w:.66,h:1.32}
export const barrier=[[15.7,112.2],[15.7,113.9],[15.7,115.5]]
// 大きい展示室の台と透明箱、小さい展示室の作業台二つ。
export const worktable={c:[17.94,120.65],a:1.80,b:.85,h:.72}
export const plinth={c:[18.20,117.60],a:.42,b:.42,h:.80}
export const smallTables=[{c:[5.95,98.45],a:1.35,b:.80,h:.73},{c:[-.86,97.30],a:.60,b:1.40,h:.72}]

// 舗装の高さ。扉の前は実測の地盤、b=106より南は同じ勾配で大きい展示室の床へ下げる。
const knots=(x,list)=>{
 if(x<=list[0][0])return list[0][1]
 for(let i=1;i<list.length;i++)if(x<=list[i][0]){const [u,v]=list[i-1],[p,q]=list[i];return v+(q-v)*(x-u)/(p-u)}
 return list[list.length-1][1]
}
const run=[[101.54,.43],[102,.425],[103,.404],[104,.375],[105,.351],[106,.327],[108,.305],[109,.30]]
const rise=[[-5.2,.13],[-4.81,.154],[-4,.296],[-3.5,.387],[-3,.467],[-2.6,.533],[-2,.615],[-1.5,.672],[-1,.711],[0,.778],[1,.832],[2,.909],[2.6,.954],[3.5,1]]
export const extent={a0:-5.2,a1:24,front:117.8,north:98.6}
const terrain=(a,b)=>{const [x,,z]=site(a,b,0);return galleryHeight(x,z)??0}
export const inSmall=(a,b)=>a>-1.4&&a<13.092&&b>94.05&&b<101.54
export const inLarge=(a,b)=>a>5.783&&a<20.534&&b>115.667&&b<130.484
// 舗装を敷く範囲。外側の地面は既存のまま残す。
export function paved(a,b){
 if(inSmall(a,b)||inLarge(a,b))return true
 if(a<extent.a0||a>extent.a1)return false
 if(b>=101.54&&b<=115.667)return true
 if(b>115.667)return b<extent.front-.005&&(a<5.783||a>20.534)
 return b>extent.north&&a>13.092
}
export function level(a,b){
 const low=terrain(a,b)+.012
 if(inLarge(a,b))return large.floor
 if(inSmall(a,b)&&b<101.36)return Math.max(small.floor,low)
 let y=knots(b,run)*knots(a,rise)
 if(b>115.667)y*=clamp(1-(b-115.667)/(extent.front-115.667))
 if(a>20.534)y*=clamp(1-(a-20.534)/(extent.a1-20.534))
 if(b<101.54&&a>13.092)y*=clamp(1-(101.54-b)/(101.54-extent.north))
 if(a<-3.5){const t=clamp((a-extent.a0)/(-3.5-extent.a0));y=low+(y-low)*t}
 return Math.max(y,low)
}

const person=.22
const touch=(a,b,p,q,r)=>{const u=q[0]-p[0],v=q[1]-p[1],t=clamp(((a-p[0])*u+(b-p[1])*v)/(u*u+v*v||1));return (a-p[0]-u*t)**2+(b-p[1]-v*t)**2<r*r}
const rect=(a,b,c,w,d,r=person)=>{const x=Math.max(0,Math.abs(a-c[0])-w/2),y=Math.max(0,Math.abs(b-c[1])-d/2);return x*x+y*y<r*r}
// 車体と、前へ出る連結棒。
const turned=(a,b,{c,u,length,width})=>{const x=(a-c[0])*u[0]+(b-c[1])*u[1],y=(b-c[1])*u[0]-(a-c[0])*u[1];return rect(x,y,[0,0],length,width)||rect(x,y,[length/2+.40,0],.80,.42)}
const between=(v,l,h)=>v>=l&&v<=h
const through=(a,room,r)=>room.openings.some(([l,h])=>between(a,l+r,h-r))
function court(a,b){
 if(columns.some(([u,v,r])=>(a-u)**2+(b-v)**2<(r+person)**2))return false
 if([...leaves,...stacks].some(({p,q,w})=>touch(a,b,p,q,w/2+person)))return false
 if(trailers.some(t=>turned(a,b,t)))return false
 if([bench,reception,courtBench].some(t=>rect(a,b,t.c,t.a,t.b)))return false
 if(stools.some(([u,v])=>(a-u)**2+(b-v)**2<(.17+person)**2))return false
 if(rect(a,b,notice.c,.55,.72)||touch(a,b,barrier[0],barrier[2],.05+person))return false
 return level(a,b)
}
// 数値は床高、falseは壁や物、undefinedは既存の判定へ返す。
export function floorLevel(x,z,eye=1.67){
 if(x< -660||x> -612||z< -606||z> -554||eye>3.4)return
 const [a,b]=along(x,z)
 if(a< -5.2||a>24||b<93.85||b>133.6)return
 // 小さい展示室。扉列より奥は内壁から人ひとり分を空ける。
 if(b<101.76&&a>-1.62&&a<13.31){
  if(b>small.b1-.2)return through(a,small,person)?court(a,b):false
  if(a<small.a0+person||a>small.a1-person||b<small.b0+person)return false
  if(a<small.pier+person&&b>small.thick-person)return false
  if(smallTables.some(t=>rect(a,b,t.c,t.a,t.b)))return false
  return level(a,b)
 }
 // 大きい展示室。
 if(b>115.445&&b<133.56&&a>5.56&&a<20.756){
  if(b<large.b0+.2)return through(a,large,person)?court(a,b):false
  if(a<large.a0+person||a>large.a1-person||b>large.b1-person)return false
  if(a>large.wing-person&&b<large.back+person)return false
  if(partitions.some(({p,q,w})=>touch(a,b,p,q,w/2+person)))return false
  if([worktable,plinth].some(t=>rect(a,b,t.c,t.a,t.b)))return false
  return large.floor
 }
 // つる植物を張る足元は既存と同じく歩かせない。
 if(b>115.5&&a> -1.64&&a<3.69)return b<124.26?false:undefined
 if(paved(a,b))return court(a,b)
}
