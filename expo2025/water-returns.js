// 水辺西棟の資源回収箱。壁の3-88-0、06OC95982Cの断面と会期映像 xDMGTCfOWek 3139〜3145秒。
// 印刷面は会場の同系統の箱から読める区分。各箱の細字と扉の鍵位置は近似。
import * as T from './lib/three.module.min.js'
import {fixedPrint} from './static-memory.js'
import {contacts} from './contacts.js'

const labels=[
  ['燃やすごみ','Combustible waste'],
  ['燃やさないごみ','Non-combustible waste'],
  ['紙ごみ','Paper'],
  ['プラスチック','Plastic'],
  ['かん','Cans'],['びん','Bottles'],
  ['ペットボトルキャップ','Plastic bottle caps'],['ペットボトル','Plastic bottles'],
  ['飲み残し','Leftover drinks'],['生ごみ・食品廃棄物','Organic / Food waste']
]
function printSheet(map){
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const a=c.getContext('2d')
  a.fillStyle='white'
  a.fillRect(0,0,1024,1024)
  const text=(s,x,y,size,w)=>{
    a.font='700 '+size+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
    a.textAlign='center'
    a.fillText(s,x,y,w)
  }
  const line=p=>a.stroke(new Path2D(p)),solid=p=>a.fill(new Path2D(p))
  const ring=(x,y,r)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
  for(let j=0;j<labels.length;j++){
    a.save()
    a.translate(j%4*256,(j>>2)*256)
    if(j===9){a.fillStyle='#181c24';a.fillRect(0,0,256,256)}
    a.lineWidth=7;a.lineCap='round';a.lineJoin='round'
    a.fillStyle=a.strokeStyle=j===9?'#fff':'#0e1115'
    if(j<2){
      solid('M127 30 C148 49 136 77 157 81 L162 64 C207 124 151 151 135 146 Q158 124 130 95 Q104 126 121 146 C84 139 64 105 98 69 L102 85 Q127 65 127 30')
      if(j===1){a.lineWidth=8;ring(129,90,67);line('M82 43L176 137')}
    }else if(j===2){
      line('M78 85L106 34H171L148 83L78 85V142H151L179 114V39L171 34M149 86V142M96 107H131M96 124H118M119 50H149M111 66H140')
    }else if(j===3){
      line('M79 61H174L162 137H92ZM100 61V41H131V61M115 75L151 88L136 124L103 112ZM99 139H155M152 60L165 45')
    }else if(j===4){
      solid('M97 48H159L154 59L160 67V135L155 146H102L96 135V67L102 59Z')
      a.fillStyle='white';a.fillRect(102,55,53,4);a.fillRect(101,130,55,4)
    }else if(j===5){
      solid('M116 33H140V45H116ZM117 49H139V69L154 86V140Q155 146 148 146H108Q102 146 102 140V86L117 69Z')
      a.fillStyle='white'
    }else if(j===7){
      // 3169.336秒。ボトルの輪郭と外れたキャップは左、右の順。
      a.fillRect(117,32,22,9)
      a.lineWidth=5
      line('M117 47H139L148 57V85L145 91L148 97V109L145 115L148 121V142H108V121L111 115L108 109V97L111 91L108 85V57Z')
    }else if(j===6){
      a.save();a.translate(146,52);a.rotate(.35)
      a.beginPath();a.ellipse(0,0,30,13,0,0,Math.PI*2);a.fill()
      for(let k=0;k<7;k++)a.fillRect(-28+k*8.5,13,5,17)
      a.restore()
      a.lineWidth=5;line('M88 143V132L103 116V106H127V116L142 132V143M101 112H129')
    }else if(j===8){
      line('M74 83L124 29L172 89L140 123ZM75 83L139 123M107 116H62')
      solid('M135 138Q109 130 83 138L66 140H145Z')
    }else{
      solid('M76 79Q80 56 118 62Q122 91 108 115Q106 129 90 137H165Q133 119 146 66Q167 62 178 79Q161 45 129 58Q102 48 76 79M128 54Q101 53 105 33Q123 32 128 54M128 54Q138 24 164 32Q157 52 128 54')
    }
    a.fillStyle=j===9?'#fff':'#0e1115'
    text(labels[j][0],128,190,25,224)
    text(labels[j][1],128,217,17,224)
    a.restore()
  }
  // 回収袋のある別筐体。赤と青の境、丸い表示と投入口。
  a.save();a.translate(512,512)
  // 協賛社の実機と会期の同型箱。金属環の中心は印刷した円の左下。
  a.fillStyle='#53a8c8';a.fillRect(0,0,256,256)
  a.fillStyle='#bd2936';solid('M128 0H256V256H128Z')
  // 上の二つの弧は山形の両辺から4画素以上内側に収める。
  a.translate(128,148);a.scale(.91,.91);a.translate(-128,-142)
  a.fillStyle='#0a3765';a.beginPath();a.arc(128,142,91,0,Math.PI*2);a.fill()
  a.save();a.clip()
  a.fillStyle='#f8f9f9';a.fillRect(32,118,192,118)
  a.fillStyle='#bd2936';a.fillRect(32,136,192,5)
  a.fillStyle='#fff';text('ペットボトルは',128,80,12,128)
  text('新しいペットボトルに',128,95,12,144)
  text('生まれ変わります',128,110,12,140)
  a.fillStyle='#121419';text('ペットボトル',153,133,15,112)
  text('Plastic',168,158,16,61);text('bottle',168,175,16,61);text('only',168,192,16,48)
  a.strokeStyle='#191b20';a.lineWidth=4
  line('M112 151H124V160L130 166V208H106V166L112 160Z')
  a.restore()
  a.strokeStyle='#bd2936';a.lineWidth=6;ring(128,142,88)
  a.strokeStyle='#102746';a.lineWidth=4;ring(128,142,93)
  a.strokeStyle='#fff';a.lineWidth=2;ring(128,142,96)
  for(const [legend,r,step,col] of [['BOTTLE TO BOTTLE',113,.108,'#fff'],['CLOSE THE LOOP',99,.102,'#111924']]){
    a.save();a.translate(128,142);a.fillStyle=col;a.font='900 14px sans-serif';a.textAlign='center'
    for(let j=0;j<legend.length;j++){
      a.save();a.rotate((j-(legend.length-1)*.5)*step);a.fillText(legend[j],0,-r,12);a.restore()
    }
    a.restore()
  }
  a.restore()
  map.image=c
  fixedPrint(map)
  map.needsUpdate=true
}

