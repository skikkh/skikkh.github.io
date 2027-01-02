// 会場の南の空き地のうちX390以西。ぼやけた一枚の写真の地面に、土と草、水際の茶色い斜面、溝の茂みを敷く。
// 形は大阪市の2025年の空中写真（1m=4画素、誤差1〜2m）。色と描き方は、区域Jの ext-j-shore.js（X390以東）と同じ値で、境で切れないようにする。
// 草の束は木と草の担当の範囲で、ここでは床だけ。
import * as T from './lib/three.module.min.js'
const lot=[[342.8,327.0],[349.3,334.6],[350.7,345.5],[341.9,360.1],[324.3,385.0],[305.3,415.8],[287.7,443.7],[270.1,471.6],[252.5,499.4],[232.0,531.7],[214.4,559.5],[196.8,587.4],[182.1,610.3],[172.4,626.1],[152.8,626.1],[141.1,644.9],[188.0,650.7],[237.8,655.4],[264.2,657.2],[287.7,657.8],[281.8,641.6],[305.3,643.1],[331.7,643.7],[341.9,625.5],[355.1,607.9],[364.8,596.8],[371.3,585.9],[381,572],[390,559],[390,347.7],[377,339.5],[365,332],[352,327.5]]
const bank=[[336.1,326.4],[317.0,352.8],[293.5,386.5],[264.2,433.4],[237.8,478.9],[211.4,520.5],[182.1,565.4],[158.7,600.6],[144.0,624.0],[130.2,643.7],[141.1,645.5],[152.8,626.4],[172.4,626.1],[182.1,610.3],[196.8,587.4],[214.4,559.5],[232.0,531.7],[252.5,499.4],[270.1,471.6],[287.7,443.7],[305.3,415.8],[324.3,385.0],[341.9,360.1],[350.7,345.5],[344.9,329.3]]
// 多角形を外へ d だけ広げる。
const widen=(q,d)=>{const s=Math.sign(q.reduce((a,p,i)=>{const r=q[(i+1)%q.length];return a+p[0]*r[1]-r[0]*p[1]},0));return q.map((p,i)=>{const a=q[(i+q.length-1)%q.length],b=q[(i+1)%q.length],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return [p[0]+s*z/l*d,p[1]-s*x/l*d]})}
// 岸の水たまり9つ。空中写真（1m=4画素）で、帯に沿って起こした。
const pools=[[[321.3,385.3],[317.8,387.8],[314.3,393.9],[318.6,391.8],[321.3,387.7]],[[309.0,406.5],[304.5,407.8],[301.5,410.6],[299.3,414.0],[298.2,418.0],[296.1,420.2],[294.3,423.9],[292.2,427.3],[288.9,432.3],[286.4,436.6],[283.3,439.4],[279.2,442.7],[277.0,444.9],[276.3,449.1],[277.2,453.3],[277.9,454.9],[287.9,439.9],[298.8,423.1],[306.9,410.5]],[[271.7,464.0],[267.4,464.8],[264.3,469.9],[260.7,472.4],[258.1,476.7],[255.9,482.4],[257.0,484.3],[256.1,488.4],[256.6,488.7],[265.4,475.3],[271.7,465.1]],[[253.1,487.7],[251.5,489.1],[250.2,491.8],[250.8,495.7],[251.7,496.3],[256.1,489.6]],[[249.5,498.4],[245.1,500.4],[241.7,505.4],[240.1,509.1],[239.5,513.4],[239.8,513.6],[248.8,500.4]],[[237.7,515.8],[233.7,519.3],[230.1,524.1],[231.2,525.9],[236.9,517.7]],[[224.2,534.6],[221.8,537.7],[218.5,540.4],[216.1,543.6],[213.8,549.2],[212.7,552.1],[209.9,555.1],[209.1,558.1],[210.5,559.0],[217.1,548.9],[223.5,537.6]],[[209.0,559.2],[206.9,560.3],[203.1,563.8],[199.8,567.6],[197.7,572.2],[194.8,578.6],[192.7,583.2],[191.4,588.3],[195.5,582.6],[206.3,565.8],[209.8,559.7]],[[188.0,592.1],[184.9,594.9],[184.9,597.2],[187.5,594.2]]]
const poolRim=[[229.0,572.7],[233.4,566.3],[243.7,562.5],[251.0,565.4],[254.5,572.7],[251.0,581.5],[243.7,587.4],[234.9,586.8],[229.0,581.5]]
const ditch=[[267.2,571.3],[269.5,574.2],[261.3,588.9],[256.9,603.5],[249.6,614.4],[246.0,619.6],[243.7,627.9],[241.9,627.0],[243.7,618.2],[249.6,605.0],[255.4,593.3],[260.7,581.5]]
const ditch2=[[292.1,549.3],[295.0,549.9],[292.1,558.1],[295.9,563.9],[290.6,574.2],[284.8,581.5],[285.3,586.8],[291.2,593.3],[297.1,596.2],[292.1,606.5],[284.8,616.7],[279.5,625.5],[278.3,631.4],[283.3,638.7],[290.6,641.6],[289.1,643.7],[280.4,640.2],[276.0,632.0],[277.4,624.0],[282.4,615.2],[289.1,605.6],[292.1,596.8],[284.8,590.9],[282.4,583.0],[287.7,574.2],[292.1,565.4],[289.1,558.1]]
// 岸に沿う帯の境の Z。X=390 は区域Jの値、X=130 は空中写真で読んだ値。
const edges={road:[641.5,659.2],verge:[643.7,666],berm:[646.5,669.8],slab:[649,673.4],line:[665.7,689.3],dirt:[666.5,690.1],rock:[678.5,701.2],coast:[684,706.3]}
const jit=(x,z,a)=>a*(.5*Math.sin(x*.31+z*1.7)+.3*Math.sin(x*.83+z*2.9+1.3)+.2*Math.sin(x*1.9+z*.7+.4))
const at=(k,x)=>edges[k][0]+(edges[k][1]-edges[k][0])*(x-130)/260
const band=(a,b,ja=0,jb=0)=>{const p=[],q=[];for(let x=130;x<=390;x++){const e=x>388?0:1;p.push([x,at(a,x)+e*jit(x,1,ja)]);q.push([x,at(b,x)+e*jit(x,2,jb)])}return [...p,...q.reverse()]}
// 粗い縁。約1.2mごとに割って揺らす。
const rough=(q,a=1.4)=>q.flatMap((p,i)=>{const r=q[(i+1)%q.length],n=Math.max(1,Math.round(Math.hypot(r[0]-p[0],r[1]-p[1])/1.2));return Array.from({length:n},(_,j)=>{const x=p[0]+(r[0]-p[0])*j/n,z=p[1]+(r[1]-p[1])*j/n;return j?[x+jit(x,z,a),z+jit(z,x,a)]:p})})
export const lotPlan={lot,bank,pools:pools.map(q=>rough(q,.3)),poolWet:pools.map(q=>rough(widen(q,.8),.5)),poolRim:rough(poolRim,.8),ditch:rough(ditch,.8),ditch2:rough(ditch2,.8),road:band('road','verge',.3,.4),verge:band('verge','berm',.4,.4),berm:band('berm','slab',.4,0),slab:band('slab','line'),line:band('line','dirt',.1,.25),dirt:band('dirt','rock',.25,.8),rock:band('rock','coast',.8,0)}
export function southLot(scene,light){
 const group=new T.Group();group.name='会場の南の空き地（西）'
 const build=(name,list,order,look)=>{
  const pos=[],col=[],ix=[]
  for(const [ring,k]of list){
   const n=pos.length/3
   for(const [a,b,c]of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=[ring[a],ring[b],ring[c]],up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0
    ix.push(n+a,n+(up?b:c),n+(up?c:b))
   }
   for(const [x,z]of ring){pos.push(x,.0034+order*.0012,z);col.push(...k)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',look)
  m.polygonOffset=true;m.polygonOffsetFactor=-2-order;m.polygonOffsetUnits=-12*(1+order)
  const o=new T.Mesh(g,m);o.name=name;group.add(o)
 }
 const soil=[.496,.51,.517],weed=[.211,.225,.137],wild=[.365,.35,.26],road=[.422,.435,.435]
 // 水際の斜面は、2つ目の資料が無いので、元の写真の地面の平均の色のまま。
 const shoreSlope=[0.490,0.484,0.458]
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 const earth=`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.067).r;
  vec3 base=tint*col*(1.+.34*(broad-.47)+.22*(middle-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));`
 const scrub=cover=>`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.061).r,tuft=texture2D(grain,turned*.37+.13*broad).g,fine=texture2D(grain,turned*1.9).g,away=smoothstep(.03,.22,length(fwidth(P.xz)));tuft=mix(tuft,.47,away);fine=mix(fine,.47,smoothstep(.01,.06,length(fwidth(P.xz))));
  float leafy=smoothstep(-.10,.10,broad*.6+middle*.55+tuft*.22-.645+${cover});
  vec3 earth=tint*vec3(.43,.435,.425)*(1.+.34*(broad-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));
  vec3 base=mix(earth,tint*mix(col,vec3(.268,.219,.16),smoothstep(.5,.72,middle*.7+tuft*.35)*.5)*(.62+.45*fine+.25*tuft),leafy);`
 build('南の空き地・土と草',[[lot,wild]],0,scrub('-.04'))
 build('南の空き地・水際の斜面',[[bank,shoreSlope]],1,earth)
 build('南の空き地・水たまりの縁',[[lotPlan.poolRim,[.43,.435,.425]]],1,earth)
 build('南の空き地・溝の茂み',[[lotPlan.ditch,weed],[lotPlan.ditch2,weed]],2,scrub('.03')+'\n  if(leafy<.45)discard;')
 // 岸に沿う暗い所は茂みではなく、浅い水のたまった濡れた土（空中写真、協会の360度実写807）。色相は斜面のまま、濡れた分だけ暗くする（空中写真の明るさの比0.78）。
 build('南の空き地・岸の濡れた縁',lotPlan.poolWet.map(q=>[q,shoreSlope.map(c=>c*.87)]),2,earth)
 build('南の空き地・岸の水たまり',lotPlan.pools.map(q=>[q,shoreSlope.map(c=>c*.72)]),3,earth)
 build('南の空き地・土の道と岸',[[lotPlan.road,road],[lotPlan.berm,soil],[lotPlan.dirt,soil]],1,earth)
 build('南の空き地・草の帯',[[lotPlan.verge,weed]],2,scrub('.12'))
 build('南の空き地・岸の粗い石',[[lotPlan.rock,road]],2,`${turned}
  // 大きさのそろわない石。升ごとに中心をずらし、いちばん近い石との差で隙間を出す。
  vec2 rockAt=turned*1.15,rockId=floor(rockAt),rockIn=fract(rockAt);float first=9.,second=9.,lump=0.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),h=fract(sin(vec2(dot(rockId+o,vec2(127.1,311.7)),dot(rockId+o,vec2(269.5,183.3))))*43758.5453);
   float d=length(o+h-rockIn);if(d<first){second=first;first=d;lump=h.x;}else second=min(second,d);}
  float rockSeen=1.-smoothstep(.15,.7,length(fwidth(rockAt)));
  vec3 base=tint*col*(1.+rockSeen*(.22*(lump-.5)-.24*(1.-smoothstep(.03,.2,second-first)))-.06*(1.-rockSeen)+.3*(texture2D(grain,turned*.09).g-.47));`)
 // 護岸のブロック。岸に沿って約1m、奥行き約2m。色は元の天端の値のまま、目地の影だけを足す。
 build('南の空き地・護岸のブロック',[[lotPlan.slab,[.793,.786,.743]]],2,`
  vec2 shoreDir=vec2(.99660,.08243);vec2 lay=vec2(dot(P.xz,shoreDir),dot(P.xz,vec2(-shoreDir.y,shoreDir.x)));
  // 陸側の約2.4mは平らな縁。海側は約1.4mごとの列に小さな隙間が並ぶ（空中写真で読めるのは隙間の影まで。ブロックの型は未確認）。
  float inland=lay.y-638.964+(390.-P.x)*.0108;float laid=smoothstep(2.3,2.5,inland);
  float column=floor(lay.x/1.42),shift=fract(sin(column*127.1)*43758.5453);vec2 at=vec2(fract(lay.x/1.42)*1.42-.71,fract(lay.y/1.25+shift)*1.25-.62);
  float pick=fract(sin(dot(vec2(column,floor(lay.y/1.25+shift)),vec2(12.9898,78.233)))*43758.5453);
  float px=max(length(fwidth(lay))*.7,.002),seen=1.-smoothstep(.15,.8,px);
  float gap=(1.-smoothstep(.09,.13+px,length(at*vec2(1.,.42))))*step(.3,pick),seam=1.-smoothstep(.012,.03+px,abs(at.x));
  vec3 base=tint*col*(1.-laid*(seen*(.34*gap+.13*seam)+.05*(1.-seen))+.05*laid*seen*(pick-.5)+.08*(texture2D(grain,lay*.037).g-.47));`)
 build('南の空き地・護岸の溝',[[lotPlan.line,[.47,.47,.46]]],3,earth)
 // 岸のケーソンの升。空中写真で、太い仕切りはX128.3から約23.05mごと、その間が5升。色と高さは区域Jの続きと同じ。
 {
  const P=[],C=[],I=[],l=Math.hypot(260.9,22.41),u=[260.9/l,22.41/l],v=[-u[1],u[0]],o=[130,684.1]
  const box=(a,b,c,d,y,Y)=>{const p=(s,w,h)=>[o[0]+u[0]*s+v[0]*w,h,o[1]+u[1]*s+v[1]*w]
   for(const q of [[p(a,c,Y),p(a,d,Y),p(b,d,Y),p(b,c,Y)],[p(a,d,y),p(b,d,y),p(b,d,Y),p(a,d,Y)],[p(b,c,y),p(a,c,y),p(a,c,Y),p(b,c,Y)],[p(b,d,y),p(b,c,y),p(b,c,Y),p(b,d,Y)],[p(a,c,y),p(a,d,y),p(a,d,Y),p(a,c,Y)]]){const n=P.length/3;for(const e of q){P.push(...e);C.push(.47,.47,.46)}I.push(n,n+1,n+2,n,n+2,n+3)}}
  box(0,l,4.25,4.8,-2.44,.05)
  for(let i=1;i<57;i++){const s=(128.3+4.61*i-130)/u[0],w=i%5?.26:.42;if(s<l-1)box(s-w,s+w,.1,4.25,-2.44,.03)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals()
  const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name='南の空き地・岸のケーソンの升';group.add(m)
 }
 scene.add(group);return group
}
