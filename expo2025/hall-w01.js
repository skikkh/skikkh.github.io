// W01 テーマウィークスタジオ。協会報告書p.82–83の平面図と公称寸法、協会の原寸写真2枚の透視、
// 6月16日・9月14日の来場写真を同じ座標に合わせて組む。根拠と残差は返却資料に記録。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'
import {O,N,FLOOR,STAGE,CEILING,MID,local,west,door,passage,foyer,seating,counter,inner,seats,column,floorAt} from './hall-w01-plan.js'
import {printSheet,areas,SHEET} from './hall-w01-prints.js'

const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]
const white=rgb(0xe6e6e4),cream=rgb(0xe9e2d2),purple=rgb(0x43214f),wood=rgb(0xd4b083),steel=rgb(0xb7babd),black=rgb(0x1b1c1f),base=rgb(0xd8d3c8),frame=rgb(0xcfc8bd),beige=rgb(0xd9cabb),fabric=rgb(0x4d4a48),dark=rgb(0x35353a)
// 仕上げ番号。シェーダーの分岐と対応。
const F={paint:0,carpet:1,stage:2,board:3,vinyl:4,glow:5,backing:6,fabric:7,metal:8,bar:10,mat:11,foil:12,blind:13,plastic:14,banner:16}
const Z={seat:0,stage:1,foyer:2,passage:3,front:4}
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k)

function batch(){
  const pos=[],nor=[],col=[],uv=[],ix=[]
  const put={fin:0,zone:0}
  function face(c,v,tex,n){
    const k=pos.length/3,[a,b,d]=v
    if(!n){
      const x=b.map((q,i)=>q-a[i]),y=d.map((q,i)=>q-a[i])
      n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
      const l=Math.hypot(...n)||1;n=n.map(q=>q/l)
    }
    v.forEach((q,i)=>{pos.push(...q);nor.push(...(Array.isArray(n[0])?n[i]:n));col.push(...c);uv.push(...(tex?tex[i]:[put.fin,put.zone]));if(i>1)ix.push(k,k+i-1,k+i)})
  }
  // r は平面内の回転。部材の横方向が(cos r, sin r)を向く。
  function box(c,x,y,z,w,h,d,r=0,tilt=0){
    const a=Math.cos(r),b=Math.sin(r),s=Math.sin(tilt),t=Math.cos(tilt)
    const p=(i,j,k)=>{const X=i*w/2,Y=j*h/2*t-k*d/2*s,K=j*h/2*s+k*d/2*t;return [x+a*X-b*K,y+Y,z+b*X+a*K]}
    for(const q of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])face(c,q.map(v=>p(...v)))
  }
  // 二点を結ぶ壁。side だけ厚みを外側へ逃がし、室内側の面を指定した線に合わせる。
  function wall(c,[a,b],[d,e],y0,y1,th=.1,side=0){
    const l=Math.hypot(d-a,e-b),r=Math.atan2(e-b,d-a)
    if(l<.001||y1-y0<.001)return
    box(c,(a+d)/2-Math.sin(r)*side*th/2,(y0+y1)/2,(b+e)/2+Math.cos(r)*side*th/2,l,y1-y0,th,r)
  }
  function tube(c,a,b,r,n=8,r2=r){
    const d=b.map((q,i)=>q-a[i]),l=Math.hypot(...d);if(l<1e-5)return
    const w=d.map(q=>q/l),h=Math.abs(w[1])>.9?[1,0,0]:[0,1,0]
    let x=[w[1]*h[2]-w[2]*h[1],w[2]*h[0]-w[0]*h[2],w[0]*h[1]-w[1]*h[0]];const m=Math.hypot(...x);x=x.map(q=>q/m)
    const y=[w[1]*x[2]-w[2]*x[1],w[2]*x[0]-w[0]*x[2],w[0]*x[1]-w[1]*x[0]]
    const at=i=>{const t=i/n*Math.PI*2;return x.map((q,j)=>q*Math.cos(t)+y[j]*Math.sin(t))}
    for(let i=0;i<n;i++){
      const u=at(i),v=at(i+1)
      face(c,[add(a,u,r),add(a,v,r),add(b,v,r2),add(b,u,r2)],null,[u,v,v,u])
    }
    for(const [p,q,s]of [[a,r,-1],[b,r2,1]])if(q>.004){const v=[];for(let i=0;i<n;i++)v.push(add(p,at(i),q));face(c,v,null,w.map(k=>k*s))}
  }
  const line=(c,pts,r,n=6)=>{for(let i=1;i<pts.length;i++)tube(c,pts[i-1],pts[i],r,n)}
  function poly(c,pts,y,up=1){
    for(const t of T.ShapeUtils.triangulateShape(pts.map(q=>new T.Vector2(...q)),[]))face(c,t.map(i=>[pts[i][0],y,pts[i][1]]),null,[0,up,0])
  }
  function prism(c,pts,y0,y1,top=c){
    poly(top,pts,y1)
    pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];face(c,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]])})
  }
  // 丸角の板。o を中心に、x・y の二軸と厚み方向の法線で置く。
  function plate(c,o,x,y,w,h,r,th,edge=c,bend=0,seg=4){
    const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],ring=[]
    for(const [i,j,t]of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let k=0;k<=seg;k++){
      const a=(t+k/seg)*Math.PI/2;ring.push([i*(w/2-r)+r*Math.cos(a),j*(h/2-r)+r*Math.sin(a)])
    }
    const at=([a,b],s)=>o.map((q,i)=>q+x[i]*a+y[i]*b+n[i]*(s+bend*a*a))
    for(const [s,k]of [[th/2,1],[-th/2,-1]]){
      const tri=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[])
      for(const t of tri)face(c,t.map(i=>at(ring[i],s)),null,n.map(q=>q*k))
    }
    ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length];face(edge,[at(a,-th/2),at(b,-th/2),at(b,th/2),at(a,th/2)])})
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeBoundingSphere();return g
  }
  return Object.assign(put,{face,box,wall,tube,line,poly,prism,plate,geometry})
}

