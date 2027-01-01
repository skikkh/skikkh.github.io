// 「未来のフロア」と物販。寸法は公式360度動画の正面図（鮨・冷凍食・キッチン・EARTH FOODS・万博漬け）による。
import {F,frozen,kitchen,later} from './hall-x07-plan.js'
import {K,pi,mix,mul,curve,offset,disc,capsule} from './hall-x07-kit.js'
import {tone,shell,lintel,hang,ring,duct} from './hall-x07-life.js'
import {neta,powders,westNames,eastNames} from './hall-x07-words.js'
import {specimen,dish as serve} from './hall-x07-foods.js'

const white=[.79,.78,.765],pale=[.84,.835,.82],wood=[.76,.6,.42]
const len=p=>{const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return l}
// 折れ線の始点から s m の位置 p と進む向き d
export const along=(p,s)=>{const l=len(p);let i=1;while(i<p.length-1&&l[i]<s)i++;const a=p[i-1],e=p[i],m=l[i]-l[i-1]||1,t=(s-l[i-1])/m;return{p:[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t],d:[(e[0]-a[0])/m,(e[1]-a[1])/m]}}
export const part=(p,s0,s1)=>{const l=len(p),o=[along(p,s0).p];p.forEach((q,i)=>{if(l[i]>s0+.004&&l[i]<s1-.004)o.push(q)});o.push(along(p,s1).p);return o}
// 長い直線の両端へ点を足し、角の丸みの陰影が直線部分へ流れないようにする
export const fine=(p,e=.1)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>e*4)for(const t of [e/l,1-e/l])o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);o.push(b)}return o}
// 白い曲面壁の縦目地
const joints=(b,p,step,y0,y1,front,from=step)=>{const e=len(p).at(-1);for(let s=from;s<e-.05;s+=step){const {p:q,d}=along(p,s),n=[d[1]*front,-d[0]*front];b.face(K.paint,[.33,.33,.325],[[q[0]+n[0]*.003-d[0]*.0025,y0,q[1]+n[1]*.003-d[1]*.0025],[q[0]+n[0]*.003+d[0]*.0025,y0,q[1]+n[1]*.003+d[1]*.0025],[q[0]+n[0]*.003+d[0]*.0025,y1,q[1]+n[1]*.003+d[1]*.0025],[q[0]+n[0]*.003-d[0]*.0025,y1,q[1]+n[1]*.003-d[1]*.0025]])}}
// 平らな面へ窓を抜く。at(x,y) が面上の点を返す。
const grid=(b,k,c,at,xs,ys,open)=>{for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++)if(!open(i-1,j-1))b.face(k,c,[at(xs[i-1],ys[j-1]),at(xs[i],ys[j-1]),at(xs[i],ys[j]),at(xs[i-1],ys[j])])}
// 透明な円筒
const tube=(g,c,u,v,r,y0,y1,a,n=26)=>{const p=[[],[]],m=[[],[]],t=[[],[]];for(let i=0;i<=n;i++){const e=i*2*pi/n;[y0,y1].forEach((y,j)=>{p[j].push([u+r*Math.cos(e),y,v+r*Math.sin(e)]);m[j].push([Math.cos(e),0,Math.sin(e)]);t[j].push([-1,-a])})}g.mesh(1,c,p,m,t)}
const pane=(g,c,q,a)=>g.face(1,c,q,q.map(()=>[-1,-a]))
// 上から下へ弱くなる光壁
const wash=(b,p,ys,cs,front)=>{for(let j=1;j<ys.length;j++)b.ribbon(K.glow,cs[j-1],p,ys[j-1],ys[j],{})}

export function plate(b,u,y,v,r=.14,c=[.9,.9,.88]){b.lathe(K.ceramic,c,u,v,[[r*.5,y],[r*.62,y+.004],[r*.98,y+.022],[r,y+.026],[r*.97,y+.027],[r*.66,y+.011],[.001,y+.01]],20)}
// 皿に載る食材。種類ごとに粒・塊・葉・板・汁を立体で置く。
export function food(b,kind,u,y,v,rand,s=1){
 const at=(r)=>{const a=rand()*2*pi,k=Math.sqrt(rand())*r;return[u+k*Math.cos(a),v+k*Math.sin(a)]}
 const ball=(c,n,r,h,k)=>{for(let i=0;i<n;i++){const [x,z]=at(r*s);b.ball(K.ceramic,mul(c,.8+.4*rand()),x,y+h*s*(.5+rand()*.9),z,k*s,k*s*(.7+.3*rand()),7,5)}}
 const leaf=(c,n,r,l,w)=>{for(let i=0;i<n;i++){const [x,z]=at(r*s),a=rand()*2*pi,h=y+.012+rand()*.035*s,e=[Math.cos(a)*l*s,Math.sin(a)*l*s],o=[-Math.sin(a)*w*s,Math.cos(a)*w*s];b.face(K.ceramic,mul(c,.65+.7*rand()),[[x-e[0],h,z-e[1]],[x+o[0],h+.012,z+o[1]],[x+e[0],h+.006*rand(),z+e[1]],[x-o[0],h+.012,z-o[1]]])}}
 const stick=(c,n,l,r)=>{for(let i=0;i<n;i++){const [x,z]=at(.05*s),a=rand()*.9+.4;b.rod(K.ceramic,mul(c,.8+.35*rand()),[x-l*s*Math.cos(a),y+.02+i*.0025,z-l*s*Math.sin(a)],[x+l*s*Math.cos(a),y+.022+i*.0025,z+l*s*Math.sin(a)],r*s,r*s*.7,6)}}
 const heap=(c,r,h)=>b.lathe(K.soil,c,u,v,[[r*s,y+.012],[r*s*.7,y+h*s*.55],[r*s*.28,y+h*s*.93],[.001,y+h*s]],14)
 const bowl=(c,f,r=.06)=>{b.lathe(K.ceramic,c,u,v,[[r*s*.55,y+.01],[r*s*.95,y+.04*s],[r*s,y+.052*s],[r*s*.93,y+.05*s],[r*s*.9,y+.04*s]],18);b.cap(K.gloss,f,disc(u,v,r*s*.91,18),y+.041*s)}
 const slab=(c,n,w,d,h)=>{for(let i=0;i<n;i++){const [x,z]=n>1?at(.045*s):[u,v];b.block(K.ceramic,mul(c,.85+.25*rand()),x,z,rand()*1.2,w*s,d*s,y+.012+i*h*s*(n>1?.6:1),y+.012+h*s+i*h*s*(n>1?.6:1))}}
 ;({粉:()=>heap([.86,.85,.8],.075,.06),穀:()=>heap([.76,.62,.38],.075,.045),豆:()=>ball([.72,.55,.28],38,.07,.014,.0085),黒粉:()=>heap([.075,.07,.08],.055,.062),
  青菜:()=>leaf([.13,.33,.07],36,.07,.05,.022),海藻:()=>leaf([.045,.1,.045],44,.075,.055,.02),昆布:()=>leaf([.03,.045,.03],18,.055,.1,.022),大根:()=>{stick([.86,.85,.78],3,.1,.026);leaf([.2,.44,.1],12,.1,.045,.014)},
  赤実:()=>ball([.66,.03,.05],3,.03,.02,.02),茸:()=>{for(let i=0;i<5;i++){const [x,z]=at(.055*s);b.ball(K.ceramic,[.2,.12,.07],x,y+.035*s,z,.03*s,.016*s,9,5);b.rod(K.ceramic,[.7,.6,.45],[x,y+.012,z],[x,y+.03*s,z],.009*s,.009*s,6)}},
  魚:()=>{b.ball(K.metal,[.4,.42,.44],u,y+.035*s,v,.12*s,.022*s,14,6,.034*s);b.face(K.metal,[.3,.31,.33],[[u+.11*s,y+.035*s,v],[u+.155*s,y+.05*s,v+.035*s],[u+.14*s,y+.035*s,v],[u+.155*s,y+.03*s,v-.035*s]])},
  汁:()=>bowl([.86,.85,.82],[.16,.06,.02]),味噌:()=>heap([.42,.22,.07],.05,.045),白塊:()=>slab([.88,.87,.83],3,.06,.045,.026),餅:()=>slab([.9,.89,.86],4,.05,.05,.02),黒板:()=>slab([.028,.034,.026],1,.17,.14,.006),
  木片:()=>stick([.6,.38,.2],8,.07,.008),橙:()=>ball([.86,.5,.06],5,.05,.022,.024),緑玉:()=>ball([.3,.5,.08],6,.05,.022,.022),茶:()=>ball([.36,.2,.1],10,.055,.016,.018),透:()=>slab([.72,.76,.72],3,.055,.04,.024),
  魚白:()=>leaf([.86,.8,.76],16,.06,.035,.02),紫:()=>ball([.22,.06,.13],8,.05,.02,.02),黄:()=>slab([.86,.66,.16],2,.07,.05,.022)}[kind]||(()=>ball([.6,.5,.35],8,.05,.02,.02)))()
}

