import {fixedPrint} from './static-memory.js'
// 55-1 北面。会場点群06OC95992C・06OC95993Cの壁面に限って読み取った彩色の境界。
// COOK《WORLD EXPO 2025》。x は東から西、y は高さ5mから下へ、ともに10cm単位。
// 実物に倣い絵の面だけを描く。窓・出入口・庇とフードは立体のまま残す。
import * as T from './lib/three.module.min.js'

function northWall(g){
  const ink='#292339',milk='#fcf8fa',pale='#dee5f1',red='#ee2833',sky='#009dec'
  const gradient=(x,y,a,b,...cs)=>{
    const v=g.createLinearGradient(x,y,a,b)
    cs.forEach((c,i)=>v.addColorStop(i/(cs.length-1),c))
    return v
  }
  const line=(d,c=ink,k=.47)=>{
    g.strokeStyle=c;g.lineWidth=k
    g.stroke(typeof d==='string'?new Path2D(d):d)
  }
  function draw(c,d,s,k=.42){
    const path=typeof d==='string'?new Path2D(d):d
    if(c){g.fillStyle=c;g.fill(path,'evenodd')}
    if(s)line(path,s,k)
  }
  function oval(x,y,w,h,c,s=null,a=0,t=.45){
    const p=new Path2D()
    p.ellipse(x,y,w,h,a,0,2*Math.PI)
    draw(c,p,s,t)
  }
  function move(x,y,k,angle,fn){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);fn();g.restore()
  }
  g.lineCap='round'
  g.lineJoin='round'
  g.fillStyle=gradient(0,-34,0,50,'#746b71','#595057','#4d454a','#3a353e')
  g.fillRect(-2,-36,530,90)
  // 地上の大文字。縦画は4.8〜5.6目盛。角の外周と内周の半径を分ける。
  const paint='#efece5'
  function bowl(x,y,w,h,rad,r,stem=5){
    const p=new Path2D()
    p.roundRect(x,y,w,h,rad);p.roundRect(x+stem,y+stem,w-2*stem,h-2*stem,r)
    draw(paint,p)
  }
  function word(x,d){move(x,0,1,0,()=>draw(paint,d))}
  const ePath='M15 4.6H4Q1 4.6 1 8V40Q1 44.6 4.8 44.6H15Q17.8 44.6 17.8 42T15 39.3H6.1V26H12.7Q15.4 26 15.4 23.4Q15.4 20.9 12.7 20.9H6.1V10H15Q17.5 10 17.5 7.3Q17.5 4.6 15 4.6Z'
  const digit2='M2.9 15Q0 15 0 12V10Q0 4.6 6.7 4.6H12.7Q19.6 4.6 19.6 11.5V16.7Q19.6 19 16.5 23.1L5.6 36.7V39.2H16.6Q19.5 39.2 19.5 41.8T16.5 44.6H3.2Q0 44.6 0 41.6V36Q0 34.1 2.4 30.8L13 17.3Q14.1 16 14.1 14V12.4Q14 10 11.6 10H7.5Q5.4 10 5.4 12V12.6Q5.4 15 2.9 15Z'
  word(0,'M36.4 8C35.9 3.4 41.1 3.4 41.6 7L45.1 32.4L50 7Q50.5 4.6 53 4.6Q55.5 4.6 55.9 7L60.9 32.4L65.1 7Q65.6 3.1 70.1 5.3Q71 6.2 70.6 8.8L64.2 42Q63.9 44.7 60.6 44.7Q57.6 44.7 57.2 41.8L53 20.8L48.6 41.9Q48 44.7 45 44.7T41.4 41.9Z')
  bowl(81.8,4.6,19.1,40,6.1,2.2,5.1)
  word(113.7,'M0 42.5V8Q0 4.6 4.1 4.6H13Q20 4.6 20 11.3V19.8Q20 25 14 26.6L20.5 41Q22 44.6 18.1 44.6Q16 44.6 15 42.4L8.4 27H5.7V42Q5.5 44.6 2.7 44.6T0 42.5ZM5.7 10V21.6H11.7Q14.4 21.6 14.4 18.8V12.9Q14.4 10 11.6 10Z')
  word(229.1,ePath)
  word(257,'M1.5 9C-1 3.7 5 3 6.6 6.7L11.6 16.4L17 6.1C19.3 2.8 23.7 5.1 22 8.7L14.8 23.3L23.1 40.7C25.2 44.4 19.6 46.4 17.8 42.9L11.5 30.1L5.6 42.6C4.3 46.5 -1.6 44.3 .1 40.7L8.4 23.4Z')
  word(288,'M0 42.6V8Q0 4.6 4.1 4.6H12.8Q20 4.6 20 11.9V21.3Q20 28.2 12.8 28.2H5.4V42Q5.4 44.6 2.7 44.6T0 42.6ZM5.4 10V22.7H11.5Q14 22.7 14 19.8V12.8Q14 10 11.4 10Z')
  bowl(318.6,4.6,19.8,40,6.3,2.25,5.35)
  word(374.8,digit2)
  bowl(404,4.6,19.3,40,6.1,2.15,5.1)
  word(434.48,digit2)
  word(463.7,'M3.9 4.6H17Q20 4.6 20 7.4T17.3 10H6.1V20.2H12.8Q20 20.2 20 27V37.7Q20 44.6 12.9 44.6H5.6Q0 44.6 0 39V35.4Q0 30.4 5.3 32.5L5.5 37Q5.5 39.2 8.6 39.2H11.8Q14.5 39.2 14.5 36.6V28.7Q14.5 25.8 11.4 25.8H3.8Q.4 25.8 .4 22.6V8Q.4 4.6 3.9 4.6Z')
  // 目とハイライト、小さな花、蝶は各位置で外形、向きと重なりを変える。
  function eye(x,y,k,a,open=true){
    move(x,y,k,a,()=>{
      oval(0,0,6.7,8.2,milk,ink)
      if(open){
        oval(2.5,-1.2,2.9,4.1,ink)
        oval(1,-.8,1.28,1.28,milk)
      }else line('M2 -1C3 -4 5 -3 5 .95',ink,1.55)
    })
  }
  function nose(x,y,k,c){
    move(x,y,k,-.26,()=>{
      oval(0,0,5.1,3.25,c,ink);oval(1,-1,2.1,1.26,milk)
    })
  }
  function flower(x,y,k,c,d,heart,a=0,n=8,stem=false){
    move(x,y,k,a,()=>{
      if(stem){
        draw('#7cbd24','M-.3 2L1 14Q.6 8 -5.1 7Q-2 5 .3 8Q4 4.5 6 6Q4 8.5 1.1 8.5L1.9 15H.5Z','#378342',.14)
      }
      for(let j=0;j<n;j++){
        move(0,0,1,6.283185*j/n,()=>{
          draw(gradient(0,-5.9,0,.6,c,d),'M0 -.6C-4.5 -4.3 -1.4 -6.6 .5 -6Q3.9 -5.2 0 -.6Z')
        })
      }
      oval(0,0,2.62,2.62,heart)
      oval(0,0,1.85,1.85,milk)
      oval(0,0,1.12,1.12,d)
      oval(.18,-.4,.32,.32,'#ffe8af')
    })
  }
  function butterfly(x,y,k,c,a){
    move(x,y,k,a,()=>{
      for(const side of [-1,1]){
        g.save();g.scale(side,1)
        draw(c,'M0 0Q.1 -4.2 4 -5Q6 -2.5 2.9 -.5Q5.8 2.2 2.6 2.7Q.7 1.8 0 0Z',ink,.43)
        line('M0 .3Q1.9 -2.7 4.2 -3.6M.4 .2L3.1 -.5M1.2 -.5L2.6 1.7',ink,.21)
        for(let j=0;j<4;j++)oval(4.13-j*.25,-3.1+j*.91,.23,.25,milk)
        g.restore()
      }
      line('M0 1V-2L.6 -3M0 -2L-.8 -3',ink,.3)
    })
  }
  // 東の端の黄色面、折れた入口の左、花と蝶。
  draw(gradient(0,24,31,44,'#ffbc2a','#ffca39','#c87825'),'M0 48V17Q3 1 12 5Q20 7 22 13Q33 16 32 31Q31 44 21 50H0Z',ink)
  line('M3 18Q2.5 13 7.2 14.2',ink,1)
  eye(22.6,19.8,.98,-.37,false);eye(14.1,22.4,1.12,-.33,false)
  nose(25.6,26.6,1,'#70372b')
  draw(milk,'M5 31Q12 40 25 35.8Q18 47 9 44Q.7 41.6 5 31Z',ink,.66)
  draw('#d4d3df','M5 31.6L8.1 34.5L3.8 40Q2.9 36.3 5 31.6M12.4 36.6L9.5 44L8.5 43.7L11.1 36.4Z')
  line('M3.5 39L8.2 34.2M9.6 44L12.4 36.4M17.4 43.8L18.5 37M4 30.8L6 30.8M23.2 36.2L26.5 35.2')
  flower(31,43.7,.89,'#cf1649','#1555ac','#be1e39')
  flower(36.2,44.8,.78,'#0ab6d5','#08739e','#ec9f10',-.14,6)
  flower(43.4,39,.86,'#1eb0d2','#5fdbe1','#f5ae14',0,8,true)
  flower(65.1,28.6,.91,'#fada2d','#029cd2','#ef9728',-.7,8,true)
  move(74.7,23,.92,.28,()=>{
    draw('#54ae37','M-1 1L-1 19H-.2L.2 3Q2 9 2.8 3L3 1Q-1 4 -3 0Z')
    for(let i=0;i<5;i++)oval(-.9+(i-2)*2.7,-2.9+Math.abs(i-2)*.85,1.96,5.07,i%2?'#f77832':'#ff9963',null,-1.2+i*.63)
    oval(0,1.2,4.11,1.2,'#f8ad34')
  })
  flower(80,35.3,1.62,'#0083c6','#0076c9','#e12554',-.4,8,true)
  flower(60,45.3,.72,'#ff938a','#df263b','#ffe4ba',.25,6)
  flower(70.9,41.1,1.31,'#fc3934','#ffcc00','#015c98',.14,8)
  flower(56.4,46,.4,'#ec5b3d','#ffc61c','#ff8b2f')
  butterfly(107.7,20.3,1.26,'#ff9626',.42)
  flower(100.7,42,.85,sky,'#f23351',milk,0,10,true)
  flower(105.8,37,1.26,'#0192d7','#97d2eb',milk,.48,7,true)
  flower(112,29,.98,'#25d0f5','#fdad1b','#ef6234',.1,7,true)
  flower(115.3,39,1.05,'#57b7ff','#0059c7','#0167ad',0,9,true)
  flower(123.7,26,1.03,'#ffdf2a','#ea7b24','#f7264a',-.18,8,true)
  // 黄と緑の帽子と、その背後の赤青。L、D は絵より手前。
  draw(gradient(123,7,161,49,'#ff4535','#ffcc4b'),'M104 54Q114 29 138 5L169 -2L185 35L165 51Z',ink)
  draw('#dd342f','M116 46L141 15L135.3 32Z')
  draw('#16a644','M121 50L131 40Q127 37 126 29L118.8 49.6Z')
  function cap(){
    draw('#e8eef4','M0 4C-4 3 -3 -1 0 -1C-.5 -3 2 -4 3 -3C5 -6 7 -6 9 -5C10.5 -7.4 14.8 -6 14.8 -3C17 -3 17.3 1 15 2L13 6H1Z',ink,.5)
    draw(milk,'M0 4L1 1Q8 -1 14.5 .6L13 6Q5 4.4 0 5Z',ink,.45)
    line('M3 4L3 1M6 4L6 .3M9.5 4.8L9.5 .1M12.4 5.2L12.7 .9')
  }
  move(132,9,1,-.55,cap)
  draw(gradient(150,10,173,44,'#ffdf31','#fcef33','#a6c72b'),'M136 8L149 2Q153 -.2 161 6Q176 12 177 23L173 35L165 47L138 45Q151 27 136 8Z',ink)
  draw('#279748','M145 2L167 -10L177 -10L151 6Z')
  function shineEye(x,y,k){
    move(x,y,k,.67,()=>{
      oval(0,0,6,7,'#eff8fb',ink)
      oval(.25,-1.6,5.1,5.2,'#183363',ink)
      oval(-1.1,-3.4,1.7,2.1,milk)
      oval(2.2,.06,1.1,1.3,milk)
      oval(3.1,-2.8,.7,.71,milk)
    })
  }
  shineEye(167.2,11,.76);shineEye(158.6,17.5,1.02)
  nose(168.5,21.4,1.14,red)
  draw(milk,'M152.4 32.2L161 30.1Q157.1 36.6 152.4 32.2Z',ink)
  line('M150.7 32.5L164 29.3M154 34L155.5 37M158 34L161 37M161 33L164.8 34.8')
  draw('#0693c5','M175 43Q177 33 185 26L178 10L210 6Q227 8 219 27L221 50L175 51Z',ink)
  draw('#045496','M190 50L201 34L202 50M210 46L216 34L213 50Z')
  for(const [x,y,k] of [[185,12,9],[192,6,6.5],[201,4,6.2],[211,10,7.2],[216,16,4.4],[218,23,5.1],[211,31,6.7],[202,33,7.9],[192,32,5.8],[183.4,26.9,5.7],[181.8,19,6.1]])oval(x,y,k,k,'#d7183f')
  for(const [x,y,k] of [[201.4,3.3,3.2],[218.2,22.8,3.05],[182.5,27.3,2.7]]){
    oval(x,y,k,k,milk);oval(x+1,y-.7,k*.38,k*.43,ink)
  }
  draw('#108bd1','M185 19L193 12L201 15L207 12.8L214 18Q212 27 202 29L195 27Z')
  draw(milk,'M191.9 18Q200 22.6 204.6 17.5Q204 30 191.9 18Z',ink)
  word(147,'M0 7C0 3.6 5.7 3.6 5.7 7V39.2H17.7Q20.3 39.2 20.3 42T17.8 44.6H4.4Q0 44.6 0 41Z')
  // WORLD末尾のDはOと異なり、左上の肩が狭く縦画に続く。左下は他の層が重なり従来の丸み。
  {
    const d=new Path2D()
    d.roundRect(175.1,4.6,20.4,40,[1.65,6.85,6.2,6.2])
    d.roundRect(180.7,10,9.3,29.25,[.62,2.46,2.2,2.2])
    draw(paint,d)
  }
  flower(168,47,.47,'#fc9024','#f54624',milk,0,5)
  flower(178,44.4,.88,'#f43136','#f93118',milk,.7,6)
  flower(175,47.7,.53,'#ffbe25','#ff851c',milk,.2,6)
  move(224.8,38.2,.91,.1,()=>{
    oval(0,0,4.2,4.9,'#ffbc12',ink)
    draw('#ff6620','M-5 0L4 1Q3 4 .2 4Q-2 4 -5 0',ink)
    line('M-2 -2L-1 -2M2 -2L2.7 -2')
    draw('#81b11f','M0 4Q2 1 6 2L.8 5V18H0V5L-6 2Q-2 1 0 4Z')
  })
  flower(232.1,47,1.02,'#36caeb','#deeaf2',milk)
  butterfly(257.9,18,1.13,'#0ab5fb',-.3)
  flower(248.8,32.7,1.15,'#ffe629','#ef8221','#f23323',.44,10,true)
  flower(246,44.3,1.08,'#0ba5f3','#b8d6fa',milk)
  flower(252.7,44.8,1.47,'#ec222e','#cc1349','#147cba',-.28,7)
  flower(261.1,38.6,1.21,'#7dd9f5','#088fd9',milk,.13,8)
  flower(260.7,45.2,.92,'#038bd3','#0479c0','#ffca2f')
  line('M261 51Q270 35 276 50M267 45L266 30L268 42L273 34L271 44L280 44',ink,.75)
  oval(268,37,1.54,3.1,'#096fc9',ink,-.51)
  oval(273.7,35.6,1.72,3.4,'#e42432',ink,-.56)
  flower(285.5,26.9,1.38,'#ff644b','#ff9b2f','#ffae21',.13,8,true)
  flower(284.7,37.8,1.31,'#0192e4','#ffce29','#e54222',-.15,8,true)
  // 緑とグレーの面は連窓の高さで重なりが変わる。
  draw(gradient(306,31,344,22,'#66eba2','#118447','#087532'),'M297 50L300 26Q305 7 321 14L335 3L341 8L350 18L346 33L353 50Z',ink)
  draw('#a6ef7a','M310 50Q310 25 299.5 26L302.7 17Q308 10 315 14L320 49Z',ink)
  draw('#39974d','M319 18Q326 11 335 1L337 -4L347 -7L343 5L331 20Z',ink)
  draw('#60ce79','M327 12L338 -2L337 4Z')
  oval(308,18,1.04,1.17,ink);oval(313.4,17.6,1,1.21,ink)
  line('M310 21Q312 23 314 20M307 23L308.4 37')
  oval(317.9,7,7.36,6.64,'#a2c03b',ink)
  oval(319.7,5.3,2.25,2.7,milk,ink)
  oval(320.5,4.6,1,1.11,ink)
  oval(326.9,10.3,4.76,5.08,milk,ink)
  oval(328.3,9.4,1,1.13,ink)
  oval(318.7,34,6.2,7.05,'#77d985','#074935',.19,.75)
  line('M317 30Q319 34 314 36M321 32L321 36Q319 38 319 35M314.6 38Q319 42 323 38','#096e40',.6)
  line('M332 29Q338 31 335 43M338 29Q342 42 345 36','#065e3c',.5)
  draw(gradient(342,23,381,35,'#a0aacc','#7c889e','#4b5367'),'M344 50Q339 46 339 40Q340 36 344 33L346 21Q348 15 353 14L354 10Q359 11 361 13Q368 9 374 13Q390 23 382 39L375 50Z',ink,.62)
  draw('#b5bfd2','M342 37Q341 17 346 19C350 18 354 25 353 34L350 48L345 50L349 34Q349 21 346 29L345 41Z',ink,.52)
  draw('#1e2030','M360 30Q370 37 380 28Q382 44 373 50L370 42Q367 34 358 35Z')
  draw('#8d9aab','M356 50L359 35Q372 36 372 50Z',ink)
  eye(370.2,18.2,.94,-.54,false)
  eye(362,20.8,1.12,-.84,false)
  line('M356 18C355 14 359 14 360 16M366 14Q365 10 370 12.4',ink,.99)
  nose(372,25,1.04,'#2b2b3c')
  line('M356 29Q370 38 376 30',pale,.38)
  oval(376.7,21.2,.43,.46,ink);oval(378.5,22.5,.36,.4,ink)
  flower(387.3,46.2,.98,'#e61d38','#ca132c','#f96236',.42,8)
  flower(394.1,44,1.14,sky,'#73dfe8','#ffc253',.2,9)
  flower(402.7,34.7,1.09,'#03aae7','#ffb015','#f8242f',.41,7,true)
  flower(404.9,44.3,.88,'#ec173a','#de1927','#f32732',.34,6)
  butterfly(399.4,25.6,1.08,'#1b7bd7',-.28)
  // 西端の二色とスプレー缶
  move(419.2,14.3,1.31,-.47,cap)
  draw(gradient(413,17,445,45,'#138a4f','#31ab54','#267d41'),'M413 49Q418 33 416 22Q416 15 435 9Q439 5 442 10Q459 16 461 33L457 49L453 51Z',ink)
  draw(gradient(432,25,452,34,'#d3b93a','#ffde31','#b6b029'),'M424 36L420 46L413 49L418 36Q410 31 415 28Q419 25 425 33L434 27L431 15Q436 15 442 13Q454 15 460 32Q448 39 437 29L437 43L430 40Z',ink)
  line('M416 36Q413 28 420 31Q423 33 423 37M418 37Q418 31 421 34L420.9 37')
  line('M442 18Q444 13 448 15',ink,.83)
  eye(453.3,23.3,1.06,-.56,false);nose(463,30.5,.88,'#2ea133')
  draw('#27212d','M436 29Q448 37 461 35L457 49L449 51L438 45Z')
  draw('#f20c30','M442 40Q453 35 455 49H443Z')
  draw(milk,'M420 51Q420 37 428 38C431 32 451 37 449 44Q449 46 446 47L446 52',ink,.9)
  draw('#c7cbd7','M423 51L427 41Q434 47 445 45L443 51Z')
  line('M428 40Q431 46 448 45',ink,.68)
  move(440,31.8,1,.18,()=>{
    draw('#ed152b','M-6 6L-4 0L-2 -1H2L4 0L6 6Q1 9 -6 6Z',ink,.72)
    draw('#ebebe9','M-6.3 5.9Q0 7.8 6 5.9L6.3 7.7Q1 9.4 -6.6 7.6ZM-2.7 .4L-2.4 -2.1L-1.5 -2.1V-5H1.4V-2.1H2.1L2.3 .4Z',ink,.57)
    line('M-2.1 -1.9H2.2',ink,.35)
    oval(1,-3.4,.5,.52,ink)
  })
  draw('#eceef6','M469 27L469 24L472 23L472 20L476 20L477 25Q479 25 479 29L482 43L468 43Z',ink)
  draw(red,'M468 33Q474 33 481 31L482 40L467.5 40Z',ink)
  line('M469 27Q473 28 479 26M469 30Q474 31 480 29M471 24L477 24')
  draw('#ebf1f7','M465 47L464 39Q467 39 467 36Q465 34 467 33Q466 28 470 30Q472 32 469 34Q471 37 468 40Q469 43 475 43Q484 42 485 39L484 45L478 49Z',ink)
  oval(479,36.9,3.6,2.83,milk,ink,-.23)
  draw(gradient(490,25,512,37,'#70d7fb','#19b5f2','#0482d3'),'M484 50Q477 36 480 26Q483 14 496 11L507 5Q512 4 512 11L520 13L524 18L524 50Z',ink)
  draw('#0374d3','M504 17Q514 10 516 14L509 27L513 33Q505 33 500 28Z')
  eye(503.3,22.3,1.05,.32,false);eye(495.3,18.4,.96,.44,false)
  line('M492 20Q492 16 496.4 16.1M498.3 24Q499 20.7 501 20.7',ink,1.63)
  nose(491.3,25,.99,'#087dc7')
  const mouth='M485 44C484 30 499 28 510 40Q498 39 485 44Z'
  draw('#191b29',mouth,ink)
  draw(milk,'M487.4 36Q491.9 31.2 500.5 33.3Q494 39.8 487.4 36Z',ink)
  draw('#e12b38','M500.6 39.5Q504.7 32.1 509.7 40Z',ink)
  draw('#54c9ee','M507 51L510.4 41Q513 37 513 43L511 50Z',ink)
  for(const [x,y] of [[508.4,30],[509.4,29.3],[509.7,30.8]])oval(x,y,.27,.27,ink)
  flower(467.5,45.3,1.03,'#1daddf','#a0dcf3',milk,.35,7)
  // 上の壁。横長の連窓の左で三角に降り、右側で白い星と手に接する。
  const bands=[
    'M132 5Q192 -48 314 -25Q195 -48 135 7Z',
    'M135 7Q195 -48 314 -25Q195 -46 139 9Z',
    'M139 9Q195 -46 314 -25Q198 -44 144 10Z',
    'M144 10Q198 -44 314 -25Q205 -42 149 11Z',
    'M149 11Q205 -42 314 -25Q210 -40 155 12Z'
  ]
  const colors=['#ffd948','#ff9644','#98cefa','#1273cc','#59c769']
  g.save()
  g.clip(new Path2D('M124 7L153 2.8V-7H353V-34H124Z'))
  bands.forEach((d,i)=>draw(colors[i],d));g.restore()
  for(const [x,y,s]of [[141,-12,.7],[147,-10,.37],[167,-19,.53],[221,-30,.3],[213,-6,.32],[261,-22,.32],[280,-21,.28],[291,-24,.56],[293,-22,.3],[295,-25,.26],[300,-21,.29]]){
    move(x,y,s,0,()=>draw(milk,'M0 -3L1 -1L3 0L1 1L0 3L-1 1L-3 0L-1 -1Z'))
  }
  draw('#a9b5cc','M316 -6Q315 -17 325 -17L325 -28Q330 -35 334 -29L339 -20Q347 -19 352 -4Z',ink)
  draw('#f1eff7','M317 -25Q314 -23 314 -26Q315 -30 319 -31Q323 -34 326 -32Q330 -31 331 -25L336 -16Q339 -14 340 -5H317Q316 -8 312 -8Q309 -10 312 -13L315 -14Q314 -17 319 -16L325 -14Q323 -20 321 -25Z',ink)
  draw(ink,'M322 -25L325 -26L329 -17L324 -15Z')
  for(let j=0;j<3;j++)line('M'+(322+j)+' '+(-23+2*j)+'l3.4 -1','#bac4d6',1)
  draw(red,'M324 -18L328 -19.5L328.9 -17L325 -15.6Z')
  line('M314 -11Q318 -12 320 -9M313 -14Q319 -15 323 -11M317 -25L319 -27M321 -30L322 -31',ink,.37)
}