// 室内だけの照明。昼夜で明るさを変えず、器具の並びと背面の光をその場で計算する。
const common=varying+air+`
uniform float captureFloor;
const vec2 OO=vec2(${O.map(v=>v.toFixed(5))}),NN=vec2(${N.map(v=>v.toFixed(8))});
float grain(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);}
vec3 toRoom(vec3 w){vec2 a=w.xz-OO;return vec3(a.x*NN.y-a.y*NN.x,w.y,dot(a,NN));}
`
const roomShader=common+`
vec3 house(vec3 q,vec3 n,float zone,vec3 view){
  if(zone<.5){
    vec2 g=(q.xz-vec2(-14.9,${MID}))/vec2(1.62,1.82);vec2 d=(g-floor(g+.5))*vec2(1.62,1.82);
    float h=max(.05,${CEILING}-q.y),c=h/sqrt(h*h+dot(d,d));
    float pool=pow(c,7.)*(.42+.58*max(0.,n.y));
    // 奥の壁と斜めの壁に落ちる灯の山。
    float t=dot(q.xz-vec2(-20.05,-23.6),vec2(-.664,-.7476));
    float slant=1.-smoothstep(0.,.55,q.x-(-9.7+(q.z+11.9)*.8882));
    float rear=(1.-smoothstep(-27.5,-26.9,q.x))*smoothstep(.85,.95,abs(n.x));
    float s=mix(t/1.12,(q.z+34.)/1.62,rear),w=(s-floor(s+.5))*mix(1.12,1.62,rear);
    float y=max(.0,3.68-q.y);
    float scallop=exp(-w*w/(.018+.11*y*y))*exp(-1.15*y)*smoothstep(.02,.28,y)*max(slant,rear)*(1.-abs(n.y));
    float front=exp(-.27*max(0.,-12.6-q.x));
    vec3 l=vec3(.735,.74,.752)*(n.y<-.5?.94:1.)+vec3(.24,.235,.225)*pool+vec3(.31)*scallop;
    return l+vec3(.125,.082,.018)*front*(n.y<-.5?1.25:.8);
  }
  if(zone<1.5){
    float back=max(0.,-10.1-q.x),side=min(abs(q.z+35.24),abs(q.z+24.82));
    vec3 l=vec3(.83,.795,.735)+vec3(.27,.182,.054)*exp(-back*.92)*(.55+.45*exp(-side));
    return l*(.93+.07*n.y);
  }
  if(zone<2.5){
    float up=n.y>.5?1.:n.y<-.5?.52:.93;
    float over=smoothstep(2.6,3.2,q.y);
    return vec3(.945,.957,.965)*up*mix(1.,.68,over);
  }
  if(zone<3.5){
    float near=exp(-.52*distance(q,vec3(-8.98,1.25,-12.54)));
    return vec3(.63,.52,.455)*(.88+.12*n.y)+vec3(.33,.37,.385)*near;
  }
  float on=max(night,after);
  return mix(vec3(.74,.74,.735),vec3(.6,.55,.475),on);
}
void main(){
  if(P.y<captureFloor)discard;
  vec3 n=normalize(toolNormal),eye=cameraPosition-P;float dist=length(eye);eye/=dist;
  if(dot(n,eye)<0.)n=-n;
  vec3 q=toRoom(P),m=vec3(n.x*NN.y-n.z*NN.x,n.y,n.x*NN.x+n.z*NN.y),e=vec3(eye.x*NN.y-eye.z*NN.x,eye.y,eye.x*NN.x+eye.z*NN.y);
  float f=floor(U.x+.5),zone=U.y;vec3 tint=col;
  float detail=1.-smoothstep(3.,11.,dist);
  vec3 lamp=house(q,m,zone,e);
  if(f>.5&&f<1.5){
    vec2 cell=floor(q.xz/.5),r=q.xz;float odd=mod(cell.x+cell.y,2.);if(odd>.5)r=r.yx;
    tint*=.988+.014*odd+.03*(grain(cell)-.5);
    tint*=1.+detail*(.045*(cloud(vec2(r.x*31.,r.y*330.))-.5)+.05*(cloud(vec2(r.x*7.,r.y*96.))-.5));
  }else if(f>1.5&&f<2.5){
    float w=q.z*17.+1.6*cloud(q.xz*vec2(1.3,2.6))*2.;
    tint*=1.+.022*sin(w*1.9+2.6*cloud(vec2(q.x*3.1,q.z*.7)))+detail*.12*(cloud(q.xz*vec2(260.,210.))-.5);
  }else if(f>2.5&&f<3.5){
    vec2 g=vec2(q.x/.455,q.z/.91+.5*mod(floor(q.x/.455),2.)),d=abs(fract(g)-.5);
    float px=max(.0016,dist*.0011);
    float seam=.1*(1.-smoothstep(2.,9.,dist))+.018;
    tint*=1.-seam*(1.-smoothstep(px,px*2.4,(.5-d.x)*.455))-seam*.7*(1.-smoothstep(px,px*2.4,(.5-d.y)*.91));
    float holes=smoothstep(.72,.82,cloud(q.xz*vec2(205.,133.)))*smoothstep(.4,.62,cloud(q.xz*61.));
    tint*=1.-.16*holes*(1.-smoothstep(1.8,7.,dist));
  }else if(f>3.5&&f<4.5){
    // 磨いた床。天井の線状灯を反射方向へ伸ばし、扉から奥まで帯を残す。
    vec3 r=reflect(-e,vec3(0,1,0));float go=(3.2-q.y)/max(.08,r.y);vec2 a=q.xz+r.xz*go;
    float glow=0.;
    vec2 tubes[7];tubes[0]=vec2(-9.55,-14.4);tubes[1]=vec2(-11.05,-17.);tubes[2]=vec2(-12.35,-16.2);tubes[3]=vec2(-13.65,-18.6);tubes[4]=vec2(-14.6,-19.);tubes[5]=vec2(-16.2,-20.7);tubes[6]=vec2(-17.8,-22.1);
    for(int i=0;i<7;i++){vec2 d=abs(a-tubes[i])-vec2(.05,1.35);float k=length(max(d,0.));glow+=exp(-k*k/(.05+.012*go*go));}
    float fres=.12+.5*pow(1.-max(0.,e.y),4.);
    tint*=.985+.03*(cloud(q.xz*2.1)-.5);
    lamp=lamp*(1.-fres*.2)+vec3(.62,.66,.68)*min(1.6,glow)*fres;
  }else if(f>4.5&&f<5.5){
    lamp=vec3(1.);
  }else if(f>5.5&&f<6.5){
    // 縦格子の奥の壁。桟の際に仕込んだ帯状灯が下地を照らす。
    float d=q.z-(${MID}),top=2.378+.0345*d*d;if(abs(d)<1.77)top=1.5;
    float phase=abs(fract((d+4.94)/.121)-.5)*2.;
    float lit=1.-smoothstep(-.03,.2,q.y-top);
    float edge=min(abs(abs(d)-2.62),abs(abs(d)-3.92));
    float halo=(.4*exp(-max(0.,q.y-top)*2.1)+.72*exp(-edge*edge*26.)*step(1.8,abs(d)))*(1.-lit);
    tint=mix(vec3(.86,.795,.685),vec3(1.06,.905,.62),lit*(.72+.28*phase));
    tint+=vec3(.26,.185,.045)*halo;
    lamp=vec3(1.);
  }else if(f>6.5&&f<7.5){
    float w=sin(q.x*820.)*sin(q.z*820.+q.y*640.);
    tint*=1.+.12*w*(1.-smoothstep(.8,2.6,dist));lamp*=.72+.46*max(0.,m.y);
  }else if(f>7.5&&f<8.5){
    vec3 r=reflect(-e,m);float sky=.5+.5*r.y;
    lamp*=.55+.62*smoothstep(.2,.95,sky)+.18*pow(1.-abs(dot(e,m)),3.);
  }else if(f>9.5&&f<10.5){
    float side=smoothstep(.4,.9,abs(m.z));
    tint*=.95+.1*cloud(vec2(q.z*90.+q.x*70.,q.y*3.2));
    float inStage=step(.5,zone)*step(zone,1.5);
    tint=mix(tint,mix(tint*vec3(.97,.95,.91),vec3(1.06,.89,.6),side*.74),inStage);lamp=mix(lamp,vec3(1.),inStage*(.5+.5*side));
  }else if(f>10.5&&f<11.5){
    vec2 w=q.xz*31.;w=mat2(.7071,.7071,-.7071,.7071)*w;float k=sin(w.x*3.1416)*sin(w.y*3.1416);
    tint*=.78+.5*smoothstep(-.2,.6,k)*detail+.2*(1.-detail);
  }else if(f>11.5&&f<12.5){
    vec2 a=vec2(q.x*13.+q.y*9.,q.z*13.+q.y*7.);float w=cloud(a)+.6*cloud(a*2.7+7.)+.35*cloud(a*7.3);
    tint*=.79+.34*smoothstep(.5,1.6,w);lamp*=.98+.3*abs(m.y);
  }else if(f>12.5&&f<13.5){
    float s=fract(q.y/.025),w=1.-smoothstep(4.,13.,dist);
    tint*=mix(.94,.72+.36*smoothstep(.08,.5,s)*(1.-smoothstep(.8,1.,s)),w);
    // 硝子に舞台の格子灯が映る。
    vec3 r=reflect(-e,m);if(r.x>.02){float t=(-10.2-q.x)/r.x;vec3 h=q+r*t;float hit=step(abs(h.z+30.02),5.2)*smoothstep(.45,.9,h.y)*(1.-smoothstep(2.6,3.2,h.y));
      tint+=vec3(.33,.25,.12)*hit*(.55+.45*step(.45,fract(h.z/.121)))*(.25+.75*pow(1.-abs(dot(e,m)),2.));}
  }else if(f>13.5&&f<14.5){
    lamp=lamp*.86+vec3(.035)*(1.+m.y)/max(vec3(.12),col)*.3;
  }else if(f>15.5){
    vec2 d=vec2(abs(q.z+30.02)-3.26,q.y-2.62);
    float spot=exp(-dot(d*vec2(1.25,.83),d*vec2(1.25,.83))*1.35);
    tint=mix(vec3(.815,.812,.79),vec3(.985,.985,.965),spot);lamp=vec3(1.);
  }
  if(f<.5&&abs(m.y)<.5)lamp*=.905+.095*smoothstep(0.,.7,q.y);
  gl_FragColor=vec4(haze(max(vec3(.006),tint*lamp),P),1.);
}`
function build(light,shader,options={},uniforms={}){
  return new T.ShaderMaterial({vertexShader:vert,fragmentShader:shader,vertexColors:true,side:T.DoubleSide,uniforms:{...light.uniforms,...uniforms},...options})
}

const up=[0,1,0]
// 開口のある壁。開口は[始点からの距離,終点,下端,上端]。
function pierced(S,c,a,b,y0,y1,openings,th,side){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]
  let last=0
  for(const [s,e,lo,hi]of [...openings].sort((p,q)=>p[0]-q[0])){
    S.wall(c,at(last),at(s),y0,y1,th,side);S.wall(c,at(s),at(e),y0,lo,th,side);S.wall(c,at(s),at(e),hi,y1,th,side);last=e
  }
  S.wall(c,at(last),b,y0,y1,th,side)
}

