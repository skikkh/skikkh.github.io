// Q51swWVwtTo の非人物区間。花弁・組紐・円紋・布の折り込みをベクターで組み立てる。
const blue=0x243688,sky=0x17a7c8,red=0xd91d47,pink=0xef4e68
export const knot=[
  [.225,0,.369,.115,red],[.225,.11,.106,.123,red],[.487,.11,.107,.396,red],
  [0,.26,.45,.114,blue],[0,.37,.106,.27,blue],[.105,.53,.11,.11,blue],
  [.625,.26,.37,.114,sky],[.738,.11,.113,.137,sky],[.738,.396,.113,.234,sky],
  [.365,.53,.373,.10,blue],[.236,.404,.106,.308,red],[.49,.662,.105,.205,red],
  [0,.756,.49,.11,pink],[0,.86,.107,.128,pink]
]
const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(1,x))
const rise=(t,a,b)=>{const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
function sheet(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  draw?.(ctx)
  return canvas
}
function at(c,x,y,r,s,draw){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw(c);c.restore()
}
function stamp(c,a,x,y,w,r=0,h=w*a.height/a.width){
  c.save();c.translate(x,y);c.rotate(r)
  c.drawImage(a,-.5*w,-.5*h,w,h)
  c.restore()
}
function ellipse(c,x,y,r,col,h=r,a=0){
  c.beginPath();c.ellipse(x,y,r,h,a,0,tau)
  c.fillStyle=col;c.fill()
}
function line(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function circle(c,r,col,w=0){
  c.beginPath();c.arc(0,0,r,0,tau)
  if(w)line(c,col,w)
  else{c.fillStyle=col;c.fill()}
}
function repeat(c,n,draw){
  c.save()
  for(let i=0;i<n;i++){draw(i);c.rotate(tau/n)}
  c.restore()
}
function rect(c,col,x,y,w,h){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function gradient(c,x1,y1,x2,y2,...colors){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function path(c,d,color,edge,width=1){
  const p=new Path2D(d)
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
}
function motif(n,draw){
  return sheet(n,n,c=>{c.translate(n/2,n/2);c.scale(n/512,n/512);draw(c)})
}
function bloom(kind){
  return motif(260,c=>{
    for(let i=0;i<4;i++){
      const n=i===0?8:6,r=193-i*43
      c.rotate(.53)
      repeat(c,n,k=>{
        const leaf=i===0
        const a=leaf?k%2?'#00c6d4':'#115bbf':kind===1?'#fff5b8':kind===2?k%2?'#22aaff':'#fff6f6':i===1?'#ffdae7':'#ff766d'
        const b=leaf?'#0e477c':i===1?'#ee4e69':'#cb0718'
        at(c,0,-r,0,1-i*.105,c=>{
          const g=gradient(c,0,-57,0,86,a,i===2?'#ff6d68':a,b,'#941224')
          path(c,'M0 94 C-32 68 -104 11 -69 -29 Q-40 -65 -8 -43 Q29 -67 61 -42 C108 -13 44 75 0 94',g,'#79183e',2.1)
          for(let j=-3;j<=3;j++)path(c,'M0 85 Q'+j*10+' 0 '+j*18+' -34',null,'#ffffff36',2.7)
        })
      })
    }
    circle(c,29,'#e6252a')
    repeat(c,10,()=>ellipse(c,0,14,3,'#ffe0a7'))
  })
}
function badge(symbol,background,ink,n=240){
  return motif(n,c=>{
    circle(c,248,'#f8b18f');circle(c,239,background)
    circle(c,224,'#ffcf82',5)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 367px "Hiragino Mincho ProN","Yu Mincho",serif'
    c.fillStyle=ink;c.fillText(symbol,0,14,384)
  })
}
function embroideryRing(c,r,n,fill,thread,size){
  repeat(c,n,()=>{
    ellipse(c,0,r,size,fill)
    line(c,thread,2.3)
    ellipse(c,0,r,size*.31,thread)
  })
}
function neck(c,side){
  c.save()
  c.scale(side,1)
  path(c,'M-12 138 Q-164 106 -143 -43 Q-140 -133 -70 -144 Q-113 -40 -12 138','#0a8875','#ffdc7d',5)
  path(c,'M-5 122 C-96 91 -57 -96 -125 -71 Q-117 -98 -83 -98 L-6 -87 L-61 -71 C-43 -30 9 -24 -5 122','#ffe6cd','#ba2130',4)
  path(c,'M-74 -88 L-12 -90 L-43 -145 L-61 -126 L-54 -157 L-81 -134 Z','#ff9f32','#ffc871',3)
  for(let i=0;i<6;i++){
    ellipse(c,-103+i*2,-54+i*15,25,'#077d68',8,-.4)
    line(c,'#ffe6c7',2.5)
  }
  ellipse(c,-76,-86,5,'#15255b')
  path(c,'M-161 -25 Q-109 14 -69 107 L-146 52 Q-177 30 -161 -25','#e71d23','#ffc775',3)
  c.restore()
}
function crest(paired){
  return motif(606,c=>{
    circle(c,248,paired?'#2538aa':'#e96133')
    embroideryRing(c,230,40,paired?'#ff526f':'#ffc798',paired?'#ffe697':'#ffdda3',16)
    circle(c,210,paired?'#ff624c':'#ffb7da')
    circle(c,205,'#ffe5af',4)
    repeat(c,28,i=>{
      path(c,'M-22 193 Q-7 182 0 193 Q11 203 22 193',null,paired?'#ffcc85':i%2?'#f8eedb':'#f19b53',8)
    })
    if(paired){
      circle(c,166,'#e82b29')
      path(c,'M-166 83 Q0 136 166 83 Q65 162 0 185 Q-104 142 -166 83','#113aaf','#fbbe5b',7)
      for(const s of [-1,1])neck(c,s)
      path(c,'M0 90 Q37 69 0 153 Q-37 69 0 90','#158755','#ffd684',5)
    }else{
      circle(c,164,'#04afc5');circle(c,147,'#195692')
      repeat(c,70,()=>ellipse(c,0,141,3.2,'#ffe1c1',19,.34))
      for(const s of [-1,1]){
        at(c,0,s*53,-s*.12,1.02,c=>{
          for(let j=0;j<10;j++){
            ellipse(c,-80+18*j,s*61,13,'#fc5a25',27,.16*s)
            line(c,'#ffe3b0',2)
          }
          for(let j=0;j<7;j++){
            ellipse(c,116,s*(27+j*11),98-j*4,j%2?'#fee3c7':'#cf451d',7,.39*s)
            ellipse(c,140,s*(27+j*11),78-j*4,'#f4925a',2.5,.39*s)
          }
          path(c,'M-122 3 Q-155 -34 -98 -46 L-26 -42 Q-7 -50 33 -35 C156 49 64 82 -3 53 Q-61 30 -84 -16 L-116 -15 L-158 21Z','#ffdbf4','#d23f5a',5)
          path(c,'M-73 -28 Q-48 -66 -11 -51 Q96 -23 68 22 Q18 45 -37 -8Z','#ffadd9','#fff4c9',3)
          for(let k=0;k<6;k++){
            ellipse(c,-34+k*16,-26+k*6,2.5,'#a31553')
            ellipse(c,-27+k*15,-11+k*6,2.1,'#a31553')
          }
          for(let k=0;k<8;k++)ellipse(c,-86+k*14,-51-7*Math.cos(k*.45),6.8,'#35abbb',8,.32)
          ellipse(c,-132,-44,13,'#e83736');ellipse(c,-134,-44,4,'#ffdea7')
          ellipse(c,-116,-26,4.8,'#171527')
          ellipse(c,68,26,19,'#20adc0')
          ellipse(c,68,26,8,'#d22125')
          for(let j=0;j<9;j++){
            ellipse(c,-108+j*22,s*78,10,j%2?'#fe643d':'#db2432',19,.34)
            ellipse(c,-108+j*22,s*78,3,'#ffd295',5,.34)
          }
        })
      }
    }
  })
}
function wheel(){
  return motif(768,c=>{
    repeat(c,16,i=>{
      c.beginPath();c.arc(0,0,254,-.195,.195);c.arc(0,0,179,.195,-.195,true);c.closePath()
      c.fillStyle=['#2148c9','#ffd584','#198569','#ffbf87'][i%4];c.fill()
      line(c,'#fdf0ca',3)
      rect(c,['#103ac8','#ed532c','#087054','#f23929'][i%4],202,-21,42,42)
    })
  })
}
function jacquard(c,scale,base){
  const a=sheet(40,40,b=>{
    rect(b,base,0,0,40,40)
    at(b,20,20,.785,1,b=>{
      for(const [w,color] of [[28,'#ffd899'],[24,'#7d6a4b'],[21,'#ffaf69']])rect(b,color,-w/2,-w/2,w,w)
      for(const i of [-1,1]){
        ellipse(b,i*5,0,5,'#ee4737',3);ellipse(b,0,i*5,3,'#ee4737',5)
      }
    })
  })
  c.save();c.scale(scale,scale);rect(c,c.createPattern(a,'repeat'),-2000,-2000,4000,4000);c.restore()
}
function shadow(c,k=1){
  c.shadowColor='rgba(45,6,31,'+(.65*k)+')';c.shadowOffsetX=7*k;c.shadowOffsetY=8*k;c.shadowBlur=12*k
}
function sign(c,color){
  for(const [x,y,w,h,tint] of knot)rect(c,color?'#'+tint.toString(16).padStart(6,'0'):'#eed2bc',x*167,y*167,w*167,h*167)
  c.textAlign='left';c.textBaseline='top'
  c.fillStyle=color?'#3b271e':'#f6ddcf'
  for(const [label,y,size] of [['KOREA',7,68],['EXPO 2025',75,47],['OSAKA KANSAI JAPAN',129,22]]){
    c.font='bold '+size+'px Arial,sans-serif'
    const w=c.measureText(label).width
    c.save();c.translate(194,y);c.scale(277/w,1);c.fillText(label,0,0);c.restore()
  }
}

function prepare(){
  const flowers=[0,1,2].map(bloom)
  const disks=[badge('福','#ff6749','#35247b'),badge('壽','#ff604e','#262083'),badge('壽','#f5bb8c','#da3523')]
  const pieces=[crest(false),crest(true)],border=wheel()
  const garland=motif(240,c=>{
    circle(c,250,'#044a95')
    embroideryRing(c,214,19,'#10bee4','#cde9d9',27)
    stamp(c,disks[2],0,0,337)
  })
  const background=sheet(1500,880,c=>{
    rect(c,'#bc1141',0,0,1500,880)
    c.strokeStyle='#ee7b98'
    c.globalAlpha=.51
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      at(c,i*233+(j%2)*118,j*198,.46*((i+j)%5),1,c=>{
        circle(c,108,'#e46789',1.25)
        circle(c,98,'#e46789',1.5)
        repeat(c,22,()=>{ellipse(c,0,86,7,'#bc1141');line(c,'#dd5b88',1.5)})
        c.font='bold 108px serif';c.fillStyle='#d44c78';c.textAlign='center';c.textBaseline='middle'
        c.fillText(['壽','福'][(i+j)%2],0,0)
      })
    }
  })
  const orange=sheet(1350,830,c=>{
    jacquard(c,1.36,'#a86b52')
    for(const sign of [-1,1]){
      const x=675+sign*458
      for(let j=0;j<3;j++)stamp(c,disks[2],x-sign*110,12+j*510,193,-.18*sign)
      stamp(c,disks[sign<0?0:1],x,525,179,1.47*sign)
      const side=sign<0?0:1295
      rect(c,'#a81446',side,0,55,830)
      for(let j=0;j<17;j++)at(c,side+9,49*j,0,1,c=>{
        path(c,'M0 49V4H38V40H11V14H26V30H18',null,['#ef9c42','#199358','#3447a7'][j%3],7)
      })
    }
    stamp(c,disks[1],675,118,180,.14)
  })
  const small=sheet(196,196,c=>{
    rect(c,'#ffedd9',0,0,196,196)
    for(const x of [0,98,196])for(const y of [0,98,196])stamp(c,flowers[0],x,y,95)
    for(const x of [49,147])for(const y of [49,147])stamp(c,garland,x,y,75)
  })
  const patch=sheet(1350,500,c=>{
    rect(c,'#e6bd8e',0,0,1350,500)
    for(let i=0;i<270;i++){
      rect(c,'#fff9bd21',i*5,0,1,500)
      rect(c,'#97421c14',0,i*2,1350,1)
    }
    for(const [x,y] of [[220,237],[1215,375],[694,268]])at(c,x,y,0,1,c=>{
      repeat(c,7,()=>{ellipse(c,0,-70,62,'#f3cc9015',119);line(c,'#966e4536',1.6)})
    })
    const band=gradient(c,0,0,90,40,'#f2c883','#ffdfaf','#e8b675')
    for(const [x,y,w,h,color,angle] of [
      [25,70,108,65,'#74bcd4',0],[56,17,208,46,band,0],[543,0,22,177,'#704531',0],
      [1102,0,160,65,'#712e81',0],[313,307,159,224,'#2687ae',.74],
      [224,122,86,262,'#fbe1aa',.14],[790,175,171,148,'#ffa913',0],
      [957,236,395,25,'#baa183',0],[1117,344,194,44,'#86a6a8',0],
      [880,281,211,208,c.createPattern(small,'repeat'),0],[504,292,181,179,c.createPattern(small,'repeat'),.785]
    ])at(c,x,y,angle,1,c=>{rect(c,color,0,0,w,h);c.strokeStyle='#ad7e5c';c.lineWidth=2;c.strokeRect(0,0,w,h)
      c.setLineDash([3,2]);c.strokeStyle='#fff2bf';c.strokeRect(4,4,w-8,h-8)
      c.setLineDash([])
      if(h<=48||w<30)for(let x=7;x<w;x+=14)for(let y=7;y<h;y+=14)ellipse(c,x,y,4,'#ab4d3c82')})
    for(const [x,y,w] of [[13,384,95],[1246,223,58],[109,32,67],[984,85,85]]){
      stamp(c,flowers[1],x,y,w)
    }
    for(const [x,y,w] of [[512,417,164],[984,382,207]]){
      rect(c,'#ffebd287',x-w/2,y-w/2,w,w)
      for(let i=0;i<7;i++)for(let j=0;j<7;j++){
        const tx=x+(i-3)*w/7,ty=y+(j-3)*w/7
        stamp(c,flowers[(i+j)%2],tx,ty,23)
      }
      stamp(c,garland,x,y,w*.44)
    }
    for(let i=0;i<5;i++)at(c,235,154+i*39,.12,.78,c=>path(c,'M0 0H38V33H8V9H28V24H19',null,'#443163',6))
  })
  const blueCloth=sheet(630,630,c=>{
    rect(c,'#087581',0,0,630,630)
    for(let x=0;x<640;x+=20)for(let y=0;y<640;y+=20)at(c,x,y,.6,1,c=>circle(c,8,'#4ba7a6',1.4))
    for(const x of [90,540])for(const y of [70,560]){
      stamp(c,disks[0],x,y,157,.8)
      stamp(c,flowers[1],(x+315)*.52,y,54)
    }
    for(const [x,y] of [[35,315],[595,315],[315,40],[315,590]])stamp(c,disks[2],x,y,151)
    stamp(c,border,315,315,415)
    stamp(c,pieces[0],315,315,303)
  })
  return {flowers,disks,pieces,border,garland,background,orange,patch,small,blueCloth}
}

function parade(c,t,a){
  // 紅色の地に花が開き、二つの円紋が順に展開する。
  const fall=sat((t-14.47)/23.46)
  const cx=566+28*fall,cy=234+244*fall
  c.drawImage(a.background,-48,-281+fall*220)
  rect(c,'rgba(255,28,91,'+(.99-.99*rise(t,2.46,16.49))+')',0,0,1350,500)
  c.save();shadow(c)
  for(const [x,y,size,start,j] of [[1200,154,268,1.72,0],[21,365,276,2.46,1],[1017,20,126,4.45,3],[963,432,97,9.8,2],[193,-135,163,13.11,2]]){
    const w=size*rise(t,start-.64,start+5.6)
    if(w>.5)stamp(c,j===3?a.garland:a.flowers[j],x+fall*48,y+fall*239,w,.1+fall*.22)
  }
  const grow=rise(t,10.46,11.75)
  if(grow>0){
    at(c,cx,cy,0,grow,c=>{
      circle(c,228+41*rise(t,11.75,14.47),'#ffdaef')
      shadow(c,0)
      circle(c,152+33*rise(t,11.75,13.76),'#1984d7',34)
      circle(c,129,'#fff8ff')
      c.globalAlpha=rise(t,11.11,14.47)
      stamp(c,a.pieces[0],0,0,566,.65-1.04*fall)
    })
  }
  const pop=rise(t,36.6,37.93)
  const x=790,y=-316+189*rise(t,26.43,37.26)
  if(t>26.43)stamp(c,a.border,x,y,628,.15)
  if(pop>0){
    const q=rise(t,37.26,38.62)
    ellipse(c,734-59*q,57+194*q,249*pop,'#1536b1')
    shadow(c,0)
    ellipse(c,734-59*q,57+194*q,211*pop,q<.25?'#fffdf8':'#ff586e')
    c.globalAlpha=rise(t,38.62,40.68)
    stamp(c,a.pieces[1],675,252,514)
  }
  c.restore()
}
function lattice(c,t,a){
  const reveal=rise(t,39.94,45.28)
  const down=rise(t,53.35,57.38)
  const y=246+397*down
  c.save()
  if(reveal<1){
    c.beginPath()
    const cut=1350*(1-reveal)
    c.moveTo(1350,0);c.lineTo(1350,500)
    for(let i=25;i>=0;i--)c.lineTo(cut+(i%2?19:-19)-i*2,i*20)
    c.closePath();c.clip()
  }
  c.drawImage(a.orange,0,y-525)
  c.restore()
  const wheel=rise(t,41.96,45.28)
  if(wheel)stamp(c,a.border,675,y,475+230*wheel)
  stamp(c,a.pieces[1],675,y,502)
}
function cloth(c,t,a){
  const p=rise(t,55.34,60.71),q=rise(t,59.39,66.05)
  c.drawImage(a.patch,0,0)
  rect(c,'rgba(246,194,196,'+(.28*(1-q))+')',0,0,1350,500)
  for(const [x,y,w,delay] of [[500,33,144,1.5],[589,29,134,2],[770,276,87,.21],[1182,430,114,1],[51,232,60,1.43],[1113,69,73,.08]]){
    const k=rise(t-delay,60,65.39)
    if(k>0)at(c,x,y,.23,k,c=>{
      repeat(c,5,i=>ellipse(c,0,-w*.42,w*.27,i%2?'#427032':'#174b9e',w*.112,.18))
      stamp(c,a.flowers[1],0,0,w*.88)
    })
  }
  for(let i=0;i<5;i++)at(c,162,154+i*39,.12,.78*rise(t,60.71,63.33),c=>path(c,'M0 0H38V33H8V9H28V24H19',null,'#593d2d',6))
  if(p<1){
    c.save();c.beginPath()
    const h=-96+645*p
    c.moveTo(-10,555)
    for(let x=-10;x<1390;x+=20)c.lineTo(x,h+53*Math.sin(x*.0064+2*p)+22*Math.cos(x*.012-4*p))
    c.lineTo(1390,555);c.closePath()
    line(c,'#fd6e6f',24);c.clip()
    lattice(c,t,a)
    rect(c,gradient(c,0,h,13,h+163,'#fff3f5b0','#b1195a60','#00000000'),0,h-90,1350,320)
    c.restore()
  }
  if(t<77.45)return
  const s=rise(t,77.45,82.24)
  const folds=rise(t,80.13,85.54)
  at(c,647,1200-1100*s-847*folds,-.75,1,c=>{
    for(const [x,y,w,h,col] of [[-784,-305,678,929,'#f43116'],[-397,-441,674,829,'#7d3893'],[177,-218,623,726,'#061453'],[-449,57,402,730,'#3d9cdd'],[-77,228,519,571,'#e8740b'],[-360,493,879,542,'#602a73']]){
      shadow(c,.54)
      rect(c,col,x,y,w,h)
      shadow(c,0)
      rect(c,gradient(c,x,y,x+w,y+39,'#00000051','#ffffff42','#00000015','#ffffff20'),x,y,w,h)
    }
    for(let i=0;i<5;i++){
      rect(c,'#ffe4c3',-585,659+5*i,1310,1.8)
      rect(c,'#d39bad',-585,662+5*i,1310,1.6)
    }
    rect(c,c.createPattern(a.small,'repeat'),-590,681,1271,625)
    rect(c,'#ffcbda80',-590,681,1271,625)
    for(let j=0;j<5;j++)stamp(c,a.disks[j%3],-470+j*240,845,195,.21)
  })
}

const fabrics=[
  ['#005e77','#28aab0','#13889b'],
  ['#ca4700','#ffbf39','#ff8622'],
  ['#0b0858','#2643fe','#181097'],
  ['#aa1610','#ff3623','#f52014'],
  ['#040333','#2243fc','#0509ac'],
  ['#85382b','#ffdb9d','#e69957'],
  ['#220353','#a555f7','#69228c'],
  ['#070318','#321c4d','#100824'],
  ['#6b0303','#ff290f','#c21006']
]
// 画面左右の布を、四隅から畳まれていく順に重ねる。
function fold(c,a,k,p){
  const colors=fabrics[k]
  const size=339*(1-.087*p),hinge=338-239*rise(p,0,.735)
  c.save()
  c.beginPath()
  for(let j=0;j<4;j++){
    c.moveTo(0,-size)
    c.quadraticCurveTo(hinge*.44,-size+167*p,hinge,-hinge)
    c.quadraticCurveTo(size-168*p,-hinge*.47,size,0)
    c.lineTo(0,0);c.closePath()
    c.rotate(tau/4)
  }
  c.clip()
  if(k===0)stamp(c,a.blueCloth,0,0,680)
  else{
    rect(c,gradient(c,-335,-90,323,117,...colors),-350,-350,700,700)
    if(k===2||k===4||k===7){
      c.globalAlpha=.13
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)stamp(c,a.disks[2],i*163,j*163,164,.32)
      c.globalAlpha=1
    }
  }
  const corner=hinge-195*rise(p,.0,.89)
  if(p>.002)repeat(c,4,j=>{
    const x=corner,y=corner
    c.save()
    c.beginPath();c.moveTo(-2,-size-6)
    c.lineTo(hinge+32,-hinge-32)
    c.lineTo(size+6,0)
    c.bezierCurveTo(size*.87,-.42*y+42*p,.36*size+.57*x,-.53*y-31*p,x,-y)
    c.bezierCurveTo(.53*x-36*p,-.38*size-.55*y,.51*x+46*p,-.84*size,-2,-size-6)
    c.closePath()
    shadow(c,.96*p)
    c.fillStyle=k===0?c.createPattern(a.small,'repeat'):gradient(c,0,-size,size*.74,-19,colors[0],colors[1],colors[2],colors[1])
    c.fill()
    shadow(c,0)
    c.clip()
    rect(c,gradient(c,0,-size,size,0,'#00000075','#ffffff19','#15010e68','#fff4d440','#10000d91'),-46,-size-3,size+55,size+39)
    for(let i=0;i<6;i++){
      const offset=(i-3)*11*p
      path(c,'M'+(size-9)+' 0 Q'+(size*.45)+' '+(offset-.46*y)+' '+x+' '+(-y),null,i%2?'#ffffff18':'#13021819',5+p*7)
      path(c,'M0 '+(-size+9)+' Q'+(.46*x+offset)+' '+(-size*.48)+' '+x+' '+(-y),null,i%2?'#0a010b24':'#ffffff21',4+p*8)
    }
    c.restore()
  })
  rect(c,gradient(c,-10,-310,8,310,'#ffffff1c','#16040c21','#ffffff06','#170a0e47','#ffffff22'),-340,-340,680,680)
  c.restore()
}
function pairs(c,t,a){
  const starts=[86.05,89.51,92.17,95.56,98.22,100.23,102.93,105.62,107.62]
  const ends=[95.56,95.56,100.90,102.28,103.60,105.62,110.28,109.62,112.32]
  const leave=rise(t,112.32,116.32)
  const last=rise(t,110.95,113.68)
  for(const s of [-1,1]){
    c.save()
    c.translate(675+337.5*s,250+leave*s*503)
    c.scale(-s,1)
    c.beginPath();c.rect(-337.5,-810,675,1620);c.clip()
    for(let k=8;k>=0;k--){
      if(k<8&&t>=ends[k])continue
      if(k&&t<starts[k-1])continue
      let p=sat((t-starts[k])/(ends[k]-starts[k]))
      if(k===8){
        c.rotate(.20*last)
        c.scale(1-.35*last,1-.35*last)
      }
      const fade=k===8?1:1-rise(p,k===0?.723:.826,1)
      if(k===2)p=rise(t,92.17,99.56)
      if(k===0)p=rise(t,86.05,93.54)
      c.save()
      c.scale(fade,fade);fold(c,a,k,p);c.restore()
    }
    c.restore()
  }
}
function title(c,t){
  const riseUp=rise(t,117,119.68),color=rise(t,122.34,123.68)
  c.save()
  c.translate(440,172)
  c.globalAlpha=riseUp
  if(color<1){
    const x=(1-rise(t,119,122.34))*-35+rise(t,119,122.34)*25
    c.shadowColor='#68362480';c.shadowOffsetX=x*riseUp;c.shadowOffsetY=27*riseUp;c.shadowBlur=25
    sign(c,false)
    c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetX=0;c.shadowOffsetY=0
    for(let j=7;j>0;j--){
      c.save();c.translate(-.38*j,j*riseUp);c.globalAlpha=.17
      sign(c,false);c.restore()
    }
    sign(c,false)
  }
  if(color>0){c.globalAlpha=color;sign(c,true)}
  c.restore()
}

export function embroidery(mobile){
  const canvas=sheet(mobile?864:1350,mobile?320:500)
  const c=canvas.getContext('2d')
  c.scale(canvas.width/1350,canvas.height/500)
  let a
  function draw(t){
    a??=prepare()
    rect(c,'#e6c4b2',0,0,1350,500)
    if(t<45.28)parade(c,t,a)
    if(t>=39.94&&t<55.34)lattice(c,t,a)
    if(t>=55.34&&t<85.54)cloth(c,t,a)
    if(t>84.83&&t<116.32){
      c.save()
      c.globalAlpha=rise(t,84.83,85.54)
      pairs(c,t,a)
      c.restore()
    }
    if(t>=117)title(c,t)
  }
  return {canvas,draw}
}
