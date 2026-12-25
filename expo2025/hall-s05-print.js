// S05 アルジェリア館の版面。会期中の写真で読めた文言、行の位置、図記号だけを描き直す。
// 写真は貼らず、写っている景色は独自の線と面で描く。読めない行は濃淡の線に留める。
// 描画は版の左上を原点とする m 単位。y は床からの高さで渡す。
const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif'
const gothic='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
const latin='Montserrat,"Avenir Next","Helvetica Neue","Hiragino Sans",sans-serif'
const tau=Math.PI*2
function pen(g,W,H){
 const Y=y=>H-y
 const p={g,W,H,Y,
  // 小さい字が字詰めで崩れないよう、100px の字を縮めて置く。
  text(s,x,y,h,{f=gothic,w=400,c='#1c1b1d',a='left',max,rot=0,sx=1}={}){
   g.save();g.translate(x,Y(y));if(rot)g.rotate(rot);g.scale(h/100*sx,h/100)
   g.font=`${w} 100px ${f}`;g.textAlign=a;g.textBaseline='alphabetic';g.fillStyle=c
   if(max)g.fillText(s,0,0,max*100/h/sx);else g.fillText(s,0,0)
   g.restore()
  },
  lines(list,x,y,h,step,o){list.forEach((s,i)=>s&&p.text(s,x,y-i*step,h,o))},
  poly(points,c,close=true){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,Y(y)):g.moveTo(x,Y(y)))
   if(close)g.closePath();g.fillStyle=c;g.fill()
  },
  line(points,c,w,close=false){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,Y(y)):g.moveTo(x,Y(y)))
   if(close)g.closePath();g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke()
  },
  rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,Y(y+h),w,h)},
  circle(x,y,r,c,w){g.beginPath();g.arc(x,Y(y),r,0,tau);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}},
  linear(x0,y0,x1,y1,stops){const s=g.createLinearGradient(x0,Y(y0),x1,Y(y1));for(const [t,c]of stops)s.addColorStop(t,c);return s},
  glow(x,y,r,stops){
   const s=g.createRadialGradient(x,Y(y),0,x,Y(y),r)
   for(const [t,c]of stops)s.addColorStop(t,c)
   g.fillStyle=s;g.fillRect(0,0,W,H)
  },
  // 先の尖った小片。館の八角の花弁を割った形で、文の周りを囲む。
  shard(x,y,s,angle,c,flip=1,stroke){
   const v=[[-.5,-.42],[.5,-.42],[.5,.06],[.12,.5]].map(([a,b])=>{
    a*=flip*s;b*=s
    return [x+a*Math.cos(angle)-b*Math.sin(angle),y+a*Math.sin(angle)+b*Math.cos(angle)]
   })
   if(stroke)p.line(v,c,stroke,true);else p.poly(v,c)
  },
  ring(x,y,r,s,c,n=8){for(let i=0;i<n;i++){const a=(i+.5)*tau/n;p.shard(x+r*Math.cos(a),y+r*Math.sin(a),s,a-Math.PI/2,c,i%2?1:-1)}},
  // 文を囲む八つの小片。左右二段と上下の組。
  halo(x,y,w,h,s,c){
   for(const j of [-1,1])for(const i of [-1,1]){
    p.shard(x+i*w*.24,y+j*h*.5,s,j>0?(i<0?.05:-.05):Math.PI+(i<0?-.05:.05),c,i*j)
    p.shard(x+i*w*.5,y+j*h*.2,s,i*Math.PI/2+j*.1,c,i*j>0?-1:1)
   }
  },
  // 八弁の花の外形。塗りでは館の八色、線では壁の白い輪郭になる。
  flower(x,y,r,colors,stroke){
   for(let i=0;i<8;i++){
    const a=tau*i/8+tau/16,t=(u,v)=>[x+(u*Math.cos(a)-v*Math.sin(a))*r,y+(u*Math.sin(a)+v*Math.cos(a))*r]
    const v=[[.4,0],[.55,-.19],[.86,-.19],[1,0],[.86,.19],[.55,.19]].map(q=>t(...q))
    if(stroke)p.line(v,colors,stroke,true);else p.poly(v,colors[i%colors.length])
    const star=[[.3,0],[.39,.1],[.34,.16]].map(q=>t(...q))
    if(stroke)p.line(star,colors,stroke,true)
   }
   if(stroke){const v=[];for(let i=0;i<16;i++){const a=tau*i/16,q=(i%2?.2:.27)*r;v.push([x+q*Math.cos(a),y+q*Math.sin(a)])}p.line(v,colors,stroke,true)}
  },
  hex(x,y,r,c,w,ratio=.62){p.line([[0,1],[ratio,.46],[ratio,-.46],[0,-1],[-ratio,-.46],[-ratio,.46]].map(([a,b])=>[x+a*r,y+b*r]),c,w,true)},
  // 判読できない行。語の切れ目と濃さだけを残し、読める字は作らない。
  unread(x,y,w,h,c,seed=1){
   let u=0,k=seed
   while(u<w){const l=h*(1.2+(k*7%5)*.55);g.fillStyle=c;g.globalAlpha=.55;g.fillRect(x+u,Y(y+h*.62),Math.min(l,w-u),h*.34);g.globalAlpha=1;u+=l+h*.45;k+=3}
  }
 }
 return p
}
const noise=i=>{const t=Math.sin(i*127.1+31.7)*43758.5453;return t-Math.floor(t)}
const flowerColors=['#f6b22d','#ea5b2a','#d9d4cb','#1e7a5b','#3aa793','#93c5a5','#e9e2cc','#f3c64a']

// 地図壁の国の外形。来場者写真 orika/03 の画素を壁の寸法に直した。
const landPx=[[562,240],[600,222],[640,205],[690,185],[728,180],[790,178],[845,163],[925,170],[930,215],[912,260],[905,290],[935,330],[950,350],[975,440],[985,470],[995,540],[1000,590],[1010,630],[1040,668],[1070,680],[1087,712],[1010,770],[940,825],[885,870],[855,905],[750,925],[748,895],[715,880],[690,862],[665,845],[665,830],[560,750],[430,650],[303,545],[310,483],[350,460],[400,440],[470,425],[500,405],[500,365],[590,345],[575,300],[585,265]]
const at=(px,py)=>[.43+(px-303)/478,.65+(925-py)/478]
export const land=landPx.map(([x,y])=>at(x,y))

