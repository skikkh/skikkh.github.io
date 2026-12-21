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
 // 運営資料7頁。階段脇の案内板の正面、側面と台座。写真の下段の写真・細字は文言を補わない。
 mark(8)
 box(-2.45,-1.76,.009,1.784,3.341,3.499,0x0f5c60)
 box(-2.46,-1.75,-.006,.05,3.29,3.55,0x334947)
 mark(12)
 face(-2.449,-1.761,.04,1.775,3.506,0x0a6d70)
 // 上階の枠と欄間。開放時の両扉は縦枠側へ回し、踊り場からの通路を空ける。
 const l=-.074,r=1.408,mid=.667,sill=4.583,lintel=6.677
 mark(11)
 face(-.66,l,sill,7.648,top-.084,0x53555b)
 face(r,1.94,sill,7.648,top-.084,0x53555b)
 face(l,r,lintel,7.648,top-.074,0x616068)
 mark(8)
 for(const s of [-.639,l,r,1.919])box(s-.036,s+.036,sill,7.65,top-.096,top+.046,0xc4c2bd)
 box(-.66,1.94,lintel-.016,lintel+.062,top-.088,top+.021,0xc5c3be)
 box(-.66,1.94,7.61,7.676,top-.091,top+.024,0xb9b6b2)
 for(const s of [l+.045,r-.045]){
   for(const t of [top-.075,top-.71])box(s-.022,s+.022,sill+.014,lintel-.013,t-.024,t+.024,0xd9d6d0)
   for(const y of [sill+.031,lintel-.049])box(s-.022,s+.022,y-.024,y+.024,top-.69,top-.1,0xd0cfc9)
   const dir=s<mid?1:-1,k=s+dir*.06
   box(k-.016,k+.016,5.4,5.54,top-.66,top-.63,0x514f4e)
   box(k-.018,k+.018,5.46,5.49,top-.65,top-.48,0xa19d95)
   for(const y of [5.665,6.385])box(s-.012,s+.012,y,y+.114,top+.04,top+.057,0x857e77)
 }
 box(l,r,sill,sill+.016,top-.086,top+.053,0x858584)
}
