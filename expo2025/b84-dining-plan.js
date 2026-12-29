// 棟84の右の入口から上がる共用階段と、2階の「水空」「近畿大学水産研究所」。寸法・家具の並び・歩ける範囲だけを置く。
// three も画面も使わない。convenience.js の歩行判定と、b84-dining-*.js の形状が同じ値を読む。
// 座標は店Pと同じ。x は正面から見て右、d は室内へ、y は上（すべてm）。会場座標との換算は at。
export const at=[-237.748230,115.772583,-.37685777,-.92627114]
export const toLocal=(X,Z)=>{const [x,z,a,b]=at;return [a*(X-x)+b*(Z-z),b*(X-x)-a*(Z-z)]}
export const toWorld=(u,d)=>{const [x,z,a,b]=at;return [x+a*u+b*d,z+b*u-a*d]}
export const eyeHeight=1.67,body=.19

// ---- 共用階段。店舗図面19頁の11+11+4段と踊り場2か所。段の高さは現物の床0.03mと2階4.10mの間を26段で割った値 ----
export const ground=.03,upper=4.1,risers=[11,11,4],run=.295,rise=(upper-ground)/26
export const landing=[ground+11*rise,ground+22*rise]
export const stair={x0:20.54,x1:22.25,first:2.41,turn:5.36,back:7.76,core:5.92,second:19.79,end:16.84,third:5.115,left:14.46,inner:16.34,top:4.23,hole:3.62}
// 踏面は平らに保ち、段鼻の前後だけを短い坂でつなぐ。6cmずつ進んでも床の高さが跳ばない。
const soft=.133
function climb(base,count,s){
 let y=base
 for(let i=0;i<count;i++)y+=rise*Math.min(1,Math.max(0,(s-i*run)/soft+.5))
 return y
}
export function stairHeight(x,d){
 const s=stair
 if(x>=s.x0||x>s.second&&d>=s.core-.3)return d<s.first-soft?ground:climb(ground,11,d-s.first)
 if(d>=s.core-.3&&x>s.end-soft)return climb(landing[0],11,s.second-x)
 // 2つ目の踊り場は、上り終わりの坂が終わるところ（x16.707）から左の壁まで1続き。境目を2つの式で別々に決めない。
 if(x<s.end&&d>3)return climb(landing[1],4,s.third-d)
 return ground
}

// ---- 向きの付いた枠。a は壁沿い、b は壁から室内へ。rot は convenience-kit.js の within と同じ ----
export const frame=(x,d,rot)=>{const c=Math.cos(rot),s=Math.sin(rot);return {x,d,rot,put:(a,b)=>[x+a*c-b*s,d+a*s+b*c]}}
export const right=frame(22.97,0,Math.atan2(17,14.72)),north=frame(37.69,17,Math.atan2(16.1,-1.9))
export const left=frame(-15.57,12.47,Math.atan2(-12.47,15.57)),rear=frame(1.127,33.443,Math.atan2(-20.974,-16.692))
export const leftLength=Math.hypot(12.47,15.57),rearLength=Math.hypot(20.974,16.692)

// ---- 水空 ----
export const suikuu={
 door:[.64,2.12],curve:{x:13.55,d:3.15,r:2.7,edge:2.75},fins:4.15,led:{d:.95,x0:10.72,x1:2.5,top:6.45},kerb:.2,
 room:{x:3.65,d:7.5,r:3.3},gate:[2.95,4.35],counter:{x0:5,x1:5.62,d0:5.9,d1:9.1},relief:23,kitchen:13.9,
 privateRoom:{a0:12.75,a1:18.55,deep:3.5,door:[13.35,14.35]}
}
const arc=[];{const c=suikuu.curve,n=14,from=Math.acos((13.9-c.x)/c.r),to=Math.PI-Math.asin((c.d-c.edge)/c.r);for(let i=0;i<=n;i++){const t=from+(to-from)*i/n;arc.push([c.x+c.r*Math.cos(t),c.d-c.r*Math.sin(t)])}}
export const curveLine=arc
const circle=(x,d,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*2*Math.PI),d+r*Math.sin(i/n*2*Math.PI)])

// ---- 近畿大学水産研究所 ----
export const kindai={door:[1.6,3.4],wall:23.2,relief:.4,rear:7.4,open:2.6,tank:23.62,tanks:[9.35,12.05,14.75],tankSize:[1.76,.36,.8],low:[25.12,25.3,8.9,17.2],desk:[25.3,26.1,8.55,9.3],
 counter:[4.35,7.35,.4,2],ring:[30.4,15.2],kitchen:[27.95,23.55],grey:[33.4,23.4]}

