// E41・会場図35。0-11-12 の左隅を原点に、u は駅から見て右、d は駅側。
// 東口7・東口別撮影、4xUHssxk7QQ の292.50秒と295秒。屋根高さは同じ棟の補正済みの値。
import * as T from './lib/three.module.min.js'
const X=541.90574,Z=-223.96579,C=.7751474,S=.6317805,W=37.4908
function point(u,d){return [X-C*u+S*d,Z-S*u-C*d]}

// 外装の同じ面を会場座標と駅出口の座標へ変換する。壁画のある東棟、裏のテントには触れない。
function frontage(project,apron){
 const p=[],colors=[],index=[]
 function polygon(points,hex){
   const base=p.length/3
   for(const xyz of points){
     p.push(...xyz);colors.push(hex>>16&255,hex>>8&255,hex&255)
   }
   for(let j=2;j<points.length;j++)index.push(base,base+j-1,base+j)
 }
 function at(u,y,d){
   const [x,z]=point(u,d)
   return project(x,y,z)
 }
 const face=(l,r,b,t,d,k)=>polygon([at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d)],k)
 const side=(u,b,t,a,e,k)=>polygon([at(u,b,a),at(u,t,a),at(u,t,e),at(u,b,e)],k)
 const flat=(l,r,y,a,e,k)=>polygon([at(l,y,a),at(l,y,e),at(r,y,e),at(r,y,a)],k)
 function panel(l,r,b,t,a,e,k,edge){
   face(l,r,b,t,e,k);side(l,b,t,a,e,edge);side(r,b,t,e,a,edge)
   flat(l,r,b,e,a,edge);flat(l,r,t,a,e,edge)
 }
 const wall=0x56555a,trim=0xa2a2a1,shade=0x38373b,ink=0x212226,white=0xeeeef0
 const left=28.04,mid=29.72,right=31.42,top=2.36,base=-.04
 face(0,W,2.96,4.4,0,0x656369)
 flat(0,W,2.96,-.44,0,0x454448)
 face(0,W,4.36,4.43,.014,0x413f44);flat(0,W,4.43,-.08,.014,0x514f51)
 face(0,W,2.94,2.98,.009,0x343337)
 // 右端は0-11-9の側面がそのまま残る。
 side(0,base,2.96,0,-.44,wall)
 face(0,left,base,2.96,-.44,wall);face(right,W,base,2.96,-.44,wall)
 face(left,right,top,2.96,-.44,wall)
 for(const [l,r] of [[0,left],[right,W]])face(l,r,0,.084,-.434,shade)
 // 駅から見える二つの枠と袖、奥の表示面で止める。便房・通行可能な館内は作らない。
 const rear=-1.74
 for(const [l,r] of [[left,mid-.058],[mid+.058,right]]){
   face(l,r,.012,top,rear,0x797b7b)
   side(l,.012,top,-.44,rear,0xa8a9a5);side(r,.012,top,rear,-.44,0x939696)
   flat(l,r,.012,rear,-.44,0x555559);flat(l,r,top,-.44,rear,shade)
 }
 for(const [l,r] of [[left-.045,left+.018],[mid-.058,mid+.058],[right-.018,right+.045]])
   face(l,r,0,top,-.427,trim)
 face(left-.045,right+.045,top-.018,top+.045,-.425,trim)
 panel(left-.03,right+.03,2.74,2.79,-.44,-.29,0x333438,ink)
 for(const u of [26.61,31.71,35.19])panel(u-.079,u+.079,1.71,1.87,-.44,-.368,0x2e2e32,ink)
 // 高窓。写真で対の中桟と上下のサッシが読める範囲。
 for(const u of [10.08,11.84,16.37,18.13]){
   panel(u,u+1.59,1.98,2.59,-.44,-.405,trim,shade)
   for(const a of [u+.039,u+.813]){
     face(a,a+.738,2.024,2.548,-.397,0x343b44)
     face(a,a+.738,2.386,2.411,-.389,0x979798)
   }
 }
 // 開口の両側の白い機器。銘柄・商品・掲示の文言は置かない。
 for(const l of [24.12,33.81])for(const u of [l,l+1.25]){
   panel(u,u+1.23,.055,1.887,-.438,.36,0xd6d9da,0x969a9e)
   face(u+.072,u+1.158,1.022,1.72,.37,0x96a4af)
   for(const y of [1.24,1.47])face(u+.075,u+1.155,y,y+.03,.376,0xe3e6e8)
   face(u+.18,u+1.05,.24,.41,.372,0x6f777d)
   face(u+.05,u+1.18,-.017,.055,.33,0x505459)
 }
 // 黒い縦板、男女の白い角板、開口奥の女性・車いすの図記号。写真の未読行は補完しない。
 function disc(x,y,r,d,k){
   polygon(Array.from({length:14},(_,i)=>{
     const a=i*Math.PI/7
     return at(x+r*Math.cos(a),y+r*Math.sin(a),d)
   }),k)
 }
 function stroke(x,y,a,b,w,d,k){
   const r=w/(2*Math.hypot(a-x,b-y)),u=(b-y)*r,v=(x-a)*r
   polygon([at(x+u,y+v,d),at(a+u,b+v,d),at(a-u,b-v,d),at(x-u,y-v,d)],k)
 }
 function person(x,y,h,d,k,skirt){
   disc(x,y+h*.405,h*.09,d,k)
   const shoulder=skirt?.096:.125,hem=skirt?.157:.104
   polygon([at(x-h*shoulder,y+h*.264,d),at(x-h*hem,y-h*.105,d),at(x+h*hem,y-h*.105,d),at(x+h*shoulder,y+h*.264,d)],k)
   for(const s of [-1,1]){
     stroke(x+s*.096*h,y+.24*h,x+s*.19*h,y-.035*h,.059*h,d,k)
     stroke(x+s*.064*h,y-.102*h,x+s*.064*h,y-.482*h,.072*h,d,k)
   }
 }
 // 黒い板の正面を二つの白い角板の周りで分割し、遠くから見ても奥の黒が白を覆わないようにする。
 const board=27.5,bl=board-.314,br=board+.314,bf=-.395
 side(bl,.43,2.435,-.44,bf,shade);side(br,.43,2.435,bf,-.44,shade)
 flat(bl,br,.43,bf,-.44,shade);flat(bl,br,2.435,-.44,bf,shade)
 face(bl,br,.43,1.64,bf,ink);face(bl,br,2.075,2.119,bf,ink);face(bl,br,2.393,2.435,bf,ink)
 for(const [w,b,t] of [[.223,1.64,2.075],[.199,2.119,2.393]]){
   face(bl,board-w,b,t,bf,ink);face(board+w,br,b,t,bf,ink)
   panel(board-w,board+w,b,t,bf,-.385,white,white)
 }
 face(board-.167,board+.167,2.146,2.365,-.378,0x303741)
 person(board-.105,1.858,.342,-.374,ink,true)
 person(board+.105,1.858,.342,-.374,ink,false)
 for(const x of [28.84,30.57]){
   face(x-.246,x+.246,.91,2.332,rear+.009,ink)
   // 二連の表示の上段は白い縁まで。内側の細部は判読できない。
   face(x-.103,x+.103,1.961,2.167,rear+.019,0xc7c8c5)
   face(x-.088,x+.088,1.976,2.152,rear+.025,ink)
   face(x-.151,x+.151,1.598,1.912,rear+.019,white)
   if(x<mid)person(x,1.755,.267,rear+.027,0xc52c45,true)
   else{
     const d=rear+.029
     disc(x-.037,1.709,.079,d,ink);disc(x-.037,1.709,.058,d+.004,white)
     disc(x-.069,1.859,.026,d,ink)
     stroke(x-.069,1.826,x-.05,1.742,.024,d+.007,ink)
     stroke(x-.06,1.75,x+.048,1.75,.022,d+.007,ink)
     stroke(x+.039,1.752,x+.083,1.67,.023,d+.007,ink)
   }
 }
 if(apron)apron(polygon)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}

