// 材質差し替え完了後、定義の決まった会場用の条件だけを処理する。
// 未知の式や条件の再定義が来た場合は、従来どおりドライバで展開する。
const names=['FACADES','PAVING','LUMINOUS_SHELL','KAZE_GUIDE','RAISED_BED']
export function surfacePart(source,bits){
  if(/#[ \t]*(?:define|undef)[ \t]+(?:FACADES|PAVING|LUMINOUS_SHELL|KAZE_GUIDE|RAISED_BED)\b|__LINE__|\\\r?\n/.test(source))return source
  let p=0,active=true
  const stack=[],pieces=[]
  for(const m of source.matchAll(/^[ \t]*#[ \t]*(ifdef|ifndef|if|elif|else|endif)\b([^\n]*)(?:\n|$)/gm)){
    const [whole,key,expression]=m
    if(active)pieces.push(source.slice(p,m.index))
    p=m.index+whole.length
    if(key==='endif'){
      if(!stack.length)return source
      active=stack.pop().parent
      continue
    }
    let pass=false
    if(key==='else')pass=true
    else{
      for(const term of expression.split('||')){
        const part=term.trim()
        let label=part,neg=key==='ifndef'
        if(key==='if'||key==='elif'){
          const cond=part.match(/^(!?)defined\((\w+)\)$/)
          if(!cond)return source
          neg=!!cond[1];label=cond[2]
        }
        const index=names.indexOf(label)
        if(index<0)return source
        pass=pass||Boolean(bits&(1<<index))!==neg
      }
    }
    if(key==='else'||key==='elif'){
      const state=stack.at(-1)
      if(!state||state.ended)return source
      active=state.parent&&!state.seen&&pass
      state.seen=state.seen||pass;state.ended=key==='else'
    }else{
      stack.push({parent:active,seen:pass})
      active=active&&pass
    }
  }
  return stack.length||!p?source:pieces.join('')+source.slice(p)
}
export function surfaceCache(){
  const caches=[]
  return (source,defines)=>{
    let bits=0
    for(let i=0;i<names.length;i++){
      const key=names[i]
      if(defines&&Object.hasOwn(defines,key)&&defines[key]!==false)bits|=1<<i
    }
    const cache=caches[bits]??=new Map()
    const hit=cache.get(source)
    if(hit!==undefined)return hit
    const part=surfacePart(source,bits)
    if(cache.size<64)cache.set(source,part)
    return part
  }
}
