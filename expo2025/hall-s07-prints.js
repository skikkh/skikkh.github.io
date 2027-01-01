import * as T from './lib/three.module.min.js'
import {recordText} from './outline-record.js'
import {typeface,SHAPE} from './outline-type.js'
import letters from './hall-s07-type.js'
// 館内の標題・解説・画面を一枚の版にまとめる。文言は会期中の写真と動画で読めた行だけを置く。
// 枝や花に隠れて読めない箇所は「…」で空け、補作しない。
const W=4096,H=1024,TAU=2*Math.PI
const JP='"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif',EN='"DIN Alternate","Bahnschrift","Barlow","Noto Sans JP",sans-serif'
const navy='#1d1f5e',cobalt='#1a22a8',sky='#7fc4ee',lemon='#e9e01c',teal='#3cc3b4',rose='#c8557f',lilac='#b9c6f3'

export function prints(mobile){
 const canvas=typeof document==='undefined'?null:document.createElement('canvas')
 const k=mobile?.5:1
 let ctx=null
 if(canvas){canvas.width=W*k;canvas.height=H*k;ctx=canvas.getContext('2d');ctx.scale(k,k)}
 // 字は画像に描かない。一覧に取り出し、館の側で輪郭から塗る。
 const glyphs=typeface(letters),record=ctx&&recordText(ctx,glyphs);if(record)ctx=record.ctx
 const queue=[],cells={}
 let used=0
 const cell=(name,w,h,ppm,draw)=>queue.push({name,w,h,ppm,draw,pw:Math.ceil(w*ppm),ph:Math.ceil(h*ppm)})
 // 背の高い版から棚に並べる。縮小表示で隣の版がにじまないよう24px空ける。
 function pack(){
  let x=0,y=0,row=0
  for(const {name,w,h,ppm,draw,pw,ph} of queue.sort((a,b)=>b.ph-a.ph)){
   if(x+pw>W){x=0;y+=row+24;row=0}
   if(x+pw>W||y+ph>H)throw Error('S07の版に収まりません '+name)
   if(ctx){
    ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip()
    ctx.translate(x,y);ctx.scale(ppm,ppm);draw(ctx,w,h);ctx.restore()
   }
   // 画像の下端を v=0 とする向きで四隅を返す。
   cells[name]={w,h,uv:[x/W,1-(y+ph)/H,(x+pw)/W,1-y/H]}
   x+=pw+24;row=Math.max(row,ph)
  }
  used=y+row
 }
 const font=(c,size,family=JP,weight=500)=>{c.font=weight+' 100px '+family;return size/100}
 // キャンバスの小さな字送りの丸めを避け、100pxで組んでから実寸に縮める。
 function text(c,str,px,py,size,{color=navy,family=JP,weight=500,align='left',max=0,tilt=0}={}){
  c.save();c.translate(px,py);if(tilt)c.rotate(tilt)
  let s=font(c,size,family,weight);c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic'
  const w=c.measureText(str).width*s
  c.scale(max&&w>max?s*max/w:s,s);c.fillText(str,0,0);c.restore()
 }
 function lines(c,list,px,py,size,lead,o){for(const s of list){if(s)text(c,s,px,py,size,o);py+=lead}return py}
 function around(c,str,cx,cy,r,from,size,{color=navy,family=JP,weight=700,span=0}={}){
  const s=font(c,size,family,weight),w=[...str].map(v=>c.measureText(v).width*s)
  const total=w.reduce((a,b)=>a+b,0),fit=span?span*r/total:1
  let a=from
  c.fillStyle=color;c.textAlign='center';c.textBaseline='alphabetic'
  ;[...str].forEach((v,i)=>{
   const half=w[i]*fit/r/2;a+=half
   c.save();c.translate(cx+r*Math.cos(a),cy+r*Math.sin(a));c.rotate(a+(fit<0?-1:1)*Math.PI/2);c.scale(s,s);c.fillText(v,0,0);c.restore()
   a+=half
  })
 }
 const dot=(c,a,b,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,TAU);c.fill()}
 // 吊り標題。白い切文字と下線の桟。
 function title(name,jp,en,w,align='right'){
  const h=.13+.225*jp.length+.135*en.length
  cell(name,w,h,60,c=>{
   let v=.2
   for(const s of jp){
    const f=font(c,.215,JP,700),m=Math.min(w-.02,c.measureText(s).width*f),px=align==='right'?w-m-.01:.01
    text(c,s,px,v,.215,{color:'#fff',weight:700,max:w-.02});shape(c,'square',px,v+.028,m,.017,'#fff');v+=.25
   }
   v-=.075
   for(const s of en){
    const f=font(c,.125,EN,700),m=Math.min(w-.02,c.measureText(s).width*f),px=align==='right'?w-m-.01:.01
    text(c,s,px,v+.04,.125,{color:'#fff',family:EN,weight:700,max:w-.02});shape(c,'square',px,v+.054,m,.013,'#fff');v+=.135
   }
  })
 }
 // 輪郭で塗る図形。左上と大きさで置く。
 function shape(c,kind,px,py,w,h,color){c.save();c.translate(px,py+h);c.scale(w/100,h/100);c.font='400 100px sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=color;c.fillText(SHAPE[kind],0,0);c.restore()}
 // 板の右下の飾り。左向きの三角2つ、葉4枚（右上は縁だけ）、円、半円2つ（動画 vK_RQLAgjjI 112・114秒）。
 function marks(c){
  const s=.146,g=.007,k='rgba(255,255,255,.9)',q=s/2
  for(const x of [0,q])shape(c,'point',x,0,q-.002,s,k)
  const x=s+g,y=s+g
  shape(c,'leafDown',x,0,q,q,k);shape(c,'leaf',x,q,q,q,k);shape(c,'leafDown',x+q,q,q,q,k);shape(c,'leafLine',x+q,0,q,q,k)
  shape(c,'disc',0,y,s,s,k);for(const v of [0,q])shape(c,'half',x+v,y,q-.002,s,k)
 }
 function star(c,cx,cy,r,color){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,m=i%2?r*.39:r;c.lineTo(cx+m*Math.cos(a),cy+m*Math.sin(a))}
  c.closePath();c.fill()
 }
 // 句読点と括弧は半角に詰める（実物の組み方）。k は字の横幅の縮め方。
 function tight(c,str,px,py,size,{color=navy,family=JP,weight=400,k=1,max=0}={}){
  const f=font(c,size,family,weight)*k,parts=[];let x=0
  for(const v of str.match(/[、。，．）」]|[（「]|・|[^、。，．）」（「・]+/g)||[]){
   const w=c.measureText(v).width*f,half=/^[、。，．）」（「・]$/.test(v)
   parts.push([v,x-(half?/[（「]/.test(v)?w/2:v==='・'?w/4:0:0)]);x+=half?w/2:w
  }
  const fit=max&&x>max?max/x:1
  for(const [v,at] of parts){c.save();c.translate(px+at*fit,py);c.scale(f*fit,f/k);font(c,size,family,weight);c.fillStyle=color;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(v,0,0);c.restore()}
 }
 // 白樺の板（幅0.72m）。寸法は「人々に力を与える」の4K映像を板の幅0.72mで換算した値。0 は日本語の見出しの基線の0.06m上。
 function board(name,head,body,en,english,{tag=''}={}){
  cell(name,.72,1.45,100,c=>{
   let v=.06;const x=.075,max=.61
   for(const s of head){tight(c,s,x,v,.0426,{weight:700,max});v+=.058}
   v+=.054-.058
   for(const s of body){if(s)tight(c,s,x,v,.0268,{color:'#33355f',max});v+=.0443}
   v+=.143-.0443
   for(const s of en){tight(c,s,x,v,.0467,{family:EN,weight:700,k:.86,max});v+=.054}
   v+=.0645-.054
   for(const s of english){tight(c,s,x,v,.0295,{family:EN,color:'#55566c',k:.84,max});v+=.0403}
   if(tag)tight(c,tag,x,v+.045,.036,{family:EN,weight:700,k:.86})
  })
 }
 cell('marks',.3,.3,100,c=>marks(c))
 // 入口の大きな板。行が多く、寸法はまだ測っていない。
 function entry(name,head,body,en,english){
  cell(name,.56,.98,100,c=>{
   let v=lines(c,head,.02,.05,.034,.043,{weight:700})
   v=lines(c,body,.02,v+.0,.0208,.0305,{max:.52,color:'#33355f',weight:400})+.035
   v=lines(c,en,.02,v,.033,.041,{family:EN,weight:700})
   lines(c,english,.02,v-.004,.0202,.0295,{family:EN,max:.525,color:'#55566c',weight:400})
  })
 }
 entry('welcome',['未来を育む'],['欧州連合（EU）と日本は、似たような価値や信念を共有し、','全ての人々のためにより明るい未来を築くという野心を','掲げています。大胆なプロジェクトやパートナーシップを','通じてEUはプラスの変化の種をまくとともに、互いに協力し、','イノベーションを起こし、人間や地球を守る、より良い世界の','ための基盤を築いています。','','ここEUパビリオンでは、「新欧州バウハウス（New Euro-','pean Bauhaus）」の基本原則である「持続可能性、美しさ、','インクルージョン（包摂性）」を指針に、現代および将来世代','のために、より持続可能でつながりのある、包摂的で安全な','世界の実現に向けたEUの取り組みを紹介します。'],['NURTURING TOMORROW'],['The EU and Japan share similar values and beliefs,','with the ambition to build a brighter future for all.','Through bold projects and partnerships, we are sowing','the seeds of positive change and laying the groundwork','for a better world – one that collaborates, innovates,','and protects.','','Guided by the principles of the ‘New European Bauhaus’','– sustainability, aesthetics, and inclusion, this Pavilion','showcases the EU’s contributions towards a more','sustainable, connected, inclusive, and secure world for','present and future generations.'],{mark:false})
 board('bauhaus',['新欧州バウハウス：','美しいデザイン｜持続可能性｜','包摂性や多様性の尊重'],['EUパビリオンのデザインは、より良い未来に','向けて美しさ、持続可能性、包摂性（インクルージョン）','を促進する EU の取り組み「新欧州 バウハウス','（NEB）」の中核的価値を反映しています。NEB は、','適正価格の住宅、バイオベースの材料や','テキスタイルなどの分野のプロジェクトを通じて、','世界各地にイノベーションと創造性をもたらし','ています。'],['NEW EUROPEAN BAUHAUS:','BEAUTIFUL | SUSTAINABLE |','TOGETHER'],['The Pavilion design reflects the core values','of the New European Bauhaus (NEB), the EU','initiative that promotes beauty, sustainability','and inclusivity for a better future.','NEB sparkles innovation and creativity in','neighbourhoods worldwide through projects','in the field of affordable housing, bio-based','materials, textiles and much more.'],{mark:false})
 board('people',['人々に力を与える'],['EUは、平等と持続可能性を促進しています。','グリーン・パートナーシップや食料安全保障に','向けた取り組み、持続可能な農業のための各種','プロジェクトを通じ、自然と調和した、機会を育む','世界の構築に向けた取り組みを行っています。'],['EMPOWERING PEOPLE'],['The EU promotes equality and sustainability.','Through green partnerships, food security','initiatives, and projects in sustainable','agriculture, we are working towards a world','in harmony with nature that cultivates','opportunity.'])
 board('cities',['欧州のグリーン・シティを','体験する'],['都市は、資源効率が……包摂的な','社会を実現する上で……','EUでは、市民生活の質……多くの','取り組みが実施され、……緑地の増加、','異常気象からの保護、……公害の軽減および','環境にやさしい交通……を進めています。'],['EXPERIENCE EUROPE’S','GREEN CITIES'],['Cities play a … role in delivering a','resource-efficient, sustainable and inclusive','society. They face various challenges,','… climate change and urbani-','… EU has developed many initiatives','to improve citizens’ quality of life, resulting in','… air, more green spaces, protection','from extreme weather, reduced noise pollution,','and cleaner transport.'])
 board('diversity',['欧州の豊かな多様性を','探求する'],['欧州は、興味を引く歴史、魅力的な文化および','息をのむような海岸線や山岳地帯から緑豊かな','森林、活気あふれる都市まで多岐にわたる地域','ごとの多様性に恵まれています。訪れてみたい','場所を見つけ、欧州の新たな渡航要件となる','欧州渡航情報認証制度（ETIAS）について','学びましょう。'],['EXPLORE EUROPE’S','RICH DIVERSITY'],['Europe is home to fascinating history,','heritage and an incredible degree of re-','gional diversity – from stunning coastlines','and mountain ranges to lush forests and','vibrant cities. Discover which destinations','resonate with you and learn about','Europe’s new travel requirement, ETIAS.'])
 board('communities',['コミュニティを結び付ける'],['統合と協力はEUの基本原……','デジタルインクルージョンお……','パートナーシップを促すさまざ……','を通じ、新たな解決策を見出すと……','を築き、コミュニティ間の結び付きを強','けます。'],['CONNECTING COMMUNITIES'],['Unity and cooperation are …','of the EU. Through various …','promote cultural exchange, …','and technological partnerships …','to find new solutions, build b…','connect communities.'])
 board('lives',['いのちを守る'],['EUは、人々および地球の保護に全力で取り組んで','います。強力な環境政策や人道活動および','公衆衛生に関するイニシアティブにより、時代が','直面する最も喫緊の課題に立ち向かうとともに、','全ての人々にとってより安全で公正な未来を','築くことを目指しています。'],['PROTECTING LIVES'],['The EU is committed to protecting both','people and planet. With strong environmen-','tal policies, humanitarian action and public','health initiatives, we aim to tackle our era’s','most pressing challenges and build a safer,','fairer future for all.'])
 // 展示画面の静止表現。青から緑に移る地に、紺の葉と花の形の見出しを置く。
 const grad=(c,w,h,a,b,d)=>{const g=c.createLinearGradient(0,h*.2,w,h);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(0,0,w,h)}
 // 花弁は離れた円を輪に並べる（動画 53秒）。
 function flower(c,cx,cy,r,n,pr,petal,core,cr,eye,er,turn=0){
  for(let i=0;i<n;i++){const a=turn+i*TAU/n;dot(c,cx+r*Math.cos(a),cy+r*Math.sin(a),pr,petal)}
  dot(c,cx,cy,cr,core);dot(c,cx,cy,er,eye)
 }
 function stem(c,x0,y0,x1,y1,w,color){c.strokeStyle=color;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
 // 先の尖った葉を対に付けた草。
 function sprig(c,px,base,h,n,color,tilt=0,s=1){
  stem(c,px,base,px+tilt,base-h,.011*s,color);c.fillStyle=color
  for(let i=0;i<n;i++)for(const e of [-1,1]){
   const f=(i+1)/n
   c.save();c.translate(px+tilt*f,base-h*f+.05*s);c.scale(e*s,s);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.012,-.075,.082,-.09);c.quadraticCurveTo(.1,-.018,0,0);c.closePath();c.fill();c.restore()
  }
 }
 // 円い葉の茂みと尖った葉の草。画面ごとに左右が入れ替わる。
 function foliage(c,w,h,side,s=1){
  const X=v=>side>0?v:w-v
  for(const [a,b,r] of [[.1,.3,.105],[.24,.2,.085],[.33,.11,.07],[.03,.13,.09],[.2,.06,.09]]){stem(c,X(a*.8+.03),h,X(a),h-b*s,.01,cobalt);dot(c,X(a),h-b*s,r,cobalt)}
  for(const [a,g,n] of [[.72,.42,3],[.86,.31,3],[.58,.24,2]])sprig(c,X(a),h,g*s,n,cobalt,.02,1)
 }
 const label=(c,jp,en,x,y,r)=>{for(const [str,R,z,f] of [[jp,r,.027,JP],[en,r-.022,.0145,EN]]){const k=font(c,z,f,700),t=c.measureText(str).width*k/R;around(c,str,x,y,R,-Math.PI/2-t/2,z,{family:f,span:t,color:cobalt})}}
 const heading=(c,jp,en)=>{
  for(const [str,y,z,f] of [[jp,.395,.058,JP],[en,.47,.043,EN]]){text(c,str,.09,y,z,{color:cobalt,family:f,weight:700});const k=font(c,z,f,700);shape(c,'square',.09,y+.009,c.measureText(str).width*k,.005,cobalt)}
 }
 const SW=.95,SH=1.93
 // 葉に触れて花が開いている状態。開くと見出しは消える。小さい吹き出しの本文は版の解像度では読めないため行の濃淡だけを置く。
 cell('alliance',SW,SH,430,(c,w,h)=>{
  grad(c,w,h,'#6db4f2','#93cde2','#a9cf9c')
  for(const [x,y,k] of [[.86,.27,.62],[.77,.47,.8]]){stem(c,x-.02,y,x-.03,h,.008,'#a9d6f6');flower(c,x,y,.105*k,8,.036*k,'#9ccbf6','#b7dbf8',.05*k,'#b7dbf8',.02)}
  stem(c,.27,.3,.13,h,.018,'#a5daf6');stem(c,.322,.45,.3,h,.014,'#a5daf6');dot(c,.2,.72,.13,'#8cc8f3');dot(c,.36,.76,.1,'#a8cdf5')
  flower(c,.27,.3,.183,8,.069,'#b8497c',lemon,.138,'#6fc0f4',.061,.14)
  around(c,'核融合エネルギー - ITER（イーター）',.27,.3,.143,-Math.PI*1.14,.04,{span:4.15,color:cobalt});around(c,'FUSION ENERGY - ITER',.27,.3,.106,-Math.PI*1.23,.029,{family:EN,span:2.3,color:cobalt})
  dot(c,.322,.45,.083,'#7cc5f5');dot(c,.322,.45,.039,lemon)
  around(c,'クリーンで持続可能なエネルギー源',.322,.45,.087,-Math.PI*1.11,.0225,{span:3.66,color:cobalt});around(c,'A CLEAN AND SUSTAINABLE ENERGY SOURCE',.322,.45,.064,-Math.PI*1.15,.0155,{family:EN,span:4.2,color:cobalt})
  const rows=(x,y,r)=>{c.fillStyle='rgba(38,44,110,.55)'/* 読めない行の場所の控え。文字に見せかけないため、何も描かない（未確認。読めたら字に替える）。 */}
  for(const [x,y,color,n] of [[.08,.39,'#8fd0f4',4],[.17,.47,lemon,4],[.8,.38,teal,4],[.885,.29,lemon,5]])for(let i=0;i<n;i++){const v=y+i*.054;c.fillStyle=color;c.beginPath();c.arc(x,v,.052,0,Math.PI);c.closePath();c.fill();rows(x,v,.052)}
  stem(c,.664,.59,.664,h,.012,teal);dot(c,.664,.59,.077,teal);dot(c,.664,.59,.037,lemon)
  around(c,'市街地の自然の再生',.664,.59,.081,-Math.PI*.46,.0225,{span:2.1,color:cobalt});around(c,'RENATURING URBAN AREAS',.664,.59,.056,-Math.PI*.49,.0125,{family:EN,span:2.5,color:cobalt})
  stem(c,.675,.87,.66,h,.014,teal);dot(c,.675,.87,.19,lemon);dot(c,.675,.87,.176,'#e6f3ef');dot(c,.675,.87,.12,lemon);dot(c,.675,.87,.045,teal)
  around(c,'アーバン・グリーンアップ',.675,.87,.131,-Math.PI*.83,.036,{span:3.1,color:cobalt});around(c,'URBAN GREENUP',.675,.87,.09,-Math.PI*.8,.0235,{family:EN,span:2.2,color:cobalt})
  for(const [x,y,color,ring] of [[.1,.98,'#8fc6f2','#b8497c'],[.2,.98,'#8fc6f2','#b8497c'],[.1,1.09,'#8fc6f2','#b8497c'],[.2,1.09,'#8fc6f2','#b8497c'],[.33,1.05,'#c2597f'],[.28,1.15,'#c2597f'],[.39,1.15,'#c2597f'],[.33,1.25,'#c2597f'],[.5,1.02,lemon],[.48,1.12,lemon],[.52,1.22,teal,lemon],[.46,1.31,teal,lemon]]){dot(c,x,y,.05,ring||color);if(ring)dot(c,x,y,.042,color);rows(x,y-.026,.042)}
  foliage(c,w,h,1,1)
 })
 cell('sustain',SW,SH,430,(c,w,h)=>{
  grad(c,w,h,'#5fbcf2','#6cc3e8','#8fcf96')
  // 文言は動画 112・114秒で全文を読めた。
  stem(c,.3,.36,.31,h,.012,'#a5daf6');dot(c,.2,1.22,.13,'#9fd4f6');dot(c,.42,.95,.075,'#9fd4f6')
  stem(c,.434,.575,.41,h,.012,teal);for(let i=0;i<7;i++)dot(c,.43-i*.003+(i%2?.07:-.075),.83+i*.115,.068,teal)
  dot(c,.3,.36,.23,'#d6d62a');dot(c,.3,.36,.167,'#dff1f4');dot(c,.3,.36,.122,teal)
  around(c,'EUの共通農業政策',.3,.36,.18,-Math.PI*1.2,.047,{span:2.75,color:cobalt});around(c,'THE EU COMMON AGRICULTURAL POLICY',.3,.36,.133,-Math.PI*1.2,.029,{family:EN,span:3.9,color:cobalt})
  dot(c,.434,.575,.108,teal);dot(c,.434,.575,.044,'#a9dcf6')
  around(c,'経済、環境、社会の全ての面における持続可能性',.434,.575,.115,-Math.PI*1.2,.0255,{span:4.4,color:cobalt});around(c,'ECONOMIC, ENVIRONMENTAL & SOCIAL SUSTAINABILITY',.434,.575,.078,-Math.PI*1.2,.0175,{family:EN,span:4.4,color:cobalt})
  label(c,'自然再生法','NATURE RESTORATION LAW',.8,1.5,.13);foliage(c,w,h,1,1)
 })
 // 誰も触れていない待機画面（設計者写真 0005_4、動画 84秒）。
 cell('food',SW,SH,430,(c,w,h)=>{
  grad(c,w,h,'#2f9df0','#4cb4f3','#52bfe6');heading(c,'安全で質の高い食品','SAFE AND QUALITY FOOD')
  dot(c,.78,.645,.078,'#3d63cf');dot(c,.78,.645,.071,cobalt)
  lines(c,['実際の植物の葉に','触れると、相互作用','が始まる！'],.78,.62,.0145,.0185,{color:'#dff0ff',align:'center',weight:700});lines(c,['TOUCH A LEAF OF THE REAL','PLANT TO START THE','INTERACTION!'],.78,.674,.0092,.012,{color:'#dff0ff',align:'center',family:EN})
  label(c,'EU水産養殖キャンペーン','EU AQUACULTURE CAMPAIGN',.25,1.21,.15);label(c,'有機農業と地理的表示','ORGANIC FARMING & GEO INDICATIONS',.68,1.2,.14)
  foliage(c,w,h,-1,1.66)
 })
 cell('digital',SW,SH,430,(c,w,h)=>{
  c.fillStyle='#1b2fd6';c.fillRect(0,0,w,h)
  text(c,'デジタル・パートナーシップ',.05,.16,.058,{color:'#8fd3f4',weight:700,max:w-.1});c.fillStyle='#8fd3f4';{const k=font(c,.058,JP,700);c.fillRect(.05,.172,Math.min(w-.1,c.measureText('デジタル・パートナーシップ').width*k),.003)}
  text(c,'DIGITAL PARTNERSHIP',.05,.225,.036,{color:'#8fd3f4',family:EN,weight:700});{const k=font(c,.036,EN,700);c.fillRect(.05,.233,c.measureText('DIGITAL PARTNERSHIP').width*k,.003)}
  c.strokeStyle='#6fb6ee';c.lineWidth=.022
  for(const r of [.13,.21,.3,.4]){c.beginPath();c.arc(.67,1.15,r,Math.PI*.62,Math.PI*1.72);c.stroke()}
  dot(c,.67,1.15,.075,'#8fd3f4');c.strokeStyle='#1b2fd6';c.lineWidth=.012;c.beginPath();c.moveTo(.64,1.15);c.lineTo(.7,1.15);c.moveTo(.675,1.125);c.lineTo(.7,1.15);c.lineTo(.675,1.175);c.stroke()
  dot(c,.33,.88,.13,'#31bfb6');lines(c,['画面の横にある','電話を取って、プロジェ','クトを発見しよう。'],.33,.86,.018,.025,{color:'#fff',align:'center'})
 })
 function person(name,a,b,d,x,more,caption){
  // 実在の出演者の顔は描かない。黒い上着と襟、前で組んだ手の立ち姿だけを残す（動画 257秒）。
  cell(name,SW,SH,300,(c,w,h)=>{
   grad(c,w,h,a,b,d);const m=w*x,suit='#141826',shirt='#c9dbef',skin='#8d93a6'
   more(c,w,h)
   c.fillStyle=skin;c.fillRect(m-.035,.66,.07,.1);c.beginPath();c.ellipse(m,.6,.066,.09,0,0,TAU);c.fill()
   c.fillStyle=suit;c.beginPath();c.moveTo(m-.13,1.2);c.lineTo(m-.135,h);c.lineTo(m-.012,h);c.lineTo(m,1.5);c.lineTo(m+.012,h);c.lineTo(m+.135,h);c.lineTo(m+.13,1.2);c.closePath();c.fill()
   c.beginPath();c.moveTo(m-.045,.735);c.quadraticCurveTo(m-.19,.77,m-.205,.87);c.quadraticCurveTo(m-.235,1.05,m-.215,1.16);c.lineTo(m-.06,1.215);c.lineTo(m-.15,1.26);c.lineTo(m+.15,1.26);c.lineTo(m+.06,1.215);c.lineTo(m+.215,1.16);c.quadraticCurveTo(m+.235,1.05,m+.205,.87);c.quadraticCurveTo(m+.19,.77,m+.045,.735);c.closePath();c.fill()
   c.fillStyle=shirt;c.beginPath();c.moveTo(m-.045,.725);c.lineTo(m+.045,.725);c.lineTo(m+.022,1.17);c.lineTo(m-.022,1.17);c.closePath();c.fill()
   c.fillStyle=skin;c.beginPath();c.ellipse(m,1.185,.058,.038,.25,0,TAU);c.fill()
   // 左端から延び、右端だけ丸い字幕の帯。
   c.fillStyle='rgba(92,221,205,.93)';c.beginPath();c.rect(0,1.255,w*.66,.185);c.fill();c.beginPath();c.roundRect(w*.4,1.255,w*.34,.185,.05);c.fill()
   caption(c,w)
  })
 }
 person('avatar1','#7fb4ea','#5fb0e6','#2fd6a8',.47,(c,w)=>{
  // 緑の二重の輪の中に、香りを入れる銀の球。
  const x=w*.19,y=.71;c.lineWidth=.012;c.strokeStyle='#22dc8c';c.beginPath();c.arc(x,y,.128,0,TAU);c.stroke();c.lineWidth=.005;c.beginPath();c.arc(x,y,.112,0,TAU);c.stroke()
  dot(c,x,y,.097,'#a3a8b8');dot(c,x,y+.018,.046,'#565d68');dot(c,x-.014,y+.004,.014,'#d9dfe4');c.fillStyle='#565d68';c.fillRect(x-.01,y-.055,.02,.03);c.fillRect(x-.018,y+.06,.036,.012)
 },(c,w)=>{text(c,'WHAT WAS A POMANDER USED FOR?',.045,1.305,.029,{family:EN,weight:700,max:w*.66});lines(c,['They warded off bad smells and were used for personal fragrance','and status.'],.045,1.345,.0195,.03,{family:EN,weight:500,max:w*.66})})
 person('avatar2','#5b93dc','#4f8ade','#4a7ed8',.47,(c,w,h)=>{
  const g=c.createLinearGradient(w,0,w*.15,h*.36);g.addColorStop(0,'rgba(170,196,96,.5)');g.addColorStop(.35,'rgba(170,196,96,.72)');g.addColorStop(1,'rgba(170,196,96,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
  // 右側だけに薄く重なる線画。星・円・半円・三角・十字があることは動画で見え、並び順は概略。
  c.strokeStyle='rgba(214,232,255,.34)';c.lineWidth=.0035
  for(let j=0;j<17;j++)for(let i=0;i<5;i++){
   const x=w*.62+i*.08+((i*13+j*7)%5-2)*.007,y=.16+j*.104+((i*5+j*11)%5-2)*.008,r=.025+.007*((i+j*3)%3),n=(i*7+j*5+i*j*3+(j>>1))%6;c.beginPath()
   if(n===0)c.arc(x,y,r,0,TAU);else if(n===1){c.arc(x,y,r,0,Math.PI);c.closePath()}
   else if(n===2){c.moveTo(x-r,y+r);c.lineTo(x+r,y+r);c.lineTo(x,y-r);c.closePath()}
   else if(n===3)for(let q=0;q<=10;q++){const R=q%2?r*.42:r,t=q*Math.PI/5;c.lineTo(x+R*Math.sin(t),y-R*Math.cos(t))}
   else if(n===4){c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.closePath()}
   else{c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r)}
   c.stroke()
  }
  text(c,'VEO',.05,.6,.06,{family:EN,weight:700})
 },(c,w)=>{text(c,'VEOプロジェクトとは何ですか。',.045,1.31,.033,{weight:700,max:w*.66});text(c,'…は、感染症研究に用いる…ツールの開発を行っています。',.045,1.36,.02,{weight:500,max:w*.66})})
 // 円形の画面。旗の星は十二、外輪は淡い青。
 cell('flag',2.44,2.44,200,(c,w)=>{
  const o=w/2;dot(c,o,o,o,'#7fa9e6');dot(c,o,o,o*.885,'#17308c')
  for(let i=0;i<12;i++)star(c,o+o*.63*Math.sin(i*TAU/12),o-o*.63*Math.cos(i*TAU/12),.135,'#f3c81d')
 })
 cell('desk',.46,.32,440,(c,w)=>{
  c.fillStyle='#173f93';c.fillRect(w-.24,.0,.24,.16)
  for(let i=0;i<12;i++)star(c,w-.12+.05*Math.sin(i*TAU/12),.08-.05*Math.cos(i*TAU/12),.0115,'#f3c81d')
  text(c,'欧州連合',w,.245,.092,{align:'right',color:'#1d3f94',weight:900,max:.42});text(c,'EUROPEAN UNION',w,.298,.047,{align:'right',color:'#1d3f94',family:EN,weight:800,max:.42})
 })
 title('t-welcome',['未来を育む'],['NURTURING TOMORROW'],1.98)
 title('t-bauhaus',['新欧州バウハウス'],['NEW EUROPEAN BAUHAUS'],1.98)
 title('t-people',['人々に力を与える'],['EMPOWERING PEOPLE'],1.98)
 title('t-cities',['欧州のグリーン・シティを','体験する'],['EXPERIENCE EUROPE’S','GREEN CITIES'],2.4)
 title('t-diversity',['欧州の豊かな多様性を','探求する'],['EXPLORE EUROPE’S RICH DIVERSITY'],2.2,'left')
 title('t-communities',['コミュニティを結び付ける'],['CONNECTING COMMUNITIES'],2.4)
 title('t-lives',['いのちを守る'],['PROTECTING LIVES'],1.5)
 title('t-together',['共に未来を育む'],['NURTURING TOMORROW','TOGETHER'],1.75,'left')
 board('together',['共に未来を育む'],['私たち誰もが、果たすべき役割があります。','環境保護活動を通じてであれ、市民運動や','政治的活動を通してであれ、私たちが望む未来','を築くために、誰もが貢献することができる','のです。力を合わせて取り組めば、そうした未来を','実現することができます。'],['NURTURING TOMORROW','TOGETHER'],['We all have a part to play. Whether it …','through environmental action, civic e…','ment or political activism, we can all …','shape the future we wish to build. Wo…','together, we can make it happen.'],{tag:'#EUatExpo'})
 // 素材見本台の版面。見本は別の立体で、ここは印刷と小さな画面。
 cell('table',1.5,.78,520,(c,w,h)=>{
  text(c,'NEW EUROPEAN',.62,.1,.062,{color:'#2b3ab0',family:EN});text(c,'BAUHAUS',.62,.166,.062,{color:'#2b3ab0',family:EN})
  c.fillStyle='#2b3ab0';c.fillRect(.62,.108,.42,.0025);c.fillRect(.62,.174,.25,.0025)
  c.fillStyle='#14202b';c.beginPath();c.roundRect(.62,.22,.36,.27,.014);c.fill()
  const g=c.createLinearGradient(0,.23,0,.48);g.addColorStop(0,'#3d6fae');g.addColorStop(.6,'#a9c1d6');g.addColorStop(1,'#33502f');c.fillStyle=g;c.fillRect(.632,.232,.336,.246)
  c.fillStyle='#5b4a45';for(let i=0;i<5;i++){c.beginPath();c.moveTo(.655+i*.058,.4);c.lineTo(.684+i*.058,.34);c.lineTo(.713+i*.058,.4);c.fill()}c.fillRect(.655,.395,.29,.035)
  dot(c,.665,.458,.008,teal);dot(c,.69,.458,.008,teal)
  dot(c,.245,.3,.062,'#2b3a9d');lines(c,['FEEL THE','FUTURE','未来を思い','描こう'],.245,.272,.017,.021,{color:'#fff',align:'center',weight:700})
  text(c,'未来を思い描こう',.64,.6,.022,{weight:700});text(c,'FEEL THE FUTURE',.86,.6,.02,{family:EN,weight:700})
  // 本文の読めない字は描かない（未確認。読めたら字を入れる）。
  c.fillStyle='rgba(40,46,110,.42)'
 })
 cell('origami',.58,.66,420,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#d8e2f4');g.addColorStop(1,'#8fb0ea');c.fillStyle=g;c.fillRect(0,0,w,h)
  text(c,'環境保護',.05,.075,.028,{weight:700,color:'#2b3ab0'})
  const bird=(px,py,s,a,f)=>{c.save();c.translate(px,py);c.scale(s,s);c.fillStyle='#5d84d6';c.beginPath();c.moveTo(-1,.1);c.lineTo(.25,-.75);c.lineTo(.45,.25);c.fill();c.fillStyle='#3f62bd';c.beginPath();c.moveTo(-1.1,.1);c.lineTo(.6,.05);c.lineTo(.1,.6);c.fill();c.fillStyle=f;c.beginPath();c.moveTo(.3,.2);c.lineTo(1.05,-.45);c.lineTo(.62,.3);c.fill();c.restore()}
  bird(.27,.2,.1,0,'#d9cf27');bird(.17,.43,.09,0,'#7fa4e4');bird(.42,.4,.09,0,'#d9cf27')
  around(c,'プラスチック・パイレーツ｜ゴー・ヨーロッパ！',.17,.43,.13,Math.PI*.95,.021,{span:-3})
  text(c,'環境保護',.42,.55,.024,{weight:700,color:'#2b3ab0'});dot(c,w-.09,.05,.018,'#23309e');dot(c,w-.045,.05,.018,'#23309e')
 })
 cell('cardboard',.13,.27,900,c=>{
  const w={color:'#fff',max:.115}
  text(c,'CARDBOARD',.0075,.03,.0185,{...w,family:EN,weight:700});c.fillStyle='#fff';c.fillRect(.0075,.034,.09,.0011)
  lines(c,['Versatile, recyclable','and biodegradable.'],.0075,.06,.0115,.0145,{...w,family:EN})
  text(c,'ボール紙',.0075,.155,.0165,{...w,weight:700});shape(c,'square',.0075,.159,.064,.0011,w.color||'#fff')
  lines(c,['様々な用途に利用でき、','リサイクル可能な生分','解性素材。'],.0075,.184,.0115,.0165,w)
 })
 // 花形の問い。めくる丸い札の表（動画 ssl0yXPweJ0 95・104・147秒）。裏の答えは置かない。
 // 数値は札の直径.38に対する 左端、日本語の[基線,行送り,大きさ]、英語の[左端,基線,行送り,大きさ]。
 for(const [name,back,ink,weight,x,[y,step,size],jp,[ex,ey,es,ez],en] of [
  ['question','#e2b41f',navy,400,.09,[.148,.026,.0225],['欧州連合の公用語は','いくつ？'],[.129,.215,.0218,.0185],['How many official','languages does','the European Union','have?']],
  ['euro','#1d1f5e','#f4efe9',700,.066,[.128,.034,.0205],['すべてのEU加盟国は','ユーロを自国の通貨として','用いている。○か×か。'],[.115,.245,.0255,.0185],['All EU members use the','Euro as their currency.','– True or false?']],
  ['motto','#efece6',navy,400,.066,[.126,.041,.0275],['欧州連合が公式に','掲げるモットーは？'],[.12,.22,.0275,.0225],['What is the','European Union’s','official motto?']]])cell(name,.38,.38,100,c=>{
  shape(c,'disc',0,0,.38,.38,back)
  jp.forEach((t,i)=>tight(c,t,x,y+i*step,size,{color:ink,weight}));en.forEach((t,i)=>tight(c,t,ex,ey+i*es,ez,{family:EN,color:ink,weight,k:.95}))
 })
 cell('leaflabel',.24,.24,100,c=>{
  shape(c,'disc',0,0,.24,.24,'#a7e2bd');lines(c,['本物の植物の','葉っぱをさわって、','対話を始めましょう。'],.045,.083,.0155,.0205,{weight:700});lines(c,['Touch a leaf of the','real plant to start','the interaction!'],.07,.158,.0125,.0155,{family:EN})
 })
 // 奥のガラスの腰に貼られた白い幾何学模様。
 cell('film',3.4,.62,260,(c,w,h)=>{
  const s=.17,rnd=(i,j)=>{const v=Math.sin(i*12.98+j*78.23)*43758.5;return v-Math.floor(v)}
  c.fillStyle='rgba(255,255,255,.8)'
  for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){
   const r=rnd(i,j),px=i*s,py=j*s;if(rnd(i+9,j)>.45+.22*j)continue
   c.beginPath()
   if(r<.2)c.arc(px+s/2,py+s/2,s*.46,0,Math.PI);else if(r<.4){c.moveTo(px,py);c.lineTo(px+s,py+s);c.lineTo(px,py+s)}
   else if(r<.6)c.arc(px,py,s,0,Math.PI/2),c.lineTo(px,py);else if(r<.8){c.moveTo(px+s/2,py);c.lineTo(px+s,py+s/2);c.lineTo(px+s/2,py+s);c.lineTo(px,py+s/2)}
   else for(let q=0;q<4;q++){const a=q*Math.PI/2;c.moveTo(px+s/2,py+s/2);c.ellipse(px+s/2+s*.22*Math.cos(a),py+s/2+s*.22*Math.sin(a),s*.22,s*.12,a,0,TAU)}
   c.fill()
  }
 })
 pack()
 let texture=null
 if(canvas){
  texture=new T.CanvasTexture(canvas)
  texture.anisotropy=mobile?2:6;texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter
 }
 return {cells,texture,used,type:record&&{runs:record.runs,glyphs,size:[canvas.width,canvas.height],missing:record.missing},release(){texture?.dispose();if(canvas){canvas.width=canvas.height=1}}}
}
