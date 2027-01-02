// スペイン館の南側（裏）。「スペイン」の字の白い枠と足元の草の植え床、白い案内の板、道との境の縁、屋上の南端の機械置き場。
// 位置と大きさは大阪市の2025年の空中写真（昼）。草、白い枠、白い板は協会の360度実写362番（夕方）でも確認。
// 機械の高さは、362番の位置から屋根の縁の上に見えないことからの上限で、実測ではない。板の表の中身は読めないので描かない。
import * as T from './lib/three.module.min.js'
import {floorShape} from './ext-d-hill-rest.js'
import {tuft,within,near} from './ext-d-thai-yard.js'
import {mound,store,mul,gravelMaterial} from './ext-d-small-blocks.js'
import {field} from './ext-d-grass-field.js'
const A=-.9848864,B=-.1732015,x0=-42.77061,z0=-237.97895
const world=(u,y,v)=>[x0+A*u+B*v,y,z0-B*u+A*v]
const bed=[[-33.7,-184.15],[-28.45,-184.85],[-28.2,-180.35],[-33.15,-180.75]]
const white=[.80,.80,.79],stone=[.60,.60,.585],sand=[.50,.43,.35]
const box=(k,u0,u1,y0,y1,v0,v1,c,top=c)=>{
 const P=world
 k.quad(P(u0,y0,v0),P(u0,y1,v0),P(u1,y1,v0),P(u1,y0,v0),c,c);k.quad(P(u0,y0,v1),P(u1,y0,v1),P(u1,y1,v1),P(u0,y1,v1),c,c)
 k.quad(P(u1,y0,v1),P(u1,y0,v0),P(u1,y1,v0),P(u1,y1,v1),c,c);k.quad(P(u0,y0,v0),P(u0,y0,v1),P(u0,y1,v1),P(u0,y1,v0),c,c)
 k.quad(P(u0,y1,v1),P(u1,y1,v1),P(u1,y1,v0),P(u0,y1,v0),top,top)
}
// 枠4組の柱の横の位置。前の列と後ろの列を上でつなぐ（元の形の頂点から）
const gates=[-3.54,-2.637,-1.35,-.447]
function sign(k){
 const e=.005
 for(const u of gates){
  for(const v of [-56.246,-55.447])box(k,u-e,u+.15+e,0,2.68+e,v-e,v+.15+e,white)
  box(k,u-e,u+.15+e,2.53-e,2.68+e,-56.246+.15,-55.447,white)
 }
 // 白い案内の板。南の道に面する
 const c=[-31.7,-181.05],d=[.9972,.0743],n=[-.0743,.9972],h=1.75,P=(a,y,b)=>[c[0]+d[0]*a+n[0]*b,y,c[1]+d[1]*a+n[1]*b],w=.75,t=.12
 for(const s of [1,-1])k.quad(P(-w*s,0,t*s),P(w*s,0,t*s),P(w*s,h,t*s),P(-w*s,h,t*s),white,white),k.quad(P(w*s,0,t*s),P(w*s,0,-t*s),P(w*s,h,-t*s),P(w*s,h,t*s),white,white)
 k.quad(P(-w,h,t),P(w,h,t),P(w,h,-t),P(-w,h,-t),white,white)
}
// 屋上の機械置き場 [u, u, v, v, 高さ, 明るさ]
const units=[[-6.35,-1.6,-51.55,-49.6,.62,.80],[-4.6,-3.45,-49.35,-48.1,.55,.78],[3.65,4.55,-52.5,-51.65,.40,.80],[3.65,4.3,-48.15,-47.66,.5,.72],[-.35,.3,-51.6,-49.3,.38,.44],[1.5,2,-51.6,-50.5,.34,.42],[2.2,2.75,-50.3,-49.7,.38,.45],[3.65,4.1,-50.7,-49.5,.34,.42]]
function roof(k){
 const y=16.785,rim=[.70,.735,.75],dark=[.27,.28,.285]
 // 床と、まわりの低い立ち上がり
 k.quad(world(7.6,y+.02,-52.75),world(-7.25,y+.02,-52.75),world(-7.25,y+.02,-47.6),world(7.6,y+.02,-47.6),dark,dark)
 box(k,-7.5,7.85,y-.02,y+.30,-47.6,-47.25,rim);box(k,-7.5,7.85,y-.02,y+.30,-53,-52.75,rim)
 box(k,7.6,7.85,y-.02,y+.30,-52.75,-47.6,rim);box(k,-7.5,-7.25,y-.02,y+.30,-52.75,-47.6,rim)
 for(const [a,b,c,d,h,t] of units){box(k,a,b,y+.08,y+h,c,d,[t,t,t*.985]);box(k,a+.05,b-.05,y+.02,y+.08,c+.05,d-.05,[.2,.2,.2])}
}
// 道との境の縁。館の西どなりの前から東の車の出入口まで
function curb(k,ground){
 const E=x=>-181.3+.0745*(x+50),Y=(x,z)=>[x,ground(x,z)+.022,z]
 for(let x=-68.5;x<-14;x+=2){const X=Math.min(-14,x+2);k.quad(Y(x,E(x)+.15),Y(X,E(X)+.15),Y(X,E(X)),Y(x,E(x)),stone,stone)}
}
function plants(root,light,ground){
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const g=floorShape(bed,ground,.6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.014)
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*p.count).map((_,i)=>sand[i%3]),3))
 const earth=gravelMaterial(light);earth.polygonOffset=true;earth.polygonOffsetFactor=-4;earth.polygonOffsetUnits=-20
 earth.vertexShader=earth.vertexShader.replace(/\}\s*$/,'  gl_Position.z-=.009;\n}')
 const o=new T.Mesh(g,earth);o.name='スペイン館の裏の植え床・土';o.receiveShadow=true;root.add(o)
 let n=7321;const r=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296
 const dry=[],green=[],bush=[]
 for(let z=-184.7;z<-180.3;z+=.44)for(let x=-33.5;x<-28.1;x+=.44){const a=x+(r()-.5)*.34,c=z+(r()-.5)*.34,q=r(),s=.8+.45*r(),t=r()*6.283
  if(!within(bed,a,c)||near(bed,a,c)<.22||Math.abs(a+31.7)<.95&&Math.abs(c+181.05)<.3)continue
  ;(q<.47?dry:q<.95?green:bush).push([a,c,ground(a,c)+.02,s,t])}
 // 西の奥の角の、字の下端まで届く低木（362番で枠の左に重なる緑）
 const tall=[[-33.25,-183.15,.02,1,.4],[-32.95,-183.7,.02,.85,2.1]]
 const Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 const place=(w,h)=>([x,z,y,s,a],t)=>t.compose(at.set(x,y,z),Q.setFromAxisAngle(up,a),size.set(w*s,h*s,w*s))
 const shrub=(count,leafSize)=>[1,.34,.13].map(f=>{const k=store();mound(k,0,0,0,1,1,Math.round(count*f),77,[[.40,.48,.24],[.46,.52,.28],[.34,.42,.20],[.50,.53,.32]],leafSize/Math.sqrt(f));return k.geometry()})
 const grass=(...q)=>[0,1,2].map(lod=>tuft(...q,undefined,lod))
 field(root,'スペイン館の裏・枯れ色の草',grass(811,60,.016,.75,[[.58,.50,.28],[.52,.46,.25],[.45,.43,.22]]),leaf,dry,place(.56,.66),200)
 field(root,'スペイン館の裏・緑の草',grass(812,56,.018,.8,[[.38,.43,.17],[.46,.49,.21],[.50,.50,.25]]),leaf,green,place(.52,.60),200)
 field(root,'スペイン館の裏・低木',shrub(900,.17),leaf,bush,place(.32,.48),240)
 field(root,'スペイン館の裏・背の高い低木',shrub(1500,.13),leaf,tall,place(.55,1.55),240)
 root.userData.plants=[dry.length,green.length,bush.length,tall.length]
}
export function spainBack(scene,light,ground){
 const root=new T.Group();root.name='スペイン館の裏の植え床と屋上の機械置き場';scene.add(root)
 const m=light.material(0,null,[1,1,1],true);m.side=T.DoubleSide
 for(const [name,make] of [['スペイン館の裏・白い枠と板',sign],['スペイン館の屋上の機械置き場',roof]]){const k=store();make(k);const o=new T.Mesh(k.geometry(),m);o.name=name;o.castShadow=o.receiveShadow=true;root.add(o)}
 const k=store();curb(k,ground);const c=light.material(9,null,[1,1,1],true);c.side=T.DoubleSide;c.polygonOffset=true;c.polygonOffsetFactor=-4;c.polygonOffsetUnits=-20
 c.vertexShader=c.vertexShader.replace(/\}\s*$/,'  gl_Position.z-=.009;\n}')
 const o=new T.Mesh(k.geometry(),c);o.name='スペイン館の裏の道の縁';o.receiveShadow=true;root.add(o)
 plants(root,light,ground);root.updateMatrixWorld(true)
 return root
}