function audience(S,A){
  S.zone=Z.seat
  const north=-36.62,south=-23.6,rear=-27.58,wing=-12.62
  // 床と天井。寸法は公称の3,700mm。
  S.fin=F.carpet;S.poly(rgb(0xc3c7ce),[[west(-23.5),-23.5],...seating.slice(1,6),[-13.8,-34.8],[-13.8,-25.2],[wing,-23.98],[wing,-23.5]],FLOOR)
  S.fin=F.board;S.poly(rgb(0xe9e7e3),[[west(south),south],[west(-31.93),-31.93],[rear,-32.67],[rear,-34.72],[wing,-34.72],[wing,south]],CEILING,-1)
  S.poly(rgb(0xe3e1de),[[rear,-34.72],[rear,north],[wing,north],[wing,-34.72]],3.27,-1)
  S.fin=F.paint
  S.wall(white,[rear,-34.72],[wing,-34.72],3.27,CEILING,.04,1)
  // 北側。紫の壁に調整室・通訳室の横長窓4か所と関係者側の二枚戸。
  const windows=[[-26.55,-25.05],[-24.8,-23.3],[-22.46,-20.9],[-20.63,-18.95]],openN=[-15.92,-14.09]
  pierced(S,purple,[rear,north],[wing,north],FLOOR,3.27,[...windows.map(([a,b])=>[a-rear,b-rear,1.2,2.17]),[openN[0]-rear,openN[1]-rear,FLOOR,2.13]],.12,-1)
  for(const [a,b]of windows){
    S.fin=F.paint
    for(const y of [1.2,2.17])S.box(cream,(a+b)/2,y,north-.02,b-a+.06,.05,.12)
    for(const u of [a,b])S.box(cream,u,1.685,north-.02,.05,1.02,.12)
    S.fin=F.blind;S.face(rgb(0xa9b0b5),[[a,1.2,north-.09],[b,1.2,north-.09],[b,2.17,north-.09],[a,2.17,north-.09]])
  }
  closedPair(S,openN,north,1)
  // 南側。ホワイエとの二枚戸、暗幕のレールを扉の上に付ける。
  pierced(S,purple,[west(south),south],[wing,south],FLOOR,CEILING,[[inner[0]-west(south),inner[1]-west(south),FLOOR,2.13]],.07,1)
  S.fin=F.metal;S.tube(steel,[-16.25,2.42,south-.12],[-13.55,2.42,south-.12],.014)
  S.fin=F.fabric
  for(const [a,b]of [[-16.22,-15.97],[-13.98,-13.6]])for(let i=0,n=Math.round((b-a)/.036);i<n;i++)S.box(rgb(0x2c2430),a+(i+.5)*.036,1.24,south-.12+(i%2?.028:-.028),.03,2.32,.06)
  // 巾木
  S.fin=F.paint
  const skirt=(a,b,c=base)=>S.wall(c,a,b,FLOOR,.13,.018,0)
  skirt([rear,north+.01],[openN[0]-.05,north+.01]);skirt([openN[1]+.05,north+.01],[wing,north+.01])
  skirt([west(south),south-.01],[inner[0]-.05,south-.01]);skirt([inner[1]+.05,south-.01],[wing,south-.01])
  // 奥の白壁と斜め壁。低い間仕切り、上の凹みに既設の窓の枠、最上部の幕板を分ける。
  S.wall(white,[rear,north],[rear,-32.67],FLOOR,CEILING,.1,1)
  const a=[west(south),south],b=[west(-31.93),-31.93],dir=[-.664,-.7476],out=[-.7476,.664],L=Math.hypot(b[0]-a[0],b[1]-a[1])
  const at=(t,o=0)=>[a[0]+dir[0]*t+out[0]*o,a[1]+dir[1]*t+out[1]*o]
  S.wall(white,at(0),at(L),FLOOR,2.6,.06,-1);S.wall(white,at(0),at(L),3.18,CEILING,.06,-1)
  S.wall(rgb(0xf0efec),at(0,.18),at(L,.18),2.58,2.6,.36)
  S.wall(rgb(0x8d8b88),at(0,.18),at(L,.18),3.18,3.2,.36)
  S.wall(rgb(0x6d6258),at(0,.36),at(L,.36),2.58,3.2,.02)
  for(const t of [.015,L-.015])S.wall(rgb(0x9a9a9b),at(t),at(t,.37),2.58,3.2,.03,0)
  for(const [t,w]of [[2.02,.28],[4.31,.1],[6.52,.1],[8.76,.16],[10.95,.12]])S.wall(rgb(0x9a9a9b),at(t,.17),at(t+w,.17),2.58,3.2,.34)
  S.fin=F.metal
  for(let i=0;i<11;i++){const t=.08+i*1.09;if(t+1>L)break;for(const y of [2.66,3.12])S.wall(rgb(0x6b6157),at(t,.33),at(t+.98,.33),y-.016,y+.016,.03);for(const s of [.03,.95])S.wall(rgb(0x6b6157),at(t+s-.016,.33),at(t+s+.016,.33),2.66,3.12,.03)}
  S.fin=F.paint
  for(const t of [2.13,8.8])S.wall(rgb(0xcfd0d0),at(t,-.004),at(t+.03,-.004),FLOOR,2.6,.012)
  S.wall(base,at(0,-.008),at(L,-.008),FLOOR,.1,.014)
  for(const [t,y,w,h,c]of [[2.4,1.58,.11,.25,cream],[2.68,1.58,.11,.25,cream],[9.8,1.6,.055,.15,dark]]){S.wall(c,at(t,-.02),at(t+w,-.02),y-h/2,y+h/2,.04);S.wall(c===dark?steel:white,at(t+w*.55,-.045),at(t+w*.8,-.045),y-h*.35,y+h*.3,.012)}
  // 倉庫の片開き戸。斜め壁と奥の壁の間に納まる。
  const s0=[west(-31.93),-31.93],s1=[rear,-32.67]
  S.wall(white,s0,s1,2.1,CEILING,.08,-1);S.wall(cream,s0,s1,FLOOR,2.1,.05,-1)
  S.fin=F.metal;S.box(steel,rear+.07,1.03,-32.56,.03,.02,.12)
  // 柱
  S.fin=F.paint;S.box(rgb(0xdedbd6),column[0],1.65,column[1],column[2],3.24,column[2])
  // 袖壁
  S.wall(rgb(0xd7d7d6),[wing,north],[wing,-35.24],FLOOR,CEILING,.1,-1);S.wall(rgb(0xd7d7d6),[wing,-24.82],[wing,south],FLOOR,CEILING,.1,-1)
  ceilingItems(S)
  // 舞台を照らす一列。黒い集光灯4台、面光源2台を実写の間隔で吊る。
  S.fin=F.paint;S.box(cream,-17.16,3.63,-29.95,.28,.2,6.29);S.box(cream,-13.5,3.63,-29.96,.3,.2,6.38)
  // 下がり梁は客席側の面が明るく、下面が沈む。
  for(const [u,v,w,l]of [[-17.16,-29.95,.28,6.29],[-13.5,-29.96,.3,6.38]]){S.box([1.03,1.05,1.01],u-w/2,3.63,v,.004,.198,l-.006);S.box([.6,.59,.6],u,3.529,v,w-.004,.004,l-.006)}
  S.fin=F.metal
  for(const [u,a0,b0]of [[-17.0,-33,-26.7],[-13.25,-32.96,-26.8]]){S.tube(rgb(0x3b3c40),[u,3.43,a0],[u,3.43,b0],.024,10);for(const v of [-32.2,-29.85,-27.25])S.tube(steel,[u,3.44,v],[u,3.72,v],.008)}
  for(const [v,turn]of [[-32.77,.32],[-32.03,.24],[-27.65,-.24],[-26.94,-.32]])spotlight(S,-17,v,turn)
  for(const v of [-30.32,-29.19])panelLight(S,-17,v)
  for(const [u,v]of [[-17.02,-32.45],[-13.27,-32.5]]){S.fin=F.plastic;S.box(black,u,3.33,v,.14,.2,.32);for(let i=0;i<4;i++)S.box(rgb(0xb8b8ba),u-.072,3.3,v-.1+i*.066,.004,.035,.03)}
  S.fin=F.plastic
  const loops=[[-17,-32.7,.3],[-17,-32.35,.26],[-17,-31.98,.34],[-17,-31.2,.2],[-17,-30.42,.25],[-17,-29.3,.27],[-17,-28.6,.1],[-17,-27.9,.33],[-17,-27.2,.28],[-13.25,-32.62,.29],[-13.25,-32.3,.24]]
  for(const [u,v,r]of loops)S.line(black,Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return [u+.03*Math.sin(t*2),3.41-r*Math.sin(t),v+r*.9*Math.cos(t)]}),.0075,4)
  A.exit.push([-15.0,2.62,north+.04,1],[-14.98,2.62,south-.04,-1])
  for(const [u,v]of [[-15,north+.025],[-14.98,south-.025]]){S.fin=F.plastic;S.box(rgb(0xdfe6e0),u,2.62,v,.4,.21,.05)}
}
function closedPair(S,[a,b],v,face){
  S.fin=F.paint;const m=(a+b)/2,w=(b-a)/2
  S.box(cream,m,2.15,v,b-a+.1,.05,.14);for(const u of [a,b])S.box(cream,u,1.08,v,.05,2.12,.14)
  for(const k of [-1,1]){
    S.box(rgb(0xe9e7e1),m+k*w/2,1.08,v-face*.03,w-.008,2.1,.04)
    S.box(dark,m,1.08,v-face*.055,.05,2.1,.006);S.fin=F.metal;S.tube(steel,[m+k*.07,.86,v+face*.05],[m+k*.07,1.2,v+face*.05],.012);S.fin=F.paint
  }
}
function ceilingItems(S){
  // 埋込灯。写真2枚の消失点から戻した列。斜め壁の外は置かない。
  S.zone=Z.seat
  const can=(u,v,y)=>{S.fin=F.paint;S.tube(rgb(0xf4f3f0),[u,y+.004,v],[u,y-.008,v],.075,14);S.fin=F.glow;S.tube([1.16,1.13,1.05],[u,y-.006,v],[u,y-.011,v],.052,14)}
  for(let i=0;i<8;i++)for(let j=-2;j<=3;j++){
    const u=-14.9-1.62*i,v=MID+1.82*j
    if(u>west(v)+.45&&u>-27.2&&Math.abs(u+17.16)>.3)can(u,v,CEILING)
  }
  for(let i=0;i<8;i++){const u=-15-1.62*i;if(Math.abs(u-column[0])>.35)can(u,-35.87,3.27)}
  for(let i=1;i<10;i++)can(-20.05-.664*1.12*i+.3,-23.6-.7476*1.12*i-.26,CEILING)
  for(const v of [-32.38,-34])can(-27.15,v,CEILING)
  const cassette=(u,v,y=CEILING)=>{
    S.fin=F.paint;S.plate(rgb(0xf1f0ec),[u,y-.022,v],[1,0,0],[0,0,1],.95,.95,.05,.045)
    S.box(rgb(0xe2e0dc),u,y-.05,v,.56,.014,.56);S.fin=F.plastic
    for(let i=0;i<11;i++)S.box(rgb(0x6f6f70),u-.23+i*.046,y-.058,v,.021,.006,.5)
    for(const [x,z,w,d]of [[0,.37,.6,.055],[0,-.37,.6,.055],[.37,0,.055,.6],[-.37,0,.055,.6]])S.box(rgb(0x737373),u+x,y-.046,v+z,w,.006,d)
  }
  for(const [u,v]of [[-15.56,-30.92],[-17.95,-25.5],[-22,-27.3],[-22.3,-31.1],[-24.4,-33.4],[-13.0,-32.7],[-13.0,-26.6]])cassette(u,v)
  S.fin=F.plastic
  for(const [u,v]of [[-18.1,-32.9],[-21.2,-28.95],[-24.8,-31.4]]){S.box(rgb(0xc9c7c3),u,CEILING-.006,v,.3,.01,.3);for(let i=0;i<7;i++)S.box(rgb(0x8c8b89),u-.12+i*.04,CEILING-.013,v,.014,.004,.26)}
  S.fin=F.paint
  for(const [u,v]of [[-15.6,-33.3],[-16.2,-26.4],[-19.5,-32.85],[-20.6,-27.2],[-24.1,-32.8]])for(const [x,z,w,d]of [[0,.225,.46,.012],[0,-.225,.46,.012],[.225,0,.012,.46],[-.225,0,.012,.46]])S.box(rgb(0xa7a49f),u+x,CEILING-.002,v+z,w,.004,d)
  for(const [u,v]of [[-15.9,-29.2],[-18.4,-31.0],[-20.9,-29.1],[-24,-30.9]]){S.tube(white,[u,CEILING,v],[u,CEILING-.035,v],.055,12);S.tube(rgb(0xc9c9c7),[u,CEILING-.035,v],[u,CEILING-.05,v],.035,10)}
}
function spotlight(S,u,v,turn){
  // バーンドア付きの集光灯。舞台側へ少し下向き。
  S.fin=F.metal;S.box(black,u,3.37,v,.05,.09,.05)
  const y=3.1,c=Math.cos(turn),s=Math.sin(turn),pt=(a,h,b)=>[u+a*c-b*s,y+h,v+a*s+b*c]
  S.line(black,[pt(0,.0,-.15),pt(0,.17,-.14),pt(0,.235,0),pt(0,.17,.14),pt(0,0,.15)],.012,6)
  S.fin=F.plastic
  const f=pt(.2,-.1,0),r=pt(-.2,.04,0);S.tube(black,r,f,.115,12,.125);S.tube(rgb(0x26272b),add(r,[-.03*c,.01,-.03*s]),r,.075,10,.115)
  S.fin=F.glow;S.tube([1.16,.87,.5],f,add(f,[.006*c,-.002,.006*s]),.088,16)
  S.fin=F.plastic
  const g=pt(.15,-.09,0);S.box(black,g[0],g[1],g[2],.02,.25,.25,turn);for(const [h,b,w,q]of [[.17,0,.012,.24],[-.17,0,.012,.24]]){const k=pt(.27,-.11+h,b);S.box(black,...k,.15,w,q,turn)}
  for(const b of [-.17,.17]){const k=pt(.28,-.11,b);S.box(black,...k,.15,.2,.012,turn+(b>0?.4:-.4))}
}
function panelLight(S,u,v){
  S.fin=F.metal;S.box(black,u,3.37,v,.05,.09,.05);S.line(black,[[u,3.1,v-.29],[u,3.27,v-.28],[u,3.3,v-.2],[u,3.3,v+.2],[u,3.27,v+.28],[u,3.1,v+.29]],.012,6)
  S.fin=F.plastic;S.box(black,u,3.1,v,.13,.3,.52,0,0);S.fin=F.glow;S.box([1.1,1,.86],u+.068,3.09,v,.006,.21,.44)
  S.fin=F.plastic;for(const y of [2.93,3.27])S.box(black,u+.13,y,v,.15,.01,.5);for(const k of [-.31,.31])S.box(black,u+.12,3.1,v+k,.13,.26,.01,k>0?.5:-.5)
}

