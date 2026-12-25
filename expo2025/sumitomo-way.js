// 住友館 UNKNOWN FOREST の平面と床の高さ。館の局所座標 [x 西, d 南]、高さと幅は m。
// 会期中の館内展示の模型を写した3枚（森の俯瞰、分岐参照18、動画1135秒）を同時に解き、床面を真上へ直して読んだ。
// 模型の右が西、手前が北。人形の背丈が1.6〜1.9m、東西が館の内法に収まる縮尺（模型の1単位=約3.7cm）を採る。
// 2枚の読みの差は平面で0.1〜0.4m。竣工寸法ではない。写真で覆われた所と階上への接続は、下の「仮」に分けて書く。
// 通路は中心線と、体の中心が動ける半幅 [x,d,半幅] の帯で表す。岩・幹・植込みもこの帯から離して置く。
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const area=ring=>{
 const low=Math.min(...ring.map(p=>p[1])),rows=[]
 ring.forEach(([u,v],i)=>{
   const [a,b]=ring[(i||ring.length)-1]
   if(b===v)return
   for(let k=Math.floor((Math.min(b,v)-low)*4);k<=Math.floor((Math.max(b,v)-low)*4);k++)(rows[k]??=[]).push([a,b,u,v])
 })
 return (x,d)=>{
   let within=false
   const row=rows[Math.floor((d-low)*4)]
   if(row)for(const [a,b,u,v]of row)if(b>d!==v>d&&x<(u-a)*(d-b)/(v-b)+a)within=!within
   return within
 }
}
// 帯の縁までの距離。内側が正。
const band=lines=>{
 const runs=[]
 for(const line of lines)for(let i=1;i<line.length;i++){
   const [a,b,r]=line[i-1],[u,v,s]=line[i]
   runs.push([a,b,r,u-a,v-b,s-r,1/((u-a)**2+(v-b)**2)])
 }
 return (x,d)=>{
   let best=-99
   for(const [a,b,r,u,v,s,k]of runs){
     const t=clamp(((x-a)*u+(d-b)*v)*k,0,1),w=r+s*t-Math.hypot(x-a-u*t,d-b-v*t)
     if(w>best)best=w
   }
   return best
 }
}

// 受取の先の説明室。模型の文字板の下にあり写っていない。受取室の南の壁と森の斜めの壁の間に収めた仮の形。
export const briefing=[[7.6,5.83],[7.95,5.85],[8.56,6.66],[11.04,5.02],[17.3,5.02],[17.3,5.32],[10.3,9.05],[7.6,9.05]]
export const inBriefing=area(briefing)
// 模型の左手前の暗い小部屋。壁の天端と、戸口からのぞく床の色で読んだ。東へ入り、二度右へ折れて西へ出る。
export const vestibuleWalls=[[3.35,5.72,7.6,5.72],[3.35,5.72,3.35,7.45],[2.1,7.45,4.35,7.45],[5.45,7.45,7.6,7.45],[2.1,7.45,2.1,12.2],[5.66,7.45,5.66,9.3],[2.1,9.42,2.55,9.42],[3.95,9.42,9,9.42],[2.1,12.2,7.42,12.2]]
const passages=[
 [[13.62,4.62,.44],[13.62,5.4,.5],[13.3,6.05,.62],[11.9,6.35,.85],[10.3,7.3,1],[9.1,7.7,.85],[8.05,7.02,.38],[7.2,6.6,.55],[5.4,6.58,.55],[4.9,6.62,.5],[4.9,7.45,.36],[4.75,8.4,.5],[3.4,8.45,.5],[3.25,9.42,.4],[3.3,10.75,.6],[5.4,10.85,.75],[7.6,10.75,.6],[8.3,10.85,.55]],
 [[11.9,6.35,.85],[14.6,5.75,.45],[15.6,5.45,.18]]
]
const briefingBand=band(passages)
export const approach=(x,d)=>x>2&&x<16.2&&d>4.5&&d<12&&briefingBand(x,d)>0

