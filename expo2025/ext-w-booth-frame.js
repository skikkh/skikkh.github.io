// トイレ5の個室の細部。TOTO（トートー）の納入事例2584（2025年春、昼）と、建築映像 rYwmpEQDfbc（昼、別のカメラ）で確かめた。
// 角と間仕切りの位置に立つH形の柱、上の梁、柱脚の板、開いた個室の中、図記号と英字、水栓の下の溝蓋、壁の案内図。
import * as T from './lib/three.module.min.js'
import {man,woman,heads,icons} from './ext-w-white-details.js'
// 戸の脇の板が、向かって左にある棟（写真か映像で確かめた物は 8・10・13・14。4は同じ向きの10に合わせた推定）。ほかは右。
const leftPanel=[4,8,10,13,14]
const pale=0xe9e2da,steel=0x85888a
// 小さな英字。丸い線の字の中心線（高さ1=小文字の高さ、横は字ごとの幅）。
const arc=(x,y,r,a,b,n=9)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+r*Math.cos(t),y+r*Math.sin(t)]})
const bowl=[arc(.42,.5,.42,0,360,16)]
export const glyphs={
  a:[.92,[...bowl,[[.84,1],[.84,0]]]],b:[.92,[...bowl,[[0,1.45],[0,0]]]],c:[.78,[arc(.42,.5,.42,45,315,12)]],d:[.92,[...bowl,[[.84,1.45],[.84,0]]]],
  e:[.9,[[[.02,.52],[.83,.52],...arc(.42,.5,.42,8,315,14)]]],f:[.5,[[[.48,1.42],[.3,1.4],[.2,1.2],[.2,0]],[[0,.95],[.45,.95]]]],g:[.92,[...bowl,[[.84,1],[.84,-.15],[.7,-.38],[.4,-.43],[.1,-.33]]]],
  h:[.85,[[[0,1.45],[0,0]],[[0,.6],[.15,.88],[.4,1],[.65,.88],[.75,.6],[.75,0]]]],i:[.12,[[[.05,1],[.05,0]],[[.05,1.36],[.05,1.42]]]],l:[.12,[[[.05,1.45],[.05,0]]]],
  m:[1.4,[[[0,1],[0,0]],[[0,.6],[.12,.88],[.33,1],[.56,.88],[.65,.6],[.65,0]],[[.65,.6],[.78,.88],[.98,1],[1.21,.88],[1.3,.6],[1.3,0]]]],
  n:[.85,[[[0,1],[0,0]],[[0,.6],[.15,.88],[.4,1],[.65,.88],[.75,.6],[.75,0]]]],o:[.86,bowl],r:[.5,[[[0,1],[0,0]],[[0,.55],[.14,.85],[.42,.98]]]],
  s:[.72,[[[.62,.82],[.48,.97],[.2,.97],[.05,.8],[.12,.6],[.52,.42],[.64,.22],[.5,.03],[.2,.02],[.03,.18]]]],t:[.5,[[[.2,1.35],[.2,.15],[.32,0],[.46,.03]],[[0,.97],[.45,.97]]]],
  u:[.85,[[[0,1],[0,.38],[.12,.1],[.38,0],[.6,.12],[.75,.38]],[[.75,1],[.75,0]]]],w:[1.2,[[[0,1],[.28,0],[.55,.95],[.82,0],[1.1,1]]]],y:[.8,[[[0,1],[.37,.05]],[[.74,1],[.28,-.25],[.12,-.4],[0,-.4]]]],
  "'":[.16,[[[.06,1.45],[.06,1.15]]]],' ':[.42,[]]
}
export function boothDetails(kit,{p,P,pt,scale,span,depth,n,color,index,steep,slope}){
  const {strip,pipe,surface,collide}=kit,U=1/scale
  // 板の面へ図形を置く。u=向かって右（m）、k0から測る。y=高さ、d=面から手前へ（m）。
  const put=(k0,r,d)=>([u,y])=>P(k0-u*U,r+d*U,y)
  function fill(list,place,c,kind='印'){
    if(T.ShapeUtils.area(list.map(q=>new T.Vector2(...q)))<0)list=[...list].reverse()
    const v=list.map(q=>new T.Vector2(...q)),tri=T.ShapeUtils.triangulateShape(v,[])
    surface(list.map(place),tri.flat(),c,kind)
  }
  const disc=(x,y,r,m=16)=>Array.from({length:m},(_,i)=>[x+r*Math.cos(i*Math.PI*2/m),y+r*Math.sin(i*Math.PI*2/m)])
  const bar=([a,b],[c,d],w)=>{const l=Math.hypot(c-a,d-b)||1,x=-(d-b)/l*w/2,y=(c-a)/l*w/2;return [[a+x,b+y],[c+x,d+y],[c-x,d-y],[a-x,b-y]]}
  const stroke=(line,w,place,c,round=0)=>{for(let i=1;i<line.length;i++)fill(bar(line[i-1],line[i],w),place,c);if(round)for(const q of line)fill(disc(...q,w/2,round),place,c)}
  // 字は (x,y) を中心の下端に、全体の幅 W へ合わせる。
  function word(s,x,y,W,h,place,c){
    let L=0;for(const g of s)L+=glyphs[g][0]+.18
    const k=W/(L-.18);let at=x-W/2
    for(const g of s){for(const l of glyphs[g][1])stroke(l.map(([a,b])=>[at+a*k,y+b*h]),h*.2,place,c);at+=(glyphs[g][0]+.18)*k}
  }
  const figure=(who,x,y,h,place,c)=>{const k=h/415,mid=who?676:483,q=([a,b])=>[x+(a-mid)*k,y+(1580-b)*k];fill((who?woman:man).map(q),place,c);fill(disc(...q(heads[who]),36*k),place,c)}
  const sign=(kind,x,y,h,place,front,c,back)=>{const o=icons[kind],q=([a,b])=>[x+a*h,y+b*h];for(const b of o.body)fill(b.map(q),place,c);for(const [a,b,r]of o.dots)fill(disc(...q([a,b]),r*h),place,c);for(const b of o.cut||[])fill(b.map(q),front,back)}
  const chair=(x,y,h,place,c)=>{
    const q=([a,b])=>[x+(a-.42)*h,y+b*h],go=(...l)=>stroke(l.map(q),.085*h,place,c,8)
    fill(disc(...q([.36,.925]),.075*h),place,c)
    go([.36,.80],[.39,.40],[.68,.40],[.80,.08],[.90,.11]);go([.375,.62],[.62,.62])
    go(...Array.from({length:15},(_,k)=>{const a=(128+k*218/14)*Math.PI/180;return [.39+.30*Math.cos(a),.305+.30*Math.sin(a)]}))
  }
  // H形の柱。平らな面を手前と奥へ向ける。壁より6cm前へ出る。
  function post(k,r){
    for(const e of [-1,1])strip(p(k-.05*U,r+e*.044*U),p(k+.05*U,r+e*.044*U),.012,2.5,.012,color)
    strip(p(k,r-.04*U),p(k,r+.04*U),.012,2.5,.008,color)
    strip(p(k-.08*U,r),p(k+.08*U,r),.002,.014,.16,color)
    for(const e of [-1,1])for(const g of [-1,1])pipe(P(k+e*.032*U,r+g*.066*U,.013),P(k+e*.032*U,r+g*.066*U,.038),.011,color,'普通',6)
  }
  const o=.01*U
  const ks=n===4?[-o,span/2,span+o]:n===3?[-o,span/3,span*2/3,span+o]:[-o,span+o]
  for(const k of ks){post(k,depth+o);if(!steep)post(k,-o)}
  // 上の梁。溝形の上下の縁が、柱と同じだけ前へ出る。
  const beam=(a,b)=>{strip(a,b,2.405,2.417,.10,color);strip(a,b,2.488,2.5,.10,color);strip(a,b,2.417,2.488,.06,color)}
  beam(p(-o,depth+o),p(span+o,depth+o))
  // 斜めの屋根が床まで届く棟では、梁と内張りを屋根の裏へ収める。
  const under=(r,h)=>slope?Math.min(h,slope(r)-.05):h
  let rear=-o
  if(slope){rear=0;while(slope(rear)<2.56)rear+=.25}
  for(const k of [-o,span+o])beam(p(k,rear),p(k,depth+o))
  if(!steep)beam(p(-o,-o),p(span+o,-o))
  if(n===1)for(const k of [0,span]){ // 広い個室の横の壁を2つに分ける平らな柱
    const s=k?1:-1;strip(p(k+s*.05*U,depth/2-.045*U),p(k+s*.05*U,depth/2+.045*U),.01,2.41,.02,color)
  }
  const left=leftPanel.includes(index)
  if(n===4)for(const j of [1,3]){
    // 小便器の個室。2室の境に立つ幅22cmの板へ、図記号と「men's urinal」。
    const m=span*j/4,place=put(m,depth,.052),c=pale
    strip(p(m-.108*U,depth+.02*U),p(m+.108*U,depth+.02*U),.012,2.405,.055,color)
    const q=([x,y])=>[(x-398)/418,1.345+(260-y)/418]
    fill([[370,197],[382,197],[384,232],[392,244],[386,260],[370,260]].map(q),place,c)
    fill([[403,201],[411,200],[416,206],[415,232],[412,260],[405,260],[405,234],[402,222],[393,225],[391,220],[399,214]].map(q),place,c)
    fill(disc(...q([409,192]),6/418),place,c)
    word("men's urinal",0,1.314,.136,.0125,place,c)
  }
  if(n===3&&index!==16){
    const step=span/3
    for(let j=0;j<3;j++){
      const a=j*step,b=a+step,s=left?-1:1,hinge=left?b-.265*U:a+.265*U,far=left?a+.10*U:b-.10*U
      // 戸の脇の板と、反対側の細い枠
      const m=left?b-.16*U:a+.16*U
      strip(p(m-.105*U,depth+.02*U),p(m+.105*U,depth+.02*U),.012,2.405,.055,color)
      const e=left?a+.075*U:b-.075*U
      strip(p(e-.025*U,depth+.02*U),p(e+.025*U,depth+.02*U),.012,2.405,.055,color)
      const place=put(m,depth,.052),who=index===4?[0]:index>=12?[1]:[1,0]
      if(who.length===1){figure(who[0],0,1.40,.146,place,pale);word(who[0]?'women':'men',0,1.366,who[0]?.068:.05,.013,place,pale)}
      else{figure(1,-.042,1.40,.146,place,pale);figure(0,.042,1.40,.146,place,pale);word('all gender toilet',0,1.366,.15,.012,place,pale)}
      // 空いた個室の戸は内側へ開いている。板の側を軸に、約80度。
      const L=Math.abs(far-hinge),x=hinge+s*L*.17,r=depth-.03*U-L*.98
      strip(p(hinge,depth-.03*U),p(x,r),.02,2.33,.035,color);collide(p(hinge,depth-.03*U),p(x,r),.035)
      // 平らな内張り、床、巾木、奥の壁の途中の棚
      const i0=a+.045*U,i1=b-.045*U,z=.045*U
      strip(p(i0,z),p(i1,z),.01,under(z,2.4),.012,color)
      for(const i of [i0,i1]){
        if(!slope){strip(p(i,z),p(i,depth-.05*U),.01,2.4,.01,color);continue}
        const end=depth-.05*U,e=i===i0?1:-1
        let bend=z;while(slope(bend)<2.45)bend+=.25
        const face=[P(i+e*.006*U,z,.01),P(i+e*.006*U,end,.01),P(i+e*.006*U,end,2.4),P(i+e*.006*U,bend,2.4),P(i+e*.006*U,z,under(z,2.4))]
        surface(face,[0,1,2,0,2,3,0,3,4,0,2,1,0,3,2,0,4,3],color,'普通')
      }
      strip(p(i0,depth/2),p(i1,depth/2),.010,.016,(depth-.02*U)*scale,0xc9c6c0)
      strip(p(i0,z+.012*U),p(i1,z+.012*U),.016,.09,.01,0x9d9b97)
      strip(p(i0,z+.03*U),p(i1,z+.03*U),1.09,1.12,.05,color)
      bowlSeat((a+b)/2,z+.05*U)
    }
  }
  if(n===4){
    for(let j=0;j<4;j++){const a=span*j/4+.045*U,b=span*(j+1)/4-.045*U
      strip(p(a,depth/2),p(b,depth/2),.010,.016,(depth-.02*U)*scale,0xc9c6c0);strip(p(a,.06*U),p(b,.06*U),.016,.09,.01,0x9d9b97)
      strip(p(a,.048*U),p(b,.048*U),1.1,2.4,.012,color)}
  }
  // 便器。水の箱と、前に丸い座。
  function bowlSeat(k,r){
    const white=0xf1efec,at=(x,d,y)=>P(k-x*U,r+d*U,y)
    const box=(x0,x1,d0,d1,y0,y1,c)=>strip(p(k-x1*U,r+(d0+d1)/2*U),p(k-x0*U,r+(d0+d1)/2*U),y0,y1,d1-d0,c)
    box(-.19,.19,.0,.17,.43,.80,white);box(-.2,.2,-.005,.18,.80,.835,white)
    const rings=[[.016,.115,.10,.46],[.10,.10,.10,.44],[.26,.13,.08,.52],[.37,.18,.05,.66],[.405,.19,.05,.69]],m=18,pts=[],faces=[]
    for(const [y,w,d0,d1]of rings)for(let i=0;i<m;i++){const t=i*2*Math.PI/m;pts.push(at(w*Math.cos(t)*(1-.12*Math.max(0,Math.sin(t))),(d0+d1)/2+(d1-d0)/2*Math.sin(t),y))}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;faces.push(a,a+m,b,b,a+m,b+m)}
    surface(pts,faces,white)
    const seat=(y,w,d0,d1,c,up=1)=>{const v=Array.from({length:m},(_,i)=>{const t=i*2*Math.PI/m;return at(w*Math.cos(t)*(1-.12*Math.max(0,Math.sin(t))),(d0+d1)/2+(d1-d0)/2*Math.sin(t),y)});const f=[];for(let i=1;i<m-1;i++)f.push(0,i+1,i);surface(v,f,c)}
    seat(.406,.19,.05,.69,white);seat(.4085,.115,.24,.60,0xc3c1be);seat(.411,.075,.29,.52,0xe2e0dd)
    box(-.18,.18,.17,.24,.405,.50,white)
    const a=p(k,r+.1*U),b=p(k,r+.55*U);collide(a,b,.3)
  }
  // 広い個室の戸の図記号5つと英字。
  return {doorSigns(l,m,face){
    const place=put(m,face,.022),front=put(m,face,.024),c=steel
    figure(1,.256-.036,1.47,.177,place,c);figure(0,.256+.036,1.47,.177,place,c);chair(.49,1.47,.177,place,c)
    sign('ostomate',.73,1.47,.177,place,front,c,color);sign('nursery',.375,1.21,.17,place,front,c,color);sign('bed',.615,1.21,.17,place,front,c,color)
    word('all gender toilet',.256,1.44,.17,.0125,place,c);word('accessible toilet',.49,1.44,.17,.0125,place,c);word('for ostomates',.73,1.44,.135,.0125,place,c)
    word('baby chair',.375,1.18,.105,.0125,place,c);word('care bed',.615,1.18,.085,.0125,place,c)
  }}
}
// 水栓の下の床。粗い暗い灰色の溝蓋。並んだ水栓の分はつながる。taps=[x,z,u,v,高さ]
export function drains(kit,taps,scale,rel){
  for(const [x,z,u,v]of taps){
    const at=(a,b)=>rel([x+(a*u-b*v)/scale,z+(a*v+b*u)/scale])
    kit.strip(at(-.46,.27),at(.46,.27),.004,.0135,.40,0x57575a)
  }
}
// 南の壁の案内図。色の四角は棟の並び。白い小さな字と下の凡例は映像でも読めないので置かない（未確認）。
const red=0xd2454a,orange=0xe0643a,gold=0xe3a33a,blue=0x2c67a8
const plan=[
  [.133,.110,.140,.065,orange],[.347,.152,.149,.015,orange],[.538,.118,.101,.115,gold],[.707,.073,.135,.068,red],[.910,.158,.131,.158,gold],[1.116,.211,.073,.139,blue],[1.235,.068,.143,.135,red],[1.462,.191,.076,.145,orange],
  [.058,.242,.065,.156,red],[.274,.245,.062,.155,blue],[.424,.277,.070,.152,red],[.677,.316,.069,.155,orange],[.907,.508,.144,.081,red],[1.178,.428,.078,.154,orange],[1.375,.432,.155,.136,blue],
  [.113,.463,.070,.156,orange],[.332,.510,.111,.116,gold],[.636,.507,.108,.118,blue]
]
export function wallMap(kit,on,l,y,W=.752,H=.47){
  const {surface,strip}=kit,k=H
  strip(on(l-W/2,.045),on(l+W/2,.045),y-H/2,y+H/2,.008,0xe4e3e2)
  const at=([a,b])=>{const [x,z]=on(l-W/2+a*k,.0515);return [x,y+H/2-b*k,z]}
  const poly=(list,c)=>{const v=list.map(q=>new T.Vector2(q[0],-q[1]));if(T.ShapeUtils.area(v)<0){v.reverse();list=[...list].reverse()}surface(list.map(at),T.ShapeUtils.triangulateShape(v,[]).flat(),c,'印')}
  for(const [x,t,w,h,c]of plan)poly([[x,t],[x+w,t],[x+w,t+h],[x,t+h]],c)
  poly([[.712,.635],[.730,.667],[.694,.667]],red)
  const ink=0x2f3138,person=(who,x,y0,h)=>{const s=h/415,m=who?676:483,q=([a,b])=>[x+(a-m)*s,y0+(b-1390)*s];poly((who?woman:man).map(q),ink);poly(Array.from({length:12},(_,i)=>{const [a,b]=q(heads[who]);return [a+36*s*Math.cos(i*Math.PI/6),b+36*s*Math.sin(i*Math.PI/6)]}),ink)}
  person(0,.213,.383,.085);person(1,.822,.373,.075);person(0,.856,.373,.075);person(1,1.317,.326,.085)
}
