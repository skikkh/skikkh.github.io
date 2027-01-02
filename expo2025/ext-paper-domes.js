// コモンズ-C館の西の植え込みにある白いドーム2棟。
// 形: 協会の360度実写74を真上と正面から解いた。立ち位置 (-189.9,-119.0)、2棟の中心の間隔が空中写真と1cm以内で合う。60、62は高さと外形の確かめに使った。
// 面: ちぎった白い紙を重ね貼りした凸凹、上は縦のひだ、天辺は薄茶の縦ひだの筒と丸い穴。中は太さ約19cmの茶色の紙管の列と、低い腰掛けの輪。
// 薄茶の筒の色は、実写74（日なたの白い面との比）と大阪市の2025年の空中写真（穴を囲む輪だけ赤みが強い）の間を取った。
// 1枚ごとの紙の形と並び、腰掛けの奥行きは近似。中の置物は暗くて読めないため作らない。
import * as T from './lib/three.module.min.js'
import {part,registerPart} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
import {COLOR} from './ext-c-isle-gravel.js'
// 中心X, 中心Z, 口の向き（x,z）
export const paperDomes=[[-190.2,-127.85,.15,1],[-185.38,-124.75,-.88,.47]]
// 半径と高さ。74の左の棟の輪郭（高さ4か所）と、空中写真の外径から。62の輪郭とは0.15m以内で合う
const line=[[2.14,0],[2.2,.5],[2.18,.9],[2.05,1.3],[1.86,1.66],[1.57,2.11],[1.3,2.42],[1.14,2.57],[.96,2.7],[.8,2.87],[.65,3.04]]
export const profile=[]
for(let i=1;i<line.length;i++)for(let k=0;k<2;k++)profile.push([0,1].map(j=>line[i-1][j]+(line[i][j]-line[i-1][j])*k/2))
profile.push(line[line.length-1])
export const doorTop=2,doorHalf=.70
const WALL=.12
const gap=(r,y)=>y>=doorTop?0:Math.asin(Math.min(.9,doorHalf*Math.pow(1-Math.pow(y/doorTop,1.9),.72)*(y<.3?.9+.1*y/.3:1)/r))
// 土の道の外周と、道に沿う白い砕石の帯（道の側、草の側の順）。74の足元の画を真上に起こして読んだ
export const pathLoop=[[-190.47,-125.75],[-189.34,-125.82],[-188.87,-123.93],[-187.56,-124.27],[-187,-123.2],[-188.1,-122.39],[-188.38,-121.72],[-190,-122.19],[-189.93,-122.68],[-190.26,-123.43],[-190.46,-124.53]]
export const gravelBands=[
 [[-190.47,-125.6],[-190.46,-124.53],[-190.26,-123.43],[-189.93,-122.68],[-190.13,-121.75],[-190.5,-121.2],[-191.06,-120.99],[-192.46,-121.14]],[[-190.7,-125.6],[-190.72,-124.5],[-190.51,-123.61],[-190.2,-122.6],[-190.48,-121.88],[-190.8,-121.48],[-191.1,-121.35],[-192.41,-121.39]],
 [[-186.92,-123.3],[-188.1,-122.39],[-188.38,-121.72],[-188.47,-121.21],[-188.5,-120.6],[-188.32,-120.14],[-187.74,-119.67],[-186.8,-119.25],[-185.81,-119.12],[-184.8,-119.09],[-183.78,-119.11]],[[-186.72,-123.08],[-187.85,-122.13],[-188.07,-121.6],[-188.19,-121.07],[-188.2,-120.7],[-188,-120.48],[-187.58,-120],[-186.75,-119.53],[-185.77,-119.37],[-184.76,-119.34],[-183.74,-119.35]],
 [[-189.34,-125.72],[-188.87,-123.93],[-187.5,-124.3]],[[-189.1,-125.72],[-188.71,-124.3],[-187.62,-124.58]]
]
export const domeBlocks=paperDomes.map(([x,z,u,v])=>{
 const q=Math.atan2(u,v),g=.36,points=[]
 for(let i=0;i<=20;i++){const a=q+g+(2*Math.PI-2*g)*i/20;points.push([x+2.2*Math.sin(a),z+2.2*Math.cos(a)])}
 return {points,h:3}
})
registerPart('重ね紙',`base=tint*col;gloss=.03;
      vec2 domeAt=P.xz-(P.x< -187.8?vec2(${paperDomes[0][0].toFixed(3)},${paperDomes[0][1].toFixed(3)}):vec2(${paperDomes[1][0].toFixed(3)},${paperDomes[1][1].toFixed(3)}));
      float domeR=max(length(domeAt),.01),domeA=atan(domeAt.x,domeAt.y),domeY=P.y;vec2 domeOut=domeAt/domeR;
      float domeWide=max(length(fwidth(domeAt)),fwidth(domeY)),domeNear=1.-smoothstep(.02,.16,domeWide);
      if(col.r>col.b*1.25){
        // 中の紙管。床と腰掛けには筋を付けない
        if(abs(n.y)<.75&&domeR>1.75-.55*smoothstep(1.8,2.6,domeY)&&domeY>.46){float tube=cos(domeA*68.);base*=mix(.8,.50+.62*smoothstep(-.95,.3,tube),1.-smoothstep(.05,.2,domeWide));}
      }else{
        float domeUp=domeY>2.7?.66:.72*smoothstep(.5,2.3,domeY);
        vec3 domeN=vec3(domeOut.x*sqrt(1.-domeUp*domeUp),domeUp,domeOut.y*sqrt(1.-domeUp*domeUp)),domeT=vec3(domeOut.y,0.,-domeOut.x);
        bool domeSkin=dot(n,domeN)>.72;
        float torn=texture2D(grain,vec2(domeA*.9,domeY*.7)).g-.47,capAt=domeY-2.68-.16*torn;
        if(domeSkin&&capAt>0.){
          float rib=domeA*46.;n=normalize(domeN+domeT*sin(rib)*.42*domeNear);
          base*=vec3(.975,.905,.800)*(.94+.08*cos(rib)*domeNear);
        }else if(domeSkin){
          n=domeN;
          // ちぎった紙。約30cm角の紙を少しずつ回して重ね、上に来た1枚の傾きと、縁の片側だけの細い影を見せる
          vec2 sheetAt=vec2(domeA*7.639,domeY*4.1),sheetId=floor(sheetAt),sheetIn=sheetAt-sheetId,sheetKeep=vec2(.5);
          vec2 ragged=vec2(texture2D(grain,vec2(domeA*2.9,domeY*1.7)).g-.47,texture2D(grain,vec2(domeA*3.3,domeY*2.1)+.37).g-.47);
          float sheetTop=-1.,sheetEdge=1.;
          for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
            vec2 o=vec2(float(i),float(j)),k=sheetId+o;k.x=mod(k.x,48.);
            vec2 h=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5453);float pile=fract(h.x*17.31+h.y*9.7),turn=(h.y-.5)*1.5;
            vec2 q=sheetIn-o-.25-.5*h+.30*ragged;q=vec2(cos(turn)*q.x+sin(turn)*q.y,cos(turn)*q.y-sin(turn)*q.x);
            float inside=min(.78+.2*h.x-abs(q.x),.62+.2*h.y-abs(q.y));
            if(inside>0.&&pile>sheetTop){sheetTop=pile;sheetKeep=h;sheetEdge=inside;}
          }
          float lap=(1.-smoothstep(.0,.05,sheetEdge))*smoothstep(-.10,.12,ragged.x),fold=smoothstep(1.85,2.45,domeY),rib=domeA*46.;
          float crease=ragged.y,fine=texture2D(grain,vec2(domeA*6.3,domeY*3.9)).r-.47;
          n=normalize(domeN+domeNear*(domeT*((sheetKeep.x-.5)*.40+crease*.8+sin(rib)*.45*fold)+vec3(0.,1.,0.)*((sheetKeep.y-.5)*.36+fine*.7)));
          base*=mix(1.,(1.-.13*lap)*(.955+.075*sheetKeep.x)*(1.+.12*crease+.14*fine),domeNear)*(1.-.07*fold*(.5-.5*cos(rib))*domeNear);
          base*=1.-.10*smoothstep(.45,.0,domeY)*(.6+.8*torn);
        }else base*=.90+.16*(texture2D(grain,vec2(domeA*5.,domeY*3.)).g-.47);
      }`)
