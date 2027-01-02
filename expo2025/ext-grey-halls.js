// 風の広場に面した、濃い灰色の細かい石目の横張りの2棟（26-2 と、西ゲート診療所のある 44-4）と、その隣の 26-5。
// 窓と扉の横の位置は会場データの開口と協会の360度実写 295-0・Kaze-50〜53 を重ね、残差4〜9cm。高さは実写から、足元を0として読んだ。
// 上の帯は壁より0.41m（端は0.75m）張り出す。バス側（南東）と北東の端は近くの写真がなく、同じ横張りとした推定で、窓と扉は足さない。
// 屋根の白は大阪市の2025年の空中写真から。図記号、貼り紙、窓の中の幕、仮設の看板は入れない。
import * as T from './lib/three.module.min.js'
const NAME='濃い灰色の横張りの棟',SOFFIT=2.88,BACK=.41,END=.75
const halls={
 26:{o:[-633.89,-375.08],d:[.55435,-.8323],L:57.31,D:12.24,top:4.39,
  // [左,右] は南西の角から。
  windows:[[7.99,9.64],[9.79,11.4],[13.39,14.99],[15.19,16.79],[16.99,18.59],[20.59,22.25],[22.33,23.99],[24.11,25.79],[29.7,31.2],[33.2,34.7],[38.6,40.1],[44,45.5]],
  doors:[],joints:[5.76,19.6,27.9,32.2,36.6,42.1,48],pipes:[3.94,26.67,27.16],vents:[],lamps:[[1.0,1.7]],plates:[],eaves:[],
  // 引き戸の入口 [左,方立,右]。左右は通路から見て右が南西。
  entry:[.6,2.04,3.12],slits:[[.9,2.6],[2.7,4.4],[4.42,6.1],[6.2,7.9]],side:[9.5,10.7],raised:[47.2,5.14],annex:3.25},
 44:{o:[-665.672,-327.383],d:[.554844,-.831954],L:48.3,D:12.3,top:4.35,
  windows:[[3.52,5.02],[12.5,14.02],[14.3,15.92],[16.1,17.65],[21.5,23.05],[25.1,26.7],[30.5,32.05],[35.9,37.45],[42.2,43.75]],
  doors:[[1.0,2.28,1],[9.15,10.48,-1],[23.55,24.8,-1],[32.8,33.95,-1],[38.2,39.35,-1]],
  joints:[5.5,12.11,20.58,28.4,35.15,41],pipes:[11.08,30.0,44.2],vents:[6.1,20.0,28.95,31],
  lamps:[[1.3,1.9],[9.54,10.18],[23.95,24.65]],plates:[2.44,9.04,23.38,32.44,37.85],eaves:[[.9,2.75],[8.9,11.15],[23.9,26.2]],
  boxes:[[17.75,18.67,1.52],[18.8,19.48,.98]]},
 // 26-5 免税センター。写真がないため、同じ向き、同じ奥行き、同じ白い折板屋根で並ぶ 26-2 と同じ横張りとした推定。
 // 広場側（北西）はトイレ入口 W63 の部品がすでに覆うので触らない。扉2枚は会場データの位置。
 265:{g:26,o:[-600.3,-425.43],d:[0.55373,-0.83269],L:57.25,D:12.25,top:3.89,open:true,windows:[],doors:[],joints:[],pipes:[],vents:[],lamps:[],plates:[],eaves:[],back:[[37.07,38.02,1],[40.92,41.87,1]]}
}
// 1枚2.4m角。高さ約4.7cmの段ごとに長さの違う石目を並べ、段と小口に暗い溝を入れる。
let stone
function siding(){
 if(stone)return stone
 const n=512,a=new Uint8Array(n*n*4)
 let s=7919;const r=()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296)
 for(let y=0;y<n;){
  const h=Math.min(n-y,8+Math.floor(r()*5)),cuts=[];let x=Math.floor(r()*60);const x0=x
  while(x<n+x0){const w=40+Math.floor(r()*110);cuts.push([x,Math.min(w,n+x0-x),.89+.21*r(),r()]);x+=w}
  for(const [p,w,v,t]of cuts)for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const k=4*((y+j)*n+(p+i)%n),g=v*(j<1?.78:j===h-1?1.07:1)*(i<1?.88:1)*(.94+.12*r())
   a[k]=Math.min(255,(72+3*t)*g);a[k+1]=Math.min(255,(71+2*t)*g);a[k+2]=Math.min(255,(76+2*t)*g);a[k+3]=255
  }
  y+=h
 }
 stone=new T.DataTexture(a,n,n)
 stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.magFilter=T.LinearFilter;stone.minFilter=T.LinearMipmapLinearFilter
 stone.generateMipmaps=true;stone.anisotropy=8;stone.needsUpdate=true
 return stone
}
export function layer(){
 const P=[],N=[],C=[],U=[],J=[]
 return {P,
  put(q,n,rgb=[1,1,1],uv){
   const e=q[1].map((v,k)=>v-q[0][k]),f=q[2].map((v,k)=>v-q[0][k])
   if((e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]<0){q=[...q].reverse();uv=uv&&[...uv].reverse()}
   const i=P.length/3;q.forEach((p,k)=>{P.push(...p);N.push(...n);C.push(...rgb);U.push(...(uv?uv[k]:[0,.5]))})
   for(let k=2;k<q.length;k++)J.push(i,i+k-1,i+k)
  },
  mesh(material,name,group){
   const g=new T.BufferGeometry(),set=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n))
   set('position',P,3);set('normal',N,3);set('color',C,3);set('uv',U,2)
   g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3),1));g.setIndex(J);g.computeBoundingSphere()
   const m=new T.Mesh(g,material);m.name=name;m.userData.group=group;return m
  }
 }
}
// 面ごとの座標。a は面に沿い、q は帯の面から外への出。
export function side(o,d,n){
 const nw=[n[0],0,n[1]],dw=[d[0],0,d[1]],neg=v=>v.map(x=>-x),at=(a,y,q=0)=>[o[0]+d[0]*a+n[0]*q,y,o[1]+d[1]*a+n[1]*q]
 const S={at,nw,
  wall:(t,l,r,b,h,q)=>t.put([at(l,b,q),at(r,b,q),at(r,h,q),at(l,h,q)],nw,[1,1,1],[[l/2.4,b/2.4],[r/2.4,b/2.4],[r/2.4,h/2.4],[l/2.4,h/2.4]]),
  quad:(t,c,l,r,b,h,q)=>t.put([at(l,b,q),at(r,b,q),at(r,h,q),at(l,h,q)],nw,c),
  box(t,c,l,r,b,h,q0,q1){
   S.quad(t,c,l,r,b,h,q1)
   t.put([at(l,b,q0),at(l,b,q1),at(l,h,q1),at(l,h,q0)],neg(dw),c);t.put([at(r,b,q0),at(r,b,q1),at(r,h,q1),at(r,h,q0)],dw,c)
   t.put([at(l,h,q0),at(r,h,q0),at(r,h,q1),at(l,h,q1)],[0,1,0],c);t.put([at(l,b,q0),at(r,b,q0),at(r,b,q1),at(l,b,q1)],[0,-1,0],c)
  }}
 return S
}
const FRAME=[.72,.715,.705],PANE=[.135,.150,.175],DOOR=[.225,.262,.305],GAP=[.075,.077,.082],SLOT=[.035,.038,.042],PIPE=[.30,.31,.325],LAMP=[.80,.80,.79],SHADE=[.14,.14,.145],CAP=[.33,.33,.34],METAL=[.55,.56,.57],ROOF=[.83,.815,.80],RIB=[.69,.675,.655],BOX=[.215,.235,.27]
// scene を渡すと、離れて見る軽い形。壁、帯、屋根、窓、扉だけを同じ寸法で作る。
export function greyHalls(meshes,light,scene,key){
 const h=halls[key],name=NAME+' '+key
 if(!h||meshes.some(m=>m.name===name))return
 const [dx,dz]=h.d,n=[dz,-dx],{o,L,D,top}=h,far=!!scene,clinic=+key===44
 const local=(x,z)=>[(x-o[0])*dx+(z-o[1])*dz,-((x-o[0])*n[0]+(z-o[1])*n[1])]
 if(!clinic||far)for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!p?.array||!I||m.isInstancedMesh)continue
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   let ok=true;const t=[]
   for(let k=0;k<3&&ok;k++){const x=p.getX(I[i+k]),y=p.getY(I[i+k]),z=p.getZ(I[i+k]),[u,v]=local(x,z);ok=u>-.5&&u<L+(h.annex?h.annex+.4:.5)&&v>-.4&&v<D+.4&&y<5.4;t.push([x,y,z])}
   if(!ok)continue
   if(clinic){
    // 壁画のある南西の端は、軽い形では元のまま残す。
    const [a,b,c]=t,e=b.map((q,k)=>q-a[k]),f=c.map((q,k)=>q-a[k]),x=e[1]*f[2]-e[2]*f[1],y=e[2]*f[0]-e[0]*f[2],z=e[0]*f[1]-e[1]*f[0]
    if((x*dx+z*dz)/Math.hypot(x,y,z)<-.8)continue
   }
   I[i+1]=I[i+2]=I[i];cut++
  }
  if(cut)g.index.needsUpdate=true
 }
 const stoneLayer=layer(),t=layer(),W=side(o,h.d,n)
 const corner=(a,b)=>[o[0]+dx*a-n[0]*b,o[1]+dz*a-n[1]*b]
 const E=side(corner(0,D),h.d,n.map(v=>-v)),S=side(o,n.map(v=>-v),h.d.map(v=>-v)),N=side(corner(L,0),n.map(v=>-v),h.d)
 const face=(s,len,l,r,back,all=true)=>{
  if(all)s.wall(stoneLayer,l,r,0,SOFFIT,-back)
  s.wall(stoneLayer,0,len,SOFFIT,top,0)
  t.put([s.at(0,SOFFIT,0),s.at(len,SOFFIT,0),s.at(r,SOFFIT,-back),s.at(l,SOFFIT,-back)],[0,-1,0],SHADE)
  // 帯の下端と上端の見切り。
  if(!far){s.box(t,CAP,0,len,top-.035,top+.02,-.05,.018);s.box(t,SHADE,0,len,SOFFIT-.012,SOFFIT+.03,-.03,.012);if(all)s.box(t,GAP,l,r,0,.07,-back,-back+.012)}
 }
 if(!h.open)face(W,L,END,L-END,BACK)
 if(!clinic){face(E,L,END,L-END,BACK);face(S,D,BACK,D-BACK,END);face(N,D,BACK,D-BACK,END)}
 else{
  face(N,D,BACK,D-BACK,END)
  if(far){E.quad(t,[.115,.107,.10],0,L,SOFFIT,top,0);E.quad(t,[.165,.168,.18],END,L-END,0,SOFFIT,-BACK)}
 }
 if(!clinic||far){
  const up=(l,r,y)=>t.put([W.at(l,y),W.at(r,y),W.at(r,y,-D),W.at(l,y,-D)],[0,1,0],ROOF)
  up(0,L,top)
  if(h.raised){const [a,y]=h.raised;up(a,L,y);W.wall(stoneLayer,a,L,top,y,0);E.wall(stoneLayer,a,L,top,y,0);N.wall(stoneLayer,0,D,top,y,0);const Q=side(corner(a,0),n.map(v=>-v),h.d.map(v=>-v));Q.wall(stoneLayer,0,D,top,y,0)}
  if(h.annex){const r=L+h.annex,y=3.89;up(L,r,y);W.wall(stoneLayer,L,r,0,y,0);E.wall(stoneLayer,L,r,0,y,0);side(corner(r,0),n.map(v=>-v),h.d).wall(stoneLayer,0,D,0,y,0)}
 }
 // 屋根の折板の山。約0.45mごと、棟を横切る向き。44-4 は設備の部品表にある山をそのまま使う。
 // 折板の山は棟の奥行きの向き、約0.45mごと。大阪市の2025年の空中写真（0.4m画素）に出る縞が、この向きと間隔の折り返しと合う。
 if(!far&&!clinic)for(let a=.25;a<L-.1;a+=.45){const y=h.raised&&a>h.raised[0]?h.raised[1]:top;t.put([W.at(a-.07,y+.012,-.06),W.at(a+.07,y+.012,-.06),W.at(a+.07,y+.012,-D+.06),W.at(a-.07,y+.012,-D+.06)],[0,1,0],RIB)}
 const w=-BACK
 const sash=(s,q,l,r,b,y,two=true)=>{
  s.quad(t,PANE,l,r,b,y,q+.012)
  s.box(t,FRAME,l,r,b,b+.075,q,q+.05);s.box(t,FRAME,l,r,y-.055,y,q,q+.05)
  for(const x of [l+.0275,r-.0275])s.box(t,FRAME,x-.0275,x+.0275,b+.075,y-.055,q,q+.05)
  if(two){const m=(l+r)/2;s.box(t,FRAME,m-.032,m+.032,b+.075,y-.055,q,q+.04)}
 }
 for(const [l,r]of h.windows)sash(W,w,l,r,1.12,2.68)
 const leaf=(s,q,l,r,dir)=>{
  s.box(t,GAP,l-.05,r+.05,0,2.17,q,q+.02);s.box(t,DOOR,l,r,.015,2.12,q,q+.045)
  const c=dir>0?l+.36:r-.36;s.quad(t,SLOT,c-.075,c+.075,.16,1.96,q+.049)
  if(far)return
  const g=dir>0?r-.42:l+.42;s.box(t,METAL,g-.02,g+.02,.93,1.06,q+.045,q+.06);s.box(t,METAL,Math.min(g,g+dir*-.13),Math.max(g,g+dir*-.13),.99,1.012,q+.085,q+.10);s.box(t,METAL,g-.01,g+.01,.99,1.012,q+.045,q+.10)
 }
 for(const [l,r,dir]of h.doors)leaf(W,w,l,r,dir)
 for(const [l,r,dir]of h.back||[])leaf(E,w,l,r,dir)
 if(h.slits)for(const [l,r]of h.slits)sash(S,-END,l,r,2.12,2.68)
 if(h.side)leaf(S,-END,h.side[0],h.side[1],1)
 if(h.entry){
  // 白い枠の引き戸。開口の奥は暗いまま、中は作らない。
  const [l,m,r]=h.entry
  W.box(t,FRAME,l,r,2.2,2.42,w,w+.09);for(const [a,b]of [[l,l+.13],[m-.02,m+.13],[r-.07,r]])W.box(t,FRAME,a,b,0,2.2,w,w+.09)
  W.quad(t,SLOT,l+.13,m-.02,.01,2.2,w+.01);W.box(t,[.62,.625,.62],m+.13,r-.07,.01,2.2,w,w+.05)
  if(!far)W.box(t,METAL,m+.2,m+.225,.85,1.3,w+.05,w+.09)
 }
 if(far){}else{
  for(const a of h.joints)W.box(t,GAP,a-.055,a+.055,0,SOFFIT,w,w+.03)
  for(const a of h.pipes){W.box(t,PIPE,a-.04,a+.04,.06,SOFFIT,w+.03,w+.11);for(const y of [.5,1.6,2.6])W.box(t,PIPE,a-.055,a+.055,y,y+.03,w,w+.115)}
  for(const [l,r]of h.lamps){W.box(t,LAMP,l,r,2.5,2.62,w,w+.09)}
  if(h.side)S.box(t,LAMP,9.8,10.4,2.45,2.56,-END,-END+.09)
  for(const a of h.plates)W.box(t,LAMP,a-.06,a+.06,1.29,1.42,w,w+.03)
  for(const [l,r]of h.eaves)W.box(t,CAP,l,r,2.8,2.86,w,.06)
  for(const a of h.vents)for(const k of [-.13,.13]){
   // 床際から立ち上がり、下を向いて終わる太い管の組。
   W.box(t,PIPE,a+k-.05,a+k+.05,0,.42,w+.05,w+.15);W.box(t,PIPE,a+k-.05,a+k+.05,.36,.46,w+.05,w+.34);W.box(t,PIPE,a+k-.055,a+k+.055,.27,.38,w+.24,w+.345)
  }
  for(const [l,r,y]of h.boxes||[]){
   W.box(t,BOX,l,r,.06,y,w,w+.48);W.box(t,GAP,l+.03,r-.03,0,.06,w,w+.44);W.box(t,CAP,l-.015,r+.015,y,y+.03,w,w+.5)
   W.box(t,GAP,l+.05,l+.056,.12,y-.08,w+.48,w+.483);W.quad(t,[.62,.10,.10],(l+r)/2-.13,(l+r)/2+.13,y-.36,y-.28,w+.484)
  }
 }
 const group=h.g||+key
 for(const m of [stoneLayer.mesh(light.material(0,siding(),undefined,false,true,group),name,group),t.mesh(light.material(0,null,[1,1,1],true,true,group),name+' 建具と屋根',group)]){meshes.push(m);if(scene)scene.add(m)}
 if(+key===26)greyHalls(meshes,light,scene,265)
 if(+key===26&&(scene||meshes.exteriorOnly))farFronts(meshes,light,scene,26)
}

