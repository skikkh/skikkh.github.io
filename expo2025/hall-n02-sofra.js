// C-107 SOFRA produced by Mrs.Istanbul。会期中の店内写真が資料に無い。
// 協会平面図の L 字の区画・柱・二つの戸だけに合わせ、客席と注文台は無地の推定とする。店名・品書き・図柄は足さない。
import {K} from './hall-n02-kit.js'
import {F,CEIL,P2,P3,LOW,TOP,CORNER} from './hall-n02-plan.js'
import {HEAD} from './hall-n02-front.js'
import {beams,columns,air,rail,bulb,spots,sheetWall} from './hall-n02-shell.js'
export function sofra({b,d,fx,mobile}){
  const l=P2+.06,e=P3-.06,c=CORNER+.06,lo=LOW-.012,hi=TOP-.012,back=-7.4,line=-4.95,wall=0xcfc5b6,warm=0xa8674a
  const floor=[0xa89a88,K.concrete],deck=0x5a5550
  b.quad([l,F,lo],[e,F,lo],[e,F,back],[l,F,back],...floor);b.quad([c,F,hi],[e,F,hi],[e,F,lo],[c,F,lo],...floor)
  b.quad([l,CEIL,back],[e,CEIL,back],[e,CEIL,lo],[l,CEIL,lo],deck,K.deck);b.quad([c,CEIL,lo],[e,CEIL,lo],[e,CEIL,hi],[c,CEIL,hi],deck,K.deck)
  b.quad([l,F,lo],[l,F,back],[l,CEIL,back],[l,CEIL,lo],wall);b.quad([e,F,back],[e,F,hi],[e,CEIL,hi],[e,CEIL,back],wall)
  b.quad([c,F,hi],[c,F,lo],[c,CEIL,lo],[c,CEIL,hi],wall);sheetWall(b,l,e,back,F,CEIL,0xd8d2c6)
  sheetWall(b,l,c,LOW-.10,HEAD,CEIL,0xb9b0a2);sheetWall(b,c,e,TOP-.10,HEAD,CEIL,0xb9b0a2)
  // 奥の赤茶は夕方の戸口越しに見えた色。範囲は推定。
  sheetWall(b,l,27.4,line,F,CEIL,warm);sheetWall(b,39.1,e,line,F,CEIL,warm)
  b.slab(27.4,39.1,line-.62,line,F,.98,0x8a6a4c,K.panel,.14,5);b.slab(27.34,39.16,line-.68,line+.05,.98,1.02,0xd2c8b6,K.plastic)
  b.slab(27.4,39.1,line-.16,line,2.40,CEIL,warm,0,0,36);fx.under(33.25,line+.06,11.9,.7,.34)
  b.slab(27.6,38.9,back+.05,back+.62,F,.88,0xb8bbbc,K.metal,0,20);b.slab(28,38.5,back+.02,back+.34,1.62,1.645,0xb8bbbc,K.metal)
  beams(b,l,e,-4.9,lo,[1.9,-1.6],1.8);beams(b,c,e,lo,hi,[4.6,7.6,10.6],1.8);columns(b,fx,2)
  air(b,[[28.4,.6],[35.6,.4],[35.6,8.6]])
  for(const [u,v0,v1] of [[29.6,-4.3,4],[33.1,-4.3,13],[39.0,-4.3,13]])rail(b,[u,v0],[u,v1],0x2b2a2e,3.36)
  const seats=[[29.6,2.5],[29.6,.5],[29.6,-1.5],[33.2,2.5],[33.2,.5],[33.2,-1.5],[32.95,6.2],[32.95,8.1],[32.95,10],[32.95,11.9],[39.1,6.2],[39.1,8.1],[39.1,10],[39.1,11.9],[39.1,2.1],[39.1,.2],[39.1,-1.7]]
  seats.forEach(([u,v],i)=>bulb(d,u,v,2.48+(i%2)*.06,0x222226,.06,mobile?6:10))
  const lamps=[];for(let u=28.2;u<39;u+=mobile?2.4:1.2)lamps.push([u,line+.75]);spots(b,lamps,0x2b2a2e,0xfff0d4,mobile?5:8)
  for(const u of [30.2,33.6,36.4]){d.box(u,line-.36,1.02,1.09,.30,.30,0x2a2a2e,K.plastic);d.box(u,line-.42,1.09,1.34,.34,.03,0x18181c,K.plastic)}
}
