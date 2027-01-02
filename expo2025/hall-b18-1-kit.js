// らぽっぽファームの部材。材の種類を uv.x に入れ、会場共通の材質（光・影・夜の灯り）に見え方だけを足す。
import * as T from './lib/three.module.min.js'
import {place} from './hall-b18-1-plan.js'

// 材の番号。1・2・3 は木目の向き（南北・東西・縦）。印刷面は uv.x を -2〜-1 に置く。
export const K={paint:0,woodU:1,woodV:2,woodY:3,deck:4,bulb:5,cloth:6,room:7,block:8,metal:9,leaf:10,film:11,tube:12}
export const hex=v=>[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}

// 点は (u,y,v)。to を渡すと別の座標へ写す。繰り返しの部品は to に恒等を渡して作る。
export function builder(to=place){
  const pos=[],col=[],uv=[],ix=[]
  let map=null
  const put=(p,c,k,s)=>{
    const q=map?map(p):p
    pos.push(...to(q[0],q[1],q[2]));col.push(c[0],c[1],c[2]);uv.push(k,s)
    return pos.length/3-1
  }
  function face(k,c,points,s=0){
    const c3=typeof c==='number'?hex(c):c,id=points.map(p=>put(p,c3,k,s))
    for(let i=2;i<id.length;i++)ix.push(id[0],id[i-1],id[i])
  }
  // skip は作らない面。u/U・y/Y・v/V（小文字が小さい側）。
  function box(k,c,a,b,y,t,e,f,s=0,skip=''){
    const c3=typeof c==='number'?hex(c):c,on=q=>!skip.includes(q)
    if(on('u'))face(k,c3,[[a,y,e],[a,y,f],[a,t,f],[a,t,e]],s)
    if(on('U'))face(k,c3,[[b,y,f],[b,y,e],[b,t,e],[b,t,f]],s)
    if(on('v'))face(k,c3,[[b,y,e],[a,y,e],[a,t,e],[b,t,e]],s)
    if(on('V'))face(k,c3,[[a,y,f],[b,y,f],[b,t,f],[a,t,f]],s)
    if(on('y'))face(k,c3,[[a,y,e],[b,y,e],[b,y,f],[a,y,f]],s)
    if(on('Y'))face(k,c3,[[a,t,f],[b,t,f],[b,t,e],[a,t,e]],s)
  }
  // 回転体。profile は [半径, 高さ] の列。
  function lathe(k,c,[u,y,v],profile,n=12,s=0,wave=0,lobes=0){
    const c3=typeof c==='number'?hex(c):c
    for(let i=1;i<profile.length;i++){
      const [r0,h0]=profile[i-1],[r1,h1]=profile[i]
      for(let j=0;j<n;j++){
        const at=(r,h,q)=>{const a=2*Math.PI*q/n,w=r*(1+wave*Math.cos(lobes*a+h*40));return [u+Math.cos(a)*w,y+h,v+Math.sin(a)*w]}
        if(r0<1e-5)face(k,c3,[at(r0,h0,j),at(r1,h1,j+1),at(r1,h1,j)],s)
        else if(r1<1e-5)face(k,c3,[at(r0,h0,j),at(r0,h0,j+1),at(r1,h1,j)],s)
        else face(k,c3,[at(r0,h0,j),at(r0,h0,j+1),at(r1,h1,j+1),at(r1,h1,j)],s)
      }
    }
  }
  // 折れ線に沿う丸棒。
  function pipe(k,c,path,r,n=6,s=0){
    const c3=typeof c==='number'?hex(c):c
    let last=null
    for(let i=0;i<path.length;i++){
      const d=unit(minus(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]))
      const a=unit(cross(Math.abs(d[1])>.95?[1,0,0]:[0,1,0],d)),b=cross(d,a)
      const ring=Array.from({length:n},(_,j)=>{const q=2*Math.PI*j/n,x=Math.cos(q)*r,y=Math.sin(q)*r;return path[i].map((p,m)=>p+a[m]*x+b[m]*y)})
      if(last)for(let j=0;j<n;j++)face(k,c3,[last[j],last[(j+1)%n],ring[(j+1)%n],ring[j]],s)
      last=ring
    }
  }
  // 印刷面。points は左下・右下・右上・左上、r は図版の正規化座標 [左,上,右,下]。
  function print(points,r,c=[1,1,1]){
    const t=[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]],id=points.map((p,i)=>put(p,c,t[i][0]-2,t[i][1]))
    ix.push(id[0],id[1],id[2],id[0],id[2],id[3])
  }
  // 中で作る部品を、置く場所と向きへ写す。a=0 で部品の x が東、z が南を向く。
  function at([u,y,v],a,work,scale=1){
    const outer=map,cs=Math.cos(a)*scale,sn=Math.sin(a)*scale
    const here=([x,h,z])=>[u-z*cs+x*sn,y+h*scale,v+x*cs+z*sn]
    map=outer?p=>outer(here(p)):here
    work();map=outer
  }
  function geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
  return {face,box,lathe,pipe,print,at,geometry,get faces(){return ix.length/3}}
}

