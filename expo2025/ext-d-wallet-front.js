// デジタルウォレットパーク（C06）の正面と西側で抜けていた物。
// 西の柱の外の太陽電池フィルムの大枠、正面の西の角のフィルムの像、館名の幕を掛けた白い柵、床の溝蓋と黒い帯。
// 会期中の来場者6人の写真（6月6日、7月上旬、7月19日、8月3日、10月12日ほか）に写る。
// 位置はテントの柱と妻を手がかりに写真4枚の立ち位置を解いて測った。u=東、v=奥（南）。
import * as T from './lib/three.module.min.js'
import {site} from './hall-c06-kit.js'
import {lineArt,lineSize} from './hall-c06-line.js'
export const fence={west:[-6.35,-3.5,-6.35,13.5],front:[-3.44,-5.95,-.48,-5.95]},film={u:-5.30,v0:.2,v1:10.7},tree={u:-4.92,v:-4.72,r:1.78,half:1.24}
const westLogos=[2.08,9.2]
const white=[.93,.93,.925],grey=[.60,.61,.63],tube=[.98,.985,1.0],black=[.05,.05,.055]
// 波折りの幕の縦の色。赤紫、青緑、黄緑、橙茶が約26cmずつ並ぶ。
const wine=[.481,.242,.279],teal=[.245,.438,.493],leaf=[.556,.602,.373],rust=[.565,.399,.298],deep=[.164,.265,.347],moss=[.29,.391,.271]
const blinds=[[wine,leaf,teal,wine,leaf,rust,leaf,teal,leaf],[teal,wine,leaf,teal,leaf,wine,teal,leaf,teal],[wine,leaf,rust,leaf,teal,wine,leaf,moss,wine],[teal,leaf,wine,teal,leaf,rust,wine,teal,leaf],
 [teal,wine,leaf,rust,leaf,teal,wine,leaf,teal],[moss,leaf,wine,moss,teal,deep,moss,leaf,moss],[teal,wine,leaf,teal,rust,leaf,teal,wine,teal],[moss,teal,moss,wine,leaf,moss,teal,deep,leaf]]