// 離れて見る形と外形だけの表示に残る、店先と壁のぼやけた写真を、硝子と桟、縦の継ぎ目の板へ替える。近景の建具と店内には触れない。
// 店先は協会の360度実写 318-3・319-3・320-1（26群）、947-0〜951-0（44群）。硝子の割り付け約1mと無目の高さ約2.15mは写真からの近似。
const FAR='離れて見る店先と壁'
export function farFronts(meshes,light,scene,key){
 if(meshes.some(m=>m.name===FAR))return
 const t=layer()
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array,k=[].concat(m.material||[])
  if(!p?.array||!I||m.isInstancedMesh||!k.some(q=>q.uniforms?.tex?.value))continue
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i+1]===I[i+2])continue
   const q=[0,1,2].map(j=>[p.getX(I[i+j]),p.getY(I[i+j]),p.getZ(I[i+j])])
   const e=q[1].map((v,j)=>v-q[0][j]),f=q[2].map((v,j)=>v-q[0][j]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   if(l<1e-4)continue
   const x=(q[0][0]+q[1][0]+q[2][0])/3,z=(q[0][2]+q[1][2]+q[2][2])/3,a=x*.8327+z*.5538
   // 44-8 の広場側の庇の裏は、近くの形と同じ黒（290-2・3）。
   if(+key===44&&n[1]<-.9*l&&q[0][1]>2.4&&q[0][1]<6&&x<-670&&x>-725&&z>-283&&z<-180){t.put(q,[0,-1,0],[.07,.071,.075],q.map(()=>[.09,0]));I[i+1]=I[i+2]=I[i];cut++;continue}
   if(Math.abs(n[1])>.3*l)continue
   n.forEach((v,j)=>n[j]=v/l)
   let front=false,tone=[.34,.345,.355]
   if(+key===26){
    // 26-1 と 26-4 だけ。物販棟（26-3）の店先は館内の担当。
    if(x>-560||z>-452&&a>-777||a>-744)continue
    front=Math.max(q[0][1],q[1][1],q[2][1])<3.2
   }else{
    if(x>-586||x<-725||z<-283||z>-180)continue
    // 44-8 は北西の端を除く広場側、44-2 は南東の端の案内所だけが硝子。ほかは黒い板。
    const east=x>-670,u=east?(x+630.229)*-.83166-(z+214.599)*.55529:(x+694.2)*-.832-(z+257.7)*.5547,plaza=n[0]*.555-n[2]*.832>.6
    front=plaza&&Math.max(q[0][1],q[1][1],q[2][1])<3.3&&(east?u<29:u<-12);tone=[.13,.132,.137]
   }
   const h=Math.hypot(n[0],n[2]),uv=q.map(v=>[(v[0]*-n[2]+v[2]*n[0])/h,front?1:0])
   if(front&&+key===26&&Math.abs(n[0]*.8327+n[2]*.5538)>.7){
    // 店先の硝子は庇の線から2.3m奥。庇の裏は黒く、上の縁から奥へ渡す。実写318-3・319-3・320-1。
    const high=Math.max(q[0][1],q[1][1],q[2][1]),rim=q.filter(v=>v[1]>high-.03),back=v=>[v[0]-n[0]*2.3,v[1],v[2]-n[2]*2.3]
    if(rim.length>1&&high>2.7)t.put([rim[0],rim[1],back(rim[1]),back(rim[0])],[0,-1,0],[.07,.071,.075],rim.concat(rim).map(()=>[.09,0]))
    q.forEach((v,j)=>q[j]=back(v))
   }
   t.put(q,n,front?[1,1,1]:tone,uv);I[i+1]=I[i+2]=I[i];cut++
  }
  if(cut)g.index.needsUpdate=true
 }
 if(!t.P.length)return
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(kind==10||kind==11){',`if(kind==10){
    float shopW=max(.004,.6*fwidth(U.x)),shopY=max(.004,.6*fwidth(P.y));
    if(U.y>.5){
      float pane=floor(U.x),post=.5-abs(fract(U.x)-.5);
      float bar=(1.-smoothstep(.03-shopW,.03+shopW,post))*min(1.,.06/shopW);
      float rail=min(min(abs(P.y-.12),abs(P.y-2.15)),abs(P.y-2.98));
      bar=max(bar,(1.-smoothstep(.035-shopY,.035+shopY,rail))*min(1.,.07/shopY));
      float glow=.8+.5*noise2(vec2(pane*3.7,floor(P.y/2.15)*5.1));
      base=mix(vec3(.105,.112,.122)*glow,vec3(.46,.455,.445),bar);
    }else{
      float seam=.09-abs(mod(U.x,.18)-.09);
      base*=1.-.3*(1.-smoothstep(.006,.012+shopW,seam))*(1.-smoothstep(.03,.09,shopW));
    }
  }
  if(kind==10||kind==11){`)
 const mesh=t.mesh(mat,FAR,+key);meshes.push(mesh);if(scene)scene.add(mesh)
}