function stage(S,A,G){
  S.zone=Z.stage
  const n=-35.24,s=-24.82,back=-10.1,lip=-13.9
  // 舞台と両角の二段。図の白線3本を、450mmを三等分した段鼻に合わせる。
  const topEdge=[[-12.62,-35.24],[lip,-33.93],[lip,-26.05],[-12.62,-24.82]]
  S.fin=F.stage;S.poly(rgb(0xd6cdc4),[[back,n],...topEdge,[back,s]],STAGE)
  const riser=(a,b,y0,y1)=>{S.fin=F.paint;S.wall(rgb(0xe2e0da),a,b,y0,y1,.02);S.fin=F.metal;S.wall(steel,a,b,y1-.022,y1+.002,.036)}
  riser(topEdge[1],topEdge[2],FLOOR,STAGE)
  for(const k of [-1,1]){
    const at=(u,o)=>[u,MID+k*o]
    const a=[at(-12.62,5.215),at(lip,3.94)],b=[at(-12.62,5.64),at(lip,4.37)],c=[at(-12.62,6.08),at(lip,4.79)]
    S.fin=F.stage;S.poly(rgb(0xd0c8be),[a[0],a[1],b[1],b[0]],.33);S.poly(rgb(0xd0c8be),[b[0],b[1],c[1],c[0]],.18)
    riser(a[0],a[1],.33,STAGE);riser(b[0],b[1],.18,.33);riser(c[0],c[1],FLOOR,.18)
    riser(a[1],b[1],FLOOR,.33);riser(b[1],c[1],FLOOR,.18)
  }
  S.fin=F.board;S.poly(rgb(0xefeade),[[-12.62,n],[-9.95,n],[-9.95,s],[-12.62,s]],CEILING,-1)
  // 左右の壁に楽屋側・事務側の片開き戸。
  for(const [v,k]of [[n,-1],[s,1]]){
    S.fin=F.paint;pierced(S,rgb(0xeeeae1),[-12.62,v],[-9.95,v],STAGE,CEILING,[[.6,1.5,STAGE,2.6]],.1,k)
    S.box(cream,-11.57,2.61,v,.96,.045,.13);for(const u of [-12.03,-11.11])S.box(cream,u,1.54,v,.045,2.12,.13)
    S.box(rgb(0xf0ede6),-11.57,1.54,v+k*.03,.88,2.1,.04)
    S.fin=F.metal;S.tube(rgb(0xb59a68),[-11.9,1.44,v-k*.0],[-11.9,1.44,v-k*.06],.028,10)
    S.fin=F.paint;S.wall(base,[-12.62,v-k*.008],[-12.05,v-k*.008],STAGE,STAGE+.07,.014);S.wall(base,[-11.08,v-k*.008],[back,v-k*.008],STAGE,STAGE+.07,.014)
    for(const u of [-10.82,-10.68,-10.55])A.outlet.push([u,.8,v-k*.006,-k])
  }
  // 背面壁、LED、二枚の幕、83本の縦格子。頂点は中央へ下がる弧。
  S.fin=F.backing;S.face([1,1,1],[[back,STAGE,n],[back,STAGE,s],[back,CEILING,s],[back,CEILING,n]])
  S.fin=F.plastic;S.box(rgb(0x202126),-10.21,2.57,MID,.2,2.03,3.53)
  S.fin=F.bar
  for(let i=0;i<=82;i++){
    const d=-4.961+i*.121,a=Math.abs(d)
    if(a>2.64&&a<3.9)continue
    const h=a<1.78?1.49:2.378+.0345*d*d
    S.box(wood,back-.055,(STAGE+h)/2,MID+d,.09,h-STAGE,.056)
  }
  for(const k of [-1,1]){
    S.fin=F.banner;S.box([1,1,1],-10.25,(STAGE+3.68)/2,MID+k*3.26,.16,3.68-STAGE,1.21)
  }
  // 天井の線状灯5本と、幕へ向ける二灯。
  for(const v of [-34.2,-32.05,-30,-27.9,-25.8]){S.fin=F.paint;S.box(rgb(0xf3f1ea),-11.1,CEILING-.03,v,.07,.06,1.25);S.fin=F.glow;S.box([1.04,1.01,.95],-11.1,CEILING-.064,v,.05,.012,1.2)}
  for(const v of [-33.05,-26.95]){
    S.fin=F.paint;S.box(white,-11.35,CEILING-.02,v,.09,.04,.24)
    for(const k of [-.075,.075]){S.tube(rgb(0xf0efeb),[-11.42,3.62,v+k],[-11.3,3.45,v+k],.045,12);S.fin=F.glow;S.tube([1.15,1.13,1.02],[-11.3,3.45,v+k],[-11.297,3.446,v+k],.036,12);S.fin=F.paint}
  }
  // 登壇者用の椅子5脚と丸卓4台。位置と向きは平面図の配置。
  for(const [u,v,t]of [[-11.67,-32.475,-.07],[-11.56,-31.255,-.035],[-11.52,-30.035,0],[-11.56,-28.81,.035],[-11.67,-27.59,.07]])armchair(S,u,v,t)
  for(const [u,v]of [[-12.37,-31.835],[-12.31,-30.615],[-12.31,-29.395],[-12.37,-28.175]]){
    S.fin=F.paint;S.tube(rgb(0xf1f0ec),[u,STAGE+.55,v],[u,STAGE+.575,v],.305,28);S.fin=F.metal;S.tube(steel,[u,STAGE+.05,v],[u,STAGE+.55,v],.024,12)
    for(let i=0;i<4;i++){const t=.78+i*Math.PI/2;S.tube(steel,[u,STAGE+.07,v],[u+.27*Math.cos(t),STAGE+.018,v+.27*Math.sin(t)],.018,6)}
  }
  // 演台は側面が斜めに落ち、正面の白い板にロゴ。
  S.fin=F.paint
  const side=[[0,0],[.5,0],[.5,1.12],[.16,1.12],[0,.93]],lec=[-13.05,-32.95],w=.62
  for(const z of [0,w]){for(const t of T.ShapeUtils.triangulateShape(side.map(q=>new T.Vector2(...q)),[]))S.face(rgb(0xe9e8e3),t.map(i=>[lec[0]+.5-side[i][0],STAGE+side[i][1],lec[1]+z]))}
  side.forEach((a,i)=>{const b=side[(i+1)%side.length];S.face(rgb(0xe9e8e3),[[lec[0]+.5-a[0],STAGE+a[1],lec[1]],[lec[0]+.5-b[0],STAGE+b[1],lec[1]],[lec[0]+.5-b[0],STAGE+b[1],lec[1]+w],[lec[0]+.5-a[0],STAGE+a[1],lec[1]+w]])})
  S.box(rgb(0xfafaf8),lec[0]-.006,STAGE+.86,lec[1]+w/2,.012,.3,.3)
  A.wall.push(['plate',[lec[0]-.014,STAGE+.86,lec[1]+w/2],[0,0,1],.29,.242,.95])
  S.fin=F.plastic;S.line(black,[[lec[0]+.18,STAGE+1.12,lec[1]+.31],[lec[0]+.17,STAGE+1.3,lec[1]+.31],[lec[0]+.24,STAGE+1.42,lec[1]+.31]],.007);S.tube(black,[lec[0]+.24,STAGE+1.42,lec[1]+.31],[lec[0]+.36,STAGE+1.46,lec[1]+.31],.016,10,.024)
  A.wall.push(['stay',[lip-.015,.33,-33.72],[0,0,1],.2,.233,.92])
  // 印刷面: LEDの静止画と幕のロゴ。
  S.fin=F.glow;S.face([1.0,1.005,1.03],[[-10.316,1.572,MID-1.745],[-10.316,1.572,MID+1.745],[-10.316,3.568,MID+1.745],[-10.316,3.568,MID-1.745]])
  A.wall.push(['theme',[-10.322,2.55,MID],[0,0,1],.77,1.203,1.04],['theme',[-10.336,2.575,MID+3.26],[0,0,1],.54,.844,.95],['expo',[-10.336,2.545,MID-3.26],[0,0,1],.62,.969,.95])
  // 床際の配線の束
  S.fin=F.plastic
  for(const [v,k]of [[-34.4,1],[-25.6,-1]])for(let i=0;i<4;i++)S.line(i%2?black:rgb(0xcfcfca),Array.from({length:10},(_,j)=>{const t=j/9*6.1+i;return [-10.62+.13*Math.cos(t),STAGE+.012+.008*i,v+k*i*.05+.22*Math.sin(t)]}),.006,4)
  S.fin=F.bar;S.box(rgb(0x7d512f),-10.42,STAGE+.05,-33.98,.16,.1,.42);S.box(rgb(0x7d512f),-10.42,STAGE+.05,-26.06,.16,.1,.42)
  frontItems(S,A,G)
}
function armchair(S,u,v,t){
  const c=Math.cos(t),s=Math.sin(t),p=(a,y,b)=>[u+a*c-b*s,STAGE+y,v+a*s+b*c],leather=rgb(0xe6e3dc)
  // 背は奥側、座面は客席側。丸い縁の厚い板を組み合わせる。
  const ax=[c,0,s],az=[-s,0,c]
  S.fin=F.paint
  for(const k of [-1,1])S.plate(leather,p(-.01,.37,k*.315),ax,up,.68,.46,.05,.12)
  S.plate(leather,p(.24,.47,0),az,[.18*c,.983,.18*s],.54,.54,.05,.17)
  S.plate(rgb(0xe9e6df),p(-.06,.345,0),ax,az,.56,.52,.05,.14);S.box(rgb(0xcfccc2),...p(-.06,.21,0),.6,.15,.54,t)
  S.fin=F.metal;for(const a of [-.28,.27])for(const b of [-.3,.3])S.tube(steel,p(a,0,b),p(a,.15,b),.012,8)
}
function frontItems(S,A,G){
  S.zone=Z.seat
  // 演者用の返し画面2台。背面が客席へ向き、舞台側へ寝かせる。
  for(const v of [-31.69,-28.37]){
    const tilt=.32,x=-14.24
    S.fin=F.plastic
    const n=[Math.cos(tilt),Math.sin(tilt),0],h=[-Math.sin(tilt),Math.cos(tilt),0].map(q=>-q),q=[x,.49,v]
    S.plate(black,q,[0,0,1],[-h[0],-h[1],0],1.24,.71,.02,.05);S.plate(rgb(0x303136),add(q,n,-.04),[0,0,1],[-h[0],-h[1],0],.6,.34,.03,.05)
    S.fin=F.metal;for(const k of [-.36,.36]){S.tube(black,[x-.02,.12,v+k],[x-.29,.045,v+k],.018,6);S.tube(black,[x+.07,.62,v+k],[x-.29,.045,v+k],.016,6)}
  }
  for(const v of [-32.6,-29.2,-26.9]){S.fin=F.plastic;S.box(black,-13.72,STAGE+.09,v,.17,.17,.13)}
  // 袖の画面は架台、スピーカーは三脚。
  for(const k of [-1,1]){
    const v=MID+k*5.98
    S.fin=F.plastic;S.box(black,-13.16,1.36,v,.05,.62,1.06);S.box(rgb(0x2a2b30),-13.12,1.36,v,.05,.4,.6)
    S.fin=F.glow;S.face([.9,.95,1.04],[[-13.188,1.07,v-.5],[-13.188,1.07,v+.5],[-13.188,1.65,v+.5],[-13.188,1.65,v-.5]])
    A.wall.push(['tv',[-13.192,1.36,v],[0,0,1],1.0,.5625,1.06])
    S.fin=F.plastic;S.tube(black,[-13.08,.06,v],[-13.08,1.3,v],.024,10);for(const b of [-.42,.42])S.tube(black,[-13.08,.42,v],[-13.02+Math.abs(b)*.2,.045,v+b],.017,6)
    S.box(black,-13.08,.055,v,.44,.03,.05)
    const w=v+k*.26
    S.tube(black,[-12.86,.05,w],[-12.86,1.72,w],.018,8);S.plate(black,[-12.92,1.98,w],[0,0,1],up,.31,.52,.05,.27);S.tube(rgb(0x2b2c31),[-13.056,1.9,w],[-13.062,1.9,w],.125,18);S.tube(rgb(0x3a3b40),[-13.056,2.13,w],[-13.062,2.13,w],.055,12)
  }
  S.fin=F.paint;S.box(rgb(0xf0f0ed),-12.86,2.98,-35.86,.4,.13,.38);S.tube(rgb(0xb9b9b6),[-12.86,3.05,-35.86],[-12.86,3.27,-35.86],.03,10);S.fin=F.plastic;S.tube(black,[-13.06,2.98,-35.93],[-13.07,2.98,-35.93],.035,12)
  // 中央通路の先に置いた小型の自動雲台カメラ。
  S.fin=F.metal;S.tube(black,[-14.9,.05,-30.02],[-14.9,.9,-30.02],.014,8);S.tube(black,[-14.9,.035,-30.02],[-14.9,.05,-30.02],.13,16)
  S.fin=F.plastic;S.box(black,-14.9,.93,-30.02,.13,.05,.13);S.tube(black,[-14.9,.955,-30.02],[-14.9,1.04,-30.02],.05,14);S.tube(rgb(0x2d3036),[-14.95,1.01,-30.02],[-14.83,1.01,-30.02],.04,14)
  for(const [u,v]of [[-14.24,-31.69],[-14.24,-28.37],[-14.9,-30.02],[-13.1,-36],[-13.1,-24.04]])G.push([u,FLOOR,v,.5,.62,.4])
  for(const [u,v]of [[-11.67,-32.475],[-11.56,-31.255],[-11.52,-30.035],[-11.56,-28.81],[-11.67,-27.59]])G.push([u,STAGE,v,.52,.52,.46])
  for(const [u,v]of [[-12.37,-31.835],[-12.31,-30.615],[-12.31,-29.395],[-12.37,-28.175]])G.push([u,STAGE,v,.33,.33,.26])
  G.push([-12.8,STAGE,-32.64,.46,.5,.45],[column[0],FLOOR,column[1],.42,.42,.42])
}

