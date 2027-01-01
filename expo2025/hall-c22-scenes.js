// C22 エジプト館の四面投影。会期中の360度映像 _xzOeSdN_D0 を壁面座標へ展開して位置を測り、線と面で描き起こした静止画。
// 写真・動画の画素は含まない。上段=北と東、下段=南と西。1mを115目盛り、横1918×縦483で描く。
import {pen} from './outline-pen.js'
import letters from './inside-type.js'
const tau=Math.PI*2,W=1918,H=483
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const trace=(c,p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
const poly=(c,col,...p)=>{c.fillStyle=col;trace(c,p);c.fill()}
const line=(c,col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
const oval=(c,col,x,y,a,b=a)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()}
function ramp(c,x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<s.length;i+=2)g.addColorStop(s[i],s[i+1]);return g}
// 光だまり。rgb は '255,240,60' の形。
function glow(c,x,y,a,b,rgb,k,add=true){
  c.save();if(add)c.globalCompositeOperation='lighter';c.translate(x,y);c.scale(1,b/a)
  const g=c.createRadialGradient(0,0,0,0,0,a);g.addColorStop(0,`rgba(${rgb},${k})`);g.addColorStop(.45,`rgba(${rgb},${k*.45})`);g.addColorStop(1,`rgba(${rgb},0)`)
  c.fillStyle=g;c.fillRect(-a,-a,2*a,2*a);c.restore()
}
// 石積み。面の中へ、むら・目地・欠けを重ねる。
function stone(c,p,fill,o={}){
  const xs=p.filter((_,i)=>i%2<1),ys=p.filter((_,i)=>i%2),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0
  const {seed=1,course=16,block=34,joint='rgba(24,10,2,.5)',edge='rgba(255,226,160,.16)',dark='40,16,2',light='255,220,140',mottle=1}=o,r=rng(seed*977+7)
  c.save();trace(c,p);c.clip();c.fillStyle=fill;c.fillRect(x0,y0,w,h)
  for(let i=0,n=Math.min(260,w*h/130*mottle);i<n;i++){const s=2+r()*r()*Math.min(w,30)*.5;oval(c,`rgba(${r()<.55?dark:light},${.05+r()*.13})`,x0+r()*w,y0+r()*h,s,s*(.35+r()*.5))}
  if(course)for(let y=y1-course*(.6+r()*.4),k=0;y>y0;y-=course*(.82+r()*.36),k++){
    line(c,joint,1.1,x0,y+r()*1.6,x0+w*.33,y+r()*1.6,x0+w*.66,y+r()*1.6,x1,y+r()*1.6);line(c,edge,.7,x0,y+1.7,x1,y+1.7)
    if(block)for(let x=x0+block*(r()-.3);x<x1;x+=block*(.7+r()*.7))line(c,joint,.9,x,y,x+r()*1.5-.7,y+course)
  }
  c.restore()
}
const amber=(c,x,w)=>ramp(c,x-w/2,0,x+w/2,0,0,'#2c1404',.14,'#7d4510',.42,'#d9962f',.62,'#c07c22',.86,'#6b390d',1,'#240f03')
// 開花形の柱頭を持つ円柱。下から照らされる。
function column(c,x,top,base,w,o={}){
  const {fill=amber(c,x,w),cap=.78,lit=.95,light='255,236,40',seed=x,foot=true,broken=false}=o,ch=cap?w*.92:0
  const y=top+ch,r=rng(Math.round(seed)*31+5)
  if(foot)stone(c,[x-w*.72,base-w*.1,x+w*.72,base-w*.1,x+w*.78,base+w*.16,x-w*.78,base+w*.16],ramp(c,x-w,0,x+w,0,0,'#3a1d07',.5,'#a86e25',1,'#2a1204'),{seed,course:0})
  const body=broken?[x-w*.5,y+w*.05,x-w*.2,y-w*.04,x+w*.12,y+w*.22,x+w*.34,y+w*.3,x+w*.46,y+w*.62]:[x-w*.44,y,x+w*.44,y]
  stone(c,[...body,x+w*.5,base,x-w*.5,base],fill,{seed,course:w*.72,block:0,mottle:1.5})
  if(cap){
    c.save();c.beginPath();c.moveTo(x-w*.44,y+1);c.quadraticCurveTo(x-w*.46,top+w*.34,x-w*cap,top+w*.1);c.lineTo(x-w*cap,top);c.lineTo(x+w*cap,top);c.lineTo(x+w*cap,top+w*.1);c.quadraticCurveTo(x+w*.46,top+w*.34,x+w*.44,y+1);c.closePath();c.fillStyle=o.capFill??ramp(c,x-w*cap,0,x+w*cap,0,0,'#5b300b',.3,'#c98a2c',.55,'#eebb52',.8,'#9a5d18',1,'#4a2508');c.fill();c.clip()
    for(let i=0;i<9;i++){const t=(i+.5)/9*2-1;line(c,'rgba(52,22,2,.45)',Math.max(.6,w*.02),x+t*w*.44,y,x+t*w*.5,top+w*.36,x+t*w*cap,top+w*.12)}
    line(c,'rgba(30,12,2,.55)',1,x-w*.5,y-w*.04,x+w*.5,y-w*.04);c.restore()
  }
  if(lit){c.save();c.beginPath();c.rect(x-w*.5,y,w,base-y);c.clip();glow(c,x+w*.06,base-w*.35,w*.72,(base-y)*.5,light,lit*.75);glow(c,x,base-w*.9,w*.42,w*.9,'214,255,150',lit*.35);c.restore()}
}
// 王の立像。高い冠、腕を下げ、腰布から足を前へ。
function king(c,x,top,h,o={}){
  const {fill=['#f0d9a6','#b98a4a','#5e3a18'],seat=false,turn=1}=o;c.save();c.translate(x,top);c.scale(turn*h/100,h/100)
  const g=ramp(c,-16,0,17,0,0,fill[2],.32,fill[0],.62,fill[1],1,fill[2]);c.fillStyle=g
  if(seat){
    poly(c,g,-15,46,15,46,17,98,-17,98);poly(c,fill[2],-14,60,14,60,14,63,-14,63)
    poly(c,g,-13,28,13,28,15,52,-15,52);poly(c,g,-10,52,-1.5,52,-2.5,94,-9.5,94);poly(c,g,1.5,52,10,52,9.5,94,2.5,94);poly(c,g,-12,92,12,92,13,99,-13,99)
    poly(c,g,-9.5,6,-6,0,6,0,9.5,6,12,30,6,31,5,20,-5,20,-6,31,-12,30);oval(c,fill[0],0,12,5.2,7.6);poly(c,fill[1],-1.4,20,1.4,20,1,28,-1,28)
    for(let i=0;i<6;i++){line(c,'rgba(60,30,6,.45)',.7,-10-i*.35,8+i*3.6,-6.4,8+i*3.4);line(c,'rgba(60,30,6,.45)',.7,10+i*.35,8+i*3.6,6.4,8+i*3.4)}
    line(c,'rgba(40,18,4,.6)',.9,-3,11.4,-1.2,11.6);line(c,'rgba(40,18,4,.6)',.9,3,11.4,1.2,11.6);line(c,'rgba(40,18,4,.45)',.8,-13,34,-9,49,-3,52);line(c,'rgba(40,18,4,.45)',.8,13,34,9,49,3,52)
  }else{
    poly(c,g,-3,0,2.6,0,4.4,5,3.8,12,-4,12,-4.6,5);poly(c,g,-6.4,10,6,10,6.8,16.5,-6.6,16.5)       // 冠
    poly(c,g,-6.8,16,6.6,16,9,28,4.4,29,-5,29,-9.4,28);oval(c,fill[0],0,20.6,4.2,5.6);poly(c,fill[1],-1.1,26,1.2,26,.8,32,-.8,32)
    poly(c,g,-13.5,29.5,-4,28,4,28,13.5,29.5,12.4,42,7.4,56,-7.4,56,-12,42);poly(c,g,-14,30,-10,31,-11,58,-14.4,58);poly(c,g,14,30,10,31,11,58,14.4,58)
    poly(c,g,-7.6,54,7.6,54,10.5,73,-9.5,72);line(c,'rgba(60,30,6,.5)',.8,0,56,3,72);line(c,'rgba(60,30,6,.5)',.8,-3,56,-4,71);line(c,'rgba(60,30,6,.5)',.8,4,56,7.6,72)
    poly(c,g,-8,71,-1,71,-2,96,2,99,-7,99);poly(c,g,1,71,8,72,7,95,12,99,2.4,99)
    line(c,'rgba(40,18,4,.55)',.8,-2.8,20,-1,20.2);line(c,'rgba(40,18,4,.55)',.8,2.8,20,1,20.2);line(c,'rgba(40,18,4,.4)',.8,-8,37,0,39.5,8,37)
  }
  c.restore()
}
// 羊頭のスフィンクス。頭を通路へ向けて伏せる。
function ram(c,x,y,s,turn,o='#c98d3c'){
  c.save();c.translate(x,y);c.scale(turn*s,s)
  stone(c,[-.2,-.34,1.42,-.34,1.46,0,-.26,0],ramp(c,-.2,0,1.4,0,0,'#c78a34',.5,'#8a5219',1,'#3c1d07'),{course:0,seed:3,mottle:0})
  c.fillStyle=ramp(c,0,-.95,0,-.3,0,o,.6,'#925a1e',1,'#452107');c.beginPath();c.moveTo(-.12,-.34);c.lineTo(.12,-.46);c.quadraticCurveTo(.12,-.68,.3,-.72);c.quadraticCurveTo(.8,-.7,1.1,-.74);c.quadraticCurveTo(1.42,-.7,1.36,-.34);c.closePath();c.fill()
  poly(c,ramp(c,-.2,0,.5,0,0,'#f0c56b',.6,'#a86c26',1,'#5b3110'),.02,-.4,.06,-.86,.18,-1.04,.36,-1.02,.48,-.86,.46,-.5,.34,-.4)
  poly(c,'#e8bc62',-.16,-.8,.1,-.98,.24,-.96,.16,-.74,-.12,-.68);c.strokeStyle='rgba(60,26,4,.7)';c.lineWidth=.05;c.beginPath();c.arc(.25,-.86,.13,-2.6,1.9);c.stroke();oval(c,'rgba(30,12,2,.8)',.0,-.85,.018)
  c.restore()
}
// 石畳。消失点(vx,vy)へ集まる縦目地と、手前ほど広い横目地。
function paving(c,x0,x1,y0,vx,vy,seed){
  const r=rng(seed);c.save();c.beginPath();c.rect(x0,y0,x1-x0,H-y0);c.clip();let y=y0,s=5
  while(y<H){const n=y+s,k=(n-vy)/(H-vy),q=(y-vy)/(H-vy);line(c,'rgba(16,5,2,.62)',.8+k*1.6,x0,n+r()*2,(x0+x1)/2,n+r()*3-1,x1,n+r()*2);line(c,'rgba(255,226,150,.13)',.8,x0,n+2.4,x1,n+2.4)
    for(let t=-1400+r()*90;t<1400;t+=70+r()*90)line(c,'rgba(16,5,2,.55)',.7+k*1.4,vx+t*q,y,vx+t*k+r()*2,n)
    if(r()<.9)for(let i=0;i<5;i++)oval(c,`rgba(${r()<.5?'30,10,2':'255,220,140'},.05)`,x0+r()*(x1-x0),y+s*.5,6+r()*18,s*.2);y=n;s*=1.33}
  c.restore()
}
const stars=(c,seed)=>{const r=rng(seed);for(let i=0;i<70;i++)oval(c,`rgba(210,205,190,${.25+.5*r()})`,r()*W,r()*225,.6+r()*.5)}

