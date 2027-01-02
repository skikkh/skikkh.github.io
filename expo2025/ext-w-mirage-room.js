// トイレ7の室内。銀色のしわのある断熱材の天井、手洗いの丸い鏡と白い手すり（トイレ担当W）。
// TOTO（トートー）の納入事例2586の「女性トイレ全体」「男性トイレ」の写真と、中日新聞の動画 TGBCZ9AwbBE の275秒（別のカメラ）から。写真は貼らない。
const cell=.13,shades=[0x4d4f52,0x74777b,0x989b9f,0xb7babd,0xd3d5d7,0xeceded]
const hash=(i,j,k)=>{let h=(i*374761393+j*668265263+k*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const inside=(L,x,z)=>{let r=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,d]=L[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r}
// loop は会場座標の輪。細かい三角形に分け、面の傾きで明るさを変えて、しわの寄った箔にする。
export function foil(kit,loop,y,origin){
  const xs=loop.map(p=>p[0]-origin[0]),zs=loop.map(p=>p[1]-origin[1]),L=loop.map(([x,z])=>[x-origin[0],z-origin[1]])
  const i0=Math.floor(Math.min(...xs)/cell),i1=Math.ceil(Math.max(...xs)/cell),j0=Math.floor(Math.min(...zs)/cell),j1=Math.ceil(Math.max(...zs)/cell)
  // 留めた点から放射状に寄るしわ
  const pins=[];for(let a=Math.floor(i0/7);a<=i1/7+1;a++)for(let b=Math.floor(j0/7);b<=j1/7+1;b++)pins.push([(a*7+4*hash(a,b,5))*cell,(b*7+4*hash(a,b,9))*cell,hash(a,b,3)*6.28])
  const at=(i,j)=>{
    const x=(i+.75*(hash(i,j,1)-.5))*cell,z=(j+.75*(hash(i,j,2)-.5))*cell
    let m=9,h=0;for(const [a,b,t]of pins){const d=Math.hypot(x-a,z-b);if(d<m){m=d;h=Math.sin(Math.atan2(z-b,x-a)*7+t)*Math.min(d,.3)*.06}}
    return [x,y+h+.030*(hash(i,j,4)-.5),z]
  }
  const sets=shades.map(()=>[[],[]])
  for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){
    const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],cut=hash(i,j,7)>.5?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]
    for(const t of cut){
      const [a,b,c]=t.map(k=>q[k]);if(![a,b,c].every(p=>inside(L,p[0],p[2])))continue
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
      let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const l=Math.hypot(nx,ny,nz)*Math.sign(ny||1);nx/=l;nz/=l
      const k=Math.max(0,Math.min(5,Math.floor(3.4+nx*7.5+nz*5.5))),[P,F]=sets[k],n=P.length
      for(const p of [a,b,c])P.push([p[0]+origin[0],p[1],p[2]+origin[1]])
      if(ny>0)F.push(n,n+2,n+1);else F.push(n,n+1,n+2)
      if(l>0)F.push(n,n+1,n+2)
    }
  }
  sets.forEach(([P,F],k)=>{if(P.length)kit.surface(P,F,shades[k],'灯の下')})
}
// 手洗いの脇の、白い U 字の手すりと丸い鏡。p は手洗いの座標（zの正が壁側）。
export function washSide(kit,p,bars){
  const {pipe}=kit
  pipe(p(0,1.42,.262),p(0,1.42,.248),.165,0xa9b0b5,'灯の下',28)
  pipe(p(0,1.42,.268),p(0,1.42,.262),.175,0xd6d8da,'灯の下',28)
  if(bars)for(const x of [-.36,.36]){
    const pts=[p(x,.80,.28)];for(let k=0;k<=8;k++){const t=Math.PI*k/8;pts.push(p(x,.71+.09*Math.cos(t),-.40-.09*Math.sin(t)))}pts.push(p(x,.62,.28))
    for(let i=1;i<pts.length;i++)pipe(pts[i-1],pts[i],.017,0xecedee,'灯の下',10)
  }
}
