// E02　GBRC No-008 図2の座標と南口点群の局所座標。単位 m。
import {deckRise} from './osaka-visit.js'
import * as T from './lib/three.module.min.js'
import {air,shade} from './light.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0)
const X=V(1,0,0),Z=V(0,0,1),tau=Math.PI*2
const mix=(a,b,t)=>a.clone().lerp(b,t),up=(a,h)=>a.clone().addScaledVector(Y,h)
const set=(a,h)=>a.clone().setY(h),dir=(a,b)=>b.clone().sub(a).normalize()
const room=(x,y,z)=>V(312.227273+.19103339*x-.057263608*z,y,-281.183357+.056551896*x+.191657639*z)
const O=V(337.88,0,-185.15),D=V(14.74,0,9.01).normalize(),F=V(-D.z,0,D.x)
const E=(u,y,v)=>set(O,y).addScaledVector(D,u).addScaledVector(F,v)
const local=p=>[(p.x-O.x)*D.x+(p.z-O.z)*D.z,(p.x-O.x)*F.x+(p.z-O.z)*F.z]
const wood=1,metal=2,lit=3,tile=4,core=5,brushed=6,white=0xeeeae4,grey=0x8c9093
const cypress=0xbb7641,lightWood=0xf2bc82,steel=0x949898,black=0x342e2b
const left=v=>-.20-.118*v-.0197*v*v
// 図2 (246,234),(314,217),(290,311) に一番近い既存の下弦材に柱心を合わせる。
// 順に (1053–1058), (1042–1261), (1013–1208)。平面補正は 7,109,3mm。
const spirals=[[345.8262,-222.4287,15.4404],[359.8174,-221.9404,18.3878],[349.8209,-205.1766,18.4278]]
const clamp=T.MathUtils.clamp

