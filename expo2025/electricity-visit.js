// E08 協会団体向け資料 p.30 の長軸を u、待機列側を v とする。平面と高さの推定は調査/接続.md。
import {pen as inkPen} from './outline-pen.js'
import letters from './inside-type.js'
import * as T from './lib/three.module.min.js'
import {air,shade,vert,varying} from './light.js'
import {attachDetail,releaseChildren} from './detail-assets.js'
import {onLawn,lawnFloor,signs,stakes,entryRim,pavingY} from './electricity-lawn.js'

const X=369.945,Z=-31.466,S=.431,C=Math.sqrt(1-S*S),F=.074,H=4.574,pi=Math.PI
const world=(u,y,v)=>[X+S*u-C*v,y,Z+C*u+S*v]
const local=(x,z)=>[S*(x-X)+C*(z-Z),-C*(x-X)+S*(z-Z)]
const garden=(x,y,z)=>{const [u,v]=local(x,z);return [u,y,v]}
const rise=[17.22,18.88,-3.1,6.5],down=[-13.33,-10.87,3.65,11.55]
// 往路の壁芯。受け取り通路から待機室の広がり、前方のプレショーへ。
const arrival=[[3.83,18.6],[6.88,18.6],[6.88,13.1],[7.81,12.1],[7.81,2.3],[10.82,2.3],[10.82,5.4],[8.04,5.4],[8.04,13.9],[12,12.96],[15.68,11.43],[19.44,8.2],[19.44,6.5],[18.88,6.5],[17.22,6.5],[17.22,5.4],[14.25,5.4],[14.25,-1.54],[5.26,-1.54],[5.26,11.68],[3.83,13.06]]
const returning=[[-13.33,3.65],[-10.87,3.65],[-10.87,1.13],[-9.2,1.13],[-9.2,5.1],[-5.84,5.1],[-5.84,12.55],[-9.98,12.55],[-9.98,14.77],[-5.88,15.42],[-.06,15.42],[-.06,18.6],[3.04,18.6],[3.04,12.06],[4.7,12.06],[4.7,7.14],[-3.53,7.14],[-3.53,-2.37],[-13.33,-2.37]]
const gallery=[[18.88,-3.1],[17.22,-3.1],[17.22,6.51],[15.25,8.2],[12.55,9.8],[8.4,11.86],[4,12.75],[-3.22,13.18],[-3.22,9.8],[-7.94,9.8],[-7.94,1.81],[-7.94,-1.81],[-7.94,-9.64],[-3.3,-9.64],[-3.3,-13.17],[4.15,-12.32],[9.8,-10.65],[14.62,-8.3],[17.58,-6.35],[18.88,-4.85]]
const luminous=[[-7.94,-1.81],[-7.94,1.81],[-7.94,12.76],[-10.87,12.76],[-11.17,12.76],[-12.97,12.76],[-13.33,12.76],[-15.73,11.39],[-19.39,8.68],[-22.42,4.5],[-22.42,-4.44],[-19.41,-8.32],[-15.3,-11.1],[-8,-13.28]]
const portals=[ [0,13],[0,11],[0,10],[0] ]
const rooms=[arrival,returning,gallery,luminous]
const columns=[[351.166,7.763],[356.04,7.238],[359.35,6.84],[362.63,6.7],[351.07,4.02],[350.98,.08],[350.79,-4.07],[350.665,-9.04],[350.42,-14],[350.26,-20.22]]
for(let i=0;i<4;i++)columns.push([354.91+.35*i,[-9.04,-4.07,.08,4.02][i]])
const pillars=columns.map(q=>local(...q)),braces=[-.57,3.15,7.13]
// 可能性エリアの芯。協会資料30頁の2階平面を、エスカレーター・仕切り・外壁の芯で u,v に読み替えた。
// 幕の題名と並びは協会の会期写真（可能性2）、来場記4件、動画の見える順で確かめた。third の題名だけ未確認。
const sun=[12.3,-2.39,2.15],water=[6.76,8.28,1.95],third=[1.23,9.33,1.85],moon=[4.51,-9.4,3.4,2.5]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// 見る人の左手 a から右手 b へ張った面。s は右へ、d は手前へ測る。
function frame(a,b){
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),p=(b[0]-a[0])/L,q=(b[1]-a[1])/L
 return {L,at:(s,y,d=0)=>[a[0]+p*s-q*d,y,a[1]+q*s+p*d],of:(u,v)=>[(u-a[0])*p+(v-a[1])*q,(v-a[1])*p-(u-a[0])*q]}
}
const energy=frame([16.9,6.2],[13,8.95]),paddy=frame([9.485,-10.8],[13.98,-8.61]),wave=frame([11.4,10.37],[7.4,12.357]),wind=frame([3.92,12.74],[2.5,12.825])
const tide=Array.from({length:13},(_,i)=>[2.55+4.15*i/12,-10.6-.58*(1-(i/6-1)**2)])
// 吊り糸の幕。at は道のり0〜1の位置、low は床からの裾の高さ。描画と足元で同じ値を使う。
const ring=(c,from,low,high)=>({
 at:f=>[c[0]+c[2]*Math.sin(f*2*pi),c[1]+(c[3]??c[2])*Math.cos(f*2*pi)],
 low:f=>low+(high-low)*smooth(-.35,.78,Math.cos(f*2*pi-from)),length:pi*(c[2]+(c[3]??c[2]))
})
function path(points,low){
 const run=[0]
 for(let i=1;i<points.length;i++)run.push(run[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 const length=run.at(-1),at=f=>{
  const d=Math.max(0,Math.min(length,f*length));let i=1
  while(i<run.length-1&&run[i]<d)i++
  const t=(d-run[i-1])/(run[i]-run[i-1])
  return [0,1].map(k=>points[i-1][k]+(points[i][k]-points[i-1][k])*t)
 }
 return {at,length,low:f=>low(...at(f),f)}
}
const corner=(u,v,from)=>Array.from({length:7},(_,i)=>[u+Math.sin(from+i*pi/12),v+Math.cos(from+i*pi/12)])
const veils={
 sun:ring(sun,-1.26,.45,2.75),water:ring(water,-2.18,.42,2.9),third:ring(third,pi,.8,2.6),moon:ring(moon,0,1.02,2.55),
 stomp:path([[-.08,4.28],...corner(4.35,3.28,0),...corner(4.35,-3.28,pi/2),[-.08,-4.28]],(u,v)=>{
  const front=.75+2.2*Math.min(smooth(3.4,-.4,v),smooth(-3.7,-1.7,v))
  return .35+(front-.35)*smooth(4.3,5.3,u)
 }),
 energy:path([[11.86,.32],[11.22,1.95],[11.07,3.59],[11.31,5.08],[11.78,6.1],[12.27,7.02],[13.25,8.3]],(u,v,f)=>2.75-.4*smooth(0,.45,f)-1.92*smooth(.74,.95,f))
}
// 人の背より低い裾だけは体が当たる。
const hung=[]
for(const {at,low,length} of Object.values(veils))for(let i=0,n=Math.ceil(length*8);i<=n;i++)if(low(i/n)<1.82)hung.push(at(i/n))
// 前室。平面の仕切りと左右の戸口、折れ面の映像壁。
const FOYER=5.2,STAGE=-.19,DOOR=-1.95,folds=[[-7.74,1.84],[-7.74,3.3],[-7.17,4.45],[-6.02,5.08]]
const totems=[[10.3,7,.12],[14.3,7,-.1],[9.9,10.6,.2]]
const fences=[]
const apron=[[350.24,-13.13],[356.36,-13.78],[359.21,-12.2],[365.08,-8.52],[362.96,6.74],[351.2,7.68]].map(q=>local(...q))
const distance=(x,z,[a,b],[c,d])=>{
 const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return (x-a-u*t)**2+(z-b-v*t)**2
}
function inRoom(x,z,poly){
 let inside=false
 for(let j=0,i=poly.length-1;j<poly.length;i=j++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
function stair(u,v,[left,right,start,end],ascend){
 if(u<left||u>right||v<start||v>end)return
 if(u<left+.23||u>right-.23)return false
 return F+(H-F)*(ascend?end-v:v-start)/(end-start)
}
// 可能性エリアの足元。家具・仕切り・低い裾だけを塞ぎ、体験の立ち位置は一段上げる。
function gallerySurface(u,v){
 const box=(a,b,c,d)=>u>a&&u<b&&v>c&&v<d,near=(a,b,r)=>(u-a)**2+(v-b)**2<r*r
 const side=Math.abs(v)
 if(u<STAGE+.14&&side<FOYER+.14){
  // 前室の内側と、その壁の厚み。
  if(u>STAGE-.16||side>FOYER-.14&&(u<DOOR+.08||u>STAGE-.3))return false
  for(let k=1;k<folds.length;k++){
   const [a,b]=folds[k-1],[c,d]=folds[k]
   if(side>b&&side<=d&&u<a+(c-a)*(side-b)/(d-b)+.2)return false
  }
  return H
 }
 if(u<STAGE+.14&&v< -FOYER&&(u< -3.5||v< -10.4&&u< -1.98||u+1.98<(-10.45-v)*.77))return false
 if(u< -5.52&&v>0&&v<7.75)return false
 if(near(sun[0],sun[1],1.92)||near(water[0],water[1],1.42)||near(third[0],third[1],1.08))return false
 if(hung.some(([a,b])=>near(a,b,.15)))return false
 if(tide.some(([a,b])=>near(a,b,.36))||box(2.5,6.75,-12.4,-10.75))return false
 if(box(-.4,2.95,4.3,5)||box(-.4,2.95,-5.05,-4.3)||box(1,1.85,-5.45,-4.3))return false
 const [s,d]=energy.of(u,v)
 if(s>-.3&&s<4.9&&d<.16||s>.05&&s<4.1&&d>2.08&&d<3.3)return false
 if(box(12.22,17.3,-.02,2.42)&&!box(12,13.98,.74,1.88))return false
 if(box(7.78,9.24,.24,1.42)||near(8.85,3.12,.72)||near(12.42,-8.17,1.02)||near(11.35,-7.55,.3)||near(12.9,7.47,.34))return false
 if(box(6.95,8.1,-7.12,-5.78)||box(6.28,7.12,3.97,4.81)||near(8.3,-7.75,.42))return false
 const [p,q]=paddy.of(u,v),[w,e]=wave.of(u,v),[x,z]=wind.of(u,v)
 if(p>-.1&&p<2.65&&q<.86||w>0&&w<4.05&&e<.86||x>-.12&&x<1.55&&z<.62)return false
 if(box(-2.2,.36,-13.4,-11.55)||box(-3.3,-2.42,9.7,13.3))return false
 return u<4.95&&side<4.2?H+.055:H
}
function level(u,v,y){
 const upper=y>(F+H)/2+1.67
 const slope=stair(u,v,rise,true)??stair(u,v,down,false)
 if(slope!==undefined)return slope
 if(!upper){
  if(pillars.some(([a,b])=>(a-u)**2+(b-v)**2<.107))return false
  if(v>=16.5&&v<=21.9&&u>-.35&&u<9.92){
   if(v<18.95&&!(u>.16&&u<2.82||u>4.05&&u<6.66))return false
   if(braces.some(a=>distance(u,v,[a,19.51],[a+.77,18.965])<.22))return false
   return F*Math.min(1,(21.9-v)/3.2)
  }
  if(fences.some(([a,b])=>distance(u,v,a,b)<.063))return false
  if(inRoom(u,v,apron)&&v>16.95&&u>10.1)return 0
  if(v>18.78&&u>-.54&&u<11.13||v>17.44&&u>9.64&&u<12.27)return 0
  if(u> -1.2&&u<11.75&&v>16.5)return false
 }
 for(let i=upper?2:0;i<(upper?4:2);i++){
  const a=rooms[i]
  if(!inRoom(u,v,a))continue
  for(let j=0;j<a.length;j++)if(!portals[i].includes(j)&&distance(u,v,a[j],a[(j+1)%a.length])<.056)return false
  if(i===0&&u<8&&v>5.44&&v<11.6&&(u<5.9||u>7.46))return false
  if(i===0&&totems.some(([a,b])=>(u-a)**2+(v-b)**2<.36))return false
  if(i===1){
   if(u> -5.15&&v<4.48||u> -4.12&&v>4.4&&v<7.16)return false
   if((u+3.75)**2+(v-11.2)**2<1.3||u<0&&v>14.72+.1585*Math.min(0,u+5.88)||u< -8.36&&v>12.5||distance(u,v,[1.25,9.1],[1.25,10.95])<.02)return false
   if((u+.15)**2+(v-10.28)**2<1.23)return false
  }
  if(i===2)return gallerySurface(u,v)
  if(i===3&&u> -13.58&&u< -10.62&&v>=3.42&&v<11.55)return false
  return upper?H:F
 }
 if(u*u/26**2+v*v/18.8**2<1)return false
}
export function electricityFloor(x,z,y){
 // 芝の面は銀膜の外だけ。起伏のある北東も、描画と同じ高さを足元に返す。
 if(y<4){
  const turf=lawnFloor(x,z)
  if(turf!==undefined)return turf
 }
 if(x<347||x>391||z< -57||z>9)return
 if(z>=-6.1&&z<8.64&&x>371.5&&x<southWall(z)+.42)return false
 const [u,v]=local(x,z)
 return level(u,v,y)
}

const silver=[.375,.427,.483],steel=[.121,.142,.16],white=[.74,.755,.752],coal=[.009,.012,.021],dark=[.021,.024,.035],lit=[1.97,2.03,2.1],gold=[.94,.738,.091]
// 2025年7月31日掲載の棚の接写（531833…）から、青緑・珊瑚・藤・橙・黄。
const palette=[[.03,1.16,.94],[1.5,.31,.25],[.62,.5,1.5],[1.52,.68,.2],[1.32,1.24,.42]]
const mul=(rgb,t)=>rgb.map(c=>c*t)
// 同じ頂点形式で配光・刷り面・LEDの束をまとめる。写真や外部画像は配信しない。
function batch(parent,light,name,print){
 const pos=[],col=[],tex=[],idx=[]
 let turn
 const place=f=>{turn=f}
 function face(c,v,uv){
  const n=pos.length/3
  v.forEach((p,i)=>{
   pos.push(...world(...(turn?turn(p):p)));col.push(...c);tex.push(...(uv?.[i]||[-1,0]))
   if(i>1)idx.push(n,n+i-1,n+i)
  })
 }
 function floor(c,poly,y){
  const ids=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[])
  for(const tri of ids)face(c,tri.map(i=>[poly[i][0],y,poly[i][1]]))
 }
 function wall(c,[a,b],[x,z],y,h,rect){
  let uv
  if(rect){
   const [l,d,r,t]=rect
   uv=[[l,d],[r,d],[r,t],[l,t]]
  }
  face(c,[[a,y,b],[x,y,z],[x,h,z],[a,h,b]],uv)
 }
 function box(c,x,y,z,w,h,d){
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
  wall(c,[a,r],[b,r],y,y+h);wall(c,[b,l],[a,l],y,y+h)
  wall(c,[a,l],[a,r],y,y+h);wall(c,[b,r],[b,l],y,y+h)
  for(const top of [y,y+h])face(c,[[a,top,l],[a,top,r],[b,top,r],[b,top,l]])
 }
 function rod(c,a,b,r,r2=r,n=8){
  const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
  const q=new T.Vector3().crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
  const f=new T.Vector3().crossVectors(d,q)
  function disk(point,size){
   return Array.from({length:n},(_,i)=>{
    const t=i*2*pi/n
    return [0,1,2].map(j=>point[j]+size*(Math.cos(t)*q.getComponent(j)+Math.sin(t)*f.getComponent(j)))
   })
  }
  const l=disk(a,r),h=disk(b,r2)
  for(let i=0;i<n;i++){const j=(i+1)%n;face(c,[l[i],l[j],h[j],h[i]])}
  face(c,l);face(c,h)
 }
 const tube=(c,u,y,v,r,h,r2=r,n=16)=>rod(c,[u,y,v],[u,y+h,v],r,r2,n)
 function orb(c,u,y,v,r,h=r,n=10){
  let ring
  const steps=n>=10?8:6,egg=Math.max(...c)>=1
  for(let i=0;i<=steps;i++){
   const a=(i/steps-.5)*pi,rad=r*Math.cos(a)*(1-.124*Math.sin(a))
   const top=Array.from({length:n},(_,j)=>[u+rad*Math.cos(j*2*pi/n),y+h*Math.sin(a),v+rad*Math.sin(j*2*pi/n)])
   if(i)for(let j=0;j<n;j++){
    const k=(j+1)%n
    const color=egg?c:mul(c,.53+.65*i/steps)
    const t=(i-1)/steps,b=i/steps
    face(color,[ring[j],ring[k],top[k],top[j]],egg?[[-4,t],[-4,t],[-4,b],[-4,b]]:null)
   }
   ring=top
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [key,buffer,size] of [['position',pos,3],['color',col,3],['uv',tex,2]])g.setAttribute(key,new T.Float32BufferAttribute(buffer,size))
  g.setIndex(idx);g.computeBoundingSphere()
  // 1本につき1枚の帯を視線に正対させる。鏡像は目と上下反転した光源を結んで床上に投影する。
  const vertexShader=name!=='輝きエリア'?vert:vert.replace('P=world.xyz;',`
   if(uv.x< -1.5){
    vec2 side=normalize(cameraPosition.xz-world.xz+vec2(.00001));
    world.xz+=vec2(side.y,-side.x)*(fract(uv.x)-.5)*.151;
    if(uv.x< -3.){
     vec2 offset=cameraPosition.xz-vec2(369.945,-31.466);
     float u=dot(offset,vec2(.431,.90235)),v=dot(offset,vec2(-.90235,.431));
     // 入口より外と階段の開口からは、投影先の床そのものがない。四隅とも同じ位置へ退避。
     if(u> -8.03||cameraPosition.y<4.72||(u> -13.65&&u< -10.55&&v>3.13)){
      gl_Position=vec4(2.,2.,2.,1.);P=world.xyz;return;
     }
     float eyeHeight=cameraPosition.y-4.574;
     float t=eyeHeight/(eyeHeight+world.y-4.574);
     world.xz=mix(cameraPosition.xz,world.xz,t);
     world.y=4.577;
    }
   }
   P=world.xyz;`)
  const mat=new T.ShaderMaterial({vertexShader,uniforms:{...light.uniforms,ePrint:{value:print},eExterior:{value:name==='前庭と芝生'?1:0}},side:T.DoubleSide,vertexColors:true,
   fragmentShader:varying+air+(name==='前庭と芝生'?shade:'')+`
    uniform sampler2D ePrint;
    uniform float captureFloor,eExterior;
    float islandShade(vec2 p,float r){
     float d=length(p);
     if(d>r+.92)return 1.;
     float shadow=.27*(1.-smoothstep(.32*r,.97*r,d))+.12*(1.-smoothstep(.71*r,1.29*r,d));
     vec2 folded=abs(p);
     folded=vec2(max(folded.x,folded.y),min(folded.x,folded.y));
     float chair=min(distance(folded,vec2(r-.21,0.)),distance(folded,vec2(.7071*(r-.21))));
     return 1.-shadow-.28*(1.-smoothstep(.17,.42,chair));
    }
    float baseShade(vec2 p,vec2 halfSize){
     vec2 d=max(vec2(0.),abs(p)-halfSize);
     return .59+.41*smoothstep(.0,.51,length(d));
    }
    void main(){
     if(P.y<captureFloor)discard;
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 eye=normalize(cameraPosition-P);
     vec2 q=P.xz-vec2(369.945,-31.466);
     vec2 local=vec2(dot(q,vec2(.431,.90235)),dot(q,vec2(-.90235,.431)));
     float exterior=eExterior;
     float lightDir=.56+.18*n.y+.105*n.x+.08*n.z;
     float sheen=pow(max(.0,dot(eye,reflect(normalize(vec3(.35,-1.,-.07)),n))),18.);
     vec3 c=col;
     if(U.x>1.5){
       // 糸に留めた切り文字。地の白は抜き、字だけを残す。
       float ink=texture2D(ePrint,U-vec2(2.,0.)).r;
       if(ink>.76)discard;
       c=mix(c,vec3(.74,.755,.752),smoothstep(.3,.8,ink));
     }else if(U.x>=0.)c*=texture2D(ePrint,U).rgb;
     if(U.x< -12.5){
       // 「水から、水へ。」の天板。水色の面に白い楕円と淡い点。数値や文は固定しない。
       vec2 uv=vec2((fract(U.x)-.5)*2.5,U.y);
       float d=length(uv);
       c=mix(vec3(.69,.965,.98),vec3(.37,.86,.93),smoothstep(.1,.98,d));
       c=mix(c,vec3(.93,.99,1.),.8*(1.-smoothstep(.40,.415,d)));
       c=mix(c,vec3(.52,.84,.9),.5*(1.-smoothstep(.006,.014,abs(d-.365))));
       for(int i=0;i<8;i++){
        float a=float(i)*.7854+.3;
        c=mix(c,vec3(.95,.96,.77),.72*(1.-smoothstep(.052,.066,length(uv-.71*vec2(sin(a),cos(a))))));
       }
       lightDir=.94;
     }else if(U.x< -11.){
       // 写真で見える円卓上の色点。演出の文字や参加者のスコアは固定しない。
       vec2 uv=vec2((fract(U.x)-.5)*2.5,U.y);
       float d=length(uv);
       // 薄紫の天板の中央に白い円と一重の輪、縁の内側を橙と水色の粒が巡る（エネ9・日記28・報道5）。
       c=mix(vec3(.66,.655,.925),vec3(.53,.57,.93),smoothstep(.3,1.,d));
       c=mix(c,vec3(.955,.97,1.),1.-smoothstep(.355,.40,d));
       c=mix(c,vec3(.70,.70,.86),.75*(1.-smoothstep(.006,.015,abs(d-.29))));
       for(int i=0;i<8;i++){
        float a=float(i)*.7854+time*.11;
        for(int k=0;k<2;k++){
         float l=length(uv-(.66+.13*float(k))*vec2(sin(a+.2*float(k)),cos(a+.2*float(k))));
         vec3 ink=(i-2*(i/2))==0?vec3(1.03,.62,.42):vec3(.47,.83,1.04);
         c=mix(c,ink,.8*(1.-smoothstep(.026,.045,l)));
        }
       }
       lightDir=.95;
     }else if(eExterior>.5&&U.x< -7.5){
       // 庇下の長方形の舗装。目地は距離に合わせて弱め、入口までの足元をつなぐ。
       vec2 tile=vec2((P.x-349.84)*4.3,(P.z+22.97)*8.6);
       tile.x+=.5*mod(floor(tile.y),2.);
       vec2 pen=abs(fract(tile)-.5);
       float fw=max(.001,min(.8,length(fwidth(P.xz))*5.));
       float edge=smoothstep(.48-fw*.45,.499,max(pen.x,pen.y))*(1.-smoothstep(.02,.3,fw));
       float speck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       float paver=fract(37.117*fract(dot(floor(tile),vec2(.11913,.2537))));
       float wall=1.-smoothstep(18.7,20.2,local.y);
       float canopy=smoothstep(349.25,350.24,P.x)*(1.-smoothstep(7.11,8.11,P.z))*smoothstep(-23.8,-22.38,P.z);
       float pillars=distance(P.xz,vec2(350.45,-14.));
       float foot=1.-smoothstep(.16,.51,min(pillars,length(vec2(P.x-350.26,(P.z+20.22)))));
       float shade=.98-.46*canopy-.17*wall-.13*foot;
       c=vec3(.571,.557,.532)*(.925+.09*speck+.059*paver-.18*edge);
       c=mix(c,c*vec3(.95,1.,1.12),canopy*.63);
       lightDir=mix(shade,.067+canopy*.379,max(after,night));
     }else if(eExterior>.5&&U.x>.236&&U.x<.4795&&U.y<.5613&&U.y>.2965&&P.y<2.8){
       float ink=smoothstep(.74,.88,c.r);
       float substrate=smoothstep(.545,.634,c.r)*(1.-ink);
       // 磨いた金属の縦の返りと、下の卵形ほど強い芝の映り込み。
       float brushed=1.09+.13*cos(94.667*U.x+U.y*3.067-.767+eye.x*3.)+.07*cos(176.*U.x+eye.z*5.);
       c*=mix(mix(vec3(.93,1.,.73),vec3(1.),smoothstep(.1,1.35,P.y)),vec3(1.),max(substrate,ink));
       vec3 panel=mix(c*brushed,vec3(.718,.694,.647),substrate);
       c=mix(panel,vec3(.098,.112,.158)*substrate+c*(.024+1.87*ink),max(after,night));
       ${name==='前庭と芝生'?`// 標は屋外の板。リングや銀膜の影に入ると空の光だけになる。
       vec3 board=n*sign(dot(n,eye));
       lightDir=mix(mix(.6,.97,lightAt(P,board)),.9,max(after,night));`:'lightDir=.9;'}
     }else if(U.x< -5.5){
       // 浅い箱の内側だけがタマゴの光を反射する。
       vec2 uv=vec2(fract(U.x)-.5,U.y-.5);
       float halo=exp(-dot(uv,uv)*11.);
       c=c*(.024+.43*halo)+vec3(.009,.016,.028);
       lightDir=.98;
     }else if(U.x< -4.5||abs(U.x+4.)<.05){
       float core=pow(abs(dot(eye,n)),1.27)*(1.-.28*U.y);
       c=mix(c*.79,min(c*1.1+.44,vec3(1.76)),core)+.07*sheen;
       c+=.22*exp(-abs(U.y-.56)*14.)*c;
       lightDir=.99;
     }else if(U.x< -1.5){
       bool reflected=U.x< -3.;
       if(reflected&&(local.x> -7.96||local.x< -22.36||abs(local.y)>10.4||
          (local.x> -13.5&&local.x< -10.7&&local.y>3.5)||eye.y<=0.))discard;
       float y=U.y-7.,radius=col.x,theta=col.y;
       float lateral=abs(fract(U.x)-.5)*2.5;
       float led=abs(fract(6.84*y+col.z)-.5)*2.;
       float attenuation=max(.006,fwidth(y));
       float motion=time*.52;
       float ribbon=sin(radius*2.16+1.89*y+1.32*sin(theta*2.+motion*.56)-motion);
       float spiral=cos(theta*2.-1.2*y+.44*radius+motion*.68);
       float peak=smoothstep(.52,.99,ribbon)*(.43+.57*smoothstep(-.8,.52,spiral));
       float spot=smoothstep(.945,1.,sin(col.z*101.+floor(y*6.84+col.z)*37.+motion*3.));
       float gain=.065+.135*sat(spiral)+peak*1.27+spot*.72;
       vec3 icy=mix(vec3(.018,.34,.69),vec3(.18,.96,1.09),sat(spiral));
       vec3 tint=mix(icy,vec3(.93,1.04,1.22),sat(.27+.68*ribbon+.44*spot));
       float bulb=exp(-lateral*lateral*24.-led*led*12.);
       bulb=mix(bulb,exp(-lateral*lateral*21.)*.26,smoothstep(.023,.105,attenuation));
       float halo=exp(-lateral*lateral*4.-led*led*2.1);
       float wire=.095*exp(-lateral*lateral*58.);
       c=vec3(.005,.012,.022)+tint*gain*(wire+bulb*2.62+.54*halo);
       if(reflected)c=c*vec3(.32,.55,.67)*(.73+.27*cos(local.x*68.3+local.y*98.));
       lightDir=1.;
     }else if(max(max(c.r,c.g),c.b)>1.18){
       lightDir=.88+.2*abs(n.y);
     }else{
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       float zone=1.;
       if(eExterior>.5){
        // 待機列の屋根下。会期の写真（4e2896…）では、木毛板の天井と白い梁が床の照り返しで明るい。
        if(P.y>2.9&&n.y<-.5){
         vec2 v=P.xz*vec2(1.055,.527);
         float join=max(abs(fract(v.x)-.5),abs(fract(v.y)-.5));
         lightDir=(.78+.13*grain)*(1.-.17*smoothstep(.484,.498,join));
         c*=mix(vec3(1.),vec3(1.,.95,.81),.44*max(after,night));
        }
        float floorShadow=smoothstep(349.,353.,P.x)*(1.-smoothstep(7.5,8.3,P.z))*smoothstep(-22.,-9.,P.z)*(1.-smoothstep(361.,364.8,P.x));
        zone=1.27-.38*floorShadow+.11*n.y;
       }else if(P.y>=4.55&&P.y<8.12&&local.x> -7.92&&local.x< -.2&&abs(local.y)<5.16){
        // 前室。黒い天井と床に、折れ面の映像だけが返る。
        float glow=exp(-.42*max(0.,local.x+7.4));
        lightDir=.55+.36*lightDir;
        if(P.y<4.6)c+=vec3(.072,.078,.092)*glow*(.45+.55*pow(1.-abs(dot(n,eye)),2.));
        else c+=vec3(.052,.057,.068)*glow*smoothstep(8.1,5.1,P.y);
       }else if(P.y>=4.55&&local.x> -7.95&&local.y<15.){
        vec2 grid=mod(local+vec2(11.,10.)+1.35,2.7)-1.35;
        float pool=exp(-.75*dot(grid,grid));
        zone=.93+.136*pool+.053*cos(.44*local.x+.28*local.y);
        lightDir=.689+lightDir*.501;
        if(abs(n.y)>.94&&P.y<4.62){
         float seats=islandShade(local-vec2(12.3,-2.39),1.83);
         vec2 pool2=local-vec2(6.76,8.28),pool3=local-vec2(1.23,9.33);
         seats*=1.-.3*(1.-smoothstep(.5,1.5,length(pool2)))-.26*(1.-smoothstep(.4,1.15,length(pool3)));
         float plants=baseShade(local-vec2(8.42,.83),vec2(.54,.42))*baseShade(local-vec2(12.42,-8.17),vec2(.66));
         plants*=baseShade(local-vec2(8.85,3.12),vec2(.33))*baseShade(local-vec2(7.53,-6.45),vec2(.4,.55));
         vec2 bench=mat2(-.8173,-.5762,.5762,-.8173)*(local-vec2(13.72,5.48));
         zone*=seats*plants*baseShade(bench,vec2(1.95,.3))*baseShade(local-vec2(13.24,1.2),vec2(.9,1.1));
         vec2 floorGrid=abs(fract(local/.928)-.5);
         zone*=1.-.061*smoothstep(.493,.5,max(floorGrid.x,floorGrid.y));
         c+=vec3(.128,.119,.106)*(.27+.73*pool)*pow(abs(dot(n,eye)),.38);
        }else{
         zone*=.73+.27*smoothstep(4.57,5.12,P.y);
         if(P.y>8.64&&n.y<-.52)zone=1.12+.089*pool;
        }
       }else if(P.y<4.55&&local.x<4.85&&local.y>4.6&&local.y<17.9){
        vec2 grid=mod(local+vec2(11.,10.)+.9,1.8)-.9;
        float spot=exp(-1.56*dot(grid,grid));
        zone=.949+.212*spot;
        lightDir=.706+.42*lightDir;
        if(P.y<.17){
         zone*=.72+.28*smoothstep(.69,1.16,length(local-vec2(-.15,10.28)));
         if(local.x<-.1)zone*=1.-.35*smoothstep(14.05,14.62,local.y+.1585*max(0.,-5.88-local.x));
         zone*=baseShade(local-vec2(-3.75,11.2),vec2(.55))*baseShade(local-vec2(-8.92,13.62),vec2(.4,1.03));
        }else zone*=.73+.27*smoothstep(.08,.46,P.y);
       }else if(P.y<4.55&&local.x>3.6&&local.y<16.){
        zone=.91+.17*cos(3.7*local.y);
        float d=abs(local.x-6.64);
        if(P.y<.14&&d<1.13&&local.y>5.3&&local.y<11.2){
         float f=.64+.36*cos(local.y*11.17);
         c+=mix(vec3(.044,.15,.19),vec3(.196,.072,.12),f)*smoothstep(.13,1.1,d);
        }
        c+=vec3(.009,.025,.046)*(.5+.5*cos((local.y-5.58)*3.415));
       }
       else if(P.y<4.55&&local.x< -3.3&&local.y<4.6){
        zone=1.06+.24*exp(-abs(local.x+4.1));
        lightDir=.557+.64*lightDir;
       }else if(P.y>=4.55&&local.x< -7.95&&local.y<13.){
        vec2 d=local+vec2(15.34,0.);
        float falloff=1.-smoothstep(2.6,8.,length(d*vec2(1.,.78)));
        c+=vec3(.011,.054,.096)*falloff*(.28+.35*max(n.y,0.));
        if(P.y>4.571&&P.y<4.577&&n.y>.95){
         float ripple=.57+.32*cos(length(d)*1.88-time*.57)+.11*cos(37.*d.y);
         c+=vec3(.01,.087,.144)*falloff*ripple;
        }
       }
       c*=zone*(.975+.05*grain);
       lightDir+=sheen*.24;
       if(exterior>.5){
        float under=smoothstep(-24.,-20.,P.z)*(1.-smoothstep(7.72,9.1,P.z))*smoothstep(349.,350.6,P.x);
        lightDir*=mix(1.06+.32*sat(dot(n,sun)),.2+.56*under,max(after,night));
       }
     }
     gl_FragColor=vec4(haze(c*lightDir,P),1.);
    }`})
  if(name==='輝きエリア'){
   mat.transparent=true;mat.blending=T.AdditiveBlending;mat.depthWrite=false;mat.forceSinglePass=true
  }
  const mesh=new T.Mesh(g,mat);mesh.name='E08 '+name;mesh.userData.group=46;attachDetail(parent,mesh)
  return mesh
 }
 return {face,floor,wall,box,tube,rod,orb,finish,place,get length(){return idx.length}}
}

function artwork(){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const a=inkPen(c.getContext('2d',{alpha:false}),letters),rect={}
 function tile(key,x,y,w,h,bg,draw){
  a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip()
  a.fillStyle=bg;a.fillRect(0,0,w,h)
  const text=(s,x,y,size,color='#36373d',weight=400)=>{
   a.font=weight+' '+size+'px "Hiragino Sans",sans-serif';a.fillStyle=color;a.fillText(s,x,y)
  }
  draw(text,w,h);a.restore()
  rect[key]=[(x+1)/2048,1-(y+h-1)/2048,(x+w-1)/2048,1-(y+1)/2048]
 }
 tile('技術',0,0,1024,512,'#f5f4f0',(text,w,h)=>{
  const parts=[[0,0,338,184,'宇宙太陽光発電'],[0,184,338,173,'ペロブスカイト','太陽電池'],[0,357,338,155,'マイクロ水力発電'],[338,0,330,350,'風力発電'],[338,350,330,162,'マグマ発電']]
  for(const [x,y,w,h,title,s] of parts){
   a.strokeStyle='#939595';a.lineWidth=1;a.strokeRect(x,y,w,h)
   text(title,x+14,y+46,22,'#313235',700);if(s)text(s,x+14,y+76,23)
   if(title==='宇宙太陽光発電')text('太陽のエネルギーを直接キャッチだ！',x+14,y+19,10)
   if(title==='風力発電')text('陸で、海で、回せ！回せ！',x+14,y+19,10)
   if(title==='ペロブスカイト')text('日本発！ 印刷できる太陽電池！',x+14,y+19,10)
   if(title==='マイクロ水力発電')text('小さな流れが発電所に!?',x+14,y+19,10)
   for(let j=0;j<7;j++)for(let k=0;k<37;k++){
    a.fillStyle='#787878';a.fillRect(x+13+4*k,y+(s?90:62)+j*7,k%5===0?1:3,2.7)
   }
   a.save();a.translate(x+w-83,y+h*.56)
   if(title==='風力発電'){
    a.fillStyle='#b6cbd8';a.fillRect(-68,85,129,66)
    a.fillStyle='#e2a246';a.fillRect(-43,105,84,9)
    for(let j=-1;j<2;j++)a.fillRect(j*39-4,81-11*j,10,28+11*j)
    a.strokeStyle='#666';a.lineWidth=4;a.beginPath();a.moveTo(0,-73);a.lineTo(0,103);a.stroke();a.translate(0,-73)
    for(let i=0;i<3;i++){a.rotate(2*pi/3);a.beginPath();a.ellipse(0,-42,6,42,.16,0,2*pi);a.stroke()}
   }else if(title==='マグマ発電'){
    for(let j=0;j<6;j++){
     a.fillStyle=['#5c5854','#8f8276','#d7431c'][j%3];a.beginPath();a.moveTo(0,-31);a.lineTo(-112+18*j,67);a.lineTo(72-12*j,67);a.fill()
    }
   }else if(title==='マイクロ水力発電'){
    a.transform(1,-.43,.47,.87,0,0)
    a.fillStyle='#aeb8b2';a.fillRect(-88,-37,120,12)
    a.fillStyle='#656c72';a.fillRect(-88,-25,120,3)
    for(const x of [-79,-22]){
     a.fillStyle='#a1a29c';a.fillRect(x,15,46,32)
     a.fillStyle='#dbdfe2';a.fillRect(x+5,19,36,20)
     a.fillStyle='#696f71';a.fillRect(x+23,15,3,17)
    }
   }else{
    if(title==='宇宙太陽光発電'){
     a.fillStyle='#a3c4d6';a.beginPath();a.arc(-66,-36,37,0,pi*2);a.fill()
     a.fillStyle='#efd653';a.beginPath();a.moveTo(-55,-31);a.lineTo(-24,22);a.lineTo(-12,-42);a.fill()
    }
    a.transform(.83,-.16,-.14,.84,0,0);a.fillStyle='#818b9e';a.fillRect(-50,-30,96,61)
    for(let i=0;i<7;i++)a.fillStyle='#cad5df',a.fillRect(-50+i*15,-30,1,60)
   }
   a.restore()
  }
  text('キミのタマゴを光らせていたのは、',688,45,17);text('エネルギーの可能性',688,73,22)
  a.beginPath();a.ellipse(844,204,155,95,0,0,2*pi);a.stroke()
  text('タマゴの',719,186,31,'#111',700);text('なかみを大公開！',719,225,29,'#111',700)
  text("Showing you what’s inside your Egg!",719,248,13)
  a.beginPath();a.moveTo(762,285);a.lineTo(795,389);a.lineTo(788,292);a.stroke()
  for(let i=0;i<6;i++)for(let j=0;j<36;j++){
   a.fillStyle='#858684';a.fillRect(827+j*4,313+i*7,2.7,2.3)
  }
  for(let k=0;k<2;k++){
   const x=766+k*138,y=427,g=a.createRadialGradient(x-19,y-28,3,x,y,74)
   g.addColorStop(0,'#eee');g.addColorStop(.51,'#a8aba9');g.addColorStop(1,'#54565a')
   a.fillStyle=g;a.beginPath();a.ellipse(x,y,k?23:52,k?68:52,k?.12:.9,0,pi*2);a.fill()
   for(const t of [-1,1]){
    a.fillStyle='#888980';a.beginPath();a.ellipse(x+t*(k?29:54),y+4,13,6,t*.4,0,pi*2);a.fill()
    a.fillStyle='#f0da50';a.beginPath();a.ellipse(957,398,22,8,-.15,0,pi*2);a.fill()
   }
  }
 })
 // 出口へ折れる角のソルガムと、最後の挨拶。読めた文だけを入れ、下のタマゴの列は輪郭で置く。
 tile('結び',1024,0,512,512,'#eff0ee',(text,w,h)=>{
  a.scale(.79,1)
  for(let k=0;k<5;k++){
   const x=66+13*(k-2),t=435-24*(k*2%5),s=k%2?1:-1
   a.strokeStyle='#58593c';a.lineWidth=3
   a.beginPath();a.moveTo(x,508);a.quadraticCurveTo(x+s*8,250,x+s*12,508-t);a.stroke()
   a.fillStyle='#938151';a.beginPath();a.ellipse(x+s*13,496-t,5,30,s*.2,0,pi*2);a.fill()
   for(let i=0;i<9;i++){
    const px=x+s*(9-i*.8),py=150+38*i,d=i%2?1:-1
    a.fillStyle=i%2?'#484b32':'#686d47';a.beginPath();a.moveTo(px,py)
    a.quadraticCurveTo(px+d*26,py-84,px+d*42,py+4);a.quadraticCurveTo(px+d*30,py-48,px,py);a.fill()
   }
  }
  text('さあ、可能性たちと、未来へ。',214,150,23,'#8b8f92',400)
  text('ご来館ありがとうございました。',318,204,10,'#8b8f92');text('わたしたちは、電気事業連合会です。',318,220,10,'#8b8f92')
  /* 読めない行。文字に見せかけないため描かない（未確認） */
  a.strokeStyle='#a9adaf';a.lineWidth=1.6
  for(const [x,r] of [[236,7],[262,10],[288,8],[318,12],[352,17],[388,11],[424,21],[474,14],[522,30],[584,24]]){
   const g=a.createRadialGradient(x-r*.4,440-r*.5,1,x,440,r*1.3);g.addColorStop(0,'#f4f4f2');g.addColorStop(1,'#c3c6c6')
   a.fillStyle=g;a.beginPath();a.ellipse(x,446-r*.86,r*1.12,r*.86,r%3*.3-.2,0,2*pi);a.fill();a.stroke()
  }
 })
 tile('街',0,512,768,384,'#8088c4',(text,w)=>{
  a.scale(1,1.23);const h=313,sky=a.createLinearGradient(0,0,0,220)
  sky.addColorStop(0,'#6a72b4');sky.addColorStop(1,'#b4bdec');a.fillStyle=sky;a.fillRect(0,0,w,h)
  for(let j=0;j<16;j++){a.fillStyle=j%2?'#5d649e':'#666eab';a.beginPath();a.arc(52*j,2+(j*37)%9,24+j%4*5,0,2*pi);a.fill()}
  for(let row=0;row<2;row++)for(let j=0;j<20;j++){
   const x=j*39+row*17-10,near=Math.min(1,Math.abs(x+18-384)/330),y=70+(j*67+row*41)%64*(row?.6:1)+(1-near)*62+row*30
   if(Math.abs(x+18-384)<62)continue
   a.fillStyle=row?['#dfe4f8','#c4cdef','#d3d9f4'][j%3]:['#a9b2de','#b7bfe6','#9fa9d8'][j%3];a.fillRect(x,y,35,206-y)
   for(let r=0;r*12<190-y;r++)for(let k=0;k<4;k++){
    a.fillStyle=(r*5+k*3+j*7)%5<2?'#ffdca6':row?'#9da8d8':'#8791c6';a.fillRect(x+4+k*7.6,y+6+r*12,4.6,7)
   }
  }
  a.fillStyle='#e9ecfa';a.beginPath();a.moveTo(0,206);a.lineTo(w,206);a.lineTo(w,h);a.lineTo(0,h);a.fill()
  for(const [x,y,r] of [[40,214,20],[74,218,15],[262,208,13],[506,208,13],[694,218,16],[730,214,21]]){
   a.fillStyle='#8a93c4';a.beginPath();a.arc(x,y-r*.7,r,0,2*pi);a.fill();a.fillRect(x-2,y,4,r*.8)
  }
  for(let r=0;r<5;r++)for(let k=0;k<6;k++){
   const y=214+r*17+r*r*2,s=1+r*.42
   a.fillStyle=(r*3+k*5)%7<2?'#d99a6b':'#8d8fb5';a.beginPath();a.ellipse(384+(k-2.5)*44*s,y,12*s,3.6*s,0,0,2*pi);a.fill()
  }
  const egg=t=>[384+(43+4*Math.sin(t))*Math.cos(t),140+58*Math.sin(t)]
  a.beginPath();for(let i=0;i<=40;i++)a.lineTo(...egg(i*pi/20));a.fillStyle='#34345a';a.fill()
  a.strokeStyle='#f07d52';a.lineWidth=2.6;a.stroke()
  for(const line of [[[351,108],[371,98],[398,103],[414,120]],[[371,98],[378,82]],[[398,103],[404,90]],[[351,108],[354,136],[377,148],[402,140],[414,120]],[[354,136],[343,150]],[[377,148],[374,176],[395,188],[417,170],[402,140]],[[374,176],[352,182]],[[417,170],[428,156]]]){
   a.beginPath();line.forEach(([x,y])=>a.lineTo(x,y));a.stroke()
  }
 })
 tile('返却',768,512,512,384,'#fff',(text,w,h)=>{
  const grd=a.createLinearGradient(0,0,344,458)
  for(const [k,b] of [[0,'#c0f2ef'],[.4,'#d4b2e5'],[.83,'#ffe0aa'],[1,'#aee3bb']])grd.addColorStop(k,b)
  a.fillStyle=grd;a.fillRect(0,0,w,h)
  for(let j=0;j<2;j++){
   const x=j*256
   const g=a.createRadialGradient(x+120,53,3,x+135,70,43);g.addColorStop(0,'white');g.addColorStop(1,'#575e70')
   a.fillStyle=g;a.beginPath();a.ellipse(x+128,60,31,39,.1,0,pi*2);a.fill()
   text('「可能性」をさがし続ける',x+34,133,16);text('キミこそ',x+94,158,16)
   text('「可能性のタマゴ」',x+35,230,20);text('だから！',x+99,259,15)
  }
  for(let i=0;i<24;i++){
   const y=303+i*39%58
   a.fillStyle='#fff';a.fillRect(i*22,y,20,89)
   for(let j=0;j<8;j++)for(let k=0;k<3;k++){a.fillStyle='#c6cbce';a.fillRect(i*22+4+k*5,y+5+9*j,2.25,4)}
  }
 })
 tile('くじ',1280,512,256,384,'#f3f1ec',text=>{
  text('可能性のタマゴくじ賞品',11,33,18,'#303030',700)
  text('Egg of Possibility Lottery prize',12,52,9)
  text('¥1,000',188,59,13)
  a.strokeStyle='#43413e';a.beginPath();a.arc(211,52,27,0,pi*2);a.stroke()
  ;['クッションブランケット','アクリルLEDライト','丸形マグカップ','','エコバッグ'].forEach((s,j)=>{
   const y=113+57*j
   a.fillStyle=['#e2c167','#cacaca','#e69198','#85b6d3','#c7c1ac'][j];a.beginPath();a.ellipse(29,y,13,17,0,0,pi*2);a.fill()
   text(s,52,y+3,11)
   a.fillStyle='#d0cac0';a.fillRect(180,y-19,59,42)
   a.fillStyle='#848589';a.beginPath();a.ellipse(209,y+1,13,15,.34,0,pi*2);a.fill()
   a.fillStyle='#aea9a1';a.fillRect(12,y-27,226,1)
  })
 })
 // 縦書き。長音は縦に寝かせ、句読点と小さい仮名は升の右上へ寄せる。英字は時計回りに倒して上から読む。
 const column=(s,x,y,size,step=size*1.04,color='#111',weight=300)=>Array.from(s).forEach((l,i)=>{
  a.save();a.translate(x,y+step*i+size*.5)
  a.font=weight+' '+size+'px "Hiragino Sans",sans-serif';a.fillStyle=color
  if(l==='ー')a.rotate(pi/2)
  const d='、。'.includes(l)?.6:'っゅ'.includes(l)?.08:0
  a.fillText(l,size*(d-.5),size*(.37-d));a.restore()
 })
 const down=(s,x,y,size,color='#111',weight=500)=>{
  a.save();a.translate(x,y);a.rotate(pi/2);a.font=weight+' '+size+'px "Hiragino Sans",sans-serif';a.fillStyle=color;a.fillText(s,0,0);a.restore()
 }
 // 糸に留めた題名。白地は配色側で抜く。
 tile('題太陽',1536,0,336,290,'#fff',()=>{
  column('ぎゅ',302,8,46,42);column('ぎゅ',222,14,66,60);column('っと',216,142,50,50)
  column('太陽',112,58,104,104)
  down('Like the Sun,',30,6,20);down('Squeeeeeeze! Power!',6,34,21)
 })
 tile('題水',1872,0,176,250,'#fff',()=>{
  column('水から、',132,6,56,57);column('水へ。',68,74,56,57);down('From H₂O to H₂O',10,30,17)
 })
 tile('題先',1536,290,190,290,'#fff',()=>{
  column('エネルギーの',150,6,42,43);column('飛ぶ先は',86,44,58,60);down('Soaring Energy',12,14,19)
 })
 tile('題ドタ',1726,290,190,330,'#fff',()=>{
  column('みんなで',148,6,60,64);column('ドタ',98,48,54,54);column('バタ！',74,150,54,54);down('Time to Cause a Commotion!',10,40,18)
 })
 tile('題届け',1916,290,132,330,'#fff',()=>{
  column('届け！',84,6,92,106,'#111',400);down('Lift off!',8,86,28,'#111',600)
 })
 tile('題月',1536,580,180,300,'#fff',()=>{
  column('月と海の',132,6,54,56);column('ものがたり',72,54,46,47);down('A Tale of the Moon and Sea',8,8,18)
 })
 tile('題濃',1716,620,110,300,'#fff',()=>{column('コンクリート',78,8,38,38);column('蓄電',32,190,38,39)})
 tile('題土',1826,620,44,300,'#fff',()=>column('土の中のひみつ',22,6,38,41))
 tile('題痺',1870,620,46,230,'#fff',()=>column('シビれます',23,6,40,43))
 tile('題着',1916,620,60,250,'#fff',()=>column('届いた！',30,6,54,58))
 tile('題田',1976,620,44,330,'#fff',()=>column('田んぼに育つのは？',22,4,34,35.5))
 tile('題植',984,1284,48,200,'#fff',()=>{column('植物に学ぼう',31,4,26,32);down('Let’s Learn from Plants',4,10,11)})
 tile('番号',1536,960,512,64,'#54565b',text=>{
  for(let k=0;k<8;k++){
   a.strokeStyle='#eceae4';a.lineWidth=5;a.beginPath();a.arc(32+64*k,32,28,0,2*pi);a.stroke()
   text(String(k+1),24+64*k,42,27,'#eceae4',500)
  }
 })
 tile('昇降',1536,1024,360,70,'#7d8a9b',text=>{
  text('可能性のエレベーター',68,31,22,'#fff',500);text('Elevator of Possibilities',112,50,11,'#fff',500)
 })
 tile('のれん',1896,1024,120,70,'#1a1c4c',text=>text('Udon Noodles',13,60,15,'#e9e8f1',300))
 // 月と海の待機画面。空・雲・波の色分けと、表示板の文だけ。残り時間は固定しない。
 tile('月海',1536,1094,512,270,'#5b55c9',(text,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#5048bd');sky.addColorStop(1,'#7d78e2')
  a.fillStyle=sky;a.fillRect(0,0,w,h)
  for(let j=0;j<26;j++){a.fillStyle='#d9d6ff';a.fillRect((j*149)%w,(j*61)%150,2,2)}
  const swell=(y,rise,color,edge)=>{
   a.fillStyle=color;a.strokeStyle=edge;a.lineWidth=2;a.beginPath();a.moveTo(-4,h+4)
   for(let x=-4;x<=w+4;x+=8)a.lineTo(x,y+rise*Math.cos((x-w/2)/w*2*pi)+5*Math.sin(x*.037+y))
   a.lineTo(w+4,h+4);a.fill();a.stroke()
  }
  a.strokeStyle='#8fb4f6';a.lineWidth=2
  for(const [x,y,r] of [[34,196,46],[466,206,52],[418,214,34]]){a.fillStyle='#7ba5ee';a.beginPath();a.arc(x,y,r,0,2*pi);a.fill();a.stroke()}
  for(const [x,y] of [[384,54],[478,48],[482,84]]){
   a.fillStyle='#5a49dd';for(const [k,r] of [[-14,9],[0,14],[15,10]]){a.beginPath();a.arc(x+k,y-(k?0:5),r,0,2*pi);a.fill();a.stroke()}
  }
  swell(212,14,'#4a44c4','#93b7fa');swell(232,11,'#6f9cf0','#a6c6ff')
  a.fillStyle='#4b476d';a.fillRect(140,56,232,136)
  a.strokeStyle='#dcdaf0';a.lineWidth=2.5
  a.beginPath();a.ellipse(256,92,5,9,0,0,2*pi);a.stroke();a.strokeRect(246,107,20,8)
  text('まもなく始まります。',204,144,11,'#fff',500);text('青いエリアの中でお待ちください',174,160,11,'#fff',500)
  text('The experience will begin shortly.',188,174,7.5,'#fff')
  text('Please wait within the blue shapes on the floor.',164,184,7.5,'#fff')
 })
 tile('緑虫',1536,1364,200,172,'#3d4146',text=>{
  a.fillStyle='#dfe4e6';for(const [x,y] of [[24,14],[128,8],[176,150],[60,160]]){a.beginPath();a.arc(x,y,22,0,2*pi);a.fill()}
  a.fillStyle='#eef1f1';a.fillRect(70,46,108,52)
  text('ミドリムシ',86,70,15,'#2f3337',600);text('Euglena',110,81,7,'#2f3337')
  a.fillStyle='#8b9094';a.fillRect(84,87,80,2.4)
  a.fillStyle='#c5cacc';a.fillRect(46,118,114,3.2);a.fillRect(46,127,96,2)
 })
 // 波の絵の壁は図柄を写さず、離れて見た地の黄土と藍の量だけを置く。
 tile('波',1736,1364,312,92,'#e9dfc0',(text,w,h)=>{
  const g=a.createRadialGradient(150,20,4,150,30,150);g.addColorStop(0,'#fffdf0');g.addColorStop(1,'#dccb98')
  a.fillStyle=g;a.fillRect(0,0,w,h)
  for(let j=0;j<14;j++){
   const x=6+j*22,k=Math.abs(j-7)/7
   a.fillStyle=['#35539a','#7f97c0','#f0ecdd'][j%3];a.beginPath();a.ellipse(x,86-18*k,24,8+9*k,(j-7)*.05,0,2*pi);a.fill()
  }
 })
 tile('風',1736,1456,120,80,'#5fc3d6',()=>{
  a.fillStyle='#eef7f8';for(const [x,y,r] of [[92,64,8],[102,60,11],[111,66,7]]){a.beginPath();a.arc(x,y,r,0,2*pi);a.fill()}
  a.fillRect(38.5,38,3,42);a.translate(40,36)
  for(let k=0;k<3;k++){a.beginPath();a.ellipse(0,-15,2.4,16,.1,0,2*pi);a.fill();a.rotate(2*pi/3)}
 })
 tile('植物',1856,1456,110,80,'#8d9298',text=>{
  text('植物発電',10,19,11,'#23262a',700)
  a.fillStyle='#e6e8e8';a.fillRect(8,30,94,20)
  /* 読めない行。文字に見せかけないため描かない（未確認） */
 })
 // 「エネルギーの飛ぶ先は」の投影。白く縁取った島と、上に並ぶ五席分の得点枠。点数は固定しない。
 tile('先',0,900,480,280,'#6d6b9c',(text,w,h)=>{
  const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#77759f');g.addColorStop(1,'#5f5c9c')
  a.fillStyle=g;a.fillRect(0,0,w,h)
  a.beginPath()
  for(let i=0;i<=48;i++){
   const t=i*pi/24,r=1+.055*Math.sin(3*t+.7)+.04*Math.cos(5*t)
   a.lineTo(240+196*r*Math.cos(t),184+84*r*Math.sin(t))
  }
  a.fillStyle='#8583b0';a.fill();a.strokeStyle='#d6e0fb';a.lineWidth=5;a.stroke()
  a.fillStyle='#4f4d76';a.beginPath();a.ellipse(240,186,128,46,0,0,2*pi);a.fill()
  ;['#ef7bb0','#f0a63c','#eade4c','#a6dc4c','#6fd0ea'].forEach((color,k)=>{
   const x=36+84*k
   a.fillStyle='#504d74';a.beginPath();a.arc(x+10,30,11,pi/2,pi*1.5);a.arc(x+62,30,11,-pi/2,pi/2);a.fill()
   a.strokeStyle='#e9e8f4';a.lineWidth=1.6;a.stroke()
   a.fillStyle=color;a.beginPath();a.ellipse(x+13,30,5.5,7,0,0,2*pi);a.fill()
   a.beginPath();a.ellipse(70+86*k,164+34*((k*2)%3-1),9,11,0,0,2*pi);a.fill()
  })
 })
 const plate=(key,x,y,w,h,ground,metals,rim,ink)=>tile(key,x,y,w,h,ground,text=>{
  // 実写エネ16を板の正面へ起こした画像(400px/m)の座標。卵形は中心・半径・下ぶくれの度合い。
  a.scale(w*.4351/496,h*.6256/536);a.translate(-8,-16)
  const egg=(x,y,w,h,fat=.07)=>{
   const metal=a.createLinearGradient(x-w,y,x+w,y+h*.1)
   for(const [t,c] of [0,.27,.45,.61,1].map((q,i)=>[q,metals[i]]))metal.addColorStop(t,c)
   a.beginPath()
   for(let i=0;i<=48;i++){
    const q=i/24*pi,s=Math.sin(q);a.lineTo(x+w*Math.cos(q)*(1+fat*s),y+h*s)
   }
   a.fillStyle=metal;a.fill();a.strokeStyle=rim;a.lineWidth=2.6;a.stroke()
  }
  for(const e of [[928,405,52,35,.03],[704,262,32,40],[573,386,48,40],[745,555,52,50],[708,652,25,26],[312,568,51,47],[337,620,21,39],
   [803,185,69,81,.1],[835,322,102,71,.02],[825,474,82,82,.06],[881,593,68,72,.07],[826,722,38,29,.02],
   [628,291,87,73,.08],[628,434,98,70,.05],[639,573,93,75,.02],[645,710,75,67,.03],
   [416,260,78,86,.1],[432,378,79,62,.03],[415,492,99,76,.08],[423,616,75,74,.06],[438,752,114,73,.05],[495,818,32,29,.03]])egg(...e)
  for(const [s,x,y,size] of [['電',799,190,108],['力',806,326,104],['館',818,464,108],['可',618,306,104],['能',625,438,106],['性',629,578,106],['の',637,703,110],['タ',425,270,104],['マ',426,390,102],['ゴ',432,495,104],['た',430,616,104],['ち',432,748,108]])text(s,x-size/2,y+size*.36,size,ink,200)
 })
 plate('館名',484,900,496,536,'#b6b6b1',['#6f6356','#7b6e5f','#8a7e6d','#7d7061','#685c50'],'#c3beb4','#fff')
 // 返却棚の上の標、受け取り前の案内画面、入口の壁に光る館名。
 tile('返却標',988,1116,240,163,'#fff',text=>{
  a.strokeStyle='#111';a.lineWidth=4;a.lineCap='round'
  a.beginPath();a.ellipse(120,66,13,19,0,0,2*pi);a.stroke()
  a.beginPath();a.moveTo(98,34);a.quadraticCurveTo(108,22,121,25);a.quadraticCurveTo(132,28,143,24);a.stroke()
  a.beginPath();a.moveTo(103,41);a.quadraticCurveTo(116,34,131,38);a.stroke()
  text('可能性のタマゴ返却',44,113,17,'#111',600);text('Return your Egg of Possibilities',35,132,10.5,'#111',500)
 })
 tile('案内画面',1232,1116,200,112,'#eceded',text=>{
  const g=a.createRadialGradient(42,48,3,50,58,38);g.addColorStop(0,'#f6f7f6');g.addColorStop(1,'#a7abac')
  a.fillStyle='#e0c93a';a.beginPath();a.ellipse(50,88,28,6,0,0,2*pi);a.fill()
  a.fillStyle=g;a.beginPath();a.ellipse(50,60,22,28,0,0,2*pi);a.fill()
  text('可能性',108,52,18,'#55595c',500)
  a.fillStyle='#a5a9ab';for(const [x,y,w] of [[100,26,66],[104,64,58],[96,76,78],[100,84,70]])a.fillRect(x,y,w,3)
 })
 plate('館灯',128,1180,350,348,'#010102',['#c3c8c0','#7f857e','#5e645d','#7f857e','#c3c8c0'],'#f0f3ec','#f4f7f0')
 // 1階の解説壁。会期の写真で読めた題と見出しだけを文字にし、説明文は行の濃さで置く。図は形を単純にした。
 const body=(x,y,w,n,gap=6)=>{
  /* 読めない行。文字に見せかけないため描かない（未確認） */
 }
 const balloon=(x,y,w)=>{a.fillStyle='#ecdc4f';a.beginPath();a.ellipse(x,y,w,w*.42,-.12,0,2*pi);a.fill();a.fillStyle='#6b6430';for(const d of [-2,2])a.fillRect(x-w*.55,y+d,w*1.1,1.4)}
 const ball=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,2*pi);a.fill()}
 const cell=(text,x,y,w,h,lead,title,size=22,more)=>{
  a.strokeStyle='#a6a8a7';a.lineWidth=1;a.strokeRect(x,y,w,h)
  text(lead,x+12,y+24,10,'#313235',500);text(title,x+12,y+26+size,size,'#242629',700)
  if(more)text(more,x+12,y+28+size*2.05,size,'#242629',700)
 }
 tile('技術2',0,1536,1400,512,'#f4f4f1',text=>{
  cell(text,0,0,402,284,'お月さまが発電をお手伝い!?','潮流発電',30);text('Tidal Power Generation',12,76,11)
  a.fillStyle='#c9cfea';a.beginPath();a.ellipse(318,142,72,128,0,0,2*pi);a.fill();ball(318,48,19,'#ecd98a')
  a.fillStyle='#5b83c9';a.beginPath();a.ellipse(318,176,56,68,0,0,2*pi);a.fill();ball(318,176,42,'#eef2f6')
  a.strokeStyle='#8ba0c4';a.lineWidth=1.4;for(const [x,y,r] of [[302,164,15],[331,186,17],[318,204,9]]){a.beginPath();a.arc(x,y,r,0,2*pi);a.stroke()}
  a.fillStyle='#fff';a.beginPath();a.moveTo(318,76);a.lineTo(334,100);a.lineTo(302,100);a.fill();balloon(366,96,24);body(12,96,212,22)
  cell(text,0,284,402,228,'人類の知恵は、太陽をつくり出せるか!?','核融合',32);text('Nuclear Fusion',12,366,11);body(12,384,170,18)
  a.strokeStyle='#a9a99b';a.lineWidth=5;for(let k=0;k<12;k++){const t=k*pi/6+.12;a.beginPath();a.moveTo(296+16*Math.cos(t),392+16*Math.sin(t));a.lineTo(296+76*Math.cos(t),392+76*Math.sin(t));a.stroke();ball(296+76*Math.cos(t),392+76*Math.sin(t),6,'#c3c3b4')}
  ball(296,392,16,'#26334e');balloon(366,476,26)
  cell(text,402,0,262,284,'波の動きからエネルギーを取り出せ!','波力発電',28);text('Wave Power Generation',414,74,11)
  for(let k=0;k<4;k++){const x=446+66*(k%2),y=126+72*(k>>1);ball(x,y,25,'#d8e6d6');a.strokeStyle='#5d9a86';a.lineWidth=3;a.beginPath();for(let i=0;i<=12;i++)a.lineTo(x-20+i*3.3,y+6*Math.sin(i*1.1+k));a.stroke();ball(x+4,y-8,5,'#e29a4c')}
  a.fillStyle='#e8a24c';a.fillRect(566,146,38,30);body(566,92,84,7);balloon(620,214,22);body(566,240,84,5)
  cell(text,664,0,210,284,'つめた〜い海の底から水をくみ上げると…','海洋温度差',24,'発電');body(676,104,92,20)
  a.fillStyle='#a9c3e6';a.fillRect(780,92,82,178);a.fillStyle='#7d9fd4';a.fillRect(780,190,82,80);a.strokeStyle='#e0853f';a.lineWidth=5;a.beginPath();a.moveTo(796,258);a.lineTo(796,72);a.lineTo(838,72);a.lineTo(838,128);a.stroke()
  text('20-30℃',812,150,10,'#c8472e',700);text('5-9℃',818,250,10,'#28559e',700)
  cell(text,874,0,262,284,'','直流送電',28);body(886,92,104,12);a.strokeStyle='#e4b53d';a.lineWidth=3
  a.beginPath();a.moveTo(1010,120);a.lineTo(1118,120);a.stroke();a.strokeStyle='#6aa2cf';a.beginPath();for(let i=0;i<=24;i++)a.lineTo(1010+i*4.5,154+12*Math.sin(i*.8));a.stroke()
  a.fillStyle='#bcd0e8';a.fillRect(1006,194,116,76);a.strokeStyle='#7f8c99';a.lineWidth=2;for(const x of [1026,1064,1102]){a.beginPath();a.moveTo(x,250);a.lineTo(x,206);a.moveTo(x-10,214);a.lineTo(x+10,214);a.stroke()}body(886,186,104,13);balloon(974,176,20)
  cell(text,1136,0,264,284,'','無線給電',28);body(1148,84,116,28);a.fillStyle='#22252b';a.fillRect(1290,84,84,62);a.strokeStyle='#e4b53d';a.lineWidth=2.5;for(const r of [12,22,32]){a.beginPath();a.arc(1332,232,r,-2.4,-.7);a.stroke()}a.fillStyle='#9aa2a8';a.fillRect(1312,234,40,8);balloon(1356,184,20)
  cell(text,402,284,196,228,'魚の「ビリッ」でひらめいた!','シビレエイ',25);text('Electric Ray',414,358,11)
  a.fillStyle='#9a4c22';a.beginPath();a.ellipse(486,416,46,38,-.5,0,2*pi);a.fill();a.beginPath();a.moveTo(456,438);a.quadraticCurveTo(440,470,424,476);a.quadraticCurveTo(446,464,470,448);a.fill();body(542,376,46,16);body(414,488,120,3);balloon(560,356,20)
  cell(text,598,284,262,228,'「熱」をあつめてはこぶ、縁の下の力持ち!','ヒートポンプ',25);text('Heat Pumps',610,358,11);body(610,374,112,20)
  a.strokeStyle='#dd6a4a';a.lineWidth=6;a.beginPath();a.moveTo(746,440);a.lineTo(746,384);a.lineTo(838,384);a.stroke();a.strokeStyle='#5b86c4';a.beginPath();a.moveTo(838,384);a.lineTo(838,470);a.lineTo(746,470);a.lineTo(746,440);a.stroke();a.fillStyle='#ecd38e';a.fillRect(770,404,46,42);balloon(812,350,22)
  cell(text,860,284,210,228,'「熱」をすてるなんて、もったいない!!','排熱利用',25);body(872,350,96,24)
  a.strokeStyle='#d8583a';a.lineWidth=3;for(let k=0;k<4;k++){a.beginPath();for(let i=0;i<=10;i++)a.lineTo(988+18*k+4*Math.sin(i),440-i*7);a.stroke()}a.fillStyle='#86ab6a';a.fillRect(978,452,80,22);balloon(1026,352,20)
  cell(text,1070,284,176,228,'','温度差発電',25);body(1082,344,86,26);a.fillStyle='#dfe3e6';a.fillRect(1184,350,46,60);a.strokeStyle='#7f8c99';a.strokeRect(1184,350,46,60);ball(1206,456,20,'#e2a04d');balloon(1204,430,18)
  cell(text,1246,284,154,110,'','透明太陽電池',20);body(1258,340,70,7);a.fillStyle='#cfe0e4';a.fillRect(1346,332,38,48)
  cell(text,1246,394,154,118,'','コンクリート',20,'電池');body(1258,468,70,6);a.fillStyle='#8b8a86';a.fillRect(1340,440,46,54)
 })
 tile('技術3',1400,1536,640,512,'#f4f4f1',text=>{
  a.scale(.765,1)
  cell(text,0,0,386,240,'エネルギー技術大集合でめざせ、ゼロ!','ZEB',36);text('Net Zero Energy Building',94,60,12);body(12,86,150,22)
  a.fillStyle='#cfd8dd';a.beginPath();a.moveTo(186,160);a.lineTo(238,136);a.lineTo(288,158);a.lineTo(236,186);a.fill();a.fillStyle='#e9e3d2';a.fillRect(196,164,82,42);a.strokeStyle='#7f8c99';a.lineWidth=1.4;for(let k=0;k<3;k++)a.strokeRect(196,164+14*k,82,14)
  a.strokeStyle='#e8c92f';a.lineWidth=11;a.beginPath();a.ellipse(344,172,17,27,0,0,2*pi);a.stroke();ball(306,166,5,'#e29a4c');ball(306,184,5,'#6fb2a4');balloon(338,100,26)
  cell(text,0,240,386,272,'ふんだり、まげたり、ゆらしたり','振動力発電',30);body(12,318,146,28)
  // 踏む人の図は人物を描かず、足跡と床の発電板だけにする。
  a.fillStyle='#d9c79c';a.fillRect(184,440,184,20);a.fillStyle='#a58b55';for(let k=0;k<5;k++)a.fillRect(190+36*k,460,28,7)
  a.fillStyle='#5d7f8f';for(let k=0;k<4;k++){a.beginPath();a.ellipse(206+44*k,424-12*(k%2),8,15,.2,0,2*pi);a.fill()}balloon(330,372,28)
  cell(text,386,0,450,150,'','人工光合成・CO₂資源化',27);body(398,64,206,13);cell(text,386,150,450,140,'','水素細菌',27);body(398,214,206,12)
  for(let k=0;k<14;k++)ball(652+(k*97)%160,34+(k*41)%98,6+k%4*2,['#84b7c0','#afb266','#ebc751','#838c94'][k%4])
  for(let k=0;k<11;k++){a.fillStyle=['#7fb0a0','#c4b34c','#93a4ae'][k%3];a.beginPath();a.ellipse(652+(k*101)%164,184+(k*37)%88,15,7,k*.7,0,2*pi);a.fill()}
  balloon(780,132,26);balloon(792,272,24)
  cell(text,386,290,198,222,'','音力発電',27);body(398,356,172,16);a.strokeStyle='#7a9fb8';a.lineWidth=3;for(const r of [10,20,30]){a.beginPath();a.arc(470,490,r,-2.5,-.6);a.stroke()}
  cell(text,584,290,252,222,'','ミドリムシ',27);body(596,356,220,11)
  for(let k=0;k<6;k++){a.fillStyle=k%2?'#7d9a3f':'#9cb35a';a.beginPath();a.ellipse(622+36*k,452+16*(k%2),19,8,.3-k*.2,0,2*pi);a.fill()}balloon(796,488,24)
 })
 tile('景色',988,900,544,215,'#8caccb',(text,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h)
  for(const [t,c] of [[0,'#415c8c'],[.55,'#abaac3'],[.78,'#e1c78d'],[1,'#3d3f45']])sky.addColorStop(t,c)
  a.fillStyle=sky;a.fillRect(0,0,w,h)
  a.fillStyle='#374657';a.fillRect(0,171,w,44)
  for(let k=0;k<6;k++)for(let j=0;j<13;j++){
   const x=72+31*j+(k%2)*15,y=182-27*k
   if(((x-252)/186)**2+((y-190)/148)**2>1)continue
   a.fillStyle=['#8d98ad','#a4aec2','#9aa3b9','#73839d'][(j*37+k*11)%4]
   a.beginPath();for(let i=0;i<6;i++)a.lineTo(x+18*Math.sin(pi*i/3),y+18*Math.cos(pi*i/3));a.fill()
  }
  a.fillStyle='#454e62';a.fillRect(295,153,202,31)
  for(let j=0;j<16;j++){a.fillStyle='#f6d9a4';a.fillRect(298+12*j,159,6,13)}
 })
 tile('球横',1064,1282,466,247,'#f6f6f6',(text,w,h)=>{
  for(let j=1;j<=12;j++){
   const x=(j*179)%(w-4),y=(j*89)%244,r=9+j*1.57
   const g=a.createRadialGradient(x-r*.42,y-r*.32,r*.1,x,y,r)
   g.addColorStop(0,'#e5e6ef');g.addColorStop(.42,['#b9a0ff','#ffce51','#71cac5','#70bdf9'][j%4]);g.addColorStop(1,['#45238d','#ef5a56','#4087a2','#3543a6'][j%4])
   a.fillStyle=g;a.beginPath();a.arc(x,y,r,0,2*pi);a.fill()
   a.fillStyle='#ffffff88'
   for(let k=0;k<24;k++){
    const l=.17*r*(k%5),t=k*2.39996
    a.beginPath();a.arc(x+l*Math.cos(t),y+l*Math.sin(t),r*.032,0,2*pi);a.fill()
   }
  }
 })
 tile('題流',0,1180,120,180,'#fff',()=>{
  column('流れを',92,6,42,43);column('発見！',50,42,42,43);down('Found the Flow!',12,12,16)
 })
 tile('表示',590,1439,155,93,'#1471c9',()=>{
  for(let j=0;j<24;j++){
   a.fillStyle='#deeffe';a.beginPath();a.arc(77+59*Math.sin(pi*j/12),46+33*Math.cos(pi*j/12),1.68,0,2*pi);a.fill()
  }
 })
 tile('記号',750,1439,227,93,'#9faaaa',()=>{
  for(let j=0;j<3;j++){
   a.fillStyle='#626467';a.fillRect(11+j*76,62,53,2)
   a.strokeStyle='#4b5258';a.lineWidth=2.5
   a.strokeRect(16+j*76,34,41,24)
   a.beginPath();a.ellipse(36+j*76,28,8,14,.02,0,2*pi);a.stroke()
   a.fillRect(9+j*76,75,51,2)
  }
 })
 const map=new T.CanvasTexture(c);map.anisotropy=4
 return {map,rect}
}

