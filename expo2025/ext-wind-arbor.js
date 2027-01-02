// 風の広場の食事場所にある木の格子の棟。縦板の物置、斜めの柱、冠のような小割材、つる草の仕切りと植木箱、木の床。
// 平面は大阪市の2025年の空中写真、形は協会の360度実写 302〜304番、306-2・3、307-3 から。平面の誤差は0.4m、高さの誤差は0.2m前後。
// 小割材と葉の1本ごとの位置は近似。つる草の種類、棟の名前、物置の中は確かめていない。
import * as T from './lib/three.module.min.js'
import {cedarGrain} from './ext-common-p-bench.js'
const {hypot,sin,cos,PI,floor,min,max,abs}=Math
const O=[-693.8,-501.2]
// 上の環の角。北西から時計回り。
const ring=[[-697.3,-503.8],[-693.3,-504.9],[-691,-503.7],[-690,-499.5],[-695,-497.4],[-697,-500.6]].map(([x,z])=>[x-O[0],z-O[1]])
const deck=[[-697.6,-503.9],[-694.2,-504.9],[-690.8,-503.7],[-689.2,-499.2],[-690.3,-497.9],[-695.2,-496.7],[-697.2,-499]].map(([x,z])=>[x-O[0],z-O[1]])
const shed=[[-690.6,-503.3],[-690.7,-504.7],[-693.4,-505.8],[-694.3,-504.7]].map(([x,z])=>[x-O[0],z-O[1]])
const walls=[[[1.65,-1.75],[2.0,.35]],[[1.55,1.0],[-.5,2.35]]]
const holes=[[-.7,-2.3,.55,1],[1.4,-1.2,.6,.75],[2.8,-.8,.25,.8],[-1.6,.2,.6,.6],[.5,1.1,.4,.5]]
const deckTop=.15,low=2.6,high=2.92,crown=3.12
function random(seed){let s=seed>>>0;return ()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
function timber(){
  const P=[],N=[],G=[],S=[],C=[],I=[];let count=0
  const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),W=new T.Vector3(),H=new T.Vector3(),q=new T.Vector3()
  // a から b への角材。w は side 方向の幅、t は残りの厚み。木目の座標を面ごとに渡す。
  function bar(a,b,w,t,side,tone=1){
    A.fromArray(a);B.fromArray(b);D.subVectors(B,A);const l=D.length();D.normalize()
    W.fromArray(side).addScaledVector(D,-D.dot(W.fromArray(side))).normalize();H.crossVectors(D,W)
    const seed=count++*1.37%97,face=(n,u,v)=>{
      const o=P.length/3
      for(const [i,j]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const g=[n[0]+u[0]*i+v[0]*j,n[1]+u[1]*i+v[1]*j,n[2]+u[2]*i+v[2]*j]
        q.copy(A).addScaledVector(D,(g[0]+1)*l/2).addScaledVector(W,g[1]*w/2).addScaledVector(H,g[2]*t/2)
        P.push(q.x,q.y,q.z);G.push(g[0]*l/2,g[1]*w/2,g[2]*t/2);S.push(seed);C.push(tone,tone,tone)
        const f=[0,1,2].map(k=>D.getComponent(k)*n[0]+W.getComponent(k)*n[1]+H.getComponent(k)*n[2]);N.push(...f)
      }
      I.push(o,o+1,o+2,o,o+2,o+3)
    }
    const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],m=v=>v.map(k=>-k)
    face(X,Y,Z);face(m(X),Z,Y);face(Y,Z,X);face(m(Y),X,Z);face(Z,X,Y);face(m(Z),Y,X)
  }
  function mesh(material,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(S.length*2),2));g.setAttribute('timberAt',new T.Float32BufferAttribute(G,3));g.setAttribute('timberSeed',new T.Float32BufferAttribute(S,1))
    g.setIndex(I);g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;return m
  }
  return {bar,mesh}
}
function look(light){
  const m=light.material(5,null,[1,1,1],true)
  m.vertexShader=m.vertexShader.replace('void main(){',`attribute vec3 timberAt;attribute float timberSeed;varying vec3 vTimber;flat varying float vSeed;
void main(){`).replace('  U=uv;','  U=uv;vTimber=timberAt;vSeed=timberSeed;')
  m.fragmentShader=m.fragmentShader.replace('void main(){',`varying vec3 vTimber;flat varying float vSeed;
${cedarGrain}void main(){`).replace('if(U.x>8.){',`
    vec3 timberN=abs(normalize(cross(dFdx(vTimber),dFdy(vTimber))));
    float timberPx=max(length(dFdx(vTimber)),length(dFdy(vTimber)));
    // 306-2・303番の日中の色。長椅子より赤みの残る、塗装した杉。
    base=cedar(vTimber,vSeed,timberN,timberPx)*col*vec3(.90,.785,.71)*(.90+.22*pHash(vSeed+3.7));
    gloss=.035;
    if(U.x>8.){`)
  return m
}
function build(fine){
  const k=timber(),r=random(4501),up=[0,1,0]
  const edge=(p,i)=>[p[i],p[(i+1)%p.length]],mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  // 床。14cm幅の板を棟の長手に張り、縁を回す。
  const plank=fine?.14:.42
  for(let z=-4;z<5;z+=plank){
    const hit=[];deck.forEach((p,i)=>{const q=deck[(i+1)%deck.length];if(p[1]>z!==q[1]>z)hit.push(p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))})
    if(hit.length>1)k.bar([min(...hit),deckTop-.02,z],[max(...hit),deckTop-.02,z],plank-.006,.04,[0,0,1],.92)
  }
  deck.forEach((_,i)=>{const [a,b]=edge(deck,i);k.bar([a[0],deckTop/2,a[1]],[b[0],deckTop/2,b[1]],deckTop,.045,up,.9)})
  // 柱は足元が内側、頭が外へ開く。上下二段の梁を回す。
  ring.forEach((p,i)=>{
    const foot=[p[0]*.90,p[1]*.90]
    if(i!==1)k.bar([foot[0],deckTop,foot[1]],[p[0],high,p[1]],.15,.15,[p[1],0,-p[0]])
    const [a,b]=edge(ring,i),A=a.map(v=>v*.97),B=b.map(v=>v*.97)
    k.bar([a[0],(high+crown)/2,a[1]],[b[0],(high+crown)/2,b[1]],crown-high+.1,.12,up);k.bar([A[0],low,A[1]],[B[0],low,B[1]],.12,.10,up)
    // 冠。小割材を外側へ少し倒し、左右ばらばらに傾ける。
    const l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=floor(l/(fine?.27:.40))
    for(let j=0;j<n;j++){
      const [x,z]=mid(a,b,(j+.5+.5*(r()-.5))/n),h=.55+.75*r(),t=(r()-.5)*(r()<.3?1.5:.55)*h,o=.09*h,m=hypot(x,z)
      k.bar([x,high+.02,z],[x+u[0]*t+x/m*o,crown+h,z+u[1]*t+z/m*o],.085,.04,[u[0],0,u[1]],.96+.1*r())
    }
  })
  // 東の角の、ひときわ高い一本。
  const tall=ring[3];k.bar([tall[0],high,tall[1]],[tall[0],5.05,tall[1]],.13,.13,[1,0,0]);k.bar([tall[0],5.05,tall[1]],[tall[0],5.17,tall[1]],.21,.21,[1,0,0])
  // 屋根の板。空中写真の暗い5か所は穴のまま残す。
  const pitch=fine?.17:.34
  for(let z=-3.7;z<3.8;z+=pitch){
    const hit=[];ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];if(p[1]>z!==q[1]>z)hit.push(p[0]+(q[0]-p[0])*(z-p[1])/(q[1]-p[1]))})
    if(hit.length<2)continue
    let from=min(...hit);const to=max(...hit),cut=holes.filter(h=>abs(z-h[1])<h[3]).map(h=>{const w=h[2]*Math.sqrt(1-((z-h[1])/h[3])**2);return [h[0]-w,h[0]+w]}).sort((a,b)=>a[0]-b[0])
    for(const [a,b]of [...cut,[to,to]]){if(a-from>.12)k.bar([from,crown+.02,z],[min(a,to),crown+.02,z],pitch*.62,.045,[0,0,1],.95);from=max(from,b)}
  }
  // 物置。外の3面に縦板。扉のある北東の面は上が少し低い。
  for(let i=0;i<3;i++){
    const [a,b]=edge(shed,i),l=hypot(b[0]-a[0],b[1]-a[1]),n=max(3,Math.round(l/(fine?.135:.27))),top=i===1?2.95:3.3,u=[(b[0]-a[0])/l,(b[1]-a[1])/l]
    for(let j=0;j<n;j++){const [x,z]=mid(a,b,(j+.5)/n);k.bar([x,.02,z],[x,top-.012*r(),z],l/n-.012,.03,[u[0],0,u[1]],.93+.12*r())}
    if(i===2){const c=mid(a,b,.5),o=[c[0]*1.02,c[1]*1.02];k.bar([o[0]-u[0]*.05,1.05,o[1]-u[1]*.05],[o[0]+u[0]*.05,1.05,o[1]+u[1]*.05],.03,.05,up,.5)}
    k.bar([a[0]*.97,top-.35,a[1]*.97],[b[0]*.97,top-.35,b[1]*.97],.09,.05,up,.7);k.bar([a[0]*.97,.4,a[1]*.97],[b[0]*.97,.4,b[1]*.97],.09,.05,up,.7)
  }
  // 植木箱と、その内側の長い腰掛け。
  for(const [a,b]of walls){
    const l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[u[1],-u[0]],d=.24
    for(const s of [-1,1])for(let j=0;j<4;j++){const y=deckTop+.075+.148*j;k.bar([a[0]+n[0]*d*s,y,a[1]+n[1]*d*s],[b[0]+n[0]*d*s,y,b[1]+n[1]*d*s],.14,.035,up)}
    for(const e of [a,b])for(let j=0;j<4;j++){const y=deckTop+.075+.148*j;k.bar([e[0]-n[0]*d,y,e[1]-n[1]*d],[e[0]+n[0]*d,y,e[1]+n[1]*d],.14,.035,up)}
    k.bar([a[0]*.98,deckTop+.5,a[1]*.98],[b[0]*.98,deckTop+.5,b[1]*.98],.42,.06,[n[0],0,n[1]],.32)
  }
  return k
}
// つる草。仕切りの面と屋根の縁に、羽のように並ぶ小葉を散らす。
function vines(fine){
  const r=random(4502),P=[],N=[],C=[],J=[],tones=[[.34,.46,.13],[.46,.58,.17],[.58,.66,.21],[.28,.39,.13]]
  const leaf=(x,y,z,s,nx,nz)=>{
    const a=r()*6.283,c=cos(a),d=sin(a),t=tones[floor(r()*4)],g=.75+.5*r(),e=-.35-.4*r(),w=s*.32
    const tip=[x+c*s,y+e*s,z+d*s],L=[x+c*s*.45-d*w,y+.05*s,z+d*s*.45+c*w],R=[x+c*s*.45+d*w,y+.05*s,z+d*s*.45-c*w]
    const o=P.length/3;J.push(o,o+1,o+2,o,o+2,o+3)
    for(const v of [[x,y,z],L,tip,R]){P.push(...v);N.push(nx*.5+c*.2,.75,nz*.5+d*.2);C.push(t[0]*g,t[1]*g,t[2]*g)}
  }
  const dense=fine?1:.4,size=fine?.13:.21
  for(const [a,b]of walls){
    const l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l]
    for(let i=0;i<900*l*dense;i++){const t=r(),y=.78+2.2*r()**.72,o=(r()-.5)*.34,s=size*(.7+.6*r());leaf(a[0]+(b[0]-a[0])*t+n[0]*o,y,a[1]+(b[1]-a[1])*t+n[1]*o,s,n[0]*Math.sign(o),n[1]*Math.sign(o))}
  }
  ring.forEach((p,i)=>{
    const q=ring[(i+1)%6],l=hypot(q[0]-p[0],q[1]-p[1]),thick=[.7,1,1,.75,.35,.5][i]
    for(let j=0;j<900*l*dense*thick;j++){
      const t=r(),lump=.5+.5*sin(t*l*2.1+i*1.7),k=1.10-.36*r();if(r()>.45+.55*lump)continue
      leaf((p[0]+(q[0]-p[0])*t)*k,crown-.16+(.16+.5*lump)*r()+(r()<.2?-.42*r()*lump:0),(p[1]+(q[1]-p[1])*t)*k,size*(.7+.6*r()),0,0)
    }
  })
  const g=new T.BufferGeometry()
  // 頂点を4つずつ共有し、向きと色は1バイトの型にして、メモリを抑える。
  const small=(v,Kind,k)=>{const a=new Kind(v.length/3*4);for(let i=0;i<v.length/3;i++)for(let j=0;j<3;j++)a[i*4+j]=Math.round(Math.max(-1,Math.min(1,v[i*3+j]))*k);return new T.BufferAttribute(a,4,true)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',small(N,Int8Array,127));g.setAttribute('color',small(C,Uint8Array,255))
  g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(P.length/3*4),4));g.setIndex(J);g.computeBoundingSphere();return g
}
export function windArbor(scene,light,mobile){
  const root=new T.Group(),wood=look(light),green=light.material(5,null,[1,1,1],true);green.side=T.DoubleSide
  root.name='風の広場の木の格子の棟';root.position.set(O[0],0,O[1]);scene.add(root)
  // 近くの細かい形は、初めて近づいた時に作る。
  const pair=[],make=fine=>{
    const g=new T.Group(),v=new T.Mesh(vines(fine&&!mobile),green);v.name='つる草'
    g.add(build(fine).mesh(wood,fine?'木組み':'木組み・遠景'),v);g.visible=!fine;root.add(g);pair[+!fine]=g
  }
  make(false)
  return {update(p){
    const d=hypot(p.x-O[0],p.z-O[1],p.y),near=d<(mobile?16:34)
    root.visible=d<(mobile?140:320);if(near&&!pair[0])make(true);if(pair[0])pair[0].visible=near;pair[1].visible=!near
  }}
}
const at=p=>[p[0]+O[0],p[1]+O[1]]
export const arborBlocks=[{points:[...shed,shed[0]].map(at),h:3.3},...walls.map(w=>({points:w.map(at),h:2.9})),...ring.filter((_,i)=>i!==1).map(p=>{const q=at([p[0]*.9,p[1]*.9]);return {points:[q,[q[0]+.01,q[1]]],h:2.9}})]
