// 中庭の入口。24-10（152）、24-11（153）、24-8（026）のみ。
// 竣工時の屋根は残し、歩道に面する壁を点群の張り出しと扉の奥行きに合わせる。
import {along,at,buildPart,length,mix,rad,side,site,inside} from './wind-forms.js'
import {galleryPassage} from './gallery-front.js'
import {wallOnWalk} from './wind-street.js'
const shifted=new WeakSet()
function place(g,from,to,gate){
 const p=g.attributes.position,I=g.index.array,seen=new Uint8Array(p.count)
 for(let i=from*3;i<3*(to+1);i++){
  const k=I[i]
  if(seen[k])continue
  seen[k]=1
  const x=p.getX(k),z=p.getZ(k)
  if(gate){
   const u=-.332115*(x+616.288)+.943285*(z+626.227)
   const v=-.943285*(x+616.288)-.332115*(z+626.227)
   p.setX(k,-615.29812-.325918*u-.945444*v)
   p.setZ(k,-626.68567+.945444*u-.325918*v)
  }else{
   const [a,b]=along(x,z)
   // 街路側から中庭奥の既存屋根へ連続させ、奥側の接続は動かさない。
   const t=Math.max(0,Math.min(1,(10-a)/5,(b-38)/3,(85.7-b)/6))
   if(t>0)p.setXYZ(k,...site(a+.651*t,b-.952*t,p.getY(k)))
  }
 }
}
export function alignCourt(meshes,parent){
 const plain=meshes.find(m=>!m.userData.label&&m.geometry?.index?.count===4224)
 if(!plain||parent.geometry.index.count!==10536)return false
 for(const [g,gate,left,right] of [[plain.geometry,[94,163],[164,311],[314,544]],[parent.geometry,[306,423],[424,739],[1066,1520]]]){
  if(shifted.has(g))continue
  place(g,...gate,true)
  place(g,...left,false)
  place(g,...right,false)
  g.attributes.position.needsUpdate=true
  g.computeBoundingBox()
  g.computeBoundingSphere()
  shifted.add(g)
 }
 return true
}
const arc=(p,r,a,b,n)=>Array.from({length:n},(_,i)=>at(p,r,rad(a+(b-a)*i/(n-1))))
const leftDoor=[[-2.76,54.86],[.032,56.23]]
const rightDoor=[[-.47,73.167],[1.943,75.013]]
const frontLeft=[[-3.333,47.257],...arc([1.43,51.544],5.437,-139,-212,16),...leftDoor,[.41,56.57],[.897,56.637],[1.724,56.505],[1.912,56.07],[2.61,55.887],[3.436,56.12],[4.346,56.263],[5.15,56.937]]
const frontRight=[[-3.762,78.848],...arc([-.783,76.301],3.672,156,270,15),[-.55,72.669],...rightDoor,[2.32,74.942],[2.986,75.45]]
const behind=[[4.525,75.843],[4.21,74.17],[3.962,72.859],[3.986,71.732],[4.31,70.29],[4.902,69.35],[5.72,68.156]]
// 保持する側・裏面の裾を新しい正面と同じ変換で結ぶ。小さな入隅も保持。
const leftHull=[...frontLeft,
  [6.1082,55.7746],[6.5521,54.5588],[6.8126,53.2776],[6.9221,51.8192],[6.7119,50.6776],
  [7.1019,51.025],[7.6284,50.8311],[8.3353,50.3633],[8.885,49.6594],[9.2542,48.9248],
  [9.529,47.7893],[9.4829,46.6614],[9.1568,45.378],[8.6302,44.3588],[8.1404,43.4937],
  [7.5244,42.8622],[6.6473,42.2627],[5.7957,41.925],[4.8723,40.8837],[3.8707,40.2503],
  [2.6897,39.966],[1.3931,39.8779],[0.3638,40.082],[-0.9202,40.9186],[-1.7316,42.0062],
  [-2.2252,43.0606],[-2.4503,44.336],[-2.3578,45.4274],[-2.1677,46.0003]]