// 2階の天井面。床の多角形を三角に割り、外周へ向けて下がる高さをその中で補間する。
const skyParts=T.ShapeUtils.triangulateShape(gallery.map(([x,z])=>new T.Vector2(x,z)),[])
function gallerySky(u,v){
 const h=x=>Math.min(8.88,7.46+Math.max(0,18.88-x)*.226)
 for(const [a,b,c] of skyParts){
  const [x,z]=gallery[a],[i,j]=gallery[b],[k,l]=gallery[c],d=(i-x)*(l-z)-(j-z)*(k-x)
  const t=((u-x)*(l-z)-(v-z)*(k-x))/d,f=((i-x)*(v-z)-(j-z)*(u-x))/d
  if(t<0||f<0||t+f>1)continue
  return (1-t-f)*h(x)+t*h(i)+f*h(k)
 }
 return 8.88
}
// 可能性エリアの仕切り。白い展示室側と、映像壁のある黒い前室側で面を分ける。
function partitions(b){
 const {wall,face,floor,box}=b,pale=[.77,.795,.794],top=H+3.55
 for(const s of [-1,1]){
  // 戸口は壁の舞台寄り。開いた扉の向きは写っていないので、扉は描かない。
  for(const [a,c,low] of [[-7.94,DOOR,H],[DOOR,STAGE,H+2.58]]){
   const o=s*(FOYER+.045),i=s*(FOYER-.045),y=u=>gallerySky(Math.max(-7.9,u),o)-.004
   face(pale,[[a,low,o],[c,low,o],[c,y(c),o],[a,y(a),o]]);wall(coal,[a,i],[c,i],low,top)
  }
  box(pale,DOOR+.03,H,FOYER*s,.07,2.6,.13);box(pale,DOOR+.88,H+2.56,FOYER*s,1.76,.05,.13)
  box(pale,STAGE,H,FOYER*s,.11,gallerySky(0,FOYER*s)-H-.01,.13)
 }
 // 前室の背は「みんなでドタバタ！」の映像壁の裏。
 wall(coal,[STAGE-.05,-FOYER],[STAGE-.05,FOYER],H,top)
 floor(coal,[[-7.94,-FOYER],[STAGE-.05,-FOYER],[STAGE-.05,FOYER],[-7.94,FOYER]],H+.004)
 floor([.012,.014,.02],[[-7.94,-FOYER],[STAGE-.05,-FOYER],[STAGE-.05,FOYER],[-7.94,FOYER]],top)
 // 上りの階段との境。踊り場の先は天井までの白い壁で、投影面の脇から階段を見せない（報道7・平面の太線）。
 face(pale,[[17.19,H,-1.72],[17.19,H,6.51],[17.19,gallerySky(17.22,6.3)-.004,6.51],[17.19,gallerySky(17.22,-1.7)-.004,-1.72]])
 box(pale,17.2,H,-1.72,.07,gallerySky(17.22,-1.7)-H-.01,.08)
 // 係員用の小室・階段・昇降路は壁で閉じる。
 for(const line of [
  [[-7.94,-8.5],[-3.6,-8.5]],[[-3.6,-FOYER],[-3.6,-8.5]],[[-3.6,-8.5],[-2.08,-10.6]],[[-2.08,-10.6],[-2.08,-13.03]],
  [[-7.94,7.62],[-5.66,7.62]],[[-5.66,7.62],[-5.66,FOYER]]
 ]){
  const [p,q]=line,y=(u,v)=>gallerySky(Math.max(-7.9,u),v)-.004
  face(pale,[[p[0],H,p[1]],[q[0],H,q[1]],[q[0],y(...q),q[1]],[p[0],y(...p),p[1]]])
 }
}
// 前室の折れ面の映像壁。白地に色の球が浮く一場面で止め、案内役の人物は描かない。
function foyer(b,r){
 const {wall,box}=b,[l,d,t,h]=r['球横']
 // 見る人は奥(-u)を向くので左が +v。左端から右端まで、通り口を挟む六枚に一続きの画面を割る。
 const chain=[...folds.slice().reverse(),...folds.map(([u,v])=>[u,-v])],at=i=>l+(t-l)*i/6
 for(let k=1,i=0;k<chain.length;k++){
  if(k===folds.length)continue
  const p=chain[k-1],q=chain[k]
  // 球が横へ伸びないよう、升の縦は画面の比に合わせて使う。
  wall([1.06,1.08,1.12],p,q,H+.16,H+3.3,[at(i),d,at(++i),d+(h-d)*.74])
  wall(coal,p,q,H+.02,H+.16);wall(coal,p,q,H+3.3,H+3.55)
 }
 for(const [u,v] of chain)box(steel,u,H+.16,v,.018,3.14,.018)
}

