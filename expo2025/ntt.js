import {record,within} from './ext-l-ink.js'
// NTTパビリオン E03。座標は各分棟の芯を基準にする。
import {nttSurvey} from './ext-common-s-ntt.js'
import * as T from './lib/three.module.min.js'
import {nttEntrance} from './ext-i-ntt-entrance.js'
import {unpack} from './data.js'
import {pane} from './reflecting-pane.js'
import {contacts} from './contacts.js'
import {fixedPrint} from './static-memory.js'
import {air,shade,vert,varying,wrap} from './light.js'

const V=(...p)=>new T.Vector3(...p),tau=Math.PI*2
const steel=0xcccac6,white=0xebeae5,wire=0x9d9b99
function split(meshes){
  for(const m of meshes){
    if(m.userData.group!==0)continue
    const g=m.geometry,v=g.attributes.venue.array,I=g.index.array,keep=[]
    for(let i=0;i<I.length;i+=3)
      if(v[I[i]]!==96||v[I[i+1]]!==96||v[I[i+2]]!==96)keep.push(I[i],I[i+1],I[i+2])
    if(keep.length!==I.length)g.setIndex(keep)
  }
}
function batch(){
  const xyz=[],rgb=[],uv=[],ids=[]
  function pt(p,c,u=0,v=0){
    rgb.push(c>>16&255,c>>8&255,c&255)
    uv.push(u,v)
    return xyz.push(p.x,p.y,p.z)/3-1
  }
  function face(a,b,c,d){
    ids.push(a,b,c,a,c,d)
  }
  function quad(a,b,c,d,col,key=0){
    face(pt(a,col,key),pt(b,col,key),pt(c,col,key),pt(d,col,key))
  }
  function bar(a,b,r,color=steel,n=6){
    const axis=b.clone().sub(a).normalize()
    const u=V(0,Math.abs(axis.y)>.94?0:1,Math.abs(axis.y)>.94?1:0).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const j=xyz.length/3
    for(let i=0;i<n;i++){
      const d=u.clone().multiplyScalar(r*Math.cos(i*tau/n)).addScaledVector(v,r*Math.sin(i*tau/n))
      pt(a.clone().add(d),color)
      pt(b.clone().add(d),color)
      const p=j+2*i,q=j+2*((i+1)%n)
      face(p,q,q+1,p+1)
      if(i>0&&i<n-1)ids.push(j,q,p,j+1,p+1,q+1)
    }
  }
  function finish(group,mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(ids)
    if(mat.userData.tubes)g.computeVertexNormals()
    g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.name=name
    group.add(m)
    return m
  }
  return {pt,face,bar,quad,ids,finish}
}
export function wing(desc,index){
  const [x,z,degree,ox,oz,h,H]=desc
  const a=degree*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  function space(u,y,v){
    return V(x+(u+ox)*c-(v+oz)*s,y,z+(u+ox)*s+(v+oz)*c)
  }
  // 正面、右、背面、左の順。wは正面から見た横方向、dは外向き。
  function panel(f){
    // 4は正面と右の間を斜めに切る角。上空の写真では、幕が正面の端から角の半分まで回り込む。
    if(f===4){
      const A=panel(0),B=panel(1),a=A.edge(9),b=B.edge(-9),L=Math.hypot(b.x-a.x,b.z-a.z),X=(b.x-a.x)/L,Z=(b.z-a.z)/L
      const pos=(w,y,d=0)=>V(a.x+X*w-Z*d,y,a.z+Z*w+X*d),out=(a.x-x)*-Z+(a.z-z)*X>0?1:-1
      const high=w=>a.y+(b.y-a.y)*w/L
      const turn=(w,y,d=0)=>pos(w,y,d*out)
      return {pos:turn,profile:()=>0,high,edge:(w,y=high(w))=>turn(w,y,0)}
    }
    const l=[1,0,-1,0][f],r=[0,1,0,-1][f]
    const pos=(w,y,d=h)=>space(w*l+r*d,y,d*l-r*w)
    const extent=index===1?(f<2?13.26:11.79):0
    // C棟の2面は別々に補正。0.5mごとに計測した奥行きの中央値で折れを合わせる。
    const profile=w=>extent||10.88+Math.abs(w)*.16+(index===2?(f===1?.058+.019*w:f===0?.014+.016*w:0):0)
    const high=w=>index===1?10.79:(index===0?7.92:5.59)+Math.abs(w)*(index===0?.061:.095)
    const edge=(w,y=high(w))=>pos(w,y,profile(w))
    return {pos,profile,high,edge}
  }
  function coords(X,Z){
    return [(X-x)*c+(Z-z)*s-ox,(Z-z)*c-(X-x)*s-oz]
  }
  return {space,h,H,panel,index,coords}
}

