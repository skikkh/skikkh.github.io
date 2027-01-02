// 静けさの森の北西と東にある、黒い2階建ての事務棟2つ（区画17-2、35-2）。ぼやけた写真を貼っていた外壁を、
// 板の合わせ目、縦の見切り、アルミの引き違い窓、襞のあるカーテン、換気の蓋、配管、折板の軒先で作り直す。
// 壁と窓の位置は元の形と画像の正射影から読み、姿は協会の360度実写 402・403・408・409。木に隠れて見えない窓は足していない。
import * as T from './lib/three.module.min.js'
const mixin=(m,at,add)=>{if(!m.fragmentShader.includes(at))return m;m.fragmentShader=m.fragmentShader.replace(at,add+at);return m}
// 面: o=左下の角（外から見て左）、n=外向き、w=幅、h=高さ、win=[左,下,幅,高さ,欄間の高さ]、door=[左,下,幅,高さ]、pipe=[横,下,上]、vent=[横,高さ]、joint=縦の見切りの始まり
const S=Math.sin,C=Math.cos,rad=Math.PI/180
const frame=(deg,o,d,u)=>{const n=[C(deg*rad),S(deg*rad)],x=[n[1],-n[0]];return {n,x,o:[o[0]-n[0]*d+x[0]*u,o[1]-n[1]*d+x[1]*u]}}
const w17=(u,y,h)=>[u,y,1.66,h,.42],w35=(u,y)=>[u,y,1.70,1.36,0]
const blocks=[
 {name:'森の北東の事務棟',top:7.79,box:[78,-153.7,5,16.2,8.6],stair:[.43,.46,.49],eave:true,faces:[
  {...frame(5,[92.797,-144.258],3.8,.5),w:12.1,win:[],door:[[5.72,3.95,1.62,2.10,1],[5.72,.23,1.62,2.05,0]],pipe:[[7.6,2.4,7.7],[11.25,.1,7.7]],vent:[[4.2,7.4],[4.62,7.4],[6.15,7.4],[6.55,7.4],[6.95,7.4]],unit:[[9.85,.55],[10.95,.55],[10.95,1.32],[9.85,1.32]],cabinet:[[7.65,.92,1.75],[8.65,1.15,1.72]]},
  {...frame(95,[61.354,-147.009],.52,.58),w:27.18,win:[w17(.19,5.06,1.75),w17(5.57,5.06,1.75),w17(9.10,5.06,1.75),w17(10.92,5.06,1.75),w17(14.48,5.06,1.75),w17(5.57,1.19,1.75),w17(9.10,1.19,1.75),w17(10.92,1.19,1.75),w17(14.48,1.19,1.75)],door:[],pipe:[[8.98,.1,7.7],[12.68,.1,3.4],[12.80,.1,3.4],[13.05,1,3.4],[13.62,.1,3.4],[13.74,.1,3.4],[14.38,.1,7.7]],vent:[[9.75,3.55],[10.45,3.55],[12.40,3.55],[13.0,3.55],[16.4,3.55]]},
  {...frame(275,[94.186,-160.128],3.33,3.77),w:27.18,win:[.15,3.77,5.53,8.27,14.63,16.40,19.98,21.76,25.4].flatMap(u=>[w17(u,5.11,1.78)]).concat([.15,3.77,5.53,14.63,16.40,19.98,21.76,25.4].map(u=>w17(u,1.27,1.75))),door:[[8.33,.10,1.62,2.20,0]],pipe:[[2,.1,7.7],[16.33,2,7.7],[16.45,2,7.7]],vent:[[2.3,7.35],[4.6,7.35],[7.7,7.35],[10.4,7.35],[13.1,7.35],[17.8,7.35],[21.7,7.35]]}]},
 {name:'森の西の事務棟',top:7.91,box:[-79.2,-157.9,4.5,6.2,18.2],stair:[.085,.092,.105],faces:[
  {...frame(4.5,[-72.688,-140.36],1.98,.25),w:24.42,win:[0,3,4,6,7,9,10,12,13].filter(k=>k<13).flatMap(k=>[w35(.07+k*1.864,4.97),w35(.07+k*1.864,1.10)]),door:[],pipe:[[1.90,.1,7.8],[2.02,.1,2.6],[8.7,.1,7.8],[13.3,.1,7.8],[18.0,.1,7.8]],vent:[[.7,7.42],[2.55,4.35],[6.4,7.42],[8.3,7.42],[10.2,7.42],[14,7.42],[15.8,7.42],[21,7.42]]},
  {...frame(94.5,[-86.975,-141.484],.3,1.26),w:11.07,win:[[4.66,4.95,1.66,1.36,0]],door:[],pipe:[],vent:[[1.2,7.25],[5.1,7.4],[5.85,7.4],[1.2,3.7],[6.65,3.55],[7.05,3.55]]},
  {...frame(184.5,[-84.294,-175.545],1.28,9.46),w:24.42,win:[[.86,5.22,1.72,1.30,0],[2.72,5.22,1.72,1.30,0],[6.92,5.22,1.0,1.30,0],[8.14,5.22,1.72,1.30,0],[.86,1.32,1.72,1.30,0],[2.72,1.32,1.72,1.30,0],[6.34,1.32,1.66,1.30,0]],door:[[8.22,.45,1.72,2.0,0]],pipe:[[.93,.1,7.8],[1.03,.1,7.8],[5.25,.7,6.3],[5.45,.7,6.3],[6.62,.1,7.8],[6.74,.1,7.8],[10.7,.7,6.2],[12.2,.1,7.8],[17.72,.1,7.8],[23.1,.1,7.8]],vent:[[2.1,7.42],[3.35,7.42],[7.55,7.42],[8.75,7.42],[2.1,3.65],[3.35,3.65],[7.5,3.65],[5.1,4.85],[5.85,4.85],[.4,4.85],[10.4,4.85],[5.1,1.0],[5.85,1.0]],unit:[[2.1,.33],[3.4,.33],[4.6,.33]],cabinet:[[.35,1.30,1.45]]},
  {...frame(274.5,[-70.008,-174.42],9.48,1.93),w:11.07,win:[],door:[[4.70,4.35,1.66,2.10,1],[4.70,.42,1.56,2.05,0]],pipe:[[7.45,.1,7.8]],vent:[],unit:[[9.15,1.25],[10.25,1.25],[9.15,.45],[10.25,.45]]}]}]
