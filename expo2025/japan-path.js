// E10。近景の支持床と障害物を同じ三角形・線分から登録する。
// 読み込み前と解放後は区画の判定へ戻す。高さは会場座標。
let active
export function japanFloor(x,z){
 if(!active||x<331.3||x>440.7||z<34||z>126)return
 return active(x,z)
}
export function closeJapan(){active=undefined}

export function japanPath(){
 const grid=new Map(),occupied=new Map()
 const key=(x,z)=>(Math.floor(x/3)<<10)+Math.floor(z/3)
 function add(points,pad,record){
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  const left=Math.floor((Math.min(...xs)-pad)/3),right=Math.floor((Math.max(...xs)+pad)/3)
  const start=Math.floor((Math.min(...zs)-pad)/3),end=Math.floor((Math.max(...zs)+pad)/3)
  for(let i=left;i<=right;i++)for(let j=start;j<=end;j++){
   const id=(i<<10)+j
   let cell=grid.get(id)
   if(!cell)grid.set(id,cell=[])
   cell.push(record)
  }
 }
 function block(a,b=a,r=0){
  const dx=b[0]-a[0],dz=b[1]-a[1],pad=r+.185
  add([a,b],pad,{wall:true,x:a[0],z:a[1],dx,dz,dot:1/(dx*dx+dz*dz||1),limit:pad*pad})
 }
 function floor(a,b,c){
  const dx=b[0]-a[0],dz=b[2]-a[2],ux=c[0]-a[0],uz=c[2]-a[2]
  const det=dx*uz-dz*ux
  if(Math.abs(det)<1e-7)return
  add([[a[0],a[2]],[b[0],b[2]],[c[0],c[2]]],0,{x:a[0],z:a[2],dx:dx/det,dz:dz/det,
   ux:ux/det,uz:uz/det,h:a[1],f:b[1]-a[1],g:c[1]-a[1]})
 }
 function height(x,z){
  const spans=occupied.get(Math.round((z-33)*10))
  if(spans){
   const col=Math.round((x-335)*10)
   for(let i=0;i<spans.length;i+=2)if(col>=spans[i]&&col<spans[i+1])return false
  }
  const list=grid.get(key(x,z))
  if(!list)return
  let y
  for(const e of list){
   const u=x-e.x,v=z-e.z
   if(e.wall){
    const s=Math.max(0,Math.min(1,(u*e.dx+v*e.dz)*e.dot))
    if((u-s*e.dx)**2+(v-s*e.dz)**2<e.limit)return false
   }else{
    const a=u*e.uz-v*e.ux,b=v*e.dx-u*e.dz
    if(a>=-1e-6&&b>=-1e-6&&a+b<1.000001)y=e.h+a*e.f+b*e.g
   }
  }
  if(y===undefined&&(x-394.4)**2+(z-80.7)**2<39.2**2)return false
  return y
 }
 return {block,floor,height,install(rows,store){
  // 既存の腰壁・縁石と追加部材の張り出しは、実際に残る三角形を10 cm間隔で検査した区間。
  if(rows)for(const [row,...spans] of rows)occupied.set(row,spans)
  active=store?(x,z)=>x<348.8&&z>104.7&&z<116.5?store(x,z)??height(x,z):height(x,z):height
 }}
}
