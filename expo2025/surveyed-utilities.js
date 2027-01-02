import {record,follow} from './ext-l-ink.js'
// 第110回基準。棟ごとの測定は「設備・交通51棟」の部材.tsvを参照。
// 座標は場内m。既存の高精細区画にだけ追従し、地形・衝突・共通照明には介入しない。
import * as T from './lib/three.module.min.js'
import {hallCounter,trimHallCounter} from './hall-counter.js'
import {utilityParts} from './utility-parts.js'
import {southParts} from './ext-i-south-stop.js'

function build(parts,material,id) {
  // 梁は6面、折板は1山3面。円柱の上蓋だけ独立した三角形になる。
  let quads=0,caps=0
  for(const p of parts){
    switch(p[0]){
      case 0:quads+=6;break
      case 1:quads++;break
      case 2:quads+=p[7];if(p[8]!==null)caps+=p[7];break
      case 3:quads+=3*p[8];break
      case 4:quads+=24*p[4].length;break
      case 5:quads+=18+(p[4]<0?4:p[4]>0?10:0);break
      case 6:quads+=8*(p[2].length-1);break
    }
  }
  const count=quads*4+caps*3
  const pos=new T.Float32BufferAttribute(count*3,3)
  const color=new T.Float32BufferAttribute(count*3,3)
  const uv=new T.Float32BufferAttribute(count*2,2)
  const Index=count>65535?T.Uint32BufferAttribute:T.Uint16BufferAttribute
  const index=new Index(quads*6+caps*3,1),indices=index.array
  let vertex=0,offset=0
  const point=(p,rgb,emission)=>{
    pos.setXYZ(vertex,p[0],p[1],p[2])
    color.setXYZ(vertex,((rgb>>16)&255)/255,((rgb>>8)&255)/255,(rgb&255)/255)
    uv.setXY(vertex++,emission,0)
  }
  const push=(a,b,c,d,rgb,emission=0)=>{
    const n=vertex
    point(a,rgb,emission);point(b,rgb,emission);point(c,rgb,emission);point(d,rgb,emission)
    indices[offset++]=n;indices[offset++]=n+1;indices[offset++]=n+2
    indices[offset++]=n;indices[offset++]=n+2;indices[offset++]=n+3
  }
  const plus=(a,u,s=1)=>a.map((v,k)=>v+u[k]*s)
  const v3=a=>new T.Vector3(...a)
  function beam(a,b,w,h,c){
    const x=v3(b).sub(v3(a)).normalize()
    const z=x.clone().cross(Math.abs(x.y)>.99?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize()
    const y=z.clone().cross(x).multiplyScalar(h*.5).toArray()
    const u=z.multiplyScalar(w*.5).toArray()
    const end=p=>[plus(plus(p,y),u),plus(plus(p,y,-1),u),plus(plus(p,y,-1),u,-1),plus(plus(p,y),u,-1)]
    const l=end(a),r=end(b)
    for(let k=0;k<4;k++){
      const j=(k+1)%4
      push(l[k],l[j],r[j],r[k],c)
    }
    push(l[3],l[2],l[1],l[0],c)
    push(...r,c)
  }
  for(const [type,c,...p] of parts){
    if(type===0)beam(...p,c)
    if(type===1){
      const [a,b,c1,d]=p
      push(a,b,c1,d,c,p[4])
    }
    if(type===2){
      const [x,z,y0,y1,r,n,cap]=p
      const ring=(k,y)=>[x+r*Math.cos(k*2*Math.PI/n),y,z+r*Math.sin(k*2*Math.PI/n)]
      for(let k=0;k<n;k++){
        const a=ring(k,y0),b=ring(k,y1),d=ring(k+1,y1),e=ring(k+1,y0)
        push(a,b,d,e,c)
        if(cap!==null){
          const j=vertex
          point([x,y1,z],cap,0);point(d,cap,0);point(b,cap,0)
          indices[offset++]=j;indices[offset++]=j+1;indices[offset++]=j+2
        }
      }
    }
    if(type===3){
      const [a,b,u,n,w,h,count,distance]=p
      // 隣接する折板の目の両斜面と頂部。始端・終端は面の勾配に従う。
      for(let k=0;k<count;k++){
        const section=o=>[-.5,-.23,.23,.5].map((v,j)=>plus(plus(o,u,distance*k+v*w),n,j===0||j===3?-.002:h))
        const l=section(a),r=section(b)
        for(let j=0;j<3;j++)push(l[j],r[j],r[j+1],l[j+1],c)
      }
    }
    if(type===6){
      // 東ゲート北停留所。芯線を一続きの丸管にして途中の小口を出さない。
      const [line,d]=p
      let z,prev
      for(let i=0;i<line.length;i++){
        const x=v3(line[Math.min(i+1,line.length-1)]).sub(v3(line[Math.max(0,i-1)])).normalize()
        if(!z)z=x.clone().cross(Math.abs(x.y)>.92?new T.Vector3(0,0,1):new T.Vector3(0,1,0))
        z.addScaledVector(x,-x.dot(z)).normalize()
        const y=z.clone().cross(x)
        const row=[]
        for(let k=0;k<8;k++){
          const angle=k*Math.PI/4
          row.push(v3(line[i]).addScaledVector(y,d*.5*Math.cos(angle)).addScaledVector(z,d*.5*Math.sin(angle)).toArray())
        }
        if(prev)for(let k=0;k<8;k++){
          const j=(k+1)%8
          push(prev[k],prev[j],row[j],row[k],c)
        }
        prev=row
      }
    }
    if(type===5){
      // 透かし、木の小壁、黒い筐体に納めた表示面。背後にも奥行きを付ける。
      const [rim,back,mode]=p
      const center=rim.reduce((a,q)=>plus(a,q,1/6),[0,0,0])
      const inset=(s,d)=>rim.map(q=>plus(plus(q,plus(center,q,-1),s),back,d))
      const surround=(a,b,t)=>{
        for(let k=0;k<6;k++){
          const j=(k+1)%6
          push(a[k],a[j],b[j],b[k],t)
        }
      }
      const cap=(a,t,e=0)=>{
        push(a[0],a[1],a[2],a[3],t,e)
        push(a[0],a[3],a[4],a[5],t,e)
      }
      const inner=inset(.065,0),rear=inset(.065,1)
      surround(rim,inner,c)
      surround(inner,rear,0xab8e78)
      surround(rear,inset(0,1),c)
      if(mode<0){
        cap(inset(.065,.21),c)
        cap(rear,0xa88b75)
      }else if(mode>0){
        const front=inset(.114,-.46)
        surround(inset(.114,1),front,0x1a191d)
        cap(inset(.114,1),0x171a22)
        cap(front,0x17191e,mode)
      }
    }
    if(type===4){
      const [o,u,lows,beamW,depth]=p
      const at=(x,y)=>[o[0]+u[0]*x,o[1]+y,o[2]+u[1]*x]
      for(const [x,y,w,h] of lows){
        for(const v of [y,y+h])beam(at(x-beamW/2,v),at(x+w+beamW/2,v),depth,beamW,c)
        for(const t of [x,x+w])beam(at(t,y+beamW/2),at(t,y+h-beamW/2),beamW,beamW,c)
      }
    }
  }
  if(vertex!==count||offset!==indices.length)throw new Error('設備・交通の面数が不一致 '+id)
  const g=new T.BufferGeometry()
  g.setAttribute('position',pos)
  g.setAttribute('color',color)
  g.setAttribute('uv',uv)
  g.setIndex(index)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const obj=new T.Mesh(g,material)
  obj.name='設備・交通 '+id
  obj.visible=false
  return obj
}

// 化けるLABOの六角柱。形状や順序が変わった版では外さない。
function removeHull(meshes) {
  const targets=[[443,373,4],[6245,6103,16]],ops=[]
  for(const [total,at,count] of targets){
    const geo=meshes.find(m=>m.userData.group===64&&m.geometry.index.count===total*3)?.geometry
    if(!geo)return false
    const idx=geo.index.array,p=geo.attributes.position
    for(let j=3*at;j<3*(at+count);j++){
      const k=idx[j]
      if(Math.abs(Math.hypot(p.getX(k)-638.542,p.getZ(k)-538.211)-1.907)>.011||
        Math.min(Math.abs(p.getY(k)+.026),Math.abs(p.getY(k)-8.211))>.006)return false
    }
    ops.push(()=>geo.setIndex([...idx.slice(0,at*3),...idx.slice((at+count)*3)]))
  }
  for(const fn of ops)fn()
  return true
}

export function surveyedUtilities(scene,light,byGroup){
  const items=new Map(),mat=light.material(5,null,[1,1,1],true)
  let tower=false,south=false,hall=false
  // 第2便の外殻に対応する折板と設備を一度だけ組む。近景でも同じ実測部材を使う。
  const ridges=new Set(),railings=new Set()
  let stack=null
  if(byGroup['36']?.lo.some(m=>m.userData.label==='2-sky-3')){
    const checked=new Set([98,100,104,155,186,188,189,190,197,202,204,209,221,231,235,237,239,247,250,261,284])
    const rails=new Set([233,240,245])
    for(const [key,rows] of Object.entries(utilityParts)){
      const shared=[]
      for(const row of rows){
        const i=row[0]
        if(checked.has(i)){
          const roof=row[1].filter(p=>p[0]===3)
          if(roof.length){shared.push(...roof);ridges.add(i)}
        }
        if(key==='64'&&rails.has(i)){shared.push(...row[1]);railings.add(i)}
        if(key==='64'&&i===232){
          // 六角の仮外殻。下面4面と側面・上面16面を座標で見分け、全て一致する時だけ外す。
          const remove=[]
          for(const m of byGroup[key].lo){
            if(m.userData.label&&m.userData.label!=='2-2-0')continue
            const g=m.geometry,p=g.attributes.position,ix=g.index.array
            const ok=j=>Math.abs(Math.hypot(p.getX(j)-638.542,p.getZ(j)-538.211)-1.907)<.011&&
              Math.min(Math.abs(p.getY(j)+.026),Math.abs(p.getY(j)-8.211))<.006
            for(let j=0;j<ix.length;j+=3){
              if(ix[j]!==ix[j+1]&&ok(ix[j])&&ok(ix[j+1])&&ok(ix[j+2]))remove.push([ix,j,!!m.userData.label])
            }
          }
          if(remove.length===20&&remove.filter(x=>x[2]).length===16){
            stack=build(row[1],mat,i)
            for(const [ix,j]of remove)ix[j+1]=ix[j+2]=ix[j]
            stack.visible=true
            scene.add(stack)
          }
        }
      }
      if(shared.length){
        const top=build(shared,mat,'屋根 '+key)
        // 東の倉庫の折板は、屋根の面（ext-j-depot.js）と同じ灰色にそろえる。青いままだと、重なりがまだらに見える。
        if(key==='64'){const c=top.geometry.attributes.color;for(let i=0;i<c.count;i++)if(c.getZ(i)-c.getX(i)>.04)c.setXYZ(i,.414,.431,.438)}
        top.visible=true
        scene.add(top)
      }
    }
  }
  return {
    install(key,meshes){
      const data=utilityParts[key]
      if(!data)return
      if(key==='0')northSurface(meshes)
      if(key==='46')south=southOpening(meshes)
      if(key==='68')cellLight(meshes)
      if(key==='64'){tower=removeHull(meshes);roundVessels(meshes)}
      if(key==='55')hall=trimHallCounter(meshes)
      if(items.has(key))return
      const list=[]
      for(const row of data){
        const i=row[0]
        if(key==='24'&&(i===149||i===151))continue
        if(i===236||railings.has(i)||(i===232&&stack))continue
        let parts=i===224?null:row[1]
        if(ridges.has(i)){
          parts=parts.filter(p=>p[0]!==3)
          if(!parts.length)continue
        }
        // 東案内所の窓・入口・文字はservice-info-east.js。ここには帯と屋根だけを残す。
        if(i===99)parts=parts.filter(q=>q.slice(2,q[0]?6:4).every(p=>p[1]>4.2))
        let foodDoor
        if(i===155)[parts,foodDoor]=foodParts(parts)
        // 南の停留所の木は、実写149-0（夕方）とwood.jpの昼（曇り）の写真に共通する淡い木の色。
        const obj=i===224?hallCounter(light,mat):build(i===211?southParts(parts).map(p=>p[1]===0xdeae78?[p[0],0xc7ab8b,...p.slice(2)]:p):parts,i===102?eastLowLight(light):i===101?northSteel(light):i===211?southFinish(light):(i===228||i===275)?waterfrontFinish(light):mat,i)
        if(i===155){
          const door=build(foodDoor,mat,'155 戸')
          door.visible=true
          obj.add(door,foodName(light))
        }
        scene.add(obj)
        list.push([i,obj])
      }
      items.set(key,list)
    },
    update(p){
      if(stack)stack.visible=!byGroup['64'].hi||tower
      for(const [key,list] of items)for(const [id,obj]of list){
        // 東の水辺棟は鏡面館と同一区画。携帯の反射六面を撮り終わるまで
        // 低精細の外壁から窓枠や吊り箱だけが突き出さないよう本体に追従。
        if(id===228){
          const host=byGroup[key].hi?.find(m=>m.userData.label==='3-60-0')
          if(!host){obj.visible=false;obj.removeFromParent();continue}
          if(obj.parent!==host)host.add(obj)
        }
        // 店内が載っている間は、閉じた戸と店名の近似を休ませる。離れて店内が外れると元へ戻る。
        if(id===155)for(const m of obj.children)m.visible=!byGroup[key].hi?.grandFood
        const s=obj.geometry.boundingSphere
        obj.visible=!!byGroup[key].hi&&(id!==224||hall)&&(id!==211||south)&&(id===224|| (id===232?tower:s.center.distanceToSquared(p)<(s.radius+110)**2))
      }
    }
  }
}

// 64-10、12、17。等半径の10・11角の側面を、同じ上下端・同じUVで弧に細分。
// 64-17の台と各上蓋は保持。上蓋の外縁だけ側面の弧まで拡張。
function roundVessels(meshes){
  const mesh=meshes.find(m=>m.userData.group===64&&m.userData.label==='3-64-0')
  if(!mesh)return
  const g=mesh.geometry,{position:p,uv,venue}=g.attributes
  if(!p||!uv||!venue||Object.keys(g.attributes).length!==3)return
  const I=g.index.array,rows=[
    [643.67341,536.83954,.4757,-.026,2.897,10],
    [642.55192,535.83970,.4757,-.026,2.987,10],
    [657.35518,520.24449,.893,1.17,2.941,11]
  ]
  const keep=[],items=[],sides=rows.map(()=>[])
  for(let j=0;j<I.length;j+=3){
    const a=I[j],b=I[j+1],c=I[j+2]
    if(p.getX(a)>641&&p.getX(a)<659&&p.getZ(a)>519&&p.getZ(a)<538){
      const k=rows.findIndex(([x,z,r,y0,y1])=>{
        if(Math.abs(Math.hypot(p.getX(a)-x,p.getZ(a)-z)-r)>.006)return false
        const h=[p.getY(a),p.getY(b),p.getY(c)]
        return Math.abs(Math.min(...h)-y0)<.006&&Math.abs(Math.max(...h)-y1)<.006&&
          [b,c].every(t=>Math.abs(Math.hypot(p.getX(t)-x,p.getZ(t)-z)-r)<.006)
      })
      if(k!==-1){sides[k].push([a,b,c]);continue}
    }
    keep.push(a,b,c)
  }
  if(rows.some((v,k)=>sides[k].length!==2*v[5]))return
  function middle(a,b,t,x,z,r,arc){
    const mix=(s,e)=>s+(e-s)*t
    const dx=mix(p.getX(a),p.getX(b))-x,dz=mix(p.getZ(a),p.getZ(b))-z
    const s=arc?r/Math.hypot(dx,dz):1
    items.push([x+dx*s,mix(p.getY(a),p.getY(b)),z+dz*s,mix(uv.getX(a),uv.getX(b)),mix(uv.getY(a),uv.getY(b)),venue.getX(a)])
    return p.count+items.length-1
  }
  for(const [k,faces] of sides.entries()){
    const [x,z,r,,top]=rows[k]
    for(const face of faces){
      // a,b 同じ高さ、c は一方の鉛直上または下。傾斜辺も同じ曲率を与える。
      const at=face.findIndex((v,i)=>Math.abs(p.getY(v)-p.getY(face[(i+1)%3]))<.01)
      if(at<0)return
      const a=face[at],b=face[(at+1)%3],c=face[(at+2)%3]
      const left=Math.hypot(p.getX(c)-p.getX(a),p.getZ(c)-p.getZ(a))<.01
      let l=a,h=left?c:a,cap=a
      for(let j=1;j<=4;j++){
        const next=j===4?b:middle(a,b,j/4,x,z,r,true)
        const d=j===4?(left?b:c):middle(left?c:a,left?b:c,j/4,x,z,r,true)
        if(l!==h)keep.push(l,next,h)
        if(next!==d)keep.push(next,d,h)
        if(Math.abs(p.getY(a)-top)<.01){
          const q=j===4?b:middle(a,b,j/4,x,z,r,false)
          if(cap!==l)keep.push(next,l,cap)
          if(q!==next)keep.push(q,next,cap)
          cap=q
        }
        l=next;h=d
      }
    }
  }
  for(const [name,attr,start] of [['position',p,0],['uv',uv,3],['venue',venue,5]]){
    const size=attr.itemSize,arr=new attr.array.constructor(attr.array.length+items.length*size)
    arr.set(attr.array)
    for(const [j,row] of items.entries())for(let k=0;k<size;k++)arr[attr.array.length+j*size+k]=row[start+k]
    g.setAttribute(name,new T.BufferAttribute(arr,size))
  }
  g.setIndex(keep)
  g.computeBoundingSphere()
  mesh.userData.vesselFaces=sides.map(v=>v.length)
}

// 高精細68の最後の2棟のみ。先頭の大棟は変更しない。
// 点灯中の実写にあるガラス面の光と角の反射だけを扱い、上映内容は作らない。
function cellLight(meshes){
  const obj=meshes.find(o=>o.userData.group===68&&o.userData.label==='3-68-0')
  if(!obj||obj.geometry.index.count!==6570*3)return
  const g=obj.geometry,idx=g.index.array,p=g.attributes.position,mat=obj.material
  const main='void main(){',end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!mat.vertexShader.includes(main)||!mat.fragmentShader.includes(end)||!mat.fragmentShader.includes(main))return
  const id=new Uint8Array(p.count)
  for(let j=5790*3;j<idx.length;j++){
    const k=idx[j],x=p.getX(k),z=p.getZ(k),a=j>=6306*3
    if(a?(x< -69.4||x> -60.5||z<72.5||z>84.4):(x< -78||x> -56.2||z<81.5||z>98.2))return
    if(id[k]&&id[k]!== (a?1:2))return
    id[k]=a?1:2
  }
  for(let j=0;j<5790*3;j++)if(id[idx[j]])return
  g.setAttribute('cellPart',new T.BufferAttribute(id,1))
  mat.vertexShader=mat.vertexShader.replace(main,'attribute float cellPart; varying float cellID;\n'+main+'cellID=cellPart;')
  mat.fragmentShader=mat.fragmentShader.replace(main,'varying float cellID;\n'+main).replace(end,`
  if(cellID>.5&&power>0.){
    bool a=cellID<1.5;
    vec2 q=P.xz-vec2(-60.614,81.328);
    float u=dot(q,vec2(-.59967,-.80024));
    if(a&&abs(dot(q,vec2(.80024,-.59967)))<.026&&u>.29&&u<4.70&&P.y>.19&&P.y<4.23){
      float edge=min(min(u-.29,4.70-u),min(P.y-.19,4.23-P.y));
      result+=vec3(.365,.544,.702)*power*(.57+.43*smoothstep(.0,.61,edge))*(.65+.35*smoothstep(.3,4.4,u));
    }
    vec2 cyan=P.xz-(a?vec2(-65.58,76.88):vec2(-61.85,82.92));
    float pool=(1.-smoothstep(1.04,2.35,length(cyan)))*(1.-smoothstep(.5,2.42,P.y));
    result+=vec3(.004,.608,.696)*power*pool;
    vec2 mid=a?vec2(-64.73,77.13):P.x< -67.?vec2(-70.75,86.94):vec2(-64.64,84.63);
    vec2 v=P.xz-mid;
    float baseY=mid.x< -67.?6.11:4.75;
    float localY=P.y-baseY;
    float warm=(1.-smoothstep(1.26,2.28,length(v)))*smoothstep(-.66,.04,localY)*(1.-smoothstep(2.05,2.48,localY));
    float inside=smoothstep(.05,.70,-dot(n.xz,v));
    result+=vec3(.965,.389,.102)*warm*power*(.116+.79*inside)*(.98-.19*localY);
  }
  `+end)
  mat.needsUpdate=true
}

