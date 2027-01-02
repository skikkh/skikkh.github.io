// 東の倉庫街を回る道路の線、駐車枠、北東の設備置き場、変電の区画、熱源設備のまわりの箱とタンク。
// 位置と大きさは大阪市の2025年の空中写真 51357371（1画素約0.4m）。誤差は0.5m前後。
// 高さは写真から直接読めないので、同じ種類の設備の寸法に合わせた概数。読めない面は無地にし、字や扉を作らない。
// 色は、2つ以上の資料で確かめた素材（白い膜、灰色の金属、J01の舗装）の値だけを使う。
// 止まっている車、路面の文字、街灯は置かない。
import * as T from './lib/three.module.min.js'
import {bareGround,wallLawn,westLawn} from './ext-common-s-north.js'
import {batch} from './scenery.js'
import {parts} from './ext-j-yard.js'

// 倉庫の並びの向き。u=右下、v=左下。
const YAW=Math.atan2(.6306,.7761),U=[.7761,.6306],V=[-.6306,.7761]
// 箱の中心 x,z、長さ u,v、高さ
export const crates={
 yardBoxes:[[743.7,492.3,2.5,9.7,2.75],[748.4,495.7,2.5,9.9,2.75],[752,501.4,2.6,5.9,2.75]],
 sheds:[[747.2,519.7,4,2.5,2.6],[753.3,524.4,8.2,2.5,2.6],[769.6,537.9,3.1,2.4,2.4]],
 cooler:[759.1,510.1,5.9,17.4,3.3],
 grey:[[773.3,510,4.8,5.2,2.7],[767.9,516.4,4.8,5.2,2.7],[763.2,522.5,4.8,5.2,2.7]],
 small:[[761.4,531,2.6,2.6,2.2],[765.3,534.2,2.6,2.6,2.2]],
 store:[778,528.5,13.6,20.4,5.2],
 pump:[739.1,506,13.4,11.4,2.7],
 power:[[673.1,561.5,3.6,5.2,3.4],[677.6,565.4,3.6,5.2,3.4],[682.4,569.3,3.6,5.2,3.4]],
 switchHouse:[661.8,545.3,2.4,9.6,3.2],
 switchBox:[663.8,550.3,1.4,3.6,2.4],
 rows:[[685.8,547.3,20.4,3.3,2.5],[683.3,556,27.6,3.3,2.5]],
 racks:[[668.5,547.2,4.4,5,3],[679.2,559.2,3,3.6,3],[684.4,562.6,5.2,2,3],[690.2,568.6,4.6,2.6,3],[687.2,574.2,3.2,3,3]],
 plant:[[631.6,500,6.5,2.3,2.7],[630,505.5,2.9,2.9,2.7],[662.8,528.7,5.6,7.4,4.2],[647.2,511.9,2,1.7,2.2],[652.6,536.2,5.6,4.6,3.6],[655.8,541.8,2.8,5.4,2.7]],
 transformer:[730.4,594.6,5.2,3.8,2.3],
}
// 円いタンク x,z,半径,高さ
export const tanks=[[622.9,515,1,3.2],[624.6,513,1,3.2],[626,511.1,1,3.2],[627.6,509.4,1,3.2],[646.6,515.7,.5,2.2],[648.7,517.6,.5,2.2],[644.2,509.3,.75,2.2]]
const around=([x,z,l,d,h],m=0)=>{const c=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];return [c.map(([a,b])=>{const u=a*(l/2-m),v=b*(d/2-m);return [x+u*U[0]+v*V[0],z+u*U[1]+v*V[1]]}),h]}
// 歩く人が通り抜けないための線（site-fence-plan.js へ渡す）。
export const eastLotBlocks=[...Object.values(crates).flatMap(q=>typeof q[0]==='number'?[q]:q).map(q=>around(q)),
 ...tanks.map(([x,z,r,h])=>around([x,z,r*1.6,r*1.6,h]))].map(([points,h])=>({points,h}))

