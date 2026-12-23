// EXPOサンセットビアテラスの門と、海側で夜に光るミャクミャクの像。2025年7月19日から閉幕までの設えで、団体休憩所 西Bの前にある。
// 門の字と街並みは会期中の写真を見て線と多角形で描き起こした。写真は使わない。
import {serviceKit,frame} from './service-kit.js'
import {roofs,arch,figure} from './west-rest-plan.js'
const {PI,cos,sin}=Math
// 字の筆跡。[太さ, 点列…]。正面写真の画素で、面の左上は(95,0)、幅595×高さ1690。
const script=[
  [8,[303,131,280,128,250,160,238,190,252,206,284,206,300,222,288,256,256,298,236,300,232,284,252,258,290,232,314,204],[314,204,310,230,322,238,342,206],[342,206,342,236,352,240],[352,240,358,206],[356,220,378,200,388,208,384,238,398,240,428,204],[428,204,446,186,438,204,452,232,436,264,418,266,430,248,470,226],[470,226,502,204,500,184,480,196,476,230,496,236,524,212],[524,212,560,150,586,90],[586,90,560,180,552,246,562,270],[500,152,560,136,614,130]],
  [25,[300,372,282,440,258,518],[238,392,290,358,346,362,356,392,320,424,298,432],[298,432,346,436,356,468,322,500,244,514],[376,462,424,424,412,392,384,412,374,456,392,488,424,478,454,446],[456,452,506,408,498,378,466,398,454,446,474,482,508,470,538,430],[546,378,548,418,538,464],[544,430,566,384,584,376,590,394,614,380]],
  [8,[230,614,276,588,350,580],[290,586,264,650,260,724],[290,672,318,652,312,634,294,654,294,686,318,682,340,646],[340,646,346,652,338,688],[342,668,364,640,380,646],[380,646,388,652,380,688],[384,668,406,638,424,646],[456,642,434,642,420,668,434,682,454,656],[456,650,456,678,476,668,506,640],[506,640,484,644,472,668,486,682,516,664,530,652],[530,656,562,640,572,622,554,618,532,646,536,672,562,664,604,630]]
]
const skyline=[10,1345,10,1262,30,1262,30,1236,52,1236,52,1258,72,1258,72,1234,100,1234,100,1250,116,1250,116,1160,158,1160,158,1212,182,1212,182,1206,198,1206,198,1262,228,1262,240,1246,256,1240,272,1262,280,1262,282,1140,293,1130,297,1070,301,1130,310,1140,312,1240,330,1240,330,1210,342,1210,346,1180,354,1180,358,1206,372,1206,372,1256,384,1256,384,1230,410,1230,410,1262,436,1262,436,1232,460,1232,460,1290,488,1276,504,1290,516,1290,518,1250,528,1240,534,1202,540,1240,550,1250,552,1290,570,1276,604,1282,604,1345]
function smooth(c,p){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2)
  c.lineTo(p[p.length-2],p[p.length-1]);c.stroke()
}
const poly=(c,p,f,flip)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],flip?flip-p[i+1]:p[i+1]);c.closePath();c.fill()}
function pierFace(words){
  return (c,w,h)=>{
    c.save();c.scale(w/655,h/1740)
    const g=c.createLinearGradient(0,0,0,1250);for(const [t,f]of [[0,'#d3bfd0'],[.16,'#e0a9bf'],[.36,'#e6a694'],[.62,'#ea9c60'],[.8,'#e8834b'],[1,'#e2602f']])g.addColorStop(t,f)
    c.fillStyle=g;c.fillRect(0,0,655,1740)
    poly(c,[0,1235,60,1212,130,1216,190,1186,255,1160,330,1174,400,1168,470,1192,560,1200,620,1232,655,1262,655,1350,0,1350],'#a9bcc4')
    c.fillStyle='#1d6cc6';c.fillRect(0,1335,655,405)
    if(words){
      poly(c,skyline.map((v,i)=>i%2?1345+(1345-v)*.62:v),'#4c93dc');poly(c,skyline,'#eceff4')
      c.lineCap=c.lineJoin='round'
      for(const [n,...lines]of script)for(const [x,y,f]of [[4,5,'rgba(70,40,50,.42)'],[0,0,'#f6f4f6']]){c.save();c.translate(x-104,y);c.scale(1.1,1.03);c.lineWidth=n;c.strokeStyle=f;for(const p of lines)smooth(c,p);c.restore()}
    }
    const q=c.createLinearGradient(0,1430,0,1740);q.addColorStop(0,'#5aa3d8');q.addColorStop(.35,'#2f86dc');q.addColorStop(1,'#1767cc')
    c.fillStyle=q;c.beginPath();c.moveTo(0,1420);c.quadraticCurveTo(90,1420,190,1480);c.quadraticCurveTo(330,1545,470,1530);c.quadraticCurveTo(590,1515,655,1470);c.lineTo(655,1740);c.lineTo(0,1740);c.closePath();c.fill()
    c.restore()
  }
}
function gate(b,s){
  const {left,right,foot,pier,h:[base,low,top]}=arch,[v0,v1]=pier,L=left[0],R=right[1]
  for(const [l,r]of [left,right]){
    b.on(1.02,.68);b.room.box(l,r,0,base,...foot,0x1f76dc,{back:true,bottom:false});b.on(1,1)
    s.box(l+.012,r-.012,base,low,v0+.012,v1-.012,0xd9a08a,{back:true})
    // 包んだ布の折り目。
    for(const z of [foot[0]+.5,foot[1]-.55])s.box(l-.004,r+.004,base-.002,base+.004,z,z+.02,0x3f82da,{back:true})
  }
  s.box(L+.012,R-.012,low+.012,top-.01,v0+.012,v1-.012,0xb4ccd4,{back:true})
  // 桁の下に見える銀色の骨組み。
  s.box(left[1],right[0],low-.002,low+.01,v0+.03,v1-.03,0x85888c)
  for(const z of [v0+.06,v1-.06])s.tube([[left[1],low-.03,z],[right[0],low-.03,z]],.022,0xb9bcc0,6)
  for(let i=0;i<14;i++){const u=left[1]+(right[0]-left[1])*i/14,w=(right[0]-left[1])/14;s.tube([[u,low-.03,i%2?v0+.06:v1-.06],[u+w,low-.03,i%2?v1-.06:v0+.06]],.013,0xb9bcc0,4)}
  const words=b.cell(328,870,pierFace(true)),plain=b.cell(164,435,pierFace(false))
  const beam=b.cell(700,100,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);for(const [t,f]of [[0,'#6cc6d3'],[.4,'#90cdd8'],[.75,'#b9cad5'],[1,'#d0c2d0']])g.addColorStop(t,f);c.fillStyle=g;c.fillRect(0,0,w,h)})
  b.on(.97,.8)
  for(const [l,r]of [left,right]){
    b.print(words,[l,r,base,low,v1]);b.print(words,[b.P(r,base,v0),b.P(l,base,v0),b.P(l,low,v0),b.P(r,low,v0)])
    b.print(plain,[b.P(r,base,v1),b.P(r,base,v0),b.P(r,low,v0),b.P(r,low,v1)]);b.print(plain,[b.P(l,base,v0),b.P(l,base,v1),b.P(l,low,v1),b.P(l,low,v0)])
  }
  b.on(.97,1.06)
  b.print(beam,[L,R,low,top,v1]);b.print(beam,[b.P(R,low,v0),b.P(L,low,v0),b.P(L,top,v0),b.P(R,top,v0)])
  b.print(beam,[b.P(R,low,v1),b.P(R,low,v0),b.P(R,top,v0),b.P(R,top,v1)]);b.print(beam,[b.P(L,low,v0),b.P(L,low,v1),b.P(L,top,v1),b.P(L,top,v0)])
  s.slab(L,R,top-.008,v0,v1,0x6cc6d3)
  // 天端から前へ伸びる三つの照明。
  for(const u of [L+.75,(L+R)/2,R-.75]){
    s.tube([[u,top-.02,v1-.1],[u,top+.2,v1+.06],[u,top+.24,v1+.42]],.014,0x34363a,5);s.box(u-.15,u+.15,top+.2,top+.27,v1+.36,v1+.58,0xd9dadd,{back:true})
    b.on(.8,2.5,2);b.room.box(u-.13,u+.13,top+.185,top+.2,v1+.38,v1+.56,0xf5f8ff,{back:true})
  }
}
function mascot(b,s){
  const [U,V]=figure.at,q=b.room,red=0xe02d1f,blue=0x1f2fc9,k=.00456
  // 正面写真の画素から。[中心x, 中心y, 半径x, 半径y, 前後, 目の向きx, 目の向きy]
  const at=(x,y)=>[U+(x-475)*k,(547-y)*k]
  const balls=[[489,188,38,38,.03,-16,-8],[431,202,31,34,.04,-8,3],[524,217,29,29,-.03],[407,240,26,26,0],[382,271,21,21,.02],[548,258,31,31,-.02],[367,318,20,30,.03,-5,-12],[411,327,38,38,.1,-16,13],[470,322,29,30,.1],[520,331,24,42,.08],[572,312,34,37,.03,-8,-10],[470,216,32,26,0],[545,300,22,30,.0]]
  b.on(.8,1.25)
  for(const [x,y,rx,ry,d]of balls){const [u,h]=at(x,y);q.ball(u,h,V+d,rx*k,ry*k,Math.max(rx,24)*k*.95,red,14,10)}
  {const [u,h]=at(462,263);q.ball(u,h,V-.01,64*k,44*k,.13,blue,16,10)}
  // 胴、二本の足、上げた手。
  q.lathe(U,V-.02,[[.2,.14],[.235,.3],[.245,.62],[.2,.92],[.12,1.02]],blue,18)
  for(const e of [-1,1])q.lathe(U+e*.12,V-.02,[[0,.004],[.125,.01],[.13,.08],[.115,.3]],blue,12)
  q.tube([[U-.2,.8,V],[U-.36,.74,V+.02],[U-.47,.87,V+.02],[U-.51,.95,V+.02]],[.085,.075,.065,.04],blue,8);q.tube([[U+.2,.66,V],[U+.34,.7,V],[U+.45,.84,V+.01],[U+.5,.95,V+.01]],[.085,.08,.07,.04],blue,8)
  // 目と口。球の前へ貼った薄い板。
  for(const [x,y,rx,ry,d,ex,ey]of balls)if(ex!=null){
    const [u,h]=at(x+ex*.75,y+ey*.75),r=rx*k,z=V+d+Math.sqrt(Math.max(0,1-(ex*ex+ey*ey)*.5625/(rx*rx)))*Math.max(rx,24)*k*.95
    b.on(.92,1.5);q.disc(u,h,r*.46,z-.012,.022,0xf2cfd0,18,r*.52);b.on(.8,1.1);const [pu,ph]=at(x+ex*.75-1,y+ey*.75+2);q.disc(pu,ph,r*.22,z+.008,.01,0x1b2a9c,14)
  }
  {const [u,h]=at(455,266),n=12,p=[];for(let i=0;i<=n;i++){const a=PI+PI*i/n;p.push(u+24*k*cos(a),h+.07+42*k*sin(a))}b.on(.92,1.5);q.plate([p],V+.12,.012,0xe6dcef)}
  // 重しの白い袋と、白い台座の柱・鎖の囲い。
  b.on(.45,.82)
  for(const [u,v,r]of [[-.38,.12,.19],[-.2,.27,.2],[.24,.24,.19],[.42,.1,.2],[.3,-.2,.18]])s.ball(U+u,r*.62,V+v,r*1.15,r*.68,r*.95,0xe9e9ea,10,7)
  const [a,c,d,e]=figure.pen,ring=[[a+.1,e-.1],[c-.1,e-.1],[c-.1,d+.1],[a+.1,d+.1]]
  ring.forEach(([u,v],i)=>{
    s.lathe(u,v,[[.17,0],[.17,.014],[.03,.024],[.017,.03],[.017,.98],[0,.985]],0xe9e9ea,10)
    const [x,z]=ring[(i+1)%4];for(const y of [.94])s.tube(Array.from({length:9},(_,j)=>{const t=j/8;return [u+(x-u)*t,y-1.1*t*(1-t),v+(z-v)*t]}),.012,0xe9e9ea,4)
  })
}
export function westRestTerrace(meshes,light,mobile){
  const title='団体休憩所 西B ビアテラス'
  if(meshes.some(m=>m.name.startsWith(title)))return
  const b=serviceKit(meshes,light,title,frame(...roofs.B.at),{kind:9,size:1024,mobile})
  gate(b,b.skin);mascot(b,b.skin);b.done()
}
