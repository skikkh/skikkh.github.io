// P09 北面。銀の固定枠の中で、縦の中央軸で一枚ずつ動く防候ケース入りの織物。
// 位置とUVは原本 3-14-0 の彩色面から取り、同じ場所の古い平面だけを潰す。索引の長さと順序は変えない。
// 開閉は協会動画の11秒・14秒と 0-08 の柄を一枚ずつ照合した。上か下の隣が籐の庇・帯になる区画は全て正対し、
// 上下とも織物の区画だけが開いていた。この規則を可動の条件にする。
// 周期・同期・最大角・ケースの厚みと材質は実測がない。時間の値は三つの状態が混ざる様子に合わせた近似。
import * as T from './lib/three.module.min.js'

const X=202.49118,Z=-55.851433,S=.210205354,C=.977657256,PLANE=22.756
// 近接時に Visit が退ける扉。織物として扱わない。
const doors=new Set([0,1,2,3,43,44,45,46])

// 0-08 で正対して見える柄。列,段,織り方,繰返し,地,主な色,差し色。
// 織り方 1縦縞 2格子 3菱 4小紋 5経絣の縦列 6横縞 7木目の波 8星十字 9楕円の列 10大菱 11升と帯
// 色は露出と映り込みを含む写真からの目測。ここに無い区画は原本の柄のまま。
const dyes=new Map(`
4,9,1,5,e6dcd2,8e3b3c,4a4a55
8,9,4,22,b9bccb,9aa0b8,d6d3d8
12,9,4,24,cf5d62,b33c46,e08a86
16,9,5,6,2c2730,d8cfb8,8b7a63
3,8,1,9,3a3a42,8d8a8c,23222a
4,8,5,6,cfc5c0,2c2a33,a33b44
5,8,3,7,c24a5c,f0d0cf,9c2f45
7,8,4,26,6f7699,5c648c,8890ad
8,8,2,4,3d4a4b,cfc8b4,9c5350
9,8,4,26,70769a,5d6489,9297b0
11,8,1,14,7c7472,a3a09c,8a4a4c
12,8,6,11,7f2b38,cbbfb4,2e2430
13,8,6,8,5e2a2a,8a3c32,2d2226
15,8,1,8,6b3038,9c8f8c,2c262d
16,8,5,7,8e8a82,c7c0ae,5e5b58
17,8,1,8,6a3b40,8f8a88,38333a
2,7,4,20,77747f,94919a,5f5d69
3,7,3,8,bb3a45,e39a97,8f2836
4,7,2,8,d9657d,b93c58,f0b6bd
5,7,8,4,454c4e,a6aaa2,2d3336
6,7,9,3,2f2620,c08a2c,6e4a1c
7,7,4,14,7d8aac,a9b3c8,5d6a92
8,7,3,6,8fa0bf,eceae6,5f74a0
9,7,8,2,b7a790,8d7c74,cdbfa6
10,7,10,1,1f1b20,d9b23a,b02f3a
11,7,2,6,b13a46,3f6660,7d2836
12,7,5,6,b02c35,ecdcd4,5a1c26
13,7,2,4,2f4a35,a5302f,d2b648
14,7,2,6,a62f35,3e5a36,c9a53e
15,7,5,7,8d8a80,cfc9b6,4f4f4e
16,7,6,7,7c7a75,b9b3a4,514f50
17,7,5,9,85827c,b8b2a3,5a5856
1,6,3,9,5c5350,b1a596,3c3636
2,6,2,8,2e2c30,8f877a,b9af9a
3,6,4,18,7a7b7d,9c9b98,5b5d62
4,6,7,6,6e6055,8f7f6e,4b4038
5,6,1,9,8b8c8e,c3c2bd,64666c
6,6,5,6,86706a,d3c6b6,5e4a4a
7,6,2,9,d9cc92,efe6c4,b79a4c
8,6,2,6,cfe0b4,7fb269,b6a7b4
9,6,3,11,e9cdb2,d3a98b,f4e3d0
10,6,4,22,6c7073,8b8f90,515559
11,6,1,10,a2545a,8f8688,6f3a42
12,6,5,5,b63d44,eadfd6,33272d
13,6,6,12,8c6b56,c9b292,5a4438
14,6,3,6,b5424c,d98a86,822a36
15,6,3,12,8e6a66,a98a80,704c4e
16,6,5,7,877f76,bdb3a0,5c5450
17,6,5,8,8d8a80,c4bda8,64625c
1,5,2,10,2d2c31,8d8a82,55545a
2,5,7,6,6d6966,8a8580,504d4c
4,5,1,9,85868b,a6a2a3,8e5a5c
5,5,3,12,808590,9fa3ab,676c79
6,5,4,20,868880,a09f94,6d6f69
8,5,4,30,a2b03c,b7c24f,8c9a30
9,5,4,24,9a9b7d,a9aa8d,878868
10,5,4,24,d9855c,cf7850,e5b39a
12,5,1,16,b95a5a,cf7a75,a04348
13,5,5,6,c9b9b0,a23a48,5f1f33
14,5,11,1,231d20,c43a30,3f6a52
15,5,8,2,2b2328,e6dcd6,b02a35
16,5,8,3,3a2233,a93a55,c9b0b8
1,4,4,20,8d8f93,a5a6a8,777a80
2,4,7,5,77767a,93908f,5b595e
5,4,3,8,7f8894,a9b0b8,5c6673
6,4,3,9,b5b6ba,4c5060,7b7f8b
9,4,2,4,c9b84e,5f8d58,7a5578
10,4,1,5,b9ac8c,3b3833,8d7c62
13,4,5,6,7d8a5e,b04a48,d8ccae
14,4,11,1,26201f,e08a55,4d7468
15,4,8,3,4a2a48,e0d6d8,b53a55
`.trim().split('\n').map(line=>{
 const [i,j,kind,count,...ink]=line.split(',')
 const [a,b,c]=ink.map(k=>[0,2,4].map(n=>parseInt(k.slice(n,n+2),16)))
 return [i+','+j,[[...a,kind*17],[...b,count*8],[...c,219]]]
}))
const plain=[[0,0,0,0],[0,0,0,0],[0,0,0,0]]

