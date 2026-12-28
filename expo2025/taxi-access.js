// 夢洲第1交通ターミナルの車両進入口と降車側。資料、時期、座標精度は分担の統合.mdに記載。
// u は降車枠に沿って南西へ、v は上屋へ。進入路の a は南西へ、q は環道へ。単位 m。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {incandescent} from './fixtures.js'
import {edges} from './outer-line.js'
const root=Math.sqrt(5),r13=Math.sqrt(13)
const local=(x,z)=>[(z+289.77-2*(x+313.46))/root,(-x-313.46-2*(z+289.77))/root]
const A=(a,q)=>local(-310.4-(2*a+3*q)/r13,-294.4+(3*a-2*q)/r13)
const V=([u,v],y=0)=>new T.Vector3(-313.46-(2*u+v)/root,y,-289.77+(u-2*v)/root)
const edge=i=>local(...edges[i])
const mid=(p,b,t)=>[p[0]+(b[0]-p[0])*t,p[1]+(b[1]-p[1])*t]
const dist=(p,b)=>Math.hypot(p[0]-b[0],p[1]-b[1])
const normal=(p,b)=>[(p[1]-b[1])/dist(p,b),(b[0]-p[0])/dist(p,b)]
const shift=([x,z],[a,b],q)=>[x+a*q,z+b*q]
const warm=0xcccac7,blue=0x446e8e,green=0x477e71,yellow=0xa38054,red=0x8d514b
// 導流帯のポール。実写で確認できない横断方向の連結棒は保留。
const pins=[
 [-36.332,5.435],[-34.405,5.410],[-32.464,5.453],[-30.605,5.442],[-28.664,5.458],
 [-26.695,5.474],[-24.781,5.434],[-22.895,5.423],[-20.954,5.439],[-19.012,5.441],
 [-17.071,5.414],[-15.158,5.430],[-13.188,5.446],[-11.303,5.435],[-9.361,5.451]
]
// 角の前後は直線の切り上げ距離を指定。車道縁の折点は動かさない。
function corners(path,d){
 const out=[path[0]]
 for(let i=1;i<path.length-1;i++){
   const p=path[i],a=path[i-1],b=path[i+1]
   const s=mid(p,a,Math.min(.48,d/dist(a,p))),t=mid(p,b,Math.min(.48,d/dist(b,p)))
   for(let k=0;k<=10;k++)out.push(mid(mid(s,p,k/10),mid(p,t,k/10),k/10))
 }
 out.push(path.at(-1))
 return out
}
function parallel(pts,q){
 return pts.map((p,i)=>{
   const a=i?normal(pts[i-1],p):normal(p,pts[1])
   const b=i+1<pts.length?normal(p,pts[i+1]):a
   return shift(p,[a[0]+b[0],a[1]+b[1]],q/(1+a[0]*b[0]+a[1]*b[1]))
 })
}
function mesh(parent,light,name,offset){
 const pos=[],idx=[],col=[]
 function area(pts,hex,indices){
   const base=pos.length/3,shade=new T.Color(hex).convertLinearToSRGB()
   for(const p of pts){
     const v=V(p,.012+.0017*offset)
     pos.push(v.x,v.y,v.z);col.push(shade.r,shade.g,shade.b)
   }
   const faces=indices??T.ShapeUtils.triangulateShape(pts.map(([u,v])=>new T.Vector2(u,v)),[])
   for(const tri of faces)idx.push(...tri.map(j=>base+j))
 }
 function line(path,w=.14,color=warm){
   const lo=parallel(path,-w/2),hi=parallel(path,w/2)
   for(let i=1;i<path.length;i++)area([lo[i-1],lo[i],hi[i],hi[i-1]],color,[[0,1,2],[2,3,0]])
 }
 function add(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setIndex(idx);g.computeVertexNormals()
   const m=light.material(17,null,[1,1,1],true)
   m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',
     'vec3 base=tint*col*(.887+.215*texture2D(grain,P.xz*.81).g);')
   // 斜めに見た長い三角形で路面と塗膜の深度が競合しないよう、傾きにも追従。
   if(offset){m.polygonOffset=true;m.polygonOffsetFactor=-.12*offset;m.polygonOffsetUnits=-3*offset}
   // 夜の映像で点灯を確認した車道側の灯具。既存の昼夜係数を共有し、個別の点灯時刻は持たせない。
   m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
     if(power>0.){
       vec2 a=P.xz-vec2(-297.16,-313.99),b=P.xz-vec2(-321.04,-287.25);
       float la=1.+dot(a,a)/48.,lb=1.+dot(b,b)/48.;
       result+=power*base*vec3(.44,.421,.38)*(1./(la*la)+1./(lb*lb));
       // 上屋の連続照明から車道へ。10月5日の映像で見える範囲の近似。路面と印字を同じ光で照らす。
       vec2 bay=P.xz+vec2(313.46,289.77);
       float u=dot(bay,vec2(-.89442719,.44721360));
       float r=dot(bay,vec2(-.44721360,-.89442719))-32.86;
       float end=max(max(.45-u,u-50.25),0.);
       float canopy=1.+(r*r+end*end)*.023;
       result+=power*(base*vec3(.883,.780,.636)+vec3(.045,.036,.023))/(canopy*canopy);
     }
     if(any(isnan(result))`)
   const obj=new T.Mesh(g,m)
   obj.name=name;obj.renderOrder=offset;parent.add(obj)
 }
 return {line,area,add}
}
function paint(group,light,at){
 const asphalt=mesh(group,light,'タクシー専用路・車道',0)
 const bands=mesh(group,light,'進路の色帯',1)
 const marking=mesh(group,light,'待機列・区画線と導流帯',2)
 const {line}=marking
 const joint=(s,q)=>{const p=at(s)(q);return local(p.x,p.z)}
 const boundary=edges.slice(81,97).map(([x,z])=>local(x,z))
 // 乗降場の外周。バス環道との共用部は分岐の端まで。
 asphalt.area([joint(1171.31,0),...boundary,joint(1308.182,-10),[56.57,32.38],[49.8,32.33],[27.5,32.25],
   [3.8,32.23],[.42,32.13],[-.59,31.98],[-1.78,31.51],[-3.1,30.7],[-4.29,29.54],
   [-5.84,27.65],[-6.83,26.35],[-7.47,25.97],[-8.06,26.08],[-8.67,26.53],
   [-17.49,31.59],A(-29.4,19.8),A(-30.4,14),A(-34.3,10.2),A(-38.66,9.95),joint(1171.31,-8)],0x504f50)
 const start=-21.78
 // 4本が並ぶのは進入部のみ。緑は折り返し、赤・黄・青は中央の待機枠へ。
 bands.line(corners([A(start,2.52),[-6.51,6.68],[48,6.68],[56.23,19.61],[54.1,22.63],[50.8,22.63]],3.68),.47,green)
 const turn=(q,v)=>{
   const radius=4.57-q,a=-7.9+radius
   const t=[A(start,q)]
   for(let j=0;j<=12;j++){
     const angle=j*Math.PI/24
     t.push(A(-7.9+radius*Math.sin(angle),4.57-radius*Math.cos(angle)))
   }
   const p=A(a,4.57)
   t.push([p[0]+(v-p[1])*4/7,v])
   return t
 }
 const redRoute=turn(3.03,10.87),yellowRoute=turn(3.54,13.46)
 bands.line([...redRoute,[45.57,10.87]],.435,red)
 bands.line([...yellowRoute,[45.55,13.46]],.435,yellow)
 const blueRoute=turn(4.05,20.17)
 bands.line(blueRoute,.435,blue)
 for(const v of [11.51,15.72,17.96,20.17]){
   const [x,y]=blueRoute.at(-1)
   bands.line([[x+(v-y)*4/7,v],[45.55,v]],.435,blue)
 }
 bands.line([[15.65,22.63],[45.55,22.63]],.44,green)
 // 路肩と停車枠。枠間の短い白線と長手の外縁を分ける。
 line([A(-46.96,1.27),A(-.08,1.27),[45.5,3.92]])
 const outer=corners([[45.52,3.92],[49.93,3.92],[60.32,19.86],[57.17,29.52],[49.7,29.52]],3.35)
 line(outer.slice(0,17))
 let distance=0
 for(let i=17;i<outer.length;i++){
   const p=outer[i-1],t=outer[i],len=dist(p,t)
   for(let j=0;j<len;){
     const remaining=.98-distance
     const end=Math.min(len,j+remaining)
     if(distance<.61)line([mid(p,t,j/len),mid(p,t,Math.min(end,j+.61-distance)/len)])
     distance=distance+end-j>=.979999?0:distance+end-j
     j=end
   }
 }
 for(const u of [8.66,13.66,16.63,21.63,24.63,29.63,32.63,37.63,40.58,45.58])line([[u,1.48],[u,3.93]])
 for(const [u,v] of [[52.8,8.39],[57.21,15.09]])line([[u-.024,v+.017],[u+2.07,v-1.36]])
 // 2.2～2.4mずつ並ぶ6列。航空写真で追える白線のみ。数字・文字を推定しない。
 const near=corners([[-8.54,10.68],[-6.88,9.55],[46.35,9.55],[54.04,21.79],[53,24.03],[-1.97,24.03]],1.56)
 line(near)
 line([[-.4,9.91],[45.56,9.91]])
 const limits=[9.91,12.21,14.51,16.8,19.1,21.4,23.94]
 for(const [j,u] of [[1,.59],[2,2.06],[3,2.06],[4,2.06],[5,2.06]])line([[u,limits[j]],[45.56,limits[j]]])
 for(const u of [.59,5.59,13.16,20.63,28.18,35.57,40.56,45.56])line([[u,9.91],[u,12.21]])
 for(const u of [2.06,7.26,12.96,18.12,23.4,29.03,34.56,40.56,45.56])line([[u,12.21],[u,21.4]])
 for(const u of [15.59,18.11,23.06,25.64,30.62,33.12,38.06,40.57,45.56])line([[u,21.4],[u,24]])
 // 第1交通ターミナル。10月5日映像の16分00秒、16分18秒の上屋側。進行方向は u の減る方。
 // 対岸の白枠には重ねない。青と黄は長辺だけ、通路側の白線に接する。
 const bays=[[1.68,6.18],[9.91,14.9],[18.48,23.48],[26.97,31.94],[35.52,40.43],[43.06,48.04]]
 for(const [i,[a,b]] of bays.entries()){
   const ud=i===5,edge=32.15+.0025*a
   const p=([x,y])=>[a-.07+(b-a+.14)*y/1000,edge-(edge-29.54)*x/500]
   const stroke=points=>marking.area(points.map(p),warm)
   const rect=(x,y,w,h)=>stroke([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
   const band=(x,w)=>bands.area([[x,28],[x+w,28],[x+w,972],[x,972]].map(p),ud?0xe0cd88:0x5983a2)
   band(0,52);band(414,56)
   rect(0,0,500,28);rect(0,972,500,28);rect(470,28,30,944)
   if(ud){
     // 路面の U と D は幅の広い縦画で上下の丸みが異なる。
     const arc=(cx,cy,rx,ry,from,to)=>{
       const a=[]
       for(let j=0;j<=12;j++){
         const t=from+(to-from)*j/12
         a.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)])
       }
       return a
     }
     stroke([[148,217],[187,217],...arc(224,388,37,36,Math.PI,0),[261,217],[301,217],...arc(224.5,388,76.5,67,0,Math.PI)])
     stroke([[192,549],[209,549],...arc(209,667,97,118,-Math.PI/2,Math.PI/2),[192,785],[192,750],[209,750],
        ...arc(209,667,57,83,Math.PI/2,-Math.PI/2),[192,584]])
     rect(152,549,40,236)
   }else{
     // 協会図の一般4枠と会期映像でその隣にある青枠。全てを接写で読めたわけではない。
     rect(106,302,255,29)
     stroke([[119,584],[145,556],[190,556],[168,584],[222,584],[222,843],[182,843],[182,613],[160,613],[160,843],[119,843]])
     rect(106,698,13,31);rect(160,698,22,31);rect(222,698,12,31)
     rect(164,642,14,29);rect(164,757,14,29)
     stroke([[245,556],[345,556],[345,633],[358,633],[358,666],[306,666],[306,587],[284,587],[284,666],[245,666]])
     rect(245,680,114,31)
     stroke([[246,711],[261,711],[300,748],[317,711],[359,711],[322,767],[359,798],[359,842],[300,791],[275,842],[232,842],[277,768],[246,736]])
   }
 }
 // 分離帯の白斜線。進入側の15本は点群の位置で止め、合流端は塗装だけとする。
 line([A(-46.96,5.02),A(-7.63,5.02),A(-7.63,12.1),[-2.34,23.78]])
 const merge=corners([A(-38.53,9.96),A(-33,9.96),A(-26.68,6.32),A(-15.97,6.32),A(-9.23,9.81),A(-7.63,12.06)],1.57)
 line(merge)
 for(const [a,b,q] of [
   [-37.15,-38.52,6.64],[-35.16,-38.53,8.71],[-33.22,-37.47,9.97],[-31.45,-35.63,9.97],
   [-29.37,-33.56,9.97],[-27.41,-30.39,8.46],[-25.65,-27.22,6.73],[-23.82,-24.91,6.31],
   [-21.65,-22.74,6.31],[-19.88,-20.97,6.31],[-17.9,-19,6.31],[-16.05,-17.12,6.31],
   [-14.17,-15.36,6.62],[-12.12,-13.92,7.38],[-10.18,-12.49,8.11],[-8.23,-11.06,8.87]
 ])line([A(a-.071,5.11),A(b+.068,q-.089)],.39)
 line([A(-7.73,7.47),A(-9.91,9.39)],.39)
 line([A(-7.73,9.56),A(-8.8,10.36)],.39)
 // 出口の分離島。専用路寄りの斜線のみ。
 const exit=corners([[-19.45,29.82],[-13.41,20.92],[-7.25,25.08]],2.64)
 line(exit)
 for(const [x,z,m,n] of [[-18.86,28.96,-16.09,30.43],[-17.92,27.58,-14.33,29.44],
   [-16.99,26.22,-12.63,28.48],[-16.05,24.85,-10.9,27.5],[-15.09,23.56,-9.15,26.54],
   [-14.04,22.53,-12.94,24.39],[-12.16,22.16,-11.1,24.19],[-10.24,23.08,-9.36,24.85]])
   line([[x,z],[m,n]],.43)
 asphalt.add();bands.add();marking.add()
}

const bronze=0x352f2c,steel=0xaaaeb2,slab=0x9eabad,orange=0xe54c26
function base(S,p,w,d,h,k,y=.012,yaw=0){
 const {x,z}=V(p)
 S.bar(x,y+h/2,z,w,h,d,k,yaw)
}
function tube(S,p,d,y,h,k){
 const {x,z}=V(p)
 S.post(x,y+h/2,z,d,h,d,k)
}
function along(S,p,b,w,y,h,k,small=false){
 const a=V(p),c=V(b)
 const add=small?S.wire:S.bar
 add((a.x+c.x)/2,y+h/2,(a.z+c.z)/2,a.distanceTo(c),h,w,k,-Math.atan2(c.z-a.z,c.x-a.x))
}
function delineators(S){
 for(const [a,q] of pins){
   const p=A(a,q),{x,z}=V(p)
   tube(S,p,.234,.012,.027,0xad3e27)
   tube(S,p,.166,.039,.025,orange)
   tube(S,p,.091,.064,.634,orange)
   for(const y of [.386,.49,.594])tube(S,p,.094,y,.051,warm)
   S.contact(x,z,.154,.154,.54,0,.016,.133)
   S.stop(V(p),V(p),.085)
 }
}
// 頭部、取付け部、横桟を別体にし、降車位置に横桟を延ばさない。
function guard(S,points){
 for(let i=0;i<points.length;i++){
   const p=points[i],a=V(p),b=V(points[i===0?1:i-1])
   const angle=-Math.atan2(a.z-b.z,a.x-b.x)
   base(S,p,.183,.172,.045,slab,.016,angle)
   tube(S,p,.078,.061,.815,bronze)
   tube(S,p,.091,.799,.024,0x97723d)
   tube(S,p,.093,.852,.036,0xb58c4a)
   S.top(a.x,.921,a.z,.095,.092,.095,0xaf8846)
   S.stop(a,a,.06)
   S.contact(a.x,a.z,.174,.16,.5,angle,.021,.127)
 }
 for(const h of [.252,.501,.749]){
   const rails=parallel(points,.087)
   rails.forEach((p,j)=>{
     S.post.bar(V(points[j],h),V(p,h),.037,bronze)
     if(!j)return
     const a=V(rails[j-1],h),b=V(p,h)
     S.post.bar(a,b,.039,bronze)
     if(h===.501)S.stop(a,b,.04)
   })
 }
}
function channel(S,light){
 // 側溝の蓋と縁石。端部は直線から折れるため、車道に沿った法線で置く。
 const approach=[A(-47,.07),edge(81),edge(82),edge(83),edge(84),edge(85)]
 const stop=[edge(85),[2.1,1.14],...edges.slice(86,91).map(([x,z])=>local(x,z))]
 for(const [path,top] of [[approach,.128],[stop,.074]]){
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],len=dist(a,b),n=normal(a,b)
     along(S,shift(a,n,-.615),shift(b,n,-.615),.158,.016,top-.016,0xc7c7c4)
     const count=Math.max(1,Math.round(len/.99))
     for(let j=0;j<count;j++){
       const l=mid(a,b,(j+.005)/count),r=mid(a,b,(j+.995)/count)
       along(S,shift(l,n,-.255),shift(r,n,-.255),.562,.012,top-.021,slab)
     }
     for(const k of [-.526,.018])along(S,shift(a,n,k),shift(b,n,k),.019,top-.012,.013,steel)
   }
 }
 // 85の外角だけ、進入側と降車側の蓋・鋼縁・縁石の端面をつなぐ。
 const p=approach.at(-1),pts=[],rgb=[]
 const end=(n,h)=>[[.5165,h-.009],[.5165,h+.001],[.5355,h+.001],[.536,h],[.694,h],[.694,.016]]
   .map(([w,y])=>V(shift(p,n,-w),y))
 const l=end(normal(approach.at(-2),p),.128),r=end(normal(p,stop[1]),.074)
 function face(k,...q){
   const c=new T.Color(k).convertLinearToSRGB()
   for(let j=2;j<q.length;j++)for(const v of [q[0],q[j-1],q[j]]){
     pts.push(v);rgb.push(c.r,c.g,c.b)
   }
 }
 const tip=V(p,.092),foot=V(p,.012)
 face(slab,tip,r[0],l[0])
 face(slab,tip,l[0],l[0].clone().setY(.012),foot)
 face(slab,tip,foot,r[0].clone().setY(.012),r[0])
 for(let i=0;i<5;i++)face(i<3?steel:0xc7c7c4,l[i],r[i],r[i+1],l[i+1])
 const g=new T.BufferGeometry().setFromPoints(pts)
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 const corner=new T.Mesh(g,light.material(10,null,[1,1,1],true))
 corner.name='降車側の側溝の曲がり'
 S.plot.add(corner)
 // 映像で格子が連続して見える区間。近距離でのみ細目を表示。
 for(const a of [-41.52,-40.35,-39.2,-38.17,-8.53,-7.38,-6.49]){
   along(S,A(a-.33,-.253),A(a+.33,-.253),.513,.12,.009,0x52585a)
   for(let k=0;k<=26;k++){
     const t=a-.323+.646*k/26
     along(S,A(t,-.501),A(t,-.007),.009,.129,.006,0x959ea3,true)
   }
   for(const q of [-.501,-.38,-.254,-.133,-.007])along(S,A(a-.33,q),A(a+.33,q),.011,.129,.007,steel,true)
 }
 const bend=[edge(90),edge(91),edge(92),edge(93),edge(94),edge(95),edge(96)]
 for(let i=1;i<bend.length;i++){
   const a=bend[i-1],b=bend[i]
   along(S,a,b,.191,.012,.133,0xd5d6cf)
   S.stop(V(a),V(b),.096)
 }
}
function lightPole(S,face,p,target,h){
 const a=V(p),b=V(target),dir=b.clone().sub(a).normalize()
 const at=(s,y)=>a.clone().addScaledVector(dir,s).setY(y)
 const yaw=-Math.atan2(dir.z,dir.x)
 tube(S,p,.192,.016,.218,0x47484a)
 tube(S,p,.146,.234,h-.234,steel)
 for(const y of [2.64,2.78])tube(S,p,.162,y,.042,0x6d747a)
 S.post.bar(at(.064,h-.496),at(.284,h-.496),.08,steel)
 for(const [put,x,y,w,t,d,k] of [[S.bar,.6,h-.486,.674,.123,.29,0x92989a],[face,.643,h-.567,.543,.039,.231,0xd4dad6]]){
   const pt=at(x,y)
   put(pt.x,pt.y,pt.z,w,t,d,k,yaw)
 }
 S.stop(a,a,.108)
 S.contact(a.x,a.z,.176,.17,.52,yaw,.021,.171)
}
// 9月の開放時は、歩道を横切る柵を設けず側方の黄色い置き柵とコーンを表示。
function crossing(S,cones){
 const y=0xeca535
 for(const a of [-46.5,-45.5]){
   const pts=[]
   const p=(t,h)=>V(A(a+t,-.879),h)
   for(const side of [-1,1]){
     tube(S,A(a+.372*side,-.879),.247,.016,.054,0x373331)
     tube(S,A(a+.372*side,-.879),.148,.070,.035,0x46403c)
     if(side<0)pts.push(p(-.372,.09))
     for(let i=0;i<=6;i++){
       const t=(side<0?i:6-i)*Math.PI/12
       pts.push(p(side*(.231+.141*Math.cos(t)),.451+.141*Math.sin(t)))
     }
     if(side>0)pts.push(p(.372,.09))
   }
   for(let i=1;i<pts.length;i++)S.post.bar(pts[i-1],pts[i],.052,y)
   S.stop(pts[0],pts.at(-1),.073)
 }
 // 進行左のコーンバー。右の黄色い綱とは別の部材。
 cones(S,[-48.6,-46.7,-44.8,-42.9,-41,-39.1].map(a=>V(A(a,-2.57))))
 const line=[-44.58,-40.24,-38.58]
 for(const a of line){
   const p=A(a,-.949),{x,z}=V(p)
   base(S,p,.35,.35,.042,orange,.016,Math.atan(1.5))
   S.cone(x,.016,z,1,1,1,0xffffff)
   S.stop(V(p),V(p),.18)
   S.contact(x,z,.346,.346,.5,Math.atan(1.5),.021,.12)
 }
 for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i]
   const p=t=>V(A(a+(b-a)*t,-.949),.617-.226*t*(1-t))
   for(let j=1;j<=12;j++)S.post.bar(p((j-1)/12),p(j/12),.016,y)
   S.stop(p(0),p(1),.021)
 }
}
export function taxiAccess(group,light,section,at,cones){
 paint(group,light,at)
 section('タクシー進入路・歩道の誘導柵',S=>crossing(S,cones))
 section('タクシー進入路・誘導ポール',delineators)
 section('タクシー進入路・側溝と縁石',S=>channel(S,light))
 section('タクシー進入路・三段柵',S=>{
   const posts=[[-38.16,-.92],[-36.76,-.91],[-33.78,-.86],[-30.75,-.85],[-27.79,-.93],[-24.76,-.92],
     [-21.74,-.91],[-18.76,-.88],[-15.7,-.89],[-12.71,-.86],[-9.71,-.87],[-6.73,-.85],
     [-3.72,-.84],[-.76,-.84],[2.26,-.83],[4.29,-.87]]
   guard(S,[...posts.map(([a,q])=>A(a,q)),[-.4,-.68],[2.11,.54],[5.32,.58]])
 })
 const face=batch(group,incandescent(light,[1.,.976,.916],1.29,.89))
 section('タクシー進入路・照明柱',S=>{
   lightPole(S,face,A(-23.64,-.793),A(-23.64,.16),7.44)
   lightPole(S,face,[7.87,.49],[7.92,1.48],7.5)
 })
 face.add().name='タクシー進入路・灯具下面'
}
