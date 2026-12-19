// 27-4の黒い長棟、Kaze-43の仮設門の奥の面だけ。隣の膜と通路には触れない。
export function westPorch(ctx,section){
 const {block,face,front,quad}=ctx
 const match=t=>t.every(([x,y,z])=>x>12.57&&x<23.23&&y>2.98&&y<3.157&&z> -6.891&&z< -6.012)
    &&t.some(q=>q[2]< -6.835)
 const trim=section(ctx,27,match,8)
 // 下面はラベルのないメッシュなので、縁の8面と別に一致を確認する。
 const g=ctx.meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===1272)?.geometry
 if(!g)return
 const ix=g.index.array,under=[]
 for(let j=0;j<ix.length;j+=3){
   if(ix[j]===ix[j+1]||ix[j]===ix[j+2])continue
   const t=[0,1,2].map(i=>ctx.local(g.attributes.position,ix[j+i]))
   if(match(t)&&t.every(q=>q[1]<3))under.push([j,t])
 }
 if(!trim||under.length!==2)return
 for(const [j,t]of under){ix[j+1]=ix[j+2]=ix[j];face(...t,0x20202a)}
 g.index.needsUpdate=true
 trim.remove()
 // 板厚は既存測量面のまま。白く残る下面と取合いを別色にする。
 for(const [,tri] of trim.rows){
    const upper=tri.every(q=>q[1]>3.12)
    face(...tri,upper?0x34353a:0x24252b)
 }
 const silver=0x9b9b99,steel=0x565861,edge=0x13141c
 // 灯具支持と下向きの発光面の周囲。実際の点灯時刻と光量は不明。
 block(17.809,18.158,2.959,2.993,-6.315,-6.493,0x343439)
 for(const a of [17.859,18.096])block(a,a+.012,2.842,2.874,-6.047,-6.398,steel)
 // 角縦材の締め付け。接写で実際に見える2本だけ。
 for(const h of [2.28,3.112]){
   block(23.51,23.65,h,h+.032,-5.354,-5.482,silver)
   block(23.554,23.602,h-.012,h+.048,-5.482,-5.493,steel)
 }
 // 2枚の押し板の周縁と薄い見付け。案内面の判読できない文字は描かない。
 for(const a of [18.052,18.248]){
   block(a-.012,a+.071,.934,1.1,-5.337,-5.344,edge)
   block(a+.006,a+.054,.963,1.071,-5.371,-5.38,silver)
 }
 block(18.476,18.816,1.334,1.649,-5.336,-5.35,0x77787d)
 front(18.504,18.793,1.358,1.62,-5.364,0xd3d4da)
 // −5.26m付近の暗い面に対し、手前の袖は−5.40m付近。戸自体の開閉方式は未特定。
 // 既設の引込面から黒い袖を前へ出し、二つの見付けと内側の小口を分ける。
 for(const [x,r,h,tone] of [[15.985,16.63,2.54,0x292a31],[20.333,21.375,2.547,0x2f3038]]){
   block(x+.009,r-.039,.053,h-.062,-5.254,-5.39,tone)
   block(x-.011,x+.014,.053,h-.062,-5.256,-5.399,edge)
   block(x+.014,r-.039,h-.074,h-.047,-5.328,-5.404,edge)
   block(x+.009,r-.039,.014,.067,-5.337,-5.392,edge)
 }
 // 白い標示の下地を戸面に接続。2人の図記号は右と左に分け、判別困難な下段は空ける。
 block(21.033,21.326,1.953,2.239,-5.379,-5.422,edge)
 const ink=0x23232b
 for(const x of [21.132,21.231]){
   const ring=i=>[x+Math.cos(i*Math.PI/6)*.019,2.167+Math.sin(i*Math.PI/6)*.019,-5.458]
   for(let i=0;i<12;i++)face([x,2.167,-5.458],ring(i),ring(i+1),ink)
   const w=x<21.2?.034:.023
   quad([x-.023,2.14,-5.458],[x+.023,2.14,-5.458],[x+w,2.065,-5.458],[x-w,2.065,-5.458],ink)
   for(const s of [-1,1]){
     const t=x+s*.012
     front(t-.008,t+.008,2.018,2.066,-5.458,ink)
   }
 }
 // 288-3。押し板側、手前の小掲示と戸枠の間にある帯状の縦材。表面はつやを抑える。
 block(18.863,19.061,.179,2.319,-5.332,-5.367,0x34343e)
 block(18.875,19.048,.19,2.306,-5.367,-5.394,0x54545e)
 front(18.896,18.918,.215,2.285,-5.395,0x595960)
 // 白い上下2枚の標示のうち下段は左側をフェンスが隠す。印刷内容を追加しない。
 block(21.035,21.327,1.626,1.916,-5.379,-5.421,edge)
 block(21.046,21.314,1.636,1.903,-5.421,-5.452,0xcccac6)
}
