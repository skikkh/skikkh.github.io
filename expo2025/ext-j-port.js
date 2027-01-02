// 夢洲の貨物場のうち、X830より東の床。ぼやけた写真の地面を、舗装、コンクリートの帯、車線に描き分ける。
// 位置は大阪市の2025年の空中写真 51357371（1画素約0.4m）だけ。来場者は入れず、大屋根リングの上などから遠くに見える。
// 箱の列とクレーンは port.js の物をそのまま使う。車、路面の字と矢印、箱を固定する金具は置かない。
// 色は新しく作らない。舗装、コンクリート、砂利、草、白線はJ09、橙の線はJ10と同じ値。
import * as T from './lib/three.module.min.js'

// 箱の列に沿った向き。p=北東、q=海側。列は軸に対して 0.0195 だけ傾く。
const at=(p,q)=>[828+.616*p+.788*(q+.0195*p),384-.788*p+.616*(q+.0195*p)]
export const lanes=at
const band=(q,w,a,b)=>[at(a,q-w/2),at(b,q-w/2),at(b,q+w/2),at(a,q+w/2)]
export const areas={
 // 車道、箱の列の下、東の広い舗装、南東の道
 tar:[[806,366.5],at(275,-27.8),at(275,122),at(48,121),[972,439.4],[1038,494.5],[1068,521.5],[1010,592],[932,528],[925,528.5],[929,545],[930,560],[904,560],[905,542.5],[900,530.6],[887.5,515.6],[850.6,487.5],[842,474],[835.5,474],[830,471],[826,461],[793,421]],
 // 建屋の南東のコンクリートの床。南の端は駐車枠の白線の下に隠す。
 apron:[[798.3,345],[781.7,366.2],[778.5,364.3],[779.4,361.7],[775.8,356],[774.1,350],[773.7,340],[772.6,327],[771,322],[782,309.5],[808,281],[817,286],[830.5,270.5],[849,283.5],[857,274.5],[872,284.5],[863,295],[812.4,356.2]],
 // 縁の線の外に続く、幅2.5mほどの舗装
 rimway:[[771,340],[770.4,331.5],[768.6,324],[766,319.2],[762,315],[750,305.6],[752,303.5],[763.5,312.5],[768.5,317],[771,322],[772.6,327],[773.7,340]],
 bands:[at(-29,-1.4),at(-18,-.3),at(-18.3,53),at(-29.2,53)],
 gap:[at(-24.7,-.9),at(-22.4,-.7),at(-22.5,52.2),at(-24.9,52.2)],
 cross:[at(275,-1.5),at(279.4,-1.5),at(279.4,122),at(275,122)],
 dirt:[[830,484.5],[838,483],[846,483.3],[852,489],[887.5,516],[899,530],[904,543],[903,560],[884,560],[867.5,547.5],[856,539],[844,529],[830,519]],
 scrub:[[835,488],[848,483.6],[856,492.5],[889,518.5],[902,536],[902.5,546],[897,551.5],[892,545],[889,533],[872,513],[855,504],[846,497]],
 track:[[830,476],[835.5,474],[842,474],[852,487],[846,483.3],[838,483],[830,484.5]],
 bush:[[830,471],[835.5,474],[830,476]],
}
export const strips=[[-1.4,1.1,-2,275],[22.6,1,-2,275],[29.1,.9,-2,275],[52.1,.8,-29,275]]
// 白い破線。長さ5m、10mおき。q は列の起点での位置。
export const rows=[-17.2,-10.2,-6.5,-2.9,.3,24.3,27.4,30.9]
export const dashes=[...rows.flatMap(q=>Array.from({length:27},(_,i)=>[at(2+i*10,q),at(7+i*10,q),.15])),
 ...Array.from({length:23},(_,i)=>[at(45.5+i*10,91.4),at(50.5+i*10,91.4),.2]),
 ...Array.from({length:47},(_,i)=>[at(43+i*3.35,111.4),at(44.3+i*3.35,111.4),.15]),
 ...Array.from({length:24},(_,i)=>[at(43.65+i*6.7,110.7),at(43.65+i*6.7,112.1),.15]),
 ...Array.from({length:9},(_,i)=>[[876+i*10,448.8-i*.95],[881+i*10,448.3-i*.95],.17])]