// メモ台付きの椅子。座った人の正面を +x、右手を +z とする。
function chair(){
  const S=batch();S.zone=Z.seat
  const pipe=rgb(0xa9acb0)
  S.fin=F.fabric
  S.plate(fabric,[.0,.43,0],[1,0,0],[0,0,1],.44,.47,.07,.05)
  S.plate(fabric,[-.245,.665,0],[0,0,1],[-.17,.985,0],.47,.35,.09,.035,fabric,-.18)
  S.fin=F.plastic;S.plate(rgb(0x3b3b3d),[-.273,.662,0],[0,0,1],[-.17,.985,0],.465,.345,.09,.014,black,-.18);S.box(black,.01,.392,0,.4,.02,.4)
  S.fin=F.metal
  for(const z of [-.255,.255]){
    S.line(pipe,[[-.3,.0,z],[-.225,.46,z],[-.262,.62,z]],.0115,6)
    S.line(pipe,[[.235,.0,z],[.215,.36,z],[.17,.415,z],[-.215,.415,z]],.0115,6)
  }
  S.line(pipe,[[.21,.395,.255],[.235,.6,.268],[.19,.665,.27],[-.235,.655,.268]],.0125,6)
  for(const x of [-.17,.17])S.tube(pipe,[x,.4,-.25],[x,.4,.25],.009,6)
  S.fin=F.plastic;S.box(rgb(0x717276),-.02,.675,.27,.31,.022,.042);S.box(black,-.19,.675,.27,.03,.026,.046)
  // 天板は前へ渡る白い板。縁は茶色い木口、金具の頭が4つ見える。
  S.fin=F.paint
  const shape=[[.17,-.24],[.46,-.24],[.475,-.225],[.475,.265],[.455,.3],[.2,.3],[.17,.275],[.17,.12],[.205,.06],[.205,-.0],[.17,-.03]]
  S.prism(rgb(0x7a4f37),shape,.692,.707,rgb(0xf6f5f1));S.poly(rgb(0xb49a7f),shape,.691,-1)
  S.fin=F.metal;for(const [x,z]of [[.24,.17],[.24,.25],[.37,.17],[.37,.25]])S.tube(rgb(0xa97b57),[x,.707,z],[x,.7085,z],.011,8)
  S.fin=F.plastic;for(const x of [-.3,.235])for(const z of [-.255,.255])S.tube(black,[x,0,z],[x,.018,z],.014,6)
  return S.geometry()
}