// 森の自由に歩ける範囲。名前は展示模型の札と公式鳥瞰図の区画。順番を示す線ではない。
export const trails={
 // 小部屋の出口→はじまりの森→斜めの黒い壁に沿う手前の小径→木立の入口。
 手前:[[8.3,10.85,.55],[10.1,11.35,1.05],[11.9,11.05,1.05],[13.8,9.25,.8],[15.8,7.75,.7],[17.5,6.75,.7],[19.2,6.35,.95],[21.4,5.55,1.05],[23.4,5.35,.95],[25.1,6.15,.6],[26.5,7.7,.6],[27.5,9.2,.72]],
 // 入口の左から土の回廊の前を回り、洞口の並ぶ壁の東端へ。
 土の回廊:[[9.2,11.9,.6],[7.4,13,.5],[6.1,14.7,.42],[5.3,16.5,.4],[4.95,17.9,.42],[5.3,19,.5],[6.9,19.25,.55],[8.8,19.25,.6],[10.05,20.2,.5],[10.5,21.6,.42],[11.05,22.9,.42],[12.1,23.9,.5],[13.25,24.1,.62]],
 // 寄り添う谷。十段を上がり、岩の間を抜けて芝の広場へ。
 寄り添う谷:[[19.1,6.9,.8],[19.25,7.8,.62],[19.45,8.55,.5],[19.64,9.35,.46],[19.73,10.4,.45],[19.8,11.35,.46],[19.78,12.25,.46],[19.62,13.1,.48],[19.15,13.9,.44],[18.4,14.65,.4],[17.95,15.5,.4],[17.9,17,.4],[18.2,18.3,.5],[19.2,19.6,.85],[20.4,21.3,1.2],[20.5,22.9,1.15]],
 // 四つの洞口の前と、朽ちた倒木の前の芝。
 洞口の前:[[13.25,24.1,.62],[15,24.05,.55],[16.7,24,.62],[18.9,23.7,.9],[21.6,23.4,1],[23.3,23.6,.62],[24.9,23.72,.45],[26.6,23.45,.5],[28.5,22.9,.62],[30.5,22.4,.85],[32.3,21.5,.95],[33.4,20.3,.85],[34.2,18.9,.55]],
 // 右奥から木立へ下る坂。
 奥の坂:[[34.2,18.9,.55],[34.4,17.3,.45],[34.1,15.4,.45],[33.8,13.5,.45],[34.1,11.6,.45],[34.9,9.8,.55],[36.3,8.4,.6]],
 // 彷徨う木立。幹の間は一本道ではない。横のつなぎ方は樹冠に隠れ、床が見える所を結んだ。
 彷徨う木立:[[27.5,9.2,.72],[27.85,10.8,.7],[27.7,12.5,.7],[27.5,14.1,.75]],
 木立の横:[[27.6,13.3,.6],[29.6,13.2,.45],[31.3,13.3,.5],[33.8,13.5,.45]],
 木立の手前:[[27.2,8.7,.6],[29.1,7.75,.65],[31.1,7.7,.55],[33.2,7.1,.6],[35.2,7.15,.62],[36.3,8.4,.6],[37.5,10.6,.45],[37.3,13,.45],[36.1,15.2,.42],[34.4,16.6,.42]],
 巣穴の前:[[31.3,13.3,.5],[31.3,14.75,.42]],
 // 虫たちの小径。岩に囲まれた窪みの中に人形が立つ。入口は谷の上の岩の切れ目とした仮の位置。
 虫たちの小径:[[18.15,18,.42],[17,18.05,.34],[15.7,18.4,.42],[14.5,19.3,.7],[13.8,20.2,.55]],
 // 木漏れ日の園の戸口。北西の壁の口を北へ入り、左（西）へ折れる。
 園の戸口:[[29.1,7.75,.65],[29.3,6.2,.42],[29.6,4.6,.42],[30.3,3.35,.45],[31.5,3.2,.42],[33,3.2,.42]]
}
// 北の壁は模型の読み（南1.15m）より0.3m内側。外装の三次元データの斜めの面（南1.42mまで）を室内へ出さない。
export const garden={x0:32.45,x1:37.85,d0:1.46,d1:5.05,door:[2.42,3.98]}
const trailBand=band(Object.values(trails))
const gardenRoom=area([[32.75,1.76],[37.55,1.76],[37.55,4.75],[32.75,4.75]])
// 縁までの距離。岩や植込みを置くときも同じ値を使う。
export const clearance=(x,d)=>gardenRoom(x,d)?.3:trailBand(x,d)
// 森の内法。北は斜めの黒い壁と小部屋、南は洞口の壁。
export const forestOutline=[[5.15,12.2],[7.42,12.2],[9.05,9.6],[10.3,9.3],[21.05,3.62],[25.8,3.62],[26.6,4.4],[28.1,6.05],[28.3,2.1],[32.45,2.1],[32.45,1.46],[37.85,1.46],[37.85,5.25],[40.9,6.5],[40.9,24.5],[33,24.55],[26.6,24.66],[23.55,24.76],[23.3,25.2],[11.6,25.2],[10.6,24.1],[9.1,23.85],[1.85,23.85],[4.35,13.25]]
export const inForest=area(forestOutline)