// 原本の彩色面を80cmの区画に分ける。75cm角でUVが一つの平面写像に収まる物だけを置き換える。
function survey(p,uv,rest){
 const found=new Map()
 for(let t=0;t<rest.length;t+=3){
  if(uv.getY(rest[t])<=.608||doors.has(t/3))continue
  const q=[]
  for(let k=0;k<3;k++){
   const id=rest[t+k],x=p.getX(id)-X,z=p.getZ(id)-Z
   if(uv.getY(id)<=.608||Math.abs(-S*x-C*z-PLANE)>=.009)break
   q.push([-C*x+S*z,p.getY(id),uv.getX(id),uv.getY(id)])
  }
  if(q.length<3)continue
  const [a,b,c]=q
  const area=.5*Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))
  if(area<1e-7)continue
  const i=Math.floor(((a[0]+b[0]+c[0])/3-.049)/.8),j=Math.floor(((a[1]+b[1]+c[1])/3+.09)/.8)
  if(i<0||i>39||j<0||j>15)continue
  const key=i+','+j
  let o=found.get(key)
  if(!o)found.set(key,o={i,j,area:0,size:0,best:null,points:[],tris:[],v0:Infinity,v1:-Infinity,y0:Infinity,y1:-Infinity})
  o.area+=area;o.tris.push(t);o.points.push(a,b,c)
  if(area>o.size){o.size=area;o.best=q}
  for(const [v,y] of q){
   o.v0=Math.min(o.v0,v);o.v1=Math.max(o.v1,v)
   o.y0=Math.min(o.y0,y);o.y1=Math.max(o.y1,y)
  }
 }
 return found
}
function chart({best:[a,b,c],points}){
 const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1],det=x*v-u*y
 const slope=[2,3].map(k=>[((b[k]-a[k])*v-(c[k]-a[k])*y)/det,((c[k]-a[k])*x-(b[k]-a[k])*u)/det])
 const map=(s,h)=>slope.map(([m,n],k)=>a[k+2]+m*(s-a[0])+n*(h-a[1]))
 for(const q of points){
  const at=map(q[0],q[1])
  for(let k=0;k<2;k++)if(Math.abs(at[k]-q[k+2])>.03*(Math.abs(slope[k][0])+Math.abs(slope[k][1]))+.0001)return null
 }
 return map
}