// グランドフードコート（155）の戸口の部材だけを、壁の枠から分ける。30〜35は両引き戸、
// 21は戸の中央の縦桟（戸の上の小窓の分は残す）、27は下枠（戸口の両脇は残す）。
function foodParts(parts){
  const frame=[],door=[]
  const piece=(p,u,v)=>{
    const at=t=>p[2].map((n,k)=>n+(p[3][k]-n)*t)
    return [p[0],p[1],at(u),at(v),...p.slice(4)]
  }
  const along=(p,q)=>Math.hypot(q[0]-p[0],q[2]-p[2])
  parts.forEach((p,i)=>{
    if(i>=30&&i<=35)door.push(p)
    else if(i===21){
      const t=(parts[28][2][1]-p[2][1])/(p[3][1]-p[2][1])
      door.push(piece(p,0,t));frame.push(piece(p,t,1))
    }else if(i===27){
      const l=along(p[2],p[3]),u=along(p[2],parts[20][2])/l,v=along(p[2],parts[22][2])/l
      frame.push(piece(p,0,u),piece(p,v,1));door.push(piece(p,u,v))
    }else frame.push(p)
  })
  return [frame,door]
}

// 西面の入口。正面から見て横方向の増加は世界座標で(-.308249,0,.951306)。
function foodName(light){
  const c=document.createElement('canvas')
  c.width=512;c.height=184
  const ctx=record(c)
  ctx.fillStyle='#f2f3ed'
  ctx.fillRect(0,0,512,184)
  ctx.fillStyle='#a62727'
  ctx.fillRect(26,17,460,61)
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  ctx.font='bold 46px "Hiragino Kaku Gothic ProN",sans-serif'
  ctx.fillText('グランドフードコート',256,49,449)
  ctx.fillStyle='#152950'
  ctx.font='italic bold 40px sans-serif'
  ctx.fillText('GRAND FOOD COURT',256,109,460)
  const tex=new T.CanvasTexture(c)
  tex.anisotropy=4
  const material=follow(light.material(0,tex,[1,1,1]),tex)
  material.side=T.FrontSide
  const sign=new T.Mesh(new T.PlaneGeometry(1.47,.529),material)
  sign.name='グランドフードコート 西面'
  sign.rotation.y=-1.884148184
  sign.position.set(-669.2945,2.678,-537.5323)
  return sign
}

