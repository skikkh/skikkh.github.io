// P23 1階の三室と前室。壁の曲線は公式平面図、高さと版面の並びは会期写真に合わせる。
import {FLOOR,entry,exit,red1,red2,white1,white2,blue1,ring,deskRing,polar,arc,stage,notes,portraits,exitSide,route,within,leaves,curve,CAFE,bow,cafeDoor,cafeRoom,bar,panes,tables,sofas,stool,sake,pot,queue} from './hall-p23-plan.js'
import {lighting,aim,mul} from './hall-p23-kit.js'
import {clip} from './hall-p23-piano.js'
const pi=Math.PI,rad=pi/180
const RED=[.76,.085,.088],WHITE=[.86,.835,.83],BLACK=[.022,.022,.025],INK=[.045,.04,.045],NEON=[1.75,.16,.13],PRINT=[.74,.07,.06]
const HIGH=4.9,TOP=9.75
// 展示面に向く側を front で示す。
const lines={
 赤一:curve(red1,.3,[4,0]),赤二:curve(red2,.3,[-2,-11]),白一:curve(white1,.3,[0,-9]),白二:curve(white2,.3,[-7,-3]),青:curve(blue1,.3,[3,1])
}
function straight(p,q,front){
 let [a,b]=[p,q]
 if(-(b[1]-a[1])*(front[0]-a[0])+(b[0]-a[0])*(front[1]-a[1])<0)[a,b]=[q,p]
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/length,z=(b[1]-a[1])/length
 return {length,at:(s,off=0)=>({u:a[0]+x*s-z*off,v:a[1]+z*s+x*off,n:[-z,0,x],s})}
}
// 円に沿う面。inside は円の中心から見る面。
function round(c,r,a,b,inside=true){
 const [m,n]=inside?[Math.min(a,b),Math.max(a,b)]:[Math.max(a,b),Math.min(a,b)],k=inside?1:-1
 // 中心から見て左から右は角度の増える向き（v は手前が正）。
 return {length:Math.abs(b-a)*rad*r,at(s,off=0){const t=(m*rad+k*s/r),e=r-k*off;return {u:c.u+e*Math.cos(t),v:c.v+e*Math.sin(t),n:[-k*Math.cos(t),0,-k*Math.sin(t)],s}}}
}
const spread=(path,first,step,off,y,c,r,o)=>{
 const out=[]
 for(let s=first;s<path.length;s+=step){const q=path.at(s,off);out.push({p:[q.u,y,q.v],c,r,...o})}
 return out
}
export function lamps(){
 const {赤一,白一,白二,青}=lines
 return lighting({
  前室:{ambient:[.17,.155,.155],lamps:[{p:[1.2,3,5.6],c:[1,.92,.86],r:1.5,wrap:.2},{p:[-1.1,3,4.95],c:[.95,.86,.82],r:1.4,wrap:.2},{p:[-.75,2.2,5.05],c:[1.75,1.8,1.85],r:1,wrap:.25}]},
  第1室:{ambient:[.045,.055,.095],lamps:[
   ...spread(青,.8,1.45,.55,2.2,[.075,.2,.62],1.8,{wrap:.3}),
   ...spread(赤一,1,1.7,1.65,4.5,[.62,.58,.565],2.3,{wrap:.12}),
   {p:[stage.u,2.95,stage.v],c:[1.75,1.22,.62],r:1.35,wrap:.1},
   aim([1.5,4.6,4],[2.6,1,2.6],[2,1.7,1.25],2.3,.94,.78)]},
  吊灯:{ambient:[.5,.46,.4],lamps:[{p:[.9,3.9,3.6],c:[.7,.62,.5],r:3},{p:[4.2,2.2,.8],c:[.4,.42,.55],r:3}]},
  第2室:{ambient:[.1,.096,.1],lamps:[
   ...spread(白一,.6,1.35,1.3,4.5,[.5,.475,.472],2.1,{wrap:.22}),
   ...spread(白二,.8,1.6,1.35,4.5,[.46,.434,.43],2.1,{wrap:.22}),
   ...notes.map(({head:[u,v]})=>({p:[u,1.7,v],c:[.42,.03,.025],r:.75,wrap:.4}))]},
  第3室:{ambient:[.032,.032,.048],lamps:[
   ...[-125,-85,-45,-5,35,75,115,160,205].map(a=>{const [u,v]=polar(ring,3.9,a);return {p:[u,3.6,v],c:[.24,.21,.27],r:2.4,wrap:.45}}),
   {p:[deskRing.u,3.4,deskRing.v],c:[1.5,1.35,1.35],r:2,wrap:.1},
   ...[-77,-40,-4,34].map(a=>{const [u,v]=polar(deskRing,2.62,a);return {p:[u,1.25,v],c:[.16,.3,.5],r:.6,wrap:.3}}),
   ...[-66,-48,-30,-12,6,28].map(a=>{const [u,v]=polar(deskRing,3.72,a);return {p:[u,.1,v],c:[1.5,.88,.36],r:.5,wrap:.25}})]},
  出口:{ambient:[.3,.28,.28],lamps:[{p:[-6.4,4.3,3.7],c:[1.7,1.55,1.4],r:2,wrap:.2},{p:[-8.4,4.3,2.7],c:[1.5,1.35,1.25],r:2,wrap:.2}]}
 })
}
const roomAt=(u,v)=>{
 if(Math.hypot(u-ring.u,v-ring.v)<5.3)return '第3室'
 if(v>4.72&&u>-3)return '前室'
 if(u<-4&&v>1.2)return '出口'
 return v>-6.2&&u>-3?'第1室':'第2室'
}
export function build(solid,ink,image,yard,art){
 const {rect,size,pick}=art,{赤一,赤二,白一,白二,青}=lines
 const all=name=>{for(const k of [solid,ink,image])k.in(name)}
 // 版下を壁の s（左端）と上端へ置く。書体の幅が違う端末では max に合わせて縮める。
 const put=(path,key,s,top,scale,c,{max=99,off=.012,glow}={})=>{
  const [w,h]=size[key],k=Math.min(scale,max/w)
  ink.wall(path,top-h*k,top,c,{s0:s,s1:s+w*k,off,rect:rect[key],glow,rise:1.2,step:.22})
  return s+w*k
 }
 const picture=(path,key,s,top,w,c,o={})=>put(path,key,s,top,w/size[key][0],c,o)
 const box=(...a)=>solid.box(...a)
 // 判読できない本文は、確認できた行数と行長の濃淡だけを面として残す。
 const rows=(path,s,top,w,count,lead,h,c,seed=3)=>{
  for(let i=0;i<count;i++)solid.wall(path,top-i*lead-h,top-i*lead,c,{s0:s,s1:s+w*(i===count-1?.55:.9+.1*Math.abs(Math.sin(i*seed))),off:.006,step:.6,rise:1})
 }
 const plain=(p,q,front,y0,y1,c,o)=>solid.wall(straight(p,q,front),y0,y1,c,o)

 // 床。半メートルの升へ切り、照明の落ち方を頂点に残す。
 const body=[[-13,-14.3],[12.96,-14.3],[12.96,4.7],[3.44,4.7],[3.03,6.16],[2.18,6.5],[1.33,6.71],[.48,6.84],[-.46,6.8],[-1.54,6.09],[-2.22,5.51],[-2.9,4.7],[exit.right,4.7],[exit.right,4.735],[exit.left,4.735],[exit.left,4.7],[-9.2,4.7],[-13,-3.16]]
 for(let i=-26;i<26;i++)for(let j=-29;j<15;j++){
  const [u,v]=[i/2,j/2],cell=[[u,v],[u+.5,v],[u+.5,v+.5],[u,v+.5]]
  if(clip(route,cell).length<3)continue
  const part=clip(body,cell)
  if(part.length<3)continue
  solid.in(roomAt(u+.25,v+.25)).plate(part,FLOOR,[.082,.086,.098],{gloss:.55})
 }
 solid.in('第3室')
 for(let i=0;i<5;i++)for(let k=0;k<48;k++){
  const r=i*.5,a=k*7.5,p=[polar(deskRing,r,a),polar(deskRing,r+.5,a),polar(deskRing,r+.5,a+7.5),polar(deskRing,r,a+7.5)]
  solid.quad(p.map(([u,v])=>[u,FLOOR+.004,v]),[0,1,0],[.62,.04,.045],{gloss:.3})
 }
 // 天井。第1・2室は低く、円環の上だけ吹抜けへつながる。
 const outer=[[-12.98,-14.28],[12.94,-14.28],[12.94,4.68],[-9.2,4.68],[-12.98,-3.16]]
 solid.in('第2室').plate(outer,HIGH,BLACK,{down:true,holes:[arc(ring,5.42,0,354,6)]})
 solid.in('第3室').plate(arc(ring,5.5,0,354,6),TOP,BLACK,{down:true})
 for(let i=-4;i<5;i++){const u=ring.u+i*1.18,h=Math.sqrt(5.4**2-(i*1.18)**2);box(u,TOP-.18,ring.v,.13,.34,h*2,[.045,.045,.052])}
 for(let i=-14;i<15;i++){const v=ring.v+i*.37,h=Math.sqrt(5.4**2-(i*.37)**2);box(ring.u,TOP-.03,v,h*2,.035,.12,[.03,.03,.034])}
 solid.wall(round(ring,5.42,0,360),HIGH-1,TOP,[.028,.028,.034],{step:.8,rise:1.2})
 const under=(u,v)=>{solid.in(roomAt(u,v));return true}
 for(let i=0;i<8;i++){const v=-12.6+i*2.3;for(const [u0,u1] of [[-12,12]]){
  for(let u=u0;u<u1;u+=2){if(Math.hypot(u+1-ring.u,v-ring.v)<6.3||u<-9.6&&v>0)continue;under(u+1,v);box(u+1,HIGH-.13,v,2,.24,.11,[.04,.04,.045])}
 }}
 // 照射方向のわかる小型の投光器。レンズだけを光らせる。
 const spot=(u,y,v,to,c=[1.7,1.55,1.35])=>{
  under(u,v)
  const d=[to[0]-u,to[1]-y,to[2]-v],l=Math.hypot(...d),q=d.map(k=>k/l),e=[u+q[0]*.2,y+q[1]*.2,v+q[2]*.2]
  solid.rod([u,HIGH,v],[u,y,v],.012,BLACK,{n:5});solid.rod([u,y,v],e,.052,[.05,.05,.055],{n:9,gloss:.2})
  solid.rod(e,e.map((k,i)=>k+q[i]*.004),.042,c,{n:9,glow:1})
 }
 for(const [path,off,step] of [[赤一,1.7,1.7],[白一,1.35,1.35],[白二,1.35,1.6]])for(let s=.8;s<path.length;s+=step){const a=path.at(s,off),b=path.at(s,0);spot(a.u,4.52,a.v,[b.u,2.1,b.v])}
 for(const path of [赤一,白一,白二]){let last;for(let s=.4;s<path.length;s+=.8){const a=path.at(s,path===赤一?1.7:1.35);under(a.u,a.v);if(last)solid.rod(last,[a.u,4.72,a.v],.018,[.03,.03,.033],{n:4,caps:false});last=[a.u,4.72,a.v]}}
 spot(1.5,4.5,4,[2.6,1,2.6]);spot(3.7,4.5,.4,[2.7,1,2.6])
 // 空調機。第1室の奥の黒天井に見える白灰の格子。
 solid.in('第1室');box(2.7,HIGH-.1,-3.6,.9,.12,.9,[.3,.31,.33]);for(let i=0;i<7;i++)box(2.38+i*.107,HIGH-.165,-3.6,.045,.02,.72,[.09,.09,.1])
 solid.rod([.9,4.55,-6],[4.6,4.55,-6.1],.09,[.06,.06,.068],{n:10})

 // 前室
 all('前室')
 solid.plate([[-2.88,4.72],[-2.22,5.5],[-1.54,6.07],[-.46,6.7],[.5,6.74],[1.33,6.6],[2.14,6.4],[2.98,6.08],[3.42,4.72]],3.3,BLACK,{down:true})
 // 内壁は暗い灰色。上は赤みの残る暗部で、境に白い線状の灯が通る。
 const SLATE=[.17,.178,.2],cove=[[-2.42,4.8],[-1.88,5.42],[-1.28,5.92],[-.36,6.5]]
 for(let i=0;i<3;i++){plain(cove[i],cove[i+1],[1,5],FLOOR,2.42,SLATE);plain(cove[i],cove[i+1],[1,5],2.42,3.3,[.15,.05,.05])}
 {const [p,q]=[[-2.02,5.13],[-.66,6.2]];solid.rod([p[0],2.4,p[1]],[q[0],2.4,q[1]],.03,[.06,.06,.065],{n:8});solid.rod([p[0],2.375,p[1]],[q[0],2.375,q[1]],.013,[1.7,1.85,1.95],{n:8,glow:1})}
 // 外壁の裏から8〜10cm控え、開口の高さだけ見込みを外壁面までつなぐ。
 const inA=[.52,6.73],inB=[2.13,6.4]
 plain([-.36,6.5],inA,[1,5],FLOOR,3.3,BLACK);plain(inA,entry.a,[1.4,6.7],FLOOR,entry.h,BLACK);plain(inB,entry.b,[1.2,6.6],FLOOR,entry.h,BLACK)
 solid.quad([[...entry.a],[...entry.b],inB,inA].map(([u,v])=>[u,entry.h,v]),[0,-1,0],BLACK)
 plain(inB,[2.93,6.05],[1,5],FLOOR,3.3,BLACK);plain([2.93,6.05],[3.28,4.72],[1,5],FLOOR,3.3,BLACK)
 plain(inA,inB,[1,5],entry.h,3.3,BLACK)
 const welcome=straight([.42,4.72],[3.28,4.72],[1.8,6])
 solid.wall(welcome,FLOOR,3.3,BLACK)
 solid.wall(welcome,.72,2.92,[.012,.012,.016],{s0:.22,s1:2.64,off:.05,glow:1});for(const [s0,s1,y0,y1] of [[.18,.22,.68,2.96],[2.64,2.68,.68,2.96],[.18,2.68,.68,.72],[.18,2.68,2.92,2.96]])solid.wall(welcome,y0,y1,[.04,.04,.045],{s0,s1,off:.05})
 const lit={glow:1,off:.058},snow=[1.28,1.26,1.22]
 // 会期写真の画面の割付。左に大きな国旗、右へずれる三言語、最後の行の左に小さな欧州旗。
 put(welcome,'迎え',.83,2.62,.0032,snow,{max:1.12,...lit});put(welcome,'迎え英',1.36,2.09,.0032,snow,{max:1.18,...lit});put(welcome,'迎え独',1.05,1.73,.0032,snow,{max:1.32,...lit})
 for(let i=0;i<3;i++)solid.wall(welcome,2.06-.147*(i+1),2.06-.147*i,i===1?[1.1,1.1,1.08]:[1,.06,.06],{s0:.33,s1:.98,off:.056,glow:1})
 solid.wall(welcome,1.42,1.54,[.03,.1,.52],{s0:.8,s1:.98,off:.056,glow:1})
 for(let i=0;i<12;i++){const a=i*pi/6,s=.89+.038*Math.cos(a),y=1.48+.038*Math.sin(a);const star=Array.from({length:11},(_,k)=>{const t=k*pi/5+pi/2,m=k%2?.0034:.0085;return [s+m*Math.cos(t),y+m*Math.sin(t)]});for(let k=0;k<10;k++){const q=j=>{const f=welcome.at(star[j][0],.059);return [f.u,star[j][1],f.v]},c=welcome.at(s,.059);solid.quad([[c.u,y,c.v],q(k),q(k+1)],c.n,[1.25,1,.12],{glow:1})}}
 // 赤いパネル。左辺は垂直、右辺だけ下へ広がる。円の中の細目は写真で読めず、行の濃淡だけを置く。
 {const face=straight([-1.8,5.38],[-.72,6.18],[1,5]),[w,y0,y1]=[1.26,.44,1.84],at=(s,y,o)=>{const q=face.at(s,o);return [q.u,y,q.v]},shape=[[.02,y0],[w+.02,y0],[w-.24,y1],[.02,y1]],n=face.at(0).n
 solid.quad(shape.map(([s,y])=>at(s,y,.05)),n,RED);for(let i=0;i<4;i++){const [p,q]=[shape[i],shape[(i+1)%4]];solid.quad([at(...p,.05),at(...q,.05),at(...q,-.02),at(...p,-.02)],[0,i===2?1:0,i===0?-1:0],mul(RED,.45))}
 const X=.47,Y=1.18,R0=.27;for(let i=0;i<48;i++){const q=k=>at(X+R0*Math.cos(k*pi/24),Y+R0*Math.sin(k*pi/24),.053);solid.quad([at(X,Y,.053),q(i),q(i+1)],n,WHITE)}
 const lay=(key,s,y,k,c,o)=>{const [m,h]=size[key].map(v=>v*k),e=rect[key];ink.quad([at(s,y,o),at(s+m,y,o),at(s+m,y+h,o),at(s,y+h,o)],n,c,{t:[[e[0],e[1]],[e[2],e[1]],[e[2],e[3]],[e[0],e[3]]]})}
 lay('国境',.3,1.12,.0025,WHITE,.052);lay('国土',.255,1.1,.00136,RED,.056);lay('印',.315,.975,.0011,RED,.056)
 for(const [s,y,l] of [[.36,1.37,.15],[.35,1.342,.12],[.33,1.314,.17],[.43,1.04,.16],[.43,1.012,.18],[.43,.984,.12]])solid.quad([at(s,y-.011,.055),at(s+l,y-.011,.055),at(s+l,y,.055),at(s,y,.055)],n,[.82,.45,.44])}
 // 前室から第1室へ抜ける開口の上枠と右の小口。
 solid.wall(straight([-2.42,4.72],[.42,4.72],[0,6]),3.3,HIGH,BLACK)
 solid.in('第1室').wall(straight([-2.42,4.7],[.42,4.7],[0,2]),3,HIGH,BLACK)
 box(-1,3.02,4.71,2.86,.05,.05,BLACK);box(.42,2.05,4.64,.05,4.1,.16,BLACK);plain([-2.42,4.8],[-2.36,4.56],[0,4.6],FLOOR,3.3,BLACK)

 // 第1室。赤壁と青い投影面。
 all('第1室')
 for(const path of [赤一,赤二]){
  all(path===赤一?'第1室':'第2室')
  solid.wall(path,.1,4.4,RED,{step:.28});solid.wall(path,FLOOR,.1,BLACK,{off:-.02});solid.shelf(path,4.4,-.12,0,BLACK);solid.shelf(path,.1,-.02,0,RED,{down:true})
 }
 all('第1室')
 const paper=[1,.95,.94],soft=[.86,.38,.38]
 const guide=(path,key,s,y,c)=>{picture(path,key,s,y+.24,.24,c);put(path,'案内',s+.3,y+.245,.0017,c);put(path,'案内英',s+.3,y+.146,.0017,c);put(path,'案内独',s+.3,y+.07,.0017,c)}
 put(赤一,'日墺題',3,3.86,.0043,paper,{max:2.2});put(赤一,'日墺文',3,2.6,.0027,paper,{max:1.62});guide(赤一,'竪琴',3,1.16,paper)
 put(赤一,'日墺英',5.02,3.1,.0035,paper,{max:1.7});rows(赤一,5.02,2.36,1.12,14,.056,.02,soft,3.1)
 put(赤一,'日墺独',6.55,3.1,.0034,paper,{max:1.7});rows(赤一,6.55,2.36,1.12,14,.056,.02,soft,4.3)
 // 投影面そのものの明るさ。渦のような濃淡を頂点に、文字と影絵は鋭い版に分ける。
 const blue=(f,k,s,y)=>{
  const a=.5+.5*Math.sin(s*1.15+Math.sin(y*1.7)*1.1),b=.5+.5*Math.sin(s*.47-y*1.3+2),c=Math.pow(Math.max(0,Math.sin(s*.62+y*.45)),6),e=.72+.28*Math.sin(pi*k)
  return [(.024+.055*b*a+.11*c)*e,(.15+.19*a*b+.2*c)*e,(.37+.29*a*b+.22*c)*e]
 }
 solid.wall(青,.42,3.95,blue,{glow:1,step:.16,rise:.24});solid.wall(青,FLOOR,.42,BLACK,{off:-.03});solid.shelf(青,.42,-.03,0,BLACK,{down:true});solid.wall(青,3.95,4.05,BLACK,{off:.015});solid.shelf(青,3.95,0,.015,BLACK,{down:true})
 const beam={glow:1,off:.01},star=[.95,1.12,1.32]
 for(const [s,top,w] of [[.2,3.7,2],[2.2,3.75,2.1],[4.3,3.3,1.9],[6.1,3.8,2.1],[8.1,3.4,1.9],[10,3.8,2.2],[12.2,3.5,2.1],[1.4,2.2,1.5],[5.3,2.1,1.5],[10.9,2.2,1.6]])picture(青,'音符群',s,top,w,star,beam)
 // 渦を巻く音の帯。
 for(let k=0;k<5;k++)solid.trace(青,Array.from({length:90},(_,i)=>{const t=i/89;return [.4+t*13.6,2.2+.86*Math.sin(t*9+.1*k)+.32*Math.sin(t*21)+.055*k]}),.008,[.36,.6,.95],.006)
 picture(青,'歌手',.3,3.3,2.2,[.72,.78,1.05],beam);put(青,'ファルコ',2.35,3.15,.0062,snow,beam)
 picture(青,'作曲家',3.55,3.2,2.05,[.95,.075,.07],beam);picture(青,'鬘',3.55,3.2,2.05,[1.12,1.04,.94],{glow:1,off:.014})
 put(青,'Music',1.95,1.62,.0088,snow,{glow:1,off:.02,max:3})
 put(青,'モーツァルト',5.4,2.5,.0052,snow,beam);put(青,'音楽',5.3,3.86,.0096,[1.5,.33,.08],{glow:1,off:.02,max:2.3});put(青,'佐渡',7.35,1.75,.0052,snow,beam)
 picture(青,'灯影',7.7,3.93,2.15,[.6,.9,1.6],beam);picture(青,'灯影',10.7,3.93,2.3,[.6,.9,1.6],beam)
 // 舞台上の黒い円盤
 solid.rod([stage.u,HIGH,stage.v],[stage.u,HIGH-.16,stage.v],1.15,[.03,.03,.034],{n:40});

 // 第2室
 all('第2室')
 put(赤二,'革新題',1.75,3.86,.0036,paper,{max:1.75});put(赤二,'革新文',1.75,2.62,.0028,paper,{max:1.42});guide(赤二,'鍵盤',1.75,1.16,paper)
 put(赤二,'革新独',3.6,3.86,.0034,paper,{max:1.7});put(赤二,'革新英',3.6,3.18,.0036,paper,{max:1.95});put(赤二,'革新文英',3.6,2.36,.003,paper,{max:1.08});put(赤二,'革新文独',4.86,2.36,.0031,paper,{max:1.02})
 for(const path of [白一,白二]){solid.wall(path,.1,4,WHITE,{step:.26,rise:.36});solid.wall(path,FLOOR,.1,BLACK,{off:-.02});solid.shelf(path,4,-.12,0,BLACK)}
 const face=(k,s,top,w=1.02)=>picture(白一,'肖像'+k,s-.065,top,w*1.147,WHITE)
 const quote=(k,s,top,max=2.5)=>{let y=top;for(const [q,c] of [['文',PRINT],['英',PRINT],['独',PRINT]]){const [w,h]=size[k+q],m=Math.min(.0031,max/w);put(白一,k+q,s,y,m,c);y-=h*m+.035}return y}
 const title=(k,s,y,year=true)=>{const [,h]=size[k+'名'];put(白一,k+'名',s,y,.0032,PRINT);if(year)put(白一,k+'年',s,y-h*.0032+.01,.0032,PRINT)}
 quote('S',.28,3.72,2.3);face('S',1.66,2.26,.94);title('S',.24,2.1);put(白一,'S歴',.24,1.74,.0027,PRINT,{max:1.12});put(白一,'S歴英',.24,1.28,.0027,PRINT,{max:1.02});rows(白一,.27,1.03,.86,2,.054,.018,[.78,.4,.4],2.3)
 face('F',3.02,3.72);title('F',2.76,2.3);put(白一,'F歴',2.76,1.93,.0026,PRINT,{max:.98});put(白一,'F歴独',2.76,1.5,.0026,PRINT,{max:.98});quote('F',3.86,1.92,1.5)
 quote('M',5.35,3.74,2.2);face('M',6.62,2.32);title('M',5.62,1.72,false);rows(白一,5.62,1.52,.82,7,.05,.018,[.78,.4,.4],2.9)
 face('E',8.12,3.66,1.08);title('E',7.92,2.1,false);rows(白一,7.92,1.86,.9,7,.05,.018,[.78,.4,.4],3.7);
 // 写真で断片だけ読めた引用。読めた字は元の行へ置き、隠れた前後は行の幅だけを残す。
 const veil=[.82,.5,.49],strip=(s0,s1,y,h=.07)=>solid.wall(白一,y-h,y,veil,{s0,s1,off:.006,step:.4,rise:1})
 put(白一,'E文上',9.42,1.80,.0031,PRINT);strip(9.04,9.4,1.755);strip(10.12,10.26,1.755);put(白一,'E文下',9.42,1.63,.0031,PRINT);strip(9.04,9.4,1.585)
 put(白一,'E英上',9.02,1.42,.0031,PRINT,{max:.98});strip(10,10.26,1.390);put(白一,'E英下',9.42,1.29,.0031,PRINT);strip(9.04,9.4,1.260);strip(9.04,9.24,1.130,.05);put(白一,'E独',9.25,1.16,.0031,PRINT,{max:.95});strip(9.04,9.9,1.020,.05)
 quote('Z',10.35,3.66,2.25);face('Z',12.34,2.95,1.06);title('Z',10.62,2.12);put(白一,'Z歴和',10.62,1.5,.0026,PRINT,{max:.92});put(白一,'Z歴',11.6,1.5,.0026,PRINT,{max:.92});put(白一,'Z歴独',12.58,1.48,.0026,PRINT,{max:.92})
 // 人物をつなぐ黒い波線。写真と同じく文を避けて肖像の縁へ寄せる。
 const thread=(path,list,width=.011)=>{
  const out=[]
  for(let i=0;i<list.length-1;i++){const p=list[Math.max(0,i-1)],q=list[i],r=list[i+1],e=list[Math.min(list.length-1,i+2)];for(let j=0;j<14;j++){const t=j/14;out.push([0,1].map(k=>.5*(2*q[k]+(r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-e[k])*t*t+(3*q[k]-p[k]-3*r[k]+e[k])*t*t*t)))}}
  solid.trace(path,[...out,list.at(-1)].map(([a,b])=>[a,Math.max(.14,Math.min(3.96,b))]),width,INK,.007)
 }
 for(const list of [
  [[.02,2.5],[.7,2.28],[1.5,2.42],[2.4,2.46],[2.85,2.9],[3.08,3.2]],[[2.42,1.6],[2.62,1.3],[2.68,.8],[3.3,.6],[4.6,.52],[5.7,.72],[6.7,1.5]],
  [[4.02,3.3],[4.5,2.7],[4.9,2.12],[5.3,2.2],[6,2.28],[6.68,1.95]],[[7.6,1.8],[7.72,2.5],[7.9,3.1],[8.2,3.3]],[[9.18,3.2],[9.7,2.5],[10.3,2.24],[11.4,2.26],[12.3,2.5]],
  [[7.55,1.3],[8.2,.9],[9.4,.62],[10.8,.86],[12,.7],[12.9,1.1],[13.62,.9]],[[.02,.62],[1,.42],[1.9,.66],[2.9,.34],[4.2,.3],[5.8,.44],[7.6,.36],[9.6,.32],[11.5,.42],[13.62,.36]],[[13.3,2.6],[13.45,3.1],[13.62,3.3]]
 ])thread(白一,list)
 for(const [path,y] of [[赤一,4.4],[赤二,4.4],[白一,4],[白二,4],[青,4.05]])solid.wall(path,y-.05,HIGH+.01,BLACK,{off:-.12,rise:1,step:.5})
 // 角と裏側の小口
 plain([-4.46,-11.69],[-4.52,-12.5],[-6,-11],FLOOR,HIGH,BLACK);plain([-4.52,-12.5],[-5.05,-12.47],[-5,-10],FLOOR,HIGH,BLACK)
 box(-4.49,2,-11.7,.07,4,.12,WHITE)
 // 五本の音符
 for(const {pole:[u,v],head:[a,b],key} of notes){
  let d=[a-u,b-v];const l=Math.hypot(...d);d=d.map(k=>k/l);const f=[-d[1]*-1,d[0]*-1],turn=Math.atan2(f[1],f[0])
  // f は入口側。d は柱から頭へ。
  const at=(x,y,z)=>[u+f[0]*x+d[0]*z,y,v+f[1]*x+d[1]*z],N=(x,y,z)=>[f[0]*x+d[0]*z,y,f[1]*x+d[1]*z]
  box(u,HIGH/2,v,.12,HIGH,.12,BLACK,{a:turn,gloss:.15})
  box(u+f[0]*.061,1.95,v+f[1]*.061,.006,1.94,.034,NEON,{a:turn,glow:1})
  // 柱の北側へ流れる旗
  const flag=t=>[2.93-.34*t-.16*t*t*(1-t),-.05-.36*t*t-.06*t]
  for(let i=0;i<9;i++){
   const [y0,z0]=flag(i/9),[y1,z1]=flag((i+1)/9),w0=.13*(1-.55*i/9),w1=.13*(1-.55*(i+1)/9)
   for(const x of [-.06,.06])solid.quad([at(x,y0,z0),at(x,y1,z1),at(x,y1-w1,z1),at(x,y0-w0,z0)],N(Math.sign(x),0,0),BLACK)
   solid.quad([at(-.06,y0,z0),at(.06,y0,z0),at(.06,y1,z1),at(-.06,y1,z1)],[0,1,0],BLACK);solid.quad([at(-.06,y0-w0,z0),at(.06,y0-w0,z0),at(.06,y1-w1,z1),at(-.06,y1-w1,z1)],[0,-1,0],BLACK)
   solid.quad([at(.063,y0-.004,z0),at(.063,y1-.004,z1),at(.063,y1-.034,z1),at(.063,y0-.034,z0)],N(1,0,0),NEON,{glow:1})
  }
  const c=[a,1.1,b],R1=.37,h=.13,go=x=>[a+f[0]*x,1.1,b+f[1]*x]
  solid.rod(go(-h),go(h),R1,BLACK,{n:44,gloss:.35})
  const disc=(x,r0,r1,c0,s,o={glow:1})=>{for(let i=0;i<48;i++){const g=(r,k)=>{const t=k*pi/24;return [a+f[0]*x+d[0]*r*Math.cos(t),1.1+r*Math.sin(t),b+f[1]*x+d[1]*r*Math.cos(t)]};solid.quad(r0?[g(r0,i),g(r0,i+1),g(r1,i+1),g(r1,i)]:[g(0,0),g(r1,i),g(r1,i+1)],N(s,0,0),c0,o)}}
  disc(h+.004,.315,.343,NEON,1);disc(h+.003,.343,.352,[.6,.05,.04],1);disc(-h-.004,.34,.352,[.62,.045,.04],-1)
  // 柱から頭を見る向き d は、入口側から見て左。
  const [w0,h0]=size[key],k=Math.min(.5/w0,.42/h0),e=rect[key],W=w0*k/2,H=h0*k/2,g=(z,y)=>[a+f[0]*(h+.006)-d[0]*z,1.1+y,b+f[1]*(h+.006)-d[1]*z]
  ink.quad([g(-W,-H),g(W,-H),g(W,H),g(-W,H)],N(1,0,0),[1.95,.34,.27],{t:[[e[0],e[1]],[e[2],e[1]],[e[2],e[3]],[e[0],e[3]]],glow:1})
  const p=pick['円'+notes.findIndex(q=>q.key===key)],m=x=>[(p[0]+p[2])/2+(p[2]-p[0])/2*x[0],(p[1]+p[3])/2+(p[3]-p[1])/2*x[1]],back=(z,y)=>[a-f[0]*(h+.005)+d[0]*z,1.1+y,b-f[1]*(h+.005)+d[1]*z]
  for(let i=0;i<40;i++){const q=[[0,0],...[i,i+1].map(j=>[Math.cos(j*pi/20),Math.sin(j*pi/20)])];image.quad(q.map(([x,y])=>back(x*.3,y*.3)),N(-1,0,0),[1.12,1.12,1.12],{t:q.map(m),glow:1})}
 }
 // 立つと案内が始まる赤い発光床
 box(-.95,FLOOR+.004,-10.35,.56,.008,.56,[.3,.03,.03],{a:.12});box(-.95,FLOOR+.009,-10.35,.53,.004,.53,[1.05,.27,.22],{a:.12,glow:1})
 // 黒天井から吊る赤い音符と休符
 const oval=(x,y,r)=>Array.from({length:12},(_,i)=>{const t=i*pi/6;return [x+r*Math.cos(t)-.25*r*Math.sin(t),y+r*.7*Math.sin(t)]})
 const shapes={
  八分:[oval(0,0,.075),[[.055,0],[.076,0],[.076,.34],[.055,.34]],[[.076,.34],[.1,.26],[.17,.2],[.16,.1],[.145,.17],[.076,.24]]],
  連桁:[oval(0,0,.075),oval(.27,.03,.075),[[.055,0],[.076,0],[.076,.33],[.055,.33]],[[.325,.03],[.346,.03],[.346,.36],[.325,.36]],[[.055,.26],[.346,.29],[.346,.36],[.055,.33]]],
  二重:[oval(0,0,.072),oval(.27,.03,.072),oval(.54,.06,.072),[[.053,0],[.074,0],[.074,.36],[.053,.36]],[[.323,.03],[.344,.03],[.344,.39],[.323,.39]],[[.593,.06],[.614,.06],[.614,.42],[.593,.42]],[[.053,.31],[.614,.37],[.614,.42],[.053,.36]],[[.053,.22],[.614,.28],[.614,.33],[.053,.27]]],
  休符:[[[0,.36],[.12,.23],[.06,.14],[.14,.03],[.08,.05],[.03,.0],[.08,-.08],[-.02,.0],[.02,.08],[.05,.08],[-.02,.17],[.05,.25],[-.02,.34]]],
  四分:[oval(0,0,.078),[[.056,0],[.08,0],[.08,.38],[.056,.38]]]
 }
 const hung=[[3.6,3.95,-8.2,'八分'],[2.1,4.1,-9.4,'連桁'],[1.4,3.8,-10.5,'休符'],[.5,4.15,-9.2,'二重'],[-.4,3.9,-11.4,'八分'],[-1.4,4.1,-10.1,'連桁'],[-2.4,3.8,-11.2,'休符'],[-3.2,4.1,-10.2,'二重'],[-4.1,3.9,-11,'四分'],[-5.2,4.05,-10,'連桁'],[-6.3,3.85,-11.2,'八分'],[-7.2,4.1,-10.1,'休符'],[-8.2,3.95,-9.9,'連桁'],[.2,3.75,-10.4,'四分'],[-9.2,4.1,-8.6,'八分']]
 for(const [i,[u,y,v,kind]] of hung.entries()){
  const a=pi/2+.5*Math.sin(i*2.4),c=[Math.cos(a),Math.sin(a)],e=[-c[1],c[0]]
  for(const poly of shapes[kind])solid.slab(poly,(x,z,t)=>[u+c[0]*x+e[0]*t,y+z,v+c[1]*x+e[1]*t],.045,[1.05,.08,.075])
  solid.rod([u+c[0]*.07,y+.3,v+c[1]*.07],[u+c[0]*.07,HIGH,v+c[1]*.07],.0025,[.12,.12,.13],{n:3,caps:false})
 }
 // 未来の壁。五線、音符、三言語の呼び掛け、参加者の円い画面。
 put(白二,'未来題',5.1,3.12,.0033,PRINT,{max:1.62});put(白二,'未来英',6.68,3.72,.0033,PRINT,{max:2.6});put(白二,'未来独',7.72,3.08,.0033,PRINT,{max:1.9})
 put(白二,'未来文',5.1,2.4,.0027,PRINT,{max:1.16});put(白二,'未来文英',6.68,2.4,.0027,PRINT,{max:.94});put(白二,'未来文独',7.72,2.4,.0027,PRINT,{max:.94})
 picture(白二,'鳥',5.1,1.14,.2,RED);for(const [k,y] of [['案内',1.145],['案内英',1.063],['案内独',1]])put(白二,k,5.35,y,.0014,PRINT)
 for(let k=0;k<5;k++){
  const d=k*.17,h=k-2
  thread(白二,[[.03,1.9+d],[1.2,2.35+d],[2.6,2.3+d*1.1],[3.8,2+d*1.5],...(k>1?[[4.9,3.2+h*.18],[6.1,3.62+h*.1],[7.6,3.8+h*.06],[9.2,3.62+h*.1]]:[[4.6,1.25+k*.16],[5.4,.66+k*.13],[7,.46+k*.12],[8.6,.74+k*.15]]),[10.2,2.45+d],[11.6,2.75+d],[13.1,2.55+d],[14.8,2+d],[16.4,2.2+d],[白二.length-.03,2.7+d]],.01)
 }
 const wall=(path,poly,s,y,k,c)=>{for(const q of poly)for(let i=1;i<q.length-1;i++){const m=([a,b])=>{const f=path.at(s+a*k,.01);return [f.u,y+b*k,f.v]};solid.quad([q[0],q[i],q[i+1]].map(m),path.at(s,.01).n,c)}}
 for(const [s,y,kind] of [[.8,2.5,'連桁'],[1.7,1.7,'四分'],[2.4,2.9,'八分'],[3.1,2.2,'連桁'],[3.9,3,'四分'],[4.4,1.9,'連桁'],[9.1,1.8,'四分'],[9.45,2.05,'八分'],[10.2,3.1,'連桁'],[11.6,3.2,'四分'],[12.6,2.9,'連桁'],[13.8,3.3,'八分'],[15,2.7,'連桁'],[16.2,3.1,'四分'],[16.8,2.2,'連桁']])wall(白二,shapes[kind].filter(q=>q.length!==6),s,y,.72,INK)
 for(const f of portraits){
  const s=白二.length*f,q=白二.at(s,.22),n=q.n,e=[-n[2],0,n[0]].map(v=>-v),y=1.42,turn=Math.atan2(n[2],n[0])
  box(q.u-n[0]*.05,1.45,q.v-n[2]*.05,.08,2.86,.1,BLACK,{a:turn})
  solid.rod([q.u-n[0]*.07,y,q.v-n[2]*.07],[q.u+n[0]*.07,y,q.v+n[2]*.07],.33,BLACK,{n:40,gloss:.35})
  const g=(x,h,o)=>[q.u+n[0]*o+e[0]*x,y+h,q.v+n[2]*o+e[2]*x],p=pick.円5
  for(let i=0;i<40;i++){
   const c=[i,i+1].map(j=>[Math.cos(j*pi/20),Math.sin(j*pi/20)]),u=[[0,0],...c]
   image.quad(u.map(([x,h])=>g(x*.27,h*.27,.075)),n,[1.05,1.05,1.05],{t:u.map(x=>[(p[0]+p[2])/2+(p[2]-p[0])/2*x[0],(p[1]+p[3])/2+(p[3]-p[1])/2*x[1]]),glow:1})
   solid.quad([g(c[0][0]*.285,c[0][1]*.285,.074),g(c[1][0]*.285,c[1][1]*.285,.074),g(c[1][0]*.31,c[1][1]*.31,.074),g(c[0][0]*.31,c[0][1]*.31,.074)],n,NEON,{glow:1})
  }
 }

 // 第3室。黒幕の円環に段違いの投影面を重ねる。
 all('第3室')
 const drape=round(ring,ring.r,ring.from,ring.to)
 solid.wall(drape,FLOOR,HIGH,(f,k,s)=>mul([.034,.034,.04],.62+.38*Math.sin(s*31)),{step:.05,rise:1.7})
 for(const [a,b] of [[[-8.47,-7.71],polar(ring,ring.r,ring.from)],[[-6.6,2.62],polar(ring,ring.r,ring.to)]])plain(a,b,[-10,(a[1]+b[1])/2],FLOOR,HIGH,BLACK)
 const crop=(p,[a,b,c,d])=>[p[0]+(p[2]-p[0])*a,p[1]+(p[3]-p[1])*b,p[0]+(p[2]-p[0])*c,p[1]+(p[3]-p[1])*d]
 for(const [a,b,r,y0,y1,key,cut,k] of [
  [-132,-78,4.96,1.28,4.95,'合奏',[0,0,.5,1],1.18],[-81,-20,4.84,1.1,5.2,'合奏',[.36,0,1,1],1.18],[-22,42,4.97,1.36,4.62,'合奏',[.12,.02,.86,.9],1.18],[39,118,4.84,1.02,5.35,'楽器',[0,.08,1,.92],1.28],
  [-98,-31,5.3,4.6,6.7,'客席',[0,.2,.34,1],1.2],[-33,49,5.23,4.36,7,'客席',[0,0,1,1],1.35],[47,113,5.3,4.55,6.6,'客席',[.66,.2,1,1],1.16],[111,199,5.22,3.96,6.85,'客席',[0,0,1,.95],1.26],[197,264,5.29,4.02,6.6,'客席',[0,.3,.34,1],1.2]
 ]){
  const path=round(ring,r,a,b)
  image.wall(path,y0,y1,[k,k,k],{rect:crop(pick[key],cut),glow:1,step:.35,rise:2})
  for(const y of [y0,y1])solid.shelf(path,y,-.05,0,BLACK,{down:y===y0});for(const s of [0,path.length]){const p=path.at(s,0),q=path.at(s,-.05);solid.quad([[p.u,y0,p.v],[q.u,y0,q.v],[q.u,y1,q.v],[p.u,y1,p.v]],[-p.n[2],0,p.n[0]],BLACK)}
 }
 // 柱と投影機、吊るした環状の配線
 solid.rod([-4.4,FLOOR,-2.5],[-4.4,TOP,-2.5],.105,[.035,.035,.04],{n:18,gloss:.4})
 for(let i=0;i<6;i++){
  const a=(i*60+15)*rad,y=5.3+(i%2)*.75,c=[-4.4+.52*Math.cos(a),y,-2.5+.52*Math.sin(a)],e=[-4.4+.83*Math.cos(a),y-.04,-2.5+.83*Math.sin(a)]
  box(...c,.52,.2,.42,[.045,.045,.052],{a,gloss:.2});solid.rod(e,[-4.4+.9*Math.cos(a),y-.05,-2.5+.9*Math.sin(a)],.075,[.08,.08,.09],{n:12});solid.rod([-4.4+.9*Math.cos(a),y-.05,-2.5+.9*Math.sin(a)],[-4.4+.905*Math.cos(a),y-.05,-2.5+.905*Math.sin(a)],.05,[1.1,1.25,1.6],{n:12,glow:1})
  solid.rod([-4.4,y+.13,-2.5],[c[0],y+.13,c[2]],.025,BLACK,{n:5})
  let last;for(let j=0;j<=14;j++){const t=j/14*2*pi,p=[-4.4+(.42+.2*Math.cos(t))*Math.cos(a+.5),6.5+.3*Math.sin(t)+(i%3)*.2,-2.5+(.42+.2*Math.cos(t))*Math.sin(a+.5)];if(last)solid.rod(last,p,.011,BLACK,{n:4,caps:false});last=p}
 }
 for(const y of [5,6.1,7.1])for(let i=0;i<24;i++){const p=k=>[-4.4+.62*Math.cos(k*pi/12),y,-2.5+.62*Math.sin(k*pi/12)];solid.rod(p(i),p(i+1),.022,[.05,.05,.056],{n:6,caps:false})}
 // 円弧の操作台。天板は四枚の画面へ波打つ薄板を重ねる。
 const [r0,r1]=deskRing.desk,span=(a,b,n,f)=>{for(let i=0;i<n;i++)f(a+(b-a)*i/n,a+(b-a)*(i+1)/n)}
 const D=(r,a,y)=>{const [u,v]=polar(deskRing,r,a);return [u,y,v]}
 span(deskRing.from,deskRing.to,30,(a,b)=>{
  const m=(a+b)/2*rad,n=[Math.cos(m),0,Math.sin(m)]
  solid.quad([D(r0+.12,a,FLOOR),D(r0+.12,b,FLOOR),D(r0,b,.78),D(r0,a,.78)],[-n[0],-.15,-n[2]],[.034,.034,.04],{gloss:.2})
  solid.quad([D(r1,a,FLOOR),D(r1,b,FLOOR),D(r1,b,.78),D(r1,a,.78)],n,[.034,.034,.04]);solid.quad([D(r0,a,.78),D(r0,b,.78),D(r1,b,.78),D(r1,a,.78)],[0,1,0],[.04,.04,.046],{gloss:.35})
 })
 for(const a of [deskRing.from,deskRing.to]){const m=a*rad,s=a<0?-1:1;solid.quad([D(r0+.12,a,FLOOR),D(r1,a,FLOOR),D(r1,a,.78),D(r0,a,.78)],[-s*Math.sin(m),0,s*Math.cos(m)],[.034,.034,.04])}
 for(const [i,a] of [-77,-40,-4,34].entries()){
  const half=13.6,H=t=>.95+.115*t*t,tilt=.05,uv=pick[i%2?'卓一':'卓二']
  for(let k=0;k<5;k++)for(let j=0;j<12;j++){
   const t=[j,j+1].map(q=>-1+q/6),drop=k*.031,w=half-k*.45,e=k*.012
   const P=(q,f)=>D(r0+.02+e+(.6-e)*f,a+q*w,H(q)-drop+(f-.5)*tilt*2)
   const n=[-Math.cos(a*rad)*.16,1,-Math.sin(a*rad)*.16]
   solid.quad([P(t[0],0),P(t[1],0),P(t[1],1),P(t[0],1)],n,k?[.05,.05,.058]:[.03,.03,.034],{gloss:.3})
   for(const f of [0,1]){const lo=q=>{const p=P(q,f);p[1]-=.017;return p};solid.quad([P(t[0],f),P(t[1],f),lo(t[1]),lo(t[0])],[Math.cos(a*rad)*(f?1:-1),0,Math.sin(a*rad)*(f?1:-1)],k%2?[.13,.13,.145]:[.055,.055,.062])}
   if(!k){
    // 立つ人は円の内側。画面の下端が手前、左は角度の小さい側。
    const s=t.map(q=>q*.86),Q=(q,f)=>{const p=D(r0+.08+.48*f,a+q*half,H(q)+(.1+.8*f-.5)*tilt*2+.004);return p},X=q=>uv[0]+(uv[2]-uv[0])*(q/.86+1)/2
    image.quad([Q(s[0],0),Q(s[1],0),Q(s[1],1),Q(s[0],1)],n,[1.2,1.2,1.2],{t:[[X(s[0]),uv[1]],[X(s[1]),uv[1]],[X(s[1]),uv[3]],[X(s[0]),uv[3]]],glow:1})
   }
  }
  for(const s of [-1,1]){const p=D(r0+.2,a+s*(half+2.2),.99);solid.rod([p[0],.78,p[2]],[p[0],.9,p[2]],.02,BLACK,{n:6});box(...p,.14,.2,.13,[.05,.05,.056],{a:a*rad,gloss:.3});const c=D(r0+.125,a+s*(half+2.2),1.0);solid.rod(c,D(r0+.12,a+s*(half+2.2),1.0),.045,[.14,.14,.155],{n:12})}
 }
 // 台の外を回る長椅子
 const [b0,b1]=deskRing.bench
 span(deskRing.benchFrom,deskRing.benchTo,28,(a,b)=>{
  const m=(a+b)/2*rad,n=[Math.cos(m),0,Math.sin(m)]
  solid.quad([D(b0,a,.45),D(b0,b,.45),D(b1,b,.45),D(b1,a,.45)],[0,1,0],[.72,.56,.42],{gloss:.2});solid.quad([D(b1,a,.1),D(b1,b,.1),D(b1,b,.45),D(b1,a,.45)],n,[[.66,.49,.32],[.66,.49,.32],[.24,.195,.15],[.24,.195,.15]],{glow:1})
  solid.quad([D(b0,a,FLOOR),D(b0,b,FLOOR),D(b0,b,.45),D(b0,a,.45)],n.map(v=>-v),BLACK)
  solid.quad([D(b1-.05,a,FLOOR),D(b1-.05,b,FLOOR),D(b1-.05,b,.1),D(b1-.05,a,.1)],n,[1.9,1.25,.58],{glow:1})
  solid.quad([D(b1-.05,a,FLOOR+.005),D(b1-.05,b,FLOOR+.005),D(b1+.32,b,FLOOR+.005),D(b1+.32,a,FLOOR+.005)],[0,1,0],[[1.1,.68,.3],[1.1,.68,.3],[.045,.042,.045],[.045,.042,.045]],{glow:1})
 })
 for(const a of [deskRing.benchFrom,deskRing.benchTo]){const m=a*rad,s=a<0?-1:1;solid.quad([D(b0,a,FLOOR),D(b1,a,FLOOR),D(b1,a,.45),D(b0,a,.45)],[-s*Math.sin(m),0,s*Math.cos(m)],[.55,.47,.38])}
 // 円環の外へ抜ける開口は黒い縁で納める。
 // 出口の前室
 all('出口')
 const out=[-7,3],DIM=[.085,.08,.082]
 plain([-9.24,.81],[-10.24,2.22],out,FLOOR,HIGH,DIM);plain([-10.24,2.22],[-9.17,4.57],out,FLOOR,HIGH,DIM);plain([-9.17,4.57],[exit.left,4.57],out,FLOOR,HIGH,DIM)
 plain([exit.left,4.57],[exit.right,4.57],out,exit.h,HIGH,DIM);plain([exit.right,4.57],exitSide[0],out,FLOOR,HIGH,DIM)
 for(let i=1;i<exitSide.length;i++)plain(exitSide[i-1],exitSide[i],out,FLOOR,HIGH,DIM)
 // 見込み
 for(const u of [exit.left,exit.right]){const s=u===exit.left?1:-1;solid.quad([[u,-.02,4.57],[u,-.02,4.74],[u,exit.h,4.74],[u,exit.h,4.57]],[s,0,0],BLACK)}
 solid.quad([[exit.left,exit.h,4.57],[exit.right,exit.h,4.57],[exit.right,exit.h,4.74],[exit.left,exit.h,4.74]],[0,-1,0],BLACK)
 for(const s of [-7.5,-5.6]){box(s,4.4,3.4,.9,.06,.12,[.05,.05,.055]);box(s,4.365,3.4,.8,.01,.07,[1.45,1.3,1.1],{glow:1})}

 // 外へ開いた扉板。入口は赤茶の平滑な両開きと二枚の黒い掲示。
 const panel=[.33,.075,.05]
 for(const [i,[p,q]] of leaves.entries()){
  const w=Math.hypot(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  yard.box(c[0],1.18,c[1],w,2.31,.05,i<2?panel:[.36,.3,.24],{a})
  const m=yard.turn(a,w*.4,0),n=yard.turn(a,0,1)
  for(const s of [-1,1]){const k=[c[0]+m[0]+n[0]*.035*s,1.02,c[1]+m[1]+n[1]*.035*s];yard.rod([k[0],1.02,k[2]],[k[0]+n[0]*.035*s,1.02,k[2]+n[1]*.035*s],.027,[.5,.5,.5],{n:12})}
  for(const y of [.25,1.2,2.12])yard.rod([p[0],y,p[1]],[p[0],y+.11,p[1]],.014,[.45,.44,.42],{n:7})
 }
 // 敷居と、見込みの金物
 for(const [p,q] of [[entry.a,entry.m],[entry.m,entry.b],[[exit.left,exit.v],[exit.right,exit.v]]]){const a=Math.atan2(q[1]-p[1],q[0]-p[0]);yard.box((p[0]+q[0])/2,.004,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1]),.036,.14,[.3,.3,.29],{a})}
}
// 掲示は扉板の黒い札に白字で刷る。版下の材質を使う札だけを別に渡す。
export function notices(yard,ink,art){
 for(const [i,key] of ['扉二','扉'].entries()){
  const [p,q]=leaves[i],a=Math.atan2(q[1]-p[1],q[0]-p[0]),w=Math.hypot(q[0]-p[0],q[1]-p[1])
  // 開くと外を向くのは、閉じた扉の内側と反対の面。前庭の中央へ向く側に札を付ける。
  let n=[-Math.sin(a),Math.cos(a)];const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  if(n[0]*(1.33-mid[0])+n[1]*(7.6-mid[1])>0)n=n.map(v=>-v)
  const e=[-n[1],n[0]].map(v=>-v),s=.03
  const at=(x,y,o)=>[mid[0]+e[0]*x+n[0]*(s+o),y,mid[1]+e[1]*x+n[1]*(s+o)]
  yard.quad([at(-.24,1.36,0),at(.24,1.36,0),at(.24,1.72,0),at(-.24,1.72,0)],[n[0],0,n[1]],[.025,.025,.028])
  const [tw,th]=art.size[key],k=Math.min(.4/tw,.28/th),r=art.rect[key],W=tw*k/2,H=th*k/2
  ink.quad([at(-W,1.54-H,.003),at(W,1.54-H,.003),at(W,1.54+H,.003),at(-W,1.54+H,.003)],[n[0],0,n[1]],[.8,.8,.78],{t:[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],glow:1})
 }
}