function envelope(b,r){
 const {floor,wall,box,tube,rod,face}=b
 partitions(b);foyer(b,r)
 const roomCeil=[4.18,4.18,8.88,12.65]
 rooms.forEach((poly,i)=>{
  const y=i<2?F:H,h=roomCeil[i],c=[dark,[.62,.629,.621],[.77,.795,.794],[.011,.014,.026]][i]
  const fp=[coal,[.536,.52,.494],[.478,.478,.456],[.009,.017,.032]][i]
  if(i===3){
   // 降り口は開け、階段の両側と上下の踊り場だけを床にする。
   for(const outline of [
    [poly[0],poly[1],poly[2],poly[3],[-10.87,3.65],[-13.33,3.65],[-13.33,11.55],...poly.slice(6)],
    [[-13.33,11.55],[-10.87,11.55],[-10.87,12.76],[-13.33,12.76]]
   ])floor(fp,outline,y)
  }else floor(fp,poly,y)
  const cap=([x,z])=>{
   if(i===3)return Math.min(h,8.87+.026*(13-Math.abs(z)))
   if(i===2)return Math.min(h,7.46+Math.max(0,18.88-x)*.226)
   return z>16.75?2.98:h
  }
  if(i===3){
   for(let j=0;j<poly.length;j++){
    const a=poly[j],q=poly[(j+1)%poly.length]
    face(c,[[-14.16,h+.47,0],[a[0],cap(a),a[1]],[q[0],cap(q),q[1]]])
   }
  }else{
   for(const tri of T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]))
    face(i===1?white:c,tri.map(k=>[poly[k][0],cap(poly[k]),poly[k][1]]))
  }
  poly.forEach((p,j)=>{
   const q=poly[(j+1)%poly.length]
   const panel=(c,bottom)=>face(c,[[p[0],bottom,p[1]],[q[0],bottom,q[1]],[q[0],cap(q),q[1]],[p[0],cap(p),p[1]]])
   if(portals[i].includes(j)){
    if(j===10&&i===2||j===0&&i===3)panel(dark,y+3.51)
    else if(i<2)panel(c,y+2.75)
    return
   }

   if(i===2&&j===1)return
   const color=i===1&&Math.max(p[1],q[1])<=5.1?dark:c
   panel(color,y)
   rod(mul(color,.71),[p[0],y+.04,p[1]],[q[0],y+.04,q[1]],.043,.043,4)
  })
 })
 // 輝きエリアの床際。低い二段の帯と角穴。入口正面に別の壁を設けない。
 for(let i=6;i<13;i++){
  const [x,z]=luminous[i],[u,v]=luminous[i+1],d=Math.hypot(x-u,z-v)
  const p=(f,m)=>[x+(u-x)*f-(v-z)*m/d,z+(v-z)*f+(u-x)*m/d]
  for(const h of [.035,.661]){
   wall([.029,.076,.114],p(.001,.016),p(.999,.016),H+h,H+h+.601)
   for(let k=.5;k<d-.2;k+=1.27)wall(coal,p((k-.151)/d,.022),p((k+.151)/d,.022),H+h+.175,H+h+.404)
  }
 }
 // 等ピッチの踏面と両袖。目線の上下動を抑えるため移動面だけを勾配にする。
 for(const [a,z,lo,hi] of [rise,down]){
  const up=a>0,n=up?23:27,w=z-a,d=(hi-lo)/n,h=(H-F)/n
  for(let i=0;i<n;i++){
   const y=F+h*(i+1),v=up?hi-d*(i+.5):lo+d*(i+.5)
   box(up?steel:[.196,.192,.18],(a+z)/2,y-h-.01,v,w,h+.01,d)
   box(up?[.71,.53,.059]:silver,(a+z)/2,y+.002,v+(up?1:-1)*(d*.5-.022),w,.009,.037)
   if(up)for(let j=1;j<14;j++)box(dark,a+w*j/14,y+.003,v,.019,.008,d-.05)
  }
  const bottom=up?hi:lo,top=up?lo:hi
  for(const u of [a,z]){
   face(up?[.052,.075,.102]:steel,[[u,F-.07,bottom],[u,H-.07,top],[u,H+.89,top],[u,F+.89,bottom]])
   for(const s of [.075,.93])rod(s>.7?dark:silver,[u,F+s,bottom],[u,H+s,top],.052)
   for(let j=0;j<=6;j++)rod(silver,[u,F+(H-F)*j/6,bottom+(top-bottom)*j/6],[u,F+(H-F)*j/6+.95,bottom+(top-bottom)*j/6],.028)
   const ux=u+(u===a?.024:-.024)
   rod(up?[.449,.483,.49]:[.185,.237,.32],[ux,F+.155,bottom],[ux,H+.155,top],.019,.019,6)
   rod([.324,.347,.341],[ux,F+.86,bottom],[ux,H+.86,top],.024,.024,6)
   if(!up||u>18)wall(dark,[u,lo],[u,hi],F-.01,H+.04)
   if(!up){
    rod(steel,[u,H+.94,lo],[u,H+.94,hi],.047)
    for(let j=0;j<=14;j++)tube(steel,u,H,lo+j*(hi-lo)/14,.021,.94,.021,5)
   }
  }
  if(!up){
   rod(steel,[a,H+.94,lo],[z,H+.94,lo],.047)
   for(let j=0;j<=7;j++)tube(steel,a+j*w/7,H,lo,.025,.94)
   wall(dark,[a,hi],[z,hi],F,H)
  }else{
   wall(dark,[a,lo],[z,lo],F,H-.04)
   wall(dark,[a,lo],[a,hi],F,H+.94)
   rod(silver,[a,H+.98,lo],[a,H+.98,hi],.043)
  }
 }
 // 立ち上がり天井、2階西側開口、引戸を引き込んだ状態の映像壁。
 for(const i of [-1,1]){
  box([.53,.58,.625],-7.852,H,4.01*i,.126,3.5,4.38)
  box(steel,-7.79,H,1.82*i,.04,3.5,.048)
 }
 box(dark,-7.88,H+3.5,0,.19,.84,12.2)
 // 壁際の天井は外周へ向かって低くなる。
 for(const [x,z] of [[.62,6.1],[9.51,1.91],[.9,-6.1],[7.9,-4.6]]){
  const y=gallerySky(x,z)
  box(steel,x,y-.032,z,.241,.04,1.66)
  for(let j=0;j<6;j++)box(silver,x-.104+.041*j,y-.041,z,.009,.014,1.66)
 }
 // 低い位置の壁表示・誘導の光、白い展示室の天井スポット。
 for(const [poly,height,step] of [[gallery,8.88,2.7],[returning,4.18,1.8]]){
  for(let u=-11;u<=16;u+=step)for(let v=-10;v<15;v+=step){
   if(!inRoom(u,v,poly)||poly===gallery&&u>14.8||poly===gallery&&u<0&&Math.abs(v)<FOYER||poly===returning&&(v<5||v>12))continue
   const y=poly===gallery?gallerySky(u,v):height
   tube(steel,u,y-.043,v,.072,.041,.079,9)
   tube(lit,u,y-.048,v,.052,.012,.059,9)
   if((Math.round((u+11)/step)+2*Math.round((v+10)/step))%5===0){
    for(let i=0;i<5;i++)tube(i%2===0?white:steel,u+.31,y-.046-.007*i,v,.181-.032*i,.028,.181-.032*i,16)
   }
  }
 }
}

