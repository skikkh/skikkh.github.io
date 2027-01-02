// 倉庫の北の車両検査場と、貨物場のコンクリートの床の駐車枠。
// 位置と大きさは大阪市の2025年の空中写真 51357371（1画素約0.4m）だけが根拠。国土地理院の最新写真は造成前で、ここは写っていない。誤差は0.5m前後。
// 上屋の高さ、屋根の形、側面は写真から読めないので概数。車、赤いコーン、読めない字は置かない。
// 色は新しく作らない。舗装、草、白線はJ09、橙の線と灰色のコンクリートはJ06、白い膜は会場の白いテントの値を使う。
import * as T from './lib/three.module.min.js'
import {parts} from './ext-j-yard.js'

const south=[[643.5,395.5],[652,402.2],[665.7,413.2],[684,428.4],[697,439.2],[708,448]]
// 側道との間のコンクリートの防護柵（切れ目ごと）と、東の白い柵。
export const barriers=[[[652.8,385],[659.7,390.7]],[[660.5,391.3],[678.5,406.7]],[[679.5,407.2],[698.4,422.8]],[[699,423],[707.3,429.6]],[[711,432.5],[717.5,438]]]
export const whiteRails=[[[700.6,425.4],[702.4,427.3]],[[703.3,428.3],[714.8,437.8]]]
// 上屋。角は北、東、南、西の順。
export const tent=[[659.3,393.2],[673,404],[665.8,413],[652,402.3]],eave=4.5,ridge=5.9
export const areas={
 yard:[[643,391.3],[648.4,384.8],[652.8,385.2],[660.5,391.6],[678.5,407],[698.4,423.1],[707.3,429.9],[714.8,438.5],[708,448],...south.slice(0,5).reverse()],
 shrub:[[651.6,384.9],[659.8,391.7],[678.2,407.4],[697.8,423.6],[699.3,425.6],[681.5,411.1],[673.2,403.7],[659.3,392.4],[650.2,385.3]],
 // 白い縁の線の外側に残る、幅2mほどの舗装
 patch:[[771,340],[773.7,340],[774.1,350],[775.8,356],[779.4,361.7],[777.9,364.2],[774.7,360],[772.5,356],[771.7,350]],
 // コンクリートの床の東の車道
 lane:[[806,366.5],[822,346],[826,340],[830,340],[830,374],[822,381]],
}
export const drain=[[812.2,357.4],[774.9,403.2]]
// 駐車枠。北西の辺と南東の辺の両端、間の仕切り5本。
export const stall={back:[[781.7,366.2],[798.3,345]],front:[[794.7,377.9],[812.4,356.2]],split:[[795,348.7,809.2,360],[792.2,352.2,806.4,363.4],[789.6,355.6,803.5,367],[786.9,359.1,800.6,370.4],[784.2,362.6,797.5,373.8]]}
export const lines=[
 [[643,391.3],[648.4,384.8],.45],
 [[636.5,388.2],[638.5,388.7],[640.5,390],[643,391.3],[644.8,392.8],.15],
 [[648.9,385],[657.7,392],.15],[[673.2,404.3],[681.5,411.8],[699.3,426.5],.15],
 [[666.9,412.7],[670,416],[684.5,427.8],[697.5,438.3],[701,441],[704,442.6],[707,443.1],[709.5,442.3],[711.5,440.5],[714,437.8],.18],
 // 側道の会場側の白線
 [[653.6,383.9],[658.5,388],[671.5,398.4],[684,408.6],[700,421.6],[713.5,433],.15],
 ...[[673.3,409.2,676.5,412.2],[670.9,411.9,674.1,414.6],[680.5,415,683.6,417.7],[677.8,417.4,681.2,420.5],[687.2,420.4,690.5,423.4],[684.9,423.5,688.4,426],[694.2,426.2,697.6,429.2],[691.9,429,695.2,431.7]].map(q=>[q.slice(0,2),q.slice(2),.17]),
 [...stall.back,.15],[...stall.front,.15],[stall.back[0],stall.front[0],.15],[stall.back[1],stall.front[1],.15],...stall.split.map(q=>[q.slice(0,2),q.slice(2),.14]),
 // 貨物場の縁の線の続き
 [[772,352],[772.5,356],[774.7,360],[777.9,364],[794.4,378.5],.2],
 [[830,348.6],[806.6,377],.15],
]
export const amber=[[[672.6,405.1],[667.4,411.8]],[[671.9,407.2],[675.4,410]],[[669.6,409.3],[673.3,412.6]]]
// 歩く人が通り抜けないための線（site-fence-plan.js へ渡す）。
export const gateBlocks=[...barriers.map(points=>({points,h:.85})),...whiteRails.map(points=>({points,h:.9})),{points:[tent[0],tent[1]],h:eave}]

