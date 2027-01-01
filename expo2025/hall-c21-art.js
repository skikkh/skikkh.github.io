// C21 セネガル館の版面。文言は会期中の実写から書き起こした。写真と上映は構図だけを参照した独自の描画で、実写は含まない。
// 読めなかった行は字を作らず、行の位置と長さだけを細い帯で残す。
export const atlas={
  A:{
    baobab:[0,0,1040,664],overview:[1048,0,700,830],deal:[0,840,734,773],teranga:[742,840,680,773],health:[1430,840,612,773],
    welcome:[0,1622,600,262],greeting:[0,1892,440,88],vision:[1756,0,288,130],nation:[1756,138,288,104],
    stand0:[1040,1622,244,164],stand1:[1292,1622,244,164],stand2:[1544,1622,244,164],stand3:[1796,1622,244,164],
    kente:[1040,1794,256,124],tile:[1304,1794,256,124],sale:[1568,1794,200,120],wolof:[1776,1794,160,176],leaflet:[1944,1794,100,150],
    exit:[1040,1926,128,110],board:[1176,1926,380,120],newdeal:[608,1622,424,420],qr:[1756,250,140,140],scarf:[1904,250,140,140],
    cloth:[1756,398,288,200],boat:[1756,606,140,108]
  },
  B:{
    goree:[0,0,1000,727],palace:[1008,0,1040,556],drum:[0,735,1400,400],louis:[1408,735,640,328],monument:[1408,1071,640,299],
    birds:[0,1143,440,262],dunes:[448,1143,952,200],forest:[448,1351,500,202],
    film0:[0,1560,460,256],film1:[468,1560,460,256],film2:[936,1560,460,256],film3:[1404,1560,460,256],
    painting:[0,1824,333,224],tapestry:[341,1824,210,224],patchwork:[559,1824,430,224],ocean:[997,1824,420,224],moon:[956,1351,444,202]
  }
}
const green='#0a8040',yellow='#f3d92a',red='#c4212f',sans='Rubik,"Helvetica Neue",Arial,sans-serif',jp='"Noto Sans JP","Hiragino Sans",sans-serif'
function dice(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}

