// スペイン館の南・東・西の外壁。実物は赤茶の板を縦に張り、東西は2mごとに張り出す縦の柱が並ぶ。
// 元の画像は屋根の空撮や別の館の写真が壁に当たっていたので、形はそのまま、面を貼り替えて窓を彫り込む。
// 板の幅、段違いの横目地、青いカーテン、窓の位置、塀は協会の360度実写 362・370（方位218〜257）と元の形から読んだ。
import * as T from './lib/three.module.min.js'
const A=-.9848864,B=-.1732015,x0=-42.77061,z0=-237.97895
const world=(u,y,r)=>[x0+A*u+B*r,y,z0-B*u+A*r]
const f=x=>Number(x).toFixed(4)
// 南面の窓 [左u,右u,下,上,縦桟の数]。uは西が正。
const south=[[2.85,4.89,9.79,12.29,1],[-6.75,-2.81,9.91,12.41,2],[-.30,.65,6.50,8.37,1],[-4.47,-.92,6.50,8.37,2],[-3.49,-.64,1.37,3.24,2]]
// 東面と西面の窓 [奥のr,手前のr,下,上]
const pair=r=>[[r,r+1.48,14.67,15.55]]
const east=[[-51.59,-50.59,9.36,12.41],[-51.59,-50.59,6.27,8.37],[-49.59,-48.60,9.36,12.41],[-49.59,-48.60,6.27,8.37],[-45.59,-44.59,11.25,12.15],[-15.56,-14.56,9.36,10.26],
 ...[-45.79,-43.79,-31.78,-29.78,-17.77,-15.78].flatMap(pair)]
const low=[[-52.23,-47.94,.88,3.24],[-43.95,-41.26,.88,3.24],[-38.92,-35.28,.88,3.24]]
const west=[[-51.58,-50.58,9.36,12.41],[-51.58,-50.58,6.27,8.37],[-49.58,-48.59,9.36,11.46],[-49.58,-48.59,6.27,8.37],[-11.43,-10.59,9.07,10.62],
 ...[-45.80,-43.80,-31.79,-29.80,-17.79,-15.79].flatMap(pair),[-45.80,-44.32,4.23,5.11],[-43.80,-42.33,4.23,5.11],[-31.79,-30.32,5.06,5.94],[-29.80,-28.32,5.16,6.04],[-17.79,-16.31,5.84,6.72],[-15.79,-14.32,5.94,6.82]]
// 東西の壁は奥から手前へ少しずつ開く。uは r の一次式。
const slope=.0793
const faces=[
 {n:[0,-1],at:(s,y,d)=>world(s,y,-53.024-d),dir:-1,win:south},
 {n:[-1,-slope],at:(s,y,d)=>world(-7.7485-slope*(s+53.02)-d,y,s+d*slope),dir:1,win:east},
 {n:[-1,-slope],at:(s,y,d)=>world(-4.79-slope*(s+53.02)-d,y,s+d*slope),dir:1,win:low},
 {n:[1,-slope],at:(s,y,d)=>world(7.65+slope*(s+53.02)+d,y,s+d*slope),dir:-1,win:west}]