export function sushi(b,g,R,rand){
 const [u,v]=[5.15,29.25],deg=pi/180,arc=(a0,a1,r,n=Math.max(2,Math.ceil(Math.abs(a1-a0)/5)))=>Array.from({length:n+1},(_,i)=>{const t=(a0+(a1-a0)*i/n)*deg;return[u+r*Math.cos(t),v+r*Math.sin(t)]})
 const deck=(k,c,a0,a1,r0,r1,y)=>{const p=arc(a0,a1,r0,48),q=arc(a0,a1,r1,48);for(let i=1;i<p.length;i++)b.face(k,c,[[p[i-1][0],y,p[i-1][1]],[p[i][0],y,p[i][1]],[q[i][0],y,q[i][1]],[q[i-1][0],y,q[i-1][1]]],null,[0,1,0])}
 // 円卓。画面のある南西側の半分は木、裏の北東側は白。向きは公式360度動画92・96・104秒の柱を円筒に開いて測った。
 const M=226
 b.ribbon(K.paint,tone.black,disc(u,v,1.2,36),F,.12,{closed:true});b.ribbon(K.glow,[2,1.95,1.78],disc(u,v,1.22,36),.03,.075,{closed:true})
 b.cap(K.paint,tone.black,disc(u,v,1.385,40),.11);b.ribbon(K.wood,[.6,.43,.27],arc(M-88,M+88,1.39),.11,.72,{smooth:true});b.ribbon(K.ceramic,white,arc(M+88,M+272,1.39),.11,.72,{smooth:true})
 deck(K.wood,wood,M-88,M+88,.6,1.39,.72);deck(K.ceramic,pale,M+88,M+272,.6,1.39,.72)
 b.ribbon(K.wood,[.68,.5,.31],arc(M-84,M+84,1.02),.72,.755,{smooth:true});deck(K.wood,mul(wood,1.04),M-84,M+84,.6,1.02,.755)
 // 中央の柱。正面に縦長の画面、両脇に木札、裏は白い壁。
 b.ribbon(K.wood,wood,arc(M-91,M-41,.675),.72,2.42,{smooth:true});b.ribbon(K.wood,wood,arc(M+41,M+91,.675),.72,2.42,{smooth:true});b.ribbon(K.ceramic,white,arc(M+91,M+269,.675),.72,2.42,{smooth:true})
 for(const a of [M-41,M+41])b.ribbon(K.paint,tone.black,arc(a-1.6,a+1.6,.682),.755,2.1)
 if(R('鮨の画面'))b.wrap(R('鮨の画面'),arc(M-39.5,M+39.5,.66,14),.77,2.1,{glow:.86});else b.ribbon(K.glow,[.8,.95,.78],arc(M-39.5,M+39.5,.66,14),.77,2.1)
 b.ribbon(K.wood,mul(wood,1.05),arc(M-91,M+91,.69),2.1,2.44,{smooth:true});if(R('すきやばし'))b.wrap(R('すきやばし'),arc(M-29.5,M+29.5,.694,8),2.16,2.38,{tint:[.95,.95,.95]})
 // 木札。3段×8列の同じ並びが、画面の左右に一組ずつ掛かる。
 for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<8;i++){
  const a=M+(s<0?-43.7-(7-i)*6.3:43.7+i*6.3),y=2.05-j*.28,name=neta[j][i],k=R('木札'+(name||'空')),e=arc(a-2.55,a+2.55,.698,2);b.ribbon(K.wood,[.86,.7,.48],e,y,y+.25);if(k)b.wrap(k,arc(a-2.5,a+2.5,.701,2),y+.003,y+.247,{tint:[1,1,1]})
 }
 // 木の縦格子を巡らせた二重の輪。柱側は2段。
 const slats=(r,n,y0,y1,w)=>{for(let i=0;i<n;i++){const a=360*i/n,p=arc(a-w,a+w,r+.022,1),q=arc(a-w,a+w,r,1);b.ribbon(K.wood,mix(wood,[.86,.68,.44],(i*7%5)/5),p,y0,y1);for(const j of [0,1])b.face(K.wood,mul(wood,.7),[[p[j][0],y0,p[j][1]],[q[j][0],y0,q[j][1]],[q[j][0],y1,q[j][1]],[p[j][0],y1,p[j][1]]])}}
 const loop=(r,t,y0,y1,c=wood)=>{b.ribbon(K.wood,mul(c,.82),arc(0,360,r,48),y0,y1,{smooth:true});b.ribbon(K.wood,mul(c,.95),arc(0,360,r-t,48),y0,y1,{smooth:true});deck(K.wood,mul(c,1.05),0,360,r-t,r,y0);deck(K.wood,c,0,360,r-t,r,y1)}
 loop(1.2,.07,2.34,2.86);slats(1.2,48,2.38,2.58,2.5);slats(1.2,48,2.62,2.82,2.5);loop(1.72,.07,2.66,3.06);slats(1.72,66,2.7,3.02,1.8)
 b.ribbon(K.wood,mul(wood,.9),arc(0,360,.69,36),2.42,3.02,{smooth:true});slats(.69,34,2.5,2.72,3.4);slats(.69,34,2.76,2.98,3.4);b.cap(K.wood,mul(wood,.8),disc(u,v,1.2,30),2.86)
 b.ribbon(K.glow,[1.7,1.35,.86],arc(0,360,1.08,40),2.835,2.85,{});for(let i=0;i<6;i++){const p=arc(i*60+15,i*60+16,1.68,1)[0];b.rod(K.deck,[.45,.4,.32],[p[0],3.05,p[1]],[p[0],5.6,p[1]],.006,.006,4)}
 b.rod(K.deck,[.45,.4,.32],[u,2.9,v],[u,5.6,v],.02,.02,6)
 // 手元の黒い端末4台
 for(const a of [M-47,M-16,M+16,M+47]){const t=a*deg,c=Math.cos(t),s=Math.sin(t),at=(r,w,y)=>[u+r*c-w*s,y,v+r*s+w*c],q=[at(1.0,-.135,.775),at(1.0,.135,.775),at(.82,.135,.835),at(.82,-.135,.835)]
  b.face(K.gloss,[.02,.02,.023],q);q.forEach((p,i)=>{const e=q[(i+1)%4];b.face(K.paint,tone.black,[[p[0],.756,p[2]],[e[0],.756,e[2]],e,p])})
  if(R('すしの端末')){const z=.0025;b.print(R('すしの端末'),[at(.99,-.12,.781+z),at(.99,.12,.781+z),at(.83,.12,.834+z),at(.83,-.12,.834+z)],{glow:.55})}
 }
 // 円筒の水槽2本。白い蓋、淡い緑の水、中央の透明な管、黒い濾過器、底の砂と石。
 for(const [x,z,w] of [[5.58,30.22,0],[4.8,30.26,1]]){
  b.lathe(K.paint,[.2,.2,.2],x,z,[[.29,.72],[.29,.745],[.01,.745]],28);b.lathe(K.soil,w?[.34,.42,.33]:[.6,.57,.5],x,z,[[.268,.745],[.268,.785],[.12,.8],[.01,.795]],20)
  tube(g,[.5,.66,.58],x,z,.285,.745,1.455,.15,30);tube(g,[.42,.6,.52],x,z,.262,.79,1.44,w?.2:.13,24);b.lathe(K.ceramic,pale,x,z,[[.262,1.45],[.29,1.45],[.29,1.562],[.284,1.568],[.001,1.568]],30)
  tube(g,[.7,.78,.72],x,z,.036,.86,1.45,.22,10);b.rod(K.paint,[.03,.034,.032],[x,.79,z],[x,.87,z],.05,.042,12,true);b.pipe(K.paint,tone.black,[[x+.13,1.45,z+.12],[x+.15,1.28,z+.13],[x+.09,1.2,z+.15],[x+.16,1.1,z+.12]],.007,5);b.block(K.gloss,tone.black,x+.16,z+.12,.4,.06,.05,.95,1.16,{bottom:true})
  for(let i=0;i<6;i++){const a=rand()*6.28,r=.2*Math.sqrt(rand());b.ball(K.soil,[.2,.19,.17],x+r*Math.cos(a),.8,z+r*Math.sin(a),.03+.03*rand(),.022,7,4,.012)}
  for(let i=0;i<5;i++){const a=rand()*6.28,r=.15*rand(),y=.95+.42*rand();b.ball(K.metal,[.3,.27,.22],x+r*Math.cos(a),y,z+r*Math.sin(a),.045,.014,8,4,.01);b.face(K.metal,[.26,.23,.19],[[x+r*Math.cos(a)-.04,y,z+r*Math.sin(a)],[x+r*Math.cos(a)-.065,y+.014,z+r*Math.sin(a)],[x+r*Math.cos(a)-.065,y-.014,z+r*Math.sin(a)]])}
 }
 // 木と白の境目に柱から外へ立つ透明板。説明は来場者側（南西）から読める。
 const at=r=>arc(139,140,r,1)[0],p=at(1.2),q=at(.7);pane(g,[.5,.54,.54],[[p[0],.722,p[1]],[q[0],.722,q[1]],[q[0],2.22,q[1]],[p[0],2.22,p[1]]],.05);for(const [x,z] of [p,at(.705)])b.rod(K.metal,[.16,.18,.18],[x,.722,z],[x,2.22,z],.0045,.0045,4);if(R('鮨の説明'))b.sheet(R('鮨の説明'),at(1.185),at(.785),.96,1.88,{tint:[.25,.25,.25]})
 hang(b,R('札すし'),7.0,27.9,3.5,.35,1.0,.84)
}