function structure(o,plain,detail,signs,rig){
  const {space:p,h,H,panel,index:j}=o
  plain.quad(p(-h,H,-h),p(-h,H,h),p(h,H,h),p(h,H,-h),0xdeddd7)
  crown(o,plain,detail)
  if(j===2)nttEntrance(o,plain,detail,signs,l=>{const v=l.map(q=>q.map(([x,y])=>new T.Vector2(x,y)));return T.ShapeUtils.triangulateShape(v[0],v.slice(1))},chiffon)
  const ends=[]
  for(let f=0;f<4;f++){
    const {pos,edge}=panel(f)
    plain.quad(pos(-h,0),pos(h,0),pos(h,H),pos(-h,H),0xe2e0da)
    const side=j===1?[-11.79,13.26]:[-9,9]
    if(j===1&&(f===1||f===2)){side[0]=-13.26;side[1]=11.79}
    const N=j===1?9:6
    const nodes=[]
    for(let i=0;i<=N;i++){
      const w=T.MathUtils.lerp(side[0],side[1],i/N)
      const a=pos(-h+h*2*i/N,H),b=edge(w)
      nodes.push([a,b])
      plain.bar(a,b,.054,white,8)
      if(j!==1||i!==N)plain.bar(b,edge(w,0),.012,wire,5)
      if(i>0){
        const [u,v]=nodes[i-1]
        plain.bar(u,a,.048,steel)
        plain.bar(v,b,.039,steel)
        plain.bar(a,v,.018,wire,5)
        plain.bar(u,b,.018,wire,5)
        const mid=u.clone().lerp(a,.5)
        detail.bar(mid.clone().add(V(0,-.24,0)),mid,.023)
      }
    }
    ends.push([nodes[0][1],nodes[N][1]])
    if(j===0&&f===3){
      lettering(pos,detail,signs)
      // 西面。近接映像で看板の上に見える格子と点群の約86cm間隔の縦材。
      detail.quad(pos(3.43,2.93,8.046),pos(7.76,2.93,8.046),pos(7.76,H,8.046),pos(3.43,H,8.046),0x615e61)
      for(let q=0;q<=25;q++){
        const x=3.43+4.33*q/25
        detail.bar(pos(x,2.93,8.068),pos(x,H,8.068),q%5?.007:.024,steel,5)
      }
      for(let q=0;q<=22;q++){
        const y=2.93+(H-2.93)*q/22
        detail.bar(pos(3.43,y,8.072),pos(7.76,y,8.072),.009,white,5)
      }
    }
  }
  if(j!==1)for(let i=0;i<4;i++){
    const [a,b]=[ends[i][1],ends[(i+1)%4][0]]
    const tip=panel(i).pos(h,H)
    const mid=a.clone().lerp(b,.5)
    plain.bar(a,b,.029,wire)
    plain.bar(mid,tip,.04,white)
    for(const t of [.33,.67]){
      const b=a.clone().lerp(ends[(i+1)%4][0],t)
      const foot=V(b.x,0,b.z)
      detail.bar(b,foot,.009,wire,4)
      if(j===0&&i===3){
        detail.bar(foot,V(b.x,.014,b.z),.071,steel,12)
        const pool=V(b.x,.36,b.z).toArray()
        rig.line(pool,pool,[.98,1.82,2.28],1.13,.36,1)
      }
    }
  }
}
// 屋根の縁。白い膜の立ち上がり（高さ1.0m、厚さ0.43m）の内側に、膜の屋根が一段低く入る。縁に沿って灯具が並び、管でつながる。
// 設計者側の上空の写真（2024年12月〜2025年3月）の撮影位置を、幕の角と棟の角8点から解いて測った。灯具の間隔は約2.4m。
// 北の棟は写真で縁の一部しか見えず、灯具は同じ間隔とみなした（推定）。
export const RIM=1,lampsAt=h=>h<9?[-6.1,-3.66,-1.22,1.22,3.66,6.1]:[-3,-2,-1,0,1,2,3].map(k=>k*(h-.53)/4)
function crown(o,plain,detail){
  const {h,H}=o,top=H+RIM,i=h-.43,m=h-.53,wall=0xe2e0da,grey=0x8f9194,dark=0x55585c
  const lamp=(at,w)=>{
    plain.bar(at(w,H,m),at(w,top+.78,m),.055,grey,4)
    const box=(a,b,y0,y1,d0,d1,c)=>{
      detail.quad(at(a,y0,d1),at(b,y0,d1),at(b,y1,d1),at(a,y1,d1),c)
      detail.quad(at(b,y0,d0),at(a,y0,d0),at(a,y1,d0),at(b,y1,d0),c)
      detail.quad(at(b,y0,d1),at(b,y0,d0),at(b,y1,d0),at(b,y1,d1),c)
      detail.quad(at(a,y0,d0),at(a,y0,d1),at(a,y1,d1),at(a,y1,d0),c)
      detail.quad(at(a,y1,d1),at(b,y1,d1),at(b,y1,d0),at(a,y1,d0),c)
    }
    box(w-.17,w+.17,top+.76,top+1,m-.13,m+.13,grey)
    for(let k=0;k<3;k++)box(w-.13,w+.13,top+.50+k*.08,top+.535+k*.08,m+.05,m+.2,dark)
  }
  for(let f=0;f<4;f++){
    const at=o.panel(f).pos
    plain.quad(at(-h,H,h),at(h,H,h),at(h,top,h),at(-h,top,h),wall)
    plain.quad(at(-h,top,h),at(h,top,h),at(i,top,i),at(-i,top,i),0xe8e7e2)
    plain.quad(at(i,H,i),at(-i,H,i),at(-i,top,i),at(i,top,i),wall)
    // 立ち上がりの膜を受ける縦の骨
    for(let k=0;k<=6;k++)detail.bar(at(-h+h*k/3,H,h+.004),at(-h+h*k/3,top,h+.004),.016,0xf2f1ed,4)
    plain.bar(at(-m,top+.68,m),at(m,top+.68,m),.024,grey,5)
    for(const w of lampsAt(h))lamp(at,w)
    lamp(at,m)
  }
}
function lettering(pos,detail,letters){
  let at=4.21
  const k=.00155
  for(const [width,loops] of letters){
    if(loops.length){
      const profiles=loops.map(loop=>loop.map(([x,y])=>new T.Vector2(x,y)))
      const tri=T.ShapeUtils.triangulateShape(profiles[0],profiles.slice(1))
      const pts=profiles.flat().map(p=>detail.pt(pos(at+p.x*k,1.985-p.y*k,8.012),0x38363a))
      for(const [a,b,c] of tri)detail.ids.push(pts[a],pts[b],pts[c])
    }
    at+=k*(width+38)
  }
  // 入口脇にある4つの傾いた小片。案内映像の表示器は含めない。
  for(const [x,y,t] of [[0,0,.17],[.218,0,-.28],[.045,-.219,-.43],[.281,-.208,.45]]){
    const q=(a,b)=>pos(at+.24+x+a*Math.cos(t)-b*Math.sin(t),1.994+y+b*Math.cos(t)+a*Math.sin(t),8.016)
    detail.quad(q(-.072,-.085),q(.072,-.085),q(.072,.085),q(-.072,.085),0x39373b)
  }
}