const N=160
// 1棟の形。検査からも呼ぶ
export function domeShape([x,z,u,v],k,base){
 const P=[],C=[],J=[],q=Math.atan2(u,v)
 const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
 const noise=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,s=f*f*(3-2*f),t=g*g*(3-2*g);return (hash(i,j)*(1-s)+hash(i+1,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(i+1,j+1)*s)*t}
 const BROWN=[.33,.27,.216]
 // 口の縁に点をそろえ、上の段では一周する
 function shell(n,inset,tone,flip){
  const from=P.length/3
  profile.forEach(([r,y])=>{
   const g=gap(r,y)
   for(let j=0;j<=n;j++){
    const a=q+g+(2*Math.PI-2*g)*j/n,wave=inset?0:.05*(noise(Math.sin(a)*3.3+k*9+7,Math.cos(a)*3.3+y*2.7)-.5)*Math.min(1,(3.04-y)*2),e=r-inset+wave
    P.push(x+e*Math.sin(a),base+y,z+e*Math.cos(a));C.push(...tone)
   }
  })
  for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){const a=from+(i-1)*(n+1)+j,b=a+1,c=a+n+1,d=c+1;J.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}
  return from
 }
 const out=shell(N,0,[.79,.802,.826],false),inn=shell(N/2,WALL,BROWN,true)
 const quad=(ps,c)=>{const i=P.length/3;for(const p of ps){P.push(...p);C.push(...c)}J.push(i,i+1,i+2,i,i+2,i+3)},at=i=>P.slice(3*i,3*i+3)
 const edge=(a,b,c,d,s)=>quad([a,b,c,d].map(at),[s,s,s*1.01]),M=N/2
 // 口の両側と、上の丸い穴の小口
 for(let i=1;i<profile.length;i++)if(profile[i-1][1]<doorTop){
  const o=out+(i-1)*(N+1),p=o+N+1,m=inn+(i-1)*(M+1),l=m+M+1
  edge(o,p,l,m,.70);edge(o+N,m+M,l+M,p+N,.70)
 }
 const r=out+(profile.length-1)*(N+1),s=inn+(profile.length-1)*(M+1)
 for(let j=0;j<M;j++)edge(r+2*j,r+2*j+2,s+j+1,s+j,.78)
 // 床と、口を除いて壁に沿う低い腰掛け
 const turn=(e,a,y)=>[x+e*Math.sin(a),base+y,z+e*Math.cos(a)],R=2.05,S=1.58,H=.40,B=48
 for(let j=0;j<B;j++){
  const a=q+2*Math.PI*j/B,b=q+2*Math.PI*(j+1)/B;quad([turn(0,a,.03),turn(R,a,.03),turn(R,b,.03),turn(0,b,.03)],BROWN)
  const c=q+.62+(2*Math.PI-1.24)*j/B,d=q+.62+(2*Math.PI-1.24)*(j+1)/B
  quad([turn(S,c,H),turn(R,c,H),turn(R,d,H),turn(S,d,H)],BROWN.map(v=>v*1.12));quad([turn(S,c,.03),turn(S,c,H),turn(S,d,H),turn(S,d,.03)],BROWN.map(v=>v*.86))
 }
 for(const s of [.62,-.62]){const a=q+s;quad([turn(S,a,.03),turn(R,a,.03),turn(R,a,H),turn(S,a,H)],BROWN.map(v=>v*.86))}
 return {P,C,J}
}
export function paperDomePair(scene,light,ground){
 const P=[],C=[],J=[]
 paperDomes.forEach((d,k)=>{const s=domeShape(d,k,ground(d[0],d[1])),i=P.length/3;for(const v of s.P)P.push(v);for(const v of s.C)C.push(v);for(const v of s.J)J.push(v+i)})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(J);g.computeVertexNormals()
 const m=light.material(5,null,[1,1,1],true);m.side=T.DoubleSide;part(m,'重ね紙')
 const domes=new T.Mesh(g,m);domes.name='コモンズ-C館の西の白いドーム';scene.add(domes)
 // 口へ続く土の道
 const Q=[],K=[],path=pathLoop
 for(const [x,z] of path){Q.push(x,ground(x,z)+.012,z);K.push(.53,.51,.49)}
 const f=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[]),I=[]
 for(const [a,b,c] of f){const d=(path[b][1]-path[a][1])*(path[c][0]-path[a][0])-(path[b][0]-path[a][0])*(path[c][1]-path[a][1]);I.push(a,...(d>0?[b,c]:[c,b]))}
 const h=new T.BufferGeometry()
 h.setAttribute('position',new T.Float32BufferAttribute(Q,3));h.setAttribute('normal',new T.Float32BufferAttribute(Q.map((v,i)=>i%3===1?1:0),3));h.setAttribute('color',new T.Float32BufferAttribute(K,3));h.setIndex(I)
 const soil=light.material(5,null,[1,1,1],true);soil.side=T.DoubleSide;soil.polygonOffset=true;soil.polygonOffsetFactor=-2;soil.polygonOffsetUnits=-12
 const walk=new T.Mesh(h,soil);walk.name='白いドームへの土の道';scene.add(walk)
 const kit=workbench(scene,light,'白いドームの道の砕石',-189,-123,6,ground)
 for(let i=0;i<gravelBands.length;i+=2){
  const Q=[],F=[],[p,q]=[gravelBands[i],gravelBands[i+1]],M=5,L=4
  for(let j=1;j<p.length;j++)for(let k=j>1?1:0;k<=M;k++)for(let n=0;n<=L;n++){
   const t=k/M,o=n/L,e=[p,q].map(b=>[0,1].map(c=>b[j-1][c]+(b[j][c]-b[j-1][c])*t)),x=e[0][0]+(e[1][0]-e[0][0])*o,z=e[0][1]+(e[1][1]-e[0][1])*o
   Q.push([x,ground(x,z)+.016+.03*4*o*(1-o),z])
  }
  for(let r=0;r<Q.length/(L+1)-1;r++)for(let n=0;n<L;n++){
   const a=r*(L+1)+n,b=a+1,c=a+L+1,d=c+1
   for(const [e,f,g] of [[a,b,c],[b,d,c]])F.push(e,...((Q[f][2]-Q[e][2])*(Q[g][0]-Q[e][0])-(Q[f][0]-Q[e][0])*(Q[g][2]-Q[e][2])>0?[f,g]:[g,f]))
  }
  kit.surface(Q,F,COLOR,'小石')
 }
 for(const m of kit.end().group.children){part(m.material,'小石');m.castShadow=false}
}
