// 4階カフェの印刷面。写真で読めた文字だけを入れる。読めない行は空けておき、絵のハイジは描かない。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
export const sheetSize=[1024,1024]
// [左, 上, 幅, 高さ]
export const cells={
  floors:[0,0,204,324],guide:[208,0,420,300],escape:[632,0,392,140],door:[632,144,392,110],swiss:[632,258,256,192],exit:[892,258,132,66],flag:[892,328,96,96],
  banner:[0,328,256,640],menu:[260,454,204,300],menu2:[468,454,240,192],
  n1:[712,454,52,68],n2:[768,454,52,68],n3:[824,454,52,68],n4:[880,454,52,68],open:[712,528,60,60],close:[776,528,60,60],access:[840,528,64,64]
}
const japanese='"Hiragino Sans","Yu Gothic","Noto Sans JP",sans-serif',latin='"Helvetica Neue",Arial,sans-serif'
export function cafeSheet(){
  const canvas=document.createElement('canvas');[canvas.width,canvas.height]=sheetSize
  const c=pen(canvas.getContext('2d'),letters)
  const cell=(name,draw)=>{const [x,y,w,h]=cells[name];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()}
  const line=(s,x,y,font,color,align='left',width)=>{c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y,width)}
  // 白い帯に文字を抜いた札。行ごとに帯の長さが違う。
  const strip=(s,x,y,size,ink,face)=>{c.font=`700 ${size}px ${face}`;const w=c.measureText(s).width+size*.5;c.fillStyle='rgba(246,238,236,.96)';c.fillRect(x,y,w,size*1.28);line(s,x+size*.25,y+size*1.0,`700 ${size}px ${face}`,ink)}
  // 階の案内。4・3・2の数字と区切り線だけ読める。
  cell('floors',(w,h)=>{
    c.fillStyle='rgba(255,235,240,.10)';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,240,242,.92)';c.lineWidth=3;c.strokeRect(5,5,w-10,h-10)
    for(const y of [78,176,240]){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y);c.stroke()}
    for(const [s,y] of [['4',58],['3',118],['2',220]])line(s,24,y,`700 38px ${latin}`,'#fff4f4')
    for(const x of [16,w-16])for(const y of [16,h-16]){c.fillStyle='#d8d6d6';c.beginPath();c.arc(x,y,6,0,7);c.fill()}
  })
  // ホール右の壁の案内板。左上の一行だけ読める。
  cell('guide',(w,h)=>{
    c.fillStyle='rgba(255,235,240,.07)';c.fillRect(0,0,w,h);for(const x of [14,w-14])for(const y of [14,h-14]){c.fillStyle='#d8d6d6';c.beginPath();c.arc(x,y,5,0,7);c.fill()}
    line('4',22,72,`700 44px ${latin}`,'#fff4f4');strip('ハイジ・カフェ',62,34,27,'#5c0f1a',japanese);strip('HEIDI’S CAFÉ',62,70,27,'#5c0f1a',latin)
  })
  cell('escape',(w,h)=>{c.fillStyle='#e9dcda';c.fillRect(0,0,w,h);line('避難器具設置場所',w/2,82,`700 45px ${japanese}`,'#1b1413','center',w-22);line('ESCAPE EQUIPMENT INSTALLED PLACE',w/2,122,`500 24px ${latin}`,'#2b2120','center',w-22)})
  cell('door',()=>{strip('ハイジ・カフェ',4,4,38,'#4d0c12',japanese);strip('HEIDI’S CAFÉ',4,53,40,'#4d0c12',latin)})
  cell('swiss',(w,h)=>{
    c.strokeStyle='#b5202c';for(const [r,l] of [[84,9],[64,7],[44,6]]){c.lineWidth=l;c.beginPath();c.arc(w/2,112,r,Math.PI,Math.PI*2);c.stroke()}
    line('SWISS PAVILION',w/2,164,`700 28px ${latin}`,'#b5202c','center',w-10)
  })
  cell('exit',(w,h)=>{
    c.fillStyle='#f3f6f2';c.fillRect(0,0,w,h);c.fillStyle='#0a8f4f';c.fillRect(66,0,66,h);c.fillStyle='#0a8f4f';c.strokeStyle='#0a8f4f';c.lineWidth=7;c.lineCap='round'
    c.beginPath();c.arc(40,13,6,0,7);c.fill();for(const l of [[[38,24],[30,40]],[[30,40],[42,46],[38,60]],[[30,40],[18,46],[8,44]],[[38,25],[52,32]],[[37,25],[22,26],[18,34]]]){c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
    c.fillStyle='#f3f6f2';c.fillRect(84,9,32,h-9)
  })
  cell('flag',(w,h)=>{c.fillStyle='#d5141f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(w*.4,h*.19,w*.2,h*.62);c.fillRect(w*.19,h*.4,w*.62,h*.2)})
  cell('banner',(w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    // 下の3割は草地の緑から土の色。写真（瑞訪05）の幕を高さごとに読んだ色で、絵の形は入れない。
    ;[[0,'#b79ad4'],[.34,'#a9b6e2'],[.50,'#9cc3e6'],[.575,'#a0b5b5'],[.675,'#8e9376'],[.775,'#7a7e4e'],[.875,'#5e6548'],[1,'#5d5c43']].forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,w,h)
    // 上半分は左が紫、右が水色へ寄り、裾の右は緑が濃い（同じ写真の幕を左・中・右に分けて読んだ差）。
    const side=(y0,y1,...l)=>{const q=c.createLinearGradient(0,0,w,0);l.forEach(s=>q.addColorStop(...s));c.fillStyle=q;c.fillRect(0,y0*h,w,(y1-y0)*h)}
    side(0,.56,[0,'rgba(214,120,190,.22)'],[.5,'rgba(214,120,190,0)'],[.501,'rgba(40,180,230,0)'],[1,'rgba(40,180,230,.20)']);side(.72,1,[.4,'rgba(112,150,48,0)'],[1,'rgba(112,150,48,.30)'])
    line('EXPO',84,62,`700 28px ${latin}`,'#c4122e');line('2025',84,88,`700 28px ${latin}`,'#1f56a5')
    line('スイス館',174,64,`600 17px ${japanese}`,'#fff');line('SWISS PAVILION',160,84,`600 11px ${latin}`,'#fff')
    line('大阪・関西万博',22,142,`700 26px ${japanese}`,'#fff');line('スイスパビリオン',22,176,`700 26px ${japanese}`,'#fff')
    line('2025年4月13日〜10月13日',22,214,`600 16px ${japanese}`,'#fff');line('ハイジと共に、',22,258,`500 18px ${japanese}`,'#fff');line('テクノロジーの頂へ',22,284,`500 18px ${japanese}`,'#fff');line('From Heidi to High-Tech',22,306,`500 12px ${latin}`,'#fff')
  })
  // 献立の札は色だけ写る。品名は読めないので入れない。
  cell('menu',(w,h)=>{const g=c.createLinearGradient(0,0,w*.3,h);[[0,'#7fc4e6'],[.55,'#b7a5dc'],[1,'#ee9fb4']].forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;c.strokeRect(2,2,w-4,h-4)})
  cell('menu2',(w,h)=>{const g=c.createLinearGradient(0,0,w,h);[[0,'#5fb6d8'],[1,'#a8dcea']].forEach(s=>g.addColorStop(...s));c.fillStyle='#f4f4f1';c.fillRect(0,0,w,h);c.fillStyle=g;c.fillRect(14,12,w-28,h-58)})
  ;['1','2','3','4'].forEach((s,i)=>cell('n'+(i+1),(w,h)=>line(s,w/2,h*.76,`700 52px ${latin}`,'#f3f3f0','center')))
  const arrows=(name,out)=>cell(name,(w,h)=>{c.fillStyle='#f3f3f0';for(const s of [-1,1]){const x=w/2+s*(out?5:23),y=h/2;c.beginPath();c.moveTo(x,y-15);c.lineTo(x,y+15);c.lineTo(x+s*(out?18:-18),y);c.fill()}})
  arrows('open',true);arrows('close',false)
  cell('access',(w,h)=>{
    c.fillStyle='#1f74d6';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=5;c.lineCap='round'
    c.beginPath();c.arc(27,12,5,0,7);c.fill();c.beginPath();c.moveTo(27,20);c.lineTo(28,36);c.lineTo(42,36);c.lineTo(48,51);c.stroke();c.beginPath();c.arc(28,42,14,.1,Math.PI*1.35);c.stroke()
  })
  const t=new T.CanvasTexture(canvas);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
  return t
}