// 夜の神殿（映像104秒）。
function temple(c,row){
  c.fillStyle=ramp(c,0,0,0,H,0,'#28231f',.48,'#221c1a',.5,'#171110',1,'#120b08');c.fillRect(0,0,W,H);stars(c,104+row)
  const blue=(x0,x1)=>ramp(c,x0,0,x1,0,0,'#1e39b4',.35,'#4c78ff',.75,'#3558e2',1,'#1b2d92'),night={dark:'8,14,70',light:'150,180,255',joint:'rgba(4,8,44,.55)',edge:'rgba(170,190,255,.14)'}
  if(!row){
    c.fillStyle=ramp(c,0,345,0,H,0,'#2c3fb4',.35,'#6a4b9a',.7,'#a26a4a',1,'#a8712c');c.fillRect(0,345,1107,H);c.fillStyle=ramp(c,800,0,1107,0,0,'rgba(150,88,24,0)',1,'rgba(150,88,24,.95)');c.fillRect(800,345,307,H);c.fillStyle=ramp(c,0,0,170,0,0,'rgba(180,110,26,.9)',1,'rgba(180,110,26,0)');c.fillRect(0,345,170,H);c.fillStyle=ramp(c,0,350,0,H,0,'#7c4511',.5,'#c98a22',1,'#e6b32c');c.fillRect(1107,350,811,H);glow(c,1520,478,250,90,'255,236,50',.8);glow(c,60,470,190,60,'255,190,60',.4)
    paving(c,0,1107,350,553,300,21);paving(c,1107,1918,354,1517,300,22)
    stone(c,[145,236,250,236,250,292,145,298],'#6d543a',{seed:4});stone(c,[0,276,58,290,62,326,0,330],'#26409c',{...night,seed:5});stone(c,[922,312,952,306,1012,330,1010,352,926,350],'#2b48ab',{...night,seed:6})
    // 両脇の青い塔門
    stone(c,[262,106,358,106,360,354,240,354],blue(240,360),{...night,seed:7,course:19});stone(c,[358,108,384,116,394,346,360,354],'#141a4e',{...night,seed:8,course:19})
    stone(c,[732,98,828,98,850,356,730,352],blue(850,732),{...night,seed:9,course:19});stone(c,[704,112,734,98,732,352,722,346],'#131846',{...night,seed:10,course:19})
    poly(c,ramp(c,0,86,0,108,0,'#6f92ff',1,'#2a45bd'),243,88,356,88,376,100,358,108,258,108);poly(c,ramp(c,0,82,0,100,0,'#7a9bff',1,'#2a45bd'),850,83,734,85,704,108,732,99,832,99)
    for(const [x,y,d] of [[308,195,1],[762,192,-1]]){c.save();c.globalAlpha=.42;king(c,x,y,62,{fill:['#2440b4','#18308f','#142672'],turn:d});c.restore()}
    // 四本柱の祠
    poly(c,'#150a10',384,172,735,172,735,346,384,346);stone(c,[430,200,480,200,480,345,430,345],'#4b2c2c',{seed:11});stone(c,[600,200,660,200,660,345,600,345],'#48282a',{seed:12})
    stone(c,[482,180,594,180,594,348,482,348],ramp(c,482,0,594,0,0,'#7b4a26',.5,'#b87a3c',1,'#7a4822'),{seed:13,course:17})
    poly(c,'#0d1f86',514,222,563,222,563,338,514,338);poly(c,ramp(c,0,226,0,338,0,'#2f6dff',.6,'#1c46d6',1,'#4f8dff'),519,228,558,228,558,338,519,338);poly(c,'#0b1c78',530,252,550,252,550,328,530,328)
    for(const x of [402,470,606,681])column(c,x,176,344,22,{fill:ramp(c,x-11,0,x+11,0,0,'#3b1a24',.45,'#d59a86',.7,'#b06f58',1,'#38161e'),capFill:ramp(c,x-17,0,x+17,0,0,'#6b3a42',.5,'#d8a08c',1,'#532832'),light:'255,214,170',lit:.8})
    stone(c,[358,142,732,142,732,174,358,174],ramp(c,358,0,732,0,0,'#7a5cb0',.2,'#b9857e',.5,'#d19c70',.8,'#a97590',1,'#6a55b8'),{seed:14,course:0,mottle:2});line(c,'rgba(30,10,20,.6)',1.4,541,142,541,174);line(c,'rgba(30,10,20,.5)',1,452,142,452,174);line(c,'rgba(30,10,20,.5)',1,640,142,640,174);line(c,'rgba(255,220,200,.35)',1.2,358,143,732,143)
    glow(c,300,352,90,70,'70,110,255',.5);glow(c,790,352,90,70,'70,110,255',.5)
    column(c,103,150,424,82,{cap:0,broken:true,lit:1});column(c,1058,90,424,90,{lit:1})
    // 東：広間と、奥へ続く列柱
    poly(c,'#170d08',1296,190,1742,190,1742,356,1296,356);stone(c,[1330,206,1478,206,1478,356,1330,356],ramp(c,1330,0,1478,0,0,'#3a2210',.6,'#7a5230',1,'#4a2c14'),{seed:15});stone(c,[1562,206,1706,206,1706,356,1562,356],ramp(c,1562,0,1706,0,0,'#4a2c14',.4,'#7a5230',1,'#3a2210'),{seed:16})
    stone(c,[1396,196,1484,196,1484,214,1396,214],'#a38e78',{seed:17,course:0});stone(c,[1556,196,1640,196,1640,214,1556,214],'#a38e78',{seed:18,course:0})
    poly(c,'#0b0706',1478,196,1562,196,1562,340,1478,340);for(let i=0;i<6;i++){const d=38-i*5.4,t=206+i*8,b=332-i*8;for(const s of [-1,1]){c.fillStyle=ramp(c,0,t,0,b,0,'#e8e0da',.4,'#8b7a74',1,'#3b2a26');c.fillRect(1520+s*d-(4-i*.45)/1,t,7-i*.8,b-t)}}stone(c,[1508,248,1532,248,1532,288,1508,288],'#c2b7ae',{seed:19,course:8});poly(c,'#4a2a12',1484,340,1508,290,1532,290,1560,340)
    king(c,1452,230,130,{seat:true,fill:['#e9c691','#a56a35','#4c260f']});king(c,1589,230,130,{seat:true,fill:['#e9c691','#a56a35','#4c260f'],turn:-1})
    for(const s of [-1,1]){const m=v=>1517+s*(v-1517);column(c,m(1648),190,352,36);column(c,m(1724),190,346,38);king(c,m(1812),172,218,{fill:['#d9b377','#8d5b27','#3d1f0a'],turn:s});column(c,m(1774),164,378,50);column(c,m(1847),130,396,64)}
    stone(c,[1270,146,1312,146,1330,156,1712,156,1734,146,1764,146,1764,180,1724,190,1318,190,1270,180],ramp(c,0,146,0,190,0,'#dca13d',.4,'#b97a26',1,'#6d3f10'),{seed:20,course:0,mottle:2});for(const x of [1318,1390,1462,1530,1602,1668,1722])line(c,'rgba(40,16,2,.55)',1.2,x,152,x,190)
    column(c,1938,88,424,90)
  }else{
    c.fillStyle=ramp(c,0,340,0,H,0,'#75410f',.45,'#c5851f',1,'#e8b32e');c.fillRect(0,340,W,H);glow(c,180,350,230,90,'28,44,134',.95,false);glow(c,960,350,210,100,'20,28,92',.95,false);glow(c,560,476,230,90,'255,238,60',.75);glow(c,1522,470,260,100,'255,232,60',.5)
    paving(c,0,1107,346,560,292,31);paving(c,1107,1918,330,1522,288,32)
    stone(c,[160,14,216,14,223,346,148,346],ramp(c,150,0,222,0,0,'#2e3d9c',.35,'#8f93d8',.7,'#6d6fc0',1,'#2a2f7c'),{...night,seed:33,course:0,mottle:1.4});stone(c,[820,238,960,238,958,276,900,282,824,300],'#8b714c',{seed:34})
    for(const [a,b,q] of [[345,528,0],[600,792,1]]){
      const body=q?[610,118,772,118,790,332,600,332]:[360,118,516,118,528,332,344,332]
      stone(c,body,ramp(c,a,0,b,0,0,'#5b3a24',.3,'#96683f',.7,'#8a5c36',1,'#4a2c1a'),{seed:35+q,course:15,block:26,mottle:1.6});const r=rng(q+90)
      c.save();trace(c,body);c.clip();for(let i=0;i<34;i++){const x=a+20+r()*(b-a-44),y=128+Math.floor(r()*9)*19;line(c,`rgba(30,12,4,${.3+r()*.3})`,1.1,x,y,x+3,y+5,x+1,y+11,x+5,y+15);if(i%3===0)line(c,'rgba(255,214,160,.28)',.9,x+8,y,x+8,y+14)}for(const x of q?[668,712,748]:[394,430,474])poly(c,'rgba(28,12,4,.5)',x,140,x+7,140,x+7,300,x,300)
      glow(c,q?700:440,330,115,90,'255,236,170',.75);glow(c,q?765:378,326,50,62,'190,240,255',.7);c.restore()
      poly(c,ramp(c,0,100,0,120,0,'#b48552',1,'#5a3820'),a+(q?2:0),103,b-(q?10:3),103,b-(q?18:10),119,a+(q?12:14),119)
      const e=q?604:520;line(c,'#4f6cff',3.4,e,112,q?600:528,300);glow(c,e,200,16,110,'80,110,255',.7)
    }
    poly(c,'#1c0f0a',528,214,606,214,606,332,528,332);stone(c,[532,226,552,226,552,330,532,330],'#8a5a28',{seed:37});stone(c,[580,226,602,226,602,330,580,330],'#8a5a28',{seed:38});poly(c,'#2a3a9c',553,260,579,260,579,322,553,322);poly(c,'#e9c684',567,236,574,226,579,238,580,318,566,318);king(c,544,200,30,{seat:true});king(c,592,200,30,{seat:true})
    poly(c,ramp(c,340,0,530,0,0,'rgba(20,10,5,.8)',1,'rgba(20,10,5,0)'),330,205,346,200,344,330,318,320);stone(c,[786,216,806,228,822,300,792,332],'#6a4a30',{seed:39});stone(c,[788,288,823,286,824,330,787,332],'#2c50c4',{...night,seed:40})
    king(c,481,246,84,{seat:true,fill:['#e8c98c','#96612b','#40200c']});king(c,656,246,84,{seat:true,fill:['#e8c98c','#96612b','#40200c']})
    for(let i=0;i<6;i++){const t=(5-i)/5,s=22+52*(1-t)**1.4;ram(c,466+42*t-(1-t)*4,328+76*(1-t)**1.25,s,-1);ram(c,628+(1-t)*70-t*6,328+76*(1-t)**1.25,s,1)}
    stone(c,[862,345,880,312,930,292,1048,280,1050,346],ramp(c,860,0,1050,0,0,'#28409c',.45,'#3352c0',.7,'#7a5c48',1,'#4a3326'),{...night,seed:41,course:0});king(c,1016,204,84,{seat:true,fill:['#cdb6c4','#7a6a9c','#2c2f70']})
    column(c,54,88,402,86);column(c,241,166,420,64,{cap:0,broken:false,lit:1})
    // 西：列柱に囲まれた中庭
    poly(c,'#130b07',1400,228,1640,228,1640,324,1400,324);stone(c,[1408,236,1634,236,1634,322,1408,322],'#3f2712',{seed:42});poly(c,'#a9743a',1504,240,1543,240,1543,322,1504,322);poly(c,'#e9dcc8',1514,256,1533,256,1533,308,1514,308);poly(c,'#3a2413',1519,264,1529,264,1529,306,1519,306)
    king(c,1467,234,88);king(c,1572,234,88,{turn:-1});for(const x of [1424,1445,1492,1550,1597,1618])column(c,x,230,322,14)
    for(const s of [-1,1]){const m=v=>1522+s*(v-1522)
      for(const [x,t,b,w] of [[1646,214,322,15],[1662,208,328,18],[1681,202,334,21],[1705,194,342,26],[1736,184,356,33]])column(c,m(x),t,b,w)
      stone(c,[m(1632),214,m(1728),150,m(1758),150,m(1758),184,m(1730),186,m(1634),233],ramp(c,m(1632),0,m(1758),0,0,'#7a4614',.6,'#d2963a',1,'#a86c22'),{seed:43+s,course:0,mottle:2})
      king(c,m(1833),164,216,{fill:['#d9b377','#8d5b27','#3d1f0a'],turn:s});column(c,m(1788),158,376,46);column(c,m(1876),118,398,64)}
    stone(c,[1406,211,1638,211,1638,232,1406,232],ramp(c,0,211,0,232,0,'#c98c34',1,'#70410f'),{seed:46,course:0,mottle:2})
  }
}
// 夕暮れの列柱と三つのピラミッド（映像150秒）。
function dusk(c,row){
  const r=rng(150+row);c.fillStyle=ramp(c,0,0,0,280,0,'#5b8db4',.45,'#7ba9bd',.72,'#8f96b8',.88,'#8a6aa6',1,'#c4627c');c.fillRect(0,0,W,H)
  if(!row){glow(c,1918,235,430,150,'255,206,70',.75,false);glow(c,1800,190,300,90,'196,232,120',.4,false)}else{c.fillStyle=ramp(c,0,0,760,0,0,'rgba(255,196,60,.55)',.38,'rgba(255,214,70,.95)',.7,'rgba(255,150,90,.6)',1,'rgba(255,150,90,0)');c.save();c.beginPath();c.rect(0,120,W,160);c.clip();for(let i=0;i<9;i++){c.globalAlpha=.16;c.fillRect(0,130+i*16,760,160)}c.restore();glow(c,290,266,230,130,'255,240,90',.7);oval(c,'#fffde0',290,264,9)}
  for(let i=0;i<34;i++){const x=r()*W,y=20+r()*150;glow(c,x,y,60+r()*160,3+r()*8,row&&x<900?'255,226,190':'220,232,240',.18,false)}
  c.fillStyle=ramp(c,0,262,0,H,0,'#3a1518',.2,'#240c12',1,'#190a0e');c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,(row?274:276)-5*Math.sin(x*.011+row)-4*Math.sin(x*.027+1)-(row&&x>1290&&x<1640?22*Math.sin((x-1290)/350*Math.PI):0));c.lineTo(W,H);c.fill()
  const lit=(x0,x1,y,h)=>{c.fillStyle=ramp(c,0,y,0,y+h,0,'#ff9a3a',.5,'#d2521a',1,'rgba(90,20,14,0)');c.beginPath();c.moveTo(x0,y+h*.8);c.quadraticCurveTo((x0+x1)/2,y-h*.7,x1,y+h*.5);c.quadraticCurveTo((x0+x1)/2,y+h*.7,x0,y+h*.8);c.fill()}
  if(row){lit(1330,1470,264,20);lit(1390,1600,252,26);lit(1540,1660,270,14);lit(1880,1918,262,16)}else{lit(0,130,266,14);lit(190,330,268,12);lit(470,620,272,10);lit(640,700,272,8);lit(1120,1230,270,10)}
  const tint=dark=>dark?(x,w)=>ramp(c,x-w/2,0,x+w/2,0,0,'#5a2028',.2,'#2b151f',1,'#170d16'):(x,w)=>ramp(c,x-w/2,0,x+w/2,0,0,'#3c0b06',.25,'#c33d14',.45,'#f0672a',.7,'#8f240a',1,'#260705')
  const pillar=(x,top,base,w,dark)=>{const f=tint(dark)(x,w),o={dark:'30,4,2',light:dark?'150,60,40':'255,170,90',joint:'rgba(20,3,2,.55)',edge:'rgba(255,170,100,.1)',seed:x,course:w*.95,block:0}
    stone(c,[x-w*.42,top+w*1.5,x+w*.42,top+w*1.5,x+w*.5,base,x-w*.5,base],f,o);poly(c,f,x-w*.6,top,x+w*.6,top,x+w*.6,top+w*.62,x-w*.6,top+w*.62)
    for(const [y,k] of [[.62,.84],[.95,.72],[1.22,.6]]){c.fillStyle=f;c.beginPath();c.moveTo(x-w*k,top+w*y);c.lineTo(x+w*k,top+w*y);c.quadraticCurveTo(x+w*.5,top+w*(y+.22),x+w*.44,top+w*(y+.42));c.lineTo(x-w*.44,top+w*(y+.42));c.quadraticCurveTo(x-w*.5,top+w*(y+.22),x-w*k,top+w*y);c.fill();line(c,'rgba(16,3,3,.5)',1,x-w*k,top+w*y+1,x+w*k,top+w*y+1)}
    if(!dark&&base>400)poly(c,'#c24316',x-w*.8,base-4,x+w*.8,base-4,x+w*.85,base+7,x-w*.85,base+7)}
  const beam=(p,dark,seed)=>stone(c,p,dark?ramp(c,0,112,0,162,0,'#3b1f2a',1,'#1c0f18'):ramp(c,0,110,0,165,0,'#d9501f',.35,'#b43712',1,'#5a1507'),{seed,course:22,block:84,joint:'rgba(20,3,2,.6)',edge:'rgba(255,150,80,.12)',dark:'30,4,2',light:dark?'110,60,60':'255,150,80',mottle:1.4})
  if(!row){
    for(const [x,y,k] of [[235,378,1],[262,384,.7],[395,384,1.1],[700,380,.5],[480,384,.4]])stone(c,[x,y-14*k,x+60*k,y-10*k,x+62*k,y+14*k,x-4,y+14*k],'#d04f1c',{seed:x,course:0});for(let i=0;i<5;i++){line(c,`rgba(${214-i*24},${70-i*8},24,.8)`,2.2,216+i*8,428+i*7,1000+i*10,428+i*7)}
    pillar(56,164,418,44);stone(c,[118,262,132,226,160,206,196,212,192,372,132,378],ramp(c,118,0,196,0,0,'#2a0a08',.45,'#a5300f',.75,'#e2602a',1,'#4a1006'),{seed:151,course:26});pillar(186,164,400,40);stone(c,[312,250,326,246,344,260,342,414,310,414],ramp(c,310,0,344,0,0,'#5a1507',.4,'#ea622a',1,'#4a1006'),{seed:152,course:24,block:0})
    beam([0,112,268,110,296,116,328,146,324,160,0,162],false,153);for(const [x,w] of [[460,30],[598,30],[735,31],[880,35],[1018,40]])pillar(x,162,424,w);beam([345,112,1056,112,1052,156,345,160],false,154)
    for(const [x,h,y,b] of [[1278,30,252,289],[1449,82,204,291],[1674,82,212,291]]){stone(c,[x-h,b,x,y,x+h,b],ramp(c,0,y,0,b,0,'#2b1c24',.45,'#6a4038',.8,'#d98a50',1,'#ffc07a'),{seed:x,course:4.6,block:0,joint:'rgba(30,10,10,.32)',edge:'rgba(255,200,140,.08)'});poly(c,'rgba(20,8,14,.24)',x,y,x+h,b,x+h*.3,b)}
    stone(c,[1110,256,1126,252,1140,300,1142,376,1122,380,1112,320],'#a5310f',{seed:155,course:20,block:0});for(const [x,y,k] of [[1160,372,1],[1205,360,1.2],[1222,390,1.4],[1180,352,.7]])stone(c,[x,y,x+16*k,y-12*k,x+40*k,y-4*k,x+44*k,y+10*k,x+8,y+14*k],'#9c2d10',{seed:y,course:0});pillar(1902,240,H,26,true)
  }else{
    for(const [x,w] of [[97,46],[231,36],[380,34],[513,32],[655,36],[800,38],[944,40],[1085,46]])pillar(x,158,408,w,x<880);stone(c,[620,204,640,200,642,384,626,388],'#ff7a2c',{seed:156,course:30,block:0,dark:'120,20,4'});beam([58,112,1127,110,1127,140,1114,156,62,162],true,157)
    stone(c,[1118,262,1140,232,1190,226,1212,250,1206,300,1168,352,1136,330],ramp(c,1118,0,1212,0,0,'#5e160a',.6,'#c24417',1,'#6a1a0a'),{seed:158,course:0,mottle:2})
    for(const [x,t,b,w] of [[1236,196,338,24],[1278,198,336,20],[1308,206,334,18],[1384,206,334,17],[1463,206,348,18],[1557,206,348,18],[1648,206,348,20],[1725,206,346,22],[1757,192,356,24],[1801,178,372,30],[1862,164,398,38]])pillar(x,t,b,w,false)
    beam([1200,160,1236,160,1318,198,1716,198,1918,118,1918,158,1728,220,1312,220,1204,186],false,159)
  }
}
// 石壁の人物と、光の輪に現れる王の横顔（映像165秒）。
function tomb(c,row){
  c.fillStyle=ramp(c,0,0,0,H,0,'#5f3110',.3,'#814a17',.62,'#a8691f',.8,'#c79a3a',1,'#9c6c2a');c.fillRect(0,0,W,H);const r=rng(165+row)
  for(let y=0,k=0;y<H;k++){const h=48+r()*18;for(let x=-r()*120;x<W;){const w=80+r()*110,t=r();stone(c,[x+1,y+1,x+w-1,y+1,x+w-1,y+h-1,x+1,y+h-1],`rgba(${t<.45?'92,48,10':'214,150,70'},${.05+.13*r()})`,{seed:x+y*7|0,course:0,mottle:1,dark:'70,34,6',light:'255,226,150'});line(c,'rgba(44,20,2,.62)',1.5,x,y+r()*3,x+w,y+r()*3,x+w-1,y+h);line(c,'rgba(255,224,140,.26)',1.2,x+2,y+3.4,x+w-3,y+3.4);if(r()<.16)line(c,'rgba(255,240,160,.7)',2,x+4,y+4,x+w-8,y+5);x+=w}y+=h}
  // 北壁の葬列に倣った人物。およそ950目盛りごとに同じ列が繰り返す。
  const man=(x,s,o={})=>{c.save();c.translate(x,92);c.scale(o.turn??1,1);c.globalAlpha=.4
    const body='#6b3414',cloth='#c99a60',hair='#3a200e';poly(c,body,-40,48,40,48,24,128,-24,128);line(c,body,15,-36,54,-46,100,-30,142);line(c,body,15,36,54,58,90,o.raise?92:62,o.raise?64:140);poly(c,o.white?cloth:body,-22,126,24,126,30,196,-26,196);line(c,o.white?cloth:body,20,-10,190,-18,262);line(c,o.white?cloth:body,20,14,190,26,262);poly(c,cloth,-25,128,26,128,40,186,-30,182);line(c,body,9,-24,264,-2,266);line(c,body,9,20,264,44,266)
    oval(c,body,6,12,18,21);poly(c,hair,-18,-14,18,-12,14,0,-4,4,-12,42,-30,40,-26,4);c.strokeStyle='#e8c478';c.lineWidth=5;c.beginPath();c.arc(0,34,26,.2,2.9);c.stroke();if(o.staff)line(c,'#53300f',4,84,20,84,268);if(o.spots)for(let i=0;i<16;i++)oval(c,'#5b3512',-22+r()*48,132+r()*58,2.4);c.restore()}
  for(let k=-1;k<3;k++){const b=k*950+(row?-14:0);man(b+66,1,{white:true});man(b+205,1,{raise:true});man(b+322,1,{turn:-1});man(b+440,1,{white:true,staff:true});man(b+612,1,{});man(b+768,1,{white:true,turn:-1});man(b+985,1,{raise:true,spots:true})
    c.save();c.globalAlpha=.42;line(c,'#4a2a0e',4,b+820,266,b+920,266);line(c,'#4a2a0e',3,b+828,268,b+828,318);line(c,'#4a2a0e',3,b+912,268,b+912,318);line(c,'#4a2a0e',5,b+870,226,b+888,214,b+905,222,b+926,220);for(let i=0;i<7;i++)oval(c,'#e8cf96',b+832+i*13,258,5,7);for(const q of [215,430,530,690,790])for(let i=0;i<3;i++)line(c,'#3a1f0a',2.2,b+q+i*11,22,b+q+i*11+4,42);c.restore()}
  for(let i=0;i<17;i++){const x=i*118+r()*50;glow(c,x,362+r()*44,88,60,i%3?'255,246,120':'170,255,190',.55);if(i%4===0)glow(c,x+40,388,56,30,'200,250,255',.7)}
  c.fillStyle=ramp(c,0,392,0,H,0,'rgba(60,26,4,.0)',.12,'rgba(60,26,4,.6)',.3,'rgba(120,70,20,.1)',1,'rgba(40,18,4,.7)');c.fillRect(0,392,W,H-392)
  for(let i=0;i<60;i++)glow(c,r()*W,r()*380,4,4,'255,248,150',.9)
  if(!row){
    const x=1505,y=236;glow(c,x,y,190,200,'250,255,120',.5)
    for(let j=0;j<4;j++){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=['rgba(255,190,30,.55)','rgba(150,255,90,.6)','rgba(90,240,255,.75)','rgba(235,255,255,.75)'][j];c.lineWidth=[34,22,12,4][j];c.beginPath();for(let i=0;i<=72;i++){const a=i/72*tau,q=1+.07*Math.sin(a*5+1)+.05*Math.sin(a*11)+.03*Math.sin(a*23+j);c.lineTo(x+Math.cos(a)*94*q*(1-.08*Math.sin(a)),y+Math.sin(a)*126*q)}c.closePath();c.stroke();c.restore()}
    c.save();c.beginPath();c.ellipse(x,y,82,112,0,0,tau);c.clip();c.fillStyle=ramp(c,0,y-112,0,y+112,0,'#c98a1c',.3,'#7c5514',.55,'#2a1d5c',1,'#c7b13a');c.fillRect(x-90,y-120,180,240);for(let i=0;i<26;i++)glow(c,x-80+r()*160,y-110+r()*110,26,14,r()<.5?'255,200,60':'90,40,0',.35,r()<.5)
    // 左向きの横顔。頭巾、蛇形、あご髭、襟。
    c.translate(x-6,y+4);poly(c,'#1b1466',-26,30,28,28,50,58,46,112,-44,112,-46,70);const gold=ramp(c,-34,0,42,0,0,'#fff2b0',.35,'#e7b93a',.8,'#a8741a',1,'#5c3a0c')
    c.fillStyle=gold;c.beginPath();c.moveTo(-18,-52);c.quadraticCurveTo(10,-80,34,-54);c.quadraticCurveTo(46,-20,40,36);c.lineTo(22,56);c.lineTo(8,20);c.lineTo(4,-20);c.closePath();c.fill()
    c.beginPath();c.moveTo(-20,-50);c.lineTo(-24,-30);c.lineTo(-33,-14);c.lineTo(-26,-9);c.lineTo(-28,-2);c.lineTo(-25,3);c.lineTo(-24,12);c.quadraticCurveTo(-12,20,4,10);c.lineTo(8,-44);c.closePath();c.fill();poly(c,'#c99a2c',-22,12,-14,16,-24,44,-31,42);poly(c,gold,-24,-56,-30,-64,-24,-72,-19,-62,-16,-50)
    for(let i=0;i<8;i++)line(c,'#23307e',2.6,9+i*.8,-44+i*11,34+i*.6,-48+i*11.5);line(c,'#171243',2.6,-24,-26,-10,-29);line(c,'#171243',2.2,-22,-20,-12,-22,-4,-18);oval(c,'#171243',-17,-20,2.2,1.8);line(c,'#8a5a12',1.6,-26,2,-18,3);for(let i=0;i<4;i++){c.strokeStyle=['#e7b93a','#2c3f9c','#f2d470','#8a3a20'][i];c.lineWidth=4;c.beginPath();c.moveTo(-26+i*3,34+i*5);c.quadraticCurveTo(0,64+i*6,36-i*2,40+i*5);c.stroke()}
    c.restore()
  }
}
// 雲。中心の明るい塊へ、下面の影を付ける。
function cloud(c,x,y,w,h,seed,k=1,shade='110,130,165'){
  const r=rng(seed);for(let i=0;i<22*k;i++){const t=r()*2-1,q=1-t*t;glow(c,x+t*w,y+h*.34-r()*h*.2*q,w*(.16+.2*r()),h*(.14+.16*r()),shade,.3,false)}
  for(let i=0;i<46*k;i++){const t=r()*2-1,q=(1-t*t)*(.4+.6*Math.abs(Math.sin(t*4+seed)));glow(c,x+t*w,y-h*q*r()*.9+h*.12,w*(.07+.13*r()),h*(.12+.2*r()),'255,255,255',.5,false)}
}
function slab(c,x,y,w,b,col,o={}){ // 高層建物
  const {rows=0,fins=0,ink='rgba(30,30,52,.55)',side=0,sideCol='rgba(20,16,40,.45)',gap=7}=o;c.fillStyle=col;c.fillRect(x,y,w,b-y)
  if(rows)for(let q=y+gap*.8;q<b;q+=gap){c.fillStyle=ink;c.fillRect(x,q,w,rows)}
  if(fins)for(let q=x+3;q<x+w;q+=fins){c.fillStyle=ink;c.fillRect(q,y+3,fins*.38,b-y-3)}
  if(side){c.fillStyle=sideCol;c.fillRect(side>0?x+w-side:x,y,Math.abs(side),b-y)}
}
const grove=(c,x0,x1,y0,y1,seed,n)=>{const r=rng(seed);for(let i=0;i<n;i++){const t=i/n,y=y0+(y1-y0)*t,s=3+7*t,x=x0+r()*(x1-x0);oval(c,['#1f4a1c','#2f6a22','#4a8a2a','#173a18'][i%4],x,y,s*1.3,s);oval(c,'rgba(140,200,70,.4)',x-s*.3,y-s*.4,s*.6,s*.4)}}
// 新行政首都（映像243秒）。
function capital(c,row){
  const r=rng(243+row),haze=(x0,x1,y,seed)=>{const q=rng(seed);for(let x=x0;x<x1;x+=9+q()*24){const h=12+q()*52;c.fillStyle=`rgba(${70+q()*50|0},${110+q()*40|0},${165+q()*30|0},${.5+q()*.4})`;c.fillRect(x,y-h,8+q()*16,h+8)}}
  if(!row){
    c.fillStyle=ramp(c,0,0,0,310,0,'#4d8fcb',.5,'#8fc0de',1,'#c6dfe8');c.fillRect(0,0,1107,H);glow(c,930,120,430,260,'206,236,244',.95,false);c.fillStyle=ramp(c,0,0,0,300,0,'#2b62b4',.5,'#5f9cd8',1,'#a9cdea');c.fillRect(1107,0,W,H);glow(c,1180,150,260,240,'170,205,232',.95,false)
    for(const [x,y,w,h,s] of [[230,40,200,46,1],[570,120,70,22,2],[200,200,190,30,3],[1290,60,120,44,4],[1310,180,80,22,5],[1740,96,95,66,6],[1690,30,110,30,7],[1850,60,70,40,8]])cloud(c,x,y,w,h,s,1,x<1400?'70,100,140':'120,140,175')
    haze(100,850,262,11);haze(980,1425,272,12);haze(1590,1900,272,13);for(const [x,y,w,k] of [[1655,204,26,'#22345e'],[1690,154,36,'#3a6cae'],[1738,170,28,'#4a3a4e'],[1768,184,18,'#33283c'],[1794,140,46,'#3f74bc'],[1842,206,18,'#5a84b8']])slab(c,x,y,w,280,k,{rows:1.4,ink:'rgba(200,220,245,.18)'})
    c.fillStyle='#e6ebea';c.fillRect(1590,281,310,5);for(let x=1596;x<1900;x+=16)c.fillRect(x,286,3,10);c.fillRect(1700,272,62,8)
    c.fillStyle=ramp(c,0,284,0,372,0,'#5d9a3a',.4,'#3a7a26',1,'#1d3d1c');c.fillRect(640,286,1278,90);grove(c,640,W,292,352,14,420)
    // 黄色い格子の斜め塔
    const lattice=(p,lit,seed)=>{const q=rng(seed),xs=p.filter((_,i)=>i%2<1),ys=p.filter((_,i)=>i%2),a=Math.min(...xs),b=Math.max(...xs),t=Math.min(...ys),d=Math.max(...ys);c.save();trace(c,p);c.clip();c.fillStyle=lit?'#d8cf3a':'#a8762c';c.fillRect(a,t,b-a,d-t);c.fillStyle=lit?'rgba(70,64,10,.85)':'rgba(40,26,24,.72)';for(let y=t+4;y<d;y+=8)for(let x=a+3+(q()*3|0);x<b-2;x+=9)c.fillRect(x,y,6,4.4);c.restore()}
    lattice([8,44,100,72,102,238,8,238],true,1);poly(c,'rgba(40,30,60,.85)',48,122,101,130,101,152,48,146);poly(c,'#b9b4b8',0,164,14,166,34,236,0,238)
    poly(c,'#3c2f36',358,54,396,54,398,268,358,264);lattice([396,54,420,80,420,266,398,268],false,2);lattice([420,92,433,98,432,178,420,176],false,3);poly(c,'#7a5230',418,196,440,194,470,270,416,268);lattice([424,198,440,196,468,270,424,268],false,4);poly(c,'#4b4660',398,116,420,124,420,148,398,142)
    poly(c,'#3a2d36',690,70,746,66,748,294,694,290);lattice([674,104,690,92,690,180,674,178],false,5);lattice([666,196,692,194,692,290,668,288],false,6);poly(c,'#57506e',692,122,747,118,747,150,692,154);poly(c,'#3b2b30',746,240,758,292,744,294)
    lattice([842,142,902,138,902,306,844,306],false,7);lattice([904,138,934,138,934,194,904,196],false,8);poly(c,'#4a4258',842,178,886,176,886,192,842,194);poly(c,'#4a4258',842,262,886,262,886,280,842,282);poly(c,'#6a5a5c',902,212,948,206,976,300,902,306);lattice([904,214,930,212,952,300,904,304],false,9)
    c.fillStyle=ramp(c,0,240,0,H,0,'#574556',.35,'#3b2d3c',1,'#1f1822');trace(c,[0,238,1100,336,1228,346,1228,H,0,H]);c.fill();line(c,'rgba(226,220,230,.75)',2,0,238,1100,336,1228,346);c.fillStyle='#15121a';c.beginPath();c.moveTo(0,398);c.quadraticCurveTo(300,352,560,398);c.lineTo(700,H);c.lineTo(0,H);c.fill()
    for(let i=0;i<44;i++){const x=10+i*11.4,y=392-16*Math.sin(i/44*Math.PI);poly(c,'rgba(214,212,206,.82)',x,y,x+6,y-1,x+1,y+9,x-6,y+10)}
    // 広場と中央の塔
    c.fillStyle='#c9c4bf';trace(c,[1228,350,1770,350,1770,H,1228,H]);c.fill();for(const [p] of [[[1236,372,1400,366,1330,420,1240,424]],[[1300,440,1396,392,1420,400,1360,H,1270,H]],[[1580,370,1700,378,1766,430,1640,440]],[[1600,392,1640,450,1766,470,1766,H,1600,H]]]){poly(c,'#a8672a',...p);poly(c,'rgba(60,34,20,.45)',...p.map((v,i)=>i%2?v+7:v+16))}
    c.fillStyle='#2b2730';trace(c,[1470,384,1540,384,1620,H,1390,H]);c.fill();for(let i=0;i<9;i++)line(c,'#e6e4de',2+i*.4,1505-34-i*6,390+i*11,1505+34+i*6,390+i*11);for(let i=0;i<10;i++)for(const s of [-1,1])oval(c,'#2fae4a',1505+s*(26+i*9),384+i*11,5+i*.7,4+i*.5)
    const b=[1427,0,1582,0,1584,300,1596,356,1410,356,1424,300];c.fillStyle=ramp(c,1420,0,1588,0,0,'#6a5852',.3,'#b7a69a',.46,'#6e5f5c',.54,'#5a4d50',.72,'#a8968c',1,'#4a3f46');trace(c,b);c.fill();c.save();trace(c,b);c.clip();for(let y=4;y<322;y+=11.4){c.fillStyle='rgba(38,30,40,.66)';c.fillRect(1410,y,190,5.6);c.fillStyle='rgba(240,232,222,.6)';c.fillRect(1410,y+5.6,190,1.6)}c.restore()
    poly(c,'#2c2530',1488,0,1520,0,1520,362,1488,362);poly(c,'#443a44',1494,0,1500,0,1500,362,1494,362);for(const s of [-1,1]){c.strokeStyle='#8d7d78';c.lineWidth=7;c.beginPath();c.moveTo(1504+s*24,262);c.quadraticCurveTo(1504+s*34,340,1504+s*88,364);c.stroke();c.strokeStyle='#d6c9be';c.lineWidth=1.6;c.stroke()}
    slab(c,1902,10,16,346,'#5b4c5c',{rows:2,ink:'rgba(230,226,232,.7)',gap:26});c.fillStyle='#6b5a66';trace(c,[1768,344,1918,352,1918,H,1768,H]);c.fill();for(let x=1774;x<1918;x+=17){c.fillStyle='#c2b3ae';c.fillRect(x,352,4.4,H)}line(c,'#e4dcd8',4,1768,344,1918,352)
  }else{
    c.fillStyle=ramp(c,0,0,0,270,0,'#1c50a8',.5,'#4a8fd6',1,'#a8d2ec');c.fillRect(0,0,1107,H);c.fillStyle=ramp(c,0,0,0,260,0,'#3f92c2',.55,'#74bcd8',1,'#b9dfe6');c.fillRect(1107,0,W,H)
    for(const [x,y,w,h,s] of [[400,86,130,60,21],[340,150,90,34,22],[470,160,60,34,23],[780,30,160,44,24],[600,110,50,24,25],[1360,96,40,26,26],[1560,36,130,34,27],[1790,110,90,70,28],[1410,165,46,22,29]])cloud(c,x,y,w,h,s,1.2,'110,135,175')
    haze(440,820,284,31);haze(1240,1450,234,32);haze(1573,1840,234,33)
    slab(c,0,14,108,322,'#574759',{rows:3,ink:'rgba(232,226,236,.75)',gap:27});slab(c,108,14,52,322,'#3e3245',{rows:2,ink:'rgba(200,190,210,.5)',gap:27});slab(c,158,134,72,276,'#c3c2c8',{rows:3,ink:'rgba(90,88,110,.55)',gap:6.4,side:22});slab(c,520,206,28,290,'#8d93a6',{rows:3,gap:6});slab(c,596,112,34,282,'#8f7d74',{rows:4,gap:7})
    c.save();trace(c,[398,120,404,114,436,114,442,120,442,300,398,300]);c.clip();slab(c,398,114,44,300,ramp(c,398,0,442,0,0,'#6e5c58',.4,'#c5b0a0',1,'#4d3f44'),{rows:5,gap:9});c.restore()
    slab(c,232,204,204,302,'#8a7468',{fins:8.5,ink:'rgba(40,26,34,.6)'});poly(c,'#d2c97a',232,190,436,192,436,206,232,204);slab(c,232,260,146,302,'#5d4a56',{rows:3,ink:'rgba(200,186,196,.5)',gap:10});slab(c,722,186,42,272,'#dfe6e4',{rows:1,ink:'rgba(120,140,150,.3)'});slab(c,800,118,18,268,'#cfe2dc',{rows:3})
    slab(c,630,66,82,282,'#dfe0dc',{fins:7.6,ink:'rgba(70,74,92,.62)',side:16,sideCol:'rgba(60,70,90,.3)'});for(const y of [128,200])line(c,'rgba(70,74,92,.8)',1.6,630,y,712,y+4)
    c.save();trace(c,[816,70,948,64,972,262,816,266]);c.clip();slab(c,816,60,160,268,'#d6e6dc',{fins:9,ink:'rgba(60,76,84,.55)'});c.restore();poly(c,'rgba(70,60,72,.85)',816,70,886,66,890,264,816,266);for(let i=0;i<8;i++)line(c,'#d8d2cc',2.4,822+i*9,74,822+i*9.4,264);for(const y of [120,176])line(c,'rgba(40,36,50,.8)',2,816,y,890,y-6)
    c.fillStyle=ramp(c,972,0,1070,0,0,'#6e6a70',.5,'#b7b2b0',1,'#6a666c');c.beginPath();c.moveTo(972,156);c.quadraticCurveTo(1020,138,1070,146);c.lineTo(1070,256);c.lineTo(972,260);c.fill();for(let y=160;y<256;y+=8)line(c,'rgba(255,255,255,.4)',1.4,1050,y,1070,y)
    poly(c,'#cddf8c',1098,200,1200,204,1240,222,1240,236,1098,236);slab(c,1098,214,130,238,'#8f8a84',{fins:7});slab(c,1270,116,46,238,'#3f5470',{rows:3,ink:'rgba(214,232,240,.6)',gap:8});slab(c,1316,138,16,238,'#8d96a0',{rows:3,gap:8});slab(c,1372,188,76,238,'#a9a59c',{fins:7});slab(c,1573,186,76,238,'#a7a29c',{fins:7});slab(c,1494,192,22,300,'#8fa6b4',{rows:2,gap:6});slab(c,1662,122,18,236,'#5e96b4',{rows:3,ink:'rgba(230,245,250,.7)',gap:7})
    c.fillStyle='#6fa8bc';c.fillRect(1486,230,48,110);for(const x of [1447,1534]){c.save();trace(c,[x,130,x+8,126,x+30,126,x+38,130,x+38,346,x,346]);c.clip();slab(c,x,126,38,346,ramp(c,x,0,x+38,0,0,'#5a4c56',.4,'#b4a59c',1,'#4a3e48'),{rows:4.4,ink:'rgba(40,30,44,.55)',gap:9});c.restore()}c.fillStyle='#3a3440';c.fillRect(1485,160,50,7)
    const wall=(p,fin,seed)=>{c.save();trace(c,p);c.clip();c.fillStyle=ramp(c,0,240,0,430,0,'#6d5a68',.5,'#51424f',1,'#2c2430');c.fillRect(0,230,W,H);const q=rng(seed);if(fin)for(let x=p[0];x<=Math.max(...p.filter((_,i)=>i%2<1));x+=fin){c.fillStyle='rgba(222,212,214,.82)';c.fillRect(x,230,fin*.24,220);c.fillStyle='rgba(28,20,34,.35)';c.fillRect(x+fin*.3,230,fin*.3,220);if(q()<.3){c.fillStyle='rgba(20,18,30,.3)';c.fillRect(x+fin*.3,280+q()*20,fin*.7,40)}}c.restore()}
    c.fillStyle='#2a2430';c.fillRect(0,340,1107,H);c.fillStyle='#9fb8ae';c.fillRect(1107,372,811,H);c.fillStyle='#26212b';trace(c,[560,402,900,380,1100,400,1100,H,520,H]);c.fill();for(let i=0;i<26;i++){const x=590+i*13,y=408-14*Math.sin(i/26*Math.PI);poly(c,'rgba(216,204,190,.8)',x,y,x+7,y-1,x+2,y+9,x-6,y+10)}for(let i=0;i<4;i++)poly(c,i%2?'#a8662a':'#d6883a',610+i*70,440+i*4,700+i*70,432+i*4,720+i*60,H,600+i*60,H)
    wall([0,352,430,298,700,276,700,404,0,440],24,1);wall([430,298,1100,250,1100,392,430,412],22,2);wall([1100,250,1476,236,1476,372,1100,398],20,3);wall([1555,236,1918,250,1918,420,1555,380],19,4);c.fillStyle='rgba(56,40,58,.72)';trace(c,[1555,236,1918,250,1918,420,1555,380]);c.fill();line(c,'#f0ecea',3,0,350,430,296,1100,248,1476,234);line(c,'#d8d0d6',2.4,1555,234,1918,248)
    // 奥へ続く並木道
    poly(c,'#3b3840',1484,338,1540,338,1640,H,1380,H);for(let i=0;i<9;i++){const t=(i/8)**1.7,y=344+t*132,w=16+t*80;poly(c,'#eef0ea',1512-w*.42,y,1512+w*.42,y,1512+w*.48,y+4+t*12,1512-w*.48,y+4+t*12);oval(c,'#d8e04a',1512,y+3+t*6,2+t*7,1.6+t*4);for(const s of [-1,1])oval(c,'#35b04a',1512+s*(16+t*52),y+4,4+t*11,3+t*7)}
    c.save();trace(c,[1838,36,1866,24,1866,142,1846,136]);c.clip();c.fillStyle='#b99a3a';c.fillRect(1830,20,40,130);c.restore();c.fillStyle='#d8d43c';c.fillRect(1864,36,38,100);c.fillStyle='rgba(70,66,10,.85)';for(let y=42;y<132;y+=9)for(let x=1868;x<1898;x+=9)c.fillRect(x,y,6,5);poly(c,'#a8793a',1838,170,1880,160,1908,232,1838,236);poly(c,'#cfcac4',1878,160,1912,166,1918,238,1904,236);poly(c,'#7a6a5c',1908,30,1918,34,1918,240,1908,238)
  }
}
// 夜の大エジプト博物館（映像334秒）。
function museum(c,row){
  const r=rng(334+row);c.fillStyle=row?ramp(c,0,0,W,0,0,'#1b1d24',.55,'#1e2429',1,'#171a3c'):ramp(c,0,0,W,0,0,'#191a34',.2,'#150e5c',.5,'#160d66',.62,'#26303a',1,'#28333a');c.fillRect(0,0,W,H);if(!row){c.fillStyle=ramp(c,0,40,0,272,0,'rgba(10,6,40,.5)',1,'rgba(44,26,150,.55)');c.fillRect(0,0,1107,272)}
  c.fillStyle=ramp(c,0,270,0,H,0,'#a9c4ce',.12,'#83919f',.35,'#594f5e',.7,'#3d333f',1,'#2c2430');c.fillRect(0,270,W,H-270)
  c.save();c.beginPath();c.rect(0,272,W,H);c.clip();for(let i=0;i<620;i++){const t=r(),y=276+t*t*200,x=r()*W;line(c,r()<.55?`rgba(196,224,236,${.05+.14*(1-t)})`:'rgba(18,10,24,.2)',.8+t*2.6,x,y,x+18+r()*70*(.4+t),y+r()*3)}
  for(const x of row?[90,480,1140,1512,1622,1890]:[70,250,420,720,1000,1190,1382,1700,1840])for(let i=0;i<16;i++)glow(c,x+(r()-.5)*30,284+i*9,44-i,5,'206,244,250',.2);if(!row)for(let i=-9;i<12;i++)line(c,'rgba(20,14,28,.4)',1.1,790+i*10,284,790+i*66,H);c.restore()
  line(c,'rgba(236,250,250,.85)',2,0,271,W,271)
  const lamp=(x,y,b)=>{const h=b-y;line(c,'#e6eef0',Math.max(1.2,h*.017),x,b,x,y+h*.42);for(const [d,q,e] of [[1,0,.16],[-1,.06,.2],[-1,.3,.13],[1,.52,.2]]){c.strokeStyle='#e6eef0';c.lineWidth=Math.max(1,h*.012);c.beginPath();c.moveTo(x,y+h*(q+.34));c.quadraticCurveTo(x+d*h*.02,y+h*(q+.06),x+d*h*e,y+h*q);c.stroke();oval(c,'#fbffff',x+d*h*(e+.02),y+h*(q+.01),h*.03,h*.016);glow(c,x+d*h*(e+.02),y+h*(q+.02),h*.12,h*.1,'210,245,255',.4)}}
  const palm=(x,b,s)=>{line(c,'#b99a6a',s*.09,x,b,x+s*.02,b-s*.62);for(let i=0;i<13;i++){const a=-Math.PI*(.02+.96*i/12),l=s*(.34+.1*Math.sin(i*2.1));c.strokeStyle=['#6d9a30','#3d6a24','#a3b63e'][i%3];c.lineWidth=s*.05;c.beginPath();c.moveTo(x,b-s*.64);c.quadraticCurveTo(x+Math.cos(a)*l*.6,b-s*.66+Math.sin(a)*l*.9,x+Math.cos(a)*l,b-s*.58+Math.sin(a)*l*.4);c.stroke()}}
  const bricks=(p,seed)=>{const xs=p.filter((_,i)=>i%2<1),ys=p.filter((_,i)=>i%2),a=Math.min(...xs),b=Math.max(...xs),t=Math.min(...ys),d=Math.max(...ys);c.save();trace(c,p);c.clip();c.fillStyle='#d6cf12';c.fillRect(a,t,b-a,d-t);let k=0;for(let y=d;y>t;y-=7.4,k++){line(c,'rgba(92,84,0,.8)',1.3,a,y,b,y);for(let x=a+(k%2)*7;x<b;x+=14)line(c,'rgba(92,84,0,.7)',1.1,x,y,x,y-7.4)}glow(c,(a+b)/2,d,(b-a)*.5,(d-t)*.6,'255,255,120',.4);c.restore()}
  const pergola=(x0,y0,x1,y1,h0,h1,n)=>{for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,h=h0+(h1-h0)*t;line(c,i%2?'#a85a30':'#cf7a45',1.4+h*.05,x,y,x,y+h);line(c,'#b8663a',1+h*.03,x-h*.16,y+2,x,y+h*.22,x+h*.16,y+2)}line(c,'#dc8a54',2+h1*.07,x0,y0,x1,y1);line(c,'#f0ae7a',1.2,x0,y0-2,x1,y1-3);for(let i=0;i<n*4;i++){const t=i/n/4,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;line(c,'#8a4424',1.2,x-2,y-3,x+4,y+2)}}
  const tri=(x,y,s,k=1)=>{poly(c,`rgba(${186*k|0},${108*k|0},${52*k|0},.92)`,x-s,y+s*.75,x,y-s*.75,x+s,y+s*.75);line(c,'rgba(255,210,140,.35)',.9,x-s*.5,y+s*.4,x+s*.5,y+s*.4)}
  if(!row){
    for(const [x,w] of [[525,40],[620,50]])poly(c,'#5b4a3e',x-w,262,x,234,x+w,262);grove(c,570,740,250,268,3,70)
    const b=[712,268,722,214,858,166,908,144,1010,116,1100,72,W,76,W,270];c.fillStyle=ramp(c,0,72,0,270,0,'#5d6862',.4,'#8b9b90',.72,'#a9d3b4',1,'#e6fff2');trace(c,b);c.fill();c.save();trace(c,b);c.clip();glow(c,1140,262,260,120,'150,255,190',.55);glow(c,1800,270,240,100,'190,255,240',.6);for(let i=0;i<9;i++)line(c,'rgba(40,50,48,.35)',1.2,1130+i*95+r()*30,72,1050+i*98,270);for(const y of [138,196])line(c,'rgba(40,50,48,.3)',1.2,1000,y,W,y)
    for(let i=0;i<13;i++)for(let j=0;j<3;j++){const x=1036+i*75+(j%2)*42-(j===2?4:0),y=[102,160,216][j];if(Math.abs(x-1503)<(y-50)*.86||x<(j?900:1020)||(i*7+j*5)%9===4)continue;tri(x,y,17,j===2?1.15:.92)}c.restore()
    poly(c,'#e4f5da',862,166,1004,116,1000,132,884,172);poly(c,'#1c2628',884,172,1000,130,912,252);for(let i=0;i<5;i++)line(c,'rgba(200,220,210,.6)',1.4,892+i*4,184+i*13,992-i*18,146+i*22);for(let i=0;i<5;i++)line(c,'rgba(200,220,210,.5)',1.2,900+i*21,166-i*7,906+i*13,226-i*13);poly(c,'#cfe8d4',862,166,884,172,914,254,904,256);poly(c,'rgba(120,230,170,.5)',870,168,884,172,912,250)
    // 正面入口。文字の三角と、黄色い煉瓦の両翼
    const door=[1503,58,1674,271,1334,271];c.save();trace(c,door);c.clip();c.fillStyle='#17180c';c.fillRect(1330,50,350,230);for(let y=64;y<271;y+=9)for(let x=1334;x<1674;x+=7){const q=r();if(q<.78){c.fillStyle=q<.4?'#d2c21e':'#8f8412';c.fillRect(x,y,1.6+r()*4,1.4+r()*5.4)}}c.restore();line(c,'#e9f0d8',1.6,1334,271,1503,58,1674,271)
    poly(c,'#0b0c08',1503,112,1632,271,1376,271);bricks([1498,116,1490,212,1384,270,1390,262],1);bricks([1510,116,1520,206,1628,274,1618,262],2);poly(c,'#d9e4e2',1420,271,1503,208,1590,271,1572,271,1503,222,1440,271);for(let i=-3;i<4;i++)line(c,'#b8c4c4',1.5,1503+i*9,226+Math.abs(i)*5,1503+i*19,271);for(const x of [1476,1506,1530])oval(c,'#fff',x,248,2.4)
    bricks([824,180,880,268,772,268],3);for(const x of [1072,1150])poly(c,'rgba(170,220,190,.8)',x,232,x+38,268,x-36,268)
    pergola(207,248,580,242,18,36,17);for(const [x,y] of [[72,176],[178,224],[290,238],[410,200],[762,212],[1192,206],[1382,186],[1700,190],[1842,208]])lamp(x,y,272);lamp(720,166,274);lamp(244,68,288);palm(836,268,68);palm(954,270,84);for(const [x,s] of [[752,50],[772,42],[690,40],[704,34],[664,32]])palm(x,268,s)
  }else{
    const b=[0,72,322,176,346,268,0,268];c.fillStyle=ramp(c,0,80,0,268,0,'#50585a',.5,'#767d78',1,'#a4b6a6');trace(c,b);c.fill();c.save();trace(c,b);c.clip();glow(c,0,240,110,90,'130,255,170',.6);for(const [x,y,s] of [[8,140,20],[52,102,17],[52,196,17],[122,124,15],[176,142,13],[216,154,12],[248,164,11],[276,170,10],[216,214,11],[250,214,10],[284,216,9]])tri(x,y,s,.8);c.restore()
    bricks([100,170,142,170,206,254,36,254],4);for(const [x,s] of [[186,56],[292,64],[326,50],[440,52],[556,42],[688,66],[806,52],[844,48],[970,60],[768,30],[738,30],[874,28]])palm(x,264,s)
    for(let i=0;i<46;i++)oval(c,'#f4fbf4',350+i*16,268,1.4);pergola(150,236,668,214,18,60,17);pergola(1240,236,1474,236,18,18,16)
    lamp(462,160,268);lamp(716,190,268);lamp(1102,166,274);lamp(1365,192,268);lamp(1622,192,268);lamp(1880,180,268);lamp(1144,62,284)
    c.fillStyle=ramp(c,0,30,0,184,0,'#f0e63a',.06,'#a8642c',.5,'#c58a30',.8,'#e9e23c',1,'#b6ff9a');trace(c,[1513,27,1519,40,1524,184,1501,184,1507,40]);c.fill();for(let y=48;y<180;y+=7)line(c,'rgba(70,34,8,.6)',1.4,1509+r()*3,y,1516+r()*3,y+3)
    c.fillStyle=ramp(c,0,184,0,238,0,'#c9d6d6',1,'#f3fffa');trace(c,[1472,184,1553,184,1553,238,1534,238,1534,202,1491,202,1491,238,1472,238]);c.fill();for(const y of [196,210,224])line(c,'rgba(90,110,110,.5)',1,1472,y,1490,y);poly(c,'#141a1c',1491,202,1534,202,1534,238,1491,238);line(c,'#eafff6',2,1496,206,1529,206);stone(c,[1420,238,1608,238,1612,262,1416,262],ramp(c,0,238,0,262,0,'#8fe0b4',1,'#4a8a78'),{seed:5,course:12,block:30,joint:'rgba(20,60,50,.4)',dark:'20,60,50',light:'220,255,240'})
  }
}
// 風力と太陽光、灌漑された畑（映像288秒前後の縮小コマから配置だけを採った）。
function harvest(c,row){
  const r=rng(290+row);c.fillStyle=ramp(c,0,0,0,300,0,'#4a93cf',.5,'#8ec4e4',1,'#d6e8ec');c.fillRect(0,0,W,H);for(let i=0;i<11;i++)cloud(c,60+i*185+r()*60,40+r()*150,80+r()*90,20+r()*34,60+i+row*20,1.1,'110,140,180')
  c.fillStyle='#7f93a8';c.beginPath();c.moveTo(0,310);for(let x=0;x<=W;x+=14)c.lineTo(x,286-11*Math.sin(x*.009+row*2)-6*Math.sin(x*.023));c.lineTo(W,310);c.fill()
  c.fillStyle=ramp(c,0,300,0,H,0,'#7a9a48',.3,'#4f8030',1,'#2c5220');c.fillRect(0,300,W,H);for(let i=0;i<900;i++){const t=r(),y=306+t*t*176;line(c,['rgba(150,190,80,.5)','rgba(34,70,24,.5)','rgba(110,160,60,.5)'][i%3],1+t*2,r()*W,y,r()*W*.02+r()*W,y+.4)}
  for(let i=0;i<1100;i++){const t=r(),y=304+t*t*178,x=r()*W;line(c,['#5f9438','#2d5a22','#8ab24a'][i%3],.8+t*1.8,x,y,x+(r()-.5)*4*t,y-3-9*t)}
  const mill=(x,b,h,a)=>{line(c,'#eef3f5',h*.022,x,b,x,b-h);for(let k=0;k<3;k++){const q=a+k*tau/3;poly(c,'#f8fbfc',x,b-h,x+Math.cos(q-.16)*h*.12,b-h+Math.sin(q-.16)*h*.12,x+Math.cos(q)*h*.5,b-h+Math.sin(q)*h*.5,x+Math.cos(q+.05)*h*.1,b-h+Math.sin(q+.05)*h*.1)}oval(c,'#cfd8dc',x,b-h,h*.022)}
  if(row===0){ // 北に太陽光の列、東に水面
    c.save();trace(c,[60,H,430,302,700,302,960,H]);c.clip();c.fillStyle='#26345c';c.fillRect(0,300,1107,H);let y=304,s=4;while(y<H){const n=y+s;poly(c,ramp(c,0,y,0,n,0,'#6f8cc8',.5,'#31487f',1,'#1c2746'),0,y,1107,y,1107,n-s*.24,0,n-s*.24);for(let i=-30;i<30;i++){const k=(n-240)/(H-240);line(c,'rgba(210,222,240,.55)',.7+k,566+i*44*(y-240)/(H-240),y,566+i*44*k,n)}y=n;s*=1.32}c.restore()
    c.fillStyle=ramp(c,0,300,0,H,0,'#a9c8e8',.2,'#3a5fd0',1,'#182c9a');trace(c,[1250,302,1760,302,1880,H,1090,H]);c.fill();for(let i=0;i<150;i++){const t=r();line(c,'rgba(190,212,255,.35)',.8+t*1.6,1120+r()*720,306+t*t*176,1130+r()*720,306+t*t*176)}
    for(const [x,b,h] of [[60,300,120],[210,298,86],[330,297,70],[820,298,92],[960,300,130],[1130,300,110],[1230,297,66],[1330,297,78],[1440,296,58],[1560,297,72],[1680,297,64],[1790,300,112],[1890,302,150]])mill(x,b,h,x*.7)
  }else for(const [x,b,h] of [[50,304,176],[190,299,92],[320,298,80],[470,300,124],[640,298,76],[760,299,96],[900,304,184],[1050,298,70],[1180,299,100],[1320,298,72],[1450,302,150],[1590,298,82],[1700,299,104],[1840,303,168]])mill(x,b,h,x*.9)
}
// 入場前と場面の変わり目に漂う、文字の刻まれた石片（映像64秒、198秒）。北の中央だけ白く光る。
function shards(c,row,sign,codes){
  c.fillStyle='#16110f';c.fillRect(0,0,W,H);const r=rng(64+row)
  // 割れた石の塊：多角形の面に厚みの面を足し、表に文字の行を刻む。t=0 赤、1 橙黄、2 白く光る。
  const rock=(x,y,s,t,seed,lean=0,wide=1.25)=>{
    const q=rng(seed),n=7+seed%3,p=[]
    for(let i=0;i<n;i++){const a=(i+.3*(q()-.5))/n*tau,k=1/Math.max(Math.abs(Math.cos(a))**1.2,Math.abs(Math.sin(a))**1.2);p.push(Math.cos(a)*s*wide*k*(.62+q()*.3),Math.sin(a)*s*.72*k*(.62+q()*.3))}
    glow(c,x,y,s*2.1,s*1.5,t?'255,110,10':'220,60,10',t>1?.26:.2)
    c.save();c.translate(x,y);c.rotate(lean);const dx=s*.2,dy=s*.24
    for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;poly(c,t>1?(p[i+1]+p[j+1]>0?'#8a5a16':'#c9a03c'):t?(p[i+1]+p[j+1]>0?'#6e2606':'#a8480c'):(p[i+1]+p[j+1]>0?'#330c04':'#6a1c08'),p[i],p[i+1],p[j],p[j+1],p[j]+dx,p[j+1]+dy,p[i]+dx,p[i+1]+dy)}
    const f=t>1?ramp(c,-s,s,s,-s,0,'#ffc62e',.28,'#e8f7b0',.55,'#cfeff2',.85,'#e6fbff',1,'#ffe27a'):t?ramp(c,-s,s,s,-s,0,'#7e3206',.45,'#e8921a',.75,'#f7bf32',1,'#b84a0c'):ramp(c,-s,s,s,-s,0,'#4a1206',.5,'#c2441a',1,'#6a1c08')
    stone(c,p,f,{seed,course:0,mottle:2.6,dark:t>1?'140,120,50':'90,24,0',light:'255,236,170'})
    c.save();trace(c,p);c.clip();const h=s*.2
    for(let j=-4;j<5;j++){line(c,t>1?'rgba(110,120,70,.5)':'rgba(80,20,0,.4)',Math.max(.7,s*.014),-s*2,j*h-h*.5,s*2,j*h-h*.5);c.fillStyle=t>1?'rgba(92,104,52,.72)':'rgba(84,22,0,.55)';for(let i=-8;i<9;i++)if(q()<.86)sign(c,codes[Math.floor(q()*codes.length)],(i+q()*.2)*h*.95,j*h,h*.74,h*.7)}
    c.restore();for(let i=0;i<p.length;i+=2)line(c,t?'rgba(255,220,120,.6)':'rgba(255,130,60,.4)',1.1,p[i],p[i+1],p[(i+2)%p.length],p[(i+3)%p.length]);c.restore()
  }
  const list=row?[[80,220,74,1,.2,1.5],[262,130,78,1,-.35,1.2],[400,310,46,0,.1,1.7],[620,240,92,1,.42,1.35],[805,140,64,1,-.2,1.6],[985,256,66,0,.15,1.8],[1175,150,56,0,-.3,1.4],[1330,262,78,1,.3,1.3],[1500,142,84,1,-.15,1.5],[1655,305,50,0,.2,1.7],[1800,165,66,0,.4,1.3]]
    :[[110,150,54,0,.1,1.9],[215,308,44,0,-.2,1.6],[322,150,56,0,.05,1.9],[372,282,64,1,.3,1.5],[500,132,112,2,.62,1.05],[446,262,62,2,-.25,1.25],[655,262,84,1,.5,1.55],[770,120,60,0,-.2,1.6],[905,246,78,1,.25,1.2],[1035,128,66,1,-.42,1.5],[1195,250,56,0,.2,1.8],[1345,146,76,1,.3,1.3],[1485,290,60,0,-.1,1.7],[1625,160,82,1,-.3,1.35],[1765,280,58,0,.2,1.6],[1868,140,58,1,.5,1.3]]
  for(const [x,y,s,t,l,w] of list)rock(x,y,s,t,(x*7+y)|0,l,w)
  for(let i=0;i<150;i++)oval(c,`rgba(255,214,90,${.25+.7*r()})`,r()*W,r()*H,.7+r()*.8)
}
// 文字が流れ落ちる暗い石壁（映像81秒）。字形は art 側の輪郭を使う。
function script(c,row,sign,codes){
  c.fillStyle=ramp(c,0,0,0,H,0,'#ffe07a',.018,'#8a5f2a',.06,'#3d2a1c',.5,'#33231a',.84,'#5a3a1a',.93,'#c98a20',.965,'#fff0a0',.972,'#2a1a10',1,'#17100c');c.fillRect(0,0,W,H);const r=rng(81+row),pick=()=>codes[Math.floor(r()*codes.length)]
  for(let i=0;i<900;i++)oval(c,`rgba(${r()<.5?'20,10,4':'150,110,70'},.07)`,r()*W,r()*455,4+r()*22,3+r()*9)
  for(let x=9;x<W;x+=22){line(c,'rgba(214,180,120,.24)',.8,x-10.5,14,x-10.5,272);let y=24;while(y<266){c.fillStyle=`rgba(226,196,140,${.34+.4*r()})`;sign(c,pick(),x,y,15,12);y+=14+(r()<.12?10:0)}}
  for(let j=0;j<5;j++){const y=282+j*33;line(c,'rgba(255,222,140,.75)',1.3,0,y,W,y);for(let x=12;x<W;x+=22+r()*16){c.fillStyle=r()<.16?'#fff24a':'rgba(240,206,130,.85)';sign(c,pick(),x,y+17,24,24)}}
  c.fillStyle='#fff23c';for(let i=0;i<110;i++){const x=9+22*Math.floor(r()*87),y=30+r()*220;c.globalAlpha=.6+.4*r();sign(c,['G1','A1','A40','G43','I9','G17'][i%6],x,y,24,26)}c.globalAlpha=1
  for(let i=0;i<46;i++){const x=r()*W,y=20+r()*50,l=34+r()*60;c.fillStyle=ramp(c,0,y-l,0,y,0,'rgba(255,240,90,0)',1,'#fffbc0');c.fillRect(x-1.3,y-l,2.6,l);glow(c,x,y,9,12,'255,244,120',.7)}
  for(let i=0;i<24;i++)glow(c,i*84+r()*40,438,80,34,'255,220,60',.5);c.fillStyle='rgba(210,236,246,.75)';c.fillRect(0,466,W,2.4)
}
// 紫の空と雲（映像226秒、354秒）。
function dawn(c,row){
  c.fillStyle=ramp(c,0,0,0,H,0,'#8a2f9e',.16,'#a050b8',.34,'#9f86d0',.55,'#9fc3dc',.78,'#b4dcd2',1,'#a8d0d2');c.fillRect(0,0,W,H);const r=rng(226+row)
  for(const [x,y,w,h] of row?[[230,250,330,150],[620,270,230,120],[980,240,260,150],[1420,250,360,160],[1760,280,220,120]]:[[180,270,260,120],[520,240,300,160],[900,270,240,130],[1300,230,330,170],[1700,260,260,140]]){cloud(c,x,y,w,h,x+row,2.2,'150,150,200');cloud(c,x+w*.3,y+h*.5,w*.8,h*.7,x+9,1.6,'150,175,205')}
  for(let i=0;i<14;i++)cloud(c,r()*W,70+r()*90,40+r()*70,10+r()*16,300+i,.5,'150,90,170');for(let i=0;i<60;i++)glow(c,r()*W,360+r()*120,120+r()*120,30+r()*40,'206,238,222',.3,false)
}
const list={ancient:[shards,script,temple,dusk,tomb],modern:[dawn,capital,harvest,museum]}
export const shows={ancient:list.ancient.length,modern:list.modern.length}
export function projection(kind,index,low,sign,codes){
  const canvas=document.createElement('canvas');canvas.width=low?2048:3840;canvas.height=low?1024:1932
  const c=pen(canvas.getContext('2d',{alpha:false}),letters);if(!c)throw Error('エジプト館の投影を描く領域がありません')
  for(let row=0;row<2;row++){
    c.save();c.beginPath();c.rect(0,row*canvas.height/2,canvas.width,canvas.height/2);c.clip();c.setTransform(canvas.width/W,0,0,canvas.height/2/H,0,row*canvas.height/2)
    list[kind][index](c,row,sign,codes);c.restore()
  }
  return canvas
}

