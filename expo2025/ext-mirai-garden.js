// 三菱未来館（46-9）の前庭。大阪市の2025年の空中写真（1画素約0.4m）で、まっすぐに区切られた芝4面と明るいコンクリートの通路を読んだ。
// 元の3Dは植え床の測量値の断片だけで、輪郭の崩れた土と草の塊になっていた。
// 芝の質感の描き方は bed-interior.js の turfLawns に合わせる。半地下のくぼみ、橋、手すり、点字ブロックには触れない。
const N=40
const sides=p=>{
  const s=p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-u*z},0)
  if(s<0)p=[...p].reverse()
  return p.map(([x,z],i)=>{
    const [a,b]=p[(i+1)%p.length],l=Math.hypot(a-x,b-z),u=(z-b)/l,v=(a-x)/l
    return [u,v,u*x+v*z]
  })
}
const lawns=[
  [[502.1,-31.5],[527.4,-34.5],[527.6,-28.8],[504.9,-25.7]],
  [[534.1,-35.5],[543.1,-36.6],[548.7,-31.6],[534.3,-30]],
  [[507.5,-21.9],[520.6,-24.1],[514.2,-11.4]],
  [[534.3,-25.7],[552.8,-27.75],[586.3,-1.6],[582.5,4],[578.8,4.6]]
].map(sides)
const paths=[
  [[496.3,-30.5],[501.9,-31.2],[519.6,-2.1],[525.6,-4.8],[520.9,9.4]],
  [[503.3,-25.5],[548.7,-31.6],[553.4,-27.8],[506.4,-21.7]],
  [[527.4,-34.7],[534.1,-35.7],[534.4,-19],[527.6,-19]]
].map(sides)
const inside=(list,x,z,e=0)=>list.some(p=>p.every(([u,v,k])=>u*x+v*z>=k-e))
const own=(x,z)=>inside(lawns,x,z,.15)||inside(paths,x,z,.15)
// 芝と通路の中の測量値の断片は、盛り土の立体を作る前に床へ戻し、抽選済みの草株も外す。
export function miraiBeds(cells){
  for(const t of cells.values()){
    if(t.shadowOnly||t.x<488||t.x>588||t.z<-40||t.z>10)continue
    let any=false
    for(let i=0;i<N*N;i++)if(own(t.x+i%N/5+.1,t.z+Math.floor(i/N)/5+.1)){
      any=true
      if(t.data[4*i])(t.interior??=new Uint8Array(N*N))[i]=2
      t.data[4*i+2]=0
      if(t.grass)t.grass[i]=0
    }
    if(!any)continue
    const limit=t.bankLimit
    t.bankLimit=rows=>{
      if(limit)rows=limit(rows)
      const keep=[]
      for(let i=0;i<rows.length;i+=9)if(!own(rows[i],rows[i+2]))for(let j=0;j<9;j++)keep.push(rows[i+j])
      return keep.length===rows.length?rows:new Float32Array(keep)
    }
  }
}
export function miraiGarden(plaza){
  const tag='float lambert=sat(dot(n,sun));',source=plaza.fragmentShader
  if(source.includes('float miraiLawn=')||!source.includes(tag)||!source.includes('vec2 soilWidth='))return
  const f=v=>v.toFixed(5),area=p=>p.map(([u,v,k])=>`dot(P.xz,vec2(${f(u)},${f(v)}))-(${f(k)})`).reduce((a,b)=>`min(${a},${b})`)
  const any=list=>list.map(area).reduce((a,b)=>`max(${a},${b})`)
  plaza.fragmentShader=source.replace(tag,`
    if(P.x>495.&&P.x<587.&&P.z> -38.&&P.z<10.&&abs(P.y)<.004){
      float miraiWidth=clamp(.54*length(soilWidth),.018,.21);
      float miraiPath=smoothstep(-miraiWidth,miraiWidth,${any(paths)});
      float miraiLawn=smoothstep(-miraiWidth,miraiWidth,${any(lawns)});
      // 通路は骨材の見えない明るいコンクリート。
      base=mix(base,vec3(.518,.516,.519)*(1.+.10*(sampleGrit.r-.466)),miraiPath);
      float miraiPile=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
// 庭の芝。空中写真（2025年）と wood.jp の夏の写真（P1199928・P1056325）では一面の緑、秋の公式360度（154）では砂地が出る。
      // 会場の植栽は夏の緑でそろえるので緑を主にし、縁と踏み跡だけ砂地を残す。むらの位置は推定。
      float miraiDeep=${any(lawns)};
      float miraiPatch=.62*textureLod(grass,P.xz*.031,3.).g+.38*textureLod(grass,P.zx*.117+.37,2.).g-.379;
      float miraiTurf=smoothstep(-.10,.16,miraiPatch*1.7+.09*min(miraiDeep,3.)+.10)*(.92+.6*miraiPile);
      // 公式ストアとの間の帯は、空中写真では濃い緑の芝。
      miraiTurf=mix(miraiTurf,clamp(.75+1.2*miraiPatch,0.,1.),smoothstep(546.,556.,P.x));
      vec3 miraiSoil=vec3(.440,.392,.326)*(1.+.42*(sampleGrit.r-.466)+.25*miraiPatch);
      vec3 miraiGrass=vec3(.215,.275,.130)*(1.+.62*miraiPile+.22*(sampleGrit.r-.466));
      base=mix(base,mix(miraiSoil,miraiGrass,clamp(miraiTurf,0.,.95)),miraiLawn);
      vitrified*=1.-max(miraiPath,miraiLawn);
    }
    `+tag)
  plaza.needsUpdate=true
}
