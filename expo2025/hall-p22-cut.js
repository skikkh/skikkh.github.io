import * as T from './lib/three.module.min.js'
import {rooms,art,artSmall,FLOOR} from './hall-p22-plan.js'
import {seeded,mix} from './hall-p22-form.js'
const {cos,sin,PI,hypot,max,min,abs,floor,ceil}=Math
// ① 球の切り絵。会期写真の層構成（上に斜線の山、中段に曲がる道と木立、下段に太枠で区切った街と技術）と
// 高さ・線の太さを合わせる。原画の図像と人物の肖像は写さず、図柄は独自に組む。
export function paperCut(b,mobile){
  const c=rooms.values.c,INK=[.018,.017,.02]
  function panel(spec,seed,top,small){
    const rnd=seeded(seed),ref=spec.layers[0],total=(spec.to-spec.from)*ref
    const base=FLOOR+.9
    const at=(s,y,l=0)=>{const a=spec.from+s/ref,r=spec.layers[min(l,spec.layers.length-1)];return [c[0]+r*cos(a),y,c[2]+r*sin(a)]}
    const inward=s=>{const a=spec.from+s/ref;return [-cos(a),0,-sin(a)]}
    const inside=(x,y)=>x>-.01&&x<total+.01&&y<top(x/total)+.01
    // 線を細かく分けて壁の曲がりに沿わせる
    function line(points,w,l=0,loop=false){
      const p=loop?[...points,points[0]]:points
      let last=null
      for(let i=1;i<p.length;i++){
        const [x0,y0]=p[i-1],[x1,y1]=p[i],d=hypot(x1-x0,y1-y0)
        if(d<.002)continue
        const n=max(1,ceil(abs(x1-x0)/.3)),nx=-(y1-y0)/d*w/2,ny=(x1-x0)/d*w/2
        const ex=i<p.length-1||loop?(x1-x0)/d*w*.35:0,ey=i<p.length-1||loop?(y1-y0)/d*w*.35:0
        for(let k=0;k<n;k++){
          const a=[mix(x0,x1,k/n),mix(y0,y1,k/n)],q=[mix(x0,x1,(k+1)/n)+(k===n-1?ex:0),mix(y0,y1,(k+1)/n)+(k===n-1?ey:0)]
          if(!inside(a[0],a[1])&&!inside(q[0],q[1]))continue
          b.poly([at(a[0]-nx,a[1]-ny,l),at(q[0]-nx,q[1]-ny,l),at(q[0]+nx,q[1]+ny,l),at(a[0]+nx,a[1]+ny,l)],inward(a[0]))
        }
        last=[x1,y1]
      }
      return last
    }
    function fill(points,l=0,holes=[]){
      if(points.some(([x])=>x<0||x>total))return
      const v=points.map(p=>new T.Vector2(...p)),h=holes.map(o=>o.map(p=>new T.Vector2(...p)))
      if(T.ShapeUtils.area(v)<0)v.reverse()
      for(const o of h)if(T.ShapeUtils.area(o)>0)o.reverse()
      const all=[...v,...h.flat()],n=inward(points[0][0])
      for(const f of T.ShapeUtils.triangulateShape(v,h))b.poly(f.map(i=>at(all[i].x,all[i].y,l)),n)
    }
    const round=(x,y,r,n=20,sq=1,a0=0)=>Array.from({length:n},(_,i)=>[x+r*cos(a0+2*PI*i/n),y+r*sq*sin(a0+2*PI*i/n)])
    // ---- 図柄 ----
    function fir(x,y,h,l=1){
      const n=5,p=[[x-.018*h,y]]
      p.push([x-.018*h,y+.1*h])
      for(let i=0;i<n;i++){const t=i/n;p.push([x-.27*h*(1-t*.86),y+h*(.09+.8*t)],[x-.1*h*(1-t),y+h*(.12+.8*(t+.2/n*4))])}
      const right=p.slice().reverse().map(([u,v])=>[2*x-u,v])
      fill([...p,[x,y+h],...right],l)
    }
    function tree(x,y,h,l=1){
      line([[x,y],[x+.01*h,y+.5*h]],.055*h,l)
      for(let i=0;i<7;i++){
        const a=mix(.35,PI-.35,i/6),r=h*(.36+.1*rnd()),q=[x+cos(a)*r*.62,y+.46*h+sin(a)*r]
        line([[x,y+h*(.3+.02*i%3*.03)],[x+cos(a)*r*.33,y+.44*h+sin(a)*r*.45],q],.02*h,l)
        for(let k=0;k<3;k++)fill(round(q[0]+(rnd()-.5)*.15*h,q[1]+(rnd()-.5)*.13*h,.052*h,7),l)
      }
    }
    function chalet(x,y,w,l=1){
      fill([[x-.6*w,y+.42*w],[x,y+.79*w],[x+.6*w,y+.42*w],[x+.55*w,y+.36*w],[x-.55*w,y+.36*w]],l)
      fill([[x-.45*w,y],[x+.45*w,y],[x+.45*w,y+.38*w],[x-.45*w,y+.38*w]],l,[-.27,0,.27].map(d=>[[x+d*w-.07*w,y+.16*w],[x+d*w+.07*w,y+.16*w],[x+d*w+.07*w,y+.29*w],[x+d*w-.07*w,y+.29*w]]))
    }
    function person(x,y,h,l=1,way=1){
      fill(round(x,y+.91*h,.075*h,9),l)
      const lift=.045*h*rnd(),m=([a,q])=>[x+a*h*way,y+q*h]
      fill([[-.09,.82],[.09,.82],[.17,.53],[.12,.5],[.1,.44],[.14,.02],[.07,0],[.015,.38],[-.05,0],[-.13,0],[-.1,.44],[-.11,.52],[-.15,.56]].map(m).map(([u,v],i)=>i===5||i===6?[u,v+lift]:[u,v]),l)
    }
    function cow(x,y,w,l=1,way=1){
      const m=([a,h])=>[x+a*w*way,y+h*w]
      fill([[-.45,.55],[.28,.6],[.42,.72],[.5,.66],[.62,.5],[.55,.43],[.4,.46],[.33,.3],[.33,0],[.26,0],[.24,.25],[-.28,.25],[-.32,0],[-.39,0],[-.4,.28],[-.5,.42]].map(m),l)
      line([[.45,.7],[.5,.82]].map(m),.03*w,l);line([[-.46,.53],[-.53,.24]].map(m),.022*w,l)
    }
    function gear(x,y,r,l=0,spokes=5){
      line(round(x,y,r*.82,26),r*.22,l,true)
      for(let i=0;i<14;i++){const a=2*PI*i/14;line([[x+cos(a)*r*.88,y+sin(a)*r*.88],[x+cos(a)*r*1.1,y+sin(a)*r*1.1]],r*.17,l)}
      fill(round(x,y,r*.2,12),l)
      for(let i=0;i<spokes;i++){const a=2*PI*i/spokes+.3;line([[x,y],[x+cos(a)*r*.78,y+sin(a)*r*.78]],r*.085,l)}
    }
    function shield(x,y,r,l=0){
      const q=r*.17,z=r*.52,plus=[[-q,-z],[q,-z],[q,-q],[z,-q],[z,q],[q,q],[q,z],[-q,z],[-q,q],[-z,q],[-z,-q],[-q,-q]].map(([a,h])=>[x+a,y+h+.08*r])
      fill([[x-r,y+r*.86],[x-.45*r,y+.95*r],[x,y+r*.82],[x+.45*r,y+.95*r],[x+r,y+r*.86],[x+r*.94,y-.1*r],[x+.6*r,y-.72*r],[x,y-1.08*r],[x-.6*r,y-.72*r],[x-r*.94,y-.1*r]],l,[plus])
      for(const s of [-1,1])for(let k=0;k<3;k++){const m=y+r*(.5-.5*k);line(Array.from({length:13},(_,i)=>{const a=i/12*4.4;return [x+s*(r*1.2+.2*r*(1-i/14)*cos(a)),m+.2*r*(1-i/14)*sin(a)]}),.03*r,l)}
    }
    function lattice(x,y,w,h,l=1){
      const n=max(1,ceil(w/h*1.1));line([[x,y],[x+w,y]],.018,l);line([[x,y+h],[x+w,y+h]],.018,l)
      for(let i=0;i<n;i++){const a=x+w*i/n,q=x+w*(i+1)/n;line([[a,y],[q,y+h]],.011,l);line([[a,y+h],[q,y]],.011,l);line([[a,y],[a,y+h]],.014,l)}
    }
    function train(x,y,w,l=1){
      const h=w*.17,n=9
      fill([[x,y+.18*h],[x+w,y+.18*h],[x+w-.02*w,y+h],[x+.05*w,y+h],[x,y+.62*h]],l,Array.from({length:n},(_,i)=>{const a=x+w*(.08+.89*i/n);return [[a,y+.5*h],[a+w*.066,y+.5*h],[a+w*.066,y+.82*h],[a,y+.82*h]]}))
      for(let i=0;i<8;i++)fill(round(x+w*(.07+.122*i),y+.12*h,.12*h,8),l)
      line([[x-.05*w,y-.02*h],[x+1.05*w,y-.02*h]],.014,l)
    }
    function bulb(x,y,r,l=0){
      line(round(x,y,r,24),.035*r+.012,l,true)
      line(round(x,y+.15*r,.33*r,16),.03*r+.004,l,true);fill([[x-.14*r,y-.17*r],[x+.14*r,y-.17*r],[x+.11*r,y-.42*r],[x-.11*r,y-.42*r]],l)
      for(let i=0;i<9;i++){const a=PI*(i/8)*1.24-.38;line([[x+cos(a)*r*.45,y+.15*r+sin(a)*r*.45],[x+cos(a)*r*.62,y+.15*r+sin(a)*r*.62]],.02*r+.003,l)}
      for(const s of [-1,1])for(let i=0;i<7;i++){const a=-PI/2+s*(.35+i*.31);const q=[x+cos(a)*r*.87,y+sin(a)*r*.87],w=[x+cos(a+s*.33)*r*.68,y+sin(a+s*.33)*r*.68];line([q,w],.085*r,l)}
    }
    function wheel(x,y,r,l=0){
      line(round(x,y,r,28),.09*r,l,true);line(round(x,y,r*.68,24),.045*r,l,true)
      for(let i=0;i<16;i++){const a=2*PI*i/16;line([[x+cos(a)*r*.12,y+sin(a)*r*.12],[x+cos(a)*r,y+sin(a)*r]],.022*r+.002,l)}
      fill(round(x,y,.14*r,12),l)
    }
    function flask(x,y,h,l=1){
      line([[x-.09*h,y+h],[x-.09*h,y+.62*h],[x-.36*h,y+.06*h],[x-.3*h,y],[x+.3*h,y],[x+.36*h,y+.06*h],[x+.09*h,y+.62*h],[x+.09*h,y+h]],.045*h,l)
      fill([[x-.25*h,y+.28*h],[x+.25*h,y+.28*h],[x+.34*h,y+.05*h],[x-.34*h,y+.05*h]],l)
    }
    function tower(x,y,w,h,l=1){
      const cols=max(2,floor(w/.075)),rows=max(2,floor(h/.085)),holes=[]
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)holes.push([[x+w*(i+.22)/cols,y+h*(j+.25)/rows],[x+w*(i+.78)/cols,y+h*(j+.25)/rows],[x+w*(i+.78)/cols,y+h*(j+.75)/rows],[x+w*(i+.22)/cols,y+h*(j+.75)/rows]])
      fill([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],l,holes)
    }
    function stairs(x,y,w,h,l=1){
      const n=7,p=[[x,y]];for(let i=0;i<n;i++)p.push([x+w*i/n,y+h*(i+1)/n],[x+w*(i+1)/n,y+h*(i+1)/n]);p.push([x+w,y]);fill(p,l)
      person(x+w*.36,y+h*.44,.12,l);person(x+w*.83,y+h,.12,l)
    }
    function fan(x,y,r,l=2){for(let i=0;i<9;i++){const a=.2+i*.33;line([[x,y],[x+cos(a)*r,y+sin(a)*r]],.012,l)}line(round(x,y,r,22),.022,l,true)}

    // ---- 山 ----
    const n=small?8:2*floor(max(16,floor(total/.25))/2),ridge=[]
    for(let i=0;i<=n;i++){
      const x=total*i/n,p=i%2===1
      ridge.push([x+(i&&i<n?(rnd()-.5)*.13:0),top(x/total)-(p?.02+.05*rnd():.15+.16*rnd())])
    }
    line(ridge,.036,2)
    const foot=x=>top(x/total)-(small?.40:.60)-.05*sin(x*2.3)
    for(let i=1;i<n;i+=2){
      const p=ridge[i],a=ridge[i-1],q=ridge[i+1],y=foot(p[0])
      const m1=[mix(p[0],a[0],.2),mix(p[1],y,.38)],m2=[p[0]+.05*(rnd()-.5),mix(p[1],y,.7)],e=[p[0]+(rnd()-.5)*.24,y+.05*rnd()]
      const spine=[p,m1,m2,e];line(spine,.022,2)
      const r1=[mix(a[0],p[0],.18),mix(a[1],y,.55)],r2=[mix(q[0],p[0],.22),mix(q[1],y,.5)]
      line([a,r1,[a[0]+.06,y]],.02,2);line([q,r2,[q[0]-.05,y+.02]],.02,2)
      line([m1,[mix(m1[0],r1[0],.55),mix(m1[1],r1[1],.8)],r1],.017,2);line([m2,[mix(m2[0],r2[0],.6),mix(m2[1],r2[1],.7)],r2],.017,2)
      // 影の面だけを平行な斜線で刻む
      const count=mobile?8:14
      for(let k=1;k<count;k++){
        const t=k/count,s=t*3,h=min(2,floor(s)),f=s-h,at0=[mix(spine[h][0],spine[h+1][0],f),mix(spine[h][1],spine[h+1][1],f)]
        const g=[mix(q[0],r2[0],min(1,t*1.3)),mix(q[1],r2[1],t)-.02],w=.42+.3*rnd()
        line([at0,[mix(at0[0],g[0],w),mix(at0[1],g[1],w)-.025]],.0075,2)
        if(k%2&&k>count*.35){const j=[mix(a[0],r1[0],t),mix(a[1],r1[1],t)-.03];line([[mix(at0[0],j[0],.52),mix(at0[1],j[1],.55)],[mix(at0[0],j[0],.86),mix(at0[1],j[1],.86)-.02]],.0085,2)}
      }
    }
    line(Array.from({length:40},(_,i)=>[total*i/39,foot(total*i/39)]),.03,1)

    // ---- 中段。曲がる道が輪になり、その中に木立・家・人を置く ----
    const cityTop=small?1.52:1.86,bandTop=x=>foot(x)-.03
    const cell=.62,cols=max(1,floor(total/cell)),rows=small?1:2
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=total*(i+.5+(j%2?.24:-.04))/cols,h0=cityTop+.03,h1=bandTop(x),h=(h1-h0)/rows,y=h0+h*(j+.5),w=total/cols*.5
      if(x<w||x>total-w)continue
      const loop=Array.from({length:22},(_,k)=>{const a=2*PI*k/22;return [x+cos(a)*w*(1.02+.14*sin(2*a+i)),y+sin(a)*h*.45*(1+.16*cos(3*a+j+i))]})
      line(loop,.031,j?1:0,true)
      const g=y-h*.26,t=(i*3+j*5+seed)%7
      line([[x-w*.82,g],[x-w*.3,g+.018],[x+w*.35,g-.006],[x+w*.82,g+.012]],.011,1)
      if(t===0){chalet(x-.06,g,.2);fir(x+.2,g,.24);person(x-.23,g,.11)}
      else if(t===1){cow(x-.12,g,.17);cow(x+.11,g,.15,1,-1);tree(x+.24,g,.25)}
      else if(t===2){tree(x-.17,g,.29);tree(x+.02,g,.25);person(x+.17,g,.12);person(x+.23,g,.11,1,-1)}
      else if(t===3){fir(x-.2,g,.27);fir(x-.08,g,.33);fir(x+.05,g,.24);chalet(x+.2,g,.15)}
      else if(t===4){train(x-.25,g+.02,.5);tree(x+.2,g+.04,.2,2)}
      else if(t===5){for(let q=0;q<5;q++)person(x-.22+.105*q,g,.115+.012*(q%2),1,q%2?1:-1);fir(x+.28,g,.2)}
      else{tree(x,g,.31);cow(x-.2,g,.14,1,-1);line([[x+.13,g],[x+.13,g+.17],[x+.26,g+.17],[x+.26,g]],.013,1)}
    }
    // ---- 下段。太枠で区切った街と技術 ----
    line([[0,cityTop],[total*.17,cityTop+.05],[total*.32,cityTop-.03],[total*.5,cityTop+.04],[total*.7,cityTop-.02],[total*.85,cityTop+.05],[total,cityTop]],.034,0)
    let x=0,k=seed%5
    while(x<total-.12){
      const w=min(total-x,[.62,.86,.54,.98,.7][k%5]),h=cityTop-base,split=base+h*[.44,.36,.52,.4,.47][(k*2)%5],l=k%2
      const x1=x+w,m=x+w/2
      line([[x1,base],[x1,cityTop+.02]],.044,0);line([[x,split],[x1,split]],.036,l)
      if(k%3===1)line([[x+w*.42,split],[x+w*.42,cityTop]],.026,1)
      const u=mix(split,cityTop,.5),r=min(w*.42,(cityTop-split)*.44)
      switch(k%9){
        case 0:wheel(m,u,r);break
        case 1:shield(x+w*.7,u,r*.72);tower(x+.05,split+.02,w*.3,(cityTop-split)*.7);break
        case 2:bulb(m,u,r);break
        case 3:gear(x+w*.27,u-.03,r*.72);gear(x+w*.68,u+.05,r*.66,1,6);break
        case 4:flask(x+w*.3,split+.04,r*1.4);for(let q=0;q<5;q++)line(round(x+w*(.55+.09*q),u-.12+.09*q,.035+.012*(q%3),12),.009,1,true);break
        case 5:tower(x+.06,split+.02,w*.36,(cityTop-split)*.82);tower(x+w*.52,split+.02,w*.38,(cityTop-split)*.6,0);break
        case 6:fan(m,u,r);person(x+w*.2,split+.02,.17);person(x+w*.8,split+.02,.17,1,-1);break
        case 7:lattice(x+.04,split+.05,w-.09,(cityTop-split)*.32);chalet(m,split+(cityTop-split)*.45,w*.38,0);break
        default:line(round(m,u,r,26),.03,0,true);for(let q=0;q<7;q++)line(round(m,u,r*(.16+.11*q),18),.008,2,true)
      }
      const y=base+.05
      switch((k*4)%7){
        case 0:for(let q=0;q<floor(w/.12);q++)person(x+.09+.115*q,y,.21+.02*(q%3),1,q%2?1:-1);break
        case 1:stairs(x+.05,y,w*.55,(split-base)*.58);person(x+w*.8,y,.2);break
        case 2:lattice(x+.03,y,w-.08,(split-base)*.36);train(x+.07,y+(split-base)*.45,w*.74);break
        case 3:gear(m,mix(base,split,.5),(split-base)*.36,1,7);break
        case 4:tower(x+.05,y,w-.12,(split-base)*.66);break
        case 5:for(let q=0;q<4;q++)line([[x+.04,y+.05+q*.075],[x+w-.05,y+.05+q*.075]],.011+.004*(q%2),1);tree(x+w*.5,y,(split-base)*.8,0);break
        default:wheel(x+w*.3,mix(base,split,.44),(split-base)*.33,1);wheel(x+w*.72,mix(base,split,.44),(split-base)*.33,1)
      }
      // 仕切りの上に並ぶ小さな人・木と、奥の層の細い管や泡
      const small1=max(2,floor(w/.17))
      for(let q=0;q<small1;q++){
        const o=x+.08+(w-.12)*(q+.25+.4*rnd())/small1,r=rnd(),g=split+.018
        if(r<.42)person(o,g,.11+.03*rnd(),2,rnd()>.5?1:-1);else if(r<.62)fir(o,g,.13+.07*rnd(),2);else if(r<.8)tree(o,g,.14+.05*rnd(),2);else if(r<.92)for(let z=0;z<3;z++)line(round(o+.03*z,g+.07+.055*z,.016+.007*z,10),.006,2,true);else gear(o,g+.07,.055,2,4)
      }
      if(!mobile){
        const g=mix(split,cityTop,.72+.18*rnd());line([[x+.03,g],[x+w*.3,g],[x+w*.38,g-.09],[x+w*.7,g-.09],[x+w*.78,g+.03],[x+w-.03,g+.03]],.013,2)
        const h1=mix(base,split,.70);line([[x+.03,h1],[x+w*.22,h1],[x+w*.3,h1+.06],[x+w-.03,h1+.06]],.011,2)
        if(k%2)for(let z=0;z<5;z++){const o=x+w*(.12+.19*z);line([[o,cityTop],[o,cityTop-.06-.025*(z%3)]],.005,2);fill(round(o,cityTop-.075-.025*(z%3),.017,8),2)}
      }
      x=x1;k++
    }
    line([[0,base+.02],[total,base+.02]],.07,0);line([[.02,base],[.02,top(0)-.1]],.05,0);line([[total-.02,base],[total-.02,top(1)-.1]],.05,0)
    // 光る背面。上端は山の稜線の裏で止める。
    b.use([1,1,1],9,1)
    const seg=mobile?48:90
    b.sheet(seg,6,(a,t)=>{
      const g=spec.from+(spec.to-spec.from)*a,x=a*total
      let e=ridge.at(-1)[1];for(let i=1;i<ridge.length;i++)if(x<=ridge[i][0]){const [p,q]=[ridge[i-1],ridge[i]];e=mix(p[1],q[1],(x-p[0])/(q[0]-p[0]));break}
      return [[c[0]+spec.back*cos(g),mix(base-.03,e,t),c[2]+spec.back*sin(g)],[-cos(g),0,-sin(g)]]
    })
    b.use(INK,11,1)
  }
  b.use(INK,11,1)
  // 稜線は写真で左右の端が高く、右（次室側）に尖った峰がある。
  panel(art,7,t=>3.16+.34*Math.exp(-(((t-.83)/.09)**2))+.2*Math.exp(-(((t-.06)/.1)**2))+.09*sin(t*19)+.07*sin(t*43+1),false)
  panel(artSmall,23,t=>2.56+.16*sin(t*7+.6),true)
}
