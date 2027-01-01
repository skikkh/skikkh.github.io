import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
// 写真で読めた語だけを鮮明に組み直す。各面の位置は 2048px 角の [左,上,幅,高さ]。
export const cells={
  ring:[0,0,1300,1300],disc:[1320,0,640,640],boardA:[1320,660,700,324],boardB:[1320,1000,700,324],values:[0,1320,480,384],
  augment:[500,1320,512,512],quantum:[1030,1340,512,512],stamp:[1560,1340,200,280],inveel:[1780,1340,240,280],qubits:[1560,1640,460,300],
  laser:[0,1720,480,220],epfl:[1030,1870,300,100],ask0:[2,1946,236,48],ask1:[242,1946,236,48],ask2:[2,1998,236,48],
  tag0:[500,1840,256,100],tag1:[762,1840,256,100],tag2:[500,1944,256,100],tag3:[762,1944,256,100],tag4:[1560,1945,238,93],tag5:[1802,1945,238,93],
  fake:[1030,1974,500,28],input:[1030,2004,150,42],made:[1190,2004,150,42]
}
const latin='"Helvetica Neue",Arial,sans-serif',japanese='"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif'
export function printSheet(){
  if(typeof document==='undefined'){const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return t}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048
  const c=pen(canvas.getContext('2d'),letters)
  c.textBaseline='alphabetic'
  function cell(name,draw){const [x,y,w,h]=cells[name];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);draw(w,h);c.restore()}
  function line(text,x,y,font,color,align='left'){c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y)}
  // 円弧に沿う文字。角度は右が0度、上が90度。inside なら字の足を外へ向ける。
  function curved(text,x,y,r,from,to,font,color,inside=false){
    c.font=font;c.fillStyle=color;c.textAlign='center'
    const w=[...text].map(o=>c.measureText(o).width),sum=w.reduce((a,b)=>a+b,0);let run=0
    ;[...text].forEach((o,i)=>{
      const a=(from+(to-from)*(run+w[i]/2)/sum)*Math.PI/180;run+=w[i]
      c.save();c.translate(x+r*Math.cos(a),y-r*Math.sin(a));c.rotate((inside?-Math.PI/2:Math.PI/2)-a);c.fillText(o,0,0);c.restore()
    })
  }
  function wrap(text,x,y,width,step,font,color){
    c.font=font;c.fillStyle=color;c.textAlign='left'
    let s=''
    for(const o of /[ぁ-ん]/.test(text)?[...text]:text.split(/(?<= )/)){if(c.measureText(s+o).width>width&&s){c.fillText(s,x,y);y+=step;s=''}s+=o}
    if(s)c.fillText(s,x,y);return y+step
  }
  cell('ring',()=>{
    const ink='#1b1713',k=650/1.6
    curved('#swisspavilion',650,650,1.415*k,161,124,`700 45px ${latin}`,ink)
    curved('ハイジと共に、テクノロジーの頂へ',650,650,1.425*k,87,44.5,`600 29px ${japanese}`,ink)
    curved('From Heidi to High-Tech',650,650,1.425*k,33,2,`600 33px ${latin}`,ink)
    c.save();const a=39*Math.PI/180;c.translate(650+1.452*k*Math.cos(a),650-1.452*k*Math.sin(a));c.rotate(Math.PI/2-a)
    c.fillStyle='#d4141d';c.fillRect(-24,-24,48,48);c.fillStyle='#fff';c.fillRect(-15,-5,30,10);c.fillRect(-5,-15,10,30);c.restore()
  })
  cell('disc',()=>{
    const ink='#f3efff',J=`700 31px ${japanese}`,E=`700 25px ${latin}`
    line('未来の社会へのあなたの',320,158,J,ink,'center');line('願いを聞かせてください。すると、',320,200,J,ink,'center');line('あなたの願いが、みんなの願いに加わります。',320,242,`700 26px ${japanese}`,ink,'center')
    curved('ここに向かって話してください。',320,340,62,192,-12,`700 17px ${japanese}`,ink);curved('SPEAK HERE',320,340,78,226,314,`700 18px ${latin}`,ink,true)
    line('TELL US ONE WISH FOR OUR',320,482,E,ink,'center');line('FUTURE SOCIETY AND WATCH YOUR',320,514,E,ink,'center');line('VISION JOIN THE OTHERS',320,546,E,ink,'center')
  })
  cell('boardA',()=>{
    const ink='#f4efe4';line('ハイジの誕生',118,70,`600 27px ${japanese}`,ink);line('THE ORIGIN OF HEIDI',212,190,`700 26px ${latin}`,ink)
    wrap('“Heidi” is the moving story of a little orphaned Swiss girl who finds happiness in her Alpine paradise and touches those around her with her warm heart and cheerfulness.',212,214,262,14,`500 11.5px ${latin}`,ink)
  })
  cell('boardB',()=>{
    const ink='#f4efe4';line('アンバサダーとして',118,66,`600 27px ${japanese}`,ink);line('HEIDI AS AMBASSADOR',396,196,`700 23px ${latin}`,ink)
    wrap('ハイジはもっとも有名なスイスの子どもと言えるでしょう。',118,90,250,16,`500 12px ${japanese}`,ink)
    wrap('Heidi is the most famous Swiss child: she has enchanted generations of children with her love of life.',396,218,214,14,`500 11.5px ${latin}`,ink)
  })
  cell('values',w=>{line('VALUES',w/2,185,`700 108px ${latin}`,'#f5f5f2','center');line('価値',w/2,310,`600 100px ${japanese}`,'#f5f5f2','center')})
  function medallion(name,top,bottom,years,hue){cell(name,()=>{
    c.fillStyle='#0b0b0e';c.beginPath();c.arc(256,256,238,0,7);c.fill()
    const g=c.createLinearGradient(0,80,0,420);g.addColorStop(0,`hsl(${hue} 38% 86%)`);g.addColorStop(.6,`hsl(${hue+22} 32% 68%)`);g.addColorStop(1,`hsl(${hue+40} 30% 34%)`)
    c.save();c.beginPath();c.arc(256,256,186,0,7);c.clip();c.fillStyle=g;c.fillRect(0,0,512,512)
    // 室内と人影を思わせる独自の抽象画
    c.fillStyle='rgba(255,255,255,.42)';for(let i=0;i<4;i++)c.fillRect(104+i*82,96,50,176)
    for(const [x,h,l] of [[150,132,24],[214,150,34],[304,140,20],[362,118,40]]){c.fillStyle=`hsl(${hue+170} 24% ${l}%)`;c.beginPath();c.ellipse(x,412-h,14,17,0,0,7);c.fill();c.beginPath();c.moveTo(x-23,430-h);c.lineTo(x+23,430-h);c.lineTo(x+17,438);c.lineTo(x-17,438);c.fill()}
    for(const [x,y,r,f] of [[118,196,40,'#d2482f'],[402,176,48,'#e0a63c'],[336,398,30,'#5c8f86'],[96,364,26,'#e8c35a']]){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    c.restore()
    const s=top.length>20?13:26
    curved(top,256,256,201,90+s*3.7,90-s*3.7,`600 ${top.length>20?27:30}px ${latin}`,'#fff')
    if(bottom)curved(bottom,256,256,224,250,290,`600 32px ${japanese}`,'#fff',true)
    c.fillStyle='#0b0b0e';c.beginPath();c.arc(438,398,60,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(438,398,52,-.25,Math.PI+.25);c.stroke()
    line('年間',438,374,`600 18px ${japanese}`,'#fff','center');line(years,438,412,`600 34px ${latin}`,'#fff','center');line('YEARS',438,434,`600 16px ${latin}`,'#fff','center')
  })}
  medallion('augment','Human Augmentation','人間拡張','5',34)
  medallion('quantum','Quantum Revolution & Advanced AI','','5',22)
  cell('stamp',(w,h)=>{c.fillStyle='#f3efe2';c.fillRect(0,0,w,h);c.fillStyle='#2f7d57';c.fillRect(0,0,w,20);c.fillStyle='#d4141d';c.fillRect(0,20,w,8);line('P22',w/2,72,`700 30px ${latin}`,'#241f1a','center');line('スイス館',w/2,108,`600 26px ${japanese}`,'#241f1a','center')})
  cell('inveel',(w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#a9cbbd');g.addColorStop(1,'#d7e0d6');c.fillStyle=g;c.fillRect(0,0,w,h);line('INVEEL',w/2,h/2+10,`500 36px ${latin}`,'#3c5a54','center')})
  cell('qubits',()=>{
    const ink='#f2f6f4';line('ブロッホ球上の量子ビット',12,38,`600 17px ${japanese}`,ink);line('QUBITS ON THE',240,34,`700 22px ${latin}`,ink);line('BLOCH',240,60,`700 22px ${latin}`,ink)
    wrap('Qubits are the fundamental units of quantum computers.',240,88,206,17,`500 13px ${latin}`,ink)
    wrap('これらは私たちの研究室で使用している実際のチップで、',12,178,206,19,`500 13px ${japanese}`,ink)
    wrap('These are real chips used in our laboratories to test semiconductor qubits with electrical signals.',240,178,206,17,`500 13px ${latin}`,ink)
  })
  cell('laser',()=>{
    const ink='#f2f6f4',f=`600 15px ${japanese}`
    line('ボタンを押して、2種類のレーザーを起動してください',12,40,f,ink);line('（緑＝イメージ用レーザー、赤＝カット用レーザー）',12,64,f,ink)
    line('Press the buttons to activate lasers with different',12,94,`600 16px ${latin}`,ink);line('purposes (green = imaging laser, red = cutting laser)',12,116,`600 16px ${latin}`,ink)
  })
  // 体験卓の画面で読めた問い。改行の位置も写真どおり
  ;['どの科学的なト','ピックを探求し','たいですか？'].forEach((o,i)=>cell('ask'+i,(w,h)=>line(o,w/2,h*.76,`600 32px ${japanese}`,'#eef4f6','center')))
  cell('epfl',w=>line('EPFL',w/2,78,`700 82px ${latin}`,'#f4f4f4','center'))
  // 吊り画面の題と、左右の像の名前
  cell('fake',w=>line('The New Possibilities of Deepfakes Enabled by AI',w/2,20,`700 19px ${latin}`,'#f4f4f4','center'))
  ;[['input','Input Video'],['made','AI Generated']].forEach(([k,o])=>cell(k,w=>{line('EPFL',w-3,18,`700 19px ${latin}`,'#e0282c','right');line(o,w-3,36,`600 13px ${latin}`,'#f4f4f4','right')}))
  // ①の解説札。見出しは写真で読めた語だけ。図は原画を写さず、主題を示す独自の簡単な形にする。
  ;[['世界トップクラスの研究','World-Class Research'],['優れた教育','Excellent Education'],[],['民主主義','Democracy'],['','Solidarity'],[]].forEach(([ja,en],i)=>cell('tag'+i,(w,h)=>{
    const ink='#15120f',q=h-8;c.save();c.translate(4,4);c.scale(q/100,q/100);c.fillStyle=ink;c.fillRect(0,0,100,100)
    c.fillStyle=c.strokeStyle='#efe9dc';c.lineWidth=5;c.lineCap='round'
    const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()},path=(...l)=>{c.beginPath();l.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.stroke()},person=(x,y,k)=>{dot(x,y,7*k);c.fillRect(x-6*k,y+9*k,12*k,34*k)}
    if(i===0){c.beginPath();c.arc(44,42,24,0,7);c.stroke();path([62,60],[84,82]);dot(44,42,8)}
    if(i===1){path([50,30],[50,78],[14,70],[14,22],[50,30],[86,22],[86,70],[50,78]);path([24,38],[40,42]);path([60,42],[76,38])}
    if(i===2){for(const [x,y] of [[26,30],[74,30],[50,74]])dot(x,y,11);path([26,30],[74,30],[50,74],[26,30])}
    if(i===3)for(const [x,y] of [[22,40],[41,30],[60,38],[79,28]])person(x,y,1)
    if(i===4){c.beginPath();c.arc(50,50,40,0,7);c.stroke();person(39,34,.95);person(61,34,.95)}
    if(i===5){path([10,82],[36,34],[52,60],[66,40],[90,82]);dot(74,20,8)}
    c.restore()
    if(ja)line(ja,h+4,20,`700 ${ja.length>9?12.5:15}px ${japanese}`,ink)
    if(en)line(en,h+4,62,`700 ${en.length>15?13.5:16}px ${latin}`,ink)
  }))
  const t=new T.CanvasTexture(canvas);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
  return t
}
