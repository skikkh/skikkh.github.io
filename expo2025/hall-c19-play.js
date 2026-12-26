// C19 の展示。反転する文字壁、四つの壁画と三つのビー玉の機構、PLAY の壁、端末、2027年の区画。
import {T,FL,TOP,F1,LID,local,plane,craft,shape,joinery,GLOW,METAL,GLOSS,RIB,WOOD,FELT,SHINE} from './hall-c19-kit.js'
import {at,cafeAt} from './hall-c19-prints.js'
import {relief,taps,part,panels} from './hall-c19-murals.js'
const H=TOP-FL,PX=200
const deg=Math.PI/180
const chaikin=(p,n=2)=>{for(;n--;){const o=[p[0]];for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];if(i)o.push([a[0]*.78+b[0]*.22,a[1]*.78+b[1]*.22]);if(i<p.length-2)o.push([a[0]*.22+b[0]*.78,a[1]*.22+b[1]*.78])}o.push(p.at(-1));p=o}return p}
const W0=6.75,S0=22.4                       // 島の東面。左端は南
const letters4=(()=>{
 const bowl=[];for(let i=0;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;bowl.push([.63+.62*Math.cos(a),1.345+.625*Math.sin(a)])}
 return {
  P:{x:4.4,color:'#c9141f',deep:'#a50d18',pts:[[0,0],[.5,0],[.5,.72],...bowl,[0,1.97]],bench:1},
  L:{x:5.9,color:'#eba51a',deep:'#d9920f',pts:[[0,0],[1.05,0],[1.05,.5],[.5,.5],[.5,1.97],[0,1.97]],bench:1},
  A:{x:7.03,color:'#38b32c',deep:'#2f9b26',pts:[[0,0],[1.62,0],[1.07,1.97],[.55,1.97]]},
  Y:{x:8.52,color:'#1668c9',deep:'#1257ab',pts:[[.57,0],[1.08,0],[1.08,.8],[1.65,1.97],[1.1,1.97],[.825,1.35],[.55,1.97],[0,1.97],[.57,.8]],bench:1}
 }
})()
const benchAt=(L,x,y)=>[W0+.45*-1-y,S0-(L.x+x)]
// 歩けない物。w,s と半径、または多角形。
export const obstacles=[
 ...['P','L','Y'].map(k=>({name:k+'の腰掛け',poly:letters4[k].pts.map(([x,y])=>benchAt(letters4[k],x,y))})),
 {name:'風車の受け皿',poly:[[.7,15.75],[1.08,15.75],[1.08,17.5],[.7,17.5]]},
 {name:'自転車の受け皿',poly:[[4.92,26.27],[4.76,25.93],[6.42,25.16],[6.58,25.5]]},
 {name:'渦巻きの受け皿',poly:[[12.5,19.25],[12.12,19.25],[12.12,17.7],[12.5,17.7]]},
 {name:'文字壁の柵',poly:[[1.05,1.25],[1.1,1.25],[1.1,3.85],[1.05,3.85]]},
 ...[18.9,16.7,14.5].map((s,i)=>({name:'端末'+(i+1),poly:[[8.6,s-.95],[9.12,s-.95],[9.12,s+.95],[8.6,s+.95]]})),
 {name:'男女の像の台',poly:[[22.82,6.84],[22.16,7.21],[21.52,7.18],[20.66,6.22],[19.43,5.81],[18.98,5.2],[19.23,4.48],[20.8,4.55],[22.14,5.43]]},
 {name:'青い像',w:12.3,s:6.15,r:.3},{name:'赤い像',w:9.15,s:6.2,r:.3},
 {name:'スタンプの棚',poly:[[17.35,13.2],[18.03,13.9],[18.36,13.58],[17.68,12.88]]},
 {name:'二つの旗',w:16.42,s:11.79,r:.36}
]
// 5×7 の反転板。写真の一場面で読める文字だけを持つ。
const glyph={A:'01110100011000111111100011000110001',B:'11110100011000111110100011000111110',C:'01111100001000010000100001000001111',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',F:'11111100001000011110100001000010000',G:'01111100001000010011100011000101111',H:'10001100011000111111100011000110001',I:'11111001000010000100001000010011111',K:'10001100101010011000101001001010001',M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',P:'11110100011000111110100001000010000',R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',L:'10000100001000010000100001000011111',X:'10001010100010000100001000101010001',Y:'10001010100010000100001000010000100','.':'00000000000000000000000000110001100','-':'00000000000000011111000000000000000'}

// 2027年の区画の記章三種。来場写真から取った輪郭で、円の半径を1とする。
const marks={
 togetherK:[[[-.23,.42],[-.28,.37],[-.33,.11],[-.5,-.05],[-.48,-.28],[-.45,-.33],[-.4,-.36],[-.14,-.36],[-.1,-.35],[-.08,-.31],[-.09,-.25],[-.25,-.12],[-.27,-.09],[-.26,-.04],[-.22,0],[-.15,.01],[-.1,-.01],[-.07,-.06],[.02,-.33],[.07,-.36],[.12,-.36],[.17,-.32],[.16,-.27],[0,-.12],[-.02,-.1],[-.01,-.03],[.04,0],[.1,0],[.3,-.15],[.35,-.15],[.39,-.12],[.4,-.07],[.37,-.03],[.32,-.02],[-.19,.05],[-.23,.07],[-.28,.11],[-.28,.17],[-.11,.33],[-.11,.38],[-.14,.41],[-.18,.43]]],
 powerK:[[[-.26,.41],[-.29,.38],[-.31,.34],[-.31,.09],[-.18,-.04],[-.16,-.12],[-.17,-.15],[-.31,-.27],[-.31,-.36],[-.28,-.38],[-.22,-.38],[-.08,-.26],[-.03,-.25],[.03,-.27],[.15,-.4],[.2,-.41],[.46,-.19],[.47,-.12],[.45,-.09],[.38,-.08],[.21,-.21],[-.04,-.2],[-.09,-.16],[-.11,-.11],[-.06,-.04],[.21,.01],[.26,.05],[.27,.34],[.23,.38],[-.03,.39],[-.07,.37],[-.08,.34],[-.07,.28],[.07,.12],[.06,.05],[.02,.02],[-.05,.03],[-.1,.08],[-.16,.37],[-.22,.41]]],
 innov:[[[.32,.03],[.29,.02],[.18,-.11],[.08,-.1],[.05,-.1],[.27,-.29],[.33,-.31],[.36,-.3],[.4,-.25],[.4,-.05],[.38,.01]],[[.38,.21],[.35,.23],[.3,.23],[.15,.07],[.1,.06],[.07,.07],[.04,.11],[-.03,.36],[-.06,.39],[-.11,.39],[-.14,.37],[-.16,.34],[-.16,.3],[-.02,.17],[-.01,.1],[-.06,.05],[-.11,.03],[-.27,.16],[-.32,.16],[-.36,.12],[-.36,.05],[-.27,-.03],[-.21,-.1],[-.24,-.17],[-.35,-.29],[-.36,-.31],[-.35,-.37],[-.28,-.39],[-.23,-.35],[-.17,-.08],[-.13,-.03],[-.09,-.01],[-.05,-.01],[.06,-.1],[.1,-.1],[.09,.01],[.36,.11],[.39,.15]]]
}

export function exhibits({body,props,letters,murals,screens,blueBend,greyBend,turn,ab2,mascotBend}){
 const wall=(a,b,k=props)=>craft(k,plane(a,b))
 const orb=(f,k,color,x,y,z,r,kind=GLOSS,n=16,turn=null)=>k.add(new T.SphereGeometry(1,n,Math.round(n*.7)).scale(...r),f.at(x,y,z,turn),color,kind)
 const patch=(f,k,color,pts,z,kind)=>k.add(new T.ShapeGeometry(shape(pts)),f.at(0,0,z),color,kind)
 const put=(f,k,color,x,y,w,h,z,name,p)=>f.print(k,color,x,y,w,h,z,at(name,p))
 // 曲がる壁の紙面。紙の右端を曲線の終わりから gap だけ離す。
 const bend=(k,color,line,gap,w,y,h,name)=>{
  const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const end=len.at(-1)-gap,from=end-w,u=at(name),pos=d=>{let i=1;while(i<len.length-1&&len[i]<d)i++;const t=(d-len[i-1])/(len[i]-len[i-1]),a=line[i-1],b=line[i],l=len[i]-len[i-1],n=[(b[1]-a[1])/l*.006,-(b[0]-a[0])/l*.006];return [a[0]+(b[0]-a[0])*t+n[0],a[1]+(b[1]-a[1])*t+n[1]]}
  const cut=[from,...len.filter(d=>d>from+.01&&d<end-.01),end]
  for(let i=1;i<cut.length;i++){
   const a=pos(cut[i-1]+1e-5),b=pos(cut[i]-1e-5),s=u[0]+u[2]*(cut[i-1]-from)/w,t=u[0]+u[2]*(cut[i]-from)/w,v0=1-u[1]-u[3],v1=1-u[1]
   k.face(color,[[...a,FL+y],[...b,FL+y],[...b,FL+y+h],[...a,FL+y+h]],0,[[s,v0],[t,v0],[t,v1],[s,v1]])
  }
 }
 // 一行の文字を円に沿わせる。
 const around=(f,color,x,y,r,h,name,from,sweep,z=.006)=>{
  const u=at(name),n=40
  for(let i=0;i<n;i++){
   const p=(k,q)=>{const a=from-sweep*k/n;const m=new T.Vector3(x+Math.cos(a)*q,y+Math.sin(a)*q,z).applyMatrix4(f.base);return m}
   const q=[p(i,r),p(i+1,r),p(i+1,r+h),p(i,r+h)].map(m=>f.site(m)),s=u[0]+u[2]*i/n,t=u[0]+u[2]*(i+1)/n
   letters.face(color,q,0,[[s,1-u[1]-u[3]],[t,1-u[1]-u[3]],[t,1-u[1]],[s,1-u[1]]])
  }
 }

 function lobby(){
  const NV='#0d3c78',BU='#3565c8',RD='#d2202e',WH='#ece8e2',SL='#33527c',LB='#4a74bf'
  const paint=(f,ox,list)=>list.forEach(([c,p],i)=>patch(f,body,c,p.map(([x,y])=>[ox+x/PX,H-y/PX]),.003+i*.0022))
  const n=wall([12.72,.42],[7.72,.42])
  // 左の 2.35m は写真の外。帯の線をそのまま延ばした推定。
  paint(n,2.35,[[NV,[[-470,0],[530,0],[530,612],[-470,612]]],[WH,[[-470,0],[122,0],[95,90],[68,200],[62,201],[-470,121]]],[RD,[[122,0],[235,0],[530,107],[530,272],[62,201],[95,90]]],[WH,[[235,0],[530,0],[530,107]]],
   [WH,[[-470,192],[52,270],[45,340],[45,408],[-470,416]]],[RD,[[52,270],[530,312],[530,400],[45,408],[45,340]]],[RD,[[-470,416],[45,408],[50,518],[-470,566]]],[BU,[[45,408],[530,400],[530,476],[50,518]]],[WH,[[205,612],[530,542],[530,612]]]])
  const text=(f,ox,color,name,x,y,w,h,rot=0)=>{
   const [,,du,dv]=at(name),X=ox+x/PX,Y=H-y/PX,W=w/PX,Q=h/PX,u=at(name),c=Math.cos(rot),s=Math.sin(rot)
   const q=[[0,-Q],[W,-Q],[W,0],[0,0]].map(([a,b])=>f.site(new T.Vector3(X+a*c-b*s,Y+a*s+b*c,.026).applyMatrix4(f.base)))
   letters.face(color,q,0,[[u[0],1-u[1]-dv],[u[0]+du,1-u[1]-dv],[u[0]+du,1-u[1]],[u[0],1-u[1]]])
  }
  text(n,2.35,RD,'kilim',86,104,82,82,-.05);text(n,2.35,RD,'pirot',184,108,164,74,-.13)
  text(n,2.35,RD,'house',72,312,88,72);text(n,2.35,RD,'sirogojno',168,312,178,66,-.02)
  text(n,2.35,BU,'tower',52,414,108,82);text(n,2.35,BU,'fortress',166,420,178,72,.045)
  const e=wall([7.72,.42],[7.72,4.8])
  const clip=[[LB,[[0,0],[690,0],[690,180],[533,180],[533,612],[0,612]]],[LB,[[690,0],[876,0],[876,188],[690,188]]],
   [WH,[[0,0],[62,0],[97,42],[74,84],[56,128],[0,107]]],[RD,[[0,107],[56,128],[40,190],[30,270],[0,268]]],[SL,[[97,42],[130,0],[262,0],[438,180],[350,180]]],
   [RD,[[458,182],[528,130],[690,130],[690,188],[533,188],[533,250]]],[SL,[[458,185],[533,250],[533,296],[458,255]]],[WH,[[458,255],[533,296],[533,360],[458,345]]],[SL,[[458,380],[533,372],[533,388],[458,398]]],
   [SL,[[690,0],[735,0],[722,188],[690,188]]],[WH,[[738,0],[876,0],[876,130],[846,102],[800,84],[735,78]]],[SL,[[846,188],[876,132],[876,188]]],
   [WH,[[0,440],[396,440],[396,446],[0,482]]],[SL,[[0,482],[533,408],[533,445],[0,546]]],[WH,[[0,548],[24,542],[32,576],[42,612],[0,612]]],
   [WH,[[395,474],[533,447],[533,522],[447,580],[420,546],[404,510]]],[SL,[[447,580],[533,522],[533,612],[360,612]]],
   [SL,[[845,188],[876,188],[876,612],[845,612]]],[WH,[[845,300],[876,312],[876,356],[845,350]]],[RD,[[845,440],[876,452],[876,600],[845,600]]]]
  paint(e,0,clip)
  put(e,letters,RD,2.66,H-.84,.2,.08,.04,'entrance')
  const sc=wall([7.72,.42],[7.72,4.8],screens)
  e.box('#08080a',1.1,1.515,.055,2.17,1.33,.08,GLOSS);e.box('#0c0c0f',2.235,1.52,.04,.1,1.28,.08);sc.print(screens,'#101820',.035,.865,2.13,1.3,.1,at('tv'))
  const s=wall([7.72,4.8],[12.72,4.8])
  paint(s,0,[[NV,[[0,0],[1000,0],[1000,612],[0,612]]],[WH,[[0,0],[96,0],[0,150]]],[RD,[[158,0],[500,0],[548,60],[583,138],[118,281],[80,215],[36,172],[8,152]]],[WH,[[0,160],[36,172],[80,215],[118,281],[0,318]]],
   [BU,[[500,0],[1000,0],[1000,22],[583,138],[548,60]]],[RD,[[0,337],[130,302],[140,358],[0,372]]],[WH,[[130,302],[612,197],[631,258],[638,312],[140,358]]],[RD,[[612,197],[1000,108],[1000,280],[638,312],[631,258]]],
   [WH,[[0,394],[145,390],[142,436],[0,424]]],[BU,[[145,390],[642,386],[640,440],[635,485],[142,436]]],[WH,[[642,386],[1000,382],[1000,518],[635,485],[640,440]]],
   [RD,[[0,452],[138,478],[110,530],[62,585],[36,612],[0,612]]],[BU,[[138,478],[610,575],[600,594],[160,612],[36,612],[62,585],[110,530]]],[RD,[[610,575],[724,592],[600,596]]]])
  text(s,0,RD,'uvac',206,176,184,36,.35);text(s,0,RD,'bird',398,92,112,80,.3);text(s,0,WH,'felix',206,308,220,38,.12);text(s,0,WH,'mosaic',456,264,96,42,.06)
  text(s,0,RD,'vinca',640,212,206,92,.13);text(s,0,RD,'figure',864,166,82,104,.03);text(s,0,BU,'ramonda',210,394,216,40,-.02);text(s,0,BU,'flower',456,392,84,74)
  text(s,0,WH,'studenica',652,392,196,88,-.03);text(s,0,WH,'church',856,396,118,104)
  // 開いたままの紺の扉と、昇降機の扉
  const leaf=wall([7.55,4.6],[6.62,4.86]);leaf.box('#0b2b56',.48,1.05,0,.95,2.1,.05,GLOSS);leaf.box('#b9bcc0',.08,1.1,.03,.1,.32,.02,METAL);leaf.disc('#c01c26',.08,1.12,.045,.02,.01)
  const lift=wall([13.9,4.45],[13.9,2.45]);lift.box('#8d9298',.65,1.05,.02,.98,2.1,.04,METAL);lift.box('#3c3f44',.65,1.05,.045,.012,2.1,.01);lift.box('#c8cbce',1.32,1.12,.02,.1,.26,.03,METAL)
  const mark=wall([12.72,4.8],[12.72,2.45]);mark.disc('#f0ede8',.17,1.72,.012,.1,.012);mark.box('#c01c3a',.17,1.72,.02,.09,.13,.006)
 }
 function flipWall(){
  const f=wall([.4,1.05],[.4,4.0]),tile=.0262
  const tileAt=(c,x,y,z,r,k)=>props.face(c,[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]].map(([a,b])=>f.site(new T.Vector3(a,b,z).applyMatrix4(f.base))),k)
  f.box('#0a2a5c',1.475,1.53,.012,2.95,3.0,.024)
  for(let i=1;i<9;i++){f.box('#06183a',i*.3277,1.53,.026,.006,2.94,.004);f.box('#06183a',1.475,.06+i*.3277,.026,2.95,.006,.004)}
  for(let i=0;i<460;i++){const x=((i*47)%112)*tile+.02,y=((i*83)%111)*tile+.08;tileAt(i%3?'#12386f':'#0d3164',x,y,.027,tile*.43)}
  const rows=['PLAY IS','TRAINING','FOR THE','UNEXPECTED.','-','MARC','BEKOFF']
  rows.forEach((t,j)=>{let x=.56;const y=2.5-j*.25;for(const c of t){const g=glyph[c];if(g)for(let k=0;k<35;k++)if(g[k]==='1')tileAt('#e9ebee',x+(k%5)*tile,y-Math.floor(k/5)*tile,.03,tile*.45,GLOW);x+=tile*6}})
  const post=(w,s)=>{const p=wall([w,s-.01],[w,s+.01]);p.rod('#c9ccd0',.01,.5,0,.022,1,METAL);p.rod('#33363c',.01,.012,0,.16,.024,METAL,[0,0,0],.17,22)}
  post(1.075,1.32);post(1.075,3.78);const belt=wall([1.075,1.32],[1.075,3.78]);belt.box('#1a56c4',1.23,.93,0,2.44,.05,.008)
 }
 function emblem(){
  const f=wall([7.6,.42],[.4,.42]),NV='#0a1d3a'
  body.wall(NV,[7.6,.426],[.4,.426],FL,TOP)
  put(f,letters,NV,1.5,.72,1.13,1.68,.012,'serbia')
  const k=.75/365,cx=3.55,cy=1.62,p=pts=>shape(pts.map(([x,y])=>[(x-941)*k,(522-y)*k]))
  f.ring('#d9b98a',cx,cy,.03,.75,.012,GLOSS,72)
  const piece=(c,pts,z,d=.018)=>f.plate(c,p(pts),cx,cy,z,d,GLOSS)
  piece('#d92436',[[850,292],[905,222],[960,213],[1010,240],[1080,320],[1140,370],[1240,418],[1190,423],[1130,410],[1030,370],[940,320]],.03)
  piece('#edb32a',[[1122,322],[1170,288],[1190,300],[1200,350],[1215,385],[1250,405],[1230,412],[1190,395],[1150,350]],.05)
  piece('#2c86d6',[[598,505],[605,450],[640,370],[700,325],[760,313],[850,322],[960,355],[1090,400],[1230,425],[1180,455],[1080,480],[960,487],[850,480],[740,468],[650,475]],.014)
  piece('#a9cfb8',[[693,492],[800,505],[950,508],[1080,495],[1230,430],[1160,520],[1080,610],[1000,645],[930,640],[850,600],[770,535]],.034)
  piece('#6f9d93',[[620,648],[603,590],[605,540],[625,505],[660,497],[700,510],[775,565],[700,575],[640,605]],.044)
  piece('#6a3f97',[[635,650],[660,610],[720,592],[800,585],[850,620],[930,670],[980,685],[1040,675],[1100,625],[1160,540],[1225,440],[1200,530],[1120,700],[1050,790],[980,820],[880,825],[780,795],[700,740],[645,685]],.012)
  piece('#3f9b57',[[1228,450],[1240,520],[1253,570],[1245,615],[1215,640],[1158,653],[1180,570],[1210,490]],.05)
 }
 function panelsAll(){
  const yellow=wall([.7,4.15],[.7,6.95]);put(yellow,letters,[.93,.64,.07],.2,.03,2.4,2.91,.006,'life')
  const red=wall([.7,13.05],[.7,15.05]);put(red,letters,[.83,.025,.085],.08,.72,1.84,1.626,.006,'shine')
  bend(letters,[.0,.27,.86],blueBend,.22,1.95,.7,1.72,'grow');bend(letters,[.79,.80,.81],greyBend,.18,1.72,.86,1.267,'enjoy')
  const mural=(name,a,b)=>{
   const f=wall(a,b),W=panels[name][1],w=f.width,k=w/W/PX,q=([x,y])=>[x*k,H-y/PX]
   f.print(murals,'#8a8076',0,0,w,H,.008,part(name))
   const set=relief[name]
   set.bands.forEach(([c,p,t,d],i)=>f.band(c,(name==='blue'&&i===0?p:chaikin(p.map(o=>o.slice()),1)).map(q),t/PX,d,.01))
   for(const [c,x,y,r,d]of set.discs)f.disc(c,x*k,H-y/PX,.01+d/2,r/PX,d,GLOSS,32)
   for(const [c,x,y,r,t]of set.rings)f.ring(c,x*k,H-y/PX,.03,r/PX,t/PX,GLOSS,48,7)
   for(const [x,y,r]of taps[name]??[])f.ring(name==='white'?'#dcdfdb':name==='red'?'#6d5146':'#c8c3b9',x*k,H-y/PX,.035,r/PX,.018,GLOSS,36,7)
   // 赤い段々の縁
   for(const [c,p0,p1,p2,p3]of set.steps??[]){
    const n=8,up=[],T0=9
    up.push(p0);for(let i=0;i<=n;i++){const x=p1[0]+(p2[0]-p1[0])*i/n,y=p1[1]+(p2[1]-p1[1])*i/n;if(i)up.push([x,p1[1]+(p2[1]-p1[1])*(i-1)/n]);up.push([x,y])}up.push(p3)
    const low=[p3,p2,p1,p0].map(([x,y])=>[x,y+T0])
    f.plate(c,shape([...up,...low].map(q)),0,0,.01,.03,GLOSS)
   }
   return {f,q}
  }
  const y=mural('yellow',[.7,6.95],[.7,13.05]),[hx,hy]=y.q([45,134])
  y.f.ring('#e0b213',hx,hy,.09,.17,.035,GLOSS,36,9);y.f.disc('#34386f',hx,hy,.05,.15,.05);y.f.tube('#e0b213',[[hx,hy,.13],[hx+.3,hy+.005,.1],[hx+.56,hy,.06]],.014,GLOSS)
  for(let i=0;i<46;i++){const a=i*2.4,r=.13*Math.sqrt(i/46);y.f.ball(['#4b4f9a','#a5a3cf','#2d3468'][i%3],hx+Math.cos(a)*r,hy+Math.sin(a)*r,.085,.013,GLOSS,6)}
  mural('red',[.7,17.2],[.7,23.4]);
  {const e=wall(blueBend[0],blueBend[3]),P=(x,y)=>[(x-1605)/327,(1130-y)/327],pink='#d8305f',spot=(x,y,r)=>e.disc(pink,...P(x,y),.03,r/327,.03,GLOSS,24)
   for(const [x,y,r]of [[1640,600,46],[1700,590,44],[1738,650,40],[1690,680,44],[1640,672,34],[1700,850,22]])spot(x,y,r)
   e.band(pink,chaikin([[1650,650],[1706,700],[1716,770],[1700,850]],2).map(q=>P(...q)),.07,.028,.012);e.ring('#13213a',...P(1690,870),.016,90/327,.0025,0,48,4)
   e.plate(pink,shape(chaikin([[1606,1128],[1612,1062],[1668,1040],[1736,1066],[1800,1128]],2).map(q=>P(...q))),0,0,.012,.02,GLOSS)
   e.plate('#e9dfcd',shape(chaikin([[1606,1040],[1606,770],[1640,760],[1668,830],[1650,930],[1680,1010],[1640,1036]],2).map(q=>P(...q))),0,0,.006,.012,GLOSS)}
  mural('blue',[6.0,25.76],[11.63,23.16]);mural('white',[12.5,18.3],[12.5,11.3])
  // 壁画の足元の小さな軌道（赤・青・白）
  const r=wall([.7,17.2],[.7,23.4]);r.box('#8c1420',.95,.32,.09,1.5,.05,.07,GLOSS,.2);r.box('#c8a46c',.35,.2,.1,.62,.07,.09,0,.12);r.disc('#c4142c',.52,.42,.12,.07,.14);r.disc('#d8d8d6',1.05,.5,.13,.08,.16);r.disc('#c4142c',1.35,.36,.13,.05,.14);r.disc('#d8d8d6',1.52,.45,.12,.045,.12)
  const b=wall([6.0,25.76],[11.63,23.16]);b.box('#c8a46c',1.2,.42,.09,1.5,.06,.08,0,.08);b.box('#26282d',.45,.34,.09,.8,.05,.09,METAL,.1);b.plate('#e8e4da',shape([[0,0],[.26,0],[.26,.36],[0,.3]]),2.05,.42,.06,.012);b.disc('#c9ccd0',2.2,.6,.09,.05,.06,METAL)
  const w=wall([12.5,18.3],[12.5,11.3]);w.box('#dfe1e2',1.35,.34,.09,1.35,.05,.09,GLOSS,.05);w.box('#c8a46c',2.2,.28,.1,.5,.06,.08)
  // 白い壁画の右に続く無地の起伏
  const plain=wall([12.5,11.3],[12.5,10.25]);for(let j=0;j<16;j++)plain.tube(j%2?'#7e8182':'#9a9d9e',[[0,.3+j*.17,.004],[.3,.36+j*.165+.05*Math.sin(j),.004],[.68,.28+j*.175,.004],[1.05,.33+j*.17,.004]],.006,0,false,4)
 }
 function quad(xl,tl,bl,xr,tr,br,width){
  const hl=bl-tl,hr=br-tr
  return (x,y)=>{const a=(x-xl)/(xr-xl),u=a*hl/(hr*(1-a)+a*hl),t=tl+(tr-tl)*a,b=bl+(br-bl)*a;return [u*width,H*(b-y)/(b-t)]}
 }
 function trough(f,x,w,color,face,beads){
  const r=.185
  f.rod(color,x+r,r,.19,r,.34,GLOSS,[Math.PI/2,0,0],r,28);f.box(color,x+r+(w-r)/2,r,.19,w-r,r*2,.34,GLOSS)
  f.disc(face,x+r,r,.366,r*.98,.012,GLOSS,30);f.box('#1c1d22',x+r+(w-r)/2,r*2-.002,.19,w-r-.06,.01,.27)
  for(let i=0;i<beads;i++)f.ball(['#3b3f8f','#9a95c9','#b03b52','#dfe3f0'][i%4],x+r+.08+((i*.618)%1)*(w-r-.18),r*2+.004,.08+((i*.377)%1)*.22,.014,GLOSS,6)
 }
 const cube=(f,color,[x,y],s=.06,d=s)=>f.box(color,x,y,d/2,s,s,d,GLOSS)
 function wind(){
  const f=wall([.7,15.05],[.7,17.2]),wood='#c39a63',sand='#dcc391',grey='#33383f',red='#c4182a',white='#d6d8da'
  f.box(white,1.27,2.92,.06,1.02,.07,.11,GLOSS);f.box(wood,1.27,2.86,.06,1.0,.055,.1)
  // 風車
  const mx=1.24,my=2.38;f.disc(sand,mx,my,.16,.075,.05);f.disc('#a97d49',mx,my,.19,.03,.02);f.rod('#8d9298',mx,my,.08,.015,.16,METAL,[Math.PI/2,0,0])
  for(let i=0;i<4;i++){const a=(27+i*90)*deg,c=Math.cos(a),s=Math.sin(a),P=(l,o)=>[mx+c*l-s*o,my+s*l+c*o];const q=P(.26,0);f.box(sand,q[0],q[1],.16,.4,.022,.018,0,a);const e=P(.27,.052);f.box(sand,e[0],e[1],.16,.34,.01,.012,0,a);for(let j=0;j<7;j++){const t=P(.12+j*.052,.026);f.box(sand,t[0],t[1],.16,.01,.062,.012,0,a)}for(const o of [.018,.036]){const t=P(.27,o);f.box(sand,t[0],t[1],.158,.33,.005,.008,0,a)}}
  f.ring('#7a8f92',mx+.06,my+.02,.24,.5,.004,GLOSS,56,4);f.arc(grey,mx,my,.1,.5,.02,2.3,1.9,METAL);f.arc(white,mx,my,.09,.55,.012,1.9,.9)
  f.box(grey,1.42,2.74,.2,.82,.05,.03,METAL,-.12);f.arc(grey,1.42,2.72,.2,.2,.012,.1,2.9,METAL,16);f.box(grey,1.45,1.98,.2,.88,.05,.03,METAL,-.03)
  f.box(red,1.84,2.3,.13,.13,.24,.16,GLOSS,.18);f.box(wood,1.9,2.34,.13,.05,.22,.14,0,.18)
  for(let i=0;i<5;i++)f.tube('#1b1c20',[[1.66,2.5+i*.012,.14+i*.02],[2.0,2.46+i*.012,.15+i*.02],[2.3,2.42+i*.012,.13+i*.02]],.003,METAL,false,4)
  // 三つの車輪
  const wheel=(c,x,y,r,z,n)=>{f.ring(c,x,y,z,r,.016,GLOSS,44,7);f.ring(c,x,y,z,r*.88,.006,GLOSS,40,5);f.disc('#b98c52',x,y,z+.02,r*.13,.05);f.ring(c,x,y,z,r*.28,.008,GLOSS,20,5);for(let i=0;i<n;i++){const a=i*2*Math.PI/n;f.box(c,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,z,r*.62,.014,.012,GLOSS,a);f.box(c,x+Math.cos(a+.1)*r*.94,y+Math.sin(a+.1)*r*.94,z+.025,.045,.02,.035,GLOSS,a)}}
  wheel(red,.95,1.48,.38,.17,14);wheel(white,1.68,1.8,.25,.13,12);wheel(white,1.68,1.15,.26,.13,12)
  f.ring('#7a8f92',1.05,1.48,.27,.43,.004,GLOSS,56,4);f.arc(red,.95,1.48,.1,.42,.02,1.4,2.2,GLOSS)
  for(const [x,y,w]of [[1.05,1.93,.8],[1.2,.93,1.0]]){f.box(grey,x,y,.2,w,.045,.03,METAL,-.03)}
  for(const [x,y]of [[.72,2.66],[1.95,2.6],[.78,2.12],[1.95,2.12],[1.1,1.98],[.5,1.48],[1.5,1.48],[1.2,.98],[1.75,.92],[2.02,.98]])f.rod('#aeb2b6',x,y,.12,.013,.24,METAL,[Math.PI/2,0,0],.013,10)
  // 段々の角材
  f.box(white,.46,1.25,.12,.36,.2,.22,GLOSS);f.box(wood,.52,1.356,.12,.24,.012,.21);f.box('#d8dadb',.18,1.25,.04,.11,.11,.07,GLOSS);f.box('#1d9a86',.18,1.25,.078,.075,.07,.004,GLOW);f.box(white,.26,1.12,.09,.12,.09,.15,GLOSS)
  f.box(red,.55,1.0,.12,.42,.07,.2,GLOSS,-.12);f.box('#4a5058',.86,.96,.12,.34,.11,.2,GLOSS,-.1);f.box(red,.25,.92,.17,.44,.08,.16,GLOSS,-.42);f.box(wood,.27,.96,.17,.43,.03,.15,0,-.42);f.box(wood,.52,.83,.15,.42,.09,.14,0,-.42);f.box(white,.69,.76,.15,.09,.12,.15,GLOSS);f.box(white,.88,.72,.1,.05,.22,.16,GLOSS,-.2)
  for(const [c,p]of [[white,[.4,.64]],[red,[.55,.55]],[white,[1.24,.64]],[white,[1.77,.5]],[white,[.06,.36]]])cube(f,c,p,.08)
  f.box(white,.87,.3,.12,1.02,.07,.16,GLOSS,.02);f.box(wood,.87,.25,.12,1.0,.05,.15,0,.02);f.box(red,.36,.27,.12,.05,.13,.17,GLOSS)
  trough(f,.78,1.7,'#c9ccd0','#c4182a',26)
  const g=wall([.7,13.05],[.7,15.05]);g.box('#2c3036',1.62,.92,.13,.76,.1,.2,GLOSS);g.disc('#9ea2a7',1.27,.92,.13,.075,.22,GLOSS);cube(g,'#aeb2b6',[1.42,.56],.07);cube(g,'#aeb2b6',[1.82,.4],.09)
 }
 function bicycle(){
  const f=wall([4.1,26.64],[6.0,25.76]),q=quad(830,232,1338,1290,375,1212,f.width),wood='#c8a46c',blue='#1a45c8',white='#e0e2e3',grey='#6d747b'
  for(const [c,x,y,s]of [[white,870,373,.05],[white,1036,370,.035],[wood,904,438,.075],[blue,987,451,.05],[blue,1108,467,.045],[blue,925,518,.07],[white,995,517,.05],[white,865,545,.05],[wood,992,661,.07],[white,907,693,.06],[blue,1085,700,.065],[wood,1125,742,.075],[wood,1058,767,.06],[blue,1115,799,.045],[white,1030,802,.06],[blue,911,1192,.07],[wood,1010,1079,.07]])cube(f,c,q(x,y),s,.05)
  for(const [c,x,y,r]of [[blue,924,614,.075],[white,1050,654,.03],[blue,987,750,.045],[wood,951,819,.065],[white,886,857,.042],[white,1098,852,.03],[white,1187,559,.04],[white,1145,1056,.042],[white,968,1230,.045],[white,1202,1145,.03]]){const [a,b]=q(x,y);f.disc(c,a,b,.03,r,.05)}
  {const [a,b]=q(1022,562);f.plate(wood,shape([[-.17,-.035],[.17,-.035],[.1,.035],[-.1,.035]]),a,b,0,.09);const [c,d]=q(881,1095);f.plate(wood,shape([[-.035,-.15],[.035,-.12],[.035,.12],[-.035,.15]]),c,d,0,.09);const [i,j]=q(1205,380);f.plate(wood,shape([[-.12,-.03],[.12,-.03],[.07,.03],[-.07,.03]]),i,j,0,.09)}
  // 青い操作台と昇降機
  const [ax,ay]=q(865,910),[bx]=q(1040,908);f.box(blue,(ax+bx)/2,ay,.14,bx-ax,.12,.22,GLOSS);f.disc(white,ax,ay,.14,.08,.23,GLOSS);{const [x,y]=q(958,909);f.box('#e4e6e8',x,y,.255,.09,.08,.01,GLOSS);f.box('#1d9a86',x,y,.262,.066,.056,.004,GLOW)}
  {const [x,y]=q(980,958);f.box(blue,x,y,.17,.5,.05,.12,GLOSS);const [c,d]=q(1110,970);f.box(wood,c,d,.17,.68,.045,.09,0,.03);f.box('#22252a',c,d-.05,.17,.7,.02,.06,METAL)}
  const [ex,top]=q(1212,500),[,low]=q(1212,965);for(const o of [-.045,.045])f.box('#aab0b6',ex+o,(top+low)/2,.14,.018,top-low,.03,METAL);f.box('#2a2d33',ex-.09,(top+low)/2,.1,.02,top-low,.04,METAL)
  for(let i=0;i<14;i++){const y=low+.08+i*(top-low-.12)/14;f.box(i%2?'#d9dcdf':blue,ex,y,.165,.1,.012,.02,GLOSS);f.box('#2a2d33',ex,y,.1,.16,.016,.05,METAL)}
  f.disc(white,ex-.12,top+.03,.14,.1,.16,GLOSS);f.box(white,ex,top+.03,.14,.22,.2,.16,GLOSS)
  for(const y of [q(1212,728)[1],low]){for(const o of [-.09,.07]){f.disc(blue,ex+o,y,.19,.055,.07);f.ring('#15171b',ex+o,y,.23,.05,.008,METAL,24,5)}f.box('#2a2d33',ex,y,.13,.3,.035,.06,METAL)}
  f.ring('#7a8f92',ex-.02,(top+low)/2+.45,.27,.3,.004,GLOSS,40,4);for(const [x,y]of [[1180,592],[1275,602],[1180,856],[1275,856],[1230,430],[1230,1020]]){const [a,b]=q(x,y);f.rod('#b5b9bd',a,b,.13,.011,.26,METAL,[Math.PI/2,0,0],.011,9)}
  {const [a,b]=q(1290,520);f.box(blue,a-.1,b+.02,.13,.42,.022,.07,GLOSS,-.05)}
  const g=wall([4.1,26.64],[6.4,25.578]);trough(g,.72,1.78,white,'#1a45c8',20)
 }
 function spiral(){
  const f=wall([12.5,20.4],[12.5,18.3]),q=quad(141,82,492,308,135,457,f.width),wood='#c8a46c',white='#e4e5e6'
  const spots=[[120,40,0],[150,52,1],[200,30,1],[70,75,2],[95,95,1],[160,88,0],[215,70,0],[60,130,0],[110,140,1],[185,120,2],[240,118,0],[80,175,1],[140,170,0],[205,165,1],[120,205,2],[230,180,0],[70,215,0],[170,215,1],[100,300,0],[180,318,1],[240,330,0],[140,340,2],[210,360,0],[90,372,1]]
  for(const [x,y,k]of spots){const X=x/270*f.width*.86+.08,Y=2.92-y/375*2.7;if(X>.5&&X<1.35&&Y>.75&&Y<1.35)continue;k===2?f.disc(white,X,Y,.025,.04,.05):cube(f,k?wood:white,[X,Y],k?.075:.055,.05)}
  f.box(white,1.2,2.42,.08,.34,.045,.1,GLOSS);f.box(wood,1.25,2.38,.08,.3,.04,.09)
  // 渦巻き球、漏斗、木のばね軌道
  const [sx,sy]=q(222,342);f.ball('#2c3036',sx,sy,.17,.125,GLOSS,26);const pts=[];for(let i=0;i<=54;i++){const a=i*.42,r=.012+i*.0021;const z=Math.sqrt(Math.max(0,.128**2-r*r));pts.push([sx+Math.cos(a)*r,sy+Math.sin(a)*r,.17+z])}f.tube('#d9dcdd',pts,.006,GLOSS,false,5)
  f.ball(white,sx+.17,sy+.0,.16,.1,GLOSS,20);f.ball(white,sx+.18,sy-.1,.15,.085,GLOSS,18);for(let i=0;i<5;i++)f.rod(white,sx+.15,sy+.13+i*.035,.16,.07+i*.012,.018,GLOSS,[0,0,0],.074+i*.012,24);f.box(white,sx+.2,sy+.33,.13,.2,.035,.05,GLOSS,.3)
  const [rx,ry]=q(256,340);f.box(wood,rx+.08,ry-.02,.16,.46,.065,.11,0,.06);for(let i=0;i<6;i++)f.arc(white,rx-.05+i*.055,ry+.01,.16,.032,.007,0,Math.PI,GLOSS,10);f.ball(white,rx+.33,ry+.07,.16,.032);f.box(white,rx+.36,ry-.08,.15,.2,.09,.17,GLOSS);cube(f,wood,[rx+.03,ry+.17],.09)
  f.box(white,.42,q(175,334)[1],.14,.62,.1,.22,GLOSS);f.disc(white,.12,q(175,334)[1],.14,.07,.23,GLOSS);f.box('#e4e6e8',sx+.05,sy+.52,.04,.1,.1,.07,GLOSS);f.box('#c22b30',sx+.05,sy+.52,.078,.072,.066,.004,GLOW)
  // 白い昇降機と受け箱
  f.box(white,1.86,1.72,.07,.17,2.0,.11,GLOSS);for(let i=0;i<34;i++)f.box(i%2?'#b9bdc0':'#f2f3f3',1.86,.86+i*.055,.135,.1,.022,.03,GLOSS);f.box(white,1.8,.62,.14,.4,.34,.26,GLOSS);f.box('#565b62',1.8,.796,.14,.32,.006,.2);f.box(white,1.78,.36,.09,.16,.24,.14,GLOSS)
  const g=wall([12.5,20.4],[12.5,17.7]);trough(g,1.15,1.52,'#c9ccd0','#dadcde',18)
 }
 function island(){
  // 壁面を縦の細い列に分け、文字の凹みを避けて塗る。文字の辺に列の端をそろえる。
  const len=S0-5.9,f=wall([W0,S0],[W0,5.9]),cream=[.90,.80,.69]
  const holes=Object.values(letters4).map(L=>L.pts.map(([x,y])=>[L.x+x,y]))
  const hill=(x,list)=>{for(let i=1;i<list.length;i++)if(x<=list[i][0]){const [a,b]=list[i-1],[c,d]=list[i],t=(x-a)/(c-a),k=t*t*(3-2*t);return b+(d-b)*(t*.45+k*.55)}return 0}
  const zones=[
   {c:'#465a7c',l:'#1f2c44',p:[[0,1.05],[.5,1.18],[1.05,1.42],[1.6,1.08],[2.2,1.0],[2.9,.6],[3.5,.7],[4.1,.4],[4.42,.3]]},
   {c:'#8f1422',l:'#23070b',p:[[4.4,.3],[5.0,.62],[5.6,1.0],[5.95,.8],[6.5,.9],[6.9,1.25],[7.2,1.36],[7.6,1.1],[8.2,.86],[8.8,1.18],[9.3,1.0],[9.8,1.12],[10.25,.72],[10.9,.2],[10.95,.12]]},
   {c:'#b98a2c',l:'#3c2a0c',p:[[10.7,.1],[11.4,.52],[11.9,.86],[12.4,1.02],[12.9,.78],[13.5,.44],[14.2,.6],[14.9,.36],[15.6,.66],[16.1,.5],[16.5,.62]]}
  ]
  const xs=new Set([0,len]);for(const h of holes)for(const [x]of h)xs.add(+x.toFixed(4));for(let x=0;x<len;x+=.11)xs.add(+x.toFixed(4))
  const X=[...xs].filter(x=>x>=0&&x<=len).sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.0008)
  const gaps=(a,b)=>{const m=(a+b)/2,cut=[];for(const h of holes)for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];if((p[0]>m)!==(q[0]>m)){const y=x=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);cut.push([y(m),y(a),y(b)])}}return cut.sort((u,v)=>u[0]-v[0])}
  const strip=(c,a,b,l0,l1,h0,h1,z,kind)=>{if(h0-l0<1e-4&&h1-l1<1e-4)return;const p=[[a,l0],[b,l1],[b,h1],[a,h0]].map(([x,y])=>{const m=new T.Vector3(x,y,z).applyMatrix4(f.base);return f.site(m)});body.face(c,p,kind)}
  for(let i=1;i<X.length;i++){
   const a=X[i-1],b=X[i],m=(a+b)/2,cut=gaps(a,b),free=[];let low=[0,0,0]
   for(let k=0;k<cut.length;k+=2){if(cut[k][0]>.002)free.push([low,cut[k]]);low=cut[k+1]??low}
   free.push([low,[H,H,H]])
   for(const [u,v]of free){
    strip(cream,a,b,u[1],u[2],v[1],v[2],0)
    for(const zone of zones){
     if(m<zone.p[0][0]||m>zone.p.at(-1)[0])continue
     const top=[hill(a,zone.p),hill(b,zone.p)],tm=(top[0]+top[1])/2
     if(tm<=u[0])continue
     const lid=[Math.min(top[0],v[1]),Math.min(top[1],v[2])];strip(zone.c,a,b,u[1],u[2],lid[0],lid[1],.004)
     for(let j=0;j<11;j++){const y=x=>{const h=hill(x,zone.p);return h*(1-j/11.5)-.02*Math.sin(x*5.1+j*1.7)*(j?1:0)};const r=[y(a),y(b)],c=(r[0]+r[1])/2;if(c<u[0]+.02||c>Math.min(v[0],tm+.01)-.012)continue;strip(zone.l,a,b,r[0]-.006,r[1]-.006,r[0]+.006,r[1]+.006,.007)}
    }
   }
  }
  const depth=.42
  for(const [k,L]of Object.entries(letters4)){
   const p=L.pts.map(([x,y])=>[L.x+x,y]);patch(f,body,L.deep,p,-depth)
   for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(a[1]===0&&b[1]===0)continue;const q=[[...a,0],[...b,0],[...b,-depth],[...a,-depth]].map(o=>f.site(new T.Vector3(...o).applyMatrix4(f.base)));body.face(L.color,q,GLOSS)}
   if(L.bench){
    const s=shape(L.pts),g=new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false,curveSegments:8})
    // 文字の足を壁側、頭を通路側へ倒して置く
    props.add(g,f.at(L.x,0,.45).multiply(new T.Matrix4().makeRotationX(Math.PI/2)).multiply(new T.Matrix4().makeTranslation(0,0,-.42)),L.color,GLOSS)
   }
  }
  // A の足元に残る台形の小片
  const a=letters4.A.x;f.plate('#8f1422',shape([[a+.52,0],[a+1.1,0],[a+1.0,.33],[a+.62,.33]]),0,0,-depth+.01,depth-.01)
  for(let j=0;j<4;j++)f.tube('#23070b',[[a+.56+j*.01,.06+j*.07,.003],[a+.75,.1+j*.065,.003],[a+.9,.07+j*.07,.003],[a+1.04-j*.02,.09+j*.065,.003]],.004,0,false,4)
  // 聴く側の円錐の拡声口
  const lx=14.35,ly=1.55
  put(f,letters,cream,lx-.27,ly-.2,.54,.4,.006,'listen')
  const horn=(x,y,r,c,d)=>{props.add(new T.CylinderGeometry(r*.98,r*.32,r*.36,28,1,true),f.at(x,y,r*.18,[Math.PI/2,0,0]),c,GLOSS);f.ring(c,x,y,r*.36,r,r*.1,GLOSS,32,7);f.disc(d,x,y,.014,r*.34,.02);f.ball(c,x,y,.03,r*.2,GLOSS,14);for(let k=1;k<4;k++)f.ring(d,x,y,r*.09*k,r*(.34+.15*k),.004,GLOSS,24,4)}
  const B='#1f78c4',N='#1f2f6e',G='#149b72',R='#c81f2c',Y='#d9c21c'
  for(const [x,y,r,c,d]of [[-2.05,.77,.17,B,'#134f86'],[.11,.92,.27,N,'#101a45'],[-1.14,.28,.18,G,'#0b5f47'],[-.63,-.05,.21,R,'#7c0f19'],[.6,.15,.2,Y,'#8d7d10'],[-2.0,-.08,.19,Y,'#8d7d10'],[-1.5,-.31,.16,N,'#101a45'],[-.97,-.62,.15,Y,'#8d7d10'],[-.03,-.63,.31,R,'#7c0f19'],[-2.3,-.6,.14,G,'#0b5f47']])horn(lx+x,ly+y,r,c,d)
  // 話す側の丸い画面と受話口
  put(f,letters,cream,2.36,1.32,.44,.325,.009,'speak')
  for(const [x,y,r]of [[.45,1.74,.2],[1.62,1.62,.21],[3.02,1.98,.3]]){f.disc('#10183c',x,y,.03,r+.035,.06);f.disc('#1c5fd6',x,y,.063,r,.006,GLOW,36);f.plate('#1a9d9a',shape([[-.3,.1],[-.05,.55],[.3,.35],[.45,-.1],[.15,-.6],[-.2,-.35]].map(p=>p.map(v=>v*r))),x,y,.067,.002,GLOW);f.plate('#123a92',shape([[.0,.3],[.35,.1],[.1,-.4],[-.15,-.1]].map(p=>p.map(v=>v*r))),x,y,.07,.002,GLOW)}
  for(const [x,y,r,c]of [[.95,1.5,.12,R],[1.98,1.86,.12,Y],[3.55,1.5,.14,'#33476f']])horn(x,y,r,c,'#241a1a')
  // 北端の紺の面
  const n=wall([W0,5.9],[W0,4.95]);body.wall([.022,.062,.135],[W0,5.9],[W0,4.95],FL,TOP);n.box('#ece7e0',.47,1.55,.01,.5,.62,.014);n.box('#e1457c',.47,1.74,.02,.42,.1,.006)
 }
 function terminals(){
  const f=wall([8.6,5.45],[8.6,22.4]),cream=[.90,.80,.69]
  for(const [s,c,d]of [[18.9,'#a8202c','#6d1019'],[16.7,'#2f8f4a','#1b5a2d'],[14.5,'#2c62b8','#173b74']]){
   const x=s-5.45
   f.box('#0a0b0e',x,1.62,.02,1.86,1.02,.04,GLOSS);f.plate('#141821',shape([[-.82,-.42],[.82,-.42],[.82,.42],[-.82,.42]]),x,1.62,.042,.003,GLOW)
   for(const o of [-.45,.45]){f.disc('#27324a',x+o,1.6,.048,.2,.004,GLOW,28);orb(f,props,'#c98f6e',x+o,1.66,.055,[.07,.08,.006],GLOW,12);f.box(d,x+o,1.52,.055,.09,.1,.004,GLOW)}
   put(f,letters,cream,x-.41,2.22,.82,.32,.006,'mascot')
   // 傾いた操作台
   const q=[[x-.95,1.0,0],[x+.95,1.0,0],[x+.95,.82,.5],[x-.95,.82,.5]].map(o=>f.site(new T.Vector3(...o).applyMatrix4(f.base)));props.face(c,q,GLOSS)
   f.box(d,x,.8,.25,1.9,.05,.5,GLOSS);for(const o of [-.45,.45])f.box('#11141a',x+o,.925,.26,.34,.012,.22,GLOSS)
   f.box([.86,.77,.67],x,.39,.22,1.86,.78,.42)
   for(let j=0;j<7;j++)f.tube(j?'#23303f':'#4b5c73',[[x-.92,.12+j*.075,.434],[x-.45,.2+j*.08,.434],[x,.12+j*.062,.434],[x+.5,.24+j*.07,.434],[x+.92,.1+j*.06,.434]],.006,0,false,4)
   f.plate('#5d7088',shape([[-.92,-.3],[.92,-.3],[.92,.1],[.5,.32],[.1,.13],[-.45,.3],[-.92,.16]]),x,.32,.43,.002)
  }
 }
 function doll(f,x,z,y,h,o){
  const k=h/1.75,at=(a,b,c)=>[x+a*k,y+b*k,z+c*k],o2=(c,a,b,d,r,n=18,kind=GLOSS,turn)=>orb(f,props,c,...at(a,b,d),r.map(v=>v*k),kind,Math.max(8,Math.round(n*.66)),turn)
  const {skin,hair,vest,shirt,skirt,shoe,sole='#f0f0ee',cuff,eye='#4c8fa8',girl}=o
  for(const s of [-1,1]){
   o2(shoe,s*.14,.085,.05,[.11,.1,.17]);o2(sole,s*.14,.04,.05,[.115,.045,.178]);o2(sole,s*.14,.1,.115,[.036,.1,.115]);o2(sole,s*.12,.24,0,[.062,.12,.066]);o2(skirt,s*.095,.39,0,[.115,.13,.115])
   o2(shirt,s*.27,.62,.02,[.062,.19,.066],14,GLOSS,[0,0,s*.2]);o2(cuff,s*.305,.47,.03,[.055,.035,.058],14);o2(skin,s*.31,.41,.04,[.052,.065,.052],14)
  }
  o2(skirt,0,.5,0,[.205,.13,.155]);if(o.apron)o2(o.apron,0,.47,.035,[.165,.15,.135]);o2(shirt,0,.7,0,[.185,.2,.13]);for(const s of [-1,1])o2(vest,s*.105,.7,.01,[.1,.19,.137],16);o2(shirt,0,.72,.06,[.045,.14,.085],12);f.plate(cuff,shape([[-.5,-.6],[.6,0],[-.5,.6]].map(p=>p.map(v=>v*.045*k))),x,y+.71*k,z+.147*k,.004,GLOSS)
  if(o.apron)for(let i=0;i<5;i++)for(let j=0;j<2;j++)f.box('#1d1416',x+(i-2)*.066*k,y+(.43+j*.075)*k,z+.168*k,.026*k,.026*k,.014,0,Math.PI/4)
  o2(skin,0,1.245,.0,[.35,.35,.31],28);o2(skin,0,1.08,.03,[.275,.2,.265],22);for(const s of [-1,1])o2(skin,s*.335,1.2,-.02,[.045,.07,.035],12)
  // 髪は厚い前髪の束
  o2(hair,0,1.44,-.035,[.372,.275,.335],26);for(let i=0;i<6;i++){const a=-.95+i*.38;o2(hair,Math.sin(a)*.27,1.43-(i%2)*.018,.05+Math.cos(a)*.235,[.085,.12,.05],14,GLOSS,[0,a,(i-2.5)*.16])}
  if(girl)for(const s of o.twin?[-1,1]:[1]){o2(hair,s*.4,1.42,-.04,[.11,.1,.1],16);o2('#c2703a',s*.5,1.44,-.04,[.05,.075,.075],12)}
  for(const s of [-1,1]){o2('#fbfaf7',s*.125,1.235,.272,[.06,.055,.025],16);o2(eye,s*.122,1.232,.293,[.032,.036,.012],14);o2('#15110f',s*.122,1.232,.303,[.015,.018,.006],10);o2(hair,s*.13,1.325,.272,[.065,.013,.02],10,GLOSS,[0,0,s*-.12])}
  o2(skin,0,1.155,.31,[.03,.035,.03],12);o2('#c4574f',0,1.06,.283,[.055,.02,.018],12);if(girl)for(const s of [-1,1])o2('#e59a90',s*.18,1.13,.255,[.06,.045,.02],12)
 }
 function belgrade(){
  const f=wall([16.6,5.45],[8.6,5.45]),white=[.88,.87,.85]
  put(f,letters,white,.3,.86,4.2,1.313,.008,'wide')
  // 投影された人形の群れ。位置と大小・髪の色を来場写真に合わせる。
  const sx=6.3,sy=1.52,ks=1/190,set=[[728,440,0,'#e7a13c','#c9d23a'],[806,443,0,'#8e5a36','#c8485a'],[765,482,0,'#7b4a34','#d8432f'],[897,445,1,'#e0453c','#3b6fc9'],[945,476,1,'#c6323a','#7a3f9a'],[998,443,0,'#c98a3c','#2f6fc1'],[1048,466,1,'#2ba7c9','#2c8fae'],[1076,508,0,'#8a56b0','#4a7fc0'],[1152,483,0,'#dca23c','#6fae4c'],[1088,570,1,'#c98a5a','#e2853c'],[732,582,0,'#a84a40','#6d56b0'],[782,588,1,'#d63f3c','#4d68b8'],[840,607,0,'#d9873c','#2d5f93'],[884,625,1,'#2f6fc9','#5a86d6'],[937,642,0,'#7d4fa6','#c9c83a'],[983,660,1,'#c93a3a','#6fc1a8'],[1034,678,0,'#2b9fc9','#3a6fae'],[1065,628,1,'#d23f3f','#8a5aa8'],[764,690,0,'#e2a640','#c64a3a'],[845,700,1,'#e0622c','#4a78b8']]
  const chip=(x,y,s,h,c,girl)=>{const z=.02,A=(a,b)=>[x+a*s,y+b*s];f.disc('#c4c2be',x,y,.0085,.19*s,.003,GLOW,20)
   const ball=(col,a,b,r,q=r,d=0)=>orb(f,props,col,...A(a,b),z+d,[r*s,q*s,.012],GLOW,8);ball(h,0,.1,.085,.075);ball('#dba583',0,.07,.075,.068,.006);ball(h,0,.125,.078,.03,.012);if(girl)for(const t of [-1,1])ball(h,t*.095,.12,.03,.03,.002);for(const t of [-1,1])ball('#1f1a18',t*.028,.07,.009,.011,.014)
   f.box(c,...A(0,-.05),z,.09*s,.1*s,.012,GLOW);for(const t of [-1,1]){f.box('#33518c',...A(t*.024,-.13),z,.036*s,.09*s,.012,GLOW);f.box(c,...A(t*.06,-.045),z,.022*s,.085*s,.01,GLOW);f.box('#e8e6e2',...A(t*.026,-.18),z,.044*s,.02*s,.014,GLOW)}f.box('#2a2b30',...A(0,-.196),z,.17*s,.014*s,.012,GLOW)}
  const P=(x,y)=>[sx+(x-910)*ks,sy+(585-y)*ks]
  for(const [x,y,g,h,c]of set)chip(...P(x,y),1,h,c,g)
  {const [x,y]=P(953,600);f.disc('#e0459a',x,y,.013,.22,.006,GLOW,36);f.disc('#e8963a',x-.09,y+.05,.0165,.11,.004,GLOW,28)}{const [x,y]=P(867,620);f.disc('#8ea2ec',x,y,.014,.155,.005,GLOW,30)}{const [x,y]=P(1020,662);f.disc('#a9ea2c',x,y,.014,.19,.005,GLOW,30)}
  {const a=P(893,532),b=P(1010,562);chip(a[0],a[1]+.02,2.0,'#3aa9bd','#2f5f93',0);chip(b[0],b[1]+.02,2.0,'#d9602c','#4db0bb',1)}
  around(f,white,...P(770,440),.6,.075,'human',2.6,4.6);around(f,white,...P(830,760),.75,.075,'human',2.9,2.9);around(f,white,...P(1210,430),.62,.075,'human',3.9,3.0)
  doll(wall([12.8,6.15],[11.8,6.15]),.5,0,0,1.25,{skin:'#3c7fd0',hair:'#2557a8',vest:'#1f4a94',shirt:'#4b90dc',skirt:'#2a62b4',shoe:'#1c468f',cuff:'#e8b43a',girl:1,twin:1})
  doll(wall([9.65,6.2],[8.65,6.2]),.5,0,0,1.25,{skin:'#b53a34',hair:'#7a2420',vest:'#d98a2c',shirt:'#a8322e',skirt:'#5a2a52',shoe:'#3a4f8c',cuff:'#e0b53a'})
  // 男女の像と波形の台
  const m=wall([22.67,6.8],[19.33,4.6]),pts=[]
  const rim=[[-.15,-.05],[.2,.62],[.75,.95],[1.35,.78],[2.0,.62],[2.65,.78],[3.25,.95],[3.85,.6],[4.15,-.05],[3.7,-.62],[2.8,-.85],[1.2,-.85],[.3,-.6]]
  const loop=chaikin([...rim,rim[0]],2);for(const [x,z]of loop)pts.push([x,-z])
  const g=new T.ExtrudeGeometry(shape(pts.slice(0,-1)),{depth:.24,bevelEnabled:false});g.rotateX(-Math.PI/2);props.add(g,m.at(0,.03,0),'#e6e4e6',GLOSS)
  const child={skin:'#f0cdb4',hair:'#5a2413',vest:'#6b5a49',shirt:'#f1efec',skirt:'#1d1b1e',apron:'#8e1a26',shoe:'#2a6fc4',cuff:'#2f73cc'}
  doll(m,1.2,.02,.27,2.05,child);doll(m,2.8,.02,.27,2.05,{...child,girl:1,eye:'#6a5a44'})
  // 曲面の色面。写真で見える投影の一場面を滑らかな曲線で置く。
  const curve=mascotBend.slice().reverse(),len=[0];for(let i=1;i<curve.length;i++)len.push(len[i-1]+Math.hypot(curve[i][0]-curve[i-1][0],curve[i][1]-curve[i-1][1]))
  const L=len.at(-1),on=(d,y,z)=>{let i=1;while(i<len.length-1&&len[i]<d)i++;const a=curve[i-1],b=curve[i],l=len[i]-len[i-1],t=(d-len[i-1])/l;return [a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*z,a[1]+(b[1]-a[1])*t-(b[0]-a[0])/l*z,FL+y]}
  const field=(c,from,to,low,high,z)=>{const n=46;for(let i=0;i<n;i++){const u=from+(to-from)*i/n,v=from+(to-from)*(i+1)/n,q=[on(u*L,low(u),z),on(v*L,low(v),z),on(v*L,high(v),z),on(u*L,high(u),z)];if(high(u)-low(u)<.004&&high(v)-low(v)<.004)continue;props.face(c,q,GLOW)}}
  const bump=(c,w,h)=>u=>Math.max(0,h*(1-((u-c)/w)**2)),zero=()=>.06
  field('#b48bb9',.30,.80,u=>.06+Math.max(0,1.35-Math.abs(u-.55)*7),u=>Math.min(3.0,1.25+Math.sin((u-.3)*6.3)*1.55),.012)
  field('#a01864',.62,.99,u=>Math.max(.06,1.5-(u-.62)*2.2),u=>Math.min(2.9,1.52+Math.sin((u-.62)*8.4)*1.0),.016);field('#7d2a6e',.30,.52,u=>1.0-Math.sin((u-.3)*14)*.5,u=>1.02+Math.sin((u-.3)*14)*.62,.02)
  field('#9fc4bd',.0,.26,zero,bump(.12,.15,1.0),.013);field('#c0cf62',.68,.9,zero,bump(.79,.12,.92),.02);field('#cfe6ec',.40,.72,zero,bump(.56,.17,1.25),.017)
  const ring=(c,u,y,r)=>{const n=44,q=[];for(let i=0;i<=n;i++){const a=i*2*Math.PI/n;q.push([u*L+Math.cos(a)*r,y+Math.sin(a)*r])}for(let i=0;i<n;i++){const s=(p,d)=>{const a=Math.atan2(p[1]-y,p[0]-u*L);return on(p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,.024)};props.face(c,[s(q[i],0),s(q[i+1],0),s(q[i+1],.012),s(q[i],.012)],GLOW)}}
  ring('#c9584a',.17,1.45,.5);ring('#4a56a8',.86,1.5,.52)
 }
 function darkRoom(){
  const soot=[.145,.146,.158]
  const c=wall([12.5,10.25],[15.9,10.25])
  put(c,letters,soot,1.2,2.0,.27,.42,.006,'wide',[.027,.03,.125,.49]);put(c,letters,soot,1.5,2.09,.45,.27,.007,'black',[0,.0,.18,.2]);put(c,letters,soot,1.2,1.93,.76,.09,.0075,'here',[0,.52,.84,.4])
  c.box('#101116',1.7,1.45,.03,2.1,.72,.05,GLOSS);const sc=craft(screens,plane([12.5,10.25],[15.9,10.25]));sc.print(screens,'#0b0c0f',.74,1.145,1.92,.606,.06,at('clock'));for(const x of [.72,2.68])for(const y of [1.15,1.75])c.disc('#2c2e33',x,y,.062,.018,.012,METAL)
  const loop=(f,col,p,w=.022)=>f.band(col,chaikin(p.map(o=>o.slice()),2),w,.004,.004,false,0)
  loop(c,'#e8dc2a',[[.0,1.72],[.3,1.72],[1.05,2.2],[1.25,2.6],[1.1,2.95],[.9,3.05]]);loop(c,'#e2c62a',[[.8,3.05],[1.1,2.75],[1.7,2.55],[2.05,2.5],[2.15,2.75],[2.0,3.05]]);loop(c,'#dfe3da',[[.42,.06],[.5,.7],[.8,1.02],[1.2,1.03],[1.42,.75],[1.3,.4],[1.02,.06]]);loop(c,'#a98fd6',[[1.7,.06],[1.75,.5],[2.05,.6],[2.3,.35],[2.45,.06]]);loop(c,'#8f8fd8',[[3.3,.3],[2.8,.5],[2.6,.75],[2.9,1.0],[3.35,1.1]])
  around(c,soot,.62,2.16,.25,.055,'power',2.2,6.2,.009);around(c,soot,.95,.66,.2,.05,'together',2.0,6.2,.009)
  const f=wall(turn,ab2(1.76)),W=f.width
  put(f,letters,soot,1.0,1.0,2.2,1.198,.006,'black');put(f,letters,soot,1.0,.77,2.2,.216,.006,'blackja')
  const seal=(x,y,r,c,rgb,name)=>{f.disc(c,x,y,.012,r,.008,0,40);around(f,rgb,x,y,r*.69,r*.185,name,2.4,6.25,.019);for(const m of marks[name])patch(f,props,'#17181c',m.map(o=>[x+o[0]*r,y+o[1]*r]),.0185,0)}
  seal(1.22,.38,.27,'#9aa0ee',[.604,.627,.933],'innov');seal(.8,1.96,.24,'#ece02c',[.925,.878,.173],'togetherK');seal(W-.74,2.62,.2,'#e84a86',[.91,.29,.525],'powerK')
  loop(f,'#e8dc2a',[[.35,.06],[.72,.52],[1.08,.76],[1.42,.68],[1.58,.4],[1.5,.06]],.026);loop(f,'#a9d5c4',[[1.92,3.05],[1.94,2.72],[2.1,2.5],[2.32,2.5],[2.46,2.72],[2.46,3.05]],.026);loop(f,'#d9d02a',[[2.6,3.05],[2.72,2.62],[3.05,2.2],[3.4,1.96],[W-.1,2.3],[W-.04,2.75],[W-.3,3.05]],.024);loop(f,'#e0567c',[[W-.02,2.0],[W-.14,1.6],[W-.1,1.2],[W-.06,.9]],.022)
  // 棚。黒い箱を段に積み、丸い色札を付ける。
  const X=W-.98,open=(x,y,w,h,d,nx=2,ny=2)=>{const t=.018,k='#131318';f.box(k,x+w/2,y+t/2,d/2,w,t,d);f.box(k,x+w/2,y+h-t/2,d/2,w,t,d);for(let i=0;i<=nx;i++)f.box(k,x+t/2+(w-t)*i/nx,y+h/2,d/2,t,h,d);for(let j=1;j<ny;j++)f.box(k,x+w/2,y+h*j/ny,d/2,w,t,d);f.box('#0b0b0e',x+w/2,y+h/2,.01,w,h,.02)}
  open(X+.3,.42,.62,.56,.44);open(X-.02,.0,.5,.4,.44,2,2);f.box('#131318',X-.28,.11,.22,.26,.22,.4);open(X+.34,1.98,.5,.27,.26,2,1);open(X+.3,1.42,.32,.2,.26,2,1);f.box('#131318',X+.66,.16,.16,.22,.3,.3)
  f.disc('#e0458c',X+.38,.8,.448,.075,.008,GLOSS);f.disc('#e6d81e',X-.28,.11,.426,.06,.008,GLOSS);f.disc('#7f8fc4',X+.42,.2,.448,.04,.008,GLOSS);f.disc('#e0459a',X+.56,1.52,.268,.04,.008,GLOSS);f.disc('#5a8fd0',X+.44,2.03,.268,.03,.008,GLOSS)
  put(f,letters,'#f4f3f0',X+.02,1.32,.23,.3,.008,'stamp');put(f,letters,'#f4f3f0',X+.32,1.02,.18,.23,.06,'nft');put(f,letters,soot,X+.6,1.13,.34,.091,.007,'here')
  // 台の上：赤い印二つ、青い下敷き、配布のビー玉
  f.box('#4a86c4',X+.56,.985,.3,.34,.004,.2);for(const o of [.06,.17]){f.rod('#c41a26',X+.3+o,1.01,.3,.03,.05,GLOSS,[0,0,0],.018,16);f.ball('#c41a26',X+.3+o,1.055,.3,.02,GLOSS,12)}
  f.rod('#b9d0c6',X+.8,1.02,.26,.075,.07,GLOSS,[0,0,0],.09,22);for(let i=0;i<30;i++){const a=i*2.4,r=.07*Math.sqrt(i/30);f.ball(['#c8313a','#2f4f9c','#eef0f2'][i%3],X+.8+Math.cos(a)*r,1.062,.26+Math.sin(a)*r,.011,GLOSS,6)}
  for(const [n,a,b,w]of [['marble',.4,.445,.24],['zone',.7,.445,.2]]){
   // 台の上に寝かせた二枚の案内
   const [,,du,dv]=at(n),u=at(n),d=n==='zone'?.136:.05,q=[[X+a-.0,.984,b],[X+a+w,.984,b],[X+a+w,.984,b-d],[X+a,.984,b-d]].map(o=>f.site(new T.Vector3(...o).applyMatrix4(f.base)))
   letters.face('#f5f4f0',q,0,[[u[0],1-u[1]-dv],[u[0]+du,1-u[1]-dv],[u[0]+du,1-u[1]],[u[0],1-u[1]]])
  };f.rod('#c9bf62',X+.78,.77,.25,.07,.1,0,[0,0,0],.09,16)
  // 入口側の隅に立つ二本の旗
  // 布は竿の先から床近くまで細く垂れる。行ごとに色の境目を動かし、布の斜めの縞と日の丸を折り目に沿わせる。
  // 国章の一部が写真に見えるが、細部を確かめられないので描かない。
  const cloth=(x,low,bands,fringe)=>{
   const at=(u,v)=>{const h=2*u-1,w=.03+.125*v**.85,hem=low+.13*Math.abs(Math.sin(u*5.2+.5))*v;return f.site(new T.Vector3(x+.015+.04*v+h*w,2.27-(2.27-hem)*v,.365+.055*(1-h*h)*(.35+v)+.02*v*Math.sin(u*25+v*1.6)).applyMatrix4(f.base))}
   const rows=40,cols=5;for(let i=0;i<rows;i++){const v=i/rows,q=(i+1)/rows,a=bands(v),b=bands(q);a.forEach(([c,u0,u1],k)=>{const [,s0,s1]=b[k];if(u1-u0+s1-s0<.004)return;for(let j=0;j<cols;j++){const m=(p,r,n)=>p+(r-p)*n/cols;props.face(c,[at(m(s0,s1,j),q),at(m(s0,s1,j+1),q),at(m(u0,u1,j+1),v),at(m(u0,u1,j),v)])}})
    if(fringe&&v>.06)props.face(fringe,[at(1,q),at(1.13,q+.012),at(1.13,v+.012),at(1,v)])}
   if(fringe)for(let j=0;j<18;j++)props.face(fringe,[at(j/18,1.028),at((j+1)/18,1.028),at((j+1)/18,1),at(j/18,1)])
  }
  for(const x of [.22,.58]){f.rod('#b9a267',x,1.16,.34,.014,2.3,METAL,[0,0,0],.014,10);f.rod('#8d9096',x,.03,.34,.15,.05,METAL,[0,0,0],.04,24);f.rod('#d8b95c',x,2.32,.34,.05,.014,METAL,[0,0,0],.05,22)}
  cloth(.22,.2,v=>{const w=Math.min(.45,Math.max(.002,v*.62-.06)),b=.5+v*.24;return [['#eceae6',0,w],['#1d4a8c',w,b],['#c3242c',b,1]]},'#d9a02c')
  cloth(.58,.16,v=>{const k=(v-.55)/.15,h=Math.abs(k)<.999?.38*Math.sqrt(1-k*k):.0005,l=.66-h,r=Math.min(.9995,.66+h);return [['#f1ece8',0,l],['#bc1f35',l,r],['#f1ece8',r,1]]})
 }
 lobby();flipWall();emblem();panelsAll();wind();bicycle();spiral();island();terminals();belgrade();darkRoom()
}

