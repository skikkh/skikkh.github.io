import {pen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {builder,LOGO,ROOMKEY,CARE} from './hall-x04-parts.js'
import {marks,title,hash,staff} from './ext-n-null2-marks.js'

// 退出通路の協賛の壁、スタッフ一覧、#null2 の掲示。会期中の4K映像と写真で読めた文字だけを描く。
// 読めない所（一覧の下の段の氏名、二次元コードの升目）には字に見える模様を置かない。
const WALL=[2.42,2.78],STAFF=[.91,1.82],TAG=[.297,.21]
const rough=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return((seed^seed>>>14)>>>0)/4294967296}
const TIMES='"Times New Roman",Times,"Liberation Serif",Tinos,serif',MINCHO='"MS Mincho","ＭＳ 明朝","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif',TYPE='"MS Mincho","ＭＳ 明朝","Courier New","Liberation Mono",Courier,monospace'
const white='#f1f0ee'

// 描く座標は m。左上が原点。
function wall(g){
  const [W,H]=WALL,Y=y=>H-y
  g.fillStyle='#57565a';g.fillRect(0,0,W,H)
  const r=rough(97)
  for(let i=0;i<900;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.012)':'rgba(0,0,0,.016)';g.fillRect(r()*W,r()*H,.05+r()*.3,.002+r()*.003)}
  // 上下の板の継ぎ目。
  g.fillStyle='rgba(205,205,208,.35)';g.fillRect(0,Y(1.383),W,.003)
  outline(g,title,1.103,Y(2.386),.252,white)
  g.fillStyle=white;g.fillRect(.208,Y(2.318),2.025,.009)
  g.save();g.scale(1e-4,1e-4);for(const d of Object.values(marks))g.fill(new Path2D(d),'evenodd');g.restore()
  // 募集の二行。全角40.3mm、半角はその半分の等幅で組まれている。
  g.textAlign='center';g.textBaseline='alphabetic'
  cells(g,'パビリオン協賛・移設パートナー募集中',.880,Y(.175),.0403,.0403,`600 100px ${MINCHO}`)
  cells(g,'We are accepting applications for sponsorship and relocation of the null² pavilion.',.396,Y(.115),.0205,.041,`700 100px ${TYPE}`)
  // 二次元コード。どの写真でも升目を読めないので、外形と平均の明るさだけを置く。
  const q=g.createLinearGradient(2.078,0,2.178,0);q.addColorStop(0,'#c9c8c6');q.addColorStop(.5,'#bdbcba');q.addColorStop(1,'#cfcecc')
  g.fillStyle=q;g.fillRect(2.078,Y(.254),.098,.098)
}
function outline(g,d,x,y,w,color){g.save();g.translate(x,y);g.scale(w/1e4,w/1e4);g.fillStyle=color;g.fill(new Path2D(d),'evenodd');g.restore()}
// 一字ずつ升に置く。書体が端末で変わっても、行の位置と長さは写真と同じになる。
function cells(g,text,x,y,step,em,font){
  g.font=font
  ;[...text].forEach((c,i)=>{
    if(c===' ')return
    const m=g.measureText(c).width||1,s=em/100
    g.save();g.translate(x+(i+.5)*step,y);g.scale(Math.min(s,step*1.04/m),s);g.fillText(c,0,0);g.restore()
  })
}
// 行ごとの幅は、掲示の Times 系の字幅（em）で決める。
const widths=[31.86,31.5,32.79,33.32,29.26,32.63,33.69,32.72,33.76,36.38,32.82,34.23,35.9,35.83,34.97,28.11,29.66,28.02,28.3,34.48,29.76,27.57,27.88,33.23,27.32,28.43,28.83,19.72]
function board(g){
  const [W,H]=STAFF,em=.0227,put=(text,x,y,size,wide,align='center')=>{
    g.save();g.font=`400 100px ${TIMES}`;g.textAlign=align;g.textBaseline='alphabetic'
    const m=g.measureText(text).width||1
    g.translate(x,y);g.scale(wide/m,size/100);g.fillText(text,0,0);g.restore()
  }
  g.fillStyle='#4a4847';g.fillRect(0,0,W,H);g.fillStyle='#e6e2dc'
  const top=4.1*em,mid=W/2+.004
  outline(g,title,mid-.0895,top,.0804,'#e6e2dc')
  put('Staff',mid+.0105,top,1.8*em,3.46*em,'left')
  g.fillRect(.031,top+1.4*em-.0012,.848,.0024)
  put('Ochiai Yoichi',mid,top+5.67*em,em,5.5*em)
  staff.forEach((row,i)=>put(row,mid,top+(8.53+1.8*i)*em,em,widths[i]*em))
}
function tag(g){
  const [W,H]=TAG
  g.fillStyle='#17151d';g.fillRect(0,0,W,H)
  outline(g,hash,W/2-.118,H*.63,.236,'#8f8de0')
}
// 機材室の扉。札の字と位置は会期中の4K映像の8〜10秒で読んだ。
const KEY=[ROOMKEY.v[1]-ROOMKEY.v[0],ROOMKEY.high],FIRE=[.117,.112]
function key(g){
  const [W,H]=KEY,x=W/2
  g.fillStyle='#4b4b4d';g.fillRect(0,0,W,H)
  g.fillStyle='#0c0c0d';g.fillRect(0,0,.007,H);g.fillRect(W-.012,0,.012,H);g.fillRect(0,0,W,.008)
  g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='alphabetic'
  g.save();g.font=`700 100px "Noto Serif JP","Noto Serif CJK JP","Source Serif 4","Hiragino Mincho ProN","Yu Mincho",Georgia,serif`
  g.translate(x,.622);g.scale(.186/(g.measureText('Staff Only').width||1),.043/100);g.fillText('Staff Only',0,0);g.restore()
  cells(g,'機材室',x-.0765,.669,.051,.036,`700 100px "Noto Serif JP","Noto Serif CJK JP","Hiragino Mincho ProN","Yu Mincho",serif`)
}
// 消毒の案内。字と線画は会期中の映像の597秒で読み取れた形だけ。
function care(g){
  const [W,H]=CARE.size
  g.fillStyle='#0d0c0b';g.fillRect(0,0,W,H);g.save();g.scale(W/245,H/300)
  g.strokeStyle='#a9a69f';g.lineWidth=7;g.lineCap='butt';g.lineJoin='round'
  for(const s of [-1,1]){const X=122.5+s*108;g.beginPath();g.moveTo(X-s*12,34);g.quadraticCurveTo(X,34,X,46);g.lineTo(X,268);g.quadraticCurveTo(X,282,X-s*13,282);g.stroke()}
  g.strokeStyle=g.fillStyle='#e3e0d8';g.lineWidth=4.6
  const line=(d,k)=>{if(k)g.lineWidth=k;g.stroke(new Path2D(d))}
  line('M43 160V103Q43 84 60 82H88Q105 84 105 103V160Z');line('M63 80V66H85V80');line('M66 64V55H82V64',4);line('M80 56H98Q112 58 128 72',4)
  g.fillRect(69,100,10,32);g.fillRect(58,111,32,10)
  line('M138 92Q146 82 160 84L206 90M150 98L204 102M122 118L150 98M120 130L158 108M122 142L166 118M128 153L172 128M140 160L178 138M140 160Q176 156 188 134Q196 122 220 120M206 90Q214 94 204 102',4)
  g.textAlign='center';g.textBaseline='alphabetic'
  const say=(t,y,h,w,font)=>{g.save();g.font=font;g.translate(122.5,y);g.scale(w/(g.measureText(t).width||1),h/100);g.fillText(t,0,0);g.restore()}
  const JP='"Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif'
  say('アルコール消毒に',207,23,192,`700 100px ${JP}`);say('ご協力ください',236,23,166,`700 100px ${JP}`)
  say('SANITIZE HANDS HERE',263,17,196,'500 100px "Helvetica Neue",Arial,"Liberation Sans",sans-serif')
  g.restore()
}
// 消火器の印。赤い地に白い形だけで、字はない。
function fire(g){
  const [W,H]=FIRE;g.fillStyle='#c8281e';g.fillRect(0,0,W,H);g.save();g.scale(W/100,H/100);g.fillStyle='#efe9e2'
  g.fill(new Path2D('M40 84V44Q40 33 51 33Q62 33 62 44V84Z'));g.fillRect(47,24,8,10);g.fillRect(42,20,22,5)
  g.strokeStyle='#efe9e2';g.lineWidth=4;g.stroke(new Path2D('M46 24Q32 26 32 40V56'));g.restore()
}
// 離れると小さく、近づくと細かく描き直す。画面に入った時だけ描き、段が変わると前の画像を捨てる。
function sheet([W,H],draw,scale,reach){
  const map=new T.Texture(),at=new T.Vector3(),box=new T.Box3()
  map.colorSpace=T.NoColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=8
  let state=-1
  function watch(mesh){
    mesh.geometry.computeBoundingBox();box.copy(mesh.geometry.boundingBox)
    mesh.onBeforeRender=(_r,_s,camera)=>{
      const d=box.distanceToPoint(mesh.worldToLocal(at.setFromMatrixPosition(camera.matrixWorld)))
      const next=d<reach[0]*(state===2?1.25:1)?2:d<reach[1]*(state>=1?1.2:1)?1:0
      if(next===state)return
      if(state>=0)map.dispose()
      const k=scale[next],c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k)
      const g=pen(c.getContext('2d',{alpha:false}),letters);g.scale(c.width/W,c.height/H);draw(g)
      map.image=c;map.needsUpdate=true;state=next
    }
  }
  return {map,watch}
}
export function prints(mobile){
  const pages=[sheet(WALL,wall,mobile?[90,240,620]:[120,480,1000],[2.6,8]),sheet(STAFF,board,mobile?[120,360,1100]:[160,600,1800],[2.2,6]),sheet(TAG,tag,mobile?[200,400,900]:[300,700,1600],[1.6,5]),sheet(WALL,wall,mobile?[90,240,620]:[120,480,1000],[2.6,8]),sheet(KEY,key,mobile?[60,240,700]:[90,480,1400],[1.6,5]),sheet(CARE.size,care,mobile?[240,700,1500]:[300,1100,2600],[1.4,4]),sheet(FIRE,fire,mobile?[240,500,900]:[300,700,1400],[1.4,4])]
  const E=-14.09+.004,s=-13.09+.006,m=-1.76,n=-2.0-.004,c=-12.34,y=1.56,W=-.53
  const at=[
    [[-1.92,0,E],[.5,0,E],[.5,2.78,E],[-1.92,2.78,E],{c:[1,1,1],k:6,z:2}],
    // 一覧は西の回廊の突き当たり。910×1820mmの板。
    [[s,.65,m+.455],[s,.65,m-.455],[s,2.47,m-.455],[s,2.47,m+.455],{c:[1,1,1],k:6,z:1,e:.02}],
    [[n,y-.105,c-.1485],[n,y-.105,c+.1485],[n,y+.105,c+.1485],[n,y+.105,c-.1485],{c:[1,1,1],k:6,z:0,e:.28}],
    // 入口の通路にも同じ協賛の壁がある。入って左の壁で、右端が一覧の1.86m手前。
    [[LOGO[0],0,W],[LOGO[1],0,W],[LOGO[1],2.78,W],[LOGO[0],2.78,W],{c:[1,1,1],k:6,z:1}],
    [[ROOMKEY.u,0,ROOMKEY.v[0]],[ROOMKEY.u,0,ROOMKEY.v[1]],[ROOMKEY.u,KEY[1],ROOMKEY.v[1]],[ROOMKEY.u,KEY[1],ROOMKEY.v[0]],{c:[1,1,1],k:6,z:1}],
    [[CARE.u-.105,CARE.y,CARE.v],[CARE.u+.105,CARE.y,CARE.v],[CARE.u+.105,CARE.y+.297,CARE.v],[CARE.u-.105,CARE.y+.297,CARE.v],{c:[1,1,1],k:6,z:1,e:.03}],
    [[s,.56,-.70],[s,.56,-.817],[s,.672,-.817],[s,.672,-.70],{c:[1,1,1],k:6,z:1,e:.05}]
  ]
  pages.forEach((p,i)=>{
    const b=builder();b.quad(...at[i])
    const uv=(p.geometry=b.geometry()).attributes.uv
    ;[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],k)=>uv.setXY(k,u,v))
  })
  return {pages,dispose(){for(const p of pages)p.map.dispose()}}
}
