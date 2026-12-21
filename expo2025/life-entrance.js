// 検品069。五つのラッパ状の入口、待合いと館内の二層の動線。
import * as T from './lib/three.module.min.js'
import {air,vert,varying} from './light.js'

import {waterLight,feed} from './cascades.js'
import {lifeInterior} from './life-hall.js'

const rails=[
  [-1.342,49.585,-1.491,51.021],[-1.355,47.912,-1.342,49.585],
  [4.708,47.047,4.75,48.484],[4.75,48.484,5.19,49.095],
  [5.19,49.095,7.39,49.32],[5.203,49.092,5.14,50.137],
  [5.969,52.081,6.11,50.592],[6.11,50.592,6.31,49.257],
  [6.03,54.018,7.465,54.149]
]
const slots=[[4.61,47.94,1.11],[4.58,52.57,1.287]]
function nearBar(x,z,r,a,b,c,d){
 const u=c-a,v=d-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
 return (x-a-t*u)**2+(z-b-t*v)**2<r*r
}
// 相対高さは巡回路の平面。鋲は西、渡りは南。呼出側で禁止した水面を開き直さない。
export function lifeWay(x,z){
 if(x< -2.1||x>14.7||z<44.35||z>71.86)return
 if(z>64.95&&x>9.1){
  const dx=x-12.35,dz=z-66.705
  const s=dx*.9726+dz*.2324,depth=dz*.9726-dx*.2324
  if(depth< -1.5||depth>4.89||Math.abs(s)>2.54)return
  if(depth< -.41)return false
  if(depth<1.01){
   const flare=Math.max(0,Math.min(1,depth/.84))
   return Math.abs(s+.173*flare)<.354+.006*flare
  }
  if(depth<3.95)return Math.abs(s+.175*depth)<1.39
  return
 }
 if(z<45.4||z>57||x>11.42)return
 if(x<-.83&&nearBar(x,z,.244,-1.418,49.754,-1.541,50.701))return false
 for(const bar of rails)if(nearBar(x,z,.142,...bar))return false
 if(x<1.91)return
 if(x<4.06){
  if(x<2.42)return
  const t=Math.max(0,Math.min(1,(3.77-x)/.92))
  for(const [,c,a]of slots){
   const centre=c+(c<50?.242*(1-t):.022*(1-t))
   if(Math.abs(z-centre)<a-.292+.47*t)return true
  }
  if(x>2.64&&z>45.54&&z<55.44)return false
  return
 }
 if(z<45.51||z>55.59)return
 if(nearBar(x,z,.166,6.131,52.381,6.061,52.81))return false
 if(nearBar(x,z,.22,9.48,46.32,8.56,50.08))return false
 if(x>8.38&&z>=49.5&&z<55.7)return false
 if(x>8.17||z<45.96||z>55.22)return false
 return true
}