// 既存の面を開口で切り欠いた後に、同じ頂点へ測量基準の座標を付ける。
export function paintedFace(shape,light,group,far=false){
  const pos=shape.attributes.position,uv=shape.attributes.uv
  for(let i=0;i<pos.count;i++)uv.setXY(i,(26.5+pos.getX(i))/52.5,(pos.getY(i)+.1)/8.6)
  const tex=new T.Texture()
  function prepare(){
    const c=document.createElement('canvas')
    const small=far||light.uniforms.shadow.value.image.width<=2048
    c.width=small?2048:3968
    c.height=small?336:650
    const g=c.getContext('2d',{alpha:false})
    g.scale(c.width/525,c.height/86);g.translate(0,35)
    northWall(g)
    tex.image=c;fixedPrint(tex);tex.needsUpdate=true
  }
  tex.anisotropy=4
  const paint=light.material(0,tex,[1,1,1])
  const marker='float power=duration();'
  // 北側は舗装からの拡散反射を受ける。青色をガラスとみなす判定はこの絵だけ外す。
  paint.fragmentShader=paint.fragmentShader
    .replace('float glass=smoothstep(.015,.115,b)*(1.-abs(n.y));','float glass=0.;')
    .replace(marker,`
      float reflectedE=(1.-after)*(1.-dusk*.697)*(1.-.87*direct);
      result+=base*vec3(.40,.372,.47)*(.72+.30*occ)*reflectedE;
      float power=duration();`)
  for(const obj of group.children){
    if(!obj.isInstancedMesh||obj.material.uniforms.kind.value!==0)continue
    // 88-0・87-3の連窓の西側に鉄骨の映り込み。北面は消灯を断定せず夜間の加灯をしない。
    obj.material.fragmentShader=obj.material.fragmentShader.replace(marker,`
      float upperH=step(4.4,P.y);
      vec2 face=vec2(.28472881,-.95860811);
      vec2 reflectedHall=reflect(-view,n).xz;
      float k=dot(reflectedHall,face.yx*vec2(1.,-1.));
      float run=dot(P.xz-vec2(323.63554,185.30034),face.yx*vec2(1.,-1.));
      float span=abs(dot(n.xz,face));
      float bounce=smoothstep(-.43,.42,k);
      vec3 openSky=mix(vec3(.34,.33,.36),vec3(.71,.753,.804),bounce);
      float skyOrRoof=smoothstep(.27,.61,k+.039*run);
      float support=abs(fract(.92*run+6.6*k)-.5);
      float mullion=(1.-smoothstep(.012,.05+fwidth(support),support))*(1.-smoothstep(.015,.18,fwidth(support)));
      vec3 facing=mix(openSky,vec3(.25,.217,.241)+.285*mullion,skyOrRoof);
      vec3 lower=mix(vec3(.43,.45,.56),vec3(.7,.6,.53),(1.-smoothstep(-12.,-5.,run)));
      float influence=(1.-after)*(1.-dusk*.55)*span;
      result=mix(result,mix(lower,facing,upperH),influence*.87);
      float power=duration();`)
  }
  const m=new T.Mesh(shape,paint)
  m.name='E52 北面の彩色・窓まわり'
  m.onBeforeRender=(_renderer,_scene,_camera,_geometry,mat)=>{
    if(mat===paint&&!tex.image)prepare()
  }
  return m
}
