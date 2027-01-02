// 日本館の東の三日月形の棟が、館を向く側（外周通路）に並ぶ扉。カームダウン、ベビーケア、バリアフリートイレ2つ、男女共用トイレ2つ。
// 扉の位置は、竣工の平面図（2F、縮尺付き）と TOTO（トートー）の納入事例のトイレ図面。高さ、札、樋、案内板、点検口は、
// 来場者の動画 XBm5CdfFjyo の360秒から測った（撮影位置を解いた誤差は扉の縁で約4画素）。
// u は壁に沿う長さ（館の中心から見て東を0とし、南が正）、z は壁の面から通路の方が正、y は通路の床から。
import {serviceKit,frame} from './service-kit.js'
import {pen} from './ext-common-l-print.js'
import {surfaces} from './ext-w-metal.js'
export const lane={C:[394.4,80.7],r:46.7,floor:2.085,top:5.305,soffit:2.71,from:-26,to:45.2,deep:.27,head:2.2,block:[2.3,3.2,.39,.69]}
export const at=(u,y,z=0)=>{const a=u/lane.r,r=lane.r-z;return [lane.C[0]+r*Math.cos(a),lane.floor+y,lane.C[1]+r*Math.sin(a)]}
export const doors=[
  {k:'静',l:-3.31,r:-2.24},{k:'乳',l:-.15,r:.94},{k:'広',l:3.71,r:4.76},{k:'共',l:6.0,r:7.11},{k:'共',l:7.73,r:8.88,flip:true},{k:'広',l:10.26,r:11.31,flip:true}
]
export const plates=[[1.0,'乳'],[4.92,'広'],[7.39,'共'],[8.01,'共2'],[11.6,'広']]
const white='#e9e9e7',wall=0x5c5c5e,door=0x26272c,black=0x111216
// 図記号。1つを 100×100 で描く。
const T=Math.PI*2
function icon(c,k,x,y,s){
  c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=c.strokeStyle=white;c.lineCap='round';c.lineJoin='round'
  const o=(a,b,r)=>{c.beginPath();c.arc(a,b,r,0,T);c.fill()},f=d=>c.fill(new Path2D(d)),l=(w,d)=>{c.lineWidth=w;c.stroke(new Path2D(d))},cut=g=>{c.save();c.globalCompositeOperation='destination-out';g();c.restore()}
  if(k==='男女'){o(27,11,9);f('M27 23Q41 27 45 60L37 62L36 66H33V97H28V66H26V97H21V66H18L17 62L9 60Q13 27 27 23Z');o(73,11,9);f('M60 23H86Q91 24 91 30V60H84V34H82V97H75V62H71V97H64V34H62V60H55V30Q55 24 60 23Z')}
  if(k==='車'){o(42,11,9);l(10,'M42 27V56H66L78 86L88 82');l(8,'M42 38H62');l(8,'M31 48A25 25 0 1 0 66 74')}
  if(k==='胴'){o(50,14,13);f('M50 32C75 32 82 44 82 66V96H18V66C18 44 25 32 50 32Z')}
  if(k==='台'){f('M8 8H40V18H8Z');f('M78 6H92V94H78Z');f('M10 58H78V72H10Z');o(24,42,10);f('M34 38H70V54H34Z');f('M18 72H72L64 94H26Z')}
  if(k==='着'){o(50,12,11);f('M50 26L92 56L84 64L64 54V72H36V54L16 64L8 56Z');f('M34 76H66V92H34Z')}
  if(k==='親子'){o(66,12,10);f('M58 25H76Q86 28 88 52L80 56V97H56V60L36 50L40 42L56 46Z');o(24,46,8);f('M14 57H34V80H31V97H17V80H14Z')}
  if(k==='授乳'){for(const x of [26,74]){o(x,12,12);f(`M${x} 27C${x+20} 27 ${x+24} 38 ${x+24} 52C${x+24} 62 ${x+16} 66 ${x+16} 68L${x+20} 97H${x-20}L${x-16} 68C${x-16} 66 ${x-24} 62 ${x-24} 52C${x-24} 38 ${x-20} 27 ${x} 27Z`)}
    cut(()=>{for(const [x,s]of [[26,1],[74,-1]]){c.lineWidth=5;c.beginPath();c.arc(x+3*s,50,7,0,T);c.fill();c.beginPath();c.ellipse(x-9*s,60,8,4,.4*s,0,T);c.fill()}})}
  if(k==='世話'){f('M6 24Q6 16 13 12V2H21V12Q28 16 28 24V58H6Z');cut(()=>{c.fillRect(15,24,4,28)});o(50,16,10);f('M46 28Q62 26 70 40L76 54L74 97H62L60 62L46 50Z');o(38,50,8);f('M26 60H54V72H26Z');f('M22 74H58V84H22Z')}
  c.restore()
}
// 壁から直角に出る札。左右どちらの面も同じ図。右端の明るい線は板の小口の側。
const cells={乳:[[0,2,'授乳'],[1,2,'世話']],広:[[1,0,'着'],[0,1,'胴'],[1,1,'台'],[0,2,'男女'],[1,2,'車']],共:[[1,0,'着'],[0,1,'親子'],[1,1,'台'],[0,2,'男女'],[1,2,'胴']],共2:[[0,1,'世話'],[1,1,'台'],[0,2,'男女'],[1,2,'親子']]}
const plate=k=>(c,w,h)=>{c.scale(w/200,h/310);for(const [i,j,n]of cells[k])icon(c,n,22+i*82,32+j*88,k==='乳'?68:62)}
// 扉の縦の並び。間の小さい説明の字は動画で読めないので、描かずに空けてある。
const column=k=>(c,w,h)=>{c.scale(w/100,h/1000);(k==='広'?['男女','車','胴','台','着']:['男女','胴','親子','台','着']).forEach((n,i)=>icon(c,n,22,20+i*205,56))}
const care=(c,w,h)=>{c.scale(w/160,h/290);const p=pen(c);icon(c,'世話',48,2,72);p.text('Baby care room',22,88,116,16,white,600);p.text('ベビーケアルーム',36,109,88,12,white,600);icon(c,'授乳',50,162,60);p.text('Nursing room',30,240,100,16,white,600);p.text('授乳室',62,261,36,12,white,600)}
// 案内板。題字、部屋の図記号、下の説明は動画で読めないので、枠と間取りの外形の線だけ。
const board=(c,w,h)=>{c.scale(w/650,h/510);c.fillStyle='#8b827c';c.fillRect(0,0,650,510);c.strokeStyle=white;c.lineWidth=5;c.stroke(new Path2D('M78 150Q330 60 580 150L560 330Q330 285 96 330ZM300 100V300M96 235L190 214V310M345 180Q470 180 575 205'));c.fillStyle=white;c.fillRect(556,28,64,86);c.fillStyle='#26272c';c.fillRect(566,38,44,66)}