const vertexHead=`uniform float time;
attribute vec3 cell09;
attribute vec4 hinge09,inkA09,inkB09,inkC09,edge09;
varying vec3 face09;
varying vec4 dyeA09,dyeB09,dyeC09,step09;
float roll09(float k,float s){return fract(sin(k*12.73+s*78.233)*437.585);}
// 0-08と7秒は正対、11秒と14秒は直角の前後、0-09は裏の柄がほぼ正面を向く。この三つの間だけを移る。
float pose09(float k,float s){
  float gust=.5+.5*sin(k*2.39-.9);
  float a=roll09(k,s),b=roll09(k+19.,s);
  if(a>mix(.12,.90,gust*gust*(3.-2.*gust)))return (b-.5)*.06;
  return b<.76?mix(.92,1.74,b/.76):mix(2.78,3.46,(b-.76)/.24);
}
// 整数部は列、小数部は区画ごとの差。風が列を渡り、動き出しと速さは揃わない。
float turn09(float id){
  float s=fract(id),clock=(time+floor(id)*.42+s*6.)/41.;
  float k=floor(clock),f=(clock-k)*41.;
  float from=pose09(k,s),to=pose09(k+1.,s),span=3.6+4.1*s;
  float rest=max(0.,f-span*.72);
  float angle=mix(from,to,smoothstep(0.,span,f))+(to-from)*.11*sin(rest*1.35)*exp(-rest*.24);
  float open=sin(angle);open*=open;
  angle+=(.012+.052*open)*sin(time*(.61+.23*s)+s*41.)+(.005+.021*open)*sin(time*1.73+s*97.);
  return angle;
}
`
const vertexMark='vec4 world=vec4(position,1.);'
const vertexBody=vertexMark+`
  face09=cell09;dyeA09=inkA09;dyeB09=inkB09;dyeC09=inkC09;step09=edge09;
  if(hinge09.w!=0.){
    float angle09=turn09(hinge09.z)*hinge09.w,cos09=cos(angle09),sin09=sin(angle09);
    vec2 arm09=world.xz-hinge09.xy;
    world.xz=hinge09.xy+vec2(cos09*arm09.x-sin09*arm09.y,sin09*arm09.x+cos09*arm09.y);
  }`

