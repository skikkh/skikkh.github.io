// 大屋根リング内周からの五つの連絡路。
// [図上番号,方位角,広い室側の符号,既存床の両端のずれと標高,側廊の下がり]。
// 角度は点群の切り通し、座標の端数は既存デッキ面との取り合い。
import {workbench} from './facility-kit.js'
const roofs=[
  [41,40.41,-1,-.226,-.315,12.445,12.526,.09],
  [42,316.34+22/323*180/Math.PI,1,-.387,-.318,12.154,12.220,.09],
  [43,263.8,1,.062,.151,11.658,11.740,0],
  [44,238.717,-1,.192,.114,12.043,12.125,0],
  [45,179.273,1,.262,.360,12.483,12.565,0]
]
const clamp=v=>Math.max(0,Math.min(1,v))
function frame([id,a,side,near,far,h0,h1,drop]){
  const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180)
  const centre=r=>near+(far-near)*(r-314.9)/14.8
  const at=(t,r)=>[c*r-s*(centre(r)+t*side),s*r+c*(centre(r)+t*side)]
  const local=(x,z)=>{
    const r=x*c+z*s
    return [(z*c-x*s-centre(r))*side,r]
  }
  const [X,Z]=at(0,325)
  return {id,at,local,h0,h1,drop,X,Z}
}
// 既存の単純な箱のうち、廊下側の塞がった面だけを外す。床、柱、外壁、手すりには触れない。
function openSides(geometry,o){
  const p=geometry.attributes.position,ind=geometry.index.array
  const src=new Map()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(y<o.h1-.126||y>o.h1+3.19||Math.abs(x-o.X)>16||Math.abs(z-o.Z)>16)continue
    const [t,r]=o.local(x,z)
    if(Math.abs(t)<2.45&&r>329.75&&r<337)src.set(i,[t,y,r])
  }
  let n=0
  for(let i=0;i<ind.length;i+=3){
    const u=src.get(ind[i])
    if(!u)continue
    const v=src.get(ind[i+1]),w=src.get(ind[i+2])
    if(!v||!w)continue
    const d=k=>Math.max(u[k],v[k],w[k])-Math.min(u[k],v[k],w[k])
    if(d(0)>.115||Math.abs(u[0])<1.1||d(1)<1.98||d(2)<.26)continue
    ind[i+1]=ind[i+2]=ind[i];n++
  }
  geometry.index.needsUpdate=true
  return n
}
// 黒く落ちていた床と無地の壁を、輪郭と高さを変えずに別の材質へ移す。
function finish(geometry,o,kit,walk){
  if(!geometry)return
  const p=geometry.attributes.position,ind=geometry.index.array
  const src=new Map()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(Math.abs(x-o.X)>16||Math.abs(z-o.Z)>16)continue
    const [t,r]=o.local(x,z)
    if(walk){
      if(r<314.46||r>330.06||Math.abs(t)>1.72||Math.abs(y-o.h0-(r-314.9)*.0054)>.041)continue
    }else if(y<o.h1-.126||y>o.h1+3.19||t< -5.6||t>9.28||r<329.72||r>337)continue
    src.set(i,[x,y,z])
  }
  let count=0
  for(let i=0;i<ind.length;i+=3){
    const u=src.get(ind[i])
    if(!u)continue
    const v=src.get(ind[i+1]),w=src.get(ind[i+2])
    if(!v||!w||!walk&&Math.max(u[1],v[1],w[1])-Math.min(u[1],v[1],w[1])<1.98)continue
    kit.surface([u,v,w],[0,1,2],walk?(o.id<43?0xb79e82:0xb8b7b6):0xe2ac73,walk?'床':'板壁')
    ind[i+1]=ind[i+2]=ind[i];count++
  }
  geometry.index.needsUpdate=true
  return count
}
function hall(scene,light,o,walls,deck){
  const {at,X,Z,h1:y,drop,id}=o
  const kit=workbench(scene,light,'リング上トイレ '+id,X,Z,17,()=>0)
  const H=2.22,top=y+H
  // 点群の三つの横断帯。広い室側の端は奥にも切り欠きがある。
  const [a,b,c]=({41:[331.47,333.26,335.65],42:[331.14,332.96,335.66],
    43:[331.11,333.03,335.58],44:[331.04,333.05,335.52],45:[330.99,332.85,335.46]})[id]
  const end=id===42?336.7:336.6
  const hi=({41:2.87,42:3.03,43:2.92,44:2.86,45:2.91})[id]
  const sill=y-drop
  function face(t,r,u,v,lo=sill,h=top){
    kit.strip(at(t,r),at(u,v),lo,h,.103,0xddae7f,'板壁',lo<=sill)
  }
  face(-2.12,a,-2.12,b)
  face(-2.12,b,-1.39,b)
  face(-1.39,b,-1.39,end)
  face(1.39,a,1.39,c)
  face(1.39,a,id===41?4.68:4.34,a)
  if(id===41||id===45)face(1.39,c,2.62,c)
  // 袖壁、梁型、軒天。柱と外壁の前面には重ねない。
  face(-1.39,329.94,-1.39,b,top,y+hi)
  face(1.39,329.94,1.39,a,top,y+hi)
  face(1.39,c,1.39,end,top,y+hi)
  const st=id===41?329.94:330
  kit.slab([at(-1.39,st),at(1.39,st),at(1.39,end),at(-1.39,end)],top,top+.069,0xe5bd93,'板壁')
  face(-1.43,st,1.43,st,top,y+hi)
  // 採れた外周寄りの手前の仕切り。
  face(-3.83,330.04,-3.83,331.91)
  const wallFaces=finish(walls,o,kit,false)
  const deckFaces=finish(deck,o,kit,true)
  // ステンレスの網は既存。点群で両側に連続して見える上桟と手すり。
  const pos=(t,r,h)=>{
    const [x,z]=at(t,r)
    return [x,o.h0+(o.h1-o.h0)*clamp((r-314.9)/14.8)+h,z]
  }
  for(const side of [-1,1]){
    const last=id===41?329.5:329.94
    const first=[316.25,315.95,316.05,315.85,315.45][id-41]
    // 腰高の密度ピーク。列ごとに1.2 m周期と開始位置を照合。
    for(let r=first;r<last-.1;r+=1.2){
      kit.pipe(pos(side*1.473,r,0),pos(side*1.473,r,1.14),.019,0xa7a7a4,'鋼板',8)
      kit.pipe(pos(side*1.473,r,.9),pos(side*1.389,r,.9),.014,0xa7a7a4,'鋼板',8)
    }
    kit.pipe(pos(side*1.473,314.94,1.14),pos(side*1.473,last,1.14),.021,0xa8a7a1,'鋼板')
    kit.pipe(pos(side*1.389,314.94,.9),pos(side*1.389,last,.9),.02,0xc7c2b7,'鋼板')
  }
  kit.pipe(pos(-1.39,end-.11,1.11),pos(1.39,end-.11,1.11),.022,0xaba9a3,'鋼板')
  kit.pipe(pos(-1.39,end-.174,.9),pos(1.39,end-.174,.9),.02,0xc7c2b7,'鋼板')
  const out=kit.end()
  out.group.userData.finish=[wallFaces,deckFaces]
  const wood=out.group.getObjectByName('板壁').material
  wood.fragmentShader=wood.fragmentShader.replace('base*=.89+tile*.237;',`
    vec2 grainDir=normalize(vec2(${(X/325).toFixed(5)},${(Z/325).toFixed(5)}));
    vec2 grainAcross=vec2(-grainDir.y,grainDir.x);
    float along=dot(P.xz,grainDir),across=dot(P.xz,grainAcross);
    float u=abs(dot(n.xz,grainDir))>.65||abs(n.y)>.6?across:along;
    float v=abs(n.y)>.6?along:P.y;
    float joint=abs(fract(u*6.12+.5)-.5);
    float colorStep=texture2D(grain,vec2(floor(u*6.12)*.071,.013)).r;
    float wave=texture2D(grain,vec2(u*.72,v*.097)).r;
    float line=texture2D(grain,vec2(u*1.67+wave*.08,v*.013)).g;
    base*=.628+.198*colorStep+.245*line+.105*wave;
    base*=.74+.26*smoothstep(.0,.014+fwidth(u)*1.6,joint);
    gloss=.092;`)
  for(const m of out.group.children){
    if(m.name==='鋼板')continue
    const amount=m.name==='板壁'?'.088':'.132'
    m.material.fragmentShader=m.material.fragmentShader.replace('if(any(isnan(result))',
      'result+=base*'+amount+'*(1.-after*.924); if(any(isnan(result))')
  }
  o.block=out.block
  out.block=()=>false
  out.group.userData.removed=o.removed
  return out
}
export function skyFacilities(scene,light,ring,sites){
  const g=ring.find(m=>m.userData.group===201)?.geometry
  if(!g)return
  const d=ring.find(m=>m.userData.group===101)?.geometry
  const list=roofs.map(frame)
  for(const o of list){
    o.removed=openSides(g,o)
    sites.items.push(hall(scene,light,o,g,d))
  }
  // 斜面上の別経路と地上は従来の歩行判定を維持。
  sites.roof=(x,z,eye)=>{
    for(const o of list){
      if(Math.abs(x-o.X)>17||Math.abs(z-o.Z)>17||Math.abs(eye-1.67-o.h1)>.94)continue
      const [t,r]=o.local(x,z)
      if(r<314.46||r>337.12||t>9.31||t< -5.57)continue
      if(r<330.14){
        if(Math.abs(t)>1.185)return r>=314.63&&Math.abs(t)<1.94?false:undefined
        return o.h0+(o.h1-o.h0)*clamp((r-314.9)/14.8)
      }
      // 欠測のある奥の個室には経路を推定せず、通行は実測できた前室まで。
      if(r>336.28||o.block(x,z))return false
      if(t< -3.56||t>4.12)return false
      if(t< -1.205&&r>332.71)return false
      if(t>1.188&&r>331.21&&r<335.72)return false
      if(t>1.188&&r>=335.72&&(o.id===41||o.id===45))return false
      if(t>2.56&&r>=335.72)return false
      return o.h1-o.drop*clamp((Math.abs(t)-1.31)*6)
    }
  }
}