export const solid=[[at(-7,-20.6),at(274.5,-20.6),.15],[[874,442],[964,433.5],.2],[[875,452.6],[975.6,442.9],.2],
 [[814,444],[862.5,481],.15],[[862.5,481],[884,498.8],.15],[[884,498.8],[912.5,520],.15],[[912.5,520],[917.5,530],.15],[[816,443.6],[863.7,480.2],.15],[[863.7,480.2],[885.2,498],.15],[[885.2,498],[913.4,519],.15]]
export const amber=[[at(-7,-13.6),at(274.5,-13.6),.15],[[810,412.5],[848,443],.2],[[875,445.6],[968,436.6],.17]]
// 舗装を区切る暗い溝
export const drains=[[at(-55,56.4),at(275,56.4),.4],[[973,441],[910.6,516],.4],[[1000,501],[959.3,548.7],.4]]

export function freightTerminal(scene,light){
 const group=new T.Group();group.name='東埠頭の床'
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
  const o=new T.Mesh(g,m);o.name='東埠頭の床・'+name;group.add(o)
 }
 const soil=[.496,.51,.517],weed=[.211,.225,.137],gravel=[.422,.435,.435],tar=[.353,.37,.384],paint=[.78,.79,.77],orange=[.753,.478,.173],drain=[.17,.178,.185]
 // 次の2つの式は ext-j-freight.js と1字も違えない。同じ文字なら塗りの式を準備し直さずに済む。
 const turned='vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;float near=1.-smoothstep(3.,20.,length(cameraPosition-P));'
 const ground=(broad,middle)=>`${turned}
  vec3 base=tint*col*(1.+${broad}*(texture2D(grain,turned*.0127).g-.47)+${middle}*(texture2D(grain,turned.yx*.067).r-.47)+near*.24*(texture2D(grain,turned*.71).g-.47));`
 const scrub=`${turned}
  float broad=texture2D(grain,turned*.0127).g,middle=texture2D(grain,turned.yx*.061).r,tuft=texture2D(grain,turned*.37+.13*broad).g,fine=texture2D(grain,turned*1.9).g,away=smoothstep(.03,.22,length(fwidth(P.xz)));tuft=mix(tuft,.47,away);fine=mix(fine,.47,smoothstep(.01,.06,length(fwidth(P.xz))));
  float leafy=smoothstep(-.10,.10,broad*.6+middle*.55+tuft*.22-.645+.2);
  vec3 earth=tint*vec3(.43,.435,.425)*(1.+.34*(broad-.47)+near*.3*(texture2D(grain,turned*.71).g-.47));
  vec3 base=mix(earth,tint*mix(col,vec3(.268,.219,.16),smoothstep(.5,.72,middle*.7+tuft*.35)*.5)*(.62+.45*fine+.25*tuft),leafy);`
 const A=areas
 build('舗装',[{ring:A.tar,k:tar}],0,ground('.12','.10'))
 build('コンクリートと土',[A.apron,A.bands,A.cross,A.dirt,...strips.map(q=>band(...q))].map(ring=>({ring,k:soil})),2,ground('.16','.12'))
 build('草',[{ring:A.scrub,k:weed},{ring:A.bush,k:weed}],3,scrub)
 const marks=[{ring:A.gap,k:tar},{ring:A.rimway,k:tar},{ring:A.track,k:gravel}],put=(L,k)=>{for(const [[x,z],[u,v],w]of L){const l=Math.hypot(u-x,v-z),a=(u-x)/l*w/2,b=(v-z)/l*w/2;marks.push({ring:[[x-b,z+a],[u-b,v+a],[u+b,v-a],[x+b,z-a]],k})}}
 put(dashes,paint);put(solid,paint);put(amber,orange);put(drains,drain)
 build('白線と溝',marks,4,'vec3 base=tint*col;')
 scene.add(group)
 return group
}