// 3階のカフェ・レストラン。設計者の写真と会期中の二記事の写真から、見える範囲の仕上げと家具を起こす。
// 大坂図屏風の複製画面は、絵柄・人物・建物を写さず、金の雲・水面・土・木立の色面だけにする。
const OAK=[.285,.185,.128],ROSE=[.74,.55,.52],LILAC=[.64,.55,.65],MAROON=[.31,.142,.138],BRICK=[.61,.365,.3],CHALK=[.83,.845,.865],PALE=[.68,.525,.37],HONEY=[.64,.455,.285],IRON=[.035,.037,.045],TILE=[.66,.405,.34],STEEL=[.56,.565,.57],CLOTH=[.76,.745,.715],LEAF=[.56,.44,.24]
const halos=[[6.75,-4.6],[7.4,-1.27]],hoods=[[10.48,-1.69],[9.98,-4.37]],downs=[[6.1,.9],[8.9,.6],[11.2,1.05],[5.9,-7.3],[8.3,-7.4],[5.9,-2.6],[11.5,-6.2],[3.9,2]]
const RAIL=3,LID=3.35,up=z=>CAFE+z
// 天井の折下げの内側。壁の線を一定の幅だけ室内へ寄せる。
const inset=(poly,d)=>poly.map((p,i)=>{
 const a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length],n=(m,k)=>{const l=Math.hypot(k[0]-m[0],k[1]-m[1]);return [(k[1]-m[1])/l,-(k[0]-m[0])/l]}
 const [m,k]=[n(a,p),n(p,b)],f=d/(1+m[0]*k[0]+m[1]*k[1])
 return [p[0]+(m[0]+k[0])*f,p[1]+(m[1]+k[1])*f]
})
const ceiling=inset(cafeRoom,.55)
export function cafeLamps(){
 const edge=[]
 for(let i=0;i<ceiling.length;i++){
  const [a,b]=[ceiling[i],ceiling[(i+1)%ceiling.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.1))
  for(let j=0;j<n;j++)edge.push({p:[a[0]+(b[0]-a[0])*(j+.5)/n,up(RAIL+.02),a[1]+(b[1]-a[1])*(j+.5)/n],c:mul([1,.6,.44],.6*Math.min(1,l/n)),r:.62,dir:[0,1,0],edge:-.05,core:.5})
 }
 const ambient=[.4,.375,.36],lamps=[
   ...halos.flatMap(([u,v])=>[0,1,2,3].map(i=>({p:[u+.36*Math.cos(i*pi/2),up(2.8),v+.36*Math.sin(i*pi/2)],c:[.23,.215,.2],r:2.6,wrap:.3,dir:[0,-1,0],edge:-.25,core:.5}))),
   ...hoods.map(([u,v])=>({p:[u,up(2.2),v],c:[.62,.55,.5],r:1.7,wrap:.2,dir:[0,-1,0],edge:.1,core:.75})),
   ...downs.map(([u,v])=>aim([u,up(3.15),v],[u,CAFE,v],[.5,.43,.36],3,.95,.62))]
 // 折下げの上の間接光は上向きで、天井の近くにしか届かない。
 const high=lighting({カフェ:{ambient,lamps:[...edge,...lamps]}}),low=lighting({
  カフェ:{ambient,lamps},
  酒台:{ambient:[.36,.29,.25],lamps:[[3.3,-11],[4.5,-11],[5.7,-11],[3.6,-9.6],[5.2,-9.6]].map(([u,v])=>({p:[u,up(v<-10?1.9:2.35),v],c:[.42,.35,.3],r:1.3,wrap:.3})).concat({p:[4.3,up(2.45),-7.5],c:[.62,.55,.5],r:1.8,wrap:.25})}
 })
 return (room,p,n)=>(room==='カフェ'&&p[1]>up(RAIL-.02)?high:low)(room,p,n)
}
// 窓面からの昼光。遮る家具は調べず、向きと距離だけで弱める。
export function daylight(){
 const cells=panes.flatMap(({from,to})=>[.25,.75].map(t=>[from+(to-from)*t,(to-from)/2]))
 return (room,p,n)=>{
  let e=(.12+.16*Math.exp((p[0]-12.9)/4))*(1+.15*n[1])
  for(const [v,w] of cells){
   const x=13-p[0],y=up(1.73)-p[1],z=v-p[2],d=x*x+y*y+z*z||1,k=x*n[0]+y*n[1]+z*n[2]
   if(k>0&&x>0)e+=2.1*w*k*x/(d*Math.max(.5,d))
  }
  return room==='酒台'?e*.35:e
 }
}
export function cafe(solid,ink,pane,art){
 const {rect,size}=art
 for(const k of [solid,ink,pane])k.in('カフェ')
 const box=(u,z,v,w,h,d,c,o)=>solid.box(u,up(z),v,w,h,d,c,o)
 const rod=(a,b,r,c,o)=>solid.rod([a[0],up(a[1]),a[2]],[b[0],up(b[1]),b[2]],r,c,o)
 const face=(path,z0,z1,c,o)=>solid.wall(path,up(z0),up(z1),c,o)
 const flat=(poly,z,c,o)=>solid.plate(poly,up(z),c,o)
 const put=(path,key,s,top,scale,c,o={})=>{const [w,h]=size[key];ink.wall(path,up(top)-h*scale,up(top),c,{s0:s,s1:s+w*scale,off:.012,rect:rect[key],rise:1.2,step:.08,...o})}
 let seed=7
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647

 // 床。長さ0.55m・幅0.092mの板を館の軸に対して45°の杉綾に並べ、部屋の外周で切る。
 const w=.092,l=w*6,k=Math.SQRT1_2
 const sill=[[cafeDoor.left,cafeDoor.inner],[cafeDoor.right,cafeDoor.inner],[cafeDoor.right,cafeDoor.outer],[cafeDoor.left,cafeDoor.outer]]
 const mid=[7.8,-2.1]
 for(let i=-75;i<76;i++)for(let j=-10;j<11;j++)for(const s of [0,1]){
  const x=i*w+j*l,y=i*w-j*l,[a,b,c,d]=s?[x,y+w,w,l]:[x,y,l,w],m=mid[0]+(a+c/2-b-d/2)*k,n=mid[1]+(a+c/2+b+d/2)*k
  if(m<2.1||m>13.2||n<-9||n>4.8)continue
  const e=.0007,board=[[a+e,b+e],[a+c-e,b+e],[a+c-e,b+d-e],[a+e,b+d-e]].map(([m,n])=>[mid[0]+(m-n)*k,mid[1]+(m+n)*k]),cut=clip(cafeRoom,board)
  if(cut.length<3)continue
  const t=((i*37+j*91+s*53)%23+23)%23/23
  solid.as(1+s);flat(cut,0,[.4+.09*t,.262+.062*t,.182+.044*t],{gloss:.3})
 }
 solid.as();flat(cafeRoom,-.0025,[.12,.065,.04]);flat(sill,.001,STEEL,{gloss:.2})

 // 腰壁。濃いナラの板を間隔0.083mで並べ、間から薄紅の地をのぞかせる。
 const dado=(path,s0=0,s1=path.length,top=.905)=>{
  if(s1-s0<.03)return
  solid.as();face(path,.1,top-.055,ROSE,{s0,s1,off:.012,step:.4,rise:1})
  solid.as(3)
  const n=Math.max(1,Math.round((s1-s0)/.083)),q=(s1-s0)/n
  for(let i=0;i<n;i++)face(path,.1,top-.055,mul(OAK,.9+.25*rnd()),{s0:s0+i*q+.0065,s1:s0+(i+1)*q-.0065,off:.024,step:1,rise:1})
  face(path,0,.1,OAK,{s0,s1,off:.032,rise:1});solid.shelf(path,up(.1),.012,.032,OAK,{s0,s1})
  face(path,top-.055,top,OAK,{s0,s1,off:.036,rise:1});solid.shelf(path,up(top),0,.036,OAK,{s0,s1});solid.shelf(path,up(top-.055),.012,.036,OAK,{s0,s1,down:1})
  solid.as()
 }
 const plain=(path,s0=0,s1=path.length,low=0)=>{face(path,low,RAIL,CHALK,{s0,s1,step:.45,rise:.5})}
 const wall=(p,q,front)=>{const path=straight(p,q,front);plain(path,0,path.length,.88);dado(path);return path}
 const bend=(a,b)=>round(bow,bow.r,a,b,false),last=bow.first-bow.count*bow.panel/bow.r/rad

 // 屏風の曲面壁と八枚の発光面
 {const a=bend(26,bow.first),b=bend(last,-29.5);for(const path of [a,b]){plain(path,0,path.length,.88);dado(path)}
  for(const [path,s] of [[a,.62],[b,.4]]){const q=path.at(s,.1);box(q.u,2.225,q.v,.2,.35,.24,[.7,.7,.7],{a:Math.atan2(q.n[2],q.n[0])})}}
 const screen=bend(bow.first,last),base=bow.low,head=base+bow.h
 plain(screen,0,screen.length,head);dado(screen,0,screen.length,base)
 solid.as(3)
 face(screen,head,head+.07,OAK,{off:.055});solid.shelf(screen,up(head),.01,.055,OAK,{down:1});solid.shelf(screen,up(head+.07),0,.055,OAK)
 solid.shelf(screen,up(base),.01,.055,OAK);face(screen,base-.055,base,OAK,{off:.055})
 for(const s of [0,screen.length]){const q=screen.at(s,.022);box(q.u,(base+head+.02)/2,q.v,.075,head-base+.12,.07,OAK,{a:Math.atan2(q.n[2],q.n[0])})}
 solid.as()
 face(screen,base,head,(f,t)=>[.8+.1*t,.43+.1*t,.12+.04*t],{off:.01,glow:1,step:.2,rise:.4})
 let layer=.011
 // 上下の縁を s の関数で与える色面。曲面に沿う細い縦帯へ分ける。
 const sweep=(s0,s1,low,high,c,e)=>{
  layer+=.0004
  const n=Math.max(3,Math.ceil((s1-s0)/.062)),cap=z=>Math.max(base+.002,Math.min(head-.002,z)),at=(s,z)=>{const q=screen.at(s,layer);return [q.u,up(cap(z)),q.v]}
  for(let i=0;i<n;i++){
   const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,f=[low(a),low(b),high(b),high(a)]
   if(Math.max(f[2],f[3])<base||Math.min(f[0],f[1])>head)continue
   solid.quad([at(a,f[0]),at(b,f[1]),at(b,f[2]),at(a,f[3])],screen.at((a+b)/2).n,[e,e,c,c],{glow:1})
  }
 }
 const L=screen.length,NAVY=[.05,.055,.1]
 const river=(z,h,tilt,f)=>sweep(0,L,s=>z+tilt*s+.07*Math.sin(s*2.1+f),s=>z+h+tilt*s+.06*Math.sin(s*1.6+f*2)+.03*Math.sin(s*5+f),NAVY,[.09,.095,.16])
 const lump=(s,z,r,h,c,e,b=5)=>sweep(Math.max(0,s-r),Math.min(L,s+r),m=>z-h*.32*Math.sqrt(Math.max(0,1-((m-s)/r)**2)),m=>{const t=(m-s)/r;return z+h*Math.sqrt(Math.max(0,1-t*t))*(.84+.16*Math.abs(Math.sin(b*t+s*3)))},c,e)
 river(.76,.2,.012,.4);river(1.42,.13,-.05,2.2);river(2.16,.12,.02,4.1)
 for(let i=0;i<15;i++)lump(.2+rnd()*(L-.4),.75+rnd()*1.4,.2+.2*rnd(),.07+.06*rnd(),[.3,.2,.07],[.62,.3,.09],2)
 for(let i=0;i<40;i++){const r=.2+.26*rnd();lump((i%8+.15+.7*rnd()+(i>>3)%2*.4)/8.2*L,.62+((i>>3)+rnd()*.9)*.345,r,.075+.075*rnd(),[1,.77+.05*rnd(),.29],[.8,.49,.12],6)}
 for(let i=0;i<26;i++){const s=.1+rnd()*(L-.2),z=.8+rnd()*1.4;for(let j=0;j<3;j++)lump(s+(j-1)*.035,z+(j%2)*.04,.045,.1+.05*rnd(),[.09,.2,.12],[.04,.1,.08],2)}
 for(let i=0;i<22;i++)lump(.1+rnd()*(L-.2),.72+rnd()*1.5,.05+.04*rnd(),.035,[.92,.62,.52],[.8,.45,.36],7)
 for(let i=1;i<bow.count;i++)face(screen,base,head,[.02,.02,.022],{s0:i*bow.panel-.005,s1:i*bow.panel+.005,off:layer+.004,step:1,rise:1})
 // 腰壁の框に傾けて付く解説板。題名以外の文は行の濃淡で示す。
 {const q=bend(26,bow.first).at(.72,.03),n=q.n,t=[-n[2],n[0]],tilt=.13,P=(x,y,o=0)=>[q.u+t[0]*x*-1+n[0]*(tilt*(1-y)+.012+o),up(.78+.25*y+o*.5),q.v+t[1]*x*-1+n[2]*(tilt*(1-y)+.012+o)],m=[n[0]*.88,.46,n[2]*.88],sheet=(x0,x1,y0,y1,o,c,p={})=>solid.quad([P(x0,y0,o),P(x1,y0,o),P(x1,y1,o),P(x0,y1,o)],m,c,p)
  sheet(-.29,.29,0,1,0,[.17,.07,.07]);solid.quad([P(-.29,0),P(.29,0),P(.29,1,-.012),P(-.29,1,-.012)],[0,-1,0],[.12,.05,.05])
  sheet(-.25,.25,.52,.95,.002,[.68,.44,.15]);sheet(-.25,.25,.62,.7,.003,NAVY)
  for(const [x0,n] of [[-.25,5],[.03,5]])for(let i=0;i<n;i++)sheet(x0,x0+.2-(i%3)*.03,.3-i*.055,.315-i*.055,.002,[.6,.5,.47])
  const [W,H]=size.体験,g=.19/W,r=rect.体験;ink.quad([P(-.25,.38,.004),P(-.06,.38,.004),P(-.06,.38+H*g/.28,.004),P(-.25,.38+H*g/.28,.004)],m,[.85,.78,.74],{t:[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]})}

 // 前庭側と左の壁。写真に入らない範囲は、続いている腰壁と白壁だけで閉じる。
 const room=[8,-2],south=polar(bow,bow.r,26)
 wall(south,[2.5,1.05],room);wall([2.5,1.05],[2.5,2.35],room)
 const oblique=wall([2.5,2.35],[3.74,4.5],room)
 {const q=oblique.at(oblique.length*.5,.025),a=Math.atan2(4.5-2.35,3.74-2.5);solid.as(3);box(q.u,1.06,q.v,.98,2.12,.07,mul(OAK,.7),{a});box(q.u,1.03,q.v,.86,2.02,.085,mul(OAK,.55),{a});solid.as()}
 wall([3.74,4.5],[9.3,4.5],room);wall([9.3,4.5],[9.3,cafeDoor.inner],[8,3])
 wall([9.3,cafeDoor.inner],[cafeDoor.left,cafeDoor.inner],room);wall([cafeDoor.right,cafeDoor.inner],[12.9,cafeDoor.inner],room)
 {const top=straight([cafeDoor.left,cafeDoor.inner],[cafeDoor.right,cafeDoor.inner],room);plain(top,0,top.length,cafeDoor.h)
  for(const [u,s] of [[cafeDoor.left,1],[cafeDoor.right,-1]])solid.quad([[u,CAFE,1.9],[u,CAFE,2.02],[u,up(cafeDoor.h),2.02],[u,up(cafeDoor.h),1.9]],[s,0,0],STEEL)
  solid.quad([[cafeDoor.left,up(cafeDoor.h),1.9],[cafeDoor.right,up(cafeDoor.h),1.9],[cafeDoor.right,up(cafeDoor.h),2.02],[cafeDoor.left,up(cafeDoor.h),2.02]],[0,-1,0],STEEL)
  // 開いた硝子の引き戸は、扉の左の内壁へ寄せた位置で止める。衝突防止の点は既設の間隔に合わせる。
  const [a,b]=[9.93,10.78],v=1.835
  for(const u of [a,b])box(u,1.02,v,.045,2.04,.03,STEEL)
  for(const z of [.03,2.02])box((a+b)/2,z,v,b-a,.05,.03,STEEL)
  pane.quad([[a,up(.05),v],[b,up(.05),v],[b,up(2),v],[a,up(2),v]],[0,0,-1],[1,1,1])
  for(let i=0;i<8;i++)rod([a+.055+i*.106,1.487,v-.004],[a+.055+i*.106,1.487,v-.007],.0145,i%2?[.4,.39,.37]:[.8,.79,.77],{n:8})}

 // 側面の窓。枠と中央の縦枠は外から見える割付に合わせ、室内側だけを白く納める。
 {const path=straight([12.9,cafeDoor.inner],[12.9,bar.front],room),S=v=>path.at(0).v>path.at(1).v?cafeDoor.inner-v:v-bar.front
  const span=(a,b,z0,z1)=>face(path,z0,z1,CHALK,{s0:Math.min(S(a),S(b)),s1:Math.max(S(a),S(b)),step:.45,rise:.5})
  dado(path,0,path.length,.52);face(path,.5,.587,CHALK,{step:.45,rise:1})
  let from=cafeDoor.inner
  for(const {from:a,to:b,low,high} of panes){
   span(from,b,low,RAIL);span(b,a,high,RAIL);from=a
   const m=(a+b)/2,z=(low+high)/2,h=high-low,W=[.8,.81,.82]
   for(const [v,d] of [[a+.07,.139],[b-.07,.139],[m,.288]])box(12.925,z,v,.09,h,d,W)
   for(const y of [low+.07,high-.07])box(12.925,y,m,.09,.139,b-a,W)
   solid.quad([[12.8,up(low),a],[12.8,up(low),b],[12.97,up(low),b],[12.97,up(low),a]],[0,1,0],W);box(12.84,low-.02,m,.09,.04,b-a,W)
   for(const [c,d] of [[a+.139,m-.144],[m+.144,b-.139]])pane.quad([[12.965,up(low+.139),c],[12.965,up(low+.139),d],[12.965,up(high-.139),d],[12.965,up(high-.139),c]],[-1,0,0],[.55,.55,.55])
  }
  span(from,bar.front,.587,RAIL)
  // 入口に近い半分だけ、茶色の横桟のブラインドが下りている。
  solid.as(3);box(12.83,2.72,.88,.05,.05,1.12,[.24,.14,.09]);for(let i=0;i<20;i++)solid.quad([[12.815,up(2.66-i*.036),.32],[12.815,up(2.66-i*.036),1.44],[12.848,up(2.684-i*.036),1.44],[12.848,up(2.684-i*.036),.32]],[-.6,.8,0],[.3,.18,.115]);solid.as()}

 // 奥の壁。酒台の開口、白い扉、その右の幕。
 const north=(a,b)=>straight([a,bar.front],[b,bar.front],room),start=cafeRoom[0][0]
 for(const [a,b,low] of [[start,bar.left,0],[bar.left,bar.right,bar.h],[bar.right,6.42,.88],[6.42,7.2,2],[7.2,12.9,.88]]){const path=north(a,b);plain(path,0,path.length,low);if(low===.88)dado(path)}
 solid.as(3)
 for(const u of [bar.left+.035,bar.right-.035])box(u,bar.h/2,bar.front+.005,.07,bar.h,.15,OAK)
 box((bar.left+bar.right)/2,bar.h-.035,bar.front+.005,bar.right-bar.left,.07,.15,OAK);solid.as()
 box(6.81,1,bar.front-.01,.78,2,.05,[.72,.73,.74]);for(const s of [-1,1])box(6.81+s*.41,1.01,bar.front+.012,.05,2.02,.05,[.62,.63,.64]);box(6.81,2.03,bar.front+.012,.87,.05,.05,[.62,.63,.64]);rod([7.1,1,bar.front+.02],[7.1,1,bar.front+.075],.012,STEEL,{n:7});rod([7.1,1,bar.front+.075],[6.98,1,bar.front+.075],.01,STEEL,{n:7})
 // ひだの寄った布。地は白、図柄は金茶の丸い葉と蔓を散らす。
 const drape=(p,q,front,z0,z1,leaves)=>{
  const g=straight(p,q,front),pitch=.172,amp=.042,a=g.at(0).n,e=[a[2],-a[0]]
  const path={length:g.length,at(s,off=0){
   const t=2*pi*s/pitch,d=amp*2*pi/pitch*Math.cos(t),m=Math.hypot(1,d),n=[(a[0]-d*e[0])/m,0,(a[2]-d*e[1])/m],r=g.at(s,.055+amp*Math.sin(t)+.012*Math.sin(s*3.1))
   return {u:r.u+n[0]*off,v:r.v+n[2]*off,n,s}
  }}
  solid.as(7);solid.wall(path,up(z0),up(z1),(f,t,s)=>mul(CLOTH,.9+.14*Math.sin(2*pi*s/pitch)),{step:pitch/8,rise:.8});solid.as()
  for(let i=0;i<leaves;i++){
   const s=.04+rnd()*(g.length-.08),y=up(z0+.05+rnd()*(z1-z0-.12)),r=.017+.02*rnd(),c=mul(LEAF,.85+.4*rnd()),P=(x,z)=>{const q=path.at(Math.max(0,Math.min(g.length,s+x)),.009);return [q.u,y+z,q.v]},n=path.at(s).n
   for(let j=0;j<8;j++){const [a,b]=[j,j+1].map(k=>k*pi/4+i);solid.quad([P(0,0),P(r*Math.cos(a),r*1.15*Math.sin(a)),P(r*Math.cos(b),r*1.15*Math.sin(b))],n,c)}
   if(i%3===0){const pts=[0,1,2,3,4].map(j=>[Math.max(0,Math.min(g.length,s+.03*Math.sin(j*1.3+i))),y+j*.045]);solid.trace(path,pts,.004,c,.004)}
  }
 }
 drape([7.28,-8.6],[12.6,-8.6],[9,-2],.02,RAIL,430)
 drape([3,.33],[2.61,1.06],[8,1],.02,RAIL,60);drape([2.61,1.06],[2.61,2.3],[8,1],.02,RAIL,100)

 // 天井。壁沿いは低い海老茶の帯と幕の溝、内側は孔をあけた煉瓦色の板。
 flat(cafeRoom,RAIL,MAROON,{down:1,holes:[inset(cafeRoom,.55)]})
 for(let i=0;i<ceiling.length;i++){
  const p=ceiling[i],q=ceiling[(i+1)%ceiling.length],path=straight(p,q,[(p[0]+q[0])/2+(q[1]-p[1]),(p[1]+q[1])/2-(q[0]-p[0])])
  face(path,RAIL,RAIL+.13,MAROON,{step:.6,rise:1});face(path,RAIL+.13,LID,mul(BRICK,1.1),{step:.4,rise:.3})
 }
 {const a=inset(cafeRoom,.13),b=inset(cafeRoom,.16);for(let i=0;i<a.length;i++){const j=(i+1)%a.length;solid.quad([a[i],a[j],b[j],b[i]].map(([u,v])=>[u,up(RAIL-.004),v]),[0,-1,0],[.05,.025,.025])}}
 solid.as(4)
 for(let u=2.5;u<13;u+=.5)for(let v=-9;v<4.5;v+=.5){const cut=clip(ceiling,[[u,v],[u+.5,v],[u+.5,v+.5],[u,v+.5]]);if(cut.length>2)flat(cut,LID,BRICK,{down:1})}
 solid.as()
 // 溝を刻んだ薄紫の円盤と、中央の光の輪
 for(const [u,v] of halos){
  const c={u,v},P=(r,i,z)=>{const [a,b]=polar(c,r,i*7.5);return [a,up(z),b]}
  for(let i=0;i<48;i++){
   for(let j=0;j<7;j++){const r=.4+j*.0675,tone=mul(LILAC,j%2?.92:1);solid.quad([P(r,i,2.87),P(r+.0575,i,2.87),P(r+.0575,i+1,2.87),P(r,i+1,2.87)],[0,-1,0],tone);solid.quad([P(r+.0575,i,2.871),P(r+.0675,i,2.871),P(r+.0675,i+1,2.871),P(r+.0575,i+1,2.871)],[0,-1,0],mul(LILAC,.55))}
   solid.quad([P(.32,i,2.862),P(.4,i,2.862),P(.4,i+1,2.862),P(.32,i+1,2.862)],[0,-1,0],[1.5,1.42,1.3],{glow:1})
   const n=[Math.cos((i+.5)*7.5*rad),0,Math.sin((i+.5)*7.5*rad)]
   solid.quad([P(.8725,i,2.87),P(.8725,i+1,2.87),P(.8725,i+1,2.91),P(.8725,i,2.91)],n,LILAC);solid.quad([P(.32,i,2.862),P(.32,i+1,2.862),P(.32,i+1,2.91),P(.32,i,2.91)],mul(n,-1),[1.1,1,.9],{glow:1})
   solid.quad([P(.32,i,2.91),P(.8725,i,2.91),P(.8725,i+1,2.91),P(.32,i+1,2.91)],[0,1,0],mul(LILAC,.6))
  }
  for(let i=0;i<3;i++){const [a,b]=polar(c,.55,i*120);rod([a,2.91,b],[a,LID,b],.004,IRON,{n:4,caps:false})}
  rod([u,3.25,v],[u,LID,v],.07,mul(LILAC,.8),{n:12})
 }
 // ひだを折った円錐の笠
 for(const [u,v] of hoods){
  const n=40,P=(r,i,z)=>{const [a,b]=polar({u,v},r,i*360/n);return [a,up(z),b]}
  for(let i=0;i<n;i++){
   const m=(i+.5)*2*pi/n,e=[Math.cos(m),.35,Math.sin(m)],f=i%2?.86:1.06
   solid.quad([P(.5,i,2.1),P(.5,i+1,2.1),P(.27,i+1,2.78),P(.27,i,2.78)],e,mul(LILAC,f));solid.quad([P(.485,i,2.1),P(.485,i+1,2.1),P(.255,i+1,2.77),P(.255,i,2.77)],mul(e,-1),[[1.02,.86,.86],[1.02,.86,.86],[1.25,1.12,1.02],[1.25,1.12,1.02]],{glow:1})
   solid.quad([P(.485,i,2.1),P(.5,i,2.1),P(.5,i+1,2.1),P(.485,i+1,2.1)],[0,-1,0],LILAC)
  }
  solid.plate(arc({u,v},.27,0,351,9),up(2.78),LILAC);solid.plate(arc({u,v},.24,0,351,9),up(2.74),[1.45,1.36,1.24],{down:1,glow:1});rod([u,2.78,v],[u,LID,v],.009,IRON,{n:5})
 }
 // 巻上げの筒、投影機、空調機、下向きの小さな円筒灯
 rod([4.3,3.1,-1],[4.5,3.1,-5],.08,MAROON,{n:14});for(const v of [-1.3,-4.7])rod([4.32,3.12,v],[4.32,LID,v],.012,IRON,{n:5})
 box(5.3,3.14,-3,.42,.17,.4,[.05,.05,.056]);rod([5.09,3.12,-3],[5.04,3.12,-3],.05,[.1,.11,.14],{n:12,gloss:.4});rod([5.3,3.22,-3],[5.3,LID,-3],.03,IRON,{n:8})
 for(const [u,v] of [[5.6,-6.3],[5.9,-.35],[9.7,-3.8]]){box(u,LID-.02,v,.9,.04,.9,[.085,.06,.06]);box(u,LID-.045,v,.5,.015,.5,[.03,.03,.034]);for(const s of [-1,1]){box(u+s*.34,LID-.044,v,.05,.012,.62,[.02,.02,.022]);box(u,LID-.044,v+s*.34,.62,.012,.05,[.02,.02,.022])}}
 for(const [u,v] of downs){rod([u,3.18,v],[u,LID,v],.04,MAROON,{n:12});rod([u,3.176,v],[u,3.18,v],.03,[1.5,1.2,.9],{n:10,glow:1})}

 // 酒台の奥
 for(const k of [solid,ink,pane])k.in('酒台')
 const inside=[4.5,-9.8],[a,b,back,lid]=[2.7,6.26,bar.back,2.5]
 solid.as(5);for(const [p,q] of [[[a,back],[b,back]],[[a,bar.front-.07],[a,back]],[[b,bar.front-.07],[b,back]]])face(straight(p,q,inside),0,lid,TILE,{gloss:.12,step:.4});solid.as()
 {const top=straight([a,bar.front-.07],[b,bar.front-.07],inside);face(top,bar.h,lid,MAROON)}
 flat([[a,back],[b,back],[b,bar.front],[a,bar.front]],.002,[.16,.12,.11],{gloss:.1});flat([[a,back],[b,back],[b,bar.front-.07],[a,bar.front-.07]],lid,[.3,.15,.12],{down:1})
 // 前台は薄紅の縦桟、上の一段は厚い木の配膳台。
 box(4.16,.43,-9.02,2.88,.86,.42,mul(ROSE,.72));box(4.16,.875,-9.02,2.94,.035,.52,ROSE,{gloss:.1});solid.as(3)
 for(let i=0;i<40;i++)box(2.756+i*.072,.45,-8.79,.05,.76,.035,ROSE)
 box(4.16,.045,-8.79,2.88,.09,.04,ROSE);box(4.5,1,-9,1.7,.26,.4,mul(ROSE,1.04));solid.as()
 // 奥の台と二段の棚。棚の下に線状の灯が通る。
 box((a+b)/2,.45,back+.31,b-a,.9,.6,mul(TILE,.75));box((a+b)/2,.915,back+.31,b-a,.03,.64,[.42,.36,.34],{gloss:.2})
 for(const z of [1.53,1.96]){box((a+b)/2,z,back+.15,b-a-.1,.03,.28,MAROON);box((a+b)/2,z-.02,back+.27,b-a-.2,.012,.02,[1.6,1.2,.8],{glow:1})
  for(let i=0;i<20;i++){const u=a+.25+i*.158,v=back+.15;pane.rod([u,up(z+.015),v],[u,up(z+.13),v],.027,[1,1,1],{n:7,r2:.034,caps:false})}}
 // 開口の上に脚を引き掛けて並ぶグラス
 for(let i=0;i<14;i++)for(const v of [-9.35,-9.52]){const u=3.95+i*.088;pane.rod([u,up(2.02),v],[u,up(1.93),v],.004,[1.4,1.4,1.4],{n:4,caps:false});pane.rod([u,up(1.93),v],[u,up(1.82),v],.022,[1.2,1.2,1.2],{n:8,r2:.036,caps:false})}
 for(const v of [-9.29,-9.41,-9.58])rod([3.85,2.03,v],[5.2,2.03,v],.006,STEEL,{n:5});for(const u of [3.9,5.15])for(const v of [-9.29,-9.58])rod([u,2.03,v],[u,lid,v],.006,STEEL,{n:5})
 for(let i=0;i<3;i++)box(5.4+i*.27,2.2,-9.5,.25,.22,.34,[.045,.045,.05])
 // 銘のないエスプレッソ機。上に赤い茶碗が並ぶ。
 box(3.13,1.09,-9.05,.72,.3,.44,[.5,.5,.51],{gloss:.35});box(3.13,1.13,-8.826,.66,.11,.012,[.68,.68,.69]);box(3.13,1.075,-8.822,.66,.025,.012,[.68,.07,.06]);box(3.13,.93,-9.05,.68,.05,.46,[.1,.1,.11]);box(3.13,1.25,-9.05,.74,.025,.42,[.42,.42,.43])
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)rod([2.86+i*.09,1.265,-9.18+j*.11],[2.86+i*.09,1.32,-9.18+j*.11],.026,[.68,.05,.045],{n:8,r2:.036})
 for(let i=0;i<4;i++)rod([3.58,.895+i*.028,-8.95],[3.58,.92+i*.028,-8.95],.045,[.68,.05,.045],{n:10})
 rod([5.12,1.13,-8.98],[5.12,1.36,-8.98],.052,[.5,.56,.54],{n:12,gloss:.3})
 for(let i=0;i<34;i++){const t=i*2.4,r=.03+.13*Math.sqrt(i/34),u=5.12+r*Math.cos(t),v=-8.98+r*Math.sin(t),z=1.56+.12*Math.cos(r*9)+.04*rnd(),c=[[.95,.76,.18],[.92,.52,.18],[.55,.3,.56],[.78,.2,.24],[.24,.42,.2],[.95,.88,.72]][i%6];rod([u,z,v],[u,z+.02,v],.02+.014*rnd(),c,{n:7,r2:.03});if(i%3===0)rod([5.12,1.34,-8.98],[u,z,v],.003,[.14,.26,.11],{n:3,caps:false})}
 for(const k of [solid,ink,pane])k.in('カフェ')

 // 家具。曲げ板の椅子、集成材の天板、黒い一本脚、椅子の下の荷物籠。
 const chair=(u,v,dx,dz,basket=true)=>{
  const m=Math.hypot(dx,dz),e=[dx/m,dz/m],T=(x,y,z)=>[u+e[0]*x-e[1]*y,up(z),v+e[1]*x+e[0]*y]
  solid.as(3)
  solid.slab([[-.2,-.17],[-.17,-.205],[.13,-.195],[.19,-.15],[.19,.15],[.13,.195],[-.17,.205],[-.2,.17]],(x,y,t)=>T(x,y,.437+t),.018,PALE)
  const n=6,arch=y=>.225-.95*y*y,lo=y=>.625+.35*y*y,hi=y=>.835-.9*y*y
  for(let i=0;i<n;i++){
   const [p,q]=[i,i+1].map(j=>-.205+.41*j/n),b=1.9*(p+q)/2,m=Math.hypot(1,b),f=[(-e[0]+e[1]*b)/m,0,(-e[1]-e[0]*b)/m]
   const A=(j,z,o)=>T(arch(j)+o,j,z),t=.016
   solid.quad([A(p,lo(p),0),A(q,lo(q),0),A(q,hi(q),.03),A(p,hi(p),.03)],f,PALE);solid.quad([A(p,lo(p),t),A(q,lo(q),t),A(q,hi(q),.03+t),A(p,hi(p),.03+t)],mul(f,-1),PALE)
   solid.quad([A(p,hi(p),.03),A(q,hi(q),.03),A(q,hi(q),.03+t),A(p,hi(p),.03+t)],[0,1,0],PALE);solid.quad([A(p,lo(p),0),A(q,lo(q),0),A(q,lo(q),t),A(p,lo(p),t)],[0,-1,0],PALE)
  }
  for(const s of [-1,1]){
   solid.rod(T(-.16,s*.165,.437),T(-.185,s*.185,0),.017,PALE,{n:6,r2:.011,caps:false});solid.rod(T(.17,s*.165,.437),T(.235,s*.185,0),.017,PALE,{n:6,r2:.011,caps:false})
   solid.rod(T(.17,s*.165,.43),T(.205,s*.15,.7),.015,PALE,{n:6,r2:.011,caps:false});solid.rod(T(-.16,s*.165,.4),T(.17,s*.165,.4),.011,PALE,{n:4,caps:false})
  }
  solid.as(7)
  if(basket){const g=[.22,.27,.39];for(const s of [-1,1]){solid.quad([T(-.15,s*.145,.02),T(.15,s*.145,.02),T(.15,s*.145,.22),T(-.15,s*.145,.22)],[-e[1]*s,0,e[0]*s],g);solid.quad([T(s*.15,-.145,.02),T(s*.15,.145,.02),T(s*.15,.145,.22),T(s*.15,-.145,.22)],[e[0]*s,0,e[1]*s],g)}solid.quad([T(-.15,-.145,.05),T(.15,-.145,.05),T(.15,.145,.05),T(-.15,.145,.05)],[0,1,0],mul(g,.55))}
  solid.as()
 }
 const disc=(p,r,z,h,c,o={})=>solid.slab(Array.from({length:o.n||22},(_,i)=>[Math.cos(i*2*pi/(o.n||22))*r,Math.sin(i*2*pi/(o.n||22))*r]),(x,y,t)=>[p[0]+x,up(z)+t,p[1]+y],h,c,o)
 for(const [i,{p,round:r,half,seats}] of tables.entries()){
  solid.as(6);if(r)disc(p,r,.72,.028,HONEY,{gloss:.12});else box(p[0],.734,p[1],half[0]*2,.028,half[1]*2,HONEY,{gloss:.12});solid.as()
  rod([p[0],.02,p[1]],[p[0],.72,p[1]],.034,IRON,{n:9,caps:false});disc(p,r?.2:.215,0,.02,IRON,{n:18});box(p[0],.71,p[1],.24,.018,.24,IRON)
  const c=r?[p[0]+.05,p[1]-.08]:[p[0]+.02,p[1]-.2];rod([c[0],.748,c[1]],[c[0],.86,c[1]],.04,[.72,.71,.68],{n:10});rod([c[0],.86,c[1]],[c[0],.885,c[1]],.042,IRON,{n:10})
  for(let j=0;j<4;j++){const t=j*1.6+i;rod([c[0]+.015*Math.cos(t),.87,c[1]+.015*Math.sin(t)],[c[0]+.034*Math.cos(t),.97,c[1]+.034*Math.sin(t)],.004,STEEL,{n:4,r2:.008})}
  for(const [x,z] of seats)chair(p[0]+x,p[1]+z,x,z)
 }
 // 縦桟の箱に座面と背を載せた、窓際の長椅子
 for(const {v,face:f,from,to} of sofas){
  const m=(from+to)/2,w=to-from,seat=[.58,.52,.5]
  solid.as(3);box(m,.16,v+f*.04,w,.24,.56,mul(PALE,.55));for(let i=0;i<Math.floor(w/.075);i++)box(from+.0375+i*.075,.16,v+f*.325,.045,.26,.018,PALE);for(const s of [-1,1])for(let i=0;i<7;i++)if(s<0)box(from-.006,.16,v-f*.2+f*i*.078,.018,.26,.045,PALE)
  solid.as(7);box(m,.355,v+f*.045,w,.13,.6,seat);box(m,.655,v-f*.28,w,.47,.1,seat);solid.as()
 }
 // 入口の右にある背の高い丸卓と鉢植え
 solid.as(6);disc(stool.p,stool.r,1.045,.028,HONEY);solid.as();rod([stool.p[0],.02,stool.p[1]],[stool.p[0],1.045,stool.p[1]],.034,IRON,{n:10,caps:false});disc(stool.p,.21,0,.02,IRON,{n:18})
 rod([pot[0],0,pot[1]],[pot[0],.42,pot[1]],.15,[.5,.46,.42],{n:16,r2:.19});disc(pot,.175,.4,.005,[.09,.06,.04],{n:14})
 for(let i=0;i<30;i++){
  const t=i*2.4,h=.35+.75*rnd(),r=.1+.17*rnd(),q=(f,s)=>{const x=r*f,o=s*.05*Math.sin(pi*Math.min(1,f*.9+.08));return [Math.min(12.84,pot[0]+x*Math.cos(t)-o*Math.sin(t)),up(.42+h*Math.sin(f*1.9)),pot[1]+x*Math.sin(t)+o*Math.cos(t)]},c=mul([.12,.27,.09],.7+.7*rnd())
  for(let j=0;j<4;j++)solid.quad([q(j/4,-1),q((j+1)/4,-1),q((j+1)/4,1),q(j/4,1)],[.3*Math.cos(t),.9,.3*Math.sin(t)],c)
 }

 // 獺祭の卓と二つの菰樽。文字は通常の書体で組み、書の形や印章は写さない。
 const fold=(c,r0,r1,z0,z1,colour)=>{const n=72,P=(i,z)=>{const t=i*2*pi/n,f=(z-0)/.96,r=(r1+(r0-r1)*f)*(1+.05*(1-f)*Math.sin(t*9));return [c[0]+r*Math.cos(t),up(z),c[1]+r*Math.sin(t)]};solid.as(7);for(let i=0;i<n;i++){const t=(i+.5)*2*pi/n,k=.45*Math.cos(t*9),e=[Math.cos(t)+k*Math.sin(t)*.6,.05,Math.sin(t)-k*Math.cos(t)*.6],m=Math.hypot(...e);solid.quad([P(i,z0),P(i+1,z0),P(i+1,z1),P(i,z1)],e.map(v=>v/m),colour)}solid.as()}
 const T=sake.table
 fold(T,.29,.36,.2,.96,[.8,.8,.82]);fold(T,.29,.36,.02,.2,[.72,.045,.04]);disc(T,.29,.955,.006,[.8,.8,.82])
 const skirt=round({u:T[0],v:T[1]},.312,40,-40,false),blue=[.03,.045,.14]
 put(skirt,'獺祭',skirt.length/2-size.獺祭[0]*.00125/2,.9,.00125,blue,{off:.024});put(skirt,'獺祭英',skirt.length/2-size.獺祭英[0]*.0014/2,.55,.0014,blue,{off:.034})
 {const [u,v]=T;box(u+.02,1.12,v+.09,.08,.32,.08,[.68,.045,.045]);rod([u+.05,.961,v-.06],[u+.05,1.16,v-.06],.037,[.03,.032,.03],{n:12,gloss:.4});rod([u+.05,1.16,v-.06],[u+.05,1.215,v-.06],.037,[.03,.032,.03],{n:12,r2:.014});rod([u+.05,1.215,v-.06],[u+.05,1.31,v-.06],.0145,[.6,.04,.04],{n:10})
  const tag=round({u:u+.05,v:v-.06},.0375,62,-62,false);face(tag,1.0,1.1,[.82,.81,.79],{off:.001,step:.01,rise:1});face(tag,.985,1.0,[.66,.045,.045],{off:.001,step:.01,rise:1});put(tag,'獺祭',tag.length/2-size.獺祭[0]*.00034/2,1.095,.00034,INK,{off:.002,step:.01})
  const q=straight([u+.062,v+.05],[u+.062,v+.13],[u+1,v]);put(q,'獺祭英',.04-size.獺祭英[0]*.0003/2,1.14,.0003,[.9,.86,.84],{off:.002})}
 for(const [[u,v],r,h] of [[sake.large,.255,.5],[sake.small,.2,.4]]){
  const c={u,v},side=round(c,r,75,-75,false),scale=r/.255,STRAW=[.52,.53,.3]
  rod([u,.05,v],[u,h,v],r,[.78,.77,.73],{n:28,caps:false});rod([u,0,v],[u,.05,v],r*.93,STRAW,{n:28,r2:r,caps:false});rod([u,h,v],[u,h+.045,v],r,STRAW,{n:28,r2:r*.8});rod([u,h-.07,v],[u,h,v],r*1.012,STRAW,{n:28,caps:false})
  // 縄は胴の上下を巻き、両脇から天面で結ぶ。
  for(const z of [.07,h-.06])for(let i=0;i<24;i++){const [p,q]=[polar(c,r*1.03,i*15),polar(c,r*1.03,i*15+15)];rod([p[0],z,p[1]],[q[0],z,q[1]],.011*scale,mul(STRAW,1.25),{n:5,caps:false})}
  for(const s of [-1,1]){const p=polar(c,r*1.04,90*s);rod([p[0],.03,p[1]],[p[0],h+.02,p[1]],.017*scale,mul(STRAW,1.3),{n:6});rod([p[0],h+.02,p[1]],[u,h+.075,v],.017*scale,mul(STRAW,1.3),{n:6})}
  rod([u-.03,h+.075,v-.04],[u+.03,h+.085,v+.04],.028*scale,mul(STRAW,1.35),{n:7})
  const mark=(key,x,top,g,c)=>put(side,key,side.length/2+x*scale-size[key][0]*g*scale/2,top*h,g*scale,c,{off:.004,step:.03})
  mark('獺祭',.01,.79,.00125,INK);mark('獺祭英',.01,.52,.0004,INK);mark('純米',.115,.8,.0011,[.62,.05,.05]);mark('旭酒造',-.115,.62,.00085,INK)
 }
}
// 3階の入口。既設の閉じた扉を外した跡に、開いた扉の枠、桟、敷物、案内を屋外の光で納める。
export function threshold(yard,ink,art){
 const {left,right,h}=cafeDoor,brick=[.29,.095,.075],copper=[.44,.215,.165],metal=[.62,.615,.6]
 const box=(u,z,v,w,h,d,c,o)=>yard.box(u,up(z),v,w,h,d,c,o),wide=right-left+.1,mid=(left+right)/2
 box((9.43+left-.05)/2,1.215,2.036,left-.05-9.43,2.43,.023,brick);box((left-.05+12.53)/2,(h+.06+2.43)/2,2.036,12.53-left+.05,2.43-h-.06,.023,brick)
 for(let i=0;i<36;i++)box(left-.03+i*.0494,(h+.07+2.43)/2,2.06,.033,2.36-h,.024,copper)
 for(const u of [left-.025,right+.02])box(u,h/2+.03,2.05,.05,h+.06,.13,metal)
 box(mid,h+.03,2.05,wide,.06,.13,metal);box(mid,.006,2.07,right-left,.012,.1,metal)
 // 黒い敷物、天井の二本の円筒灯
 box(mid,.011,2.62,1.5,.012,.8,[.045,.045,.05])
 for(const u of [11.05,12.05]){yard.rod([u,up(2.2),3.05],[u,up(2.43),3.05],.052,[.06,.06,.065],{n:14});yard.rod([u,up(2.197),3.05],[u,up(2.2),3.05],.04,[2.2,1.8,1.2],{n:12})}
 // 並ぶ列の柱と赤い帯
 for(const [u,v] of queue.posts){yard.rod([u,up(.02),v],[u,up(.95),v],.028,[.05,.05,.055],{n:12});yard.rod([u,up(.009),v],[u,up(.025),v],.165,[.05,.05,.055],{n:20});yard.rod([u,up(.95),v],[u,up(1),v],.034,[.05,.05,.055],{n:12})}
 {const [[u,a],[,b]]=queue.posts;box(u,.93,(a+b)/2,.004,.05,Math.abs(a-b)-.06,[.7,.06,.05])}
 // 営業案内の立て看板。写真で読めた文だけを組み、二次元符号は枠だけにする。
 const [u,v]=queue.board,a=-.55,[e,n]=[yard.turn(a,1,0),yard.turn(a,0,1)],w=.52,tall=1.02,lean=y=>-.12*(y-.12),P=(x,y,o)=>[u+e[0]*x+n[0]*(lean(y)+o),up(y),v+e[1]*x+n[1]*(lean(y)+o)],f=[n[0]*.992,.12,n[1]*.992]
 const sheet=(x0,x1,y0,y1,o,c,d=f)=>yard.quad([P(x0,y0,o),P(x1,y0,o),P(x1,y1,o),P(x0,y1,o)],d,c)
 sheet(-w/2-.02,w/2+.02,.1,.1+tall+.04,0,[.12,.075,.06]);sheet(-w/2,w/2,.12,.12+tall,.004,[.86,.85,.82])
 yard.quad([P(-w/2-.02,.1,-.02),P(w/2+.02,.1,-.02),P(w/2+.02,1.16,-.02),P(-w/2-.02,1.16,-.02)],mul(f,-1),[.12,.075,.06])
 for(const s of [-1,1]){yard.rod(P(s*w/2,0,.012),P(s*w/2,1.16,-.01),.014,[.12,.075,.06],{n:6});yard.rod(P(s*w/2,1.14,-.01),P(s*w/2,0,-.36),.011,[.12,.075,.06],{n:6})}
 const text=(key,top,max,c)=>{const [W,H]=art.size[key],g=Math.min(max/W,.3),r=art.rect[key],x=W*g/2;ink.quad([P(-x,top-H*g,.007),P(x,top-H*g,.007),P(x,top,.007),P(-x,top,.007)],f,c,{t:[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]});return top-H*g}
 let y=text('品書題',1.11,.4,[.3,.06,.05]);y=text('品書',y-.015,.46,[.07,.06,.06]);y=text('品書結',y-.02,.2,[.3,.06,.05]);y=text('品書下',y-.01,.42,[.07,.06,.06])
 for(const s of [0,1,2,3])s<2?sheet(-.045,.045,y-.02-.09*s-.004,y-.02-.09*s,.006,[.1,.09,.09]):sheet(s===2?-.045:.041,s===2?-.041:.045,y-.114,y-.02,.006,[.1,.09,.09])
}