// 内側の色の幕。計測区画ごとに卓越した色群と張り出しを用いて折れを作る。
// 設計者の施工写真と会期中に結んだ布の近景を31群に分けた見かけの色。製品色番ではない。
const chiffon=[0xf1e9ea,0xe5d5cd,0xdbc6cb,0xc5989c,0xebb5bb,0xb27b77,0xe7b9a2,0xcf9787,0xd8909b,0xb06374,0xb36b59,0xd5787d,0xb84c6d,0xbd5253,0xbcaba2,0xebd9b7,0xb69172,0xd2b48b,0xf1d89e,0xb3b187,0xc7895b,0xf0cc6e,0xbe9f5e,0xb9d991,0xb07c8f,0xe1aed1,0xbe88c0,0xe080bc,0xc55eb8,0xa8cdc4,0xa2a1b5]
function ribbonNoise(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
}
// 薄布の下に透ける別の端布と曲がり。長さ約2.5m分を1枚に描く。
function ribbonSurface(){
  const cvs=document.createElement('canvas'),r=ribbonNoise(743)
  const n=768;cvs.width=cvs.height=n
  const ctx=cvs.getContext('2d')
  ctx.fillStyle='#ddd5cc';ctx.fillRect(0,0,n,n)
  for(let i=0;i<1568;i++){
    const x=n*r(),y=n*r(),h=21+70*r(),w=3+r()*14,t=(r()-.45)*.98
    const skew=(r()-.5)*w,curve=(r()-.5)*w*1.92
    const color=chiffon[r()<.245?0:Math.floor(r()*chiffon.length)]
    const raw='#'+color.toString(16).padStart(6,'0')
    const alpha=.37+.4*r()
    const edge=Math.abs(t*h)+w*2.6
    function strip(x,y){
      ctx.setTransform(1,-t,t,1,x,y)
      ctx.globalAlpha=alpha;ctx.fillStyle=raw
      ctx.beginPath();ctx.moveTo(0,0)
      ctx.bezierCurveTo(-w,h*.32,curve,h*.54,skew-w*.64,h)
      ctx.lineTo(skew+w*.32,h*.93)
      ctx.bezierCurveTo(curve+w*.56,h*.62,.023*w,h*.37,w*.55,0)
      ctx.closePath();ctx.fill()
      ctx.globalAlpha=.16;ctx.lineWidth=.8+rBase
      ctx.strokeStyle='#634a4c';ctx.stroke()
      ctx.beginPath();ctx.moveTo(0,0)
      ctx.bezierCurveTo(-w*.7,h*.36,curve+w*.39,h*.56,skew-w*.28,h*.97)
      ctx.lineWidth=.8+rBase*1.91;ctx.globalAlpha=.39
      ctx.strokeStyle='#fffafa';ctx.stroke()
    }
    const rBase=r()
    for(let u=x+edge>n?-1:0;u<=(x<edge?1:0);u++)
      for(let v=y+h+edge>n?-1:0;v<=(y<edge?1:0);v++)strip(x+n*u,y+n*v)
  }
  const map=new T.CanvasTexture(cvs)
  map.anisotropy=8
  map.wrapS=map.wrapT=T.RepeatWrapping
  fixedPrint(map)
  return map
}
function fibres(o,layer,fabric,lamps,rig,reduced){
  const [,f,cols,rows,shares,depth]=layer
  const {pos}=o.panel(f),{h,H}=o
  // ZONE2 の南面。入口にある二組の開き戸と重なる下端にはひだを張らない。
  // 常時使う粗い面と寄ったときの折りの両方を同じ境界で切る。
  const sill=(i,j)=>{
    if(o.index!==1||f!==0||.092+(H-.115)*j/rows>2.28)return false
    const w=-h+i*step
    return (w< -4.44&&w+step> -6.28)||(w< -2.12&&w+step> -4.06)
  }
  const palette=[[231,225,215],[223,169,149],[233,216,151],[216,167,180],[152,190,192],[185,177,194]]
  const step=2*h/cols
  const index=(i,j)=>Math.min(Math.max(i,0),cols-1)+cols*Math.min(Math.max(j,0),rows-1)
  const mix=weights=>{
    const rgb=[0,0,0]
    let sum=0
    for(let i=0;i<6;i++){
      const a=Math.pow(weights[i],1.02)
      sum+=a
      for(let j=0;j<3;j++)rgb[j]+=a*palette[i][j]
    }
    return sum===0?0xd5d1c8:rgb.reduce((v,n)=>256*v+Math.round(n/sum),0)
  }
  for(let i=0;i<cols;i++){
    let prev,coarse
    for(let j=0;j<=rows;j++){
      const a=index(i,j),b=index(i,j-1),c=index(i-1,j),d=index(i+1,j)
      const active=depth[a]>.0||depth[b]>.0
      if(!active||sill(i,j)){prev=coarse=null;continue}
      const y=.092+(H-.115)*j/rows
      const D=(depth[a]||depth[b])*.01
      const left=depth[c]*.01||D,right=depth[d]*.01||D
      const w=-h+i*step
      const color=mix(shares[a]),rim=mix(shares[c])
      const edge=fabric.pt(pos(w,y,h+(left+D)*.5-.046),rim,1,i)
      const crest=fabric.pt(pos(w+step*.5+(right-left)*.18,y,h+D+.036),color,1,i+.5)
      const tail=fabric.pt(pos(w+step,y,h+(right+D)*.5-.046),mix(shares[d]),1,i+1)
      if(prev&&depth[b]>0){
        fabric.face(prev[0],prev[1],crest,edge)
        fabric.face(prev[1],prev[2],tail,crest)
      }
      if(!coarse||j%2===0||j===rows||!depth[a]){
        if(coarse&&depth[b]>0)reduced.push(coarse[0],coarse[1],tail,coarse[0],tail,edge)
        coarse=[edge,tail]
      }
      prev=[edge,crest,tail]
    }
  }
  // 既存の色・張出しを保ちつつ上下に重なる端だけを立体化。隙間・開口内には結ばない。
  const random=ribbonNoise(16091+o.index*931+f*91)
  const groups=[[0],[1,2,3,4,5,6,7,8,9,10,11,12,13],[14,15,16,17,18,19,20,21,22,23],[24,25,26,27,28],[29],[30]]
  const spacing=(H-.115)/rows
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=index(i,j)
    // 観覧側から手が届く帯を高密度にし、上方は同じ織り目を残したまま突き出しを間引く。
    if(!depth[k]||random()>(j*spacing<1.95?.371:.104))continue
    const sharesAt=shares[k]
    let m=random()*sharesAt.reduce((x,y)=>x+y,0),tone=0
    while(tone<5&&m>=sharesAt[tone])m-=sharesAt[tone++]
    const choices=groups[tone]
    const ink=chiffon[random()<.28?0:choices[Math.floor(random()*choices.length)]]
    const mid=.34+.32*random(),w0=-h+step*i
    const y=.092+(j+.97)*spacing,len=spacing*(.52+random()*.43)
    const width=.024+.033*random(),sway=step*(random()-.5)*.36
    const offset=Math.max(depth[k],depth[index(i,j+1)])*.01+.041
    const twist=random()-.5,phase=.049+.036*random()
    if(sill(i,j))continue
    function knot(t,dx,v,g){
      const u=w0+mid*step+sway*t+dx*width
      return fabric.pt(pos(u,y-len*t,h+offset+v),ink,2+g,(u+h)/step)
    }
    const D=depth[index(i,j+1)]||depth[k]
    const left=depth[index(i-1,j+1)]||D,right=depth[index(i+1,j+1)]||D
    const top=fabric.pt(pos(w0+step*.5+(right-left)*.0018,.092+(j+1)*spacing,h+.01*D+.036),ink,2,i+.5)
    const a=knot(.38,-.58,phase*.66,.53),b=knot(.26,.37,phase*.49,.46)
    const ridge=knot(.61,.128*twist,phase*1.25,.73)
    const lo=knot(1,-.56,phase*(.75+twist),1),hi=knot(.86,.53,phase*(.56-twist),.91)
    fabric.ids.push(top,a,b,a,ridge,b,a,lo,ridge,lo,hi,ridge,ridge,hi,b)
  }
  rig.line(pos(-h,.18,h+.51).toArray(),pos(h,.18,h+.51).toArray(),[2.96,2.62,2.07],2.1,.54)
  lamps.bar(pos(-h,.054,h+.43),pos(h,.054,h+.43),.034,0x78766e)
  lamps.quad(pos(-h,.078,h+.411),pos(h,.078,h+.411),pos(h,.089,h+.459),pos(-h,.089,h+.459),0xf8ebcf,2)
}
// 幕の足元の植栽。点群が連続する区画だけに葉群を置く。
function border(o,[f,start,clusters],detail){
  const {pos,profile}=o.panel(f)
  for(const [a,b]of [[start,0],[0,9]]){
    const base=(w,d)=>pos(w,.028,profile(w)+d)
    detail.quad(base(a,.16),base(b,.16),base(b,1.15),base(a,1.15),0x40342c,-1)
    detail.bar(base(a,1.15),base(b,1.15),.021,0x594733,4)
  }
  for(const [u,v,x,z,h]of clusters){
    const p=pos((u+x)*.005,0,(v+z)*.005);nttSurvey.push([p.x,p.z,h*.01])
  }
}
export const spans=[
  // 棟、面、始端、終端、下端。幕が無い開口とワイヤーだけの側を残す。
  [0,0,-9,9,.285],[0,3,-4.5,9,.285],
  [1,0,-11.79,-4.72,.285],[1,0,-4.72,13.26,3.75],
  [1,1,-13.26,.32,3.75],
  [2,0,-9,-6.3,2.59],[2,0,-6.3,9,.285],[2,1,-9,8.82,.285],
  // 正面と右の間の角。幕は半分まで、残りは開いて中の色が見える。
  [0,4,0,2.23,.285],[2,4,0,2.23,.285]
]
// 幕は柱ごとの約0.9mで1枚。両端が柱から3.5cm離れ、その隙間から中の色が見える。角は約0.74m。
export const GAP=.035,bays=(f,wide)=>f>3?3:Math.round(wide/.90)
export function sheetGrid(o,span){
  const [j,f,start,end,low]=span,{edge,profile,high,pos}=o.panel(f)
  const wide=end-start,major=bays(f,wide),n=major*6,du=wide/n,bay=wide/major
  // 小片の横の端。柱のところに隙間を空け、残りを6等分する。
  const cut=(i,right)=>{const b=Math.floor(i/6);return start+b*bay+GAP+(bay-2*GAP)*(i-6*b+right)/6}
  const rows=Math.round((high(0)-low)/.18)
  const at=(w,i,d=0)=>pos(w,low+(high(w)-low)*i/rows,profile(w)+d)
  return {j,f,start,end,low,edge,profile,pos,wide,n,du,rows,at,major,cut}
}
function skin(o,span,far,frame,detail,rig){
  const {f,start,end,low,edge,profile,pos,wide,rows,at,major}=sheetGrid(o,span)
  if(low<1&&f<4)for(const w of start<0&&end>0?[start,0]:[start]){
    const a=w,b=w<0&&end>0?0:end
    const on=x=>pos(x,.21,profile(x)+.13).toArray()
    rig.line(on(a),on(b),[2.21,1.87,1.57],1.64,.41)
  }
  for(let i=0;i<=major;i++){
    const x=start+wide*i/major
    frame.bar(at(x,0),edge(x),.018,0xbebbb6,5)
    // 柱の先は幕の上へ約0.42m突き出る（実写148-2、158-3、設計者側の近接の写真）。
    detail.bar(edge(x),edge(x).add(V(0,.42,0)),.009,0xbebbb6,4)
    if(i>0){
      const l=start+wide*(i-1)/major
      frame.bar(edge(l),edge(x),.014,steel)
      frame.bar(at(l,0),at(x,0),.015,steel)
      if(low<1){
        detail.bar(edge(l,.051),edge(x,.051),.038,0x797774,5)
        const glow=(w,z)=>pos(w,.092,profile(w)+z)
        frame.quad(glow(l,.073),glow(x,.073),glow(x,.132),glow(l,.132),0xffedd3,2)
      }
      far.quad(at(l,0),at(x,0),at(x,rows),at(l,rows),0xbbbabc,3)
    }
  }
}
function fill(grid,pt,indices,dynamic,clips,first,last){
  const {j,f,start,rows,at,cut}=grid
  // 一辺をワイヤーにとめた銀色の小片。下の辺は外へ約2.5〜6.5cm浮く。下辺の頂点だけに追跡した差分を加える。
  for(let i=first;i<last;i++){
    const w=cut(i,0),r=cut(i,1)
    for(let k=0;k<rows;k++){
      const mid=(w+r)/2
      const y=at(mid,k+.5).y
      const a=pt(at(w,k+1),0xc0bfbc,.0,0)
      const b=pt(at(r,k+1),0xc0bfbc,1,0)
      // 一律の法線による帯状の反射を抑える。撮影時の折れは未詳。縁のずれは追跡した変位の規模内。
      const phase=13*i+17.3*k+22*f+2.3*j
      const curl=.008*Math.sin(phase*1.7),fall=.045+.020*Math.cos(phase*3.27)
      const c=pt(at(r,k+.033,fall+curl),0xb7b5b3,1,1)
      const d=pt(at(w,k+.033,fall-curl),0xb7b5b3,0,1)
      const e=pt(at(mid,k+.42,.012+fall*.54+curl*.6),0xbab8b5,.5,.52)
      indices(a,b,c,d,e)
      if(j||f)continue
      const sources=[]
      for(let q=0;q<clips.length;q++){
        const [[x0,x1,y0,y1],W,H]=clips[q],x=mid-start
        if(x<x0||x>=x1||y<y0||y>=y1)continue
        const ix=Math.floor((x-x0)*W/(x1-x0)),iy=Math.floor((y1-y)*H/(y1-y0))
        const key=2*(ix+iy*W)
        if(clips[q][3].some(([,a])=>a[key]||a[key+1]))sources.push([q,key])
      }
      if(sources.length)dynamic.push([c,d,e,sources])
    }
  }
}

