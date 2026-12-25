// C09 都市パネル4面。水際・川・環状と放射の街路は会期写真の版面から比率で起こし、細街路と粒は密度に従う近似。
// 赤成分=金の量、緑成分=色（0:橙、1:黄）。
const tau=Math.PI*2
function random(seed){let s=seed;return ()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296}
const tokyo={
  bay:[[.756,.406],[.79,.425],[.841,.427],[.87,.45],[.898,.483],[.943,.552],[.955,.63],[.92,.692],[.895,.74],[.87,.776],[.83,.846],[.773,.909],[.716,.93],[.7,.965],[.716,1.01],[.386,1.01],[.398,.944],[.443,.846],[.511,.79],[.551,.741],[.52,.7],[.511,.65],[.5,.622],[.505,.57],[.5,.524],[.511,.461],[.5625,.447],[.58,.482],[.625,.482],[.67,.503],[.716,.503],[.727,.454]],
  rivers:[[8.5,[[.33,.14],[.42,.154],[.47,.18],[.511,.238],[.574,.245],[.614,.308],[.634,.37],[.62,.475]]],[8.5,[[.685,.0],[.688,.12],[.682,.217],[.7,.3],[.739,.357],[.756,.406]]],[6.5,[[.097,.468],[.205,.517],[.307,.566],[.37,.63],[.41,.706],[.455,.713],[.528,.713]]],[2.4,[[.585,.27],[.572,.32],[.555,.35]]],[3,[[.722,.385],[.68,.44],[.665,.5]]]],
  parks:[[.414,.427,.011],[.43,.402,.009],[.455,.42,.008],[.492,.398,.014]]
}
const newyork={
  water:[
    [[.455,.7],[.395,.82],[.3,.91],[.21,.95],[.15,1.01],[1.01,1.01],[1.01,.75],[.86,.725],[.73,.79],[.635,.83],[.625,.8],[.62,.783],[.525,.785],[.49,.71],[.472,.7]],
    [[.655,.0],[.69,.0],[.625,.25],[.565,.42],[.52,.5],[.5,.6],[.49,.72],[.462,.71],[.452,.64],[.47,.53],[.53,.41],[.585,.25]],
    [[.5,.5],[.6,.42],[.63,.31],[.68,.24],[.7,.26],[.645,.33],[.615,.44],[.515,.53]],
    [[.68,.24],[.81,.2],[.8,.04],[1.01,.06],[1.01,.2],[.9,.26],[.86,.33],[.8,.27],[.76,.33],[.72,.27]],
    [[.645,.715],[.71,.64],[.79,.615],[.855,.65],[.835,.72],[.72,.75]],
    [[.367,.4],[.33,.47],[.29,.55],[.3,.61],[.355,.6],[.36,.52],[.4,.42]],
    [[.355,.6],[.3,.61],[.24,.68],[.2,.76],[.22,.78],[.28,.7],[.37,.63]]
  ]
}
const london={river:[[0,.62],[.07,.57],[.13,.6],[.2,.58],[.24,.52],[.29,.5],[.33,.56],[.38,.55],[.42,.51],[.47,.5],[.51,.525],[.54,.6],[.57,.6],[.6,.52],[.66,.49],[.7,.52],[.75,.5],[.86,.47],[1,.45]],lea:[[.62,.02],[.635,.15],[.625,.28],[.645,.4],[.655,.49]]}
export function cityArt(g,id,w,h){
  const r=random({tokyo:311,beijing:97,london:1203,newyork:733}[id])
  const ink=(m,y,a=1)=>`rgba(${Math.round(255*m)},${Math.round(255*y)},0,${a})`
  g.lineCap='round';g.lineJoin='round'
  const path=(p,close)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));if(close)g.closePath()}
  // 折れ点の多い川は中点を通る二次曲線でつなぐ。
  const curve=p=>{g.beginPath();g.moveTo(p[0][0]*w,p[0][1]*h);for(let i=1;i<p.length-1;i++){const a=p[i],b=p[i+1];g.quadraticCurveTo(a[0]*w,a[1]*h,(a[0]+b[0])/2*w,(a[1]+b[1])/2*h)}const e=p[p.length-1];g.lineTo(e[0]*w,e[1]*h)}
  const glow=(x,y,rx,m,a,yel=.25)=>{const q=g.createRadialGradient(x*w,y*h,0,x*w,y*h,rx*w);q.addColorStop(0,ink(m,yel,a));q.addColorStop(.45,ink(m,yel,a*.55));q.addColorStop(1,ink(m,yel,0));g.fillStyle=q;g.fillRect(0,0,w,h)}
  const dot=(x,y,s,m,yel,a=1)=>{g.fillStyle=ink(m,yel,a);g.beginPath();g.arc(x*w,y*h,s,0,tau);g.fill()}
  // 近い点どうしを結ぶ不規則な街路網。
  function web(n,density,width,m,yel,wobble=.014){
    const step=1/n,node=new Map()
    const at=(i,j)=>{const k=i*999+j;if(!node.has(k))node.set(k,[(i+.1+.8*r())*step,(j+.1+.8*r())*step*w/h]);return node.get(k)}
    for(let j=0;j<n*h/w+1;j++)for(let i=0;i<n;i++){
      const a=at(i,j)
      for(const [di,dj] of [[1,0],[0,1],[1,1]]){
        if(di&&dj&&r()>.28||r()<.12)continue
        const b=at(i+di,j+dj),d=density((a[0]+b[0])/2,(a[1]+b[1])/2)
        if(r()>d*1.35)continue
        g.strokeStyle=ink(m*(.45+.55*Math.min(1,d))*(.7+.3*r()),yel*(.6+.4*r()),.95);g.lineWidth=width*(.55+.75*d*r())
        g.beginPath();g.moveTo(a[0]*w,a[1]*h);g.quadraticCurveTo(((a[0]+b[0])/2+(r()-.5)*wobble)*w,((a[1]+b[1])/2+(r()-.5)*wobble)*h,b[0]*w,b[1]*h);g.stroke()
      }
    }
  }
  const spray=(n,density,s,yel)=>{for(let i=0;i<n;i++){const x=r(),y=r();if(r()<density(x,y))dot(x,y,s*(.35+r()*r()),.55+.45*r(),yel*(.5+.5*r()))}}
  const bell=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2/(sx*sx)+(y-cy)**2/(sy*sy)))
  if(id==='tokyo'){
    const density=(x,y)=>.16+.95*bell(x,y,.46,.4,.27,.33)+.42*bell(x,y,.8,.36,.2,.14)+.3*bell(x,y,.28,.82,.3,.22)
    glow(.47,.42,.36,.42,.62,.12);glow(.8,.38,.2,.42,.55,.05);glow(.92,.74,.1,.55,.6,.1);glow(.36,.94,.16,.46,.5,.1)
    web(46,density,1.5,.78,.5);web(20,(x,y)=>Math.min(1,.35+density(x,y)),2.5,.95,.78,.03)
    // 都心から放射する幹線と環状線。
    for(let i=0;i<17;i++){const a=-2.9+i*.355,l=.3+.38*r();const p=[];for(let k=0;k<=6;k++){const q=.03+l*k/6;p.push([.465+q*Math.cos(a+.16*Math.sin(k*1.1+i)),.4+q*Math.sin(a+.16*Math.sin(k*1.1+i))*w/h])}g.strokeStyle=ink(1,.8);g.lineWidth=2.5;curve(p);g.stroke()}
    for(const [q,l] of [[.055,1.8],[.105,2.3],[.165,2.4],[.25,1.9]]){g.strokeStyle=ink(.95,.74,.9);g.lineWidth=l;const p=[];for(let k=0;k<=22;k++){const a=2.1+4.2*k/22;p.push([.462+q*Math.cos(a)*(1+.05*Math.sin(k)),.4+q*Math.sin(a)*w/h*(1+.05*Math.cos(k*1.7))])}curve(p);g.stroke()}
    // 都心から外へ細かく伸びる街路と、それを結ぶ弧。
    for(let i=0;i<520;i++){const a=tau*r(),q=.015+.3*r()*r(),l=.02+.055*r(),x=.462+q*Math.cos(a),y=.4+q*Math.sin(a)*w/h;if(r()>density(x,y)*1.2)continue;const t=r()<.62?a+(r()-.5)*.3:a+Math.PI/2+(r()-.5)*.2;g.strokeStyle=ink(.72+.28*r(),.55+.3*r(),.85);g.lineWidth=.8+.7*r();path([[x,y],[x+l*Math.cos(t),y+l*Math.sin(t)*w/h]]);g.stroke()}
    spray(4200,density,2.4,1)
    for(let i=0;i<74;i++){const x=.03+.9*r(),y=.04+.92*r();if(density(x,y)>.26){dot(x,y,5+3*r(),.9,.75,.5);for(let k=0;k<7;k++)dot(x+(r()-.5)*.017,y+(r()-.5)*.02,1.3+1.3*r(),1,1)}}
    g.fillStyle='#000';path(tokyo.bay,true);g.fill()
    // 湾岸の埋立地。短い矩形の区画と岸壁の灯り。
    for(const [x,y,a,b,t] of [[.525,.5,.03,.05,-.5],[.545,.47,.026,.03,.7],[.525,.62,.024,.03,-.4],[.535,.68,.017,.05,-.35],[.6,.5,.012,.035,.1],[.69,.49,.05,.028,-.45],[.5,.79,.06,.022,-.4],[.46,.835,.05,.022,-.42],[.42,.88,.045,.03,-.6],[.385,.92,.03,.04,.4],[.4,.96,.018,.05,.3]]){
      g.save();g.translate(x*w,y*h);g.rotate(t);g.fillStyle=ink(.42,.2);g.fillRect(-a*w/2,-b*h/2,a*w,b*h);g.strokeStyle=ink(.95,.62);g.lineWidth=2;g.setLineDash([5,3]);g.strokeRect(-a*w/2,-b*h/2,a*w,b*h);g.setLineDash([]);for(let k=0;k<9;k++){g.fillStyle=ink(.9,.7);g.fillRect((r()-.5)*a*w,(r()-.5)*b*h,4,2)}g.restore()
    }
    g.strokeStyle=ink(.62,.3,.85);g.lineWidth=2.4;curve(tokyo.bay.slice(0,16));g.stroke()
    for(let i=0;i<360;i++){const k=1+Math.floor(r()*13),a=tokyo.bay[k],b=tokyo.bay[k+1],t=r();dot(a[0]+(b[0]-a[0])*t+(r()-.3)*.035,a[1]+(b[1]-a[1])*t+(r()-.5)*.03,2+4*r(),.6+.3*r(),.35,.75)}
    // 東京湾アクアライン。海上に出ている区間だけ。
    g.strokeStyle=ink(.8,.25);g.lineWidth=2.6;path([[.655,.873],[.706,.94]]);g.stroke()
    for(const [x,y,s] of tokyo.parks){g.fillStyle='#000';g.beginPath();g.ellipse(x*w,y*h,s*w,s*w*.85,.4,0,tau);g.fill()}
    for(const [l,p] of tokyo.rivers){g.strokeStyle='#000';g.lineWidth=l*2;curve(p);g.stroke();g.strokeStyle=ink(.9,.6,.8);g.lineWidth=1.4;for(const o of [-1,1]){curve(p.map(([x,y])=>[x+o*l/w*1.02,y+o*l/h*.55]));g.stroke()}}
  }
  if(id==='beijing'){
    const cx=.5,cy=.56
    const density=(x,y)=>.05+1.0*bell(x,y,cx,cy,.21,.25)+.24*bell(x,y,.46,.5,.42,.46)
    glow(cx,cy,.27,.62,.72,.42)
    web(40,density,1.5,.8,.72,.006)
    // 直交街路と二環から六環。内側ほど矩形に近い。
    for(let i=-13;i<=13;i++){const e=.2-.0065*Math.abs(i);g.strokeStyle=ink(.86,.8,.9);g.lineWidth=1.6;path([[cx+i*.0155,cy-e],[cx+i*.0155,cy+e]]);g.stroke();path([[cx-e*.84,cy+i*.0185],[cx+e*.84,cy+i*.0185]]);g.stroke()}
    ;[[.036,.34,3],[.066,.3,3.2],[.1,.38,3.2],[.142,.62,3.4],[.265,.92,2.6]].forEach(([a,k,l])=>{g.strokeStyle=ink(1,.92);g.lineWidth=l;g.beginPath();const b=a*w/h*.97;g.roundRect?g.roundRect((cx-a)*w,(cy-b)*h,2*a*w,2*b*h,a*k*w):g.ellipse(cx*w,cy*h,a*w,b*h,0,0,tau);g.stroke()})
    for(let i=0;i<20;i++){const a=i*tau/20+.09*Math.sin(i*5),l=.3+.24*r(),p=[];for(let k=0;k<=7;k++){const q=.13+l*k/7,b=a+.1*Math.sin(k*.9+i*2);p.push([cx+q*Math.cos(b),cy+q*Math.sin(b)*w/h])}g.strokeStyle=ink(.95,.8);g.lineWidth=2.6-.6*r();curve(p);g.stroke();for(let k=2;k<8;k++){const [x,y]=p[Math.min(7,k)];for(let j=0;j<3;j++){g.lineWidth=1.3;path([[x,y],[x+(r()-.5)*.08,y+(r()-.5)*.09]]);g.stroke()}dot(x,y,3+3*r(),.85,.65,.7)}}
    spray(1500,density,2.4,.95);dot(cx,cy,9,1,1,.55)
  }
  if(id==='london'){
    const shape=(x,y)=>Math.max(0,1-((x-.5)**2/.235+(y-.5)**2/.27))
    const density=(x,y)=>Math.min(1,.04+1.5*shape(x,y))
    glow(.5,.5,.5,.5,.8,.1);glow(.6,.26,.2,.6,.55,.6)
    web(74,density,2.4,.74,.24,.012);web(34,density,2.6,.92,.5,.02);web(15,(x,y)=>.2+density(x,y),3,1,.72,.03)
    // 緑地と貯水池の黒い抜け。
    for(let i=0;i<150;i++){const x=.04+.92*r(),y=.04+.92*r(),s=(3+13*r()*r())*(1+.8*Math.hypot(x-.5,y-.5));g.fillStyle='#000';g.beginPath();for(let k=0;k<7;k++){const a=k*tau/7,q=s*(.55+.8*r());g[k?'lineTo':'moveTo'](x*w+q*Math.cos(a),y*h+q*.8*Math.sin(a))}g.closePath();g.fill()}
    g.strokeStyle='#000';g.lineWidth=13;curve(london.lea);g.stroke();for(const [x,y] of [[.625,.1],[.63,.2],[.62,.31]]){g.fillStyle='#000';g.beginPath();g.ellipse(x*w,y*h,20,30,.2,0,tau);g.fill()}
    g.lineWidth=11;curve(london.river);g.stroke();g.lineWidth=17;curve(london.river.slice(11));g.stroke()
    g.strokeStyle=ink(1,.8,.75);g.lineWidth=1.5;curve(london.river.map(([x,y])=>[x,y-.012]));g.stroke()
    spray(2400,density,2.2,.7)
  }
  if(id==='newyork'){
    const density=(x,y)=>Math.min(1,Math.max(.03,1.15*bell(x,y,.52,.52,.5,.5)-.1))
    glow(.5,.5,.6,.55,.85,.06);glow(.7,.45,.3,.62,.6,.1);glow(.6,.18,.16,.62,.5,.12)
    // 街区の面を少しずつ違う向きの格子で埋める。
    for(let i=0;i<330;i++){
      const x=r(),y=r(),d=density(x,y);if(r()>d)continue
      const a=x>.5&&y>.35?-.24+.5*r():x>.52?.95:.5*r()-.6,s=22+34*r()
      g.save();g.translate(x*w,y*h);g.rotate(a);g.fillStyle=ink(.5+.16*r(),.12+.1*r(),.7*d);g.fillRect(-s,-s*.6,2*s,1.2*s);g.strokeStyle=ink(.86,.42,.75*d);g.lineWidth=1.1
      for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*s/3,-s*.6);g.lineTo(k*s/3,s*.6);g.stroke()}for(let k=-4;k<=4;k++){g.beginPath();g.moveTo(-s,k*s*.15);g.lineTo(s,k*s*.15);g.stroke()}
      g.restore()
    }
    web(24,density,2.3,.95,.5,.02)
    g.fillStyle='#000'
    for(const p of newyork.water){path(p,true);g.fill()}
    for(let i=0;i<72;i++){const x=.05+.9*r(),y=.05+.85*r(),s=3+15*r()*r()*(x<.42||x>.72?1.7:1);g.beginPath();for(let k=0;k<6;k++){const a=k*tau/6,q=s*(.5+.9*r());g[k?'lineTo':'moveTo'](x*w+q*Math.cos(a),y*h+q*Math.sin(a))}g.closePath();g.fill()}
    // マンハッタンの細長い島は川の間に残し、水際の縁だけを明るくする。
    for(const p of newyork.water){g.strokeStyle=ink(.95,.45,.7);g.lineWidth=1.8;path(p,true);g.stroke()}
    g.fillStyle='#000';g.fillRect(0,h*.985,w,h);g.fillRect(w*.985,0,w,h*.4)
    // 砂州と橋。
    g.strokeStyle=ink(.85,.36);g.lineWidth=6;curve([[.635,.835],[.73,.795],[.86,.735],[1,.755]]);g.stroke()
    g.strokeStyle=ink(.85,.5);g.lineWidth=2;for(const p of [[[.462,.715],[.49,.712]],[[.8,.62],[.795,.745]],[[.72,.65],[.69,.8]],[[.56,.33],[.6,.34]]]){path(p);g.stroke()}
    spray(2200,density,2,.85)
  }
}
