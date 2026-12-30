// SkyDrive(スカイドライブ)SD-05(エスディー・ゼロファイブ) JX0187 の室内。単位 m、+X 前、+Y 上、+Z 右(胴体の座標。sd05.js から呼ぶ)
// 形と位置の根拠は、同じ JX0187 の室内が窓や開いた扉から写った写真5枚。撮影位置を逆算して測った。展示用の実物大模型は使っていない。詳しくは 返却.md
import {clamp,mix,smooth,curve,loft,mirror,merge,tube,canvasTex} from './evtol-kit.js'
const rrect=(w,h,r,k=5)=>{const o=[];for(const [x,y,s] of[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]])for(let i=0;i<=k;i++){const a=(s+i/k)*Math.PI/2;o.push([x+r*Math.cos(a),y+r*Math.sin(a)])}return o}
const inset=(p,d)=>{const n=p.length;let A=0;for(let i=0;i<n;i++){const q=p[(i+1)%n];A+=p[i][0]*q[1]-q[0]*p[i][1]}const s=Math.sign(A);return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[q[0]-s*y/l*d,q[1]+s*x/l*d]})}
const spl=(p,k=5)=>{const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let j=0;j<k;j++){const t=j/k,f=w=>.5*(2*b[w]+(c[w]-a[w])*t+(2*a[w]-5*b[w]+4*c[w]-d[w])*t*t+(3*b[w]-a[w]-3*c[w]+d[w])*t*t*t);o.push([f(0),f(1)])}}return o}
// 板。輪郭(a,b)を厚み h0→h1 に立ち上げ、角を r だけ丸める
const slab=(T,out,h0,h1,map,r=.0015)=>{const c=out.reduce((s,p)=>[s[0]+p[0]/out.length,s[1]+p[1]/out.length],[0,0]),at=(q,H)=>q.map(p=>map(p[0],p[1],H)),k=inset(out,r);return loft(T,[at(k.map(p=>[c[0]+(p[0]-c[0])*.001,c[1]+(p[1]-c[1])*.001]),h0),at(k,h0),at(out,h0+r),at(out,h1-r),at(k,h1),at(k.map(p=>[c[0]+(p[0]-c[0])*.001,c[1]+(p[1]-c[1])*.001]),h1)],{})}
const at2=(a,b,w,h,r=.0012)=>rrect(w,h,r,3).map(([x,y])=>[x+a,y+b])

// ── 座席。前面 xf と背面 xb は左から写した写真、幅は右前から写した写真で測った
const xf=curve([[.93,.505],[1.03,.503],[1.096,.500],[1.125,.493],[1.28,.459],[1.443,.428],[1.55,.417],[1.62,.413],[1.70,.418],[1.76,.415],[1.83,.408]]),xb=curve([[.93,.428],[1.0,.412],[1.084,.398],[1.182,.379],[1.31,.355],[1.444,.337],[1.524,.334],[1.624,.332],[1.70,.338],[1.735,.362],[1.77,.378],[1.83,.385]])
const hw=curve([[.93,.188],[1.0,.198],[1.20,.200],[1.42,.193],[1.52,.187],[1.59,.172],[1.606,.167],[1.64,.143],[1.67,.127],[1.692,.113],[1.72,.088],[1.747,.071],[1.768,.058],[1.780,.045],[1.788,.028],[1.791,.012]])
const SEATZ=.08   // 右前からの写真では、座席の中心が計器盤の中心より約8cm右に写る
const PAN=spl([[.500,1.036],[.571,1.040],[.70,1.048],[.82,1.053],[.905,1.052],[.944,1.043],[.961,1.018],[.956,.992],[.935,.974],[.86,.955],[.728,.927],[.62,.913],[.50,.912],[.462,.930],[.462,1.00]],4)
const SIDE=[[.944,.727],[.945,.768],[.936,.776],[.779,.815],[.690,.838],[.622,.860],[.573,.884],[.538,.908],[.446,.921],[.488,.727]]
const dish=(y,z)=>{const w=hw(y),t=Math.abs(z)/Math.max(.02,w);return-.016*smooth(1.74,1.60,y)*(1-smooth(.42,.80,t))}, front=(y,z)=>{const w=hw(y),t=Math.abs(z)/Math.max(.02,w);return xf(y)+dish(y,z)-.030*Math.max(0,t-.72)**2/.0784}

