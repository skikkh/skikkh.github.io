// サテライトスタジオ東「困った木の柱」17本。(u,v)は棟の座標、単位m。
// 太さ・段の高さ・傾きは会場の点群断面、段の素材と向きは木材提供元の現地写真（2025年5月22日）と竣工写真、
// 08番のカナリーヤシとヒマラヤスギは玉川学園の現地写真で照合した。柱頭の高さは竣工写真2枚からカメラを逆算した約4.0m。
import {wood,noise,mix,rgb,wave} from './satellite-timber.js'
import {carve,melt,rod,saw,outline} from './satellite-carve.js'
const TAU=Math.PI*2,HEAD=4
// 丸太。path は [高さ, u, v, 半径]。瘤は [高さ, 角度, 出, 高さの広がり, 角度の広がり]
function trunk(B,path,{tex='cedar',hue=0xffffff,sides=30,step=.11,lump=.035,flat=[1,1,0],bumps=[],seed=1,jag=[0,0],caps=['pale','pale'],capHue=0xffffff,dent=null,shade=null}={}){
 const lo=path[0][0],hi=path.at(-1)[0],rows=Math.max(2,Math.ceil((hi-lo)/step))
 const at=y=>{let k=0;while(k<path.length-2&&y>path[k+1][0])k++;const a=path[k],b=path[k+1],t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0]||1)));return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]}
 const [fx,fz,fa]=flat,tone=rgb(hue)
 const point=(y,g,extra=0)=>{
  const [u,v,r0]=at(y),c=Math.cos(g),s=Math.sin(g),q=g/TAU
  let r=r0*(1+lump*(wave(q*5,seed,5)*.8+wave(q*3+9,seed+y*.0,3)*.6+wave(y*2.1,seed+2)*.55)+lump*.8*wave(q*8+Math.floor(y*3)*0,seed+5,8)*wave(y*4.3+q*0,seed+6))
  for(const [by,bg,out,sy,sg]of bumps){let d=g-bg;d-=TAU*Math.round(d/TAU);r+=out*Math.exp(-(((y-by)/sy)**2)-(d/sg)**2)}
  // 断面の偏り
  const ca=Math.cos(g-fa),sa=Math.sin(g-fa),k=1/Math.hypot(ca/fx,sa/fz);r=r*k+extra
  return [u+r*c,y,v+r*s]
 }
 const edge=(j,g)=>j===0?jag[0]*(wave(g/TAU*9,seed+11,9)*.6+wave(g/TAU*21,seed+12,21)*.4):j===rows?jag[1]*(wave(g/TAU*9,seed+13,9)*.6+wave(g/TAU*21,seed+14,21)*.4):0
 const ang=i=>i/sides*TAU,yy=j=>lo+(hi-lo)*j/rows
 const grid=(j,i)=>{const p=point(yy(j),ang(i),dent?dent(yy(j),ang(i)):0);p[1]+=edge(j,ang(i));return p}
 const r=(path[0][3]+path.at(-1)[3])/2,span=Math.max(1,Math.round(TAU*r/wood[tex][4]))*wood[tex][4],s0=noise(seed*7.7),t0=noise(seed*3.3)*wood[tex][5]
 B.skin(rows,sides,grid,{tex,wrap:true,s:i=>span*(i/sides),t:j=>yy(j)+t0,hue:(j,i)=>{const y=yy(j),k=.93+.1*wave(i/sides*4+s0,seed+20,4)+.05*wave(y*3,seed+21);return tone.map((x,m)=>x*k*(shade?shade(y,ang(i))[m]??1:1))}})
 const ring=j=>Array.from({length:sides},(_,i)=>grid(j,i))
 if(caps[0]&&lo>.03)B.cut(ring(0),[0,-1,0],caps[0],rgb(capHue,.94))
 if(caps[1])B.cut(ring(rows),[0,1,0],caps[1],rgb(capHue))
 return {point,at,sides}
}
// 残った樹皮。角度の両端が高さで変わる帯を、木肌より一枚ぶん外側に張る
function bark(B,log,lo,hi,from,to,{tex='cedar',hue=0xffffff,thick=.013,seed=1,cols=16,step=.1}={}){
 const rows=Math.max(3,Math.ceil((hi-lo)/step)),tone=rgb(hue),yy=j=>lo+(hi-lo)*j/rows
 const g=(j,i)=>{const y=yy(j),a=from(y)+.09*wave(y*6,seed)+.05*wave(y*17,seed+1),b=to(y)+.09*wave(y*6,seed+2)+.05*wave(y*17,seed+3);return mix(a,b,i/cols)}
 const at=(j,i)=>{const p=log.point(yy(j),g(j,i),thick*(.8+.4*noise(j*3+i*5+seed)));if(j===0||j===rows)p[1]+=.035*wave(i*.9,seed+(j?4:5));return p}
 const r=log.at((lo+hi)/2)[2]
 B.skin(rows,cols,at,{tex,s:i=>r*(to(lo)-from(lo))*i/cols+noise(seed)*.1,t:j=>yy(j)+noise(seed+4),hue:(j,i)=>tone.map(x=>x*(.92+.14*noise(j*7+i*3+seed)))})
 // 皮の厚みの小口
 const dark=rgb(0x6b4c36);for(const i of [0,cols])for(let j=0;j<rows;j++){const a=at(j,i),b=at(j+1,i),p=log.point(yy(j),g(j,i),-.004),q=log.point(yy(j+1),g(j+1,i),-.004),n=B.unit(B.cross(B.sub(b,a),B.sub(p,a)));B.face([a,b,q,p],n,'strip',dark,{fit:[.05,.08]})}
 for(const j of [0,rows])for(let i=0;i<cols;i++){const a=at(j,i),b=at(j,i+1),p=log.point(a[1],g(j,i),-.004),q=log.point(b[1],g(j,i+1),-.004);B.face([a,b,q,p],[0,j?1:-1,0],'strip',dark,{fit:[.08,.05]})}
}
// 水に浸かっていた丸太のまだら。茶の染み、灰色のくすみ、白く残る粉
const stain=(y,g)=>{const q=g/TAU,w=(n,p,h,s)=>wave(q*p+n,s,p)*.6+wave(y*h+wave(q*p,s+1,p)*.8,s+2)*.6,b=soft((w(0,7,1.6,301)-.05)*2.6),k=soft((w(0,5,1.1,311)-.1)*2.4),f=soft((w(0,11,3.4,321)-.3)*3);return [1-.1*b-.3*k+.12*f,1-.24*b-.29*k+.16*f,1-.38*b-.25*k+.24*f]}
const soft=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
// 01の根元の洞。松脂を採った跡が縦に長くくぼみ、縁の皮が巻き込み、底は灰色に固まっている（竣工写真003・009）
const scar=(()=>{
 const Y=.35,G=-1.115,H=.285,W=.088,R=.366,E=2.7,taper=s=>1-.3*soft(-s),lean=.016
 const k=(y,g)=>{const b=(y-Y)/H;let d=g-G;d-=TAU*Math.round(d/TAU);const a=(d*R-lean*b)/W/taper(Math.max(-1,b));return (Math.abs(a)**E+Math.abs(b)**E)**(1/E)}
 const rows=[[1.36,-.006,0x5b4a40],[1.2,.012,0x8d7b6d],[1.07,.013,0x75645a],[.985,-.014,0x241b16],[.87,-.05,0x15100d],[.74,-.06,0x55544f],[.62,-.056,0x7c7d7d]],n=36
 return {k,draw(B,log){
  const at=(j,i)=>{const t=i/n*TAU,p=x=>Math.sign(x)*Math.abs(x)**(2/E),c=p(Math.cos(t)),s=p(Math.sin(t)),[q,out]=rows[j],w=q*(1+.07*wave(i/n*9,41,9)+.03*wave(i/n*18,42,18)),lip=out>0?out*(.45+1.1*noise(i*1.9+j))*(1-.7*soft(-s)):out*(1+.14*wave(i/n*5+j,43));return log.point(Math.max(.002,Y+H*w*s),G+(W*w*c*taper(s)+lean*w*s)/R,lip)}
  B.skin(rows.length-1,n,at,{tex:'grey',wrap:true,s:i=>i/n*.5,t:j=>j*.06+.3,hue:(j,i)=>rgb(rows[j][2],.82+.3*noise(i*2.3+j*5.1))})
  const q=Array.from({length:n},(_,i)=>at(rows.length-1,i)),m=[Math.cos(G),0,Math.sin(G)];B.plate(q,m,'grey',q.map((p,i)=>[.5+.11*Math.cos(i/n*TAU),.5-(p[1]-Y)/1.2]),rgb(0x7c7d7d))
 }}
})()
// 松の樹皮。ゆがめた亀甲の網に沿って、板を一枚ずつ浮かせる。板の間の溝には下の暗い面が見える
function pine(B,log,lo,hi,open,{seed=1,n=50,rows=13,thick=.0085,lift=0,dim=1}={}){
 const R=log.at((lo+hi)/2)[2],warp=b=>{const t=b/rows;return lo+(hi-lo)*t*(.8+.2*t)},tones=[0xc2ae9d,0xa99689,0xd0b79f,0x9d8a80,0xb8a08c,0xc9b4a6]
 const knot=(x,y)=>{const a=((Math.round(x*2)%(2*n))+2*n)%(2*n),b=Math.round(y*3);return [x+(noise(a*3.7+b*11.3+seed)-.5)*.6,y+(noise(a*5.1+b*7.9+seed+9)-.5)*.46]}
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
  const x=i+(j&1?.5:0),id=i*7.3+j*13.9+seed,hex=[[0,2/3],[-.5,1/3],[-.5,-1/3],[0,-2/3],[.5,-1/3],[.5,1/3]].map(([a,b])=>knot(x+a,j+b)),q=[]
  // 尖った上下の角を落とす
  hex.forEach((p,m)=>{if(m%3)q.push(p);else for(const o of [5,1]){const t=hex[(m+o)%6];q.push([mix(p[0],t[0],.13),mix(p[1],t[1],.13)])}})
  const c=q.reduce((a,p)=>[a[0]+p[0]/8,a[1]+p[1]/8],[0,0]),g=c[0]/n*TAU,y=warp(c[1]);let d=g-Math.PI*2*Math.round(g/TAU);const fit=q.map(p=>Math.min(hi,Math.max(lo,warp(p[1]))));if(Math.max(...fit)-Math.min(...fit)<.022||open(y,d))continue
  const up=thick*(.55+.9*noise(id)),gap=.95,at=(k,p,e)=>log.point(Math.min(hi,Math.max(lo+.002,warp(c[1]+(p[1]-c[1])*k))),(c[0]+(p[0]-c[0])*k)/n*TAU,e+lift),hue=rgb(tones[Math.floor(noise(id+2)*tones.length)],.8*dim+.3*noise(id+4)),edge=hue.map(v=>v*.42)
  const o=[.12+.76*noise(id+5),.1+.8*noise(id+6)]
  B.skin(1,8,(r,m)=>at(r?.8:gap,q[m],r?up*(.8+.4*noise(id+m)):-.003),{tex:'grey',wrap:true,s:m=>m*.012+.05,t:r=>r*.012+.1,hue:r=>r?hue:edge})
  B.plate(q.map((p,m)=>at(.8,p,up*(.8+.4*noise(id+m)))),[Math.cos(g),0,Math.sin(g)],'grey',q.map(p=>[o[0]+(p[0]-c[0])*TAU*R/n/.55,o[1]-(p[1]-c[1])*(hi-lo)/rows/1.2]),hue)
 }
}
// 枝。二点を結び、先を切る
export function branch(B,p,q,r,R,{tex='strip',hue=0xffffff,sides=12,bend=[0,0,0],end='pale',endHue=0xffffff,seed=1,lump=.04,rows=4}={}){
 const d=B.unit(B.sub(q,p)),e=B.unit(B.cross(d,Math.abs(d[1])>.85?[1,0,0]:[0,1,0])),f=B.cross(d,e),tone=rgb(hue),L=Math.hypot(...B.sub(q,p))
 const mid=t=>p.map((x,m)=>mix(x,q[m],t)+bend[m]*4*t*(1-t)),at=(j,i)=>{const t=j/rows,g=i/sides*TAU,w=mix(r,R,t)*(1+lump*wave(g/TAU*4+j*.7,seed,4)),c=Math.cos(g)*w,s=Math.sin(g)*w;return mid(t).map((x,m)=>x+e[m]*c+f[m]*s)}
 const round=Math.max(1,Math.round(TAU*r/wood[tex][4]))*wood[tex][4]
 B.skin(rows,sides,at,{tex,wrap:true,out:-1,s:i=>round*i/sides,t:j=>L*j/rows+noise(seed),hue:(j,i)=>tone.map(x=>x*(.92+.14*noise(j*5+i*3+seed)))})
 if(end)B.cut(Array.from({length:sides},(_,i)=>at(rows,i)),d,end,rgb(endHue))
 return {at}
}
// 丸太の面から短く突き出た枝の付け根。長さ L、先は切り口
function stub(B,log,y,g,r,L,{hue=0xffffff,endHue=0xffffff,seed=1,up=0}={}){const a=log.point(y,g,-.03),n=[Math.cos(g),up,Math.sin(g)];branch(B,a,a.map((x,m)=>x+n[m]*(L+.03)),r*1.12,r*.86,{tex:'cherry',hue,sides:14,rows:4,lump:.13,end:'dull',endHue,seed})}
// 集成材の中ほどに残る、歯の付いた薄い接着層
function comb(B,[u,v],a,L,W,y,seed){
 const e=[Math.cos(a),Math.sin(a)],f=[-e[1],e[0]],o=.013,h=.009,P=(l,w,k)=>[u+e[0]*l+f[0]*w,k,v+e[1]*l+f[1]*w],lit=rgb(0x9b8265),dim=rgb(0x5d4a39)
 for(const [A,D,len,n]of [[1,W/2,L,[f[0],0,f[1]]],[1,-W/2,L,[-f[0],0,-f[1]]],[0,L/2,W,[e[0],0,e[1]]],[0,-L/2,W,[-e[0],0,-e[1]]]]){
  const m=Math.max(3,Math.round((len+.02)/.046)),s=Math.sign(D),q=(i,d,k)=>{const x=-(len/2+.008)+(len+.016)*i/m;return A?P(x,D+s*d,k):P(D+s*d,x,k)}
  for(let i=0;i<m;i++){const d=o*(.45+.75*noise(seed+i*3.7+D*5)),c=i%2?lit:dim;B.face([q(i,d,y-h),q(i+1,d,y-h),q(i+1,d,y+h),q(i,d,y+h)],n,'strip',c,{fit:[.05,.02]});B.face([q(i,0,y+h),q(i+1,0,y+h),q(i+1,d,y+h),q(i,d,y+h)],[0,1,0],'strip',c,{fit:[.05,.02]});B.face([q(i,0,y-h),q(i+1,0,y-h),q(i+1,d,y-h),q(i,d,y-h)],[0,-1,0],'strip',dim,{fit:[.05,.02]})}
 }
}
// 大屋根リングの角材の一段。厚さ13cmの板4枚を風車のように突き合わせ、段ごとに左右が逆になる（竣工写真003・009、現地写真P1188375・P1144470）
function pinwheel(B,c,a,y,Y,side,seed,band=true){const arm=.39,half=.066,off=.114;for(let k=0;k<4;k++){const g=a+k*Math.PI/2,r=.985+.03*noise(seed+k),L=arm*r+off-half;lam(B,shift(c,g,(arm*r-(off-half))/2,off*side),g,L,half*2,y+.003,Y-.003,seed+k,band,{hue:rgb([0xefe0d0,0xe0cdbb,0xf4e6d6,0xd8c4b2][(seed+k)%4])})}}
const lam=(B,c,a,L,W,y,Y,seed,band=true,o={})=>{B.block(c,a,L,W,y,Y,{hue:rgb(0xe9dccf),endHue:rgb(0xcfc1b2),seed,...o});if(band)comb(B,c,a,L,W,(y+Y)/2,seed)}
const shift=([u,v],a,l,w)=>[u+Math.cos(a)*l-Math.sin(a)*w,v+Math.sin(a)*l+Math.cos(a)*w]
// 柱の銘板を巻く針金
function wire(B,log,y,seed=1){const n=28,r=.0026,hue=rgb(0x3b332c);for(let i=0;i<n;i++){const g=i/n*TAU,h=(i+1)/n*TAU,a=log.point(y+.012*Math.sin(g*2+seed),g,.003),b=log.point(y+.012*Math.sin(h*2+seed),h,.003),m=[Math.cos((g+h)/2),0,Math.sin((g+h)/2)];B.face([[a[0],a[1]-r,a[2]],[b[0],b[1]-r,b[2]],[b[0],b[1]+r,b[2]],[a[0],a[1]+r,a[2]]],m,'ship',hue,{fit:[.02,.02]})}}
export function pillars(B){
 const D=Math.PI/4
 // 01　松脂の採取で弱った太い根元に、皮をむいた丸太・裾の広がった丸太・細い丸太を積む
 {const [u,v]=[3.48,-8.52]
  const base=trunk(B,[[0,3.48,-8.52,.38],[.12,3.485,-8.525,.368],[.5,3.51,-8.53,.365],[.93,3.52,-8.52,.366]],{tex:'cedar',hue:0x5b4a40,flat:[1,.93,0],lump:.05,seed:3,sides:64,step:.045,jag:[0,.012],caps:[null,'dull'],dent:(y,g)=>-.1*(1-soft((scar.k(y,g)-1)/.35))})
  scar.draw(B,base)
  // 洞の右上に残る、皮のない繊維の帯と、縦に裂けた黒い割れ目
  bark(B,base,.45,.905,y=>-1.45-mix(.07,.24,(y-.42)/.5),y=>-1.45+mix(.07,.2,(y-.42)/.5),{tex:'grey',hue:0xb39c8a,seed:4,thick:.004,cols:10,step:.05})
  crack(B,base,.57,.92,-1.76,.05,.009);crack(B,base,.71,.88,-1.09,.034,.009)
  pine(B,base,0,.925,(y,g)=>scar.k(y,g)<1.22||y>.5&&Math.abs(g+1.45)<mix(.05,.2,(y-.42)/.5)||y>.58&&Math.abs(g+1.76)<.05,{seed:3})
  const q=trunk(B,[[.93,u,v,.225],[1.15,u,v,.212],[1.53,3.475,-8.515,.207]],{tex:'strip',hue:0xf0eaf6,seed:5,lump:.03,jag:[0,.014]});wire(B,q,1.05)
  const two=trunk(B,[[1.53,3.48,-8.55,.203],[1.95,3.48,-8.54,.192]],{tex:'strip',hue:0xe9e4f3,seed:6,lump:.035,step:.06,jag:[.012,.01],bumps:[[1.63,-1.25,.042,.075,.34],[1.66,2.5,.03,.07,.2]]})
  // 二段目の下端に残る太い枝の切り口。まわりの皮が盛り上がる
  stub(B,two,1.615,-1.25,.066,.05,{hue:0x8d7a6e,endHue:0xc9ab92,seed:61,up:-.15});branch(B,two.point(1.74,-2.7,-.005),two.point(1.76,-2.72,.055),.006,.003,{tex:'cherry',hue:0x8d7a6e,sides:5,rows:2,seed:62})
  // 三段目は丸太の右に、裾の広がった根元の片割れを添える
  trunk(B,[[1.95,3.465,-8.535,.214],[2.1,3.465,-8.535,.209],[2.58,3.47,-8.53,.197]],{tex:'strip',hue:0xe0d9e6,seed:7,lump:.05,jag:[.014,.012],flat:[1,1.03,0],capHue:0xe6c9ab,bumps:[[1.98,2.2,.02,.05,.5]]})
  trunk(B,[[1.93,3.295,-8.565,.2],[2.02,3.3,-8.565,.172],[2.2,3.31,-8.56,.145],[2.5,3.32,-8.56,.13],[2.555,3.32,-8.56,.126]],{tex:'strip',hue:0xd9cfd6,seed:71,sides:26,step:.07,lump:.07,jag:[.02,.022],capHue:0xe6c9ab})
  const four=trunk(B,[[2.58,3.47,-8.53,.198],[3.03,3.48,-8.52,.184]],{tex:'strip',hue:0xf2eef6,seed:8,lump:.045,step:.06,jag:[.012,.014],bumps:[[2.7,-1.8,.05,.07,.26]]})
  // 四段目の右下の、黒くねじれた節
  stub(B,four,2.69,-1.8,.052,.06,{hue:0x6d5d52,endHue:0x5c4c41,seed:63,up:.35});branch(B,four.point(2.71,-1.95,.0),four.point(2.815,-2.0,.05),.03,.012,{tex:'cherry',hue:0x74645a,sides:8,rows:3,lump:.16,seed:64,end:'dull',endHue:0x6a5a4f})
  trunk(B,[[3.03,u,-8.51,.104],[3.42,u,-8.51,.1]],{tex:'cedar',hue:0xffecd8,seed:11,sides:18,lump:.02,jag:[.004,.004]});trunk(B,[[3.42,u,-8.51,.102],[3.84,u,-8.51,.1]],{tex:'cedar',hue:0xffe6cc,seed:12,sides:18,lump:.02,jag:[.004,0]})
  trunk(B,[[3.84,u,-8.51,.172],[3.96,u,-8.51,.18]],{tex:'strip',hue:0xd8b48c,seed:13,sides:24,step:.06,lump:.05,capHue:0xffe2b8,caps:['pale','pale']});head(B,u,-8.51,3.96)}
 // 02　間伐されなかった二本。片方は上から皮がはがれている
 {const a=trunk(B,[[0,2.975,-5.79,.163],[.5,2.98,-5.785,.15],[2,2.99,-5.77,.14],[HEAD+.08,2.995,-5.76,.129]],{tex:'sugi',hue:0xffffff,seed:15,sides:22,lump:.03,step:.16,caps:[null,null]});wire(B,a,1.05,2)
  for(let i=0;i<16;i++){const y=.5+noise(i*3.1)*2.9,g=noise(i*7.3)*TAU,p=a.point(y,g,.001),l=.08+.16*noise(i*5),q=a.point(y-l*.8,g+.12*(noise(i)-.5),.012+.02*noise(i*9));branch(B,p,q,.0045,.0012,{tex:'sugi',hue:0xf3d6bf,sides:4,rows:2,end:null,seed:i,bend:[Math.cos(g)*.012,0,Math.sin(g)*.012]})}
  const b=trunk(B,[[0,3.3,-5.42,.15],[.5,3.305,-5.43,.139],[2,3.31,-5.44,.128],[HEAD+.08,3.315,-5.45,.116]],{tex:'strip',hue:0xffe3b8,seed:16,sides:22,lump:.02,step:.16,caps:[null,null]});wire(B,b,1.05,3)
  bark(B,b,0,2.05,()=>-1.6,()=>-1.6+TAU-.02,{tex:'cedar',hue:0xe8d2bd,seed:17,cols:26,step:.14});bark(B,b,2.0,3.42,y=>-1.0+(y-2)*.86,y=>-1.4+TAU-(y-2)*1.2,{tex:'cedar',hue:0xdcc4ae,seed:18,cols:18,step:.12,thick:.015})}
 // 03　海に浮かんでいた太い丸太。貝の跡の白い点と赤い符号
 {const log=trunk(B,[[0,1.545,-5.04,.318],[.1,1.545,-5.04,.312],[1,1.55,-5.08,.29],[2,1.545,-5.13,.273],[HEAD+.08,1.52,-5.2,.264]],{tex:'grey',hue:0xeeded0,seed:21,sides:40,lump:.022,step:.09,caps:[null,null],shade:stain,bumps:[[.55,2.9,.035,.1,.3],[1.3,2.7,.045,.13,.3],[1.95,2.85,.05,.17,.28],[2.7,2.65,.045,.12,.3],[3.2,2.8,.03,.12,.25],[1.6,-2.6,-.012,.08,.16]]});wire(B,log,1.05,4)
  const pale=rgb(0xf4ece0);for(let i=0;i<210;i++){const y=.12+3.6*noise(i*1.7),g=1.9+1.5*(noise(i*2.9)-.5)+.8*(noise(i*4.1)-.5),d=.004+.006*noise(i*6.1),p=log.point(y,g,.0025),q=log.point(y,g+d/.28,.0025),n=[Math.cos(g),0,Math.sin(g)];B.face([[p[0],y-d*.6,p[2]],[q[0],y-d*.6,q[2]],[q[0],y+d*.6,q[2]],[p[0],y+d*.6,p[2]]],n,'grey',pale.map(x=>x*1),{fit:[.01,.01]})}
  for(const [y,g]of [[1.55,2.2],[2.45,2.55],[1.02,2.7],[2.95,2.3]]){const n=[Math.cos(g),0,Math.sin(g)],e=k=>Array.from({length:12},(_,i)=>log.point(y+.05*k*Math.sin(i/12*TAU),g+.09*k*Math.cos(i/12*TAU),.003));B.cut(e(1),n,'dull',rgb(0x8c7a68))}
  // 赤い塗料の符号。写真の見え方のまま、下から上へ
  const red=rgb(0xc2272d),mark=(pts,w)=>{for(let i=0;i+1<pts.length;i++){const [a,b]=[pts[i],pts[i+1]].map(([x,y])=>[(x-337)/75*.2,1.16+(430-y)/392*1.06]),k=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/k*w,ny=(b[0]-a[0])/k*w,ex=(b[0]-a[0])/k*w*.6,ey=(b[1]-a[1])/k*w*.6,at=(x,y)=>log.point(y,-1.2-x/.275,.0035);B.face([at(a[0]-nx-ex,a[1]-ny-ey),at(b[0]-nx+ex,b[1]-ny+ey),at(b[0]+nx+ex,b[1]+ny+ey),at(a[0]+nx-ex,a[1]+ny-ey)],[Math.cos(-1.2),0,Math.sin(-1.2)],'cherry',red.map(x=>Math.min(1,x*1.3)),{fit:[.03,.03]})}}
  for(const p of [[[306,371],[330,392],[356,420]],[[360,366],[335,392],[307,424]],[[312,291],[318,316],[322,338]],[[322,338],[344,330],[343,306],[358,298],[371,310],[369,334]],[[311,222],[313,246],[312,269]],[[312,269],[342,267],[340,243],[356,231],[370,242],[370,266]],[[320,206],[311,190],[320,172],[342,170],[350,188],[340,205],[362,201],[371,184],[368,166]],[[340,112],[342,140]],[[308,50],[326,47],[325,68],[345,80],[354,98]],[[331,42],[352,38],[372,48],[368,76]]])mark(p,.0125)}
 // 04　大屋根リングの集成材を互い違いに組み、上に太い丸太
 {const c=[6.33,-6.37],a=0
  for(const [i,[y,Y]]of [[0,.2],[.2,.62],[.62,1.05],[1.05,1.5],[1.5,1.95]].entries())pinwheel(B,c,a,y,Y,i%2?-1:1,31+i*4,i>0)
  for(let i=0;i<4;i++)B.block(c,a,.45,.45,1.95+i*.1225,1.95+(i+1)*.1225,{hue:rgb(0xe8d9c6),endHue:rgb(0xe0d2c0),seed:51+i,bevel:.003})
  trunk(B,[[2.44,6.3,-6.37,.292],[2.6,6.3,-6.37,.268],[3.2,6.31,-6.37,.256],[3.9,6.305,-6.35,.262],[HEAD+.06,6.31,-6.35,.25]],{tex:'cedar',hue:0xfaecdf,flat:[1.05,.95,0],seed:55,sides:32,lump:.045,jag:[.028,0],caps:['dull',null],bumps:[[3.5,-.9,.022,.12,.3],[2.9,.6,.02,.14,.3]]})}
 // 05　船に使われた角材、御柱、細い丸太、短い丸太と樹皮の輪
 {const [u,v]=[5.52,-3.27]
  B.block([5.54,-3.24],0,.35,.35,0,1.83,{tex:'ship',end:'dull',hue:rgb(0xcbc0ba),endHue:rgb(0x9a8e85),seed:61,bevel:.012})
  trunk(B,[[1.83,u,v,.192],[2.28,u,-3.265,.186]],{tex:'grey',hue:0xcfcac2,seed:62,jag:[.006,.01],lump:.03});for(const [g,y,h]of [[-2.3,1.86,.24],[-1.1,1.84,.16],[.6,1.85,.12]])B.face([[u+.19*Math.cos(g),y,v+.19*Math.sin(g)],[u+.19*Math.cos(g+.16),y,v+.19*Math.sin(g+.16)],[u+.189*Math.cos(g+.1),y+h,v+.189*Math.sin(g+.1)],[u+.189*Math.cos(g+.04),y+h,v+.189*Math.sin(g+.04)]].map(p=>[p[0]+Math.cos(g)*.006,p[1],p[2]+Math.sin(g)*.006]),[Math.cos(g+.08),0,Math.sin(g+.08)],'strip',rgb(0xf6cf9f),{fit:[.12,.2]})
  trunk(B,[[2.28,u,-3.262,.1],[3.17,5.51,-3.27,.09]],{tex:'strip',hue:0xf2e6e4,seed:63,sides:18,lump:.03,caps:[null,null]})
  trunk(B,[[3.17,5.51,-3.29,.202],[3.62,5.5,-3.29,.193]],{tex:'strip',hue:0xd6c9ca,seed:64,lump:.03,jag:[.004,.006],caps:['fresh','pale']})
  trunk(B,[[3.62,5.505,-3.288,.196],[3.86,5.51,-3.285,.182]],{tex:'cherry',hue:0x8e7f74,seed:65,lump:.045,jag:[.014,.012],step:.07});trunk(B,[[3.86,5.52,-3.28,.168],[HEAD+.06,5.52,-3.28,.17]],{tex:'grey',hue:0xead9bf,seed:66,caps:[null,null]})}
 // 06　皮が大きくはがれた根元、枝の付け根、滑らかな灰色の丸太、黒い樹皮
 {const l=trunk(B,[[0,7.88,-3.16,.196],[.1,7.88,-3.16,.188],[.55,7.89,-3.165,.178],[.93,7.885,-3.165,.17]],{tex:'strip',hue:0xefd0a8,flat:[.93,1.1,0],seed:71,lump:.05,caps:[null,'pale'],step:.08})
  // 松の樹皮。皮のはがれた所は木肌の橙色が見える
  const bands=[[0,.9,y=>.4+.35*Math.sin(y*4),y=>2.55+.3*Math.sin(y*5+1),20],[0,.52,y=>3.0+y*.5,y=>TAU-.9-y*.9,14],[.36,.91,()=>-1.75,y=>-.1-(y-.36)*.3,12]]
  for(const [i,[y,Y,f,t,cols]]of bands.entries())bark(B,l,y,Y,f,t,{tex:'cedar',hue:0x5b4a40,seed:72+i,thick:.012,cols,step:.08})
  pine(B,l,0,.915,(y,g)=>!bands.some(([a,b,f,t])=>y>a-.02&&y<b+.01&&[g,g+TAU].some(x=>x>f(y)+.03&&x<t(y)-.03)),{seed:77,n:26,rows:13,lift:.0125,dim:.8})
  trunk(B,[[.94,7.86,-3.11,.172],[1.1,7.86,-3.11,.18],[1.28,7.86,-3.1,.198],[1.39,7.86,-3.1,.208]],{tex:'cherry',hue:0xb3a498,flat:[1.14,.88,0],seed:75,lump:.06,jag:[.008,.016],step:.07,bumps:[[1.27,.2,.045,.06,.24],[1.25,-2.9,.05,.07,.26]]});branch(B,[8.07,1.27,-3.06],[8.16,1.25,-3.0],.026,.014,{tex:'cherry',hue:0xa99a8c,sides:7,rows:2,seed:76});branch(B,[8.15,1.25,-3.01],[8.2,1.29,-2.99],.013,.007,{tex:'cherry',hue:0xa99a8c,sides:6,rows:2,seed:77})
  trunk(B,[[1.4,7.86,-3.14,.178],[1.83,7.86,-3.14,.173]],{tex:'cherry',hue:0xfff2e0,seed:78,lump:.02,jag:[.01,.006]})
  const m=trunk(B,[[1.83,7.84,-3.12,.176],[2.3,7.83,-3.12,.165]],{tex:'cherry',hue:0xd3b79c,seed:79,lump:.035,jag:[.006,.012]});wire(B,m,2.05,5)
  trunk(B,[[2.3,7.825,-3.115,.162],[2.69,7.84,-3.125,.16]],{tex:'cherry',hue:0x6f655f,seed:80,lump:.06,jag:[.014,.016],step:.07});trunk(B,[[2.69,7.87,-3.145,.181],[3.21,7.86,-3.14,.177]],{tex:'sugi',hue:0xccccc2,seed:81,lump:.035,jag:[.012,.014],bumps:[[3.16,1.9,.03,.05,.2]]})
  trunk(B,[[3.21,7.87,-3.15,.187],[HEAD+.06,7.87,-3.14,.179]],{tex:'cedar',hue:0xf5e6d8,seed:82,lump:.03,jag:[.012,0],caps:['dull',null],bumps:[[3.62,-1.3,.016,.05,.16]]})}
 // 07　軒を欠いてまで守られた社の木。下は皮がむけ、上は瘤の多い黒い樹皮
 {const log=trunk(B,[[0,9.4,-.24,.29],[.2,9.4,-.235,.275],[1,9.41,-.23,.262],[1.8,9.4,-.22,.27],[2.6,9.38,-.23,.272],[3.4,9.4,-.24,.25],[HEAD,9.42,-.26,.235]],{tex:'strip',hue:0xe9cdae,seed:91,sides:34,lump:.05,step:.1,caps:[null,'dull'],bumps:[[2.35,-2.2,.1,.17,.34],[2.62,.9,.11,.16,.32],[3.15,-1.5,.08,.13,.3],[3.32,1.5,.09,.14,.3],[1.55,2.6,.04,.12,.25],[2.0,-.5,.05,.12,.28]]});wire(B,log,1.12,6)
  bark(B,log,1.78,HEAD-.01,()=>-Math.PI,()=>Math.PI-.03,{tex:'cedar',hue:0xa89a90,seed:92,cols:34,step:.09,thick:.016})
  for(const [y,Y,a,b,s]of [[.28,1.12,-2.3,-1.5,93],[.62,1.74,.7,1.45,94],[1.25,1.82,-.7,.1,95],[.05,.5,2.5,3.2,96]])bark(B,log,y,Y,()=>a,h=>b-.4*(h-y)/(Y-y),{tex:'cherry',hue:0xb0987f,seed:s,cols:8,thick:.008})
  for(const [y,g,k]of [[3.34,1.5,.085],[2.36,-2.2,.075],[2.64,.9,.07]])disc(B,log,y,g,k,'dull',0xb2a498,.03);head(B,9.42,-.26,HEAD)}
 // 08　カナリーヤシ、団地の木、瘤と枝跡のあるヒマラヤスギ、磨かれた枝付きの幹
 {const p=trunk(B,[[0,7.55,4.66,.262],[.1,7.545,4.65,.254],[.7,7.54,4.65,.24],[1.33,7.53,4.65,.224],[1.38,7.53,4.65,.212]],{tex:'palm',hue:0xfff0e2,seed:101,sides:36,lump:.022,step:.05,jag:[0,.006],caps:[null,'dull']});wire(B,p,1.05,7)
  trunk(B,[[1.375,7.55,4.66,.206],[1.4,7.555,4.665,.203]],{tex:'grey',hue:0xcfd0cc,seed:102,step:.03,caps:[null,null]});trunk(B,[[1.4,7.56,4.67,.212],[1.83,7.57,4.67,.21]],{tex:'grey',hue:0xb39a82,seed:103,lump:.035,jag:[.006,.008]})
  const c=trunk(B,[[1.83,7.57,4.69,.225],[2,7.56,4.69,.212],[2.4,7.54,4.66,.208],[2.8,7.55,4.66,.206],[3.03,7.555,4.66,.196]],{tex:'cedar',hue:0xb9aeaa,seed:104,sides:36,lump:.04,step:.07,jag:[.02,.014],caps:['dull','dull'],bumps:[[1.95,1.55,.1,.12,.32],[1.96,-1.9,.085,.12,.32],[2.32,.35,.09,.1,.28],[2.3,-2.75,.085,.1,.28],[2.72,1.1,.07,.1,.28],[2.86,-1.35,.08,.1,.28],[2.8,2.9,.09,.1,.28]]})
  for(const [y,g,k]of [[1.98,1.55,.07],[1.98,-1.9,.066],[2.33,.35,.058],[2.31,-2.75,.05],[2.74,1.1,.064],[2.87,-1.35,.06]])disc(B,c,y,g,k,'pale',0xe8d6c2,.022)
  trunk(B,[[3.03,7.535,4.63,.21],[3.56,7.56,4.63,.196]],{tex:'grey',hue:0xb79d86,seed:105,lump:.045,jag:[.006,.02]})
  const top=trunk(B,[[3.56,7.56,4.63,.172],[3.72,7.56,4.63,.165],[3.98,7.565,4.63,.19]],{tex:'strip',hue:0xf5b878,seed:106,lump:.07,sides:26,caps:[null,'fresh']})
  for(const [g,y,l,h,r]of [[.35,3.62,.44,.2,.036],[1.9,3.64,.4,.3,.034],[2.35,3.66,.3,.32,.03],[3.55,3.62,.46,.22,.036],[-1.1,3.6,.5,.16,.034]]){const a=top.point(y,g,-.03),b=[a[0]+Math.cos(g)*l,Math.min(3.99,a[1]+h),a[2]+Math.sin(g)*l];branch(B,a,b,r,r*.78,{tex:'strip',hue:0xffd9a6,sides:12,seed:107+g,bend:[0,-.03,0],endHue:0xffe6c4})}head(B,7.565,4.63,3.98)}
 // 09　割れの深い丸太と、リングの角材を交互に五段
 {const c=[1.02,8.74];for(const [y,Y,r,R,s]of [[0,.4,.27,.258],[.78,1.12,.272,.268],[1.62,2.18,.262,.256],[2.57,3.2,.222,.214],[3.62,HEAD,.154,.15]])trunk(B,[[y,c[0],c[1],r],[Y,c[0],c[1],R]],{tex:y<3?'cedar':'grey',hue:y<3?0xd2bfb1:0xd9c3a8,flat:[.98,1.02,0],seed:111+y*7,sides:30,lump:.055,step:.09,jag:[y?.014:0,.014],caps:[null,null]})
  for(const [i,[y,Y,v]]of [[.4,.78,8.73],[1.12,1.62,8.74],[2.18,2.57,8.74],[3.2,3.62,8.75]].entries())lam(B,[1.02,v],0,.53,.55,y,Y,121+i,true,{hue:rgb(0xf6e4d0)});head(B,c[0],c[1],HEAD)}
 // 10　神社で育ちすぎた一本。片側だけ皮のない筋が上まで通る
 {const log=trunk(B,[[0,-3.08,8.5,.365],[.1,-3.075,8.5,.345],[.6,-3.055,8.515,.325],[1.2,-3.02,8.515,.305],[2,-3.01,8.51,.29],[2.7,-3.025,8.52,.272],[HEAD,-3.135,8.53,.262]],{tex:'strip',hue:0xd9bb9b,flat:[1.07,.93,0],seed:131,sides:34,lump:.03,step:.13,caps:[null,'dull']});wire(B,log,1.02,8)
  bark(B,log,0,HEAD-.01,y=>y<2.8?2.35:2.35-(y-2.8)*.5,y=>y<2.8?1.55+TAU:Math.min(1.55+TAU+(y-2.8)*1.2,2.3+TAU-(y-2.8)*.5),{tex:'cedar',hue:0xffe3cd,seed:132,cols:34,step:.1,thick:.024});head(B,-3.135,8.53,HEAD)}
 // 11　海にあった太い丸太に、リングの角材を四段
 {const l=trunk(B,[[0,-8.02,5.17,.4],[.1,-8.025,5.17,.39],[1,-8.055,5.15,.387],[2.2,-8.1,5.13,.392]],{tex:'grey',hue:0xfffaf2,flat:[1.03,.96,0],seed:141,sides:36,lump:.035,step:.12,caps:[null,'pale'],bumps:[[1.2,-.4,.03,.2,.3],[.6,-.7,.03,.15,.3]]})
  // 青緑の綱。二巻きと垂れた端
  const rope=(y,s,h)=>{const n=30;for(let i=0;i<n;i++){const g=i/n*TAU,G=(i+1)/n*TAU,f=q=>l.point(y+.02*Math.sin(q+s),q,.008);branch(B,f(g),f(G),.008,.008,{tex:'cherry',hue:h,sides:5,rows:1,end:null,seed:i})}};rope(1.02,1,0x4f6f86);rope(.24,2,0x46644f)
  for(const [g,y,Y,h]of [[2.75,.24,1.02,0x4a6a7c],[2.62,.5,1.02,0x4a6a7c],[2.95,.1,.3,0x3f5a48]]){let p=l.point(Y,g,.016);for(let k=1;k<=6;k++){const q=l.point(mix(Y,y,k/6),g+.1*Math.sin(k*1.7),.016);branch(B,p,q,.007,.007,{tex:'cherry',hue:h,sides:5,rows:1,end:null,seed:k});p=q}}
  // 幹に張り付いて残る黒い皮
  bark(B,l,.72,1.86,y=>.98+.12*Math.sin(y*5),y=>1.3+.1*Math.sin(y*7+1),{tex:'cedar',hue:0xb5a396,seed:143,cols:6,step:.08,thick:.03})
  for(let i=0;i<4;i++)pinwheel(B,[-8.1,5.13],0,2.2+i*.45,2.2+(i+1)*.45,i%2?-1:1,151+i*4)}
 // 12　切り落とされた太い角材と、中心のずれた丸棒
 {const n=-D
  B.block(shift([-6.645,-6.585],D,.1,-.17),n,.66,.32,.012,.185,{tex:'grey',end:'dull',hue:rgb(0xb9b1a8),endHue:rgb(0xb5aca1),turn:true,seed:171,bevel:.012})
  const pole=(y,Y,s,o={})=>trunk(B,[[y,-6.64,-6.585,.171],[Y,-6.645,-6.588,.169]],{tex:'grey',hue:0xdcd2c4,seed:s,sides:26,lump:.008,caps:[null,null],...o});const p=pole(.185,1.22,172);wire(B,p,1.02,9);pole(1.5,2.57,173);pole(3.02,HEAD,174,{tex:'sugi',hue:0xcfc0b2,lump:.03});for(const [y,Y]of [[.19,1.2],[1.52,2.55]])crack(B,p,y,Y,-2.2)
  B.block(shift([-6.645,-6.585],D,-.177,-.085),D,.66,.29,1.22,1.5,{tex:'grey',end:'dull',hue:rgb(0xd8ccbe),endHue:rgb(0xcdbca6),turn:true,seed:175,bevel:.014});B.block(shift([-6.645,-6.585],D,.177,-.08),D,.64,.3,2.57,3.02,{tex:'grey',end:'pale',hue:rgb(0xcfb394),endHue:rgb(0xf2c791),turn:true,seed:176,bevel:.016});head(B,-6.645,-6.588,HEAD)}
 // 13　厚い杉皮の根元、皮が半分残る細い幹、磨かれた枝付きの幹
 {const c=[-4.76,-8.01];const b=trunk(B,[[0,c[0],c[1],.2],[.78,c[0],c[1],.192]],{tex:'sugi',hue:0xd9c6b7,seed:181,lump:.05,caps:[null,'pale']});bark(B,b,0,.79,()=>-3,()=>3.1,{tex:'sugi',hue:0xcdb8a8,seed:182,cols:26,thick:.02})
  const m=trunk(B,[[.785,-4.77,-8,.103],[1.87,-4.77,-8,.1]],{tex:'strip',hue:0xffdcae,seed:183,sides:20,lump:.02,caps:[null,null]});bark(B,m,.8,1.87,()=>.6,y=>3.5-.5*(y-.8),{tex:'cedar',hue:0xbfaea0,seed:184,cols:12,thick:.01});wire(B,m,.94,10)
  trunk(B,[[1.87,-4.78,-7.99,.115],[2.72,-4.78,-7.99,.108]],{tex:'cedar',hue:0xc9b8aa,seed:185,sides:22,lump:.025,jag:[.016,0]})
  const t=trunk(B,[[2.72,-4.78,-7.975,.158],[2.8,-4.785,-7.97,.146],[2.95,-4.785,-7.97,.128],[3.4,-4.79,-7.99,.122],[HEAD,-4.8,-8,.112]],{tex:'grey',hue:0xffe2c4,seed:186,sides:22,lump:.045,jag:[.03,0],caps:['pale','pale']})
  // 裂けて残った木片と枝五本
  for(const [g,h]of [[1.9,.2],[1.4,.12],[2.3,.1]]){const a=t.point(2.78,g,-.01),b2=t.point(2.78,g,.05);branch(B,a,[b2[0],2.78+h,b2[2]],.04,.008,{tex:'cherry',hue:0xb9a48f,sides:6,rows:2,seed:g,end:null})}
  for(const [g,y,l,h,r]of [[1.75,2.98,.34,.09,.05],[2.9,3.02,.4,-.01,.026],[-.7,3.3,.38,.03,.034],[.35,3.42,.42,.3,.03],[-2.2,3.36,.44,.26,.028]]){const a=t.point(y,g,-.03);branch(B,a,[a[0]+Math.cos(g)*l,Math.min(3.98,a[1]+h),a[2]+Math.sin(g)*l],r,r*.72,{tex:'grey',hue:0xffe8cd,seed:g+9,bend:[0,.03,0],endHue:0xffeed4})}head(B,-4.8,-8,HEAD)}
 // 14　道路に場所を譲った木。細身の幹が高さ1.7mほどで三本に分かれる（竣工写真002・003、現地写真P1188396から枝先を逆算）
 {const f=fork14(),log=outline(f,-.28,-9.29);carve(B,f,[-.98,-.03,-9.72],[.4,2.56,-8.98],.037,{cuts:cuts14,paint:(p,n,cut)=>{
   if(cut)return rgb(cut.hue,.86+.2*noise(p[0]*31+p[2]*47))
   const g=Math.atan2(p[2]+9.29,p[0]+.28)/TAU,streak=wave(g*26+wave(p[1]*1.7,401)*1.2,402,26)*.5+wave(g*9+p[1]*.3,403,9)*.5,pale=soft((wave(g*5,404,5)+wave(p[1]*1.1+3,405)*.7)*1.6),deep=Math.max(.34,Math.min(1,.3+.7*f(p[0]+n[0]*.13,p[1]+n[1]*.13,p[2]+n[2]*.13)/.12)),k=(.97+.17*streak)*deep*(p[1]<.12?.78+p[1]*1.8:1)
   return [k*mix(.86,1.08,pale),k*mix(.79,1.03,pale),k*mix(.76,.98,pale)]}})
  wire(B,log,1.05,11)
  for(const [y,Y,g,w]of [[.12,1.0,-1.02,.035],[.5,1.45,-.52,.045],[.95,1.62,-1.42,.05],[.08,.7,-1.9,.03],[.7,1.5,-2.2,.035],[.3,1.3,.1,.03],[1.2,1.7,-.88,.04]])crack(B,log,y,Y,g,w,.003)}
 // 15・16　削り出した丸棒。16は上に突板になれなかった木を継ぐ
 {const a=trunk(B,[[0,4.35,-2.35,.141],[2,4.35,-2.35,.138]],{tex:'grey',hue:0xd3c5b4,seed:201,sides:28,lump:.008,step:.1,caps:[null,'pale']});wire(B,a,1.02,12);crack(B,a,.05,1.95,.55)
  const b=trunk(B,[[0,4.68,8.05,.186],[2.35,4.68,8.05,.18]],{tex:'grey',hue:0xe6cba9,seed:202,sides:28,lump:.01,step:.16,caps:[null,'pale'],bumps:[[1.9,1.2,.012,.3,.5]]});wire(B,b,1.1,13);trunk(B,[[2.35,4.68,8.05,.183],[HEAD,4.68,8.05,.176]],{tex:'grey',hue:0xc0aa95,seed:203,sides:28,lump:.02,flat:[1,.95,.6],caps:['dull','dull']});crack(B,b,.1,2.2,-1.1);head(B,4.68,8.05,HEAD)}
 // 17　団地の建て替えで伐られた桜。高さの違う四本の枝が残る切り株
 {const [u,v]=[-9.1,-.39]
  const f=stump17(),log=outline(f,u,v,.75);carve(B,f,[u-.86,-.03,v-.86],[u+.62,1.72,v+.62],.045,{tex:'cherry',cuts:cuts17,paint:(p,n,cut)=>{
   if(cut)return rgb(cut.hue,.88+.2*noise(p[0]*37+p[2]*53))
   const g=Math.atan2(p[2]-v,p[0]-u)/TAU,deep=Math.max(.36,Math.min(1,.34+.68*f(p[0]+n[0]*.12,p[1]+n[1]*.12,p[2]+n[2]*.12)/.11)),k=(.98+.13*wave(g*11+wave(p[1]*2,501),502,11))*deep*(p[1]<.14?.7+p[1]*2.1:1),low=soft((.95-p[1])*2)
   return [k*mix(1,.9,low),k*mix(.95,.8,low),k*mix(.91,.73,low)]}})
  wire(B,log,.84,14);for(const [y,Y,g,w]of [[.15,.75,-2.35,.05],[.3,1.0,-1.95,.04],[.1,.6,1.1,.035],[.4,.95,2.5,.045],[.2,.7,.2,.03]])crack(B,log,y,Y,g,w,.003)
  branch(B,[u-.03,1.0,v+.02],[u+.05,1.66,v+.02],.012,.005,{tex:'cherry',hue:0xb87d6c,sides:5,rows:3,end:null,seed:216,bend:[-.05,0,.05]})
  // 白い地衣
  const pale=rgb(0xf6f1e8);for(let i=0;i<340;i++){const y=.06+.9*noise(i*2.3)**1.15,g=noise(i*3.9)*TAU+.5*wave(i*.31,511),d=.005+.024*noise(i*5.3)**2.2,k=6,ring=Array.from({length:k},(_,j)=>log.point(y+d*Math.sin(j/k*TAU)*(.6+.8*noise(i+j)),g+d/.4*Math.cos(j/k*TAU)*(.6+.8*noise(i*2+j)),.003));B.cut(ring,[Math.cos(g),0,Math.sin(g)],'grey',pale)}}
}
// 枝を落とした跡の丸い切り口
function disc(B,log,y,g,r,tex,hue,out=.02){const n=16,R=Math.hypot(log.point(y,g)[0]-log.at(y)[0],log.point(y,g)[2]-log.at(y)[1]),c=log.point(y,g,out),d=[Math.cos(g),.12,Math.sin(g)],e=[-Math.sin(g),0,Math.cos(g)],up=B.unit(B.cross(d,e)).map(x=>-x),ring=(k,o)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU;return c.map((x,m)=>x+(e[m]*Math.cos(a)*r+up[m]*Math.sin(a)*r*1.12)*k-d[m]*o)});const a=ring(1,0),b=ring(1.18,.05);B.cut(a,B.unit(d),tex,rgb(hue));for(let i=0;i<n;i++){const j=(i+1)%n,m=B.unit([a[i][0]-c[0]+d[0]*r*.4,a[i][1]-c[1],a[i][2]-c[2]+d[2]*r*.4]);B.face([a[i],a[j],b[j],b[i]],m,'cedar',rgb(0x9d8f86),{fit:[.08,.05]})}}
// 14の骨組み。低い枝は東へ、高い枝は北西の道路側へ開き、中央の枝がその間に立つ
const cuts14=[{c:[.125,2.2,-9.265],n:[.42,.88,-.2],r:.2,hue:0xd9d0c6},{c:[-.45,2.42,-9.27],n:[.05,1,.1],r:.21,hue:0x8d7d70},{c:[-.755,2.43,-9.45],n:[-.35,.93,-.1],r:.15,hue:0x9c8c7e},{c:[-.7,2.27,-9.62],n:[.1,.25,-1],r:.085,hue:0x7d6d62}]
export function fork14(){
 const k=.13,trunk=[rod([-.325,-.1,-9.275],[-.325,1.25,-9.275],.293,.283),rod([-.25,-.1,-9.297],[-.25,1.25,-9.297],.296,.284),rod([-.3,1.2,-9.285],[-.31,1.62,-9.28],.28,.31)]
 const limb=[saw((x,y,z)=>Math.min(low1(x,y,z),low2(x,y,z)),cuts14[0].c,cuts14[0].n),saw((x,y,z)=>Math.min(mid1(x,y,z),mid2(x,y,z)),cuts14[1].c,cuts14[1].n),saw((x,y,z)=>Math.min(tall1(x,y,z),tall2(x,y,z)),cuts14[2].c,cuts14[2].n),saw(rod([-.68,2.2,-9.45],[-.71,2.3,-9.68],.095,.075),cuts14[3].c,cuts14[3].n)]
 const root=[rod([-.36,.3,-9.36],[-.55,-.04,-9.53],.11,.075),rod([-.2,.24,-9.35],[-.01,-.03,-9.5],.1,.065),rod([-.15,.3,-9.22],[.04,-.05,-9.13],.12,.07),rod([-.42,.25,-9.2],[-.57,-.05,-9.12],.11,.07)]
 return (x,y,z)=>{
  let d=Math.min(trunk[0](x,y,z),trunk[1](x,y,z));d=melt(d,trunk[2](x,y,z),.1);if(y>.9){let b=limb[0](x,y,z);for(const l of limb.slice(1))b=melt(b,l(x,y,z),.055);d=melt(d,b,k)}if(y<.6)for(const r of root)d=melt(d,r(x,y,z),.1)
  // 枝の股のくぼみ
  d=Math.max(d,.1-Math.hypot((x+.14)*1.1,(y-2.2)*.8,z+9.29))
  const g=Math.atan2(z+9.29,x+.28)/TAU
  return d-.007-.008*wave(g*13+wave(y*1.3,411)*.8,412,13)-.007*wave(y*4.1+wave(g*4,413,4),414)*wave(g*6,415,6)}
}
const mid1=rod([-.3,1.4,-9.28],[-.41,2.5,-9.3],.22,.15),mid2=rod([-.38,1.5,-9.25],[-.55,2.5,-9.2],.2,.125),low1=rod([-.23,1.28,-9.29],[.04,1.92,-9.275],.235,.195),low2=rod([.04,1.92,-9.275],[.17,2.36,-9.265],.195,.185),tall1=rod([-.35,1.3,-9.3],[-.6,1.92,-9.39],.215,.18),tall2=rod([-.6,1.92,-9.39],[-.78,2.54,-9.46],.18,.13)
// 17の骨組み。細く高い直立の枝、手前へ傾く太い枝、奥の太い枝、新しい切り口の低い枝（現地写真P1188408と会場の断面が一致する位置）
const boughs17=[[[-9.035,.7,-.55],[-9.03,1.63,-.63],.192,.158,0xb9ab9d,[.02,1,-.12]],[[-9.2,.66,-.42],[-9.5,1.375,-.53],.21,.17,0xc4bbb2,[-.72,.66,-.25]],[[-9.12,.7,-.25],[-9.13,1.47,-.2],.26,.215,0xb0a193,[0,1,.05]],[[-8.98,.2,-.52],[-8.95,1.0,-.79],.225,.2,0xffdcae,[.12,.86,-.5],'fresh']]
const cuts17=boughs17.map(([,q,,R,hue,n,tex])=>({c:q,n,r:R*1.1,hue,tex}))
export function stump17(){
 const body=rod([-9.1,.15,-.39],[-9.13,.92,-.39],.385,.36),foot=rod([-9.1,-.1,-.39],[-9.1,.14,-.39],.45,.375),arms=boughs17.map(([p,q,r,R,,n])=>saw(rod(p,q.map((x,m)=>x+(x-p[m])*.4),r,R),q,n))
 return (x,y,z)=>{let d=melt(body(x,y,z),foot(x,y,z),.12),b=arms[0](x,y,z);for(const a of arms.slice(1))b=melt(b,a(x,y,z),.03);d=melt(d,b,.09);const g=Math.atan2(z+.39,x+9.1)/TAU,k=Math.max(0,1-y/1.1);return d-.012-(.02*wave(g*7+wave(y*1.6,521)*.6,522,7)+.011*wave(g*17,523,17))*k-.006*wave(y*5+wave(g*5,524,5),525)}
}
// 乾いて開いた縦割れ
function crack(B,log,y,Y,g,w=.022,lift=.0022){const n=14,hue=rgb(0x2c221b);for(let i=0;i<n;i++){const a=mix(y,Y,i/n),b=mix(y,Y,(i+1)/n),k=t=>w*Math.sin(Math.PI*Math.min(.98,Math.max(.02,t))),o=t=>g+.03*wave(t*5,g*7),p=(h,s,t)=>log.point(h,o(t)+s*k(t),lift);B.face([p(a,-1,i/n),p(a,1,i/n),p(b,1,(i+1)/n),p(b,-1,(i+1)/n)],[Math.cos(g),0,Math.sin(g)],'ship',hue,{fit:[.04,.06]})}}
// 柱頭と梁をつなぐ黒い鋼板
function head(B,u,v,y){B.block([u,v],-Math.PI/4,.16,.012,y-.03,y+.16,{tex:'ship',end:'ship',hue:rgb(0x55565a),seed:3,bevel:.002});B.block([u,v],-Math.PI/4,.2,.14,y-.004,y+.008,{tex:'ship',end:'ship',hue:rgb(0x55565a),seed:4,bevel:.002})}
// 天井の孔を開ける柱。中心と孔の半径
export const holes=[[2.995,-5.76,.158],[3.315,-5.45,.146],[1.52,-5.2,.305],[6.31,-6.35,.3],[5.52,-3.28,.215],[7.87,-3.14,.215]]
