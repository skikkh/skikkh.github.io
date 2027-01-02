// 共通の手本「低木」。根元から何本も立ち上がってしなう枝に、小さな葉が左右に付く。葉姿と本数は描画近似。
// 根拠: 協会の360度実写 360-0、363-2（森の縁の茂み）、864-0（植え床の角の株）。葉は細長く3〜5cmで、枝先に集まる。株の表面は細かく、奥は暗い。
import * as T from './lib/three.module.min.js'
// 半径1、高さ1。level 2=至近、1=近景、0=中景。面数は約3750、1150、170。
export function shrubTuft(level){
  let s=30211
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  const pos=[],color=[],uv=[],index=[],normal=[]
  const twigs=[12,24,34][level],leaves=[14,22,27][level],size=[.31,.125,.095][level]
  const put=(p,n,c,u,v)=>{pos.push(...p);normal.push(...n);color.push(...c);uv.push(u,v);return pos.length/3-1}
  for(let i=0;i<twigs;i++){
    const f=Math.sqrt((i+.35)/twigs),a=i*2.399963+.5*rand(),c=Math.cos(a),d=Math.sin(a)
    const r=.12+.74*f,h=(1-.58*f*f)*(.8+.24*rand()),sway=(rand()-.5)*.5
    const at=t=>{const o=r*t**1.35,q=sway*t*t*.4;return [c*o-d*q,h*(1.32*t-.32*t*t*t),d*o+c*q]}
    if(level){
      const w=.012,k=[]
      for(const t of [0,.5,.95]){const p=at(t),e=w*(1-.7*t),g=[.30,.235,.15];k.push(put([p[0]-d*e,p[1],p[2]+c*e],[0,1,0],g,0,-1),put([p[0]+d*e,p[1],p[2]-c*e],[0,1,0],g,0,-1))}
      index.push(k[0],k[1],k[3],k[0],k[3],k[2],k[2],k[3],k[5],k[2],k[5],k[4])
    }
    const fresh=rand()
    for(let j=0;j<leaves;j++){
      const t=Math.min(1,.2+.8*Math.sqrt((j+.6)/leaves)),p=at(t),side=j%2?1:-1,turn=a+side*(.75+.5*rand()),up=.15+.65*rand(),roll=(rand()-.5)*2.2,flat=Math.cos(roll),lift=Math.sin(roll)*(level?.62:.85)
      const l=size*(.7+.6*rand())*(1.1-.25*t),w=l*(level?.19+.08*rand():.36+.10*rand()),x=Math.cos(turn),z=Math.sin(turn),y=l*up
      // 高さは幅の約2倍に伸ばして使うので、葉の厚み方向は半分にしておく。
      const n=[c*.45*f+x*-.25,.84,d*.45*f+z*-.25],k=Math.hypot(...n);for(let e=0;e<3;e++)n[e]/=k
      const v=(.50+.52*t)*(.84+.3*rand()),tip=t*t*fresh,g=[(.275+.13*tip)*v,(.430+.13*tip)*v,(.185+.035*tip)*v]
      const m=[p[0]+x*l*.45,p[1]+y*.35,p[2]+z*l*.45]
      if(level===2){
        const o=[put(p,n,g.map(q=>q*.80),0,0)]
        for(const [q,u] of [[.30,.86],[.66,.80]])for(const e of [-1,1])o.push(put([p[0]+x*l*q-e*z*w*u*flat*-1,p[1]+y*(q*1.15-.72*q*q)+w*u*(.12-e*lift),p[2]+z*l*q-e*x*w*u*flat],n,g.map(v=>v*(e<0?.93:1.05)),e,q))
        o.push(put([p[0]+x*l,p[1]+y*.42,p[2]+z*l],n,g.map(q=>q*1.12),0,1))
        index.push(o[0],o[1],o[2],o[1],o[3],o[4],o[1],o[4],o[2],o[3],o[5],o[4])
        continue
      }
      const b=put(p,n,g.map(q=>q*.82),0,0),L=put([m[0]-z*w*flat,m[1]+w*(.12+lift),m[2]+x*w*flat],n,g,-1,.45),R=put([m[0]+z*w*flat,m[1]+w*(.12-lift),m[2]-x*w*flat],n,g,1,.45),e=put([p[0]+x*l,p[1]+y*.42,p[2]+z*l],n,g.map(q=>q*1.1),0,1)
      if(level)index.push(b,L,e,b,e,R);else index.push(L,R,e)
    }
  }
  let top=0,wide=0
  for(let i=0;i<pos.length;i+=3){top=Math.max(top,pos[i+1]);wide=Math.max(wide,Math.hypot(pos[i],pos[i+2]))}
  for(let i=0;i<pos.length;i+=3){pos[i]/=wide;pos[i+2]/=wide;pos[i+1]/=top}
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['color',color,3],['uv',uv,2],['normal',normal,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index)
  return g
}
