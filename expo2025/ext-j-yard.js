// 3Dに丸ごと無かった物。バス区画の南の黒い設備棟、EXPOホールの北の設備置き場、迎賓館の前庭の旗竿。
// 位置は大阪市の2025年の空中写真 51357371、形は協会の360度実写 149-1・149-2（元の細かさ）と 807-1・808-3。
// 149の立ち位置は、床の点字ブロックの曲がり角を空中写真に重ねて (479.5,59.6) と決めた。設備棟の3つの角、柵の線とも合う。写真に写らない面は無地にしてある。
import * as T from './lib/three.module.min.js'

// 歩く人が通り抜けないための線（site-fence-plan.js へ渡す）。箱は外周、柱は短い線。E4ゲートの開いた口には線を引かない。
const boxLine=(x,z,a,u,U,v,V)=>{const c=Math.cos(a),s=Math.sin(a),p=(q,w)=>[x+q*c-w*s,z+q*s+w*c];return [p(u,v),p(U,v),p(U,V),p(u,V),p(u,v)]}
const post=(x,z,r=.05)=>[[x-r,z],[x+r,z]]
const YAW=Math.atan2(.297,.955)
export const eastYardBlocks=[
 [boxLine(476.7,101.9,Math.atan2(-1.3,5.65),0,5.8,0,12.1),5.4],
 [boxLine(458.1,111.2,YAW,0,4,-1.1,2.6),3.85],[boxLine(452,109.3,YAW,0,6.4,-.7,2.6),3.9],[boxLine(456.2,107.7,YAW,0,1.95,0,1.2),1],
 [post(452.3,107.4,.15),3.1],[post(451.9,104,.2),8.2],[post(460.1,100.7),8.6],[post(460.1,108.9),8.6],[post(463.4,112.3),8.6],
 [[[465.4,121.6],[460.4,91.8],[455.9,66]],2],
 [[[479.3,66.85],[477.3,67.2],[475.3,67.75],[473.4,68.3]],1.2],[[[483,64.9],[483.1,67]],1.2],
 [boxLine(484.6,64.1,Math.atan2(.6,-1),0,1.17,-.5,0),1.5],[[[485.4,64.65],[486.3,64.35],[487.3,64]],.8],
 [post(398.9,218.4),10.9],[post(401.9,219.2),10.9],[post(404.9,220.1),10.9],[[[424.3,231.2],[421.8,241.3]],2.6]
].map(([points,h])=>({points,h}))

