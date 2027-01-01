// 今の2Dの描き方をそのまま受け、字だけを画像に描かずに一覧へ取り出す橋渡し。
// 使い方: const r=recordText(ctx,glyphs); 今の関数(r.ctx); r.runs を、輪郭から塗る部品（担当N）へ渡す。
// glyphs(字,太さ,書体の名前) は {adv,x0,y0,x1,y1} を返す（1em=1、yは下向き、基線が0）。無い字は null。無い字は空けて r.missing に残し、止めない。
const WIDE=/[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/
export function recordText(ctx,glyphs){
  const runs=[],missing=new Map(),flags=[],state={spacing:0}
  const font=()=>{const s=String(ctx.font),size=+(s.match(/([\d.]+)px/)||[0,10])[1],w=s.match(/\b([1-9]00|bold|normal)\b/)
    return {size,weight:!w||w[1]==='normal'?400:w[1]==='bold'?700:+w[1],italic:/italic|oblique/.test(s),family:s.replace(/^.*?px(\/\S+)?\s*/,'')}}
  function lay(text){
    const f=font(),list=[];let x=0,x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
    const gap=parseFloat(ctx.letterSpacing)||0
    for(const ch of String(text).normalize('NFC')){
      const g=glyphs(ch,f.weight,f.family)
      if(!g){if(ch.trim())missing.set(ch,(missing.get(ch)||0)+1);x+=(WIDE.test(ch)?1:ch.trim()?.55:.28)*f.size+gap;continue}
      if(ch.trim()){list.push([ch,x]);x0=Math.min(x0,x+g.x0*f.size);x1=Math.max(x1,x+g.x1*f.size);y0=Math.min(y0,g.y0*f.size);y1=Math.max(y1,g.y1*f.size)}
      x+=g.adv*f.size+gap
    }
    if(x1<x0)x0=x1=y0=y1=0
    return {f,list,width:x,x0,x1,y0,y1}
  }
  const left=(a,w)=>a==='center'?-w/2:a==='right'||a==='end'?-w:0
  // 書体の高さは、和文の枠（基線の上.88、下.12）で決める。機種の書体の差が位置に出ない。
  const base=(b,s)=>b==='middle'?.38*s:b==='top'||b==='hanging'?.88*s:b==='bottom'||b==='ideographic'?-.12*s:0
  function measureText(text){
    const m=lay(text),l=left(ctx.textAlign,m.width),b=base(ctx.textBaseline,m.f.size)
    return {width:m.width,actualBoundingBoxLeft:-(l+m.x0),actualBoundingBoxRight:l+m.x1,actualBoundingBoxAscent:-(m.y0+b),actualBoundingBoxDescent:m.y1+b,
      fontBoundingBoxAscent:.88*m.f.size-b,fontBoundingBoxDescent:.12*m.f.size+b}
  }
  function put(kind,text,x,y,max){
    const m=lay(text),t=ctx.getTransform(),fit=max>0&&m.width>max?max/m.width:1
    const style=kind==='fill'?ctx.fillStyle:ctx.strokeStyle
    if(typeof style!=='string')flags.push(['色が濃淡か模様',String(text)])
    if(ctx.globalCompositeOperation!=='source-over')flags.push(['重ね方が特別',String(text)])
    const ox=x+left(ctx.textAlign,m.width)*fit,oy=y+base(ctx.textBaseline,m.f.size)
    for(const [ch,cx]of m.list){
      const px=ox+cx*fit
      // 字の枠（1em、基線の左端が原点、y下向き）から、画像の画素への変換
      runs.push({ch,kind,weight:m.f.weight,italic:m.f.italic,family:m.f.family,line:kind==='stroke'?ctx.lineWidth/m.f.size:0,
        m:[t.a*m.f.size*fit,t.b*m.f.size*fit,t.c*m.f.size,t.d*m.f.size,t.a*px+t.c*oy+t.e,t.b*px+t.d*oy+t.f],
        color:typeof style==='string'?style:null,alpha:ctx.globalAlpha})
    }
  }
  const own={measureText,fillText:(...a)=>put('fill',...a),strokeText:(...a)=>put('stroke',...a),
    clip(...a){flags.push(['切り抜き','']);return ctx.clip(...a)}}
  const proxy=new Proxy(ctx,{get(o,k){if(k in own)return own[k];const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}})
  return {ctx:proxy,runs,missing,flags,state}
}
// 一覧の文字だけを集める。輪郭の表を作る時の字の一覧に使う。
export const charsOf=runs=>[...new Set(runs.map(r=>r.ch))].sort().join('')
