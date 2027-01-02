// ごみ箱の列の手本と置き場所。銀色の分別箱、白い分別箱、飲み残しの細い箱、黒い生ごみ箱、丸い絵の回収機。
// 形と並びは公式VR（22、43、306、361、528、534、578、579、603、638、649、861、878）。字と図記号は画像でなく輪郭の面で作る。
// 局所座標: x=正面から見て左から右、y=上、z=手前。扉の面が z=0。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
import type from './ext-common-q-bin-type.js'

export const KIND={kitchen:-1,food:0,burn:1,noburn:2,paper:3,plastic:4,canBottle:5,drink:6,cap:7,pet:8,machine:9,slim:10,petCap:11}   // 12,13 は 5,11 の左右が逆の面（両側から使う箱の裏）
const captions=[
  ['生ごみ・食品廃棄物','Raw trash・Food waste'],['燃やすごみ','Combustible waste'],
  ['燃やさないごみ','Non-combustible waste'],['紙ごみ','Paper'],['プラスチック','Plastics'],
  ['かん','Cans'],['びん','Bottles'],['飲み残し','Leftover drinks'],
  ['ペットボトルキャップ','Plastic bottle caps'],['ペットボトル','Plastic bottles']
]
const INK=0x16181c,YELLOW=0xdcc63c,PAPER=0xe9ece8,TAU=Math.PI*2

// ---- 輪郭 → 三角形
const B='-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz~'
const v2=(x,y)=>new T.Vector2(x,y)
function inside(p,q){let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i].y>p.y)!==(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)r=!r;return r}
// 輪の集まりを、向きで外側と穴に分けて三角形にする
function faces(loops){
  loops=loops.filter(q=>{while(q.length>1&&q[0].distanceTo(q.at(-1))<1e-6)q.pop();return q.length>2})
  if(!loops.length)return []
  const area=T.ShapeUtils.area,big=loops.reduce((a,b)=>Math.abs(area(b))>Math.abs(area(a))?b:a),sign=Math.sign(area(big))
  const holes=loops.filter(q=>Math.sign(area(q))!==sign),out=[]
  for(const o of loops)if(!holes.includes(o)){
    const h=holes.filter(q=>inside(q[0],o)),all=[o,...h].flat()
    for(const f of T.ShapeUtils.triangulateShape(o.slice(),h.map(q=>q.slice())))out.push(f.map(i=>all[i]))
  }
  return out
}
const glyphs={}
// 1em=1、y上向き、左端が0
function glyph(weight,c){
  const key=weight+c;if(glyphs[key])return glyphs[key]
  const [w,path]=type[weight][c]||[300,''],loops=[];let i=0,x=0,y=0,l
  const n=()=>{let v=0,s=0,d;do{d=B.indexOf(path[i++]);v|=(d&31)<<s;s+=5}while(d&32);return v&1?-(v>>1):v>>1}
  while(i<path.length){
    const op=path[i++]
    if(op==='!'){x+=n();y+=n();loops.push(l=[v2(x/1000,y/1000)]);continue}
    const u=x,v=y
    if(op===','){const a=x+n(),b=y+n();x=a+n();y=b+n();for(const t of [.5,1])l.push(v2((u*(1-t)**2+2*a*t*(1-t)+x*t*t)/1000,(v*(1-t)**2+2*b*t*(1-t)+y*t*t)/1000))}
    else{x+=n();y+=n();l.push(v2(x/1000,y/1000))}
  }
  return glyphs[key]={w:w/1000,f:faces(loops)}
}
// 図記号の線の書き方（M L H V C Q Z と h v l）を折れ線へ
function flat(d){
  const t=d.match(/[a-zA-Z]|-?\d*\.?\d+/g),out=[];let i=0,op,x=0,y=0,l,sx,sy
  const n=()=>+t[i++]
  while(i<t.length){
    if(/[a-zA-Z]/.test(t[i]))op=t[i++]
    if(op==='Z'||op==='z'){l.closed=true;x=sx;y=sy;continue}
    if(op==='M'){x=sx=n();y=sy=n();out.push(l=[v2(x,y)]);op='L';continue}
    if(op==='L'){x=n();y=n()}else if(op==='l'){x+=n();y+=n()}else if(op==='H')x=n();else if(op==='h')x+=n();else if(op==='V')y=n();else if(op==='v')y+=n()
    else{
      const u=x,v=y,a=n(),b=n(),c=op==='C'?[n(),n()]:0,e=n(),f=n()
      for(let k=1;k<=6;k++){const s=k/6,r=1-s;l.push(c?v2(u*r**3+3*a*r*r*s+3*c[0]*r*s*s+e*s**3,v*r**3+3*b*r*r*s+3*c[1]*r*s*s+f*s**3):v2(u*r*r+2*a*r*s+e*s*s,v*r*r+2*b*r*s+f*s*s))}
      x=e;y=f;continue
    }
    l.push(v2(x,y))
  }
  return out
}

