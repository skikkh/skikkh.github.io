// ベルギー館〔Belgium〕の屋上のカフェ。大きな窓、三角の窓、扉、灯り、吹抜けの手すりが3Dに無かった。
// 寸法は、協会の360度実写 RU-out27 と RU-out26（立ち位置は棟と胸壁の角で解き、使わなかった扉の位置が両方で5cm以内に合った）と、
// 来場者の写真2枚（掬茶 2025年8月31日 晴れ、武田信徳 2025年7月16日。どちらもリングの上から）で読んだ。
import {workbench} from './facility-kit.js'
import {part} from './ext-c-one.js'
// 屋上の壁。a から b へ進むと、外は左手の側。
export const sides={
 東翼:[[-242.8,-107.1],[-250.2,-109.3]],
 奥の西向き:[[-252,-108.2],[-253.9,-101.7]],
 奥の北向き:[[-253.9,-101.7],[-258.4,-100.6]],
 奥の東向き:[[-258.4,-100.6],[-261.6,-104.1]],
 西:[[-264.1,-103.8],[-268.2,-90.3]]
}
// 元の壁の面は、上の折れ線より少し外か内にある（会場モデルの頂点から）。部品はその面から測って置く。
export const face={東翼:.05,奥の西向き:.02,奥の北向き:.03,奥の東向き:-.02,西:-.05}
export const FLOOR=10.3
// [壁, 左, 右, 高さの折れ線（左の下から時計回り）, 縦の桟の位置]
export const panes=[
 ['東翼',1,4.9,[[1,FLOOR],[1,12.4],[4.9,12.4],[4.9,FLOOR]],[1.95,2.9,3.9]],
 ['奥の西向き',2.55,6.35,[[2.55,FLOOR],[2.55,11.05],[6.35,12.35],[6.35,FLOOR]],[4.42]],
 ['奥の北向き',.17,4.12,[[.17,FLOOR],[.17,12.4],[4.12,12.4],[4.12,FLOOR]],[2.42]],
 ['奥の東向き',.32,4.12,[[.32,FLOOR],[.32,12.35],[4.12,11.05],[4.12,FLOOR]],[2.25]]
]
// 扉。開いた扉と奥は館内の部品（S08）が描き、来場者が通るので、口は塞がない。口（8.09〜9.96、高さ12.65まで）の外に、灰色の枠と上の横長のガラスだけを足す。
export const door={wall:'西',l:8.0,r:10.05,top:13.05,hole:[8.09,9.96,12.65],glass:[[8.2,9.86,12.74,12.97]]}
export const lamps=[['奥の西向き',2.85,13.1],['奥の西向き',4.05,13.1],['西',10.55,13.35]]
export const well={x:-257.44,z:-105.8,turn:.291,r:5.15}
export const at=(w,t,q)=>{const o=q+face[w],[a,b]=sides[w],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;return [a[0]+x*t-z*o,a[1]+z*t+x*o]}
export const top=(shape,t)=>{const q=shape.slice(1,3);return q[0][1]+(q[1][1]-q[0][1])*(t-q[0][0])/(q[1][0]-q[0][0])}
export function belgiumRoof(scene,light,ground){
 const kit=workbench(scene,light,'ベルギー館の屋上のカフェ',-257,-101,16,ground),dark=0x232b30,white=0xe2e5e8,steel=0xb4b8bb
 const bar=(w,l,r,b,t,o,d,c,k)=>kit.strip(at(w,l,o),at(w,r,o),b,t,d,c,k)
 for(const [w,l,r,shape,posts]of panes){
  const p=shape.map(([t,y])=>{const [x,z]=at(w,t,.03);return [x,y,z]})
  kit.surface(p,[0,1,2,0,2,3],dark,'ガラス')
  kit.surface(p,[2,1,0,3,2,0],dark,'ガラス')
  for(const [i,t]of [l,...posts,r].entries()){const e=i===0||i===posts.length+1?.035:.03;bar(w,t-e,t+e,FLOOR,top(shape,t),.05,.08,white)}
  bar(w,l,r,FLOOR,FLOOR+.07,.05,.08,white)
  const h=t=>{const [x,z]=at(w,t,.05);return [x,top(shape,t),z]};kit.pipe(h(l),h(r),.032,white,'普通',8)
 }
 // 三角の窓と大きな窓が出会う隅の白い柱
 bar('奥の西向き',6.39,6.74,FLOOR,12.38,.06,.12,white);bar('奥の北向き',4.16,4.6,FLOOR,12.4,.06,.12,white)
 // 扉の枠
 const [hl,hr,ht]=door.hole
 bar(door.wall,door.l,hl,FLOOR,door.top,.05,.10,steel);bar(door.wall,hr,door.r,FLOOR,door.top,.05,.10,steel);bar(door.wall,hl,hr,ht,door.top,.05,.09,steel)
 for(const [l,r,b,t]of door.glass)bar(door.wall,l,r,b,t,.10,.012,dark,'ガラス')
 for(const [w,t,y]of lamps)bar(w,t-.06,t+.06,y-.09,y+.09,.07,.14,white)
 // 六角の吹抜けを囲む白い手すり
 const lean=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t),ring=i=>{const a=well.turn+Math.PI/3*(i-.5);return [well.x+Math.cos(a)*well.r,well.z+Math.sin(a)*well.r]}
 // 南の3辺は窓の壁に接しているので、広場の側の3辺だけに立てる。両端は壁の手前で止める。
 for(let i=3;i<6;i++){
  const a=i===3?lean(ring(3),ring(4),.07):ring(i),b=i===5?lean(ring(6),ring(5),.07):ring(i+1)
  for(const [y,r]of [[FLOOR+1.08,.022],[FLOOR+.12,.014]])kit.pipe([a[0],y,a[1]],[b[0],y,b[1]],r,white,'普通',8)
  for(let k=0;k<(i===5?5:4);k++){const x=a[0]+(b[0]-a[0])*k/4,z=a[1]+(b[1]-a[1])*k/4;kit.pipe([x,FLOOR,z],[x,FLOOR+1.08,z],.018,white,'普通',8)}
 }
 const item=kit.end()
 item.group.traverse(m=>{if(m.name==='ガラス')part(m.material,'ガラス')})
 return item
}