// ---- 家具。[種類,x,d,rot,半幅a,半幅b]。椅子は卓に収めた状態で一まとまりの障害物にする ----
const items=[],put=(kind,[x,d],rot,a,b,more)=>items.push({kind,x,d,rot,a,b,...more})
// 水空の客席。写真で種類と並ぶ場所を確かめ、間隔は図面の広さに合わせた。席数は発表値へ寄せていない。
put('island',[4.5,14.2],0,1.15,.95,{round:1})
for(const [x,d] of [[1.2,13.5],[-2.9,13.4],[1.5,17.2],[8.6,13.6],[10.9,16.2],[8.4,18.9]])put('round4',[x,d],.785,.98,.98,{round:1,seats:4})
for(const [x,d] of [[4.7,17.2],[4.7,19.3],[-2.2,17.6],[1.4,19.9],[-1.9,20],[-5.2,20]])put('oak4',[x,d],0,.72,.82,{seats:4})
for(let i=0;i<10;i++)put('bench2',[-3.9+i*1.32,21.98],0,.36,.8,{seats:2})
put('navy',[2.05,22.7],0,6.8,.28)
for(let i=0;i<5;i++)put('window4',left.put(2.75+i*1.95,1.12),left.rot,.72,.82,{seats:4})
for(let i=0;i<3;i++)put('window4',rear.put(17.24+i*2.25,1.12),rear.rot,.72,.82,{seats:4})
for(const [x,d,rot] of [[-9.3,13.5,-.6],[-6.6,15.7,2.55]])put('booth',[x,d],rot,1.42,1.42,{round:1,seats:5})
for(const [x,d] of [[-9,16.3],[-7.6,11.9]])put('tree',[x,d],0,.3,.3,{round:1})
put('kitchen',[13.2,17.6],0,.45,3.1)
put('meeting',left.put(15.85,1.85),left.rot,2.35,.98,{seats:10})
// 近大の客席。窓沿いは長椅子と2人卓の連なり、中央は低い木の仕切りと4人卓、奥は格子の半個室と酒瓶のカウンター。
const two=(f,a,n)=>{for(let i=0;i<n;i++)put('sofa2',f.put(a+i*.76,1.42),f.rot,.36,.72,{seats:2})}
two(right,8.75,2);two(right,10.75,2);two(right,12.75,2);two(right,15.75,2);two(right,17.75,2);two(right,19.75,2);two(north,1.9,2);two(north,3.9,2)
put('sofa',right.put(10.95,.56),right.rot,2.85,.29);put('sofa',right.put(18.3,.56),right.rot,3.1,.29);put('sofa',north.put(3.35,.56),north.rot,2.4,.29)
put('low',right.put(11.6,3.35),right.rot,1.7,.18);put('low',right.put(18.1,3.35),right.rot,1.5,.18)
for(const [a,b] of [[17.3,4.42],[19.1,4.42],[17.3,6.55],[19.1,6.55]])put('ash4',right.put(a,b),right.rot,.71,.8,{seats:4})
for(const [x,d] of [[26.35,11.2],[26.35,13.3],[26.35,15.4],[26.35,17.5],[28.4,20.2],[30.8,20.9],[28.4,22.4],[30.8,23.1],[30.2,25.4],[30.2,27.4]])put('ash4',[x,d],0,.71,.8,{seats:4})
put('desk',[25.7,8.92],0,.4,.38)
put('barStools',[30.2,29.28],0,1.7,.24,{seats:5});put('bar',[30.2,29.95],0,1.9,.32)
for(let i=0;i<3;i++)put('stall',[34.55,24.95+i*2.6],0,1.5,1.28,{seats:4})
export const furniture=items
// 柱。水空の四角い柱は穴あき板の覆い、近大の窓際は木目の巻き。
export const columns=[[-.2,11.2,.24,'mesh'],[-.2,16.6,.24,'mesh'],[7,16.6,.24,'mesh'],[-11.5,16.6,.26,'grey'],[32.2,11.2,.36,'wood'],[37.02,17.3,.36,'wood'],[-14.72,12.62,.2,'grey']]