const fragmentHead=`varying vec3 face09;
varying vec4 dyeA09,dyeB09,dyeC09,step09;
// 周期1の帯。画素より細かくなったら面積の平均へ移す。
float line09(float x,float w){
  float a=max(.0001,fwidth(x));
  return mix(1.-smoothstep(w-.5*a,w+.5*a,abs(fract(x+.5)-.5)),2.*w,smoothstep(.36,.94,a));
}
vec3 dye09(vec2 f,float kind,float count,vec3 a,vec3 b,vec3 c){
  float m=0.,k=0.;
  if(kind<1.5){
    m=line09(f.x*count,.22);k=line09(f.x*count+.5,.07);
  }else if(kind<2.5){
    m=.5*(line09(f.x*count,.25)+line09(f.y*count,.25));
    k=max(line09(f.x*count+.5,.045),line09(f.y*count+.5,.045));
  }else if(kind<3.5){
    float p=(f.x+f.y*.8)*count,q=(f.x-f.y*.8)*count;
    m=max(line09(p,.11),line09(q,.11));k=line09(p+.5,.17)*line09(q+.5,.17);
  }else if(kind<4.5){
    m=line09(f.x*count,.24)*line09(f.y*count,.24);
    k=line09(f.x*count+.5,.16)*line09(f.y*count+.5,.16);
  }else if(kind<5.5){
    float z=abs(fract(f.y*count*1.6)-.5)-.25;
    m=line09(f.x*count+z*.34,.2);k=line09(f.x*count+.5-z*.3,.06);
  }else if(kind<6.5){
    m=line09(f.y*count,.2);k=line09(f.y*count*2.+.5,.07);
  }else if(kind<7.5){
    float w=f.x*count+.9*sin(f.y*5.1+1.3)+.35*sin(f.y*11.+f.x*7.);
    m=line09(w,.2);k=line09(w*2.+.3,.09);
  }else if(kind<8.5){
    vec2 q=f*count,g=abs(fract(q)-.5);
    float e=max(.0001,fwidth(q.x)+fwidth(q.y)),fade=smoothstep(.36,.94,e);
    float body=min(max(g.x,g.y),(g.x+g.y)*.7071);
    m=mix(1.-smoothstep(.27-.5*e,.27+.5*e,body),.40,fade);
    k=mix(1.-smoothstep(.12-.5*e,.12+.5*e,g.x+g.y),.04,fade);
  }else if(kind<9.5){
    // 6列7段。黄の楕円が縦に並び、間を暗い糸が通る。
    vec2 q=f*vec2(count,count*1.7),g=fract(q)-.5;
    float e=max(.0001,fwidth(q.x)+fwidth(q.y)),fade=smoothstep(.36,.94,e);
    m=mix(1.-smoothstep(.40-.5*e,.40+.5*e,length(g*vec2(1.,1.1))),.46,fade);
    k=.7*m*line09(q.x*4.,.13);
  }else if(kind<10.5){
    // 10列7段。黒地の入れ子の菱と、両脇の赤・黄の縦帯。
    float x=abs(f.x-.5),e=max(.002,fwidth(f.x)),side=smoothstep(.25-e,.25+e,x);
    m=mix(line09((x*1.6+abs(f.y-.5)*.9)*6.,.17),line09(f.x*9.,.2),side);
    k=side*(1.-m)*.85;
  }else{
    // 14列。暗い地の左右に無地の升、間に細かな飾り糸。
    float x=abs(f.x-.5),y=abs(f.y-.5);
    vec2 e=max(vec2(.002),fwidth(f));
    m=smoothstep(.18-e.x,.18+e.x,x)*(1.-smoothstep(.23-e.y,.23+e.y,y));
    k=(1.-m)*.72*line09(f.x*13.,.2)*line09(f.y*13.,.22);
  }
  return mix(mix(a,b,m),c,k);
}
// 0-18・0-09。内側の面には浮いた横糸が見える。裏だけの図案と区画の対応は未確定なので別の柄は作らず、
// 表と同じ布を裏から見た左右逆の柄に、浅い発色と短く渡る糸だけを加える。
vec3 back09(vec2 f,vec3 cloth,float s){
  float row=f.y*44.,near=1.-smoothstep(.36,.94,max(.0001,fwidth(row))),id=floor(row);
  float loose=fract(sin(id*7.7+floor(f.x*9.+id*.37)*3.1+s*11.)*517.3);
  vec3 r=mix(vec3(dot(cloth,vec3(.24,.62,.14))),cloth,.80)*.95+.018;
  return r*(1.-.30*near*step(.62,loose)*line09(row+.5,.23));
}
`
const baseMark='vec3 base=tint*col;',endMark='if(any(isnan(result))'
// face09.z は 0 固定枠と軸、1 動くケースの縁と小口、2 外向きの布、3 内向きの布。
const baseBody=`vec3 base=vec3(.655,.669,.692);
  float part09=face09.z;
  vec2 f09=(face09.xy-.5)*1.286174+.5;
  vec3 atlas09=texture2D(tex,U).rgb;
  if(part09>1.5){
    if(length(atlas09)<.058)atlas09=vec3(.16,.18,.2);
    atlas09=clamp(mix(vec3(dot(atlas09,vec3(.24,.62,.14))),atlas09,1.21),.02,1.);
    // 表裏とも同じ区画座標で染める。裏へ回ると柄は自然に左右が入れ替わる。
    vec3 woven09=dye09(f09,floor(dyeA09.a*15.+.5),floor(dyeB09.a*31.875+.5),dyeA09.rgb,dyeB09.rgb,dyeC09.rgb);
    vec3 cloth09=mix(atlas09,woven09,dyeC09.a);
    if(part09>2.5)cloth09=back09(f09,cloth09,fract(dyeA09.r*7.1+dyeB09.g*5.3+dyeC09.b*3.7));
    float fine09=1.-smoothstep(.0008,.0031,length(fwidth(f09)));
    cloth09*=1.+.072*fine09*(cos(f09.x*781.)+cos(f09.y*846.));
    vec2 hem09=min(f09,1.-f09);
    base=cloth09*1.2*(.86+.14*smoothstep(.0,.034,min(hem09.x,hem09.y)));
  }`
