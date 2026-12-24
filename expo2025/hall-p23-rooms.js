// P23 1階の三室と前室。壁の曲線は公式平面図、高さと版面の並びは会期写真に合わせる。
import {FLOOR,entry,exit,red1,red2,white1,white2,blue1,ring,deskRing,polar,arc,stage,notes,portraits,exitSide,route,within,leaves,curve} from './hall-p23-plan.js'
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