// ---- 歩ける範囲 ----
const S=stair,poly=(...p)=>p
const shaft=[[16.65,.1],[22.44,.1],[22.44,2.2],[S.x1,2.2],[S.x1,S.back],[S.left,S.back],[S.left,3.4],[S.inner,3.4],[S.inner,S.core],[S.x0,S.core],[S.x0,2],[16.65,2]]
const P=suikuu.privateRoom,K=kindai
export const rooms={
 hall:[[14.46,.1],[22.44,.1],[22.44,S.hole],[20.54,S.hole],[20.54,2],[S.inner,2],[S.inner,4.4],[14.46,4.4]],
 passage:[...arc,[10.72,2.75],[10.72,1.18],[2.72,1.18],[2.72,4.02],[13.9,4.02]],
 reception:circle(suikuu.room.x,suikuu.room.d,3.2),
 dining:[[11.6,10.95],[13.75,10.95],[13.75,22.95],[-6.6,22.95],rear.put(13.04,.3),rear.put(rearLength-.3,.3),left.put(.3,.3),left.put(P.a0-.1,.3),left.put(P.a0-.1,P.deep+.12),left.put(P.a1-2.9,P.deep+.12),[.1,6.4],[.1,10.95]],
 privateRoom:[left.put(P.a0,.2),left.put(P.a1,.2),left.put(P.a1,P.deep),left.put(P.a0,P.deep)],
 kindai:[[K.wall,.92],right.put(1,K.relief),right.put(K.rear-.05,K.relief),right.put(K.rear-.05,K.open),right.put(K.rear+.1,K.open),right.put(K.rear+.1,.27),right.put(22.1,.27),north.put(.35,.27),north.put(6.45,.27),
  [K.grey[0],K.grey[1]],[K.grey[0],K.grey[1]+.15],north.put(6.6,.27),north.put(15.9,.27),[K.kitchen[0],32.8],K.kitchen,[23.5,23.55],[23.5,17.2],[K.tank,17.2],[K.tank,7.9],[K.wall,7.9]]
}
// 戸口。[x0,d0,x1,d1,有効幅の半分]。両側の部屋へ体の幅より深く重ねる。
const mid=(a,b)=>(a+b)/2,privateDoor=[left.put(mid(...P.door),P.deep-.6),left.put(mid(...P.door),P.deep+.8)]
export const gates=[
 [14.9,1.38,13.3,1.38,.74],[3.65,3.6,3.65,5.1,.7],[3.65,10,3.65,11.5,.7],[...privateDoor[0],...privateDoor[1],.5],[22,2.5,23.6,2.5,.9]
]
const posts=[],boxes=[[5,7.3,5.3,9.7],[25.12,25.3,8.9,17.2]].map(([a,b,c,e])=>({x:(a+b)/2,d:(c+e)/2,rot:0,a:(b-a)/2,b:(e-c)/2}))
{const [a,b,c,e]=K.counter,[x,d]=right.put((a+b)/2,(c+e)/2);boxes.push({x,d,rot:right.rot,a:(b-a)/2,b:(e-c)/2})}
boxes.push({x:.86,d:8.05,rot:0,a:.27,b:.75})
// 近大の開いた扉・注文端末・酒場の内側、水空の案内台
boxes.push({x:21.98,d:3.43,rot:0,a:.45,b:.03},{x:30.2,d:31.55,rot:0,a:2.25,b:1.35});posts.push([22.78,1.82,.16],[4.85,3.86,.15])
for(const f of items)f.round?posts.push([f.x,f.d,Math.max(f.a,f.b)]):boxes.push(f)
for(const [x,d,r,type] of columns)type==='mesh'?boxes.push({x,d,rot:0,a:r,b:r}):posts.push([x,d,r])
// 卓と椅子に四方を囲まれ、どこからも入れない隙間。地図から選んでも降り立たせない。
posts.push([-7.73,6.93,.05])
for(const [f,a,b,h] of [[left,3.73,1.15,.8],[frame(0,0,0),-1.95,21.65,.75],[frame(0,0,0),.75,21.6,.75],[frame(0,0,0),2.05,21.6,.75],[right,17.15,1.65,.65],[frame(0,0,0),36.32,24.25,.6]]){const [x,d]=f.put(a,b);boxes.push({x,d,rot:f.rot,a:.04,b:h})}
for(const b of boxes){b.c=Math.cos(b.rot);b.s=Math.sin(b.rot)}
export const obstacles={posts,boxes}

