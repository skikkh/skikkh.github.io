// Three.js は単独の値・ベクトル・行列を前回の送信値と比べて省くが、配列だけは材質が替わるたびに送り直す。
// 会場の材質は光源の配列（岸の灯り、大屋根の柱列、門の文字、ラッパの色など）を全て共有しているため、
// 同じ内容の送信が描画中の処理時間の大半を占める。前回の内容を控え、変わったときだけ送る。
// 値・精度・描画の順序は変えない。知らない形の値は従来の送信に任せる。
// 控えは値の配列ごとに1つだけ持つ。プログラムごとに持つと、訪れた場所が増えるにつれて同じ内容の写しが数百組たまる。
// 内容が変わるたびに版 edition を進め、プログラムの側には最後に送った版だけを残す。
const FLOAT=5126,VEC2=35664,VEC3=35665,VEC4=35666,MAT3=35675,MAT4=35676
const widths={[FLOAT]:1,[VEC2]:2,[VEC3]:3,[VEC4]:4,[MAT3]:9,[MAT4]:16}

// 数値の並び。Float32Array と通常の配列の両方。
function flat(last,v,store){
  if(store){for(let i=0;i<v.length;i++)last[i]=v[i];last.length=v.length;return true}
  if(last.length!==v.length)return false
  for(let i=0;i<v.length;i++)if(last[i]!==v[i])return false
  return true
}
function vectors(last,v,size,width,store){
  if(store)last.length=size*width
  for(let i=0,k=0;i<size;i++){
    const p=v[i],color=p.isColor
    const x=color?p.r:p.x,y=color?p.g:p.y
    if(store){last[k++]=x;last[k++]=y}
    else if(last[k++]!==x||last[k++]!==y)return false
    if(width>2){
      const z=color?p.b:p.z
      if(store)last[k++]=z
      else if(last[k++]!==z)return false
    }
    if(width>3){
      if(store)last[k++]=p.w
      else if(last[k++]!==p.w)return false
    }
  }
  return true
}
function matrices(last,v,size,width,store){
  if(store)last.length=size*width
  for(let i=0,k=0;i<size;i++){
    const e=v[i].elements
    for(let j=0;j<width;j++,k++){
      if(store)last[k]=e[j]
      else if(last[k]!==e[j])return false
    }
  }
  return true
}
const copies=new WeakMap()
// 同じ配列を、宣言した長さの違うプログラムが読むこともある。
function copyOf(v,length){
  let list=copies.get(v)
  if(!list)copies.set(v,list=new Map())
  let copy=list.get(length)
  if(!copy)list.set(length,copy={last:[],edition:0})
  return copy
}
function guard(item){
  const width=widths[item.type],{size}=item
  if(!width||!(size>0)||typeof item.setValue!=='function')return
  const send=item.setValue
  let value=null,copy=null,sent=0
  item.setValue=function(gl,v,textures){
    const first=v?.[0]
    let compare
    if(typeof first==='number')compare=flat
    else if(first&&v.length>=size){
      if(width>4)compare=first.elements?.length===width&&matrices
      else if(width===4?first.isVector4:width===3?first.isVector3||first.isColor:width===2&&first.isVector2)compare=vectors
    }
    if(!compare){value=null;send.call(this,gl,v,textures);return}
    if(v!==value){value=v;copy=copyOf(v,compare===flat?0:size*width);sent=0}
    const {last}=copy
    if(!(compare===flat?flat(last,v,false):last.length===size*width&&compare(last,v,size,width,false))){
      if(compare===flat)flat(last,v,true)
      else compare(last,v,size,width,true)
      copy.edition++
    }
    if(sent===copy.edition)return
    send.call(this,gl,v,textures)
    sent=copy.edition
  }
}
function visit(group){
  for(const item of group.seq){
    if(item.seq)visit(item)
    else if(item.size!==undefined&&Array.isArray(item.cache))guard(item)
  }
}
// 描画器がプログラムを登録するときに受け取り、送信先の一覧が初めて作られた時点で一度だけ取り付ける。
export function cacheUniformArrays(renderer){
  const programs=renderer.info?.programs
  if(!renderer.isWebGLRenderer||!Array.isArray(programs))return
  function attach(program){
    const get=program.getUniforms
    let ready=false
    program.getUniforms=function(){
      const uniforms=get.call(this)
      if(!ready&&uniforms?.seq){ready=true;visit(uniforms)}
      return uniforms
    }
  }
  programs.forEach(attach)
  programs.push=function(...items){
    items.forEach(attach)
    return Array.prototype.push.apply(this,items)
  }
}
