// 一般施設215。地図と同じ東ゲートの店先を基準とする。x はローソンから公式店、z は広場向き。
// 協会VR 155-0, 156-1・2の柱と出隅を基準に、可動品の手前列と折返しを推定。
// 場内の映像に残る一時的な列。奥の本数は見通せないため、各店の脇に素通りできる通路を残す。
let arranged
export function eastLines(){
 if(arranged)return arranged
 const cones=[],bars=[],walls=[],index=new Map()
 function cone(x,z,color){
  const key=Math.round(x*100)+':'+Math.round(z*100)
  if(!index.has(key)){
   const c=[x,z,color]
   index.set(key,c);cones.push(c)
  }
  return index.get(key)
 }
 function bar(a,b,color){
  const [x,z]=a,[u,v]=b
  bars.push([a,b,color])
  walls.push([Math.min(x,u)-.267,Math.max(x,u)+.267,Math.min(z,v)-.267,Math.max(z,v)+.267])
 }
 function row(x,z,u,v,count,color,skip=-1){
  const points=[]
  for(let i=0;i<=count;i++){
   if(i===skip){points.push(null);continue}
   const w=i/count,p=cone(x+(u-x)*w,z+(v-z)*w,color)
   if(points.at(-1))bar(points.at(-1),p,color)
   points.push(p)
  }
  return [points[0],points.at(-1)]
 }
 const ends=[]
 // 柱の周りだけ桟を分ける。入口前の通り抜けと、列の途中の退避口はつなぐ。
 for(let i=0;i<=7;i++){
  const x=[-5.81,-4.26,-2.72,-1.11,.49,2.06,3.62,5.15][i]
  if(i===3){
   const a=row(x,9.54,x,12.76,2,0),b=row(x,16.55,x,26.08,6,0)
   ends.push([a[0],b[1]])
  }else ends.push(row(x,9.54,x,26.08,10,0,i===0||i===7?5:-1))
 }
 for(let i=0;i<7;i++)bar(ends[i][(i+1)%2],ends[i+1][(i+1)%2],0)
 // 手前の案内札、隣の赤い仕切りと、白い列との間にある黒い支柱。
 const signs=[cone(-3.947,26.884,0),cone(-1.34,26.5,0)]
 const a=cone(3.24,27.02,1),b=cone(5.18,26.91,1)
 bar(a,b,0)
 const white=[]
 for(let j=0;j<5;j++){
  const z=17.44+1.956*j
  white.push(row(10.74,z,22.52,z,6,2))
 }
 for(let i=0;i<4;i++)bar(white[i][i%2],white[i+1][i%2],2)
 row(11.48,26.67,20.86,26.67,5,3)
 row(7.35,18.74,7.35,26.63,5,3)
 row(9.02,18.74,9.02,26.63,5,3)
 const board=[10.18,26.52]
 walls.push([board[0]-.48,board[0]+.48,board[1]-.46,board[1]+.46])
 for(const [x,z,c]of cones){
  const d=c===3?.288:.346
  walls.push([x-d,x+d,z-d,z+d])
 }
 return arranged={cones,bars,walls,signs,board}
}
export function eastLinesBlocked(X,Z){
 if(X<544||X>580||Z< -66||Z> -29)return false
 const x=-.6340814*(X-581.536)+.7732663*(Z+41.62)
 const z=-.7732663*(X-581.536)-.6340814*(Z+41.62)
 if(x< -6.25||x>23||z<9||z>27.54)return false
 if((x+1.1)**2+(z-14.65)**2<.196)return true
 for(const w of eastLines().walls)if(x>=w[0]&&x<=w[1]&&z>=w[2]&&z<=w[3])return true
 return false
}