function inside(list,x,d){
 let hit=false
 for(let i=0,j=list.length-1;i<list.length;j=i++){
  const [a,b]=list[i],[c,e]=list[j]
  if((b>d)!==(e>d)&&x<(c-a)*(d-b)/(e-b)+a)hit=!hit
 }
 return hit
}
function margin(list,x,d){
 let r=9
 for(let i=0;i<list.length;i++){
  const [a,b]=list[i],[c,e]=list[(i+1)%list.length],u=c-a,v=e-b,t=Math.min(1,Math.max(0,((x-a)*u+(d-b)*v)/(u*u+v*v||1)))
  r=Math.min(r,Math.hypot(x-a-t*u,d-b-t*v))
 }
 return r
}
const clear=(list,x,d)=>inside(list,x,d)&&margin(list,x,d)>=body
function through([a,b,c,e,w],x,d){const u=c-a,v=e-b,l=Math.hypot(u,v),t=((x-a)*u+(d-b)*v)/l;return t>=0&&t<=l&&Math.abs((x-a)*v-(d-b)*u)/l<=w-body}
function free(x,d){
 for(const [a,b,r] of posts)if((x-a)**2+(d-b)**2<(r+body)**2)return false
 for(const o of boxes){const u=x-o.x,v=d-o.d;if(Math.abs(u*o.c+v*o.s)<o.a+body&&Math.abs(v*o.c-u*o.s)<o.b+body)return false}
 return true
}
// 共用戸。外の舗装から敷居までは、セブンの戸口と同じく開口の前後だけを40cm格子より優先する。
export const gate={x0:18.62,x1:20.56,out:-1.12,rack:[21.66,22.2,.72,.95],leaf:.98}
function lower(x,d){
 const g=gate,open=x>g.x0+body+.02&&x<g.x1-body-.02
 if(d<=.34){
  if(open&&d>g.out)return ground*Math.min(1,Math.max(0,(d+.62)/.5))
  return d>-.3?false:undefined
 }
 // 開いた戸の葉と、印刷物の棚
 if(d<g.leaf+.05+body&&(Math.abs(x-g.x0)<body+.05||Math.abs(x-g.x1)<body+.05))return false
 const [a,b,c,e]=g.rack
 if(x>a-body&&x<b+body&&d>c-body&&d<e+body)return false
 // 戸口の内側だけは、枠の手前まで体の幅の余裕を求めない
 return clear(shaft,x,d)||open&&d<.7?stairHeight(x,d):false
}
// 2階の床。階段の最上段と広間は同じ高さでつながる。
function top(x,d){
 if(clear(shaft,x,d)&&(x<S.x0-.75||d>3.9)){const h=stairHeight(x,d);if(h>2.2)return h}
 const way=gates.some(g=>through(g,x,d))||Object.values(rooms).some(r=>clear(r,x,d))
 return way&&free(x,d)?upper:false
}
const outline=[[-.3,-.3],[23.1,-.3],[38.1,16.95],[36.1,33.4],[.7,33.8],[-16.1,12.5]]
// 会場座標 (X,Z) と視点の高さ eye（m、床から1.67m上）から、床の高さ（m）を返す。
// undefined: この区画は関与しない。false: 通れない。数値: 通れる床の高さ。
// 1階（セブンの店内と店先を含む）に立つ人は足元が低いので、上の階へは移らない。
export function dining(X,Z,eye=eyeHeight){
 const dx=X+252,dz=Z-108
 if(dx*dx+dz*dz>1600)return
 const [x,d]=toLocal(X,Z),foot=eye-eyeHeight
 if(foot>5.4||foot<-1)return
 if(foot<2.4){
  // 1階側。右の入口の間口と階段室だけを受け持ち、x16.5より左のセブンと、右隣の区画は従来の判定へ返す。
  if(x<16.5||x>22.6||d<gate.out||d>S.back+.2)return
  if(d<.34&&x<16.8)return
  const h=lower(x,d)
  return typeof h!=='number'?h:Math.abs(h-foot)<.45?h:false
 }
 if(!inside(outline,x,d))return
 const h=top(x,d)
 return h!==false&&Math.abs(h-foot)<.45?h:false
}
// 1歩で許す床の差（m）。段は0.157m。
export const stride=.212
// 案内の行き先。外から歩く案内と、店内の受付へ直接着く案内を分ける。[立つ位置x,d,床] [見る位置x,d,高さ]
export const spots={
 outside:{stand:[19.6,-5.2,0],look:[19.6,1,1.5],fov:58},
 suikuu:{stand:[12.75,2.75,upper],look:[10.4,2.3,upper+1.45],fov:66},
 kindai:{stand:[23.95,3,upper],look:[26.6,6,upper+1.35],fov:72}
}
