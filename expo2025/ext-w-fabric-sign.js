// トイレ3の東の入口。奥へ引いた焼いた黒い木の壁と、案内板、図記号の札（トイレ担当W）。
// 位置と字は TOTO（トートー）の納入事例2582の外観と入口の写真（晴れた昼）から測った。写真は貼らない。
import {guideBoard,tools} from './ext-w-guide-maps.js'
import {picto} from './ext-common-l-print.js'
export const usageSize=[440,575]
export function usageMap(p){
  const {c,box,line,shape,text,round}=p,{figure}=tools(p),white='#eef0f0',dark='#3f4146'
  box(0,0,440,575,'#6d6f73');c.lineCap='butt';c.lineJoin='miter'
  const chip=(k,x,y,s)=>{round(x-s/2,y-s/2,s,s,s*.06,white);if(k==='女'||k==='男'||k==='両')figure(k,x,y-s*.4,s*.8,dark);else picto({...p,round:(a,b,w,h,r,col)=>{if(w!==300)p.round(a,b,w,h,r,col)}},k,x-s*.46,y-s*.46,s*.92)}
  const tag=(k,x,y,h)=>{round(x-h*.4,y-h/2,h*.8,h,h*.05,white);figure(k,x,y-h*.4,h*.8,dark)}
  // 女性用、男女共用と車椅子の列、男性用の部屋
  line(white,2.6,'M136 141H120V37H266V147H250M150 143H236')
  tag('女',187,66,60);chip('車椅子',176,113,24);chip('オストメイト',204,113,24)
  line(white,2.6,'M120 200V409H151V200');for(let k=0;k<6;k++){line(white,1.8,`M120 ${206+k*34}H151`);chip(k<4?'車椅子':'両',136,223+k*34,24)}
  line(white,2.6,'M196 254H171V407L260 377V252H238')
  tag('男',216,309,56);chip('ベビーチェア',203,350,20);chip('オストメイト',225,350,20)
  for(const [x,y,k]of [[126,152,1],[262,158,1],[176,244,-1],[254,242,-1]])shape(white,`M${x-5} ${y+5*k}H${x+5}L${x} ${y-5*k}Z`)
  // 現在地
  shape(white,'M143 424L152 438H134Z');text('現在地',158,424,46,13,white,600);text('You are here',158,441,40,7,white,400)
  // 凡例。日本語は写真で読めた。下の英語は読めないので空けてある（未確認）。
  for(const [k,x,y,lines]of [['女',16,493,['女性用トイレ']],['車椅子',107,489,['バリアフリー','トイレ']],['オストメイト',208,488,['オストメイト']],['介助ベッド',324,486,['介助用ベッド']],['男',16,548,['男性用トイレ']],['ベビーチェア',107,545,['ベビーチェア']],['両',208,541,['オールジェンダー','トイレ']]]){
    chip(k,x+2,y,38);lines.forEach((s,j)=>text(s,x+26,y-15+15*j,[...s].length*(s.length>7?8.8:10),11,white,500))
  }
}
// screen の始まり（南の短い壁）を .59m 南へ寄せ、空いた所に奥へ引いた木の壁を立てる。
export function eastPorch(kit,{at,color}){
  const {strip}=kit,timber=0x3d3b40,cheek=0x54565c,D=.34
  // 白い板の端の、灰色の側面
  strip(at(.575,-.05),at(.575,D),0,3.48,.035,cheek)
  strip(at(0,D),at(.575,D),0,3.47,.05,timber,'普通',true)
  // 縦張りの継ぎ目
  for(let k=1;k<5;k++)strip(at(.115*k-.002,D-.0255),at(.115*k+.002,D-.0255),0,3.46,.002,0x1c1b1f)
  const a=.085,b=.525,y0=1.12,y1=y0+(b-a)*usageSize[1]/usageSize[0]
  strip(at(a,D-.032),at(b,D-.032),y0,y1,.012,0x56585c)
  const q=(l,y)=>{const [x,z]=at(l,D-.0395);return [x,y,z]}
  // 外（東）から見て、右が北
  return [[q(b,y0),q(a,y0),q(a,y1),q(b,y1)]]
}
export const chipSize=[120,120]
export const pairChip=p=>{p.box(0,0,120,120,'#eef0f0');tools(p).figure('両',60,16,88,'#33363b')}
export const fireSize=[300,185]
export function fireMark({box,shape,line,text}){
  box(0,0,300,185,'#17171a')
  shape('#d2483c','M31 50Q31 44 37 43V39H43V43Q47 44 47 50V86H31Z');line('#d2483c',2.6,'M42 38L35 35Q28 38 28 48V60')
  text('消火器',54,30,96,30,'#d2483c',500);text('Fire Extinguisher',56,66,157,21,'#d2483c',500)
}
export const hangFabric=(group,light,maps,chips,fire)=>{group.add(guideBoard(light,fire,fireSize,fireMark,'トイレ3の消火器の箱の字',group.position));maps.forEach(q=>group.add(guideBoard(light,q,usageSize,usageMap,'トイレ3の案内板',group.position)));chips.forEach((q,k)=>group.add(guideBoard(light,q,chipSize,pairChip,'トイレ3の図記号の札'+(k+1),group.position)))}