const lightLine='  float lambert=sat(dot(n,sun));',endLine='  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
// 微分と画像の読取りは分岐の外で済ませ、WebGPU への変換でも同じ順序で評価できるようにする。
const surface=`
  int b18=U.x<-.5?99:int(U.x+.5);
  vec4 b18Ink=texture2D(farmInk,vec2(U.x+2.,U.y));
  vec2 b18q=P.xz-vec2(-32.331,-156.347);
  vec2 b18s=vec2(dot(b18q,vec2(.08318684,-.99653397)),dot(b18q,vec2(.99653397,.08318684)));
  vec3 b18w=fwidth(vec3(b18s,P.y));
  if(b18==99&&b18Ink.a<.5)discard;
  vec3 b18Tone=tint*col;
  if(b18==99){base=b18Ink.rgb*col;gloss=.05;}
  else if(b18>=1&&b18<=3){
    // 防腐処理をした杉の角材。木目は長手へ流す。
    vec2 w=b18==1?vec2(b18s.y+.7*P.y,b18s.x):b18==2?vec2(b18s.x+.7*P.y,b18s.y):vec2(b18s.x+b18s.y,P.y);
    float fine=1.-smoothstep(.004,.026,b18w.x+b18w.y+b18w.z);
    float vein=noise2(vec2(w.x*88.+U.y*37.,w.y*2.7+U.y*11.))*.7+noise2(vec2(w.x*210.,w.y*6.1+U.y))*.4;
    base*=.97+.34*vein*fine+.14*(fract(U.y*7.31)-.5);
  }else if(b18==4){
    // 南北に張った赤褐色のデッキ材。幅約12cm、目地は遠くで静かに消す。
    float lane=b18s.y/.122,id=floor(lane),edge=(.5-abs(fract(lane)-.5))*.122;
    float aa=b18w.y+.0004,far=smoothstep(.018,.07,aa);
    float gap=(1.-smoothstep(.0035-aa*.4,.0055+aa,edge))*(1.-far);
    float cut=floor((b18s.x+fract(id*.381)*3.4)/3.4);
    float tone=noise2(vec2(id*3.17+.5,cut*5.3+.5));
    float vein=noise2(vec2(b18s.y*140.+id*7.,b18s.x*3.1))*.6+noise2(b18s*vec2(1.1,1.7))*.5;
    base*=(.97+.30*tone+.20*vein*(1.-far))*(1.-.70*gap)*(1.-.08*far);
    gloss=.05;
  }else if(b18==8){
    // 花壇の化粧ブロック。横390・縦190。
    float row=floor(P.y/.19);
    vec2 cell=vec2(fract((b18s.x+b18s.y)/.39+.5*mod(row,2.)),fract(P.y/.19));
    vec2 rim=min(cell,1.-cell)*vec2(.39,.19);
    float aa=b18w.x+b18w.y+b18w.z+.0006;
    float seam=(1.-smoothstep(.003,.006+aa,min(rim.x,rim.y)))*(1.-smoothstep(.02,.07,aa));
    base*=(.98+.22*noise2(vec2(b18s.x+b18s.y,P.y)*31.))*(1.-.34*seam);
  }else if(b18==9){gloss=.36;base*=.96+.1*noise2(vec2(P.y*190.,b18s.x*9.+b18s.y*9.));}
  else if(b18==11){gloss=.34;base*=.86+.5*abs(noise2(vec2(b18s.x*17.+b18s.y*3.,b18s.y*19.)));}
  else if(b18==6){base*=.98+.05*noise2(b18s*vec2(120.,120.));if(n.y>.2)base=vec3(.86,.81,.68);} // 上から見ると生成り、下から見ると光が透けて黄土色
`
const finish=`
  float b18n=duration();
  float b18d=(1.-after)*(1.-.45*dusk);
  if(b18==5)result=mix(vec3(.80,.77,.68)*(.75+.25*n.y),b18Tone*vec3(2.7,1.86,.92),b18n);
  else if(b18==12)result=b18Tone*mix(1.25,1.9,b18n);
  else if(b18==7)result=base*vec3(.965,1.,1.01)*(.50+.17*n.y+.16*smoothstep(.4,2.6,P.y))*mix(1.,1.62,b18n);
  else{
    // 幕と葉は、日中の光を裏へ通す。
    if(b18==6)result=(result+b18Tone*vec3(1.,.84,.62)*b18d*(n.y<.2?.62:.12))*mix(1.,.55,b18d);
    if(b18==10)result+=b18Tone*vec3(.60,.57,.26)*b18d*.34;
    if(b18n>.001){
      // 頭上の電球の列は暖色、注文口からもれる光は白。店の範囲だけに届かせる。
      float deckZone=smoothstep(-9.3,-7.4,b18s.x)*(1.-smoothstep(2.3,4.6,b18s.x))*smoothstep(-9.4,-7.4,b18s.y)*(1.-smoothstep(5.6,7.4,b18s.y));
      float height=smoothstep(-.3,.6,P.y)*(1.-smoothstep(3.,4.6,P.y));
      vec3 warm=vec3(1.,.71,.37)*(.40+.25*max(0.,n.y)+.24*smoothstep(1.6,2.7,P.y))*deckZone*height;
      float reach=max(0.,3.98-b18s.x);
      float facing=.36+.64*max(0.,dot(n,normalize(vec3(.0832*reach,1.9-P.y,-.9965*reach)+vec3(.0001))));
      float opening=smoothstep(-6.2,-3.,b18s.y)*(1.-smoothstep(4.2,7.,b18s.y))*step(b18s.x,4.03);
      vec3 cool=vec3(.93,.98,1.)*exp(-.62*reach)*facing*opening*(1.-smoothstep(2.7,4.2,P.y))*.72;
      result+=base*(warm+cool)*b18n;
    }
  }
`
// 会場の光の値は全館で共有しているので、材質は複製せず、描く部品の数だけ同じ手順で作る。
export function farmMaterial(light,ink){
  const mat=light.material(0,null,[1,1,1],true)
  mat.uniforms.farmInk={value:ink}
  if(mat.fragmentShader){
    const f=mat.fragmentShader
    for(const line of [lightLine,endLine])if(f.split(line).length!==2)throw Error('らぽっぽの材質を会場の光へ接続できません')
    mat.fragmentShader='uniform sampler2D farmInk;\n'+f.replace(lightLine,surface+lightLine).replace(endLine,finish+endLine)
  }
  return mat
}
export function glassMaterial(light){
  // 注文口の引き違い硝子。白い空の映り込みだけを薄く重ねる。
  const glass=light.material(0,null,[.30,.34,.34],false)
  glass.transparent=true;glass.depthWrite=false;glass.forceSinglePass=true
  if(glass.fragmentShader)glass.fragmentShader=glass.fragmentShader.replace(endLine,`
  vec3 b18Ray=reflect(-view,n);
  float b18Edge=pow(1.-abs(dot(view,n)),4.);
  result=mix(result*.4,atmosphere(b18Ray)*(.62-.40*after),.55);
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),.10+.46*b18Edge);`)
  return glass
}
