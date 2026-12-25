// 協会 4.004 / 8.008 / 12.012 / 20.020 / 24.024秒。方向と幅は三つのらせん柱から逆投影。
import {bandReader,cells,halo,washer} from './osaka-detail.js'
import {fittings,signs,letter,lines,flat,round} from './osaka-visit.js'
export function atriumDisplay(k){
  const {V,up,room,XY,center,basis,faceTo,along,curve,white,lit,metal,tau,
    B,G,line,fence,block,disk,floor,box,plate,wall,slab,rod,drum,hoop,print,arcText,rail,mobile}=k
  const n=mobile?24:40,ice=0xc1eaff,satin=0xd7d4ce,ink=0x292b34
  const points=path=>path.map(([x,z])=>V(x,0,z))
  const azure=0x99c9dd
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
  box(band,0,2.707,.032,5.691,1.6,.271,0xd6d2ca,2)
  for(let j=1;j<=4;j++){
    const x=(2.5-j)*1.391
    for(const s of [-1,1]){
      box(band,x+s*.582,1.421,.041,.221,1.019,.256,0xcac9c4,2)
      box(band,x+s*.691,2.695,.174,.013,1.568,.021,0x918d85)
    }
    box(band,x,1.891,.095,.932,.031,.165,0xe1f8ff,lit)
    bandReader(k,band,x)
    print('発行機',band,x-.105,2.314,.174,.819,.228)
    print('発行'+j,band,x+.447,2.313,.175,.163,.254)
    box(band,x,2.107,.173,1.381,.006,.017,0x77716b)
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
  water(ribbon,t=>.96-.26*Math.cos(tau*t*2),0xc4dde4,.023)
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
      const lip=ring.map(p=>center(p,c,-.005))
      wall(lip,base+(i+1)*.118-.016,base+(i+1)*.118,0xfffdf9,lit,true)
      if(!i){
        wall(ring,.028,base,ice,lit,true)
        block(ring)
      }
    }
  }
  platform([[348.36,-216.14],[349.67,-216.3],[351.02,-215.92],[352.42,-217.68],[354.34,-218.49],[356.2,-217.3],[355.28,-215.14],[352.27,-214.51],[349.51,-214.38],[348.25,-214.68]],.087,2)
  platform([[345.94,-219.94],[347.12,-219.46],[349.54,-220.64],[350.67,-222.48],[349.74,-223.39],[348.25,-222.02],[347.22,-221.01]],.088,3)
  // 生きる心臓モデル。横へ膨らむ三つの裾と上縁、縦長の開口。内部は静止時。
  const life=basis(354.09,-216.351,-.218,-.976)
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
  // 縦窓を囲む薄い返し、上段の暖色・下段の青い点模様とその手前の反射を分ける。
  const edge=(i,r)=>{
    const a=i*tau/n,y=1.79+r*1.043*Math.sin(a)
    return life(.273*r*Math.cos(a)+.076*(y-1.8),y,.931+.224*(y-1.94)**2)
  }
  const mid=life(0,1.79,.929)
  for(let i=0;i<n;i++){
    const a=edge(i,1),b=edge(i+1,1)
    B.quad(edge(i,1.113),edge(i+1,1.113),b,a,0xae8c96,metal)
    B.quad(edge(i,1.138),edge(i+1,1.138),edge(i+1,1.113),edge(i,1.113),0xe4ced0)
    const key=i<n/2?0x673d43:0x43577d
    B.index.push(B.pt(mid,0x33121e),B.pt(a,key),B.pt(b,key))
    G.index.push(G.pt(life(0,1.79,1.174),0x814c53,0,.142),G.pt(a,0xb2b8c7,0,.261),G.pt(b,0xb2b8c7,0,.261))
  }
  for(let j=-18;j<18;j++){
    const y=1.79+j*.054
    for(let i=-6;i<=6;i++){
      if(mobile&&(i%2||j%2))continue
      const x=.039*(i+.46*(j%2))
      if((x/.253)**2+((y-1.79)/1.02)**2>.932)continue
      const z=.937+.274*Math.abs(y-1.79)*(y<1.79?1.28:.785)
      const d=x+.076*(y-1.8),r=.004
      B.quad(life(d-r,y-r,z),life(d+r,y-r,z),life(d+r,y+r,z),life(d-r,y+r,z),j>0?0xae8788:0x8799bb,2)
    }
  }
  // 静止中の模型。血管の曲率は見える外形による近似、拍動周期は仮定しない。
  const muscle=[[-.037,1.786,.114,.182],[.036,1.86,.094,.136],[-.072,1.933,.081,.076]]
  for(const [x,h,r,a] of muscle){
    for(let j=0;j<10;j++){
      const v=j/10,w=(j+1)/10
      const b=t=>Math.max(.002,r*Math.sqrt(Math.max(0,1-(2*t-1)**2)))
      const q=t=>life(x+.051*(t-.5),h+(t-.5)*a*2,1.035)
      rod(q(v),q(w),b(v),j>5?0xa74946:0x732934,2,12,b(w))
    }
  }
  for(const [pts,r,col] of [
    [[[-.039,1.961],[.012,2.033],[.069,2.005],[.066,1.953]],.017,0x9d4140],
    [[[.083,1.918],[.018,1.908],[-.023,1.868],[-.05,1.808],[-.082,1.746]],.005,0xdd9993],
    [[[-.015,1.873],[.018,1.86],[.033,1.831]],.004,0xbd6868]
  ]){
    const path=curve(pts.map(([x,h])=>life(x,h,1.142)),false,4)
    for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,col,2,6)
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
  for(const [y,r] of [[.446,.854],[.56,.922],[.683,.992],[.812,1.085],[.878,1.119]]){
    drum(c,y,.01,r,0xf8fcff,lit,36)
  }
  halo(k,c)
  for(let j=0;j<3;j++){
    const a=base+j*tau/3,at=basis(c.x,c.z,Math.sin(a),Math.cos(a))
    box(at,0,2.103,.194,.625,2.421,.367,white)
    box(at,0,3.356,.514,.129,.097,.945,white)
    drum(at(0,0,.827),3.294,.026,.063,0x99a5a8,6,10)
    drum(at(0,0,.827),3.289,.006,.046,ice,lit,10)
    box(at,0,2.376,.389,.461,1.277,.033,ice,lit)
    print('心筋',at,0,2.376,.409,.461,1.271)
    box(at,0,1.526,.637,.493,.015,.467,white,lit)
    box(at,0,1.532,.867,.493,.005,.007,0xcddee0,metal)
    box(at,0,1.207,.421,.447,.622,.009,0xfffcf2,lit)
    box(at,0,1.216,.402,.451,.618,.055,white)
    drum(at(0,0,.663),1.42,.094,.038,ink,6,12)
    drum(at(0,0,.663),1.394,.04,.028,0x201a27,6,12)
    for(const h of [1.399,1.418,1.434,1.481])drum(at(0,0,.663),h,.005,.037,0x616369,2,14)
    drum(at(0,0,.663),1.389,.009,.021,0x203550,2,14)
    for(const h of [.904,.92])hoop(at(0,0,.663),h,.122,.004,0xd5eff0,2,18)
    for(const side of [-.228,.228])rod(at(side,.898,.864),at(side,1.527,.864),.0028,0xc6e1df,metal,5)
    for(const s of [-.228,.228])G.sheet(at(s,0,.418),at(s,0,.864),.898,1.516,0xa2c8cf,0,.102)
    G.sheet(at(-.228,0,.864),at(.228,0,.864),.898,1.516,0xa2c8cf,0,.073)
    drum(at(0,0,.663),.9,.006,.121,ice,lit)
    drum(at(0,0,.663),.906,.008,.063,0xd2636a)
    drum(at(0,0,.663),.914,.006,.038,0xea9896)
    box(at,0,1.64,.562,.333,.211,.008,white)
    G.sheet(at(-.17,0,.571),at(.17,0,.571),1.533,1.752,0xc7dde6,0,.078)
    box(at,0,1.537,.563,.338,.01,.055,0xf1ede9,metal)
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
  arch(body,2.354,2.588,.021,0xf9faf8)
  arcText('からだ',body,2.086,.387,1.18,.151)
  oval(body,0,2.021,.016,.521,.287,0x537492,2)
  // 青い楕円窓の外周と中央の拡散光を連続させる。
  const o=B.pt(body(0,2.021,.052),0x89c6fc,lit)
  const circle=[]
  for(let i=0;i<n;i++){
    const t=i*tau/n,s=Math.sin(t),u=.5-.5*s
    const col=(Math.round(104+42*u)<<16)|(Math.round(167+30*u)<<8)|248
    circle.push(B.pt(body(.514*Math.cos(t),2.021+.28*s,.023),col,lit))
  }
  for(let i=0;i<n;i++)B.index.push(o,circle[i],circle[(i+1)%n])
  cells(k,body)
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
  washer(k,unit)
  // 壁画の折れは年号と富士山の向きに合わせる。背面側へ膨らむ曲面。
  const turn=x=>-1.516+Math.pow((x+.72)/2.96,2)*.442
  const N=mobile?12:24
  let prev
  for(let i=0;i<=N;i++){
    const x=-3.695+i*5.86/N
    const front=unit(x,0,turn(x))
    if(prev){
      const seg=along(prev,front),w=prev.distanceTo(front)
      box(seg,0,1.424,-.052,w+.004,2.78,.094,white)
      print('洗濯機',seg,0,2.335,.003,w+.001,.932,0,(i-1)/N,i/N)
      print('年表',seg,0,.96,.003,w+.001,1.798,0,(i-1)/N,i/N)
      line(prev,front,.278)
    }
    prev=front
  }
  print('二〇五〇',unit,-.815,1.737,turn(-.815)+.016,.314,.14)
  rail([[-2.306,-.14],[-1.828,1.457],[-.402,1.99],[1.27,1.761],[2.031,.895],[2.067,-.911]].map(([u,v])=>unit(u,0,v)),0x98121d)
}
// 1階北「ミライの都市」。協会160〜188秒の7地点から足元を読み、設計者1階図の壁と公式館内図の区画に合わせた。
const G0=.016
export function futureCity(k){
  const {V,up,along,curve,white,lit,wood,tau,B,G,line,block,floor,box,plate,wall,rod,drum,hoop,print,put,mural,rail,disk,mobile}=k
  const {P,N,look,tower,island,ball,partition,near,arc,on,track}=fittings(k)
  const L=a=>a.map(q=>N(...q)),ink=0x222429,stone=0x7f7e80,dim=0x2b2a2d
  const fill=(c,x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
  const wash=(c,w,h,...tones)=>{const g=c.createLinearGradient(0,0,w,h);tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t));c.fillStyle=g;c.fillRect(0,0,w,h)}
  const rename=(o,p,q)=>{const {[p]:v,...r}=o;return {...r,[q]:v}}
  const a=k.art({
    ...signs('病',['街のネオホスピタル'],'SBIホールディングス株式会社',5),
    ...rename(signs('学',['時空をこえる学び場'],'東京書籍株式会社'),'学幕','学板'),
    ...signs('模',['空からひろがる都市'],'株式会社竹中工務店'),
    ...signs('移',['ニューモビリティ・','ニューライフ'],'大阪市高速電気軌道株式会社',6),
    ...signs('肉',['家庭で作る','霜降り肉'],'主催者展示',5),
    ...signs('磁',['磁力で','健やかに暮らす'],'株式会社コラントッテ'),
    ...rename(signs('街',['みんな暮らしの街'],'全日本不動産協会',5),'街幕','街板'),
    ...signs('居',['ネオライフスタイル','LDK'],'エア・ウォーター株式会社'),
    ...signs('細',['細胞デザイン','ステーション'],'ロート製薬株式会社'),
    // 投影の色の流れと枠だけを残す。来場者の描いた線画と人物の記号は写さない。
    学幕:[420,132,(c,w,h)=>{flat(c,w,h,'#e3e1dc');round(c,3,3,w-6,h-6,12);c.save();c.clip();wash(c,w,h,'#5fa0ea','#76cf93','#6f9af0','#8f8fee','#67b4ea','#7fd49a','#6d8df0');c.restore()}],
    箱西:[330,170,(c,w,h)=>{
      flat(c,w,h,'#d9cdf5');fill(c,16,30,w-32,h-46,'#8aa7f2');const g=c.createLinearGradient(0,30,0,h);g.addColorStop(0,'#a9b4f6');g.addColorStop(1,'#5f94ee');c.fillStyle=g;c.fillRect(16,30,w-32,h-46)
      for(let i=0;i<11;i++){c.fillStyle=['#e58ab6','#7ad0e8','#c7a0f0'][i%3];c.beginPath();c.arc(110+(i*47)%190,52+(i*31)%78,2+i%3,0,tau);c.fill()}
    }],
    箱南:[210,170,(c,w,h)=>{flat(c,w,h,'#d3c4f4');letter(c,'MIRAI',w*.62,20,14,'#4a3f8a',700);lines(c,22,34,w-44,7,8,'#6d62a8');wash2(c,20,96,w-40,60)}],
    円幕:[190,150,(c,w,h)=>{wash(c,h,w,'#b9d3ea','#e2edf4','#cfdfea');fill(c,0,112,w,38,'#e9edf0');round(c,96,40,66,52,3,'#eef4f8');lines(c,104,52,50,3,9,'#8fa7bd')}],
    窓景:[150,82,(c,w,h)=>{wash(c,w,h,'#4f9fe4','#a8d4f2');for(let i=0;i<22;i++)fill(c,i*7,h-14-(i*37)%26,6,60,['#3f6f9c','#5f8fb4','#7fb07a'][i%3])}],
    棚画:[120,60,(c,w,h)=>{flat(c,w,h,'#bfe3ea');fill(c,0,34,w,26,'#8fcf7f');round(c,18,16,34,26,3,'#f0d9b0');round(c,66,12,38,30,3,'#e7eef4')}],
    病棚:[330,176,(c,w,h)=>{
      flat(c,w,h,'#cfd2d5')
      for(const [x,y,l,m]of [[12,10,48,38],[66,10,48,38],[120,10,96,38]]){fill(c,x,y,l,m,'#fdfdfb');for(let i=0;i<l/11;i++)fill(c,x+4+i*11,y+14+(i*5)%7,7,24-(i*5)%7,['#c9a27f','#7c8f6e','#8b94a3','#d9d3c5'][i%4])}
      c.fillStyle='#fbf3e6';c.beginPath();c.arc(36,78,16,0,tau);c.fill();fill(c,62,58,68,42,'#2f62b4');lines(c,70,68,50,3,9,'#cfe0f4');fill(c,132,58,84,42,'#9fc0d8');fill(c,146,80,54,12,'#d8b69a')
      fill(c,12,110,48,32,'#fdfdfb');fill(c,66,110,150,32,'#fdfdfb');for(let i=0;i<9;i++)round(c,72+i*16,118,10,18,3,['#e6b0bd','#f0d9a0','#b7d4a8'][i%3])
      fill(c,234,56,88,48,'#14181f');fill(c,240,62,34,22,'#8fb6cf');lines(c,282,64,32,5,7,'#4f86a8')
    }],
    病盤:[80,130,(c,w,h)=>{flat(c,w,h,'#1d2430');fill(c,6,10,w-12,22,'#2f4f9a');lines(c,10,15,w-20,3,5,'#9fc4ee');c.strokeStyle='#5aa9cf';c.lineWidth=1.4;c.strokeRect(8,40,30,34);c.strokeRect(8,86,30,20);c.strokeRect(43,86,30,20);lines(c,44,46,28,4,7,'#8fb3d6')}],
    研究室:[430,150,(c,w,h)=>{
      wash(c,w,h,'#4fb0c6','#8fd6dc','#3f93b4');for(let i=0;i<7;i++){fill(c,14+i*61,24,40,62,'rgba(230,248,250,.55)');fill(c,20+i*61,92,30,8,'#e9f6f7')}
      fill(c,0,112,w,38,'#2c5f86');for(const x of [118,262])fill(c,x,0,12,h,'#123149');fill(c,92,36,18,26,'#d84f93')
    }],
    肉表:[110,90,(c,w,h)=>{flat(c,w,h,'#15161a');letter(c,'実物培養肉展示中',w/2,15,10,'#f1ece4',700);lines(c,22,25,w-44,1,6,'#b7b2aa');wash2(c,2,33,w-4,h-35,'#8fd4f0','#c4ecf6');for(const [x,t]of [[31,'#6f86c9'],[78,'#63bd58']]){c.fillStyle=t;c.beginPath();c.arc(x,60,14,0,tau);c.fill()}lines(c,16,79,30,2,4,'#4d6f86');lines(c,63,79,30,2,4,'#4d6f86')}],
    肉量:[104,60,(c,w,h)=>{flat(c,w,h,'#0c1012');c.strokeStyle='#4fc7b8';c.lineWidth=.9;c.strokeRect(6,6,w-12,h-12);letter(c,'サイズは？',w/2,14,6,'#7fe0d2',600);c.fillStyle='#d9628a';c.beginPath();c.ellipse(w/2,27,9,5,0,0,tau);c.fill();letter(c,'100g',w/2,39,6.5,'#eef3f2',600);fill(c,24,45,56,.9,'#9fb2b0')}],
    縦板:[30,92,(c,w,h)=>{flat(c,w,h,'#07080c');for(let i=0;i<6;i++)fill(c,w/2-2.4,16+i*11,4.8,6.4,'#d8dbe0')}],
    行題:[150,34,(c,w,h)=>{flat(c,w,h,'#a3a2a0');letter(c,'リボーンパレード',w/2,12,15,'#4f9fd0',700);letter(c,'Reborn Parade',w/2,27,8,'#4f9a5c',600)}],
    掲示:[90,76,(c,w,h)=>{flat(c,w,h,'#eeece6');letter(c,'リボーンパレード',w/2,12,6.5,'#4f8fb8',600);lines(c,10,24,w-20,6,7.4)}],
    小札:[40,52,(c,w,h)=>{flat(c,w,h,'#eef0f2');lines(c,6,10,w-12,5,7.4)}],
    肉機:[80,128,(c,w,h)=>{wash(c,w,h,'#2f7fd6','#63b6f0');letter(c,'MEAT MAKER',w/2,46,10.5,'#fff',700);round(c,22,70,36,30,4,'#cfe6f7');round(c,27,75,26,18,2,'#e6b4ab')}],
    磁壁:[200,150,(c,w,h)=>{wash(c,w,h,'#5e1420','#7d1f2b','#3c0e16');c.strokeStyle='rgba(222,110,110,.35)';c.lineWidth=2;for(let i=0;i<6;i++){c.beginPath();c.ellipse(w/2,h/2,18+i*17,10+i*11,0,0,tau);c.stroke()}}],
    // 映像の登場人物は作品なので作らず、消した画面の淡い空色だけを残す。
    街幕:[230,128,(c,w,h)=>{flat(c,w,h,'#17212d');round(c,7,7,w-14,h-14,14,'#7cc4e6');fill(c,16,78,w-32,34,'#9fd6a4')}],
    白板:[60,60,(c,w,h)=>{flat(c,w,h,'#eef1f4');lines(c,8,10,44,7,6.6)}],
    青箱:[90,90,(c,w,h)=>{wash(c,h,w,'#1d43c4','#2f6be0');letter(c,'空からひろがる都市',w/2,32,8.4,'#fff',700);lines(c,20,46,50,3,6,'#cddcf7');c.fillStyle='rgba(255,255,255,.75)';for(const [x,y,r]of [[18,80,14],[44,84,16],[72,80,13]]){c.beginPath();c.arc(x,y,r,0,tau);c.fill()}}],
    街図:[170,130,(c,w,h)=>{flat(c,w,h,'#16303f');for(let j=0;j<9;j++)for(let i=0;i<13;i++)fill(c,3+i*13,3+j*14,8+(i*j)%4,9+(i+j)%3,['#3f7f96','#5fa3a6','#89b57f','#2d5d78'][(i*3+j*5)%4])}],
    黄毯:[120,120,(c,w,h)=>{flat(c,w,h,'#6f6f78');for(let i=0;i<150;i++)fill(c,(i*41)%w,(i*67)%h,2+i%5,1.4+i%2,['#d7c433','#8d86a8','#bfae2c'][i%3])}]
  })
  function wash2(c,x,y,w,h,p='#8fb0f4',q='#6a8fe8'){const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,p);g.addColorStop(1,q);c.fillStyle=g;c.fillRect(x,y,w,h)}
  // 外周と床。スロープ着地から人生ゲームの弧と映像壁の間を通って入る。
  const ring=curve(L([[1186,430],[1181,395],[1182,360],[1187,325],[1196,290],[1207,262],[1222,240],[1242,222],[1268,211],[1300,208],[1330,211],[1358,223],[1380,239],[1400,262],[1418,290],[1432,325],[1443,365],[1448,400],[1446,440],[1438,480],[1424,512],[1405,536]]),false,2)
  const screenWall=curve(L([[1401,535],[1386,546],[1366,556],[1345,561.5],[1329,561]]),false,3)
  const life=[[1369,447],[1362,476],[1351,500],[1332,522],[1311,538],[1288,550]]
  const base=[...ring,...screenWall,...[[1328,590],[1303,600],[1283,588],[1276,572],[1280,558],...life.slice().reverse(),[1314,424.5],[1302,388],[1235,392],[1206,399]].map(q=>N(...q))]
  floor(base,G0);plate(base,G0,0x242528);plate(base,4.124,0x6f6d6f)
  wall(ring,G0,4.12,dim);k.fence(ring,.24,G0)
  partition(L([[1276,572],[1283,588],[1303,600]]),G0,4.12,stone,.12,0,G0)
  for(const [p,q]of [[[1200,300],[1410,262]],[[1192,345],[1434,304]],[[1330,372],[1446,350]],[[1378,432],[1446,418]],[[1372,480],[1440,470]],[[1350,535],[1420,510]]])track(L([p,q]),4.05)
  const grey=0x67686b
  island(L([[1385,511],[1396,482],[1400,455],[1403,428],[1401,402],[1400,384],[1395,368],[1387,346],[1382,322],[1380,298],[1385,278],[1398,266],[1416,288],[1430,322],[1440,362],[1445,400],[1442,440],[1434,480],[1420,508],[1404,515]]),G0+.004,grey)
  island(L([[1371,448],[1382,450],[1386,430],[1387,405],[1387,385],[1383,365],[1377,349],[1369,352],[1330,372],[1310,392],[1318,424]]),G0+.004,grey)
  island(L([[1290,276],[1289,290],[1284,297],[1273,318],[1258,316],[1240,310],[1222,300],[1206,286],[1216,262],[1236,238],[1262,226],[1284,230],[1289,250]]),G0+.004,grey)
  island(L([[1284,218],[1287,238],[1296,255],[1312,265],[1335,271],[1360,275],[1374,270],[1378,258],[1366,240],[1344,224],[1314,214]]),G0+.004,grey)
  island(L([[1238,366],[1248,346],[1270,334],[1300,330],[1330,336],[1352,350],[1366,360],[1310,390],[1240,390]]),G0+.004,grey)
  const pillar=N(1304.5,316);drum(pillar,G0,4.1,.32,0x8d959c,6,mobile?14:22);disk(pillar,.32,G0)
  // スロープを下りて最初に見える投影壁。既存の市街図を曲面の幅に合わせて使う。
  partition(screenWall,G0,4.12,0x1c1d24,.16,0,G0)
  for(let i=1;i<screenWall.length;i++){
    const s=along(screenWall[i-1],screenWall[i]),m=screenWall.length-1
    print('都市',s,0,1.86,.014,screenWall[i-1].distanceTo(screenWall[i])+.003,3.1,0,(i-1)/m,i/m)
  }
  // 人生ゲーム・終幕室と都市を分ける壁。都市側だけを見せ、内側は別区画で仕上げる。
  const shield=L([[1302,387],[1314,424.5],...life]);wall(shield,G0,3.5,stone);wall(shield,3.5,4.12,dim);k.fence(shield,.235,G0)
  // 終幕室の前。灰色の袖壁の右に題名の梁を渡した黒い入口、右に青みの壁と掲示。奥は左壁だけが灯る光除け。
  const pale=0x8f8d8b
  wall(L([[1236,374],[1239,347]]),G0,4.12,0x141416);k.fence(L([[1236,374],[1239,347]]),.235,G0)
  partition(L([[1239,347],[1224,341]]),G0,4.12,pale,.12,0,G0);partition(L([[1212,322],[1201,313]]),G0,4.12,0x7d8090,.12,0,G0)
  wall(L([[1201,313],[1189,313]]),G0,4.12,0x141416);k.fence(L([[1201,313],[1189,313]]),.235,G0)
  const beam=along(N(1224,341),N(1212,322));box(beam,0,3.695,-.06,N(1224,341).distanceTo(N(1212,322)),.85,.12,pale);put(a.行題,beam,0,3.68,.012,1.32,.3)
  put(a.掲示,along(N(1212,322),N(1201,313)),.08,1.58,.014,1,.84)
  const veil=curve(L([[1206,399],[1205.5,386],[1206,372],[1207,355],[1209,338],[1212,322]]),false,3);partition(veil,G0,4.12,0x5a5551,.1,0,G0)
  const inner=curve(L([[1239,347],[1236,366],[1232,380],[1235,392]]),false,3);wall(inner,G0,4.12,0x1c1c1f);k.fence(inner,.235,G0)
  for(const [x,y,deg]of [[1225,337,40],[1218,331.5,48]]){const p=N(x,y),s=look(p,deg);drum(p,G0,.02,.15,0xd9d9d6,6,16);rod(up(p,G0+.02),up(p,1.02),.014,0xd3d5d6,6,8);box(s,0,1.2,.03,.3,.4,.02,0xe6e8ea);put(a.小札,s,0,1.2,.042,.29,.39);disk(p,.02,G0)}
  // みんな暮らしの街。円筒の表示器と、青く光る角丸の大画面。
  partition(L([[1387,511],[1399,515.5],[1414,519]]),G0,3.5,stone,.14,0,G0);partition(L([[1414,466],[1437,473]]),G0,3.5,stone,.14,0,G0)
  const home=curve(L([[1434,474],[1431,490],[1424,504],[1414,515]]),false,3);partition(home,G0,3.7,0x5d6067,.1,0,G0)
  const big=along(N(1430,488),N(1414,512));box(big,-.05,1.44,.2,2.75,1.95,.07,0x1f2830);put(a.街幕,big,-.05,1.44,.245,2.62,1.82)
  for(const s of [-1,1]){box(big,-.05+s*1.43,1.44,.22,.035,2.02,.04,0x5fc4ff,lit);box(big,-.05,1.44+s*1.02,.22,2.86,.035,.04,0x5fc4ff,lit)}
  const tube=N(1421,478.5);for(const [y,h,r,c]of [[G0,.5,.44,0x8c949a],[.5,.16,.46,0x111216],[2.52,.16,.46,0x111216],[2.68,1.4,.44,0x8c949a]])drum(tube,y,h,r,c,6,mobile?18:28)
  drum(tube,.66,1.86,.2,0x15181f,2,14);for(let i=0;i<18;i++){const q=i=>V(tube.x+.42*Math.cos(i*tau/18),0,tube.z+.42*Math.sin(i*tau/18));G.quad(up(q(i),.66),up(q(i+1),.66),up(q(i+1),2.52),up(q(i),2.52),0xb9dcec,0,.16)}disk(tube,.42,G0)
  const pane=along(N(1413,518.4),N(1400,515.4));for(const [x,y]of [[-.42,2.2],[-.42,1],[.18,1.62]])put(a.白板,pane,x,y,.03,.56,.56)
  tower(look(N(1409.5,465),232),a.街板,a.街題,G0,1)
  // 磁力の部屋。協会168秒の暗赤色。床と壁の細部は未読。
  partition(L([[1427,430],[1440,424]]),G0,2.79,0x2b0f13,.1,0,G0)
  const magnet=curve(L([[1440,424],[1440,444],[1436,468]]),false,3);partition(magnet,G0,2.9,0x3a1017,.1,0,G0);mural(a.磁壁,magnet,.1,2.8);put(a.磁壁,along(N(1435,471),N(1415,464.8)),0,1.75,.03,2,2.6)
  tower(look(N(1407.5,428),250),a.磁幕,a.磁題,G0,0)
  // 家庭で作る霜降り肉。木の床、縦型の冷蔵機、二連の保冷窓、発光棚と白い台の装置。
  island(L([[1409,378],[1415,384],[1418,398],[1414,412],[1411,425],[1425,429.5],[1433,407],[1430,377]]),G0+.008,0xb98a5b)
  const kitchen=L([[1430.6,377.2],[1430.3,404.5],[1433.9,406]]);partition(kitchen,G0,2.77,0x9b9c9b,.14,0,G0)
  for(const y of [391.2,393.4,404])box(look(N(1430.4,y),270),0,1.39,.004,.012,2.72,.006,0x7d7e7e)
  const m0=look(N(1430.4,386.3),270),m1=look(N(1426.7,386),272),m2=look(N(1430.3,399.2),270),mt=look(N(1427.9,399.3),270)
  box(m0,0,2.2,.045,1.12,.94,.07,ink,2);put(a.肉表,m0,0,2.2,.084,1.07,.88)
  box(m0,-.1,.76,.03,.62,1.5,.03,0xe9b468,lit);box(m1,0,.47,0,.46,.92,.44,0xb9babb);for(let i=0;i<4;i++)box(m1,0,.2+i*.075,.224,.34,.022,.008,0x6d6e70)
  box(m1,0,1.16,-.03,.44,.46,.36,0x15171a,2);box(m1,0,1.08,.156,.34,.2,.012,0x5a4238);box(m1,0,1.0,.165,.24,.05,.012,0xd98f84);for(const s of [-.225,.225])box(m1,s,1.17,-.02,.014,.5,.4,0xc9a05c,lit)
  box(m2,0,1.52,.035,1.04,.62,.05,ink,2);put(a.肉量,m2,0,1.52,.064,1,.58)
  box(mt,0,.35,0,.97,.68,.5,0xc7c8c8);box(mt,0,.7,0,1,.022,.52,0x25272a)
  for(const s of [-.245,.245]){box(mt,s,.925,0,.45,.42,.42,0xc3c9ce,6);box(mt,s,.925,.214,.36,.33,.012,s<0?0x3d4a57:0x2b568c,2);box(mt,s,.8,.223,.3,.05,.01,0xdfe5ea,lit);box(mt,s-.04,1,.223,.1,.1,.01,s<0?0xb63a44:0xcfe2f2)}
  const cab=along(N(1433.9,406),N(1424.6,428.6)),cw=N(1433.9,406).distanceTo(N(1424.6,428.6)),cj=cw/2.54
  partition([cab(-cw/2,0,-.27),cab(cw/2,0,-.27)],G0,2.79,0x8b8075,.08,0,G0)
  box(cab,0,2.55,-.13,cw,.48,.28,0xa8a199);for(const x of [-.63,.63])box(cab,x*cj,2.55,.012,.012,.47,.006,0x77716a)
  for(const s of [-.95,.95]){
    const x=s*cj,w=.56*cj;box(cab,x,.36,-.13,w+.06,.7,.28,0xc6bfb5);box(cab,x,1.52,-.262,w,1.6,.01,0x6a4e35,wood)
    for(const e of [-1,1])box(cab,x+e*(w/2+.015),1.52,-.13,.03,1.6,.28,0xc2b7a7)
    for(const y of [.725,1.27,1.82])box(cab,x,y,-.13,w,.026,.27,0xd2c6b4);for(const y of [1.245,1.795,2.29])box(cab,x,y,-.2,w-.02,.016,.05,0xffc26a,lit)
    for(let j=0;j<6;j++){const y=[.74,1.285,1.835][j%3],e=.09+.05*((j*3)%4)/2;box(cab,x+(j%2?.13:-.12)*cj+.03*(j%3),y+e/2,-.12,.08+.02*(j%2),e,.08,[0x2a2320,0xcaa36a,0xd9d6cd,0x3b2a20,0x8fa3ae,0x5d3d28][(j+(s>0?2:0))%6])}
  }
  box(cab,0,1.47,-.2,.97*cj,1.4,.06,0xdfe8ee);put(a.肉機,cab,0,1.47,-.165,.93*cj,1.35);box(cab,0,.74,.07,1.22*cj,.05,.66,0xd9d5cf);for(const s of [-.59,.59])box(cab,s*cj,.37,.07,.05,.72,.66,0xd3cfc8)
  partition(L([[1425.6,429.3],[1412.3,425.7]]),G0,2.79,0x8e8c8a,.13,0,G0)
  k.line(m1(-.1,0),m1(.1,0),.42,G0);k.line(mt(-.36,0),mt(.36,0),.42,G0);k.line(cab(-.45,0,.12),cab(.45,0,.12),.5,G0)
  tower(look(N(1411.8,381.5),232),a.肉幕,a.肉題,G0,1)
  // 大阪メトロ。薄紫の大きな箱。西面に黒い引き戸、周囲だけ黄と紫の斑の敷物。
  const rug=L([[1384,284],[1386,304],[1391,330],[1399,350],[1412,359],[1428,357],[1437,350],[1430,322],[1414,288],[1396,268]]);plate(curve(rug,true,3),G0+.008,0x8a8340)
  const cube=L([[1391.5,291],[1403,345],[1432,340.5],[1419,300],[1404,281]]);wall(cube,G0,2.93,0xcfc2ef,0,true);plate(cube,2.93,0xb9aede);block(cube,G0,.21)
  const west=along(cube[0],cube[1]),wl=cube[0].distanceTo(cube[1]),front=along(cube[1],cube[2]),fl=cube[1].distanceTo(cube[2])
  put(a.箱西,west,0,1.49,.012,wl-.04,2.86);put(a.箱南,front,0,1.49,.012,fl-.04,2.86)
  box(west,-wl*.13,1.13,.03,1.42,2.22,.04,0x17181c,2);box(west,-wl*.13,1.13,.055,.012,2.1,.006,0x55565c)
  partition(L([[1433,340],[1437,364]]),G0,2.85,0x8d8a98,.1,0,G0)
  tower(look(N(1411,360.5),198),a.移幕,a.移題,G0,-1)
  // 時空をこえる学び場。弧の投影壁、木の床、半月の卓と三色の椅子。
  const oak=curve(L([[1287,216],[1291,234],[1299,246],[1313,256],[1335,262],[1357,264],[1372,262],[1366,244],[1344,226],[1314,214]]),true,3);plate(oak,G0+.008,0xc79a63,wood)
  const school=curve(L([[1288,219],[1304,220.5],[1323,225],[1343,234],[1357,245],[1369,259]]),false,4);partition(school,G0,3.05,0xe3e1dc,.16,0,G0)
  const wide=school.filter((_,i)=>i>2);mural(a.学幕,wide,.74,2.64,.016)
  const desk=N(1335,250),d=look(desk,186),half=[];for(let i=0;i<=16;i++){const t=Math.PI*i/16;half.push(d(-1.72*Math.cos(t),0,1.05*Math.sin(t)-.2))}half.push(d(1.5,0,-.52),d(0,0,-.34),d(-1.5,0,-.52))
  k.slab(half,.7,.745,0xd3a56b,wood);for(const [x,z]of [[-1.45,-.2],[-.8,.6],[.8,.6],[1.45,-.2],[0,-.2]])rod(d(x,G0,z),d(x,.7,z),.028,0xb98a54,wood,8);block(half,G0,.2)
  for(const [x,z]of [[-1.36,-.1],[.12,.55],[1.32,-.05]]){const p=d(x,0,z);for(let i=0;i<14;i++){const q=i=>d(x+.12*Math.cos(i*tau/14),.9+.12*Math.sin(i*tau/14),z);rod(q(i),q(i+1),.02,0x5c3aa6,2,5)}drum(p,.745,.03,.07,0x2b2340,2,12)}
  for(const x of [-.62,.42]){box(d,x,.92,-.12,.66,.34,.012,0xc9dfe0);box(d,x,1.05,-.11,.44,.045,.016,0x8fe0a8,lit)}ball(d(1.05,.92,-.25),.17,0xe3dfd6)
  for(const [x,y,c,deg]of [[1319.5,251.5,0x6f97a8,60],[1331,260,0xd8b04a,5],[1346.5,259,0xd99a90,330]]){
    const p=N(x,y),s=look(p,deg);drum(p,.42,.045,.2,c,0,14);for(const i of [-1,1])for(const j of [-1,1])rod(s(i*.17,G0,j*.17),s(i*.14,.43,j*.14),.018,0xb98a54,wood,6)
    for(let i=0;i<8;i++){const q=i=>s(.21*Math.cos(Math.PI*(1+i/8)),.7,.21*Math.sin(Math.PI*(1+i/8)));rod(q(i),q(i+1),.018,0xb98a54,wood,5)}for(const i of [-.19,.19])rod(s(i,.44,-.02),s(i,.7,-.03),.016,0xb98a54,wood,5);disk(p,.12,G0)
  }
  for(const [x,y]of [[1315,235],[1360,248]]){const p=N(x,y);drum(p,G0+.009,.003,.72,0x1f2023,0,28);drum(p,G0+.012,.002,.12,0xe9e7e2,0,14)}
  for(const [x,y]of [[1318,250],[1334,256],[1350,250]]){const p=N(x,y-16);box(look(p,190),0,3.62,0,.5,.18,.4,ink);rod(up(p,3.7),up(p,4.1),.025,ink)}
  const chest=on(school,.07);box(chest,0,.43,.24,.74,.82,.36,0xb98a54,wood);box(chest,0,.44,.424,.012,.74,.006,0x6d4d2c);box(chest,0,.9,.22,.4,.09,.2,0x2b2d30);rod(chest(-.1,2.34,.01),chest(-.1,2.34,.04),.15,0x3a3c40,0,18);rod(chest(-.1,2.34,.03),chest(-.1,2.34,.046),.132,0xf3f3f0,0,18);k.line(chest(-.2,0,.24),chest(.2,0,.24),.4,G0)
  tower(look(N(1364,267.5),188),a.学板,a.学題,G0,-1)
  // 街のネオホスピタル。白い床と曲面棚、浮かぶ六つの光輪、ねじれた三角格子の塔。
  const clinic=curve(L([[1270,290],[1280,278],[1284,262],[1284,246],[1281,232],[1262,230],[1243,243],[1230,262],[1226,284],[1238,294],[1255,296]]),true,3);plate(clinic,G0+.008,0xd8d9d8)
  const shelf=curve(L([[1227,264],[1233,253],[1243,244],[1256,237],[1270,231],[1281,226.5]]),false,4);partition(shelf,G0,3.08,0xd2d5d8,.3,0,G0);mural(a.病棚,shelf,.62,2.78,.02)
  for(const y of [.6,2.86])for(let i=2;i<shelf.length-4;i++){const s=along(shelf[i-1],shelf[i]);box(s,0,y,.05,shelf[i-1].distanceTo(shelf[i])+.01,.03,.03,0xf6fbff,lit)}
  const counter=on(shelf,.8);box(counter,0,.86,.4,1.9,.06,.62,0xe9eaea);for(const s of [-.92,.92])box(counter,s,.43,.4,.06,.84,.62,0xe9eaea);k.line(counter(-.85,0,.4),counter(.85,0,.4),.4,G0)
  for(const [x,y,h,r]of [[1271,270,2.86,.68],[1257.5,288,2.8,.68],[1249,281,2.9,.5],[1251,271,2.94,.62],[1240,268,3.03,.5],[1250,254,2.99,.7]]){const p=N(x,y);hoop(p,h,r,.022,0xf4f8ff,lit,mobile?20:36);for(let i=0;i<3;i++)rod(V(p.x+r*Math.cos(i*tau/3),h,p.z+r*Math.sin(i*tau/3)),V(p.x+r*.3*Math.cos(i*tau/3),4.1,p.z+r*.3*Math.sin(i*tau/3)),.003,0xb9bcc0,0,3)}
  const twist=N(1259,278),lv=[[0,.42],[.74,.4],[1.5,.44],[2.26,.52]].map(([h,r],j)=>Array.from({length:3},(_,i)=>V(twist.x+r*Math.cos(i*tau/3+j*Math.PI/3),G0+.02+h,twist.z+r*Math.sin(i*tau/3+j*Math.PI/3))))
  for(let j=1;j<4;j++)for(let i=0;i<3;i++){const p=lv[j-1][i],q=lv[j-1][(i+1)%3],r=lv[j][i],s=lv[j][(i+2)%3];for(const [x,y,z]of [[p,q,r],[p,r,s]]){B.index.push(B.pt(x,0xe4e8ec),B.pt(y,0xe4e8ec),B.pt(z,0xe4e8ec));for(const [m,n]of [[x,y],[y,z],[z,x]])rod(m,n,.012,0xfdfdfd,0,4)}}
  B.index.push(...lv[3].map(p=>B.pt(p,0xe4e8ec)));disk(twist,.34,G0)
  const board=look(N(1206,272),118);box(board,0,1.2,-.05,1.3,2.38,.1,0x55575c);put(a.病盤,board,0,1.3,.006,1.12,1.84);k.line(board(-.5,0),board(.5,0),.3,G0)
  tower(look(N(1284.5,260),125),a.病幕,a.病題,G0,-1)
  // 空からひろがる都市。透明箱を積んだ街の模型。中の建物は箱と板の大きさだけを残す。
  const model=N(1318,297);put(a.街図,look(model,180),0,G0+.42,0,3.1,2.4,Math.PI/2);box(look(model,180),0,.22,0,3.16,.4,2.46,0x1b2329)
  const glassBox=(x,y,w,dd,lo,h,n=4)=>{
    const g=look(N(x,y),176),c=0xd9e2e4,q=(i,j,v)=>g(i*w/2,v,j*dd/2),t=.012
    for(const v of [lo,lo+h])for(const s of [-1,1]){B.beam(q(-1,s,v),q(1,s,v),t,t,c,2);B.beam(q(s,-1,v),q(s,1,v),t,t,c,2)}
    for(const i of [-1,1])for(const j of [-1,1])box(g,i*w/2,lo+h/2,j*dd/2,t,h,t,c,2)
    for(const [i,j,m,o]of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])G.quad(q(i,j,lo),q(m,o,lo),q(m,o,lo+h),q(i,j,lo+h),0xd6e8ee,0,.1)
    box(g,0,lo+.02,0,w-.04,.03,dd-.04,0xe9e6df)
    for(let i=0;i<n;i++){const u=((i*.618+.2*x)%1-.5)*(w-.3),v=((i*.383+.3*y)%1-.5)*(dd-.26),e=.12+((i*7)%5)*.06*Math.min(1,h*1.6);box(g,u,lo+.035+e/2,v,.16+.05*(i%3),e,.15+.04*(i%2),i%4===1?0xd2b53c:0xf1efe9)}
  }
  for(const q of [[1335.5,300,.92,.78,G0,.62],[1335.5,300,.78,.68,.64,.5],[1335.5,300,.78,.68,1.16,.46],[1335.5,300,.78,.68,1.64,.72,2],[1335.5,300,.4,.4,2.38,.9,1],[1337,288,.9,.8,G0,.46],[1319,286,1,.8,G0,.66],[1319,286,.92,.7,.7,.5],[1307,290,.86,.8,G0,.7],[1307,290,.8,.66,.74,.42],[1297,300,.86,.86,G0,.62],[1297,300,.78,.76,.66,.52],[1299,309,.8,.7,1.2,.44],[1312,309,1.3,.7,1.05,.48,6],[1323,308,1,.7,1.08,.44,5],[1299,309,.62,.6,1.66,.74,2]])glassBox(...q)
  for(const [x,y,h]of [[1312,309,1.04],[1323,308,1.07],[1299,309,1.18]])for(const s of [-.3,.3])rod(N(x+s*9,y,.4),N(x+s*9,y,h),.018,0x9aa4a8)
  block(L([[1292,284],[1342,283],[1342,303],[1334,312],[1294,313]]),G0,.2)
  const hang=N(1317,308);for(let i=0;i<4;i++){const s=look(hang,20+i*90);box(s,0,2.8,.4,.8,.84,.02,0x2456cf);put(a.青箱,s,0,2.8,.415,.8,.84)}rod(up(hang,3.2),up(hang,4.1),.03,ink)
  tower(look(N(1285.5,309),12),a.模幕,a.模題,G0,1)
  // 細胞デザインステーション。水色の研究室の映像が続く南の壁と、紺の角形の腰掛。
  const south=L([[1343,366],[1301,383],[1301,386],[1279,386],[1279,383],[1236,374]]);wall(south,G0,3.22,0x151d33);wall(south,3.22,3.66,0x918f8d);wall(south,3.66,4.12,dim);k.fence(south,.235,G0)
  for(const [p,q,f]of [[[1343,366],[1301,383],0],[[1279,383],[1236,374],.5]])put(a.研究室,along(N(...p),N(...q)),0,1.42,.02,N(...p).distanceTo(N(...q))-.1,2.6,0,f,f+.5)
  box(look(N(1297,386),0),0,1.55,.05,.42,2.1,.05,0xc4c8c0);box(look(N(1289,386),0),0,1.5,.04,.82,2.3,.04,0x07080c);put(a.縦板,look(N(1289,386),0),0,1.5,.064,.78,2.26)
  for(const [x,y,deg]of [[1245,350,-20],[1262,347,-14],[1279,345,-8],[1301,347,8],[1318,349,14]]){const s=look(N(x,y),deg);box(s,0,.24,0,.46,.44,.46,0x24356b);k.line(s(-.1,0),s(.1,0),.3,G0)}
  tower(look(N(1330,352),8),a.細幕,a.細題,G0,0)
  // ネオライフスタイルLDK。曲面の生成り壁に半円の画面と窓、奥の棚壁、木の床と光る椅子。
  const deck=curve(L([[1355,429],[1364,421],[1373,406],[1377,389],[1379,366],[1374,357],[1350,366],[1330,379],[1324,398],[1334,420]]),true,3);plate(deck,G0+.008,0xb98d5f,wood)
  const mat=curve(L([[1350,419],[1365,411],[1370,396],[1364,382],[1349,375],[1335,382],[1329,398],[1337,414]]),true,3);plate(mat,G0+.012,0x9a8a63)
  const room=curve(L([[1356,430],[1340,422],[1331,409],[1326,394],[1328,382],[1335,373.5],[1347,367],[1360,362.2],[1371,357.8]]),false,4);partition(room,G0,2.75,0xd2b48e,.17,0,G0)
  // 半円の投影画面と、両脇に幕を寄せた窓の画面。どちらも曲面に沿わせる。
  const n=mobile?14:24,bow=arc(room,N(1345.5,422),N(1329,395),n),top=x=>.86+1.55*Math.sqrt(Math.max(0,1-x*x)),r=a.円幕
  const lip=i=>on(bow,i/n)(0,0,.02),edge=i=>top(2*i/n-1);
  for(let i=0;i<n;i++)k.tile(r,[[i,0],[i+1,0],[i+1,1],[i,1]].map(([j,v])=>[up(lip(j),.05+(v?edge(j):0)),j/n,v?1-edge(j)/2.41:1]))
  const pane2=arc(room,N(1326.8,389),N(1332.5,371.5),mobile?4:8);mural(a.窓景,pane2,1.02,1.95,.04)
  for(let i=1;i<pane2.length;i++){const s=along(pane2[i-1],pane2[i]),l=pane2[i-1].distanceTo(pane2[i])+.01;for(const [y,h,d]of [[1,.05,.07],[1.97,.05,.07],[2.05,.06,.12]])box(s,0,y,.03,l,h,d,0xe9dcc4)}
  for(const [i,j]of [[0,1],[pane2.length-1,-1]]){const s=i?along(pane2[i-1],pane2[i]):along(pane2[0],pane2[1]),x=(i?1:-1)*pane2[0].distanceTo(pane2[1])/2;box(s,x,1.78,.07,.2,.5,.07,0xd6c4a0);box(s,x+(i?.03:-.03),1.3,.07,.12,.5,.07,0xd6c4a0);box(s,x,1.54,.075,.13,.04,.085,0x5b5350)}
  const cupboard=on(room,near(room,N(1358.5,361.5)));box(cupboard,0,1.36,.03,2.45,2.1,.05,0x9d7383);for(const s of [-.8,0,.8])box(cupboard,s,1.36,.06,.012,2.1,.01,0x5e414d)
  put(a.棚画,cupboard,-.8,1.5,.07,.66,.5);put(a.棚画,cupboard,.8,1.5,.07,.66,.5);box(cupboard,0,1.6,.07,.56,1.5,.03,0xa9c7d6,2);for(const s of [-.8,.8]){box(cupboard,s,.98,.17,.72,.09,.3,0x5b4049);box(cupboard,s,1.03,.2,.4,.02,.2,0x20242a,2)}
  for(const s of [-1,1])box(cupboard,s*1.27,1.4,.06,.07,2.2,.09,0xe4c9a2);box(cupboard,0,2.48,.06,2.6,.07,.09,0xe4c9a2)
  for(const [x,y,h,r,c]of [[1365.4,390,3.2,.17,0xf0b45a],[1356,386,2.64,.12,0xb070e0],[1351.5,384,2.64,.08,0x43cf8a],[1359.5,367.5,2.8,.085,0xa3dc4f],[1371,369.5,2.82,.13,0x6fd0e6]]){const p=N(x,y,h);ball(p,r,c,lit);rod(up(p,h+r),up(p,4.08),.005,0x4a4a4c,0,3)}
  const eggs=N(1356,395.5);ball(up(eggs,.36),.35,0xf2f0f4,lit);disk(eggs,.28,G0)
  rail(L([[1360,421],[1352,404],[1362,398]]),0x2b2c30,G0);tower(look(N(1367.5,408),62),a.居幕,a.居題,G0,0)
  // LDK の外側。扉のある薄紫の端壁と、奥の紺の壁。背は居間の壁と揃う。
  partition(L([[1373,357.8],[1372.6,347.5]]),G0,2.75,0xa99bb0,.05,0,G0);partition(L([[1372.6,347.5],[1373,341]]),G0,2.75,0x26315c,.05,0,G0);partition(L([[1373,341],[1358,347],[1343.5,365]]),G0,2.75,0x26315c,.06,0,G0)
  const leaf=along(N(1373,357.3),N(1372.6,348));for(const s of [-.44,.44])box(leaf,s,1.1,.012,.016,2.16,.012,0x6d6274);box(leaf,.34,1.02,.03,.12,.03,.03,0xd9d2c4,6);box(leaf,0,2.18,.012,.9,.016,.012,0x6d6274)
}
// 1階北の続き。終幕室（リボーンパレード）と日本生命「人生ゲーム REBORN in 2050」。
// 終幕室は協会216.016・232.032秒、人生ゲームは32.0・40.0秒の全周から足元を読み、設計者1階図の壁に合わせた。
// 上映の人物・ロゴ、壁画の街並み、盤面の絵、宣伝の動物の人形は作品なので作らない。
export function finaleAndLife(k){
  const {V,up,along,curve,white,lit,wood,tau,B,G,floor,box,plate,wall,rod,drum,put,mural,rail,disk,mobile}=k
  const {N,look,ball,partition,on}=fittings(k),L=a=>a.map(q=>N(...q)),ink=0x141417,blue=0x55aee2,top=3.5
  const fill=(c,x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
  const blend=(c,x,y,w,h,...tones)=>{const g=c.createLinearGradient(0,y,0,y+h);tones.forEach((t,i)=>g.addColorStop(i/(tones.length-1),t));c.fillStyle=g;c.fillRect(x,y,w,h)}
  const a=k.art({
    夜空:[430,160,(c,w,h)=>{blend(c,0,0,w,h,'#343841','#2a2e38','#3a3d45');for(let i=0;i<150;i++){c.fillStyle=['#c9ced8','#8f97a8','#6f86c0'][i%3];const s=.5+(i*7%5)*.16;c.fillRect((i*97.3)%w,(i*61.7+i*i*.13)%h,s,s)}}],
    青空:[460,110,(c,w,h)=>{
      blend(c,0,0,w,h,'#3f9cd8','#6cb9e6','#8ecbeb','#5fa6d6')
      for(let i=0;i<90;i++){const x=(i*61.8)%w,y=46+(i*23.7)%32+9*Math.sin(x/37),r=7+(i*7)%10;for(const [d,e,q,o]of [[0,0,1,.17],[r*.6,2,.8,.15],[-r*.6,3,.75,.15],[0,-r*.25,.62,.2]]){c.fillStyle=`rgba(246,249,252,${o})`;c.beginPath();c.ellipse(x+d,y+e,r*q*1.25,r*q*.62,0,0,tau);c.fill()}}
    }],
    題画:[210,118,(c,w,h)=>{flat(c,w,h,'#f3f6fb');letter(c,'人生ゲーム',w/2,40,25,'#e2662b',800);letter(c,'REBORN in 2050',w/2,74,17,'#3f86ae',800)}],
    案内縦:[60,118,(c,w,h)=>{flat(c,w,h,'#f1f3f8');fill(c,4,5,w-8,26,'#d63a63');lines(c,10,11,w-20,3,6,'#ffdfe6');lines(c,9,40,w-18,9,7.6)}],
    選択:[300,104,(c,w,h)=>{
      flat(c,w,h,'#e3e4ef');round(c,4,4,w-8,h-8,16,'#f7f9fc');lines(c,64,14,150,2,6,'#7f9fc4')
      for(const [i,t,u]of [[0,'#d9473f','#4d9bd0'],[1,'#5ec05b','#e2604f'],[2,'#4d93d6','#5cc39a']]){const x=9+i*66;round(c,x,30,56,60,6,'#ffffff');c.strokeStyle='#2f6f9c';c.lineWidth=1.4;c.strokeRect(x,30,56,60);fill(c,x+1,82,54,7,t);round(c,x+17,42,22,26,5,u)}
    }],
    暗窓:[180,70,(c,w,h)=>{flat(c,w,h,'#d8d3de');round(c,5,5,w-10,h-10,14,'#23252f')}]
  })
  // --- 終幕室 ---
  const dark=[[1235,392],[1284,393],[1300,390],[1314,424.5],[1307,424],[1236,486.5],[1243,490],[1246,499],[1257,509.6],[1221.4,495.6],[1206,486.5],[1195,470],[1186,440],[1189,421],[1198,409],[1206,399]]
  const south=[...L([[1314,424.5],[1369,447],[1362,476],[1351,500],[1332,522],[1311,538],[1288,550],[1250,521],[1228,508]])]
  floor([...L(dark.slice(0,3)),...south,...L(dark.slice(10))],G0)
  const west=curve(L([[1221.3,495.4],[1206,486.5],[1195,470],[1186,440],[1189,421],[1198,409],[1206,399]]),false,3);wall(west,G0,4.02,ink);k.fence(west,.235,G0)
  const pad=[...L([[1234,390.5],[1300,389],[1314,424.5],[1307,424],[1236,486.5],[1243,490],[1246,499],[1257,509.6]]),...west.map((p,i)=>p.clone().addScaledVector(look(N(1230,440),270).n,i?.12:0))];plate(pad,G0,0x1b1b1f);plate(pad,4.02,0x232327)
  const north=L([[1235,392],[1284,393],[1293,415.5]]);wall(north,G0,4.02,ink);k.fence(north,.235,G0)
  // 弦約10m、張り出し約1.4mの弧。映像は止めた夜空の色だけを置く。
  const screen=[],m=mobile?14:26;for(let i=0;i<=m;i++){const t=(29.7-57.2*i/m)*Math.PI/180,u=.647*Math.cos(t)+.762*Math.sin(t),v=.762*Math.cos(t)-.647*Math.sin(t);screen.push(N(1197.7+101.9*u,381.1+101.9*v))}
  partition(screen,G0,4.02,0x101014,.1,0,G0);mural(a.夜空,screen,.06,3.7,.015)
  const tail=L([[1220.6,479.4],[1236,487],[1243,490]]);wall(tail,G0,4.02,ink);k.fence(tail,.235,G0)
  // 7本の読取柱。斜めの天面に青い輪が灯る。
  for(const [x,y]of [[1281,419.3],[1273.5,431],[1265.2,441.8],[1256.1,451.1],[1245.4,459.1],[1233.7,465.2],[1221.4,470.1]]){
    const p=N(x,y),s=look(p,Math.atan2(1241-x,y-437)*360/tau);const g=mobile?10:18,q=(i,r=.068,e=0)=>s(r*Math.cos(i*tau/g),.94-r*Math.sin(i*tau/g)+e,r*Math.sin(i*tau/g)+e)
    for(let i=0;i<g;i++){B.quad(up(q(i),G0),up(q(i+1),G0),q(i+1),q(i),0x9a9ca0);B.index.push(B.pt(q(i),0x4f6fae),B.pt(q(i+1),0x4f6fae),B.pt(s(0,.94,0),0x6f8fcf));rod(q(i,.055,.004),q(i+1,.055,.004),.0045,0x4f74ff,lit,4)}
   ;disk(p,.02,G0)
  }
  for(const [x,y,deg]of [[1239.8,415.2,155.5],[1254.5,420.5,134.5],[1219.4,445.2,148],[1220.6,427.7,147.6]]){const s=look(N(x,y),deg);box(s,0,G0+.18,0,1.24,.35,.5,0x6e706b);k.line(s(-.36,0),s(.36,0),.42,G0)}
  rail(L([[1233.2,400.8],[1250.7,402.3],[1262,407.7],[1269.3,412]]),0x6d7590,G0);rail(L([[1222.5,396],[1218.5,378.5],[1220,361.5]]),0x6d7590,G0)
  box(look(N(1187.6,447),84),0,2.95,.06,.19,.19,.04,0xe4fff2,lit)
  // --- 人生ゲーム ---
  const lawn=L([[1243,490],[1272,453.5],[1310,424],[1369,447],[1350,501],[1337,517],[1317,532.5],[1296.4,543.2],[1285.3,533.6],[1264.7,518.9],[1257,509.6],[1246,499]]);plate(lawn,G0+.004,0x7f8083);plate(lawn,top,blue)
  const cove=L([[1272,453.5],[1310,424],[1366,449],[1334,494]]);plate(cove,G0+.008,0xc9b58e,wood)
  const pale=0xd5d1da
  partition(L([[1270.4,456.4],[1311,425.6]]),G0,top,pale,.1,0,G0);partition(L([[1311,425.6],[1366.5,448.4]]),G0,top,pale,.08,0,G0);partition(L([[1366.5,448.4],[1334,494]]),G0,top,pale,.14,0,G0)
  const face=along(N(1311,425.6),N(1366.5,448.4));put(a.選択,face,0,1.62,.02,5.5,2.05)
  for(const [p,q]of [[[1272.8,454.6],[1311,425.6]],[[1366.5,448.4],[1334,494]]])put(a.暗窓,along(N(...p),N(...q)),0,2,.02,2.7,1.05)
  // 水色の壁。戸口は終幕室の出口側と、橙の斜路が見える開口の二つ。
  // 空の図は幅9mで一枚。壁ごとに開始位置をずらし、雲の縦横比を保つ。
  const cloud=(q,lo=.04,s=0)=>{const [x,y,w,h]=a.青空,v=1-(top-.01-lo)/top;for(let i=1;i<q.length;i++){const l=q[i-1].distanceTo(q[i]);if(s+l/9>1)s=0;put([x,y+0,w,h*(1-v)],along(q[i-1],q[i]),0,(lo+top-.01)/2,.014,l+.003,top-.01-lo,0,s,Math.min(1,s+l/9));s+=l/9}}
  const sky=(p,lo=G0,s=0)=>{const q=L(p);if(lo<1)partition(q,lo,top,blue,.06,0,G0);else wall(q,lo,top,blue);cloud(q,Math.max(lo,.04),s)}
  sky([[1244,491],[1273.4,456.6]],G0,.55)
  const bend=L([[1349,499.5],[1342.5,508],[1336,515.2],[1316,531],[1309.7,535.4],[1295.5,542.5]]),jut=L([[1334,494],[1349,499.5]])
  partition(jut,G0,top,blue,.06,0,G0);cloud(jut,.04,.1);partition(bend,G0,top,blue,.05,0,G0);cloud(bend,.04,0)
  sky([[1295.5,542.5],[1285.3,533],[1282.7,531]],G0,.2);sky([[1282.7,531],[1275.5,525.4],[1272.7,523.6]],2.7,.4);sky([[1272.7,523.6],[1264.7,518.3],[1258.3,514]],G0,.5)
  // 左の戸口。右半分は黒い扉、上は水色の壁。
  partition(L([[1246,499],[1244,491]]),G0,2.67,0x0f0f11,.07,0,G0)
  const lintel=L([[1258.3,514],[1257.4,510],[1246,499],[1244,491]]);wall(lintel,2.67,top,blue);cloud(lintel,2.68,.7)
  // 100型相当の画面と、床の三列の黄色い枠。
  const tv=look(N(1326,523.1),321.7);box(tv,0,1.81,.09,2.3,1.3,.07,0x1b1c20,2);put(a.題画,tv,0,1.81,.128,2.22,1.24)
  const mark=(at,x,z,w,d,c,h=G0+.012)=>B.quad(at(x-w/2,h,z+d/2),at(x+w/2,h,z+d/2),at(x+w/2,h,z-d/2),at(x-w/2,h,z-d/2),c)
  for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){const x=i*.64+j*.14,z=.42+j*.45;mark(tv,x,z,.47,.05,0xe9b51c);for(const s of [-.21,.21])mark(tv,x+s,z+.17,.05,.3,0xe9b51c)}
  for(let i=0;i<6;i++)mark(tv,-1+i*.26,1.8,.13,.28,0xe8e8e6)
  for(const [x,y]of [[1335,514],[1328.5,519.2],[1321.5,524.7],[1313,531]]){const s=look(N(x,y),322);box(s,0,3.1,.02,.24,.12,.16,0xe9ecee)}
  // すごろくの道。色のますと白い縁だけを残し、ますの文は読めないので書かない。
  const road=(c,...q)=>plate(L(q),G0+.01,c)
  road(0x67b84a,[1273.5,461.5],[1287,466.5],[1285.6,469.8],[1272.3,475]);road(0xeab61d,[1272.3,475],[1285.6,469.8],[1283.2,488.8],[1271.6,488.2]);road(0xc3242f,[1271.6,488.2],[1283.2,488.8],[1284.9,499.7],[1270.8,499.4])
  road(0xeab61d,[1270.8,499.4],[1284.9,499.7],[1288,504],[1271.2,513]);road(0xe5941f,[1271.2,513],[1288,504],[1292,523.5],[1282,530],[1272,522.4],[1267,519.3]);road(0xeab61d,[1288,504],[1297.8,503],[1302.5,499.6],[1310.6,511],[1303,516.5],[1292,523.5])
  road(0xc3242f,[1302.5,499.6],[1310.7,493],[1318.9,502.8],[1310.6,511]);road(0xeab61d,[1310.7,493],[1316.7,488.6],[1333,494.6],[1327,499],[1318.9,502.8])
  const edge=q=>{const p=L(q);for(let i=1;i<p.length;i++){const s=along(p[i-1],p[i]);mark(s,0,0,p[i-1].distanceTo(p[i])+.02,.05,0xf1f1ee,G0+.014)}}
  edge([[1287,466.5],[1285.6,469.8],[1283.2,488.8],[1284.9,499.7],[1288,504],[1297.8,503],[1302.5,499.6],[1310.7,493],[1316.7,488.6]]);edge([[1273.5,461.5],[1272.3,475],[1271.6,488.2],[1270.8,499.4],[1271.2,513],[1267,519.3]]);edge([[1282,530],[1292,523.5],[1303,516.5],[1310.6,511],[1318.9,502.8],[1327,499]])
  // 緑の丘に載る回転盤と透明の半球。
  const hill=N(1296,485.2),n=mobile?16:26,ring=(j,i)=>{const [r,y]=[[1.2,G0],[1.18,.24],[1.04,.44],[.86,.5]][j],w=j===3?0:.07*Math.sin(i*tau*5/n+j*.4)+.05*Math.sin(i*tau*3/n+1);return V(hill.x+(r+w)*Math.cos(i*tau/n),y+(j===2?w*1.1:0),hill.z+(r+w)*Math.sin(i*tau/n))}
  for(let j=0;j<3;j++)for(let i=0;i<n;i++)B.quad(ring(j,i),ring(j+1,i),ring(j+1,i+1),ring(j,i+1),j===1?0x35cc68:0x2dbb5a)
  drum(hill,.48,.05,.87,0xf2f1ee,0,n);drum(hill,.53,.05,.5,0xfbfaf8,0,n);drum(hill,.59,.27,.17,0xf6f5f3,0,mobile?12:20);disk(hill,1,G0)
  for(let i=0;i<10;i++){const q=(r,t)=>V(hill.x+r*Math.cos((i+t)*tau/10),.538,hill.z+r*Math.sin((i+t)*tau/10));B.quad(q(.54,.12),q(.82,.12),q(.82,.88),q(.54,.88),[0xd9b13a,0xb95a78,0xdc8a4a,0x6fae5a,0x5d93c4][i%5]);rod(V(hill.x+.2*Math.cos(i*tau/10),.61,hill.z+.2*Math.sin(i*tau/10)),V(hill.x+.84*Math.cos(i*tau/10),.555,hill.z+.84*Math.sin(i*tau/10)),.022,white,0,4)}
  const bowl=(i,j)=>{const t=j*Math.PI/10;return V(hill.x+.84*Math.cos(t)*Math.cos(i*tau/n),.53+.78*Math.sin(t),hill.z+.84*Math.cos(t)*Math.sin(i*tau/n))};for(let j=0;j<5;j++)for(let i=0;i<n;i++)if(j<4)G.quad(bowl(i,j),bowl(i,j+1),bowl(i+1,j+1),bowl(i+1,j),0xdfeef2,0,.13);else G.index.push(...[bowl(i,4),bowl(0,5),bowl(i+1,4)].map(p=>G.pt(p,0xdfeef2,0,.13)))
  // 白い柵、天井から下がる縦長の案内画面、開口脇の白い機器台二つ、柱、透明の腰掛。
  const post=L([[1264.1,515.4],[1267.4,506.5],[1270,497.3],[1268.4,488.1]]);for(const p of post){box(look(p,75),0,.53,0,.11,1.04,.11,0xf0f1f0)}for(let i=1;i<post.length;i++)for(const y of [.3,.62,.92])B.beam(up(post[i-1],y),up(post[i],y),.055,.03,0xf0f1f0,0);k.fence(post,.27,G0)
  const sign=look(N(1261.4,497),80);box(sign,0,2.4,0,.8,1.56,.07,0x17181b,2);put(a.案内縦,sign,0,2.4,.042,.75,1.48);rod(sign(0,3.18,0),sign(0,top,0),.028,0x17181b,2,8)
  for(const [x,y]of [[1287.1,531.3],[1294,537]]){const s=look(N(x,y),x<1290?37:43);box(s,0,.56,0,.86,1.08,.48,0xe9eaec);box(s,0,.05,.01,.88,.06,.5,0x2a2b2e);box(s,0,1.22,-.05,.42,.24,.2,0x3e4a57,2);k.line(s(-.25,0),s(.25,0),.42,G0)}
  const pillar=N(1330,477.5);drum(pillar,G0,top-G0,.24,0xd9d8d4,0,mobile?14:24);disk(pillar,.24,G0)
  for(const [x,y,deg]of [[1341,464,300],[1337,472.5,300],[1307,463,130]]){const s=look(N(x,y),deg);for(const [i,j,m,o]of [[-1,1,1,1],[1,-1,-1,-1]])G.quad(s(i*.25,G0,j*.2),s(m*.25,G0,o*.2),s(m*.25,.42,o*.2),s(i*.25,.42,j*.2),0xdfeaf0,0,.14);G.quad(s(-.25,.42,.2),s(.25,.42,.2),s(.25,.42,-.2),s(-.25,.42,-.2),0xe6f0f4,0,.2);k.line(s(-.08,0),s(.08,0),.36,G0)}
  for(const [x,y]of [[1318,432],[1333,438],[1348,444]]){const p=N(x,y+4);box(look(p,200),0,3.34,0,.3,.14,.3,0x26272b)}
}
// 1階西「リボーンチャレンジ」。週替わりの出展物は残さず、協会24.024秒に写る固定の壁・天井灯・柱・仕切り・順路だけを作る。
// 撮影位置は設計者1階図の柱と壁端で解いた。仕切りの挿絵は作品なので、離れて見える色の広がりだけにする。
// アトリウムの木壁に開口がないと入れないため、osaka-entry.js が challengeBay を出したときだけ組み立てる。
export function rebornChallenge(k){
  const {V,up,along,curve,white,lit,wood,tau,B,floor,box,plate,wall,rod,drum,put,mural,rail,disk,mobile}=k
  const {P,look,partition}=fittings(k),L=a=>a.map(q=>P(...q)),warm=0xb7a890,top=3.92
  // 上・中・下の色を縦にもなだらかにつなぐ。
  const mix=(p,q,t)=>[1,3,5].map(i=>Math.round(parseInt(p.slice(i,i+2),16)*(1-t)+parseInt(q.slice(i,i+2),16)*t))
  const tone=(c,w,h,...rows)=>{const n=26;for(let j=0;j<n;j++){const u=j/(n-1)*(rows.length-1),i=Math.min(rows.length-2,Math.floor(u)),t=u-i,g=c.createLinearGradient(0,0,w,0);rows[i].forEach((v,m)=>g.addColorStop(m/(rows[i].length-1),`rgb(${mix(v,rows[i+1][m],t*t*(3-2*t))})`));c.fillStyle=g;c.fillRect(0,j*h/n,w,h/n+1)}}
  const a=k.art({
    幕長:[440,146,(c,w,h)=>tone(c,w,h,['#f0d3b0','#dfd3b4','#f1d0b8','#efc9c4','#eec6cb','#cfe6d2'],['#dfd9b4','#d9b0a4','#d08a90','#e6c77c','#eac974','#ecd59a'],['#d9b784','#94c3ae','#a9d0b4','#e6b5b6','#e4b07c','#c9dfbc'])],
    幕奥:[260,130,(c,w,h)=>{tone(c,w,h,['#cfdccb','#dcb07c','#cdbf9e','#93bd6a','#4c7a66'],['#cf9f7c','#d9b668','#93bd94','#b3c05c','#5d8a5c'],['#c48a68','#d4b060','#7fb79c','#b9bd58','#96526c']);letter(c,'幸福寿命',w*.83,17,15,'#ffffff',600);[...'の実現を目指して'].forEach((t,i)=>letter(c,t,w*.95,17+i*13.6,14,'#ffffff',600))}],
    幕左:[300,130,(c,w,h)=>tone(c,w,h,['#c3e0d6','#cfe4dd','#e9cccb','#ecd6d1','#c5dfd8'],['#cbd9a4','#cfddd0','#e3beb8','#d8a27c','#c9d8b6'])],
    順路:[52,40,(c,w,h)=>{flat(c,w,h,'#fbfbf9');letter(c,'順路',w/2,12,14,'#7a2433',700);letter(c,'Route',w/2,24,6.5,'#7a2433',600);c.fillStyle='#8c2a3a';c.fillRect(8,31,w-20,3.4);c.beginPath();c.moveTo(w-6,32.7);c.lineTo(w-14,28);c.lineTo(w-14,37.4);c.fill()}],
    札:[70,78,(c,w,h)=>{flat(c,w,h,'#f4f1ea');letter(c,'リボーンチャレンジ',w/2,10,6.4,'#4d4a45',600);lines(c,8,20,w-16,10,5.4)}]
  })
  const outer=curve(L([[1180,427],[1150,425],[1112,431],[1068,448],[1041,468],[1018,496],[1006,519],[1003,530]].reverse()),false,3)
  const stair=L([[1069,555],[1003,530]]),east=curve(L([[1180,427],[1184,452],[1194,481],[1206,496.5]]),false,3)
  const lip=L([[1204.1,497.5],[1187.5,495.4],[1172,496],[1157,498.7],[1142.7,503.1],[1129.3,509.1],[1116.1,516.5],[1100.3,526.4],[1085.3,538],[1074.2,551.5],[1070,558.8]])
  const area=[...outer,...east,...lip],over=P(2.2,3.6).sub(P(0,0))
  // 木壁線の外に床の切れ目が約20cm残るので、歩く床だけアトリウム側へ重ねる。
  floor([...outer,...east,...lip.map(p=>p.clone().add(over))],G0);plate(area,G0+.004,0xa5957d);plate(area,top,0xcdc6ba)
  for(const p of [stair,outer,east]){wall(p,G0,top,warm);k.fence(p,.235,G0)}
  for(const p of [stair,outer,east])for(let i=1;i<p.length;i++)B.beam(up(p[i-1],.05),up(p[i],.05),.08,.02,0x8f8068,0)
  // 右端は開口の上端が低く、白い下がり壁で天井へつながる。
  wall(L([[1206,496.5],[1190,494.2],[1176,494.6]]),3.15,top,0xe6e0d5)
  // 放射状の先細りの灯具。天井を3.9mとすると一本約6m。
  for(const [x,y,u,v]of [[1085.5,552.1,1034.7,531.8],[1093.2,539,1042.6,513.1],[1101.6,526.9,1054.2,495.9],[1111.7,515.7,1067.1,479.9],[1123.6,505.9,1083.1,466.4],[1136.6,498,1099.2,452.2],[1150.5,491.7,1116,440.5],[1166.9,486.5,1136.1,433.2]]){
    const t=x<1090?.12:0,p=P(x+(u-x)*t,y+(v-y)*t),q=P(u,v),s=along(p,q),l=p.distanceTo(q)/2
    B.quad(s(-l,top-.012,.12),s(l,top-.012,.075),s(l,top-.012,-.075),s(-l,top-.012,-.12),0xf6fbff,lit)
  }
  // 木の柱、入口正面の折れた仕切り、右奥の箱形の仕切り、左奥の壁沿いの幕。
  const pillar=look(P(1127,500),28);box(pillar,0,top/2,0,.68,top-.02,.68,0xc58a55,wood);disk(P(1127,500),.42,G0)
  const front=L([[1102.9,530.7],[1123.5,517],[1144,503.7],[1164.7,495.2]]);partition(front,G0,2.42,0xe4d3c4,.32,0,G0);mural(a.幕長,front,.03,2.41,.014)
  const back=L([[1167.7,457.3],[1200.5,493]]);partition(back,G0,2.33,0x8fc7a6,.36,0,G0);mural(a.幕奥,back,.03,2.32,.014)
  const left=L([[1060,548.5],[1007,528]]),far=curve(L([[1007,528],[1010,518],[1019,502],[1031,486]]),false,3)
  partition(left,G0,2.45,0xcfe3d8,.3,0,G0);partition(far,G0,2.45,0xcfe3d8,.12,0,G0);mural(a.幕左,left,.03,2.44,.014);mural(a.幕左,far,.03,2.44,.014)
  box(look(P(1193.4,486.3),208),0,2.95,0,.34,.34,.05,0x2fa86c,lit);rod(P(1193.4,486.3,3.12),P(1193.4,486.3,top),.01,0xd8d2c6)
  // 順路のベルト。立札と白い掲示は文のある面だけを表に向ける。
  const line=L([[1122.1,533.7],[1133.2,521.4],[1148.3,514.1],[1160.4,510.8]]);rail(line,0x26315e,G0)
  for(const [i,f]of [[1,.55],[2,.6]]){const s=along(line[i],line[i+1]),l=line[i].distanceTo(line[i+1]);box(s,(f-.5)*l,.76,.012,.34,.27,.006,white);put(a.順路,s,(f-.5)*l,.76,.02,.33,.26)}
  const notice=along(P(1204.1,497.4),P(1220.8,501.6));for(const x of [-.05,.75]){box(notice,x,1.41,.025,.62,.72,.012,0xf4f1ea);put(a.札,notice,x,1.41,.034,.61,.71)}
}