// 下の三分の一が白い受け皿、上が灯。両脇の紐を一点で吊る。
function lamp(b,c,u,y,v,s=1,hook){
 const {orb,rod}=b
 orb(c,u,y,v,.097*s,.138*s,10)
 const cup=mul([.62+.2*c[0],.6+.2*c[1],.6+.2*c[2]],hook?.92:.6)
 rod(mul(cup,.94),[u,y-.129*s,v],[u,y-.088*s,v],.063*s,.097*s,12)
 rod(cup,[u,y-.088*s,v],[u,y-.024*s,v],.097*s,.104*s,12)
 if(hook)for(const e of [-1,1]){
  const root=[u,y-.023,v+e*.096],mid=[u-.012,y+.147,v+e*.069],tip=[hook[0],hook[1],hook[2]+e*.014]
  rod(mul(c,.37),root,mid,.006,.005,4)
  rod(mul(c,.24),mid,tip,.005,.006,4)
 }
}
function introduction(b,r,stock){
 const {box,wall,rod,tube,face}=b
 for(const s of [-1,1]){
  const u=s<0?5.45:7.87
  for(let k=0;k<3;k++){
   const v=6.42+1.84*k
   box([.031,.035,.044],u,.09,v,.21,2.72,1.73)
   for(const h of [.407,2.256])box(coal,u-.2*s,h,v,.196,.051,1.55)
   box([.69,1.38,1.95],u-.13*s,.15,v-.84,.043,2.647,.031)
   // 棚板はなく、縦の仕切りで五列に分けた浅い箱の奥に鉤が並ぶ。箱の内側だけが灯の色に染まる。
   for(let j=0;j<=5;j++)box(coal,u-.182*s,.44,v+(j-2.5)*.283,.154,1.79,.014)
   for(const y of [.42,2.22])box(steel,u-.182*s,y,v,.16,.024,1.45)
   for(const e of [-1,1])box(steel,u-.182*s,.42,v+e*.719,.16,1.824,.012)
   for(let i=0;i<4;i++){
    const y=.62+i*.395
    for(let j=0;j<5;j++){
     const z=v+(j-2)*.283,a=u-.226*s,color=palette[(k*7+i*3+j+1)%5],back=u-.1075*s
     const p=y+.12,w=.14
     face(color,[[back,p-.194,z-w],[back,p-.194,z+w],[back,p+.2,z+w],[back,p+.2,z-w]],[[-6.945,0],[-6.055,0],[-6.055,1],[-6.945,1]])
     rod(steel,[back,y+.335,z],[a+.03*s,y+.342,z],.008,.008,6)
     const start=b.length
     lamp(b,color,a,y+.12,z,1,[a+.045*s,y+.342,z])
     stock.push({start,end:b.length,color})
    }
   }
  }
 }
 // 受け取りの手前の三画面。白地にタマゴと「可能性」の字（動画85秒）。
 for(const u of [5.34,8.25,11.17]){
  box(steel,u+.84,2,-1.49,1.61,.94,.1)
  wall([1.5,1.52,1.52],[u+.085,-1.43],[u+1.594,-1.43],2.048,2.894,r['案内画面'])
 }
 // 入口の折れた壁に光る館名（動画33秒）。
 wall([1.55,1.6,1.52],[3.90,13.045],[5.235,11.755],F+1.0,F+2.72,r['館灯'])
 // プレショー。上下二段の四面の箱が三本。白地に色の球の場面で止め、字幕は帯だけにする。
 // 平面の柱の印に合わせた位置。4本目は写真（科学5）に写るが、場所を確かめられず置いていない。
 for(const [n,[x,z,az]] of totems.entries()){
  tube(coal,x,.08,z,.21,4.06,.21,10)
  for(const [y,h,extra,m] of [[.46,1.12,0,.365],[1.66,1.12,.1,.375]]){
   const c=Math.cos(az+extra),s=Math.sin(az+extra),p=(i,k=m)=>{const [a,e]=[[-k,-k],[k,-k],[k,k],[-k,k]][i%4];return [x+a*c-e*s,z+a*s+e*c]}
   face(coal,[0,1,2,3].map(i=>{const q=p(i);return [q[0],y,q[1]]}));face(coal,[0,1,2,3].map(i=>{const q=p(i);return [q[0],y+h,q[1]]}))
   for(let i=0;i<4;i++){
    // 外から見て左端が先。i の辺は反時計回りなので逆に渡す。
    const a=p(i),e=p(i+1),f=t=>[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t],[l,d,t,g]=r['球横'],k=((i+n)%4)*.22
    wall(coal,a,e,y,y+h)
    const o=.004,nx=(e[1]-a[1])/(2*m)*o,nz=-(e[0]-a[0])/(2*m)*o,q=v=>[v[0]+nx,v[1]+nz]
    wall([1.24,1.26,1.28],q(f(.955)),q(f(.045)),y+.1,y+h-.035,[l+(t-l)*k,d,l+(t-l)*(k+.32),g])
    wall([.12,.125,.14],q(f(.955)),q(f(.045)),y+.045,y+.1)
   }
  }
 }
 // 部屋を囲む白い糸の幕。裾の黒い腰壁の上から天井際まで、藤色の光が壁沿いに溜まる（科学5・子連れ5）。
 for(const line of [[[8.17,5.53],[8.17,13.74],[12.03,12.82],[15.6,11.31],[18.35,8.96]],[[10.7,5.53],[8.17,5.53]]])for(let k=1;k<line.length;k++){
  const [a,c]=line[k-1],[e,g]=line[k],L=Math.hypot(e-a,g-c),n=Math.ceil(L/.058)
  for(let i=0;i<n;i++){
   const at=t=>[a+(e-a)*t,c+(g-c)*t],p=at(i/n),q=at((i+.62)/n),s=L*i/n,w=.42+.58*Math.pow(.5+.5*Math.cos(s*2.4+k),1.6)
   const col=[.36*w+.03,.3*w+.03,.5*w+.05]
   face(col,[[p[0],F+.36,p[1]],[q[0],F+.36,q[1]],[q[0],F+3.36,q[1]],[p[0],F+3.36,p[1]]])
  }
  wall(coal,line[k-1],line[k],F,F+.36);wall(coal,line[k-1],line[k],F+3.36,F+3.5)
 }
}