function cloth(T,bump,seam=true){   // 紺の布。織り目と縫い目
  return canvasTex(T,seam?1024:768,seam?1024:768,(c,w,h)=>{const X=z=>(z/.44+.5)*w,Y=y=>h-(y-.88)/.98*h;let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647
    c.fillStyle=bump?'#8c8c8c':'#0e3259';c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=3)for(let x=(y/3%2)*2;x<w;x+=4){const v=R();c.fillStyle=bump?`rgba(${v>.5?255:0},${v>.5?255:0},${v>.5?255:0},${.10+R()*.14})`:v>.5?`rgba(52,92,142,${R()*.20})`:`rgba(3,10,26,${R()*.26})`;c.fillRect(x,y,2.4,1.8)}
    if(!bump)for(let i=0;i<60;i++){const x=R()*w,y=R()*h,g=c.createRadialGradient(x,y,0,x,y,60+R()*120);g.addColorStop(0,R()>.5?'rgba(70,120,180,.07)':'rgba(0,4,14,.09)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
    const L=(p,q=5)=>{for(const [s,a] of bump?[[q*2.4,'rgba(60,60,60,.55)'],[q*.8,'#1c1c1c']]:[[q*1.8,'rgba(2,10,28,.35)'],[q*.7,'rgba(1,6,18,.85)']]){c.lineWidth=s;c.strokeStyle=a;c.lineJoin='round';c.beginPath();p.forEach(([z,y],i)=>i?c.lineTo(X(z),Y(y)):c.moveTo(X(z),Y(y)));c.stroke()}}
    if(seam){L([[-.22,1.606],[.22,1.606]]);L([[-.22,1.128],[.22,1.128]]);for(const s of[-1,1])L([[s*.20,1.600],[s*.150,1.572],[s*.105,1.553],[s*.090,1.530],[s*.086,1.40],[s*.090,1.20],[s*.096,1.128]])}
  },{srgb:!bump})}

// 表示は消灯で写っている。盤は粗い塗装の灰色の板
function paintPanel(c,w,h){
  c.fillStyle='#71777d';c.fillRect(0,0,w,h);let sd=5;const R=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<9000;i++){const v=R()>.5?255:0;c.fillStyle=`rgba(${v},${v},${v},${R()*.045})`;c.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}
}

