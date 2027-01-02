// ノモの国の前庭の案内板の字。板は ext-i-nomo-yard.js（I14）の物で、位置もその表から読む。
// 文面: 協会の360度実写152（方位356、332）。南の白い板は「完全予約制」、中の水色の板は上の段だけ読める。
// 空けた所（最大の細かさでも読めない）: 手前の白い板の4行、中の板の英語2行と左向きの矢印の段、入口の白い機械の右上の縦の印。
import {workbench} from './facility-kit.js'
import * as T from './lib/three.module.min.js'
import {record,plate,outline} from './ext-l-ink.js'
import {fit} from './ext-l-serbia.js'
import {signs} from './ext-i-nomo-yard.js'
const ink='#3a3f55',K=.5523
const dot=(c,x,y,r,col)=>outline(c,`M${x+r} ${y}C${x+r} ${y+r*K} ${x+r*K} ${y+r} ${x} ${y+r}C${x-r*K} ${y+r} ${x-r} ${y+r*K} ${x-r} ${y}C${x-r} ${y-r*K} ${x-r*K} ${y-r} ${x} ${y-r}C${x+r*K} ${y-r} ${x+r} ${y-r*K} ${x+r} ${y}Z`,col)
// 1画素=1mm。左上は板の外形の角。
const booking=p=>{const {c}=p
 dot(c,180,86,19,'#d3dbee');dot(c,340,126,12,'#6a7090');dot(c,82,178,13,'#a9b1cb');dot(c,170,500,22,'#4d5474')
 fit(p,'完全予約制',125,425,333,62,ink,600)
 ;[['かん',128,170],['ぜん',192,232],['よ',264,276],['やく',312,352],['せい',374,414]].forEach(([s,a,b])=>fit(p,s,a,b,262,15,ink,500))
 fit(p,'Reservation Only',80,478,404,42,ink,600)}
const gate=p=>{const {c}=p
 outline(c,'M255 100V28M232 52L255 26L278 52',ink,{wide:8})
 fit(p,'ノモの国 入口',125,363,172,38,ink,600)}
export const nomoYardWords={build(scene,light,ground){
 const X=480,Z=-22,hit=workbench(scene,light,'ノモの国の前庭の字',X,Z,30,ground);hit.collide([X-.01,Z],[X+.01,Z],.02)
 const made=hit.end(),move=made.update,words=new T.Group();made.group.add(words);let ready=false
 const lay=(x,z,turn,w,top,h,o,draw,name)=>{const t=turn*Math.PI/180,f=[Math.sin(t),-Math.cos(t)],r=[f[1],-f[0]],cv=document.createElement('canvas');cv.width=w*1000;cv.height=h*1000;draw({c:record(cv)})
  const y=(ground(x,z)||0)-(ground(X,Z)||0)+top;plate(words,cv,light,{at:[x+f[0]*o-r[0]*w/2,y,z+f[1]*o-r[1]*w/2],right:[r[0]*w,0,r[1]*w],down:[0,-h,0],name})}
 const dress=()=>{ready=true
  for(const [i,draw,name]of [[2,booking,'完全予約制の板の字'],[1,gate,'ノモの国 入口の板の字']]){const [x,z,y0,y1,w,turn]=signs[i];lay(x,z,turn,w,y1,y1-y0,.033,draw,name)}}
 made.update=p=>{move(p);const near=Math.hypot(p.x-X,p.z-Z)<70;if(near&&!ready)dress();words.visible=near}
 return made}}
