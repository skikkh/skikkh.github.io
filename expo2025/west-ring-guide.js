// W07南、West-44と06OC95871E。右側の三段はTOPPANの納入写真に写った西向きの面のみ。
// 色丸・ピクトを識別できる範囲で、近景と遠景を同じ版から作図する。
export function westRingGuide(c,w,h,symbol){
 c.scale(w/184,h/584)
 const ink='#25292e',snow='#fff'
 const color={F:'#b0b92d',X:'#69446b',S:'#d86633',L:'#83ae38',W:'#0764a2',C:'#129aca',E:'#c92339',P:'#008164'}
 const rect=(x,y,b,d,col)=>{c.fillStyle=col;c.fillRect(x,y,b,d)}
 function disk(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function text(s,x,y,width,height,weight=600,col=ink){
  c.font=weight+' 56px "Clarimo UD PE","A P-OTF UD Shin Go Pr6N",Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
  c.textAlign='left';c.textBaseline='alphabetic'
  const a=c.measureText(s)
  c.save();c.fillStyle=col;c.translate(x,y)
  c.scale(width/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft),height/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent))
  c.fillText(s,a.actualBoundingBoxLeft,a.actualBoundingBoxAscent);c.restore()
 }
 function path(p,b,col=ink){
  c.beginPath()
  for(const [u,v]of p)c.lineTo(u,v)
  c.strokeStyle=col;c.lineWidth=b;c.lineJoin='miter';c.lineCap='butt';c.stroke()
 }
 rect(0,0,184,584,'#fafafa')
 for(const y of [184,390])rect(14,y,157,.58,'#9fa2a6')
 function badge(x,y,key,range='',width=30.6){
  c.fillStyle=color[key];c.beginPath();c.roundRect(x,y,width,30.6,15.3);c.fill()
  const lw={W:19.6,F:11,L:11.3,X:13.8}[key]||13.5
  text(key,x+(range?(key==='W'?6.4:10):(width-lw)/2),y+8.5,lw,13.8,700,snow)
  if(range)text(range,x+25.7,y+(range.length===2?9:13.4),width-33.2,range.length===2?13.3:8.7,700,snow)
 }
 function pic(x,y,id){
  disk(x,y,7.55,id==='X'||id==='F'?color[id]:ink)
  if(id==='F'||id==='X'){text(id,x-3.2,y-3.8,6.4,7.6,700,snow);return}
  if(id==='i'){text('i',x-1.9,y-5.6,3.8,11.2,800,snow);return}
  c.save();c.translate(x,y)
  if(id==='昇'){
   path([[-4,-.7],[4,-.7],[4,4.9],[-4,4.9],[-4,-1.1]],.73,snow)
   for(const s of [-1,1]){
    const x=s*2.1
    path([[x,-5.8],[x,-1.75]],.73,snow)
    const y=-3.8+s*1.95
    path([[x-1.49,y-1.49*s],[x,y],[x+1.49,y-1.49*s]],.75,snow)
   }
   for(const x of [-2.2,0,2.2]){disk(x,.59,.6,snow);rect(x-.64,1.38,1.28,2.5,snow)}
  }else{
   c.lineJoin='round'
   path([[-4.8,4],[-1.6,4],[3.8,-1.6],[5.3,-1.6],[5.3,-3.6],[3.1,-3.6],[-2.3,2],[-4.8,2],[-4.8,4.45]],.9,snow)
   disk(-1.65,-3.85,.95,snow);rect(-2.37,-2.57,1.45,3.97,snow)
  }
  c.restore()
 }
 function line(x,y,s,j,t,e){
  text(s,x,y,j,6.6,650);text(t,x,y+8.9,e,4.37,600)
 }

 path([[30,39],[30,11]],3.9);path([[19,22],[30,11],[41,22]],3.9)
 badge(14,47,'F');badge(14,83,'C','19-23',64);badge(84,83,'S','01-07',64)
 pic(21.7,128,'歩');line(33.4,122.5,'エスカレーター',55.8,'Escalator',21)
 pic(21.7,148.3,'F');line(33.4,142.6,'静けさの森',40.8,'Forest of Tranquility',47.8)
 line(14,163,'大地の広場',40.8,'Ground Plaza',32)
 text('だいちのひろば',59,164.7,39,5.2,500)
 path([[43,224],[43,207],[16,207]],3.9);path([[26.4,197],[16,207],[26.4,217]],3.9)
 line(50,211,'リング下左折',47.1,'Turn Left Under the Grand Ring',74.8)
 badge(14,232,'E');badge(14,267,'W','01-06',64);badge(84,267,'C','01-18',64)
 pic(22,312.5,'昇');line(34,307,'エレベーター',47.7,'Elevator',19.1)
 symbol(22,333,7.55,'トイレ');line(34,327.5,'トイレ',21,'Toilets',14)
 symbol(22,353,7.55,'休憩')
 for(const [id,x,y]of [['i',36,349],['トイレ',45,349],['救護',36,358],['当日登録',45,358]])symbol(x,y,3.71,id)
 line(52,347,'休憩所',25,'Rest Area',21.4)
 symbol(22,374,7.55,'バス')
 text('e Mover',34,368,32,6.6,650)
 disk(72,371.2,3.82,ink);text('6',70.58,369.2,2.93,4.27,700,snow)
 text('リング西ターミナル',77.6,368,70.1,6.6,650)
 text('e Mover Grand Ring West Terminal',34,377,78,4.37,600)
 path([[142,431],[142,409.5],[169,409.5]],3.9);path([[158.3,399.1],[169,409.5],[158.3,419.9]],3.9)
 text('リング下右折',86,415.2,47.1,6.6,650)
 text('Turn Right Under the Grand Ring',55.2,424.1,78,4.37,600)
 badge(104,437,'P');badge(141,437,'X')
 badge(50,473,'S','08-23',64);badge(120,473,'W','11',51.5)
 pic(163.5,520,'昇');text('エレベーター',103,514.5,48.6,6.6,650);text('Elevator',132.5,523.4,19,4.37,600)
 pic(163.5,540,'X');text('いのちパーク',103,534.6,48.6,6.6,650);text('Inochi Park',126.2,543.5,25.3,4.37,600)
 text('ウォータープラザ',107.6,554.7,63.4,6.6,650);text('Water Plaza',142.1,563.6,28.9,4.37,600)
 // 距離の数字は未確定。別地点の案内柱から代入しない。
 for(const [x,y,rows]of [
   [97,125,["0001100000","1102211110","2311343321","2320244421","0101234422","1003323432","1102211331"]],
   [82,145,["0000010011","1000001100","2211102100","2323311221","1322410244","0121210244","0122112222"]],
   [106,166,["0000000000","1101012100","2322212300","1422321233","1433430144","1344421134","0123311111"]],
   [90,309.4,["0000000000","2201111110","3312334311","2213444431","1103444443","1101344443","1100122221"]],
   [63,330,["0001111000","1102112211","2212212343","2211221444","1211233334","1102223212","0002101101"]],
   [87,350,["0000000000","1010011000","2221111111","3444311222","2344411213","2344332002","1232232001"]],
   [157,370.5,["0000000000","0000001000","2222014200","2344214422","2244212433","2143113440","2122113230"]],
   [83,517.3,["2100011110","3212323210","1123443111","1112443111","3213433320","3111112310","1100001100"]],
   [83,537.3,["2311112310","4321124431","3122332343","1212322344","2411112434","2210002211","1000001000"]],
   [86,557.5,["0210022110","1320233331","2421111433","3421221444","2311111443","0100001111","0000000000"]]
 ]){
   for(let j=0;j<7;j++)for(let i=0;i<10;i++){
     const v=+rows[j][i]
     if(v)rect(x+i*.9,y-.55+j*.735,.95,.79,['','#c0c4c9','#888d94','#555b63',ink][v])
   }
   text('m',x+9.18,y+1.14,3.79,3.05,600)
 }
}