// ---- 一階の飲食 ----
const zone=(name,w0,w1,s0,s1)=>({name,poly:[[w0,s0],[w1,s0],[w1,s1],[w0,s1]]})
const highSeats=[[16.7,17.5],[19.25,20.05,20.85]],barSeats=[19.2,20.15,21.1,22.05,23.0]
const posts=[[10.77,18.98],[10.61,19.85],[10.07,20.9],[10.16,22.17]]
const stands=[[9.84,17.16],[8.73,17.5]],trays=[[8.85,20.76],[9.07,20.08]],reds=[[8.0,21.22,55],[9.86,20.5,-52]]
const lowSeats=[[8.68,22.6,-118],[8.70,23.32,-92],[7.29,22.6,90],[7.29,23.36,84]]
// 飲食の部屋で歩けない範囲。台の内側は従業員の場所なので台ごと閉じる。
export const diner=[
 zone('料理の台と内側',2.8,12.66,11.92,14.49),zone('酒の台と内側',.5,2.8,18.55,24.42),
 zone('北の柱',7.62,8.0,14.96,15.35),zone('南の柱',7.57,7.955,20.54,20.90),
 zone('高い卓 北',4.72,6.43,16.28,17.88),zone('高い卓 南',4.72,6.43,18.83,21.23),
 zone('仕切り棚',7.66,7.97,17.7,19.4),zone('長椅子 北',9.0,10.8,15.98,16.86),zone('長椅子 中',8.7,10.4,18.3,19.12),
 {name:'長椅子 窓側',poly:[[3.72,24.42],[5.3,24.1],[5.47,24.92],[3.89,25.24]]},
 zone('低い卓',7.62,8.37,22.2,23.8),zone('壁際の小卓',2.8,3.35,17.65,18.45),
 ...stands.map(([w,s])=>({name:'丸い卓',w,s,r:.3})),...trays.map(([w,s])=>({name:'盆の卓',w,s,r:.24})),
 ...reds.map(([w,s])=>({name:'赤い椅子',w,s,r:.34})),...lowSeats.map(([w,s])=>({name:'肘掛椅子',w,s,r:.25})),
 ...barSeats.map(s=>({name:'酒の台の椅子',w:3.2,s,r:.22})),{name:'鉢植え',w:1.15,s:25.08,r:.24},
 ...posts.map(([w,s])=>({name:'案内の杭',w,s,r:.13})),
 ...posts.slice(1).map((p,i)=>({name:'案内の綱',poly:[posts[i],p],thin:true}))
]
const maroon=[.36,.205,.185],dark=[.20,.13,.115],stone=[.63,.61,.59],black=[.075,.073,.078],oak=[.64,.46,.33],leafy=[.18,.36,.13]
const felt={桃:[.90,.36,.57],橙:[.93,.42,.10],臙:[.42,.10,.22],紺:[.24,.27,.36]}