// ---- 回廊の大判図版 7枚。1mを200目盛り、1枚 300×840 で描く。題字の位置と灰色の帯は展開した実写から。 ----
const face='"Noto Sans","Open Sans","Segoe UI","Helvetica Neue",Arial,sans-serif'
const word=(c,t,x,y,s,col,max,weight='bold')=>{c.fillStyle=col;c.font=`${weight} ${s}px ${face}`;max?c.fillText(t,x,y,max):c.fillText(t,x,y)}
const prints=[
  [['BENBAN',645],['SOLAR PARK',688],c=>{ // ベンバン太陽光発電所
    const r=rng(1);c.fillStyle=ramp(c,0,0,0,476,0,'#0a1c58',.3,'#153a92',.5,'#3f6cb8',.62,'#9fa9b8',.8,'#c3b6a4',1,'#a99884');c.fillRect(0,0,300,480)
    cloud(c,60,262,120,26,3,1.6,'90,110,160');cloud(c,220,250,70,14,4,1,'90,110,160');for(let i=0;i<26;i++)glow(c,r()*300,300+r()*110,60+r()*90,5+r()*9,'236,224,206',.35,false)
    c.fillStyle='#3a3440';c.fillRect(0,474,300,366);let y=477,s=4.4
    for(let k=0;k<17&&y<850;k++){const h=s*.7,tilt=.05+k*.013,sx=9+s*.9
      poly(c,ramp(c,0,y-20,0,y+h+20,0,'#5d6fb4',.4,'#2c3a86',1,'#171f52'),-4,y+tilt*150,304,y-tilt*150,304,y-tilt*150+h,-4,y+tilt*150+h)
      for(let x=-60+(k*37%40);x<330;x+=sx){const q=y-tilt*(x-150);line(c,'rgba(206,212,232,.62)',.5+s*.02,x,q,x-s*.24,q+h)}for(const t of [0,.5,1])line(c,'rgba(196,204,230,.55)',.5+s*.016,-4,y+tilt*150+h*t,304,y-tilt*150+h*t)
      for(let i=0;i<4;i++){const x=r()*300,q=y-tilt*(x-150);poly(c,'rgba(196,148,110,.85)',x,q+h,x+10+s*.6,q+h-2,x+8+s*.5,q+s,x-4,q+s)}y+=s;s*=1.235}
    poly(c,'#b08c72',300,772,214,812,170,840,300,840)}],
  [['AGRICULTURE',641],['IN EGYPT',684],c=>{ // 収穫機
    const r=rng(2);c.fillStyle=ramp(c,0,0,0,480,0,'#54626a',.5,'#8d9a9a',1,'#b9bdb2');c.fillRect(0,0,300,500)
    poly(c,'#3c4a56',158,330,166,288,200,304,262,300,272,278,300,296,300,334);poly(c,'#56646e',166,288,200,304,196,330,160,330);poly(c,'#2a343c',118,336,150,328,300,330,300,350,124,352);line(c,'#c8ccc8',1.4,118,346,300,342)
    poly(c,'#c89a10',114,352,126,350,130,456,112,470);poly(c,'#c89a10',268,350,278,350,276,456,264,456);poly(c,'#0e1214',128,352,268,350,264,452,134,454);poly(c,'rgba(120,140,130,.3)',134,356,176,354,172,450,136,452);line(c,'#c89a10',4,196,352,194,452)
    poly(c,'#2c241c',182,386,212,384,218,446,176,446);oval(c,'#8a5c3c',198,372,9,11);poly(c,'#1c1a18',186,366,198,356,211,364,210,370,187,371);line(c,'#54483c',5,186,396,168,420,180,434);for(const x of [130,142,250,262])oval(c,'#f2f0dc',x,340,5,4);oval(c,'#f07818',234,326,4,7);line(c,'#1c1c1c',3,128,346,92,348,86,380);poly(c,'#1a1c1e',80,350,94,348,94,382,82,384);line(c,'#1c1c1c',3,268,352,290,362,290,440);poly(c,'#1a1c1e',282,378,296,376,296,430,284,430)
    poly(c,ramp(c,0,452,0,486,0,'#e4b41c',1,'#a87a0c'),100,458,300,452,300,484,96,486);for(const x of [112,280])oval(c,'#f4f4ea',x,468,9,7);poly(c,'#7a5c10',134,470,250,466,250,482,134,484);for(let i=0;i<5;i++)line(c,'#c8a02c',1.6,102,366+i*20,118,364+i*20);line(c,'#c8a02c',2,102,362,100,456)
    c.fillStyle='#6e4e26';c.fillRect(0,540,300,300);poly(c,ramp(c,0,494,0,546,0,'#e03028',.4,'#a81812',1,'#5c0c0a'),0,506,300,494,300,540,0,548);for(const y of [484,496,528])line(c,'#c8241c',3,0,y+4,300,y-6);for(const x of [70,186,276]){line(c,'#d42c22',5,x-12,480,x+4,546);line(c,'#d42c22',4,x+14,478,x-6,540)}for(let x=2;x<300;x+=7)line(c,'#7c1410',1.3,x,540,x+3,556)
    for(let i=0;i<2600;i++){const t=r(),x=r()*300,y=548+t*t*292,s=3+t*13;line(c,['rgba(214,176,104,.75)','rgba(120,82,38,.7)','rgba(240,208,140,.5)','rgba(60,38,16,.6)'][i%4],.6+t*1.4,x,y,x+(r()-.5)*s*.7,y-s)}}],
  [['GRAND',648],['EGYPTIAN',699],['MUSEUM',750],c=>{ // 大階段の広間に立つラムセス2世像
    const r=rng(3);c.fillStyle=ramp(c,0,0,300,300,0,'#3c3a38',.6,'#24211f',1,'#141210');c.fillRect(0,0,300,840);for(let i=0;i<16;i++){line(c,'rgba(150,132,112,.35)',1.4,-60+i*22,0,-150+i*22+210,520);line(c,'rgba(150,132,112,.26)',1.1,0,i*34,300,i*34+150)}for(let i=0;i<120;i++){const x=r()*150,y=r()*430;poly(c,`rgba(${170+r()*50|0},150,120,${.05+r()*.12})`,x,y,x+17,y+8,x+12,y+34,x-5,y+26)}
    poly(c,'#1a1613',150,0,300,0,300,200,210,150);for(let i=0;i<9;i++)line(c,'rgba(120,100,80,.35)',2,150+i*18,0,180+i*16,240)
    poly(c,ramp(c,0,540,0,840,0,'#8a7a68',1,'#4a3c30'),0,548,92,530,122,580,122,840,0,840);for(let i=0;i<80;i++){c.fillStyle='rgba(20,14,10,.55)';c.fillRect(4+(i%8)*14,560+Math.floor(i/8)*26+r()*8,3,9+r()*8)}poly(c,ramp(c,232,0,300,0,0,'#8f6c08',1,'#c9a214'),240,420,300,400,300,840,238,840)
    c.save();c.translate(188,0);const g=ramp(c,-76,0,80,0,0,'#d9b01c',.18,'#b8900f',.42,'#6e5408',.6,'#3f3006',.8,'#a37e10',1,'#e2bc2a'),R=[]
    c.fillStyle=g;c.beginPath();c.moveTo(-16,196);c.quadraticCurveTo(2,176,24,200);c.lineTo(32,240);c.lineTo(-24,240);c.closePath();c.fill();poly(c,g,-26,236,34,236,52,300,34,318,-28,318,-46,300)
    c.beginPath();c.ellipse(2,274,22,31,0,0,tau);c.fill();poly(c,g,-9,302,12,302,9,340,-6,340)
    poly(c,g,-80,336,-46,318,-20,322,24,322,54,318,86,336,82,420,58,500,52,440,44,430,-40,430,-46,500,-74,506,-82,420);poly(c,g,-42,424,46,424,64,560,48,572,-44,572,-62,560);poly(c,g,-72,500,-48,498,-50,540,-74,540);poly(c,g,54,498,80,494,76,534,56,538)
    poly(c,g,-46,566,-4,566,-14,780,-46,790);poly(c,g,4,566,48,566,42,780,8,790);poly(c,g,-54,782,-10,776,-14,806,-64,806);poly(c,g,2,782,46,776,58,806,4,806)
    for(const s of [-1,1]){oval(c,'rgba(26,18,2,.8)',2+s*9,268,6,2.4);line(c,'rgba(26,18,2,.7)',1.8,2+s*4,260,2+s*17,261);for(let i=0;i<9;i++)line(c,'rgba(30,20,2,.45)',1.4,2+s*(26+i*.9),242+i*8,2+s*(38+i*1),250+i*8)}poly(c,'rgba(255,230,110,.35)',-2,264,4,264,8,286,-4,286);line(c,'rgba(26,18,2,.75)',2.2,-7,293,11,293);for(let i=0;i<9;i++)line(c,'rgba(26,18,2,.4)',1.5,0,440+i*1,(i-4)*13,568);for(const y of [432,440])line(c,'rgba(26,18,2,.6)',1.8,-42,y,46,y);line(c,'rgba(26,18,2,.5)',2,-34,372,0,382,36,372);line(c,'rgba(26,18,2,.7)',3,-46,344,-44,430);line(c,'rgba(26,18,2,.7)',3,50,344,48,430);for(let i=0;i<4;i++)line(c,'rgba(26,18,2,.4)',1.4,-14+i*10,304+i,-12+i*8,338)
    for(let i=0;i<160;i++)oval(c,`rgba(${r()<.5?'20,14,0':'255,230,120'},.09)`,-76+r()*156,330+r()*450,1+r()*7,1+r()*5);c.restore();poly(c,ramp(c,0,800,0,840,0,'#e6cf1e',1,'#a38c0a'),96,806,300,790,300,840,90,840)}],
  [['THE ICONIC',633],['TOWER',679],c=>{ // アイコニックタワー
    c.fillStyle=ramp(c,0,0,0,840,0,'#050f36',.35,'#0b2f86',.62,'#1c5fb0',.82,'#5f98c8',.94,'#c9d3d2',1,'#8f8f84');c.fillRect(0,0,300,840);cloud(c,246,470,50,40,8,1.4,'60,100,150');cloud(c,240,560,60,16,9,1,'70,110,150')
    poly(c,'#2a2524',148,140,176,150,190,640,162,650);for(let y=156;y<640;y+=8)line(c,'rgba(160,140,122,.6)',2.6,150+(y-140)*.026,y,176+(y-150)*.028,y+3);poly(c,'#0d1016',140,130,152,140,166,660,140,660)
    c.save();c.beginPath();c.moveTo(108,128);c.quadraticCurveTo(122,110,142,124);c.quadraticCurveTo(150,400,154,760);c.lineTo(56,760);c.quadraticCurveTo(76,400,108,128);c.closePath();c.fillStyle=ramp(c,60,0,154,0,0,'#6f6056',.3,'#c9b6a2',.6,'#e0cfba',1,'#7f6e62');c.fill();c.clip()
    for(let y=122,i=0;y<760;y+=8.6+i*.02,i++){c.strokeStyle='rgba(44,34,32,.72)';c.lineWidth=3.6;c.beginPath();c.moveTo(40,y+10);c.quadraticCurveTo(106,y-6,162,y+6);c.stroke()}c.restore();for(const [x,y,w] of [[190,770,40],[236,780,52],[8,776,40]]){c.fillStyle='#46505a';c.fillRect(x,y,w,30)}c.fillStyle='#3f3a34';c.fillRect(0,806,300,34)}],
  [['GREEN',600],['HYDROGEN',641],['REVOLUTION',681],c=>{ // 燃料を補給する船
    const r=rng(5);c.fillStyle=ramp(c,0,0,0,390,0,'#5e544c',.5,'#8f7f70',1,'#b7a593');c.fillRect(0,0,300,400);c.fillStyle=ramp(c,0,384,0,560,0,'#6e6a68',1,'#2a2a2e');c.fillRect(0,384,300,460);poly(c,'#3e3a38',180,382,300,388,300,396,180,392);for(let i=0;i<170;i++){const y=396+r()*130;line(c,'rgba(196,190,182,.28)',.9,180+r()*120,y,192+r()*120,y+1)}poly(c,'#d08a1c',238,412,262,414,258,419,240,418)
    // 上部構造、足場、手すり
    poly(c,'#6e5644',40,150,86,120,120,160,120,440,40,470);for(let i=0;i<130;i++){const x=40+r()*92,y=140+r()*310;c.fillStyle=['#a8602c','#c8b49c','#3a2a22','#8a4a20','#1c1816'][i%5];c.fillRect(x,y,4+r()*18,3+r()*9)}for(const y of [150,205,262,320,372]){line(c,'#c08a58',3,36,y,132,y+8);for(let x=40;x<132;x+=8)line(c,'rgba(214,190,160,.7)',1,x,y,x,y-13);line(c,'rgba(214,190,160,.7)',1,38,y-13,132,y-6)}for(const x of [62,92,122])line(c,'#4a342a',4,x,130,x,440);poly(c,'#7a5a44',96,190,124,196,120,232,98,226);poly(c,'#cfc6b8',128,372,176,378,176,410,128,408)
    for(let i=0;i<5;i++){const y=130+i*61;c.fillStyle='#d8d2c6';c.fillRect(0,y,40,56);c.fillStyle='#8f887c';c.fillRect(0,y+53,40,4);word(c,'ERSK',-3,y+38,20,'#22242a',40)}
    poly(c,'#dcd6ca',0,374,56,380,54,520,0,528);for(const x of [12,26,40])oval(c,'#1e1c1e',x,402,4,10);poly(c,'#2c2826',12,446,40,442,40,486,12,492)
    poly(c,ramp(c,0,440,0,590,0,'#1a8e96',1,'#0c4f58'),0,520,176,442,177,482,150,524,64,574,0,592);c.save();c.translate(68,566);c.rotate(-.4);word(c,'MAERSK',0,0,28,'#a9c6c4',84);c.restore()
    // 甲板とクレーン
    poly(c,'#151416',150,524,196,470,300,440,300,840,0,840,0,592,64,574);const bars=(x,y,w,k)=>{for(let i=0;i<=k;i++)line(c,'rgba(222,216,206,.78)',1.2,x+i*w/k,y,x+i*w/k-3,y+24);line(c,'rgba(222,216,206,.85)',1.5,x,y,x+w,y-4);line(c,'rgba(222,216,206,.6)',1.2,x,y+12,x+w,y+8)};bars(150,520,60,6);bars(196,482,54,5);bars(8,700,80,5);bars(20,752,70,4);bars(210,620,84,7);bars(180,716,110,7);for(let i=0;i<50;i++){c.fillStyle=['#5a4638','#2c2a2c','#8a5a30','#3a3a3e'][i%4];c.fillRect(100+r()*190,540+r()*290,5+r()*26,3+r()*10)}
    poly(c,'#e4ddd0',100,196,112,192,282,520,262,540);poly(c,'#a89f92',112,192,282,520,276,528,107,196);c.save();c.translate(212,404);c.rotate(1.1);word(c,'GURDESAN  SWL 5TON 3.2-16M',0,3,8.4,'#4a4038',92);c.restore();poly(c,'#ece6da',250,520,284,514,286,552,254,556);poly(c,'#e08c1c',240,500,252,498,256,552,244,554);for(let i=0;i<6;i++)line(c,'#d8d2c6',1.8,262+i*6,470,266+i*6,520);line(c,'#d8d2c6',1.8,258,474,300,466);poly(c,'#c8905c',284,340,296,336,300,480,288,484)}],
  [['SCZONE',615],['INDUSTRIAL',656],['TIES',698],c=>{ // 大型旋盤の工場
    const r=rng(6);c.fillStyle='#0d0e0f';c.fillRect(0,0,300,840);for(let j=0;j<13;j++)for(let i=0;i<7;i++){const x=20+i*52-j*4+(j%2)*20,y=60+j*26-i*4,s=5-j*.24;poly(c,'#fff8e2',x-s,y-s*.6,x+s*.6,y-s,x+s,y+s*.4,x-s*.6,y+s);glow(c,x,y,s*3.4,s*2.6,'255,240,200',.35)}for(let i=0;i<10;i++)line(c,'rgba(96,104,104,.55)',2,0,330+i*8,300,356+i*5);for(const x of [60,180])line(c,'#4a5250',4,x,330,x,430)
    c.fillStyle='#8d928c';c.fillRect(24,420,128,120);c.fillStyle='#6d726e';c.fillRect(24,470,128,70);c.fillStyle='#23262a';c.fillRect(152,428,60,96);poly(c,'#e0a012',0,446,30,444,38,470,34,520,0,524);poly(c,'#b87c0c',6,470,28,470,28,508,6,510);c.fillStyle='#d4801a';c.fillRect(82,452,26,38);c.fillStyle='#4a3a24';c.fillRect(86,456,18,26);c.fillStyle='#c4c8c4';c.fillRect(120,482,54,24);oval(c,'#7c8280',180,494,12,14)
    c.fillStyle='#a5a7a2';c.fillRect(0,522,300,20);line(c,'#e0a818',5,0,526,212,530);line(c,'#2a7cc0',5,0,548,212,552);for(let x=4;x<210;x+=12)line(c,'#54585a',2,x,532,x,546)
    c.fillStyle='#e4e2dc';c.beginPath();c.moveTo(244,560);c.lineTo(246,370);c.quadraticCurveTo(250,314,300,308);c.lineTo(300,346);c.quadraticCurveTo(268,350,266,392);c.lineTo(266,560);c.closePath();c.fill();c.fillStyle='#14181c';c.fillRect(266,360,34,120)
    c.fillStyle='#ecece6';c.fillRect(208,430,48,46);c.fillStyle='#2c6c9c';c.fillRect(212,434,40,36);for(let i=0;i<6;i++)line(c,'#bfe0ec',1.6,216,440+i*5,224+r()*24,440+i*5);line(c,'#d8d8d2',5,214,476,206,560,232,590)
    for(const [x,y,s] of [[62,462,.8],[272,440,1.45]]){oval(c,'#3c2c22',x,y,7*s,8.6*s);poly(c,'#12141c',x-7*s,y-3*s,x-5*s,y-10*s,x+6*s,y-10*s,x+8*s,y-2*s);poly(c,'#1b2240',x-14*s,y+10*s,x+13*s,y+9*s,x+15*s,y+48*s,x+11*s,y+100*s,x-10*s,y+100*s,x-13*s,y+46*s);line(c,'#1b2240',6*s,x-12*s,y+14*s,x-22*s,y+34*s,x-30*s,y+30*s);line(c,'#c8ccd4',1.4*s,x-10*s,y+26*s,x+11*s,y+25*s)}
    c.fillStyle=ramp(c,0,560,0,840,0,'#54524f',.35,'#77746f',1,'#a19c94');c.fillRect(0,572,300,268);poly(c,'rgba(20,20,20,.35)',0,572,300,572,300,580,0,584)}],
  [['SCZONE',650],['PORTS',699],c=>{ // 自動車運搬船と輸出車両
    const r=rng(7);c.fillStyle=ramp(c,0,0,0,300,0,'#5c544c',.6,'#93877a',1,'#b9ab9b');c.fillRect(0,0,300,320);poly(c,'#8d9aa0',0,268,60,262,60,290,0,296);c.fillStyle=ramp(c,0,300,0,640,0,'#8a8f8e',.4,'#4d5b62',1,'#2f3a42');c.fillRect(60,300,240,400);for(let i=0;i<120;i++){const y=330+r()*260;line(c,'rgba(196,204,204,.2)',1,180+r()*120,y,196+r()*120,y)}
    poly(c,ramp(c,0,300,0,840,0,'#a58c78',.4,'#8f7362',1,'#6e5648'),0,298,44,300,300,612,300,840,0,840);line(c,'#d8c8b4',2.4,48,302,300,608);for(let i=0;i<9;i++)line(c,'rgba(230,210,180,.5)',1.2,6+i*3,310,40+i*26,452);line(c,'#b89a70',1,20,300,150,470)
    poly(c,'#d9d2c6',46,262,196,248,228,258,232,314,52,316);poly(c,'#f0eadf',50,250,190,238,196,250,48,264);for(let x=60;x<226;x+=8)line(c,'rgba(90,84,80,.45)',1.4,x,272,x+2,308);poly(c,'#e8e2d8',100,226,184,220,186,240,100,246);for(let x=106;x<180;x+=9){c.fillStyle='#3a3e46';c.fillRect(x,229,5,5)}for(const x of [62,112,150])line(c,'#c8beb0',1.6,x,254,x,212);poly(c,'#b2402c',56,214,63,212,64,234,56,234)
    poly(c,ramp(c,50,0,232,0,0,'#1c2448',.6,'#2d3a74',1,'#4a5488'),50,302,234,304,206,352,168,392,120,388,52,318);poly(c,'#6e2a24',56,322,196,362,168,394,120,390);line(c,'#c8b48c',1.4,214,332,144,396);line(c,'#c8b48c',1.4,206,346,150,400)
    const car=(x,y,s,q)=>{poly(c,'rgba(20,14,10,.5)',x-s*.2,y+s*.5,x+s*1.6,y+s*.55,x+s*1.7,y+s*.9,x,y+s*.9);poly(c,q?'#efeae0':'#d2ccc2',x,y,x+s*1.25,y-s*.1,x+s*1.5,y+s*.3,x+s*1.46,y+s*.66,x+s*.06,y+s*.7);poly(c,'#25282e',x+s*.22,y+s*.03,x+s*1.14,y-s*.03,x+s*1.3,y+s*.27,x+s*.2,y+s*.31)}
    for(let j=0;j<25;j++){const y=428+j*10.4*(1+j*.024),s=8+j*.72;for(let i=0;i<20;i++){const x=6+i*s*1.72+j*1.1-(i>4?-s*.9:0)-(i>9?-s*.9:0);if(x>306||x>44+(y-300)*.82+20||y>850)continue;car(x,y+i*s*.17,s,r()<.8)}}for(const [x,y] of [[44,380],[66,402],[112,398]])car(x,y,10,1);for(let i=0;i<12;i++){const x=144+r()*60,y=420+r()*40;line(c,'#2c241e',2,x,y,x,y+6)}}]
]
export function photographs(low){
  const canvas=document.createElement('canvas');canvas.width=low?2048:4096;canvas.height=low?820:1640
  const c=pen(canvas.getContext('2d',{alpha:false}),letters),w=canvas.width/7;if(!c)throw Error('エジプト館の図版を描く領域がありません')
  prints.forEach((p,i)=>{
    const draw=p[p.length-1],lines=p.slice(0,-1),a=lines[0][1],b=lines[lines.length-1][1];c.save();c.beginPath();c.rect(Math.round(i*w),0,Math.round(w),canvas.height);c.clip();c.setTransform(w/300,0,0,canvas.height/840,i*w,0);draw(c)
    c.fillStyle='rgba(64,62,64,.46)';c.fillRect(0,a-66,300,b-a+92);c.fillStyle='#efe9df';c.fillRect(17,a-44,8,b-a+84)
    for(const [t,y] of lines)word(c,t,41,y,i===2?46:40,'#efe9df',i===1?236:246);c.restore()
  })
  return canvas
}

