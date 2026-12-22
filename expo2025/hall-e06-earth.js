// E06 ノモの国　展示エリア「大地」と、返却室から大地へ渡る西の凹み。
// 部屋の輪郭と二つの扉は平面図。展示の並びは Panasonic Stories 16949 の20〜24枚目、
// BeeTrip（2025年5月来場）、るるぶKids 2025-08、Travel Watch 2025-07 の前後左右から推定。
import {builder,random,K,M} from './hall-e06-kit.js'
import {earth,recess,doors,along,solid} from './hall-e06-plan.js'
import {region} from './hall-e06-print.js'
const wood=[1,1,1],white=[.76,.755,.74],beige=[.37,.345,.32]
// 植え込み [中心u,v,横,縦,向き,幹の有無,縁の白い庇]。
const beds=[[6.75,-9.9,1.15,.55,-.55,1,1],[8.75,-11.65,1.25,.55,-.45,0,0],[11.6,-11.2,.85,.7,.9,1,1],[14.0,-6.5,1.2,.52,0,1,1],[15.5,-9.5,1.9,.55,0,1,1],[.95,-5.0,.42,.75,0,1,0]]
const dome=[10.95,-7.4,1.78,1.72],table=[4.5,-4.05,2.15,1.25],post=[9.05,-5.45,.42]
export const earthLamps=[...beds.map(([u,v,a])=>[u,v,.85+a*.35,[.82,.8,.74]]),[3.4,-8.2,1.6,[.5,.49,.46]],[table[0],table[1],2.6,[.07,.11,.3]],[dome[0],dome[1],1.7,[.2,.19,.18]]]
function beanShape(w,h,n=56){
 // 豆形。右上の丸、左下の広い丸、右側のくびれ。
 return Array.from({length:n},(_,i)=>{
  const t=i*2*Math.PI/n,x=Math.cos(t),y=Math.sin(t)
  const dent=.23*Math.exp(-((t-6.02)**2)*5)+.23*Math.exp(-((t+.263)**2)*5)
  return [w*(x*(1-dent)*(.86-.17*y)-.09*y),h*y]
 })
}
export function earthRoom(){
 const b=builder(),g=builder()
 b.room(6);g.room(6)
 const roof=5.55,low=3.3
 const [q1,q2,q3,q4,q5,q6,q7,q8,q9]=earth
 const cut=q7[1]
 b.flat(earth,.006,[.66,.62,.56],[K.stone])
 // 上部が高い所と、西側の低い暗い天井。境は平面図の破線。
 const high=[q1,q2,q3,q4,q5,q6,[.333,cut]]
 b.flat(high,roof,white,[K.perforated],true);b.flat(high,roof+.055,[.3,.3,.29],[K.perforated],true)
 b.flat(high,6.7,[.006,.006,.007],[K.matte],true)
 b.flat([[.333,cut],q7,q8,q9],low,[.05,.048,.066],[K.matte],true)
 b.wall([.333,cut],q7,low,6.7,[.26,.245,.235],[K.plaster])
 let t=0
 for(const [a,c]of [[q1,q2],[q2,q3],[q3,q4],[q4,q5],[q5,q6]])t=b.wall(a,c,0,6.7,beige,[K.plaster],t)
 b.wall([.333,cut],q1,0,6.7,beige,[K.plaster]);b.wall(q9,[.333,cut],0,low,beige,[K.plaster]);b.wall(q8,q9,0,low,[.3,.285,.275],[K.plaster])
 // 入口の両開きと、斜めの壁にある出口。
 b.holed(q6,q7,6.7,[[18.303-17.52,18.303-15.52,2.4,2.4]],beige,[K.plaster],-.78,[.5,.49,.47])
 const slope=doors.out
 b.holed(q7,q8,low,[[slope.s0,slope.s1,2.35,2.35]],beige,[K.plaster],-.82,[.4,.39,.38])
 const sill=(s,r)=>along(...slope.line,s,r)
 b.flat([[15.52,-5.84],[17.52,-5.84],[17.52,-5.04],[15.52,-5.04]],.009,[.42,.41,.39],[K.matte])
 b.flat([sill(slope.s0,.02),sill(slope.s1,.02),sill(slope.s1,-.84),sill(slope.s0,-.84)],.009,[.42,.41,.39],[K.matte])
 // 腕の奥の戸。来場者の通路ではない。
 b.tube([[18.28,0,-8.9],[18.28,2.2,-8.9],[18.28,2.2,-8.0],[18.28,0,-8.0]],.012,[.22,.21,.2],[K.matte],4)
 for(let i=0;i<7;i++)for(const v of [-3.9,-1.5]){const u=1.6+i*1.55;if(u<11){b.drum(u,v,low-.16,low,.045,.045,[.02,.02,.024],[K.matte],9,false);b.disc(u,v,low-.155,.036,[1.8,1.75,1.65],[K.glow],10)}}
 for(let i=0;i<15;i++){const u=1.5+(i*2.63)%15,v=-6.1-((i*1.9)%5);b.disc(u,v,6.5,.12,[3.2,3.1,2.9],[K.glow],12)}
 // 低い天井の端の角柱。室内写真の濃い紫の柱を、9m間隔の柱割りの位置に置く。
 b.turned([post[0],post[1]],0,post[2],post[2],0,low,[.1,.092,.14])
 // 杉皮の柱。下半分は樹皮、上は白く塗られている。
 const logs=[[5.9,-7.2,.17,.04,0],[8.35,-8.55,.165,0,0],[8.4,-6.5,.17,0,0],[2.2,-6.2,.17,-.035,.02],...beds.filter(o=>o[5]).map(([u,v])=>[u,v,.185,.02,-.01])]
 logs.forEach(([u,v,r,x,z],i)=>{
  const p=Array.from({length:12},(_,k)=>{const y=roof*k/11;return [u+x*y,y,v+z*y]})
  b.tube(p,f=>r*(1.06-.13*f+.02*Math.sin(f*31+i)),wood,[K.bark,(i*.31)%1,3.55+.3*Math.sin(i*2)],14)
 })
 // 植え込みごとの縁、椰子の繊維、白い手すりと草木。
 for(const [n,[u,v,l,w,a,,cloud]]of beds.entries()){
  const rand=random(1200+n),c=Math.cos(a),s=Math.sin(a),at=(x,z,y)=>[u+c*x-s*z,y,v+s*x+c*z]
  const shape=(k,m=34)=>Array.from({length:m},(_,i)=>{const p=i*2*Math.PI/m,e=1+.1*Math.sin(p*3+n)+.06*Math.cos(2*p+n);return [Math.cos(p)*l*e*k,Math.sin(p)*w*e*k]})
  const outer=shape(1),inner=shape(.93)
  b.face([...inner].reverse().map(([x,z])=>at(x,z,.13)),wood,[K.coir],null,[0,1,0])
  for(let i=0;i<outer.length;i++){
   const j=(i+1)%outer.length,[p,q,r,o]=[outer[i],outer[j],inner[j],inner[i]]
   b.face([at(...p,0),at(...q,0),at(...q,.15),at(...p,.15)],white,[K.matte]);b.face([at(...p,.15),at(...q,.15),at(...r,.15),at(...o,.15)],white,[K.matte])
  }
  const rail=shape(.955,28);b.tube(rail.map(([x,z])=>at(x,z,.61)),.021,white,[K.matte],7,true)
  for(let i=0;i<28;i+=4)b.tube([at(...rail[i],.13),at(...rail[i],.61)],.012,white,[K.matte],6)
  const green=()=>{const k=rand();return [.035+.07*k,.13+.17*k,.028+.03*rand()]}
  // 幅広の葉、羽状の細い葉、背の高いとうもろこしを場所により混ぜる。
  const blade=(root,dir,rise,length,width,sag,col,sx=5)=>{
   const x=Math.cos(dir),z=Math.sin(dir),rows=[]
   for(let i=0;i<=sx;i++){
    const f=i/sx,k=width*Math.sin(Math.PI*Math.min(1,.08+.92*f)),d=length*f,h=root[1]+d*Math.sin(rise)-sag*f*f,m=d*Math.cos(rise)
    rows.push([[root[0]+x*m-z*k,h+.18*k,root[2]+z*m+x*k],[root[0]+x*m,h,root[2]+z*m],[root[0]+x*m+z*k,h+.18*k,root[2]+z*m-x*k]])
   }
   b.sheet(rows,col,[K.leaf,rand()],(i,j)=>[j,i])
  }
  const plants=Math.round(l*w*40)
  for(let i=0;i<plants;i++){
   const p=rand()*6.283,r=Math.sqrt(rand())*.86,root=at(Math.cos(p)*l*r,Math.sin(p)*w*r,.13),type=(i+n)%5,col=green()
   if(type<2){
    const m=5+Math.floor(rand()*4),h=.3+rand()*.45
    for(let k=0;k<m;k++){const d=k*2.4+rand();const y=h*(.45+.55*k/m);b.tube([root,[root[0]+Math.cos(d)*.05,y,root[2]+Math.sin(d)*.05]],.006,[.08,.15,.045],[K.matte],4);blade([root[0]+Math.cos(d)*.05,y,root[2]+Math.sin(d)*.05],d,.5,.24+.24*rand(),.055+.07*rand(),.22,col)}
   }else if(type<4){
    for(let k=0;k<9;k++){const d=k*2.399+rand()*.4;blade([root[0],.15+.05*k,root[2]],d,.95-.05*k,.34+.25*rand(),.018+.012*rand(),.24,col,4)}
   }else{
    const h=1.25+rand()*.75;b.tube([root,[root[0]+.05,h,root[2]+.03]],.013,[.16,.27,.075],[K.matte],6)
    for(let k=0;k<8;k++)blade([root[0]+.05*k/8,.3+k*h/9,root[2]],k*2.6+n,.85,.55,.038,.42,col)
    for(let k=0;k<6;k++)b.tube([[root[0]+.05,h-.02,root[2]+.03],[root[0]+.05+.13*Math.cos(k),h+.25,root[2]+.03+.13*Math.sin(k)]],.006,[.48,.31,.13],[K.matte],4)
   }
  }
  // 幹の脇の羽状の葉と、背の高い幅広の葉。大地の写真の二種。
  if(n===0||n===2)for(let k=0;k<8;k++){
   const d=k*2.399+n,root=at(.32*l,-.1*w,.55),len=.95+.25*rand(),spine=[]
   for(let i=0;i<=8;i++){const f=i/8,o=len*f*Math.cos(.95-.9*f);spine.push([root[0]+Math.cos(d)*o,root[1]+len*(.95*f-.62*f*f),root[2]+Math.sin(d)*o])}
   b.tube(spine,.007,[.2,.3,.08],[K.matte],4)
   for(let i=1;i<=8;i++)for(const q of [-1,1])for(const e of [0,.5]){const f=(i-e)/8,j=Math.min(7,Math.floor(f*8)),m=f*8-j,o=spine[j].map((x,z)=>x+(spine[j+1][z]-x)*m);blade(o,d+q*(1.05-.35*f),-.12,.34*Math.sin(Math.PI*(.18+.72*f)),.013,.09,[.06,.24,.045],2)}
  }
  if(n===4||n===5)for(let k=0;k<6;k++)blade(at((k%2?.55:-.5)*l+.07*k,.12*w*(k%3-1),.2),k*1.9,1.15-.07*k,1.0-.05*k,.105,.3,[.075,.29,.06],7)
  if(cloud){
   // 幹を囲む白い庇。下面の照明を植え込みへ向ける。
   const y=2.42,e=shape(1.02,40),up=e.map(([x,z])=>at(x,z,y+.36)),dn=e.map(([x,z])=>at(x,z,y))
   b.face([...dn],[.9,.89,.86],[K.matte]);b.face([...up].reverse(),white,[K.matte])
   for(let i=0;i<40;i++){const j=(i+1)%40;b.face([dn[i],dn[j],up[j],up[i]],white,[K.matte])}
   for(const [x,z]of [[-.55,.1],[.5,-.12],[.05,.35]]){const p=at(x*l,z*w,y);b.drum(p[0],p[2],y-.14,y,.05,.05,[.02,.02,.022],[K.matte],10,false);b.disc(p[0],p[2],y-.135,.041,[3.4,3.35,3.2],[K.glow],12)}
  }
 }
 // エネルギーの展示台。小さな模型は写真で形が分かる円錐、筒、箱、塔だけを置く。
 const ea=-.5503,e=[3.05,-8.35],on=(x,z,y)=>[e[0]+Math.cos(ea)*x-Math.sin(ea)*z,y,e[1]+Math.sin(ea)*x+Math.cos(ea)*z]
 b.turned(e,ea,1.42,.4,0,.74,[.6,.59,.57]);b.turned(e,ea,1.55,.5,.74,.79,[.74,.735,.72])
 const small=(x,z,l,w,y,c,s)=>{const p=on(x,z,0);b.turned([p[0],p[2]],ea,l,w,.79,.79+y,c,s)}
 {const p=on(-.95,-.12);b.drum(p[0],p[2],.79,1.11,.11,.004,[.7,.7,.7],[K.matte],24,false);b.disc(p[0],p[2],.794,.15,[.3,.17,.09],[K.matte],24)}
 {const p=on(-.6,-.2);b.drum(p[0],p[2],.79,1.13,.075,.075,[.035,.03,.055],[K.oak,0,.4],20)}
 {const p=on(.1,-.24);b.drum(p[0],p[2],.79,1.5,.07,.004,[.55,.62,.75],[K.fan],8,false);for(let i=0;i<5;i++)b.ring(p[0],p[2],.86+i*.11,.05-.009*i,.075-.012*i,[.8,.86,.95],[K.matte],16)}
 {const p=on(.52,-.2);b.drum(p[0],p[2],.79,1.02,.08,.005,[.72,.66,.78],[K.matte],20,false)}
 small(.86,-.2,.09,.075,.34,[.05,.035,.08],[K.oak,0,.7])
 small(-.15,-.05,.17,.12,.035,[.7,.7,.7],[K.matte]);small(-.15,-.05,.12,.08,.13,[.62,.2,.95],[K.glow])
 for(let i=0;i<4;i++){const p=on(-.45+i*.12,.16);b.tube([[p[0],.79,p[2]],[p[0],.98-.02*(i%2),p[2]]],.009,[.75,.76,.77],[K.matte],6)}
 {const p=on(1.12,.22),x=Math.cos(ea),z=Math.sin(ea),r=region('think'),w=.23,h=w/r.ratio,ry=.35
  const q=(s,k,o)=>[p[0]+x*s-z*k*.93,.84+o-k*ry,p[2]+z*s+x*k*.93]
  b.face(Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return q(Math.cos(a)*.29,-Math.sin(a)*.22,0)}),[.8,.8,.79],[K.matte])
  b.face([q(-w,h,.006),q(w,h,.006),q(w,-h,.006),q(-w,-h,.006)],[1,1,1],[K.ink,0],[r.uv(0,0),r.uv(1,0),r.uv(1,1),r.uv(0,1)])}
 // 五角形の展示板。画面は豆形。向きは部屋の内側。
 const signs=[['energy',5.28,-9.55,2.12,.12,1,[.1,.36,.95]],['food',10.35,-12.28,1.57,-.1,3,[1,.55,.08]],['lighting',.72,-3.45,.12,-.1,2,[.05,.16,.95]],['making',.74,-6.55,.0,.14,1,[.32,.85,.35]]]
 for(const [name,u,v,face,tilt,mode,col]of signs){
  const f=[Math.cos(face),Math.sin(face)],side=[f[1],-f[0]],ct=Math.cos(tilt),st=Math.sin(tilt)
  // x は向かって右、y は上、d は手前。
  const at=(x,y,d)=>{const X=x*ct-y*st,Y=x*st+y*ct;return [u+side[0]*X+f[0]*(d-.1*Y),1.36+Y,v+side[1]*X+f[1]*(d-.1*Y)]}
  const edge=[[-.52,-.98],[.62,-.86],[.6,.8],[.12,1.06],[-.6,.72]]
  b.face(edge.map(([x,y])=>at(x,y,.02)),[.72,.71,.7],[K.plaster],edge)
  b.face([...edge].reverse().map(([x,y])=>at(x,y,-.03)),[.5,.49,.48],[K.matte])
  edge.forEach((p,i)=>{const q=edge[(i+1)%5];b.face([at(...p,-.03),at(...q,-.03),at(...q,.02),at(...p,.02)],[.6,.59,.58],[K.matte])})
  const bean=beanShape(.36,.52)
  b.face(bean.map(([x,y])=>at(x,y-.03,.026)),col,[K.screen,mode],bean.map(([x,y])=>[x/.8+.5,y/1.1+.5]))
  const r=region(name),w=.53,h=w/r.ratio
  b.face([at(-w,.58,.028),at(w,.58,.028),at(w,.58+2*h,.028),at(-w,.58+2*h,.028)],[1,1,1],[K.ink,0],[r.uv(0,0),r.uv(1,0),r.uv(1,1),r.uv(0,1)])
  if(name==='energy'){const p=region('perovskite'),m=.5,k=m/p.ratio;b.face([at(-m,-.92,.028),at(m,-.92,.028),at(m,-.92+2*k,.028),at(-m,-.92+2*k,.028)],[1,1,1],[K.ink,0],[p.uv(0,0),p.uv(1,0),p.uv(1,1),p.uv(0,1)])}
  b.tube([at(.32,-.86,-.05),[u+side[0]*.42-f[0]*.12,0,v+side[1]*.42-f[1]*.12]],.02,[.5,.49,.48],[K.matte],6)
 }
 // ノビテク。二本の水槽と、緑の写真板の枠。
 {
  const a=-.5503,o=[8.0,-10.62],p=(x,z,y)=>[o[0]+Math.cos(a)*x-Math.sin(a)*z,y,o[1]+Math.sin(a)*x+Math.cos(a)*z]
  for(const [x,c]of [[-.33,[.08,.72,.5]],[.27,[.55,.85,.78]]]){
   const [u,,v]=p(x,-.32)
   b.drum(u,v,0,.42,.15,.15,white,[K.matte],24);b.drum(u,v,1.95,2.25,.15,.15,white,[K.matte],24)
   g.drum(u,v,.42,1.95,.147,.147,c,[M.tank],24,false)
  }
  const arc=[];for(let i=0;i<=12;i++){const t=i/12;const q=p(-.33+.6*t,-.32);arc.push([q[0],2.25+.34*Math.sin(Math.PI*t),q[2]])};b.tube(arc,.008,[.55,.6,.58],[K.matte],5)
  const bar=(x0,y0,x1,y1)=>b.tube([p(x0,0,y0),p(x1,0,y1)],.022,white,[K.matte],4)
  bar(-.78,0,-.78,1.72);bar(.78,0,.78,1.72);bar(-.78,1.72,.78,1.72);bar(-.78,.96,.78,.96)
  b.face([p(-.76,.0,.74),p(.76,0,.74),p(.76,0,.96),p(-.76,0,.96)],white,[K.matte])
  b.face([p(-.76,0,.98),p(.76,0,.98),p(.76,0,1.7),p(-.76,0,1.7)],[1,1,1],[K.moss],[[0,0],[2,0],[2,1],[0,1]])
  const n=region('novitek'),c=region('co2'),y0=1.24,h=.3,w=h*n.ratio,x0=-.62
  b.face([p(x0,.008,y0),p(x0+w,.008,y0),p(x0+w,.008,y0+h),p(x0,.008,y0+h)],[1,1,1],[K.ink,1],[n.uv(0,0),n.uv(1,0),n.uv(1,1),n.uv(0,1)])
  const k=h*c.ratio,x1=x0+w+.012
  b.face([p(x1,.004,y0),p(x1+k,.004,y0),p(x1+k,.004,y0+h),p(x1,.004,y0+h)],[.06,.075,.045],[K.matte])
  b.face([p(x1,.009,y0),p(x1+k,.009,y0),p(x1+k,.009,y0+h),p(x1,.009,y0+h)],[1,1,1],[K.ink,0],[c.uv(0,0),c.uv(1,0),c.uv(1,1),c.uv(0,1)])
 }
 // 入ってすぐの壁の案内。二枚の豆形を重ねる。
 {
  const at=(x,y,d)=>[16.2+x,1.62+y,-10.2+d],plate=(w,h,ox,oy,d,turn)=>{const s=beanShape(w,h).map(([x,y])=>[turn*x+ox,y+oy]);if(turn<0)s.reverse();b.face(s.map(([x,y])=>at(x,y,d)),[.82,.82,.82],[K.matte],null,[0,0,1]);s.forEach((p,i)=>{const q=s[(i+1)%s.length];b.face([at(...p,.005),at(...q,.005),at(...q,d),at(...p,d)],[.6,.6,.6],[K.matte])})}
  plate(.88,.68,0,0,.035,-1);plate(.55,.33,.66,.5,.07,1)
  for(const [name,w,x,y,d]of [['earth',.5,-.2,.17,.039],['ideas',.44,.67,.52,.074]]){const r=region(name),h=w/r.ratio;b.face([at(x-w,y-h,d),at(x+w,y-h,d),at(x+w,y+h,d),at(x-w,y+h,d)],[1,1,1],[K.ink,0],[r.uv(0,0),r.uv(1,0),r.uv(1,1),r.uv(0,1)])}
 }
 // 投影の卓。白い厚い縁、絞った脚、縁に置くカード差し。
 {
  const [u,v,l,w]=table,n=56,p=(k,i,y)=>{const a=i*2*Math.PI/n;return [u+Math.cos(a)*l*k,y,v+Math.sin(a)*w*k]}
  const loop=(k,y)=>Array.from({length:n},(_,i)=>p(k,-i,y))
  b.face(loop(.985,.803),[1,1,1],[K.tableMap],Array.from({length:n},(_,i)=>{const a=-i*2*Math.PI/n;return [Math.cos(a)*1.02,Math.sin(a)*.86]}),[0,1,0])
  for(let i=0;i<n;i++)for(const [k,y,m,z]of [[1,.72,1,.8],[.8,.12,1,.72],[.77,0,.8,.12]])b.face([p(k,i,y),p(k,i+1,y),p(m,i+1,z),p(m,i,z)],y?white:[.12,.12,.13],[K.matte])
  for(let i=0;i<n;i++)b.face([p(1,i,.8),p(1,i+1,.8),p(.985,i+1,.803),p(.985,i,.803)],white,[K.matte])
  for(const a of [.5,1.45,2.35,3.5,4.4,5.5]){const x=u+Math.cos(a)*l*.86,z=v+Math.sin(a)*w*.82;b.drum(x,z,.803,.835,.13,.11,white,[K.matte],24);b.ring(x,z,.837,.075,.092,[.5,.72,1.5],[K.glow],22);b.turned([x,z],a+1.57,.05,.005,.836,.839,[.02,.02,.025])}
 }
 // 発電するガラスのつり飾り。二重の輪と放射状の青い板。
 {
  const o=[4.7,3.62,-7.05],tilt=(x,y,z)=>[o[0]+x,o[1]+y+.2*x-.12*z,o[2]+z]
  const loop=(r,y,n=40)=>Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return tilt(Math.cos(a)*r,y,Math.sin(a)*r)})
  b.tube(loop(.52,0),.026,[.85,.86,.87],[K.matte],7,true);b.tube(loop(.52,.32),.018,[.85,.86,.87],[K.matte],6,true)
  b.tube(Array.from({length:44},(_,i)=>{const a=i*.24,r=.52-.0098*i;return tilt(Math.cos(a)*r,.32+.011*i,Math.sin(a)*r)}),.017,[.85,.86,.87],[K.matte],6)
  for(let layer=0;layer<3;layer++)for(let i=0;i<22;i++){
   const a=(i+layer*.33)*2*Math.PI/22,l=.62+.36*((i*7+layer*3)%5)/5,y=.05+layer*.21,r0=.5,w=.105,rise=.18+.3*layer,c=Math.cos(a),s=Math.sin(a)
   const at=(r,k)=>tilt(c*r-s*k,y+(r-r0)*rise+.05*k/w,s*r+c*k),tone=((i+layer)%4)/3
   const pane=[at(r0,-w),at(r0+l,-w),at(r0+l,w),at(r0,w)]
   g.face(pane,[.2+.42*tone,.5+.32*tone,.66+.22*tone],[M.glass,.5,1],[[0,0],[l,0],[l,.21],[0,.21]])
   b.tube([at(r0-.05,0),at(r0+.08,0)],.012,[.8,.8,.8],[K.matte],4)
  }
  for(const a of [.4,2.5,4.6])b.tube([tilt(Math.cos(a)*.52,.32,Math.sin(a)*.52),[o[0]+Math.cos(a)*.3,roof,o[2]+Math.sin(a)*.3]],.004,[.5,.5,.5],[K.matte],4)
 }
 // セルロース繊維の網のつり飾り。
 {
  const rows=[],L=[],R=[]
  for(let i=0;i<=20;i++){const f=i/20,row=[];for(let j=0;j<=8;j++){const s=j/4-1,w=.95*Math.sin(Math.PI*(.12+.8*f));row.push([1.35+1.9*f+.22*Math.sin(f*5)*s,3.15+1.05*Math.sin(f*3.1+.4)+.38*s*Math.cos(f*4)+.2*s*s,-6.15+s*w+.42*Math.sin(f*4.2)])}rows.push(row);L.push(row[0]);R.push(row[8])}
  b.sheet(rows,[.8,.8,.8],[K.net,9,13],(i,j)=>[j,i]);b.tube(L,.017,[.8,.8,.8],[K.matte],5);b.tube(R,.017,[.8,.8,.8],[K.matte],5)
  for(const i of [3,10,17])b.tube([rows[i][4],[rows[i][4][0],roof,rows[i][4][2]]],.004,[.55,.55,.55],[K.matte],4)
 }
 // バイオセンサリードーム。外の白い殻、厚い開口、菌糸体の三角板、木の骨、上部の空き。
 {
  // 輪郭は胴の高さ1mで最も太く、床で絞り、頂部は木の骨が見える丸い口になる。
  const [u,v,l,w]=dome,N=44,half=.41,sides=[Math.PI-half,Math.PI+half],rimY=2.405
  const wide=y=>y<1?1-.13*Math.pow(1-y,2.2):Math.sqrt(Math.max(0,1-Math.pow((y-1)/1.55,2.3)))
  const at=(k,a,y)=>[u+Math.cos(a)*l*k*wide(y),y,v+Math.sin(a)*w*k*wide(y)]
  const top=a=>1.42+.6*Math.sqrt(Math.max(0,1-((a-Math.PI)/half)**2))
  const A=[...Array.from({length:N+1},(_,i)=>i*2*Math.PI/N).filter(a=>sides.every(s=>Math.abs(a-s)>.03)),...Array.from({length:13},(_,i)=>Math.PI-half*Math.cos(i*Math.PI/12))].sort((a,c)=>a-c).filter((a,i,q)=>!i||a-q[i-1]>1e-6)
  for(const [k,y1,col,kind]of [[1,rimY,[.8,.795,.77],K.plaster],[.85,.55,[.7,.66,.62],K.matte]])for(let i=1;i<A.length;i++){
   const a=A[i-1],c=A[i],way=Math.abs((a+c)/2-Math.PI)<half,rows=[]
   if(k<1&&way)continue
   const p=way?top(a):0,q=way?top(c):0
   for(let j=0;j<=16;j++){const t=Math.sin(j/16*Math.PI/2)*.55+j/16*.45;rows.push([at(k,a,p+(y1-p)*t),at(k,c,q+(y1-q)*t)])}
   b.sheet(rows,col,[kind],(x,y)=>[y*.2+i*.2,x*2.5])
  }
  // 開口の厚く丸い縁と、奥へ続く見込み。
  const jamb=[...[0,.35,.7,1.05].map(y=>[sides[0],y]),...Array.from({length:21},(_,i)=>Math.PI-half*Math.cos(i*Math.PI/20)).map(a=>[a,top(a)]),...[1.05,.7,.35,0].map(y=>[sides[1],y])]
  const outer=jamb.map(([a,y])=>at(.975,a,y)),inner=outer.map(p=>[p[0]+.34,p[1]>1.5?p[1]-.05:p[1],v+(p[2]-v)*.9])
  for(let i=1;i<jamb.length;i++)b.face([outer[i-1],outer[i],inner[i],inner[i-1]],[.76,.75,.72],[K.plaster])
  b.tube(outer,.125,[.8,.795,.77],[K.plaster],12)
  b.tube(Array.from({length:36},(_,i)=>at(1,i*Math.PI/18,rimY-.01)),.05,[.8,.795,.77],[K.plaster],8,true)
  // 内側。緯度ごとの三角形。上の一段は骨だけにする。
  const lat=[[.5,1.5,10],[1.1,1.5,10],[1.72,1.22,10],[2.27,.76,5],[2.5,0,1]]
  const ring=(i,o)=>{const [y,r,n]=lat[i];return Array.from({length:n},(_,k)=>{const a=(k+o)*2*Math.PI/n;return [u+r*Math.cos(a)*l/1.78,y,v+r*Math.sin(a)*w/1.78]})}
  const R=[ring(0,0),ring(1,.5),ring(2,0),ring(3,0),ring(4,0)],strut=(p,q)=>b.tube([p,q],.018,[.34,.21,.12],[K.matte],5)
  const clear=(...p)=>{const c=p.reduce((s,q)=>s.map((x,i)=>x+q[i]/p.length),[0,0,0]);return !(c[0]<u-.55&&Math.abs(c[2]-v)<.95&&c[1]<2.1)}
  const panel=(p,q,r)=>{if(!clear(p,q,r))return;b.face([p,q,r],[1,1,1],[K.mycelium]);strut(p,q);strut(q,r);strut(r,p)}
  for(let i=0;i<10;i++){const j=(i+1)%10,m=(i+9)%10;panel(R[0][i],R[0][j],R[1][i]);panel(R[1][m],R[1][i],R[0][i]);panel(R[1][i],R[1][j],R[2][j]);panel(R[2][i],R[2][j],R[1][i])}
  for(let i=0;i<5;i++){const j=(i+1)%5;panel(R[2][2*i],R[2][2*i+1],R[3][i]);panel(R[2][2*i+1],R[2][(2*i+2)%10],R[3][j]);panel(R[2][2*i+1],R[3][j],R[3][i]);strut(R[3][i],R[4][0]);strut(R[3][i],R[3][j])}
  b.disc(u,v,.012,1.42,[.3,.29,.3],[K.carpet],36)
  // 中央の円卓と霧、壁沿いの腰掛け。
  b.drum(u+.12,v,.0,.25,.45,.45,[.45,.44,.43],[K.matte],28);b.drum(u+.12,v,.25,.7,.6,.62,[.76,.74,.7],[K.matte],36,false);b.ring(u+.12,v,.7,.44,.62,[.78,.76,.72],[K.matte],36);b.disc(u+.12,v,.63,.45,[1,1,1],[K.mist],36)
  for(let k=0;k<18;k++){const p=k*Math.PI/9,q=(k+1)*Math.PI/9,c=(t,r,y)=>[u+.12+Math.cos(t)*r,y,v+Math.sin(t)*r];g.face([c(p,.32,.64),c(q,.32,.64),c(q,.42,1.0),c(p,.42,1.0)],[.4,.78,.92],[M.steam,.5],[[k/18,0],[(k+1)/18,0],[(k+1)/18,1],[k/18,1]])}
  for(let i=0;i<14;i++){const a=-2.45+i*.35,c=a+.35,p=(t,r,y)=>[u+Math.cos(t)*r*l/1.78,y,v+Math.sin(t)*r*w/1.78];b.face([p(a,.98,0),p(c,.98,0),p(c,.98,.4),p(a,.98,.4)],[.62,.62,.6],[K.matte]);b.face([p(a,.96,.4),p(c,.96,.4),p(c,.96,.45),p(a,.96,.45)],[.52,.36,.36],[K.matte]);b.face([p(a,.96,.45),p(c,.96,.45),p(c,1.44,.45),p(a,1.44,.45)],[.52,.36,.36],[K.matte])}
  b.ring(u+.12,v,.02,.66,.72,[.4,.45,1.3],[K.glow],32)
  // 注意の丸い札と、ドームの説明板。
  const c=region('caution'),[x,z]=[u-1.95,v-.98];b.tube([[x,0,z],[x,1.0,z]],.014,white,[K.matte],8)
  const side=(s,y,d)=>[x-d,1.2+y,z+s]
  b.face(Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return side(Math.cos(a)*.17,Math.sin(a)*.17,.012)}),[1,1,1],[K.ink,1],Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return c.uv(.5+.46*Math.cos(a),.5+.46*Math.sin(a))}),[-1,0,0])
  b.tube(Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return side(Math.cos(a)*.178,Math.sin(a)*.178,.004)}),.012,white,[K.matte],6,true)
  const r=region('dome'),ww=.27,hh=ww/r.ratio,bt=(X,Y,d)=>[post[0]-post[2]-d,1.45+Y,post[1]+X]
  b.face(beanShape(.36,.5).map(([X,Y])=>bt(X,Y,.012)),[.84,.83,.8],[K.matte],null,[-1,0,0])
  b.face([bt(-ww,.18-hh,.018),bt(ww,.18-hh,.018),bt(ww,.18+hh,.018),bt(-ww,.18+hh,.018)],[1,1,1],[K.ink,0],[r.uv(0,0),r.uv(1,0),r.uv(1,1),r.uv(0,1)])
 }
 // 樹脂板を受ける小さな丸台。
 b.drum(1.75,-4.85,0,.7,.27,.3,[.62,.61,.59],[K.matte],24);for(let i=0;i<5;i++)b.drum(1.68+.1*(i%3),-4.95+.12*(i>>1),.7,.79,.03,.04,[.62,.45,.28],[K.matte],12)
 solid('earth',[...beds.map(([u,v,l,w,a])=>[u,v,a,l*1.02,w*1.02]),...logs.slice(0,4).map(([u,v,r])=>[u,v,r+.04]),[...e,ea,1.55,.5],
  [table[0],table[1],0,table[2]*.78,table[3]],[table[0],table[1],0,table[2],table[3]*.62],[dome[0]+.12,dome[1],.62],
  // ドームの殻。入口の幅だけを空ける。
  ...Array.from({length:22},(_,i)=>i*2*Math.PI/22).filter(a=>Math.abs(a-Math.PI)>.52).map(a=>[dome[0]+Math.cos(a)*1.55,dome[1]+Math.sin(a)*1.5,.28]),
  ...signs.map(([,u,v])=>[u,v,.42]),[8.0,-10.62,-.5503,.82,.45],[dome[0]-1.95,dome[1]-.98,.08],[post[0],post[1],0,post[2],post[2]],[1.75,-4.85,.3]])
 return [{name:'大地',rooms:['earth','epilogue','outside'],b,g}]
}
// 凹みの奥と両側の鏡面壁。庇の下端は写真がなく3.3mと推定。
export function recessShape(){
 const b=builder(),[a,c,d,e]=recess,h=3.3
 b.room(0)
 b.flat([[a[0]-.05,a[1]+.05],a,c,d,e,[e[0]+.05,e[1]+.05]],.004,[1,1,1],[K.paving])
 return {b,walls:[[a,c,[[...doorSpan(a,c,doors.out),2.35]]],[c,d,[[15.52-c[0],17.52-c[0],2.4]]],[e,d,[[...doorSpan(e,d,doors.leave),2.35]]]],h}
}
function doorSpan(p,q,door){
 const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,z=(q[1]-p[1])/l
 const s=[door.s0,door.s1].map(t=>{const [u,v]=along(...door.line,t,0);return (u-p[0])*x+(v-p[1])*z})
 return [Math.min(...s),Math.max(...s)]
}