// 5頂点・12索引の小片を元の面・列・高さ順に直接格納する。
// 表示域の外で数列ずつ準備し、地図から近景へ跳んだ場合は初描画に間に合わせる。
function tiles(pavilions,clips,mesh,origin){
  const plan=spans.map(s=>sheetGrid(pavilions[s[0]],s))
  const count=plan.reduce((sum,row)=>sum+row.n*row.rows,0)
  const positions=new Float32Array(15*count),uv=new Float32Array(10*count),rgb=new Uint8Array(15*count)
  const Index=5*count>65535?Uint32Array:Uint16Array
  const ids=new Index(12*count),dynamic=[]
  let vertex=0,off=0,wall=0,col=0
  function pt(p,c,u,v){
    const i=vertex++
    positions[3*i]=p.x;positions[3*i+1]=p.y;positions[3*i+2]=p.z
    rgb[3*i]=c>>16&255;rgb[3*i+1]=c>>8&255;rgb[3*i+2]=c&255
    uv[2*i]=u;uv[2*i+1]=v
    return i
  }
  function indices(a,b,c,d,e){
    ids[off++]=a;ids[off++]=b;ids[off++]=e
    ids[off++]=b;ids[off++]=c;ids[off++]=e
    ids[off++]=c;ids[off++]=d;ids[off++]=e
    ids[off++]=d;ids[off++]=a;ids[off++]=e
  }
  return function prepare(close){
    const until=performance.now()+2.4
    while(wall<plan.length){
      const grid=plan[wall]
      const end=Math.min(grid.n,col+(close?grid.n:6))
      fill(grid,pt,indices,dynamic,clips,col,end)
      col=end
      if(col===grid.n){wall++;col=0}
      if(!close&&wall<plan.length&&performance.now()>=until)return null
    }
    if(vertex!==5*count||off!==ids.length)throw Error('NTTの銀幕の面数が一致しません')
    const g=mesh.geometry
    g.setAttribute('position',new T.BufferAttribute(positions,3))
    g.setAttribute('uv',new T.BufferAttribute(uv,2))
    g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
    g.setIndex(new T.BufferAttribute(ids,1))
    if(mesh.material.userData.tubes)g.computeVertexNormals()
    g.computeBoundingSphere()
    return animation(clips,mesh,dynamic,origin)
  }
}
function animation(clips,mesh,dynamic,origin){
  const p=mesh.geometry.attributes.position
  const base=p.array.slice(0,3*(dynamic.at(-1)[2]+1))
  const angle=origin[2]*Math.PI/180,c=Math.cos(angle)*.001,s=Math.sin(angle)*.001
  const sample=([,,,frames],t)=>{
    let j=0
    while(j+1<frames.length&&frames[j+1][0]<t)j++
    const [ta,a]=frames[j],[tb,b]=frames[Math.min(j+1,frames.length-1)]
    const w=tb===ta?0:T.MathUtils.clamp((t-ta)/(tb-ta),0,1)
    return [a,b,w,frames[0][1]]
  }
  let previous=-1
  return t=>{
    if(t===previous)return
    if(t>previous&&previous>=0&&clips.every(([,,,list])=>t<=list[0][0]||previous>=list.at(-1)[0]))return
    previous=t
    const current=clips.map(q=>sample(q,t))
    let min=Infinity,max=0
    for(const [a,b,e,keys]of dynamic){
      let x=0,y=0
      for(const [i,k] of keys){
        const [u,v,f,ref]=current[i]
        x+=u[k]+f*(v[k]-u[k])-ref[k]
        y+=u[k+1]+f*(v[k+1]-u[k+1])-ref[k+1]
      }
      for(const j of [a,b,e]){
        const d=j===e?.58:1
        const k=3*j
        p.setXYZ(j,base[k]+d*x*c,base[k+1]+d*y*.001,base[k+2]+d*x*s)
        min=Math.min(min,k);max=Math.max(max,k+3)
      }
    }
    p.clearUpdateRanges();p.addUpdateRange(min,max-min);p.needsUpdate=true
  }
}