function plant(b,x,y,z,h,n,scale=1){
 const {face,rod,tube}=b
 if(y<H+1)tube([.094,.068,.034],x,y,z,.24*scale,.016,.259*scale)
 for(let i=0;i<n;i++){
  const az=i*2.39996,s=Math.sin(az),c=Math.cos(az)
  const reach=(.19+.36*(i%7)/6)*scale,peak=h*(.48+.55*(i%5)/4),f=i%2
  const p=j=>[x+s*reach*j*(.37+.55*j),y+peak*(1.58*j-.71*j*j-.24*j*j*j*f),z+c*reach*j*(.37+.55*j)]
  rod([.092,.183,.023],p(0),p(.44),.009,.006,4)
  let old
  for(let k=0;k<7;k++){
   const j=.26+.74*k/6,w=.062*scale*Math.sin(pi*k/6),m=p(j)
   const l=[m[0]-w*c,m[1]-.51*w,m[2]+w*s],r=[m[0]+w*c,m[1]-.67*w,m[2]-w*s]
   if(old){
    face([.076+.039*f,.241+.021*k,.024],[old[0],old[1],m,l])
    face([.021,.114+.014*k,.012],[old[1],old[2],r,m])
   }
   old=[l,m,r]
  }
 }
}
// 可能性エリア。名前と並びは来場時の写真で読めたものだけ。演出の数字・人物・図柄は固定しない。
function possibility(b,r){
 const {tube,box,wall,face,rod,orb,floor}=b
 const ink=[.19,.205,.225],beige=[.618,.592,.53],shell=[.8,.81,.8]
 const cut=q=>[q[0]+2,q[1],q[2]+2,q[3]]
 const at2=(p,q)=>f=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
 const foot=(f,s,d=.14)=>{const p=f.at(s,0,d);return [p[0],p[2]]}
 // 左 f0 から右 f1 へ沿わせた題名。off だけ見る側へ浮かす。
 const title=(at,f0,f1,y0,y1,rect,color=ink,off=.045,n=8)=>{
  const [l,d,t,h]=cut(rect),p=k=>{
   const f=f0+(f1-f0)*k/n,a=at(f-(f1-f0)*.01),c=at(f+(f1-f0)*.01),m=at(f),L=Math.hypot(c[0]-a[0],c[1]-a[1])
   return [m[0]-(c[1]-a[1])/L*off,m[1]+(c[0]-a[0])/L*off]
  }
  for(let k=0;k<n;k++)wall(color,p(k),p(k+1),H+y0,H+y1,[l+(t-l)*k/n,d,l+(t-l)*(k+1)/n,h])
 }
 // 斜めの壁に沿う箱と面。s0<s1、d0 が奥、d1 が手前。
 const slab=(c,f,s0,s1,y0,y1,d0,d1)=>{
  const p=(s,y,d)=>f.at(s,H+y,d)
  face(c,[p(s0,y0,d1),p(s1,y0,d1),p(s1,y1,d1),p(s0,y1,d1)]);face(c,[p(s1,y0,d0),p(s0,y0,d0),p(s0,y1,d0),p(s1,y1,d0)])
  face(c,[p(s0,y0,d0),p(s0,y0,d1),p(s0,y1,d1),p(s0,y1,d0)]);face(c,[p(s1,y0,d1),p(s1,y0,d0),p(s1,y1,d0),p(s1,y1,d1)])
  face(c,[p(s0,y1,d1),p(s1,y1,d1),p(s1,y1,d0),p(s0,y1,d0)])
 }
 const panel=(c,f,s0,s1,y0,y1,d,rect)=>{
  const p=f.at(s0,0,d),q=f.at(s1,0,d);wall(c,[p[0],p[2]],[q[0],q[2]],H+y0,H+y1,rect)
 }
 const disc=(c,u,y,v,rx,rz,n,uv)=>face(c,Array.from({length:n},(_,i)=>[u+rx*Math.sin(i*2*pi/n),y,v+rz*Math.cos(i*2*pi/n)]),uv&&Array.from({length:n},(_,i)=>uv(Math.sin(i*2*pi/n),Math.cos(i*2*pi/n))))
 const stool=(u,v)=>{
  tube(steel,u,H+.012,v,.196,.05,.196,14);tube([.338,.351,.346],u,H+.062,v,.215,.37,.215,14);tube([.56,.58,.575],u,H+.432,v,.219,.028,.214,14)
 }
 // タマゴを置く黄の輪。
 const cradle=(u,y,v,size=.12)=>{tube(gold,u,y,v,size,.009,size,18);tube([.83,.805,.62],u,y+.009,v,size*.52,.003,size*.52,14)}
 const projector=(u,v,drop=.42)=>{
  const y=gallerySky(u,v)
  tube(silver,u,y-drop,v,.022,drop,.022,6);box(shell,u,y-drop-.17,v,.44,.17,.34);tube(steel,u-.13,y-drop-.12,v-.176,.052,.004,.052,8)
  rod(coal,[u+.1,y-drop-.09,v-.17],[u+.1,y-drop-.09,v-.2],.055,.055,10)
 }

 // 床の色分け。灰の床に、展示の立ち位置だけ淡いベージュの島を敷く。
 const isle=(u,v,x,lo=-99,hi=99)=>face(beige,Array.from({length:40},(_,i)=>[u+x*Math.sin(i*pi/20),H+.007,Math.max(lo,Math.min(hi,v+x*Math.cos(i*pi/20)))]))
 isle(12.3,-2.6,2.75);isle(7.46,7.24,2.75);isle(1.1,10.5,3.1,-99,12.55)
 floor(beige,[[4.73,-6.02],[6.4,-5.35],[9.54,-4.75],[10.5,-4.95],[11.6,-5.6],[13.56,-5.96],[14.35,-6.7],[14.4,-8.28],[9.8,-10.52],[7.6,-11.17],[7.95,-9.4],[7.2,-7.6]],H+.006)
 floor(beige,[[11.9,.38],[11.28,1.95],[11.13,3.59],[11.37,5.08],[12.33,7.02],[13.55,8.45],[16.95,6.15],[16.95,2.5],[12.2,2.5],[12.2,.38]],H+.006)
 // 床の白い矢印。円卓の脇で −u,+v へ振れる。
 for(const [u,v,az] of [[10.62,-.72,-.82]]){
  const p=(x,z)=>[u+x*Math.cos(az)+z*Math.sin(az),H+.01,v-x*Math.sin(az)+z*Math.cos(az)]
  const arc=t=>[.2*Math.cos(t),.46*Math.sin(t)]
  for(let k=0;k<6;k++){
   const [x,z]=arc(-1.2+k*.33),[i,j]=arc(-1.2+(k+1)*.33)
   face([.87,.875,.86],[p(x,z),p(x+.045,z),p(i+.045,j),p(i,j)])
  }
  for(const s of [-1,1])face([.87,.875,.86],[p(.09,.41),p(.135,.41),p(.112+.15*s,.24),p(.067+.15*s,.24)])
 }

 // 吊り糸の幕。裾の切り上がりは veils、天井の細い受けから一本ずつ垂らす。
 for(const {at,low,length} of Object.values(veils)){
  const n=Math.ceil(length/.039),w=.021/length
  for(let i=0;i<n;i++){
   const f=i/n,p=at(f),q=at(f+w),y=H+low(f)+.02*Math.sin(27*i),top=gallerySky(...p)-.02
   face(mul([.811,.806,.785],.91+.09*Math.sin(i*41.67)),[[p[0],y,p[1]],[q[0],y,q[1]],[q[0],top,q[1]],[p[0],top,p[1]]])
  }
  for(let i=0,m=Math.ceil(length*2.6);i<m;i++){
   const p=at(i/m),q=at((i+1)/m),y=gallerySky(...p),z=gallerySky(...q)
   face(white,[[p[0],y-.075,p[1]],[q[0],z-.075,q[1]],[q[0],z,q[1]],[p[0],y,p[1]]])
  }
 }
 const turn=deg=>deg/360
 title(veils.sun.at,turn(-86),turn(-19),1.86,4.02,r['題太陽'])
 title(veils.water.at,turn(128),turn(172),2.06,4.08,r['題水'])
 title(veils.moon.at,.168,.252,1.72,3.86,r['題月'])
 {
  // 道のり沿いの題名は、実際の座標で左右端を探す。
  const near=(veil,u,v)=>{let best=[9,0];for(let i=0;i<=400;i++){const p=veil.at(i/400),d=Math.hypot(p[0]-u,p[1]-v);if(d<best[0])best=[d,i/400]}return best[1]}
  const e=near(veils.energy,11.07,3.59),s=near(veils.stomp,5.35,2.72)
  title(veils.energy.at,e-.62/veils.energy.length,e+.62/veils.energy.length,2.04,3.94,r['題先'])
  title(veils.stomp.at,s-.72/veils.stomp.length,s+.72/veils.stomp.length,1.62,4.02,r['題ドタ'])
 }

 // 「ぎゅっと太陽」の八席の円卓。丸椅子の灰と、薄紫の投影。
 {
  const [x,z]=sun
  tube(steel,x,H+.008,z,.86,.05,.86,32);tube(white,x,H+.058,z,.88,.612,.88,32)
  tube(white,x,H+.67,z,1.22,.05,1.25,40);tube([.79,.8,.93],x,H+.72,z,1.25,.022,1.25,40)
  const p=t=>[x+1.245*Math.sin(t),H+.745,z+1.245*Math.cos(t)],uv=t=>[-11.5+.4*Math.sin(t),Math.cos(t)]
  for(let k=0;k<40;k++){
   const a=k*pi/20,c=(k+1)*pi/20
   face(white,[[x,H+.745,z],p(a),p(c)],[[-11.5,0],uv(a),uv(c)])
  }
  for(let i=0;i<8;i++){
   const t=i*pi/4,s=Math.sin(t),c=Math.cos(t)
   stool(x+1.62*s,z+1.62*c);cradle(x+1.09*s,H+.747,z+1.09*c,.1)
  }
  projector(x-.35,z-.2,.5);projector(x+.4,z+.35,.5)
 }
 // 「水から、水へ。」は椅子のない楕円状の卓。水色の面に白い輪。
 {
  const [x,z]=water
  tube(steel,x,H+.008,z,.72,.03,.72,28);tube(white,x,H+.038,z,.74,.71,.76,28)
  tube([.93,.96,.955],x,H+.748,z,1.27,.045,1.3,40)
  const p=t=>[x+1.295*Math.sin(t),H+.797,z+1.295*Math.cos(t)],uv=t=>[-13.5+.4*Math.sin(t),Math.cos(t)]
  for(let k=0;k<40;k++){
   const a=k*pi/20,c=(k+1)*pi/20
   face(white,[[x,H+.797,z],p(a),p(c)],[[-13.5,0],uv(a),uv(c)])
  }
  projector(x+.2,z-.2,.5)
 }
 // 第3の幕の卓。中身と題名は写っていないので、平面の円と台だけ。
 tube(white,third[0],H+.008,third[1],.62,.74,.64,24);tube(white,third[0],H+.748,third[1],.93,.045,.95,32)

 // 「月と海のものがたり」。湾曲した投影面と、床の青い待機位置。
 {
  const run=[0];for(let i=1;i<tide.length;i++)run.push(run[i-1]+Math.hypot(tide[i][0]-tide[i-1][0],tide[i][1]-tide[i-1][1]))
  const [l,d,t,h]=r['月海'],L=run.at(-1)
  for(let i=1;i<tide.length;i++){
   const p=tide[i-1],q=tide[i]
   wall([1.1,1.1,1.2],p,q,H+.22,H+2.62,[l+(t-l)*run[i-1]/L,d,l+(t-l)*run[i]/L,h])
   for(const [y,z] of [[.0,.22],[2.62,2.86]])wall(shell,p,q,H+y,H+z)
   face(shell,[[p[0],H+2.86,p[1]],[q[0],H+2.86,q[1]],[q[0],H+2.86,q[1]-.12],[p[0],H+2.86,p[1]-.12]])
   wall(shell,[q[0],q[1]-.12],[p[0],p[1]-.12],H,H+2.86)
  }
  for(const e of [tide[0],tide.at(-1)])box(shell,e[0],H,e[1]-.06,.05,2.86,.14)
  const pond=(u,v,x,z,k)=>floor([.105,.2,.47],Array.from({length:28},(_,i)=>{
   const a=i*pi/14,g=1+.13*Math.sin(2*a+k)+.09*Math.cos(3*a-k)
   return [u+x*g*Math.sin(a),v+z*g*Math.cos(a)]
  }),H+.011)
  pond(3.35,-9.15,.78,.72,.4);pond(5.2,-8.75,1.22,.78,1.7)
  projector(4.5,-8.6,.45)
 }

 // 「みんなでドタバタ！」。壁いっぱいの投影、低い一段と、番号の丸が二列。
 {
  const s=STAGE+.03
  wall(shell,[s,FOYER],[s,-FOYER],H,H+4.2)
  wall([1.19,1.24,1.41],[s+.012,4.2],[s+.012,-4.2],H+.14,H+3.55,r['街'])
  for(const e of [-1,1])box(shell,1.36,H,e*4.65,3.05,Math.min(4.2,gallerySky(2.9,e*4.98)-H-.01),.68)
  box([.6,.598,.578],2.38,H+.004,0,5.08,.051,8.5)
  box([.86,.74,.1],4.93,H+.005,0,.03,.052,8.5);face([.86,.74,.1],[[4.84,H+.058,-4.25],[4.945,H+.058,-4.25],[4.945,H+.058,4.25],[4.84,H+.058,4.25]])
  const [l,d,t,h]=r['番号'],w=(t-l)/8
  for(const u of [3.07,4.25])for(let k=0;k<8;k++){
   // 数字は壁を向いて立つ人から読める向き。左(+v)から 1。
   disc(white,u,H+.06,(3.5-k)*.89,.31,.31,22,(x,z)=>[l+w*(k+.5-.468*z),(d+h)/2-(h-d)*.468*x])
  }
  projector(3.3,2.4);projector(3.3,0);projector(3.3,-2.4)
  // −v側の袖の外にある操作台。水色の画面と細い題字のうち、読めない題字は入れない。
  box(shell,1.42,H,-5.2,.74,1.02,.4);box(shell,1.42,H+1.02,-5.09,.74,.78,.17)
  wall([.44,1.06,1.24],[1.14,-5.182],[1.7,-5.182],H+1.14,H+1.62);cradle(1.42,H+1.02,-5.3,.09)
 }

 // 「エネルギーの飛ぶ先は」。斜めの投影面と、五席の片側だけの長い操作卓。
 {
  slab(shell,energy,-.06,4.84,0,3.16,-.06,.1)
  panel([1.16,1.16,1.24],energy,.02,4.75,.34,3.02,.112,r['先'])
  slab(white,energy,-.02,4.22,.66,.75,2.1,2.66);slab(white,energy,-.02,4.22,.38,.66,2.12,2.2)
  for(let k=0;k<=5;k++)slab(white,energy,-.02+.84*k,.02+.84*k,0,.66,2.12,2.6)
  for(let k=0;k<5;k++){
   const s=.42+.84*k,[u,,v]=energy.at(s,0,2.95);stool(u,v)
   const [x,,z]=energy.at(s-.14,0,2.42);cradle(x,H+.75,z,.11)
   const [i,,j]=energy.at(s+.2,0,2.4);tube(steel,i,H+.75,j,.034,.02,.034,10)
   rod(steel,[i,H+.77,j],[i,H+.85,j],.009,.009,5);orb([.05,.055,.065],i,H+.862,j,.018,.018,6)
  }
  tube(shell,12.9,H,7.47,.2,gallerySky(12.9,7.47)-H-.01,.2,20)
 }

 // 「可能性のエレベーター」。白い枠に青灰の箱、奥と右の発光板。
 {
  const u=12.3,cab=[.43,.505,.6]
  box(shell,u+.86,H,.33,1.72,2.56,.5);box(shell,u+.86,H,2.27,1.72,2.56,.3)
  box([.48,.53,.595],u+.13,H+2.14,1.35,.26,.4,1.54);wall([1.3,1.32,1.34],[u-.004,.585],[u-.004,2.115],H+2.19,H+2.49,r['昇降'])
  box(shell,u+.99,H+2.5,1.35,1.46,.06,1.54)
  wall(cab,[u+1.7,.585],[u+1.7,2.115],H,H+2.5);wall(cab,[u,.585],[u+1.7,.585],H,H+2.5);wall(cab,[u+1.7,2.115],[u,2.115],H,H+2.5)
  floor([.3,.355,.43],[[u,.585],[u+1.7,.585],[u+1.7,2.115],[u,2.115]],H+.008)
  floor([.6,.66,.73],[[u+.26,.585],[u+1.7,.585],[u+1.7,2.115],[u+.26,2.115]],H+2.44)
  // 発光板の淡い青緑は協会の会期写真（可能性2）。
  wall([1.24,1.46,1.5],[u+1.69,.66],[u+1.69,1.28],H+.6,H+1.96);wall([1.2,1.42,1.45],[u+1.48,2.105],[u+.62,2.105],H+.56,H+1.98)
  box([.31,.39,.44],u+1.685,H+1.06,.79,.012,.34,.2)
  for(const v of [.6,1.34,2.1])box([.33,.4,.49],u+1.69,H,v,.012,2.44,.016)
  box(steel,u+.02,H+.004,1.35,.05,.012,1.53)
  box([.5,.53,.68],u-.006,H+.86,.33,.014,.58,.13)
  for(let k=0;k<4;k++)rod([.93,.94,.97],[u-.013,H+1.03+.24*(k>>1),.3+.06*(k%2)],[u-.018,H+1.03+.24*(k>>1),.3+.06*(k%2)],.017,.017,10)
  // 昇降路。上の白い壁まで箱の背後を閉じる。
  for(const v of [-.02,2.42])wall(shell,v<1?[14.02,v]:[17.2,v],v<1?[17.2,v]:[14.02,v],H,gallerySky(16.8,v)-.01)
  wall(shell,[14.02,-.02],[14.02,2.42],H+2.5,gallerySky(14.02,1.2)-.01)
 }

 // 「土の中のひみつ」。白い鉢の奥行側に土の窓と説明板、葉の中にレコードプレーヤー。
 {
  const x=8.34,z=.83
  box(steel,x,H+.008,z,1.02,.03,.78);box(white,x,H+.036,z,1.08,.88,.84);box([.067,.049,.033],x,H+.916,z,.97,.012,.73)
  for(const k of [-.515,.515])box(white,x+k,H+.9,z,.05,.07,.84)
  for(const k of [-.395,.395])box(white,x,H+.9,z+k,1.08,.07,.05)
  // 窓は +u 側、説明板は −u 側（報道・来場記の接写）。
  box(silver,x+.2,H+.47,z-.426,.46,.33,.016);box([.2,.19,.175],x+.2,H+.505,z-.436,.37,.26,.008)
  wall(white,[x-.06,z-.428],[x-.4,z-.428],H+.5,H+.747,r['植物'])
  for(let i=0;i<6;i++)box(silver,x-.546,H+.2+i*.04,z-.05,.01,.017,.3)
  box(steel,x,H+.93,z-.02,.5,.05,.36);box([.42,.43,.43],x,H+.98,z-.02,.52,.075,.38)
  tube([.03,.03,.034],x-.03,H+1.055,z-.02,.158,.008,.158,28);tube(gold,x-.03,H+1.063,z-.02,.052,.004,.052,16)
  rod(silver,[x+.2,H+1.075,z+.1],[x+.09,H+1.075,z-.08],.006,.006,5)
  for(const s of [-1,1]){
   rod(silver,[x-.26,H+1.14,z-.02+.19*s],[x+.26,H+1.14,z-.02+.19*s],.005,.005,4);rod(silver,[x+.26*s,H+1.14,z-.21],[x+.26*s,H+1.14,z+.17],.005,.005,4)
   for(const e of [-.21,.17])rod(silver,[x+.26*s,H+1.055,z+e],[x+.26*s,H+1.14,z+e],.004,.004,4)
  }
  plant(b,x+.16,H+.925,z+.27,1.2,20,.95);plant(b,x-.3,H+.925,z+.23,1.02,20,.9)
  plant(b,x+.4,H+.925,z-.02,.62,13,.72);plant(b,x-.42,H+.925,z-.1,.5,13,.7)
  plant(b,x+.36,H+.925,z-.3,.3,10,.55);plant(b,x-.24,H+.925,z-.32,.26,10,.5);plant(b,x+.05,H+.925,z-.33,.22,9,.45)
  rod([.152,.248,.064],[x-.4,H+.93,z+.1],[x-.5,H+1.38,z-.08],.008,.006,5)
  face([.3,.035,.05],[[x-.5,H+1.38,z-.08],[x-.58,H+1.45,z-.17],[x-.66,H+1.4,z-.26],[x-.55,H+1.34,z-.2]])
  box(white,x+.72,H+.008,z+.05,.3,.94,.34);cradle(x+.72,H+.948,z+.05,.12)
  title(at2([9.09,1.225],[8.94,1.31]),0,1,1.6,2.76,r['題土'],ink,0,1)
  rod(silver,[9.015,H+2.76,1.27],[9.015,gallerySky(9,1.27),1.27],.003,.003,3)
 }
 // 「シビれます」。丸い白台の黒い天板に、茶のシビレエイの模型。
 {
  const x=8.82,z=3.1
  tube(steel,x,H+.008,z,.43,.05,.43,24);tube(white,x,H+.058,z,.45,.6,.47,24);tube(white,x,H+.658,z,.5,.12,.5,28)
  tube([.018,.019,.026],x,H+.778,z,.44,.008,.44,28)
  orb([.5,.255,.12],x-.03,H+.815,z,.215,.05,14);orb([.44,.22,.1],x+.2,H+.808,z+.05,.085,.03,8)
  rod([.44,.22,.1],[x+.24,H+.806,z+.06],[x+.4,H+.8,z+.12],.03,.008,7)
  for(const s of [-1,1])orb([.05,.035,.03],x-.12,H+.853,z+.05*s,.012,.01,6)
  box(white,x-.18,H+.76,z-.46,.3,.05,.12);cradle(x-.3,H+.786,z+.24,.085)
  title(at2([9.13,3.52],[8.97,3.58]),0,1,1.42,2.3,r['題痺'],ink,0,1)
  rod(silver,[9.05,H+2.3,3.55],[9.05,gallerySky(9,3.55),3.55],.003,.003,3)
 }

 // 「届け！」から「届いた！」へ。白い柱を上った光が天井を渡り、壁際の球へ届く。
 {
  // 位置は、柱を挟んで撮った2枚の写真（旅行記16・子連れ10）の方位を合わせた推定。字の面もその二方向から読める向き。
  const x=8.3,z=-7.75,[p,q]=[9.9,9.7]
  box(white,x,H+.008,z,.46,.98,.46);box(coal,x,H+.5,z-.236,.36,.36,.012);wall([.24,.72,1.32],[x+.155,z-.244],[x-.155,z-.244],H+.53,H+.83)
  cradle(x+.1,H+.988,z-.1,.1)
  const top=gallerySky(x,z)
  box(white,x,H+.988,z,.085,top-H-.99,.085)
  // 切り文字は薄い板を三枚重ねて厚みを出す。
  for(let k=0;k<3;k++)title(at2([x+.67+.014*k,z+.36-.008*k],[x+.17+.014*k,z-.51-.008*k]),0,1,1.5,3.9,r['題届け'],[.5,.51,.52],0,1)
  const n=24,line=t=>{const u=x+(p-x)*t,v=z+(q-z)*t;return [u,gallerySky(u,v)-.02,v]}
  for(let k=0;k<n;k++){
   const a=line(k/n),c=line((k+1)/n)
   face(lit,[[a[0]-.035,a[1],a[2]],[a[0]+.035,a[1],a[2]],[c[0]+.035,c[1],c[2]],[c[0]-.035,c[1],c[2]]])
  }
  rod(lit,[p,line(1)[1],q],[p,H+2.98,q],.02,.02,6);orb([1.86,1.86,1.78],p,H+2.75,q,.25,.25,16)
  title(at2([10.5,9.52],[10.2,9.66]),0,1,2.2,3.46,r['題着'],ink,0,1)
 }

 // 「コンクリート蓄電」の角柱。通路側に題字、裏の凹みに粗いコンクリートと黄の輪、左右の小さなスピーカー。
 {
  const x=7.53,z=-6.46,top=gallerySky(x,z)-.01
  // −u面だけは凹みを開けて、上下と両袖に分ける。
  for(const [u0,u1,v0,v1,y0,y1] of [[x-.12,x+.43,z-.43,z+.43,0,top-H],[x-.43,x-.12,z-.43,z-.33,0,top-H],[x-.43,x-.12,z+.33,z+.43,0,top-H],[x-.43,x-.12,z-.33,z+.33,0,.94],[x-.43,x-.12,z-.33,z+.33,1.86,top-H]])
   box([.72,.722,.71],(u0+u1)/2,H+y0,(v0+v1)/2,u1-u0,y1-y0,v1-v0)
  title(at2([x+.434,z+.31],[x+.434,z-.31]),0,1,2.02,3.72,r['題濃'],ink,.004,1)
  const bump=(i,j)=>[x-.16-.05*Math.abs(Math.sin(i*12.99+j*78.2)*43.7%1),H+.95+.9*j/6,z-.32+.64*i/8]
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   const m=.8+.32*Math.abs(Math.sin(i*4.7+j*9.1));face(mul([.5,.44,.4],m),[bump(i,j),bump(i+1,j),bump(i+1,j+1),bump(i,j+1)])
  }
  cradle(x-.31,H+.942,z,.105)
  for(const s of [-1,1]){box(white,x-.3,H+.942,z+.22*s,.13,.17,.12);box([.55,.56,.56],x-.368,H+.96,z+.22*s,.006,.135,.095)}
  wall([.57,.59,.61],[x-.436,z-.18],[x-.436,z+.18],H+.54,H+.8)
 }
 // 題名のない白い角柱。
 box([.74,.742,.73],6.7,H,4.39,.6,gallerySky(6.7,4.39)-H-.01,.6)

 // 背の高いソルガムの丸い水槽。白い二重の縁と土、脇に黄の台。
 {
  const x=12.42,z=-8.17
  tube(white,x,H+.008,z,.84,.4,.84,32);tube([.86,.87,.86],x,H+.408,z,.85,.03,.85,32);tube([.12,.088,.056],x,H+.43,z,.79,.014,.79,28)
  for(let i=0;i<24;i++){
   const e=t=>[x+.83*Math.sin(t*pi/12),H+.94,z+.83*Math.cos(t*pi/12)]
   rod([.77,.81,.82],e(i),e(i+1),.008,.008,4)
  }
  for(let i=0;i<4;i++)rod([.66,.7,.72],[x+.83*Math.sin(i*pi/2+.5),H+.44,z+.83*Math.cos(i*pi/2+.5)],[x+.83*Math.sin(i*pi/2+.5),H+.94,z+.83*Math.cos(i*pi/2+.5)],.006,.006,4)
  for(let j=0;j<7;j++){
   const u=x+(j?.5:0)*Math.cos(j*1.047),v=z+(j?.5:0)*Math.sin(j*1.047),h=2.1+.28*(j%3)
   rod([.28,.381,.093],[u,H+.44,v],[u+.05,H+.44+h,v+.03],.018,.008,5)
   plant(b,u,H+.8,v,h*.86,7,.72);orb([.34,.21,.09],u+.05,H+.5+h,v+.03,.045,.13,6)
  }
  box(white,11.35,H+.008,-7.55,.32,.9,.32);cradle(11.35,H+.908,-7.55,.13)
 }
 // 「田んぼに育つのは？」のミドリムシと、隣の淡い凹凸の斜面。
 {
  slab(white,paddy,-.05,1.16,.02,.86,.02,.66);slab(shell,paddy,-.05,1.4,.86,2.4,.02,.1)
  panel([1.1,1.12,1.14],paddy,.03,1.08,1.14,2.043,.108,r['緑虫'])
  // 透明箱は稜線だけ。中の培養瓶は小さく淡い緑。
  const e=(s,y,d)=>paddy.at(s,H+y,d)
  for(const y of [.87,1.24]){for(const d of [.2,.54])rod([.7,.76,.76],e(.2,y,d),e(.96,y,d),.005,.005,4);for(const s of [.2,.96])rod([.7,.76,.76],e(s,y,.2),e(s,y,.54),.005,.005,4)}
  for(const s of [.2,.96])for(const d of [.2,.54])rod([.7,.76,.76],e(s,.87,d),e(s,1.24,d),.005,.005,4)
  for(const s of [.42,.58,.74]){const [u,y,v]=e(s,.87,.36);tube([.31,.46,.17],u,y,v,.045,.19,.045,10)}
  {const [u,,v]=e(.98,0,.58);cradle(u,H+.86,v,.075)}
  title(at2(foot(paddy,1.2),foot(paddy,1.38)),0,1,1.0,2.34,r['題田'],ink,0,1)
  slab(white,paddy,1.46,2.62,.02,.72,.02,.74)
  const n=14,m=9,bump=(i,j)=>{
   const g=Math.abs(Math.sin(i*12.99+j*78.2)*437.5%1),t=j/m
   return paddy.at(1.48+1.12*i/n,H+.74+.98*t+.05*g,.72-.58*t+.02*g)
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)face(mul([.79,.76,.6],.84+.22*Math.abs(Math.sin(i*5.1+j*2.3))),[bump(i,j),bump(i+1,j),bump(i+1,j+1),bump(i,j+1)])
 }

 // 壁際の三段の棚と、波の絵を掛けた発光の壁。
 {
  slab(white,wave,.16,.92,0,.72,.12,.56);slab(shell,wave,.16,.92,.72,2.02,.1,.2)
  for(const y of [.98,1.36,1.76])slab(white,wave,.18,.9,y,y+.03,.2,.54)
  panel([.12,.2,.72],wave,.24,.84,1.8,1.94,.42);panel([1.28,1.36,1.42],wave,.24,.84,1.42,1.7,.4)
  // 端末と絵の間の壁の題名。会期の写真で、端末のすぐ右、絵の左に縦書きで読める。
  slab(shell,wave,.92,1.1,.72,2.4,.1,.2);title(at2(foot(wave,.925,.2),foot(wave,1.095,.2)),0,1,1.62,2.33,r['題植'],ink,.006,1)
  slab([.05,.055,.065],wave,.26,.82,1.02,1.2,.24,.44);panel([.16,.3,.5],wave,.24,.84,.79,.94,.565)
  slab(white,wave,1.1,4.02,0,.94,.2,.72);slab(shell,wave,1.1,4.02,.94,2.3,.12,.32)
  panel([1.36,1.33,1.2],wave,1.16,3.96,.98,2.2,.33,r['波']);panel([1.42,1.4,1.3],wave,3.1,3.82,1.16,1.8,.36)
  panel([.86,.7,.62],wave,3.14,3.78,1.2,1.76,.365)
  for(const [y,z] of [[.94,.98],[2.2,2.3]])panel([1.7,1.6,1.3],wave,1.12,4,y,z,.335)
  for(const s of [2.07,3.04])slab([.6,.61,.61],wave,s,s+.006,.02,.92,.72,.724)
 }
 // 風車の映像と受け台。
 {
  slab(white,wind,.1,1.34,0,.88,.06,.46);slab(shell,wind,.1,1.34,.88,2.1,.06,.2);slab(coal,wind,.2,1.24,1.02,1.76,.2,.22)
  panel([1.12,1.2,1.24],wind,.23,1.21,1.05,1.73,.226,r['風']);const [u,,v]=wind.at(.72,0,.34);cradle(u,H+.88,v,.1)
 }

 // うどんの屋台。白い板張りの台と紺ののれん、紺の二重線の丼。右手の取っ手付き円盤を回す。
 {
  const [l,q]=[-1.98,.22],w=q-l,f=-11.86
  box([.8,.79,.75],(l+q)/2,H+.02,-12.26,w,.84,.76);box(white,(l+q)/2,H+.86,-12.22,w+.06,.05,.88)
  for(let k=1;k<13;k++)box([.62,.61,.58],l+w*k/13,H+.06,f-.018,.008,.76,.006)
  box([.62,.61,.58],-.95,H+.74,f-.016,w-.1,.01,.01);box([.62,.61,.58],-.95,H+.08,f-.016,w-.1,.01,.01)
  wall([.045,.055,.16],[l,-12.6],[q,-12.6],H+.9,H+2.42)
  for(let k=0;k<6;k++)wall(k%2?[.17,.18,.25]:[.11,.12,.2],[l+.1+.35*k,-12.592],[l+.42+.35*k,-12.592],H+1.02,H+1.5)
  for(const u of [l+.04,q-.04]){box(shell,u,H+.9,-11.92,.08,1.6,.08);box(shell,u,H+.9,-12.58,.08,1.6,.08)}
  box(shell,(l+q)/2,H+2.42,-12.25,w+.12,.08,.84)
  for(let k=0;k<3;k++){
   const u0=l+.12+.67*k,u1=u0+.63
   wall(k===1?white:[.095,.1,.28],[u0,-11.875],[u1,-11.875],H+2.05,H+2.42,k===1&&r['のれん'])
  }
  const [u,v]=[-.55,-12.16]
  tube(white,u,H+.91,v,.09,.03,.1,20);tube(white,u,H+.94,v,.11,.19,.245,24)
  for(const y of [1.055,1.085])tube([.05,.07,.27],u,H+y,v,.11+.135*(y-.94)/.19+.004,.012,.11+.135*(y-.928)/.19+.004,24)
  tube([1.24,1.0,1.08],u,H+1.128,v,.225,.004,.225,24);orb([.06,.12,.05],u+.03,H+1.135,v-.02,.045,.014,7)
  for(let k=0;k<3;k++)for(let j=0;j<14;j++){
   const p=t=>[u+(.06+.055*k)*Math.cos(t*pi/7),H+1.134,v+(.06+.055*k)*Math.sin(t*pi/7)];rod([.95,.87,.9],p(j),p(j+1),.008,.008,3)
  }
  cradle(-1.45,H+.91,-12.12,.13);orb([1.2,1.22,1.36],-1.45,H+1.03,-12.12,.073,.096,14)
  rod(silver,[-.38,H+.5,f-.02],[-.38,H+.5,f+.03],.13,.125,24);rod([.62,.64,.65],[-.38,H+.5,f+.03],[-.38,H+.5,f+.045],.05,.05,16);rod(silver,[-.3,H+.44,f+.03],[-.3,H+.44,f+.1],.014,.014,8)
 }

 // 「流れを発見！」。上段5・下段4の計測の輪、左上の画面、右上の題字、右端に黄の受け台（来場記の正面写真）。
 {
  const u=-3.04,v=11.55
  box([.77,.775,.768],u,H,v,.3,2.736,2.983)
  const x=u+.15
  wall(ink,[x+.004,10.72],[x+.004,10.28],H+1.92,H+2.6,cut(r['題流']))
  box(coal,x+.012,H+1.94,11.98,.03,.5,.78);wall([1.19,1.32,1.59],[x+.029,12.34],[x+.029,11.62],H+1.972,H+2.41,r['表示'])
  for(let k=0;k<9;k++){
   const z=v+1.304-.326*k,y=H+(k%2?.682:1.162)
   box([.475,.49,.483],x+.006,H+.055,z,.026,y-H-.057,.031);box(white,x+.013,y+.193,z,.04,.441,.256)
   const [l,low,t,h]=r['記号'],w=(t-l)/3
   wall([.931,.932,.922],[x+.035,z+.111],[x+.035,z-.111],y+.231,y+.572,[l+k%3*w,low,l+(k%3+1)*w,h])
   rod(white,[x,y,z],[x+.116,y,z],.084,.07,14);rod(steel,[x+.121,y,z],[x+.148,y,z],.067,.071,14);rod(white,[x+.152,y,z],[x+.167,y,z],.052,.053,14)
  }
  for(const z of [12.5,12.05])box(shell,u,H+2.736,z,.14,.2,.13)
  box(white,-2.9,H,9.9,.3,1.04,.26);cradle(-2.9,H+1.04,9.9,.1)
 }
}