function welcome(p){
 p.g.fillStyle=p.linear(0,2.87,0,0,[[0,'#c3c1b6'],[.35,'#d8c27c'],[.52,'#dcc88f'],[.75,'#cfcdc9'],[1,'#c9ccd6']]);p.g.fillRect(0,0,p.W,p.H)
 p.glow(1.55,2.55,1.35,[[0,'rgba(214,52,24,.96)'],[.32,'rgba(222,74,24,.9)'],[.6,'rgba(236,146,28,.72)'],[.82,'rgba(238,190,70,.36)'],[1,'rgba(238,200,90,0)']])
 p.glow(2.2,2.5,.9,[[0,'rgba(170,16,18,.9)'],[.6,'rgba(190,24,20,.55)'],[1,'rgba(190,24,20,0)']])
 p.poly([[.62,0],[.5,.2],[.68,.4],[1.02,.3],[1.05,0]],'#dfe3ea')
 p.poly([[1.72,2.6],[1.9,2.72],[1.93,2.58]],'#e9e6e2')
 p.text('Welcome to Algeria',1.05,1.12,.088,{f:latin,w:600,c:'#26292c',a:'center',max:1.1})
}
export const raised={
 // 盛り上げ文字。位置は welcome と同じ版面座標。
 welcome:p=>{
  p.text('アルジェリア',1.05,1.66,.27,{f:mincho,w:800,c:'#fff',a:'center',max:1.78})
  p.text('へようこそ',1.07,1.35,.235,{f:mincho,w:700,c:'#fff',a:'center',max:1.06})
 },
 map:p=>{
  const [x,y]=at(700,523)
  p.text('アルジェリア',x,y-.01,.165,{f:mincho,w:800,c:'#fff',a:'center',max:.98})
  p.text('ア　フ　リ　カ',x,y-.1,.066,{f:gothic,w:500,c:'#fff',a:'center',max:.72})
  p.text('A L G E R I A  |  A F R I C A',x,y-.16,.043,{f:latin,w:500,c:'#fff',a:'center',max:.86})
 }
}
function map(p){
 const {g}=p
 g.fillStyle=p.linear(0,2.87,.3,0,[[0,'#d9d6d0'],[.45,'#dedbd3'],[1,'#cfcac3']]);g.fillRect(0,0,p.W,p.H)
 p.glow(0,2.7,.55,[[0,'rgba(214,120,104,.4)'],[1,'rgba(214,150,130,0)']])
 g.save();g.beginPath();land.forEach(([x,y],i)=>i?g.lineTo(x,p.Y(y)):g.moveTo(x,p.Y(y)));g.closePath();g.clip()
 g.fillStyle=p.linear(0,2.27,0,.65,[[0,'#0b4433'],[.19,'#12513f'],[.34,'#6f97a0'],[.43,'#b9cbe0'],[.52,'#c9ccd2'],[.6,'#e2a14c'],[.7,'#cf3b18'],[.82,'#c01713'],[1,'#a80f10']]);g.fillRect(0,0,p.W,p.H)
 p.glow(.42,1.55,.75,[[0,'rgba(243,180,30,1)'],[.45,'rgba(240,160,36,.9)'],[.8,'rgba(238,130,34,.35)'],[1,'rgba(238,130,34,0)']])
 p.glow(.86,1.83,.34,[[0,'rgba(222,226,232,.95)'],[.7,'rgba(216,220,226,.5)'],[1,'rgba(216,220,226,0)']])
 p.glow(2.1,1.12,.42,[[0,'rgba(238,222,150,1)'],[.6,'rgba(236,190,90,.55)'],[1,'rgba(230,120,40,0)']])
 g.restore()
 const gold='#e3a41f',ink='#191a1c'
 const note=(px,py,title,jp,en,w)=>{
  const [x,y]=at(px,py)
  title.forEach((s,i)=>p.text(s,x,y-i*.063,.064,{f:mincho,w:800,c:ink}))
  let v=y-(title.length-1)*.063-.066
  for(const s of jp){p.text(s,x-.004,v,.041,{c:ink,max:w});v-=.051}
  v-=.012
  for(const s of en){p.text(s,x-.004,v,.03,{f:latin,w:500,c:'#3b3c40',max:w});v-=.037}
  // 小片は左と上下だけにあり、文の右側にはない。
  const top=y+.145,low=v-.045
  for(const [a,b,r,f]of [[x+.03,top,.05,1],[x+.205,top,-.05,-1],[x+.03,low,Math.PI-.05,-1],[x+.205,low,Math.PI+.05,1],[x-.115,y-.005,Math.PI-.1,-1],[x-.115,y-.185,.1,-1]])p.shard(a,b,.082,r,gold,f)
 }
 note(275,155,['アルジェリアの通貨','「ディナール」'],['アルジェリアの通貨（DZD）','は1.11575円に相当します。'],['Algerian Dinar, the currency of Algeria','(DZD) is equivalent to 1.11575 ¥.'],.6)
 note(127,510,['1070万'],['人口の30%が','15歳から29歳です。'],['10.7 Million or 30% of the','population are 15-29 years old.'],.49)
 note(302,762,['4,700万'],['これはアルジェリアの人口です。'],['47 Million is Algeria’s population.'],.55)
 note(640,-70,['10,655キロメートル'],['これはアルジェと大阪の間','の距離です。'],['10,655 KM is the distance','between Algiers  and Osaka'],.5)
 note(1033,260,['最大の国'],['アフリカ、アラブ世界、そして地中海沿岸','地域で最大の国です。'],['The Largest Country in Africa, the Arab world,','and the Mediterranean basin.'],.66)
 note(1130,536,['2,381,741平方','キロメートル'],['世界で面積が第10位の国です。'],['At 2,381,741 km2 it’s the world’s 10th','largest country by surface area.'],.52)
 // 日本側。淡い緑の島影とアルジェからの破線。
 const [ax,ay]=at(728,183);p.circle(ax,ay,.031,'#0b1613')
 g.save();g.setLineDash([.036,.027]);g.beginPath();g.moveTo(ax,p.Y(ay));g.bezierCurveTo(ax+.28,p.Y(ay+.5),ax+.85,p.Y(ay+.52),2.5,p.Y(2.43));g.strokeStyle='#17191b';g.lineWidth=.013;g.stroke();g.restore()
 p.circle(2.5,2.43,.017,'#17191b')
 for(const v of [[[2.13,2.25],[2.17,2.31],[2.27,2.33],[2.36,2.38],[2.46,2.39],[2.5,2.47],[2.53,2.54],[2.49,2.51],[2.43,2.43],[2.34,2.41],[2.24,2.36],[2.15,2.33]],[[2.09,2.2],[2.13,2.22],[2.13,2.29],[2.09,2.3],[2.07,2.24]],[[2.2,2.27],[2.28,2.3],[2.25,2.25]]])p.poly(v,'#a9cdb9')
 p.text('日本',2.56,2.64,.105,{f:mincho,w:800,c:'#c3121d',a:'center'})
 p.text('東アジア',2.56,2.57,.05,{f:mincho,w:800,c:ink,a:'center',sx:1.1})
 p.text('JAPAN | EAST ASIA',2.56,2.525,.026,{f:latin,w:600,c:'#a83038',a:'center'})
 // 四つの白い線画：風車、神殿、鉱車、油井。
 const w='#f4f3ef',s=.011
 {const [x,y]=at(600,340);for(let i=0;i<8;i++){const a=i*tau/8;p.line([[x+.02*Math.cos(a),y+.02*Math.sin(a)],[x+.095*Math.cos(a-.1),y+.095*Math.sin(a-.1)],[x+.095*Math.cos(a+.16),y+.095*Math.sin(a+.16)]],w,s,true)}p.circle(x,y,.018,w,s);p.line([[x-.014,y-.03],[x-.034,y-.16],[x+.034,y-.16],[x+.014,y-.03]],w,s);p.line([[x-.025,y-.1],[x+.025,y-.1]],w,s)}
 {const [x,y]=at(880,270);p.line([[x-.08,y+.085],[x,y+.125],[x+.05,y+.1],[x+.04,y+.07],[x-.08,y+.07]],w,s,true);for(const i of [-.055,0,.05])p.line([[x+i-.012,y+.06],[x+i-.012,y-.08],[x+i+.012,y-.08],[x+i+.012,y+.06]],w,s);p.line([[x-.09,y-.09],[x+.08,y-.09],[x+.08,y-.118],[x-.09,y-.118]],w,s,true)}
 {const [x,y]=at(598,720);p.line([[x-.11,y+.01],[x-.075,y+.08],[x,y+.115],[x+.075,y+.08],[x+.11,y]],w,s);p.line([[x-.065,y+.01],[x+.065,y+.01],[x+.05,y-.075],[x-.05,y-.075]],w,s,true);p.line([[x-.05,y+.015],[x-.02,y+.045],[x+.02,y+.04],[x+.05,y+.015]],w,s);for(const i of [-.035,.035])p.circle(x+i,y-.09,.014,w,s);p.line([[x-.1,y-.112],[x+.11,y-.112]],w,s)}
 {const [x,y]=at(895,775);p.line([[x-.045,y-.13],[x-.02,y+.05],[x+.02,y+.05],[x+.045,y-.13]],w,s);p.line([[x-.035,y-.06],[x+.03,y],[x-.03,y],[x+.035,y-.06]],w,s);p.line([[x-.12,y+.09],[x+.1,y+.035]],w,s*1.5);p.circle(x,y+.06,.02,w,s);p.line([[x-.12,y+.1],[x-.12,y-.02]],w,s);p.line([[x+.11,y+.04],[x+.11,y-.07]],w,s);p.line([[x-.08,y-.135],[x+.08,y-.135]],w,s)}
 for(const [x,y,z,a,c]of [[.24,2.62,.12,.4,'#1b5748'],[.08,2.38,.11,2.2,'#1b5748'],[.05,2.73,.06,.3,'#b6c5d8'],[.42,2.68,.06,2,'#b6c5d8'],[.4,2.5,.06,1.2,'#b6c5d8'],[.2,2.46,.05,3,'#b6c5d8'],[.22,.4,.1,.3,'#a81a22'],[.42,.42,.09,1.6,'#a81a22'],[.04,.2,.09,2.4,'#a81a22'],[.52,.27,.09,5,'#a81a22'],[.17,.2,.1,1.1,'#a5cdb9'],[2.5,.56,.11,1.2,'#1b5748'],[2.42,.26,.1,3.4,'#1b5748']])p.shard(x,y,z,a,c)
 p.ring(1.02,.33,.11,.036,'#b2bfd2');p.ring(2.2,.32,.13,.05,'#c46a36');p.ring(2.21,.72,.045,.017,'#26282c',12);p.ring(1.78,2.7,.035,.013,'#b2bfd2')
}
function arrow(p){
 const {g}=p;g.fillStyle='#e6e2dc';g.fillRect(0,0,p.W,p.H)
 const c='#0d6c62'
 p.text('これから輝く光を是非ご体験ください',.98,1.62,.079,{w:600,c,a:'center',max:1.36})
 p.text('Experience the lights within',.98,1.53,.063,{f:latin,w:500,c:'#6c7a79',a:'center',max:.95})
 p.circle(.98,1.33,.125,c,.034);p.line([[1.02,1.395],[.945,1.33],[1.02,1.265]],c,.034)
 p.ring(.0,2.6,.17,.062,'#d58a4d');p.ring(.27,.75,.13,.046,'#b2bfd8');p.ring(1.7,.5,.1,.04,'#d58a4d')
}
function sponsor(p){
 const {g}=p;g.fillStyle=p.linear(0,2.87,0,0,[[0,'#dedbe2'],[1,'#e4e0dd']]);g.fillRect(0,0,p.W,p.H)
 const X=1.5,ink='#17171a',red='#b71d26'
 p.text('パートナー',X-.16,2.42,.115,{f:mincho,w:800,c:ink,a:'center'});p.text('&',X,2.3,.1,{f:mincho,w:800,c:ink,a:'center'})
 p.text('スポンサー',X+.17,2.18,.115,{f:mincho,w:800,c:ink,a:'center'});p.text('Our Partners & Sponsors',X,2.06,.058,{f:latin,w:500,c:ink,a:'center'})
 p.halo(X,2.24,.98,.82,.135,'#e0a21c')
 // 協賛の各段。読めた社名は文字、読めない小字は形と行の濃さだけを残す。
 const row1=1.66,row2=1.36,row3=1.03
 p.line([[.42,row1+.08],[.45,row1-.04],[.37,row1-.05],[.42,row1+.08]],'#8fb4d8',.018);p.circle(.44,row1-.07,.028,'#8fb4d8',.014)
 p.text('الخطوط الجوية الجزائرية',1.08,row1+.03,.052,{f:gothic,w:700,c:red,a:'center',max:.42});p.text('AIR ALGÉRIE',1.08,row1-.045,.07,{f:latin,w:800,c:red,a:'center',max:.42})
 p.circle(1.38,row1,.055,red,.006);p.poly([[1.345,row1-.01],[1.38,row1+.045],[1.4,row1+.02],[1.42,row1-.02],[1.375,row1-.045]],red)
 p.poly([[1.74,row1+.115],[1.92,row1],[1.74,row1-.115]],red);p.unread(1.75,row1-.005,.11,.028,'#f1d9d6',2);p.unread(1.75,row1-.035,.08,.022,'#f1d9d6',4)
 p.circle(2.27,row1+.04,.034,'#2d7a60');p.rect(2.235,row1-.08,.035,.08,'#33407f');p.poly([[2.28,row1],[2.31,row1-.02],[2.31,row1-.085],[2.28,row1-.085]],'#2d7a60');for(const j of [0,1,2])p.unread(2.34,row1+.035-j*.05,.1,.024,'#8a93a3',j+1)
 p.rect(.46,row2-.06,.09,.12,'#2b7f52');p.rect(.485,row2-.03,.04,.06,'#d9b84a')
 p.text('البنك الوطني الجزائري',.77,row2+.012,.048,{f:gothic,w:700,c:'#53565e',a:'center',max:.36});p.text('Banque Nationale d’Algérie',.77,row2-.04,.036,{f:latin,w:700,c:'#4d5058',a:'center',max:.38})
 g.save();g.translate(1.4,p.Y(row2));g.rotate(-.2);g.beginPath();g.ellipse(0,0,.055,.1,0,0,tau);g.strokeStyle='#474f92';g.lineWidth=.022;g.stroke();g.restore();p.poly([[1.38,row2-.02],[1.4,row2+.03],[1.455,row2+.045],[1.45,row2-.02],[1.42,row2-.05]],'#2f7b58')
 p.text('إتصالات الجزائر',1.58,row2-.045,.044,{f:gothic,w:700,c:'#474f92',a:'center',max:.24});p.text('ALGERIE TELECOM',1.58,row2-.078,.024,{f:latin,w:700,c:'#2f7b58',a:'center'})
 p.poly([[1.93,row2+.05],[2.02,row2+.05],[2.01,row2-.03],[1.975,row2-.065],[1.94,row2-.03]],'#4b8fc9');p.text('بنك الجزائر الخارجي',2.2,row2+.008,.036,{f:gothic,w:600,c:'#33538c',a:'center',max:.3});p.text('Banque Extérieure d’Algérie',2.2,row2-.03,.025,{f:latin,w:600,c:'#33538c',a:'center',max:.31})
 p.rect(.36,row3-.06,.11,.12,'#9a733a');p.circle(.415,row3,.038,'#24469b');p.text('القرض الشعبي الجزائري',.68,row3+.012,.048,{f:gothic,w:700,c:'#24469b',a:'center',max:.36});p.text('CREDIT POPULAIRE D’ALGERIE',.68,row3-.045,.028,{f:latin,w:800,c:'#24469b',a:'center',max:.38})
 for(let i=0;i<22;i++){const a=-.9-i*(tau-1.8)/21;p.circle(1.17+.078*Math.sin(a+Math.PI),row3+.078*Math.cos(a+Math.PI),.009,'#d9a443')}p.circle(1.17,row3,.104,'#19705a',.007);p.text('بدر',1.17,row3-.025,.07,{f:gothic,w:800,c:'#19705a',a:'center'})
 p.poly([[1.66,row3-.03],[1.73,row3+.11],[1.75,row3+.06],[1.71,row3-.03]],'#c93a35');p.poly([[1.72,row3-.03],[1.76,row3+.05],[1.8,row3-.03]],'#3d3f49');p.text('CNEP',1.73,row3-.075,.044,{f:latin,w:800,c:'#26272b',a:'center'});p.text('Banque',1.73,row3-.108,.03,{f:latin,w:700,c:'#26272b',a:'center'})
 for(const j of [0,1,2])p.unread(2.05,row3+.03-j*.04,.24,.026,'#7c6a92',j+3);p.poly([[2.34,row3+.07],[2.375,row3+.01],[2.34,row3-.055],[2.305,row3+.01]],'#e09a35');p.poly([[2.34,row3+.04],[2.355,row3+.01],[2.34,row3-.02],[2.325,row3+.01]],'#5b4a85')
 for(const [x,y,r,s,c]of [[.42,2.42,.14,.05,'#5b84b3'],[2.3,2.4,.12,.045,'#a7d0bd'],[.42,2.05,.09,.03,'#3b3d46'],[2.55,1.95,.05,.018,'#a9b4c8'],[.42,.38,.07,.024,'#86a7c6'],[1.28,.4,.08,.028,'#4d5764'],[2.42,.33,.12,.04,'#c0763f']])p.ring(x,y,r,s,c)
}
const message=[
 ['アルジェリアにあなたの光を加えてください',2.25,.215,800,2.96],['あなたの願いを私たちと共に分かち合いましょう！',2.07,.15,700,2.5]
]
// 掛かる札。u は版面の左からの位置、y は高さ、色は黄・橙・水・緑。
export const cards=[[1.2,1.79,2],[1.22,1.37,1],[1.75,1.72,1],[1.86,1.34,3],[1.63,.98,0],[2.2,1.3,3],[2.33,1.63,2],[2.34,1.05,2],[2.62,.88,2],[2.9,1.06,1],[3.08,.98,3],[3.15,1.58,1],[3.22,1.27,0],[3.34,1.46,2],[3.42,1.18,3],[3.6,1.07,2],[3.57,1.35,1],[3.72,1.53,2],[3.82,1.66,2],[3.9,1.34,1],[4.02,1.5,2],[4.13,1.67,0],[4.27,1.48,2],[4.42,1.62,1],[.72,1.18,0],[.45,1.55,2],[.62,.98,1],[2.05,.98,2]]
function wishes(p){
 const {g,W}=p
 g.fillStyle=p.linear(0,0,W,0,[[0,'#5e7a80'],[.13,'#9fabac'],[.34,'#bcbcb6'],[.5,'#d19a76'],[.62,'#d2683c'],[.72,'#cf7f54'],[.86,'#a7afad'],[1,'#7fa0a3']]);g.fillRect(0,0,W,p.H)
 p.glow(4.25,2.55,1.55,[[0,'rgba(215,36,14,.96)'],[.35,'rgba(218,60,20,.72)'],[.75,'rgba(222,126,60,.25)'],[1,'rgba(222,150,90,0)']])
 g.fillStyle=p.linear(0,1.1,0,0,[[0,'rgba(150,170,130,0)'],[.55,'rgba(128,148,96,.42)'],[1,'rgba(74,104,84,.62)']]);g.fillRect(0,0,W,p.H)
 const X=2.9
 for(const [s,y,h,w,max]of message)p.text(s,X,y,h,{f:mincho,w,c:'#141416',a:'center',max})
 p.text('Add your light to Algeria, share your wishes with us!',X,1.95,.088,{f:latin,w:500,c:'#1d1f22',a:'center',max:2.12})
 p.flower(.3,1.55,.82,'#e6e8e2',.017);p.flower(2.78,1.38,.42,'#eae6dc',.012);p.flower(4.36,1.65,.24,'#ece2d8',.009);p.flower(4.15,1.02,.34,'#ece2d8',.012);p.flower(1.55,.72,.25,'#d8dccd',.01)
 for(const [x,y,s,a]of [[.62,2.6,.13,.3],[.9,2.53,.13,1.2],[1.1,2.62,.12,2.4],[.35,2.72,.1,4],[2.4,2.55,.05,.4],[2.5,2.52,.05,1.5],[3.4,2.62,.05,2],[4.9,2.45,.1,.6],[5.35,2.52,.09,1.4],[5.8,2.3,.11,2.7],[6.1,2.05,.1,.3],[5.95,1.72,.1,1.9],[4.05,.5,.06,.4],[4.14,.44,.06,1.4],[4.2,.53,.05,2.6],[4.1,.35,.05,3.3]])p.shard(x,y,s,a,'#eee4d6')
 // 札の下に残る赤い輪郭。札の位置を示す線。
 for(const [u,y]of cards.filter((_,i)=>i%4===1))p.hex(u-.03,y+.015,.13,'#c4262c',.006)
 // 出口寄りのスタンプ案内。円の題字は torasuzu/17。
 const sx=5.05
 for(let i=0;i<8;i++){const a=i*tau/8+.2;p.shard(sx+.3*Math.cos(a),1.62+.3*Math.sin(a),.1,a-1.5,'#195a4c',i%2?1:-1)}
 g.beginPath();g.arc(sx,p.Y(1.62),.23,0,tau);g.fillStyle=p.linear(sx,1.85,sx,1.39,[[0,'#4637a3'],[.6,'#7a4fc4'],[1,'#c68be0']]);g.fill()
 p.text('スタンプ',sx,1.655,.083,{f:mincho,w:800,c:'#fff',a:'center'});p.text('ステーション',sx,1.56,.072,{f:mincho,w:800,c:'#fff',a:'center'});p.text('Stamp Station',sx,1.49,.037,{f:latin,w:600,c:'#fff',a:'center'})
}
function shukran(p){
 const {g,W}=p
 g.fillStyle=p.linear(0,2.87,W,0,[[0,'#b9bccf'],[.35,'#b7c1c3'],[.62,'#b2c3a4'],[.8,'#cfa56a'],[1,'#b9793f']]);g.fillRect(0,0,W,p.H)
 p.glow(1.2,.1,1.55,[[0,'rgba(20,92,84,.96)'],[.45,'rgba(38,116,102,.8)'],[.8,'rgba(110,160,140,.3)'],[1,'rgba(140,175,150,0)']])
 p.glow(3.3,2.3,1.3,[[0,'rgba(196,132,70,.85)'],[.6,'rgba(206,160,96,.45)'],[1,'rgba(200,170,110,0)']])
 const ink='#2b2024',x=.98
 p.text('シュクラン！',x,1.9,.165,{f:mincho,w:800,c:ink,sx:.95});p.text('（ありがとう）',x+.84,1.89,.055,{c:ink})
 p.text('私たちの光を世界に運んでいただき、',x,1.735,.103,{f:mincho,w:700,c:ink,max:1.52});p.text('心から感謝します。',x,1.61,.103,{f:mincho,w:700,c:ink})
 p.lines(['Shukran!','Thank you for carrying our light with you,','into the world.'],x,1.46,.073,.092,{f:latin,w:500,c:'#3a3338',max:1.52})
 const cream='#f1e4d6'
 for(const [u,v,s,a,f]of [[1.05,2.23,.21,.06,1],[1.46,2.2,.21,-.05,-1],[.67,1.86,.22,Math.PI-.05,-1],[.67,1.42,.2,0,-1],[1.05,1.08,.2,Math.PI,-1],[1.46,1.08,.2,Math.PI,1]])p.shard(u,v,s,a,cream,f)
 for(const [u,v,r,s]of [[1.28,2.55,.1,.045],[2.45,2.2,.09,.04],[2.95,2.38,.06,.028],[.45,.52,.2,.066],[1.27,.45,.045,.02],[2.0,.64,.05,.02],[2.6,.8,.08,.03],[3.12,.6,.15,.05],[1.9,.16,.12,.05],[3.24,1.7,.08,.03],[.32,2.6,.16,.06],[3.25,2.5,.13,.05]])p.ring(u,v,r,s,cream)
 p.text('クリックして投票',2.9,2.06,.085,{f:mincho,w:800,c:ink,a:'center'});p.text('CLICK TO  VOTE',2.9,2.015,.029,{f:latin,w:500,c:'#6e5a44',a:'center'})
}
function corner(p){
 // 竣工写真 08 の右端に写る、角を回った橙の面。三角片と太い輪郭線は写真で見える範囲の配置。
 const {g,W}=p
 g.fillStyle=p.linear(0,2.87,0,0,[[0,'#a88f7c'],[.3,'#b98654'],[.55,'#c4702c'],[.8,'#a9402a'],[1,'#7f2a22']]);g.fillRect(0,0,W,p.H);p.glow(.5,1.15,1.1,[[0,'rgba(214,122,40,.55)'],[1,'rgba(214,122,40,0)']])
 const cream='#eee4d8';for(const [u,v,s,a,f]of [[.13,1.86,.12,.1,1],[.07,1.6,.12,Math.PI+.1,-1],[.06,1.33,.13,0,-1],[.14,1.07,.13,.15,1]])p.shard(u,v,s,a,cream,f)
 p.line([[.47,1.42],[.44,1.12],[.24,.96],[.41,.64],[.42,.3],[.7,.13]],cream,.034);p.line([[.47,1.42],[.76,1.56],[1.03,1.4]],cream,.034)
}
function vote(p){
 // 投票画面の待受。2025年7月の写真の配置。
 const {g,W,H}=p;g.fillStyle=p.linear(0,H,0,0,[[0,'#d9dfe6'],[.32,'#e8b9b2'],[.55,'#e2453c'],[.8,'#d98f98'],[1,'#c9cbd8']]);g.fillRect(0,0,W,H)
 p.poly([[0,H],[0,H-.2],[.16,H-.13],[.24,H]],'#7f9fd6');p.poly([[W,H],[W,H-.26],[W-.12,H-.26],[W-.22,H-.14],[W-.22,H]],'#17695e');p.circle(.17,H-.05,.05,'#e2c25a',.006)
 for(let i=0;i<10;i++){const a=i*tau/10+.1;p.shard(W/2+.17*Math.cos(a),.41+.17*Math.sin(a),.052,a-1.57,'#17695e',i%2?1:-1)}
 p.text('世界が学べる',W/2,.455,.026,{w:500,c:'#fff',a:'center'});p.text('アルジェリア人',W/2,.415,.032,{w:700,c:'#fff',a:'center'});p.text('の価値とは？',W/2,.375,.03,{w:700,c:'#fff',a:'center'})
 p.text('クリックして投票',W/2,.335,.014,{w:500,c:'#fff',a:'center'});p.circle(W/2,.305,.012,'#fff',.0025);p.line([[W/2-.002,.31],[W/2+.004,.305],[W/2-.002,.3]],'#fff',.0025)
}
function film(p){
 const c='#10161c'
 p.text('アルジェリアで',.64,1.72,.13,{f:mincho,w:800,c,a:'center'});p.text('お会いしましょう！',.66,1.59,.127,{f:mincho,w:800,c,a:'center'});p.text('See you in Algeria!',.65,1.46,.094,{f:latin,w:500,c,a:'center',max:.86})
}
function dark(p){
 const {g,W}=p;g.fillStyle='#0b0b0d';g.fillRect(0,0,W,p.H)
 // 右壁は展示室の奥から手前へ右向きに読む。
 const X=2.8
 p.text('アルジェリアの光',X,1.72,.25,{f:mincho,w:700,c:'#e9e9ea',a:'center'});p.text('を発見しましょう',X,1.5,.19,{f:mincho,w:700,c:'#e3e3e5',a:'center'});p.text('Discover the Lights of Algeria',X,1.36,.093,{f:latin,w:500,c:'#cfcfd2',a:'center'})
 for(const [u,v,r]of [[1.35,2.5,.27],[1.2,1.75,.2],[1.3,1.05,.19],[4.45,2.45,.34],[4.55,.95,.36],[3.35,.35,.22],[5.5,1.8,.3],[6.4,2.4,.22],[6.6,1,.3]])p.hex(u,v,r,'#c9b13a',.011,.6)
 // 奥の誘導灯の題字は光で潰れて読めない。円と矢印の外形だけを置く。
}
function innovation(p){
 const {g,W}=p;g.fillStyle='#0c0d0e';g.fillRect(0,0,W,p.H)
 const X=W/2,teal='#13b3a4',gold='#e6d25c'
 p.text('イノベーション',X,1.56,.098,{f:mincho,w:700,c:'#fff',a:'center'});p.text('ギャラリー',X,1.43,.098,{f:mincho,w:700,c:'#fff',a:'center'});p.text('Innovation Gallery',X,1.31,.058,{f:latin,w:500,c:'#fff',a:'center'})
 for(const [x,y,a,f]of [[-.2,1.98,.02,1],[.2,2,.02,-1],[-.45,1.68,Math.PI,-1],[.45,1.68,Math.PI,1],[-.45,1.24,0,-1],[.45,1.24,0,1],[-.2,.9,Math.PI,-1],[.2,.9,Math.PI,1]]){p.shard(X+x,y,.17,a,teal,f);p.shard(X+x-.03,y-.012,.17,a,gold,f,.006)}
 p.ring(.13,2.45,.11,.045,'#7cc7ad');p.ring(W-.1,2.5,.07,.03,'#7cc7ad')
}
function continent(p){
 const {g,W}=p;g.fillStyle='#101112';g.fillRect(0,0,W,p.H)
 const X=1.95,teal='#1c7d72'
 const s=p.linear(X-.8,0,X+.8,0,[[0,'#d2a93f'],[.45,'#f6e59a'],[1,'#c79a34']])
 p.text('「アルジェリアは国ではなく、大陸です」',X,1.63,.115,{f:mincho,w:800,c:s,a:'center',max:1.95});p.text('“Algeria, is not a country – it’s a continent.”',X,1.53,.064,{f:latin,w:500,c:'#eeeeec',a:'center',max:1.35})
 p.line([[.15,.2],[.15,1.05],[.42,1.25],[.42,2],[.15,2.2],[.42,2.75],[.95,2.4],[1.15,2.52]],teal,.036)
 p.line([[2.05,2.6],[2.1,2.3],[2.45,2.05],[2.45,1.75],[2.62,1.55],[2.45,1.32],[2.45,.95],[2.1,.72],[2.05,.35]],teal,.018);p.line([[.35,.12],[.95,.5],[1.15,.35]],teal,.036)
 for(const [x,y,r,q]of [[1,2.05,.13,.05],[.6,1,.13,.05],[1.55,.95,.13,.05],[1.3,.5,.08,.03],[1.6,1.95,.045,.018],[2.75,1.95,.08,.03]])p.ring(x,y,r,q,'#d9e6d9')
 for(let i=0;i<18;i++)p.shard(1.75+noise(i)*1.1,i<9?.3+noise(i+40)*.7:1.8+noise(i+40)*.8,.05+.05*noise(i+9),6*noise(i+77),'#bfe4d2',i%2?1:-1)
}
function bringers(p){
 const {g,W}=p;g.fillStyle='#0b0b0c';g.fillRect(0,0,W,p.H)
 const x=.72;p.text('光をもたらす者たち',x,1.62,.07,{f:mincho,w:700,c:'#e6e6e6',a:'center',max:.6});p.text('The Bringers of Light',x,1.555,.045,{f:latin,w:500,c:'#dcdcdc',a:'center',max:.56})
 p.ring(1.62,1.3,.17,.075,'#dcc64a');p.ring(1.5,1.98,.05,.02,'#cdb94a');p.ring(1.4,.75,.045,.018,'#a9b4b4');for(const [u,v,a,q]of [[.38,2.22,.3,1],[.62,2.2,1.2,-1],[.95,2.5,.2,1],[1.2,2.45,2.4,-1]])p.shard(u,v,.13,a,'#63b39e',q)
}

