// 中央南の棟を離れて見るときの色と形。
// クウェート館（52群、P27）は、軽い形の壁に空中写真の合成のぼけた灰色の模様が残り、屋根も三角形ごとに折れて見えた。翼の下も地面まで壁で埋まっていた。実物は、下が開いた象牙色の一枚の膜（協会の360度実写 23-1、24-1、24-2、25-2）。近景のモデルをまとめた軽い形へ置き換える。
// EARTH TABLE（37群）と、いのちのあかし（66群）の旧校舎2棟の屋根は、空中写真では3Dより濃く写るが、資料が1種類なので色は元のままにした。
// 近景のクウェート館、窓、壁、ほかの棟には触れない。
import * as T from './lib/three.module.min.js'
import {kuwaitAt,kuwaitFaces,kuwaitPoints,kuwaitToneOf,kuwaitTones} from './ext-g-kuwait-far.js'
const read='if(mapped)base=texture2D(tex,U).rgb;',flat='vec3 n=normalize(cross(dFdx(P),dFdy(P)));'
// 棟ごとの四角（中心、長辺の向き、半分の長さと幅、下限の高さ）と、屋根の色、元の濃淡を残す割合、折板の山の間隔。
const roofs={
 // 国際機関館と当日登録センターの入る大きな棟、チェコ館の南西の小さい棟。空中写真では青灰の折板で、山は短い辺と平行。
 60:[[54.9,127.2,-.277,.961,30.4,13.6,6.5,[.45,.52,.585],.45,.5],[-21.8,186.3,-.37,.93,5.6,6.6,6,[.50,.55,.59],.45,.5]],
 37:[[-62.8,-67.5,.952,-.307,22.6,11,3,[.30,.322,.352],.5,.5]],
 66:[[-50.4,-7.9,.969,.249,14.4,7.6,3,[.415,.385,.36],.9],[-49.4,14.9,-.252,.968,16.6,7.1,3,[.365,.372,.385],.9]]}