// 床の高さ。低い側は入口の敷居と同じ。高い側との差は、2枚の写真の視差で0.6〜0.8m、十段なので1段0.075mとした。
export const forestLow=-.289,treadRise=.075,treadRun=.53,treadStart=8.1,treads=10
export const forestHigh=forestLow+treads*treadRise
// 段の左右の縁 [d, 東, 西]
export const valleySteps=[[7.64,18.35,20.1],[8.38,18.68,20.18],[9.3,19,20.28],[10.4,19.1,20.37],[11.4,19.14,20.47],[12.3,19.1,20.47],[13.4,18.85,20.3]]
export function stepEdges(d){
 let i=1
 while(i<valleySteps.length-1&&d>valleySteps[i][0])i++
 const [a,l,r]=valleySteps[i-1],[b,m,s]=valleySteps[i],t=clamp((d-a)/(b-a),0,1)
 return [l+(m-l)*t,r+(s-r)*t]
}
const treadEnd=treadStart+treads*treadRun
// 段を通らない側の坂 [x, 下り口d, 上り切るd]。模型では土の回廊の側と木立の側がなだらかに上がる。勾配の配分は仮。
const slopes=[[11,13.5,22.9],[12.6,13.2,17],[17.4,9,13.3],[21,9,13.3],[25,12.3,18.3],[41,12.3,18.3]]
export function slopeFloor(x,d){
 let i=1
 while(i<slopes.length-1&&x>slopes[i][0])i++
 const [a,b,c]=slopes[i-1],[u,v,w]=slopes[i],t=clamp((x-a)/(u-a),0,1)
 const from=b+(v-b)*t,to=c+(w-c)*t
 return forestLow+(forestHigh-forestLow)*clamp((d-from)/(to-from),0,1)
}
export function forestFloor(x,d){
 if(d>25.2||!inForest(x,d))return
 if(d>=treadStart&&d<treadEnd){
   const [l,r]=stepEdges(d)
   if(x>l-.12&&x<r+.12)return forestLow+treadRise*(1+Math.floor((d-treadStart)/treadRun))
 }
 if(x>18.2&&x<20.7&&d<treadStart)return forestLow
 return slopeFloor(x,d)
}
export const forestWay=(x,d)=>x>4&&x<38.4&&d>1.3&&d<25&&clearance(x,d)>0&&inForest(x,d)

// 洞口。公式鳥瞰図の色の並びは東から緑・青・赤・紫。背後で合流し、右（西）へ進む。赤と紫の間の白地の矢印も右を指す。
export const gates=[[13.25,0x3ab962,'緑'],[16.65,0x3c55e4,'青'],[19.1,0xff4421,'赤'],[22.1,0xb43bd9,'紫']]
export const gateWall=25.2
// ここから先は資料に平面がない「仮」。洞口の裏の奥行き約2mを西へ進み、8段で断面図の上り口の高さへ、続く16段で客席の階へ着く。
export const upper={rise:.1677302,run:.2934671,steps:16,base:4.53-16*.1677302,top:4.53,start:26.8,centre:26.13,firstSteps:8,firstStart:23.42}
upper.end=upper.start+upper.steps*upper.run
upper.firstEnd=upper.firstStart+upper.firstSteps*upper.run
const tunnelBand=band([
 ...gates.map(([x])=>[[x,24.2,.42],[x,26.3,.42]]),
 [[12.95,26.35,.58],[24.4,26.35,.6],[25.1,26.2,.8],[26.3,26.13,.9],[31.3,26.13,.95]]
])
// 返却場所と、客席へ入る口。
const returnRoom=area([[31.3,25.2],[31.75,25.2],[31.75,22.95],[33.24,22.95],[33.24,27.14],[32.76,27.14],[32.76,27.72],[31.8,27.72],[31.8,27.14],[31.3,27.1]])
export function tunnelFloor(x,d,eye){
 if(d<22.9||d>27.72||x<12.2||x>33.3)return
 if(x>31.2&&eye>3.48&&returnRoom(x,d))return upper.top
 if(d<24.2)return
 if(d>27.15||tunnelBand(x,d)<=0||d<25.05&&x>26)return
 if(x<upper.firstStart)return forestHigh
 if(x<upper.firstEnd)return forestHigh+(upper.base-forestHigh)*(1+Math.floor((x-upper.firstStart)/upper.run))/upper.firstSteps
 if(x<upper.start)return upper.base
 return Math.min(upper.top,upper.base+upper.rise*(1+Math.floor((x-upper.start)/upper.run)))
}