function reception(S,A,G,glass){
  S.zone=Z.foyer
  const low=2.6,high=4.745,north=-23.48
  const [a,b,c,d,e,f,g]=foyer
  S.fin=F.vinyl;S.poly(rgb(0xe2e5e5),foyer,FLOOR);S.poly(rgb(0xe2e5e5),[[inner[0],-23.6],[inner[1],-23.6],[inner[1],-23.48],[inner[0],-23.48]],FLOOR)
  S.fin=F.paint
  S.wall(white,a,b,FLOOR,low,.06,-1);S.wall(white,c,d,FLOOR,low,.1,-1);S.wall(white,d,e,FLOOR,low,.1,-1)
  pierced(S,white,e,f,FLOOR,low,[[2.1,3.06,FLOOR,2.12]],.1,-1);S.wall(white,f,g,FLOOR,high,.1,-1)
  S.box(cream,-8.84,1.075,-16.7,.962,2.1,.05);S.fin=F.metal;S.tube(steel,[-9.2,1.02,-16.68],[-9.2,1.02,-16.62],.012);S.tube(steel,[-9.2,1.02,-16.62],[-9.08,1.02,-16.62],.011)
  S.fin=F.paint
  pierced(S,rgb(0xdadcdd),b,c,FLOOR,high,[[inner[0]-b[0],inner[1]-b[0],FLOOR,2.13]],.05,-1)
  for(const [p,q]of [[a,b],[c,d],[d,e],[f,g]])S.wall(rgb(0xc9cccd),p,q,FLOOR,.09,.016)
  // 間仕切りの上は共用の躯体。暗い折板下、銀色の断熱ダクト、線状灯が見える。
  S.fin=F.paint
  S.poly(rgb(0x4c4e50),[[-8.1,-13.2],[-8.1,-24.7],[-21.6,-24.7],[west(-23.48)-.5,-23.48],door(-.37,-.02),door(1.9,-.02)],high,-1)
  S.wall(rgb(0x5d5f61),[-10.4,-12.1],[west(-23.5)-.55,-23.5],low,high,.05);S.wall(rgb(0x686a6b),[-12.55,-24.6],[-8.17,-24.6],FLOOR,high,.05);S.wall(rgb(0x77797a),[-8.2,-24.6],[-8.2,-16.6],low,high,.06);S.wall(rgb(0xc8cacb),[-13.95,-23.49],[-12.5,-23.49],FLOOR,high,.05);S.wall(rgb(0x77797a),[-12.55,-24.6],[-12.55,-23.56],low,high,.05);S.wall(white,door(-.36,-.13),door(2.5,-.13),2.18,high,.05);S.wall(rgb(0x5d5f61),door(-.35,-.1),door(-.35,-.6),low,high,.05)
  for(let i=0;i<5;i++){const v=-13.9-2.35*i;S.box(rgb(0x7c7e80),west(v)-.2,3.65,v,.24,2.2,.24)}
  for(const v of [-14.6,-17.2,-19.8,-22.4]){const a=west(v)-.35;S.box(rgb(0x3e4042),(a-8.2)/2,4.56,v,-8.2-a,.26,.12)}
  S.fin=F.foil
  for(const [p,q,r]of [[[-18.2,4.12,-21.3],[-8.3,4.12,-21.3],.27],[[-15.5,3.98,-18.3],[-8.3,3.98,-18.3],.31],[[-13.2,4.2,-15.5],[-8.3,4.2,-15.5],.2],[[-14.9,3.86,-23.3],[-14.9,3.86,-17.7],.19],[[-11.8,4.3,-23.3],[-11.8,4.3,-14.6],.16]])S.tube(rgb(0xc4c8cb),p,q,r,14)
  S.fin=F.metal
  for(const [p,q,r]of [[[-10.3,3.86,-13.8],[-10.3,3.86,-23.3],.045],[[-10.05,3.9,-13.8],[-10.05,3.9,-23.3],.03],[[-16.6,3.75,-19.9],[-8.3,3.75,-19.9],.035]])S.tube(rgb(0x8d9194),p,q,r,8)
  for(const [u,v]of [[-9.55,-14.4],[-11.05,-17],[-12.35,-16.2],[-13.65,-18.6],[-14.6,-19],[-16.2,-20.7],[-17.8,-22.1]]){
    S.fin=F.paint;S.box(rgb(0xe9ebec),u,3.23,v,.06,.05,2.74);S.fin=F.glow;S.box([1.16,1.19,1.2],u,3.2,v,.045,.03,2.7)
    S.fin=F.metal;for(const k of [-1.05,1.05])S.tube(rgb(0x85888a),[u,3.25,v+k],[u,high,v+k],.005,4)
  }
  S.fin=F.metal;S.tube(rgb(0xd5d7d8),[...ride(.5,-2.6,3.02)],[...ride(.5,-11.2,3.02)],.018,6)
  for(let i=0;i<6;i++){const d0=-3.1-1.45*i,p=ride(.5,d0,2.92),q=ride(.34,d0-.02,2.78);S.fin=F.paint;S.tube(rgb(0xf1f2f2),p,q,.042,12);S.fin=F.metal;S.tube(steel,ride(.5,d0,3.01),p,.012,6);S.fin=F.glow;S.tube([1.12,1.12,1.08],q,add(q,[-.003,-.003,.002]),.034,12)}
  // 受付台。平面図の台形に丸い角をつけ、天板を張り出す。
  S.fin=F.paint
  const mid=counter.reduce((p,q)=>[p[0]+q[0]/5,p[1]+q[1]/5],[0,0]),shrink=k=>counter.map(([u,v])=>[mid[0]+(u-mid[0])*k,mid[1]+(v-mid[1])*k])
  const soft=(pts,r)=>pts.flatMap((p,i)=>{
    const o=pts[(i+pts.length-1)%pts.length],n=pts[(i+1)%pts.length],lo=Math.hypot(o[0]-p[0],o[1]-p[1]),ln=Math.hypot(n[0]-p[0],n[1]-p[1]),k=i&&i<4?Math.min(r,lo*.45,ln*.45):.01
    const s=p.map((v,j)=>v+(o[j]-v)*k/lo),t=p.map((v,j)=>v+(n[j]-v)*k/ln)
    return Array.from({length:6},(_,j)=>{const w=j/5;return p.map((v,m)=>(1-w)**2*s[m]+2*w*(1-w)*v+w*w*t[m])})
  })
  S.prism(rgb(0xf0f1f0),soft(shrink(.93),.28),.1,.96);S.prism(rgb(0xd9dbdb),soft(shrink(.9),.28),FLOOR,.1);S.prism(rgb(0xf6f7f6),soft(shrink(1),.3),.96,1.03)
  // 卓上: 一般（予約者）の案内、手指消毒器と受け皿。
  const board=[-10.52,1.31,-16.02],lean=[-.053,.996,-.06]
  S.fin=F.plastic;S.plate(rgb(0xb9bcc0),board,[.7476,0,-.664],lean,.4,.56,.02,.018)
  A.wall.push(['visitor',add(board,[.0073,.001,.0082]),[.7476,0,-.664],.36,.534,1,lean])
  S.fin=F.plastic;S.plate(rgb(0x30333a),[-9.77,1.04,-15.1],[1,0,0],[0,0,1],.2,.2,.08,.016);S.fin=F.paint;S.tube(rgb(0xf2f3f3),[-9.77,1.045,-15.1],[-9.77,1.25,-15.1],.058,18);S.plate(rgb(0xf2f3f3),[-9.82,1.27,-15.13],[.8,0,.6],[-.6,0,.8],.21,.075,.03,.035)
  A.wall.push(['aid',[-10.42,.86,-15.625],[.664,0,.7476],.075,.175,.95])
  // 掲示: 斜めの白壁に正方形に近い紙を並べる。列の数と段は現地写真の範囲を写した。
  const sheet=(d0,y,w,h,key)=>{const p=ride(.012,d0,y);A.wall.push([key,p,[-.664,0,-.7476],w,h,.97])}
  let k=0;const kind=()=>'paper'+((k++*7+(k>>2))%4)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)sheet(-.68-.237*i,1.95-.234*j,.212,.218,i===5&&j===2?'dark':kind())
  for(let i=0;i<30;i++){
    const rows=i<6?7:i>12&&i<17?6:4
    for(let j=0;j<rows;j++)sheet(-2.3-.237*i,1.95-.234*j,.212,.218,(i===3&&j===3)||(i===5&&j===5)?'dark':kind())
  }
  for(const d0 of [-.8,-2.46,-3.88,-5.28,-6.7,-8.2])sheet(d0,2.23,.34,.28,'head')
  S.fin=F.paint;const j0=ride(.004,-2.1,0),j1=ride(.004,-2.125,0);S.wall(rgb(0xc2c5c6),[j0[0],j0[2]],[j1[0],j1[2]],FLOOR,low,.01)
  // 事務室側の斜め壁に掛かる大型画面。来場時は消灯状態として扱う。
  S.fin=F.plastic
  const tv=[-12.7,1.72,-18.055],along=[.664,0,.7476];S.plate(rgb(0x17181c),tv,along,up,1.42,.82,.015,.07);S.fin=F.paint
  // 扉の内側の濡れ取りと傘立て
  S.fin=F.mat;const m0=[door(.12,-.18),door(1.86,-.18),door(1.72,-1.42),door(.12,-1.42)];S.prism(rgb(0x2b3044),m0,FLOOR,FLOOR+.012)
  umbrella(S)
  G.push([-17.3,FLOOR,-22.8,.85,.42,.4],[-10.2,FLOOR,-15.7,1.0,1.0,.16])
  // ホワイエの低い台と、二つの立て札
  S.fin=F.paint;S.box(rgb(0xf1f2f1),-17.31,.39,-22.77,1.38,.72,.42);S.box(rgb(0xfafafa),-17.31,.76,-22.77,1.42,.03,.46);A.wall.push(['staff',[-17.75,.65,-22.548],[1,0,0],.16,.16,.95])
  // 客席の入口。右手の袖の案内板は、現地写真のロゴ・番号・矢印を同じ順に組む。
  S.fin=F.paint
  S.box(cream,(inner[0]+inner[1])/2,2.155,-23.54,1.92,.05,.16);for(const u of inner)S.box(cream,u,1.08,-23.54,.05,2.12,.16)
  S.box(rgb(0xf5f5f3),-16.42,1.24,-23.452,.8,2.4,.03);A.wall.push(['guide',[-16.42,1.31,-23.434],[1,0,0],.72,1.8,.97])
  for(const [u,t]of [[inner[0],1],[inner[1],-1]]){
    S.fin=F.paint;S.box(rgb(0xeceae4),u+t*.015,1.08,-23.0,.04,2.08,.9)
    S.fin=F.metal;for(const w of [-.045,.045]){S.tube(steel,[u+t*.015+w,.86,-22.62],[u+t*.015+w,1.44,-22.62],.014,10);for(const y of [.9,1.4])S.tube(steel,[u+t*.015,y,-22.62],[u+t*.015+w,y,-22.62],.011,8)}
    S.tube(steel,[u-.03,.74,-22.62],[u+.06,.74,-22.62],.022,12)
  }
}
const ride=(e,d,y)=>{const [u,v]=door(e,d);return [u,y,v]}
function umbrella(S){
  const p=(e,y,d)=>ride(.06+e,-.62-d,y),t=Math.atan2(.7476,.664)
  S.fin=F.metal
  for(const e of [0,.36])for(const d of [0,.4])S.tube(steel,p(e,FLOOR,d),p(e,.56,d),.014,6)
  for(const y of [.12,.54]){for(const d of [0,.4])S.tube(steel,p(0,y,d),p(.36,y,d),.013,6);for(const e of [0,.36])S.tube(steel,p(e,y,0),p(e,y,.4),.013,6);for(let i=1;i<6;i++)S.tube(steel,p(.06*i,y,0),p(.06*i,y,.4),.006,4)}
  for(let i=1;i<5;i++)S.tube(steel,p(0,.54,.08*i),p(.36,.54,.08*i),.005,4)
  const c=p(.18,.3,.41);S.wall(rgb(0xa8abaf),[p(0,0,.41)[0],p(0,0,.41)[2]],[p(.36,0,.41)[0],p(.36,0,.41)[2]],.1,.54,.01)
}