export function walletFront(kit){
 const {solid:g,sign,block,M,Z,mobile}=kit,F=site.F
 floor();wall();fences();monument();boards()
 for(const [way,at,width] of [['v-',[.03,3.79,-.137],5.24],...westLogos.map(v=>['u-',[-6.371,.445,v],3.9])])art(way,at,width)
 // 幕の線画。掲示の画像では、離れると細い線が抜けて点だけになっていた。
 // 同じ輪郭（hall-c06-line.js）、同じ位置、同じ色のまま面で塗る。形は変えない。
 function art(way,[cu,cy,cv],width){
  const h=width*176/1090,px=width/1090,k=134/1000
  const at=(x,y)=>{const a=((938+x*k)/1090-.5)*width,b=cy+h/2-(22+y*k)*px;return way==='v-'?[cu-a,b,cv-.0045]:[cu-.0045,b,cv+a]}
  const stops=[[216,57,75],[169,58,91],[122,60,116],[43,125,180],[31,151,196]].map(c=>c.map(v=>v/255)),tone=x=>{const t=Math.max(0,Math.min(3.999,x/lineSize[0]*4)),i=Math.floor(t);return stops[i].map((v,j)=>v+(stops[i+1][j]-v)*(t-i))}
  const loops=lineArt.map(a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(new T.Vector2(a[i],a[i+1]));return r})
  const within=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
  const depth=loops.map((l,i)=>loops.reduce((n,o,j)=>n+(j!==i&&within(l[0],o)?1:0),0))
  g.use(F,Z.open,M.paint)
  loops.forEach((l,i)=>{if(depth[i]%2)return
   const holes=loops.filter((o,j)=>depth[j]===depth[i]+1&&within(o[0],l)),all=[l,...holes].flat()
   for(const t of T.ShapeUtils.triangulateShape(l.slice(),holes.map(o=>o.slice()))){const q=t.map(e=>all[e]);g.face(q.map(e=>at(e.x,e.y)),tone((q[0].x+q[1].x+q[2].x)/3),way==='v-'?[0,0,-1]:[-1,0,0])}})
 }
 function floor(){
  // 人工芝の前の縁。明るいコンクリートの帯に溝蓋、その外に黒い舗装の帯。
  const a=-5.24,b=-4.80
  g.use(F,Z.open,M.paint).box(-6.2,5.0,0,.010,a,b,[.585,.58,.555],'y-').box(-6.2,5.0,0,.007,-5.70,a,[.085,.085,.09],'y-')
  for(const [l,r] of [[-1.78,-.69],[.42,1.55],[2.62,3.75]]){
   g.use(F,Z.open,M.paint).box(l,r,.010,.0115,a+.05,b-.05,mobile?[.27,.275,.27]:[.20,.205,.20],'y-')
   const bars=mobile?6:11
   for(let i=0;i<=bars;i++){const v=a+.05+(b-a-.1)*i/bars;g.box(l,r,.0115,.017,v-.006,v+.006,[.74,.75,.74],'y-')}
   for(let u=l;u<r+.01;u+=(r-l)/(mobile?6:12))g.box(u-.005,u+.005,.0115,.0165,a+.05,b-.05,[.70,.71,.70],'y-')
  }
  // 誘導用ブロックは黒い帯で左右に開く。
  g.use(F,Z.open,M.guide).box(1.8,2.1,.010,.020,a-.02,b,[.90,.68,.42],'y-').box(1.2,2.7,.007,.017,-5.56,a-.02,[.90,.68,.42],'y-')
 }
 function wall(){
  const u0=film.u-.05,u1=film.u+.05,n=4,w=(film.v1-film.v0)/n,rows=[[.33,1.30],[1.50,2.50]]
  g.use(F,Z.open,M.paint)
  // 横の框は通し、縦の框は間へ入れて面を重ねない。
  for(const [a,b] of [[.05,.33],[1.30,1.50],[2.50,2.70]])g.box(u0,u1,a,b,film.v0,film.v1,grey)
  for(let i=0;i<=n;i++){const c=film.v0+i*w,a=i?c-.16:c,b=i<n?c+.16:c;for(const [y0,y1] of rows)g.box(u0,u1,y0,y1,a,b+(i?0:.08),grey,'y-y+')
   if(i&&i<n)for(const u of [u0-.002,u1+.002])g.face([[u,.05,c-.004],[u,.05,c+.004],[u,2.70,c+.004],[u,2.70,c-.004]],[.30,.31,.33],[Math.sign(u-film.u),0,0])}
  // 柱から持ち出す受け金物、下の丸い座。
  for(const v of [0,5,10])for(const y of [.32,1.42,2.58])g.kind(M.metal).box(film.u+.05,-5.0,y-.05,y+.05,v+(v?-.05:.2),v+(v?.05:.3),[.55,.56,.58])
  g.kind(M.paint);for(const v of [.42,5.2,5.7,10.5])g.rod([u0-.012,.17,v],[u0,.17,v],.055,.055,black,12)
  g.box(u0-.006,u0,1.02,1.50,film.v0+.03,film.v0+.20,[.09,.09,.10],'u+')
  // 横に折った幕。折りは約20cmごと、奥行き約12cm。縁には白い波の線が見える。
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const a=film.v0+i*w+.27,b=film.v0+(i+1)*w-.23,[y0,y1]=rows[j],lo=y0+.05,hi=y1-.06,k=blinds[(1-j)*4+i],m=k.length,f=9
   const p=t=>[film.u+(t%2?.055:-.055),lo+(hi-lo)*t/f]
   for(let t=0;t<f;t++){
    const [ua,ya]=p(t),[ub,yb]=p(t+1)
    g.kind(M.film)
    for(let c=0;c<m;c++){const s=a+(b-a)*c/m,e=a+(b-a)*(c+1)/m;g.face([[ua,ya,s],[ua,ya,e],[ub,yb,e],[ub,yb,s]],k[c].map(x=>x*(t%2?1.12:.88)))}
    g.kind(M.paint);for(const v of [a,(a+b)/2,b])g.bar([ua,ya,v],[ub,yb,v],.008,.010,[.80,.80,.76],false)
   }
   for(const v of [a+.25,b-.25])g.kind(M.metal).rod([film.u,y0,v],[film.u,lo,v],.004,.004,tube,4,false).rod([film.u,hi,v],[film.u,y1,v],.004,.004,tube,4,false)
  }
  block(F,u0,-4.9,film.v0,film.v1)
 }
 function fences(){
  // 白い鉄線の柵。上の端は輪の形に折れ、下はコンクリートの足。
  const step=mobile?.15:.075
  const run=(p,q)=>{
   const L=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/L,(q[1]-p[1])/L],at=(s,y,o=0)=>[p[0]+d[0]*s-d[1]*o,y,p[1]+d[1]*s+d[0]*o]
   g.use(F,Z.open,M.paint)
   for(const y of [.12,.80,.90])g.bar(at(0,y),at(L,y),.006,.006,white,false)
   for(let s=0;s<=L+.001;s+=step){g.bar(at(s,.80),at(s,.925),.0045,.0045,white,false);g.bar(at(s,.925),at(s,.895,.05),.0045,.0045,white,false)}
   for(let s=0;s<=L+.001;s+=L/Math.round(L/2)){g.rod(at(s,.05),at(s,.93),.017,.017,white,8);g.box(...foot(at(s,0)),[.82,.82,.79])}
   // 幕の表と裏。
   g.face([at(0,.10,.018),at(L,.10,.018),at(L,.79,.018),at(0,.79,.018)],[.90,.905,.905]).face([at(0,.10,-.018),at(L,.10,-.018),at(L,.79,-.018),at(0,.79,-.018)],[.88,.885,.885])
   for(let s=.06;s<L;s+=.42)for(const y of [.125,.765])for(const o of [.0195,-.0195])g.face([at(s-.009,y-.009,o),at(s+.009,y-.009,o),at(s+.009,y+.009,o),at(s-.009,y+.009,o)],[.30,.30,.31])
  }
  const foot=c=>[c[0]-.13,c[0]+.13,0,.055,c[2]-.13,c[2]+.13]
  run([fence.front[2],fence.front[3]],[fence.front[0],fence.front[1]]);run([fence.west[0],fence.west[1]],[fence.west[2],fence.west[3]])
  sign(F,'fenceName','v-',[-1.96,.445,-5.971],2.92,Z.open,{shade:1.62})
  // 西の幕の印は、テントの妻と同じ組（W、施設名、線画）。
  for(const v of westLogos)sign(F,'front','u-',[-6.371,.445,v],3.9,Z.open)
 }
 function monument(){
  const {u,v,r,half}=tree,P=(a,t,y,o=0)=>[u+Math.cos(a)*t-Math.sin(a)*o,y,v+Math.sin(a)*t+Math.cos(a)*o]
  // 八角の台。溝形鋼の縁が回る。
  for(const [y0,y1,R,k] of [[.01,.045,1.40,.60],[.045,.165,1.34,.40],[.165,.20,1.40,.66]])g.use(F,Z.open,M.metal).rod([u,y0,v],[u,y1,v],R,R,[k,k*1.012,k*1.025],8)
  // 灰色の柱、根元の丸い座と補剛板、継ぎ手の輪。
  g.kind(M.metal).rod([u,.20,v],[u,.225,v],.27,.27,tube,20).rod([u,.225,v],[u,3.18,v],.145,.145,tube,20)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;g.face([P(a,.14,.225),P(a,.25,.225),P(a,.14,.47)],tube)}
  for(const y of [1.05,1.95,2.72])g.rod([u,y,v],[u,y+.05,v],.158,.158,[.62,.63,.65],20)
  const levels=[.62,1.22,1.86,2.50],hue=[[[.12,.50,.62],[.08,.22,.52],[.20,.50,.16]],[[.80,.20,.16],[.86,.52,.16],[.42,.58,.14]],[[.62,.10,.36],[.74,.20,.46],[.40,.12,.42]],[[.20,.52,.20],[.52,.60,.14],[.76,.18,.14]]]
  const mix=(k,t)=>{const s=t*(k.length-1),i=Math.min(k.length-2,Math.floor(s));return k[i].map((e,j)=>e+(k[i+1][j]-e)*(s-i))}
  for(let q=0;q<4;q++){
   const a=Math.PI/4+q*Math.PI/2,lean=q%2?1:-1
   g.kind(M.metal).bar(P(a,r,.26),P(a,r,2.86),.045,.045,tube).bar(P(a,.80,.34),P(a,.80,2.80),.035,.035,tube)
   levels.forEach((y,l)=>{
    // 外の大きな羽根。横長で、上から下へ弓なりに反る。青緑から紺へ移り、細い白線が並ぶ。
    const n=mobile?5:8,o=t=>lean*(.17*Math.cos(t*Math.PI*.85)-.02),h=t=>y+.25-.50*t
    g.kind(M.metal).bar(P(a,.13,y+.02),P(a,r,y+.02),.032,.032,tube)
    g.kind(M.film)
    for(let i=0;i<n;i++){const s=i/n,e=(i+1)/n,k=mix(q%2?[[.22,.52,.62],[.10,.33,.44],[.14,.20,.42]]:[[.34,.52,.66],[.14,.28,.52],[.40,.30,.50]],(s+e)/2)
     g.face([P(a,.84,h(s),o(s)),P(a,r-.03,h(s),o(s)),P(a,r-.03,h(e),o(e)),P(a,.84,h(e),o(e))],k)}
    g.kind(M.metal);for(const t of [0,1])g.bar(P(a,.82,h(t),o(t)),P(a,r-.02,h(t),o(t)),.014,.014,tube)
    for(const x of [.90,r-.08])g.bar(P(a,x,y+.02),P(a,x,h(0),o(0)),.014,.014,tube)
    // 柱に近い縦長の羽根2枚。角は丸く、灰色の縁が回る。
    for(const side of [-1,1]){
     const W=.185,H=.292,c=.06,m=mobile?6:12,cx=.50,yaw=a+side*.62+(l%2?.18:-.1),B=(x,yy)=>{const e=P(a,cx,y+yy+.02,side*.17);return [e[0]+Math.cos(yaw)*x,e[1],e[2]+Math.sin(yaw)*x]}
     const half=yy=>{const d=Math.max(0,Math.abs(yy)-(H-c));return W-c+Math.sqrt(Math.max(0,c*c-d*d))}
     const k=hue[(q+l+(side>0?1:0))%4]
     // 角の丸みの所だけ細かく分ける。
     const at=i=>{const j=Math.min(i,m-i),z=mobile?1:3,w=[0,.13,.5,1],p=j>=z?c+(j-z)*(2*H-2*c)/(m-2*z):c*w[j];return (i<=m-i?-1:1)*(H-p)}
     g.kind(M.gel)
     for(let i=0;i<m;i++){const s=at(i),e=at(i+1);g.face([B(-half(s),s),B(half(s),s),B(half(e),e),B(-half(e),e)],mix(k,1-(i+.5)/m))}
     g.kind(M.metal);for(const s of [-1,1])for(let i=0;i<m;i++){const p=at(i),e=at(i+1);g.bar(B(s*half(p),p),B(s*half(e),e),.016,.012,tube,false)}
     g.bar(P(a,.30,y-.02,0),B(0,-.10),.02,.02,tube,false)
    }
    // 羽根を動かす黒い小さな機械。
    if(l<3)g.kind(M.paint).box(...((c)=>[c[0]-.05,c[0]+.05,c[1]-.05,c[1]+.05,c[2]-.05,c[2]+.05])(P(a,.27,y+.12)),black)
   })
  }
  block(F,u-half,u+half,v-half,v+half)
 }
 function boards(){
  // 柵の内側の立て看板。脇の三角の面は虹の色。
  const c=-2.62,v=-4.55,w=.86,h=1.52,d=.42
  g.use(F,Z.open,M.paint).face([[c-w/2,.03,v-.02],[c+w/2,.03,v-.02],[c+w/2,h+.03,v+d/2-.01],[c-w/2,h+.03,v+d/2-.01]],[1.45,1.45,1.45])
  g.face([[c-w/2,.03,v+d+.02],[c+w/2,.03,v+d+.02],[c+w/2,h+.03,v+d/2+.01],[c-w/2,h+.03,v+d/2+.01]],[.86,.86,.86])
  const band=[[.10,.24,.52],[.08,.46,.40],[.16,.56,.18],[.72,.70,.14],[.86,.46,.10],[.82,.20,.10],[.76,.10,.10]],n=band.length
  for(const s of [-1,1])for(let i=0;i<n;i++){const p=i/n,e=(i+1)/n,A=t=>v+t*d/2,B=t=>v+d-t*d/2,u=c+s*w/2,y=t=>.03+h*t;g.face([[u,y(p),A(p)],[u,y(p),B(p)],[u,y(e),B(e)],[u,y(e),A(e)]],band[i],[s,0,0])}
  sign(F,'sunlight','v-',[c,.03+h/2,v+d/4-.024],w-.04,Z.open,{tilt:Math.atan2(d/2,h),shade:1.62});block(F,c-w/2,c+w/2,v,v+d)
 }
}
export const walletPieces=({plain,words,logo,title,mark,rounded,small,latin})=>({
 // 正面の柵の幕。C06、施設名の和文と英文。
 fenceName:small(1760,410,.3,(c,w,h)=>{plain(c,w,h,'#e9ebea');rounded(c,48,42,122,82,38,'#2f93c8');words(c,'C06',109,84,50,'#ffffff',{align:'center',weight:500,font:latin,width:92});words(c,'EXPO 2025 デジタルウォレットパーク',184,68,60,'#26272b',{weight:500,width:940});words(c,'EXPO 2025 DIGITAL WALLET PARK',186,122,31,'#26272b',{weight:600,font:latin,width:484})}),
 // 太陽光発電フィルムの説明の看板。読めた題だけ。細かい字は未確認なので描かない。
 sunlight:small(560,1010,.3,(c,w,h)=>{plain(c,w,h,'#f2f3f3');words(c,'Sunlight',36,74,82,'#2f7fb8',{weight:700,font:latin,width:316});words(c,'becomes',252,124,34,'#33343a',{weight:500,font:'Georgia,serif',width:122});words(c,'Art,',384,120,64,'#33343a',{weight:500,font:'Georgia,serif',width:110});words(c,'Becomes',36,182,44,'#33343a',{weight:700,font:latin,width:186});words(c,'Energy',236,178,74,'#c8323a',{weight:700,font:latin,width:270});words(c,'ミライを創る太陽光発電フィルム',30,452,35,'#2f7d4f',{weight:700,width:500});words(c,'Solar Power Generation Film Creating the Future',30,490,20,'#b8463c',{weight:600,font:latin,width:500})}),
})
