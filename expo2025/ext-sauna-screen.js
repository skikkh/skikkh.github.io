// 万博サウナ「太陽のつぼみ」（27群、L08）の外の幕。協会の360度実写 Kaze-42・43（287-3、288-3/4）。
// 正面の幕は灰色の布で、白い放射状の印と TAIYO TSUBOMI の文字。元の3Dは青くぼけた写りだった。
// 幕の形と高さは変えない。文字と印の位置は、幕の四隅に対する写真の比から。手前の白い台は写真1枚からの推定（誤差0.3m前後）。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'

const A=[-825.92,-421.11],W=5.8327,u=[-.83152,-.55549],n=[.55549,-.83152],H=3.02
const CLOTH=.67,SIDE=.43
let front,block
function draw(w,h,paint){
 const e=document.createElement('canvas');e.width=w;e.height=h
 const c=record(e);paint(c);c.textAlign='center'
 const t=new T.CanvasTexture(e);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 return t
}
function word(c,s,x,y,size,width,ink,weight=300,style=''){
 c.fillStyle=ink;c.textAlign='center';c.font=`${style} ${weight} ${size}px "Avenir Next","Century Gothic","Helvetica Neue",Arial,sans-serif`
 c.save();c.translate(x,y);c.scale(width/c.measureText(s).width,1);c.fillText(s,0,0);c.restore()
}
const face=()=>front??=draw(1024,532,c=>{
 const k=Math.round(255*CLOTH);c.fillStyle=`rgb(${k},${k},${k+1})`;c.fillRect(0,0,1024,532)
 // 布の縦の張りじわ
 for(let i=0;i<44;i++){c.fillStyle=`rgba(${i%2?255:0},${i%2?255:0},${i%2?255:0},.018)`;c.fillRect(i*23.7+7*Math.sin(i*2.1),0,9+6*Math.sin(i*1.3),532)}
 const x=480,y=208,R=152,r=47
 c.fillStyle='rgb(238,238,239)'
 for(let i=0;i<10;i++){
  const m=i/10*2*Math.PI,a=.205,b=.20
  c.beginPath();c.arc(x,y,R,m-a,m+a);c.arc(x,y,r,m+b,m-b,true);c.closePath();c.fill()
 }
 word(c,'TAIYO TSUBOMI',480,420,38,364,'rgb(236,236,237)');word(c,'EXPERIMENTAL SAUNA RITUAL',480,455,20,362,'rgb(236,236,237)',400)
})
const stand=()=>block??=draw(512,180,c=>{
 c.fillStyle='rgb(214,215,217)';c.fillRect(0,0,512,180)
 word(c,'MakMax',256,104,82,330,'rgb(38,78,140)',700,'italic');word(c,'TAIYO KOGYO CORP.',256,146,26,300,'rgb(92,96,104)',400)
})
function mesh(P,C,Q,V,material,name){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setAttribute('venue',new T.Uint8BufferAttribute(V,1))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,material);m.name=name;m.userData.group=27
 return m
}
// scene を渡すと、離れて見るときの軽い形も同じ色と印にそろえる。
export function saunaScreen(meshes,light,scene){
 const name='太陽のつぼみ 正面の幕'
 if(meshes.some(m=>m.name===name))return
 const F={P:[],C:[],Q:[],V:[]},S={P:[],C:[],Q:[],V:[]}
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==27||!scene&&m.userData.label!=='3-27-0')continue
  const cut=[],venue=g.attributes.venue
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   // 幕の区画。長手 a は正面の幕に沿い、奥行き d は手前が正。
   const q=t.map(([x,,z])=>[(x-A[0])*u[0]+(z-A[1])*u[1],(x-A[0])*n[0]+(z-A[1])*n[1]])
   if(!q.every(([a,d])=>a> -.4&&a<W+.4&&d<.3&&d> -15.6)||t.some(v=>v[1]>4.4))continue
   const e=t[1].map((v,k)=>v-t[0][k]),f=t[2].map((v,k)=>v-t[0][k])
   const x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0],l=Math.hypot(x,y,z)
   if(l<1e-6||Math.abs(y)>.3*l)continue
   const o=q.every(([,d])=>Math.abs(d)<.12)&&(x*n[0]+z*n[1])/l>.8?F:S,id=venue?.getX(I[i])||0
   t.forEach((v,k)=>{o.P.push(...v);o.C.push(...o===F?[1,1,1]:[SIDE,SIDE,SIDE+.005]);o.Q.push(q[k][0]/W,Math.max(0,v[1])/H);o.V.push(id)})
   cut.push(i)
  }
  if(cut.length){for(const i of cut)I[i+1]=I[i+2]=I[i];g.index.needsUpdate=true}
 }
 if(!F.P.length)return
 const add=[mesh(F.P,F.C,F.Q,F.V,follow(light.material(0,face(),undefined,false,true,27),face()),name)]
 if(S.P.length)add.push(mesh(S.P,S.C,S.Q,S.V,light.material(0,null,[1,1,1],true,true,27),'太陽のつぼみ 横の幕'))
 if(!scene){
  // 手前の白い台。
  const O=[-828.74,-426.69],L=1.8,D=.6,h=.63,id=F.V[0],B={P:[],C:[],Q:[],V:[]},R={P:[],C:[],Q:[],V:[]}
  const at=(a,y,d)=>[O[0]+a*u[0]-d*n[0],y,O[1]+a*u[1]-d*n[1]]
  const quad=(o,p,uv)=>{for(const k of [0,1,2,0,2,3]){o.P.push(...p[k]);o.C.push(...o===B?[1,1,1]:[.84,.843,.85]);o.Q.push(...uv?uv[k]:[0,0]);o.V.push(id)}}
  // 正面から見て左が a=0。
  quad(B,[at(L,0,0),at(0,0,0),at(0,h,0),at(L,h,0)].reverse(),[[1,0],[0,0],[0,1],[1,1]].reverse())
  quad(R,[at(0,0,0),at(0,0,D),at(0,h,D),at(0,h,0)].reverse());quad(R,[at(L,0,D),at(L,0,0),at(L,h,0),at(L,h,D)].reverse())
  quad(R,[at(0,0,D),at(L,0,D),at(L,h,D),at(0,h,D)].reverse());quad(R,[at(0,h,0),at(0,h,D),at(L,h,D),at(L,h,0)].reverse())
  add.push(mesh(B.P,B.C,B.Q,B.V,follow(light.material(0,stand(),undefined,false,true,27),stand()),'太陽のつぼみ 手前の台の文字'),mesh(R.P,R.C,R.Q,R.V,light.material(0,null,[1,1,1],true,true,27),'太陽のつぼみ 手前の台'))
 }
 for(const m of add){meshes.push(m);if(scene)scene.add(m)}
}
