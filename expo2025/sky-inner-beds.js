import * as T from './lib/three.module.min.js'
import {innerSites} from './sky-inner-sites.js'

// RU-in 735・732・797・791・786・781・775・769・759・752・747。
// 木道より約10cm高い既存の段を、元の頂点と同じ高さ・UVで縁と土に分ける。
function innerGround(scene,ring,material,sky){
  const parts=[]
  let count=0
  for(const m of ring)if(m.userData.group===100){
    parts.push({start:count,m})
    count+=m.geometry.index.count/3
  }
  if(count!==704273)throw Error('大屋根内周の段を再照合してください')
  // 100群24部分は同じ ring 画像・仕上げ。分割した木縁も一つにまとめる。
  const soil={p:[],color:[]},wood={p:[],uv:[]},edges=[]
  for(const site of innerSites){
    const bounds=new T.Box3(),floor=[]
    for(const [id,inside,rest] of site.cut){
      const {start,m}=parts.findLast(part=>part.start<=id)
      const geo=m.geometry,idx=geo.index.array,k=(id-start)*3
      const {position,uv}=geo.attributes
      const [a,b,c]=[idx[k],idx[k+1],idx[k+2]]
      const x=position.getX(a),z=position.getZ(a)
      const u=position.getX(b)-x,v=position.getZ(b)-z,s=position.getX(c)-x,t=position.getZ(c)-z
      const det=u*t-s*v
      if(Math.abs(det)<1e-6||Math.abs(Math.hypot(x,z)-308.5)>1.6)throw Error('内周植栽の段の位置が不一致')
      for(const data of [inside,rest]){
        const ground=data===inside,dest=ground?soil:wood
        for(let j=0;j<data.length;j+=6){
          // 量子化後に潰れた小面は除外し、上面の法線を揃える。
          const dx=Math.fround(data[j+2])-Math.fround(data[j]),dz=Math.fround(data[j+3])-Math.fround(data[j+1])
          const sx=Math.fround(data[j+4])-Math.fround(data[j]),sz=Math.fround(data[j+5])-Math.fround(data[j+1])
          const cross=dx*sz-dz*sx
          if(Math.abs(cross)<1e-10)continue
          for(const i of (cross<0?[j,j+2,j+4]:[j,j+4,j+2])){
            const X=data[i],Z=data[i+1],r=((X-x)*t-(Z-z)*s)/det,q=((Z-z)*u-(X-x)*v)/det
            const Y=(1-r-q)*position.getY(a)+r*position.getY(b)+q*position.getY(c)
            dest.p.push(X,Y,Z)
            if(ground){
              bounds.expandByPoint(new T.Vector3(X,Y,Z))
              const l=.93+.045*Math.cos(X*2.9)+.06*Math.sin(Z*3.7)
              dest.color.push(.245*l,.198*l,.132*l)
            }else for(const f of ['getX','getY'])dest.uv.push((1-r-q)*uv[f](a)+r*uv[f](b)+q*uv[f](c))
          }
        }
      }
      // 原面の通し番号を維持し、切り分けた分だけ描画面積を0にする。
      idx[k+1]=idx[k+2]=a
      geo.index.needsUpdate=true
      floor.push(inside)
    }
    edges.push({bounds,floor})
  }
  for(const [mat,{p,color,uv}] of [[material,soil],[parts[0].m.material,wood]]){
    if(!p.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    if(color)g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const m=new T.Mesh(g,mat)
    m.name=color?'内周の土':'内周の木縁'
    scene.add(m)
  }
  const previous=sky.blocked
  sky.blocked=(x,z,eye)=>{
    if(previous(x,z,eye))return true
    const r2=x*x+z*z
    if(r2<307**2||r2>310**2)return false
    for(const {bounds:{min,max},floor} of edges){
      if(x<min.x||x>max.x||z<min.z||z>max.z||eye<min.y+1||eye>max.y+2.34)continue
      for(const f of floor)for(let k=0;k<f.length;k+=6){
        const u=f[k+2]-f[k],v=f[k+3]-f[k+1],s=f[k+4]-f[k],t=f[k+5]-f[k+1]
        const a=x-f[k],b=z-f[k+1],det=u*t-s*v
        if(Math.abs(det)<1e-12)continue
        const i=(a*t-b*s)/det,j=(b*u-a*v)/det
        if(i>=-1e-7&&j>=-1e-7&&i+j<=1.0000001)return true
      }
    }
    return false
  }
}

// 実写の葉、褐色の穂、低い花の輪郭。種は特定しない。頂点は半径1、丈1の中に収める。
function innerTuft(style,mobile,spread){
  const p=[],colors=[],indices=[],blades=[],heads=[]
  function vertex(x,y,z,r,g,b,l){
    p.push(x,y,z)
    colors.push(r*l,g*l,b*l)
    return p.length/3-1
  }
  const flowers=style>=4,spikes=style===3
  const n=mobile?9:13
  for(let j=0;j<n;j++){
    const at=indices.length
    const a=2.399963*j,c=Math.cos(a),s=Math.sin(a)
    const bend=.22+.73*((j*7)%15)/14
    const h=(flowers?.61:spikes?.79:1)*(1-.34*((j*5)%13)/12)
    const w=(mobile?.097:.069)*(flowers?1.38:1)
    const pale=.84+.16*(j%4)/3
    function leaf(d,y,width,l){
      return vertex(c*d-s*width,h*y,s*d+c*width,.336+.085*bend,.52-.056*bend,.123+.041*bend,l*pale)
    }
    if(spread){
      // 視49～55。元の面数を維持し、幅広の葉束を高さと向きの異なる細葉に開く。
      const count=bend>(mobile?.64:.3)?4:2
      for(let k=0;k<count;k++){
        const b=a+1.61*k,dx=Math.cos(b),dz=Math.sin(b)
        const t=(j+13*k),f=((t*11)%17)/16
        const root=.13+.38*((t*7)%19)/18,reach=.36+.61*f
        const ht=(spikes?.78:1)*(.99-.26*f-.24*((t*7)%13)/12)
        const w=(mobile?.1:.063)*(.80+.30*((t*4)%11)/10)
        const hue=.358+.102*f,light=.92+.12*((t*3)%7)/6
        const seg=(r,y,off,l)=>vertex(dx*r-dz*off,y,dz*r+dx*off,hue,.51-.024*f,.138+.042*f,l*light)
        const left=seg(root,0,-w,.65),right=seg(root,0,w,.95)
        indices.push(left,seg(reach,ht,.17*Math.sin(t*3.79),1.42),right)
      }
      blades.push(indices.splice(at))
      continue
    }
    const root=leaf(.048,0,0,.46),left=leaf(bend*.34,.61,-w,.79),right=leaf(bend*.34,.63,w,.94)
    indices.push(root,left,right)
    if(bend>(mobile?.64:.3)){
      const l=leaf(bend*.69,.97-.30*bend,-w*.52,1.03)
      const r=leaf(bend*.69,.98-.30*bend,w*.52,1.15)
      indices.push(left,l,right,right,l,r,l,leaf(bend,1-.63*bend,0,1.34),r)
    }else indices.push(left,leaf(bend,1-.52*bend,0,1.22),right)
    blades.push(indices.splice(at))
  }
  // 穂と花の茎も同じ株に組み、足元の光量を落として葉群に接続。
  if(flowers||spikes)for(let j=0;j<(mobile?3:5);j++){
    const at=indices.length
    const a=2.4*j,c=Math.cos(a),s=Math.sin(a),d=spread?.36+.108*j:.23+.12*j
    const x=c*d,z=s*d,y=.89-.07*(j%3)
    const stem=(t,off)=>vertex(x*t-s*off,y*t,z*t+c*off,.34,.40,.14,.54+.47*t)
    const b=stem(0,-.011),e=stem(0,.011),l=stem(1,-.009),r=stem(1,.009)
    indices.push(b,l,e,l,r,e)
    if(spread){
      // 内12。穂の先が一様な菱形にそろわないよう、軸の両側に高さの異なる穂をつける。
      for(let k=0;k<4;k++){
        const t=j*4+k,b=a+k*2.399963,dx=Math.cos(b),dz=Math.sin(b)
        const ht=y+.11-.019*((t*7)%6)
        const d=.19+.04*((t*7)%5),w=mobile?.114:.09
        const k0=.98/Math.max(.98,Math.hypot(x+dx*d,z+dz*d))
        const tx=(x+dx*d)*k0,tz=(z+dz*d)*k0
        const r=.59+.048*((t*5)%4)
        const u=vertex(x*r-dz*w,y*r,z*r+dx*w,.39,.197,.117,1)
        const v=vertex(x*r+dz*w,y*r,z*r-dx*w,.63,.306,.167,1)
        indices.push(u,vertex(tx,ht,tz,.69,.421,.26,1),v)
      }
    }else if(spikes){
      const tip=vertex(x*1.21,y+.11,z*1.21,.73,.48,.29,1)
      const base=stem(.87,0),w=.057
      for(const [u,v] of [[c,s],[-s,c]]){
        const i=vertex(x-u*w,y,z-v*w,.46,.215,.116,1)
        const k=vertex(x+u*w,y,z+v*w,.59,.30,.162,1)
        indices.push(base,i,k,i,tip,k)
      }
    }else{
      const rgb=style===4?[.99,.57,.067]:style===5?[.88,.185,.116]:[.85,.64,.86]
      const center=vertex(x,y,z,.88,.46,.16,.85)
      const n=mobile?5:8
      for(let k=0;k<n;k++){
        const outer=(theta,scale)=>vertex(x+.125*scale*Math.cos(theta),y+(.041+.034*Math.cos(theta-a))*scale,z+.125*scale*Math.sin(theta),...rgb,1+.09*Math.cos(theta))
        const angle=a+2*Math.PI*k/n
        indices.push(center,outer(angle,.88),outer(angle+5.6/n,1))
      }
    }
    heads.push(indices.splice(at))
  }
  let high=0
  for(let i=1;i<p.length;i+=3)high=Math.max(high,p[i])
  for(let i=1;i<p.length;i+=3)p[i]/=high
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  // 最も高い茎と外に張る葉は常に残し、追加の細葉だけを末尾にまとめる。
  const order=[...blades.slice(0,3),...heads.slice(0,1),...blades.slice(3,5),...heads.slice(1),...blades.slice(5)]
  const stops=[]
  for(const piece of order){
    indices.push(...piece)
    stops.push(indices.length)
  }
  g.setIndex(indices)
  g.computeVertexNormals()
  return {g,stops,base:heads.length?4:3}
}

export function innerSkyBeds(scene,light,ring,sky,mobile){
  const material=light.material(0,null,[1,1,1],true)
  innerGround(scene,ring,material,sky)
  // 色は深緑、黄緑、薄褐、赤褐、黄橙、赤、淡紫、明るい緑。全距離で同じ根・同じ形を使う。
  const palette=[[.73,.81,.83],[1.31,1.16,.94],[1.52,.92,1.31],[1.04,.83,.91],[1,1,1],[1,1,1],[1,1,1],[.94,1.09,.87]]
  const plots=[],templates=new Map(),matrix=new T.Matrix4(),color=new T.Color()
  for(const {id,roots} of innerSites){
    const batches=new Map()
    for(const row of roots){
      const type=row[4],style=type===7||type<3?0:type
      if(!batches.has(style))batches.set(style,[])
      batches.get(style).push(row)
    }
    for(const [style,list] of batches){
      const spread=style===0&&[4,6,10,11,12].includes(id)||style===3&&id===12
      const key=spread?style+10:style
      if(!templates.has(key))templates.set(key,innerTuft(style,mobile,spread))
      const {g,stops,base}=templates.get(key)
      const geometry=new T.BufferGeometry().setIndex(g.index)
      for(const key in g.attributes)geometry.setAttribute(key,g.attributes[key])
      const m=new T.InstancedMesh(geometry,material,list.length)
      m.name='内周草花'+id+'-'+style
      for(let i=0;i<list.length;i++){
        const [X,Z,width,height,type,value]=list[i]
        const x=.01*X,z=.01*Z,h=sky.slab(x,z)
        if(h===undefined)throw Error('内周植栽の支持面を再照合してください '+id)
        const a=Math.atan2(z,x)+i*2.399963,c=Math.cos(a)*width*.01,s=Math.sin(a)*width*.01
        matrix.set(c,0,-s,x,0,height*.01+.003,0,h-.003,s,0,c,z,0,0,0,1)
        m.setMatrixAt(i,matrix)
        m.setColorAt(i,color.setRGB(...palette[type]).multiplyScalar(.01*value))
      }
      m.computeBoundingSphere()
      plots.push({geometry,stops,base,sphere:m.boundingSphere})
      scene.add(m)
    }
  }
  // 全株と主葉は常時同じ。遠方で幅が一画素に満たない細部のみ段階的に省く。
  // 各区間で位置・色・頂点を共有し、移動時の再生成や差し替えをしない。
  return (p,fov)=>{
    const scale=Math.min(1,Math.tan(fov*Math.PI/360)/.566)
    for(const {geometry,stops,base,sphere} of plots){
      const d=sphere.distanceToPoint(p)*scale
      const skip=Math.max(0,Math.floor((d-84)/13))
      const count=stops[Math.max(base,stops.length-skip)-1]
      if(count!==geometry.drawRange.count)geometry.setDrawRange(0,count)
    }
  }
}