export function frozenFoods(b,g,R,rand){
 const H=2.84,A=[[.6,29.7],[1.02,29.72],[1.17,29.8],[1.28,29.95],[1.34,30.13],[1.36,30.35],[1.36,30.58]],B=[[1.36,34.62],[1.4,34.75],[1.5,34.92],[1.67,35.09],[1.9,35.2],[3.94,35.2],[4.15,35.26],[4.33,35.44],[4.42,35.7],[4.37,35.93],[4.2,36.12],[3.9,36.25],[1.85,36.42],[1.45,36.52],[1.1,36.77],[.92,37.1],[.84,37.6],[.8,38.2],[.62,38.3]]
 b.ribbon(K.ceramic,white,fine(A),F,H,{smooth:true});b.face(K.ceramic,white,[[1.36,F,30.58],[1.36,F,34.62],[1.36,.72,34.62],[1.36,.72,30.58]],null,[1,0,0]);b.face(K.ceramic,white,[[1.36,2.1,30.58],[1.36,2.1,34.62],[1.36,H,34.62],[1.36,H,30.58]],null,[1,0,0])
 const N=B.slice(5),south=B.slice(0,5);b.ribbon(K.ceramic,white,fine(south,.05),F,H,{smooth:true});b.ribbon(K.ceramic,white,fine(N),F,H,{smooth:true});b.cap(K.paint,mul(white,.5),frozen,H)
 for(let v=31.15;v<34.7;v+=.58)for(const [y0,y1] of [[F,.72],[2.1,H]])b.face(K.paint,[.36,.36,.355],[[1.3625,y0,v-.0025],[1.3625,y0,v+.0025],[1.3625,y1,v+.0025],[1.3625,y1,v-.0025]])
 joints(b,N.slice(6),.62,F,H,1,.2)
 // 光る窪み。奥行き0.56m、上下の端が明るい。
 const [w,v0,v1]=[.8,30.58,34.62],back=[[w,v0],[w,v1]];wash(b,back,[.72,.8,1.0,1.35,1.75,2.0,2.1],[[1.2,1.22,1.25],[.95,.97,1.0],[.84,.855,.88],[.82,.835,.86],[.87,.885,.91],[1.04,1.06,1.09]])
 b.face(K.glow,[.86,.88,.9],[[w,.72,v0],[w,.72,v1],[1.36,.72,v1],[1.36,.72,v0]]);b.face(K.glow,[.8,.81,.84],[[w,2.1,v0],[w,2.1,v1],[1.36,2.1,v1],[1.36,2.1,v0]]);for(const z of [v0,v1])b.face(K.glow,[.86,.875,.9],[[w,.72,z],[1.36,.72,z],[1.36,2.1,z],[w,2.1,z]]);b.box(K.glow,[1.9,1.92,1.95],[1.22,v0+.12,1.27,v1-.12],2.085,2.098,{bottom:true})
 if(R('進化する冷凍食'))b.sheet(R('進化する冷凍食'),[w+.004,30.92],[w+.004,31.62],1.0,1.84,{glow:.99});b.box(K.gloss,[.03,.03,.033],[w,31.7,w+.012,34.6],1.305,1.475);if(R('冷凍の帯'))b.sheet(R('冷凍の帯'),[w+.0135,31.72],[w+.0135,34.58],1.32,1.46,{glow:.95});if(R('冷凍の帯下'))b.sheet(R('冷凍の帯下'),[w+.004,32.3],[w+.004,34.5],1.08,1.29,{glow:.99})
 // 硝子管に入った粉。12本が2段、管の右に名前の札。
 powders.forEach(([,c],n)=>{const j=n>11?1:0,i=n%12,z=31.93+i*.225,y=1.76-j*.262;b.rod(K.glow,mul(c,.96),[w+.035,y,z],[w+.035,y+.105,z],.0125,.0125,8,true);tube(g,[.8,.82,.82],w+.035,z,.0165,y-.005,y+.17,.14,10);b.rod(K.paint,[.8,.8,.8],[w,y+.13,z],[w+.035,y+.13,z],.006,.006,4);const k=R('粉'+n);if(k)b.sheet(k,[w+.004,z+.022],[w+.004,z+.197],y-.01,y+.16,{glow:.99})})
 // 黒い調理機、試料の札、金具で留めたガラス瓶3本
 b.block(K.gloss,[.022,.022,.024],1.06,32.2,pi/2,.52,.36,.722,1.16);b.block(K.gloss,[.03,.03,.032],1.06,32.2,pi/2,.48,.34,1.175,1.29);b.face(K.metal,[.3,.24,.2],[[1.243,.86,32.0],[1.243,.86,32.4],[1.243,.865,32.4],[1.243,.865,32.0]]);if(R('調理機の札'))b.sheet(R('調理機の札'),[1.243,32.0],[1.243,32.22],1.075,1.125,{tint:[1,1,1],lift:-.002});if(R('食品印刷の札'))b.print(R('食品印刷の札'),[[1.102,.85,32.7],[1.102,.85,32.92],[1.086,.893,32.92],[1.086,.893,32.7]],{tint:[1,1,1]})
 b.face(K.paint,[.9,.9,.89],[[1.1,.72,32.72],[1.1,.72,32.9],[1.02,.93,32.9],[1.02,.93,32.72]]);for(let i=0;i<3;i++){b.block(K.ceramic,[.66,.47,.28],1.2,32.72+i*.085,0,.045,.045,.722,.79);b.rod(K.ceramic,[.4,.22,.12],[1.2,.79,32.72+i*.085],[1.2,.8,32.72+i*.085],.02,.02,8,true)}
 for(const z of [33.3,33.78,34.26]){const c=[1.12,.86,z],d=[.42,.26,.0].map((x,i)=>x*[1,1,1][i]);b.rod(K.metal,[.62,.62,.6],[1.12,.72,z],[1.1,.8,z],.02,.012,8);b.rod(K.ceramic,[.3,.12,.07],[c[0]-.05,c[1]-.03,z],[c[0]+.03,c[1]+.02,z],.05,.05,12,true);const m=[[],[]],n=[[],[]],t=[[],[]];for(let i=0;i<=16;i++){const e=i*pi/8,o=[-.52*Math.cos(e),.85*Math.cos(e),Math.sin(e)];[[-.07,-.043],[.075,.046]].forEach(([x,y],j)=>{m[j].push([c[0]+x+o[0]*.066,c[1]+y+o[1]*.066,z+o[2]*.066]);n[j].push(o);t[j].push([-1,-.14])})}g.mesh(1,[.72,.75,.74],m,n,t);b.pipe(K.metal,[.6,.6,.58],m[1].filter((_,i)=>i%2===0),.004,4)}
 // 商品棚。3列3段の窓と品名。
 const us=[1.9,1.99,2.49,2.65,3.17,3.34,3.86,3.94],ys=[F,.37,.65,.95,1.22,1.54,1.82,H],at=(x,y)=>[x,y,35.2]
 grid(b,K.ceramic,white,at,us,ys,(i,j)=>i%2===1&&j%2===1)
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){
  const x0=us[1+c*2],x1=us[2+c*2],y0=ys[5-r*2],y1=ys[6-r*2],z=35.36,l=[1.02,.99,.86],n=r*3+c
  b.face(K.glow,mul(l,1.05),[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]);b.face(K.glow,mul(l,.8),[[x0,y0,35.2],[x1,y0,35.2],[x1,y0,z],[x0,y0,z]]);b.face(K.glow,mul(l,1.4),[[x0,y1,35.2],[x1,y1,35.2],[x1,y1,z],[x0,y1,z]]);for(const x of [x0,x1])b.face(K.glow,mul(l,.9),[[x,y0,35.2],[x,y0,z],[x,y1,z],[x,y1,35.2]])
  // 同じ商品が2袋。袋の上下が絞れた厚みのある形。
  for(let i=0;i<2;i++){const m=x0+.135+i*.235,k=R('冷凍袋'+n),t=.03,s=[[-.108,.012],[.108,.012],[.108,.232],[-.108,.232]];if(k){const q=(a,e,o)=>[m+a,y0+e,35.275+o-e*.0];const [X0,Y0,X1,Y1]=k,f=.5;b.print([X0,Y0,X1,Y0+(Y1-Y0)*f],[q(-.108,.01,0),q(.108,.01,0),q(.112,.12,-t),q(-.112,.12,-t)],{glow:.9});b.print([X0,Y0+(Y1-Y0)*f,X1,Y1],[q(-.112,.12,-t),q(.112,.12,-t),q(.104,.235,0),q(-.104,.235,0)],{glow:.9})}}
  if(R('冷凍題'+n))b.sheet(R('冷凍題'+n),[x0-.05,35.196],[x0+.55,35.196],y1+.02,y1+.21)
  for(const y of [y1+.015,y1+.225])b.face(K.paint,[.36,.36,.355],[[x0-.09,y,35.1975],[x1+.09,y,35.1975],[x1+.09,y+.004,35.1975],[x0-.09,y+.004,35.1975]])
 }
 for(const x of [1.9,2.57,3.255,3.94])b.face(K.paint,[.36,.36,.355],[[x-.0025,F,35.1975],[x+.0025,F,35.1975],[x+.0025,x===1.9||x===3.94?H:2.06,35.1975],[x-.0025,x===1.9||x===3.94?H:2.06,35.1975]])
 if(R('冷凍の題字'))b.sheet(R('冷凍の題字'),[2.5,35.196],[3.32,35.196],2.13,2.42,{tint:[.95,.95,.95]})
 // 島型の冷凍陳列台。南北の側板、低い放熱口、光る庫内、五つの米。
 const [u0,z0,u1,z1]=[2.86,32.3,4.74,34.1],m=(u0+u1)/2
 b.box(K.ceramic,[.76,.77,.77],[u0+.2,z0+.12,u1-.2,z1-.12],.06,.3);b.box(K.glow,[1.8,1.85,1.75],[u0+.3,z0+.1,u1-.3,z1-.1],.03,.055)
 for(const s of [-1,1]){const x=m+s*.74;for(let j=0;j<6;j++)b.face(K.paint,[.18,.18,.18],[[x+s*.002,.1+j*.028,z0+.35],[x+s*.002,.1+j*.028,z1-.35],[x+s*.002,.11+j*.028,z1-.35],[x+s*.002,.11+j*.028,z0+.35]])
  const e=m+s*.94;b.face(K.ceramic,pale,[[m+s*.76,.3,z0],[m+s*.76,.3,z1],[e,.38,z1],[e,.38,z0]]);b.face(K.ceramic,pale,[[e,.38,z0],[e,.38,z1],[e-s*.03,.64,z1],[e-s*.03,.64,z0]]);b.face(K.gloss,[.03,.03,.034],[[e+s*.012,.44,z0+.32],[e+s*.012,.44,z1-.32],[e-s*.012,.59,z1-.32],[e-s*.012,.59,z0+.32]])
  if(R('冷凍台の札')){const a=s>0?z1-.4:z0+.4,o=s>0?z0+.4:z1-.4;b.print(R('冷凍台の札'),s>0?[[e+s*.016,.455,z0+.34],[e+s*.016,.455,z1-.34],[e-s*.007,.58,z1-.34],[e-s*.007,.58,z0+.34]]:[[e+s*.016,.455,z1-.34],[e+s*.016,.455,z0+.34],[e-s*.007,.58,z0+.34],[e-s*.007,.58,z1-.34]],{glow:.85})}
  b.rod(K.metal,[.7,.71,.7],[e-s*.03,.645,z0],[e-s*.03,.645,z1],.014,.014,6);pane(g,[.6,.7,.66],[[e-s*.03,.65,z0+.05],[e-s*.03,.65,z1-.05],[e-s*.1,.84,z1-.05],[e-s*.1,.84,z0+.05]],.09);pane(g,[.6,.7,.66],[[e-s*.1,.84,z0+.05],[e-s*.1,.84,z1-.05],[m,.9,z1-.05],[m,.9,z0+.05]],.09)
  b.rod(K.metal,[.7,.71,.7],[e-s*.1,.842,z0+.04],[e-s*.1,.842,z1-.04],.011,.011,6);for(const t of [.3,.7])b.pipe(K.metal,[.6,.6,.6],[[e-s*.14,.86,z0+t*1.8-.1],[e-s*.17,.89,z0+t*1.8-.09],[e-s*.17,.89,z0+t*1.8+.09],[e-s*.14,.86,z0+t*1.8+.1]],.008,5)}
 b.rod(K.metal,[.7,.71,.7],[m,.9,z0+.04],[m,.9,z1-.04],.014,.014,6)
 for(const [z,s] of [[z0,-1],[z1,1]]){const q=[[u0+.18,.24],[u1-.18,.24],[u1,.34],[u1,.66],[u1-.03,.78],[u1-.12,.88],[u1-.28,.92],[u0+.28,.92],[u0+.12,.88],[u0+.03,.78],[u0,.66],[u0,.34]];for(const o of [0,.05])b.face(K.ceramic,pale,q.map(([x,y])=>[x,y,z-s*o]),null,[0,0,s]);q.forEach((p,i)=>{const e=q[(i+1)%q.length];b.face(K.metal,[.7,.7,.69],[[p[0],p[1],z],[e[0],e[1],z],[e[0],e[1],z-s*.05],[p[0],p[1],z-s*.05]])});if(R('黒い銘'))b.sheet(R('黒い銘'),s<0?[m-.14,z-.003]:[m+.14,z+.003],s<0?[m+.14,z-.003]:[m-.14,z+.003],.68,.79)}
 b.face(K.glow,[.84,.92,.87],[[u0+.12,.56,z0+.05],[u1-.12,.56,z0+.05],[u1-.12,.56,z1-.05],[u0+.12,.56,z1-.05]]);for(const s of [-1,1])b.face(K.glow,[.9,.98,.93],[[m+s*.82,.56,z0+.05],[m+s*.82,.56,z1-.05],[m+s*.9,.64,z1-.05],[m+s*.9,.64,z0+.05]])
 // 米の色は会期の写真2台分を、白い台を基準に平均した値。正面側の1枚目は米でなく説明の札（本文は未確認で空ける）、5枚目は写真が1台だけなので元の色のまま。
 const rice=[[.46,.41,.37],[.35,.28,.20],[.39,.37,.20],[.50,.46,.17],[.45,.27,.23]],front=[null,[[.52,.50,.48],[.41,.39,.32],[.48,.34,.22],[.47,.35,.15],[.24,.22,.14],[.30,.23,.31]],[[.54,.51,.44]],[[.37,.32,.28]],[[1.14,.54,.495]]]
 for(const s of [-1,1])for(let i=0;i<5;i++){const z=s<0?z1-.28-i*.31:z0+.28+i*.31,x=m+s*.62;b.block(K.ceramic,[.9,.91,.9],x,z,0,.24,.24,.562,.585);const bed=s>0?front[i]:[rice[i]];if(bed)bed.forEach((c,j)=>b.block(K.soil,c,x+s*.2*((j+.5)/bed.length-.5),z,0,.2/bed.length,.2,.585,.6));else b.block(K.ceramic,[.86,.88,.88],x,z,0,.2,.2,.585,.592);const tag=R((s>0?'米札表':'米札')+i);if(tag){const a=x-s*.17,e=x-s*.42;b.print(tag,s<0?[[a,.575,z+.11],[a,.575,z-.11],[e,.63,z-.11],[e,.63,z+.11]]:[[a,.575,z-.11],[a,.575,z+.11],[e,.63,z+.11],[e,.63,z-.11]],{glow:.95})}}
 if(R('米の看板'))for(const s of [1])b.print(R('米の看板'),s<0?[[m-.004,.66,z1-.35],[m-.004,.66,z0+.35],[m-.004,.86,z0+.35],[m-.004,.86,z1-.35]]:[[m+.004,.66,z0+.35],[m+.004,.66,z1-.35],[m+.004,.86,z1-.35],[m+.004,.86,z0+.35]],{glow:.85})
 hang(b,R('札れいとう'),4.7,35.0,3.5,.3,.95,.84)
}