export function maker(){
 const P=[],K=[],V=[],I=[]
 const quad=(a,b,c,d,t,uv=[0,0,0,0,0,0,0,0])=>{const n=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)K.push(...t);V.push(...uv);I.push(n,n+1,n+2,n,n+2,n+3)}
 const mesh=(name,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.name=name;o.castShadow=o.receiveShadow=true;return o}
 return {quad,mesh}
}
function build(b,light){
 const root=new T.Group(),wall=maker(),trim=maker(),glass=maker(),alu=[.70,.715,.73],black=[.030,.033,.040],hood=[.44,.46,.48]
 root.name=b.name
 for(const f of b.faces){
  const at=(u,y,d)=>[f.o[0]+f.x[0]*u+f.n[0]*d,y,f.o[1]+f.x[1]*u+f.n[1]*d]
  const box=(u0,u1,y0,y1,d0,d1,t,m=trim)=>{
   m.quad(at(u0,y0,d1),at(u1,y0,d1),at(u1,y1,d1),at(u0,y1,d1),t);m.quad(at(u0,y0,d0),at(u0,y0,d1),at(u0,y1,d1),at(u0,y1,d0),t);m.quad(at(u1,y0,d1),at(u1,y0,d0),at(u1,y1,d0),at(u1,y1,d1),t)
   m.quad(at(u0,y1,d1),at(u1,y1,d1),at(u1,y1,d0),at(u0,y1,d0),t);m.quad(at(u0,y0,d0),at(u1,y0,d0),at(u1,y0,d1),at(u0,y0,d1),t)}
  // 開口を抜いた壁。窓の上下左右で帯に分ける。
  const open=[...f.win.map(q=>q.slice(0,4)),...f.door.map(q=>q.slice(0,4))],us=[...new Set([0,f.w,...open.flatMap(q=>[q[0],q[0]+q[2]])])].sort((x,y)=>x-y)
  for(let i=0;i<us.length-1;i++){
   const a=us[i],c=us[i+1];if(c-a<.004)continue
   const cut=open.filter(q=>q[0]<c-.002&&q[0]+q[2]>a+.002).map(q=>[q[1],q[1]+q[3]]).sort((x,y)=>x[0]-y[0]);let y=-.03
   for(const [l,h] of [...cut,[b.top,b.top]]){if(l>y+.004)wall.quad(at(a,y,.02),at(c,y,.02),at(c,l,.02),at(a,l,.02),[1,1,1],[a,y,c,y,c,l,a,l]);y=Math.max(y,h)}
  }
  // 約1.82mごとの縦の見切りと、角の役物、足元の水切り
  const n=Math.round(f.w/1.82);for(let i=0;i<=n;i++){const u=Math.min(f.w-.035,Math.max(.0,f.w*i/n-.0175)),e=i===0||i===n;box(e&&i?u-.03:u,e&&!i?.065:u+.035,-.03,b.top,.02,e?.050:.042,e?[.055,.058,.066]:black)}
  box(0,f.w,.02,.09,.02,.055,[.05,.053,.06])
  const sash=(u,y,w,h,rail)=>{
   const r=.045,z=-.045,i=-.085
   for(const q of [[u,u+w,y,y+r],[u,u+w,y+h-r,y+h],[u,u+r,y,y+h],[u+w-r,u+w,y,y+h]])box(q[0],q[1],q[2],q[3],-.12,.045,alu)
   box(u-.03,u+w+.03,y-.03,y+.012,.0,.075,alu)
   if(rail)box(u,u+w,y+h-rail-.035,y+h-rail+.035,-.12,.04,alu)
   const top=y+h-(rail||0),m=u+w/2
   for(const [a,c,d]of [[u+r,m+.025,i],[m-.025,u+w-r,z]]){
    for(const q of [[a,c,y+r,y+r+.05],[a,c,top-.075,top-.035],[a,a+.032,y+r,top-.035],[c-.032,c,y+r,top-.035]])box(q[0],q[1],q[2],q[3],d-.02,d+.012,alu)
   }
   if(rail)box(m-.018,m+.018,top,y+h-r,-.1,.02,alu)
   const seed=Math.abs(S(u*12.9+y*78.2+f.o[0])*43758.5)%1
   glass.quad(at(u+r,y+r,-.07),at(u+w-r,y+r,-.07),at(u+w-r,y+h-r,-.07),at(u+r,y+h-r,-.07),[seed,w,h],[0,0,1,0,1,1,0,1])
  }
  for(const q of f.win)sash(...q)
  for(const [u,y,w,h,up]of f.door){
   // アルミの両引き戸。上がガラス、下が板。
   const m=u+w/2,kick=y+h*(up?.42:.45)
   for(const q of [[u,u+w,y+h-.05,y+h],[u,u+.05,y,y+h],[u+w-.05,u+w,y,y+h],[m-.045,m+.045,y,y+h],[u,u+w,kick-.05,kick+.03],[u,u+w,y,y+.06]])box(q[0],q[1],q[2],q[3],-.10,.045,alu)
   trim.quad(at(u,y,-.055),at(u+w,y,-.055),at(u+w,kick,-.055),at(u,kick,-.055),[.60,.615,.63])
   glass.quad(at(u+.05,kick,-.07),at(u+w-.05,kick,-.07),at(u+w-.05,y+h-.05,-.07),at(u+.05,y+h-.05,-.07),[.93,w,h],[0,0,1,0,1,1,0,1])
   for(const e of[-1,1])box(m+e*.085-.012,m+e*.085+.012,kick+.02,kick+.32,.045,.085,[.45,.46,.47])
   box(m-.30,m+.30,y+h+.16,y+h+.24,.02,.13,[.86,.84,.78])
  }
  for(const [u,y0,y1]of f.pipe){box(u-.045,u+.045,y0,y1,.03,.125,black);for(let y=y0+.5;y<y1;y+=1.35)box(u-.062,u+.062,y,y+.035,.02,.13,[.06,.063,.07])}
  // 換気の蓋。上が丸く、下が開く。
  for(const [u,y]of f.vent)for(let i=0;i<6;i++){const a=i*15*rad,c=(i+1)*15*rad,g=(q,e)=>at(u+e*.105,y+.12*S(q)+.0,.02+.15*C(q));trim.quad(g(a,-1),g(a,1),g(c,1),g(c,-1),hood);for(const e of[-1,1])trim.quad(at(u+e*.105,y,.02),g(a,e),g(c,e),at(u+e*.105,y,.02),hood)
   if(!i){trim.quad(at(u-.105,y-.09,.17),at(u+.105,y-.09,.17),at(u+.105,y,.17),at(u-.105,y,.17),hood);for(const e of[-1,1])trim.quad(at(u+e*.105,y-.09,.02),at(u+e*.105,y-.09,.17),at(u+e*.105,y,.17),at(u+e*.105,y,.02),hood)}}
  for(const [u,y]of f.unit||[]){
   const w=.42,h=.33,t=[.74,.735,.70],d=.62;box(u-w,u+w,y-h,y+h,.27,d,t);box(u-w-.01,u+w+.01,y+h,y+h+.025,.25,d+.02,[.79,.785,.75])
   const cx=u-.10,R=.255,ring=(r0,r1,k,z)=>{for(let i=0;i<28;i++){const a=i/28*6.2832,c=(i+1)/28*6.2832;trim.quad(at(cx+C(a)*r0,y+S(a)*r0,d+z),at(cx+C(c)*r0,y+S(c)*r0,d+z),at(cx+C(c)*r1,y+S(c)*r1,d+z),at(cx+C(a)*r1,y+S(a)*r1,d+z),k)}}
   ring(0,R,[.055,.058,.062],.004);for(let r=.05;r<R;r+=.034)ring(r,r+.008,[.60,.60,.58],.018);for(let i=0;i<4;i++){const a=i*Math.PI/4;const p=[C(a)*R,S(a)*R],q=[-S(a)*.005,C(a)*.005];trim.quad(at(cx-p[0]-q[0],y-p[1]-q[1],d+.02),at(cx+p[0]-q[0],y+p[1]-q[1],d+.02),at(cx+p[0]+q[0],y+p[1]+q[1],d+.02),at(cx-p[0]+q[0],y-p[1]+q[1],d+.02),[.60,.60,.58])}
   for(const e of[-.3,.3])box(u+e-.05,u+e+.05,y-h-.07,y-h,.27,d,[.10,.10,.11])
  }
  for(const [u,w,h]of f.cabinet||[]){box(u,u+w,.12,h,.06,.62,[.060,.064,.072]);box(u+w/2-.004,u+w/2+.004,.16,h-.04,.62,.626,[.012,.012,.014]);box(u+w/2+.05,u+w/2+.075,h*.5,h*.5+.14,.62,.645,[.42,.43,.44])}
  if(b.eave&&f.w>20){
   // 折板の屋根の小口。山が約44cmごとに並ぶ。
   const k=Math.round((f.w+.02)/.44),p=(f.w+.02)/k,y0=b.top+.02,y1=b.top+.36,t=[.60,.625,.64],s=[.33,.35,.37],D=.56,B=-.5
   for(let i=0;i<k;i++){const u=i*p,a=[[u,y0],[u+p*.16,y0],[u+p*.34,y1],[u+p*.66,y1],[u+p*.84,y0],[u+p,y0]];for(let j=0;j<5;j++)trim.quad(at(a[j][0],a[j][1],D),at(a[j+1][0],a[j+1][1],D),at(a[j+1][0],a[j+1][1],B),at(a[j][0],a[j][1],B),j%2?s:t)}
   box(0,f.w,b.top-.02,b.top+.03,.02,.09,black)
  }
 }
 const skin=light.material(10,null,[.040,.044,.054]);skin.side=T.DoubleSide
 // 横張りの板。働き幅約36cm、合わせ目は細い影と下端の光。
 mixin(skin,'float lambert=sat(dot(n,sun));',`
   {
    float lapQ=U.y/.362,aaL=clamp(fwidth(lapQ),.002,1.),inL=fract(lapQ),fadeL=1.-smoothstep(.20,.55,aaL);
    float seam=1.-smoothstep(.030,.030+aaL,min(inL,1.-inL));
    float boardL=fract(sin(floor(lapQ)*91.7+floor(U.x/1.82)*47.3)*43758.5);
    base=vec3(.046,.050,.060)*(.93+.14*boardL);
    base*=1.-.66*seam*fadeL;
    base+=vec3(.030,.033,.039)*fadeL*(1.-smoothstep(.0,.030+aaL,abs(inL-.055)));
    base*=.92+.16*texture2D(grain,U*vec2(.43,1.9)).g;
    gloss=.060;
   }`)
 const metal=light.material(10,null,[1,1,1],true);metal.side=T.DoubleSide
 const pane=paneSkin(light)
 root.add(wall.mesh(b.name+'・横張りの外壁',skin),trim.mesh(b.name+'・窓枠と配管',metal),glass.mesh(b.name+'・窓とカーテン',pane))
 return root
}
export function paneSkin(light){
 const pane=light.material(9,null,[1,1,1],true);pane.side=T.DoubleSide
 // ガラスの奥のカーテン。襞の数と閉じ具合は窓ごとに変える。
 mixin(pane,'float lambert=sat(dot(n,sun));',`
   float seedW=base.r,widthW=max(base.g,.2),drawn=step(seedW,.55)+step(.93,seedW)*0.;
   float openW=seedW>.92?.0:drawn>.5?.5:mix(.13,.30,fract(seedW*7.3));
   float sideW=min(U.x,1.-U.x),foldW=U.x*widthW*8.5+.35*sin(U.x*widthW*21.+seedW*30.)+.10*sin(U.y*5.+seedW*9.);
   float curtain=1.-smoothstep(openW-.012,openW+.004,sideW+.012*sin(U.y*6.+seedW*20.));
   float pleat=.5+.5*sin(foldW*6.2832);pleat=mix(.62,pleat,1.-smoothstep(.15,.5,fwidth(foldW)));
   vec3 clothW=vec3(.30,.415,.425)*(.58+.52*pleat);
   base=mix(vec3(.040,.046,.052)*(1.2-.5*U.y),clothW,curtain);
   gloss=.05;
 `)
 mixin(pane,'if(any(isnan(result))',`
   {
    float facingW=max(dot(n,view),0.),coatW=.055+.60*pow(1.-facingW,4.);vec3 rayW=reflect(-view,n);
    vec3 skyW=atmosphere(vec3(rayW.x,max(rayW.y,.02),rayW.z))*.85;
    if(rayW.y<.16)skyW=mix(vec3(.085,.115,.060),skyW,smoothstep(.02,.16,rayW.y));
    result=mix(result,skyW,coatW*(1.-.75*after));
   }
 `)
 return pane
}
export function prefabOffices(scene,light){const root=new T.Group();root.name='黒い事務棟の外壁';for(const b of blocks)root.add(build(b,light));scene.add(root)}
// 写真を貼った元の壁を抜き、残る階段や屋根の縁を塗装の色にする。近景にも軽い形にも使う。
export function clearPrefab(meshes,key,far=false){
 const b=blocks[key==='17'?0:1]
 for(const o of meshes){
  const g=o.geometry,p=g?.attributes.position,I=g?.index?.array;if(!p?.array||!I)continue
  const tol=far?.75:.16
  for(const f of b.faces){
   const near=i=>{const a=p.getX(i)-f.o[0],c=p.getZ(i)-f.o[1],d=a*f.n[0]+c*f.n[1],u=a*f.x[0]+c*f.x[1];return Math.abs(d)<tol&&u>-.35&&u<f.w+.35&&p.getY(i)<b.top+(b.eave&&f.w>20?.5:.06)}
   const wild=(i,j,k)=>{const y=[p.getY(i),p.getY(j),p.getY(k)],ax=p.getX(j)-p.getX(i),az=p.getZ(j)-p.getZ(i),bx=p.getX(k)-p.getX(i),bz=p.getZ(k)-p.getZ(i),up=az*bx-ax*bz,nx=(y[1]-y[0])*bz-az*(y[2]-y[0]),nz=ax*(y[2]-y[0])-(y[1]-y[0])*bx;return Math.abs(up)<.5*Math.hypot(nx,nz)}
   for(let t=0;t<I.length;t+=3){const i=I[t],j=I[t+1],k=I[t+2];if(i!==j&&near(i)&&near(j)&&near(k)&&wild(i,j,k))I[t]=I[t+1]=I[t+2]=i}
  }
  g.index.needsUpdate=true
  const m=o.material,[x,z,a,w,l]=b.box;if(!m?.fragmentShader||m.fragmentShader.includes('prefabPaint'))continue
  mixin(m,'float lambert=sat(dot(n,sun));',`
   // prefabPaint 階段、軒、塀の塗装
   {
    vec2 atP=P.xz-vec2(${x.toFixed(2)},${z.toFixed(2)});atP=vec2(dot(atP,vec2(${C(a*rad).toFixed(6)},${S(a*rad).toFixed(6)})),dot(atP,vec2(${(-S(a*rad)).toFixed(6)},${C(a*rad).toFixed(6)})));
    if(abs(atP.x)<${w.toFixed(2)}&&abs(atP.y)<${l.toFixed(2)}&&P.y>.02&&P.y<9.${b.eave?'&&!(atP.x<-14.6&&abs(n.y)<.3&&P.y<7.8&&abs(atP.y)<6.5)':''}){
     vec3 paintP=P.y>${(b.top-.03).toFixed(2)}?vec3(.245,.265,.30):vec3(${b.stair.join(',')});
     if(n.y>.8&&P.y>${(b.top-.03).toFixed(2)})paintP=vec3(.62,.64,.66);
     ${b.eave?`if(abs(n.y)<.3&&P.y<1.75&&atP.y<-7.2){float slatP=dot(P.xz,vec2(.9962,.0872))/.105;float gapP=abs(fract(slatP)-.5);paintP=vec3(.115,.088,.072)*(.85+.3*fract(sin(floor(slatP)*37.1)*4375.5))*(1.-.7*smoothstep(.40,.46,gapP)*(1.-smoothstep(.2,.6,fwidth(slatP))));}`:''}
     base=paintP*(.95+.10*texture2D(grain,vec2(P.x+P.z,P.y)*.7).g);
    }
   }
  `);m.needsUpdate=true
 }
}
