// 西ゲート施設 東棟2（W55）前の日よけと長椅子。協会360度実写 West-46（963-2・3）と
// West-47（964-2・3）の柱を二地点から交会した。黒い角柱1本が約3.1m角の幕を4枚支え、
// 全体で約6.2m角になる。寸法と高さは963-2・3、964-2・3の幕の頂点、腕の付け根、柱頭から求めた。u は壁の長手、w は壁面から広場への距離。
// [u, w, 台座と長椅子の向き(度), 椅子の配置]
export const masts=[
  [-7.46,27.08,0,'卍'],[-7.28,20.45,0,'卍'],[-7.22,13.41,0,'卍'],[-7.33,6.31,0,'壁側'],
  [.15,20.38,0,'平行'],[.19,13.32,0,'平行'],[.23,6.46,0,'平行'],
  [8.14,12.65,0,'平行'],
  [14.6,12.74,0,'卍'],[14.48,5.88,0,'卍'],
  [20.74,5.59,0,'両脇'],
  // 交会の値は26.81。隣の幕へ約0.17m食い込むので、実写どおり縁が接する位置まで誤差の範囲で寄せた。
  [26.99,4.17,0,'囲み']
]
const SPAN=3.1,HALF=SPAN/2,REACH=1.57
const EDGE=2.4,CROWN=2.72,HUB=2.08,TOP=2.82
const steel=0x1d1e22,cloth=0xe9e4dc,under=0xcdc4b8,wood=0xb39a84,woodDark=0x9c8571,ballast=0x1a1b1e
export function shades(kit,pos){
  // d は室内向きが正なので、広場側の距離は符号を反転する。
  const P=(u,w,y)=>{const [x,z]=pos(u,-w);return [x,y,z]}
  const at=(u,w)=>pos(u,-w)
  function bar(a,b,r=.02,n=4,kind='骨'){kit.pipe(P(...a),P(...b),r,steel,kind,n)}
  function canopy(u,w){
    // 四隅から頂部の換気蓋へ上がる浅い四角錐。辺の中央は張りで少し上がり、縁に短い垂れが付く。
    const ring=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
    const eave=ring.map(([a,b])=>P(u+a*HALF,w+b*HALF,EDGE+(a&&b?0:.035)))
    const mid=ring.map(([a,b])=>P(u+a*HALF*.5,w+b*HALF*.5,EDGE+(CROWN-EDGE)*(a&&b?.47:.53)))
    const top=ring.map(([a,b])=>P(u+a*.2,w+b*.2,CROWN-.045))
    const up=[],down=[]
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      for(const [p,q] of [[0,8],[8,16]]){
        up.push(p+i,q+i,p+j,p+j,q+i,q+j)
        down.push(p+i,p+j,q+i,p+j,q+j,q+i)
      }
    }
    // 局所座標の向きにかかわらず上面が上を向くよう、最初の面の法線で並びを決める。
    const flip=normalY(eave[0],mid[0],eave[1])<0
    kit.surface([...eave,...mid,...top],flip?down:up,cloth,'幕')
    const low=v=>[v[0],v[1]-.012,v[2]]
    kit.surface([...eave.map(low),...mid.map(low),...top.map(low)],flip?up:down,under,'幕裏')
    // 頂部の換気蓋。下の幕から約5cm浮く。
    const cap=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(u+a*.29,w+b*.29,CROWN-.02))
    const peak=P(u,w,CROWN+.07)
    for(const [list,tint,kind] of [[[0,1,4,1,2,4,2,3,4,3,0,4],cloth,'幕'],[[1,0,4,2,1,4,3,2,4,0,3,4],under,'幕裏']]){
      const right=normalY(cap[0],cap[1],peak)>0
      kit.surface([...cap,peak],(kind==='幕')===right?list:list.map((v,i,a)=>a[i-i%3+[1,0,2][i%3]]),tint,kind)
    }
    for(let i=0;i<8;i++){
      const a=eave[i],b=eave[(i+1)%8],v=[a,b,[b[0],b[1]-.045,b[2]],[a[0],a[1]-.045,a[2]]]
      kit.surface(v,[0,1,2,0,2,3],cloth,'幕');kit.surface(v,[1,0,2,2,0,3],under,'幕裏')
    }
    // 低い節から隅と辺へ開く8本の骨と、途中で骨を受ける短い支え。
    const core=[u,w,HUB]
    bar([u,w,HUB-.06],[u,w,HUB+.09],.055,8);bar([u,w,HUB],[u,w,CROWN-.06],.021,8)
    for(const [a,b] of ring){
      const tip=[u+a*(HALF-.04),w+b*(HALF-.04),EDGE-.03+(a&&b?0:.03)]
      // 骨は幕の折れに沿って約3cm下を通す。直線にすると中ほどが幕の上へ抜ける。
      const knee=[u+a*HALF*.5,w+b*HALF*.5,EDGE+(CROWN-EDGE)*(a&&b?.47:.53)-.034]
      bar([u+a*.1,w+b*.1,CROWN-.075],knee,.0135);bar(knee,tip,.0135)
      bar(core,knee,.016)
    }
  }
  function bench(u,w,angle,len=1.8,deep=.42,color=wood){
    // 座面は2枚の板。脚は細い角鋼を門形に曲げたもの。
    const c=Math.cos(angle),s=Math.sin(angle),Q=(a,b)=>[u+a*c-b*s,w+a*s+b*c]
    for(const k of [-1,1]){
      const m=k*(deep/4+.004)
      kit.strip(at(...Q(-len/2,m)),at(...Q(len/2,m)),.395,.45,deep/2-.008,k<0?color:woodDark,'木')
    }
    for(const e of [-len/2+.11,len/2-.11]){
      const a=Q(e,-deep/2+.03),b=Q(e,deep/2-.03)
      for(const q of [a,b])kit.strip(at(q[0]-.018*c,q[1]-.018*s),at(q[0]+.018*c,q[1]+.018*s),0,.395,.02,steel,'骨')
      for(const y of [.012,.383])kit.strip(at(...a),at(...b),y-.011,y+.011,.036,steel,'骨')
    }
    kit.collide(at(...Q(-len/2,0)),at(...Q(len/2,0)),deep)
  }
  function stool(u,w,angle){
    const c=Math.cos(angle),s=Math.sin(angle),Q=(a,b)=>[u+a*c-b*s,w+a*s+b*c]
    kit.strip(at(...Q(-.21,0)),at(...Q(.21,0)),.405,.44,.34,0x55483f,'木')
    for(const e of [-.2,.2]){
      for(const f of [-.15,.15])kit.pipe(P(...Q(e,f),.01),P(...Q(e,f),.405),.009,0x6d6a67,'骨',6)
      kit.pipe(P(...Q(e,-.15),.012),P(...Q(e,.15),.012),.009,0x6d6a67,'骨',6)
    }
    kit.collide(at(...Q(-.2,0)),at(...Q(.2,0)),.32)
  }
  for(const [u,w,turn,plan] of masts){
    // 台座は低い黒い重しを4分割で並べたもの。柱と重しは通れない。
    for(const a of [-1,1])for(const b of [-1,1]){
      kit.strip(at(u+a*.285-.27,w+b*.285),at(u+a*.285+.27,w+b*.285),.035,.255,.54,ballast,'骨')
      kit.strip(at(u+a*.285-.2,w+b*.285),at(u+a*.285+.2,w+b*.285),0,.035,.4,0x0f1012,'骨')
    }
    kit.collide(at(u-.55,w),at(u+.55,w),1.1)
    kit.strip(at(u-.065,w),at(u+.065,w),.05,TOP,.13,steel,'骨')
    kit.strip(at(u-.1,w),at(u+.1,w),.255,.3,.2,steel,'骨')
    kit.strip(at(u-.095,w),at(u+.095,w),HUB-.1,HUB+.12,.19,steel,'骨')
    kit.strip(at(u-.085,w),at(u+.085,w),TOP-.09,TOP+.03,.17,steel,'骨')
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=u+a*REACH,y=w+b*REACH
      canopy(x,y)
      // 柱の襟から節へ伸びる太い片持ち材と、柱頭からの吊り材。
      bar([u,w,HUB+.02],[x,y,HUB],.034,8)
      bar([u,w,TOP-.03],[u+a*REACH*.46,w+b*REACH*.46,EDGE+.12],.018)
      bar([u+a*REACH*.46,w+b*REACH*.46,EDGE+.12],[x,y,HUB+.06],.018)
    }
    const q=Math.PI/2,base=turn*Math.PI/180
    if(plan==='卍'){
      // 台座の四辺を1台ずつずらして囲む。
      for(let i=0;i<4;i++){
        const t=base+i*q,c=Math.cos(t),s=Math.sin(t)
        bench(u+.42*c+.93*s,w+.42*s-.93*c,t)
      }
    }else if(plan==='平行'){
      for(const k of [-1,1]){bench(u,w+k*.86,base);stool(u+k*1.42,w-.42*k,base+q)}
    }else if(plan==='両脇'){
      for(const k of [-1,1])bench(u+k*1.12,w-.35,base+q)
    }else if(plan==='囲み'){
      for(const k of [-1,1]){bench(u,w+k*.92,base);bench(u+k*1.36,w,base+q,1.2)}
    }else{
      bench(u,w-.9,base);bench(u-1.2,w,base+q)
    }
  }
}
function normalY(a,b,c){
  // (b-a)×(c-a) の y 成分。
  return (b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
}
export const shadeFinishes={
  幕:`
    float weave=texture2D(grain,P.xz*1.9).r;
    base*=.985+.03*weave;
    gloss=.03;`,
  // 幕裏は日中に透けた光で明るく、夜は下からの照り返しだけになる。
  幕裏:`
    float through=(1.-max(night,after))*(1.-.6*dusk);
    base*=.93+.05*texture2D(grain,P.xz*1.9).r;
    base*=1.+.34*through;
    gloss=.02;`,
  骨:`
    base*=.93+.1*sampleGrit.r;
    gloss=.2;`,
  木:`
    float fibre=texture2D(grain,vec2(dot(P.xz,vec2(.83,.55))*.35,dot(P.xz,vec2(-.55,.83))*6.1+P.y*4.)).g;
    base*=.83+.34*fibre;
    gloss=.05;`
}
