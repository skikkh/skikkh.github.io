// 共通の手本「羽のような葉の広葉樹」。斜めに分かれる幹、枝先から放射状に出る2回羽状の葉が、水平な層になって並ぶ。
// 根拠: 公式VR 488・489（サウジアラビア館の前庭）の高精細。枝の分かれ方と葉の枚数は描画近似。種類は断定しない。
// 幹は会場の広葉樹の樹皮（canopy.js）の中間の色、葉は S34 のナツメヤシの若葉と同じ緑。
import * as T from './lib/three.module.min.js'
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
const add=(a,b,k=1)=>a.map((v,j)=>v+b[j]*k),norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// tall=高さ、fork=幹が分かれる高さ、spread=葉の広がりの半径、girth=幹の半径、limbs=太枝の数、tips=枝先の数。
// level 2=至近 1=近景 0=離れた所 -1=遠方
export function featherShape(seed,{tall,fork,spread,girth,limbs=4,tips=60,bark=[.46,.435,.40]},level){
  const r=random(seed),pos=[],nor=[],col=[],uv=[],index=[]
  const put=(p,n,c,u,v)=>{pos.push(...p);nor.push(...n);col.push(...c);uv.push(u,v);return pos.length/3-1}
  const tube=(line,a,b)=>{const S=[3,4,6,8][level+1],rings=line.map((p,i)=>{
    const d=norm(add(line[Math.min(i+1,line.length-1)],line[Math.max(0,i-1)],-1)),s=norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(d,s),w=a+(b-a)*i/(line.length-1)
    return Array.from({length:S},(_,j)=>{const g=j*6.283/S,n=add(s.map(v=>v*Math.cos(g)),t,Math.sin(g)),k=.86+.28*((j*37+i*17)%7)/7;return put(add(p,n,w),n,bark.map(v=>v*k),0,-1)})})
    for(let i=1;i<rings.length;i++)for(let j=0;j<S;j++){const A=rings[i-1][j],B=rings[i-1][(j+1)%S],C=rings[i][j],D=rings[i][(j+1)%S];index.push(A,C,B,B,C,D)}}
  // 幹→長さの違う太枝→小枝→枝先。枝先は小枝ごとに固まり、固まりの間が空く。
  const turn=r()*6.283,rise=tall-fork,knee=[(r()-.5)*.35,fork,(r()-.5)*.35],ends=[],subs=[]
  tube([[0,0,0],[knee[0]*.2+(r()-.5)*.12,fork*.5,knee[2]*.2+(r()-.5)*.12],knee],girth*1.2,girth*.95)
  for(let i=0;i<limbs;i++){
    const a=turn+i*6.283/limbs+(r()-.5)*.8,main=i===0,far=main?.16:.42+.16*r(),y=fork+rise*(main?.66:.22+.30*r()),h=[knee[0]+Math.cos(a)*spread*far,y,knee[2]+Math.sin(a)*spread*far]
    const bend=[(r()-.5)*.5,-.05*rise,(r()-.5)*.5],mid=add(knee.map((v,j)=>v*.5+h[j]*.5),bend,.7);tube([knee,mid,h],girth*(main?.8:.62),girth*.36)
    for(let k=0;k<3;k++){
      const b=a+(k-1)*1.25+(r()-.5)*.6,l=spread*(main?.40:.34)*(.75+.5*r()),q=[h[0]+Math.cos(b)*l,Math.min(tall-.35,h[1]+rise*(k===1?.05:.14)*(.4+1.4*r())+(main?.10*rise:0)),h[2]+Math.sin(b)*l]
      const lim=spread*.80/Math.max(spread*.80,Math.hypot(q[0],q[2]));q[0]*=lim;q[2]*=lim
      if(level>=0)tube([h,add(h.map((v,j)=>v*.5+q[j]*.5),[(r()-.5)*.25,.05,(r()-.5)*.25]),q],girth*.34,girth*.17);subs.push([q,b])
    }
  }
  for(let i=0;i<tips;i++){
    const [q,b]=subs[i%subs.length],a=b+(Math.floor(i/subs.length)-(tips/subs.length-1)/2)*1.15+(r()-.5)*.6,l=spread*(.12+.16*r())
    ends.push({e:[q[0]+Math.cos(a)*l,Math.min(tall-.15,q[1]+(.10+.55*r()-.28)*l*1.6),q[2]+Math.sin(a)*l],h:q,a})
  }
  for(const {e,h,a:out} of ends){
    if(level>=0)tube([h,e],girth*.16,girth*.06)
    const tilt=[(r()-.5)*.7,(r()-.5)*.7],count=[2,5,8,9][level+1],shade=.74+.40*(e[1]-fork)/rise
    for(let i=0;i<count;i++){
      const a=out+(i-(count-1)/2)*(level<0?1.7:5.2/count)+(r()-.5)*.35,c=[Math.cos(a),0,Math.sin(a)],s=[-c[2],0,c[0]],L=(level<0?.95:.50+.24*r())*spread/2.6,lift=.42-.34*r()+c[0]*tilt[0]+c[2]*tilt[1],drop=.45+.45*r()
      const at=t=>[e[0]+c[0]*L*t,e[1]+L*(lift*t-drop*t*t),e[2]+c[2]*L*t],tone=shade*(.84+.32*r()),green=[.27,.45,.205].map(v=>v*tone)
      const pairs=[2,3,6,9][level+1],fine=level===2?4:1
      for(let k=0;k<pairs;k++)for(const g of[-1,1]){
        // 1対ごとの小さな羽。至近だけ、さらに小葉に分ける。
        const t=(k+.6)/pairs,o=at(t),W=L*[.42,.36,.34,.33][level+1]*Math.sin(Math.PI*(.20+.68*t)),v=norm([s[0]*g+c[0]*.55,-.22,s[2]*g+c[2]*.55]),w=[.30,.17,.075,.046][level+1]*spread/2.6
        for(let m=0;m<fine;m++){
          const p=add(o,v,W*m/fine),z=add(o,v,W*(m+1.5)/fine*(fine>1?.87:.67)),x=w*(1-.5*m/fine)*(fine>1?1.0:1),n=[v[0]*.25,.9,v[2]*.25],k2=.88+.24*r(),q=green.map(y=>y*k2)
          index.push(put(add(p,c,-x*.5),n,q,-1,0),put(add(p,c,x*.9),n,q,1,0),put(z,n,q.map(y=>y*1.1),0,1))
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of[['position',pos,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(nor,v=>Math.round(127*Math.max(-1,Math.min(1,v)))),3,true))
  g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(col,v=>Math.round(255*Math.max(0,Math.min(1,v)))),3,true))
  g.setIndex(index);return g
}
// サウジアラビア館の前庭の2本。[X, Z, 高さ, 枝分かれの高さ, 葉の広がりの半径, 幹の半径, 太枝の数, 枝先の数]。床から測る。
// 位置は測量の木（grove.json）、高さと広がりは公式VR 488（1本目）と489（2本目）の画素から。
export const saudiFeathers=[[-73.172,-285.083,6.2,1.25,2.7,.11,5,115],[-81.082,-286.634,7.3,1.9,2.3,.11,4,105]]
export const featherTaken=(x,z)=>saudiFeathers.some(p=>Math.hypot(p[0]-x,p[1]-z)<.05)
export function featherGrove(scene,material,skyView,ground,mobile,list=saudiFeathers){
  const cut=mobile?[-1,13,60]:[6,26,100],m4=new T.Matrix4(),tint=new T.Color(1,1,1)
  const trees=list.map(([x,z,tall,fork,spread,girth,limbs,tips],i)=>{
    const mesh=[],y=ground(x,z)-.03
    const make=l=>{
      const m=new T.InstancedMesh(skyView(featherShape(5200+41*i,{tall,fork,spread,girth,limbs,tips},l-1)),material,1)
      m.setMatrixAt(0,m4.makeTranslation(x,y,z));m.setColorAt(0,tint);m.name='羽のような葉の木 '+(i+1)+['・遠方','・遠景','・近景','・至近'][l];m.matrixAutoUpdate=false;m.castShadow=true
      m.boundingSphere=new T.Sphere(new T.Vector3(x,y+tall/2,z),tall/2+spread+.6);scene.add(m);return mesh[l]=m
    }
    make(0);return {x,z,mesh,make}
  })
  return p=>{for(const {x,z,mesh,make} of trees){
    const d=Math.hypot(p.x-x,p.z-z),l=d<cut[0]?3:d<cut[1]?2:d<cut[2]?1:0
    if(!mesh[l])make(l)
    for(let k=0;k<4;k++)if(mesh[k])mesh[k].visible=k===l
  }}
}