// 銀の小片の法線は描画時の変形後の面から求める。近傍は会場の反射、遠景は同じ空の反射。
function textile(light,local,detail){
  const material=new T.ShaderMaterial({
    uniforms:{...light.uniforms,local,probeReady:wrap(0)},
    vertexShader:vert,vertexColors:true,side:T.DoubleSide,transparent:true,
    depthWrite:false,allowOverride:false,
    fragmentShader:varying+air+shade+`
    uniform samplerCube local;
    uniform float probeReady;
    void main(){
      vec3 view=normalize(cameraPosition-P);
      vec3 N=normalize(cross(dFdx(P),dFdy(P)));
      vec3 R=reflect(-view,N);
      vec3 color=atmosphere(R);
      float fr=pow(1.-sat(abs(dot(view,N))),4.);
      vec2 footprint=max(vec2(.001),fwidth(U));
      float width=max(footprint.x,footprint.y);
      float rough=smoothstep(.067,.46,width);
      // 銀色の布。正対した小片の周辺反射を残しつつ、斜め・遠距離では粗い反射へ連続して移る。
      if(probeReady>0.)color=mix(color,textureLod(local,R,mix(.78,2.26,rough)).rgb,(.64+.15*fr)*probeReady);
      float light=max(0.,dot(N,sun));
      float power=max(night,smoothstep(.1,.93,after));
      float lamp=1./(.8+.26*P.y);
      float fine=.127;
      ${detail?`
      // 両軸の線幅を独立に積分。片側だけが圧縮された視点でも他方の織目を維持。
      vec2 ridge=vec2(min(U.x,1.-U.x),1.-U.y);
      vec2 a=vec2(.034,.063);
      vec2 aa=max(footprint*.56,vec2(.016));
      vec2 wire=(min(ridge+aa,a)-max(ridge-aa,-a))/(aa*2.);
      wire=mix(clamp(wire,0.,1.),vec2(.068,.063),smoothstep(.21,.73,footprint));
      fine=wire.x+wire.y-wire.x*wire.y;
      `:''}
      float shine=pow(sat(dot(R,sun)),49.);
      // 映り込みは布の目で散って色が薄まる（実写148-2・158-3、設計者側の上空002とも灰色）。
      vec3 cloth=mix(color,vec3(dot(color,vec3(.2126,.7152,.0722))),.8);
      vec3 day=col*(.56+.28*light)+cloth*(.42+.19*fr)+vec3(.36,.348,.308)*shine;
      vec3 nightFabric=color*.46+col*vec3(.34,.311,.286)*lamp+vec3(.065,.064,.067);
      vec3 result=mix(day,nightFabric,power);
      result+=fine*mix(vec3(.142),vec3(.81,.81,.757)*(.39+1.06*lamp),power);
      // 布はほぼ透けない。中の色は柱の隙間と、小片の浮いた下から見える。夜は中の灯りが少し透ける。
      // 離れた形は隙間を1枚に平均した値。
      float opacity=min(.96,mix(${detail?'.86':'.79'},${detail?'.72':'.66'},power)+.06*fr+.10*fine);
      gl_FragColor=vec4(haze(result,P),opacity);
    }`
  })
  material.forceSinglePass=true
  return material
}