const endBody=`
  {
    // 0-10の斜光では空の映り込みで柄が消え、0-08の正対では薄くなる。
    float facing09=sat(dot(n,view));
    vec3 ray09=reflect(-view,n);
    vec3 pavement09=vec3(.40,.377,.337)*mix(mix(1.,.62,dusk),.058,power);
    vec3 mirror09=mix(pavement09,atmosphere(ray09),smoothstep(-.06,.09,ray09.y));
    if(part09>1.5){
      result*=1.-.30*power;
      // 庇の直下だけに見える、下へ膨らんだ籐の映り込み。
      float arc09=face09.x-.5;
      float hood09=part09<2.5?step09.w*smoothstep(.0,.055,face09.y-.53-.9*arc09*arc09):0.;
      mirror09=mix(mirror09,vec3(.54,.365,.198)*mix(1.,.72,power),hood09*.8);
      float film09=.043+.957*pow(1.-facing09,5.);
      film09=1.-(1.-film09)*(1.-film09);
      result=mix(result,mirror09,min(.93,film09*1.22));
      float sunray09=sat(dot(ray09,sun));
      result+=key*vis*(3.1*pow(sunray09,900.)+.22*pow(sunray09,46.));
    }else result=mix(result,mirror09*vec3(.80,.82,.85),.24+.36*pow(1.-facing09,3.));
    // 0-15の段状の光。0-06で庇と織物の境に細い線光源が見える。左・右・下・上の順。
    vec4 reach09=vec4(face09.x,1.-face09.x,face09.y,1.-face09.y)*.8;
    vec4 wash09=step09*exp(-reach09*vec4(6.2,6.2,7.,4.6));
    result+=base*vec3(1.92,1.34,.71)*dot(wash09,vec4(.72,.72,.46,1.))*power;
    if(part09<.5){
      vec4 tube09=step09*(1.-smoothstep(vec4(.036),vec4(.045),reach09));
      float strip09=max(max(tube09.x,tube09.y),max(tube09.z*.42,tube09.w));
      result+=vec3(1.,.77,.43)*strip09*mix(.17,1.9,power);
    }
  }
  `

// 枠の寸法 (m)。原本の75cmの開口に収める。見付と厚みは 0-08・0-18・動画11秒の比率から。
const AXIS=-.006
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
// 固定枠の内側は、原本の裏面(PLANE-.049)の直前まで延ばす。抜いた開口の縁に隙間を見せない。
const fixedPath=[[.374,0],[.374,.012],[.343,.012],[.343,-.047],[.374,-.047]]
const casePath=[[.311,.010],[.315,.014],[.333,.014],[.336,.011],[.336,-.011],[.333,-.014],[.315,-.014],[.311,-.010]]

