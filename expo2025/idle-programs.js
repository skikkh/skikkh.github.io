// 描画に使うプログラムを、描く前に並列で準備する。準備が無いと、初めて画角に入った瞬間に描画がリンクの完了を待って止まる。
// early は会場の組み立て中に置き終えた物を、begin と step は最初の一枚に映らなかった物を表示後の描画の合間に、
// arrive は届いた近景を遠景と差し替える前に扱う。
// 発行は1回に数件。リンクはブラウザの別スレッドで進み、済んだものから送信先の一覧を読み取る。画は変えない。
//
// 会場には、離れている間は隠しておき、近づくと現れる物が多い。行き先を切り替えると、それが数十件まとまって初めて画角に入る。
// guard は通常の描画の間だけ働き、用意の済んでいない物をその回だけ描かずに準備へ回し、済んだものから加える。
// 描画の途中でリンクの完了を待たないので、画面と操作は止まらない。一度描けた物は飛ばさない。
// 影とガラス面の写り込みは次に動くまで描き直さないので、shadow と pane は足りなかった物が揃ったところで描き直させる。
// 館が一度だけ撮る写り込みと撮影は対象にしない。欠けたまま残るのを防ぐ。撮る側が待てる作りなら、準備が揃うまで撮影の方を待たせる
// （compileAsync を使う鏡面と、capture）。
//
// リンクが済んでも、機種に合わせた仕上げの変換は最初の描画まで行われず、GPU側で1本ずつ進む。OS が前回の結果を持っていれば一瞬で済むが、
// 初めての端末や公開内容が変わった直後は、材質1つに0.1〜3秒かかる。その環境だと分かったとき（slow）だけ、
// 画面をほとんど占めない細部の材質を最初の一枚から外し、表示の直後から1本ずつ仕上げて加える。結果を持つ環境では何も変えない。
const issue=4,budget=3
// 同時に進めるリンクの本数。多く重ねると、変換役が描画と操作の時間まで使い切り、途中の領域も一度に増える。
const several=8
// 1回の描画の前に送る画像の画素数の目安。大きな画像は1枚ずつになる。
const quota=3e6
// 後回しにする基準。画面に占める割合と、費用の大きい本文の長さ。
const tiny=2e-4,costly=40000
// 後回しの物を画面と水面の鏡から外す層。どのカメラも映さない。
const waitingLayer=29
// images は、渡した物に使う画像のうち、まだ送っていない大きなものを返す関数。
export function idlePrograms(renderer,scene,camera,T,images,startSignal){
  const parallel=renderer.isWebGLRenderer&&renderer.extensions.has('KHR_parallel_shader_compile')
  const gl=renderer.getContext()
  // 準備だけした近景が最初の描画前に消えることがある。プログラムを使い終えた時点でも
  // 並列リンク中なら、移動や建物の入れ替えを待たせず、そのプログラムの破棄だけを遅らせる。
  // 鏡面や館が独自に発行する物もあるので、描画器が登録する全てのプログラムに付ける。
  const linked=new WeakSet()
  function protect(program){
    const {destroy,getUniforms}=program
    if(typeof destroy!=='function'||!program.program||typeof program.isReady!=='function')return
    // 送信先の一覧を読めた物は、リンクが済んでいる。
    program.getUniforms=function(){
      const uniforms=getUniforms.call(program)
      linked.add(program)
      program.getUniforms=getUniforms
      return uniforms
    }
    program.destroy=function(){
      if(!program.program||pending.has(program))return
      if(linked.has(program)||gl.isContextLost()||program.isReady())return destroy.call(program)
      pending.set(program,destroy)
      if(!retry)retry=setTimeout(drain,24)
    }
  }
  const pending=new Map()
  let retry
  if(parallel){
    const {programs}=renderer.info,{push}=programs
    programs.forEach(protect)
    programs.push=function(...items){
      items.forEach(protect)
      return push.apply(this,items)
    }
  }
  function drain(){
    retry=null
    for(const [p,destroy]of pending){
      if(p.program&&!gl.isContextLost()&&!p.isReady())continue
      pending.delete(p)
      if(p.program)destroy.call(p)
    }
    if(pending.size)retry=setTimeout(drain,40)
  }
  // 材質と頂点の種類の組ごとに、使うプログラムと準備の済み具合を覚える。材質が無くなれば記録も消える。
  // 種類は、描画器が同じ材質のプログラムを取り替える条件（setProgram）と同じ分け方にする。細かく分けると、
  // 既に映っている物まで、別の物のために発行した途中のプログラムへ切り替わってしまう。
  const made=new WeakMap()
  const kindOf=(o,g,mat)=>(o.isInstancedMesh?o.instanceColor?3:1:0)|(o.isSkinnedMesh?4:0)|(o.isBatchedMesh?8:0)|
    (mat.vertexColors===true&&g.attributes.color?.itemSize===4?16:0)|(g.attributes.tangent&&(mat.normalMap||mat.anisotropy>0)?32:0)|
    (g.morphAttributes.position?64:0)
  function entry(o,mat){
    let list=made.get(mat)
    if(!list)made.set(mat,list=[])
    const kind=kindOf(o,o.geometry,mat)
    return list[kind]??={ready:false,rough:false,programs:null,object:null,material:null,near:false,stage:0,since:0}
  }
  // 解放された材質をもう一度使うときは、プログラムが無いので準備からやり直す。
  const usable=e=>e.ready&&!!e.programs[0]?.program
  function compile(list,target){
    const entries=new Set()
    const visit=f=>{
      for(const m of list){
        f(m)
        for(const mat of all(m)){
          const programs=mat&&renderer.properties.get(mat).programs
          if(!programs)continue
          const e=entry(m,mat)
          entries.add(e)
          if(usable(e))continue
          // 同じ材質でも通常の面とインスタンスでは別プログラムになる。
          // 後から発行された別形状のリンクを、今の形状の応答として照会しない。
          const p=renderer.properties.get(mat).currentProgram
          e.ready=e.rough=false
          e.programs=p&&!(mat.transparent&&mat.side===2&&!mat.forceSinglePass)
            ?[p]:[...programs.values()]
          e.primary=p
          e.since=performance.now()
        }
      }
    }
    const before=renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try{renderer.compile({traverse:visit,traverseVisible(){}},camera,scene)}finally{renderer.setRenderTarget(before)}
    return [...entries]
  }
  // リンクが済んだか。途中で解放されたプログラムは待たない。
  function linkedUp(e){
    for(const p of e.programs){
      if(!p.program||linked.has(p))continue
      if(!p.isReady())return false
      p.getUniforms()
    }
    return true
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
  // 初回の実材質は元の順で全て発行する。長い本文は前後の新規リンクから分ける。
  // 判定のために材質のフックを再度呼ばない。変換後の長さが不明なら元の長さで見積もる。
  // 両面と複数材質は物ごとに扱い、同じプログラムの再利用では不要な待ちを増やさない。
  function firstBatch(objects,i,visit,stopped,room=issue){
    const programs=renderer.info.programs,start=programs.length,end=Math.min(objects.length,i+64)
    while(i<end&&programs.length-start<room&&!stopped()){
      const m=objects[i]
      const large=all(m).some(mat=>mat?.isShaderMaterial&&(sizes.get(mat)??mat.fragmentShader.length)>long)
      if(large&&programs.length>start)break
      visit(m);i++
      if(large&&programs.length>start)break
    }
    return i
  }
  const cancelled=()=>startSignal?.aborted||gl.isContextLost()
  function early(target,heavy=false,extra=[],recordOnly=false){
    if(!parallel||startSignal&&cancelled())return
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
        // タッチ端末の全景の先読みでは、後続の重い材質の判定対象だけを従来どおりに保つ。
        // 画角外までここで一括発行せず、初回の画面とその後の準備列に任せる。
        if(recordOnly)continue
        const material=Object.create(mat),proxy=Object.create(m)
        material._listeners=undefined
        proxy.material=material
        list.push(proxy)
      }
    }
    scene.traverseVisible(take)
    extra.forEach(take)
    if(!list.length)return
    if(startSignal&&heavy&&list.length>1)return spread(list,target,extra)
    for(const m of list)stand.push(m.material)
    compile(list,target)
    gl.flush()
    if(heavy)probe(list,target)
  }
  // 次の組み立てに進む前に、長い本文を1件ずつ送り、合間に操作を受ける。
  // 待ちの間に材質・頂点の交換や破棄があれば、その代理からは新しいリンクを作らない。
  async function spread(list,target,extra){
    const invalid=new Set(),watched=new Set(),sent=[]
    const disposed=e=>invalid.add(e.target)
    const items=list.map(m=>{
      const o=Object.getPrototypeOf(m),mat=Object.getPrototypeOf(m.material),g=o.geometry
      watched.add(mat);watched.add(g)
      return {m,o,mat,g,version:mat.version,pass:extra.includes(o)}
    })
    const live=({o,mat,g,version,pass})=>!invalid.has(mat)&&!invalid.has(g)&&mat.version===version&&
      o.geometry===g&&mat.visible&&all(o).includes(mat)&&(pass?extra.includes(o):visibleInScene(o))
    try{
      for(const item of watched)item.addEventListener('dispose',disposed)
      for(const item of items){
        if(sent.length)await wait(4)
        if(cancelled())return
        if(!live(item))continue
        stand.push(item.m.material)
        compile([item.m],target)
        if(cancelled())return
        gl.flush()
        sent.push(item)
      }
      const kept=sent.filter(live).map(item=>item.m)
      if(kept.length)probe(kept,target)
    }finally{
      for(const item of watched)item.removeEventListener('dispose',disposed)
    }
  }
  function probe(list,target){
    // 最も長い本文（必ず映る地面）を1つだけ先に仕上げ、かかった時間で環境を見極める。待つのは choose。
    probes.push(...list)
    verdict??=measure(list.reduce((a,b)=>b.material.fragmentShader.length>a.material.fragmentShader.length?b:a),target)
  }
  const wait=ms=>new Promise(done=>setTimeout(done,ms))
  function fence(){
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    return sync
  }
  // GPU側が追いつくまで待つ。返す時間には、こちらの長い処理で確認が遅れた分を含めない。
  async function complete(){
    if(cancelled())return null
    const start=performance.now()
    const ticket={sync:fence()}
    let last=performance.now(),busy=last-start,faults=0
    try{
      while(!cancelled()&&busy<20000){
        await wait(6)
        const t=performance.now()
        busy+=Math.min(25,t-last)
        if(cancelled())break
        const done=received(ticket)
        last=performance.now()
        busy+=last-t
        if(done)return busy
        if(!ticket.sync&&++faults>=4)break
      }
      return null
    }finally{clearTicket(ticket)}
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
    const before=renderer.getRenderTarget(),children=stage.children
    const lists=renderer.renderLists,get=lists?.get
    let used
    try{
      renderer.setRenderTarget(target)
      stage.children=list
      // 描画の深さごとに別の一覧になる。事前描画が実際に使ったものだけを受け取る。
      if(get)lists.get=function(space,depth){
        const items=get.call(this,space,depth)
        if(space===stage&&!used)used=items
        return items
      }
      renderer.render(stage,camera)
    }finally{
      if(get)lists.get=get
      stage.children=children
      // 主画面を描き直してもここは更新されない。再利用する枠は残して代理と元の区画への参照を外す。
      if(used){used.init();used.finish()}
      renderer.setRenderTarget(before)
    }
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
    while(!cancelled()&&program()?.program&&!program().isReady())await wait(12)
    if(cancelled()||!program()?.program)return false
    // 先に送った画像などの処理が残っていると、その時間まで数えてしまう。済むのを待ってから測る。
    if(await complete()===null)return true
    if(cancelled()||!program()?.program||!touch(m,m.material,target))return false
    const busy=await complete()
    if(busy===null)return true
    finished.add(label(program(),m,target))
    return busy>160
  }
  const programOf=mat=>renderer.properties.get(mat).currentProgram
  const all=m=>Array.isArray(m.material)?m.material:[m.material]
  function shapeProgram(m,mat){
    const list=made.get(mat)
    const p=list&&list[kindOf(m,m.geometry,mat)]?.primary
    return p?.program?p:programOf(mat)
  }
  // 仕上げの済んだ組（プログラムと頂点の並び）。
  // 区画ごとに作り直すプログラムの番号を永久に集めない。破棄されれば仕上げの記録も消える。
  const labels=new WeakMap(),finished=new WeakSet()
  function label(program,m,target){
    let keys=labels.get(program)
    if(!keys)labels.set(program,keys=new Map())
    const id=[shape(m)?.id??-1,target.samples,target.texture.type].join('/')
    if(!keys.has(id))keys.set(id,{})
    return keys.get(id)
  }
  // 材質ごとの画面の割合を、1色で塗った小さな画像の画素数で測る。隠れた部分は数えない。
  function sift(batch,target){
    const groups=new Map(),list=[],long=mat=>mat.isShaderMaterial&&mat.fragmentShader.length>costly
    const flat=id=>new T.MeshBasicMaterial({color:new T.Color().setRGB((id&255)/255,(id>>8)/255,0),side:T.DoubleSide,toneMapped:false,fog:false})
    const backdrop=flat(0)
    for(const m of batch.children){
      shape(m)
      const mat=m.material
      // 出口1の正面は階段、地図のどちらからも初回の一枚に含める。
      if(m.userData?.yumeshimaExit||Array.isArray(mat)||!mat?.visible||!long(mat)||mat.transparent&&mat.depthWrite){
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
    if(!slow&&!cancelled()){
      const m=probes.find(m=>programOf(m.material)?.program&&programOf(m.material).isReady()&&shape(m)&&!finished.has(label(programOf(m.material),m,target)))
      if(m)slow=await measure(m,target)
    }
    probes.length=0
    if(slow&&!cancelled())sift(batch,target)
  }
  // 対象の材質を1本ずつ仕上げる。こちらの処理は塞がないので、進み具合の表示と操作は続く。
  // 会場を描きながら進めるとき（ease）は、短い本文を長い1本分までまとめて頼み、済むたびに同じくらいの間を空ける。
  // 呼び出しが重なっても、変換を頼むのは一度に1組だけ。仕上げられずに残った材質を返す。
  let turning=false
  async function polish(list,target,tick,live=()=>true,ease=false,signal){
    const work=new Map(),left=new Set()
    if(!slow)return left
    for(const m of list)for(const mat of all(m)){
      const program=mat?.visible&&shapeProgram(m,mat)
      if(!program)continue
      const key=label(program,m,target)
      if(!finished.has(key)&&!work.has(key))work.set(key,[m,mat])
    }
    const turns=[...work],heavy=k=>Math.max(5000,size(turns[k][1][1]))
    let done=0
    polishing++
    try{
      for(let i=0;i<turns.length;){
        while(turning&&live(turns[i][1][0]))await wait(6)
        // 待っていた側の中断で、別の組が使っている turning を解除しない。
        if(signal?.aborted)break
        if(turning){left.add(turns[i++][1][1]);continue}
        const sent=[],before=done
        let spent=0,sum=0
        turning=true
        try{
          do{
            const [key,[m,mat]]=turns[i]
            sum+=heavy(i++)
            // 途中で終えた分は未処理のまま残し、実際に描いたものだけを済みとする。
            if(gl.isContextLost()||!live(m))left.add(mat)
            else if(!finished.has(key)&&!touch(m,mat,target)){finished.add(key);done++}
            else sent.push(key)
          }while(ease&&i<turns.length&&sum+heavy(i)<=costly)
          if(sent.some(key=>!finished.has(key)))spent=await complete()
        }finally{turning=false}
        if(spent===null){
          // 同期に失敗したときは完了に数えず、表示前の準備に戻す。
          for(const key of sent)left.add(work.get(key)[1])
        }else{
          for(const key of sent){finished.add(key);done++}
          if(done>before)tick?.(done,turns.length)
        }
        if(ease&&spent&&!signal?.aborted)await wait(Math.min(400,spent))
      }
    }finally{polishing--}
    return left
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
  // 子に parent が残っていても、区画ごと会場から外れたものや既に戻したものは外す。
  function prune(group){
    if(group.quiet)return visibleInScene(group.meshes[0])
    let n=0
    for(const m of group.meshes){
      if(held.has(m)&&inside(m))group.meshes[n++]=m
      else back(m)
    }
    group.meshes.length=n
    return n>0
  }
  function reveal(target){
    const now=performance.now()
    // リンクは並列に進むので、仕上げの順番を待つ間に発行しておく。
    let issued=0
    for(const group of later){
      if(group.quiet||issued===3)break
      if(group.issued)continue
      group.issued=true
      if(!prune(group))continue
      compile(group.meshes,target)
      issued++
    }
    if(current){
      if(!received(current))return true
      for(const m of current.group.meshes){
        for(const mat of all(m)){const e=mat&&entry(m,mat);if(e?.programs&&linkedUp(e))e.ready=true}
        back(m)
      }
      const spent=now-current.since
      resting=now+(current.group.quiet?Math.max(200,Math.min(1200,2*spent)):Math.max(30,Math.min(400,spent)))
      current=null
      return true
    }
    if(!later.length)return false
    if(turning||now<resting||later[0].quiet&&!still(now))return true
    const i=later.findIndex(group=>group.meshes.every(m=>all(m).every(mat=>programOf(mat)?.isReady()!==false)))
    if(i<0)return true
    const [group]=later.splice(i,1)
    if(!prune(group))return true
    for(const m of group.meshes)for(const mat of all(m)){
      const program=programOf(mat)
      if(!program||finished.has(label(program,m,target)))continue
      finished.add(label(program,m,target))
      touch(m,mat,target)
    }
    current={group,sync:fence(),since:now}
    return true
  }
  // 準備の順番を待つ組。urgent は画角にあって描けなかった物、fresh は会場に現れたが画角の外にある物。
  // 段階 stage は 0 が待っていない、1 が fresh、2 が urgent、3 が発行済み。
  const urgent=[],fresh=[],rough=[]
  let links=[],awaited=[],missing=0,sent=0,surveyed=0,begun=false,tidying=false,gathering=false,rubbing=false
  function inside(o){
    while(o.parent)o=o.parent
    return o===scene
  }
  function visibleInScene(o){
    while(o&&o.visible){
      if(o===scene)return true
      o=o.parent
    }
    return false
  }
  // 画角外を先読みする間に非表示・材質交換になった物は、次の表示時に改めて選ぶ。
  function wanted(e){
    const o=e.object
    return e.material.visible&&visibleInScene(o)&&(o.material===e.material||Array.isArray(o.material)&&o.material.includes(e.material))
  }
  function queue(e,o,mat,near){
    if(e.ready){e.ready=false;e.stage=0}
    if(e.stage&&!(near&&e.stage===1))return
    e.object=o;e.material=mat;e.near=near;e.stage=near?2:1
    ;(near?urgent:fresh).push(e)
  }
  function release(e){e.stage=0;e.object=e.material=null}
  function pick(list,stage){
    while(list.length){
      const e=list.shift()
      if(e.stage!==stage)continue
      // 待つ間に区画の入れ替えで外れた物は扱わない。解放した材質のプログラムを作り直さないため。
      if(stage===1?wanted(e):inside(e.object))return e
      release(e)
    }
  }
  // その材質だけを持つ物。材質が1つなら元の物をそのまま使う。元の物を原型にした代理を増やすと、毎回の描画で会場の物をたどる処理が遅くなる。
  function alone(e){
    if(e.object.material===e.material)return e.object
    const p=Object.create(e.object)
    p.material=e.material
    return p
  }
  // 1組の準備を進める。描けるようになれば true。
  function ready(e,target,plain){
    // 仕上げの制限時間を過ぎても、未完了のリンクを描画に渡さない。
    if(!e.ready){
      if(!linkedUp(e))return false
      // 画像の一覧も発行した形のプログラムから読む。
      if(!e.programs.some(p=>p.program))return false
      // 映る物の大きな画像は、描画の中でまとめて送らず、ここで1回に送る量を限る。映らない物の画像は送らない。
      if(e.near)for(const t of images(renderer,[alone(e)],shapeProgram)){
        if(sent>=quota)return false
        sent+=t.image.width*t.image.height
        renderer.initTexture(t)
      }
      if(slow&&!plain&&performance.now()-e.since<60000){
        // 映らない物はリンクまでにとどめる。仕上げは、視点が止まっている間か、映るときに行う。
        if(!e.near){
          e.rough=gathering=true
          return true
        }
        const program=shapeProgram(e.object,e.material)
        if(program&&!finished.has(label(program,e.object,target))){
          rough.push(alone(e))
          return false
        }
      }
    }
    e.ready=true
    return true
  }
  // 発行済みの分を確かめ、空いた分だけ次を発行する。waiting は画面を待たせている間で、映る物だけを扱う。plain は仕上げの変換を後に回す。
  // 発行した列ごとに完了を確かめる。後から見えてきた物には空き枠を使える。
  // 待機失敗と未発行は成功にせず、次の回に新しい印を置き直す。
  function clearTicket(ticket){
    if(ticket.sync)gl.deleteSync(ticket.sync)
    ticket.sync=null
  }
  function received(ticket){
    if(!ticket.sync){ticket.sync=fence();return false}
    const status=gl.clientWaitSync(ticket.sync,0,0)
    if(status===gl.TIMEOUT_EXPIRED)return false
    clearTicket(ticket)
    return status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED
  }
  const checks=new Set()
  function advance(target,ms,waiting=false,plain=false){
    if(gl.isContextLost()){
      for(const ticket of checks)clearTicket(ticket)
      checks.clear()
      return
    }
    const start=performance.now(),late=()=>performance.now()-start>ms
    sent=0
    for(const ticket of checks){
      if(received(ticket)){
        for(const e of links)if(e.ticket===ticket)e.ticket=null
        checks.delete(ticket)
      }
    }
    links=links.filter(e=>{
      // 画面から外した物が枠を塞ぎ続けると、新しい行き先の準備が始められない。
      if(!e.ready&&inside(e.object)&&e.programs.some(p=>p.program)&&
         (performance.now()-e.since<1500||wanted(e))){
        if(e.ticket||late()||!ready(e,target,plain))return true
      }
      e.ticket=null
      release(e)
      return false
    })
    for(const ticket of checks)if(!links.some(e=>e.ticket===ticket)){
      clearTicket(ticket)
      checks.delete(ticket)
    }
    const first=links.length
    while(links.length<several&&!late()){
      // 画角の外の物は半分までにし、映る物がいつでも割り込めるようにする。速く移動している間は、通り過ぎるだけの物を準備しない。
      const e=pick(urgent,2)||!waiting&&!hurried&&!nearby&&links.length<several/2&&pick(fresh,1)
      if(!e)break
      e.stage=3
      compile([alone(e)],target)
      // 種類が変わった組は、次に映るときに改めて数える。
      if(!e.programs){release(e);continue}
      // 他の物と同じプログラムなら、発行した時点で済んでいる。
      if(e.programs.every(p=>linked.has(p))&&ready(e,target,plain))release(e)
      else links.push(e)
    }
    if(links.length>first&&!gl.isContextLost()){
      const ticket={sync:fence()}
      checks.add(ticket)
      for(let i=first;i<links.length;i++)links[i].ticket=ticket
    }
    if(rough.length&&!rubbing){
      rubbing=true
      polish([...rough],target,null,inside,true).finally(()=>{rubbing=false})
    }
    rough.length=0
  }
  const clip=new T.Matrix4(),view=new T.Frustum()
  const drawable=o=>(o.isMesh||o.isPoints||o.isLine||o.isSprite)&&!!o.material&&!!o.geometry
  // 会場で見える状態の物のうち、準備の済んでいない物を探す。画角の外の物も、振り向く前に準備しておく。
  const stood=new T.Vector3()
  let hurried=false,lack=1
  function survey(now){
    lack=0
    // 前回の確認からの平均が秒速8mを超えるか。行き先を切り替えた直後も含む。
    const elapsed=now-surveyed,distance=stood.distanceTo(camera.position)
    hurried=Number.isFinite(elapsed)&&(distance>25||elapsed<2000&&distance>.008*elapsed)
    // 区画から外した物を、画角外と画角内どちらの順番待ちにも残さない。
    // 既に優先順位の上がった組は fresh の古い項目だけを外す。
    // 反射やショー用に一時的に隠す物は、pick と同じく所属で判定する。
    function prunePending(list,stage){
      let keep=0
      for(const e of list)if(e.stage===stage){
        if(stage===1?wanted(e):inside(e.object))list[keep++]=e
        else release(e)
      }
      list.length=keep
    }
    prunePending(fresh,1)
    prunePending(urgent,2)
    stood.copy(camera.position);surveyed=now
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    scene.traverseVisible(o=>{
      if(!drawable(o)||held.has(o))return
      for(const mat of all(o)){
        if(!mat?.visible)continue
        const e=entry(o,mat)
        if(usable(e))continue
        if(!e.rough)lack++
        const near=!o.frustumCulled||view.intersectsObject(o)
        if(near||!e.rough&&!hurried)queue(e,o,mat,near)
      }
    })
    // 仕上げを待つ間に降ろした区画の物は、覚えたままにしない。
    for(let i=later.length;i--;)if(!prune(later[i]))later.splice(i,1)
  }
  // 会場で見える状態の物のリンクが、全て済んでいるか。
  function allReady(){
    if(urgent.length||fresh.length||links.length||lack)return false
    survey(performance.now())
    return !lack
  }
  // 周囲を6方向とも撮る写り込みは、準備の済んでいない物があると、その全てのリンクをその場で待ち、会場中の画像も一度に送る。
  // リンクが揃い、仕上げと画像の転送も少しずつ済ませるまで、撮影だけを見送る。
  // 撮り終えたときにだけ済みの印を付けて次の描画でまた試し、撮るまでの見え方も用意している館に限って使う。
  const postponed=Symbol('撮影の見送り')
  let sending=null,sentAt=-Infinity
  function sentAll(shown,local){
    // 送り終えてから時間が経っていれば、その間に現れた物があるので改めて確かめる。
    if(performance.now()-sentAt<3000)return true
    const list=[]
    scene.traverseVisible(o=>{if(drawable(o))list.push(o)})
    // 地点を飛び越えたら、元の案内用に残りの画像を送らず、次の撮影を準備済みとも扱わない。
    const origin=local&&camera.position.clone()
    const current=()=>!gl.isContextLost()&&(!origin||camera.position.distanceToSquared(origin)<=625)
    const live=m=>current()&&inside(m)
    sending=polish(list,standIn(shown),null,live,true).then(()=>send(list,live,true)).catch(e=>console.warn('写り込みの先行準備',e))
      .then(()=>{sending=null;if(current())sentAt=performance.now()})
    return false
  }
  // 六面を別々に描く反射も、最初に全景を一括リンクする前に通常の分割準備を通す。
  // 撮影側は準備を終えるまで既存の反射を保ち、次の描画でも画角と照明を確かめ直す。
  function prepareFaces(work){
    if(!parallel)return work()
    const {compile}=renderer
    renderer.compile=function(batch,eye,space){
      const shown=renderer.getRenderTarget()
      if(space===scene&&shown?.isWebGLCubeRenderTarget&&(sending||!allReady()||!sentAll(shown,true)))throw postponed
      return compile.call(this,batch,eye,space)
    }
    try{return work()}catch(e){if(e!==postponed)throw e}finally{renderer.compile=compile}
  }
  const sampled=new WeakSet()
  function capture(work,weight,preview=false){
    if(!parallel)return work()
    const previous=weight?.value
    const cube=T.CubeCamera.prototype,{update}=cube
    cube.update=function(target,space){
      if(space!==scene)return update.call(this,target,space)
      if(sending||!allReady()||!sentAll(this.renderTarget,preview||weight)){
        // 階段の鏡が初回に黒一色にならないように、今使える物だけで一度映す。
        // その状態では撮影を完了扱いにせず、準備後に同じ場所から六面を揃え直す。
        if(preview&&!sampled.has(this.renderTarget)){
          select(()=>update.call(this,target,space),false,()=>{},true)
          sampled.add(this.renderTarget)
        }
        throw postponed
      }
      const result=update.call(this,target,space)
      if(preview)sampled.add(this.renderTarget)
      return result
    }
    try{work()}catch(e){
      if(e!==postponed)throw e
      // 撮影前に反射の強さを変える物だけ、前回確定した値に戻して次の描画で再試行。
      if(weight)weight.value=previous
    }finally{cube.update=update}
  }
  // 画面と水面の鏡を描く。最初の一枚は準備を終えてから呼ばれるので全てを描き、描けた組を覚える。
  function guard(work,target,omitted){
    if(!parallel)return work()
    if(!begun){begun=true;return select(work,true)}
    const now=performance.now()
    if(now-surveyed>400)survey(now)
    if(urgent.length||fresh.length||links.length)advance(target,budget)
    const lacking=new Set()
    select(work,false,(e,o)=>{lacking.add(e);omitted?.(o)})
    missing=lacking.size
    if(!missing)return
    // 会場の物の多くは同じプログラムを使い回すので、発行した時点で描けることが多い。
    // 遠景と近景が入れ替わる瞬間に1枚だけ欠けないよう、全て揃ったなら、この画面のうちに描き直す。
    // この時点で主画面は描画済み。仕上げの試し描きで合成前の色を消さない。
    advance(standIn(target),budget)
    for(const e of lacking)if(!usable(e))return
    missing=0
    select(work,false,(_,o)=>{missing++;omitted?.(o)})
  }
  // 最初の一枚を描き始めるまで。読み込みの表示中は、発行を分けずに最も早く終わる従来の手順に任せる。
  let opening=true
  // 影とガラス面の写り込みは、光や視点が動くまで描き直さない。足りない物を飛ばして描き、揃ったところで redraw を呼んで描き直させる。
  function partial(){
    const short=new Set()
    return (work,redraw)=>{
      if(!parallel)return work()
      opening=false
      if(short.size){
        for(const e of short)if(!e.stage)short.delete(e)
        if(!short.size)redraw()
      }
      select(work,!begun,e=>short.add(e))
    }
  }
  const shadow=partial(),pane=partial()
  function select(work,record,skipped,preview=false){
    const {render,renderBufferDirect:direct}=renderer,time=performance.now()*.001
    // 物を描く途中で別の描画を始める館がある。その中の描画は従来どおり全て行う。
    let depth=0
    renderer.render=function(space,eye){
      depth++
      try{render.call(this,space,eye)}finally{depth--}
    }
    renderer.renderBufferDirect=function(eye,space,geometry,material,o,group){
      if(depth===1&&space===scene&&!record){
        let e=made.get(material)?.[kindOf(o,geometry,material)]
        if((!e||!usable(e))&&!o.userData?.yumeshimaExit&&inside(o)){
          if(preview)return
          queue(e||=entry(o,material),o,material,true)
          skipped(e,o)
          return
        }
      }
      geometry.drawnAt=time
      direct.call(this,eye,space,geometry,material,o,group)
      if(record&&depth===1&&space===scene){
        const e=entry(o,material),program=renderer.properties.get(material).currentProgram
        if(!program||e.ready)return
        e.programs=[program];e.primary=program;e.ready=true
      }
    }
    try{work()}finally{renderer.render=render;renderer.renderBufferDirect=direct}
  }
  // 場所を切り替えた直後に映る物をまとめて準備する。waiting は、まだ済んでいなければ true。
  function gather(list){
    awaited=[]
    for(const o of list){
      if(!drawable(o)||held.has(o))continue
      for(const mat of all(o)){
        if(!mat?.visible)continue
        const e=entry(o,mat)
        if(usable(e))continue
        queue(e,o,mat,true)
        awaited.push(e)
      }
    }
  }
  function waiting(target,plain){
    if(awaited.length)advance(target,8,true,plain)
    awaited=awaited.filter(e=>e.stage)
    return awaited.length>0
  }
  function begin(){
    if(!parallel)return
    tidying=true
    surveyed=-Infinity
    survey(performance.now())
  }
  function step(target){
    if(slow)reveal(target)
    if(!(tidying||gathering)||urgent.length||fresh.length||links.length||later.some(group=>!group.quiet))return
    tidying=gathering=false
    // 初めての環境では、まだ映っていない物の仕上げも、視点が止まっている間に進めておく。
    if(slow){
      const seen=new Set()
      later.length=0
      scene.traverseVisible(m=>{
        if(!m.isMesh)return
        let needed=false
        for(const mat of all(m)){
          const program=mat?.visible&&programOf(mat)
          if(!program)continue
          const key=label(program,m,target)
          if(finished.has(key)||seen.has(key))continue
          seen.add(key);needed=true
        }
        if(needed)later.push({meshes:[m],pixels:0,issued:true,quiet:true})
      })
    }
    // 代理が持つ参照だけを返す。使われなかったプログラムはここで解放される。
    for(const material of stand.splice(0))material.dispatchEvent({type:'dispose'})
  }
  const pause=()=>new Promise(done=>setTimeout(done,12))
  // 準備の済んでいない材質を持つ物。
  const lacks=o=>all(o).some(mat=>mat?.visible&&!usable(entry(o,mat)))
  // 一覧の物のプログラムを数本ずつ発行し、全て揃うまで待つ。live が偽になれば直ちにやめる。
  // 退避中を含む長い中断は進捗の時計から外す。20秒進まなければ取り付けずに再試行する。
  // shared は会場に置いてある物を扱う発行で、途中で外れた物は飛ばす。区画を降ろす側が待てるよう、進行中の本数を flying に数え、
  // holds の間は次を出さない。
  let flying=0,holds=0
  async function link(objects,target,live,shared=false){
    const found=new Set(),list=objects.filter(lacks)
    let work=[],i=0,moved=performance.now(),counted=0,sync=null
    // 描画が遅いだけの時間は待ち時間に含め、タブが実際に隠れた区間だけを差し引く。
    let hiddenAt=document.hidden?moved:null
    const visibility=()=>{
      const now=performance.now()
      if(document.hidden){hiddenAt??=now;return}
      if(hiddenAt!==null){moved+=now-hiddenAt;hiddenAt=null}
    }
    document.addEventListener('visibilitychange',visibility)
    const checkWait=()=>{
      if(performance.now()-moved>20000){
        throw Object.assign(new Error('近景の描画準備を再試行'),{linkPending:true})
      }
    }
    const count=n=>{if(shared){flying+=n-counted;counted=n}}
    try{while((i<list.length||work.length)&&live()){
      // 近景の発行直後に情報を取ると、完了通知済みでも同じ列の描画を同期で待つ端末がある。
      // この回の発行分だけを非同期で追い、移動で中断するときは待たずに返す。
      if(gl.isContextLost())break
      if(document.hidden){await pause();continue}
      if(sync){
        if(!received(sync)){checkWait();await pause();continue}
        sync=null
      }
      let issued=false
      const start=performance.now(),before=work.length
      work=work.filter(e=>performance.now()-start>budget||!linkedUp(e))
      if(work.length<before||!work.length)moved=performance.now()
      else checkWait()
      // 同じ材質と頂点種別の連続した準備は1回でよい。待ちを挟むと材質・区画が
      // 変わり得るので、この同期区間だけでまとめる。描画と画像転送は元の一覧を使う。
      const last=new Map()
      while(i<list.length&&work.length<several&&!(shared&&holds)&&performance.now()-start<budget){
        const batch=[],end=Math.min(i+issue,list.length)
        while(i<end){
          const m=list[i++],mat=m.material,g=m.geometry
          if(!mat||!g||shared&&!inside(m))continue
          if(m.isMesh&&!Array.isArray(mat)&&!m.isSkinnedMesh&&!m.isBatchedMesh&&!m.morphTexture&&
             !g.morphAttributes.position&&!g.morphAttributes.normal&&!g.morphAttributes.color){
            const kind=kindOf(m,g,mat)|(g.attributes.normal?128:0)|(g.attributes.tangent?256:0)
            if(last.get(mat)===kind)continue
            last.set(mat,kind)
          }else for(const a of all(m))last.delete(a)
          batch.push(m)
        }
        if(!batch.length)continue
        for(const e of compile(batch,target)){
          if(usable(e)||found.has(e))continue
          found.add(e)
          // 他の物と同じプログラムなら、発行した時点で済んでいる。
          if(!e.programs.every(p=>linked.has(p))){work.push(e);issued=true;moved=performance.now()}
        }
      }
      count(work.length)
      if(issued&&!gl.isContextLost())sync={sync:fence()}
      if(i<list.length||work.length)await pause()
    }}finally{
      document.removeEventListener('visibilitychange',visibility)
      if(sync)clearTicket(sync)
      count(0)
    }
    for(const e of work)found.delete(e)
    return found
  }
  // 区画を降ろす前に呼ぶ。鏡面のための発行を止め、出した分のリンクが済むのを待つ。残りは降ろした後に続ける。
  async function quiet(){
    holds++
    try{while(flying&&!gl.isContextLost())await pause()}finally{holds--}
  }
  // 揃って仕上げも済んだ組を、描いてよい物とする。残りは guard が描画から外し、1つずつ進める。
  function approve(list,found,left){
    for(const m of list)for(const mat of all(m)){
      const e=mat&&!left.has(mat)&&entry(m,mat)
      if(e&&found.has(e))e.ready=true
    }
  }
  // 大きな画像を1枚ずつ、間を空けて送る。まとめて送ると、元の画像と送る途中の写しが重なり、一度に使う領域が膨らむ。
  // 撮影の前（print）には、初めて描く直前に版面を作る印刷（panel-print.js）も、ここで1枚ずつ作らせる。
  const unprinted=mat=>Object.hasOwn(mat,'onBeforeRender')&&Object.values(mat.uniforms||{}).some(u=>u.value?.isTexture&&!u.value.image)
  async function send(list,live,print=false){
    for(const m of list){
      if(!live(m))continue
      if(print)for(const mat of all(m))if(mat?.visible&&unprinted(mat))mat.onBeforeRender(renderer,scene,camera,m.geometry,m,null)
      for(const t of images(renderer,[m],shapeProgram)){
        if(!live(m))break
        renderer.initTexture(t)
        await pause()
      }
    }
  }
  // 近景は、全てのプログラムが揃うまで遠景を残したまま待つ。揃わないうちに差し替えると、残りを描画の中で待つことになる。
  // 別の行き先が選ばれれば signal で直ちにやめる。
  let nearby=0
  async function arrive(meshes,target,signal,focus=false){
    if(!parallel||signal.aborted)return
    if(focus)nearby++
    try{await prepareNear(meshes,target,signal,focus)}
    finally{if(focus)nearby--}
  }
  async function prepareNear(meshes,target,signal,focus){
    const list=[],live=()=>!signal.aborted&&!gl.isContextLost()
    // 直行した直後は正面を先に仕上げる。外れた部材は従来の見回し用の準備列で扱う。
    // ここでは形状の削除や可視状態の変更はしない。影・反射は未準備の部材を後から描き直す。
    const frustum=focus&&new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const m of meshes){
      if(focus)m.updateMatrixWorld()
      m.traverseVisible(o=>{
        if(!o.isMesh||!o.material)return
        if(!focus||!o.frustumCulled||!o.geometry?.attributes?.position||frustum.intersectsObject(o))list.push(o)
      })
    }
    const found=await link(list,target,live)
    // 行き先を変えたら、旧区画の材質と画像の一覧を作り直さず解放に戻る。
    if(!live())return
    // 初めての環境の仕上げは1本ずつで長いので、1分で区切る。残りは取り付けた後に進める。
    const end=performance.now()+60000
    const left=await polish(list,target,null,()=>live()&&performance.now()<end,true,signal)
    if(!live())return
    approve(list,found,left)
    await send(list,live)
  }
  // 館の鏡面は、周囲の物のリンクを compileAsync でまとめて発行し、済んだところで一度に撮る。発行が数十本重なると、
  // 近景の準備がその後ろで待たされる。初めての環境では、撮った瞬間に仕上げの変換も数十本続き、画面が長く止まる。
  // ここで受け取り、数本ずつ発行して、仕上げと画像の転送まで済ませてから完了を知らせる。撮る内容と順番は変えない。
  const stands=new Map()
  // 撮影先と同じ形式の小さな描画先。撮りかけの面に触れずに準備する。
  function standIn({samples,depthBuffer,texture:{type,format,colorSpace}}){
    const key=[samples,depthBuffer,type,format,colorSpace].join()
    if(!stands.has(key))stands.set(key,new T.WebGLRenderTarget(1,1,{samples,depthBuffer,type,format,colorSpace}))
    return stands.get(key)
  }
  if(parallel){
    const {compileAsync}=renderer
    renderer.compileAsync=function(batch,eye,space){
      const shown=renderer.getRenderTarget(),mine=!opening&&shown&&space===scene
      if(!mine)return compileAsync.call(renderer,batch,eye,space)
      const list=batch.children.filter(drawable),target=standIn(shown)
      return link(list,target,()=>!gl.isContextLost(),true).then(async found=>{
        if(gl.isContextLost())return batch
        approve(list,found,await polish(list,target,null,inside,true))
        await send(list,inside,true)
        return batch
      })
    }
  }
  return {early,firstBatch,begin,step,arrive,choose,sift,polish,hide,show,guard,shadow,pane,capture,prepareFaces,gather,waiting,quiet,get linking(){return flying>0},get slow(){return slow},
    // 仕上げの途中か。この間の描画の途切れは、端末の描画の速さを表さない。
    // 戻した物が鏡や影に初めて映るときの途切れも含めるため、終わってから2.5秒は続いているとみなす。
    // 準備待ちの物があるだけなら描画は途切れないので、動いている間は含めない。含めると、移動中の解像度の調整が働かない。
    // 止まっている間は含め、映る物が揃うまで、静止時の精細な画面への切り替えを待たせる。
    get busy(){
      const now=performance.now()
      if(current||polishing>0||slow&&tidying||later.some(group=>!group.quiet))busyUntil=now+2500
      return now<busyUntil||missing>0&&still(now)
    },
    settled:()=>Promise.resolve(verdict)}
}
