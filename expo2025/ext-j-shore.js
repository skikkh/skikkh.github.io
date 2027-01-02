// 会場の南東の水際と空き地（X390以東）。ぼやけた一枚の写真の地面に、空き地の土と草、砂利の管理道、草の帯、護岸のブロック、岸のケーソンの升を敷く。
// 位置は大阪市の2025年の空中写真 51357371。岸の升は国土地理院の全国最新写真（撮影時期が違う）でも同じ並び。誤差は0.5〜1m。
// 空き地の草は、空中写真（春、裸地）、公式VR 807番の1（秋の夕方）、読売テレビのリング一周の動画1352秒（10月6日の昼）で確かめ、会期後半の草の多い姿に寄せた。
// 空き地の草の黄緑は、公式VRの夕方（赤:緑:青=1.09:1:.68）と動画の昼（1.07:1:.70）の2種類のカメラでそろう。道路との明るさの比は .94 と .78。
// ほかの色は新しく作らない。土、舗装、草はJ01（道路脇）で確かめた値、護岸のブロックは元の護岸の値のまま。
// 草の束は木と草の担当の範囲で、ここでは床だけ。
import * as T from './lib/three.module.min.js'

// 岸の線は yume-coast.js の (-413,640)-(784,739)。s は岸に沿う距離、q は陸へ入る距離。
const A=[-413,640],B=[784,739],L=Math.hypot(B[0]-A[0],B[1]-A[1]),D=[(B[0]-A[0])/L,(B[1]-A[1])/L]
// 各帯の境の Z。X=390、540、600、700、751 の順に空中写真で読んだ。
const xs=[390,540,600,700,751]
const edges={road:[659.2,668.7,671.7,680,684],verge:[666,677.5,680,689,693],berm:[669.8,679.5,684.5,694,698],slab:[673.4,685,689.5,698,702],line:[689.3,699.8,705,714,717.5],dirt:[690.1,700.7,705.9,714.9,718.4],rock:[701.2,710.7,716.5,726,730.5],coast:[706.3,718.7,723.7,732,736.2]}
// 粗い縁。長さの違う波を重ね、のこぎりの歯のようにしない。
const jit=(x,z,a)=>a*(.5*Math.sin(x*.31+z*1.7)+.3*Math.sin(x*.83+z*2.9+1.3)+.2*Math.sin(x*1.9+z*.7+.4))
const lerp=(row,x)=>{let i=1;while(i<xs.length-1&&x>xs[i])i++;const t=Math.min(1,Math.max(0,(x-xs[i-1])/(xs[i]-xs[i-1])));return row[i-1]+(row[i]-row[i-1])*t}
const step=1
const band=(a,b,from=390,to=751,ja=0,jb=0)=>{const n=Math.ceil((to-from)/step),p=[],q=[];for(let i=0;i<=n;i++){const x=from+(to-from)*i/n;p.push([x,lerp(edges[a],x)+jit(x,1,ja)]);q.push([x,lerp(edges[b],x)+jit(x,2,jb)])}return [p,q]}
// 会場側の縁。空き地の角から、駐車場のアスファルトの縁（J01の south と頂点を共有）へ。
const rim=[[390,650.4],[405,646],[417,641],[420,640],[440,654.4],[480,658.7],[530,662.4],[620,667.6],[650,669.2],[680,671.6],[711,674.4]]
// 今までのアスファルトの縁。実物の縁まで足りない分を舗装で埋める。
const short=[[440,653],[480,656.7],[545,660.2],[600,661.7],[655,665.2],[711,673]]
const rimAt=(x,q=rim)=>{let i=1;while(i<q.length-1&&x>q[i][0])i++;const [a,b]=[q[i-1],q[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}
export const shoreBands={
 weeds:(()=>{const p=[],q=[];for(let x=390;x<=711;x+=step){p.push([x,rimAt(x)]);q.push([x,lerp(edges.road,x)+jit(x,3,.7)])}return [p,q]})(),
 road:band('road','verge',390,700),verge:band('verge','berm',390,735,.6,.6),berm:band('berm','slab'),slab:band('slab','line'),
 line:band('line','dirt',390,751,.1,.25),dirt:band('dirt','rock'),rock:band('rock','coast',390,751,1,0),
}
// 帯のすき間から下の写真がのぞかないよう、全体に土を敷く。
export const shoreBase=(()=>{const p=[],q=[];for(let x=390;x<=702;x+=6){p.push([x,rimAt(x)-.4]);q.push([x,lerp(edges.coast,x)])}return [p,q]})()
export const lotEdge=(()=>{const p=[],q=[];for(let x=440;x<=711;x+=5){p.push([x,rimAt(x,short)]);q.push([x,rimAt(x)])}return [p,q]})()
// 粗い縁。辺を約2.5mごとに割り、少しだけ揺らす。
const rough=(q,a=.7)=>q.flatMap((p,i)=>{const r=q[(i+1)%q.length],n=Math.max(1,Math.round(Math.hypot(r[0]-p[0],r[1]-p[1])/1.2));return Array.from({length:n},(_,j)=>{const x=p[0]+(r[0]-p[0])*j/n,z=p[1]+(r[1]-p[1])*j/n;return j?[x+jit(x,z,a),z+jit(z,x,a)]:p})})
// 南の空き地のうちX390以東。境のX390は区域Hと同じ色で続く。
export const lot=[[390,347.7],[395,352],[409.3,363.6],[423.6,375.7],[437.9,386.4],[452.1,398.6],[457.1,403.6],[476,429],[461,446],[440,482],[420,520],[390,559]]
const corner=[[390,617.5],[400,626],[420,640],[417,641],[405,646],[390,650.4]]
// 東の空き地。土の上に草の茂み。
export const east=[[735,634],[734,629.5],[776,577],[797,562],[830,562],[830,776],[784,737.5],[751,734.5],[751,702],[751,698],[735,696.6],[700,694],[700,680],[711,674]]
// 東の空き地の北東にあるバスの置き場の舗装
export const busYard=[[798.8,578.3],[799.8,571.8],[807.4,562.2],[830.0,562.2],[830.0,608.5]]
const thicket=[[[765.4,589.1],[770.2,586.9],[769.7,604.2],[764.3,604.7],[760.0,599.8]],
 [[766.5,611.7],[770.8,610.6],[771.8,634.3],[765.4,633.2],[758.9,625.7]],
 [[774.0,574.0],[781.5,566.5],[783.2,581.5],[781.5,605.2],[784.8,628.9],[781.5,634.3],[778.3,634.3],[779.4,608.5],[776.2,592.3]],
 [[783.5,579.4],[785.3,583.7],[789.1,600.9],[796.6,626.8],[786.9,628.1],[783.9,613.8]],
 [[790.7,566.5],[798.8,562.2],[807.4,562.2],[799.8,571.8],[798.8,578.3],[830.0,608.5],[830.0,616.0],[808.5,597.7],[791.2,581.5]],
 [[734.4,630.0],[742.8,620.3],[750.3,628.9],[737.4,633.4]],
 [[719.6,690.3],[743.8,663.4],[750.3,660.7],[758.9,668.8],[764.3,674.2],[754.6,690.3],[748.2,694.6]],
 [[765.4,666.6],[770.8,656.9],[780.5,654.8],[785.8,656.9],[793.4,663.4],[793.4,672.0],[789.1,681.7],[776.2,687.1],[769.7,695.7],[758.9,689.2],[772.9,668.8]],
 [[785.8,654.8],[826.8,651.5],[827.8,654.2],[808.5,657.5],[786.9,657.5]]]
const laneTop=[[735,634],[750,635.9],[765,637.9],[779.8,638.6],[794.7,637.5],[812,635],[830,632]],laneLow=[[737,641.6],[750,643.6],[765,645.3],[779.8,646.3],[794.7,645],[812,642.8],[830,640.2]]
// 駐車場の南東、タクシーと送迎の周回路の線。路面の字と矢印は文字の担当へ渡した。
export const loopLines=[[[630.4,562.8],[640.8,566.8],[653.6,576.0],[663.2,585.6],[667.6,593.6],[669.2,602.4],[667.2,611.2],[661.6,620.0],[648.8,636.8],[632.8,654.8],[629.6,657.0],[626.8,655.4]],
 [[639.2,560.0],[652.0,569.2],[664.8,578.8],[672.0,586.4],[675.2,593.6],[676.0,601.6],[675.4,608.0],[671.2,614.4]],
 [[675.4,608.4],[680.8,605.6],[689.6,603.8],[696.0,605.6],[706.4,612.8],[722.4,628.0],[730.4,633.2],[737.6,635.4]],
 [[660.4,630.8],[656.4,637.6],[656.0,644.0],[660.0,650.4],[667.2,656.0]],
 [[657.6,636.0],[653.6,642.4],[654.4,648.8],[660.0,654.0],[667.2,656.6],[679.2,656.6]],
 [[647.6,638.0],[646.8,644.8],[648.8,652.0],[653.6,658.8],[659.2,662.4],[668.8,662.4]],
 [[620.0,662.2],[632.8,663.8],[647.2,664.0],[659.2,662.7]],
 [[620.0,666.4],[636.0,668.2],[650.4,668.2],[676.0,665.8],[707.2,663.2],[716.0,659.2],[724.0,652.0],[732.0,645.6],[740.0,642.8]],
 [[620.0,661.0],[633.6,661.4],[636.8,659.2],[646.8,646.8]],
 [[668.4,631.2],[665.2,638.4],[666.0,644.8],[670.4,649.4],[676.0,651.6],[689.6,650.4],[705.6,648.8],[717.6,647.8],[724.8,643.2],[732.8,638.8]],
 [[706.4,648.6],[710.4,644.0],[716.0,636.8],[718.0,636.0],[724.0,637.4],[740.0,638.8]],
 [[669.2,631.4],[672.8,636.4],[682.4,644.4],[689.6,650.2]]]
const loopIslands=[[[678.0,619.2],[677.3,617.2],[678.8,615.2],[682.8,614.4],[689.6,615.8],[696.8,619.6],[702.8,624.4],[705.8,630.4],[705.2,635.6],[701.6,637.6],[698.8,636.4],[688.0,627.2]],
 [[675.2,622.0],[673.4,624.0],[673.2,628.0],[675.2,633.2],[682.4,639.2],[689.6,642.8],[696.0,643.8],[698.0,641.6],[696.4,638.8],[686.4,630.4]]]
const loopBars=[[[678.0,619.2],[675.8,622.2]],
 [[668.4,631.4],[673.8,630.0]],
 [[643.2,643.4],[647.0,646.8]],
 [[697.0,607.4],[706.6,615.2],[705.0,617.3],[695.4,609.8],[697.0,607.4]],
 [[710.4,618.4],[722.2,628.0],[721.0,630.0],[709.0,620.6],[710.4,618.4]]]
const loopDashes=[[[671.2,615.2],[660.0,631.2]],
 [[684.4,656.0],[699.2,654.8]],
 [[675.2,661.8],[700.0,659.8]]]
// 岸のケーソンの升。約4.65mごとの仕切りと、外側の梁。中は海が見える。
export const cells=[{a:[390.9,706.51],b:[784,739],pitch:4.65},{a:[789,743.2],b:[830,777.3],pitch:4.65}]

export function southeastShore(scene,light){
 const group=new T.Group();group.name='会場の南東の水際と空き地'
 const build=(name,list,order,look)=>{
  const pos=[],col=[],ix=[]
  for(const {ring,pair,k}of list){
   const n=pos.length/3
   if(pair){
    const [p,q]=pair
    for(let i=0;i<p.length;i++){for(const [x,z]of [p[i],q[i]]){pos.push(x,.0034+order*.0012,z);col.push(...k)}
     if(i){const j=n+2*i;ix.push(j-2,j-1,j,j,j-1,j+1)}}
   }else{
    for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
     const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
     ix.push(n+a,n+(up?b:c),n+(up?c:b))
    }
    for(const [x,z]of ring){pos.push(x,.0034+order*.0012,z);col.push(...k)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',look)
  m.polygonOffset=true;m.polygonOffsetFactor=-2-order;m.polygonOffsetUnits=-12*(1+order)
  const o=new T.Mesh(g,m);o.name=name;group.add(o)
  // 低い目線では、奥行きを手前へずらす設定が草（ext-common-s-southlot.js）を数m分隠す。空き地だけは2cm上げて下の床と分ける。
  if(name==='水際・空き地の土と草'){m.polygonOffsetFactor=0;m.polygonOffsetUnits=-12;o.position.y=.02}
 }
 const soil=[.496,.51,.517],weed=[.211,.225,.137],wild=[.365,.35,.26],road=[.422,.435,.435],tar=[.353,.37,.384],paint=[.78,.79,.77]
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 // 土。大きなむら、轍のような筋、近くの砂利の粒。
 const earth=`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.067).r;
  vec3 base=tint*col*(1.+.34*(broad-.47)+.22*(middle-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));`
 // 低い草と土のまだら。茂る割合は大きなむらで変える。
 const scrub=(cover)=>`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.061).r,tuft=texture2D(grain,turned*.37+.13*broad).g,fine=texture2D(grain,turned*1.9).g,away=smoothstep(.03,.22,length(fwidth(P.xz)));tuft=mix(tuft,.47,away);fine=mix(fine,.47,smoothstep(.01,.06,length(fwidth(P.xz))));
  float leafy=smoothstep(-.10,.10,broad*.6+middle*.55+tuft*.22-.645+${cover}-.09*(1.-smoothstep(390.,425.,P.x))*step(P.z,565.));
  vec3 earth=tint*vec3(.43,.435,.425)*(1.+.34*(broad-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));
  vec3 base=mix(earth,tint*mix(col,vec3(.268,.219,.16),smoothstep(.5,.72,middle*.7+tuft*.35)*.5)*(.62+.45*fine+.25*tuft),leafy);`
 build('水際・空き地の土と草',[{ring:lot,k:wild},{ring:corner,k:wild}],0,scrub('.05'))
 build('水際・下地の土',[{pair:shoreBase,k:soil},{ring:east,k:soil}],0,earth)
 build('水際・土の道と岸',[{pair:shoreBands.road,k:road},{pair:shoreBands.berm,k:soil},{pair:shoreBands.dirt,k:soil}],1,earth)
 build('水際・草の帯',[{pair:shoreBands.weeds,k:weed},{pair:shoreBands.verge,k:weed}],2,scrub('.12'))
 build('水際・東の茂みの床',thicket.map(q=>({ring:rough(q),k:weed})),2,scrub('.2'))
 build('水際・岸の粗い石',[{pair:shoreBands.rock,k:road}],2,`${turned}
  // 大きさのそろわない石。升ごとに中心をずらし、いちばん近い石との差で隙間を出す。
  vec2 rockAt=turned*1.15,rockId=floor(rockAt),rockIn=fract(rockAt);float first=9.,second=9.,lump=0.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(rockId+o,vec2(127.1,311.7)),dot(rockId+o,vec2(269.5,183.3))))*43758.5453);
   float d=length(o+h-rockIn);if(d<first){second=first;first=d;lump=h.x;}else second=min(second,d);}
  float rockSeen=1.-smoothstep(.15,.7,length(fwidth(rockAt)));
  vec3 base=tint*col*(1.+rockSeen*(.22*(lump-.5)-.24*(1.-smoothstep(.03,.2,second-first)))-.06*(1.-rockSeen)+.3*(texture2D(grain,turned*.09).g-.47));`)
 // 護岸のブロック。岸に沿って約1m、奥行き約2m。色は元の天端の値のまま、目地の影だけを足す。
 build('水際・護岸のブロック',[{pair:shoreBands.slab,k:[.793,.786,.743]}],2,`
  vec2 shoreDir=vec2(${D[0].toFixed(5)},${D[1].toFixed(5)});vec2 lay=vec2(dot(P.xz,shoreDir),dot(P.xz,vec2(-shoreDir.y,shoreDir.x)));
  // 陸側の約2.4mは平らな縁。海側は約1.4mごとの列に小さな隙間が並ぶ（空中写真で読めるのは隙間の影まで。ブロックの型は未確認）。
  float inland=lay.y-(${(D[0]*lerp(edges.slab,390)-D[1]*390).toFixed(3)});float laid=smoothstep(2.3,2.5,inland);
  float column=floor(lay.x/1.42),shift=fract(sin(column*127.1)*43758.5453);vec2 at=vec2(fract(lay.x/1.42)*1.42-.71,fract(lay.y/1.25+shift)*1.25-.62);
  float pick=fract(sin(dot(vec2(column,floor(lay.y/1.25+shift)),vec2(12.9898,78.233)))*43758.5453);
  float px=max(length(fwidth(lay))*.7,.002),seen=1.-smoothstep(.15,.8,px);
  float gap=(1.-smoothstep(.09,.13+px,length(at*vec2(1.,.42))))*step(.3,pick),seam=1.-smoothstep(.012,.03+px,abs(at.x));
  vec3 base=tint*col*(1.-laid*(seen*(.34*gap+.13*seam)+.05*(1.-seen))+.05*laid*seen*(pick-.5)+.08*(texture2D(grain,lay*.037).g-.47));`)
 build('水際・護岸の溝',[{pair:shoreBands.line,k:[.47,.47,.46]}],3,earth)
 build('水際・東の道路',[{ring:[...laneTop,...laneLow.slice().reverse()],k:tar},{ring:busYard,k:tar},{pair:lotEdge,k:tar}],3,earth)
 // 道路の白線。両側の短い線と、中央の破線。
 const marks=[],stroke=(x,z,u,v,w)=>{const l=Math.hypot(u-x,v-z),a=(u-x)/l*w/2,b=(v-z)/l*w/2;marks.push({ring:[[x-b,z+a],[u-b,v+a],[u+b,v-a],[x+b,z-a]],k:paint})}
 const walk=(q,on,off,f)=>{let rest=0;for(let i=1;i<q.length;i++){const [a,b]=[q[i-1],q[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=rest;for(;s<l;s+=on+off){const e=Math.min(l,s+on),p=t=>[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l];f(p(s),p(e))}rest=s-l}}
 const middle=laneTop.map((p,i)=>[(p[0]+laneLow[i][0])/2,(p[1]+laneLow[i][1])/2]),inset=(q,o,t)=>q.map((p,i)=>[p[0]+(o[i][0]-p[0])*t,p[1]+(o[i][1]-p[1])*t])
 walk(middle,5,5,(p,q)=>stroke(...p,...q,.15));for(const [q,o]of [[laneTop,laneLow],[laneLow,laneTop]])walk(inset(q,o,.07),200,0,(p,q)=>stroke(...p,...q,.15))
 build('水際・東の道路の線',marks,4,'vec3 base=tint*col;')
 const curve=(q,closed=false)=>new T.CatmullRomCurve3(q.map(p=>new T.Vector3(p[0],0,p[1])),closed,'centripetal').getSpacedPoints(Math.ceil(q.reduce((s,p,i)=>i?s+Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1]):s,0)/.8)).map(p=>[p.x,p.z])
 marks.length=0
 const solid=q=>{for(let i=1;i<q.length;i++)stroke(...q[i-1],...q[i],.15)}
 loopLines.forEach(q=>solid(curve(q)));loopIslands.forEach(q=>solid(curve(q,true)));loopBars.forEach(solid)
 loopDashes.forEach(q=>walk(q,5,5,(a,b)=>stroke(...a,...b,.15)))
 build('水際・駐車場南東の周回路の線',marks,4,'vec3 base=tint*col;')
 // ケーソンの升。上面、仕切り、梁の側面。
 const P=[],C=[],I=[],stone=[.47,.47,.46],box=(o,u,v,a,b,c,d,y,Y)=>{
  const p=(s,w,h)=>[o[0]+u[0]*s+v[0]*w,h,o[1]+u[1]*s+v[1]*w]
  for(const q of [[p(a,c,Y),p(a,d,Y),p(b,d,Y),p(b,c,Y)],[p(a,d,y),p(b,d,y),p(b,d,Y),p(a,d,Y)],[p(b,c,y),p(a,c,y),p(a,c,Y),p(b,c,Y)],[p(b,d,y),p(b,c,y),p(b,c,Y),p(b,d,Y)],[p(a,c,y),p(a,d,y),p(a,d,Y),p(a,c,Y)]]){const n=P.length/3;for(const e of q){P.push(...e);C.push(...stone)}I.push(n,n+1,n+2,n,n+2,n+3)}}
 for(const {a,b,pitch}of cells){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[-u[1],u[0]],n=Math.round(l/pitch)
  box(a,u,v,0,l,4.25,4.8,-2.44,.05)
  for(let i=0;i<=n;i++){const s=l*i/n,w=i%10?.26:.42;box(a,u,v,s-w,s+w,.1,4.25,-2.44,.03)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
 const pier=new T.Mesh(g,light.material(5,null,[1,1,1],true));pier.name='水際・岸のケーソンの升';group.add(pier)
 scene.add(group)
 return group
}
