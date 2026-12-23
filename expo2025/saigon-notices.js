// 店頭と注文口の掲示。9月の来場者写真で判読できた品目・価格を採用。
// 写真を複製せず、絵の大きさ、配色、見出しと図案の並びを描き起こす。
import * as T from './lib/three.module.min.js'
import {L} from './saigon-plan.js'
import {batch} from './saigon-surfaces.js'
const TAU=Math.PI*2
export function notices(mobile){
  const sheet=document.createElement('canvas'),size=mobile?1536:2048
  sheet.width=sheet.height=size
  const g=sheet.getContext('2d'),faces=batch()
  g.scale(size/2048,size/2048)
  const cream='#fff4d5',gold='#efc15f',ruby='#a20c1e',brown='#3e221c',jade='#107373',teal='#113c46'
  function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function oval(c,x,y,w,h=w,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()}
  function line(c,r,...v){g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
  function label(t,x,y,h,w,color=cream,weight=800){
    g.font=weight+' '+h+'px Arial,"Hiragino Sans","Noto Sans JP",sans-serif'
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(t,x,y,w)
  }
  function square(x,y,w,h,base,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    if(base)box(base,0,0,w,h)
    fn(w,h)
    g.restore()
    return [(x+.5)/2048,1-(y+h-.5)/2048,(x+w-.5)/2048,1-(y+.5)/2048]
  }
  function place(area,a,b,y0,y1,shine=135){
    const [u,v,U,V]=area
    faces.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],shine<<16,0,0,[u,v,U,v,U,V,u,V])
  }
  function rim(w,h,d=7,c=gold){
    g.strokeStyle=c;g.lineWidth=2;g.strokeRect(d,d,w-2*d,h-2*d)
    for(let x of [d,w-d])for(let y of [d,h-d]){
      oval(c,x,y,6);oval(brown,x,y,4);oval(c,x,y,1.7)
    }
  }
  function badge(t,x,y,r){
    g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.clip()
    box(cream,-r,-r,r*2,r*2);oval(brown,0,0,r*.96);oval('#ebc581',0,0,r*.928)
    for(let i=-.92*r;i<r;i+=3){
      const j=i&1?1:0
      box('#fffac342',i,-r,1.5,2*r)
      for(let y=-r+j*4;y<r;y+=8)box('#65231031',i,y,1.3,4)
    }
    label(t,0,r*.06,r*.80,r*1.69,'#2d1712',900)
    g.restore()
  }
  function marks(x,y,r){['サイ','ゴン','屋台'].forEach((t,i)=>badge(t,x+(i-1)*r*2.1,y,r))}
  function meal(x,y,r,id){
    g.save();g.translate(x,y);g.scale(r/55,r/55)
    oval('#38172096',4,4,55,41);oval('#d8e0d9',0,0,54,41);oval('#faf8ef',0,-3,54,40)
    if(id===0){
      for(let i=0;i<25;i++)oval(i%2?'#9abc39':'#66a238',-41+i*3.3,Math.cos(i*4.3)*5-1,7,8,i)
      oval('#b95522',-1,1,44,11,.26);oval('#fda62c',-1,-7,46,12,.26)
      for(let i=0;i<4;i++)oval(cream,-29+i*19,-14+i*5,3,7,.68)
    }else if(id===1){
      oval('#cc8223',18,-2,26,25);oval('#fff',-22,-7,22,19)
      for(let i=0;i<8;i++)oval(i%2?'#71391b':'#dca234',18+17*Math.sin(i*8.1),14*Math.cos(i*5.25),6,4,i)
    }else if(id===5){
      for(let v of [-13,1,15]){oval('#8d4e1e',12,v,26,6,.16);oval('#edb55a',11,v-3,25,4.5,.16)}
      for(let i=0;i<10;i++)oval(i%2?'#719431':'#acc755',-21+Math.sin(i)*7,Math.cos(i)*19-3,8,5,i)
    }else{
      oval(id===3?'#e2cfae':'#cb9a60',0,-3,44,31)
      for(let i=0;i<32;i++){
        const a=i*5.8
        oval(['#fff9db','#744129','#f6ded1','#985229','#67853a','#e88a23'][i%6],Math.sin(a)*34,20*Math.cos(a*1.48)-3,9,3,a)
      }
      for(let i=0;i<19;i++)oval(i%2?'#438741':'#205d23',Math.cos(i*1.82)*23,-7+Math.sin(i)*17,4,2,i)
    }
    g.restore()
  }
  function ice(x,y,r,id){
    g.save();g.translate(x,y);g.scale(r/34,r/34)
    const c=['#ffae09','#f04a51','#a0ce4a','#4c2417'][id]
    if(id===2){oval(c,0,0,25,30);oval(cream,0,-23,16,7);line('#fff',2,0,-21,9,-44)}
    else{
      oval('#f2e6d7',0,23,22,6);box('#decdbb',-20,-6,40,28);oval(c,0,2,19,22);oval(cream,0,-6,28,10)
      for(let i=0;i<22;i++)oval(i%3===0?cream:c,Math.sin(i*1.6)*(.7*i+4),i-31,7,8,i)
    }
    g.restore()
  }
  const labels=['バインミー','ココナッツカレー','サイゴン冷フォー','ベトナムフォー','ブンチャージョー','揚げ春巻き'],prices=[1650,2000,2000,1800,1800,1300]
  const dishes=Array.from({length:4},(_,i)=>square(6+i*511,6,501,272,'#ad1427',(w,h)=>{
    rim(w,h,12);marks(w/2,39,22)
    if(i<2){
      for(let j=0;j<3;j++){
        const x=98+152*j,n=i*3+j
        meal(x,125,67,n);label(labels[n],x,196,19,133);label('¥'+prices[n].toLocaleString('en-US'),x,232,26,122)
      }
    }else if(i===2){
      for(let j=0;j<3;j++){
        const x=91+158*j
        label(['アイス','ソフトドリンク','アルコール'][j],x,85,22,138)
        label(['Soft cream','Soft drink','Alcohol'][j],x,115,14,136)
        for(let q=0;q<5;q++){box('#f2dbbfab',x-59,143+q*10,82+(q%3)*9,2.8);box('#fed5cfab',x+49,142+q*10,9,3)}
        label(['¥700','¥480','¥900'][j],x,231,28,125)
      }
    }else{
      label('暑い日におすすめ',250,76,21,245)
      for(let j=0;j<4;j++){
        const x=76+j*116
        ice(x,145,38,j);label(['マンゴーかき氷','いちごかき氷','ココナッツウォーター','ココナッツコーヒー'][j],x,200,16,103)
        label(['¥1,400','¥1,400','¥1,000','¥800'][j],x,230,23,104)
      }
    }
  }))
  const logo=square(8,290,720,235,null,()=>marks(360,117,114))
  const menu=square(8,537,336,688,'#801e24',(w,h)=>{
    rim(w,h,12);marks(168,80,46);label('SAIGON RESTAURANT',168,147,18,260)
    for(let i=0;i<6;i++){
      const x=i%2?242:94,y=229+148*Math.floor(i/2),n=[2,3,1,5,0,4][i]
      meal(x,y,64,n);label(labels[n],x,y+66,16,129)
    }
    for(let i=0;i<6;i++)ice(53+i*46,620,21,i%4)
  })
  const summer=Array.from({length:2},(_,i)=>square(743+i*222,293,212,303,'#742329',(w,h)=>{
    rim(w,h);ice(106,110,89,i)
    label(i?'いちご':'マンゴー',106,190,22,155);label('かき氷',106,219,26,141);label('¥1,400',106,264,34,182)
  }))
  const flag=square(1200,292,369,224,'#c12224',(w,h)=>{
    g.fillStyle='#f8d447';g.beginPath()
    for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?29:72;g.lineTo(w/2+r*Math.sin(a),h/2-r*Math.cos(a))}
    g.fill()
  })
  const decal=square(1590,295,215,201,null,()=>{oval('#fff',108,100,96);oval('#177ca5',108,100,88);oval('#faf9eb',108,100,76);oval('#386697',108,100,56);oval('#9fb9cc',105,88,27)})
  // ベトナムの伝承を紹介する壁面。赤い縁、軒の上に目、左右の図柄は会期写真に基づく近似。
  function scroll(x,y,r,angle,c){
    g.save();g.translate(x,y);g.rotate(angle)
    for(let i=0;i<4;i++){
      const p=i*.39
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-r,p*r,.12*r,r,.05*r,r*1.35);g.bezierCurveTo(.42*r,.04*r,.29*r,.16*r,0,0)
      g.fillStyle=i%2?gold:c;g.fill();g.strokeStyle=teal;g.lineWidth=1.5;g.stroke();g.rotate(Math.PI/2)
    }
    oval(cream,0,0,r*.25);oval(teal,0,0,r*.145);g.restore()
  }
  function mask(x,y,r,i){
    g.save();g.translate(x,y);g.scale(r/90,r/90)
    const c=['#3f8669','#cca656','#e9d3bd','#da8656','#3d908f','#c8b69e'][i%6]
    for(let s of [-1,1]){
      g.save();g.scale(s,1)
      scroll(64,-20,30,-.4,c)
      g.beginPath();g.moveTo(33,-48);g.quadraticCurveTo(70,-71,64,-104);g.quadraticCurveTo(39,-69,20,-80);g.fillStyle=cream;g.fill()
      g.restore()
    }
    oval(teal,0,0,64,77);oval(c,0,-6,58,68)
    for(let s of [-1,1]){
      oval(cream,24*s,-12,21,13,s*.29);oval(teal,22*s,-12,8,11);oval(gold,22*s,-12,4,3)
      line(teal,6,7*s,-37,26*s,-34,43*s,-43)
      line(cream,3,16*s,36,17*s,54,24*s,38)
      line(teal,3,27*s,9,40*s,13,53*s,7)
    }
    oval('#823127',0,31,31,11);oval(cream,0,27,26,3);oval(teal,0,4,10,7)
    for(let s of [-1,1])line(cream,4,s*7,16,33*s,14,63*s,36,86*s,26)
    g.restore()
  }
  const story=square(362,537,338,686,'#962836',(w,h)=>{
    rim(w,h,14);box('#1e6699',39,99,260,530);rim(w,h,33)
    label('民間伝承の幽霊と妖怪',169,62,23,272)
    for(let i=0;i<9;i++){
      const x=i%2?246:83,y=141+i*56
      scroll(x,y,29,i*.59,cream);if(i%3!==1)mask(x,y,36,i)
    }
    box('#b94234',99,126,134,151);label('FOLKLORE',166,156,16,125);label('GHOSTS',166,183,23,116);label('DEMONS',166,207,23,118)
    for(let t of [0,1]){
      const a=112+t*50,b=247+t*192
      if(t)box('#9ed078',a-36,b-48,111,142)
      for(let j=0;j<9;j++)box('#1d2e5294',a-(t?20:0),b+j*8,j%5===2?41:72,2)
    }
    mask(170,364,62,3)
  })
  const gate=square(716,611,790,607,'#ac3325',(w,h)=>{
    rim(w,h,10);rim(w,h,19)
    for(let k of [-1,1]){
      for(let i=0;i<4;i++)scroll(395+k*(286+39*Math.sin(i*2.7)),107+124*i,45+i%2*10,i*.525,cream)
      mask(395+k*285,334,79,k+3)
    }
    for(let x of [224,565]){
      box('#42231a',x-25,238,50,356);box('#9a6549',x-16,238,31,355)
      for(let t=0;t<6;t++)scroll(x,292+51*t,18,t*.45,jade)
    }
    for(let i=0;i<2;i++){
      const x=395,y=110+i*118,r=167+i*78
      g.beginPath();g.moveTo(x-r,y-6);g.quadraticCurveTo(x-r*.8,y+56,x,y+41)
      g.quadraticCurveTo(x+r*.8,y+56,x+r,y-6);g.quadraticCurveTo(x+r*.7,y+21,x,y)
      g.quadraticCurveTo(x-r*.7,y+21,x-r,y-6);g.fillStyle='#265547';g.fill();g.lineWidth=7;g.strokeStyle='#f0cc88';g.stroke()
      for(let k=-9;k<10;k++)oval(k%2?jade:cream,x+k*(r/11),y+36-10*k*k/80,6,7)
    }
    oval(gold,395,199,91,36);oval(cream,395,199,68,26);oval(teal,395,199,30,25);oval('#c53726',395,199,14)
    label('ベトナム',395,363,38,193);label('の',395,413,30,60);label('妖怪',395,476,68,230)
    for(let x of [305,352,395,439,485])scroll(x,560,16,x,jade)
  })
  const pictures=Array.from({length:6},(_,i)=>square(8+i*339,1238,331,568,'#80352b',(w,h)=>{
    rim(w,h,7);rim(w,h,13);box(i%2?'#254741':'#385853',22,22,w-44,h-44)
    for(let j=0;j<15;j++){
      const x=31+((43*j+i*3)%253),y=44+((171*j+i*35)%471)
      scroll(x,y,11+(i+j)%4*5,j*.32,i%2?'#58a694':'#bb7358')
    }
    for(let j=0;j<6;j++)scroll(165+63*Math.cos(i+j*.84),211+42*j,37,j*.65,j%2?cream:gold)
    mask(164,169+i%2*84,108,i)
    box('#6e3021',44,463,243,57)
    for(let j=0;j<4;j++)box('#f0d398b0',72,474+j*9,(i+j)%4?183:123,2.5)
  }))
  const orderSign=square(1523,563,502,153,'#3b7055',(w,h)=>{rim(w,h,5,cream);label('注文',251,50,52,256);label('ORDER',251,112,42,269)})
  const pickSign=square(1523,729,502,155,'#913322',(w,h)=>{rim(w,h);label('お受け取り',251,48,48,328);label('PICK UP',251,109,42,267)})
  const palm=square(1523,900,506,295,'#984436',(w,h)=>{rim(w,h);for(let s=0;s<4;s++)scroll(s*122+75,95+s%2*100,46,s,cream)})
  function hang(a,s,d,w,h,y,glow=143){place(a,[s-w/2,d],[s+w/2,d],y,y+h,glow)}
  hang(story,-3.27,-.035,.78,1.685,.50);hang(menu,-2.342,-.037,.76,1.69,.47)
  // 入口の右のバナーと夏の冷菓。窓に一段で並ぶ3枚の丸い店名表示。
  hang(flag,2.336,-.036,.822,.573,1.541)
  for(let j=0;j<3;j++){
    const u=(8+360+(j-1)*239.4)/2048
    hang([u-.05576,logo[1],u+.05576,logo[3]],3.254+j*.9176,-.04,.647,.658,1.61,189)
  }
  for(let i=0;i<4;i++)hang(summer[i%2],3.254+i*.9176,-.036,.572,.787,.58,161)
  for(let i=0;i<3;i++)hang(decal,-4.21-i*.895,-.033,.092,.092,1.199)
  for(const s of [-1.229,1.25])for(let j=0;j<3;j++)hang(decal,s+(j-1)*.119,.001,.072,.072,1.235)
  for(let i=0;i<4;i++){
    const z=2.412+i*1.311
    place(dishes[i],[3.171,z+.632],[3.171,z-.632],2.033,2.733,248)
  }
  place(orderSign,[3.093,4.368],[3.093,2.744],2.715,3.179,206)
  hang(pickSign,4.32,14.254,1.56,.48,2.007,186)
  hang(gate,-3.63,17.953,3.805,2.904,.628,38)
  for(let i=0;i<9;i++){
    const d=1.38+i*1.885
    place(pictures[i%6],[L+.031,d-.796],[L+.031,d+.796],.41,3.196,54)
  }
  for(let x of [-6.41,-.66,1.23])hang(palm,x,17.952,1.79,1.056,1.218,42)
  function finish(){
    const t=new T.CanvasTexture(sheet)
    t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
    return {map:t,geometry:faces.geometry()}
  }
  return finish()
}