const rightHull=[...frontRight,
  [2.9821,75.6449],[3.0264,75.6491],[3.9906,76.6016],[4.626,77.5974],[4.7284,77.883],
  [4.9058,77.4986],[5.2892,77.2447],[5.426,77.2129],[5.6767,77.324],[5.1812,76.8533],
  [4.5244,75.8432],
  ...behind,[6.1667,68.1526],[7.3184,67.6193],[8.5025,67.5055],[9.6277,68.1219],[10.7562,68.9149],
  [11.7535,69.9729],[12.3947,71.0039],[12.9141,72.2987],[13.1425,73.8613],[12.9882,75.0919],
  [12.5613,76.4583],[11.8821,77.6136],[10.9042,78.5706],[9.7063,79.2731],[8.5549,79.3142],
  [8.9221,79.5674],[9.3888,80.565],[9.484,81.369],[9.4877,82.3146],[9.2055,83.3475],
  [8.3977,84.1995],[7.3029,85.1266],[6.0587,85.5657],[5.3724,85.6629],[4.4365,85.204],
  [4.1251,84.7491],[4.1892,84.0897],[3.6321,84.9677],[2.6161,86.1504],[1.5904,86.8974],
  [0.3133,87.3753],[-1.0384,87.4971],[-2.605,87.2891],[-3.5666,86.4909],[-4.3646,85.2729],
  [-4.7157,83.9973],[-4.836,82.6473],[-4.6501,81.0562],[-4.1106,79.4931]]
export function courtFront(x,z){
 // Kaze-01〜05。見学通路側だけを止め、柵内の地面や屋根の高さを変更しない。
 if(x< -581&&x> -640&&z< -668&&z> -720){
  const [a,d]=along(x,z),u=-a
  if(u>2.388&&u<68.36&&Math.abs(d-1.956-.00096*u)<.245)return false
  if(Math.abs(u-2.618)<.237&&d>1.76&&d<15.29)return false
  if(u>5.494&&u<9.699&&d>2.08&&d<2.572)return false
  if(u>29.1&&u<29.93&&d>2.059&&d<2.51)return false
 }
 if(wallOnWalk(x,z))return false
 const path=galleryPassage(x,z)
 if(path!==undefined)return path
 if(x< -635||x> -591||z< -654||z> -598)return
 const [a,b]=along(x,z)
 if(a< -5.55||a>13.6||b<39.5||b>87.9)return
 if(b<57.3&&inside(a,b,leftHull,.215)||b>67.1&&inside(a,b,rightHull,.247))return false
 // 古い壁が歩道を塞ぐ範囲に限って置き換え。中央と左右の他の棟は元の判定を維持。
 if(b<40.05||b>87.74)return
 if(b<61.37&&a<7.31||b>69.185&&a<6.98)return true
 if(a<5.9&&(a-.832)**2+(b-64.763)**2>14.91)return true
}
const iron=0x41414a,rock=0x393842,rim=0x777683,dark=0x181927
function buildRoofEdges(part,left,heights){
 const {bar,wall}=part
 function value(u){
  const i=Math.min(heights.length-2,Math.floor(u*(heights.length-1))),s=u*(heights.length-1)-i
  return heights[i]*(1-s)+heights[i+1]*s
 }
 function cage(p,q,y,h,j,offset){
  const n=length(p,q),r=side(p,q)
  const H=[h,j].map(z=>Math.min(y+.01,z-.104))
  const inward=left===frontLeft?-.127:.127
  const v=r(0,inward),w=r(n,inward)
  wall(p,q,-.019,H[0],rock,5,H[1],-.019,offset)
  wall(v,w,.001,H[0],0x20212b,0,H[1])
  bar(p,q,H[0]-.027,H[0]+.039,.056,rim,0,H[1]-H[0])
  bar(p,q,.004,.043,.043,iron)
  if(H[0]<h||H[1]<j){
   wall(v,w,H[0]-.01,h+.039,0x282936,0,j+.039,H[1]-.01)
   bar(p,q,h-.065,h-.008,.088,rim,0,j-h)
  }
  bar(r(0,-.029),r(0,.018),.015,H[0],.024,iron)
  return offset+n
 }
 let offset=0
 for(let i=1;i<left.length;i++){
  const p=left[i-1],q=left[i],h=value((i-1)/(left.length-1)),j=value(i/(left.length-1))
  const glass=p===leftDoor[0]||p===rightDoor[0]
  if(glass){glassDoor(part,p,q,h,j,p===leftDoor[0]);continue}
  const recessed=left===frontLeft&&i>=23
  if(recessed)wall(p,q,-.01,h,0x242534,1,j)
  else offset=cage(p,q,left===frontLeft?4.824:left===frontRight?3.672:4.17,h,j,offset)
 }
}
function glassDoor(part,p,q,h,j,street){
 const {wall,bar}=part,n=length(p,q),s=side(p,q)
 const v=(f,d=0)=>s(f*n,d)
 const H=street?2.263:2.61
 // 正面の四分割と上部の無地の垂れ壁。奥の扉は透過で見える範囲に合わせる。
 wall(p,q,H,h+.009,0x383844,1,j+.009,H)
 bar(v(0),v(1),H-.037,H+.05,.17,iron)
 bar(v(0),v(1),h-.074,h,.188,rim,0,j-h)
 for(const t of [0,1]){
  const u=v(t),w=v(t,-.183)
  wall(w,u,0,t?j:h,iron)
  bar(w,v(t,.031),.012,t?j:h,.083,rim)
 }
 for(let i=0;i<4;i++){
  const x=i/4,y=(i+1)/4
  wall(v(x,-.139),v(y,-.139),.015,H,i%2?0x444656:0x393e50,6)
  bar(v(x,-.089),v(x,-.179),.019,H,.058,0x151527)
  bar(v(x,-.092),v(y,-.092),.008,.064,.129,iron)
  if(street&&i===1)wall(v(x+.021,-.078),v(y-.038,-.078),.917,1.261,0xd8d5d3)
  if(street&&i===2)wall(v(x+.086,-.078),v(y-.03,-.078),1.069,1.281,0xdbd6cf)
  if(street&&i===0)wall(v(x+.005,-.124),v(y-.012,-.124),.016,.872,0x898f9b)
  if(street&&i===1)wall(v(x+.105,-.077),v(x+.212,-.077),1.344,1.471,0x5095ba)
 }
}