export function buildSd05Cabin({T,mat,M,o,surf,nrm}){
  const G=new T.Group();G.name='室内';const V=(...a)=>new T.Vector3(...a)
  const add=(g,m,n,sh=true)=>{const q=new T.Mesh(g,m);q.name='室内_'+n;q.castShadow=o.shadows&&sh;q.receiveShadow=o.shadows;G.add(q);return q}
  const tex=(p,k='MeshStandardMaterial')=>mat(p,k)
  const N={cloth:tex({map:cloth(T,false),bumpMap:cloth(T,true),bumpScale:.9,roughness:.96,envMapIntensity:.55}),cloth2:tex({map:cloth(T,false,false),bumpMap:cloth(T,true,false),bumpScale:.9,roughness:.96,envMapIntensity:.55}),beige:tex({color:'#c2a676',roughness:.62,metalness:.05}),shade:tex({color:'#837351',roughness:.7,metalness:.05}),grey:tex({map:canvasTex(T,512,512,paintPanel),color:'#ffffff',roughness:.52,metalness:.12}),black:tex({color:'#0d0f12',roughness:.55,metalness:.05}),rubber:tex({color:'#0a0b0d',roughness:.85}),glass:mat({color:'#0a0e14',roughness:.05,clearcoat:1,clearcoatRoughness:.02}),web:tex({color:'#15171a',roughness:.9}),alu:tex({color:'#d9dde1',roughness:.30,metalness:.95,side:T.DoubleSide}),mix:M.mix,steel:M.steel}
  const cyl=(p,q,r,n=16,r2=r)=>{const a=V(...p),b=V(...q),d=b.clone().sub(a),m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));m.setPosition(a.clone().add(b).multiplyScalar(.5));return[new T.CylinderGeometry(r2,r,d.length(),n),m]}
  const box=(x,y,z,cx,cy,cz,rz=0)=>[new T.BoxGeometry(x,y,z),new T.Matrix4().makeRotationZ(rz).setPosition(cx,cy,cz)]
  const floorY=.690

  // ── 床と、後ろの仕切り(暗い板)
  {const fl=[];for(let i=0;i<=16;i++){const x=mix(-.66,1.62,i/16),z=Math.max(.05,surf(x,floorY)-.03);fl.push([[x,floorY,-z],[x,floorY,0],[x,floorY,z]])}add(loft(T,fl,{closed:false}),M.dark,'床(暗い板)')
    const bw=[];for(let i=0;i<=12;i++){const y=mix(floorY,2.36,i/12),z=Math.max(.03,surf(-.66,y)-.03);bw.push([[-.66,y,-z],[-.66,y,0],[-.66,y,z]])}add(loft(T,bw,{closed:false}),M.dark,'後ろの仕切り(暗い板)')}

  // ── 座席(中央の1席)
  const G0=G.children.length;
  {const seat=[];const ny=54,na=44,rows=[];for(let i=0;i<=ny;i++){const y=mix(.93,1.791,i/ny),w=hw(y),b=xb(y),e=3.4;rows.push(Array.from({length:na},(_,j)=>{const a=j/na*Math.PI*2,c=Math.cos(a),s=Math.sin(a),z=Math.sign(c)*Math.abs(c)**(2/e)*w,f=front(y,z),m=(b+f)/2;return[m+Math.sign(s)*Math.abs(s)**(2/e)*(f-b)/2,y,z]}))}
    const uv=(i,j,p)=>[p[2]/.44+.5,(p[1]-.88)/.98];seat.push([loft(T,rows,{uv,cap:[true,true]})])
    // 座面。横断面を幅方向へ押し出し、両端を丸める
    const W=.203,r=.030,zs=[];for(let i=0;i<=6;i++)zs.push(-W+r*(1-Math.cos(i/6*Math.PI/2)));for(let i=1;i<14;i++)zs.push(mix(-W+r,W-r,i/14));for(let i=6;i>=0;i--)zs.push(W-r*(1-Math.cos(i/6*Math.PI/2)))
    const R=zs.map(z=>{const k=Math.max(0,Math.abs(z)-(W-r))/r,d=r*(1-Math.sqrt(Math.max(0,1-k*k)));return inset(PAN,d).map(([x,y])=>[x,y-.010*(1-(z/W)**2)*smooth(1.0,1.045,y),z])}),puv=(i,j,p)=>[(p[2]+(p[2]<0?-1:1)*Math.max(0,1.045-p[1])*smooth(.12,.18,Math.abs(p[2])))/.70+.5,(p[0]-.40)/.70]
    add(merge(T,seat),N.cloth,'座席の背(紺の布)');add(loft(T,R,{uv:puv,cap:[true,true]}),N.cloth2,'座席の座面(紺の布)')
    // 頭当ての黒い部分。縁に縦の細い筋
    const hb=[];const H=rrect(.116,.200,.020,6).map(([a,b])=>[a,b+1.832]);hb.push([slab(T,H,-.034,.026,(a,b,h)=>[.374+h,b,a],.008)]);for(const s of[-1,1])for(const d of[-.022,-.008,.006,.018])hb.push(cyl([.374+d,1.752,s*.0585],[.374+d,1.912,s*.0585],.0032,8));hb.push(box(.030,.10,.050,.372,1.70,0));add(merge(T,hb),N.rubber,'頭当ての黒い部分')
    // 肩の帯の通し穴、帯
    const sl=[],wb=[],off=(y,z,d)=>front(y,z)+d;for(const s of[-1,1]){const c=s*.066,y=1.634,O=rrect(.076,.032,.012,6),I=rrect(.054,.014,.006,6),mp=(a,b,h)=>[off(y+b,c+a,h),y+b,c+a];sl.push([loft(T,[O.map(([a,b])=>mp(a,b,-.004)),O.map(([a,b])=>mp(a,b,.0035)),inset(O,.0025).map(([a,b])=>mp(a,b,.006)),I.map(([a,b])=>mp(a,b,.005)),I.map(([a,b])=>mp(a,b,-.002)),I.map(([a,b])=>mp(a*.01,b*.01,-.002))],{})])
      const P=[];for(let i=0;i<=26;i++){const t=i/26,yy=mix(1.632,1.085,t),z=c+s*mix(0,-.024,t);P.push([off(yy,z,i?.0045:.001),yy,z])}P.push([.545,1.058,s*.034],[.600,1.049,s*.030],[.655,1.050,s*.022])
      const strip=(P,w,t=.0024,ax=[0,0,1])=>loft(T,P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=V(...ax).addScaledVector(d,-V(...ax).dot(d)).normalize(),n=V().crossVectors(u,d);return[[1,1],[.0,1.15],[-1,1],[-1,-1],[1,-1]].map(([k,m])=>[p[0]+u.x*k*w/2+n.x*m*t/2,p[1]+u.y*k*w/2+n.y*m*t/2,p[2]+u.z*k*w/2+n.z*m*t/2])}),{cap:[true,true]})
      wb.push([strip(P,.044)])
      // 腰の帯。側板の外の留め点から上がり、座面の上を中央へ渡る
      wb.push([strip([[.556,.842,s*.2135],[.560,.93,s*.2140],[.566,1.02,s*.2130],[.572,1.052,s*.205],[.585,1.060,s*.185],[.612,1.056,s*.12],[.640,1.053,s*.06],[.655,1.054,s*.012]],.046,.0024,[1,0,0])])}
    add(merge(T,sl),N.black,'帯の通し穴');add(merge(T,wb),N.web,'帯(黒)')
    // 側板(ベージュ)、銀の筒、留め具、床の金具
    const bg=[],st=[],bk=[];for(const s of[-1,1]){const zf=(a,b,h)=>[a,b,s*(.1975+h)];bg.push([slab(T,SIDE,0,.007,zf,.0012)]);const top=SIDE.slice(2,8);bg.push([loft(T,top.map(([x,y])=>[[x,y,s*.2045],[x,y-.006,s*.2045],[x,y-.006,s*.180],[x,y,s*.180]]),{cap:[true,true]})])
      const ed=curve(top.map(p=>p).reverse());for(let i=0;i<11;i++){const x=mix(.60,.925,i/10);bk.push([...box(.016,.0022,.0014,x,ed(x)-.007,s*.2050,-.24),'#5b4a2c'])}
      const a=[.490,.915],b=[.516,.793],d=[(b[0]-a[0]),(b[1]-a[1])],l=Math.hypot(...d),t=[d[0]/l,d[1]/l],n=[-t[1],t[0]];st.push([slab(T,rrect(.037,l,.007,5),0,.017,(u,v,h)=>[(a[0]+b[0])/2+n[0]*u-t[0]*v,(a[1]+b[1])/2+n[1]*u-t[1]*v,s*(.2048+h)],.006),null,'#c9cdd1'])
      for(const [x,y] of[[.931,.741],[.527,.742],[.500,.742],[.556,.850]])st.push([...cyl([x,y,s*.2045],[x,y,s*.2080],.006,12),'#b9a27a']);for(const x of[.722,.633])st.push([...cyl([x,.914,s*.190],[x,.914,s*.204],.007,10),'#c6cace'])
      st.push([...box(.040,.016,.034,.932,.707,s*.201),'#c9cdd1'],[...cyl([.932,.713,s*.201],[.932,.727,s*.201],.008,12),'#b4b8bc'],[...box(.226,.013,.036,.574,.7075,s*.201),'#c3c7cb'],[...cyl([.523,.712,s*.201],[.523,.724,s*.201],.010,12),'#d2d5d8'],[...cyl([.548,.712,s*.201],[.548,.720,s*.201],.006,12),'#d2d5d8'])
      bk.push([...box(.860,.010,.040,.600,.6955,s*.201),'#0b0d10'],[...box(.860,.004,.012,.600,.7015,s*.201),'#050607']);for(let i=0;i<34;i++){const x=.185+i*.0215;if(x>.455&&x<.692||x>.905)continue;bk.push([...cyl([x,.7008,s*.201],[x,.7042,s*.201],.0042,8),x<.46?'#8f959a':'#5d6368'])}}
    add(merge(T,bg),N.beige,'座席の側板');add(merge(T,st),N.steel,'座席の金具');add(merge(T,bk),N.mix,'床の軌道')
  }
  for(const q of G.children.slice(G0))q.position.z=SEATZ

  // ── 計器盤。右後ろから写した写真で各部の位置を板の上の座標(a=幅、b=高さ)として読んだ
  {const A=[1.127,1.218],B=[1.217,1.5545],L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L],P=(a,b,h)=>[A[0]+t[0]*b-t[1]*h,A[1]+t[1]*b+t[0]*h,a],hW=.211,gy=[],bk=[],gl=[],st=[]
    const uv=(g)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getZ(i)/.5+.5;u[i*2+1]=(p.getY(i)-1.1)/.5+p.getX(i)*.6}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
    const holeR=(a,b,w,h)=>at2(a,b,w,h)
    gy.push([uv(slab(T,rrect(hW*2,L,.006,4).map(([a,b])=>[a,b+L/2]),-.003,0,P,.0008))])
    // 覆い: 天面、前へ折れた縁、左右の側板
    const FT=[1.343,1.541],FB=[1.505,1.240];gy.push([uv(loft(T,[[-hW,0],[hW,0]].map(([z])=>[[B[0],B[1]+.0015,z],[FT[0],FT[1]+.0015,z],[FT[0]+.003,FT[1]-.027,z],[FT[0]+.0005,FT[1]-.027,z],[FT[0]-.002,FT[1]-.0015,z],[B[0],B[1]-.0015,z]]),{cap:[true,true]}))])
    for(const s of[-1,1])gy.push([uv(slab(T,[A,B,FT,FB],-.0012,.0012,(x,y,h)=>[x,y,s*(hW-.0012)+h],.0005))])
    // 画面の外枠と、消えた画面
    bk.push([slab(T,rrect(.354,.200,.006,4).map(([a,b])=>[a,b+.242]),0,.011,P,.002),null,'#22262b'],[slab(T,at2(.166,.2395,.022,.170,.002),.010,.0135,P,.001),null,'#0c0e11']);gl.push([slab(T,at2(-.0035,.2395,.315,.168,.002),.0095,.0122,P,.0006)])
    // 釦の列と、白い印
    bk.push([slab(T,at2(-.0085,.139,.212,.0155,.002),.009,.0165,P,.001),null,'#3b4046']);for(const [i,w,h] of[[0,.0060,.0016],[1,.0085,.0026],[2,.0055,.0028],[3,.0060,.0016],[4,.0070,.0064],[5,.0060,.0016],[6,.0075,.0030],[7,.0066,.0036],[8,.0070,.0028],[9,.0070,.0030]])bk.push([slab(T,at2(-.096+i*.0191,.139,w,h,.0004),.0160,.0170,P,.0002),null,'#c9cfd4'])
    // 左右の黒いつまみ。細い銀の受けが付く
    for(const s of[-1,1]){const p0=P(s<0?-.186:.105,.1455,.020),p1=P(s<0?-.128:.168,.1375,.020);bk.push([...cyl(p0,p1,.0088,16),'#0c0e10'],[...cyl(p0,p0.map((v,i)=>v-(p1[i]-v)*.05),.0070,16),'#1a1d20']);const a=s<0?-.183:.171;st.push([slab(T,at2(a,.135,.0022,.022,.0004),.004,.015,P,.0002),null,'#8f959a'],[slab(T,at2(a-s*.010,.1245,.022,.0022,.0004),.004,.015,P,.0002),null,'#8f959a'])}
    st.push([slab(T,at2(0,.1240,.330,.0018,.0004),.003,.010,P,.0002),null,'#8f959a'])
    // 黒い四角い枠の小さな画面
    bk.push([slab(T,at2(-.1210,.0640,.094,.078,.004),0,.010,P,.0015),null,'#101317'],[slab(T,at2(-.1200,.0275,.070,.0045,.001),.008,.0135,P,.001),null,'#2b3036']);gl.push([slab(T,at2(-.1205,.0670,.072,.060,.002),.0095,.0106,P,.0004)]);for(const a of[-.147,-.112])bk.push([slab(T,at2(a,.0290,.012,.0022,.0004),.0125,.0142,P,.0002),null,'#8b9298']);bk.push([slab(T,at2(-.0885,.0930,.0040,.0050,.0004),.0098,.0112,P,.0002),null,'#dfe4e8'])
    // 縦長の穴と四隅の小穴
    bk.push([slab(T,at2(-.0385,.0675,.0230,.0360,.001),0,.0006,P,.0001),null,'#050608']);for(const a of[-.050,-.027])for(const b of[.0455,.0895])bk.push([slab(T,at2(a,b,.0030,.0030,.0012),0,.0006,P,.0001),null,'#0a0b0d'])
    // スイッチの板。白い押し面が3つ
    gy.push([uv(slab(T,at2(.0390,.0665,.112,.082,.002),0,.0022,P,.0006))]);for(const [a,b] of[[.0590,.0865],[.0232,.0435],[.0592,.0435]]){bk.push([slab(T,at2(a,b,.0350,.0240,.002),.002,.0070,P,.0008),null,'#0b0d0f'],[slab(T,at2(a-.0083,b,.0160,.0165,.0012),.0065,.0105,P,.0010),null,'#eef2f5'],[slab(T,at2(a+.0088,b,.0145,.0165,.0012),.0065,.0088,P,.0008),null,'#1a1d21'])}
    const dot=(a,b,r,h,c)=>bk.push([...cyl(P(a,b,0),P(a,b,h),r,14),c]);dot(.0260,.0850,.0060,.0040,'#07080a');for(const [a,b] of[[.0025,.1000],[.0850,.1000],[.0025,.0330]])dot(a,b,.0040,.0042,'#0d0f11');for(const [a,b] of[[.0905,.0330]])dot(a,b,.0030,.0040,'#16191c')
    // 右の丸い穴。奥に黒い差し込み口
    bk.push([...cyl(P(.1345,.0675,-.001),P(.1345,.0675,.0009),.0212,28),'#1c2125'],[...cyl(P(.1310,.0620,0),P(.1310,.0620,.0130),.0095,16),'#08090b'],[...cyl(P(.1400,.0560,0),P(.1400,.0560,.0090),.0060,12),'#0d0f11']);for(const a of[-1,1])for(const b of[-1,1])dot(.1345+a*.0215,.0675+b*.0215,.0016,.0010,'#0a0b0d')
    // ねじ
    for(const [a,b] of[[-.1970,.227],[.1970,.227],[-.1970,.133],[.1970,.133],[-.1970,.039],[.1970,.039],[-.170,.0128],[-.058,.0128],[.054,.0128],[.167,.0128],[-.197,.318],[.197,.318]])dot(a,b,.0054,.0030,'#15181b')
    add(merge(T,gy),N.grey,'計器盤の灰色の板');add(merge(T,gl),N.glass,'消えた画面')
    // 裏の機器: 銀色の箱、右寄りの小箱、端子2つと白い線、棚板
    const y0=1.376,y1=1.500;st.push([...box(.085,y1-y0,.222,1.292,(y0+y1)/2,.040),'#b9bec3'],[...box(.010,.004,.226,1.336,y1,.040),'#d6dadd']);bk.push([...box(.016,.088,.052,1.338,1.443,-.033),'#7b828a'],[...box(.004,.120,.003,1.3365,1.437,.100),'#33383d']);for(const [y,z] of[[1.492,-.066],[1.492,-.002],[1.492,.104],[1.440,-.004],[1.404,-.004],[1.384,.146]])st.push([...cyl([1.334,y,z],[1.347,y,z],.0042,10),'#d8dcdf'])
    for(const [z,w] of[[.110,.052],[.050,.030]])bk.push([...box(.030,.026,w,1.360,1.363,z),'#d8c9a0'],[...box(.006,.014,w*.7,1.377,1.363,z),'#b8a779']);for(let i=0;i<7;i++){const q=(i*37%11)/11;bk.push([tube(T,[[1.374,1.357+i*.0022,.046],[1.386,1.372+q*.020,.016],[1.378,1.352+q*.036,-.026],[1.372,1.366+q*.016,-.075],[1.352,1.362+q*.012,-.128],[1.300,1.350,-.165]],.0022,22,6),null,i%3?'#e4e2d8':'#cfcab4'])}
    bk.push([...box(.120,.003,.330,1.350,1.336,-.010),'#3a4046']);for(let i=0;i<9;i++){const z=-.16+i*.037,q=(i*29%13)/13;bk.push([tube(T,[[1.335+q*.02,1.334,z],[1.350,1.305-q*.02,z+.012],[1.325,1.265+q*.02,z+.03-q*.05],[1.30,1.222,z*.6]],.0034,14,6),null,['#17191c','#202428','#3a3d40','#17191c'][i%4]])}
    // 天面の機器: 丸い黒い機器、受け、銀の継ぎ手から延びる線
    bk.push([...box(.070,.003,.140,1.268,1.5575,.020),'#2a2f34']);bk.push([...box(.040,.026,.044,1.300,1.5705,.004),'#15181b'],[...cyl([1.300,1.5965,.002],[1.330,1.5965,.002],.0275,28),'#0c0e10'],[...cyl([1.330,1.5965,.002],[1.3335,1.5965,.002],.0235,28),'#22282e'],[...cyl([1.300,1.5965,.002],[1.290,1.5965,.002],.0275,28,.019),'#0c0e10']);for(const [dy,z1,k] of[[0,-.196,1],[-.012,-.168,.8]]){const c=[1.178,1.596+dy,.036-dy];st.push([...cyl(c,[c[0]+.040,c[1]+.004,c[2]-.008],.0056,12),'#cfd4d8'],[...cyl([c[0]+.010,c[1]+.001,c[2]-.002],[c[0]+.018,c[1]+.002,c[2]-.0036],.0078,12),'#aab0b5']);bk.push([tube(T,[[c[0]+.004,c[1],c[2]],[1.172,1.597+dy,.005],[1.178,1.586+dy*.6,-.060],[1.190,1.571+dy*.3,-.125],[1.203,1.5630,z1+.030],[1.209,1.5610,z1+.004],[1.213,1.5585,z1-.012*k]],.0042,36,8),null,'#101215'])}
    bk.push([tube(T,[[1.300,1.606,.036],[1.285,1.602,.070],[1.270,1.583,.110],[1.262,1.562,.140],[1.255,1.557,.165]],.0026,22,6),null,'#1b1e22']);bk.push([...box(.010,.052,.040,1.306,1.584,.064),'#16191c']);for(const [x,y,z] of[[1.315,1.603,.052],[1.318,1.580,.070],[1.322,1.565,.078],[1.318,1.562,.066]])st.push([...cyl([x-.006,y,z],[x+.008,y,z],.0050,10),'#dfe3e6'])
    // 盤の下の黒い箱(ふたの細い線、白い印)と、左下へ回る黒い線
    bk.push([...box(.200,.215,.250,1.229,1.1075,0),'#121519'],[...box(.0012,.0022,.176,1.1285,1.203,.005),'#8d949a'],[...box(.0014,.0018,.020,1.1285,1.168,-.078),'#e9edf0'],[tube(T,[[1.140,1.216,-.180],[1.115,1.190,-.176],[1.108,1.160,-.160],[1.125,1.125,-.140],[1.150,1.095,-.126]],.0078,22,8),null,'#17191c'],[...cyl([1.230,1.206,.170],[1.236,1.060,.162],.0060,10),'#868d93']);for(const [z,c] of[[.142,'#17191c'],[.150,'#7b4128'],[.157,'#17191c']])bk.push([tube(T,[[1.180,1.214,z],[1.190,1.185,z+.004],[1.192,1.150,z],[1.180,1.110,z-.012]],.0026,14,6),null,c])
    add(merge(T,bk),N.mix,'計器盤の部品');add(merge(T,st),N.steel,'計器盤の金具と裏の箱')
    // 台の柱(灰色の箱)と、その前の棚と線。右の下窓越しの写真で測った
    const col=[];const C=(x0,x1,y0,y1,w)=>uv(loft(T,[y0,y1].map(y=>rrect(x1-x0,w*2,.006,3).map(([x,z])=>[x+(x0+x1)/2,y,z])),{cap:[true,true]}));col.push([C(1.150,1.478,floorY,1.000,.122)]);add(merge(T,col),N.grey,'計器盤の台の柱')
    const tr=[],tb=[];tr.push([...box(.092,.004,.150,1.540,.853,.010,.30),'#b7bcc1'],[...box(.130,.004,.150,1.512,.790,.010,.24),'#a9afb4']);tb.push([...box(.030,.055,.040,1.556,.775,.030),'#15181c'],[tube(T,[[1.482,.945,.030],[1.545,.925,.036],[1.572,.868,.036],[1.562,.802,.032]],.0055,24,8),null,'#0d0f11'],[tube(T,[[1.482,.885,.012],[1.530,.880,.020],[1.556,.850,.022],[1.558,.802,.026]],.0055,20,8),null,'#0d0f11']);add(merge(T,tr),N.steel,'柱の前の棚');add(merge(T,tb),N.mix,'柱の前の線')}

  // ── 機首の銀のじゃばら管。左の下窓越しの写真で測った
  {const p=new T.CatmullRomCurve3([[1.655,1.205,-.12],[1.668,1.160,-.12],[1.680,1.095,-.12],[1.682,1.020,-.12],[1.668,.940,-.12],[1.648,.858,-.12],[1.608,.776,-.12],[1.585,.735,-.12]].map(q=>V(...q))),n=184,m=22,R=[];for(let i=0;i<=n;i++){const t=i/n,c=p.getPointAt(t),d=p.getTangentAt(t),a=V(0,0,1),b=V().crossVectors(d,a).normalize(),k=i/8*Math.PI*2,r=.0395+.0032*Math.sin(k)+.0010*Math.sin(i*2.3);R.push(Array.from({length:m},(_,j)=>{const q=j/m*Math.PI*2,e=r+.0007*Math.sin(j*3.7+i*.9),u=Math.cos(q)*e,v=Math.sin(q)*e;return[c.x+b.x*u,c.y+b.y*u,c.z+v]}))}add(loft(T,R,{}),N.alu,'銀のじゃばら管')}

  // ── 右の前窓の内側に付いた黒い輪(吸盤形)と銀色の箱
  {const [a,b,c,z]=nrm(1.545,1.400,1),n=V(a,b,c),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),n),at=(d)=>[1.545-a*d,1.400-b*d,z-c*d],L=[],S=[],m=d=>new T.Matrix4().compose(V(...at(d)),q,V(1,1,1));L.push([new T.TorusGeometry(.0345,.0040,10,36).rotateX(Math.PI/2),m(.012)],[new T.CylinderGeometry(.0335,.0335,.0015,32),m(.0125)],[new T.CylinderGeometry(.0110,.0150,.0140,18),m(.021)]);const e=at(.030),bx=[1.508,1.362,z-.058];L.push([...cyl(e,[bx[0]+.004,bx[1]+.012,bx[2]+.016],.0055,10)]);add(merge(T,L),N.black,'前窓の内側の黒い輪');S.push([...box(.050,.052,.034,bx[0],bx[1],bx[2],-.25),'#d3d8dc']);add(merge(T,S),N.steel,'前窓の内側の銀色の箱');const D=[];for(const [u,v] of[[-.012,.006],[.012,.006],[0,-.014]])D.push([...box(.013,.008,.0365,bx[0]+u,bx[1]+v,bx[2],-.25),'#191c20']);add(merge(T,D),N.mix,'銀色の箱の穴')}

  // ── 右の扉の内側のベージュの板2枚。見えていない前側の端は書いていない所まで延ばさない
  {const L=[];for(const [x0,x1,y0,y1,r] of[[.262,.500,.868,1.146,.030],[.886,1.020,.856,1.000,.024]]){const O=rrect(x1-x0,y1-y0,r,6).map(([x,y])=>[x+(x0+x1)/2,y+(y0+y1)/2]),c=[(x0+x1)/2,(y0+y1)/2],P=(q,h)=>q.map(([x,y])=>[x,y,surf(x,y)-.030-h]),R=[P(O,0),P(O,.004),P(inset(O,.002),.006)];for(const k of[.75,.5,.25,.002])R.push(P(O.map(([x,y])=>[c[0]+(x-c[0])*k,c[1]+(y-c[1])*k]),.006));L.push([loft(T,R,{})])}add(merge(T,L),N.shade,'右の扉の内側の板')
    const x=t=>mix(.890,1.018,t),li=[];li.push([tube(T,[0,.25,.5,.75,1].map(t=>[x(t),.917,surf(x(t),.917)-.0375]),.0022,12,6)]);add(merge(T,li),N.steel,'右の扉の内側の細い線')}

  return G
}
// 写真に写っていた、計器盤に掛ける暗い布の覆い(2025年、大阪港バーティポートでの駐機中)
export function buildSd05Cover({T,mat}){
  const near=[[1.085,1.215],[1.135,1.390],[1.152,1.450],[1.160,1.535],[1.168,1.600],[1.190,1.612],[1.240,1.619],[1.300,1.628],[1.340,1.630],[1.362,1.620],[1.392,1.565],[1.430,1.462],[1.472,1.380],[1.516,1.255],[1.530,1.200]],R=[],n=24;for(let i=0;i<=n;i++){const t=i/n*2-1,e=Math.abs(t),z=t*.224;R.push(near.map(([x,y],j)=>{const u=smooth(1.48,1.60,y),k=1+.018*Math.sin(t*13+j*.8)*smooth(1.55,1.25,y);return[1.33+(x+(x<1.3?.050*u*smooth(.45,1,e):0)-1.33)*k,y-u*(.034*smooth(.45,1,e)+.004*Math.sin(t*8+x*20)),z*(1+.05*smooth(1.6,1.25,y))]}))}
  for(const e of[0,1]){const q=R[e?R.length-1:0],c=[0,0,0];q.forEach(p=>p.forEach((v,w)=>c[w]+=v/q.length));const s=e?1:-1,add=[[.985,.004],[.96,.005],[.5,.005],[.001,.005]].map(([k,d])=>q.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k,p[2]+s*d]));e?R.push(...add):R.unshift(...add.reverse())}
  const g=loft(T,R,{}),N=g.attributes.normal,w=near.length+1;for(let i=0;i<3;i++)for(let j=0;j<w;j++){N.setXYZ(i*w+j,0,0,-1);N.setXYZ((R.length-1-i)*w+j,0,0,1)}   // 平らな側面のふた
  const m=new T.Mesh(g,mat({color:'#1d2329',roughness:.95,side:T.DoubleSide},'MeshStandardMaterial'));m.name='室内_計器盤に掛けた布';return m
}
