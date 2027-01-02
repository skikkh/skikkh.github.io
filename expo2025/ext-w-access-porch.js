// 西ゲートのアクセシビリティセンター（W54）の入口。広場の壁の左端がへこみ、扉は右の側面に付く。
// 来場者の動画 A-3n4PwoqPw の50〜61秒と217〜221秒、SazT90CFWFY の52秒（遠くから正面）で測った。
// 座標は visitor-access-west.js と同じ。u は壁に向かって右、z は広場の方が正で、軒の帯の面が0。
import {serviceKit,frame} from './service-kit.js'
import {guide,rails} from './visitor-kit.js'
import {pen} from './ext-common-l-print.js'
import {person,vertical} from './ext-w-access-entry.js'
import {porch} from './visitor-walk.js'
const metal=0xb9a89c,white='#e4e6e6'
export const signs={plate:[4.17,4.55,1.13,1.51],guide:[4.64,5.41,1.03,1.52]}
// 札。角の丸い枠の中に、両手を上げた人。
export function plate(c,w,h){
  c.scale(w/400,h/400);const p=pen(c);p.box(0,0,400,400,'#4b4f55')
  c.strokeStyle=white;c.lineWidth=5;c.beginPath();c.roundRect(97,49,206,212,16);c.stroke()
  c.strokeStyle=white;c.lineCap='round';c.lineJoin='round';c.lineWidth=17;p.oval(202,100,17,17,white)
  c.stroke(new Path2D('M153 98L191 133L184 172L166 222M251 98L213 133L220 172L238 222'));p.shape(white,'M182 124Q202 136 222 124L229 184Q202 176 175 184Z')
  p.text('アクセシビリティセンター',26,287,352,34,white,600);p.text('Accessibility Center',54,334,296,33,white,600)
}
// 施設案内。間取りの線、印、日本語は動画の49.6〜50.2秒で読める。英字の小さい行はつぶれていて描かない。
export function guideBoard(c,w,h){
  c.scale(w/800,h/510);const p=pen(c),{box,text}=p;box(0,0,800,510,'#3f3f3d')
  text('施設案内',46,36,152,38,white,600);text('Facilities Guide',46,80,166,21,white,600)
  const X=x=>352+(x-57)*.847,Y=y=>474-(650-y)*.847,path=d=>{c.strokeStyle=white;c.lineWidth=5;c.lineCap='butt';c.lineJoin='miter';c.beginPath();d.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  path([[X(57),Y(655)],[X(57),46],[X(227),46],[X(227),Y(652)],[X(92),Y(652)],[X(92),Y(640)]])
  path([[X(57),Y(522)],[X(141),Y(522)],[X(141),Y(598)]]);path([[X(141),Y(557)],[X(227),Y(557)]]);path([[X(57),Y(613)],[X(92),Y(613)],[X(92),Y(621)]])
  text('アクセシビリティセンター',X(62),Y(560),X(137)-X(62),8,white,600);text('Accessibility Center',X(63),Y(572),X(134)-X(63),6,white,500)
  p.shape(white,`M${X(72)} ${Y(620)}L${X(86)} ${Y(628)}L${X(72)} ${Y(636)}Z`);p.shape('#c8464c',`M${X(98)} ${Y(657)}L${X(104)} ${Y(669)}L${X(92)} ${Y(669)}Z`)
  const icon=(k,x,y,s)=>{p.round(x,y,s,s,1.5,'#e9ecee');c.save();c.translate(x,y);c.scale(s/24,s/24)
    if(k<2){const t=k?'#b0455c':'#3f6f9d';p.oval(12,5.2,2.2,2.2,t);k?p.shape(t,'M9.6 8.4H14.4L17 16H14.4V21H12.6V16H11.4V21H9.6V16H7Z'):p.shape(t,'M8.3 8.4H15.7V15H14.4V21H12.6V15.6H11.4V21H9.6V15H8.3Z')}
    else{c.strokeStyle='#4a5157';c.lineWidth=1.7;c.lineCap='round'
      if(k===2){p.oval(10,4.6,1.9,1.9,'#4a5157');c.stroke(new Path2D('M10 7.6V13H15L17.4 18.6M10 10.2H14.4'));c.beginPath();c.arc(10.6,15.6,4.6,-.1,4.1);c.stroke()}
      else c.stroke(new Path2D('M6 6V18H18M9 9L13 13.5H17'))}
    c.restore()}
  for(let i=0;i<3;i++)icon(i,X(150)+i*19,Y(593),17.5)
  icon(3,X(114),Y(619),23)
  ;['いま、ここにいます','出入口','男性用トイレ','女性用トイレ','バリアフリートイレ','カームダウン／クールダウンルーム'].forEach((t,i)=>{
    const y=48+i*24.2;if(i<2)p.shape(i?white:'#c8464c',`M643 ${y+3}L651 ${y+17}L635 ${y+17}Z`);else icon(i-2,631,y,21.5)
    text(t,659,y+2,[71,28,47,47,69,130][i],9,white,600)
  })
}
export function accessPorch(meshes,light,mobile,place){
  const {l,r,h,back,door:[d0,d1,d2]}=porch,E=porch.E
  // 正面の札と床。
  const b=serviceKit(meshes,light,'西ゲートアクセシビリティセンター 入口',frame(...place),{kind:5,size:2048,mobile}),{skin:s,room:q,print,on}=b
  s.slab(l,r,h-.005,back,E,0xdedbd6);for(const u of [l+(r-l)/3,l+(r-l)*2/3])s.slab(u-.006,u+.006,h-.007,back,E,0x7d7a77);s.slab(l,r,h-.007,(back+E)/2-.006,(back+E)/2+.006,0x7d7a77)
  s.slab(l,r,.006,back,.0,0x787b7f);s.slab(porch.wl,l,.006,E,0,0x6f6b69);s.slab(r,porch.wr,.006,E,0,0x6f6b69);s.slab(l,r,.012,back,back+.14,0x85888b);s.box(l,r,0,.09,back,back+.025,0x1c1d20);s.box(l,l+.025,0,.09,back,E,0x1c1d20)
  s.box(r-.022,r,0,.1,d2+.04,E,0x1c1d20);s.box(r,porch.wr,0,.1,E,E+.022,0x1c1d20)
  s.box(l-.02,r+.02,h-.05,h+.01,E-.02,E+.012,0x2b2c2f)
  // へこみの天井の黒いカメラ、点検口、丸い灯。
  s.tube([[1.4,h,-3.2],[1.4,h-.1,-3.2]],.03,0x1f2023,8);s.tube([[1.36,h-.13,-3.24],[1.5,h-.17,-3.06]],.045,0x1f2023,10)
  for(const [p,t]of [[2.72,2.74],[3.2,3.22]])s.slab(p,t,h-.008,-3.6,-3.18,0x4b4a49);for(const k of [-3.6,-3.2])s.slab(2.72,3.22,h-.008,k,k+.02,0x4b4a49)
  on(1.5,1.9,2);for(const [u,z]of [[2.0,-2.55],[3.25,-1.95]])q.slab(u-.05,u+.05,h-.011,z-.05,z+.05,0xfff1dc)
  // 点字ブロック。広場の本線からへこみの奥で右へ折れ、扉の前まで。もう1本は札の前まで。
  guide(b,[[2.01,1.45845],[2.01,-2.76],[3.56,-2.76]],{y:.014})
  const pad=(u,z)=>{s.slab(u-.15,u+.15,.0195,z-.15,z+.15,0xe0a81c);for(let i=0;i<5;i++)for(let j=0;j<5;j++)s.slab(u-.131+.06*i,u-.109+.06*i,.0245,z-.131+.06*j,z-.109+.06*j,0xd09a18)}
  pad(3.56,-2.61);pad(3.56,-2.91)
  guide(b,[[4.74,1.45845],[4.74,.13]],{y:.014});for(const u of [4.59,4.89])pad(u,.13)
  const sheet=(k,a,z,draw,t)=>{const cell=k.cell((a[1]-a[0])*t,(a[3]-a[2])*t,draw);k.print(cell,[...a,z])}
  on(.95,.42);sheet(b,signs.plate,E+.022,plate,1500);sheet(b,signs.guide,E+.022,guideBoard,1750)
  for(const a of [signs.plate,signs.guide])s.box(a[0],a[1],a[2],a[3],E,E+.018,0x35373a)
  b.done()
  // 扉。右の側面を正面とする枠で作る。t は角からの奥行きの負の値。
  const [x,z,dx,dz]=place,n=Math.hypot(dx,dz),R=[dx/n,dz/n],F=[-R[1],R[0]]
  const k=serviceKit(meshes,light,'西ゲートアクセシビリティセンター 扉',frame(x+r*R[0],z+r*R[1],F[0],F[1]),{kind:5,size:1024,mobile}),m=k.skin,look={mirror:.5,film:.2,tint:0x3a4041}
  const top=h-.01,y0=1.95,y1=2.09
  for(const c of [d0,d1,d2])m.box(c-.04,c+.04,0,top,-.06,.045,metal)
  m.box(d0,d2,top-.05,top,-.05,.04,metal);m.box(d0,d2,y0,y1,-.07,.05,metal);m.box(d0,d2,0,.015,-.06,.06,0x77726c)
  k.glass(d0+.04,d1-.04,y1,top-.05,-.005,look);k.glass(d1+.04,d2-.04,y1,top-.05,-.005,look)
  m.box(d1+.04,d2-.04,.015,.07,-.04,.03,metal);k.glass(d1+.04,d2-.04,.07,y0,-.005,look)
  // 開いた引き戸は、動かない硝子の奥に重なる。
  const v=-.1;for(const c of [d1+.0,d2-.1])m.box(c,c+.06,.03,y0,v-.02,v+.02,metal);m.box(d1,d2-.04,.03,.27,v-.02,v+.02,metal);m.box(d1,d2-.04,y0-.07,y0,v-.02,v+.02,metal);k.glass(d1+.06,d2-.1,.27,y0-.07,v,look)
  m.box((d0+d1)/2-.13,(d0+d1)/2+.13,y1-.02,y1+.03,.05,.1,0x2a2a2d);m.box(d0+.42,d0+.56,2.14,2.26,-.0,.004,0xe6e6e2)
  k.on(1.0,.75)
  const pale='#d9e4e2',at=(a,draw,t)=>sheet(k,a,.012,draw,t)
  at([-1.379+E,-1.072+E,1.536,1.85],(c,W)=>person(pen(c),0,0,W/110),1400)
  at([-1.256+E,-1.146+E,.36,1.49],(c,W,H)=>vertical(pen(c),'アクセシビリティセンター',0,W,0,H,pale),1500)
  at([-1.333+E,-1.266+E,.91,1.49],(c,W,H)=>{c.translate(W,0);c.rotate(Math.PI/2);pen(c).text('Accessibility Center',0,W*.1,H,W*.8,pale,500)},1500)
  k.done()
}