const V=(...v)=>new T.Vector3(...v)
// 面は会場モデル b53, 3-53-0 の順。クラゲ館を加工する前の添字で拾う。
// 入口の奥の閉じ面を除き、既設の屋根・上端や保守扉は原図のまま扱う。
const nearShell=[
 [11440,11935,1],[12338,12533,1],[12534,12929,1],
 [11936,12337,3],[13084,13106,0],[13135,13157,0],[13160,13182,0],
 [13480,13502,0],[13674,13702,0]
]
export function lifeEntrance(meshes,light,hill,gateLight){
 const old=meshes.find(m=>m.userData.label==='3-53-0')
 const g=old.geometry,orig=g.index.array,pos=g.attributes.position
 hill.install(meshes)
 const current=g.index.array,sel=new Map()
 const id=(a,b,c)=>(a*65536+b)*65536+c
 for(let i=11424;i<=13702;i++){
  const a=orig[3*i],b=orig[3*i+1],c=orig[3*i+2]
  const pair=nearShell.find(([start,end])=>i>=start&&i<=end)
  const ya=pos.getY(a),yb=pos.getY(b),yc=pos.getY(c)
  const h=Math.max(ya,yb,yc),l=Math.min(ya,yb,yc)
  let kind=pair?.[2]
  if(kind===undefined&&h-l>.01&&l<11.895)kind=l>11.73?4:2
  if(kind!==undefined)sel.set(id(a,b,c),kind)
 }
 const remain=[],frames=[],surface=[],secondary=[],crown=[]
 const list=[null,frames,surface,secondary,crown]
 let count=0
 for(let j=0;j<current.length;j+=3){
  const a=current[j],b=current[j+1],c=current[j+2],k=sel.get(id(a,b,c))
  if(k===undefined)remain.push(a,b,c)
  else if(!k)count++
  else list[k].push(a,b,c)
 }
 if(count!==121||frames.length!==3264||secondary.length!==1206||surface.length<1000)
  throw Error('いのちの未来の膜と入口の面番号を再照合してください '+[count,frames.length,secondary.length,surface.length])
 g.setIndex(remain)
 const make=()=>{
  const p=[],col=[],uv=[],ix=[],tone=new T.Color()
  function node(q,c,t,u=0){
   p.push(q.x,q.y,q.z)
   tone.setHex(c);col.push(tone.r,tone.g,tone.b);uv.push(t,u)
  }
  function existing(list,key){
   const idx=new Map()
   for(const v of list){
    if(!idx.has(v)){
     idx.set(v,p.length/3)
     node(V().fromBufferAttribute(pos,v),0x111219,key)
    }
    ix.push(idx.get(v))
   }
  }
  function quad(a,b,c,d,tint,type=0,u=0,v=0){
   const k=p.length/3
   node(a,tint,type,u);node(b,tint,type,v);node(c,tint,type,v);node(d,tint,type,u)
   ix.push(k,k+1,k+2,k,k+2,k+3)
  }
  function bar(a,b,width,depth,c,t=0){
   const dir=V().subVectors(b,a).normalize()
   const side=V().crossVectors(dir,Math.abs(dir.y)>.99?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(width/2)
   const up=V().crossVectors(dir,side).normalize().multiplyScalar(depth/2)
   const corners=v=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,u])=>v.clone().addScaledVector(side,s).addScaledVector(up,u))
   const A=corners(a),B=corners(b)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    quad(A[i],A[j],B[j],B[i],c,t)
   }
   quad(A[3],A[2],A[1],A[0],c,t);quad(...B,c,t)
  }
  function post(x,z,r,y,h,c,t=0,num=10){
   const v=(j,k)=>V(x+Math.cos(j*2*Math.PI/num)*r,k,z+Math.sin(j*2*Math.PI/num)*r)
   for(let i=0;i<num;i++){
    quad(v(i,y),v(i,y+h),v(i+1,y+h),v(i+1,y),c,t)
    if(i>0&&i<num-1){
     const k=p.length/3
     for(const q of [v(0,y+h),v(i+1,y+h),v(i,y+h)])node(q,c,t)
     ix.push(k,k+1,k+2)
    }
   }
  }
  function mesh(mat,label){
   const geom=new T.BufferGeometry()
   for(const [k,a,b]of [['position',p,3],['color',col,3],['uv',uv,2]])geom.setAttribute(k,new T.Float32BufferAttribute(a,b))
   geom.setIndex(ix);geom.computeVertexNormals();geom.computeBoundingSphere()
   const obj=new T.Mesh(geom,mat);obj.name='いのちの未来・'+label
   meshes.push(obj);return obj
  }
  function skin(rows,type){
   const w=rows[0].length
   for(let j=0;j<rows.length;j++)for(let i=0;i<w;i++){
    const v=p.length/3
    node(rows[j][i],0x111219,type,j/(rows.length-1))
    if(type===1.07){const k=col.length;col[k-3]=rows[j][i].runnel[0];col[k-2]=rows[j][i].runnel[1];col[k-1]=rows[j][i].runnel[2]}
    if(i&&j)ix.push(v-w-1,v-w,v,v-w-1,v,v-1)
   }
  }
  function tri(a,b,c,tint,type=0){
   const k=p.length/3
   for(const q of [a,b,c])node(q,tint,type)
   ix.push(k,k+1,k+2)
  }
  function layer(a,b,c,s,t,u,type){
   const k=p.length/3
   node(a,0xffffff,type,s)
   node(b,0xffffff,type,t)
   node(c,0xffffff,type,u)
   ix.push(k,k+1,k+2)
  }
  return {quad,bar,post,existing,mesh,skin,tri,layer}
 }
 const fill=make()
 // 3つの閉じた殻の厚みを保つ。各断面の内外25点ずつを、測量面と同じ並びで取得。
 function arch(start,last,south){
  const north=start===12142,corner=start===11936
  const unique=new Map()
  for(let j=3*start;j<3*(last+1);j++){
   const v=orig[j],point=V().fromBufferAttribute(pos,v)
   unique.set(point.toArray().join(','),point)
  }
  const deep=q=>north?.0851*q.x+.9964*q.z:corner?-.764*q.x-.645*q.z:south?.2324*q.x-.9726*q.z:.999664*q.x+.02592*q.z
  const list=[...unique.values()].sort((a,b)=>deep(a)-deep(b))
  if(list.length!==((last-start+5)/4)*2)return false
  // 南東の小さな門は隣の面の切れ目で奥の断面に五点多い。断面の補助点のみを除外。
  if(corner&&list.length===105){
    const extra=list.filter(p=>p.x<35.707&&p.y>1.32&&p.y<1.38||
     Math.abs(p.x-36.111)<.003&&p.y>2.2||
     Math.abs(p.x-36.426)<.003&&(p.y>.68&&p.y<.716||p.y>.98&&p.y<.995))
    if(extra.length!==5)return false
    for(const p of extra)list.splice(list.indexOf(p),1)
  }
  if(list.length%50)return false
  const rows=[]
  for(let j=0;j<list.length;j+=50){
   const slice=list.slice(j,j+50)
   const u=q=>north?q.x*.9964-.0851*q.z:corner?q.z*.764-q.x*.645:south?q.x:q.z
   const mid=slice.reduce((a,q)=>a+u(q),0)/50
   const angle=q=>Math.atan2(q.y+.03,u(q)-mid)
   const radius=q=>Math.hypot(q.y+.03,u(q)-mid)
   slice.sort((a,b)=>angle(a)-angle(b))
   const inner=[],outer=[]
   for(let i=0;i<50;i+=2){
    const [a,b]=slice.slice(i,i+2).sort((a,b)=>radius(a)-radius(b))
    if(a.distanceTo(b)>.09)return false
    inner.push(a);outer.push(b)
   }
   // 06OC95980D 西2口の断面。測点の入口床は約0.35m、受付床は0.019m。
   // 高さは各断面の床から測る。南口と足元は保ち、元の頂点配列に書き戻さない。
   if(!south&&!corner&&!north){
    const big=start===11440
    const dx=j===0?(big?.108:.062):0
    const dy=j===0?(big?-.556:-.280):(big?-.278:-.301)
    for(const q of slice){
     const a=Math.min(1,Math.max(0,(q.y-1.32)/(j===0?(big?4.16:2.50):1.70)))
     const w=a*a*(3-2*a)
     q.x+=dx*w
     q.y+=dy*w
    }
   }else if(south&&!j){
    // 南の前縁。測点の頂部2.886、渡り床0.292。壁側の取り合いを維持。
    for(const q of slice)q.y-=.103*Math.max(0,(q.y-1.35)/1.364)
   }
   rows.push([inner,outer])
  }
  return rows
 }
 const arches=[arch(11440,11935,false),arch(12338,12533,true),arch(12534,12929,false)]
 const backGates=[arch(12142,12337,false),arch(11936,12141,false)]
 const squareCuts=backGates.every(Boolean)
 const formed=arches.every(Boolean)
 if(formed){
  if(squareCuts)arches.push(...backGates)
  for(const rows of arches){
   const smooth=curve=>{
    const line=[]
    for(let j=0;j<24;j++){
     const a=curve[j],b=curve[j+1]
     const m=b.clone().sub(curve[Math.max(0,j-1)]).multiplyScalar(j?.5:1)
     const n=curve[Math.min(24,j+2)].clone().sub(a).multiplyScalar(j===23?1:.5)
     for(const t of [0,.25,.5,.75]){
      line.push(a.clone().lerp(b,t*t*(3-2*t)).addScaledVector(m,t*(1-t)*(1-t)).addScaledVector(n,t*t*(t-1)))
     }
    }
    return line.concat(curve[24])
   }
   const rings=rows.map(row=>row.map(smooth))
   // 06OC95980D の縦断と、設計者の開口図。大きな門は最奥へ向けてさらに下がる。
   // 西の大小と高さの違う南口を区別し、表裏の厚みと床端の広がりを残す。
   if(rows===arches[0]||rows===arches[2]){
    const innerBig=rows===arches[0],last=rings[rings.length-1]
    const center=innerBig?52.597:48.181
    for(const [distance,cap,ratio,side] of (innerBig?[[.171,-.167,.98,-.018],[.324,-.265,.971,-.031],[.539,-.335,.966,-.041]]:
      [[.173,-.025,.977,.045],[.373,-.049,.966,.065]])){
     rings.push(last.map(section=>section.map(p=>{
      const x=p.x+distance
      const y=p.y+cap*Math.max(p.y/(innerBig?3.189:2.806),0)
      const z=center+(p.z-center)*ratio+side
      return V(x,y,z)
     })))
    }
   }
   // 鞍の曲率を奥行き方向にもつなぐ。PLの縁、内外の面、奥の見切りで法線を分ける。
   const middle=rings.slice(0,-1).flatMap(([a,b],j)=>{
     const interpolate=(k)=>{
       const rows=rings.map(t=>t[k]),next=rows[j+1]
       return rows[j].map((p,i)=>{
         const q=next[i],r=rows[Math.max(0,j-1)][i],s=rows[Math.min(rows.length-1,j+2)][i]
         const mid=p.clone().lerp(q,.5)
         return mid.addScaledVector(q.clone().sub(r),j?.0625:.125)
           .addScaledVector(p.clone().sub(s),j+2<rows.length?.0625:.125)
       })
     }
     return [[a,b],[interpolate(0),interpolate(1)]]
   }).concat([rings[rings.length-1]])
   // 門の左右に流れを逃がす鞍。押さえの曲線に沿って頂部から左右脚までの距離を取る。
   // 技術図の大門では奥でいったん低くなる。断面が2列の小門も同じ向きに連続させる。
   const bell=middle.map(pair=>pair[1])
   const major=rows===arches[0],minor=rows===arches[2]
   const trough=major?8:minor?6:2
   const rim=bell[trough],fall=[0]
   for(let i=1;i<rim.length;i++)fall.push(fall.at(-1)+rim[i-1].distanceTo(rim[i]))
   // 色属性を使わない外輪だけ、流れに沿った座標とその地点の高さを渡す。
   for(let j=0;j<bell.length;j++)for(let i=0;i<rim.length;i++){
     const d=bell[j][i].distanceTo(rim[i])*Math.sign(j-trough)
     bell[j][i].runnel=[d,fall[i]-fall[48],rim[48].y]
   }
   for(const k of [0,1])fill.skin(middle.map(pair=>pair[k]),k?1.07:1)
   // 5月の西口の点灯と会期正面。小門の内縁の床で一対の輝点を拾う。
   if(minor)for(const end of [0,96]){
    const w=middle[1][0][end],z=w.z+Math.sign(48.05-w.z)*.089
    const top=Math.max(.077,w.y)+.024
    fill.post(w.x,z,.072,top-.033,.033,0x353837,3,10)
    fill.post(w.x,z,.055,top,.004,0xffe9ad,4,10)
   }
   fill.skin(middle[0],1.21)
   fill.skin(middle[middle.length-1],1.28)
   for(const end of [0,96])fill.skin(middle.map(row=>row.map(curve=>curve[end])),1.28)
  }
 }else fill.existing(frames,1)
 if(!squareCuts||!formed)fill.existing(secondary,1)
 const {bar,quad,post}=fill
 const steel=0x20222b,belt=0x10121a,pale=0xb8b5af
 const side=(s,d,y)=>V(12.35+.9726*s-.2324*d,y,66.705+.2324*s+.9726*d)
 const visit=lifeInterior(make,light,meshes,pos,surface,crown)
 // 6.96〜9.33秒で確認できる赤い受付と奥の縦置き2面。
 const counter=(z,h,d=0)=>V(8.736+.0384*(z-51.025)**2+d,h,z)
 // 西受付点群の高さ別中央値と EaQ2sVwx62U 6.96・9.33秒。巾木は既存高さ。
 const profile=[[.012,.052],[.17,.052],[.17,.003],[.59,.003],[.70,-.038],[.84,-.109],[1.03,-.109]]
 const lip=profile.length-1
 for(let i=0;i<18;i++){
  const z=49.86+.272*i,u=z+.272
  for(let j=1;j<=lip;j++){
   const A=profile[j-1],B=profile[j]
   quad(counter(z,...A),counter(u,...A),counter(u,...B),counter(z,...B),j===1?belt:j===lip?0xc03945:0xaa1b31,j===1?0:2)
  }
  quad(counter(z,...profile[lip]),counter(u,...profile[lip]),counter(u,1.03,.736),counter(z,1.03,.736),0xc03945,2)
 }
 for(const z of [49.86,54.756])for(let j=1;j<=lip;j++){
  const A=profile[j-1],B=profile[j]
  if(A[0]===B[0])continue
  quad(counter(z,...A),counter(z,...B),counter(z,B[0],.736),counter(z,A[0],.736),j===1?belt:0xb82c37,j===1?0:2)
 }
 // 6.96秒の表示筐体。内容の時系列を確定できるまでは赤色の背景と縁に限る。
 for(const [cx,z,slope] of [[9.524,51.591,.031],[9.703,53.42,.139]]){
  const at=(u,h,d=0)=>V(cx+slope*u+d,h,z+u)
  bar(at(0,.021,.113),at(0,2.421,.113),.099,.778,belt)
  quad(at(-.412,1.067,-.028),at(.412,1.067,-.028),at(.412,2.396,-.028),at(-.412,2.396,-.028),0xd64b54,8)
  for(const u of [-.424,.424])bar(at(u,1.049,-.027),at(u,2.417,-.027),.061,.036,belt)
  bar(at(-.458,2.45),at(.458,2.45),.056,.104,belt)
 }
 // 6-0の柱上端と左右の脚。台は門の内にあり、横断ベルトの有無は不明。
 for(const [s,d] of [[-.873,.935],[.629,.948]]){
  const {x,z}=side(s,d,0),y=.08
  post(x,z,.12,y,.019,0x666972,3,18)
  post(x,z,.025,y+.019,.839,0xb7b5b5,3,14)
  post(x,z,.034,y+.858,.023,belt)
  post(x,z,.029,y+.881,.056,pale,3)
  post(x,z,.034,y+.937,.022,belt)
  post(x,z,.029,y+.959,.011,pale,3)
 }
 const made=new Set()
 for(const [x,z,u,v]of rails){
  for(const [a,b]of [[x,z],[u,v]])if(!made.has(a+':'+b)){
   made.add(a+':'+b)
   post(a,b,.155,.009,.032,0x6b6d72,3,16)
   post(a,b,.021,.036,.883,0xb7b5b5,3)
   post(a,b,.036,.866,.088,0x191c24)
   post(a,b,.028,.949,.009,pale,3)
  }
  bar(V(x,.905,z),V(u,.905,v),.009,.048,belt)
 }
 // 229-0の画面を地面に投影。掲示は時期依存のため固定の共通面だけを描く。
 const board=(u,y)=>V(-1.457-.104*u,y,50.204+u)
 for(const a of [-.352,.352]){
  bar(board(a,.012),board(a,.204),.07,.043,steel)
  bar(board(a,.02).add(V(-.123,0,0)),board(a,.02).add(V(.158,0,0)),.049,.032,steel)
 }
 const upper=u=>.081+1.731*Math.sqrt(Math.max(0,1-(u/.493)**2))
 for(let i=0;i<32;i++){
  const a=-.49+i*.98/32,b=a+.98/32
  const top=board(a,upper(a)),next=board(b,upper(b))
  quad(board(a,.086),board(b,.086),next,top,0x2a2a33)
  quad(top,next,next.clone().add(V(.052,0,0)),top.clone().add(V(.052,0,0)),0x373842)
 }
 // 229-0 右奥。青線の縦長表示と台足。鋲の列の側へ張り出さない。
 const postSign=(u,y,d=0)=>V(6.096-.16*u+d,y,52.54+u)
 for(const u of [-.144,.144]){
  bar(postSign(u,.023),postSign(u,.298),.014,.018,steel)
  bar(postSign(u,.027,-.108),postSign(u,.027,.108),.02,.028,steel)
 }
 for(const [a,b,c]of [[-.243,-.08,0xd6dfed],[-.08,.08,0x1964af],[.08,.243,0xd6dfed]]){
  quad(postSign(a,.119),postSign(b,.119),postSign(b,1.529),postSign(a,1.529),c,9)
 }
 // 西の支柱上の小型表示。ベルベットの帯の途切れを残し、入列側を塞がない。
 for(const [x,z] of [[-1.491,51.021],[-1.355,47.912],[4.708,47.047],[4.75,48.484]]){
  const high=x<0?1.204:1.12,w=x<0?.143:.107
  post(x,z,.013,.956,high-.955,0xa8a299,3,9)
  bar(V(x,high-.19,z),V(x,high,z),.018,w,steel)
  bar(V(x-.012,high-.168,z),V(x-.012,high-.026,z),.007,w*.81,0xdedcdb,9)
  for(let j=0;j<6;j++){
   const width=w*(j%3===1?.52:.62),y=high-.051-j*.016
   bar(V(x-.017,y,z-width*.5),V(x-.017,y,z+width*.5),.004,j? .004:.009,j?0x797a7d:0x302630,9)
  }
 }
 // 229-0、06OC95980D西面の門。掲示の背後は高さ3.04mまで測点が続く。
 const backing=(z,y)=>{
  const u=z-48
  return V(8.946-.27648*u+.04874*u*u,y,z)
 }
 for(let j=0;j<16;j++){
  const z=46.456+j*.213,u=z+.213
  quad(backing(z,.039),backing(u,.039),backing(u,3.04),backing(z,3.04),0x241c24)
 }
 const poster=(u,y)=>V(8.914-.264*(u-48),y,u)
 for(const u of [46.57,49.59])bar(poster(u,.01),poster(u,.709),.063,.055,steel)
 const sheet=(z,y,d)=>poster(z,y).add(V(d,0,0))
 for(const z of [46.47,49.66])
  quad(sheet(z,.709,0),sheet(z,.709,.025),sheet(z,2.576,.025),sheet(z,2.576,0),steel)
 for(const y of [.709,2.576])
  quad(sheet(46.47,y,0),sheet(49.66,y,0),sheet(49.66,y,.025),sheet(46.47,y,.025),steel)
 quad(poster(46.47, .709),poster(49.66,.709),poster(49.66,2.576),poster(46.47,2.576),0xfff9df,5)
 fill.mesh(material(light,gateLight),'X02 五つのゲートと西の受付')
 displays(meshes,light,board,g.attributes.position,orig)
 return visit
}

