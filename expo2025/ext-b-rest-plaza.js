// 休憩所1の前の舗装と、円い芝地。砂粒の見える淡い灰茶の舗装が、リングの赤茶の床の際から屋根の下まで一続きになる。
// 形は大阪市の2025年の空中写真（昼）と協会の360度実写580番（夕方）。色は空中写真、曇りの動画（eKdufRjREC8）、2025年8月の晴れと曇りの写真でそろった淡い灰茶。水色は夕方の空の映りなので入れない。
import * as T from './lib/three.module.min.js'
const RING=[-354.3,72.4,6.9],LAWN=[-338.2,75.4,5.05]
const arc=[...Array(13)].map((_,i)=>{const t=(1.15-i/12*2.3);return [RING[0]+RING[2]*Math.cos(t),RING[1]+RING[2]*Math.sin(t)]})
export const plaza=[[-336.2,57.8],[-333.6,66],[-332.8,70],[-331,80],[-328.6,90],[-326.6,97],[-339.5,92.8],[-349,89.7],[-354,87],[-364,84.8],[-369,83.5],[-364,82.6],[-353,83.5],[-350.6,81],...arc,[-350.6,64.6],[-346,64.6],[-344,61.5],[-344,57.2]]
export const lawn=LAWN
// 点字ブロックの道筋。リングの床から屋根の下の売店の脇まで（Wのtactile.jsと同じ値）。
const TACTILE=[[-310.6,64.45],[-336.995,70.03],[-341.4,67.8],[-343.7,66.85],[-346,66.1],[-347.25,66.42]]
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
export function restPlaza(scene,light){
 const pos=[],col=[],index=[],put=(x,y,z,c)=>{pos.push(x,y,z);col.push(...c);return pos.length/3-1}
 const tri=(a,b,c)=>{const s=(pos[3*b]-pos[3*a])*(pos[3*c+2]-pos[3*a+2])-(pos[3*b+2]-pos[3*a+2])*(pos[3*c]-pos[3*a]);if(Math.abs(s)>1e-7)index.push(a,...(s>0?[c,b]:[b,c]))}
 const PAVE=[.700,.685,.638],at=plaza.map(p=>put(p[0],.022,p[1],PAVE))
 for(const f of T.ShapeUtils.triangulateShape(plaza.map(p=>new T.Vector2(...p)),[]))tri(...f.map(i=>at[i]))
 // 芝地。冬枯れの短い芝に緑が少し混じり、中央は水がたまる分だけ濃い。控え柱の足元は草が濃い。
 const N=72,M=9,rows=[]
 for(let k=0;k<=M;k++)rows.push([...Array(N)].map((_,i)=>{
  const t=i/N*Math.PI*2,r=LAWN[2]*(k/M)*(k===M?1+.012*(hash(i,3)-.5):1),x=LAWN[0]+r*Math.cos(t),z=LAWN[1]+r*Math.sin(t)
  const foot=Math.max(...[[-342.2,78.3],[-341.8,73.35]].map(p=>Math.max(0,1-Math.hypot(x-p[0],z-p[1])/1.3))),wet=Math.max(0,1-Math.hypot((x+336.4)/.8,(z-75)/1.3)),g=.3*hash(k,i)+.7*foot
  return put(x,.027,z,[.545-.15*g,.475-.02*g,.365-.10*g].map(v=>v*(1-.38*wet)))
 }))
 for(let k=0;k<M;k++)for(let i=0;i<N;i++){const j=(i+1)%N;tri(rows[k][i],rows[k+1][i],rows[k+1][j]);tri(rows[k][i],rows[k+1][j],rows[k][j])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals()
 const m=light.material(17,null,[1,1,1],true)
// 地面の共通の塗り分けは高さと場所で色を決め直すので、その後で自分の色へ戻す。
 // 点字ブロックは幅30cm。4本筋、折れ点は点の面。舗装と同じ面に描くので、離れても舗装に隠れない。
 // 色は隣の床との比で決めた。撮った人の違う3つ: 協会の580番（夕方）1.62:1.00:.71、Jpl8EsuNpAQ（晴れ、日陰）1.47:.97:.56、nJKNn-2y_gg（晴れ、布の際）1.02:.71:.30。
 // 平均は1.37:.89:.52。画面では値の比の約2.8乗で出るので、その分だけ床へ寄せた値にする。リングの床の線（淡い黄）とは、実物でも床の境で色が変わる（580番の高精細）。
 const path=TACTILE.map(p=>p.map(v=>v.toFixed(3)).join()),guide=path.slice(1).map((p,i)=>`way(vec2(${path[i]}),vec2(${p}),P.xz,best);`).join('')
 m.fragmentShader=m.fragmentShader.replace('void main(',`// 布の屋根の縁までの距離（内側が正）。外形は ext-b-cloth-roof.js の RIM を12次までの波で表した値。
float underCloth(vec2 p){vec2 q=p-vec2(-354.1,74.3);float a=atan(q.y,q.x);return 14.094-0.530*cos(1.*a)-0.541*sin(1.*a)-0.518*cos(2.*a)+1.364*sin(2.*a)-0.516*cos(3.*a)+0.555*sin(3.*a)-1.647*cos(4.*a)-0.861*sin(4.*a)+0.007*cos(5.*a)-1.056*sin(5.*a)-0.753*cos(6.*a)+0.103*sin(6.*a)+0.535*cos(7.*a)+0.119*sin(7.*a)+0.095*cos(8.*a)-0.198*sin(8.*a)-0.191*cos(9.*a)+0.157*sin(9.*a)+0.168*cos(10.*a)+0.003*sin(10.*a)+0.071*cos(11.*a)+0.137*sin(11.*a)+0.101*cos(12.*a)+0.036*sin(12.*a)-length(q);}
float swardH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float sward2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(swardH(i),swardH(i+vec2(1.,0.)),f.x),mix(swardH(i+vec2(0.,1.)),swardH(i+1.),f.x),f.y);}
void way(vec2 a,vec2 b,vec2 p,inout vec4 best){vec2 d=b-a;float l=length(d);d/=l;vec2 q=p-a;float s=dot(q,d),t=dot(q,vec2(-d.y,d.x));
  vec2 e=vec2(s-l,t);if(max(abs(e.x),abs(e.y))<.15)best=vec4(2.,e,1.);else if(best.x<1.5&&abs(t)<.15&&s>.15&&s<l-.15)best=vec4(1.,s,t,1.);}
void main(`)
 m.fragmentShader=m.fragmentShader.replace('float lambert=sat(dot(n,sun));',`
  {
   base=tint*col;
   float pave=smoothstep(.46,.62,col.b),pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
   float broad=texture2D(grain,P.xz*.043).g+texture2D(grain,mat2(.8,.6,-.6,.8)*P.zx*.117).r-1.;
   float fine=(texture2D(grain,P.xz*2.9).r-.5)*(1.-smoothstep(.008,.07,pix))+(texture2D(grain,P.zx*.93).g-.5)*(1.-.85*pave)*(1.-smoothstep(.04,.3,pix));
   // 芝は、向きを変えて重ねた粗密で描く。骨材の画像をそのまま敷くと、上から見て矢羽の繰り返しが出る。
   vec2 turf=mat2(.79,.613,-.613,.79)*P.xz;
   // 斜めに見ると奥行きだけ画素が粗い。横の細かさを残すため、縦横の平均で消す（一番粗い向きで消すと、にじんで見える）。
   float fp=sqrt(length(dFdx(P.xz))*length(dFdy(P.xz)));
   float sward=(sward2(turf*1.7)-.5)*.26+(sward2(turf.yx*5.3+11.)-.5)*.30*(1.-smoothstep(.08,.3,fp))+(sward2(turf*vec2(17.,13.)+3.)-.5)*.55*(1.-smoothstep(.03,.1,fp))+(sward2(turf.yx*vec2(47.,37.))-.5)*.75*(1.-smoothstep(.012,.04,fp))+(sward2(turf*vec2(131.,97.))-.5)*.7*(1.-smoothstep(.004,.014,fp));
   // 洗い出しの小石。約6mmと約1cmの粒が、灰色の濃淡で混じる。
   float chip=(sward2(P.xz*vec2(151.,163.))-.5)*.34*(1.-smoothstep(.004,.014,fp))+(sward2(P.zx*vec2(83.,77.)+7.)-.5)*.17*(1.-smoothstep(.008,.024,fp));
   base*=1.+mix(.62*sward,.028*clamp(broad,-.6,.6)+.34*fine+chip,pave);gloss=.02;
   vec4 best=vec4(0.);${guide}
   if(best.x>.5){float far=smoothstep(.006,.03,pix);
    float rib=best.x<1.5?1.-smoothstep(.010,.014,abs(mod(best.z+.15,.075)-.0375)):1.-smoothstep(.010,.014,length(mod(best.yz+.15,.06)-.03));
    float seam=best.x<1.5?1.-smoothstep(.002,.006,abs(mod(best.y,.3)-.15)):1.-smoothstep(.002,.006,.15-max(abs(best.y),abs(best.z)));
    vec3 tac=vec3(.80,.657,.503);
    base=tac*(1.+.10*fine+.12*clamp(broad,-.6,.6))*mix(mix(.94,1.10,rib)*(1.-.22*seam),.98,far);}}
  float lambert=sat(dot(n,sun));`)
 // 夜は、リングの床と同じ灯りを外へ続ける。灯りはリングの縁から外へ弱まり、半径348mで消える（lighting.jsと同じ減り方）。
 const NIGHT='result=rgbLight(result,inter*rgbLight(reflected,fixtures));'
 if(!m.fragmentShader.includes(NIGHT))throw Error('夜の灯りの差し込み先がありません')
 m.fragmentShader=m.fragmentShader.replace(NIGHT,'fixtures+=timberLight(P,n,view,base,r,1);'+NIGHT)
 // 夜は屋根の下の灯りが外の床へなだらかに弱まり、リングの灯りと重なる（夜の実物の資料が無いので弱まり方は推定）。
 // 布を透けた光。休憩所1の部品（fuku-hall.js）と同じ値で、屋根の影の床だけを暖かく明るくする。
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`{float cover=smoothstep(-.7,1.8,underCloth(P.xz)),underC=(1.-vis)*mix(cover,1.-smoothstep(9.,27.,length(P.xz-vec2(-353.7,73.7))),night);
  // 布を透けて落ちる光は赤茶に寄る。屋根の下と外の床の比（晴れの動画 nJKNn-2y_gg .53:.39:.24、昼の動画 7TfQVa8MYaE .35:.14:.12）の間。
  result*=mix(vec3(1.),vec3(.81,.66,.56),(1.-vis)*cover*(1.-max(after,night)));
  result+=base*underC*(mix(vec3(1.,.818,.735),vec3(1.03,.86,.74),1.-after)*(.311*(1.-after)+.149*night)*1.15+vec3(.29,.255,.22)*duration()*.5);}
  if(any(isnan(result))`)
 if(!m.fragmentShader.includes('float pave='))throw Error('舗装の粒の差し込み先がありません')
 m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-4
 const mesh=new T.Mesh(g,m);mesh.name='休憩所1の前の舗装と芝地';scene.add(mesh)
 return mesh
}
