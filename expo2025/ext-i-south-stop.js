// 東ゲート南の停留所（建物46-5）の木の六角格子。段ごとの張り出しと、板の並び。
// 実写149-0の高精細（立ち位置 480,60.2、目の高さ1.58）から、段ごとの六角の見かけの幅と縦の角度で距離を解いた。3Dは足元ほど外へ出て、樽の形になっていなかった。
// 足元は、担当Sが真上の図から読んだ X 485.25 と0.1m以内で合う。
const deep=[[0,.72],[.4,.58],[1,.42],[1.6,.22],[2.19,0]]
const setback=y=>{if(y<=0)return .72;for(let i=1;i<deep.length;i++)if(y<deep[i][0]){const [a,u]=deep[i-1],[b,v]=deep[i];return u+(v-u)*(y-a)/(b-a)}return 0}
// 平面の弧の中心（53枚の六角の中心に当てた円、半径3.54m）。
export const heart=[488.10,61.14]
export const onShell=(x,y,z)=>x>484.2&&x<487.9&&z>57.9&&z<64.5&&y<2.19&&y>-.2
export function southShift(p){
 if(!onShell(...p))return p
 const [x,y,z]=p,u=heart[0]-x,v=heart[1]-z,l=Math.hypot(u,v)||1,d=setback(y)
 return [x+u/l*d,y,z+v/l*d]
}
// 下の段から。-1は木の板、1と2は黒い表示面（夜の光の色が違う）、0は抜けた枠。左（北西）から右（南東）へ。
const looks=[
 [-1,1,1,-1,2,2,2,2,-1,0,0],
 [-1,1,2,2,2,-1,2,-1,0,0],
 [-1,1,1,2,2,2,2,2,-1,0,0],
 [1,-1,1,2,2,2,2,-1,0,0],
 [-1,1,1,-1,-1,-1,-1,-1,0,0,0]
].flat()
export function southParts(parts){
 let n=0
 return parts.map(p=>{
  const q=p.slice(0,2)
  if(p[0]===5)return [...q,p[2].map(southShift),p[3],looks[n++]]
  return [...q,...p.slice(2).map(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)?southShift(a):a)]
 })
}
