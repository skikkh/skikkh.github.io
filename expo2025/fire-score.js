// 閉幕日の記録から読み取った開花時刻。画面で重なる房は視差が付くように別々に配置する。
export function fireScore(){
  let seed=307184
  const rand=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/2**32}
  const list=[]
  const colors={
    gold:[1,.59,.25],white:[1,.935,.865],red:[1,.085,.09],pink:[1,.209,.54],
    blue:[.22,.32,1],violet:[.69,.39,1],green:[.205,.95,.58],aqua:[.21,.79,1],
    peach:[1,.459,.273],silver:[.855,.846,1],amber:[1,.365,.09],lemon:[1,.855,.42]
  }
  function flower(t,x,y,r,hues,form='bloom',duration=2.65){
    const [a,b=a]=hues.split(' ')
    const depth=rand()*45-22
    const p=[-166-.963*x-.27*depth,y,594-.27*x+.963*depth]
    list.push({t,p,r,a:colors[a],b:colors[b],form,duration,seed:Math.floor(rand()*40900)})
  }
  function row(t,n,w,y,r,hues,form='bloom',d=2.77,arc=0,jitter=.23){
    for(let i=0;i<n;i++){
      let x=(i/(n-1)-.5)*2
      flower(t+rand()*jitter,x*w*.5+(rand()-.5)*6,y+arc*(1-x*x)+(rand()-.5)*10,r*(.89+.22*rand()),Array.isArray(hues)?hues[i%hues.length]:hues,form,d*(.91+.15*rand()))
    }
  }
  function spray(t,n,w,h,span){
    for(let i=0;i<n;i++)flower(t+span*rand(),w*(rand()-.5),h+63*rand(),13+rand()*23,['white gold','pink silver','red gold','amber white'][i%4],'pearl',1.5)
  }
  flower(3.22,0,171,83,'pink silver','lace',3.84)
  row(5.63,2,161,118,37,'gold white','pearl',1.58)
  for(let i=0;i<3;i++)flower(10.24+i*3.96,[88,-92,-20][i],113+i*10,62+i*5,'red gold','bloom',2.96)
  row(23.95,2,94,140,57,['gold pink','amber green'],'bloom',3.45,0,.39)
  row(28.68,3,196,132,68,['violet pink','red green','violet pink'],'bloom',3.36,23,.12)
  row(34.1,3,177,115,57,['pink red','violet aqua','red gold'],'bloom',3.15,18,.61)
  flower(37.78,-86,171,86,'pink violet','bloom',3.95)
  flower(40.6,74,192,104,'silver violet','bloom',3.52)
  row(44.27,3,180,128,54,['pink white','pink gold','pink white'],'bloom',3.14,8,.38)
  spray(46.8,13,224,103,3.36)
  row(49.4,3,157,142,49,'peach red','palm',3.1,22)
  row(54.55,3,199,142,67,['red amber','lemon green','red gold'],'bloom',3.03,25)
  row(56.73,2,173,127,71,'red gold','bloom',2.47)
  for(let j=0;j<5;j++){
    let t=59.4+j*3.28
    row(t,5,234,73,26,['amber gold','peach gold','gold amber'],'pearl',2.2,18)
    row(t+.67,3,183,108,58,j%2?'amber gold':'gold amber','willow',4.28,24)
    row(t+1.22,4,198,96,24,j%2?'red white':'green gold','pearl',1.45,-15,.41)
    spray(t+1.7,7,220,58,1.48)
  }
  for(let j=0;j<4;j++){
    row(76+j*4.14,3,215,137,74,j%2?'peach gold':'gold amber','willow',4.65,46)
    row(76.89+j*4.14,3,172,119,46,['pink amber','gold pink','pink gold'],'palm',2.73,6,.95)
    spray(77.18+j*4.17,10,223,89,2.75)
  }
  row(92.05,3,241,155,87,'gold peach','willow',5.45,22,.42)
  spray(92,24,246,108,3.89)
  row(96.15,2,126,159,61,'peach gold','lace',3.88)
  row(104.77,4,204,109,55,['pink white','silver gold'],'bloom',3.18,48,.82)
  row(105.49,3,190,116,80,'violet silver','lace',4.14,81,.78)
  flower(106.31,0,219,89,'pink white','lace',4.27)
  flower(107.53,0,157,132,'white gold','willow',6.97)
  row(119.77,3,175,130,61,['silver violet','peach silver','silver violet'],'palm',3.89,30,.55)
  flower(120.44,2,194,93,'green violet','lace',3.59)
  row(133.55,2,99,160,61,['red gold','pink violet'],'bloom',2.81)
  flower(134.93,-99,173,58,'aqua silver','bloom',2.94)
  flower(135.25,91,173,53,'white green','bloom',3.13)
  row(139.66,3,197,116,51,['gold white','red amber','violet white'],'palm',4.28,14,.34)
  row(145.91,3,195,137,64,['blue pink','red violet','blue pink'],'bloom',3.34,29,.24)
  flower(146.67,2,163,57,'red amber','bloom',2.49)
  row(151.9,3,174,143,50,'pink silver','palm',3.21,-12,.44)
  row(158.21,3,168,138,49,['green white','amber silver','green white'],'palm',2.48,24)
  spray(159,5,146,107,1.6)
  row(162.7,3,216,150,59,['aqua blue','amber blue','pink blue'],'bloom',3.13,-28)
  flower(164.19,12,157,84,'white gold','disk',3.55)
  row(167.7,3,182,136,65,['violet gold','silver pink','gold violet'],'bloom',3.37,29)
  flower(175.17,0,171,105,'gold red','bloom',4.22)
  flower(182.83,-4,165,109,'pink gold','bloom',4.)
  flower(183.19,0,165,70,'violet white','palm',3.41)
  row(193.03,4,185,130,79,'silver blue','bloom',4.61,43,.7)
  flower(193.53,0,194,108,'violet blue','bloom',5.1)
  row(193.9,6,212,77,30,'blue silver','pearl',3.15,10)
  row(199.98,5,183,120,42,'silver violet','bloom',2.46,17)
  row(201.11,2,106,135,61,'red pink','bloom',3.45)
  row(201.82,3,145,150,73,'peach gold','palm',3.24,27,.81)
  row(205.8,3,183,138,50,'blue pink','bloom',2.41,16)
  row(207.2,3,178,119,47,'violet pink','lace',2.66,23,.45)
  row(208.1,2,117,161,85,'pink red','bloom',3.91)
  row(210.78,5,208,103,32,'white gold','palm',2.06,0,.15)
  flower(211.12,0,195,86,'pink blue','bloom',3.89)
  row(215.37,4,200,61,28,'amber gold','palm',3.16)
  flower(216.38,0,185,81,'amber blue','bloom',4.13)
  flower(218.86,0,175,94,'red pink','bloom',4.31)
  flower(221.43,-5,190,90,'violet silver','bloom',3.78)
  row(224.7,5,194,89,39,'red amber','bloom',1.9,20,.45)
  row(225.46,4,217,128,60,'blue gold','bloom',2.97,13,.24)
  row(229.78,4,212,128,57,'amber pink','lace',2.97,12,.29)
  row(232.86,4,184,129,45,'gold green','lace',2.83,17,.22)
  for(let j=0;j<6;j++)row(234.41+j*1.1,6,214,98+j*3,33,['white pink','red gold','peach green','red gold'][j%4],'palm',1.78,13,.42)
  for(let j=0;j<10;j++){
    row(239.84+j*2.42,7,232,100,44,'white gold','willow',3.47,3,.33)
    if(j%2===0)row(240.72+j*2.41,3,188,144,63,['pink blue','gold violet','blue pink'],'bloom',3.67,41,.46)
    if(j===8)row(260.55,3,196,191,77,'pink silver','lace',3.94,34)
  }
  row(263.4,3,207,143,89,'lemon gold','willow',4.65,18)
  spray(264.55,28,209,68,3.62)
  row(265.12,3,198,127,69,'pink red','bloom',3.04,11)
  row(267.23,3,199,117,65,'peach red','lace',2.93,10,.68)
  row(271.82,3,185,93,48,['pink silver','violet pink','pink silver'],'bloom',3.18,84)
  row(272.47,3,176,115,47,'white peach','palm',3.02,29)
  row(273.76,2,125,132,68,'red gold','palm',3.91)
  row(275.79,3,174,139,60,'gold amber','palm',4.92,29)
  row(278.67,5,193,85,38,'red pink','bloom',3.01,13)
  row(280.32,3,175,167,84,'gold peach','willow',6.86,17)
  row(285.63,5,220,92,34,'white gold','pearl',2.95,5)
  row(286.62,5,194,105,58,'white gold','willow',5.44,12)
  row(287.37,3,190,166,86,'lemon gold','willow',6.38,22)
  row(288.32,3,167,152,94,'white gold','willow',6.21,35)
  spray(294.4,11,192,55,1.79)
  row(296.23,5,207,112,37,'peach white','pearl',2.8,11,.35)
  row(297.89,5,205,96,52,'white gold','willow',6.44,28,.38)
  row(298.81,3,191,143,87,'gold white','lace',5.7,37)
  row(299.6,3,179,160,98,'white gold','willow',7.84,38,.59)
  flower(300.21,0,183,134,'white gold','willow',8.73)
  return list.sort((a,b)=>a.t-b.t)
}