// 分別箱の札の絵。1単位=1mm、原点は札の字の中央の上、y下向き。大阪の店の前の列(地点150)の扉を正面へ写し直して読んだ
function draw(i,{put,fill,line,oval,ring}){
  // 角と角の間をなめらかに結ぶ
  const smooth=(segs,close=true)=>{const o=[];for(const s of segs){const p=s.map(q=>v2(...q)),n=p.length;for(let k=0;k<n-1;k++){const a=p[Math.max(0,k-1)],b=p[k],c=p[k+1],e=p[Math.min(n-1,k+2)];for(let j=0;j<4;j++){const t=j/4,f=(u,v,w,z)=>.5*(2*v+(w-u)*t+(2*u-5*v+4*w-z)*t*t+(3*v-u-3*w+z)*t**3);o.push(v2(f(a.x,b.x,c.x,e.x),f(a.y,b.y,c.y,e.y)))}}}if(!close)o.push(v2(...segs.at(-1).at(-1)));return o}
  const cw=(p,s)=>T.ShapeUtils.area(p)*s>0?p:p.slice().reverse()
  const solid=(o,...h)=>put(faces([cw(smooth(o),1),...h.map(q=>cw(smooth(q),-1))]))
  const dash=(p,w=2.2)=>{const f=[];let l=0;for(let k=0;k<p.length-1;k++){const a=v2(...p[k]),b=v2(...p[k+1]),L=a.distanceTo(b),n=Math.max(1,Math.round(L/4.4)),x=(b.x-a.x)/L,y=(b.y-a.y)/L;for(let j=0;j<n;j++){const s=(j+.2)*L/n,e=(j+.8)*L/n,q=[[s,1],[e,1],[e,-1],[s,-1]].map(([d,m])=>v2(a.x+x*d-y*m*w/2,a.y+y*d+x*m*w/2));f.push([q[0],q[1],q[2]],[q[0],q[2],q[3]])}}put(f)}
  if(i===0){
    solid([[[-42,-41],[-22,-50],[0,-53],[22,-50],[42,-41]],[[42,-41],[34,-35],[27,-25],[19,-25],[10,-31],[0,-32],[-10,-31],[-19,-25],[-27,-25],[-34,-35],[-42,-41]]],[[[-16,-46],[0,-50],[15,-46]],[[15,-46],[0,-41],[-16,-46]]])
    line('M0 -53C2 -60 6 -66 12 -69M-14 -25C-6 -8 -8 16 -17 37M13 -25C6 -8 8 16 16 37',3)
    solid([[[-36,37],[-18,39],[0,37],[18,39],[37,37]],[[37,37],[22,48],[0,50],[-22,48],[-36,37]]])
  }else if(i===1)solid([[[-13,-58],[-5,-42],[-6,-24],[2,-15],[13,-17],[20,-27],[18,-44]],[[18,-44],[29,-30],[37,-8],[37,14],[28,36],[12,46],[-4,48],[-23,42],[-37,25],[-40,4],[-32,-14],[-20,-31],[-16,-45],[-13,-58]]],[[[-14,4],[-9,12],[-3,16],[4,12],[10,4]],[[10,4],[18,15],[17,29],[8,39],[-4,42],[-17,36],[-23,23],[-21,11],[-14,4]]])
  else if(i===2){
    put(faces([ring(0,-5,80,80,0,44),ring(0,-5,66.5,66.5,0,44).reverse()]));line('M-47 -51L48 42',8)
    solid([[[-10,-51],[-4,-38],[-5,-26]],[[-5,-26],[-13,-35],[-10,-51]]])
    solid([[[20,-39],[29,-24],[35,-6],[35,12]],[[35,12],[10,-12]],[[10,-12],[18,-17],[21,-27],[20,-39]]])
    solid([[[-27,-14],[-34,3],[-32,22],[-20,37],[-1,43],[14,39],[23,32]],[[23,32],[17,29]],[[17,29],[8,34],[-4,34],[-15,27],[-19,16],[-12,3]],[[-12,3],[-27,-14]]]);line('M-9 5L-1 14',3)
  }else if(i===3){
    line('M-16 -4L-11 -50L57 -41L46 54L8 49',4.5);fill('M-11 -53L46 -57L48 -41Z');line('M-1 -35L44 -29L40 -1L-5 -8Z',4)
    line('M10 8L38 13M18 22L37 26M18 35L36 38',3.5);line('M-62 44L-53 12L-40 16L-26 1L-13 15L-1 13L9 29L-12 56L-30 50L-38 64ZM-30 50L-32 40L-28 27L-17 29',4.5)
  }else if(i===4){
    line('M-3 9V-60H14V-25H21V-42H36V-25H43V-60H61V37H26M-61 10H25V57H-61Z',4.8)
    dash([[-59,7],[-59,-10],[-55,-18],[-48,-23],[-48,-32],[-32,-32],[-32,-23],[-25,-18],[-20,-8],[-20,7]]);dash([[-59,60],[-59,79],[-20,79],[-20,60]])
  }else if(i===5){
    put(faces([ring(-1,-37,26.5,16.5,0,28),ring(-1,-37,23.5,13.5,0,28).reverse()]));oval(-11,-36,6,3.4,-.15)
    solid([[[-29,-24],[-20,-16],[0,-12],[20,-16],[29,-24]],[[29,-24],[29,46]],[[29,46],[20,58],[0,62],[-20,58],[-29,46]],[[-29,46],[-29,-24]]])
  }else if(i===6){
    solid([[[-11,-63],[7,-63]],[[7,-63],[7,-34]],[[7,-34],[6,-22],[12,-4]],[[12,-4],[12,66]],[[12,66],[-21,66]],[[-21,66],[-23,-8]],[[-23,-8],[-19,-21],[-11,-32]],[[-11,-32],[-11,-63]]]);line('M7 -30C12 -20 21 -18 21 -4V60Q21 65 13 65',4)
  }else if(i===7){
    line('M-30 -31L-27 -30L30 -63L53 -39L7 13L-27 -30M7 13L8 17',4.2);solid([[[-19,7],[-11,21],[-18,30],[-26,21],[-19,7]]]);oval(-18,54,37,10,0)
  }else if(i===8){
    oval(21,-41,29,18.5,.35);line('M-5 -29L-10 -13M6 -21L1 -3M18 -15L12 1M30 -14L25 1',5);line('M-12 -40L-14 -24M42 -18L36 -1M-22 20C-26 32 -34 36 -37 52M0 20C4 32 14 36 17 52',3);line('M-25 9H1M-25 16H1',2.6)
  }else{
    fill('M-11 -61H8V-50H-11Z');line('M-8 -47H6',3);put(faces([cw(smooth([[[-10,-46],[0,-47],[10,-45],[19,-35],[19.5,-14],[18,0],[19.5,20],[20.5,46],[12,58],[-12,58],[-20.5,46],[-19.5,20],[-18,0],[-19.5,-14],[-19,-35],[-10,-46]]]),1),cw(smooth([[[-8,-41],[0,-42],[7,-41],[14.5,-33],[15,-14],[13.5,0],[15,20],[16,45],[10,53],[-10,53],[-16,45],[-15,20],[-13.5,0],[-15,-14],[-14.5,-33],[-8,-41]]]),-1)]))
  }
}

