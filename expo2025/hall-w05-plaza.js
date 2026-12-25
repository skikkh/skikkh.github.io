// 宴の1階で未実装だった天井の飾り、和菓子の展示台、奥の壁。
// 施工写真（TSP太陽）と2025年春の来場写真に写るものだけ。個体の位置は約1mの近似。
import {front,arc,len,lerp,F1} from './hall-w05-parts.js'
import {uv} from './hall-w05-print.js'
const black=0x17181a,navy=0x232b44,white=0xf5f1e8,boards=0x46474c
const G=4.5
function ceiling(o,mobile){
 const {part,rod,slab,sheet,board,face,turnBody,cyl,path,box}=o
 part('1階の飾り')
 // 黒い格子天井。
 for(let b=4.1;b<14.7;b+=.46)rod([b,4,G],[b,25.4,G],.0075,black,0,3)
 for(let d=4;d<25.5;d+=.46)rod([4.1,d,G],[14.5,d,G],.0075,black,0,3)
 // 来場者の笑顔を集めた写真。人物は特定できない色面で描き、枚数と並びの密度を残す。
 let n=0
 for(let j=0;j<21;j++)for(let i=0;i<8;i++){
  if((i+j)%2||(i*5+j*3)%11===0)continue
  const b=5.1+i*1.02,d=4.5+j*.96,w=.44,h=.29,y=G-.018
  face([[b-w-.008,d-h-.008,y+.008],[b+w+.008,d-h-.008,y+.008],[b+w+.008,d+h+.008,y+.008],[b-w-.008,d+h+.008,y+.008]],0xe8e4da,0)
  board(uv('smile'+(1+(i*2+j*5)%6)),[[b-w,d-h,y],[b+w,d-h,y],[b+w,d+h,y],[b-w,d+h,y]],.3);n++
 }
 // 丸い天井灯。
 for(const [b,d]of [[5.6,5.6],[9.3,5],[12.9,6.4],[6.5,8.9],[10.4,9.9],[13.1,11.6],[5.4,13.3],[8.8,13.6],[11.9,15.1],[6.2,17.3],[9.9,18],[13,19.7],[5.7,21.2],[8.6,22.3],[11.6,23.4]]){cyl([b,d],.235,G-.05,G,0x2c2c2e,0,18);cyl([b,d],.215,G-.056,G-.05,0xfff1d2,4,18)}
 // 左右の店の上に張り出す白い雲形。
 for(const [edge,wall,a,b,flip]of [[d=>5.15+.62*Math.sin(d*.62+.8)+.34*Math.sin(d*1.31),2.44,11.1,25.9,1],[d=>14.45+.78*Math.sin(d*.57+2.1)+.3*Math.sin(d*1.17),18.3,3.4,25.9,-1]]){
  const k=mobile?26:44,p=Array.from({length:k+1},(_,i)=>{const d=a+(b-a)*i/k;return [edge(d),d]})
  let u=0
  for(let i=1;i<=k;i++){const [q,r]=[p[i-1],p[i]];face([[q[0],q[1],G-.09],[r[0],r[1],G-.09],[wall,r[1],G-.09],[wall,q[1],G-.09]],white,0);sheet(q,r,G-.09,G+.09,0xe3dfd6,0,u);u+=len(q,r)}
  for(const d of [a,b])sheet([edge(d),d],[wall,d],G-.09,G+.09,0xe3dfd6)
  for(let d=a+1;d<b-1;d+=2.35){const c=[edge(d)+(wall-edge(d))*.34,d];cyl(c,.05,G-.095,G-.088,0xfff0cf,4,10);rod([c[0]+flip*.4,d+.5,G-.09],[c[0]+flip*.4,d+.5,G-.22],.03,0xe9e6de,0,6)}
 }
 // ネオン。管の線だけで、赤い蛸、黄の丸焼き、水色の塔を吊る。
 const tube=(c,s,a,color,lines,y=4.2)=>{
  const f=([x,z])=>[c[0]+(x*Math.cos(a)-z*Math.sin(a))*s,c[1]+(x*Math.sin(a)+z*Math.cos(a))*s,y]
  for(const l of lines)path(bend(l).map(f),.0135,color,4,mobile?4:6)
  const all=lines.flat();for(const k of [0,.33,.66,.97]){const p=f(all[Math.floor(k*all.length)]);rod([p[0],p[1],y],[p[0],p[1],G],.004,black,0,3)}
 }
 // 折れ点の少ない線は、硝子管の曲げに合わせて滑らかにつなぐ。
 const bend=l=>l.length<4||l.length>7?l:l.slice(1).flatMap((p,i)=>{const a=l[i],q=l[Math.max(0,i-1)],r=l[Math.min(l.length-1,i+2)];return [0,1,2,3].map(k=>{const t=k/4;return [0,1].map(j=>.5*(2*a[j]+(p[j]-q[j])*t+(2*q[j]-5*a[j]+4*p[j]-r[j])*t*t+(3*a[j]-q[j]-3*p[j]+r[j])*t*t*t))})}).concat([l.at(-1)])
 const curl=(x,z,r,a,b,k=9,s=r)=>arc([x,z],r,a,b,k,s)
 tube([7.1,9.7],1,.3,0xff3b30,[curl(0,-.32,.36,150,390,16,.33),[[-.33,-.14],[-.36,.04],[-.24,.14]],[[.33,-.14],[.36,.04],[.24,.14]],curl(-.13,-.24,.055,0,360,8),curl(.13,-.24,.055,0,360,8),curl(0,-.08,.07,0,180,6,.05),
  ...[-1,1].flatMap(s=>[[[s*.24,.14],[s*.5,.1],[s*.72,.22],[s*.78,.42],[s*.64,.5],[s*.56,.4]],[[s*.2,.16],[s*.42,.3],[s*.5,.52],[s*.38,.66],[s*.27,.57]],[[s*.12,.18],[s*.2,.42],[s*.14,.68],[s*.02,.7]],[[s*.24,.02],[s*.55,-.1],[s*.84,-.02],[s*.9,.14]]])])
 tube([10.3,14.4],1.12,-.5,0xf3f24a,[curl(0,0,.8,200,520,24,.46),[[-.76,-.13],[-.4,-.02],[-.16,.16],[.16,.2],[.44,.1]],[[-.3,.16],[-.1,.32],[.22,.34]],[[.6,.27],[.82,.42],[1.02,.4],[1.05,.54],[.92,.58],[.8,.5]],[[.68,.14],[.95,.2],[1.14,.13],[1.2,.26],[1.08,.31]],[[-.5,-.2],[-.18,-.13],[.05,-.18]]])
 tube([6.5,16.6],1.05,.9,0x66d9ff,[[[-.95,-.3],[-.95,.3]],[[-.95,-.26],[-.2,-.1],[.42,-.07]],[[-.95,.26],[-.2,.1],[.42,.07]],[[-.2,-.19],[-.2,.19],[-.02,.17],[-.02,-.17],[-.2,-.19]],[[.42,-.14],[.42,.14],[.6,.12],[.6,-.12],[.42,-.14]],[[.6,-.05],[.8,0],[.6,.05]],[[.8,0],[1.02,0]],...[0,1,2,3].map(i=>[[-.9+i*.18,(i%2?1:-1)*(.24-i*.035)],[-.72+i*.18,(i%2?-1:1)*(.21-i*.035)]])])
 // 奥の右寄りにある桃色の魚。映像では鰭と体の縞まで見える。
 tube([12.1,20.4],1.05,.15,0xff3f86,[curl(-.05,0,.72,12,348,24,.3),[[.65,.06],[.98,.27],[.93,0],[.98,-.27],[.65,-.06]],[[-.3,-.27],[-.05,-.46],[.22,-.28]],[[-.12,.28],[.05,.42],[.2,.27]],curl(-.52,-.06,.045,0,360,8),curl(-.62,0,.3,-55,55,8),[[-.02,-.16],[.08,0],[-.02,.16]],[[.2,-.14],[.29,0],[.2,.14]]])
 // 鍋・笊・銀器、色皿、硝子の灯、竹の団扇形、蒲鉾板。吊り金具まで含める。
 const pan=(p,y,r,color)=>{turnBody(p,[[y,r*.72],[y+.012,r*.94],[y+.11,r],[y+.116,r*.985],[y+.02,r*.7]],color,3,mobile?10:16);rod([p[0]+r,p[1],y+.09],[p[0]+r*2.3,p[1]+r*.2,y+.11],.012,0x3a3a3d,3,5);rod([p[0],p[1],y+.11],[p[0],p[1],G],.003,black,0,3)}
 for(const [c,m]of [[[8.6,6.7],9],[[5.6,7.4],7],[[8.9,20.6],8]]){turnBody(c,[[4.28,.05],[4.32,.34],[4.34,.34]],0x9da0a3,3,14);for(let i=0;i<m;i++){const t=i*2.4,r=.18+.15*(i%3);pan([c[0]+Math.cos(t)*r*1.5,c[1]+Math.sin(t)*r*1.5],3.92+.075*(i%4),.1+.035*(i%3),[0xb9bcbf,0x8f9396,0xcfd2d4][i%3])}}
 const plate=(p,y,r,color,rim)=>{turnBody(p,[[y,r*.55],[y+.012,r*.62],[y+.032,r]],rim,0,mobile?12:18);cyl(p,r*.6,y-.004,y,color,0,mobile?12:18);rod([p[0],p[1],y+.02],[p[0],p[1],G],.0025,black,0,3)}
 for(let i=0;i<24;i++){const t=i/23,c=[5.9+3.5*t,18.2+1.7*Math.sin(t*3.1)+(i%3-1)*.24],kind=i%4;plate(c,3.98+.13*Math.sin(i*1.9),.13+.03*(i%3),[0xc12a35,0xefe6d2,0xe19a2d,0x3f9950][(kind+(i>12?2:0))%4],[0xa61f2c,0x3a4c68,0xc9801f,0x2f7f41][(kind+(i>12?2:0))%4])}
 for(let i=0;i<9;i++){const p=[9.2+.42*Math.cos(i*2.4)*(.4+i*.08),16.4+.42*Math.sin(i*2.4)*(.4+i*.08)],y=3.75+.09*(i%4);turnBody(p,[[y,.05],[y+.17,.036],[y+.18,.012]],0xffe9bd,4,8);rod([...p,y+.18],[...p,G],.0035,black,0,3)}
 // 右の白い下がり天井に付く、串揚げの大きな造形。
 for(const [b,d,a,l]of [[14.7,6.2,.28,.82],[14.86,6.55,.16,.92],[14.8,6.95,.05,.78]]){const v=[Math.cos(a),Math.sin(a)],p=t=>[b-v[0]*l/2+v[0]*l*t,d-v[1]*l/2+v[1]*l*t,4.3]
  rod([p(-.28)[0],p(-.28)[1],4.3],p(1.02),.014,0xd9b98a,1,5);for(let i=0;i<4;i++){const c=p(.12+i*.25);o.ball([c[0],c[1]],4.3,.135,[0xc08036,0xb67330,0xca8b41][i%3],0,mobile?7:11,.1)}for(const t of [.1,.9]){const c=p(t);rod(c,[c[0],c[1],G-.09],.004,0x8c8c8c,3,3)}}
 // 竹ひごの大きな飾り。骨を放射状に並べる。
 {const c=[11.3,8.6];for(let i=0;i<19;i++){const a=(-62+i*6.9)*Math.PI/180;rod([c[0],c[1],4.2],[c[0]+Math.cos(a)*.92,c[1]+Math.sin(a)*.92,4.24],.0085,0xc8a25f,1,4)}path(arc(c,.92,-62,62,14).map(p=>[...p,4.24]),.013,0xc8a25f,1,4);path(arc(c,.5,-62,62,10).map(p=>[...p,4.222]),.009,0xb88f4c,1,4);rod([c[0],c[1],4.2],[c[0]-.5,c[1],4.19],.02,0xb88f4c,1,6);for(const p of [[c[0]-.3,c[1]],[c[0]+.6,c[1]]])rod([...p,4.21],[...p,G],.003,black,0,3)}
 return n
}
function back(o){
 const {part,sheet,rod,ball,image}=o
 part('1階の飾り')
 // 奥の右手に見える炭色の羽目板と白い扉。来館者は通らない。
 sheet([13.72,26.08],[18.3,26.08],F1,4.86,boards,14);sheet([18.32,3.35],[18.32,26.08],F1,4.86,boards,14,2);sheet([2.17,10.98],[2.17,26.1],F1,4.86,boards,14,5);sheet([2.17,26.1],[6.2,26.1],F1,4.86,boards,14)
 sheet([13.86,26.06],[14.78,26.06],F1+.01,F1+2.1,0xe8e6df);for(const b of [13.85,14.79])rod([b,26.05,F1],[b,26.05,F1+2.12],.014,0x9b9c9c,3,4);rod([13.85,26.05,F1+2.12],[14.79,26.05,F1+2.12],.014,0x9b9c9c,3,4);ball([14.68,26.03],F1+1,.026,0xb4b8ba,3,8)
 image(uv('exit'),[[14.06,26.045],[14.58,26.045]],F1+2.24,.188,.95)
}
function ground(o){
 // 地図の「道頓堀川」は手前の橋より入口側にも続く。来場写真の出入口には暗い泥落としマットがある。
 const {part,slab}=o
 part('1階の飾り')
 slab([[8.33,1.95],[10.47,2.3],[10.47,5.75],[8.33,5.75]],F1+.006,0x4b889e,0)
 for(const [x,w]of [[7.185,1.9],[15.67,1.8]])slab([[x-w/2,-.45],[x+w/2,-.45],[x+w/2,-1.95],[x-w/2,-1.95]].map(p=>front(...p)),F1+.01,0x47474b,12)
}
function sweets(o,route){
 const {part,box,rod,image,face,turnBody,ball,board,slab}=o
 // 橋の上の和菓子工芸。春の来場写真のケース。枝と花は個別の形に起こす。
 const c=[9.4,7.46],W=1.66,D=1.0,y=F1+.74,t=F1+1.92
 part('1階の飾り')
 box(c,W,D,F1+.02,y,navy);box(c,W+.04,D+.04,y,y+.03,0x1a2036);box(c,W+.05,D+.05,t,t+.2,navy)
 for(const i of [-1,1])for(const j of [-1,1])box([c[0]+i*(W/2-.022),c[1]+j*(D/2-.022)],.044,.044,y+.03,t,navy)
 slab([[c[0]-W/2+.03,c[1]-D/2+.03],[c[0]+W/2-.03,c[1]-D/2+.03],[c[0]+W/2-.03,c[1]+D/2-.03],[c[0]-W/2+.03,c[1]+D/2-.03]],y+.034,0x2a2c35,0)
 const f=c[1]-D/2-.03,g=c[1]+D/2+.03
 image(uv('craft'),[[c[0]-.55,f],[c[0]+.55,f]],t+.0,.2,.2);image(uv('craft'),[[c[0]+.55,g],[c[0]-.55,g]],t,.2,.2)
 image(uv('craftsign'),[[c[0]-.34,f-.03],[c[0]+.34,f-.03]],y-.12,.095);box([c[0],f-.012],.7,.02,y-.127,y-.018,0xc9a566,1)
 for(const i of [-.5,0,.5])box([c[0]+i,c[1]],.2,.05,t-.03,t-.012,0xfff2d8,4)
 // 白砂を引いた州浜形。
 const base=y+.036;for(let i=0;i<7;i++)face([[c[0]-.5+i*.05,c[1]-.34+i*.03,base+i*.0006],[c[0]+.2+.05*i,c[1]-.36+.025*i,base+i*.0006],[c[0]+.42-.02*i,c[1]-.24+.035*i,base+i*.0006],[c[0]-.36+.04*i,c[1]-.18+.035*i,base+i*.0006]],i%2?0xf3f1ea:0xd9d8d2,0)
 // 白花の枝。
 let seed=11;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const twigs=[],grow=(p,a,l,r,k)=>{const q=[p[0]+Math.cos(a)*l*.62,p[1]+(rnd()-.5)*l*.6,p[2]+Math.max(.03,Math.sin(a)*l)];rod(p,q,r,0x4c3528,1,5);if(k<1){twigs.push(p,q);return}grow(q,a+.34+rnd()*.42,l*.74,r*.68,k-1);grow(q,a-.34-rnd()*.42,l*.76,r*.66,k-1);twigs.push(q)}
 grow([c[0]+.05,c[1]+.12,base],1.5,.26,.021,4)
 const petal=(p,r,color)=>{const a=rnd()*3;for(let k=0;k<3;k++){const u=a+k*2.094,x=Math.cos(u)*r,z=Math.sin(u)*r;face([[p[0]-x*.3,p[1]-z*.3,p[2]-r*.4],[p[0]+x-z*.5,p[1]+z+x*.5,p[2]+r*.3],[p[0]+x+z*.5,p[1]+z-x*.5,p[2]+r*.5]],color,0)}}
 for(const q of twigs)for(let k=0;k<3;k++)petal([q[0]+(rnd()-.5)*.07,q[1]+(rnd()-.5)*.07,Math.min(t-.06,q[2]+(rnd()-.5)*.07)],.028,rnd()<.8?0xffffff:0xf6d6dc)
 // 牡丹、菊、青葉。色と大きさは写真、花弁の数は省略。
 const flower=(b,d,h,s0,color,core)=>{const r=s0*1.32;rod([c[0]+b*.8,c[1]+d*.8,base],[c[0]+b,c[1]+d,base+h],.006,0x4f7a3a,0,4);for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=i*.785+j*.4,s=r*(1-j*.27),z=base+h+j*r*.24;const p=[c[0]+b,c[1]+d];face([[p[0]+Math.cos(a-.36)*s*.35,p[1]+Math.sin(a-.36)*s*.35,z-.01],[p[0]+Math.cos(a-.28)*s,p[1]+Math.sin(a-.28)*s,z+r*.18],[p[0]+Math.cos(a+.28)*s,p[1]+Math.sin(a+.28)*s,z+r*.2],[p[0]+Math.cos(a+.36)*s*.35,p[1]+Math.sin(a+.36)*s*.35,z-.01]],color-(i%2)*0x0a0608,0)}ball([c[0]+b,c[1]+d],base+h+r*.62,r*.2,core,0,7)}
 flower(.02,-.13,.17,.115,0xb8232f,0xe7c34a);flower(-.12,-.06,.3,.105,0xe886ad,0xf2d873);flower(.36,-.1,.14,.095,0xd23a4d,0xe7c34a);flower(.24,.02,.25,.09,0xe8ecc9,0xc9d889);flower(.47,.06,.2,.08,0xf0b7c8,0xf0dc8a);flower(.17,-.24,.07,.075,0xe69ab7,0xf2d873);flower(-.02,.05,.42,.085,0xf4f0ea,0xe6d38c);flower(.4,-.25,.06,.06,0xf3dfe4,0xe7c34a)
 for(let i=0;i<34;i++){const a=rnd()*6.28,b=-.36+(i%3)*.16+rnd()*.3,d=-.14+rnd()*.26,l=.09+rnd()*.12,z=base+.02+rnd()*.13;face([[c[0]+b,c[1]+d,base],[c[0]+b+Math.cos(a)*l*.5-Math.sin(a)*.026,c[1]+d+Math.sin(a)*l*.5+Math.cos(a)*.026,z],[c[0]+b+Math.cos(a)*l,c[1]+d+Math.sin(a)*l,z+.03],[c[0]+b+Math.cos(a)*l*.5+Math.sin(a)*.026,c[1]+d+Math.sin(a)*l*.5-Math.cos(a)*.026,z]],[0x6da344,0x4c8538,0x8dbb55][i%3],0)}
 for(let i=0;i<6;i++){const b=.5+i*.024,z=base+.42+.05*(i%3);rod([c[0]+b-.12,c[1]+.12,base+.62],[c[0]+b,c[1]+.12,z],.002,0x6a8a4c,0,3);for(let k=0;k<4;k++)petal([c[0]+b,c[1]+.12,z-k*.035],.017,0x8d7fc4)}
 part('1階のガラス');for(const s of [-1,1]){o.sheet([c[0]-W/2,c[1]+s*D/2],[c[0]+W/2,c[1]+s*D/2],y+.03,t,0xdfe9eb);o.sheet([c[0]+s*W/2,c[1]-D/2],[c[0]+s*W/2,c[1]+D/2],y+.03,t,0xdfe9eb)}
 route.stop(1,.52,[c[0]-.33,c[1]],[c[0]+.33,c[1]])
}
export function plaza(o,route,mobile){ceiling(o,mobile);back(o);ground(o);sweets(o,route)}