function lights(b){
 const {face}=b
 // 会期155〜171秒と来場者の見上げ写真。段ごとに上下する楕円状の吊り列。
 // 位置・数・波形は写真からの近似。筐体間の暗い隙間と明るい点を分離。
 for(let k=0;k<=18;k++){
  const d=.148+k*.344,count=3+6*k
  for(let j=0;j<count;j++){
   const a=pi*2*(j+(k%2)*.5)/count,x=-15.34+d*Math.sin(a),z=d*1.238*Math.cos(a)
   if(z>3.16&&x>-14.2)continue
   const h=H+2.08+1.6*(1-Math.exp(-d*.76))+.36*Math.sin(2.52*d+a*2)+.08*d
   const top=12.86-.55*d
   const color=[d,a,(k*29+j*17)%73/73]
   for(const side of [-3,-4]){
    if(side===-4&&d>5.82)continue
    face(color,[[x,h,z],[x,h,z],[x,top,z],[x,top,z]],[[side+.1,h],[side+.9,h],[side+.9,top],[side+.1,top]])
   }
  }
 }
}

function shop(b,r){
 const {wall,box,tube,orb,rod,face,floor,place}=b
 // 返却台は端末と回収部を分ける。会期記録の表示は一場面、獲得数は固定しない。
 box([.349,.362,.396],-4.24,F,1.16,1.06,.88,5.81)
 for(let k=0;k<4;k++){
  const z=-1.68+1.36*k
  wall([.885,.88,.908],[-4.114,z],[-4.114,z+1.36],.944,2.634,r['返却'])
  for(const d of [.34,1.02]){
   tube(gold,-4.474,.954,z+d,.137,.01)
   if(k===1&&d<.4)orb(palette[4],-4.474,1.076,z+d,.084,.114)
  }
 }
 // 発電の部屋は床も天井も黒い（報道10・動画1149秒）。白い売店との境に下がり壁を置く。
 const room=[[-10.87,1.13],[-9.2,1.13],[-9.2,5.1],[-5.84,5.1],[-5.84,7.1],[-3.53,7.1],[-3.53,-2.37],[-13.33,-2.37],[-13.33,3.65],[-10.87,3.65]]
 floor(coal,room,F+.006);floor(coal,room,4.16)
 wall(coal,[-5.815,7.1],[-5.815,5.12],F,4.16);wall(coal,[-3.555,-2.3],[-3.555,7.1],F,4.16)
 wall(coal,[-3.53,7.09],[-5.84,7.09],F+2.94,4.16);wall([.62,.629,.621],[-5.84,7.13],[-3.53,7.13],F+2.94,4.18)
 // 返却したタマゴの棚は通路の +u 側。白い浅い受けが売店の角まで続き、上に標が光る（報道11・動画1215秒）。
 box(coal,-3.76,F,5.79,.38,.82,2.58);box([.84,.82,.76],-3.76,F+.82,5.79,.4,.03,2.6)
 for(const u of [-3.955,-3.565])box([.86,.84,.78],u,F+.85,5.79,.018,u<-3.9?.035:.11,2.6)
 for(let j=0;j<5;j++){
  const v=4.86+.46*j;orb(white,-3.76,F+.955,v,.079,.1,12)
  rod([.62,.61,.59],[-3.76,F+.856,v],[-3.76,F+.915,v],.052,.077,12)
 }
 wall([1.3,1.3,1.28],[-3.57,5.08],[-3.57,6.24],F+1.55,F+2.34,r['返却標'].map((q,i)=>i%2?q:q+2))
 // 「タマゴのなかみを大公開！」は棚の向かいの壁。売店側の角から黒い部屋の手前まで（動画1225〜1232秒）。
 wall(white,[-5.8,12.24],[-5.8,7.36],F+.13,F+3.05,r['技術'])
 // 潮流発電から始まる長い壁、突き当りの ZEB の壁、短い折り返し、ソルガムの角（動画1257〜1275秒）。
 wall(white,[-3.47,7.175],[4.64,7.175],F+.13,F+3.05,r['技術2'])
 wall(white,[4.665,7.22],[4.665,12.02],F+.13,F+3.05,r['技術3'])
 wall([.665,.67,.665],[3.005,12.12],[3.005,15.95],F+.1,F+3.05,r['結び'])
 // 折り返しの面は小さな画面二つと枠だけ。題は写真で読めない。
 for(const [u,y] of [[4.22,1.55],[4.22,.86]])box([.05,.055,.07],u,F+y,12.03,.46,.36,.03)
 for(const y of [.55,1.3,2.05])box([.6,.61,.605],3.62,F+y,12.045,.62,.006,.012)
 // 什器は出口側の壁沿い。左から衣類・雑貨、奥の折れた壁に三つ目（動画1228・1256秒）。
 const spots=[[-1.3,15.42,-1,0],[-3.59,15.42,-1,0],[-7.21,15.21,-.988,-.157]]
 // 通路を向くように、壁芯を基準に回して置く。
 const put=i=>{const x=-2.48+2.28*i,[pu,pv,lu,lv]=spots[i];place(([u,y,v])=>[pu+(u-x)*lu-(v-7.14)*lv,y,pv+(u-x)*lv+(v-7.14)*lu])}
 for(let i=0;i<3;i++){
  const x=-2.48+2.28*i;put(i)
  box([.262,.251,.233],x,.079,7.45,2.269,.489,.567)
  box([.5,.485,.438],x,.158,7.735,2.266,.431,.024)
  box([.587,.577,.541],x,.58,7.292,2.27,2.23,.097)
  box(silver,x,.095,7.747,.009,.485,.012)
  box([.612,.602,.562],x,2.74,7.383,2.272,.214,.537)
  box([1.635,1.48,1.195],x,2.721,7.592,2.206,.018,.021)
  for(const u of [x-1.123,x+1.123]){
   box(steel,u,.614,7.365,.021,2.101,.023)
   for(let k=0;k<14;k++)box(silver,u,.694+.147*k,7.38,.011,.018,.005)
  }
  for(const h of [.602,.986,1.37,...(i===0?[1.769]:[])]){
   if(i===1&&h===.986)continue
   box([.603,.63,.611],x,h,7.491,2.252,.019,.458)
   box([.838,.889,.889],x,h+.011,7.725,2.254,.012,.025)
   for(let j=0;j<6;j++){
    const u=x-.936+j*.369
    if(i===1&&h===.602&&j<3)continue
    if(i===0&&h>1.7){
     const n=h+.296
     orb([.66,.647,.62],u,n,7.502,.195,.261)
     for(const side of [-1,1])orb(white,u+side*.133,h+.099,7.607,.064,.053,6)
     for(let k=0;k<6;k++){
      const point=t=>[u+.176*Math.sin(t),n+.052*Math.cos(t*3.),7.508+.127*Math.cos(t)]
      rod([.433,.42,.39],point(k*pi/6-pi*.5),point((k+1)*pi/6-pi*.5),.003,.003,3)
     }
    }else if(i===0&&h>1.1){
     tube(white,u,h+.021,7.54,.091,.172,.097)
     for(let k=0;k<7;k++){
      const pt=t=>[u+.079+.071*Math.sin(t*pi/7),h+.116+.056*Math.cos(t*pi/7),7.54]
      rod(white,pt(k),pt(k+1),.013,.013,5)
     }
    }else if(i===0||i===2&&j>=3){
     const n=3+(i*2+j)%3
     for(let k=0;k<n;k++){
      box(k%2?white:[.612,.611,.606],u,h+.021+.039*k,7.538,.319,.036,.348)
     }
     const y=h+.022+.039*n
     face(white,[[u-.144,y,7.69],[u+.144,y,7.69],[u+.144,y,7.393],[u-.144,y,7.393]],[[.316,.066],[.637,.066],[.637,.411],[.316,.411]])
    }else{
     const n=2+(i+j)%3,print=(i+j)%2?steel:white
     for(let k=0;k<n;k++){
      const y=h+.031+.054*k,w=.158-.004*k
      const fabric=mul((i+j)%2?white:dark,.84+.046*k)
      box(fabric,u,y,7.525,w*2,.049,.302)
      rod(fabric,[u-w,y+.024,7.675],[u+w,y+.024,7.675],.024,.024,6)
     }
     const top=h+.027+.054*n
     for(let row=0;row<3;row++){
      const start=u-.061+.053*row
      for(let k=0;k<4-row;k++)tube(print,start,top,7.49+.045*k,.023,.003,.022,8)
     }
    }
    // 札は位置と印字の行のみ。読めない単価は入れない。
    box(white,u,h-.038,7.747,.108,.054,.005)
    /* 読めない行。文字に見せかけないため描かない（未確認） */
   }
  }
  if(i===0)continue
  rod(silver,[x-1.091,2.484,7.525],[x+1.091,2.484,7.525],.011,.011,6)
  for(let j=0;j<4;j++){
   const u=x-.808+.537*j,c=j%2===0&&i===1?dark:white
   const y=2.375-.019*(j%3),z=7.536
   for(const d of [-1,1]){
    rod(silver,[u+d*.166,y,z],[u+d*.166,2.49,z],.007,.007,4)
    box(steel,u+d*.166,y-.019,z+.013,.025,.047,.019)
   }
   for(let k=0;k<8;k++){
    const b=(t,h)=>[u-.217+.05425*t,h,z+.009*Math.cos(t*1.58)]
    face(mul(c,.93+.07*Math.sin(k*1.58)),[b(k,y-.544),b(k+1,y-.544),b(k+1,y),b(k,y)])
   }
   if(j===3){
    orb(silver,u,y-.281,z+.012,.118,.162,12)
   }else{
    wall([.84,.863,.885],[u-.187,z+.017],[u+.187,z+.017],y-.464,y-.232,r[j===1?'館名':'景色'])
   }
  }
 }
 // 割れ目から三色のタマゴが見える、面取りした銀の横長のタマゴ（日記17・体験12）。
 {
  put(1)
  const x=-.77,y=.865,z=7.5,p=(i,j)=>{const a=pi*i/11,t=j*pi/7,e=1+.035*((i*3+j*5)%4-1.5)/1.5;return [x-.34*Math.cos(a),y+.235*Math.sin(a)*Math.sin(t)*e,z+.21*Math.sin(a)*Math.cos(t)*e]}
  const open=(i,j)=>i>1&&i<9&&(j===0||j===13&&i%2===0||j===1&&i%2===1)
  for(let i=0;i<11;i++)for(let j=0;j<14;j++){
   if(open(i,j))continue
   face(mul([.56,.575,.59],.82+.26*((i*5+j*3)%5)/4),[p(i,j),p(i+1,j),p(i+1,j+1)]);face(mul([.56,.575,.59],.8+.26*((i*3+j*7)%5)/4),[p(i,j),p(i+1,j+1),p(i,j+1)])
  }
  face([.05,.12,1.3],[[x-.24,y-.1,z+.02],[x+.24,y-.1,z+.02],[x+.24,y+.12,z+.02],[x-.24,y+.12,z+.02]])
  for(const [k,c] of [[.1,.62,1.72],[1.72,.22,.86],[.1,.62,1.72]].entries()){orb(c,x-.13+.13*k,y+.005,z+.1,.045,.066,10);tube([.5,.52,.56],x-.13+.13*k,y-.085,z+.1,.03,.03,.034,8)}
  for(const s of [-1,1])tube(steel,x+.13*s,.613,z,.05,.05,.04,8)
 }
 place()
 // 柱を囲む丸棚と、天井際の格子の笠。位置は動画1228・1257秒の二方向から解いた推定。縫いぐるみ等は置かない。
 {
  const x=-3.75,z=11.2
  tube([.6,.59,.57],x,F,z,.085,4.08,.085,14);tube([.47,.475,.47],x,F,z,.86,.7,.9,28);tube([.66,.665,.655],x,F+.7,z,.99,.05,.99,32)
  tube([.8,.83,.82],x,F+1.26,z,.8,.014,.8,32);for(let k=0;k<4;k++)tube([.7,.74,.74],x+.62*Math.cos(k*pi/2+.4),F+.75,z+.62*Math.sin(k*pi/2+.4),.012,.51,.012,6)
  for(let k=0;k<8;k++){
   const t=k*pi/4+.2,u=x+.68*Math.cos(t),v=z+.68*Math.sin(t),n=2+(k*3)%4
   for(let j=0;j<n;j++)box(j%2?[.68,.685,.68]:[.6,.605,.605],u,F+.752+.062*j,v,.3,.058,.23)
   const c=x+.55*Math.cos(t),d=z+.55*Math.sin(t),o=[-Math.sin(t)*.13,Math.cos(t)*.13]
   wall(white,[c+o[0],d+o[1]],[c-o[0],d-o[1]],F+1.276,F+1.5,r['景色']);wall([.7,.7,.69],[c-o[0]-.02*Math.cos(t),d-o[1]-.02*Math.sin(t)],[c+o[0]-.02*Math.cos(t),d+o[1]-.02*Math.sin(t)],F+1.276,F+1.5)
  }
  const ringAt=(q,y,k)=>[x+q*Math.cos(k*pi/14),y,z+q*Math.sin(k*pi/14)]
  for(let j=0;j<9;j++){
   const q=1.1-.105*j,y=F+2.86+.5*Math.sin(j/8*pi/2)
   for(let k=0;k<28;k++)face(j%2?[.36,.325,.275]:[.43,.39,.33],[ringAt(q,y,k),ringAt(q,y,k+1),ringAt(q-.05,y+.035,k+1),ringAt(q-.05,y+.035,k)])
  }
  for(let k=0;k<7;k++){
   let o;for(let j=0;j<9;j++){const e=ringAt(1.08-.105*j,F+2.885+.5*Math.sin(j/8*pi/2),k*4);if(o)rod([.33,.3,.25],o,e,.012,.012,4);o=e}
  }
 }
 // 会計は奥の一段引いた所。後ろの壁との間は係員側（報道12・動画1228秒）。
 box([.37,.36,.325],-8.92,F,13.62,.8,.97,2.06);box(white,-8.92,F+.97,13.62,.88,.05,2.1)
 box(dark,-9.0,F+1.02,13.4,.12,.32,.42);box(steel,-9.0,F+1.02,14.1,.3,.09,.34)
 box([.55,.555,.545],-6.86,F,12.565,.92,2.12,.02);box([.36,.37,.37],-6.86,F,12.57,.96,.012,.02)
 rod(silver,[-7.2,F+1.0,12.575],[-7.2,F+1.0,12.62],.016,.016,8);rod(silver,[-7.2,F+1.0,12.62],[-7.08,F+1.0,12.62],.012,.012,8);box(steel,-7.2,F+1.1,12.58,.05,.15,.014)
 // くじの列の黒い帯。足元の判定だけが先にあった場所。
 for(const v of [9.1,10.95]){tube(silver,1.25,F,v,.15,.016,.15,18);tube(silver,1.25,F+.016,v,.024,.93,.024,10);tube(steel,1.25,F+.9,v,.034,.07,.034,10)}
 box(coal,1.25,F+.905,10.025,.006,.05,1.8)
 // 透明球と下部のカプセル排出筒。
 const x=-.15,z=10.28
 tube(steel,x,.08,z,.794,.087)
 tube(white,x,.166,z,.729,.091)
 for(let j=0;j<6;j++){
  const a=j*pi/3,dx=Math.sin(a),dz=Math.cos(a)
  rod(white,[x+.69*dx,.226,z+.69*dz],[x+.24*dx,1.26,z+.24*dz],.059,.102)
  for(let k=0;k<15;k++){
   const distance=.474-.0095*k
   tube(k%2?steel:silver,x+distance*dx,.612+.042*k,z+distance*dz,.057,.042,.063,8)
  }
  const pivot=[x+.421*dx,.914,z+.421*dz]
  rod(steel,pivot,[x+.535*dx,.914,z+.535*dz],.113,.109)
  rod(silver,[x+.527*dx,.914,z+.527*dz],[x+.541*dx,.914,z+.541*dz],.089)
  rod(white,[x+.543*dx,.862,z+.543*dz],[x+.543*dx,.967,z+.543*dz],.013)
 }
 tube(silver,x,1.231,z,.542,.13,.58,28)
 for(let j=0;j<25;j++){
  const a=2.39996*j
  orb([.857,.84,.808],x+Math.sin(a)*.093*Math.sqrt(j),1.434+.021*(j%4),z+Math.cos(a)*.093*Math.sqrt(j),.069,.069,7)
 }
 for(let k=0;k<2;k++){
  const long=k===0
  const point=j=>{
   const a=pi*j/24
   return long?[x+.701*Math.sin(2*a),1.972+.122*Math.sin(2*a),z+.7*Math.cos(2*a)]:
    [x+.7*Math.cos(k*.25*pi)*Math.sin(a),1.959+.7*Math.cos(a),z+.7*Math.sin(k*.25*pi)*Math.sin(a)]
  }
  for(let j=0;j<24;j++)rod(silver,point(j),point(j+1),.009,.009,4)
 }
 const item=[x+.66,z+.382]
 box(steel,item[0],.091,item[1],.036,1.023,.036)
 wall(white,[x+.422,z+.414],[x+.9,z+.414],.706,1.399,r['くじ'])
}

