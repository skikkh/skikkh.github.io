// 列の三組、入口の消火設備、砂の展示台。散策86,91,101,110,115,130秒と館内219,257,260秒。
// 読めた原文を行単位で組む。遠方・白飛び・遮蔽で欠けた行は明暗の分布だけを残す。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {x0,z0,parts27,turn} from './kuwait-parts.js'
import {booth27,desk27} from './kuwait-sidra.js'
import {sandEdge27} from './kuwait-hall.js'
const welcome=[
 ['#55afe3','クウェート|パビリオンへ|ようこそ！','私たちの文化遺産や美しい|自然をぜひご覧ください。|他にも、伝統的な衣装をお試しして|いただくのはいかがですか？|どうぞこちらへ|お進みください。'],
 ['#abdac3','WELCOME|TO THE KUWAIT|PAVILION!','FIND OUT ABOUT OUR CULTURAL|HERITAGE AND BEAUTIFUL|NATURAL TREASURES. WOULD|YOU WANT TO TRY ON SOME|TRADITIONAL CLOTHES?|PLEASE, STEP THIS|WAY.'],
 ['#d7c9b7','أهلاً|وسهلاً بكم في|جناح الكويت!','فلنتعرّف على تراثنا الثقافي والكنوز|الطبيعية الرائعة في البلاد. هل تودّ|أن ترتدي حلّة كويتية تقليدية؟|اقترب رجاءً للقيام|بذلك.']
]
const birds=[
 ['#51abf4','','クウェートには|400を超える種類の|鳥たちがいます。|毎年自然保護区にやってくる|渡り鳥にとっては重要な中継点に|なっています。|この翼がどの鳥のものか|分かりますか？'],
 ['#8adadc','','KUWAIT IS|HOME TO OVER 400|DIFFERENT SPECIES OF|BIRDS. IT IS AN IMPORTANT|STOPOVER FOR MIGRATING|BIRDS THAT VISIT THE|NATURE RESERVES EVERY|YEAR. CAN YOU GUESS|WHO THESE WINGS|BELONG TO?'],
 ['#aac7c7','','يوجد في الكويت|أكثر من 400 نوع من|الطيور وتعتبر البلاد بمثابة|محطة هامة خلال مسارات هجرة|الطيور التي تحط في محمياتها|الطبيعية سنويًا. هل بإمكانك|التعرّف على طائر هذين|الجناحين؟']
]
const hubs=[
 ['#50aaf1','','クウェートの|テクノロジーハブは、|イノベーションの源泉です。|再生可能エネルギー、海水淡水化、|ロボット工学といった領域で|常に新しいアイデアが生まれています。|ところで、ロボットだったら|どんな感じなのか想像したことが|ありますか？'],
 ['#92dfe5','','KUWAIT’S|TECHNOLOGY HUBS|ARE FOUNTAINS OF|INNOVATION, CONSTANTLY|GENERATING NEW IDEAS|IN FIELDS LIKE RENEWABLE|ENERGY, WATER DESALINATION|AND ROBOTICS. HAVE YOU EVER|WONDERED WHAT IT’S|LIKE TO BE A|ROBOT?'],
 ['#a6c0c7','','تُمثّل|المراكز التكنولوجية|في الكويت حواضن للابتكار،|ووجهات تقدم باستمرار أفكاراً|جديدة في حقول مثل الطاقة|المتجددة وتحلية المياه وعلم|الروبوتات. هل سبق لك|وتساءلت عن شكل حياة|الروبوت؟']
]
export function display27(meshes,light,base){
 const {beam,face,ball,box,finish}=parts27(meshes,light,base)
 const canvas=document.createElement('canvas')
 canvas.width=1632;canvas.height=1024
 const ctx=canvas.getContext('2d'),P=[],U=[],J=[]
 const text=(str,x,y,sz,w,bold=false)=>{
  ctx.font=(bold?'bold ':'')+sz+'px sans-serif'
  ctx.fillText(str,x,y,w)
 }
 const ink=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const print=(str,x,y,size,leading,width,bold=false)=>{
  for(const line of str.split('|')){text(line,x,y,size,width,bold);y+=leading}
 }
 const vtx=(p,u,v)=>{
  const [x,y,z]=p
  P.push(x0+.95252088*x-.30447328*z,y,z0+.30447328*x+.95252088*z)
  U.push(u/canvas.width,1-v/canvas.height)
  return P.length/3-1
 }
 function panel(x,y,w,h,f,n=1){
  for(let j=0;j<=n;j++){
   const t=j/n
   const i=vtx(f(t,0),x+t*w,y)
   vtx(f(t,1),x+t*w,y+h)
   if(j)J.push(i-2,i-1,i,i-1,i+1,i)
  }
 }
 const dark=[.095,.101,.13],white=[.76,.73,.666]
 function disk(col,row,info,x,y,z,r,angle,foot){
  const [fill,title,body]=info
  const cx=col*256+128,cy=row*256+128
  ctx.save()
  ctx.translate(cx,cy)
  ink(fill,-128,-128,256,256)
  ctx.direction=col===2?'rtl':'ltr'
  ctx.fillStyle=col===0?'#ecf6ff':row===0?'#eeeff8':'#c5e0f9'
  ctx.textAlign='center'
  if(title)print(title,0,-76,17,19,160,true)
  const h=title?13:body.split('|').length>9?15:16
  const start=title?-16:4-(body.split('|').length-1)*h/2
  print(body,0,start,col===2?13:11,h,218)
  ctx.restore()
  const a=Math.cos(angle),b=Math.sin(angle)
  const at=(u,v,d=0)=>[x+u*a-d*b,y+v,z+u*b+d*a]
  // 最初の三枚は3-52-0に円筒まである。中心・法線は既設の各24頂点を使用。
  if(row){
   beam(dark,at(0,0,-.138),at(0,0),r+.019,36)
   beam(foot,at(.06,-y,-.08),at(0,0,-.08),.053,5)
  }else{
   beam(dark,at(0,0,-.106),at(0,0),r+.019,36)
  }
  const center=vtx(at(0,0,.001),cx,cy)
  let last
  for(let j=0;j<=36;j++){
   const t=turn*j/36,l=Math.cos(t),m=Math.sin(t)
   const edge=(r1,d=0)=>at(l*r1,m*r1,d)
   const p=vtx(edge(r,.001),cx+124*l,cy-124*m)
   if(last){
    face(dark,last.edge(r),edge(r),edge(r+.019),last.edge(r+.019))
    if(row)face(dark,at(0,0,-.138),edge(r+.019,-.138),last.edge(r+.019,-.138))
    J.push(center,last.p,p)
   }
   last={edge,p}
  }
 }
 // 正面の三枚は高さ違い。二・三組目の小さい二枚は鏡に沿うよう奥に振る。
 const mint=[.202,.62,.62]
 disk(0,0,welcome[0],-9.15,2.002,46.733,.581,1.111,mint)
 disk(1,0,welcome[1],-8.74,1.579,47.561,.381,1.111,mint)
 disk(2,0,welcome[2],-8.454,1.896,48.139,.281,1.111,white)
 disk(0,1,birds[0],-9.521,2.11,32.14,.548,1.17,mint)
 disk(1,1,birds[1],-9.606,1.73,33.031,.418,1.17,white)
 disk(2,1,birds[2],-9.606,2.582,33.031,.399,1.17,mint)
 disk(0,2,hubs[0],-9.964,1.77,20.749,.612,1.03,white)
 disk(1,2,hubs[1],-9.997,2.455,20.02,.354,1.03,mint)
 disk(2,2,hubs[2],-9.908,1.579,21.66,.414,1.03,white)
 // 130秒。上の赤灯、押しボタン・音響孔、下の小札、右側の二器具。
 const grey=[.224,.217,.223],red=[.583,.04,.068]
 box(grey,-3.973,.992,3.022,.763,.014,.014)
 ball([.97,.085,.052,1],-3.973,1.374,3.035,.064,.064,.036,14,6)
 ball(red,-3.973,1.17,3.035,.093,.093,.032,16,7)
 ball([.34,.033,.049],-3.973,1.17,3.062,.046,.046,.011,12,5)
 ball(grey,-4.169,1.21,3.022,.095,.095,.013,14,6)
 for(const y of [1.48,1.73])box(dark,-3.431,y,3.031,y>1.6?.113:.157,.142,.114)
 ball([.144,.45,.871,1],-3.43,1.48,3.09,.006,.006,.006,6,4)
 ink('#9a1320',768,0,256,82)
 ctx.fillStyle='#fff7ec';ctx.textAlign='center'
 text('消火用散水栓',896,55,40,226,true)
 panel(776,5,240,72,(u,v)=>[-4.23+u*.519,.81-.155*v,3.025])
 ink('#f8f8ed',768,82,96,96);ink('#227451',776,90,80,80)
 ctx.fillStyle='#edf5ec';text('1',804,153,53,37,true);// 数字の右は原寸でも輪郭のみ。
 ctx.fillRect(823,128,15,3);ctx.fillRect(823,141,15,3)
 ctx.fillRect(823,130,3,10);ctx.fillRect(836,130,3,10)
 ctx.fillRect(821,146,19,3);ctx.fillRect(829,151,8,3)
 panel(770,84,92,92,(u,v)=>[-4.253+.117*u,.948-.117*v,3.025])
 // 協会71秒。日付と地図が並ぶ配管脇の投影、制作側の写真で読めるテントの表示。
 ctx.save()
 ink('#68302f',768,686,256,80)
 ctx.textAlign='center'
 for(const [i,year]of [2024,2023,1976,1975,1948,1938].entries()){
  const px=789+42*i
  ctx.fillStyle=i===2?'#ccedc4':i>2?'#b4abec':'#ecd7da'
  text(String(year),px,705,12,38,true)
  ctx.fillStyle='#cccfe0'
  ctx.translate(px,713)
  ctx.fill(new Path2D('M-16 20 L-6 2 L1 0 L9 0 L10 5 L13 3 L16 9 L13 12 L9 8 L3 13 L11 14 L16 27 L-1 29 L-5 21 Z'))
  ctx.fillRect(-17,36,35,.7)
  ctx.translate(-px,-713)
 }
 panel(770,689,252,74,(u,v)=>[4.98-5.21*u,2.923-1.54*v,-17.599])
 ink('#224989',867,82,157,94)
 ctx.fillStyle='#ffe9c9';text('テント',946,151,45,133,true)
 panel(871,85,148,85,(u,v)=>[-2.654+.198*(.5-v),1.019,-15.25+.332*(u-.5)])
 ctx.restore()
 notices27(ctx,text,print,panel,box,beam,face)
 finish('列の三組の円形表示と消火設備',44,'rgb=col*(.8+.19*diffuse)*(1.-late*.51);if(k>.5)rgb=col*1.5;')
 sandPrint27(ctx,text,print,panel)
 const map=new T.CanvasTexture(canvas),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 geo.setIndex(J);geo.computeVertexNormals();geo.computeBoundingBox()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,queue27:{value:map}},vertexShader:vert,fragmentShader:varying+air+`
  uniform sampler2D queue27;
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec4 decal27=texture2D(queue27,U);
   vec3 ink27=decal27.rgb;
   float night27=max(after,night);
   float strip27=U.x*1.275;
   if(U.y>.26&&strip27>.6&&strip27<.8)ink27*=.83-night27*.16;
   if(strip27>.6&&strip27<.8&&U.y>.6&&U.y<.705&&decal27.a<.326)discard;
   if(strip27>.8){
    if(decal27.a<.08)discard;
    if(P.y>12.51&&dream<.5)discard;
    ink27*=.88-night27*(strip27>1. ? .432 : .154);
    if(P.z>73.&&P.y>1.3&&P.y<2.3&&U.y>.385&&U.y<.51&&strip27<1.){
     ink27=mix(ink27,vec3(1.206,.933,.582)+.279*ink27,night27);
    }
    if(P.y>6.8&&P.y<7.7&&U.y>.385&&U.y<.51&&strip27<1.){
     ink27=mix(vec3(.713,.493,.296)*(1.-.23*night27),ink27,smoothstep(.09,.609,decal27.a));
    }
    if(P.y>12.51){
     ink27=mix(vec3(.685,1.009,1.163),vec3(.055,.238,.384)+.63*ink27,decal27.a);
    }
    if(U.y>.516&&U.y<.658&&decal27.a<.948){
     vec3 stone27=mix(vec3(.805,.787,.751),vec3(.414,.34,.296),night27);
     ink27=stone27+vec3(1.,.809,.49)*decal27.a*(.658+.584*night27);
    }
   }
   gl_FragColor=vec4(haze(ink27,P),1.);
  }`})
 mat.addEventListener('dispose',()=>map.dispose())
 const m=new T.Mesh(geo,mat),eye=new T.Vector3(),count=geo.index.count
 m.name='P27 三言語の案内・消火用散水栓・展示解説';m.userData.group=52;m.position.copy(base.position)
 m.onBeforeRender=(_r,_s,camera)=>{eye.setFromMatrixPosition(camera.matrixWorld);geo.setDrawRange(0,geo.boundingBox.distanceToPoint(eye)<44?count:0)}
 meshes.push(m)
}
// 219秒の女性像。上から日付欄・本文各行を散策の斜めの紙面に沿って採った濃度。
// 257秒で切れる船模型の3行は260秒で確認。
function sandPrint27(ctx,text,print,panel){
 const en=['2368865213222024463252','13441245531022010454343441124444432020122455301102221134353','55565665667632531552145554554134445430312445133333303403452','66347436567667720342234678962146786612766532032046356624560','99823469873464576787863468500']
 const jp=['4610204412232261021312420','67620222104099231100315512799982215242101021541112','42211400132011101020241311012477999511310221131111','97320102103011111034899972149574112224212301']
 const ar=['3554510425304464025795','022231121211124033201443145641344236544357236','002212665223433042345421215986271556215135554','22478543666612554323778446799824511661465187']
 function faint(data,u,v,scale){
  for(let j=0;j<data.length;j++){
   const a=data[j]
   for(let l=0;l<a.length;l++){
    const g=+a[l]
    ctx.globalAlpha=.18+.077*g
    ctx.fillRect(u+scale*l,v+(j?12*j+7:0)+1-g*.18,scale*.89,3+g*.45)
   }
  }
  ctx.globalAlpha=1
 }
 for(const boat of [true,false]){
  const tile=boat?768:896
  ctx.save()
  ctx.translate(0,tile)
  ctx.fillStyle=boat?'#9eb3e3':'#ce5a35'
  ctx.fillRect(0,0,1024,128)
  ctx.fillStyle=boat?'#232a46':'#4f1c19'
  ctx.textAlign='left'
  if(boat){
   const path=new Path2D('M20 46 Q65 65 121 42 L95 76 Q63 85 41 75 Z')
   ctx.fillStyle='#286781';ctx.fill(path)
   ctx.strokeStyle='#214267';ctx.stroke(path)
   ctx.fillStyle='#232a46'
   print('The world’s oldest|boat figurine',151,25,16,16,232,true)
   text('4600-4200 BCE',151,59,12,209)
   print('Discovered in the Sabiya region, this ceramic model|of a reed-bundle boat is evidence of early seafaring|in the Late Neolithic Age',151,80,10,13,259)
   text('世界最古の船の模型',465,33,16,213,true)
   text('紀元前4600年～4200年',470,56,12,220)
   print('サビヤ地区で発見された、アシ束で作られた船の|模型の焼き物は、新石器時代後期に始まった初期|航海の証となっています。',440,79,11,14,247)
   ctx.direction='rtl'
   ctx.textAlign='right'
   text('أقدم',957,31,17,148,true)
   print('الصبية، وهو مصنوع|من حزم القصب،|العصر الحجري الحديث',974,78,11,14,193)
  }else{
   ctx.fill(new Path2D('M31 17 L105 17 L94 31 L78 39 L80 54 L89 70 L71 86 L74 111 L45 111 L50 82 L42 66 L49 44 L38 34 Z'))
   text('Female statue',164,37,17,233,true)
   text('女性像',516,37,17,204,true)
   text('تمثال امرأة',865,37,17,184,true)
   faint(en,164,49,4.28);faint(jp,435,49,4.1);faint(ar,749,49,4.65)
  }
  ctx.restore()
  const middle=boat?1.16:2.32
  panel(1,tile+1,1021,126,(u,v)=>sandEdge27(middle+.483-u*.966,1.014-v*.033,.84-v*.236),18)
 }
}
// SIDRA。6月4日の階段・7月の営業時間と8月の上階。外の掲示は10-3の時点。
function notices27(ctx,text,print,panel,box,beam,face){
 const blue='#15456c',gold='#e3c578'
 const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const line=(c,x,y,u,v,w=1)=>{
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 // 卓上メニューとカフェ正面のシドラの木。広い枝先と根元、樹冠の空きを別々に描く。
 function tree(x,y,r,c){
  const branch=(a,b,d,e,w)=>line(c,x+r*a,y+r*b,x+r*d,y+r*e,r*w)
  branch(-.186,.622,.186,.622,.045)
  branch(0,.596,.013,-.41,.094)
  for(const sign of [-1,1]){
   branch(0,.365,.116*sign,.614,.058)
   for(const [u,v,h] of [[.706,.19,.307],[.53,-.16,.225],[.638,-.373,.074],[.33,-.543,-.13],[.107,-.579,-.341]]){
    branch(0,h,sign*u,v,.042)
    for(let j=0;j<8;j++){
     const a=j*2.4+v,b=(u-.12)+.127*Math.cos(a),t=v+.117*Math.sin(a)
     const cx=x+r*b*sign,cy=y+r*t
     branch(sign*u,v,sign*b,t,.021)
     ctx.beginPath();ctx.arc(cx,cy,r*(.052+.024*(j%3)),0,turn);ctx.fillStyle=c;ctx.fill()
    }
   }
  }
 }
 function logo(x,y,w,h){
  for(let j=0;j<5;j++){
   ctx.strokeStyle=['#44a59f','#508183','#afc1ae','#d2be93','#9f7953'][j]
   ctx.lineWidth=h*.052;ctx.beginPath()
   ctx.moveTo(x,y+j*h*.102)
   ctx.bezierCurveTo(x+w*.29,y+j*h*.102,x+.33*w,y+h*(.65+.099*j),x+.501*w,y+h*(.65+.099*j))
   ctx.bezierCurveTo(x+w*.67,y+h*(.65+.099*j),x+w*.71,y+j*h*.102,x+w,y+j*h*.102)
   ctx.stroke()
  }
  ctx.fillStyle='#382a1c';text('الكويت',x+w*1.46,y+h*.63,h*.45,w*.776);text('KUWAIT',x+w*1.46,y+h*.998,h*.29,w*.8,true)
 }
 ctx.save()
 ctx.translate(768,179)
 ctx.textAlign='center'
 // 階段上は背面発光、客席奥は横組み。どちらも文字の周囲を切り抜く。
 ctx.save()
 ctx.translate(256,-179)
 const letters27=(color,dx,dy)=>{
  ctx.fillStyle=color;ctx.font='63px serif';ctx.fillText('SIDRA',128+dx,423+dy,225)
  text('سدرة',128+dx,477+dy,56,189,true)
 }
 ctx.shadowColor='#ffdf93';ctx.shadowBlur=8;letters27('#426074',3,0)
 ctx.shadowBlur=0;letters27('#556e79',2,0);letters27('#203c4b',0,-2)
 panel(1027,361,250,141,(u,v)=>[10.177+1.647*u,8.658-.923*v,9.716])
 ctx.fillStyle='#13374b';ctx.font='52px serif';ctx.fillText('SIDRA',87,851,159)
 text('سدرة',216,851,42,64,true)
 panel(1029,800,248,65,(u,v)=>[8.181+2.815*u,8.906-.716*v,-14.516])
 // 8月の受付。V字、縦の日本語と横組み二段。
 logo(15,527,106,62)
 print('ク|ウ|ェ||ト',230,521,16,19,20,true)
 line('#382a1c',230,565,230,578,2.3)
 panel(1027,503,250,125,(u,v)=>desk27(1.642*(u-.5),.824-.611*v,.006),26)
 // RH3219_0002、0093の舞台左。段が一段後退する8854・8859の両面に沿わせる。
 panel(1027,503,125,125,(u,v)=>[1.704+.632*u,2.297-.982*v,50.8-.382*u])
 panel(1152,503,125,125,(u,v)=>[2.336+.64*u,2.297-.982*v,50.418-.284*u])
 // sbp 2025年4月12日・58。球の客席側の縫い目に沿って三言語の印を投影。
 // 受付と同じ図柄のうち判読できた部分。細かい2行は濃度のみ。
 stamp('36456503655656045336',142,747,3.26,'#2a425a')
 stamp('2244255556033654034333325',133,765,3.119,'#384c5c')
 ctx.fillStyle='#425267';ctx.font='9px sans-serif';ctx.fillText('VISIONARY LIGHTHOUSE',156,779,116)
 function project(u,v){
  const a=1.674*(u-.5)+.073,b=.273+.644*v
  return [2.013*Math.sin(a)*Math.cos(b),14.6-2.013*Math.sin(b),42.74+2.013*Math.cos(a)*Math.cos(b)]
 }
 for(let j=0;j<8;j++)panel(1027,503+125*j/8,250,125/8,(u,v)=>project(u,(j+v)/8),20)
 panel(1156,739,84,12,(u,v)=>project(.695+.201*u,.082+.062*v),4)
 for(let j=0;j<2;j++){
  panel(1120,758+j*12,123,12,(u,v)=>project(.453+.41*u,.791+.079*(v+j)),8)
 }
 // 9月の卓上写真。説明の小さい行は字幅と濃さを保ち、料理名を推定して埋めない。
 rect('#23435b',0,0,256,346)
 for(let j=0;j<2;j++){
  ctx.save()
  if(j){ctx.translate(256,346);ctx.rotate(Math.PI)}
  for(let i=0;i<8;i++){
   ctx.beginPath();ctx.strokeStyle=i%2?'#e89b33':'#c28236';ctx.lineWidth=1.6
   ctx.moveTo(9*i+5,0);ctx.bezierCurveTo(i*7+4,21,18,13+i*4,12,37+i*6)
   ctx.bezierCurveTo(9,41+i*6,11,49+i*6,0,52+i*6);ctx.stroke()
  }
  ctx.restore()
 }
 tree(111,44,11,gold);ctx.fillStyle=gold;text('سدرة',142,48,12,41,true)
 ctx.font='18px serif';ctx.fillText('SIDRA',128,68)
 const column=(x,y,en,ja)=>{
  ctx.fillStyle='#ffe1a3';text(en+' | '+ja,x,y,10,104,true)
 }
 column(66,97,'SOUP','スープ');column(66,158,'SALADS','サラダ')
 column(66,220,'APPETIZERS','前菜');column(188,97,'MAINS','メイン')
 column(188,238,'DESSERTS','デザート')
 for(const [x,y,en,ja,price,ar]of [[66,112,'Lentil Soup','レンティルスープ','1,750','شوربة العدس'],[66,174,'Jarjeer Salad','ジャルジールサラダ','1,950','سلطة الجرجير'],[66,236,'Khube Eroug','クベ・エルグ','2,500','خبز العروق'],[188,111,'Chicken Machboos','チキンマクブース','3,850','مجبوس الدجاج'],[188,151,'Lamb Machboos','ラムマクブース','3,850','مجبوس اللحم'],[188,190,'Marag Bamia','マラク・バミア','3,850','مرق بامية'],[188,254,'Elba','エルバ','1,500','البا']]){
  ctx.fillStyle='#e6d6ad';text(en,x-17,y,7.4,68);text('¥'+price,x+36,y,7,25)
  text(ja,x-23,y+8,7,60,true)
  text(ar,x+27,y+9,8,42,true)
  const density=['5355665476455666655656564567655555457555','6566645466567566556664465564477356654','564775556756456455666566666366454666675454','455555546455556556746545745655553764465565','4566365655537655664566565546655655554763','456656764665565546555556765665','26665664665554566576567645666656645666775']
  stamp(density[[112,174,236,111,151,190,254].indexOf(y)],x-50,y+18,2.37,'#ccc7b8')
  if(y===112||y===151)stamp(y===112?'36654445655555536755576654565':'55755663',x-50,y+25,2.37,'#ccc7b8')
 }
 for(let i=0;i<6;i++){
  const z=-2.23-i*1.981
  for(const x of [11.78,...(i<5?[booth27(z)-1.008]:[])]){
   panel(1026,2,252,342,(u,v)=>[x+.291*(.5-v),7.516,z+.216*(u-.5)])
  }
 }
 ctx.restore()
 ctx.clearRect(0,124,256,108);tree(54,155,31,blue)
 ctx.fillStyle=blue;text('سدرة',153,170,44,112)
 ctx.font='53px serif';ctx.fillText('SIDRA',128,220,200)
 panel(773,307,246,97,(u,v)=>{
  const outline=[[9.92,42.197],[10.202,42.486],[10.509,42.734],[10.866,42.933],[11.253,43.02],[11.645,42.971]]
  const j=Math.min(4,Math.floor(u*5)),t=u*5-j,[a,b]=outline[j],[c,d]=outline[j+1]
  return [a+(c-a)*t-.006,.847-.561*v,b+(d-b)*t+.009]
 },15)
 rect('#ecedeb',0,232,140,166);rect(blue,7,240,126,151)
 for(let j=0;j<5;j++){
  ctx.strokeStyle='#b58d58';ctx.lineWidth=.71;ctx.beginPath()
  ctx.moveTo(17+j*2.44,240);ctx.bezierCurveTo(8+j*2.1,284,5+j*2.18,325,17+j*2.44,389);ctx.stroke()
 }
 tree(43,264,19,gold);ctx.fillStyle=gold;text('سدرة',87,269,20,55)
 print('SIDRA|Restaurant',70,292,18,22,100,true)
 line(gold,33,328,111,326);line(gold,111,326,107,322);line(gold,111,326,107,330)
 print('Opening hours|11:00~20:00',70,351,14,19,101)
 box([.81,.822,.841],10.016,1.318,53.891,.539,.637,.045)
 for(const x of [9.755,10.274])beam([.712,.721,.754],[x,1.008,53.92],[x,1.629,53.92],.014,6)
 for(const y of [1.009,1.623])beam([.752,.757,.776],[9.743,y,53.92],[10.283,y,53.92],.014,6)
 beam([.48,.502,.502],[10.01,0,53.891],[10.01,1.24,53.891],.025)
 panel(770,413,136,162,(u,v)=>[9.763+.503*u,1.612-.599*v,53.92])
 // カフェ。正面の縦札は上端の濃い印字と罫線、反対側は小さい横の札。
 ctx.save()
 ctx.translate(256,-179)
 // 7月22日掲載のカフェ正面。左から菓子、飲物。木口の下、SIDRAのSの左側に並ぶ。
 // 天板外周の実際の折れ点に合わせて紙を曲げ、印刷の行は付け根の高さを共通にする。
 const curve=[[9.43467,41.56673],[9.67002,41.88826],[9.9201,42.19664],[10.2021,42.48637]]
 const sheets=[
  [
   [0,112,'PASTRIES','ペイストリー',21,[
    ['Pain Aux Raisins','パン・オ・レザン',850],['Chocolate Muffin','チョコレートマフィン',850],
    ['Plain Muffin','プレーンマフィン',700],['Berry Muffin','ベリーマフィン',850],
    ['Madeleine Cake','マドレーヌケーキ',850],['Cookies','クッキー',850]]],
   [0,276,'SWEETS','スイーツ',21,[
    ['Chocolate Cake','チョコレートケーキ',850],['Strawberry Cake','ストロベリーケーキ',850],
    ['Cheesecake','チーズケーキ',850],['Matcha Cake','抹茶ケーキ',1050],
    ['Tiramisu','ティラミス',850],['Fig Tart','いちじくのタルト',950],
    ['Berry Donut','ベリードーナツ',600],['Chocolate Donut','チョコレートドーナツ',600]]],
   [1,112,'ICE CREAM','ソフトクリーム',27,[
    ['Vanilla Cone','バニラアイスクリーム',950],['Crunchy Date Cup','クランチーデーツカップ',1150],
    ['Crunchy Choco Cup','クランチーチョコカップ',1150]]],
   [1,256,'NUTS','ナッツ',26,[
    ['Raw Cashew Nuts','生カシューナッツ',1050],['Cashew with Kampot Pepper','カンポットペッパー入りカシューナッツ',1350]]],
   [1,363,'DRIED FRUITS','ドライフルーツ',24,[
    ['Dried Mango','ドライマンゴー',950],['Dried Pineapple','ドライパイナップル',950],['Dried Banana','ドライバナナ',950]]]
  ],[
   [0,116,'MOCKTAILS','ノンアルコールカクテル',30,[
    ['Hibiscus Breeze','ハイビスカスブリーズ',1150],['Kuwaiti Lemonade','クエートレモネード',1150],['Golden Souk','ゴールデン スーク',1150]]],
   [0,254,'COFFEE & TEA|SELECTION','コーヒー＆ティーセレクション',27,[
    ['Americano','アメリカーノ',700],['Espresso','エスプレッソ',700],['Cafe Latte','カフェラテ',850],
    ['Cappuccino','カプチーノ',850],['Dates Freddo Cappuccino','デーツフレッドカプチーノ',950],
    ['Saffron Matcha Latte|Hot or Iced','サフラン抹茶ラテ（ホットまたはアイス）',1250]]],
   [1,116,'JUICES & SOFT DRINKS','ジュース＆ソフトドリンク',28,[
    ['Orange Juice','オレンジジュース',650],['Apple Juice','アップルジュース',650],
    ['Grapefruit Juice','グレープフルーツジュース',650],['Cranberry Juice','クランベリージュース',650],
    ['Pineapple Juice','パイナップルジュース',650],['Mango Juice','マンゴージュース',650],
    ['Coke','コーラ',550],['Coke Zero','コークゼロ',550],['Fanta','ファンタ',550],
    ['Sprite','スプライト',550],['Ginger Ale','ジンジャーエール',550]]]
  ]
 ]
 const navy='#142949'
 for(const [j,groups]of sheets.entries()){
  ctx.save();ctx.translate(260,5+510*j)
  rect('#f5f3ef',0,0,344,500)
  for(let end=0;end<2;end++){
   ctx.save()
   if(end){ctx.translate(344,500);ctx.rotate(Math.PI)}
   line(navy,95,14,329,14,.64)
   line(navy,329,14,329,385,.64)
   for(let i=0;i<11;i++){
    ctx.lineWidth=i%3===0?4.1:2;ctx.strokeStyle=navy;ctx.beginPath()
    ctx.moveTo(21+i*5.44,0)
    ctx.bezierCurveTo(11+i*5.24,28,4+i*3.52,29+i*5,7+i*2.51,45+i*4.5)
    ctx.bezierCurveTo(5+i*2.46,62+i*4,3+i*2.52,74+i*4.27,0,78+i*5.5)
    ctx.stroke()
   }
   ctx.restore()
  }
  tree(149,34,14,navy);ctx.fillStyle=navy;text('سدرة',187,39,15,49,true)
  ctx.font='22px serif';ctx.fillText('SIDRA',172,62)
  for(const y of [66,80])line(navy,156,y,188,y,.59)
  ctx.font='12px serif';ctx.fillText('CAFÉ',172,77)
  for(const [c,top,en,ja,dy,items]of groups){
   const x=38+c*139
   let h=top
   ctx.textAlign='center';ctx.font='11px serif'
   for(const header of en.split('|')){ctx.fillText(header,x+64,h,123);h+=14}
   text(ja,x+64,h,10,124,true)
   for(const [i,[label,jp,amount]]of items.entries()){
    let y=h+18+i*dy
    ctx.textAlign='left';ctx.font='8.4px serif'
    for(const row of label.split('|')){ctx.fillText(row,x,y,95);y+=8.9}
    text(jp,x,y,8.2,101,true)
    ctx.textAlign='right'
    text('¥'+amount,x+124,y-6,8.8,22)
   }
  }
  ctx.restore()
  panel(1286,7+510*j,340,496,(u,v)=>{
   const q=j*1.125+u*26/24,k=Math.floor(q),a=curve[k],b=curve[k+1]
   return [a[0]+(b[0]-a[0])*(q-k)-.0015,.969-.609*v,a[1]+(b[1]-a[1])*(q-k)+.0012]
  },26)
 }
 // 5月31日のケース越し。判読できる右の掲示と、菓子や反射で隠れた3枚を分ける。
 const density27=[
   '881003113311228000888200000180000685000000810000200000000101000000000002468000315000104887008880001388236331120000143288150001017875201101011000165824640132073131500000140152123001003861888250000110368888800000000000000006110000000000000100000000000520000000000000000000000000022200000000002108000000000088880000000000318800000000004210',
   '378100002888882800085500125828000125000000880000200000038000033311220120000488310031101400021002321538035643000114466768780100123460000003401545000000000010000000000000100004170001001000000200030005110004850100030101021301020641010664003402001310010622155400086661000402010000020808101400000288145004000000830000000120058522010101020861',
   '888888000000007888880000000048288800000000780008000000008000080000000000040800000000000848000000000002080000000001650800000000000018000000001010280000000000012800000000055508000000000022180000000005400800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000'
 ]
 const rear27=(i,u,v)=>[11.052+i*.272+.245*u,1.583-.397*v,41.404]
 for(const [j,ink]of density27.entries()){
  const x=104+j*18
  rect('#cfcac1',x,886,16,26)
  ctx.fillStyle='#41404a'
  for(let i=0;i<ink.length;i++){
   ctx.globalAlpha=Number(ink[i])*.052
   ctx.fillRect(x+1+i%14,887+Math.floor(i/14),1,.77)
  }
  ctx.globalAlpha=1
  panel(1024+x+.5,886.5,15,25,(u,v)=>rear27(j,u,v))
 }
 rect('#e1dbd1',163,884,89,131)
 ctx.strokeStyle='#9f9e9c';ctx.lineWidth=.45;ctx.strokeRect(166,887,83,125)
 tree(197,894,4.7,navy);ctx.fillStyle=navy;text('سدرة',213,895,5,15,true)
 ctx.font='6px serif';ctx.fillText('SIDRA',207,902)
 for(const [title,ja,h]of [['MOCKTAILS','ノンアルコールカクテル',911],['SOFT DRINKS','ソフトドリンク',947]]){
  text(title,207,h,4.7,50);text(ja,207,h+5,5.4,59,true)
 }
 ctx.save()
 ctx.textAlign='right';ctx.fillStyle=navy
 for(let i=0;i<3;i++)text('¥1150',242,921+7*i,4.3,14)
 for(const [j,[en,ja,price]]of sheets[1][2][5].slice(6).entries()){
  text(en,212,957+j*10,4.3,32);text(ja,214,962+j*10,5.2,38,true)
  text('¥'+price,242,961+j*10,4.3,14)
 }
 ctx.restore()
 panel(1188,885,87,129,(u,v)=>rear27(3,u,v))
 rect('#ebe5d3',0,640,93,147)
 const faceRows=['16762246546600355530','3646765565555556674','2566334565576565444','2544444333344445775','1555455555577643443','3654444444555545675','5777766555555446533','3433211124454458644','5666665555534557666','5555655566667777544','8244333332355444456','8565554555544555444']
 for(const [i,row]of faceRows.entries()){
  const y=656+[0,12,24,34,43,54,64,75,84,94,104,115][i]
  stamp(row,7,y,4.08,i?'#736e5e':'#302928')
 }
 panel(1025,641,91,145,(u,v)=>[10.308+.224*u,1.443-.371*v,42.388])
 rect('#413934',105,641,145,93)
 rect('#e4daca',119,658,117,56)
 const backRows=['4654553468521111000100','3441004775555431000245','2477644446564000000132','1345777656325751000364']
 for(const [i,row]of backRows.entries())stamp(row,128,670+i*11,4.16,'#736b5b')
 panel(1130,642,143,91,(u,v)=>[11.098-.269*u,1.258-.189*v,36.111])
 // 階段見下ろしと機器の横面。上の斜めの色と中央の褐色の輪郭、下部の薄い4行。
 rect('#ebddce',0,883,94,134)
 ctx.fillStyle='#798998';ctx.fill(new Path2D('M1 884 H21 Q12 913 2 926 Z'))
 ctx.fillStyle='#967051';ctx.fill(new Path2D('M33 923 Q48 911 60 925 L54 949 Q41 958 40 936 L34 934 Z'))
 ctx.fillStyle='#705441';ctx.beginPath();ctx.ellipse(48,923,12,5,0,0,turn);ctx.fill()
 const sideRows=['0047765654200','4677665331000000011','45567755310000000','0443467734']
 for(const [i,row]of sideRows.entries())stamp(row,i?14:26,965+11*i,3.021,'#896f62')
 panel(1026,885,90,130,(u,v)=>[9.682,1.935-.464*v,37.352-.342*u])
 ctx.restore()
 // 10-3。禁止図の左右の小札と文字。解像限界部分は行ごとの墨の濃淡を残す。
 function stamp(s,x,y,scale,ink){
  ctx.fillStyle=ink
  for(let i=0;i<s.length;i++){
   const g=+s[i]
   ctx.globalAlpha=.07+g*.093
   ctx.fillRect(x+i*scale,y-g*.14,scale*.84,1+.65*g)
  }
  ctx.globalAlpha=1
 }
 rect('#f4f6f3',142,311,114,83)
 ctx.fillStyle='#142126'
 text('立ち止まらないでください',199,327,9,107,true)
 text("Don’t Stop",199,341,13,98,true)
 for(const u of [166,188,211,232]){
  ctx.beginPath();ctx.arc(u,351,5,0,turn);ctx.fill()
  line('#15232f',u,357,u,374,9)
  for(const sign of [-1,1]){
   line('#15232f',u,360,u+sign*9,u===166?351:366,3)
   line('#15232f',u,373,u+sign*6,388,4)
  }
 }
 for(const u of [174,224])line('#af1d37',u,351,398-u,388,5)
 rect('#f4f6f3',0,399,147,99)
 // 同じ資料10-3の別々の掲示。墨の行列は上端と下端を合わせてから濃淡を5段階に量子化。
 const letters='#16263a'
 line('#85bb9d',54,402,93,402,6)
 line('#889a94',81,414,85,426,2)
 line('#889a94',91,415,85,426,2)
 stamp('378440892',108,414,3,letters)
 stamp('357907871',107,424,3,letters)
 stamp('857844692054578886420754809',12,447,4.6,letters)
 stamp('57348882970867354687232',21,459,4.6,letters)
 line('#607287',11,478,137,481,2)
 const label=(x,d,w,y,h,r,b=-.094)=>panel(...r,(u,v)=>[x+w*(u-.5),y-h*v,d+b*w*(u-.5)])
 for(const [x,z,w]of [[1.227,64.72,.334],[4.612,64.4,.409]])label(x,z+.008,w*.903,.932,.595*w,[911,492,111,80])
 label(1.598,64.69,.386,.927,.274,[770,580,143,95])
 // 中央に斜め掛けの一枚。見出し2行と英字2行を別々に反映し、判読不能な部分を推測で継がない。
 ctx.save()
 ctx.translate(-290,156);ctx.scale(.5,.5)
 rect('#eef0ee',0,313,137,82)
 line('#4b6a99',6,317,6,389,1.4);line('#4b6a99',130,317,130,389,1.4)
 line('#4b6a99',6,389,130,389,1.4);line('#86b2a5',54,317,87,317,7)
 function traces(rows,x,y,dx,dy){
  ctx.fillStyle=letters
  for(const [j,row]of rows.entries())for(let i=0;i<row.length;i++){
   const level=Number(row[i])
   if(level){ctx.globalAlpha=level*.224;ctx.fillRect(x+dx*i,y+dy*j,dx+.09,dy+.07)}
  }
  ctx.globalAlpha=1
 }
 traces([
  '00000000000000000000000000000000000000001',
  '00000000000000000000000000000000001000000',
  '00000000000100000000000000000000000000000',
  '00000220021300000022311233000000000000000',
  '00003322111200001133432233010200020000000',
  '00001330010200100032330333111311242000000',
  '00000220010100000020110101021300342100000',
  '00000000000000000000000000002210010000000',
  '00000000001010000010012012010000000000000',
  '00002320100210020221013112121011000100000',
  '31101210000100010200010002211132022310200',
  '31202220021002000112110110011133012300300',
  '22101110000000000000000000000121002212021',
  '00000000000000000000000000000000000000010',
  '00000000000000000000000000000000000000000',
  '00000000111000000000000000000000000000000',
  '00000000101100000111111111110010000000000',
  '00000000000002100011101011010011100000000',
  '00000000000000000010000000000011100000000',
  '00000000000000000000000000000000000000000',
  '00000000000010000000110000111000000000000',
  '00000011021100110220110200111121202112000',
  '00121000031001001100000100001111211122000'
 ],10,328,2.87,2.35)
 ctx.restore()
 panel(478.8,492.6,66,38.5,(u,v)=>[3.592+.394*(u-.5)+.016*(v-.5),.923-.279*v+.017*u,64.522-.033*(u-.5)])
 // 9枚の円形印刷に使わない四隅を小札に共用。
 ctx.save()
 ctx.translate(-768,-179)
 rect('#edf0ec',221,221,70,70)
 for(let j=0;j<4;j++)stamp(['34565366957885345','6487860885884359','55839957680947539','4847478575891388533'][j],232,226+6*j,2.68,letters)
 ctx.strokeStyle='#25364c';ctx.lineWidth=2.4
 ctx.beginPath();ctx.ellipse(256,268,10.5,15,-.3,0,turn);ctx.stroke()
 ctx.beginPath();ctx.arc(255,262,3.8,0,turn);ctx.fill()
 line('#25364c',257,266,260,278,5)
 line('#25364c',248,257,264,279,2)
 for(const [x,d,w,h]of [[-1.555,64.931,.475,.318],[2.79,64.587,.31,.208]])label(x,d,w,.921,h,[224,224,64,64],x<0?-.02:-.081)
 rect('#f3f2ec',477,221,70,70);rect('#aa1e38',481,226,62,57)
 line('#87b19e',502,226,523,226,4)
 for(const [k,a]of ['78664','97476876948967456','987588844667988','687884676754996','945869076867586'].entries()){
  stamp(a,k===0?505:485,229+11*k,3.2,'#fff6ec')
 }
 label(-1.041,64.916,.457,.935,.303,[480,224,64,64],-.02)
 rect('#e6ebf1',221,477,70,70)
 line('#77bdb4',244,482,267,482,4)
 for(let j=0;j<4;j++){
  line('#526681',231,487+14*j,281,487+14*j,1.4)
  stamp(['52672344435232','5244524435236','2455521643753','66546251437436'][j],230,490+14*j,3.6,'#556585')
 }
 label(-.238,64.871,.203,.922,.342,[224,480,64,64])
 ctx.restore()
 // 丸い上端の緑色の2枚。両方の薄い見出しと右の横桟。
 for(let j=0;j<2;j++){
  const x=j?5.926:4.409,d=j?50.349:50.235,b=j?.174:-.079
  const at=(u,y,t)=>[x+u*Math.cos(b)-Math.sin(b)*t,y,d+u*Math.sin(b)+Math.cos(b)*t]
  const paint=j?[.215,.359,.306]:[.31,.436,.377]
  const edge=[[-.54,.331],[.54,.331]]
  for(let i=0;i<=18;i++)edge.push([.54*Math.cos(i*Math.PI/18),1.82+.54*Math.sin(i*Math.PI/18)])
  for(const t of [-.021,.021])face(paint,...edge.map(a=>at(...a,t)))
  for(let i=0;i<edge.length;i++){
   const a=edge[i],c=edge[(i+1)%edge.length]
   face(paint,at(...a,-.021),at(...c,-.021),at(...c,.021),at(...a,.021))
  }
  for(const u of [-.4,.4])beam(paint,at(u,.03,0),at(u,.36,0),.027)
  if(j)for(let i=0;i<6;i++)beam([.106,.185,.136],at(-.449,1.653-i*.181,.038),at(.449,1.653-i*.181,.038),.047,5)
  const y=401+j*52
  rect(j?'#375c4e':'#4f7061',149,y,106,51)
  stamp(j?'887487007775760044753':'88777587777007896744',160,y+16,4,'#f2efdf')
  stamp(j?'868703477687606574768':'57867777877607767657',160,y+31,4,'#f2efdf')
  panel(920,y+182,101,45,(u,v)=>at(.843*(u-.5),2.12-v*.361,.027))
 }
 ctx.restore()
}
