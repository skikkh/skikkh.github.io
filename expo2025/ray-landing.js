// E12。踏面の外側と上端の扉。既設の上階の境界と歩行位置を動かさない。
export function rayLanding({quad,point,mark,width75,height,last,top,landing,end,first}){
 const ivory=0xe2dfd9
 const face=(a,b,h,H,t,c)=>quad(point(a,h,t),point(b,h,t),point(b,H,t),point(a,H,t),c)
 function box(a,b,h,H,t,v,c){
  face(a,b,h,H,v,c);face(b,a,h,H,t,c)
  for(const u of [a,b])quad(point(u,h,t),point(u,h,v),point(u,H,v),point(u,H,t),c)
  for(const y of [h,H])quad(point(a,y,t),point(b,y,t),point(b,y,v),point(a,y,v),c)
 }
 // 上段の両脇、踊り場と下段。夜の1.86秒、2.09秒で見える線状光を照射面と分離。
 for(const j of [1,2]){
   const side=j===1?1:-1
   const P=(t,dy,offset)=>point(width75(t,j)+side*offset,height(t)+dy,t)
   for(const [start,finish,n] of [[first,end,36],[end,landing,14],[landing,last,22]])for(let i=0;i<n;i++){
     const a=start+(finish-start)*i/n,b=start+(finish-start)*(i+1)/n
     mark(8)
     quad(P(a,.147,.028),P(b,.147,.028),P(b,.193,.028),P(a,.193,.028),ivory)
     quad(P(a,.193,.028),P(b,.193,.028),P(b,.193,.067),P(a,.193,.067),ivory)
     quad(P(a,.147,.028),P(b,.147,.028),P(b,.152,.067),P(a,.152,.067),0xb3afa6)
     quad(P(a,.187,.067),P(b,.187,.067),P(b,.193,.067),P(a,.193,.067),ivory)
     mark(10)
     quad(P(a,.152,.067),P(b,.152,.067),P(b,.187,.067),P(a,.187,.067),0xe9e4dc)
   }
   // 細い内側の握りは上端で水平になる。柱の内側へ控え、上端・下端に小口を設ける。
   mark(8)
   const ends=[landing+.27,landing+.12,landing,landing-.12,landing-.24,landing-.67,landing-1.11,
     landing-1.55,landing-2.02,landing-2.56,last+.19,last+.09,last,last-.1,last-.25,top+.27]
   const rail=(i,k)=>{
     const t=ends[i],a=k*Math.PI/4
     const y=height(t)*.50+.25*(height(t+.11)+height(t-.11))
     return point(width75(t,j)+side*(.094+.017*Math.cos(a)),y+.805+.02*Math.sin(a),t)
   }
   for(let i=1;i<ends.length;i++)for(let k=0;k<8;k++)
    quad(rail(i-1,k),rail(i,k),rail(i,k+1),rail(i-1,k+1),0xd3d2cd)
   for(const i of [0,ends.length-1])for(let k=1;k<=5;k+=2)
    quad(rail(i,0),rail(i,k),rail(i,k+1),rail(i,k+2),0xc7c8c4)
   for(const n of [0,6,12,18,22]){
     const t=landing+(last-landing)*n/22,x=width75(t,j)+side*.067,h=height(t)+.799
     box(x-.044,x+.044,h-.017,h+.007,t-.013,t+.013,0xb7b8b7)
   }
 }
 // 上階の枠と欄間。ガラスの暗部は室内へ通さず奥へ下げる。
 const l=-.074,r=1.408,mid=.667,sill=4.583,lintel=6.677
 mark(11)
 face(-.66,l,sill,7.648,top-.084,0x53555b)
 face(r,1.94,sill,7.648,top-.084,0x53555b)
 face(l,r,sill,lintel,top-.071,0x505056)
 face(l,r,lintel,7.648,top-.074,0x616068)
 mark(8)
 for(const s of [-.639,l,r,1.919])box(s-.036,s+.036,sill,7.65,top-.096,top+.046,0xc4c2bd)
 box(-.66,1.94,lintel-.016,lintel+.062,top-.088,top+.021,0xc5c3be)
 box(-.66,1.94,7.61,7.676,top-.091,top+.024,0xb9b6b2)
 for(const [a,b]of [[l+.036,mid-.005],[mid+.005,r-.036]]){
   for(const s of [a+.024,b-.024])box(s-.024,s+.024,sill+.014,lintel-.013,top-.079,top+.011,0xd9d6d0)
   for(const y of [sill+.031,lintel-.049])box(a+.048,b-.048,y-.024,y+.024,top-.074,top+.009,0xd0cfc9)
 }
 box(l,r,sill,sill+.016,top-.086,top+.053,0x858584)
 // 写真で判別できる縦の金物は左右の外枠、把手状の金物は中央寄りの一か所。
 for(const s of [l+.022,r-.022])for(const y of [5.665,6.385])
   box(s-.012,s+.012,y,y+.114,top+.04,top+.057,0x857e77)
 box(mid-.084,mid-.056,5.401,5.494,top+.005,top+.043,0x45423e)
 box(mid-.074,mid+.012,5.458,5.486,top+.041,top+.083,0x8b8378)
}
