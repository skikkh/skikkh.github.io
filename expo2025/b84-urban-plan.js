// 西の URBAN RESEARCH EXPO2025 STORE（S74・L-101）の位置と通れる範囲。近づく前に要る軽い情報だけを置く。
// 店先: s は通りから見て右、q はガラスから室内（m）。売場の壁と棚は斜めの店先ではなく棟に平行なため、
// セブン正面の軸へ戻した U・D で持つ。U=0・D=0 は s=0・q=0 と同じ点。
const long=Math.hypot(14.72,17),ca=14.72/long,sa=17/long
export const turn=-Math.atan2(17,14.72)
export const toUD=(s,q)=>[ca*s-sa*q,sa*s+ca*q]
export const toSQ=(u,d)=>[ca*u+sa*d,ca*d-sa*u]
// 店先の方立の芯。rightShop と同じ値。扉は A=8、B=14 番目の右。
export const bars=[.53,1.45,2.43,3.43,4.42,5.42,6.4,7.38,8.436,10.266,11.28,12.25,13.23,14.22,15.257,17.086,18.12,19.03,20.03,21,21.96]
export const gates=[[9.35084,1.82961],[16.17141,1.82915]]
export const hinges=[[8.4013,0],[10.2613,1],[15.2609,0],[17.121,1]]
// 店先の面を抜く前の元の面。隅柱の2面は間口の外に残す。
export const site={key:'84',file:'b84-urban.js',at:[-246.40465298,94.49613491,-.946932769,-.321431695],size:[22.25,16.2],zone:[-.4,22.9,-1.3,16.3],late:true,
 cuts:[{label:'3-84-0',flat:[.4987,21.9934,-.03,3.0252]}],doors:gates}

// 客側の床（UD）。北の白壁、姿見の折返し、寄せ書きと白い戸の壁、奥の短い白壁、試着室とレジの背面の順。
const front=s=>toUD(s,.07)
export const walls={north:-.18,fold:7.95,message:1.6,back:16.2,side:4.6,rear:17.2,end:14.66}
const w=walls
export const room=[front(-.13),[w.north,w.fold],[w.message,w.fold],[w.message,w.back],[w.side,w.back],[w.side,w.rear],[w.end,w.rear],front(22.42)]
// 什器の外形。測定帯01〜16と写真から。ud=[U0,U1,D0,D1]、sq=[s0,s1,q0,q1]。
export const ud={
 red:[-.18,.13,3.3,7.02],crates:[1.33,2,4.64,5.94],scaffoldA:[2.7,4.16,7.15,9.65],scaffoldB:[2.74,4.2,9.79,11.25],column:[4.41,4.71,10.83,11.13],
 scaffoldC:[3.55,4.99,12.3,13.34],stoolC:[2.78,3.12,12.78,13.06],railC:[2.7,4.6,13.4,14.27],stack:[3.28,3.88,15.7,16.2],mirror:[4.16,5.06,15.96,16.25],
 fitA:[4.6,5.8,16.25,17.2],poleA:[5.78,5.88,16.2,16.74],trunks:[5.8,7.55,16.68,17.2],mirrorB:[7.6,8.62,16.65,17.2],fitB:[8.68,9.22,16.1,17.2],nook:[9.2,9.92,16.55,17.2],queue:[10.47,11.48,14.65,14.75],register:[9.92,12.14,15.55,16.34],staff:[9.92,14.8,15.55,17.3]
}
export const sq={windowA:[2.5,7.55,.2,.74],windowB:[11.1,14,.24,.9],ledgeB:[10.5,11.4,.3,.55],douser:[14.4,14.68,.3,.5],inner:[12.31,13.7,1.93,2.92],row:[13.9,15.85,3.94,4.54],rowEnd:[15.85,16.13,3.82,4.66],rackB:[14.2,14.93,1.66,3.18],table:[14.83,16.04,1.82,2.46],clearBox:[16,16.68,1.9,2.7],doll:[16.42,17.06,2.4,2.84],stand:[17.28,17.5,.2,.4]}
export const poles=[[-.055,.339],[7.372,.345],[14.231,.345],[22.096,.345]]
export const leaf=.9
const body=.19
const inside=(list,x,y)=>{let hit=false;for(let i=0,j=list.length-1;i<list.length;j=i++){const [a,b]=list[i],[c,e]=list[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)hit=!hit}return hit}
function margin(list,x,y){
 let r=9
 for(let i=0;i<list.length;i++){const [a,b]=list[i],[c,e]=list[(i+1)%list.length],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(y-b)*v)/(u*u+v*v)));r=Math.min(r,Math.hypot(x-a-t*u,y-b-t*v))}
 return r
}
const hits=(set,x,y)=>Object.values(set).some(([a,b,c,e])=>x>a-body&&x<b+body&&y>c-body&&y<e+body)
// true=歩ける、false=歩けない、undefined=この店は関与しない
export function urbanWay(s,q){
 // 外へ開いたままの4枚の戸
 if(q<.02&&q>-.97-body&&hinges.some(([h])=>Math.abs(s-h)<.03+body))return false
 const gate=gates.some(([c,l])=>Math.abs(s-c)<l/2-body-.02)
 if(q<=.34){
  if(gate)return q>-1.12?true:undefined
  return q>-.3&&s>-.1&&s<22.45?false:undefined
 }
 const [u,d]=toUD(s,q)
 // 北の白壁より先は水空側の階段と前室、背面の壁より先は別棟。歩行は一歩21cmまでなので、壁の帯はそれより厚く閉じる
 if(u<w.north-.12||d>w.rear+.02||u>w.end+.1)return
 if(!inside(room,u,d)||margin(room,u,d)<body)return false
 return !(hits(ud,u,d)||hits(sq,s,q)||poles.some(([a,b])=>Math.hypot(s-a,q-b)<.178+body))
}