export function parts(){
 const P=[],C=[],U=[],J=[]
 // code 1=よろい板（横の羽根） 2=金網 0=無地
 const quad=(q,k,code=0)=>{const i=P.length/3;for(const p of q){P.push(...p);C.push(...k);U.push(code,0)}J.push(i,i+1,i+2,i,i+2,i+3)}
 // 局所座標。u=長手、v=手前から奥、y=高さ
 const frame=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return (u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c]}
 const box=(f,u,U1,y,Y,v,V,k,code=0,top=k)=>{
  quad([f(u,y,V),f(U1,y,V),f(U1,Y,V),f(u,Y,V)],k,code)
  quad([f(U1,y,v),f(u,y,v),f(u,Y,v),f(U1,Y,v)],k,code)
  quad([f(U1,y,V),f(U1,y,v),f(U1,Y,v),f(U1,Y,V)],k,code)
  quad([f(u,y,v),f(u,y,V),f(u,Y,V),f(u,Y,v)],k,code)
  quad([f(u,Y,V),f(U1,Y,V),f(U1,Y,v),f(u,Y,v)],top)
  if(y>.05)quad([f(u,y,v),f(U1,y,v),f(U1,y,V),f(u,y,V)],k)
 }
 const tube=(a,b,r,k,n=12,R=r)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize()
  const e=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),g=new T.Vector3().crossVectors(d,e)
  const at=(o,q,t)=>o.clone().addScaledVector(e,q*Math.cos(t)).addScaledVector(g,q*Math.sin(t)).toArray()
  for(let i=0;i<n;i++){
   const s=i/n*Math.PI*2,t=(i+1)/n*Math.PI*2
   quad([at(A,r,s),at(A,r,t),at(B,R,t),at(B,R,s)],k)
   for(const [o,q,f]of [[A,r,1],[B,R,0]]){const j=P.length/3,z=[at(o,q,s),at(o,q,t),o.toArray()];for(const p of f?z.reverse():z){P.push(...p);C.push(...k);U.push(0,0)}J.push(j,j+1,j+2)}
  }
 }
 return {quad,frame,box,tube,mesh(light,name,group,facades=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setIndex(J);g.computeVertexNormals();g.computeBoundingSphere()
  const m=light.material(0,null,[1,1,1],true,facades),read='if(mapped)base=texture2D(tex,U).rgb;'
  m.fragmentShader=m.fragmentShader.replace(read,read+`
    if(U.x>.5&&U.x<1.5&&abs(n.y)<.5){
      // 横のよろい板。0.14mごとに、上を向いた羽根の明るい縁と、その下の陰。
      float slat=fract(P.y/.14),py=clamp(fwidth(P.y)/.14,.001,1.);
      float edge=smoothstep(.62-py,.62+py,slat)*(1.-smoothstep(.9-py,.9+py,slat));
      float gap=1.-smoothstep(.22-py,.22+py,slat);
      base*=mix(1.+.9*edge-.62*gap,1.12,smoothstep(.45,1.,py));
    }`)
  m.side=T.DoubleSide
  const o=new T.Mesh(g,m);o.name=name;return o
 }}
}
export function southeastYard(scene,light){
 const group=new T.Group();group.name='EXPOホールの北の設備と旗竿'
 const s=parts(),{frame,box,tube,quad}=s
 // 赤と青の差を .015 より小さく保ち、硝子扱いを避ける。
 const dark=[.205,.207,.217],lead=[.44,.445,.453],pale=[.52,.525,.533],white=[.8,.8,.8],zinc=[.6,.605,.612],glass=[.36,.45,.48],coal=[.1,.1,.106]
 // 黒い設備棟。北の面は西の2/3がよろい板で、内側に引き違いの窓。東の面はよろい板と縦長の窓。
 {
  const a=Math.atan2(100.6-101.9,482.35-476.7),f=frame(476.7,101.9,a),W=5.8,L=12.1,H=5.4,rail=[.3,.302,.31]
  box(f,0,W,0,H,0,L,dark,0,[.76,.77,.78])
  box(f,-.04,W+.04,H-.08,H+.02,-.04,L+.04,[.26,.262,.27],0,[.76,.77,.78])
  // 北の面（v=0の外側）。uは西から東。
  box(f,.15,3.74,.35,5.13,-.05,0,dark,1)
  for(const [u,w]of [[2.03,.05],[2.9,.05],[3.69,.05]])box(f,u,u+w,3.76,5.13,-.09,-.05,rail)
  box(f,2.03,3.74,3.7,3.78,-.11,-.05,[.36,.362,.37]);box(f,2.9,3.74,4.2,4.24,-.08,-.05,rail)
  const cooler=(g,u,y,v=-.06)=>{
   box(g,u,u+.76,y,y+.5,v-.3,v,white)
   const c=g(u+.32,y+.25,v-.305),e=g(u+.32,y+.25,v-.32);tube(c,e,.2,coal,18);tube(e,g(u+.32,y+.25,v-.33),.06,pale,10)
   box(g,u+.05,u+.11,y-.05,y,v-.3,0,zinc);box(g,u+.62,u+.68,y-.05,y,v-.3,0,zinc)
  }
  cooler(f,3.86,3.1)
  tube(f(4.64,3.55,-.03),f(4.64,4.3,-.03),.025,rail,6)
  // 屋根の投光器
  for(const [u,v]of [[1.66,.12],[W-.12,.12],[W-.12,L-.2]]){tube(f(u,H,v),f(u,H+.16,v),.02,zinc,6);box(f,u-.13,u+.13,H+.16,H+.36,v-.08,v+.06,rail)}
  // 東の面。奥へ、よろい板・窓・よろい板・よろい板・雨樋の順。
  const o=f(W,0,0),e=frame(o[0],o[2],a+Math.PI/2)
  for(const [u,w]of [[.12,2.2],[4.6,2.3],[7.2,2.2]])box(e,u,u+w,.35,5.13,-.05,0,dark,1)
  box(e,2.5,4.3,3.68,5.2,-.03,0,glass);for(const u of [2.44,3.38,4.3])box(e,u,u+.06,3.62,5.24,-.07,0,rail);box(e,2.44,4.36,3.6,3.68,-.08,0,rail)
  cooler(e,4.7,2.9);cooler(e,9.8,2.5,-.5)
  tube(e(L-.7,0,-.06),e(L-.7,H,-.06),.045,[.42,.424,.43],8)
 }
 // 設備置き場。E11の東の白い床の上に、灰色の箱が2つ続く。長手の向きは空中写真の基礎に合わせる。
 {
  const a=Math.atan2(.297,.955),unit=(x,z,L,D,H,seams,vents,domes)=>{
   const f=frame(x,z,a)
   box(f,-.1,L+.1,0,.16,-.15,D+.15,[.56,.56,.555])
   box(f,0,L,.16,H,0,D,lead,0,pale)
   box(f,-.05,L+.05,H-.02,H+.07,-.07,D+.07,pale)
   for(const u of seams)box(f,u-.01,u+.01,.25,H-.1,-.01,0,[.3,.303,.31])
   for(const [u,w,h]of vents){box(f,u-w/2,u+w/2,H-.18-h,H-.18,-.16,0,[.49,.495,.503]);box(f,u-w/2-.02,u+w/2+.02,H-.18,H-.15,-.19,0,pale)}
   for(let i=0;i<domes;i++){const u=(i+.5)*L/domes;box(f,u-.42,u+.42,H+.07,H+.13,.35,D-.35,pale)}
   return f
  }
  const A=unit(458.1,111.2,4,2.6,3.85,[.8,1.7,2.85],[[.45,.45,.1],[1.25,.4,.34],[2.25,.42,.34],[3.35,.42,.34]],0)
  // 扉の把手と、白い札（字は読めないので無地）
  for(const u of [1.95,3.05])tube(A(u,2.75,-.01),A(u,2.75,-.1),.07,coal,10)
  box(A,3.3,3.62,2.5,2.85,-.03,0,white)
  for(const u of [2.5,3])tube(A(u,3.85,1.7),A(u,5.1,1.7),.05,pale,8)
  const B=unit(452,109.3,6.4,2.6,3.9,[1.05,4.9,5.75],[[.5,.5,.42],[5.35,.52,.42]],3)
  // 前へ張り出した部分と、その前の横置きの消音器
  box(B,1.75,4.75,.16,3.3,-.7,0,lead,0,pale)
  box(B,4.75,4.95,1.9,3.25,-.75,-.45,white)
  tube(B(2.25,3.18,-1.05),B(3.85,3.18,-1.05),.36,white,22);tube(B(1.8,3.18,-1.05),B(2.25,3.18,-1.05),.1,white,12);tube(B(1.62,3.18,-1.05),B(1.8,3.18,-1.05),.12,coal,12)
  for(const u of [2.55,3.55])box(B,u-.04,u+.04,2.7,2.86,-1.35,-.7,zinc)
  // 白い槽と、煙突へ渡る2本の管
  tube([452.3,2.85,107.4],[452.3,3.1,107.4],.36,white,18);tube([452.3,.1,107.4],[452.3,2.85,107.4],.2,pale,14)
  for(const y of [2.45,2.85])tube([452.3,y,107.4],[451.9,y,104.2],.045,zinc,8)
  // 手前の低い台
  const F=frame(456.2,107.7,a);box(F,0,1.95,0,1,0,1.2,[.62,.61,.585])
  box(A,.35,1.7,.16,1.15,-1.1,-.3,pale);box(A,2.2,3.6,.16,1.15,-1.1,-.3,lead)
  // 円い煙突
  tube([451.9,0,104],[451.9,8.2,104],.27,[.66,.665,.672],24)
  for(const y of [2.6,5.4,8.12])tube([451.9,y,104],[451.9,y+.07,104],.3,[.6,.605,.612],24)
  // 細い避雷の柱3本
  for(const [x,z]of [[460.1,100.7],[460.1,108.9],[463.4,112.3]]){tube([x,0,z],[x,6,z],.07,zinc,10,.055);tube([x,6,z],[x,8.6,z],.022,zinc,6,.01);box(frame(x,z,a),-.2,.2,0,.1,-.2,.2,[.56,.56,.555])}
 }
 // 亜鉛めっきの柵。東の道路に沿い、北の端に扉、その先は白い板の塀。
 {
  const g=[460.4,91.8],h=[465.4,121.6],l=Math.hypot(h[0]-g[0],h[1]-g[1]),f=frame(g[0],g[1],Math.atan2(h[1]-g[1],h[0]-g[0])),H=2
  const net=(u,U)=>{for(let x=u+.12;x<U;x+=.12)box(f,x-.003,x+.003,.1,H-.04,-.003,.003,zinc);for(const y of [.1,H-.05])box(f,u,U,y,y+.045,-.02,.02,zinc)}
  for(let i=0;i<=14;i++){const u=1.5+(l-1.5)*i/14;box(f,u-.03,u+.03,0,H,-.03,.03,zinc);if(i<14)net(u,1.5+(l-1.5)*(i+1)/14)}
  // 扉。横の桟が2本と、白い札。
  net(.05,1.4);for(const u of [.04,1.38])box(f,u-.035,u+.035,0,H+.03,-.035,.035,zinc)
  for(const y of [.95,1.02])box(f,.05,1.4,y,y+.035,-.03,.03,zinc)
  box(f,.35,.7,1.35,1.75,-.05,-.035,white)
  const b=[455.9,66],m=Math.hypot(b[0]-g[0],b[1]-g[1]),p=frame(g[0],g[1],Math.atan2(b[1]-g[1],b[0]-g[0]))
  box(p,.06,m,.06,H,-.02,.02,[.97,.97,.97]);for(let u=.95;u<m;u+=.91)for(const v of [-.0215,.0205])box(p,u-.004,u+.004,.06,H,v,v+.001,[.7,.7,.71])
  for(let u=.1;u<m;u+=1.82)box(p,u-.025,u+.025,0,H-.05,-.07,-.02,zinc)
 }
 // 東ゲート広場の南の口（E4）。黒い網の柵と両開きの扉、配電の箱、細い手すり。
 {
  const iron=[.12,.12,.126]
  const leaf=(a,b,h,y0,mid)=>{
   const l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
   for(const u of mid?[0,l/2,l]:[0,l])box(f,u-.035,u+.035,mid?y0:0,h,-.035,.035,iron)
   for(const y of mid?[y0,h*.55,h-.06]:[h-.04])box(f,0,l,y,y+.05,-.02,.02,iron)
   for(let u=.05;u<l;u+=.05)box(f,u-.0025,u+.0025,y0,h-.03,-.0025,.0025,iron)
   for(let y=y0+.1;y<h;y+=.15)box(f,0,l,y,y+.005,-.004,.004,iron)
   return f
  }
  const g=[479.3,66.85],w=[477.3,67.2]
  leaf(g,w,1.2,.06,true)
  const run=[w,[475.3,67.75],[473.4,68.3]];for(let i=1;i<run.length;i++)leaf(run[i-1],run[i],1.2,.04,false)
  const f=leaf([483,64.9],[483.1,67],1.2,.06,true)
  box(f,.3,.72,.62,1.05,.036,.045,[.2,.205,.215])
  // 灰色の配電の箱
  {const c=[.255,.26,.27],q=frame(484.6,64.1,Math.atan2(.6,-1)),W=1.17
   box(q,0,W,0,.34,-.5,0,[.235,.24,.249]);box(q,-.015,W+.015,.34,1.44,-.52,.02,c);box(q,-.03,W+.03,1.44,1.5,-.54,.04,[.285,.29,.3])
   for(const v of [.02,-.52]){const s=v>0?1:-1;box(q,W/2-.03,W/2+.03,.36,1.42,Math.min(v,v+s*.02),Math.max(v,v+s*.02),[.21,.215,.224]);box(q,W/2-.055,W/2-.04,.85,.98,Math.min(v,v+s*.05),Math.max(v,v+s*.05),coal)}
  }
  const posts=[[485.4,64.65],[486.3,64.35],[487.3,64]]
  for(const [x,z]of posts)tube([x,0,z],[x,.8,z],.02,iron,8)
  for(let i=1;i<3;i++)for(const y of [.42,.78])tube([posts[i-1][0],y,posts[i-1][1]],[posts[i][0],y,posts[i][1]],.006,zinc,5)
 }
 // EXPOホールの裏の棟の北の壁にある、黒い横長の換気口
 {const f=frame(428.9,141.7,Math.atan2(.6,2.5));box(f,0,2.57,7.2,7.9,-.06,.3,coal,1)}
 // 塔の上端の笠木。壁よりわずかに明るい帯が回る（808-2）。
 for(const [y,q]of [[24.37,[[387.09,183.62],[388.02,180.41],[383.17,179.01],[382.29,182.04]]],[25.49,[[386.21,193.84],[386.9,197.22],[390.68,196.24],[389.81,193.1]]]])q.forEach((a,i)=>{
  const b=q[(i+1)%4];box(frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),-.05,Math.hypot(b[0]-a[0],b[1]-a[1])+.05,y-.34,y+.03,-.06,.1,[.29,.292,.3])
 })
 // 旗竿3本。日の丸は807-1で読めた1本だけ。ほかの旗は柄が読めないので付けない。
 const poles=[[398.9,218.4],[401.9,219.2],[404.9,220.1]]
 for(const [x,z]of poles){
  tube([x,0,z],[x,10.8,z],.075,white,12,.045);tube([x,10.8,z],[x,10.92,z],.08,[.7,.66,.5],10)
  tube([x,0,z],[x,.12,z],.2,[.55,.55,.545],14)
 }
 {
  const [x,z]=poles[1],w=1.8,h=1.2,m=12,top=10.6,sway=u=>.13*Math.sin(u*4.2)*u,a=.5,at=(u,y,o=0)=>[x+.06+u*Math.cos(a)-(sway(u)+o)*Math.sin(a),y,z+u*Math.sin(a)+(sway(u)+o)*Math.cos(a)]
  for(let i=0;i<m;i++)quad([at(w*i/m,top-h),at(w*(i+1)/m,top-h),at(w*(i+1)/m,top),at(w*i/m,top)],[.88,.88,.88])
  const n=28,r=h*.3
  for(const o of [-.012,.012])for(let i=0;i<n;i++){
   const p=i/n*Math.PI*2,q=(i+1)/n*Math.PI*2,c=at(w/2,top-h/2,o)
   quad([c,at(w/2+r*Math.cos(p),top-h/2+r*Math.sin(p),o),at(w/2+r*Math.cos(q),top-h/2+r*Math.sin(q),o),c],[.68,.06,.12])
  }
 }
 // 前庭の東の生垣の外側にもう1枚ある黒い塀
 {const a=[424.3,231.2],b=[421.8,241.3],f=frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]));box(f,0,Math.hypot(b[0]-a[0],b[1]-a[1]),0,2.6,-.08,.08,dark)}
 group.add(s.mesh(light,'EXPOホールの北の設備と旗竿の形'))
 // 床。EXPOホールの東の濃い舗装の駐車場、E11の東の設備置き場、EXPOホールの北の細長い一角（機器は地上の写真に写らず、床だけにする）。
 const sheet=(rgb,step)=>{const m=light.material(17,null,rgb);m.polygonOffset=true;m.polygonOffsetFactor=-6-step;m.polygonOffsetUnits=-70-12*step;return m}
 const tar=sheet([.248,.274,.311],0),floor=sheet([.496,.510,.517],1),walk=sheet([.496,.510,.517],1),paint=sheet([.9,.92,.95],2)
 // 空中写真の画素（1m=9.98画素で切り出した図）から会場座標へ
 const at=([u,v])=>[371.87+u/9.98,134.94+v/9.98]
 for(const [name,ring,mat]of [
  ['ホールの東の駐車場',[[745,140],[1010,198],[1052,208],[1030,300],[985,490],[976,560],[964,606],[950,632],[915,755],[855,815],[850,838],[650,780],[700,560],[760,410],[800,240],[725,220]].map(at),tar],
  ['ホールの北東の駐車場',[[430.3,130.8],[436.5,126],[445.2,114.2],[465.6,122],[467.6,129],[470.3,141],[473.4,154.9],[446.4,148.9],[446.9,144.9],[448.9,136]],tar],
  ['駐車場の角の歩道',[[940,625],[915,755],[855,815],[850,840],[900,800],[935,730],[952,630]].map(at),walk],
  ['設備置き場の床',[[453.3,96.6],[460.6,98.9],[465.5,121.8],[448.2,116.9],[445.2,114.2],[449.6,105.5]],floor],
  ['EXPOホールの北の床',[[400.2,131.4],[401.6,124.6],[409,121.9],[416.6,119.5],[425.9,132.2],[427,130.8],[448.8,136],[446.6,144.8],[425,139.3]],floor]]){
  const pos=[],index=[]
  for(const [x,z]of ring)pos.push(x,.012,z)
  for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
   index.push(a,up?b:c,up?c:b)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
  const pad=new T.Mesh(g,mat);pad.name=name;group.add(pad)
 }
 // 駐車枠の白線
 const m4=[],line=(a,b,w=.13)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);m4.push(new T.Matrix4().compose(new T.Vector3((a[0]+b[0])/2,.0135,(a[1]+b[1])/2),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.atan2(b[1]-a[1],b[0]-a[0])),new T.Vector3(l,1,w)))}
 const pic=(...q)=>{for(let i=1;i<q.length;i++)line(at(q[i-1]),at(q[i]))}
 pic([770,145],[750,225]);pic([835,165],[812,255]);pic([995,210],[975,285],[1030,300]);pic([1003,295],[965,465])
 ;[[888,260,1001],[878,294,994],[872,328,986],[862,360,979],[852,393,972],[845,428,965]].forEach(([u,v,U])=>pic([u,v],[U,v+(U-u)*.25]))
 for(let i=0;i<6;i++)pic([790+28*i,565+7*i],[766+28*i,652+7*i])
 pic([778,609],[930,647])
 for(let i=0;i<6;i++)pic([745+26*i,710+6.5*i],[725+26*i,785+7*i])
 for(let i=0;i<8;i++)line([451.2+2.55*i,137.7+.72*i],[450+2.55*i,142.7+.72*i])
 for(let i=0;i<3;i++)line([460.2+2.65*i,121+.7*i],[458.7+2.65*i,126.8+.7*i])
 line([456,131.7],[467.5,134.5]);line([461,133.5],[460,136.5]);line([463,136],[467.5,137])
 // 斜線の区画
 for(let c=-4.4;c<5.8;c+=1){const a=Math.max(0,-c/.9),b=Math.min(5.2,(6-c)/.9);if(b>a)line([452.4+c+.9*a,120.2+.28*(c+.9*a)+a],[452.4+c+.9*b,120.2+.28*(c+.9*b)+b],.3)}
 group.add(markings(m4,paint))
 scene.add(group)
 return group
}
function markings(list,mat){
 const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2)
 const m=new T.InstancedMesh(g,mat,list.length)
 list.forEach((q,i)=>m.setMatrixAt(i,q));m.instanceMatrix.needsUpdate=true;m.name='ホールの東の駐車場の白線';m.frustumCulled=false
 return m
}