// 近景の展開・解放とは独立。PLATEAU の該当面のみ、遠近両方で同じ外装に置き換える。
export const yumeshimaRestroom={
 groups:[0],
 replaces(x,y,z){
   if(x<512||x>543||z< -249||z> -223||y<-.06||y>5.15)return false
   const a=x-X,b=z-Z,u=-C*a-S*b
   return u>-.015&&u<W+.015&&Math.abs(S*a-C*b)<.012
 },
 build(scene,light){
   const geometry=frontage((x,y,z)=>[x-X,y,z-Z])
   const mesh=new T.Mesh(geometry,light.material(5,null,[1,1,1],true))
   mesh.position.set(X,0,Z);mesh.name='E41 東ゲート西棟・夢洲駅前のトイレ'
   mesh.userData.yumeshimaExit=true
   scene.add(mesh)
   return {group:mesh,update(){},block(x,z){
     if(x<512||x>543||z< -249||z> -223)return false
     const a=x-X,b=z-Z,u=-C*a-S*b,d=S*a-C*b
     if(u<0||u>W||d<-.64)return false
     return d<-.19||d<.55&&(u>23.95&&u<26.77||u>33.64&&u<36.46)
   }}
 }
}

// 出口1の外景。駅の空板は手前の x=95 から外壁の先へ移す。別場面の同じ頂点を
// chuo-link の復帰変換の逆で置き、会場の照明や GPU バッファを駅へ持ち込まない。
export function stationForecourt(ride,offset,lip,hour){
 const root=ride.scene.children.find(o=>o.userData.area==='夢洲ホーム')
 const upper=root?.children.find(o=>o.userData.area==='夢洲地上')
 const sky=upper?.children.find(o=>o.isGroup&&o.children.length===1&&o.children[0].count===1&&
   o.children[0].instanceMatrix?.array[12]===95)
 if(!sky)return
 const origin=ride.entryX+lip,level=15.36-.382
 const geometry=frontage((x,y,z)=>{
   const [u,v]=offset({x,z})
   return [origin-v,level+y,u]
 },add=>{
   // yumeshima.js の踊り場外端・斜路・広場。同じ座標で駅の床の終端につなぐ。
   const deck=(a,b,y,Y,w,k)=>add([[a,y,-w],[a,y,w],[b,Y,w],[b,Y,-w]],k)
   deck(95,origin+33,15.36,15.36,8.73,0x969390)
   deck(origin+33,origin+37.53,15.36,level+.018,8.61,0xa4a3a2)
   deck(origin+37.53,origin+37.75,level+.018,level,8.61,0x969493)
   deck(95,172,level-.008,level-.008,165,0xacaeb2)
 })
 // 駅の合成ではアルファが発光の強さ。外壁・広場を発光させない。
 const daylight={value:1}
 const material=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{daylight},
   vertexShader:'varying vec3 paint;void main(){paint=pow(color,vec3(2.2));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 paint;uniform float daylight;void main(){gl_FragColor=vec4(paint*daylight,0.);}'})
 const mesh=new T.Mesh(geometry,material)
 mesh.name='夢洲駅出口1・正面のE41と広場'
 mesh.onBeforeRender=()=>{daylight.value=1-.83*T.MathUtils.smoothstep(hour()??12,17.2,19.3)}
 // 空板の中心を保って拡張し、広場の奥へ。元の昼夜の色替えと上階の表示条件を引き継ぐ。
 sky.scale.set(1,36,24);sky.position.set(85,18.56*(1-36),0)
 upper.add(mesh)
 return ()=>{
   upper.remove(mesh);geometry.dispose();material.dispose()
   sky.scale.setScalar(1);sky.position.setScalar(0)
 }
}
