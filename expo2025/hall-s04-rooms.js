// S04 の建築部分。入口の間、寺院風の門と回廊、稲田の床、工芸の壁、物販の囲い、天井。
import {K} from './hall-s04-build.js'
import {room,columns,post,beds,water,stones,temple} from './hall-s04-route.js'
const grey=[.485,.49,.462],brown=[.49,.345,.29],sand=[.63,.535,.43],stone=[.58,.545,.49],dark=[.1,.095,.092],iron=[.17,.17,.18]
const cream=[.93,.85,.7],terra=[.78,.57,.48],straw=[.9,.745,.5],floor0=[.47,.445,.43],pale=[.8,.78,.75]
export const tone={grey,brown,sand,stone,dark,iron,cream,terra,straw,pale}
const y0=room.level,top=5.25
export function rooms(k){
 const {face,span,box,mesh,lathe,tube,prism}=k
 const wall=(kind,color,a,b,lo,hi,param=0)=>face(kind,color,[[a[0],lo,a[1]],[b[0],lo,b[1]],[b[0],hi,b[1]],[a[0],hi,a[1]]],null,param)
 const slab=(kind,color,pts,y,param=0)=>prism(kind,color,pts,y-.004,y,param)
 // 床。入口の間と物販は明るい塗り床、門から先は灰褐色の板。境は門の左脇から正面壁の角へ斜めに走る。
 slab(K.screed,[.5,.495,.485],[[26.48,.02],[31.7,.02],[31.7,2.02],[26.48,2.02]],.012)
 slab(K.screed,pale,[[24.4,.34],[26.46,.34],[26.46,2.02],[29.25,2.02],[29.25,5.3],[26.45,5.3],[24.4,6.05]],y0)
 slab(K.screed,[.86,.84,.8],[[29.25,2.02],[31.74,2.02],[31.74,.34],[36,.34],[36,7.1],[29.25,7.1]],y0)
 const [wl,wn,wr,wf]=water
 slab(K.plank,floor0,[[24.4,6.05],[26.45,5.3],[26.45,6.1],[27,7.2],[31.9,7.1],[36,7.1],[36,wn],[24.4,wn]],y0)
 for(const [a,b,c,d] of [[24.4,wn,wl,wf],[wr,wn,36,wf],[24.4,wf,36,25.9]])slab(K.plank,floor0,[[a,b],[c,b],[c,d],[a,d]],y0)
 // 入口の間。左壁に館名、正面に旗と漁師。
 wall(K.plaster,grey,[24.4,.34],[24.4,6.1],0,top);wall(K.plaster,grey,[24.4,.35],[26.44,.35],0,top)
 span(K.plaster,grey,26.4,0,.36,26.475,3.34,2);span(K.plaster,grey,31.705,0,.36,31.78,3.34,2)
 span(K.plaster,[.27,.27,.27],26.4,3.325,.36,31.78,3.38,2.1);span(K.plaster,grey,26.4,3.33,2.03,29.22,top,2.11);span(K.plaster,cream,29.22,3.33,2.03,31.78,top,2.11)
 span(K.plaster,grey,26.45,0,5.3,28.97,4.1,5.4);span(K.plaster,grey,26.45,0,5.3,26.55,4.1,6.15)
 span(K.plaster,grey,28.95,0,3.2,29.1,4.1,7);span(K.plain,terra,29.1,0,3.18,29.25,4.1,7);span(K.plain,terra,28.98,0,3.17,29.25,4.1,3.2)
 // 門は柱二本、階段状に張り出す楣と、その上の褐色の壁。
 span(K.vault,sand,24.4,3.22,6.1,27.05,top,6.24);span(K.vault,sand,24.4,0,6.1,24.6,3.22,6.62)
 for(const [i,[h,out]] of [[2.84,.03],[2.93,.08],[3.02,.12],[3.11,.16]].entries())span(K.stone,i%2?stone:sand,24.4,h,6.1-out,26.45,h+.09,6.62)
 for(const a of [24.72])pillar(k,a,5.93,.2,2.84)
 wall(K.brown,brown,[26.55,6.15],[27,7.2],0,3.4)
 // 回廊。長い画面、その上の斜めの垂れ壁、左右で形が違う半円天井。
 span(K.plain,[.045,.045,.05],24.4,0,6.62,24.6,3.02,17.08);span(K.plain,[.04,.04,.045],24.5,0,6.64,24.66,.15,16.72);span(K.plain,[.05,.05,.055],24.5,2.89,6.64,24.68,2.98,16.72)
 face(K.vault,sand,[[24.64,2.98,6.24],[24.64,2.98,20.3],[25.62,3.46,20.3],[25.62,3.46,6.24]])
 mesh(K.vault,sand,Array.from({length:12},(_,i)=>{const t=i/11,a=25.62+1.32*Math.sin(t*Math.PI/2),y=2.9+.62*Math.cos(t*Math.PI/2);return Array.from({length:15},(_,j)=>[a,y,6.24+14.06*j/14])}))
 wall(K.vault,sand,[25.62,6.24],[25.62,20.3],3.46,3.53)
 // 列柱の梁。広間側にだけ段のある軒蛇腹がつく。
 span(K.stone,stone,26.9,2.62,7.2,27.3,2.92,20.3)
 for(const [h,out,t] of [[2.92,.05,.07],[2.99,.12,.05],[3.04,.17,.09],[3.13,.11,.05],[3.18,.2,.1]])span(K.stone,stone,26.98,h,7.2,27.3+out,h+t,20.34)
 face(K.stone,[.4,.36,.31],[[27.46,3.28,7.2],[27.46,3.28,20.34],[26.5,3.86,20.34],[26.5,3.86,7.2]])
 span(K.brown,[.25,.2,.17],24.4,3.52,20.26,27.4,3.9,20.36)
 for(const [a,d] of columns)pillar(k,a,d,.31,2.62)
 box(K.plain,iron,post[0],1.75,post[1],.115,3.5,.105)
 // 画面の先の暗い壁と非常口の戸。
 span(K.plain,[.07,.068,.075],24.4,0,17.08,24.5,top,25.9)
 span(K.plain,[.16,.16,.17],25.68,.02,25.72,27.16,2.12,25.78);span(K.silver,[.5,.5,.5],25.8,.98,25.68,26.2,1.02,25.72)
 // 行灯の下の褐色の壁。上端は物販側へ段状に下がる。
 span(K.brown,brown,27,0,7.1,31.9,top,7.2)
 for(const [i,h] of [4.95,4.5,4.05,3.6].entries())span(K.brown,[.31,.17,.16],31.9,0,7.02,31.96+.045*i,h,7.2)
 span(K.plain,terra,29.25,0,7,31.9,2.92,7.06);span(K.plaster,cream,29.25,2.92,7,31.9,top,7.06);span(K.plaster,cream,29.1,4.1,3.18,29.24,top,7)
 // 工芸の壁は竹の網代。上端の細い竹で押さえる。
 wall(K.woven,straw,[35.985,7.1],[35.985,19.9],0,3.95);span(K.bamboo,[.77,.61,.35],35.93,3.62,7.1,35.985,3.67,19.9)
 span(K.plaster,cream,35.96,0,.36,36,top,7.1);span(K.plain,[.05,.05,.055],35.93,0,19.9,36,top,25.9);span(K.plaster,cream,35.96,3.95,7.1,36,top,19.9)
 // 屋台のような片流れの軒。下面は同じ麻色、上には黒い幕板。
 const eave=(a,y,d)=>[a,y,d]
 face(K.cloth,[.79,.66,.46],[eave(33.3,2.76,7.32),eave(33.3,2.76,19.72),eave(35.1,4.02,19.72),eave(35.1,4.02,7.32)])
 face(K.cloth,[.86,.72,.48],[eave(33.36,2.7,7.32),eave(33.36,2.7,19.72),eave(35.98,3.95,19.72),eave(35.98,3.95,7.32)])
 span(K.plain,[.6,.52,.41],33.26,2.6,7.32,33.34,2.8,19.72);span(K.plain,dark,35.06,3.96,8.6,35.12,5.0,19.7)
 for(let d=7.7;d<19.6;d+=.92)tube(K.bamboo,[.75,.6,.36],[[33.4,2.69,d],[35.94,3.88,d]],.019,6)
 // 竹は稲田の外縁から三、四本ずつ扇に立ち上がる。
 for(const [i,d] of [8.05,10.6,12.75,14.75,17.2,19.95].entries())for(let j=0;j<(i%2?3:4);j++){
  const u=(j-1.4)*.075,lean=(j-1.4)*.17,x=33.22+.05*(j%2)
  tube(K.bamboo,[.8,.66,.41],[[x,.13,d+u],[x+.03,1.45,d+u+lean*.45],[x+.09,2.74,d+u+lean]],[.031,.029,.024],7,.21*j)
 }
 // 天井は波板と黒い小梁を見せる。吊りの空調、ライティングレール、投影器。
 face(K.deck,[.66,.6,.5],[[24.4,6.72,.4],[36,6.72,.4],[36,6.72,25.9],[24.4,6.72,25.9]])
 for(let d=1.4;d<25.6;d+=2.02)span(K.plain,[.12,.118,.115],24.4,6.4,d-.06,36,6.7,d+.06)
 for(const a of [26.4,28.9,31.4,33.9])span(K.plain,[.13,.126,.12],a-.04,6.33,.4,a+.04,6.43,25.8)
 for(const [a,b,c,d] of [[24.4,.36,24.4,25.9],[36,.36,36,25.9],[24.4,25.88,36,25.88],[24.4,.37,36,.37]])wall(K.plain,[.15,.14,.135],[a,b],[c,d],top,6.74)
 for(const [a,d] of [[29.2,17.1],[31.9,12.6],[28.6,10.8],[33.6,4.6],[26.7,3.1]]){
  span(K.plain,[.2,.21,.23],a-.42,5.22,d-.42,a+.42,5.44,d+.42);span(K.plain,[.86,.86,.84],a-.48,5.18,d-.48,a+.48,5.225,d+.48);span(K.plain,[.42,.42,.42],a-.24,5.165,d-.24,a+.24,5.182,d+.24)
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])span(K.plain,iron,a+u*.38-.008,5.44,d+v*.38-.008,a+u*.38+.008,6.7,d+v*.38+.008)
 }
 for(const [a,d0,d1] of [[29.1,8.4,22],[32.4,8.4,22],[27.7,2.6,5.8],[25.4,.9,5.8],[33.3,1.2,6.6]]){
  span(K.plain,[.05,.05,.055],a-.018,5.02,d0,a+.018,5.05,d1)
  for(let d=d0+.4;d<d1;d+=1.55){tube(K.plain,[.06,.06,.065],[[a,4.97,d],[a+.05,4.8,d+.1]],.042,8);box(K.glow,[1,.9,.7],a+.055,4.79,d+.107,.055,.01,.055,0,1.3)}
 }
 span(K.plain,[.05,.05,.055],30.45,5.05,14.1,30.95,5.27,14.62);tube(K.plain,iron,[[30.7,5.27,14.36],[30.7,6.4,14.36]],.02,6);lathe(K.glow,[.42,.6,1],[30.7,5.04,14.36],[[.001,-.012],[.07,-.012],[.07,0]],12,1,1.2)
 // 青い床の投影。素地はわずかに明るい板。
 face(K.river,[.45,.46,.5],[[wl,y0,wn],[wr,y0,wn],[wr,y0,wf],[wl,y0,wf]])
 // 稲田の台。上端の線状灯を黒い縁で受ける。
 for(const bed of beds){
  prism(K.plain,[.13,.1,.06],bed,y0,.145,0,K.plain,[.075,.07,.065])
  for(let i=0;i<bed.length;i++){
   const [a,b]=bed[i],[c,d]=bed[(i+1)%bed.length]
   if(Math.max(b,d)<7.3)continue
   tube(K.glow,[1.12,.95,.42],[[a,.158,b],[c,.158,d]],.013,5,1.12)
  }
 }
 for(const [a,d] of stones)sema(k,a,d)
 shrine(k)
}
// 回廊の角柱。蓮弁と珠文の段を持つ柱頭、裾の広い柱脚。
export function pillar(k,a,d,w,h){
 const {box}=k,s=w/.31
 for(const [y,t,e] of [[.055,.11,.52],[.15,.08,.48],[.225,.07,.42],[.29,.06,.45],[.35,.06,.385]])box(K.stone,stone,a,room.level+y*s,d,e*s,t*s,e*s)
 box(K.stone,stone,a,(room.level+.36*s+h-.4*s)/2,d,w,h-.4*s-room.level-.36*s,w)
 for(const [y,t,e] of [[.385,.03,.35],[.34,.05,.38],[.29,.05,.35],[.235,.06,.42],[.175,.06,.47],[.115,.06,.52],[.045,.09,.57]])box(K.stone,stone,a,h-y*s,d,e*s,t*s,e*s)
 // 柱頭の蓮弁。四面に小さな花弁を並べ、稜線の影を作る。
 for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
  const c=Math.cos(i*Math.PI/2),q=Math.sin(i*Math.PI/2),u=j*.062*s,o=.226*s
  k.ball(K.stone,[.62,.585,.53],[a+u*c+o*q,h-.21*s,d-u*q+o*c],[.027*s,.038*s,.016*s],6,4,0,i*Math.PI/2)
 }
}
function sema(k,a,d){
 const {box,turned}=k,c=[.47,.455,.425]
 box(K.stone,c,a,.2,d,.36,.09,.36);box(K.stone,c,a,.262,d,.31,.05,.31);box(K.stone,c,a,.44,d,.255,.33,.255)
 for(const [y,w,t] of [[.612,.29,.032],[.645,.34,.04],[.683,.3,.034]])box(K.stone,c,a,y,d,w,t,w)
 // 蕾形。四隅の稜を残し、先を尖らせる。
 turned(K.stone,c,[a,.695,d],[[.12,0],[.168,.045],[.198,.115],[.207,.19],[.192,.275],[.152,.355],[.088,.425],[.03,.468],[.002,.487]],20,.94,0,Math.PI/4,.045,4)
}
// コー・ケーの段状寺院。七段の石積み、前へ張り出す階段、苔と注意札。
function shrine(k){
 const {box,ball,span,tube}=k,{mid,half,front}=temple,h=[.58,.615,.58,.535,.485,.475,.485]
 let seed=17;const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 let y=room.level
 const stair=.31,wing=.27
 for(let i=0;i<7;i++){
  const w=half-i*.362,d=front+i*.33,n=i<4?4:3,ch=(h[i]-.075)/n
  // 芯は石の隙間から向こうが抜けないための暗い塊。
  span(K.block,[.2,.19,.175],mid-w+.05,y,d+.05,mid+w-.05,y+h[i]-.02,25.5,i)
  for(let j=0;j<n;j++)for(const side of [-1,1]){
   let u=stair+wing+.02+(j%2)*.03
   while(u<w-.03){
    let l=.2+r()*.25;if(w-u-l<.14)l=w-u
    const t=r(),c=[.5+.1*t,.465+.09*t,.405+.09*t]
    box(K.block,c,mid+side*(u+l/2),y+(j+.5)*ch,d+.06+(r()-.5)*.03,l-.011,ch-.011,.2,(r()-.5)*.02,i+t)
    u+=l
   }
   for(let v=d+.17;v<Math.min(25.45,d+1.6);){
    const l=.24+r()*.22,t=r();box(K.block,[.49+.1*t,.455+.09*t,.395+.09*t],mid+side*(w-.07+(r()-.5)*.02),y+(j+.5)*ch,v+l/2,.17,ch-.011,l-.012,0,i+t);v+=l
   }
  }
  // 各段の縁石は少し前へ出る。
  for(const side of [-1,1])for(let u=stair+wing;u<w+.03;){let l=.32+r()*.3;if(w+.03-u-l<.2)l=w+.03-u;box(K.block,[.57,.53,.46],mid+side*(u+l/2),y+h[i]-.037,d+.1,l-.01,.07,.33,0,i+.3,0,(r()-.5)*.012);u+=l}
  for(const side of [-1,1]){
   const a=mid+side*(stair+wing/2),out=i<3?.4:.24,z=d-out
   for(let j=0;j<n;j++)box(K.block,[.53+.06*r(),.495+.05*r(),.43+.05*r()],a+(r()-.5)*.012,y+(j+.5)*(h[i]-.03)/n,z+.27,wing-.01,(h[i]-.03)/n-.01,.66,0,i+j)
   box(K.block,[.58,.54,.47],a,y+h[i]+.005,z+.25,wing+.06,.075,.68,0,i+.5)
   if(i<4)ball(K.moss,[.2,.29,.08],[a+(r()-.5)*.1,y+h[i]+.045,z+.05],[.1,.022,.08],8,5)
  }
  for(let j=0;j<(i<4?11:6);j++){
   const u=(stair+wing+.1+r()*(w-stair-wing-.15))*(r()<.5?-1:1)
   ball(K.moss,[.19+.08*r(),.28+.08*r(),.07],[mid+u,y+h[i]+.004,d+.04+r()*.16],[.1+.19*r(),.022+.028*r(),.06+.07*r()],8,5)
  }
  y+=h[i]
 }
 const steps=30,rise=(y-room.level-.26)/steps
 for(let i=0;i<steps;i++){const d=front-.4+.625*rise*(i+1);const t=r()*.07;box(K.block,[.37+t,.345+t,.3+t],mid,room.level+rise*(i+.5),d+.3,stair*2-.015,rise-.004,.57,0,i*.37);box(K.block,[.64+t,.6+t,.52+t],mid,room.level+rise*(i+1)-.014,d+.29,stair*2-.02+.012*r(),.03,.605+.012*r(),0,i*.37)}
 // 裾の苔は床へ不規則にはみ出す。
 for(let i=0;i<46;i++){const u=(i/45-.5)*2*(half+.12);ball(K.moss,[.26+.1*r(),.36+.1*r(),.08],[mid+u,.026,front-.13-.1*r()-(Math.abs(u)<.66?.36:0)],[.12+.1*r(),.018+.026*r(),.09+.1*r()],8,5)}
 // 両脇の木。葉は互生の細長い形で、面を折って厚みを持たせる。
 for(const [a,d,hgt,n,s] of [[26.95,24.55,2.65,330,1],[34.85,24.5,2.9,350,1.05],[25.1,24.75,2.1,150,.84]]){
  tube(K.bamboo,[.33,.25,.18],[[a,0,d],[a+.05,hgt*.3,d-.04],[a-.03,hgt*.55,d+.02],[a+.02,hgt*.78,d]],[.062,.052,.036,.016],7,.37)
  for(let b=0;b<7;b++){const t=b*2.4,y1=hgt*(.36+.055*b),x=Math.max(24.7,Math.min(35.75,a+.62*s*Math.cos(t))),z=d+.42*s*Math.sin(t);tube(K.bamboo,[.33,.26,.17],[[a,y1,d],[(a+x)/2,y1+.24,(d+z)/2],[x,y1+.42,z]],[.022,.015,.006],5,.2)}
  for(let i=0;i<n;i++){
   const t=r()*6.283,q=Math.sqrt(r())*.98*s,y1=hgt*(.42+.58*r()),x=Math.max(24.86,Math.min(35.6,a+q*Math.cos(t))),z=Math.min(25.28,d+.68*q*Math.sin(t)),l=.13+.1*r(),e=t+(r()-.5)*1.9,w=.021+.012*r(),drop=.03+.09*r(),c=[.2+.12*r(),.4+.2*r(),.17+.08*r()]
   const ca=Math.cos(e),sa=Math.sin(e),m=[x+ca*l*.5,y1+.03,z+sa*l*.5],tip=[x+ca*l,y1-drop,z+sa*l]
   for(const side of [-1,1])k.face(K.plain,c,[[x,y1,z],[m[0]-sa*w*side,m[1]+.015,m[2]+ca*w*side],tip,m])
  }
 }
}
