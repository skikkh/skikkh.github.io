// Kaze-81の側面画面と舞台の間。WPL-PU設置写真の16区画を10cm格子の前面へ合わせた。
// 投射角は上から8、4、4台ごとの当てはめ。隣接面との重なりを防ぐため奥の高さだけを控える。
export function arenaArrays(cabinet,metal){
 for(const [x,z,yaw,upper,middle,lower,plane] of [[-30.201,2.488,-.0373,2.012,4.568,12.141,.732],[-8.66,2.514,.0126,1.326,3.751,11.609,.775]]){
   let h=11.011,v=z
   const sn=Math.sin(yaw),cs=Math.cos(yaw)
   for(let i=0;i<16;i++){
     const a=(i<8?upper:i<12?middle:lower)*Math.PI/180
     const b=Math.sin(a),c=Math.cos(a)
     const part=(emit,u,y,e,w,H,d,tone)=>{
       const t=v-z+y*b+e*c
       emit(x+u*cs+t*sn,h+y*c-e*b,z+t*cs-u*sn,w,H,d,tone,yaw,a)
     }
     // 前面の金網、塗装された箱と側板の継手。密な網目の反復は描かない。
     part(cabinet,0,-.1855,-.271,1.096,.309,.510,0x17181d)
     part(metal,0,-.1855,-.009,1.112,.360,.018,0x303139)
     for(const u of [-.558,.558]){
       part(metal,u,-.1855,-.074,.02,.357,.146,0x25262d)
       part(metal,u,-.052,-.048,.019,.046,.06,0x464850)
     }
     v-=.371*b
     h-=.371*c
   }
   // 2本の縦材と水平の振れ止め。取付位置の細部は近似。
   for(const t of [-.461,.461]){
     metal(x+t,8.011,plane+.041,.065,6.144,.089,0x26282e)
     for(const [y,end] of [[10.79,z-.47],[8.74,z-.56],[6.085,z-.813]])
       metal(x+t,y,(plane+end)/2,.071,.088,end-plane,0x32343b)
   }
   metal(x,11.044,z-.22,1.121,.076,.456,0x41434b)
 }
}