export function canteen({room:b,glass:g,paper:p}){
 const {box,pose,put,slab,rod,turned}=joinery(b),clear=joinery(g),X=pose(0,0,0)
 const page=(name,q,color=[.87,.80,.71],part)=>{
  const [u,t,w,h]=cafeAt(name,part)
  p.face(color,q,0,[[u,1-t-h],[u+w,1-t-h],[u+w,1-t],[u,1-t]])
 }
 // 壁に向かって左 a から右 c への紙面
 const sheet=(name,a,c,y0,y1,color,part)=>page(name,[[...a,y0],[...c,y0],[...c,y1],[...a,y1]],color,part)
 // 透明な箱。濃さは uv.y。
 const crystal=(pts,k=.10,c=[.86,.92,.92])=>g.face(c,pts,0,pts.map(()=>[0,k]))
 const blob=(m,color,x,y,z,r,kind=0,n=9)=>put(new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.65))).scale(...r),m,color,x,y,z,kind)
 // 葉の束。細い三角を四方へ開く。
 const sprout=(w,s,y,r,h,n,color=leafy,droop=0)=>{
  for(let i=0;i<n;i++){
   const a=i*2.39996,k=.55+.45*((i*37)%17)/17,c=Math.cos(a),d=Math.sin(a),t=r*k,e=y+h*(1.25-k)*(droop?.55:1),f=.10*r+.012
   const m=.55*t,hue=color.map(v=>v*(.72+.5*((i*29)%13)/13))
   b.face(hue,[[w,s,y],[w+c*m-d*f,s+d*m+c*f,y+(e-y)*.8+.02],[w+c*t,s+d*t,e-droop*k],[w+c*m+d*f,s+d*m-c*f,y+(e-y)*.8]])
  }
 }
 const potted=(w,s,y,k=1,color=[.80,.79,.74])=>{turned(pose(w,s,y),color,0,0,0,[[0,.002],[.05*k,.002],[.062*k,.03*k],[.062*k,.105*k],[.052*k,.105*k],[.05*k,.09*k],[0,.09*k]],0,10);sprout(w,s,y+.09*k,.085*k,.11*k,13)}
 const bottle=(w,s,y,color,h=.30,label=[.86,.83,.76],cap=dark)=>{
  const m=pose(w,s,y),q=.0365*(h>.27?1:1.08)
  turned(m,color,0,0,0,[[q,0],[q,h*.60],[.0135,h*.76],[.0135,h*.93]],SHINE,7)
  turned(m,label,0,0,0,[[q+.001,h*.18],[q+.001,h*.46]],0,7)
  turned(m,cap,0,0,0,[[.015,h*.86],[.015,h],[0,h]],SHINE,6)
 }

 // ---- 壁の線画。作品は写さず、範囲と線の密度だけを合わせる ----
 const e=.007
 sheet('forest',[12.66-e,15.62],[12.66-e,12.35],.48,4.17)
 sheet('tree',[12.4,11.92+e],[9.73,11.92+e],1.05,3.95);sheet('hop',[4.17,11.92+e],[2.93,11.92+e],1.58,3.38)
 sheet('town',[2.8+e,12.97],[2.8+e,16.52],2.42,3.82,undefined,[.146,0,.848,.63]);sheet('town',[2.8+e,12.97],[2.8+e,16.52],1.6,2.42,undefined,[.146,.63,.848,.37]);sheet('town',[2.8+e,12.36],[2.8+e,12.97],2.42,3.82,undefined,[0,0,.146,.63])
 sheet('river',[2.8+e,17.6],[2.8+e,18.42],2.17,3.75)
 sheet('bough',[2.5,18.55+e],[1.29,18.55+e],1.3,3.9,undefined,[0,0,.637,1]);sheet('bough',[1.29,18.55+e],[.6,18.55+e],2.42,3.9,undefined,[.637,0,.363,.569])

 // ---- 柱と腰板 ----
 for(const [w0,w1,s0,s1]of [[7.62,8.0,14.96,15.35],[7.57,7.955,20.54,20.90]])box(maroon,w0,w1,s0,s1,F1,LID,RIB,'tb')
 box(maroon,2.8,2.83,14.46,16.53,F1,1.26,RIB,'eb')
 box([.62,.07,.10],7.955,7.963,20.85,20.90,1.62,2.46,FELT,'e')

 // ---- 天井から下がる布 ----
 const order='桃橙桃紺橙臙桃紺橙臙桃'
 for(let i=0;i<order.length;i++){
  const c=felt[order[i]],s=15.86+.507*i,drop=.02*((i*7)%3-1)
  for(const [w0,w1,y,o]of [[5.11,6.71,3.33,0],[6.90,8.6,3.33,0],[4.28,5.2,3.14,.24],[8.39,9.55,3.14,.24]])box(c,w0,w1,s+o-.007,s+o+.007,y+drop,LID,FELT,'t')
 }
 // 筒灯
 for(const w of [8.07,6.43,5.06])for(let i=0;i<6;i++){
  const s=16.12+1.014*i
  rod(X,black,w,3.835,-s,.036,1.11,SHINE,8);rod(X,[1.5,1.28,.92],w,3.283,-s,.029,.008,GLOW,8)
 }
 // 軌条灯。一本は酒の棚の前、もう一本は窓に沿って折れて中央へ入る。
 for(const [line,lamps,aim]of [[[[1.9,19.2],[1.9,25.2]],[[1.9,20.5],[1.9,21.65],[1.9,22.8],[1.9,23.95],[1.9,25.1]],-90],[[[11.3,20.38],[8.4,22.42],[6.4,23.1],[3.3,23.1]],[[10.7,20.80],[9.5,21.65],[8.3,22.45],[7.0,22.9],[5.6,23.1],[3.5,23.1]],180]]){
  for(let i=1;i<line.length;i++){const [a,c]=[line[i-1],line[i]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);slab(pose((a[0]+c[0])/2,(a[1]+c[1])/2,4.375,Math.atan2(c[1]-a[1],c[0]-a[0])),black,0,0,0,l,.045,.036)}
  for(const [w,s]of lamps){
   const m=pose(w,s,4.27,aim*deg)
   rod(m,black,0,.055,0,.012,.07,0,6);rod(m,black,0,0,.02,.038,.12,SHINE,9,.038,[-1.12,0,0]);rod(m,[1.5,1.3,.95],0,-.028,.076,.031,.006,GLOW,9,.031,[-1.12,0,0])
  }
 }
 // 釣鐘形の拡声器
 for(const [w,s]of [[5.5,14.46],[5.5,21.73],[10.12,21.6]]){rod(X,black,w,4.07,-s,.006,.66,0,5);turned(pose(w,s,3.42),[.085,.085,.09],0,0,0,[[0,.004],[.135,.004],[.142,.04],[.105,.30],[.03,.33],[0,.33]],SHINE,14)}
 // 琥珀色の球の吊り灯
 const pendant=(w,s,y)=>{
  rod(X,black,w,(LID+y+.10)/2,-s,.004,LID-y-.10,0,4);rod(X,black,w,LID-.012,-s,.045,.024,0,10)
  rod(X,[.45,.33,.18],w,y+.105,-s,.026,.05,METAL,8);blob(X,[1.6,1.22,.62],w,y+.015,-s,[.024,.048,.024],GLOW,7)
  g.add(new T.SphereGeometry(1,14,9).scale(.118,.100,.118),pose(w,s,y),[1.15,.78,.42],[0,.20])
 }
 for(const w of [10.57,9.09,6.50,5.13,3.92])pendant(w,14.36,2.68)
 for(const s of [20.25,21.3,22.3,23.35,24.3])pendant(3.2,s,2.55)
 for(const q of [[9.0,22.8],[7.55,23.3],[6.2,24.15],[5.0,24.85]])pendant(...q,2.55)
 // 扉の上の誘導灯。避難口の絵記号だけを両面に持つ。
 for(const d of [-.13,.13])rod(X,[.8,.8,.8],11.02-d*.78,3.97,-(21.72+d*.63),.006,.86,METAL,5)
 const sign=pose(11.02,21.72,3.42,Math.atan2(.628,-.778))
 slab(sign,[.86,.86,.84],0,0,0,.40,.24,.055)
 for(const k of [-1,1])page('exit',[[-.12,-.095],[.12,-.095],[.12,.095],[-.12,.095]].map(([x,y])=>{
  const c=[-.778,.628],n=[.628,.778];return [11.02+c[0]*x*-k+n[0]*.030*k,21.72+c[1]*x*-k+n[1]*.030*k,3.42+y]
 }),[2,2,2])

 // ---- 料理の台 ----
 box(maroon,2.8,8.0,13.80,14.46,F1,1.23,RIB,'tb');box(stone,2.8,8.0,13.74,14.49,1.23,1.28)
 box(maroon,8.0,12.12,13.80,14.46,F1,1.10,RIB,'tb');box(stone,7.98,12.15,13.74,14.49,1.10,1.15)
 box(oak,8.35,11.0,13.79,14.40,1.151,1.158,WOOD,'b')
 box(maroon,12.19,12.60,14.20,14.24,.36,1.18)
 // 奥の棚。棚板と、段ごとに位置のずれる仕切り。
 const rows=[1.90,2.35,2.78,3.22,3.66,4.13],T0=.032
 const back=(w0,w1,y0,y1)=>box(dark,w0,w1,11.93,12.27,y0,y1,WOOD)
 for(const [w0,w1]of [[7.89,9.70],[4.33,6.28]]){
  for(const y of rows)back(w0,w1,y-T0,y)
  for(const w of [w0,w1])back(w-.02,w+.02,F1,4.13)
 }
 back(6.28,7.89,1.90-T0,1.90);back(6.28,7.89,2.35-T0,2.35)
 const split=[[9.25,8.85,8.45,7.49,7.10,6.73,6.33,5.91,5.50,5.10,4.70],[8.90,5.13],[9.25,8.85,8.45,5.92,5.53,5.12,4.70],[9.30,8.50,5.35,4.70],[9.43,9.07,8.65,8.25,5.91,5.53,5.13,4.73]]
 split.forEach((l,i)=>l.forEach(w=>back(w-.015,w+.015,rows[i],rows[i+1]-T0)))
 box(black,4.35,9.68,11.93,12.40,F1,1.10,SHINE,'nb')
 for(let w=4.95;w<9.6;w+=.6)box([.03,.03,.032],w-.004,w+.004,12.401,12.403,F1+.04,1.08,0,'neb')
 // 画面。映像は写さず、静止した色の面にする。
 box([.03,.03,.035],6.29,7.77,11.95,12.24,2.352,3.20,SHINE,'n');sheet('screenA',[7.745,12.246],[6.315,12.246],2.38,3.175,[2,2,2])
 box([.05,.05,.055],6.43,7.72,11.925,11.97,3.34,3.85,0,'n')
 for(let i=0;i<9;i++)box([.13,.13,.14],6.45,7.70,11.97,11.985,3.365+i*.054,3.38+i*.054,METAL,'neb')
 // 棚の品。会期前の正面写真で形が分かるものだけを置く。
 const on=i=>rows[i]+.001,ds=12.10,wine=[.10,.05,.055],green=[.12,.27,.12]
 for(const [i,...l]of [[3,6.02,5.92,5.81],[1,5.59,5.51],[0,7.13,7.03,6.94,6.05,5.70,5.60,5.47],[0,4.93,4.85,4.77],[2,9.42]])for(const w of l)bottle(w,ds,on(i),i===0&&w<5?[.42,.24,.12]:wine,i===0&&w<5?.24:.29)
 for(const w of [5.03,4.93])bottle(w,ds,on(2),green,.27,green)
 const jar=(w,y,c,line,kind=0,n=11)=>turned(pose(w,ds,y),c,0,0,0,line,kind,n)
 const tub=[[0,.002],[.09,.002],[.125,.07],[.10,.15],[.09,.15]]
 jar(5.07,on(3),[.72,.55,.38],tub);jar(5.74,on(1),[.62,.44,.28],[[0,.002],[.11,.002],[.15,.06],[.12,.15],[.10,.14]]);jar(6.60,on(0),[.40,.24,.20],tub)
 jar(5.38,on(1),black,[[0,.002],[.055,.002],[.06,.03],[.06,.17],[.05,.19],[0,.19]],SHINE)
 jar(9.46,on(0),[.05,.10,.36],[[0,.002],[.05,.002],[.025,.03],[.065,.09],[.03,.15],[.055,.20],[.045,.20]],SHINE)
 // 茸形の灯
 for(const [w,c]of [[9.10,[.93,.70,.62]],[5.08,[.93,.70,.62]],[4.44,[.95,.88,.76]]]){jar(w,on(0),[.62,.55,.46],[[0,.002],[.05,.002],[.05,.012],[.012,.02],[.012,.14]],METAL,8);jar(w,on(0)+.13,c.map(v=>v*1.12),[[.10,0],[.092,.045],[.05,.085],[0,.095]],GLOW)}
 for(const w of [6.42,6.36,6.21])jar(w,on(0),[.42,.47,.42],[[0,.002],[.032,.002],[.036,.09],[.03,.09]],0,8)
 // 額。中の絵は写さず地色だけを入れる。
 for(const [w,i,h,c]of [[9.55,2,.24,[.62,.12,.13]],[9.55,1,.30,[.86,.40,.12]],[9.28,0,.28,[.74,.71,.66]],[7.44,0,.29,[.80,.80,.78]],[6.13,0,.28,[.73,.72,.69]],[4.88,2,.26,[.76,.66,.56]],[4.50,1,.27,[.86,.40,.12]],[4.86,0,.30,[.62,.30,.38]],[5.27,0,.22,[.70,.66,.55]]]){box(dark,w-.095,w+.095,12.02,12.04,on(i),on(i)+h,WOOD);box(c,w-.075,w+.075,12.041,12.044,on(i)+.02,on(i)+h-.02,0,'neb')}
 // 棚の緑
 for(const [w,i,r,h,n,d]of [[9.40,1,.18,.20,20,.05],[9.18,1,.20,.20,24,.05],[9.55,3,.16,.10,16,.30],[8.05,2,.14,.10,14,.30],[5.85,2,.15,.16,16,.10],[4.98,1,.21,.22,26,.05],[4.60,1,.15,.12,16,.25],[4.62,3,.16,.10,16,.26],[6.12,1,.10,.14,14,.24]]){rod(X,[.33,.22,.17],w,on(i)+.045,-ds,.055,.09,0,9);sprout(w,ds,on(i)+.08,r,h,n,leafy,d)}

 // ---- 台の上 ----
 // 冷蔵の硝子棚。手前が斜めに立つ。
 const showcase=(w0,w1,s0,s1,y,h,lean,frame=black)=>{
  box(frame,w0,w1,s0,s1,y,y+.17,SHINE,'b');box(frame,w0,w1,s0,s1-lean,y+h-.085,y+h,SHINE);box(frame,w0,w1,s0,s0+.02,y+.17,y+h-.085,SHINE)
  for(const w of [w0,w1-.03])b.face(frame,[[w,s1,y+.17],[w,s1-.03,y+.17],[w,s1-lean-.03,y+h-.08],[w,s1-lean,y+h-.08]],SHINE)
  for(const w of [w0+.005,w1-.005])crystal([[w,s0,y+.17],[w,s1,y+.17],[w,s1-lean,y+h-.085],[w,s0,y+h-.085]],.07)
  crystal([[w0,s1,y+.17],[w1,s1,y+.17],[w1,s1-lean,y+h-.085],[w0,s1-lean,y+h-.085]],.08)
  box([1.35,1.38,1.35],w0+.05,w1-.05,s1-lean-.07,s1-lean-.03,y+h-.10,y+h-.088,GLOW,'t')
 }
 showcase(11.03,11.93,13.84,14.42,1.15,.75,.15)
 box([.62,.64,.65],11.06,11.90,13.90,14.24,1.578,1.588,METAL)
 const jarOf=(w,s,y,c,top,h)=>{const m=pose(w,s,y);turned(m,c,0,0,0,[[.031,0],[.033,h*.5]],SHINE,8);turned(m,top,0,0,0,[[.033,h*.5],[.033,h*.88],[.026,h*.95]],SHINE,8);rod(m,[.74,.74,.73],0,h*.98,0,.028,.012,METAL,8)}
 const white=[.92,.90,.85],yolk=[.90,.63,.12],berry=[.72,.16,.30],salad=[.48,.52,.22],peach=[.78,.33,.13],apple=[.80,.66,.27]
 for(let i=0;i<11;i++)for(const s of [14.02,14.15]){
  const w=11.86-i*.076,k=i<3?salad:i<6?salad:i<8?berry:yolk
  jarOf(w,s,1.589,i<8?white:k,i<8?k:white,.105)
 }
 for(let i=0;i<10;i++)for(const s of [14.05,14.24]){const c=i<4?peach:apple;jarOf(11.85-i*.082,s,1.322,c,c.map(v=>v*1.06),.145)}
 const card=(name,w,s,y,cw=.12,ch=.08)=>{box([.80,.80,.78],w-cw/2,w+cw/2,s-.004,s,y,y+ch,0,'s');sheet(name,[w+cw/2,s+.003],[w-cw/2,s+.003],y,y+ch,[1,1,1])}
 card('tag0',11.80,14.20,1.592,.13,.085);card('tag1',11.62,14.20,1.592,.13,.085);card('tag2',11.40,14.20,1.592,.13,.085);card('tag3',11.17,14.20,1.592,.13,.085)
 card('tag4',11.78,14.33,1.323,.15,.10);card('tag5',11.22,14.33,1.323,.15,.10)
 // 焼き菓子の二段皿と、紙袋の籠
 box(oak,9.92,10.50,13.92,14.38,1.158,1.225,WOOD,'b')
 const slate=[.13,.13,.135],bun=[.90,.76,.50],V=pose(10.22,14.15,1.228)
 rod(V,slate,0,.008,0,.20,.016,0,22);rod(V,[.7,.7,.7],0,.19,0,.007,.36,METAL,6);rod(V,slate,0,.262,0,.155,.014,0,20)
 const heap=(y,r,n,k)=>{for(let i=0;i<n;i++){const a=i*2.39996,t=Math.sqrt((i+.5)/n),q=.55*(1-t);put(new T.CylinderGeometry(.030,.030,.018,9),V,bun.map(v=>v*(.92+.12*((i*31)%11)/11)),Math.cos(a)*r*t,y+q*k,Math.sin(a)*r*t,0,[((i*17)%7-3)*.09,0,((i*23)%7-3)*.09])}}
 heap(.029,.155,34,.20);heap(.28,.115,20,.15);card('tag6',10.02,14.37,1.226,.13,.095)
 box([.48,.27,.13],9.62,9.88,13.95,14.30,1.158,1.27,WOOD,'b')
 for(let i=0;i<4;i++)box([.76,.57,.36],9.645+i*.057,9.685+i*.057,14.02,14.18,1.2,1.42,0,'b')
 // 硝子の蓋の菓子台
 for(const w of [9.42,8.95]){
  const m=pose(w,14.14,1.158)
  rod(m,oak,0,.075,0,.135,.018,WOOD,18);for(const a of [0,2.1,4.2])rod(m,oak,Math.cos(a)*.08,.033,Math.sin(a)*.08,.010,.068,0,6)
  for(let i=0;i<7;i++)blob(m,[.86,.62,.30],Math.cos(i*2.4)*.055*(i?1:0),.108+(i?0:.028),Math.sin(i*2.4)*.055*(i?1:0),[.036,.024,.028],0,7)
  const q=new T.SphereGeometry(1,16,6,0,Math.PI*2,0,Math.PI/2).scale(.115,.10,.115);g.add(q,pose(w,14.14,1.243),[.92,.95,.95],[0,.08]);blob(m,[.8,.8,.8],0,.193,0,[.013,.013,.013],METAL,7)
 }
 // 銀の保温棚と、柱の右の硝子棚
 showcase(8.08,8.58,13.88,14.34,1.15,.47,.05,[.70,.71,.72]);for(const i of [0,1,2])blob(X,[.72,.45,.20],8.2+i*.13,1.352,-14.10,[.05,.032,.075],0,8)
 showcase(6.95,7.52,13.88,14.40,1.28,.58,.10);for(const i of [0,1,2,3])box([.80,.58,.27],7.04+i*.12,7.13+i*.12,14.02,14.14,1.452,1.51)
 // 皿に並ぶ料理、皿の山、籠、会計の端末
 for(const w of [6.62,6.18]){put(new T.CylinderGeometry(1,1,.014,20).scale(.20,1,.12),pose(w,14.16,1.281),[.88,.87,.84],0,.008,0);for(let i=0;i<6;i++)box(i%2?[.86,.66,.33]:[.90,.83,.66],w-.15+i*.05,w-.115+i*.05,14.10,14.21,1.296,1.345)}
 for(const [w,n]of [[5.88,3],[5.66,6]])for(let i=0;i<n;i++)rod(X,[.90,.89,.87],w,1.287+i*.012,-14.15,.085,.007,0,16)
 for(const w of [5.42,5.24])box([.42,.24,.13],w-.07,w+.07,14.06,14.22,1.28,1.345,WOOD,'b')
 for(const w of [4.62,3.9]){const m=pose(w,14.10,1.28,Math.PI);slab(m,black,0,.03,0,.17,.06,.20,SHINE);slab(m,black,0,.10,-.03,.16,.012,.13,SHINE,[.9,0,0])}
 for(const w of [4.30,3.60]){const m=pose(w,14.20,1.28,Math.PI);rod(m,black,0,.05,0,.012,.10,0,6);slab(m,black,0,.125,0,.17,.07,.03,SHINE);slab(m,[.35,1.0,1.05],0,.125,.017,.10,.028,.002,GLOW)}
 {const m=pose(3.2,14.08,1.28,Math.PI);slab(m,black,0,.13,.0,.32,.21,.02,SHINE,[-.35,0,0]);slab(m,[.86,.86,.85],-.02,.03,-.14,.42,.05,.05)}

 // ---- 酒の台 ----
 box(maroon,2.15,2.78,18.57,24.38,F1,1.32,RIB,'tb');box(stone,2.13,2.82,18.555,24.42,1.32,1.38)
 const bays=[1.94,2.375,2.81,3.25,3.70,4.15],bin=(s0,s1,y0,y1)=>box(dark,.505,.85,s0,s1,y0,y1,WOOD,'e')
 // 画面の高さの棚板は左右に分かれる。
 for(const y of bays)for(const [a,c]of y===2.81?[[19.30,20.965],[22.26,23.86]]:[[19.30,23.86]])bin(a,c,y-T0,y)
 for(const s of [19.33,20.965,22.26,23.83])bin(s-.026,s+.026,1.10,4.15)
 const inner=[[19.76,20.16,20.57,21.615,22.64,23.05,23.44],[19.59,20.385,22.84,23.615],[19.76,20.16,20.57,22.65,23.05,23.45],[19.59,20.385,21.075,21.475,21.865,22.84,23.615],[19.75,20.15,20.56,21.375,21.775,22.15,22.675,23.075,23.465]]
 inner.forEach((l,i)=>l.forEach(s=>bin(s-.015,s+.015,bays[i],bays[i+1]-T0)))
 box([.03,.03,.035],.52,.84,20.99,22.235,2.376,3.216,SHINE,'e');sheet('screenB',[.846,21.01],[.846,22.215],2.40,3.19,[2,2,2])
 // 瓶。段ごとの本数は会期中の写真に合わせ、銘柄は読み取れないので札は無地。
 const hues=[wine,[.08,.13,.07],wine,[.55,.50,.38],[.10,.16,.10],wine,[.46,.10,.09],[.62,.66,.64]]
 inner.forEach((l,i)=>{
  const lim=[19.36,...l,20.965,22.26,23.80].sort((a,c)=>a-c)
  for(let j=1;j<lim.length;j++){
   const a=lim[j-1],c=lim[j],w=c-a;if(w<.12||(i===1||i===2)&&a>20.9&&c<22.3)continue
   const n=i>2?(w>.5?2:1):w>.5?4:w>.3?3:2
   for(let k=0;k<n;k++){const t=(i*5+j*3+k*7)%hues.length;bottle(.68+.03*((k+j)%2),a+w*(k+.5)/n,bays[i]+.001,i>2?wine:hues[t],i>2?.30:.25+.012*((t*5)%4),i<2&&(j+k*2)%5===0?[.70,.17,.14]:[[.86,.83,.76],[.80,.76,.66],[.90,.89,.86]][(j+k+i)%3])}
  }
 })
 // 逆さに下げた脚付きの硝子
 for(let s=19.5;s<23.75;s+=.135)if(Math.abs(s-20.965)>.06&&Math.abs(s-22.26)>.06){const q=new T.LatheGeometry([[.034,0],[.042,.05],[.030,.095],[.004,.11],[.004,.175],[.032,.182]].map(v=>new T.Vector2(...v)),7);g.add(q,pose(.70,s,1.718),[.92,.95,.95],[0,.13])}
 box(black,.505,1.06,18.62,24.36,F1,1.10,SHINE,'eb');box([.30,.29,.28],.505,1.08,18.62,24.38,1.10,1.135)
 // 台の内側に並ぶ瓶と、金属の注ぎ口
 for(let k=0;k<15;k++)bottle(.74+.10*(k%2),21.1+k*.145,1.136,hues[(k*3)%hues.length],.29);box([.62,.63,.65],.62,.95,23.48,23.86,1.136,1.60,METAL,'b')
 for(const t of [23.58,23.76]){rod(X,[.75,.76,.78],1.0,1.50,-t,.014,.10,METAL,8,.014,[0,0,Math.PI/2]);rod(X,black,1.04,1.56,-t,.012,.13,SHINE,8)}
 // 台の南端の卓上灯と、その隣の飲み物の注文の案内。案内は木の小さな台に立ち、南西の客へ向く。
 {
  const m=pose(2.42,24.12,1.38,-2.42);slab(m,oak,0,.016,0,.17,.032,.12,WOOD);rod(m,black,0,.20,0,.006,.36,METAL,6);rod(m,black,0,.38,.045,.006,.09,METAL,6,.006,[Math.PI/2,0,0]);rod(m,[.45,.45,.47],0,.335,.09,.017,.07,METAL,10)
  blob(m,[1.5,1.2,.7],0,.27,.09,[.012,.030,.012],GLOW,7);g.add(new T.SphereGeometry(.058,12,8),m.clone().multiply(new T.Matrix4().makeTranslation(0,.262,.09)),[1.05,.92,.70],[0,.12])
  const stand=(name,w,s,a,cw,ch,y,lean,c)=>{
   const n=[Math.cos(a),Math.sin(a)],r=[-n[1],n[0]],q=(x,h,d)=>[w+r[0]*x+n[0]*(d-lean*h),s+r[1]*x+n[1]*(d-lean*h),y+h]
   page(name,[q(-cw/2,0,.004),q(cw/2,0,.004),q(cw/2,ch,.004),q(-cw/2,ch,.004)],[1,1,1]);b.face(c,[q(-cw/2,0,0),q(cw/2,0,0),q(cw/2,ch,0),q(-cw/2,ch,0)])
   return {q,a}
  }
  const {q}=stand('order',2.60,23.96,.72,.19,.258,1.41,.16,[.82,.82,.80])
  for(const [x,h,d]of [[0,-.008,.012]])b.face(oak,[q(-.105,h-.012,d),q(.105,h-.012,d),q(.105,h+.008,d+.012),q(-.105,h+.008,d+.012)],WOOD)
  for(const x of [-.07,.07])b.face(oak,[q(x-.009,-.03,.02),q(x+.009,-.03,.02),q(x+.009,.02,-.004),q(x-.009,.02,-.004)],WOOD)
  stand('next',2.28,24.02,.72,.10,.141,1.381,.12,[.82,.82,.80])
 }

 // ---- 客席 ----
 const wood=[.115,.085,.078],pad=[.76,.76,.77]
 // 背付きの椅子。h は座の高さ。高い椅子には足掛けが付く。
 const chair=(w,s,deg_,h)=>{
  const m=pose(w,s,F1,deg_*deg),t=h>.6?.038:.034
  for(const [x,z]of [[-.20,.19],[.20,.19],[-.20,-.20],[.20,-.20]]){const up=z<0?h+.30:h+.17;slab(m,wood,x*1.04,up/2,z,t,up,t,WOOD)}
  slab(m,pad,0,h,0,.43,.065,.42);slab(m,wood,0,h-.05,0,.40,.035,.39,WOOD)
  for(const x of [-.208,.208])slab(m,wood,x,h+.185,.0,.045,.03,.44,WOOD)
  for(const [x,z,a]of [[-.145,-.205,.30],[0,-.232,0],[.145,-.205,-.30]])slab(m,pad,x,h+.34,z,.165,.17,.045,0,[-.10,a,0])
  if(h>.6){for(const x of [-.20,.20])slab(m,wood,x*1.04,.27,0,.024,.03,.38,WOOD);for(const z of [-.2,.19])slab(m,wood,0,.27,z,.40,.03,.024,WOOD)}
 }
 const tabletop=(w0,w1,cuts,y)=>{
  for(let i=1;i<cuts.length;i++)box([.60,.43,.33],w0,w1,cuts[i-1]+.002,cuts[i]-.002,y-.03,y,WOOD)
  for(let i=1;i<cuts.length;i++){const s=(cuts[i-1]+cuts[i])/2,w=(w0+w1)/2;box(black,w-.19,w+.19,s-.19,s+.19,F1+.004,F1+.018,METAL,'b');rod(X,black,w,(F1+y)/2,-s,.034,y-F1-.03,METAL,10)}
 }
 tabletop(5.20,5.95,[16.28,17.08,17.88],1.30);tabletop(5.20,5.95,[18.83,19.63,20.43,21.23],1.30);tabletop(7.62,8.37,[22.2,23.0,23.8],1.02)
 highSeats.flat().forEach(s=>{chair(6.17,s,-90,.72);chair(4.98,s,90,.72)})
 barSeats.forEach(s=>chair(3.2,s,-90,.76));lowSeats.forEach(([w,s,a])=>chair(w,s,a,.46))
 potted(5.55,16.55,1.30,.85);potted(5.6,19.62,1.30,.95);potted(8.0,23.05,1.02,1.1)
 // 線画の壁の前の小卓
 box([.60,.43,.33],2.85,3.35,17.65,18.45,1.15,1.18,WOOD);rod(X,black,3.1,.72,-18.05,.03,.86,METAL,10);box(black,2.92,3.28,17.87,18.23,F1+.004,F1+.018,METAL,'b')
 // 長椅子。座と、両袖まで回る背。
 const teal=[.055,.30,.31],solid=(m,color,pts,y,h,kind=FELT)=>put(new T.ExtrudeGeometry(shape(pts),{depth:h-.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:4}),m,color,0,y+.025,0,kind,[-Math.PI/2,0,0])
 const oval=(w,d,r,n=6,o=0)=>{const q=[];for(const [cx,cy,a0]of [[w/2-r,-d/2+r,-90],[w/2-r,d/2-r,0],[-w/2+r,d/2-r,90],[-w/2+r,-d/2+r,180]])for(let i=0;i<=n;i++){const a=(a0+90*i/n)*deg;q.push([cx+(r-o)*Math.cos(a),cy+(r-o)*Math.sin(a)])}return q}
 const sofa=(w,s,deg_,width=1.62,depth=.80)=>{
  const m=pose(w,s,F1,deg_*deg)
  solid(m,teal,oval(width-.10,depth-.06,.30),.19,.24)
  // 背は座る向きの反対側へ回す。
  const O=oval(width,depth,.36),n=O.length/4,out=[...O.slice(3*n-3),...O.slice(0,n+3)],inn=out.map(([x,y])=>[x*(1-.30/width),y<0?y+.15:y])
  solid(m,teal.map(v=>v*1.08),[...out,...inn.reverse()].map(([x,y])=>[x,-y]),.24,.48)
  for(const [x,z]of [[-.62,.24],[.62,.24],[-.60,-.24],[.60,-.24]])rod(m,[.72,.56,.40],x,.10,z,.014,.2,0,7,.022)
 }
 sofa(9.9,16.42,180);sofa(9.55,18.70,0);sofa(4.6,24.68,11)
 // 織物の座布団。階段状の菱を持つ。
 const cushion=(w,s,y,turn,lean,name,c)=>{
  const m=pose(w,s,y,turn).multiply(new T.Matrix4().makeRotationX(lean))
  const N=5,P=(i,j,k)=>{const x=i/N*2-1,z=j/N*2-1,o=new T.Vector3(x*.18*(1-.07*(1-z*z)),.19+z*.18*(1-.07*(1-x*x)),k*(.006+.065*(1-x*x)*(1-z*z))).applyMatrix4(m);return [...local(o.x,o.z),o.y]}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
   const q=k=>[P(i,j,k),P(i+1,j,k),P(i+1,j+1,k),P(i,j+1,k)]
   page(name,q(1),c,[i/N,1-(j+1)/N,1/N,1/N]);b.face(c,q(-1),FELT)
  }
 }
 cushion(10.25,16.28,.74,Math.PI,-.22,'cushion',[.52,.50,.48]);cushion(9.2,18.85,.74,0,-.22,'cushion',[.52,.50,.48])
 // 仕切り棚
 {
  const W0=7.66,W1=7.97,a=17.70,c=19.40,k=[.195,.135,.12],y=[F1+.10,.72,1.14,1.555],cell=[[18.28,18.90],[18.05,18.62,19.10],[18.32,18.88]]
  for(const h of y)box(k,W0,W1,a,c,h,h+.045,WOOD)
  for(const s of [a,c-.04])box(k,W0,W1,s,s+.04,F1,1.60,WOOD,'b')
  cell.forEach((l,i)=>l.forEach(s=>box(k,W0,W1,s-.02,s+.02,y[i]+.045,y[i+1],WOOD,'tb')))
  potted(7.82,18.15,1.60,1.2);potted(7.82,19.1,1.185,1.0);potted(7.82,18.05,.425,1.1);potted(7.80,18.75,.765,.9)
  // 棚に掛けた織物
  const rug=(w,out)=>{const l=out>0?[19.02,18.42]:[18.42,19.02];sheet('kilim',[w,l[0]],[w,l[1]],1.12,1.612,[.62,.10,.11])}
  rug(W1+.012,1);rug(W0-.012,-1);b.face([.62,.10,.11],[[W0-.012,18.42,1.612],[W1+.012,18.42,1.612],[W1+.012,19.02,1.612],[W0-.012,19.02,1.612]],FELT)
 }
 // 円錐の脚の黒い卓と、細い脚の盆の卓
 for(const [w,s]of stands){const m=pose(w,s,F1);turned(m,black,0,0,0,[[0,.002],[.17,.002],[.15,.05],[.085,.40],[.07,.69]],0,16);rod(m,black,0,.705,0,.30,.025,0,28)}
 for(const [w,s]of trays){
  const m=pose(w,s,F1);turned(m,[.065,.065,.07],0,.43,0,[[0,.002],[.225,.002],[.24,.03],[.232,.03],[.22,.012],[0,.012]],SHINE,24)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;rod(m,black,Math.cos(a)*.205,.215,Math.sin(a)*.205,.007,.43,METAL,5)}
  for(const a of [.5,.5+Math.PI/2])slab(m,black,0,.09,0,.41,.009,.009,METAL,[0,-a,0])
 }
 // 品書き。会期中の写真では黒い丸卓の上に開いて置かれている。
 {const [w,s]=stands[0],y=F1+.722,c=[.93,.92,.90],lay=(name,d)=>page(name,[[w+.1485,s+d-.105,y],[w+.1485,s+d+.105,y],[w-.1485,s+d+.105,y],[w-.1485,s+d-.105,y]],c);lay('drink',-.106);lay('food',.106)}
 // 赤い椅子。丸い座と、体を囲む背の帯。
 for(const [w,s,a]of reds){
  const m=pose(w,s,F1,a*deg),c=[.70,.085,.13]
  rod(m,c,0,.35,0,.30,.19,FELT,22,.285)
  const q=[];for(let i=0;i<=14;i++){const t=(-15+210*i/14)*deg;q.push([Math.cos(t),Math.sin(t)])}
  solid(m,c,[...q.map(([x,y])=>[x*.335,y*.335]),...q.reverse().map(([x,y])=>[x*.245,y*.245])],.50,.21)
  for(const t of [-15,55,125,195])rod(m,black,Math.cos(t*deg)*.325,.29,-Math.sin(t*deg)*.325,.011,.58,METAL,6)
 }
 // 入口の内側の、金の頭の杭と赤い綱
 for(const [w,s]of posts){const m=pose(w,s,F1);turned(m,black,0,0,0,[[0,.03],[.15,.012],[.16,.002]],SHINE,20);rod(m,black,0,.48,0,.021,.92,SHINE,10);turned(m,[.86,.62,.24],0,.88,0,[[.026,0],[.034,.02],[.034,.05],[.02,.06],[.018,.09],[.042,.115],[.05,.15],[.036,.185],[0,.198]],METAL,12)}
 for(let i=1;i<posts.length;i++){
  const [a,c]=[posts[i-1],posts[i]],L=Array.from({length:9},(_,j)=>{const t=j/8,k=.06+.88*t;return new T.Vector3(a[0]+(c[0]-a[0])*k,F1+.90-.34*4*t*(1-t)*.75,-(a[1]+(c[1]-a[1])*k))})
  put(new T.TubeGeometry(new T.CatmullRomCurve3(L),14,.019,7),X,[.66,.05,.085],0,0,0,FELT)
 }
 // 窓際の鉢植え
 {const [w,s]=[1.15,25.08];turned(pose(w,s,F1),[.74,.72,.68],0,0,0,[[0,.002],[.15,.002],[.19,.36],[.17,.36],[.16,.32],[0,.32]],0,14);rod(X,[.30,.21,.14],w,.95,-s,.012,.7,0,6);for(const [y,r,n]of [[.62,.34,18],[.95,.36,20],[1.25,.30,18]])sprout(w,s,y,r,.32,n,[.22,.42,.15])}
}