// ---- 図記号。1単位=扉の札の378分の1の幅。[面の並び, 色]。y下向き。
function icon(i){
  const out=[]
  const put=(f,paper)=>out.push([f.map(t=>T.ShapeUtils.area(t)<0?[t[0],t[2],t[1]]:t),paper?PAPER:INK])   // 表の向きをそろえる
  const fill=(d,paper,m=p=>p)=>put(faces(flat(d).map(q=>q.map(m))),paper)
  const ring=(x,y,w,h,r=0,n=20)=>Array.from({length:n},(_,k)=>{const a=k*TAU/n,u=w*Math.cos(a),v=h*Math.sin(a);return v2(x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r))})
  const oval=(x,y,w,h,r,paper)=>put(faces([ring(x,y,w,h,r)]),paper)
  const line=(d,w=5,paper,m=p=>p)=>{
    const f=[]
    for(const q of flat(d)){
      const p=q.map(m),n=p.length
      for(let k=0;k<n-(q.closed?0:1);k++){const a=p[k],b=p[(k+1)%n],l=a.distanceTo(b);if(l<1e-6)continue;const u=(b.x-a.x)/l*w/2,v=(b.y-a.y)/l*w/2,c=[v2(a.x-v,a.y+u),v2(b.x-v,b.y+u),v2(b.x+v,b.y-u),v2(a.x+v,a.y-u)];f.push([c[0],c[1],c[2]],[c[0],c[2],c[3]])}
      for(const a of p){const r=ring(a.x,a.y,w/2,w/2,0,8);for(let k=1;k<7;k++)f.push([r[0],r[k],r[k+1]])}
    }
    put(f,paper)
  }
  if(i>=20){draw(i-20,{put,fill,line,oval,ring});return out}   // 20番台=分別箱の札の絵(1mm単位)
  if(i===0){
    fill('M0 -45C-10 -62 -51 -61 -48 -19L-31 -26L-20 -20Q-6 -26 0 -21Q16 -24 33 -21L44 -16C52 -46 30 -65 0 -45')
    line('M2 -44Q-1 -65 12 -75M-19 -22Q-5 6 -24 34M20 -21Q8 9 28 34',6)
    fill('M-32 20Q-16 46 -2 27Q8 40 21 27L33 21Q33 54 0 50Q-32 57 -32 20')
    line('M-10 -32Q-18 -38 -28 -35',4,1)
  }else if(i===1||i===2){
    const k=i===2?.85:1,m=p=>v2(p.x*k,p.y*k)
    fill('M5 -60C24 -28 2 -14 22 -4Q29 -11 29 -27C62 19 30 52 0 52Q-50 46 -35 -18L-22 -2Q-31 -27 5 -60',0,m)
    fill('M4 -10C9 13 25 25 7 39C-21 46 -17 17 4 -10',1,m)
    if(i===2){
      put(faces([ring(0,0,68,68,0,40),ring(0,0,58,58,0,40).reverse()]))
      line('M-41 -41L41 41',18,1);line('M-45 -45L45 45',10)
    }
  }else if(i===3){
    fill('M-30 -48L16 -66V-48Z')
    line('M-30 -48H35V31H-4V7H-30ZM-17 -34H23V-8H-17ZM-4 5H23M5 16H23',6)
    line('M-39 11L-28 5L-18 12L-12 26L-4 34L-21 49L-44 40L-48 24ZM-33 23L-23 29L-22 40',5)
  }else if(i===4){
    line('M4 6V-49H15V-34H32V-49H45V23H23M-39 9V-9L-30 -20V-29H-13V-20L-6 -11V9M-39 39V51H-6V39',4)
    fill('M-45 4H24V41H-45Z',1);line('M-45 4H24V41H-45Z',5)
  }else if(i===5){
    fill('M-22 -34V36C-20 59 22 55 22 30V-38Z');oval(0,-34,24,19,-.49);oval(0,-34,20,15,-.49,1);oval(0,-34,11,6,-.49)
  }else if(i===6)fill('M-8 -56H8V-20L19 -3V48H-19V-3L-8 -20Z')
  else if(i===7){
    line('M-28 4L-8 -57L34 -38L-6 18Z',6);fill('M-31 14C-39 25 -39 34 -31 34C-24 34 -24 25 -31 14');oval(0,47,41,9,0)
  }else if(i===8){
    oval(14.4,-39.4,25,20,.35)
    for(let j=-2;j<=2;j++){const c=Math.cos(.35),s=Math.sin(.35),r=(x,y)=>(x*c-y*s).toFixed(1)+' '+(x*s+y*c).toFixed(1),y=-17-1.3*j*j;line('M'+r(j*10,y)+'L'+r(j*10,y+16),6)}
    line('M-15 14H15M-15 22H15M-14 29L-30 46M14 29L30 46',5)
  }else{line('M-9 -40V-22L-22 -8V49H22V-8L9 -22V-40Z',6);fill('M-12 -59H12V-45H-12Z')}
  return out
}
const icons=[];const iconOf=i=>icons[i]||=icon(i)

function mesh(){
  const pos=[],col=[]
  const tri=(a,b,c,hex)=>{for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);col.push(hex>>16,hex>>8&255,hex&255)}}
  return {pos,col,tri,
    poly(p,hex){for(let j=2;j<p.length;j++)tri(p[0],p[j-1],p[j],hex)},
    done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true));g.computeVertexNormals();return g}}
}
const circle=(cx,cy,r,n=16)=>Array.from({length:n},(_,i)=>v2(cx+r*Math.cos(i*TAU/n),cy+r*Math.sin(i*TAU/n)))
function roundRect(cx,cy,w,h,r,taper=0){
  const p=[]
  for(let i=0;i<4;i++){
    const u=cx+(i===0||i===3?1:-1)*(w*.5-r-(i<2?taper:0)),v=cy+(i<2?1:-1)*(h*.5-r)
    for(let j=0;j<5;j++){const a=(i+j*.25)*Math.PI/2;p.push(v2(u+r*Math.cos(a),v+r*Math.sin(a)))}
  }
  return p
}
const rect=(a,b,c,d)=>[v2(a,c),v2(b,c),v2(b,d),v2(a,d)]

