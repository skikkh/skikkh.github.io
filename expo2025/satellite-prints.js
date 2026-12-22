// サテライトスタジオ東・西の掲示。看板と銘板は2025年8月20日の来場写真、木材提供元の現地写真、公式VR、竣工写真で照合。
// 文言は写真で読めた行だけ。写真の誤記（Ttree等）もそのまま残す。単位は各版面の画素。
const sans='"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic",sans-serif',latin='Arial,Helvetica,sans-serif'
const ink='#1b1c22'
// 実際の字面の端をそろえる。端末ごとの字体差で行がはみ出さない。
function line(c,text,x,y,w,h,font=sans,weight=600,slant=0){
 c.font=weight+' 100px '+font
 const m=c.measureText(text),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent
 c.save();c.translate(x,y)
 if(slant)c.transform(1,0,-slant,1,slant*h,0)
 const sx=w/(l+r),sy=h?h/(a+b):sx
 c.scale(sx,sy);c.fillText(text,l,a);c.restore()
}
// 行の高さを決め、幅は字体の比率のまま。右端の上限だけ守る。
function row(c,text,x,base,size,max,font=sans,weight=500){
 c.font=weight+' '+size+'px '+font
 const w=c.measureText(text).width
 c.save();c.translate(x,base);if(w>max)c.scale(max/w,1);c.fillText(text,0,0);c.restore()
}
function shape(c,d,fill,stroke,width=1){
 c.beginPath()
 for(const [k,...p] of d){
  if(k==='M')c.moveTo(...p);else if(k==='L')c.lineTo(...p);else if(k==='Q')c.quadraticCurveTo(...p)
  else if(k==='C')c.bezierCurveTo(...p);else c.closePath()
 }
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()}
}
const poly=p=>[...p.map((q,i)=>[i?'L':'M',...q]),['Z']]
// 点列を滑らかに結ぶ閉曲線
const loop=p=>{
 const n=p.length,o=[['M',(p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2]]
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];o.push(['Q',a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2])}
 o.push(['Z']);return o
}
const curve=p=>{
 const o=[['M',...p[0]]]
 for(let i=1;i<p.length-1;i++)o.push(['Q',...p[i],...(i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2])])
 if(p.length===2)o.push(['L',...p[1]])
 return o
}
function oval(c,x,y,a,b,fill,stroke,width=1,turn=0){
 c.beginPath();c.ellipse(x,y,a,b,turn,0,Math.PI*2)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function slab(c,x,y,w,h,r,fill){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h)
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();c.fillStyle=fill;c.fill()
}
const matrix=[[0x1fcd27f,0x1047a41,0x175d75d,0x174c05d,0x1746e5d,0x104b641,0x1fd557f,0x1cd00,0x1df7bc4,0x12350c1,0x78c27,0x13e32,0xce3bcb,0x9901c9,0x11fc8e7,0xaa6c92,0x17f1bf8,0x1d31b,0x1fd935b,0x1053d18,0x17509fa,0x174d83c,0x1751791,0x105bdda,0x1fd0b23],[0x1fcd27f,0x1047a41,0x175d75d,0x174c05d,0x1746e5d,0x104b641,0x1fd557f,0x1cd00,0x1df7bc4,0x12350c1,0x78c27,0x13e32,0xce3bcb,0x9901c9,0x11fc8e7,0xaa6c92,0x17f1bf8,0x1d31b,0x1fd935b,0x1053d18,0x16509fa,0x174d83c,0x1751791,0x105bdda,0x1fd0b23]]
function qr(c,x,y,s,id=0,dark='#111216',light='#f2f2ee'){
 c.fillStyle=light;c.fillRect(x-s*2.2,y-s*2.2,s*29.4,s*29.4);c.fillStyle=dark
 matrix[id].forEach((bits,j)=>{for(let i=0;i<25;i++)if(bits>>24-i&1)c.fillRect(x+i*s-.15,y+j*s-.15,s+.3,s+.3)})
}
// 毎日放送。横向きの獅子が左右から挟む。1430×470
function mbs(c){
 shape(c,poly([[180,30],[819,34],[532,444],[180,442]]),'#7fce7d')
 shape(c,poly([[819,34],[1200,38],[1200,446],[532,444]]),'#06a6f4')
 const body='#ecf2f7',L=[[314,112],[555,143],[555,302],[492,306],[490,183],[472,180],[470,306],[408,311],[407,175],[390,172],[386,311],[326,314],[322,160],[314,158]]
 shape(c,poly(L),body)
 shape(c,poly([[592,130],[775,132],[775,195],[818,197],[816,310],[592,312]]),body)
 shape(c,poly([[656,180],[708,180],[708,195],[656,195]]),'#7fce7d');shape(c,poly([[656,246],[750,243],[750,263],[656,263]]),'#06a6f4')
 shape(c,poly([[840,140],[1075,125],[1075,172],[910,185],[910,198],[1075,193],[1075,322],[885,312],[885,270],[1010,272],[1010,248],[842,255]]),body)
 const mane='#454349',gold='#efd36c',edge='#2b2c35'
 oval(c,232,66,40,54,gold,edge,8,-.35);oval(c,230,402,44,52,gold,edge,8,.45)
 c.save();c.beginPath();c.rect(0,0,300,470);c.clip()
 oval(c,16,215,260,262,mane,edge,7);oval(c,-8,215,229,226,gold,edge,6)
 shape(c,[['M',146,0],['L',150,140],['L',146,272],['L',156,380]],null,edge,8)
 shape(c,loop([[122,44],[152,46],[152,130],[143,150],[118,134],[108,96]]),edge);shape(c,loop([[122,266],[146,266],[154,378],[140,392],[108,344],[110,296]]),edge)
 shape(c,poly([[120,76],[140,48],[146,68],[128,82]]),'#fff');shape(c,poly([[112,326],[136,284],[146,294],[142,316]]),'#fff')
 shape(c,[['M',146,136],['L',142,274],['C',84,280,48,246,50,204],['C',52,164,84,136,146,136],['Z']],edge);c.restore()
 oval(c,1180,48,52,72,gold,edge,8,.35);oval(c,1166,414,44,64,gold,edge,8,-.45)
 c.save();c.beginPath();c.rect(1100,0,330,470);c.clip()
 oval(c,1402,236,280,262,mane,edge,7);oval(c,1406,248,226,202,gold,edge,6)
 for(const y of [139,352]){oval(c,1288,y,31,25,edge);oval(c,1283,y+3,11,11,'#fff')}
 shape(c,loop([[1286,176],[1312,177],[1388,196],[1396,250],[1384,304],[1314,322],[1286,316],[1286,250]]),edge);c.restore()
 for(const [x,y]of [[45,41],[45,411],[708,50],[710,418],[1373,58],[1373,424]]){oval(c,x,y,11,10,'#c9ccd1','#85878d',2)}
}
// 読売テレビ。1430×470
function ytv(c){
 c.fillStyle='#e6eaec';c.fillRect(0,0,1430,470)
 const o='#edb32c',b='#6d3b17'
 const pen=(p,w=55)=>shape(c,p,null,o,w)
 pen([['M',47,172],['L',47,246],['Q',47,275,78,275],['L',188,275]]);pen([['M',190,172],['L',190,318],['Q',190,340,166,340],['L',122,342]])
 pen([['M',318,126],['L',318,250],['Q',320,278,350,278],['L',392,278]]);pen([['M',318,166],['L',392,166]],50)
 pen([['M',482,162],['C',560,156,560,250,606,276],['C',650,250,664,206,684,170]])
 oval(c,713,83,29,21,'#ec9b2b');c.fillStyle=o;line(c,'studio',300,330,434,68,'"Arial Rounded MT Bold",'+latin,700)
 const s=(p,f,w=7)=>shape(c,loop(p),f,b,w)
 shape(c,curve([[770,172],[806,178],[828,184]]),null,ink,4);shape(c,curve([[772,216],[806,214],[830,212]]),null,ink,4);shape(c,curve([[1300,154],[1318,150],[1334,143]]),null,ink,4)
 oval(c,732,284,24,20,'#fff',ink,5);s([[704,244],[800,226],[902,262],[880,280],[748,290],[790,262]],'#e79d27')
 shape(c,poly([[842,368],[754,430],[768,448],[874,384]]),'#d6dbe0',ink,5);oval(c,1024,384,22,10,'#d6dbe0',ink,4)
 s([[866,290],[1010,286],[1088,320],[1092,372],[1040,378],[996,352],[900,374],[828,378],[824,330]],'#eeb22b')
 s([[886,256],[1010,300],[1140,282],[1236,254],[1232,300],[1100,302],[1000,336],[910,296]],'#e8a72a')
 s([[806,40],[850,48],[930,72],[1010,36],[1080,28],[1160,42],[1236,4],[1262,96],[1306,170],[1262,250],[1100,300],[930,284],[838,226],[826,150],[814,100]],'#eeb22b')
 shape(c,poly([[854,92],[892,84],[882,106]]),b);shape(c,poly([[1196,56],[1230,44],[1224,72]]),b)
 oval(c,1068,182,182,98,'#f1e6db',b,7,-.08)
 shape(c,loop([[1036,88],[1084,76],[1130,86],[1110,112],[1086,118],[1062,108]]),'#8a4a1f')
 for(const [x,y]of [[994,186],[1192,164]]){oval(c,x,y,21,34,'#c3c6cb',ink,6);oval(c,x+2,y+20,13,14,ink);shape(c,curve([[x-26,y-32],[x-4,y-50],[x+24,y-42]]),null,b,4)}
 shape(c,curve([[1052,220],[1072,236],[1092,230],[1100,224]]),null,b,5)
 oval(c,1346,204,54,30,'#c4c9ce',ink,6,-.12);shape(c,[['M',1302,238],['L',1254,286]],null,'#e9ecee',30);shape(c,[['M',1262,280],['L',1222,308]],null,ink,26);oval(c,1284,292,24,18,'#fff',ink,5)
}
function domo(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 const br='#59402f',dk='#2f2620'
 for(const s of [-1,1]){oval(c,s*105,92,24,46,br,dk,6,s*.35)}
 shape(c,loop([[-84,96],[84,96],[86,150],[96,186],[20,188],[8,152],[-8,152],[-16,188],[-84,188],[-74,150]]),br,dk,6)
 oval(c,0,2,121,115,'#dcab72',dk,6)
 shape(c,loop([[-118,-10],[-108,-60],[-60,-108],[0,-120],[64,-106],[108,-62],[120,-10],[84,-34],[70,14],[40,-44],[-30,-40],[-74,-26],[-88,6]]),'#4d3626')
 slab(c,-80,-46,154,128,26,br)
 for(const [a,b,r]of [[-40,-104,.2],[-14,-118,-.4],[24,-114,.4],[50,-100,-.2],[70,-92,.5],[4,-100,0]])oval(c,a,b,20,9,'#d9ab77','#7c5636',3,r)
 shape(c,[['M',96,-84],['L',122,-112]],null,'#7c5636',21);shape(c,[['M',96,-84],['L',122,-112]],null,'#e4c08d',14)
 oval(c,-54,-24,9,9,ink);oval(c,50,-24,9,9,ink)
 c.fillStyle='#b01f20';c.fillRect(-50,8,100,62);c.fillStyle='#fff'
 for(let i=0;i<5;i++){shape(c,poly([[-50+i*20,6],[-30+i*20,6],[-40+i*20,22]]),'#fff');shape(c,poly([[-50+i*20,72],[-30+i*20,72],[-40+i*20,56]]),'#fff')}
 c.restore()
}
// 日本放送協会。1430×470
function nhkMark(c,x=0,y=0,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 const pen=(p,w=73)=>shape(c,p,null,'#1c222a',w)
 pen([['M',449,274],['L',496,112]]);pen([['M',496,112],['L',612,274]]);pen([['M',612,274],['L',664,110]])
 pen([['M',761,274],['L',812,111]]);pen([['M',930,274],['L',982,111]]);pen([['M',800,193],['L',950,193]],64)
 pen([['M',1079,274],['L',1131,111]]);pen([['M',1118,206],['L',1293,110]],68);pen([['M',1160,186],['L',1258,274]],74)
 c.restore()
}
function nhk(c){
 c.fillStyle='#e9e8ec';c.fillRect(0,0,1430,470);domo(c,213,197,1);nhkMark(c)
 c.fillStyle='#23262e';line(c,'Japan Broadcasting Corporation',500,359,712,38,latin,400)
}
const blue='#2c7fd3'
function wheels(c,x,y,k,w=14){oval(c,x,y,45*k,66*k,null,blue,w*k,.42);oval(c,x+86*k,y-24*k,29*k,44*k,null,blue,w*.86*k,.42)}
// 案内板。表は北（柱列側）だけ。1000×560
function eastBoard(c){
 oval(c,500,280,500,280,'#e4eaee');c.fillStyle='#17181d';line(c,'サテライトスタジオ東',98,250,806,76,sans,500)
 c.fillStyle='#3a3b41';line(c,'KEIRIN',664,344,134,24,latin,900,.22);wheels(c,677,447,.94)
}
const p81=['①','②','③']
function doorPlate(c,n,west){
 c.fillStyle='#26262b';c.fillRect(0,0,220,220)
 c.fillStyle='#f0f1f2';slab(c,63,51,94,58,28,'#f0f1f2');slab(c,67,55,86,50,24,'#2f49b4');c.fillStyle='#fff'
 line(c,west?'S 73':'P 81',82,67,56,26,latin,700);c.fillStyle='#eceded'
 if(west){line(c,'サテライトスタジオ西'+p81[n],20,127,180,18,sans,600);line(c,'West Satellite Studio'+p81[n],20,153,180,18,latin+','+sans,700)}
 else{line(c,'サテライトスタジオ東'+p81[n],20,127,180,18,sans,600);line(c,'East Satellite Studio'+p81[n],20,153,180,18,latin+','+sans,700)}
}
// 柱の銘板。340×245
const T='Tree of High Economic Growth',R='大屋根リングの/一部だった木',W='電線に/引っ掛かりそうな木',S='海に/投げ入れられた木',P='戦後を支えようと/していた木',Q='松脂の採取によって/弱った木',K='子どもたちを/見届けてきた木',H='高度経済成長木'
const plates=[
 [[H,T],[P,'Tree Trying to Support/the Post-war Period'],[Q,'Tree Weakened/by Pine Resin Harvesting']],
 ['戦後を支えようとしていた木','Tree Trying to Support the Postwar Period','1950〜60年に戦後の復興需要で針葉樹の植樹がおこなわ|れたが、間伐期が過ぎても伐り出されず育ちすぎてしまった木。','Tree was planted in the 1950s and 1960s to meet post-World War II|reconstruction demands, but some grew excessively because they|were not harvested even after the thinning period had passed.'],
 ['海に投げ入れられた木','Tree Thrown into the Sea','「水中乾燥」のために海に入れられている木に混ざって、役割も|買い取り手もいなくただ海に浮かんでいるだけの木。','Tree that was floating in the sea without a purpose or a buyer, mixed in|with logs placed in the water for “underwater drying”.'],
 [[H,T],[W,'Tree Likely to be Caught/in Power Lines'],[R,'Tree that was Part of “Grand Ring”']],
 [[H,T],[K,'Tree that have Seen Children Through'],['小さな御柱だった木','Tree that was a Small “Onbashira”'],['船と共に過ごした木','Tree that Spent Time with the Ship']],
 [[H,T],[K,'Tree that have Seen Children Through'],['河川の安全のために/切られた木','Tree Cut for River Safety'],[Q,'Tree Weakened by Pine Resin Harvesting']],
 ['建物が避け切れなくなった木','Tree that Buildings can No Longer Avoid','木のために軒を欠くほど神社で長年大切にされてきたが、|成長しすぎで倒木の危険もありついに剪定がおこなわれた木。','Ttree that had been so cherished at the shrine for many years that|even the eaves were cut to accommodate it, but due to excessive|growth and the risk of falling, it was finally pruned.'],
 [['磨かれちゃった木','Tree has been Polished Away'],[H,T],['大学からやって来た木','Tree that Came From the University']],
 [['商品になれなかった木','Tree that Failed to Become a Commodity'],[R,T],[W,'Tree Likely to be Caught in Power Lines']],
 ['大事にされて成長し過ぎた木','Tree that have been Cherished and Overgrown','神社にて長年大切に管理されてきたものの、歩道にはみだすほ|どに成長してしまい、剪定されることになった木。','Tree that had been carefully maintained at a shrine for many years but|grew so large that it extended over the sidewalk, ultimately requiring|pruning.'],
 [[R,'Tree that was Part of “Grand Ring”'],[S,'Tree Thrown into the Sea']],
 [[H,T],[S,'Tree Thrown into the Sea'],['商品になれなかった木','Tree that failed to become a commodity']],
 [['磨かれちゃった木','Tree has been Polished Away'],[P,'Tree Trying to Support/the Post-war Period'],[H,T]],
 ['道路に場所を譲った木','Tree that have Given Up the Place on the Road','台風や病気、道路環境の維持が困難になった場合、街路樹も伐|採されることがあり、今回は道路整備の過程で伐採された木。','Street trees are sometimes felled due to typhoons, disease, or|difficulties in maintaining the road environment. In this case, the tree|was cut down as part of the road maintenance process.'],
 ['商品になれなかった木','Tree that failed to become a commodity','専用機械で木材の中心に穴を空け、加工する工程の中で、|丸太の中心からずれてしまい最終的に商品にならなかった木。','Tree that did not become final products due to the misalignment of|logs during the processing stage, where a specialized machine drills a|hole in the center of the wood.'],
 [['突板に/なれなかった木','Tree that could not be Veneer'],['綺麗なのに/いらない木','Tree that is Beautiful but/No Longer Needed']],
 [H,T,'1955〜73年頃の高度経済成長期に増えた「団地」という集合住|宅の老朽化による建て替えを期に、伐採せざるを得なくなった木。','Tree that had to be cut down due to the redevelopment of aging apartment|complexes, known as “danchi,” which increased in number during Japan’s|period of rapid economic growth from around 1955 to 1973.']
]
// 銘板の挿絵は各柱の積み方。段の高さ・幅・色は現地の柱と板の写真による。
const stacks={1:[[20,.5,'#9b8a72'],[24,.7,'#84776a'],[16,.95,'#7b6d5e'],[24,.75,'#a69a87'],[26,1.15,'#5b4a40']],4:[[46,.8,'#756a62'],[16,1,'#b99a77'],[12,1.2,'#c5a57e'],[10,1,'#a88a6a'],[18,1.25,'#bf9f79'],[18,1,'#a58868']],
 5:[[16,.7,'#6a4936'],[30,.34,'#a88b6f'],[16,.7,'#8a7a6a'],[48,.68,'#4b3d35']],6:[[18,.7,'#a17d68'],[16,.75,'#8b6a60'],[24,.72,'#8f7484'],[14,.95,'#574a5c'],[38,.85,'#7d6d92']],8:[[16,.45,'#c5b79e'],[30,.6,'#565d72'],[24,.7,'#4d556b'],[40,.62,'#6b7087']],
 9:[[12,.8,'#8d8073'],[14,1.25,'#c79f77'],[16,.8,'#8d8073'],[14,1.25,'#c79f77'],[16,.8,'#8d8073'],[14,1.3,'#c79f77'],[12,.8,'#8d8073'],[14,1.25,'#c79f77'],[12,.8,'#8d8073']],11:[[14,1,'#b18a63'],[14,.8,'#a27c58'],[14,1.1,'#b18a63'],[14,.85,'#a27c58'],[60,1.15,'#b9a78f']],
 12:[[24,.6,'#a08c76'],[12,1.35,'#c19a70'],[40,.6,'#cfc9c0'],[12,1.35,'#c4b8a8'],[34,.6,'#d2ccc3'],[12,1.2,'#c0b3a2']],13:[[34,.3,'#d5bf9b'],[54,.4,'#7d6b5d'],[32,.72,'#9b8d7b']],16:[[34,.62,'#a99077'],[88,.6,'#b8a48b']]}