function material(light,gateLight){
 const m=new T.ShaderMaterial({uniforms:{...light.uniforms,gateLight:{value:gateLight}},vertexColors:true,side:T.DoubleSide,
  vertexShader:vert,
  fragmentShader:varying+air+waterLight+feed+`
  uniform float captureFloor;
  uniform sampler2D gateLight;
  vec3 gateway(vec3 r,float i){
    vec2 uv=vec2(atan(r.z,r.x)*.159154943+.5,.5-asin(clamp(r.y,-1.,1.))*.318309886);
    vec2 pos=(vec2(4.,4.+104.*i)+uv*vec2(192.,96.))/vec2(200.,1040.);
    vec3 incident=textureLod(gateLight,pos,0.).rgb;
    return incident*incident*4.;
  }
  void main(){
   // 細線と目地の画素幅を先に得る。面の種類や切断面の分岐の内側では隣接画素の値が定まらない。
   float west=1.-smoothstep(60.,64.,P.z);
   float lower=max(.0,P.y);
   if(P.y<captureFloor)discard;
   vec3 view=normalize(cameraPosition-P);
   vec3 N=normalize(toolNormal);
   if(dot(N,view)<0.)N=-N;
   float e=max(night,after);
   float gap=west>.5?P.x-3.54:66.91-P.z;
   float inside=smoothstep(-.76,2.93,gap);
   float eye=smoothstep(.08,4.85,cameraPosition.x)*west;
   float entrance=exp(-.086*(P.z-50.42)*(P.z-50.42));
   float pale=1.-smoothstep(.66,3.35,abs(P.z-47.85));
   float ruby=1.-smoothstep(.74,3.67,abs(P.z-52.71));
   vec3 lamp=vec3(1.,.664,.369);
   vec3 base=col;
   vec3 ray=reflect(-view,N);
   float sheen=pow(1.-sat(dot(view,N)),3.);
   float key=pow(max(.0,dot(ray,sun)),38.);
   float spillway=pow(max(.0,dot(ray,normalize(vec3(.14,.79,.16)))),8.);
   float sky=.6+.4*N.y;
   vec3 day=base*(.48+.55*sky)*(1.-.941*inside);
   vec3 evening=base*(vec3(.074,.104,.17)+vec3(.726,.488,.335)*inside);
   float alpha=1.;
   if(U.x>8.5){
    day=base*.796;
    evening=base*(lamp*1.09+vec3(.007,.061,.087));
   }else if(U.x>7.5){
    day=base*(.151+.526*eye)+vec3(.093,.039,.043)*eye;
    evening=base*(.89+.274*sky)+lamp*.142;
   }else if(U.x>.5&&U.x<1.5){
    // 設計側の技術資料 p4。両面ともPLに黒のつや有塗装。鋼の素地は露出させない。
    bool northwest=P.z<41.;
    bool southeast=P.x>27.;
    bool mainGate=west>.5&&!northwest;
    vec2 outsideDir=northwest?vec2(-.0851,-.9964):southeast?vec2(.764,.645):mainGate?vec2(-.999664,-.02592):vec2(-.2324,.9726);
    vec2 tangent=vec2(outsideDir.y,-outsideDir.x);
    float toward=dot(ray.xz,outsideDir),across=dot(ray.xz,tangent);
    // 塗膜の弱いゆがみ。曲面の接線上を伝う濡れ筋を角度に応じて平均する。
    vec2 brushing=vec2(dot(P.xz,tangent)+.267*P.y,P.y);
    float wav=.44*sin(11.28*brushing.x+3.41*brushing.y)+.33*sin(22.5*brushing.y-24.8*brushing.x)
             +.23*sin(51.9*brushing.x-.82*brushing.y);
    float drag=sin(217.1*brushing.x+.63*wav+.238*brushing.y)*sin(89.3*brushing.x+1.25*wav);
    float coatWet=sat(rain);
    float fall=drag*coatWet;
    vec3 flow=vec3(.004*sin(18.73*P.z-.93*P.y),.005*wav,.008*wav+.006*fall);
    vec3 eyeNormal=normalize(N+flow);
    ray=reflect(-view,eyeNormal);
    float d=sat(U.y),lipGain=1.-smoothstep(.075,.934,d);
    float v=sat(dot(view,N));
    float coat=.054+.696*pow(1.-v,4.7);
    // 入口の正面に置いた輝度の測定点と、実際に光を受ける位置のずれを補う。
    bool smallGate=P.z<50.16;
    vec3 focus=northwest?vec3(10.924,1.52,37.623):southeast?vec3(36.97,1.535,69.938):mainGate?(smallGate?vec3(2.62,1.73,47.922):vec3(2.516,1.837,52.577)):vec3(12.102,1.67,67.36);
    float viewId=northwest?6.:southeast?8.:mainGate?(smallGate?0.:2.):4.;
    float down=1.-smoothstep(-.29,.094,ray.y);
    float reach=clamp((lower-.035)/max(-ray.y,.035),.36,20.);
    float hit=mix(mix(5.38,18.,smoothstep(-.24,.66,toward)),reach,down);
    vec3 origin=P-focus;
    vec3 aimAt=normalize(ray*hit+origin*(1.-smoothstep(.6,1.,ray.y))+.000001);
    vec3 fromDay=gateway(aimAt,viewId);
    vec3 fromLights=gateway(aimAt,viewId+1.);
    vec2 ground=P.xz+ray.xz*reach;
    float front=dot(ground-P.xz,outsideDir)-.91*d;
    float outsideSun=smoothstep(-.29,.57,dot(sun.xz,outsideDir));
    float skyward=smoothstep(-.126,.37,ray.y),port=smoothstep(-.211+.25*d,.495+.299*d,toward);
    float outerSun=outsideSun*(1.-.79*d);
    float through=smoothstep(-.344,1.198,front);
    float floorGlow=(.103+through*(1.159+1.724*outsideSun))*(.52+.48*lipGain);
    float gloss=pow(sat(dot(sun,ray)),111.);
    float waterEdge=pow(1.-v,2.)*(.095+.672*outerSun);
    // 水盤、立て札、ベルトの像。床近くでは実位置に合わせて投影し直す。
    float atBoard=0.;
    float axis=ray.x+.104*ray.z;
    if(mainGate&&axis<-.01){
      float t=(-1.457-P.x-.104*(P.z-50.204))/axis;
      vec2 b=vec2(P.z-50.204,P.y)+t*ray.zy;
      float spread=.021+t*.043;
      float signCurved=length(vec2(b.x,(b.y-.081)*.285))-.493;
      float signVisible=1.-smoothstep(-spread,.47*spread,max(signCurved,.087-b.y));
      float barrier=min(min(abs(b.x+.619),abs(b.x-.817)),abs(b.x+2.292));
      float bars=(1.-smoothstep(.0,spread,barrier))*(1.-smoothstep(.878,.963,b.y));
      float black=(1.-smoothstep(.01,spread,abs(b.y-.909)))*smoothstep(-2.42,-2.23,b.x)*(1.-smoothstep(.74,.917,b.x));
      atBoard=smoothstep(.033,.261,b.y)*sat(signVisible*.92+bars*.375+.34*black);
    }else atBoard=0.;
    float bodyDown=smoothstep(2.18,3.652,lower);
    float groupSun=(.078+.922*port)*(.31+.862*lipGain)*(.516+.371*bodyDown+.324*through);
    vec3 baseFilm=vec3(.0105,.0118,.0149)*(.63+.48*lipGain+.264*sky);
    vec3 glint=fromDay*vec3(.973,.957,.94)*(.94+1.681*skyward);
    vec3 scattered=mix(vec3(.231,.236,.254),vec3(1.,.918,.848)*floorGlow,down);
    vec3 lightScene=glint*1.51+scattered;
    lightScene+=gloss*vec3(12.,10.5,9.076);
    lightScene+=vec3(.986,.836,.717)*(.366+1.495*down)*outerSun;
    day=baseFilm+1.015*groupSun*lightScene*coat*(.963-.504*atBoard);
    day+=vec3(.73,.839,1.)*.143*waterEdge;
    day+=fromDay*(1.-port)*.065;
    day+=vec3(.155,.151,.143)*outerSun*(.017+.097*port)*pow(sat(.5+.5*across),4.);
    day+=vec3(.148,.055,.032)*.21*sat(-toward)*(1.-down);
    float solarKick=pow(sat(dot(ray,normalize(vec3(-.523,-.687,.498)))),33.);
    day+=vec3(.176,.171,.156)*solarKick*outerSun;
    day+=vec3(.139,.157,.193)*pow(sat(.91*toward+.26*ray.y+.325*across),34.)*outerSun;
    day*=1.+.039*wav+.022*fall;
    // HET 雨天、5/29 の薄暮、会期中の両脚の小さな照明。足元から内輪に返る2本の鏡面反射。
    // 位置は図面の開口と夜景から推定。外側の照り返しは視線と塗装面の法線から求める。
    vec3 atA=smallGate?vec3(2.864,.078,46.952):vec3(4.438,.076,51.275);
    vec3 atB=smallGate?vec3(2.252,.069,49.632):vec3(3.651,.077,54.129);
    float dotA=sat(dot(ray,normalize(atA-P))),dotB=sat(dot(ray,normalize(atB-P)));
    float flash=pow(dotA,85.)+pow(dotB,113.);
    float softSpot=pow(dotA,13.)+pow(dotB,12.);
    float pool=1.-smoothstep(.29,1.66,lower);
    float lightA=pow(sat(dot(ray,vec3(-.735,-.492,.464))),18.);
    float lightB=pow(sat(dot(ray,vec3(-.416,-.334,-.842))),14.);
    float warm=lightA+.61*lightB;
    float wash=smoothstep(.45,.94,d)*smoothstep(-.66,.29,toward);
    float ring=smoothstep(.728,.994,d)*(.44+.56*(1.-pow(abs(across),3.)));
    vec3 paleWarm=vec3(1.,.772,.427);
    vec3 radiant=vec3(1.,.879,.674);
    vec3 internal=mix(vec3(1.,.285,.085),vec3(1.,.726,.392),pale);
    vec3 environment=fromLights*mix(vec3(3.921,3.733,3.412),vec3(3.143,2.009,.927),west)*(.79+.69*lipGain);
    environment+=internal*(.112+.59*wash)*down;
    environment+=paleWarm*.366*(1.-skyward)*down;
    float power=coat+.026*lipGain;
    evening=vec3(.009,.008,.007)*(.49+.52*lipGain);
    evening+=environment*power*(1.-.61*atBoard);
    evening+=vec3(.137,.183,.297)*sheen*pool*.837;
    if(mainGate){
     float intensity=(.853+.139*pale)*(1.+.28*coatWet)*(.186+.814*smoothstep(1.58,2.71,lower));
     evening+=radiant*(.77*flash+.092*softSpot)*intensity;
     evening+=vec3(1.,.658,.225)*warm*.268*(.48+.52*lipGain);
     evening+=vec3(.044,.041,.031)*pale*(.37+.63*down);
     evening+=internal*(ring*.416+wash*.049)*(.377+down);
     evening+=paleWarm*(.041*pale+.069*ring)*down;
    }
    evening*=1.+.104*wav+.081*fall;
    // 水は上端で分かれ、鋼板の外側を伝う。黒い内輪と小口の映り込みは残す。
    if(U.x>1.045&&U.x<1.092){
     float s=abs(col.g);
     float lag=travelFromRim(col.b-.096)+s*(.643+.167*exp(-.794*s));
     float release=time-lag;
     float a=atan(P.z-51.502,P.x-19.184);
     float feedRate=waterSupply(release,a);
     float breadth=.026+.065*smoothstep(.0,2.1,s);
     float scatterV=turbulence(vec2(s*1.034+.169*brushing.x,release*3.4));
     float path=col.r+.056+.031*(scatterV-.49);
     float around=exp(-path*path/(breadth*breadth));
     float meniscus=turbulence(vec2(path*67.+scatterV,release*18.3));
     float splash=turbulence(vec2(path*136.+scatterV*3.1,release*42.+.156*s));
     float drips=smoothstep(.324,.73,.44*splash+.56*meniscus);
     float amount=(.131+.87*drips)*around*feedRate;
     vec3 waterSky=atmosphere(normalize(ray+.164*vec3(meniscus-.5,.326+drips,splash-.5)));
     vec3 lightStrip=mix(waterSky,vec3(.897,.94,1.),.165+.455*drips);
     day+=lightStrip*amount*(.34+.22*outerSun+.182*sheen);
     evening+=(.21*waterReading(a)+.135*paleWarm)*amount;
    }
    if(U.x>1.14){
      float edge=1.-smoothstep(1.212,1.259,U.x);
      day=vec3(.022,.023,.029)+edge*vec3(.124,.119,.112)*(.83+1.44*outsideSun)*(.60+.64*sky);
      evening=vec3(.019,.018,.018)+edge*paleWarm*(.043+.15*sky)*(.73+.62*warm);
    }
   }else if(U.x>1.5&&U.x<2.5){
    float centre=.5+.5*cos((P.z-52.74)*1.33);
    day=base*(.052+.028*centre+eye*(.615+.113*centre))+vec3(.018,.02,.03)+vec3(.135,.018,.041)*eye;
    if(lower<1.05)day+=vec3(.139,.034,.087)*eye;
    evening=base*vec3(1.411,1.088,.885)*(.593+.44*centre)+lamp*(.069+.132*key+.096*spillway);
   }else if(U.x>2.5&&U.x<3.5){
    float glint=pow(.5+.5*dot(ray,normalize(vec3(-.68,.08,.74))),12.);
    day=base*(.34+.23*sky+glint*.91+sheen*.57)*(1.-inside*.83);
    evening=base*(vec3(.13,.141,.179)+lamp*(glint*.89+.61*sheen)*(.12+.86*inside));
   }else if(U.x>3.5&&U.x<4.5){
    day=base*.27;
    evening=base*4.;
   }else if(U.x>4.5&&U.x<5.5){
    day=base*(.156+.418*eye);
    evening=base*vec3(1.19,1.02,.81);
   }
   // 229-0。西の開口枠、白い掲示、ベルト支柱を別々に照合。入口へ近づくと内観の露出へ戻す。
   float outside=west*(1.-eye);
   if(U.x>.5&&U.x<1.5){
    day+=vec3(.009,.012,.018)*outside*sheen;
   }else if(U.x>4.5&&U.x<5.5){
    day+=outside*base*vec3(.118,.072,.061);
   }else if(U.x>2.5&&U.x<3.5){
    day+=outside*inside*base*vec3(.21,.204,.206);
   }
   gl_FragColor=vec4(haze(mix(day,evening,e),P),alpha);
  }`})
 m.forceSinglePass=true
 return m
}


