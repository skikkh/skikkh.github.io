// 西ゲート東棟1の「迷子／ベビーセンター」の扉の右の硝子にある白い印。
// 個人の動画 1QaegTLCDeQ の145秒（曇りの昼）で絵と字を読み、協会の360度実写 West-09 で縦の長さを確かめた。
import {pen} from './ext-common-l-print.js'
export const childSize=[360,1740]
const white='#d5e3e0',ink='#171b1c'
export function childMark(c){
  const p=pen(c),{shape,oval,text}=p
  // 動画のコマの画素で描く。k は横、q は縦の倍率、中心を合わせる。
  const at=(x,y,cx,cy,k,q,draw)=>{c.save();c.translate(x,y);c.scale(k,q);c.translate(-cx,-cy);draw();c.restore()}
  const drop=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a);shape(ink,'M-24 0Q-4 -17 12 -13Q25 -8 24 1Q22 12 10 13Q-6 13 -24 0Z');c.restore()}
  oval(180,178,172,172,white);for(const [x,y]of [[92,452],[268,452],[268,636]])oval(x,y,84,84,white)
  at(180,178,245,247,172/165,172/193,()=>{
    oval(238,211,45,51,ink)
    shape(ink,'M190 232L217 241L203 274Q197 283 188 296L178 398Q245 422 314 375L298 312Q336 305 335 277L289 213L263 234L274 252L293 266Q244 262 200 290L187 329Q149 334 152 303Z')
    drop(158,160,.95+Math.PI);drop(143,206,-.2+Math.PI);drop(317,128,-.95);drop(334,163,-.1)
  })
  at(92,452,172,586,84/70,84/82,()=>{
    oval(180,537,8,9,ink);shape(ink,'M173 549Q187 545 190 556L198 592L207 639L197 641L185 603L181 642L172 642L177 592L178 574L167 594L161 592Z')
    oval(152,593,7,8,ink);shape(ink,'M141 604H157L161 595L165 596L160 627H143V621H152L153 613L141 616Z');oval(145,640,4,5,ink);oval(157,640,4,5,ink)
  })
  at(268,452,340,568,84/76,84/85,()=>{
    oval(313,543,10,11,ink);shape(ink,'M306 556H320Q324 557 326 563L336 586L328 590L321 575L331 601H322V619H304V601H295L305 575L299 590L291 586L300 562Q302 557 306 556Z')
    oval(362,538,10,11,ink);shape(ink,'M351 551H374Q378 552 380 557L387 580L380 583L373 567V616H364V590H361V616H352V567L348 584L342 581L346 557Q347 552 351 551Z')
  })
  at(268,636,348,762,84/76,84/85,()=>{
    shape(ink,'M306 707Q309 704 312 707L313 714H319V724Q323 728 322 736V766H299V736Q298 728 302 724V714H305ZM303 734V761H318V734Z');for(const y of [741,749])p.box(311,y,7,3,ink)
    oval(356,721,9,10,ink);shape(ink,'M362 733Q380 730 388 746L394 772V819H384L378 778L371 752L353 768L348 762L366 742Z')
    oval(331,782,6,7,ink);shape(ink,'M339 777L352 779L357 768L363 770L360 789H339Z');p.box(324,794,43,6,ink)
  })
  const n=[...'迷子／ベビーセンター'],q=97
  n.forEach((t,i)=>{const y=750+q*(i+.5)
    if(t==='ー'){p.box(264,y-37,9,74,white);return}
    if(t==='／'){shape(white,`M224 ${y-22}L230 ${y-31}L313 ${y+20}L307 ${y+29}Z`);return}
    const [a,b]={迷:[84,82],子:[80,80],ベ:[80,56],ビ:[74,76],セ:[80,76],ン:[76,72],タ:[76,80]}[t];text(t,268-a/2,y-b/2,a,b,white,600)})
  c.save();c.translate(204,752);c.rotate(Math.PI/2);text('Lost Child / Baby Center',0,0,700,48,white,600);c.restore()
}