// 東の公式East-053・055。10cm点群から独立した2基を分けて推定。座標は接地部の中心と横軸の角度。
function stand(x,z,a,w,d){
  const c=Math.cos(a),s=Math.sin(a)
  const at=(u,y,q=0)=>V(x+u*c-q*s,y,z+u*s+q*c)
  const hit=(X,Z)=>{
    const i=X-x,k=Z-z
    if(Math.abs(i)>2||Math.abs(k)>2)return false
    const u=Math.abs(i*c+k*s),v=Math.abs(k*c-i*s)
    return Math.hypot(Math.max(0,u-w*.5),Math.max(0,v-d*.5))<.185
  }
  return {x,z,a,w,d,at,hit}
}
const west=stand(378.456,-146.735,.293,1.31,.88)
const east=stand(430.029,-144.803,-.757,3.19,.148)
function nttPrinting(){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=768
  const ctx=record(canvas)
  // 上半分はすりガラス状の横長表示。上縁に向かって背後の緑と列の帯が透ける。
  const frost=ctx.createLinearGradient(0,0,0,484)
  frost.addColorStop(0,'rgba(174,219,235,.056)')
  frost.addColorStop(.31,'rgba(173,221,241,.864)')
  frost.addColorStop(.74,'rgba(184,234,255,.966)')
  frost.addColorStop(1,'rgba(191,237,255,.976)')
  ctx.fillStyle=frost;ctx.fillRect(0,0,1536,503)
  function mark(x,y,w){
    const ink='#006cb0'
    ctx.save();ctx.translate(x,y);ctx.scale(w/245,w/245)
    ctx.strokeStyle=ink;ctx.lineWidth=8.5;ctx.lineJoin='round'
    ctx.beginPath();ctx.moveTo(39,6)
    ctx.bezierCurveTo(15,0,4,20,4,37)
    ctx.bezierCurveTo(4,56,18,73,39,73)
    ctx.bezierCurveTo(59,73,74,58,74,37)
    ctx.bezierCurveTo(74,17,60,3,47,5)
    ctx.bezierCurveTo(34,6,27,11,27,20)
    ctx.bezierCurveTo(27,35,51,35,51,20)
    ctx.bezierCurveTo(51,12,45,8,39,6);ctx.stroke()
    ctx.fillStyle=ink;ctx.font='900 59px Arial,sans-serif'
    ctx.scale(1.23,1);ctx.fillText('NTT',73,60,125)
    ctx.restore()
  }
  mark(232,48,263)
  ctx.textAlign='center';ctx.fillStyle='#203037'
  // 148-1と148-2を看板面へ戻した11文字の外接矩形。等間隔にすると末尾のOとNが重なる。
  function letter(c,x,y,w,h,font){
    ctx.font=font
    const b=ctx.measureText(c)
    const a=b.actualBoundingBoxLeft??b.width/2, r=b.actualBoundingBoxRight??b.width/2
    const top=b.actualBoundingBoxAscent??160,bot=b.actualBoundingBoxDescent??0
    ctx.save();ctx.translate(x-w/2,y);ctx.scale(w/Math.max(1,a+r),h/Math.max(1,top+bot))
    ctx.fillText(c,a,top);ctx.restore()
  }
  for(const [c,x,w] of [['N',286,120],['T',426,94],['T',552,94]])letter(c,x,216,w,97,'192px "Times New Roman",serif')
  for(const [c,x,w] of [['P',751,75],['A',844,91],['V',943,80],['I',1024,13],['L',1100,44],['I',1165,13],['O',1258,105],['N',1383,88]]){
    letter(c,x,c==='O'?216:218,w,c==='O'?99:96,'182px Arial,sans-serif')
  }
  ctx.textAlign='left';ctx.fillStyle='#efefeb';ctx.fillRect(0,518,1536,250)
  mark(204,543,579)
  ctx.textAlign='center';ctx.fillStyle='#28334a';ctx.font='31px sans-serif'
  const text='NTT受付'
  for(let i=0;i<text.length;i++)ctx.fillText(text[i],1136,556+34*i+(i>=3?5:0))
  ctx.strokeStyle='#a92334';ctx.lineWidth=4;ctx.beginPath()
  ctx.moveTo(1153,738);ctx.lineTo(1119,738);ctx.moveTo(1133,725);ctx.lineTo(1119,738);ctx.lineTo(1133,751);ctx.stroke()
  const t=new T.CanvasTexture(canvas)
  t.anisotropy=8;fixedPrint(t)
  return t
}
function nttSigns(scene,group,light,mobile,body,detail){
  // 同型の画面と区別し、見えている側だけに表記。画面の内容や再生時刻は未確認。
  const A=west.at,B=east.at
  function shell(at,x,y,z,w,h,d,tint,mesh=body){
    const q=(u,v,r)=>at(x+w*u*.5,y+h*v*.5,z+d*r*.5)
    for(const s of [-1,1]){
      mesh.quad(q(-s,-1,s),q(s,-1,s),q(s,1,s),q(-s,1,s),tint)
      mesh.quad(q(s,-1,s),q(s,-1,-s),q(s,1,-s),q(s,1,s),tint)
      mesh.quad(q(-s,s,1),q(s,s,1),q(s,s,-1),q(-s,s,-1),tint)
    }
  }
  shell(A,0,.017,0,1.242,.034,.813,0x28292c)
  shell(A,0,.447,0,west.w,.826,west.d,0xe9e9e6)
  shell(A,0,1.999,.289,west.w,2.278,.302,0xf0efea)
  shell(A,0,1.967,.448,1.113,1.998,.017,0x25272e)
  // 画面上の突き出し、取付部、側面の小さい蓋と鍵穴。
  shell(A,0,3.039,.459,.126,.069,.066,0x42464c,detail)
  shell(A,0,3.066,.644,.107,.035,.36,0xcbccca,detail)
  shell(A,-.67,.229,-.175,.035,.227,.097,0xf4f4ed,detail)
  detail.bar(A(-.654,.699,.158),A(-.663,.699,.158),.023,0x86858b,8)
  pane(scene,group,light,A(0,1.967,.4575).toArray(),west.a,1.078,1.939,mobile)
  shell(B,0,.101,0,east.w,.202,east.d,0xbab9bc)
  for(const s of [-1,1])shell(B,1.593*s,.738,0,.007,1.074,.071,0xabc1c7,detail)
  // 148-1 左端。黒い巻取り部と鋼管を台と別の部材にする。ベルトの接続先は未確定。
  const pole=h=>B(-1.781,h,.018)
  detail.bar(pole(.011),pole(.033),.164,0x30343b,16)
  detail.bar(pole(.033),pole(.069),.112,0x515860,12)
  detail.bar(pole(.067),pole(.794),.024,0xb6babe,8)
  detail.bar(pole(.774),pole(.886),.048,0x24282d,10)
  detail.bar(pole(.874),pole(.893),.045,0x37373a,10)
  shell(B,-1.781,.817,.064,.038,.068,.032,0x25272e,detail)
  const shadeAt=contacts(group)
  for(const o of [west,east])shadeAt(o.x,o.z,o.w,o.d,.54,-o.a,.004,.19)
  shadeAt(pole(0).x,pole(0).z,.262,.262,.78,-east.a,.003,.08)
  shadeAt.add()
  const faces=batch()
  function patch(q,x,y,w,h,col){
    const uv=(u,v)=>faces.pt(q(u,v),col,(x+w*u)/1536,1-(y+h*v)/768)
    faces.face(uv(0,1),uv(1,1),uv(1,0),uv(0,0))
  }
  patch((u,v)=>A((u-.5)*1.246,.922-v*.381,.4419),5,524,995,237,0xffffff)
  patch((u,v)=>A(-.6562,2.227-v*.879,.147+.282*u),1097,524,78,237,0xffffff)
  patch((u,v)=>B((u-.5)*3.18,1.273-v*1.071,.033),8,6,1520,489,0x000000)
  const material=new T.ShaderMaterial({
    uniforms:{...light.uniforms,printNTT:wrap(null)},vertexShader:vert,vertexColors:true,
    transparent:true,side:T.DoubleSide,depthWrite:false,allowOverride:false,
    fragmentShader:varying+air+`
    uniform sampler2D printNTT;
    void main(){
      vec4 ink=texture2D(printNTT,U);
      vec3 n=normalize(cross(dFdx(P),dFdy(P)));
      vec3 view=normalize(cameraPosition-P);
      float glass=1.-col.r;
      float f=.036+.964*pow(1.-sat(abs(dot(view,n))),5.);
      float dark=max(night,smoothstep(.08,.91,after));
      vec3 base=mix(ink.rgb*ink.rgb,pow(ink.rgb,vec3(1.82)),glass);
      if(glass>.5&&!gl_FrontFacing)base=vec3(.47,.69,.78);
      vec3 reflectance=atmosphere(reflect(-view,n));
      vec3 result=mix(base,reflectance,glass*(.04+.41*f));
      result*=mix(mix(vec3(.976,1.,1.),vec3(1.028,1.04,1.048),glass),vec3(.168,.158,.167),dark);
      gl_FragColor=vec4(haze(result,P),mix(1.,min(.996,ink.a+f*.11),glass));
    }`
  })
  material.forceSinglePass=true
  const ink=faces.finish(group,material,'NTT 受付と館名の表示')
  ink.visible=false
  return p=>{
    const close=Math.min((p.x-west.x)**2+(p.z-west.z)**2,(p.x-east.x)**2+(p.z-east.z)**2)+p.y**2<220**2
    if(close&&!material.uniforms.printNTT.value){const t=material.uniforms.printNTT.value=nttPrinting();within(material,'printNTT',t.image,{flip:t.flipY})}
    ink.visible=close
  }
}