// 木造リングと同じ図集にある既存の館名板。上端と天端は保ち、映像11.36秒と水面高から下枠を見直す。
export function lifePlinth(ring,low,light){
 if(low)distantGates(low,light)
 const sign=ring.find(o=>o.userData.group===103&&o.userData.label==='signs')
 const p=sign?.geometry.attributes.position
 if(!p)return
 const ids=[]
 for(let j=0;j<p.count;j++){
  if(p.getX(j)<-.49||p.getX(j)>-.09||p.getZ(j)<56.807||p.getZ(j)>60.66||Math.abs(p.getY(j)-.3352)>.002)continue
  ids.push(j)
 }
 for(const j of ids)p.setY(j,.169)
 if(ids.length)p.needsUpdate=true
}
function displays(meshes,light,board,wall,tri){
 const tex=new T.Texture()
 const mat=new T.ShaderMaterial({uniforms:{...light.uniforms,ink:{value:tex}},
  vertexShader:vert,side:T.FrontSide,fragmentShader:varying+air+`
  uniform float captureFloor;
  uniform sampler2D ink;
  void main(){
   if(P.y<captureFloor)discard;
   vec4 c=texture2D(ink,U);
   if(c.a<.42)discard;
   float e=max(night,after);
   vec3 b=pow(c.rgb,vec3(2.16));
   vec3 day=b*.883;
   vec3 dark=b*vec3(1.88,1.60,1.16);
   if(U.y<.49)dark=b*(U.x>.48?.67:.28);
   // 229-0 西の説明板の白い貼紙に合わせる。
   if(P.z<51.)day*=U.y<.64&&U.x<.36?1.08:.578;
   if(P.z<50.&&P.x>8.){day*=mix(vec3(.37,.24,.23),vec3(.87,.77,.79),smoothstep(1.,6.,cameraPosition.x));dark=b*vec3(3.2,2.65,1.84);}
   gl_FragColor=vec4(haze(mix(day,dark,e),P),1.);
  }`})
 const size=1024,p=[],uv=[],index=[]
 function face(a,b,c,d,x,y,w,h){
  const k=p.length/3
  for(const v of [a,b,c,d])p.push(v.x,v.y,v.z)
  for(const [i,j] of [[x,y+h],[x+w,y+h],[x+w,y],[x,y]])uv.push(i/size,1-j/size)
  index.push(k,k+1,k+2,k,k+2,k+3)
 }
 const sign=(z,y)=>V(-.31-.0274*(z-58.726),y,z)
 face(sign(56.921,.167),sign(60.531,.167),sign(60.531,1.437),sign(56.921,1.437),2,2,1020,359)
 // 水底の注意。文字の上を左右から読んでも鏡書きにならないよう、西側を手前にする。
 const front=(u,w)=>V(-.926+w-.0077*u,.043,58.704+u)
 face(front(-.482,0),front(.482,0),front(.482,.235),front(-.482,.235),510,580,500,117)
 const b=(u,y)=>board(u,y).add(V(-.009,0,0))
 const rear=(z,y)=>V(8.907-.264*(z-48),y,z)
 face(rear(46.48,.717),rear(49.65,.717),rear(49.65,2.565),rear(46.48,2.565),405,373,348,194)
 face(b(-.49,.087),b(.49,.087),b(.49,1.813),b(-.49,1.813),8,375,360,639)
 // X03。正面の館名は3-53-0の面に沿わせる。既存の案内用画像の右下だけを使う。
 for(const id of [5018,5019,5020,3350,5038,5040,5047,5054,5056,5059,5071]){
  const k=p.length/3
  for(let j=0;j<3;j++){
   const v=V().fromBufferAttribute(wall,tri[id*3+j])
   const x=-.893*(v.x+1.6267)+.45*(v.z-90.9447)
   p.push(v.x-.002,v.y+.0015,v.z-.004)
   uv.push((651+x*310)/size,1-(875-(v.y-2.581+.171*x)*239)/size)
  }
  index.push(k,k+1,k+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,mat)
 m.name='いのちの未来・入口表示と水面注意'
 mat.addEventListener('dispose',()=>{tex.dispose();tex.image=null})
 m.onBeforeRender=(_r,_s,_c,_g,material)=>{
  if(material!==mat||tex.image)return
  const page=document.createElement('canvas')
  page.width=page.height=size
  const c=page.getContext('2d'),black='#20252c',white='#f2f2ef'
  function text(t,x,y,w,h,color=black,align='left',family='"Hiragino Sans",sans-serif'){
    c.textAlign=align;c.textBaseline='middle';c.font='bold '+h+'px '+family
    c.fillStyle=color;c.fillText(t,x,y,w)
  }
  function line(p,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...p[0])
    for(const xy of p.slice(1))c.lineTo(...xy)
    c.stroke()
  }
  c.fillStyle='#e5ebed';c.beginPath();c.roundRect(1,1,1022,362,[41,41,0,0]);c.fill()
  const pink='#bf516e'
  c.beginPath();c.lineWidth=4.8;c.strokeStyle=pink
  c.arc(111,150,57,Math.PI,Math.PI*2);c.stroke()
  line([[53,150],[73,150],[73,245],[125,201],[71,150],[168,150],[168,202],[123,202]],pink,4.8)
  line([[163,139],[174,139],[174,161],[169,161]],pink,4)
  for(const [x,y,r]of [[63,156,10],[64,156,2.3],[126,157,5]]){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
  }
  c.beginPath();c.moveTo(108,157);c.bezierCurveTo(120,145,132,146,144,157);c.bezierCurveTo(130,168,121,168,108,157);c.stroke()
  text('FUTURE OF LIFE',203,157,420,57,black,'left','Arial,sans-serif')
  text('いのちの未来',203,211,257,36)
  // 竣工後の正面と水盤の右、昼の掲示の企業順に沿う。小さな欧字ロゴの輪郭は近似。
  for(const [y,title] of [[32,'Platinum Partner'],[122,'Silver Partner'],[215,'Bronze Partner'],[272,'Partner'],[308,'Supplier']]){
   text(title,660,y,title.length*4.4,8)
   c.fillStyle='#959490';c.fillRect(666+title.length*4.5,y-5,305-title.length*4.5,9)
  }
  text('HASEKO Group',699,75,174,32,black,'left','Arial Narrow,sans-serif')
  text('HASEKO',657,100,37,10)
  c.fillStyle='#257899';c.fillRect(661,59,9,26)
  c.fillStyle='#c64c60';c.beginPath();c.arc(675,70,5,0,Math.PI*2);c.fill()
  c.fillStyle='#53a67a';c.beginPath();c.moveTo(679,85);c.lineTo(686,58);c.lineTo(694,85);c.fill()
  line([[870,145],[882,139],[891,144]],'#84c350',5)
  line([[863,144],[873,148],[882,145]],'#39a4cd',6)
  for(const [label,x,y,w,col,h]of [
   ['KOKUYO',659,152,86,black],['SHIONOGI',773,150,74,'#33252b'],['sysmex',885,156,60,'#208699'],
   ['JAPAN FEDERATION OF',677,179,52,black,5],['KAIGO BUSINESS PROVIDERS',677,184,52,black,5],
   ['DENSO',742,178,57,'#be363b'],['Crafting the Core',741,190,58,'#ae4447',7],['Hankyu Hanshin Holdings, Inc.',811,184,146,'#6f737a',12],
   ['KYOCERA',671,245,54,'#383335',13],['HEART-S',736,245,63,'#437155'],['Fujikin',818,245,58,'#1376a9'],['HORIBA',890,245,71,'#197bad'],
   ['IWASE COSFA',660,291,44,'#69688a',7],['大阪芸術大学',723,291,42,black,7],['TOYO BEAUTY',791,291,44,'#746452',7],
   ['OSP',660,330,30,'#625e5a',13],['大阪シーリング',660,340,32,black,5],['SHIONO',709,341,26,'#243653',6],['ALSOK',767,335,33,'#254082',9]
  ])text(label,x,y,w,h||16,col)
  for(const [x,y,r,col] of [[762,149,7,'#b1323d'],[667,178,4,'#3a96bd'],[670,183,4,'#c52a49'],[665,245,5,'#d5383e']]){
   c.strokeStyle=col;c.lineWidth=1.7;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
  }
  line([[712,332],[722,324],[731,332]],'#19406a',5)
  line([[711,332],[722,336],[730,332]],'#0c8099',3)
  c.fillStyle='#ebc949';c.fillRect(760,332,6,6)
  c.save();c.translate(8,375)
  c.fillStyle='#2e303c';c.beginPath();c.ellipse(180,640,180,639,0,Math.PI,Math.PI*2);c.fill()
  const note=(str,y,w,h,ink=white)=>text(str,180,y,w,h,ink,'center')
  c.fillStyle='#656d83';c.fillRect(159,19,42,19)
  note('X02',29,35,14);note('シグネチャーパビリオン',46,107,11)
  note('「いのちの未来」',61,141,14)
  note('Signature Pavilion',75,112,9);note('Future of Life',84,110,10)
  // 西口、公式VR 229-0の原寸と下段向き。会期の貼紙を含む。
  // 撮影時に見える印刷の網点を採っている。受付機能やリンクは持たせない。
  const small=(s,x,y,w,h,t=white)=>text(s,x,y,w,h,t,'center')
  c.strokeStyle=white;c.lineWidth=1.35;c.beginPath()
  c.arc(145,101,7,0,Math.PI*2);c.stroke()
  line([[145,96],[145,101],[149,103]],white,1.4)
  small('約',157,101,7,8)
  small('60',168,101,16,11);small('分',181,101,8,9)
  line([[188,94],[188,109]],'#b4b2b6',1)
  small('〜60',202,101,21,11);small('min',222,102,17,8)
  note('本パビリオンは予約制です',115,93,8)
  note('3種類の入館方法があります',124,99,8)
  c.save();c.translate(184,184);c.rotate(-.013)
  c.fillStyle='#edeef5';c.fillRect(-82,-54,164,108)
  c.fillStyle='#535875'
  for(let i=0;i<3;i++)for(let j=0;j<19-i*4;j++)c.fillRect(-73+j*1.7,-49+i*1.8,1,.52)
  const red='#98343c'
  for(const [str,y,w] of [['AD証・デバイス',-24,86],['での入館はできません',-11,117]]){
   small(str,0,y,w,11,red);line([[-w*.5,y+6],[w*.5,y+6]],red,.65)
  }
  c.fillStyle='#f3c35b';c.fillRect(-29,0,58,42)
  for(const y of [1,40]){
   line([[-29,y],[29,y]],'#835b26',1)
   for(let j=-28;j<28;j+=4)line([[j,y],[j+2,y-1.2]],'#664324',1)
  }
  small('24h',19,16,18,9,'#cd5039')
  line([[-2,13],[1,21],[11,21]],'#393338',2.5)
  c.save();c.translate(-7,11);c.rotate(-.44);c.fillStyle='#43464f'
  c.fillRect(-12,-4,23,9);c.fillRect(-14,-2,4,6);c.fillStyle='#8d919b'
  c.fillRect(-12,-4,24,2);c.restore()
  small('防犯カメラ作動中',0,30,54,6.6,'#3b2e2a')
  c.fillStyle='#6c574c';for(let j=-24;j<24;j+=2)c.fillRect(j,35,1,.9)
  c.restore()
  note('本パビリオンを事前登録していない方は',245,134,6)
  note('②当日登録または③キャンセル待ち整理券が必要です。',255,153,6)
  note('If you have not made a reservation for this pavilion,',265,139,5)
  note('please complete the procedures for “Same-Day Registration” or “Waitlist Ticket.”',272,190,5)
  note('②  当 日 登 録',291,96,14)
  note('Same-Day Registration',305,94,8)
  note('「EXPO2025デジタルチケットサイト」からお申し込みください。',322,177,6.4)
  note('Please register on the “Expo2025 Digital Ticket Site.”',331,144,5.3)
  line([[81,347],[279,347]],'#827f88',.74)
  note('③  キャンセル待ち整理券',365,163,13)
  note('Waitlist Ticket',379,104,9)
  for(const [s,y,w,h] of [
   ['キャンセル待ち整理券は本パビリオンへの',394,118,6.7],
   ['ご入館をお約束するものではございません。',404,122,6.6],
   ['A “Waitlist Ticket” does not guarantee admission.',433,124,5.2],
   ['after you receive an email.',451,84,5.1]
  ])small(s,141,y,w,h)
  const banana='#ffdf55'
  small('メールが届きしだい、',96,417,63,6.1)
  small('30',137,415,18,13,banana);small('分',151,417,8,7,banana)
  small('以内にお越しください',189,417,63,6.1)
  small('Please return to this pavilion within',114,444,79,5.2)
  small('30',164,441,18,12,banana);small('minutes',188,443,30,6.6,banana)
  c.fillStyle='#f6f7fb';c.fillRect(226,390,58,59)
  const sampled='vo8omsrvgg80u60r0gn82u70regn9rdj6hegn9gebd3egg9mfnjj0gvpavnl9vg00su8d00083udg0000v7npg0870n5rgbs0v071q43lgu056603lic06408fp6e07ou0vo0j07ngg70h3g6fg871s0g0rg403ucg09s70c0e021u21s030u3gfg0sjgm20q9o0ogioq1k0ufgjs60o8050m43471pjgk6ec71vggk6fe00uogm69707sfgn28f43o10gobem0s1gm062m0to070b1g6vu001o01tou0vpof0e8v0g9go14oo0090o00ss0792do0vv079kcjoe8079go3p83gg92g3pt0gvo0041n7g'
  c.fillStyle='#373448'
  for(let i=0;i<41;i++)for(let j=0;j<41;j++){
   const bits=parseInt(sampled[i*9+Math.floor(j/5)],32)
   if(bits&(16>>(j%5)))c.fillRect(230+j*1.22,394+i*1.23,1.31,1.32)
  }
  note('QRコードをお手元にご準備ください',496,229,13.4)
  note('Have your QR code ready',521,229,17)
  c.restore()
  // 門内掲示の表。公式VRの黒い見出しと7列の写真の明暗を個々に残す。
  // 文言を確かめられない行は、元の印刷で見える字の密度と行の切れ目まで。
  const ink=(x,y,w,h,tone,seed)=>{
   c.fillStyle=tone
   for(let k=0;k<w;k+=h*.73){
    let h0=h*(.69+.31*Math.sin(k*17+seed))
    c.fillRect(x+k,y,h*.54,h0)
   }
  }
  c.save();c.translate(405,373)
  c.fillStyle='#f5f1ea';c.fillRect(0,0,348,194)
  ink(61,12,224,7,'#30282a',23)
  ink(93,23,161,3,'#62534f',51)
  const faces=['6056669','4506762','8685623','9583311']
  for(let j=0;j<7;j++){
   const x=14+46*j
   ink(x+5,34,30,4,'#50474a',j)
   for(let i=0;i<4;i++){
    const y=45+i*34,z=Number(faces[i][j])
    c.fillStyle=['#e2d9c7','#d9cbb4','#baa391','#99877a','#8e7e77','#635b54','#4a494c','#393837','#362522','#211922'][z]
    c.fillRect(x,y,40,21)
    for(let k=0;k<23;k++){
     c.fillStyle=k%3?'#fcf3dd45':'#17182345'
     c.fillRect(x+2+(j*7+i*9+k*11)%29,y+2+(j*13+i*3+k*3)%14,2+k%9,1+k%4)
    }
    ink(x+2,y+23,35,1.8,'#4c454b',j+i)
    ink(x+2,y+26,21+z,1.7,'#716457',z)
   }
  }
  c.restore()
  c.save();c.translate(516,592)
  c.beginPath();c.strokeStyle='#fff';c.lineWidth=5;c.arc(43,46,33,0,Math.PI*2);c.stroke()
  line([[21,22],[65,69]],'#fff',6)
  line([[23,54],[32,50],[42,55],[52,50],[61,54]],'#fff',3)
  text('水に入らないでください',110,31,372,33,'#fff')
  text('Please stay out of the water.',110,68,372,24,'#fff')
  c.restore()
  // X03の正面表記は建築写真01とIv_siMPuyEM 11.63・13.84秒から。
  for(const [j,t] of [...'EXPO2025'].entries()){
   c.save();c.translate(428+13*j,848-3.7*j+.27*j*j);c.rotate(-.31+.053*j)
   text(t,0,0,13,15,black,'center','Arial,sans-serif');c.restore()
  }
  for(const [j,t] of [...'いのちの遊び場'].entries())
   text(t,435+26*j,894-3*j,25,24,black,'center')
  text('Playground of Life : Jellyfish Pavilion',646,925,478,21,black,'center','Arial,sans-serif')
  tex.image=page;tex.anisotropy=4;tex.needsUpdate=true
 }
 meshes.push(m)
}