// 水辺西棟、3-88-0の外の4台。たきコーポレーションの会期の制作例と協会Shinpo-40。
// 各商品の数字は同じ並びの会場内のサントリー機の接写から。開幕前の天然水広告とは別。
function waterWestPrint(width){
  const c=document.createElement('canvas')
  c.width=c.height=width
  const g=c.getContext('2d')
  g.scale(width/2048,width/2048)
  const paper='#fafaf4',navy='#0c2852',sky='#134891',red='#b72333',black='#141523'
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const oval=(x,y,a,b,col)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=col;g.fill()}
  const art=(col,d)=>{g.fillStyle=col;g.fill(new Path2D(d))}
  function row(s,x,y,h,w,col=navy,b=700){
    g.font=b+' '+h+'px Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle'
    g.save();g.translate(x,y);g.scale(w/Math.max(1,g.measureText(s).width),1)
    g.fillText(s,0,0);g.restore()
  }
  const chrome=g.createLinearGradient(0,10,0,285)
  chrome.addColorStop(0,'#8f9aab');chrome.addColorStop(.26,'#f4f6f4')
  chrome.addColorStop(.83,'#e7eef1');chrome.addColorStop(1,'#b8bfc1')
  const colors=['#b4d6e9','#a7bd50','#cf833b','#ffd52c','#edf2f5','#342018','#435391','#f5e5ad']
  const shade=g.createLinearGradient(-38,0,38,0)
  for(const [a,b] of [[0,.41],[.14,.1],[.22,.01],[.72,.04],[.92,.13],[1,.39]])shade.addColorStop(a,'rgba(20,33,42,'+b+')')
  function bottle(k){
    const cc=colors[k]
    box(-36,9,72,181,cc)
    oval(0,9,36,6,cc);oval(0,189,36,4,cc)
    if(k===0){
      art('#f5f5ed','M-36 97L-10 57L0 62L12 44L36 83V179H-36Z')
      art('#438ec5','M-36 77L-22 68L-12 77L12 48L25 75L15 68L6 74L4 65L-5 75L-21 73Z')
      row('SUNTORY',0,83,8,37,sky);row('天然水',0,104,24,68)
      row('Natural Mineral Water',0,123,7,63)
      trace(0)
    }else if(k===1){
      oval(0,84,36,33,'#e0e1b7')
      box(-13,55,26,60,'#fffae4')
      g.save();g.rotate(-.04)
      for(const [i,s] of [...'伊右衛門'].entries())row(s,0,63+14*i,14,14,'#2f4e29')
      g.restore()
      row('伊右',-23,103,13,21,'#355f27')
      row('緑茶',0,174,11,25,'#3d5823')
    }else if(k===2){
      art('#5bb2cc','M-36 7H36V132L-36 144Z')
      art('#efd68c','M-36 10Q8 28 36 45L8 39L-24 21Z')
      art('#fff1d3','M-36 78L36 64V128L-36 137Z')
      row('やさしい',-17,94,9,31)
      row('麦茶',12,93,24,44,'#6b301f')
      row('600',-13,125,19,39,red)
      row('麦茶',17,120,10,30,'#99211c')
      row('600',0,176,23,57,'#fffbe3')
    }else if(k===3){
      art('#fff5a6','M-36 101Q-5 70 36 89V169H-36Z')
      oval(0,97,29,29,'#f6ca13')
      row('C.C.',0,92,29,60,'#2a6142',900)
      row('Lemon',0,116,20,65,'#2a6142',900)
      row('SUNTORY',0,158,9,44,'#2a6142')
    }else if(k===4){
      box(-36,17,72,120,'#b0d7e1')
      art('#5a9438','M-25 51Q0 52 4 80Q-21 73-25 51M26 55Q19 74 3 73Q5 48 26 55')
      box(-36,82,72,28,paper)
      row('GREEN',0,87,16,60,'#284026');row('DA・KA・RA',0,103,13,63,'#284026')
      box(-36,148,72,42,'#4277b2')
      row('7種の素材の',0,163,10,53,paper);trace(1)
    }else if(k===5){
      row('CRAFT',0,65,18,63,'#dbb46d')
      oval(0,92,31,25,'#ae865d')
      row('BOSS',0,92,22,59,'#302728')
      box(-36,113,72,25,'#c89345')
      row('BLACK',0,126,16,53,'#1d1e23')
    }else if(k===6){
      for(let k=0;k<6;k++){
        g.save();g.translate(-34,38+k*24);g.rotate(.29)
        box(0,0,68,14,'#ce3154');box(0,0,68,3,paper)
        g.restore()
      }
      box(-36,10,72,24,black);row('万博オリジナル',0,22,13,69,paper)
      oval(0,105,31,30,paper);oval(0,93,26,14,'#b92433');oval(0,119,24,12,'#233c7e')
      box(-29,96,58,17,paper)
      row('PEPSI',0,105,15,50,black,900)
      row('ZERO',0,130,10,38,paper);row('PEACH',0,147,12,51,paper)
      row('Pepsi',0,178,13,40)
    }else{
      art('#72a646','M-14 0Q12 0 14 30Q-10 27-14 0')
      box(-35,52,70,89,'#df6a60')
      oval(0,91,30,31,'#ef7a64')
      for(const a of [-12,12])oval(a,87,2.5,4,'#712439')
      art('#8f2529','M-11 97Q0 108 11 97Q0 115-11 97')
      row('なっちゃん',0,128,10,57,paper)
      row('Fruit Juice',0,169,11,58,'#582d24')
      row('りんご',0,182,8,33,'#552b21')
    }
    if(k>=1&&k<=5){
      oval(14,27,20,20,red)
      if(k===4)row('600',14,28,13,29,paper)
      else{
        const cap=[null,['味わい','京都'],['ミネラル','ゼロ'],['ビタミンC','たっぷり!'],null,['更に','進化!']][k]
        if(k===2)box(-5,27,38,15,'#2591c5')
        for(let i=0;i<2;i++)row(cap[i],14,21+12*i,9,29,paper)
      }
    }
    box(-36,9,72,181,shade)
    box(-29,10,3,177,'rgba(255,255,255,.31)')
  }
  const details=[[["#325886",-28,161,56,20,33,9,"M0 0h6v1H0ZM30 0h3v1H30ZM0 1h5v1H0ZM12 1h7v1H12ZM31 1h2v1H31ZM0 2h6v1H0ZM12 2h8v1H12ZM22 2h2v1H22ZM31 2h2v1H31ZM1 3h1v1H1ZM5 3h2v1H5ZM10 3h5v1H10ZM18 3h1v1H18ZM1 4h1v1H1ZM18 4h1v1H18ZM22 4h1v1H22ZM29 4h1v1H29ZM3 5h1v1H3ZM5 5h2v1H5ZM9 5h1v1H9ZM15 5h1v1H15ZM17 5h3v1H17ZM23 5h1v1H23ZM3 6h4v1H3ZM15 6h1v1H15ZM19 6h2v1H19ZM23 6h2v1H23ZM28 6h1v1H28ZM3 7h4v1H3ZM9 7h1v1H9ZM15 7h1v1H15ZM18 7h2v1H18ZM22 7h1v1H22ZM3 8h1v1H3ZM6 8h1v1H6ZM25 8h1v1H25ZM28 8h1v1H28Z"]],[["#eaf2e6",-33,168,66,17,25,8,"M3 0h5v1H3ZM11 0h1v1H11ZM14 0h2v1H14ZM17 0h1v1H17ZM2 1h6v1H2ZM10 1h2v1H10ZM14 1h4v1H14ZM20 1h1v1H20ZM2 2h14v1H2ZM1 3h7v1H1ZM1 4h1v1H1ZM5 6h1v1H5ZM23 6h1v1H23ZM5 7h1v1H5ZM23 7h2v1H23Z"]],[["#676491",6,115,99,22,32,6,"M2 0h6v1H2ZM11 0h4v1H11ZM17 0h2v1H17ZM20 0h2v1H20ZM25 0h1v1H25ZM31 0h1v1H31ZM2 1h6v1H2ZM31 1h1v1H31ZM8 2h3v1H8ZM31 2h1v1H31ZM4 3h3v1H4ZM8 3h1v1H8ZM11 3h6v1H11ZM19 3h3v1H19ZM23 3h1v1H23ZM31 3h1v1H31ZM12 4h2v1H12ZM31 4h1v1H31ZM4 5h4v1H4ZM12 5h2v1H12ZM15 5h2v1H15ZM20 5h2v1H20ZM23 5h1v1H23ZM31 5h1v1H31Z"]],[["#676491",6,115,99,22,32,6,"M7 0h2v1H7ZM20 0h2v1H20ZM25 0h2v1H25ZM30 0h1v1H30ZM1 1h3v1H1ZM6 1h4v1H6ZM12 1h4v1H12ZM20 2h3v1H20ZM29 2h3v1H29ZM0 3h2v1H0ZM3 3h1v1H3ZM6 3h4v1H6ZM12 3h4v1H12ZM3 4h1v1H3ZM20 4h3v1H20ZM24 4h4v1H24ZM30 4h2v1H30ZM0 5h5v1H0ZM7 5h1v1H7ZM12 5h4v1H12ZM21 5h2v1H21Z"]],[["#f5f5f2",111,9,24,176,6,35,"M2 0h1v1H2ZM2 1h1v1H2ZM1 2h2v1H1ZM1 3h2v1H1ZM2 4h1v1H2ZM3 7h3v1H3ZM5 9h1v1H5ZM5 10h1v1H5ZM3 11h1v1H3ZM3 12h2v1H3ZM0 13h1v1H0ZM3 13h3v1H3ZM3 14h1v1H3ZM5 14h1v1H5ZM4 15h1v1H4ZM0 16h1v1H0ZM3 16h1v1H3ZM5 16h1v1H5ZM3 17h2v1H3ZM3 18h2v1H3ZM3 19h2v1H3ZM3 20h2v1H3ZM3 21h1v1H3ZM5 21h1v1H5ZM3 22h3v1H3ZM4 23h2v1H4ZM4 25h2v1H4ZM0 26h1v1H0ZM4 26h2v1H4ZM3 27h2v1H3ZM5 28h1v1H5ZM0 31h1v1H0ZM2 32h1v1H2ZM3 33h3v1H3Z"],["#995069",7,70,44,86,13,14,"M2 0h1v1H2ZM4 0h1v1H4ZM6 0h1v1H6ZM9 0h1v1H9ZM9 1h1v1H9ZM12 1h1v1H12ZM9 2h1v1H9ZM9 3h1v1H9ZM4 4h3v1H4ZM9 4h1v1H9ZM12 4h1v1H12ZM3 5h6v1H3ZM2 6h2v1H2ZM6 6h3v1H6ZM2 7h2v1H2ZM6 7h2v1H6ZM2 8h7v1H2ZM4 9h4v1H4ZM12 9h1v1H12ZM5 10h4v1H5ZM12 10h1v1H12ZM4 11h2v1H4ZM10 11h1v1H10ZM12 11h1v1H12ZM4 12h2v1H4ZM9 12h1v1H9ZM4 13h2v1H4ZM10 13h1v1H10Z"]],[["#fff",18,74,97,97,1,1,"M0 0H1V1H0Z"],["#253353",18,74,97,97,16,16,"M0 0h10v1H0ZM12 0h3v1H12ZM0 1h8v1H0ZM10 1h6v1H10ZM0 2h6v1H0ZM7 2h9v1H7ZM0 3h1v1H0ZM2 3h4v1H2ZM9 3h2v1H9ZM12 3h3v1H12ZM0 4h1v1H0ZM2 4h8v1H2ZM12 4h3v1H12ZM0 5h1v1H0ZM3 5h2v1H3ZM7 5h1v1H7ZM9 5h3v1H9ZM14 5h1v1H14ZM0 6h1v1H0ZM3 6h7v1H3ZM12 6h3v1H12ZM0 7h1v1H0ZM3 7h3v1H3ZM7 7h2v1H7ZM10 7h3v1H10ZM14 7h1v1H14ZM0 8h1v1H0ZM2 8h1v1H2ZM4 8h11v1H4ZM0 9h1v1H0ZM3 9h3v1H3ZM7 9h3v1H7ZM11 9h4v1H11ZM0 10h1v1H0ZM2 10h12v1H2ZM0 11h6v1H0ZM7 11h8v1H7ZM0 12h5v1H0ZM7 12h3v1H7ZM11 12h2v1H11ZM14 12h2v1H14ZM1 13h5v1H1ZM7 13h9v1H7ZM2 14h3v1H2ZM0 15h16v1H0Z"]],[["#fff",14,50,184,184,1,1,"M0 0H1V1H0Z"],["#253353",14,50,184,184,23,23,"M0 0h23v1H0ZM0 1h1v1H0ZM2 1h14v1H2ZM17 1h5v1H17ZM0 2h1v1H0ZM2 2h3v1H2ZM6 2h1v1H6ZM9 2h1v1H9ZM14 2h2v1H14ZM17 2h1v1H17ZM19 2h3v1H19ZM0 3h1v1H0ZM2 3h5v1H2ZM8 3h1v1H8ZM11 3h1v1H11ZM17 3h5v1H17ZM0 4h1v1H0ZM2 4h1v1H2ZM4 4h1v1H4ZM6 4h1v1H6ZM10 4h2v1H10ZM17 4h1v1H17ZM19 4h1v1H19ZM21 4h1v1H21ZM0 5h1v1H0ZM2 5h5v1H2ZM17 5h5v1H17ZM0 6h1v1H0ZM10 6h1v1H10ZM13 6h2v1H13ZM0 7h1v1H0ZM3 7h1v1H3ZM5 7h1v1H5ZM7 7h2v1H7ZM10 7h1v1H10ZM12 7h2v1H12ZM18 7h4v1H18ZM0 8h1v1H0ZM6 8h1v1H6ZM10 8h3v1H10ZM21 8h1v1H21ZM0 9h1v1H0ZM3 9h1v1H3ZM5 9h1v1H5ZM7 9h1v1H7ZM9 9h2v1H9ZM13 9h3v1H13ZM0 10h1v1H0ZM5 10h1v1H5ZM11 10h2v1H11ZM18 10h1v1H18ZM20 10h2v1H20ZM0 11h1v1H0ZM7 11h1v1H7ZM9 11h1v1H9ZM17 11h2v1H17ZM0 12h1v1H0ZM2 12h1v1H2ZM4 12h1v1H4ZM7 12h1v1H7ZM10 12h1v1H10ZM12 12h1v1H12ZM14 12h3v1H14ZM0 13h1v1H0ZM2 13h1v1H2ZM5 13h1v1H5ZM9 13h1v1H9ZM14 13h1v1H14ZM17 13h2v1H17ZM0 14h1v1H0ZM4 14h1v1H4ZM10 14h1v1H10ZM12 14h2v1H12ZM21 14h1v1H21ZM0 15h1v1H0ZM2 15h1v1H2ZM4 15h1v1H4ZM10 15h1v1H10ZM13 15h1v1H13ZM15 15h4v1H15ZM0 16h1v1H0ZM13 16h3v1H13ZM0 17h1v1H0ZM2 17h5v1H2ZM12 17h1v1H12ZM15 17h1v1H15ZM18 17h1v1H18ZM21 17h1v1H21ZM0 18h1v1H0ZM2 18h3v1H2ZM6 18h1v1H6ZM15 18h4v1H15ZM2 19h3v1H2ZM6 19h1v1H6ZM15 19h2v1H15ZM21 19h1v1H21ZM2 20h3v1H2ZM6 20h1v1H6ZM10 20h1v1H10ZM15 20h2v1H15ZM19 20h3v1H19ZM2 21h5v1H2ZM16 21h1v1H16Z"]],[["#fff",146,218,92,92,1,1,"M0 0H1V1H0Z"],["#253353",146,218,92,92,17,17,"M0 0h17v1H0ZM0 1h17v1H0ZM0 2h17v1H0ZM0 3h17v1H0ZM0 4h17v1H0ZM0 5h17v1H0ZM0 6h17v1H0ZM0 7h17v1H0ZM0 8h17v1H0ZM0 9h17v1H0ZM0 10h17v1H0ZM0 11h17v1H0ZM0 12h17v1H0ZM0 13h17v1H0ZM0 14h17v1H0ZM7 15h3v1H7ZM16 15h1v1H16ZM0 16h5v1H0ZM7 16h10v1H7Z"]],[["#dee2de",504,1653,445,95,98,12,"M35 0h12v1H35ZM49 0h49v1H49ZM22 1h1v1H22ZM42 1h14v1H42ZM58 1h40v1H58ZM1 2h2v1H1ZM49 2h10v1H49ZM64 2h34v1H64ZM56 3h8v1H56ZM68 3h2v1H68ZM71 3h27v1H71ZM43 4h3v1H43ZM56 4h2v1H56ZM63 4h6v1H63ZM72 4h26v1H72ZM50 5h4v1H50ZM73 5h6v1H73ZM81 5h1v1H81ZM87 5h11v1H87ZM58 6h2v1H58ZM81 6h6v1H81ZM93 6h2v1H93ZM96 6h2v1H96ZM64 7h4v1H64ZM86 7h9v1H86ZM72 8h3v1H72ZM93 8h1v1H93ZM0 10h1v1H0Z"]],[["#686d75",1252,1701,137,42,23,5,"M22 1h1v1H22ZM8 2h1v1H8ZM2 3h14v1H2ZM19 3h2v1H19ZM4 4h1v1H4ZM6 4h10v1H6Z"]],[["#bfd8ef",1061,316,212,75,32,9,"M5 0h10v1H5ZM17 0h4v1H17ZM0 1h1v1H0ZM4 1h10v1H4ZM16 1h4v1H16ZM0 2h6v1H0ZM11 2h5v1H11ZM30 2h2v1H30ZM0 3h5v1H0ZM13 3h2v1H13ZM26 3h6v1H26ZM28 4h4v1H28ZM30 5h2v1H30Z"],["#4564a2",1055,408,226,260,17,21,"M0 0h5v1H0ZM12 0h3v1H12ZM1 1h4v1H1ZM12 1h3v1H12ZM2 2h2v1H2ZM11 2h4v1H11ZM2 3h1v1H2ZM11 3h5v1H11ZM10 4h6v1H10ZM9 5h6v1H9ZM9 6h6v1H9ZM9 7h6v1H9ZM9 8h6v1H9ZM9 9h6v1H9ZM9 10h6v1H9ZM9 11h6v1H9ZM8 12h7v1H8ZM8 13h1v1H8ZM11 13h4v1H11ZM12 14h3v1H12ZM13 15h3v1H13ZM13 16h3v1H13ZM13 17h2v1H13ZM13 18h3v1H13ZM13 19h3v1H13ZM13 20h3v1H13Z"]],[["#6e748b",1532,1658,201,301,9,21,"M7 0h2v1H7ZM8 1h1v1H8ZM2 4h3v1H2ZM2 5h4v1H2ZM0 6h9v1H0ZM0 7h9v1H0ZM0 8h9v1H0ZM3 9h6v1H3ZM7 10h2v1H7ZM8 11h1v1H8ZM8 12h1v1H8ZM8 13h1v1H8ZM8 14h1v1H8ZM8 15h1v1H8ZM8 16h1v1H8ZM8 17h1v1H8ZM8 18h1v1H8ZM8 19h1v1H8ZM8 20h1v1H8Z"]]]
  function trace(which){
    for(const [color,x,y,w,h,col,rows,d] of details[which]){
      g.save();g.translate(x,y);g.scale(w/col,h/rows);art(color,d);g.restore()
    }
  }
  box(0,0,2048,2048,navy)
  box(1040,310,257,376,paper)
  box(1040,310,257,81,'#102546')
  box(1040,394,257,61,'#94b8d8')
  trace(10)
  box(1520,1640,226,358,paper)
  trace(11)
  function cash(){
    box(742,10,241,178,'#105494')
    box(742,10,241,28,navy)
    row('キャッシュレスでのご購入方法',862,18,10,140,paper)
    row('How to purchase cashless',815,30,7,83,paper)
    for(let n=0;n<2;n++){
      g.save();g.translate(748+117*n,42)
      box(0,0,113,140,paper);box(0,0,113,17,navy)
      oval(9,8,4,4,n?'#e4a23a':'#e2e9ed')
      row(n?'電子マネー・コード決済':'非接触クレジット',62,9,8,n?91:81,paper)
      for(let j=0;j<3;j++){
        const y=28+j*32
        oval(9,y,4,4,red);row(String(j+1),9,y,6,4,paper)
        if(j===0){
          oval(22,y,9,5,sky)
          box(23,y,4,10,'#c99d87')
          row('選ぶ',54,y,9,18,red)
          row('Select',56,y+10,7,22)
        }else if(!n||j===1){
          const words=n?['タッチ or スキャン','Tap or Scan']:j===1?['ボタン押下','Press the button']:['タッチ','Tap']
          row(words[0],n?41:68,y,8,n?53:44,red)
          row(words[1],n?41:68,y+10,6,n?36:j===1?48:13)
          const x=n?74:16
          box(x,y-6,16,24,black);box(x+2,y-3,12,10,'#7c8f99')
          box(x+1,y+10,14,6,'#ccc8c5')
          if(n){box(x+18,y-6,16,24,black);box(x+20,y,12,8,paper)}
        }
      }
      trace(n+2);g.restore()
    }
  }
  function prices(x,y,items){
    g.save();g.translate(x,y)
    box(0,0,992,52,'#9fa4a6');box(0,4,992,44,'#d3d2ca')
    for(let i=0;i<12;i++){
      const a=41+i*992/12
      oval(a,27,35,22,paper);oval(a,26,34,22,black)
      oval(a,23,31,18,'#20232e')
      if(i>=items.length){box(a-9,26,18,2,'#843124');continue}
      const price=[160,180,170,190,190,200,160,170][items[i]]
      row(String(price),a+3,21,18,35,'#fffddc')
      box(a-22,16,4,13,'#3332f1')
      oval(a+11,36,7,5,'#469cde');oval(a+11,36,5,3,'#e1fbff')
    }
    g.restore()
  }
  function rack(x,y,items){
    g.save();g.translate(x,y)
    box(0,0,992,220,chrome)
    for(const [i,k] of items.entries()){
      g.save();g.translate(41+i*992/12,4)
      bottle(k)
      g.restore()
      oval(41+i*992/12,206,40,11,sky)
      row('つめた〜い',41+i*992/12,206,11,49,paper)
    }
    if(items[0]===6){
      cash()
      box(6,7,155,187,'#f9edf1');box(114,7,47,187,sky)
      row('EXPO 2025',75,18,11,58,red)
      row('EDITION',75,30,10,50,red)
      row('国産',27,23,20,39,navy)
      g.save();g.translate(79,43);g.scale(.74,.78)
      bottle(6);g.restore()
      for(const [i,s] of [...'万博オリジナル'].entries())row(s,147,26+i*19,16,16,paper)
      trace(4)
    }
    g.restore()
    prices(x,y+230,items)
  }
  function logo(x,y,h,w,col=paper){
    row('SUNTORY',x,y,h,w,col,900)
  }
  function parade(){
    const colors=['#d59728','#c9d9ed','#59ccd1','#d35051','#cf2860','#9a5aaa','#e84d28']
    box(16,306,992,71,'#17263c')
    logo(512,339,50,318,'#84d4e7')
    for(const offset of [33,687])for(let i=0;i<6;i++){
      g.save();g.translate(offset+i*50,329+8*Math.sin(4*i))
      const a=colors[(i+(offset>300?2:0))%7]
      art(a,'M2 16Q3 5 17 5L32 7L36 1L39 0L45 7L40 11L36 15L38 29L42 33L35 33L29 19L15 18L8 31L4 27L8 18L0 12Z')
      oval(39,6,1,1,black)
      art(colors[(i+2)%7],'M24 14Q8 4 12 0Q30 -3 33 10Z')
      g.restore()
    }
  }
  rack(16,12,[0,0,0,1,1,1,2,2,2,3,3,3])
  rack(1040,12,[0,0,0,2,2,2,4,4,4,5,5,5])
  parade()
  rack(16,397,[6,6,6,6,6,7,7,7,7])
  function water(x,y,w,h){
    const rnd=g.createLinearGradient(x,y,x+w,y+h)
    rnd.addColorStop(0,'#142759');rnd.addColorStop(.31,'#246fc0')
    rnd.addColorStop(.64,'#124996');rnd.addColorStop(1,'#0b244d')
    box(x,y,w,h,rnd)
    for(let i=0;i<97;i++){
      const u=.5+.46*Math.sin(i*145+.23*x),v=.5+.48*Math.cos(i*29)
      const r=w*(.009+.006*Math.cos(i))
      oval(x+w*u,y+h*v,r,r,'rgba(113,213,244,.28)')
    }
  }
  for(let i=0;i<4;i++){
    g.save();g.translate(16+i*510,704)
    water(0,0,484,503)
    if(i===0||i===1){
      g.save();g.beginPath();g.rect(0,0,484,313);g.clip()
      g.translate(i===0?0:-492,0)
      art('#2c725e','M352 0L975 0L976 68L694 24L517 191L393 156Z')
      art('#d08031','M389 0L676 0L504 81L565 180L432 118Z')
      art('#8f5027','M434 0L504 28L528 129L531 159L452 111Z')
      art('#573f46','M576 0L834 0L777 193L739 174L777 36Z')
      g.restore()
    }
    if(i===1)row('水と生きる',329,159,54,283,paper)
    if(i===2){
      art('#287c9b','M0 0L404 0L352 152L456 423L366 341L361 472L277 475L51 133Z')
      art('#723e56','M156 0L268 0L100 74L0 268L0 161Z')
      art('#c79291','M424 0L475 0L484 241L383 160Z')
      logo(200,160,64,369)
    }
    // 釣銭返却レバーと施錠部、足元の通気の切り込み。
    box(384,13,92,48,black);oval(457,38,17,17,'#b39b80')
    oval(454,37,14,14,'#323641')
    art('#efa639','M385 38L432 28L414 46L394 50Z')
    row('Cancel',409,21,9,38,'#f5aa3c')
    for(let j=0;j<45;j++)box(110+5*j,468,2,19,navy)
    g.restore()
  }
  water(16,1232,313,762)
  row('水と生きる',172,1564,34,176,paper)
  logo(172,1620,39,225)
  function poster(n,x,y){
    g.save();g.translate(x,y)
    const grad=g.createLinearGradient(0,0,0,328)
    grad.addColorStop(0,n===2?'#051527':'#161c39')
    grad.addColorStop(.42,n===2?'#074274':'#46263a')
    grad.addColorStop(.86,n===2?'#168cc3':'#b8253b')
    grad.addColorStop(1,'#14142d')
    box(0,0,488,327,grad)
    box(0,327,488,36,paper)
    logo(212,346,12,63,'#118ac1')
    row('DAIKIN',283,346,12,48,'#178ac1')
    if(n===2){
      row('万博の空に',113,104,33,176,paper)
      row('ARパレード',118,149,31,184,paper)
      row('行進中！',99,195,36,151,paper)
      box(268,18,156,295,black)
      water(276,28,140,272)
      art('#ffd09d','M249 207C227 169 224 148 248 155L280 212L278 300L246 277ZM425 84C443 39 467 82 453 142L451 238L423 283Z')
      for(let j=0;j<2;j++){
        const x=292+60*j,y=81+74*j
        oval(x,y,12,6,'#86d7e4')
        oval(x+16,y+1,5,4,paper)
      }
      trace(7)
    }else{
      g.save()
      if(n===1){g.translate(283,139);g.scale(.87,.87)}else g.translate(196,6)
      art('#ba1736','M69 122L97 98L89 62L124 69L157 91Q181 125 167 192L253 116Q265 177 233 202L175 210Q198 302 97 277L38 224L88 214L44 166Z')
      art('#ffd540','M84 89L36 75Q39 114 79 118L125 107L111 88ZM89 138L107 128L151 185L105 159L74 207L48 152ZM181 190L243 138L217 172L237 190L183 206ZM109 265L94 294L69 294L92 279Z')
      oval(98,83,6,6,navy)
      g.restore()
      if(n===0){
        row('Special',66,39,17,69,paper);row('ドードー',66,62,14,67,paper)
        row('生きものたちと記念写真！',246,255,30,399,paper)
        trace(5)
      }else{
        row('生きものたちと',336,57,29,217,paper)
        row('記念写真！',312,98,32,181,paper)
        row('Special',250,240,17,69,paper);row('ドードー',250,263,16,67,paper)
        trace(6)
      }
      const tx=n===1?434:446,ty=n===1?121:53
      oval(tx,ty,36,36,n===1?'#5f4045':'#2d71ad')
      row('全12種',tx,ty,17,52,paper)
    }
    g.restore()
  }
  for(let n=0;n<3;n++)poster(n,350+n*503,1232)
  box(359,1630,844,173,'#485162')
  box(364,1639,820,141,'#202936')
  for(let j=0;j<9;j++)box(378+26*j,1651,1,121,'#8c9aab')
  trace(8)
  box(1225,1630,230,308,'#111318')
  box(1254,1645,144,113,'#2f3743')
  box(1255,1783,167,116,'#eee9dd')
  box(1264,1783,152,21,'#515968')
  row('販売中',1342,1666,19,78,'#35d66d')
  trace(9)
  // 10月3日の来場記にある二つのふたの同じ紙。右の細い糸の結び目は掲示の手前。
  g.save();g.translate(1320,310)
  const pink='#eb98bb',charcoal='#424c5e'
  box(0,0,242,376,'#faf9fe')
  box(7,10,228,40,pink)
  row('お願い！',122,33,32,134,'#fff')
  row('缶・ペットボトル以外は',121,66,14,157,charcoal)
  box(40,74,162,1.8,charcoal)
  row('会場内のリサイクルステーションへ',121,93,14,229,charcoal)
  box(7,101,228,1.8,charcoal)
  box(10,109,222,82,pink);box(12,111,218,77,'#fcfbff')
  g.save();g.translate(72,152);g.rotate(.285)
  art('#998998','M-16 -22H16L11 24Q0 29 -11 24Z')
  art('#f095bf','M-15 -21H15L10 23Q0 27 -10 23Z')
  art('#fff','M-13 -5H13L12 9H-12Z')
  oval(0,-22,17,5.5,'#968498');oval(0,-22,16,4.5,'#f5f2ef');oval(0,-22,12,3,'#b4a9b2')
  for(const k of [-7,0,7])oval(k,2,1.7,2.1,pink)
  g.restore()
  art('#becad6','M134 169L178 169L190 149L202 153L197 172L145 179Z')
  art('#1d242e','M127 155L135 129H179L190 153L185 161H133Z')
  art('#616e80','M129 153L137 131H177L186 152Z')
  box(139,135,14,6,'#dedfe7');box(163,139,10,9,'#ece3db')
  // 紙面下部の写真は、左の扇形の屋根・街路樹・回収列を輪郭で表す。
  box(10,206,222,159,'#dbe5ef')
  for(const j of [11,81,171,217]){
    box(j,235,5,73,'#53616e')
    for(let i=0;i<7;i++)oval(Math.min(210,Math.max(31,j+i*7-26)),221+Math.sin(i*7)*4,18,9,i%2?'#84949e':'#647383')
  }
  art('#536578','M10 240L77 254L10 257Z')
  box(10,318,222,47,'#bdcbd8')
  for(let n=0;n<7;n++){
    const x=20+n*27
    box(x,275,26,53,'#445767')
    box(x+2,280,23,13,'#e1e7ed')
    box(x+3,299,21,27,'#8a9eac')
    for(const d of [8,17])oval(x+d,286,3.5,3.5,'#4d6172')
  }
  art(pink,'M104 184H138V199H148L121 227L94 199H104Z')
  art('#fff','M107 182H135V202H141L121 223L101 202H107Z')
  oval(13,366,4.6,4.6,'#315b59')
  g.restore()
  g.save();g.translate(1578,310)
  box(0,0,440,373,'#f8f7f7')
  oval(220,125,122,110,'#c03432');oval(220,125,102,91,'#f8f7f7')
  oval(221,60,20,18,black)
  art(black,'M205 83Q218 78 234 83L275 118Q283 126 276 132Q269 137 261 131L243 114L246 195Q246 207 236 207Q226 207 225 196L219 153L213 195Q211 208 201 206Q191 205 193 193L195 112L172 135Q164 141 158 134Q152 128 159 120Z')
  art('#c03432','M134 51L149 37L306 197L292 212Z')
  row('関　係　者　以　外',220,259,27,304,black,800)
  row('立 入 禁 止',220,320,63,369,black,800)
  g.restore()
  return c
}