// 道路の外側の白線。北の角から東、南の折り返しを通って南西の道へ。
export const outerLine=[[707.8,460],[711,458.3],[716.7,457],[722.2,457.2],[728.9,460],[738.9,467.2],[750,476.1],[753.9,480],[770,493.1],[786.1,506.1],[791.7,510.6],[796.1,514.4],
 [799.2,520],[799.7,526.1],[797.8,534.4],[793.9,540.3],[789.4,546.7],[775,565.4],[750,595.7],[740.4,607.9],[735.7,613.2],[731.4,615.7],[722.7,617.1],[715.5,614.5],[705.5,607.3],[690,595],[656,567],[640,554.5],[579.4,510.6],[560,488.8]]
const innerLoop=[[650,553.1],[686.4,580.5],[699,590.5],[709,598.2],[715.5,602.3],[721.8,604.4],[727.3,603.6],[732.7,600.9],[736.4,595.5],[737.5,589],[735.9,583.6],[732.7,580.9]]
const lotEdge=[[671.9,518.1],[670,514.4],[670.6,511.3],[694.4,485.6],[704.4,472.2],[710,466.1],[715.6,462.8],[720,462],[724.4,462.8],[732.2,467.8],[743.3,478.9],[746.1,480],[761.1,491.9],[761.1,494.4]]
const isle=[[791.7,529.7],[792.8,530],[794.2,532.2],[792.8,535.6],[786.4,543.6],[781.1,543.6]]
export const whiteLines=[outerLine,innerLoop,lotEdge,[...isle,isle[0]],
 [[765.3,500],[765.6,497.2],[767.2,497.1],[785.6,512.2],[790.6,516.7],[794.7,523.3],[793.9,524.7],[792.8,524.7]],
 [[707.8,460],[705,461.1],[667.8,506.9],[663.5,511.9],[661.6,511.9],[655,507],[630,485.9],[600,461.7],[585.9,450]],[[667.8,506.9],[600,452.2],[597.6,450.3]],
 [[671.9,518.1],[680,525],[696.4,537.7],[720,555.9],[740,574.1],[746.4,579.6],[751.4,581.4],[755.7,580],[778.6,552.5],[778.2,547.9],[776,547.7]],
 [[560,480.6],[570,488.5],[591.2,504.7],[618.8,527.6],[630.6,536.9],[650,553.1]]]
export const orangeLine=[[585.3,454.1],[630,490.6],[660,515],[680,531.6],[725,568.2],[732.1,574.3],[739.3,580.4],[742.5,585],[743.7,590.7],[742.9,595],[740,600.7],[734.3,606.8],[729.3,609.6],[725,610.9],[720,611.1],[713.6,608.6],[705.5,603.2],[700,599]]
// 車線の短い白線と、止まる位置の線。
const marks=[[780,504.1,783.3,507.1],[781.8,553.2,778.9,556.6],[758.4,581.6,755.7,585],[704.5,549.5,707.7,552.1],[702.7,552.5,705.9,555.2],[680.5,580.9,684.1,583.6],[678.6,584.1,681.8,586.8],
 [594.1,510.6,597.6,513.4],[592.4,513.5,595.8,516.3],[620.6,481.2,623.8,483.5],[619.1,483.8,622.4,486.6],[691.1,482.2,694.2,478.9],[736.4,468.9,739.4,471.3],
 [664.4,513.4,666.3,515],[564.7,488.2,567.1,485.9],[567.1,495.2,569.4,492.4]]
