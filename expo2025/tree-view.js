import * as T from './lib/three.module.min.js'

// canopy.js の頂点式の上界。向きと風の位相によらず収まる球を求める。
// 木の高さだけでは横に傾いた樹冠や下に伸びた根を除外してしまう。
function envelope(shape){
  const {position:p,limb,seedData:seed,ending:end}=shape.attributes
  let axis=0,low=0,high=0,bark=0,leaf=0,flutter=0
  function include(attribute,i){
    const y=attribute.getY(i)
    axis=Math.max(axis,Math.hypot(attribute.getX(i),attribute.getZ(i)))
    low=Math.min(low,y)
    high=Math.max(high,y)
  }
  for(let i=0;i<p.count;i++){
    include(p,i)
    const k=seed.getX(i),r=Math.hypot(limb.getX(i),limb.getY(i),limb.getZ(i))
    if(k<.5){
      const taper=seed.getW(i)
      bark=Math.max(bark,taper>0?r*.5/taper:r)
    }else{
      if(k<1.5&&end){
        if(!(end.getW(i)>=0&&end.getW(i)<=1))return null
        include(end,i)
      }
      leaf=Math.max(leaf,r*1.38)
      flutter=Math.max(flutter,.017*Math.abs(seed.getZ(i)))
    }
  }
  const wind=Math.max(low*low,high*high)*Math.hypot(1,.355)
  return (a,k,s,i)=>{
    let crown=0
    for(let j=8;j<16;j++)crown=Math.max(crown,Math.abs(a[k+j]))
    const width=axis*crown+Math.sqrt(a[k+4]**2+a[k+5]**2)
    const h=a[k+3],delta=Math.max(bark*Math.abs(a[k+6]),leaf)
    const motion=wind*(.8*(.079+.024*Math.abs(a[k+17]))+.013)+flutter
    s[i]=a[k];s[i+1]=a[k+1]+h*(low+high)*.5;s[i+2]=a[k+2]
    s[i+3]=Math.sqrt(width*width+(h*(high-low)*.5)**2)+delta+motion+.05
  }
}

function batch(mesh){
  const shape=mesh.geometry
  const {stand,stem,extA,extB,foliageSeed,root,apex,limb,seedData}=shape.attributes
  // 株は20成分、目の前の葉枝は8成分。葉枝は上界を持つ形状だけを絞る。
  const parts=root&&shape.userData.bounds?[root,apex]:[stand,stem,extA,extB,foliageSeed]
  const buffer=parts[0]?.data,stride=4*parts.length
  if(!buffer||buffer.stride!==stride||!limb||!seedData||
    !parts.every((a,i)=>a?.data===buffer&&a.offset===4*i&&a.itemSize===4))return
  // 節のテクスチャから立てる株は、頂点属性だけでは広がりが決まらない。形状側の上界を使う。
  const bounds=shape.userData.bounds??envelope(shape)
  if(!bounds)return
  // 遷移時にクリップ空間へ移す条件は樹木ごとの距離と seedData.y。
  // 面内で値が変わる新モデルは遷移中のインスタンスを除外しない。
  const indices=shape.index?.array
  let shared=!!indices
  if(shared&&!root)for(let i=0;i<indices.length;i+=3){
    const v=seedData.getY(indices[i])
    if(v!==seedData.getY(indices[i+1])||v!==seedData.getY(indices[i+2])){shared=false;break}
  }
  const source=buffer.array,capacity=buffer.count
  const balls=new Float64Array(4*capacity)
  const visible=new Float32Array(source.length),kept=new Uint8Array(capacity)
  // 投影別の選別とは別に、転送用配列の各位置が元の何番かを同じ版の間だけ覚える。
  const slots=capacity<=65536?new Uint16Array(capacity):new Uint32Array(capacity)
  let version=-1,used=0,count=0,active=false,seen=0,packed=0
  function select(planes,bit){
    if(!mesh.visible)return
    active=true
    count=shape.instanceCount
    const changed=buffer.version!==version
    if(changed){
      for(let i=0;i<count;i++)bounds(source,i*stride,balls,i*4)
    }
    // 同じ位置からの海面・路面・本画面は一つの転送で使えるよう和集合を保持。
    // カメラが動いたときは古い範囲を最大8投影分だけ余分に描く。
    // venue-branches.js は0房のとき転送を省き、版が変わらない。前の距離の葉を残さない。
    if(changed||!count)packed=0
    if(changed||!bit||!count){
      kept.fill(0,0,count)
      seen=0
      used=0
    }
    if(!(seen&bit)){
      let added=false
      outer:for(let i=0;i<count;i++){
        if(kept[i])continue
        if(shared||!source[i*20+18]){
          const j=i*4,x=balls[j],y=balls[j+1],z=balls[j+2],r=-balls[j+3]
          for(let k=0;k<6;k++){
            const plane=planes[k],n=plane.normal
            if(n.x*x+n.y*y+n.z*z+plane.constant<r)continue outer
          }
        }
        kept[i]=1
        added=true
      }
      seen|=bit
      if(added){
        // インスタンスの元の順序を保ち、同一深度での描き順を変えない。
        let size=0,first=-1,end=0
        for(let i=0;i<count;i++)if(kept[i]){
          if(size>=packed||slots[size]!==i){
            if(first<0)first=size
            end=size+1
            slots[size]=i
            for(let j=0;j<stride;j++)visible[size*stride+j]=source[i*stride+j]
          }
          size++
        }
        used=packed=size
        if(first>=0){
          // 直前の投影が転送前に省かれた場合、未反映の範囲も含めて送り直す。
          if(buffer.updateRanges.length){first=0;end=size}
          buffer.clearUpdateRanges()
          buffer.addUpdateRange(first*stride,(end-first)*stride)
          if(!changed)buffer.needsUpdate=true
        }
      }
    }
    mesh.visible=used>0
    shape.instanceCount=used
    buffer.array=visible
    version=buffer.version
  }
  function invalidate(){
    seen=0
    kept.fill(0,0,count)
    used=0
  }
  function restore(){
    if(!active)return
    active=false
    buffer.array=source
    shape.instanceCount=count
    mesh.visible=true
  }
  return {select,restore,invalidate}
}

export function treeView(scene,cutouts){
  const groups=cutouts.map(({m})=>batch(m)).filter(Boolean)
  if(!groups.length)return
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  const previous=Array.from({length:8},()=>new T.Matrix4())
  let n=0
  const before=scene.onBeforeRender,after=scene.onAfterRender
  // Three.js がシーンの行列を更新してから属性を転送するまでの間だけ絞る。
  // 主画面に加え、影と各反射の非対称な投影もそれぞれのカメラで判定。
  scene.onBeforeRender=function(renderer,root,camera,target){
    before.call(this,renderer,root,camera,target)
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    let i=0
    const cache=camera.isPerspectiveCamera&&camera.parent?.type!=='CubeCamera'
    if(cache){
      while(i<n&&!matrix.equals(previous[i]))i++
      if(i===n){
        if(n===previous.length){
          for(const g of groups)g.invalidate()
          i=n=0
        }
        previous[n++].copy(matrix)
      }
    }
    frustum.setFromProjectionMatrix(matrix)
    // 影用の直交カメラと環境マップの各面は視野が異なるので共有しない。
    const bit=cache?1<<i:0
    for(const g of groups)g.select(frustum.planes,bit)
  }
  scene.onAfterRender=function(renderer,root,camera){
    for(const g of groups)g.restore()
    if(!camera.isPerspectiveCamera||camera.parent?.type==='CubeCamera')for(const g of groups)g.invalidate()
    after.call(this,renderer,root,camera)
  }
}