export function kitchenSet(b,g,R,rand){
 const C=[[9.4,31.6],[8.95,31.62],[8.79,31.78],[8.72,32.02],[8.66,32.8],[8.62,33.6],[8.56,34.9],[8.47,35.32],[8.3,35.72],[7.98,36.09],[7.55,36.5],[7.2,36.83],[6.98,37.05],[6.85,37.31],[6.8,37.6],[6.85,37.9],[6.98,38.18],[7.2,38.34],[7.5,38.4]],W=[[10.06,31.52],[9.62,31.54],[9.46,31.66],[9.38,31.88],[9.32,32.8],[9.28,33.6],[9.23,34.9],[9.13,35.48],[8.88,36.06],[8.47,36.58],[8,37.03],[7.68,37.4],[7.5,37.8],[7.46,38.1],[7.55,38.34],[7.8,38.44],[10.06,38.44]],H=2.78
 // 壁：天板から黒い帯まで、帯、上の白い幕板
 const w=fine(W,.08);b.ribbon(K.ceramic,white,w,F,1.9,{smooth:true});b.ribbon(K.gloss,[.025,.024,.027],offset(w,-.004,false),1.9,2.02,{smooth:true});b.ribbon(K.ceramic,white,w,2.02,H,{smooth:true});b.cap(K.paint,mul(white,.45),W,H)
 joints(b,W.slice(3,14),.66,.78,1.9,-1,.02);joints(b,W.slice(3,14),.66,2.02,H,-1,.02)
 // 台：裾の光、曲がる前板、木の細い縁、天板
 const c=fine(C,.08);b.ribbon(K.paint,tone.black,offset(c,.12,false),F,.1);b.ribbon(K.glow,[1.75,1.78,1.8],offset(c,.1,false),.03,.075);b.ribbon(K.ceramic,[.76,.75,.735],c,.1,.7,{smooth:true});b.ribbon(K.wood,[.78,.6,.4],offset(c,.012,false),.7,.725,{smooth:true});b.ribbon(K.ceramic,pale,offset(c,-.012,false),.725,.78,{smooth:true});b.cap(K.ceramic,[.83,.82,.8],[...offset(C,-.012,false),[7.8,38.42],...W.slice(1,15).reverse()],.78)
 joints(b,C.slice(3,16),.72,.1,.7,-1,.4)
 const l=len(W)
 // 画面。大きい3面は平らな壁、小さい1面は曲がった壁の弦に取り付く。
 const flat=(k,p,q,y0,y1,glow)=>{const d=[q[0]-p[0],q[1]-p[1]],m=Math.hypot(...d),n=[-d[1]/m,d[0]/m],o=t=>[[p[0]+n[0]*t,p[1]+n[1]*t],[q[0]+n[0]*t,q[1]+n[1]*t]];let [a,e]=o(-.03);b.ribbon(K.gloss,[.02,.02,.022],[p,a,e,q],y0,y1);[a,e]=o(-.034);const f=[d[0]/m*.02,d[1]/m*.02];if(R(k))b.sheet(R(k),[a[0]+f[0],a[1]+f[1]],[e[0]-f[0],e[1]-f[1]],y0+.02,y1-.02,{glow})}
 flat('調理の大画面',[9.22,35.1],[9.3,33.14],.785,1.89,.98);flat('調理の小画面',[7.9,37.12],[8.6,36.4],1.06,1.66,.96)
 if(R('キッチンの説明'))b.wrap(R('キッチンの説明'),part(W.slice(3,6).reverse().map(q=>[q[0]-.004,q[1]]),.52,1.72),.98,1.84)
 // 黒い帯の橙色の文字と矢印
 const band=(k,s0,s1)=>{if(R(k))b.wrap(R(k),part([...offset(w,-.008,false)].reverse(),s0,s1),1.915,2.005,{glow:1.35})},total=len(offset(w,-.008,false)).at(-1),pos=(u,v)=>{const p=[...offset(w,-.008,false)].reverse(),a=len(p);let best=9,o=0;p.forEach((q,i)=>{const d=Math.hypot(q[0]-u,q[1]-v);if(d<best){best=d;o=a[i]}});for(let s=0;s<total;s+=.02){const q=along(p,s).p,d=Math.hypot(q[0]-u,q[1]-v);if(d<best){best=d;o=s}}return o}
 let s=pos(8.1,36.95);band('COOKING PLAY',s-.02,s+.5);s=pos(9.05,35.72);band('調理の矢印',s,s+.72);s=pos(9.24,34.46);band('調理の矢印',s,s+.72);s=pos(9.33,32.75);band('COOKING REC',s,s+.62)
 // 換気の覆い。角の丸い白い箱で、下面が光る。
 const hood=(p,y0,y1)=>{const q=curve(p,4);b.ribbon(K.ceramic,pale,q,y0,y1,{closed:true,smooth:true});b.cap(K.ceramic,mul(white,.6),q,y1);b.cap(K.ceramic,[.6,.6,.59],q,y0);b.cap(K.glow,[1.7,1.72,1.72],offset(q,-.12),y0-.003)}
 hood([[9.36,33.14],[9.0,33.15],[8.8,33.1],[8.73,32.92],[8.72,32.4],[8.75,31.94],[8.84,31.77],[9.05,31.72],[9.4,31.74]],2.0,2.8);hood([[8.42,36.62],[8.16,36.28],[7.98,36.2],[7.8,36.28],[7.4,36.68],[7.13,36.96],[7.08,37.14],[7.16,37.3],[7.58,37.5]],2.02,2.8)
 // 調理台の黒い機器
 const stove=(u,v,a,n)=>{for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.52,x=u+o*Math.cos(a),z=v+o*Math.sin(a),f=[-Math.sin(a),Math.cos(a)];b.block(K.gloss,[.018,.018,.02],x,z,a,.5,.46,.775,.81);b.block(K.metal,[.5,.5,.5],x,z,a,.32,.3,.81,.822);b.block(K.gloss,[.03,.03,.033],x+f[0]*.27,z+f[1]*.27,a,.5,.1,.64,.79,{bottom:true});for(const t of [-.23,.23])b.block(K.gloss,[.02,.02,.022],x+t*Math.cos(a),z+t*Math.sin(a),a,.03,.52,.79,.86)}}
 stove(8.93,32.76,pi/2,1);stove(7.48,36.98,-pi/4,2)
 // 引き出しと操作盤、水栓、撮影の腕
 const face=[8.575,34.72],e=[8.625,33.14];const on=(t0,t1,y0,y1,k,col,o=.006)=>{const p=t=>[face[0]+(e[0]-face[0])*t-o,face[1]+(e[1]-face[1])*t],[a,d]=[p(t0),p(t1)];b.face(k,col,[[a[0],y0,a[1]],[d[0],y0,d[1]],[d[0],y1,d[1]],[a[0],y1,a[1]]],null,[-1,0,0])}
 on(0,1,.27,.69,K.metal,[.45,.45,.44]);on(.02,.17,.3,.67,K.metal,[.62,.62,.6],.01);on(.035,.15,.55,.64,K.gloss,[.03,.04,.05],.014);for(let j=0;j<2;j++)for(let i=0;i<2;i++)on(.19+i*.405,.585+i*.405,.3+j*.19,.475+j*.19,K.metal,[.7,.7,.68],.012),on(.2+i*.405,.575+i*.405,.445+j*.19,.46+j*.19,K.metal,[.3,.3,.3],.014)
 b.pipe(K.ceramic,pale,[[8.98,.78,35.4],[8.98,1.03,35.4],[8.95,1.1,35.39],[8.88,1.12,35.36],[8.8,1.09,35.33],[8.79,1.05,35.33]],.014,8);b.lathe(K.ceramic,pale,8.98,35.4,[[.03,.78],[.026,.8],[.001,.8]],12);b.box(K.metal,[.4,.4,.4],[8.66,35.15,8.88,35.52],.779,.782)
 b.pipe(K.ceramic,pale,[[9.0,.78,31.95],[9.0,1.0,31.95],[8.98,1.12,32.3],[8.95,.97,32.52]],.013,7);b.rod(K.ceramic,[.75,.7,.6],[8.95,.99,32.5],[8.95,.93,32.56],.035,.035,10,true);b.rod(K.ceramic,pale,[8.95,1.98,33.02],[8.95,1.78,33.02],.006,.006,5);b.rod(K.ceramic,pale,[8.95,1.78,33.02],[8.93,1.69,32.98],.028,.034,10,true)
 hang(b,R('札クッキング'),6.7,34.4,3.55,-.35,1.0,.84)
}

export const strips=[[.27,.03,.2],[.6,.055,.07],[.72,.62,.08],[.62,.04,.2],[.13,.18,.36],[.12,.42,.72],[.86,.56,.12],[.88,.36,.08],[.05,.33,.24],[.2,.05,.25]]
export function sweets(b,g,R,rand){
 // 題字は冷凍食の壁の丸い東端にある。壁の前へ薄い白板が別に立ち、絵の円板を4段に並べる。
 if(R('お菓子の題字'))b.wrap(R('お菓子の題字'),[[4.426,35.72],[4.4,35.87],[4.32,36.02],[4.17,36.15],[3.9,36.256],[3.55,36.286]],1.02,1.98)
 const p=[[3.36,36.38],[2.6,36.44],[1.92,36.51],[1.55,36.61],[1.25,36.81],[1.06,37.12],[.96,37.55],[.92,38.2],[.9,39.2],[.88,40.2]],q=fine(p,.09),H=2.32,f=offset(q,-.05,false)
 b.ribbon(K.ceramic,[.83,.825,.81],q,.13,H,{smooth:true});for(const [i,j] of [[0,0],[q.length-1,f.length-1]])b.face(K.ceramic,mul(white,.8),[[q[i][0],.13,q[i][1]],[f[j][0],.13,f[j][1]],[f[j][0],H,f[j][1]],[q[i][0],H,q[i][1]]]);for(let i=1;i<q.length;i++)for(const y of [.13,H])b.face(K.ceramic,white,[[q[i-1][0],y,q[i-1][1]],[q[i][0],y,q[i][1]],[f[i][0],y,f[i][1]],[f[i-1][0],y,f[i-1][1]]])
 b.ribbon(K.paint,mul(white,.75),offset(q,-.08,false),F,.13,{smooth:true});b.ribbon(K.ceramic,white,[[.8,38.2],[.78,40.2],[.62,40.25]],F,2.3)
 const e=offset(q,.006,false),total=len(e).at(-1),colors=[[.42,.035,.12],[.5,.075,.08],[.62,.16,.05],[.78,.46,.07],[.62,.6,.07],[.07,.38,.24],[.09,.27,.42],[.06,.09,.27],[.17,.045,.24],[.36,.035,.17],[.52,.06,.09],[.72,.3,.05]]
 for(let i=0;i<12;i++)for(let j=0;j<4;j++){
  const {p:o,d}=along(e,.3+i*(total-.6)/11),r=.118,y=2.0-j*.42,n=[d[1],-d[0]],at=([x,z],t)=>[o[0]+d[0]*x+n[0]*t,y+z,o[1]+d[1]*x+n[1]*t],c=disc(0,0,r,24)
  if(j===0){b.face(K.paint,mul(colors[i],1.25),c.map(x=>at(x,.004)));if(R('白い銘')){const k=R('白い銘');b.print(k,[at([-.09,-.03],.007),at([.09,-.03],.007),at([.09,.03],.007),at([-.09,.03],.007)],{tint:[1,1,1]})}}
  else{const k=j===1?R('お菓子の説明'):R('お菓子の絵'+((i*2+j-2)%12)),h=c.map(x=>at(x,.004));if(j===1)b.face(K.paint,[.93,.925,.9],c.map(x=>at(x,.002)));if(k)b.face(0,[.95,.95,.95],h,c.map(([x,z])=>[k[0]+(k[2]-k[0])*(.5+x/r*.49),k[1]+(k[3]-k[1])*(.5+z/r*.49)]));else b.face(K.paint,[.8,.79,.76],h)}
  for(let k=0;k<24;k++){const a=c[k],m=c[(k+1)%24];b.face(K.paint,[.62,.61,.59],[at(a,.006),at(m,.006),at([m[0]*1.05,m[1]*1.05],.001),at([a[0]*1.05,a[1]*1.05],.001)])}
 }
 // 吊り輪。天井の3点から白い管の輪を下げ、鉤に透明包装の帯を掛ける。
 const [u,v,r]=later.ring,T=2.62,arc=Array.from({length:33},(_,i)=>{const a=i*pi/16;return[u+.8*Math.cos(a),T+.12*Math.sin(a*2+.6),v+.8*Math.sin(a)]})
 b.pipe(K.ceramic,pale,arc,.021,8);for(const i of [2,13,24])b.rod(K.metal,[.6,.6,.6],arc[i],[u+.2*Math.cos(i),5.4,v+.2*Math.sin(i)],.004,.004,3)
 const outer=disc(u,v,r,40),inner=disc(u+.12,v+.1,r*.66,40);b.ribbon(K.ceramic,pale,outer,F,.052,{closed:true,smooth:true});b.ribbon(K.ceramic,pale,inner,F,.052,{closed:true,smooth:true});ring(b,K.ceramic,[.82,.815,.8],outer,inner,.052)
 // 帯は12本。濃い色の細い帯に、白地の円板が4枚ずつ付く。
 for(let i=0;i<12;i++){
  const a=i*2*pi/12+.25,o=[u+.82*Math.cos(a),v+.82*Math.sin(a)],d=[-Math.sin(a),Math.cos(a)],w=.139,y0=.3,y1=2.42,hue=strips[i%10],sign=hue.map(x=>Math.min(1,x*1.2+.02))
  b.pipe(K.ceramic,pale,[[o[0]-.02*Math.cos(a),T,o[1]-.02*Math.sin(a)],[o[0],T-.08,o[1]],[o[0]+.03*Math.cos(a),T-.14,o[1]+.03*Math.sin(a)],[o[0]+.05*Math.cos(a),T-.1,o[1]+.05*Math.sin(a)]],.012,6)
  for(const s of [1,-1]){
   const at=(x,y,t=0)=>[o[0]+d[0]*x*s+(.006+t)*s*Math.cos(a),y,o[1]+d[1]*x*s+(.006+t)*s*Math.sin(a)]
   b.face(K.paint,mul(hue,1.15),[at(-.1,y0+.05),at(.1,y0+.05),at(.1,y1-.03),at(-.1,y1-.03)])
   for(let j=0;j<4;j++){
    const m=y1-.278-j*.517,o=disc(0,0,w,20),k=R(j===0?'白い銘':j===1?'菓子題'+(i<10?i:i-7):'お菓子の絵'+(j===2&&i===0?12:j===2&&i===9?13:(i*2+j)%12))
    b.face(K.paint,[.93,.925,.9],o.map(([x,y])=>at(x,m+y,.002)))
    if(k&&j===0)b.print(k,[[-.12,-.04],[.12,-.04],[.12,.04],[-.12,.04]].map(([x,y])=>at(x,m+y,.004)),{tint:sign})
    else if(k)b.face(0,j===1?sign:[.97,.97,.97],o.map(([x,y])=>at(x*.97,m+y*.97,.004)),o.map(([x,y])=>[k[0]+(k[2]-k[0])*(.5+x/w*.49),k[1]+(k[3]-k[1])*(.5+y/w*.49)]))
    pane(g,mix(hue,[.7,.7,.7],.5),[at(-w-.02,m-.2),at(w+.02,m-.2),at(w+.02,m+.2),at(-w-.02,m+.2)],.09)
   }
  }
 }
 // お米のキャラメルの台と、壁の掲示
 const [cu,cv]=later.caramel;b.block(K.ceramic,pale,cu,cv,0,.54,.54,F,.86);b.block(K.wood,[.74,.52,.3],cu+.03,cv+.1,.2,.085,.085,.862,.93);for(let k=0;k<22;k++){const t=rand()*2*pi,o=.05*Math.sqrt(rand());b.block(K.ceramic,mul([.86,.6,.2],.8+.35*rand()),cu-.02+o*Math.cos(t),cv-.08+o*Math.sin(t),t,.016,.012,.862+.006*(k%3),.874+.006*(k%3))}b.cap(K.paint,tone.black,disc(cu+.13,cv-.02,.05,18),.864);const x=.27;for(const [p0,p1] of [[[-x,-x],[x,-x]],[[x,-x],[x,x]],[[x,x],[-x,x]],[[-x,x],[-x,-x]]])pane(g,[.7,.74,.74],[[cu+p0[0],.862,cv+p0[1]],[cu+p1[0],.862,cv+p1[1]],[cu+p1[0],1.12,cv+p1[1]],[cu+p0[0],1.12,cv+p0[1]]],.08);pane(g,[.7,.74,.74],[[cu-x,1.12,cv-x],[cu+x,1.12,cv-x],[cu+x,1.12,cv+x],[cu-x,1.12,cv+x]],.08)
 if(R('キャラメルの印'))b.sheet(R('キャラメルの印'),[cu+.273,cv-.16],[cu+.273,cv+.16],.34,.68);if(R('キャラメルの掲示'))b.sheet(R('キャラメルの掲示'),[.668,40.62],[.668,41.12],1.32,1.98,{lift:-.004})
 hang(b,R('札おかし'),2.9,36.9,3.5,.95,.95,.8)
}