const nx=.9969988,nz=.077418,axis=-172.1,wall=-82.252108
const along=(x,z)=>x*nz-z*nx-axis
const depth=(x,z)=>x*nx+z*nz-wall
const at=(u,y,d)=>[nx*(wall+d)+nz*(axis+u),y,nz*(wall+d)-nx*(axis+u)]
const trim=[.07,.08,.095],black=[.018,.022,.029],inside=[.005,.006,.009],white=[1,1,1]
const powder=[.681,.692,.704],joint=[.27,.293,.313],coal=[.097,.107,.125]
function rounded(x,y,w,h,r=0,n=3){
  if(!r)return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]]
  const a=[]
  for(let j=0;j<4;j++){
    const u=x+((j===0||j===3)?1:-1)*(w/2-r)
    const v=y+(j<2?1:-1)*(h/2-r)
    for(let k=0;k<=n;k++){
      const theta=(j+k/n)*Math.PI*.5
      a.push([u+Math.cos(theta)*r,v+Math.sin(theta)*r])
    }
  }
  return a
}
const circle=(x,y,r,n=20)=>Array.from({length:n},(_,k)=>[x+r*Math.cos(k*Math.PI*2/n),y+r*Math.sin(k*Math.PI*2/n)])
const lift=(a,z)=>a.map(([x,y])=>[x,y,z])
function artwork(to,feet){
  const pos=[],rgb=[],uv=[]
  let space=to
  const point=(p,k,ab)=>{
    pos.push(...space(...p));rgb.push(...k)
    if(ab)uv.push(...ab);else uv.push(.875,.125)
  }
  function quad(k,a,b,c,d,tex){
    point(a,k,tex?.[0]);point(b,k,tex?.[1]);point(c,k,tex?.[2])
    point(a,k,tex?.[0]);point(c,k,tex?.[2]);point(d,k,tex?.[3])
  }
  function face(k,ring,holes=[],project){
    const path=points=>points.map(([x,y])=>new T.Vector2(x,y))
    const all=ring.concat(...holes)
    for(const ids of T.ShapeUtils.triangulateShape(path(ring),holes.map(path)))
      for(const id of ids)point(all[id],k,project?.(...all[id]))
  }
  function between(k,back,front){
    for(let i=0;i<back.length;i++){
      const j=(i+1)%back.length
      quad(k,back[i],back[j],front[j],front[i])
    }
  }
  function casework(x,y,z,w,h,d,k,r=0){
    const q=rounded(x,y,w,h,r)
    const a=lift(q,z-d/2),b=lift(q,z+d/2)
    between(k,a,b);face(k,b);face(k,a.reverse())
  }
  function label(i,x,y,z,w,h=w,k=white,holes=[]){
    const s=i%4*.25+.125,t=.875-(i>>2)*.25
    const image=(a,b)=>[s+.24*(a-x)/w,t+.24*(b-y)/h]
    face(k,lift(rounded(x,y,w,h),z),holes,image)
  }
  function recess(q,d,s=.143){
    const inner=q.map(([x,y,z])=>[x,y,z-s])
    between(d,q,inner)
    face(inside,inner)
  }
  function bin(x,width,z,category,split){
    // 胴の前面は中央が約4cm膨らみ、投入口の辺りから後へ傾く。
    const w=width-.018,half=w/2,back=z-.504,shoulder=.818,h=1.118
    const plane=z-.014
    const curve=(u,y)=>z-.044*((u-x)/half)**2
    const lower=(u,y)=>[u,y,curve(u,y)]
    const slope=(u,y,extra=0)=>[u,y,plane-.39*(y-shoulder)+extra]
    casework(x,.039,z-.268,w-.044,.078,.432,black)
    casework(x,.429,back+.205,w-.009,.798,.41,trim)
    // 表示を扉の曲面と同じ頂点で描く。傾いた視線でも扉と絵の間を空けない。
    const marks=(split?[x-.116,x+.116]:[x]).map((cx,j)=>({cx,id:category===6?7-j:category+j,hw:split?.079:.091}))
    const strip=[x-half,x-.213,x-.134,x,x+.134,x+.213,x+half,...marks.flatMap(k=>[k.cx-k.hw,k.cx+k.hw])].sort((a,b)=>a-b)
    const heights=[.049,.549,.737,shoulder]
    for(let j=1;j<strip.length;j++){
      const a=strip[j-1],b=strip[j]
      const m=marks.find(k=>Math.abs((a+b)/2-k.cx)<k.hw)
      for(let k=1;k<heights.length;k++){
        const y=heights[k-1],t=heights[k],decal=m&&k===2
        let coords
        if(decal){
          const u=x=>m.id%4*.25+.125+.12*(x-m.cx)/m.hw
          const mid=.875-(m.id>>2)*.25
          coords=[[u(a),mid-.12],[u(b),mid-.12],[u(b),mid+.12],[u(a),mid+.12]]
        }
        quad(powder,lower(a,y),lower(b,y),lower(b,t),lower(a,t),coords)
      }
      quad(joint,lower(a,.049),lower(b,.049),[b,.049,back],[a,.049,back])
      quad(joint,lower(a,shoulder),lower(b,shoulder),[b,shoulder,back],[a,shoulder,back])
    }
    for(const u of [x-half,x+half]){
      const s=u===x-half
      let side=[[u,.049,back],lower(u,.049),lower(u,shoulder),[u,shoulder,back]]
      quad(joint,...(s?side:side.reverse()))
      side=[[u,shoulder,back],slope(u,shoulder,-.035),slope(u,h,-.035),[u,h,back+.094]]
      quad(joint,...(s?side:side.reverse()))
    }
    quad(joint,[x-half,h,back+.094],[x+half,h,back+.094],slope(x+half,h,-.035),slope(x-half,h,-.035))
    quad(coal,[x-half,shoulder,back],[x+half,shoulder,back],[x+half,h,back+.094],[x-half,h,back+.094])
    const r=.035,mid=(h+shoulder)/2
    const incline=(points,extra=0)=>points.map(([a,b])=>slope(a,b,extra))
    const frame=incline(rounded(x,mid,w,h-shoulder,r))
    const surround=incline(rounded(x,mid,w-.056,h-shoulder-.04,.031))
    const lips=incline(rounded(x,mid,w-.082,h-shoulder-.067,.028),-.009)
    // 3164.318、3169.336秒。飲み残し右の2基は左が角穴で本体、右が丸穴でキャップ。
    const apertures=category===6?[incline(rounded(x-.118,mid,.156,.15,.019),-.009),incline(circle(x+.118,mid,.064),-.009)]:split?[x-.118,x+.118].map(a=>incline(circle(a,mid,.071),-.009)): [incline(rounded(x,mid,.357,.176,.036),-.009)]
    const backFrame=frame.map(([a,b,c])=>[a,b,c-.047])
    between(joint,backFrame,frame)
    face(powder,frame,[surround])
    between(joint,lips,surround)
    face([.198,.215,.237],lips,apertures)
    for(const opening of apertures)recess(opening,[.093,.101,.12])
    casework(x-half+.034,.413,curve(x-half+.034,.413)+.004,.022,.027,.013,trim,.006)
  }

  function liquid(x,z){
    // 飲み残し容器の細い水位窓と、左の引手は別のくぼみ。中央の黒線を外す。
    const skin=z-.0105
    const outline=lift(rounded(x,.406,.261,.792),skin)
    const level=lift(rounded(x+.006,.412,.026,.312,.007),skin)
    const hand=lift(rounded(x-.08,.495,.023,.121,.007),skin)
    between(joint,lift(rounded(x,.406,.261,.792),z-.4775),outline)
    face([.89,.884,.848],lift(rounded(x,.406,.261,.792).reverse(),z-.4775))
    face([.912,.915,.89],outline,[level,hand])
    recess(level,joint,.013);recess(hand,trim,.029)
    for(let i=0;i<4;i++){
      const y=.294+.077*i
      quad(joint,[x-.006,y,skin-.011],[x+.004,y,skin-.011],[x+.004,y+.004,skin-.011],[x-.006,y+.004,skin-.011])
    }
    const hole=circle(x,0,.091,24).map(([u,v])=>[u,v+z-.228,.812])
    const deck=lift(rounded(x,z-.238,.263,.479),.812)
    const swap=q=>q.map(([a,b,c])=>[a,c,b])
    const rings=hole.map(([a,b,c])=>[x+(a-x)*.84,z-.228+(b-z+.228)*.84,.807])
    const v=swap(hole),u=swap(rings)
    // 横向きの開口は奥行きの座標で三角形を切る。
    const poly=T.ShapeUtils.triangulateShape(deck.map(p=>new T.Vector2(...p)),[hole.map(p=>new T.Vector2(...p))])
    const pts=swap(deck).concat(v)
    for(const ids of poly)for(let j=2;j>=0;j--)point(pts[ids[j]],powder)
    between(joint,v,u)
    const base=u.map(([a,b,c])=>[a,.804,c])
    between(trim,u,base)
    for(let j=0;j<base.length;j++){
      point([x,.803,z-.228],black);point(base[(j+1)%base.length],black);point(base[j],black)
    }
    label(8,x,.673,z-.0098,.159)
  }
  function food(x,z){
    // 黒い蓋付き容器。角が下ほど狭まり、両側に車輪がある。
    const band=(w,d,y)=>rounded(x,z-.249,w,d,.043).map(([x,v])=>[x,y,v])
    between([.098,.111,.13],band(.35,.406,.032),band(.429,.495,.857))
    for(const a of [-.16,.16])casework(x+a,.083,z-.433,.042,.166,.166,black,.016)
    casework(x,.847,z-.24,.445,.042,.516,joint,.009)
    between([.47,.495,.55],band(.429,.50,.791),band(.448,.523,.861))
    // 黒い容器の口に掛かった淡い袋の折り返し。ふた自体は開閉させない。
    const fold=band(.452,.526,.777).map(([u,h,v],i)=>[u,h+.017*Math.sin(i*2.4),v])
    between([.391,.418,.453],fold,band(.454,.531,.865))
    casework(x,.884,z-.243,.451,.052,.527,coal,.015)
    casework(x,.923,z-.283,.345,.031,.31,coal,.012)
    label(9,x,.643,z-.010,.244,.161)
  }
  function collect(x,z){
    // 右端に独立した回収袋と片流れのない山形の頭部。
    const w=.443,f=z-.424
    const top=[[x-w/2,.602],[x+w/2,.602],[x+w/2,1.004],[x,1.153],[x-w/2,1.004]]
    const rim=(r,d)=>lift(circle(x-.085,.81,r,16),z+d)
    const port=rim(.056,0)
    const shell=lift(top,z)
    between(joint,lift(top,f),shell)
    face(joint,lift(top.slice().reverse(),f))
    face(white,shell,[port],(a,b)=>[.625+.236*(a-x)/w,.375+.232*(b-.872)/.57])
    const steel=[.454,.494,.536]
    const collar=rim(.054,.021),throat=rim(.047,.021)
    between(steel,port,collar)
    between([.72,.736,.751],collar,throat)
    recess(throat,trim,.178)
    // 鍵の背面機構は不明。見えている小さな丸座だけを表す。
    const key=d=>lift(circle(x-.183,.64,.016,10),z+d)
    between(steel,key(0),key(.009));face(black,key(.009))
    const panel=lift(rounded(x,.305,w,.594),z)
    // 上は小さな角丸、下は半円に近い切り欠き。回収袋は窓の奥。
    const mouth=lift(rounded(x,.345,.335,.412,.026,4).map(([a,b],i)=>{
      if(i<10)return [a,b-.016]
      const t=Math.PI*(1+(i-10)/9)
      return [x+.1675*Math.cos(t),.284+.155*Math.sin(t)]
    }),z)
    face([.434,.461,.483],panel,[mouth])
    between(joint,lift(rounded(x,.305,w,.594),f),panel)
    const rear=mouth.map(([a,b])=>[a,b,z-.247])
    between(trim,rear,mouth)
    face(black,rear)
    const sack=(r,y,t)=>circle(x,z-.151,1,12).map(([u,d],j)=>[x+(u-x)*r,y+.012*Math.cos(j*1.8+t),z-.143+(d-z+.151)*r*(.844+.117*Math.sin(j*2.7+t))])
    between([.48,.514,.544],sack(.084,.146,0),sack(.157,.235,1))
    between([.545,.567,.599],sack(.157,.235,1),sack(.12,.55,2))
    between([.59,.608,.637],sack(.12,.55,2),sack(.132,.597,3))
  }
  // 西向きの4台は会期中の制作事例の版。商品棚は上段と中段を共用し、3段目を商品9列と決済3列に分ける。
  const inkPos=[],inkUV=[]
  function drinks(){
    space=westAt
    const blue=[.014,.068,.318],navy=[.011,.048,.203],glass=[.118,.194,.299]
    const chrome=[.29,.328,.393],rim=[.309,.364,.452]
    function piece(corners,u,v,w,h){
      const image=[[u,v+h],[u+w,v+h],[u+w,v],[u,v]]
      for(const i of [0,1,2,0,2,3]){
        inkPos.push(...space(...corners[i]))
        inkUV.push(image[i][0]/2048,1-image[i][1]/2048)
      }
    }
    function paper(x,y,z,w,h,...region){
      piece([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],...region)
    }
    // 壁に焼き込まれた機械と重ならないようにする。
    quad([.012,.035,.116],[.001,.001,.008],[5.405,.001,.008],[5.405,2.01,.008],[.001,2.01,.008])
    function panel(x,y,w,h,d,u,v,a,b){
      casework(x,y,d+.016,w,h,.032,black)
      paper(x,y,d+.036,w*.883,h*.908,u,v,a,b)
    }
    panel(.182,1.406,.284,.436,.009,1520,1640,226,358)
    space=(q,y,v)=>westAt(-v,y,q)
    panel(-.4,1.363,.495,.714,.001,1040,310,257,376)
    space=westAt
    for(let n=0;n<4;n++){
      const x=1.075+1.24*n
      const box=(dx,y,z,w,h,d,c)=>casework(x+dx,y,z,w,h,d,c)
      box(0,.055,.413,1.2,.114,.838,chrome)
      for(const u of [-.496,.496])box(u,.147,.438,.089,.071,.658,black)
      box(0,1.077,.381,1.221,1.82,.696,n?blue:navy)
      box(0,.584,.76,1.211,.834,.076,blue)
      box(0,1.498,.773,1.213,.981,.108,navy)
      const p=x-.061
      box(-.061,1.461,.833,1.011,.926,.029,glass)
      for(let j=0;j<3;j++){
        const low=j===0,y=[1.012,1.351,1.624][j],u=low?16:n%2?1040:16,v=low?397:12
        box(-.061,y,.857,1.019,.054,.059,rim)
        paper(p,y,.891,.997,.051,u,v+230,992,52)
        paper(p,y+.135,.854,.972,.222,u,v,992,220)
      }
      box(-.061,1.292,.854,1.012,.074,.055,black)
      paper(p,1.292,.886,1.003,.071,16,306,992,71)
      for(const u of [-.575,.455])box(u,1.461,.848,.028,.953,.057,blue)
      box(-.061,1.924,.858,1.047,.051,.074,chrome)
      box(.533,1.113,.852,.053,.122,.026,chrome)
      box(.533,1.113,.872,.025,.043,.016,trim)
      paper(x,.574,.803,1.209,.81,16+n*510,704,484,503)
      if(n!==2)paper(x-.346,.802,.812,.42,.296,350+(n===3?2:n)*503,1232,488,363)
      box(.127,.877,.824,.144,.183,.06,black)
      paper(x+.127,.877,.86,.139,.18,1225,1630,230,308)
      box(-.061,.486,.826,.696,.195,.043,navy)
      paper(p,.491,.856,.68,.157,359,1630,844,173)
      box(-.061,.401,.857,.699,.023,.042,trim)
      if(n===0||n===3){
        const l=x+(n ? .615:-.615),a=n ? .774:.04,b=n ? .04:.774
        piece([[l,.17,a],[l,.17,b],[l,1.987,b],[l,1.987,a]],16,1232,313,762)
      }
      const [X,,Z]=westAt(x,0,.422)
      feet(X,Z,1.175,.802,.5,Math.atan2(-nx,-nz),.0027,.182)
    }
    // 西面4台のうち南端から右へ。10月3日の接写からの推定位置と高さ。
    const ivory=[.674,.657,.602],milk=[.748,.736,.692],shadow=[.371,.384,.416]
    function footprint(x,z,w,d,y,r=.014,n=1){
      return rounded(x,-z,w,d,r,n).map(([a,b])=>[a,y,-b])
    }
    function cap(col,a){
      for(let i=2;i<a.length;i++)for(const v of [0,i-1,i])point(a[v],col)
    }
    function turn(x,z,r,y,rr,h,col,n=10,top=col){
      const disk=(a,b)=>circle(x,-z,a,n).map(([s,t])=>[s,b,-t])
      const end=disk(rr,h)
      between(col,disk(r,y),end)
      if(top)cap(top,end)
    }
    function line(knots,r,c){
      let start
      const offset=[[r,0,0],[0,r,0],[-r,0,0],[0,-r,0]]
      for(let i=0;i<knots.length;i++){
        const a=knots[Math.max(0,i-1)],b=knots[Math.min(knots.length-1,i+1)]
        const [x,y,z]=knots[i]
        const angle=Math.atan2(b[0]-a[0],b[2]-a[2]),l=Math.hypot(b[0]-a[0],b[2]-a[2])
        const pitch=Math.atan2(b[1]-a[1],l)
        const end=offset.map(([u,v])=>[x+u*Math.cos(angle)-v*Math.sin(pitch)*Math.sin(angle),
          y+v*Math.cos(pitch),z-u*Math.sin(angle)-v*Math.sin(pitch)*Math.cos(angle)])
        if(start)between(c,start,end)
        start=end
      }
    }
    const cord=[.008,.197,.163]
    for(const [x,n] of [[5.64,0],[6.036,1]]){
      const base=footprint(x,.243,.286,.351,.004,.021)
      const edge=footprint(x,.243,.342,.429,.594,.019)
      between(ivory,base,edge)
      const a=footprint(x,.247,.373,.466,.594,.023)
      const b=footprint(x,.247,.372,.464,.637,.023)
      between(milk,a,b);cap(milk,b)
      // ふたの下の袋。二つ目は手前の左が長く垂れる。
      const skirt=footprint(x,.247,.353,.444,.591,.021,3)
      between([.635,.645,.668],skirt.map(([u,y,z],j)=>[u+.009*Math.cos(j*3.1),
        .566-.027*Math.sin(j*1.5+n)-((j===1||j===2)&&n ? .086:0),z+.009*Math.cos(j)]),skirt)
      const lower=footprint(x+.003,.222,.342,.408,.639,.013)
      const upper=footprint(x+.003,.129,.336,.194,.871,.014)
      between(ivory,lower,upper);cap(milk,upper)
      // 左に下向きの投入口、右に斜めの紙。
      const u=x-.092
      casework(u,.686,.424,.126,.089,.064,shadow,.006)
      turn(u,.378,.065,.725,.065,.872,[.589,.6,.612],14,[.701,.702,.704])
      turn(u,.378,.062,.714,.065,.725,[.393,.411,.429],14,null)
      cap(black,circle(u,-.378,.054,12).map(([p,v])=>[p,.713,-v]).reverse())
      const l=x-.021,r=x+.135
      piece([[l,.649,.423],[r,.649,.423],[r,.861,.241],[l,.861,.241]],1320,310,242,376)
      line([[l+.009,.654,.421],[l-.001,.658,.446],[l-.021,.639,.483],[l-.03,.61,.486],
        [l-.026,.586,.466],[l+.014,.566,.464]],.0027,cord)
      const [X,,Z]=westAt(x,0,.239)
      feet(X,Z,.284,.333,.5,Math.atan2(-nx,-nz),.0027,.146)
    }
    // 露出する二列の電源箱と束ねた引き込み線。銘板・内部機構は未判読。
    for(const x of [6.55,6.701]){
      casework(x,.393,.427,.149,.786,.157,[.044,.045,.054])
      for(const y of [.629,.261]){
        casework(x,y,.507,.11,.23,.011,trim,.003)
        casework(x-.008,y-.028,.52,.027,.071,.012,chrome)
        casework(x-.008,y-.021,.53,.011,.023,.009,joint)
      }
    }
    for(const [dx,col] of [[0,black],[.018,trim],[-.032,cord]]){
      line([[6.157,.047,.176],[6.282,.037,.214+dx],[6.381,.012,.331+dx],
        [6.455,.033,.313+dx],[6.5,.087,.548+dx],[6.627,.146,.576+dx],[6.55+dx,.31,.538],
        [6.56+dx,.48,.534],[6.556,.513,.507]],dx<0?.0041:.0082,col)
    }
    // 通路から見て右手前のスタンド。掲示は自販機に向けて振ってある。
    const sx=6.713,sz=.836
    turn(sx,sz,.204,.004,.194,.023,black,24)
    turn(sx,sz,.037,.022,.037,.836,[.291,.293,.279],10,trim)
    turn(sx,sz,.043,.824,.043,.861,trim,12)
    const [sx0,,sz0]=westAt(sx,0,sz)
    feet(sx0,sz0,.35,.35,.5,0,.0025,.094)
    const sn=.598,cs=Math.sqrt(1-sn*sn)
    space=(s,y,d)=>westAt(sx+cs*s-sn*d,y,sz+sn*s+cs*d)
    casework(0,.696,.043,.393,.285,.013,joint)
    paper(0,.696,.051,.386,.278,1578,310,440,373)
    space=to
  }
  function addWest(light,meshes){
    if(!inkPos.length)return
    const geo=new T.BufferGeometry(),map=new T.Texture()
    geo.setAttribute('position',new T.Float32BufferAttribute(inkPos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(inkUV,2))
    geo.computeVertexNormals();geo.computeBoundingSphere()
    const mat=light.material(10,map,white)
    const labels=new T.Mesh(geo,mat)
    labels.name='水辺西棟・4台と角の額'
    const eye=new T.Vector3(),compact=innerWidth<800||navigator.maxTouchPoints>1
    let last=0
    labels.onBeforeRender=(_r,_s,camera,_g,active)=>{
      if(active!==mat)return
      eye.setFromMatrixPosition(camera.matrixWorld)
      const s=7.15834-along(eye.x,eye.z),v=-9.50073-depth(eye.x,eye.z)
      const d=Math.hypot(Math.max(0,-s,s-6.953),Math.max(0,-v,v-1.052),Math.max(0,eye.y-2))
      const width=d<(last>1024?4.9:3.65)?(compact?2048:2560):d<(last>=1024?16:13)?1024:512
      if(last===width)return
      if(last)map.dispose()
      map.image=waterWestPrint(width)
      map.anisotropy=compact?4:8
      map.needsUpdate=true
      last=width
    }
    mat.addEventListener('dispose',()=>map.dispose())
    meshes.push(labels)
  }
  function build(name,light,meshes){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    // 影の形状だけを使う時に表示面を作らず、本描画か反射で初めて必要になる時に一度だけ作る。
    const map=new T.CanvasTexture(null)
    map.anisotropy=innerWidth<800?4:8
    const mat=light.material(10,map,white,true)
    const previous=mat.onBeforeRender
    mat.onBeforeRender=function(...args){
      printSheet(map)
      mat.onBeforeRender=previous
      return previous.apply(this,args)
    }
    mat.addEventListener('dispose',()=>map.dispose())
    const obj=new T.Mesh(geo,mat)
    obj.name=name;meshes.push(obj)
    const contact=feet.add()
    contact.removeFromParent()
    contact.name=name+'の接地影'
    contact.material.addEventListener('dispose',()=>contact.dispose())
    meshes.push(contact)
    addWest(light,meshes)
  }
  return {bin,liquid,collect,food,casework,build,drinks}
}
// 西側の北隅から南へu、壁から外（西）へd。3-88-0の左端からの距離。
const westAt=(u,y,d)=>at(7.15834-u,y,-9.50073-d)
const start=1.668,end=6.982
export function waterReturnsBlocked(x,z){
  if(x< -104&&x> -106.6&&z>156.54&&z<164.59){
    const s=7.15834-along(x,z),v=-9.50073-depth(x,z)
    if(s>.311&&s<5.558&&v>-.045&&v<1.03)return true
    if(s>5.295&&s<6.348&&v>-.08&&v<.633)return true
    if(s>6.305&&s<6.944&&v>.181&&v<.665)return true
    if((s-6.713)**2+(v-.836)**2<.367**2)return true
  }
  if(x< -95.5||x> -93.7||z<157.8||z>163.92)return false
  const u=along(x,z),d=depth(x,z)
  if(u<start-.156||u>end+.16||d<-.1)return false
  return d<.77-.00625*(u-2.1)
}
export function waterReturns(meshes,light){
  const wall=meshes.find(m=>m.userData.group===88&&m.userData.label==='3-88-0')
  if(!wall)return
  // 端の2頂点はこの壁の4三角形だけが使っている。腰下の写真を上の同じ仕上げで覆い、上窓のUVは維持。
  const {position:p,uv}=wall.geometry.attributes
  for(const i of [20670,20674]){
    if(i>=p.count||Math.abs(along(p.getX(i),p.getZ(i))-(i===20670?-2.29258:7.15834))>.004||Math.abs(depth(p.getX(i),p.getZ(i)))>.006||Math.abs(p.getY(i)+.0256)>.002||Math.abs(uv.getY(i)-.484)>.0003)return
  }
  for(const i of [20670,20674])uv.setY(i,.4598)
  uv.needsUpdate=true
  const feet=contacts(new T.Group())
  const shape=artwork(at,feet)
  const row=[[2.12,2.72,0],[2.72,3.32,1],[3.32,3.92,2],[3.92,4.52,3],[4.52,5.075,4],[5.351,5.948,6],[5.948,6.529,6]]
  for(const [a,b,j] of row){
    const x=(a+b)*.5
    shape.bin(x,b-a,.591-.00625*(x-2.1),j,j>=4)
  }
  shape.drinks()
  shape.food(1.889,.593)
  shape.liquid(5.213,.561)
  shape.collect(6.756,.568)
  const [x,,z]=at((start+end)*.5,0,.315)
  feet(x,z,end-start,.514,.52,Math.atan2(nx,nz),.003,.23)
  shape.build('水辺西棟・資源回収箱の列',light,meshes)
}
