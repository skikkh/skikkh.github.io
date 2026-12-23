// 西ゲート施設 東棟2（W55）の両脇を閉じる黒い塀、門扉、入隅のアンテナ柱。
// 協会360度実写 West-46（963-2・3）と West-47（964-2・3）の角を二地点から交会。u は壁の長手、w は広場側への距離。
// 塀の内側は関係者の区域なので、形も通路も作らず通行を止める。
const navy=0x2a2d35,frame=0x202228,plain=0x1b1c20,pole=0x2b2c2f,grey=0x8f9290
// 右の塀。下の壁の端から、west-shabon.js の芝生側の塀の角（点群の実測）まで。門扉は閉じた姿。
export const rightRun={from:[23.86,.06],to:[37.98,-1.2],high:2.1}
// 左の塀。翼棟の先端の角から広場側へ壁と直角に約7m出て、既存の自販機列の裏へ折れる。
// 折れ点、門扉の両端、柱、翼棟側の端の6点を二地点から交会し、u=-14.3±0.17 に並ぶことを確認した。
export const leftRun={from:[-14.28,25.28],to:[-14.35,18.02],high:2.0,posts:[2.61,4.2,5.79]}
// 折れ点から先は自販機列と平行に裏を通る。964-2 では列の上に塀の上端が続いて見える。
// 列の左端はトラックで隠れるため、既存の列の端で終える。
export const tailRun={from:[-27.3,32.2],to:[-14.28,25.28],high:2.0,kind:'黒板'}
// アンテナを囲む平らな黒いパネル塀。
export const cage=[[-14.24,18.2],[-11.04,18.03],[-10.97,13.08],[-14.24,13]]
export const aerials=[[-12.1,17.08,8.7],[-12.1,14.44,8.6]]
export function yard(kit,pos){
  const at=(u,w)=>pos(u,-w),P=(u,w,y)=>{const [x,z]=pos(u,-w);return [x,y,z]}
  function run({from,to,high,posts,kind='横リブ'},gates){
    const du=to[0]-from[0],dw=to[1]-from[1],len=Math.hypot(du,dw),c=du/len,s=dw/len
    // t は塀に沿う距離、o は広場側への出。
    const Q=(t,o=0)=>[from[0]+c*t-s*o,from[1]+s*t+c*o]
    const strip=(a,b,o,y0,y1,d,col,kind)=>kit.strip(at(...Q(a,o)),at(...Q(b,o)),y0,y1,d,col,kind)
    const cuts=[0,...gates.flat(),len]
    for(let i=0;i<cuts.length;i+=2){
      const a=cuts[i],b=cuts[i+1]
      if(b-a<.05)continue
      strip(a,b,0,.045,high,.032,navy,kind)
      strip(a,b,0,high-.004,high+.026,.06,frame,'骨')
      strip(a,b,0,.015,.05,.045,frame,'骨')
      const n=Math.max(1,Math.round((b-a)/1.98))
      const at=posts?[a,...posts.filter(t=>t>a+.1&&t<b-.1),b]:Array.from({length:n+1},(_,k)=>a+(b-a)*k/n)
      for(const t of at)strip(t-.03,t+.03,posts?.02:-.045,0,high-.01,.06,frame,'骨')
    }
    for(const [a,b] of gates){
      // 枠と中桟だけが濃い門扉。取っ手は右寄り。
      strip(a+.05,b-.05,.004,.06,high-.03,.026,navy,'横リブ')
      for(const [p,q] of [[a,a+.06],[b-.06,b]])strip(p,q,.018,.03,high+.01,.06,frame,'骨')
      for(const [p,q] of [[.03,.1],[.93,1.0],[high-.08,high+.01]])strip(a,b,.018,p,q,.05,frame,'骨')
      const h=Q(b-.12,.075)
      strip(b-.16,b-.08,.05,.9,1.08,.02,grey,'骨')
      kit.pipe(P(...h,1.01),P(...Q(b-.25,.075),1.01),.011,grey,'骨',8)
    }
    kit.collide(at(...from),at(...to),.09)
    return Q
  }
  run(rightRun,[[11.85,12.85]])
  run(leftRun,[[.77,1.8]])
  run(tailRun,[])
  // 翼棟の角とアンテナの囲い。
  for(const [a,b,high,col,kind] of [
    [cage[0],cage[1],1.8,plain,'黒板'],[cage[1],cage[2],1.8,plain,'黒板'],[cage[2],cage[3],1.8,plain,'黒板']]){
    kit.strip(at(...a),at(...b),.02,high,.036,col,kind)
    kit.strip(at(...a),at(...b),high-.004,high+.02,.052,frame,'骨')
    kit.collide(at(...a),at(...b),.09)
    const n=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.92))
    for(let k=0;k<=n;k++){
      const u=a[0]+(b[0]-a[0])*k/n,w=a[1]+(b[1]-a[1])*k/n
      kit.pipe(P(u,w,0),P(u,w,high),.022,frame,'骨',6)
    }
  }
  for(const [u,w,top] of aerials){
    // 角形のアンテナ3面、途中の小型無線機、太い配管の束。機種と銘板は未確認。
    kit.pipe(P(u,w,0),P(u,w,top-.1),.09,pole,'骨',12)
    for(const [a,r] of [[.13,.028],[-.12,.022]])kit.pipe(P(u+a,w+.06,.1),P(u+a,w+.06,top-1.75),r,0x37393c,'骨',7)
    for(let i=0;i<3;i++){
      const t=.5+i*Math.PI*2/3,c=Math.cos(t),s=Math.sin(t),q=(r,k)=>[u+c*r-s*k,w+s*r+c*k]
      kit.strip(at(...q(.36,-.15)),at(...q(.36,.15)),top-1.5,top,.17,0x35373a,'骨')
      for(const y of [top-1.3,top-.25])kit.pipe(P(u,w,y),P(...q(.3,0),y),.024,pole,'骨',6)
    }
    for(const y of [top-2.55,top-3.35]){
      kit.strip(at(u-.36,w-.02),at(u-.16,w-.02),y-.3,y+.3,.13,0x3c3e41,'骨')
      kit.pipe(P(u-.2,w,y),P(u,w,y),.02,pole,'骨',6)
    }
  }
}
export const yardFinishes={
  // 約5cm間隔の横リブ。遠くでは平均の濃さへ戻し、縞の干渉を防ぐ。
  横リブ:`
    float rib=fract(P.y/.052);
    float wide=fwidth(P.y/.052);
    float line=(1.-smoothstep(.0,.16,min(rib,1.-rib)))*(1.-smoothstep(.22,.62,wide));
    base*=.96+.05*sampleGrit.r;
    base*=1.+.13*(rib-.5)*(1.-smoothstep(.22,.62,wide))-.5*line;
    gloss=.17;`,
  黒板:`
    base*=.95+.08*sampleGrit.g;
    gloss=.11;`
}