export function inspectionGate(scene,light){
 const group=new T.Group();group.name='倉庫の北の検査場と駐車枠'
 const build=(name,list,order,look)=>{
  const pos=[],col=[],ix=[]
  for(const {ring,k}of list){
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
  const o=new T.Mesh(g,m);o.name='検査場・'+name;group.add(o)
 }
 const weed=[.211,.225,.137],tar=[.353,.37,.384],paint=[.78,.79,.77],orange=[.753,.478,.173]
 // 次の2つの式は ext-j-freight.js と1字も違えない。同じ文字なら塗りの式を準備し直さずに済む。
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 const ground=(broad,middle)=>`${turned}
  vec3 base=tint*col*(1.+${broad}*(texture2D(grain,turned*.0127).g-.47)+${middle}*(texture2D(grain,turned.yx*.067).r-.47)+near*.24*(texture2D(grain,turned*.71).g-.47));`
 const scrub=`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.061).r,tuft=texture2D(grain,turned*.37+.13*broad).g,fine=texture2D(grain,turned*1.9).g,away=smoothstep(.03,.22,length(fwidth(P.xz)));tuft=mix(tuft,.47,away);fine=mix(fine,.47,smoothstep(.01,.06,length(fwidth(P.xz))));
  float leafy=smoothstep(-.10,.10,broad*.6+middle*.55+tuft*.22-.645+.2);
  vec3 earth=tint*vec3(.43,.435,.425)*(1.+.34*(broad-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));
  vec3 base=mix(earth,tint*mix(col,vec3(.268,.219,.16),smoothstep(.5,.72,middle*.7+tuft*.35)*.5)*(.62+.45*fine+.25*tuft),leafy);`
 build('舗装',['yard','patch','lane'].map(k=>({ring:areas[k],k:tar})),2,ground('.12','.10'))
 build('柵の際の草',[{ring:areas.shrub,k:weed}],3,scrub)
 const marks=[],stroke=([x,z],[u,v],w,k)=>{const l=Math.hypot(u-x,v-z),a=(u-x)/l*w/2,b=(v-z)/l*w/2;marks.push({ring:[[x-b,z+a],[u-b,v+a],[u+b,v-a],[x+b,z-a]],k})}
 for(const q of lines)for(let i=1;i<q.length-1;i++)stroke(q[i-1],q[i],q.at(-1),paint)
 for(const q of amber)stroke(...q,.2,orange)
 stroke(...drain,.45,[.17,.178,.185])
 build('白線と溝',marks,4,'vec3 base=tint*col;')

 const s=parts(),{frame,box,tube,quad}=s,pad=[.56,.56,.555],white=[.8,.8,.8],zinc=[.6,.605,.612],film=[.74,.745,.745]
 const run=([[x,z],[u,v]],each)=>{const l=Math.hypot(u-x,v-z);each(frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),l)}
 for(const q of barriers)run(q,(f,l)=>{
  // 裾の広い防護柵。約5mごとの継ぎ目。
  const n=Math.max(1,Math.round(l/5))
  for(let i=0;i<n;i++){const a=-l/2+i*l/n+.012,b=a+l/n-.024;box(f,a,b,0,.18,-.27,.27,pad)
   quad([f(a,.18,.27),f(b,.18,.27),f(b,.85,.1),f(a,.85,.1)],pad);quad([f(b,.18,-.27),f(a,.18,-.27),f(a,.85,-.1),f(b,.85,-.1)],pad);quad([f(a,.85,.1),f(b,.85,.1),f(b,.85,-.1),f(a,.85,-.1)],pad)
   for(const [e,t]of [[a,1],[b,0]]){const w=[f(e,.18,-.27),f(e,.18,.27),f(e,.85,.1),f(e,.85,-.1)];quad(t?w:w.reverse(),pad)}}
 })
 for(const q of whiteRails)run(q,(f,l)=>{const n=Math.max(1,Math.round(l/2));for(let i=0;i<n;i++){const a=-l/2+i*l/n+.03,b=a+l/n-.06;box(f,a,b,0,.12,-.3,.3,white);box(f,a,b,.12,.9,-.2,.2,white)}})
 // 敷地の南と東の縁石
 for(let i=1;i<south.length;i++)run([south[i-1],south[i]],(f,l)=>box(f,-l/2,l/2,0,.15,-.09,.09,pad))
 run([[708,448],[714.8,439]],(f,l)=>box(f,-l/2,l/2,0,.15,-.35,.35,pad))
 // 上屋。車線に沿った棟の、白い膜の屋根。5列の柱、垂木、桁、軒の垂れ。
 {const [n,e,,w]=tent,L=Math.hypot(e[0]-n[0],e[1]-n[1])/2,D=Math.hypot(w[0]-n[0],w[1]-n[1])/2,cx=tent.reduce((a,p)=>a+p[0],0)/4,cz=tent.reduce((a,p)=>a+p[1],0)/4
  const f=frame(cx,cz,Math.atan2(e[1]-n[1],e[0]-n[0])),t=.06
  for(const v of [-1,1]){
   const o=v*D,up=[f(-L,eave,o),f(L,eave,o),f(L,ridge,0),f(-L,ridge,0)],down=up.map(([x,y,z])=>[x,y-t,z])
   quad(v>0?up:up.reverse(),white);quad(v>0?down.reverse():down,white)
   box(f,-L,L,eave-.4,eave,o-(v>0?.03:0),o+(v>0?0:.03),white)
   for(let i=0;i<5;i++){const u=-L+.12+i*(2*L-.24)/4;tube(f(u,0,o-v*.12),f(u,eave-.08,o-v*.12),.07,zinc,8);tube(f(u,eave-.1,o-v*.12),f(u,ridge-.12,0),.05,zinc,6);box(f,u-.17,u+.17,0,.04,o-v*.12-.17,o-v*.12+.17,zinc)}
   tube(f(-L,eave-.1,o-v*.12),f(L,eave-.1,o-v*.12),.05,zinc,6)
  }
  tube(f(-L,ridge-.12,0),f(L,ridge-.12,0),.05,zinc,6)
  for(const u of [-L,L]){const g=[f(u,eave,-D),f(u,eave,D),f(u,ridge,0),f(u,ridge,0)];quad(u<0?g:g.reverse(),white)}
  // 側道の側の膜の壁（空中写真で、屋根の外に淡い帯が見える側）
  box(f,-L+.1,L-.1,.06,eave-.4,-D+.17,-D+.2,film)
 }
 group.add(s.mesh(light,'検査場の上屋と柵',scene))
 scene.add(group)
 return group
}
