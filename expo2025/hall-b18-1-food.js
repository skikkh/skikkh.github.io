// らぽっぽファームの品物。献立と店頭の写真の形から作る。机の上の盆に置き、手に取る大きさで見せる。
import {F,SKIN} from './hall-b18-1-plan.js'
import {K} from './hall-b18-1-kit.js'
import {R} from './hall-b18-1-print.js'

const CREAM=0xf6efe4,BERRY=0xc62536,CANDY=0x6e3c26,SKINC=0xb8352f,FLESH=0xf1dc9c,SPUD=0xe2ac3e,WOODY=0xb98249,GLASS=0xffffff
const TOP=F+SKIN+.7
const berry=(b,p,r)=>{b.lathe(K.paint,BERRY,p,[[0,-r],[r*.72,-r*.55],[r,.15*r],[r*.6,r*.85],[0,r*.95]],8);b.lathe(K.paint,0x5c8f3a,p,[[r*.62,r*.82],[r*.2,r*1.05],[0,r*1.0]],5)}
const cube=(b,[x,y,z],r,c=CANDY)=>b.box(K.paint,c,x-r,x+r,y-r*.8,y+r*.8,z-r,z+r)
const wedge=(b,p,r,a)=>b.at(p,a,()=>{b.face(K.paint,FLESH,[[-r,-r*.5,0],[r,-r*.5,0],[r*.8,r*.4,0],[-r*.8,r*.4,0]]);b.face(K.paint,SKINC,[[-r,-r*.5,0],[-r*.8,r*.4,0],[-r*.6,r*.1,-r*.8],[-r*.7,-r*.4,-r*.8]]);b.face(K.paint,SKINC,[[r*.7,-r*.4,-r*.8],[r*.6,r*.1,-r*.8],[r*.8,r*.4,0],[r,-r*.5,0]]);b.face(K.paint,SKINC,[[-r*.7,-r*.4,-r*.8],[-r*.6,r*.1,-r*.8],[r*.6,r*.1,-r*.8],[r*.7,-r*.4,-r*.8]])})
const swirl=(b,p,r,h,c=CREAM)=>b.lathe(K.paint,c,p,[[r*.8,0],[r,h*.12],[r*.78,h*.26],[r*.86,h*.36],[r*.6,h*.5],[r*.66,h*.6],[r*.36,h*.74],[r*.38,h*.82],[0,h]],14,0,.07,7)
const chip=(b,p,l,w,a,lean=.2)=>b.at(p,a,()=>{const n=8,ring=(z,k)=>Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2,y=l*.5+Math.sin(t)*l*.5;return [Math.cos(t)*w*k,y,z+y*lean]});b.face(K.paint,0xeebd4e,ring(.002,.92));b.face(K.paint,0xd7932f,ring(-.002,1).reverse())})
const board=(b,r=.15)=>{b.lathe(K.paint,WOODY,[0,0,0],[[r,0],[r,.012],[0,.012]],20)}
// 40cmのツリーパフェ。kind は積む果物の順。
function parfait(b,g,x,z,h,kind){
  const w=h*.105,jar=h*.2
  b.lathe(K.paint,0x6b4529,[x,.004,z],[[0,0],[w*1.0,0],[w*1.1,jar*.3],[0,jar*.3]],12)
  b.lathe(K.paint,CREAM,[x,jar*.3,z],[[w*1.1,0],[w*1.08,jar*.28],[0,jar*.28]],12)
  b.lathe(K.paint,kind[0]==='b'?0xb0283a:0xd8a54a,[x,jar*.6,z],[[w*1.05,0],[w*.86,jar*.3],[0,jar*.32]],12)
  g.lathe(0,GLASS,[x,0,z],[[w*1.12,0],[w*1.26,jar*.35],[w*1.18,jar*.75],[w*.92,jar],[w*1.04,jar*1.12]],14)
  const step=w*.86,n=Math.floor((h-jar-w)/step)
  b.pipe(K.paint,CREAM,[[x,jar*.8,z],[x,h-w*.8,z]],w*.42,7)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const a=j*2.094+i*.35,p=[x+Math.cos(a)*w*.62,jar+step*(i+.5),z+Math.sin(a)*w*.62],k=kind[(i+j)%kind.length]
    k==='b'?berry(b,p,w*.44):k==='a'?wedge(b,p,w*.44,a):cube(b,p,w*.34)
  }
  swirl(b,[x,h-w*1.1,z],w*.95,w*.8);kind[0]==='p'?cube(b,[x,h-w*.05,z],w*.4):berry(b,[x,h,z],w*.52)
}
function pizza(b,x,z,r,kind){
  b.at([0,0,0],0,()=>{
    b.lathe(K.paint,WOODY,[x,0,z],[[r*1.12,0],[r*1.12,.014],[0,.014]],24);b.box(K.paint,WOODY,x+r*1.05,x+r*1.5,.001,.013,z-.022,z+.022)
    b.lathe(K.paint,0xc58a44,[x,.014,z],[[r,0],[r*1.02,.012],[r*.93,.022],[r*.86,.012]],24,0,.02,9);b.lathe(K.paint,[0xcf5a2c,0xe8b94a][kind],[x,.014,z],[[r*.88,.012],[0,.014]],24)
    for(let i=0;i<22;i++){const a=i*2.4,q=r*.8*Math.sqrt((i+.5)/22),c=kind?[0xd98a6b,0xf3d47c,0xf6e6b0][i%3]:[0xf4e6c4,0x3f6e36,0xb02a37][i%3];b.lathe(K.paint,c,[x+Math.cos(a)*q,.027,z+Math.sin(a)*q],[[r*.13,0],[r*.1,.005],[0,.006]],6)}
  })
}
function fries(b,x,z,s=1){
  const n=12,ring=(r,y)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*6.2832)*r*s,y*s,z+Math.sin(i/n*6.2832)*r*s]),lo=ring(.034,0),hi=ring(.052,.1),[l,t,r,d]=R.cup
  for(let i=0;i<n;i++){const a=l+(r-l)*i/n,c=l+(r-l)*(i+1)/n;b.print([lo[i],lo[i+1],hi[i+1],hi[i]],[a,t,c,d])}
  for(let i=0;i<15;i++){const a=i*2.4,q=.036*Math.sqrt(i/15)*s,e=1.5;b.pipe(K.paint,i%2?0xd08f35:0xe4a94a,[[x+Math.cos(a)*q,.05*s,z+Math.sin(a)*q],[x+Math.cos(a)*q*e,(.125+.02*(i%4))*s,z+Math.sin(a)*q*e]],.0055*s,4)}
  chip(b,[x-.018*s,.09*s,z-.02*s],.09*s,.02*s,.2);chip(b,[x+.02*s,.09*s,z-.018*s],.085*s,.02*s,-.25)
}
function cone(b,x,z,a){
  b.lathe(K.paint,0xf2f0ea,[x,0,z],[[.034,0],[.034,.004],[.018,.03],[.027,.075]],10);b.lathe(K.paint,0xd48c3d,[x,.03,z],[[.006,0],[.031,.095],[.028,.095]],12)
  swirl(b,[x,.122,z],.036,.085,a?0xe7dcec:0xf0cdd0)
}
function ice(b,x,z,tone){
  b.lathe(K.paint,0xd99a52,[x,0,z],[[.056,0],[.072,.042],[.067,.042],[.06,.03]],18,0,.03,16)
  b.lathe(K.paint,0xf8f5f2,[x,.036,z],[[.066,0],[.074,.025],[.058,.075],[.03,.105],[0,.112]],14,0,.05,5)
  for(let i=0;i<16;i++){const a=i*2.4,q=(i+1)/17;b.lathe(K.paint,tone,[x+Math.cos(a)*.064*q,.036+.112-.085*q*q,z+Math.sin(a)*.064*q],[[.013,0],[.008,.006],[0,.007]],5)}
  chip(b,[x+.03,.09,z-.03],.1,.02,.4);swirl(b,[x-.012,.13,z+.005],.028,.05)
}
function soda(b,g,x,z,red){
  b.lathe(K.paint,red?0xd98a92:0xe9dba8,[x,.004,z],[[0,0],[.034,0],[.036,.082],[0,.084]],12)
  g.lathe(0,GLASS,[x,0,z],[[.037,0],[.041,.01],[.041,.095],[.034,.108],[.036,.122]],14)
  for(let i=0;i<5;i++){const a=i*1.9,p=[x+Math.cos(a)*.022,.075+.012*(i%3),z+Math.sin(a)*.022];red?berry(b,p,.013):wedge(b,p,.014,a)}
  b.pipe(K.paint,0xcf3a3f,[[x,.02,z],[x+.03,.18,z-.02]],.003,4)
}
function plate(b,x,z){
  b.at([x,0,z],0,()=>board(b,.13));b.lathe(K.paint,0xd99f4c,[x-.03,.013,z+.02],[[.04,0],[.044,.02],[.04,.034],[0,.036]],16,0,.04,14)
  swirl(b,[x-.03,.048,z+.02],.026,.04);berry(b,[x-.03,.098,z+.02],.017)
  b.lathe(K.paint,0xdfe3e2,[x+.055,.013,z-.03],[[.02,0],[.008,.015],[.008,.028],[.034,.05],[.04,.075]],12);swirl(b,[x+.055,.075,z-.03],.036,.06,0xe6dcec);chip(b,[x+.075,.09,z-.05],.1,.018,.3)
  for(const [p,q] of [[-.08,-.05],[-.04,-.07],[.0,-.075]])cube(b,[x+p,.022,z+q],.011)
}
function sundae(b,x,z){
  // 焼き芋とソフトクリームの紙の器
  b.lathe(K.paint,0xf3f1ec,[x,0,z],[[.05,0],[.075,.055],[.08,.056],[.072,.052],[0,.03]],16,0,.06,4);swirl(b,[x-.01,.045,z-.025],.04,.085)
  b.lathe(K.paint,0x8c3b3a,[x+.015,.064,z+.035],[[0,-.024],[.045,-.012],[.05,.004],[.04,.008]],12);b.lathe(K.paint,0xd9b44c,[x+.015,.064,z+.035],[[.043,.006],[.02,.017],[0,.018]],12);chip(b,[x-.05,.05,z],.06,.017,.6,.1);chip(b,[x-.035,.05,z+.01],.055,.016,.2,.1)
}
const tray=(b,w=.36,d=.26)=>{b.box(K.paint,0xe7e4dc,-w/2,w/2,0,.006,-d/2,d/2);for(const [a,c,e,f] of [[-w/2,w/2,-d/2,-d/2+.01],[-w/2,w/2,d/2-.01,d/2],[-w/2,-w/2+.01,-d/2,d/2],[w/2-.01,w/2,-d/2,d/2]])b.box(K.paint,0xd9d5ca,a,c,.006,.018,e,f)}
const cup=(b,x,z,c)=>{b.lathe(K.paint,c,[x,.006,z],[[.027,0],[.037,.1],[.039,.101],[.036,.098],[0,.09]],12);b.pipe(K.paint,0xc9353c,[[x,.08,z],[x+.02,.17,z-.012]],.003,4)}
export function food(b,g){
  const set=(u,v,a,work)=>{b.at([u,TOP,v],a,()=>g.at([u,TOP,v],a,work))}
  // 注文口の前の机。三種の40cmのツリーパフェと、短い20cm。
  set(1.42,1.6,.06,()=>{parfait(b,g,-.2,.02,.4,'bpa');parfait(b,g,0,-.04,.4,'bbb');parfait(b,g,.2,.03,.4,'pap');parfait(b,g,.38,.1,.2,'bpb')})
  set(1.42,-3.95,-.08,()=>{pizza(b,-.2,.02,.12,0);fries(b,.12,-.06);fries(b,.26,.06,.94)})
  set(-.36,1.62,.1,()=>{pizza(b,-.12,0,.12,1);soda(b,g,.2,-.03,true);soda(b,g,.31,.05,false)})
  set(-4.2,1.62,.12,()=>{tray(b);b.at([-.09,.006,.01],0,()=>sundae(b,0,0));cup(b,.07,-.05,0xf0eee8);cup(b,.13,.04,0x3d4a93)})
  set(-7.42,-2.62,-.1,()=>{ice(b,-.16,0,0xc23b4d);ice(b,.06,.03,0x5b8a3a);cone(b,.24,-.03,true);cone(b,.33,.05,false)})
  set(-.46,-6.45,.05,()=>{plate(b,-.12,0);plate(b,.2,.03)})
  set(1.3,4.3,1.6,()=>{tray(b);fries(b,-.08,0,.95);cup(b,.09,-.02,0xf0eee8)})
}
