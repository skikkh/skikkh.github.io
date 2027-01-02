// スペイン館の西の通路、階段の脇の細い植え込み、木の縦板、「スペイン」の字の植え床。
// 床の輪郭は大阪市の2025年の空中写真（昼）、点字ブロックと目地は協会の360度実写 RL-in30（朝）を真上からの図に直して測った。
// 植え込み、木の板、コンクリートの枡、白い枠は、リングの上から撮った昼の写真（ヘットギャラリー、スペイン館）と空中写真の両方で確認。株の位置と草の種類は近似。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {floorShape} from './ext-d-hill-rest.js'
import {tuft,within,near} from './ext-d-thai-yard.js'
import {mound,clump,store,mul,gravelMaterial} from './ext-d-small-blocks.js'
import {field} from './ext-d-grass-field.js'
const A=-.9848864,B=-.1732015,x0=-42.77061,z0=-237.97895
const world=(u,y,v)=>[x0+A*u+B*v,y,z0-B*u+A*v]
const path=[[-73.1,-293.52],[-69.3,-294.49],[-67.5,-289.95],[-65.9,-285.8],[-64.6,-282],[-64.2,-280.5],[-62.6,-275.8],[-61,-271],[-59.8,-266.8],[-58.4,-263.3],[-56.5,-260],[-55.3,-258.6],[-55.3,-256],[-57.5,-254.3],[-59.9,-253.4],[-59.3,-250.6],[-60.4,-250.6],[-61.5,-254],[-63,-259],[-64.8,-266],[-66.3,-272],[-68.5,-279],[-69.8,-283],[-70,-284.2],[-70.95,-287.2],[-72,-291.4]]
// 細い植え込み。東の縁は階段の張り出しの下まで
const strip=[[-64.2,-280.5],[-62.6,-275.8],[-61,-271],[-59.8,-266.8],[-58.4,-263.3],[-56.5,-260],[-55.3,-258.6],[-54.6,-258.8],[-54.7,-260.2],[-56,-263.2],[-57.3,-266.4],[-58.6,-269.8],[-59.8,-272.8],[-60.9,-275.9],[-62.25,-276.1]]
const cream=[.70,.668,.632],sand=[.56,.49,.405],pale=[.60,.60,.585],white=[.80,.80,.79]
const random=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
function floor(root,light,ground){
 const g=floorShape(path,ground,1.5),n=g.attributes.position.count
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*n).map((_,i)=>cream[i%3]),3))
 const m=accessMaterials(light).pavement
 // なめらかなコンクリート。薄いむらと、広い間隔の横の目地だけ
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float spAway=length(cameraPosition-P),spPixel=max(spAway*spAway*.0011/max(.4,cameraPosition.y-P.y),.003);
    base*=1.+(1.-smoothstep(4.,20.,spAway))*.07*(grit-.548)+.07*(texture2D(grain,mat2(.906,.423,-.423,.906)*P.xz*.047).g-.47);
    float spRow=(dot(P.xz,vec2(.23,.973))+298.35)/6.;float spCut=min(fract(spRow),1.-fract(spRow))*6.;
    base*=1.-.34*(1.-smoothstep(.003,.003+spPixel,spCut))*min(1.,.007/spPixel);`)
 m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-16
 const o=new T.Mesh(g,m);o.name='スペイン館の西の通路';o.receiveShadow=true;root.add(o)
}
// 視覚障害者誘導用の凸。線は4列、入口側に点の帯
function drain(root,light,ground){
 // リングの舗装との境の細い溝の蓋（RL-in30）。細い桟が並ぶ
 const k=store(),iron=[.36,.365,.375],hole=[.15,.15,.155],L=[[-73.1,-293.52],[-69.3,-294.49],[-50,-299.4]]
 for(let i=0;i<2;i++){const a=L[i],b=L[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/d,(b[1]-a[1])/d],V=(t,s,h)=>{const x=a[0]+e[0]*t-e[1]*s,z=a[1]+e[1]*t+e[0]*s;return [x,ground(x,z)+h,z]}
  const flat=(t,T0,s,S,h,c)=>k.quad(V(t,s,h),V(T0,s,h),V(T0,S,h),V(t,S,h),c,c)
  for(let t=0;t<d;t+=1){const q=Math.min(d,t+1);flat(t,q,-.06,.06,.015,hole);flat(t,q,-.075,-.055,.018,iron);flat(t,q,.055,.075,.018,iron)}
  for(let t=0;t<d;t+=.036)flat(t,t+.017,-.055,.055,.018,iron)}
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-5;m.polygonOffsetUnits=-26
 const g=k.geometry(),o=new T.Mesh(g,m),lod=new T.LOD();g.translate(61,0,296.5);lod.position.set(-61,0,-296.5);o.name=lod.name='スペイン館の前の溝の蓋';lod.addLevel(o,0,.04);lod.addLevel(new T.Object3D(),70,.04);root.add(lod)
}
function guide(root,light,ground){
 const k=store(),c=[.84,.85,.87],a=[-70.50,-292.52],d=[.262,.965],s=[.965,-.262]
 const bar=(p,L,w)=>{const e=[p[0]+d[0]*L,p[1]+d[1]*L],y=(q)=>ground(q[0],q[1])+.021,V=(q,t,h)=>[q[0]+s[0]*t,y(q)+h,q[1]+s[1]*t]
  k.quad(V(p,-w*.62,.004),V(e,-w*.62,.004),V(e,-w*.38,.0065),V(p,-w*.38,.0065),c,c);k.quad(V(p,-w*.38,.0065),V(e,-w*.38,.0065),V(e,w*.38,.0065),V(p,w*.38,.0065),c,c);k.quad(V(p,w*.38,.0065),V(e,w*.38,.0065),V(e,w*.62,.004),V(p,w*.62,.004),c,c)}
 for(let i=0;i<41;i++)for(let j=0;j<4;j++)bar([a[0]+d[0]*i*.3+s[0]*(j-1.5)*.075,a[1]+d[1]*i*.3+s[1]*(j-1.5)*.075],.282,.022)
 const dot=(x,z)=>{const y=ground(x,z)+.021;for(let i=0;i<8;i++){const p=i*.7854,q=p+.7854,f=(r,h,t)=>[x+Math.cos(t)*r,y+h,z+Math.sin(t)*r];k.quad(f(.0125,.003,p),f(.007,.007,p),f(.007,.007,q),f(.0125,.003,q),c,c);k.tri([x,y+.007,z],f(.007,.007,q),f(.007,.007,p),c)}}
 for(let i=0;i<32;i++)for(let j=0;j<5;j++)dot(-69.62-s[0]*i*.06+d[0]*j*.06,-293.42-s[1]*i*.06+d[1]*j*.06)
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)dot(-70.62+s[0]*(i-2)*.06+d[0]*j*.06,-292.86+s[1]*(i-2)*.06+d[1]*j*.06)
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-4;m.polygonOffsetUnits=-60
 const lod=new T.LOD(),g=k.geometry();g.translate(69,0,286);lod.position.set(-69,0,-286);lod.name='スペイン館の通路の誘導ブロック'
 const o=new T.Mesh(g,m);o.name=lod.name;lod.addLevel(o,0,.04);lod.addLevel(new T.Object3D(),48,.04);root.add(lod)
}
const box=(k,u0,u1,y0,y1,v0,v1,c,top=c)=>{
 const P=(u,y,v)=>world(u,y,v)
 k.quad(P(u0,y0,v1),P(u1,y0,v1),P(u1,y1,v1),P(u0,y1,v1),c,c);k.quad(P(u1,y0,v0),P(u0,y0,v0),P(u0,y1,v0),P(u1,y1,v0),c,c)
 k.quad(P(u1,y0,v1),P(u1,y0,v0),P(u1,y1,v0),P(u1,y1,v1),c,c);k.quad(P(u0,y0,v0),P(u0,y0,v1),P(u0,y1,v1),P(u0,y1,v0),c,c)
 k.quad(P(u0,y1,v1),P(u1,y1,v1),P(u1,y1,v0),P(u0,y1,v0),top,top)
}
// 階段の西の端。段に沿って傾く木の笠木と、約1mごとの縦の板
function timber(root,light,stairs){
 const k=store(),tones=[[.55,.375,.255],[.61,.42,.29],[.49,.33,.225]],r=random(311)
 const edge=stairs.filter(s=>s[2]<40&&s[2]>19.1).sort((a,b)=>b[2]-a[2]).map(s=>[s[1],s[3],s[2]])
 const at=v=>{let i=edge.findIndex(e=>e[2]<=v);if(i<0)i=edge.length-1;if(i<1)i=1;const a=edge[i-1],b=edge[i],t=Math.min(1,Math.max(0,(a[2]-v)/(a[2]-b[2])));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
 for(let v=39.2;v>19.4;v-=.5){
  const w=Math.max(19.3,v-.5),[u,h]=at(v),[p,q]=at(w),c=tones[Math.floor(r()*3)],f=(e,y,z)=>world(e,y,z)
  k.quad(f(u+.035,h-.30,v),f(p+.035,q-.30,w),f(p+.035,q-.03,w),f(u+.035,h-.03,v),c,c)
  k.quad(f(u+.035,h-.03,v),f(p+.035,q-.03,w),f(p-.05,q-.03,w),f(u-.05,h-.03,v),mul(c,1.1),mul(c,1.1))
  k.quad(f(u-.05,h-.30,v),f(p-.05,q-.30,w),f(p+.035,q-.30,w),f(u+.035,h-.30,v),mul(c,.7),mul(c,.7))
 }
 for(let v=38.9;v>19.4;v-=1){const [u,h]=at(v),c=tones[Math.floor(r()*3)];box(k,u-.62,u+.02,-.02,h-.25,v-.11,v+.11,c)}
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(k.geometry(),m);o.name='スペイン館の階段の西の木の板';o.castShadow=o.receiveShadow=true;root.add(o)
}
// 字の植え床。東西とも、元の段の上に淡い灰色のコンクリートの縁と砂色の土を重ねる
// [内側の端, 外側の端（手前）, 外側の端（奥）, 奥, 手前, 天端, 下端, 外側の向き]
const tiers=[[5.19,14.04,13.58,45.26,47.26,.54,-.03,1],[5.19,13.58,13.12,43.26,45.26,.89,.54,1],[6.39,13.12,12.61,41.01,43.26,1.19,.89,1],
 [-7.6,-16.55,-16.39,45.26,47.26,.54,-.03,-1],[-7.6,-16.39,-16.23,43.26,45.26,.89,.54,-1],[-8.8,-16.23,-16.06,41.01,43.26,1.20,.89,-1]]
// 字を支える門形の枠 [横の位置, 上端]
const gates=[[7.65,3.45],[8.55,3.45],[9.84,3.45],[10.74,3.45],[-14.29,3.40],[-13.29,3.40],[-12.65,4.55],[-11.75,4.55],[-10.68,4.55],[-9.63,4.55]]
function terraces(root,light){
 const k=store(),soil=store(),w=.15,rise=.045,P=world
 for(const [a,b,c,v0,v1,y,low,s] of tiers){
  const Y=y+rise,out=v=>c+(b-c)*(v-v0)/(v1-v0)+.012*s,V=v1+.012
  const O=[[a,V],[out(V),V],[out(v0),v0]],I=[[a,V-w],[out(V-w)-w*s,V-w],[out(v0)-w*s,v0]]
  for(let i=0;i<2;i++){const [p,q,m,t]=[O[i],O[i+1],I[i+1],I[i]]
   k.quad(P(p[0],low,p[1]),P(q[0],low,q[1]),P(q[0],Y,q[1]),P(p[0],Y,p[1]),pale,pale)
   k.quad(P(p[0],Y,p[1]),P(q[0],Y,q[1]),P(m[0],Y,m[1]),P(t[0],Y,t[1]),mul(pale,1.05),mul(pale,1.05))
   k.quad(P(t[0],y,t[1]),P(t[0],Y,t[1]),P(m[0],Y,m[1]),P(m[0],y,m[1]),mul(pale,.9),mul(pale,.9))}
  soil.quad(P(a,y+.012,V-w),P(out(V-w)-w*s,y+.012,V-w),P(out(v0)-w*s,y+.012,v0),P(a,y+.012,v0),sand,sand)
 }
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const add=(k,name,mat)=>{const o=new T.Mesh(k.geometry(),mat);o.name=name;o.castShadow=o.receiveShadow=true;root.add(o)}
 add(k,'スペイン館の字の植え床・縁',m);add(soil,'スペイン館の字の植え床・土',gravelMaterial(light))
 const f=store()
 for(const [u,h] of gates){const v=u<0?.06:0
  box(f,u-.004,u+.154,.89,h+.004,43.726+v,43.884+v,white);box(f,u-.004,u+.154,.89,h+.004,44.526+v,44.684+v,white);box(f,u-.004,u+.154,h-.154,h+.004,43.884+v,44.526+v,white)}
 add(f,'スペイン館の字の枠',m)
}
// 前庭の長椅子4台は階段と同じ淡い青緑（元は橙色の木）。487番（朝）とヘットギャラリーの昼の写真で確認。位置と大きさは元のまま
const benches=[[-63.94,-287.97,-59.85,-288.18,.41],[-62.39,-283.56,-58.29,-283.78,.59],[-42.06,-287.13,-37.96,-287.35,.59],[-41.85,-291.85,-37.75,-292.07,.41]]
function furniture(root,light){
 const k=store(),teal=[.535,.625,.61],g=.008
 for(const [x,z,X,Z,h] of benches){ // 対角の2点と、長い辺の向き（元の形から）
  const cx=(x+X)/2,cz=(z+Z)/2,e=[.985,-.173],f=[.173,.985],P=(a,y,b)=>[cx+e[0]*a+f[0]*b,y,cz+e[1]*a+f[1]*b],l=2.036+g,w=.25+g,H=h+g
  k.quad(P(-l,-.01,w),P(l,-.01,w),P(l,H,w),P(-l,H,w),teal,teal);k.quad(P(l,-.01,-w),P(-l,-.01,-w),P(-l,H,-w),P(l,H,-w),teal,teal)
  k.quad(P(l,-.01,w),P(l,-.01,-w),P(l,H,-w),P(l,H,w),teal,teal);k.quad(P(-l,-.01,-w),P(-l,-.01,w),P(-l,H,w),P(-l,H,-w),teal,teal)
  k.quad(P(-l,H,w),P(l,H,w),P(l,H,-w),P(-l,H,-w),mul(teal,1.04),mul(teal,1.04))
 }
 // 館内の案内の板。橙がかった黄色で、小口は濃い灰色（RL-in30、ヘットギャラリーの昼の写真、空中写真）。字は小さくて読めないので描かない
 const yellow=[.93,.60,.10],dark=[.22,.21,.20],half=[[.62,-.01],[.92,.0],[1.10,.2],[1.225,.51],[1.262,.83],[1.225,1.16],[1.10,1.46],[.90,1.73],[.64,1.93],[.33,2.06],[0,2.10]]
 const ring=[...half.slice(1),...half.slice(1,-1).reverse().map(([a,y])=>[-a,y])],e=[.564,.826],n=[.826,-.564],P=(a,y,b)=>[-68.64+e[0]*a+n[0]*(b-.022),y,-281.95+e[1]*a+n[1]*(b-.022)]
 ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];for(const b of [-.038,.038])k.tri(P(0,.9,b),P(p[0],p[1],b),P(q[0],q[1],b),yellow);k.quad(P(p[0],p[1],-.038),P(p[0],p[1],.038),P(q[0],q[1],.038),P(q[0],q[1],-.038),dark,dark)})
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(k.geometry(),m);o.name='スペイン館の長椅子と案内の板';o.castShadow=o.receiveShadow=true;root.add(o)
}
function plants(root,light,ground){
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const g=floorShape(strip,ground,.6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.014)
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*p.count).map((_,i)=>sand[i%3]),3))
 const earth=gravelMaterial(light);earth.polygonOffset=true;earth.polygonOffsetFactor=-4;earth.polygonOffsetUnits=-20
 const o=new T.Mesh(g,earth);o.name='スペイン館の脇の植え込み・土';o.receiveShadow=true;root.add(o)
 const r=random(5150),dry=[],green=[],bush=[],low=[]
 const put=(x,y,z)=>{const q=r(),e=[x,y,z,.8+.45*r(),r()*6.283];(q<.36?dry:q<.68?green:q<.88?bush:low).push(e)}
 for(let z=-281;z<-258;z+=.52)for(let x=-65;x<-54;x+=.52){const a=x+(r()-.5)*.4,c=z+(r()-.5)*.4;if(within(strip,a,c)&&near(strip,a,c)>.2&&r()<.82)put(a,ground(a,c)+.02,c)}
 for(const [a,b,c,v0,v1,y,,s] of tiers)for(let v=v0+.4;v<v1-.35;v+=.55)for(let e=.4;e<Math.abs(c-a)-.4;e+=.55){const u=a+e*s
  const p=u+(r()-.5)*.4,q=v+(r()-.5)*.3;if(r()<.72){const w=world(p,y+.012,q);put(...w)}}
 const Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 const place=(w,h)=>([x,z,y,s,a],t)=>t.compose(at.set(x,y,z),Q.setFromAxisAngle(up,a),size.set(w*s,h*s,w*s))
 const lists=l=>l.map(([x,y,z,s,a])=>[x,z,y,s,a])
 const shrub=(kind,count,leafSize)=>[1,.34,.13].map((f,i)=>{const k=store(),n=Math.round(count*f),l=leafSize/Math.sqrt(f)
  if(kind)mound(k,0,0,0,1,1,n,77,[[.36,.46,.29],[.42,.50,.33],[.30,.40,.24],[.48,.52,.38]],l);else mound(k,0,0,0,1,1,n,91,[[.40,.51,.20],[.47,.56,.24],[.34,.45,.17]],l);return k.geometry()})
 const grass=(...q)=>[0,1,2].map(lod=>tuft(...q,undefined,lod))
 field(root,'スペイン館の脇・枯れ色の草',grass(811,60,.016,.75,[[.50,.40,.24],[.44,.36,.21],[.38,.35,.19]]),leaf,lists(dry),place(.62,.86),200)
 field(root,'スペイン館の脇・緑の草',grass(812,56,.018,.8,[[.21,.30,.12],[.27,.36,.15],[.33,.38,.19]]),leaf,lists(green),place(.56,.76),200)
 field(root,'スペイン館の脇・低木',shrub(1,900,.17),leaf,lists(bush),place(.34,.55),240)
 field(root,'スペイン館の脇・低い株',shrub(0,620,.16),leaf,lists(low),place(.30,.34),200)
 root.userData.plants=[dry.length,green.length,bush.length,low.length]
}
export function spainPath(scene,light,ground,stairs){
 const root=new T.Group();root.name='スペイン館の西の通路と植え込み';scene.add(root)
 floor(root,light,ground);drain(root,light,ground);furniture(root,light);guide(root,light,ground);timber(root,light,stairs);terraces(root,light);plants(root,light,ground)
 root.updateMatrixWorld(true)
 return root
}
