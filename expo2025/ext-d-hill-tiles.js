import {LEVEL} from './ext-d-hill-level.js'
// 休憩所4の南東の長い土壁にある、赤紫の魚と黒いタコのタイル絵。
// 協会の360度実写 409番（朝）と、HETGALLERY（ヘットギャラリー）の休憩所4の昼の写真（5・20・35枚目）で確認。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'
const WINE='#43110f',LINE='#c79bab',CORAL='#d08a6c'
export function drawTiles(c){
 const seeded=(()=>{let s=7241;return()=>((s=Math.imul(s^s>>>15,1|s))^(s=s+Math.imul(s^s>>>7,61|s)^s),((s^s>>>14)>>>0)/4294967296)})()
 // 魚。原図は幅490×高さ440
 c.save();c.translate(16,16);c.scale(.96,.96);c.translate(-128,-92);c.lineJoin=c.lineCap='round'
 const body=new Path2D('M134 316C132 232 188 166 262 157C338 160 430 208 470 262C491 296 505 332 505 360C500 390 472 411 440 425C398 441 332 450 285 440C246 424 200 406 164 370L192 361L146 350Z')
 const tail=new Path2D('M500 358C552 344 582 296 600 266L614 262C608 312 590 366 540 395C546 440 541 500 528 531C500 502 480 440 490 394Z')
 const back=new Path2D('M278 157C290 130 310 106 330 98C370 114 410 132 430 162L424 206C380 180 330 164 278 157Z')
 const vent=new Path2D('M268 432C288 470 318 490 350 493C351 470 348 456 340 446Z')
 c.strokeStyle=LINE;c.lineWidth=11;for(const p of [tail,back,vent,body])c.stroke(p)
 c.fillStyle=WINE;c.fill(tail)
 c.save();c.fill(back);c.clip(back);c.fillStyle=CORAL
 for(const d of ['M300 160L326 98L352 108L324 168Z','M352 178L384 122L410 138L382 192Z','M412 204L424 176L440 190L430 214Z'])c.fill(new Path2D(d))
 c.lineWidth=3.4;for(const d of ['M300 160L326 98','M324 168L352 108','M352 178L384 122','M382 192L410 138'])c.stroke(new Path2D(d));c.restore()
 c.save();c.fill(vent);c.clip(vent);c.fillStyle=CORAL;c.fill(new Path2D('M292 440L352 492L354 446Z'));c.lineWidth=3.4;c.stroke(new Path2D('M290 440L350 492'));c.restore()
 c.fill(body);c.save();c.clip(body)
 // 鱗。後ろへ開いた弧を互い違いに並べる
 c.lineWidth=4.2
 const scales=new Path2D('M262 157C304 212 304 332 256 402C320 470 520 440 505 350C500 250 340 150 262 157Z');c.save();c.clip(scales)
 for(let i=0;i<10;i++)for(let j=-1;j<12;j++){const x=262+i*27,y=148+j*31+(i%2)*15.5+i*2;c.beginPath();c.moveTo(x-3,y-15.5);c.quadraticCurveTo(x+29,y-14,x+29,y);c.quadraticCurveTo(x+29,y+14,x-3,y+15.5);c.stroke()}
 c.restore()
 c.lineWidth=5;c.stroke(new Path2D('M262 157C304 212 304 332 256 402'))
 // 胸びれ
 const fin=new Path2D('M262 386C288 352 326 326 366 318C356 338 344 352 330 360C348 372 362 392 370 410C330 416 286 412 262 386Z');c.fill(fin);c.lineWidth=4.2;c.stroke(fin)
 for(const d of ['M276 380C300 356 322 342 346 332','M280 388C304 380 326 378 346 384','M282 396C304 396 332 400 352 406'])c.stroke(new Path2D(d))
 // 口、えら、鼻
 c.fillStyle=CORAL;c.fill(new Path2D('M128 300C146 316 166 336 192 361L146 354Z'));c.lineWidth=3.2;c.stroke(new Path2D('M134 304C150 320 168 338 192 361L146 351M140 328L172 346'))
 c.lineWidth=4;c.stroke(new Path2D('M210 322C218 346 206 366 186 372M230 308C242 346 232 376 196 388'))
 c.beginPath();c.ellipse(152,285,5,3,-.5,0,7);c.fillStyle=LINE;c.fill();c.restore()
 for(const [q,f]of [[32,'#4d8fae'],[25,'#a9c6d8'],[21,'#2f7ea3'],[12,'#eef3f5'],[5,'#1b2a4a']]){c.fillStyle=f;c.beginPath();c.arc(208,258,q,0,7);c.fill()}
 c.restore()
 // 黒いタコ。下は丘に隠れる。原図は幅200×高さ190
 c.save();c.translate(524,16);c.scale(2.35,2.35);c.lineJoin=c.lineCap='round'
 const ink='#211a19',arms=[['M112 92C88 96 66 92 46 74C36 64 30 44 42 36C54 30 64 38 62 48',12],['M110 100C86 112 60 110 40 96C28 88 20 78 12 82',10],['M116 104C98 126 72 128 50 120C36 116 26 122 22 132',10],['M122 106C118 130 104 146 88 152',10],['M130 104C134 130 134 146 126 164',10],['M136 98C152 112 158 132 176 134C190 134 196 142 194 150',11],['M136 104C146 128 152 150 166 160',9]]
 c.strokeStyle=ink;for(const [d,w]of arms){c.lineWidth=w;c.stroke(new Path2D(d))}
 c.fillStyle=ink;c.save();c.translate(136,46);c.rotate(.2);c.beginPath();c.ellipse(0,0,39,43,0,0,7);c.fill();c.restore();c.fill(new Path2D('M106 66C104 86 104 100 112 110L140 108C148 96 156 80 164 70Z'))
 // タイルの目地
 c.strokeStyle='#8b8380';c.lineWidth=1.1;c.globalAlpha=.5
 for(const [d,w]of arms){c.save();c.lineWidth=w*.55;c.lineCap='butt';c.setLineDash([1.1,5.2]);c.stroke(new Path2D(d));c.restore()}
 c.globalAlpha=.28;for(let i=0;i<46;i++){const a=seeded()*6.283,q=Math.sqrt(seeded()),x=136+34*q*Math.cos(a),y=46+37*q*Math.sin(a),b=seeded()*3.14;c.beginPath();c.moveTo(x,y);c.lineTo(x+7*Math.cos(b),y+7*Math.sin(b));c.stroke()}
 c.restore();c.globalAlpha=1
}
// 壁の面: 409番の立ち位置からの向きと仰角を、トイレ棟の西の壁（X=83.64-0.0879×(Z+130.12)）へ落とした位置と大きさ。
// 高さは、魚は壁の上端から約0.7m下、タコは壁の足元から約0.6m上（409番で測った比）
const spots=[
 {z:-124.41,y:1.92,wide:.34,high:.307,px:[16,16,483,437]},
 {z:-129.90+(100-136)*.0044,y:.56-(95-46)*.0044,wide:200*.0044,high:190*.0044,px:[524,16,994,462]}
]
// 図の座標（hill-rooms.js と同じ）。西の壁は v=212 が中心で厚さ14.6cm。外の面のすぐ前に置く。
const M=[71.2760415,-112.202827,.00451563765,-.0505671531]
export function hillTiles(scene,light){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512
 const c=record(canvas);if(!c)return
 drawTiles(c)
 const tex=new T.CanvasTexture(canvas);tex.anisotropy=8
 const P=[],U=[],I=[],l=Math.hypot(1,.0879),nx=-1/l,nz=-.0879/l
 for(const {z,y,wide,high,px:[a,b,d,e]}of spots){
  const n=P.length/3,v=210.40,u=(z-M[1]-M[2]*v)/M[3],X=M[0]+M[2]*u-M[3]*v,Z=z
  for(const [s,t]of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){P.push(X+nz*wide*s,y+high*t,Z-nx*wide*s);U.push((s<0?a:d)/1024,1-(t<0?e:b)/512)}
  I.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const m=follow(light.material(10,tex,[1,1,1]),tex);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4
 const o=new T.Mesh(g,m);o.name='休憩所4・西の壁のタイル絵';o.position.y=LEVEL;scene.add(o);return o
}