export function paint(name,c){
  const R=dice(name==='A'?2050:2026)
  const area=(key,fn)=>{
    const [x,y,w,h]=atlas[name][key]
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()
  }
  const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const poly=(color,pts)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
  const oval=(color,x,y,a,b=a,t=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,t,0,Math.PI*2);c.fill()}
  const stroke=(color,w,pts)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  const fade=(x,y,X,Y,stops)=>{const g=c.createLinearGradient(x,y,X,Y);stops.forEach(([t,k])=>g.addColorStop(t,k));return g}
  const text=(s,x,y,size,color='#fff',weight=600,max,align='left',font=sans)=>{
    c.font=`${weight} ${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic'
    max?c.fillText(s,x,y,max):c.fillText(s,x,y)
  }
  // 欧文の字幅の概算。段落の最も長い行が欄に収まる字の大きさを選び、行ごとに横へ潰さない。
  const wide=(s,weight=500)=>{let w=0;for(const ch of s)w+=/[\u3000-\uffef]/.test(ch)?1:/[ilj.,:;'’|!() ]/.test(ch)?.28:/[frt\-–]/.test(ch)?.34:/[mwMW]/.test(ch)?.85:/[A-ZÉÈ]/.test(ch)?.69:.55;return w*(weight>=600?1.07:1)}
  const fit=(rows,size,weight,max)=>Math.min(size,max/Math.max(...rows.map(s=>wide(s,weight))))
  const lines=(rows,x,y,size,step,color,weight,max,font)=>{if(!rows.length)return;const z=fit(rows,size,weight,max);rows.forEach((s,i)=>text(s,x,y+i*step,z,color,weight,max,'left',font))}
  // 見出しに続けて本文が始まる段落。見出しと本文は同じ大きさ、太さだけを変える。
  const para=(x,y,head,rest,rows,size,step,color,max)=>{
    const first=wide(head,700)+(rest?.3+wide(rest):0),z=Math.min(size,max/Math.max(first,...rows.map(s=>wide(s))))
    text(head,x,y,z,color,700,max);if(rest)text(rest,x+z*(wide(head,700)+.3),y,z,color,500,Math.max(10,max-z*(wide(head,700)+.3)))
    rows.forEach((s,i)=>text(s,x,y+(i+1)*step,z,color,500,max))
  }
  // 判読できない行。字形を作らず、行の有無と長さを示す。
  const unread=(x,y,w,color,h=2)=>{c.fillStyle=color/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
  const round=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)}
  const star=(color,x,y,r)=>poly(color,Array.from({length:10},(_,i)=>{const a=Math.PI*(i/5-.5),k=i%2?r*.39:r;return [x+k*Math.cos(a),y+k*Math.sin(a)]}))
  const flag=(x,y,w,h)=>{fill(green,x,y,w/3,h);fill(yellow,x+w/3,y,w/3,h);fill(red,x+w*2/3,y,w/3,h);star(green,x+w/2,y+h/2,h*.17)}
  // 国土の輪郭（面の図案と同じ向き）。
  const land=[[.02,.42],[.12,.4],[.2,.24],[.3,.08],[.5,.02],[.62,.12],[.72,.3],[.82,.44],[.86,.62],[.97,.8],[.98,.94],[.8,.97],[.6,.91],[.38,.95],[.14,.99],[.16,.86],[.4,.84],[.56,.8],[.54,.74],[.36,.76],[.17,.79],[.14,.66],[.2,.58]]
  const country=(color,x,y,w,h)=>poly(color,land.map(([a,b])=>[x+a*w,y+b*h]))
  const foliage=(x,y,rx,ry,n,tones,size=5)=>{for(let i=0;i<n;i++){const a=R()*6.283,k=Math.sqrt(R());oval(tones[i%tones.length],x+Math.cos(a)*k*rx,y+Math.sin(a)*k*ry,size*(.5+R()),size*(.4+.7*R()),R()*3)}}
  // 人物の写真は顔立ちを写さず、髪・肌・衣服の配置だけを簡潔に置く。
  const bust=(x,y,r,{skin='#5a3a2a',hair='#17120f',cloth='#1f2736',shirt='#eceef0',tie,ground='#d9d6cf',ring})=>{
    c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();fill(ground,x-r,y-r,2*r,2*r)
    c.fillStyle=cloth;c.beginPath();c.moveTo(x-r,y+r);c.quadraticCurveTo(x-.8*r,y+.38*r,x-.2*r,y+.34*r);c.lineTo(x+.2*r,y+.34*r);c.quadraticCurveTo(x+.8*r,y+.38*r,x+r,y+r);c.closePath();c.fill()
    poly(shirt,[[x-.19*r,y+.33*r],[x+.19*r,y+.33*r],[x,y+r]]);if(tie)poly(tie,[[x-.05*r,y+.46*r],[x+.05*r,y+.46*r],[x+.08*r,y+r],[x-.08*r,y+r]])
    fill(skin,x-.13*r,y+.12*r,.26*r,.27*r);oval(skin,x,y-.12*r,.29*r,.37*r)
    c.fillStyle=hair;c.beginPath();c.ellipse(x,y-.27*r,.31*r,.27*r,0,Math.PI,2*Math.PI);c.fill();c.restore()
    if(ring){c.strokeStyle=ring;c.lineWidth=r*.05;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
  }
  const code=(x,y,s,ink='#161616',paper='#fff')=>{
    // 二次元コードは位置決めの角だけを示し、読み取れる符号は作らない。
    fill(paper,x,y,s,s);c.globalAlpha=.42;fill(ink,x+s*.1,y+s*.1,s*.8,s*.8);c.globalAlpha=1
    for(const [a,b] of [[.08,.08],[.66,.08],[.08,.66]]){fill(paper,x+(a-.02)*s,y+(b-.02)*s,s*.3,s*.3);fill(ink,x+a*s,y+b*s,s*.26,s*.26);fill(paper,x+(a+.04)*s,y+(b+.04)*s,s*.18,s*.18);fill(ink,x+(a+.08)*s,y+(b+.08)*s,s*.1,s*.1)}
  }
  function baobab(x,y,s,color,leaf){
    // 太い幹から枝分かれする影絵。枝の配分は種で固定。
    const grow=(a,b,t,l,w,k)=>{const u=a+Math.cos(t)*l,v=b+Math.sin(t)*l;stroke(color,w,[[a,b],[(a+u)/2+(R()-.5)*l*.2,(b+v)/2+(R()-.5)*l*.16],[u,v]])
      if(k<=0){foliage(u,v,s*.05,s*.034,7,leaf,s*.012);return}
      const n=k>2?3:2;for(let i=0;i<n;i++)grow(u,v,t+(i-(n-1)/2)*(.62+.25*R())+(R()-.5)*.3,l*(.62+.16*R()),w*.56,k-1)}
    poly(color,[[x-.1*s,y],[x-.074*s,y-.2*s],[x-.082*s,y-.36*s],[x-.03*s,y-.44*s],[x+.05*s,y-.42*s],[x+.078*s,y-.34*s],[x+.07*s,y-.18*s],[x+.105*s,y]])
    for(const [dx,t,l] of [[-.06,-2.75,.2],[-.04,-2.15,.23],[0,-1.62,.24],[.04,-1.05,.23],[.06,-.42,.2]])grow(x+dx*s,y-.37*s,t,l*s,.05*s,3)
  }
  const sponsors=(w,y)=>{
    fill('#f7f7f4',0,y,w,24)
    ;['BNDE','LONASE','APIX','JETRO','ADEPME','Agropole','AIBD','DAKAR 2026','CDC'].forEach((s,i)=>text(s,w*(i+.5)/9,y+17,11,['#c23a2a','#2c9a4a','#2a7ab8','#333','#3d6cae','#2f8f3f','#3c7f64','#2b56a5','#345cae'][i],700,w/9-6,'center'))
  }
  const caption=(s,w,y,size=17)=>{c.lineWidth=3;text(s,w/2+1,y+1,size,'rgba(0,0,0,.65)',700,w*.92,'center',jp);text(s,w/2,y,size,'#fff',700,w*.92,'center',jp)}

  if(name==='A'){
    area('baobab',(w,h)=>{
      c.fillStyle=fade(0,0,w,h*.75,[[0,'#8e8f8d'],[.35,'#c9bda2'],[.62,'#f1dcae'],[1,'#d5dcde']]);c.fillRect(0,0,w,h)
      for(let i=0;i<34;i++){c.globalAlpha=.11;oval(i%2?'#fff':'#a5a7a6',R()*w,R()*h*.55,70+R()*150,12+R()*28)}c.globalAlpha=1
      const g=c.createRadialGradient(372,372,4,372,372,190);g.addColorStop(0,'rgba(255,250,214,1)');g.addColorStop(.12,'rgba(255,233,160,.85)');g.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=g;c.fillRect(150,150,450,440)
      poly('#8a9378',[[380,520],[560,492],[760,478],[w,462],[w,h],[380,h]]);foliage(590,476,72,30,120,['#4d5838','#64703f','#384429'],9);foliage(820,470,130,20,120,['#57653c','#74804c'],8)
      poly('#46592c',[[0,512],[300,520],[640,500],[w,486],[w,h],[0,h]])
      for(let i=0;i<620;i++){const y=505+R()*R()*160,k=(y-500)/160;oval(['#33471f','#5b7331','#738c3b','#273a18','#87994a'][i%5],R()*w,y,5+14*k*R(),3+8*k*R())}
      c.save();c.translate(205,548);c.scale(.8,1);baobab(0,0,500,'#2f2a25',['#30351f','#454b2b','#20261a']);c.restore()
    })
    area('overview',(w,h)=>{
      fill('#262424',0,0,w,h);c.globalAlpha=.13
      for(let i=0;i<9;i++){c.strokeStyle='#6f6a64';c.lineWidth=11;c.beginPath();c.moveTo(w*.35+i*40,h);c.bezierCurveTo(w*.3+i*60,h*.76,w*.95-i*20,h*.7,w,h*.5+i*30);c.stroke()}
      c.globalAlpha=1
      text('Overview of the republic of Senegal',58,72,37,'#fff',700,590)
      fill('#2fa24a',58,112,196,3);fill('#e3c22c',254,112,196,3);fill('#cf3536',450,112,198,3);star('#2fa24a',352,113,8)
      c.save();round(58,132,230,76,14);c.clip();fill('#26307a',58,132,230,76)
      poly('#c9a25c',[[170,140],[196,134],[262,138],[288,150],[288,208],[236,208],[212,186],[182,180],[168,166]]);poly('#64803f',[[184,182],[212,186],[240,208],[194,208]]);poly('#4a6a3a',[[58,164],[92,176],[118,208],[58,208]])
      for(let i=0;i<9;i++){c.strokeStyle='#e8df72';c.globalAlpha=.75;c.lineWidth=1.5;c.beginPath();c.moveTo(170,168);c.quadraticCurveTo(118+i*5,122+i*9,58+(i>5?i*28:0),136+i*9);c.stroke()}
      c.globalAlpha=1;c.restore()
      code(14,318,34)
      text('Senegal: A Strategic Gateway Between Africa, Europe, and the Americas.',60,226,9.5,'#ddd',400,228)
      for(const [x,y,k] of [[352,162,.8],[388,162,.8],[334,170,.9],[406,170,.9],[370,158,1]]){oval('#f3f3f0',x,y-12*k,8*k);round(x-10*k,y-2*k,20*k,34*k,7);c.fillStyle='#f3f3f0';c.fill()}
      text('Demographics |',334,216,9.5,'#eee',600);text('18 126 390 Residents |',334,228,9.5,'#eee',600)
      country('#f3f3f0',462,142,66,58);text('Area |',486,214,9.5,'#eee',600);text('196.722 km² |',470,226,9.5,'#eee',600)
      flag(572,146,72,50);text('National flag |',576,212,9.5,'#eee',500)
      text('Senegal, a land of history and culture, has undergone remarkable evolution through the ages.',58,268,17.5,'#fff',700,590)
      bust(130,378,66,{ground:'#e8e4d5',skin:'#514c46',hair:'#2a2724',cloth:'#c9c4b6',shirt:'#8d877c'});text('KING LAT DIOR NGONÉ LATYR',58,470,13.5,'#fff',600,150)
      bust(134,530,42,{ground:'#d6d3cd',skin:'#4b4743',cloth:'#22211f'});text('S.E LÉOPOLD SÉDAR SENGHOR',56,592,13.5,'#fff',600,156)
      bust(134,648,45,{ground:'#eceae2',cloth:'#20242e',tie:'#27324a'});poly('#d8c32f',[[166,617],[178,634],[178,662],[164,682],[160,640]]);text('S.E BASSIROU DIAKHAR FAYE',56,714,13.5,'#fff',600,156)
      const part=(y,head,rows)=>{text(head+' |',224,y,15.5,'#fff',700,310);lines(rows,224,y+15,10.8,12.6,'#e9e8e5',500,424)}
      part(322,'EMERGENCE OF PRE-COLONIAL KINGDOMS',['Senegalese territory was structured into several powerful kingdoms, such as Cayor, Djolof, and Baol. These political','entities, rich in traditions and cultures, shaped the country’s identity.'])
      part(400,'COLONIAL PERIOD AND RESISTANCE',['From the 15th century, Europeans established trading posts along the Senegalese coast, marking the beginning of','colonization. This period was characterized by resistance from figures like Lat Dior, who fought to preserve the coun-','try’s autonomy against colonial expansion.'])
      part(492,'STRUGGLE FOR INDEPENDENCE',['In the 20th century, Senegal witnessed nationalist movements aimed at gaining autonomy. Leaders like Léopold','Sédar Senghor and Mamadou Dia played a decisive role in the peaceful transition to independence, achieved in 1960.'])
      part(572,'DEVELOPMENT AND MODERNIZATION',['Since gaining independence, Senegal has embarked on a process of economic and social development. Investments','in infrastructure, education, technology, human capital, sport and culture have made the country a model of stability','in West Africa, while preserving its rich cultural heritage.'])
      const point=(s,x,y,m)=>{star('#fff',x,y-4,5);text(s,x+9,y,12,'#fff',700,m)}
      point('Geopolitical Stability',240,662,130);point('Mature Democracy',66,744,120);point('A country in progress and a land of infinite opportunities',240,690,330)
      star('#fff',420,658,5);unread(431,654,118,'#fff',6);text('Regional and International Markets',553,662,12,'#fff',700,98)
      for(const [x,y,l] of [[236,718,250],[66,770,74],[156,770,66],[238,770,110],[364,770,88],[468,770,120],[604,770,46]])unread(x,y,l,'#fff',5)
    })
    area('deal',(w,h)=>{
      c.fillStyle=fade(0,0,w,h,[[0,'#16352c'],[.5,'#1c4035'],[1,'#21473a']]);c.fillRect(0,0,w,h)
      c.globalAlpha=.2;for(let i=0;i<20;i++)poly(i%2?'#2d6349':'#0e271f',[[400+R()*330,470+R()*150],[430+R()*300,480+R()*140],[450+R()*280,520+R()*120]]);c.globalAlpha=1
      text('NewDeal',362,36,19,'#fff',700,78,'center');text('Technologique',360,50,12,'#fff',400,76,'center','"Snell Roundhand","Segoe Script",cursive');foliage(414,30,14,14,46,['#5a9b6c','#8cc09a'],2)
      text('Senegal, in full digital transformation: "Technological New Deal":',62,86,21.5,'#fff',700,604);text('Digital sovereignty and innovation serving social and economic progress.',62,111,21.5,'#fff',700,604)
      fill('#87a297',62,134,470,1.5)
      c.save();round(62,150,284,122,26);c.clip();c.fillStyle=fade(0,150,0,272,[[0,'#0d2b48'],[.55,'#4f93b4'],[1,'#e8f1f0']]);c.fillRect(62,150,284,122)
      for(const [x,y,s] of [[122,194,32],[208,208,20],[270,226,12],[318,246,7]]){poly('#2a2a2c',[[x-s,y-s*.6],[x+s*.1,y-s],[x+s,y-s*.5],[x-s*.1,y-s*.1]]);poly('#15161a',[[x-s,y-s*.6],[x-s*.1,y-s*.1],[x,y+s],[x-s*.8,y+s*.5]]);poly('#4b4438',[[x-s*.1,y-s*.1],[x+s,y-s*.5],[x+s*.9,y+s*.5],[x,y+s]]);stroke('#a98d55',1.2,[[x-s*.7,y-s*.1],[x,y+s*.45],[x+s*.75,y+s*.05]])}
      c.restore();code(14,452,28);text('Senegal, a spacefaring nation by 2050',72,302,14.5,'#fff',600,240)
      const mx=424,my=134,mw=214,mh=178;country('#e9d977',mx,my,mw,mh)
      poly('#8fc089',[[mx+20,my+72],[mx+62,my+16],[mx+108,my+6],[mx+128,my+44],[mx+96,my+90],[mx+42,my+98]]);poly('#b9d8e8',[[mx+62,my+16],[mx+108,my+6],[mx+134,my+24],[mx+116,my+36],[mx+74,my+34]]);poly('#cfe3b6',[[mx+30,my+176],[mx+36,my+154],[mx+86,my+150],[mx+128,my+146],[mx+128,my+162]])
      stroke('#b36a55',1.6,[[mx+10,my+80],[mx+66,my+92],[mx+122,my+104],[mx+176,my+84],[mx+192,my+142]]);stroke('#b36a55',1.6,[[mx+112,my+10],[mx+134,my+36],[mx+122,my+104],[mx+60,my+150]])
      for(const [x,y] of [[70,18],[132,34],[8,72],[14,88],[72,96],[44,76],[166,102],[62,146],[176,146]])fill('#c2334b',mx+x-6,my+y-6,12,12)
      oval('#6fa8dc',mx+122,my+112,8);oval('#6fa8dc',mx+18,my+158,7)
      for(const [s,x,y] of [['NORTH AGROPOLE',82,16],['CENTRAL AGROPOLE',82,96],['EAST AGROPOLE',142,96],['SOUTH AGROPOLE',72,146],['DAKAR',-12,66]])text(s,mx+x,my+y+2,6.5,'#222',600,56)
      fill('#fff',592,126,74,48);['LOGISTICS CORRIDOR','GAS/OIL PIPELINE','INDUSTRIAL PLATFORM','LOGISTICS PLATFORM'].forEach((s,i)=>{oval(['#ddd','#ccc','#c2334b','#6fa8dc'][i],599,134+i*11,3);text(s,605,137+i*11,6.5,'#333',500,58)})
      fill('#87a297',62,336,604,1.5)
      text('Tourism Hub: Welcome to Senegal, the gateway to',62,382,15,'#fff',600,262);lines(['Africa! A crossroads where ancient traditions, paradise','beaches, and unique experiences await you. Discover','a land of hospitality, culture, and adventure, a true hub','of African tourism.'],62,400,14,18,'#f4f6f4',500,262)
      // 四枚を組んだ写真枠。料理、川の船、保護区の散策、夜の競技場。
      c.save();c.beginPath();c.rect(352,352,284,200);c.clip()
      poly('#c98d35',[[352,352],[466,352],[416,452],[352,500]]);oval('#efe6d0',402,408,48,40);oval('#a74a18',402,408,42,34);foliage(402,406,36,28,40,['#e2862a','#c14f1a','#f2b13c','#6d2b10'],8)
      poly('#7ea6b5',[[472,352],[636,352],[636,452],[470,440],[422,450]]);poly('#83904a',[[472,352],[560,352],[508,412],[430,446]]);poly('#f7f7f2',[[566,420],[600,404],[606,412],[572,428]])
      poly('#d9a951',[[352,506],[418,458],[466,452],[494,552],[352,552]]);stroke('#fff',7,[[424,484],[424,514]]);oval('#4a3021',424,474,7);oval('#b77a38',450,520,18,12)
      poly('#20150f',[[472,448],[636,460],[636,552],[500,552]]);poly('#4bbf3b',[[498,478],[586,474],[594,492],[502,498]]);for(let i=0;i<90;i++)fill(['#d9a13c','#a76a28','#e9d28c'][i%3],500+R()*136,500+R()*50,3,2)
      stroke('#1c4035',4,[[470,352],[418,455],[352,506]]);stroke('#1c4035',4,[[418,455],[636,460]]);stroke('#1c4035',4,[[468,440],[496,552]]);c.restore()
      oval('#a9c8df',120,560,56);poly('#f4f5f3',[[14,582],[34,574],[150,570],[162,580],[150,592],[34,594]]);text('SENEGAL',48,588,13,'#7d3340',700,70);oval('#4a5a66',216,552,66);for(let i=0;i<110;i++){const a=R()*6.28,k=62*Math.sqrt(R());fill(['#c9b48f','#8d7a5e','#dfd2ba','#58636a'][i%4],212+Math.cos(a)*k,556+Math.sin(a)*k*.9,8,5)}
      poly('#e9ebea',[[268,604],[272,540],[300,506],[330,520],[348,566],[350,606],[318,618]]);poly('#1b1e24',[[296,516],[326,528],[342,566],[318,560]]);poly('#1b1e24',[[300,590],[336,586],[334,600],[304,606]])
      text('Integrated Logistics Hub: Senegal at the crossroads',352,584,15,'#fff',600,318);text('of the future',352,602,15,'#fff',600)
      lines(['A strategic and fish-rich maritime facade. With over 700 km of','coastline and direct access to the Atlantic Ocean, Senegal is a','natural gateway for international trade.'],352,624,13.6,17,'#f4f6f4',500,318)
      text('Smart Senegal: Connecting Citizens, Empowering',20,650,15,'#fff',600,318);text('Futures',20,668,15,'#fff',600)
      lines(['Technology connects citizens to essential services'],20,690,10.8,12,'#f0f3f0',500,250);lines(['Virtual University (distance learning): 60,000 students: Inclusive digital education.'],20,708,10.8,12,'#f0f3f0',500,318);lines(['Diamniadio Robotics and AI Laboratory|'],20,726,10.8,12,'#f0f3f0',500,200)
      lines(['Smart Cities : Diamniadio is the Senegalese city where a smart city project was','conceived. The Senegalese government’s ambition with this smart city is to','create a new urban hub: Diamniadio Lake City.'],20,744,10.4,11.6,'#f0f3f0',500,318)
      c.save();round(420,672,220,94,22);c.clip();fill('#cfe0e6',420,672,220,94);for(let i=0;i<34;i++)fill(['#9fb2b8','#e6ece9','#7e9399'][i%3],500+i*4,730-R()*44,7,60);fill('#7f9a5c',500,744,140,22);c.restore()
      poly('#eceae3',[[356,766],[360,712],[392,664],[420,690],[430,714],[476,708],[500,736],[508,766]]);oval('#5d3a28',446,704,25,32);poly('#fff',[[414,668],[448,650],[482,676],[472,704],[430,692]]);oval('#fff',452,722,9,4)
    })
    area('teranga',(w,h)=>{
      c.fillStyle=fade(0,0,w,h,[[0,'#e9d72b'],[1,'#f0df3a']]);c.fillRect(0,0,w,h);const k='#37351c'
      text('Senegal, the land of Téranga: a space for community and cultural',w/2,38,20,k,700,560,'center');text('integration',w/2,61,20,k,700,110,'center');fill('#8f8630',52,78,576,1.5)
      const item=(x,y,head,rest,rows,m)=>{oval(k,x-8,y-4,3);para(x,y,head,rest,rows,12.6,15.5,k,m)}
      item(28,112,'Téranga as a model of social solidarity','',['Hospitality and sharing: Senegalese cultural values of welcome,','generosity, and kindness.'],290)
      item(28,172,'Community and mutual aid :','Traditional solidarity systems (such as ton-',['tines, daara, or neighborhood associations) contribute to the social','fabric.'],290)
      item(28,232,'Intergenerational transmission:','The role of elders in preserving culture,',['values, and knowledge.'],290)
      item(28,286,'Museum of Black Civilizations (Dakar):','A Pan-African museum displaying',['18,000 works related to Africa’s scientific and cultural history.'],290)
      item(28,340,'Goree Island :','Listed as a World Heritage Site by UNESCO, the island',['of Gorée is an inescapable place of memory, a witness to the past','and a symbol of resilience. With its colourful alleyways and the','Maison des Esclaves, the island invites visitors to reflect deeply on','African history and heritage.'],290)
      text('Resilience to Contemporary Challenges:',352,104,13.4,k,700,250)
      item(362,128,'Adapting to climate change :','Senegalese innovations in sustainable',['agriculture, natural resource management, and coastal erosion','mitigation.'],280)
      item(362,190,'Managing health and economic crises :','Local solutions to global chal-',['lenges like COVID-19.'],290)
      item(362,238,'Empowering communities :','Local initiatives that strengthen autonomy',['and adaptability, especially in rural areas.'],290)
      item(362,286,'Culture as a vector of inspiration:','Traditional wrestling,',[],280);item(362,322,'Renewable energy:','Senegal, a leader in solar energy adoption in West Africa.',[],290);item(362,358,'Culture and heritage preservation through technology.','',[],300)
      code(12,440,28)
      // 写真の組。人物は配置と衣服の色だけに留める。
      const card=(x,y,W,H,color,fn)=>{fill('#fff',x-2,y-2,W+4,H+4);c.save();c.beginPath();c.rect(x,y,W,H);c.clip();fill(color,x,y,W,H);fn(x,y,W,H);c.restore()}
      card(150,460,104,142,'#8d8d8a',(x,y,W,H)=>{for(let i=0;i<8;i++)stroke('#6d6d6a',5,[[x+i*16,y],[x+i*16-20,y+H]]);bust(x+W*.5,y+H*.52,70,{ground:'rgba(0,0,0,0)',skin:'#4d4b48',hair:'#141414',cloth:'#cfcfcb',shirt:'#f0f0ee'});c.strokeStyle='#e9e9e6';c.lineWidth=3;c.strokeRect(x+34,y+58,17,11);c.strokeRect(x+54,y+58,17,11)})
      card(16,560,70,92,'#b9b8b4',(x,y,W,H)=>bust(x+W*.5,y+H*.5,46,{ground:'rgba(0,0,0,0)',skin:'#514e4a',hair:'#8d8b87',cloth:'#dfddd8'}))
      card(16,656,70,66,'#d271a6',(x,y,W,H)=>{fill('#7b86c4',x,y,W,H*.45);poly('#3a2430',[[x+20,y+42],[x+50,y+42],[x+44,y+50],[x+26,y+50]])})
      card(90,560,162,190,'#1d5a35',(x,y,W,H)=>{fill('#b54c93',x,y,W,46);for(let i=0;i<30;i++){const a=x+10+R()*(W-20),b=y+50+R()*(H-60);oval('#3d2618',a,b-13,6,7);poly(i%4?'#1d8a49':'#e3c62e',[[a-11,b-5],[a+11,b-5],[a+9,b+18],[a-9,b+18]]);if(i%3===0)stroke('#3d2618',4,[[a+9,b-3],[a+13,b-24]])}oval('#e7c44b',x+88,y+34,9,13)})
      card(258,430,190,220,'#1c1a22',(x,y,W,H)=>{fill('#8fb0c4',x,y,W,70);poly('#2d6fa8',[[x,y+16],[x+58,y+64],[x+24,y+132],[x,y+120]]);poly('#e6d6ab',[[x+70,y+92],[x+176,y+44],[x+190,y+84],[x+180,y+140],[x+78,y+112]]);for(let i=0;i<8;i++)stroke('#b9a474',1.2,[[x+88,y+98+i*4],[x+178,y+62+i*8]]);oval('#4b2d1e',x+54,y+126,32,26,.5);for(let i=0;i<13;i++)oval('#c48a45',x+26+Math.sin(i*.3)*12,y+86+i*7,4);stroke('#cfc9ba',4,[[x+40,y+180],[x+62,y+206]]);stroke('#cfc9ba',4,[[x+40,y+202],[x+58,y+184]])})
      card(452,516,140,176,'#93a07c',(x,y,W,H)=>{fill('#d5d7cf',x+80,y,60,80);foliage(x+44,y+38,46,34,70,['#5f7a37','#41602a','#7d9448'],8);flag(x+24,y+4,30,68);fill('#e9e7e1',x,y+82,W,26);fill('#71757a',x,y+108,W,70);stroke('#d9b83c',2,[[x,y+138],[x+W,y+150]]);for(const [a,s] of [[86,1],[38,.56]]){stroke('#1d222c',13*s,[[x+a,y+154-64*s],[x+a,y+154-24*s]]);stroke('#1d222c',7*s,[[x+a-3,y+154-26*s],[x+a-10*s,y+160]]);stroke('#1d222c',7*s,[[x+a+3,y+154-26*s],[x+a+12*s,y+160]]);oval('#4b2d1e',x+a,y+154-78*s,7*s);oval('#b5262e',x+a,y+154-84*s,8*s,4*s)}})
      card(256,654,200,110,'#cfa66c',(x,y,W,H)=>{fill('#ece6da',x,y,W,44);for(let i=0;i<40;i++)oval('#b98b52',x+R()*W,y+60+R()*44,8,2);stroke('#6a4027',17,[[x+66,y+58],[x+122,y+42]]);stroke('#6a4027',10,[[x+120,y+42],[x+168,y+30]]);stroke('#6a4027',9,[[x+72,y+58],[x+62,y+94]]);oval('#4b2d1e',x+54,y+52,11);stroke('#c98f3a',10,[[x+98,y+50],[x+118,y+44]])})
      card(460,696,128,70,'#c22a30',(x,y,W,H)=>{poly('#e6d336',[[x+58,y+34],[x+104,y+40],[x+118,y+70],[x+44,y+70]]);poly('#2b8c4a',[[x+84,y+40],[x+128,y+46],[x+128,y+70],[x+96,y+70]]);oval('#2c1a13',x+64,y+28,24,30)})
    })
    area('health',(w,h)=>{
      c.fillStyle=fade(0,0,0,h,[[0,'#7e1f21'],[.3,'#a62f2d'],[1,'#b23a33']]);c.fillRect(0,0,w,h);c.globalAlpha=.16;for(let i=0;i<40;i++)fill('#d8513f',R()*w,R()*180,20+R()*90,2+R()*5);c.globalAlpha=1
      text('Heal. Protect. Prevent.',62,50,24,'#fff',700,250);text('Senegal is committed to every life.',62,79,24,'#fff',700,392)
      const b='#fff',x=430
      text('Fighting Infectious Diseases (Cancer,',x,98,10.6,b,600,168);lines(['Malaria,     Tuberculosis,     HIV/AIDS,','COVID-19).'],x,111,10.4,12.8,b,500,168)
      text('Pasteur Institute of Dakar (IPD): An',x,150,10.8,b,700,168);lines(['African leader in epidemic response,','IPD produced low-cost COVID-19 tests','and is working on a yellow fever vac-','cine in','partnership.'].slice(0,3),x,163,10.4,12.8,b,500,168);text('cine in',x,201.4,10.4,b,500);text('partnership.',x,214.2,10.4,b,500)
      c.save();round(430,236,168,96,15);c.clip();fill('#dfe6ec',430,236,168,96);for(let j=0;j<5;j++){fill('#f7f7f5',430,250+j*13,168,8);fill('#6d70b4',430,258+j*13,168,5)}poly('#f7f7f5',[[548,240],[560,240],[560,318],[548,318]]);fill('#7b7f83',430,314,168,18);for(let i=0;i<14;i++)stroke('#eee',1.3,[[494+i*7,300],[494+i*7,322]]);foliage(452,314,18,8,24,['#4e8a3f','#c24a38','#d8b63e'],4);c.restore()
      text('The Institute for Health Research,Epi-',x,364,10.8,b,500,168);text('demiological Surveillance and Training',x,378,10.8,b,500,168);text('(IRESSEF).',x,392,10.8,b,500)
      lines(['Souleymane  Mboup,  a  key  figure  in','HIV/AIDS research in Senegal. Leading a','team of 100 scientists, the co-discoverer','of HIV-2 enjoys international','recognition.'].slice(0,3),x,428,11.4,14,b,500,168,'"Myriad Pro",Arial,sans-serif');text('of HIV-2 enjoys international',x,470,11.4,b,500,136);text('recognition.',x,484,11.4,b,500)
      const petal=(pts,fn)=>{c.save();c.beginPath();const m=(a,e)=>[(a[0]+e[0])/2,(a[1]+e[1])/2],n=pts.length;c.moveTo(...m(pts[n-1],pts[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...pts[i],...m(pts[i],pts[(i+1)%n]));c.closePath();c.save();c.clip();fn();c.restore();c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.restore()}
      petal([[70,110],[146,176],[132,300],[96,384],[14,372],[2,200]],()=>{fill('#8f2a22',0,100,150,300);for(const [a,e] of [[44,230],[92,214],[70,300]]){poly('#3f4766',[[a-24,e],[a+24,e],[a+22,e+110],[a-22,e+110]]);fill('#d7dc45',a-22,e+52,44,8);fill('#d7dc45',a-22,e+20,44,6);oval('#d2432f',a,e-16,17,15)}})
      petal([[352,96],[404,170],[408,330],[354,420],[300,392],[262,290],[286,170]],()=>{c.fillStyle=fade(0,100,0,420,[[0,'#6c8593'],[.7,'#4d6877'],[1,'#8399a3']]);c.fillRect(240,80,190,350);stroke('#f2f2ef',10,[[352,214],[346,420]]);oval('#e9e9e5',354,206,20,11);for(const [a,e] of [[352,100],[262,246],[402,318]])stroke('#f4f4f1',6,[[350,206],[a,e]])})
      petal([[124,362],[208,404],[300,360],[352,430],[300,526],[204,548],[104,522],[62,430]],()=>{fill('#dbe5c8',60,380,300,180);poly('#4b2f22',[[96,380],[196,386],[214,452],[180,548],[70,520]]);oval('#5d3a29',214,474,50,40,.4);stroke('#aeb1ad',22,[[244,470],[268,420]]);stroke('#aeb1ad',17,[[268,420],[310,408]]);fill('#8d918d',242,446,36,12)})
      bust(208,280,96,{ground:'#6b4a31',cloth:'#f3f3ef',shirt:'#fff',tie:'#8f8a63',skin:'#5a3a2a',ring:'#e4e23a'})
      const li=(a,y,head,rest,rows,m,s=12)=>{oval('#fff',a-7,y-4,2.6);para(a,y,head,rest,rows,s,s*1.24,b,m)}
      li(30,566,'Kidney Transplants in Senegal:','A renewed hope for',['renal patients/dialysis patients.'],262,10.8);li(30,602,'Blood Transfusion and Life-Saving Technologies.','',[],262,10.8);li(30,622,'Mobile blood banks and donation drives.','',[],240,10.8);li(30,642,'Mental health and psychological support.','',[],240,10.8);li(30,662,'Psychological support via mobile applications.','',[],250,10.8)
      li(30,683,'Great Green Wall (Taaru Askanwi) :','Senegal has restored',['40,000 hectares of degraded land using agroecological','techniques (e.g., half-moons to retain water).'],262,10.8)
      li(30,727,'Bokhol Solar Power Plant :','One of the first solar power',['plants in West Africa (20 MW), supplying 160,000 people.','Upcoming project: Diass hybrid solar-wind power plant','(30 MW).'],262,10.8);code(10,520,28)
      li(322,574,'Food Sovereignty :','Senegal is taking action for sustain-',['able and resilient agriculture.'],276,12.6);li(322,616,'Water Access :','The "Water Highway": a strategic project',['for 5 million people.','Clean water and irrigation to build the future.'],276,11.8);li(322,672,'Green Energy :','In Taiba Ndiaye, the largest wind farm in',['West Africa. 158 MW to power 2 million homes, car-','bon-free.'],276,11.8)
      c.save();round(322,706,268,62,12);c.clip();c.fillStyle=fade(322,706,590,768,[[0,'#a6bf45'],[1,'#5b8f2e']]);c.fillRect(322,706,268,62);for(let i=0;i<70;i++){const a=322+R()*190;stroke(i%3?'#d6cf62':'#7fae3c',2,[[a,768],[a+10+R()*26,712+R()*26]])}oval('#d8b08e',548,742,44,24,-.4);c.restore()
    })
    // 浮き文字。背景は透明にし、立体側で厚みを重ねる。
    area('welcome',(w,h)=>{text('Welcome',592,78,82,'#fff',700,310,'right');text('to',592,150,68,'#fff',700,64,'right');text('Republic of Senegal',592,236,80,'#fff',700,584,'right')})
    area('greeting',(w,h)=>text('Dal Léne ak Diam',220,62,60,'#fff',700,430,'center'))
    area('vision',(w,h)=>{text('Sénégal',14,66,66,'#fff',800,196);text('20',118,122,50,'#fff',800,62);text('5',184,122,82,'#d8392f',800,50);c.lineWidth=15;c.strokeStyle='#3aa655';c.beginPath();c.arc(250,92,24,.2,3.5);c.stroke();c.strokeStyle='#efcf2a';c.beginPath();c.arc(250,92,24,3.4,6.5);c.stroke()})
    area('nation',(w,h)=>{const k='#2b2a28';text('For a sovereign, just, prosperous nation',144,24,18,k,700,280,'center');text('rooted in strong values.',144,48,18,k,700,170,'center');text('公正で豊かな、そして揺るぎない価値観に基づいた主権国家であるために',144,72,11,k,600,274,'center',jp)})
    for(const [i,bg,title] of [[0,'#262424','セネガル共和国の概要'],[1,'#1b3b31',''],[2,'#e6d530',''],[3,'#8f2626','']])area('stand'+i,(w,h)=>{
      fill('#141414',0,0,w,h);fill(bg,7,7,w-14,h-14);fill('#242424',145,7,w-152,h-14);const ink=i===2?'#2e2c18':'#fff'
      // 板の割り付けと題は来場者の正面写真で照合。長い本文は写さず、場所だけ空ける（未確認）。
      const X=u=>7+134*u,Y=v=>7+150*v,say=(s,u,v,z,max,at='left',weight=700)=>text(s,X(u),Y(v),z,ink,weight,max,at,jp),pic=(k,u,v,p,q)=>fill(k,X(u),Y(v),134*p,150*q)
      if(i===0){
        say(title,.5,.105,10.5,79,'center',600);fill('#2fa24a',X(.03),Y(.158),41,.8);fill('#e3c22c',X(.34),Y(.158),40,.8);fill('#cf3536',X(.64),Y(.158),41,.8)
        pic('#3f6f94',.03,.178,.4,.07);pic('#2fa24a',.81,.174,.046,.077);pic('#efe05a',.856,.174,.046,.077);pic('#cf3536',.902,.174,.046,.077)
        for(const [s,u,v]of [['セネガル：アフリカ、ヨーロッパ、アメリカ大陸を結ぶ',.23,.268],['地政学的に重要な拠点。',.23,.287],['人口',.537,.268],['18,126,390人',.537,.287],['面積',.7,.268],['196,722 km²',.7,.287],['国旗',.88,.268]])say(s,u,v,2.4,46,'center',500)
        say('歴史と文化の国セネガルは、時代とともに大きく発展してきました。',.5,.34,3.6,92,'center')
        for(const [u,v,r]of [[.155,.478,12],[.16,.65,7],[.16,.775,7.4]])oval('#d8d4c8',X(u),Y(v),r)
        for(const [s,v]of [['植民地になる前の王国',.42],['植民地化と抵抗',.502],['独立を求める戦い',.638],['発展と近代化',.757]])say(s,.27,v,3.1,60)
        for(const [s,v]of [['ラット・ジョール・ンゴネ・ラティル王',.571],['初代大統領',.708],['レオポール・セダール・サンゴール',.719],['現大統領',.835],['バシル・ジョマイ・ファイ',.846]])say(s,.155,v,1.4,24,'center',500)
        for(const [s,u,v]of [['★安定した民主主義',.185,.882],['★地政学的安定',.44,.882],['★周辺地域や世界とのつながりやすさ',.755,.882],['★発展を続ける、大きな可能性を秘めた国',.5,.906],['セネガルには、様々な分野のビジネスチャンスがあります。',.5,.949]])say(s,u,v,2.3,52,'center',500)
        ;[['農業',.173],['鉱業',.243],['製造業／天然資源',.36],['先端技術',.495],['質の高いインフラ',.62],['生産拠点',.74],['観光',.823]].forEach(([s,u])=>say(s,u,.973,2.3,22,'center',500))
      }else if(i===1){
        text('NewDeal',X(.52),Y(.034),5,ink,700,30,'center');text('Technologique',X(.52),Y(.049),2.6,ink,400,22,'center')
        say('セネガルは、「テクニカル・ニューディール」というデジタル技術を活用した変革政策をすべての分野で進めています。',.5,.112,2.7,119,'center');say('この政策の目指すところは、デジタル主権を守り、技術革新を進めることによりもたらされる社会的・経済的発展です。',.5,.136,2.7,119,'center')
        pic('#7fa7b8',.035,.185,.465,.123);say('セネガルは、2050年までの宇宙旅行ができる国への発展を目指しています。',.04,.334,2,60,'left',500)
        pic('#c9c79a',.57,.18,.35,.185);for(const [s,u,v]of [['北部アグロポール',.75,.2],['中央アグロポール',.79,.288],['東部アグロポール',.86,.316],['南部アグロポール',.74,.34],['ダカール',.58,.27],['鉱山',.905,.357]])text(s,X(u),Y(v),1.5,'#2b2b2b',600,18,'center',jp)
        say('観光の中心地：',.06,.41,2.3,22);pic('#c98d35',.495,.395,.46,.19)
        pic('#6f8fa6',0,.62,.5,.14);say('総合物流の中心地：',.527,.63,2.3,24)
        say('スマート・セネガル：',.06,.82,2.3,24);pic('#a9b7a0',.547,.825,.41,.13)
      }else if(i===2){
        say('「テランガ」の国、セネガル：',.5,.066,5.4,62,'center');say('多様な文化と人々のつながり',.5,.108,5.4,68,'center');fill('#8d8640',X(.06),Y(.135),118,.3)
        say('人と人がつながる文化「テランガ」',.056,.176,3,40);say('現代の課題への対応力',.527,.176,3,28)
        for(const [s,u,v]of [['●おもてなしと分かち合いの心：',.056,.205],['●地域の絆と助け合い：',.056,.246],['●世代間で受け継がれるもの：',.056,.336],['●黒人文明博物館：',.056,.376],['●ゴレ島：',.056,.417],['●気候変動への適応：',.527,.205],['●医療、経済における危機管理：',.527,.262],['●地域社会の活性化：',.527,.303],['●伝統文化が導き出す新たな発想：',.527,.343],['●再生可能エネルギー：',.527,.417],['●セネガルの文化と遺産を、テクノロジーを活用して未来に繋いでいきます。',.527,.46]])say(s,u,v,2,58)
        for(const [k,u,v,p,q]of [['#6d6a62',.26,.52,.17,.143],['#4d5a68',.434,.5,.294,.247],['#7d8f7a',.73,.582,.15,.163],['#8f8a80',.013,.683,.123,.103],['#3f7a4c',.138,.664,.295,.246],['#c77fb0',.013,.788,.123,.103],['#c9b38c',.434,.747,.33,.202],['#5f8f4c',.765,.747,.228,.145]])pic(k,u,v,p,q)
        for(const [s,u,v]of [['コーランと十字架（異なる宗教の共存）',.434,.494],['歴史・物理・人類学者',.26,.516],['建国記念日の一コマ',.737,.578],['センベーヌ・ウスマン',.017,.666],['映画監督・作家',.017,.678],['ラック・ローズ湖',.017,.905],['サッカーセネガル代表',.136,.925],['アフリカネイションズカップ2021 優勝',.136,.937],['セネガル相撲',.433,.961],['ドゥドゥ・ニジャエ・ローズ',.772,.905],['セネガル太鼓演奏家・グリオ',.772,.917]])say(s,u,v,1.4,34,'left',500)
      }else{
        say('疾病を治せる医療体制、発症・重症化を防ぐ健康管理、感染を防ぐ環境づくり。',.5,.066,3.9,125,'center');say('セネガルは一人ひとりの命を大切にします。',.5,.104,3.9,72,'center')
        for(const [k,u,v,r,q]of [['#8a5a50',.17,.33,11,20],['#5f7f8c',.57,.33,11,20],['#5a4638',.375,.46,22,10]])oval(k,X(u),Y(v),r,q);oval('#e3c22c',X(.38),Y(.315),19.6,18.4);oval('#c9b9a3',X(.38),Y(.315),18.8,17.6)
        pic('#6f8fb8',.735,.28,.22,.11)
        for(const [s,u,v]of [['●セネガルにおける腎移植：',.06,.597],['●輸血と救命技術',.06,.655],['●移動式血液バンクと献血運動',.06,.692],['●精神衛生と心理サポート',.06,.73],['●モバイルアプリによる心理サポート',.06,.767],['●「グレート・グリーン・ウォール」計画（「タール・アスカン',.06,.803],['　ウィ」計画）：',.06,.825],['●ボクル太陽光発電所：',.06,.907],['●食料主権：',.523,.597],['●きれいな水を身近に：',.523,.655],['●グリーンエネルギー：',.523,.714]])say(s,u,v,2.2,58)
        pic('#9a9a48',.515,.824,.45,.163)
      }
      text('スマートフォン等をお持ちのお客様へ',191,20,5,'#fff',600,84,'center',jp);text('For customers with smartphones',191,27,5,'#fff',500,76,'center')
      for(const y of [32,92]){fill('#fff',148,y,86,42);code(151,y+2,38)}
      round(196,44,32,18,4);c.fillStyle='#171717';c.fill();text('A',201,57,12,'#fff',700);text('文',214,57,10,'#fff',700,12,'left',jp);c.strokeStyle='#171717';c.lineWidth=3;c.beginPath();c.arc(212,113,11,Math.PI,2*Math.PI);c.stroke();fill('#171717',198,112,6,12);fill('#171717',220,112,6,12)
      lines(['日本語での説明は QR コードを','読み取ってご利用下さい'],162,81,4.6,5.4,'#fff',600,60,jp);lines(['オーディオガイドは QR コードを','読み取ってご利用下さい'],162,141,4.6,5.4,'#fff',600,60,jp)
    })
    area('kente',(w,h)=>{fill('#1c1512',0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){const x=i*16,y=j*15.5,k=(i>>1)+j;fill(['#d8541f','#e6b832','#2b8a57','#2a62a8','#efe9da','#8c2a26'][k%6],x+1,y+1,14,6);if(k%2)poly(['#f0d24a','#e36a2c','#f4efe2'][k%3],[[x,y+14],[x+8,y+7],[x+16,y+14]]);else for(let q=0;q<4;q++)fill(q%2?'#e6b832':'#23406f',x+q*4,y+8,4,6)}})
    area('tile',(w,h)=>{fill('#c9cdd0',0,0,w,h);for(let j=-1;j<4;j++)for(let i=-1;i<8;i++){const x=i*36+(j%2?18:0)+18,y=j*36+18;for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4;oval(['#e8641f','#f0cd2b'][(i+j+8)%2],x+12*Math.cos(a),y+12*Math.sin(a),12,5.5,a)}oval('#1f5f37',x+18,y,8,3);oval('#1f5f37',x,y+18,3,8);oval('#39a05a',x,y,4)}})
    area('sale',(w,h)=>{fill('#f1c7a6',0,0,w,h);poly('#3d9a4b',[[0,0],[78,0],[0,34]]);poly('#d1452f',[[w,h],[w,h-26],[70,h]]);text('販売中',w/2,78,48,'#8e2f2a',500,150,'center',jp)})
    area('wolof',(w,h)=>{fill('#f6f6f2',0,0,w,h);text('【ウォロフ語】',80,34,17,'#4a9a3f',800,120,'center',jp);text('サラマレクン',80,58,11,'#222',500,80,'center',jp);text('Salaamaalekum',80,82,20,'#222',600,140,'center');text('（こんにちは）',80,100,12,'#222',500,90,'center',jp);text('ジェレジェフ',80,126,11,'#222',500,80,'center',jp);text('Jerejef',58,152,20,'#222',600,72,'center');text('(ありがとう)',122,150,11,'#222',500,62,'center',jp)})
    area('leaflet',(w,h)=>{fill('#f4f8fa',0,0,w,h);poly('#2f8fc4',[[0,0],[w,0],[w,48],[0,70]]);fill('#e9eef0',50,74,44,66);for(let i=0;i<7;i++)unread(6,82+i*9,38,'#345',2.4)/* 読めない行。文字に見せかけないため描かない（未確認） */})
    area('exit',(w,h)=>{fill('#e9f5ee',0,0,w,h);fill('#0a9a5c',10,8,w-20,h-16);fill('#f4fbf6',62,20,44,70);oval('#0a9a5c',74,34,7);stroke('#0a9a5c',9,[[72,46],[66,62]]);stroke('#0a9a5c',7,[[66,62],[78,72],[76,86]]);stroke('#0a9a5c',7,[[66,62],[54,74],[40,74]]);stroke('#0a9a5c',6,[[72,46],[88,52]]);stroke('#f4fbf6',5,[[22,54],[44,54]])})
    area('board',(w,h)=>{c.fillStyle=fade(0,0,w,h,[[0,'#dfe6ea'],[1,'#c4ced6']]);c.fillRect(0,0,w,h);c.globalAlpha=.55;for(let i=0;i<46;i++){const x=8+R()*(w-30),y=8+R()*(h-16);stroke(['#c94a62','#4a9a84','#4b6ea8','#a89c3c'][i%4],1.3,Array.from({length:5},(_,j)=>[x+j*4,y+(R()-.5)*8]))}c.globalAlpha=1})
    area('newdeal',(w,h)=>{
      fill('#4b4e53',0,0,w,h);text('New',168,36,30,'#6fb6e6',700,62,'left');text('Deal',228,36,30,'#e9eef2',700,66)
      text('Senegal is paving the way for digital transformation by 2050,',w/2,76,14,'#e4e6e8',500,366,'center');text('through the Technological New Deal.',w/2,94,14,'#e4e6e8',500,226,'center');text('セネガルは、「テクノロジカル・ニューディール」を通じて',w/2,114,11,'#d6d9dc',500,300,'center',jp);unread(76,121,272,'#d6d9dc',4)
      c.save();c.beginPath();land.forEach(([a,b],i)=>i?c.lineTo(40+a*330,140+b*260):c.moveTo(40+a*330,140+b*260));c.closePath();c.clip();fill('#f0dcae',30,130,360,290);oval('#f0a03a',210,226,62);poly('#d9a45a',[[30,290],[390,270],[390,420],[30,420]]);baobab(112,316,150,'#4b2d1e',['#6a4a2a','#8a6a34'])
      for(let i=0;i<4;i++){const x=226+i*40;poly(['#b8412c','#2f7a8a','#d8a52e','#7a3a6a'][i],[[x-16,300],[x+16,300],[x+20,360],[x-20,360]]);oval('#3a241a',x,284,11,13);poly('#a9622e',[[x-10,330],[x+10,330],[x+6,362],[x-6,362]])}
      poly('#3b8fb0',[[30,356],[230,372],[230,420],[30,420]]);c.restore()
      c.save();c.translate(330,382);for(let i=0;i<12;i++){const a=Math.PI*(1.06+i*.073);poly(i%2?'#f4f1ea':'#e4ded2',[[0,24],[96*Math.cos(a),24+96*Math.sin(a)],[96*Math.cos(a+.229),24+96*Math.sin(a+.229)]])}oval('#c8283a',0,-30,22);c.restore()
    })
    area('qr',(w,h)=>{fill('#9ba6b0',0,0,w,h);c.strokeStyle='#26292e';c.lineWidth=4;c.strokeRect(14,14,w-28,h-28);code(38,38,64)})
    area('scarf',(w,h)=>{for(let i=0;i<14;i++)fill(['#d9b23a','#8d2432','#f0e3c4','#2c2620'][i%4],0,i*10,w,10)})
    area('cloth',(w,h)=>{const p=['#c52f4b','#2a6f9e','#e0a02d','#2f8a62','#51306b','#e8dcc2','#c55a26','#1d2d4d'];for(let k=0;k<8;k++){fill(p[k],k*36,0,36,h);for(let i=0;i<26;i++){const x=k*36+18+(i%2?8:-8),y=i*8+4;if(k%3===0)oval(p[(k+2+i%3)%8],x,y,6,4,i);else if(k%3===1)poly(p[(k+5)%8],[[x-7,y],[x,y-4],[x+7,y],[x,y+4]]);else fill(p[(k+3+i%2)%8],k*36+2,y,32,3)}}})
    area('boat',(w,h)=>{for(let i=0;i<9;i++)fill(i%2?'#7b5a9a':'#6b4a8a',i*16,0,16,h);poly('#e8c63a',[[14,52],[34,68],[104,66],[128,46],[112,82],[36,84]]);stroke('#3a2a1a',2,[[34,68],[104,66]]);stroke('#2f7a4a',3,[[60,66],[72,30]]);poly('#e9e2d0',[[73,32],[96,56],[70,60]])})
  }else{
    const island=(w,h)=>{
      c.fillStyle=fade(0,0,0,h,[[0,'#6aa9d8'],[.1,'#2a78c0'],[.45,'#14639c'],[1,'#0d3f63']]);c.fillRect(0,0,w,h)
      c.globalAlpha=.3;for(let i=0;i<560;i++){const y=h*.1+R()*h*.9;stroke(i%3?'#0b3b63':'#4f9ac4',1+R()*2,[[R()*w,y],[R()*w*.02+w*R(),y]].map((p,j,a)=>j?[a[0][0]+10+26*y/h,y+R()*3]:p))}c.globalAlpha=1
      const shore=[[.1,.66],[.13,.56],[.24,.5],[.3,.44],[.27,.38],[.21,.32],[.23,.26],[.34,.19],[.47,.15],[.62,.17],[.76,.23],[.9,.3],[.95,.38],[.88,.46],[.74,.52],[.6,.6],[.48,.7],[.36,.76],[.2,.77],[.12,.73]].map(([x,y])=>[x*w,y*h])
      c.strokeStyle='#cfe8f0';c.lineJoin='round';c.lineWidth=h*.028;c.beginPath();shore.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();poly('#4b3a2b',shore);poly('#74603f',shore.map(([x,y])=>[x*.96+w*.022,y*.96+h*.012]))
      poly('#1c86a0',[[.26,.42],[.4,.36],[.5,.38],[.44,.44],[.52,.48],[.4,.52],[.3,.5]].map(([x,y])=>[x*w,y*h])) // 船着きの入江
      foliage(w*.46,h*.22,w*.16,h*.05,170,['#4f6135','#6c7a3f','#3a4a28','#8a7a4a'],h*.009)
      for(let i=0;i<270;i++){const t=R(),u=.44+.47*t+(R()-.5)*.09,v=.52-.21*t+(R()-.5)*.17*(1-.5*t);if(u<.45&&v<.5)continue;const s=h*(.018+.02*(v-.2)),x=u*w,y=v*h;poly(['#d98a4e','#c96a3a','#e0a95e','#b9553a','#d9c08a'][i%5],[[x-s,y-s*.4],[x,y-s],[x+s,y-s*.45],[x,y+s*.1]]);poly(['#b76f45','#e0b06a','#c98f7a','#8f5c3a'][i%4],[[x-s,y-s*.4],[x,y+s*.1],[x,y+s*.8],[x-s,y+s*.3]]);poly('#7a4a33',[[x,y+s*.1],[x+s,y-s*.45],[x+s,y+s*.25],[x,y+s*.8]])}
      foliage(w*.68,h*.42,w*.2,h*.1,110,['#3f5a2c','#5a7438'],h*.008)
      // 手前の円形の要塞。外壁、屋上、内庭を重ねる。
      oval('#8f6a40',w*.3,h*.665,w*.125,h*.07);oval('#c99a5c',w*.3,h*.625,w*.125,h*.066);oval('#6d4e31',w*.3,h*.622,w*.07,h*.036);oval('#a57f4e',w*.3,h*.636,w*.06,h*.027);for(let i=0;i<17;i++)fill('#3d2a1b',w*(.19+i*.0137),h*(.672+.03*Math.sin(Math.PI*i/16)),w*.004,h*.014)
      for(const [a,b] of [[[.19,.36],[.33,.4]],[[.24,.47],[.39,.44]]])stroke('#4a3a2c',h*.008,[[a[0]*w,a[1]*h],[b[0]*w,b[1]*h]])
      c.globalAlpha=.75;for(let i=0;i<150;i++){const k=i/150,p=shore[Math.floor(k*shore.length)],q=shore[(Math.floor(k*shore.length)+1)%shore.length],t=R();oval('#eef7f8',p[0]+(q[0]-p[0])*t+(R()-.5)*h*.03,p[1]+(q[1]-p[1])*t+(p[1]>h*.5?1:-.5)*h*.018*R(),h*.012*R()+2,h*.005)}c.globalAlpha=1
    }
    area('goree',(w,h)=>{island(w,h);text('Gorée island',w*.03,h*.965,24,'rgba(255,255,255,0)',700)})
    area('palace',(w,h)=>{
      c.fillStyle=fade(0,0,0,h,[[0,'#1f86d0'],[.55,'#6dbbe8'],[1,'#c3e2ee']]);c.fillRect(0,0,w,h);c.globalAlpha=.35;for(let i=0;i<50;i++)oval('#fff',R()*w,90+R()*230,30+R()*80,6+R()*13);c.globalAlpha=1
      foliage(110,120,120,120,420,['#27431c','#3f6326','#1b3114','#567a30'],11);for(const y of [60,150])stroke('#2f2618',5,[[0,y],[190,y+40]])
      // 白い官邸。正面玄関を左、右へ延びる翼を奥行のある線で描く。
      poly('#e9eae6',[[300,330],[452,300],[500,322],[500,510],[300,520]]);poly('#f7f6f0',[[452,300],[760,196],[900,170],[900,520],[500,520],[500,322]])
      poly('#fbfaf4',[[330,268],[440,226],[536,262],[536,300],[330,312]]);poly('#d9d8cf',[[330,310],[536,298],[536,308],[330,322]]);for(let i=0;i<5;i++)poly(i%2?'#cfd3d2':'#fdfcf7',[[342+i*42,322],[366+i*42,320],[366+i*42,520],[342+i*42,520]])
      for(let j=0;j<3;j++)for(let i=0;i<7;i++){const x=560+i*48,t=(x-560)/340,y=300+j*72-t*88*(1-j*.36);poly('#d8d6cb',[[x-4,y-5],[x+28,y-13],[x+28,y+44],[x-4,y+48]]);poly(j===2?'#4a4030':'#57a8b8',[[x,y],[x+22,y-7],[x+22,y+38],[x,y+42]])}
      poly('#e4e2d8',[[500,312],[760,188],[900,160],[900,176],[760,206],[500,330]]);poly('#e4762b',[[884,240],[900,236],[900,420],[884,424]])
      stroke('#dfe5e8',5,[[448,232],[454,20]]);poly(green,[[454,28],[420,42],[418,74],[454,60]]);poly(yellow,[[420,42],[396,38],[394,72],[418,74]]);poly(red,[[396,38],[370,48],[370,80],[394,72]]);stroke('#c9d3d8',3,[[338,300],[336,130]])
      poly('#4d6e2f',[[0,440],[180,474],[420,512],[700,512],[w,480],[w,h],[0,h]]);foliage(120,500,170,44,260,['#2f4a1c','#567a2e','#7d9a44'],10);foliage(660,506,90,26,120,['#4b6d2a','#8fa648','#33501f'],9);oval('#f3efe0',560,486,15);stroke('#3a3a36',4,[[560,500],[560,530]])
      // 右端の人物。個人の顔立ちは再現せず、紺の背広と白い襟の配置に留める。
      bust(950,330,215,{ground:'rgba(0,0,0,0)',skin:'#4a2f22',hair:'#120e0c',cloth:'#1a2234',shirt:'#f4f5f6',tie:'#26406e'})
      text('Sénégal',24,h-36,38,'#fff',800,122);text('20',112,h-14,24,'#fff',800);oval('#d8392f',152,h-22,8);oval('#efcf2a',168,h-22,8)
      text('セネガル共和国大統領',w-14,h-50,11,'#fff',700,120,'right',jp);text('バシル・ジョマイ・ファイ閣下',w-14,h-36,11,'#fff',700,150,'right',jp);text('His Excellency',w-14,h-22,9,'#eee',500,70,'right');unread(w-150,h-15,136,'#fff',4)
    })
    area('drum',(w,h)=>{
      c.fillStyle=fade(0,0,w,0,[[0,'#2b9ad6'],[.5,'#1f7fc6'],[1,'#1b68b8']]);c.fillRect(0,0,w,h);const pale='#a9e0e8'
      c.globalAlpha=.12;for(let i=0;i<16;i++){c.strokeStyle='#bfe8ff';c.lineWidth=3;c.beginPath();c.arc(700,190,30+i*24,0,6.283);c.stroke()}c.globalAlpha=1
      text('DAKAR',46,128,72,'#fff',800,168);text('2026',46,196,72,'#fff',800,168)
      round(50,218,74,92,5);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();for(let i=0;i<5;i++){c.strokeStyle='#fff';c.lineWidth=2.2;c.beginPath();c.arc(68+(i%3)*19-(i>2?-9.5:0),250+(i>2?9:0),8,0,6.283);c.stroke()}
      round(130,218,82,92,5);c.fillStyle='#fff';c.fill();poly('#fff',[[146,308],[166,308],[152,326]]);['YOUTH','OLYMPIC','GAMES'].forEach((s,i)=>text(s,171,246+i*24,19,'#1f7fc6',800,70,'center'))
      // 刷毛跡の形に切り抜いた三景。
      const brush=(x,y,W,H,color,fn)=>{c.save();c.beginPath();c.moveTo(x+W*.1,y+H*.2);for(let i=0;i<=16;i++)c.lineTo(x+W*(.06+.88*i/16),y+H*(i%2?.02:.13)*(1+.4*R()));for(let i=0;i<=10;i++)c.lineTo(x+W*(i%2?1:.92),y+H*(.12+.76*i/10));for(let i=0;i<=16;i++)c.lineTo(x+W*(.94-.88*i/16),y+H*(i%2?.99:.9));for(let i=0;i<=10;i++)c.lineTo(x+W*(i%2?0:.07),y+H*(.88-.72*i/10));c.closePath();c.clip();fill(color,x,y,W,H);fn(x,y,W,H);c.restore()}
      const person=(x,y,s,shirt,pose)=>{stroke('#3b2418',9*s,[[x,y],[x+pose[0]*s,y+pose[1]*s]]);stroke('#3b2418',9*s,[[x,y],[x+pose[2]*s,y+pose[3]*s]]);stroke(shirt,20*s,[[x,y],[x+pose[4]*s,y-46*s]]);const a=x+pose[4]*s,b=y-46*s;stroke('#3b2418',7*s,[[a,b],[a+pose[5]*s,b+pose[6]*s]]);stroke('#3b2418',7*s,[[a,b],[a+pose[7]*s,b+pose[8]*s]]);oval('#2c1a12',a+2*s,b-19*s,10*s,12*s)}
      brush(236,20,214,290,'#4b4d55',(x,y,W,H)=>{for(let i=0;i<120;i++){oval(['#6b5a50','#8f8a86','#2f2f36','#a3553c','#d0cbc2'][i%5],x+R()*W,y+60+R()*150,8,10)}fill('#b9654a',x,y+232,W,54);person(x+66,y+206,1.3,'#e8e9ec',[-26,44,22,44,10,40,22,44,-6]);person(x+148,y+206,1.3,'#2f5fa8',[-20,44,28,42,-8,-44,10,-38,30])})
      brush(448,14,226,300,'#a9d3ea',(x,y,W,H)=>{foliage(x+70,y+200,90,80,260,['#4f8a2e','#7fae3c','#b5c84a','#33641f'],12);person(x+136,y+190,1.6,'#4b2d1e',[-10,46,34,34,-6,-42,-26,34,-38]);stroke('#39435a',22,[[x+136,y+186],[x+146,y+214]]);poly('#22242a',[[x+110,y+262],[x+190,y+246],[x+192,y+254],[x+112,y+270]])})
      brush(676,20,206,300,'#c8452c',(x,y,W,H)=>{c.globalAlpha=.4;for(let i=0;i<30;i++)oval(i%2?'#e98a4a':'#7a1f1c',x+R()*W,y+R()*H,40,9);c.globalAlpha=1;text('DAKAR',x+66,y+66,26,'#f3d9b0',800,66);text('2026',x+66,y+90,26,'#f3d9b0',800,66);person(x+60,y+240,1.3,'#7a2430',[-8,46,8,46,0,-20,30,18,30]);person(x+112,y+232,1.5,'#16181d',[-10,46,10,46,0,-24,34,22,34]);person(x+166,y+240,1.3,'#efe9e0',[-8,46,8,46,0,-20,30,18,30])})
      ;[['SPORTS','COMPETITIONS',339],['SPORTS','INITIATIVES',561],['CULTURAL','ACTIVITIES',778]].forEach(([a,b,x])=>{text(a,x,348,19,'#fff',700,120,'center');text(b,x,370,19,'#fff',700,140,'center')})
      text('IN 2026, DAKAR, SENEGAL WILL HOST',1140,48,28,pale,700,430,'center');text('THE YOUTH OLYMPIC GAMES',1140,80,28,pale,700,320,'center')
      ;['L’AFRIQUE','ACCUEILLE,','DAKAR','CÉLÈBRE.'].forEach((s,i)=>text(s,924,134+i*37,35,'#fff',800,142));fill('#bfe8ff',1076,104,2.5,150)
      ;['AFRICA','WELCOMES,','DAKAR','CELEBRATES.'].forEach((s,i)=>text(s,1092,134+i*37,35,'#fff',800,142));fill('#bfe8ff',1244,104,2.5,150)
      ;['アフリカは','歓迎し、','ダカールは','祝福する。'].forEach((s,i)=>text(s,1258,130+i*37,24,'#fff',700,112,'left',jp))
      text('www.dakar2026.org',1104,302,23,pale,600,206,'center');for(let i=0;i<5;i++){oval(pale,1028+i*38,328,15);text(['f','◎','X','▶','♪'][i],1028+i*38,334,17,'#1b68b8',800,19,'center')}text('@jojdakar2026',1104,370,20,pale,600,154,'center');code(1236,282,92)
    })
    area('louis',(w,h)=>{
      c.fillStyle=fade(0,0,w,h,[[0,'#3a3b42'],[1,'#4c4a47']]);c.fillRect(0,0,w,h);c.globalAlpha=.2;for(let i=0;i<260;i++)stroke('#6a6a6d',1,[[R()*w,R()*h],[R()*w,R()*h]].map((p,j,a)=>j?[a[0][0]+16,a[0][1]+2]:p));c.globalAlpha=1
      // 碁盤目に並ぶ赤瓦の街区。左上から右下へ岸線が下る。
      const edge=x=>18+x*.49
      poly('#8a7a58',[[0,14],[60,40],[w,h-2],[w,h],[0,h]])
      for(let j=0;j<11;j++)for(let i=0;i<14;i++){const x=i*54-j*24+(j%3===2?9:0),y=30+i*25+j*32;if(y<edge(x)+20||y>h+40||x>w+30)continue;const a=20+R()*9,b=13+R()*6;poly(['#e79a4f','#d97f3a','#f0bd72','#cf7038','#e8d2a4'][Math.floor(R()*5)],[[x,y-b],[x+a*1.3,y-b*.2],[x+a*.25,y+b*.8],[x-a,y]]);poly('#f3e0b4',[[x-a,y],[x+a*.25,y+b*.8],[x+a*.25,y+b*1.9],[x-a,y+b*1.1]]);poly('#b98a52',[[x+a*.25,y+b*.8],[x+a*1.3,y-b*.2],[x+a*1.3,y+b*.9],[x+a*.25,y+b*1.9]])}
      for(let i=0;i<70;i++){const x=R()*w;foliage(x,edge(x)+8+(i%3?R()*22:R()*150),10,8,7,['#3f5a2c','#58743a','#2c4120'],8)}
      // 鉄橋。二本の弦材と束。
      const A=[372,214],B=[w,28];stroke('#cfd2d2',9,[A,[500,134],B]);for(let k=0;k<7;k++){const t=k/7,p=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-Math.sin(Math.PI*u)*0];const a=p(t),b=p(t+1/7),m=p(t+1/14);c.strokeStyle='#e4e6e5';c.lineWidth=3;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(m[0]-6,m[1]-34,...b);c.stroke();for(let q=1;q<6;q++){const n=p(t+q/42);stroke('#c3c7c7',1.4,[n,[n[0]-2,n[1]-17*Math.sin(Math.PI*q/6)]])}}
      text('Saint-Louis island, the first capital of Senegal',w-10,16,11.5,'#e9e9e6',600,250,'right');text('Classified as a UNESCO World Heritage Site',w-10,29,11.5,'#e9e9e6',600,228,'right')
    })
    area('monument',(w,h)=>{
      c.fillStyle=fade(0,0,w,h,[[0,'#3f93cc'],[.45,'#cfe4ee'],[.7,'#f2c9b0'],[1,'#e9b98c']]);c.fillRect(0,0,w,h);c.globalAlpha=.5;for(let i=0;i<60;i++)oval(i%3?'#fff':'#f3c6ae',R()*w,R()*h*.7,30+R()*70,8+R()*14);c.globalAlpha=1
      poly('#a87b36',[[0,h*.78],[w*.3,h*.7],[w*.62,h*.6],[w*.78,h*.72],[w,h*.82],[w,h],[0,h]]);foliage(w*.5,h*.88,w*.52,h*.13,300,['#b98a34','#8a6a28','#d9a94a','#6a5a28'],10)
      // 丘の上の三人の群像。片腕を前へ伸ばす向き。
      const k='#4b3f38';poly(k,[[w*.52,h*.64],[w*.56,h*.38],[w*.6,h*.2],[w*.66,h*.18],[w*.7,h*.34],[w*.75,h*.62]]);stroke(k,13,[[w*.62,h*.25],[w*.5,h*.14]]);stroke(k,11,[[w*.67,h*.24],[w*.79,h*.12]]);oval(k,w*.63,h*.14,13,16);stroke(k,10,[[w*.57,h*.42],[w*.47,h*.52]]);oval(k,w*.52,h*.12,8,9);stroke(k,8,[[w*.58,h*.3],[w*.5,h*.38]]);oval(k,w*.485,h*.34,9,11)
    })
    area('birds',(w,h)=>{
      c.fillStyle=fade(0,0,0,h,[[0,'#dfe0dc'],[.6,'#ece7da'],[1,'#cfd6cf']]);c.fillRect(0,0,w,h);foliage(w*.6,h*.6,w*.5,h*.05,160,['#5d6440','#7a7f55'],7);poly('#c3c636',[[0,h*.74],[w,h*.62],[w,h*.72],[w*.3,h],[0,h]]);poly('#a9bdc4',[[w*.34,h],[w,h*.72],[w,h]])
      for(let i=0;i<19;i++){const x=20+R()*w*.8,y=26+R()*h*.6,s=.6+R()*.8;c.strokeStyle='#6e665c';c.lineWidth=5*s;c.beginPath();c.moveTo(x-26*s,y-14*s);c.quadraticCurveTo(x-8*s,y-10*s,x,y);c.quadraticCurveTo(x+10*s,y-14*s,x+26*s,y-10*s);c.stroke();oval('#efe9dc',x+3*s,y+2*s,13*s,4*s,-.1);stroke('#d9a85a',2*s,[[x+15*s,y],[x+25*s,y+2*s]])}
    })
    area('dunes',(w,h)=>{
      c.fillStyle=fade(0,0,0,h,[[0,'#d9893f'],[.4,'#e2994c'],[1,'#e8ae64']]);c.fillRect(0,0,w,h);c.globalAlpha=.25;for(let i=0;i<60;i++)stroke(i%2?'#c2732f':'#f2c07c',3,[[R()*w,R()*h],[0,0]].map((p,j,a)=>j?[a[0][0]+60+R()*80,a[0][1]+4]:p));c.globalAlpha=1
      for(let k=0;k<4;k++){const x=60+k*232,y=118;poly('#cdbfae',[[x,y+38],[x,y+8],[x+62,y-26],[x+128,y-4],[x+206,y+6],[x+206,y+38]]);poly('#e9e2d4',[[x-6,y+9],[x+62,y-28],[x+132,y-3],[x+66,y+4]]);for(let i=0;i<13;i++)stroke('#8a5a3c',2,[[x+i*17,y+42],[x+i*17+(R()-.5)*4,y+6+R()*6]]);for(let i=0;i<9;i++)stroke('#b7a794',1.4,[[x+8+i*22,y+36],[x+10+i*22,y+10]])}
    })
    area('forest',(w,h)=>{fill('#232a14',0,0,w,h);foliage(w/2,h/2,w*.72,h*.72,900,['#3d4a1c','#5b6524','#2a3516','#77782c','#171d0e'],13);for(let k=0;k<13;k++)foliage(R()*w,R()*h,46,30,70,['#8a852f','#a69a35','#6f7228','#c0ad43'],8)})
    area('film0',(w,h)=>{ // 海沿いの都市道路。上映の印象を示す独自の静止画。
      c.fillStyle=fade(0,0,0,h,[[0,'#a9c4e8'],[.3,'#5a7fc8'],[1,'#7a78b8']]);c.fillRect(0,0,w,h);poly('#3f5fae',[[w*.5,70],[w,58],[w,190],[w*.72,140]]);for(let i=0;i<150;i++){const y=80+R()*150,x=R()*w*(.4+y/420),s=5+y*.07;poly(['#e6e6ee','#c9c6d8','#a39cc0','#d9cbb8'][i%4],[[x,y],[x+s,y-s*.3],[x+s,y+s],[x,y+s*1.2]]);poly('#6d6a9c',[[x+s,y-s*.3],[x+s*1.5,y],[x+s*1.5,y+s*.9],[x+s,y+s]])}
      poly('#4a4a5c',[[w*.46,76],[w*.49,76],[w*.66,h],[w*.36,h]]);stroke('#f2e9b4',2,[[w*.475,80],[w*.51,h]]);foliage(w*.3,150,60,40,60,['#4c8a5a','#6aa56a'],6);sponsors(w,0);text('SÉNÉGAL',w/2,118,58,'rgba(255,255,255,.86)',800,280,'center');text('CONNECTER DES VIES',w/2,142,17,'#fff',500,250,'center');caption('セネガルは変貌を遂げつつあります。',w,h-14)
    })
    area('film1',(w,h)=>{ // 浜辺の球技。2026年の大会映像の印象。
      c.fillStyle=fade(0,0,0,h,[[0,'#b7d4dc'],[.42,'#7fb8c4'],[.46,'#5a9fb0'],[.55,'#d8c49c'],[1,'#c9ae80']]);c.fillRect(0,0,w,h);stroke('#eef4f2',4,[[0,136],[w,140]]);poly('#e9efe9',[[70,190],[84,96],[128,78],[140,176]]);stroke('#2f7fc0',6,[[70,190],[84,96],[128,78],[140,176]]);for(const [x,s] of [[218,1.1],[292,.7],[372,1.25]]){stroke('#1d1c22',14*s,[[x,196],[x+8*s,196-34*s]]);stroke('#3a251b',6*s,[[x,196],[x-14*s,196+26*s]]);stroke('#3a251b',6*s,[[x,196],[x+18*s,196+22*s]]);oval('#2c1b14',x+10*s,196-48*s,8*s,9*s)}oval('#fff',330,214,7)
      text('DAKAR',w-14,34,24,'#fff',800,72,'right');text('2026',w-14,56,24,'#fff',800,72,'right');text('2700',150,66,46,'#fff',800,104,'center');text('ATHLÈTES',250,64,20,'#2b56c5',800,92,'center');sponsors(w,h-24)
    })
    area('film2',(w,h)=>{ // 木陰の獅子と草地。
      c.fillStyle=fade(0,0,0,h,[[0,'#8fbf5a'],[.5,'#6aa03c'],[.58,'#c9b893'],[1,'#a8977a']]);c.fillRect(0,0,w,h);foliage(w*.5,46,w*.55,60,300,['#3f7a26','#5f9a34','#a3c45a','#2a5a1c'],12);poly('#6b523c',[[70,h],[84,120],[66,30],[112,20],[122,130],[140,h]]);stroke('#6b523c',18,[[104,70],[210,34],[300,48]])
      c.globalAlpha=.4;for(let i=0;i<40;i++)oval('#6f6352',R()*w,170+R()*80,30,7);c.globalAlpha=1;oval('#b98644',270,190,66,30);oval('#c39250',216,196,30,20);poly('#b98644',[[300,190],[330,214],[322,232],[288,214]]);oval('#7a4a22',334,150,38,42);oval('#d0a262',338,156,24,29);oval('#2c1c12',330,150,3);oval('#2c1c12',348,150,3);poly('#2c1c12',[[333,164],[345,164],[339,171]]);stroke('#a87838',10,[[206,204],[170,222],[150,214]])
      text('LE SÉNÉGAL',22,36,20,'#fff',800,120);caption('ライオンと一緒に歩けるサファリですよ！',w,h-16)
    })
    area('film3',(w,h)=>{ // 物流拠点の俯瞰。列をなす青い屋根。
      c.fillStyle=fade(0,0,0,h,[[0,'#c8dcec'],[.24,'#8fa9b8'],[.26,'#a89a78'],[1,'#8f8a68']]);c.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<8;i++){const y=74+j*32,s=.55+j*.17,x=w/2+(i-3.7)*62*s;poly('#5f9fd0',[[x-22*s,y],[x+22*s,y-3*s],[x+26*s,y+12*s],[x-22*s,y+15*s]]);poly('#e2ddd0',[[x-22*s,y+15*s],[x+26*s,y+12*s],[x+26*s,y+20*s],[x-22*s,y+23*s]])}
      poly('#5a5c60',[[0,214],[w,186],[w,206],[0,236]]);stroke('#f0e6b0',2,[[0,225],[w,196]]);foliage(w*.82,120,60,30,60,['#4f7a3a','#6f9448'],6);sponsors(w,0);caption('経済活動に必要な要素がすべて揃っています。',w,h-10)
    })
    area('painting',(w,h)=>{ // 緑の壁の絵。赤い窓、青緑の街、黄の曲線の人影。下辺と左右は暗い絵具が重なる。
      c.fillStyle=fade(0,0,w,h,[[0,'#c9b48a'],[.5,'#e9dcae'],[1,'#b8a888']]);c.fillRect(0,0,w,h);fill('#8a2f28',6,14,78,h-30);for(const [x,y] of [[18,30],[16,108]]){fill('#d9b0a0',x,y,48,46);fill('#efe3d2',x+6,y+6,36,34);stroke('#8a2f28',4,[[x+24,y+6],[x+24,y+40]])}
      poly('#2a6f7a',[[60,104],[196,92],[190,h-16],[92,h-22]]);for(let i=0;i<44;i++)fill(['#e07a2c','#7fc4c0','#f0d070','#173f4a'][i%4],78+R()*106,112+R()*86,4+R()*9,3+R()*12);stroke('#2b1a12',5,[[58,102],[200,88],[320,96]])
      c.strokeStyle='#7a5a1f';c.lineWidth=13;c.beginPath();c.moveTo(150,88);c.bezierCurveTo(150,20,206,18,250,30);c.stroke();c.strokeStyle='#e2b23c';c.lineWidth=8;c.stroke();oval('#d98a2c',166,40,17);oval('#e9c86a',232,60,22,13,.4);c.strokeStyle='#8a6a2a';c.lineWidth=9;c.beginPath();c.moveTo(236,92);c.bezierCurveTo(230,66,290,60,294,80);c.stroke();poly('#7a7f8a',[[204,100],[324,104],[324,h-12],[204,h-20]]);for(let i=0;i<16;i++)poly(i%2?'#b9c0c8':'#4a5662',[[210+R()*100,112+R()*80],[230+R()*90,130+R()*70],[214+R()*100,140+R()*60]])
      c.fillStyle=fade(0,0,0,h,[[0,'rgba(70,40,20,.32)'],[.35,'rgba(20,60,70,.08)'],[1,'rgba(12,34,46,.72)']]);c.fillRect(0,0,w,h);c.fillStyle=fade(0,0,w,0,[[0,'rgba(60,14,10,.4)'],[.3,'rgba(0,0,0,0)'],[.8,'rgba(0,0,0,0)'],[1,'rgba(150,60,20,.42)']]);c.fillRect(0,0,w,h)
    })
    area('tapestry',(w,h)=>{fill('#3a1f22',0,0,w,h);c.globalAlpha=.7;for(let i=0;i<16;i++){c.strokeStyle=['#7a2f3c','#c06a2c','#5a2a50'][i%3];c.lineWidth=5;c.beginPath();c.moveTo(-10,20+i*13);c.bezierCurveTo(60,-10+i*15,130,60+i*11,220,10+i*14);c.stroke()}c.globalAlpha=1;fill('#6a6a4a',0,h-38,w,38);for(let i=0;i<6;i++)oval('#a9a07a',18+i*36,h-20,12,20)
      const bone='#ece4d2',curl=(x,y,r,s)=>{oval(bone,x,y,r);c.strokeStyle='#1a1214';c.lineWidth=r*.26;c.beginPath();c.arc(x,y,r*.6,0,4.6*s);c.stroke();oval('#7a2f3c',x+r*.1,y,r*.2)}
      stroke(bone,24,[[104,32],[92,74],[112,112],[88,152],[106,196]]);stroke(bone,16,[[112,112],[160,82],[184,116]]);stroke(bone,14,[[92,80],[50,58],[34,92],[46,140]]);curl(104,28,18,1);curl(44,52,20,.9);curl(166,76,22,1);curl(150,128,18,1);curl(58,152,17,1);curl(188,140,12,1);oval('#17100f',126,110,15);oval('#c06a2c',126,110,6)})
    area('patchwork',(w,h)=>{ // 受付脇の布の作品。矩形の継ぎ合わせと三つの横顔。
      fill('#17805a',0,0,w,h);const q=[['#262a2c',8,8,66,38],['#7a3526',8,46,72,40],['#58b0dc',80,8,32,54],['#b4272a',112,8,188,50],['#1f2c60',300,8,122,36],['#f2d21f',300,44,74,104],['#a5522a',374,44,48,66],['#58b0dc',8,86,40,78],['#8a6a30',48,86,16,82],['#6f93a8',64,84,28,86],['#b4272a',8,166,46,50],['#1d5a44',54,170,36,46],['#5a262a',92,74,42,118],['#f0cf20',104,100,46,62],['#7a4a40',150,60,58,128],['#4fb0dc',170,98,48,66],['#a8812f',210,56,40,68],['#1f2c60',214,124,38,92],['#4a2f38',252,54,48,120],['#2a8f72',268,74,34,100],['#a5522a',152,164,62,52],['#6a3a2a',92,190,58,26],['#f2d21f',250,176,18,40],['#b4272a',268,172,58,44],['#58b0dc',300,148,28,68],['#1e1e22',328,148,94,68],['#58b0dc',374,110,48,40]]
      for(const [k,x,y,W,H] of q){fill(k,x,y,W,H);c.globalAlpha=.3;c.strokeStyle='#141414';c.lineWidth=1.4;c.strokeRect(x,y,W,H);c.globalAlpha=1}
      c.globalAlpha=.28;for(let j=0;j<18;j++)for(let i=0;i<7;i++)fill('#1a1212',152+i*8+(j%2)*4,62+j*7,4,3);c.globalAlpha=1
      for(const [x,y] of [[118,104],[196,84],[282,82]]){oval('#f5f3ec',x,y,11,6);oval('#1b5a70',x,y,4)}for(const [x,y] of [[128,108],[192,106],[276,96]])poly('#7a2a20',[[x,y],[x+8,y+34],[x-6,y+34]]);for(const [x,y] of [[126,150],[196,152],[284,160]])poly('#f0ece0',[[x-13,y],[x+13,y-2],[x+8,y+6],[x-10,y+6]])})
    area('ocean',(w,h)=>{c.fillStyle=fade(0,0,w,h,[[0,'#24485c'],[.6,'#2f6d90'],[1,'#1c4e74']]);c.fillRect(0,0,w,h);c.globalAlpha=.5;for(let i=0;i<150;i++){const x=R()*w,y=R()*h;stroke(i%4?'#5f9dbd':'#d4e8ee',1+R()*2.4,[[x,y],[x+16*R()+6,y+9],[x+30*R()+8,y+5+R()*16]])}c.globalAlpha=1})
    area('moon',(w,h)=>{fill('#d9dadb',0,0,w,h)})
  }
}
