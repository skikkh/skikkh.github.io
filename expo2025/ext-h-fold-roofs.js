// 中央南東の白い折板屋根3棟。3Dでは白い無地の平らな板だった。
// リング上の協会の360度実写 736-3・737-4: 山は棟から軒へ流れ、軒先がのこぎり形に見え、棟には幅約0.9mの平たい包みが通る。
// 山の間隔は折板の標準の0.5m、高さ0.15mとした（写真からは数えきれない）。各棟は [北の軒, 棟, 南の軒] の3線で、端点は会場の X,高さ,Z。
import * as T from './lib/three.module.min.js'
const roofs=[
 // ロボット＆モビリティステーションの西、軒の黒い棟（47群）
 {north:[[261.79,7.36,14.63],[296.86,7.36,25.05]],ridge:[[258.05,7.80,27.21],[293.12,7.80,37.63]],south:[[254.31,7.36,39.78],[289.38,7.36,50.20]]},
 // その南西の長い棟（47群）
 {north:[[174.69,7.63,33.93],[221.01,7.63,4.23]],ridge:[[180.94,8.23,43.67],[227.25,8.23,13.97]],south:[[187.19,7.63,53.41],[233.50,7.63,23.71]]},
 // アメリカ館の北の長い棟（19群）
 {north:[[101.33,7.56,-66.52],[160.74,7.56,-79.41]],ridge:[[104.07,7.90,-53.57],[163.55,7.90,-66.47]],south:[[106.80,7.56,-40.62],[166.35,7.56,-53.54]]}
]
const pitch=.5,rise=.15
// 1山の断面 [位置, 高さ]。谷、斜め、山、斜め。
const profile=[[0,0],[.14,0],[.235,1],[.365,1],[.46,0]]
export function foldRoofs(scene,light){
 const P=[],C=[],U=[],J=[]
 const put=(p,c,u,v)=>{P.push(...p);C.push(...c);U.push(u,v);return P.length/3-1}
 const quad=(a,b,c,d)=>J.push(a,b,c,b,d,c)
 const white=[.62,.637,.652],valley=[.45,.467,.484],dark=[.040,.043,.050]
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 for(const {north,ridge,south}of roofs)for(const [eave,flip]of[[north,false],[south,true]]){
  const l=Math.hypot(eave[1][0]-eave[0][0],eave[1][2]-eave[0][2]),n=Math.round(l/pitch)
  const out=[eave[0][0]-ridge[0][0],eave[0][2]-ridge[0][2]],w=Math.hypot(...out),nose=.22/w
  const at=(edge,t,h,over=0)=>{const [a,b]=edge;return [a[0]+(b[0]-a[0])*t+out[0]*over,a[1]+(b[1]-a[1])*t+h,a[2]+(b[2]-a[2])*t+out[1]*over]}
  let last
  for(let i=0;i<=n;i++)for(const [s,h]of profile){
   const t=(i+s/pitch)/n
   if(t>1.0001)break
   const tone=mix(valley,white,h),y=.03+rise*h
   const top=put(at(ridge,t,y),tone,3,0),low=put(at(eave,t,y,nose),tone,3,w),lip=put(at(eave,t,y-.012,nose),dark,1,0),foot=put(at(eave,t,-.06,nose*.6),dark,1,0)
   if(last){
    if(flip){quad(last[0],last[1],top,low);quad(last[2],last[3],lip,foot)}
    else{quad(top,low,last[0],last[1]);quad(lip,foot,last[2],last[3])}
   }
   last=[top,low,lip,foot]
  }
 }
 // 棟の包み。両肩を折って谷へ下ろす。
 for(const {north,ridge,south}of roofs){
  const o=[south[0][0]-north[0][0],south[0][2]-north[0][2]],w=Math.hypot(...o),d=[o[0]/w,o[1]/w]
  const row=ridge.map(([x,y,z])=>[[-.48,.10],[-.45,.21],[0,.235],[.45,.21],[.48,.10]].map(([s,h])=>put([x+d[0]*s,y+h,z+d[1]*s],[.86,.88,.90],1,0)))
  for(let i=1;i<5;i++)quad(row[0][i-1],row[0][i],row[1][i-1],row[1][i])
 }
 {
  const {north,ridge,south}=roofs[0],dx=ridge[1][0]-ridge[0][0],dz=ridge[1][2]-ridge[0][2],l=Math.hypot(dx,dz)
  for(const e of [0,1]){
   const s=(e?.09:-.09),line=[north[e],ridge[e],south[e]].map(([x,y,z])=>[x+dx/l*s,y,z+dz/l*s]),grey=[.36,.36,.365]
   const row=line.map(([x,y,z])=>[put([x,y+.22,z],grey,1,0),put([x,y-.27,z],grey,1,0),put([x-dx/l*s*2.4,y+.22,z-dz/l*s*2.4],grey,1,0)])
   for(let i=1;i<3;i++){quad(row[i-1][0],row[i-1][1],row[i][0],row[i][1]);quad(row[i-1][2],row[i-1][0],row[i][2],row[i][0])}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J);g.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true)
 m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('gloss=.168;',`
    // 山の上の留め具と、板の長手の重ね目。遠くでは平均へ戻す。
    if(U.x>2.){
      float far=smoothstep(.06,.5,fwidth(U.y));
      float clip=(1.-smoothstep(.018,.034+fwidth(U.y),abs(fract(U.y/1.9)-.5)*1.9))*(1.-far);
      base*=1.-.30*clip*smoothstep(.70,.78,base.g);
      base*=.95+.09*texture2D(grain,P.xz*.043).r;
    }
    gloss=.09;`)
 const mesh=new T.Mesh(g,m);mesh.name='中央南東の白い折板屋根';scene.add(mesh)
 // 離れると細かい山がちらつくため、元の屋根面の塗り分けへ渡す。
 return p=>{mesh.visible=roofs.some(({ridge:[a,b]})=>Math.hypot(p.x-(a[0]+b[0])/2,p.y-8,p.z-(a[2]+b[2])/2)<95)}
}