function maker(){
 const P=[],K=[],V=[],I=[]
 let flip=false
 const quad=(a,b,c,d,t,uv=[0,0,1,0,1,1,0,1])=>{if(flip){[a,b,c,d]=[b,a,d,c];uv=[uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]]}const n=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)K.push(...t);V.push(...uv);I.push(n,n+1,n+2,n,n+2,n+3)}
 const mesh=(name,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;return m}
 return {quad,mesh,turn(v){flip=v}}
}
const mixin=(m,at,add)=>{if(!m.fragmentShader.includes(at))throw Error('スペイン館の壁: 差し込み位置がありません');m.fragmentShader=m.fragmentShader.replace(at,()=>add+at);return m}
export function spainRear(scene,building,light){
 // 窓の所の元の三角形を抜く
 const g=building.geometry,p=g.attributes.position,I=Array.from(g.index.array),keep=[]
 const local=i=>{const x=p.getX(i)-x0,z=p.getZ(i)-z0;return [x*A-z*B,p.getY(i),x*B+z*A]}
 let cut=0
 for(let t=0;t<I.length;t+=3){
  const q=[local(I[t]),local(I[t+1]),local(I[t+2])];let hit=false
  for(const face of faces){
   const s=face.n[0]?2:0
   hit=face.win.some(([a,b,l,h])=>q.every(v=>v[s]>a-.04&&v[s]<b+.04&&v[1]>l-.03&&v[1]<h+.03&&(s?Math.abs(v[0]-(face===faces[2]?-4.79-slope*(v[2]+53.02):face.n[0]<0?-7.7485-slope*(v[2]+53.02):7.65+slope*(v[2]+53.02)))<.075:Math.abs(v[2]+53.024)<.03)))
   if(hit)break
  }
  if(hit)cut++;else keep.push(I[t],I[t+1],I[t+2])
 }
 const count=faces.reduce((a,v)=>a+v.win.length,0)
 if(cut!==count*2)console.warn('スペイン館の窓: 抜いた三角形',cut,'予定',count*2)
 building.userData.rearWindows=[cut,count*2]
 g.setIndex(keep)
 const m=building.material
 mixin(m,'float lambert=sat(dot(n,sun));',`
  // spainRear
  {
   vec2 qR=P.xz-vec2(${f(x0)},${f(z0)});vec3 kR=vec3(dot(qR,vec2(${f(A)},${f(-B)})),P.y,dot(qR,vec2(${f(B)},${f(A)})));
   vec2 nR=vec2(dot(n.xz,vec2(${f(A)},${f(-B)})),dot(n.xz,vec2(${f(B)},${f(A)})));
   bool sideR=abs(kR.x)>10.4&&kR.z<2.&&kR.y<16.9&&!(abs(nR.x)>.5&&abs(nR.y)>.3)&&!(kR.y>7.35&&kR.y<8.6&&abs(nR.x)>.9&&kR.z>-3.95)&&(kR.z<-3.95||abs(nR.x)>.5); // 正面の横板の前と上は板と同じ青緑（来場者5人の写真）
   if((kR.z<-10.05||sideR)&&abs(kR.x)<13.4){
    vec3 clay=vec3(.875,.685,.555);
    if(n.y>.7){
     if(kR.y>16.6){
      // 屋根: 端は淡い板金の笠木、中は灰色の防水の床。南の端に機械の置き場。
      float rimR=min(min(kR.x+8.7+(-53.02-kR.z)*-.079,8.6-kR.x+(kR.z+53.02)*.079),kR.z+53.02);
      base=rimR<1.05||kR.z>-13.?vec3(.70,.735,.75):kR.z<-49.?vec3(.40,.41,.415):vec3(.575,.59,.575);
      // 広い濃淡は付けず、空中写真で読める低い継ぎ目の線と、ごく細かい粒だけにする
      if(rimR>=1.05&&kR.z<=-13.&&kR.z>=-49.){float ridR=abs(kR.x-(-4.28)),wrR=max(fwidth(kR.x),1e-4);base*=1.-.20*(1.-smoothstep(.10,.10+wrR,ridR))*min(1.,.2/wrR);}
      base*=.985+.03*texture2D(grain,kR.xz*1.7).g;gloss=.03;
     }else base=clay*.8;
    }else if(n.y<-.7){
     base=clay*vec3(.86,.78,.74)*(.93+.14*texture2D(grain,kR.xz*.6).g);gloss=.03;
    }else{
     bool rearR=nR.y<-.9&&kR.z<-52.95;
     bool wallR=rearR||(abs(nR.x)>.98&&abs(nR.y)>.05);
     float sR=rearR?kR.x:kR.z,aS=max(fwidth(sR),1e-4),aY=max(fwidth(kR.y),1e-4);
     float mottle=texture2D(grain,vec2(sR,kR.y)*vec2(.93,.61)).g,fineR=texture2D(grain,vec2(sR,kR.y)*vec2(3.1,1.7)).r;
     if(wallR){
      // 板は幅約0.93m。横の合わせ目は1枚ごとに高さが違う。
      float pitchR=rearR?.932:2.;float cR=sR/pitchR,iR=floor(cR),gapR=abs(fract(cR+.5)-.5)*pitchR;
      float hR=fract(sin(iR*71.93+(rearR?0.:nR.x*13.))*43758.5);
      float yR=(kR.y+hR*3.1)/3.12,jR=floor(yR),gapY=abs(fract(yR+.5)-.5)*3.12;
      float toneR=fract(sin(iR*12.98+jR*78.23)*43758.5);
      float lineR=max((1.-smoothstep(.006,.006+aS,gapR))*min(1.,.013/aS),(1.-smoothstep(.004,.004+aY,gapY))*min(1.,.009/aY)*.75);
      // 裏は淡い黄土色で、板ごとの差は小さい（来場者3人の昼の写真: 食べログ、odekake、norinoribenben）
      base=rearR?vec3(.90,.775,.66)*(.95+.08*toneR)*(1.-.60*lineR):clay*(.90+.17*toneR)*(1.-.60*lineR);
     }else{
      // 張り出す柱。両面が板、先の小口は濃い赤茶の溝。
      float tipR=abs(nR.x)>.9?1.:0.;
      base=mix(clay*vec3(.97,.95,.94),clay*vec3(.70,.50,.44),tipR*.75);
      float yR=(kR.y+fract(floor(kR.z*.5)*.37)*4.)/4.1,gapY=abs(fract(yR+.5)-.5)*4.1;
      base*=1.-.35*(1.-smoothstep(.003,.003+aY,gapY))*min(1.,.007/aY);
     }
     float nearR=1.-smoothstep(8.,45.,dist);
     base*=(.90+.20*mottle)*(1.+nearR*.22*(fineR-.5));
     // 雨の跡は上の縁の下に薄く
     base*=1.-.07*smoothstep(12.,16.4,kR.y)*texture2D(grain,vec2(sR*.9,kR.y*.035)).b;
     gloss=.028;
    }
   }
  }
 `)
 const trim=maker(),glass=maker(),fence=maker()
 const clay=[.52,.33,.25],alu=[.50,.515,.51],reveal=[.44,.285,.22]
 for(const face of faces)for(const [a,b,l,h,bars=0]of face.win){
  const D=face===faces[0]?.16:.12,at=face.at;trim.turn(face.dir<0);glass.turn(face.dir<0)
  const box=(s0,s1,y0,y1,d0,d1,t)=>{
   trim.quad(at(s0,y0,d1),at(s1,y0,d1),at(s1,y1,d1),at(s0,y1,d1),t);trim.quad(at(s0,y0,d0),at(s0,y0,d1),at(s0,y1,d1),at(s0,y1,d0),t);trim.quad(at(s1,y0,d1),at(s1,y0,d0),at(s1,y1,d0),at(s1,y1,d1),t)
   trim.quad(at(s0,y1,d1),at(s1,y1,d1),at(s1,y1,d0),at(s0,y1,d0),t);trim.quad(at(s0,y0,d0),at(s1,y0,d0),at(s1,y0,d1),at(s0,y0,d1),t)}
  trim.quad(at(a,l,0),at(a,l,-D),at(a,h,-D),at(a,h,0),reveal);trim.quad(at(b,l,0),at(b,l,-D),at(b,h,-D),at(b,h,0),reveal)
  trim.quad(at(a,h,0),at(b,h,0),at(b,h,-D),at(a,h,-D),reveal);trim.quad(at(a,l,0),at(b,l,0),at(b,l,-D),at(a,l,-D),alu)
  const r=.045
  for(const q of[[a,b,l,l+r],[a,b,h-r,h],[a,a+r,l+r,h-r],[b-r,b,l+r,h-r]])box(...q,-D-.02,-D+.045,alu)
  for(let i=1;i<bars;i++){const s=a+(b-a)*(i/bars);box(s-.022,s+.022,l+r,h-r,-D-.02,-D+.04,alu)}
  if(!face.n[0]);else if(h-l>2.6)box(a+r,b-r,h-.95,h-.90,-D-.02,-D+.04,alu)
  box(a-.03,b+.03,l-.03,l+.005,-.01,.035,alu)
  const kind=face===faces[0]?.35:face===faces[2]?.60:.15,w=b-a
  const uv=face.dir<0?[1,0,0,0,0,1,1,1]:[0,0,1,0,1,1,0,1]
  glass.quad(at(a+r,l+r,-D+.005),at(b-r,l+r,-D+.005),at(b-r,h-r,-D+.005),at(a+r,h-r,-D+.005),[kind+.09*Math.abs(Math.sin(a*7.1+l)),w*.1,(h-l)*.1],uv)
 }
 // 壁の白い小さな灯具（東面の4つ）
 trim.turn(false)
 for(const y of [5.95,6.55,7.30,7.90]){const at=faces[1].at,s=-47.1;for(const [d0,d1,w,h]of[[0,.13,.065,.07]]){
  trim.quad(at(s-w,y-h,d1),at(s+w,y-h,d1),at(s+w,y+h,d1),at(s-w,y+h,d1),[.78,.78,.76]);trim.quad(at(s-w,y+h,d0),at(s+w,y+h,d0),at(s+w,y+h,d1),at(s-w,y+h,d1),[.78,.78,.76])
  trim.quad(at(s-w,y-h,d0),at(s-w,y-h,d1),at(s-w,y+h,d1),at(s-w,y+h,d0),[.7,.7,.68]);trim.quad(at(s+w,y-h,d0),at(s+w,y-h,d1),at(s+w,y+h,d1),at(s+w,y+h,d0),[.7,.7,.68])}}
 // 設備を囲う黒い板の塀。白いコンクリートの足元、板の継ぎ目、扉。位置は元の塀の形に合わせる。
 let boxS=0
 for(const m of scene.children){
  if(m.userData.group!==204||!m.geometry?.index?.array)continue
  const q=m.geometry.attributes.position,J=m.geometry.index.array;let k=0
  const inS=i=>{const x=q.getX(i),y=q.getY(i),z=q.getZ(i);return x>-22.6&&x<-16.1&&z>-195.6&&z<-181.1&&y<2.7&&y>-.1}
  for(let t=0;t<J.length;t+=3)if(inS(J[t])&&inS(J[t+1])&&inS(J[t+2])){J[t+1]=J[t+2]=J[t];k++}
  if(k)m.geometry.index.needsUpdate=true
  boxS+=k
 }
 if(boxS!==40)console.error('スペイン館の囲い: 元の箱の面の数が違います',boxS)
 const line=[[-22.02,-195.00],[-16.24,-190.99],[-17.07,-181.21],[-20.43,-181.50],[-22.07,-186.37],[-22.02,-195.00]]
 for(let i=0;i<5;i++){
  const a=line[i],b=line[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),x=[dx/L,dz/L],n=[-x[1],x[0]]
  const mid=[(a[0]+b[0])/2+19.5,(a[1]+b[1])/2+187.5],s=n[0]*mid[0]+n[1]*mid[1]>0?1:-1
  fence.turn(s<0)
  const at=(u,y,d)=>[a[0]+x[0]*u+n[0]*s*d,y,a[1]+x[1]*u+n[1]*s*d]
  const slab=(u0,u1,y0,y1,d,t,k=0)=>{const uv=[u0,y0,u1,y0,u1,y1,u0,y1]
   fence.quad(at(u0,y0,d),at(u1,y0,d),at(u1,y1,d),at(u0,y1,d),t,uv);fence.quad(at(u0,y1,d),at(u1,y1,d),at(u1,y1,-.06),at(u0,y1,-.06),t,uv)
   fence.quad(at(u0,y0,-.02),at(u0,y0,d),at(u0,y1,d),at(u0,y1,-.02),t,uv);fence.quad(at(u1,y0,-.02),at(u1,y0,d),at(u1,y1,d),at(u1,y1,-.02),t,uv)}
  slab(-.09,L+.09,-.02,.52,.09,[.62,.625,.61]);slab(-.05,L+.05,.52,2.72,.05,[.040,.043,.052])
  // 塀の内側。骨組みの側も黒い
  fence.quad(at(L,-.02,-.06),at(0,-.02,-.06),at(0,2.72,-.06),at(L,2.72,-.06),[.045,.048,.056],[0,0,L,0,L,2.72,0,2.72])
slab(-.05,L+.05,1.615,1.640,.062,[.030,.032,.038])
  // 両開きの扉。塀の北の端から2.75〜4.75mの所（370番の実写）
  if(i===1){slab(5.14,6.05,.02,2.12,.105,[.030,.032,.038]);slab(6.07,6.98,.02,2.12,.105,[.030,.032,.038]);slab(6.05,6.07,.02,2.12,.095,[.012,.013,.016]);slab(5.06,5.14,.02,2.20,.125,[.055,.058,.066]);slab(6.98,7.06,.02,2.20,.125,[.055,.058,.066]);slab(5.06,7.06,2.12,2.20,.125,[.055,.058,.066]);slab(5.50,5.84,1.52,1.78,.112,[.78,.78,.76])}
 }
 // 囲いの中の機械。位置と大きさは空中写真。塀より低いことは370番の実写。高さは推定。送風口や側面の作りは読み取れないので描かない。
 trim.turn(false)
 const unit=(X0,Z0,X1,Z1,h,t)=>{
  const c=[[X0,Z1],[X1,Z1],[X1,Z0],[X0,Z0]],lo=t.map(v=>v*.55)
  for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.05)),ox=(b[1]-a[1])/L,oz=-(b[0]-a[0])/L
   const P=(u,y,d)=>[a[0]+(b[0]-a[0])*u/L+ox*-d,y,a[1]+(b[1]-a[1])*u/L+oz*-d]
   trim.quad(P(0,.14,0),P(L,.14,0),P(L,h,0),P(0,h,0),t);trim.quad(P(.04,-.02,-.04),P(L-.04,-.02,-.04),P(L-.04,.14,-.04),P(.04,.14,-.04),[.42,.42,.41])
   for(let k=0;k<n;k++){const u=L*k/n;if(k)trim.quad(P(u-.006,.16,.003),P(u+.006,.16,.003),P(u+.006,h-.02,.003),P(u-.006,h-.02,.003),lo)}}
  trim.quad([X0,h,Z1],[X1,h,Z1],[X1,h,Z0],[X0,h,Z0],t)
 }
 unit(-21.72,-192.60,-19.62,-188.52,2.05,[.50,.54,.56])
 unit(-21.05,-187.68,-17.02,-186.10,1.75,[.80,.80,.78])
 unit(-19.55,-185.45,-17.32,-181.72,1.75,[.80,.80,.78])
 const metal=light.material(10,null,[1,1,1],true);metal.side=T.DoubleSide
 const board=light.material(10,null,[1,1,1],true);board.side=T.DoubleSide
 mixin(board,'float lambert=sat(dot(n,sun));',`
  if(base.r<.05){
   // 焼いた杉のような黒い横板。1段が約18cm。
   float rowB=U.y/.182,aB=max(fwidth(rowB),1e-4),inB=fract(rowB),fadeB=1.-smoothstep(.25,.7,aB);
   base*=(.82+.36*fract(sin(floor(rowB)*41.3+floor(U.x/3.64)*17.1)*43758.5))*(1.-.7*fadeB*(1.-smoothstep(.03,.03+aB,min(inB,1.-inB))));
   base*=.75+.5*texture2D(grain,U*vec2(.7,3.9)).g;gloss=.05;
  }else if(base.r>.5){base*=.90+.18*texture2D(grain,U*.7).g;}
 `)
 const pane=light.material(9,null,[1,1,1],true);pane.side=T.DoubleSide
 mixin(pane,'float lambert=sat(dot(n,sun));',`
  float kindS=base.r,wideS=base.g*10.,foldS=U.x*wideS*6.2+.22*sin(U.x*wideS*9.+kindS*90.);
  float pleatS=mix(.6,.5+.5*sin(foldS*6.2832),1.-smoothstep(.12,.5,fwidth(foldS)));
  vec3 clothS=kindS>.58?vec3(.36,.40,.40):kindS>.3?vec3(.235,.425,.530):vec3(.40,.36,.30);
  base=clothS*(.66+.46*pleatS)*(.82+.25*U.y);
  if(kindS>.58)base=mix(vec3(.030,.034,.037),base,step(.56,fract(U.x*wideS/1.45)));
  gloss=.05;
 `)
 mixin(pane,'if(any(isnan(result))',`
  {
   float faceS=max(dot(n,view),0.);vec3 rayS=reflect(-view,n);vec3 skyS=atmosphere(vec3(rayS.x,max(rayS.y,.02),rayS.z))*.85;
   if(rayS.y<.16)skyS=mix(vec3(.09,.12,.065),skyS,smoothstep(.02,.16,rayS.y));
   result=mix(result,skyS,(.10+.60*pow(1.-faceS,4.))*(1.-.75*after));
  }
 `)
 const root=new T.Group();root.name='スペイン館の裏手'
 root.add(trim.mesh('スペイン館・窓枠と灯具',metal),glass.mesh('スペイン館・窓とカーテン',pane),fence.mesh('スペイン館・設備の黒い塀',board))
 scene.add(root)
}
