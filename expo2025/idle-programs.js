// 描画に使うプログラムを、描く前に並列で準備する。準備が無いと、初めて画角に入った瞬間に描画がリンクの完了を待って止まる。
// early は会場の組み立て中に置き終えた物を、begin と step は最初の一枚に映らなかった物を表示後の描画の合間に、
// arrive は届いた近景を遠景と差し替える前に扱う。
// 発行は1回に数件。リンクはブラウザの別スレッドで進み、済んだものから送信先の一覧を読み取る。画は変えない。
//
// リンクが済んでも、機種に合わせた仕上げの変換は最初の描画まで行われず、GPU側で1本ずつ進む。OS が前回の結果を持っていれば一瞬で済むが、
// 初めての端末や公開内容が変わった直後は、材質1つに0.1〜3秒かかる。その環境だと分かったとき（slow）だけ、
// 画面をほとんど占めない細部の材質を最初の一枚から外し、表示の直後から1本ずつ仕上げて加える。結果を持つ環境では何も変えない。
const issue=4,budget=3
// 後回しにする基準。画面に占める割合と、費用の大きい本文の長さ。
const tiny=2e-4,costly=40000
// 後回しの物を画面と水面の鏡から外す層。どのカメラも映さない。
const waitingLayer=29
export function idlePrograms(renderer,scene,camera,T){
  const parallel=renderer.isWebGLRenderer&&renderer.extensions.has('KHR_parallel_shader_compile')
  const gl=renderer.getContext()
  let queue=null,linking=[]
  // 準備だけした近景が最初の描画前に消えることがある。プログラムを使い終えた時点でも
  // 並列リンク中なら、移動や建物の入れ替えを待たせず、そのプログラムの破棄だけを遅らせる。
  function protect(program){
    const destroy=program.destroy
    if(typeof destroy!=='function'||!program.program||typeof program.isReady!=='function')return
    program.destroy=function(){
      if(!program.program||pending.has(program))return
      if(gl.isContextLost()||program.isReady())return destroy.call(program)
      pending.set(program,destroy)
      if(!retry)retry=setTimeout(drain,24)
    }
  }
  const pending=new Map()
  let retry
  function drain(){
    retry=null
    for(const [p,destroy]of pending){
      if(p.program&&!gl.isContextLost()&&!p.isReady())continue
      pending.delete(p)
      if(p.program)destroy.call(p)
    }
    if(pending.size)retry=setTimeout(drain,40)
  }
  function compile(list,target){
    const visit=f=>list.forEach(f)
    const before=renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    const programs=renderer.info.programs,start=programs.length
    try{return [...renderer.compile({traverse:visit,traverseVisible:visit},camera,scene)]}finally{
      if(parallel)for(let i=start;i<programs.length;i++)protect(programs[i])
      renderer.setRenderTarget(before)
    }
  }
  // リンクの済んだ材質を外す。途中で解放された材質はプログラムを持たないので、待たずに外れる。
  function settle(list){
    const start=performance.now()
    return list.filter(mat=>{
      if(performance.now()-start>budget)return true
      const program=renderer.properties.get(mat).currentProgram
      if(!program)return false
      if(!program.isReady())return true
      program.getUniforms()
      return false
    })
  }
  // 組み立ての間、GPU側の変換役は空いている。置き終えた物のプログラムをここで発行し、最初の一枚の待ちと重ねる。
  // 材質は後の組み立てで差し替わることがあるので触れず、同じ内容を読む代理で発行する。
  // 内容が変わらなければ同じプログラムが共有され、変わった材質は従来どおり最初の一枚の前に改めて準備される。
  // 置いた直後の細部には、距離の判定で最初の一枚までに隠れる物が多い。heavy では、1本の変換が全体の待ちを決める長い本文だけを扱う。
  const issued=new WeakMap(),stand=[],long=75000,sizes=new WeakMap()
  // 会場の材質は発行の直前に不要な分岐を外すので、外した後の長さで比べる。種別を定数にした専用の材質は常に短い。
  function size(mat){
    if(!mat.isShaderMaterial)return 0
    if(!Object.hasOwn(mat,'onBeforeCompile'))return mat.fragmentShader.length
    if(mat.customProgramCacheKey().startsWith('kind'))return 0
    if(!sizes.has(mat)){
      const shader={vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,uniforms:mat.uniforms,defines:mat.defines}
      mat.onBeforeCompile(shader,renderer)
      sizes.set(mat,shader.fragmentShader.length)
    }
    return sizes.get(mat)
  }
  function early(target,heavy=false,extra=[]){
    if(!parallel)return
    const list=[]
    const take=m=>{
      const a=m.geometry?.attributes
      if(!m.isMesh||!m.material||!a)return
      const kind=[!!m.isInstancedMesh,!!m.instanceColor,!!a.normal,!!a.tangent,a.color?.itemSize].join()
      for(const mat of Array.isArray(m.material)?m.material:[m.material]){
        if(!mat?.visible||heavy&&size(mat)<=long)continue
        const kinds=issued.get(mat)||new Set()
        if(kinds.has(kind))continue
        issued.set(mat,kinds.add(kind))
        const material=Object.create(mat),proxy=Object.create(m)
        material._listeners=undefined
        proxy.material=material
        stand.push(material);list.push(proxy)
      }
    }
    scene.traverseVisible(take)
    extra.forEach(take)
    if(!list.length)return
    compile(list,target)
    gl.flush()
    // 最も長い本文（必ず映る地面）を1つだけ先に仕上げ、かかった時間で環境を見極める。待つのは choose。
    if(heavy)probes.push(...list)
    if(heavy)verdict??=measure(list.reduce((a,b)=>b.material.fragmentShader.length>a.material.fragmentShader.length?b:a),target)
  }
  const wait=ms=>new Promise(done=>setTimeout(done,ms))
  const passed=sync=>gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED
  function fence(){
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    return sync
  }
  // GPU側が追いつくまで待つ。返す時間には、こちらの長い処理で確認が遅れた分を含めない。
  async function complete(){
    const sync=fence()
    let busy=0,last=performance.now()
    do{
      await wait(6)
      const t=performance.now()
      busy+=Math.min(25,t-last);last=t
    }while(!gl.isContextLost()&&!passed(sync))
    gl.deleteSync(sync)
    return busy
  }
  // 仕上げの変換は、頂点の並びと描画先の形式ごとに決まる。同じ並びで面積の無い1枚を描けば、画を変えずに済ませられる。
  const stage=new T.Scene(),shapes=new WeakMap(),kinds=new Map(),none=()=>{}
  stage.matrixWorldAutoUpdate=false
  function sample(a,n){
    const array=new a.array.constructor(a.itemSize*n)
    const b=a.isInstancedBufferAttribute?new T.InstancedBufferAttribute(array,a.itemSize,a.normalized,a.meshPerAttribute):new T.BufferAttribute(array,a.itemSize,a.normalized)
    if(a.gpuType!==undefined)b.gpuType=a.gpuType
    if(a.isFloat16BufferAttribute)b.isFloat16BufferAttribute=true
    return b
  }
  function shape(m){
    const {geometry}=m
    let found=shapes.get(geometry)
    if(found!==undefined)return found
    const list=Object.entries(geometry.attributes)
    if(m.isInstancedMesh)list.push(['/matrix',m.instanceMatrix],['/color',m.instanceColor])
    let key=geometry.isInstancedBufferGeometry?'i':''
    for(const [name,a] of list){
      if(!a)continue
      // 転送後に手放した配列や、組にして詰めた配列は対象にしない。最初の描画で従来どおり準備される。
      if(!a.array||a.isInterleavedBufferAttribute){shapes.set(geometry,null);return null}
      key+='|'+[name,a.array.constructor.name,a.itemSize,a.normalized,a.gpuType,!!a.isFloat16BufferAttribute,a.meshPerAttribute||0].join()
    }
    found=kinds.get(key)
    if(!found){
      const g=geometry.isInstancedBufferGeometry?new T.InstancedBufferGeometry():new T.BufferGeometry()
      if(g.isInstancedBufferGeometry)g.instanceCount=1
      for(const [name,a] of list)if(a&&name[0]!=='/')g.setAttribute(name,sample(a,a.isInstancedBufferAttribute?1:3))
      g.boundingSphere=new T.Sphere()
      found={g,matrix:m.isInstancedMesh?sample(m.instanceMatrix,1):null,color:m.instanceColor?sample(m.instanceColor,1):null,id:kinds.size}
      kinds.set(key,found)
    }
    shapes.set(geometry,found)
    return found
  }
  // 元の物と材質には触れない代理。
  function proxy(m,material,geometry){
    const p=Object.create(m)
    p.material=material;p.geometry=geometry;p.children=[];p.visible=true;p.layers=new T.Layers();p._listeners=undefined
    p.onBeforeRender=p.onAfterRender=none
    return p
  }
  function tinted(m,paint){
    const p=proxy(m,paint,m.geometry)
    if(m.isInstancedMesh)p.instanceColor=null
    return p
  }
  function draw(list,target){
    const before=renderer.getRenderTarget()
    stage.children=list
    renderer.setRenderTarget(target)
    try{renderer.render(stage,camera)}finally{renderer.setRenderTarget(before);stage.children=[]}
  }
  function touch(m,mat,target){
    const s=shape(m)
    if(!s)return false
    const p=proxy(m,mat,s.g)
    p.frustumCulled=false
    if(m.isInstancedMesh){
      p.instanceMatrix=s.matrix;p.instanceColor=s.color;p.count=1;p.boundingSphere=s.g.boundingSphere
    }
    draw([p],target)
    return true
  }
  let verdict=null,slow=false
  const probes=[]
  async function measure(m,target){
    const program=()=>renderer.properties.get(m.material).currentProgram
    while(!gl.isContextLost()&&program()&&!program().isReady())await wait(12)
    // 先に送った画像などの処理が残っていると、その時間まで数えてしまう。済むのを待ってから測る。
    await complete()
    if(gl.isContextLost()||!program()||!touch(m,m.material,target))return false
    finished.add(label(program(),m,target))
    return await complete()>160
  }
  const programOf=mat=>renderer.properties.get(mat).currentProgram
  const all=m=>Array.isArray(m.material)?m.material:[m.material]
  // 仕上げの済んだ組（プログラムと頂点の並び）。
  const finished=new Set(),label=(program,m,target)=>[program.id,shape(m)?.id??-1,target.samples].join('/')
  // 材質ごとの画面の割合を、1色で塗った小さな画像の画素数で測る。隠れた部分は数えない。
  function sift(batch,target){
    const groups=new Map(),list=[],long=mat=>mat.isShaderMaterial&&mat.fragmentShader.length>costly
    const flat=id=>new T.MeshBasicMaterial({color:new T.Color().setRGB((id&255)/255,(id>>8)/255,0),side:T.DoubleSide,toneMapped:false,fog:false})
    const backdrop=flat(0)
    for(const m of batch.children){
      shape(m)
      const mat=m.material
      if(Array.isArray(mat)||!mat?.visible||!long(mat)||mat.transparent&&mat.depthWrite){
        if(!Array.isArray(mat)&&mat?.visible&&!mat.transparent)list.push(tinted(m,backdrop))
        continue
      }
      const done=programOf(mat)
      if(done&&finished.has(label(done,m,target))){list.push(tinted(m,backdrop));continue}
      const key=mat.customProgramCacheKey()+JSON.stringify(mat.defines)
      let same=groups.get(mat.fragmentShader)
      if(!same)groups.set(mat.fragmentShader,same=new Map())
      let group=same.get(key)
      if(!group){
        group={meshes:[],pixels:0,id:0}
        same.set(key,group)
      }
      group.meshes.push(m)
    }
    const found=[...groups.values()].flatMap(same=>[...same.values()])
    found.forEach((group,i)=>{
      group.id=i+1
      group.paint=flat(group.id)
      for(const m of group.meshes)list.push(tinted(m,group.paint))
    })
    if(!found.length)return
    const w=Math.max(1,Math.round(target.width/3)),h=Math.max(1,Math.round(target.height/3)),pixels=new Uint8Array(w*h*4)
    const picture=new T.WebGLRenderTarget(w,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    draw(list,picture)
    renderer.readRenderTargetPixels(picture,0,0,w,h,pixels)
    picture.dispose()
    for(let i=0;i<pixels.length;i+=4){
      const group=found[pixels[i]+pixels[i+1]*256-1]
      if(group)group.pixels++
    }
    const out=new Set()
    for(const group of found){
      group.paint.dispose()
      // 前の画角で後回しにした物が大きく映る位置へ移ったら、すぐに戻して一緒に準備する。
      if(group.pixels>tiny*w*h){group.meshes.forEach(back);continue}
      group.meshes=group.meshes.filter(m=>{
        out.add(m)
        if(held.has(m))return false
        held.add(m)
        return true
      })
      if(group.meshes.length)later.push(group)
    }
    backdrop.dispose()
    later.sort((a,b)=>!!a.quiet-!!b.quiet||b.pixels-a.pixels)
    batch.children=batch.children.filter(m=>!out.has(m))
  }
  // 後回しの物は、画面と水面の鏡を描く間だけ外す。影と、館の写り込みの撮影には最初から含める。
  // 写り込みは一度しか撮らないことがあり、欠けたまま残るのを防ぐ。
  const held=new Set(),masks=[],back=m=>held.delete(m)
  function hide(){
    for(const m of held){masks.push(m,m.layers.mask);m.layers.set(waitingLayer)}
  }
  function show(){
    for(let i=0;i<masks.length;i+=2)masks[i].layers.mask=masks[i+1]
    masks.length=0
  }
  // 最初の一枚の対象を決める。見極めが間に合わないほどリンクに時間がかかるなら、それも初めての環境とみなす。
  async function choose(batch,target){
    slow=await Promise.race([verdict||false,wait(2500).then(()=>true)])
    // 組み立ての長い処理と重なると、確かめる回数が足りずに短く数えることがある。手の空いたここで、別の長い本文をもう1つ測る。
    if(!slow&&!gl.isContextLost()){
      const m=probes.find(m=>programOf(m.material)?.isReady()&&shape(m)&&!finished.has(label(programOf(m.material),m,target)))
      if(m)slow=await measure(m,target)
    }
    probes.length=0
    if(slow&&!gl.isContextLost())sift(batch,target)
  }
  // 対象の材質を1本ずつ仕上げる。こちらの処理は塞がないので、進み具合の表示と操作は続く。
  async function polish(list,target,tick,live=()=>true){
    if(!slow)return
    const work=new Map()
    for(const m of list)for(const mat of all(m)){
      const program=mat?.visible&&programOf(mat)
      if(!program)continue
      const key=label(program,m,target)
      if(!finished.has(key)&&!work.has(key))work.set(key,[m,mat])
    }
    let i=0
    polishing++
    try{
      for(const [key,[m,mat]] of work){
        if(gl.isContextLost()||!live())return
        // 途中で終えた分は未処理のまま残し、実際に描いたものだけを済みとする。
        if(touch(m,mat,target))await complete()
        finished.add(key)
        tick?.(++i,work.size)
      }
    }finally{polishing--}
  }
  // 視点が0.6秒動いていないか。
  let pose='',moved=0
  function still(now){
    const text=camera.matrixWorld.elements.join()
    if(text!==pose){pose=text;moved=now}
    return now-moved>600
  }
  // 表示後に、後回しの物を1つずつ仕上げて加える。1つ済むごとに間を空け、操作と描画を続けられるようにする。
  const later=[]
  let current=null,resting=0,polishing=0,busyUntil=0
  function reveal(target){
    const now=performance.now()
    // リンクは並列に進むので、仕上げの順番を待つ間に発行しておく。
    for(const group of later.filter(group=>!group.issued).slice(0,3)){
      group.issued=true
      compile(group.meshes.filter(m=>m.parent),target)
    }
    if(current){
      if(!passed(current.sync))return true
      gl.deleteSync(current.sync)
      current.group.meshes.forEach(back)
      const spent=now-current.since
      resting=now+(current.group.quiet?Math.max(200,Math.min(1200,2*spent)):Math.max(30,Math.min(400,spent)))
      current=null
      return true
    }
    if(!later.length)return false
    if(now<resting||later[0].quiet&&!still(now))return true
    const i=later.findIndex(group=>group.meshes.every(m=>all(m).every(mat=>programOf(mat)?.isReady()!==false)))
    if(i<0)return true
    const [group]=later.splice(i,1)
    for(const m of group.meshes)for(const mat of all(m)){
      const program=programOf(mat)
      if(!m.parent||!program||finished.has(label(program,m,target)))continue
      finished.add(label(program,m,target))
      touch(m,mat,target)
    }
    current={group,sync:fence(),since:now}
    return true
  }
  function begin(){
    if(!parallel)return
    const seen=new Set()
    queue=[]
    scene.traverseVisible(m=>{
      if(!m.isMesh||!m.material)return
      let wanted=false
      for(const mat of Array.isArray(m.material)?m.material:[m.material]){
        if(!mat?.visible||seen.has(mat))continue
        seen.add(mat)
        if(!renderer.properties.get(mat).currentProgram)wanted=true
      }
      if(wanted)queue.push(m)
    })
  }
  function step(target){
    if(slow&&reveal(target)||!queue)return
    if(queue.length){
      // 待つ間に区画の入れ替えで外れた物は扱わない。
      const list=queue.splice(0,issue).filter(m=>m.parent)
      linking.push(...compile(list,target))
      return
    }
    linking=settle(linking)
    if(linking.length)return
    queue=null
    // 初めての環境では、まだ映っていない物の仕上げも、視点が止まっている間に進めておく。
    if(slow){
      const seen=new Set(finished)
      scene.traverseVisible(m=>{
        if(!m.isMesh)return
        const fresh=all(m).filter(mat=>mat?.visible&&programOf(mat)).map(mat=>label(programOf(mat),m,target)).filter(key=>!seen.has(key))
        if(!fresh.length)return
        fresh.forEach(key=>seen.add(key))
        later.push({meshes:[m],pixels:0,issued:true,quiet:true})
      })
    }
    // 代理が持つ参照だけを返す。使われなかったプログラムはここで解放される。
    for(const material of stand.splice(0))material.dispatchEvent({type:'dispose'})
  }
  const pause=()=>new Promise(done=>setTimeout(done,12))
  // 上限を過ぎたら従来どおりそのまま差し替える。初めての環境では、残りの仕上げがまとめて走ると数十秒止まるので、遠景のまま長く待つ。
  async function arrive(meshes,target,signal,images,limit=slow?60000:1500){
    if(!parallel)return
    const end=performance.now()+limit,list=[]
    const live=()=>!signal.aborted&&performance.now()<end
    for(const m of meshes)m.traverseVisible(o=>{if(o.isMesh&&o.material)list.push(o)})
    let work=[]
    for(let i=0;i<list.length&&live();){
      const start=performance.now()
      while(i<list.length&&performance.now()-start<budget)work.push(...compile(list.slice(i,i+=issue),target))
      await pause()
    }
    work=[...new Set(work)]
    while(work.length&&live()){
      work=settle(work)
      if(work.length)await pause()
    }
    if(work.length)return
    await polish(list,target,null,live)
    for(const t of images(renderer,list)){
      if(!live())return
      renderer.initTexture(t)
      await pause()
    }
  }
  return {early,begin,step,arrive,choose,sift,polish,hide,show,get slow(){return slow},
    // 仕上げの途中か。この間の描画の途切れは、端末の描画の速さを表さない。
    // 戻した物が鏡や影に初めて映るときの途切れも含めるため、終わってから2.5秒は続いているとみなす。
    get busy(){
      const now=performance.now()
      if(current||polishing>0||slow&&queue||later.some(group=>!group.quiet))busyUntil=now+2500
      return now<busyUntil
    },
    settled:()=>Promise.resolve(verdict)}
}
