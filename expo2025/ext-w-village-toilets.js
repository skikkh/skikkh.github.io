// フューチャーライフヴィレッジ北の3つのトイレ（24-4、5、7）の案内板、社名の札、壁の生け垣、木床の植え穴。
// 根拠: 設計者の竣工写真（ArchDaily の10・50枚目、晴れ）、協会の360度実写254（曇りの夕方）、個人の360度動画 5cysqVELsW8 の21〜35秒（曇りの昼）。
// 板の中は写真の画素から mm に直した値。読めない字は描かず、白い角だけを置く。
import * as T from './lib/three.module.min.js'
import {at,length,side,site} from './wind-forms.js'
import {letterSheet,picto} from './ext-common-l-print.js'

const BW=234,BH=502,K=3,TW=BW*3*K,TH=BH*K+190
const base='#414c54',cream='#e6e7e5',ink='#333943',red='#c63a3f',blue='#2c4fae'
function person(p,x,y,h,col,skirt){
  const {c}=p;c.save();c.translate(x,y);c.scale(h/212,h/212);p.oval(0,15,15,15,col)
  p.shape(col,skirt?'M-18 36H18Q31 37 35 50L47 114Q41 122 35 115L22 69L32 144H12V205Q0 221-12 205V144H-32L-22 69L-35 115Q-41 122-47 114L-35 50Q-31 37-18 36Z':'M-23 36H23Q40 37 41 54V118Q35 126 29 118V63H24V210Q14 219 4 210V129H-4V210Q-14 219-24 210V63H-29V118Q-35 126-41 118V54Q-40 37-23 36Z')
  c.restore()
}
const deg=Math.PI/180
function arc(p,x,y,r,a,b,w=3.8,col=cream){const {c}=p;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a*deg,b*deg);c.stroke()}
function spokes(p,x,y,r,list,len,w=3){for(const a of list){const c=Math.cos(a*deg),s=Math.sin(a*deg);p.line(cream,w,`M${x+c*r} ${y+s*r}L${x+c*(r-len)} ${y+s*(r-len)}`)}}
const here=(p,x,y,s=5.5)=>p.shape(red,`M${x} ${y-s}L${x+s} ${y+s}H${x-s}Z`)
const chip=(p,x,y,w=19,h=15)=>p.round(x-w/2,y-h/2,w,h,2,cream)
function icon(p,x,y,col,skirt){p.round(x-20,y-22,40,44,2,cream);person(p,x,y-15,30,col,skirt)}
const boards=[
  p=>{ // 男性用
    p.round(63,34,108,116,6,cream);person(p,117,43,98,ink,false)
    p.text('男性用トイレ',69,169,96,14,cream,600);p.text('Men',103,192,28,9.5,cream,500)
    arc(p,122.4,327,77,143.5,442);arc(p,85.4,412.7,51,120,238)
    p.line(cream,3.8,'M60 373L84 392L94 375M114 369L110 394V406M133 404Q132 436 108 456M59 456L71 440L102 435')
    spokes(p,122.4,327,76,[226,248,268],27,3.6);spokes(p,122.4,327,76,[285,296,307,318,329,340,350],23);spokes(p,122.4,327,76,[165,180,195,210,20,40,60],10)
    spokes(p,85.4,412.7,50,[150,172,194,214],9)
    icon(p,121.6,330,blue,false);chip(p,120.5,412,20,20);here(p,83,447);here(p,178,417);for(const y of [434,453,472])chip(p,178,y)
  },
  p=>{ // 女性用
    p.round(63,34,108,116,6,cream);person(p,117,43,98,ink,true)
    p.text('女性用トイレ',68,168,98,14,cream,600);p.text('Women',94,192,47,9.5,cream,500)
    arc(p,114.8,325.7,76.7,134,450);arc(p,94,425.6,48,-30,161)
    p.line(cream,3.8,'M68 377L47 400M49 441L64 431L65 411M116 402V384M126 400V421H139V398')
    spokes(p,114.8,325.7,76,[152,169,186,203,220,237,254,271,288,305,322,339,356],20);spokes(p,114.8,325.7,76,[12,23,34,45,56,67,78,88],26)
    spokes(p,94,425.6,47,[10,32,54,76,98,120,142],8)
    icon(p,115,326,red,true);chip(p,76,368,17,17);here(p,56,423);here(p,171,418);for(const y of [435,456,477])chip(p,171,y)
  },
  p=>{ // 車いす。写真は斜めからだけで、図の下の2行は読めない（未確認）。
    p.round(63,34,108,116,6,cream);p.c.save();p.c.beginPath();p.c.rect(64,36,106,112);p.c.clip();picto(p,'車椅子',63,38,108);p.c.restore()
    arc(p,117,315,60,-250,57,4.6);arc(p,117,315,39,-109,-8,7)
    p.box(97.5,302,41,42,cream);p.box(82.5,315,15,18,cream);p.box(151,275.5,12,13,cream)
    for(const y of [423,441,459])chip(p,172,y,12,12)
  }
]
function plaque(p){
  p.box(0,0,772,154,'#f1f3f5')
  p.text('京和グリーン 株式会社',160,38,592,46,'#233f94',800);p.text('KYOWA GREEN Co., Ltd.',207,98,506,30,'#233f94',700)
  // 左の会社の絵は形を確かめられないので描かない（未確認）。
  for(const [x,y]of [[9,9],[763,9],[9,145],[763,145]])p.oval(x,y,3,3,'#9a9da2')
}
function paint(p){
  const {c}=p;p.box(0,0,TW,TH,base)
  boards.forEach((draw,i)=>{c.save();c.translate(i*BW*K,0);c.beginPath();c.rect(0,0,BW*K,BH*K);c.clip();c.scale(K,K);draw(p);c.restore()})
  c.save();c.translate(0,BH*K+4);c.scale(1.18,1.18);plaque(p);c.restore()
}
// rows: [左端の点から外向きに測る side 関数, 中心u, 下y, 種類 0男 1女 2車いす 3社名, 壁からの出]
export function villageSigns(light,rows){
  const A=[],U=[],C=[],J=[]
  for(const [f,x,y,kind,off]of rows){
    const w=kind===3?.772:.234,h=kind===3?.154:.502,n=A.length/3
    const r=kind===3?[0,BH*K+4,772*1.18,154*1.18]:[kind*BW*K,0,BW*K,BH*K]
    for(const [s,t]of [[0,0],[1,0],[1,1],[0,1]]){
      const q=f(x+(s-.5)*w,off);A.push(...site(q[0],q[1],y+t*h));C.push(.86,.86,.86)
      U.push((r[0]+(s?r[2]-1:1))/TW,(r[1]+(t?1:r[3]-1))/TH)
    }
    J.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere()
  const print=letterSheet({w:TW,h:TH,draw:paint,near:4,mid:16,fine:1.2,flipY:false})
  const m=new T.Mesh(g,light.material(10,print.texture,[1,1,1],true));m.name='ヴィレッジ北のトイレの案内板と札';print.attach(m)
  return m
}

// 生け垣の苗の種類。0 緑のつた、1 黄緑のつた、2 赤い丸葉、3 細い葉、4 濃い緑
const leaves=[[0x4b6a2b,0x5f7d33,0x3f5a28,0x7c9440],[0x7f8f38,0x929f43,0x6a7f33,0xa39a49],[0x5a2c2b,0x6b352d,0x48262a,0x7b4535],[0x5d6c30,0x78803d,0x8a8446,0x66702f],[0x33462a,0x3d5231,0x2c3d26,0x4b6034]]
function maker(){let seed=91;return()=>((seed=seed*16807%2147483647)-1)/2147483646}
export function hedge(part,random,[p,q,w,h,types]){
  const {bar,polygon}=part,l=length(p,q),f=side(p,q),n=types.length/2,cw=l/n,half=w*.42
  bar(p,q,-.016,.087,w,0x8b8a87)
  // 根元の黒い砕石
  bar(f(-.03),f(l+.03),-.02,.01,w+.14,0x2c2d30)
  for(let k=0;k<l*70;k++){
    const u=random()*(l+.24)-.12,v=(w*.5+.02+random()*.12)*(random()<.5?1:-1),r=.012+random()*.02,a=random()*6.283,m=[0,1,2].map(i=>[...at(f(u,v),r,a+i*2.1),.008]),t=[...f(u,v),.012+r*.8],c=[0x26272a,0x34363a,0x43454a][k%3]
    for(let i=0;i<3;i++)polygon([m[i],t,m[(i+1)%3]],c)
  }
  const leaf=(c,d,s,col)=>{
    // c=[u,v,y] の葉。d は外向き。根元、左右、先の4点で少し折る。
    const a=random()*6.283,t=[Math.cos(a),Math.sin(a)*.55-.35],k=[-t[1],t[0]],lift=.25+random()*.5
    const P=(m,o,e)=>{const u=c[0]+(m*t[0]+o*k[0])*(d[1]?1:.4)*s+(d[0]*e*s),v=c[1]+d[1]*e*s+(d[1]?0:(m*t[0]+o*k[0])*s);return [...f(u,v),c[2]+(m*t[1]+o*k[1])*s+(d[2]*e*s)]}
    const dark=col>>1&0x7f7f7f
    polygon([P(0,0,0),P(.5,.4,lift*.5),P(1.15,0,lift),P(.5,-.4,lift*.5)],[dark,col,col,col],4)
  }
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    const type=types[i*2+j],pal=leaves[type],y0=j?.1:.1+(h-.1)*.5,y1=j?.1+(h-.1)*.5:h,x0=i*cw
    const col=()=>pal[Math.floor(random()*4)],s=type===2?.078:.056
    const count=Math.round(cw*(y1-y0)/(s*s)*2.9)
    for(const e of [1,-1])for(let k=0;k<count*(e>0?1:.5);k++){
      // 1枠ごとに中央が膨らむ
      const a=random(),b=random(),bulge=1.12-.42*(Math.abs(2*a-1)**3+Math.abs(2*b-1)**3)
      const u=x0+cw*(a*1.04-.02),y=y0+(y1-y0)*(b*1.05-.02),v=e*half*bulge*(1.04-.16*random()**2)
      if(type===3&&k%2===0){
        const r=.16+random()*.16,g=(random()-.5)*.16,c=col(),o=e*(.05+random()*.08)
        const A=[...f(u-.006,v),y],B=[...f(u+.006,v),y],C=[...f(u+g*.6+.006,v+o),y+.05],D=[...f(u+g*.6-.006,v+o),y+.05],E=[...f(u+g,v+o*1.7),y+.05-r]
        polygon([A,B,C,D],c,4);polygon([D,C,E],c,4)
      }else if(type!==3||k%2)leaf([u,v,y],[0,e,.15],type===3?.055:s*(.75+random()*.5),col())
    }
    if(j===0)for(let k=0;k<count*.35;k++)leaf([x0+cw*random(),half*(random()*1.7-.85),h-.03+random()*.03],[0,random()<.5?.4:-.4,1],s*(.8+random()*.5),col())
    for(const e of [0,l])if(i===(e?n-1:0))for(let k=0;k<count*.45;k++)leaf([e,half*(random()*1.8-.9),y0+(y1-y0)*random()],[e?.8:-.8,0,.2],s*(.8+random()*.4),col())
    // 葉の奥の陰。1枠ごとに中央が膨らむ暗い緑の面で、葉の間から黒い箱が見えないようにする。
    const shade=pal[2],deep=((shade>>16)*.62<<16)|((shade>>8&255)*.62<<8)|(shade&255)*.62
    for(const e of [1,-1])for(let a=0;a<4;a++)for(let b=0;b<4;b++){
      const P=(a,b)=>[...f(x0+cw*Math.min(1,Math.max(0,a/4)),e*half*(.88-.36*(Math.abs(a/2-1)**3+Math.abs(b/2-1)**3)/2)),y0+(y1-y0)*b/4-(j&&b===4?.02:0)]
      const v=[P(a,b),P(a+1,b),P(a+1,b+1),P(a,b+1)];polygon(e<0?v:v.reverse(),[shade,deep,shade,deep],4)
    }
    if(j===0){const v=[[0,-1],[1,-1],[1,1],[0,1]].map(([a,b])=>[...f(x0+cw*a,b*half*.55),h-.045]);polygon(v.reverse(),deep,4)}
    for(const e of [0,l])if(i===(e?n-1:0)){const v=[[-1,y0],[1,y0],[1,y1],[-1,y1]].map(([b,y])=>[...f(e?l-.01:.01,b*half*.6),y]);polygon(e?v:v.reverse(),deep,4)}
    // 上と中ほどの留め金具
    for(const g of [.12,.88]){const m=f(x0+cw*g,0);bar(f(x0+cw*g-.022),f(x0+cw*g+.022),(j?y1:h)-.018,(j?y1:h)+.03,w*(j?.5:.2),0x7f8285)}
  }
}
// 木床の中の丸いモルタルの島と、植え穴の細い葉と若木。
export function island(part,random,stakes){
  const {polygon,round,bar}=part,c=[.12,30.32],n=48
  const E=Array.from({length:n},(_,i)=>{const a=i*Math.PI*2/n;return [c[0]+1.62*Math.cos(a),c[1]+1.86*Math.sin(a),.007]})
  polygon(E.slice().reverse(),0x5b5b5d)
  const blade=(p,r,y,col)=>{
    const a=random()*6.283,k=[...at(p,r*.55,a)],m=[...at(p,r,a+.2)],e=[Math.cos(a+1.57)*.005,Math.sin(a+1.57)*.005]
    const A=[p[0]-e[0],p[1]-e[1],.02],B=[p[0]+e[0],p[1]+e[1],.02],C=[k[0]+e[0],k[1]+e[1],y],D=[k[0]-e[0],k[1]-e[1],y],F=[...m,y*.62]
    for(const v of [[A,B,C,D],[D,C,F]])polygon(v,col,4)
  }
  const small=(p,y,a,s,col)=>{const m=at(p,s*.55,a),t=at(p,s,a),o=[Math.cos(a+1.57)*s*.24,Math.sin(a+1.57)*s*.24],v=[[...p,y],[m[0]+o[0],m[1]+o[1],y+s*.35],[...t,y+s*.42],[m[0]-o[0],m[1]-o[1],y+s*.35]];polygon(v,col,4)}
  for(const [i,[u,v,w]]of stakes.entries()){
    const p=[u,v],g=leaves[i%2];round(p,-.027,.021,w,w,0x917c65,20)
    if(i===2)for(let k=0;k<170;k++)blade(at(p,Math.sqrt(random())*w*.72,random()*6.283),.16+random()*.2,.2+random()*.2,leaves[3][Math.floor(random()*4)])
    else if(i===0)for(let k=0;k<230;k++)blade(at(p,Math.sqrt(random())*w*.8,random()*6.283),.1+random()*.12,.14+random()*.13,leaves[0][Math.floor(random()*4)])
    else{
      const h=[0,.86,0,.62,.94,.8][i]
      for(let s=0;s<5;s++){
        const a=s*1.31+i,b=at(p,.03,a),t=at(p,.09+random()*.14,a+.2),H=h*(.62+random()*.4)
        bar(b,t,.01,.017,.007,0x6b4a35,0,H)
        for(let k=0;k<17;k++){const e=.28+.72*k/16;small([b[0]+(t[0]-b[0])*e,b[1]+(t[1]-b[1])*e],H*e,k*2.4,.075*(1.15-e*.45),g[Math.floor(random()*4)])}
      }
    }
  }
}
export {maker}