// 光る陳列壁。front は見る人側の輪郭（右手が前）、裏板・天井・硝子台・品書き・見本を同じ曲線に沿わせる。
function earthCase(b,g,R,rand,{front,wall,items,first,dark}){
 const c=fine(front,.12),depth=.55,face=offset(c,-.27,false),back=offset(c,-depth,false),total=len(c).at(-1),H=3.12,top=2.49
 // 壁の外形：両端は床から天端まで、間は幕板だけ
 b.ribbon(K.ceramic,white,fine(wall[0],.06),F,H,{smooth:true});b.ribbon(K.ceramic,white,fine(wall[1],.06),F,H,{smooth:true});b.ribbon(K.ceramic,white,face,top,H,{smooth:true})
 for(let i=1;i<c.length;i++){b.face(K.glow,[.92,.93,.94],[[face[i-1][0],top,face[i-1][1]],[face[i][0],top,face[i][1]],[back[i][0],top,back[i][1]],[back[i-1][0],top,back[i-1][1]]])}
 for(const i of [0,c.length-1])b.face(K.glow,[.8,.81,.82],[[face[i][0],.5,face[i][1]],[back[i][0],.5,back[i][1]],[back[i][0],top,back[i][1]],[face[i][0],top,face[i][1]]])
 // 天端の光が裏板を上から洗う
 const glow=[[.6,.86,.7],[.86,1.12,.72],[1.12,1.5,.78],[1.5,1.95,.86],[1.95,2.2,.97],[2.2,2.38,1.12],[2.38,top,1.35]];for(const [a,e,k] of glow)b.ribbon(K.glow,[k,k*1.01,k*1.03],back,a,e)
 // 硝子の陳列台
 const sill=offset(c,.012,false),mid=offset(c,-.4,false);b.ribbon(K.paint,tone.black,offset(c,-.16,false),F,.03);b.ribbon(K.glow,[1.15,1.17,1.08],offset(c,-.14,false),.03,.28);b.ribbon(K.ceramic,[.8,.8,.79],c,.28,.52,{smooth:true})
 for(let i=1;i<c.length;i++){const q=(p,o,y0,y1)=>[[p[i-1][0],y0,p[i-1][1]],[p[i][0],y0,p[i][1]],[o[i][0],y1,o[i][1]],[o[i-1][0],y1,o[i-1][1]]];b.face(K.paint,[.3,.3,.3],q(c,offset(c,-.16,false),.28,.28));b.face(K.ceramic,[.72,.72,.72],q(c,offset(c,-.03,false),.52,.535),null,[0,1,0]);b.face(K.glow,[.87,.895,.9],q(offset(c,-.03,false),mid,.55,.6));b.face(K.glow,[1.0,1.04,1.03],q(mid,mid,.6,.86));b.face(K.glow,[.9,.92,.93],q(mid,back,.86,.9))
  pane(g,[.62,.7,.69],q(sill,sill,.535,.74),.07);pane(g,[.62,.7,.69],q(sill,mid,.74,.875),.075)}
 b.ribbon(K.metal,[.75,.78,.78],sill,.735,.743);b.ribbon(K.metal,[.75,.78,.78],mid,.872,.882)
 for(const i of [0,c.length-1])pane(g,[.62,.7,.69],[[sill[i][0],.53,sill[i][1]],[mid[i][0],.56,mid[i][1]],[mid[i][0],.875,mid[i][1]],[sill[i][0],.74,sill[i][1]]],.09)
 const e=offset(back,.006,false),l=len(e),L=l.at(-1),on=s=>along(e,Math.max(.02,Math.min(L-.02,s)))
 if(dark){const a=on(dark[0]).p,z=on(dark[1]).p;if(R('食の凡例'))b.sheet(R('食の凡例'),a,z,.92,top,{glow:.96});const m=along(offset(c,-.09,false),dark[0]-.05).p,n=along(offset(c,-.09,false),dark[1]+.05).p,o=along(offset(c,-.32,false),dark[0]-.05).p,h=along(offset(c,-.32,false),dark[1]+.05).p;b.face(K.paint,[.16,.16,.165],[[m[0],.566,m[1]],[n[0],.566,n[1]],[h[0],.6,h[1]],[o[0],.6,o[1]]])}
 // 文字は白い光る壁に直接。見本は白い半円の棚、料理は硝子台の中。品数が弧の長さに収まる間隔にする。
 const step=(L-first-.62)/(items.length-1),wide=Math.min(.56,step*.97)
 items.forEach((name,i)=>{
  const s=first+i*step,a=on(s-.02).p,z=on(s-.02+wide).p,k=R('食'+name);if(k)b.sheet(k,a,z,2.24-wide*2,2.24,{glow:.96})
  const {p,d}=on(s-.02+wide*.6),n=[d[1],-d[0]],q=[p[0]+n[0]*.012,p[1]+n[1]*.012],h=1.17,half=Array.from({length:13},(_,j)=>{const t=j*pi/12;return[q[0]+d[0]*.135*Math.cos(t)+n[0]*.125*Math.sin(t),q[1]+d[1]*.135*Math.cos(t)+n[1]*.125*Math.sin(t)]})
  b.cap(K.ceramic,[.96,.96,.95],half,h);b.cap(K.ceramic,[.6,.6,.6],half,h-.01);b.ribbon(K.ceramic,[.9,.9,.89],half,h-.01,h)
  specimen(b,g,name,[p[0]+n[0]*.066,p[1]+n[1]*.066],h+.001,d,n,rand)
  const x=[p[0]+n[0]*.3,p[1]+n[1]*.3];serve(b,g,name,x,.578,d,n,rand)
  if(R('食札'+i%4)){const y=[p[0]+n[0]*.4,p[1]+n[1]*.4],o=[p[0]+n[0]*.32,p[1]+n[1]*.32];b.print(R('食札'+i%4),[[y[0]+d[0]*.14,.572,y[1]+d[1]*.14],[y[0]+d[0]*.36,.572,y[1]+d[1]*.36],[o[0]+d[0]*.36,.588,o[1]+d[1]*.36],[o[0]+d[0]*.14,.588,o[1]+d[1]*.14]],{glow:.98})}
 })
}
export function earthFoods(b,g,R,rand){
 // 西側。南端の丸い壁→陳列→北端の丸い壁。
 earthCase(b,g,R,rand,{front:[[1.3,42.02],[1.36,42.5],[1.42,43],[1.38,44],[1.36,44.8],[1.36,46.4],[1.4,46.95],[1.55,47.5],[1.76,47.95],[2.08,48.32],[2.45,48.6]],wall:[[[.62,41.45],[.92,41.47],[1.12,41.6],[1.24,41.82],[1.3,42.02]],[[2.28,48.81],[2.62,48.8],[2.84,48.92],[2.94,49.1],[2.9,49.32],[2.74,49.46],[2.5,49.5],[.62,49.5]]],items:westNames,first:1.5,dark:[.7,1.32]})
 b.cap(K.paint,mul(white,.45),[[.62,41.45],[.92,41.47],[1.12,41.6],[1.24,41.82],[1.3,42.02],[1.1,42.5],[1.1,44.8],[1.1,46.4],[1.28,47.6],[1.9,48.55],[2.62,48.82],[2.94,49.1],[2.74,49.46],[.62,49.5]],3.12)
 // 東側。先端の丸い柱に題字があり、南面は白い壁のまま東壁へ続く。
 earthCase(b,g,R,rand,{front:[[7.94,47.62],[7.93,46.9],[7.92,46.2],[7.96,44.6],[7.98,43.2],[7.93,42.3],[7.8,41.62],[7.55,41.08],[7.27,40.78],[6.92,40.56],[6.5,40.42],[6.02,40.3]],wall:[[[10.06,48.38],[8.65,48.35],[8.38,48.22],[8.23,48],[8.2,47.6]],[[6.09,40.03],[5.72,39.98],[5.5,39.9],[5.41,39.76],[5.46,39.56],[5.66,39.4],[6.1,39.3],[7.2,39.22],[10.06,39.3]]],items:eastNames,first:.36})
 b.cap(K.paint,mul(white,.45),[[10.06,39.3],[7.2,39.22],[5.85,39.34],[5.43,39.6],[5.5,39.9],[6.1,40.03],[7.05,40.4],[7.65,41.1],[7.72,43.2],[7.66,46.2],[7.7,47.6],[8.23,48],[8.65,48.35],[10.06,48.38]].map(([u,v])=>[u===7.72||u===7.66||u===7.7?u+.52:u,v]),3.12)
 if(R('EARTH FOODSの題字'))b.wrap(R('EARTH FOODSの題字'),[[5.72,39.985],[5.6,39.95],[5.492,39.9],[5.41,39.8],[5.402,39.7],[5.452,39.555],[5.56,39.45],[5.66,39.392]],.92,2.06)
 // 中央の台。灰色の縁の内側が白く光り、皿が並ぶ。
 const p=capsule(later.table,14),rim=offset(p,-.1),pit=offset(p,-.12);b.ribbon(K.paint,tone.black,offset(p,-.3),F,.1,{closed:true});b.ribbon(K.glow,[1.9,1.93,1.88],offset(p,-.27),.03,.09,{closed:true});ring(b,K.paint,[.3,.3,.3],p,offset(p,-.3),.12);b.ribbon(K.ceramic,[.8,.79,.77],p,.12,.72,{closed:true,smooth:true});ring(b,K.ceramic,[.85,.84,.82],p,rim,.72);b.ribbon(K.glow,[1.16,1.2,1.27],pit,.58,.72,{closed:true});b.cap(K.glow,[.95,.965,.985],pit,.58)
 pane(g,[.6,.66,.68],rim.map(q=>[q[0],.715,q[1]]),.05);for(const v of [44.1,45.3,46.1])b.face(K.metal,[.4,.42,.42],[[3.8,.716,v],[5.2,.716,v],[5.2,.716,v+.006],[3.8,.716,v+.006]])
 const kinds=['青菜','豆','橙','餅','白塊','赤実','穀','黒粉','青菜','大根','緑玉','茶','昆布','魚','木片','海藻','汁','豆','青菜','茸','黒板','昆布','紫','海藻','白塊','黄','粉','緑玉'];let i=0
 for(let r=0;r<10;r++)for(let c=0;c<3;c++){const v=43.32+r*.375,o=(c-1)*.42+(r%2?.1:-.08);if(Math.hypot(Math.max(0,Math.abs(v-45)-1.19),o)>.62||i>=kinds.length)continue;const s=.95+.35*((r*5+c*3)%4)/3;plate(b,4.5+o,.585,v,.143*s);food(b,kinds[i++],4.5+o,.6,v,rand,1.12*s)}
 hang(b,R('札アース'),4.5,46.9,3.75,0,.95,.95)
}