// 遠景・地図移動の読込中にも開口を保つ。低解像度の四壁は同じ外壁図を残し、
// 3-53-0 の前縁と後縁に合わせて五つの曲面をつなぐ。全て近景と一緒に切り替える。
function distantGates(low,light){
 const shell=low.find(m=>m.userData.group===53&&m.userData.label==='2-2-0')?.geometry
 if(!shell||shell.index.count!==4059)return
 const {position,uv,venue}=shell.attributes
 const p=Array.from(position.array),u=Array.from(uv.array),v=Array.from(venue.array)
 const idx=Array.from(shell.index.array)
 const metal=[],tint=[],faces=[]
 const board=(a,b,c,d,rgb)=>{
  const n=metal.length/3
  for(const q of [a,b,c,d]){metal.push(...q);tint.push(...rgb)}
  faces.push(n,n+1,n+2,n,n+2,n+3)
 }
 // 壁面、開口中心、幅の半分、頂部、張り出した端の中心・半幅・頂部。
 const walls=[
  [334,[[4.59,52.58,1.55,2.83,2.79,52.57,2.24,5.05],[4.73,48.18,1.4,2.75,2.91,47.94,2.02,3.62]]],
  [342,[[12.35,65.44,.74,2.59,12.05,67.46,.76,2.61]]],
  [348,[[35.36,68.27,.694,2.3,36.7,69.72,.91,2.68]]],
  [358,[[11.6,39.34,.82,2.59,11.03,37.94,.84,2.73]]]
 ]
 const sample=(id)=>[position.getX(id),position.getZ(id)]
 const black=[.044,.046,.053],edge=[.26,.235,.221],side=[.208,.168,.152],dark=[.082,.052,.05]
 for(const [face,openings] of walls){
  const offset=face*3,[a,b,c]=idx.slice(offset,offset+3)
  if(venue.getX(a)!==77||venue.getX(b)!==77||position.getY(c)>0)return
  const [ax,az]=sample(a),[bx,bz]=sample(b)
  const span=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/span,dz=(bz-az)/span
  const top=position.getY(a),base=position.getY(c)
  const at=(s,y,back=0)=>[ax+dx*s-dz*back,y,az+dz*s+dx*back]
  const add=(s,y)=>{
   const i=p.length/3
   p.push(...at(s,y));v.push(77)
   u.push(uv.getX(a)+(uv.getX(b)-uv.getX(a))*s/span,uv.getY(a)+(uv.getY(c)-uv.getY(a))*(y-top)/(base-top))
   return i
  }
  let lastTop=add(0,top),lastBot=add(0,base)
  const part=(s,h)=>{
   const head=add(s,top),foot=add(s,h)
   idx.push(lastTop,head,lastBot,head,foot,lastBot)
   lastTop=head;lastBot=foot
  }
  for(const [x,z,r,h,fx,fz,w,H] of openings){
   const mid=(x-ax)*dx+(z-az)*dz
   if(mid-r<=0||mid+r>=span)return
   let prev
   for(let i=0;i<=16;i++){
    const angle=Math.PI*i/16,ca=Math.cos(angle)
    const k=-ca*(.838+.162*ca**4),y=Math.sin(angle)*(1+.08*ca*ca)
    const s=mid+k*r
    // 表裏間に小口を付け、側面から見た輪郭と内側の陰を残す。
    const Y=base+(h-base)*y
    part(s,Y)
    const front=[fx+dx*w*k+(face===334?.10*y:0),base+(H-base)*y,fz+dz*w*k]
    const lip=[front[0]-.056*k*dx,front[1]-.057*y,front[2]-.056*k*dz]
    const wall=at(s,Y),recess=at(s,Y,2.76)
    if(prev){
     board(prev.wall,wall,front,prev.front,black)
     board(prev.front,front,lip,prev.lip,edge)
     board(prev.lip,lip,wall,prev.wall,i>3&&i<13?side:dark)
     board(prev.wall,wall,recess,prev.recess,dark)
    }
    prev={front,lip,wall,recess}
   }
   board(at(mid-r,base,2.78),at(mid+r,base,2.78),at(mid+r,h,2.78),at(mid-r,h,2.78),
    face===334?[.519,.027,.033]:black)
   board(at(mid-r,.08),at(mid+r,.08),at(mid+r,.08,2.8),at(mid-r,.08,2.8),side)
  }
  part(span,base)
 }
 for(const [i] of [...walls].reverse())idx.splice(i*3,6)
 const att=(data,n)=>new T.Float32BufferAttribute(data,n)
 shell.setAttribute('position',att(p,3));shell.setAttribute('uv',att(u,2))
 shell.setAttribute('venue',new T.Uint8BufferAttribute(v,1));shell.setIndex(idx)
 const g=new T.BufferGeometry()
 g.setAttribute('position',att(metal,3));g.setAttribute('color',att(tint,3))
 g.setAttribute('uv',att(new Float32Array(metal.length/3*2),2))
 g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere()
 const hood=new T.Mesh(g,light.material(0,null,[1,1,1],true))
 hood.name='いのちの未来 遠景の五つの門'
 hood.userData={group:53,label:''}
 low.push(hood)
}