export function southRoofs(meshes,key){
 const list=roofs[key];if(!list)return
 const f=v=>v.toFixed(4)
 for(const m of meshes){
  const mat=m.material
  if(!mat?.fragmentShader?.includes(read)||mat.fragmentShader.includes('float southRoof='))continue
  mat.fragmentShader=mat.fragmentShader.replace(read,read+list.map(([x,z,a,b,L,W,h,c,keep,pitch])=>`
    if(P.y>${f(h)}&&n.y>.5){
      vec2 southAt=P.xz-vec2(${f(x)},${f(z)});
      float southRoof=step(abs(dot(southAt,vec2(${f(b)},${f(-a)}))),${f(L)})*step(abs(dot(southAt,vec2(${f(a)},${f(b)}))),${f(W)});
      float southTone=dot(base,vec3(.3,.5,.2));
      // 色は元の画像のまま（別のカメラの資料がそろっていないため変えない）。折板の山だけを描く
      ${pitch?`float southRib=dot(southAt,vec2(${f(b)},${f(-a)}))/${f(pitch)},southWide=fwidth(southRib),southEdge=abs(fract(southRib)-.5);
      base*=1.-southRoof*(1.-smoothstep(.18,.55,southWide))*(.30*smoothstep(.30-southWide,.36+southWide,southEdge)-.13*(1.-smoothstep(.05,.16+southWide,southEdge)));`:''}
    }`).join(''))
  mat.needsUpdate=true
 }
}
// 中国館（48群、P28）の軽い形は屋根が実物より約0.5m低く、正面の竹簡の列の頭が屋根から突き出て見えていた。軽い形の列だけ頭を下げる。
export function chinaFar(meshes){
 for(const m of meshes){
  if(m.name!=='P28 竹簡')continue
  const p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>12)p.setY(i,y-.62)}
  p.needsUpdate=true
 }
}
export function kuwaitFar(meshes,light,scene){
 const name='クウェート館の遠景の膜'
 if(meshes.some(m=>m.name===name))return
 const P=[],N=[],C=[]
 let venue=0
 for(const m of [...meshes]){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||!m.material.uniforms?.mapped?.value)continue
  let cut=0
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1])continue
   const t=[0,1,2].map(k=>[p.getX(I[i+k]),p.getY(I[i+k]),p.getZ(I[i+k])])
   if(!t.every(([x,y,z])=>{const u=x-99.2457,v=z-26.7774,d=-.304473*u+.952521*v,w=.952521*u+.304473*v;return y>-1&&d>0&&d<64&&Math.abs(w)<14.7}))continue
   const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
   const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)
   if(l<1e-6||Math.max(t[0][1],t[1][1],t[2][1])<.25)continue
   venue||=g.attributes.venue?.getX(I[i])||0
   I[i+1]=I[i+2]=I[i];cut++
  }
  if(cut)g.index.needsUpdate=true
 }
 const at0=kuwaitPoints(),J=kuwaitFaces(),tone=kuwaitToneOf()
 for(let i=0;i<J.length;i+=3){
  const t=[0,1,2].map(k=>[0,1,2].map(a=>at0[3*J[i+k]+a]/500+kuwaitAt[a]))
  const e=t[1].map((q,k)=>q-t[0][k]),f=t[2].map((q,k)=>q-t[0][k])
  const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
  if(Math.hypot(...n)<1e-6)continue
  for(const q of t){P.push(...q);N.push(...n);C.push(...kuwaitTones[tone[i/3]])}
 }
 // 55度より浅い折れは、なめらかにつなぐ。
 const at=new Map(),unit=i=>{const l=Math.hypot(N[i],N[i+1],N[i+2]);return [N[i]/l,N[i+1]/l,N[i+2]/l]},S=[]
 for(let i=0;i<P.length;i+=3){const k=P.slice(i,i+3).map(v=>Math.round(v*20)).join();at.has(k)?at.get(k).push(i):at.set(k,[i])}
 for(let i=0;i<P.length;i+=3){
  const a=unit(i),s=[0,0,0]
  for(const j of at.get(P.slice(i,i+3).map(v=>Math.round(v*20)).join())){const b=unit(j);if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.57)for(let k=0;k<3;k++)s[k]+=N[j+k]}
  const l=Math.hypot(...s)||1;S.push(s[0]/l,s[1]/l,s[2]/l)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(S,3));g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i))
 const mat=light.material(0,null,[1,1,1],true,true,52)
 if(mat.fragmentShader.includes(flat))mat.fragmentShader=mat.fragmentShader.replace(flat,flat+' n=normalize(toolNormal)*(dot(n,toolNormal)<0.?-1.:1.);')
 // 立った面と下面は、共通の外壁の映り込みで迷彩のようにまだらになる。近景の双翼（kuwait-wing.js）と同じ、むらの少ない膜の色と夜の灯りにする。
 const end='if(any(isnan(result))'
 if(mat.fragmentShader.includes(end))mat.fragmentShader=mat.fragmentShader.replace(end,`
    float farFoot=smoothstep(4.1,14.83,P.y),farDeep=dot(P.xz-vec2(99.24572,26.77737),vec2(-.304473,.952521));
    vec3 farSilk=base/vec3(.84,.825,.775)*mix(vec3(.69,.675,.626),vec3(.884,.879,.841),farFoot)*(.86+.095*abs(n.y)+.08*dot(n,sun));
    vec3 farNight=base/vec3(.84,.825,.775)*mix(vec3(.93,.82,.694),mix(vec3(.298,.684,1.05),vec3(.368,.427,.95),farFoot),smoothstep(22.,38.,farDeep));
    result=mix(result,mix(farSilk,farNight,max(night,after)),(1.-smoothstep(.12,.5,n.y))*.97);
    `+end)
 const m=new T.Mesh(g,mat);m.name=name;m.userData.group=52
 meshes.push(m);scene.add(m)
}