export function surface(light,glass=false){
 const shared=`varying vec3 P,C;
 varying vec2 S;
 `
 const m=new T.ShaderMaterial({
   uniforms:{...light.uniforms},side:T.DoubleSide,vertexColors:true,allowOverride:!glass,
   transparent:glass,depthWrite:!glass,
   vertexShader:shared+`
   void main(){
     P=position;C=color;S=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:shared+air+shade+`
   uniform float captureFloor;
   float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float grain(vec2 p){
     vec2 a=fract(p),i=floor(p);a=a*a*(3.-2.*a);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),a.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),a.x),a.y);
   }
   float line(float x,float w){
     float q=max(.0001,fwidth(x));
     return min(1.,2.*w/q)*clamp((w-abs(fract(x+.5)-.5))/q+.5,0.,1.);
   }
   void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
     float grazing=pow(clamp(1.-abs(dot(v,n)),0.,1.),3.);
     float dark=clamp(max(night,after),0.,1.);
     float d=length(cameraPosition-P);
     float front=dot(P.xz-vec2(337.88,-185.15),vec2(-.52154,.85321));
     float inside=1.-smoothstep(-2.,.5,front);
     float hall=smoothstep(-17.,-13.,front)*inside;
     vec3 day=mix(vec3(1.,1.,1.04),vec3(1.07,.84,.71),dusk);
     float facing=.72+.17*max(n.y,0.)+.063*abs(n.z);
     vec3 energy=day*facing;
     if(dark<.998&&dot(n,sun)>.0&&hall<.98){
       float sunlit=lightAt(P,n)*(1.-hall);
       energy+=vec3(.416,.38,.342)*sunlit*dot(n,sun);
     }
     energy*=1.-.24*hall;
     vec3 lamp=mix(vec3(.61,.432,.31),vec3(.87,.67,.497),inside);
     lamp+=vec3(.25,.18,.105)*exp(-2.*abs(P.y-.19));
     energy=mix(energy,lamp*(.77+.32*max(n.y,0.)),dark);
     float mode=floor(S.x+.5);
     vec3 col=C;
     if(mode==1.||mode==5.){
       float u=S.y;
       float g=grain(vec2(u*18.,P.y*1.13));
       float y=u+.012*g;
       float b=grain(vec2(y*137.,P.y*3.84));
       float fine=1.-smoothstep(7.,18.,d);
       float seam=line(u/.145,.009);
       col*=.957+.11*(g-.5)+.084*(b-.5)*fine-.32*seam;
       if(mode==1.)col*=1.-.28*line(P.y/2.96,.0019);
       energy+=vec3(.068,.048,.03)*grazing;
     }else if(mode==7.){
       col*=.98-.42*line((S.y-.017)/.06159,.065);
     }else if(mode==2.||mode==6.){
       float l=pow(max(0.,1.-abs(r.y-.24)),7.);
       energy+=vec3(.46,.54,.66)*(.42*grazing+.41*l);
       if(mode==6.)col*=.91+.15*grain(vec2(P.y*530.,(P.x+P.z)*15.));
     }else if(mode==4.){
       vec2 grid=vec2(dot(P.xz,vec2(.958,.285)),dot(P.xz,vec2(-.285,.958)))/1.8;
       col*=1.-.23*max(line(grid.x,.0009),line(grid.y,.0009));
       col*=.933+.127*grain(P.xz*156.)*(1.-smoothstep(4.,18.,d));
       energy+=vec3(.12,.115,.11)*grazing;
     }
     vec3 rgb=col*energy;
     if(mode==3.)rgb=C*(.98+.17*dark);
     ${glass?`
     vec3 reflectedSky=mix(atmosphere(r),vec3(.102,.116,.193),dark*.24);
     vec3 shine=mix(vec3(.235,.205,.178),reflectedSky,smoothstep(-.1,.16,r.y));
     rgb=mix(col*energy,shine,.34+.52*grazing);
     gl_FragColor=vec4(haze(rgb,P),clamp(S.y+.42*grazing,.05,.88));`:`gl_FragColor=vec4(haze(rgb,P),1.);`}
   }`})
 m.forceSinglePass=true
 m.userData.osakaEntry=glass?8:7
 return m
}
export function batch(){
 let raise
 function elevation(fn){raise=fn}
 const pos=[],colors=[],uv=[],index=[]
 function pt(p,c,k=0,s=0){
   colors.push(c>>16&255,c>>8&255,c&255)
   uv.push(k,s)
   return pos.push(p.x,raise?p.y+raise(p):p.y,p.z)/3-1
 }
 function face(a,b,c,d){index.push(a,b,c,a,c,d)}
 function quad(a,b,c,d,color,k=0,u=0,v=u){
   face(pt(a,color,k,u),pt(b,color,k,v),pt(c,color,k,v),pt(d,color,k,u))
 }
 function sheet(a,b,lo,hi,color,k=0,u=0,v=u){
   quad(set(a,lo),set(b,lo),set(b,hi),set(a,hi),color,k,u,v)
 }
 function cube(p,u,y,w,c,k){
   const t=pos.length/3
   for(let i=0;i<8;i++)pt(p.clone().addScaledVector(u,i&1?.5:-.5).addScaledVector(y,i&2?.5:-.5).addScaledVector(w,i&4?.5:-.5),c,k)
   for(const [a,b,c,d]of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])face(t+a,t+b,t+c,t+d)
 }
 function beam(a,b,width,depth,col,k=metal){
   const l=b.clone().sub(a),u=l.clone().cross(Y).normalize()
   cube(mix(a,b,.5),l,V(0,width,0),u.multiplyScalar(depth),col,k)
 }
 function rod(a,b,r,c,k=metal,n=6,r2=r){
   const axis=dir(a,b),u=axis.clone().cross(Math.abs(axis.y)>.92?X:Y).normalize(),v=axis.clone().cross(u)
   const first=pos.length/3
   for(let i=0;i<n;i++){
     const t=i*tau/n,d=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
     pt(a.clone().addScaledVector(d,r),c,k)
     pt(b.clone().addScaledVector(d,r2),c,k)
     const j=first+2*i,q=first+2*((i+1)%n)
     face(j,q,q+1,j+1)
     if(i&&i<n-1)index.push(first,q,j,first+1,j+1,q+1)
   }
 }
 function build(parent,m,name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index);g.computeBoundingSphere()
   const o=new T.Mesh(g,m);o.name=name;parent.add(o);return o
 }
 return {pt,face,quad,sheet,cube,beam,rod,index,build,elevation}
}
// 切り文字。読めた行の輪郭だけを三角形化し、側面と裏面を閉じる。
export function lettering(B,row,project,size,thickness,color,k=metal,spacing=5){
 let s=0
 for(const [w,loops]of row){
   if(loops.length){
     const paths=loops.map(line=>line.map(([x,y])=>new T.Vector2(x,y)))
     const tris=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1)),back=[],front=[]
     for(const path of paths){
       const j=back.length
       for(const p of path){
         const a=(s+p.x)*size,b=-p.y*size
         back.push(B.pt(project(a,b,0),0x756f63,metal))
         front.push(B.pt(project(a,b,thickness),color,k))
       }
       for(let i=0;i<path.length;i++){
         const a=j+i,b=j+(i+1)%path.length
         B.face(back[a],back[b],front[b],front[a])
       }
     }
     for(const [a,b,c]of tris)B.index.push(front[a],front[b],front[c],back[c],back[b],back[a])
   }
   s+=w+spacing
 }
}

function side(v,h,offset=0){return E(left(v)+offset,h,v)}
export function box(B,p,d,w,h,t,c,k=metal){
 const n=V(-d.z,0,d.x)
 B.cube(p,d.clone().multiplyScalar(w),V(0,h,0),n.multiplyScalar(t),c,k)
}
const screenEnd=[E(-4.397,0,11.19),E(-2.324,0,14.694)]
function exterior(B,G,words){
 const rim=0xdedbd3
 // 点群20〜37層の白い袖壁と、内覧会の二つの視点で一致する床の4本の線。
 B.beam(set(screenEnd[0],1.44),set(screenEnd[1],1.44),2.88,.129,0xd1c9bb,0)
 for(const du of [-.111,-.037,.037,.111]){
   const at=v=>E(.865+.335*v+du,.004,v)
   B.beam(at(.18),at(16.07),.008,.031,0x897551,brushed)
 }
 // 基準点・欄間・戸の位置は点群17〜50層と内覧会12.01・18.00秒。
 const sidePart=(a,b,h)=>{
   const N=Math.ceil((b-a)/.145)
   for(let j=0;j<N;j++){
     const l=a+(b-a)*j/N,r=a+(b-a)*(j+1)/N
     B.sheet(side(l,0),side(r,0),h,11.77,cypress,wood,l,r)
   }
 }
 sidePart(0,7.21,0);sidePart(7.21,8.14,3.46)
 const tie=E(-2.13184,0,8.11257)
 B.sheet(side(8.14,0),tie,0,11.77,cypress,wood,8.14,8.46)
 B.sheet(side(0,0),E(0,0,0),0,11.77,cypress,wood,-.2,0)
 B.quad(side(0,11.77),side(8.14,11.77),set(tie,11.77),E(0,11.77,0),0xaaa499)
 const a=side(7.21,0),b=side(8.14,0),d=dir(a,b)
 B.sheet(a,b,0,3.46,0x343839,metal)
 for(const x of [a,b])box(B,set(x,1.746),d,.063,3.49,.073,rim)
 B.beam(set(a,3.453),set(b,3.453),.074,.075,rim)
 const handle=mix(a,b,.24).addScaledVector(V(-d.z,0,d.x),-.07)
 B.rod(set(handle,1.05),set(handle,1.29),.017,steel)
 for(const y of [1.05,1.29])B.rod(set(handle,y),set(mix(a,b,.24),y),.014,steel)
 for(const [i,row] of words.slice(2).entries()){
   const y=[4.82,4.33,3.84,3.29][i]
   lettering(B,row,(x,h,w)=>side(5.56-x,y+h,w-.008),i===3?.00204:.00264,.048,0xf7f4ec,lit,6)
 }
 // 竣工写真の庇、開いた2枚と固定ガラス。透過部の奥に旧壁は残さない。
 const beam=(x,y,v,w,h,t,c,k)=>box(B,E(x,y,v),D,w,h,t,c,k)
 const cols=[-.135,1.315,2.925,4.467,5.953]
 for(const x of cols)beam(x,4.253,.009,.052,1.196,.014,0x736f63,brushed)
 for(const h of [3.793,4.819])beam(2.91,h,.044,6.078,.02,.043,0x798073,metal)
 for(const x of cols){
   beam(x,4.266,.105,.078,1.298,.167,rim)
   if(x<4||x>5)beam(x,1.788,.107,.099,3.576,.162,rim)
 }
 for(const y of [3.663,4.89])beam(2.914,y,.105,6.179,y>4?.084:.239,.184,rim)
 for(let j=1;j<cols.length;j++){
   const l=cols[j-1],r=cols[j]
   G.sheet(E(l,0,.075),E(r,0,.075),3.756,4.892,0x829286,0,.37)
   if(j<=2)G.sheet(E(l,0,.078),E(r,0,.078),.03,3.61,0x65716f,0,.24)
 }
 beam(2.936,.012,.084,6.16,.021,.186,grey)
 beam(1.4,.087,.106,3.01,.129,.094,rim)
 for(const [x,dx]of [[2.989,-.159],[5.91,.27]]){
   const p=E(x,0,.171),q=E(x+dx,0,1.633)
   const u=dir(p,q),normal=V(-u.z,0,u.x)
   for(const h of [.107,3.472])B.beam(set(p,h),set(q,h),.122,.075,rim)
   for(const v of [p,q])box(B,set(v,1.798),u,.074,3.451,.075,rim)
   G.sheet(p,q,.109,3.46,0x9faea4,0,.193)
   for(const h of [.327,1.786,3.154]){
     B.rod(set(p,h-.086),set(p,h+.086),.049,0xc5c6c3,brushed,9)
     B.rod(set(p,h+.081),set(p,h+.092),.052,0x696b68,metal,9)
   }
   const start=mix(p,q,.187),end=E(x+.297,3.557,.142)
   box(B,set(start,3.462),u,.393,.066,.104,0xb8b6af,brushed)
   B.rod(set(start,3.501),end,.011,0x999795,metal)
   for(const h of [.166,3.402])B.beam(set(p,h),set(q,h),.012,.079,0x969891)
   B.rod(set(q,.064),set(q,.152),.018,0x8c8983,metal,6)
   for(const side of [-1,1]){
     const m=mix(p,q,.842),a=m.clone().addScaledVector(normal,.081*side)
     B.rod(set(a,.82),set(a,1.48),.018,steel,brushed,9)
     for(const y of [.864,1.433])B.rod(set(m,y),set(a,y),.014,steel)
   }
 }
 beam(2.904,5.562,.815,7.057,.126,1.743,0xb98b64)
 beam(2.904,5.509,1.661,7.063,.067,.042,0xd3b695)
 for(let j=0;j<44;j++)beam(-.561+j*.161,5.494,.811,.004,.009,1.642,0x805d44)
 for(const x of [1.31,4.47]){
   B.rod(E(x,5.48,.776),E(x,5.506,.776),.067,0x938778,metal,10)
   B.rod(E(x,5.478,.776),E(x,5.482,.776),.053,0xfff0d2,lit,10)
 }
 B.sheet(E(-.13,0,0),E(5.99,0,0),4.921,5.548,cypress,wood,0,6.12)
 B.sheet(E(-.13,0,0),E(5.99,0,0),5.59,11.77,0x707c78,metal)
 for(let j=0;j<=4;j++)beam(-.095+j*1.512,8.654,.046,.058,6.20,.125,0x4d4944)
 for(const y of [6.09,7.024,7.411,11.71])beam(2.914,y,.066,6.09,.049,.113,0x494745)
 B.sheet(E(5.99,0,0),E(7.189,0,0),0,11.77,cypress,wood,5.99,7.189)
 // 水盤側。奥の低い透過帯・縦方立・上のガラスを分ける。
 B.sheet(E(7.189,0,-.314),E(17.276,0,-.314),4.214,11.76,0x83978a,metal)
 B.sheet(E(17.276,0,-.314),E(17.276,0,0),0,11.77,cypress)
 B.sheet(E(7.189,0,-.314),E(7.189,0,0),0,11.77,cypress)
 B.quad(E(7.189,11.76,-.314),E(17.276,11.76,-.314),E(17.276,11.77,0),E(7.189,11.77,0),0x999084)
 for(let i=0;i<=6;i++){
   const x=7.189+1.6811*i
   beam(x,5.88,.027,.078,11.76,.179,0x302f2c)
   if(i===6)continue
   for(const [h,t,col,opacity]of [[.08,1.78,0x8f947d,.322],[1.78,11.76,0x8aab9a,.56]]){
     G.sheet(E(x,0,-.036),E(x+1.6811,0,-.036),h,t,col,0,opacity)
   }
 }
 for(const h of [.116,1.779,5.909,11.71])beam(12.23,h,.034,10.07,.063,.148,black)
 const a1=E(5.951,0,.001),a2=E(7.355,0,2.067),a3=E(7.892,0,1.76),a4=E(6.736,0,-.115)
 let u=0
 for(const [p,q]of [[a1,a2],[a2,a3],[a3,a4]]){
   const next=u+p.distanceTo(q)
   B.sheet(p,q,0,11.77,cypress,wood,u,next)
   B.beam(set(p,.083),set(q,.083),.134,.032,0x4e3931)
   u=next
 }
 B.quad(set(a1,11.77),set(a2,11.77),set(a3,11.77),set(a4,11.77),0xaba59f)
}
// 点群24〜27層の列整理ベルトを追跡。色は East-052。
const beltLines=[
   [[1.79,5.39],[2.15,6.61],[2.54,8.16],[2.99,9.74],[3.42,11.3],[3.81,12.72],[4.13,13.82],[4.47,15.28],[3.3,15.51],[3,14.64],[2.68,13.4],[2.25,11.92],[1.9,10.74],[1.53,9.33],[1.24,8.21],[.93,7.35]],
   [[3.04,4.25],[3.53,6.19],[3.89,7.73],[4.34,9.5],[4.67,10.89],[5.02,12.21],[5.41,13.62],[6.02,16.28],[6.49,17.89],[5.25,18.29],[3.98,18.5]],
   [[4.46,3.87],[4.84,5.88],[5.23,7.39],[5.68,9.12],[6.11,10.96],[6.61,12.94],[6.97,14.58],[7.43,16.21],[7.71,17.52],[6.49,17.89]],
   [[6.05,4.17],[6.39,5.49],[6.67,6.88],[7.07,8.33],[7.35,9.95],[7.61,11.44],[7.98,12.83],[8.2,14.11],[8.53,15.55],[8.89,16.97],[7.71,17.52]],
   [[-.03,9.45],[.71,12.29],[1.16,13.63],[1.66,15.26],[1.94,16.72],[2.26,17.45],[2.74,19.74],[1.39,18.83],[1.06,17.58],[.67,16.2],[.16,15.1]]
 ]
function queue(B){
 const placed=[]
 for(const line of beltLines){
   for(let i=1;i<line.length;i++){
     const a=E(line[i-1][0],0,line[i-1][1]),b=E(line[i][0],0,line[i][1])
     for(const p of [a,b]){
       if(placed.some(q=>p.distanceTo(q)<.17))continue
       const [u,v]=local(p)
       const h=v<=16.07&&Math.abs(u-.865-.335*v)<.28?.008:0
       B.rod(up(p,h),up(p,.039),.153,grey,metal,9,.09)
       B.rod(up(p,.038),up(p,.898),.026,0xc8cbcc,brushed)
       B.rod(up(p,.85),up(p,.952),.048,0x363e54)
       placed.push(p)
     }
     B.beam(up(a,.895),up(b,.895),.06,.013,0x253e68)
   }
 }
}
// 主通路は南側入口を基準とし、図面の楕円と点群で読める左右の見切りを結ぶ。
const gateL=[[-.185,0],[-.116,-2],[.008,-4],[.296,-6],[.323,-8],[.077,-10],[-.436,-12],[-1.727,-15.02]]
const gateR=[[6.06,0],[5.242,-2],[4.562,-4],[4.06,-6],[3.946,-8],[4.125,-10],[4.698,-12],[6.363,-16.18]]
const stroke=a=>a.map(([u,v])=>E(u,0,v))
const A=stroke(gateL),B=stroke(gateR)
const outer=[[269,329],[262,312],[250,300],[234,291],[223,287],[218,270],[217,238],[221,218],[231,199],[250,185],[267,177],[286,174],[307,178],[328,187],[345,201],[360,222],[369,242],[373,258],[373,279],[369,304],[361,318],[351,330],[337,337],[324,345]]
const contour=[A.at(-1),...outer.map(([x,z])=>room(x,0,z)),B.at(-1)]
const curve=new T.CatmullRomCurve3(contour,false)
const outline=curve.getPoints(120)
const footprint=[...A,...outline.slice(1,-1),...B.slice().reverse()]
function plate(B,h,ring,c,k,holes=[]){
 const loop=[ring,...holes].map(a=>a.map(p=>new T.Vector2(p.x,p.z)))
 const idx=T.ShapeUtils.triangulateShape(loop[0],loop.slice(1))
 const ids=loop.flat().map(p=>B.pt(V(p.x,h,p.y),c,k,.958*p.x+.285*p.y))
 for(const [a,b,c]of idx)B.index.push(ids[a],ids[b],ids[c])
}
function entrance(Bu,G){
 for(const path of [A,B]){
   let u=0
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i],d=a.distanceTo(b)
     Bu.sheet(a,b,-.01,4.679,cypress,wood,u,u+d)
     const s=dir(a,b),n=V(-s.z,0,s.x).multiplyScalar(path===A?.014:-.014)
     Bu.beam(up(a,.077).add(n),up(b,.077).add(n),.126,.021,0x8a5e3a,metal)
     Bu.beam(up(a,.155).add(n),up(b,.155).add(n),.015,.026,0xffdb9b,lit)
     u+=d
   }
 }
 const strip=[...A,...B.slice().reverse()]
 plate(Bu,4.39,strip,0xc18e5c,wood)
 plate(Bu,.012,strip,0xbcb5a9,tile)
 // 点群18層が床、47〜48層が入口ホール天井。23層の仕切りを通路に沿わせる。
 const lines=[[[2.64,-1.85],[2.59,-4.12],[2.52,-7.72],[2.39,-10.77]],[[1.01,-1.64],[1.01,-4.12],[1.01,-7.82],[.53,-9.44]]]
 for(const path of lines)for(let j=0;j<path.length;j++){
   const p=E(path[j][0],.012,path[j][1])
   Bu.rod(p,up(p,.041),.135,grey,brushed,9,.095)
   Bu.rod(up(p,.041),set(p,.872),.021,0xb8babb,brushed)
   Bu.rod(set(p,.8),set(p,.92),.042,black)
   if(j)Bu.beam(set(p,.841),E(path[j-1][0],.841,path[j-1][1]),.051,.009,0x28252c)
 }
}
const stairCenters=spirals.map(([x,z])=>V(x,0,z))
function spiral(B,i,mobile){
 const center=stairCenters[i],top=spirals[i][2]
 // 写真3の外縁と帯の高さを円筒へ逆投影。手前2本と中央では巻く方向が異なる。
 const [start,sign,turn,thick]=[[6.155,1,3.475,1.775],[.722,-1,4.262,1.611],[.564,1,4.214,1.911]][i]
 const width=1.984,wall=.062,high=thick-.226
 // 端末によって踏面・柱頭の向きが変わらないよう、踏面数を共用する。
 const steps=mobile?2:3,n=steps*20,N=Math.round((top-high)/turn*20)*steps,h=(top-high)/N
 const q=(j,y,r)=>{
   const a=start+sign*tau*j*h/turn
   return V(center.x+r*Math.cos(a),y,center.z+r*Math.sin(a))
 }
 const bottom=j=>Math.max(.018,j*h-.226)
 const uv=j=>tau*width*j/n
 for(let j=0;j<N;j++){
   const p=j+1,hi=j*h+high,end=p*h+high
   const sheet=(a,b,r,t,l,m,c,k=core)=>B.quad(q(j,a,r),q(p,b,t),q(p,m,t),q(j,l,r),c,k,uv(j),uv(p))
   sheet(bottom(j),bottom(p),width,width,hi,end,lightWood)
   sheet(bottom(j),bottom(p),width-wall,width-wall,hi,end,0xca8b53)
   B.quad(q(j,hi,width),q(p,end,width),q(p,end,width-wall),q(j,hi,width-wall),0xf1c28a)
   // 写真3で確認できる裏側の溝は内周から外周へ。近景は頂点を共有した折板。
   if(mobile){
     B.quad(q(j,bottom(j),.017),q(j,bottom(j),width),q(p,bottom(p),width),q(p,bottom(p),.017),0xb9804d,7,.017,width)
   }
   if(j===0||p===N){
     const a=j===0?j:p
     B.quad(q(a,bottom(a),width),q(a,bottom(a),width-wall),q(a,a*h+high,width-wall),q(a,a*h+high,width),lightWood)
   }
   // 楔形の踏面、蹴込みと内側の線状の光。
   const y=(Math.floor(j/steps)+1)*steps*h
   B.quad(q(j,y,.018),q(j,y,width-wall),q(p,y,width-wall),q(p,y,.018),0xb87741)
   if(j%steps===0)B.quad(q(j,y,.018),q(j,y,width-wall),q(j,y-steps*h,width-wall),q(j,y-steps*h,.018),0xa26a3c)
   const r=width-wall-.009
   sheet(j*h+.344,p*h+.344,r,r,j*h+.365,p*h+.365,0xffedb0,lit)
 }
 if(!mobile){
   const strips=32,profile=[]
   for(let k=0;k<strips;k++){
     const r=.017+(width-.017)*k/strips
     profile.push([r,k?.013:0],[r+.012,0])
   }
   profile.push([width,0])
   let prev
   for(let j=0;j<=N;j++){
     const row=profile.map(([r,dy])=>B.pt(q(j,bottom(j)+dy,r),0xb9804d,7,r))
     if(j)for(let k=1;k<row.length;k++)B.face(prev[k-1],prev[k],row[k],row[k-1])
     prev=row
   }
 }
 B.rod(set(center,.01),set(center,top),.038,0xa46031,metal,9)
}
function upperBand(B,arc,upperFaces){
 const center=room(290,0,260)
 const angle=p=>Math.atan2(p.z-center.z,p.x-center.x)
 const sorted=list=>list.sort((a,b)=>angle(a)-angle(b))
 const rim=[]
 for(const face of upperFaces)for(const p of face)if(p.y<12.2&&!rim.some(q=>q.equals(p)))rim.push(p)
 const a=sorted(arc.map(p=>set(p,9.32))),b=sorted(rim)
 // 写真の曲面から既存モデルの段差を含む閉じた開口24点へ接続。
 let i=0,j=0
 const vert=p=>B.pt(p,lightWood,wood,(p.x-center.x)*.72-(p.z-center.z)*.694)
 while(i<a.length||j<b.length){
   const u=a[i%a.length],v=b[j%b.length]
   const next=(arr,k)=>k>=arr.length?Infinity:angle(arr[(k+1)%arr.length])+(k===arr.length-1?tau:0)
   const w=next(a,i)<next(b,j)?a[(++i)%a.length]:b[(++j)%b.length]
   B.index.push(vert(u),vert(v),vert(w))
 }
}
function atrium(B,G,mobile,upperFaces,partitions){
 const bias=p=>p.y>=4.38&&p.y<=9.321?deckRise(p.x,p.z):0
 B.elevation(bias);G.elevation(bias)
 const arc=[...outline]
 const dist=[0]
 for(let i=1;i<arc.length;i++)dist.push(dist.at(-1)+arc[i].distanceTo(arc[i-1]))
 // 開口は図2で通り抜けを確認できる外周側の箇所だけを奥に引き込む。
 const doors=[[251,300,4.05,3.38],[314,183,3.44,3.18],[325,344,3.44,3.34],[257.1,181.4,16.4,3.94]]
 // 写真3の開口中心 x=447,529,600,910 (中央を 930x523 に切り出し) から壁へ投影。
 const upperDoors=[[246,300,4.47,3.58],[348,206,2.55,3.36],[370,245,1.78,2.96],[373,278,1.58,2.96],[331,341,3.4,3.34]]
 const bays=doors.concat(upperDoors).map(([x,z,w,h])=>{
   const p=room(x,0,z)
   let best=0
   for(let i=1;i<arc.length;i++)if(arc[i].distanceTo(p)<arc[best].distanceTo(p))best=i
   return [dist[best],w,h]
 })
 const recesses=[]
 for(let j=0;j<arc.length-1;j++){
   const a=arc[j],b=arc[j+1],u=dist[j],v=dist[j+1]
   const gate=bays.slice(0,doors.length).find(([x,w])=>Math.abs((u+v)/2-x)<w/2)
   const axis=dir(a,b),inward=V(-axis.z,0,axis.x)
   const balcony=bays.slice(doors.length).find(([x,w])=>Math.abs((u+v)/2-x)<w/2)
   if(!gate)partitions[0].push([a,b])
   if(balcony!==bays[doors.length]&&balcony!==bays[doors.length+1])partitions[1].push([a,b])
   if(balcony){
     B.sheet(a,b,gate?.[2]??.008,5.08,lightWood,wood,u,v)
     const ra=a.clone().addScaledVector(inward,-.802).addScaledVector(axis,-.11),rb=b.clone().addScaledVector(inward,-.802).addScaledVector(axis,.11)
     if(balcony!==bays[doors.length]&&balcony!==bays[doors.length+1])B.sheet(ra,rb,5.08,5.08+balcony[2],0x32281e)
     for(const h of [5.08,5.08+balcony[2]])B.quad(set(a,h),set(b,h),set(rb,h),set(ra,h),0xb7804c)
     if(u<balcony[0]-balcony[1]/2+Math.abs(u-v)*.5)B.sheet(a,ra,5.08,5.08+balcony[2],0x926139)
     if(v>balcony[0]+balcony[1]/2-Math.abs(u-v)*.5)B.sheet(b,rb,5.08,5.08+balcony[2],0x926139)
     B.sheet(a,b,5.08+balcony[2],9.32,lightWood,wood,u,v)
   }else B.sheet(a,b,gate?.[2]??.008,9.32,lightWood,wood,u,v)
   if(gate){
     const ra=a.clone().addScaledVector(inward,-.657).addScaledVector(axis,-.112),rb=b.clone().addScaledVector(inward,-.657).addScaledVector(axis,.112)
     B.quad(set(a,gate[2]),set(b,gate[2]),set(rb,gate[2]),set(ra,gate[2]),cypress)
     B.quad(set(a,.016),set(b,.016),set(rb,.016),set(ra,.016),0x77726c)
     recesses.push([a,b,ra,rb,gate])
   }else{
     B.beam(up(a,.108).addScaledVector(inward,.016),up(b,.108).addScaledVector(inward,.016),.13,.037,0x9b795c)
     B.beam(up(a,.184).addScaledVector(inward,.036),up(b,.184).addScaledVector(inward,.036),.021,.026,0xffdc9c,lit)
   }
 }
 for(let i=0;i<recesses.length;i++){
   const [a,b,ra,rb,gate]=recesses[i]
   if(recesses[i-1]?.[4]!==gate)B.sheet(a,ra,0,gate[2],0x946038)
   if(recesses[i+1]?.[4]!==gate)B.sheet(b,rb,0,gate[2],0x946038)
 }
 const first=arc[0],last=arc.at(-1)
 upperBand(B,arc,upperFaces)
 B.sheet(first,last,4.389,9.32,lightWood,wood,0,first.distanceTo(last))
 plate(B,.014,arc,0xd5cbc0,tile)
 // 吹き抜けの縁は図3。3本のらせんと接する箇所は実径に合わせて逃がす。
 const edgePoints=[[238,227],[242,211],[255,199],[273,193],[295,197],[312,207],[331,223],[345,244],[357,265],[360,283],[354,305],[340,319],[322,326],[304,326],[290,322],[274,314],[259,301],[247,283],[238,258],[235,244]]
 const edge=new T.CatmullRomCurve3(edgePoints.map(([x,z])=>room(x,0,z)),true).getPoints(96).slice(0,-1)
 // 図面同士の数画素の誤差を吸収し、床と手摺を柱内に入れない。
 for(const c of stairCenters)for(const p of edge){
   const delta=p.clone().sub(c),r=delta.length()
   if(r<2.174)p.copy(c).addScaledVector(delta,2.174/r)
 }
 // 写真4の吹き出し口。図面に割付寸法はないため、映像で見える等間隔の列に近似。
 for(let u=247;u<=352;u+=11)for(let v=208;v<=317;v+=11){
   const p=room(u,.014,v)
   if(!crossing(edge,p.x,p.z)||stairCenters.some(c=>c.distanceTo(p)<2.31))continue
   B.rod(p,up(p,.004),.123,0xb8b3aa,metal,mobile?10:16)
   B.rod(up(p,.004),up(p,.005),.105,0x5c5752,metal,mobile?10:16)
   if(!mobile)for(let j=-3;j<=3;j++){
     const x=.026*j,t=Math.sqrt(.0095-x*x)
     B.beam(V(p.x+x,.020,p.z-t),V(p.x+x,.020,p.z+t),.002,.011,0xb5b5ae)
   }
 }
 const deckY=5.08
 plate(B,deckY,arc,0xd9ae83,core,[edge])
 plate(B,4.393,arc,0xd29e6b,core,[edge])
 const guard=a=>stairCenters.every(p=>p.distanceTo(a)>2.056)
 for(let j=0;j<edge.length;j++){
   const a=edge[j],b=edge[(j+1)%edge.length]
   const t=dir(a,b),inside=V(-t.z,0,t.x)
   B.sheet(a,b,4.393,deckY,lightWood,wood,j*.82,(j+1)*.82)
   const lip=q=>set(q,4.413).addScaledVector(inside,.016)
   B.beam(lip(a),lip(b),.037,.064,0xffefcd,lit)
   B.beam(set(a,4.446),set(b,4.446),.018,.031,0xffe5b3,lit)
   partitions[1].push([a,b])
   if(!guard(mix(a,b,.5)))continue
   G.sheet(a,b,deckY,deckY+1.22,0xbad9c3,0,.142)
   B.beam(set(a,deckY+.027),set(b,deckY+.027),.063,.059,grey)
   for(const y of [.694,.938,1.216]){
     const v=inside.clone().multiplyScalar(y>1?.001:-.071)
     B.rod(set(a,deckY+y).add(v),set(b,deckY+y).add(v),.019,0xb4b4ae,brushed,6)
     if(y<1)B.rod(set(a,deckY+y),set(a,deckY+y).add(v),.016,grey,metal,5)
   }
   B.rod(set(a,deckY),set(a,deckY+1.22),.008,0x73897c,metal,4)
 }
 B.elevation(null);G.elevation(null)
 for(let i=0;i<3;i++)spiral(B,i,mobile)
}

function crossing(path,x,z){
 let state=false
 for(let i=0,j=path.length-1;i<path.length;j=i++){
   const a=path[i],b=path[j]
   if((a.z>z)!==(b.z>z)&&x<a.x+(z-a.z)*(b.x-a.x)/(b.z-a.z))state=!state
 }
 return state
}
function close(x,z,a,b,r){
 const u=b.x-a.x,v=b.z-a.z
 const t=clamp(((x-a.x)*u+(z-a.z)*v)/Math.max(.000001,u*u+v*v),0,1)
 return (x-a.x-t*u)**2+(z-a.z-t*v)**2<r*r
}
const barriers=[]
function block(path,r=.233){
 for(let j=1;j<path.length;j++)barriers.push([path[j-1],path[j],r])
}
block(footprint)
block(screenEnd,.295)
block(stroke([[2.99,0],[2.83,1.65]]))
block(stroke([[5.91,0],[6.18,1.65]]))
block(stroke([[-.176,.072],[2.992,.072]]))
block(stroke([[2.64,-1.85],[2.59,-4.12],[2.52,-7.72],[2.39,-10.77]]))
block(stroke([[1.01,-1.64],[1.01,-4.12],[1.01,-7.82],[.53,-9.44]]))
block(Array.from({length:18},(_,j)=>side(j*8.14/17,0)))
block(stroke([[5.93,0],[7.36,2.066],[7.891,1.761],[6.736,-.118],[17.276,0]]))
function routeToHall(){
 const outside=[[3.12,20.7],[3.12,17.43],[5.034,15.42],[4.48,13.432],[3.121,8.522],[2.431,5.723],[2.409,4.431],[3.923,2.45],[4.151,1.77],[4.15,.64],[3.81,-.67],[3.44,-2.87],[3.14,-7.88],[3.061,-10.944],[2.745,-14.43]]
 return [...stroke(outside),room(303,0,346),room(305,0,327),room(305,0,313),room(310,0,301),room(313,0,282),room(311,0,260),room(313,0,240),room(291,0,233),room(282,0,240)]
}
const cam=(name,p,t,fov=63)=>({name,p:p.toArray(),t:t.toArray(),fov})
// リボーンチャレンジ側の開口がある印。osaka-reborn.js がこれを見て区画を組む。
export const challengeBay=true
export const osakaViews=[
 cam('正面',E(4.54,1.65,18.97),E(3.3,4,0),55),
 cam('戸前',E(2.431,1.67,5.723),E(3.4,2.59,0),69),
 cam('館名',E(2.45,1.651,5.717),side(4.56,3.93),51),
 cam('引手',E(4.191,1.62,2.096),E(2.838,1.33,1.267),70),
 cam('ホール',E(4.41,1.67,1.23),E(2.82,1.76,-7.741)),
 cam('内側',E(2.99,1.67,-6.638),E(2.885,1.83,.517),60),
 cam('曲面',E(3.07,1.67,-10.609),room(295,2.602,317)),
 cam('入場',room(302,1.67,342),room(296,5.47,282),69),
 cam('吹抜',room(324,1.67,297),room(277,5.83,222),75),
 cam('らせん',room(313,1.67,296),room(290,4.91,311),72),
 cam('ガラス手摺',room(249,7.835,294),room(348,6.31,229),92),
 cam('天井',room(282.1,1.683,240.1),room(304,15.18,240),85)
]
export function osakaEntry(group,light,mobile,words,upperFaces){
 const solid=surface(light),glass=surface(light,true)
 // 透明な面は影の深度へ書かず、同じ描画先から影を読まない。
 const cutout=new T.MeshBasicMaterial({visible:false})
 function build(name,fn){
   const b=batch(),g=batch()
   fn(b,g)
   const list=[b.build(group,solid,name)]
   if(name==='E02 アトリウムとらせん柱'){
     const g=list[0].geometry
     const {position,color,uv}=g.attributes
     const C=new Float32Array(color.array.length)
     for(let i=0;i<position.count;i++){
       const y=position.getY(i),type=uv.getX(i)
       const amount=type===7?1.36:type===1||type===5?1.06+.26*T.MathUtils.smoothstep(y,4,12):type===4?1.094:1
       for(let j=0;j<3;j++)C[i*3+j]=color.array[i*3+j]*amount/255
     }
     g.setAttribute('color',new T.BufferAttribute(C,3))
   }
   if(g.index.length){
     const m=g.build(group,glass,name+' ガラス')
     light.cutouts.push({m,mat:glass,cutout})
     list.push(m)
   }
   return list
 }
 build('E02 戸前と壁面館名',(b,g)=>{
   exterior(b,g,words)
   // 元データで37面がガラス扱いだった吹抜周壁の上部。写真3では膜際まで木仕上げ。
   for(const face of upperFaces){
     const [a,h,c]=face,n=h.clone().sub(a).cross(c.clone().sub(a)).normalize()
     for(const p of face)b.index.push(b.pt(p,lightWood,wood,(p.x-350)*n.z-(p.z+210)*n.x))
   }
 })
 const partitions=[[],[]]
 function makeAtrium(){
   if(atriumParts)return
   atriumParts=build('E02 アトリウムとらせん柱',(b,g)=>atrium(b,g,mobile,upperFaces,partitions))
   for(const m of atriumParts)m.visible=false
 }
 function interiorWall(x,z,height){
   if(x<331||x>378||z< -239||z> -190)return false
   if(height<.67||height>4.413){
     makeAtrium()
     const level=height<.67?0:1
     if(partitions[level].some(([a,b])=>close(x,z,a,b,.208)))return true
     if(stairCenters.some(p=>(x-p.x)**2+(z-p.z)**2<2.202**2))return true
   }
   return false
 }
 let q,passage,atriumParts
 const belt=beltLines.map(stroke)
 const center=room(293,0,258)
 function update(p){
   const dist=p.distanceTo(O),d=p.distanceTo(center)
   const near=dist<(mobile?37:57)
   const walk=dist<(mobile?29:42)||d<(mobile?27:43)
   const inner=d<(mobile?50:66)||dist<(mobile?29:42)
   if(near&&!q)q=build('E02 待機列',queue)
   if(walk&&!passage)passage=build('E02 エントランスホール',entrance)
   if(inner)makeAtrium()
   if(q)for(const m of q)m.visible=near
   if(passage)for(const m of passage)m.visible=walk
   if(atriumParts)for(const m of atriumParts)m.visible=inner
 }
 function access(x,z){
   if(x<309||x>380||z< -245||z> -155)return
   const [u,v]=local({x,z})
   if(v>21||v< -54||u< -22||u>19)return
   if(v>3){
     if(belt.some(path=>path.some((p,j)=>j&&close(x,z,path[j-1],p,.231))))return false
   }
   if(barriers.some(([a,b,r])=>close(x,z,a,b,r)))return false
   if(v>.008&&u<left(v)&&v<=8.14&&u> -4.1)return false
   if(v>-.21&&u>2.97&&u<5.97&&v<2.45)return true
   if(v>.01)return
   if(!crossing(footprint,x,z))return
   if(stairCenters.some(p=>(x-p.x)**2+(z-p.z)**2<2.246**2))return false
   return true
 }
 const level=(x,z)=>access(x,z)===true ? .013 : undefined
 return {update,access,level,interiorWall,views:osakaViews,route:routeToHall().map(p=>p.toArray())}
}