function signs(part){
 const {wall,bar,polygon}=part
 // 258-4 側の平面図。二色のまとまり、円と矩形、説明欄を分ける。
 const P=at([-.783,76.301],3.766,rad(244)),u=rad(154),p=at(P,.709,u+Math.PI),q=at(P,.709,u)
 const s=side(p,q)
 const rect=(x,y,w,h,col,d)=>wall(s(x,d),s(x+w,d),y,y+h,col)
 bar(p,q,1.006,1.668,.066,iron)
 rect(.091,1.069,1.036,.526,0xd2d6d7,.036)
 rect(1.133,1.064,.236,.527,0x4b5260,.037)
 for(const [x,y,w,h]of [[.158,1.38,.081,.127],[.174,1.223,.061,.096],[.292,1.253,.051,.063],[.371,1.352,.14,.037],[.516,1.462,.076,.069]]){
  rect(x,y,w,h,0x9eabb7,.037)
  rect(x+.008,y+.008,w-.016,h-.016,0xe5e6e2,.038)
 }
 for(const [a,b,r,c] of [[.897,1.466,.13,0x94b4ca],[.784,1.492,.074,0x9cb8cd],[.715,1.242,.104,0xd49eaa],[.821,1.29,.12,0xdeabb1],[.973,1.208,.083,0xabcb87],[.525,1.153,.076,0x355375]]){
  polygon(Array.from({length:14},(_,i)=>{
   const e=i*Math.PI/7
   return [...s(a+r*Math.cos(e),.043),b+r*Math.sin(e)]
  }),c)
 }
 // 隣の小さな白札を同じ平面に延ばすと壁から浮くため、円弧の次の網面に沿わせる。
 const id=14,r=side(frontRight[id],frontRight[id+1]),w=length(frontRight[id],frontRight[id+1])
 bar(r(w*.5-.136,-.02),r(w*.5+.136,-.02),1.226,1.379,.042,0xcecfd4)
 for(let i=0;i<3;i++)wall(r(w*.5-.096,-.042),r(w*.5+.071-i*.017,-.042),1.309-i*.024,1.318-i*.024,0x828896)
}
const name='風の広場から中庭へ・歩道の二つの蛇籠とガラス扉'
const cache=new WeakMap()
export function entranceEdges(parent,light,mat){
 if(parent.getObjectByName(name))return
 if(!cache.has(light)){
  const part=buildPart()
  buildRoofEdges(part,frontLeft,[6.439,5.87,5.5,5.17,4.75,4.43,4.19,4.06,4.1,4.31,4.84])
  buildRoofEdges(part,frontRight,[5.027,4.86,4.73,4.57,4.434,4.254,4.075,3.9,3.74,3.54,3.856])
  buildRoofEdges(part,behind,[4.952,4.67,4.40,4.364,4.401,4.547])
  signs(part)
  cache.set(light,part.mesh(mat,name))
 }
 const index=parent.geometry.index,I=index.array
 for(const [lo,hi]of [[527,548],[1165,1176],[1304,1331]])for(let k=3*lo;k<=hi*3;k+=3)I[k+1]=I[k+2]=I[k]
 index.needsUpdate=true
 parent.add(cache.get(light))
}
