// 昇降口の前と渡り通路の柵。協会の360度実写 738-4、745-3（晴れ）、757-3・4（曇り）、766-3 から。
// 約1.05mの枠（上端1.155m、横材0.92m・0.68m・0.07m）を縦材2本の継ぎ目で並べ、上半分は斜めの針金を0.19m間隔、下は既存の菱網。
// 歩く側へ12cm離れて直径48mmの握り棒（高さ0.78m）、板を手すりと直角に立てた支柱、足元の座金。
import * as T from './lib/three.module.min.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
export const zinc=0xe0e3e4,plate=0xd4d8da,wire=0xc9cdcf,bolt=0x9da4a8
// 床の三角形（x,zの組）のどれかに乗っているか。
export function onFloor(tris){
  return (x,z)=>tris.some(([a,b,c])=>{
    const s=(p,q)=>(q.x-p.x)*(z-p.z)-(q.z-p.z)*(x-p.x),u=s(a,b),v=s(b,c),w=s(c,a)
    return u>=0&&v>=0&&w>=0||u<=0&&v<=0&&w<=0
  })
}
// quad(四隅,色,法線)。at(x,z,h) は床からの高さ h の点。
export function landingRails(quad,at,floor){
  const seen=[]
  const once=(x,z)=>!seen.some(p=>Math.hypot(p[0]-x,p[1]-z)<.35)&&!!seen.push([x,z])
  function rod(a,b,r,color,n=8){
    const d=b.clone().sub(a).normalize(),u=d.clone().cross(Math.abs(d.y)>.9?V(1,0,0):V(0,1,0)).normalize(),v=d.clone().cross(u)
    const p=Array.from({length:n},(_,i)=>{const t=(i+.5)*2*Math.PI/n;return u.clone().multiplyScalar(r*Math.cos(t)).addScaledVector(v,r*Math.sin(t))})
    for(let i=0;i<n;i++){
      const q=p[i],w=p[(i+1)%n]
      quad([a.clone().add(q),b.clone().add(q),b.clone().add(w),a.clone().add(w)],color,q.clone().add(w).normalize())
    }
  }
  // 中心 m、手すりに沿う t、直角の n の向きの直方体（底面は省く）。
  function block(m,t,n,w,h,d,color){
    const y=V(0,1,0),p=(i,j,k)=>m.clone().addScaledVector(t,i*w/2).addScaledVector(y,j*h/2).addScaledVector(n,k*d/2)
    quad([p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],color,y)
    for(const s of [-1,1]){
      quad([p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1)],color,t.clone().multiplyScalar(s))
      quad([p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s)],color,n.clone().multiplyScalar(s))
    }
  }
  return function run(points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],L=Math.hypot(u-x,v-z)
      if(L<.05)continue
      const t=V((u-x)/L,0,(v-z)/L),side=[-1,1].map(s=>[.35,.7].filter(d=>[.25,.5,.75].some(f=>floor(x+(u-x)*f-s*t.z*d,z+(v-z)*f+s*t.x*d))).length)
      const n=V(-t.z,0,t.x).multiplyScalar(side[0]>side[1]?-1:1)
      const spot=(d,h,off=0)=>at(x+t.x*d,z+t.z*d,h).addScaledVector(n,off)
      for(const [h,r] of [[1.155,.0145],[.92,.012],[.68,.0135],[.07,.013]])rod(spot(0,h),spot(L,h),r,zinc,6)
      rod(spot(0,.78,.12),spot(L,.78,.12),.024,zinc,10)
      const count=Math.max(1,Math.round(L/1.05)),waves=Math.max(1,Math.round(L/.19)),w=L/waves
      for(let k=0;k<waves;k++){
        rod(spot(k*w,1.145),spot((k+1)*w,.68),.0024,wire,3)
        rod(spot((k+1)*w,1.145),spot(k*w,.68),.0024,wire,3)
      }
      for(let k=0;k<=count;k++){
        const d=L*k/count,p=spot(d,0)
        if(!once(p.x,p.z))continue
        for(const q of [-.022,.022])rod(spot(d+q,.01),spot(d+q,1.155),.0135,zinc,6)
        block(spot(d,.383,.075),t,n,.014,.75,.075,plate)
        block(spot(d,.755,.115),t,n,.020,.022,.030,plate)
        for(const h of [.20,.66])block(spot(d,h,.026),t,n,.085,.040,.022,plate)
        block(spot(d,.008,.075),t,n,.13,.016,.17,plate)
        for(const a of [-.045,.045])for(const b of [.02,.135])block(spot(d+a,.022,b),t,n,.018,.014,.018,bolt)
      }
    }
  }
}
// 登り通路と高い歩廊の板。752-2、834-1（曇り）と 846-3（夕日）を照らし、桃色の偏りを除いて灰色の床へそろえる。
// 屋根の下の渡り通路も、757-3・766-3（曇り）と 738-4（晴れの日陰）で灰色。茶色は木組みの照り返しだけ。
export function weatheredDeck(scene){
  scene.traverse(m=>{
    if(m.name!=='大屋根リング・登り通路の板面')return
    const s=m.material.fragmentShader,a='vec3(1.069,1.041,1.126)',b='vec3(.884,.822,.729)'
    if(!s.includes(a)||!s.includes(b))throw Error('登り通路の板の色を再照合してください')
    m.material.fragmentShader=s.replace(a,'vec3(1.032,1.062,1.069)').replace(b,'vec3(.930,.905,.880)')
  })
}