export const kegs=[['Glico','SEVEN','NICHIREI','FOODLIFE'],['Glico','SEVEN','NICHIREI','FOODLIFE'],['KANTELE','協会','GALILEI','赤青']]
export function plumRacks(b,g,R,rand){
 const post=[.88,.68,.47],levels=[.17,.86,1.6,2.33],bay=.85,t=.037
 const beam=(a,e,y,w=t)=>{const d=[e[0]-a[0],e[1]-a[1]],l=Math.hypot(...d),x=[d[0]/l*.085,d[1]/l*.085];b.block(K.wood,mix(post,[.96,.77,.55],rand()),(a[0]+e[0])/2,(a[1]+e[1])/2,Math.atan2(d[1],d[0]),l+.17,w*2,y-w,y+w,{bottom:true})}
 later.racks.forEach(([u0,v0,u1,v1],side)=>{
  const us=[u0+t,u1-t];for(let i=0;i<=4;i++){const v=v0+t+i*(v1-v0-2*t)/4;for(const u of us)b.box(K.wood,mix(post,[.96,.77,.55],rand()),[u-t,v-t,u+t,v+t],F,3.12);for(const y of [...levels,3.02])beam([us[0],v],[us[1],v],y-.045)}
  for(const u of us)for(const y of [...levels,3.02])beam([u,v0+t],[u,v1-t],y-.012,.03)
  for(const y of levels)for(let k=0;k<5;k++)b.box(K.wood,mix([.86,.67,.45],[.93,.75,.53],rand()),[u0+.02+k*(u1-u0-.04)/5+.004,v0+.01,u0+.02+(k+1)*(u1-u0-.04)/5-.004,v1-.01],y,y+.018,{bottom:true})
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const u=(u0+u1)/2+(rand()-.5)*.03,v=v0+t+(i+.5)*(v1-v0-2*t)/4,y=levels[j]+.018,n=side?-1:1
   if(j===3){
    // 梅干しの木樽。側板の継ぎ目と竹のたが。
    b.lathe(K.bark,[.82,.6,.36],u,v,[[.25,y],[.262,y+.03],[.31,y+.5],[.315,y+.52],[.295,y+.52],[.285,y+.46],[.001,y+.46]],22);for(const [h,r] of [[.07,.271],[.12,.276],[.4,.303],[.44,.307]])b.lathe(K.straw,[.62,.5,.24],u,v,[[r,y+h],[r+.012,y+h+.015],[r,y+h+.03]],22)
    if(R('梅の樽')){const c=side?pi:0,e=[];for(let k=0;k<=6;k++){const a=c+(k/6-.5)*1.35;e.push([u+.301*Math.cos(a),v+.301*Math.sin(a)])}b.wrap(R('梅の樽'),e,y+.2,y+.34,{tint:[.9,.9,.9]})}
    continue
   }
   // 菰樽。ゆるく膨らむ菰、上下の縄、縦に掛けた縄、木の蓋。
   const h=.5,r=.315,c0=side?pi:0,cloth=[.87,.85,.74],rope=[.66,.6,.35];b.lathe(K.paint,cloth,u,v,[[r*.84,y],[r*.97,y+.04],[r*1.04,y+.18],[r*1.05,y+.36],[r*1.0,y+h-.04],[r*.95,y+h],[r*.86,y+h+.006]],26);b.lathe(K.bark,[.72,.48,.3],u,v,[[r*.95,y+h+.002],[r*.95,y+h+.03],[.001,y+h+.034]],22)
   for(const [k,q] of [[.022,.94],[.05,.985]])b.lathe(K.bark,mul(rope,.95),u,v,[[r*q,y+k-.016],[r*q+.02,y+k],[r*q,y+k+.016]],22);for(const [k,q] of [[h-.13,1.043],[h-.155,1.046],[h-.045,1.0]])b.lathe(K.bark,rope,u,v,[[r*q,y+k-.006],[r*q+.008,y+k],[r*q,y+k+.006]],22)
   for(const t of [-1.12,1.12,pi-1.12,pi+1.12]){const a=c0+t;const line=[[.97,.02],[1.05,.18],[1.055,.36],[1.01,h-.03],[.8,h+.045]].map(([q,z])=>[u+(r*q+.008)*Math.cos(a),y+z,v+(r*q+.008)*Math.sin(a)]);for(let m=1;m<line.length;m++)for(let n=0;n<4;n++){const s=line[m-1],t=line[m],p=e=>s.map((x,i)=>x+(t[i]-x)*e);b.rod(K.bark,mul(rope,n%2?1.16:.86),p(n/4),p((n+1)/4),.0125,.0095,5)}}
   const name=kegs[2-j][i],k=R('樽'+name);if(k){const c=side?pi:0,e=[];for(let m=0;m<=8;m++){const a=c+(m/8-.5)*1.72;e.push([u+r*1.047*Math.cos(a),v+r*1.047*Math.sin(a)])}b.wrap(k,e,y+.06,y+h-.06,{tint:[1,1,1]})}
   if(i===0&&j<2){const z=v-r*1.045,y2=y+.28;b.face(K.paint,tone.black,disc(0,0,.066,20).map(([a,e])=>[u+a,y2+e,z-.006]),null,[0,0,-1]);for(let m=0;m<20;m++){const [a,e]=[disc(0,0,1,20)[m],disc(0,0,1,20)[(m+1)%20]];b.face(K.wood,[.78,.56,.33],[[u+a[0]*.066,y2+a[1]*.066,z-.02],[u+e[0]*.066,y2+e[1]*.066,z-.02],[u+e[0]*.098,y2+e[1]*.098,z-.004],[u+a[0]*.098,y2+a[1]*.098,z-.004]],null,[0,0,-1])}}
  }
 })
 // 二つの棚を頭上でつなぐ格子
 const [a,e]=[later.racks[0][2]-t,later.racks[1][0]+t],vs=[0,1,2,3,4].map(i=>49.62+t+i*(3.4-2*t)/4),us=[a+(e-a)/3,a+(e-a)*2/3]
 for(const v of vs)for(const y of [2.33,3.02]){beam([a,v],[e,v],y-.045)}
 for(const u of us){for(const y of [2.33,3.02])beam([u,vs[0]],[u,vs[4]],y-.012,.03);for(const v of vs)b.box(K.wood,mix(post,[.96,.77,.55],rand()),[u-t,v-t,u+t,v+t],2.26,3.12,{bottom:true})}
 if(R('梅の説明板')){pane(g,[.12,.12,.13],[[4.02,1.6,49.6],[4.9,1.6,49.6],[4.9,2.28,49.6],[4.02,2.28,49.6]],.05);b.sheet(R('梅の説明板'),[4.04,49.595],[4.88,49.595],1.62,2.26,{tint:[1.5,1.5,1.5]})}
 b.lathe(K.paint,tone.black,4.42,49.32,[[.001,F],[.15,F],[.15,F+.012],[.012,F+.02],[.01,.86],[.001,.86]],14);b.face(K.gloss,tone.black,[[4.32,.86,49.27],[4.52,.86,49.27],[4.52,.98,49.38],[4.32,.98,49.38]])
}
export function wishes(b,g,R,rand){
 // 絵馬の壁。紅白の紐を4段に渡し、鉤ごとにたるませる。
 const z=55.6,hooks=[3.72,4.66,5.6,6.52,7.42,8.34,8.76],red=[.62,.04,.05],pale2=[.86,.8,.76]
 for(let j=0;j<4;j++){const y=1.86-j*.43;for(let i=1;i<hooks.length;i++){const [a,e]=[hooks[i-1],hooks[i]],n=9,sag=.13*(e-a)/.93,at=t=>[a+(e-a)*t,y+(j%2?.04*(i%2):.03*((i+1)%2))*(1-t)+(j%2?.04*((i+1)%2):.03*(i%2))*t-sag*4*t*(1-t),z-.05];for(let k=0;k<n;k++)b.rod(K.paint,k%2?red:pale2,at(k/n),at((k+1)/n),.0085,.0085,5)
   for(let k=0;k<6;k++){const t=(k+.7+.3*rand())/6.6,q=at(t),w=.062,h=.075,s=(rand()-.5)*.14,y1=q[1]-.045,o=z-.035-.012*rand(),c=R('絵馬'+Math.floor(rand()*6));b.rod(K.paint,[.75,.35,.33],[q[0],q[1],z-.05],[q[0],y1,o],.0025,.0025,3);const p=[[q[0]-w,y1-h,o],[q[0]+w,y1-h+s*.1,o],[q[0]+w,y1-.012+s*.1,o],[q[0],y1,o],[q[0]-w,y1-.012,o]];if(c)b.face(0,[.95,.95,.93],p,[[c[0],c[1]],[c[2],c[1]],[c[2],c[1]+(c[3]-c[1])*.86],[(c[0]+c[2])/2,c[3]],[c[0],c[1]+(c[3]-c[1])*.86]]);else b.face(K.paint,[.8,.7,.66],p)}
  }
  for(const u of hooks)b.rod(K.metal,[.3,.3,.3],[u,y,z+.02],[u,y+.01,z-.055],.006,.006,5)
 }
 // 梅の授与台。4本の角柱、上段の書と案内、紅白の小箱、下の棚。
 const [u0,v0,u1,v1]=later.stand,t=.022,c=[.84,.64,.4];for(const u of [u0+t,u1-t])for(const v of [v0+t,v1-t])b.box(K.wood,c,[u-t,v-t,u+t,v+t],F,1.9)
 for(const [y,o] of [[.14,.02],[.62,.02],[1.2,0],[1.8,.05]]){for(const v of [v0+t,v1-t])b.box(K.wood,c,[u0-o-.03,v-.016,u1+o+.03,v+.016],y-.045,y,{bottom:true});for(const u of [u0+t,u1-t])b.box(K.wood,c,[u-.016,v0-.03,u+.016,v1+.03],y-.045,y,{bottom:true})}
 for(const y of [.14,.62])b.box(K.wood,[.86,.68,.46],[u0+.01,v0+.01,u1-.01,v1-.01],y,y+.016,{bottom:true})
 if(R('梅花五福'))b.sheet(R('梅花五福'),[6.17,55.02],[6.63,55.02],1.24,1.68,{tint:[1,1,1]});if(R('梅の案内'))b.sheet(R('梅の案内'),[6.17,55.03],[6.63,55.03],.82,1.23,{tint:[.95,.95,.95]})
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const u=6.115+i*.082,v=54.85+j*.082,y=.637+(j===3?.045:0)+(j===2?.02:0);b.block(K.paint,[.86,.82,.8],u,v,0,.076,.076,y,y+.045);b.face(K.paint,[.72,.05,.07],[[u-.038,y+.0455,v+.006],[u+.038,y+.0455,v+.006],[u+.038,y+.0455,v+.038],[u-.038,y+.0455,v+.038]]);b.face(K.paint,[.72,.05,.07],disc(u,v-.014,.012,8).map(q=>[q[0],y+.046,q[1]]))}
 // 白い曲面の説明台と、東壁際の記入台
 const [w0,,w1]=later.writing,curveOf=t=>t<.55?[55.5,1.62-t/.55*.62]:[55.5-.5*Math.sin((t-.55)/.45*pi/2),1.0-.12*(1-Math.cos((t-.55)/.45*pi/2))],rows=14;for(let i=0;i<rows;i++){const [a,e]=[curveOf(i/rows),curveOf((i+1)/rows)];b.face(K.ceramic,[.84,.835,.82],[[w0,e[1],e[0]],[w1,e[1],e[0]],[w1,a[1],a[0]],[w0,a[1],a[0]]])}
 if(R('絵馬の説明'))b.sheet(R('絵馬の説明'),[w0+.06,55.494],[w1-.06,55.494],1.08,1.56);for(const u of [w0+.04,w1-.04])b.box(K.ceramic,mul(pale,.8),[u-.02,55.02,u+.02,55.06],F,.88);b.box(K.ceramic,mul(pale,.8),[w0,55.0,w1,55.03],.85,.885)
 for(let i=0;i<3;i++){const u=w0+.24+i*.27;b.rod(K.ceramic,pale,[u,1.04,55.5],[u,1.05,55.28],.008,.008,6);for(let k=0;k<4;k++){const c=R('絵馬空');const o=55.47-k*.045,q=[[u-.07,.88,o],[u+.07,.88,o],[u+.07,.965,o],[u,.985,o],[u-.07,.965,o]];if(c)b.face(0,[.95,.95,.93],q,[[c[0],c[1]],[c[2],c[1]],[c[2],c[1]+(c[3]-c[1])*.86],[(c[0]+c[2])/2,c[3]],[c[0],c[1]+(c[3]-c[1])*.86]]);b.rod(K.paint,red,[u,.985,o],[u,1.045,o],.003,.003,3)}}
 const [d0,z0,d1,z1]=later.desk;b.box(K.wood,[.8,.62,.4],[d0,z0,d1,z1],.84,.88,{bottom:true});for(const u of [d0+.03,d1-.03])for(const v of [z0+.04,z1-.04])b.box(K.wood,[.74,.56,.35],[u-.02,v-.02,u+.02,v+.02],F,.84)
 for(let i=0;i<3;i++)b.rod(K.paint,tone.black,[8.5,.89,53.5+i*.42],[8.62,.89,53.56+i*.42],.005,.005,5)
}
export function kiosk(b,g,R,rand){
 // 段ボールの壁。約390×300mmの箱を9段に積み、所々を開けて品物を入れる。
 const v=later.shop.back,card=[.66,.45,.25],open={'1,4':1,'2,3':2,'3,3':3,'4,4':4,'5,2':5,'6,3':1,'2,6':2,'5,5':3},w=.385,h=.295
 for(let i=0;i<8;i++)for(let j=0;j<10;j++){
  const u0=.68+i*(w+.006),u1=Math.min(u0+w,3.96),y0=F+.02+j*(h+.004),y1=y0+h,o=(rand()-.5)*.03,z=v+o,c=mul(card,.82+.3*rand());if(u1-u0<.1)continue
  if(open[i+','+j]){const d=z-.3;for(const q of [[[u0,y0,z],[u1,y0,z],[u1,y0,d],[u0,y0,d]],[[u0,y1,z],[u1,y1,z],[u1,y1,d],[u0,y1,d]],[[u0,y0,z],[u0,y0,d],[u0,y1,d],[u0,y1,z]],[[u1,y0,z],[u1,y0,d],[u1,y1,d],[u1,y1,z]]])b.face(K.paint,mul(c,.62),q);b.face(K.paint,mul(c,.35),[[u0,y0,d],[u1,y0,d],[u1,y1,d],[u0,y1,d]]);b.face(K.paint,mul(c,1.1),[[u0,y0,z],[u1,y0,z],[u1,y0-.03,z+.13],[u0,y0-.03,z+.13]]);for(let k=0;k<4;k++){const x=u0+.05+k*.083,m=[[.7,.68,.62],[.55,.07,.06],[.08,.3,.16],[.8,.65,.1],[.1,.1,.11]][(k+open[i+','+j])%5];b.block(K.paint,m,x+.02,z-.1-.05*(k%2),0,.07,.12,y0+.004,y0+.1+.06*rand())}if(R('黄の値札'))b.sheet(R('黄の値札'),[u0+.3,z+.132],[u0+.12,z+.132],y0-.1,y0-.005,{tint:[1,1,1]});continue}
  b.box(K.paint,c,[u0,v-.35,u1,z],y0,y1);b.face(K.paint,mul(c,1.18),[[u0,y0+h/2-.022,z+.0015],[u1,y0+h/2-.022,z+.0015],[u1,y0+h/2+.022,z+.0015],[u0,y0+h/2+.022,z+.0015]]);if(R('KIOSKU')&&u1-u0>.3)b.sheet(R('KIOSKU'),[(u0+u1)/2+.075,z+.003],[(u0+u1)/2-.075,z+.003],y0+.115,y0+.18,{tint:[1,1,1]})
 }
 // 棚の裏と西の端の壁
 b.face(K.paint,tone.wall,[[.66,F,49.54],[3.98,F,49.54],[3.98,3.12,49.54],[.66,3.12,49.54]]);b.face(K.paint,tone.wall,[[3.98,F,49.54],[3.98,F,50.0],[3.98,3.12,50.0],[3.98,3.12,49.54]]);b.cap(K.paint,tone.deep,[[.66,49.54],[3.98,49.54],[3.98,50.04],[.66,50.04]],3.12)
 // 会計台と、その後ろの箱
 const [a,z0,e,z1]=later.shop.counter;for(let j=0;j<3;j++)for(let i=0;i<6;i++){const y=F+j*.3;b.box(K.paint,mul(card,.85+.25*rand()),[a+.02,z0+i*.44+.01,e-.02-(rand()*.02),Math.min(z1,z0+i*.44+.43)],y,y+.293);if(R('KIOSKU'))b.sheet(R('KIOSKU'),[e-.012,z0+i*.44+.14],[e-.012,z0+i*.44+.3],y+.11,y+.175,{lift:-.004,tint:[1,1,1]})}
 b.box(K.wood,[.74,.57,.36],[a-.02,z0,e+.03,z1],.9,.93);b.block(K.gloss,[.03,.03,.033],3.0,51.05,.2,.34,.24,.93,1.0);b.block(K.gloss,[.02,.02,.024],3.0,51.02,pi/2,.36,.02,1.0,1.26);b.lathe(K.ceramic,[.05,.05,.055],3.02,52.2,[[.13,.93],[.135,.95],[.09,.955],[.001,.953]],20);if(R('ピンの値札')){b.print(R('ピンの値札'),[[3.2,1.0,51.62],[3.2,1.0,51.9],[3.14,1.235,51.9],[3.14,1.235,51.62]],{tint:[1,1,1]});b.block(K.gloss,[.03,.03,.034],3.14,51.76,0,.05,.2,.93,1.0);b.print(R('ステッカーの値札'),[[3.24,.945,51.22],[3.24,.945,51.48],[3.16,1.085,51.48],[3.16,1.085,51.22]],{tint:[1,1,1]});b.print(R('磁石の札'),[[3.25,.934,51.52],[3.25,.934,51.66],[3.17,.936,51.66],[3.17,.936,51.52]],{tint:[1,1,1]});b.block(K.paint,[.9,.9,.88],3.12,52.02,.1,.14,.2,.93,.95);b.block(K.paint,[.05,.05,.055],3.12,52.5,.05,.16,.12,.93,.96)}
 // 西壁：Tシャツの一覧、額、画面、小棚、黒い金網の食品見本
 const x=.668,wall=(k,v0,v1,y0,y1,o={})=>{if(R(k))b.sheet(R(k),[x+.004,v0],[x+.004,v1],y0,y1,{tint:[1,1,1],...o})}
 wall('Tシャツ一覧',52.17,52.77,1.48,1.99);wall('のぼり黄緑',52.82,53.16,1.46,2.46);wall('のぼり橙',53.19,53.53,1.46,2.46);wall('ネオン',51.95,52.75,2.52,2.83,{glow:1.7});b.pipe(K.paint,[.5,.5,.5],[[x+.02,2.52,52.34],[x+.03,2.3,52.3],[x+.02,2.2,52.36],[x+.02,2.02,52.4]],.005,4)
 b.box(K.paint,tone.black,[.66,50.93,.685,51.27],1.5,1.98);b.face(K.paint,[.86,.86,.84],[[.688,1.52,50.95],[.688,1.52,51.25],[.688,1.96,51.25],[.688,1.96,50.95]]);b.face(K.paint,[.06,.06,.065],[[.69,1.62,51.0],[.69,1.62,51.2],[.69,1.74,51.2],[.69,1.8,51.13],[.69,1.8,51.06],[.69,1.73,51.0]])
 // 天井寄りから傾けて掛けた縦長の画面
 {const q=(o,z,h)=>[.72+o+(h-2.0)*.27,h,z];b.face(K.gloss,[.03,.03,.034],[q(-.03,51.33,1.98),q(-.03,51.77,1.98),q(-.03,51.77,2.7),q(-.03,51.33,2.7)]);for(const z of [51.33,51.77])b.face(K.gloss,[.03,.03,.034],[q(-.03,z,1.98),q(0,z,1.98),q(0,z,2.7),q(-.03,z,2.7)]);if(R('通販の画面'))b.print(R('通販の画面'),[q(0,51.36,2.0),q(0,51.74,2.0),q(0,51.74,2.68),q(0,51.36,2.68)],{glow:.95});b.rod(K.paint,tone.black,[.66,2.4,51.55],[.79,2.4,51.55],.02,.02,6)}
 for(const [v0,y,c,r] of [[51.9,1.86,[.9,.9,.88],.035],[52.02,1.8,[.86,.8,.62],.04],[51.95,1.7,[.9,.9,.88],.03],[52.06,1.66,[.84,.76,.36],.03]])b.face(K.paint,c,disc(0,0,r,10).map(([a,e])=>[x+.003,y+e*.7,v0+a]))
 // 黒い金網に掛けた食品見本の鍵飾り。揚げ物、目玉焼き、三色団子、緑の野菜、苺、檸檬。
 const [m0,m1,n0,n1]=[52.12,52.95,.92,1.42];for(let i=0;i<=16;i++)b.rod(K.metal,[.03,.03,.032],[.7,n0,m0+(m1-m0)*i/16],[.7,n1,m0+(m1-m0)*i/16],.003,.003,4);for(let j=0;j<=9;j++)b.rod(K.metal,[.03,.03,.032],[.7,n0+(n1-n0)*j/9,m0],[.7,n0+(n1-n0)*j/9,m1],.003,.003,4)
 const toy=(t,y,z)=>{const q=.735;if(t===0)b.ball(K.ceramic,[.78,.46,.12],q,y,z,.02,.022,8,5);else if(t===1){b.ball(K.ceramic,[.76,.42,.1],q,y,z,.013,.03,8,5);b.ball(K.ceramic,[.8,.14,.06],q,y+.026,z,.008,.01,6,4)}else if(t===2){b.ball(K.ceramic,[.94,.93,.9],q,y,z,.008,.026,10,5,.026);b.ball(K.ceramic,[.94,.62,.08],q+.006,y,z,.007,.011,8,5,.011)}else if(t===3)[[.36,.62,.24],[.94,.93,.9],[.92,.6,.66]].forEach((c,i)=>b.ball(K.ceramic,c,q,y+.018-i*.018,z,.011,.01,8,5,.02));else if(t===4){b.ball(K.ceramic,[.22,.5,.12],q,y+.006,z,.02,.016,8,5);b.rod(K.ceramic,[.5,.7,.3],[q,y-.022,z],[q,y,z],.006,.007,6)}else if(t===5)b.ball(K.ceramic,[.84,.1,.08],q,y,z,.015,.02,8,5);else{b.ball(K.ceramic,[.92,.86,.3],q,y,z,.007,.024,10,5,.024);b.ball(K.ceramic,[.96,.95,.8],q+.005,y,z,.004,.019,10,5,.019)}}
 ;[[3,0,0,1,1,2,2],[6,4,3,3,4,5,0],[5,1,6,6,2,5,5]].forEach((row,j)=>row.forEach((t,i)=>{const z=m0+.06+i*.118,y=n1-.1-j*.155;for(let k=-1;k<2;k++){toy(t,y,z+k*.03);b.rod(K.metal,[.6,.6,.58],[.735,y+.024,z+k*.03],[.72,y+.05,z+k*.03],.0016,.0016,3)}if(R('値札帯'))b.sheet(R('値札帯'),[.722,z-.05],[.722,z+.05],y+.052,y+.07,{tint:[1,1,1]})}))
 wall('食品見本の札',53.0,53.22,1.24,1.37)
 // 壁に掛けた黒いTシャツと、段ボールの矢印
 {const z=53.42,s=[[-.2,.6],[.2,.6],[.2,1.1],[.29,1.0],[.36,1.09],[.2,1.3],[.09,1.34],[-.09,1.34],[-.2,1.3],[-.36,1.09],[-.29,1.0],[-.2,1.1]];b.face(K.paint,[.045,.045,.05],s.map(([a,y])=>[.7,y,z+a]));b.face(K.paint,[.03,.03,.034],s.map(([a,y])=>[.685,y,z+a]));if(R('黒い衣の文字'))b.sheet(R('黒い衣の文字'),[.703,z-.16],[.703,z+.16],1.05,1.185,{tint:[1,1,1]});b.pipe(K.paint,[.1,.3,.6],[[.7,1.31,z-.17],[.7,1.38,z],[.7,1.31,z+.17]],.004,4);b.rod(K.paint,[.3,.3,.3],[.7,1.38,z],[.69,1.46,z],.003,.003,4);b.block(K.paint,[.72,.54,.32],.7,z,pi/2,.2,.02,1.455,1.49)}
 // 衣類掛けと、青い札、矢印
 const [r0,w0,r1,w1]=later.shop.rail,q=(w0+w1)/2;for(const u of [r0+.03,r1-.03]){b.rod(K.metal,[.6,.6,.6],[u,F,w0+.05],[u,1.5,q],.012,.012,6);b.rod(K.metal,[.6,.6,.6],[u,F,w1-.05],[u,1.5,q],.012,.012,6)}b.rod(K.metal,[.6,.6,.6],[r0+.03,1.5,q],[r1-.03,1.5,q],.012,.012,6)
 for(let i=0;i<9;i++){const u=r0+.07+i*.052,c=i<3?[.045,.045,.05]:[.83,.82,.79],s=.02*(rand()-.5),k=i===8?R('布袋の文字'):null;b.rod(K.paint,[.1,.3,.6],[u,1.44,q-.19],[u,1.49,q],.004,.004,4);b.rod(K.paint,[.1,.3,.6],[u,1.49,q],[u,1.44,q+.19],.004,.004,4)
  if(i===8){b.face(K.paint,[.87,.84,.74],[[u,.86,q-.19],[u,.86,q+.19],[u,1.24,q+.19],[u,1.24,q-.19]]);for(const o of [-.09,.09])b.pipe(K.paint,[.84,.8,.7],[[u,1.24,q+o-.03],[u,1.47,q+o*.3-.01],[u,1.47,q+o*.3+.01],[u,1.24,q+o+.03]],.008,4);if(k)b.sheet(k,[u+.004,q-.155],[u+.004,q+.155],1.02,1.1,{tint:[1,1,1]});continue}
  const f=[[-.24,.82],[.24,.82],[.23,1.2],[.36,1.12],[.4,1.24],[.22,1.44],[.08,1.47],[-.08,1.47],[-.22,1.44],[-.4,1.24],[-.36,1.12],[-.23,1.2]].map(([a,y])=>[u+s,y,q+a]);b.face(K.paint,c,f);b.face(K.paint,mul(c,.85),f.map(p=>[p[0]+.012,p[1],p[2]]));}
 if(R('名言の札')){b.rod(K.wood,[.7,.54,.34],[1.98,F,52.015],[1.98,1.66,52.015],.009,.009,6);b.sheet(R('名言の札'),[2.19,52.056],[1.77,52.006],1.56,1.97,{lift:-.004,tint:[1,1,1]});b.sheet(R('名言の札'),[1.77,51.98],[2.19,52.03],1.56,1.97,{lift:-.004,tint:[1,1,1]})}
 if(R('矢印の札')){b.print(R('矢印の札'),[[.98,1.1,53.0],[.98,.96,53.62],[.98,1.245,53.69],[.98,1.385,53.07]],{tint:[1,1,1]});b.rod(K.wood,[.7,.54,.34],[.965,F,53.36],[.965,1.16,53.36],.009,.009,6);b.lathe(K.paint,tone.black,.965,53.36,[[.001,F],[.13,F],[.13,F+.012],[.001,F+.016]],14)}
 // 黒い大画面
 b.box(K.gloss,[.012,.012,.014],[.66,53.72,.73,55.32],1.05,1.98);b.face(K.glow,[.022,.024,.028],[[.732,1.08,53.75],[.732,1.08,55.29],[.732,1.95,55.29],[.732,1.95,53.75]]);if(R('物販の映像'))b.sheet(R('物販の映像'),[.734,53.75],[.734,55.29],1.08,1.95,{glow:.75})
}
export function futureShell(b,R,rand){
 shell(b,['future'],{future:5.8});b.cap(K.floor,tone.floor,[[.66,25.72],[10.06,25.72],[10.06,48.4],[8.8,48.4],[8.8,55.62],[3.5,55.62],[3.5,56.2],[1.7,56.2],[1.7,55.62],[.66,55.62]],F)
 // 2階の床下。鉄骨の梁、銀の角ダクト、黄土色の配線棚、円い吹出口。
 b.cap(K.deck,[.1,.1,.105],[[.66,25.72],[10.06,25.72],[10.06,55.62],[.66,55.62]],5.75);for(let v=26.2;v<55.5;v+=1.55)b.box(K.deck,[.24,.245,.25],[.66,v,10.06,v+.17],5.38,5.75,{bottom:true});for(const u of [3.7,7.2])b.box(K.deck,[.26,.265,.27],[u,25.72,u+.22,55.62],5.32,5.75,{bottom:true})
 for(const [u,w] of [[5.3,.45],[2.1,.3]]){b.box(K.deck,[.4,.34,.19],[u,26,u+w,55.4],5.02,5.05,{bottom:true});for(const o of [0,w-.02])b.box(K.deck,[.42,.42,.42],[u+o,26,u+o+.02,55.4],5.02,5.12);for(let i=0;i<5;i++)b.rod(K.deck,mix([.05,.05,.05],[.4,.32,.1],i%2),[u+.05+i*w/6,5.07,26],[u+.05+i*w/6,5.07,55.4],.016,.016,4);for(let v=26.6;v<55;v+=1.5)b.box(K.deck,[.36,.35,.3],[u,v,u+w,v+.04],5.0,5.03,{bottom:true})}
 const box=(u0,v0,u1,v1,y0,y1)=>{b.box(K.metal,[.6,.61,.62],[u0,v0,u1,v1],y0,y1,{bottom:true});for(let v=v0+.9;v<v1;v+=1.2)b.box(K.metal,[.48,.49,.5],[u0-.02,v,u1+.02,v+.04],y0-.02,y1+.02,{bottom:true})};box(6.6,26,7.35,47,4.86,5.28);box(1.2,34,1.75,55.4,4.95,5.3)
 for(const [u,v] of [[6.0,28.3],[8.3,30.2],[3.3,31.2],[6.1,34.4],[4.4,38.2],[8.0,37.4],[5.9,42.2],[3.0,45.6],[6.4,47.7],[4.6,52]]){duct(b,[[6.95,4.95,v],[u,4.9,v],[u,4.72,v]],.13);b.lathe(K.deck,[.2,.2,.205],u,v,[[.14,4.74],[.27,4.66],[.28,4.62],[.21,4.62],[.2,4.66],[.12,4.66],[.11,4.62],[.03,4.62]],20)}
 // 東壁の両開き扉と書類台、壁の小物
 for(const [y0,y1,v0,v1] of [[F,2.3,28.6,28.62],[F,2.3,30.14,30.15],[F,2.3,31.68,31.7],[2.28,2.3,28.6,31.7]])b.face(K.paint,tone.black,[[10.055,y0,v0],[10.055,y0,v1],[10.055,y1,v1],[10.055,y1,v0]]);b.rod(K.metal,tone.zinc,[10.0,1.0,30.05],[10.0,1.0,29.92],.012,.012,6);b.rod(K.metal,tone.zinc,[10.06,1.0,30.05],[10.0,1.0,30.05],.012,.012,6)
 if(R('非常口')){b.box(K.paint,tone.black,[10.0,29.95,10.06,30.33],2.42,2.62);b.sheet(R('非常口'),[9.997,30.31],[9.997,29.97],2.44,2.6,{glow:.95});b.box(K.paint,tone.black,[6.15,55.55,6.55,55.62],2.5,2.68);b.sheet(R('非常口'),[6.18,55.545],[6.52,55.545],2.51,2.67,{glow:.95})}
 for(const y of [.18,.5,.82])b.box(K.paint,tone.black,[9.6,27.75,9.95,28.1],y,y+.015,{bottom:true});for(const u of [9.62,9.93])for(const v of [27.77,28.08])b.rod(K.paint,tone.black,[u,F,v],[u,.95,v],.01,.01,5);if(R('筆談の札')){b.print(R('筆談の札'),[[9.58,.85,28.05],[9.58,.85,27.8],[9.72,1.12,27.8],[9.72,1.12,28.05]]);b.sheet(R('筆談の札'),[10.053,28.02],[10.053,27.82],1.32,1.62,{lift:.002})}
 for(const [u,v,w] of [[.66,28.3,1],[10.06,34.5,-1],[8.8,50.5,-1]])b.box(K.paint,[.62,.61,.56],w>0?[u,v,u+.008,v+.075]:[u-.008,v,u,v+.075],.26,.38)
 // 終幕室へ入る金属の両開き扉（開いた状態で外側の壁に寄る）
 b.box(K.metal,[.36,.35,.33],[1.62,55.56,1.7,55.62],0,2.34);b.box(K.metal,[.36,.35,.33],[3.5,55.56,3.58,55.62],0,2.34);b.box(K.metal,[.36,.35,.33],[1.62,55.56,3.58,55.62],2.26,2.34,{bottom:true})
}
