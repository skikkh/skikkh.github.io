// トイレ7（夢の蜃気楼）の足元。黄土色の砂の盛り、多肉の小さな株、白い筒の腰掛け、白い小石、出入口の土間。
// 根拠: 動画 fO1j5vzmd3Q（個人、晴れた昼）、TGBCZ9AwbBE（中日新聞、晴れた昼）、大阪市の2025年の空中写真（砂の帯の範囲）。
export function mirageGround(kit,{rel,beds,aprons}){
  let seed=7077;const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const area=q=>q.reduce((s,p,i)=>{const n=q[(i+1)%q.length];return s+p[0]*n[1]-n[0]*p[1]},0)
  const inside=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r}
  const gap=(P,x,z)=>Math.min(...P.map((a,i)=>{const b=P[(i+1)%P.length],u=b[0]-a[0],v=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t)}))
  const inset=(q,d)=>{const s=area(q)>0?1:-1;return q.map((p,i)=>{
    const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length],l=Math.hypot(p[0]-a[0],p[1]-a[1])||1,m=Math.hypot(b[0]-p[0],b[1]-p[1])||1
    let x=-(p[1]-a[1])/l-(b[1]-p[1])/m,z=(p[0]-a[0])/l+(b[0]-p[0])/m;const k=Math.hypot(x,z)||1,g=Math.min(1.6,2/k)
    return [p[0]+x/k*d*g*s,p[1]+z/k*d*g*s]})}
  // 会期の後半に茂った草花。細い茎と小さな葉が密に重なり、丸い茂みになる。
  // 根拠: 協会の360度実写 242〜244番（晴れた昼）、動画 aJ1JojANdyI（建設通信新聞、晴れた昼）、大阪市の空中写真。
  const GREEN=[0x556a3a,0x6f8848,0x8a9c5c],STRAW=[0x8a6a3c,0xa9854c,0xb99a62]
  const bush=(x,z,r,h,kind,full=1)=>{
    const dry=kind==='枯れ草',tall=kind==='穂',S=[0,1,2].map(()=>[[],[]]),N=Math.round((tall?22:52)*full*Math.min(1.5,Math.max(.5,r/.3)))
    const tri=(k,a,b,c)=>{const [P,F]=S[k],o=P.length;P.push(a,b,c);F.push(o,o+1,o+2,o,o+2,o+1)}
    for(let i=0;i<N;i++){
      const q=Math.sqrt((i+.5)/N),t=i*2.39996+rnd()*.7,c=Math.cos(t),d=Math.sin(t),k=i%5<2?0:i%5<4?1:2
      const H=h*(1-.42*q*q)*(.72+.42*rnd()),lean=r*q*.62+(dry?.12:.05)*rnd(),bx=x+c*r*q*.66,bz=z+d*r*q*.66,w=dry||tall?.006:.008
      const at=f=>[bx+c*lean*f*f,.05+H*f*(1-.12*f*q),bz+d*lean*f*f],m=at(.55),e=at(1)
      tri(k,[bx-d*w,.05,bz+c*w],[bx+d*w,.05,bz-c*w],[m[0]+d*w,m[1],m[2]-c*w]);tri(k,[bx-d*w,.05,bz+c*w],[m[0]+d*w,m[1],m[2]-c*w],[m[0]-d*w,m[1],m[2]+c*w]);tri(k,[m[0]-d*w,m[1],m[2]+c*w],[m[0]+d*w,m[1],m[2]-c*w],e)
      if(dry||tall)continue
      for(let n=0;n<7;n++){const p=at(.06+.13*n+.05*rnd()),a=rnd()*6.283,u=Math.cos(a),v=Math.sin(a),L=.055+.04*rnd(),y=.012+.028*rnd()
        tri((k+n)%3,[p[0]-v*.014,p[1]+.004,p[2]+u*.014],[p[0]+v*.014,p[1],p[2]-u*.014],[p[0]+u*L,p[1]+y,p[2]+v*L])}
    }
    S.forEach(([P,F],k)=>P.length&&kit.surface(P,F,(dry||tall&&k?STRAW:GREEN)[k],'普通'))
    if(kind!=='花')return
    // 小さい花。白と、少しの桃色。
    for(const [n,col]of[[5,0xe9ebe4],[2,0xc98a8c]]){const P=[],F=[];for(let i=0;i<n;i++){const a=rnd()*6.283,q=r*(.3+.7*rnd()),u=x+Math.cos(a)*q,v=z+Math.sin(a)*q,y=.05+h*(.72+.3*rnd()),o=P.length,R=.016+.006*rnd()
      P.push([u,y,v]);for(let m=0;m<5;m++)P.push([u+R*Math.cos(m*1.2566),y+.005,v+R*Math.sin(m*1.2566)]);for(let m=0;m<5;m++){const g=o+1+m,l=o+1+(m+1)%5;F.push(o,g,l,o,l,g)}}
      kit.surface(P,F,col,'普通')}
  }
  let count=0
  for(const bed of beds){
    const q=bed.map(rel),n=q.length,a=inset(q,.13),P=[],F=[]
    q.forEach(p=>P.push([p[0],.004,p[1]]));a.forEach(p=>P.push([p[0],.055,p[1]]))
    for(let i=0;i<n;i++){const j=(i+1)%n;F.push(...(area(q)>0?[i,i+n,j,j,i+n,j+n]:[i,j,i+n,j,j+n,i+n]))}
    kit.surface(P,F,0xc8a073,'砂');kit.slab(a,0,.055,0xc8a073,'砂')
  }
  for(const [u,v,r,h,kind]of growth){const [x,z]=rel([u,v]);bush(x,z,r,h,kind);count++}
  // 西の床は端から端まで低く茂る。ほかの床で茂みの無い所は砂のまま。
  for(const q of beds.slice(0,1).map(b=>b.map(rel))){const had=[],x0=Math.min(...q.map(p=>p[0])),x1=Math.max(...q.map(p=>p[0])),z0=Math.min(...q.map(p=>p[1])),z1=Math.max(...q.map(p=>p[1]))
    for(let i=0;i<500;i++){const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);if(!inside(q,x,z)||gap(q,x,z)<.12||tubes.some(t=>Math.hypot(t[0]-x,t[1]-z)<.62)||had.some(p=>Math.hypot(p[0]-x,p[1]-z)<.42))continue
      had.push([x,z]);bush(x,z,.22+.10*rnd(),.20+.20*rnd(),rnd()<.16?'花':'草',.62);count++}}
  kit.plants=count
  for(const q of aprons)kit.slab(q.map(rel),.001,.014,0x8c867b,'普通')
  // 白い半透明の筒。長さ1.0m、太さ.46m。小口は一段奥にくぼむ。
  const tube=(x,z,a)=>{
    const c=Math.cos(a),s=Math.sin(a),n=28,R=.23,L=.5,P=[],F=[]
    const ring=(l,r)=>{for(let i=0;i<n;i++){const t=i/n*6.283;P.push([x+c*l-s*r*Math.cos(t),.245+r*Math.sin(t),z+s*l+c*r*Math.cos(t)])}}
    ring(-L+.07,.02);ring(-L+.07,.205);ring(-L,.21);ring(-L,R);ring(L,R);ring(L,.21);ring(L-.07,.205);ring(L-.07,.02)
    for(let k=0;k<7;k++)for(let i=0;i<n;i++){const j=(i+1)%n,u=k*n;F.push(u+i,u+j,u+i+n,u+j,u+j+n,u+i+n)}
    kit.surface(P,F,0xdbdeed,'普通');kit.collide([x-c*.42,z-s*.42],[x+c*.42,z+s*.42],.5)
  }
  for(const [x,z,a]of tubes)tube(x,z,a)
  // 白い成形の台。薄い天板と、くびれたひだの脚。上に置かれていた三角の標識は作らない。
  {const [x,z,a]=stool,c=Math.cos(a),d=Math.sin(a),n=48,P=[],F=[],at=(u,v,y)=>[x+c*u-d*v,y,z+d*u+c*v],lv=[0,.05,.12,.20,.28,.35,.392]
    for(const y of lv){const w=1+.34*Math.pow(Math.abs(y/.392-.52)/.52,2)-.16;for(let i=0;i<n;i++){const t=i/n*6.283,f=1+.10*Math.cos(t*8),k=Math.max(Math.abs(Math.cos(t))**.75,.001),m=Math.max(Math.abs(Math.sin(t))**.75,.001);P.push(at(Math.sign(Math.cos(t))*k*.31*w*f,Math.sign(Math.sin(t))*m*.17*w*f,y))}}
    for(let l=0;l<lv.length-1;l++)for(let i=0;i<n;i++){const j=(i+1)%n,o=l*n;F.push(o+i,o+i+n,o+j,o+j,o+i+n,o+j+n)}
    kit.surface(P,F,0xd0cfca,'普通');kit.slab([[-.43,-.235],[.43,-.235],[.43,.235],[-.43,.235]].map(([u,v])=>{const p=at(u,v,0);return [p[0],p[2]]}),.39,.42,0xd3d3d0,'普通')
    kit.collide([x-c*.30,z-d*.30],[x+c*.30,z+d*.30],.36)}
  // 入口の前の、灰色の土間に直に付く銀色の点。
  for(const [x,z,L]of studs){const a=[.2628,.9649],b=[.9649,-.2628],P=[],F=[];for(let i=0;i<Math.round(L/.06);i++)for(let j=0;j<5;j++){const u=(i+.5)*.06-L/2,v=(j-2)*.06,X=x+a[0]*u+b[0]*v,Z=z+a[1]*u+b[1]*v,o=P.length;P.push([X,.020,Z]);for(let m=0;m<6;m++)P.push([X+.0125*Math.cos(m*1.0472),.0145,Z+.0125*Math.sin(m*1.0472)]);for(let m=0;m<6;m++)F.push(o,o+1+(m+1)%6,o+1+m)}
    kit.surface(P,F,0xb9bcbd,'普通')}
  for(const [x,z,r,y]of pebbles){const q=[];for(let i=0;i<11;i++){const t=i/11*6.283,k=r*(.78+.3*rnd());q.push([x+Math.cos(t)*k,z+Math.sin(t)*k*.7])}kit.slab(q,y,y+.03,0xc8c4c4,'白石')}
}
// [会場のX, Z, 軸の向き]
export const tubes=[[-39.55,176.05,1.05],[-50.6,168.9,.95]]
// 白い小石 [会場のX, Z, 半径, 床の高さ]。台の足元は砂の床の上。
export const pebbles=[[-39.1,176.55,.55,0],[-36.86,163.72,.42,.05],[-36.62,164.42,.40,.05]]
// 茂みの場所 [平面図の横, 縦, 半径m, 高さm, 種類]。北東と内側は aJ1JojANdyI の画素から、南は243番から測った。
export const growth=[
 [507,350,.30,.40,'草'],[499,350,.32,.42,'花'],[491,353,.28,.36,'草'],[503,368,.30,.34,'草'],[501,388,.28,.30,'草'],[499,405,.25,.26,'草'],
 [476,288,.34,.40,'花'],[470,279,.32,.38,'花'],[462,275,.34,.42,'花'],[453,277,.34,.40,'草'],[446,285,.30,.34,'花'],[461,287,.36,.44,'草'],[470,296,.30,.36,'草'],
 [358,351,.34,.86,'花'],[362,345,.32,.72,'草'],[353,349,.30,.66,'草'],[368,326,.34,.60,'草'],[371,312,.34,.54,'花'],[374,298,.30,.44,'草'],[377,287,.28,.38,'草'],
 [360,300,.30,.36,'枯れ草'],[366,283,.26,.30,'草'],[352,288,.28,.32,'草'],[341,288,.24,.28,'枯れ草'],[331,288,.22,.26,'草'],
 [283,543,.36,.34,'草'],[277,549,.32,.32,'草'],[270,543,.34,.34,'花'],[262,539,.32,.30,'草'],[253,529,.30,.26,'草'],[272,538,.20,1.02,'穂'],[266,543,.18,.80,'穂'],[238,518,.26,.22,'草'],[222,506,.24,.22,'草'],
 [345,553,.30,.36,'枯れ草'],[355,557,.32,.40,'枯れ草'],[366,556,.28,.32,'枯れ草'],[343,559,.24,.30,'草'],
 [309,211,.16,.16,'草'],[300,213,.18,.18,'草'],[288,214,.16,.14,'草'],[271,217,.18,.18,'草'],[254,222,.16,.16,'草'],[237,227,.18,.16,'草']]
export const stool=[-36.72,164.33,-.50]
export const studs=[[-43.62,162.12,.60],[-43.90,160.85,.90]]
