// 屋上の植え床の縁。円の上に一直線でなく、場所ごとに角で折れて通路へ張り出す。
// 協会の360度実写 729、754、773、774、784、785 を真上から見た図にして、誘導帯から縁までの幅を読んだ。
// 降り口の中央の値は点群の支柱の山（roof-links.js の元の柵の線）。
// [原点x, z, 外向きの角度, 床の高さ, [右への距離m, 円（半径314.6m）から通路側への張り出しm]...]。同じ距離が続く所が角。
const stops=[
  [190.920773,199.733012,.827123,12.455,[-28,0],[-27.5,.08],[-24.2,1.3],[-22.2,1.5],[-17,1.6],[-8.1,1.35],[-4.8,.38],[8,.34],[13,0]],
  [-265.412641,75.707113,2.857684,12.495,[-13,0],[-8,.38],[4.4,.38],[4.4,1.18],[8.5,1.42],[12,1.52],[24,1.6],[28.8,1.6],[32.8,1.45],[36.8,1.1],[40.8,.35],[41.8,0]],
  [55.060289,-270.436303,-1.36318,11.555,[-13,0],[-8.7,.1],[-8.7,.65],[-6,.95],[-1,1.2],[4,1.3],[7.6,1.3],[13.6,.95],[17.6,.55],[21.6,0]],
  [-239.020074,-138.00884,-2.624277,12.495,[-13,0],[-8,.38],[8,.38],[13,0],[23.02,0],[23.02,.62],[26.5,1.05],[30.1,1.3],[34.1,1.25],[38.1,1],[42.1,.65],[46,0]]
]
// ほかの8か所は、元の3Dの手すりが描いていたふくらみ（方位0.8度ごと）のまま、柵の奥の床板を土と草に替える。
// 733、736、776、777、792、795、800 の真上から見た図でも、なだらかな同じ形。[方位の始め, 床の高さ, 端から端までの高さの差, 張り出し...]。
const bulges=[
  [92.8,12.46,0.0,[0,0.11,1.17,1.89,2.22,2.21,1.83,1.03,0]],
  [112.6,12.46,0.0,[0,0.22,1.3,1.96,2.23,2.17,1.74,0.93,0]],
  [146.4,12.48,0.0,[0,0.14,0.79,1.12,1.36,1.41,1.36,1.15,0.82,0.32,0]],
  [181.4,12.48,0.0,[0,0.16,0.81,1.26,1.48,1.49,1.34,0.95,0]],
  [208.9,12.48,0.0,[0,0.39,0.98,1.31,1.4,1.3,0.95,0]],
  [227.0,12.48,0.0,[0,0.25,0.93,1.49,1.94,2.26,2.47,2.55,2.54,2.43,2.2,1.85,1.39,0.81,0]],
  [276.9,12.52,0.0,[0,0.59,1.08,1.41,1.59,1.62,1.53,1.3,0.91,0],[277.48,.47,284.06,.48]],
  [333.9,11.93,-0.14,[0,0.78,1.27,1.62,1.84,1.91,1.89,1.72,1.42,0.99,0],[334.3,.55,342.01,.47]]
]
// 高い歩廊へ上る斜路6か所の下。低い手すりは斜路の内側に沿って下の端まで続き、植え床は途中で終わって、その先は板の床。
// 734、735、750、787、792、800 の360度実写。北東は測量に残る縁の線、ほかの線は3Dの斜路の内側の縁から約45cm。174度付近は形をそろえた推定。
// path: [方位, 半径], bed: 植え床の方位, dig: 植え床の [方位, 円から通路側への張り出し]
const ramp=(y,fall,bed,path,dig)=>({bed,path,floor:a=>y+fall*(a-bed[0]),line:dig,y,fall})
export const underRails=[
  ramp(12.07,.0145,[43.2,48.3],[[37.2,311.65],[38,312.1],[39,312.8],[40,313.35],[41,313.6],[43.2,313.5],[43.9,313.34],[45,313.18],[45.6,313.2],[46.2,313.35],[46.7,313.6],[47.3,313.94],[48.2,314.45]],[[43.2,1.1],[43.9,1.26],[45,1.42],[45.6,1.4],[46.2,1.25],[46.7,1],[47.3,.66],[48.2,.15],[48.3,0]]),
  ramp(12.46,0,[104.3,105.7],[[104.3,314.5],[105,314.45],[106,314.2],[107,313.85],[108,313.2],[109,312.65],[110,311.9],[110.9,311.4]],[[104.3,.1],[105,.15],[105.7,.32]]),
  ramp(12.46,0,[154.4,155.8],[[154.35,314.87],[154.82,314.85],[155.15,314.64],[155.5,314.38],[156,314.0],[156.5,313.65],[157,313.35],[158,312.75],[159,312.05],[159.8,311.45]],[[155.18,0],[155.5,.22],[155.8,.45]]),
  ramp(12.46,0,[175.6,178.7],[[171.2,311.45],[172,311.85],[173,312.45],[174,313.05],[175,313.6],[176,314.2],[176.8,314.6],[178.7,314.9]],[[175.6,.65],[176,.4],[176.6,.1],[178.6,0]]),
  ramp(12.46,0,[0,0],[[197.4,311.35],[198,311.45],[199,311.95],[200,312.4],[201,312.95],[202,313.45],[203,313.9],[204,314.4],[205.2,314.85]],[]),
  ramp(12.46,0,[241.3,242.2],[[241.3,314.9],[242.2,314.4],[243,313.95],[244,313.35],[245,312.85],[246,312.35],[247,311.85],[248.2,311.35]],[[241.3,0],[242.2,.22]]),
  ramp(12.13,-.02,[322.4,322.4],[[322.4,314.5],[322.8,314],[323.4,313.4],[324,312.7],[324.7,312.05]],[])
]
// 斜路の下で低い手すりの奥へ入らないようにする。斜路の上を歩く人（床が高い）は止めない。
function underBlock(x,z,eye){
  const r=Math.hypot(x,z);if(r<311||r>315)return false
  const a=(Math.atan2(x,-z)*180/Math.PI+360)%360
  for(const {path:p,floor} of underRails)if(a>p[0][0]&&a<p.at(-1)[0]&&eye<floor(a)+2.0)for(let i=1;i<p.length;i++)if(a<=p[i][0])return r>p[i-1][1]+(p[i][1]-p[i-1][1])*(a-p[i-1][0])/(p[i][0]-p[i-1][0])-.21
  return false
}
// 南東だけは、エレベーターへの渡り廊下がここから出る。
const gaps=[[-1.55,1.35]]
export const edgeR=314.6
const turn=Math.PI*2,wrap=a=>a-turn*Math.round(a/turn)
// 折れ線の点 [原点からの角度, 張り出し]。角度は会場の中心から見た向き。
export const bedEdges=stops.map(([x,z,a,y,...line],i)=>{
  const c=Math.cos(a),s=Math.sin(a),mid=Math.atan2(z,x)
  const at=v=>{const u=Math.sqrt(edgeR*edgeR-(v+z*c-x*s)**2)-x*c-z*s;return wrap(Math.atan2(z+u*s+v*c,x+u*c-v*s)-mid)}
  return {mid,y,line:line.map(([v,d])=>[at(v),d]),gap:gaps[i]?.map(at)}
}).concat(bulges.map(([a,y,fall,d,corner])=>{
  const rad=Math.PI/180,half=(d.length-1)*.4,mid=wrap((a+half-90)*rad),line=d.map((v,i)=>[(i*.8-half)*rad,v])
  // 764の実写と測量の網: ここの両端は斜めでなく直角に折れる
  if(corner){const [s,p,t,q]=corner,at=v=>(v-a-half)*rad;line.splice(0,1,[at(s-.1),0],[at(s),0],[at(s),p]);line.splice(-1,1,[at(t),q],[at(t),0],[at(t+.1),0])}
  // 93度は、始まりの0.7度がエレベーターへの通路の入口にかかる。そこには土も株も置かず、人も止めない。
  return {mid,y,fall:fall/(half*2*rad),line,gap:a===92.8?[line[0][0]-1,(93.47-a-half)*rad]:undefined}
}),underRails.filter(e=>e.line.length).map(({y,fall,line})=>{
  const rad=Math.PI/180,a=line[0][0],m=(a+line.at(-1)[0])/2
  return {mid:wrap((m-90)*rad),y:y+fall*(m-a),fall:fall/rad,line:line.map(([p,v])=>[(p-m)*rad,v])}
}))
const floorAt=(e,q)=>e.y+(e.fall??0)*q
const open=(e,q)=>e.gap&&q>e.gap[0]&&q<e.gap[1]
export function edgeSpan(x,z){
  const t=Math.atan2(z,x)
  for(const e of bedEdges){const q=wrap(t-e.mid);if(q>=e.line[0][0]&&q<=e.line.at(-1)[0])return [e,q]}
}
export function edgeInset(e,q){
  for(let i=1;i<e.line.length;i++){const [a,d]=e.line[i-1],[b,f]=e.line[i];if(q<=b&&b>a)return d+(f-d)*Math.max(0,q-a)/(b-a)}
  return 0
}
// 円の縁の線分を、張り出した線へ移す。約1mごとと折れ点で分け、角では中心へ向かう短い線を足す。
const turned=new Set()
export function bendEdge(a,b){
  const e=[a,a.clone().lerp(b,.5),b].map(v=>edgeSpan(v.x,v.z)).find(v=>v)?.[0];if(!e)return [[a,b]]
  // 直角の段。測量の線にも約30cmの折れがあるので、角の位置をそろえ、段は下の1回だけ描く。
  const step=e.line.filter((v,i)=>i&&v[0]-e.line[i-1][0]<1e-9&&Math.abs(v[1]-e.line[i-1][1])>.05).map(v=>v[0])
  const snap=v=>{const g=wrap(Math.atan2(v.z,v.x)-e.mid);return step.find(k=>Math.abs(k-g)<.0015)??g}
  const corner=k=>{
    const t=e.mid+k,near=d=>a.clone().set((edgeR-d)*Math.cos(t),a.y,(edgeR-d)*Math.sin(t))
    if(!step.includes(k)||turned.has(t))return []
    turned.add(t);return [[near(edgeInset(e,k-1e-7)),near(edgeInset(e,k+1e-7))]]
  }
  const p=snap(a),q=snap(b);if(p===q&&step.includes(p))return corner(p)
  const lo=Math.min(p,q),hi=Math.max(p,q)
  const first=e.line[0][0],last=e.line.at(-1)[0],cuts=[[lo,0],[hi,1]]
  for(let i=1,n=Math.ceil((hi-lo)*edgeR/1.09);i<n;i++)cuts.push([lo+(hi-lo)*i/n,0])
  for(const [k] of e.line)if(k>lo+1e-6&&k<hi-1e-6)cuts.push([k,0])
  cuts.sort((s,t)=>s[0]-t[0])
  const put=(k,d)=>{const f=(k-p)/(q-p||1),v=a.clone().lerp(b,f),r=Math.hypot(v.x,v.z),g=r+(edgeR-r)*Math.min(1,d/.3)-d;v.x*=g/r;v.z*=g/r;return v}
  const side=(k,s)=>k<=first||k>=last?0:edgeInset(e,k+s*1e-7),out=[]
  for(let i=1;i<cuts.length;i++){
    const s=cuts[i-1][0],t=cuts[i][0];if(t-s<1e-6)continue
    const d=side(s,-1),f=side(s,1)
    // 角の線は、角ごとに1回だけ描く。
    if(Math.abs(d-f)>.05)out.push(...corner(s))
    out.push([put(s,f),put(t,side(t,-1))])
  }
  return out.concat(corner(hi))
}
// 縁の手前から柵の外まで。歩く人が植え床に入らないようにする。
export function edgeBlock(x,z,eye){
  if(underBlock(x,z,eye))return true
  const r=Math.hypot(x,z);if(r<311.7||r>315)return false
  const m=edgeSpan(x,z);if(!m)return false
  const d=edgeInset(...m)
  return !open(...m)&&d>.03&&r>edgeR-d-.21
}
// 張り出した分の植え床。土の面と、20cm格子の株の位置。
export function edgeSoil(e,add){
  // 元の床板は柵の奥で約10cm高くなっている。土はその上に載せる。
  const row=q=>{
    const t=q+e.mid,d=edgeInset(e,q),p=(r,h)=>[r*Math.cos(t),floorAt(e,q)+h,r*Math.sin(t)]
    return [p(edgeR-d+.12,.125),p(314.95,.115),p(315.45,.215)]
  }
  for(let i=1;i<e.line.length;i++){
    const a=e.line[i-1][0],b=e.line[i][0],n=Math.ceil((b-a)*edgeR/.4)
    for(let k=0;k<n;k++){
      if(open(e,a+(b-a)*(k+.5)/n))continue
      const s=row(a+(b-a)*k/n+1e-7),t=row(a+(b-a)*(k+1)/n-1e-7)
      for(let j=0;j<2;j++)add(s[j],s[j+1],t[j+1],t[j])
    }
  }
}
export function edgePlants(add){
  for(const e of bedEdges){
    const a=e.line[0][0],b=e.line.at(-1)[0],seen=new Set()
    for(let q=a;q<b;q+=.0003)for(let r=311.9;r<315.1;r+=.1){
      const i=Math.round(r*Math.cos(q+e.mid)*5),j=Math.round(r*Math.sin(q+e.mid)*5),k=i+'/'+j
      if(seen.has(k))continue
      seen.add(k)
      const x=i*.2,z=j*.2,g=Math.hypot(x,z),m=wrap(Math.atan2(z,x)-e.mid)
      if(m<=a||m>=b||open(e,m)||g<edgeR-edgeInset(e,m)+.36||g>314.95)continue
      add(i,j,floorAt(e,m)+.115)
    }
  }
}
