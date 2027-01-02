import {pen2d} from './ext-l-ink.js'
// 公式 Hikari-33/34。西と東で同じ表題、手をつなぐ親子、和文7行と英字7行、右の三つの図。
export function guardianPage(scale){
 const page=document.createElement('canvas')
 page.width=Math.round(768*scale);page.height=Math.round(1080*scale)
 const c=pen2d(page,{alpha:false})
 c.scale(page.width/768,page.height/1080)
 const ink='#1e2932'
 function box(x,y,w,h,r,color,stroke=0){
  c.beginPath();c.roundRect(x,y,w,h,r)
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
  else {c.fillStyle=color;c.fill()}
 }
 function label(s,x,y,w,h,weight=670,color=ink,english=false){
  c.save()
  c.textAlign='left';c.textBaseline='alphabetic'
  c.font=weight+' 100px '+(english?'Arial, sans-serif':'"Hiragino Sans", "Yu Gothic", sans-serif')
  c.fillStyle=color
  const m=c.measureText(s)
  c.translate(x,y)
  c.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  c.fillText(s,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
  c.restore()
 }
 box(0,0,768,1080,0,'#0c4978')
 box(30,30,708,1007,1,'#fcfcfb')
 box(85,120,602,61,31,'#0474a8')
 label('保護者の方へ',252,133,258,36,740,'#fff')
 label('Dear Parents and supervisors',183,201,396,23,545,ink,true)
 label('6',417,281,20,21)
 label('歳以下のお子様には',441,281,205,21)
 label('必ず保護者の方が',417,323,185,21)
 label('付き添ってください。',417,362,192,20)
 label('Children under 6 years old',413,406,232,18,560,ink,true)
 label('must be accompanied',413,429,191,14,560,ink,true)
 label('by parents or supervisors.',413,448,228,17,560,ink,true)
 c.lineJoin='round';c.lineCap='round'
 function pen(s,w=3.4,col='#3a444d'){
  c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(s))
 }
 // Hikari-34の親子。親のポニーテール、耳、手をつないだ子の頭と腕。
 pen('M263 329Q256 322 265 308Q269 286 296 286Q320 285 322 310Q325 324 315 331L307 323Q299 322 298 313Q290 319 273 318L264 330M268 318Q265 339 280 343L289 343Q296 344 298 334M269 315Q275 307 282 313Q285 305 297 305M305 289Q320 275 330 285Q341 290 336 304Q331 317 352 329Q327 350 321 319M291 335L291 346M309 329L309 337')
 pen('M263 461Q268 411 266 390Q253 397 238 409L223 423L211 405Q225 398 233 387Q247 379 256 360Q265 344 293 338Q314 333 321 358Q335 392 328 462M238 409Q252 385 272 382M222 400L232 414')
 pen('M151 430Q143 428 147 411Q150 392 167 394Q175 389 184 398Q199 408 184 431Q175 440 160 435L153 444M151 429Q167 420 170 408Q174 417 187 415M145 462Q151 440 168 436Q185 432 197 418L205 423Q207 418 212 410M212 418Q211 430 200 436Q196 442 184 444L181 462M213 406Q207 398 202 412Q196 412 197 420')
 pen('M85 505L679 505',2.4,'#647280')
 for(let j=0;j<3;j++){
  const y=556+142*j
  box(585,y,83,77,12,'#718491',2.8)
  pen('M577 '+(y-9)+'l15 15m0-15l-15 15',4.5,'#67402f')
 }
 return page
}