// ---- 1列。set=[[種類,幅],…]、style='white'|'silver'
export const WIDTH={white:{'-1':.42,6:.346,7:.346,9:.45},silver:{'-1':.42,9:.45,10:.25}}
export const widthOf=(style,i)=>WIDTH[style][i]??(style==='white'?.628:.59)
export function binGeometry(style,set){
  const m=mesh(),ink=mesh(),pict=mesh(),shapes=[]
  const {poly}=m
  const shell=(a,b,y0,y1,back,front,hex,lean=0)=>{
    const p=[[a,y0,front],[b,y0,front],[b,y1,front-lean],[a,y1,front-lean],[a,y0,back],[b,y0,back],[b,y1,back+lean],[a,y1,back+lean]]
    for(const f of [[0,1,2,3],[4,0,3,7],[1,5,6,2],[5,4,7,6],[3,2,6,7]])poly(f.map(i=>p[i]),hex)
  }
  // 平らな面を写す先。lid は斜めの口の面
  const sheet=(outer,holes,at,hex,inner)=>{const all=[outer,...holes].flat().map(p=>at(p));for(const f of T.ShapeUtils.triangulateShape(outer.slice(),holes.map(h=>h.slice()))){poly(f.map(k=>all[k]),hex);if(inner!=null)poly(f.map(k=>[all[k][0],all[k][1],all[k][2]-.004]).reverse(),inner)}}   // inner=箱の中から見た裏の色
  const recess=(ring,at,deep,wall,inner)=>{
    const f=ring.map(p=>at(p,0)),b=ring.map(p=>at(p,-deep))
    ring.forEach((_,i)=>{const k=(i+1)%ring.length;poly([f[i],f[k],b[k],b[i]],wall)});if(inner!=null)poly(b,inner)
  }
  const lock=(x,y)=>{
    const r=circle(x,y,.024,12);r.forEach((p,i)=>{const q=r[(i+1)%12];poly([[p.x,p.y,0],[q.x,q.y,0],[q.x,q.y,.014],[p.x,p.y,.014]],0x737b80)})
    poly(r.map(p=>[p.x,p.y,.014]),0xcdd0d0);poly(circle(x,y,.014,12).map(p=>[p.x,p.y,.0155]),0x515557);poly(rect(x-.002,x+.002,y-.009,y+.009).map(p=>[p.x,p.y,.0165]),0x14161b)
  }
  // 字を中央寄せで1行。size は1emの高さ。max に収まるよう幅だけ詰める
  const text=(s,x,y,size,weight,max,z,hex=INK)=>{
    const g=[...s].map(c=>glyph(weight,c)),w=g.reduce((n,q)=>n+q.w,0)*size,k=Math.min(1,max/w);let u=x-w*k/2
    for(const q of g){for(const f of q.f)ink.poly(f.map(p=>[u+p.x*size*k,y+p.y*size,z]),hex);u+=q.w*size*k}
  }
  // 円弧に沿う字。a0は中央の角度
  const arcText=(s,cx,cy,r,a0,size,z,hexOf,to=ink)=>{
    const g=[...s].map(c=>glyph(700,c)),w=g.reduce((n,q)=>n+q.w*size,0);let l=-w/2
    g.forEach((q,i)=>{const a=a0-(l+q.w*size/2)/r,c=Math.cos(a-Math.PI/2),d=Math.sin(a-Math.PI/2);for(const f of q.f)to.poly(f.map(p=>{const u=(p.x-q.w/2)*size,v=r+p.y*size;return [cx+u*c-v*d,cy+u*d+v*c,z]}),hexOf(i));l+=q.w*size})
  }
  const print=(i,x,y,w,z,cy=.695,s=.001)=>{const k=w/378;let n=0   // cy=絵の中心の高さ、s=絵の1単位(1mm)
    for(const [f,hex]of iconOf(i+20)){const h=z+.0002*n++;for(const t of f)pict.poly([t[0],t[2],t[1]].map(p=>[x+p.x*s,cy-p.y*s,h]),hex)}
    const [ja,en]=captions[i];text(ja,x,y-62*k,31*k,700,350*k,z);text(en,x,y-91*k,17*k,400,342*k,z)
  }
  // 印刷や札の重なりを3倍に離す。会場の端では座標が大きく、1mm未満の差だと面がちらつく
  const lift=from=>{for(const [k,q]of [m,ink,pict].entries())for(let j=from[k]+2;j<q.pos.length;j+=3)if(q.pos[j]>0&&q.pos[j]<.005)q.pos[j]*=3}
  let at=0
  for(const [no,[code,w]]of set.entries()){
    const flip=code===12||code===13?-1:1,i=code===12?5:code===13?11:code
    const a=at+(i<0?.004:0),b=at+w-(i<0?.004:0),x=at+w/2;at+=w   // 分別箱は隙間を空けず、継ぎ目は線で描く（細い溝は陰の計算でにじむ）
    if(i===-1){      // 黒い生ごみ箱。車輪付き
      shell(a+.03,b-.03,.06,.83,-.48,-.03,0x26282e);shell(a,b,.83,.885,-.52,0,0x1a1b20,.012);shell(a+.04,b-.04,.885,.905,-.5,-.02,0x1a1b20,.03)
      // 白い芯の形の印。その下の1行は読めないので描かない
      {const c=[[-.045,.055],[.045,.055],[.045,.04],[.016,.018],[.014,-.018],[.045,-.04],[.045,-.055],[-.045,-.055],[-.045,-.04],[-.014,-.018],[-.016,.018],[-.045,.04]].reverse().map(p=>v2(...p));for(const f of T.ShapeUtils.triangulateShape(c.slice(),[]))poly(f.map(k=>[x+c[k].x,.66+c[k].y,-.029]),0xdfe2e4)}
      for(const s of [a+.03,b-.07]){const c=circle(-.43,.085,.085,14);poly(c.map(p=>[s,p.y,p.x]).reverse(),0x111215);poly(c.map(p=>[s+.04,p.y,p.x]),0x111215);c.forEach((p,k)=>{const q=c[(k+1)%14];poly([[s,p.y,p.x],[s,q.y,q.x],[s+.04,q.y,q.x],[s+.04,p.y,p.x]].reverse(),0x111215)})}
      shapes.push([x,-.25,w,.46]);continue
    }
    if(i===9){       // 丸い絵の回収機
      const l=x-.225,r=x+.225,steel=0x9a9c9e
      shell(l,r,.012,.955,-.45,-.002,steel)
      const roof=[[l,.955],[x,1.08],[r,.955]]
      for(let k=0;k<2;k++){const [p,q]=[roof[k],roof[k+1]];poly([[p[0],p[1],0],[q[0],q[1],0],[q[0],q[1],-.452],[p[0],p[1],-.452]],0xa3a6a8)}
      poly([[r,.955,-.45],[l,.955,-.45],[x,1.08,-.45]],steel)
      // 正面の板。左が空色、右が赤。裏も同じ面（631と632、527と528で両側から同じ面が見える）
      const from=[m.pos.length,ink.pos.length,pict.pos.length]
      poly([[l,.55,0],[x,.55,0],[x,1.08,0],[l,.955,0]],0x4fb4da);poly([[x,.55,0],[r,.55,0],[r,.955,0],[x,1.08,0]],0xc0151f)
      const cy=.778,disc=(cx,cy,rad,z,hex,n=36)=>poly(circle(cx,cy,rad,n).map(p=>[p.x,p.y,z]),hex)
      disc(x,cy,.178,.0008,0xf0f1f1);disc(x,cy,.171,.0014,0x1f4aa0);disc(x,cy,.150,.0020,0xf1f2f2)
      const top=[];for(let k=0;k<=16;k++){const t=Math.asin(.06/.15)+(Math.PI-2*Math.asin(.06/.15))*k/16;top.push([x+.15*Math.cos(t),cy+.15*Math.sin(t),.0026])}
      poly(top,0x2f7fc6)
      disc(x-.082,cy-.004,.052,.0026,0x1f4aa0,24);disc(x-.082,cy-.004,.043,.0032,0x0b0c0e,24)
      poly(rect(x-.03,x+.135,cy-.0105,cy-.008).map(p=>[p.x,p.y,.0028]),0x1f4aa0)
      text('ペットボトル',x+.052,cy+.012,.026,700,.15,.003,0x1d3f86)
      for(const [k,s]of ['Plastic','bottle','only'].entries())text(s,x+.068,cy-.045-.031*k,.027,700,.09,.003,0x1d3f86)
      {const q=.0011;for(const t of iconOf(9)[0][0])ink.poly([t[0],t[2],t[1]].map(p=>[x-.012+p.x*q*.8,cy-.082-p.y*q,.003]),0x1f4aa0)}
      arcText('BOTTLE TO BOTTLE',x,cy,.198,Math.PI/2,.033,.0014,()=>0xf4f4f4,m)
      poly(rect(x+.075,x+.2,.562,.6).map(p=>[p.x,p.y,.0012]),0xf2f2f0)
      // 下の透明な窓（底が丸い）と、貼り紙
      const win=[v2(x-.155,.50),v2(x-.155,.3)];for(let k=0;k<=12;k++){const t=Math.PI+Math.PI*k/12;win.push(v2(x+.155*Math.cos(t),.28+.155*Math.sin(t)))}win.push(v2(x+.155,.3),v2(x+.155,.50))
      poly(win.map(p=>[p.x,p.y,.0008]),0x4c5254)
      poly(rect(x-.145,x+.145,.288,.482).map(p=>[p.x,p.y,.0022]),0x2b2d31);poly(rect(x-.141,x+.141,.292,.478).map(p=>[p.x,p.y,.0028]),0xe6eaea)
      lift(from)
      for(const [k,q]of [m,ink,pict].entries())for(let j=from[k],e=q.pos.length;j<e;j+=3){q.pos.push(2*x-q.pos[j],q.pos[j+1],-.452-q.pos[j+2]);q.col.push(q.col[j],q.col[j+1],q.col[j+2])}
      shapes.push([x,-.23,.445,.45]);continue
    }
    if(i===10){      // 飲み残しの細い箱
      const from=[m.pos.length,ink.pos.length,pict.pos.length]
      const l=a,r=b
      const G=style==='silver'?.55:.45;shell(l,r,.012,.79,-G,0,0xd9dbdc);shell(l,r,.79,.835,-G-.003,.003,0x8e9294)
      poly([[l+.02,.8352,-.02],[r-.02,.8352,-.02],[r-.02,.8352,-G+.02],[l+.02,.8352,-G+.02]],0x565a5c)
      poly(rect(l+.028,r-.028,.53,.785).map(p=>[p.x,p.y,.0008]),0xf0f1f2);print(7,x,.63,.2,.0014,.72,.0009)
      poly(rect(l+.045,l+.066,.43,.52).map(p=>[p.x,p.y,.0008]),0x24262b);poly(rect(x-.004,x+.017,.29,.512).map(p=>[p.x,p.y,.0008]),0x24262b)
      lift(from)
      shapes.push([x,-.23,.235,.45]);continue
    }
    const pair=i===5?[5,6]:i===11?[9,8]:null,cap=j=>j>5?j+1:j   // 6=飲み残し→札7、7=キャップ→札8、8=ペットボトル→札9
    if(style==='silver'){
      // 形は地点361(正面)と43(側面)、534で読んだ。1台ずつ約3.5cm離れ、角は丸く、上の縁は弓なり、正面に鍵は無い
      const body=0x979a9c,side=0x6a6d70,rim=body,dark=0x3b3e42,black=0x17181b,D=.55,C=.022,Y=.80,H=.27,A=a+.018,B=b-.018,half=(B-A)/2
      const at=(p,d=0)=>[p.x,p.y,-.17*(p.y-Y)/H+d],arch=u=>Y+H+.024*Math.max(0,1-((u-x)/half)**2)
      const corner=[[0,-C],[.3*C,-.3*C],[C,0]],plan=[...corner.map(([u,z])=>[A+u,z]),...corner.slice().reverse().map(([u,z])=>[B-u,z]),...corner.map(([u,z])=>[B-u,-D-z]),...corner.slice().reverse().map(([u,z])=>[A+u,-D-z])]
      plan.forEach(([u,z],k)=>{const [q,r]=plan[(k+1)%plan.length];poly([[u,.012,z],[q,.012,r],[q,Y,r],[u,Y,z]],body)})
      shell(A+.012,B-.012,0,.012,-D+.02,-.02,0x55585b)
      for(const [u,s]of [[A,-1],[B,1]]){
        const wall=[[-D+C,Y],[-C,Y],[-.17-C,Y+H],[-.22,Y+H+.018],[-D+.22,Y+H+.018],[-D+.17+C,Y+H]],inset=[[-D+.055,.06],[-.055,.06],[-.055,Y-.01],[-.21,Y+H-.03],[-D+.21,Y+H-.03],[-D+.055,Y-.01]]
        for(const [q,d,hex]of [[wall,0,body],[inset,.0025,side]]){const f=q.map(([z,y])=>[u+s*d,y,z]);poly(s>0?f.reverse():f,hex)}
        poly(wall.map(([z,y])=>[u-s*.004,y,z])[s>0?'slice':'reverse'](),black)
        const h=roundRect(-.275,.66,.15,.032,.008).map(p=>[u+s*.005,p.y,s>0?-D-p.x:p.x]);poly(h,0x222427)
        // 隣の箱との隙間の奥。列の端には付けない
        const near=set[no+s]
        if(near&&near[0]>=0&&near[0]!==9)for(const z of [-.07,-D+.07]){const e=s<0?[a-.002,A]:[B,b+.002],f=rect(e[0],e[1],.01,Y).map(p=>[p.x,p.y,z]);poly(f,black);poly(f.slice().reverse(),black)}
      }
      const us=Array.from({length:9},(_,k)=>A+(B-A)*k/8),crown=[[-.17,0],[-.22,.018],[-D+.22,.018],[-D+.17,0]]
      for(let k=0;k<3;k++)for(let j=0;j<8;j++){
        const [p,q]=[crown[k],crown[k+1]],[u,v]=[us[j],us[j+1]],f=e=>[[u,arch(u)+p[1]+e,p[0]],[v,arch(v)+p[1]+e,p[0]],[v,arch(v)+q[1]+e,q[0]],[u,arch(u)+q[1]+e,q[0]]]
        poly(f(0),rim);poly(f(-.004).reverse(),black)
      }
      const panel=roundRect(x,.938,2*half-.055,.222,.036,.012),top=Array.from({length:9},(_,k)=>{const u=B-C-(B-A-2*C)*k/8;return v2(u,arch(u))}),face=[v2(A+C,Y),v2(B-C,Y),...top]
      // 両側から使う箱。口は前後に抜けるので、裏では左右が逆になる（列22と534で、両側に同じ札と口が見える）
      for(const back of [0,1]){
        const fl=back?-flip:flip,from=[m.pos.length,ink.pos.length,pict.pos.length]
        const mouth=pair?(i===11?[circle(x+.115*fl,.938,.055),roundRect(x-.115*fl,.938,.14,.14,.012)]:[circle(x-.115,.938,.06),circle(x+.115,.938,.06)]):[roundRect(x,.94,.33,.165,.03,-.012)]
        sheet(face,[panel],at,rim,black);sheet(panel,mouth,at,dark,black)
        for(const r of mouth)recess(r,at,.05,0x24262a,null)
        for(let k=0;k<2;k++)for(const s of [0,1]){const [p,q]=[corner[k],corner[k+1]].map(([u,z])=>[s?B-u:A+u,z]),f=[[p[0],Y,p[1]],[q[0],Y,q[1]],[q[0],arch(q[0]),-.17*(arch(q[0])-Y)/H+q[1]],[p[0],arch(p[0]),-.17*(arch(p[0])-Y)/H+p[1]]];poly(s?f.reverse():f,rim)}
        poly(rect(A+C,B-C,.055,.0585).map(p=>[p.x,p.y,.0006]),0x4c4f52);poly(rect(A+C,B-C,Y-.0015,Y+.0015).map(p=>[p.x,p.y,.0006]),0x7d8083)
        const plate=(u,s=.19)=>{poly(rect(u-s/2,u+s/2,.487,.747).map(p=>[p.x,p.y,.0010]),0xb9beb6)}
        if(pair)for(const [k,j]of pair.entries()){const u=x+(k?1:-1)*.115*fl;plate(u,.182);print(j,u,.57,.25,.0016,.654)}
        else{plate(x);print(cap(i),x,.57,.265,.0016,.654)}
        if(i===2||i===4)poly(rect(x-.24,x-.116,.50,.745).map(p=>[p.x,p.y,.0014]),YELLOW)
        lift(from)
        if(back)for(const [k,q]of [m,ink,pict].entries())for(let j=from[k];j<q.pos.length;j+=3){q.pos[j]=2*x-q.pos[j];q.pos[j+2]=-D-q.pos[j+2]}
      }
      // 中は前後が抜けて見える。底は暗い
      poly([[A+.02,Y+.001,-.02],[B-.02,Y+.001,-.02],[B-.02,Y+.001,-D+.02],[A+.02,Y+.001,-D+.02]],0x141519)
      shapes.push([x,-D/2,w,D]);continue
    }
    // 白い分別箱
    const from=[m.pos.length,ink.pos.length,pict.pos.length]
    const white=0xe8ebed,frame=0xb6bec1,lo=.894,hi=1.162,lid=(p,d=0)=>[p.x,p.y,-.14*(p.y-.89)+d]
    shell(a,b,.003,.042,-.452,-.024,0x8b9091);shell(a,b,.042,.886,-.469,0,white);shell(a+.001,b-.001,.886,.894,-.458,-.008,0x545960);shell(a,b,lo,hi,-.469,-.229,white)
    for(const [u,s]of [[a,-1],[b,1]]){const q=[[u,lo,-.231],[u,lo,0],[u,hi,-.038],[u,hi,-.231]];poly(s>0?q.reverse():q,white)}
    poly([[a,hi,-.038],[b,hi,-.038],[b,hi,-.231],[a,hi,-.231]],white)
    const face=rect(a,b,lo,hi)
    if(i===6){
      const q=rect(a+.025,b-.025,.911,1.14);sheet(face,[q],lid,white);recess(q,lid,.19,0xd2d6d6,0x959c9e)
      poly([[a+.026,.916,-.004],[b-.026,.916,-.004],[b-.026,.920,-.19],[a+.026,.920,-.19]],0xb6bcbb);poly(circle(x,-.105,.072).map(p=>[p.x,.924,p.y]).reverse(),0x5e6463)
    }else if(i===5||i===7){
      const wide=i===5,q=roundRect(x,1.021,wide?.325:.256,wide?.187:.104,wide?.021:.008),h=(wide?[-.075,.075]:[-.08,0,.08]).map(d=>circle(x+d,1.021,wide?.05:.029))
      sheet(face,[q],lid,white);sheet(q,h,lid,wide?frame:0x767c7f);for(const r of h)recess(r,lid,.09,0x555d63,0x202226)
    }else{
      const q=roundRect(x,1.025,.262,.145,.021),e=roundRect(x,1.025,.301,.18,.036);sheet(face,[e],lid,white);sheet(e,[q],lid,frame);recess(q,lid,.086,0x7b8184,0x45484b)
    }
    lock(a+.046,.467)
    for(const u of [a,b]){const e=u===a?[u,u+.002]:[u-.002,u];poly(rect(e[0],e[1],.042,.886).map(p=>[p.x,p.y,.0006]),0x62676a);poly(rect(e[0],e[1],lo,hi).map(p=>lid(p,.003)),0x8b9093)}
    if(i===2||i===4)poly(rect(x-.28,x-.165,.573,.778).map(p=>[p.x,p.y,.0010]),YELLOW)
    if(pair)pair.forEach((j,k)=>print(j,x+(k?1:-1)*.073*flip,.622,.24,.0012));else print(cap(i),x,.622,i===6||i===7?.24:.258,.0012)
    lift(from);shapes.push([x,-.235,w,.46])
  }
  return {body:m.done(),ink:ink.done(),pict:pict.done(),shapes,length:at}
}