const go=(p,u,v)=>[p[0]+u*U[0]+v*V[0],p[1]+u*U[1]+v*V[1]]
// 駐車枠の線。両端の点で返す。
export const bays=()=>{
 const L=[],add=(a,b,w=.13)=>L.push([...a,...b,w])
 {const p=[578.2,453.2];add(p,go(p,44.4,0));add(go(p,9.8,13),go(p,42.6,13));add(p,[560,474.7],.13);add(go(p,.2,.55),[560.4,475.2],.13)
  for(let i=2;i<=12;i++)add(go(p,i*3.5,0),go(p,i*3.5,13));add(go(p,9.8,10.4),go(p,42,10.4))}
 for(const q of [[[566.5,467.9],[573.8,474.1],[577.6,469.4],[570.9,464.1]],[[561.8,473.5],[569.4,479.4],[565.9,483.5],[561.2,480.3]]]){
  q.forEach((a,i)=>add(a,q[(i+1)%4]));const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];add(m(q[0],q[1]),m(q[3],q[2]))}
 {const a=[608.1,505.9];for(const [v,l]of [[0,21.6],[5,24.4],[8.7,24.6]])add(go(a,v?-.2:0,v),go(a,l,v));for(const u of [.2,5.4,10.6,15.8,21])add(go(a,u,0),go(a,u,8.7))}
 for(let i=0;i<=11;i++){const t=i/11,a=[693.6-21.8*t,486.8+28.2*t];add(a,go(a,7.2,0))}
 {const a=[710.9,499.1],b=[700.7,511.2];add(a,b);for(let i=0;i<4;i++){const t=(i+.15)/3.15,c=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];add(c,go(c,8,0))}}
 return L
}
// 縁石の内側の淡い床と、外の草地。
const verge=[[...innerLoop,[731,580],[714.5,601],[687,579],[660,556.5],[652.5,551]],isle,
 [[765.6,497.2],[767.2,497.1],[785.6,512.2],[790.6,516.7],[794.7,523.3],[793,524.7],[789.5,517.5],[784.4,513.2],[767,499]],
 [[694.4,485.6],[704.4,472.2],[710,466.1],[715.6,462.8],[720,462],[724.4,462.8],[732.2,467.8],[743.3,478.9],[742,481],[720.6,463.9],[702,487]],
 [[672,530],[705,556.5],[703.5,558],[670,532]]]
const concrete=[[[704.5,513.6],[710.5,518.6],[702.7,530.5],[695.9,524.1]],[[730.9,588.9],[735.9,593],[730,600.5],[724.8,596.2]]]
const bank=(()=>{const q=outerLine.slice(1,20),out=q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]+(b[1]-a[1])/l*5.5,p[1]-(b[0]-a[0])/l*5.5]});return q.slice(1).map((p,i)=>[q[i],p,out[i+1],out[i]])})()