// 景色の描き下ろし。いずれも写真の構図と配色だけを参照した平面の絵。
const art={
 desert(p,x,y,w,h,sky='#7fa6e0',sand='#cf6a1c'){
  const {g}=p;g.save();g.beginPath();g.rect(x,p.Y(y+h),w,h);g.clip()
  g.fillStyle=p.linear(0,y+h,0,y+h*.5,[[0,sky],[1,'#e8d9d2']]);g.fillRect(x,p.Y(y+h),w,h*.55)
  for(let i=0;i<9;i++){g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.ellipse(x+w*noise(i+3),p.Y(y+h*(.68+.28*noise(i+20))),w*(.1+.12*noise(i)),h*.025,0,0,tau);g.fill()}
  g.fillStyle=p.linear(0,y+h*.56,0,y,[[0,sand],[1,'#a84a12']]);g.fillRect(x,p.Y(y+h*.56),w,h*.56);g.restore()
 },
 dots(p,x,y,w,h,n,c,seed=0,r=.0035){for(let i=0;i<n;i++)p.circle(x+w*noise(i+seed),y+h*noise(i*1.7+seed+9)**1.5,r*(.5+noise(i+seed+50)),c)},
 track(p,x,y,w,h){
  art.desert(p,x,y,w,h,'#8c9fc6','#d9772a');art.dots(p,x,y,w,h*.52,120,'#9b4c17',4)
  p.poly([[x+w*.17,y+h*.555],[x+w*.185,y+h*.555],[x+w,y+h*.06],[x+w,y+h*.015]],'#8a6a55')
  for(let i=0;i<17;i++){const t=.3+i*.025,s=.006+.016*t*w,u=x+w*(.18+.82*t),v=y+h*(.555-.515*t);p.rect(u-s*.7,v,s*1.7,s*.95,i>13?'#2d3a33':'#5a5f63')}
 },
 coal(p,x,y,w,h){
  art.desert(p,x,y,w,h,'#c6a49a','#b5622b');art.dots(p,x,y+h*.3,w,h*.24,90,'#7a421f',12)
  p.poly([[x+w*.6,y+h*.56],[x+w*.64,y+h*.56],[x+w*.78,y+h*.12],[x+w*.15,y+h*.12],[x,y+h*.2],[x,y+h*.33]],'#4a4348')
  p.poly([[x+w*.6,y+h*.57],[x+w*.63,y+h*.57],[x+w*.7,y+h*.2],[x+w*.2,y+h*.16],[x+w*.24,y+h*.29],[x+w*.42,y+h*.44]],'#6d6870')
  art.dots(p,x+w*.27,y+h*.17,w*.36,h*.22,120,'#39343b',31,.006)
  p.line([[x+w*.61,y+h*.565],[x+w*.78,y+h*.12],[x+w*.15,y+h*.12],[x,y+h*.2]],'#8d8489',.008)
 },
 ksar(p,x,y,w,h){
  art.desert(p,x,y,w,h,'#b98f86','#8f4a26');const {g}=p;g.save();g.beginPath();g.rect(x,p.Y(y+h),w,h);g.clip()
  for(let i=0;i<14;i++){const u=x+w*i/14,q=h*(.16+.08*noise(i+2)+(i>8&&i<11?.13:0));p.rect(u,y+h*.46,w/14+.002,q,i%2?'#a8562f':'#b8653a');for(let j=0;j<3;j++)p.rect(u+w*(.012+j*.018),y+h*.5,.006,h*.05,'#4d2417')}
  for(let i=0;i<40;i++){g.fillStyle=i%3?'#2f3a22':'#46502c';g.beginPath();g.ellipse(x+w*noise(i+60),p.Y(y+h*(.17+.28*noise(i+80))),w*.03,h*.035,0,0,tau);g.fill()}
  for(let i=0;i<12;i++)p.line([[x+w*(.05+i*.08),y+h*(.18+.2*noise(i+7))],[x+w*(.1+i*.08),y+h*(.2+.2*noise(i+7))],[x+w*(.1+i*.08),y+h*(.12+.2*noise(i+7))]],'#e6d7c9',.006);g.restore()
 },
 village(p,x,y,w,h){
  art.desert(p,x,y,w,h,'#e3cfc4','#6d7b3a');const {g}=p;g.save();g.beginPath();g.rect(x,p.Y(y+h),w,h);g.clip()
  for(let i=0;i<9;i++)p.rect(x+w*i/9,y+h*.57,w/9*.92,h*(.1+.06*noise(i)),i%2?'#d3a387':'#bd8569')
  for(let i=0;i<90;i++){g.fillStyle=['#50682a','#7b8a34','#a58f35','#38512a'][i%4];g.beginPath();g.ellipse(x+w*noise(i+160),p.Y(y+h*.6*noise(i+180)),w*.035,h*.04,0,0,tau);g.fill()}
  for(let i=0;i<8;i++)p.line([[x+w*(i*.12),y+h*(.5-.03*i)],[x+w*(i*.12+.07),y+h*(.52-.03*i)],[x+w*(i*.12+.07),y+h*(.4-.03*i)]],'#f2ece2',.009);g.restore()
 },
 dam(p,x,y,w,h){
  art.desert(p,x,y,w,h,'#4b6fd2','#c8662a');p.rect(x,y,w,h*.3,'#2e2a1c');for(let i=0;i<26;i++)p.line([[x+w*i/26,y],[x+w*(.2+i/43),y+h*.29]],'#3f3a26',.003)
  p.line([[x+w*.86,y+h*.31],[x+w*.6,y+h*.24],[x+w*.3,y+h*.17],[x+w*.14,y+h*.27],[x+w*.4,y+h*.32]],'#e2bb8a',.007)
 },
 planting(p,x,y,w,h){
  p.rect(x,y,w,h,'#c9a489');art.dots(p,x,y,w,h,70,'#a27c62',22,.004)
  // 植樹をする人の動作だけを単純な形で示す。
  for(const [u,s,c]of [[.24,1,'#31503d'],[.63,.7,'#2b3348'],[.88,.55,'#3c5a78']]){const X=x+w*u;p.poly([[X-.03*s,y+h*.2],[X-.045*s,y+h*.2+.1*s],[X+.035*s,y+h*.2+.13*s],[X+.05*s,y+h*.2+.03*s]],c);p.circle(X+.045*s,y+h*.2+.15*s,.018*s,'#8a5b41')}
  p.line([[x+w*.3,y+h*.55],[x+w*.45,y+h*.16]],'#9b6b3c',.006);p.poly([[x+w*.43,y+h*.18],[x+w*.49,y+h*.15],[x+w*.45,y+h*.06]],'#d6572c');p.line([[x+w*.53,y+h*.1],[x+w*.54,y+h*.34]],'#4d6b34',.005)
 }
}
const deep='#2f6a66',pale='#a3cbbd'
function panelBase(p,light){
 const {g,W,H}=p;g.fillStyle=light?p.linear(0,H,0,0,[[0,'#b4d4c8'],[.22,'#a9cfc1'],[1,'#8fbcae']]):p.linear(0,H,0,0,[[0,'#2c5f60'],[.4,'#38766f'],[.72,'#2d655f'],[.73,'#27504f'],[1,'#1c3a3b']]);g.fillRect(0,0,W,H)
}
const bracket=(p,x,y,w,h,c)=>{p.line([[x,y-h*.14],[x,y],[x+w*.1,y]],c,.0028);p.line([[x,y-h*.7],[x,y-h+.03],[x+.03,y-h]],c,.0028);p.line([[x+w*.84,y],[x+w-.035,y],[x+w,y-.035],[x+w,y-h]],c,.0028);p.line([[x+w,y-h],[x+w*.86,y-h]],c,.0028)}
const board={
 ksarTitle(p){
  panelBase(p,false);const X=p.W/2
  p.circle(.2,.8,.42,'rgba(120,180,170,.16)',.07);p.circle(.75,.45,.3,'rgba(120,180,170,.12)',.05)
  p.text('カサル・タフィレルト',X,2.06,.072,{f:mincho,w:800,c:'#e9efe9',a:'center',max:.68});p.text('文化と持続可能性の交差点',X,1.985,.043,{c:'#dbe8e2',a:'center'});p.text('Ksar Tafilelt',X,1.935,.03,{f:latin,w:600,c:'#dbe8e2',a:'center'});p.text('The Intersection of Culture & Sustainability',X,1.898,.028,{f:latin,w:400,c:'#c5d8d1',a:'center',max:.62})
  p.lines(['持続可能なライフスタイルにするために建設','された都市。'],.1,.83,.034,.05,{c:'#edf2ee',max:.68});p.text('A city built to make sustainability a way of life.',p.W-.08,.72,.029,{f:latin,w:400,c:'#c9dad3',a:'right',max:.6})
 },
 ksarText(p){
  panelBase(p,true);const {W}=p,k='#1e2a28'
  p.circle(W/2+.06,2.13,.12,'#567f76',.017);p.line([[W/2-.08,2.2],[W/2-.05,2.24],[W/2-.1,2.27]],'#567f76',.017);p.line([[W/2+.2,2.06],[W/2+.17,2.02],[W/2+.22,1.99]],'#567f76',.017);p.line([[W/2+.06,2.04],[W/2+.06,2.13]],'#567f76',.014);for(const s of [-1,1])p.line([[W/2+.06,2.1],[W/2+.06+s*.055,2.13],[W/2+.06+s*.06,2.18],[W/2+.06+s*.012,2.155]],'#567f76',.013,true)
  p.lines(['カサル・タフィレルトは、都市でありながらクサール','（要塞化された村）としての特性を併せ持つ、','ユニークな都市空間です。最も過酷な砂漠環境において、','伝統的で持続可能な生活様式を高めるモデルとなっています。'],.06,1.76,.0272,.046,{w:500,c:k,max:W-.12})
  ;['Ksar Tafilelt is a unique urban space—both a city and a ksar','(fortified village)—elevating traditional sustainable living in','the most challenging desert conditions.'].forEach((s,i)=>p.text(s,W-.06,1.55-i*.029,.0205,{f:latin,w:400,c:'#50655f',a:'right',max:.6}))
  art.ksar(p,.07,1.03,W-.14,.41);bracket(p,.07,.98,W-.14,.24,'#567f76')
  p.lines(['持続可能な設計で、伝統的な自然換気を採用。','住民全員が責任を持って建設に協力し、有機農法を採用。','砂漠での耐久性を考慮して設計された「ムザブ」渓谷の文化を保存。','住宅費を3分の1削減。'],.1,.93,.0215,.048,{w:600,c:k,max:W-.2})
  p.lines(['Sustainably designed, it uses traditional, natural ventilation.','All residents responsibly collaborate in its construction and','by using organic farming practices.','It preserves M’Zab Valley culture, designed for desert resilience.','Reduced Housing Costs by a third.'],.27,.7,.0165,.024,{f:latin,w:600,c:'#3d504b',max:W-.33})
  const c='#6b978b';for(const s of [-1,1]){p.circle(W/2+s*.12,.3,.045,c,.014);p.line([[W/2+s*.19,.02],[W/2+s*.19,.16],[W/2+s*.12,.22],[W/2+s*.05,.16],[W/2+s*.05,.02]],c,.014);p.line([[W/2,.36],[W/2+s*.07,.4],[W/2+s*.085,.47],[W/2+s*.015,.43]],c,.014,true)}p.line([[W/2,.26],[W/2,.45]],c,.014)
 },
 village(p){
  panelBase(p,false);const {W}=p,k='#eef4f0';art.village(p,.07,1.45,W-.14,.42);bracket(p,.07,1.4,W-.14,.62,'#9cc4b9')
  p.text('カサル・タフィレルト：住民自治による環境に配慮した都市',.1,1.34,.024,{w:700,c:k,max:W-.2})
  p.lines(['アルジェリアの南部、','ユネスコ世界遺産のムザブの谷で有名なガルダイア県の街で、','市民主導の環境活動が行われています。','','2004年より、22ヘクタールの敷地に1,050戸の住宅があり、','6,000人以上の住民が暮らしています。','','市民憲章によって統治されており、','各住民が3本の木を植えなければなりません。','','その持続可能な開発の素晴らしさにより、','COP22やアラブ連盟から、','そしてワールドハビタットアワードなど','国際的な賞を受賞しています。'],.12,1.29,.0225,.0335,{w:600,c:k,max:W-.22})
  p.text('Ksar Tafilelt: From a Citizens’ Initiative to an Ecological City',W-.06,.76,.019,{f:latin,w:700,c:k,a:'right',max:.62});for(let i=0;i<9;i++)p.unread(.24,.715-i*.026,.42+.12*noise(i),.016,'#a9c9c0',i+2)
 },
 train(p){
  panelBase(p,true);const {W}=p,c='#567f76',k='#1e2a28'
  p.line([[.24,2.28],[.74,2.28]],c,.02);p.line([[.27,2.27],[.33,2.08],[.65,2.08],[.71,2.27]],c,.018);for(let i=0;i<5;i++)p.line([[.35+i*.07,2.26],[.38+i*.055,2.09]],c,.012);for(const u of [.33,.41,.57,.65])p.circle(u,2.03,.03,c,.014)
  art.coal(p,.07,1.25,W-.14,.42);bracket(p,.07,1.2,W-.14,.34,c);const y=1.15
  ;[['より強力な接続性と貿易:','遠隔地と都市の中心地を結び付け、経済統合を促進します。'],['成長と雇用:','産業を拡大し、雇用を創出し、輸送コストを削減します。'],['持続可能な開発:','貨物輸送を鉄道に移行し、排出量を削減し、国際的な投資を誘致する。']].forEach(([t,s],i)=>{p.text(t,.09,y-i*.1,.025,{w:700,c:k});p.text(s,.095,y-.036-i*.1,.0212,{c:k,max:W-.17})})
  p.lines(['Stronger Connectivity & Trade: Links remote with urban hubs,','boosting economic integration.','Growth & Jobs: Expands industries, creates jobs, and lowers','transport costs.','Sustainable Development: Shifts freight to rail, reducing','emissions and attracting global investment.'],.32,.8,.0168,.027,{f:latin,w:600,c:'#40544f',max:W-.36})
  // 右下へ抜ける軌道と枕木の線画。
  const q=(r,a)=>[.95+r*Math.cos(a),-.12+r*Math.sin(a)];for(const r of [.42,.6])p.line(Array.from({length:14},(_,i)=>q(r,1.45+i*.12)),c,.02);for(let i=0;i<9;i++){const a=1.6+i*.17;p.line([q(.35,a-.05),q(.68,a-.035),q(.68,a+.035),q(.35,a+.05)],c,.016,true)}
 },
 track(p){
  panelBase(p,false);const {W}=p
  p.text('変革の軌道に乗って',W/2,2.1,.08,{f:mincho,w:800,c:'#eef3ee',a:'center',max:.7});p.text('On the Track to Transformation',W/2,2.05,.031,{f:latin,w:500,c:'#c7dad3',a:'center'})
  art.track(p,.06,1.08,W-.12,.9);p.lines(['変革的な西部鉱業鉄道（422 km）','と東部鉱業鉄道（1,650 km）は、','地域のコミュニティをつなぎ、経済成長を促進し、','新たな発展の時代を切り開きます。'],.06,1.0,.0332,.052,{w:600,c:'#f0f5f1',max:W-.11})
  p.lines(['The transformative Western Mining Line (422 km) and','Eastern Mining Line (1,650 km) connect communities,','drive economic growth, and mark a new era of progress.'],.2,.77,.0265,.036,{f:latin,w:400,c:'#c6d8d1',max:W-.25})
 },
 defying(p){
  panelBase(p,false);const X=p.W/2;p.line([[.1,.05],[.2,.5],[.02,.75]],'rgba(130,180,172,.2)',.05);p.circle(.45,.55,.3,'rgba(130,180,172,.14)',.05)
  p.text('砂漠化への挑戦',X,2.02,.08,{f:mincho,w:800,c:'#eed9d6',a:'center'});p.text('Defying Desertification',X,1.965,.034,{f:latin,w:400,c:'#c9d8d4',a:'center'})
  p.lines(['アルジェリアは破壊に抗い、','住みやすい生息地を創出しています。'],.09,.8,.045,.055,{c:'#eceeed',max:.7});p.lines(['Algeria resists destruction','and creates livable habitats.'],p.W-.1,.7,.032,.038,{f:latin,w:400,c:'#c6d4d0',a:'right'})
 },
 fight(p){
  panelBase(p,true);const {W}=p,c='#5f8780',k='#1e2a28'
  p.line([[.02,1.98],[.2,2.07],[.34,2.05],[.42,2.0],[.3,1.985],[.45,1.99],[.6,2.1],[.56,2.13],[.44,2.05]],c,.017);p.line([[.02,1.89],[.36,1.89],[.62,2.1]],c,.017);p.line([[.16,2.1],[.3,2.18],[.42,2.12]],c,.015);p.line([[.29,2.17],[.29,2.25]],c,.014);for(const s of [-1,1])p.line([[.29,2.2],[.29+s*.09,2.24],[.29+s*.1,2.29],[.29+s*.03,2.27]],c,.014,true)
  p.lines(['アルジェリアの砂漠化阻止に向けた闘いは同国','の独立にまで遡り、それ以来、環境問題に対する','世界的な解決策に影響を与えてきた。'],.06,1.77,.0345,.048,{w:500,c:k,max:W-.1})
  ;['Algeria’s fight to stop desertification date back to','the country’s independence and have since inspired','global solutions to environmental challenges.'].forEach((s,i)=>p.text(s,W-.05,1.605-i*.027,.021,{f:latin,w:400,c:'#5b6f69',a:'right'}))
  art.dam(p,.06,1.11,W-.12,.4);bracket(p,.06,1.06,W-.13,.25,c);p.text('アルジェリアは:',.12,1.015,.026,{w:700,c:k})
  p.lines(['砂丘を安定させることで農業地域を保護','多様な植物や動物の生息地を創出','持続可能な取り組みを推進','食料、エネルギー、資材を提供することで経済的','利益を促進'],.15,.977,.027,.034,{w:500,c:k,max:W-.24})
  p.text('Algeria is:',.28,.79,.0165,{f:latin,w:700,c:k});p.lines(['Protecting agricultural areas by stabilising sand dunes','Creating habitats for diverse plant and animal life','Encouraging sustainable practices','Promoting economic gains by providing food,','energy, and materials'],.31,.763,.0165,.0215,{f:latin,w:500,c:'#40544f',max:W-.36})
  for(const [x,y,r]of [[.36,.34,.1],[.5,.46,.12],[.64,.32,.1]]){p.circle(x,y,r,c,.018);p.line([[x,y+.03],[x,.02]],c,.016);p.line([[x,y-.03],[x+.045,y+.02]],c,.014);p.line([[x,y-.06],[x-.045,y-.01]],c,.014)}p.circle(.72,.6,.042,c,.015)
 },
 screenKsar(p){
  const {g,W,H}=p;g.fillStyle=p.linear(0,H,0,0,[[0,'#a9c4ec'],[.35,'#eef1f4'],[.65,'#eee3da'],[1,'#e59a45']]);g.fillRect(0,0,W,H)
  p.text('Ksar Tafilelt',W/2,H*.8,.042,{f:latin,w:500,c:'#2b2f3c',a:'center'});p.text('カサル・タフィレルト',W/2,H*.755,.035,{w:500,c:'#2b2f3c',a:'center'})
  p.rect(0,H*.36,W,H*.31,'#6f9bdc');p.rect(0,H*.36,W,H*.06,'#8c8984');for(const [u,w,h]of [[0,.12,.12],[.1,.14,.14],[.22,.1,.13],[.3,.12,.24],[.41,.12,.15]])p.rect(u,H*.4,w,H*h*.9,u===.3?'#b06a48':'#a65f41');for(let i=0;i<9;i++)p.rect(.03+i*.056,H*.45,.018,.03,'#45231a')
  p.ring(W*.68,H*.25,.045,.016,'#fff')
 },
 screenForest(p){
  const {g,W,H}=p;g.fillStyle=p.linear(0,H,0,0,[[0,'#d8702c'],[.28,'#efb073'],[.4,'#f3e5d8'],[.6,'#b8d6ea'],[1,'#6fb0d8']]);g.fillRect(0,0,W,H)
  p.line([[.05,H-.01],[.11,H-.07],[.2,H-.05],[.26,H-.12],[.22,H-.2],[.3,H-.25]],'rgba(255,240,225,.75)',.007)
  p.text('森林再生と砂漠化防止への挑戦',W/2,H*.735,.029,{w:500,c:'#33241f',a:'center'});p.text('Reforestation & Defying Desertification',W/2,H*.7,.0195,{f:latin,w:700,c:'#33241f',a:'center'})
  art.planting(p,0,H*.35,W,H*.31);p.ring(W*.74,H*.12,.05,.017,'#e3f0f7')
 }
}
export const sizes={welcome:[2.08,2.87],map:[2.95,2.87],arrow:[2.08,2.87],sponsor:[3,2.87],wishes:[6.48,2.87],shukran:[3.4,2.87],corner:[1.5,2.87],vote:[.5,.86],film:[1.25,2.87],dark:[7.98,2.87],innovation:[1.4,2.87],continent:[3.25,2.87],bringers:[1.95,2.87],
 ksarTitle:[.84,2.24],ksarText:[.84,2.24],village:[.84,2.24],train:[.84,2.24],track:[.84,2.24],defying:[.84,2.24],fight:[.84,2.24],screenKsar:[.52,.92],screenForest:[.52,.92]}
export const drawings={welcome,map,arrow,sponsor,wishes,shukran,corner,vote,film,dark,innovation,continent,bringers,...board}
export {pen,art,noise,mincho,gothic,latin,flowerColors}