const queueLines=[[[355.08,-10.58],[356.41,5.98]],[[357.29,-9.03],[358.49,5.82]],[[359.53,-8.11],[360.62,5.41]],[[361.64,-7.9],[362.41,5.48]]]
for(const [a,b] of queueLines)fences.push([local(...a),local(...b)])
// 芝の範囲に残る20cm格子の土・盛土・下草を外す。協会の360度実写では一枚の人工芝で、土も株もない。
// 値2は近景・遠景の土色と株の両方を止める。密度と草丈は残し、同じ区画の隣地の乱数列を動かさない。
export function electricityTurf(cells,key){
 for(let z=-9;z<=1;z++)for(let x=42;x<=48;x++){
  const cell=cells.get(key(x,z))
  if(!cell?.interior)continue
  for(let i=0;i<1600;i++){
   if(!cell.data[4*i]&&!cell.data[4*i+2])continue
   if(!onLawn(cell.x+i%40*.2,cell.z+Math.floor(i/40)*.2,2.3))continue
   cell.interior[i]=2
   cell.data[i*4+2]=0
  }
 }
}
// 南の設備基壇は写真5と既存点群で輪郭が取れる部分。外周壁の頂部は点群で4.35m。
const southWall=z=>381.24-.041*(z-2.67)**2
function service(b){
 const {face,wall,floor,rod}=b
 const cement=[.441,.46,.464],metal=[.382,.435,.498],foot=[[371.8,-5.17],[377.57,-5.17]]
 for(let j=0;j<=24;j++){
  const z=-5.18+j*.56
  foot.push([southWall(z)-.18,z])
 }
 foot.push([371.8,8.26])
 const base=foot.map(q=>local(...q))
 floor(cement,base,.584)
 for(let j=0;j<base.length;j++)wall(mul(cement,.8),base[j],base[(j+1)%base.length],-.012,.584)
 const end=z=>garden(southWall(z),4.562,z)
 for(let j=0;j<28;j++){
  const z=-6.05+j*.511
  const v=end(z),u=end(z+.511)
  face(metal,[v,u,[u[0],0,u[2]],[v[0],0,v[2]]])
  rod(silver,v,u,.074,.074,5)
  for(let k=0;k<5;k++){
   const a=end(z+.102*k)
   rod([.294,.34,.382],a,[a[0],.041,a[2]],.021,.021,4)
  }
  if(!(j%2)){
   const post=(z,y)=>garden(southWall(z)-.45,y,z)
   rod(silver,post(z,.56),post(z,1.54),.031)
   for(const y of [1.081,1.54])rod(silver,post(z,y),post(z+1.022,y),.022)
  }
 }
 for(let j=0;j<7;j++){
  const a=garden(371.803,.581,-5.13+j*1.91)
  rod(steel,a,[a[0],-.002,a[2]],.009,.009,4)
 }
 // 点群の展開で暗部として連続する桁と斜材。躯体裏側の非公開範囲には通路を設けない。
 const section=(theta,y,f=0)=>{
  const angle=theta*pi/180,r=.988-(.023-.000192*(-theta-33))*y-.00067*y*y+f
  return [26.32*r*Math.cos(angle),y,18.78*r*Math.sin(angle)]
 }
 const iron=[.044,.057,.072],rib=[.086,.107,.142]
 for(const [a,d,l,h] of [[-84,-76,3.83,5.16],[-76,-68,4.03,5.48],[-68,-60,4.16,5.5],[-60,-52.6,3.54,5.59],[-52.6,-44.3,.028,5.03],[-44.3,-36.01,.028,4.68],[-36.01,-32.9,.028,4.39]]){
  const low=section(a,l),near=section(d,l),top=section(a,h),far=section(d,h)
  rod(iron,low,near,.087,.09,4);rod(iron,top,far,.087,.09,4)
  rod(rib,low,far,.107,.107,4);rod(iron,top,near,.133,.135,4)
  rod(iron,low,top,.094,.112,4)
  if(l<1){
   const leaf=z=>[z[0]*.972,z[1],z[2]*.972]
   rod(iron,section(a,2.69,-.02),section(d,2.69,-.02),.064,.064,4)
   for(let i=0;i<3;i++){
    const angle=a+(d-a)*i/3
    rod(iron,leaf(section(angle,.04)),leaf(section(angle,2.75)),.043,.043,4)
   }
   rod(iron,low,leaf(low),.108,.121,4)
  }
 }
 for(const t of [-93.76,-91.68,-89.63])rod(iron,section(t,.03),section(t,2.591),.048,.048,4)
 rod(iron,section(-93.76,2.58),section(-89.63,2.58),.061,.061,4)
}
function porch(b,r){
 service(b)
 const {face,box,tube,wall,rod,floor}=b
 const entryPaving=[[352.56,-28.23],[353.31,-23.65],[359.09,-15.81],[365.49,-9.04],[362.82,7.04],[351.02,8.01],[347.87,8.01],[347.12,-24.2],...entryRim,[350.85,-28.3]]
 const paving=v=>face(white,v,v.map(()=>[-8,0]))
 // 1cm単位の折点と3・4等分点。分割判定だけ整数にし、同一直線上に薄い三角形を作らない。
 const outline=entryPaving.map(([x,z])=>new T.Vector2(Math.round(x*1200),Math.round(z*1200)))
 for(const tri of T.ShapeUtils.triangulateShape(outline,[]))
  paving(tri.map(i=>garden(entryPaving[i][0],pavingY,entryPaving[i][1])))
 const landing=(u,v)=>[u,F-(v-18.599)*.066/3.291,v]
 for(let j=0;j<13;j++){
  const a=-1.3+j*.75
  for(let k=0;k<5;k++){
   const v=18.599+.6582*k,h=v+.6582
   paving([landing(a,v),landing(a+.75,v),landing(a+.75,h),landing(a,h)])
  }
 }
 for(const [i,j] of [[-.06,3.04],[3.83,6.88]]){
  wall(steel,[i,18.623],[j,18.623],2.7,3.162)
  for(const x of [i,j]){
   box(silver,x,.026,18.597,.088,2.683,.133)
   box(dark,x,.026,18.53,.125,2.58,.074)
   const edge=x===i?x+.051:x-.051
   box([.43,.459,.48],edge,.07,18.51,.018,2.51,.135)
   box(steel,edge,.11,18.48,.034,.082,.22)
  }
  for(const y of [.081,.088])box(steel,(i+j)/2,y,18.63,j-i,.005,.053)
  box(silver,(i+j)/2,2.61,18.714,j-i+.09,.126,.21)
  box(lit,(i+j)/2,2.597,18.711,j-i-.088,.017,.048)
 }
 for(const [i,j] of [[-1.5,-.06],[3.04,3.83],[6.88,10.91]]){
  wall([.034,.048,.059],[i,18.578],[j,18.578],.02,3.18)
  const n=Math.ceil((j-i)/1.17)
  for(let k=0;k<n;k++){
   const left=i+(j-i)*k/n,right=i+(j-i)*(k+1)/n
   wall([.067,.088,.103],[left,18.609],[right,18.609],.13,2.71)
   wall([.12,.148,.155],[left,18.611],[right,18.611],1.74,2.46)
   face([.082,.109,.118],[[left,.24,18.614],[right,.99,18.614],[right,1.35,18.614],[left,.68,18.614]])
   box(steel,left,.081,18.636,.049,2.645,.055)
  }
  rod(silver,[i,.142,18.64],[j,.142,18.64],.035)
 }
 // 斜柱は屋内の通路側へ張り出さず、出入口の見切りより手前で桁を受ける。
 for(const x of braces){
  const a=[x,.057,19.51],d=[x+.77,3.192,18.965]
  rod([.315,.32,.332],a,d,.234,.228,20)
  tube(steel,x,.062,19.51,.263,.035,.25,20)
  rod(silver,[x+.727,3.025,18.992],d,.245,.245,20)
 }
 // 斜柱の手前を横切る一本の白い灯（957bbd…、6d91f0…）。長さは柱の間隔3.7mとの比。
 box([1.41,1.33,1.19],3.25,2.912,19.36,9.4,.075,.075)
 box(steel,4.61,3.097,18.336,11.82,.159,1.91)
 // 外皮の実測点から開口の見付けを折り下ろす。
 const lip=[[-1.77,.075,18.665],[-1.13,2.31,18.18],[1.829,3.184,18.147],[6.69,3.19,17.25],[10.444,2.41,17.06],[11.63,.24,17.08]]
 const jamb=[[-1.51,.056,18.66],[-1.51,3.18,18.66],[1.829,3.18,18.66],[6.69,3.18,18.66],[10.91,3.18,18.66],[10.91,.056,18.66]]
 for(let i=0;i<lip.length-1;i++){
  face(mul(silver,.8),[lip[i],lip[i+1],jamb[i+1],jamb[i]])
  const back=p=>[p[0],p[1]-.032,p[2]-.083]
  face(steel,[jamb[i],jamb[i+1],back(jamb[i+1]),back(jamb[i])])
  rod(silver,lip[i],lip[i+1],.046,.046,5)
 }
 // 庇上端の実測勾配。梁・振れ止め・斜め照明は会期の写真から。
 const roof=(x,z,dy=0)=>garden(x,4.102-.059*(x-349.835)-.007*(z+22.97)+dy,z)
 const grid=[[-20.22,350.26,353.08],[-14,350.42,358.1],[-9.04,350.665,365.31],[-4.07,350.79,364.54],[.08,350.98,363.91],[4.02,351.07,363.39],[7.76,351.166,362.63]]
 // 天井の板、軒先の折板、白い角柱。外形は実測モデルの上端に一致させ、内側へ重ねる。
 const eaves=[[350.99,8.09],[349.84,-22.97],[352.06,-23.97],[354.58,-20.28],[357.26,-16.58],[359.84,-13.59],[362.71,-10.72],[365.9,-8.87],[363.04,6.87]]
 for(const tri of T.ShapeUtils.triangulateShape(eaves.map(([x,z])=>new T.Vector2(x,z)),[]))face([.505,.5,.485],tri.map(i=>roof(...eaves[i],-.03)))
 eaves.forEach((p,i)=>{
  const q=eaves[(i+1)%eaves.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/d*.02,nz=-(q[0]-p[0])/d*.02
  const out=([x,z],h)=>roof(x+nx,z+nz,h),inn=([x,z],h)=>roof(x-nx,z-nz,h)
  for(const side of [out,inn])face([.69,.695,.7],[side(p,-.06),side(q,-.06),side(q,.17),side(p,.17)])
 })
 for(const [x,z] of columns.slice(0,10)){
  const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>local(x+a*.105,z+d*.105)),top=roof(x,z,-.03)[1]
  c.forEach((p,i)=>wall([1.06,1.07,1.06],p,c[(i+1)%4],0,top))
 }
 for(let j=0;j<grid.length;j++){
  const [z,l,h]=grid[j]
  rod(white,roof(l,z,-.12),roof(h,z,-.12),.109,.109,4)
  if(j){
   const [d,x,w]=grid[j-1]
   rod(white,roof(x,d,-.1),roof(l,z,-.1),.096,.096,4)
   for(const s of [0,1]){
    const a=roof(s?x:w,d,-.217),q=roof(s?h:l,z,-.217)
    rod(white,a,q,.025,.025,4)
    rod([2.47,2.02,1.44],[a[0],a[1]-.033,a[2]],[q[0],q[1]-.033,q[2]],.017,.017,4)
   }
   for(let i=1;i<6;i++){
    const f=i/6
    rod(white,roof(l+(h-l)*f,z,-.06),roof(x+(w-x)*f,d,-.06),.045,.045,4)
   }
  }
  if(j>=2&&j<6){
   rod(white,garden(354.91+.35*(j-2),0,z),roof(354.91+.35*(j-2),z,-.05),.083,.083,6)
   const u=local(354.91+.35*(j-2),z)
   // 庇下の案内モニターの裏と柱の送風機。外周リムと放射状のガードを分離。
   const [a,d]=u
   const fp=(angle,r,t=0)=>[a+.45*Math.cos(angle)*r-.89*(t+.23),2.98+r*Math.sin(angle),d+.89*Math.cos(angle)*r+.45*(t+.23)]
   rod(white,fp(0,0,-.21),fp(0,0,.048),.073,.061,10)
   for(let i=0;i<16;i++){
    const f=i*pi/8
    rod(silver,fp(f,.232),fp(f+pi/8,.232),.009,.009,4)
    rod(silver,fp(0,0,.058),fp(f,.232),.003,.003,3)
    if(i%4===0)face(white,[fp(f,.024),fp(f,.201),fp(f+.49,.213),fp(f+.67,.071)])
   }
   {
    const a=[u[0]-.44,u[1]+.217],d=[u[0]+.44,u[1]-.217]
    wall(coal,a,d,2.19,2.741)
    for(let i=0;i<5;i++)rod(steel,[a[0]+i*.17-.019,2.26,a[1]-i*.084-.036],[a[0]+i*.17-.019,2.67,a[1]-i*.084-.036],.008,.008,4)
    wall([.723,.83,.994],[a[0]+.014,a[1]+.024],[d[0]+.014,d[1]+.024],2.224,2.702,r['球横'])
   }
  }
 }
 for(const [a,d] of fences){
  rod(dark,[a[0],.87,a[1]],[d[0],.87,d[1]],.024)
  for(let j=0;j<=6;j++){
   const u=a[0]+(d[0]-a[0])*j/6,v=a[1]+(d[1]-a[1])*j/6
   tube(silver,u,.004,v,.14,.033);tube(silver,u,.037,v,.021,.884)
  }
 }
 for(const {x,z,m,n,base,shape,art:[ox,sx,oy,sy]} of signs){
  const [u,v]=local(x,z),a=S*m+C*n,d=-C*m+S*n
  const p=(t,y,r)=>[u+a*t-d*r,base+y,v+d*t+a*r],[l,lo,rt,hi]=r['館名']
  const print=([t,h])=>[l+(rt-l)*((t-ox)/sx+1.48)/2.85,lo+(hi-lo)*((h-oy)/sy-.018)/2.142],plain=print([ox-1.3*sx,oy+.2*sy])
  // 刷り面は文字のある矩形だけ。板の残りは同じ地色の画素を参照する。
  let text=shape
  for(const [axis,limit,way] of [[0,ox+1.37*sx,1],[1,oy+.018*sy,-1],[0,ox-1.48*sx,-1],[1,oy+2.16*sy,1]]){
   const part=[[],[]]
   text.forEach((q,i)=>{
    const w=text[(i+1)%text.length],e=way*(q[axis]-limit),f=way*(w[axis]-limit)
    part[+(e>1e-6)].push(q)
    if(e*f<-1e-9){
     const c=q.map((g,j)=>g+(w[j]-g)*e/(e-f))
     part[0].push(c);part[1].push(c)
    }
   })
   text=part[0]
   if(part[1].length>2)face([1,1,1],part[1].map(([t,h])=>p(t,h,.115)),part[1].map(()=>plain))
  }
  face([1,1,1],text.map(([t,h])=>p(t,h,.115)),text.map(print))
  const f=shape.map(([t,h])=>p(t,h,.115))
  for(let j=0;j<f.length;j++){
   const k=(j+1)%f.length
   face(white,[f[j],f[k],p(...shape[k],-.115),p(...shape[j],-.115)])
  }
  face(white,shape.map(([t,h])=>p(t,h,-.115)))
 }
 // 芝に立つ白い立て札。文面は判読できず、紙面だけを残す。
 for(const {x,z,y,face:[m,n]} of stakes){
  const [u,v]=local(x,z),a=S*m+C*n,d=-C*m+S*n
  tube(coal,u,y,v,.15,.035,.13);tube(white,u,y+.03,v,.011,.6)
  const p=(t,h,r)=>[u-d*t+a*r,y+h,v+a*t+d*r],edge=[[-.14,.6],[.14,.6],[.14,.88],[-.14,.88]]
  face([.93,.94,.95],edge.map(([t,h])=>p(t,h,.012)))
  face(white,edge.map(([t,h])=>p(t,h,-.012)))
 }
}