function approach(S,A,G,glass){
  // 既設の浅い前室の奥。写真で確認できた左の壁、扉まわり、右の赤い柱と木の腰壁を立体にする。
  S.zone=Z.front;S.fin=F.paint
  const wall=rgb(0xdcdad1)
  S.box(wall,3.238,1.597,-3.612,.944,3.193,.163);S.box(wall,8.683,1.597,-3.612,6.767,3.193,.163);S.box(wall,4.505,2.812,-3.612,1.59,.763,.163)
  S.zone=Z.passage
  S.fin=F.paint;S.poly(rgb(0x8c867e),[...passage.slice(0,2),door(0,-.1),door(2.45,-.1),...passage.slice(4)],FLOOR-.002)
  S.poly(rgb(0x6a5a50),passage,3.08,-1)
  const P=passage
  for(const i of [0,1,3,4,5])S.wall(beige,P[i],P[i+1],FLOOR,3.1,.08,-1)
  // 扉の上と右袖
  S.wall(beige,door(0,-.05),door(2.45,-.05),2.2,3.1,.1);S.wall(beige,door(1.95,-.05),door(2.45,-.05),FLOOR,2.2,.1)
  S.fin=F.paint;const red=ride(2.36,.06,0);S.box(rgb(0xb0232c),red[0],1.56,red[2],.13,3.06,.2,Math.atan2(-.664,.7476))
  S.fin=F.bar;const w0=door(2.37,.32),w1=door(2.37,2.7);S.wall(rgb(0xc99162),w0,w1,FLOOR,1.12,.09);S.wall(rgb(0xd9a878),w0,w1,1.12,1.155,.16)
  S.fin=F.metal
  const post=(e,d,c)=>{const [u,,v]=ride(e,d,0);S.tube(c,[u,.03,v],[u,.05,v],.16,16);S.tube(c,[u,.05,v],[u,.93,v],.028,12);S.tube(black,[u,.93,v],[u,.98,v],.033,12)}
  post(2.12,1.25,steel);post(2.12,2.75,steel)
  S.fin=F.fabric;const p0=door(2.12,1.25),p1=door(2.12,2.75);S.wall(rgb(0xb3202c),p0,p1,.88,.93,.006)
  S.fin=F.glow;for(const [e,d]of [[1.2,1.6],[1.2,4.1],[1.2,6.7],[1.2,9.2]]){const q=ride(e,d,3.07);S.tube([1.05,.93,.79],q,add(q,[0,-.012,0]),.07,14)}
  for(const [u,v]of [[1.4,-4.6],[4.5,-4.6]])S.tube([1.05,.93,.79],[u,3.07,v],[u,3.058,v],.07,14)
  // 二枚戸。枠付きガラスを外へ直角に開いた来場時の状態。
  S.fin=F.paint
  const turn=Math.atan2(-.664,.7476)
  for(const e of [.005,1.935]){const q=ride(e,-.05,0);S.box(frame,q[0],1.1,q[2],.05,2.2,.15,turn)}
  {const q=ride(.97,-.05,2.175);S.box(frame,...q,1.93,.05,.15,turn)}
  const leaf=(e,side)=>{
    const at=(a,y,o=0)=>ride(e+side*(.02+o),.03+a,y),r=Math.atan2(.7476,.664),W=.93,B=(c,a,y,w,h,t=.045)=>{const q=at(a,y);S.box(c,...q,w,h,t,r)}
    S.fin=F.paint;B(frame,.055,1.1,.11,2.12);B(frame,W-.055,1.1,.11,2.12);B(frame,W/2,2.1,W-.2,.12);B(frame,W/2,.12,W-.2,.16)
    glass.push([at(.11,.2),at(W-.11,.2),at(W-.11,2.04),at(.11,2.04)])
    S.fin=F.metal
    for(const o of [-.05,.05]){S.tube(steel,at(W-.055,1.0),at(W-.055,1.0,o),.011,8);S.tube(steel,at(W-.055,1.0,o),at(W-.17,1.0,o),.0105,8);S.tube(steel,at(W-.055,1.09,o*.3),at(W-.055,1.09,o*.56),.024,12)}
    for(const y of [.3,1.1,1.95])S.tube(rgb(0x9b9894),at(.0,y-.06),at(.0,y+.06),.013,8)
    // 閉じた時に外を向く面へ貼られた白抜きでない切文字。開くと内側からは鏡文字になる。
    const sign=side>0?'doorStudio':'doorTheme',q=at(W/2,1.5,side>0?-.006:-.006)
    A.glass.push([sign,q,side>0?[.664,0,.7476]:[-.664,0,-.7476],side>0?.44:.47,side>0?.33:.194,1])
  }
  leaf(.03,1);leaf(1.91,-1)
  // 沓摺と床の注意帯
  S.fin=F.metal;S.wall(steel,door(.03,-.05),door(1.91,-.05),FLOOR,FLOOR+.012,.15)
  S.fin=F.paint;for(let i=0;i<18;i++)S.wall(i%2?rgb(0x25262a):rgb(0xe0b52c),door(.04+i*.104,.08),door(.144+i*.104,.08),FLOOR,FLOOR+.004,.05)
  // 正面の二枚戸は開いた状態に差し替える。既設の欄間と縦枠は残す。
  S.zone=Z.front;S.fin=F.metal
  S.box(steel,4.638,2.86,0,.056,.57,.097)
  for(const [u,k]of [[3.786,1],[5.49,-1]]){
    const c=u+k*.0,z=-.05
    S.box(steel,c,1.29,z-.43,.045,2.5,.045);S.box(steel,c,1.29,z-.83,.045,2.5,.045);S.box(steel,c,1.29,z-.03,.045,2.5,.045)
    S.box(steel,c,2.5,z-.43,.045,.09,.84);S.box(rgb(0xc6c8c9),c,.17,z-.43,.045,.28,.84)
    S.tube(dark,[c+k*.07,.86,z-.76],[c+k*.07,1.7,z-.76],.016,10);for(const y of [.92,1.62])S.tube(dark,[c,y,z-.76],[c+k*.07,y,z-.76],.012,8)
    glass.push([[c,.31,z-.06],[c,.31,z-.8],[c,2.46,z-.8],[c,2.46,z-.06]])
  }
  for(const u of [4.18,5.1])glass.push([[u-.42,2.6,-.009],[u+.42,2.6,-.009],[u+.42,3.08,-.009],[u-.42,3.08,-.009]])
}

