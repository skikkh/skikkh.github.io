// 入場時の案内・展示解説と額。読めた文字と実際の色の区分を使う。
// 地図や動画の画像をそのまま模型に貼らない。小さい印や作品の描写は簡略化。
function drawing(c){
 function box(x,y,w,h,colour,r=0){
   c.fillStyle=colour
   if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   else c.fillRect(x,y,w,h)
 }
 function disk(x,y,r,col,h=r){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()
 }
 function path(points,col,fill=false,w=1){
   c.beginPath()
   for(const [x,y]of points)c.lineTo(x,y)
   if(fill){c.closePath();c.fillStyle=col;c.fill()}
   else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 }
 function title(words,x,y,w,h,color='#302927',weight='500',family='Arial,"Hiragino Sans",sans-serif'){
   c.fillStyle=color;c.font=weight+' '+h+'px '+family;c.textAlign='center';c.textBaseline='middle'
   c.fillText(words,x,y,w)
 }
 c.lineJoin=c.lineCap='round'
 return {box,disk,path,title}
}
export function signs(c){
 const {box,disk,path,title}=drawing(c)
 // 公開会期の導入展示前で確認できる掲示。動画4X9nmBhDDGQ 表示5.5秒。
 box(0,0,520,855,'#efece2')
 title('「いのちの未来」',260,52,261,14)
 title('SPONSOR',260,84,225,34)
 function rank(t,y){
   const ramp=c.createLinearGradient(65,0,454,0)
   for(const [s,d]of [[0,'#b9b4a8'],[.5,'#fbf8f0'],[1,'#bbb7ad']])ramp.addColorStop(s,d)
   box(65,y-8,392,16,ramp)
   title(t,260,y,211,16,'#493b34',600)
 }
 rank('Platinum Partner',132)
 box(95,168,24,61,'#1e50a4')
 disk(132,198,11.5,'#ef4135')
 path([[146,229],[178,229],[162,169]],'#30a15e',true)
 title('HASEKO',135,253,83,24)
 title('HASEKO Group',313,208,238,54)
 rank('Silver Partner',314)
 title('KOKUYO',169,367,204,34,'#2f2929',670)
 disk(323,365,19,'#d6373f')
 disk(323,365,15.5,'#f3ede7')
 disk(323,365,11,'#d6373f',14)
 title('SHIONOGI',394,367,111,19,'#29262b',690)
 for(const [x,y,k] of [[104,418,'#009fcc'],[120,420,'#50b9b8'],[141,414,'#9bcc4a']]){
   path([[x-11,y],[x-2,y-5],[x+12,y],[x+4,y+5]],k,true)
 }
 title('sysmex',185,438,110,26,'#1857a0',620)
 for(let j=0;j<3;j++){
  disk(307+j*9,410+j*7,9,['#2483c4','#74356f','#e22737'][j])
  disk(307+j*9,410+j*7,5.5,'#eeeada')
 }
 title('JAPAN FEDERATION OF',393,421,107,9,'#171721',720)
 title('KAIGO BUSINESS PROVIDERS',393,430,120,9,'#171721',720)
 box(337,438,118,4,'#e13728')
 title('DENSO',260,486,121,30,'#e63234','italic 800')
 title('Crafting the Core',260,509,133,15,'#e63234')
 title('Hankyu Hanshin Holdings, Inc.',260,548,279,19,'#5c5250')
 rank('Bronze Partner',598)
 title('KYOCERA',171,633,84,17,'#1a161a',700)
 path([[105,623],[123,621],[122,641],[111,636],[112,631]],'#e24339',true)
 title('HEART-S',351,632,122,21,'#376740','italic 550')
 title('Fujikin',163,674,109,23,'#1082b9','italic 800')
 title('HORIBA',351,674,128,24,'#4a6bae',790)
 rank('Partner',720)
 title('IWASE COSFA',137,750,87,11,'#6b678d',660)
 title('大阪芸術大学',261,750,91,11,'#292121',630)
 title('TOYO BEAUTY',388,750,87,11,'#876959',570)
 rank('Supplier',788)
 box(219,812,14,11,'#e8c034')
 title('ALSOK',265,819,62,15,'#343781','italic 700')
 // 縦型案内の待機状態。人物と衣服は案内画面の構成を示す略画。
 c.save();c.translate(533,2)
 const grd=c.createLinearGradient(0,0,240,541)
 grd.addColorStop(0,'#bb221b');grd.addColorStop(.66,'#e23322');grd.addColorStop(1,'#c22719')
 box(0,0,298,535,grd)
 title('｜＜　最初に戻る',62,28,103,12,'#fff')
 box(8,49,82,48,'#c8e7ee',6);box(8,49,82,21,'#6e9cd5',5)
 title('日本語',45,59,58,13,'#fff')
 title('English',43,82,65,13,'#34455d')
 disk(152,198,37,'#3c404f',46)
 disk(152,209,29,'#cce0ee',38)
 path([[119,193],[127,163],[166,160],[184,192],[150,174]],'#384253',true)
 disk(140,207,2.2,'#24253d');disk(164,207,2.2,'#24253d')
 path([[146,224],[153,225],[158,223]],'#8b6572',false,1.5)
 path([[139,237],[162,237],[167,248],[197,264],[224,323],[185,341],[191,531],[112,531],[117,340],[78,322],[100,263],[132,249]],'#303340',true)
 path([[87,322],[99,341],[164,333],[184,335]],'#bed5e9',false,20)
 path([[212,322],[215,350],[150,332],[131,334]],'#cedfeb',false,19)
 path([[185,300],[213,285],[226,308],[198,322]],'#78c6ee',true)
 box(28,390,242,137,'#e5f5f5',6)
 box(33,478,231,43,'#bb2920',7)
 title('案内開始',149,499,113,20,'#fff',650)
 c.restore()
 // エスカレーターの額。竣工時の配置を使い、原画を特定できない額は光の向き・明暗と構図の近似。
 const warm=['#b5a793','#9a6c44','#dbcbbb','#f5f4e9','#8b8176','#865443']
 for(let i=0;i<17;i++){
   c.save()
   c.translate(3+215*(i%7),875+176*Math.floor(i/7))
   box(0,0,208,171,i%3===2?'#d7b281':i%3===1?'#ebe6df':'#d0c1c0')
   box(5,5,198,161,'#eeebe4')
   c.beginPath();c.rect(10,10,188,151);c.clip()
   const grad=c.createLinearGradient(10,10,157,164)
   grad.addColorStop(0,i%2?'#f7f6f2':'#70665f');grad.addColorStop(1,i%3?'#dfd5c9':'#fff4da')
   box(10,10,188,151,grad)
   if(i===14){
    for(let k=0;k<180;k++)disk((k*73)%215,(k*37.94)%167,10,['#852b14','#b9531a','#6d6711','#f79c23','#9d6914','#435a24'][k%6])
    path([[73,0],[92,26],[76,69],[102,100],[140,156],[138,173]],'#bebfc5',43)
    path([[84,0],[98,26],[81,66],[111,106],[133,143],[130,173]],'#f2e6ba',2.5)
    box(75,61,8,16,'#b12c14')
   }else if(i===1||i===4||i===9||i===10){
    for(let j=0;j<9;j++)path([[8,12+j*18],[197,12+j*18]],'#7d736e',.7)
    const d=i===1?'#22201d':warm[i%6]
    if(i===1){
      disk(102,64,22,d,29);box(88,71,14,36,d);disk(96,137,42,d,51)
      path([[110,54],[128,72],[113,75]],d,true)
      path([[111,151],[134,115],[143,82]],d,false,12)
    }else{
      disk(108,59,8,d);disk(108,91,11,d,23)
      path([[61,52],[87,77],[123,75],[152,97]],d,false,7)
      path([[79,137],[107,98],[130,127]],d,false,8)
    }
   }else{
    const k=(i*7)%5+1
    for(let j=0;j<k;j++){
     const x=15+159*(j+.5)/k,y=66+20*Math.cos(j*149+i*11)
     const r=36/(1+.42*j+.146*i)
     disk(x,y,r,warm[(i+j)%6],r*1.25)
     disk(x,y-r*.66,r*.95,'#3c302f',r*.6)
     disk(x,173,r*2.2,['#514749','#debaad','#544536','#dcd1c2','#703429'][(i*2+j)%5],93-r*.47)
     path([[x-r,y+r*2.6],[x+r,y+1.7*r],[x+1.25*r,y+2.68*r]],warm[(i+j+3)%6],false,6)
    }
   }
   c.restore()
 }
 // 展示名。読み取れない説明本文、印、案内画面の細かい文言は補っていない。
 title('いのちの歩み',1187,76,619,102,'#f8f5ef',600)
 title('Journey of Life',1187,182,621,76,'#f8f5ef',570)
 // 説明札。題のほかは映像3.5秒で読めた行の位置・長さ・濃さだけを置く。
 for(const [j,t]of ['土偶','埴輪','仏像','能面','文楽人形','アンドロイド'].entries()){
   const x=662+292*(j%3),y=j<3?572:1236,k=288
   box(x,y,k,k,'#f2d2bc')
   c.fillStyle='#4a332c';c.font='600 25px "Hiragino Sans",sans-serif';c.textAlign='left';c.textBaseline='middle'
   c.fillText(t,x+.075*k,y+.115*k,.5*k)
   const row=(v,l,r,h,col,n)=>{
     c.fillStyle=col
     for(let u=l,i=0;u<r-.004;i++){
       const w=Math.min(r-u,.012+.021*Math.abs(Math.sin(i*12.9+n*4.7)))
       c.fillRect(x+u*k,y+(v-h/2)*k,w*k,h*k);u+=w+.006
     }
   }
   row(.185,.08,.36+.05*t.length,.014,'#a98877',j)
   for(let i=0;i<3;i++)row(.262+.058*i,.08,i<2?.93:.7,.024,'#9d7a6b',j+i*3)
   for(let i=0;i<3;i++)row(.495+.054*i,.08,i<2?.93:.78,.015,'#bb9886',j+i*5+1)
   row(.725,.62,.93,.012,'#bb9886',j+9);row(.805,.7,.93,.02,'#9d7a6b',j+11);row(.86,.78,.93,.012,'#bb9886',j+13)
 }
}

