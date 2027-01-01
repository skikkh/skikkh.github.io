import * as T from './lib/three.module.min.js'
import {packGlyphs,colorOf,glyphPath} from './outline-type.js'
// 字の四角を重ねられない面（計算した座標で版を読む面、同じ形の並べ置き、何か所も読む材質）のための塗り方。
// 材質が版を読む式 texture2D(版,座標) の結果へ、その座標にある字の輪郭を直接塗る。面の形には触れない。
// 版を升目に分け、升ごとに掛かる字だけを調べる。1画素が版の数画素より広い遠目では、縮めた字の版へなめらかに移る。
const FAR=4,PAD=5,GRID=256
const sheets=new WeakMap(),sizeOf=p=>p.size||[p.canvas.width||1,p.canvas.height||1]
function build(list){
  const used=new Map(),runs=list.map(({p,glyphs})=>p.runs.flatMap(r=>{const g=glyphs(r.ch,r.weight,r.family);if(!g||!g.curves.length)return [];used.set(g.id,g);return [{r,g}]})),heads=[]
  const {texture,bytes}=packGlyphs([...used.values()],(out,base)=>{
    list.forEach(({p},n)=>{
      const [W,H]=sizeOf(p),cs=Math.max(8,Math.ceil(Math.max(W,H)/GRID)),gw=Math.ceil(W/cs),gh=Math.ceil(H/cs),cells=new Map()
      for(const {r,g} of runs[n]){
        const m=r.m,det=m[0]*m[3]-m[1]*m[2];if(!(Math.abs(det)>1e-9))continue
        const [R,G,B,A]=colorOf(r.color||'#000'),id=out.length/4,by=v=>Math.round(Math.min(1,Math.max(0,v))*255)
        // 版の画素から字の枠（1em、y上向き）への変換、置き場所、色、字の頭
        out.push(m[3]/det,-m[2]/det,m[1]/det,-m[0]/det, m[4],m[5],by(R)*65536+by(G)*256+by(B),A*(r.alpha??1), base.get(g.id),-g.y1,(g.y1-g.y0)/16,g.x0)
        let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0
        for(const x of [g.x0,g.x1])for(const y of [g.y0,g.y1]){const X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5];x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
        const i0=Math.max(0,Math.floor((x0-PAD)/cs)),i1=Math.min(gw-1,Math.floor((x1+PAD)/cs)),j0=Math.max(0,Math.floor((y0-PAD)/cs)),j1=Math.min(gh-1,Math.floor((y1+PAD)/cs))
        for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*gw+i;let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push(id)}
      }
      const start=out.length/4;for(let i=0;i<gw*gh*4;i++)out.push(0)
      for(const [k,c] of cells){
        const at=(start+k)*4
        if(c.length<5)c.forEach((v,i)=>out[at+i]=v)
        else{out[at]=-(out.length/4);out[at+1]=c.length;while(c.length%4)c.push(0);for(const v of c)out.push(v)}
      }
      heads.push(new T.Vector4(start,gw,gh,cs),new T.Vector4(W,H,0,0))
    })
  })
  // 遠目だけに使う、4分の1に縮めた字。
  const w=Math.max(...list.map(({p})=>Math.ceil(sizeOf(p)[0]/FAR))),h=list.reduce((s,{p})=>s+Math.ceil(sizeOf(p)[1]/FAR)+8,0),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d');let y=0
  list.forEach(({p},n)=>{
    heads[n*2+1].z=y
    for(const {r,g} of runs[n]){const m=r.m,k=1/FAR/1000;c.setTransform(m[0]*k,m[1]*k,m[2]*k,m[3]*k,m[4]/FAR,m[5]/FAR+y);c.globalAlpha=r.alpha??1;c.fillStyle=r.color||'#000';c.fill(glyphPath(g))}
    y+=Math.ceil(sizeOf(p)[1]/FAR)+8
  })
  const far=new T.CanvasTexture(canvas);far.premultiplyAlpha=true;far.flipY=false;far.anisotropy=4;far.generateMipmaps=true;far.minFilter=T.LinearMipmapLinearFilter
  return {data:texture,far,heads,bytes:bytes+w*h*5.4,turn:list.map(({p})=>p.turn).join()}
}
// 同じ版の組なら、材質が違っても表は1つを共有する。
function sheetOf(list){
  let map=sheets.get(list[0].p);if(!map)sheets.set(list[0].p,map=new Map())
  const key=list.map(({p})=>p.id).join(),now=list.map(({p})=>p.turn).join();let s=map.get(key)
  if(!s||s.turn!==now){if(s){s.data.dispose();s.far.dispose()}const users=s?.users||new Set();map.set(key,s=build(list));s.users=users;s.drop=()=>{s.data.dispose();s.far.dispose();map.delete(key)}}
  return s
}
const word=s=>s.replace(/[$]/g,'\\$&')
const common=n=>`uniform highp sampler2D inkCells;uniform sampler2D inkFar;uniform highp vec4 inkHeads[${n*2}];
vec4 inkCell(int i){return texelFetch(inkCells,ivec2(i&1023,i>>10),0);}
float inkSumR(float s){return s<-.5?0.:s<.5?.5*(s+.5)*(s+.5):s;}
float inkXR(vec4 a,vec4 b,float y){
 float q=a.y-2.*a.w+b.y,k=a.w-a.y,c=a.y-y,r=sqrt(max(k*k-q*c,0.)),d=k+(b.y>a.y?r:-r),t=clamp(abs(d)>1e-9?-c/d:0.,0.,1.);
 return mix(mix(a.x,a.z,t),mix(a.z,b.x,t),t);
}
float inkCoverR(vec4 g,vec2 p,vec2 w){
 int head=int(g.x+.5);float low=g.y,h=g.z,ya=p.y-.5*w.y,yb=p.y+.5*w.y,sum=0.;
 if(yb<=low||ya>=low+16.*h||p.x+.5*w.x<=g.w)return 0.;
 int from=int(clamp(floor((ya-low)/h),0.,15.)),to=int(clamp(floor((yb-low)/h),0.,15.));
 for(int b=from;b<=to;b++){
  float lo=max(ya,low+float(b)*h),hi=min(yb,low+float(b+1)*h);if(hi<=lo)continue;
  vec4 row=inkCell(head+b),four=vec4(0.);int start=int(row.x+.5),count=int(row.y+.5);
  for(int i=0;i<count;i++){
   int j=i&3;if(j==0)four=inkCell(start+(i>>2));
   int at=int((j==0?four.x:j==1?four.y:j==2?four.z:four.w)+.5);
   vec4 e=inkCell(at+1);if(e.z<p.x-.5*w.x)break;
   vec4 s=inkCell(at);
   float y0=clamp(s.y,lo,hi),y1=clamp(e.y,lo,hi),step=y1-y0;if(step==0.)continue;
   float a=(inkXR(s,e,y0)-p.x)/w.x,c=(inkXR(s,e,y1)-p.x)/w.x,d=c-a;
   sum+=step*(abs(d)<1e-3?clamp(.5*(a+c)+.5,0.,1.):(inkSumR(c)-inkSumR(a))/d);
  }
 }
 return clamp(abs(sum)/w.y,0.,1.);
}
// 版の画素 q にある字。色は掛け合わせ済み。
vec4 inkNear(int n,vec2 q,vec2 dx,vec2 dy){
 vec4 H=inkHeads[n*2];ivec2 c=ivec2(floor(q/H.w));vec4 o=vec4(0.);
 if(c.x<0||c.y<0||c.x>=int(H.y)||c.y>=int(H.z))return o;
 vec4 four=inkCell(int(H.x+.5)+c.y*int(H.y)+c.x);int count=4,start=0;
 if(four.x<0.){start=int(.5-four.x);count=int(four.y+.5);}
 for(int i=0;i<count;i++){
  int j=i&3;if(start>0&&j==0)four=inkCell(start+(i>>2));
  int at=int((j==0?four.x:j==1?four.y:j==2?four.z:four.w)+.5);if(at==0)break;
  vec4 M=inkCell(at),P=inkCell(at+1),G=inkCell(at+2);vec2 d=q-P.xy;
  mat2 m=mat2(M.x,M.z,M.y,M.w);vec2 u=m*dx,v=m*dy;
  float a=P.w*inkCoverR(G,m*d,max(sqrt(u*u+v*v),vec2(1e-6)));
  if(a>0.){float k=P.z;vec3 rgb=vec3(floor(k/65536.),floor(mod(k,65536.)/256.),mod(k,256.))/255.;o=vec4(rgb*a,a)+o*(1.-a);}
 }
 return o;
}
vec4 inkAway(int n,vec2 q){vec4 S=inkHeads[n*2+1];vec2 z=vec2(textureSize(inkFar,0));return texture(inkFar,(q/${FAR}.+vec2(0.,S.z))/z);}
vec4 inkAwayLod(int n,vec2 q,float l){vec4 S=inkHeads[n*2+1];vec2 z=vec2(textureSize(inkFar,0));return textureLod(inkFar,(q/${FAR}.+vec2(0.,S.z))/z,max(0.,l-2.));}
bool inkOut(int n,vec2 q){vec2 S=inkHeads[n*2+1].xy;return q.x<0.||q.y<0.||q.x>S.x||q.y>S.y;}
vec4 inkOn(vec4 base,vec4 ink,bool srgb,bool pre){
 if(ink.a<=.002)return base;
 vec3 c=ink.rgb/ink.a;if(srgb)c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
 float a=ink.a+base.a*(1.-ink.a);
 return pre?vec4(c*ink.a+base.rgb*(1.-ink.a),a):vec4((c*ink.a+base.rgb*base.a*(1.-ink.a))/a,a);
}
`
const one=(n,t)=>{
  const rep=[t.wrapS,t.wrapT].map(w=>w===T.RepeatWrapping),q=`vec2 q=vec2(${rep[0]?'fract(U.x)':'U.x'},${t.flipY?'1.-':''}${rep[1]?'fract(U.y)':'U.y'})*inkHeads[${n*2+1}].xy`,tail=`${t.colorSpace==='srgb'},${!!t.premultiplyAlpha}`
  return `vec4 inkD${n}(vec4 base,vec2 U,vec2 dx,vec2 dy){
 ${q};dx*=inkHeads[${n*2+1}].xy;dy*=inkHeads[${n*2+1}].xy;${t.flipY?'dx.y=-dx.y;dy.y=-dy.y;':''}
 float f=sqrt(max(dot(dx,dx),dot(dy,dy))),k=smoothstep(5.,8.,f);vec4 away=inkAway(${n},q);if(inkOut(${n},q))return base;
 vec4 ink=k<1.?inkNear(${n},q,dx,dy):away;return inkOn(base,mix(ink,away,k),${tail});}
vec4 inkR${n}(vec4 base,vec2 U){return inkD${n}(base,U,dFdx(U),dFdy(U));}
// 段を指定して読む式。いちばん細かい段（0）を頼む所は、画面の細かさで輪郭を塗る。ぼかして読む所は、その段の幅でならす。
vec4 inkL${n}(vec4 base,vec2 U,float l){${q};if(inkOut(${n},q))return base;
 vec2 w=clamp(max(abs(dFdx(q)),abs(dFdy(q))),vec2(.02),vec2(1.));if(l>.01)w=vec2(exp2(l));
 float k=smoothstep(5.,8.,max(w.x,w.y));vec4 away=inkAwayLod(${n},q,l),ink=k<1.?inkNear(${n},q,vec2(w.x,0.),vec2(0.,w.y)):away;return inkOn(base,mix(ink,away,k),${tail});}
`}
// 式の中の texture2D(版,…) を、かっこの対応を取って読み替える。数を返す。
export function rewrite(shader,name,n){
  const find=new RegExp('\\b(texture2DLodEXT|texture2DGradEXT|textureLod|textureGrad|texture2D|texture)\\s*\\(\\s*'+word(name)+'\\s*,','g');let out='',last=0,count=0,m
  while(m=find.exec(shader)){
    let i=find.lastIndex,depth=1,from=i;const args=[]
    for(;i<shader.length&&depth;i++){const c=shader[i];if(c==='('||c==='[')depth++;else if(c===')'||c===']'){if(!--depth)args.push(shader.slice(from,i))}else if(c===','&&depth===1){args.push(shader.slice(from,i));from=i+1}}
    const all=shader.slice(m.index,i),lod=/Lod/.test(m[1]),grad=/Grad/.test(m[1])
    out+=shader.slice(last,m.index)+(lod?`inkL${n}(${all},${args[0]},${args[1]})`:grad?`inkD${n}(${all},${args[0]},${args[1]},${args[2]})`:`inkR${n}(${all},${args[0]})`);last=i;find.lastIndex=i;count++
  }
  return {shader:out+shader.slice(last),count}
}
// 版を引数で受け取る関数とマクロを、版ごとの式へ開く。開いた後は rewrite がそのまま読み替えられる。
const close=(s,i)=>{const args=[];let depth=1,from=i;for(;i<s.length&&depth;i++){const c=s[i];if('([{'.includes(c))depth++;else if(')]}'.includes(c)){if(!--depth)args.push(s.slice(from,i))}else if(c===','&&depth===1){args.push(s.slice(from,i));from=i+1}}return {end:i,args}}
const token=(s,map)=>s.replace(/[A-Za-z_]\w*/g,w=>Object.hasOwn(map,w)?map[w]:w)
function calls(s,name,use){const f=new RegExp('\\b'+name+'\\s*\\(','g');let out='',last=0,m;while(m=f.exec(s)){const c=close(s,f.lastIndex),t=use(c.args.map(a=>a.trim()),m.index);if(t===null)continue;out+=s.slice(last,m.index)+t;last=c.end;f.lastIndex=c.end}return out+s.slice(last)}
export function open(shader,names){
  let s=shader
  for(const m of [...s.matchAll(/^[ \t]*#define[ \t]+(\w+)\(([^)]*)\)[ \t]+(.*texture.*)$/gm)]){
    const keys=m[2].split(',').map(k=>k.trim());s=s.replace(m[0],'')
    s=calls(s,m[1],a=>token(m[3],Object.fromEntries(keys.map((k,i)=>[k,a[i]]))))
  }
  for(let turn=0;turn<4;turn++){
    let again=false
    for(const m of [...s.matchAll(/\b(?:float|vec[234]|void|bool|int)\s+(\w+)\s*\(([^)]*\bsampler2D\b[^)]*)\)\s*\{/g)]){
      const from=s.indexOf(m[0]);if(from<0)continue
      const end=close(s,from+m[0].length).end,def=s.slice(from,end),list=m[2].split(',').map(k=>k.trim()),at=list.findIndex(k=>/\bsampler2D\b/.test(k)),param=/(\w+)\s*$/.exec(list[at])[1],made=new Map()
      const swap=text=>calls(text,m[1],a=>{if(!names.includes(a[at]))return null;made.set(a[at],m[1]+'_'+a[at]);return made.get(a[at])+'('+a.filter((_,i)=>i!==at).join()+')'})
      const head=s.slice(0,from),tail=swap(s.slice(end));if(!made.size)continue
      const copies=[...made].map(([n,f])=>token(def.replace(m[2],list.filter((_,i)=>i!==at).join()),{[param]:n,[m[1]]:f})).join('\n')
      s=head+def+'\n'+copies+'\n'+tail;again=true
    }
    if(!again)break
  }
  return s
}
// 宣言のほかで名前が使われているか。使われていない版は、塗る相手がいない。
export const uses=(shader,name)=>new RegExp('\\b'+word(name)+'\\b').test(shader.replace(/\/\/[^\n]*/g,'').replace(/uniform[^;]*;/g,''))
const readers=new WeakMap()
export const reads=m=>readers.has(m),sourceOf=m=>readers.get(m)?.source||m.fragmentShader
const chunks={map:'map_fragment',emissiveMap:'emissivemap_fragment',alphaMap:'alphamap_fragment'}
// host を、その場で書き換える。list は [{name,tex,p,glyphs}]。扱えない式なら理由を返す。
export function reader(host,list,supports){
  let q=readers.get(host);const shaderMaterial=host.isShaderMaterial,names=list.map(l=>l.name).join()
  if(!q||q.key!==names){
    const uniforms=q?.uniforms||{inkCells:{value:null},inkFar:{value:null},inkHeads:{value:[]}},first=!q,source=q?.source||host.fragmentShader
    const change=text=>{
      let s=text;if(!shaderMaterial)for(const l of list)s=s.replace('#include <'+chunks[l.name]+'>',T.ShaderChunk[chunks[l.name]])
      s=open(s,list.map(l=>l.name));let n=0
      for(const l of list){const r=rewrite(s,l.name,n++);if(!r.count)return null;s=r.shader}
      return common(list.length)+list.map((l,i)=>one(i,l.tex)).join('')+s
    }
    // 文字の重ね方を変える前の材質を保存する。展開版に未収録なら図柄の版に戻せる。
    const previous=supports&&{fragment:host.fragmentShader,uniforms:host.uniforms,compile:host.onBeforeCompile,cache:host.customProgramCacheKey,state:q&&{key:q.key,sorts:q.sorts,change:q.change}}
    q??={uniforms,sheet:null,source};q.change=change
    if(shaderMaterial){const f=change(source);if(!f)return '版を読む式が見つからない';host.fragmentShader=f;if(first)host.uniforms={...host.uniforms,...uniforms}}
    else if(first){
      const before=host.onBeforeCompile,key=host.customProgramCacheKey
      host.onBeforeCompile=(s,r)=>{before?.call(host,s,r);const f=q.change(s.fragmentShader);if(f){s.fragmentShader=f;Object.assign(s.uniforms,uniforms)}}
      host.customProgramCacheKey=()=>'inkRead'+q.key+q.sorts+(key?.call(host)||'')+(before?.toString()||'')
    }
    q.key=names;q.sorts=list.map(l=>[l.tex.colorSpace,l.tex.flipY,l.tex.premultiplyAlpha,l.tex.wrapS,l.tex.wrapT]).join()
    if(supports&&!supports(host)){
      if(shaderMaterial){host.fragmentShader=previous.fragment;host.uniforms=previous.uniforms}
      else if(first){host.onBeforeCompile=previous.compile;host.customProgramCacheKey=previous.cache}
      if(!first)Object.assign(q,previous.state)
      return '文字を原画へ合成'
    }
    host.needsUpdate=true
    if(first){readers.set(host,q);host.addEventListener('dispose',()=>{const s=q.sheet;readers.delete(host);if(s){s.users.delete(host);if(!s.users.size)s.drop()}})}
  }
  const s=sheetOf(list);if(q.sheet!==s){q.sheet=s;s.users.add(host);q.uniforms.inkCells.value=s.data;q.uniforms.inkFar.value=s.far;q.uniforms.inkHeads.value=s.heads}
  for(const l of list)for(const r of l.p.runs)r.on=true
  return null
}
