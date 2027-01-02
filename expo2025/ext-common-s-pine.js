// 共通の手本「松」。曲がった幹から枝が段ごとに輪になって出て、枝先と小枝に針葉の房が付く。枝の間は空が透ける。
// 根拠: 公式VR 885-0・885-2（トイレ棟の南の広場）の高精細の切り出し。下の枝は反って垂れ、上の枝ほど立つ。枝の本数と向きは描画近似で、樹種の同定ではない。
import * as T from './lib/three.module.min.js'
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
// 枝組み。単位はm。[点の列, 根元の太さ, 先の太さ] と、房の [位置, 向き, 長さ]。
// low は枝が出始める高さの割合。小さいほど下枝が残り、枝も混む。
export function pineFrame(seed,top,low=.27){
  const r=random(seed),limbs=[],tufts=[],turn=r()*6.283,bend=.16+.22*r()
  // 幹。下の3分の1で弓なりに曲がり、上はまっすぐ立つ。
  const trunk=y=>{const t=y/top,b=bend*Math.sin(Math.min(1,t*2.1)*Math.PI)*top*.16;return [b*Math.cos(turn)+.05*Math.sin(y*1.3),y,b*Math.sin(turn)+.05*Math.cos(y*1.1)]}
  const girth=y=>.012+(.0125*top)*(1-y/top)**.85
  const line=[];for(let y=-.05;y<top;y+=.16)line.push(trunk(y));line.push(trunk(top))
  limbs.push([line,girth(0),.010,1])
  const norm=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)}
  // 房は小枝の先で上へ反り、短くまとまって開く。
  const tuft=(p,d,l)=>{const q=norm(d);tufts.push([p,norm([q[0],q[1]+.62,q[2]]),l*.72])}
  tuft(trunk(top),[0,1,0],.26)
  let spin=r()*6.283
  for(let y=top*low;y<top-.25;y+=top*(.074+.020*r())*(low<.2?.78:1)){
    const t=(y/top-low)/(1-low),n=t>.85?3:4+Math.floor(r()*1.4);spin+=.8+r()
    for(let i=0;i<n;i++){
      if(r()<.14)continue
      const a=spin+i*6.283/n+(r()-.5)*.6,c=Math.cos(a),s=Math.sin(a)
      const rise=.10+.85*t+.25*r(),sag=(1-t)*.42*r(),reach=low<.2?.42+.62*Math.sin(Math.PI*(.20+.66*t)):.16+.98*(1-t)**.8,l=Math.min(top*.28,reach*top*.26*(.72+.45*r()),(top*1.02-y)/(rise+.30))
      const o=trunk(y+(r()-.5)*.12),at=k=>[o[0]+c*l*k,o[1]+l*(rise*k-sag*k*k*1.4+.30*k**3),o[2]+s*l*k]
      const wave=r()*6.283,P=[];for(let k=0;k<=5;k++){const q=at(k/5);q[1]+=l*.035*Math.sin(k*2.1+wave);q[0]-=s*l*.05*Math.sin(k*1.7+wave);q[2]+=c*l*.05*Math.sin(k*1.7+wave);P.push(q)}
      limbs.push([P,Math.max(.009,girth(y)*.40),.006,0])
      const m=Math.max(4,Math.round(l/.15))
      for(let j=0;j<m;j++){
        const k=.30+.70*(j+.3*r())/m,p=at(Math.min(1,k)),q=at(Math.min(1,k)-.05),side=j%2?1:-1,g=a+side*(.45+.45*r()),e=l*(.18+.22*r())*(1.25-.6*k)
        const w=[Math.cos(g)*e,e*(.25+.55*r()),Math.sin(g)*e],z=p.map((v,x)=>v+w[x])
        limbs.push([[p,z],.006,.004,0])
        tuft(z,w,.17+.07*r())
        if(e>.20)tuft(p.map((v,x)=>v+w[x]*.62),[w[0]+(r()-.5)*e,w[1]+e*.3,w[2]+(r()-.5)*e],.13+.05*r())
        if(r()<.55)tuft(p,[p[0]-q[0]+(r()-.5)*.03,p[1]-q[1]+.02,p[2]-q[2]+(r()-.5)*.03],.12+.05*r())
      }
      const p=at(1),q=at(.9);tuft(p,p.map((v,x)=>v-q[x]),.22+.06*r())
    }
  }
  return {limbs,tufts}
}
// level 2=至近（針葉を1本ずつ）、1=近景、0=離れた所。離れるほど針葉を減らして幅を広げ、画素より細くなって枯れ木に見えるのを防ぐ。高さ1にそろえて返す。
// far=true は約200mより先の形。房を2枚の細い三角にまとめ、枝は幹だけにする。細い針葉どうしの陰が消えて明るく浮くので、色を下げる。
export function pineShape(seed,top,level,low,far=false){
  const {limbs,tufts}=pineFrame(seed,top,low),r=random(seed+77),pos=[],nor=[],col=[],uv=[],index=[]
  const put=(p,n,c,u,v)=>{pos.push(p[0]/top,p[1]/top,p[2]/top);nor.push(...n);col.push(...c);uv.push(u,v);return pos.length/3-1}
  for(const [P,w0,w1,main] of limbs){
    if(far?!main:!level&&!main&&w0<.0065)continue
    const S=far?3:main?(level?9:5):level?(w0>.012?5:3):3,step=far?12:!level&&main?4:1,rings=[]
    for(let i=0;i<P.length;i+=step){if(i+step>=P.length)i=P.length-1
      const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],t=i/(P.length-1),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);d.forEach((v,x)=>d[x]=v/l)
      const u=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,-d[0]/d[1],0],lu=Math.hypot(...u);u.forEach((v,x)=>u[x]=v/lu)
      const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],w=(w0+(w1-w0)*t)*(main&&i<3?1.18-.06*i:1),ring=[]
      for(let j=0;j<S;j++){
        const g=(j+(main&&i%2?.5:0))*6.283/S,n=u.map((q,x)=>q*Math.cos(g)+v[x]*Math.sin(g))
        // うろこ状の樹皮。下は灰茶で割れ目が暗く、上と枝はわずかに茶に寄る。日の出前の 884〜886 と、日の当たる 42 のどちらでも、幹と枝は灰茶で、赤みは目立たない。
        const y=P[i][1]/top,red=Math.min(1,y*1.7),k=main?(.60+.62*r()):(.62+.26*r()),W=w*(main&&level?.95+.10*r():1)
        ring.push(put(P[i].map((q,x)=>q+n[x]*W),n,[(.80+.02*red)*k,(.745-.02*red)*k,(.70-.05*red)*k],0,-1))
      }
      rings.push(ring)
    }
    for(let i=1;i<rings.length;i++)for(let j=0;j<S;j++){const a=rings[i-1][j],b=rings[i-1][(j+1)%S],c=rings[i][j],d=rings[i][(j+1)%S];index.push(a,b,d,a,d,c)}
  }
  const N=far?2:[5,12,26][level]
  const skip=far?Math.ceil(tufts.length/2000):1
  for(const [p,d,l] of tufts.filter((_,i)=>i%skip===0)){
    const u=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0],lu=Math.hypot(...u);u.forEach((v,x)=>u[x]=v/lu)
    const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],tone=.80+.38*r(),old=r()<.18?1:0
    for(let i=0;i<N;i++){
      const back=level?i/N:.8*i/N,g=i*2.39996+r(),open=.40+.95*back+.20*r(),L=(.150+.055*r())*(level?1:1.15)*(low<.2?1.3:1)*(l/.12)**.5*(far?1.15:1),w=far?.052*skip:[.030,.0098,.0042][level]
      const o=p.map((q,x)=>q-d[x]*l*(back*.95-.12)),e=d.map((q,x)=>q*Math.cos(open)+(u[x]*Math.cos(g)+v[x]*Math.sin(g))*Math.sin(open))
      const s=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],ls=Math.hypot(...s)||1,k=tone*(.72+.4*r())*(1-.38*back)*(far?0.8:1)
      const c=old?[.55*k,.52*k,.27*k]:[.405*k,.525*k,.285*k],n=[e[0]*.5+d[0]*.3,.45+e[1]*.4,e[2]*.5+d[2]*.3]
      const A=put(o.map((q,x)=>q-s[x]/ls*w),n,c,-1,0),B=put(o.map((q,x)=>q+s[x]/ls*w),n,c,1,0),C=put(o.map((q,x)=>q+e[x]*L),n,c.map(q=>q*1.15),0,1)
      index.push(A,B,C)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  // 向きと色は1バイトずつで持つ（葉の色は1を超えない）。
  g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(nor,v=>Math.round(127*Math.max(-1,Math.min(1,v)))),3,true))
  g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(col,v=>Math.round(255*Math.max(0,Math.min(1,v)))),3,true))
  g.setIndex(index)
  return g
}