// 東ゲート南 46-5。既存の弧のうち、木立のように抜けている部分だけを木格子に交換。
// 頂部の平面、東端、中央の鋼柱および他の停留所には触らない。
function southOpening(meshes){
  const rules=[
    ['',4172,[[893,35]],487.494,3.302,59.309],
    ['3-46-0',29060,[[4391,6],[4399,2],[4412,2],[4415,58],[4484,57]],486.426,2.484,58.163]
  ]
  const swaps=[]
  for(const [label,count,ranges,x,y,z] of rules){
    const g=meshes.find(m=>m.userData.label===label&&m.userData.group===46)?.geometry
    if(!g||g.index.count!==count*3)return false
    const raw=g.index.array,p=g.attributes.position
    const ref=raw[3*(count===4172?893:4415)]
    if(Math.hypot(p.getX(ref)-x,p.getY(ref)-y,p.getZ(ref)-z)>.008)return false
    for(const [at,n] of ranges){
      for(let k=3*at;k<3*(at+n);k++){
        const j=raw[k]
        if(p.getX(j)<484.45||p.getX(j)>487.84||p.getZ(j)<58.01||p.getZ(j)>64.26||
          p.getY(j)<.27||p.getY(j)>3.46)return false
      }
    }
    // 日本館の看板など、同じ区画の他棟による頂点参照を保持。
    swaps.push(()=>{
      for(const [at,n] of ranges)for(let k=3*at;k<3*(at+n);k+=3)raw[k+1]=raw[k+2]=raw[k]
      g.index.needsUpdate=true
    })
  }
  for(const swap of swaps)swap()
  return true
}