// くじの透明球は独立した曲面。奥の棚・白いカプセルを先に描き、照明の細い映り込みだけを重ねる。
function globe(shell,light){
 const geometry=new T.SphereGeometry(.7,32,18)
 geometry.translate(...world(-.15,1.959,10.28))
 const material=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:vert,transparent:true,depthWrite:false,
  fragmentShader:varying+air+`
  uniform float captureFloor;
  void main(){
   if(P.y<captureFloor)discard;
   vec3 n=normalize(toolNormal);
   vec3 eye=normalize(cameraPosition-P);
   vec3 reflected=reflect(-eye,n);
   float edge=pow(1.-sat(dot(eye,n)),2.77);
   float slots=smoothstep(.968,.998,cos(11.*reflected.z+5.*reflected.x));
   float lamp=pow(sat(dot(reflected,normalize(vec3(.5,.82,.15)))),72.);
   float highlight=slots*smoothstep(.73,.83,reflected.y);
   gl_FragColor=vec4(haze(vec3(.73,.796,.854)+lamp+.71*highlight,P),min(.92,.046+.58*edge+.73*lamp+.44*highlight));
  }`})
 const glass=new T.Mesh(geometry,material)
 glass.name='E08 くじの透明球';glass.userData.group=46
 attachDetail(shell,glass)
 return glass
}

// 受け渡し通路で棚の実体を指したときだけ1個を取り出す。壁越し・別フロアからの選択を防ぐ。
function handset(shell,light,shelf,stock){
 const b=batch(shell,light,'手元のタマゴ',null)
 b.orb([1,1,1],0,0,0,.073,.096,20)
 b.rod([.47,.455,.445],[0,-.099,0],[0,-.068,0],.047,.073,20)
 b.rod([.49,.475,.465],[0,-.068,0],[0,-.018,0],.073,.079,20)
 for(const side of [-1,1])b.rod(silver,[side*.059,-.073,0],[side*.093,-.03,.058],.007)
 const hand=b.finish()
 hand.geometry.translate(-X,0,-Z);hand.visible=false
 const colors=hand.geometry.attributes.color,original=colors.array.slice(),index=shelf.geometry.index
 const ray=new T.Raycaster(),direction=new T.Vector3()
 let picked,copy,camera
 function giveBack(){
  if(!picked)return
  index.array.set(copy,picked.start);index.needsUpdate=true
  picked=copy=camera=null;hand.visible=false
 }
 function take(cam,pointer){
  const p=cam.position,[u,v]=local(p.x,p.z)
  if(p.y>2.23||u<5.82||u>7.54||v<5.35||v>11.77||picked||!shelf.visible)return false
  ray.setFromCamera(pointer,cam);ray.far=1.92
  const hit=ray.intersectObject(shelf,false)[0]
  if(!hit)return false
  const item=stock.find(o=>hit.faceIndex*3>=o.start&&hit.faceIndex*3<o.end)
  if(!item)return false
  picked=item;camera=cam
  copy=index.array.slice(item.start,item.end)
  index.array.fill(copy[0],item.start,item.end);index.needsUpdate=true
  for(let i=0;i<colors.count;i++){
   if(original[i*3]>.5)colors.setXYZ(i,...mul(item.color,original[i*3]))
  }
  colors.needsUpdate=true
  return true
 }
 function move(u,v,y){
  if(!picked)return
  if(y>7.01||y<1.34||u< -3&&y<2.3&&v>=4.8||v>13.72||!Number.isFinite(level(u,v,y))){
   giveBack();return
  }
  camera.getWorldDirection(direction)
  const length=Math.hypot(direction.x,direction.z)||1
  const dx=direction.x/length,dz=direction.z/length,p=camera.position
  const x=p.x+.358*dx-.128*dz,z=p.z+.358*dz+.128*dx
  hand.visible=Number.isFinite(electricityFloor(x,z,p.y))
  hand.position.set(x,y-.356,z)
  hand.rotation.y=Math.atan2(-dx,-dz)
 }
 return {take,move}
}

export function electricityVisit(meshes,light,shell,renderer){
 const base=meshes.find(m=>m.userData.label==='3-46-0')
 const bare=meshes.find(m=>m.userData.label===''&&m.userData.group===46&&m.geometry.index?.count>=8*3)
 if(!bare||!base)return
 const i=bare.geometry.index.count/3,j=base.geometry.index.count/3
 // 既存の柱と実測屋根は残し、待機列を塞ぐ仮の立ち上がりと低い天井だけを開放。
 // 入口の前に浮いて残る計測面（29029と29035〜29040）も、実写には無いので同じ条件で外す。
 const cut=[[bare,i-8,i-7],[bare,i-4,i-1],[base,j-609,j-599],[base,j-18,j-1],[base,j-31,j-31],[base,j-25,j-20]]
 for(const [m,a,b] of cut){
  const {index,attributes:{position:p}}=m.geometry
  for(let j=a*3;j<=b*3+2;j++){
   const i=index.getX(j),x=p.getX(i),z=p.getZ(i)
   if(m.geometry.attributes.venue.getX(i)!==100||x<351.4||x>365.4||z< -24.12||z>3.84||p.getY(i)>3.2)return
  }
 }
 for(const [m,a,b] of cut){
  const i=m.geometry.index
  for(let k=3*a;k<=3*b;k+=3)i.array[k+1]=i.array[k+2]=i.array[k]
  i.needsUpdate=true
 }
 let parts,device
 meshes.electricityView=p=>{
  const [u,v]=local(p.x,p.z),distance=Math.hypot(u,v,p.y-3)
  if(distance>(parts?63:56)){
   if(parts){releaseChildren(shell,renderer);parts=device=meshes.electricityTake=null}
   return
  }
  if(!parts){
   const {map,rect}=artwork(),stock=[]
   const build=(name,fn)=>{
    const b=batch(shell,light,name,map)
    fn(b,rect,stock)
    return b.finish()
   }
   parts=[build('前庭と芝生',porch),build('展示室と階段',envelope),build('受け取りとプレショー',introduction),build('可能性エリア',possibility),build('輝きエリア',lights),build('返却・技術展示・売店',shop),globe(shell,light)]
   device=handset(shell,light,parts[2],stock)
   meshes.electricityTake=device.take
   parts[0].material.addEventListener('dispose',()=>{map.dispose();map.image.width=map.image.height=1})
  }
  device.move(u,v,p.y)
   const inside=u*u/27.8**2+v*v/20.3**2<1&&p.y<15,front=v>9&&Math.abs(u)<25&&p.y<7
  parts[1].visible=inside||front||v>9
  parts[2].visible=parts[5].visible=(inside||front||v>9)&&p.y<5.12
  parts[6].visible=parts[5].visible
  parts[3].visible=inside&&(p.y>2.01||u>13||u< -9)
  // 白い展示室からは引戸を見通す範囲だけ。下り口の踊り場では床への投影を行わない。
  parts[4].visible=parts[3].visible&&(u< -7.55||u<STAGE&&Math.abs(v)<FOYER)&&
   !(u> -13.65&&u< -10.55&&v>3.13)
 }
}
