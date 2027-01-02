import * as T from './lib/three.module.min.js'
// 離れて見る軽い形（2-…）の壁を、近くの形の壁の面へそろえる。軽い形は0.3〜1.1mずれていて、面の位置で描く壁の素材と、壁に付けた窓が合わなかった。
// 各行は、近くの形の壁の外向きの向き(nx,nz)、原点からの距離、許すずれ。
const planes={
 38:[[-.2846,.9587,-12.12,.4],[.9586,.2846,-186.4,.3],[-.9586,-.2846,258.99,.3]],
 40:[[-.2847,.9586,30.19,1],[.2848,-.9586,-3.10,1],[.9586,.2847,-215.54,1.2],[-.0096,1,-35.96,1]],
 71:[[-.2845,.9587,155.01,.8],[.2845,-.9587,-134.21,.4],[.9587,.2845,-113.5,1.2],[-.4767,-.8791,10.64,.6],[-.9587,-.2846,144.29,.8],[-.8791,.4767,219.17,.6],[.8791,-.4767,-193.37,.4]],
 76:[[.0715,-.9974,-5.06,.5],[.1272,.9919,-31.41,.7],[.9997,-.0226,-256.07,.3]]
}
export function alignFarWalls(meshes,group){
 let moved=0
 for(const m of meshes){
  if(m.userData.group!==group||!m.userData.label?.startsWith('2-'))continue
  const p=m.geometry?.attributes.position,ix=m.geometry?.index?.array
  if(!p||!ix||!planes[group])continue
  const a=p.array,key=i=>a[3*i].toFixed(2)+','+a[3*i+2].toFixed(2)
  for(const [nx,nz,d,tol]of planes[group]){
   // その向きを向いた、壁の面から近い三角形の角だけを集める。同じ平面位置の屋根や軒の角も一緒に動かす。
   const spots=new Set()
   for(let t=0;t<ix.length;t+=3){
    const [i,j,k]=[ix[t],ix[t+1],ix[t+2]]
    const ux=a[3*j]-a[3*i],uy=a[3*j+1]-a[3*i+1],uz=a[3*j+2]-a[3*i+2],vx=a[3*k]-a[3*i],vy=a[3*k+1]-a[3*i+1],vz=a[3*k+2]-a[3*i+2]
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)
    if(l<1e-6||(x*nx+z*nz)/l<.985)continue
    const q=[i,j,k].map(v=>a[3*v]*nx+a[3*v+2]*nz-d)
    if(q.every(v=>Math.abs(v)<tol))for(const v of[i,j,k])spots.add(key(v))
   }
   const shift=[]
   for(let i=0;i<p.count;i++)if(spots.has(key(i)))shift.push(i)
   for(const i of shift){const off=a[3*i]*nx+a[3*i+2]*nz-d;if(Math.abs(off)>tol)continue;a[3*i]-=off*nx;a[3*i+2]-=off*nz;moved++}
  }
  p.needsUpdate=true
 }
 return moved
}
// アンゴラ館の軒。元の形は軒が8.5mで、正面の骨組みの上（7.48m）から頭を出していた。実写900-2と898-0では骨組みの上がそのまま空に接し、軒は7.6mより下に隠れる。
export function lowerAngolaEave(meshes){
 for(const m of meshes){
  const p=m.userData.group===88&&m.geometry?.attributes.position;if(!p?.array?.length)continue
  const a=p.array,o=m.position;let hit=false
  for(let i=0;i<a.length;i+=3){
   const x=a[i]+o.x,z=a[i+2]+o.z,s=-.9587*x-.2843*z,d=-.2843*x+.9587*z
   if(a[i+1]>8.1&&a[i+1]<8.7&&s>66&&s<111&&d>144.5&&d<161.3){a[i+1]=a[i+1]>8.35?7.79:7.12;hit=true} // 館内の展示室の天井（7.75m）より上
  }
  if(hit)p.needsUpdate=true
 }
}
// 英国館の白い穴あきの箱。近くの形では立体の箱が付くので、軽い形の面にだけ、出っ張りと引っ込みの市松、上の箱の影、所々の窓、足元の硝子を描く。
// 箱は幅0.625m、高さ0.62m（元の壁の画像と実写886の間隔）。
export const farPaint={
// イタリア館の東の外階段と黒い塔。近くの形と同じ位置に、木の格子の手すり、灰色の桁、奥の逆向きの段を描く。
40:`{vec2 a40f=vec2(.9594,.2821),b40f=vec2(-.2821,.9594);float ea=dot(P.xz,a40f),eb=dot(P.xz,b40f);
      if(P.x> -212.7&&P.x< -205.4&&P.y>.02&&abs(n.y)<.4){
        if(ea> -213.15&&eb<9.&&eb> -6.2)base=vec3(.245,.25,.29);
        else if(eb<22.2&&eb> -14.6){
          bool face40=abs(dot(n.xz,a40f))>.9;float s40=clamp((-.2821*P.x+.9594*P.z-14.8)/4.75,0.,1.);
          float up40=mod(7.9+2.56*s40-P.y,5.12),down40=mod(7.9-2.56*s40-P.y,5.12),px40=max(length(fwidth(P)),.001);
          vec3 wood40=vec3(.62,.49,.37)*mix(.86,.62+.5*step(.35,fract(dot(P.xz,face40?b40f:a40f)/.115)),1.-smoothstep(.03,.09,px40));
          // 階段の無い所と、段の間に見える奥は、東の壁と同じ木の板。
          float pl40=eb/.148,pa40=max(fwidth(pl40),.002);
          base=vec3(.760,.612,.460)*(1.+.13*(1.-smoothstep(.3,1.,pa40))*(fract(sin(floor(pl40)*12.9898)*43758.5)-.5)+.16*(texture2D(grain,vec2(eb*.31,P.y*.06)).r-.5));
          if(eb>13.2&&eb<21.2&&P.y<9.){
            base*=.72; // 階段の陰になる奥の壁。
            if(down40<1.)base=wood40*.55;else if(down40<1.55)base=vec3(.24,.265,.285);
            if(up40<1.)base=wood40;else if(up40<1.57)base=vec3(.40,.44,.47);
          }
          gloss=.05;
        }
      }}`,
71:`{vec2 a71f=vec2(.9587,.2845),b71f=vec2(-.2845,.9587),k71f=vec2(-.8791,.4767);
      float fS=step(abs(dot(P.xz,b71f)-155.01),.15)*step(.95,dot(n.xz,b71f)),fW=step(abs(dot(P.xz,a71f)+144.29),.15)*step(.95,-dot(n.xz,a71f)),fK=step(abs(dot(P.xz,k71f)-219.17),.15)*step(.95,dot(n.xz,k71f));
      if(max(fS,max(fW,fK))>.5){
        float s71=fS>.5?dot(P.xz,a71f):fW>.5?dot(P.xz,b71f):dot(P.xz,vec2(.4767,.8791));
        vec2 grid=vec2(s71/.625,(P.y-2.75)/.62),cellF=floor(grid),in71=fract(grid),pxF=max(fwidth(grid),vec2(.001));
        float proud=mod(cellF.x+cellF.y,2.),seen=1.-smoothstep(.25,.7,max(pxF.x,pxF.y));
        float pick=fract(sin(dot(cellF,vec2(12.99,78.23)))*4375.5);
        float shade71=mix(.80,1.,proud)*(1.-.42*(1.-proud)*smoothstep(.70,.80,in71.y));
        float pane71=step(pick,.05)*(1.-proud);
        vec2 dot71=abs(fract(in71*4.)-.5);float dots=(1.-step(.23,max(dot71.x,dot71.y)))*(1.-smoothstep(.05,.13,max(pxF.x,pxF.y)));
        vec3 white71=vec3(.80,.805,.80);
        base=white71*mix(.90,shade71,seen);
        base=mix(base,vec3(.17,.19,.21),max(pane71*seen,dots*.72));
        if(P.y<2.75){float bar=s71/1.25,ba=max(fwidth(bar),.001);base=mix(vec3(.105,.12,.13),vec3(.20,.21,.22),(1.-smoothstep(.03,.03+ba,min(fract(bar),1.-fract(bar))))*min(1.,.06/ba));gloss=.3;}
        else gloss=.05;
      }}`
}
// アンゴラ館の大きい棟の屋根。空中写真では、長い向きの中央に棟の線があり、両側へ低い勾配で下りる白い折板。棟の高さは館内の天井と、正面の骨組みに隠れることから決めた近似。
export function angolaRoof(scene,light){
 const at=(s,d,y)=>[-.9587*s-.2843*d,y,-.2843*s+.9587*d],a=67.8,b=109.9,P=[],U=[],J=[],N=[]
 const rows=[[144.95,7.8],[152.95,8.36],[161.0,7.8]]
 for(let k=0;k<2;k++)for(const s of[a,b])for(const [d,y]of[rows[k],rows[k+1]]){P.push(...at(s,d,y));const t=k?1:-1;N.push(-.2843*t*.07,.9976,.9587*t*.07);U.push(.3,.3)}
 for(const o of[0,4])J.push(o,o+1,o+2,o+2,o+1,o+3)
 // 両端の妻の三角の板。
 for(const s of[a,b]){const o=P.length/3,t=s===a?-1:1;for(const [d,y]of rows){P.push(...at(s,d,y));N.push(-.9587*t,0,-.2843*t);U.push(.3,.3)}J.push(o,o+1,o+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const m=light.material(5,null,[.77,.81,.82]),spot='base*=.89+tile*.237;'
 if(!m.fragmentShader.includes(spot))throw Error('アンゴラ館の屋根の材質')
 m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace(spot,`{float x=dot(P.xz,vec2(.9587,.2843))/.5,rib=fract(x),rw=max(fwidth(x),.001);
     base*=1.-(1.-smoothstep(.15,.6,rw))*(.16*smoothstep(.50,.56,rib)*(1.-smoothstep(.94,1.,rib))+.10*(1.-smoothstep(.0,.05,abs(rib-.53))));}`)
 const mesh=new T.Mesh(g,m);mesh.name='アンゴラ館の折板の屋根';scene.add(mesh);return mesh
}
// 足元の小さな付属は、約200mより遠くでは1画素より細くなる。建物の窓や塀は対象にしない。
const small=['アンゴラ館の正面の足元','アンゴラ館の前の黄色い線と軒下の床','アンゴラ館の鉢の草','ポーランド館の前庭の縁と気球の台','ポーランド館の入口脇の木の格子','ルーマニア館の誘導ブロック','ルーマニア館の大窓の枠','シンガポール館の北の長椅子','いのち動的平衡館の西の戸','オマーン館の植え床の岩']
export function dropSmall(scene,reach=200){
 const box=new T.Box3(),c=new T.Vector3();let n=0
 for(const name of small){
  const o=scene.getObjectByName(name);if(!o||!o.parent||o.parent.isLOD)continue
  box.setFromObject(o).getCenter(c)
  const lod=new T.LOD(),parent=o.parent;lod.name=name+'（近くだけ）';lod.position.copy(c)
  o.position.sub(c);lod.addLevel(o,0);lod.addLevel(new T.Group(),reach);parent.add(lod);n++
 }
 return n
}