// 写真の発光色の一例。広告や時系列は再生しない。照明の変更は南停留所の追加材に限定。
function southFinish(light){
  const m=light.material(5,null,[1,1,1],true)
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  m.fragmentShader=m.fragmentShader.replace(end,`
    if(U.x>.5){
      vec3 lamp=U.x<1.5?vec3(.064,.756,.94):vec3(.954,.365,.068);
      // 昼の表示面は、実写149-0とwood.jpの昼の写真で地が黒い。映る映像は再現せず、点灯は夜だけにする。
      result+=lamp*(.012+power*.72);
    }else if(power>.0){
      float u=dot(P.xz-vec2(483.78783,58.57986),vec2(.974886,-.222704));
      float t=clamp((u-6.)/25.,0.,1.);
      float fade=smoothstep(2.54,3.12,P.y)*smoothstep(2.,5.8,u);
      result+=power*fade*mix(vec3(.095,.158,.80),vec3(.46,.078,.73),t)*(.36+.41*abs(n.y));
    }
  `+end)
  return m
}

// リング上から水辺を向いた実写。上段の赤い光と下段の白い光のみ。
// 上映状態は既存の waterNight に従う。独立の時刻・点滅・場外への光は作らない。
function waterfrontFinish(light){
  const m=light.material(5,null,[1,1,1],true)
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  m.fragmentShader=m.fragmentShader.replace(end,`
    if(U.x>2.5){
      if(waterNight<.5)discard;
      if(U.x<3.5){
        float low=1.-smoothstep(4.42,5.42,P.y);
        result=vec3(.367,.074,.095)*(.52+low*.55);
      }else result=vec3(.646,.656,.636);
    }
  `+end)
  return m
}

