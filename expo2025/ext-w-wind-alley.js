// 風の広場の東の店舗棟と、南隣の棟の間の路地にあるトイレの入口（WC03、トイレ担当W）。
// 会期中の来場者の昼の写真（2025年4月）から撮影位置を解き、点字ブロックの30cm角を物差しにして測った。路地の場所は空中写真の点字ブロックの線と一致する。
// s は路地の奥へ、v は南の棟の壁から路地の中へ、y は高さのm。写真の路地は幅2.10m、会場の壁の間は1.91mなので、差は北側の縁石で吸収する。
// 読めない字、戸の札の絵、間取りの中の印は描かない（未確認）。写真は貼らない。
import {workbench} from './facility-kit.js'
import {surfaces} from './ext-w-metal.js'
import {guideBoard,tools} from './ext-w-guide-maps.js'
const O=[-618.708,-449.350],D=[.83230,.55433],N=[.55433,-.83230]
export const alleyPos=(s,v)=>[O[0]+D[0]*(s-1.55)+N[0]*v,O[1]+D[1]*(s-1.55)+N[1]*v]
export const alleyUV=(x,z)=>{const a=x-O[0],b=z-O[1];return [a*D[0]+b*D[1]+1.55,a*N[0]+b*N[1]]}
export const mouth=[6.46,8.43,2.035],far=1.905,W=[610,1550]
// 南の棟の壁の三角形から、入口の口を切り抜いた残りの多角形を返す。
export function splitWall(t){
  const q=t.map(([x,y,z])=>[...alleyUV(x,z),y]),[a,b,h]=mouth
  if(q.some(p=>Math.abs(p[1])>.12)||Math.max(...q.map(p=>p[0]))<a||Math.min(...q.map(p=>p[0]))>b||Math.min(...q.map(p=>p[2]))>h)return [t]
  const cut=(poly,f)=>{
    const out=[]
    for(let i=0;i<poly.length;i++){
      const A=poly[i],B=poly[(i+1)%poly.length],m=f(A),n=f(B)
      if(m>=0)out.push(A)
      if(m>=0!==n>=0){const k=m/(m-n);out.push(A.map((c,j)=>c+(B[j]-c)*k))}
    }
    return out
  }
  const S=p=>alleyUV(p[0],p[2])[0],parts=[cut(t,p=>a-S(p)),cut(t,p=>S(p)-b)],mid=cut(cut(t,p=>S(p)-a),p=>b-S(p))
  parts.push(cut(mid,p=>p[1]-h))
  return parts.filter(p=>p.length>2)
}
const ink='#2b2a2e',cream='#eef0ee',soft='#d9dbd9'
function guide(p){
  const {box,round,line,text}=p,{figure}=tools(p)
  box(0,0,...W,ink);round(100,60,400,366,18,cream);figure('男女',300,92,304,ink)
  text('トイレ',190,470,220,60,cream,600);text('Toilets',215,548,170,34,cream,500)
  // 間取りは外形だけ。中の印と凡例の字は読めない。
  line(soft,4,'M190 610H470V900H190Z')
  for(let i=0;i<8;i++)round(120,962+i*63,46,46,5,cream)
  round(300,1240,190,132,10,cream)
}
const doorSize=[400,400]
function doorPlate(p){p.box(0,0,...doorSize,'#262a36');p.round(140,48,130,130,10,'#2c46b4')}
export const windAlley={
  groups:[26],
  build(scene,light,ground){
    const [X,Z]=alleyPos(4,.95),kit=workbench(scene,light,'風の広場の東の店舗棟 トイレの路地',X,Z,22,ground)
    const P=(s,v,y)=>{const [x,z]=alleyPos(s,v);return [x,y,z]}
    const g0=(s,v)=>ground(...alleyPos(s,v))
    // s0〜s1、y0〜y1、v0〜v1 の箱
    const box=(s0,s1,y0,y1,v0,v1,c,kind='普通',stop=false)=>kit.strip(alleyPos(s0,(v0+v1)/2),alleyPos(s1,(v0+v1)/2),y0,y1,v1-v0,c,kind,stop)
    const flat=(s0,s1,v0,v1,lift,c,kind='普通')=>kit.surface([[s0,v0],[s1,v0],[s1,v1],[s0,v1]].map(([s,v])=>P(s,v,g0(s,v)+lift)),[0,1,2,0,2,3,0,2,1,0,3,2],c,kind)
    const bar=(s,v,y0,y1,r,c,n=12)=>kit.pipe(P(s,v,y0),P(s,v,y1),r,c,'普通',n)
    // 壁の足元の見切り。戸と口の所は無い。
    for(const [a,b]of [[-6.6,4.2],[5.36,6.43],[8.46,14.6]]){box(a,b,0,.115,0,.05,0x39393b);box(a,b,.115,.125,0,.056,0x5a5a5c)}
    box(-6.6,11.9,0,.11,far-.03,far+.02,0x39393b)
    // 灰色の鋼の戸（車いすの札の付いた関係者用ではない戸。室内は作らない）
    const [d0,d1]=[4.23,5.33],leaf=0x42494b
    box(d0,d1,.01,2.1,0,.03,0x2c3032);box(d0+.035,d1-.035,.012,2.065,.03,.042,leaf)
    for(const y of [.24,1.06,1.92])box(d1-.075,d1-.03,y-.055,y+.055,.04,.062,0x2b2320)
    bar(4.43,.05,1.045,1.095,.021,0xc9cbca);kit.pipe(P(4.44,.04,.975),P(4.44,.095,.975),.012,0xc4c6c5,'普通',8);kit.pipe(P(4.38,.095,.978),P(4.56,.095,.968),.011,0xd0d2d1,'普通',8)
    box(4.592,5.008,1.166,1.574,.041,.0455,0x262a36)
    box(3.87,4.34,1.9,2.115,0,.125,0x5d5e63) // 戸の右上の灰色の箱
    // 案内板
    box(5.6,6.21,.52,2.07,0,.034,0x262629)
    // 口。濃い枠と、明るい灰の壁の奥行き。中は写真に写る手前だけで、行き止まり。
    const [a,b,h]=mouth,pale=0xc7c3b6,deep=-1.35
    for(const [m,k]of [[a,1],[b,-1]])kit.strip(alleyPos(m+k*.02,.012),alleyPos(m+k*.02,-.14),0,h,.04,0x26282a)
    box(a,b,h-.035,h,-.14,.012,0x26282a);box(a,b,h,h+.012,0,.016,0xa9abab)
    for(const [m,k]of [[a,1],[b,-1]])kit.strip(alleyPos(m+k*.03,-.14),alleyPos(m+k*.03,deep),0,h,.05,pale,'灯の下')
    box(a,b,0,h,deep-.05,deep,pale,'灯の下');flat(a,b,deep,0,.012,0x8f8d86);box(a,b,h-.02,h,deep,-.14,0xdedcd4,'灯の下')
    kit.collide(alleyPos(a,-.06),alleyPos(b,-.06),.1)
    // 庇2枚。黒い板、先と手前の明るい縁、壁側の受け。
    for(const [s0,s1,y,o]of [[6.4,8.5,2.31,.535],[4.39,5.56,2.335,.535]]){
      box(s0,s1,y,y+.035,.0,o,0x1c1d1f);box(s0-.004,s1+.004,y-.012,y+.05,o,o+.014,0x8a8d8e)
      box(s0,s1,y-.03,y,0,.03,0x6e7172);box(s0-.012,s0,y-.05,y+.12,0,.09,0x242527)
    }
    // 庇の上のエアコンの箱、口の上のカメラと灯
    box(4.55,5.4,2.385,2.82,.07,.45,0xb9bab4);box(4.541,4.549,2.42,2.79,.11,.41,0x8f918d)
    kit.pipe(P(8.6,.25,2.2),P(8.6,.25,2.3),.055,0xd8d3c2,'普通',14)
    kit.pipe(P(7.05,.25,2.07),P(7.5,.22,2.18),.045,0xcfc4a5,'普通',14)
    // 黒い太い管。壁から出て、庇の上を奥へ走る。
    const dark=0x232326
    kit.pipe(P(3.76,0,3.19),P(3.76,.14,3.19),.07,dark,'普通',16);kit.pipe(P(3.72,.14,3.19),P(11.7,.14,3.06),.07,dark,'普通',16)
    for(let s=4.9;s<11.5;s+=2.1)box(s,s+.03,3.02,3.24,0,.15,0x55585a)
    box(12.9,13.5,3.1,3.5,0,.42,0x1f1f22);kit.pipe(P(11.7,.14,3.06),P(11.7,.14,1.6),.055,dark,'普通',14)
    // 手前の縦樋。下で外へ曲がる。白い掃除口。
    bar(1.15,.09,.52,4.0,.064,dark,18);kit.pipe(P(1.15,.09,.54),P(1.17,.2,.32),.064,dark,'普通',18);kit.pipe(P(1.17,.2,.34),P(1.17,.2,.03),.066,dark,'普通',18)
    bar(1.15,.09,.5,.56,.071,0x2c2c30,18);kit.pipe(P(1.15,.13,1.473),P(1.15,.178,1.473),.04,0xd9d6c8,'普通',18);kit.pipe(P(1.15,.178,1.473),P(1.15,.184,1.473),.02,0xb7b3a4,'普通',8)
    for(const y of [1.0,1.31,2.9]){box(1.0,1.08,y-.012,y+.012,0,.09,0x8d9192)}
    // 奥の室外機2段と架台、黒い筒
    box(9.05,10.7,0,.05,.08,.74,0xb4b2aa)
    for(const [y0,y1]of [[.48,1.32],[1.765,2.63]]){box(9.4,10.3,y0,y1,.46,.79,0xb7b3a2,'普通');box(9.392,9.4,y0+.05,y1-.3,.5,.75,0x9d998a)}
    for(const s of [9.33,10.37])for(const v of [.4,.93])box(s-.02,s+.02,.05,1.745,v-.02,v+.02,0x80888b)
    for(const v of [.4,.93])box(9.31,10.39,1.705,1.745,v-.02,v+.02,0x80888b);for(const s of [9.33,10.37])for(const y of [.43,1.705])box(s-.02,s+.02,y,y+.04,.4,.93,0x80888b)
    box(9.6,9.95,.08,1.54,.22,.45,0x24272c)
    kit.collide(alleyPos(9.33,.66),alleyPos(10.4,.66),.56)
    // 北の棟の高い窓3組
    for(const [s0,s1,n]of [[1.85,5.04,4],[5.71,8.9,4],[9.35,12.2,4]]){
      const y0=2.71,y1=3.56,f=far-.045,end=Math.min(s1,11.75);if(end-s0<1)continue
      box(s0,end,y0,y1,far-.012,far+.01,0xaab4b8)
      for(const y of [y0,y1-.05])box(s0,end,y,y+.05,f,far,0x5d554a)
      for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;if(s<=end)box(Math.max(s0,s-.025),Math.min(end,s+.025),y0,y1,f,far,0x5d554a)}
    }
    // 床。北の縁石、排水の格子、鋼の縁、黒い縁の点字ブロック、南の細い溝
    const S0=-6.4,S1=11.6
    flat(S0,S1,1.80,far-.03,.012,0xa9a79f)
    flat(S0,S1,1.388,1.80,.009,0x35383a)
    for(let s=S0;s<S1;s+=.03)flat(s,s+.011,1.392,1.796,.0125,0x7e8486)
    for(let i=0;i<=5;i++)flat(S0,S1,1.392+i*.0788,1.4+i*.0788,.014,0x9aa0a1)
    for(let s=S0;s<S1;s+=.99)flat(s,s+.012,1.39,1.8,.0145,0xb4b9b9)
    flat(S0,S1,1.335,1.388,.014,0xb5b9b8)
    const yellow=0xb99a7a,ridge=0xc1a282,rubber=0x242426
    const tile=(s,v,dots)=>{ // 手前の角(s)と、壁に近い側(v)から30cm角
      flat(s+.002,s+.298,v+.002,v+.298,.017,yellow);const y=g0(s+.15,v+.15)+.017
      if(dots)for(let i=0;i<5;i++)for(let j=0;j<5;j++)kit.pipe(P(s+.03+i*.06,v+.03+j*.06,y),P(s+.03+i*.06,v+.03+j*.06,y+.005),.0105,ridge,'普通',6)
      else for(let j=0;j<4;j++)kit.pipe(P(s+.012,v+.0375+j*.075,y+.0025),P(s+.288,v+.0375+j*.075,y+.0025),.0085,ridge,'普通',6)
    }
    flat(S0,6.0,.87,1.335,.0125,rubber);flat(5.3,6.36,.30,1.03,.0128,rubber)
    let s=5.92;for(const k of [1,1]){s-=.3;tile(s,.949,true)}
    while(s>S0+.3){s-=.3;tile(s,.949,false)}
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)tile(5.38+i*.3,.349+j*.3,true)
    for(const [q0,q1,v0,v1]of [[4.2,8.9,.095,.3]]){
      flat(q0,q1,v0,v1,.011,0x858c8d);for(let i=0;i<3;i++)flat(q0+.01,q1-.01,v0+.022+i*.058,v0+.066+i*.058,.0135,0x3a3f41)
    }
    flat(8.62,8.9,.3,.75,.011,0x858c8d);for(let i=0;i<3;i++)flat(8.645+i*.082,8.7+i*.082,.31,.74,.0135,0x3a3f41)
    flat(4.2,9.0,0,.09,.012,0xa6a49c)
    const item=kit.end();surfaces(item.group,['灯の下'],{fill:.10})
    const add=(s0,s1,y0,y1,v,size,draw,name)=>item.group.add(guideBoard(light,[P(s1,v,y0),P(s0,v,y0),P(s0,v,y1),P(s1,v,y1)],size,draw,name,item.group.position))
    add(5.6,6.21,.52,2.07,.0365,W,guide,'風の路地の案内板');add(4.592,5.008,1.166,1.574,.0475,doorSize,doorPlate,'風の路地の戸の札')
    return item
  }
}