function printMesh(list,map,light){
  const S=batch()
  for(const [key,o,x,w,h,k=1,y=up]of list){
    const [a,b,c,d]=areas[key],e=2/SHEET,u0=a/SHEET+e*.2,u1=(a+c)/SHEET-e*.2,v1=1-b/SHEET-e*.2,v0=1-(b+d)/SHEET+e*.2
    const p=(i,j)=>o.map((q,n)=>q+x[n]*i*w/2+y[n]*j*h/2)
    S.face([k,k,k],[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
  }
  const m=new T.Mesh(S.geometry(),build(light,common+`uniform sampler2D sheet;
    void main(){
      if(P.y<captureFloor)discard;
      vec4 c=texture2D(sheet,U);if(c.a<.02)discard;
      vec3 ink=c.rgb/max(.02,c.a);
      gl_FragColor=vec4(haze(ink*col,P),c.a);
    }`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,forceSinglePass:true},{sheet:{value:map}}))
  m.renderOrder=3
  return m
}

// 既設の前室の奥に立つ一枚壁と閉じたガラス戸だけを隠す。離れる時に元の行列へ戻す。
function openFront(scene){
  const g=scene.children.find(o=>o.name==='庇と入口　W01')
  if(!g)return null
  const kept=[],m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3()
  for(const mesh of g.children){
    if(!mesh.isInstancedMesh)continue
    let changed=false
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m);m.decompose(p,q,s)
      const rear=Math.abs(p.z+3.612)<.02&&Math.abs(p.x-7.416)<.02&&s.x>9
      // 開口を模していた黒い枠と橙の面
      const mock=p.x>3.7&&p.x<5.31&&p.z<-3.38&&p.z>-3.56&&p.y<2.4
      const panes=p.x>3.8&&p.x<5.48&&Math.abs(p.z)<.26&&p.y<2.45&&s.x<1.1
      const print=mesh.geometry.type!=='BoxGeometry'&&mesh.geometry.type!=='CylinderGeometry'
      if(!(rear||mock||panes)||print)continue
      kept.push([mesh,i,m.clone()]);m.compose(p,q,s.set(0,0,0));mesh.setMatrixAt(i,m);changed=true
    }
    if(changed)mesh.instanceMatrix.needsUpdate=true
  }
  return ()=>{for(const [mesh,i,old]of kept){mesh.setMatrixAt(i,old);mesh.instanceMatrix.needsUpdate=true}}
}

export function installHall({meshes,light,renderer,mobile}){
  const S=batch(),R=batch(),A={wall:[],glass:[],exit:[],outlet:[]},shades=[],panes=[]
  approach(S,A,shades,panes);reception(S,A,shades,panes)
  audience(R,A);stage(R,A,shades)
  for(const [u,y,v,k]of A.exit)A.wall.push(['exit',[u,y,v+k*.012],[k,0,0],.38,.19,1.15])
  for(const [u,y,v,k]of A.outlet)A.wall.push(['outlet',[u,y,v],[k,0,0],.075,.075,.9])
  const turn=Math.atan2(N[0],N[1]),own=[]
  const place=(m,name)=>{
    m.name='W01 '+name;m.userData.group=29;m.position.set(O[0],0,O[1]);m.rotation.y=turn;m.visible=false
    meshes.push(m);own.push(m);return m
  }
  const map=printSheet(renderer,mobile)
  place(new T.Mesh(S.geometry(),build(light,roomShader)),'受付と通路');place(new T.Mesh(R.geometry(),build(light,roomShader)),'客席と舞台')
  const rows=new T.InstancedMesh(chair(),build(light,roomShader),seats.length),m=new T.Matrix4()
  seats.forEach(([u,v],i)=>{shades.push([u,FLOOR,v,.36,.36,.42]);rows.setMatrixAt(i,m.makeRotationY((i*37%11-5)*.004).setPosition(u,FLOOR,v))})
  rows.computeBoundingSphere();place(rows,'メモ台付きの椅子')
  // メモ台の同時通訳の案内
  for(const [u,v]of seats)A.wall.push(['seat',[u+.325,FLOOR+.7092,v-.1],[0,0,1],.25,.117,.97,[1,0,0]])
  place(printMesh(A.wall,map,light),'掲示と画面')
  const shadow=batch()
  for(const [u,y,v,a,b,k]of shades)shadow.face([k,k,k],[[u-a,y+.004,v-b],[u+a,y+.004,v-b],[u+a,y+.004,v+b],[u-a,y+.004,v+b]],[[-1,-1],[1,-1],[1,1],[-1,1]],[0,1,0])
  place(new T.Mesh(shadow.geometry(),build(light,common+`void main(){if(P.y<captureFloor)discard;float d=dot(U,U);gl_FragColor=vec4(.05,.05,.07,col.r*pow(max(0.,1.-d*.72),1.6));}`,{transparent:true,depthWrite:false,forceSinglePass:true})),'足元の影').renderOrder=1
  const clear=batch();for(const v of panes)clear.face([1,1,1],v)
  place(new T.Mesh(clear.geometry(),build(light,common+`void main(){
    if(P.y<captureFloor)discard;
    vec3 n=normalize(toolNormal),e=normalize(cameraPosition-P);float k=pow(1.-abs(dot(n,e)),3.);
    gl_FragColor=vec4(haze(vec3(.72,.79,.8)*(.62+.38*k),P),.07+.4*k);}`,{transparent:true,depthWrite:false,forceSinglePass:true})),'扉のガラス').renderOrder=2
  place(printMesh(A.glass,map,light),'扉の切文字').renderOrder=4
  let restore
  return {
    floor:floorAt,
    update(camera){
      if(restore===undefined&&own[0].parent)restore=openFront(own[0].parent)
      const p=camera.position,[u,v]=local(p.x,p.z)
      const near=p.y<30&&Math.hypot(u-4.5,v+3.6)<80,room=p.y<9&&u>-36&&u<20&&v>-42&&v<13,inner=p.y<4.7&&u<1&&v<-3.4&&u>v*.8882-1
      own.forEach((o,i)=>{o.visible=i===0||i>=5?near:room&&(inner||Math.hypot(u-4.5,v+3.6)<7)})
    },
    dispose(){restore?.();restore=null;map.dispose();rows.dispose()}
  }
}