// 元の壁と庇のうち、作り直す範囲の三角形だけを外す。
export function clearLane(meshes){
  let n=0;const {C,from,to,r}=lane
  for(const m of meshes){
    if(m.name!=='日本館とホールの壁と金属屋根'||!m.geometry.index)continue
    const p=m.geometry.attributes.position,I=m.geometry.index.array,R=i=>Math.hypot(p.getX(i)-C[0],p.getZ(i)-C[1]),U=i=>Math.atan2(p.getZ(i)-C[1],p.getX(i)-C[0])*r
    for(let i=0;i<I.length;i+=3){
      const q=[I[i],I[i+1],I[i+2]]
      if(q[0]===q[1]||!q.every(k=>U(k)>from-.12&&U(k)<to+.12))continue
      const face=q.every(k=>R(k)>46.5&&R(k)<46.85&&p.getY(k)<7.42),eave=q.every(k=>R(k)>45.4&&R(k)<46.85&&p.getY(k)>5.2&&p.getY(k)<5.6)
      if(face||eave){I[i+1]=I[i+2]=I[i];n++}
    }
    m.geometry.index.needsUpdate=true
  }
  return n
}
export function japanLane(meshes,light,mobile=false){
  clearLane(meshes)
  const own=[],b=serviceKit(own,light,'日本館 外周通路の扉',frame(0,0,1,0),{kind:5,size:1024,mobile}),{skin:s,cell,print}=b
  const {top,soffit,deep,head,from,to}=lane
  const quad=(l,r,y,h,z,hex)=>{const n=Math.max(1,Math.ceil((r-l)/.82));for(let i=0;i<n;i++){const p=l+(r-l)*i/n,q=l+(r-l)*(i+1)/n;s.quad(at(p,y,z),at(q,y,z),at(q,h,z),at(p,h,z),hex)}}
  const slab=(l,r,y,a,d,hex)=>{const n=Math.max(1,Math.ceil((r-l)/.82));for(let i=0;i<n;i++){const p=l+(r-l)*i/n,q=l+(r-l)*(i+1)/n;s.quad(at(p,y,d),at(q,y,d),at(q,y,a),at(p,y,a),hex)}}
  const side=(u,y,h,a,d,hex)=>s.quad(at(u,y,a),at(u,y,d),at(u,h,d),at(u,h,a),hex)
  const box=(l,r,y,h,a,d,hex)=>{quad(l,r,y,h,d,hex);side(l,y,h,a,d,hex);s.quad(at(r,y,d),at(r,y,a),at(r,h,a),at(r,h,d),hex);slab(l,r,h,a,d,hex);s.quad(at(l,y,a),at(r,y,a),at(r,y,d),at(l,y,d),hex)}
  // 左官の壁。扉の所だけ奥へ引く。
  let u=from;for(const d of doors){quad(u,d.l,-.03,top,0,wall);quad(d.l,d.r,head,top,0,wall);u=d.r}
  quad(u,to,-.03,top,0,wall)
  for(const d of doors){
    const {l,r}=d;side(l,-.03,head,-deep,0,black);s.quad(at(r,-.03,0),at(r,-.03,-deep),at(r,head,-deep),at(r,head,0),black);s.quad(at(l,head,-deep),at(r,head,-deep),at(r,head,0),at(l,head,0),black)
    slab(l,r,.004,-deep,.0,0x55565a)
    quad(l,r,-.03,head,-deep,door);const swing=d.k==='共',e=d.flip?l:r,g=d.flip?1:-1
    if(swing){const h=e+g*.13;for(const y of [.74,1.3])box(h-.012,h+.012,y,y+.024,-deep,-deep+.055,black);s.tube([at(h,.7,-deep+.06),at(h,1.36,-deep+.06)],.014,black,8);box(h-.028,h+.028,1.4,1.5,-deep,-deep+.006,0xd9dadb);box(h-.016,h+.016,1.43,1.48,-deep,-deep+.008,black);s.quad(at(e+g*.02,0,-deep+.002),at(e+g*.026,0,-deep+.002),at(e+g*.026,head,-deep+.002),at(e+g*.02,head,-deep+.002),black)}
    else{const h=(d.flip?r:l)+(d.flip?-1:1)*.045;box(h-.022,h+.022,.7,1.47,-deep,-deep+.012,black)}
  }
  // 縦樋。床から庇の裏まで。
  for(const p of [-.53,2.72,5.66,8.93]){s.tube([at(p,-.02,.062),at(p,soffit,.062)],.04,0x18191d,12);for(const y of [.55,1.95])box(p-.052,p+.052,y,y+.03,0,.105,0x18191d)}
  // 庇。壁に沿って曲がり、動画のとおり南の端で切れる。
  const ca=-5.13,cb=12.9,wide=1.2
  slab(ca,cb,soffit+.17,0,wide,0x787477);{const n=22;for(let i=0;i<n;i++){const p=ca+(cb-ca)*i/n,q=ca+(cb-ca)*(i+1)/n;s.quad(at(p,soffit,0),at(q,soffit,0),at(q,soffit,wide),at(p,soffit,wide),0x1b1b1c)}}
  quad(ca,cb,soffit,soffit+.17,wide,0x787477);side(ca,soffit,soffit+.17,0,wide,0x787477);side(cb,soffit,soffit+.17,0,wide,0x787477)
  // 庇の先の壁の、縦長の点検口2つ。目地だけ。
  for(const [l,r]of [[18.8,19.8],[20.5,21.5]]){for(const e of [l,r])quad(e-.008,e+.008,3.27,5.15,.003,black);for(const y of [3.27,5.14])quad(l,r,y,y+.014,.003,black)}
  // 壁の足元と、板の列の側の砕石。
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const stones=(l,r,a,d,n)=>{for(let i=0;i<n;i++){const p=l+(r-l)*rnd(),z=a+(d-a)*rnd(),w=.045+.07*rnd(),t=rnd()*3,h=.03+.06*rnd(),q=(x,y,f)=>at(p+x*Math.cos(t)-y*Math.sin(t),f,z+x*Math.sin(t)+y*Math.cos(t)),hex=[0x5d5f62,0x74767a,0x4a4c50,0x87898b][i%4]
    const v=[q(-w,-w*.6,0),q(w*.9,-w*.7,0),q(w,w*.6,0),q(-w*.8,w*.7,0)],o=[q(-w*.5,-w*.4,h),q(w*.6,-w*.3,h*.8),q(w*.5,w*.4,h),q(-w*.5,w*.3,h*.7)];for(let k=0;k<4;k++){const m=(k+1)%4;s.quad(v[m],v[k],o[k],o[m],hex)}s.quad(o[3],o[2],o[1],o[0],hex)}}
  stones(11.6,26,.04,.32,mobile?150:330);stones(1.4,16,2.42,2.82,mobile?170:380)
  // 案内板の前の点字ブロック。
  const [t0,t1,z0,z1]=lane.block
  slab(t0,t1,.012,z0,z1,0xb99a45);for(let i=0;i<15;i++)for(let j=0;j<5;j++){const p=t0+.03+i*.06,z=z0+.03+j*.06;slab(p-.012,p+.012,.017,z-.012,z+.012,0xa98a38)}
  // 札と印に灯りは無い。夜は暗く沈ませる。
  b.on(.95,.14)
  // 直角の札。
  for(const [p,k]of plates){
    const y=1.9,h=2.21;side(p,y,h,.0,.21,0x4b4c50);s.quad(at(p+.014,y,.21),at(p+.014,y,0),at(p+.014,h,0),at(p+.014,h,.21),0x4b4c50);quad(p,p+.014,y,h,.21,0xc9c9c7);slab(p,p+.014,h,0,.21,0x4b4c50);slab(p,p+.014,y,0,.21,0x4b4c50)
    const m=cell(200,310,plate(k),1.4);print(m,[at(p-.004,y,.0),at(p-.004,y,.21),at(p-.004,h,.21),at(p-.004,h,.0)]);print(m,[at(p+.018,y,.21),at(p+.018,y,0),at(p+.018,h,0),at(p+.018,h,.21)])
  }
  const flat=(m,l,r,y,h,z)=>print(m,[at(l,y,z),at(r,y,z),at(r,h,z),at(l,h,z)])
  flat(cell(320,580,care,1.6),.32,.55,1.205,1.5,-deep+.008)
  for(const d of doors)if(d.k==='広'||d.k==='共')flat(cell(80,800,column(d.k)),(d.l+d.r)/2-.04,(d.l+d.r)/2+.04,.57,1.6,-deep+.008)
  // 位置を知らせる印の台紙。中の色の並びは読めないので黒いまま。
  {const p=doors[1].r-.004;s.quad(at(p,1.41,-.065),at(p,1.41,-.165),at(p,1.51,-.165),at(p,1.51,-.065),0xe8e8e4);s.quad(at(p-.003,1.423,-.078),at(p-.003,1.423,-.152),at(p-.003,1.497,-.152),at(p-.003,1.497,-.078),black)}
  box(2.945,3.605,1.035,1.555,0,.02,0x807872);flat(cell(650,510,board,1.3),2.95,3.6,1.04,1.55,.026)
  b.done();meshes.push(...own)
  for(const m of own)m.userData.group=46
  return own
}
