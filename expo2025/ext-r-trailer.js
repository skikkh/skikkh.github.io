// リングの下（柱19番と20番の間）に置かれた、緑色のトレーラー。公式ストアの売り場の脇に立つ。
// 位置と寸法は協会の360度実写 540、541、542、543 の4方向から解いた。同じ型の白い車体の側面写真（2023年の報道）で、窓、車輪、屋根の板を確かめた。
// 車体の会社名と売り場の表示、貼り紙はここでは描かない。扉の輪郭と床下は推定。
import * as T from './lib/three.module.min.js'
// 2台目は52番の柱のそばの屋外の売り場。621、622の2方向から位置と向きを解き、台の並びは621、622、689で読んだ。
// 3か所目からは36番、12番、19番、43番、46番、68番の柱のそばの売り場。631〜634、651〜654、556〜559、542・543、637〜640、589〜592で、台の縁を床へ下ろして位置を読んだ。
// 43番の木目の台の奥行きと、68番のテントの屋根の勾配は推定。
// 台の前面の絵、車体と幕の文字、そばの像、閉じた日傘、覆いの掛かった機器はここでは描かない。
const spots=[[-231.87,-222.03,44],[260.44,-187.71,326.1],
  [51.24,-319.92,99.1],[-295.29,-133.33,24.3],[-235.13,-219.26,43],[143.63,-286.46,117.3],[307.43,95.75,197.3],[197.90,-257.29,308.3]]
let X,Z,sn,cs
const stand=k=>{[X,Z]=spots[k];const turn=spots[k][2]*Math.PI/180;sn=Math.sin(turn);cs=Math.cos(turn)}
const long=2.15,wide=1.075,mid=1.48,up=.98,down=1.06,cap=.46
// u は北東の端の向き、v は中央の通路から遠い南東の向き。
const at=(u,y,v)=>[X+u*sn+v*cs,y,Z-u*cs+v*sn]
const block=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1],[u0,v0]].map(([u,v])=>{const p=at(u,0,v);return [p[0],p[2]]})
// 売り場の台。u0、u1、v0、v1。柱の間に置かれ、柱とは重ならない。
const counters=[[-4.65,-4.05,-1.53,-.27],[-4.65,-4.05,-.25,1.0],
  [-2.60,-1.66,-2.35,-1.77],[-1.64,-.70,-2.35,-1.77],[-.15,1.05,-2.35,-1.77],[1.70,2.90,-2.35,-1.77],[3.42,4.62,-2.40,-1.82],[4.64,5.84,-2.40,-1.82],
  [-2.31,-1.17,1.74,2.30],[-1.15,-.01,1.74,2.30],[.03,1.23,1.74,2.30],[1.25,2.45,1.74,2.30],[3.55,4.75,1.70,2.28],[4.77,5.97,1.70,2.28],[7.15,8.35,1.66,2.24]]
// ほかの売り場の台。43番だけは、木目の板の台2つと白い台1つ（高さ0.95m）。
const shops=[null,counters,
  [[-2.5,-1.92,-2.75,-1.52],[-2.5,-1.92,-1.45,-.22],[-2.5,-1.92,-.05,1.18],[-.5,.7,-3.17,-2.6],[.72,1.92,-3.17,-2.6],[-.65,.55,1.6,2.18]],
  [[-1.78,-.55,1.7,2.28],[-.4,.83,1.7,2.28],[.98,2.21,1.72,2.3],[-1.87,-1.29,-1.75,-.52],[-1.87,-1.29,-.4,.83],[1.9,2.48,-.55,.68],[1.9,2.48,-1.85,-.62]],
  [[-2.5,-1.3,-1.08,-.5],[-1.25,-.05,-1.2,-.62],[-3.12,-2.54,-.83,.4],[-3.12,-2.54,.45,1.68],[-2.5,-1.3,1.87,2.45],[-1.2,0,1.9,2.48]],
  [],[[4.33,4.91,-2.0,-.8]],[]]
