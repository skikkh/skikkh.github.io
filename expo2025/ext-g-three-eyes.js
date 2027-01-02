// 調和の広場の「三つの目」（X123.8、Z202.3）の床の模様と、球の白目・瞳。区域G。
// 床の輪郭: 協会の360度実写45（作品の真ん中）を真上の図に起こして読み、44番（南東11m）と空中写真で外側の円を確かめた。球の陰になる所だけ、見えている円をそのまま続けた推定。
// 白目と瞳: 45番の球の面に円を当てて、向きと大きさを出した（誤差は約2度）。球の形と位置は元の測量のまま。
import * as T from './lib/three.module.min.js'
// 図の画素（100画素が約1m、中心が撮影位置）→ 作品の座標
const at=(x,y)=>[-.1+(x-700)*.0102,-.04+(y-700)*.0102]
const ring=(x,y,r,s=r)=>Array.from({length:64},(_,i)=>at(x+r*Math.cos(i*Math.PI/32),y+s*Math.sin(i*Math.PI/32)))
// 点を通るなめらかな閉じた線
const bend=pts=>new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(...at(x,y),0)),true,'centripetal').getSpacedPoints(pts.length*7).slice(0,-1).map(p=>[p.x,p.y])
// 灰、紺、赤。同じゴムの舗装なので、違うカメラの資料で測り直したコモンズDの前（ext-f-three-eyes.js）と同じ値にそろえる。
const [grey,navy,red]=[[110,111,113],[46,67,92],[149,79,87]].map(c=>c.map(v=>v/255))
const layers=()=>[
 [grey,[ring(420,640,240),ring(1040,545,118),ring(657,980,255)]],
 [navy,[ring(805,470,258),ring(430,618,161),ring(925,893,162),
  [[430,460],[510,466],[600,480],[560,385],[700,300],[900,450],[1000,612],[974,655],[980,700],[1012,752],[1062,805],[1000,900],[850,1025],[790,985],[770,900],[690,770],[515,760],[400,774]].map(p=>at(...p))]],
 [grey,[ring(760,617,143,127),ring(600,900,163)]],
 // 青い球の足元の紺。左上の小さい円と、右の紺へ細い首でつながる
 [navy,[bend([[534,872],[552,864],[568,876],[578,905],[600,926],[640,934],[690,932],[725,946],[782,964],[800,975],[790,987],[768,1008],[757,1035],[745,1070],[671,1106],[600,1070],[588,1015],[587,965],[574,928],[552,902],[536,892]])]],
 [red,[bend([[440,556],[475,537],[498,508],[506,462],[520,420],[553,384],[590,372],[624,386],[652,405],[690,412],[722,404],[750,380],[794,370],[850,385],[876,430],[886,500],[905,545],[950,570],[988,590],[1001,628],[985,668],[950,698],[938,735],[948,772],[978,803],[996,855],[978,908],[915,936],[853,908],[835,855],[850,808],[882,782],[912,762],[922,730],[918,695],[898,662],[886,620],[886,575],[866,535],[830,520],[790,522],[745,507],[720,494],[690,490],[655,500],[620,522],[580,531],[540,527],[508,535],[485,562],[482,610],[470,660],[452,700],[465,728],[505,742],[530,775],[538,808],[520,862],[457,889],[395,862],[376,808],[390,770],[410,738],[405,706],[355,680],[325,630],[335,575],[385,548]])]],
]
// 球の番号 → [中心, 半径, 白目の向き, 半角, 瞳の向き, 半角]
const eyes=[
 [[.859,-.315,-2.459],.957,[-.208,.846,.49],23.9,[-.33,.684,.651],9.75],
 [[-3.074,-.706,-.6],1.201,[.459,.885,.079],12.7,[.406,.896,.179],5.45],
 [[-.372,.634,3.323],.909,[-.149,.321,-.935],31.8,[-.404,.222,-.887],15]]
export function harmonyEyes(geom){
 const p=geom.attributes.position.array,c=geom.attributes.color.array,old=geom.index.array,P=Array.from(p),C=Array.from(c),J=[]
 // 青い球は瞳より暗い。公式の写真（2025年4月、この作品）と来場者の昼の写真（2025年9月、この作品）。値はコモンズDの前（ext-f-three-eyes.js）と同じ。
 for(let i=0;i<C.length;i+=3)if(C[i]===0&&C[i+1]===141){C[i+1]=108;C[i+2]=180}
 const eye=i=>c[3*i]===244&&c[3*i+1]===245||c[3*i]===0&&c[3*i+1]===127
 for(let i=0;i<old.length;i+=3){const t=[old[i],old[i+1],old[i+2]];if(t.every(k=>p[3*k+1]<.05)||t.every(eye))continue;J.push(...t)}
 const put=(x,y,z,k)=>{P.push(x,y,z);C.push(...k.map(v=>v>1?v:v*255));return P.length/3-1}
 // 球の面に貼り付く円い帽子
 const cap=(centre,R,dir,deg,tone)=>{
  const v=new T.Vector3(...dir).normalize(),u=new T.Vector3(0,1,0).cross(v).normalize(),w=new T.Vector3().crossVectors(v,u),A=deg*Math.PI/180,M=9,N=48
  const pt=(a,t)=>put(...['x','y','z'].map((k,i)=>centre[i]+R*(v[k]*Math.cos(a)+Math.sin(a)*(u[k]*Math.cos(t)+w[k]*Math.sin(t)))),tone)
  let last=null;const mid=pt(0,0)
  for(let j=1;j<=M;j++){const row=Array.from({length:N},(_,i)=>pt(A*j/M,i*2*Math.PI/N));for(let i=0;i<N;i++){const k=(i+1)%N;last?J.push(last[i],row[i],row[k],last[i],row[k],last[k]):J.push(mid,row[i],row[k])}last=row}}
 for(const [centre,R,a,A,b,B] of eyes){cap(centre,R*1.003,a,A,[244,245,247]);cap(centre,R*1.006,b,B,[0,127,216])}
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));geom.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),3,true));geom.setIndex(new T.BufferAttribute(new Uint16Array(J),1))
}
// 床の絵。会場のほかの床の絵と同じ材質（SIGN_FILM）。球と同じ材質だと、夜に絵だけが明るく浮く。つやの無いゴムなので、映り込みは light.js の側で弱める。同じ高さに下から順に塗り重ねる。段を付けないので、縁に影の点が出ない。
export function harmonyFloor(light,x,z,ground){
 const P=[],N=[],C=[],J=[],h=ground(x,z)
 for(const [tone,loops] of layers())for(const loop of loops){
  const o=P.length/3;for(const [u,v] of loop){P.push(u,ground(x+u,z+v)-h+.012,v);N.push(0,1,0);C.push(...tone)}
  for(const [a,b,d] of T.ShapeUtils.triangulateShape(loop.map(q=>new T.Vector2(...q)),[])){const [u,v,w]=[loop[a],loop[b],loop[d]],up=(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0])<0;J.push(o+a,o+(up?b:d),o+(up?d:b))}
 }
 const g=new T.BufferGeometry();for(const [k,a] of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
 g.setIndex(J);g.computeBoundingSphere()
 const m=light.material(1,null,[1,1,1],true);m.defines={...m.defines,SIGN_FILM:1};m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-24;m.depthWrite=false
 const mesh=new T.Mesh(g,m);mesh.name='調和の広場・三つの目の床';mesh.renderOrder=1;return mesh
}
