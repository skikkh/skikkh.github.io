// 協会 4.004 / 8.008 / 12.012 / 20.020 / 24.024秒。方向と幅は三つのらせん柱から逆投影。
export function atriumDisplay(k){
  const {V,up,room,XY,center,basis,faceTo,along,curve,white,lit,metal,tau,
    B,G,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,hoop,print,arcText,rail,mobile}=k
  const n=mobile?24:40,ice=0xc1eaff,satin=0xd7d4ce,ink=0x292b34
  const points=path=>path.map(([x,z])=>V(x,0,z))
  const azure=0x7cc5e1
  // 自由観覧側からも白い枠越しに見える九面。67.801秒の導入画面、映像の切替は別記。
  const centerWall=room(322,323)
  const welcome=basis(centerWall.x,centerWall.z,-.241,-.971)
  box(welcome,0,1.77,-.342,5.113,3.507,.731,0xc9c0b5,6)
  for(const x of [-2.51,2.51])drum(welcome(x,0,-.345),.018,3.477,.368,0xb7afa2,6,18)
  box(welcome,0,1.673,.018,4.31,2.481,.083,ink)
  print('館名英',welcome,0,1.673,.062,4.214,2.376)
  for(const x of [-2.331,2.331])box(welcome,x,2.785,.031,.169,.294,.021,0x888175,6)
  block([welcome(-2.88,0,.04),welcome(2.88,0,.04),welcome(2.88,0,-.72),welcome(-2.88,0,-.72)])
  rail([welcome(-2.682,0,.743),welcome(-1.337,0,.743),welcome(.139,0,.743),welcome(1.721,0,.743),welcome(2.687,0,.743)],0x4e4949)
  // 209.809、230.030秒と来場記。大画面の裏に並ぶ4台を右から番号順に。
  const counter=welcome(0,0,-.72)
  const band=basis(counter.x,counter.z,-welcome.n.x,-welcome.n.z)
  box(band,0,.432,.141,5.691,.823,.362,0xbab3ab,6)
  box(band,0,.879,.251,5.731,.092,.598,white)
  box(band,0,2.707,.032,5.691,1.6,.271,0xc7c1bc,6)
  for(let j=1;j<=4;j++){
    const x=(2.5-j)*1.391
    for(const s of [-1,1]){
      box(band,x+s*.582,1.421,.041,.221,1.019,.256,0xd1cec6,6)
      box(band,x+s*.691,2.695,.174,.013,1.568,.021,0x807974)
    }
    box(band,x,1.51,-.034,.934,.811,.07,0xb4b5b0,6)
    box(band,x,1.894,.001,.933,.032,.259,0xffffe6,lit)
    box(band,x,1.159,.122,.954,.465,.149,0xc6c2bd,6)
    box(band,x-.158,1.172,.211,.212,.369,.035,0xa6cdef,lit)
    print('発行中',band,x-.158,1.172,.23,.203,.356)
    box(band,x+.189,1.259,.204,.062,.091,.025,0x302f2e)
    print('読取',band,x+.189,1.333,.218,.214,.04)
    box(band,x+.189,1.093,.213,.081,.095,.039,0x25262c)
    box(band,x+.189,1.059,.268,.122,.026,.109,white)
    B.quad(band(x+.167,1.126,.234),band(x+.211,1.126,.234),band(x+.209,1.076,.309),band(x+.168,1.076,.309),0x498ac3)
    print('発行機',band,x-.105,2.314,.174,.819,.228)
    print('発行'+j,band,x+.447,2.313,.175,.163,.254)
    box(band,x,2.107,.173,1.381,.008,.017,0x77716b)
  }
  block([band(-2.85,0,-.201),band(2.85,0,-.201),band(2.85,0,.545),band(-2.85,0,.545)])
  // 入口側の白いトラスと Reborn Gate。中央の通路は開放し、両端だけを塞ぐ。
  const gate=faceTo(room(304,286),room(307,325))
  for(const s of [-1,1]){
    const y=s*2.68
    for(const u of [-.21,.21])for(const z of [-.206,.206])
      rod(gate(y+u,.018,z),gate(y+u,3.943,z),.022,white,0,5)
    for(let j=0;j<7;j++){
      const a=.016+.559*j
      rod(gate(y-.21,a,.206),gate(y+.21,a,.206),.014,white)
      for(const z of [-1,1])rod(gate(y+.209*z,a,.206),gate(y-.209*z,a+.559,.206),.012,white,0)
    }
    disk(gate(y,0),.319)
  }
  for(const z of [-.206,.206]){
    for(const h of [3.398,3.94])rod(gate(-2.897,h,z),gate(2.897,h,z),.019,white,0)
    for(let i=0;i<12;i++){
      const h=i%2?3.398:3.94
      rod(gate(-2.896+.483*i,h,z),gate(-2.896+.483*(i+1),7.338-h,z),.016,white,0)
    }
  }
  box(gate,0,3.342,.207,2.61,.411,.041,white)
  print('発行ゲート',gate,0,3.342,.23,2.554,.36)
  // 床の淡青と濃青の蛇行は独立した平面。上に拡散口と金属の見切り。
  const stripe=curve(points([[343.86,-217.49],[345.75,-218.37],[348.21,-218.86],[350.42,-220.15],[352,-220.13],[354.69,-219.86],[356.76,-218.91],[356.97,-216.91],[355.82,-214.72],[353.16,-213.33],[348.28,-212.47],[345.16,-213.62],[343.66,-215.54]]),true,6)
  plate(stripe,.0215,0xe4e6df)
  const water=(p,w,c,h)=>{
    let last
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+p.length-1)%p.length],d=p[(i+1)%p.length]
      const t=V(d.z-b.z,0,b.x-d.x).normalize()
      const l=up(a,h).addScaledVector(t,w(i/p.length)),r=up(a,h).addScaledVector(t,-w(i/p.length))
      if(last)B.quad(...last,r,l,c)
      last=[l,r]
    }
  }
  const ribbon=curve(points([[344.37,-214.74],[347.09,-215.31],[348.14,-216.42],[350.68,-216.59],[352.48,-218.78],[354.84,-219.22],[356.07,-218.72],[356.53,-217.07],[355.77,-215.04],[354.38,-214.52]]),false,8)
  water(ribbon,t=>.96-.26*Math.cos(tau*t*2),0xb7e4ec,.023)
  water(ribbon,t=>.49-.22*Math.cos(tau*t*2),azure,.0242)
  const ribbon2=curve(points([[344.14,-219.12],[345.47,-218.87],[347.34,-219.16],[349.28,-220.21],[350.85,-221.6],[351.58,-223.35]]),false,6)
  water(ribbon2,()=>.7,0xc4e7ed,.024)
  water(ribbon2,()=>.366,azure,.025)
  for(const [x,z] of [[352.18,-218.25],[351.14,-217.15],[349.98,-216.00],[346.86,-216.89],[345.81,-218.02]]){
    const p=V(x,0,z)
    drum(p,.025,.005,.136,0xb7b0a6,6,16)
    for(let i=0;i<16;i++){
      const a=i*tau/16
      rod(V(x+.038*Math.cos(a),.031,z+.038*Math.sin(a)),V(x+.115*Math.cos(a),.031,z+.115*Math.sin(a)),.004,0x686258,0,4)
    }
  }
  function platform(contour,base,steps){
    const a=curve(points(contour),true,5)
    const c=a.reduce((b,p)=>b.add(p),V(0,0,0)).divideScalar(a.length)
    for(let i=0;i<steps;i++){
      const ring=a.map(p=>center(p,c,.062*i))
      slab(ring,base+i*.118,base+(i+1)*.118,white)
      if(!i){
        wall(ring,.028,base,ice,lit,true)
        block(ring)
      }
    }
  }
  platform([[348.36,-216.14],[349.67,-216.3],[351.02,-215.92],[352.42,-217.68],[354.34,-218.49],[356.2,-217.3],[355.28,-215.14],[352.27,-214.51],[349.51,-214.38],[348.25,-214.68]],.087,2)
  platform([[345.94,-219.94],[347.12,-219.46],[349.54,-220.64],[350.67,-222.48],[349.74,-223.39],[348.25,-222.02],[347.22,-221.01]],.088,3)
  // 生きる心臓モデル。横へ膨らむ三つの裾と上縁、縦長の開口。内部は静止時。
  const life=basis(354.09,-216.351,-.45,-.89)
  const profile=[[.323,1.51],[.41,1.43],[.62,1.19],[1.07,.971],[1.69,.808],[2.13,.795],[2.55,.823],[2.93,.943],[3.18,1.12],[3.34,1.28]]
  const pt=(i,j)=>{
    const [h,r]=profile[j],a=i*tau/n
    const edge=(j===9?.19:j===8?.093:0)
    const lobe=Math.cos(3*a+.45)
    const radius=r*(1+(.032+.16*(Math.abs(j-4.5)/4.5)**2)*lobe)
    return life(Math.sin(a)*radius,h+lobe*edge,Math.cos(a)*radius)
  }
  for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
    B.quad(pt(i,j-1),pt(i+1,j-1),pt(i+1,j),pt(i,j),white)
    if(j===9)B.index.push(B.pt(life(0,3.18),white),B.pt(pt(i,j),white),B.pt(pt(i+1,j),white))
  }
  function oval(at,x,h,z,w,r,c,key=0){
    const p=i=>at(x+w*Math.cos(tau*i/n),h+r*Math.sin(tau*i/n),z)
    const o=B.pt(at(x,h,z),c,key)
    for(let i=0;i<n;i++)B.index.push(o,B.pt(p(i),c,key),B.pt(p(i+1),c,key))
  }
  // 傾斜して裾で広がる覗き窓。縁に沿って内側の濃い面を別に持つ。
  for(let i=0;i<n;i++){
    const edge=(i,r)=>{
      const a=i*tau/n,y=1.75+r*1.11*Math.sin(a)
      return life(.37*r*Math.cos(a)+.077*(y-1.8),y,.904+.18*(y-1.99)**2)
    }
    B.quad(edge(i,1.05),edge(i+1,1.05),edge(i+1,1),edge(i,1),0x535467,metal)
    B.index.push(B.pt(life(0,1.75,.899),0x311e39),B.pt(edge(i,1),0x37223e),B.pt(edge(i+1,1),0x362744))
  }
  for(const [x,h,r,a] of [[-.059,1.74,.148,.238],[.073,1.83,.119,.155],[-.052,1.963,.113,.089]]){
    for(let j=0;j<9;j++){
      const v=j/9,w=(j+1)/9
      const b=t=>Math.max(.0016,r*Math.sqrt(Math.max(0,1-(2*t-1)**2)))
      rod(life(x,h+(v-.5)*a*2,1.004),life(x,h+(w-.5)*a*2,1.004),b(v),j>5?0x9d424c:0x722237,2,12,b(w))
    }
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6
    drum(life(1.64*Math.cos(a),.324,1.59*Math.sin(a)),.324,.032,.059,0xc6c1be,6)
  }
  const display=basis(351.316,-214.706,.09,-1)
  for(let j=0;j<3;j++)drum(display(0,0),.323+.112*j,.112,1.06-.133*j,white)
  box(display,0,1.714,0,1.354,2.144,.177,white)
  box(display,0,1.823,.09,1.086,1.82,.056,0x2d3645)
  print('心臓',display,0,1.823,.122,1.073,1.805)
  // 3面の心筋シートのケース。目盛り付きの台と透明カバー、下向きの観察機器。
  const c=V(349.082,0,-215.441),base=Math.atan2(.683,-1.22)
  for(const [y,r,h] of [[.324,.85,.128],[.452,.918,.116],[.568,.988,.125],[.693,1.078,.13]])drum(c,y,h,r,white)
  drum(c,.823,.075,1.116,white)
  hoop(c,3.405,1.005,.071,white,0)
  hoop(c,3.378,.953,.018,ice,lit)
  for(let j=0;j<3;j++){
    const a=base+j*tau/3,at=basis(c.x,c.z,Math.sin(a),Math.cos(a))
    box(at,0,2.103,.194,.625,2.421,.367,white)
    box(at,0,3.356,.514,.129,.097,.945,white)
    drum(at(0,0,.827),3.294,.026,.063,0x99a5a8,6,10)
    drum(at(0,0,.827),3.289,.006,.046,ice,lit,10)
    box(at,0,2.376,.389,.461,1.277,.033,ice,lit)
    print('心筋',at,0,2.376,.409,.461,1.271)
    box(at,0,1.526,.637,.461,.025,.466,white)
    box(at,0,1.216,.402,.451,.618,.055,white)
    drum(at(0,0,.663),1.42,.094,.038,ink,6,12)
    drum(at(0,0,.663),1.394,.04,.028,0x201a27,6,12)
    for(const s of [-.228,.228])G.sheet(at(s,0,.418),at(s,0,.864),.898,1.516,0xa2c8cf,0,.102)
    G.sheet(at(-.228,0,.864),at(.228,0,.864),.898,1.516,0xa2c8cf,0,.073)
    drum(at(0,0,.663),.9,.006,.121,ice,lit)
    drum(at(0,0,.663),.906,.008,.063,0xd2636a)
    drum(at(0,0,.663),.914,.006,.038,0xea9896)
    box(at,0,1.64,.562,.331,.208,.008,white)
    print('観察',at,0,1.64,.568,.329,.201)
    print('観察',at,0,.901,.989,.273,.151,Math.PI/2)
    const table=basis(c.x,c.z,Math.sin(a+tau/6),Math.cos(a+tau/6))
    print('台の説明',table,0,.901,.831,.812,.227,Math.PI/2)
  }
  // 見出しは半円の形状に合わせて切り出した組版。文字板の端も厚みを持つ。
  function arch(at,w,h,b,colour){
    const p=(i,d)=>at(w*Math.cos(Math.PI*i/n),b+h*Math.sin(Math.PI*i/n),d)
    for(let i=0;i<n;i++){
      B.quad(p(i,0),p(i+1,0),p(i+1,-.133),p(i,-.133),satin)
      for(const v of [0,-.133])B.index.push(B.pt(at(0,b,v),colour),B.pt(p(i,v),colour),B.pt(p(i+1,v),colour))
    }
    line(at(-w,0),at(w,0),.286)
  }
  const body=basis(345.91,-215.233,1.317,-1.208)
  arch(body,2.354,2.77,.021,0xf5f7f5)
  arcText('からだ',body,2.04,.596,1.206,.189)
  oval(body,0,2.021,.016,.492,.275,0x274f9c,lit)
  oval(body,0,2.021,.021,.47,.256,0x538fd6,lit)
  const circles=[[-1.635,1.74,.094],[-1.813,1.53,.106],[-1.523,1.53,.116],[-1.862,1.253,.099],[-1.624,1.253,.154],[-1.238,1.29,.162],[-1.028,1.562,.103],[-.935,1.28,.108],[-.492,1.59,.104],[-.211,1.602,.108],[.079,1.589,.113],[-.49,1.31,.101],[-.161,1.322,.158],[.15,1.28,.108],[.339,1.45,.113],[.627,1.557,.104],[.549,1.29,.108]]
  for(const [i,[x,y,r]] of circles.entries()){
    const col=[0x292127,0x111721,0x273138,0x4c3426,0x162335,0x2c2130,0x444034,0x534c4f,0x38594e,0x253133,0x514430,0x173053,0x225488][i%13]
    rod(body(x,y,0),body(x,y,.018),r+.015,0xd4d2c7,6,14)
    oval(body,x,y,.019,r,r,col)
    for(let j=0;j<8;j++){
      const a=j*2.4,l=Math.sqrt(j/9)*r
      oval(body,x+l*Math.sin(a),y+l*Math.cos(a),.0204,.012,.008,col+0x1c1810)
    }
  }
  print('外胚葉',body,-1.22,1.592,.012,.32,.22)
  print('中胚葉',body,-.746,1.592,.012,.226,.21)
  print('内胚葉',body,.474,1.687,.012,.316,.156)
  box(body,1.24,1.372,.014,.574,1.02,.042,ink)
  print('医療',body,1.24,1.372,.039,.558,1.002)
  const genes=basis(347.685,-220.964,1.04,1.782)
  arch(genes,1.788,1.94,.899,white)
  k.archPaper('山中',genes,1.783,1.934,.899)
  drum(genes(0,0,.17),.441,.195,1.27,white)
  drum(genes(0,0,.17),.636,.17,1.36,white)
  drum(genes(0,0,.17),.806,.096,1.508,white)
  print('実験',genes,0,.905,.723,1.42,.881,Math.PI/2)
  for(const s of [-1,1]){
    box(genes,1.071*s,.951,.837,.393,.108,.31,white)
    box(genes,1.071*s,1.008,.837,.279,.015,.221,0x20232c)
  }
  for(const [x,z] of [[346.455,-219.859],[349.126,-221.882]]){
    const p=V(x,0,z),a=faceTo(p,genes(0,2,0))
    rod(up(p,.042),up(p,3.612),.022,white)
    rod(a(-.41,3.612),a(.41,3.612),.021,white)
    for(const s of [-1,1]){
      const t=a(s*.37,3.612),b=center(t,genes(0,1.5,0),.067)
      rod(t,b,.052,white,0,9)
      rod(b,center(t,genes(0,1.5,0),.072),.043,0xfffcef,lit,9)
    }
  }
  const skeleton=basis(344.305,-219.855,1,.02)
  for(const i of [-1,1]){
    box(skeleton,.55*i,1.289,0,1.105,2.54,.13,0xe5edf6)
    print(i===-1?'未来':'現在',skeleton,.55*i,1.294,.068,1.054,2.436)
  }
  line(skeleton(-1.12,0),skeleton(1.12,0),.25)
  const tablet=basis(350.062,-221.798,.93,.366)
  box(tablet,0,1.567,.028,2.575,2.282,.252,white)
  print('未来医療',tablet,0,1.845,.158,2.366,1.377)
  box(tablet,.08,1.986,.181,1.303,.037,.045,0xb2aca1,6)
  box(tablet,.08,1.961,.18,1.264,.012,.043,0xf8fbff,lit)
  line(tablet(-1.26,0),tablet(1.26,0),.367)
  // 白い格子は白壁ではなく透ける枠。手前の折れと奥側の2列を分離する。
  const ribs=points([[344.081,-216.667],[346.636,-213.055],[348.11,-212.723],[349.923,-213.06],[350.517,-215.695]])
  for(let j=1;j<ribs.length;j++){
    const a=ribs[j-1],b=ribs[j],count=Math.round(a.distanceTo(b)/.57)
    const q=(u,v)=>up(center(a,b,u/count),.025+v*.534)
    line(a,b,.24)
    for(let i=0;i<=count;i++)for(let h=0;h<=6;h++){
      if(h<6)rod(q(i,h),q(i,h+1),.014,white,0,5)
      if(i<count)rod(q(i,h),q(i+1,h),.014,white,0,5)
      if(i<count&&h<6)rod(q(i,h+(i+h)%2),q(i+1,h+1-(i+h)%2),.012,white,0,5)
      if(!mobile)drum(q(i,h),q(i,h).y-.022,.044,.026,white,0,6)
    }
  }
  rail(points([[347.798,-217.124],[349.284,-217.921],[350.87,-218.308],[351.079,-220.193],[351.805,-220.967],[352.26,-221.301]]),0x544e4a)
  for(const [x,z,nx,nz,id] of [[350.29,-215.966,-.4,-1,'観察'],[351.769,-220.511,.74,.6,'観察'],[345,-218.297,1,.1,'出口'],[346.956,-219.053,.16,1,'実験']]){
    const at=basis(x,z,nx,nz)
    drum(at(0,0),.024,.026,.193,0xb8b1a2,6,16)
    rod(at(0,.046),at(0,.989),.011,0x989184,6)
    box(at,0,1.01,0,.466,.285,.026,white)
    print(id,at,0,1.01,.016,.458,.28)
    disk(at(0,0),.141)
  }
  // ミライ人間洗濯機。台・本体・開いた透明フードと白い側枠を分ける。
  const unit=basis(348.83,-225.46,.857,-.516)
  drum(unit(0,0),.017,.567,1.386,white)
  hoop(unit(0,0),.587,1.377,.017,ice,lit)
  disk(unit(0,0),1.39)
  function shell(pts,width,c){
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,h]=pts[i]
      B.quad(unit(x,y,width),unit(u,h,width),unit(u,h,-width),unit(x,y,-width),c)
    }
    for(const z of [width,-width])for(const t of TShape(pts))B.index.push(...t.map(j=>B.pt(unit(...pts[j],z),c)))
  }
  function TShape(pts){return Array.from({length:pts.length-3},(_,i)=>[0,i+1,i+2])}
  shell([[-1,.64],[-1.04,.835],[-.981,.914],[-.398,.886],[.041,.927],[.34,1.052],[.716,1.529],[.98,1.532],[1.11,1.295],[1.116,.889],[.99,.636],[-1,.64]],.39,0xdfe3e8)
  const lip=[[-1.056,.95],[-.696,.899],[-.112,.924],[.303,1.071],[.706,1.51],[.99,1.54]]
  for(const v of [-.406,.406])for(let j=1;j<lip.length;j++)rod(unit(...lip[j-1],v),unit(...lip[j],v),.019,ink,6)
  const hood=curve([[.94,1.53],[.91,1.88],[.633,2.357],[.247,2.668],[-.117,2.68],[-.438,2.325]].map(([x,y])=>V(x,y,0)),false,4)
  for(let j=1;j<hood.length;j++){
    const f=(i,s)=>unit(hood[i].x,hood[i].y,s)
    for(const s of [-1,1]){
      rod(f(j-1,.382*s),f(j,.382*s),.048,white,0,8)
      rod(f(j-1,.33*s),f(j,.33*s),.03,ink,6)
    }
    G.quad(f(j-1,.308),f(j,.308),f(j,-.308),f(j-1,-.308),0x526677,0,.44)
  }
  for(const p of [hood[0],hood.at(-1)])rod(unit(p.x,p.y,-.394),unit(p.x,p.y,.394),.045,ink,6)
  for(const z of [-.411,.411])rod(unit(.896,1.19,z),unit(.896,1.19,z+.012),.231,white,6,20)
  box(unit,-.765,1.424,-1.243,5.86,2.78,.094,white)
  print('洗濯機',unit,-.765,2.335,-1.192,5.78,.932)
  print('年表',unit,-.765,.96,-1.192,5.78,1.798)
  line(unit(-3.67,0,-1.243),unit(2.166,0,-1.243),.278)
  for(const q of [-1.538,1.52]){
    drum(unit(q,0,.356),.017,1.012,.28,white)
    drum(unit(q,0,.356),1.029,.062,.143,0x817d71,2)
    disk(unit(q,0,.356),.27)
  }
  rail([[-2.306,-.14],[-1.828,1.457],[-.402,1.99],[1.27,1.761],[2.031,.895],[2.067,-.911]].map(([u,v])=>unit(u,0,v)),0x98121d)
}
