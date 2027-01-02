// 共通の手本「ナツメヤシ」。葉の付け根が菱形に残る太い幹と、羽根形の葉の冠。
// 根拠: 公式VR 488・489（サウジアラビア館の前庭）の高精細。葉の枚数と曲がり方は描画近似。
// 色は、館の奥の既存のヤシ（saudi-visit.js。竣工写真から決めた値）が画面で見える赤:緑:青の比に合わせた。
// この材質は同じ数でも赤く出るので、画面の画素で測って数を直してある（幹 1.24:1:.9、葉 .81:1）。公式VR 488の比（幹1.24〜1.28、葉.81〜.85）とも合う。
import * as T from './lib/three.module.min.js'
const random=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
export const barkTone=[.73,.611,.478]
// trunk=幹の高さ、top=葉の一番高い所、spread=冠の半径、girth=幹の半径、fold=1なら葉が上へ束ねられた若い冠（m）。
// level 2=至近 1=近景 0=離れた所 -1=約110mより先。
export function palmShape(seed,{trunk,top,spread,girth,fold=0,leaves=34},level){
  const r=random(seed),pos=[],nor=[],col=[],uv=[],index=[]
  const put=(p,n,c,u,v)=>{pos.push(...p);nor.push(...n);col.push(...c);uv.push(u,v);return pos.length/3-1}
  const turn=r()*6.283,lean=.10+.10*r(),axis=y=>{const b=lean*(y/trunk)**2;return [b*Math.cos(turn),y,b*Math.sin(turn)]}
  // 幹。芯は暗く、上向きの葉の付け根がうろこのように重なる。上の3割は長い付け根が残って太る。
  const S=[4,8,10,14][level+1],gap=[trunk/2.99,.72,.45,.30][level+1],n=Math.ceil(trunk/gap),rings=[],thick=t=>girth*(1+.22*Math.exp(-9*t)+.30*Math.max(0,(t-.68)/.32)**1.2)
  for(let i=0;i<=n;i++){
    const y=Math.min(trunk,i*gap),t=y/trunk,c=axis(y),ring=[],w=thick(t)*(i===n?.55:level>0?.94:1)
    for(let j=0;j<S;j++){
      const g=j*6.283/S+turn,k=(level>0?.36:.60)*(.88+.24*r()),e=[Math.cos(g),0,Math.sin(g)]
      ring.push(put([c[0]+e[0]*w,y-.03*(i===0),c[2]+e[2]*w],e,barkTone.map(v=>v*k),0,-1))
    }
    rings.push(ring)
  }
  for(let i=1;i<rings.length;i++)for(let j=0;j<S;j++){const a=rings[i-1][j],b=rings[i-1][(j+1)%S],c=rings[i][j],d=rings[i][(j+1)%S];index.push(a,b,d,a,d,c)}
  if(level>=0){
    const row=[.30,.155,.115][level],around=[7,10,12][level]
    for(let i=0,y=.03;y<trunk-.05;i++,y+=row){
      const t=y/trunk,old=Math.max(0,(t-.55)/.45),w=thick(t)
      for(let j=0;j<around;j++){
        const g=(j+(i%2)*.5+(r()-.5)*.22)*6.283/around+turn,half=3.6/around*(1-.25*old),h=row*(1.35+.35*r())*(1+1.5*old),out=w*(1.10+.10*r()+.12*old),c=axis(y),d=axis(Math.min(trunk,y+h)),k=.80+.34*r()
        const q=(o,a,R,yy)=>[o[0]+Math.cos(a)*R,yy,o[2]+Math.sin(a)*R],N=(a,up)=>[Math.cos(a)*.9,up,Math.sin(a)*.9]
        const A=put(q(c,g-half,w*.95,y),N(g-half,-.1),barkTone.map(v=>v*k*.52),0,-1),B=put(q(c,g+half,w*.95,y),N(g+half,-.1),barkTone.map(v=>v*k*.52),0,-1)
        const C=put(q(d,g+half*.42,out,Math.min(trunk+.07,y+h)),N(g+half*.42,.35),barkTone.map(v=>v*k*1.06),0,-1),D=put(q(d,g-half*.42,out,Math.min(trunk+.07,y+h)),N(g-half*.42,.35),barkTone.map(v=>v*k*1.06),0,-1)
        index.push(A,C,B,A,D,C)
      }
    }
  }
  // 葉。中心の若い葉は立ち、外の葉ほど弓なりに垂れる。小葉は左右に開いて先が下がる。
  const crown=axis(trunk),count=level<0?Math.round(leaves*.6):leaves
  for(let i=0;i<count;i++){
    const f=(i+.5)/count,a=i*2.39996+turn+(r()-.5)*.3,c=Math.cos(a),s=Math.sin(a),rise=(top-trunk)*(1.06-1.34*f*(1-.62*fold))*(.92+.16*r()),reach=spread*(.30+.72*f**.55)*(1-.42*fold)*(.9+.2*r()),bow=(.30+.55*f)*(1-.6*fold)*spread*.36,twist=(r()-.5)*.5
    const at=t=>[crown[0]+c*(girth*.5+reach*t)-s*twist*t*t*.6,Math.min(top,trunk-.05+rise*t+bow*Math.sin(Math.PI*t)-.30*spread*f*t**3),crown[2]+s*(girth*.5+reach*t)+c*twist*t*t*.6]
    const tone=(.80+.34*r())*(1-.12*f),old=f>.86&&r()<.5,green=old?[.40,.50,.27]:[.255+.068*f,.39+.04*f,.18+.05*f],m=[3,6,9,12][level+1],w0=[.05,.032,.026,.024][level+1],line=[]
    for(let k=0;k<=m;k++)line.push(at(k/m))
    const side=[-s,0,c]
    // 葉の軸
    if(level>=0)for(let k=0;k<m;k++){
      const w=w0*(1-.85*k/m),v=w0*(1-.85*(k+1)/m),q=green.map(v=>v*tone*1.12)
      const A=put(line[k].map((x,j)=>x-side[j]*w),[side[0]*-.4,.9,side[2]*-.4],q,0,0),B=put(line[k].map((x,j)=>x+side[j]*w),[side[0]*.4,.9,side[2]*.4],q,0,0),C=put(line[k+1].map((x,j)=>x-side[j]*v),[side[0]*-.4,.9,side[2]*-.4],q,0,0),D=put(line[k+1].map((x,j)=>x+side[j]*v),[side[0]*.4,.9,side[2]*.4],q,0,0)
      index.push(A,B,D,A,D,C)
    }
    const pairs=[4,13,30,54][level+1],long=[.62,.50,.46,.44][level+1]*(spread/2.9),wide=[.20,.070,.030,.0165][level+1]
    for(let k=0;k<pairs;k++)for(const e of[-1,1]){
      const t=.13+.86*(k+.25+.4*r())/pairs,o=at(t),z=at(Math.min(1,t+.03)),d=z.map((x,j)=>x-o[j]),l=Math.hypot(...d)||1;d.forEach((x,j)=>d[j]=x/l)
      const L=long*(.35+.95*Math.sin(Math.PI*(.12+.80*t)))*(.85+.3*r()),up=.34*(1-f)-.22*f-.10*r(),fwd=.52+.34*t
      const v=[side[0]*e*.86+d[0]*fwd,up+d[1]*fwd,side[2]*e*.86+d[2]*fwd],lv=Math.hypot(...v);v.forEach((x,j)=>v[j]=x/lv)
      const k1=tone*(.80+.38*r()),q=green.map(x=>x*k1),nn=[-v[0]*.35*e,.82,-v[2]*.35*e]
      const A=put(o.map((x,j)=>x-d[j]*wide),nn,q,-1,0),B=put(o.map((x,j)=>x+d[j]*wide),nn,q,1,0),C=put([o[0]+v[0]*L,o[1]+v[1]*L-.16*L*(.4+f),o[2]+v[2]*L],nn,q.map(x=>x*1.12),0,1)
      index.push(A,B,C)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of[['position',pos,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(nor,v=>Math.round(127*Math.max(-1,Math.min(1,v)))),3,true))
  g.setAttribute('color',new T.Uint8BufferAttribute(Uint8Array.from(col,v=>Math.round(255*Math.max(0,Math.min(1,v)))),3,true))
  g.setIndex(index);return g
}
// サウジアラビア館の前庭の手前の6本。[X, Z, 幹の高さ, 葉の一番高い所, 冠の半径, 幹の半径, 束ね方, 葉の数]。床から測る。
// 位置は測量の木（grove.json）。公式VR 488（会場の方位=VRの方位+173.3度）と489（+182.2度）から見た幹の方位が、この6本と平均約2度、最大4.2度で合う。
// 高さは、2地点から見える物は写真の画素から出した値と測量の梢の間を取った。奥の3本は saudi-visit.js が近くで作る。
export const saudiPalms=[[-74.08,-286.08,6.7,9.3,2.9,.25,0,20],[-78.91,-290.55,6.1,8.1,2.7,.22,0,30],[-81.27,-285.43,7.4,9.2,2.6,.22,0,36],
 [-83.58,-285.62,6.4,8.2,2.5,.20,0,32],[-101.05,-281.51,4.9,6.7,2.3,.22,.7,18],[-104.55,-280.79,5.1,6.5,2.0,.17,0,26]]
// 一覧の広葉樹のうち外す木。(-80.41,-290.64) は2本目のヤシの葉を別の木と数えた物。
export const palmTaken=(x,z)=>saudiPalms.some(p=>Math.hypot(p[0]-x,p[1]-z)<.05)||Math.hypot(x+80.41,z+290.64)<.05
export function palmGrove(scene,material,skyView,ground,mobile,list=saudiPalms){
  const cut=mobile?[-1,14,70]:[6,28,110],m4=new T.Matrix4(),tint=new T.Color(1,1,1)
  const palms=list.map(([x,z,trunk,top,spread,girth,fold,leaves],i)=>{
    const mesh=[],y=ground(x,z)-.03
    const make=l=>{
      const m=new T.InstancedMesh(skyView(palmShape(4100+37*i,{trunk,top,spread,girth,fold,leaves},l-1)),material,1)
      m.setMatrixAt(0,m4.makeTranslation(x,y,z));m.setColorAt(0,tint);m.name='ナツメヤシ '+(i+1)+['・遠方','・遠景','・近景','・至近'][l];m.matrixAutoUpdate=false;m.castShadow=true
      m.boundingSphere=new T.Sphere(new T.Vector3(x,y+top/2,z),top/2+spread+.5);scene.add(m);return mesh[l]=m
    }
    make(0);return {x,z,mesh,make}
  })
  return p=>{for(const {x,z,mesh,make} of palms){
    const d=Math.hypot(p.x-x,p.z-z),l=d<cut[0]?3:d<cut[1]?2:d<cut[2]?1:0
    if(!mesh[l])make(l)
    for(let k=0;k<4;k++)if(mesh[k])mesh[k].visible=k===l
  }}
}