export async function ntt(renderer,scene,light,low,mobile){
  const [spec,layers,clips,letters,beds]=JSON.parse(new TextDecoder().decode(await unpack('ntt')))
  const pavilions=spec.map(wing),group=new T.Group()
  group.name='NTTパビリオン　3棟と幕'
  const reduced=[]
  const body=batch(),ornaments=batch(),lining=batch(),far=batch()
  for(const o of pavilions)structure(o,body,ornaments,letters,light.rig)
  for(const layer of layers)fibres(pavilions[layer[0]],layer,lining,body,light.rig,reduced)
  for(const span of spans)skin(pavilions[span[0]],span,far,body,ornaments,light.rig)
  for(const bed of beds)border(pavilions[0],bed,ornaments)
  const metal=light.material(9,null,[1,1,1],true)
  metal.userData.tubes=true
  const before='if(any(isnan(result))'
  metal.fragmentShader=metal.fragmentShader.replace(before,`
    if(U.x>1.5)result+=power*vec3(2.5,2.29,1.97);
    else if(U.x>-.5)result+=power*base*vec3(.162,.147,.131);
  `+before)
  const textileColor=light.material(9,null,[1,1,1],true)
  // PLAの薄布に白い金物用のブラシ目を重ねない。
  textileColor.fragmentShader=textileColor.fragmentShader
    .replace('if((kind==9||kind==10)&&dist<31.)','if(kind==10&&dist<31.)')
    .replace(before,`
    float fiber=texture2D(grain,P.xz*vec2(2.7,2.7)+P.yy*vec2(.038,.076)).g;
    float falloff=1./(.81+.126*P.y);
    result=mix(result*.69+base*.16,result*.4+base*base*vec3(1.235,1.12,1.02)*falloff,power);
    // 外幕の向こうの縦のひだ。接写で見える重なりと下端の明暗を、遠景に縞を残さずつなぐ。
    float w=U.y*2.;
    float stepW=fwidth(w);
    float edgeFold=abs(fract(w)-.5);
    float groove=(1.-smoothstep(.01,.083+min(.4,stepW),edgeFold))*(1.-smoothstep(.085,.52,stepW));
    result*=.737+.411*fiber-.14*groove;
    // 入射角で表情を変える細かな透過色。直射のない開口付近にも柔らかい反射光が回る。
    vec2 uvFabric=vec2(U.y*.08533,P.y*.4);
    vec2 weaveUv=uvFabric+vec2(.035,.008)*sin(vec2(1.76,2.08)*P.y+U.y*.43);
    vec3 strip=texture2D(tex,weaveUv).rgb;
    float detail=1.-smoothstep(26.,59.,dist);
    float knots=step(1.5,U.x);
    vec3 localInk=mix(strip*strip,vec3(.646,.594,.596),1.-detail);
    vec3 creased=mix(vec3(.405,.438,.481)+localInk*1.164,vec3(.483,.526,.557)+localInk*.88,knots);
    float weight=(1.-smoothstep(.008,.11,fwidth(weaveUv.y)))*detail;
    result*=mix(vec3(1.),creased,weight);
    result+=weight*(.126+.044*power)*base*localInk;
    if(knots>.5)result*=.71+.32*smoothstep(2.,2.69,U.x);
    result+=power*base*vec3(.347,.256,.167)*exp(-1.48*P.y);
  `+before)
  const signage=nttSigns(scene,group,light,mobile,body,ornaments)
  const {x:poleX,z:poleZ}=east.at(-1.781,0,.018)
  const primary=body.finish(group,metal,'白い外壁、テンション架構と地際灯')
  const lettersAndDetail=ornaments.finish(group,metal,'NTT PAVILION切文字・端部の支持材')
  const liner=lining.finish(group,textileColor,'内幕のひだ').geometry
  const full=liner.index,simple=new T.Uint16BufferAttribute(reduced,1)
  const capture=new T.WebGLCubeRenderTarget(mobile?96:160,{
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const cube=new T.CubeCamera(.14,6200,capture)
  cube.position.copy(pavilions[0].space(-8.2,3.9,13.78))
  const entrance=pavilions[0].panel(0).edge(-6,2)
  const local=wrap(capture.texture)
  const near=new T.Mesh(new T.BufferGeometry(),textile(light,local,true))
  near.name='銀幕の小片'
  group.add(near)
  const distant=far.finish(group,textile(light,local,false),'銀幕遠景')
  let animate=null,prepareTiles=null
  split(low);scene.add(group)
  near.visible=false;liner.setIndex(simple);lettersAndDetail.visible=false
  let start=null,last=''
  function update(camera,seconds,loaded){
    const p=camera.position
    signage(p)
    const dist=p.distanceTo(primary.geometry.boundingSphere.center)
    const radius=mobile?79:132,close=dist<radius
    if(!animate&&dist<radius+34){
      if(!prepareTiles)prepareTiles=tiles(pavilions,clips,near,spec[0])
      animate=prepareTiles(close)
      if(animate)prepareTiles=null
    }
    near.visible=close;distant.visible=!close
    if(close&&!textileColor.uniforms.tex.value)textileColor.uniforms.tex.value=ribbonSurface()
    liner.setIndex(close?full:simple)
    lettersAndDetail.visible=dist<(mobile?68:87)
    if(!close)return
    if(start===null&&p.distanceTo(entrance)<30)start=seconds
    if(start!==null)animate(Math.max(0,seconds-start))
    if(dist>=68){near.material.uniforms.probeReady.value=0;return}
    const weight=1-T.MathUtils.smoothstep(dist,55,68)
    const u=light.uniforms
    const key=[loaded,u.skyReady.value,u.night.value,u.rain.value,u.dream.value,Math.round(u.after.value*8),Math.round(u.dusk.value*7),Math.round(u.sun.value.x*6)].join('/')
    if(last===key){near.material.uniforms.probeReady.value=weight;return}
    const old=u.wetMirror.value,level=u.wetLevel.value
    u.wetMirror.value=null;u.wetLevel.value=-100
    near.visible=false
    try{
      cube.update(renderer,scene)
      near.material.uniforms.probeReady.value=weight
      last=key
    }finally{
      near.visible=true;u.wetMirror.value=old;u.wetLevel.value=level
    }
  }
  function blocked(x,z){
    if(x>377&&x<432&&z< -143&&z> -148&&(west.hit(x,z)||east.hit(x,z)||(x-poleX)**2+(z-poleZ)**2<.315**2))return true
    if(x<380||x>436||z< -204||z> -147)return false
    for(const o of pavilions){
      const [u,v]=o.coords(x,z)
      if(Math.max(Math.abs(u),Math.abs(v))<o.h+.62)return true
      for(const [j,f,a,b,low] of spans){
        if(j!==o.index||low>1.91)continue
        if(f===4){
          const A=o.panel(4).edge(a),B=o.panel(4).edge(b),t=T.MathUtils.clamp(((x-A.x)*(B.x-A.x)+(z-A.z)*(B.z-A.z))/((b-a)**2),0,1)
          if(Math.hypot(x-A.x-t*(B.x-A.x),z-A.z-t*(B.z-A.z))<.21)return true
          continue
        }
        const w=f===0?u:f===1?-v:v
        const d=f===0?v:f===1?u:-u
        if(w<a-.2||w>b+.2)continue
        const gap=d-o.panel(f).profile(w)
        if(gap>-.21&&gap<(j===0?1.29:.21))return true
      }
    }
    return false
  }
  return {group,split,update,blocked}
}