const plain=[[3.63,4.23,.43,1.63,1],[4.05,4.65,-1.62,-.17,1],[3.67,4.95,-2.32,-1.72,0]]
const tent=[1.15,4.1,-3.85,-.85]
const poles=[tent[0]+.03,tent[1]-.03].flatMap(u=>[tent[2]+.03,tent[3]-.03].map(v=>[u,v]))
const towed=[0,1,5,7]
stand(0)
export const trailerWalls=[{points:block(-long,long,-wide,wide),h:2.4},{points:block(2.68,3.18,-.57,-.03),h:1.55}]
stand(1)
trailerWalls.push({points:block(-long,long,-wide,wide),h:2.4},...counters.map(q=>({points:block(...q),h:.86})))
for(let k=2;k<spots.length;k++){
  stand(k)
  if(k===5||k===7)trailerWalls.push({points:block(-long,long,-wide,wide),h:2.4})
  if(k===5)trailerWalls.push(...plain.map(q=>({points:block(...q.slice(0,4)),h:.95})))
  trailerWalls.push(...shops[k].map(q=>({points:block(...q),h:.86})))
  if(k===6)trailerWalls.push(...poles.map(([u,v])=>({points:block(u-.06,u+.06,v-.06,v+.06),h:2.9})))
}
export function ringTrailer(scene,light){
  const paint=light.material(5,null,[1,1,1],true)
  for(let k=0;k<spots.length;k++)trailer(scene,paint,k)
}
function trailer(scene,paint,k){
  stand(k)
  const P=[],C=[],I=[]
  const skin=[.57,.65,.62],dark=[.055,.055,.058],glass=[.70,.70,.66],tray=[.42,.36,.36]
  const vert=(p,c)=>{P.push(...p);C.push(...c);return P.length/3-1}
  const tri=(a,b,c,flip)=>flip?I.push(a,c,b):I.push(a,b,c)
  const quad=(q,c)=>{const s=q.map(p=>vert(p,c))[0];I.push(s,s+1,s+2,s,s+2,s+3)}
  const box=(u0,u1,y0,y1,v0,v1,c,lean=0)=>{
    const g=(u,y,v)=>at(u+(y===y0?lean:0),y,v)
    quad([g(u0,y0,v1),g(u1,y0,v1),g(u1,y1,v1),g(u0,y1,v1)],c);quad([g(u1,y0,v0),g(u0,y0,v0),g(u0,y1,v0),g(u1,y1,v0)],c)
    quad([g(u0,y0,v0),g(u0,y0,v1),g(u0,y1,v1),g(u0,y1,v0)],c);quad([g(u1,y0,v1),g(u1,y0,v0),g(u1,y1,v0),g(u1,y1,v1)],c)
    quad([g(u0,y1,v1),g(u1,y1,v1),g(u1,y1,v0),g(u0,y1,v0)],c);quad([g(u0,y0,v0),g(u1,y0,v0),g(u1,y0,v1),g(u0,y0,v1)],c)
  }
  if(towed.includes(k)){
  // 断面。上は丸く、下は角ばる。inset は端の丸みで内へ入る量。
  const edge=(a,inset=0)=>{
    const c=Math.cos(a),s=Math.sin(a),n=s>0?3.2:5,k=q=>Math.sign(q)*Math.abs(q)**(2/n)
    return [k(c)*(wide-inset),mid+k(s)*((s>0?up:down)-inset)]
  }
  const inset=u=>{const t=Math.max(0,(Math.abs(u)-long+cap)/cap);return cap*(1-Math.sqrt(Math.max(0,1-t*t)))}
  const hull=(us,off,c)=>{
    const m=44;let last
    for(const u of us){
      const row=[];for(let i=0;i<m;i++){const [v,y]=edge(2*Math.PI*i/m,inset(u)-off);row.push(vert(at(u,y,v),c))}
      if(last)for(let i=0;i<m;i++){const j=(i+1)%m;I.push(last[i],row[j],last[j],last[i],row[i],row[j])}
      last=row
    }
    return last
  }
  const bend=[0,.2,.4,.58,.74,.87,.96,1].map(t=>cap*Math.sin(t*Math.PI/2))
  const us=[...bend.map(t=>-long+cap-t).reverse(),...bend.map(t=>long-cap+t)]
  hull(us,0,skin)
  for(const e of [-1,1]){
    const s=P.length/3,m=44;vert(at(e*long,mid,0),skin)
    for(let i=0;i<m;i++){const [v,y]=edge(2*Math.PI*i/m,cap);vert(at(e*long,y,v),skin)}
    for(let i=0;i<m;i++)tri(s,s+1+i,s+1+(i+1)%m,e>0)
  }
  // 南西の端の近くの、車体の合わせ目。
  hull([-long+.36,-long+.385],.006,dark)
  // 側面に沿う薄い板。round は上の角の丸み。
  const side=(e,u0,u1,y0,y1,off,c,round=0)=>{
    const n=8;let last
    for(let i=0;i<=n;i++){
      const y=y0+(y1-y0)*i/n,h=y>mid?up:down,k=y>mid?3.2:5,v=e*(wide*(1-Math.abs((y-mid)/h)**k)**(1/k)+off)
      const near=Math.max(0,round-(y1-y)),far=Math.max(0,round-(y-y0)),r=Math.max(near,far),w=round-Math.sqrt(Math.max(0,round*round-r*r))
      const row=[vert(at(u0+w,y,v),c),vert(at(u1-w,y,v),c)]
      if(last){tri(last[0],last[1],row[1],e<0);tri(last[0],row[1],row[0],e<0)}
      last=row
    }
  }
  const window=(e,u0,u1,y0,y1)=>{
    side(e,u0-.03,u1+.03,y0-.03,y1+.03,.008,dark,.13);side(e,u0,u1,y0,y1,.014,glass,.10)
    for(const t of [.2,.5,.8])side(e,u0+(u1-u0)*t-.018,u0+(u1-u0)*t+.018,y1-.02,y1+.045,.022,dark)
  }
  window(1,-1.13,.45,1.45,2.0);window(-1,-.90,.72,1.45,2.0)
  // 扉の細い切れ目と取っ手。
  for(const [u0,u1,y0,y1]of [[.93,.945,.56,2.05],[1.545,1.56,.56,2.05],[.93,1.56,2.04,2.055],[.93,1.56,.55,.565]])side(-1,u0,u1,y0,y1,.004,[.12,.15,.145])
  side(-1,.99,1.07,1.10,1.22,.012,dark)
  // 南西の端の窓。
  const pane=(w,y0,y1,off,c,r)=>{
    const s=P.length/3,q=[];for(const [a,b,t]of [[-1,-1,180],[1,-1,270],[1,1,0],[-1,1,90]])for(let i=0;i<=4;i++){const g=(t+i*22.5)*Math.PI/180;q.push([a*(w-r)+r*Math.cos(g),(b<0?y0+r:y1-r)+r*Math.sin(g)])}
    vert(at(-long-off,(y0+y1)/2,0),c);for(const [v,y]of q)vert(at(-long-off,y,v),c)
    for(let i=0;i<q.length;i++)I.push(s,s+1+i,s+1+(i+1)%q.length)
  }
  pane(.63,1.42,2.0,.006,dark,.14);pane(.59,1.46,1.96,.012,glass,.11)
  // 屋根に沿って曲がる太陽光パネル4枚。軒より少し張り出す。
  for(let i=0;i<4;i++){
    const u0=-1.66+i*.86,u1=u0+.83,n=14,row=[[],[]]
    for(let j=0;j<=n;j++){
      const v=-.99+1.98*j/n,y=mid+up*(1-Math.abs(v/wide)**3.2)**(1/3.2)
      row[0].push([v,y+.018]);row[1].push([v,y+.042])
    }
    for(let j=0;j<n;j++){
      const [a,b]=[row[1][j],row[1][j+1]],[c,d]=[row[0][j],row[0][j+1]]
      quad([at(u0,a[1],a[0]),at(u0,b[1],b[0]),at(u1,b[1],b[0]),at(u1,a[1],a[0])],[.15,.14,.15])
      for(const u of [u0,u1]){const q=[c,d,b,a].map(k=>at(u,k[1],k[0]));quad(u===u1?q.reverse():q,tray)}
    }
    for(const j of [0,n]){const [k,l]=[row[0][j],row[1][j]],q=[at(u0,k[1],k[0]),at(u1,k[1],k[0]),at(u1,l[1],l[0]),at(u0,l[1],l[0])];quad(j?q:q.reverse(),tray)}
  }
  // 床下、車輪、四隅の支え、連結部。
  box(-1.75,1.75,.30,.44,-.64,.64,dark)
  const disc=(u,y,v,r,c,e)=>{const s=P.length/3,m=24;vert(at(u,y,v),c);for(let i=0;i<m;i++)vert(at(u+r*Math.cos(2*Math.PI*i/m),y+r*Math.sin(2*Math.PI*i/m),v),c);for(let i=0;i<m;i++)tri(s,s+1+i,s+1+(i+1)%m,e<0)}
  const drum=(u,y,v0,v1,r,c)=>{const [p,q]=v0<v1?[v0,v1]:[v1,v0];const m=24;for(let i=0;i<m;i++){const [a,b]=[i,i+1].map(k=>[u+r*Math.cos(2*Math.PI*k/m),y+r*Math.sin(2*Math.PI*k/m)]);quad([at(a[0],a[1],q),at(a[0],a[1],p),at(b[0],b[1],p),at(b[0],b[1],q)],c)}}
  for(const e of [-1,1]){
    // 車輪の上の丸い切り欠き。
    const s=P.length/3,m=14;const lip=y=>{const k=(mid-y)/down;return e*(wide*(1-Math.min(1,k)**5)**.2+.005)}
    vert(at(-.12,.50,lip(.50)),dark);for(let i=0;i<=m;i++){const g=Math.PI*i/m,y=.45+.27*Math.sin(g);vert(at(-.12+.41*Math.cos(g),y,lip(y)),dark)}
    for(let i=0;i<m;i++)tri(s,s+1+i,s+2+i,e<0)
    const v=e*(wide-.10);drum(-.12,.315,e*(wide-.30),v,.315,[.085,.085,.088]);disc(-.12,.315,v,.315,[.075,.075,.078],e);disc(-.12,.315,v+e*.004,.20,[.62,.63,.65],e)
    for(let i=0;i<5;i++){const g=2*Math.PI*(i+.5)/5;disc(-.12+.125*Math.cos(g),.315+.125*Math.sin(g),v+e*.008,.042,dark,e)}
    for(const u of [-1.7,1.7]){const w=Math.sign(u)*.24;box(u-.035,u+.035,.03,.32,e*.72-.03,e*.72+.03,[.62,.63,.65],w);box(u+w-.09,u+w+.09,0,.03,e*.72-.08,e*.72+.08,[.62,.63,.65])}
  }
  for(const v of [-.30,.24])box(1.85,2.50,.33,.40,v,v+.06,dark)
  box(2.38,2.62,.33,.42,-.24,.24,dark);box(2.50,2.56,.05,.75,-.03,.03,[.42,.43,.45])
  // 3台目と4台目の車体の尾灯。
  if(k===5||k===7)for(const v of [-.72,.72]){const e=P.length/3,m=20;vert(at(-long-.012,1.06,v),[.62,.05,.04]);for(let i=0;i<m;i++)vert(at(-long-.006,1.06+.085*Math.sin(2*Math.PI*i/m),v+.085*Math.cos(2*Math.PI*i/m)),[.45,.03,.03]);for(let i=0;i<m;i++)I.push(e,e+1+i,e+1+(i+1)%m)}
  }
  if(k===0){
    // 北東の端の前に立つ、濃い灰色の盤。
    box(2.68,3.18,.05,1.55,-.57,-.03,[.465,.48,.53]);box(2.70,3.16,0,.05,-.55,-.05,dark)
    box(2.66,2.675,.62,.63,-.56,-.04,dark);box(3.18,3.184,.62,.632,-.56,-.04,dark);box(3.18,3.186,1.36,1.41,-.40,-.34,[1.1,1.1,1.05]);box(3.18,3.186,1.36,1.41,-.31,-.25,[1.1,1.1,1.05])
  }else for(const [u0,u1,v0,v1]of shops[k]){
    // 白い板の台。茶色がかった金属の縁、少し張り出す天板、四隅の車輪。
    const body=[.86,.85,.83],rim=k>2?[.70,.69,.67]:[.40,.35,.31],e=.022
    box(u0+.012,u1-.012,.09,k>2?.77:.83,v0+.012,v1-.012,body)
    if(k>2){
      // 天板は浅い皿。縁の高さ約9cm、底は縁より6cm低い。
      for(const [v,q]of [[v0-.01,v0+.012],[v1-.012,v1+.01]])box(u0-.01,u1+.01,.77,.86,v,q,[.76,.75,.73])
      for(const [u,w]of [[u0-.01,u0+.012],[u1-.012,u1+.01]])box(u,w,.77,.86,v0+.012,v1-.012,[.76,.75,.73])
      box(u0+.012,u1-.012,.79,.80,v0+.012,v1-.012,[.84,.83,.81])
    }else box(u0-.01,u1+.01,.83,.86,v0-.01,v1+.01,rim);if(k<3)box(u0+.004,u1-.004,.8602,.8612,v0+.004,v1-.004,[.80,.79,.77])
    for(const [u,w]of [[u0,u0+e],[u1-e,u1]])for(const [v,q]of [[v0,v0+e],[v1-e,v1]])box(u,w,.075,.83,v,q,rim)
    for(const [v,q]of [[v0,v0+e],[v1-e,v1]])box(u0,u1,.075,.10,v,q,rim)
    for(const [u,w]of [[u0,u0+e],[u1-e,u1]])box(u,w,.075,.10,v0,v1,rim)
    for(const u of [u0+.07,u1-.07])for(const v of [v0+.07,v1-.07])box(u-.03,u+.03,0,.08,v-.018,v+.018,dark)
  }
  if(k===5)for(const [u0,u1,v0,v1,w]of plain){
    const c=w?[.80,.69,.56]:[.86,.85,.83]
    box(u0+.02,u1-.02,0,.05,v0+.02,v1-.02,dark);box(u0,u1,.05,.92,v0,v1,c);box(u0-.01,u1+.01,.923,.95,v0-.01,v1+.01,w?[.83,.72,.59]:[.82,.81,.79])
  }
  if(k===6){
    // 角3mの組み立てテント。四方の垂れ幕、四隅の柱、軒の内側で交わる細い骨。閉店時に掛ける側面の幕は付けない。
    const [u0,u1,v0,v1]=tent,cloth=[.88,.87,.86],steel=[.50,.50,.50],low=2.25,eave=2.97,top=3.45,cu=(u0+u1)/2,cv=(v0+v1)/2
    for(const v of [v0,v1-.012])box(u0,u1,low,eave,v,v+.012,cloth);for(const u of [u0,u1-.012])box(u,u+.012,low,eave,v0+.012,v1-.012,cloth)
    const ring=[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]
    for(let i=0;i<4;i++){const [a,b]=[ring[i],ring[(i+1)%4]];for(const f of [0,1]){const q=[[a[0],eave-f*.008,a[1]],[b[0],eave-f*.008,b[1]],[cu,top-f*.008,cv]].map(p=>vert(at(...p),cloth));tri(...q,!f)}}
    for(const [u,v]of poles){box(u-.02,u+.02,.02,eave-.02,v-.02,v+.02,steel);box(u-.05,u+.05,0,.02,v-.05,v+.05,steel)}
    const bar=(a,b)=>{const r=.011,d=b.map((x,i)=>x-a[i]),l=Math.hypot(d[0],d[2]),n=[-d[2]/l*r,0,d[0]/l*r],o=(p,s,t)=>at(p[0]+n[0]*s,p[1]+r*t,p[2]+n[2]*s);for(const [s,t,x,y]of [[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1]])quad([o(a,s,t),o(a,x,y),o(b,x,y),o(b,s,t)],steel)}
    for(let i=0;i<4;i++){
      const inn=p=>[p[0]+(p[0]<cu?.03:-.03),p[1]+(p[1]<cv?.03:-.03)],[a,b]=[inn(ring[i]),inn(ring[(i+1)%4])],m=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
      for(const [s,t]of [[0,.5],[.5,1]])for(const [y,z]of [[2.3,2.75],[2.75,2.3]]){const [p,q]=[m(s),m(t)];bar([p[0],y,p[1]],[q[0],z,q[1]])}
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals()
  g.computeBoundingSphere()
  const body=new T.Mesh(g,paint),lod=new T.LOD(),c=g.boundingSphere.center;body.name=k?'リングの下の屋外の売り場'+(k>1?k:''):'リングの下の緑のトレーラー'
  lod.position.copy(c);body.position.copy(c).negate();lod.addLevel(body,0);lod.addLevel(new T.Object3D(),k?220:1e4);scene.add(lod)
}