// ---- 置き場所。[型,左端X,Z,右向きの角度(rad、東から南へ),種類の並び]。種類と場所の根拠は統合.md
export const rows=[
  ['silver',-185.114,-265.057,2.5246,[-1,1,2,3,4,5,11,10,9]] /* 534 531 532 */,
  ['silver',-319.219,49.931,-1.7215,[-1,1,1,2,3]] /* 578 579 */,
  ['silver',-319.889,45.441,-1.708,[4,5,10,11,9]] /* 578 579 */,
  ['white',322.832,16.07,-1.5296,[0,1,2,3,4,5,6,7,8,9]] /* 601 602 603 604 */,
  ['white',302.366,172.416,-2.902,[0,1,2,3,4,5,6,7,8,9]] /* EXPOホールの南。87番の絵5つと673番の裏の両端に最大0.03度 */,
  ['white',276.278,-167.783,-2.1251,[0,1,2,3,4,5,6,7,8,9]] /* 619 620 621 622 */,
  ['white',300.765,-114.551,1.2154,[0,1,2,3,4,5,6,7,8,9]] /* 614 615 616 613 */,
  ['white',215.834,-242.247,-2.4223,[0,1,2,3,4,5,6,7,8,9]] /* 631 */,
  ['white',68.96,-333.22,0.1238,[0,1,1,2,3,4,5,6,7,8,9]] /* 649 651 */,
  ['white',-150.000,-287.073,-0.4777,[0,6,6,6,9,9]] /* 527 528 */,
  ['white',-283.038,-158.362,2.0860,[0,6]] /* 551 553 554 */,
  ['white',-283.745,-157.114,0.5152,[9]] /* 551の列の右端。横向き 553 554 */,
  ['white',311.203,-92.295,-1.838,[0,6,9]] /* 611 612 613 */,
  ['white',230.894,223.503,-0.7644,[0,6,9]] /* 77 216 77番の列の右。360度動画 lytqDVEEk0o の214.5秒と216秒 */,
  ['silver',34.509,-170.748,-0.4128,[-1,1,1,2,3,4,5,11,10,9]] /* 361 368 */,
  ['silver',140.889,194.001,0.4018,[-1,1,1,2,3,4,5,10,9,11,11]] /* 43 44 */,
  ['silver',44.161,94.845,0.355,[10,9,13,12,4,3,2,1,1,-1]] /* 20 21 22 23 24 */,
  ['silver',-697.661,-507.752,2.7989,[9,9,13,10,12,4,3,2]] /* 306 304 */,
  ['white',-478.904,-184.209,0.256,[0,1,1,2,3,4,5,6,7]] /* 927 928 929 */,
  ['white',-473.959,-182.833,1.933,[8]] /* 927 928 929 */,
  ['white',-474.368,-181.763,0.338,[9]] /* 927 928 929 */,
  ['silver',-132.336,49.726,3.2892,[10,9,9,13,12,4,3,2,1,1,-1]] /* 860 861 878 879 コモンズE前 */,
  ['silver',-221.208,90.619,-0.4596,[-1,2,3,4,5,10,11,11]] /* 883 885 886 ルーマニア館の西 */,
  ['silver',-222.370,92.633,-0.0024,[1,1]] /* 885 883 手前の2台 */,
  ['silver',-217.216,89.968,1.0738,[9]] /* 883 885 886 離れた回収機 */,
  ['silver',-81.949,-92.311,3.6219,[-1,1,1,2,3,4,5,10,11,11]] /* 412 413 コモンズBの南 */,
  ['silver',-86.187,-96.919,4.3610,[9]] /* 412 413 離れた回収機 */,
  ['white',473.400,43.025,-1.7768,[0,1,2,3,4,5,6,7,8,9]] /* 150 空中写真 大阪の店の前。斜路の外の壁に背を付ける */,
  ['white',-618.422,-239.966,1.1281,[0,1,2]] /* 947 948 空中写真 西ゲートの広場 */,
  ['white',-617.604,-238.226,1.5840,[3,4,5]] /* 947 948 空中写真 */,
  ['white',-617.460,-236.300,1.9991,[6,7,8]] /* 947 948 空中写真 */,
  ['white',-618.454,-234.753,0.6618,[9,9]], /* 947 948 空中写真 斜めの回収機2台 */
  ['white',-15.161,183.069,-2.6476,[0,1,2]], /* 234 235 点群06OC95982C 水辺の東の棟の北東の壁の前 */
  ['white',-17.361,181.884,-2.6476,[3,4,5,6,7,8]], /* 234 235 */
  ['white',-20.152,180.291,-2.6476,[9]], /* 234 235 */
  ['silver',-771.221,-487.524,.688,[-1,1]], /* 281 282 311 西岸の休憩所の前。左の斜めの2台 */
  ['silver',-769.995,-486.637,2.308,[1,2,3,4,5,8,11]], /* 281 282 311 */
  ['silver',-772.976,-483.810,3.72,[10]], /* 281 282 311 */
  ['silver',-773.876,-484.671,3.779,[9]], /* 282 311 */
  ['silver',-43.394,-40.278,-1.2782,[11,1,2,3,4,5,10,-1]], /* 437 438 379 森の集会所の北 */
  ['silver',-42.046,-40.095,3.4851,[11]], /* 437 438 379 */
  ['silver',-41.592,-39.747,3.3959,[9]], /* 437 438 379 */
  ['silver',479.948,-62.842,.1289,[2,1,1,3]], /* 128 153 空中写真 東ゲートの広場の南西 */
  ['silver',478.581,-62.457,-.5808,[5,4]], /* 128 153 */
  ['white',525.548,-75.208,-.7547,[6,7,8,5,3,4,2,1,0]], /* 123 126 空中写真 東の案内所の東の植え床の前 */
  ['white',525.232,-75.544,2.3869,[9]], /* 123 列の西の端の回収機。投入口は列の裏側（案内所の側）を向く */
  ['silver',-232.632,54.827,-.3133,[5]], /* 870 回収箱3台の右の銀色の箱 */
  ['silver',478.635,-60.646,-1.3000,[9,10,11]], /* 128 153 */
  ['silver',-383.425,-196.518,2.98,[-1,1,2,3,4,5]], /* 962 遊び場の芝生の南、植え込みの切れ込み */
  ['silver',-386.585,-196.366,3.07,[10,11]], /* 962 */
  ['silver',-387.343,-196.569,4.45,[1,9]], /* 962 斜めの2台。左の箱の種類は札が読めず未確認 */
  ['white',-650.884,-381.702,.542,[7,6,5,4,3,2,1,0]], /* 296 297 空中写真 西の売店の裏の植え込みの前 */
  ['white',-650.809,-381.593,2.113,[9]], /* 297 空中写真 列の左端の前。横向き */
  ['white',164.001,168.346,-.1268,[5]], /* 16 32 南通の自販機の列の右端 */
  ['white',465.16,-170.28,-2.566,[0,1,2,3,4,5,6]], /* 132 空中写真 東ゲート西棟の貸出所の向かい */
  ['silver',469.55,-168.99,-2.566,[9]] /* 132 その左の回収機 */
]
const FAR=100,PICT=40,NEAR=13
export {captions,glyph,iconOf,mesh,circle,roundRect,rect,inside,B as digits}
export function bins(scene,light,list=rows,name='ごみ箱の列'){
  const body=light.material(10,null,[1.22,1.177,1.143],true),dark=light.material(5,null,[1,1,1],true);body.vertexColors=dark.vertexColors=true
  const items=list.map(([style,x,z,t,kinds])=>{const set=kinds.map(i=>[i,widthOf(style,i)]),len=set.reduce((n,q)=>n+q[1],0);return {style,x,z,t,set,cx:x+Math.cos(t)*len/2,cz:z+Math.sin(t)*len/2,len,g:null,k:null}})
  return p=>{
    for(const e of items){
      const d=Math.hypot(p.x-e.cx,p.y,p.z-e.cz),on=d<FAR
      if(on&&!e.g){
        const q=binGeometry(e.style,e.set);e.g=new T.Group();e.g.name=name;e.g.position.set(e.x,0,e.z);e.g.rotation.y=-e.t
        e.g.add(new T.Mesh(q.body,body));e.k=new T.Mesh(q.ink,dark);e.k.name='輪郭の字';e.i=new T.Mesh(q.pict,dark);e.i.name='絵記号';e.g.add(e.k,e.i)
        const ao=contacts(e.g);for(const [x,z,w,l]of q.shapes)ao(x,z,w,l,.46,0,.003,.2);ao.add();scene.add(e.g)
      }
      if(e.g){e.g.visible=on;e.k.visible=d<NEAR+e.len/2;e.i.visible=d<PICT+e.len/2}
    }
  }
}
// 箱の下と前0.7m、水飲み台の周り0.85mには下草と低木を生やさない。地面の高さと、通れる・通れないの判定は変えない
export function binBeds(cells,list=rows,taps=[]){
  const areas=list.map(([style,x,z,t,kinds])=>[x,z,Math.cos(t),Math.sin(t),kinds.reduce((n,i)=>n+widthOf(style,i),0)])
  for(const t of cells.values()){
    if(!t||t.shadowOnly)continue
    const near=areas.filter(([x,z,,,w])=>x>t.x-w-1&&x<t.x+9+w&&z>t.z-w-1&&z<t.z+9+w)
    const posts=taps.filter(([x,z])=>x>t.x-1&&x<t.x+9&&z>t.z-1&&z<t.z+9)
    if(near.length||posts.length)for(let j=0;j<1600;j++){
      const X=t.x+j%40*.2+.1,Z=t.z+Math.floor(j/40)*.2+.1
      if(posts.some(([x,z])=>Math.hypot(X-x,Z-z)<.85)||near.some(([x,z,c,s,w])=>{const u=(X-x)*c+(Z-z)*s,v=(Z-z)*c-(X-x)*s;return u>-.15&&u<w+.15&&v>-.65&&v<.7})){if(t.data[4*j])(t.interior??=new Uint8Array(1600))[j]=2;if(t.grass)t.grass[j]=0}
    }
  }
}
