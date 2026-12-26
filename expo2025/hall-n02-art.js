// 版面に描く部品。写真は使わず、料理・グラス・文様を図形で描き起こす。
export const TAU=Math.PI*2
export const JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",sans-serif'
export const KR='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif'
export const SERIF='Georgia,"Times New Roman","Hiragino Mincho ProN","Noto Serif JP",serif'
export function rng(s){return ()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
export function kit(g){
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const oval=(c,x,y,w,h=w,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill()}
  const ring=(c,x,y,w,h,t)=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.stroke()}
  const line=(c,t,...v)=>{g.strokeStyle=c;g.lineWidth=t;g.lineCap='round';g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.stroke()}
  const poly=(c,...v)=>{g.fillStyle=c;g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fill()}
  function txt(t,x,y,size,{c='#222',w,align='center',bold=700,font=JP,a=0,italic=false}={}){
    g.save();g.translate(x,y);if(a)g.rotate(a);g.font=(italic?'italic ':'')+bold+' '+size+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
    if(w)g.fillText(t,0,0,w);else g.fillText(t,0,0);g.restore()
  }
  // 円に沿う文字。a は中央の角度、下側は inside で向きを返す。
  function arc(t,x,y,r,size,a,step,{c='#fff',bold=800,font=JP,inside=false}={}){
    const s=[...t],n=s.length
    s.forEach((q,i)=>{const w=a+(i-(n-1)/2)*step*(inside?-1:1);txt(q,x+Math.cos(w)*r,y+Math.sin(w)*r,size,{c,bold,font,a:w+(inside?-Math.PI/2:Math.PI/2)})})
  }
  // 判読できない本文。行の位置だけ。
  function rows(x,y,w,n,gap,c='#0005',t=2,seed=1){const r=rng(seed);for(let i=0;i<n;i++)box(c,x,y+i*gap,w*(.62+.38*r()),t)}
  // 楕円の中を小さな粒で埋める。料理の質感。
  function fleck(x,y,w,h,cols,n,s,seed=3){const r=rng(seed);for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r());oval(cols[Math.floor(r()*cols.length)],x+Math.cos(a)*w*d,y+Math.sin(a)*h*d,s*(.6+r()*.8),s*(.3+r()*.5),r()*3)}}
  const dishes={
    biryani(x,y,r){oval('#2a221d',x,y,r,r*.62);oval('#4a3b30',x,y-r*.03,r*.93,r*.55);oval('#c8702a',x,y-r*.06,r*.84,r*.47);fleck(x,y-r*.10,r*.80,r*.45,['#e89a3c','#f4c98a','#b4531d','#8a3515','#fbe3b4','#d9812c'],130,r*.055,7);fleck(x,y-r*.16,r*.42,r*.2,['#7a2c14','#a8451c','#6e8a38'],22,r*.07,9)},
    curry(x,y,r,rice=true){oval('#d9d6d0',x,y,r,r*.68);oval('#fbfaf5',x,y-r*.03,r*.95,r*.62);oval('#b4551c',x-r*.12,y,r*.72,r*.48);oval('#d6752a',x-r*.18,y-r*.05,r*.55,r*.35);fleck(x-r*.18,y,r*.5,r*.3,['#a4421a','#e59443','#8a3413'],26,r*.07,5);if(rice){oval('#f0c21f',x+r*.36,y-r*.12,r*.44,r*.36,.3);fleck(x+r*.36,y-r*.12,r*.40,r*.32,['#ffdf4e','#e2ac12','#fff0a0'],60,r*.035,8)}},
    butter(x,y,r){oval('#3a2a24',x,y,r,r*.7);oval('#c9531f',x,y-r*.03,r*.90,r*.61);oval('#e2752f',x-r*.1,y-r*.06,r*.66,r*.42);g.save();g.globalAlpha=.9;ring('#fbe6c8',x,y-r*.03,r*.52,r*.30,r*.045);ring('#fbe6c8',x+r*.08,y,r*.28,r*.15,r*.04);g.restore();fleck(x,y,r*.55,r*.3,['#a83c14','#6f8f35','#f0a35c'],20,r*.08,4)},
    pizza(x,y,r){oval('#d8d3ca',x,y+r*.07,r*1.05,r*.46);oval('#b97a35',x,y,r,r*.42);oval('#f2cf74',x,y-r*.03,r*.93,r*.37);fleck(x,y-r*.03,r*.84,r*.32,['#fff0b0','#e9b24a','#c9782e','#f7dc8a','#b8482a'],80,r*.07,6);for(let i=0;i<4;i++)line('#fff3c4',r*.035,x+r*(.30+i*.10),y-r*.2,x+r*(.36+i*.07),y-r*.72);oval('#efc566',x+r*.50,y-r*.78,r*.42,r*.2,-.25);fleck(x+r*.5,y-r*.78,r*.34,r*.15,['#fff0b0','#d89a40'],16,r*.06,12)},
    roll(x,y,r){for(let i=0;i<3;i++){oval('#dfc08a',x-r*.4+i*r*.42,y+(i%2)*r*.16,r*.34,r*.22,-.35);oval('#b85a2c',x-r*.28+i*r*.42,y-r*.05+(i%2)*r*.16,r*.13,r*.15);fleck(x-r*.28+i*r*.42,y-r*.05+(i%2)*r*.16,r*.1,r*.12,['#d23b28','#6f9a3a','#f6e6c6'],8,r*.05,i+3)}},
    spice(x,y,r,s=2){const c=['#c23b1d','#e2a021','#7d2a16','#d86a22','#55702a','#f0d9a8'];for(let i=0;i<7;i++){const a=i*2.4+s,d=r*(.22+.1*i),u=x+Math.cos(a)*d*.75,v=y+Math.sin(a)*d;oval('#3a2a20',u,v,r*.27,r*.27);oval(c[(i+s)%6],u,v,r*.22,r*.22);fleck(u,v,r*.17,r*.17,[c[(i+s+1)%6],'#ffffff44'],9,r*.04,i+s)}},
    burger(x,y,r){oval('#c9792e',x,y+r*.36,r*.78,r*.22);oval('#5c8a2e',x,y+r*.18,r*.92,r*.17);fleck(x,y+r*.18,r*.85,r*.14,['#8cb84a','#3f6d22','#c8322a'],26,r*.09,5);oval('#7a3c1b',x,y+r*.02,r*.8,r*.2);oval('#c62a24',x+r*.12,y-r*.05,r*.62,r*.13);oval('#dd9544',x,y-r*.34,r*.82,r*.4);oval('#f0b768',x-r*.12,y-r*.46,r*.55,r*.2);fleck(x,y-r*.48,r*.5,r*.16,['#fff3d0'],12,r*.03,9)},
    fries(x,y,r){const q=rng(5);for(let i=0;i<22;i++){const a=-1.3+q()*1.1,l=r*(.6+q()*.6),u=x+(q()-.5)*r*1.3,v=y+(q()-.3)*r*.6;line(q()>.5?'#f3c550':'#e2a636',r*.1,u,v,u+Math.cos(a)*l*.7,v+Math.sin(a)*l*.7)}},
    cutlet(x,y,r){oval('#f5f3ee',x,y,r,r*.72);for(const [a,b,s] of [[-.25,.1,.5],[.28,-.1,.46],[.05,.32,.36]]){oval('#a65a1d',x+a*r,y+b*r,s*r,s*r*.68,a);oval('#d08a35',x+a*r,y+b*r-r*.03,s*r*.92,s*r*.58,a);fleck(x+a*r,y+b*r,s*r*.8,s*r*.5,['#e8ab52','#b36820','#f3c777'],24,r*.045,3+a*9)}oval('#f4e36a',x+r*.6,y+r*.32,r*.2,r*.1,.6)},
    sausage(x,y,r,n=4){for(let i=0;i<n;i++){const v=y+(i-(n-1)/2)*r*.3;oval('#7d2f16',x,v+r*.03,r*.85,r*.15,-.28);oval(i%2?'#c8562a':'#a8482a',x,v,r*.82,r*.12,-.28);for(let k=-2;k<3;k++)line('#6e2712',r*.03,x+k*r*.28-r*.05,v-k*r*.08-r*.05,x+k*r*.28+r*.04,v-k*r*.08+r*.06)}},
    pretzel(x,y,r){for(const [c,t] of [['#7a3a12',.30],['#c57a2c',.22],['#e3a354',.08]]){ring(c,x-r*.36,y-r*.08,r*.38,r*.44,r*t);ring(c,x+r*.36,y-r*.08,r*.38,r*.44,r*t);line(c,r*t,x-r*.55,y+r*.55,x,y+r*.05,x+r*.55,y+r*.55)}fleck(x,y,r*.75,r*.6,['#fffdf0'],26,r*.05,2)},
    pasta(x,y,r){oval('#22242c',x,y,r,r*.8);oval('#e6a33e',x,y,r*.82,r*.64);const q=rng(8);for(let i=0;i<26;i++)ring(q()>.5?'#f6cf73':'#cf7f27',x+(q()-.5)*r*.7,y+(q()-.5)*r*.5,r*(.12+q()*.2),r*(.08+q()*.15),r*.035);fleck(x,y,r*.6,r*.45,['#c62f1f','#5f8c2f','#fff6df'],16,r*.09,4)},
    soft(x,y,r,c='#fffaf0',d='#e6dccb'){poly('#d58f3a',x-r*.40,y+r*.1,x+r*.40,y+r*.1,x+r*.17,y+r*1.15,x-r*.17,y+r*1.15);box('#c17a28',x-r*.46,y,r*.92,r*.16);for(let i=0;i<5;i++){const w=r*(.56-.105*i),v=y-r*(.10+.22*i);oval(d,x+r*.03,v+r*.05,w,r*.16);oval(c,x,v,w,r*.15)}poly(c,x-r*.09,y-r*1.0,x+r*.1,y-r*1.0,x+r*.05,y-r*1.32)},
    noodle(x,y,r,red=false){oval('#6f6a60',x,y,r,r*.94);oval('#a9a294',x,y,r*.93,r*.87);oval('#d9d2ae',x,y,r*.82,r*.76);const q=rng(4);for(let i=0;i<20;i++)ring('#9c8c62',x+(q()-.5)*r*.5,y+(q()-.5)*r*.5,r*(.15+q()*.25),r*(.12+q()*.2),r*.03);if(red)oval('#c0301c',x+r*.12,y-r*.2,r*.4,r*.22,.4);oval('#8fae4c',x-r*.2,y+r*.12,r*.34,r*.13,.7);oval('#fff',x+r*.1,y,r*.2,r*.2);oval('#f0b027',x+r*.1,y,r*.11,r*.11)},
    pancake(x,y,r){oval('#1f1f22',x,y,r,r*1.02);oval('#e6c78a',x,y,r*.86,r*.88);fleck(x,y,r*.8,r*.82,['#f7e6bd','#c9954a','#6f9140','#e58a5a','#fff4da'],80,r*.09,3)},
    bibim(x,y,r){oval('#1e2226',x,y,r,r*1.02);oval('#f4efe0',x,y,r*.83,r*.85);[['#e8b21f',.8],['#4d8a33',1.9],['#8a5a36',3.0],['#c9c0a8',4.1],['#c2411f',5.3]].forEach(([c,a],i)=>{const u=x+Math.cos(a)*r*.42,v=y+Math.sin(a)*r*.44;oval(c,u,v,r*.33,r*.28,a);fleck(u,v,r*.28,r*.22,[c,'#ffffff55','#00000033'],14,r*.06,i+2)});oval('#fff',x,y,r*.24,r*.22);oval('#f3ad1e',x,y,r*.13,r*.13)},
    soup(x,y,r){oval('#17191d',x,y,r,r);oval('#2a2d32',x,y,r*.92,r*.92);oval('#e8e2cd',x,y,r*.80,r*.80);fleck(x,y,r*.6,r*.6,['#fbf6e6','#d2c39a','#c2b184','#7c9a4a'],50,r*.12,6)},
    white(x,y,r){oval('#cfd2d3',x,y,r,r);oval('#f7f6ef',x,y,r*.93,r*.93);oval('#efe9d2',x,y,r*.72,r*.72);for(let i=0;i<3;i++)line('#7fa045',r*.05,x-r*.3+i*r*.2,y+r*.25,x+r*.05+i*r*.12,y-r*.12);oval('#f2b62a',x+r*.02,y-r*.08,r*.16,r*.13)},
    kimbap(x,y,r,n=6){for(let i=0;i<n;i++){const u=x+(i-(n-1)/2)*r*.62,v=y-(i-(n-1)/2)*r*.10;oval('#16201a',u,v,r*.40,r*.46);oval('#fbfaf4',u,v,r*.34,r*.39);fleck(u,v,r*.17,r*.18,['#e58a1f','#c23a25','#5a8a35','#f2cf4a','#7a4a2a'],9,r*.10,i+2)}},
    bento(x,y,w,h){g.fillStyle='#dfe3e2';g.fillRect(x,y,w,h);const p=w*.03;box('#f7f7f2',x+p,y+p,w*.44,h*.44);box('#f7f7f2',x+w*.51,y+p,w*.46,h*.44);box('#f7f7f2',x+p,y+h*.52,w*.34,h*.44);box('#f7f7f2',x+w*.41,y+h*.52,w*.56,h*.44);fleck(x+w*.24,y+h*.25,w*.18,h*.17,['#c2341f','#e9d9b0','#8a4a2a'],24,w*.03,4);fleck(x+w*.74,y+h*.25,w*.20,h*.17,['#4d8a33','#7fb04a','#2c5a22','#8a3550'],30,w*.035,5);fleck(x+w*.20,y+h*.74,w*.13,h*.17,['#8a5a36','#b98a5a','#6a3f22'],24,w*.03,6);for(let i=0;i<5;i++){oval('#16201a',x+w*(.47+.11*i),y+h*.74,w*.06,h*.12);oval('#fbfaf4',x+w*(.47+.11*i),y+h*.74,w*.045,h*.09);oval('#d9782a',x+w*(.47+.11*i),y+h*.74,w*.02,h*.04)}}
  }
  // ビール。tall は細身のグラス、mug は取っ手付き。
  function beer(x,y,w,h,c='#e8981f',mug=false,label=''){
    if(mug){g.strokeStyle='#e9e4d6';g.lineWidth=w*.13;g.beginPath();g.ellipse(x+w*.56,y+h*.08,w*.24,h*.24,0,-1.5,1.6);g.stroke()}
    const t=mug?w*.5:w*.5,b=mug?w*.46:w*.34
    poly('#f3ead6',x-t,y-h*.5,x+t,y-h*.5,x+b,y+h*.5,x-b,y+h*.5)
    const gr=g.createLinearGradient(x-t,0,x+t,0);gr.addColorStop(0,'#fff6');gr.addColorStop(.25,'#fff0');gr.addColorStop(.8,'#0000');gr.addColorStop(1,'#0003')
    poly(c,x-t*.94,y-h*.28,x+t*.94,y-h*.28,x+b*.92,y+h*.46,x-b*.92,y+h*.46)
    g.fillStyle=gr;g.fillRect(x-t,y-h*.28,t*2,h*.74)
    for(let i=0;i<5;i++)oval('#fffaf0',x-t*.8+i*t*.4,y-h*(.44+.05*(i%2)),t*.36,h*.08)
    box('#fffaf0',x-t*.97,y-h*.44,t*1.94,h*.16)
    if(label)txt(label,x,y+h*.10,w*.34,{c:'#7a1b16',a:mug?0:-Math.PI/2,w:mug?w*.8:h*.5,font:SERIF,bold:800})
  }
  // 五弁の花文。丹青の円文に使う。
  function bloom(x,y,r,cols=['#d8332a','#f3e6c8','#e58a2a','#2f7a52','#f6d24a'],n=8){
    oval('#1b1a1c',x,y,r);oval(cols[1],x,y,r*.93)
    for(let i=0;i<n;i++){const a=i/n*TAU;oval(cols[0],x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56,r*.30,r*.19,a);oval(cols[2],x+Math.cos(a)*r*.50,y+Math.sin(a)*r*.50,r*.14,r*.08,a)}
    oval(cols[3],x,y,r*.30);oval(cols[4],x,y,r*.18)
  }
  return {g,box,oval,ring,line,poly,txt,arc,rows,fleck,beer,bloom,...dishes}
}
