// ウォータープラザ両端とレイガーデン南。点は [X,Z,高さ]、各断面は陸から水へ。
// 島を切る陸側の線と、護岸を下ろす海側の線を同じ断面から作る。
import * as T from './lib/three.module.min.js'
import {quayPaintings} from './ext-quay-paintings.js'
import {westBoards} from './ext-f-quay-boards.js'

const slope=295/1011,datum=12+652*slope
export const front=x=>[x,datum+x*slope]
const c=1/Math.hypot(1,.292),s=.292*c
// water-terraces.js の長手 u、横手 l=shift(u)-v。l=0 付近が旧地面の切り口。
const at=(u,l,h)=>[-61+c*u-s*l,184.188+s*u+c*l,h]
function start(u){
 const [x,z]=at(u,0,0)
 return at(u,(datum+slope*x-z)/(c+slope*s),0)
}
const paving=0xbabbbc,apron=0x78787b,lip=0xd4d3cf,turf=0x455433,wall=0x989896
const asphalt=0x494b4e,white=0xe1e0d6,kerb=0xaaa9a5

// 06OC95982A、83E、84E。柵と芝の折れ、法尻、最下段の帯。
// 下段の幅・護岸の芯と歩行床の両端は water-terraces.js でも同じ値を使う。
export const promenade={from:-177.8,to:186.4,wet:-1.026,width:2.4}
function garden(u,rail,top,toe,end,ring=false){
 const low=-.83,foot=end-.47
 const edge=l=>61*c-184.188*s-Math.sqrt(306.83**2-(61*s+184.188*c+l)**2)
 const pt=(l,h)=>at(ring?edge(l):u,l,h)
 // 実物は芝の縁石まで会場と同じアスファルト（894、大阪市の空中写真）。淡い舗装を敷かず、地面を縁石まで残す。西端の断面だけは、水面の切り口と合う元の点のまま。
 const row=[u===-230.62?start(u):pt(rail-.117,0),pt(rail-.105,0),pt(rail,.018),pt(top,.018),
   pt((top+toe)/2,low*.46),pt(toe,low),pt(foot,low),pt(end-.42,low+.058),pt(end,low+.058)]
 return {row,colors:[apron,0x6b6f7a,turf,turf,turf,turf,wall,lip]}
}
// v は最前列から陸への距離。腰掛け前の舗装端から法尻までを点群の断面に沿わせる。
function side(u,rail){
 const {wet,width}=promenade
 const point=(v,h,x=u)=>at(x,(x<0?12.553+.00586*x:12.375+.00384*x)-v,h)
 const row=[start(u),point(rail+.105,0),point(rail,.018),point(7.09,.018),
   // 広い床の変換誤差で水面が線状に見えないよう法尻を0.8mmだけ床下へ入れる。
   point(4.64,wet*.46),point(width-.0008,wet-.00024),point(0,wet),point(-.06,wet+.072),point(-.48,wet+.072)]
 if(u===promenade.to){
   // M棟既設の岸壁は舗装端より50cm西。芝の角で折り、その間を閉じる。
   // water-east-visit-shore.js の (left, turf) と (left-.5, turf) を u,v に変換。
   row[0]=start(186.98)
   row[1]=point(rail+.105,0,186.938)
   row[2]=point(7.08442,.07,186.93476)
   row[3]=point(7.09025,.018,186.43482)
   row[4]=point(4.64,wet*.46,186.416)
 }
 return {row,walk:true,colors:[apron,0x6b6f7a,turf,turf,turf,paving,wall,lip]}
}
// 台の西の端の断面。陸側の1点だけを縁石の際へ寄せる。
function edgeOnly(t,u,rail){t.row[0]=at(u,12.553+.00586*u-rail-.117,0);return t}
// 西棟前は植え込みの位置で斜面が切り替わる。西端は海上連絡路の内周まで。
const west=[
 garden(-230.62,8.02,8.36,11.48,12.44,true),
 garden(-218.5,8.02,8.36,11.48,12.44),
 // 芝の上端は、空中写真ではここで直角に折れる。
 garden(-180.75,8.12,8.5,11.6,12.54),
 garden(-180.65,4.15,5.12,10.93,12.51),
 edgeOnly(side(promenade.from,7.35),promenade.from,7.35),side(promenade.from,7.35),side(-150.48,7.41),side(-150,7.41)
]
const east=[side(160.45,7.37),side(160.93,7.37),side(176,7.37),side(promenade.to,7.33)]
export const quayWalks=[west.slice(-3),east]
// 催事の棟（ウォータープラザマーケットプレイス東）の南西の岸。棟の足元の舗装、人工芝の斜面、水際。
// 会場の測量点群 06OC95994A、95984E の断面と、大阪市の2025年の空中写真の芝の輪郭から。斜面の下端は、3Dの水面の高さに合わせて測量値の0.8倍にした。
// 実物の芝の上端は u=190.6 で折れ、西は棟の広場の縁、東は棟の壁から約5m。
const slopeWest=[[6.3,.018],[7.6,-.3],[9.2,-.54],[12.2,-.8],[13.4,-1],[14.7,-1.3]],slopeEast=[[10,.018],[11.1,-.27],[12.1,-.5],[13,-.82],[13.9,-1.1],[14.7,-1.3]]
export function lawnHeight(u,l){
 const at2=p=>{if(l<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(l<p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*(l-p[i-1][0])/(p[i][0]-p[i-1][0]);return p.at(-1)[1]}
 const t=Math.max(0,Math.min(1,(u-190.3)/.6));return at2(slopeWest)*(1-t)+at2(slopeEast)*t
}
export const shoreAxis=(x,z)=>[(x+61)*c+(z-184.188)*s,(z-184.188)*c-(x+61)*s]
const quayRim=303.7,rimU=l=>61*c-184.188*s+Math.sqrt(quayRim**2-(61*s+184.188*c+l)**2)
const marketShore=[[186.95,slopeWest],[190.3,slopeWest],[190.9,slopeEast],[208,slopeEast],[224.6,slopeEast],[0,slopeEast,1]].map(([u,p,rim])=>[start(rim?226.5:u),...p.map(([l,h])=>at(rim?rimU(l):u,l,h))])
const innerOffset=x=>-5.62+.62*(x-220)/99
const inner=x=>[x,front(x)[1]+innerOffset(x),0]
const railStart=221.8,railEnd=260.4
// 路肩に沿う柵の実長だけ歩行半径を取る。③の乗降場と既存の制限線はそのまま。
export function southRailBlocked(x,z){
 if(x<railStart-.25||x>railEnd+.25)return false
 const d=z-datum-slope*x-innerOffset(x),k=slope+.62/99
 const t=Math.max(railStart-x,Math.min(railEnd-x,d*k/(1+k*k)))
 return t*t+(d-k*t)**2<.25**2
}
// 06OC95994B/C、51357370。d は旧切り口からの Z 差。内外の柵、白線、黄線は
// 別々の傾き。軒下の折返しは区画を白線で挟み、読めない路面文字は作らない。
function road(x,mark1,mark2,paint,ring=false){
 const k=(x-220)/99
 const yellow=6+.78*k,outer=10.09+.68*k,inside=innerOffset(x)
 const pt=(d,h=0)=>{
   // 連絡路の外縁まで各帯を延ばす。直線のままリングを横切らない。
   const b=datum+d
   const a=ring?(Math.sqrt(337.16**2*(1+slope*slope)-b*b)-slope*b)/(1+slope*slope):x
   return [a,datum+a*slope+d,x===319?0:h]
 }
 const end=ring?13.2:x===319?312-front(x)[1]:x<220?15.48:x<290?15.96:16.17
 const row=[pt(inside),pt(inside+.3),pt(mark1-.08),pt(mark1+.08),pt(0),
   pt(mark2-.08),pt(mark2+.08),pt(yellow-.08),pt(yellow+.08),
   pt(outer-.49),pt(outer-.32,.095),pt(outer-.025,.095),
   pt(outer+2.03,.09),pt(outer+2.15,.088),pt(end,.025)]
 return {row,colors:[kerb,asphalt,paint&1?white:asphalt,asphalt,asphalt,paint&2?white:asphalt,
   asphalt,0xe9af54,asphalt,kerb,0x90908d,...bank]}
}
// 柵の外は、草のまばらに垂れるコンクリートの斜面。草は ext-h-shore-tufts.js の輪郭で描く。
const bank=[0x797a77,0x797a77,0x797a77]
const roadRows=[
 road(211,-1,2.35,0,true),road(217,-1,2.43,2),road(241,-1,2.48,2),
 road(247,-1,1.46,0),road(264,-1.22,1.2,3),road(279,-1.1,1.26,0),
 road(295,-2.16,1.22,3),road(306.7,-2.11,1.35,0),
 road(309,-1,2.95,2),road(318.6,-1,3.01,2),road(319,-1,3.01,0)
]
const xy=([x,z])=>[x,z]
const waterSide=rows=>[...rows[0].row,...rows.slice(1).map(r=>r.row.at(-1))]
const border=rows=>[...waterSide(rows),...rows.at(-1).row.slice(0,-1).reverse()]
const westWall=border(west),eastWall=border(east)
// 外周路だけは北の路肩まで地面を切り、車道と白線を一続きの面に置換。
const driveWall=waterSide(roadRows).slice(4)
// 木組みの下で交わる箇所も含め、両側で同じ頂点を使い、長い三角形との境を合わせる。
export const southCut=[...west.map(t=>t.row[0]),...east.map(t=>t.row[0]),
 ...roadRows[0].row.slice(1,5).reverse(),...roadRows.map(t=>t.row[0]),...roadRows.at(-1).row.slice(1)]
 .map(([x,z])=>[Math.fround(x),Math.fround(z)])
export const southRim=[westWall,eastWall,driveWall].map(line=>line.map(xy))

export function southQuay(scene,light){
 const pos=[],colors=[],index=[]
 function quad(a,b,d,e,color){
   const i=pos.length/3
   for(const [x,z,h] of e?[a,b,d,e]:[a,b,d]){
     pos.push(x,h,z)
     colors.push(color>>16,color>>8&255,color&255)
   }
   index.push(i,i+1,i+2)
   if(e)index.push(i+2,i+1,i+3)
 }
 for(const rows of [west,east,roadRows]){
   for(let j=1;j<rows.length;j++){
     const {row:a,colors:tones}=rows[j-1],b=rows[j].row
     const walk=rows[j-1].walk&&rows[j].walk
     // 上の舗装と下の通路は観覧席の床と一緒に作り、同じ位置に面を重ねない。
     for(let i=0;i<tones.length;i++){
       if(walk&&(i===0||i===5))continue
       quad(a[i],a[i+1],b[i],b[i+1],tones[i])
     }
   }
 }
 for(let j=1;j<marketShore.length;j++)for(let i=0;i<6;i++)quad(marketShore[j-1][i],marketShore[j-1][i+1],marketShore[j][i],marketShore[j][i+1],i?turf:apron)
 // M棟の舗装が7cm高い。既存の柵の下に見える小口を塞ぐ。
 const [a,b,d]=east.at(-1).row
 const rim=([x,z])=>[x,z,.07]
 quad(a,b,rim(a),rim(b),lip)
 quad(b,d,rim(b),null,lip)
 const bottom=([x,z])=>[x,z,-2.44]
 for(const points of [westWall,eastWall,driveWall]){
   for(let j=1;j<points.length;j++){
     const a=points[j-1],b=points[j]
     quad(a,bottom(a),b,bottom(b),wall)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setIndex(index)
 g.computeVertexNormals()
 const m=new T.Mesh(g,light.material(5,null,[1,1,1],true))
 m.name='ウォータープラザ両端の芝とレイガーデン南の車道'
 scene.add(m)
 quayPaintings(scene,light,at,promenade.wet,lawnHeight)
 westBoards(scene,light,at,west)
}

// 観覧席の手すりは照明と一緒に水際で描く。道路の柵は連続した反射のある区間で止める。
export function southRails(add){
 const steel=0x383a3a
 function line(points,pitch,height,bars,wide=.048){
   const vec=([x,z,h])=>new T.Vector3(x,h,z)
   for(let j=1;j<points.length;j++){
     const a=vec(points[j-1]),b=vec(points[j])
     const count=Math.max(1,Math.round(a.distanceTo(b)/pitch))
     for(let i=j===1?0:1;i<=count;i++){
       // 段床脇の短い折れは横桟だけを曲げ、柱を並べ過ぎない。
       if(i===count&&j<points.length-1&&(a.distanceTo(b)<.7||b.distanceTo(vec(points[j+1]))<.7))continue
       const p=a.clone().lerp(b,i/count)
       add(p.x,p.y+height/2,p.z,wide,height,wide,steel)
     }
     for(const h of bars)add.bar(a.clone().setY(a.y+h),b.clone().setY(b.y+h),h===height||height<1.05?.046:.023,steel)
   }
 }
 const outer=roadRows.slice(0,-1).map(({row})=>row[11])
 const [a,b]=outer
 outer[0]=a.map((v,i)=>v+(b[i]-v)*(207.95-a[0])/(b[0]-a[0]))
 // 水辺の柵。協会の360度実写669から測ると、柱は8本続けて2.0m間隔、高さ0.76m、太さ約0.11m、横桟は3本。西の端はX208.0。
 line(outer,2,.76,[.28,.46,.68],.11)
 // 歩道の柵。協会の360度実写669では、間隔約1.8m、柱の高さ1.01m、横の管は2本。
 line([inner(railStart),inner(railEnd)],1.8,1.01,[.61,.91])
}