// 二階のスクリーンに投影された街路・庭・車窓の色と奥行き。映像本編は収録しない。
export function scenery(c){
 const {box,disk,path}=drawing(c)
 let seed=753
 const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const linear=(a,b,...colors)=>{
  const gr=c.createLinearGradient(0,a,0,b)
  colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v))
  return gr
 }
 const line=(a,b,col,w=1)=>path([a,b],col,false,w)
 function zone(x,y,w,h,f){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore()
 }
 function tree(x,y,s,season=false){
  const leaves=season?['#fcdfed','#fad4ee','#f1acca','#f0c9e5','#fbf0f1']:['#2e5142','#65863c','#b6c541','#90ae39','#ddda7c']
  line([x-s*.04,y],[x,y-s*.842],'#52483e',s*.039)
  for(let i=0;i<14;i++){
   const u=x+(rnd()-.5)*s*.72,v=y-s*(.77+.21*rnd()-.37*Math.abs(x-u)/s)
   line([x-s*.03,y-s*.397],[u,v],'#4f4e38',s*.0077)
   for(let j=0;j<26;j++){
    const q=rnd()*.15,a=rnd()*6.283
    disk(u+Math.cos(a)*q*s,v+Math.sin(a)*q*s,s*(.009+.038*rnd()),leaves[Math.min(4,Math.floor(1.5-1.46*Math.sin(a)+1.6*rnd()))])
   }
  }
 }
 function horizon(y,deep){
  for(let j=0;j<4;j++){
   const f=[[0,y+3]]
   for(let i=0;i<=80;i++)f.push([i*13,y-(.111+Math.abs(.29*Math.cos(.213*i+j*3))+.266*rnd())*(4-j)*deep])
   f.push([1040,y+8]);path(f,['#afc8d8','#8fa7c4','#649393','#5a7d73'][j],true)
  }
 }
 zone(0,0,1024,512,()=>{
  box(0,0,1024,512,linear(0,465,'#85dcff','#e7faf9','#f8fbcd','#94b648','#32643b'))
  horizon(298,31)
  // 重なるアーチとガラスのキャノピー
  for(const x of [41,483,778]){
   const width=x===483?321:211
   for(let i=0;i<3;i++){
    const y=134-i*6
    disk(x,y,width,linear(110,180,'#b2c2ce','#668d92','#eaf9fa'),56-5*i)
    disk(x,y-14,width-14,linear(76,156,'#dae9e9','#e4eeeb','#9dd2db'),46-4*i)
   }
   for(let i=0;i<24;i++){
    const u=(i+.5)/24*Math.PI
    line([x+width*Math.cos(u),142+43*Math.sin(u)],[x+width*.62*Math.cos(u),298+25*Math.sin(u)],'#ffffffab',4)
   }
  }
  box(0,291,1024,26,'#7fb042')
  for(let i=0;i<19;i++)tree(i*59,315+12*rnd(),48+73*rnd())
  disk(670,360,591,'#d3eae4',45)
  disk(669,354,585,'#78bcbf',35)
  disk(575,356,341,'#a4d165',6)
  path([[0,408],[334,349],[517,342],[379,391],[354,462],[472,512],[0,512]],'#eee5ca',true)
  for(const t of [0,1,2]){
   const v=284-t*7
   path([[0,432-41*t],[307,v+49],[483,v+27],[656,v+31],[928,389-19*t]],t>1?'#99a5a6':'#fff9da',false,3)
  }
  tree(876,461,374);tree(949,431,219);tree(651,403,186);tree(62,354,186)
  for(let j=0;j<470;j++)disk(380+655*rnd(),450+74*rnd(),1+rnd()*6,rnd()<.5?'#99ac4f':'#ebc16d',1.27)
  box(0,0,1024,12,'#343f4c');box(0,16,1024,4,'#ffffffbf')
 })
 zone(1024,0,512,512,()=>{
  box(0,0,512,512,linear(0,470,'#a1d8f1','#edf7ff','#fffdea','#e1e1d9'))
  for(let i=0;i<5;i++){
   const x=i*172-127
   path([[x,512],[x+128,260],[x+255,-5],[x+205,-5],[x+109,260],[x-25,512]],'#ffffffae',true)
   path([[x+210,512],[x+83,258],[x-60,0]],'#8bb6c07d',false,12)
  }
  path([[0,153],[512,153],[512,173],[0,173]],'#f4faf1',true)
  box(0,187,512,19,'#f3faff');box(0,359,512,17,'#b5dbab')
  tree(397,437,179);tree(56,396,127)
 })
 zone(0,512,1024,396,()=>{
  box(0,0,1024,396,linear(0,396,'#4268b6','#e4ecff','#b5b6ca','#6a6670'))
  horizon(193,30)
  path([[322,154],[473,17],[600,155]],'#bfcadf',true)
  path([[385,96],[473,17],[538,96],[498,73],[494,102],[471,58],[430,97],[442,69]],'#f9fcff',true)
  path([[436,267],[602,267],[963,409],[127,404]],'#aea8a7',true)
  for(let j=0;j<20;j++)line([142,288+j*6],[986,288+j*6],'#55434167',1)
  for(const d of [-1,1])for(let j=0;j<7;j++){
   const s=1+.42*j,x=519+d*(104+j*18+j*j*9),y=271+6.6*j+j*j*1.87,w=69*s
   box(x-w*.47,y-s*44,w*.94,s*51,'#956d56')
   for(let i=0;i<9;i++)box(x+w*(i/9-.46),y-s*42,w*.093,s*45,i%3?'#4e403f':'#332935')
   for(let i=0;i<2;i++){
    const z=y-32*s-36*s*i
    box(x-w*.49,z,w*.98,28*s,'#f8d8a6')
    for(let l=0;l<16;l++)box(x+w*(l/16-.49),z,w*.052,24*s,'#3c3544')
    path([[x-w*.67,z],[x-w*.4,z-17*s],[x+w*.39,z-17*s],[x+w*.65,z]],'#313545',true)
    line([x-w*.65,z],[x+w*.65,z],'#e0d3c1',1.89*s)
    box(x-w*.398,z+27*s,w*.16,3*s,'#de3732')
   }
  }
  for(const [x,y,s] of [[193,353,222],[765,336,170],[611,289,81],[328,312,157]])tree(x,y,s,true)
 })
 zone(1024,512,512,396,()=>{
  box(0,0,512,396,linear(0,396,'#396fd5','#88d6fd','#f8f9fb','#8ccfc8'))
  for(let i=0;i<44;i++){
   const x=rnd()*512,s=rnd()**2*204,w=6+rnd()*29
   box(x,292-s,w,s,'#4978b3')
   box(x+.64*w,292-s,.36*w,s,'#29518b')
   for(let j=0;j<s;j+=6)box(x+2,292-s+j,w*.52,1.4,'#b9ebfc')
  }
  for(let i=0;i<18;i++)tree(i*31,333+rnd()*20,31+rnd()*40)
  box(0,335,512,7,'#e0f9fb');box(0,349,512,8,'#206d8a')
 })
 function outline(x,y,h,col,d=1){
  disk(x,y-.885*h,.073*h,col,.093*h)
  const pt=([a,b])=>[x+a*h*d,y-h*b]
  path([[-.043,.824],[-.102,.677],[-.106,.435],[.07,.427],[.07,.741],[.05,.814]].map(pt),col,true)
  for(const k of [-1,1]){
   path([[.05*k,.49],[k*.077,.264],[k*.122-.028,.018],[k*.122+.018,.018]].map(pt),col,false,h*.056)
   path([[.057*k,.754],[.14*k,.576],[.16*k+.07,.73-.18*k]].map(pt),col,false,h*.04)
  }
 }
 zone(0,924,1024,463,()=>{
  box(0,0,1024,463,linear(0,396,'#70aede','#c7eaff','#abc18b','#819d46'))
  horizon(288,41)
  for(let i=0;i<18;i++)tree(i*65,298,71+rnd()*86)
  path([[0,458],[355,317],[824,295],[1024,309],[1024,463]],'#dccbb1',true)
  path([[0,395],[423,293],[1024,274]],'#fbfbfa',false,7)
  for(let i=0;i<9;i++)outline(343+i*68,337+i%4*14,93+73*rnd(),['#40587e','#f6efe8','#e8b666','#ce987d'][i%4],i%2?1:-1)
  for(let i=0;i<348;i++)disk(1030*rnd(),455*rnd(),.45+rnd()*3,'#fdf3fe88')
 })
 zone(1024,924,512,463,()=>{
  box(0,0,512,463,linear(0,470,'#659fe0','#9fded3','#ebedbc'))
  for(let i=0;i<14;i++)disk(rnd()*512,rnd()*480,48+92*rnd(),i%3?'#f9e9fc28':'#83b7ff29')
  c.save();c.filter='blur(5px)'
  outline(109,397,329,'#3c4979a6');outline(278,414,388,'#4c48769e',-1)
  c.restore();outline(465,467,409,'#243138e2',-1)
 })
 // 上り口写真では額ごとに色が異なる。読める小ささを下回る部分は配色だけ採用。
 zone(0,1400,1536,136,()=>{
  for(let j=0;j<12;j++)zone(j*128,0,128,136,()=>{
   const y=j%3
   box(0,0,128,135,linear(0,134,'#80d0fc',y===2?'#6b80b7':'#c2dfef','#50708f'))
   disk(83,39,22,'#f0ecd893')
   for(let i=0;i<4;i++)outline(32+i*21,141,78+rnd()*62,i%2?'#493e52':'#e5d9ce')
  })
 })
}