// 0-4 Shellver。菊川工業の正面夕景に写る上部の透かしと内側の鋼管の色。
// 共通の光源は増やさず、当該棟の面・丸管だけを既存の日没係数で変化させる。
function northShade(mat,frame){
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  if(!mat.fragmentShader.includes(end))return
  mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(${frame?'true':'building==115.'}){
    vec2 localXZ=P.xz-vec2(443.77162,-247.97298);
    float u=dot(localXZ,vec2(.9565327,.2916252));
    float v=dot(localXZ,vec2(-.2916252,.9565327));
    float height=P.y;
    ${frame?'':`
      // 頂部右側。菊川10〜12の空が透ける側に限定。
      if(u>5.12&&u<10.37&&height>6.31-.051*(10.37-u)*(10.37-u))discard;
      float inside=clamp(-dot(n.xz,vec2(-.2916252,.9565327))*.76-.62*n.y,.0,1.);
      vec3 steel=mix(vec3(.655,.711,.746),vec3(.354,.399,.435),inside);
      float lum=dot(result,vec3(.21,.7,.09));
      result=mix(result,steel*(.68+.45*lum),.58*(1.-power));
    `}
    if(power>0.){
      float mid=smoothstep(1.67,4.53,height);
      vec3 hue=mix(vec3(.052,.598,1.0),vec3(.407,.968,.402),mid);
      hue=mix(hue,vec3(1.,.643,.212),smoothstep(4.76,5.82,height));
      float amount=${frame?
        'mix(.68,1.58,smoothstep(.08,1.45,v))*(.48+.52*abs(dot(n,normalize(vec3(.17,-.67,-.78)))))':
        '(.012+.50*inside)*(.47+.53*smoothstep(.18,1.21,v))+.165*smoothstep(1.3,3.3,v)*(1.-smoothstep(.48,1.55,height))'};
      result+=power*hue*amount;
    }
  }
  `+end)
}
function northSurface(meshes){
  for(const m of meshes){
    if(m.userData.group!==0||!m.material?.defines?.FACADES||!m.geometry.attributes.venue?.array.includes(115))continue
    northShade(m.material,false)
    m.userData.northStop=true
  }
}
function northSteel(light){
  const mat=light.material(5,null,[1,1,1],true)
  northShade(mat,true)
  return mat
}

// 0-5 道路と北停留所に面した2面のみ。大和ハウスの俯瞰夕景で光が見える箇所。
function eastLowLight(light){
  const mat=light.material(5,null,[1,1,1],true)
  const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
  mat.fragmentShader=mat.fragmentShader.replace(end,`
    if(U.x>.5){
      if(U.x<1.5){
        result+=power*vec3(.952,.871,.689);
      }else{
        if(power<.001)discard;
        float amount=U.x<2.5?.68:.37;
        result=mix(result,vec3(.985,.817,.450)*amount,power);
      }
    }
  `+end)
  return mat
}
