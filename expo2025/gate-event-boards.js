import {pen2d} from './ext-l-ink.js'
// 東ゲート内の催事の立札。East-015、像の東面、西面。表の欄と字画を面別に記録。
// 108-3で読める見出しだけを組版。催事名と時刻は最大の細かさでも読めないので置かない。
const rows=[[["#fbf9f7",1,0,0,700,1000],["#d2d5dc",0.295,218,497,447,354],["#bcc2ca",0.69,218,497,447,49],["#b9bfc9",0.86,218,497,2,360],["#514f60",0.907,13,447,674,9],["#94344b",0.875,19,133,242,22],["#a23a53",0.689,18,941,166,12],["#474551",0.74,176,172,73,47],["#98a1ab",0.55,220,549,442,2],["#98a1ab",0.55,220,661,442,2],["#98a1ab",0.55,220,850,442,2],["#272c39",1,166,60,80,38,"10月"],["#272c39",1,289,58,255,40,"日のイベント"]],[["#f6f8fc",1,0,0,700,1000],["#d2d5dc",0.295,233,471,432,364],["#bcc2ca",0.69,233,471,432,48],["#b9bfc9",0.86,233,471,2,360],["#514f60",0.907,13,431,674,9],["#94344b",0.875,29,133,230,19],["#a23a53",0.689,18,938,166,12],["#474551",0.74,210,156,73,53]],[["#f6f7fc",1,0,0,700,1000],["#d2d5dc",0.295,222,429,443,359],["#bcc2ca",0.69,222,429,443,47],["#b9bfc9",0.86,222,429,2,360],["#514f60",0.907,13,390,674,9],["#94344b",0.875,29,109,218,20],["#a23a53",0.689,18,942,166,12],["#474551",0.74,192,132,67,58],["#98a1ab",0.55,224,593,438,2],["#98a1ab",0.55,224,702,438,2]]]

export function eastBulletin(byStatue,mobile,ratio){
 const paper=document.createElement('canvas')
 const scale=ratio===1?(mobile?6:8):1.5
 paper.width=104*scale
 paper.height=(byStatue?308:154)*scale
 const ctx=pen2d(paper)
 ctx.scale(scale,scale)
 ctx.fillStyle='#f6f5f5';ctx.fillRect(0,0,104,byStatue?308:154)
 for(const side of byStatue?[1,2]:[0]){
   ctx.save()
   ctx.translate(2,side===2?156:2)
   ctx.scale(100/700,150/1000)
   for(const [color,coverage,x,y,w,h,label] of rows[side]){
     ctx.fillStyle=color;ctx.globalAlpha=coverage
     if(!label)ctx.fillRect(x,y,w,h)
     else{
       ctx.font='650 120px "Hiragino Sans","Noto Sans JP",Arial,sans-serif'
       ctx.textBaseline='alphabetic';ctx.textAlign='left'
       const k=ctx.measureText(label)
       ctx.save();ctx.translate(x,y)
       ctx.scale(w/(k.actualBoundingBoxLeft+k.actualBoundingBoxRight),h/(k.actualBoundingBoxAscent+k.actualBoundingBoxDescent))
       ctx.fillText(label,k.actualBoundingBoxLeft,k.actualBoundingBoxAscent)
       ctx.restore()
     }
   }
   ctx.restore()
 }
 return paper
}
