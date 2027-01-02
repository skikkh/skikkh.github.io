// 東ゲート東棟3（E33、東ゲート診療所の棟）の通路側の東半分と外側の端、通路の自動販売機・仮囲い。
// 位置は公式VR East-001（開場前）の画素を、点群から作られた既存の壁（枠 plan(605,-69,39.15) の v=-7.52）へ落とした値。既存のトイレ入口の左右とも0.2m以内で一致。
// 診療所の扉は写真が見つからない。通路の点字ブロックの終点（u=3.3m）が、向かいのヤマト店側では扉の正面（終点4.8m、扉5.1m）にあたることから、同じ位置に札のない閉じた扉を推定で置く。
// 仮囲いより奥の壁と外側の端は、既存の西半分と同じ仕上げを延ばしただけで、窓などは確かめられない。
import {serviceKit,frame} from './service-kit.js'
import {rows} from './service-marks.js'
import {strip,slate,fence,vending,vend} from './visitor-kit.js'
import {eastAlley} from './visitor-walk.js'
const {place,end,reach,banks,front,bins,screen,door}=eastAlley
const wallHex=0x59565a,bandHex=0x656369,cap=0x46464a
export function eastAlleyFront(meshes,light,mobile){
  const name='東ゲート 東棟3通路側',F=frame(...place),E=frame(...end)
  // 開場前の写真を引き伸ばした仮の面（通路側の東半分と、外側の端）を外す。
  const at=(f,x,z)=>{const dx=x-f.O[0],dz=z-f.O[1];return [dx*f.R[0]+dz*f.R[1],dx*f.F[0]+dz*f.F[1]]}
  strip(meshes,[],(x,y,z)=>{if(y>4.45||y<-.1)return false;const [p,d]=at(F,x,z);if(y<.12&&Math.abs(d-.4)<.05&&p>-28.6&&p<27.6)return true;if(p<-.55&&p>-28.6&&Math.abs(d-.4)<.12)return true;const [q,e]=at(E,x,z);return Math.abs(q)<8.2&&Math.abs(e-.52)<.14})
  const w=serviceKit(meshes,light,name+' 外壁',F,{kind:5,mobile}),{skin:h}=w,[l,r]=reach
  // 壁、軒の下面、上の帯、笠木。軒の下端2.59m、帯は壁から0.41m前へ出る。
  const run=(a,c)=>{h.panel(a,c,0,2.62,0,wallHex);h.slab(a,c,2.59,0,.408,0x3f3d40);h.panel(a,c,2.59,4.18,.408,bandHex);h.box(a,c,4.175,4.215,.34,.415,cap)}
  run(l,r);w.aim(E);run(-7.5,7.5);for(const k of [-7.92,7.5]){h.panel(k,k+.42,2.59,4.18,.408,bandHex);h.slab(k,k+.42,2.59,-.4,.408,0x3f3d40);h.box(k,k+.42,4.175,4.215,.34,.415,cap)}
  w.done();slate(meshes,name+' 外壁')
  const b=serviceKit(meshes,light,name,F,{kind:5,size:900,mobile}),{skin:s,room,on,print,P}=b,V=vending(b)
  // 自動販売機。広場側に4台、トイレ入口の奥に3台。
  for(const [u,n,c]of banks)for(let i=0;i<c;i++)vend(b,V,u+n*i+.006,u+n*(i+1)-.006,.12,front,i,i===c-1?1:i?0:-1)
  // 水色の回収箱と、黒い低い箱。
  const [[a,c,d,f],[g,k,m,n]]=bins;s.box(a,c,.04,1.2,d,f,0x7fbcc8);s.box(a+.03,c-.03,0,.04,d+.03,f-.03,0x2b2c30);s.box(a+.08,c-.08,.98,1.1,f,f+.006,0x24262b);s.box(g,k,.05,1.08,m,n,0x26272b,{back:true});s.box(g+.05,k-.05,0,.05,m+.03,n-.03,0x17181a);s.box(g-.02,k+.02,1.08,1.11,m,n+.02,0x35373b)
  // 壁の白い紙（文字は読み取れない）、縦樋、監視カメラ、軒下の細長い灯。
  on(.9,.5);print(b.cell(200,140,(x,W,H)=>{x.fillStyle='#e9e9ea';x.fillRect(0,0,W,H);rows(x,22,24,120,1,1,{t:9,color:'#55585e'});rows(x,22,48,156,5,15,{t:4,color:'#8b8e94'})},.8),[23.46,23.97,1.04,1.4,.01],{outside:false})
  for(const u of [17.04,5.07,-9.2,-20.6]){const low=u>17?1.91:.08;s.tube(u>17?[[u,2.58,.09],[u,1.91,.09],[16.55,1.91,.09]]:[[u,2.58,.09],[u,low,.09]],.042,0x3c3b40,10);for(const y of [.5,1.5,2.4])if(y>low)s.box(u-.055,u+.055,y,y+.025,0,.135,0x2f2e33)}
  for(const [u,y]of [[13.93,2.24],[1.8,2.27]]){s.tube([[u,y+.24,.0],[u,y+.24,.12],[u,y+.19,.14]],.02,0x1b1b1f,6);s.tube([[u+.07,y+.2,.14],[u-.22,y+.15,.27]],.045,0x1a1a1e,10)}
  for(const [p,q]of [[23.72,25.58],[5.95,11.9],[-.6,1.2]]){s.box(p-.02,q+.02,2.555,2.59,.17,.25,0x35353a);on(.95,1.7,2);room.box(p,q,2.535,2.556,.18,.24,0xf6f1e6,{top:false})}
  // 札のない灰色の扉（推定）。
  const [dl,dr]=door;s.box(dl,dl+.05,0,2.12,0,.035,0x4a4a50,{});s.box(dr-.05,dr,0,2.12,0,.035,0x4a4a50);s.box(dl,dr,2.07,2.12,0,.035,0x4a4a50);s.panel(dl+.05,dr-.05,.01,2.07,.012,0x75787e);s.box(dl+.05,dr-.05,.0,.015,0,.07,0x8c8f92);s.tube([[dr-.14,1.0,.012],[dr-.14,1.0,.065],[dr-.27,1.0,.065]],.011,0xb9bbbd,6);s.box(dr-.165,dr-.115,.94,1.06,.012,.018,0x9b9ea2)
  // 通路を閉じる黒い仮囲い（高さ1.85m）。突き当たりの左に扉と白い札。
  const tall=1.85,black=0x1b1d25
  for(let i=1;i<screen.length;i++){const [p,z]=screen[i-1],[u,y]=screen[i],along=Math.abs(u-p)>.1,L=along?Math.abs(u-p):Math.abs(y-z),n=Math.max(1,Math.round(L/1.82)),lo=along?Math.min(p,u):Math.min(z,y)
    if(along)s.box(Math.min(p,u),Math.max(p,u),.03,tall,z-.015,z+.015,black,{back:true});else s.box(p-.015,p+.015,.03,tall,lo,lo+L,black,{back:true})
    for(let j=0;j<=n;j++){const t=lo+L*j/n;along?s.box(t-.024,t+.024,0,tall+.02,z-.05,z-.015,0x2c2e36,{back:true}):s.box(p-.05,p+.0165,0,tall+.02,t-.012,t+.012,0x2c2e36,{back:true})}}
  {const u=screen[3][0]+.02;s.quad(P(u,.09,7.08),P(u,.09,6.01),P(u,1.62,6.01),P(u,1.62,7.08),0x101116);for(const z of [5.99,7.08])s.box(u-.01,u+.03,.03,1.72,z,z+.03,0x3a3c44);s.box(u-.01,u+.03,.05,.09,6.0,7.1,0xb8babd);on(.92,.4);print(b.cell(150,104,(x,W,H)=>{x.fillStyle='#e6e7ea';x.fillRect(0,0,W,H);rows(x,18,20,112,2,16,{t:9,color:'#42444b'});rows(x,18,64,112,2,14,{t:4,color:'#7c7f86'})},.8),[P(u+.006,.96,6.79),P(u+.006,.96,6.33),P(u+.006,1.28,6.33),P(u+.006,1.28,6.79)],{outside:false})}
  // 突き当たりの手前の銀の柵、立て札、床の白い小さな札。
  fence(b,[-16.9,7.35],[-16.9,9.35],1.0)
  {const [u,z]=[-8.93,7.67];s.lathe(u,z,[[.2,0],[.2,.03],[.03,.05],[.02,.12],[.02,.86]],0x2a2b30,14);s.turned(u,z,.02,.3,.86,1.24,0,0xdfe0e2)}
  {const [u,z]=[4.89,3.52];s.quad(P(u+.12,0,z+.15),P(u+.12,0,z-.15),P(u,.5,z-.12),P(u,.5,z+.12),0xe4e5e8);s.quad(P(u-.12,0,z-.15),P(u-.12,0,z+.15),P(u,.5,z+.12),P(u,.5,z-.12),0xe4e5e8)}
  b.done()
}
