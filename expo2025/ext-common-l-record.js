// 今の2Dの描き方をそのまま受け、字だけを画像に描かずに一覧へ取り出す橋渡し。
// 使い方: const r=recordText(ctx,glyphs); 今の関数(r.ctx); r.runs を、輪郭から塗る部品（担当N）へ渡す。
// glyphs(字,太さ,書体の名前) は {adv,x0,y0,x1,y1} を返す（1em=1、yは下向き、基線が0）。無い字は null。無い字、太い縁取り、濃淡や模様の色は、今まで通り画像に描いて r.missing と r.flags に残す（止めず、抜けも出さない）。
// アラビア文字は、つながりに応じた表示形へ直し、左から並ぶ順にする。値は [単独形の番号, 形の数]。
const AR={};[['ءآأؤإئابةتثجحخدذرزسشصضطظعغ',0xfe80,[1,2,2,2,2,4,2,4,2,4,4,4,4,4,2,2,2,2,4,4,4,4,4,4,4,4]],['فقكلمنهوىي',0xfed1,[4,4,4,4,4,4,4,2,2,4]]].forEach(([s,at,n])=>[...s].forEach((c,i)=>{AR[c]=[at,n[i]];at+=n[i]}))
const LAM={'آ':0xfef5,'أ':0xfef7,'إ':0xfef9,'ا':0xfefb}
// 母音などの小さい記号。前の字の真上（真下）に、送りなしで重ねる。
const HARAKAT=/[\u064b-\u0652]/
export function joined(text){
  if(!/[\u0621-\u064a]/.test(text))return text
  return String(text).split(/([^\u0621-\u0652]+)/).map(part=>{
    if(!AR[part[0]])return (part.match(/[A-Za-z0-9](?:[A-Za-z0-9 .,:'&-]*[A-Za-z0-9])?|[^]/g)||[]).reverse().join('')
    const c=[],marks=[],out=[];for(const q of part)if(HARAKAT.test(q)){if(c.length)marks[c.length-1]=(marks[c.length-1]||'')+q}else c.push(q)
    for(let i=0;i<c.length;i++){
      const me=AR[c[i]],before=i>0&&AR[c[i-1]]?.[1]===4&&me[1]>1
      if(c[i]==='ل'&&LAM[c[i+1]]){out.push(String.fromCharCode(LAM[c[i+1]]+(before?1:0))+(marks[i]||'')+(marks[i+1]||''));i++;continue}
      const after=me[1]===4&&i+1<c.length&&AR[c[i+1]]?.[1]>1
      out.push(String.fromCharCode(me[0]+(after?(before?3:2):before?1:0))+(marks[i]||''))
    }
    return out.reverse().join('')
  }).reverse().join('')
}
const WIDE=/[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/
export function recordText(ctx,glyphs){
  const runs=[],missing=new Map(),flags=[],state={spacing:0}
  const font=()=>{const s=String(ctx.font),size=+(s.match(/([\d.]+)px/)||[0,10])[1],w=s.match(/(?:^|\s)(\d{3,4}|bold|normal)(?=\s)/)
    return {size,weight:!w||w[1]==='normal'?400:w[1]==='bold'?700:+w[1],italic:/italic|oblique/.test(s),family:s.replace(/^.*?px(\/\S+)?\s*/,'')}}
  function lay(text){
    const f=font(),list=[];let x=0,x0=1/0,x1=-1/0,y0=1/0,y1=-1/0,mid=0,top=0
    const gap=parseFloat(ctx.letterSpacing)||0
    for(const ch of joined(String(text).normalize('NFC'))){
      const g=glyphs(ch,f.weight,f.family)
      if(!g){if(ch.trim())list.push([ch,x,1]);x+=(WIDE.test(ch)?1:ch.trim()?.55:.28)*f.size+gap;continue}
      if(HARAKAT.test(ch)){const lift=/[\u064d\u0650]/.test(ch)?0:Math.min(0,top-.04-g.y1);if(lift<=0&&!/[\u064d\u0650]/.test(ch))top=g.y0+lift;list.push([ch,mid-(g.x0+g.x1)/2*f.size,0,lift*f.size]);continue}
      mid=x+(g.x0+g.x1)/2*f.size;top=g.y0
      if(ch.trim()){list.push([ch,x,0]);x0=Math.min(x0,x+g.x0*f.size);x1=Math.max(x1,x+g.x1*f.size);y0=Math.min(y0,g.y0*f.size);y1=Math.max(y1,g.y1*f.size)}
      x+=g.adv*f.size+gap
    }
    if(x1<x0)x0=x1=y0=y1=0
    return {f,list,width:x,x0,x1,y0,y1}
  }
  // 切り抜きの枠。外にはみ出す字は付けず、枠で切れる字は今まで通り画像に描く。
  let path=null,cut=null,plate=null;const kept=[]
  const grow=(...p)=>{const t=ctx.getTransform();for(const [x,y]of p){const u=t.a*x+t.c*y+t.e,v=t.b*x+t.d*y+t.f
    path=path?[Math.min(path[0],u),Math.min(path[1],v),Math.max(path[2],u),Math.max(path[3],v)]:[u,v,u,v]}}
  const box=(x,y,w,h)=>grow([x,y],[x+w,y],[x,y+h],[x+w,y+h])
  const within=(g,m)=>{
    if(!cut)return 1
    const u=[],v=[];for(const x of [g.x0,g.x1])for(const y of [g.y0,g.y1]){u.push(m[0]*x+m[2]*y+m[4]);v.push(m[1]*x+m[3]*y+m[5])}
    const a=Math.min(...u),b=Math.min(...v),c=Math.max(...u),d=Math.max(...v)
    return c<=cut[0]||a>=cut[2]||d<=cut[1]||b>=cut[3]?0:a>=cut[0]-.5&&b>=cut[1]-.5&&c<=cut[2]+.5&&d<=cut[3]+.5?1:-1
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
    const wide=kind==='stroke'&&glyphs.expand?ctx.lineWidth/m.f.size:0
    const odd=kind==='stroke'&&!(wide>0&&wide<.4)?'縁取り':typeof style!=='string'?'色が濃淡か模様':ctx.globalCompositeOperation!=='source-over'?'重ね方が特別':''
    if(odd)flags.push([odd,String(text)])
    const ox=x+left(ctx.textAlign,m.width)*fit,oy=y+base(ctx.textBaseline,m.f.size)
    for(const [ch,cx,none,up=0]of m.list){
      const px=ox+cx*fit
      if(none)missing.set(ch,(missing.get(ch)||0)+1)
      const m1=[t.a*m.f.size*fit,t.b*m.f.size*fit,t.c*m.f.size,t.d*m.f.size,t.a*px+t.c*(oy+up)+t.e,t.b*px+t.d*(oy+up)+t.f]
      if(m.f.italic){m1[2]-=.2*m1[0];m1[3]-=.2*m1[1]}
      const seen=none||odd?1:within(glyphs(ch,m.f.weight,m.f.family),m1)
      if(!seen)continue
      if(seen<0)flags.push(['枠で切れる字',ch])
      if(none||odd||seen<0){
        ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.translate(px,oy);ctx.scale(fit,1)
        if('letterSpacing'in ctx)ctx.letterSpacing='0px'
        ctx[kind+'Text'](ch,0,0);ctx.restore();continue
      }
      // 字の枠（1em、基線の左端が原点、y下向き）から、画像の画素への変換
      runs.push({ch:wide?glyphs.expand(ch,m.f.weight,m.f.family,wide):ch,kind,weight:m.f.weight,italic:m.f.italic,family:m.f.family,
        m:m1,
        color:style,alpha:ctx.globalAlpha});boxes.set(runs[runs.length-1],[glyphs(ch,m.f.weight,m.f.family),m1])
    }
  }
  // 後から不透明な四角で塗りつぶされた字は、画像と同じように隠す。字は画像の上に重ねるので、放っておくと下の字が透けて見える。
  // 端だけ隠れる字は flags に残し、原稿の側で直す。
  const boxes=new WeakMap()
  const hide=(x,y,w,h,paint)=>{
    const t=ctx.getTransform(),style=ctx.fillStyle
    const full=runs.length&&typeof style==='string'&&style[0]==='#'&&ctx.globalAlpha===1&&ctx.globalCompositeOperation==='source-over'&&Math.abs(t.b)+Math.abs(t.c)<1e-6
    paint();if(!full)return
    let a=Math.min(t.a*x,t.a*(x+w))+t.e,b=Math.min(t.d*y,t.d*(y+h))+t.f,c=Math.max(t.a*x,t.a*(x+w))+t.e,d=Math.max(t.d*y,t.d*(y+h))+t.f
    if(cut){a=Math.max(a,cut[0]);b=Math.max(b,cut[1]);c=Math.min(c,cut[2]);d=Math.min(d,cut[3])}
    if(c<=a||d<=b)return
    for(let i=runs.length-1;i>=0;i--){
      const r=runs[i],k=boxes.get(r);if(!k)continue
      const [g,m]=k,u=[],v=[];for(const p of [g.x0,g.x1])for(const q of [g.y0,g.y1]){u.push(m[0]*p+m[2]*q+m[4]);v.push(m[1]*p+m[3]*q+m[5])}
      const x0=Math.min(...u),x1=Math.max(...u),y0=Math.min(...v),y1=Math.max(...v),ix=Math.min(x1,c)-Math.max(x0,a),iy=Math.min(y1,d)-Math.max(y0,b)
      if(ix<=0||iy<=0)continue
      const part=ix*iy/Math.max(1e-6,(x1-x0)*(y1-y0))
      if(part<.04)continue
      flags.push([part>.96?'塗りつぶされた字':'一部が隠れる字',r.ch]);if(part>.96)runs.splice(i,1)
    }
  }
  const own={measureText,fillRect:(x,y,w,h)=>hide(x,y,w,h,()=>ctx.fillRect(x,y,w,h)),fillText:(...a)=>put('fill',...a),strokeText:(...a)=>put('stroke',...a),
    save(){kept.push(cut);ctx.save()},restore(){if(kept.length)cut=kept.pop();ctx.restore()},
    beginPath(){path=null;plate=null;ctx.beginPath()},
    fill(...a){if(plate&&!a.length)hide(...plate,()=>ctx.fill());else ctx.fill(...a)},
    rect(x,y,w,h){plate=path?null:[x,y,w,h];box(x,y,w,h);ctx.rect(x,y,w,h)},roundRect(x,y,w,h,q){plate=path?null:[x,y,w,h];box(x,y,w,h);ctx.roundRect(x,y,w,h,q)},
    moveTo(x,y){plate=null;grow([x,y]);ctx.moveTo(x,y)},lineTo(x,y){plate=null;grow([x,y]);ctx.lineTo(x,y)},
    arc(x,y,q,...a){plate=null;box(x-q,y-q,2*q,2*q);ctx.arc(x,y,q,...a)},ellipse(x,y,q,w,...a){plate=null;const e=Math.max(q,w);box(x-e,y-e,2*e,2*e);ctx.ellipse(x,y,q,w,...a)},
    quadraticCurveTo(a,b,c,d){plate=null;grow([a,b],[c,d]);ctx.quadraticCurveTo(a,b,c,d)},bezierCurveTo(a,b,c,d,e,f){plate=null;grow([a,b],[c,d],[e,f]);ctx.bezierCurveTo(a,b,c,d,e,f)},
    clip(...a){
      if(typeof a[0]==='object')flags.push(['切り抜き',''])
      else if(path)cut=cut?[Math.max(cut[0],path[0]),Math.max(cut[1],path[1]),Math.min(cut[2],path[2]),Math.min(cut[3],path[3])]:[...path]
      return ctx.clip(...a)}}
  const proxy=new Proxy(ctx,{get(o,k){if(k in own)return own[k];const v=o[k];return typeof v==='function'?v.bind(o):v},set(o,k,v){o[k]=v;return true}})
  return {ctx:proxy,runs,missing,flags,state}
}
// 一覧の文字だけを集める。輪郭の表を作る時の字の一覧に使う。
export const charsOf=runs=>[...new Set(runs.map(r=>r.ch))].sort().join('')
