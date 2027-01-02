// サービス施設の南東（E52）と北東（E45）の硝子に貼った、同じ大きさの白い切り文字の印。1画素=1mm、上端が丸の上。
// 丸と小さな丸4つは協会の実写 RL-out05（朝）、5つ目の丸と縦書きは来場者の動画（晴れの昼）で測った。
// 三角と札の絵は細部を読めないので丸の地だけ（未確認）。図記号と英字の綴りは、向かいのリングの柱と梁にある同じ印（RL-out22、RL-out05）で読んだ。
import {line} from './service-kit.js'
const TAU=2*Math.PI,white='#dcdcd6',ink='#17171b'
export const infoSize=[360,1690]
const person=(c,x,y,skirt)=>{
  c.beginPath();c.arc(x,y-31,7.5,0,TAU);c.fill()
  c.beginPath()
  if(skirt){c.moveTo(x-8,y-21);c.lineTo(x+8,y-21);c.lineTo(x+16,y+13);c.lineTo(x-16,y+13)}
  else{c.moveTo(x-13,y-21);c.lineTo(x+13,y-21);c.lineTo(x+13,y+8);c.lineTo(x-13,y+8)}
  c.closePath();c.fill();c.fillRect(x-8,y+6,6.5,32);c.fillRect(x+1.5,y+6,6.5,32)
}
const x=180,y=163,r=160,icon=64,at=[[92,468],[268,468],[92,655],[268,655],[268,833]],jp=[228,995,672,104],en=[142,1032,545,60]
export function infoMark(c){
  const round=(x,y,r)=>{c.fillStyle=white;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  const put=(x,y,s,draw)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle=ink;draw();c.restore()}
  round(x,y,r);for(const [u,v]of at)round(u,v,icon)
  put(x,y,1,()=>{c.beginPath();c.arc(0,-83,27,0,TAU);c.fill();c.fillRect(-41,-37,65,22);c.fillRect(-24,-37,48,126);c.fillRect(-48,79,96,22)})
  put(...at[0],1,()=>{person(c,-20,0,true);person(c,20,0)})
  put(...at[2],1,()=>{c.fillRect(-13,-40,26,80);c.fillRect(-40,-13,80,26)})
  // 乳児を抱いて腰掛ける人。
  put(...at[3],1,()=>{
    c.beginPath();c.arc(-11,-33,11,0,TAU);c.fill();c.lineCap=c.lineJoin='round';c.lineWidth=15
    c.beginPath();c.moveTo(-15,-11);c.lineTo(-18,17);c.lineTo(12,22);c.lineTo(15,41);c.stroke();c.beginPath();c.arc(12,-11,7,0,TAU);c.fill()
  })
  const p=jp[2]/6
  ;[...'サービス施設'].forEach((t,i)=>{c.save();c.translate(jp[0],jp[1]+p*(i+.5));if(t==='ー')c.rotate(Math.PI/2);line(c,t,0,0,jp[3],white,{weight:600});c.restore()})
  c.save();c.translate(en[0],en[1]);c.rotate(Math.PI/2);line(c,'Service Facilities',0,0,en[3],white,{weight:600,align:'left',width:en[2]});c.restore()
}