// ---- 前室北面の赤い神殿。1mを150目盛り、横1473×縦630。door は開口の左右端(m)。 ----
export function columnsRed(low,length,door){
  const canvas=document.createElement('canvas');canvas.width=low?1024:2048;canvas.height=low?448:896
  const c=pen(canvas.getContext('2d',{alpha:false}),letters);if(!c)throw Error('エジプト館の図柄を描く領域がありません')
  c.setTransform(canvas.width/(length*150),0,0,canvas.height/630,0,0);const L=length*150,[a,b]=door.map(v=>v*150),r=rng(46)
  c.fillStyle='#120608';c.fillRect(0,0,L,630)
  const o={dark:'16,2,6',light:'255,130,60',joint:'rgba(14,2,4,.5)',edge:'rgba(255,140,70,.12)'}
  const shaft=(x,w,t,e,heat,seed)=>stone(c,[x,t,x+w,t,x+w*1.01,e,x-w*.01,e],ramp(c,x,0,x+w,0,0,'#1c0508',.12,'#6e1c14',.3,heat>.6?'#c24a1c':'#8c2818',.55,heat>.6?'#a83416':'#6a1a18',.86,'#3a0c12',1,'#140407'),{...o,seed,course:0,mottle:2.2})
  const rims=(x,w,t,e,k)=>{line(c,`rgba(255,${120+60*k|0},50,${.35+.4*k})`,1.8,x+1,t,x,e);line(c,`rgba(236,90,36,${.2+.3*k})`,1.4,x+w-1,t,x+w,e)}
  const behind=(x,w,t,seed)=>{shaft(x,w,t,630,.4+r()*.6,seed);rims(x,w,t,630,.5);const h=30+r()*20;shaft(x-w*.12,w*1.24,t,t+h,.9,seed+1);line(c,'rgba(255,150,70,.7)',2.4,x-w*.12,t+h,x+w*1.12,t+h);for(let y=t+h+30;y<600;y+=40+r()*50)line(c,'rgba(20,4,4,.6)',1.6,x,y,x+w,y+2);c.save();c.beginPath();c.rect(x,t,w,630);c.clip();glow(c,x+w*.5,640,w*1.2,240,'255,150,20',.75);c.restore()}
  // 束ね柱。つぼみ形の柱頭、帯状の彫り、下部は縦の束。
  const great=(x,w,seed)=>{
    shaft(x+w*.05,w*.9,150,630,.35,seed);c.save();c.beginPath();c.rect(x,150,w,480);c.clip();for(let y=166;y<262;y+=7+r()*9){line(c,'rgba(16,3,4,.6)',1.5,x+w*.06,y,x+w*.5,y+2,x+w*.94,y);for(let i=0;i<5;i++)if(r()<.6){const q=x+w*(.1+r()*.75);line(c,'rgba(255,120,50,.3)',1.3,q,y+3,q+4+r()*12,y+4)}}
    const n=5;for(let i=0;i<n;i++){const u=x+w*(.05+.9*i/n),k=w*.9/n;c.fillStyle=ramp(c,u,0,u+k,0,0,'#1e0609',.22,'#a33318',.5,'#6c1c16',1,'#1a0508');c.fillRect(u,268+(i%2)*8,k,362);line(c,'rgba(255,128,48,.6)',1.6,u+k*.18,272,u+k*.16,630)}
    for(const y of [330,352,372])for(let i=0;i<3;i++){const q=x+w*(.2+.22*i);c.fillStyle='rgba(12,2,4,.55)';c.beginPath();c.arc(q,y,w*.07,Math.PI,0);c.fill()}
    glow(c,x+w*.5,650,w*.9,250,'255,140,10',.62);glow(c,x+w*.45,660,w*.55,150,'255,214,60',.55);c.restore();rims(x+w*.05,w*.9,160,630,.55)
    c.beginPath();c.moveTo(x+w*.12,0);c.lineTo(x+w*.88,0);c.quadraticCurveTo(x+w*1.02,70,x+w*1.02,134);c.quadraticCurveTo(x+w,160,x+w*.92,163);c.lineTo(x+w*.08,163);c.quadraticCurveTo(x,160,x-w*.02,134);c.quadraticCurveTo(x-w*.02,70,x+w*.12,0);c.closePath();c.save();c.fillStyle=ramp(c,x,0,x+w,0,0,'#27080a',.2,'#8a2616',.42,'#b24420',.7,'#6a1c18',1,'#1e0608');c.fill();c.clip()
    for(let i=0;i<90;i++)oval(c,`rgba(${r()<.55?'16,2,4':'255,140,70'},${.06+r()*.12})`,x+r()*w,r()*160,2+r()*13,2+r()*6);for(let i=1;i<6;i++)line(c,'rgba(16,3,4,.45)',1.6,x+w*(.12+.76*i/6),0,x+w*i/6,158);line(c,'rgba(255,140,60,.85)',5,x,150,x+w*.5,158,x+w,148);c.restore();line(c,'rgba(255,96,34,.55)',2,x-w*.01,130,x+w*.1,162)
  }
  for(let x=4,i=0;x<L;i++){const w=26+r()*24;behind(x,w,20+r()*190,60+i*3);x+=w*(.95+r()*.4)}
  for(const x of [a-132,b+132,60,L-150]){c.fillStyle='#0f1512';c.fillRect(x,120,42,270);for(let j=0;j<4;j++){c.globalAlpha=1-j*.12;poly(c,ramp(c,0,20+j*32,0,36+j*32,0,'#ffb52c',1,'#c04a10'),x-14,22+j*32,x+54,26+j*32,x+54,40+j*32,x-14,38+j*32)}c.globalAlpha=1}
  for(const [x,w,s] of [[-46,122,1],[172,122,2],[348,112,3],[a-92,112,4],[b-20,122,5],[b+178,116,6],[b+330,120,7],[L-96,124,8]])great(x,w,s*11)
  // 引戸の上の黒い小壁と、扉。左右の柱は扉の面へ少し重なる。
  c.fillStyle=ramp(c,0,0,0,274,0,'#0c0f0e',.6,'#1a1d1b',1,'#242624');c.fillRect(a+18,0,b-a-38,274);c.fillStyle=ramp(c,0,267,0,630,0,'#2a2928',.5,'#1e1a18',.8,'#4a2412',1,'#8a4a14');c.fillRect(a,267,b-a,363)
  c.save();c.beginPath();c.rect(a,267,b-a,363);c.clip();shaft(a+4,42,267,630,.7,70);shaft(b-92,50,267,630,.9,71);shaft(b-40,38,267,630,.6,72);rims(b-92,50,267,630,.7);const m=(a+b)/2;c.strokeStyle='rgba(150,120,104,.65)';c.lineWidth=7;c.beginPath();c.moveTo(m-52,630);c.lineTo(m-52,440);c.arc(m,440,52,Math.PI,0);c.lineTo(m+52,630);c.stroke();poly(c,'rgba(8,6,6,.75)',m-48,630,m-48,442,m-34,404,m,392,m+34,404,m+48,442,m+48,630);glow(c,m,650,90,190,'255,150,30',.6);glow(c,b-60,640,60,200,'255,150,20',.6);c.restore()
  return canvas
}