function plaque(c,i){
 const d=plates[i],n=String(i+1).padStart(2,'0'),multi=Array.isArray(d[0])
 c.fillStyle='#232428';c.fillRect(0,0,340,245);c.fillStyle='#f1f1ee'
 const x=multi?30:24
 row(c,'困った木の柱',x,34,9.4,70);row(c,n,x,56,20,30,'"Rockwell","Roboto Slab",'+latin,700);c.fillRect(x,61,21,1.6)
 if(!multi){
  row(c,'Column of',266,33,8.6,60,latin);row(c,'Komatta-Ki',266,44,8.6,60,latin)
  row(c,d[0],24,106,19.5,292,sans,700);row(c,d[1],24,124,11.2,292,latin,600)
  d[2].split('|').forEach((t,j)=>row(c,t,24,160+j*12.5,8.2,206,sans,600));d[3].split('|').forEach((t,j)=>row(c,t,24,189+j*8.4,6.3,206,latin,400))
  row(c,'柱の詳細はこちら',266,150,6.6,54);qr(c,270,159,1.86,+(i===16));return
 }
 row(c,'Column of',30,74,8.6,60,latin);row(c,'Komatta-Ki',30,84,8.6,60,latin)
 row(c,'柱の詳細はこちら',30,154,6.6,54);qr(c,34,163,1.86,+(i===12))
 let y=26
 const st=stacks[i+1],total=st.reduce((a,b)=>a+b[0],0),k=184/total
 let q=30
 st.forEach(([h,w,t])=>{c.fillStyle=t;c.fillRect(124-w*13,q,w*26,h*k+.4);c.fillStyle='rgba(20,18,18,.28)';c.fillRect(124+w*5,q,w*8,h*k+.4);c.fillStyle='rgba(20,18,18,.45)';c.fillRect(124-w*13,q+h*k-.8,w*26,1.2);q+=h*k})
 const lines=d.reduce((a,[j,e])=>a+j.split('/').length*15.5+e.split('/').length*9.6,0),gap=Math.max(5,(190-lines)/d.length)
 d.forEach(([j,e],m)=>{
  c.fillStyle='#f1f1ee';oval(c,170,y+9.6,5.4,5.4,'#f1f1ee');c.fillStyle='#232428';line(c,String(m+1),168,y+6,4,7,latin,700);c.fillStyle='#f1f1ee'
  for(const t of j.split('/')){row(c,t,182,y+14.8,14,150,sans,700);y+=15.5}
  for(const t of e.split('/')){row(c,t,182,y+9.4,7.6,150,latin,500);y+=9.6}
  y+=gap
 })
}
// 困った木の説明幕。900×660。文言・地図・挿絵は P1188397 から。
function banner(c){
 c.fillStyle='#eceae8';c.fillRect(0,0,900,660);const bl='#1f2d5c',br='#6b3b33'
 c.fillStyle=br;line(c,'「困った木」の積み柱が支える建築',38,34,402,34,sans,700);line(c,'Architecture Supported by Stacked Columns of “Komatta-Ki”',38,80,402,17,latin,500)
 c.fillStyle='#23242c'
 const ja=['この建物は、17本のユニークな柱で支えられています。さまざまな木々を積み','上げて作った「積み柱」と呼ばれる柱で、倒木の危険性から伐採された街路樹','や産業の中で使い終わった木材など、何らかの理由で役目を終えた木たちで','構成しています。そんな木を「困った木」と名付てプロジェクト化し、全国から集','めました。「困った木」は、もとあった場所での存在意義を失ってしまった木で','すが、今ここで力強く屋根を支え、建材としての力を遺憾なく発揮しています。']
 const jb=['こんなふうに、木は、私たち人間が決めたひとつの役割だけでその価値が決','まったり失ったりするものではないことに、あらためて気づく機会となりました。','ぜひこの建物をぐるりと周って、あらたな役目を担った「困った木」の個性を感','じていただくとともに、1本1本の木がなぜ困っていたのか、その背景にあるス','トーリーをWEBサイトからぜひご覧ください。']
 const en=['These are stacked columns, made by piling up various types of wood—such as','street trees that were cut down due to the risk of falling, or lumber that had','finished its role in industrial use. All of them are trees that, for one reason or','another, had reached the end of their original purpose. We’ve named these','materials “Komatta-Ki”—a term that translates to “problematic trees” —and','launched a project to collect them from all over Japan. Though these trees','lost their significance in their original places, they now stand tall, supporting','the roof with strength and dignity, fully demonstrating their potential as','building materials. This project became a powerful reminder that the value of','wood—and of all things—is not defined by a single role assigned by humans.','We invite you to walk around the building and experience the unique','personalities of each of these “Komatta-Ki” in their new role. You can also','discover the individual stories behind why each tree was once considered','“problematic” by visiting our website.']
 ja.forEach((t,i)=>row(c,t,38,129+i*18.4,10.6,356,sans,600));jb.forEach((t,i)=>row(c,t,38,251+i*18.4,10.6,356,sans,600));en.forEach((t,i)=>row(c,t,38,356+i*15.4,10.1,356,latin,500))
 c.fillStyle=bl;c.fillRect(38,584,300,1);c.fillRect(38,630,300,1);c.fillStyle='#23242c';row(c,'困った木について',42,612,11.5,90,sans,700);row(c,'About “Komatta-Ki”',134,612,9,90,latin,500);qr(c,352,583,1.86,0,'#2a2425','#eceae8')
 // 平面図。中心(640,322)、1m=17.7。建物・敷材・砂利の輪は竣工平面図と同じ座標。
 c.save();c.translate(650,300);c.scale(17.3,17.3)
 const U=([u,v])=>[-v,u]
 const sand='#ecc79a',house='#6e3a2f'
 shape(c,poly(deck.map(([u,v])=>U([u*.92,v*.92]))),'#cdd4dc')
 for(const p of yard)shape(c,poly(p.map(([u,v])=>U(Math.hypot(u,v)>11?[u*.92,v*.92]:[u,v]))),sand)
 c.beginPath();c.arc(0,0,10.05,Math.PI*.5+.38,Math.PI*1.72);c.strokeStyle='#8b8fa6';c.lineWidth=.36;c.stroke()
 shape(c,poly(rooms.map(U)),house);c.restore()
 const at={1:[3.51,-8.52],2:[3.15,-5.6],3:[1.54,-5.09],4:[6.33,-6.37],5:[5.5,-3.27],6:[7.86,-3.15],7:[9.41,-.22],8:[7.55,4.7],9:[1.02,8.77],10:[-3.07,8.5],11:[-8.06,5.14],12:[-6.58,-6.66],13:[-4.86,-7.9],14:[-.33,-9.5],15:[4.42,-2.41],16:[4.69,8.02],17:[-9.1,-.55]}
 for(const n in at){const [u,v]=at[n],x=650-v*17.3,y=300+u*17.3;oval(c,x,y,13,13,'#df2a2b');c.fillStyle='#fff';line(c,n==='4'?'4':n.padStart(2,'0'),x-(n==='4'?3.5:7),y-5.5,n==='4'?7:14,11,'"Rockwell",'+latin,700)}
 c.fillStyle='#d92f2e';c.fillRect(822,314,20,3.4);shape(c,poly([[832,322],[835,328],[829,328]]),'#d92f2e');line(c,'現在地',815,332,34,13,sans,700);oval(c,832,330,39,46,null,'#d92f2e',.8)
 // 線画
 const pen=(p,w=1.5)=>shape(c,curve(p),null,bl,w),lp=(p,f=null,w=1.5)=>shape(c,loop(p),f,bl,w)
 for(const [x,y,a,b]of [[470,140,20,9],[508,126,19,10],[546,130,19,10],[552,148,16,9],[478,166,13,8]]){oval(c,x,y,a,b,null,bl,1.5);for(const d of [-7,0,7])pen([[x+d,y+3],[x+d*.8,y-3]],1)}
 pen([[494,214],[500,190],[482,172]]);pen([[526,214],[518,186],[546,158]]);pen([[492,214],[510,220],[528,214]]);oval(c,509,190,6,13,null,bl,1.3)
 lp([[664,56],[690,38],[724,42],[742,62],[726,88],[700,94],[676,84]]);lp([[716,76],[750,66],[762,92],[742,104],[720,100]]);pen([[640,76],[684,76]]);shape(c,poly([[642,76],[632,106],[738,106],[730,88]]),null,bl,1.5);shape(c,poly([[640,108],[734,108],[734,118],[640,118]]),null,bl,1.3)
 for(const x of [670,690,712]){c.fillStyle=bl;c.fillRect(x,118,1.4,14);c.fillRect(x+5,118,1.4,14)}
 pen([[704,128],[706,108],[700,96]]);pen([[718,132],[718,108],[728,96]])
 for(const x of [626,742]){shape(c,poly([[x-8,112],[x+8,112],[x+4,106],[x-4,106]]),null,bl,1.2);c.strokeStyle=bl;c.lineWidth=1.2;c.strokeRect(x-5,112,10,7);c.strokeRect(x-2,119,4,9);c.strokeRect(x-7,128,14,3)}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){c.lineWidth=1;c.strokeStyle=bl;c.strokeRect(818+i*11,182+j*9,11,9)}
 lp([[850,140],[872,132],[888,152],[880,182],[858,184],[842,166]]);pen([[818,142],[838,156]],1);pen([[818,150],[836,163]],1);oval(c,876,196,4,5,null,bl,1.2);lp([[868,202],[884,202],[882,222],[870,222]],null,1.2);oval(c,874,226,3,6,null,bl,1.2)
 for(const [x,h]of [[474,60],[484,76],[546,74],[555,56]]){c.lineWidth=1.4;c.strokeStyle=bl;c.strokeRect(x-3,600-h-20,6,h+(h>70?-26:18))}
 shape(c,curve([[488,536],[516,540],[544,536]]),null,bl,1.6);pen([[486,556],[516,560],[546,556]],1.3);for(const x of [494,506,518,530]){c.strokeRect(x,560,8,12)}
 for(const [x,y,a]of [[508,588,11],[522,600,9],[504,606,10]]){oval(c,x,y,a,4,null,bl,1.4);pen([[x-a,y],[x-a-1,y+13]]);pen([[x+a,y],[x+a+1,y+13]])}
 oval(c,482,586,5,6,bl);pen([[482,592],[470,606],[478,632]],2);pen([[482,594],[496,600]],2);oval(c,547,578,5,7,bl);shape(c,poly([[540,588],[554,588],[556,632],[540,632]]),null,bl,1.6)
 oval(c,700,612,22,20,'#eceae8',bl,1.6);oval(c,700,612,15,13,null,bl,1);shape(c,[['M',698,592],['L',656,596],['Q',642,612,656,630],['L',698,632]],null,bl,1.6);for(const y of [603,612,621])pen([[656,y],[668,y+3],[680,y]],1)
 for(const [x,y]of [[694,612],[707,613],[700,619]])oval(c,x,y,3,3,bl);oval(c,700,612,1.6,1.6,bl)
 for(const x of [806,888]){c.lineWidth=1.4;c.strokeStyle=bl;c.strokeRect(x-2.4,520,4.8,84);pen([[x-10,526],[x+10,526]]);pen([[x-10,531],[x+10,531]])}
 pen([[800,526],[840,534],[852,540]],1);pen([[894,526],[866,532],[858,540]],1);pen([[832,604],[842,572],[850,548],[858,530]],1.8);pen([[844,604],[852,576],[860,552],[876,528]],1.8);pen([[848,560],[830,550],[826,544]]);oval(c,850,566,1.6,3,bl)
 for(const [x,y]of [[20,48],[884,36],[10,604],[890,640]]){oval(c,x,y,8,8,'#c8cacc','#8a8b90',2);oval(c,x,y,3.4,3.4,'#3f3930')}
}
// 局所座標の敷材（木片）と建物外形。竣工平面図から変換。平均誤差は柱12本で0.12m。
export const yard=[[[0.4,7.16],[0.31,7.23],[0.29,7.43],[0.36,7.61],[0.57,7.84],[1.07,8.08],[1.17,8.29],[1.13,8.42],[0.89,8.66],[0.82,9.07],[0.47,9.44],[0.42,11.5],[0.49,11.86],[3.18,13.33],[3.4,13.34],[3.47,13.5],[4.1,13.84],[4.23,13.83],[9.36,4.47],[9.44,4.12],[9.24,3.94],[8.58,3.82],[7.99,3.88],[7.48,3.68],[6.32,3.77],[6.27,7.2]],[[4.06,-0.79],[6.57,-0.79],[6.69,-0.91],[6.39,-1.56],[6.11,-1.78],[5.71,-1.87],[4.98,-1.75],[4.67,-1.61],[3.99,-1.12],[3.95,-0.87]],[[-8.68,-0.23],[-8.63,-0.33],[-8.62,-4.91],[-4.62,-4.92],[-4.46,-5.05],[-4.38,-6.26],[-4.53,-6.64],[-4.57,-7.27],[-4.79,-7.68],[-4.71,-7.99],[-4.73,-8.42],[-4.54,-8.87],[-4.62,-9.14],[-4.71,-9.22],[-5.98,-8.78],[-5.91,-8.07],[-5.63,-6.98],[-5.62,-6.65],[-5.73,-6.02],[-6.1,-5.68],[-7.05,-5.5],[-7.88,-5.53],[-8.6,-5.64],[-9.24,-5.91],[-10.38,-6.87],[-10.72,-6.85],[-11.07,-6.69],[-14.27,-0.85],[-14.17,-0.66],[-13.29,0.07],[-12.91,0.66],[-12.71,1.24],[-12.6,1.88],[-12.59,2.63],[-12.8,4.58],[-2.63,10.15],[-2.52,10.13],[-2.36,9.87],[-2.38,9.24],[-2.51,9.07],[-2.94,8.93],[-3.04,8.71],[-2.95,8.13],[-2.84,8.04],[-2.47,7.94],[-2.2,7.51],[-2.22,6.38],[-2.32,6.33],[-7.23,6.32],[-7.24,0.97],[-7.35,0.87],[-8.62,0.87],[-8.67,0.21],[-8.78,0.19],[-9.09,0.38],[-9.31,0.41],[-9.61,0.25],[-9.78,-0.03],[-9.73,-0.43],[-9.56,-0.55],[-9.39,-0.52],[-8.8,-0.22]],[[3.49,-5.01],[2.98,-5.0],[2.4,-4.8],[1.89,-4.52],[1.72,-4.26],[1.68,-4.02],[1.75,-3.67],[1.96,-3.33],[2.88,-2.88],[3.58,-3.03],[4.06,-3.27],[4.38,-3.75],[4.4,-3.97],[4.23,-4.5],[3.75,-4.92]],[[8.9,-0.41],[8.93,0.81],[9.09,1.01],[9.49,1.1],[10.74,1.08],[11.17,0.98],[11.94,-0.34],[11.99,-0.53],[11.91,-0.71],[11.75,-0.78],[9.22,-0.85],[9.07,-0.8],[9.02,-0.53]],[[6.7,-5.26],[5.95,-5.24],[5.52,-4.96],[5.36,-4.64],[5.4,-4.38],[5.63,-4.02],[6.31,-3.27],[6.7,-2.36],[7.2,-2.0],[8.06,-1.64],[9.32,-1.6],[9.77,-1.5],[10.22,-1.57],[10.45,-1.7],[10.58,-1.94],[10.58,-2.22],[10.47,-2.47],[10.26,-2.61],[9.5,-2.69],[8.37,-2.28],[8.07,-2.35],[7.87,-2.49],[7.76,-2.68],[7.75,-2.92],[7.99,-3.25],[8.01,-3.42],[7.69,-3.79],[7.68,-4.2],[7.46,-4.86],[7.06,-5.13]],[[11.58,-3.24],[11.35,-2.92],[11.32,-2.7],[11.4,-2.49],[11.56,-2.34],[12.23,-1.98],[12.61,-1.91],[12.91,-2.11],[13.01,-2.37],[11.94,-3.4]],[[5.04,-7.69],[4.15,-7.69],[3.75,-7.55],[3.49,-7.16],[3.45,-6.4],[3.19,-6.05],[3.28,-5.75],[3.58,-5.59],[3.99,-5.85],[4.68,-5.81],[5.8,-6.08],[5.94,-6.72],[5.9,-7.07],[5.75,-7.37],[5.43,-7.62]],[[8.96,-5.69],[7.8,-6.48],[7.58,-6.46],[7.42,-6.28],[7.42,-6.1],[7.52,-5.91],[8.08,-5.42],[8.35,-4.88],[8.49,-4.39],[8.99,-4.03],[10.04,-3.75],[10.8,-3.79],[11.25,-3.99],[11.45,-4.24],[11.21,-4.79],[10.99,-4.98],[10.53,-5.22]],[[0.74,-7.86],[0.74,-5.14],[0.86,-5.04],[1.39,-5.02],[1.56,-5.13],[1.71,-5.53],[2.11,-5.7],[2.38,-5.93],[2.49,-6.14],[2.5,-6.44],[2.27,-6.96],[1.86,-7.44],[1.31,-7.82],[0.88,-7.97]],[[-1.59,-8.6],[0.4,-8.64],[0.45,-9.02],[0.77,-9.03],[0.86,-9.13],[0.84,-10.65],[-1.38,-10.53],[-1.63,-10.45],[-1.7,-8.74]],[[1.6,-9.24],[1.66,-8.71],[1.83,-8.43],[2.05,-8.34],[2.28,-8.33],[2.67,-8.57],[3.21,-9.8],[3.47,-10.17],[3.45,-10.35],[1.85,-10.55]],[[8.61,-8.39],[8.29,-8.19],[7.98,-7.69],[8.05,-7.29],[8.23,-7.11],[8.87,-6.82],[10.04,-6.41],[10.25,-6.44],[10.34,-6.6],[9.39,-8.18],[9.04,-8.45]],[[5.36,-9.9],[4.96,-9.45],[4.81,-9.16],[4.81,-8.89],[4.97,-8.56],[5.26,-8.37],[6.12,-8.31],[7.12,-8.59],[7.76,-9.09],[7.89,-9.4],[7.82,-9.49],[6.02,-9.95],[5.59,-10.02]]]
// 敷地の外形と、軒先直下の砕石の輪
export const deck=[[-10.98,-7.19],[-9.5,-7.62],[-7.26,-8.53],[-4.63,-9.42],[-3.08,-10.13],[-1.41,-10.69],[0.99,-10.82],[3.73,-10.48],[6.05,-10.11],[8.17,-9.57],[9.52,-8.28],[10.74,-6.25],[11.87,-3.69],[13.27,-2.34],[4.26,14.11],[-16.44,2.77]]
export const gravel=[[[0.45,10.19],[1.0,10.15],[1.74,10.05],[2.48,9.89],[3.2,9.69],[3.9,9.42],[4.59,9.11],[5.24,8.75],[5.87,8.34],[6.85,7.56],[7.39,7.03],[7.88,6.47],[8.34,5.87],[8.75,5.24],[9.11,4.59],[9.36,4.05],[9.24,3.94],[9.07,3.91],[8.83,4.44],[8.47,5.08],[8.08,5.69],[7.64,6.27],[7.16,6.81],[6.64,7.32],[5.69,8.08],[5.08,8.47],[4.44,8.83],[3.78,9.13],[3.1,9.38],[2.4,9.58],[1.69,9.73],[0.46,9.87]],[[-8.62,-4.91],[-8.57,-4.91],[-8.16,-5.57],[-8.51,-5.63],[-9.0,-4.81],[-9.32,-4.13],[-9.6,-3.44],[-9.89,-2.48],[-10.05,-1.74],[-10.15,-1.0],[-10.2,0.25],[-10.09,1.5],[-9.83,2.72],[-9.42,3.9],[-8.87,5.03],[-8.34,5.87],[-7.56,6.85],[-6.66,7.72],[-6.08,8.19],[-5.59,8.53],[-4.18,9.3],[-3.2,9.69],[-2.39,9.92],[-2.36,9.87],[-2.37,9.59],[-3.56,9.22],[-4.66,8.71],[-5.69,8.08],[-6.64,7.32],[-7.32,6.64],[-8.08,5.69],[-8.6,4.87],[-9.13,3.78],[-9.52,2.64],[-9.73,1.69],[-9.87,0.48],[-9.87,-0.48],[-9.77,-1.45],[-9.52,-2.64],[-9.22,-3.56],[-8.93,-4.22],[-8.62,-4.83]],[[-4.54,-8.87],[-4.61,-9.1],[-5.24,-8.75],[-5.87,-8.34],[-5.93,-8.3],[-5.88,-7.94],[-5.29,-8.35],[-4.59,-8.75]]]
export const rooms=[[-8.61,-4.9],[-8.61,.85],[-7.22,.85],[-7.22,6.31],[.53,6.31],[.53,7.18],[6.26,7.18],[6.26,-.55],[9.03,-.55],[9.03,-.77],[.72,-.77],[.72,-9.01],[.46,-9.01],[.46,-8.58],[-1.81,-8.58],[-1.81,-4.9]]
function pill(c,text,x,y,w,h){slab(c,x,y,w,h,h*.36,'#24242a');c.fillStyle='#f2f2ef';line(c,text,x+w*.09,y+h*.26,w*.82,h*.5,'"Arial Rounded MT Bold",'+latin,700)}
// 窓の内側に置かれた札と小物。NHK は会期の来場写真、他局は判別できた輪郭だけ。
function myaku(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 oval(c,0,34,40,30,'#2f62ad','#e9e7e4',4);for(const [a,b,r]of [[-26,-34,15],[2,-44,16],[28,-32,15],[40,-6,14],[34,20,14],[-38,-10,14],[-36,14,13],[10,34,15],[-16,34,14]])oval(c,a,b,r,r,'#c22a35')
 oval(c,0,-4,24,22,'#e4e2de');for(const [a,b]of [[2,-46],[42,-8],[-18,36]]){oval(c,a,b,8,8,'#fff');oval(c,a+2,b,3.6,3.6,'#2f62ad')}
 c.restore()
}
export function eastAtlas(c){
 const put=(x,y,k,f,...a)=>{c.save();c.translate(x,y);c.scale(k,k);f(c,...a);c.restore()}
 c.clearRect(0,0,2048,2048)
 put(0,0,1024/1430,mbs);put(1024,0,1024/1430,ytv);put(0,340,1024/1430,nhk);put(1036,342,.88,eastBoard)
 put(0,682,.95,banner)
 for(let i=0;i<3;i++)put(872+i*226,846,1,doorPlate,i,false)
 pill(c,'ytv studio',1560,850,300,64)
 c.fillStyle='#eceded';c.fillRect(1560,922,300,78);domo(c,1602,957,.25);nhkMark(c,1590,922,.196)
 // NHKの窓中央の紙
 c.fillStyle='#eef0f1';c.fillRect(872,1076,200,236);nhkMark(c,872+14,1078,.12);c.save();c.translate(872+22,1084);c.restore();domo(c,972,1214,.62)
 put(1160,1140,1,cc=>{myaku(cc,0,0,1.1)});domo(c,1290,1140,.42)
 // 塗装・木・金物の無地（中央の画素を使う）
 c.fillStyle='#fff';c.fillRect(1900,846,140,140)
 for(let i=0;i<17;i++)put((i%6)*341,1310+Math.floor(i/6)*246,1,plaque,i)
}
export const eastCells={mbs:[0,0,1024,336],ytv:[1024,0,1024,336],nhk:[0,340,1024,336],board:[1036,342,880,493],banner:[0,682,855,627],door:n=>[872+n*226,846,220,220],ytvDoor:[1560,850,300,64],nhkDoor:[1560,922,300,78],nhkCard:[872,1076,200,236],myaku:[1094,1070,132,146],domo:[1236,1078,110,146],white:[1940,886,40,40],plate:n=>[(n%6)*341,1310+Math.floor(n/6)*246,340,245]}
export {sans,latin,line,row,shape,poly,loop,curve,oval,slab,wheels,doorPlate,myaku}
