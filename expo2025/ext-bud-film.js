// 太陽のつぼみの花びら。空気でふくらんだ膜なので、実測の点を通る滑らかな曲面にする。
// 根拠はKOMPASの竣工写真（海側と床の上から）。外側と両脇は角のない円錐に見え、内側だけが骨に沿って平ら。
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
export function budFilm(kit,points,film,color,kind,steps=5,swell=.6,tip=.0){
  const same=new Map(),id=points.map((p,i)=>{const k=p.map(v=>v.toFixed(3)).join();if(!same.has(k))same.set(k,i);return same.get(k)})
  const floor=Math.min(...points.map(p=>p[1]))
  // 尖端は面が一点に集まるので、そこからはまっすぐ出す。ふくらませると隣の面と重なって段になる。
  const tris=[];for(let i=0;i<film.length;i+=3){const t=[id[film[i]],id[film[i+1]],id[film[i+2]]];if(new Set(t).size===3)tris.push(t)}
  const normal=tris.map(t=>unit(cross(sub(points[t[1]],points[t[0]]),sub(points[t[2]],points[t[0]]))))
  // 外側と両脇は一続き。内向きに傾いた骨の側は別の面として折り目を残す。
  const outer=normal.map(n=>n[1]>.04),around=new Map()
  tris.forEach((t,i)=>t.forEach((a,k)=>{
    const e=sub(points[t[(k+1)%3]],points[a]),f=sub(points[t[(k+2)%3]],points[a]),angle=Math.acos(Math.max(-1,Math.min(1,dot(unit(e),unit(f)))))
    if(!around.has(a))around.set(a,[]);around.get(a).push([i,angle])
  }))
  const at=(i,a)=>unit(around.get(a).reduce((s,[j,w])=>outer[i]===outer[j]&&(outer[i]?dot(normal[i],normal[j])>-.3:dot(normal[i],normal[j])>.9)?s.map((v,k)=>v+normal[j][k]*w):s,[0,0,0]))
  // 折り目と膜の端は直線のまま。滑らかな辺だけをふくらませ、隣の面とすき間を作らない。
  const sides=new Map(),name=(a,b)=>a<b?a+'_'+b:b+'_'+a
  tris.forEach((t,i)=>t.forEach((a,k)=>{const b=t[(k+1)%3],n=name(a,b);if(!sides.has(n))sides.set(n,[]);sides.get(n).push(i)}))
  const soft=(a,b)=>{const s=sides.get(name(a,b));return s.length===2&&outer[s[0]]&&outer[s[1]]}
  const P=[],F=[],seen=new Map()
  const put=(p,group)=>{const k=group+p.map(v=>v.toFixed(4)).join();if(!seen.has(k)){seen.set(k,P.length);P.push(p)}return seen.get(k)}
  tris.forEach((t,i)=>{
    const V=t.map(a=>points[a])
    // 辺の曲がり方は両側の面で同じ値にする。面ごとに決めると、稜線が裂けて奥の暗がりが見える。
    const edge=(a,b)=>{
      const flat=V[a].map((v,k)=>(2*v+V[b][k])/3);if(!soft(t[a],t[b]))return flat
      const [i0,i1]=sides.get(name(t[a],t[b])),p=at(i0,t[a]),q=at(i1,t[a]),m=unit(p.map((v,k)=>v+q[k])),d=dot(sub(V[b],V[a]),m)*(V[a][1]-floor>5?swell*tip:swell)/3
      return flat.map((v,k)=>v-d*m[k])
    }
    const b210=edge(0,1),b120=edge(1,0),b021=edge(1,2),b012=edge(2,1),b102=edge(2,0),b201=edge(0,2)
    const mid=[0,1,2].map(k=>{const E=(b210[k]+b120[k]+b021[k]+b012[k]+b102[k]+b201[k])/6,M=(V[0][k]+V[1][k]+V[2][k])/3;return E+(E-M)/2})
    const point=(u,v,w)=>[0,1,2].map(k=>V[0][k]*u**3+V[1][k]*v**3+V[2][k]*w**3+3*(b210[k]*u*u*v+b120[k]*u*v*v+b201[k]*u*u*w+b021[k]*v*v*w+b102[k]*u*w*w+b012[k]*v*w*w)+6*mid[k]*u*v*w)
    // 外側は一続きの面として番号を付け、光が滑らかに回るようにする。内側も同じ数に割り、継ぎ目に針穴を作らない。
    const own=outer[i]?'o_':'i'+i+'_',g=(a,b)=>put(point((steps-a-b)/steps,a/steps,b/steps),own)
    for(let a=0;a<steps;a++)for(let b=0;b<steps-a;b++){F.push(g(a,b),g(a+1,b),g(a,b+1));if(a+b<steps-1)F.push(g(a+1,b),g(a+1,b+1),g(a,b+1))}
  })
  kit.surface(P,F,color,kind)
}
// 壁の雨だれは面の向きから横の位置を決めるため、曲面では黒い縦筋になる。写真の膜は白く、筋も汚れも無い。
export function cleanFilm(material){
  // 面ごとの向きでなく、作った曲面の向きで光を当てる。
  for(const [a,b] of [['if((kind==9||kind==10','if((kind==5||kind==9||kind==10'],['base=weathered(base,n,P,dist,sampleGrit);','base*=1.;'],['base*=.89+tile*.237;','base*=.985+tile*.03;']]){
    if(!material.fragmentShader.includes(a))throw Error('つぼみの膜の材質')
    material.fragmentShader=material.fragmentShader.replace(a,b)
  }
}