export function eastLots(scene,light){
 const group=new T.Group();group.name='倉庫街の道路の線と設備'
 const sheet=(name,rings,order,tint,mottle)=>{
  const pos=[],color=[],index=[]
  for(const ring of rings){
   const base=pos.length/3
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
    index.push(base+a,base+(up?b:c),base+(up?c:b))
   }
   for(const [x,z]of ring){pos.push(x,.0035+order*.0012,z);color.push(...tint)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',mottle===null?`
  // 道路脇の草地（ext-j-southeast.js）と同じ描き方。
  float tuft=texture2D(grain,P.xz*.37).g,patchy=texture2D(grain,P.xz*.041).r,fine=texture2D(grain,P.xz*1.9).g;
  vec3 base=tint*mix(col,vec3(.268,.219,.16),smoothstep(.50,.72,patchy*.7+tuft*.35)*.55)*(.62+.45*fine+.25*tuft);`:`
  float lotFar=smoothstep(2.,16.,length(cameraPosition-P));vec2 lotTurn=mat2(.829,.559,-.559,.829)*P.xz;
  vec3 base=tint*col*(1.+(1.-lotFar)*.22*(texture2D(grain,lotTurn*.63).g-.47)+${mottle}*(texture2D(grain,lotTurn*.041).r-.47));`)
  m.polygonOffset=true;m.polygonOffsetFactor=-2-order;m.polygonOffsetUnits=-12*(1+order)
  const o=new T.Mesh(g,m);o.name=name;group.add(o)
 }
 sheet('倉庫街・道路の外の草地',[...bank,wallLawn,westLawn],1,[.211,.225,.137],null)
 // 緑が無い所は、縁石の内側と同じ淡い砂利（空中写真。S44）。
 sheet('倉庫街・道路の外の砂利',bareGround(),2,[.422,.435,.435],'.2')
 sheet('倉庫街・縁石の内側',verge,1,[.422,.435,.435],'.2')
 sheet('倉庫街・コンクリートの床',concrete,2,[.496,.51,.517],'.2')
 const white=light.material(17,null,[1,1,1],true)
 white.polygonOffset=true;white.polygonOffsetFactor=-5;white.polygonOffsetUnits=-60
 const put=batch(group,white,new T.PlaneGeometry().rotateX(-Math.PI/2)),paint=0xcbcdc9,orange=0xc07a2c,rust=0x6b6d6f
 const line=(x,z,u,v,w=.15,k=paint)=>put((x+u)/2,.0095,(z+v)/2,Math.hypot(x-u,z-v)+w*.5,1,w,k,-Math.atan2(v-z,u-x))
 const path=(q,w,k)=>{for(let i=1;i<q.length;i++)line(...q[i-1],...q[i],w,k)}
 // 曲がりを滑らかにする。読んだ点は必ず通り、14m以上の直線はそのまま。
 const smooth=q=>{
  const c=q.map(([x,z])=>new T.Vector3(x,0,z)),out=[q[0]]
  for(let i=1;i<q.length;i++){
   const a=c[i-1],b=c[i],l=a.distanceTo(b)
   if(l<14&&q.length>3){
    const k=new T.CatmullRomCurve3([c[i-2]??a.clone().multiplyScalar(2).sub(b),a,b,c[i+1]??b.clone().multiplyScalar(2).sub(a)],false,'centripetal')
    for(let j=1;j<5;j++){const p=k.getPoint((1+j/5)/3);out.push([p.x,p.z])}
   }
   out.push(q[i])
  }
  return out
 }
 whiteLines.forEach(q=>path(smooth(q),.15));path(smooth(orangeLine),.18,orange)
 for(const q of marks)line(...q,.3)
 for(const [x,z,u,v,w]of bays())line(x,z,u,v,w)
 for(let i=0;i<5;i++){const a=go([666.3,512.8],0,-i*1.75);line(...a,...go(a,0,-.95),.45)}
 for(let i=0;i<13;i++){const c=go([567.4,490.2],-1,(i-6)*.52);line(...c,...go(c,2,0),.27)}
 // 設備をつなぐ、細い覆い。色は空中写真1点しか無いので灰色のまま。
 for(const q of [[[746.7,491.4],[741.9,499.2]],[[750,498.3],[746.6,503.6]],[[743.1,512.8],[752.2,518.9],[760,526.1],[766.7,528.1],[773.9,513.3]],[[741.4,499.4],[747.8,504.4]]])path(q,.32,rust)
 put.add().name='倉庫街の道路と駐車場の線'

 const s=parts(),{frame,box,tube,quad}=s
 // 赤と青の差を .015 より小さく保つか、明るい色にして、硝子扱いを避ける。
 const cream=[.74,.745,.745],white3=[.74,.745,.745],lead=[.5,.505,.512],pale=[.64,.645,.65],zinc=[.6,.605,.612],dark=[.205,.207,.217],coal=[.1,.1,.106],pad=[.56,.56,.555],aqua=[.64,.645,.65],teal=[.5,.505,.512]
 const at=q=>frame(q[0],q[1],YAW)
 const post=(f,u,v,y,Y,r,k)=>tube(f(u,y,v),f(u,Y,v),r,k,6)
 // 鋼板の箱。土台、板の継ぎ目、屋根の縁。
 const cabinet=(q,k,top=k,step=1.2,skirt=.14)=>{
  const f=at(q),[,,l,d,h]=q
  box(f,-l/2-.08,l/2+.08,0,skirt,-d/2-.08,d/2+.08,pad)
  box(f,-l/2,l/2,skirt,h,-d/2,d/2,k,0,top)
  box(f,-l/2-.04,l/2+.04,h-.06,h+.03,-d/2-.04,d/2+.04,k.map(c=>c*.86),0,top)
  const seam=k.map(c=>c*.62)
  const n=Math.max(1,Math.round(l/step)),m=Math.max(1,Math.round(d/step))
  for(let i=1;i<n;i++)for(const e of [-1,1])box(f,-l/2+l*i/n-.008,-l/2+l*i/n+.008,skirt+.04,h-.1,Math.min(e*d/2,e*(d/2+.006)),Math.max(e*d/2,e*(d/2+.006)),seam)
  for(let i=1;i<m;i++)for(const e of [-1,1])box(f,Math.min(e*l/2,e*(l/2+.006)),Math.max(e*l/2,e*(l/2+.006)),skirt+.04,h-.1,-d/2+d*i/m-.008,-d/2+d*i/m+.008,seam)
  return f
 }
 const fan=(f,u,v,h,r)=>{tube(f(u,h,v),f(u,h+.16,v),r,zinc,14);tube(f(u,h+.16,v),f(u,h+.17,v),r*.86,coal,14);tube(f(u,h+.17,v),f(u,h+.2,v),r*.2,lead,8)}
 for(const q of crates.yardBoxes)cabinet(q,white3,white3,.6)
 for(const q of crates.sheds)cabinet(q,white3,white3,1)
 // 屋根の中央に暗い送風口が2組並ぶ、長い箱。
 {const q=crates.cooler,f=cabinet(q,cream,cream,1.25),h=q[4]
  for(let i=0;i<14;i++){const v=-7.1+i*.95+(i>6?1.4:0);box(f,-.95,.95,h+.03,h+.22,v-.3,v+.3,pale,0,coal);box(f,-.06,.06,h+.22,h+.25,v-.3,v+.3,pale)}
 }
 // 上に部品が並ぶ灰色の設備。形の細部は読めないので、写真で見える凹凸の大きさだけを合わせる。
 for(const q of [...crates.grey,...crates.small]){
  const [,,l,d,h]=q,f=at(q),k=l/4.8
  box(f,-l/2-.2,l/2+.2,0,.18,-d/2-.2,d/2+.2,pad)
  box(f,-l*.3,l*.3,.18,h*.78,-d*.36,d*.36,lead,0,pale)
  for(const e of [-1,1])for(let i=0;i<7;i++){const v=-d*.34+d*.68*i/6;box(f,Math.min(e*l*.31,e*l*.5),Math.max(e*l*.31,e*l*.5),.45,h*.74,v-.05,v+.05,pale)}
  tube(f(-l*.22,h*.92,-d*.3),f(-l*.22,h*.92,d*.3),.3*k,pale,14)
  for(let i=0;i<3;i++){const v=-d*.24+d*.24*i;tube(f(l*.12,h*.78,v),f(l*.12,h,v),.1*k+.03,zinc,10,.05)}
 }
 // 帯状に高くなった明るい屋根が5列ある、淡い色の倉庫。
 {const q=crates.store,[,,l,d,h]=q,f=at(q),wall=[.515,.54,.545]
  box(f,-l/2,l/2,0,h,-d/2,d/2,wall,0,[.66,.665,.665]);box(f,-l/2-.03,l/2+.03,0,.3,-d/2-.03,d/2+.03,pad)
  for(const [y,Y,m]of [[h-.22,h+.12,.07]]){for(const e of [-1,1]){box(f,-l/2-m,l/2+m,y,Y,Math.min(e*d/2,e*(d/2+m)),Math.max(e*d/2,e*(d/2+m)),pale);box(f,Math.min(e*l/2,e*(l/2+m)),Math.max(e*l/2,e*(l/2+m)),y,Y,-d/2,d/2,pale)}}
  for(let i=0;i<5;i++){const v=-d/2+1.7+i*3.95;for(const [a,b]of i<4?[[-l/2+.5,l/2-.5]]:[[-l/2+.5,-.2],[.3,l/2-.8]])box(f,a,b,h,h+.42,v-.15,v+1.75,white3)}
  // 壁の折り目は、細い箱だと影が途切れて見えるので、面の式で描く。
  const P=[],C=[],W=[],I=[],m=.012
  for(const [a,b]of [[[-l/2,d/2+m],[l/2,d/2+m]],[[l/2,-d/2-m],[-l/2,-d/2-m]],[[l/2+m,d/2],[l/2+m,-d/2]],[[-l/2-m,-d/2],[-l/2-m,d/2]]]){
   const n=P.length/3,w=Math.hypot(b[0]-a[0],b[1]-a[1])
   for(const [e,y,t]of [[a,.3,0],[b,.3,w],[b,h-.22,w],[a,h-.22,0]]){P.push(...f(e[0],y,e[1]));C.push(...wall);W.push(t,0)}
   I.push(n,n+1,n+2,n,n+2,n+3)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(W,2));g.setIndex(I);g.computeVertexNormals()
  const skin=light.material(0,null,[1,1,1],true,true),base='if(mapped)base=texture2D(tex,U).rgb;'
  skin.fragmentShader=skin.fragmentShader.replace(base,base+`
    float fold=abs(fract(U.x/.25)-.5)*2.,foldFar=smoothstep(.25,.8,fwidth(U.x)/.25);
    base*=1.-(1.-foldFar)*.2*(1.-smoothstep(.2,.38,fold));
    base*=.86+.14*smoothstep(.3,.9,P.y);`)
  const o=new T.Mesh(g,skin);o.name='倉庫街の淡い色の倉庫の壁';group.add(o)
 }
 // 箱が縦に4つずつ並ぶ設備が4列。空中写真では水色と青緑に見える箱があるが、2つ目の資料が無いので灰色にしてある。黒い管が南西へ出る。
 {const q=crates.pump,f=at(q)
  box(f,-6.7,6.7,0,.12,-5.7,5.7,pad)
  for(const [a,b,c,d]of [[-6.7,6.7,-5.7,-5.6],[-6.7,6.7,5.6,5.7],[-6.7,-6.6,-5.7,5.7],[6.6,6.7,-5.7,5.7]])box(f,a,b,.12,.3,c,d,pale)
  for(let i=0;i<4;i++){
   const u=-5.05+i*3.36
   box(f,u-1.3,u+1.3,.12,2.7,-5.3,-2.5,white3);box(f,u-1.34,u+1.34,2.62,2.74,-5.34,-2.46,pale,0,white3)
   box(f,u-.95,u+.95,.12,2.1,-1.5,.2,teal);for(let j=0;j<4;j++)box(f,u-.9,u+.9,2.1,2.15,-1.35+j*.4,-1.2+j*.4,[.42,.425,.43])
   box(f,u-.95,u+.95,.12,2.55,.35,1.9,white3)
   box(f,u-1.2,u+1.2,.12,2.6,2.1,5.3,aqua);for(const v of [2.9,3.7,4.5])box(f,u-1.22,u+1.22,.3,2.62,v-.03,v+.03,aqua.map(c=>c*.98))
  }
  const hose=(...q)=>{for(let i=1;i<q.length;i++)tube([q[i-1][0],.16,q[i-1][1]],[q[i][0],.16,q[i][1]],.14,coal,8)}
  hose([731.4,508.3],[731.6,510.2],[732.3,511.8],[733.7,513.4]);hose([734.5,511.1],[734.8,513.2],[735.8,515],[738.9,516.7]);hose([737.2,512.8],[737.9,514.8],[739.2,516.2],[741.1,517])
 }
 // 変電の区画。
 for(const q of crates.power)cabinet(q,white3,white3,1.25)
 {const f=cabinet(crates.switchHouse,cream,cream,1.2);box(f,-.35,-.1,3.23,3.36,-2.2,4.2,pale)}
 cabinet(crates.switchBox,white3)
 // 上に円い口が並ぶ、細長い設備の列。
 for(const q of crates.rows){
  const [,,l,d,h]=q,f=at(q),n=Math.round(l/2.3),w=l/n
  box(f,-l/2-.15,l/2+.15,0,.18,-d/2-.15,d/2+.15,pad)
  for(let i=0;i<n;i++){
   const a=-l/2+w*i+.03,b=a+w-.06
   box(f,a,b,.62,h,-d/2,d/2,lead,1,pale)
   for(const u of [a+.08,b-.08])for(const v of [-d/2+.08,d/2-.08])box(f,u-.05,u+.05,.18,.62,v-.05,v+.05,zinc)
   box(f,a,b,.62,.72,-d/2-.01,d/2+.01,zinc)
   for(const u of [.28,.72])for(const v of [-d/4,d/4])fan(f,a+w*u-.03,v,h,.44)
  }
 }
 // 2本の列の間の管と、白い覆い。
 {const f=frame(684.6,551.6,YAW)
  for(const [v,r,y]of [[-1.75,.14,.7],[-1.25,.14,.7],[-.6,.1,1.05],[.9,.14,.7],[1.4,.14,.7]]){tube(f(-11,y,v),f(11,y,v),r,zinc,8)}
  for(let u=-10;u<=10;u+=2.5){box(f,u-.05,u+.05,0,1,-2,-1.95,lead);box(f,u-.05,u+.05,0,1,1.6,1.65,lead);box(f,u-.04,u+.04,.5,.56,-2,1.65,lead)}
 }
 for(const [x,z]of [[688,546.5],[693,550.8],[683.5,542.5],[686,555.2],[680.5,550.7]]){const f=frame(x,z,YAW);box(f,-1.1,1.1,1.1,1.45,-.22,.22,white3);for(const u of [-.9,.9])box(f,u-.03,u+.03,0,1.1,-.05,.05,zinc)}
 // 鋼材の架台と、その上の小さな機器。
 for(const q of crates.racks){
  const [,,l,d,h]=q,f=at(q)
  for(const u of [-l/2,0,l/2])for(const v of [-d/2,d/2]){box(f,u-.07,u+.07,0,h,v-.07,v+.07,zinc);box(f,u-.17,u+.17,0,.1,v-.17,v+.17,pad)}
  for(const y of [h*.62,h])for(const v of [-d/2,d/2])box(f,-l/2,l/2,y-.12,y,v-.05,v+.05,zinc)
  for(const y of [h*.62,h])for(const u of [-l/2,0,l/2])box(f,u-.05,u+.05,y-.12,y,-d/2,d/2,zinc)
  for(const [a,b]of [[-.27,-.25],[.24,.22]]){box(f,l*a-.4,l*a+.4,.1,1.5,d*b-.35,d*b+.35,lead,0,pale);tube(f(l*a,h,d*b),f(l*a,h+.5,d*b),.09,pale,8)}
 }
 // 低い囲いの壁と、暗い口のあるコンクリートの枡。
 for(const q of [[[660,556.3],[669.2,563]],[[661,551.5],[663.5,553],[661.8,556]],[[668.5,551.5],[674.3,556.3],[669.5,562.5]],[[675.6,568.2],[683.9,575.8]]])for(let i=1;i<q.length;i++){
  const [a,b]=[q[i-1],q[i]];box(frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),0,Math.hypot(b[0]-a[0],b[1]-a[1]),0,.35,-.15,.15,pale)}
 {const f=frame(671.4,539.8,YAW);box(f,-1.4,1.4,0,.45,-1.4,1.4,pale);tube(f(0,.45,0),f(0,.46,0),.78,coal,20);tube(f(0,.4,0),f(0,.455,0),.9,zinc,20)}
 for(const [x,z]of [[677.9,540.5],[680.8,539.6],[676.4,542.9],[672.8,546.9],[694.6,551.9],[694.6,556.5],[668.1,561.8]])tube([x,0,z],[x,1,z],.09,pale,10)
 cabinet([697.8,559.5,1.3,1.8,2],white3)
 // 熱源設備のまわり。
 {const [a,b,...rest]=crates.plant;cabinet(a,cream);cabinet(b,cream);for(const q of rest)cabinet(q,white3)
  // 区画を囲む低い縁石。北東の出入口は開けておく。
  for(const q of [[[641,504.2],[660.5,520.2],[670,527.8],[659.5,539.6],[650.4,552.6]],[[621.6,529.6],[649.4,552.6]]])for(let i=1;i<q.length;i++){
   const [g,h]=[q[i-1],q[i]];box(frame(g[0],g[1],Math.atan2(h[1]-g[1],h[0]-g[0])),0,Math.hypot(h[0]-g[0],h[1]-g[1]),0,.18,-.13,.13,pad)}}
 for(const [x,z,r,h]of tanks){tube([x,0,z],[x,.2,z],r+.12,pad,20);tube([x,.2,z],[x,h,z],r,white3,24);tube([x,h,z],[x,h+r*.28,z],r,white3,24,r*.25);tube([x,h*.5,z],[x,h*.5+.06,z],r+.02,pale,24);tube([x,h+r*.28,z],[x,h+r*.28+.12,z],.14,zinc,10)}
 // 折り返しの内側にある、淡い床の上の変圧の設備。
 {const q=crates.transformer,f=at(q);box(f,-2.6,2.6,.0,.2,-1.9,1.9,dark);box(f,-1.4,1.5,.2,2.1,-1,.9,white3);for(let i=0;i<9;i++){const u=-1.3+i*.33;box(f,u-.05,u+.05,.45,1.9,.95,1.6,pale);box(f,u-.05,u+.05,.45,1.9,-1.6,-1.05,pale)}for(const u of [-.8,0,.8])tube(f(u,2.1,0),f(u,2.5,0),.09,zinc,8,.05)}
 for(const [x,z]of [[688.9,583.4],[691.4,585],[726.2,574.7]]){const f=frame(x,z,YAW);box(f,-.6,.6,0,.1,-.6,.6,pale)}
 group.add(s.mesh(light,'倉庫街の設備',scene,true))
 scene.add(group)
 return group
}
