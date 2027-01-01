// 線や塗りの形で描いた題字と印を、字と同じ「輪郭の塗り」へ替える。
// 使い方: 版の画布 c で、字の形を描く所だけを c.inkShapes=1 と c.inkShapes=0 で挟む。描き方は変えない。
// Path2D を使う所は Object.assign(new Path2D(d),{d}) とし、元の道筋の文字列を持たせる。
// 濃淡の塗り、特別な重ね方、切り抜きの中の形は替えず、画像のまま残す。
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t
export const SHAPES=new Map()
export function tracer(){
  let subs=[],now=null
  const start=(x,y)=>{subs.push(now={q:[],x0:x,y0:y,x,y,shut:false})}
  const o={
    begin(){subs=[];now=null},subs:()=>subs,
    move(x,y){start(x,y)},
    line(x,y){if(!now)return start(x,y);if(now.shut)start(now.x0,now.y0);now.q.push([now.x,now.y,(now.x+x)/2,(now.y+y)/2,x,y,1]);now.x=x;now.y=y},
    quad(a,b,x,y){if(!now)start(a,b);if(now.shut)start(now.x0,now.y0);now.q.push([now.x,now.y,a,b,x,y]);now.x=x;now.y=y},
    cubic(a,b,c,d,x,y){
      if(!now)start(a,b);if(now.shut)start(now.x0,now.y0)
      const p=[now.x,now.y],size=Math.max(Math.abs(a-p[0]),Math.abs(b-p[1]),Math.abs(c-p[0]),Math.abs(d-p[1]),Math.abs(x-p[0]),Math.abs(y-p[1]))||1
      const n=Math.max(1,Math.min(16,Math.ceil(Math.cbrt(Math.hypot(x-3*c+3*a-p[0],y-3*d+3*b-p[1])*.0481/(size*5e-4))))),at=t=>{const s=1-t;return [s*s*s*p[0]+3*s*s*t*a+3*s*t*t*c+t*t*t*x,s*s*s*p[1]+3*s*s*t*b+3*s*t*t*d+t*t*t*y]},to=t=>{const s=1-t;return [3*s*s*(a-p[0])+6*s*t*(c-a)+3*t*t*(x-c),3*s*s*(b-p[1])+6*s*t*(d-b)+3*t*t*(y-d)]}
      for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,A=at(t0),B=i===n-1?[x,y]:at(t1),u=to(t0),v=to(t1),k=1/n/4;o.quad((A[0]+B[0])/2+(u[0]-v[0])*k,(A[1]+B[1])/2+(u[1]-v[1])*k,...B)}
    },
    // 向きと縮尺が変わる中の円も扱えるよう、点は map で写してから渡す。
    oval(x,y,rx,ry,turn,a,b,back,map){
      let s=b-a;if(!back&&s>=TAU||back&&s<=-TAU)s=back?-TAU:TAU;else{s%=TAU;if(!back&&s<0)s+=TAU;if(back&&s>0)s-=TAU}
      const n=Math.max(1,Math.ceil(Math.abs(s)/(TAU/16)-1e-9)),h=s/n,k=1/Math.cos(h/2),C=Math.cos(turn),S=Math.sin(turn),at=(t,r=1)=>{const X=rx*r*Math.cos(t),Y=ry*r*Math.sin(t);return map(x+X*C-Y*S,y+X*S+Y*C)}
      const p=at(a);now&&!now.shut?o.line(...p):start(...p);for(let i=0;i<n;i++)o.quad(...at(a+h*(i+.5),k),...at(a+h*(i+1)))
    },
    box(p){start(...p[0]);o.line(...p[1]);o.line(...p[2]);o.line(...p[3]);o.close()},
    close(){if(!now||now.shut)return;if(now.x!==now.x0||now.y!==now.y0)o.line(now.x0,now.y0);now.shut=true}
  }
  return o
}
// 道筋の文字列（SVG）を読む。
export function trace(d,o=tracer()){
  const t=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g)||[];let i=0,x=0,y=0,sx=0,sy=0,c='',px=0,py=0,was=''
  const n=()=>+t[i++]
  while(i<t.length){
    if(/[a-zA-Z]/.test(t[i]))c=t[i++];else if(c==='M')c='L';else if(c==='m')c='l'
    const r=c===c.toLowerCase(),X=r?x:0,Y=r?y:0,k=c.toUpperCase()
    if(k==='M'){x=X+n();y=Y+n();sx=x;sy=y;o.move(x,y)}
    else if(k==='L'){x=X+n();y=Y+n();o.line(x,y)}
    else if(k==='H'){x=X+n();o.line(x,y)}else if(k==='V'){y=Y+n();o.line(x,y)}
    else if(k==='Q'){px=X+n();py=Y+n();x=X+n();y=Y+n();o.quad(px,py,x,y)}
    else if(k==='T'){px=/[QT]/.test(was)?2*x-px:x;py=/[QT]/.test(was)?2*y-py:y;x=X+n();y=Y+n();o.quad(px,py,x,y)}
    else if(k==='C'){const a=X+n(),b=Y+n();px=X+n();py=Y+n();x=X+n();y=Y+n();o.cubic(a,b,px,py,x,y)}
    else if(k==='S'){const a=/[CS]/.test(was)?2*x-px:x,b=/[CS]/.test(was)?2*y-py:y;px=X+n();py=Y+n();x=X+n();y=Y+n();o.cubic(a,b,px,py,x,y)}
    else if(k==='A'){
      let rx=Math.abs(n()),ry=Math.abs(n());const f=n()*Math.PI/180
      // 旗は続けて書かれることがある（"0 01"）。
      const flag=()=>{const s=t[i];if(s.length>1&&/^[01]/.test(s)){t[i]=s.slice(1);return +s[0]}return n()}
      const big=flag(),sweep=flag(),ex=X+n(),ey=Y+n(),C=Math.cos(f),S=Math.sin(f),u=(x-ex)/2,v=(y-ey)/2,a=C*u+S*v,b=C*v-S*u
      if(!rx||!ry){o.line(ex,ey)}else{
        const l=a*a/rx/rx+b*b/ry/ry;if(l>1){rx*=Math.sqrt(l);ry*=Math.sqrt(l)}
        const q=Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*b*b-ry*ry*a*a)/(rx*rx*b*b+ry*ry*a*a)))*(big===sweep?-1:1),cx=q*rx*b/ry,cy=-q*ry*a/rx
        const t0=Math.atan2((b-cy)/ry,(a-cx)/rx),t1=Math.atan2((-b-cy)/ry,(-a-cx)/rx)
        o.oval(C*cx-S*cy+(x+ex)/2,S*cx+C*cy+(y+ey)/2,rx,ry,f,t0,t1,!sweep,(p,q)=>[p,q])
      }
      x=ex;y=ey
    }else if(k==='Z'){o.close();x=sx;y=sy}
    else throw Error('道筋の命令 '+c)
    was=k
  }
  return o.subs()
}
const area=q=>q.reduce((s,c)=>s+(c[0]*c[5]-c[4]*c[1])/2+((c[4]-c[0])*(c[3]-c[1])-(c[2]-c[0])*(c[5]-c[1]))*-1/3,0)
const turned=q=>q.map(c=>[c[4],c[5],c[2],c[3],c[0],c[1]]).reverse()
const closed=s=>{const q=s.q.map(c=>c.slice(0,6)),a=q[0],b=q.at(-1);if(b&&(b[4]!==a[0]||b[5]!==a[1]))q.push([b[4],b[5],(b[4]+a[0])/2,(b[5]+a[1])/2,a[0],a[1]]);return q}
const ring=v=>v.map((p,i)=>{const n=v[(i+1)%v.length];return [p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2,n[0],n[1]]})
const inside=(q,x,y)=>{let w=false;for(const c of q)for(let i=0;i<4;i++){const f=t=>[mix(mix(c[0],c[2],t),mix(c[2],c[4],t),t),mix(mix(c[1],c[3],t),mix(c[3],c[5],t),t)],a=f(i/4),b=f((i+1)/4);if(a[1]>y!==b[1]>y&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))w=!w}return w}
export function fillLoops(subs,rule){
  let L=subs.filter(s=>s.q.length>1).map(closed);if(rule!=='evenodd')return L
  // 互い違いの塗りは、入れ子の深さで向きをそろえると同じ形になる。
  return L.map((q,i)=>{let n=0;const x=mix(q[0][0],q[0][4],.37),y=mix(q[0][1],q[0][5],.37);L.forEach((p,j)=>{if(j!==i&&inside(p,x,y))n++});return (area(q)>0)===(n%2===0)?q:turned(q)})
}
// 線を、幅のある帯の形へ替える。
export function strokeLoops(subs,w,cap,join,limit){
  const h=w/2,out=[],put=q=>out.push(area(q)>0?q:turned(q)),unit=(a,b)=>{const l=Math.hypot(a,b);return l>1e-9?[a/l,b/l]:null}
  const disc=(x,y)=>{const n=8,s=TAU/n,k=h/Math.cos(s/2);put(Array.from({length:n},(_,i)=>[x+h*Math.cos(i*s),y+h*Math.sin(i*s),x+k*Math.cos((i+.5)*s),y+k*Math.sin((i+.5)*s),x+h*Math.cos((i+1)*s),y+h*Math.sin((i+1)*s)]))}
  for(const s of subs){
    const list=[]
    const cut=(c,deep=0)=>{
      const a=unit(c[2]-c[0],c[3]-c[1])||unit(c[4]-c[0],c[5]-c[1]),b=unit(c[4]-c[2],c[5]-c[3])||a;if(!a)return
      if(!c[6]&&deep<6&&a[0]*b[0]+a[1]*b[1]<.96){const l=[(c[0]+c[2])/2,(c[1]+c[3])/2],r=[(c[2]+c[4])/2,(c[3]+c[5])/2],m=[(l[0]+r[0])/2,(l[1]+r[1])/2];cut([c[0],c[1],...l,...m],deep+1);cut([...m,...r,c[4],c[5]],deep+1);return}
      list.push({c,a,b})
    }
    s.q.forEach(c=>cut(c))
    if(!list.length){if(s.q.length&&cap==='round')disc(s.x0,s.y0);else if(s.q.length&&cap==='square')put(ring([[s.x0-h,s.y0-h],[s.x0+h,s.y0-h],[s.x0+h,s.y0+h],[s.x0-h,s.y0+h]]));continue}
    for(const {c,a,b} of list){
      const k=1+a[0]*b[0]+a[1]*b[1],m=[-(a[1]+b[1])/k*h,(a[0]+b[0])/k*h],A=[-a[1]*h,a[0]*h],B=[-b[1]*h,b[0]*h]
      const p=(x,y,v,z)=>[x+v[0]*z,y+v[1]*z],l0=p(c[0],c[1],A,1),l1=p(c[2],c[3],m,1),l2=p(c[4],c[5],B,1),r0=p(c[0],c[1],A,-1),r1=p(c[2],c[3],m,-1),r2=p(c[4],c[5],B,-1),mid=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2]
      put([[...l0,...l1,...l2],[...l2,...mid(l2,r2),...r2],[...r2,...r1,...r0],[...r0,...mid(r0,l0),...l0]])
    }
    list.forEach((e,i)=>{
      if(!i&&!s.shut)return
      const b=list[(i+list.length-1)%list.length].b,a=e.a,x=e.c[0],y=e.c[1],cross=b[0]*a[1]-b[1]*a[0],dot=a[0]*b[0]+a[1]*b[1];if(Math.abs(cross)<1e-4&&dot>0)return
      if(join==='round'&&dot<.995){disc(x,y);return}
      const z=cross>0?-h:h,p=[x-b[1]*z,y+b[0]*z],q=[x-a[1]*z,y+a[0]*z],sharp=Math.sqrt(2/Math.max(1e-9,1+dot))
      put(ring(join==='miter'&&sharp<=limit||join==='round'?[[x,y],p,[x-(a[1]+b[1])/(1+dot)*z,y+(a[0]+b[0])/(1+dot)*z],q]:[[x,y],p,q]))
    })
    if(!s.shut&&cap!=='butt'){const f=list[0],e=list.at(-1);for(const [x,y,a] of [[f.c[0],f.c[1],[-f.a[0],-f.a[1]]],[e.c[4],e.c[5],e.b]]){if(cap==='round')disc(x,y);else put(ring([[x-a[1]*h,y+a[0]*h],[x+a[1]*h,y-a[0]*h],[x+a[1]*h+a[0]*h,y-a[0]*h+a[1]*h],[x-a[1]*h+a[0]*h,y+a[0]*h+a[1]*h]]))}}
  }
  return out
}
// まっすぐな四角の外を切り落とす。境で曲線を分け、外側の部分は境の線の上へ寄せる。
export function clipLoops(loops,[x0,y0,x1,y1]){
  for(const [k,e,g] of [[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]])loops=loops.flatMap(q=>{
    const out=[];let any=false
    for(const c of q){
      const a=c[k],b=c[k+2],d=c[k+4],A=a-2*b+d,B=b-a,C=a-e,ts=[];if(Math.abs(A)>1e-9){const D=B*B-A*C;if(D>0)for(const s of [-1,1])ts.push((-B+s*Math.sqrt(D))/A)}else if(Math.abs(B)>1e-12)ts.push(-C/2/B)
      let rest=c.slice(0,6),t0=0
      const put=v=>{const m=(v[k]+2*v[k+2]+v[k+4])/4;if((m-e)*g>=0){any=true;out.push(v)}else{const w=v.slice();w[k]=w[k+2]=w[k+4]=e;out.push(w)}}
      for(const t of ts.filter(t=>t>1e-9&&t<1-1e-9).sort((a,b)=>a-b)){const u=(t-t0)/(1-t0),v=rest,p=[mix(v[0],v[2],u),mix(v[1],v[3],u)],r=[mix(v[2],v[4],u),mix(v[3],v[5],u)],m=[mix(p[0],r[0],u),mix(p[1],r[1],u)];m[k]=e;put([v[0],v[1],...p,...m]);rest=[...m,...r,v[4],v[5]];t0=t}
      put(rest)
    }
    return any?[out]:[]
  })
  return loops
}
// 離れた所にある形は別の字として分け、{ch,x,y,em} の並びで返す。1em は形の長い辺。
export function glyphsOfLoops(loops){
  const boxes=loops.map(q=>{let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const v of q)for(let i=0;i<6;i+=2){a=Math.min(a,v[i]);c=Math.max(c,v[i]);b=Math.min(b,v[i+1]);d=Math.max(d,v[i+1])}return [a,b,c,d,[q]]}).filter(b=>b[2]>b[0]&&b[3]>b[1])
  for(let again=true;again;){again=false;for(let i=0;i<boxes.length;i++)for(let j=boxes.length-1;j>i;j--){const a=boxes[i],b=boxes[j];if(a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3]){a[0]=Math.min(a[0],b[0]);a[1]=Math.min(a[1],b[1]);a[2]=Math.max(a[2],b[2]);a[3]=Math.max(a[3],b[3]);a[4].push(...b[4]);boxes.splice(j,1);again=true}}}
  return boxes.map(([x,y,X,Y,list])=>{
    const em=Math.max(X-x,Y-y),curves=[],px=v=>Math.round((v-x)/em*1e5)/100,py=v=>-Math.round((v-y)/em*1e5)/100
    for(const q of list)for(const c of q){
      const v=[px(c[0]),py(c[1]),px(c[2]),py(c[3]),px(c[4]),py(c[5])],t=(v[1]-v[3])/(v[1]-2*v[3]+v[5])
      const add=(...s)=>{if(s[1]!==s[5]){s[3]=Math.min(Math.max(s[3],Math.min(s[1],s[5])),Math.max(s[1],s[5]));curves.push(s)}}
      if(t>1e-6&&t<1-1e-6){const a=mix(v[0],v[2],t),b=mix(v[2],v[4],t),m=mix(a,b,t),n=mix(mix(v[1],v[3],t),mix(v[3],v[5],t),t);add(v[0],v[1],a,n,m,n);add(m,n,b,n,v[4],v[5])}else add(...v)
    }
    let s=0;const key=curves.map(c=>c.join()).join(';');for(let i=0;i<key.length;i++)s=Math.imul(s^key.charCodeAt(i),16777619)+i|0
    const ch='形'+(s>>>0).toString(36)+'.'+key.length
    if(!SHAPES.has(ch))SHAPES.set(ch,{id:ch,font:'形',ch,curves,adv:(X-x)/em,x0:0,x1:(X-x)/em,y0:0,y1:(Y-y)/em})
    return {ch,x,y,em}
  })
}