// rest は籐を分けた後の索引。置き換えた区画の三角形だけを同じ位置で潰す。
// rows は籐の側で段の境を求めるための、列ごとの織物の有無。
// turns は 0〜17列の回る区画。段を1ビットずつ持ち、原本の裏面を抜く範囲に使う。
export function philippineTextiles(original,rest,light){
 const {position:p,uv}=original.geometry.attributes,rows=new Float32Array(40),turns=new Array(18).fill(0)
 const all=survey(p,uv,rest)
 for(const o of all.values())if(o.j>0)rows[o.i]+=2**o.j
 const mat=light.material(5,original.material.uniforms.tex.value,[1,1,1])
 if(!mat.vertexShader.includes(vertexMark)||!mat.fragmentShader.includes(baseMark)||!mat.fragmentShader.includes(endMark)){
  mat.dispose()
  return {rows,turns,mesh:null}
 }
 const pos=[],uvs=[],cell=[],hinge=[],inkA=[],inkB=[],inkC=[],edge=[],index=[]
 const has=(i,j)=>all.has(i+','+j)
 let total=0,moving=0
 for(const o of all.values()){
  const {i,j}=o
  // 最下段は角が揃わず、座面の裏にも入る。原本の面をそのまま残す。
  if(j<1||Math.abs(o.area-.5625)>.005||Math.abs(o.v1-o.v0-.75)>.008||Math.abs(o.y1-o.y0-.75)>.008)continue
  const map=chart(o)
  if(!map)continue
  const v0=(o.v0+o.v1)/2,y0=(o.y0+o.y1)/2
  const roll=Math.sin(i*12.9898+j*78.233)*43758.5453,seed=Math.min(.996,Math.max(.004,roll-Math.floor(roll)))
  // 18列から先の斜めの枝と右の山、開口際は開いた写真がないので正対で固定する。
  const free=i<18&&j>4&&has(i,j-1)&&has(i,j+1)
  const turn=free?(seed>.82?-1:1):0
  // 庇は左の山では上下、左端と斜めの枝・右の山では左右に付く。開口の縁には付かない。
  const open=(a,b)=>a>20&&a<30&&b<4
  const lit=(a,b,on)=>on&&!has(a,b)&&!open(a,b)?255:0
  const lamps=[lit(i-1,j,i<3||i>17),lit(i+1,j,i>17),lit(i,j-1,i<18),lit(i,j+1,i<18)]
  const [a,b,c]=dyes.get(i+','+j)||plain
  const px=X-S*(PLANE+AXIS)-C*v0,pz=Z-C*(PLANE+AXIS)+S*v0
  const put=(s,h,d,part,sign)=>{
   const u=PLANE+d,v=v0+s,y=y0+h
   pos.push(X-S*u-C*v,y,Z-C*u+S*v)
   uvs.push(...map(v,y));cell.push(s/.8+.5,h/.8+.5,part);hinge.push(px,pz,i+seed,sign)
   inkA.push(...a);inkB.push(...b);inkC.push(...c);edge.push(...lamps)
   return pos.length/3-1
  }
  const join=(from,to)=>{
   for(let s=0;s<4;s++){
    const n=(s+1)%4
    index.push(from+s,from+n,to+n,from+s,to+n,to+s)
   }
  }
  const ring=(path,shift,part,sign)=>{
   let before=-1
   for(const [r,d] of path){
    const start=pos.length/3
    for(const [s,h] of corners)put(s*r,h*r,d+shift,part,sign)
    if(before>=0)join(before,start)
    before=start
   }
  }
  ring(fixedPath,0,0,0)
  ring(casePath,AXIS,1,turn)
  for(const [d,part] of [[.010,2],[-.010,3]]){
   const start=pos.length/3
   for(const [s,h] of corners)put(s*.311,h*.311,d+AXIS,part,turn)
   index.push(start,start+1,start+2,start,start+2,start+3)
  }
  // 0-18。上辺と下辺の中央だけで支える短い軸。
  for(const side of [-1,1]){
   const start=pos.length/3
   for(const h of [.335,.344])for(const [s,d] of corners)put(s*.008,side*h,d*.006+AXIS,0,0)
   join(start,start+4)
  }
  for(const t of o.tris)rest[t+1]=rest[t+2]=rest[t]
  total++
  if(free){moving++;turns[i]|=1<<j}
 }
 if(!total){mat.dispose();return {rows,turns,mesh:null}}
 mat.vertexShader=vertexHead+mat.vertexShader.replace(vertexMark,vertexBody)
 mat.fragmentShader=fragmentHead+mat.fragmentShader.replace(baseMark,baseBody).replace(endMark,endBody+endMark)
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',pos,3],['uv',uvs,2],['cell09',cell,3],['hinge09',hinge,4]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 for(const [name,data] of [['inkA09',inkA],['inkB09',inkB],['inkC09',inkC],['edge09',edge]])
  g.setAttribute(name,new T.BufferAttribute(new Uint8Array(data),4,true))
 g.setIndex(index)
 // 開いた枠は面から約34cm出る。端の区画が視野の縁で消えないようにする。
 g.computeBoundingSphere();g.boundingSphere.radius+=.36
 const mesh=new T.Mesh(g,mat)
 mesh.name='P09 北面の回転織物'
 mesh.userData.group=14
 mesh.userData.textiles={total,moving}
 mesh.position.copy(original.position)
 return {rows,turns,mesh}
}
