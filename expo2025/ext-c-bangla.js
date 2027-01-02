// バングラデシュ館〔Bangladesh〕（36-1の西端）の戸口の左の刺しゅうの布と、右の看板の絵。元はどちらもぼやけた写真だった。
// 協会の360度実写57-0を正面に直し、明るさの段ごとの輪郭と面の色へ直した。写真は貼らない。
// 看板の上の海辺の絵は、軒の影が写真に写り込んでいるので、影の色を使わず形だけを描いた。英文、館名、説明の札の字は文字の担当（L）。
import * as T from './lib/three.module.min.js'
import {cloth,board,white} from './ext-c-bangla-data.js'
const line=[-206.2,-152.9],along=[.99687,.07901],out=[-.07901,.99687]
// [左, 右, 下, 上, 壁の基準線からの出]。布は元の写真の枠、看板は元の面の寸法。
export const panels={cloth:[.03,3.17,.02,3.09,.038],board:[8.603,11.674,.097,2.948,.034],sign:[11.77,12.56,1.07,1.57,.034]}
// 看板の右の小さな案内板。暗い板に、灰色の升目の図（57-0）。中の細かい印は読めないので描かない。
const plate=[[0,[[0,0],[1,0],[1,1],[0,1]],[.150,.155,.180]],[1,[[.34,.24],[.70,.24],[.70,.74],[.34,.74]],[.520,.540,.570]],...[.46,.58].map(x=>[2,[[x-.006,.24],[x+.006,.24],[x+.006,.74],[x-.006,.74]],[.300,.310,.340]]),[2,[[.34,.485],[.70,.485],[.70,.505],[.34,.505]],[.300,.310,.340]]]
const step=.0008
export function shapes(raw){
 const s=atob(raw),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i)
 const list=[],at=i=>b[i]|b[i+1]<<8
 for(let i=0;i<b.length;){
  const n=at(i),layer=b[i+2],color=[b[i+3],b[i+4],b[i+5]],P=[];i+=6
  for(let k=0;k<n;k++,i+=4)P.push(new T.Vector2(at(i)/65535,1-at(i+2)/65535))
  list.push({layer,color,P})
 }
 return list
}
// 布の白は今までの布の色のまま（色を決める資料が1種類しかないため）。絵は布の白との比で重ねる。
export const tone={cloth:c=>c.map((v,i)=>[.760,.705,.640][i]*(v/255/white[i])**.8),board:c=>c.map(v=>.93*(v/255)**.72)}
export function banglaPanels(parent,light){
 const pos=[],col=[],idx=[];let near=null
 for(const [name,raw]of Object.entries({sign:null,board,cloth})){
  const [l,r,b,t,d]=panels[name]
  const put=(P,layer,c)=>{
   if(T.ShapeUtils.area(P)<0)P=P.slice().reverse()
   const n=pos.length/3,o=d+layer*step
   for(const p of P){const u=l+(r-l)*p.x;pos.push(line[0]+along[0]*u+out[0]*o,b+(t-b)*p.y,line[1]+along[1]*u+out[1]*o);col.push(...c)}
   for(const [i,j,k]of T.ShapeUtils.triangulateShape(P,[]))idx.push(n+i,n+j,n+k)
  }
  if(!raw){for(const [k,P,c]of plate)put(P.map(p=>new T.Vector2(...p)),k,c);continue}
  put([[0,0],[1,0],[1,1],[0,1]].map(p=>new T.Vector2(...p)),0,tone[name](white.map(v=>v*255)))
  for(const s of shapes(raw))put(s.P,s.layer,tone[name](s.color))
  near??=idx.length // 案内板と看板まで
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>[out[0],0,out[1]][i%3]),3));g.setIndex(idx)
 const paint=light.material(5,null,[1,1,1],true);paint.side=T.DoubleSide
 const m=new T.Mesh(g,paint);m.name='バングラデシュ館の布と看板'
 // 布の細かい輪郭は90mより遠くでは描かない。後ろの面に同じ配色の布が塗ってある。
 m.onBeforeRender=(_,__,camera)=>g.setDrawRange(0,Math.hypot(camera.matrixWorld.elements[12]-line[0],camera.matrixWorld.elements[14]-line[1])>90?near:Infinity)
 parent.add(m);return m
}
