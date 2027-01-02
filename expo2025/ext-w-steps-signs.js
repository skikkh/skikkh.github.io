// トイレ6の外の戸口まわりと、入口・出口の札（トイレ担当W）。
// 位置と大きさは TOTO（トートー）の納入事例（2025年春、晴れた昼）の戸口と外観の写真から、戸の高さ 1.98m を物差しに測った。
// 緑の札は協会の360度実写361番（朝焼け）にも写る。
import {guideBoard,stepsMap,stepsSize} from './ext-w-guide-maps.js'
import {picto} from './ext-common-l-print.js'
const FACE=5.46
// [左,右,戸の面,取っ手の側]。灯りと赤い箱は取っ手と同じ側の壁に付く。
export const doors=[[.09,1.13,5.16,1],[2.65,3.71,5.17,1],[4.5,5.54,5.19,-1],[7.07,8.12,5.16,-1],[9.43,10.01,5.24,1],[10.62,11.21,5.24,1],[11.83,12.42,5.24,1],[13.03,13.62,5.24,1]]
const bandSize=[840,220],bandIcons=['男女','車椅子','オストメイト','おむつ交換','介助ベッド']
// 両端がぎざぎざに切れた、明るい灰色の帯。図記号5つ。
function band(p){
  const {c}=p,plain={...p,round:(x,y,w,h,r,col)=>{if(w!==300)p.round(x,y,w,h,r,col)}}
  p.box(0,0,840,220,'#6f8179')
  let d='M16 0';for(let k=0;k<6;k++)d+=`L${k%2?16:2} ${(k+1)*220/6}`;d+='H824';for(let k=5;k>=0;k--)d+=`L${k%2?838:824} ${k*220/6}`
  p.shape('#d3d5d2',d+'Z')
  bandIcons.forEach((k,i)=>picto(plain,k,[62,222,378,498,622][i],40,140));c.globalAlpha=1
}
const exitSize=[550,1030]
function exit(p){
  p.box(0,0,550,1030,'#8cc63a');p.text('出口',150,292,260,112,'#2c3a22',400);p.text('EXIT',152,432,256,98,'#2c3a22',400)
}
// 「入口」の札。英語の2行と、図記号の下の細かい字は写真で読めないので空けてある（未確認）。
const waySize=[600,1350]
function way(p){
  const {c,box,text,line,shape}=p,white='#eef0f0',green='#8cc63a',swap=(col,v)=>v==='#29282b'?col:'#33383d'
  box(0,0,600,1350,'#33383d')
  text('オールジェンダー',60,178,430,52,white,600);text('トイレ入口',60,246,300,52,white,600)
  const arrow=(x,y,l,h,w,col)=>line(col,w,`M${x+l} ${y}H${x+8}M${x+h} ${y-h}L${x+4} ${y}L${x+h} ${y+h}`)
  const mark=(k,x,y,s,col)=>picto({...p,round:(a,b,w,h,r,v)=>{if(w!==300)p.round(a,b,w,h,r,swap(col,v))},shape:(v,d)=>shape(swap(col,v),d),line:(v,w,d)=>line(swap(col,v),w,d),oval:(a,b,u,v,q)=>p.oval(a,b,u,v,swap(col,q)),box:(a,b,w,h,v)=>box(a,b,w,h,swap(col,v))},k,x,y,s)
  arrow(56,545,330,62,13,white)
  mark('男女',44,850,160,white);shape(white,'M250 906H338V950C300 950 262 942 250 906ZM326 862H338V906H326Z');arrow(62,1026,104,24,8,white)
  c.save();c.beginPath();c.rect(120,1060,82,170);c.clip();c.translate(-12,0);mark('男女',44,1066,160,green);c.restore()
  shape(green,'M250 1092H282Q300 1092 300 1124V1164Q262 1168 250 1130Z');arrow(62,1246,104,24,8,green)
}
// 室内の西の壁の黒い札。戸口の両脇に1枚ずつ。
// 動画 qvFlaQgzdSA（wakuquest、曇り）の室内のコマで、壁の楔の間隔 .545m を物差しに測った。
const outSize=[406,1410]
function out(p){
  p.box(0,0,406,1410,'#2a2625');p.text('出口',50,312,300,162,'#e6e4e0',500);p.text('EXIT',52,500,288,136,'#e6e4e0',600)
  p.line('#e6e4e0',15,'M202 1046V796M134 862L202 792L270 862')
}
export const outs=[.675,-2.475]
export function stepSigns(kit,{world,pt}){
  const {strip,box,pipe,collide}=kit,plates=[],turn=.0705
  const slab=(a,b,z,y0,y1,d,col,kind='普通')=>strip(world(a,z),world(b,z),y0,y1,d,col,kind)
  const slabX=(x,z,w,y0,y1)=>strip(world(x,z-w),world(x,z+w),y0,y1,.03,0x2b2726,'普通')
  // 庇の下の赤い梁と、布の山ごとの赤い桟。
  slab(-3.19,15.62,FACE+.05,2.012,2.104,.10,0x74262a)
  for(let k=0;k<=17;k++){const x=-3.19+1.1*k;pipe(pt(x,2.485,FACE+.02),pt(x,2.485,6.43),.016,0xc0614f)}
  doors.forEach(([a,b,z,side],k)=>{
    const x=side>0?b-.075:a+.075,o=side>0?b+.115:a-.115
    pipe(pt(x,.77,z+.112),pt(x,1.24,z+.112),.014,0xc4c8c6,'鋼板')
    for(const y of [.79,1.22])pipe(pt(x,y,z+.032),pt(x,y,z+.112),.012,0xc4c8c6,'鋼板')
    pipe(pt(x-.005*side,.63,z+.03),pt(x-.005*side,.63,z+.052),.026,0xb9bdbb,'鋼板',20)
    // 呼び出しの丸い灯りと、白と赤の箱。
    pipe(pt(o,1.94,FACE),pt(o,1.94,FACE+.03),.054,0xcfd1cd,'普通',24);pipe(pt(o,1.94,FACE+.03),pt(o,1.94,FACE+.095),.063,0xe6e7e3,'普通',24)
    slab(o-.058,o-.016,FACE+.032,1.49,1.614,.064,0xe2e2dd);slab(o-.016,o+.058,FACE+.034,1.49,1.614,.068,0xa52a28)
    if(k<4){const m=(a+b)/2,w=.21,h=.055,f=z+.0335;plates.push([[pt(m-w,1.52-h,f),pt(m+w,1.52-h,f),pt(m+w,1.52+h,f),pt(m-w,1.52+h,f)],bandSize,band,'トイレ6の戸の図記号'+(k+1)])}
  })
  outs.forEach((z,k)=>{slabX(-1.115,z,.1015,1.15,1.855);const q=(d,y)=>pt(-1.0985,y,z+d);plates.push([[q(.1015,1.15),q(-.1015,1.15),q(-.1015,1.855),q(.1015,1.855)],outSize,out,'トイレ6の室内の出口の札'+(k+1)])})
  // 札の台。木の板2枚で版をはさみ、足元に木の箱と赤い台。
  const cedar=0xc39a72,foot=0x9d2f2b
  function face(x,z,n,w,y0,y1,size,draw,name,plate){
    const [nx,nz]=n,rx=nz,rz=-nx,at=(l,y,o)=>pt(x+rx*l+nx*o,y,z+rz*l+nz*o),W=(l,o)=>world(x+rx*l+nx*o,z+rz*l+nz*o)
    strip(W(-w/2,0),W(w/2,0),y0,y1,.03,plate,'普通',true)
    plates.push([[at(-w/2,y0,.0165),at(w/2,y0,.0165),at(w/2,y1,.0165),at(-w/2,y1,.0165)],size,draw,name])
    return {W,at}
  }
  const base=(W,l0,l1,o0,o1,y1=.17)=>{for(const [d,a,b,col]of [[o1-o0,0,.045,foot],[o1-o0-.03,.045,y1,cedar]]){const m=(o0+o1)/2;strip(W(l0,m),W(l1,m),a,b,d,col,'普通',true)}}
  const e=face(-12.05,5.30,[-.407,.914],.415,.36,1.14,exitSize,exit,'トイレ6の出口の札',0x7fb336)
  base(e.W,-.22,.22,-.36,.08,.20);for(const l of [-.11,.11])strip(e.W(l-.045,-.045),e.W(l+.045,-.045),.20,1.12,.05,cedar,'普通',true)
  collide(e.W(-.22,-.14),e.W(.22,-.14),.42)
  const s=face(16.02,6.06,[-1,0],.60,.34,1.69,waySize,way,'トイレ6の入口の札',0x2f3438)
  base(s.W,-.36,.68,-.30,.02);for(const l of [-.2,.2])strip(s.W(l-.05,-.045),s.W(l+.05,-.045),.17,1.68,.05,cedar,'普通',true)
  strip(s.W(.34,-.02),s.W(.62,-.02),.17,1.70,.045,cedar,'普通',true)
  collide(s.W(-.36,-.14),s.W(.68,-.14),.32)
  // 案内板は建設通信新聞の動画（晴れた昼、113秒）で、入口の右に南を向いて立つ。下の3分の1は無地。大きさは入口の札と同じ。
  face(16.36,6.76,[0,1],.60,.34,.34+.60*stepsSize[1]/stepsSize[0],stepsSize,stepsMap,'トイレ6の案内図',0x2f3438)
  for(const u of [16.2,16.52])slab(u-.05,u+.05,6.72,.05,1.68,.05,cedar)
  slab(16.06,16.66,6.70,0,.05,.14,foot)
  return plates
}
export const stepBoards=(group,light,plates)=>{for(const [q,size,draw,name]of plates)group.add(guideBoard(light,q,size,draw,name,group.position))}
export {band,exit,way,out,bandSize,exitSize,waySize,outSize}
